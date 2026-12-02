#!/usr/bin/env python3
"""Provision ephemeral CI integration fixtures; refuses non-CI use."""
import importlib.util
import os
from pathlib import Path
import secrets
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('database', ROOT / 'scripts/database.py')
database = importlib.util.module_from_spec(spec)
spec.loader.exec_module(database)


def main():
    if os.environ.get('CI') != 'true' or os.environ.get('PGHOST') != '127.0.0.1' or os.environ.get('PGDATABASE') != 'postgres':
        raise RuntimeError('Only ephemeral loopback CI service is supported')
    database.psql("DO $$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='bsc_runtime') THEN CREATE ROLE bsc_runtime NOLOGIN; END IF; IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='bsc_authenticator') THEN CREATE ROLE bsc_authenticator NOLOGIN; END IF; END $$; CREATE ROLE bsc_ci_owner NOLOGIN;")
    database.psql('CREATE DATABASE bsc_demo_v1 OWNER bsc_ci_owner;')
    env = dict(os.environ, PGDATABASE='bsc_demo_v1', PGOPTIONS='-c role=bsc_ci_owner')
    for command in ('migrate', 'seed'):
        subprocess.run([sys.executable, 'scripts/database.py', command], env=env, check=True, cwd=ROOT)
    database.psql((ROOT / 'database/bootstrap/privileges.sql').read_text(), database='bsc_demo_v1')
    app_password, auth_password = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
    database.psql(f"CREATE ROLE bsc_ci_app LOGIN PASSWORD {database.literal(app_password)}; CREATE ROLE bsc_ci_auth LOGIN PASSWORD {database.literal(auth_password)}; GRANT bsc_runtime TO bsc_ci_app; GRANT bsc_authenticator TO bsc_ci_auth;")
    local = ROOT / '.local/security'
    local.mkdir(parents=True, mode=0o700)
    def write(path, value):
        fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600)
        with os.fdopen(fd, 'wb') as stream:
            stream.write(value)
    key = local / 'document.key'
    write(key, secrets.token_bytes(32))
    config = dict(PGHOST='127.0.0.1', PGPORT='5432', PGDATABASE='bsc_demo_v1',
                  PGUSER_RUNTIME='bsc_ci_app', PGPASSWORD_RUNTIME=app_password,
                  PGUSER_AUTH='bsc_ci_auth', PGPASSWORD_AUTH=auth_password,
                  UPLOAD_DIR=str(local / 'uploads'), DOCUMENT_KEY_FILE=str(key), COOKIE_SECURE='false')
    write(ROOT / 'backend/.env', ('\n'.join(f'{k}={v}' for k, v in config.items()) + '\n').encode())
    subprocess.run(['npm', 'run', 'demo:seed'], cwd=ROOT / 'backend', check=True,
                   env=dict(os.environ, PGDATABASE='bsc_demo_v1', DEMO_BOOTSTRAP='1'))


if __name__ == '__main__':
    main()
