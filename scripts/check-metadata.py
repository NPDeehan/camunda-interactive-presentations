#!/usr/bin/env python3
"""Check SKILL.md metadata against the limits the upload enforces.

`claude plugin validate` does NOT check these, so a skill can validate cleanly and
still be rejected on upload. Run this before packaging or publishing:

    python scripts/check-metadata.py
"""
import io, sys, pathlib

MAX_NAME, MAX_DESC = 64, 1024
root = pathlib.Path(__file__).resolve().parent.parent
fails = []

for skill in sorted((root / "skills").glob("*/SKILL.md")):
    text = io.open(skill, encoding="utf-8").read()
    if not text.startswith("---"):
        fails.append(f"{skill.name}: no YAML frontmatter")
        continue
    fm = text.split("---")[1]
    meta = {}
    for line in fm.strip().split("\n"):
        if ": " not in line:
            fails.append(f"{skill}: cannot parse frontmatter line: {line[:60]}")
            continue
        k, v = line.split(": ", 1)
        meta[k.strip()] = v.strip()

    for key, limit in (("name", MAX_NAME), ("description", MAX_DESC)):
        raw = meta.get(key)
        if raw is None:
            fails.append(f"{skill}: missing '{key}'")
            continue
        # a quoted scalar: measure the value, not the quotes
        val = raw[1:-1] if len(raw) > 1 and raw[0] in "'\"" and raw[-1] == raw[0] else raw
        # An unquoted value containing ": " silently breaks the whole frontmatter.
        if raw[0] not in "'\"" and ": " in val:
            fails.append(f"{skill}: '{key}' is unquoted and contains a colon-space, "
                         f"which makes the frontmatter fail to parse SILENTLY")
        if len(val) > limit:
            fails.append(f"{skill}: '{key}' is {len(val)} chars, limit is {limit} "
                         f"(over by {len(val) - limit})")
        else:
            print(f"ok  {skill.parent.name}/{key}: {len(val)}/{limit}")

if fails:
    print("\nFAILED:", file=sys.stderr)
    for f in fails:
        print("  -", f, file=sys.stderr)
    sys.exit(1)
print("\nAll skill metadata within limits.")
