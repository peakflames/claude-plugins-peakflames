# wrapup-epic — Phase 2 (Complete), Phase 3 (Orient), Step 4, Step 5

Read after a PASS verdict's `Proceed` (Step 1.5) and run it to the end. Sections it cites by number are in files beside it: Steps 1.1, 1.2b, 1.3 (its list, Tests gate and gate discrepancies), 1.4, 1.4b and 1.5 in `SKILL.md`; Step 1.2 in `VERIFY_REQUIREMENTS.md`; Step 1.1 items 0 and 4a's platform check, and the Removal, Task and Platform check gates, in `EPIC_KINDS.md`; the Access-control check and the UX Baseline check in `ACCESS_AND_UX_CHECKS.md`; Step 1.1 items 3a.2 and 5.2 and Step 1.4b's Amend requirement and Record as pending in `REQUIREMENT_CHANGES.md`; Step 1.4b's below-level conversion and Step 1.4c in `TEST_CLEANUP.md`; the report in `REPORT_TEMPLATE.md`; Phases 2–3 and Steps 4–5 in `COMPLETE_AND_SHIP.md`.

Contents: Phase 2: Complete (2.0–2.3) · Phase 3: Orient (3.1–3.4) · Step 4: Refresh Documentation · Step 5: Ship to Base Branch (5a, 5b)

---

## Phase 2: Complete

Your goal is to close out the epic by writing the permanent record and updating project tracking.

### Step 2.0: Capture Manual Verification

Before writing the handoff or PR body, ask the user whether they performed any manual verification beyond the automated gates from Phase 1. Claude cannot infer this — it must come from the human.

Use `AskUserQuestion`:

- Question: `"Did you perform any manual verification beyond the automated gates I ran?"`
- Options: `["Yes — I performed manual verification", "No — only automated gates were run"]`

**If Yes:** follow up with a free-text request — "Briefly describe what you manually checked (one or two sentences)." Store the user's verbatim answer for use in Step 2.1 and Step 5b.

**If No:** store the literal string `No` as the manual-verification value.

This is a disclosure, not a gate — `No` is a perfectly acceptable answer. The point is the disclosure, not ceremony.

### Step 2.1: Write the Handoff File

Write the completion handoff to `docs/implementation-plan/session-handoffs/epic-<id>-complete.md` .

Use the template at `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/HANDOFF_TEMPLATE.md`. Read that file once, copy its template body verbatim into the handoff file, and fill in placeholders from the Step 1.5 verification report and the Step 2.0 manual-verification disclosure.

### Step 2.2: Update Status Sidecar

Update `docs/implementation-plan/status/epic-<id>.md`:
1. Change `status: Implemented` to `status: Complete` (leave any `owner:` line as it is — it
   records who implemented the epic)
2. Set `completed: <today>` (YYYY-MM-DD)
3. Set `handoff: session-handoffs/epic-<id>-complete.md` 
4. If any TOR was waived in Step 1.4b, add (or replace) a
   `waived: TOR-… → <succ>, TOR-… → <succ>` line after `requirements:`, where `<succ>` is the
   successor epic ID recorded in the waiver. `/peak-workflow:status` treats a waived TOR as not
   satisfied by this epic — its coverage comes from the successor. Omit the line when nothing
   was waived.
5. Record the results: run `tor-lifecycle mark <id> --pass <TOR> <TOR> … --fail <TOR> "RECORDED AS PENDING — <CR-ID>: <unmet>"`
   — `--pass` for every TOR whose final verdict is PASS (fixed and amended ones included), one
   `--fail` per TOR recorded as pending; waived and superseded TORs are left out. It writes one
   `verified:` line per PASS from the current fingerprint (never type a fingerprint) and an
   `unverified:` line per pending TOR — without one, a failed requirement would read as verified
   underneath its dispute. Skip it when there is nothing to record (a removal epic with no guard
   requirements, a task epic).
6. **Platform check only:** record its results in its own `checked-TOR-…:` lines —
   `tor-lifecycle mark <id> --checked-pass <TOR> … --checked-fail <TOR> "<what differs> (#<N> | no issue yet)"`,
   `--checked-pass` for every checked requirement that passed here, one `--checked-fail` per
   requirement left for later. Never `--pass` or `--fail`: these requirements are not this epic's.

Then locate the epic spec file — `grep -rl "epic-<id>" docs/implementation-plan/phase-*/epic-<id>-*.md` (or the glob `docs/implementation-plan/phase-*/epic-<id>-*.md` directly) — and rewrite its `**Status:**` header line to `**Status:** Complete — <today>` (same date just written to `completed:`), so the spec stays in sync with the sidecar.

### Step 2.3: Commit

Automatically commit all changes made during verification and completion without
asking the user for permission:

