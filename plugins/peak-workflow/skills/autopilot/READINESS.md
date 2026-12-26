# autopilot — Step 1: Readiness

Read at Step 1. Step numbers with no skill name are autopilot's; the file map in `${CLAUDE_PLUGIN_ROOT}/skills/autopilot/SKILL.md` says which file holds each. `<root>`, `<ws>`, `DRIVER` and rules 1–4 ("Four things this skill never does") are defined at the top of `SKILL.md`.

Contents: 1 Preflight · 2 A run is already going · 3 Refusals (Diverged, A test double) · 4 Warnings · 5 Make the copy able to build and test (a–e) · 6 Readiness table · 7 Scope and cost review (Connectors) · 8 Nothing runnable

---

## Step 1: Readiness

1. Run `DRIVER preflight --project "<root>" --json`. It reads files only and changes nothing
   (item 5's `prepare` is the one readiness command that writes, and only in the workspace). It
   exits 1 when `ok` is false; a refusal in `launch.refuse` alone still exits 0, and the JSON is
   printed either way — always read it. If Node is
   missing or older than 22, say so and stop. Whenever this command is run again in this
   session, use the newest output: `launch.run` and `launch.runDir` name a new run each time.

2. **A run is already going** (`launch.lastRun.status` is `running`): do not offer a new one.
   Step 0 normally catches this; go to Step 3b and attend it.

3. **Refusals.** If `ok` is false or `launch.ok` is false, list every line of `refuse` and
   `launch.refuse` with what fixes it, and stop. Typical fixes: add the `**Test directories:**`
   or `**Tests:**` line through `/peak-workflow:setup`; run from a project that is the root of
   its own git repository with a `develop`, `main` or `master` branch; free disk space; wait for
   the running autopilot or stop it; for a run that "did not finish", Step 0's
   "A run that was cut off" (the driver re-enters the epic that was in flight and carries on).

   **Diverged** (`launch.sync.state` is `diverged`): the project and the autopilot clone each
   have commits the other lacks — the owner committed by day without first bringing in the work
   autopilot merged. Say so in plain words, then offer, with
   `AskUserQuestion`: "Your project and autopilot's copy have each moved on. Combine them now?"
   — options `Combine them for me (Recommended)`, with the description "I bring autopilot's
   finished work in and merge it with yours. If the two changed the same lines I stop, undo
   it, and tell you which files; nothing is pushed", and `Not now`. On `Not now`, say the work stays
   safe in autopilot's copy and will be offered again, and stop. On yes, in the project:
   `git fetch "<ws>/clone" <integration>:autopilot/<integration>`, then
   `git merge --no-ff autopilot/<integration>`, then `git branch -D autopilot/<integration>`. If
   the merge reports conflicts, run `git merge --abort` and `git branch -D autopilot/<integration>`, name the files in plain words and
   stop: resolving them is a decision, not a chore. Then run item 1 again; or, if you came from
   the closing screen, go back to it, say what came in, and offer to save the settings file
   (**Do this next** item 2).

   **A test double.** If a refusal says `claudeBin` is not the real `claude`, `<ws>/settings.json`
   names a stand-in binary. If that is the only refusal and no epic is runnable, skip the
   question and go to item 8. In `dry-run` mode, say that sessions would use the stand-in and
   carry on without asking (a dry run starts nothing). Otherwise say so plainly and ask with `AskUserQuestion`: "Sessions would use a
   stand-in binary (<its file name>), not real Claude Code. Is this run a rehearsal that should
   use it?" — options `Yes — this run is a rehearsal` and `No — stop here`. On no: stop — the
   owner removes `claudeBin` from `<ws>/settings.json`. On
   yes: run the preflight again with `--allow-test-double` added, and in Step 2 item 4 add
   `"allowTestDouble": true` to the run's `config.json`. Never add it unasked: it is per run on
   purpose, so a rehearsal's stand-in is never inherited by a real run. After a yes, the
   `claudeBin` warning is expected: state it once, in the Step 2 block.

4. **Warnings.** Read every line of `launch.warn`; print only what needs the owner. Gates that
   still wait for a decision are ones the owner chose to decide later (Step 0 asks every
   waiting question before it comes here): those epics are left alone, which is one line under
   "Needs you" on the Step 2 screen. A
   leftover STOP file: say so and stop (the owner removes it). Uncommitted changes: mention
   them, in one line on the Step 2 screen, only when a tracked file is modified
   (`git status --porcelain` shows a line not starting with `??`). The rest — the laptop
   note, how the project and the clone compare (`launch.sync.state`: the run fast-forwards or
   builds on top by itself) — is not printed.

5. **Make the copy able to build and test.** Autopilot works in a private copy of the project
   (the clone), and a clone holds only what git carries. Everything git ignores — installed
   dependencies, a virtual environment, a `.env`, local data — is missing from it unless the
   project says how to get it there. Four entries in `launch.projectSettingsFile` say so:
   `setup`, one shell command the driver runs in the clone before each run's first test check
   (with network); `copy`, the git-ignored files it copies in from the project each run;
   `readOnly`, directories outside the clone that sessions may read and never write (a
   dependency cache the build tools keep in the home directory); and `network`, extra host
   names a session may reach from inside its sandbox. Sessions can always use local sockets
   and ports and reach the public package registries (`launch.env.registries`: NuGet, npm,
   PyPI, crates.io, Go, Maven, Gradle, RubyGems), so `network` is only for a private registry.

   **The sandbox is off by default** (`launch.env.sandbox` is false). Sessions then run
   commands as a terminal does — any build tool works, the network is open, and they may read
   anywhere except credentials — while the referee keeps their file writes inside the copy
   and the temp directories, and still refuses push, containers and `sudo`. In that case
   `readOnly`, `network` and the probe (item e) do nothing: do not draft, save or run them.
   They matter only for a project whose `autopilot.json` says `"sandbox": true`. Skip this item when no epic is runnable.

   a. **See what the copy starts without** — `launch.env.ignored` (each entry has `path` and
      `status`: `copied`, `present` = rebuilt in the copy, `absent` = not carried over). Use
      it in item b; do not print it.

   b. **Work out the entries** when any is missing, or when the proof in item d fails.
      Learn it from how the project is really built and tested without autopilot: read
      `CLAUDE.md` (prerequisites, the `**Tests:**` and `**Run:**` lines, and every quality gate
      `/peak-workflow:wrapup-epic` will run), the README, the manifests and lockfiles, the build
      scripts, and any CI configuration. Reading the project is fine; changing it is not.
      - `setup` rebuilds what can be rebuilt: a virtual environment and its packages, `npm ci`,
        `dotnet restore`, `cargo fetch`, a code generator. It must work in a plain `/bin/sh`
        with no alias and no activated environment, be safe to run again, and leave nothing git
        would commit (so `npm ci`, never `npm install`). Include what the quality gates need,
        not only the tests.
      - `copy` lists only ignored files that cannot be rebuilt and that the tests or quality
        gates read: a `.env`, a local configuration file. Never a dependency directory or build
        output; never large data unless a test needs it.
      - `readOnly` lists the dependency caches the stack reads from outside the project. A
        session may otherwise read nothing outside the clone, so a build that opens a package's
        files there is refused. Draft it from the stack, and list only directories that exist
        (`ls -d`): .NET → `~/.nuget/packages`; Rust → `~/.cargo/registry`; Go → the output of
        `go env GOMODCACHE`; Java → `~/.m2/repository` (Gradle: `~/.gradle/caches`). Node and
        Python projects keep their packages inside the clone and need none. Never the home
        directory, a whole folder of it, or anywhere credentials live: the driver refuses those.
      - `network` is empty for almost every project: the public registries are already
        open. Add a host only when the project's own configuration names a private registry
        (a `nuget.config` source, an `.npmrc` registry, a pip index URL). Host name only: no
        `https://`, no path, no `*`. Never a source host or an API the product calls. Sessions
        reach nothing else; `WebFetch` and `WebSearch` stay off, and the auditor has no network.
      - **Quality gates.** The verifier runs every quality gate `CLAUDE.md` lists (build,
        lint, format, type check, the tests), not only the tests. List each one with its
        command and say, for each, whether it can run in the copy: does it need a file git
        ignores (a `.env` with a real key)? a running server or database? a person? Reason from
        what the command does, never from the tests alone. A gate that needs a real key means
        that file goes in `copy` (item c asks), or the owner is told on the Step 2 screen, in
        one line, that the last check of each epic may stop for them. The ones that can run
        are passed to the proof in item d. Do not print the list.
      - A `**Tests:**` line that names a shell alias or an activated environment (`python` for
        `python3`, a bare tool that lives in `.venv/bin`) cannot run unattended. Say which line
        and what it should say, and offer the change as rule 1 allows: one named line, the
        owner's yes to exactly that, then your commit — or the owner makes it.

   c. **Save what the run needs; ask only about `copy`.** (In `dry-run` mode save nothing:
      say what would be saved, and carry on.) Save `setup` (and, with the sandbox
      on, `readOnly`) without asking: autopilot cannot build without them, and the driver refuses anything broad or
      private. A `network` host (a private registry) is the one other thing to ask about, with
      adding it recommended when the project's configuration names it.

      ```bash
      node "${CLAUDE_PLUGIN_ROOT}/scripts/autopilot/driver.mjs" configure --project "<root>" --setup '<command>' --copy <path>,<path> --read-only <dir>,<dir> --network <host>,<host>
      ```

      Pass only the flags for entries that change; an empty value removes an entry. It keeps
      the file's other keys and refuses a path or host it cannot accept — print the refusal
      and correct the entry. Never write that file any other way, and do not commit it. What
      was saved goes on the Step 2 screen as one plain line, for example: "I set autopilot up
      so its copy installs what your project needs before each run."

      **A `copy` file is the owner's call**, because it may hold a key. Ask only when a test
      or a quality gate cannot run without it, one `AskUserQuestion` per file: "Let autopilot's
      build sessions read your `<file>`? <the check> cannot run without it." — options
      `Yes, copy it in (Recommended)` and `No — that check may stop for me`. The first
      option's description is the honest sentence: "Git never commits it. Build sessions can
      read it, and they have network access, so treat any key in it as one the build could
      use." (With `"sandbox": true`: "…they can reach only the package registries.") Recommend "No" instead when only an optional check needs the file.

      **Real money, asked before the proof spends it.** Item d runs the quality gates with the
      copied files, and a gate may call a paid service with the keys in them. So when `copy`
      holds a file (saved now or on an earlier launch), ask the real-money question before item d
      runs — in the same `AskUserQuestion` call as a copy question when one is asked (if the
      owner then says no to every file, nothing is copied: drop the answer and leave `realSpend`
      out): "A check
      may need to call a real outside service that costs money, using your keys (<the copied
      file names>). Allow that when it is the only way to prove something works?" — options
      `Yes — when a check needs it (Recommended)`, with the description "Otherwise that part is
      only proven against a stand-in, and autopilot tells you so", and `No — never spend`. The
      answer is the run's `realSpend` (Step 2 item 4). It is asked whether the run will be Full
      or Provisional: a Provisional run never answers money for the owner. With `No — never
      spend`, items d and e leave out the `--gate` flag of every gate item b found needing a
      copied file, and the Step 2 screen says, one line per gate under "Needs you": "<what the
      check is, in plain words> was not tried at launch: you said never spend". Not asked in
      `dry-run` mode, and not when `copy` is empty.

   d. **Prove it** — not in `dry-run` mode, which writes nothing: say the proof is skipped and
      carry on. Run `DRIVER prepare --project "<root>"` with a ten-minute timeout, adding one
      `--gate '<command>'` for each quality gate item b found runnable (not the tests: they
      always run), except one that needs a copied file when the owner said `No — never spend`
      (item c). It makes the
      clone (or brings it up to date), copies the files, runs `setup`, then runs the project's
      test command in the clone, in the same plain shell a run uses, and then each gate. It
      writes only inside the workspace and prints JSON; exit 1 means the proof failed. A gate
      never fails the proof: only the tests refuse a launch.
      - `ok: true` → print nothing yet; the Step 2 screen says it in one line. For each gate
        in `gatesFailed`, first try to fix it yourself (a `setup` step; a `copy` file through
        item c) and prove again. One that still fails becomes one line under "Needs you" on
        the Step 2 screen: "<what the check is, in plain words> does not pass in autopilot's
        copy, so each epic's final check will probably stop for you", with the one thing that
        would fix it. A gate in `gatesFlaky` failed once and passed when run again: say
        "<what the check is> failed once and passed when run again: a flaky check, which may
        stop an epic now and then", naming the tests in its `first.failing` when there are any,
        and do not try to fix it. Neither is a refusal. Then run
        the item 1 preflight again and use its output: the clone now exists.
      - `tests.skipped` is set (with `ok: true`) → the project has no test files yet in its
        declared test directories, so the test command was not run and the probe is skipped.
        Not a failure. Put this on the Step 2 screen, in place of the sentence that says the copy
        passes the tests: "This project has no tests yet, so autopilot could not check them
        before starting. The first epic that adds tests must leave them passing; its own
        checks run them." When a task epic (`kind` is `task`, `platform` empty, `skeleton`
        false) is queued, add: "<its label> is checked against its own list until then." A gate
        in `gatesFailed` that cannot run because there is no code yet is expected here: do not
        try to fix it, and give it no line.
      - `failed: "copy"` → print `problems`. `failed: "setup"` or `"tests"` → print that step's
        `tail`; when its `couldNotRun` is true say plainly that the command was not found in a
        plain shell and the tests never ran, which is a missing tool or setup step and not a
        failing test. `failed: "leftovers"` → `leftovers` lists files that setup or the tests
        changed or created and git would commit; the fix is a different setup command or a
        `.gitignore` line.
      - A failed proof is the one place the owner sees detail. Lead with one plain sentence
        on what is wrong, then the output. Diagnose from it, go back to item b with a
        corrected entry, save it and prove again — at most three rounds, without asking in
        between unless the fix is a `copy` file or a project fix. A fix that belongs in the project is
        offered only where rule 1 allows it (the `**Tests:**` or `**Build:**` line, a
        `.gitignore` line): name the exact change and ask. Anything else — a test that truly
        fails on `<integration>`, code, another line — is the owner's: say exactly what to
        change, and stop. After a project fix is committed, run item 1 again and carry on in
        this session.
      - **Never launch while the proof fails.** The run would stop at its first test check.

   e. **Probe the sandbox** — only when `launch.env.sandbox` is true; otherwise skip this
      item and say nothing. After the proof passes, and not in `dry-run` mode. The proof runs
      the tests in a plain shell. Build sessions run them inside a sandbox: no writes outside
      the copy, no network beyond the registries and `network`. Whether `dotnet`, `cargo`, `npm` or the project's
      own tools work in there is known only by trying, and a build that finds out costs an
      epic. The probe is one short real session (the `probe` budget: haiku, capped at
      `launch.config.budgets.probe.usd` dollars, usually a few cents), launched exactly as a
      build is, that runs the test command once.

      Run it without asking when no probe stands — `launch.env.prepared.lastProbe` is null,
      did not pass, or its `against` differs from the current `setup`, `readOnly`, `network`
      or test command — and skip it when one does. It is part of what the run needs, and it
      costs far less than the epic it protects. Say one line first: "Trying your tests the
      way a build session will run them (one short session, a few cents)…" Then
      `DRIVER prepare --project "<root>" --probe`, with the same `--gate` flags and a
      fifteen-minute timeout.
      - `probe.ran` false, or `probe.pass` true → nothing to print.
      - Otherwise lead with one plain sentence on what is wrong, then `probe.why`, every line
        of `probe.denials` (what the referee refused) and `probe.tail`. The usual causes: a
        tool writes outside the copy (a cache or home directory — make `setup` or the
        `**Tests:**` line point it inside the copy, or do the write in `setup`, which runs
        outside the sandbox); a tool reads a directory that is not in `readOnly`; a tool needs
        a host that is neither a public registry nor in `network`. Go back to item b, save the correction, prove and
        probe again — the same three rounds. **Never launch while a probe that ran fails**:
        every build would fail the same way. The session's files are under `<ws>/<probe.dir>`.

