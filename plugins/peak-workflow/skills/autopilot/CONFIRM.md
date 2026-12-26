# autopilot — Step 2: Confirm

Read at Step 2. Step numbers with no skill name are autopilot's; the file map in `${CLAUDE_PLUGIN_ROOT}/skills/autopilot/SKILL.md` says which file holds each. `<root>`, `<ws>`, `DRIVER` and rules 1–4 ("Four things this skill never does") are defined at the top of `SKILL.md`. `launch.…` is the `launch` block of the newest preflight output (Step 1 item 1).

Contents: 1 Proposed queue (The queue from last time) · 2 Show the run (Details, only when the owner asks) · 3 Ask (real money, whether they will be there, how careful the run is, Change, Cancel) · 4 Write the run's `config.json`

---

## Step 2: Confirm

1. **Proposed queue.** Every epic whose Tonight column is "runs", "builds, then parks for you",
   "resumes at …" or "starts over", in the order given. Do not shorten it. An epic that "waits
   for your decision" is not offered: its question is answered first (Step 4). An epic the owner asks to add although preflight skips
   it is allowed only for two reasons — its status is not `Not Started` (for example, paused by
   `/peak-workflow:pause`), or it belongs to someone else — and goes into `explicit` as well as
   `queue`. Safety, hardware and no-anchor epics are never added. A removal epic (its sidecar
   has `retires: CR-…`) is not a no-anchor epic: preflight makes it eligible, and the driver
   checks that nothing still cites what its record retired. A task epic (`kind: task`) is not one
   either: it runs, and its Done When items that are a person's look park for one — in every run,
   provisional or `look: "after"` included, since they are its definition of done. A platform
   check runs only on the system its `platform:` line names — on any other computer preflight
   skips it with `needs <platform>; this computer is <OS>`, and nothing makes it eligible here;
   its merge gate wants a `checked-TOR-…:` line for every requirement it checks. A difference the
   build cannot fix there is skipped on that system only (`Deferred: <TOR> on <platform>`), which
   the build check allows; the final check's question about it always parks for the owner. An epic that resumes or starts
   over from a decided gate needs no `explicit` entry.

   **The queue from last time.** `launch.lastQueue` is the queue the owner confirmed for the
   last run, minus the epics that have finished since (`ids`, `labels`). When every one of its
   epics is in the proposed queue and the proposed queue has more, ask before showing the run,
   with `AskUserQuestion`: "Same queue as last time (<labels>) or all <N> eligible epics?" —
   options `Same as last time` and `All <N> eligible epics`, in that order, neither marked as
   recommended. Show whichever the owner chose in item 2. Skip the question when `lastQueue` is
   null, equals the proposed queue, or names an epic that cannot run tonight (say which, and
   propose the full queue). The owner still chooses; you do not pick.

