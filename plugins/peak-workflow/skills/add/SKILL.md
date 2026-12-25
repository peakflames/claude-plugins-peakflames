---
name: add
description: |
  Adds new epic(s) to the implementation plan from a natural language description.
  Epics reference TOR requirement IDs from docs/requirements/*.feature.md as their Requirements
  Anchors — the TOR ID is the acceptance criterion and the Given/When/Then is the verification.
  Use when the user wants to add a single epic or small batch without re-running full planning.
  Triggers on: "add epic", "new epic", "create epic", "I need to add more work",
  "there's a new feature we need", "can we squeeze in", "add a feature",
  "another thing we need to build".
  The adopt form (`adopt <TOR>… — <what>`) gives requirements already built and tested, which no
  epic owns, a Complete epic verified by a fresh agent; a doctor plan step runs it.
  The task form (`task — <what>`) plans work with no requirement of its own (a pipeline, an
  upgrade, a refactor) against a Done When checklist; `platform check <system> — <TOR or epic
  IDs>` re-checks Complete epics' requirements on another operating system. Triggers on: "task
  epic", "platform check", "check it on Windows", "run it on Linux".
argument-hint: "<description of what the epic should accomplish> | removal epic for CR-… | adopt <TOR>, <TOR>… — <what> [(plan <path>, step <id>)] | task — <what> | platform check <system> — <TOR or epic IDs>"
---

**Standing rules (whole run).** If this skill's text was cut short (a compaction note says
so), read the full file at `${CLAUDE_PLUGIN_ROOT}/skills/add/SKILL.md` before the next
step. The person watching may not see your tool results: before your first step, say in a line
what you are about to do. As each step ends, say what you found and what's next in the same
message as your next tool call, so the update doesn't end your turn. Close with a short recap
that stands on its own: what was done, what was found, what needs the person, and the next
command.

You are adding one or more new epics to the implementation plan based on the user's description.
Each epic's acceptance criteria are expressed as TOR (Tool Operational Requirement, a term from RTCA DO-330) requirement IDs from the requirements
baseline — not prose checkboxes. The one exception is a **task epic** (Step 2.0d): work whose
subject is not the product's behavior, checked against its own `## Done When` list.

The user's request: $ARGUMENTS

## Format Guard

**Before any other action:** run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" format`.
On exit 0 (`verdict: current`, or `new` for a project with no peak-workflow files yet), continue.
On any other exit, print its output and stop — it names the fix (`/peak-workflow:upgrade`, a
plugin update, or a Python install). After this guard, read the project's files only in the
current format. `tor-lifecycle <command>` below, and in the files beside this one, always means
`sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" <command>`.

## Files in this skill

`SKILL.md` holds the guard and the main path. The rest is in files beside it, each read as
`${CLAUDE_PLUGIN_ROOT}/skills/add/<FILE>`. A section cited by number (Step 2.0c) lives in the file this
table names.

| File | Holds | Read by |
|---|---|---|
| `REMOVAL_EPICS.md` | Step 2.0b: removal epic for a retire record | **before Step 1** when the request names the record (`removal epic for CR-…`); else Step 2.0b, when its stub says |
| `ADOPT.md` | Step 2.0c: adopt requirements already built | **before Step 1** when the request starts with `adopt` |
| `TASK_EPICS.md` | Step 2.0d: task epics and platform checks | Step 2.0d, when its stub says; plan-project Step 3C |
| `SPEC_TEMPLATE.md` | Step 6's spec template, its conditional lines, filling Requirements Anchors | Step 6, every epic; Step 2.0c item 6 |

---

Follow these steps exactly:

## Step 1: Load Context

0. **Freshness check.** If `git remote` lists `origin`, run `git fetch --quiet origin` and, if
   `origin/<base>` exists, count `git rev-list --count <base>..origin/<base>` (base: `develop` >
   `main` > `master`). If the
   base is behind, warn before reading anything: `Your <base> is <N> commit(s) behind origin — a
   teammate may have planned epics or claimed TORs you cannot see. Pull <base> first, then re-run
   /peak-workflow:add.` Continue only if the user says to. Skip silently with no remote.
1. Read `CLAUDE.md` at the repo root for project context.
2. Read the phase indexes: glob `docs/implementation-plan/phase-*/index.md` and read each file to understand the existing epic structure, phase names, and existing epic IDs.
3. Read `docs/architecture.md` for system context (skip silently if it does not exist).
4. **Load TOR requirements baseline.** Glob `docs/requirements/*.feature.md`. For each file, parse every `Scenario: [TOR-NN-XXXXXXX]` block: capture the TOR ID, feature file path, and Given/When/Then. Then run, once each:
   - `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" states --json` → **`states`**: one row
     per requirement with its `title`, `state`, and owning `epic`. Only `live: true` rows can be
     anchors — retired and superseded IDs are never planned. A live row is **unassigned** when
     its `state` is `Specified`, or `Disputed` with `underlying_state` `Specified`; a `Waived`
     row shows as `Waived → <waived_to>`: when the user asks for one, say "<TOR> was waived to
     <epic ref>, which does not list it yet — add it there with /peak-workflow:plan-project, or
     ask me to add it there now" and, on the latter, add it to that epic's anchors table and
     sidecar `requirements:` — only when that epic is Not Started;
     any other live row is owned by its `epic`. A supersede successor nobody took yet is unassigned like any
     other.
   - `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" check --json` → **`check`** (exit 0 and 1
     are both success). Its F findings with `kind: removal-missing` are the retire records still
     waiting for a removal epic (`detail.record`).
   Exit 2 or 3 from either: print the output and stop — it names the fix.
   If `docs/requirements/` is empty or missing, stop — unless the request is a task epic (Step
   2.0d, in either wording, after any `[issue #<N>]` prefix), which needs no requirement:
   > The requirements baseline is empty. Run `/peak-workflow:capture-requirements` first to
   > establish TOR requirements before adding epics. Epics reference TOR IDs as their acceptance
   > criteria — without a requirements baseline, there are no acceptance criteria to reference.

   When the Format Guard said `new`, a task epic stops too: `This project is not set up yet. Run
   /peak-workflow:setup first, then this command again.`
5. Read `docs/product-vision-planning/ux/screens.md` if it exists (UI projects — written by `/peak-workflow:mockup`). Capture each `S-NN`, name, and wireframe path (the `Wireframe` column — `wireframes/S-NN-{kebab}.html`, relative to `ux/`, or `—`), and grep existing specs for `## Screens` sections to note which epic owns each screen. Steps 2.2 and 6 use this.

## Step 2: Resolve the Request

### 2.0: Check for an issue-number prefix

If `$ARGUMENTS` starts with the pattern `[issue #<N>]` (e.g. `[issue #42] Add CSV export — …`), extract the integer `<N>` and strip the prefix from the remaining description:

1. Capture the number: this is the **source issue number** and must be remembered for Step 6 (spec `Source:` line).
2. Run `gh issue view <N> --json title,body,labels` to fetch the canonical title and body, and use them to augment the stripped description — the prefix-bearing description from `/triage` is a summary, not the full issue.
3. If `gh` is unavailable or the issue cannot be fetched, fall back to the stripped description alone and still record the number for the `Source:` line.

If no `[issue #<N>]` prefix is present, the source issue number is unknown — skip the fetch and leave the `Source:` line out of the spec in Step 6.

### 2.0b: Removal epic for a retire record

A request of the form `removal epic for CR-XXXXXXX`, or a description asking to take out something
the product does: in `${CLAUDE_PLUGIN_ROOT}/skills/add/REMOVAL_EPICS.md`. It continues at Step 2.2,
or says where the request goes instead.

### 2.0c: Adopt requirements already built

A request of the form `adopt <TOR>, <TOR>… — <what>`: in `${CLAUDE_PLUGIN_ROOT}/skills/add/ADOPT.md`,
read before Step 1. It says which of the steps below it uses.

### 2.0d: Task epic — work with no requirement of its own

A request of the form `task — <what>` or `platform check <system> — <TOR IDs and/or epic IDs>`, or
a description of work whose subject is not what the product does (a build pipeline, a toolchain or
dependency upgrade, a refactor, a migration nobody can observe, a run of finished work on another
operating system): in `${CLAUDE_PLUGIN_ROOT}/skills/add/TASK_EPICS.md`. It continues at Step 3, or
says this is a normal epic.

### 2.1: Interpret the description

For an ordinary epic, check **Product not planned yet** (Step 2.2) before asking anything.

Interpret the (now prefix-free) description. It may be:
- A full description of what the epic should accomplish
- A reference to something discussed earlier in the conversation (e.g., "the outstanding items", "what we just talked about") — scan conversation history to expand these into concrete requirements
- A request for multiple epics — detect plural intent ("add both as separate epics", "split this into two")
- Minimal or ambiguous — ask one round of clarifying questions before proceeding

An item that turns out to be what Step 2.0b or 2.0d describes is planned there; the rest go on at 2.2.
In a batch, a stop anywhere in Step 2 ends that one item only: go on with the others, and name it
under **Left out** in Step 9.

### 2.2: Identify Covering TOR IDs

**Product not planned yet.** When no phase index holds the row of an epic other than a task epic
(`kind: task` in its sidecar), stop: a first epic planned here would make plan-project skip the
walking skeleton.
> The product is not planned yet. Run `/peak-workflow:plan-project` on a `docs/` branch: it plans every
> requirement and every removal still waiting for an epic, starting with the walking skeleton. If no
> requirement covers what you asked for, run `/peak-workflow:capture-requirements` there first. If the
> plan is on a `docs/` branch not merged yet, merge that branch, or run this command on it.

Based on the description, identify which TOR IDs from the requirements baseline this epic will implement. Present the candidates to the user:

```
## TOR Requirements Relevant to This Epic

Based on your description, these TOR IDs appear relevant:

| TOR ID | Feature File | Title | Owner |
|--------|--------------|-------|-------|
| TOR-01-Afs657G | 01-cli.feature.md | The tool shall report its part number and version... | unassigned |
| TOR-02-Xyz5678 | 02-auth.feature.md | The tool shall reject requests with invalid tokens... | Epic aB3dE5f (Not Started) |
| ...    | ...          | ...   | ... |

**Unplanned TOR IDs (not yet in any epic):** [N]
**Already-planned TOR IDs (owned by another epic):** [N] — each must be moved here or dropped [omit for a removal epic]
```

Titles and owners come from `states`, never from an epic spec, and an owner's status from its sidecar. Mark a Disputed row "Disputed —
resolve with `/peak-workflow:capture-requirements <TOR>` before starting".

Use `AskUserQuestion`:
- Question: `"Which TOR IDs should this epic cover? Confirm the list above, add others, or remove any that don't apply."`
- Options: `["Confirmed — use the list above", "I'll specify — list TOR IDs to add or remove"]`

If the user confirms the list, use it. If the user specifies additions or removals, update accordingly.
The confirmed TOR ID set is the Requirements Anchors list for this epic.

**If no existing TOR IDs match the description** (except for a removal epic, where an empty set
is valid — continue with `requirements: —`), stop with:
> No existing TOR requirements match this description. To add new requirements, run
> `/peak-workflow:capture-requirements` (brownfield mode) on a `docs/{task-short-name}` branch
> to derive and approve new TOR IDs, then re-run `/peak-workflow:add` on that same branch
> (create it with `git checkout -b docs/<short-name>` from the base).
> If the work changes nothing a user or another system can observe, plan it as a task epic
> instead: `/peak-workflow:add task — <what>`.

**Never anchor a removal statement.** On any epic, a requirement satisfied only by code being
absent ("shall be removed", "shall remove X", "X does not exist") is never an anchor — it is dead
the day it passes. Leave it out, name it under **Left out** in Step 9, and recommend
`/peak-workflow:capture-requirements <TOR-ID> reword as a guard: <what must stay true>`.

**Supersede successors.** For a confirmed TOR that `states` shows as a successor (a `live: false`
row lists it in `successors`), run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" sweep
<predecessor>` and list the tests it finds in Key Components — retarget or replace them.

**Whole-capability check.** An epic is a vertical slice: every TOR it lists must be fully
realizable inside it — schema, service, endpoint, and screen together, whatever the Then clause
needs to be observable. If a confirmed TOR needs code that no other epic — of any status — owns
or is planned to create, and this epic does not create it, widen this epic to include that code
rather than listing the TOR and deferring it. Code another epic owns, whatever its status, is a
dependency (Step 3), not a reason to widen; a Not Started provider only means this epic is
blocked until that one is Implemented.

A confirmed TOR that comes from a decision a Not Started epic waits for (that spec's Requirements Anchors
say `None — waiting for a decision`) belongs in that epic: drop it, and name `/peak-workflow:plan-project`,
which puts it there.

A TOR ID is owned by exactly one epic. For each confirmed TOR that `states` shows owned by
another epic, use `AskUserQuestion`:
- Question: `"TOR-<NN-XXXXXXX> is already owned by Epic <id> (<status>). Keep it there, or move it here?"`
- Options: `["Keep it in Epic <id> — drop it from this epic", "Move it here"]`

Moving is allowed only when the other epic is **Not Started** and still has a requirement
after the move (a removal or task epic may end with none, its `requirements:` line then `—`): remove the ID from that epic's
sidecar `requirements:` line and its spec's Requirements Anchors table (Step 7 item 3).
Otherwise do not ask — tell the user it stays there and drop it from this epic. **Never edit an epic that is not Not Started** — no
spec, sidecar, or phase-index change; a Complete epic keeps the IDs it verified.

If every confirmed TOR was dropped or left out, the set is empty (a removal epic
continues with no anchors) — stop, with one line per TOR:
- A Not Started epic waits for the decision it comes from: `<TOR> — <title> belongs in Epic <id> (<slug>) —
  <Name>. Put it there with /peak-workflow:plan-project.`
- It states a removal: `<TOR> — <title> only states a removal. Run
  /peak-workflow:capture-requirements <TOR> reword as a guard: <what must stay true>.`
- It is `Waived`: Step 1 item 4's message, or, when the user had it added there, the epic it was added to.
- Its owner is Not Started, In Progress, or Paused: `<TOR> — <title> already covers this in Epic <id> (<slug>) —
  <Name> (<status>). Build it there: /peak-workflow:start-epic <id>.`
- Its owner is Implemented: `<TOR> — <title> is built by Epic <id> (<slug>) — <Name>, which is waiting
  for its final check: /peak-workflow:wrapup-epic <id>.`
- Its owner is Complete: `<TOR> — <title> is already built by Epic <id> (<slug>) — <Name>
  (Complete). If it is broken: /peak-workflow:quick-fix <what is wrong>, or, when that is over about
  two hours of work, /peak-workflow:add task — make <TOR> hold again: <what>. To change or retire it:
  /peak-workflow:capture-requirements <TOR> <what should change, or retire — <why>>.`

**Screens (UI epics, when `ux/screens.md` exists).** A UI epic lists the `S-NN` screens its
confirmed TORs name in their Given/When — those are its `## Screens` rows in Step 6. A screen
belongs to exactly one epic. One that another epic has started or finished (its Screens table lists
it, or its anchors' TORs name it) is not owned here: list it with `extends — <what
changes>` in the States column so start-epic gets the wireframe; such a row is not ownership. If a
Not Started epic's Screens table lists it as its own (not an `extends` row), ask the same Keep / Move
question as for a TOR; on Keep, list it here with `extends — …` too. Never offer Move for an `S-NN`
the `# Note: reference screen` / `reference screens` line in the first feature file names, or the Screens
table of an epic marked `**Walking skeleton:** yes` lists — those are skeleton-owned, so they are always `extends` rows here.

**Assign the epic ID:** generate a fresh **7-character random alphanumeric ID** for each new epic via:

```bash
LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 7
```

The `LC_ALL=C` prefix is required for portability — without it, BSD `tr` (macOS) can emit "Illegal byte sequence" on non-UTF8 bytes from `/dev/urandom`.

Ensure each ID is unique across the batch and the existing plan.

If the user tried to specify an ID or number up front (e.g., "as Epic 6.6"), politely override:

> Epic IDs are auto-generated random 7-character strings; this new epic will be `<generated-id>`. The phase you chose will be honored.

With random IDs there is no "insert between X and Y" — epics are appended at the bottom of their phase block in the index.

## Step 3: Determine Dependencies

From the user's description and the existing phase indexes, determine:
- Which existing epics this new epic depends on
- Whether any existing **Not Started** epics should depend on this one (if so, update that
  epic's phase-index Dependencies cell and its spec's `**Dependencies:**` line). Phase-index row
  order is insertion order, not build order.

If dependencies are ambiguous, ask the user.

## Step 4: Read Existing Epics for Context

1. Read 1-2 completed or well-defined epic specs from the same phase to match the level of detail, tone, and specificity. These are the quality bar — the new epic must be at least as detailed. Match their detail, not their format: a Complete spec may keep an older anchors table, and the Step 6 template wins.
2. Identify which phase directory the new epic belongs in based on the dependency and the existing phase structure in the phase indexes.

## Step 5: Explore Relevant Codebase

If the epic modifies or extends existing features (not greenfield), explore the relevant source files to understand:
- Current component structure, props, and state management
- Existing patterns that the epic should follow or extend
- File paths to reference in the Key Components section

Use this understanding to write acceptance criteria that reference real files, real components, and real state — not vague placeholders. This is what separates a useful spec from a generic one.

Skip this step only if the epic is entirely greenfield with no connection to existing code.

## Step 6: Write the Epic Spec(s)

**Branch first.** If the current branch is `develop`, `main`, or `master`, run
`git checkout -b docs/add-<kebab-name>` (the first epic's kebab name) before writing anything —
planning changes reach the base only by a merge. On any other branch (a `docs/` branch from
capture-requirements or triage, an epic branch), write there. An adopt request branches by Step
2.0c item 4 instead.

Create the epic spec file(s) following the **required structure** in `SPEC_TEMPLATE.md` (below). `/peak-workflow:start-epic` and `/peak-workflow:wrapup-epic` depend on this exact format — particularly the Requirements Anchors table.

### File Location

`docs/implementation-plan/{phase-directory}/epic-{id}-{kebab-case-name}.md` (where `{id}` is the 7-char alphanumeric ID generated in Step 2)

The phase directory must match an existing `phase-N-name/` directory in the implementation plan. If the epic belongs to a new phase, ask the user to confirm before creating it.

### Required File Structure

The template, its conditional lines and how to fill Requirements Anchors: in
`${CLAUDE_PLUGIN_ROOT}/skills/add/SPEC_TEMPLATE.md`. Read it once per run and copy it.

### Quality Checks Before Writing

Before writing each spec, verify:
- [ ] Every TOR ID in Requirements Anchors exists in the cited feature file with an exact ID match
- [ ] The anchors table has exactly two columns, `TOR ID | Feature File`, and every ID is live (no retired or superseded ID)
- [ ] Feature file paths are correct relative paths from the repo root
- [ ] Key Components reference real directories and follow the project's naming conventions
- [ ] The Description explains *why*, not just *what*
- [ ] Dependencies are accurate — no circular references introduced

## Step 7: Update Phase Index and Create Status Sidecar

1. **Phase index** — append a row for the new epic at the **bottom** of `docs/implementation-plan/{phase-dir}/index.md`. Use the format:
   ```
   | {id} | [{Name}](epic-{id}-{kebab-name}.md) | {dep-id-1}, {dep-id-2} |
   ```
   Use `—` in the Dependencies column if the epic has no dependencies. Use the epic ID verbatim.
   For a new phase, first create that file with these lines above the row:
   ```
   # Phase {N}: {Phase Name}

   | Epic | Name | Dependencies |
   |------|------|--------------|
   ```

2. **Status sidecar** — create `docs/implementation-plan/status/epic-{id}.md` with exactly these six lines
   (`owner:` stays `—` until `/peak-workflow:start-epic` sets it), plus `retires: CR-{XXXXXXX}` as a
   seventh line for a removal epic (an adoption epic fills them as Step 2.0c item 5 says). A task
   epic (Step 2.0d) has `requirements: —` and a seventh line `kind: task`; a platform check adds
   `platform: <system>` and `checks: <targets, comma-separated, as the user gave them>`. For a
   platform check only, then run
   `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" checks <id>`: exit 1 names a target Step 2.0d
   item 2 should have stopped on — fix it before going on.
   ```
   status: Not Started
   owner: —
   implemented: —
   completed: —
   handoff: —
   requirements: TOR-{NN}-{XXXXXXX}, TOR-{NN}-{XXXXXXX}
   ```
   The `requirements:` field lists every TOR ID from the epic's Requirements Anchors table
   (comma-separated, verbatim). This field is how `/peak-workflow:status` computes requirements
   coverage. For an epic with no TOR IDs (a task epic, or a removal epic with no guard requirement), use `requirements: —`.
   Create the `docs/implementation-plan/status/` directory if it does not already exist.

3. **Moved TORs and screens** — for each TOR moved here in Step 2.2, remove its ID from the
   donor epic's sidecar `requirements:` line and delete its row from the donor spec's
   Requirements Anchors table (a removal or task epic left with none gets its `None — …` line from
   `SPEC_TEMPLATE.md` in place of the table). For each `S-NN` moved here, delete its row from the donor spec's
   `## Screens` table, or make it an `extends — …` row when a requirement the donor keeps names that screen. Skip if nothing was moved.

## Step 8: Self-Check — Trace Inputs to Outputs

Before presenting the summary, run an explicit post-write self-check. The pre-write "Quality
Checks" in Step 6 ask "does the spec look reasonable on its own." This self-check asks the more
important cross-cutting question: **did every input — including each selected TOR ID — land in
the output explicitly and unambiguously?**

### 8.1: Enumerate Inputs

List every discrete requirement or intent signal that drove this invocation. Sources:

- **Selected TOR IDs** (from Step 2.2) — every TOR ID the user confirmed for this epic; one that was then dropped
  or left out traces as `N/A — {why}`.
- **Task epic** (Step 2.0d) — one row per Done When item, captured by the spec's `## Done When`
  section; for a platform check, one row `Platform: <system>` and one per target, captured by the
  sidecar's `platform:` and `checks:` lines.
- **Removal record** (Step 2.0b) — one row, `Removal: <CR-ID>`, captured by the sidecar's
  `retires:` line and the spec's `## Removal` section; one more row per `sweep` path.
- **User description** (`$ARGUMENTS` after Step 2.0 prefix stripping) — each distinct behavior,
  constraint, or deliverable named. Include follow-up clarifications.
- **GitHub issue body** (if Step 2.0 fetched one) — each acceptance hint, constraint, or user
  story. Do not skip items merely because they weren't phrased as requirements.
- **Dependency signals** — prerequisite epics identified in Step 3.

One input per row. A TOR ID is a single row. A user description with two distinct behaviors is
two rows.

### 8.2: Build the Trace Table

Print the table verbatim — it is part of the Step 9 summary.

```
## Self-Check: Input → Output Trace

| # | Input (source:reference) | Captured in Output (spec section) | Explicit? (Y/N) | Ambiguous? (Y/N) |
|---|--------------------------|-----------------------------------|-----------------|-------------------|
| 1 | TOR-01-Afs657G — The tool shall report its version… | Requirements Anchors, row 1 | Y | N |
| 2 | TOR-01-Bcd2345 — The tool shall accept --help… | Requirements Anchors, row 2 | Y | N |
| 3 | User description: "must work on Windows and Linux" | Key Components (note on portability) | Y | N |
| 4 | Issue #42 body: "also validate the exit code" | (not captured) | N | — |
```

Rules:
- **Explicit? N** — not captured in any output section. Gap.
- **Ambiguous? Y** — captured in language so vague that two engineers could implement it
  differently. Gap.
- Out-of-scope items: `N/A — deferred: {rationale}`. List explicitly.

### 8.3: Remediate and Re-Run

For every gap:
1. If a TOR ID is missing from Requirements Anchors, add it.
2. If a user description item is not captured, add a note to Key Components or Description
   (or, if it represents a new requirement, direct the user to `capture-requirements`).
3. Re-run the table. Iterate until all rows are `Explicit? Y` and `Ambiguous? N`, or explicit
   deferral.

Do not present the summary with unresolved gaps.

### 8.4: Keep the Final Table

The final passing table is printed as part of Step 9 summary — so the user and future reviewers
can see what this epic was intended to cover and which TOR IDs it owns.

## Step 9: Present Summary

Show the user what was created:

```
## Added Epic(s)

### Epic {id} ({slug}): {Name}
- **File:** `docs/implementation-plan/{path}`
- **Planned by:** {planner}, {YYYY-MM-DD}
- **Phase:** {N} — {Name}
- **Dependencies:** {list}
- **Requirements:** one line per anchor, `TOR-… — <title>`, titles from one
  `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" titles <anchor IDs>` run [or "None — a removal epic" / "None — a task epic"]
- [Task epic only:] **Done When:** {N} items ({k} a person's look)
- [Platform check only:] **Checks on {system}:** {N} requirements of {owning epics, as `<id> (<slug>) — <Name>`}; run it on a {system} computer
- [Removal epic only:] **Retires:** {CR-ID} — {record title}; {N} `sweep` citations to delete
- [When a requirement that states a removal was left out:] **Left out:** TOR-… — states a removal; run `/peak-workflow:capture-requirements TOR-… reword as a guard: <what must stay true>`
- [Adopt request only, when one was left out:] **Left out:** TOR-… — {the reason Step 2.0c item 1 gives}

{Repeat for each epic if multiple were created}
[When an item of a batch was not planned:] **Left out:** {what was asked} — {the message its stop gave}

### Plan Updated
- {N} row(s) appended to `docs/implementation-plan/{phase-dir}/index.md`
- `docs/implementation-plan/status/epic-{id}.md` created (status: Not Started) [one line per epic]
- [If any TOR was moved:] Epic {donor-id} sidecar and spec updated — {TOR list} moved here

### Self-Check
- {count} inputs traced to outputs, all Explicit=Y and Ambiguous=N (see Step 8 trace table above)
- Out-of-scope items explicitly struck: {list, or "none"}

### Ready to implement
Run `/peak-workflow:start-epic {id}` when ready to begin (in a fresh session for clean context). [one line per epic]
[Omit when the epic has no anchors:] Note: `/peak-workflow:start-epic` loads TOR requirements from the feature files listed in the
Requirements Anchors table — ensure those feature files are on develop (merged) before starting.
[Platform check only:] Run it on a {system} computer: that computer needs this plan, so merge it
to <base> and push it (ask before pushing) before running `/peak-workflow:start-epic {id}` there.
```

Do NOT commit — leave that for the user to decide (an adopt request with a plan suffix commits
and ships instead: Step 2.0c item 8). When Step 6 created `docs/add-<kebab-name>`,
end the summary with how it reaches the base: commit on it (`docs(plan): add epic <id> (<slug>)`),
then `git checkout <base> && git merge --no-ff docs/add-<kebab-name> -m "docs(plan): merge docs/add-<kebab-name> — add epic <id> (<slug>)" && git branch -d
docs/add-<kebab-name>` (solo) or push it and open a PR (team). For several epics, both subjects
say `add epics` and list each `<id> (<slug>)`.