6. **Readiness table** — worked out, not printed (Step 2 item 2 shows the part that runs
   tonight; the whole table is given when the owner asks for details). One row per entry of
   `epics`, in the order given (phase and index order — do not re-sort):

   | Column | Source |
   |---|---|
   | Epic | `label` |
   | Depends on | `deps` (each as its own label), or `—` |
   | Tonight | From `eligibility` (not `status`): `eligible` → "runs"; `eligible` with `humanCheck: true` → "builds, then parks for you"; `park` → "parks before starting"; `skip` → "skipped"; `complete` → "already Complete". When the epic has a `gate` field, its `state` wins: `resume` → "resumes at `<gate.enters>`"; `waiting` → "waits for your decision"; `void` or `fresh` → "starts over" |
   | Why | `reasons`, joined; empty for a plain "runs" and for "already Complete" |

   Then mark as **blocked** any runnable epic with a dependency that is neither `complete` nor
   itself going to run to a merge tonight (a dependency that is skipped, waits for a decision,
   parks, or builds and then parks). The driver will not start it; say which dependency holds it.

7. **Scope and cost review.** For each epic that will run, look at `scopeFlags`. The flags
   are word matches and most are false alarms, so judge each one yourself: read the Scenario
   (`sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" text <TOR-ID>`) and decide whether its
   Given or Then really needs something an unattended session lacks or should not spend
   (network beyond the package registries; real keys or accounts; containers; big data; a long real wait;
   another platform). Print nothing for a false alarm, and no count of them. A real one is
   one line under "Needs you" on the Step 2 screen: the epic's label, what it needs in plain
   words, and what will happen ("will stop and wait for you"). Recommend dropping an epic
   only when it cannot succeed tonight. The full review is given when asked.

   **Connectors.** Sessions can use the owner's connectors (`launch.connectors`), read-only, and a
   browser on the app's local pages with the owner's saved sign-ins. A requirement that reads a
   result back from an outside service that no connector in `launch.connectors` reaches, or needs a connector to send, change or delete something, cannot be proven tonight
   and no answer during the run changes that: it is one "Needs you" line — the epic's label,
   the requirement in plain words, and "will be listed as not proven for real". Judge it
   yourself from the Scenario with the connector list in hand; the word flags do not say it.

8. **Nothing runnable.** Before stopping, look at the skipped epics. If any is skipped only
   because its status is not `Not Started` or because it belongs to someone else (the two
   reasons Step 2 item 1 allows), list them and ask with `AskUserQuestion` (`multiSelect: true`, one option per
   epic, by label, plus `None — stop here`; a numbered plain-text list instead when there are
   more than three) which the owner wants to queue explicitly. For those, do what was skipped while
   nothing was runnable (the stand-in question in item 3, items 5 and 7), then go to Step 2. Otherwise say that no
   epic is runnable and go to the closing screen: nothing is launched for an empty queue.
