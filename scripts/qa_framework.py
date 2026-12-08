#!/usr/bin/env python3
"""Manage the shared layer of the QA workflow (paths in framework-manifest.txt).

Usage (from anywhere):
  python3 scripts/qa_framework.py files [--shared | --project]
      List tracked files in the shared layer or the project layer.
  python3 scripts/qa_framework.py changed [<base-ref>]
      List shared-layer files changed since <base-ref> (default: GIT_BASE_BRANCH), including
      uncommitted changes. Exit 1 if any changed.
  python3 scripts/qa_framework.py verify
      Check the project adapter contract the framework relies on. Exit 1 on a problem.
  python3 scripts/qa_framework.py sync <remote> [--ref <branch>] [--dry-run]
      Copy the shared layer from <remote>/<branch> (the workflow repository) into the working
      tree. Never commits. Refuses while shared files have uncommitted changes.

Standard library only.
"""
import argparse
import fnmatch
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = "framework-manifest.txt"
sys.path.insert(0, str(Path(__file__).resolve().parent))
import qa_config  # noqa: E402


def git(*args, check=True):
    out = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True)
    if check and out.returncode != 0:
        sys.exit(f"git {' '.join(args)} failed: {out.stderr.strip()}")
    return out.stdout


def parse_manifest(text):
    return [line.strip() for line in text.splitlines() if line.strip() and not line.lstrip().startswith("#")]


def manifest_paths():
    path = ROOT / MANIFEST
    if not path.exists():
        sys.exit(f"{MANIFEST} not found at the repository root")
    return parse_manifest(path.read_text(encoding="utf-8"))


def is_shared(path, entries):
    for entry in entries:
        if entry.endswith("/") and path.startswith(entry):
            return True
        if path == entry or fnmatch.fnmatch(path, entry):
            return True
    return False


def tracked_files():
    """Tracked files plus untracked ones that are not ignored."""
    return sorted({f for f in git("ls-files", "--cached", "--others", "--exclude-standard").splitlines() if f})


def status_paths():
    """Paths with uncommitted changes (staged, unstaged or untracked), rename targets included."""
    paths = []
    for line in git("status", "--porcelain", "-uall").splitlines():
        name = line[3:]
        paths.extend(part.strip() for part in name.split(" -> "))
    return paths


# ---- files ----------------------------------------------------------------------------------

def cmd_files(args):
    entries = manifest_paths()
    for f in tracked_files():
        shared = is_shared(f, entries)
        if (args.shared and shared) or (args.project and not shared) or not (args.shared or args.project):
            print(f"{'shared ' if shared else 'project'}  {f}" if not (args.shared or args.project) else f)
    return 0


# ---- changed --------------------------------------------------------------------------------

def cmd_changed(args):
    base = args.base or qa_config.get("GIT_BASE_BRANCH", "main")
    entries = manifest_paths()
    merge_base = git("merge-base", base, "HEAD", check=False).strip()
    if not merge_base:
        sys.exit(f"cannot find a merge base with {base}")
    names = set(git("diff", "--name-only", merge_base).splitlines())
    names |= set(status_paths())
    changed = sorted(n for n in names if n and is_shared(n, entries))
    for n in changed:
        print(n)
    return 1 if changed else 0


# ---- verify ---------------------------------------------------------------------------------

def read(rel):
    p = ROOT / rel
    return p.read_text(encoding="utf-8") if p.exists() else None


