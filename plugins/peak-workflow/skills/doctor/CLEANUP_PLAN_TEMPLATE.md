# Cleanup Plan Template — `/peak-workflow:doctor`

A doctor run that finds anything to fix writes three files to `docs/doctor/doctor-cleanup/`, all
named with the run's stamp (`date +%Y-%m-%d-%H-%M`):

| File | Holds |
|---|---|
| `plan-<stamp>.md` | The checklist the owner works through, one step per session or less: the memory between sessions |
| `report-<stamp>.md` | The full Step 5 report, every table |
| `rows-<stamp>.tsv` | The workers' reading of every test (below), so a re-run and each batch's coverage guard can look it up instead of reading every test again |

The plan is the only file a later session needs. It lives on the base branch: a step is done when
its box is ticked there.

---

## The plan file

````markdown
# Doctor cleanup plan — <stamp>

Made by `/peak-workflow:doctor` on `<base>` at `<short sha>`<, for issue #N>. Full audit:
[report-<stamp>.md](report-<stamp>.md). Rows: [rows-<stamp>.tsv](rows-<stamp>.tsv).
<Only when it replaces an open plan:>
**Replaces** `plan-<old stamp>.md` — its unticked steps are not run; this plan covers what is
still to do. <For each review list of that plan not applied:> **Closes** `<rewording-review-….md>`,
not applied — the file stays as history; its requirements are in this plan's steps again.

**Source issue:** #N — every step's commit carries `Refs #N`; the last step's carries `Closes #N`.
(`owner/repo#N` for an issue of another repository; or: **Source issue:** none)
**Batch size:** <Small | Medium | Large> — <the limits, from doctor Step 4's table>
**Answers for every step:** ship mode <Solo | Team>; full suite after a batch: <No | Yes>;
trying it yourself: you are asked to try a change in the app only when a step changes what the
app does. A step's skill reads these
instead of asking again.

## How to continue

Start a session on `<base>` (a fresh one when the next step says so) and type:

```text
/peak-workflow:doctor continue
```

Nothing needs copying from an earlier session: this file on `<base>` is the memory. The step's
own skill ticks its box in the same commit as its work, then prints where the plan stands.
Friction with the skills goes to <where the owner logs it, or "the session's closing report">.

**Changing batch sizes.** The batches below are suggestions. Combine or split unticked steps by
the grouping rule (below) to take on more or less per session — within the limits on the
**Batch size** line above (at most 15 converts per step at any size; a reword batch's limit is the
number of requirements in one review list). Rewrite only
unticked steps, in a `docs:` commit of this file.

## Words used in this plan

<Required whenever the plan uses any plugin term. One line for each term it uses anywhere —
in its steps, its fenced commands and entries, its decisions and its table headings: requirement,
cite, recite, move, expect, convert, tighten, below level, cover, in part, reword, supersede, retire,
reverify, … — every term, listed in `${CLAUDE_PLUGIN_ROOT}/references/plain-words.md` or not, in
that file's words. List only the terms the plan uses.>

## What this plan rests on

**Grouping rule:** <only the kinds of step this plan has — deletions by test directory, then feature; converts grouped by the old file
they empty, each step ending with that deletion; platform-bound items in their own step; the size
limits above>.
**Level rulings:** <each ruling the audit made where the testing rule needed reading, one line:
"An e2e test that resizes a window through `app.evaluate` drives a native surface: system level.">

## Steps

- [ ] **1. <What it does, in plain words>** — <counts: files, tests, requirements>.
  <Optional, one line: Why: <why these belong together or why this many>.>
  Needs: <nothing | a fresh session | Windows 11 with PowerShell 7 and Git Bash | the board | owner decision 3 — every decision whose Blocks names this step>.
  <May follow step N in the same session. | Run in a fresh session.>
  Run:

  ```text
  /peak-workflow:quick-fix <hand-off name> — batch k of n (plan docs/doctor/doctor-cleanup/plan-<stamp>.md, step 1)
  ```

  Entries:

  ```text
  <one entry per line, in the hand-off's entry form>
  ```

  Already without cover: <TORs, or "none"> — only on a step that deletes or changes tests.

- [ ] **2. <A step with no command — a review list for the owner to mark>** — <counts>.
  Needs: <the step before it>. No session needed.
  Run: none — you read and mark the list `<path>`, then tick this box (`/peak-workflow:doctor
  continue` asks).

- [ ] **3. …**

- [ ] **<last>. Hand edits to `CLAUDE.md`** — <each line as it should read once the steps before
  merge: `Test directories:`, `Tests:`>. Doctor and its batches never edit `CLAUDE.md`; the owner
  does, and ticks this box (`/peak-workflow:doctor continue` asks). Steps add to it as they go.

## Decisions for the owner

- [ ] <Decision: a plain question about the product> — <each answer's label defined here: what it
  changes in which file, what it costs and what stops being checked — never a bare term such as "lift when touched"; it defines its own terms, since it
  may be read alone, and says what does not happen where a word could be misread>. Blocks: <the step whose entries hold its
  TORs | nothing now, only when no step holds them>. (Not bold: only steps are bold-numbered.)
````

