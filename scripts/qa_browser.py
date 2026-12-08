#!/usr/bin/env python3
"""Start and stop the Playwright CLI browser session that the QA skills use.

The session starts where the tests start: the base URL and viewport from qa-project.env, signed
in from the saved session file e2e/.auth/<role>.json (written by the `setup` project).

Usage (from anywhere):
  python3 scripts/qa_browser.py start [--session NAME] [--role ROLE] [--signed-out]
                                      [--url PATH_OR_URL] [--headed]
  python3 scripts/qa_browser.py stop [--session NAME]
  python3 scripts/qa_browser.py stop --all

  start        Open a browser session, set the viewport, load the saved sign-in and open the
               start page. Replaces a session of the same name. Prints one line when ready.
  --session    Session name (default: qa). Pass the same name as -s=NAME to scripts/pwcli.
  --role       Role whose saved session to load (default: standard).
  --signed-out Do not load a saved session. Start at BASE_URL, for exploring the sign-in.
  --url        Start page: a full URL, or a path relative to BASE_URL. Default: HOME_PATH when
               signed in, BASE_URL when signed out.
  --headed     Show the browser window.
  stop         Close one session, or every session with --all.

If the saved session is missing, or the start page shows the sign-in page, the script runs
`npx playwright test --project=setup` once to sign in again, then retries.

Standard library only. Exit code 0 means ready (or closed), 1 means failed.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import qa_config  # noqa: E402

ROOT = qa_config.ROOT
E2E = ROOT / "e2e"
CLI = E2E / "node_modules" / ".bin" / "playwright-cli"


class BrowserError(Exception):
    pass


def cli(session, *args, check=True):
    """Run one CLI command from the repository root and return its output."""
    if not CLI.exists():
        raise BrowserError("The Playwright CLI is not installed. Run: cd e2e && npm ci")
    cmd = [str(CLI)] + ([f"-s={session}"] if session else []) + list(args)
    done = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    out = (done.stdout or "") + (done.stderr or "")
    # The CLI exits 0 on a failed command and prints an "### Error" section instead.
    if check and ("### Error" in out or done.returncode != 0):
        raise BrowserError(f"playwright-cli {' '.join(args)} failed:\n{out.strip()[:600]}")
    return out


def location(session):
    out = cli(session, "--raw", "eval", "() => location.href")
    for line in out.splitlines():
        line = line.strip()
        if line:
            try:
                return json.loads(line)
            except ValueError:
                return line
    return ""


def sign_in_again(role, session_file):
    """Run the suite's setup project, which signs in and saves e2e/.auth/<role>.json."""
    print("Saved session missing or expired: running the setup project ...", file=sys.stderr)
    done = subprocess.run(["npx", "playwright", "test", "--project=setup"], cwd=E2E,
                          capture_output=True, text=True)
    if done.returncode != 0:
        tail = (done.stdout + done.stderr).strip()[-800:]
        raise BrowserError(f"The setup project failed, so there is no saved session:\n{tail}")
    if not session_file.exists():
        raise BrowserError(f"The setup project does not save a session for role '{role}' "
                           f"({session_file.relative_to(ROOT)}). Roles it signs in are SESSION_USERS "
                           "in e2e/testData/users.ts. Sign in through the login page for other roles.")


def start_url(cfg, args):
    base = cfg["BASE_URL"].rstrip("/") + "/"
    if args.url:
        return args.url if re.match(r"https?://", args.url) else base + args.url.lstrip("/")
    return base if args.signed_out else base + cfg.get("HOME_PATH", "").lstrip("/")


def start(args):
    cfg = qa_config.load()
    width, height = cfg["VIEWPORT"].split("x")
    url = start_url(cfg, args)
    session_file = E2E / ".auth" / f"{args.role}.json"
    login_path = cfg.get("LOGIN_PATH", "").strip("/")

    cli(args.session, "close", check=False)  # a session of this name may still be open
    cli(args.session, "open", *(["--headed"] if args.headed else []))
    cli(args.session, "resize", width, height)

    if not args.signed_out:
        if not session_file.exists():
            sign_in_again(args.role, session_file)
        cli(args.session, "state-load", str(session_file))
    cli(args.session, "goto", url)
    here = location(args.session)

    on_login_page = not args.signed_out and login_path and f"/{login_path}" in here
    if on_login_page:
        sign_in_again(args.role, session_file)
        cli(args.session, "state-load", str(session_file))
        cli(args.session, "goto", url)
        here = location(args.session)
        if f"/{login_path}" in here:
            raise BrowserError(f"Still on the sign-in page ({here}) after signing in again.")

    who = "signed out" if args.signed_out else f"role {args.role}"
    print(f"session {args.session} ready: {here} (viewport {width}x{height}, {who})")
    return 0


def stop(args):
    if args.all:
        cli(None, "close-all", check=False)
        print("all browser sessions closed")
    else:
        cli(args.session, "close", check=False)
        print(f"session {args.session} closed")
    return 0


def main(argv):
    parser = argparse.ArgumentParser(description="Start and stop the QA skills' Playwright CLI session.")
    sub = parser.add_subparsers(dest="command", required=True)
    p_start = sub.add_parser("start")
    p_start.add_argument("--session", default="qa")
    p_start.add_argument("--role", default="standard")
    p_start.add_argument("--signed-out", action="store_true")
    p_start.add_argument("--url")
    p_start.add_argument("--headed", action="store_true")
    p_stop = sub.add_parser("stop")
    p_stop.add_argument("--session", default="qa")
    p_stop.add_argument("--all", action="store_true")
    args = parser.parse_args(argv)
    try:
        return start(args) if args.command == "start" else stop(args)
    except BrowserError as err:
        print(f"ERROR: {err}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
