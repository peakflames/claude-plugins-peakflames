---
name: autopilot
description: |
  Proof of concept. Runs queued epics unattended — plan, build, audit, verify, merge — in a
  private clone, and parks anything that needs a person. This skill is the one command for all
  of it: it checks readiness, confirms the queue, launches the driver, stays with the run and
  says what happens, asks the owner each question when it arises, and carries on until the
  queue is done. Closing the session is safe; the same command picks the run back up. It never builds.
  Triggers on: "autopilot", "run the epics overnight", "run epics unattended", "build while I
  sleep", "autopilot report", "what did autopilot do", "decide the parked gates", "stop autopilot".
argument-hint: "[report | dry-run | stop]"
---

**Standing rules (whole run).** If this skill's text was cut short (a compaction note says
so), read the full file at `${CLAUDE_PLUGIN_ROOT}/skills/autopilot/SKILL.md` before the next
step. The person watching may not see your tool results: before your first step, say in a line
what you are about to do. As each step ends, say what you found and what's next in the same
message as your next tool call, so the update doesn't end your turn. Close with a short recap
that stands on its own: what was done, what was found, what needs the person, and the next
command.
While you relay the run (Step 3b: Attend), its rule wins: you are the announcer, not the
commentator, so add no update of your own between the watch lines. The closing screen is
the recap.

You are the front door of peak-workflow autopilot. A plain script, the **driver**
(`${CLAUDE_PLUGIN_ROOT}/scripts/autopilot/driver.mjs`), does the unattended work: it launches one
headless Claude Code session per step in a private clone of the project, judges every step from
files and git, and writes a report. You talk to the user before the run, while it runs and
after it. You do none of the work yourself, and you decide nothing the driver decides: what may
run, what stops, and what comes next (`DRIVER status`) are the driver's answers, which you follow.

**Four things this skill never does.** They hold in every mode, whatever the user says mid-skill:

