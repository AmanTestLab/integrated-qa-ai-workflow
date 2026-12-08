#!/usr/bin/env python3
"""Generate .opencode/agents/*.md from .claude/agents/*.md.

.claude/agents is the source. Cursor and Claude Code read it directly. OpenCode needs its own
frontmatter (mode, a tools map), so this script writes that copy. Skills need no copy: Claude
Code, Cursor and OpenCode all read .claude/skills.

  python3 scripts/qa_agents_sync.py          write the OpenCode agents
  python3 scripts/qa_agents_sync.py --check  exit 1 if they are out of date
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / ".claude" / "agents"
DST = ROOT / ".opencode" / "agents"
BUILTIN = {"Read": "read", "Write": "write", "Edit": "edit", "Bash": "bash",
           "Grep": "grep", "Glob": "glob", "Skill": "skill"}


def convert(text: str) -> str:
    m = re.match(r"---\n(.*?)\n---\n(.*)", text, re.S)
    meta = dict(line.split(": ", 1) for line in m.group(1).splitlines() if ": " in line)
    tools = {}
    for tool in (t.strip() for t in meta.get("tools", "").split(",") if t.strip()):
        if tool in BUILTIN:
            tools[BUILTIN[tool]] = True
        elif tool.startswith("mcp__"):
            tools[tool.split("__")[1] + "_*"] = True
    out = ["---", f"description: {meta['description']}", "mode: subagent", "tools:"]
    out += [f"  {name}: true" for name in sorted(tools)]
    out += ["---", m.group(2)]
    return "\n".join(out)


def main() -> int:
    stale = False
    DST.mkdir(parents=True, exist_ok=True)
    for src in sorted(SRC.glob("*.md")):
        want = convert(src.read_text())
        dst = DST / src.name
        if "--check" in sys.argv:
            if not dst.exists() or dst.read_text() != want:
                print(f"out of date: {dst.relative_to(ROOT)}")
                stale = True
        else:
            dst.write_text(want)
            print(f"wrote {dst.relative_to(ROOT)}")
    return 1 if stale else 0


if __name__ == "__main__":
    sys.exit(main())
