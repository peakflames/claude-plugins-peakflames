# autopilot — Closing screen

Read at the Closing screen. Step numbers with no skill name are autopilot's; the file map in `${CLAUDE_PLUGIN_ROOT}/skills/autopilot/SKILL.md` says which file holds each. `<root>`, `<ws>`, `DRIVER` and rules 1–4 ("Four things this skill never does") are defined at the top of `SKILL.md`. `<runDir>` is the latest run's `runDir` (Step 4 item 1).

Contents: The screen · What each part comes from · What needs you, and the guided pass · Do this next · When the owner asks for the full report

---

## Closing screen

Where every session ends: Step 0 said `fetch` or `nothing`, the owner stopped the run, or they
chose to decide later. Run the Step 0 status once more — without `--queue`, so it also sees
work that was not in this session's queue — and print one short screen from it.
Leave out a part that has nothing to say.

```
## Autopilot is done for now

**Finished and merged:** <each label in `merged`>
**What autopilot decided, kept with the work:** <only when `merged` has entries> `docs/implementation-plan/session-handoffs/epic-<id>-autopilot.md` for each
**Design choices no requirement dictated:** <only when `derived` has entries> <the sum of each entry's `count`>, listed in each epic's record
**Waiting for you:** <each gate in `waiting`: the epic's label and, in a few plain words, what is asked>
**Not finished:** <each epic of `epics` that is not merged and has no waiting question, with why in plain words>
**Spent:** $<spentUsd> of $<runBudgetUsd>

**What the verifier saw in the pictures:** <only when `seen` has entries>
- <epic, short> — <each of its lines, as written>

**Not proven for real:** <only when `unproven` has entries>

**Seen wrong and left as is:** <only when `left` has entries>
- <epic, short> — <each line, as written>

**Decided for you:** <only when `decidedForYou` has entries without `prototype`>
- <epic, short> — <why>, so autopilot <did>

**Screens merged without your look:** <only when `unlooked` has entries without `prototype`>
- <epic, short> — <n> pictures, sent now for you to review

**Decided for you in this provisional run:** <only when `mode` is `provisional`, or one of its four sources has an entry>
- <requirement, in plain words> — changed as the planner proposed. It read: <was>. Proposed: <proposed>
- <requirement, in plain words> — left for a later epic, as the builder recommended
- <epic, short> — a defect the final check saw was left as is (<did>): <the defect, in plain words>
- <epic, short> — the independent reviewer barely looked, twice; the final check ran anyway (<did>)
- <requirement, in plain words> — nobody observed it; it is recorded as not verified. Still to see: <clauses>. To check it later: <check>
- <epic, short> — your look was skipped: <n> pictures, sent now<, and the changed lines of the project's instructions file>

**Fixed during the final check, without asking:** <only when `fixes` has entries>
- <epic, short> — <what the verifier asked, in a few plain words> (<files>)<; tests that check less: <path> — <its reason>>

**Connectors used:** <only when `connectors` has an entry with `offsite` or `refused`>
- <epic, short> — off-site pages: <hosts of `offsite`>; refused: <`refused`>

**Things autopilot got in the way of:** <only when `friction` has entries>

**What needs you, and how to clear each** (<n> items; none of it stopped the work) <only when `leftForYou` has entries>
- <epic, short> — look at its screens (<n> pictures: <see>). Seen them? Tell me "looks right" / "not right: …" / "later".
- <epic, short> — decided for you: <what>. Keep it, or change it with /peak-workflow:quick-fix.
- <TOR> — nobody observed it. When you can: <clear>.
- …

**Do this next:** <exactly one thing>
```

- **What autopilot decided, kept with the work**: when an epic merges, autopilot writes its
  decision record beside the epic's handoffs (the questions it asked and who answered, what it
  decided itself, what it changed without asking, the look, and what its checks left), and it
  comes into the project with the work. Say it in one line, naming the file per merged epic. An
  epic merged before records existed has none: when the owner asks for one, put the copy on `<integration>` (as under **The guided pass**) and run
  `DRIVER record --workspace "<ws>" --all --json`, which writes them into autopilot's copy only
  (never the project), say in one line which epics it wrote, and go to Step 0, which then
  offers to bring them in. Refused because a run is going: try again when it has ended.
- **Design choices no requirement dictated** comes from `derived`: per merged epic, how many
  choices the final check found the code making that no requirement decides (a timeout, how a
  partial failure is handled, a source of truth). Give the total in one line and say they are
  listed in the epic's record, for a person to review; none of them stopped anything. Never
  list them here.