1. Stage the handoff file, updated `docs/implementation-plan/status/epic-<id>.md`, the updated epic spec file, any Change Record written here with the feature file and tracing sidecar it changed, and any other files modified during verification (specific file paths, not `git add -A`). Stage the test deletions of Steps 1.4b and 1.4c too (`git rm --cached -q --ignore-unmatch -- <deleted path>` for each — it stages a deletion whether the file was removed with `git rm` or from disk), with the removed exports' edits and, under autopilot, `.autopilot/test-changes.jsonl`
2. Commit message format:
   ```
   chore(epic-<id>): verify and complete — <brief summary>

   Deferrals: <deferral-count>, waived: <waived-count>, fixed at wrapup: <fixed-count>.
   Amended: <A>, pending: <P>. Requirement changes: <CR-ID kind TOR, …, or "none">
   Tests removed: <n>; converted: <c>
   Refs #<N>
   ```
   `<deferral-count>` / `<waived-count>` / `<fixed-count>` come from the Step 1.5 Deferrals `Count:` line. `<n>` / `<c>` are the Step 1.5 Counts figures R and C (`0` when none). Include the `Refs #<N>` line only if a source issue number was captured in Step 1.1 item 4. Files changed by a Step 1.4b fix are part of this commit — stage them by path.

Do NOT push to the remote yet.

---

## Phase 3: Orient

