import importlib.util
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('blue_team', Path(__file__).resolve().parents[1] / 'scripts/blue_team.py')
blue = importlib.util.module_from_spec(spec)
spec.loader.exec_module(blue)


class BlueTeamSafetyTests(unittest.TestCase):
    def test_only_rfc1918_ipv4_host_allowed(self):
        for host in ['192.168.1.20', '10.0.0.5', '172.20.1.2']:
            self.assertEqual(blue.valid_host(host), host)
        for host in ['0.0.0.0', '127.0.0.1', '8.8.8.8', '169.254.1.2', '::1', 'example.org']:
            with self.assertRaises(ValueError):
                blue.valid_host(host)

    def test_secret_file_permission_and_allowlisted_keys(self):
        with tempfile.TemporaryDirectory() as directory, patch.object(blue, 'LOCAL', Path(directory)):
            file = Path(directory) / 'telegram.env'
            blue.write_private(file, 'TELEGRAM_CHAT_ID=12345\nUNRELATED_SECRET=never-used\n')
            self.assertEqual(blue.read_telegram(), {'TELEGRAM_CHAT_ID': '12345'})
            file.chmod(0o644)
            with self.assertRaises(RuntimeError):
                blue.read_telegram()

    def test_refuses_symlink_for_private_write(self):
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory) / 'target'
            target.write_text('unchanged')
            link = Path(directory) / 'secret'
            link.symlink_to(target)
            with self.assertRaises(RuntimeError):
                blue.write_private(link, 'overwrite')
            self.assertEqual(target.read_text(), 'unchanged')


if __name__ == '__main__':
    unittest.main()
