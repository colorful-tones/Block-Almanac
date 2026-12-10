#!/usr/bin/env python3
"""Validate the canonical wp-scripts ZIP; never build a second package manifest."""
import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import stat
import subprocess
import tempfile
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
import zipfile

SEMVER = r"(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)"
SLUG = "block-almanac"
SVN = f"https://plugins.svn.wordpress.org/{SLUG}"
REQUIRED = {
    "block-almanac.php", "block.json", "package.json", "readme.txt", "LICENSE",
    "build/index.js", "build/index.asset.php", "build/index.css", "build/index-rtl.css",
    "assets/discovery.js", "assets/generator.js", "assets/navigation.js",
    "assets/fonts/OFL.txt", "tsconfig.json", "webpack.config.js",
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def version(value):
    require(re.fullmatch(SEMVER, value) is not None, "Tag must be numeric X.Y.Z (no v prefix)")
    return value


def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args], text=True).strip()


def resolve_tag(repo, tag):
    version(tag)  # Validate before constructing a ref or invoking git.
    git(repo, "fetch", "--no-tags", "origin",
        "+refs/heads/main:refs/remotes/origin/main",
        f"+refs/tags/{tag}:refs/tags/{tag}")
    sha = git(repo, "rev-parse", "--verify", f"refs/tags/{tag}^{{commit}}")
    # Exact commit membership, not a tag/branch name substring match.
    subprocess.run(["git", "-C", str(repo), "merge-base", "--is-ancestor",
                    sha, "refs/remotes/origin/main"], check=True)
    return sha


def versions(files, expected):
    version(expected)
    package = json.loads(files["package.json"])["version"]
    php = re.search(r"^\s*\*?\s*Version:\s*(\S+)", files["block-almanac.php"].decode(), re.M)
    readme = re.search(r"^Stable tag:\s*(\S+)", files["readme.txt"].decode(), re.M | re.I)
    if php is None or readme is None:
        raise ValueError("Missing plugin Version or readme Stable tag")
    require(package == php[1] == readme[1] == expected, "Tag/package/plugin/readme versions differ")


def audit(archive, expected, source):
    """Safety/required-source checks, not an alternate packaging allowlist."""
    files = {}
    seen = set()
    total = 0
    with zipfile.ZipFile(archive) as zipped:
        require(len(zipped.infolist()) <= 2000, "Too many archive entries")
        for info in zipped.infolist():
            name = info.filename
            path = PurePosixPath(name)
            require(re.fullmatch(r"[A-Za-z0-9_./@+-]+", name) is not None,
                    f"Unsafe archive name: {name!r}")
            require(not path.is_absolute() and all(p not in ("", ".", "..") for p in name.rstrip('/').split('/')),
                    f"Unsafe archive path: {name}")
            require(path.parts[0] == SLUG and len(path.parts) > 1 or name == SLUG + "/",
                    "Archive must have one block-almanac/ root")
            require(name.lower() not in seen, f"Duplicate archive path: {name}")
            seen.add(name.lower())
            mode = info.external_attr >> 16
            require(not stat.S_ISLNK(mode), f"Symlink in archive: {name}")
            require(stat.S_IFMT(mode) in (0, stat.S_IFREG, stat.S_IFDIR), "Special archive entry")
            if info.is_dir():
                continue
            relative = path.relative_to(SLUG).as_posix()
            require(not any(p.startswith('.') or p in {"node_modules", "vendor", "tests", "scripts", "__pycache__"}
                            for p in PurePosixPath(relative).parts), f"Excluded material: {relative}")
            require(not relative.endswith((".map", ".zip", ".pyc")) and
                    PurePosixPath(relative).name not in {"AGENTS.md", "composer.json", "composer.lock"},
                    f"Development/private material: {relative}")
            total += info.file_size
            require(total <= 50 * 1024 * 1024, "Archive exceeds safety size limit")
            files[relative] = zipped.read(info)  # Reads every member and validates its CRC.
    require(REQUIRED <= files.keys(), f"Missing required files: {sorted(REQUIRED - files.keys())}")
    require(any(p.startswith("src/") and p.endswith(".ts") for p in files), "Missing readable TypeScript")
    versions(files, expected)
    if source is not None:
        source = Path(source).resolve()
        required_sources = {p.relative_to(source).as_posix() for p in (source / "src").rglob("*") if p.is_file()}
        require(required_sources <= files.keys(), "Missing readable runtime sources")
        for name, data in files.items():
            local = source / name
            require(local.resolve().is_relative_to(source) and not local.is_symlink(), "Unsafe source path")
            require(local.is_file() and local.read_bytes() == data, f"Archive/source mismatch: {name}")
    return files


