#!/usr/bin/env python3
"""Isolated, synthetic LAN exercise. Never changes the existing demo or firewall."""
import argparse
import fcntl
import getpass
import importlib.util
import ipaddress
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import signal
import socket
import ssl
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
import uuid

ROOT = Path(__file__).resolve().parents[1]
LOCAL = ROOT / '.local/blue-team'
PGDATA = LOCAL / 'pgdata'
KEYCLOAK = LOCAL / 'keycloak'
STATE = LOCAL / 'state.json'
CONFIG = LOCAL / 'config.json'
SOCKET = Path('/tmp') / f'bsc-blue-{os.getuid()}'
spec = importlib.util.spec_from_file_location('demo', ROOT / 'scripts/demo.py')
demo = importlib.util.module_from_spec(spec)
spec.loader.exec_module(demo)


def write_private(file, content):
    if file.is_symlink():
        raise RuntimeError('Private file symlink refused')
    fd = os.open(file, os.O_WRONLY | os.O_CREAT | os.O_TRUNC | os.O_NOFOLLOW, 0o600)
    os.fchmod(fd, 0o600)
    with os.fdopen(fd, 'w') as stream:
        stream.write(content)


def run(command, **kwargs):
    # Deliberately discard subprocess stdout/stderr, including SQL/identity diagnostics.
    return subprocess.run(command, cwd=kwargs.pop('cwd', ROOT), check=True, stdout=subprocess.DEVNULL,
                          stderr=subprocess.DEVNULL, **kwargs)