- **What the verifier saw in the pictures** comes from `seen`: for an epic with screens, the
  final check opens the build's screenshots itself and says what is in each. These are its
  words; give them as written, and never drop a line that says a picture did not match.
- **Screens merged without your look** comes from `unlooked`: the project's `autopilot.json`
  has `"look": "after"`, so an epic that only has screens did not stop for the owner; the final
  check judged the pictures. Send each epic's `pictures` with `SendUserFile` when that tool
  exists (otherwise give the folder), and say each is listed under **What needs you**, with
  how to clear it. To turn it on or off the owner
  says so in plain words ("don't stop to show me screens"): run
  `DRIVER configure --project "<root>" --look after` (or `before`); never set it unasked.
  Turning it on also answers a look at screens that is already waiting (the output's
  `answered`): go to Step 0, which relaunches. It never answers a line a person must observe.
  **The run budget** works the same way: it is per launch, $250 by default, and "make the
  budget $<n>" for the project is `DRIVER configure --project "<root>" --run-budget <n>`, with
  the figure the owner named. Never save a computed remainder ("what is left of $250") as the
  project's budget: every later launch would start with that. A relaunch that continues a
  stopped run carries on with what is left of its launch's budget (status `relaunch.config`
  does this, never the project file). A higher project budget also raises the budget of the
  chain in progress. Only on the closing screen, and only when the last run stopped at its budget:
  if the question that stop left was put off, ask it again now, this once (Step 4 item 5); then
  go to Step 0, which carries the run on. Anywhere else, save it and go on where you were.
- **Fixed during the final check, without asking** comes from `fixes`: what the final check
  found and the answer autopilot took from its own recommendation (`asked`, in plain words, each
  ending in the answer), and every file outside `docs/` it changed (`files`). The final check
  checked its own fixes; say so once under the list. An entry with `weakened` names a test it
  changed that now checks less, with the reason it recorded: give each one and its reason, and
  never leave one out. An entry with `redundant` names tests it removed under the project's
  requirements-based testing rule (kind and reason each), and one with `cited` names tests it
  cited to their requirement (`path → TOR`): list them on their own lines, not as checking less.
- **Decided for you** comes from `decidedForYou`, the entries without `prototype`: the
  technical stops autopilot answered itself. One line each, by epic: "<label>: <why>, so
  autopilot <did>."
- **Decided for you in this provisional run** is shown whenever status says `mode` is
  `provisional`, and also in a full run that finished work an earlier provisional run began
  (one of the sources below has an entry). It is the brake on a run that did not stop: where a full run would have asked
  the owner, this one went on, and every such place is listed here, none folded into a
  count. It has four sources. The `decidedForYou` entries with `prototype`: a requirement
  changed on a session's proposal (`kind` `amendment`; give `was`, the text as it read, and
  `proposed`, both as written), and a deferral or a fix taken on the builder's
  recommendation (`did` says which), a defect the final check saw and left as is (`kind`
  `defect`, from runs before 3.1.0), and a review that was thin
  twice (`kind` `thin-review`, from runs before 3.1.0; `did` says how much it read). `unobserved`: a requirement only a person can observe,
  merged recorded as not verified, never as verified; give its `clauses` as what is still to
  see, and its `check` exactly as given, as what re-checks it once the work is in the
  project and a person is there. The `unlooked` entries with `prototype`: send each epic's
  `pictures` with `SendUserFile` when that tool exists (otherwise give the folder), and when
  the entry has `claudeMd`, show its `lines`: every later session follows that file. An
  entry with `dropped` belongs to an epic that was started over; leave it out. When all
  four are empty, say "Nothing was decided for you." Then one sentence: each is listed under
  **What needs you**, with how to clear it; work built on a wrong correction may need to change
  with it.
