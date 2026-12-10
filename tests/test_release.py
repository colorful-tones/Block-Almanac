"""Release safety tests; temporary files only, no network or publication."""
import importlib.util
import json
from pathlib import Path
import stat
import subprocess
import tempfile
import unittest
from unittest import mock
import zipfile

SPEC = importlib.util.spec_from_file_location("release", Path(__file__).resolve().parents[1] / "scripts/release.py")
assert SPEC is not None and SPEC.loader is not None
release = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(release)


class ReleaseSafety(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        self.files = {name: b"fixture" for name in release.REQUIRED}
        self.files.update({"package.json": b'{"version":"0.3.5"}',
                           "block-almanac.php": b"<?php\n/**\n * Version: 0.3.5\n */\n",
                           "readme.txt": b"Stable tag: 0.3.5\n",
                           "src/runtime/example.ts": b"export {};\n"})
        self.archive = self.root / "candidate.zip"

    def zip(self, extra=None):
        with zipfile.ZipFile(self.archive, "w") as archive:
            for name, data in self.files.items():
                archive.writestr("block-almanac/" + name, data)
            if extra:
                archive.writestr(*extra)
        return self.archive

    def test_complete_artifact_stages_exact_bytes(self):
        self.zip()
        source = self.root / "source"
        for name, data in self.files.items():
            path = source / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        artifact = self.root / "artifact"
        commit = "a" * 40
        with mock.patch.object(release, "git", return_value=commit):
            release.candidate(self.archive, source, artifact, "0.3.5", commit)
        destination = self.root / "staged"
        release.stage(artifact, destination, "0.3.5", commit)
        self.assertEqual({p.relative_to(destination).as_posix(): p.read_bytes()
                          for p in destination.rglob("*") if p.is_file()}, self.files)
        with self.assertRaises(FileExistsError):
            release.stage(artifact, destination, "0.3.5", commit)
        metadata = json.loads((artifact / "metadata.json").read_text())
        metadata["commit"] = "b" * 40
        (artifact / "metadata.json").write_text(json.dumps(metadata))
        with self.assertRaisesRegex(ValueError, "metadata"):
            release.stage(artifact, self.root / "other", "0.3.5", commit)
        metadata["commit"] = commit
        (artifact / "metadata.json").write_text(json.dumps(metadata))
        (artifact / "block-almanac-0.3.5.zip").write_bytes(b"tampered")
        with self.assertRaisesRegex(ValueError, "Checksum"):
            release.stage(artifact, self.root / "other", "0.3.5", commit)

    def test_version_mismatch_and_missing_sources(self):
        self.zip()
        with self.assertRaisesRegex(ValueError, "versions differ"):
            release.audit(self.archive, "0.3.6", None)
        del self.files["tsconfig.json"]
        self.zip()
        with self.assertRaisesRegex(ValueError, "Missing required"):
            release.audit(self.archive, "0.3.5", None)

    def test_unsafe_paths_and_excluded_material(self):
        for name in ("../escape", "/block-almanac/file", "wrong-root/file",
                     "block-almanac/../escape", "block-almanac/a/../../escape",
                     "block-almanac//file", "block-almanac/./file", "block-almanac/a\\b",
                     "block-almanac/.ai/private.md", "block-almanac/node_modules/a.js",
                     "block-almanac/scripts/release.py", "block-almanac/build/index.js.map",
                     "block-almanac/tests/test.php", "block-almanac/AGENTS.md"):
            with self.subTest(name=name), self.assertRaises(ValueError):
                release.audit(self.zip((name, b"unsafe")), "0.3.5", None)

    def test_symlinks_and_case_collisions_rejected(self):
        info = zipfile.ZipInfo("block-almanac/link")
        info.external_attr = (stat.S_IFLNK | 0o777) << 16
        with self.assertRaisesRegex(ValueError, "Symlink"):
            release.audit(self.zip((info, b"../../escape")), "0.3.5", None)
        with self.assertRaisesRegex(ValueError, "Duplicate"):
            release.audit(self.zip(("block-almanac/README.TXT", b"duplicate")), "0.3.5", None)

    def test_source_byte_mismatch_rejected(self):
        source = self.root / "source"
        source.mkdir()
        with self.assertRaisesRegex(ValueError, "Archive/source mismatch"):
            release.audit(self.zip(), "0.3.5", source)

    def test_bad_crc_rejected(self):
        self.zip()
        data = self.archive.read_bytes()
        self.archive.write_bytes(data.replace(b"export {};", b"broken {};", 1))
        with self.assertRaises(zipfile.BadZipFile):
            release.audit(self.archive, "0.3.5", None)

    def test_ref_injection_rejected_before_git(self):
        for tag in ("v0.3.5", "main", "--help", "0.3.5\ncommit=evil", "0.3.5;touch x",
                    "refs/tags/0.3.5", "0.3.5^{commit}", "01.2.3", "1.2.3-rc1"):
            with self.subTest(tag=tag), mock.patch.object(release, "git") as git:
                with self.assertRaises(ValueError):
                    release.resolve_tag(self.root, tag)
                git.assert_not_called()

    def test_tag_not_on_main_rejected(self):
        with mock.patch.object(release, "git", side_effect=["", "a" * 40]), \
                mock.patch.object(release.subprocess, "run", side_effect=subprocess.CalledProcessError(1, "git")):
            with self.assertRaises(subprocess.CalledProcessError):
                release.resolve_tag(self.root, "0.3.5")

    def test_existing_svn_tag_rejected_before_github_lookup(self):
        listing = b'<lists><list><entry><name>0.3.5</name></entry></list></lists>'
        with mock.patch.object(release.subprocess, "check_output", return_value=listing), \
                mock.patch.object(release.urllib.request, "urlopen") as lookup:
            with self.assertRaisesRegex(ValueError, "already exists"):
                release.unpublished("0.3.5", "owner/repo")
            lookup.assert_not_called()

    def test_network_errors_do_not_mean_unpublished(self):
        with mock.patch.object(release.subprocess, "check_output", side_effect=subprocess.CalledProcessError(1, "svn")):
            with self.assertRaises(subprocess.CalledProcessError):
                release.unpublished("0.3.5", "owner/repo")

    def test_github_existing_release_and_lookup_errors_fail_closed(self):
        listing = b'<lists><list /></lists>'
        with mock.patch.dict(release.os.environ, {"GH_TOKEN": "fixture-only"}), \
                mock.patch.object(release.subprocess, "check_output", return_value=listing):
            with mock.patch.object(release.urllib.request, "urlopen"):
                with self.assertRaisesRegex(ValueError, "GitHub release already exists"):
                    release.unpublished("0.3.5", "owner/repo")
            for status in (401, 403, 500):
                error = release.urllib.error.HTTPError("fixture", status, "failure", None, None)
                with self.subTest(status=status), \
                        mock.patch.object(release.urllib.request, "urlopen", side_effect=error):
                    with self.assertRaises(release.urllib.error.HTTPError):
                        release.unpublished("0.3.5", "owner/repo")
            missing = release.urllib.error.HTTPError("fixture", 404, "missing", None, None)
            with mock.patch.object(release.urllib.request, "urlopen", side_effect=missing):
                release.unpublished("0.3.5", "owner/repo")

    def test_github_only_check_never_contacts_svn(self):
        with mock.patch.dict(release.os.environ, {"GH_TOKEN": "fixture-only"}), \
                mock.patch.object(release.subprocess, "check_output") as svn:
            with mock.patch.object(release.urllib.request, "urlopen"):
                with self.assertRaisesRegex(ValueError, "GitHub release already exists"):
                    release.github_unpublished("0.3.5", "owner/repo")
            missing = release.urllib.error.HTTPError("fixture", 404, "missing", None, None)
            with mock.patch.object(release.urllib.request, "urlopen", side_effect=missing):
                release.github_unpublished("0.3.5", "owner/repo")
            svn.assert_not_called()

    def test_svn_readback_requires_exact_files_and_bytes(self):
        staged = self.root / "staged"
        staged.mkdir()
        (staged / "file.txt").write_bytes(b"approved")

        def export(command, **kwargs):
            destination = Path(command[-1])
            destination.mkdir()
            (destination / "file.txt").write_bytes(b"approved")

        with mock.patch.object(release.subprocess, "run", side_effect=export):
            release.verify_svn("0.3.5", staged)
            (staged / "file.txt").write_bytes(b"changed")
            with self.assertRaisesRegex(ValueError, "differs"):
                release.verify_svn("0.3.5", staged)
            (staged / "file.txt").write_bytes(b"approved")
            (staged / "extra.txt").write_bytes(b"extra")
            with self.assertRaisesRegex(ValueError, "differs"):
                release.verify_svn("0.3.5", staged)


if __name__ == "__main__":
    unittest.main()
