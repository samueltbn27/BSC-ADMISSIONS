#!/usr/bin/env python3
"""Bounded local DAST smoke checks. Never targets public systems or follows redirects."""
import argparse
import json
import ssl
import urllib.error
import urllib.parse
import urllib.request


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base', default='https://localhost:4443')
    parser.add_argument('--ca', default='.local/security/ca.pem')
    args = parser.parse_args()
    parsed = urllib.parse.urlsplit(args.base)
    if parsed.hostname not in ('localhost', '127.0.0.1', '::1') or parsed.scheme != 'https' or parsed.username or parsed.password or parsed.path not in ('', '/'):
        raise RuntimeError('Only explicit local HTTPS targets are allowed')
    opener = urllib.request.build_opener(NoRedirect, urllib.request.HTTPSHandler(context=ssl.create_default_context(cafile=args.ca)))
    results = []
    cases = [('/health', 200), ('/api/v1/catalog', 200), ('/api/v1/auth/me', 401),
             ('/api/v1/dashboard/siswa', 401), ('/api/v1/dashboard/panitia', 401),
             ('/api/v1/dashboard/admin', 401), ('/api/v1/admin/security-events', 401),
             ('/api/v1/auth/oidc/callback?code=invalid&state=invalid', 401)]
    for path, expected in cases:
        req = urllib.request.Request(args.base.rstrip('/') + path)
        try:
            response = opener.open(req, timeout=10)
        except urllib.error.HTTPError as exc:
            response = exc
        headers = response.headers
        assert response.code == expected, (path, response.code, expected)
        for header in ('Content-Security-Policy', 'X-Content-Type-Options', 'Strict-Transport-Security'):
            assert headers.get(header), header
        response.close()
        results.append({'path': path.split('?')[0], 'status': expected, 'result': 'PASS'})
    request = urllib.request.Request(args.base + '/api/v1/auth/login', data=b'{}', headers={'Origin': 'https://invalid.example', 'Content-Type': 'application/json'})
    try:
        opener.open(request, timeout=10)
        raise AssertionError('Foreign origin accepted')
    except urllib.error.HTTPError as exc:
        assert exc.code == 403
        exc.close()
    results.append({'case': 'foreign origin mutation', 'result': 'PASS'})
    print(json.dumps({'scope': 'local bounded DAST smoke only', 'tls_certificate_verified': True, 'checks': results}, indent=2))


if __name__ == '__main__':
    main()
