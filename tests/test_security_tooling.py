import importlib.util
import os
from pathlib import Path
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('security_demo', ROOT / 'scripts/security_demo.py')
security = importlib.util.module_from_spec(spec)
spec.loader.exec_module(security)


class SecretFileTests(unittest.TestCase):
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