def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def candidate(archive, source, output, tag, commit):
    require(re.fullmatch(r"[0-9a-f]{40}", commit) is not None, "Invalid commit")
    require(git(source, "rev-parse", "HEAD") == commit, "Checkout differs from candidate commit")
    files = audit(archive, tag, source)
    output.mkdir(parents=True, exist_ok=False)
    name = f"{SLUG}-{tag}.zip"
    shutil.copyfile(archive, output / name)
    checksum = digest(output / name)
    (output / "SHA256SUMS").write_text(f"{checksum}  {name}\n")
    (output / "metadata.json").write_text(json.dumps({"version": tag, "commit": commit,
                                                   "zip": name, "sha256": checksum,
                                                   "files": len(files)}, indent=2) + "\n")
    print(f"Verified {len(files)} files; {commit}; SHA256 {checksum}")


def stage(artifact, destination, tag, commit):
    version(tag)
    metadata = json.loads((artifact / "metadata.json").read_text())
    name = f"{SLUG}-{tag}.zip"
    require(metadata.get("version") == tag and metadata.get("commit") == commit and
            metadata.get("zip") == name, "Artifact metadata differs from build outputs")
    checksum = digest(artifact / name)
    require(metadata.get("sha256") == checksum and
            (artifact / "SHA256SUMS").read_text() == f"{checksum}  {name}\n", "Checksum mismatch")
    files = audit(artifact / name, tag, None)
    require(metadata.get("files") == len(files), "Artifact file count mismatch")
    destination.mkdir(parents=True, exist_ok=False)
    for name, data in files.items():
        path = destination / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    print(f"Staged exact tested ZIP: {len(files)} files; SHA256 {checksum}")


def github_unpublished(tag, repository):
    version(tag)
    require(re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repository), "Invalid repository")
    request = urllib.request.Request(f"https://api.github.com/repos/{repository}/releases/tags/{tag}",
                                    headers={"Authorization": "Bearer " + os.environ["GH_TOKEN"],
                                             "Accept": "application/vnd.github+json"})
    try:
        with urllib.request.urlopen(request, timeout=30):
            raise ValueError("GitHub release already exists; never overwrite a release")
    except urllib.error.HTTPError as error:
        if error.code != 404:
            raise
    print("No existing GitHub release")


def unpublished(tag, repository):
    version(tag)
    require(re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repository), "Invalid repository")
    # Listing the parent must succeed: network/auth/missing repository errors fail closed.
    listing = subprocess.check_output(["svn", "list", "--xml", "--non-interactive", SVN + "/tags/"])
    require(tag not in [e.text for e in ET.fromstring(listing).findall(".//entry/name")],
            "WordPress.org SVN tag already exists; never overwrite a release")
    github_unpublished(tag, repository)
    print("No existing SVN tag or GitHub release")


def verify_svn(tag, staged):
    version(tag)
    with tempfile.TemporaryDirectory() as temporary:
        exported = Path(temporary) / "export"
        subprocess.run(["svn", "export", "--non-interactive", SVN + "/tags/" + tag,
                        str(exported)], check=True)
        def tree(root):
            result = {}
            for path in root.rglob("*"):
                require(not path.is_symlink(), "SVN export contains symlink")
                if path.is_file():
                    result[path.relative_to(root).as_posix()] = digest(path)
            return result
        require(tree(exported) == tree(staged), "Published SVN tag differs from exact tested ZIP")
    print("Published SVN tag file names and SHA256 hashes exactly match tested ZIP")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    resolve = commands.add_parser("resolve")
    resolve.add_argument("--repo", type=Path, required=True)
    resolve.add_argument("--tag", required=True)
    build = commands.add_parser("candidate")
    build.add_argument("--archive", type=Path, required=True)
    build.add_argument("--source", type=Path, required=True)
    build.add_argument("--output", type=Path, required=True)
    for name in ("stage", "verify-svn", "unpublished", "github-unpublished"):
        sub = commands.add_parser(name)
        if name == "stage":
            sub.add_argument("--artifact", type=Path, required=True)
            sub.add_argument("--destination", type=Path, required=True)
            sub.add_argument("--commit", required=True)
        elif name == "verify-svn":
            sub.add_argument("--staged", type=Path, required=True)
        else:
            sub.add_argument("--repository", required=True)
        sub.add_argument("--tag", required=True)
    build.add_argument("--tag", required=True)
    build.add_argument("--commit", required=True)
    args = vars(parser.parse_args())
    command = args.pop("command")
    if command == "resolve":
        print(resolve_tag(**args))
    else:
        globals()[command.replace("-", "_")](**args)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError, zipfile.BadZipFile) as error:
        raise SystemExit(f"Release validation failed: {error}") from error