- **Not proven for real** comes from `unproven`: what the independent reviewer or the
  verifier said was never exercised against the real thing — a paid service replaced by a
  stand-in, a call the verifier chose not to make, a check only a person can do. The epic
  merged anyway, so this is the one place the owner learns it; a clean "merged" above it
  would otherwise be read as "fully proven". One line each, by epic, in plain words: what was
  not proven, and what it was checked against instead ("The cost of each clip was only tested
  against a stand-in for OpenRouter; no real request was sent."). Never soften it, never
  leave one out, and never fold it into a count. If there are more than five, show five and
  say how many more the full report holds. Then one sentence on what the owner can do: run
  autopilot while they are at the computer, so a check that needs a person is done for real,
  or queue work that proves it.
- **Connectors used** comes from `connectors`: per epic, the pages outside the app a browser
  call ended on (a sign-in the app sent it to, or a link it followed and then clicked on) and
  the connector calls refused as writes. Name every off-site host; the owner signed in on that
  browser, so each is worth a look. An epic whose use stayed on local pages and reads is left
  out; its `line` is in the report.
- **Seen wrong and left as is** comes from `left`: what the final check saw wrong in the
  merged work and did not fix (wrong copy, a stray character, a layout broken at one width),
  either because it was not this epic's or because it was left as is. It is not "not proven":
  each one is a known defect. One line each, by epic, as written; never leave one out and never
  fold it into a count. Then one sentence: any of them is a `/peak-workflow:quick-fix` away.
- **What is left for later, and where it is kept.** Whenever this screen showed anything
  under "Decided for you in this provisional run", "Screens merged without your look", "Not
  proven for real" or "Seen wrong and left as is", the **What needs you** section lists each of them
  with the one thing that clears it; end that section with one plain sentence: "What still needs a person is also
  written into your project. Once the work is brought in, run `/peak-workflow:status` there at
  any time: its 'Left for Later' list shows each one with the one thing that clears it, and an
  item drops off the list when it is done." Say it once. What is written there: a correction
  nobody approved, a requirement nobody saw working, a requirement left for a later epic, the
  screens (and a CLAUDE.md change) merged without a look, and each "not proven" note. What is
  not: a fix a session made on its own recommendation (nothing is left to do for it), and any
  note the run's log says could not be written (`autopilot.log`, "not written into the
  project") — name those here, so the owner does not look for them in status.
- **Things autopilot got in the way of** comes from `friction` (what the referee refused,
  grouped, with a `count`): at most five lines, each in plain words a non-developer follows
  — "It stopped the build from writing outside its own copy of the project (3 times)" — and
  never the raw `reason`. Leave out a rule that did its job once and cost nothing. This list
  is how the owner learns that a rule is fighting their project: say which one cost the most.
- **What needs you, and how to clear each** comes from `leftForYou`: everything the work left
  for a person, every decision made in their name, and every screen to look at, one line each,
  with the one thing that clears it (`clear`). Never fold an entry into a count and never leave
  one out. By `kind`:
  - `look`: "<label> — look at its screens (<pictures> pictures: <see>). Seen them? Tell me
    "looks right" / "not right: …" / "later"." When the entry has no `confirm` (the work is
    already in the project), the second sentence is "When you have: <clear>."
  - `decided`: "<label> — decided for you: <what>. Keep it, or change it with
    /peak-workflow:quick-fix." `amendment`: "<tor> — changed as the planner proposed (was:
    <see.was>; now: <see.proposed>). Keep it or change it: <clear>."
  - `unobserved`: "<tor> — nobody observed it. When you can: <clear>." `unproven`: "<label> —
    not proven: <what>. <clear>." `left`: "<label> — left as is: <what>. <clear>."
    `deferred`: "<tor> — left for a later epic; <clear>." `platform-fail`: "<what> — you left
    it for later. <clear>." `claude-md`: "<label> — <what>.
    The changed lines: <claudeMd.lines>. <clear>." It never stopped the epic.
  - `skipsUnread`: one line, "Autopilot could not count skipped tests from your test command's
    output, so that check was off" — nothing to clear.
  - An entry with `answered.answer` `wrong` shows the owner's note and its `clear`; one with
    `later` says "(you said later)".

  **The guided pass.** When an entry has `confirm`, it can be cleared now, before the work is
  brought in. Offer once with `AskUserQuestion`: "Go through the <n> that can be cleared now?"
  — options `Yes`, `Later`. On yes, one epic at a time, looks first:
  1. **Looks:** send `see` (the page of pictures) with `SendUserFile` when that tool exists,
     otherwise open it for them (macOS `open`, Windows `Start-Process`, Linux `xdg-open`) and give its path; then ask "<label>: do its screens look right?" — options `Looks right`,
     `Not right`, `Later`. On `Not right`, ask what is wrong in their words.
  2. **Decided for you:** "<label>: <what>. Keep it?" — options `Keep it`, `Change it`, `Later`.
     On `Change it`, ask what should change.
  3. **Not proven** (`confirm` `epic-note`): one question per epic, since one answer covers
     every "not proven" note of that epic (never its "left as is" defects): "<label>: <each
     `what`, one per line>. Is this acceptable as it is?" — options `Acceptable`,
     `Not acceptable`, `Later`.

  **The copy must be on `<integration>`** to record an answer, and the last epic may have left it
  elsewhere. Before the first one, when no run is going or cut off and
  `git -C "<ws>/clone" status --porcelain` prints nothing, run
  `git -C "<ws>/clone" checkout <integration>`. If it cannot be moved, say the answers cannot be
  recorded now and leave them on the list.

  Record each answer:
  `DRIVER confirm --project "<root>" --workspace "<ws>" --epic <epic> --what <confirm> --answer right|wrong|later [--note "<their words>"] --json`
  (`Looks right`, `Keep it`, `Acceptable` → `right`; `Not right`, `Change it`, `Not acceptable`
  → `wrong` with their words as the note; `Later` → `later`). Say its `say` in one line. A
  `right` on a look or a note is written into the epic's status file in autopilot's copy and
  comes into the project with the work, so the project's `/peak-workflow:status` drops it too.
  When the output has `inProject`, the work was brought in meanwhile: say its `say` (the
  reverify to run in the project). Then run the Step 0 status once more and show what is left
  of the section; "Later" leaves an entry on it, and after bring-in `/peak-workflow:status`
  keeps it.
