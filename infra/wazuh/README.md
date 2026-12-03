# Wazuh Blue Team integration

This directory contains only the project-owned Wazuh extension. The official
single-node distribution is downloaded at setup time from the Wazuh Docker
repository tag `v4.14.11` into `.local/blue-team/wazuh-docker` (ignored by Git).
No Wazuh credentials or Telegram secrets are stored in the repository.

The manager consumes sanitized JSONL signals from the existing Blue Team
runtime, Keycloak security signals, and the isolated PostgreSQL log. The
dashboard and indexer are bound to `127.0.0.1`; only the application/SSO LAN
ports remain reachable by the Red Team.
