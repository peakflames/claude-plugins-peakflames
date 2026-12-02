---
name: doctor
description: |
  Read-only audit of the requirements baseline for over-specification — TORs that quote UI copy,
  name controls by their label, fix layout, or quote human-read diagnostic wording, so a copy
  change costs a Change Record. Classifies every quoted or labelled detail against
  capture-requirements Step 3A.2a, prices converting each one (successor, epic reverify, tests
  to retarget), and groups the conversions into copy-lift batches for /peak-workflow:quick-fix,
  largest saving first. Writes no files; on request it hands one batch to quick-fix.
  Triggers on: "doctor", "audit requirements", "over-specified requirements", "requirements
  health audit", "which requirements quote copy", "make copy changes cheaper".
argument-hint: "[feature number(s) | S-NN | blank for the whole baseline]"
---

You are auditing a project's requirements baseline for **over-specification**: details fixed in
a TOR that `capture-requirements` Step 3A.2a keeps out of requirements (UI copy, control labels,
layout, the wording of human-read messages). Each one makes a later copy change cost a supersede,
a reverify, and retargeted tests instead of a quick-fix. The audit finds them, prices converting
them, and plans the conversion in batches the owner can run when it suits them.

**This command is strictly read-only — do NOT modify any file and do NOT commit.** The only
action that writes is the optional hand-off in Step 6, which runs `/peak-workflow:quick-fix` on
its own `hotfix/` branch after the owner confirms.

**The rules are not restated here.** What stays exact and what moves to the outcome form is
defined once, in `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/SKILL.md` Step 3A.2a (its
table and "How to write the outcome form"). Read that section before Step 2 and classify against
it. Requirement states and owning epics come only from `tor-lifecycle`; never derive them.

**Epic references.** Name every epic as `<id> (<slug>) — <Name>`, never by ID alone.

The scope: $ARGUMENTS

## Format Guard

**Before any other action:** run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" format`.
On exit 0 (`verdict: current`), continue. On `verdict: new`, say there is no requirements
baseline to audit and stop. On any other exit, print its output and stop — it names the fix
(`/peak-workflow:upgrade`, a plugin update, or a Python install).

The helper is always called as `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" <command>`
(written `tor-lifecycle` below); exit 2 or 3 from it is a data or install problem — print its
output and stop.

---

## Step 1: Load Context

1. Read `CLAUDE.md` at the repo root: the Project type, the `Test directories` line (or the
   directory the Tests command names), and the `Tool Hygiene & Operability` and `UX Baseline`
   sections — declared formats and platform conventions there are exact by 3A.2a.
2. Read `docs/product-vision-planning/ux/screens.md` if it exists: each screen's `S-NN`, name,
   primary actions with their control text, and its States copy. Absent (non-UI project, or no
   `mockup` run) → classify from the feature files alone and say so in the report.
3. Run `tor-lifecycle states --json` and `tor-lifecycle check --json` once each (Step 3 routes on
   findings A and C). Keep each live requirement's `state`, its `epic`, and
   whether it sits under `# Safety`; read each owning epic's status from its sidecar's `status:`
   line (`docs/implementation-plan/status/epic-<id>.md`).
4. **Scope.** Blank → every `docs/requirements/*.feature.md`. Feature numbers (`03 07`) → those
   files. `S-NN` → the scenarios whose steps name that screen. Print the scope and the number of
   live scenarios in it.

## Step 2: Find and Classify

Read each feature file in scope. With more than about 80 scenarios in scope, split the reading
by feature file across `general-purpose` sub-agents launched together with the `Agent` tool, each
given the 3A.2a section path, the `screens.md` path, the file to read, and the row format below,
told to modify nothing.

For each live `Scenario:` block, find every **candidate**:
- a quoted string (`"…"` or `'…'`) in the title or any step;
- a control named by its label without quotes (`with a Retry control`, `activates Close`) —
  match against the control texts in `screens.md`'s primary actions **and** its States blocks;
- a layout or styling detail (position, order of fields, colour, icon) in a Then.

Classify each candidate against 3A.2a:

| Class | Meaning | Examples |
|---|---|---|
| **Exact** | 3A.2a's left column — note which row | JSON key, test data the Given creates, machine enum, path, business-rule number, declared log format, screen name from the inventory, platform convention |
| **Over-specified** | 3A.2a's right column — note the kind: `copy`, `label`, `layout`, or `diagnostic` | an empty-state sentence, a `"Retry"` control, a tooltip, an error message's words |
| **Borderline** | 3A.2a does not settle it | text a regulation might fix but no source says so |

A scenario is **over-specified** when it has at least one Over-specified candidate. Keep one row
per over-specified scenario: `TOR | feature file | S-NN (if any) | candidates (quoted, with kind)
| proposed outcome wording (one line, per 3A.2a)`.

## Step 3: Route and Price Each Over-specified Requirement

Route by the `states` row (first match):

| Situation | Route |
|---|---|
| Under `# Safety` | Never batched. `/peak-workflow:capture-requirements <TOR> <lift to the outcome form>` on a `docs/` branch |
| Disputed, Changed since verified, Edited without a record (a `check` finding A), or its `states` row has `historical_records` | Settle first: `/peak-workflow:capture-requirements <TOR>` |
| Owning epic's sidecar has a `check` finding C | Correct the sidecar line on a `docs/` branch first — quick-fix cannot record the lift there |
| Owning epic Not Started, In Progress, or Paused | `/peak-workflow:capture-requirements <TOR> <lift to the outcome form>` — that epic builds the successor; cheapest before it is built |
| Owning epic Implemented | After `/peak-workflow:wrapup-epic <id>` completes it |
| Not merged (`tor-lifecycle text <TOR> --rev <base>` exits 1 — created on an unmerged branch; `<base>` is the first of `develop`, `main`, `master` that exists, and this row is skipped when that is the current branch) | Edit in place on that branch — no record (capture-requirements L1) |
| Owning epic Complete, or no owner | **Batchable** — a copy lift through `/peak-workflow:quick-fix` |

