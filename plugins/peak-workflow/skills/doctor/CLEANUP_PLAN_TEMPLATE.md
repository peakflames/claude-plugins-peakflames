# Cleanup Plan Template — `/peak-workflow:doctor`

Contents: The plan file (the plan's sections in a fenced block, then its decisions, Recording an
answer and Choices made for you) · The rows file · Plan-step protocol (Delegated mode, Orientation
block)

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
**Delegation:** <none — each step asks you | step agents answer for <owner>, model <model>,
effort <effort> — what the run uses: `[agents]` in `docs/.peak-workflow.toml`, else Opus at
medium> — under `continue --all`, each step's agent answers the skills' questions for
you by the standard below and lists every choice under "Choices made for you"; pushes, checklists
you perform and the board stay with you. With no model or effort named, the agents use the
coordinating session's. A run with other settings updates this line in its first commit.
**Standard for the agents:** <the owner's words; the default text, offered when asking: "Not perfection: sensible tracing and
breadcrumbs. Lean requirements and tests. Tests exist mainly for user-facing behavior and
critically important robustness.">

## How to continue

Start a session on `<base>` (a fresh one when the next step says so) and type:

```text
/peak-workflow:doctor continue
```

That runs one step. To run every step you can from one session, each step in a fresh agent of
its own, type instead:

```text
/peak-workflow:doctor continue --all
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
  Needs: <nothing | Windows 11 with PowerShell 7 and Git Bash | the board | owner decision 3 — every decision whose Blocks names this step>.
  <May follow step N in the same session. | Fresh context.>
  Run:

  ```text
  /peak-workflow:quick-fix <hand-off name> — batch k of n (plan docs/doctor/doctor-cleanup/plan-<stamp>.md, step 1)
  ```

  Entries:

  ```text
  <one entry per line, in the hand-off's entry form (doctor Step 4's batches, in its REQUIREMENTS_AUDIT.md and TESTS_AUDIT.md)>
  ```

  Already without cover: <TORs, or "none"> — only on a step that deletes or changes tests.

- [ ] **1a. Adopt requirements — <what>** — <N> requirements no epic owns, already built and
  tested; one epic written, one check of it.
  Needs: <the convert batches before it | the step that added the requirements>.
  May follow step 1 in the same session.
  Run:

  ```text
  /peak-workflow:add adopt <TOR>, <TOR> — <what> (plan docs/doctor/doctor-cleanup/plan-<stamp>.md, step 1a)
  ```

  `/add`'s adopt form writes a Complete epic for them, verified by a fresh agent; no `start-epic`
  or `wrapup-epic` follows. It runs under `continue --all`.

- [ ] **2. <A step with no command — a review list for the owner to mark>** — <counts>.
  Needs: <the step before it>. No session needed.
  Run: none — you read and mark the list `<path>`, then tick this box (`/peak-workflow:doctor
  continue` asks). Under `continue --all` with a Delegation line, a fresh agent that did not
  draft the list marks it for you (the protocol's **Delegated mode**).

- [ ] **3. …**

- [ ] **<last>. Hand edits to `CLAUDE.md`** — <each line as it should read once the steps before
  merge: `Test directories:`, `Tests:`>. Doctor and its batches never edit `CLAUDE.md`; the owner
  does, and ticks this box (`/peak-workflow:doctor continue` asks). Steps add to it as they go.

## Decisions for the owner

- [ ] <Decision: a plain question about the product> — <each answer's label defined here: what it
  changes in which file, what it costs and what stops being checked — never a bare term such as "lift when touched"; it defines its own terms, since it
  may be read alone, and says what does not happen where a word could be misread>. Blocks: <the step whose entries hold its
  TORs | nothing now, only when no step holds them>. (Not bold: only steps are bold-numbered.)
  <Once answered: the box ticked, and one line under it:>
  Answer (<owner> | delegate <model> for <owner>, <date>): <answer label> — <why, one clause>.

## Choices made for you

<Only under a Delegation line; each delegated step appends its lines in its own commit. One line
per choice an agent made that the owner would otherwise have made — every review-list mark that
is not a plain approve included:>
- Step <id> — <the question, in plain words>: <the answer> — <why, one clause>. To reverse:
  <what to do, in plain words>.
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
- **Step IDs** are `1`, `2`, … in run order; a step added later takes the number of the step it
  follows plus a letter (`7a`, `7b`), so no step or reference is ever renumbered. Its place is set
  by the grouping rule (test steps before requirement steps), not by when it was added.
- `Fresh context` for an epic step, a reverify (it must not see the session that changed the
  tests), and a capture-requirements step: a new session, or under `continue --all` a new agent
  (every step there gets one, and each reverify sub-box its own). A quick-fix batch may follow
  another in the same session.
- A step that finds work for another computer (a convert's Windows branch) adds it to the plan
  in the same commit as its work — to the step that already needs that computer, or as a new step before the
  Hand edits — never only in its `Done:` line.
- A decision the owner has not made blocks the steps that need it and nothing else. Decisions are
  not steps: only boxes under `## Steps` keep a plan open, and their titles are not bold-numbered.
