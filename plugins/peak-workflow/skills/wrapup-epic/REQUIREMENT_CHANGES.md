# wrapup-epic — Disputed requirements, anchors not live, Amend requirement, Record as pending

Read when a `states` row from Step 1.1 item 3a is Disputed, when an anchor is not live (Step 1.1 item 5), and when the owner chooses Amend or Record as pending (Step 1.4b, or a Step 1.1 item 3a question). Sections it cites by number are in files beside it: Steps 1.1, 1.2b, 1.3 (its list, Tests gate and gate discrepancies), 1.4, 1.4b and 1.5 in `SKILL.md`; Step 1.2 in `VERIFY_REQUIREMENTS.md`; Step 1.1 items 0 and 4a's platform check, and the Removal, Task and Platform check gates, in `EPIC_KINDS.md`; the Access-control check and the UX Baseline check in `ACCESS_AND_UX_CHECKS.md`; Step 1.1 items 3a.2 and 5.2 and Step 1.4b's Amend requirement and Record as pending in `REQUIREMENT_CHANGES.md`; Step 1.4b's below-level conversion and Step 1.4c in `TEST_CLEANUP.md`; the report in `REPORT_TEMPLATE.md`; Phases 2–3 and Steps 4–5 in `COMPLETE_AND_SHIP.md`.

Contents: Step 1.1 item 3a.2: Disputed requirements this epic touches · Step 1.1 item 5.2: Not live · Step 1.4b: Amend requirement and Record as pending

---

