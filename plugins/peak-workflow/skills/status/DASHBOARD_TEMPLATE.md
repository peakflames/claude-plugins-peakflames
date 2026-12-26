# status — Step 7: the dashboard

Read at Step 7, every run. Step numbers with no skill name are status's, in `${CLAUDE_PLUGIN_ROOT}/skills/status/SKILL.md`. `states` and `check` are the lifecycle reports Step 1.5 loads.

Contents: banners and nudge · New Since You Last Looked · Overall Progress · Phase Progress · Requirements Coverage · Changed Since Verified · Platform Checks · Left for Later · Requirements Health · Active Work · Stale Paused Epics · Ready to Start · Recently Completed · Suggested Next Action

---

```
# Project Status Dashboard

[Format Guard behind banner, if any — degraded mode]
[Step 0.5 behind-origin banner, if any]
[Step 0.6 autopilot banners, if any]
[Step 4.5 nudge, if any]

## New Since You Last Looked

[Heading line:
 "Changes by teammates since your last commit on <base> (<short-sha>, <date>):" — or
 "Changes by teammates in the last 14 days:" on the fallback path]

| Change | Epic / Phase | By | Date |
|--------|--------------|----|------|
| New phase | Phase 4 — Frontend Migration | Todd | 2026-09-28 |
| New epic | aBVPpli (svelte-skeleton) — Svelte Skeleton and Integration Branch | Todd | 2026-09-28 |
| Status change | r8W6j9a (habit-management) — Not Started → In Progress | Todd | 2026-09-29 |
| Not pulled yet | 9424bd8 docs: frontend migration plan — … | Todd | 2026-09-28 |

[If nothing changed and nothing is waiting on origin: "Nothing new from teammates."]

## Overall Progress

[N]% complete — [X] of [Y] epics done

| Status | Count |
|--------|-------|
| Complete | [N] |
| Implemented | [N] |
| In Progress | [N] |
| Paused | [N] |
| Not Started | [N] |

## Phase Progress

| Phase | Name | Progress | Status |
|-------|------|----------|--------|
| 1 | [Name] | [X/Y] | [Complete / In Progress / Not Started] |
| ... | ... | ... | ... |

## Requirements Coverage

[Skip this panel if no requirements baseline exists. If Step 1.5 failed, print the helper's
output here instead and skip Changed Since Verified and Requirements Health too.]

[summary.verified_percent]% of live TOR requirements verified — [summary.verified] of [summary.live]

| Requirement state | Count |
|---|---|
| Verified | [N] |
| Verified (reworded) | [N] |
| Verified (legacy, unfingerprinted) | [N] |
| Changed since verified | [N] |
| Verification failed | [N] |
| Disputed | [N] |
| Implemented (pending verification) | [N] |
| In Progress | [N] |
| Paused | [N] |
| Planned (Not Started) | [N] |
| Waived (successor does not list it) | [N] |
| Specified (no epic assigned) | [N] |

**Live requirements:** [summary.live]. Not counted: [N] superseded, [N] retired, [N] retired
with removal pending.

[If any are Specified:]
> ⚠️ [N] requirements have no epic assigned. Run `/peak-workflow:add` [product not planned (Step 2): `/peak-workflow:plan-project`] to plan them.

[If any are Waived:]
> ⚠️ [N] waived requirements name a successor epic that does not list them: {TOR → epic list}. Add them to the successor's spec and sidecar.

[If any are Retired, removal pending:]
> ⚠️ {CR-ID} retired {TOR list} but the code is still there — {removal epic `<id> (<slug>) — <Name>` and its status | no removal epic yet: `/peak-workflow:add removal epic for <CR-ID>`, or, product not planned (Step 2), `/peak-workflow:plan-project`}.

## Changed Since Verified

[Skip when Step 4.5 item 2 found nothing. One block per epic:]

**<id> (<slug>) — <Name>** (Complete) — [N] requirement(s) to re-check
- TOR-… — <title> [— verification failed: fix the code first with `/peak-workflow:quick-fix`] [— edited without a record: decide first whether its meaning changed with `/peak-workflow:capture-requirements <TOR>`] [— edited before 3.0 (<CR-IDs>): if its meaning changed, `/peak-workflow:capture-requirements <TOR>`; if not, re-check] [— Step 4.5 item 2's other caveats, as it words them]
- Re-check: `/peak-workflow:wrapup-epic <id> reverify`

## Platform Checks

[Skip when no sidecar is a platform check. One row per platform check, from Step 2's `checks` runs.]

| Epic | On | Checks | Passed | Left for later | Changed since checked | Not checked yet |
|------|----|--------|--------|----------------|-----------------------|-----------------|
| <id> (<slug>) — <Name> (<status>) | <platform> | <N> requirement(s) of <owning epic IDs> | <n> | <n> | <n> | <n> |

[Under the table, any `problems` the `checks` run reported, one line each, with: fix its `checks:` line on a `docs/` branch.]

## Left for Later

[Skip when Step 4.5 item 2.5 found nothing. Otherwise one line first: "[N] thing(s) were left
undone on purpose. Each has one next step; run this dashboard again afterwards and it is gone
from the list."]

**Corrected, not approved yet** [skip when none; one block per requirement]
- TOR-… — <title> (corrected <date>, <record>; it replaced <replaces>). Why: <the record's reason>
  > As it read: <the record's old text, in full>
  > As it reads now: <the current block, in full>
- Next step: the owner runs `/peak-workflow:capture-requirements <TOR-…>` — it shows both again and asks: keep the correction, or change it.

**Nobody has seen it working** [skip when none; one block per epic]
**<id> (<slug>) — <Name>**
- TOR-… — <title>. Still to see: <not_observed text>.
- Next step: when someone can do that look, they run `/peak-workflow:wrapup-epic <id> reverify <TOR-…>` — it walks them through the check and records what they see.

**Left for a later epic** [skip when none; one line per requirement]
- TOR-… — <title>: <deferred_from epic `<id> (<slug>) — <Name>`> was finished without it; <owning epic `<id> (<slug>) — <Name>`> builds it. <the next step from item 2.5>

**Fails on another system** [skip when none; one block per platform check]
**<id> (<slug>) — <Name>** · on <platform>
- TOR-… — <title>: <reason, as written> [or: changed since it was checked there / not checked there yet]
- Next step: on a <platform> computer, [a failure only:] fix it and switch its skipped tests back on (`Deferred: <TOR-…> on <platform>`), then run `/peak-workflow:wrapup-epic <id> reverify <TOR-…>`.

**A test is still switched off** [skip when none; one line per hit]
- TOR-… — <title>: `<path:line>` still skips its test, though <owning epic> has built it. Next step: `/peak-workflow:quick-fix <TOR-…>: switch the skipped test at <path:line> back on`, then `/peak-workflow:wrapup-epic <owning epic id> reverify <TOR-…>`.

**Passed, but a person should still confirm something** [skip when none; one block per epic]
**<id> (<slug>) — <Name>**
- [TOR-… — <title>: ]<the note, as written>
- Next step: someone who can judge it runs `/peak-workflow:wrapup-epic <id> reverify` — it shows each note and asks whether it is acceptable.

## Requirements Health

[Skip when no baseline. Otherwise "No findings." when `check` reported none, else:]

| Finding | Count |
|---|---|
| A. Unrecorded change | [N] |
| B. Unrecorded removal | [N] |
| C. Dangling ID | [N] |
| D. Changed since verified | [N] |
| E. Retired or superseded ID still cited | [N] |
| F. Housekeeping and disputes | [N] |

[Then, per letter with findings, the heading and its messages verbatim (first 8, then "… and N more").]

## Active Work

[List any epics currently "In Progress" or "Paused" as `<id> (<slug>) — <Name>`, with phase, status, and owner]
[If none: "No epics currently in progress."]
[For a Paused epic that is not stale, add to Suggested Next Actions: "Resume Epic <id> (<slug>) — <Name> with /peak-workflow:start-epic <id>" — when its `owner:` is set and is not you: "Paused by <owner> — coordinate before touching it"]

## Stale Paused Epics (>7 days)

[List any stale paused epics with their pause date and how many days ago]
[If none: "No stale paused epics."]

## Ready to Start

| Epic | Name | Phase | Planned by | Added | Unblocks | Purpose |
|------|------|-------|------------|-------|----------|---------|
| Uq8QpFa (backup-and-restore) | Backup and Restore | 3 — Extend | Abigail | 2026-08-14 | 0 | Export and import all habit data as a JSON file |
| ⚑ aBVPpli (svelte-skeleton) | Svelte Skeleton and Integration Branch | 4 — Frontend Migration | Todd | 2026-09-28 | 2 | Stand up SvelteKit static beside the React app |

[One row per ready epic from Step 6. `⚑` marks an epic planned by someone other than you; `—`
means the spec records no planner.]
[If none: "No unblocked epics ready to start" — and, when no epic is In Progress, Paused, Implemented, or waiting for a merge or a decision, and a Not Started one has requirements, " — check the dependency graph."]
[Per epic that waits for a merge (Step 6):] Waiting for a merge: <id> (<slug>) — <Name>, until <branch> of <dep-id> (<dep-slug>) is merged into `<base>`.
[Per epic that waits for a decision (Step 6):] Waiting for a decision: <id> (<slug>) — <Name>: <the decision>. Its spec says what to run once it is made.
[Per epic with no requirements (Step 6):] No requirements: <id> (<slug>) — <Name>. `/peak-workflow:start-epic <id>` says what to do.

## Recently Completed

[List the last 3 epics that reached "Implemented" or "Complete" status, with dates from their sidecars]

## Suggested Next Action

[Based on the current state, recommend what to do next, in this order. Name every epic as `<id> (<slug>) — <Name>` and every requirement as `TOR-… — <title>`:
 - **First (after the degraded-mode fix, if any), when Step 0.6 found epics in `sync.epics`:** "Bring in the <n> epic(s) autopilot finished: `/peak-workflow:autopilot` — every figure on this dashboard changes once they are in." Then, when `waiting` is not empty: "Answer autopilot's <n> question(s): `/peak-workflow:autopilot`."
 - **Next, when Step 4.5 item 4 found one:** the overdue Disputed requirement — "TOR-… — <title> is known to be wrong (<record>, <age_days> days[, a Safety requirement — no branch that touches it can ship]). Resolve it: `/peak-workflow:capture-requirements <TOR>`". When several are overdue, name the oldest (Safety first) and the count of the rest.
 - If there's an "In Progress" epic: "Continue working on Epic <id> (<slug>) — <Name> with `/peak-workflow:start-epic <id>`" — when its `owner:` is set and is not you, say whose it is instead ("In progress by <owner> — coordinate before touching it"); when `owner:` is `—` or missing and a `feature/epic-<id>-*` branch exists locally or on origin (`git branch -a --list '*feature/epic-<id>-*'`), say "In progress on <branch> — owner unknown; check with whoever pushed it before touching it"
 - If there's an "Implemented" epic awaiting review: "Review Epic <id> (<slug>) — <Name> with `/peak-workflow:wrapup-epic <id>`"
 - If Left for Later has a "Corrected, not approved yet" entry: "Decide the correction to TOR-… — <title>: `/peak-workflow:capture-requirements <TOR>`" — one line per requirement, at most three: later epics build on it.
 - If any epic has requirements to re-check (Step 4.5 item 2): "Re-check Epic <id> (<slug>) — <Name>: `/peak-workflow:wrapup-epic <id> reverify`" — one line per epic, at most three, each carrying its group's caveat first ("fix the code with `/peak-workflow:quick-fix`, then …" or "decide on TOR-… with `/peak-workflow:capture-requirements TOR-…` first" — also for an edit from before 3.0 or a Disputed one)
 - If a Disputed requirement is not overdue and the nudge's command does not name it: "Settle
   disputed TOR-… — <title> (<CR-ID>, <age> days of <threshold>): `/peak-workflow:capture-requirements <TOR>`" — the oldest one.
 - If Left for Later has a "Nobody has seen it working" entry: "Have someone look at TOR-… — <title> (<what is still to see>): `/peak-workflow:wrapup-epic <id> reverify <TOR>`" — the list's top entry only. A "Left for a later epic" entry adds no line of its own: starting its owning epic is already a ready-to-start line.
 - If Left for Later has a "Fails on another system" entry: "Fix TOR-… — <title> on <platform> (<reason>), then on a <platform> computer: `/peak-workflow:wrapup-epic <id> reverify <TOR>`" (not a failure: "Check TOR-… — <title> on a <platform> computer: …") — the list's top entry only.
 - If Left for Later has only "A test is still switched off" or "Passed, but a person should still confirm something" entries: the list's top entry and its next step.
 - If there's a stale paused epic: "Resume or close paused Epic <id> (<slug>) — <Name> — it's been [X] days" (someone else's: name the owner, as for an "In Progress" epic)
 - If `check` reported `removal-missing` and the product is planned: "Plan the code removal for <CR-ID>: `/peak-workflow:add removal epic for <CR-ID>`"
 - If the product is not planned (Step 2): "The product itself is not planned yet: run `<next planning step>`" (Step 1 says which)
 - If there are "Specified" requirements (no epic) and the product is planned: "Run `/peak-workflow:add` to assign [N] unplanned TOR requirements to epics"
 - If exactly one epic is ready to start: "Start Epic <id> (<slug>) — <Name> with `/peak-workflow:start-epic <id>` — <one-clause reason, e.g. the only unblocked epic>" (a platform check: add "on a <platform> computer")
 - If several epics are ready to start: do **not** pick one. Write "[N] epics are ready — choose from the Ready to Start table above", and add one line when the ready epics span more than one phase or more than one planner ("They come from phases 3 and 4; ⚑ rows were planned by someone else — check with them before starting"). Choosing among ready epics is the team's decision, not the dashboard's.
 - If no epic is ready, and one waits only for branches whose epics are Complete: "Merge <branch>: <id> (<slug>) — <Name> can start after it"
 - If no epic is ready, in progress or awaiting review, and one waits for a decision: "Decide <the decision>: <id> (<slug>) — <Name> waits for it, and its spec says what to run then"
 - If `check` reported C or E findings: "Fix <N> housekeeping finding(s) under Requirements Health — each message names its fix" (E findings a planned epic will clear: name that epic instead).
 - If `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" provenance --base <base>` exits 1 and no in-flight branch names those epics: "Run `/peak-workflow:upgrade` — catch-up for <epic IDs> is pending."
 - If the product is planned, all epics are complete and every live requirement counts as verified with no findings and nothing under Left for Later: "All requirements verified! Consider `/peak-workflow:refresh-docs` before release."
 - If all epics are complete but some requirements are still Implemented: "Run `/peak-workflow:wrapup-epic <id>` to complete independent verification of remaining epics."]
```
