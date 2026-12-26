# add — Step 2.0d: task epics and platform checks

Read at Step 2.0d, when its stub in `SKILL.md` says, and by plan-project Step 3C. Step numbers with no skill name are add's: in `${CLAUDE_PLUGIN_ROOT}/skills/add/SKILL.md`, except Step 2.0b (`REMOVAL_EPICS.md`), Step 2.0c (`ADOPT.md`), Step 2.0d (`TASK_EPICS.md`) and Step 6's template with its conditional lines (`SPEC_TEMPLATE.md`), all beside it. `states` and `check` are the lifecycle reports Step 1 item 4 loads.

---

### 2.0d: Task epic — work with no requirement of its own

A request of the form `task — <what>` or `platform check <system> — <TOR IDs and/or epic IDs>`,
or a description of work whose subject is not what the product does — a build pipeline, a
toolchain or dependency upgrade, a refactor, a migration nobody can observe, a run of finished
work on another operating system — is a **task epic**. It has no requirement of its own: its
spec's `## Done When` checklist is its definition of done, and `/peak-workflow:wrapup-epic`
verifies each item. A task epic whose sidecar also has `platform:` and `checks:` lines is a
**platform check**: it runs, on one more system, requirements that Complete epics own and
verified elsewhere, and fixes what differs there. It never owns those requirements, so their
owners, states and `check` findings do not change. Skip Steps 2.1 and 2.2: no requirement is
picked.

1. **No new behavior.** A task epic may not add or change anything a user or another system can
   observe; that is a requirement first. When `states` shows a live, unassigned requirement whose
   title covers the work, this is a normal epic: tell the user and continue at 2.1 with it.
   Otherwise (skip this for a platform check, and for work that makes a built requirement hold
   again, `task — make <TOR> hold …`: both fix only where the product differs from what a live
   requirement already states), use `AskUserQuestion`:
   - Question: `"Will this work add or change anything a user or another system can observe — a screen, a message, an output, an API response, a file the product writes?"`
   - Options: `["No — it changes how the product is built, run or checked, not what it does", "Yes — it changes behavior"]`

   On Yes, stop: `Behavior a user or another system can observe needs a requirement first.
   Capture it with /peak-workflow:capture-requirements, then plan it with /peak-workflow:add
   <description> (no plan yet: /peak-workflow:plan-project).`
2. **Platform check only — what it checks, and where.** The system is the words before the `—`
   (`Windows 11`, `Ubuntu 24.04`, `macOS 15`); they must name Windows (`Windows`, `Win11`), macOS
   (`macOS`, `Mac`, `OS X`) or Linux (`Linux`, or a distribution: Ubuntu, Debian, Fedora, Arch,
   Mint, RHEL, CentOS), which is how `start-epic`, `wrapup-epic` and autopilot tell whether the
   computer they run on is that system. If they don't, ask for it. When the vision, ConOps or
   `CLAUDE.md` (a `Target OS` line, say) names the systems the product supports and none of them
   includes this one, stop: `Supporting <system> is a scope change — run /peak-workflow:triage
   <request> first.` The targets after the `—` are TOR IDs or epic IDs; an epic ID
   stands for that epic's live, unwaived requirements, read when the check runs. Stop with the
   matching message on any target that is:
   - not live and not an epic ID: `<target> is neither a live requirement nor an epic.`
   - owned by no epic: `<target> is not verified yet: no epic owns it. Plan and finish it first
     (/peak-workflow:add; no plan yet: /peak-workflow:plan-project).`
   - owned by an epic that is not Complete (`states` `epic` and that sidecar's
     `status:`): `<target> is not verified yet (Epic <id> (<slug>) — <Name> is <status>). A
     platform check re-checks what is already Complete; finish that epic first.`
   - an epic ID with no live, unwaived requirement (a task epic, say): `<target> has no requirement
     to check.`
   - already in a platform check for the same operating system (another sidecar with `kind: task`,
     `platform:` words naming the same one of Windows, macOS and Linux, and every requirement the
     target stands for among those `tor-lifecycle checks <that epic>` lists): not Complete → `<target> is already being checked on <system> by Epic <id>
     (<slug>) — <Name>.`; Complete → `<target> was already checked on <system> by Epic <id> (<slug>)
     — <Name>. Re-check it there with /peak-workflow:wrapup-epic <id> reverify <TOR>.`

   Then ask with `AskUserQuestion`: `"Is there a <system> computer you can run this check on?"`,
   options `["Yes", "No"]`. On No, stop: `A platform check runs only on <system>. Without one, a
   CI job on a <system> runner can run the tests there: plan it with /peak-workflow:add task — run
   the test suite on a <system> CI runner (it records no per-requirement results).`
3. **Done When.** Draft the checklist: one line per item, checkable by someone who did not do the
   work, ending with how it is checked — `(command)`: a command and the result it must give;
   `(file)`: a file that must exist or contain something; `(look)`: what a person must see, and
   where. No item may promise behavior that no live requirement states (item 1). Every item must
   be checkable on this branch before it merges: something only a push or merge can show (a CI
   run on the hosting service, a deploy) is not an item — write what can be checked locally (the
   workflow file passes its linter, its commands pass here) and end the Description with the
   line `After pushing: <what to check>` (the first remote run, say), which wrapup lists. When the
   project has no tests yet and neither this epic nor one it depends on brings them, no item may need the tests
   to run, nor, with no code yet, the build or lint: check what the work itself leaves (the workflow
   file passes its linter, it runs each build, lint and test command of `CLAUDE.md`'s Verification &
   Quality Gates that is not still `TBD`; the Description names each one that is, for the walking
   skeleton to add), and make the line
   `After pushing: once the first code and tests are pushed too, <what to check>`. A platform check starts from:
   - `The tests citing the checked requirements pass on <system> (or are skipped there as a difference wrapup leaves for later): the files git grep -l <TOR> finds under the test directories, run with the Tests command (command)`
   - `The quality gates in CLAUDE.md pass on <system> (command)`
   - `Each operator-observed requirement it checks has its checklist performed on <system> (look)`
     — only when one of them carries `# Verification: operator-observed`.

   Show the list and use `AskUserQuestion`: `"Is this the Done When list for <Name>?"`, options
   `["Use it", "I'll change it"]`.
4. Generate the epic ID as Step 2.2 does (**Assign the epic ID**). The Name is `<what>` for a
   task (in title case), or `<system> check of <targets>` for a platform check, using the owning
   epics' Names when the targets are epic IDs. Continue at Step 3. A platform check depends on
   each epic that owns what it checks (Complete, so it is not blocked). Then Steps 4–9: the spec gets the `## Done When` section and the
   sidecar the `kind:` line, plus `platform:` and `checks:` for a platform check (Steps 6 and 7).
   Skip the whole-capability check. A task epic has no `## Screens` section and no Design note.
