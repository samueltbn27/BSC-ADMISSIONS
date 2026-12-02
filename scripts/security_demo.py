#!/usr/bin/env python3
"""Incremental local security demo setup. Only the marked disposable demo cluster."""
import argparse
import importlib.util
import json
import os
from pathlib import Path
import secrets
import socket
import subprocess
import sys
import uuid

ROOT = Path(__file__).resolve().parents[1]
LOCAL = ROOT / '.local/security'
spec = importlib.util.spec_from_file_location('demo', ROOT / 'scripts/demo.py')
demo = importlib.util.module_from_spec(spec)
spec.loader.exec_module(demo)


def private_write(path, value):
    if path.is_symlink():
        raise RuntimeError('Symlink secret path refused')
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC | os.O_NOFOLLOW, 0o600)
    os.fchmod(fd, 0o600)
    with os.fdopen(fd, 'wb') as stream:
        stream.write(value if isinstance(value, bytes) else value.encode())


def run(args, **kwargs):
    subprocess.run(args, cwd=ROOT, check=True, **kwargs)


def configure_login_theme():
    """Update presentation only; retain imported identities and credentials."""
    realm_path = LOCAL / 'realm.json'
    realm = json.loads(realm_path.read_text())
    realm.update(loginTheme='bsc', displayName='BSC Admissions')
    private_write(realm_path, json.dumps(realm))


