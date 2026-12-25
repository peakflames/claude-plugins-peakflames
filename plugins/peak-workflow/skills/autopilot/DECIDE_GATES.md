# autopilot — Step 4 item 5: Decide the parked gates

Read at Step 4 item 5. Step numbers with no skill name are autopilot's; the file map in `${CLAUDE_PLUGIN_ROOT}/skills/autopilot/SKILL.md` says which file holds each. `<root>`, `<ws>`, `DRIVER` and rules 1–4 ("Four things this skill never does") are defined at the top of `SKILL.md`. `<runDir>` is the latest run's `runDir` (Step 4 item 1).

Contents: a What there is to look at (human-check, pictures, what must be seen for real) · b Ask (a technical stop at its limit, a requirement, thin-review, the human-check form) · c Record · d Say what the answer does

---

5. **Decide the parked gates.** For each gate in the status output's `waiting`, in order — read
   the gate file itself, `<ws>/<file>`: `report.json`'s entry leaves out its pictures, `page`,
   `claudeMd`, `artifactNotes` and most of `live`. A gate listed under
   `autoContinue` is not asked: the owner's standing answer covers it and Step 0 continues it.
   Nor, while a run is going and status says `look` is `after`, is a `human-check` gate with no
   `checks`, unless its question names a Done When list: the driver answers it when the run ends.
   Because the popup hides the chat, the question text itself must carry what stopped and
   what an answer does:

   a. Show the gate's `label`, `kind`, `why`, and what there is to look at: the `artifacts`
      (paths under `<ws>`; `clone:` means inside `<ws>/clone`); when `tor` is set, that
      requirement's Scenario (`sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" --root "<ws>/clone" text <tor>`);
      the `branch` the work is on; the session's files in
      `<ws>/runs/<gate's run>/epics/<epic>/<session>/` (a gate may come from an earlier run, and
      step names repeat across runs); and —
      for an `audit` gate — that epic's high findings with their evidence. If `artifacts` is
      empty, say so and point to the session's files and the branch. Offer to open any of
      them; reading is fine, changing anything is not.

      **A `human-check` gate with `claudeMd`:** the first epic changed the project's
      instructions file, which every later session follows. Before the question, print "This
      epic also changed the project's instructions (CLAUDE.md), in: <claudeMd.sections>" and
      then `claudeMd.lines` as they are (`+` added, `-` removed; say so once), plus "and
      <more> more lines" when `more` is set. A change the owner does not want is "Not right —
      describe".

      **For a `human-check` gate, do the opening for them.** Many owners are not developers.
      For each path in the gate's `open` list (a built page, a chart), run the system's opener
      yourself — macOS `open "<path>"`, Windows `powershell.exe -NoProfile -Command
      "Start-Process '<path>'"` (a `'` in the path written twice; never `cmd.exe /c`, which Git
      Bash turns into a bare prompt that opens nothing), Linux `xdg-open "<path>"` — and say: "I've opened `<file name>` for you; it should be in front
      of you now." Then give the full path on its own line in case nothing appeared. If `open`
      is empty, say there is nothing to open and show `run-output.txt` in the chat instead.
      Then print each entry of `checklists` (the steps the build wrote for looking at it) as a
      short numbered list under "How to check it", in plain words. Never ask the owner to find
      or open a file themselves.

      **The app did not start for the look.** When a gate's `artifactNotes` says the run command
      did not start cleanly, the command autopilot uses to start the app for a person is stale
      (an epic changed how the app starts). Say so in one line, and offer the start command the
      epic's handoff or `docs/architecture.md` gives, through `AskUserQuestion`: "Use
      `<command>` to start the app for the next looks?" (Yes / Not now). On Yes run
      `DRIVER configure --project "<root>" --human-check "<command>"` (`<epic id>=<command>`
      sets it for one epic; an empty value removes it). Never set it unasked; the gate's own
      question is still answered on the pictures.

      **Pictures of the screens.** The gate's `pictures` list holds the screenshots the build
      took for this look, each with `path` and `shows` (the build's own caption). They are what
      the owner judges, so put them in front of the owner before asking anything. A gate with a
      `page` (one HTML page with every picture, its caption and the question; also first in
      `open`): open that page once, as above, and nothing else for the pictures — say "I've
      opened one page with the <n> pictures." A gate without one (an older gate): open them all
      in the system's picture viewer with one command, so they can be paged through and zoomed —
      macOS `open -a Preview "<path>" "<path>" …` (one Preview window), Windows
      the `Start-Process` command above for each, Linux `xdg-open "<path>"` for each — and say "I've
      opened the <n> pictures in <Preview / your picture viewer>." When the `SendUserFile` tool
      exists, also send them in one call with the captions, for an owner on another device. Then
      list them, one line each: "<n>. <shows>". Say that the final check will look at the same
      pictures and report what it sees.

      **Before you start the app from autopilot's copy** (to take pictures, or for a live check):
      there is one copy, and a run builds in it. While a run is going, or was cut off and not picked
      up, do not start it: say in one
      line that this question waits until the run has ended, leave the gate, and ask it when
      Step 0 lists it then. With no run going, first put the copy on the gate's `branch`:
      `git -C "<ws>/clone" checkout <branch>`. If the copy has uncommitted changes, or git refuses,
      say so and treat the gate as `Decide later`. The next run, or the closing screen, moves the
      copy again.

      If the question says the epic changed screens (an older gate: "UI epic") and `pictures` is empty, the build left nothing to judge
      (a build from before pictures were required, or one that failed to take them). Say so in
      one line and offer, with `AskUserQuestion`: `Take the pictures for me (Recommended)` —
      you start the app from autopilot's copy the way the project's own notes say, take a
      screenshot of each screen the requirements name with the browser tooling the project
      has, stop what you started, and show them; `Ask me the question now`; `Decide later`.
      Taking them reads and runs autopilot's copy; it never changes a file there or in the
      project, and never needs a sign-in from the owner.

      **What must be seen for real.** When the gate has `live`, each entry names a requirement
      (`tor`) that only counts when the owner sees it on the running build, the way its
      checklist (`checklist`, printed above under "How to check it") says: a real sign-in, a
      real device, the real service. A picture does not count for it: the pictures were taken
      with a stand-in, and the final check refuses a yes given from them. Say that in one line
      before the form, then offer, with `AskUserQuestion`: "<what the checklist needs, in plain
      words> can only be checked for real. Check it now?" — options
      `Start it so I can check for real (Recommended)`, with the description "I start the app
      from autopilot's copy; you do <the one thing only you can do>, about <n> minutes at this
      computer", and `Not now`, with the description "This epic waits for you; nothing is
      rebuilt and nothing fails. Everything else carries on".
      - **Start it:** start the app from autopilot's copy the way the checklist's Given says
        (the same rules as taking pictures: read and run, never change a file), tell the owner
        exactly what to do, wait for them, ask the form (item b), then stop what you started.
      - **Not now:** treat the gate as `Decide later`. Do not ask the form for these lines and
        never record a yes for them from the pictures.
      When the checklist needs nothing started (it only says to open a file you have already
      opened), skip the offer: looking at that file is the real thing.

   b. **A technical stop at its limit.** When the `waiting` entry itself has `options`
      (`Try again`, `Leave it for now`), autopilot has already answered this epic's
      technical stops as often as the owner agreed. Ask the entry's `question` and those two
      options with `AskUserQuestion`, exactly as given: the gate's own question and options in
      `report.json` are not shown, and `Leave it for now` is this question's `Decide later`.
      `Try again` is recorded in item c with `--answer "Try again"`; the driver picks how
      to try. Every other gate:

      **Ask the gate's own question.** Use `AskUserQuestion` with `question` verbatim and
      `options` verbatim as the option labels, plus one more option, `Decide later`. No
      "(Recommended)", no reordering, no added options. If the question's own text carries a
      recommendation (a build session's deferral question does), say before asking that it is
      that session's recommendation, not autopilot's and not yours. A gate with four options goes
      in the popup with its four options and no `Decide later`: say in the lines before it
      "Close the popup to decide later." If the gate has fewer than two options or more than
      four, do not use `AskUserQuestion`: print the question and its options as a numbered list
      and take the typed answer.

      **A question about a requirement, in plain words first.** When the gate's `kind` starts
      with `amendment`, or its question says a requirement looks wrong or cannot be met, the
      owner needs to know what the rule is for before they can judge it. Before asking, say in
      three short lines: what the requirement is for, in one sentence with no ID and no
      Given/When/Then; why it cannot be met as written; and what each answer does —
      "Amend: the build rewrites this one requirement as proposed, in your name, and carries
      on. Nothing else in the requirements may change." Read the requirement's text (`tor-lifecycle text <TOR>`) and where
      it traces to (its feature file's `.feature.tracing.json`) for the first line; never guess it. A gate with no options (`preflight`) has no answer
      to record — the fix is in the project, and it clears when preflight passes: say what to
      fix (its `question`) and move on.

      **A `thin-review` gate, in plain words.** Only a run before 3.1.0 asks this: a thin
      review is now one line in the report and never stops an epic. The independent reviewer, run twice, opened
      too little of the work to vouch for it (`read` of `of` changed code files;
      `unread` names the files it left). Before asking, say in two short lines: "The reviewer barely looked:
      it opened <read> of <of> changed files." and what each answer does — "Verify as built:
      the final check runs on the work as it is, without a real review. Review again: a new
      reviewer reads the whole epic from the start."

      **Say what an option asks of the owner.** The run is unattended, and the popup hides
      the chat. When an option can only work with the owner at this computer — it opens a
      browser for a sign-in, needs a device plugged in, wants them to look at something —
      add one plain sentence to the end of the question text, after the gate's own words:
      "Choosing '<that option>' means you must be at this computer in the next few minutes:
      <what you will be asked to do>." That is a fact about the option, not a recommendation;
      the labels and their order stay as the gate gives them.

      **A `human-check` gate with `checks` is a short form, not the gate's own question.**
      `checks` holds the requirement's own Then lines: what a person must see for it to be met.
      Ask one `AskUserQuestion` question per entry, at most four per call, in `n` order. The
      question is the line as a plain question a non-developer can answer by looking (for
      "every label should be readable in full, with no label drawn over another label or over
      a bar": "Can you read every label in full, with none overlapping?"); the options are
      exactly `Yes, I saw this`, `No`, `Couldn't tell`, and each option's description quotes
      the line verbatim. Do not ask the gate's `question` as well: the answers decide it.
      - If the gate has `asks` (the verifier asked for more after an earlier look), show them
        first in plain words, and say that what was recorded before is kept: only these lines
        are asked.
      - Every answer `Yes, I saw this` → the answer is `Looks right`. No note is needed; offer
        "Anything you want to add?" once and accept "no".
      - Any `No` → the answer is `Not right — describe`. Ask in plain text: "What is wrong, and
        what should it look like instead?" That is the note; it briefs the repair.
      - Any `Couldn't tell` → help them look again (re-open the file, re-read the step). If it
        stays, record nothing and treat the gate as `Decide later`. Never turn it into a yes.

      Never tick a line for them and never infer an answer from the artifacts: each yes is the
      owner's observation, and the next run hands it to the verifier as such.

      **A `human-check` gate without `checks`** (an older gate, or a UI epic with no
      operator-observed requirement) keeps the earlier flow: ask the gate's own question, then
      "What did you do to check it?" (`AskUserQuestion`, `multiSelect: true`, up to three ways
      of looking built from `artifacts`), then in plain text "In a sentence or two, what did you
      see?" or, after `Not right — describe`, "What is wrong, and what should it look like
      instead?" The note is `<what they did>. <what they saw, verbatim>`; never write it for
      them. The driver refuses a look with neither a note nor the form's answers.

   c. **Record what the owner chose**, exactly, unless it was `Decide later`, or `Leave it for now`
      with nothing written (with a note, record it: `decide … --answer "Leave it for now" --note
      "<their words>"` keeps the note for the session that takes the epic up later):

      ```bash
      node "${CLAUDE_PLUGIN_ROOT}/scripts/autopilot/driver.mjs" decide --workspace "<ws>" --gate "<file>" --answer "<the chosen option label>"
      ```

      For a `human-check` form, add `--observations '<json>'`: an array with one
      `{"n": <the check's n>, "answer": "yes" | "no", "how": "live" | "pictures"}` per entry of
      `checks` (and `--note` for the words that go with a "no"). `how` is how the owner saw
      that line: `live` on the running build or in the opened file, `pictures` from the
      screenshots alone. The driver refuses a yes from `pictures` for a requirement the gate
      lists in `live`. The driver refuses a missing line, a "couldn't tell", and
      an answer that does not follow from the lines.

      `<file>` is the gate's `file` value. Add `--note "<their words>"` when the owner explained
      the choice; for a `human-check` gate the note from item b is required unless `--observations` is given with every line a yes. The command writes
      `decided: {answer, by, date, scope: "next-run"}` into the gate file, with `by` taken from
      `git config user.name`, else from the newest commit a person made in the project, and
      re-renders the report. If it refuses with "no name to record", ask the owner once, in
      plain text, what name to record, and run it again with `--by "<their name>"`; use that
      name for every later `decide` and `continue` in this session. It refuses an answer that is not one of
      the gate's options; if it refuses, ask again — never substitute a different option.

   d. **Say what the answer does, and what the owner will see**, from the command's output.
      When it has `noteGoesTo`, say who will read their note, in its words ("Your note goes to
      the final check that starts next, and every later session of this epic"); when it starts
      with "nobody", say so plainly and that the note is kept. Then say:
      "Recorded. I'm continuing this epic from where it stopped." (While a run is still going:
      "Recorded. This run picks it up after the epic it is working on." For "Start over":
     "Recorded. It starts over once this run has ended.") The session that asked picks up
      where it was; it does not start the step over. When the chosen option needs the owner,
      add what to expect, so they are never left waiting on a guess: "Stay at this computer.
      In a minute or two <a browser window will open for you to sign in>. You do not need to
      run anything; I'll tell you when it is waiting for you and when it is done." Nothing
      else here: no conditions, no commands, no alternatives. An answer that tells the session to stop (a deferral gate's
      "Stop — I'll take it from here") is replayed like any other and the epic parks or fails
      again: say that in the same sentence, and that the epic then waits for someone who
      maintains the code.