def valid_host(value):
    address = ipaddress.IPv4Address(value)
    if not any(address in ipaddress.ip_network(net) for net in ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16']):
        raise ValueError('Gunakan alamat IPv4 RFC1918 Wi-Fi yang terpasang pada laptop.')
    return str(address)


def detect_host():
    for interface in ['en0', 'en1']:
        result = subprocess.run(['ipconfig', 'getifaddr', interface], text=True, capture_output=True)
        if result.returncode == 0:
            return valid_host(result.stdout.strip())
    raise RuntimeError('IP Wi-Fi tidak ditemukan. Gunakan start --host IP_LOKAL.')


def alive(pid):
    if not isinstance(pid, int) or pid < 2:
        return False
    result = subprocess.run(['ps', '-p', str(pid), '-o', 'command='], text=True, capture_output=True)
    return result.returncode == 0 and str(ROOT / 'scripts/blue_team.py') in result.stdout and '_serve' in result.stdout


def pg_env():
    result = dict(os.environ, PGHOST=str(SOCKET), PGPORT='55442', PGUSER=getpass.getuser(), PGDATABASE='bsc_demo_v1')
    for key in ['PGOPTIONS', 'PGPASSWORD', 'PGSERVICE', 'PGSERVICEFILE']:
        result.pop(key, None)
    result['PATH'] = str(Path(demo.binary('psql')).parent) + os.pathsep + result['PATH']
    return result


def sql(statement, database='bsc_demo_v1'):
    return demo.sql(statement, pg_env(), database)


def tls(host):
    existing_ca = ROOT / '.local/security'
    if (existing_ca / 'ca.pem').exists() and (existing_ca / 'ca-key.pem').exists():
        # Reuse the already trusted public academic CA. Read its key only to sign a new LAN leaf;
        # never copy/alter that private key, its certificate or its serial file.
        shutil.copyfile(existing_ca / 'ca.pem', LOCAL / 'ca.pem')
        ca_key = existing_ca / 'ca-key.pem'
    else:
        ca_key = LOCAL / 'ca-key.pem'
    if not (LOCAL / 'ca.pem').exists():
        run(['openssl', 'req', '-x509', '-newkey', 'rsa:3072', '-nodes', '-keyout', str(LOCAL / 'ca-key.pem'),
             '-out', str(LOCAL / 'ca.pem'), '-days', '14', '-subj', '/CN=BSC Blue Team Exercise CA',
             '-addext', 'basicConstraints=critical,CA:TRUE', '-addext', 'keyUsage=critical,keyCertSign,cRLSign'])
        (LOCAL / 'ca-key.pem').chmod(0o600)
    # Issue a separate leaf for the current Wi-Fi address; retain the CA and document key.
    run(['openssl', 'req', '-newkey', 'rsa:3072', '-nodes', '-keyout', str(LOCAL / 'server-key.pem'),
         '-out', str(LOCAL / 'server.csr'), '-subj', '/CN=BSC Blue Team LAN'])
    (LOCAL / 'server-key.pem').chmod(0o600)
    write_private(LOCAL / 'tls.ext', f'subjectAltName=DNS:localhost,IP:127.0.0.1,IP:{host}\nbasicConstraints=critical,CA:FALSE\nextendedKeyUsage=serverAuth\nkeyUsage=critical,digitalSignature,keyEncipherment\nsubjectKeyIdentifier=hash\nauthorityKeyIdentifier=keyid,issuer\n')
    run(['openssl', 'x509', '-req', '-in', str(LOCAL / 'server.csr'), '-CA', str(LOCAL / 'ca.pem'),
         '-CAkey', str(ca_key), '-set_serial', str(secrets.randbits(128)), '-out', str(LOCAL / 'server.pem'),
         '-days', '7', '-extfile', str(LOCAL / 'tls.ext')])


def ensure_keycloak():
    if not (KEYCLOAK / 'bin/kc.sh').exists():
        # Reuse the already installed 26.4.7 distribution. No pull/new container/service stack.
        result = subprocess.run(['docker', 'inspect', '-f', '{{.Config.Image}}', 'bsc-security-keycloak'], text=True, capture_output=True)
        if result.returncode or result.stdout.strip() != 'quay.io/keycloak/keycloak:26.4.7':
            raise RuntimeError('Jalankan provider existing sekali, atau tempatkan distribusi Keycloak 26.4.7 di .local/blue-team/keycloak/.')
        KEYCLOAK.mkdir(mode=0o700, exist_ok=True)
        for folder in ['bin', 'lib', 'conf', 'providers', 'themes']:
            run(['docker', 'cp', f'bsc-security-keycloak:/opt/keycloak/{folder}', str(KEYCLOAK / folder)])
    run(['java', '-version'])
    theme = KEYCLOAK / 'themes/bsc'
    if not theme.exists():
        shutil.copytree(ROOT / 'keycloak/themes/bsc', theme)
    (KEYCLOAK / 'data/import').mkdir(parents=True, exist_ok=True, mode=0o700)


def configure(host):
    marker_file = LOCAL / 'marker.json'
    marker = {'root': str(ROOT), 'database': 'bsc_demo_v1', 'port': 55442, 'synthetic': True}
    if marker_file.exists():
        if json.loads(marker_file.read_text()) != marker:
            raise RuntimeError('Marker isolasi tidak cocok; operasi ditolak.')
    else:
        if PGDATA.exists():
            raise RuntimeError('Cluster tanpa marker ditolak.')
        write_private(marker_file, json.dumps(marker))
    ensure_keycloak()
    tls(host)
    if (LOCAL / 'keycloak-security.jsonl').exists() and (LOCAL / 'keycloak-security.jsonl').is_dir():
        raise RuntimeError('keycloak-security.jsonl harus file, bukan direktori.')
    if not (LOCAL / 'keycloak-security.jsonl').exists():
        write_private(LOCAL / 'keycloak-security.jsonl', '')
    if not (LOCAL / 'document.key').exists():
        fd = os.open(LOCAL / 'document.key', os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, 'wb') as stream:
            stream.write(secrets.token_bytes(32))
    if SOCKET.is_symlink():
        raise RuntimeError('Socket symlink refused')
    SOCKET.mkdir(mode=0o700, exist_ok=True)
    if SOCKET.stat().st_uid != os.getuid():
        raise RuntimeError('Socket ownership mismatch')
    SOCKET.chmod(0o700)
    if not PGDATA.exists():
        run([demo.binary('initdb'), '-D', str(PGDATA), '--auth-local=trust', '--auth-host=scram-sha-256', '--encoding=UTF8'])
    if subprocess.run([demo.binary('pg_ctl'), '-D', str(PGDATA), 'status'], capture_output=True).returncode:
        run([demo.binary('pg_ctl'), '-D', str(PGDATA), '-l', str(LOCAL / 'postgres.log'), '-o',
             f'-k {SOCKET} -p 55442 -h 127.0.0.1 -c ssl=on -c ssl_cert_file={LOCAL}/server.pem -c ssl_key_file={LOCAL}/server-key.pem -c logging_collector=on -c log_directory={LOCAL}/pg-logs -c log_filename=postgres.log -c log_rotation_age=0 -c log_rotation_size=1024 -c log_truncate_on_rotation=on -c log_statement=none -c log_min_messages=panic -c log_min_error_statement=panic -c log_parameter_max_length_on_error=0', 'start'])
    if not CONFIG.exists():
        for role in ['bsc_runtime', 'bsc_authenticator', 'bsc_blue_owner']:
            sql(f'CREATE ROLE {role} NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;', 'postgres')
        sql('CREATE DATABASE bsc_demo_v1 OWNER bsc_blue_owner;', 'postgres')
        config = {'passwords': {r: secrets.token_urlsafe(32) for r in ['bsc_blue_app', 'bsc_blue_auth', 'bsc_blue_monitor']}, 'internalToken': secrets.token_urlsafe(48)}
        # This marker only exists in our separate cluster. Never connect to the original demo port.
        for command in ['migrate', 'seed']:
            run([sys.executable, 'scripts/database.py', command], env=dict(pg_env(), PGOPTIONS='-c role=bsc_blue_owner'))
        sql((ROOT / 'database/bootstrap/privileges.sql').read_text())
        for role, password in config['passwords'].items():
            sql(f"CREATE ROLE {role} LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD '{password}';")
        sql('GRANT bsc_runtime TO bsc_blue_app; GRANT bsc_authenticator TO bsc_blue_auth; REVOKE CONNECT ON DATABASE bsc_demo_v1 FROM PUBLIC; GRANT CONNECT ON DATABASE bsc_demo_v1 TO bsc_blue_app,bsc_blue_auth,bsc_blue_monitor; GRANT USAGE ON SCHEMA bsc TO bsc_blue_monitor; GRANT SELECT (occurred_at,actor_role,action,result,correlation_id) ON bsc.security_events TO bsc_blue_monitor; GRANT SELECT (occurred_at,action,entity_type) ON bsc.audit_logs TO bsc_blue_monitor; ALTER ROLE bsc_blue_monitor SET default_transaction_read_only=on;')
        write_private(CONFIG, json.dumps(config))
    config = json.loads(CONFIG.read_text())
    app_url, idp_url = f'https://{host}:9443', f'https://{host}:9444'
    environment = dict({k: v for k, v in os.environ.items() if k in ['PATH', 'HOME', 'TMPDIR', 'LANG', 'LC_ALL', 'TZ']},
        NODE_ENV='development', HOST=host, PORT='9443', PGHOST='127.0.0.1', PGPORT='55442',
        PGDATABASE='bsc_demo_v1', PGUSER_RUNTIME='bsc_blue_app', PGPASSWORD_RUNTIME=config['passwords']['bsc_blue_app'],
        PGUSER_AUTH='bsc_blue_auth', PGPASSWORD_AUTH=config['passwords']['bsc_blue_auth'], PGSSL_CA_FILE=str(LOCAL / 'ca.pem'),
        COOKIE_SECURE='true', SESSION_COOKIE_NAME='bsc_blue_session', ALLOWED_ORIGIN=app_url, UPLOAD_DIR=str(LOCAL / 'uploads'),
        FRONTEND_DIST='../frontend/dist', UPLOAD_MAX_BYTES='5242880', DOCUMENT_KEY_FILE=str(LOCAL / 'document.key'),
        TLS_CERT_FILE=str(LOCAL / 'server.pem'), TLS_KEY_FILE=str(LOCAL / 'server-key.pem'),
        OIDC_ISSUER=idp_url + '/realms/bsc-blue', OIDC_CLIENT_ID='bsc-admissions', OIDC_REDIRECT_URI=app_url + '/api/v1/auth/oidc/callback',
        BLUE_TEAM_ENABLED='1', BLUE_TEAM_RUN='1', BLUE_TEAM_DIR=str(LOCAL), BLUE_INTERNAL_TOKEN=config['internalToken'],
        BLUE_MONITOR_DB_PASSWORD=config['passwords']['bsc_blue_monitor'], NODE_EXTRA_CA_CERTS=str(LOCAL / 'ca.pem'),
        RATE_LIMIT_MAX='300', RATE_LIMIT_AUTH_MAX='10')
    (LOCAL / 'uploads').mkdir(mode=0o700, exist_ok=True)
    if not (LOCAL / 'accounts.json').exists():
        run(['npx', '--no-install', 'tsx', 'scripts/seed-demo.ts'], cwd=ROOT / 'backend',
            env=dict(environment, PGHOST=str(SOCKET), PGSSL_CA_FILE='', PGUSER=getpass.getuser(), DEMO_BOOTSTRAP='1', DEMO_LOCAL_DIR=str(LOCAL)))
    users_file = LOCAL / 'users.json'
    if not users_file.exists():
        users = [{'id': str(uuid.uuid4()), 'username': a['email'], 'email': a['email'], 'emailVerified': True,
                  'enabled': True, 'firstName': 'Synthetic', 'lastName': a['role'], 'realmRoles': [a['role']],
                  'credentials': [{'type': 'password', 'value': a['password'], 'temporary': False}]}
                 for a in json.loads((LOCAL / 'accounts.json').read_text())]
        write_private(users_file, json.dumps(users))
    users = json.loads(users_file.read_text())
    realm = {'realm': 'bsc-blue', 'enabled': True, 'sslRequired': 'all', 'loginTheme': 'bsc', 'displayName': 'BSC Admissions · LAN Sintetis',
             'registrationAllowed': False, 'bruteForceProtected': True, 'failureFactor': 5, 'waitIncrementSeconds': 30,
             'maxFailureWaitSeconds': 300, 'eventsEnabled': False, 'eventsListeners': ['jboss-logging'],
             'roles': {'realm': [{'name': r} for r in ['applicant', 'committee', 'admin']]}, 'clients': [{
                 'clientId': 'bsc-admissions', 'publicClient': True, 'standardFlowEnabled': True, 'directAccessGrantsEnabled': False,
                 'implicitFlowEnabled': False, 'redirectUris': [environment['OIDC_REDIRECT_URI']], 'webOrigins': [app_url],
                 'attributes': {'pkce.code.challenge.method': 'S256', 'post.logout.redirect.uris': app_url + '/login'}}], 'users': users}
    realm_path = KEYCLOAK / 'data/import/bsc-blue-realm.json'
    write_private(realm_path, json.dumps(realm))
    literal = lambda text: "'" + text.replace("'", "''") + "'"
    for user in users:
        sql(f"INSERT INTO bsc.external_identities(issuer,subject,user_id) SELECT {literal(environment['OIDC_ISSUER'])},{literal(user['id'])},id FROM bsc.users WHERE email={literal(user['email'])} ON CONFLICT DO NOTHING;")
    java_env = dict(os.environ, JAVA_OPTS_APPEND='-Xms64m -Xmx384m -XX:MaxMetaspaceSize=256m -XX:ActiveProcessorCount=2')
    # Only our private native distribution/database is imported. Existing provider stays running.
    run([str(KEYCLOAK / 'bin/kc.sh'), 'import', '--file', str(realm_path), '--override=true'], env=java_env, timeout=120)
    write_private(LOCAL / 'runtime.json', json.dumps({'environment': environment, 'host': host}))


def read_telegram():
    file = LOCAL / 'telegram.env'
    if not file.exists():
        return {}
    if file.is_symlink() or file.stat().st_mode & 0o077:
        raise RuntimeError('telegram.env harus file privat chmod 600.')
    values = {}
    for line in file.read_text().splitlines():
        if line.strip() and not line.startswith('#'):
            key, value = line.split('=', 1)
            if key in ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID']:
                values[key] = value.strip()
    return values


def private_request(endpoint, payload=None):
    config = json.loads(CONFIG.read_text())
    request = urllib.request.Request('https://localhost:9445' + endpoint,
        data=json.dumps(payload).encode() if payload is not None else None,
        headers={'Content-Type': 'application/json', 'X-Blue-Internal': config['internalToken']})
    with urllib.request.urlopen(request, context=ssl.create_default_context(cafile=str(LOCAL / 'ca.pem')), timeout=8) as response:
        return json.loads(response.read() or b'{}')


def supervise():
    runtime = json.loads((LOCAL / 'runtime.json').read_text())
    environment = runtime['environment']
    environment.update({key: os.environ[key] for key in ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID'] if key in os.environ})
    environment.update(read_telegram())
    java_env = dict(os.environ, JAVA_OPTS_APPEND='-Xms64m -Xmx384m -XX:MaxMetaspaceSize=256m -XX:ActiveProcessorCount=2')
    children = []
    stop = threading.Event()
    def shutdown(_signum, _frame):
        stop.set()
    signal.signal(signal.SIGTERM, shutdown)
    signal.signal(signal.SIGINT, shutdown)
    try:
        idp = subprocess.Popen([str(KEYCLOAK / 'bin/kc.sh'), 'start-dev', '--http-enabled=false', '--http-host=127.0.0.1',
            '--https-port=9544', '--http-port=9546', '--http-management-host=127.0.0.1', '--http-management-port=9545',
            f'--hostname=https://{runtime["host"]}:9444', f'--https-certificate-file={LOCAL}/server.pem',
            f'--https-certificate-key-file={LOCAL}/server-key.pem'], cwd=ROOT, env=java_env,
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        children.append(idp)
        def events():
            for line in idp.stdout:
                # Drop original output (may contain username/IP). Forward only a fixed signal.
                if re.search(r'type="?(LOGIN_ERROR|CODE_TO_TOKEN_ERROR)"?[, ]', line):
                    try:
                        with (LOCAL / 'keycloak-security.jsonl').open('a', encoding='utf-8') as stream:
                            stream.write(json.dumps({'kind': 'authentication.failure', 'source': 'keycloak'}, separators=(',', ':')) + '\n')
                    except OSError:
                        pass
                    try:
                        private_request('/_blue/idp-event', {'kind': 'authentication.failure'})
                    except (OSError, ValueError):
                        pass
        threading.Thread(target=events, daemon=True).start()
        node = subprocess.Popen(['node', 'dist/blue-team/server.js'], cwd=ROOT / 'backend', env=environment,
                                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        children.append(node)
        if shutil.which('caffeinate'):
            # Prevent idle sleep only for this session; do not change permanent power settings.
            children.append(subprocess.Popen(['caffeinate', '-i', '-w', str(os.getpid())],
                stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL))
        write_private(STATE, json.dumps({'pid': os.getpid(), 'host': runtime['host'], 'root': str(ROOT)}))
        while not stop.wait(1):
            if node.poll() is not None:
                break
    finally:
        # Close LAN listeners before the provider and the separate database.
        for child in reversed(children):
            if child.poll() is None:
                child.terminate()
                try:
                    child.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    child.kill()
                    child.wait()
        subprocess.run([demo.binary('pg_ctl'), '-D', str(PGDATA), 'stop', '-m', 'fast'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        STATE.unlink(missing_ok=True)


def status():
    state = json.loads(STATE.read_text()) if STATE.exists() else {}
    running = alive(state.get('pid'))
    print('Blue Team: ' + ('ACTIVE' if running else 'STOPPED'))
    if running:
        print(f'Aplikasi LAN: https://{state["host"]}:9443')
        print(f'SSO LAN: https://{state["host"]}:9444/realms/bsc-blue')
        print('Monitoring privat: https://localhost:9445/blue-team')
        try:
            snapshot = private_request('/_blue/snapshot')
            print('PostgreSQL: ' + ('UP' if snapshot['services'].get('database', {}).get('up') else 'DOWN'))
            print('Keycloak: ' + ('UP' if snapshot['services'].get('keycloak', {}).get('up') else 'DOWN'))
            print('Telegram: ' + ('CONFIGURED' if snapshot['telegram']['enabled'] else 'DISABLED'))
        except (OSError, ValueError):
            print('Monitoring belum tersedia.')


def start(host):
    if STATE.exists() and alive(json.loads(STATE.read_text()).get('pid')):
        status()
        return
    host = valid_host(host) if host else detect_host()
    for address, port in [(host, 9443), (host, 9444), ('127.0.0.1', 9445), ('127.0.0.1', 9544), ('127.0.0.1', 9545)]:
        with socket.socket() as sock:
            sock.bind((address, port))  # Also proves the LAN address is assigned locally.
    print('Menyiapkan lingkungan sintetis terpisah; konfigurasi demo existing dipertahankan.', flush=True)
    try:
        configure(host)
        run(['npm', 'run', 'build'], cwd=ROOT / 'backend')
        run(['npm', 'run', 'build'], cwd=ROOT / 'frontend')
        subprocess.Popen([sys.executable, str(ROOT / 'scripts/blue_team.py'), '_serve'], cwd=ROOT,
                         start_new_session=True, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(90):
            time.sleep(1)
            if STATE.exists() and alive(json.loads(STATE.read_text()).get('pid')):
                try:
                    snapshot = private_request('/_blue/snapshot')
                    if snapshot['services'].get('keycloak', {}).get('up') and snapshot['services'].get('database', {}).get('up'):
                        status()
                        print('CA publik untuk mitra: .local/blue-team/ca.pem (hanya file ini). Akun privat: .local/blue-team/accounts.json')
                        return
                except (OSError, ValueError):
                    pass
        raise RuntimeError('Startup belum sehat. Periksa blue_team.py status; akses LAN harus dihentikan bila setup tidak lengkap.')
    except BaseException:
        stop_services()
        if PGDATA.exists():
            subprocess.run([demo.binary('pg_ctl'), '-D', str(PGDATA), 'stop', '-m', 'fast'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        raise


def stop_services():
    if not STATE.exists():
        return
    state = json.loads(STATE.read_text())
    if state.get('root') != str(ROOT):
        raise RuntimeError('State ownership mismatch')
    if alive(state.get('pid')):
        os.kill(state['pid'], signal.SIGTERM)
        for _ in range(25):
            if not alive(state['pid']):
                break
            time.sleep(1)
        else:
            raise RuntimeError('Supervisor belum berhenti; jangan menganggap LAN tertutup.')


def logs():
    file = LOCAL / 'events.jsonl'
    position, identity = 0, None
    first = True
    print('Log tersanitasi langsung; Ctrl+C berhenti membaca, layanan tetap aktif.', flush=True)
    try:
        while True:
            if file.exists():
                stat = file.stat()
                if stat.st_ino != identity or stat.st_size < position:
                    position = 0
                    identity = stat.st_ino
                with file.open() as stream:
                    if first:
                        lines = stream.readlines()[-30:]
                        first = False
                    else:
                        stream.seek(position)
                        lines = stream.readlines()
                    for line in lines:
                        print(line.rstrip(), flush=True)
                    position = stream.tell()
            time.sleep(0.5)
    except KeyboardInterrupt:
        pass


def wazuh(command):
    script = ROOT / 'scripts/wazuh.py'
    subprocess.run([sys.executable, str(script), command], cwd=ROOT, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['start', 'status', 'logs', 'stop', 'telegram-test',
                                            'wazuh-setup', 'wazuh-start', 'wazuh-status',
                                            'wazuh-logs', 'wazuh-stop', 'wazuh-test', '_serve'])
    parser.add_argument('--host', help='IPv4 Wi-Fi RFC1918; otomatis en0/en1 bila kosong')
    args = parser.parse_args()
    LOCAL.mkdir(mode=0o700, parents=True, exist_ok=True)
    LOCAL.chmod(0o700)
    if args.command == '_serve':
        supervise()
    elif args.command == 'status':
        status()
    elif args.command == 'logs':
        logs()
    elif args.command == 'telegram-test':
        print('Telegram test: ' + private_request('/_blue/telegram-test', {})['status'].upper())
    elif args.command.startswith('wazuh-'):
        wazuh(args.command.replace('wazuh-', '', 1))
    else:
        with (LOCAL / 'operator.lock').open('w') as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            if args.command == 'start':
                start(args.host)
            else:
                stop_services()
                status()


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print('Operasi dibatalkan.')
        sys.exit(130)
    except (RuntimeError, OSError, ValueError, KeyError, subprocess.CalledProcessError, subprocess.TimeoutExpired):
        print('Operasi Blue Team gagal. Tidak ada secret/detail SQL yang ditampilkan. Periksa prasyarat pada panduan dan status layanan.', file=sys.stderr)
        sys.exit(1)
