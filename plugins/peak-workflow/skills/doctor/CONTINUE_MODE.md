# doctor — Continue Mode and `continue --all`

Read when `continue` is the first word of the arguments, when Step 1 item 0 finds an open plan (to name the next step, and to run it on Continue), at Step 6 (to decide whether step 1 may run, and when the owner chooses to run a step now), and from add's adopt form, for item 5's no-command tick. Sections it cites by number are in files beside it: the Format Guard, Step 1, Step 2's worker launch, Step 4's batch size and answers, Step 5 and Step 6 in `SKILL.md`; Continue Mode and `continue --all` in `CONTINUE_MODE.md`; Step 2's Requirements, Step 3 and Step 4's Requirements batches in `REQUIREMENTS_AUDIT.md`; Step 2's Tests, Step 3b and Step 4's Tests batches in `TESTS_AUDIT.md`. "The template" is `${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md`; "the block" is the **Requirements-based tests** block of `${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`; 3A.2 and 3A.2a are in `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md`; `tor-lifecycle` is the helper as the Format Guard calls it. The orientation block, the Plan-step protocol, Delegated mode and "Recording an answer" are the template's.

Contents: Continue Mode, items 1–5 · Running every step: `continue --all`, items 1–6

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
   `Adopt requirements` step's `<TOR> settled by …` line; run `tor-lifecycle states --json` once for it); take the next one. When only skipped steps are left,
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
     Each option's description says what it does, with no bare term (`${CLAUDE_PLUGIN_ROOT}/references/plain-words.md`):
     Done — `marks step <id> finished in the plan file and commits that file alone<, on <base> |
     on a branch for a pull request>`; Not yet — `changes nothing; step <id> stays next`. On Done, tick the box in a commit of the plan file alone, `docs(doctor): tick
     step <id> — <what>` (with the plan's `Refs #N` line, or `Closes #N` when it ticks the plan's last box — the template's
     Plan-step protocol item 3), on the base branch in
     Solo ship mode or on a `docs/doctor-tick-<id>` branch shipped as `quick-fix` ships in Team
     mode (its Step 4 item 6, `${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/SKILL.md`); then print the orientation block. On Not yet, change nothing and commit nothing: print
     the orientation block with this step still next, and stop. Never push in Solo mode, and never
     push for a step whose action is the push itself — the owner does that.

### Running every step: `continue --all`

This session **coordinates**: each step runs in a fresh agent of its own, and this session never
does a step's work, repairs it, or answers a step's owner-only question. It plans, checks every
step and combines the results, so it is best run on the strongest model at high effort (Opus,
high); this is a recommendation, not enforced.

1. **Start.** Items 1–2 above, then item 2 below (Leftovers) before anything is written. A plan
   with no `**Delegation:**` line: ask Step 4's delegation question (`SKILL.md`) once and write the answer —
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
   settles, anything needing a person's hands or eyes) is not answered: it becomes a parked gate (its
   question is the decision's own, its options the decision's answers),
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
     options verbatim, plus `Decide later`. A step
     parked without an agent (item 4) has no question and is not asked here: the run report lists
     it under what waits for the owner, and a later `/peak-workflow:doctor continue` asks it. Each option's description says what it does; Decide
     later's says what waiting costs. For an answered gate, run its step again in a new agent,
     with the answer in the brief, on its `wip:` branch when it has one (else from `<base>`), then go back to item 3 (a parked decision has no step to run: record the owner's answer as the template's "Recording an
     answer" says, with no "Choices made for you" line, then go back to item 3). Decide later leaves
     the step unticked and its branch in place.
   - **Print the run report**, in plain words (`${CLAUDE_PLUGIN_ROOT}/references/plain-words.md`), with no marker lines:
     - the steps done in this run, each with the model and effort its agent used and whether it
       finished the first time (or after a park, a `NEEDS AGENT` or a rerun) — so runs can be
       compared by what each finished step took, with no guessed cost figures;
     - **Choices made for you**, grouped by step, each with how to reverse it — the lines this
       run added to the plan's section of that name;
     - the steps skipped, and why (a decision, another computer, parked, decided later);
     - what waits for the owner: pushes (this session pushes nothing), the hand edits, steps for
       another computer;
     - then the orientation block's table, and the prompt to continue.