Your goal is to help the user decide what to work on next. Glob `docs/implementation-plan/phase-*/index.md` and read all phase indexes; glob `docs/implementation-plan/status/epic-*.md` and read all sidecars. (Step 1.1 item 2 only loaded this epic's sidecar.) Assemble the full dependency graph from the phase indexes and look up all epic statuses from the sidecars. A Not Started epic with `requirements: —` and neither a `retires:` nor a `kind: task` line cannot be started: never list it as unblocked or ready. Then present:

### Step 3.1: What's Now Unblocked

List any epics whose dependencies are now fully satisfied thanks to this epic's completion, and say that they can start once this epic's branch is merged into the base (Step 5; in team mode, when its PR is merged). For each, include:
- Epic ID and name
- Its dependencies (and whether they're all met)
- A one-line summary of what it involves

### Step 3.2: Parallelization Opportunities

If multiple epics are now unblocked, call out which ones can be worked on in parallel.

### Step 3.3: Recommended Next Action

If exactly one epic is ready, recommend it with a brief rationale. If several are, list them and say that choosing is the team's decision (as `/peak-workflow:status` does) — never pick one. If none is, name each epic whose spec says `None — waiting for a decision: <the decision>`, with that decision, and say its spec tells what to run once it is made; otherwise point to `/peak-workflow:status`.

### Step 3.4: Outstanding Items

This section is a record, not a decision point. It may list only:
- TORs already waived in Step 1.4b, each with its successor epic (`TOR-… → epic <succ>`)
- Pending records written here (`TOR-… — recorded as pending in <CR-ID>; resolve with
  /peak-workflow:capture-requirements TOR-…`) and unassigned successors (`TOR-… — plan it with
  /peak-workflow:add`)
- A task epic's after-merge check from its Description (`After pushing: <what to check>`)
- A platform check's requirements left for later (`TOR-… — fails on <platform>: <what differs>;
  on <platform>, fix it with /peak-workflow:quick-fix and switch its skipped tests back on, then
  /peak-workflow:wrapup-epic <id> reverify TOR-…`)
- The reverify an Uphold here asked for (`/peak-workflow:wrapup-epic <owning epic> reverify <TOR>`,
  Step 1.1 item 3a.2)
- Non-TOR observations from the Step 1.4 code review (tech debt, refactors) — never a defect a
  user would see in this epic's work, which is a Step 1.4b "Seen but not fixed yet" question

It must not originate a deferral. If a substantive finding first surfaces here, go back to the
Step 1.4b question for it — do not file it as a follow-up.

Present this as a clear summary the user can act on:

```
## Next Steps

### Unblocked Epics
- Epic X: [Name] — [one-line summary] (all dependencies met)
- Epic Y: [Name] — [one-line summary] (all dependencies met)

### Recommended Action
[Your recommendation and why]

### Outstanding Items (non-blocking)
- TOR-… — waived: <gap> → epic <succ>
- <non-TOR code-review observation>
```

After presenting the orientation summary, remind the user:

> Run `/peak-workflow:status` to see the updated Requirements Coverage dashboard — it shows
> which TOR IDs are now satisfied across all complete epics, and what percentage of the
> requirements baseline has been verified.

---

## Step 4: Refresh Documentation

After presenting the orientation summary, automatically refresh `docs/architecture.md` and
`docs/design-notes.md` to reflect the as-built codebase. Delegate this to a subagent using
the Haiku model so the main session stays focused.

Use the Agent tool with model `haiku` (the shorthand resolves to the current Haiku version automatically). Brief the subagent with:

> Execute the `/peak-workflow:refresh-docs` skill (no arguments — refresh both documents).
> At Step 5 (Gap Analysis), print the gap tables in your output and proceed to Step 6 without
> waiting for confirmation — you have no user to ask.
> When you reach Step 8 (Commit), auto-commit without asking the user for permission.
> Commit message format: `docs: refresh architecture and design notes — <brief summary of changes>`
> Do NOT push to the remote.

**Wait for the subagent to complete before proceeding.** The refreshed documents must be
committed on the feature branch before it is merged into the base branch. When it has committed,
read its diff (`git show --stat HEAD` and the changed lines): correct any statement that contradicts
a Phase 1 verdict or the code inspected in Steps 1.2–1.4 (e.g. a Known Issue for a requirement that passed) and commit the correction
before Step 5.

---

## Step 5: Ship to Base Branch

After Phase 3 orientation is complete and the Step 4 doc refresh subagent has
committed on the feature branch, run `tor-lifecycle check --base <base>` once more: a finding
marked `[this branch, blocking]` stops the ship (the doc refresh or a late fix introduced it) —
fix it as in Step 1.1 item 3a and commit before continuing. An **E** finding marked
`[this branch]` (a citation of a superseded or retired ID this branch added — often in the
refreshed docs) is fixed the same way: cite the successor or the record instead. Then ship the branch. Ask the user which mode to use
via `AskUserQuestion`. Present both options neutrally — do **not** auto-detect a
default, do **not** recommend one mode over the other. There is no reliable signal
to determine which mode is correct for the user's context (repo permissions, team
conventions, project phase, and personal preference all vary), so this choice must
be made by the user every invocation.

- Question: `"Ship mode — solo (merge locally to the base branch) or team (push the branch and open a pull request)?"`
- Options: `["Team — push and open PR", "Solo — local merge only"]`
- If `git remote` does not list `origin`, skip the question: say `No remote — shipping solo (local
  merge).` and use Solo.

### Step 5a: Solo mode

1. Note the current feature branch name (the feature branch from Step 1.1 item 1a).
2. Detect the base branch: run `git branch --list develop main master` and prefer `develop` if it exists, then `main`, then `master`.
3. `git checkout <base-branch>`, then — if `origin/<base-branch>` exists —
   `git pull --ff-only origin <base-branch>`, so the merge lands on the team's latest base rather
   than a stale local copy. If the pull fails for any reason, stop, show git's message, and tell
   the user to reconcile `<base-branch>` first; the feature branch and its wrapup commit are intact.
4. `git merge <branch> --no-ff -m "epic(<id>): merge <branch> — <brief summary>"`
5. `git branch -d <branch>`
6. Confirm with `git log --oneline -5`
7. Report to the user:
   > Branch `<branch>` has been merged into `<base-branch>` and deleted.
   > Changes have not been pushed — run `git push` when ready.

   (With no `origin` remote, say instead: `No remote is configured — the merge is local only.`)

   If `CLAUDE.md`'s `**Remote:**` line records branch protection, add: *"`<base-branch>` is
   protected — the push goes through only for a repository administrator. Without admin rights,
   use team mode instead."*

### Step 5b: Team mode

1. Note the current feature branch name.
2. Detect the base branch: run `git branch --list develop main master` and prefer `develop` if it exists, then `main`, then `master`.
3. `git push -u origin <branch>`
4. Write the body to a temporary file outside the repository (in quotes, the shell would run its backticks), then `gh pr create --base <base-branch> --title "epic(<id>): <epic name>" --body-file <body-file>`

   The body follows the template at `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/PR_BODY_TEMPLATE.md`. Read that file once, copy its template body verbatim into the file, and substitute placeholders from the Step 1.5 verification report and the Step 2.0 manual-verification disclosure. Reuse the "What Was Built" content **already in memory** from Step 2.1 — do not re-read the handoff file from disk.

   The issue-link line is driven by the spec's `**Source:** Issue #<N>` header captured in Step 1.1 item 4 and by the Step 1.5 Deferrals **waived count** (`W`). If no source issue is known, omit the line entirely (existing integer-IDed epics without a `Source:` line render cleanly this way). If `W` is 0, write `Closes #<N>` — rows marked `FIXED DURING WRAPUP` are delivered and do not block closing. If `W` is greater than 0, write `Refs #<N>` — a waived TOR means the issue's requirement is not fully delivered, so merging must not auto-close it. Only the PR body may close the issue; the start-epic and wrapup commits always use `Refs`.

5. **Announce PR on the GitHub issue** (conditional) — run only if a source issue number was captured in Step 1.1 item 4 **and** `gh auth status` succeeds:
   ```bash
   gh issue comment <N> --body "PR opened for Epic <id>: <PR url>. Awaiting review."
   ```
   If the waived count `W` is greater than 0, use this body instead:
   ```bash
   gh issue comment <N> --body "PR opened for Epic <id>: <PR url>. <W> TOR(s) waived to a later epic — see Deferrals in the PR body. This issue stays open until the successor epic ships."
   ```
   Capture the PR URL from the `gh pr create` output in item 4. If `gh auth status` fails or the comment command errors, print a warning (`gh issue comment failed — PR is still open, manual issue update may be desired`) and continue; the PR itself is the essential deliverable, the comment is a courtesy. Skip this step entirely in solo mode (Step 5a) — nothing external to link to.
6. Do **NOT** run `gh pr merge`. Merging is the reviewer's responsibility.
7. Do **NOT** delete the feature branch. GitHub auto-delete (if enabled) or manual cleanup handles it after merge.
8. Report to the user:
   > PR opened: `<url>`. Feature branch `<branch>` pushed. Await review; do not merge locally.
   > The epics it unblocks can start once the PR is merged.