Price each batchable requirement: its owning epic, its citing test files
(the test files, helpers, and checklists among `git grep -l -w <TOR> -- . ':!docs/'`), the docs that cite it
(`docs/architecture.md`, `docs/design-notes.md`), and its screens. Flag an
operator-observed requirement (`# Verification: operator-observed`) `needs an observation`: its
lift asks the owner to perform its checklist, or records it as not observed. The conversion is one supersede
(a new ID in place), one reverify per owning epic, and every citing test retargeted to the
successor. The tests keep asserting the same copy — the lift changes no behavior.

## Step 4: Plan Batches

Batching is an **advisory plan**, not a contract: any grouping that keeps the limits below is a
valid plan, two runs may draw a boundary differently, and the plan is redrawn each time this
skill runs after a batch merges. Say so in one line under the batch table. To keep runs close,
apply these rules in order. A requirement's **screen** is the lowest `S-NN` its steps name (one
naming no screen groups by feature file and sorts after every screen); a group's `S-NN`s are
every `S-NN` any of its requirements names; **file order** is feature number, then position in
the file.

Group the batchable requirements, in this order:
1. **Shared text first.** Requirements that quote the same over-specified text (`"Retry"`,
   `"Open folder…"` — a text two or more requirements quote) form one batch — renaming that text
   later is the change the conversion makes cheap. A requirement that quotes two shared texts
   joins the larger group; equal sizes → the text whose first quoting requirement comes first in
   file order. A text left with one requirement is no longer shared; that requirement groups by
   rule 2.
2. **Then one group per (screen, feature file) pair** for the rest.
2a. **Split any group above 15 requirements** before merging — sort it by screen, then feature
   file, then file order, and cut it into runs of at most 15 — so every hand-off fits quick-fix's
   copy-lift size.
3. **Merge small groups** (fewer than 8 requirements) — on the same screen, then in the same
   feature file, then any — while a merged batch stays at **most 15 requirements and 4 owning
   epics** (one quick-fix session's lift and reverify load); nothing merges into a batch already
   over 4 epics. A shared-text group merges into another only on the same screen — the two share
   at least one `S-NN`. It keeps all its epics — that is the batch's point — and is
   split by screen only above 15 requirements; a batch over 4 epics says so in its row
   (`<e> reverifies — expect a long session`). Merge the smallest group first (ties: lowest
   screen, then first requirement in file order). It joins the allowed group that shares the
   most `S-NN`s with it, then one in the same feature file, then the smallest, then the lowest
   screen, then the group whose first requirement comes first in file order. Repeat until no
   merge applies.
4. Aim for few batches: a batch of 1–2 requirements is left only when nothing can merge with it.

Order batches by size, largest first. Each batch gets its hand-off line:
`/peak-workflow:quick-fix Lift <every shared text and screen name in the batch — the feature-file name for a group that names no screen> requirements to the outcome form — amends <TOR>, <TOR>, … (owner-approved)`.

## Step 5: Report

Print, in this order:

```
## Requirements Doctor — Over-specification

TL;DR: <N> of <M> live requirements in scope fix UI wording; converting the <B> batchable ones takes
<K> batches, <E> epic reverifies (summed per batch; <D> distinct epics), and <T> distinct test files retargeted. Largest saving: <shared text> (<n> requirements).

### By Feature File
| File | Live | No over-specification | Over-specified | Borderline |
|---|---|---|---|---|

### Batches (run with /peak-workflow:quick-fix, one per session)
| # | Shared text / screen | Requirements | Epics to reverify | Test files | Docs to update | Needs an observation | Hand-off |
|---|---|---|---|---|---|---|---|
Advisory plan: any grouping within 15 requirements / 4 epics is valid; a re-run may draw boundaries differently.

### Not Batchable
| TOR | Why | Route |
|---|---|---|

### Borderline — decide before converting
- <TOR> — "<text>": <why 3A.2a does not settle it>; recommended: <exact | outcome>, because <one clause>

### Examples
<three over-specified rows with their proposed outcome wording, and two Exact rows with the 3A.2a row that keeps them exact>
```

Omit a section with no rows. When nothing in scope is over-specified, print only the TL;DR line
(`No requirement in scope fixes UI wording.`) and the By Feature File table.

## Step 6: Hand-off

If there is at least one batch, ask with `AskUserQuestion`:
- Question: `"Run batch 1 (<shared text or screen>, <n> requirements, <e> epics to reverify) now with /peak-workflow:quick-fix?"`
- Options: `["Run batch 1 now", "I'll run the batches later"]`

On **Run batch 1 now**, invoke `Skill({ skill: "peak-workflow:quick-fix", args: "<batch 1's
hand-off text, without the /peak-workflow:quick-fix prefix>" })`. quick-fix asks for the owner's
approval of the lift itself; this question is not that approval. Otherwise end — the batch table
is the plan, and re-running `/peak-workflow:doctor` later shows what is left.
