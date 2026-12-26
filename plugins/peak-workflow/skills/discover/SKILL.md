---
name: discover
description: |
  Adaptive discovery interview that produces product-vision.md and concept-of-operations.md.
  Use when starting a new project (greenfield) or evolving an existing project's direction (brownfield).
  Creates a docs/{task-short-name} branch if on develop/main/master so all planning artifacts
  travel through a reviewable branch before merging to develop.
  Triggers on: "discover", "new project", "product vision", "concept of operations", "what should we build",
  "let's figure out what to build", "I have an idea for an app", "brainstorm features",
  "requirements gathering", "what are we building", "help me scope this out".
argument-hint: "<description of what to build or what's changing>"
---

**Standing rules (whole run).** If this skill's text was cut short (a compaction note says
so), read the full file at `${CLAUDE_PLUGIN_ROOT}/skills/discover/SKILL.md` before the next
step. The person watching may not see your tool results: before your first step, say in a line
what you are about to do. As each step ends, say what you found and what's next in the same
message as your next tool call, so the update doesn't end your turn. Close with a short recap
that stands on its own: what was done, what was found, what needs the person, and the next
command.

You are conducting an adaptive discovery interview to produce (or refine) the project's product vision and concept of operations documents.

The user's request: $ARGUMENTS

## Format Guard

**Before any other action:** run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" format`.
On exit 0 (`verdict: current`, or `new` for a project with no peak-workflow files yet), continue.
On any other exit, print its output and stop — it names the fix (`/peak-workflow:upgrade`, a
plugin update, or a Python install). After this guard, read the project's files only in the
current format.

## Files in this skill

`SKILL.md` holds the guards and the main path. The rest is in files beside it, each read as
`${CLAUDE_PLUGIN_ROOT}/skills/discover/<FILE>`.

| File | Holds | Read by |
|---|---|---|
| `GREENFIELD.md` | Step 2A's four interview phases; Step 3's Greenfield Output | Step 2A; Step 2B, for the sections that change |
| `BROWNFIELD.md` | Step 2B: the delta interview; Step 3's Brownfield Output and the discovery changelog | Step 2B, in Brownfield and Revise in place |

## Step 0: Branch Guard

**Right after the Format Guard:**

0. If `git rev-parse -q --verify HEAD` fails (no commits yet), stop: *"This repository has no commits
   yet — run /peak-workflow:setup first. It makes the first commit and the `develop` branch this
   docs/ branch merges into."*
1. Run `git branch --show-current`. Capture the result as `<current-branch>`.
2. If `<current-branch>` is `develop`, `main`, or `master`:
   - **Uncommitted changes:** note whether `git status --porcelain` lists files. They carry over
     onto the new branch; handle them right after it is created (below).
   - Derive a short name from `$ARGUMENTS` or the `CLAUDE.md` Project Overview (e.g. `kiln-mvp`)
     and ask via `AskUserQuestion`:
     - Question: `"I'll keep this planning work on its own branch, docs/{derived}. OK?"`
     - Options: `["Use docs/{derived}", "Let me type a different name"]` — only the second asks for
       free text
   - **Validate and slugify the user's answer:**
     - Lowercase the answer, replace spaces and underscores with hyphens, strip any character that is not `[a-z0-9-]`, collapse consecutive hyphens into one, strip leading/trailing hyphens, truncate to 40 chars.
     - If the slugified result differs from the user's raw answer, confirm before proceeding:
       > Branch name will be: `docs/{slug}` (slugified from "{raw}"). Proceed?
       Use `AskUserQuestion` with options `["Yes — create docs/{slug}", "No — let me type a different name"]`. If No, repeat the prompt.
   - Run:
     ```bash
     git checkout -b docs/{slug}
     ```
   - If uncommitted files carried over, ask once via `AskUserQuestion`: `"There are uncommitted
     files from before this session ({list}). Commit them on docs/{slug} as 'chore: peak-workflow
     setup'?"` — options `["Commit them here", "Leave them uncommitted"]`. Never commit on the base
     branch from this step.
   - Confirm to the user:
     > Created and switched to branch `docs/{slug}`. All vision, requirements, and planning changes will live here until you merge.
3. If `<current-branch>` already starts with `docs/`:
   - Continue on the current branch without creating a new one. Confirm:
     > Continuing on existing docs branch: `<current-branch>`
