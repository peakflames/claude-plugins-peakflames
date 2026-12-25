# plan-project — Step 8.2: the summary

Read at Step 8.2, after the Commit Gate. Step numbers with no skill name are plan-project's: in `${CLAUDE_PLUGIN_ROOT}/skills/plan-project/SKILL.md`, except Step 3B (`BROWNFIELD.md`), Step 3C (`REMOVAL_AND_TASK_EPICS.md`), Steps 5.2–5.4 (`PLAN_FILES.md`) and Step 8.2 (`SUMMARY_TEMPLATE.md`), all beside it, and 3A.1's build rules, in `${CLAUDE_PLUGIN_ROOT}/references/walking-skeleton.md`. `states` and `check` are the lifecycle reports Step 1 item 4b loads; `screens_present` is Step 1 item 6's flag (true when `docs/product-vision-planning/ux/screens.md` exists).

---

### 8.2: Present Summary

```
## Implementation Plan Complete

### What Was Written
- [N] phase index files across [M] phases — [Created / Updated]
- [K] status sidecars written to `docs/implementation-plan/status/` (each includes requirements: field)
[Greenfield only:] - `docs/implementation-plan/README.md` — Created
[Greenfield only:] - `docs/implementation-plan/index.md` — Stub created
- [N] epic spec files across [M] phases (Requirements Anchors format)
- CLAUDE.md — [Updated with document references / Already up to date]
[Brownfield only, if a changelog was consumed:] - `docs/product-vision-planning/changelogs/discovery-changelog-{TIMESTAMP}.md` marked processed (`.processed` suffix appended)
[Brownfield only, if no changelog was found:] - No discovery changelog handoff found — the delta is the unassigned rows of `states` (Step 3B.1)

### By the Numbers
- Phases: [N]
- Epics: [N]
- TOR requirements covered: [K] of [total in baseline] — brownfield: [planned this run] of [unassigned + Waived at start] ([N] deferred), then [now owned] of [summary.live] overall
- TOR requirements deferred: [N] (see Self-Check table)
- Removal epics: [N] (retiring {CR-ID list}) [omit when 0]
- Task epics: [N] ([P] platform checks, on {systems}) [omit when 0]
- Waiting for a decision: {id (slug) — Name: the decision} [omit when none; its spec says what to run once it is made]

### Requirements Coverage
- [K] TOR IDs assigned to epics in this plan
- [N] TOR IDs explicitly deferred to a future cycle
- [N] TOR IDs not yet covered (if any — signals a gap; consider adding epics or deferring explicitly)

### Self-Check
[Final passing TOR ID → Epic trace table from Step 6 — every row Explicit=Y and Ambiguous=N, or explicit deferral]

### Dependency Quick Reference
[Compact version of the dependency graph — just the critical path]

### Recommended Next Steps

1. **Merge the `docs/` branch** — this is the approval gate for the requirements and plan.
   TOR feature files and epic specs must land on the base branch before `/peak-workflow:start-epic`
   can load them. If `start` later reports "feature file not found", the merge was skipped.

   **Solo** (no team review needed):
   ```bash
   git checkout <base-branch>  # develop if it exists, else main, else master
   git merge docs/<task-name> --no-ff -m "docs(plan): merge docs/<task-name> — requirements and plan baseline"
   git branch -d docs/<task-name>
   git push   # only when a remote exists, and ask the user first
   ```
   **Team** (PR review required):
   ```bash
   git push -u origin docs/<task-name>
   gh pr create --base <base-branch> --title "docs: requirements and plan baseline for <project>" --body-file <body-file>
   # Await PR approval before starting epics
   ```

2. **Run `/peak-workflow:start-epic <id>`** to begin the first epic (use the 7-character ID from
   the Self-Check table above). If you have not yet run `/peak-workflow:setup`, do that first —
   setup populates the Verification & Quality Gates section that `start` and `wrapup` depend on.

3. Run `/peak-workflow:status` at any time to see the live Requirements Coverage dashboard
   (which TOR IDs are covered, which epics are in progress, and what's next).

> **On ceremony overhead:** The discover → requirements → planning sequence amortizes across
> the project's lifetime. Once the TOR baseline is established, every new request routes
> through `/triage` to determine whether it needs new TOR IDs (HEAVY), changes one (AMEND),
> implements existing ones (EPIC), or is a trivial bug (TRIVIAL) — preventing both over-engineering and
> under-speccing.
```

**Needs attention (not planned here).** Under Recommended Next Steps, list what `states` and
`check` show that planning cannot fix: each F finding with `kind: disputed` (its message; a
Safety one first) and each `Verification failed` or `Changed since verified` row with its epic
and `/peak-workflow:wrapup-epic <id> reverify`. End with one line counting the other `check`
findings (A, B, C, E) and pointing to `/peak-workflow:status` for them. Omit when there are none.

**`CLAUDE.md` follow-ups.** Under Recommended Next Steps, list the follow-ups the `CLAUDE.md`
paragraph in `SKILL.md`'s Step 5.2 names. Omit when there are none.

**Planning PR body.** For the team path, write the body to a temporary file outside the
repository (`mktemp`) and print its path in place of `<body-file>`. It lists each new epic as
`<id> (<slug>) — <Name>` (slug: the spec filename without `epic-<id>-` and `.md`) with its anchors as `TOR-… — <title>`, the titles printed by one
`sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" titles <all anchor IDs>` run (never copied from
a spec); each removal epic adds `retires <CR-ID>`. A **Changed epics** list follows: each existing
Not Started epic this run edited, with the TORs it gained or lost; then **Deferred** (each
`N/A — deferred` row with its reason) and **Needs attention** (above). The summary's Self-Check
table uses the same titles.

**[Brownfield mode only — adapt the Recommended Next Steps before presenting:]** The three steps above (merge → start → status) apply to brownfield too. Shorten the merge instruction to "Merge the `docs/` branch to approve the delta requirements and new epics" and omit the setup note in step 2 (setup was already done).
