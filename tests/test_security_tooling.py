import importlib.util
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import json
import secrets

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('security_demo', ROOT / 'scripts/security_demo.py')
security = importlib.util.module_from_spec(spec)
spec.loader.exec_module(security)


class SecretFileTests(unittest.TestCase):
    def test_theme_update_preserves_existing_identity_and_credentials(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / 'realm.json'
            users = [{'id': 'synthetic-subject', 'credentials': [{'value': secrets.token_hex(16)}]}]
            original = {'realm': 'bsc', 'users': users, 'clients': [{'clientId': 'bsc-admissions'}]}
            path.write_text(json.dumps(original))
            with patch.object(security, 'LOCAL', Path(folder)):
                security.configure_login_theme()
            updated = json.loads(path.read_text())
            self.assertEqual(updated['users'], users)
            self.assertEqual(updated['clients'], original['clients'])
            self.assertEqual(updated['loginTheme'], 'bsc')
            self.assertEqual(path.stat().st_mode & 0o777, 0o600)

    def test_permissions_and_symlink_rejection(self):
        with tempfile.TemporaryDirectory() as folder:
            file = Path(folder) / 'key'
            security.private_write(file, b'synthetic')
            self.assertEqual(file.stat().st_mode & 0o777, 0o600)
            link = Path(folder) / 'link'
            link.symlink_to(file)
            with self.assertRaises(RuntimeError):
                security.private_write(link, b'replace')
            self.assertEqual(file.read_bytes(), b'synthetic')
