#!/usr/bin/env python3
"""Provision and operate the isolated Wazuh single-node Blue Team stack."""
import argparse
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import sys
import time
import re

ROOT = Path(__file__).resolve().parents[1]
LOCAL = ROOT / ".local/blue-team"
STACK = LOCAL / "wazuh-docker"
COMPOSE = STACK / "single-node/docker-compose.yml"
CERT_COMPOSE = STACK / "single-node/generate-indexer-certs.yml"
CERT_DIR = STACK / "single-node/config/wazuh_indexer_ssl_certs"
USERS = STACK / "single-node/config/wazuh_indexer/internal_users.yml"
WAZUH_UI = STACK / "single-node/config/wazuh_dashboard/wazuh.yml"
ENV = LOCAL / "wazuh.env"
TELEGRAM = LOCAL / "telegram.env"
TAG = "v4.14.11"


def cmd(args, check=True, capture=False):
    return subprocess.run(args, cwd=STACK if STACK.exists() else ROOT, check=check,
                          text=True, capture_output=capture)


def private_env():
    if ENV.exists() and ENV.stat().st_mode & 0o077:
        raise RuntimeError("wazuh.env harus chmod 600")
    if not ENV.exists():
        values = {
            "WAZUH_INDEXER_PASSWORD": secrets.token_urlsafe(24),
            "WAZUH_API_PASSWORD": secrets.token_urlsafe(24),
            "WAZUH_DASHBOARD_PASSWORD": secrets.token_urlsafe(24),
            "WAZUH_BSC_BLUE_DIR": str(LOCAL),
        }
        if TELEGRAM.exists():
            for line in TELEGRAM.read_text().splitlines():
                if line.startswith(("TELEGRAM_BOT_TOKEN=", "TELEGRAM_CHAT_ID=")):
                    key, value = line.split("=", 1)
                    values[key] = value.strip()
        ENV.write_text("".join(f"{key}={value}\n" for key, value in values.items()))
        ENV.chmod(0o600)