- **Do this next** is one action, chosen in this order. A cut-off run that was not picked up comes
  before all of them (Step 0). Items 1 and 2 are done now, with the owner; however one ends, run
  the Step 0 status again (without `--queue`) and also say the first of items 3 and 4 that
  applies, or only item 3 while `sync.state` is still `diverged`:
  1. `sync.state` is `diverged` → go to **Diverged** (Step 1 item 3, `READINESS.md`).
  2. `sync.fetch` has lines (merged work waits in autopilot's copy, whatever `next` says) →
     do it for them ("Do it for them", in `SKILL.md`). Offer, with `AskUserQuestion`: "The
     finished work is in autopilot's private copy. Bring it into your project now?" —
     options `Bring it in for me (Recommended)`, with the description "I add it on top of
     your `<integration>`. Nothing of yours is changed or overwritten, and nothing is
     pushed", and `Not now`. On yes, run the two lines of `sync.fetch` in the project (the
     first shows what comes in, the second brings it in), then say in two lines what came
     in (which epics) and that it has not been pushed. Then tidy up, without leaving either
     to the owner:
     - Delete the temporary branch the fetch made, `git branch -D autopilot/<integration>`,
       once the second line has succeeded. It is autopilot's own, and the work is now in
       `<integration>`: no question, no line about it.
     - If `git status --porcelain -- .claude/peak-workflow/autopilot.json` shows the
       project's autopilot settings changed or new, offer, with `AskUserQuestion`:
       "Autopilot's settings for this project (<what changed, in plain words: the setup
       command, 'look at screens after', the budget>) are not saved in git yet. Save them
       with a commit?" — options `Commit it for me (Recommended)`, with the description
       "Only that one file, so other computers and teammates get the same setup. Nothing is
       pushed", and `Not now`. On yes:
       `git add .claude/peak-workflow/autopilot.json && git commit -m "chore(autopilot): project settings" -- .claude/peak-workflow/autopilot.json`.
       Never stage anything else.

     If the second line of `sync.fetch` refuses, change nothing and say why in plain words. When
     the project has moved on, go to **Diverged** (Step 1 item 3, `READINESS.md`); when a file is
     in the way, name it and stop. On `Not now` to bringing the work in, say one line: the work stays safe in
     autopilot's copy, and `/peak-workflow:autopilot` offers this again.
  3. Questions still wait → "Run `/peak-workflow:autopilot` when you are ready to answer
     <n> question(s).<only when `ready` is empty:  Nothing else runs until then.>"
  4. `next` is `readiness` or `continue` (work remains that was not in this queue, the run
     reached its budget, or a technical stop can be continued) → "Run `/peak-workflow:autopilot` to carry on with <what is left>."
  5. Otherwise → "Nothing. Everything autopilot built is already in `<integration>`."

Then one line, and only this line, for everything else: "I can also walk you through the
full report if you ask." Show the report's own "Do this next" list only when the owner
asks. When they do ask:
- **Bring the work in** (asked later): the same offer as item 2 of **Do this next**. Add that the private clone is the
  only copy of that work until it is fetched, so the workspace must not be deleted first; that
  a resumed epic's history includes a `wip(autopilot)` commit from its park, which is
  expected; and that decisions not yet used stay usable however the work is merged, as long
  as the parked branch still merges cleanly into `<integration>`.
- **How long a decision holds**: while that branch is unchanged and still merges cleanly
  into the integration line; otherwise it is void and the epic is planned again.
- **The full report**: `<runDir>/report.md`; its last section explains every term.

Then stop.