2. **Show the run: one short screen.** This is everything Readiness and Confirm print when
   nothing failed. Keep to this shape; leave out a part that has nothing to say.

   ```
   ## Ready to run

   **Tonight**
   1. <label> — <continues where it stopped | runs | starts over | builds, then waits for you to look at it>
   2. …

   **Not tonight:** <n> epic(s) wait on #<k>, which needs you first.

   **It stops** at $<run budget> for this launch — and at the first epic that needs you. I stay
   here, tell you what happens, and ask you when it does. <only when `launch.earlierSpend.total`
   is above 0:> These epics already cost $<total> in <runs> earlier run(s); that is not counted
   against this launch.

   **Set up for you:** <one line: what Step 1 item 5 saved, in plain words>. Autopilot's copy of your
   project builds and passes your tests. <in `dry-run` mode, instead: Autopilot's copy was not tried: this is a dry run.> <when the proof's `tests.skipped` is set, instead: what Step 1 item 5d says>

   **Models:** <step> <model> (<effort>) for plan, build, review and final check. Tell me to change one.

   **Connectors:** <only when `launch.connectors.list` is not empty> Sessions can use your connectors, read-only: <names, up to 5, then "and <N> more">. Browser tools work on your app's local pages, with your saved sign-ins.

   **Needs you:** <only when there is something: one line each>

   Your project is not changed and nothing is pushed. Ask for "details" to see the
   limits, what autopilot answers for you, and the settings it uses.
   ```

   - "Tonight" is the proposed queue. Say what happens to each epic in a few plain words,
     never a phase name: "continues where it stopped", not "resumes at BUILD".
   - "It stops": an attended run has no end time unless the owner gives one — the run budget
     is the ceiling. **The budget is per launch:** a fresh launch gets the whole of it, whatever
     earlier runs spent. `launch.earlierSpend` (`total`, `byEpic`, `runs`) is what earlier runs
     already spent on the epics that can run now; when the owner shortens the queue, sum
     `byEpic` over the epics left in it instead of `total`. Say it beside the budget so the owner
     never reads one as the other; leave the sentence out when it is 0. **Say where the budget
     comes from** when `launch.budgetFrom` is not `default` (a project's saved budget was
     taken as tonight's answer): for `project autopilot.json` add "It comes from your project's
     autopilot.json — keep it or reset it?" (for `workspace settings`, "from autopilot's settings
     for this project"). On "reset", run `DRIVER configure --project "<root>" --run-budget ""`,
     which goes back to autopilot's default, and show the screen again. When they did give one, the line starts "by <end time, as a clock time>
     or at $<run budget>, whichever comes first". The clause about the first epic follows `launch.config.onPark`:
     `null` (the usual case: it follows the owner's answer to "Will you be at this computer")
     — "and at the first epic that needs you while you are here. If you are away, the epics
     that do not depend on it keep building"; `stop` — as in the shape above; `continue` —
     "an epic that needs you is set aside and independent ones carry on".
   - "Needs you" holds: a real scope risk (Step 1 item 7); a quality gate that does not pass
     in the copy (but see Step 1 item 5d for a project with no tests yet); modified tracked files that will not be part of the run; an end time too
     near (when the time left is less than the `plan` + `build` + `verify` caps of one epic,
     say "The end time is <time>, which may not be enough for even the first epic" — the
     owner changes it with `Change the queue or limits`); a `claudeBin` other than `claude`
     (sessions will not be real Claude Code sessions); a `workspaceBudgets` value that
     overrides what the owner asked for; connectors that need a sign-in
     (`launch.connectors.list` entries with status `needs-sign-in`), as one line: "<names> need you to sign in before they can be used; they are skipped otherwise" (names up to 5, then
     "and <N> more"); and each line Step 1 puts there. Nothing else.
   - "Models" is from `launch.caps`, on one line: `plan`, `build`, `audit` (say "review") and
     `verify` (say "final check"), for example "plan sonnet (high), build opus (medium), …".
     A `null` model is "your default model"; leave out a `null` effort.
   - "Connectors" names those with status `connected`, by name, never their tools: an
     owner may have dozens. When `launch.connectors` is null (they could not be listed), leave
     the line out; the warning says why.

   **Details, only when the owner asks** (any of these, on request, not before):

   - The queue with each epic's dependencies, and the full readiness table (Step 1 item 6).
   - **Connectors**: every entry of `launch.connectors.list`, its name and status in plain
     words (connected, needs you to sign in, could not be reached). Sessions read through
     them and never send, change or delete; browser tools open only the app's local pages.
   - **Safety caps** from `launch.caps`, under exactly that heading, with this sentence first:
     "A cap is where autopilot stops a step that has run away. It is a ceiling, not what a step
     usually takes or costs." Then a table with one row per entry — `plan`, `build`, `audit`,
     `verify`, then `fix` marked "only if the one repair round happens" — and the columns
     Step, Cap, Model, Effort. The Cap cell is the entry's `size` followed by its ceiling in
     brackets, for example `S (30 min, $5)`. Under the table, two lines: "Sizes: XS up to 15
     minutes, S up to 30, M up to 60, L up to 120." and "Each step has its own model and
     effort: changing one step changes only that step." When `launch.workspaceBudgets` names
     a step, add which values come from `<ws>/settings.json`. Do not show turns, and do not call any of
     these an estimate or say what a run will cost.
   - Run limits: `launch.config.runBudgetUsd` dollars; an end time only if the owner gave one; the run also
     stops on a red base, low disk (`launch.config.diskFloorGb` GB), or two infrastructure errors
     in a row. When the owner's 5-hour usage limit is reached it waits until the limit resets
     and carries on with the same session; a weekly limit, or one that resets after the end
     time, stops the run instead.
   - **When an epic parks or fails** (`launch.config.onPark`): `null` — "it follows your
     answer: while you are here the run stops at the first epic that needs you, so you can
     answer before more is built; if you are away, epics that depend on it wait and the
     others keep building"; `stop` — "this project is set to stop at the first epic that
     parks or fails; the epics after it are not started tonight"; `continue` — "this project
     is set to keep going: epics that depend on it wait, independent epics still run". A
     value other than `null` comes from the project's settings and wins over the owner's
     answer; this skill never writes that entry.
   - **Gates.** Read `${CLAUDE_PLUGIN_ROOT}/scripts/autopilot/policy/gates.json`. List the
     `answer` rows as "answered for you: <skillStep> → <answer>", and the `park` rows as "parks
     for you: <skillStep> — <why>". Add: every other question parks; the plan is approved by a
     lint, not by a person; an auditor reads each build and a high finding in
     `launch.config.audit.parkOn` parks it.
   - **The copy's environment:** the `setup` command, the `copy` files, the `readOnly`
     directories and the `network` hosts from `launch.env`, the files outside the project
     that `CLAUDE.md` names and sessions may therefore read (`launch.env.readFiles`; say for
     each entry of `launch.env.readRefused` that sessions may not read it, and its `why`), what the copy starts without
     (Step 1 item 5a), each quality gate and whether it passed in the copy, and the probe's
     result. The settings file is the owner's to commit so teammates get the same setup.
   - Where it runs: the private clone at `<launch.clone>`, on `launch.integration`. The clone is
     kept between runs. Merged work is brought into the project once the run is done, on the owner's yes.
   - Anything else in `launch.config` the owner would not expect: any entry in
     `scope.allow`, a `diskFloorGb` under 15, or a `timing` or `audit` key
     in `<ws>/settings.json`, which applies to every run until the owner edits it.
   - The scope review in full (Step 1 item 7), false alarms included.

3. **Ask** with `AskUserQuestion`: "Launch autopilot on these <N> epics? It stops at
   $<budget> spent in this launch or at <end time>, whichever comes first. If it stops for a technical reason
   I'll decide how to carry on and continue it automatically (up to 2 times per epic)." ("on
   this 1 epic?" for one) — options `Launch`,
   `Change the queue or limits`, `Cancel`. In `dry-run` mode the first option is
   `Show the dry run` instead. `<budget>` is `launch.config.runBudgetUsd` (or the amount the
   owner chose), the figure the "It stops" line uses; `<end time>` is the end time the owner gave
   (`launch.endByLocal` or theirs, as a clock time). With no end time the sentence reads "It
   stops at $<budget> spent in this launch." The limits are the same for a Full and a Provisional run. The second sentence is the owner's **standing answer**: it is
   inside the question because the popup hides the chat. A technical reason is an error in the
   tooling, a step reaching its own time or spending cap, one of autopilot's own checks, a
   plan missing a required part, a final check that needs a repair or another run, or a finding
   of the independent reviewer (treated as real, and repaired). Autopilot then picks the
   technical way on: continue, repair, plan again, run the final check again, or bring it up to
   date with the other finished work. Starting an epic over is never covered. Always asked,
   never covered: a question about the product or a requirement, a look, a finding that a paid
   service was never really called, a change to a requirement file outside an amendment, and a
   stop the owner asked for. Say so if the owner asks what it covers.

   **Fixes the final check makes are listed at the end.** The final check is a separate, fresh
   session, and autopilot trusts it: what it recommends for something it found (fix it now,
   leave it as is, or stop) is taken without asking, whatever the size and whatever file it
   touches, including a test it brings back in line with the requirement. Autopilot still checks
   for itself that the tests pass on the merged result (a task epic is spared while the
   project has no tests), that every requirement is named by a
   test and recorded as verified, and that no requirement file changed outside an amendment.
   Add one sentence to the question text: "Fixes the final check makes are listed at the end."
   There is nothing to turn on or off.

   **Real money, only if Step 1 did not ask it.** Step 1 item 5c asks it before the launch
   check spends anything. When it was not asked there and `launch.env.copy` is not empty now
   (sessions will hold the project's real keys), add it as a second question to this same
   `AskUserQuestion` call, worded and answered exactly as in Step 1 item 5c. The answer is the run's
   `realSpend`. Without it a session decides nothing by itself: it stops and asks. Skip it
   when nothing is copied in (no session has a key to spend with), and in `dry-run` mode.

   **Whether they will be there, asked in the same popup.** Add one more question to this
   same `AskUserQuestion` call: "Will you be at this computer while it runs? Some checks can
   only be finished by a person, such as a sign-in in a browser." — options
   `No — I'll be away`, with the description "Nothing waits for you. Those checks are listed
   at the end as not proven for real; run autopilot when you are back and it takes you
   through them. If one epic needs
   you, the others that do not depend on it keep building", and
   `Yes — I'm here`, with the description "A step that needs you tells you, and waits about
   five minutes". The answer is the run's `attended`. When the owner says in any answer that
   they will be away, that is `false`, whatever was picked. Skip this question in `dry-run`
   mode.

   **How careful the run is, asked in the same popup.** Add one more question to this same
   `AskUserQuestion` call: "How careful should this run be?" — options `Full (Recommended)`,
   with the description "You decide as it goes. It stops and asks whenever a requirement, a
   deferral or a look needs you", and `Provisional`, with the description "The AI decides now,
   you confirm later. It keeps building where a Full run would stop and ask: it makes the
   calls that are yours (a requirement correction, a deferral, a screen to look at) and lists
   every one at the end for you to review". The epics the screen above says wait for the owner
   to look do not wait in a Provisional run: their screens are listed at the end (the mode is
   picked after the readiness table, so the screen cannot say so yet). The answer is the run's `mode`: `"full"` or
   `"provisional"`. In the lines before the popup say once what Provisional trades: a later
   epic may be built on a correction to a requirement that nobody approved, and a requirement
   only a person can observe is merged as not verified. "Confirm later" is an invitation, not a
   gate: merged work stands until the owner reviews it, and nothing stops them leaving it
   unreviewed. Failing tests, a file out of scope, a Safety requirement, the budget, a serious
   finding of the reviewer and any question that comes without a recommendation stop the epic
   either way, and nothing is ever pushed. Never pick Provisional for the owner, and never
   suggest it because a run stopped. Skip this question in `dry-run` mode. (Runs from before
   3.1.0 called it Prototype and wrote `"prototype"`; the driver reads that as `"provisional"`.)
   A Full run does not rely on what an earlier Provisional run took. Before it continues an epic
   that has not merged yet, the driver parks it and asks the owner each correction or deferral
   the Provisional run took for it, as an ordinary waiting question (`reask` on the gate; its
   `why` says what the Provisional run answered). The same answer keeps what was built and the
   epic goes on from where it stood; any other answer sends it back to be planned or built
   again. Say so in one line when the owner picks Full after a Provisional run of the same work.
   Work that already merged is not reopened; it stays listed.
   - **Change:** take the change in plain text. (In `dry-run` mode nothing below is saved:
     show the dry run with the change applied in words only.) The owner may remove epics, reorder them (an
     epic never before one of its dependencies — refuse and say why), change the run budget
     for this launch (written into this run's `config.json` only; saved for the project only
     when the owner says so, as a figure they name — see "The run budget" in
     `CLOSING_SCREEN.md`),
     set an end time, turn the automatic continuing off ("always ask me") or change how many
     times it applies, or change a step's model, effort or cap. With it off, leave the second
     sentence out of the question when you ask again.

     **A step's model, effort or cap** ("build on opus", "verify effort high", "build cap 120
     minutes", "fix cap $20") is saved for this project, not for one run. The steps are
     `plan`, `build`, `audit`, `verify`, `fix`; the settings are `model`, `effort` (`low`,
     `medium`, `high`, `xhigh`, `max`), `wallMin` (minutes) and `usd`. A change names one
     step: "build on opus" changes `build` only — say that `plan` and `fix` keep theirs, and
     ask whether they should change too only if the owner's words leave it open ("use opus").
     Repeat the change back as it will be saved, then:

     ```bash
     node "${CLAUDE_PLUGIN_ROOT}/scripts/autopilot/driver.mjs" configure --project "<root>" --budget <step>.<key>=<value> --budget <step>.<key>=<value>
     ```

     An empty value (`build.model=`) goes back to the default. The command refuses a value out
     of range and prints why. If its output lists `shadowed`, say each line plainly: a value in
     `<ws>/settings.json` still wins, and the owner removes that line there for the change to
     take effect — you never edit that file. A run that is already going picks the change up at
     its next step; the step running now keeps what it started with. Then run the Step 1 item 1 preflight again and
     show the new caps table. For an end time given as a clock time, compute the next occurrence:
     `node -e 'const d=new Date();d.setHours(H,M,0,0);if(d<=new Date())d.setDate(d.getDate()+1);console.log(d.toISOString(), "=", d.toString())'`.
     Show the block again and ask again.
   - **Cancel:** stop. No run was started; settings already saved stay saved.

4. **Write `<launch.runDir>/config.json`** (create the directory; `launch.runDir` is this run's
   new directory, `<ws>/runs/<launch.run>`). Skip this item in `dry-run` mode: a dry run writes
   nothing. Set exactly:

   ```json
   {
     "project": "<root>",
     "queue": ["<id>", "<id>"],
     "explicit": [],
     "endBy": null,
     "runBudgetUsd": <launch.config.runBudgetUsd, or the amount the owner chose>,
     "autoContinue": 2,
     "realSpend": true,
     "attended": false,
     "mode": "full"
   }
   ```

   `endBy` is `null` — you are attending, and the run budget is the ceiling — unless the owner
   gave an end time: then the ISO time they chose. `autoContinue` is how many technical stops
   per epic the owner's standing answer covers: `2` when they launched on the question as
   asked, the number they chose, or `0` when they turned it off. Never above what they agreed to.
   `realSpend` is the owner's answer to the real-money question: `true` or `false`, exactly as
   they answered; leave the key out when the question was not asked. Never write `true` unasked.
   `attended` is the owner's answer to whether they will be at the computer: `false` when
   they will be away, `true` when they are here. `mode` is the owner's answer to how careful
   the run is: `"full"`, or `"provisional"` only when they picked Provisional; leave the key out
   when the question was not asked (the driver then runs a full run). Add `"allowTestDouble": true` only when the owner said yes to a rehearsal in Step 1 item 3.
   Add `"budgetFrom": <launch.budgetFrom>` (or `"owner"` when they named the amount) and
   `"budgetConfirmed": true`: the owner saw the budget and where it came from, so a relaunch
   of this chain does not ask again.
   Write the file with the Write tool, as JSON. Write every path with forward slashes, on
   Windows too (`"C:/Users/pat/app"`): a single backslash makes the file unreadable and the
   driver refuses to start.
   A run's `config.json` holds only what belongs to that run. A step's model, effort and caps
   live in the project's `autopilot.json` (saved through `DRIVER configure`); scope, audit and
   the like live in `<ws>/settings.json`, which this skill never writes. Apart from a project
   fix the owner approved (rule 1), this is the only file this skill writes directly.
