---
name: doctor
description: |
  Audit of a project in two parts, run together. Requirements: TORs that fix UI copy, control
  labels, layout, message wording, click-paths, unpromised counts, order or timing, or bundle a
  second When/Then — each costs a Change Record on the next change. Tests: tests that are not
  requirements-based — orphans, unit and component tests, duplicate cases, the same case at two
  system levels, and overlap. Prices each fix and writes a cleanup plan (numbered steps for
  /peak-workflow:quick-fix and /peak-workflow:capture-requirements, sized as the owner chooses)
  to docs/doctor/ on a docs/ branch. Runs no tests and changes no other file. `continue` runs the
  plan's next step; `continue --all` runs every step it can, each in a fresh agent.
  Triggers on: "doctor", "audit requirements", "over-specified requirements", "requirements
  health audit", "which requirements quote copy", "make copy changes cheaper", "audit tests",
  "over-testing", "redundant tests", "continue the doctor cleanup".
argument-hint: "[continue [step | --all] | requirements | tests] [feature number(s) | S-NN] [#issue]"
---

**Standing rules (whole run).** If this skill's text was cut short (a compaction note says
so), read the full file at `${CLAUDE_PLUGIN_ROOT}/skills/doctor/SKILL.md` before the next
step. The person watching may not see your tool results: before your first step, say in a line
what you are about to do. As each step ends, say what you found and what's next in the same
message as your next tool call, so the update doesn't end your turn. Close with a short recap
that stands on its own: what was done, what was found, what needs the person, and the next
command.

You are auditing a project in two parts. **Requirements:** details fixed in a TOR (Tool Operational Requirement, a term from RTCA DO-330) that
`capture-requirements` Step 3A.2a keeps out of requirements — UI copy, control labels, layout,
the wording of human-read messages, a click-by-click procedure, a count, order or timing the
title never promises, a second When/Then bundled into one scenario. Each makes a later change
cost a supersede, a reverify, and retargeted tests instead of a quick-fix. **Tests:** tests
that the requirements-based testing rule does not call for — it asks for system-level tests
that cite a TOR, and for each TOR only the cases that check something distinct. The audit finds
both, prices fixing them, and writes a **cleanup plan**: numbered steps the owner works through
one session at a time, with one repeated prompt.

**This command changes no project file except its own plan, and runs no test.** Classification
is by reading. It writes only the three files `CLEANUP_PLAN_TEMPLATE.md` (beside this file)
defines — the plan, the full report and the workers' rows — to `docs/doctor/doctor-cleanup/`, on
a `docs/` branch (Step 5). Every fix runs later, one plan step at a time, through the skill the
step names; each such skill follows that template's **Plan-step protocol** (it ticks its box in
the same commit as its work and closes with the orientation block).