## Step 1.1 item 3a.2: Disputed requirements this epic touches

    2. **Disputed requirements this epic touches.** (A platform check does not touch a checked
       requirement by adding its `Deferred: <TOR> on <platform>` skip: an overdue dispute on one
       is listed in the report, not asked.) It *touches* a requirement when its sidecar
       `requirements:` lists it, or the branch changed a test that cites it
       — a line the branch added cites it:
       `git diff -U0 <base>...HEAD -- <test-directories> | grep '^+' | grep -oE 'TOR-[0-9]{2}-[A-Za-z0-9]{7}' | sort -u`
       (`<test-directories>` as in Step 1.2 item 2: every directory on `CLAUDE.md`'s
       `**Test directories:**` line, else the single test directory its Verification & Quality Gates
       section names).
       For each touched requirement whose `states` row is Disputed:
       - **Safety** (`dispute.safety: true`) — stop, epic FAILs: `<TOR> is a Safety requirement
         known to be wrong (<CR-ID>). This branch touches it, so it cannot ship until the
         requirement is resolved on a docs/ branch: /peak-workflow:capture-requirements <TOR>.`
         Renewal does not lift this, and no in-branch amendment is offered. No report is rendered
         and nothing is written; run `git checkout <base>`. If the branch only cites it in passing,
         removing that citation in an implementer commit and re-running wrapup in a fresh session
         also clears this.
       - **Overdue** (`dispute.overdue: true`) — ask
         `"<TOR> — <title> has been disputed for <N> days (<CR-ID>: <record title>). It must be settled before this epic ships."`
         with `["Uphold it — the requirement stands as written", "Amend it on this branch (owner approval)", "Renew the pending record", "Stop — epic FAILs"]`.
         **Uphold** writes an `uphold` record (`capture-requirements` L5 choice 6, `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`; the
         `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/CHANGE_RECORD_TEMPLATE.md` uphold shape) with `approved_via = "wrapup"`, `approved_by` =
         `git config user.name`, `refs = ["<open CR-ID>", "epic <id>"]`, `fingerprint` from
         `tor-lifecycle text <TOR> --json`, `title` = what stands (one line), the open record's
         `keywords` plus 1–3 from the reason, a `CR-` suffix generated as in Step 1.4b Amend item 2,
         and the reason — ask `Why does <TOR> stand as written? (one sentence — it becomes the
         record's reason)`. Validate it. The dispute closes and the feature file is untouched;
         an uphold verifies nothing, so when this branch changed a test citing it, add
         `/peak-workflow:wrapup-epic <owning epic> reverify <TOR>` to Step 3.4.
         **Amend** runs Step 1.4b's **Amend requirement** procedure with the pending record's
         ID in the new record's `refs`. **Renew** writes a new `pending` record (the
         `CHANGE_RECORD_TEMPLATE.md` pending shape): `refs = ["<open CR-ID>", "epic <id>"]`, `owner`
         = the open record's owner unless the user names another, `approved_by` = `git config
         user.name`, `approved_via = "wrapup"`, `fingerprint` from `tor-lifecycle text <TOR>
         --json`, `title` = `<open title> (renewed)`, the open record's `keywords` topped up to 3–6
         from the reason, and the `reason` the owner gives; validate it. Each is listed in Requirement Changes.
       - **Under the threshold** — a warning: list it in the report's Requirement changes section
         and the PR body (`Disputed: <TOR> (<CR-ID>, <N> days, due after <threshold> days)`).

## Step 1.1 item 5.2: Not live

   2. **Not live** — this TOR is a **FAIL** (an anchor gap); run `tor-lifecycle titles <TOR>` and
      put it to Step 1.4b with the matching **Fix now** (it is fixed there, not here: until then it has no
      block to read, and Step 1.2 skips it):
      - **Superseded** (`superseded in CR-… by TOR-…`; follow the chain to live successors) —
        `Fix now` = **replace with successor** (recommended): put the successor(s) in its place in
        this epic's spec anchors and sidecar `requirements:` line (unless a successor's `states`
        row names another epic — then Fix now is unavailable: say so and offer Stop), then run
        Step 1.2 against the successor and record it as `FIXED DURING WRAPUP — anchor replaced:
        <old> → <successor> (<CR-ID>)`.
      - **Retired** (`retired in CR-…`) — `Fix now` = drop it from the anchors and `requirements:`
        (`FIXED DURING WRAPUP — retired anchor dropped (<CR-ID>)`). If no anchor would remain and
        this is not a removal epic, Fix now is unavailable — Stop with `Every requirement Epic <id>
        delivers was retired after it was built (<CR-IDs>). Nothing is left to verify, so this
        epic cannot be completed. Its code is removal work for /peak-workflow:add removal epic for
        <CR-ID>.` (capture-requirements refuses such a retire while the epic is Implemented, so this
        arises only from a retire written before that rule.)
      - **Unknown** (exit 1, finding C) — `Fix now` = correct the ID to the requirement the epic
        built (then verify that one) or drop it.

      These edits touch only this epic's own spec and sidecar. A Defer is never offered for an
      anchor gap.

## Step 1.4b: Amend requirement and Record as pending

- **Amend requirement (owner-approved)** — the owner's answer is the approval the record cites.
  Ask what the requirement should say (draft it from the finding, and check its literals against
  the Given; write it in the outcome form — capture-requirements 3A.2a (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md`): no quoted copy or
  labels, no procedure of keys or clicks, no count, order, timing or internal detail the title
  does not promise, and one When/Then), then decide and write it as `capture-requirements` states it once (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`,
  "Lifecycle Rules": L3 decision test, L4 re-litigation check, L5 choice 3; `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/CHANGE_RECORD_TEMPLATE.md`):
  Where these steps differ from L5 choice 3, these win: this epic is edited although Implemented,
  its tests are retargeted, and the tracing entry is replaced here. As L5 says, also swap the old ID
  in any other Not Started / In Progress / Paused epic that lists it. Ask the owner for one line on
  why the requirement is wrong (the record's `reason`); write `title` and 3–6 `keywords` from it.
  1. Run L3 on the current block vs the proposed one. **Reword-eligible** → the wording is not what
     failed: say so and re-ask Step 1.4b's first question without this option. **Meaning change** →
     continue.
  2. Run L4 for the successor. Generate its ID in the same feature number — generate each 7-character suffix with `LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 7` and regenerate it while it is all digits or `git grep --untracked -q <suffix>` finds it anywhere (feature files and `docs/requirements/changes/` included) — and write its
     block in place of the old one, in the outcome form (3A.2a: state plus one domain action, a
     Then that asserts only what the title promises, no procedure, no unpromised count, order or
     timing, no bundled second When/Then — a second behavior the old block carried is split off
     only on the owner's answer). Write a `supersede` record (`CR-` suffix generated the same
     way) with `approved_via = "wrapup"`, `approved_by` = `git config user.name`, `refs` =
     `["epic <id>"]` plus the open `pending` record's ID when the requirement is Disputed, the old
     `text` and `fingerprint` from `tor-lifecycle text <TOR> --rev <base> --json`, and the old
     tracing entry's sources as `traced_to`. Run `tor-lifecycle validate <record>` until it prints
     `ok`.
  3. In the tracing sidecar, replace the old entry with the successor's (same `traces_to`,
     `"rationale": "Supersedes <old TOR> (<CR-ID>): <reason>"`).
  4. If this epic lists the old ID, swap the successor into its spec anchors and sidecar
     `requirements:` line; otherwise (a Disputed requirement this branch only touches) the
     successor is unassigned — list it for `/peak-workflow:add` in Step 3.4. Retarget the tests
     that cite the old ID to the successor.
  5. Re-run Step 1.2 for the successor and use its verdict. The Deferrals row reads
     `AMENDED AT WRAPUP — <CR-ID>: <old> → <successor>; successor <verdict>`. A successor that is
     not PASS goes back to Step 1.4b's first question, without `The requirement may be wrong, not the code`.
     A successor brought to PASS by Fix now keeps that one row:
     `AMENDED AT WRAPUP — <CR-ID>: <old> → <successor>; successor PASS after FIXED DURING WRAPUP — <what changed>`,
     counted in both `amended` and `fixed at wrapup`.
- **Record as pending** — the owner agrees the requirement is wrong but not how to fix it. Write a
  `pending` record (L5 choice 5: the feature file is not touched; `reason` = the owner's one line
  on why it is wrong, with `title` and 3–6 `keywords` written from it; `fingerprint` = the current
  one; `owner` = `git config user.name`; `approved_via = "wrapup"`; `approved_by` = `git config
  user.name`; `refs` = `["epic <id>"]`; offer a tracking issue when `gh` is available and the
  repository is on GitHub), and validate it. The TOR displays as
  `PENDING (<CR-ID>)`; the Deferrals row reads `RECORDED AS PENDING — <CR-ID>`, and Step 2.2
  writes its `unverified:` line. This is also the choice for an owner who cannot yet say whether
  the requirement or the code is right. It reads Disputed
  from now on, and an epic that later touches it is held to the Disputed rules (Step 1.1 item 3a).