def cmd_verify(_args):
    problems, notes = [], []
    entries = manifest_paths()

    for entry in entries:
        target = ROOT / entry.rstrip("/")
        if not target.exists():
            problems.append(f"shared path missing: {entry}")

    if subprocess.run([sys.executable, str(ROOT / "scripts" / "qa_config.py"), "--check"],
                      capture_output=True, text=True).returncode != 0:
        problems.append("qa-project.env has problems (run python3 scripts/qa_config.py --check)")

    cfg = qa_config.load()

    login = read("e2e/pages/LoginPage.ts")
    if login is None:
        problems.append("e2e/pages/LoginPage.ts is missing (the auth setup needs LoginPage)")
    else:
        if not re.search(r"export\s+class\s+LoginPage\b", login):
            problems.append("e2e/pages/LoginPage.ts does not export class LoginPage")
        for method in ("goto", "signIn"):
            if not re.search(rf"\basync\s+{method}\s*\(", login):
                problems.append(f"LoginPage has no async {method}() method")

    fixtures = read("e2e/fixtures/index.ts")
    if fixtures is None:
        problems.append("e2e/fixtures/index.ts is missing")
    else:
        if not re.search(r"from\s+['\"]\./framework['\"]", fixtures):
            problems.append("e2e/fixtures/index.ts does not extend ./framework")
        if "loginPage" not in fixtures:
            problems.append("e2e/fixtures/index.ts has no loginPage fixture")
        if not re.search(r"export\s*\{[^}]*\bexpect\b", fixtures) or not re.search(r"export\s+const\s+test\b", fixtures):
            problems.append("e2e/fixtures/index.ts must export `test` and `expect`")

    test_data = "\n".join(p.read_text(encoding="utf-8") for p in sorted((ROOT / "e2e" / "testData").glob("*.ts"))) \
        if (ROOT / "e2e" / "testData").exists() else ""
    if not re.search(r"export\s+const\s+SESSION_USERS\b", test_data):
        problems.append("e2e/testData does not export SESSION_USERS (roles the auth setup signs in)")
    elif re.search(r"SESSION_USERS[^=]*=\s*\{\s*\}", test_data):
        if cfg.get("LOGIN_PATH"):
            notes.append("SESSION_USERS is empty but LOGIN_PATH is set: sessions will be anonymous")
    elif not re.search(r"SESSION_USERS[^=]*=\s*\{[^}]*?(?:^|[{,\s])['\"]?standard['\"]?\s*:", test_data, re.S | re.M):
        problems.append("SESSION_USERS must include a `standard` role (the ui and seed projects start from it)")
    if not re.search(r"export\s+const\s+USERS\b", test_data):
        problems.append("e2e/testData does not export USERS")

    for f in ("e2e/tests", "e2e/pages", "e2e/testData"):
        if not (ROOT / f).exists():
            problems.append(f"{f}/ is missing")

    for n in notes:
        print(f"NOTE: {n}")
    for p in problems:
        print(f"PROBLEM: {p}")
    if not problems:
        print("OK: shared layer present and the project adapters meet the framework contract")
    return 1 if problems else 0


# ---- sync -----------------------------------------------------------------------------------

def cmd_sync(args):
    ref = f"{args.remote}/{args.ref}"
    git("fetch", args.remote, args.ref)
    upstream_manifest = git("show", f"{ref}:{MANIFEST}", check=False)
    if not upstream_manifest:
        sys.exit(f"{ref} has no {MANIFEST}; is {args.remote} the workflow repository?")
    entries = sorted(set(parse_manifest(upstream_manifest)) | set(manifest_paths()))

    dirty = sorted({p for p in status_paths() if is_shared(p, entries)})
    if dirty:
        print("Shared files have uncommitted changes. Commit or stash them first:")
        print("\n".join(f"  {d}" for d in dirty))
        return 1

    upstream_files = {f for f in git("ls-tree", "-r", "--name-only", ref).splitlines() if is_shared(f, entries)}
    local_files = {f for f in git("ls-files").splitlines() if is_shared(f, entries)}
    to_copy = sorted(upstream_files)
    to_delete = sorted(local_files - upstream_files)

    if args.dry_run:
        diff = git("diff", "--stat", "HEAD", ref, "--", *entries, check=False)
        print(diff or "The shared layer already matches upstream.")
        for d in to_delete:
            print(f"would delete {d}")
        return 0

    if to_copy:
        git("checkout", ref, "--", *to_copy)
    for d in to_delete:
        git("rm", "-q", "--", d)
    subprocess.run([sys.executable, str(ROOT / "scripts" / "qa_config.py"), "--sync-cli"], cwd=ROOT)
    print(git("diff", "--cached", "--stat") or "The shared layer already matched upstream.")
    print("Not committed. Next: cd e2e && npm ci && npm run typecheck && npm test, and "
          "python3 scripts/qa_framework.py verify. Then commit as 'chore(framework): sync from "
          f"{ref}' on a branch and open a pull request.")
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    f = sub.add_parser("files")
    g = f.add_mutually_exclusive_group()
    g.add_argument("--shared", action="store_true")
    g.add_argument("--project", action="store_true")
    c = sub.add_parser("changed")
    c.add_argument("base", nargs="?")
    sub.add_parser("verify")
    s = sub.add_parser("sync")
    s.add_argument("remote")
    s.add_argument("--ref", default="main")
    s.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    return {"files": cmd_files, "changed": cmd_changed, "verify": cmd_verify, "sync": cmd_sync}[args.cmd](args)


if __name__ == "__main__":
    sys.exit(main())