4. If `<current-branch>` is neither develop/main/master nor a `docs/` branch:
   - Warn the user via `AskUserQuestion`:
     - Question: `"Current branch ('{current-branch}') is not a docs/ branch. Continue here, or stop to create one?"`
     - Options: `["Continue on this branch", "Stop — I'll create a docs/ branch first"]`
   - If Stop, end here.

---

## Setup Advisory Check

Before the discovery interview, verify that `/peak-workflow:setup` has been run:

1. Check whether `CLAUDE.md` has a **Verification & Quality Gates** section:
   ```bash
   grep -qiE "Verification.*Quality|Quality.*Gates" CLAUDE.md && echo "found" || echo "missing"
   ```
2. If `CLAUDE.md` does not exist, print *"There is no CLAUDE.md yet — run /peak-workflow:setup
   before or right after this session."* and continue. Otherwise, if the section is **missing**,
   print a non-blocking advisory and continue — discovery can proceed now, but
   setup must be run before the first `/peak-workflow:start-epic`:
   > **Setup Advisory:** `CLAUDE.md` does not have a "Verification & Quality Gates" section.
   > `/peak-workflow:start-epic` and `/peak-workflow:wrapup-epic` both require this section. Consider
   > running `/peak-workflow:setup` before or immediately after this discovery session — it
   > audits `CLAUDE.md` and stubs `docs/architecture.md` and `docs/design-notes.md` as well.
3. If **found**, continue without comment.
4. If the Format Guard's verdict was `new`, nothing has stamped the project yet, and once
   this session writes the vision it would count as an older project. Stamp it now, on the
   `docs/` branch: run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" format --init` and include
   `docs/.peak-workflow.toml` in this session's Commit Gate. If it exits 3 (no Python 3.11+), print
   its install hint and stop — later commands need Python, and running discover again after
   installing is safe.

---

Follow these steps exactly:

## Step 1: Detect Greenfield vs Brownfield

1. Read `docs/product-vision-planning/product-vision.md`. Check whether it exists and has substantive content (a `## 2. Problem Statement` section with at least one paragraph of real content — not a placeholder).
2. Read `docs/product-vision-planning/concept-of-operations.md`. Check whether it exists and has substantive content.
3. Glob `docs/implementation-plan/status/epic-*.md`. A project with no `status/` directory or no sidecar files has no completed epics. A finished task epic (`kind: task` in its sidecar) does not count, here or below: it can be planned before the product is. To check completion counts, run: `for f in $(grep -rl 'status: Complete\|status: Implemented' docs/implementation-plan/status/ 2>/dev/null); do grep -q '^kind: task' "$f" || echo "$f"; done | wc -l`

**Greenfield** = product-vision.md does not exist, has no Problem Statement content, or is a skeleton/placeholder. Proceed to Step 2A.

**Brownfield** = product-vision.md has substantive content AND at least one epic is complete. Proceed to Step 2B — after *Resolving open blockers*, when it applies.

**Revise in place** = product-vision.md has substantive content, no epic is complete, and the
ConOps has no `**Open — blocks planning:**` line — ask once whether to revise the vision and
ConOps in place (run Step 2B's delta interview without writing a changelog) or stop (ask nothing when
`$ARGUMENTS` settles a decision the project put off, Step 4.5: go on in place); never
silently restart the greenfield interview over existing documents.

