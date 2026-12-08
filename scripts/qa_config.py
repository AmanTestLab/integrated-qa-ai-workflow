#!/usr/bin/env python3
"""Read the project settings in qa-project.env.

Precedence (highest first): real environment variables, e2e/.env, qa-project.env.
This matches e2e/env/config.ts, so the suite, the scripts and CI see the same values.

Usage (from anywhere):
  python3 scripts/qa_config.py                print every setting as KEY=value
  python3 scripts/qa_config.py KEY            print one value (exit 1 if unknown)
  python3 scripts/qa_config.py --check        check required keys and the browser CLI config
  python3 scripts/qa_config.py --sync-cli     write VIEWPORT into e2e/.playwright/cli.config.json
  python3 scripts/qa_config.py --github-env   print non-secret settings for $GITHUB_ENV

Standard library only.
"""
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG_FILE = ROOT / "qa-project.env"
LOCAL_FILE = ROOT / "e2e" / ".env"
# Config of the Playwright CLI browser (`npx playwright cli`, run from e2e/). It is read from
# .playwright/cli.config.json in the working directory.
CLI_CONFIG_FILE = ROOT / "e2e" / ".playwright" / "cli.config.json"

REQUIRED = [
    "PROJECT_NAME", "PROJECT_SLUG", "BASE_URL", "HOME_PATH", "VIEWPORT",
    "GIT_BASE_BRANCH",
]
# Never exported to CI logs or $GITHUB_ENV by this script.
SECRET = re.compile(r"PASSWORD|TOKEN|SECRET|API_KEY", re.I)
LINE = re.compile(r"^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$")


def parse_env_file(path):
    values = {}
    if not path.exists():
        return values
    for raw in path.read_text(encoding="utf-8").splitlines():
        if not raw.strip() or raw.lstrip().startswith("#"):
            continue
        m = LINE.match(raw)
        if not m:
            continue
        key, value = m.group(1), m.group(2)
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        values[key] = value
    return values


def load():
    """Return the merged settings. Keys come from qa-project.env; overrides from e2e/.env and env."""
    merged = parse_env_file(CONFIG_FILE)
    merged.update(parse_env_file(LOCAL_FILE))
    for key in list(merged):
        if os.environ.get(key, "").strip():
            merged[key] = os.environ[key].strip()
    return merged


def get(key, default=""):
    return load().get(key) or default


def cli_config(viewport):
    """The Playwright CLI browser config: headless, isolated in-memory profile, the suite's viewport."""
    width, height = (int(x) for x in viewport.split("x"))
    return {
        "browser": {
            "browserName": "chromium",
            "isolated": True,
            "launchOptions": {"headless": True},
            "contextOptions": {"viewport": {"width": width, "height": height}},
        },
        "console": {"level": "warning"},
        "outputDir": "../.playwright-cli",
    }


def cli_viewport():
    if not CLI_CONFIG_FILE.exists():
        return None
    vp = json.loads(CLI_CONFIG_FILE.read_text(encoding="utf-8")).get("browser", {}).get("contextOptions", {}).get("viewport")
    return f"{vp['width']}x{vp['height']}" if vp else None


def check():
    cfg = load()
    problems = [f"missing {k}" for k in REQUIRED if not cfg.get(k)]
    if cfg.get("PROJECT_SLUG") and not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", cfg["PROJECT_SLUG"]):
        problems.append("PROJECT_SLUG must be lowercase letters, digits and hyphens")
    if cfg.get("BASE_URL") and not re.match(r"https?://", cfg["BASE_URL"]):
        problems.append("BASE_URL must start with http:// or https://")
    if cfg.get("VIEWPORT") and not re.fullmatch(r"\d+x\d+", cfg["VIEWPORT"]):
        problems.append("VIEWPORT must be WIDTHxHEIGHT, for example 1680x906")
    if cfg.get("JIRA_PROJECT_KEY") and cfg["JIRA_PROJECT_KEY"] in [
        p.strip() for p in cfg.get("JIRA_READ_ONLY_PROJECTS", "").split(",")
    ]:
        problems.append("JIRA_PROJECT_KEY is listed in JIRA_READ_ONLY_PROJECTS")
    for key in ("JIRA_TRANSITION_SCENARIOS_WRITTEN", "JIRA_TRANSITION_AUTOMATION_STARTED", "JIRA_TRANSITION_AUTOMATION_REVIEW"):
        if cfg.get(key) and not cfg[key].isdigit():
            problems.append(f"{key} must be a numeric Jira transition ID, or blank")
    vp = cli_viewport()
    if vp is None:
        problems.append(f"{CLI_CONFIG_FILE.relative_to(ROOT)} is missing (run --sync-cli)")
    elif cfg.get("VIEWPORT") and vp != cfg["VIEWPORT"]:
        problems.append(f"{CLI_CONFIG_FILE.relative_to(ROOT)} viewport is {vp}, config is {cfg['VIEWPORT']} (run --sync-cli)")
    if not cfg.get("STANDARD_USERNAME") or not cfg.get("STANDARD_PASSWORD"):
        print("NOTE: STANDARD_USERNAME or STANDARD_PASSWORD is not set (qa-project.env, e2e/.env or env). "
              "That is fine only for an app without sign-in.")
    for p in problems:
        print(f"PROBLEM: {p}")
    if not problems:
        print(f"OK: {CONFIG_FILE.name} for {cfg['PROJECT_NAME']} ({cfg['BASE_URL']})")
    return 1 if problems else 0


def sync_cli():
    viewport = get("VIEWPORT")
    if not re.fullmatch(r"\d+x\d+", viewport):
        print("PROBLEM: VIEWPORT must be WIDTHxHEIGHT, for example 1680x906")
        return 1
    CLI_CONFIG_FILE.parent.mkdir(parents=True, exist_ok=True)
    CLI_CONFIG_FILE.write_text(json.dumps(cli_config(viewport), indent=2) + "\n", encoding="utf-8")
    print(f"Set the Playwright CLI browser viewport to {viewport} in {CLI_CONFIG_FILE.relative_to(ROOT)}. "
          "Close open sessions (npx playwright cli close-all) to apply it.")
    return 0


def main(argv):
    if not argv:
        for k, v in load().items():
            print(f"{k}={'<set>' if SECRET.search(k) and v else v}")
        return 0
    if argv[0] == "--check":
        return check()
    if argv[0] == "--sync-cli":
        return sync_cli()
    if argv[0] == "--github-env":
        for k, v in load().items():
            if not SECRET.search(k) and "\n" not in v:
                print(f"{k}={v}")
        return 0
    if argv[0].startswith("-"):
        print(__doc__)
        return 2
    cfg = load()
    if argv[0] not in cfg:
        print(f"unknown key: {argv[0]}", file=sys.stderr)
        return 1
    print(cfg[argv[0]])
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
