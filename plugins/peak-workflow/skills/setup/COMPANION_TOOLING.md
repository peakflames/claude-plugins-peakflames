# setup — Step 8 and the project tooling of Step 9.0

Read before the one confirmation, on a project with a user interface. Step numbers with no skill name are setup's; the file map in `${CLAUDE_PLUGIN_ROOT}/skills/setup/SKILL.md` says which file holds each. `code_present` is Step 1's flag, "the confirmation" is Step 3's one confirmation, "the sheet" is the reference sheet `SHAPE_QUESTIONS.md` chose, and "the toolchain table" is in Step 3 of `SKILL.md`.

Contents: Step 8: Recommended Claude Code Skills · 9.0: Project tooling (the shadcn skill and MCP server, Playwright browsers)

---

## Step 8: Recommended Claude Code Skills

Some project types work better with companion skills installed. Decide by the Project type
declared in Tool Hygiene & Operability:

| Project type | Recommended skills |
|---|---|
| Web app / Hybrid with a web UI | `frontend-design` (default source: `frontend-design@claude-plugins-official`) for visual execution; `playwright-cli` for UI verification in `/peak-workflow:wrapup-epic`; on shadcn stacks, `shadcn (skill + MCP) — installed by setup` (Step 9.0) |
| Desktop app | `frontend-design` (same source) for visual execution; `shadcn (skill + MCP) — installed by setup` (Step 9.0). UI verification uses the project's Playwright Electron harness (`@playwright/test`, a project dependency — not a skill); report `[N/A] playwright-cli — desktop apps verify through the Playwright Electron harness` |
| CLI tool / Service or API / Library / Embedded / Hybrid without a UI | None required — report `[N/A] Recommended skills — none required for {type}` and skip to Step 9 |

For each recommended skill, check whether it appears in this session's available-skills list
and report `[PASS] {skill} — installed` or `[MISS] {skill} — not installed`. Plugin skills are
listed namespaced (e.g., `frontend-design:frontend-design`) — match on the skill name after the
last `:`.

Run this check before the Step 3 confirmation and list any `[MISS]` skill there (*"Recommended
add-on not installed: frontend-design — I'll show you how to add it"*). Ask no separate question.
For each `[MISS]`, print the commands for the user to run at the end (this skill cannot run
`/plugin` itself):

> Run these in Claude Code, then restart Claude Code so the new skill loads:
> ```
> /plugin marketplace add anthropics/claude-plugins-official   # only if this marketplace is not already registered
> /plugin install frontend-design@claude-plugins-official
> ```

For `playwright-cli`, print `/plugin install playwright-cli@<marketplace>` and tell the user to
pick the marketplace that lists it (`/plugin` → Discover) — do not guess a marketplace name.

Record the outcome as a `**Recommended skills:**` line inside the **Peak Workflow** section of
`CLAUDE.md`, one entry per skill with its status, followed by the precedence rule. The line is a
setup-time snapshot — `/peak-workflow:start-epic` finds design skills fresh from its own session and
does not read it:

```markdown
**Recommended skills (at setup):** `frontend-design@claude-plugins-official` (installed),
`playwright-cli` (not installed — install before the first UI epic), shadcn (skill + MCP) —
installed by setup (status: see the `**shadcn tooling:**` line). Each UI epic invokes the installed design skills in its Design pass; the UX
Baseline and the design-system tokens take precedence over their choices.
```

Desktop app variant of the first sentence:

```markdown
**Recommended skills (at setup):** `frontend-design@claude-plugins-official` (installed); shadcn
(skill + MCP) — installed by setup (status: see the `**shadcn tooling:**` line); `playwright-cli` N/A — desktop apps verify through the
Playwright Electron harness in `tests/e2e/`.
```

Drop the shadcn entry for UI stacks without shadcn. Also print the precedence rule to the user
verbatim: each UI epic invokes the installed design skills in its Design pass; the UX Baseline and
the design-system tokens take precedence over their choices.

### 9.0: Project tooling (before the commit)

Runs before the setup commit so the files it writes ride in it. Skip anything the user struck at
the confirmation.

**shadcn skill and MCP server.** Applies when the chosen stack uses shadcn (any of the three
sheets), or `code_present = true` and a `components.json` exists anywhere outside `node_modules`
(e.g. `apps/web/components.json`). For CLI / Service / Library /
Embedded projects, or UI stacks without shadcn, skip without comment.

1. **Detect** (read-only):
   - Skills: `ls -d {.,~}/.claude/skills/{shadcn,migrate-radix-to-base} 2>/dev/null`, or skills with
     those names in this session's available-skills list. Both are needed.
   - MCP: `claude mcp get shadcn` succeeds, or `.mcp.json` already has a `shadcn` key.

   Both present → `[PASS] shadcn skill/MCP — already installed`; go to step 4.
2. **Check the flags** — the CLI changes fast: `bunx skills add --help`. Adjust the command below
   if a flag was renamed.
3. **Install** whichever is missing, at project scope, copied (not symlinked) so the files are
   committed and teammates get them:
   - Skills — the repository ships two, and both are installed: `shadcn` (component work) and
     `migrate-radix-to-base` (for a legacy project that needs that migration):
     ```bash
     bunx skills add shadcn/ui -a claude-code -y --copy   # → .claude/skills/{shadcn,migrate-radix-to-base}/ + skills-lock.json
     ```
   - MCP server — write `.mcp.json` directly; do **not** run `shadcn mcp init`, which also creates
     `package.json`, an npm lockfile, and `node_modules/` in the repository root. Create the file,
     or add the `shadcn` key to an existing `mcpServers` object, keeping every other server:
     ```json
     { "mcpServers": { "shadcn": { "command": "bunx", "args": ["--bun", "shadcn@latest", "mcp"] } } }
     ```

   Report `[PASS] shadcn skill/MCP — installed`. On failure (offline, registry error), report
   `[MISS] shadcn skill/MCP — <reason>`, print the skill command and the `.mcp.json` entry for the
   user to add later, and continue.
4. **Record** — unless `CLAUDE.md` already has it, add the `**shadcn tooling:**` line to the UX
   Baseline section (template in Step 3), with `<name>` = `shadcn`. If the install failed, append
   `— not installed yet: <the skill command and the .mcp.json entry>` so the gap stays visible
   (downstream skills treat that suffix as "not installed"). `/peak-workflow:start-epic` reads this
   line.

Stage `.claude/skills/shadcn/`, `.claude/skills/migrate-radix-to-base/`, `skills-lock.json`, and `.mcp.json` with the setup files. Never
stage `.claude/settings.local.json`. Before committing, `git status --short` must show nothing else
the install created.

**Playwright browsers.** Applies to web and static SPA sheets with a user interface only (not a
Service or API on the web sheet). Desktop sheet: report
`[N/A] Playwright browsers — Electron supplies its own`. The browser must match the pinned
`@playwright/test` version, so:
- **`code_present = true` and `node_modules/@playwright/test` exists:** run
  `bunx playwright install chromium` and report `[PASS] Playwright browsers`. On Linux, hand the
  user `! bunx playwright install-deps chromium` (it uses sudo). On failure, report
  `[MISS] Playwright browsers — <reason>` and continue.
- **Otherwise (new project):** do not install — `bunx` would fetch the latest Playwright, whose
  browser the project's pinned version may not find. Report
  `[N/A] Playwright browsers — the walking skeleton installs them after its first bun install`.
