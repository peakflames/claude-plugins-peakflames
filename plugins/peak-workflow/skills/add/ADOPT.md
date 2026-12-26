# add — Step 2.0c: adopt requirements already built

Read before Step 1 when the request starts with `adopt`. Step numbers with no skill name are add's: in `${CLAUDE_PLUGIN_ROOT}/skills/add/SKILL.md`, except Step 2.0b (`REMOVAL_EPICS.md`), Step 2.0c (`ADOPT.md`), Step 2.0d (`TASK_EPICS.md`) and Step 6's template with its conditional lines (`SPEC_TEMPLATE.md`), all beside it. `states` and `check` are the lifecycle reports Step 1 item 4 loads.

Contents: the form and its plan suffix · 1: Check each TOR · 2: No confirmation · 3: Phase · 4: Branch · 5: Sidecar and verify · 6: Spec · 7: Phase index row · 8: Commit and ship · the summary's wording

---

### 2.0c: Adopt requirements already built

A request of the form `adopt <TOR>, <TOR>… — <what>`, optionally ending `(plan <path>, step
<id>)`, is an **adoption epic**: the requirements are already built and tested, but no epic owns
them (doctor's convert batches, or capture-requirements Step 3E's "No owning epic"). It writes one
epic for them, has a fresh agent verify them, and records the epic **Complete** — there is nothing
to build, so no `start-epic` or `wrapup-epic` follows. Parse it: the
TOR IDs before the `—`, the `<what>` after it (the epic's Name), and the plan suffix. Skip Step
2.0 (there is no `[issue #N]` prefix) and Step 2.1.

**With the plan suffix**, this form follows the **Plan-step protocol** of
`${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md`, plus its **Delegated mode** under
`continue --all`: it reads the step and the plan's answers from the plan file on the base branch
and asks none of them again. It is the only form of this skill that commits. Before Step 1's
loads it checks out and pulls the base as `quick-fix` Step 3 item 2 (`${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/SKILL.md`; read only the items cited here) does, in place of Step 1
item 0's freshness check, so item 1 below reads the current `states`.

Step 2.2's **Product not planned yet** stop applies here too, before item 1: write and tick nothing. With the plan suffix, leave "or run this
command on it" out of its message, since this form always starts from the base. Under
Delegated mode the report ends `PARKED: the product is not planned yet — run /peak-workflow:plan-project
first | It is planned now — run this step again (what the plan gave to an epic is left out) | nothing | the
adoption | Decide later: this step stays open`, with no `wip:` branch.

1. **Check each TOR** against `states` (Step 1 item 4), and leave out any that fails. Name each
   one left out, with its reason, under **Left out** in the Step 9 summary — with the plan suffix,
   in the step's `Done:` line too.
   - It must be live and unassigned, `state` `Specified`. Owned since the plan was written:
     `already owned by <id> (<slug>) — <Name>`. Disputed: `resolve with
     /peak-workflow:capture-requirements <TOR> first`. Retired or superseded: `no longer a
     requirement (<CR-ID>)`. Waived: `waived to <epic ref> — add it there (Step 1 item 4)`.
   - It must not be a `# Safety` requirement: Safety work is owner-run, so it gets a normal
     `/peak-workflow:add`.
   - At least one test must cite it: grep the `CLAUDE.md` Test directories, `tests/manual/` and
     `tests/hil/` for the ID (an operator-observed TOR's checklist counts, as the coverage guard
     says). With none it is not built, and needs a normal `/peak-workflow:add`.

   For a Safety TOR, one with no citing test, or a Waived one, add a no-command letter-ID step to
   the plan before the Hand edits step, `run /peak-workflow:add for <TOR>` (one per TOR), in this
   step's commit. For a Disputed TOR, add an `Adopt requirements — <what>` letter-ID step for it
   there, its command `/peak-workflow:add adopt <TOR> — <what> (plan <path>, step <new id>)` and
   its `Needs:` line `<TOR> settled by /peak-workflow:capture-requirements <TOR> (owner)`. When
   that step runs and the TOR is still Disputed, it writes nothing, adds no step and ticks nothing:
   it prints `Settle <TOR> first: /peak-workflow:capture-requirements <TOR>` — under Delegated
   mode, its report ends `PARKED: <TOR> is still Disputed — settle it with
   /peak-workflow:capture-requirements <TOR> | It is settled now — adopt it | nothing | the
   adoption | Decide later: <TOR> stays without an owning epic`, with no `wip:` branch (a rerun
   starts fresh). Without the plan suffix, print those commands instead. When every TOR is left
   out, write no epic: with the plan suffix, tick the box in a `docs:` commit of the plan alone
   (with those no-command steps), its `Done:` line saying why — on the base in Solo ship mode, or
   on a `docs/doctor-tick-<id>` branch shipped as `quick-fix` ships in Team, as doctor Continue Mode item 5
   (`${CLAUDE_PLUGIN_ROOT}/skills/doctor/CONTINUE_MODE.md`) does for a no-command tick; without it, print the reasons and stop. Under Delegated
   mode, an operator-observed TOR whose look the brief does not carry parks the step after these
   checks and before these plan edits, so nothing is written (item 5).
2. **No Step 2.2 confirmation and no Keep / Move question**: the TORs come from the arguments and
   are unassigned. Generate the epic ID as Step 2.2 does. Skip the whole-capability check and the
   Screens rows (the screens are already built and owned by the epics that built them). Steps 3–5
   run as normal; Dependencies are `—` unless the TORs' code depends on an epic that is not
   Complete.
3. **Phase**: the phase whose epics own the most live requirements in the adopted TORs' feature
   files (count `states` rows by `epic`, then each epic's phase from the phase indexes); on a tie,
   the later phase. Never create a new phase. This is a judgment call: under Delegated mode add a
   line under the plan's `## Choices made for you` (`Step <id> — which phase adopts <TORs>: <phase>
   — <why>. To reverse: move the epic's file and phase-index row to another phase and fix its **Phase:**
   line.`).
4. **Branch** (in place of Step 6's rule): with the plan suffix, `git checkout -b
   docs/adopt-<id>-<kebab-name>` from the base pulled above, carrying item 1's plan edits with
   it. Without it, on `develop`, `main` or `master`, the same command from that branch; on any other branch, write
   there. Never `docs/add-…`: capture-requirements Add mode uses that
   family.
5. **Sidecar**: Step 7 item 2's file with `status: Complete`, `owner:` `git config user.name`,
   `implemented:` and `completed:` today, `handoff: —`, `requirements:` the adopted TORs. Then
   **verify**: fresh `general-purpose` verifier sub-agents (never a fork), one per feature file of
   the adopted TORs, split again past 15 TORs, each given its TORs' Scenario blocks
   (`tor-lifecycle text <TOR>`), the repository root, the Test directories and test command from
   `CLAUDE.md`, and the brief of `quick-fix` Step 4 item 2b (`${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/AMENDMENTS.md`; `<base-branch>` there is this
   branch's base). Under Delegated mode each verifier is a `NEEDS AGENT: verify the adopted
   requirements <TORs> — <that brief>`, in turn, never done inline.

   An **operator-observed** TOR (its block carries `# Verification: operator-observed`) follows
   that brief's operator-observed bullet: its verifier only confirms that the checklist in
   `tests/manual/` (or `tests/hil/`) covers the Then — its CANNOT VERIFY about the look itself
   is not a FAIL — and the owner's look decides: a PASS with `operator-observed: <their words>`,
   or `--fail <TOR> "NOT OBSERVED — <what a person must still do>"` when nobody can look now
   (it shows under Left for Later; it is not a failure, so it gets no Stop question and no
   Choices line). Interactively, ask the owner for the look now. Under Delegated mode the look is
   owner-only, so it is asked **before anything is written**: after item 1's checks and before
   its plan edits, when the brief carries no look for such a TOR, the step writes nothing and its
   report ends `PARKED: perform <checklist path> for <TOR> — did every step match? | Every step
   matched / A step did not match (say which, in Other) / Nobody can look now — mark it NOT
   OBSERVED | nothing | the adoption | Decide later: <TOR> stays without an owning epic`, with no
   `wip:` branch. The rerun starts fresh with the answer in its brief: a match is the PASS (the
   owner's words, or `every step matched`), a mismatch a FAIL with their words.

   After every verifier (and look) has returned, one call: `sh
   "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" mark <id> --pass <TOR>… --fail <TOR>
   "<reason>"` (each TOR in `--pass` or `--fail`, never both).

   A FAIL or CANNOT VERIFY result offers, as capture-requirements Step 3E item 3 does
   (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/ADD_MODE.md`; this form
   changes no code), only "Ship it marked unverified" (`--fail` with the verifier's reason) and
   "Stop". Delegated mode takes the first, names each one in the `Done:` line, and adds a line
   under `## Choices made for you` (`Step <id> — ship <TOR> marked unverified: yes — <the
   verifier's reason>. To reverse: fix it with /peak-workflow:quick-fix, then
   /peak-workflow:wrapup-epic <id> reverify <TOR>.`). On Stop, leave no half-written files: delete
   every file this form wrote (`rm` the sidecar, and the spec if written) and restore the plan
   (`git checkout -- <plan file>`) **before** leaving the branch — uncommitted files would follow
   the checkout — then, when item 4 created the branch, `git checkout <base>` and `git branch -D
   docs/adopt-<id>-<kebab-name>`. Nothing is ticked. Print the next step: `Fix <TOR> with
   /peak-workflow:quick-fix <the verifier's reason>, then run this step again.` (without the plan
   suffix, `then run /peak-workflow:add adopt <TORs> — <what> again.`)
6. **Spec**, once the verifiers have returned: Step 6's template (`${CLAUDE_PLUGIN_ROOT}/skills/add/SPEC_TEMPLATE.md`), with these differences —
   `**Status:** Complete`; `**Source:** Issue #N` from the plan's **Source issue** line (no `gh
   issue view`: `gh` is owner-only under
   `--all`), or omitted when the plan has none or there is no plan; no `## Screens` section and
   no Design note; in their place an `## Adoption` section:

   ```markdown
   ## Adoption

   **Adopted:** built and tested before any epic owned it — <plan <stamp>, step <id> | the request>.
   Nothing to build; verified by a fresh agent on <YYYY-MM-DD><; <n> marked unverified: <TORs>><;
   <TOR> operator-observed: <their words>>.
   ```

   Key Components lists the code and tests the verifier cites, from its file:line answers.
7. **Phase index row** (Step 7 item 1), then `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle"
   check --base <base> --json`: a finding that names the new epic or an adopted TOR — a C finding
   on its sidecar, or `multi-owner` — is fixed before going on (an adopted TOR another epic now
   owns is left out, as item 1 says). Step 8's self-check runs, with each adopted TOR an input row and each one left out a `N/A — left out: <reason>` row.
8. **With the plan suffix**, commit by path `docs(plan): adopt <N> requirement(s) as epic <id>
   (plan <stamp>, step <id>)` — the spec, sidecar, phase index and the plan with the step's box
   ticked and its `Done:` line (`Done: epic <id> (<slug>) — <Name> adopts <TORs>, Complete;
   <verdicts, an operator-observed PASS with `operator-observed: <their words>`>; left out: <TORs
   and reasons | none>`) — with `Refs #N` (or `Closes #N`) per the
   protocol. Ship it per the plan's ship mode as `quick-fix` Step 4 item 6 (its `SKILL.md`) does, with this branch:
   Solo merges `--no-ff` into the base locally and deletes the branch; Team pushes and opens a PR
   (under Delegated mode a push is owner-only: commit, then park it). Finish with the orientation
   block, or the Delegated report. **Without the suffix**, Step 9's "Do NOT commit" ending
   applies, naming this branch and the subject `docs(plan): adopt <N> requirement(s) as epic <id>`.

Step 9's summary for this form says **Adopted** in place of **Added**, the epic and its status file Complete with each
TOR's verdict, and in place of "Ready to implement": `Nothing to build — epic <id> is Complete.`