def setup():
    marker = json.loads((ROOT / '.local/demo/demo.json').read_text())
    if marker != {'database': 'bsc_demo_v1', 'root': str(ROOT)}:
        raise RuntimeError('Only the marked demo database is allowed')
    for port in (4000, 4443):
        with socket.socket() as sock:
            if sock.connect_ex(('127.0.0.1', port)) == 0:
                raise RuntimeError(f'Stop the demo backend on port {port} before setup')
    LOCAL.mkdir(parents=True, exist_ok=True, mode=0o700)
    LOCAL.chmod(0o700)
    if not (LOCAL / 'document.key').exists():
        private_write(LOCAL / 'document.key', secrets.token_bytes(32))
    if not (LOCAL / 'localhost.pem').exists():
        run(['openssl', 'req', '-x509', '-newkey', 'rsa:3072', '-nodes', '-keyout', str(LOCAL / 'ca-key.pem'),
             '-out', str(LOCAL / 'ca.pem'), '-days', '30', '-subj', '/CN=BSC Academic Local CA',
             '-addext', 'keyUsage=critical,keyCertSign,cRLSign'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        run(['openssl', 'req', '-newkey', 'rsa:3072', '-nodes', '-keyout', str(LOCAL / 'localhost-key.pem'),
             '-out', str(LOCAL / 'localhost.csr'), '-subj', '/CN=localhost'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        private_write(LOCAL / 'tls.ext', 'subjectAltName=DNS:localhost,IP:127.0.0.1\nextendedKeyUsage=serverAuth\nbasicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature,keyEncipherment\nsubjectKeyIdentifier=hash\nauthorityKeyIdentifier=keyid,issuer\n')
        run(['openssl', 'x509', '-req', '-in', str(LOCAL / 'localhost.csr'), '-CA', str(LOCAL / 'ca.pem'),
             '-CAkey', str(LOCAL / 'ca-key.pem'), '-CAcreateserial', '-out', str(LOCAL / 'localhost.pem'),
             '-days', '30', '-extfile', str(LOCAL / 'tls.ext')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        (LOCAL / 'localhost-key.pem').chmod(0o600)
        (LOCAL / 'ca-key.pem').chmod(0o600)
    env = os.environ.copy()
    env.update(PGHOST=f'/tmp/bsc-demo-{os.getuid()}', PGPORT='55441', PGUSER=__import__('getpass').getuser(), PGDATABASE='bsc_demo_v1')
    env['PATH'] = str(Path(demo.binary('psql')).parent) + os.pathsep + env['PATH']
    run([sys.executable, 'scripts/database.py', 'migrate'], env=dict(env, PGOPTIONS='-c role=bsc_demo_owner'))
    demo.sql((ROOT / 'database/bootstrap/privileges.sql').read_text(), env, 'bsc_demo_v1')
    for name, value in [('ssl', 'on'), ('ssl_cert_file', str(LOCAL / 'localhost.pem')), ('ssl_key_file', str(LOCAL / 'localhost-key.pem'))]:
        escaped = value.replace("'", "''")
        demo.sql(f"ALTER SYSTEM SET {name} = '{escaped}';", env)
    demo.sql('SELECT pg_reload_conf();', env)
    issuer = 'https://localhost:8443/realms/bsc'
    realm_path = LOCAL / 'realm.json'
    if not realm_path.exists():
        users = []
        for account in json.loads((ROOT / '.local/demo/accounts.json').read_text()):
            subject = str(uuid.uuid4())
            users.append({'id': subject, 'username': account['email'], 'email': account['email'], 'emailVerified': True,
                          'enabled': True, 'firstName': 'Synthetic', 'lastName': account['role'], 'realmRoles': [account['role']],
                          'credentials': [{'type': 'password', 'value': account['password'], 'temporary': False}]})
        realm = {'realm': 'bsc', 'enabled': True, 'sslRequired': 'all', 'registrationAllowed': False,
                 'roles': {'realm': [{'name': r} for r in ('applicant', 'committee', 'admin')]},
                 'clients': [{'clientId': 'bsc-admissions', 'publicClient': True, 'standardFlowEnabled': True,
                              'directAccessGrantsEnabled': False, 'implicitFlowEnabled': False,
                              'redirectUris': ['https://localhost:4443/api/v1/auth/oidc/callback'],
                              'webOrigins': ['https://localhost:4443'],
                              'attributes': {'pkce.code.challenge.method': 'S256', 'post.logout.redirect.uris': 'https://localhost:4443/login'}}],
                 'users': users}
        private_write(realm_path, json.dumps(realm))
    realm = json.loads(realm_path.read_text())
    for user in realm['users']:
        # All string values are escaped as SQL literals by the existing migration tooling helper.
        literal = lambda v: "'" + v.replace("'", "''") + "'"
        demo.sql(f"INSERT INTO bsc.external_identities(issuer,subject,user_id) SELECT {literal(issuer)},{literal(user['id'])},id FROM bsc.users WHERE email={literal(user['email'])} ON CONFLICT DO NOTHING;", env, 'bsc_demo_v1')
    env_path = ROOT / 'backend/.env'
    config = dict(line.split('=', 1) for line in env_path.read_text().splitlines() if line and not line.startswith('#'))
    config.update(PORT='4443', COOKIE_SECURE='true', ALLOWED_ORIGIN='https://localhost:4443', PGSSL_CA_FILE=str(LOCAL / 'ca.pem'),
                  DOCUMENT_KEY_FILE=str(LOCAL / 'document.key'), TLS_CERT_FILE=str(LOCAL / 'localhost.pem'),
                  TLS_KEY_FILE=str(LOCAL / 'localhost-key.pem'), OIDC_ISSUER=issuer,
                  OIDC_CLIENT_ID='bsc-admissions', OIDC_REDIRECT_URI='https://localhost:4443/api/v1/auth/oidc/callback')
    private_write(env_path, '\n'.join(f'{k}={v}' for k, v in config.items()) + '\n')
    subprocess.run(['npx', '--no-install', 'tsx', 'scripts/encrypt-storage.ts'], cwd=ROOT / 'backend', check=True)
    print('Security configuration ready. Local CA: .local/security/ca.pem; no secrets printed.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['setup', 'idp', 'start'])
    args = parser.parse_args()
    if args.command == 'setup':
        setup()
    elif args.command == 'idp':
        configure_login_theme()
        # Local development container, isolated ports and explicit mounts only; no Docker socket mount.
        run(['docker', 'run', '--rm', '--name', 'bsc-security-keycloak', '--user', '0:0', '--cap-drop=ALL',
             '--security-opt=no-new-privileges', '--memory=1g', '-p', '127.0.0.1:8443:8443',
             '-v', f'{LOCAL}/realm.json:/opt/keycloak/data/import/bsc-realm.json:ro',
             '-v', f'{ROOT}/keycloak/themes/bsc:/opt/keycloak/themes/bsc:ro',
             '-v', f'{LOCAL}/localhost.pem:/tls/cert.pem:ro', '-v', f'{LOCAL}/localhost-key.pem:/tls/key.pem:ro',
             'quay.io/keycloak/keycloak:26.4.7', 'start-dev', '--import-realm', '--http-enabled=false',
             '--hostname=https://localhost:8443', '--https-certificate-file=/tls/cert.pem', '--https-certificate-key-file=/tls/key.pem'])
    else:
        env = dict(os.environ, NODE_EXTRA_CA_CERTS=str(LOCAL / 'ca.pem'))
        subprocess.run(['npm', 'start'], cwd=ROOT / 'backend', env=env, check=True)


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print('Security demo stopped.')
        sys.exit(130)
    except (RuntimeError, OSError, ValueError, subprocess.CalledProcessError):
        print('Security setup/start failed. Check prerequisites and private local configuration; secrets suppressed.', file=sys.stderr)
        sys.exit(1)