def setup():
    if not shutil.which("docker"):
        raise RuntimeError("Docker/OrbStack tidak ditemukan")
    private_env()
    if not STACK.exists():
        STACK.parent.mkdir(parents=True, exist_ok=True)
        cmd(["git", "clone", "--depth", "1", "--branch", TAG,
             "https://github.com/wazuh/wazuh-docker.git", str(STACK)])
    if not COMPOSE.exists():
        raise RuntimeError("Compose Wazuh resmi tidak ditemukan")
    ensure_certs()
    compose = COMPOSE.read_text()
    replacements = {
        '"1514:1514"': '"127.0.0.1:1514:1514"',
        '"1515:1515"': '"127.0.0.1:1515:1515"',
        '"514:514/udp"': '"127.0.0.1:514:514/udp"',
        '"55000:55000"': '"127.0.0.1:15500:55000"',
        '"9200:9200"': '"127.0.0.1:19200:9200"',
        '- 443:5601': '- "127.0.0.1:9446:5601"',
        '"OPENSEARCH_JAVA_OPTS=-Xms1g -Xmx1g"': '"OPENSEARCH_JAVA_OPTS=-Xms512m -Xmx512m"',
    }
    for old, new in replacements.items():
        compose = compose.replace(old, new)
    compose = re.sub(r'INDEXER_PASSWORD=[^\n]+', 'INDEXER_PASSWORD=${WAZUH_INDEXER_PASSWORD}', compose)
    compose = re.sub(r'API_PASSWORD=[^\n]+', 'API_PASSWORD=${WAZUH_API_PASSWORD}', compose)
    compose = re.sub(r'DASHBOARD_PASSWORD=[^\n]+', 'DASHBOARD_PASSWORD=${WAZUH_DASHBOARD_PASSWORD}', compose)
    if './config/custom-telegram:/var/ossec/integrations/custom-telegram:ro' not in compose:
        compose = compose.replace(
            '      - ./config/wazuh_cluster/wazuh_manager.conf:/wazuh-config-mount/etc/ossec.conf\n',
            '      - ./config/wazuh_cluster/wazuh_manager.conf:/wazuh-config-mount/etc/ossec.conf\n'
            '      - ./config/custom-telegram:/var/ossec/integrations/custom-telegram:ro\n'
            '      - ./config/local_rules.xml:/var/ossec/etc/rules/local_rules.xml:ro\n'
            '      - ${WAZUH_BSC_BLUE_DIR}/events.jsonl:/var/log/bsc/events.jsonl:ro\n'
            '      - ${WAZUH_BSC_BLUE_DIR}/keycloak-security.jsonl:/var/log/bsc/keycloak-security.jsonl:ro\n'
            '      - ${WAZUH_BSC_BLUE_DIR}/pg-logs:/var/log/bsc/postgres:ro\n')
    if 'TELEGRAM_BOT_TOKEN=${TELEGRAM_BOT_TOKEN}' not in compose:
        compose = compose.replace('      - API_PASSWORD=${WAZUH_API_PASSWORD}\n',
                                  '      - API_PASSWORD=${WAZUH_API_PASSWORD}\n'
                                  '      - TELEGRAM_BOT_TOKEN=${TELEGRAM_BOT_TOKEN}\n'
                                  '      - TELEGRAM_CHAT_ID=${TELEGRAM_CHAT_ID}\n', 1)
    COMPOSE.write_text(compose)
    shutil.copyfile(ROOT / "infra/wazuh/local_rules.xml", STACK / "single-node/config/local_rules.xml")
    shutil.copyfile(ROOT / "infra/wazuh/custom-telegram", STACK / "single-node/config/custom-telegram")
    (STACK / "single-node/config/custom-telegram").chmod(0o755)
    manager = STACK / "single-node/config/wazuh_cluster/wazuh_manager.conf"
    text = manager.read_text()
    marker = "  <!-- BSC Admissions sanitized telemetry -->"
    if marker not in text:
        text = text.replace("</ossec_config>",
            f"{marker}\n  <localfile><log_format>json</log_format><location>/var/log/bsc/events.jsonl</location></localfile>\n"
            "  <localfile><log_format>json</log_format><location>/var/log/bsc/keycloak-security.jsonl</location></localfile>\n"
            "  <localfile><log_format>syslog</log_format><location>/var/log/bsc/postgres/postgres.log</location></localfile>\n"
            "  <integration><name>custom-telegram</name><level>10</level><alert_format>json</alert_format></integration>\n</ossec_config>", 1)
        manager.write_text(text)
    sync_internal_users()
    print("Wazuh disiapkan dari distribusi resmi; kredensial tersimpan privat di .local/blue-team/wazuh.env")


def env_value(name):
    for line in ENV.read_text().splitlines():
        if line.startswith(name + "="):
            return line.split("=", 1)[1]
    raise RuntimeError(f"Konfigurasi {name} tidak tersedia")


def password_hash(password):
    result = subprocess.run(["docker", "run", "--rm", "wazuh/wazuh-indexer:4.14.11",
                             "/usr/share/wazuh-indexer/plugins/opensearch-security/tools/hash.sh", "-p", password],
                            check=True, text=True, capture_output=True)
    return result.stdout.strip().splitlines()[-1]


def sync_internal_users():
    if not USERS.exists():
        return
    text = USERS.read_text()
    text = re.sub(r'(?s)(^admin:\n\s+hash: )"[^"]+"',
                  lambda match: match.group(1) + '"' + password_hash(env_value("WAZUH_INDEXER_PASSWORD")) + '"', text, count=1, flags=re.MULTILINE)
    text = re.sub(r'(?s)(^kibanaserver:\n\s+hash: )"[^"]+"',
                  lambda match: match.group(1) + '"' + password_hash(env_value("WAZUH_DASHBOARD_PASSWORD")) + '"', text, count=1, flags=re.MULTILINE)
    USERS.write_text(text)
    if WAZUH_UI.exists():
        ui = WAZUH_UI.read_text()
        ui = re.sub(r'(?m)^(\s+password:\s*)"?[^"]*"?$',
                    lambda match: match.group(1) + '"' + env_value("WAZUH_API_PASSWORD") + '"', ui, count=1)
        WAZUH_UI.write_text(ui)