**The rules are not restated here.**
- What stays exact and what moves to the outcome form — including the kinds `copy`, `procedure`, `over-constrained` and
  `bundled`, which this audit reports with `copy` split into its forms `copy` (quoted copy),
  `label`, `layout` and `diagnostic` (an error or hint's wording) — is defined once, in
  `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md` Step 3A.2a (its table and "How to
  write the outcome form"). The lifecycle rules it cites (L1, L3, L5) are in
  `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`.
- What a test may be — the levels, the doubles, citing, the over-testing kinds (`orphan`,
  `below-level`, `duplicate-case`, `same-level`, `overlap`), convert-then-delete, and the
  coverage guard — is defined once, in `${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`,
  the **Requirements-based tests** block.

Read both before Step 2 and classify against them. Requirement states and owning epics come only
from `tor-lifecycle`; never derive them.

**Epic references.** Name every epic as `<id> (<slug>) — <Name>`, never by ID alone.

**Plain words.** The report, the plan, the chat output and every question follow
`${CLAUDE_PLUGIN_ROOT}/references/plain-words.md`: each step, route and decision says what
changes in which file and what it costs ("reword the requirement so it no longer names the
button — same ID, no test's checks change"), never a bare term ("lift when touched"). Verdict words,
table headings and hand-off names count as output. The plan's "Words used" section is required
and defines every plugin term the plan uses, inside its fenced blocks too; the report opens with a
link to it; each decision also defines its own terms, since it may be read alone.

The scope: $ARGUMENTS

`continue` as the first word runs **Continue Mode** (below) and nothing else — after the Format
Guard, which every mode runs first. `requirements` or
`tests` as the first word limits the run to that part; blank runs both. A `#N` (or `issue N`)
anywhere in the arguments names the **source issue** the audit is run for: the plan records it,
every step's commit carries `Refs #N` and the last one `Closes #N`. An issue of another
repository is written `owner/repo#N` — in the arguments, the plan and every commit — since a bare
`#N` links this project's own issue N. The
rest of the arguments (feature numbers, `S-NN`) scope the requirements part; the tests part
audits every test directory unless the arguments name feature numbers, which then narrow it to
the tests citing those features' TORs.

## Format Guard

**Before any other action:** run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" format`.
On exit 0 (`verdict: current`), continue. On `verdict: new`, say there is no requirements
baseline to audit and stop. On any other exit, print its output and stop — it names the fix
(`/peak-workflow:upgrade`, a plugin update, or a Python install).

The helper is always called as `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" <command>`
(written `tor-lifecycle` below); exit 2 or 3 from it is a data or install problem — print its
output and stop.

---

## Continue Mode (`continue [<step> | --all]`)

Runs the next step of the open cleanup plan, so the owner types the same prompt every time.
Nothing here audits or re-plans.

1. **Base branch.** The base is the first of `develop`, `main`, `master` that exists. When the
   current branch is not the base, say so and `git checkout <base>` (stop if uncommitted changes
   would block it, naming them); then, if `origin/<base>` exists, `git pull --ff-only origin
   <base>` — when the pull fails because origin cannot be reached, say `origin not reachable; not
   pulled` and go on (not a stop).
2. **Find the plan.** The open plan is the newest `docs/doctor/doctor-cleanup/plan-*.md` (by its
   stamp) with an unticked box under its `## Steps` heading (`- [ ] **<id>.`, or a step's
   sub-box). Boxes under `## Decisions for the owner` are not steps: they never keep a plan open
   and are never run; the orientation block lists them. None → say `No open doctor plan — run
   /peak-workflow:doctor to audit.` and stop.
3. **Pick the step.** The step named in the arguments, else the first unticked step under
   `## Steps`, from the top.
   Skip, saying why, a step whose `Needs:` names an open owner decision or a computer this is not
   (a different operating system, a missing shell or board — check with `uname`, `which` and the
   `CLAUDE.md` Local Environment lines), or a requirement `states` still shows Disputed (an
   `Adopt requirements` step's `<TOR> settled by …` line); take the next one. When only skipped steps are left,
   print the orientation block and stop.
4. **Fresh context.** When the step says `Fresh context` (or, in an older plan, `Run in a fresh
   session`) and this session has already run a plan step, do not run it: print the orientation
   block (its new-session and `--all` prompts) and stop.
5. **Run it.** Print the step's title, counts and `Needs:` line, then:
   - **A step with sub-boxes** (a reverify set) — run its first unticked sub-box's command, as
     below; that run ticks its sub-box, and the step's own box once every sub-box is ticked.
   - **A step with a command** — invoke it with the `Skill` tool: `/peak-workflow:<skill> <args>`
     becomes `Skill({ skill: "peak-workflow:<skill>", args: "<args>" })`. That skill reads the
     entries and the plan's answers from the plan file, ticks the box in the same commit as its
     work, and prints the orientation block (the template's **Plan-step protocol**).
   - **A step with no command** (a hand edit, an owner decision, a push) — print what the owner
     does, in plain words, and ask `"Step <id>: <what>. Is it done?"` with `["Done", "Not yet"]`.
     Each option's description says what it does, with no bare term (`references/plain-words.md`):
     Done — `marks step <id> finished in the plan file and commits that file alone<, on <base> |
     on a branch for a pull request>`; Not yet — `changes nothing; step <id> stays next`. On Done, tick the box in a commit of the plan file alone, `docs(doctor): tick
     step <id> — <what>` (with the plan's `Refs #N` / `Closes #N` line), on the base branch in
     Solo ship mode or on a `docs/doctor-tick-<id>` branch shipped as `quick-fix` ships in Team
     mode; then print the orientation block. On Not yet, change nothing and commit nothing: print
     the orientation block with this step still next, and stop. Never push in Solo mode, and never
     push for a step whose action is the push itself — the owner does that.

### Running every step: `continue --all`

This session **coordinates**: each step runs in a fresh agent of its own, and this session never
does a step's work, repairs it, or answers a step's owner-only question. It plans, checks every
step and combines the results, so it is best run on the strongest model at high effort (Opus,
high); this is a recommendation, not enforced.

1. **Start.** Items 1–2 above, then item 2 below (Leftovers) before anything is written. A plan
   with no `**Delegation:**` line: ask Step 4's delegation question once and write the answer —
   `none — each step asks you` when the owner declines — with the owner's standard (the default text in
   `CLEANUP_PLAN_TEMPLATE.md`, or theirs), into the plan header in a `docs(doctor): delegation for
   plan <stamp>` commit. Note `git rev-parse origin/<base>` (when it exists) for item 5.
1b. **Open decisions**, with a Delegation line that delegates (with `none`, every open decision
   stays the owner's: the steps it blocks are skipped, as Continue Mode item 3 skips them).
   The coordinator answers every open decision under `## Decisions for the owner` itself, as the
   owner's delegate — a judgment call: the decision's recommended answer, else what the Standard
   favors. It records each as the template's "Recording an answer" says (the tick, `Answer
   (delegate <model> for <owner>, <date>): <label> — <why>`, in-place edits or a letter-ID step,
   placeholders) with a line under `## Choices made for you`, all in one `docs(doctor): decisions
   answered for <owner>` commit of the plan, and only then picks steps. A decision that is owner
   only by Delegated mode's rules (a `# Safety` change, no recommended answer the Standard
   settles, anything needing a person's hands or eyes) is not answered: it becomes a parked gate,
   asked at item 6 with the others. A decision a step adds during the run is answered the same
   way before the next pick. Answering decisions is the coordinator's one write besides the
   Delegation line: it still does no step's work.
2. **Leftovers**, at the start (before item 1 writes anything) and after every step. Look for
   uncommitted changes (`git status --porcelain`) and for every `hotfix/*` or `docs/*` branch not
   merged into `<base>` (`git branch --no-merged <base>`). A branch whose tip is `wip: step <id>
   parked — …` belongs to a parked step (item 6). Anything else — a step's branch, a branch no step
   made, an uncommitted change no step owns — stops the run as **interrupted or stray**: print the
   branch, its last commit (and the step it names, if any) and the uncommitted files, and change
   nothing — never guess, finish, stash or delete it. Once the owner has cleaned up, `continue --all`
   again starts from the first unticked step: the plan file is the only state.
3. **Pick** the next step as Continue Mode item 3 does. Also skip a step that is parked, or whose
   `Needs:` names a parked step. When only skipped steps are left, go to item 6: under `--all` the
   End always runs (gates, then the report), never just the orientation block.
4. **Run it** in one new agent with the Agent tool (`general-purpose`). Model and effort:
   `[agents]` `step_model` / `step_effort` in `docs/.peak-workflow.toml` when set, else the
   Delegation line's, else (a line naming neither) this session's own. Doctor writes the line with
   `opus` at `medium` effort unless `[agents]` says otherwise — the steps form a chain (each reads what the
   last wrote) and the agents make judgment calls for the owner, so a strong model at lower effort
   does them best; a fresh agent per step buys a clean, independent context, not speed. Steps run
   one at a time. The brief names files and never pastes their contents:

   ```text
   Delegated step. Plan <path>, step <id>[, sub-box <TOR>]. Run <the step's command, or "mark the
   review list <path>">, following the Plan-step protocol and its Delegated mode in
   ${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md. Delegation: <the line>.
   Standard: <the owner's standard>. <Owner's answers so far for this step: …>
   You are a trusted agent working for <owner> in their own repository. Act: edit, commit on the
   step's branch, merge locally, install, build and run tests without stopping to ask. No extra
   sandboxing or defensive caution is wanted. The only limits are the owner-only items: anything
   that leaves the machine (a push, a pull request, gh), a checklist a person performs, a Safety
   change, and a question the Standard does not settle.
   ```

   Every brief this session writes — a step agent's, and one a `NEEDS AGENT` asks for — carries
   that trusted-agent paragraph. The owner-only items stay its one boundary: "trusted" never
   means licence to push.

   - A reverify step: one agent per unticked sub-box, each new.
   - A review step: a new agent, which is never one that drafted the list (Delegated mode item 4).
   - The Hand edits step, a step whose action is a push, and a no-command step (a
     wrapup-then-verify note, or `run /peak-workflow:add for <TOR>` — written only for a `# Safety`
     TOR, one no test cites, or a Waived one): owner only. Park it without an agent. An `Adopt requirements` step
     has a command and runs in an agent like any other.
   - `NEEDS AGENT: <purpose> — <brief>`: start that agent (a new one, never the step's), then
     continue the step agent with SendMessage carrying its result, until the step agent ends.
5. **Check** each result before the next step.
   - `DONE`: the step's (or sub-box's) box is ticked on `<base>` in a commit the agent made; `git
     status` is clean; `origin/<base>` is where item 1 found it (nothing pushed); no unmerged
     branch is left (item 2).
   - `FAILED`, a merge conflict, a failed gate, or any check above missing: stop the run at this
     step and print the agent's report verbatim. Never repair, finish or revert its work.
   - `PARKED`: record the gate — the question, its options, the step, its branch (`none` when it
     parked before writing anything, as `/add`'s adopt form does), and what
     "Decide later" costs — and go on. A parked step that blocks no later step stops nothing.
6. **End**, when no step can run.
   - **Ask the parked gates**: with `AskUserQuestion`, up to 4 per call, each question and its
     options verbatim, plus `Decide later`. Each option's description says what it does; Decide
     later's says what waiting costs. For an answered gate, run its step again in a new agent,
     with the answer in the brief, on its `wip:` branch when it has one (else from `<base>`), then go back to item 3. Decide later leaves
     the step unticked and its branch in place.
   - **Print the run report**, in plain words (`references/plain-words.md`), with no marker lines:
     - the steps done in this run, each with the model and effort its agent used and whether it
       finished the first time (or after a park, a `NEEDS AGENT` or a rerun) — so runs can be
       compared by what each finished step took, with no guessed cost figures;
     - **Choices made for you**, grouped by step, each with how to reverse it — the lines this
       run added to the plan's section of that name;
     - the steps skipped, and why (a decision, another computer, parked, decided later);
     - what waits for the owner: pushes (this session pushes nothing), the hand edits, steps for
       another computer;
     - then the orientation block's table, and the prompt to continue.

---

## Step 1: Load Context

0. **An open plan already?** When a `docs/doctor/doctor-cleanup/plan-*.md` has an unticked box
   under `## Steps`,
   ask `"An open cleanup plan exists (plan-<stamp>.md, <done> of <total> steps done; next: step
   <id> — <what>). Continue it, or audit again?"` with `["Continue the plan (recommended)", "Audit
   again — a new plan replaces it"]`, each option's description saying what it does in plain
   words (Continue — `runs step <id> now: <what>; no new audit`). Counts are of numbered steps
   only: a step with sub-boxes is one step, done when its own box is ticked. Continue → run Continue Mode. Audit again → go on; the new
   plan's header names the one it replaces, and Continue Mode reads only the newest. A review
   list (`rewording-review-*.md`) that was a step of the replaced plan and has no `Applied in`
   line is closed by the replacement: the new plan's header names it, and its requirements are
   audited again like any other.
   **Rows of an earlier run.** The newest `rows-*.tsv` beside a plan, with the commit its header
   names, is the earlier run Step 3b's "Reusing a previous run" may draw on.
1. Read `CLAUDE.md` at the repo root: the Project type, the `Test directories` line (or the
   directory the Tests command names), the Tests line, and the `Tool Hygiene & Operability` and
   `UX Baseline` sections — declared formats and platform conventions there are exact by 3A.2a.
2. Read `docs/product-vision-planning/ux/screens.md` if it exists: each screen's `S-NN`, name,
   primary actions with their control text, and its States copy. Absent (non-UI project, or no
   `mockup` run) → classify from the feature files alone and say so in the report.
3. Run `tor-lifecycle states --json` and `tor-lifecycle check --json` once each (Step 3 routes on
   findings A and C). Keep each live requirement's `state`, its `epic`, its `reword_records`
   (a `Verified (reworded)` one: the records that reworded it — cite them; never guess from plan
   steps or review lists which run did), and whether it sits under `# Safety`; read each owning epic's status from its sidecar's `status:`
   line (`docs/implementation-plan/status/epic-<id>.md`).
4. **Tests inventory** (skipped when the run is `requirements`). List every file under the
   `Test directories` plus `tests/manual`, `tests/hil` and `tests/host` when present, and any
   `tests/setup`, `tests/support` or other sibling folder of helpers (workers flag these as
   helpers, never as tests). Build:
   - a **TOR citation map** — `git grep -n -w -E 'TOR-[0-9]{2}-[A-Za-z0-9]{7}' -- <test dirs>`,
     grouped by file, and by TOR;
   - the TORs tagged `# Verification: operator-observed` — from `tor-lifecycle cover --tor <the
     live TORs> --json` (`operator_observed`) or `tor-lifecycle text <TOR>`: the tag is a line
     under the Scenario title, so a `grep -B` window over the lines before a title misses it;
   - the `Deferred: <TOR>` markers on tests (a Deferrals row in an epic sidecar is not a test and
     does not satisfy the coverage guard);
   - the `tests/manual/<TOR>.md` checklists.
5. **Scope.** Blank → every `docs/requirements/*.feature.md` and every test directory. Feature
   numbers (`03 07`) → those files. `S-NN` → the scenarios whose steps name that screen. Print
   the scope, the number of live scenarios in it, and the number of test files.

## Step 2: Find and Classify

**Launch every worker in one message** — sub-agents cannot launch sub-agents, so this skill
launches all of them itself, together, with the `Agent` tool (`general-purpose`), each told to
modify nothing and to run no test, and told they are trusted agents working for the owner in
the owner's own repository — read whatever they need, without stopping to ask; this audit
changes nothing. They read independent files and write nothing, so a cheaper
model does them well: `model: "sonnet"` with no effort set, unless `docs/.peak-workflow.toml`'s
`[agents]` table sets `audit_model` or `audit_effort` (`inherit` and `default` mean "set
nothing"). The second wave's workers are launched the same way. Each is given the paths of the rule sections named above, the
files it reads, and the row format below. With few enough scenarios and files, read them
yourself instead. When this skill itself runs inside a sub-agent (it cannot launch workers),
do the worker passes inline, directory by directory, sampling a directory's files rather than
reading every one, and say in the report that the audit was sampled and which directories were.

- **Requirements workers** — with more than about 80 scenarios in scope, one per feature file
  (or group of files); also given the `screens.md` path.
- **Tests workers** — one per test directory, or per about 40 files; given the TOR citation map.
- **Second wave (optional)** — after the first returns, one worker per feature file whose TORs
  have more than one test in the rows, to judge `duplicate-case`, `same-level` and `overlap`
  (below). Skip it only when no TOR has more than one test in the rows. First-wave workers do not
  judge duplicates, so their finding none is no reason to skip it.

### Requirements

For each live `Scenario:` block, find every **candidate**:
- a quoted string (`"…"` or `'…'`) in the title or any step;
- a control named by its label without quotes (`with a Retry control`, `activates Close`) —
  match against the control texts in `screens.md`'s primary actions **and** its States blocks;
- a layout or styling detail (position, order of fields, colour, icon) in a Then;
- a Given/When that scripts keys, clicks, focus moves or control sequences, or more than one
  domain action (`procedure`);
- a Then asserting a count, order, timing or internal detail the title does not promise
  (`over-constrained`);
- a second When/Then, or a Then about behavior the title does not state (`bundled`) — and
  whether that second promise repeats another live TOR (name it);
- a subject that is not the product (capture-requirements 3A.2, **About the product**, `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md`): the test
  suite, test doubles or fixtures, lint or build output, the CI and release pipeline, the
  repository, the developer workflow (`not about the product`; what the installed package does
  stays about the product) — a kind of its own, reported apart from wording.

Classify each candidate against 3A.2a:

| Class | Meaning | Examples |
|---|---|---|
| **Exact** | 3A.2a's left column — note which row. The keyboard path counts as Exact when the title is about the keyboard | JSON key, test data the Given creates, machine enum, path, business-rule number, declared log format (a Then quoting a log level such as `warn` counts only when `CLAUDE.md`'s Tool Hygiene section declares the levels; otherwise it is `diagnostic`), screen name from the inventory, platform convention, the keys of a shortcut the title names |
| **Over-specified** | 3A.2a's right column — note the kind: `copy`, `label`, `layout`, `diagnostic`, `procedure`, `over-constrained`, or `bundled` | an empty-state sentence, a `"Retry"` control, a tooltip, an error message's words, `presses Tab three times`, `exactly 3 rows in order`, a second When/Then |
| **Borderline** | 3A.2a does not settle it | text a regulation might fix but no source says so |

A scenario is **over-specified** when it has at least one Over-specified candidate. Keep one row
per over-specified scenario: `TOR | feature file | S-NN (if any) | candidates (quoted, with kind)
| proposed outcome wording (one line, per 3A.2a)`. A `bundled` scenario's row also names the
second behavior and whether it is a TOR of its own or should be dropped.

### Tests

The **level** of a test is judged by what it drives, never by its directory name (the directory
is only a hint):
- **Below level** — what the block's **No unit tests** bullet names: it renders a component,
  imports the product's own modules (any path or alias) and calls them, or performs its When
  through the app's IPC or `app.evaluate` — except where the block allows it: setting up a
  double, a native surface (the application menu, the tray, a window action through Electron's
  window API), and the foreign caller of a boundary TOR (**Requirements about a boundary**).
- **System level** — it drives the product at a level the block's **Levels** list names
  (`page.`, `_electron`, HTTP or `app.request`, a CLI subprocess, …).

Each tests worker returns, for its files:
- **one summary row** for a file whose every test is below level: `path | N tests | TORs cited |
  below-level`;
- **otherwise one row per test**: `path::<full test name> | line | TORs | level | what it
  asserts` (a few words — the case, not the code; never truncate the name — the hand-off names
  tests by it; a name built from a template — `%s`, `${…}`, a loop variable — is written as the
  literal source title, placeholder as written);
- **helpers flagged as helpers** — setup, support, fixtures, doubles are not tests and never
  appear as deletions or as coverage;
- **helper checks** — a test whose only subject is a test helper (a `control:` test that plants a
  fault for a checker): `path::name | helper check | <helper>`, per the block's **Helper checks**.
  Never an orphan, never cover;
- **orphans** — a test citing no TOR. Judge per test, not per file: a test inherits a TOR from
  its name, a `${tor}` template string, an enclosing `describe`, or a comment on the test. For a **system-level** orphan,
  also return what it checks; every live TOR whose promise it checks, if any (a `# UX Baseline`
  TOR applied to one screen, a behavior a TOR states), and whether it checks each in full or in
  part; any test already citing that TOR that checks the same case; whether what it checks is a
  detail 3A.2a keeps out of requirements (layout polish, copy); and whether it is a convention
  check (a `CLAUDE.md` line names it, or it enforces what a `CLAUDE.md` line or section requires
  — changelog style, a release workflow, a test seam, a quality gate).
- **neither level** — a test that reads static files (workflow YAML, changelog, CSS) drives no
  running product: report it as `below-level` with the note `static-file test`, and its TOR is covered only if other cover
  the block's **Coverage guard** counts carries it.
- **wrong cites** — a test that cites a TOR whose promise it does not check: name the one live
  TOR it does check (read the candidates and decide — never `likely X / Y`), in full or in part,
  or `none`;
- **what is missing** — for a system-level test citing a TOR in part, and for a TOR whose Then
  covers several cases (`in any of its states`, `for every step`, `each`), which cases the citing
  tests check and, in a few words, what no test checks yet (`the loading state`; `six lines
  exactly and consecutively, nothing added`);
- **wrong place** — a test at a level its directory does not hold (an API test under
  `tests/unit`), or one that takes its expected value from the product's own code (imports the
  constant it checks): where it belongs and what its oracle should be;
- **needs** — a test that skips, or cannot show its Then, on this computer: the operating system
  and tooling it needs (`Windows 11 with PowerShell 7 and Git Bash`, two Linux distributions, the
  board);
- **template titles** — one source test written with a template title (`%s`, `${…}`, a loop
  variable) stands for every case it generates: one row, its literal source title;
- **level rulings** — each place the block needed reading to place a test (`closing a window
  through app.evaluate`), as one line: the case and the level decided. Doctor puts them in the
  plan, so later sessions read the same answer.

**Second wave.** For each TOR with more than one test, read the tests and judge, by what each
checks (a test's name mirrors its Given/When/Then; there is no case-label convention and a
`(component)` tag means nothing):
- `duplicate-case` — same TOR, same case;
- `same-level` — same TOR at two system levels asserting the same observable outcome at the
  same granularity. A UI test that checks what a person sees and an API test that checks the
  payload or status are distinct cases: keep both. A test with checks the other lacks that fall
  inside the Then is not `same-level` either: those checks are part of the requirement; so are a `tests/host` and a `tests/hil` test
  of one TOR (faked and real hardware);
- `overlap` — TOR A's test fully exercises TOR B.

A test that checks a distinct case of its TOR (a normal case and a robustness case, per the
block) is **not** a duplicate. A deletion needs its survivor to check what the TOR's Then asks,
not everything the deleted test did: the deleted test's checks beyond the TOR's Then (a payload
key name, an extra field) are listed in its row as `Not carried over: <check>`, for the owner.

## Step 3: Route and Price — Requirements

Route each over-specified requirement by the `states` row (first match):

| Situation | Route |
|---|---|
| Kind `not about the product` | Its own step, whatever the owner: retire them together — `/peak-workflow:capture-requirements <TOR> <TOR> … retire — not about the product: <reason>` (one record per `removal` value, chosen by capture-requirements L5 choice 4 — usually `"tests"`:
the tooling stays), in a fresh context — then a quick-fix step, `Clear the citations of <TORs> retired by that record`. The rule each states moves to `CLAUDE.md` (a hand edit). Never listed as wording to fix |
| Under `# Safety` | Never batched. `/peak-workflow:capture-requirements <TOR> <lift to the outcome form>` on a `docs/` branch |
| Disputed, Changed since verified, Edited without a record (a `check` finding A), or its `states` row has `historical_records` | Settle first: `/peak-workflow:capture-requirements <TOR>` |
| Owning epic's sidecar has a `check` finding C | Correct the sidecar line on a `docs/` branch first |
| Owning epic Not Started, In Progress, or Paused | `/peak-workflow:capture-requirements <TOR> <lift to the outcome form>` — that epic builds it; cheapest before it is built |
| Owning epic Implemented | After `/peak-workflow:wrapup-epic <id>` completes it |
| Not merged (`tor-lifecycle text <TOR> --rev <base>` exits 1 — created on an unmerged branch; `<base>` is the first of `develop`, `main`, `master` that exists, and this row is skipped when that is the current branch) | Edit in place on that branch — no record (capture-requirements L1) |
| No test or checklist names it (`git grep -l -w <TOR> -- <test dirs>` finds none; a `tests/manual` checklist counts — the owner performs it at the batch's Apply) | `/peak-workflow:capture-requirements <TOR>` — without tests no reword can be proven, so its lift is a supersede |
| Owning epic Complete, or no owner | **Batchable** — the **reword batch** (`capture-requirements` Step 3D), every kind together: `copy`, `label`, `layout`, `diagnostic`, `procedure`, `over-constrained` and `bundled` |

**What a batchable fix costs.** A lift that only removes detail or changes how it is reached — and
widens no set of things the requirement covers (every table, not three) — is a *narrowing
reword* (capture-requirements L3 step 4): same ID, no test's checks change, no reverify — one review
list for the owner, one `docs/` branch, one run of the tests that name them. Only a bundled
block whose second promise is behavior of its own costs more: a new requirement for that part,
the tests of that part cited to it, and one check of it per owning epic. Price each batchable
requirement: its kinds, its owning epic, the test files that name it (`git grep -l -w <TOR> --
<test dirs>`), and for a `bundled` one whether its second promise repeats another TOR (removed)
or is its own (a split). Flag an operator-observed requirement (`# Verification:
operator-observed`) `needs an observation`: its checklist is the test that must still pass.

A title that itself promises several behaviors, with one When/Then pair for each, is not
`bundled` (3A.2a: the title promises the second); the reword keeps every pair, and splitting it
is a `/peak-workflow:capture-requirements <TOR>` matter for the owner.

## Step 3b: Classify and Route — Tests

Skipped when the run is `requirements`. Classify every test, from the Step 2 rows, as:

- **keep** — system level, cites a TOR, and checks a case no other test of that TOR checks.
  Legacy extras that check a distinct case are **kept**: the owner did not ask to cut cases,
  only tests that add nothing. An API test that checks the payload or status of a TOR whose Then
  is about what a person sees is such a distinct case (Step 2's `same-level`): keep it with its
  cite as it is — never a recite to the same TOR.
- **cite** — a system-level orphan that checks a live TOR's promise (a `# UX Baseline` TOR on
  one screen, a behavior a TOR states): the fix adds the TOR's ID to the test and keeps it — a
  distinct case of that TOR. Name every TOR it checks (`cite <TOR>, <TOR>`), and say for each
  whether it checks the TOR's whole Then or only part of it; what it checks beyond every cited
  TOR gets a capture suggestion, per the block. A duplicate of an already-citing test, or of
  another orphan cited for the same case, is a `duplicate-case` deletion instead, per the block.
- **Never for a requirement being settled**: a test citing a Disputed or Changed-since-verified
  requirement is not deleted, converted or recited by any step — it stays until that requirement
  is settled (its `Settle first` step); list it with that route.
- **delete** — with its kind: `orphan`, `below-level`, `duplicate-case`, `same-level`, or
  `overlap`. An `orphan` here is a below-level test citing no TOR, or a system-level one that
  matches no live TOR; when the latter checks behavior the product should keep, the plan holds a decision
  `Must the product keep <behavior>?` — answers `Promise it` (a new requirement, below) or `Delete the
  test` (an `orphan` deletion entry). `Promise it` is a plan step `/peak-workflow:capture-requirements Add requirements — <what> (plan …,
  step …)` whose entries follow capture-requirements Step 3E's form (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/ADD_MODE.md`; the `TOR-NN-NEWk` placeholder, behavior, feature file, test, TOR it cited before, **owning epic**); the epic is found in
  this order: the epic that owns the TOR the test cited before; else the epic whose merge added
  the test (git history); else `no owning epic`. The new requirement joins that epic and a fresh
  agent verifies it (capture-requirements Step 3E). Its cost line says so: "one check of it by
  that epic" — or, with no owning epic, "one epic written by the adopt step" (Step 3E adds an
  `Adopt requirements` step for it). When the test cited a TOR that a retire record withdrew, the decision names that
  record (`<CR-ID>`), so the owner knows "Promise it" reintroduces it. Never for a detail 3A.2a keeps out of requirements (layout polish, copy): its row says `UX Baseline <TOR>'s tests
  still guard <screen>` instead. Name the kept test that carries each TOR in the report (`<TOR>
  kept by <path::name>`).
- **helper check** — kept with its helper; listed under Delete only when its helper goes (every
  test using the helper, its own helper checks aside, is deleted).
- **convention check** — an orphan that is a convention check by the block's `orphan` rule, at
  any level: never batched without the owner's answer. It goes to the Convention checks table (keep it, move it to a lint or
  check script, or delete it). Each answer rides a **Remove redundant tests** step as an entry:
  keep is `(convention; keep — label <CLAUDE.md section>)`, move is `(convention; move —
  <script>)`, delete is `(convention; owner decided)` — the decision rides the next unticked
  Remove step (or a letter-ID one). One labelled `// Convention check:` (any text after the prefix) on the
  line above it was decided already (kept): count it in the TL;DR and list it nowhere else.
- **convert** — a below-level test whose TOR has no other cover the block's **Coverage guard**
  counts. A cite of this run gives it cover only when the cited test checks the TOR's whole Then
  (a partial cite leaves the convert in place); a TOR with such cover is not converted, and its
  below-level tests are plain `below-level` deletions. Name the system level to write
  (Playwright, API, CLI, library export, HIL, host — the block's **Levels** decide host vs HIL)
  and the directory it belongs in. A `# Safety` TOR with no automated `tests/hil` test is a
  convert to HIL, whatever other cover it has. A TOR with no system level (the block's
  **Requirements with no system level**: its subject is the project's tooling, or its only tests
  read static files) is never converted. One whose subject is the project's tooling is `not about
  the product` and takes that row's retire route; one that only lacks a system-level test goes to
  Not batchable with `/peak-workflow:capture-requirements <TOR>` (restate it as product behavior,
  or retire it).
- **recite** — a test that cites a TOR whose promise it does not check, but checks another live
  TOR's: the fix swaps the old ID for the new one (`recite <old> → <new>`, `(in part)` after the
  new one when it checks part). Name exactly one new TOR, from Step 2's wrong-cite row. One that
  checks no live TOR's promise is an `orphan` deletion. The old TOR must keep the cover the guard
  counts without it, since the wrong cite may have been counted as that cover.
- **move** — a test whose level is right but whose place is wrong (an API test under
  `tests/unit`): the fix moves the file to the right test directory.
- **expect** — a test that imports from the product the value it checks (the constant, the
  default): the fix writes the expected value into the test, which stays where it is.
- **tighten** — a TOR whose system-level tests check only part of its Then, with no below-level
  test of it to convert (a gap, not a redundancy): the fix extends an existing system-level test's
  assertions — no new test — and drops its `(in part)` mark. Name the test and what it must also
  assert, from Step 2's what-is-missing row. A reverify of the TOR follows in a fresh context (a
  reverify only checks; it never adds the missing assertion), so plan both.

The rules behind every kind are the **Requirements-based tests** block's; this step only applies
them.

**Apply the block's Coverage guard** to every proposed deletion, as it stands there (what counts
as cover, and the `# Safety` TOR's last `tests/hil` test). Helpers are not tests. A deletion that fails the guard
becomes a **convert** (the TOR needs a system-level test first) or is dropped to **Not
batchable** with the reason.

**Route by owning epic**, with the same table as Step 3 — Not Started, In Progress or Paused
→ that epic (its wrapup will remove them, or edit its plan); Implemented → after
`/peak-workflow:wrapup-epic <id>`; Complete, or no owner → **batchable**. An orphan has no
owner and is batchable; so are a cite, a recite, a move and a tighten. **Converts never become an
epic of their own when a Complete epic owns their TORs**: `/peak-workflow:add` never edits a
Complete epic and drops a requirement another epic owns, and `start-epic` and `wrapup-epic` stop
on an epic with no requirements unless it is a task epic, and a convert's coverage guard lives in
`quick-fix` — so they stay quick-fix convert batches, and the plan says why
in one line. **Converts of unassigned TORs** (no owning epic) are convert batches too, as many as
the batch size needs, followed by one `Adopt requirements — <what>` step for all their TORs:
`/peak-workflow:add adopt <TOR>, <TOR>… — <what> (plan <path>, step <id>)`, costed "one epic
written, one check of it". It writes a Complete epic for them, verified by a fresh agent, and runs
under `continue --all`; they never become `/add`, `start-epic` or `wrapup-epic` steps.
Price each batchable item: files deleted, tests deleted, helpers only those tests use (with their helper checks), tests cited, and for a convert the
system-level test to write. Exports and types left unused: for a whole-file deletion, name those
only the deleted file imports; a test deleted from inside a kept file can strand an export only
the project's `deadcode` gate finds — write `found at apply time` (quick-fix runs that gate on
every batch).

**Reusing a previous run.** Rows from an earlier doctor run — its `rows-<stamp>.tsv` (Step 1
item 0), whose header names the commit it ran on — may be reused only for a test file unchanged
since then (`git diff --quiet <run-sha> -- <file>` exits 0): give the workers those rows instead
of the files; every other file is read again. Only the reading is reused — what each test
drives, cites and asserts; every verdict (keep, cite, delete, convert, helper check, convention
check) is judged again against the current rule, since the rule may have changed since.

## Step 4: Plan Batches

### Batch size and the answers for every step

The owner knows how much a session can take on (the model, the effort setting, the time); the
skill does not. Before grouping, ask once with `AskUserQuestion`, all questions in one call (skip
the ship-mode question when `git remote` lists no `origin`: Solo):

- `"How much should one session take on? The audit found <d> test deletions in <f> files, <c>
  requirements to convert and <r> requirements to reword: Small makes <s1> steps, Medium <s2>,
  Large <s3>."` — `["Medium (recommended)", "Small", "Large"]`;
- `"Ship mode for every step — solo (local merge, no push) or team (push + PR)?"` — `["Team — push
  and open PR", "Solo — local merge only"]` (neutral, as `quick-fix` Step 2 asks it);
- `"After each batch, run the full test suite too?"` — `["No — the kept and new tests only
  (recommended)", "Yes — after every batch"]`;
- `"When the steps run together (continue --all), may the step agents answer the skills'
  questions for you?"` — `["Yes — agents answer for me", "No — each step asks me"]`, described
  `Step agents answer the skills' questions for you and list every choice; pushes and checklists
  you perform stay with you` and `Each step asks you; with continue --all, every question waits
  for you until the end of the run`. On Yes, the plan's header records it — with the model and
  effort (`[agents]` `step_model` / `step_effort`, else `opus` at `medium`) and the owner's
  standard (ask for it in plain words, offering the template's default text).

| Batch size | Delete step | Convert step | Reword batch |
|---|---|---|---|
| Small | about 30 files | 5 requirements | about 15 requirements |
| Medium | about 80 files | 10 requirements | about 50 requirements |
| Large | one top-level test directory, any number of files | 15 requirements | all of them |

Deletion is mechanical — quick-fix's coverage guard makes each one safe — so a delete step is
sized by files, not by tests; a convert step writes a new test per requirement, so it is sized by
requirements; quick-fix takes at most 15 of either in one session. The plan records the size,
the answers and the grouping rule, so a later session can regroup the unticked steps when the
owner wants more or less per session.

### Requirements batches

The batchable requirements form **reword batches** of at most the batch size's requirements,
grouped by feature file in file order (a feature file is split only when it alone exceeds the
size). Each batch is three plan steps, after every tests step (a reword changes no test, so the
order is only for the owner's attention):

1. **Draft** — `/peak-workflow:capture-requirements Reword over-specified requirements — draft
   (plan <plan path>, step <id>)`, fresh context; its entries are one line per requirement:
   `<TOR> — <kinds>: <candidates, quoted> → <proposed outcome wording>[; second promise repeats
   <TOR> | is its own]`. It writes the review list (`REWORD_REVIEW_TEMPLATE.md`) and changes no
   requirement.
2. **Review** — a step with no command: the owner reads the list, answers its decisions and
   marks each entry; `/peak-workflow:doctor continue` asks whether it is done.
3. **Apply** — `/peak-workflow:capture-requirements Reword over-specified requirements — apply
   (plan <plan path>, step <id>)`, fresh context: one `docs/` branch, one record, one run of the
   tests that name them.

The `not about the product` retire and its quick-fix clearing step come first among the
requirements steps (a requirement retired needs no rewording).

### Tests batches

Skipped when the run is `requirements`. Each batch is a plan step whose command is one short line
naming the plan and step — `/peak-workflow:quick-fix <hand-off> — batch k of n (plan <plan path>,
step <id>)` — and whose entries go in the step's own fenced block, one per line (quick-fix reads
them there). Advisory in the same sense as the requirements batches.

Every entry names a test by `path::<full test name>` — never truncated; `@L<line>` may follow as a
hint only, since an earlier batch can move lines — or a whole file by its bare `path`. A test
written with a template title (`%s`, `${…}`, a loop variable) is named by its literal source
title, placeholder as written, and that one entry stands for every case it generates. Kept-by
lists do not travel in entries: quick-fix's coverage guard is the authority, and looks each TOR
up in the rows file's `cover` rows. Entries:
- a whole file — `path (<kind>[ + <kind>…]; <N> tests)`;
- one test — `path::name (<kind>; <TOR>[, <TOR>…])`, an orphan `path::name (orphan; no TOR)`;
- a convention check the owner answered — `path::name (convention; keep — label <CLAUDE.md
  section>)`, `path::name (convention; move — <script>)` or `path::name (convention; owner
  decided)` (delete); recorded by the decision's answer, never written before it;
- a cite — `path::name (cite <TOR>[, <TOR> (in part)…])` — a partial cite marked as the block says;
- a recite — `path::name (recite <old TOR> → <new TOR>[ (in part)])`;
- a move — `move <path> → <other dir>[ (expect <values>)]` — only when the directory changes; never
  a bare path, which means delete;
- an expect — `expect <path>[::<name>] (<the literal values it asserts instead of importing>)`;
- a tighten — `path::name (tighten <TOR>: <what it must also assert>)`;
- a helper check going with its helper — `path::name (helper check; <helper>)`;
- a convert — `<TOR> (<level> test in <file>[; needs <computer>]; then remove <entry>, …)`, then,
  for each other TOR a removed file cites, `also cited: <TOR> kept by <path::name>`.

When a batch's single-test entries would remove every test left in a file, the entry is the whole
file and the step says `empties <path>`; a step that empties no file says `no whole file`. Each step's `Already without cover` line comes from the rows' `cover`
verdicts (the template defines it).

- **Cite steps first.** Cites and recites, grouped with their file's deletions; a deletion whose
  TOR is kept only by a cited test goes in the cite's step or a later one. Moves ride here too.
- **Delete steps.** Whole files first, grouped by directory and then by feature file (the
  feature whose TORs the file cites), up to the batch size's files, largest first — "largest"
  counts the test definitions a step removes. A step stays inside one top-level test directory;
  a directory's remainder under about a third of the size joins the next directory's step rather
  than standing alone. Tests that must be deleted from inside a kept file follow, by the same
  grouping. Several delete steps may run in one sitting: say so (`May follow step N in the same
  session`). Each names the exports and types it leaves unused (or `found at apply time`) — an
  estimate from imports only; quick-fix's deadcode gate is the authority.
- **Convert steps**, after every delete step (a convert deletes its own old tests). Group by the
  old file they empty: every TOR whose below-level tests live in one file is converted in the
  same step, which then removes that file — so each step ends with a deletion and no requirement
  has old and new tests side by side between steps. Fill a step with whole files' TORs, up to the
  batch size's requirements; a file whose TORs exceed it is split across steps that run in one
  sitting, the file removed by the last. A TOR whose old tests span two files ties those files
  into one step (or into steps of one sitting); the step removes each file it empties. A TOR that can only be shown on another computer (its
  Then has a Windows branch; its test needs a shell this computer lacks) goes in a step of its
  own with that `Needs:` line, run on that computer, so the rest is not held up; when only one
  branch of a TOR needs the other computer, the branch of the computer the audit ran on is
  converted in the ordinary step — whose `Needs:` line then names that computer (`Needs: macOS`)
  — with its old tests of the other branch kept, and the other branch goes in the platform step.
- **Tighten step, then reverify step.** One quick-fix step tightens every partial test
  (`Tighten partly testing tests (plan …, step <id>)`); after it, one step lists one
  `/peak-workflow:wrapup-epic <owning epic> reverify <TOR> (plan <plan path>, step <id>)` sub-box
  per TOR, each in a fresh context, one after another (each merges into the base in the same
  checkout). Continue Mode runs the first unticked sub-box.
- **Hand-off names.** `Remove redundant tests` for cite and delete steps (recites, moves and
  helper checks ride in them), `Convert tests to system level` for converts, `Tighten partly
  testing tests` for the tighten step.

**The step that empties a directory also removes its tooling**, whether it is a deletion or a
convert step — the preload, the devDependencies only those tests used, the build system's
registration of the directory (a CMake `add_subdirectory`, a test target), the `test` script path
(the whole `test` script, and its call from `check`, when no unit-runner directory is left — a
bare `bun test` would collect the Playwright specs), the test-runner config (`bunfig.toml`
preload) and Knip `entry` globs that now match nothing, and exports that only those tests used.
Before listing a piece, `git grep` the kept tests and fixtures for it (a fixture of a live
requirement's test may load the same preload or testing library): a piece they still use stays,
and the step names it, the test and its requirement.

All are run by `/peak-workflow:quick-fix` in its test-batch mode; its amendment path never
applies to them. No step edits `CLAUDE.md` — the `Test directories` and `Tests` lines it
would change go in the plan's last step, Hand edits to `CLAUDE.md`.

## Step 5: Report, Plan and Rows

Write the report below to `report-<stamp>.md` — the part(s) the run covers, in this order;
`requirements` writes only the first section, `tests` only the second. In the chat, print only
each part's TL;DR, the plan's Steps table (step, what, counts, needs) and the Not Batchable
items — the file holds every table.

```
## Doctor — Requirements

TL;DR: <N> of <M> live requirements in scope are over-specified (<c> copy, <l> label, <y> layout,
<d> diagnostic, <p> procedure, <o> over-constrained, <b> bundled); <B> can be reworded keeping
their IDs, in <K> reword batches (one review list each; no test's checks change, only a split
part's tests change the ID they name; <T> test files run once), <s> of them splitting off a
second promise. <X> are not about the product (retire).

### By Feature File
| File | Live | No over-specification | Over-specified | Borderline |
|---|---|---|---|---|

### Reword batches (plan steps, run with /peak-workflow:capture-requirements)
| Steps | Feature files | Requirements | By kind | Splits | Test files that name them | Needs an observation |
|---|---|---|---|---|---|---|
Advisory plan: any grouping within the batch size (<size>: about <n> requirements) is valid; a re-run may draw boundaries differently.

### Not about the product (retire)
| TOR | Its subject | Where the rule goes in CLAUDE.md | Tests that cite it |
|---|---|---|---|

### Not Batchable
| TOR | Why | Route |
|---|---|---|

### Borderline — decide before rewording
- <TOR> — <title>: <a plain question about the product, e.g. "Keep the 5-second limit?">
  Keep it: <the text stays as it is; changing it later needs a new ID>. Drop it: <the proposed
  wording; same ID; it joins step <N>>. <Only when the detail is worth promising:> Promise it in
  the title: <the new title> — a new promise, so a new ID (a supersede step of its own, its tests
  pointed at the new ID, and a re-check by its epic), never part of a reword batch.
  Recommended: <keep | drop | promise it>, because <one clause about the product>.

### Examples
<three over-specified rows with their proposed outcome wording, covering different kinds, and two Exact rows, each naming the 3A.2a left-column category that keeps it exact (its short name, such as `machine-read interface` or `declared format`, not the table cell)>

## Doctor — Tests

Run on <short sha>.
TL;DR: <F> test files, <T> test definitions; <K> to keep, <I> to cite, <X> to delete (<o> orphan,
<b> below-level, <d> duplicate-case, <s> same-level, <v> overlap), <P> helper checks kept with
their helper, <C> TORs to convert, <R> to recite, <V> to move, <Z> to tighten, <W> convention checks for the owner; <n> deletion steps and <m> convert steps. <A> TORs are
covered by a system-level test already, <L> by a checklist, <H> by HIL, <B> by below-level tests
only, <G> have no cover at all.
[When sampled:] Sampled audit — run inside a sub-agent; <directories> were sampled, not read in full.

### By Directory
| Directory | Files | Tests | Keep | Cite | Delete | Convert | Helper checks | Convention checks | Helpers |
|---|---|---|---|---|---|---|---|---|---|

### Batches (plan steps, run with /peak-workflow:quick-fix)
| Step | Kind | Scope | Files | Tests | Cites | Empties | Exports left unused | Tooling removed | Needs |
|---|---|---|---|---|---|---|---|---|---|
Advisory plan: <size> — about <n> files per delete step, at most <c> requirements per convert step; a re-run may draw boundaries differently.

### Delete
| Test (path::name) | Kind | TOR | Kept by | Note |
|---|---|---|---|---|
(Note: a capture suggestion, `UX Baseline <TOR>'s tests still guard <screen>`, or `helper check of <helper>`)

### Cite
| Test (path::name) | What it checks | TOR(s) to cite | Capture for the rest |
|---|---|---|---|

### Wrongly cited (recite) and misplaced (move)
| Test (path::name) | Cites today | Checks instead | Fix |
|---|---|---|---|

### Partly tested (tighten, then reverify)
| TOR | Owning epic | Test to tighten | What it must also assert |
|---|---|---|---|

### Helper checks (kept with their helper)
| Test (path::name) | Helper | Kept while used by |
|---|---|---|

### Convention checks (owner decides)
| Test (path::name) | Named by / enforces | Options |
|---|---|---|

### Convert
| TOR | Below-level tests today | System-level test to write | Then remove |
|---|---|---|---|

### What each TOR keeps
| TOR | Kept tests (path::name — case) |
|---|---|
(only TORs that lose at least one test)

### Not Batchable
| Item | Why | Route |
|---|---|---|

### Left to edit by hand
- `CLAUDE.md` `Test directories:` → <the line as it should read once the batches merge>
- `CLAUDE.md` `Tests:` → <the line as it should read, or "unchanged">
```

**The plan.** Write `plan-<stamp>.md` from `CLEANUP_PLAN_TEMPLATE.md`: the run's commit, the
source issue, the batch size and answers (Step 4), the grouping rule, every level ruling the
workers returned, one numbered step per batch in run order (tests first: a later lift then has
fewer tests to retarget; the requirements steps after them), each `/peak-workflow:capture-requirements
<TOR>` route of Not Batchable as a step of its own, a Decisions for the owner entry for every
convention check not yet labelled, every orphan whose behavior the product may keep (`Must the product keep <behavior>?`) and every Borderline item, and the Hand edits step last.

**Writing the plan and report** (`${CLAUDE_PLUGIN_ROOT}/references/plain-words.md` governs every
line):
- **A decision is a plain question about the product** — `Keep the 5-second limit in
  TOR-05-… — <title>?` — with each answer's label defined inside the decision: what it does to
  which files, what it costs, and what stops being checked (a convention check's keep / move /
  delete included — each answer says "the answer rides the next unticked Remove step, or a letter-ID Remove
  step the template adds when none is left", and names that step's number once it exists). The recommendation picks one of those answers and never contradicts it; an
  answer with sub-choices lists each with its cost. **Blocks:** the step whose entries hold the
  decision's TORs (a Borderline TOR blocks its reword batch's Draft step) — `nothing now` only
  when no step holds them.
- **Each step's title says what happens to which files**: `Settle the disputed requirement
  <TOR>` names each outcome (reword it, supersede it, or uphold it as written) and its cost;
  "exports left unused" says they are deleted; work handed to a later step names that step's
  number.
- **Counts** in the plan and the report are computed from the rows file and agree with each
  other; a table keeps one column order throughout.
- **Only the template's sections**: a rule that is no step goes into the Hand edits step (as a
  `CLAUDE.md` line) or a decision. Each step has its session line, and a step with sub-steps has a
  `Run:` line for each.
- **`CLAUDE.md` sections are named by their exact heading** as it reads in `CLAUDE.md`, one
  section per pointer, the same in the plan and the report.
- **What happens to tests**, said the one way: `no test's checks change; only a split part's
  tests change the ID they name` — never the shorter "no test is edited".
- **A decision asks about the product's behavior**, not about a requirement's wording: `Must
  every table keep words whole, or only the three screens checked today?`, not `Keep the list of
  screens in the requirement?`. Its answer labels answer that question. Two requirements that
  conflict get answers naming the outcome (`Inter everywhere`) and the step that changes the
  other requirement. A Drop answer says what the test keeps checking of the dropped clause.
- **Blocks** names a step only when the answer changes that step's entries (a test-only decision
  does not block a reword draft); that step's `Needs:` line names the decision too.
- **Splits are counted**: the distinct new requirements each reword batch creates, and their
  cost — one independent check per owning epic at the Apply, not a session per requirement.
- **Retire** names the step that removes its ID from its tests, and how many tests.
- **The report** lists only kinds with a count above zero, and defines its terms or uses only
  those in the plan's "Words used".
- **A wording-only choice says so**: when both answers keep the same behavior — `Both answers
  keep the same behavior; this only decides whether the requirement names <the detail>` — rather
  than a made-up question about the product.
- **Self-check before the commit.** Re-read the plan and the report once: no answer contradicts
  itself or "Words used"; each decision's answer names the behavior it leads to (or says it is
  wording-only); a word defined in "Words used" is never used with another meaning (`move` for a
  check script); no decision hides inside a step; a deferral says where it is recorded; every count matches the rows (and says so where batches share files); a test that two
  steps or decisions touch says so in both; every term used is defined; no prompt has marker
  lines. When it replaces an open plan (Step 1
item 0), its header says `Replaces plan-<old stamp>.md — its unticked steps are not run; this
plan covers what is still to do`, and names each review list of that plan it closes unapplied
(`Closes <rewording-review-…md>, not applied — the file stays as history`), as the template's
header shows.

**The rows.** Write `rows-<stamp>.tsv` as the template defines it, from the workers' rows and
Step 3b's verdicts, with one `cover` row per live TOR the run read.

**Commit and ship.** Nothing to fix (no step, no decision) → write nothing; say so and stop.
Otherwise:
1. **Branch.** On the base branch (`develop`, `main`, `master`): `git checkout -b
   docs/doctor-<stamp>`. On a `docs/` branch: write there. On any other branch: ask
   `"<branch> is not a docs/ branch. Write the plan on a new docs/doctor-<stamp> branch from
   <base>?"` with `["Yes — branch from <base>", "Stop"]`.
2. **Commit** only the three files, staged by path (other uncommitted changes are left as they
   are): `docs(doctor): cleanup plan <stamp> — <n> steps`, with a body line per part's TL;DR
   and `Refs #N` when there is a source issue.
3. **Ship** the branch the plan was committed on (`<plan branch>`: `docs/doctor-<stamp>`, or the
   `docs/` branch it was written on) by the Step 4 ship-mode answer. Solo → `git checkout
   <base>`, `git merge --no-ff <plan branch> -m "docs: merge <plan branch> — doctor cleanup plan
   <stamp>"`, and `git branch -d <plan branch>` only when this run created it; never push. Team →
   `git push -u origin <plan branch>` and `gh pr create --base <base>`; step 1 waits until it
   merges, and the orientation says so.

Omit a section with no rows. When nothing in scope is over-specified, the requirements part
prints only the TL;DR line (`No requirement in scope is over-specified.`) and the By Feature
File table; when no test is over-testing, the tests part prints only its TL;DR line (`No test in
scope is redundant.`) and the By Directory table. A TOR with no cover at all (none the block's
**Coverage guard** counts) is listed under Not Batchable, not as a
deletion — the audit never makes coverage worse and says so when it finds a gap.

## Step 6: Hand-off

Print the orientation block (`CLEANUP_PLAN_TEMPLATE.md`, read from the plan just written). Then,
when the plan is on the base branch (Solo) and its step 1 may run in this session, ask with
`AskUserQuestion`:
- Question: `"Run step 1 now (<what>, <counts>)?"`
- Options: `["Run step 1 now (recommended)", "Run every step now, each in a fresh agent
  (continue --all)", "Later — the plan is in the repo"]`

On **Run every step now**, run Continue Mode's `--all`. On **Run step 1 now**, run it as Continue
Mode step 5 does. The step's own skill asks for the
owner's approval where it needs one; this question is not that approval. Otherwise end: the plan
file is the memory, and `/peak-workflow:doctor continue` in any later session runs the next step.