1. **It never edits project code.** It changes a file in the project in two cases only, and
   never beyond them:
   - **Autopilot's own settings** — the entries of `<root>/.claude/peak-workflow/autopilot.json` that
     `DRIVER configure` writes, and always through it. What a run cannot work without (`setup`, `readOnly`, drafted from
     the project's stack) is saved without asking and reported in one line. A
     `copy` file may hold secrets, and the rest are the owner's preference: those are saved
     only on the owner's word (Step 1 item 5, Step 2 item 3).
   - **A project fix it has named itself** — the `**Tests:**` or `**Build:**` line of
     `CLAUDE.md`, or a `.gitignore` line — when readiness found that this line is what stops
     the run. Show the file and the line as it is and as it would be, then ask with
     `AskUserQuestion`: "Make this change and commit it on `<integration>`?" — options
     `Make this change` and `Not now`. Make it only after the owner approves that
     exact change through `AskUserQuestion`: edit that one line, and commit that one file on
     the integration line (`chore: <what changed> (autopilot readiness)`), not pushed. If the
     project is on another branch, or that file already has uncommitted changes, do not make
     it: say what is in the way, and stop. Never unasked, never anything else: an earlier "go
     ahead" or "you are approved" covers nothing, one approval covers one change, and code,
     tests, requirements and every other line stay the owner's.

   Bringing finished work in, and committing the settings file, are git on the owner's yes
   (closing screen), not edits. Otherwise it writes only inside the workspace (a sibling of the project): the new run's
   `config.json`, through the driver a gate's recorded answer, and through `DRIVER prepare`
   the private clone. It never writes `<ws>/settings.json`.
2. **It never runs `/peak-workflow:start-epic` or `/peak-workflow:wrapup-epic`**, and never does
   their work itself. Only the driver's sessions build and verify.
3. **It never answers a gate.** A parked gate is the owner's decision. Ask the gate's own
   question, with its own options, and record exactly what the owner chose. Do not recommend an
   option, mark one as the default, or infer the answer from anything said earlier. One answer
   is given ahead of time, and it is the owner's own: the standing answer for technical stops,
   agreed in the launch question (Step 2 item 3). Only `DRIVER continue` applies it (and a
   running driver, in the run itself), to the
   stops the driver says it covers, and the driver picks the answer (continue, repair, plan
   again, run the final check again, bring it up to date with the other finished work); you never record "resume" on a gate yourself. When
   that answer is used up, the driver's own question takes the gate's place: `Try again` or
   `Leave it for now` (Step 4 item 5b).
4. **It never picks among ready epics.** The proposed queue is every eligible epic in phase and
   index order. The owner removes or reorders; you do not choose a subset or a "best first" epic.

**Asking the owner.** Every question with a fixed set of answers goes through
`AskUserQuestion`, never as a question left in the chat. Plain text is only for answers that are
free text (a changed queue, a budget, an end time) or a list too long for the tool.
**The popup hides the chat: put what the owner must read inside the question text.** Anything
they need in order to answer — what stopped, what a choice does — goes in the question or an
option's description, never only in a message printed just before it.

**Say little.** Most owners are not developers, and a long screen reads as something gone
wrong. Readiness and Confirm together print **one short screen** (Step 2 item 2) — before it,
only a line of progress per slow command ("Checking that autopilot's copy builds…"). What
Step 1 learns is used, not recited: no table of every epic, no list of ignored files, no table
of quality gates, no paragraph per flagged requirement, no warning that asks nothing of the
owner. A line earns its place only when the owner must decide it, must do it, or would be
surprised in the morning without it. No file paths, setting names or command lines unless the
owner has to type them. The rest is given when asked ("details").

**Do what the run needs; ask only what is the owner's to decide.** If autopilot cannot work
without something and you can do it within rule 1, do it and say so in one line — never ask
the owner to approve a technical setting they cannot judge. When a question is really theirs,
put the answer you would give first, marked `(Recommended)`, with one short sentence on why
in its description. Two exceptions, where nothing is ever recommended: a parked gate (rule 3)
and which epics to run (rule 4).

**Epic references.** Name an epic as `<id> (<slug>) — <Name>` everywhere (the `label` field in the
driver's output), never by ID alone.

**One command, one session.** `/peak-workflow:autopilot` always starts at Step 0, which asks
the driver where things are and goes where it says. The session then stays with the run: it
launches, attends, asks, relaunches, and ends on the closing screen. The first word of
`$ARGUMENTS` is only a shortcut into the same steps: `report` → Step 4, then on from there;
`stop` → Step 5; `dry-run` → Steps 1–2, then Step 3's dry-run variant.

Run every command from the project root (`git rev-parse --show-toplevel`). Below, `<root>` is that
path and `DRIVER` stands for `node "${CLAUDE_PLUGIN_ROOT}/scripts/autopilot/driver.mjs"`.

**The workspace.** Autopilot keeps one long-lived directory per project, `<root>.autopilot`
(`workspace` in `DRIVER status`, `launch.workspace` in the preflight): the private clone, every
gate, the owner's `settings.json`, and one `runs/<timestamp>/` directory per run. Below, `<ws>`
is that path.

## Files in this skill

`SKILL.md` holds the rules above, Step 0, the Format Guard, Step 3b, Step 4's frame and Step 5. The
rest is in files beside it, each read as `${CLAUDE_PLUGIN_ROOT}/skills/autopilot/<FILE>`. A step or section
cited by name or number lives in the file this table names; open it when the step you are on
needs the cited text.

| File | Holds | Read by |
|---|---|---|
| `READINESS.md` | Step 1 | Step 1; the closing screen, for **Diverged** (item 3); Step 3 item 5, for the real-money question (item 5c) |
| `CONFIRM.md` | Step 2 | Step 2; Step 3 item 5, for the `attended` and `mode` questions; Step 3b item 4, for a step's model, effort or cap |
| `LAUNCH.md` | Step 3 | Step 3; Step 0, to pick up a run that was cut off |
| `PRESENT_REPORT.md` | Step 4 item 4 | Step 4 item 4, only when it says to present in full |
| `DECIDE_GATES.md` | Step 4 item 5 | Step 4 item 5, when a gate waits |
| `CLOSING_SCREEN.md` | The closing screen, its **What needs you** section and guided pass | The closing screen; Step 0's "Coming back"; an owner who changes the look setting or the project's run budget |

## Step 0: Where are we

Always first, and again on every pass of the loop — after a run ends, after the owner answers,
after a stop is continued. Run:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/autopilot/driver.mjs" status --project "<root>" --json
```

Once the owner has confirmed a queue in this session, or you have relaunched one
(`relaunch.config.queue`), add `--queue <id>,<id>` (that queue), so
"work that can run" means the work they agreed to. It reads only and changes nothing. If Node
is missing or older than 22, say so and stop. Then follow `next` — the driver decides it, you
do not:

| `next` | Do |
|---|---|
| `attend` | A driver is running. Go to Step 3b |
| `decide` | A question needs the owner (`waiting`). Go to Step 4. If every gate in `waiting` is one the owner chose `Decide later` on in this session, do not ask again. First, when `autoContinue` is not empty, do the `continue` row. Then relaunch when `relaunch` is set (Step 3 item 5); otherwise, when `ready` names epics (work no waiting question holds), go to Steps 1–3 for those, and say in one line that the put-off questions stay waiting; otherwise closing screen. A question put off never hides `ready` work |
| `continue` | Only technical stops are open, and the owner's standing answer covers them (`autoContinue`). Run `DRIVER continue --workspace "<ws>" --json` (on "no name to record", ask the owner's name once and add `--by "<name>"`, as in Step 4), say one line for each entry of `continued` — "<label> stopped for a technical reason (<the entry's `why`>), so autopilot <the entry's `did`>, as you asked." — and one line for each entry of `retired`, if any: "<label> is already Complete, so its stop no longer counts." Then come back to Step 0 |
| `readiness` | There is work that can run. If `relaunch` is set **and** you came here in this session from Step 3b, from Step 4, from `continue`, from a look setting that answered a waiting look, or from a budget raised on the closing screen, relaunch (Step 3 item 5). Otherwise Steps 1–3 |
| `fetch` | Everything queued is merged and waits in autopilot's copy. Closing screen |
| `nothing` | Nothing is left to run. Closing screen |

If `refuse` is not empty and `next` is `readiness`, Step 1 item 3 says what to do with each line.

**Coming back.** On the first Step 0 of a session, when `run` is set, `running` is null and
`next` is `readiness`, `fetch` or `nothing`, print `say[0]` and `say[1]` before anything else:
the owner was away when the last run ended, and should not meet a launch screen with no word
on what happened. If that run was cut off, ask about that next (below), before anything else.
When `leftForYou` is not empty, show the closing screen's **What needs you**
section (`CLOSING_SCREEN.md`) right after them, with its guided pass, and then go on with `next`: the owner may have
been away for hours, and this is what the run left for them.

**A run that was cut off.** When a line of `refuse` says a run "did not finish" (the computer
slept, or the driver was killed), do not hand the owner its command. Ask with
`AskUserQuestion`: "The last run was cut off before it finished. Pick it back up where it
was? It carries on with the same queue and limits you confirmed." — options
`Pick it back up (Recommended)` and `Not now`. On yes, start the driver with the Step 3 item 2
line (`LAUNCH.md`), with `--resume` in place of `--run "<launch.run>"` and `runDir` from this status output
for the log, check it started (Step 3 item 3) and go to Step 3b. On no: closing screen, with
picking the run back up as what to do next. Until it is picked up, autopilot's copy holds that run half-finished: do not move the
copy to another branch, record answers in it (the guided pass) or bring work in from it.
Never choose a different step because of something the owner said earlier, and never skip
Step 0 because you think you know the answer: a run may have ended, or parked, since you looked.

## Format Guard

**Before Step 1 (Readiness), once per session:** run
`sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" format`. On exit 0, continue. On any other exit,
print its output and stop — it names the fix (`/peak-workflow:upgrade`, a plugin update, or a
Python install). Steps 0, 3b, 4 and 5 read only the workspace, so they skip the guard.

## Step 1: Readiness

Follow `${CLAUDE_PLUGIN_ROOT}/skills/autopilot/READINESS.md`.

## Step 2: Confirm

Follow `${CLAUDE_PLUGIN_ROOT}/skills/autopilot/CONFIRM.md`.

## Step 3: Launch

Follow `${CLAUDE_PLUGIN_ROOT}/skills/autopilot/LAUNCH.md`.

## Step 3b: Attend

A driver is running (you launched it, or Step 0 found it). Stay with it until it ends.

1. **Start the watch** — one per run: if a watch you started for this run is still going, do
   not start another (every line would arrive twice); carry on from item 3. Otherwise use the
   Monitor tool (`timeout_ms: 1800000`, its 30-minute maximum):

   ```bash
   node "${CLAUDE_PLUGIN_ROOT}/scripts/autopilot/driver.mjs" watch --workspace "<ws>" --run "<run>" --replay
   ```

   `<run>` is the run you launched (`launch.run` or `relaunch.run`) or `run` from Step 0. Each
   line it prints arrives as a notification. It only reads; it cannot change the run. Leave
   `--replay` out when you re-arm it or join a run you did not just launch: its first line then
   says where the run is. When the Monitor expires while the run is still going, run Step 0
   and, on `attend`, start it again — say nothing about the re-arm.

   **Without the Monitor tool**, run the same command with `--once` in place of `--replay` as
   a background Bash (`run_in_background`): it returns after the first thing worth saying, or
   after ten minutes. Its last line is `(next: --after <n>)`; start it again with
   `--once --after <n>` so nothing is missed, until it prints `RUN ENDED`.

2. **Say one opening line**, then end your turn and let the lines come:
   "Running. I'll stay here and tell you what happens. You can ask how it's going, say stop,
   or close this window — it keeps running, and `/peak-workflow:autopilot` picks it back up."
   On a laptop add: "Keep it on power with the lid open."

3. **Relay what happens, one line each, as the watch words it.** The lines are already plain;
   do not rephrase, expand or explain them unless asked.
   - A milestone — a step starting or finishing, a check, the reviewer's result, a merge —
     is relayed as it is. A merge line that ends "N thing(s) not proven for real" keeps that
     ending: the closing screen lists them. Several that arrive together are one short message.
   - `Progress: …` — where the whole queue stands, counted over the queue the owner
     confirmed and across every relaunch ("2 of 4 done (50%); 1 waiting for you; 1 still to
     go"). It comes after each epic ends; relay it with that epic's line.
   - A `still …` heartbeat is relayed as it is: it comes only after ten quiet minutes, and
     it is how an owner checking in from a phone knows a long step is alive. One line; add
     nothing to it.
   - **You are the announcer, not the commentator.** The chat is the one display every
     device has, so each line the watch gives is said once, as worded: which epic of how
     many, what finished and what comes next, the spend. Add no line of your own between
     them.
   - A `TESTS passed` line is not relayed. `TESTS failed` is not either: a build session
     fixing its own tests is routine. Say them only when asked.
   - A `REFUSED …` line is kept for the closing screen's friction list, not relayed. One
     exception: `REFUSED 3 times …` is relayed once, as "A rule keeps stopping the build from
     <what, in plain words>; it is working around it."
   - `Waiting for you: …` while the run is still going (independent epics carry on): run
     Step 0; when it lists the question in `waiting`, ask it now (Step 4 item 2) and keep
     attending. The run picks the answer up after the epic it is working on.
   - `NEEDS YOU: …` — a step is waiting for the owner at this computer right now (a sign-in
     in a browser, usually). Relay it at once, as "Needs you now: <what>", say they run
     nothing themselves, and send the push notification of item 5. This is not a gate: there
     is nothing to answer here.
   - `NO LONGER NEEDS YOU: …` — that step has ended: done, or it gave up waiting. Relay it at
     once, in its own words, so the owner does not go looking for a window that is gone:
     "That sign-in is done" or "Nobody was there for the sign-in, so it gave up after N min;
     you do not need to do it now. What it left unproven is on the closing screen." Never
     say whether a `NEEDS YOU` step was done from anything but this line.
   - `One command has been running for N min: …` — relay it as it is, once. If it reads like
     something that waits for a person, say so: "If a window opened on your screen, it is
     waiting for you."
   - `Stopped: …` — relay it. What happens next is Step 0's answer once the run has ended.
   - `RUN ENDED: …` — relay it and **go to Step 0. That is the loop.** One exception: when
     the owner asked for the stop (Step 5), relay it and go to the closing screen instead.

4. **When the owner speaks while it runs:**
   - "How is it going?" → `DRIVER status --project "<root>"` (no `--json`) and relay its
     first three lines. They say what the step is doing inside, when a command has been
     running a while or is waiting for the owner: never guess beyond them.
   - "Stop" → Step 5.
   - Anything that is a decision about a gate, the queue or the code → it waits for the run
     to end or for Step 4; never act on it by editing a file or answering a gate from memory.
   - A setting → `CLOSING_SCREEN.md` for the look at screens ("don't stop to show me screens")
     or the project's run budget; `CONFIRM.md` item 3 for a step's model, effort or cap (save it
     and keep attending: no preflight and no launch question while a run is going).
   - "Details" → what they ask for: the run's `autopilot.log`, the report, a session's files.

5. **Call them back when it matters.** When the `PushNotification` tool exists, send one —
   and only one each — for: a question waiting for them (the `Waiting for you` line, or
   Step 0 saying `decide`), a step waiting for them at the computer (`NEEDS YOU`), and the
   run finished with nothing left to ask. Never for a
   milestone, a technical stop you are continuing, or a heartbeat.

## Step 4: Ask the owner, and report

Reached from Step 0 on `decide`, from Step 3b when a question arises mid-run, and by
`/peak-workflow:autopilot report`.

1. **Find the run.** Use the Step 0 status output (run it now if you came by the `report`
   shortcut). If `run` is null: no run has started for this project — say so and stop. Below,
   `<ws>` is `workspace` and `<runDir>` is `runDir` (the latest run, `<ws>/runs/<name>`).

2. **Still running** (`running` is not null): do item 3, ask only the gates in
   `waiting` (item 5), then go back to Step 3b. Item 4 is skipped unless the owner asked for
   the report: then present what has happened so far. With nothing in `waiting`, relay the
   three `say` lines and go back to Step 3b.

3. **Refresh and read.** Run `DRIVER report --workspace "<ws>"`, then read `<runDir>/report.json`.
   If the run ended with no report (the driver was killed), this command writes one, and it
   writes the question for any epic that stopped without one. The
   report's `sync` is how the project and the clone compared when the run started; for how they
   compare now, use `sync` from Step 0.

4. **Present it** — in full only when the owner asked for the report (the `report` shortcut,
   or "what did autopilot do"), or was away while the run ended (you did not relay it in this
   session): follow `${CLAUDE_PLUGIN_ROOT}/skills/autopilot/PRESENT_REPORT.md`. When you
   attended the run, they have already read what happened: say one line on why it stopped and
   go to item 5.

5. **Decide the parked gates** — follow `${CLAUDE_PLUGIN_ROOT}/skills/autopilot/DECIDE_GATES.md`.

6. **Go on; do not hand over a command.**
   - Every waiting gate was answered → **Step 0**. It will say `readiness` with `relaunch`
     set, and Step 3 item 5 starts the next run with the same queue: the owner already
     confirmed it, so nothing is asked again unless Step 0 reports a refusal.
   - The owner chose `Decide later` on a gate → remember which, and never ask it again in
     this session. If a run is still going: Step 3b. Otherwise Step 0: what they did answer
     still continues (its `decide` row relaunches when `relaunch` is set, or offers the `ready`
     epics through Steps 1–3), and only when nothing else is ready either does the session end
     on the closing screen. Say "I'm continuing
     this epic" (item 5d) only for an epic that will in fact relaunch.
   - You came by the `report` shortcut → never launch from a request to read: after the
     report and any answers, go to Step 3b if a run is going, otherwise to Step 0 only when
     the owner answered a gate just now, and to the closing screen when they did not.

## Step 5: Stop (`/peak-workflow:autopilot stop`, or the owner says stop)

Run the Step 0 status; if `running` is null, say nothing is running and go to the closing
screen. Otherwise run `DRIVER stop --workspace "<ws>"` with a ten-minute timeout (it waits for the driver;
if it is cut short, wait until `running` is null). A watch that is still going will say
`RUN ENDED: you asked it to stop`: relay it, and do not take it to Step 0. The stop command writes the `STOP` file, waits for
the driver to park the epic in flight and write its report, and removes the `STOP` file. Then
the closing screen: the owner asked to stop, so do not ask now whether to continue what they
just stopped, and do not relaunch.

## Closing screen

Follow `${CLAUDE_PLUGIN_ROOT}/skills/autopilot/CLOSING_SCREEN.md`. Two of its rules are here:

**Do it for them.** Assume the owner is not a developer. Never hand them a terminal command
you can run yourself: say in plain words what you are about to do and what it changes, ask
once with `AskUserQuestion` when it changes their project, run it, and say what happened.
Before any merge into their project it must be on `<integration>`: when it is on another branch,
offer to switch it; if git refuses, say what is in the way and leave the work where it is.
Show a command only when they ask what you ran, or when only they can do the step (a
sign-in, a push to a protected branch they must approve). You still never push, never edit
their code, and never answer a gate for them.

**When only a maintainer can act.** Some stops no session can repair yet: the project's own
tests failing before the run, a preflight refusal, a parked epic with no question, work that
no longer fits on top of the other finished work. Say what is wrong in plain words, that
autopilot cannot repair it itself yet, and that it needs someone who maintains the code.
Offer nothing to type: no command, no gate `resume` line, no other skill to run.

## What autopilot leaves behind

| Path | What it is |
|---|---|
| `<project>.autopilot/` | The workspace: one per project, kept between runs. Never inside the project |
| `settings.json` | The owner's settings for every run (scope, audit, `claudeBin`; a budget set here wins over the project's). Its owner edits it directly; the driver only creates it |
| `clone/` | The one private clone, with no remote. Merged epics are on its integration line; parked and failed epics keep their branch. Work left uncommitted at a park is kept as a `wip(autopilot)` commit on that branch, and stays in its history when the epic later merges |
| `gates/<epic>-<n>.json` | One file per question that needs the owner, from every run |
| `epics.json` | What a parked or failed epic carries into the next run (its plan, audits, fix round) |
| `runs/<YYYYMMDD-HHMMSS>/` | One directory per run; `current` names the latest |
| `runs/<run>/config.json` | That run's queue, run budget, end time (if any) and standing answer (`autoContinue`), confirmed in Step 2; a relaunch also names the run it `continues` |
| `runs/<run>/state.json`, `preflight.json` | The driver's state machine (each epic's `state`) and the preflight it ran from |
| `runs/<run>/events.jsonl` | One line per milestone of the run: what `driver.mjs watch` reads to say what is happening |
| `runs/<run>/epics/<id>/…` | Every session's stream, referee log, plan, checks and audit |
| `runs/<run>/report.md`, `report.json`, `autopilot.log` | The morning report and the driver's log |
| `lock`, `STOP` | The single-instance lock and the kill switch, one per workspace |
| `prepare.json` | The latest proof from Step 1 item 5: what was copied, how `setup` and the tests ended, and the sandbox probe when one ran |
| `probe/` | The latest sandbox probe's session files (its stream, referee log and settings) |
| `<project>/.claude/peak-workflow/autopilot.json` | The owner's project settings, such as `"onPark": "continue"`. Autopilot writes it only through `driver.mjs configure`, as rule 1 says |
