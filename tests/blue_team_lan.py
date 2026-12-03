#!/usr/bin/env python3
"""Bounded HTTPS checks against this laptop's marked synthetic Blue Team instance only."""
import http.cookiejar
from html.parser import HTMLParser
import importlib.util
import json
from pathlib import Path
import socket
import ssl
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('blue', ROOT / 'scripts/blue_team.py')
blue = importlib.util.module_from_spec(spec)
spec.loader.exec_module(blue)
LOCAL = ROOT / '.local/blue-team'


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class LoginForm(HTMLParser):
    action = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'form' and attrs.get('id') == 'kc-form-login':
            self.action = attrs.get('action')


def main():
    runtime = json.loads((LOCAL / 'runtime.json').read_text())
    host = blue.valid_host(runtime['host'])
    assert runtime['environment']['PGPORT'] == '55442'
    with socket.socket() as sock:
        sock.bind((host, 0))  # Reject remote targets even if a local file was edited.
    context = ssl.create_default_context(cafile=str(LOCAL / 'ca.pem'))
    base = f'https://{host}:9443'
    results = []

    def check(name, condition):
        results.append({'check': name, 'status': 'PASS' if condition else 'FAIL'})
        print(f'{results[-1]["status"]}: {name}')
        assert condition, name

    def client():
        return urllib.request.build_opener(urllib.request.HTTPSHandler(context=context), urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()), NoRedirect())

    def request(opener, path, payload=None, method=None, headers=None, absolute=False):
        req = urllib.request.Request(path if absolute else base + path,
            data=json.dumps(payload).encode() if payload is not None else None,
            headers={'Content-Type': 'application/json', **(headers or {})}, method=method)
        try:
            response = opener.open(req, timeout=8)
        except urllib.error.HTTPError as error:
            response = error
        with response:
            body = response.read()
            try:
                body = json.loads(body)
            except ValueError:
                pass
            return response.status, dict(response.headers), body

    anonymous = client()
    check('LAN application HTTPS with CA verification', request(anonymous, '/health')[0] == 200)
    discovery = request(anonymous, f'https://{host}:9444/realms/bsc-blue/.well-known/openid-configuration', absolute=True)
    check('SSO HTTPS discovery and exact LAN issuer', discovery[0] == 200 and discovery[2]['issuer'] == f'https://{host}:9444/realms/bsc-blue')
    for resource in ['/admin/', '/metrics', '/health', '/realms/master/', '/realms/bsc-blue/account/']:
        check('SSO private path blocked: ' + resource, request(anonymous, f'https://{host}:9444' + resource, absolute=True)[0] == 404)
    for resource in ['/_blue/snapshot', '/blue-team']:
        check('Monitoring path unavailable on LAN app: ' + resource, request(anonymous, resource)[0] == 404)
    for port in [9445, 55442, 9544, 9545, 9546]:
        with socket.socket() as sock:
            sock.settimeout(2)
            check(f'Private port {port} not listening on Wi-Fi IP (same-host check)', sock.connect_ex((host, port)) != 0)
    status, _, _ = request(anonymous, '/api/v1/admin/security-events')
    check('Anonymous denied admin API', status == 401)
    status, failed_headers, _ = request(anonymous, '/api/v1/auth/login', {'email': 'absent@example.test', 'password': 'invalid-synthetic-password'})
    check('Invalid login returns 401', status == 401)
    accounts = json.loads((LOCAL / 'accounts.json').read_text())
    clients = {}
    for role in ['applicant', 'committee', 'admin']:
        account = next(a for a in accounts if a['role'] == role)
        clients[role] = client()
        status, headers, _ = request(clients[role], '/api/v1/auth/login', {'email': account['email'], 'password': account['password']})
        check('Valid local login: ' + role, status == 200 and 'Secure' in headers.get('Set-Cookie', ''))
    for role in ['applicant', 'committee']:
        check('RBAC denies admin API: ' + role, request(clients[role], '/api/v1/admin/security-events')[0] == 403)
    check('Admin audit API authorized', request(clients['admin'], '/api/v1/admin/security-events')[0] == 200)
    queue = request(clients['committee'], '/api/v1/pendaftaran?limit=10')[2]['data']['applicants']
    target = next(a['application_id'] for a in queue if a['application_id'])
    check('Ownership denies access to another applicant application', request(clients['applicant'], '/api/v1/pendaftaran/' + target)[0] == 403)
    check('CSRF foreign origin blocked', request(clients['applicant'], '/api/v1/siswa/profil', {}, method='PUT', headers={'Origin': 'https://foreign.example'})[0] == 403)
    check('Server input validation preserved', request(clients['applicant'], '/api/v1/siswa/profil', {'fullName': ''}, method='PUT')[0] == 400)
    status, headers, _ = request(anonymous, '/api/v1/auth/oidc/login')
    location = urllib.parse.urlparse(headers.get('Location', ''))
    params = urllib.parse.parse_qs(location.query)
    check('OIDC authorization uses LAN SSO, exact callback and S256 PKCE', status == 302 and location.netloc == f'{host}:9444' and params.get('code_challenge_method') == ['S256'] and params.get('redirect_uri') == [base + '/api/v1/auth/oidc/callback'])
    check('OIDC callback without bound flow rejected', request(client(), '/api/v1/auth/oidc/callback?code=invalid&state=invalid')[0] == 401)
    snapshot = blue.private_request('/_blue/snapshot')
    request_id = failed_headers.get('X-Request-Id')
    check('Live event and persisted security audit share the response correlation ID', bool(request_id) and any(e['requestId'] == request_id for e in snapshot['events']) and any(e['correlation_id'] == request_id for e in snapshot['audit']))
    check('Actual metrics and database audit available', snapshot['totals']['requests'] > 0 and snapshot['totals']['authFailures'] > 0 and snapshot['totals']['denied'] > 0 and snapshot['auditAvailable'])
    status, _, _ = request(anonymous, 'https://localhost:9445/_blue/snapshot', headers={'Origin': 'https://foreign.example'}, absolute=True)
    check('Private monitor rejects foreign Origin', status == 403)
    status, _, _ = request(anonymous, 'https://localhost:9445/_blue/telegram-test', {}, absolute=True)
    check('Private command endpoint rejects missing internal credential', status == 403)
    # A real protocol integration, not browser QA: no TLS bypass, no stored login HTML/tokens.
    for role in ['applicant', 'committee', 'admin']:
        browser = client()
        _, flow_headers, _ = request(browser, '/api/v1/auth/oidc/login')
        status, _, html = request(browser, flow_headers['Location'], absolute=True)
        form = LoginForm()
        form.feed(html.decode())
        check('SSO form uses exact LAN authority: ' + role, status == 200 and form.action is not None and urllib.parse.urlparse(form.action).netloc == f'{host}:9444')
        account = next(a for a in accounts if a['role'] == role)
        body = urllib.parse.urlencode({'username': account['email'], 'password': account['password'], 'credentialId': ''}).encode()
        req = urllib.request.Request(form.action, data=body, headers={'Content-Type': 'application/x-www-form-urlencoded', 'Origin': f'https://{host}:9444'})
        try:
            response = browser.open(req, timeout=10)
        except urllib.error.HTTPError as error:
            response = error
        with response:
            callback = response.headers.get('Location', '')
            check('Keycloak credentials accepted; exact backend callback: ' + role, response.status == 302 and callback.startswith(base + '/api/v1/auth/oidc/callback?'))
        status, _, _ = request(browser, callback, absolute=True)
        check('Backend validates code/JWKS and creates role session: ' + role, status == 302 and request(browser, '/api/v1/auth/me')[2]['data']['user']['role'] == role)
        check('SSO logout invalidates backend session: ' + role, request(browser, '/api/v1/auth/logout', {}, headers={'Origin': base})[0] == 200 and request(browser, '/api/v1/auth/me')[0] == 401)
    failing_client = client()
    _, headers, _ = request(failing_client, '/api/v1/auth/oidc/login')
    _, _, html = request(failing_client, headers['Location'], absolute=True)
    form = LoginForm()
    form.feed(html.decode())
    assert form.action and urllib.parse.urlparse(form.action).netloc == f'{host}:9444'
    before = blue.private_request('/_blue/snapshot')['totals']['authFailures']
    payload = urllib.parse.urlencode({'username': accounts[0]['email'], 'password': 'invalid-synthetic-password', 'credentialId': ''}).encode()
    with failing_client.open(urllib.request.Request(form.action, data=payload, headers={'Content-Type': 'application/x-www-form-urlencoded'}), timeout=10) as response:
        check('Invalid Keycloak credential rejected on login form', response.status == 200 and b'kc-form-login' in response.read())
    forwarded = False
    for _ in range(5):
        snapshot = blue.private_request('/_blue/snapshot')
        if snapshot['totals']['authFailures'] > before and any(e['source'] == 'sso' and e['kind'] == 'authentication.failure' for e in snapshot['events']):
            forwarded = True
            break
        time.sleep(1)
    check('Keycloak failure is forwarded as a sanitized live signal', forwarded)
    output = {'scope': 'Own laptop only; no second-device/partner execution claim', 'results': results}
    (LOCAL / 'https-checks.json').write_text(json.dumps(output, indent=2) + '\n')
    print(f'{len(results)} HTTPS checks passed. No credentials or response payloads saved.')


if __name__ == '__main__':
    main()