**Resolving open blockers** = product-vision.md has substantive content and the ConOps contains
`**Open — blocks planning:**`, whether or not an epic is complete. Do not re-interview and write no changelog.
Show each open line, ask what changed (e.g. *"Has an independent thermal fuse or over-temperature
limit been installed?"*, *"Is there now a limit switch that cuts the motor's power at each end stop?"*), and edit ConOps §8 in place (bump its version and date): flip the row to `— confirmed by the owner`
and delete the Open line once resolved, or leave it with a note if not. Then continue at Steps 4.5,
5 and 6 — or, when an epic is complete and `$ARGUMENTS` asks for a change, at Step 2B as Brownfield.

Report the detection result to the user before continuing:
```
Mode: [Greenfield / Brownfield / Revise in place / Resolving open blockers]
Reason: [1-2 sentences explaining what was found]
```

## Step 2A: Greenfield — Full Discovery Interview

Conduct an adaptive interview in 4 phases. Each phase follows this protocol:

### Interview Protocol

For each phase:
1. **Draft first.** Propose draft content (statements, tables, lists) for the user to react to — do NOT ask open-ended questions. Base drafts on the user's `$ARGUMENTS`, any prior conversation context, and common patterns for the project type.
2. **Present for reaction.** Show the draft and ask: "Confirm, refine, or reject each item."
3. **Iterate.** Incorporate feedback. Maximum 3 refinement rounds per phase before moving on.
4. **Gate.** At the end of each phase, show a summary of what was captured and ask: "Ready to move to the next phase, or do you want to adjust anything here?"

**The product, not the project** (Step 2B too). The vision and ConOps describe what the product does for the
people who use, operate or install it. How the project is built and tested — automated tests and
what they run against, test doubles and recorded samples, lint and build checks, repository
layout, the developer workflow — stays out of both documents, even as a success criterion or a
constraint: every line there becomes a requirement candidate in `capture-requirements`. When the
user raises one, note it for `CLAUDE.md` (its Verification & Quality Gates or Important Reminders
section) and print it as a hand edit at the end; `discover` never edits `CLAUDE.md`, except for Step 4.5's updates.

### Phases 1–4

Read `${CLAUDE_PLUGIN_ROOT}/skills/discover/GREENFIELD.md` now and run its four phases, in order: Identity & Problem; Goals,
Scope & Boundaries; Scenarios; Constraints, Data & Future.

## Step 2B: Brownfield — Delta Discovery Interview

Read `${CLAUDE_PLUGIN_ROOT}/skills/discover/BROWNFIELD.md` and run its Step 2B.

## Step 3: Write Documents

After all phases are complete, write the documents.

### Greenfield Output

Follow *Greenfield Output* in `GREENFIELD.md`.

### Brownfield Output

Follow *Brownfield Output* in `BROWNFIELD.md` — Revise in place: its opening paragraph and items 1 and 2 only.

## Step 4: Quality Check

Before presenting the final documents to the user, verify:
- [ ] Every Product Vision section (1–11) has substantive content (not placeholders)
- [ ] Every ConOps section (1–9) has substantive content
- [ ] ConOps scenarios have specific, numbered steps (not vague descriptions)
- [ ] ConOps scenarios name specific UI elements, data fields, and user actions (or the CLI / API / device equivalents)
- [ ] Embedded or equipment-controlling products: ConOps §8 has a `What Must Never Happen` table with a safe state per hazard
- [ ] The "As-Is" section describes real current-state pain points (not generic ones)
- [ ] The Glossary defines all domain-specific terms used in both documents (brownfield: the checks in this list apply to the sections this run changed)
- [ ] Cross-references between documents are correct (ConOps references Product Vision as companion)
- [ ] Brownfield only: the discovery changelog accurately captures all changes — every changed capability has a `Modified` row and every withdrawn one a `Removed` row
- [ ] Brownfield only: the vision and ConOps read as the current state — no change notes, "previously" wording, or struck-through text, and no scenario or step renumbered

## Step 4.5: Product-Shape Re-check

`/peak-workflow:setup` chose the stack from product-shape questions asked **before** the
product was described. Discovery is the first point where those answers can be checked against
what the product actually does, and it is the last cheap moment to change them — the walking
skeleton in `/peak-workflow:plan-project` materializes the stack.

**A decision the project put off and this run settles** (a section of `docs/design-notes.md`, such as
*Organization Sign-In Deferred*, answered in `$ARGUMENTS` or the interview), on any project: rewrite that
section, heading included, as the settled decision, and the Tech Stack row that records it in `CLAUDE.md`
and `docs/architecture.md` (no organization provider: `Auth: local accounts only`). When a shape
answer changes with it (the sign-in line), apply it as *"update the stack"* below does for a row or two.
It is not a contradiction, so ask nothing from the table about it. When the answer asks for nothing a user
or another system can observe, also delete the epic that waits for it, if any (its spec, status file and
phase-index row), and say so in the Step 5 summary; with nothing else changed, its Next Step is to merge this
branch, then `/peak-workflow:add task — <what>` for any work left.

Read the `**Product shape:**` block in `CLAUDE.md`'s Tech Stack section, then branch:

- **Block present** — run the re-check below.
- **No block, and the Project type is CLI tool, Library, or Embedded** — these never get shape
  questions. Skip in one line; offer nothing.
- **No block, and `CLAUDE.md` has a populated Tech Stack** (an existing project from before shape
  questions existed) — do not re-derive a stack. Say in one line that no recorded shape exists to
  check against, and offer to run setup's shape questions (path below) now only if the ConOps surfaced something
  the stack may not cover.
- **No block and no Tech Stack** — skip silently; `setup` has not run.

Re-read the ConOps scenarios and the Product Vision's §10 Data Strategy against each recorded
answer. A contradiction is a scenario step that needs something the recorded shape says the
product does not have. An answer recorded `not asked (<type>)` is never a contradiction:

| Recorded as "no" | Contradicted by a scenario that… |
|---|---|
| Cross-device / sync | uses the product from a second device expecting to find the same data already there |
| Sign-in / multiple people | names two roles with **different permissions enforced by separate sign-in** over the same data, or anything shared, assigned, reviewed, or approved **inside the product, from another device or account** |
| File attachments | attaches or uploads a photo, document, or spreadsheet **the product then has to store** |
| Live updates from elsewhere | expects something to appear without the person acting — a notification, another person's change |
| Product-held secret | calls a paid or authenticated third-party service |
| Internet on the computers it runs on (Q6, desktop) | syncs, emails, checks for updates, or calls any online service |

Three things are **not** contradictions, and firing on them would re-platform a correct stack:

- **A JSON backup export or import.** It is part of the static stack by design (that sheet makes it
  the walking skeleton's job and the cross-device transfer path), so it contradicts neither the
  file-attachment row nor the cross-device row.
- **Attribution and hand-offs outside the product.** A typed name or initials on a record
  (recorded `no — attribution only`), or a person who only receives an exported file, is not
  sign-in and not "others see the data".
- **A roles table with one real actor.** `/peak-workflow:discover` writes ConOps Section 4 for every
  project, so a single-person product still lists a role or two. Only differing permissions count.

One row tests a recorded **"yes"**: if sign-in is recorded as `Auth: local accounts now, org SSO
deferred` and a scenario turns on identity carrying weight — an approval, a signature, an audit
trail, a regulated record — raise it. Local accounts are real authentication, but who vouches for
the person is still deferred, and that is worth naming before the requirements baseline is written.

**If nothing contradicts,** say so in one line in the Step 5 summary and move on.

**If something contradicts,** do not rewrite `CLAUDE.md` silently and do not change the vision or
ConOps to fit the stack. Name the contradiction in the user's own words, say what it changes, and
ask:

- Question: `"Scenario {N} says {plain-language quote}. The stack we recorded assumes {recorded answer} — {plain consequence, e.g. 'the information only lives in one browser, so it will not be on their phone'}. Which is right?"`
- Options:
  - `"The scenario is right — update the stack"`
  - `"The stack is right — I'll simplify the scenario"`
  - `"Leave both for now — decide before planning"`

On *"update the stack"*, work from setup's files in `${CLAUDE_PLUGIN_ROOT}/skills/setup/`:

- **Only a row or two changes:** re-run the shape questions (`SHAPE_QUESTIONS.md`) for the changed
  answers. Rewrite the `**Product shape:**` block, the affected Stack Summary rows, and every
  other `CLAUDE.md` line the old or new answer decides, such as Local Environment and Important
  Reminders (`CLAUDE_SECTIONS.md`).
- **The sheet itself changes** (static ↔ web, or desktop ↔ Hybrid with the web sheet's service
  layers): do the same, then rewrite from the new sheet every value in `CLAUDE.md` that came from
  the old one (`CLAUDE_SECTIONS.md`, `TOOL_HYGIENE.md`, `UX_BASELINE.md`), and what setup wrote
  about the old one in `docs/architecture.md` and `docs/design-notes.md` (`DOC_STUBS.md`).

A sheet change invalidates more than the stack table. Each of these is load-bearing:

| Section | Why it changes |
|---|---|
| Verification & Quality Gates → `Test directories` | The sheets have different test trees; a stale line makes every `start-epic` and `wrapup-epic` grep silently return nothing |
| Local Environment | Start and test commands, ports and prerequisites differ by sheet |
| Tool Hygiene → Version exposure | Footer plus console line on a static SPA; a `/version` endpoint on a served app |
| Security Baseline | Gains the sign-in reminders when sign-in enters the picture |
| Reference Materials | Its sheet pointer now names the wrong sheet |

Either way, note the change in the Step 5 summary. The edit lands on this `docs/` branch, so the
stack change is reviewed and approved by the same merge as the requirements baseline.

On *"simplify the scenario"*: edit the ConOps scenario and re-run Step 4's quality check on it.

On *"leave both"*: record the open question under ConOps §8 Operational Constraints &
Assumptions as `**Open — blocks planning:** <the question>` and surface it again in the Step 5
summary — `/peak-workflow:plan-project` stops on that line.

A shape change from `N/A` to active is never silent: it adds layers that every later epic pays
for. A change in the other direction (a recorded "yes" that no scenario needs) is worth raising
too — the same question, inverted.

## Step 5: Present Summary & Next Steps

Show the user what was created:

```
## Discovery Complete

### Documents Written
- `docs/product-vision-planning/product-vision.md` — [Created / Updated to v{N}]
- `docs/product-vision-planning/concept-of-operations.md` — [Created / Updated to v{N}]
[Brownfield only:] - `docs/product-vision-planning/changelogs/discovery-changelog-{TIMESTAMP}.md` — Delta summary for implementation planning

### Hand edits to CLAUDE.md
- [Each project convention the user raised (how the project is built or tested), with the
  `CLAUDE.md` section it belongs in / None]

### Product Shape Re-check
- [No contradictions — the recorded shape still matches the scenarios / {what contradicted, and what was decided} / No recorded shape to check]

### By the Numbers
- [N] target user groups identified
- [N] MVP goals with success criteria
- [N] operational scenarios with [total] detailed steps
- [N] out-of-scope items explicitly deferred
- [N] glossary terms defined

### Next Step
[When the ConOps contains `**Open — blocks planning:**`, replace this whole section with: "Planning is
blocked: <each open line in plain words>. Resolve it, then run `/peak-workflow:discover` again —
requirements capture and planning will stop until then."]
Run `/peak-workflow:capture-requirements` to derive the formal TOR requirements baseline from
these documents. The requirements capture will run on the same `docs/` branch as this discovery
session. After that, `/peak-workflow:plan-project` derives the implementation plan.
[UI projects only (Web app / Desktop app / Hybrid with a UI):] Run `/peak-workflow:mockup`
first — it derives the screen inventory, per-scenario flows, and grayscale wireframes and
concretizes the ConOps steps with screen names and the actions taken there — and then
`/peak-workflow:capture-requirements`.
```

Do NOT commit on your own initiative while writing the documents (Steps 1–4). Committing only
ever happens via the explicit Commit Gate in Step 6 — or Step 0's one-time question about files
left uncommitted from before the session — and only with the user's confirmation.

## Step 6: Ship or Continue

After presenting the summary, ask the user how to proceed via `AskUserQuestion`:

When the ConOps contains `**Open — blocks planning:**`, do not recommend continuing: offer only
`"Stop here — I'll resolve the blocker and run /peak-workflow:discover again"` (commit through the
Commit Gate first if the user wants the work saved) and the merge options without a recommendation.

- Question: `"How would you like to proceed with the docs/ branch?"`
- Options:
  - `"Continue planning — run /peak-workflow:capture-requirements next on this branch, or /peak-workflow:mockup first on a UI project (recommended for greenfield — do not merge yet)"`
  - `"Solo merge — merge this docs/ branch to base now (vision-only sessions only: use when no requirements derivation is needed this cycle)"`
  - `"Team PR — push and open a PR for vision-only review (same caveat — appropriate only when requirements capture is not part of this cycle)"`

### If "Continue"

Do nothing further. The user will invoke `/peak-workflow:capture-requirements` to continue on
the same `docs/` branch — preceded by `/peak-workflow:mockup` when the Project type is Web app,
Desktop app, or a Hybrid with a UI.

### Commit Gate (required before "Solo merge" or "Team PR")

Both merge paths below assume the `docs/` branch's working tree is clean — `git merge` and
`git push` only act on what is committed. Because `discover` (and any `capture-requirements` /
`plan-project` run already chained onto this same branch) explicitly avoids auto-committing,
uncommitted work can silently accumulate across the whole planning sequence and then be left
out of the merge entirely. Close that gap here, every time, before either branch below runs:

1. Run `git status --short`. If the working tree is clean, skip straight to the chosen branch's
   steps below.
2. If there are uncommitted changes, draft a commit message summarizing what was written this
   session (reuse the "Documents Written" / "By the Numbers" bullets from Step 5's summary).
3. Use `AskUserQuestion`:
   - Question: `"This docs/ branch has uncommitted changes — commit them now so the merge/push below is safe to run?"`
   - Options: `["Commit with this message", "Let me edit the message first", "I'll commit myself — skip this"]`
   - **Commit with this message:** stage the specific files this session wrote or modified
     (never `git add -A`) and commit.
   - **Let me edit the message first:** ask for the edited message, then commit with it.
   - **I'll commit myself — skip this:** do not commit.

Regardless of which option above was chosen — the working tree's cleanliness is re-checked
immediately before the merge/push actually runs, in the steps below. `"Commit with this
message"` and `"Let me edit the message first"` only stage the specific files this session
wrote (never `git add -A`), so pre-existing unrelated uncommitted changes can still be present
afterward — do not assume the tree is clean just because one of those options was picked.

Do NOT commit without this confirmation exchange — the gate exists to make committing an
explicit, visible user decision at the one point it is actually required (immediately before
merge or push), not to quietly commit on the skill's own initiative.

### If "Solo merge"

1. Note the current `docs/` branch name.
2. Detect the base branch: run `git branch --list develop main master` and prefer `develop` if
   it exists, then `main`, then `master`.
3. Run `git status --short` again, regardless of which Commit Gate option was chosen above. If
   it is still dirty, use `AskUserQuestion`:
   - Question: `"The docs/ branch still has uncommitted changes that will NOT be part of this
     merge commit — proceeding will run 'git checkout <base-branch>', which will either block on
     these changes or carry them onto <base-branch>'s working tree uncommitted. Proceed anyway,
     or stop so you can commit first?"`
   - Options: `["Proceed anyway", "Stop — let me commit first"]`
   - **Stop — let me commit first:** do not run any of steps 4–8 below (including the Report).
     End here — the user can commit and re-invoke the merge, or re-run this skill, when ready.
   - **Proceed anyway:** continue to step 4, and carry the warning into the Report in step 8.
4. `git checkout <base-branch>`
5. `git merge <docs-branch> --no-ff -m "docs(vision): merge <docs-branch> — vision and ConOps update"`
6. `git branch -d <docs-branch>`
7. Confirm: `git log --oneline -5`
8. Report:
   > Branch `<docs-branch>` merged into `<base-branch>` and deleted. Changes not pushed —
   > run `git push` when ready.

   If step 3 above ended in "Proceed anyway", prefix this report with:
   `⚠️ Uncommitted changes remained before this merge — they are not part of what just shipped.`

### If "Team PR"

1. Note the current `docs/` branch name.
2. Detect the base branch as above.
3. Run `git status --short` again, regardless of which Commit Gate option was chosen above. If
   it is still dirty, use `AskUserQuestion`:
   - Question: `"The docs/ branch still has uncommitted changes that will NOT be part of this
     push/PR — proceed anyway (they'll be left behind), or stop so you can commit first?"`
   - Options: `["Proceed anyway", "Stop — let me commit first"]`
   - **Stop — let me commit first:** do not run any of steps 4–8 below (including the Report).
     End here — the user can commit and re-invoke the push/PR, or re-run this skill, when ready.
   - **Proceed anyway:** continue to step 4, and carry the warning into the Report in step 8.
4. `git push -u origin <docs-branch>`
5. Write the PR body to a temporary file outside the repository:
   - **Summary:** 2–3 sentences describing what vision and ConOps sections were updated.
   - **What Changed:** bullet list of document sections added or modified.
   - **Traceability:** note that requirements capture (`/peak-workflow:capture-requirements`)
     has not run yet — this PR covers discovery only.
   - Footer: `🤖 Generated via /peak-workflow:discover`
6. `gh pr create --base <base-branch> --title "docs: <one-line summary of discovery update>" --body-file <body-file>`
7. Stay on the `docs/` branch. Do NOT run `gh pr merge`.
8. Report:
   > PR opened: `<url>`. Branch `<docs-branch>` pushed. Await review; do not merge locally.

   If step 3 above ended in "Proceed anyway", prefix this report with:
   `⚠️ Uncommitted changes remained before this push — they are not part of what was just opened
   for review.`
