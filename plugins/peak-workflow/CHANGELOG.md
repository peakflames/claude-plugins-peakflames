# Changelog — peak-workflow

All notable changes to this plugin are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
Versioning follows [Semantic Versioning](https://semver.org/).

---

## [3.6.0] — UNDER DEVELOPMENT

### Added

- **Skill size report** — `test_skill_files.py` fails a `SKILL.md` over 500 lines or 40,000 characters, unless allowlisted at a size it may not exceed.
- **Standing rules block in every skill and plan** — re-read the skill after compaction, say each step's result as you go, close with a recap.
- **quick-fix answers up front** — `(answers: solo; candidate tests; no manual check)`, or the brief, settles its questions; it asks only what remains.
- **quick-fix path for a wrong test** — a test that asserts more than its requirement is corrected in a `test:` commit, with no changelog entry.
- **quick-fix repeat runs for flaky tests** — the test runs the same number of times before and after the fix, and both counts are reported.
- **`tor-lifecycle mark --confirmed-note`** — settles one numbered note of an `unconfirmed-…:` line; the others keep their text and dates.

### Changed

- **capture-requirements split by mode** — `SKILL.md` keeps guards, mode chooser and shared steps (485 lines); each mode and rule set is its own file.
- **wrapup-epic split by phase and path** — `SKILL.md` keeps guards and Phase 1 (481 lines); reverify, epic kinds, checks, report and Phases 2–5 are files.
- **quick-fix split by path** — `SKILL.md` keeps guards and the main path (382 lines); doctor test batches and the amendment path are files.
- **doctor split by mode and part** — `SKILL.md` keeps guards, the audit's frame and the report (458 lines); continue mode and each audit part are files.
- **plan-project split by path** — `SKILL.md` keeps guards and the main path (474 lines); brownfield, removal and task epics, file templates and the summary are files.
- **setup split by section and step** — `SKILL.md` keeps the questions and confirmation (467 lines); shape questions, section templates, stubs, hygiene, tooling and publishing are files.
- **autopilot split by step** — `SKILL.md` keeps the rules, the loop and Attend; readiness, confirm, launch, gates, report and the closing screen are files.
- **add split by request form** — `SKILL.md` keeps the guard and main path; the adopt, removal and task forms and the spec template are files.
- **mockup split by step** — `SKILL.md` keeps the guards and main path; wireframe rules, the UX changelog, checks and the summary are files.
- **discover split by mode** — `SKILL.md` keeps the guards, shape re-check and shipping; the greenfield and brownfield interviews with their documents are files.
- **status's dashboard layout is its own file** — `SKILL.md` keeps every step that loads and computes.
- **Walking-skeleton build rules are a shared reference** — `references/walking-skeleton.md`; `start-epic` reads it before planning a walking-skeleton epic.
- **`pause` reads progress from the plan and git** — it lists each plan step's state from the session, commits and uncommitted changes.
- **Plans re-read after compaction from `~/.claude/plans/`** — the newest plan naming the epic's branch, plus `PLAN_TEMPLATE.md`.
- **reverify settles notes one at a time** — each gets an outcome in the record's new Notes table, and a notes-only run its own commit subject.
- **reverify skips the test run for notes alone** — nothing is re-checked when only notes are in scope.

### Removed

- **The plan's "Create tasks" step** — the task tools are off on 5.5 models; plans have three opening steps, and progress is said in the chat.

### Fixed

- **`pause` reads the working-tree sidecar** — start-epic's uncommitted In Progress edit no longer reads as "Nothing to pause".
- **wrapup-epic stops off the verifier model** — a session not on Opus (or `Verifier model:`) is told to restart; every turn re-checks.
- **wrapup-epic sets no frontmatter model** — it covered only the first turn, so later turns silently fell back to the session's model.
- **Supersede tracing kept in place** — capture-requirements' tracing sub-agent rewrites the swapped successor entry's paraphrases instead of adding a duplicate.
- **capture-requirements reads the test command first** — Step 1 captures it and `**Test directories:**`, which a brownfield reword's proof needs.
- **discover's stack change rewrites all it affects** — every `CLAUDE.md` line the changed answer decides, the sign-in reminders, and setup's architecture and design notes.
- **setup asks existing projects the shape questions** — a project with a Tech Stack but no `**Product shape:**` block no longer skips them.
- **autopilot shows a look's pictures** — it reads the gate file itself; `report.json` leaves out the pictures, the CLAUDE.md change and the start-command note.
- **autopilot proves the copy for epics queued by hand** — with nothing else runnable, setup, the proof and the cost review were skipped.
- **autopilot offers to take missing screenshots again** — the offer looked for a phrase the look question no longer uses.
- **autopilot's live check opens the right build** — it waits for a run in progress, then puts the copy on the epic's branch.
- **autopilot's look setting changed mid-run** — a look the run then parks on is answered when it ends, so the epic is not left behind.
- **A task epic's Done When look always waits for a person** — `"look": "after"` answered one that was already waiting.
- **autopilot's closing screen can record answers after a parked epic** — it first puts the copy back on the integration branch.
- **A question put off no longer holds up autopilot's other work** — covered technical stops still continue, and the closing screen offers finished work first.
- **Raising autopilot's budget at the closing screen carries the run on** — it goes back to Step 0 instead of stopping there.
- **add names the epic that already built a requirement** — with the command to fix, change or retire it, instead of "no requirement matches".
- **One stopped item no longer ends an add batch** — the other epics are planned, and the summary lists it under Left out.
- **add plans a plainly worded task without a requirements baseline** — only the literal `task — …` form got past the empty-baseline stop.
- **add asks to retire a requirement before planning its removal** — a removal request with no retire record was planned as a normal epic.
- **add never empties a planned epic** — it no longer offers to move a Not Started epic's last requirement.
- **status sees epics in progress on origin** — a teammate's epic whose branch was only on origin showed as Ready to Start.
- **status orders its suggested actions** — a correction nobody approved comes before the re-check lines.
- **discover settles open blockers on a built product** — with a finished epic it started a new interview instead.
- **mockup's second run keeps earlier UX Changes rows** — it replaced the section, losing the requirements the first run listed.
- **wrapup-epic records the model per phase** — `**Verified by:**` always names it, and any mid-run change with its verdicts.
- **quick-fix takes "before" screenshots before the first edit** — when the fix is already made, from a second checkout of the base, not a stash.
- **quick-fix probes never edit a tracked test** — they live outside the repo, or in an untracked `probe-<slug>` file deleted before the gates.
- **reverify says when it pulls the base** — it checks the local tracking ref, and a rule against pushing does not stop the pull.
- **A task epic no longer hides the walking skeleton** — one planned before the product made `plan-project` choose Brownfield; its phase is now kept.
- **autopilot and start-epic never take a task epic for the walking skeleton** — autopilot told it to settle `CLAUDE.md`'s undecided values.
- **discover and status look past task epics** — one alone no longer means the product was planned or built.
- **Notes on platform checks, task and removal epics can be settled** — reverify stopped at "nothing to re-check" or "lists no requirements".
- **autopilot keeps the other notes' dates** — confirming one note on the closing screen re-dated the rest of its line.
- **add stops until the product is planned** — a first ordinary, removal or adopted epic made `plan-project` skip the walking skeleton; triage and capture-requirements say so.
- **Epics that wait for a decision say what to run** — `start-epic` refused them with the wrong advice, and `status` listed them as ready.
- **discover records a settled decision** — naming the organization's sign-in provider updates the stack and `design-notes.md`, so its requirements can be written.
- **A walking skeleton always has requirements** — with no baseline ones it takes a few of the main scenario's; before, it could not be started.
- **capture-requirements finds committed vision edits** — with no changelog it compared only uncommitted changes; now everything since the requirements last changed.
- **reverify handles exactly the requirements you name** — each is re-checked, note or not; with none named, every note of the epic is shown.
- **A task epic can be built before any code exists** — while the project has no tests, gates with nothing to run on are `N/A`, by hand and under autopilot.
- **autopilot knows a Go project with no tests yet** — with `.` as the test directory, any file counted as a test, so the base check failed.

### Documentation

- **Skills may split into files in their folder** — `SKILL.md` keeps the guards and main path; a checklist in the plugin `CLAUDE.md` says how to split.
- **Deferral gate's Fix now re-runs all the mechanical checks** — it said "the two", but the self-assessment has five.
- **`pause` description uses its own wrapup test** — every anchor PASS or CANNOT VERIFY, not "acceptance criteria".

## [3.5.0] — 2026-12-14

### Added

- **`capture-requirements` Add mode** — runs doctor plan steps that add requirements, on its own `docs/add-<stamp>` branch.
- **Convention keep and move entries** — quick-fix Remove batches label or move a convention check as the owner decided.
- **`/add` adopt form** — an already-built, tested requirement no epic owns becomes a Complete epic, verified by a fresh agent.
- **Task epics** — `/add task — <what>` plans work with no requirement of its own, verified against its `## Done When` checklist (#63).
- **Platform checks** — `/add platform check <system> — <IDs>` re-checks Complete epics' requirements on another OS, run only there (#63).
- **`tor-lifecycle checks` and `mark --checked-pass/--checked-fail`** — resolve a platform check's requirements and record results in its own `checked-TOR-…:` lines.
- **Failures left for later** — wrapup can ship a platform-check failure; its tests skip on that OS only; status lists it; wrapup offers a GitHub issue.

### Changed

- **A requirement a plan adds joins the epic that built it** — a fresh agent verifies it, then it is appended to that epic.
- **Doctor plans adopt unassigned requirements in one step** — it runs under `--all`; no `/add`, `start-epic` or `wrapup-epic` steps.
- **Autopilot runs task epics** — a platform check only on a matching OS; its merge gate wants a `checked-TOR-…:` line per requirement.

### Fixed

- **Narrowing rule refuses a widened scope** — a Then or When covering more things is a supersede, whatever the title promises.

### Documentation

- **Task epics need 3.5.0 on every computer** — an older plugin stops on a task epic with no anchors; update before running one.

## [3.4.0] — 2026-12-13

### Added

- **`doctor continue --all`** — runs every runnable plan step from one session, each in a fresh agent, checking each result before the next.
- **Delegated plan steps** — step agents answer judgment calls by the owner's standard, listing each under "Choices made for you".
- **Parked owner-only questions** — pushes, checklists, the board and Safety changes wait, and the run asks them together at its end.
- **`[agents]` settings** — `docs/.peak-workflow.toml` sets the audit workers' and step agents' model and effort; audit workers default to Sonnet.
- **Recording plan decisions** — an Answer line under the ticked decision; letter step IDs (`7a`) instead of renumbering; `TOR-NN-NEWk` placeholders.
- **Trusted step agents** — every delegated brief says the agent may act without asking; pushes, checklists, Safety changes and unsettled questions stay the owner's.
- **`continue --all` answers open plan decisions** — under a Delegation line the coordinator answers each first and records it; owner-only decisions wait for the end.
- **Interrupted or stray work stops `--all`** — leftover branches and uncommitted changes are checked before any write; a rerun resumes from the plan file.
- **Review lists marked by a fresh agent** — under delegation, a non-drafting agent marks it, recording every mark but a plain approve.

- **Doctor cleanup plan in the repo** — each run writes `plan-`, `report-` and `rows-<stamp>` under `docs/doctor/doctor-cleanup/` on a `docs/` branch. Refs #56.
- **`/doctor continue`** — runs the plan's first unticked step; the same prompt works in every session, and an open plan is offered before a re-audit.
- **Orientation after every step** — branch state, step table, the next step and whether it needs a fresh context; each prompt a bare fenced block.
- **Batch size chosen by the owner** — Small, Medium or Large sizes each step; ship mode and the full-suite answer are asked once per plan.
- **Recite, move, expect and tighten steps** — doctor fixes wrong cites, misplaced tests, imported expected values and partial tests.

- **`tor-lifecycle cover`** — lists, per TOR a batch's deletions cite, the citing tests left outside them, marked in part, HIL, deferred or checklist.
- **quick-fix runs plan steps** — reads entries and answers from the plan, ticks its box in the same commit, then prints the orientation block.
- **quick-fix recite, move, expect and tighten entries** — swap a wrong cite, move a misplaced test, write expected values in, extend a partial test's assertions.
- **Cite and complete at system level** — when a deletion would leave another requirement partly covered, the owner may add one system test instead.
- **Convert collisions and leftovers** — a convert blocked by another requirement offers amending it first; dropped unpromised cases are listed as `Not carried over`.
- **Reverify runs plan steps** — `wrapup-epic reverify … (plan …, step …)` ticks its sub-box and prints the orientation block.

- **Narrowing reword keeps the ID** — a rewording that only removes or generalises detail, its tests passing unchanged, needs no new ID or reverify.
- **`generalised_when` setting** — `[lifecycle] generalised_when` decides whether a procedure replaced by its action counts as narrowing (default) or needs a supersede.
- **Reword batch** — `capture-requirements` Step 3D drafts one review list for many over-specified requirements, then applies the approved ones in one branch and record.
- **`tor-lifecycle supersede`** — writes the successor block, appends the record's `[[changes]]` entry, swaps the tracing entry, and optionally retargets citing tests.
- **Checklist-only requirements in reword batches** — the owner performs each checklist once when the batch is applied; the requirement keeps its ID.
- **Closing a review list unapplied** — a `Closed unapplied` line, or a newer plan's `Closes … not applied`, frees its requirements for redrafting.
- **One-requirement changes as plan steps** — `capture-requirements <TOR> … (plan …, step …)` commits on its branch, ticks its box and ships.
- **Retire `removal = "tests"`** — for requirements only tests cite; a quick-fix clears the citations, and several retirements for one reason share a record.
- **Requirements must be about the product** — 3A.2's subject test keeps test, build and repository conventions out; they go to `CLAUDE.md` instead.

- **Plain words in output** — `references/plain-words.md`: owner-facing text says what changes, in which file, at what cost; every plugin term defined at first use.

### Changed

- **Convert steps grouped by the file they empty** — each ends with that deletion; platform-bound converts get their own step naming the computer they need.
- **No convert epic for Complete-owned requirements** — `/add` is planned only for unassigned ones; the plan says whether each step needs the epic machinery.
- **Copy-lift batches exclude procedure, over-constrained and bundled details** — even Borderline ones; a title promising several behaviors is not bundled.
- **Hand-off entries live in the plan** — commands are one short fenced line naming the plan and step; template titles stand for every generated case.
- **Source issue carried** — `/doctor #N` puts `Refs #N` on every step's commit and `Closes #N` on the last.
- **Testing rule: window actions** — closing, quitting, resizing, maximizing or blurring a window through Electron's own API counts as system level.
- **Testing rule: boundary requirements** — a test acting as the foreign caller a boundary refuses (IPC from a foreign window) is system-level cover.
- **Testing rule: no system level** — requirements about the project's own tooling are routed to `capture-requirements` to retire or restate, never converted.
- **Testing rule: cross-cutting cover** — per-screen tests of a UX Baseline or Tool Hygiene requirement together count; the guard protects each screen's last test.
- **Testing rule: citing** — cite with a comment above the test (above `test.each` for parametrised ones); a mention elsewhere neither covers nor joins the guard.
- **Testing rule: branch cover** — one test per platform, window or table, each checking its branch's whole Then, together cover the requirement.
- **Testing rule: host defaults** — a seam drawing another platform's chrome keeps the host's framework defaults; tests exclude them explicitly with a comment.
- **quick-fix delete batches unlimited** — several batches may run in one session; plan mode, ship mode and manual verification are not re-asked for doctor batches.
- **quick-fix cleanup order** — lint first, then dead code plus a grep of imported symbols, then comments and current-state docs naming what went.
- **quick-fix removes what only deleted tests used** — unused product functions and helper exports go, emptied files are removed, auto-fix renames are refused.
- **quick-fix tooling removal checks kept fixtures** — keeps what live tests use, then reinstalls and type-checks to declare accidentally provided types.
- **quick-fix convert hygiene** — builds before end-to-end runs, lints each new test at once, defers platform-bound branches, and re-guards other TORs in removed files.
- **quick-fix commit body shorter** — one line per deleted file naming kept test files; full test names only for single-kept requirements.
- **quick-fix reads the request once** — the hand-off is referred to as "the request above" instead of pasted at each use.
- **Doctor routes over-specified requirements to reword batches** — draft, owner review and apply steps replace per-requirement sessions; "not about the product" requirements are retired together.
- **quick-fix copy lifts reword when narrowing** — same ID and no reverify when eligible; supersedes use `tor-lifecycle supersede`.
- **`capture-requirements` dirty-tree rule** — stops only when uncommitted changes touch files it writes; stages by path.
- **Doctor decisions ask about the product** — each answer is defined with its cost; Blocks names the step it holds; a wording-only choice says so.
- **`discover` keeps test strategy out** — vision and ConOps describe the product; testing and build conventions are printed as `CLAUDE.md` hand edits.

## [3.3.0] — 2026-12-11

### Fixed

- **Skill descriptions fit claude.ai limits** — `doctor` is under 1,024 characters and `triage` has no angle brackets, so claude.ai installs without warnings.

### Documentation

- **TOR is defined** — skills, READMEs, CLAUDE.md and the feature template spell out Tool Operational Requirement (RTCA DO-330) on first use. Refs #53.
- **README on E2E-only testing** — static web and desktop projects test through the running app; raise `budgets.testRunMin` if autopilot test runs time out.

## [3.2.0] — 2026-12-09

### Removed

- **Housekeeping cleanup** — retired working documents removed from the repository: the autopilot proof-of-concept plan, handoffs and UAT notes, the autopilot root-cause analyses, the 3.0 design note and the video storyboard. Code comments no longer cite them. No behavior change.

### Fixed

- **`setup` branch protection keeps approvals and existing rules** — an approval now survives new pushes, every review thread must still be resolved, a branch with its own rules (classic or ruleset) is left as it is, and the publish question names every rule before Yes. Refs #50.

## [3.1.0] — 2026-12-09

### Added

- **`/doctor` tests audit** — a second, parallel section lists tests that over-test (orphan, below-level, duplicate-case, same-level, overlap), cites a system-level orphan to the TOR it checks, keeps legacy extras that check a distinct case, and plans deletion and convert batches for `/quick-fix`. `/doctor tests` runs it alone; still read-only.
- **Requirements-based testing rule** — one definition in `start-epic`'s plan template: every test drives the running product at a system level, cites a TOR, and checks a distinct case. A coverage guard stops any deletion that leaves a TOR without a system-level test.
- **`wrapup-epic` removes redundant tests** — new Step 1.4c deletes below-level and duplicate tests this epic added, and cites or deletes its orphans; a TOR covered only below level gets a system-level test first. Each is a `FIXED DURING WRAPUP` row.
- **`quick-fix` test batches** — runs doctor's `Remove redundant tests …` and `Convert tests to system level …` hand-offs, re-checking each item against the coverage guard.
- **Helper checks** — a test proving a test helper catches a planted fault (a `control:` test) is kept with its helper: never an orphan, never cover. Doctor, quick-fix and wrapup delete it only together with the helper.
- **Partial cites never count as cover** — a test that checks only part of a requirement's Then is cited `<TOR> (in part)`; the coverage guard ignores it, so no removal leaves that requirement with only a partial check.
- **Convention checks go to the owner** — a test that enforces a `CLAUDE.md` rule (changelog style, a release workflow, a test seam) is never removed by doctor, quick-fix or wrapup; it is listed for the owner to decide.
- **Bench only covers anything that moves or heats** — motors, valves and actuators join mains power and heaters: board runs need the mechanism uncoupled and a lamp or dummy load, and end stops are triggered on the bench, never by driving into them.
- **Hardware safeguard row covers motors** — `discover`'s What Must Never Happen table assumes a hardware safeguard for each motor, valve or actuator (a mechanical stop or a power-cutting limit switch) as well as for heat; a missing one blocks planning.
- **Safety requirements keep their board test** — no test removal (doctor, quick-fix, wrapup) may delete a `# Safety` requirement's last automated `tests/hil` test; a host-side test and a board test of one requirement are distinct cases.
- **Shorter doctor test hand-offs** — entries carry only path, kind and TOR; quick-fix's coverage guard finds the kept tests itself, so deletion batches stay about 30 files with no length cap.
- **Faked-boundary requirements** — `capture-requirements` Step 1 item 0d gives each boundary tests fake (IdP, payment, email, hardware) a TOR verified against the real thing.
- **Backup requirement for static web apps** — `capture-requirements` Step 1 item 0e writes one export-and-restore TOR when the project uses the static SPA sheet, so the skeleton's backup test has a requirement to cite.
- **`tests/host`** — embedded projects get host-side tests that drive the firmware's command interface with hardware faked.

- **Autopilot "What needs you" on the closing screen** — every look skipped, decision made for you, and thing unproven or left, one line each with the one action that clears it (`status --json` `leftForYou`). A guided pass clears looks and decisions one epic at a time; also shown on coming back.
- **`driver.mjs confirm`** — the owner's "right", "wrong" or "later" on a look, a "not proven" note or a decision, before bring-in. "Right" removes the note in autopilot's copy, so the project's status drops it; once brought in, it names `wrapup-epic <id> reverify`.

- **Autopilot decision record per merged epic** — at the merge, autopilot commits
  `session-handoffs/epic-<id>-autopilot.md`: each question and who answered, what it decided
  itself, fixes made without asking, the look, and what its checks left. It arrives with the
  fetch; the closing screen names it.
- **Design choices the requirements didn't dictate** — the final check lists each choice the
  code makes that no requirement decides (where it is, the requirement it serves), in its report
  and the `-complete.md` handoff. Autopilot puts them in the epic's record and counts them on the
  closing screen; they never stop an epic.
- **`driver.mjs record`** — writes the decision record of epics merged before records existed
  (`--epic` or `--all`) as one commit in autopilot's copy; up-to-date records are left alone,
  and it refuses while a run is going.
- **`setup` pins line endings to LF** — a missing `* text=auto eol=lf` rule is listed in the confirmation and added to `.gitattributes`, so a Windows checkout no longer fails its formatter or lint on CRLF (#41, seen on Pilot Light: 194 Biome errors).
- **Windows launch note** — on Windows the launch screen says autopilot is not yet proven there, and to send the run's report and `hooks.jsonl` to the maintainer (#41) when a run breaks.
- **`/doctor` skill** — read-only audit for requirements that fix UI copy, labels, layout, or
  message wording; routes and prices converting each, and plans copy-lift batches for
  `/quick-fix`, shared text first, merging small groups (≤ 15 requirements, ≤ 4 epics).
  Optionally hands batch 1 to `/quick-fix`.
- **Autopilot run announcer** — chat lines now say which epic of how many is starting, what
  comes next after each step, and "n of m done (%)" over the confirmed queue across relaunches;
  the ten-minute "still working" line is relayed. One spend figure: chain total of the budget.
- **Autopilot starts on a project with no tests yet** — when the declared test directories
  hold no committed file, the base test run and the sandbox probe are skipped, not failed as
  "base red"; the first epic's own checks run the tests. The launch screen says so.
- **Autopilot provisional runs** — a launch choice: the AI decides now, you confirm later. The run takes a session's recommended
  amendment or deferral, skips the owner's looks, merges an unobserved requirement as not
  verified, and lists each under "Decided for you in this provisional run". Failing tests,
  scope and Safety still stop.
- **Autopilot full run after a provisional run** — before it continues an unmerged epic, a full
  run asks the owner each correction or deferral a provisional run took for it. The same answer
  keeps what was built; any other sends the epic back to be planned or built again.
- **Autopilot honours the owner's own "Defer"** — in any run, a requirement the owner answered
  "Defer" to passes the build and merge checks as left for the later epic, and the final
  check's same question is answered from it.
- **`status` "Left for Later" panel** — one list of what earlier work knowingly left undone,
  read from the project's files, each with its one next step: unapproved corrections, looks
  nobody gave, requirements left for a later epic, tests still skipped, and notes a person
  should confirm.
- **`status` sees autopilot's copy** — a banner names epics autopilot finished that are not
  in the project yet, and questions autopilot is waiting on, with `/peak-workflow:autopilot` as
  the next step; those epics are left out of Ready to Start.
- **Corrections nobody approved are recorded as such** — an autopilot provisional amendment's
  change record names `autopilot (provisional run)` as approver, never a person. `capture-requirements <TOR>` asks the
  owner to keep or change it; `tor-lifecycle keep` writes the approval.
- **"Not proven" notes are kept in the project** — after a merge, autopilot writes each
  reviewer or final-check note into the epic's status file (`unconfirmed-…:`).
  `wrapup-epic <id> reverify` shows them to a person and records the answer.
- **Autopilot `"look": "after"`** — a project setting that lets an epic with screens go to the
  final check without stopping for the owner; its pictures are listed for review afterwards.
  A requirement a person must observe still stops.
- **Autopilot planner checks requirements for contradictions** — before planning, each epic's
  requirements are read against each other; one that cannot be met or contradicts another is
  asked as an amendment then, not mid-build. Plan lint requires the "checked" line.
- **Autopilot `report.md` catches up with the closing screen** — whether the owner was there,
  pictures and lines seen for real at the look, the verifier's words on the pictures, approved
  amendments, small fixes made without asking, and sign-ins nobody answered.
- **Autopilot clone environment** — `setup` (a command) and `copy` (git-ignored files) in
  `.claude/peak-workflow/autopilot.json` give the private clone what git does not carry; the driver
  applies them at run start and after each merge.
- **Autopilot readiness proof** — `driver.mjs prepare` makes the clone, applies `setup` and `copy`,
  and runs the project's test command there before launch; readiness lists every git-ignored path
  the clone lacks.
- **Autopilot drafts its own setup** — the skill works out `setup` and `copy` from how the project
  is built and tested, saves them through `driver.mjs configure` on the owner's confirmation, and
  never launches while the proof fails.
- **Autopilot scratch folder** — each working session gets a folder outside the clone for
  temporary files, named in its rules and as `$AUTOPILOT_SCRATCH`, writable with the sandbox on
  or off. A refused write outside the clone says where it is.
- **Autopilot reads the files `CLAUDE.md` names** — a single existing file outside the project
  that `CLAUDE.md` names in backticks (a script under `~/.claude/scripts`) can be read and run
  by sessions, never written, and is listed at launch. Hidden files and folders, credentials,
  and the rest of `~/.claude` stay closed.
- **Autopilot read-only directories** — `readOnly` in the project's `autopilot.json` names
  directories outside the clone (a dependency cache such as `~/.nuget/packages`) that sessions may
  read and never write; `driver.mjs configure --read-only` saves it and refuses broad or private paths.
- **Autopilot continues a build that was cut short** — a build stopped by STOP, a budget or the
  wall clock resumes in a new build session told what is already committed, instead of failing
  CHECK_BUILD and spending the one repair round on a part-built branch.
- **Autopilot sandbox off by default** — sessions run commands unsandboxed with open network, so
  real toolchains (MSBuild, `dotnet test`) work; the referee keeps file writes inside the clone
  and temp directories. `"sandbox": true` in the project's `autopilot.json` turns it back on.
- **Autopilot referee reads freely** — with the sandbox off, a session may read anywhere except
  credentials, Claude Code's own data and the workspace; Bash commands that visibly write outside
  the clone are refused. Saved long tool outputs are always readable.
- **Autopilot sandbox network** — with the sandbox on, sessions may use local sockets and ports
  and reach the public package registries; `network` adds a private registry. Everything else
  stays closed.
- **Autopilot sandbox probe** — `driver.mjs prepare --probe` launches one cheap session, set up
  exactly as a build, that runs the test command inside the sandbox; readiness learns whether the
  toolchain works there before an epic is spent on it.
- **Autopilot per-step settings** — `driver.mjs configure --budget <step>.<key>=<value>` saves a
  step's model, effort, time cap or dollar cap to the project's `autopilot.json`; the skill takes
  "build on opus" in plain words and names a workspace value that still wins.
- **Autopilot remembers the queue** — readiness reports `lastQueue`, the last confirmed queue minus
  finished epics; the skill asks "same queue as last time, or all eligible epics?" instead of
  proposing the full list again.
- **Autopilot proves the quality gates** — `driver.mjs prepare --gate "<command>"` (repeatable)
  runs each build or lint gate in the clone after the tests and reports it; a failing gate is a
  warning, and the tests remain the only refusal.
- **Autopilot readiness fits one screen** — the skill saves the settings a run cannot work without
  (`setup`, `readOnly`, `network`) and runs the proof and probe without asking, then shows one
  short screen; tables, caps and the scope review appear only on request.
- **Autopilot keeps a finished build** — the driver commits the referee's own record
  (`.autopilot/`) when a build leaves it uncommitted, judges the session's commit and not its own,
  and no longer asks for a reason when a test project's manifest changes.
- **Every park has a question** — a build parked for uncommitted work now gets a resume gate, and
  `driver.mjs report` writes one for an epic an earlier driver parked without any.
- **Autopilot plan lint accepts shorthand anchors** — a plan that writes the prefix once and then bare
  seven-character suffixes (`TOR-03-Vaata1w, nt9zDad`) names those requirements; it no longer parks.
- **Autopilot missing-command message** — a test or setup command the shell cannot find (exit 126
  or 127) is reported as "could not be run", with its own next step, instead of as failing tests.
- **Autopilot `--effort`** — each session passes `--effort`: `high` for haiku and sonnet, `medium` for
  opus and fable. Override per step with `budgets.<step>.effort` in `<project>/.claude/peak-workflow/autopilot.json`.
- **Autopilot driver (proof of concept)** — `scripts/autopilot/driver.mjs` runs queued epics
  unattended in a private clone: plan, build, driver checks, verify, and a merge gate that rolls
  back a bad merge.
- **Autopilot dry run** — `driver.mjs run --dry-run` prints the queue, each exact session
  command, the settings JSON and the gate policy, and invokes nothing.
- **`fake-claude.mjs` test double** — scripted stand-in for `claude` that drives the driver's
  `node:test` suite without calling a model.
- **Autopilot referee hooks** — `scripts/autopilot/hooks/` deny unattended sessions anything
  outside the private clone, pushes and remote writes, containers, background tasks, and unrecorded
  edits to existing tests; a stop hook refuses to end with work running.
- **Autopilot gate policy** — `scripts/autopilot/policy/gates.json` lists the few questions
  autopilot answers and with what; every other `AskUserQuestion` parks the epic with a gate file
  for a person.
- **Autopilot plan capture** — in a planning session `ExitPlanMode` saves the plan, lints it for
  anchors, closing steps and gate rules, and ends the session; a failed lint parks.
- **`autopilot` skill (proof of concept)** — `/peak-workflow:autopilot` checks readiness, confirms
  the queue and limits, and launches the driver detached; it never builds, never answers a gate,
  and never picks among ready epics.
- **`autopilot report`** — presents the morning report, asks the owner each parked gate's own
  question, records the answer in the gate file, and prints the fetch command for merged work.
- **Autopilot auditor** — after the driver's build checks, a read-only session audits the epic
  diff for stand-ins, weakened tests and unrun paths; a high finding in a park category parks the
  epic before verification. After a fix round it audits only the delta.
- **Autopilot morning report** — `report.md` and `report.json` list what to do next, each epic's
  outcome with evidence, referee blocks, test changes with reasons, and auditor findings.
- **Owner's look reaches the verifier** — after a decided human-check gate, the verify session is
  given the owner's recorded observation, so `wrapup-epic` records it as operator-observed
  evidence instead of parking on a question nobody can answer.
- **Human-check answers need the owner's account** — `autopilot report` asks what the owner did
  to check and what they saw, with suggested ways of looking; `driver.mjs decide` refuses a
  human-check answer without that note.
- **Autopilot repair is one session** — a failed check, a confirmed audit finding, a "Not right"
  look or a verify FAIL goes to a single builder session with the fixes as its prompt; the
  fix-round planning session is gone.
- **Owner-approved "Fix now" during verify** — when the owner answers a verifier's own question
  with Fix now, the resumed verify may repair inline and merge; the report names what it fixed.
- **An unsettled look returns to the owner** — when the verifier cannot judge an
  operator-observed requirement from the owner's note, autopilot asks the owner again with the
  verifier's reason instead of starting a repair.
- **Report TL;DR and glossary** — `report.md` opens with a plain-language TL;DR and ends with
  "Words used in this report"; `autopilot report` presents the TL;DR first and explains each term
  on first use; once merged work is in the project, the report stops listing the fetch command.
- **Autopilot readiness facts** — `driver.mjs preflight --json` adds a `launch` block (workspace,
  the new run's directory, earlier runs, open and decided gates, refusals, warnings) and per-epic
  `scopeFlags` for requirements that need network, keys, big data or long runs.
- **`driver.mjs decide` and `report`** — record a person's gate answer (only one of the gate's own
  options) and re-render the report; a gate with no options is refused.
- **Resume from a decided gate** — the next run re-enters a parked epic at the phase its gate
  names, on the branch the earlier run left, without repeating a finished session; an undecided
  gate keeps its epic out of the run.
- **Decision validity** — a decision holds while the parked branch is unchanged and still merges
  cleanly into the integration line (a trial merge); a void one is reported and the epic is
  planned again, with the old branch kept under `refs/autopilot/superseded/`.
- **`onPark` setting** — by default the first epic that parks or fails ends the run;
  `"onPark": "continue"` in the project's `.claude/peak-workflow/autopilot.json` keeps building independent
  epics.
- **`resume` gate** — budget, infra, STOP and auditor-outage parks get a gate offering "Resume
  from where it stopped" or "Start over"; the auditor still fails closed.
- **Plan-lint gate options** — "Approve this plan" builds the captured plan, recorded as approved
  by the owner; "Re-plan" plans again.
- **Sync with the project** — each run first fetches the project's integration line into the
  clone: fast-forwards when the project is ahead, builds on top when the clone is, and refuses a
  diverged project with both tips printed.
- **Scope-flag keywords** — bare `server`, `account` and `token` no longer flag a requirement;
  the flags stay advisory word matches for the readiness review.
- **Human-check artifact** — a human-check gate lists the build's manual test files and the output
  of the project's run command, or says plainly that nothing could be produced.
- **Autopilot workspace** — one long-lived `<project>.autopilot/` per project holds
  `settings.json`, the single private clone and every gate; each run gets `runs/<timestamp>/` with
  its own config, state, log and report.
- **Test-double guard** — a `claudeBin` other than `claude` in `settings.json` is refused by
  preflight and by the driver unless that run's `config.json` sets `allowTestDouble`.
- **Autopilot catches a waiting branch up before verify** — a branch behind the integration line is
  merged with it first, so the verifier checks the code as it will land and its docs refresh no
  longer conflicts with an earlier epic's.
- **Autopilot look as a yes/no form** — a human-check gate lists the requirement's own Then lines;
  the report asks one yes or no per line and records them as the look. No free-text note is needed
  for "Looks right".
- **Autopilot opens what there is to look at** — the report opens the built page or chart for the
  owner, gives its full path, and shows the build's checklist steps in the chat.
- **Autopilot second look asks only what is missing** — when the verifier wants more, the earlier
  look is kept and only lines not yet confirmed are asked.
- **Autopilot safety caps shown as sizes** — the confirm screen labels the per-step limits as caps,
  sized XS to XL with the ceiling beside each, and no longer shows turns.
- **Autopilot report ends with one next step** — after the owner's answers it names a single
  action; the fetch commands, the by-hand route and the conditions are given only when asked for.
- **Autopilot run events** — the driver writes one line per milestone (a step starting or ending,
  a check, the reviewer's result, a merge, a park) to `runs/<run>/events.jsonl`, each readable as
  one plain sentence.
- **Autopilot `driver.mjs watch`** — follows a run and prints one line per milestone, each
  referee refusal once, the result of each test run, a heartbeat, and `RUN ENDED` when it is
  over. Read-only; `--once` returns after the first line.
- **Autopilot `driver.mjs status`** — one read-only answer to where the run is and what comes
  next (`readiness`, `attend`, `decide`, `continue`, `fetch`, `nothing`), with the waiting gates,
  what merged, the spend, and what the referee refused.
- **Autopilot standing answer for technical stops** — a run's `autoContinue: <n>` lets
  `driver.mjs continue` resume an epic stopped by an infra error, a step's own cap or autopilot's
  own check, up to `n` times per epic, recorded as the owner's standing answer. Every other gate
  is still asked.
- **Autopilot stays with the run** — `/peak-workflow:autopilot` is one command and one session:
  it launches, relays each milestone in plain words, asks each question when it arises,
  relaunches the confirmed queue, and ends on a closing screen. Closing the session is safe.
- **Autopilot real-money answer at launch** — the launch popup asks once whether a check may
  spend real money on an outside service; every build, repair and verify session is told the
  answer (`realSpend`), and a session with no answer asks instead of skipping the call.
- **Autopilot says what was not proven for real** — a reviewer finding that the work never ran
  for real, and the verifier's own "not run" lines, are recorded per epic, flagged on the merge
  line, listed on the closing screen and in the report, even when nothing parks.
- **Autopilot closing screen** — lists what merged, what waits for the owner, the spend, one
  next step, and what the referee got in the way of, in plain words.

- **Autopilot pictures for the owner's look** — the build of an epic with screens must leave
  screenshots and a captioned `index.md` in `.autopilot/look/`; the look question shows them, and
  they are never committed or merged.
- **Autopilot verifier looks at the pictures** — the final check of an epic with screens opens
  each screenshot and reports what it sees; its lines appear on the closing screen.
- **Autopilot asks whether the owner will be there** — the launch popup's answer is the run's
  `attended`; when away, no session starts a step that waits for a person, and each such check is
  listed as not proven with the command to run by hand.
- **Autopilot progress line** — in a run of more than one epic the watch prints
  `Progress: N merged, N waiting for you, N still to go` after each epic ends.
- **Autopilot says how a wait for the owner ended** — the watch prints `NO LONGER NEEDS YOU`
  when a `Needs you:` command finishes or gives up, and the skill relays it.
- **Autopilot sessions use the owner's connectors, read-only** — every connector is reachable
  through ToolSearch; get, list, search and read pass, any send, change or delete is refused
  and listed as not proven for real. Same in Full and Provisional.
- **Autopilot browser tools on the app's local pages** — Playwright click, type and fill work
  on localhost with the owner's saved sign-ins; on a sign-in page elsewhere only clicks and looks.
  Opening another site and `browser_run_code` are refused. The report lists off-site pages.
- **Connectors on the launch screen** — readiness names the owner's connectors (up to five),
  those needing a sign-in under "Needs you", and a requirement no connector can read back.

### Changed

- **Rule 3A.2a gains three kinds** — `procedure` (click-paths), `over-constrained` (unpromised counts, order, timing) and `bundled` (a second When/Then). Every path that writes a TOR (capture, amendment gate, wrapup 1.4b, quick-fix) writes the outcome form; lifting one is a Supersede, never a quick-fix.
- **`/doctor` routes the new kinds to `/capture-requirements <TOR>`** — never batched; copy lifts in the same block ride along.
- **Stack sheets drop unit and component tests** — no `tests/unit`, `tests/components`, happy-dom, Testing Library or `fake-indexeddb`. Web keeps `tests/api` plus E2E; static SPA and desktop run E2E only, so autopilot test runs take longer (`budgets.testRunMin`).
- **`setup` test defaults** — `Test directories` are `tests/api tests/e2e` (web), `tests/e2e` (static SPA, desktop), `tests/host tests/hil` (embedded).
- **`quick-fix` adds no tests** — UI fixes are confirmed by before/after screenshots kept outside the repo; it runs the fast gates plus candidate tests, then offers the full suite (default no).
- **Autopilot auditor** — citing a test's TOR, or deleting a below-level test whose TOR keeps a system-level test, is not a weakening; deleting a live TOR's only system-level test of a case is a finding, and breaking the coverage guard (Safety HIL included) is high.
- **Web sheet test hooks gate on `E2E_HOOKS=1`** — the fault switch, data reset and a scheduled job's run-now route are honored only when the E2E run sets it, though E2E runs the production image. `signInE2E` joins the sheet; E2E people hold the default role.
- **`setup` marks paid Hosting and Email rows `TBD`** — `start-epic` and `plan-project` ask for the provider.
- **Faked-boundary requirements trace to `CLAUDE.md`** — the sidecar records them under `claude_md` section `Faked boundaries`, never as orphans; `tor-lifecycle` shows them as `faked boundary — <name>`.
- **Host-verified Embedded epics need no board** — `wrapup-epic` asks for the board only for requirements tested in `tests/hil`; an epic that needs one pauses before Implemented without it.
- **`setup` writes a Check row** — sheet stacks get `bun run check`, so `wrapup-epic`'s quality gates also run typecheck and deadcode.
- **Static SPA fault mode on its own server** — the fault build serves on a second port for `*.fault.spec.ts` only; ordinary E2E tests run against the normal build.
- **Desktop skeleton ships no file-dialog code** — the Save dialog channel, its double and a UI-driven export test move to a pattern for the first epic that saves or opens a file.
- **Autopilot closing screen lists redundant removals and cites** — tests wrapup removed under the testing rule, and tests it cited to a requirement, get their own lines instead of "now check less".
- **Wrapup handoff lists "Seen but not fixed"** — defects left as is, or not this epic's, are kept in the handoff as well as the report.
- **Locate-test greps run under zsh and strict `sh`** — repeated `--exclude-dir` flags replace brace expansion; the added-test and TODO checks skip an empty file list.

- **Autopilot trusts the final check** — its own recommendation (Fix now, Leave as is, Stop) is taken with no count or size limit, and any file it changes merges. Each is listed with what it was asked and any test it made check less. Replaces the small-fix limits, `smallFixes` and `--allow-fix`.
- **A thin independent review is a line in the report** — it no longer runs the review again or asks "Verify as built"; the report says how little it read, and the final check goes on.
- **Autopilot build scope: `CLAUDE.md` and lockfiles** — any epic may change `CLAUDE.md` or a lockfile. A `CLAUDE.md` change is listed under "What needs you" to read, never a stop. Builders are told up front what autopilot checks; a provisional amendment's record is not re-checked.

- **Autopilot's reviewer reports less noise** — it no longer reports what the build's handoff already discloses and the spec allows, and a low finding stays in the epic's report instead of the "Not proven for real" list and the project's status file.

- **Autopilot's final check reuses the build's slow suite run** — build and repair run an end-to-end suite through a recorder; when the code is unchanged, verify reads that output instead of running the suite again (10–20 min an epic on Pilot Light).

- **Autopilot build and repair briefs** tell sessions to change test files only with Edit or Write, never through a script; repair briefs also carry the reason-line rule for existing tests.

- **The base-red stop names the failing tests** — the report's "Do this next" and `status` quote the failing test lines from the run, so the owner sees what to fix without opening the log.
- **The look opens its pictures in the picture viewer** — autopilot opens all of a look's screenshots in one Preview window (or the system viewer), every time; sending them into the chat is now an extra, for another device.
- **Values still to decide park nothing** (#41) — a `TBD` or a "Not decided yet" line in `CLAUDE.md` no longer parks every epic. The walking skeleton runs and settles them, in any section; other epics run meanwhile. Choices that cost money are still asked.
- **"Not proven for real" in build and repair handoffs** — what a session did not check against the real thing is listed under that heading too, with what it was checked against; "CANNOT VERIFY" stays. The verifier carries such items into its report.
- **The launch question names the limits** — it says the run stops at the run budget or the end time, whichever comes first, so the popup no longer hides them.
- **A step's settings changed mid-run reach the next step** — model, effort and caps are read again before each step and the change is logged; mode, the money answer and the run budget never change mid-run. Each step's log line and `step.json` name its model and effort.
- **Autopilot catches a thin independent review** — the reviewer reports what it read per
  requirement, and the driver counts the changed files it opened.
- **Autopilot "prototype" is now "Provisional"** — the launch option, report heading and
  project records say provisional. Runs and change records written as "prototype" still read
  as provisional; stored field names are unchanged.
- **Autopilot does it for the owner** — the skill no longer hands over terminal commands: it
  offers to bring finished work into the project (fast-forward, nothing pushed) or to combine a
  diverged project, runs it on a yes, and says what happened. It then removes its temporary
  `autopilot/<integration>` branch and offers to commit the project's `autopilot.json`.
- **Autopilot default run budget is $250** (was $80), counted over the whole chain of runs; a
  project sets its own with `configure --run-budget`, which also raises a chain in progress.
- **Autopilot watch is quieter** — a first refusal and `TESTS passed|failed` are printed only
  with `watch --verbose`, so an attending session is not woken for routine lines.
- **Autopilot step wording** — a resumed step reads "Picking … back up where it stopped", and a
  step that parked reads "stopped to ask you something" instead of "finished".
- **Autopilot requirement questions** — the skill explains in plain words what the requirement
  is for and what "Amend" does before asking; a four-option gate stays in the popup.
- **Autopilot launch question** — carries the standing answer ("I'll continue a technical stop
  automatically, up to 2 times per epic"); an attended run has no end time unless the owner
  gives one, and the run budget is the ceiling.
- **Autopilot `report` and `stop`** — now shortcuts into the same loop; the skill no longer ends
  with a `tail -f` line or a command to run next.
- **A defect the final check sees is asked, not just noted** — small ones are fixed on the
  standing answer; past the count a full run asks the owner, a provisional run leaves it and
  lists it under "Decided for you". Left defects get their own report list.
- **Every independent review is told which files to open** — the changed code files are listed
  by name at the end of its prompt, with the minimum it should open.
- **Outcome-level requirements** — `capture-requirements` Step 3A.2a keeps UI copy, control
  labels, and layout out of TORs; they live in `ux/screens.md`, wireframes, and tests, so a copy
  change is a quick-fix with no Change Record.
- **Baseline examples rewritten** — UX and exit-code example TORs assert what text tells the user,
  not its exact words; a new quality check flags quoted copy.
- **Copy-quoting requirements** — a copy-only change to one recommends Supersede to the outcome
  form, so later copy changes need no new ID.
- **Self-check pulls both ways** — the Step 4 trace table defines Ambiguous as differing user
  outcomes, not wording, and adds an Over-specified column; gaps are tightened at the outcome level.
- **Exact copy enforced in tests** — `start-epic` loads each screen's `ux/screens.md` States
  block; the plan template and `wrapup-epic` accept an outcome-form UI Then only when the test
  asserts the exact copy.
- **Platform conventions stay exact** — standard menu roles, accelerators, and native dialogs
  declared in `CLAUDE.md` may be named in TORs.
- **Copy lift** — quick-fix's amendment path lifts every requirement quoting changed UI text in
  one Change Record, reverifying once per owning epic; triage routes it TRIVIAL, not HEAVY. A large
  rename runs the lift first, then a plain copy fix.
- **Observed requirements in a lift** — an operator-observed successor is checked by its owner,
  or recorded as not observed (Left for Later), never Verification failed.
- **Lift retargets everything** — docs and `tests/manual/` citations move to the successor,
  including checklist file names.
- **Split renames** — a copy lift over 15 requirements, or too big with its copy change, prints
  lift commands then a rename sized on its own; a no-code lift commits as `docs:`.
- **Copy reconciled on lift** — a lift corrects `ux/screens.md` and wireframe copy that differs
  from the app and tests, and adds missing alert titles.
- **Hand to quick-fix** — capture-requirements offers it for a copy-only change to a
  Complete-owned requirement, and removes its own empty `docs/` branch.
- **Exact-copy rule scoped to changed assertions** — wrapup and quick-fix reverify count a
  paraphrasing assertion as a gap only when the work under review added or changed it; ID-only
  retargets do not count.
- **More exact categories** — screen names, display formats, enum labels, and typed command names
  stay exact; borrowed text, undeclared log lines, and grammar checks use the outcome form.
- **Brownfield outcome checks** — new outcome-form text must exist in `ux/screens.md`; predating
  copy-quoting TORs in edited files are listed as candidates.
- **`mockup` ConOps steps** — name the screen and action, not control text.
- **`quick-fix` and `triage`** — a copy or layout change no TOR quotes is TRIVIAL; the fix updates
  `ux/screens.md` and the wireframe with the code.
- **`quick-fix` copy check** — greps requirements and ConOps for the old text, and takes the
  amendment path when new copy no longer says what a requirement's Then asserts.
- **`triage` routing** — tests and screens.md updates no longer count as extra layers; a new rule
  adding a state or field is HEAVY, and an unclear rule gets one question.

### Fixed

- **Wrapup fails a requirement covered only below level** — whoever wrote those tests; Step 1.4b replaces them with a system-level test automatically. A below-level test beside a system-level one is removed or noted, never a FAIL.
- **Overlap removals survive the re-check** — before deleting B's own test because A's test covers it, wrapup and quick-fix cite B in A's test, so B keeps a citing test.
- **`quick-fix` test batches run cleanly** — a cite in the same batch counts as cover, the board is checked before any file changes, and a convert batch commits its new tests.
- **Web sheet E2E sign-in works without public sign-up** — password sign-up stays open under `E2E_HOOKS=1`, so `signInE2E` runs when email delivery is dropped or Google is organization-only.
- **Static SPA backup requirement is always derived** — capture-requirements' derivation, brownfield path, checklist and tracing all reach Step 1 item 0e, so it is never an orphan.
- **A test kept for one platform is listed as checking less** — a final-check fix that puts checks behind a platform, OS or CI condition (or `skipIf`/`runIf`) is listed as "checks only on some platforms". Seen live: a focus check kept for Windows only.
- **A passed final check is never stranded unmerged** (H1) — the referee allows wrapup's guarded Solo pull, which cannot run in autopilot's copy, and names the exact merge command when it refuses. A verified epic left unmerged is merged by the driver and checked; only a conflict parks.
- **A refused merge says why** (H2) — the park reason, log and lab metrics name each failing check and what the merge gate saw, e.g. "verdict: the final check changed a requirement file outside an approved amendment".
- **The launch and relaunch say where the run budget comes from** (H5) — `budgetFrom` names the source; a budget from the project's `autopilot.json` the owner never confirmed is asked about once, also on a relaunch, where a new total replaces the chain's.

- **The skipped-test check reads every common runner** — node, Bun, Jest, Vitest, pytest and mocha summaries are read (Bun's was missed, so the check was off on Bun projects). An unreadable count is said in the log, the report and `status`.
- **Worktrees sessions make are removed** — at each step's end and at run start, with a delete that handles Windows' long paths; sessions add them detached.
- **Three Windows gaps closed** — the report's two `git` calls open no console window; the referee's same-epic scratch check ignores case, as its other path checks do; the review-coverage count reads Git Bash paths (`/c/…`).
- **The run budget is per launch, and the screens say so** — the confirm screen shows what earlier runs spent on the same epics, and a remainder is never saved as the project's budget.
- **A requirement autopilot's look skipped names its pictures** — the status-file note gives the page of pictures, and reverify sends it.
- **A cut-off repair is resumed, not skipped** — a repair stopped by STOP, a budget, the referee or a driver restart re-enters the repair on "Resume", with its brief and round, instead of passing the build check and dropping the owner's fixes.
- **A continued session is told the truth about its branch** — the continue lead mentions a `wip(autopilot)` commit only when the branch has one.
- **A rejected catch-up is not pinned as parked work** — its commits stay under `refs/autopilot/rejected/` only; `parked/` holds a final check's work.
- **Shared files no longer clash** — `CHANGELOG.md` and `docs/design-notes.md` merge keeping both epics' entries, so two epics built side by side no longer need a catch-up for them.
- **A catch-up is judged against the same merge it made** — the check builds git's merge in the session's order (branch first), so union-merged files no longer differ in line order and a correct catch-up is kept.
- **Overlapping epics wait instead of clashing** — an epic whose plan names code a parked epic's branch changed is held after its plan and built once that epic merges; BLOCKED, naming the files, if the run ends first.
- **A retried catch-up is told why the last was undone** — the rejection reason is in its prompt, so it does not repeat the same change.
- **"Away" is asked again on a stale relaunch** — a relaunch more than an hour after the last run ended asks whether the owner is there, instead of carrying the old answer.
- **An answer's record says when no session ran** — an epic that stopped before any session used the answer no longer claims a session was told it.
- **A parked final check's work is kept** — before any undo the driver pins what a session left, committed or not, under `refs/autopilot/parked/`; nothing a session wrote is reset or cleaned away first.
- **A parked final check's work comes back, and is judged** — the next final check finds it on the branch, and the merge gate judges it as that check's own; a check that ended without merging no longer leaves unjudged code as the next check's base.
- **The resume message says what happened to the work** — which commits were put back, or where the work is kept and why, instead of "may have been put back".
- **Every owner note has a reader** — notes from any gate reach every later plan, build, repair, catch-up and final-check session, oldest first, with "a later note replaces an earlier one"; `decide` says who reads it, and `status` lists notes nobody has read.
- **The final check is told the rule it is judged by** — changes outside `docs/` need a recorded answer or allowance, and a note is not permission; a refused merge is explained to the next final check.
- **Files nobody allowed are the owner's question** — "Allow these files and check the merge again", "Run the final check again without them" or "Start over"; never re-run on the standing answer.
- **Setup and the look's run command skip a dirty clone** — they no longer reset a session's uncommitted work.
- **Test-change records no longer clash** — autopilot's clone keeps both epics' lines of `.autopilot/test-changes.jsonl`, so that file alone never parks an epic.
- **One page per look** — all of a look's pictures, captions and the question are on one HTML page, opened instead of each picture file.
- **An answered question is used in the same run** — a parked epic goes on after the epic being worked on, and the epics that depend on it wait for it instead of being blocked.
- **The standing answer applies while the run goes on** — a technical stop it covers is continued in the same run, with the same count per epic.
- **`status` no longer offers an epic held by a parked dependency** — `ready` names only epics whose dependencies are complete or ready themselves.
- **The look opens on Windows from Git Bash** — the skill opens pages with PowerShell's `Start-Process`; `cmd.exe /c` opened only a bare prompt.
- **Grouped verifier lists are kept** — bold group titles inside a "What the pictures show", "Seen but not fixed" or "Not proven for real" section no longer end it.
- **A flaky test no longer undoes a merge** — a failed test command on the merged result runs once more first; one that then passes merges and is listed in the report.
- **The look page says what an epic was built without** — parked epics not merged yet are named, so missing screens are explained.
- **Plans carry no commit signature** — the session that commits signs with its own model.
- **The launch screen shows each step's model** — with its effort, on one line.
- **"Fix on this branch" allows its fix** — a final check's fix of a failure that was there before now merges on that answer, also after a second question, a catch-up or a technical stop; a provisional run's own answer is held to the guards on tests and requirements.
- **The look no longer says no pictures could be made** — with pictures but no `**Run:**` command, the question now says the pictures are ready.
- **Autopilot plans skip the GitHub announce** — `start-epic`'s plan template writes `GitHub announce: SKIP — autopilot run`, so builds no longer try a `gh` call the referee refuses.
- **The final check does not re-ask what the owner's look accepted** — something the owner's recorded words already accept is listed under "Seen but not fixed", not asked; anything new is still asked.
- **An owner-approved deferral no longer parks the build** — the deferral check reads only the TOR ID column of the Deferrals table, so a successor's requirement named in a row's "Why" is not counted as a second deferral.

- **Autopilot runs removal epics** — an epic with `retires: CR-…` and no requirement of its own is eligible; the build check and the merge gate fail while any test or source still cites a retired requirement.
- **A brownfield change of stack has its own walking skeleton** — `plan-project` marks it `**Walking skeleton:** yes`, and autopilot lets that epic write the new stack into `CLAUDE.md`; other epics' specs no longer ask for `CLAUDE.md` edits.
- **A build still failing a check that re-running cannot cure is asked, not continued** — after its repair, a failure other than the tests alone (test integrity, scope, traceability) goes to the owner; their "Resume" runs one more repair, briefed with the failing checks.
- **The look's run command can be updated** — `driver.mjs configure --human-check "<command>"` (or `<epic>=<command>`) sets it, and the autopilot skill offers it when a look's app did not start.
- **A flaky readiness gate names the test that failed** — the first try's failing tests are kept (`first.failing`), now including Bun's and Playwright's output, and the launch screen names them.
- **A live look is visible outside the gate file** — `status` (`waiting`) and `report.json` list the requirements a person must see for real, so an attending session no longer treats the look as pictures-only.
- **A look's run output that failed to start is flagged** — the gate notes that the run command did not start cleanly and how to set it (`configure --human-check`), instead of offering its error as evidence.
- **No console-window flood on Windows** (#41) — sessions are no longer started detached there: a detached process has no console, so every command it ran opened a window of its own (hundreds in one test run). Every spawn also hides its window.
- **A session is really stopped on Windows** — a timed-out, over-budget or leftover session is stopped with its whole process tree (`taskkill /T`); the process-group kill used elsewhere did nothing there.
- **Project commands run by `sh` on Windows** — the tests, build and `setup` ran under `cmd.exe`; they now run in Git Bash, as on macOS, so `;`, `>&2` and `$VAR` work and a missing command reads as "could not run".
- **The referee reads Git Bash paths on Windows** (#41) — `/c/…` is judged as `C:\…` and `/tmp/…` as the temp folder (a write to `/tmp` was refused), and a drive path in a command, `C:/…/.ssh` included, is checked like any other.
- **Short and long Windows paths match** (#41 B8) — `C:\Users\TODDSC~1` and `C:\Users\Todd Schavey` are one folder: path checks use the native real path, so a project or temp folder under a user name with a space is recognised.
- **Leftover processes are found on Windows** — `ps -o` and `lsof` do not exist there; a process whose program or command line names the clone is stopped. One started by a relative path only is not seen.
- **`CLAUDE.md` file names on Windows** — a quoted path, a backtick span that is one path (spaces allowed) and a Git Bash path (`/c/…`) are recognised.
- **Plugin files stay LF on Windows** — `.gitattributes` pins LF for peak-workflow and its tests, so a checkout with `core.autocrlf=true` (Git for Windows' default) reads skill text and fixtures as macOS does.
- **`tor-lifecycle` reads a CRLF blob like the file** — text read from git history gets the same newlines as the working file.
- **The test suites run on Windows** (#41 B8) — driver 381 tests, lab 10, helper 277; the wrapper's shell-script interpreters are skipped there. A Windows-only test covers stray processes by command line.
- **A stash a session leaves is kept, never hidden** (#46) — it moves to `refs/autopilot/leftover/` and the report names it; sessions may not `git stash drop` or `clear`. Work left uncommitted off the epic branch at a park is set aside, not left on the integration line.
- **A session cannot fake the owner's answer** — any change a session makes to its epic's gate files, beyond the referee's own writes, is put back (new files go to `gates/.tampered/`), the step is undone, and the epic parks as the owner's question.
- **The credential check ignores case on macOS and Windows** — `~/.SSH/id_rsa` and `~/.CLAUDE` are refused like their lower-case names.
- **A Complete epic's stop no longer counts** (#46) — a gate of an epic later finished by hand is left out of `status`, never decided by `continue` (listed as `retired`), and cleared at the next run start; no new question is written for it.
- **A test that already fails on the base gets a question autopilot can carry out** (#46) — the final check proves it on the base and asks "Accept as pre-existing", "Fix on this branch" or Stop. A full run parks; a provisional run takes the recommendation and lists it.
- **A run stopped at its budget relaunches after a raise** — once `configure --run-budget` leaves money, `status` offers the relaunch with what is left; before, a budget stop blocked it for good.
- **A stop during planning asks nothing** — a STOP before anything was built puts the epic back in the queue with no question; it is planned from the start next time.
- **"Stopped N times" counts every technical stop** — the at-limit question counts the stops the owner answered too and says who answered each; the limit is unchanged.
- **A variable may hold a scratch file** — `out="$AUTOPILOT_SCRATCH/a.txt"` is no longer refused; its uses are judged as that path. A copy of the folder is still refused.
- **The format-guard refusal is one line** — with no Python 3.11, readiness says so once, with where to get Python, instead of the whole multi-line install hint.
- **A connector question no answer could change** (#43) — a session no longer asks the owner
  for a connector it cannot use; it lists the check under "Not proven for real" instead of
  relaunching.
- **Real money is asked before the launch check spends it** — the question moves before `prepare`; with "never spend", checks that need the copied keys are not tried at launch.
- **Autopilot's own settings file no longer warns** — an untracked `.claude/peak-workflow/autopilot.json` is not counted as an uncommitted change.
- **`decide` and `continue` work without `git config user.name`** — the newest commit by a person names the owner, never an autopilot name; with none, the skill asks once and passes `--by`.
- **Preflight follows `"look": "after"` and provisional runs** — an epic with only screens is listed for afterwards, not "parks for a human look"; one a person must observe still parks.
- **A stopped session's cost is counted** — a session stopped or crashed before reporting its cost is booked at an estimate priced from its messages' tokens, not $0.00; the log and report say "estimated" and name any model with no known price.
- **The test-weakening guard sees more weakenings** — a fix made on the standing answer is no longer merged unasked when it relaxes or fakes a check, puts one where it never runs, skips or deletes a test, or rewrites a fixture a test compares with; Go, Swift and Rust checks count.
- **An epic is never started over without asking** — a branch that no longer fits is brought
  up to date by a short session on the standing answer, a changed branch is checked again, and
  a gone one is asked (a provisional run starts it over and lists it).
- **A failed merge check keeps the final check's work** — every failure now asks; "Resume"
  re-checks the merge without a new final check where that suffices, and epics an earlier
  driver parked unasked are recovered (#35).
- **Autopilot: a put-off question no longer hides ready work** — `status` lists `ready` epics even
  while a question waits, and after "Not now" the skill offers them instead of ending.
- **A person's "Real — fix before verify" after the one repair is spent runs one more repair** —
  before, it failed the epic. Autopilot's own retries and standing answers keep the one-repair limit;
  each further repair takes a person's answer.
- **A build is told who approved an amendment a prototype run took** — its rules now say the change
  record must read `approved_by = "autopilot (prototype run)"`, never a person's name. Before, only the
  planner knew, and the build spent the one repair round on it.
- **Autopilot's referee no longer cuts a command inside single quotes** — a `;` in a `sed` script or a
  `|` in a pattern made a fake command of half the script, so a quoted import path or a tool's name
  was refused. Text in double quotes and everything outside quotes is still read.
- **A file in the scratch folder may be passed as a one-command prefix** — `CONTROL="$AUTOPILOT_SCRATCH/control.json" node a.js`
  is allowed; a copy into a name that lasts (`S=…`), the bare folder and any `..` stay refused.
- **A session may remove its own scratch worktree with `--force`** — `git worktree remove --force`
  on a worktree inside its scratch folder is allowed; every other forced git command stays denied.
- **The small-fix guard also catches a skipped or loosened test** — a verify-session fix that
  skips a test, leaves only one running, or swaps a precise check for one that passes for nearly
  any value now parks for a person, as removing checks already did.
- **A resumed session may use its earlier step's scratch folder** — after a usage-limit wait
  the session kept writing to the first step's folder and was refused. Earlier steps' scratch
  folders of the same epic are now open to it; everything else of theirs stays closed.
- **A defect the verifier saw and left now reaches the report** — the verifier lists it under
  "Seen but not fixed"; the run report shows it as "Verifier saw this wrong and left it" and the
  project's status notes carry it. Before, an epic could merge with a known defect unannounced.
- **Autopilot's referee no longer reads a quoted heredoc's text as commands** — a Python or
  `cat` script body behind `<<'EOF'` is skipped; before, a word like `kind` in a doc was refused
  as a container tool and a test import as a path in the workspace. Bodies run by a shell stay read.
- **Autopilot waits out the owner's usage limit** — a session stopped by the 5-hour limit is
  resumed after the reset, with no question and no "infra error". A weekly limit, or one
  that resets after the end time, stops the run and says when it resets.
- **A cut-off build is continued, not judged finished** — a build stopped by an API error
  re-enters as a build session; before, its half-done branch went straight to the checks.
- **A branch behind `develop` is brought up to date before its build** — a continued build or
  repair works on the other epics' merged code; a branch that no longer merges cleanly parks
  before any session is spent, not after the build and review.
- **"Should still confirm" notes keep their sub-points** — a final-check point and its nested
  points are one note, filed under the requirement it opens with; before, each line was saved
  as a separate fragment.
- **The scratch-folder rule refuses only real copies** — a session may print
  `$AUTOPILOT_SCRATCH`, pass it in an option or use it in quoted code; only assigning it to a
  variable is refused. On Pilot Light, 11 of 18 refusals were of the harmless kind.
- **One budget figure across chained runs** — the report and run log say what this run spent
  and what the chain spent of its budget, matching `status`.
- **`CLAUDE.md` guard no longer misses list items** — a changed line starting with `- ` passed
  the scope check unseen.
- **Python check finds a newer Python behind an old one** — `tor-lifecycle` now tries
  `python3` in every PATH folder and in the usual install folders, so macOS's own Python 3.9
  no longer hides a Homebrew Python and stops every skill and autopilot's launch check.
- **A resumed epic starts on its own branch** — the driver checks the epic's branch out before every session, so resumed work is committed there.
- **Files a session left in autopilot's clone no longer block a run** — uncommitted and untracked files are set aside under `refs/autopilot/leftover/` at launch and before each epic. Nothing is deleted; the log and the report say how many.
- **`tor-lifecycle` on a backslash path** — the launcher finds `tor_lifecycle.py` when Windows passes its own path with backslashes.
- **Autopilot preflight and `**Not decided yet:** none`** — a line that names nothing (none, n/a, a dash, empty, or `none — ` and a reason) no longer parks every epic; a line that lists a layer still does.
- **Autopilot no longer hands the owner technical work** — the report, gate text and skill offer no "by hand" command, no other skill to run and no git line; autopilot brings merged work in itself. What it cannot repair yet is said plainly: it needs someone who maintains the code.
- **Autopilot decides technical stops itself** — the standing answer now also covers a failed plan check, a final check needing a repair or re-run, its own product fix, and reviewer findings (not "paid service never called"). One count per epic; past it the owner is asked "Try again" or "Leave it for now".
- **Autopilot keeps building while the owner is away** — with "I'll be away" at launch, an epic
  that needs the owner is set aside and the epics that do not depend on it are still built. With
  the owner there, the run stops at the first one. An `onPark` in the project file wins.
- **Autopilot keeps the confirmed run config** — a run `config.json` that cannot be read stops
  the launch with the reason instead of running on defaults and saving them over it. The launch
  passes `--project`, the log states the run's real queue and limits, and a relaunch keeps the
  owner's order.
- **Autopilot keeps an approved amendment across a rebuild** — when an epic is started over, the
  owner's approval to amend a requirement is handed to the new plan and build sessions; the same
  contradiction is no longer asked again.
- **Autopilot final check has its own fix round** — a repair spent on the build's checks no
  longer leaves a failed final check with none. A final check that still fails after its repair
  parks with "repair it once more?" instead of FAILED with nothing to answer.
- **Autopilot auditor follows the sandbox setting** — the auditor was sandboxed even with the
  sandbox off, so on a machine with no sandbox (Windows) every audit failed in seconds and the
  run ended. It still has read-only tools and no web access.
- **Autopilot tells tests from code by name** — where a listed test directory also holds
  production code (`src/` with tests beside it), only test-named files need a recorded reason;
  production files no longer fail the build check or spend the repair round. The build check
  now refuses an empty reason.
- **Autopilot sessions get every instruction file** — `claude` keeps only the last appended
  prompt file, so the owner's recorded look and earlier answers never reached a session that
  also got rules. Several files now go in as one.
- **Autopilot verifier may not ask for a check the owner already did** — the referee refuses
  the first such question and points the verifier at the owner's recorded observation; asked
  again, it goes to the owner. A redo question an earlier driver let through becomes "run the
  final check again".
- **Autopilot look: seen for real** — a look gate names (`live`) the requirements that must be
  seen on the running build; the skill offers to start it, "Not now" waits, and a yes given
  from pictures alone is refused.
- **Autopilot keeps a look across a repair that changes no screen** — the owner is not sent
  back to the same screens; the verifier is told which files changed since.
- **Autopilot asks the launch questions it skipped** — a relaunch names (`relaunch.ask`) whether
  the owner was never asked if they are at the computer or about real money; the skill asks
  once and every later relaunch carries the answer.
- **Autopilot: a check the owner puts off is not a FAIL** — a verify that ends without a verdict
  parks the epic to run the final check again (no repair round), and an earlier false FAIL gets
  that question too. The owner's look on the same build is kept.
- **Autopilot forgets "Not now"** — a postponing answer is told only to the session that asked;
  later sessions ask again instead of ending with no verdict.
- **Autopilot pre-approved answers survive a reworded option** — the referee matches an answer to
  the one option that shortens or pads it, so a passing epic no longer parks on wording.
- **Autopilot resumed-session cost** — a resumed session's reported cost includes the session it
  continues; the driver now counts only what was added.
- **Autopilot `TESTS failed` false alarm** — the watch reports a test result only when the
  command's exit is the test command's own.
- **Autopilot honours an approved requirement amendment** — after the owner answers "Amend", the
  build's checks allow the requirement files to change and follow the amended anchors; a session's
  last commit may be any commit of the epic.
- **Autopilot spend line** — status and the opening line show the spend and budget of every
  run chained by `continues`, not the last run's alone.
- **Autopilot merge with a variable** — the referee accepts `git merge $B --no-ff` when the
  variable is set once, in the same command, to the epic's branch.
- **Autopilot "cannot fail" review notes** — now carried with the not-proven items to the merge
  line, the closing screen and the report.
- **Autopilot build rules state the test-edit rule** — build sessions are told to record a
  reason before changing an existing test, instead of learning it from a refusal.
- **Autopilot referee false alarms** — `git stash push` is no longer refused as a push, and the
  empty word of macOS `sed -i ''` is no longer read as a change to the test directory.
- **Autopilot builds no longer wait for a person** — build and repair sessions leave sign-ins to
  the final check, and a step nobody came for is not tried again in that epic.
- **Autopilot no longer asks an answered question twice** — a session that takes a step up
  again is told every answer the owner already gave; a reworded question gets one reminder
  instead of a new park, and a genuinely different question still reaches the owner.
- **Autopilot resumes the session that asked** — after the owner answers a session's question,
  that session continues from where it stopped instead of a new one redoing the step; a session
  that cannot be resumed is replaced by a new one told the same answers.
- **Autopilot says when a step waits for the owner** — a session marks a command that needs
  the owner (a browser sign-in) with `Needs you:`; `watch` says it at once, `status` reports the
  command in flight, and a command open three minutes is said once.
- **Autopilot stops what a session leaves running** — a server or other process still working
  out of the clone when a session ends is stopped and logged, so no port stays taken after a run.
- **Autopilot questions say what an answer asks of the owner** — an option that needs them at
  the computer is flagged in the question, and after answering they are told what will happen
  and what they will see.
- **`tor-lifecycle` in a sandbox** — with four or more feature files the helper crashed where
  process pools are denied (Claude Code's sandbox on macOS); it now parses in-process instead.
- **Autopilot traceability check accepts a checklist** — an operator-observed requirement named
  only by its `tests/manual/` checklist no longer fails the build check.
- **Autopilot plan lint accepts shortened step headings** — a plan that keeps every template
  step under a shorter heading ("Feature branch", "Mark Implemented") no longer parks.
- **Autopilot answers "verdict: PASS"** — the verifier's "Proceed to Phase 2" question is now
  answered when it reads "verdict: PASS", not only "verdict is PASS"; it no longer parks a passed epic.
- **Autopilot answers a "Start it?" question worded differently** — a start-of-epic question that names
  the queued epic and ends "Start it?" is answered, even without the words "Start Epic"; it no longer parks.
- **Autopilot accepts a repair's `fix(epic-<id>):` commit** — the build check required a `feat`
  subject, so a repair that committed as its prompt asks was parked; after a fix round both pass.
- **Autopilot merge gate allows a catch-up merge** — a verifier that merges the integration line
  into a branch that waited for the owner is no longer blamed for the other epics' files.
- **Autopilot parks a verified, unmerged epic** — an epic the verifier marked Complete but did not
  merge now waits with a resume question; it was reported FAILED. The hook's denial of a commit on
  the integration line now says where to resolve a merge conflict.
- **Autopilot verifier no longer rejects a look for an unmentioned line** — "Looks right" is the
  owner's answer to the whole requirement; the verifier sends it back only when the record
  contradicts a line or says it was not checked.
- **Autopilot watch says its progress line once** — epics blocked together no longer repeat the
  same "Progress" line once each; it is said again only when it reads differently.
- **The look question is in the owner's words** — "This epic changed screens; pictures of them are
  ready" or "<TOR> needs a person to check it", then "Does what was built look right?"; the
  driver's own reason moves to `why`.
- **Gate dates use the machine's local day** — an answer given in the evening west of UTC is no
  longer dated the next day; full timestamps stay UTC.
- **The scratch rule shows an example** — use `"$AUTOPILOT_SCRATCH/…"` as it is; a copy into
  another variable or a path relative to the current folder is refused or lands in the repository.
- **A flaky or slept-through base check no longer ends the run** — a failing base test run is run
  once more; if it then passes, the epic goes on and the report names the flaky test. The report
  says when the machine slept during the check.
- **A gate that fails once is called flaky** — `prepare --gate` runs a failing gate again; one that
  then passes is listed in `gatesFlaky`, and the launch screen says it may stop an epic now and
  then, not that every epic will stop.
- **A Windows launch warns about sleep** — readiness asks for a power plan that never sleeps while
  plugged in, as macOS launches already warn about a closed lid on battery.
- **`setup` runs for an epic's new manifest** — when the epic branch changes a manifest or
  lockfile, `setup` runs on the branch before its checks and later sessions; a failing setup
  parks the epic, resumable.
- **Build output an unmerged epic ignores is not set aside** — on the integration line, files
  another branch's `.gitignore` covers stay where they are; a set-aside records the first 50
  file names and a count.
- **An approved amendment reaches the reviewer, the repair and the look** — the reviewer reads the
  current requirement and an `amendments.md` naming the approval; the repair is told to keep it;
  the look gate quotes the new requirement and its Then lines.
- **`check` skips autopilot logs** — `.autopilot/` is treated as history, and an ID cited twice on
  one line is one E finding.
- **Stale copy-quoting examples** — `FEATURE_TEMPLATE.md` CLI examples, the `start-epic` plan
  example, and `SCREENS_TEMPLATE.md`'s brownfield note no longer quote human-read text.
- **Autopilot's build check runs failing tests once more** — a pass the second time goes on
  without a repair and is listed in the report as a flaky test, as the base check and merge gate
  already did.
- **Autopilot does not re-test code that already passed** — the base check, build check and merge
  gate skip the test command when exactly that tree (and setup) passed before, in any run;
  failures are never remembered. The decision record's commit keeps the merge gate's pass.
- **Report headings with text after them are read** — "Not proven for real (…)", "Seen but not
  fixed", design choices and pictures headings no longer drop their lists; a "Not proven" list
  that parses to nothing is logged.
- **Provisional answers are relayed as given** — the live line for a pre-existing failure or a
  defect quotes the answer taken ("Leave as is"), instead of saying "fix it now".
- **A timed-out project command stops everything it started** — tests, setup and quality gates
  run through `run-tree.mjs`; on its time limit the whole process tree is stopped and reported as
  a time-out. On Windows that includes Git Bash's background jobs (found through its `ps`), so the
  driver no longer waits an extra minute on them.
- **What a finished command leaves running is stopped on Windows too** — as on macOS, a project
  command's leftover background processes go when it exits.
- **`run-tree.mjs` finds Git's `sh` on its own** — run by itself on Windows it no longer fails
  with `spawn sh ENOENT`.
- **Autopilot finds Git's `sh` on Windows** — the driver adds Git for Windows' `usr\bin` and
  `bin` to its PATH when `sh` is missing; preflight names a missing `sh` instead of failing the
  project's tests.

## [3.0.1] — 2026-11-05

### Fixed

- **Windows output encoding** — the helper prints UTF-8 whatever the console code page, so
  `migrate scan --json`, `migrate records --json`, `card`, and `box` no longer crash with
  `UnicodeEncodeError` on "→" or "§" without `PYTHONUTF8=1`.
- **Wrapped reference-screen note** — step 0002's strip keeps every `#` line a
  `# Note: reference screen` wraps onto, instead of deleting the second line mid-sentence.
- **Line endings kept on rewrite** — files the helper rewrites keep their own CRLF or LF endings;
  on Windows an LF file is no longer rewritten as CRLF.

## [3.0.0] — 2026-11-04

### Added

- **Requirements helper script** — `scripts/tor_lifecycle.py` (Python 3.11+, standard library
  only) prints per-requirement fingerprints for the working tree or any commit, current titles or
  the record that retired an ID, and validates Change Records, the project stamp, and status sidecars.
- **`tor-lifecycle` wrapper** — skills run the helper through a POSIX `sh` wrapper that finds
  Python 3.11+ (`python3`, `py -3`, `python`) on macOS, Linux, and Windows Git Bash, or prints
  plain-English install steps.
- **Requirements health check** — `tor-lifecycle check` reports unrecorded changes and removals,
  dangling IDs, changes since verification, retired IDs still cited, and housekeeping. With
  `--base` it marks what the current branch introduced and which findings block.
- **Derived requirement states** — `tor-lifecycle states` computes each requirement's state
  (Verified, Changed since verified, Disputed, Superseded, Retired, …) over the live set, so
  dashboards compute nothing themselves.
- **Sweep and seed** — `sweep` lists tests and source citing retired or superseded IDs; `seed`
  fingerprints each Complete epic's requirements at its completion commit and can write
  `verified:` lines.
- **`/peak-workflow:upgrade`** — brings a project's files to this plugin's format with numbered,
  forward-only steps on a `docs/upgrade-format-N` branch: detect, preview, apply, one commit per
  step (or phase). Warns about unmerged branches touching the rewritten files and can skip their
  epics; a later run catches them up once they merge.
- **Upgrade step 0001 epic-provenance** — backfills each spec's `**Planned by:**` / `**Planned:**` /
  `**Plan branch:**` and each sidecar's `owner: —` from git history. Never overwrites a value.
- **Format stamp** — `docs/.peak-workflow.toml` records the project's `format`. `setup` writes it
  (format 2, `[lifecycle] disputed_threshold_days = 30`) on new projects, as does `discover` when
  run before setup; existing projects get it from `/upgrade`.
- **Helper commands `format`, `provenance`, `inflight`** — the format verdict and stamp writes
  (`--init`, `--set`), step 0001's backfill, and unmerged branches touching given paths.
- **Amending merged requirements** — `capture-requirements` offers add alongside, reword (with
  passing test evidence), supersede (new ID in place), retire, or record as pending for each
  changed requirement, writing a validated Change Record. Pending replaces the silent Defer.
- **`capture-requirements <TOR-ID> [description]`** — amends one requirement on its own `docs/`
  branch: a stale or unrecorded edit, a disputed requirement, or a requested change. Can restore
  the verified text, or supersede with it recovered from git.
- **Re-litigation check** — `capture-requirements`, `discover`, and `triage` search Change Records
  before adding an idea, and ask before reintroducing one that was retired, superseded, or
  disputed.
- **`triage` AMEND verdict** — a change to one existing requirement dispatches
  `capture-requirements <TOR-ID>`; a small owner-approved amendment with a code fix routes to
  quick-fix's amendment path; a bug on a stale requirement recommends reverify first.
- **`mockup` Removed screens** — a withdrawn screen keeps its row as retired; Modified and Removed
  UX Changes rows list the TORs citing that screen.
- **Helper commands `validate`, `search`, `text`** — Change Record schema check, the re-litigation
  search, and a requirement's block as it is, was at a commit, or was verified.
- **Removal epics** — `plan-project` proposes one for each `removal = "code"` retire record that
  has none; `/add removal epic for CR-…` (or a plain-language removal request) writes one. Sidecar
  `retires: CR-…`, a `## Removal` section, and only permanent guard requirements as anchors.
- **Requirements Health panel** — `status` lists findings A–F verbatim, groups requirements changed
  since verification (or failed) by epic with the reverify command, and opens with a one-line nudge.
- **Helper command `mark`** — the one writer of a sidecar's `verified:`, `unverified:`, and
  `reverified:` lines and of an append to `requirements:`; refuses IDs that are not live, not
  owned, or waived.
- **In-epic amendment** — `start-epic`'s plan carries an Amendment gate: "Amend (owner approval)",
  "Implement as written", or "Stop". Amend supersedes the requirement on the epic branch with a
  Change Record (`approved_via = "epic-branch"`) and swaps the successor into the epic. Never for
  Safety.
- **`quick-fix` amendment path** — one owner-approved, non-Safety requirement change ships with the
  fix: a reword with test evidence, or a supersede whose successor joins the owning Complete epic
  and is verified on the same branch by a fresh sub-agent.
- **`/peak-workflow:wrapup-epic <id> reverify [TOR-…]`** — re-checks a Complete epic's stale or
  failed requirements on `hotfix/verify-epic-<id>-<name>`: Step 1.2 plus the Tests gate, `verified:`
  or `unverified:` lines via `mark`, a dated reverified handoff, shipped like a quick-fix.
- **Wrapup amend and record as pending** — for a FAIL where the requirement is wrong, Step 1.4b
  supersedes it with an owner-approved Change Record (`AMENDED AT WRAPUP`) or writes a `pending`
  record, replacing the silent Defer. Never for Safety.
- **`uphold` Change Records** — close a dispute when the owner decides the requirement stands as
  written: `capture-requirements <TOR-ID>` offers Uphold for a Disputed requirement, and wrapup's
  overdue-dispute question can uphold it. The feature file is untouched; `validate` checks the
  pending record it closes.
- **Wrapup Removal gate** — a removal epic passes only with zero `sweep` hits for its retired IDs,
  the named code gone, and its guard requirements passing.
- **Upgrade step 0002 requirements-lifecycle** — turns 2.1-era notes, markers, and ad hoc sidecar
  keys into migration Change Records at one owner-approved table, strips notes and titles with
  fingerprints proven identical, seeds `verified:`, and reports `check` grouped by epic. One commit
  per phase.
- **Helper command `migrate`** — step 0002's mechanics: `scan` (prerequisites, prose inventory, the
  detect), `records --plan` (writes the classified records; every pre-3.0 edit becomes a historical
  reword), `strip`, `sidecars`, and `finish`.
- **`fingerprint --against`, `check --by-epic`** — compare fingerprints with an earlier run
  (survivors identical, removals recorded); group findings under the epic that owns them.

### Changed

- **BREAKING: 2.1 projects must run `/peak-workflow:upgrade`** — every writing skill stops until the
  project reaches format 2; `status` and `triage` run degraded with a banner. The upgrade backfills
  provenance, converts notes to Change Records, and seeds `verified:` fingerprints.
- **BREAKING: Python 3.11+ required** — every skill calls the helper; `setup` and the wrapper print
  an install hint when no suitable Python is found.
- **BREAKING: titles are gone from tracing sidecars and epic specs** — only feature files carry
  titles; skills print them via `tor-lifecycle titles`. Step 0002 strips them from older projects.
- **One Format Guard in every skill** — replaces the eleven layout guards. Writing skills stop when
  the project is behind or ahead of the plugin; `status` and `triage` run degraded with a banner.
  The pre-2.5 single-index layout is reported as not a peak-workflow layout.
- **`new-project` routes on the stamp** — fresh project, existing project, upgrade first, or update
  the plugin. File heuristics are gone.
- **`setup` probes Python** with `tor-lifecycle version` and reports a missing Python 3.11+ with an
  install hint.
- **Requirements README stub** — explains Change Records, that IDs and feature numbers are never
  reused, and the format stamp.
- **Epic IDs are opaque** — integer and decimal epic-ID handling and the all-digit regeneration rule
  are removed.
- **`wrapup-epic` asks which branch holds the work** when `feature/epic-<id>-…` is missing,
  replacing the `feat/epic-N` lookup.
- **`status` computes no requirement state** — coverage comes from `states --json` over the live
  set (superseded and retired IDs leave the denominator), findings from `check --json`. An overdue
  Disputed requirement (Safety: immediately) is the top Suggested Next Action.
- **Anchors tables are `TOR ID | Feature File`** — `plan-project` and `add` write no titles; titles
  print via `tor-lifecycle titles`, including in planning summaries and the planning PR body.
- **`plan-project` / `add` plan the live set from `states`** — unassigned supersede successors and
  waived requirements get planned; epics that are not Not Started are never edited.
- **`plan-project` reads a changelog its branch archived** — `capture-requirements` archives the
  discovery changelog first; plan-project still uses its Priority Signal.
- **`setup` links the vision and ConOps** in its Peak Workflow section; `plan-project` Step 7
  adds only missing links to that section as a fallback, never a second section.
- **`pause` handles removal epics** — an empty anchors table no longer reads as done; the handoff
  records remaining `sweep` citations.
- **Spec provenance and `owner:` are always present** — the "absent" fallbacks are removed;
  step 0001 backfills older projects.
- **`capture-requirements` checks its branch** — Step 4.2 runs `validate` and
  `check --base`; every finding the branch introduced is fixed before the summary, which then
  offers `/add` for unassigned successors and removal epics.
- **`check` accepts a restored requirement** — returning a requirement to its text as first merged
  needs no Change Record on the branch; finding E is labelled "Retired or superseded ID still cited".
- **Feature files show only present truth** — no `# Note:` blocks or change markers; requirement
  rationale moves to the tracing entry's optional `rationale`.
- **Tracing sidecars cover the live set only** — no `title` or `generated`; retired and
  superseded entries are deleted, their sources copied into the record.
- **`start-epic` checks requirements before planning** — opens with the nudge (Disputed, changed
  since verified, failed), offers Replace with successor / Drop / Stop for a superseded or retired
  anchor, and adds `sweep` retarget steps for tests citing a predecessor.
- **`start-epic` plans removal epics** — deletes the code and tests the Removal section and `sweep`
  name; done when `sweep` reports nothing for the retired IDs and guard requirements pass.
- **`start-epic` stops on an epic without Requirements Anchors** — "re-plan it with /add"; the
  pre-v1.0 grandfather clause and the anchor title-mismatch prompt are removed. Plan titles come
  from `tor-lifecycle titles`.
- **`quick-fix` runs `check --base` before committing** — blocks on unrecorded changes, removals,
  or dangling IDs the branch introduced, with a fix offer; refuses to ship a branch touching a
  Disputed Safety requirement.
- **`wrapup-epic` checks requirements first** — Step 1.1 runs `check --base` and blocks on
  unrecorded changes, removals, or dangling IDs the branch introduced (Restore / Amend / Stop),
  and again before shipping.
- **Disputed block at wrapup** — an epic touching an overdue Disputed requirement is resolved on
  the branch, renewed, or stopped; a Disputed Safety requirement blocks with no renewal. Under the
  threshold it is listed in the report and PR body.
- **Wrapup anchors** — a superseded or retired anchor is a FAIL whose Fix now replaces it with the
  successor or drops it; the title-mismatch prompt and grandfather clause are gone; no anchors
  stops with "re-plan it with /add".
- **Wrapup records fingerprints** — Step 2.2 writes one `verified:` line per PASS via `mark`.
  Report, handoff, and PR body gain a title column (from `titles`) and a Requirement changes section.
- **`triage` routes an Implemented epic's requirement change to wrapup** — quick-fix's amendment
  path covers Complete epics only.
- **`discover` writes current-state documents** — vision and ConOps are rewritten to the present;
  `Modified` and `Removed` changelog rows are mandatory when a capability changes; `Pending`
  rows carry undecided changes.
- **Pre-3.0 edits flagged for a decision** — a requirement changed since verified whose edit only a
  migration reword explains lists `historical_records`; `check` and `status` ask whether its
  meaning changed before suggesting reverify.
- **Duplicate sidecar keys rejected** — a key written twice (e.g. two `owner:` lines after a clean
  merge) is a data error naming both lines.
- **`capture-requirements <TOR-ID>` routing** — a request that withdraws a capability goes to the
  Removed row (Retire first), an undecided one to the Pending row; Disputed → Change it asks the
  settle question; a records-only brownfield run merges without plan-project.
- **`capture-requirements <TOR-ID>` on a disputed, edited requirement** — four options (no Uphold
  over an unrecorded edit); a supersede or reword asks whether it settles the dispute and carries it
  to the successor when not. Greenfield context checks are skipped in this mode.
- **`/upgrade` reaches format 2** — this build ships every step `PLUGIN_FORMAT` needs, so a behind
  project is always upgradable; the interim "later build" messages and `format`'s `upgradable:`
  line are gone. A step may commit per phase and add a Report to the final message.

- **Step 0002 strip preflight** — the upgrade trial-runs `migrate strip` before classification
  and stops on a refusal, before any owner effort or commit.
- **Owner gate for non-technical owners** — Phase 4 opens with a plain briefing and a real
  before/after example, then walks only the decisions one at a time; altered text shows in a
  side-by-side NOW/BECOMES box with FROM/TO lines and every lost detail. No option is recommended.
- **Rewordings keep details** — rationale rewrites strip only marker wording; supersede entries
  list only the real successors.
- **Gate questions as cards** — `tor-lifecycle card` renders each owner question as ASKING /
  CHANGES / MY READ plus a section body (note lists, title lists, before/after examples, or
  NOW/BECOMES boxes) with trailing `(#n)` item tags. Each card appears in chat and again in the
  option previews.
- **Gate boxes from the helper** — `tor-lifecycle box` draws NOW/BECOMES boxes showing only changed
  sentences (plus a kept-word-for-word count); `--stacked` or a narrow `--width` stacks them.
- **Gate sections sized for reading** — source-only notes to delete share one card, notes holding a
  decision are asked alone, and word-for-word past changes are reviewed as title lists of about 10.
- **Gate flags whole-file deletions and wide supersedes** — the `migrate records` preview reports
  a feature file deleted whole (with the coverage gaps it loses) and a supersede entry linking
  more than 3 old IDs to more than 3 successors.
- **Reword titles name the change** — History titles say what changed (≤ 60 characters); edits
  without a note get a title read from their diff.
- **Short upgrade report** — step 0002 prints the finding counts and the findings needing action,
  and saves the full `check --by-epic` output to a file.

### Removed

- **BREAKING: `migrate-2.5` and `migrate-from-epic-workflow`** are deleted, along with
  `new-project`'s epic-workflow detection and the "epic-workflow may be a better fit" advice.

### Fixed

- **Step 0002 refuses two Rationale or History entries for one requirement** — the second used
  to replace the first silently, losing approved text; `migrate records` now names both entries.
- **Step 0002 refuses plans that would lose or contradict approved content** — `migrate records`
  stops on a History entry with no edit, a requirement in two removal or pending entries, unknown
  fields, unknown, duplicated, or cited-and-dropped sources, or a rationale that drops existing
  text. Adding to existing text passes.
- **Step 0002 asks about decision notes alone**: `migrate records` refuses a `drop` note that
  records a decision ("user-approved", "user decision"); it goes in the new `drop_decision` list
  after the owner approves it on its own card.
- **Step 0002 caps History titles at 60 characters**: `migrate records` refuses a longer title.
- **Step 0002 shows each card while the owner answers**: one card per question, with the full
  stacked card in every option's preview; only title-list cards may share a question dialog.
- **The records preview shows every approved field** — `migrate records --json` adds each record's
  reason, keywords, successors, removal, owner, and tracker; the gate's table is built from it.
- **Step 0002 resumes from its records, not a commit subject** — a re-run skips classification
  whenever migration records exist, so a hand-made commit no longer re-opens Phase 4.
- **A finished upgrade branch returns to the merge question** — re-running `/upgrade` on an
  unmerged upgrade branch offers Team, Solo, or Leave again instead of "nothing to upgrade".
- **A note inside a banner is stripped whole** — a `# Note:` paragraph between a banner's
  rules is one section-level item to classify; strip no longer deletes only its "revised" lines.
- **Pre-3.0 feature-number reuse is not a finding** — `check` skips `feature-number-reused`
  when a migration record names the old file and the live file predates it; reuse after the
  upgrade is still reported.
- **A note under a banner is not a section** — a `# Note:` after a banner's closing rule no
  longer becomes the section name, so Safety requirements keep Safety; step 0002 reports it
  section-level and strips it without refusing.
- **Status files with `#` notes upgrade** — the sidecar parser accepts the `#` note lines 2.x
  wrote; step 0002 lists each run as a source to classify and `migrate sidecars` removes it.
- **Step 0002 keeps a banner's section name** — a one-line banner holding a marker word
  ("revised …") is reported `kept`, so the strip no longer refuses to rename the section below it.
- **Pre-3.0 edits stay undecided until decided** — `historical_records` lists only unproven
  rewords; quick-fix refuses to amend such a requirement, and reverify confirms before a PASS
  accepts the edit.
- **Wrapup ships no stale citations** — refresh-docs never cites a superseded or retired TOR ID,
  and wrapup's pre-ship `check` fixes any E finding the branch added.
- **A kept banner passes capture-requirements' checks** — a section banner step 0002 kept is not
  counted as a dated banner.
- **Step 0001 reads the skills' own merge subjects** — `docs(plan): merge docs/<task> — …` now
  fills `**Plan branch:**` instead of `—`.
- **`add` branches off the base** — run on `develop`, it writes on `docs/add-<name>` and ends
  with the merge commands; planning reaches the base only by a merge.
- **`status` reads every open epic from its branch** — an epic started or paused on
  `feature/epic-…` no longer shows as Ready to Start.
- **`quick-fix` amendments keep docs and disputes honest** — a reword or supersede rewrites the
  vision/ConOps line it replaced; amending a Disputed requirement asks whether it settles the
  dispute and refs or renews the pending record.
- **`pause` refuses off the epic branch** — run on `develop` or with nothing in progress, it stops
  and writes nothing.
- **Section of the last Scenario before a banner** — the helper read the next banner's name, so a
  requirement just above `# Safety` was treated as Safety (no Defer or Amend; disputes overdue at
  once).
- **Malformed `requirements:` entries stop early** — quick-fix's amendment path and reverify stop
  before branching when the owning epic's sidecar has a finding C, which `mark` would refuse; the
  C message says how to correct it.
- **`start-epic` nudge matches `status`** — same top requirement action, including
  capture-requirements first for a pre-3.0 or unrecorded edit.
- **`wrapup-epic` never commits on the base** — when the work sits on `develop`, it branches
  `feature/epic-<id>-<short-name>` first; an epic with no implementer handoff reads
  `Disclosed: n/a (no handoff)`.
- **No retire strands an Implemented epic** — `capture-requirements` refuses a retire or
  supersede that would leave an Implemented epic with no live anchor ("wrap it up first");
  wrapup explains an epic left that way instead of a bare Stop.
- **Baseline TORs stay in the skeleton** — tool-hygiene Givens use only `--version`, `--help`,
  invalid flags, or the equivalent, never domain commands.
- **Nudge for a failed requirement** — `status` and `start-epic` name `/quick-fix` first, not a
  reverify that would fail again.
- **`status` reads open epics from their branch** — a pause made on `feature/epic-…` shows as
  Paused and is flagged when stale.
- **Removal records store clean text** — supersede and retire records written by step 0002 drop
  the old `# Note:` lines and markers from the stored Scenario text; the fingerprint is unchanged.
- **Upgrade format check is quiet** — reading the base branch's missing stamp no longer prints
  git's harmless "exists on disk, but not in" error.
- **Release Protocol template** — the tag is pushed with the branches in the ask-first step;
  changelog headings use `—` and ISO dates; the version bump is language-neutral.
- **Small skill fixes** — plan-project's solo merge no longer pushes unasked; pause checks the
  branch before committing; start-epic's `<id>` is the first argument word; zsh-safe changelog
  lookup; `docs/amend-*` reuse and naming; removal steps delete an emptied test file.
- **`quick-fix` starts from a fresh base** — pulls the base and reproduces the bug before fixing;
  a bug that does not reproduce offers a regression test only.
- **`refresh-docs` branches off the base** when run standalone, instead of committing there.

### Documentation

- **README requirements lifecycle** — prerequisites (Python 3.11+), a Requirements lifecycle
  section (the five record kinds, where amendments happen, fingerprints, reverify, findings A–F),
  the 2.1 → 3.0 upgrade walkthrough, and the triage AMEND, TOR-ID, and reverify rows.
- **What `approved_via = "migration"` means** — the README says the owner approved the
  classification at the upgrade gate, with copied notes possibly accepted in bulk, not a
  line-by-line review.
- **Root README upgrade pointer** — 2.x users are told to run `/peak-workflow:upgrade` and that
  Python 3.11+ is required.
- **Plugin CLAUDE.md invariants** — sidecar lifecycle lines written only by `mark`, Change Record
  kinds, and derived requirement states.
- **Plugin rules for scripts and upgrade steps** — `scripts/` holds deterministic mechanics;
  upgrade steps are forward-only and append-only; TOR IDs are never reused and a meaning change
  takes a new ID; major releases ship an upgrade step and bump the project format.
- **Contributor acceptance kit** — `docs/uat/lifecycle-acceptance.md` and the redacting runner
  `tests/peak-workflow/acceptance/run.py` (`baseline` / `after`): counts, IDs, finding letters, and
  timings from a real project, never requirement text.

---

## [2.1.0] — 2026-10-26

### Added

- **Epic provenance** — `plan-project` and `add` write `**Planned by:**`, `**Planned:**`, and
  `**Plan branch:**` into every spec, and an `owner: —` sidecar line that `start-epic` fills in.
  Older specs show `—`.
- **What's new since you last looked** — `status` lists teammates' new phases, new epics, and
  status changes since your own last commit on the base branch.
- **Freshness guard** — `status`, `start-epic`, `add`, and `wrapup-epic` fetch and warn when the
  base branch is behind origin; `start-epic` and solo wrapup pull it (fast-forward only) first.
- **Epic card before branching** — `start-epic` shows name, phase, planner, owner, and purpose;
  flags an epic or phase a teammate planned, another owner, or an existing origin branch; and asks
  before creating the branch.

### Changed

- **Ready to Start is a decision table** — `status` shows ID, slug, name, phase, planner, date,
  unblocks count, and purpose per ready epic; `⚑` marks epics someone else planned.
- **No blind single pick** — with several ready epics, `status` names none and points to the table;
  every epic is printed as `ID (slug) — Name`.
- **Empty branches cleaned up** — `start-epic` deletes the empty feature branch when the user
  rejects the plan, and removes such a leftover on the next start instead of resuming it — only
  when nothing but its own Test directories line is uncommitted.

### Fixed

- **Local S3 in `bun-web-app-stack`** — RustFS (`rustfs/rustfs:1.0.3`) and an `amazon/aws-cli`
  init container replace the removed MinIO images, so `docker compose up` works again. Services,
  volume and skip flag are now `s3`, `s3-init`, `s3data` and `S3_UP`.

### Documentation

- **README design process** — new section walks `/mockup` → `/setup` tooling → Design pass →
  wrapup UX gate; the start-here diagram, skill tables, and Key Files now include `/mockup`, the
  shadcn tooling, and the setup publish step.

---

## [2.0.0] — 2026-09-16

Product shape, not project type, chooses the stack: plain-language questions route a web
project to a new browser-only sheet or the existing server sheet, and discovery re-checks the
answer. `setup` now asks only what a non-technical user can answer and defaults the rest. UI
epics now invoke the installed design skills and the shadcn MCP server in a planned Design pass.

**BREAKING — skill contracts and project artifacts changed.** Re-run `/peak-workflow:setup` on
existing projects to pick up these changes:
- `setup` creates `develop` as the base branch and makes it the default branch when it publishes.
- `CLAUDE.md` gains a `**Product shape:**` block, and on shadcn stacks a `**shadcn tooling:**`
  line; shadcn stacks also commit `.claude/skills/` and `.mcp.json`.
- Epic specs carry a `Design` note instead of `Brand`.
- Handoffs and wrapup reports carry `Design skills used:`.

### Added

- **`references/bun-static-spa-stack.md`** — browser-only React SPA: Vite, Dexie on IndexedDB,
  hash routing, `vite-plugin-pwa`, JSON export/import backup, Playwright against `vite preview`,
  and a GitHub Pages deploy workflow. No server, no accounts, no secrets.
- **`develop` base branch in `setup`** — every project gets `develop` created and checked out;
  `main` holds releases only. The Git Workflow section says so instead of skipping `develop` for
  solo projects.
- **Publish to GitHub in `setup`** — one question after the setup commit (organization or personal
  account, visibility). On Yes: installs `gh` if needed, creates and pushes the repository, and
  makes `develop` the default branch.
- **Branch protection on publish** — `main` and `develop` require a pull request with one approval
  and block force-push and deletion; administrators bypass. A free-plan private repository gets a
  warning, not a failure.
- **Shape questions in `setup`** — five questions in layman's terms (cross-device, sign-in, file
  uploads, live updates, product-held secret) asked before any sheet is read. All five "no" on a
  Web app routes to the static sheet; any "yes" routes to the web-app sheet.
- **Recorded product shape** — the answers land in a `Product shape` block in `CLAUDE.md`, and
  each Stack Summary row they drop is written `N/A — <reason> (shape Q<N>)`, which `plan-project` reads as a decision
  rather than a missing layer.
- **`discover` Step 4.5** — re-checks the recorded shape against the ConOps scenarios, names any
  contradiction in the user's words, and asks before changing the stack. The revision rides the
  same `docs/` branch merge as the requirements baseline.
- **Date and offline layers** — the static sheet adds local civil-day keys (`YYYY-MM-DD`),
  injected-clock domain functions, and an installable PWA, closing gaps the Stack Summary
  checklist did not cover.
- **Auth follow-ups in `setup`** — a "yes" to sign-in asks whether an approved identity provider
  is already known, and whether roles are in play. A likely-but-unconfirmed vendor is recorded with
  the question to ask IT, rather than discarded.
- **Deferred mode ships real accounts** — email-and-password sign-in through the sheet's own auth
  layer from the first epic, with an owner column and one owner-or-permitted-role access rule. Only
  the organization's provider is deferred, added later as an extra method on the same accounts.
  No sign-in stub is ever built.
- **Access-control gate in `wrapup-epic`** — a quality gate that can fail an epic: no sign-in
  bypass, an owner on every new table, every new route through the access rule, role checks
  server-side.
- **`capture-requirements` knows about deferred SSO** — provider-flow TORs route to Coverage Gaps;
  ownership and role TORs are required and noted as locally assigned until the provider epic lands.
- **Defaults-first `setup`** — asks only the Project Overview, Project type, shape and sign-in
  questions, and a required language or device. Commands, test directories, logging, git, and
  release conventions default from code, sheet, or toolchain table behind one confirmation.
- **Project Overview section** — drafted from the description `new-project` now passes through;
  `architecture.md` §1 and the README stub derive from it instead of a section that never existed.
- **Embedded project type** — device and firmware software gets Tool Hygiene defaults (version on
  the debug console, boot banner), a CMake toolchain row, and `N/A` for exit codes and UX Baseline.
- **Toolchain table in `setup`** — run, test, lint, build, and version-file defaults for
  TypeScript on Bun, Python, Rust, Go, .NET, and embedded C/C++ when no sheet applies.
- **`TBD — set by the walking-skeleton epic`** — marks values nothing can decide before code
  exists; `plan-project` makes the skeleton resolve every one in `CLAUDE.md`.
- **Web sheet Streaming, Config, Secrets, and Versioning rows** — shape answers Q4 and Q5 now have
  a row to mark `N/A`, and the skeleton checklist covers config and secrets.
- **Named identity providers in the web sheet** — Google and Microsoft config, env vars, callback
  URLs, a role field, and a single `can()` access rule; tests sign in via a defined email/password helper.
- **Live broadcast streaming** — web sheet adds `GET /api/events` with in-process fan-out, heartbeat,
  and an `EventSource` hook, alongside the per-request token stream.
- **Hardware-in-the-loop verification** — Embedded skeletons build a `tests/hil/` serial harness;
  `start-epic` and `wrapup-epic` stop for a missing board and record `operator-observed` evidence.
- **Safety baseline** — `discover` asks what must never happen for equipment-controlling products;
  `capture-requirements` writes `# Safety` TORs; `plan-project` ships each with the first epic driving
  that output.
- **Operator-observed TORs** — scenarios tagged `# Verification: operator-observed` trace to a
  `tests/manual/` checklist and PASS on a matching recorded observation, for provider sign-in and
  physical device behaviour.
- **Safety TORs are never deferrable** — `start-epic` and `wrapup-epic` offer only Fix now or Stop;
  embedded skeletons own a debug-build-only or bench fault fixture for their Givens.
- **Walking-skeleton TBD gate** — `PLAN_TEMPLATE` and `wrapup-epic` fail the skeleton while
  `TBD — set by the walking-skeleton epic` remains in `CLAUDE.md`.
- **Desktop Auto-update row and target OS** — updater is its own droppable row (`N/A` offline);
  `electron-builder.yml` blocks are per target OS with Windows NSIS and signing notes.
- **`plan-project` places deferred-decision epics** — it now reads `design-notes.md` and creates an
  epic in the last phase for each deferred decision, which TOR clustering could never produce.
- **shadcn skills and MCP server in `setup`** — shadcn stacks get the `shadcn` and
  `migrate-radix-to-base` skills plus `skills-lock.json`, and a `shadcn` entry written directly into
  `.mcp.json`, all committed. Setup records a `**shadcn tooling:**` line and prints a
  restart-and-approve reminder.
- **shadcn tooling backfill** — the walking skeleton installs the skills and MCP entry when
  `CLAUDE.md` has no `**shadcn tooling:**` line or marks it `not installed yet`.
- **Design pass in `start-epic`** — UI epic plans get a numbered step before screen work that
  invokes each installed design skill and looks components up through the shadcn MCP tools.
  Migration skills are skipped unless the spec calls for the migration.
- **Playwright browser install** — `setup` installs Chromium for existing web and static projects;
  new projects get it as a skeleton step right after `bun install`. `start-epic` and `wrapup-epic`
  run the idempotent install before E2E tests instead of reporting CANNOT VERIFY.

### Changed

- **Design-skill discovery at epic time** — `start-epic` 11b reads the session's skills and tools,
  not `CLAUDE.md`; `**Recommended skills:**` is now a setup-time snapshot. Pre-change shadcn
  projects get install commands in the plan.
- **Design-skill visibility** — the handoff records `Design skills used:`; the wrapup report prints
  it, with a non-gating note when tooling was installed but unused.
- **Spec `Design` note** — replaces the `Brand` note in `plan-project` and `add` specs, pointing at
  the Design pass.
- **`mockup` drafts without an interview** — the screen inventory, states and flows are written
  in one pass; the terminal shows one line per screen, and the only gate is the wireframes.
- **Wireframe review in the browser** — `mockup` writes `wireframes/index.html`, opens it in the
  default browser, and allows up to three adjustment rounds, including structural ones.
- **Wireframes follow shadcn app shells** — site header by default, sidebar only for four or more
  destinations, auth block for sign-in; `screens.md` records the chosen shell.
- **Wireframes carry layout rules** — a required narrow-screen media query, a page-header row, an
  overlay table (Dialog, Sheet, AlertDialog), and a wider `data-component` list.
- **Sign-in always carries an access rule** — every sign-in "yes", named provider or deferred,
  records `**Access rule:** owner-or-permitted-role`, which now drives access TORs, skeleton owner
  columns and roles, Security Baseline reminders, and wrapup's access-control gate.
- **Sign-in vs attribution** — setup asks whether people need separate accounts or just a name on
  each record; a shared offline PC with typed initials no longer routes to a server.
- **Shape questions by project type** — Service or API gets questions 2–4 phrased for callers;
  Desktop gets 1–3 plus internet access (Q6) and a target-OS field; unasked answers are recorded.
- **Existing code is extended, never re-scaffolded** — `new-project`, `setup`, and `plan-project`
  detect build manifests; the skeleton adds missing layers to the existing project and ignores sheets.
- **Housekeeping folds into the one confirmation** — `.gitignore` entries, add-on skills, repo stubs,
  and the first commit no longer ask separately; per-type confirmation examples added.

- **Sheet paths are plugin-relative** — `setup`, `plan-project`, and the references index now
  address sheets as `${CLAUDE_PLUGIN_ROOT}/references/<sheet>.md` instead of a repository path
  that does not exist inside a user's project.
- **`plan-project` skeleton** — builds static-SPA specifics (hash history, `BASE_PATH`,
  `__APP_VERSION__`, Dexie versions, `fake-indexeddb`, export/import, deploy workflow) and treats
  an `N/A` row as a decision, never rebuilding it.
- **Tool Hygiene defaults** — version exposure, startup log line, and logging convention now have
  static-SPA, web-app, CLI, and embedded answers instead of desktop-only ones.
- **Repo hygiene on a new project** — README and CHANGELOG stubs are created without asking;
  missing `.gitignore`, CI, and lockfile report `N/A` until the walking skeleton creates them.
- **Architecture stub variants** — static-SPA and embedded projects get section titles and `N/A`
  sections that fit their shape instead of permanently empty server sections.

### Fixed

- **Degenerate sidebar in web wireframes** — the template hard-coded a nav rail, so apps with one
  destination shipped a sidebar holding a single link.
- **Design Direction never checked** — `mockup` now traces each Product Vision §9 bullet to a
  region, control or state, or defers it with an owner.
- **Wireframes written one at a time** — every screen's file is now written in a single parallel
  turn.
- **Failed provider sign-in hit a bare error page** — web sheet passes `errorCallbackURL` so the app's
  plain-language message shows; `discover` stops recommending the next step while planning is blocked.

- **`HIL_BENCH` was unreachable** — the agent adds it to a single command right after the user
  confirms the bench setup; the rule is copied into mains/heat plans only, written into
  `CLAUDE.md` Important Reminders, and honoured by `quick-fix`.
- **Reset-token check bypass** — web sheet reads the token with the handler's precedence, so an
  empty body token cannot slip past the organization-address refusal.

- **Bench-only rule reached only start-epic's pre-check** — it is now a verbatim standing rule in
  every plan and in wrapup's verification, covers flashing and running the board, and
  `HIL_BENCH=1` is set only by the user.
- **Organization accounts could gain a password** — web sheet refuses password sign-in, reset
  requests, and reset tokens for organization addresses, keeping Workspace sign-in policy in force.
- **No way back from a planning blocker** — `discover` resolves `**Open — blocks planning:**` lines in
  place, without a new interview or changelog.

- **Automated HIL runs could drive live equipment** — every `tests/hil/` run on mains power or heat
  requires a confirmed bench setup, and the harness refuses without `HIL_BENCH=1`.
- **Discovery blockers never reached planning** — `**Open — blocks planning:**` lines and missing
  hardware safeguards stop `plan-project`; only owner-confirmed safeguards become Coverage Gaps.
- **Unverified sign-ups could be locked out** — web sheet resends verification on sign-in, lengthens
  link expiry, verifies on password reset, warns existing owners on repeat sign-up, and sends mail
  in the background; test env ignores a local `.env`.
- **Desktop Node.js prerequisite** — setup and the desktop sheet name Node.js 22.12+ alongside Bun.

- **Public password sign-up allowed impersonation** — web sheet requires email verification and
  reset through a new droppable Email delivery row; a verified Google sign-in releases an unverified
  squatter account.
- **Desktop dependency ranges** — current Electron and N-API better-sqlite3 prebuilds, no native
  rebuild; E2E waits for the renderer before menu actions; single-instance, menu-role, CSV save
  dialog, and reduced-motion tests mirror their TORs.
- **Safety PASS without automation** — a `# Safety` TOR with no automated `tests/hil/` test is FAIL
  in both self-assessment and wrapup; mains-power checklists run on the bench.
- **CI, hosting, and email providers** — `start-epic` confirms them before planning the skeleton;
  CI is built only when named; the `**Not decided yet:**` line is deleted once resolved.

- **Hardware safeguards became unmeetable Safety TORs** — assumption rows (thermal fuse, limit switch)
  stay ConOps assumptions; the software's detectable counterpart becomes the TOR, with an automated
  HIL check of command and timing.
- **Unmet or unavailable observations** — wrapup ends the session instead of failing when the board,
  provider credentials, or observer is missing; a mismatched pending observation is not an
  undisclosed deferral.
- **Web sheet create routes skipped the access rule** — every mutating route calls `can()`; role
  changes restricted; Workspace-domain password sign-ups refused; org-only mode requires its domain.
- **Desktop sheet lacked a root tsconfig and native menu** — root `tsconfig.json` with `@/` alias,
  shipped `components.json`, `menu.ts` with standard roles and Help › About, focus-restoring About
  dialog, relaunch and single-instance tests.
- **Setup/discover commits on the base branch** — discover asks before committing leftovers, on the
  docs branch only; the skeleton gate also catches `**Not decided yet:**`.

- **Desktop E2E launched a file, not the app** — `args: ["."]` so Electron reads `package.json`;
  main entry now shows startup order, single instance, first log line, window minimum and state,
  and an About dialog.
- **Mixed-audience Google sign-in** — web sheet omits the domain restriction when outsiders sign
  in, grants the org role only from a verified Workspace domain, and disables implicit account linking.
- **Web sheet compile and config errors** — `"types": ["bun"]`, Biome 2 `files.includes`, optional
  provider env vars, `hc` client prefix, resource-aware `can()`; Streaming split into Live updates
  and Per-request streaming rows.
- **Sign-in clarifier re-asked cross-device** — "unsure means yes" now covers only separate accounts;
  "maybe another computer later" is a growth note.
- **Setup files left uncommitted, undecided layers lost** — setup commits its files with the
  confirmation's consent and writes a `**Not decided yet:**` line the skeleton reads.
- **zsh aborted code detection** — `new-project` uses `find` instead of a glob list.

- **Web sheet older bugs** — root `tsconfig.json` defined and copied into the image; Better Auth
  `basePath` matches the `/auth` mount; Vite dev origin trusted outside production; host-dev env
  values documented; `APP_NAME` read from `package.json`.
- **Section 4 copied verbatim re-added dropped layers** — web and desktop sheets gain a Section 2.1
  "Dropping a layer" table that `plan-project` applies for every `N/A` row.
- **Desktop E2E ran a stale or missing build** — `test:e2e` builds first; Playwright config scoped to
  `tests/e2e`; test fault switch gated on `app.isPackaged`, not "production builds".
- **Logging default leaked the Bun sheet into other stacks** — the toolchain table gains a Logging
  column; a sheet's logger path is written only when the sheet was taken.
- **Mechanical fixes** — unclosed fence in the shape block, stale `e2e/` paths, the
  `start-epic` Security Baseline claim, `appsettings` never-commit example, .NET lockfile guidance.

- **Dry-run fixes across the new paths** — the static sheet gained the `index.html`, `index.css`,
  `app-footer.tsx`, `APP_NAME` and fault-injection files it referenced but never defined; `check`
  no longer runs Playwright specs under Bun's test runner (which broke every deploy); and a
  pull-request CI workflow runs the gates before merge.
- **`discover` Step 4.5 false positives** — a JSON backup export and a one-actor roles table no
  longer read as contradictions, and a sheet change now re-runs `setup` rather than patching rows,
  because Test directories, Local Environment, Version exposure and the Security Baseline all move
  with it.
- **De-jargoned the project-type question** — it routes the plain-language shape questions, so it
  gets the same treatment, including that a tablet app reached at a web address is a Web app.
- **Shape question 5 is conditional** — skipped and recorded as implied when sign-in or uploads are
  yes, since a lay "no" there is simply wrong. Question 2 now defaults to yes when unsure.
- **Corrected a false claim** — `CLAUDE.md`'s Security Baseline said `start-epic` reviews it; it
  does not, and `setup` no longer says so.
- **Web sheet version exposure** — `package.json` gains `version`, served at `GET /version`,
  rendered in a footer, and stamped on the first log line, so the baseline Tool Hygiene TORs are
  satisfiable.
- **Test runners collecting each other's files** — web and desktop `check` call `bun run test`
  instead of bare `bun test`; Playwright is scoped to `tests/e2e`.
- **Desktop Test directories** — `setup` named `tests/ e2e/`, which the desktop sheet never
  creates; now `tests/unit tests/components tests/e2e`.
- **`Test directories` placeholder** — named as a placeholder with per-sheet examples, so the line
  `start-epic` and `wrapup-epic` grep points at directories that exist.
- **UX Baseline token path** — follows the stack's layout instead of hard-coding `src/index.css`.
- **`shadcn init` is never run** — all three sheets now ship `components.json`, `lib/utils.ts` and
  the token stylesheet themselves; `plan-project` runs only `shadcn add`. `init`'s flags changed
  and it scaffolds rather than configures.
- **`cn` and `radix-ui` imports** — web sheet gains the `cn` path alias and a `lib/utils.ts` shim,
  so `shadcn add` no longer installs an unrelated npm package named `cn`; both sheets declare the
  unified `radix-ui` package instead of per-primitive ones.
- **Scaffold configs failed their own gate** — Biome `rules.preset` (`recommended` is deprecated
  from 2.5), the Tailwind CSS parser option, and knip's exit-code-bearing configuration hints, so
  `bun run check` is green on a fresh repo. Applied to all three sheets.
- **Contrast floors** — `--ring`, `--muted-foreground` and `--input` retuned with measured WCAG
  values across all three sheets; `--border` stays decorative and controls use `border-input`.
- **`__dirname` in an ESM Vite config** — web sheet uses `import.meta.dirname`.
- **GitHub Pages deploy with `develop` as default** — static sheet notes deploys run from `main`
  and shows how to allow it in the `github-pages` environment's deployment-branch rule.
- **Solo-mode push to a protected branch** — `wrapup-epic` warns that it succeeds only for an
  administrator and points everyone else to team mode.
- **Stale E2E hooks** — web and static sheets note that `reuseExistingServer` must be `false` when
  the E2E build sets a fault-injection flag the ordinary build does not.
- **Registry-resolved versions** — all three sheets say to check each dependency at scaffold time
  rather than pinning from memory.

### Documentation

- **UAT materials for v2.0.0** — `docs/uat/` adds four paste-ready starter project descriptions
  (static SPA, Electron desktop, full web app with deferred org sign-in, existing .NET repo) and a
  step-by-step manual test doc per project covering the whole greenfield lifecycle.
- **Web-sheet design system documented** — new sections for the token stylesheet and the shadcn
  CLI's current behavior, which the sheet previously left to `shadcn init`.

---

## [1.10.0] — 2026-09-15

Two reference stack sheets become the greenfield stack recommendation for web, service, and
desktop projects; they stay reference-only for existing projects.

### Added

- **`references/` directory** — `bun-web-app-stack.md` (Bun runtime, Hono, React SPA, SQLite,
  S3, one Docker container), `bun-electron-desktop-stack.md` (Bun toolchain, Electron shell,
  electron-vite, React + shadcn/ui, better-sqlite3), and a `README.md` index.
- **Layer checklist use** — each sheet's Stack Summary table names every layer a project of
  that shape must handle, so an undecided layer (migrations, E2E runner, secrets) is visible.
- **Reference-only guardrail** — sheets, index, and both call sites state that an existing
  project's `CLAUDE.md` Tech Stack wins and that divergence is never a finding, a TOR, or a
  reason to re-platform.

### Changed

- **`setup` Tech Stack step** — a thin answer now reads the matching sheet's Section 2 and
  offers those picks verbatim; the per-project-type default stack table is gone.
- **`setup` quality gates and Local Environment** — desktop and web defaults now quote the
  sheets' script names (`bun run dev`, `build`, `package`, `lint`, `typecheck`, `deadcode`,
  `bun test`, `test:e2e`, `check`) in place of the Electron Forge and Vitest commands.
- **`plan-project` walking skeleton** — greenfield scaffolding builds the sheet's Section 3
  tree and Section 4 config files directly instead of running `create-electron-app`; the
  sheet's Stack Summary is the checklist for the skeleton's end-to-end path. Brownfield
  planning ignores the sheets.

---

## [1.9.0] — 2026-09-15

Low-fidelity UX prototyping between discovery and requirements capture, so TORs for web and
desktop apps are derived against named screens, controls, and states.

### Added

- **`/mockup` skill** — new step between `/discover` and `/capture-requirements` for Web app,
  Desktop app, and UI-Hybrid projects; stops with a message on CLI / Library / Service projects.
- **Screen inventory** — writes `docs/product-vision-planning/ux/screens.md` with stable `S-NN`
  IDs, named controls, the four screen states, ConOps step refs, and one mermaid flow per
  scenario with explicit error and empty branches.
- **Grayscale wireframes** — one self-contained HTML file per screen under `ux/wireframes/`,
  with a four-state switcher, `data-component` tags naming the shadcn/ui primitive per region,
  a desktop menu-bar strip, and a visible keyboard-focus outline. No colors, typefaces, or
  external resources.
- **ConOps feedback loop** — rewrites Section 5 steps to name each screen (`S-NN`) and exact
  control text, adds a `**Screens:**` line per scenario, and minor-bumps the ConOps version.
- **Brownfield UX changelog** — appends a `## UX Changes` table to the unprocessed discovery
  changelog, or creates one with "New Capabilities Identified: None", so the
  `/capture-requirements` brownfield path consumes UX-only deltas unchanged.
- **Mockup templates** — `SCREENS_TEMPLATE.md` and `WIREFRAME_TEMPLATE.md`; `S-NN` IDs are
  append-only and never renumbered, mirroring feature-number stability.
- **Epic spec `## Screens` section** — optional, UI epics only; each screen belongs to exactly
  one epic; `plan-project` Step 6 adds a Screen → Epic trace; `add` applies the same rule.

### Changed

- **`capture-requirements` reads `ux/screens.md`** — Givens name screens and controls as the
  inventory does; empty and error states become explicit negative-path TORs; trace rows cite
  `UX screens: S-NN …`; the UX Baseline reference screen is Scenario 1's thinnest `S-NN`.
- **`start-epic` and `wrapup-epic` read wireframes** — the wireframe is the layout contract
  (regions, control text, states); wrapup's UX Baseline gate gains a wireframe-fidelity bullet.
- **Routing** — `discover`, `triage` (HEAVY), and `new-project` (greenfield) list `/mockup`
  for UI projects; README quick starts, skills table, branch families, and artifact hierarchy
  updated.

### Fixed

- **`mockup` project-type guard runs first** — a CLI / Service / Library project gets the
  "does not apply" message before any branch question (CLI dry-run pass).
- **Desktop dry-run pass** — Application menu / Window rows carry no wireframe; the UX
  Baseline note may cite a list screen plus its form screen and the skeleton owns both;
  wireframe fidelity reports `PASS (deviations noted)` and never FAILs; mockup writes a
  discovery changelog only when feature files exist, replaces `## UX Changes` in place, and
  stops on multiple unprocessed changelogs; no duplicate reference-screen state TORs; the
  grayscale check is CSS-scoped; `/mockup` added to the CLAUDE.md and requirements README
  command lists.
- **Confirmation pass** — `screens.md` gains a `Wireframe` column that every consumer copies
  verbatim; the list screen carries the row-level Delete the Destructive actions TOR anchors on;
  skeleton-owned screens are Keep-only in `add` and moved screens leave the donor's table;
  `start-epic` opens wireframes of screens its TORs name; mockup's own changelog never scopes a
  run.

---

## [1.8.0] — 2026-09-14

UX baseline for web and desktop apps: the same declare → baseline-TOR → skeleton → verify chain
that CLI tools already get from Tool Hygiene & Operability.

### Added

- **`UX Baseline` CLAUDE.md section** — `setup` declares the design system (default shadcn/ui
  on Tailwind v4, themed only via CSS-variable tokens) and interaction conventions with
  acceptable defaults: Screen states, Keyboard & focus, Forms, Destructive actions, Progress
  feedback, Layout floor, Contrast, Reduced motion, Navigation, Desktop conventions.
- **Desktop app project type** — `setup` enumerates Electron / Tauri / native apps with Tool
  Hygiene defaults (About dialog for version, electron-log, `N/A` exit codes unless a CLI
  entry exists) and a desktop Local Environment branch.
- **Tech Stack defaults by project type** — thin answers get a one-answer default: TypeScript
  end to end, Bun for install / run / test, shadcn/ui + Tailwind v4, SQLite first; Electron
  Forge `vite-typescript` + better-sqlite3 for desktop, Bun + Hono + `bun:sqlite` for web.
- **Recommended Claude Code Skills step** — `setup` Step 8 checks UI projects for
  `frontend-design` (default `frontend-design@claude-plugins-official`) and `playwright-cli`,
  prints install commands on request, and records the precedence rule in CLAUDE.md.
- **Baseline UX TORs** — `capture-requirements` Step 3A.2.2 derives at least one
  Playwright-observable TOR per active UX Baseline line, placed after the tool-hygiene block
  before domain TORs, with Web and Desktop shall-statement defaults.
- **UX Baseline quality gate in `wrapup-epic`** — Step 1.3 checks every UX Baseline line on
  each screen a UI epic adds or changes; a FAIL goes through Fix now / Stop and cannot be
  deferred.

### Changed

- **Walking skeleton owns the design system** — for UI products `plan-project` 3A.1 has the
  skeleton install the declared design system, build the app shell, and ship one reference
  screen that proves the baseline UX TORs; no later epic installs a component library.
- **UX Baseline traceability** — `capture-requirements` trace table, quality checklist, and
  summary counts cover UX Baseline lines; brownfield 3B.2 appends TORs for lines added later.
- **`start-epic` carries the UX Baseline** — UI epics compose from the skeleton's shell and
  tokens; middle steps name each screen's four states; `frontend-design` shapes visuals but the
  UX Baseline and tokens take precedence.
- **`wrapup-epic` code review** — checks Security Baseline items and, for UI epics, that
  theme changes live in the token file rather than generated component files.
- **`setup` Final Summary** renumbered to Step 9.

### Fixed

- **CLI dry-run pass** — CLI / Library projects get a stack default (TypeScript on Bun, or the
  named language's toolchain); `start-epic` 11a and the `setup` summary, Recommended Skills
  routing, and Quality Gates questions are gated on UI project types; `capture-requirements`
  infers non-UI when Tool Hygiene is absent.
- **Stale epic-workflow terms** — `start-epic` Step 4 builds the plan from TOR Given/When/Then
  (not "acceptance criteria" / "verification steps"); `plan-project` scope line says "TOR IDs
  covered"; plugin CLAUDE.md drops a machine-specific path.
- **Tracing sidecar knows CLAUDE.md sources** — `TRACING_TEMPLATE.md` gains a `claude_md`
  trace (section + bold line); the Haiku brief never records baseline TORs as orphans.
- **Desktop dry-run pass** — Playwright Electron harness (not `playwright-cli`) for desktop
  verification; UX gate allows a named `N/A`; single accept/override answer for the UX Baseline;
  per-bullet `N/A` for Desktop conventions; in-app About dialog for version exposure; Vitest +
  Playwright Electron instead of `bun test` for desktop.
- **Test directories line** — `setup` writes a Verification & Quality Gates template with a
  space-separated `Test directories` line; `start-epic` and `wrapup-epic` grep every listed
  directory for TOR IDs.
- **Skeleton sizing and prerequisites** — reference screen may be Scenario 1's thinnest real
  screen; skeleton exempt from the TOR-count check; shadcn init prerequisites on the Forge
  template; `discover` §9 stays within the declared design system; unborn-HEAD check in `setup`.
- **Second dry-run pass (CLI + desktop)** — literal `# Tool Hygiene & Operability` banner and
  Haiku reads CLAUDE.md labels; Project type and Version single source of truth are
  declarations, not TOR sources; baseline UX TOR Givens anchor on one reference screen with a
  test-only fault switch; `About` dropped from standard menu roles.
- **Verification & Quality Gates template** — `(UI only)` rows omitted for non-UI projects, a
  `Run the tool` row for CLIs, per-directory test commands, E2E directory listed last; legacy
  CLAUDE.md without a Test directories line prompts once or falls back to `git grep`.
- **Housekeeping** — Fix-now at wrapup removes a successor's duplicate TOR ownership; stub grep
  excludes dependency dirs and the skeleton adds `.gitignore`; Forge scaffold goes through a
  temp dir; `bun.lock` recognised; SQLite default skipped for products without persistence.
- **Third dry-run pass (CLI)** — `git grep --untracked` in the legacy test-directory fallback;
  `start-epic` resolves test directories before plan mode (Step 1 item 4b); the walking
  skeleton's `Run the tool` gate uses the `--version` invocation; test command asked once.
- **Third dry-run pass (desktop)** — Build / Lint defaults for thin answers (Forge `package`
  and `lint`); the skeleton ships a test-only data-directory override and a self-contained E2E
  harness that builds before launching; the wrapup doc-refresh sub-agent no longer waits on a
  confirmation it cannot get.

---

## [1.7.1] — 2026-09-14

### Documentation

- **README "context meter" guidance** — a heavy session is rolled to a fresh one with `/newtask`
  (or your preferred handoff skill); the epic is not split. The 25% rule is the operator's to
  keep, not the planner's to guess.

---

## [1.7.0] — 2026-09-11

Vertical-slice epic formation (Closes #7): epics own whole user-observable capabilities instead
of implementation layers, so no TOR is structurally forced into a deferral.

### Changed

- **`plan-project` Step 3A rewritten** — one walking-skeleton epic (tool-hygiene TORs as the
  thin end-to-end path), then vertical slices clustered by ConOps scenario, seeded one per
  feature file.
- **Whole-capability rule replaces context budgeting** — every TOR must be fully realizable in
  its epic; widen the slice, never split the TOR. Fewest epics that fit; ~4–20 TORs is a sanity
  check, not a target. The 25% / 35% context language is removed.
- **Phases are value milestones** — Foundation / Core / Extend / Harden, named after the
  milestone; dependencies are functional, not architectural.
- **Exclusive TOR ownership** — a TOR in two epics is a Step 6 gap; `status` flags legacy splits.
- **`add` whole-capability check** — an added epic must fully realize each confirmed TOR and
  may not share a TOR with another epic.
- **`plan-project` Step 4 table gains "Layers touched"** so the user can see slices are vertical.

### Documentation

- **README "Vertical slices" section** replaces "Small epics and the context budget"; the
  context meter is watched in `/start-epic`, with `/pause` + `/add` as the split path.
- **`capture-requirements` 3A.1 nudge** — feature files seed epics, so keep them
  capability-shaped, not layer-shaped.

---

## [1.6.0] — 2026-09-11

Verification integrity (Refs #4, Closes #6): implementers disclose deferrals at the source;
wrapup verifies blind, names anything undisclosed, and asks fix-now-or-defer instead of filing.

### Added

- **Deferral gate in `start-epic`** — an unmet TOR stops implementation and asks: fix now,
  defer, or stop, with a mandatory recommendation. No silent narrowing of the Then clause.
- **Defer eligibility** — Defer is allowed only when the Then clause depends on a later epic;
  the successor epic's spec must exist and list the TOR (added if missing). Recorded in a
  `Successor epic` column.
- **Fix-now path in `wrapup-epic` (1.4b)** — a non-PASS TOR may be fixed by the verifier;
  gates and the TOR are re-verified, and the row stays as `FIXED DURING WRAPUP`. 🔧 = fixed.
- **Gate discrepancies are findings** — a quality gate the handoff reports PASS that fails at
  wrapup is a named Code Review finding, regardless of when the failure began.
- **Mandatory Deferrals section** in `epic-<id>-implemented.md`, first after What Was Built;
  `Count: 0` + `None` when empty. Commit body records the count.
- **Mechanical self-checks in `start-epic`** — TOR ID must be greppable in tests; stub-marker
  scans of changed files and the handoff fire the gate.
- **Session guard in `wrapup-epic`** — refuses to run in the conversation that implemented the
  epic; asks for a fresh session.
- **`model: opus` on `wrapup-epic`** — verification runs on a stronger model; a CLAUDE.md
  `Verifier model:` line is informational only.
- **Fix / Defer / Stop step (1.4b)** — each non-PASS TOR is decided by the user before the
  report; a free-text "proceed" is not consent. Waivers record who, date, reason, successor.

### Changed

- **Blind verification** — wrapup locates tests by grep only; implementer handoff opened only
  after every per-TOR verdict is recorded (Step 1.2b).
- **Undisclosed deferral = FAIL** — any non-PASS TOR without an implementer Deferrals row is
  marked `Disclosed: no` with a named `UNDISCLOSED DEFERRAL` row.
- **`PASS WITH EXCEPTIONS` removed** — verdicts are PASS / FAIL / CANNOT VERIFY; epic passes
  only if all TORs pass or are waived. ⚠️ = waived.
- **Deferrals-first reporting** — verification report, completion handoff, and PR body open
  with an identical Deferrals table before the summary.
- **Closing step relabeled "Implementer self-assessment"** — handoff TOR Coverage and
  Verification Results are marked as self-assessment, not trusted by wrapup.
- **Test must mirror the Then** — a passing test that only checks a flag is accepted is FAIL;
  CANNOT VERIFY may not dodge a large fixture.
- **Source issue closes only on full delivery** — PR body uses `Closes #N` when Deferrals
  count is 0, else `Refs #N`; commits always `Refs`.
- **Step 3.4 Outstanding Items is a record only** — lists waived TORs with their successor
  epic and non-TOR review notes; it can no longer originate a deferral.
- **Failing quality gates fail the epic** — each failed gate gets Fix now / Stop at 1.4b;
  gates cannot be deferred.
- **`Closes #N` keys on the waived count** — TORs fixed at wrapup do not keep the source
  issue open.
- **Sidecar `waived:` line** — wrapup records waived TORs; `status` credits coverage to the
  successor epic, not the waiving one.

### Fixed

- **`wrapup-epic` checks out the feature branch first** — sidecar and spec were read before
  checkout, giving a false "start-epic must finish" stop from `develop`.
- **`start-epic` Opening step 2 handles `Implemented` → `In Progress`** — rework after a
  wrapup FAIL is treated as a resumption, no re-announce.

---

## [1.5.1] — 2026-09-04

### Documentation

- **README "Small epics and the context budget" section** — states the epic-sizing principle
  and its rationale (context economy), with the operator-observable signal: ~25% context at plan
  approval, ≤ ~35% tolerated, above that split the epic.
- **`plan-project` Step 3A.3 defines "session-sized"** in context-budget terms and notes that
  TOR heft (doc strings, data tables, reference dependencies) matters, not just TOR count.
  Advisory wording only — no new gate or behavior.

---

## [1.5.0] — 2026-07-14

### Fixed

- **Epic spec `**Status:**` header now stays in sync with the sidecar at every status
  transition.** Previously only the sidecar (`docs/implementation-plan/status/epic-<id>.md`)
  was updated on transitions to In Progress, Implemented, Complete, and Paused — the
  convenience `**Status:**` header in the spec file was never written back, causing it to
  drift out of sync over time (e.g. a spec still reading "Not Started" while its sidecar
  said "Complete"). `start-epic`, `wrapup-epic`, and `pause` now rewrite the spec header
  alongside the sidecar on every transition, and include the spec file in the paths staged
  for commit.
- **Commit Gate added to `discover` and `plan-project` before any merge/push instructions.**
  Both skills explicitly avoid auto-committing ("Do NOT commit — leave that for the user to
  decide"), but `discover`'s "Solo merge"/"Team PR" paths and `plan-project`'s "Recommended Next
  Steps" printed ready-to-paste `git merge`/`git push` commands with nothing bridging the gap —
  those commands only act on what is committed, and the whole `discover` → `capture-requirements`
  → `plan-project` chain can leave several stages of work uncommitted on the same `docs/` branch.
  Both skills now run a `git status` check immediately before presenting merge/push instructions
  and, if the tree is dirty, offer to commit (with a drafted message, editable, or declinable) via
  `AskUserQuestion` before proceeding — modeled on the equivalent commit step `quick-fix` already
  had. `capture-requirements` needed no change: it never prints merge instructions itself.
  `plan-project`'s gate only prints commands for the user to run manually, so declining to commit
  is safe there. `discover`'s "Solo merge"/"Team PR" paths execute the merge/push themselves,
  though, so those paths now unconditionally re-check `git status` immediately before that
  execution — regardless of which Commit Gate option was picked, since even "commit with this
  message" only stages the files this session wrote (never `git add -A`) and can leave unrelated
  pre-existing changes dirty — and require an explicit "proceed anyway" if still dirty, closing a
  window where the skill would merge or push ahead of a shown warning and silently leave
  uncommitted docs out of what shipped.

---

## [1.4.0] — 2026-05-08

### Changed (BREAKING for skill names)

- **Renamed `/peak-workflow:start` → `/peak-workflow:start-epic`** and **`/peak-workflow:wrapup` → `/peak-workflow:wrapup-epic`.**
  The original names were ambiguous for newcomers — `/start` reads as "start the project" but
  actually meant "start working on an epic." The new names are self-describing.
  Trigger phrases ("start epic", "wrapup epic", "let's work on epic N") are unchanged.
  Existing handoff files and CHANGELOG entries that reference the old skill names are left
  as historical record.

### Added

- **`/peak-workflow:new-project` skill.** Front-door router for newcomers. Detects project
  state (greenfield, brownfield epic-workflow project, or existing peak-workflow project) and
  dispatches to the correct entry point via the Skill tool. Writes no state files; mirrors the
  dispatch pattern of `/peak-workflow:triage`.

### Documentation

- **README rewritten with newcomer-first ordering.** Greenfield Quick Start, "Where do I
  start?" callout, and project-state-rooted mermaid promoted to the top. Reference content
  (artifact hierarchy, TOR format, epic spec structure) moved below the onboarding flow.
  Skills table grouped by lifecycle phase rather than flat list.

---

## [1.3.0] — 2026-05-04

### Added

- **`setup` skill — `Tool Hygiene & Operability` audit and CLAUDE.md section.** Setup now
  audits CLAUDE.md for a `Tool Hygiene & Operability` section that declares the project's
  load-bearing tool-hygiene mechanisms — five categories driven by project type
  (CLI tool / Web app / Service or API / Library / Hybrid):
  - Version exposure to the user (mechanism varies: `--version` flag for CLIs,
    `/version` endpoint + footer for web apps, `__version__` for libraries, etc.)
  - Version stamped at log startup (universal)
  - Version single source of truth (one authoritative file)
  - Logging convention (levels, format, configuration location)
  - Exit code convention (CLI / Hybrid only)
  - stdout / stderr discipline (CLI / Hybrid only)
  - Error-message standard (problem + next user action)

  When `setup` finds the section missing, it prompts the user for each line and writes the
  section into CLAUDE.md. The section is consumed by `/peak-workflow:capture-requirements`
  to derive baseline TOR requirements automatically.

- **`setup` skill — `Security Baseline` static section.** Setup now audits CLAUDE.md for a
  `Security Baseline` section covering the load-bearing negative invariants that are NOT
  derived as TORs (because "do not X" is hard to verify by Given/When/Then):
  - No `shell=True` / `eval` with user input
  - No logging of secrets or PII
  - No secrets committed to the repo

  The section is written verbatim — not customized per project — and is reviewed by
  `/peak-workflow:start` and `/peak-workflow:wrapup`, not derived as TORs.

- **`setup` skill — Step 7: Audit Repo Hygiene Files.** New step that audits the load-bearing
  repo-root files and CI / build artifacts that mature projects maintain:
  - `README.md` — detect-and-stub (offers a stub with project-type-aware install / quick-start)
  - `CHANGELOG.md` — detect-and-stub (Keep-a-Changelog 1.1.0 format)
  - `LICENSE` — detect-and-warn (legal artifact; not auto-generated)
  - `.gitignore` — detect file presence; on `WEAK`, surface missing high-signal entries
    (`.env`, build/dependency dirs by stack, editor / OS files)
  - CI configuration — detect across GitHub Actions, GitLab CI, CircleCI, Azure Pipelines,
    Bitbucket Pipelines, Jenkins; warn if absent
  - Lockfile — detect by tech stack (npm/yarn/pnpm/bun for Node, poetry/uv/pipfile for
    Python, Cargo for Rust, go.sum for Go, etc.); warn if absent

  Items that carry legal weight or must come from the build toolchain (LICENSE, CI config,
  lockfile) are detect-and-warn only; setup does not auto-create them.

- **`capture-requirements` Step 3A.2.1: Baseline Tool Hygiene TORs.** New sub-step that
  reads the `Tool Hygiene & Operability` section of CLAUDE.md and ensures at least one TOR
  requirement covers each active (non-`N/A`) line. Default shall-statement forms are
  provided for both CLI and web-app project types; project-specific declarations in
  CLAUDE.md override the defaults. Baseline TORs are placed in the most appropriate
  functional-area feature file (typically the first — `01-cli`, `01-app`, etc.) and lead
  the file's TORs.

- **`capture-requirements` Step 4: Tool Hygiene rows in the trace table.** Each active
  Tool Hygiene line in CLAUDE.md is enumerated as a trace-table input row, ensuring it
  maps explicitly to one or more TOR IDs.

- **`capture-requirements` Step 5: Tool Hygiene coverage quality check.** New quality check
  rejects a capture run that leaves any active Tool Hygiene line uncovered.

### Changed

- **`capture-requirements` Step 1: Load Context** — explicitly captures the
  `Tool Hygiene & Operability` and `Security Baseline` sections from CLAUDE.md. If the
  Tool Hygiene section is missing, the skill warns and asks whether to continue without
  baseline TORs or stop and run `/peak-workflow:setup` first. Existing projects that
  pre-date v1.3.0 are not blocked.

- **`capture-requirements` Step 7: Present Summary** — adds two new lines to the
  "By the Numbers" output: baseline tool-hygiene TOR count, and Tool Hygiene lines
  covered out of total.

### Notes

- v1.3.0 is **non-breaking** for existing projects. Projects that have not yet run setup
  with the v1.3.0 audit can continue to use `/peak-workflow:capture-requirements` without
  baseline TORs (warn-and-continue path). Re-run `/peak-workflow:setup` to add the
  `Tool Hygiene & Operability` and `Security Baseline` sections, then re-run capture to
  pick up baseline TORs.

- The `Security Baseline` section is universal and not customized. It is loaded into
  every session via CLAUDE.md and is reviewed during `/peak-workflow:start` and
  `/peak-workflow:wrapup` rather than verified by TOR Given/When/Then — TORs verify
  positive observable behavior, and "do not X" invariants are a poor fit for that shape.

---

## [1.2.0] — 2026-05-04

### Changed

- **`capture-requirements` FEATURE_TEMPLATE.md** — restructured to make the
  "one artifact, two roles" principle explicit. The Scenario title is now stated as the
  formal `shall` statement (the requirement) and the Given/When/Then is stated as its
  verification procedure (the test case). No separate `Requirement:` or `Verification:`
  fields are introduced — the existing Gherkin shape carries both roles. Adds:
  - A "Core Principle" section explaining the requirement-and-test-in-one-artifact discipline
    in the spirit of DO-330 TQL-5.
  - A "Gherkin Subset Used" table that explicitly lists encouraged features
    (Doc Strings `"""`, Data Tables, inline `# Note:` blocks, section banner comments) and
    excluded features (Tags, `Background:`, `Rule:`, `Scenario Outline` / `Examples:`).
  - A worked CLI example demonstrating Doc Strings for multi-line config content and a Data
    Table for tabular expected output.
  - Explicit guidance that step vocabulary stays generic plain English in the template, while
    application-specific dialect emerges over time as the project's test step library matures
    — particularly when a structured logger is part of the application.

### Added

- **PM persona principle: shall-form Scenario titles** — `capture-requirements` Step 3A.2 now
  states that the Scenario title carries the full shall statement and is the formal
  requirement, with the Given/When/Then as the verification procedure.
- **Quality check: shall-form titles** — Step 5 verifies that every Scenario title (after
  the `[TOR-NN-XXXXXXX]` tag) is a full sentence containing the word `shall`. Fragments,
  bare noun phrases, and weakened modal verbs (`should` / `will` / `may` / `must` / `can`)
  in the normative slot are rejected.
- **Quality check: Gherkin subset enforcement** — Step 5 rejects use of `@tags`,
  `Background:`, `Rule:`, and `Scenario Outline` / `Examples:` in feature files.

### Notes

- Existing `.feature.md` files in projects that already follow the convention require no
  migration — the change is a clarification of the convention, not a breaking change to the
  artifact format. New feature files written by `capture-requirements` will use the richer
  Gherkin subset (Doc Strings, Data Tables, inline `# Note:` blocks) where it adds clarity.

---

## [1.1.0] — 2026-05-01

### Added

- **New skill: `migrate-from-epic-workflow`** — one-shot migration from an epic-workflow
  project (v2.5.0 layout) to peak-workflow format. Derives a formal TOR requirements baseline
  using a hybrid strategy: PM-persona derivation from vision/ConOps first, then
  oldest-to-latest reconciliation against existing epic acceptance criteria (latest epic
  wording overrides ConOps where they conflict). Transforms Not-Started epic specs from
  Acceptance Criteria format to Requirements Anchors table format. Updates all status sidecars
  with the `requirements:` field. Updates CLAUDE.md and `docs/implementation-plan/README.md`
  to reference peak-workflow commands. Creates `docs/requirements/README.md`. Falls back to
  epic-criteria-only derivation when vision/ConOps are missing or skeleton. Non-destructive
  (In-Progress, Paused, Implemented, and Complete epics are untouched), atomic (single
  revertable commit via `git revert HEAD`), and idempotent (exits cleanly on already-migrated
  projects). Invokes Haiku sub-agent for tracing sidecars with migration-specific `migration_source`
  extension recording which epic acceptance criterion confirmed or refined each TOR ID.

---

## [1.0.4] — 2026-04-30

### Fixed
- triage: HEAVY branch note clarified
- triage: HEAVY passes args to discover
- capture-requirements: brownfield gate

---

## [1.0.3] — 2026-04-30

### Fixed
- wrapup: HANDOFF_TEMPLATE step ref
- setup: CLI build step wording
- discover: stale epic-workflow ref

---

## [1.0.2] — 2026-04-30

### Fixed
- setup: CLI-aware env interview
- wrapup: renumber steps 1.3–1.5
- plan-project: brownfield tag leak
- discover: CLI design notes

---

## [1.0.1] — 2026-04-30

### Fixed
- setup runs before discover
- docs/ merge commands added
- branch name format guidance
- grouping review gate
- clearer ship-or-continue
- ceremony overhead note
- quality gate cmd check
- wrapup: handoff fallback
- status prompts added
- TOR mismatch → prompt

---

## [1.0.0] — 2026-04-29

**INITIAL RELEASE — peak-workflow forked from epic-workflow v2.5.1 with a full
requirements-driven development overhaul.** Projects new to peak-workflow start fresh;
there is no automated migration from epic-workflow because the artifact sets differ
fundamentally (epic-workflow projects should remain on epic-workflow).

### Added

- **New skill: `capture-requirements`** — fully autonomous skill that derives Gherkin-style
  TOR requirements from `product-vision.md` and `concept-of-operations.md`. Main agent
  adopts a seasoned-PM persona (user emotional journey, stakeholder expectations, target
  audience, holistic product thinking) to author `.feature.md` files. Haiku sub-agent
  verifies traceability and writes `.feature.tracing.json` sidecars. Greenfield and
  brownfield modes. Operates on a `docs/{task-short-name}` branch — never runs on
  `develop` / `main` / `master` directly. Produces a self-check trace table mapping every
  ConOps scenario step and PV section to at least one TOR ID.

- **New artifact: `docs/requirements/*.feature.md`** — Gherkin feature files containing
  `Feature:` / `Scenario:` / Given-When-Then blocks. TOR ID format is
  `TOR-{NN}-{XXXXXXX}` where `{NN}` is the 2-digit zero-padded feature file number
  (stable and append-only once assigned; never renumbered) and `{XXXXXXX}` is a
  7-character random alphanumeric suffix (parallel-safe, same generation method as epic
  IDs). TOR IDs are immutable once merged to develop — they are foreign keys referenced
  by epic specs, handoffs, and tests.

- **New artifact: `docs/requirements/*.feature.tracing.json`** — static JSON sidecar per
  feature file, written by the Haiku sub-agent. Maps each TOR ID to its upstream sources:
  vision section (with paraphrase) and ConOps scenario step (with paraphrase). Static
  after written; updated only when requirements themselves change (a change-control event,
  not an epic implementation event). Coverage gaps (orphan requirements with no upstream
  source; uncovered ConOps steps) are recorded under `coverage_gaps`.

- **Epic sidecar `requirements:` field** — the per-epic status sidecar
  (`docs/implementation-plan/status/epic-<id>.md`) gains a `requirements:` line listing
  the TOR IDs the epic is responsible for implementing. Replaces the implicit
  acceptance-criteria-only tracking. Requirements coverage for the whole project is derived
  dynamically by cross-referencing all sidecar `requirements:` fields against all TOR IDs
  in the feature files.

- **New branch family: `docs/{task-short-name}`** — the full planning sequence (`discover`
  → `capture-requirements` → `plan-project` → `add`) operates on a single cohesive
  `docs/` branch. The merge of that branch to develop (solo or team PR) is the approval
  gate for the requirements and plan as a unit. Anything on `develop` is guaranteed
  approved. `discover` creates the branch if on the base branch; subsequent skills in the
  same planning session detect and continue on the existing `docs/` branch.

- **Requirements Coverage panel in `/peak-workflow:status`** — new dashboard panel after
  Phase Progress. Shows TOR IDs in each lifecycle state: Specified (no epic), Planned
  (epic Not Started), In Progress, Implemented (pending verification), Verified (Complete),
  and Paused. Reports overall requirements baseline coverage percentage.

- **Requirements Anchor reconciliation in `start` and `wrapup`** — before planning or
  verifying, both skills check that every TOR ID in the epic spec's Requirements Anchors
  table still exists in the cited feature file with a matching scenario. A missing or
  substantively-modified TOR surfaces as a discrepancy the user must resolve before
  implementation or verification continues.

- **`docs/requirements/README.md` stub** — `/peak-workflow:setup` creates this file when
  initializing a new project, explaining the requirements-baseline conventions
  (append-only, immutable IDs, change-control for modifications).

### Changed

- **BREAKING — Epic spec structure.** The `## Vision & Scenario Anchors`, `## At
  Completion, a User Can`, `## Acceptance Criteria`, and `## Verification` sections are
  removed from all epic specs. Replaced by a single `## Requirements Anchors` section: a
  table listing each TOR ID the epic implements, its feature file path, and its scenario
  title. The TOR ID **is** the acceptance criterion; the Given/When/Then in the feature
  file **is** the verification procedure. Sections that remain: header lines, Description,
  Key Components.

- **BREAKING — Acceptance criteria are no longer authored alongside epic specs.** New
  requirements must be captured via `/peak-workflow:capture-requirements` on a `docs/`
  branch before they can be referenced in an epic spec. `/peak-workflow:add` prompts the
  user to select which existing TOR IDs the new epic covers.

- **`/peak-workflow:wrapup` verifies Given/When/Then, not prose criteria.** For each TOR
  ID in the Requirements Anchors table, the independent reviewer reads the feature file's
  Given/When/Then, locates the test the implementer wrote, runs it, and independently
  inspects source code to confirm the implementation actually realizes the requirement.
  A passing test that does not exercise the requirement is a FAIL. The old Step 1.3
  "Verify Verification Section" is removed (subsumed into TOR-driven Step 1.2). The
  verification report Counts line is now "TOR Requirements: X/Y PASS".

- **`/peak-workflow:start` plan template — tasks are user stories per TOR ID.** Plan
  opening item 4 creates one task per TOR ID (or per small group of closely-related TORs
  from the same feature file). Each task's subject is the TOR's scenario title; its
  description includes the full Given/When/Then. The task tool layer is the user-story
  decomposition of the epic. The plan's middle steps explicitly name which TOR ID(s) each
  step implements.

- **`/peak-workflow:discover` operates on a `docs/` branch.** Added Step 0 branch guard:
  if on `develop` / `main` / `master`, prompts for a task short name and creates
  `docs/{task-short-name}`. Added Step 6 ship option at the end (continue into
  `capture-requirements`, or solo/team merge if this is a vision-only update). Updated
  next-step pointer to `capture-requirements` (not `plan-project`).

- **`/peak-workflow:plan-project` reads feature files.** Step 1 loads all
  `docs/requirements/*.feature.md` and `.feature.tracing.json` files. Gated: if
  `docs/requirements/` is empty or missing, the skill stops and directs the user to run
  `capture-requirements` first. Epic formation in Step 3A/3B is now TOR-driven (group
  TOR IDs into session-sized epics) rather than ConOps-scenario-driven. Step 6 self-check
  traces TOR IDs → epics (not ConOps steps → acceptance criteria). Step 7 updates
  CLAUDE.md to also reference `docs/requirements/`.

- **`/peak-workflow:triage` rubric updated for requirements awareness.** Step 1 loads
  feature files. HEAVY now means the request requires new or modified TOR IDs (vision,
  ConOps, or requirements baseline change). EPIC now means the request implements existing
  TOR IDs or a cohesive group of currently-unimplemented TOR IDs. TRIVIAL now means the
  request fixes a bug in an already-implemented TOR without changing the requirement.
  HEAVY dispatch message updated to include `capture-requirements` in the sequence.

- **All skill cross-references renamed** — `/epic-workflow:*` → `/peak-workflow:*`
  throughout all skill files, Layout Guard messages, triage dispatch commands, and
  documentation.

- **`/peak-workflow:pause` disambiguation check updated** — uses the Requirements Anchors
  table (TOR IDs) instead of prose acceptance-criteria checkboxes to determine if an epic
  is potentially ready for wrapup. Handoff template sections renamed to "TOR IDs
  Completed / In Progress / Not Started".

- **`/peak-workflow:quick-fix` "What NOT to Do" updated** — explicitly prohibits
  modifying `.feature.md` or `.feature.tracing.json` files. Quick-fixes implement bugs in
  code covering existing TOR requirements; they do not change the requirement itself.

- **`/peak-workflow:refresh-docs` clarified** — requirements live in feature files, not
  in `architecture.md` or `design-notes.md`. The refresh-docs skill does not touch the
  requirements baseline.

- **`/peak-workflow:setup` updated** — audit checklist includes a "Peak Workflow" section
  referencing all peak-workflow commands including `capture-requirements`. Setup creates
  the `docs/requirements/README.md` stub if the directory does not exist.

### Removed

- `## Vision & Scenario Anchors` section in epic specs (replaced by Requirements Anchors).
- `## At Completion, a User Can` section in epic specs (semantically captured by Gherkin
  Scenarios in feature files).
- Prose `## Acceptance Criteria` checkboxes in epic specs.
- Prose `## Verification` section in epic specs (Quality Gates from CLAUDE.md continue to
  apply universally; per-epic verification is now TOR Given/When/Then driven).
- `/peak-workflow:wrapup` Step 1.3 "Verify Verification Section" (merged into TOR-driven
  Step 1.2).

### Migration from epic-workflow

There is no automated migration tool. The artifact sets diverge fundamentally. Recommended
manual transition for a project that wants to adopt peak-workflow alongside existing
epic-workflow work:

1. Keep in-flight epic-workflow epics on epic-workflow until they complete.
2. When ready, install peak-workflow alongside epic-workflow in the same project.
3. Run `/peak-workflow:discover` (brownfield mode) to refresh vision and ConOps.
4. Run `/peak-workflow:capture-requirements` to derive the TOR baseline.
5. New work uses `/peak-workflow:plan-project`, `/peak-workflow:add`, `/peak-workflow:start`.
6. Old epic-workflow specs and handoffs remain as historical record.

---

## [2.5.1] — 2026-04-27 (inherited from epic-workflow)

### Fixed

- **`start` skill: plan mode override in auto mode** — Step 4 now explicitly states it is mandatory regardless of any active auto mode, continuous execution, or "prefer action" instruction. Added rationale (the plan gate catches architectural errors before wrong code is written). Step 5 now requires explicit user approval before exiting plan mode, eliminating the ambiguous "exit plan mode and execute" phrasing that could be read as skipping the gate entirely.

---

## [2.5.0] — 2026-04-25

**BREAKING — requires `/epic-workflow:migrate-2.5` on existing projects.**

### Added

- **New skill: `migrate-2.5`** — one-shot migration from the legacy single `index.md` layout to the v2.5.0 per-phase indexes + status sidecars layout. Parses the legacy status table, writes one `phase-*/index.md` per phase, writes one `status/epic-<id>.md` sidecar per epic, extracts prose to `README.md`, and replaces `index.md` with a thin stub. Single commit for atomic rollback via `git revert`. Idempotent — safe to re-run.

### Changed

- **BREAKING — Implementation plan layout.** The single `docs/implementation-plan/index.md` that all skills read and wrote is the primary source of merge conflicts on multi-branch projects. v2.5.0 eliminates this by splitting it into:
  - `docs/implementation-plan/phase-N-*/index.md` — one append-only file per phase, containing only `| Epic | Name | Dependencies |`. Never written during status transitions.
  - `docs/implementation-plan/status/epic-<id>.md` — one per-epic sidecar with four key:value lines (`status`, `implemented`, `completed`, `handoff`). Each branch owns only its own sidecar, so status transitions never produce merge conflicts.
  - `docs/implementation-plan/README.md` — human prose (lifecycle diagram, Quick Start). Skills never write to it.
  - `docs/implementation-plan/index.md` — replaced with a thin stub pointing at the above. Skills do not read or write it after migration.

  The hand-maintained dependency graph is discarded; `/epic-workflow:status` regenerates it on demand from phase indexes.

- **Layout guard added to every skill (except `migrate-2.5`).** Each skill now checks for the legacy status table header at startup and stops with a "run `/epic-workflow:migrate-2.5` first" message if found. Skills do not dual-read old and new layouts.

- **`add`**: Step 7 rewritten — appends row to `phase-N-*/index.md`, creates `status/epic-<id>.md` with `status: Not Started`. No dependency graph maintenance.
- **`discover`**: Step 1.3 rewritten — globs `status/epic-*.md` sidecars to detect brownfield state instead of reading `index.md`. Step 2B reads phase indexes for "what has been built" context.
- **`pause`**: Step 1 rewritten — globs sidecars to find the In Progress epic. Step 4 rewritten — writes `status: Paused` + `handoff:` link to the sidecar instead of editing `index.md`.
- **`plan-project`**: Step 2 detection rewritten — checks for phase index files instead of `index.md`. Step 5.3 rewritten — greenfield creates phase indexes + sidecars + `README.md` + stub `index.md`; brownfield appends to existing phase indexes + creates new sidecars.
- **`quick-fix`**: Layout guard only (already didn't touch `index.md`).
- **`refresh-docs`**: Step 1.2 rewritten — globs `status/epic-*.md` and greps for Complete/Implemented status instead of reading `index.md`.
- **`setup`**: Layout guard added at Step 7 — detects legacy layout and prints a one-line "run migrate-2.5" hint when found.
- **`start`**: Step 1.2 rewritten — finds the epic's phase index via grep, reads dependency IDs from the phase index, reads dependency sidecars for status verification. Step 2 verifies deps against sidecars. Recovery check reads the sidecar instead of `index.md`.
- **`start/PLAN_TEMPLATE.md`**: Opening item 2 ("Update status to In Progress") and closing "Mark as Implemented" step rewritten to edit the `status/epic-<id>.md` sidecar instead of `index.md`.
- **`status`**: Steps 1–3 rewritten — globs all phase indexes and all sidecars, assembles the dependency graph and status counts on the fly. No longer reads `index.md` at all.
- **`triage`**: Step 1.4 rewritten — reads phase indexes instead of `index.md` for project context.
- **`wrapup`**: Step 1.1.2 rewritten — reads epic's sidecar for status gate instead of `index.md`. Step 2.2 rewritten — writes `status: Complete`, `completed:`, and `handoff:` to the sidecar. Phase 3 rewritten — globs all phase indexes + sidecars to assemble dependency graph.

### Migration

Run `/epic-workflow:migrate-2.5` once per project after updating to v2.5.0. The migration:
- Reads the legacy `index.md` status table
- Writes one `phase-*/index.md` per phase + one `status/epic-*.md` per epic
- Extracts the preamble prose to `docs/implementation-plan/README.md`
- Replaces `index.md` with the thin stub
- Commits everything atomically (`git revert <hash>` rolls back)

To roll back: `git revert <migration-commit-hash>`, then downgrade to v2.4.0.

---

## [2.4.0] — 2026-04-25

### Changed

- **`setup` + `refresh-docs`: removed `Document Version` / `Date` / `Status` header block from `architecture.md` and `design-notes.md`.** These three fields were the primary cause of merge conflicts when multiple feature branches tried to merge back to `develop` — every `refresh-docs` run bumped them, creating a conflict on every merge. Git history already tracks when a file changed and by whom, making the fields redundant. Removed from both the stubs that `setup` writes and from the rewrite instructions in `refresh-docs`. Existing projects can delete the header block from their docs manually and will see no further conflicts from that source.

---

## [2.3.0] — 2026-04-25

### Changed

- **`wrapup`: efficiency pass parallel to v2.2.0 `start`.** Same categories of
  redundant context loads carried over from `start` reviews:
  - **Drop the `CLAUDE.md` re-read** — Step 1.1 item 1 now points at the
    in-context copy instead of issuing a `Read` call.
  - **Narrow the Step 1.1 `index.md` read** — item 2 now `grep`s for the epic's
    row and reads only that line via `offset` / `limit`. The full index is
    read once in Phase 3 where the dependency-graph walk actually needs it,
    eliminating the prior duplicate read.
  - **Conditional `architecture.md` and `design-notes.md` reads** — Step 1.1
    item 7 now loads each only when the epic touches a relevant surface (IPC,
    schema, cross-cutting decisions). Localized UI / copy changes skip both.
    Step 1.5 code review consistency check is now scoped to whichever doc was
    loaded; if neither was, it records "no architectural surface affected"
    instead of citing files it never opened.
  - **Reliable branch-existence check** — Step 1.1 item 9 now prescribes
    `git show-ref --verify --quiet refs/heads/feature/epic-<id>-<short-name>`
    (exit 0 = exists), with the legacy `feat/epic-N` fallback gated on the
    same test. Replaces the prior reliance on `git checkout` failing silently
    or `git branch --list … && echo` (which always exits 0).
- **`wrapup`: forward-looking anchor fast-path.** Step 1.1 item 5 now opens
  with the same pre-check as `start` v2.2.0 — anchors whose paraphrase
  describes future state are recorded as "no conflict, source updates pending
  at close-out" without opening source docs. Full source-vs-paraphrase
  comparison runs only on anchors that make a substantive claim about
  *current* product behavior.
- **`wrapup`: handoff and PR body templates extracted.** The completion
  handoff template (Step 2.1, ~40 lines) and team-mode PR body template
  (Step 5b, ~30 lines) used to be embedded inline and re-transcribed verbatim
  every run. They now live in
  `plugins/epic-workflow/skills/wrapup/HANDOFF_TEMPLATE.md` and
  `plugins/epic-workflow/skills/wrapup/PR_BODY_TEMPLATE.md`. The skill body
  references them; future template tweaks happen in one place. The PR body
  template also notes that "What Was Built" content is already in memory from
  Step 2.1's handoff write — reuse it rather than re-reading the handoff file
  from disk.

---

## [2.2.0] — 2026-04-25

### Changed

- **`start`: efficiency pass on context loading.** Three independent field runs
  (one Opus, two Sonnet) converged on inefficiencies in Step 1's unconditional
  reads. This release targets the high-consensus wins:
  - **Drop the `CLAUDE.md` re-read** — `CLAUDE.md` is already injected into
    every conversation turn via system context. Step 1 item 1 now points at the
    in-context copy instead of issuing a `Read` call.
  - **Narrow the `index.md` read** — Step 1 item 2 now `grep`s for the epic's
    row and reads only that line plus dependency rows via `offset` / `limit`,
    rather than reading the full ~650-line index.
  - **Scope `docs/reference/` reads** — Step 1 item 12 now scans the spec for
    explicit `docs/reference/...md` links and reads only those. Bulk-reading
    the directory is removed; many reference files are dense (e.g., 1,300-line
    algorithm specs) and most epics touch only a slice.
  - **Conditional `architecture.md` and `design-notes.md` reads** — Step 1
    items 10–11 are now conditional on whether the epic touches cross-cutting
    concerns (IPC, schema, etc.) or raises a decision the design notes might
    have addressed. Localized UI / copy changes skip both.
- **`start`: forward-looking anchor fast-path.** Step 1 item 6 now opens with a
  pre-check: anchors whose paraphrase explicitly describes future state ("will
  be …", "after this epic", "needs updating when this epic ships") are
  recorded as "no conflict, source updates pending at close-out" without
  opening source docs. Full source-vs-paraphrase comparison runs only on
  anchors that make a substantive claim about *current* product behavior.
- **`start`: reliable branch existence check.** Step 3 and the lifecycle
  template now prescribe `git show-ref --verify --quiet
  refs/heads/feature/epic-<id>-<short-name>` (exit 0 = exists). The previous
  ad-hoc `git branch --list … && echo "exists"` pattern always exited 0 and
  produced false positives on missing branches.
- **`start`: lifecycle template extracted to `PLAN_TEMPLATE.md`.** Step 4 used
  to embed ~50 lines of opening / closing prose inline; the LLM transcribed
  those verbatim into every plan. The opening and closing steps now live in
  `plugins/epic-workflow/skills/start/PLAN_TEMPLATE.md`. The skill body is
  shorter, and future template tweaks happen in one place.
- **`start`: task granularity guidance.** Plan opening item 4 now creates one
  task per **logical work block** (typically 5–10 tasks), grouping fine-grained
  acceptance criteria, and issues a single batched `TaskCreate` call. The
  prior "one task per acceptance criteria item" rule produced noisy task lists
  without improving execution.
- **`start`: closing-step permission and deviation cleanup.** The "Reconcile
  spec" closing step no longer re-prompts for permission to write the handoff
  or edit the spec — plan approval already authorizes both. When the
  implementation tracks the spec 1:1 with no deviations, the in-place
  checkbox edits are skipped (the index "Implemented" status is the source of
  truth) and only the handoff file is written.
- **`start`: GitHub announce short-circuit.** When Step 1 captures no source
  issue, the plan's announce item collapses to the single line `GitHub
  announce: SKIP — no source issue` rather than transcribing the full
  conditional block.

### Added

- **`start`: pre-flight scan for new artifacts.** New Step 1 item 5 greps the
  spec for the literal strings `NEW component` and `NEW spec`, surfacing
  matches as explicit "create file X" plan items so new files are named
  upfront rather than discovered mid-implementation.
- **`start`: pre-flight E2E regression audit.** New Step 1 item 13 — when the
  project has an E2E test directory and the epic's key components include UI
  modules likely referenced there, `grep -rl` for each component captures
  matching specs. The plan's middle section gets an explicit "update
  regression specs: …" item so they ship alongside the implementation rather
  than break at the verification gate. No-ops on projects without an E2E
  directory.
- **`start`: IPC / dev-server verification caveat.** The closing "Satisfy
  verification" step now warns that `playwright-cli` against a dev-server-only
  render harness (e.g., Vite for an Electron app) cannot exercise the data
  path on IPC- or backend-dependent surfaces — the project's E2E suite must be
  used for those, with `playwright-cli` reserved for pure render / style
  verification. Phrased conditionally so it no-ops on non-Electron consumers.

---

## [2.1.0] — 2026-04-23

### Added

- **Vision & Scenario Anchors section in epic specs** — `/add` and `/plan-project` now
  write a `## Vision & Scenario Anchors` section into every new epic spec (after
  Description, before "At Completion, a User Can"). It cites specific
  `product-vision.md` sections and `concept-of-operations.md` scenario steps with a
  1–2 sentence paraphrase of intent per bullet. `/start` (new Step 1 item 5) and
  `/wrapup` (new Step 1.1 item 5) read the section first and reconcile each paraphrase
  against its source. If a paraphrase conflicts with the source, neither text is
  privileged — the skill surfaces the discrepancy to the user and asks which represents
  current intent. Wrapup records the reconciliation outcome in a new "Anchor
  Reconciliation" section of the Phase 1 Verification Report. Legacy specs without an
  Anchors section are grandfathered.
- **Self-Check step in `/add`** (new Step 8) and **`/plan-project`** (new Step 6) — a
  post-write trace pass that enumerates every input requirement (user description,
  GitHub issue body, vision/ConOps touchpoints, brownfield changelog entries,
  negotiation adjustments) and maps each to the output spec sections that capture it.
  Produces a visible `Input → Output Trace` table with Explicit (Y/N) and Ambiguous
  (Y/N) columns; any gap triggers a remediation edit and re-run. Final passing table
  is printed as part of the step's summary so users and future reviewers can audit
  input coverage.
- **GitHub issue comments on work start and PR open** — when an epic or quick-fix has
  a linked GitHub issue (`**Source:** Issue #<N>` on epics, resolved issue number on
  quick-fixes):
  - `/start` posts a "work has started on branch X" comment when status transitions
    from Not Started / Paused → In Progress (skipped on resumption of an already
    In Progress epic).
  - `/wrapup` team mode posts the PR URL to the issue after `gh pr create` succeeds.
  - `/quick-fix` team mode does the same after its `gh pr create`.

  All three are gated on `gh auth status` succeeding; failures print a warning and
  continue (the comment is a courtesy, not a blocker). Solo mode skips the PR-open
  comment on wrapup and quick-fix since there is no external URL to link to; `/start`
  still fires its announcement regardless of ship mode.

### Changed

- **Discovery changelog filename and location.** `{TIMESTAMP}` in the brownfield
  `/discover` output is now defined as a second-granularity UTC timestamp
  (`date -u +%Y-%m-%d-%H%M%S`), e.g. `discovery-changelog-2026-04-23-174205.md`.
  Day granularity was not sufficient when two developers ran `/discover` on different
  machines the same day. `/plan-project` is updated to match:
  - Reads from `docs/product-vision-planning/changelogs/` (was the stale
    `.discovery-changelog.md` at the repo root, a leftover from v1.6.0's move).
  - Globs `discovery-changelog-*.md` and filters out anything ending in `.processed`.
  - If it finds two or more unprocessed changelogs it **refuses to plan**, lists them,
    and asks the user to reconcile. Silent merging is not attempted — losing intent
    that way is worse than pausing for a human.
  - Archival appends `.processed` to the consumed file instead of re-timestamping —
    the original discovery timestamp is preserved.

---

## [2.0.0] — 2026-04-22

### Added

- **New skill: `triage`** — advisory routing for incoming GitHub issues or ad-hoc
  requests. Sizes the request against product vision and ConOps, then presents one of
  three verdicts (HEAVY / EPIC / TRIVIAL). For EPIC and TRIVIAL, offers ask-and-dispatch
  via the Skill tool (invokes `/add` or `/quick-fix` directly on user confirm). For
  HEAVY, prints the commands to run in a fresh session. Accepts a GitHub issue number
  (loaded via `gh issue view`) or free-text description. Writes no state files.
- **New skill: `quick-fix`** — lightweight path for trivial items (bugs, copy changes,
  small enhancements). Creates a `hotfix/issue-<N>-<slug>` branch, runs a plan-mode
  implementation with applicable quality gates, and ships via prompted solo/team mode.
  Does not update `implementation-plan/index.md`; quick-fixes are commit-level records.
- **Issue-number persistence across the epic chain** — when `/triage` loads a GitHub
  issue and routes to the EPIC path, the issue number now flows through to the epic
  spec (as a `**Source:** Issue #<N>` header line), `/start` commit trailers
  (`Closes #<N>`), `/pause` commit trailers (`Refs #<N>`), and `/wrapup` team-mode PR
  body (`Closes #<N>`). Existing integer-IDed epics without a `Source:` line are
  unaffected.
- **Verification narrative in `/wrapup` and `/quick-fix`** — team-mode PR bodies and
  the wrapup handoff now include a Highlights list (✅ pass / ⚠️ pass-with-exceptions /
  ❌ fail), a Conclusion paragraph explaining why the verification is sufficient, and
  a Manual verification disclosure (Yes/No with user-authored description) prompted
  via `AskUserQuestion` during wrapup Phase 2 and quick-fix before ship. The counter
  strip (`Acceptance Criteria: X/Y PASS`, etc.) is preserved at the top for quick
  skim.

### Changed

- **BREAKING — Epic ID format.** New epics created from v2.0.0 onward use a 7-character
  random alphanumeric ID (generated via `LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 7`,
  regenerated if all-digit) instead of a monotonically incrementing integer. This
  eliminates collisions when multiple developers run `/add` in parallel. All skills now
  parse both formats: existing integer-IDed epics (e.g. `Epic 7`, `Epic 6.5`) are
  preserved as-is. Affected surfaces:
  - Spec filenames: `epic-<id>-<short-name>.md`
  - Branch names: `feature/epic-<id>-<short-name>`
  - Handoff filenames: `epic-<id>-*.md`
  - Commit message prefixes: `feat(epic-<id>): …`, `wip(epic-<id>): pause — …`,
    `chore(epic-<id>): verify and complete — …`
  - `/start`, `/pause`, `/wrapup` arguments accept either format.
  - Index.md "Epic" column: new epics show alphanumeric ID; existing rows unchanged.
  - `/add` no longer accepts a user-specified number; IDs are always auto-generated.
- **BREAKING — `wrapup`: Step 5 now prompts for ship mode** (solo vs. team). Previously,
  Step 5 silently auto-merged the feature branch locally with `git merge --no-ff` and
  deleted it. Now:
  - **Solo mode** preserves the previous behavior.
  - **Team mode** pushes the branch with `git push -u origin` and opens a pull request
    via `gh pr create` with a templated body. Does NOT run `gh pr merge`. Does NOT delete
    the feature branch.
  - The prompt is presented neutrally with no default and no recommendation — there is
    no reliable signal to auto-determine the right mode for the user's context, so the
    choice must be made explicitly every invocation. `/quick-fix` follows the same rule.
- **`wrapup` Step 5 heading** renamed from "Merge to Base Branch" to "Ship to Base Branch".

---

## [1.6.0] — 2026-04-19

### Changed

- **`discover`**: now placing the `discover-changelog.md` into the
  `docs/product-vision-planning/changelog/` directory

---

## [1.5.0] — 2026-04-14

### Changed

- **`start`: Plan is now the complete and authoritative execution script** — Step 4 now
  mandates that the generated plan must be fully executable in isolation. If the session's
  context is cleared after plan approval and only the plan text survives, the plan alone
  is sufficient to drive the entire implementation to completion.
- **`start`: Plan opening steps embedded (branch, status, tasks)** — the plan's first three
  items are always: (1) create/verify the feature branch, (2) update `index.md` to "In
  Progress", (3) create tasks for each acceptance criteria item.
- **`start`: Plan closing steps embedded (verify, reconcile, mark, commit, next steps)** —
  the plan's last five items are always: satisfy verification (with PASS/FAIL/CANNOT VERIFY
  protocol and `playwright-cli` guidance), reconcile spec and write handoff file, mark epic
  as Implemented in `index.md`, commit (with branch guard), and present the next-steps block.
- **`start`: Steps 5–12 collapsed into Step 5 "Execute the Plan"** — all post-approval
  workflow logic now lives in the plan body. Step 5 simply instructs Claude to execute the
  plan in order without adding, skipping, or reordering items. Eliminates the duplication
  that would have occurred if both the skill steps and the plan's embedded lifecycle steps
  ran in the same session.

---

## [1.4.1] — 2026-04-14

### Changed

- **`wrapup`: Step 5 prefers `develop` as merge target** — base branch detection now runs
  `git branch --list develop main master` and prefers `develop` if it exists, then `main`,
  then `master`. The heading and confirmation message updated from "Merge to Main" to
  "Merge to Base Branch" to reflect the dynamic target. Consistent with the `start` v1.4.0
  base branch detection fix.

---

## [1.4.0] — 2026-04-14

### Changed

- **`start`: Step 3 prefers `develop` as base branch** — branch detection now runs
  `git branch --list develop main master` and prefers `develop` if it exists, then
  `main`, then `master`. The confirmation message reports which base branch was used.
- **`start`: Step 11 adds branch guard before committing** — a `git branch --show-current`
  check is now the first action in the commit step. If Claude is not on the feature branch,
  it stops and switches before staging any files, preventing accidental commits to
  `develop`, `main`, or `master`.

---

## [1.3.0] — 2026-04-12

### Changed

- **Branch naming convention: `feat/epic-N` → `feature/epic-N-<short-name>`** — feature
  branches now derive a descriptive short name from the epic spec filename. For example,
  `epic-3-user-auth.md` produces branch `feature/epic-3-user-auth`. If the spec filename
  has no suffix after `epic-N`, the branch falls back to `feature/epic-N`.
- **`start`: Step 1 extracts branch short name (new item 5)** — the short name is derived
  from the spec filename during context loading and used in Step 3 for branch creation.
- **`start`: Step 3 uses new branch format** — creates `feature/epic-N-<short-name>`
  instead of `feat/epic-N`.
- **`wrapup`: Step 1.1 uses new branch format with backwards compatibility** — checks out
  `feature/epic-N-<short-name>` first, falls back to legacy `feat/epic-N` for sessions
  started before v1.3.0.
- **`wrapup`: Step 5 uses actual branch name** — merge and cleanup reference the branch
  checked out in Step 1.1, supporting both new and legacy naming.
- **`setup`: Git Workflow audit and questions include branch naming convention** — the
  Step 2 audit checks for `feature/epic-N-<short-name>` documentation, and Step 3
  instructs the agent to include it when populating the Git Workflow section in CLAUDE.md.

---

## [1.2.0] — 2026-04-12

### Added

- **`wrapup`: Automatic doc refresh via Haiku subagent (Step 4)** — after Phase 3
  orientation, always spawns a Haiku subagent (model shorthand `haiku`, resolves to
  current version) to execute `/epic-workflow:refresh-docs` and auto-commit the results.
  Runs on the feature branch before the final merge so refreshed docs are included in
  the merge commit.

### Changed

- **`wrapup`: Removed optional documentation nudge (Step 3.5)** — the manual currency
  check and "consider running refresh-docs" prompt are replaced by the automatic Step 4
  refresh. The Next Steps template no longer includes a Documentation Refresh section.
- **`wrapup`: Merge step renumbered** — "Step 4: Merge to Main" is now "Step 5" to
  accommodate the new doc refresh step.

---

## [1.1.0] — 2026-04-12

### Added

- **`start`: Feature branch automation (Step 3)** — automatically creates and checks out
  `feat/epic-N` before entering plan mode. Detects existing branch on resume and confirms
  rather than re-creating it.

- **`start`: Auto-commit after implementation (Step 11)** — commits all changes on
  completion without prompting the user. Stages specific files (not `git add -A`).

- **`start`: Next-steps nudge (Step 12)** — always presents a terse post-commit block
  pointing the user to `wrapup`, `status`, or re-running `start` to continue on the
  same branch.

- **`wrapup`: Branch checkout at load time (Step 1.1, item 7)** — checks out
  `feat/epic-N` at the start of wrapup so verification runs on the feature branch.
  Graceful fallback if the branch doesn't exist (older sessions that worked on main).

- **`wrapup`: Auto-commit after completion (Step 2.3)** — commits handoff file and
  index update without prompting the user.

- **`wrapup`: Merge to main as final step** — after Phase 3 orientation is complete,
  merges `feat/epic-N` into main with `--no-ff`, deletes the feature branch, and
  reports back. Placed last so any Phase 3 document touches remain on the branch
  until everything is finalized.

### Changed

- **`start`: Steps renumbered** — old Steps 3–10 are now Steps 4–11 to accommodate
  the new feature branch step.

---

## [1.0.0] — 2026-04-06

Initial release with 9 skills covering the full epic lifecycle:
`discover`, `plan-project`, `setup`, `add`, `start`, `pause`, `wrapup`, `status`,
`refresh-docs`.
