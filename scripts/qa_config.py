#!/usr/bin/env python3
"""Read the project settings in qa-project.env.

Precedence (highest first): real environment variables, e2e/.env, qa-project.env.
This matches e2e/env/config.ts, so the suite, the scripts and CI see the same values.

Usage (from anywhere):
  python3 scripts/qa_config.py                print every setting as KEY=value
  python3 scripts/qa_config.py KEY            print one value (exit 1 if unknown)
  python3 scripts/qa_config.py --check        check required keys and .mcp.json
  python3 scripts/qa_config.py --sync-mcp     write VIEWPORT into .mcp.json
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
MCP_FILE = ROOT / ".mcp.json"
CODEX_MCP_FILE = ROOT / ".codex" / "config.toml"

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


def mcp_viewport():
    if not MCP_FILE.exists():
        return None
    args = json.loads(MCP_FILE.read_text(encoding="utf-8"))["mcpServers"].get("playwright", {}).get("args", [])
    if "--viewport-size" in args:
        i = args.index("--viewport-size")
        return args[i + 1] if i + 1 < len(args) else None
    return None


def codex_mcp_viewport():
    """Read the Playwright viewport from the project Codex MCP config."""
    if not CODEX_MCP_FILE.exists():
        return None
    text = CODEX_MCP_FILE.read_text(encoding="utf-8")
    match = re.search(r'"--viewport-size",\s*"(\d+x\d+)"', text)
    return match.group(1) if match else None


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
    vp = mcp_viewport()
    if vp is not None and cfg.get("VIEWPORT") and vp != cfg["VIEWPORT"]:
        problems.append(f".mcp.json viewport is {vp}, config is {cfg['VIEWPORT']} (run --sync-mcp)")
    codex_vp = codex_mcp_viewport()
    if codex_vp is not None and cfg.get("VIEWPORT") and codex_vp != cfg["VIEWPORT"]:
        problems.append(f".codex/config.toml viewport is {codex_vp}, config is {cfg['VIEWPORT']} (run --sync-mcp)")
    if not cfg.get("STANDARD_USERNAME") or not cfg.get("STANDARD_PASSWORD"):
        print("NOTE: STANDARD_USERNAME or STANDARD_PASSWORD is not set (qa-project.env, e2e/.env or env). "
              "That is fine only for an app without sign-in.")
    for p in problems:
        print(f"PROBLEM: {p}")
    if not problems:
        print(f"OK: {CONFIG_FILE.name} for {cfg['PROJECT_NAME']} ({cfg['BASE_URL']})")
    return 1 if problems else 0


def sync_mcp():
    viewport = get("VIEWPORT")
    data = json.loads(MCP_FILE.read_text(encoding="utf-8"))
    args = data["mcpServers"]["playwright"]["args"]
    if "--viewport-size" in args:
        args[args.index("--viewport-size") + 1] = viewport
    else:
        args += ["--viewport-size", viewport]
    MCP_FILE.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    # Keep the repo-local Codex MCP server in step with the Playwright suite too.
    if CODEX_MCP_FILE.exists():
        text = CODEX_MCP_FILE.read_text(encoding="utf-8")
        text = re.sub(r'("--viewport-size",\s*")[^"]+("[,\]])', rf'\g<1>{viewport}\2', text)
        CODEX_MCP_FILE.write_text(text, encoding="utf-8")
    print(f"Set the Playwright MCP viewport to {viewport} in {MCP_FILE.name} and Codex config when present. Restart the agent to apply it.")
    return 0


def main(argv):
    if not argv:
        for k, v in load().items():
            print(f"{k}={'<set>' if SECRET.search(k) and v else v}")
        return 0
    if argv[0] == "--check":
        return check()
    if argv[0] == "--sync-mcp":
        return sync_mcp()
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