- **Recording an answer**, in one `docs:` commit of the plan (by the owner, or the agent that
  answered it):
  - tick the decision's box and add its `Answer (…)` line;
  - an answer that only firms up or removes entries edits those steps' entries in place (an
    "only if Drop" entry goes or stays, its condition text removed) and takes the decision out
    of their `Needs:` lines — no new step;
  - a **convention-check answer** (keep, move or delete) edits the entries of the next unticked
    `Remove redundant tests — batch` step in place (taking the decision out of its `Needs:` line) — `(convention; keep — label <CLAUDE.md
    section>)`, `(convention; move — <script>)` or `(convention; owner decided)`, the script's
    `CLAUDE.md` line going into the Hand edits step. When every Remove step is already ticked, it
    adds a letter-ID step with the same `Remove redundant tests — batch` opening (`batch <id> of <n>`, the step's own ID in place of k) and that entry (the next letter after the last test step when the plan has no Remove step). Either way the step's counts and its `empties` line are recomputed;
  - an answer that creates work adds a step with a letter ID, placed by the grouping rule;
  - a step that **adds a requirement** (an orphan decision's "Promise it" answer) names its owning epic in each
    entry (`owning epic <id> (<slug>)` or `no owning epic`, as `capture-requirements` Step 3E writes it) and costs "one check of it by that
    epic" — with no owning epic, "one epic written by the adopt step". An owning epic that is
    Implemented, or none, gets the follow-up step `capture-requirements` Step 3E item 3 adds when
    the step runs (a no-command step after the epic's `wrapup-epic`, or one `Adopt requirements`
    step for every requirement no epic owns); no step is written at answer time;
  - a requirement a later step needs before it exists is written `TOR-NN-NEWk` (`k` = 1, 2, … in
    the plan); the step that creates it replaces every placeholder in the plan in the same commit, and goes
    before every step that holds one (this overrides the grouping rule; those steps' `Needs:`
    lines name it);
  - every sub-choice is one of the decision's defined answers, never only in its recommendation.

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
| `test` | other test | its full name (a template title as its literal source title) | `system`, `below`, `helper-check` or `static` | each cited TOR, ` (in part)` after a partial one | `keep`, `cite`, `recite`, `move`, `expect`, `tighten`, `delete:<kind>`, `convert`, `helper-check`, `convention` | what it asserts, in a few words |
| `cover` | live TOR the run read | `-` | `-` | the TOR | `covered`, `partial`, `below-only`, `checklist` (an operator-observed TOR covered by its `tests/manual` checklist only) or `none` | the kept tests that check its whole Then, `path::name` separated by ` ; ` |

A later run reuses a row only for a test file unchanged since `<short sha>` (doctor Step 3b,
"Reusing a previous run", in its `TESTS_AUDIT.md`). A batch's coverage guard looks a TOR up in the `cover` rows and reads
one kept test to confirm it, instead of searching every test directory (quick-fix Step 1 item 5c, in its `TEST_BATCHES.md`).

---

## Plan-step protocol (every skill a plan step runs)

A skill runs a plan step when its arguments end `(plan <path>, step <id>)`, or when
`/peak-workflow:doctor continue` hands it one. It then (under `continue --all`, also **Delegated
mode** below):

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
   from memory (not in Delegated mode, which ends with its report instead).

### Delegated mode (a step agent under `continue --all`)

The coordinating session starts one agent per step (doctor Continue Mode, `--all`, in `${CLAUDE_PLUGIN_ROOT}/skills/doctor/CONTINUE_MODE.md`). Its brief
says `Delegated step` and names the plan, the step (or the reverify sub-box), the plan's
Delegation line and its Standard for the agents, and it says:

> You are a trusted agent working for <owner> in their own repository. Act: edit, commit on the
> step's branch, merge locally, install, build and run tests without stopping to ask. No extra
> sandboxing or defensive caution is wanted. The only limits are the owner-only items: anything that
> leaves the machine (a push, a pull request, `gh`), a checklist a person performs, a `# Safety`
> change, and a question the Standard does not settle.

The agent acts on that: the owner-only items below are its one boundary, and "trusted" never
means licence to push. The skill runs as items 1–3 say, and:

1. **Asks no one.** An agent cannot use `AskUserQuestion`. Each question the skill would ask the
   owner is one of three kinds:
   - **Answered by the plan** — ship mode, full suite, trying it yourself (item 1).
   - **A judgment call** — the agent answers it: the skill's recommended option, else what the
     Standard favors. It adds a line under `## Choices made for you` in its step's commit — only
     for an answer the owner would otherwise have given, never for procedure (continuing on an
     existing branch, which tests to run); its `Done:` line ends `<n> choices made for you`.
   - **Owner only** — never answered by an agent: anything that leaves the machine (a push, a pull
     request, `gh issue create`; under Team ship mode the step commits on its branch and parks the
     push, while a Solo local merge runs); anything a person does with hands or eyes (performing
     a `tests/manual` checklist, a bench or board confirmation, an operator-observed look, a real
     provider's credentials); any change to a `# Safety` requirement; and a question with no
     recommended option that the Standard does not settle.
2. **Parks** at an owner-only question: the base branch stays as it was, the work so far is
   committed on the step's own branch (`wip: step <id> parked — <question>`), nothing is ticked,
   and the report ends:
   `PARKED: <question> | <options> | <what is done> | <what is left> | Decide later: <what waiting costs>`.
3. **Needs an agent**: a skill that would start an agent of its own (the reword Draft's
   independent check, a Split's verifier, the tracing sub-agent) cannot — an agent starts none.
   It stops there and reports `NEEDS AGENT: <purpose> — <the brief that agent needs>` — a brief
   that opens with the trusted-agent paragraph above (a read-only check says "change nothing"
   too); the
   coordinator starts that agent and continues this one with its result. A step agent never does
   such a check itself.
4. **A review step** ("read and mark review list …") is a judgment call. An agent that did not
   draft the list reads every entry against the Standard, marks it approve, change (writing the
   wording) or skip, and answers the list's decisions; it commits the marked list with the step's
   tick, and every mark that is not a plain approve gets a line under `## Choices made for you`.
   An entry that needs an observation is marked like any other: its checklist is performed by the
   owner at the Apply, which parks there — the whole step, since a reword batch is one record and
   one commit; the owner's answer reruns it in a new agent on its `wip:` branch. A step that
   applies what an earlier step's Choices line could still reverse rewrites that line's "To
   reverse" for the new state (after an Apply: `reword it again, or supersede it, with
   /peak-workflow:capture-requirements <TOR>`).
5. **Never answers a plan decision.** A decision under `## Decisions for the owner` is the
   coordinator's to answer (doctor Continue Mode `--all`, item 1b, in its `CONTINUE_MODE.md`); a step that finds a new one
   adds it there, unanswered, in its own commit, and says so in its report.
6. **Reports** instead of printing the orientation block: its commits, the gates it ran and their
   results, the choices it made, and one last line — `DONE`, `PARKED: …`, `NEEDS AGENT: …` or
   `FAILED: <why, with the gate's output>`. A merge conflict or a failing gate is `FAILED`: it
   repairs nothing outside its step's own work.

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
<Fresh context needed | Can run now in this session>. <Also: step <id> belongs in the same sitting.>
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

- **To run every remaining step from one session**, each in a fresh agent:

  ```text
  /peak-workflow:doctor continue --all
  ```

Under `continue --all` a step agent prints no orientation block: the coordinating session prints
the run report instead (doctor `continue --all` item 6, in `${CLAUDE_PLUGIN_ROOT}/skills/doctor/CONTINUE_MODE.md`).

When every box is ticked, say the plan is done instead, and name what is left outside it (the
hand edits, a push).