**Rules for steps:**
- One checkbox per step, numbered `1`, `2`, … in run order; a reverify set is one step with one
  sub-box per requirement, each ticked by its own run.
- Each step names its command in a fenced `text` block, never inline: test names can hold
  backticks, which break an inline code span. The entries go in a second fenced block under the
  step; the command names the plan and step, so the skill reads its entries from here and the
  command stays one short line.
- `Already without cover` names each TOR the step's entries cite whose `cover` row is `none` or
  `partial`: before this step it had no cover the guard counts, so its items here take nothing
  that counted away. Doctor computes it from the rows; quick-fix reports it and does not search
  for that cover again.
- `Needs:` says what the computer must have, not only the operating system — a second shell, Git
  Bash, a Linux distribution, the board — since without it the step's tests skip and the step
  would look done.
- `Run in a fresh session` for an epic step, a reverify (it must not see the session that
  changed the tests), and a capture-requirements step; a quick-fix batch may follow another in
  the same session.
- A step that finds work for another computer (a convert's Windows branch) adds it to the plan
  in the same commit as its work — to the step that already needs that computer, or as a new step before the
  Hand edits — never only in its `Done:` line.
- A decision the owner has not made blocks the steps that need it and nothing else; once made,
  it becomes a numbered step before it is run. Decisions are not steps: only boxes under
  `## Steps` keep a plan open, and their titles are not bold-numbered.

---

## The rows file

Tab-separated, one header line, written once per run and never edited:

```text
# doctor rows — run <short sha> — <stamp>
kind	path	name	line	level	tors	verdict	note
```

| `kind` | One row per | `name` | `level` | `tors` | `verdict` | `note` |
|---|---|---|---|---|---|---|
| `file` | test file whose every test is below level | `*` | `below` | every TOR it cites, `,`-separated | `delete:<kind>` or `convert` | `<N> tests` |
| `test` | other test | its full name (a template title as its literal source title) | `system`, `below`, `helper-check` or `static` | each cited TOR, ` (in part)` after a partial one | `keep`, `cite`, `recite`, `tighten`, `delete:<kind>`, `convert`, `helper-check`, `convention` | what it asserts, in a few words |
| `cover` | live TOR the run read | `-` | `-` | the TOR | `covered`, `partial`, `below-only`, `checklist` (an operator-observed TOR covered by its `tests/manual` checklist only) or `none` | the kept tests that check its whole Then, `path::name` separated by ` ; ` |

A later run reuses a row only for a test file unchanged since `<short sha>` (doctor Step 3b,
"Reusing a previous run"). A batch's coverage guard looks a TOR up in the `cover` rows and reads
one kept test to confirm it, instead of searching every test directory (quick-fix Step 1 item 5c).

---

## Plan-step protocol (every skill a plan step runs)

A skill runs a plan step when its arguments end `(plan <path>, step <id>)`, or when
`/peak-workflow:doctor continue` hands it one. It then:

1. **Reads the step** — its entries, `Needs:` line and the plan's answers (ship mode, full suite,
   trying it yourself, which is manual verification) — from the plan file on the base branch. It asks none of those questions
   again; it prints each answer it used (`Ship mode: Solo (from the plan)`).
2. **Ticks the box in the same commit as its work**: `- [ ] **<id>.` becomes `- [x] **<id>.`, with
   one `Done: <what changed, what was dropped, what was deferred and to which step>` line under
   the step. Work it leaves for another computer or a later step goes into the plan in the same
   commit — appended to the unticked step that already needs that computer, or as a new unticked
   step before the Hand edits step — never only in the `Done:` line. A step that changes nothing
   (every item dropped) ticks its box in a `docs:` commit of the plan alone, saying why.
3. **Carries the issue**: the commit body ends `Refs #N` (or `Refs owner/repo#N`, as the plan
   writes it) when the plan names a source issue — `Closes …` instead when this step ticks the
   last unticked box under `## Steps`.
4. **Closes with the orientation block** below, read from the plan file after its own tick — never
   from memory.

### Orientation block

```text
## Where the plan stands

Branch: <base> — <N> commits ahead of origin/<base> | up to date | no remote; working tree clean | <n> files changed
Plan: docs/doctor/doctor-cleanup/plan-<stamp>.md — <done> of <total> steps done (numbered steps; sub-boxes are not counted)

| Step | What | State |
|---|---|---|
| 1 | <what> | done |
| 2 | <what> | next |
| 3 | <what> | waiting on decision 1 |

Next: step <id> — <what it does, in one sentence: what it deletes, converts or rewords; how many files and tests>.
<Fresh session needed | Can run now in this session>. <Also: step <id> belongs in the same sitting.>
Open decisions: <each, in plain words, and what it blocks | none>
```

Then the prompts. A prompt for the owner to copy is a bare ```` ```text ```` fence holding only
the prompt, with one plain label line above it — never separator or marker lines around it:

- **To continue in this session** (only when the next step may follow in this one):

  ```text
  Continue the doctor cleanup: run step <id> now
  ```

- **To continue in a new session:**

  ```text
  /peak-workflow:doctor continue
  ```

  Nothing needs copying from this session: the plan file on `<base>` is the memory.

When every box is ticked, say the plan is done instead, and name what is left outside it (the
hand edits, a push).