def apply_indexer_users():
    command = ["docker", "compose", "--env-file", str(ENV), "-f", str(COMPOSE), "exec", "-T",
               "-e", "OPENSEARCH_JAVA_HOME=/usr/share/wazuh-indexer/jdk", "wazuh.indexer",
               "/usr/share/wazuh-indexer/plugins/opensearch-security/tools/securityadmin.sh",
               "-cd", "/usr/share/wazuh-indexer/config/opensearch-security/", "-icl",
               "-key", "/usr/share/wazuh-indexer/config/certs/admin-key.pem",
               "-cert", "/usr/share/wazuh-indexer/config/certs/admin.pem",
               "-cacert", "/usr/share/wazuh-indexer/config/certs/root-ca.pem", "-nhnv"]
    for _ in range(12):
        result = subprocess.run(command, cwd=STACK / "single-node", stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if result.returncode == 0:
            return
        time.sleep(5)
    raise RuntimeError("Wazuh internal users belum dapat disinkronkan")


def ensure_certs():
    required = CERT_DIR / "root-ca-manager.pem"
    if required.exists():
        return
    CERT_DIR.mkdir(parents=True, exist_ok=True)
    # The official generator tightens permissions after generation. Ensure the
    # bind source is writable for the first pass on macOS/OrbStack.
    CERT_DIR.chmod(0o700)
    if CERT_COMPOSE.exists():
        text = CERT_COMPOSE.read_text()
        if 'user: "0:0"' not in text:
            text = text.replace('    image: wazuh/wazuh-certs-generator:0.0.5\n',
                                '    image: wazuh/wazuh-certs-generator:0.0.5\n    user: "0:0"\n')
            CERT_COMPOSE.write_text(text)
        subprocess.run(["docker", "compose", "--env-file", str(ENV), "-f", str(CERT_COMPOSE), "run", "--rm", "generator"],
                       cwd=STACK / "single-node", check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if not required.exists():
        # Wazuh's generator does not create the manager alias on some macOS
        # Docker filesystems; the manager trust root is the same CA.
        CERT_DIR.chmod(0o700)
        shutil.copyfile(CERT_DIR / "root-ca.pem", required)
        shutil.copyfile(CERT_DIR / "root-ca.key", CERT_DIR / "root-ca-manager.key")
        for item in CERT_DIR.iterdir():
            item.chmod(0o400)
        CERT_DIR.chmod(0o500)


def compose(args, check=True):
    if not COMPOSE.exists():
        setup()
    return subprocess.run(["docker", "compose", "--env-file", str(ENV), "-f", str(COMPOSE), *args],
                          cwd=STACK / "single-node", check=check, text=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["setup", "start", "status", "logs", "stop", "test"])
    args = parser.parse_args()
    LOCAL.mkdir(parents=True, exist_ok=True)
    if args.command == "setup":
        setup()
    elif args.command == "start":
        setup()
        compose(["up", "-d"])
        apply_indexer_users()
        compose(["restart", "wazuh.manager", "wazuh.dashboard"])
    elif args.command == "status":
        result = compose(["ps"], check=False)
        print("Wazuh Dashboard privat: https://localhost:9446")
        raise SystemExit(result.returncode)
    elif args.command == "logs":
        compose(["logs", "--tail=100"], check=False)
    elif args.command == "stop":
        compose(["down"], check=False)
    elif args.command == "test":
        setup()
        result = subprocess.run(["docker", "compose", "--env-file", str(ENV), "-f", str(COMPOSE), "config", "--quiet"], cwd=STACK / "single-node")
        print("Wazuh compose config: " + ("PASS" if result.returncode == 0 else "FAIL"))
        raise SystemExit(result.returncode)


if __name__ == "__main__":
    try:
        main()
    except (OSError, RuntimeError, subprocess.CalledProcessError) as exc:
        print(f"Wazuh operation failed: {exc}", file=sys.stderr)
        raise SystemExit(1)
