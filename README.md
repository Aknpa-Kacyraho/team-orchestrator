**English** | [简体中文](README.zh-CN.md)

# Team Orchestrator

A generic **1+N multi-agent team** skill for [OpenCode](https://opencode.ai): one architect session plus long-lived subagent sessions, coordinating through files instead of chat memory.

## Why

- Sessions get compacted, closed, or deleted; files do not.
- Long-lived subagents need stable boundaries instead of having their role re-explained every time.
- The recovery flow turns "who is online, where the task is, what comes next" into checkable file state.
- Task state has a single authority; STATUS is only a report, so they no longer drift apart.
- The checker turns mechanically verifiable rules (state, Owner, evidence, dependencies, capacity) into errors/warnings.

## Install

Place the repository in OpenCode's global skills directory and install three commands:

```powershell
# Windows
git clone https://github.com/Aknpa-Kacyraho/team-orchestrator.git "$env:USERPROFILE\.config\opencode\skills\team-orchestrator"
New-Item -ItemType Directory -Force "$env:USERPROFILE\.config\opencode\commands" | Out-Null
Copy-Item "$env:USERPROFILE\.config\opencode\skills\team-orchestrator\commands\team*.md" "$env:USERPROFILE\.config\opencode\commands\"
```

```bash
# macOS / Linux
git clone https://github.com/Aknpa-Kacyraho/team-orchestrator.git ~/.config/opencode/skills/team-orchestrator
mkdir -p ~/.config/opencode/commands
cp ~/.config/opencode/skills/team-orchestrator/commands/team*.md ~/.config/opencode/commands/
```

If an installation directory already exists:

```bash
cd ~/.config/opencode/skills/team-orchestrator && git pull
```

You can also install it only at the project level under `.opencode/skills/team-orchestrator/`; in that case the commands need to be copied separately to `.opencode/commands/`.

## Usage

```text
/team           # Daily status check: read authoritative state + run checker, no pinging
/team-check     # Lightweight structural check: reads only BOARD/archive/sessions
/team-recover   # Full recovery: ping only subagents that are in progress / blocked / need REVIEW
```

In most cases use `/team`. Use `/team-recover` only when you need to continue in-progress tasks or when the parent session's context has been lost.

Before first use, the project needs `docs/team/`. Initialize it from the templates:

```bash
mkdir -p docs/team
cp -r <skill>/templates/* docs/team/
# Replace <...> placeholders and create roles/<role>/CHARTER|MEMORY|STATUS.md
```

Existing projects can keep using the `<role>/` layout; the checker recognizes both `<role>/` and `roles/<role>/`.

For detailed steps, see "New Project Initialization" in `SKILL.md`.

## Directory Structure

```text
team-orchestrator/
├── SKILL.md                 # Instructions for the agent
├── references/OPERATIONS.md # Detailed formats, checker rules, migration steps
├── commands/
│   ├── team.md              # /team
│   ├── team-check.md        # /team-check
│   └── team-recover.md      # /team-recover
├── templates/               # Copy into the project's docs/team/
│   ├── PROTOCOL.md
│   ├── ARCHITECT.md
│   ├── CHARTER.md
│   ├── MEMORY.md
│   ├── STATUS.md
│   ├── BOARD.md
│   ├── HANDOFF.md
│   ├── RECOVERY.log.md
│   ├── START.md
│   ├── archive/YYYY-MM.md
│   └── sessions.json
├── scripts/team-check.mjs   # Read-only structural/consistency checker
├── tests/fixture/           # Minimal project for CI
└── .github/workflows/       # node --check + fixture check
```

## Checker Script

```bash
node scripts/team-check.mjs /path/to/project
node scripts/team-check.mjs /path/to/project --json
node scripts/team-check.mjs /path/to/project --strict
node scripts/team-check.mjs /path/to/project --now 2026-12-02
```

Checks:

- Whether `PROTOCOL.md`, `BOARD.md`, `sessions.json` exist
- The BOARD active task table (fixed 7 columns) and `archive/YYYY-MM.md` (fixed 6 columns)
- Task state enum, duplicate IDs, Owner/evidence/release conditions for DOING/REVIEW/BLOCKED
- Dependencies that do not exist, dependency cycles, dependencies that are already cancelled
- STATUS fixed header, update time, consistency of current task and Owner/state with BOARD
- sessions v2 (compatible with the old format), role directories, duplicate sessionId, dual role layouts
- HANDOFF minimal fields (update time / current goal / next step)
- BOARD/STATUS/MEMORY size, MEMORY line count and single-line length

Output is split into `ERROR` / `WARNING` / `INFO`; `INFO` marks valid but noteworthy states (for example, the dependency of a BLOCKED task is not yet complete) and does not need to be cleared.

Exit codes: `0` passes, `1` means there is an ERROR; with `--strict`, WARNING also counts as failure. The script never modifies files.

## Migrating from the Old Version

The old version only had `BOARD.md` (batch table + completed table) and a free-form `STATUS.md`. To migrate:

1. Back up `docs/team` to `docs/team/migration/<date>/` and record the SHA.
2. Move DONE/CANCELLED to `archive/YYYY-MM.md`; keep active tasks in the BOARD `## 活跃任务` table.
3. Move the old STATUS content to `STATUS.archive.md`, and write the new STATUS with the fixed header.
4. Convert sessions to v2; manually verify `lastTask` and then discard it.
5. Generate an ID reconciliation table to ensure each old ID appears only once across "active board + archive".
6. Run `team-check --strict`, then run `/team` and `/team-recover` once more for acceptance.

## Design Boundaries

**Generic**: authority boundaries, protocol, memory discipline, recovery flow, rules for adding people, templates, and the checker script.

**Project-specific**: directory ownership, red lines, acceptance commands, product/design specifications, permissions, and git/deployment workflow.

If a project's `docs/team/PROTOCOL.md` conflicts with this skill, the project protocol takes precedence.

## License

MIT
