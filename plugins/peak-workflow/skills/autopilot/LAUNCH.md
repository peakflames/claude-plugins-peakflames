# autopilot — Step 3: Launch

Read at Step 3. Step numbers with no skill name are autopilot's; the file map in `${CLAUDE_PLUGIN_ROOT}/skills/autopilot/SKILL.md` says which file holds each. `<root>`, `<ws>`, `DRIVER` and rules 1–4 ("Four things this skill never does") are defined at the top of `SKILL.md`. `launch.…` is the `launch` block of the newest preflight output (Step 1 item 1).

Contents: 1 `dry-run` mode · 2 Start the driver detached · 3 Check it started · 4 Stay with it · 5 Relaunch

---

## Step 3: Launch

1. **`dry-run` mode:** run
   `DRIVER run --project "<root>" --workspace "<launch.workspace>" --queue <id>,<id> --dry-run` with
   the confirmed queue (add `--explicit <id>,<id>` for epics queued explicitly, and
   `--allow-test-double` never — a dry run starts nothing), and show its output (the queue, each exact session command, the settings
   and the gate policy). It starts no session and writes nothing; a changed budget or end time is
   not saved either. Say that `/peak-workflow:autopilot` launches the real run, and stop.

2. **Start the driver detached**, so it outlives this session. On macOS:

   ```bash
   nohup caffeinate -i node "${CLAUDE_PLUGIN_ROOT}/scripts/autopilot/driver.mjs" run --project "<root>" --workspace "<launch.workspace>" --run "<launch.run>" >> "<launch.runDir>/autopilot.log" 2>&1 &
   ```

   On Linux or Windows (Git Bash, WSL), drop `caffeinate -i`. The redirect is `>>`, never `>`:
   the driver appends to `autopilot.log` itself, and `>` would truncate what it writes.

3. **Check it started:** wait three seconds, then `cat "<launch.workspace>/lock"` and
   `tail -n 5 "<launch.runDir>/autopilot.log"`. A `lock` file (JSON with a `pid`) means it is running.
   The log's two `run <name>:` lines state the queue, in order, and the limits the run
   really has, ending with its `mode`. Hold them against what the owner confirmed. When they differ, stop the run
   (Step 5) and tell the owner what differs; relaunch only once the cause is found.
   If there is no lock but the log tail has a `run ended:` line, the run already finished (a
   short queue, or a red base): say so in one line and go to Step 0. If there
   is no lock and no such line, show the log tail — it holds the reason — and stop; do not retry
   blindly.

4. **Stay with it:** go to Step 3b. Do not end here, and do not hand the owner a command to
   watch the run or to come back with: this session is how they watch it.

5. **Relaunch** (from Step 0, when `relaunch` is set after the owner answered a gate or a
   technical stop was continued in this session). The owner already confirmed this queue: ask
   nothing again — except what `relaunch.ask` names. It lists the launch questions this chain
   of runs never put to the owner: `attended` (whether they will be at the computer),
   `realSpend` (real money), `mode` (how careful the run is) and `budget`. `attended` is also listed when
   the last run ended more than an hour ago: whether they are here is about now, not about
   the night before. `budget` is listed when the chain's budget came from the project's
   autopilot.json and the owner never confirmed it; `relaunch.budget` has `chainUsd`,
   `spentUsd` and `leftUsd`. Ask it as "Run budget $<chainUsd> (spent $<spentUsd>, $<leftUsd>
   left) comes from your project's autopilot.json, not a figure you gave. Keep it, or set a new
   total?". On keep, add `"budgetConfirmed": true`. On a new total n, add `"chainBudgetUsd": n`,
   `"runBudgetUsd": n − spentUsd` and `"budgetConfirmed": true`; when n is not above
   `spentUsd`, say the chain has already spent $<spentUsd> and ask again. When `ask` is not empty, ask
   exactly those, in one `AskUserQuestion` call, in the wording of Step 2 item 3 (`CONFIRM.md`;
   for `realSpend`, Step 1 item 5c, `READINESS.md`, naming the `copy` files of the project's
   `autopilot.json`), and add each answer to
   the config under that key (`true` or `false`; for `mode`, `"full"` or `"provisional"`) before
   writing it; every later relaunch then carries it. When it is empty, ask
   nothing. Write `relaunch.config` exactly as given to `<relaunch.runDir>/config.json`
   (create the directory) — it holds the same queue minus what finished, what is left of the
   run budget, and the standing answer — then start the driver with the item 2 line, using
   `workspace`, `relaunch.run` and `relaunch.runDir` from the status output, check it started
   (item 3) and go to Step 3b. Say one line first: "Continuing <label> where it stopped." If
   `relaunch` is null, or `refuse` is not empty, do not improvise a launch: Steps 1–3 in full.
