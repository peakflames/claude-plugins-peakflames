# discover — Step 2B: the delta interview, and what it writes

Read at Step 2B. Step numbers with no skill name are discover's: in `${CLAUDE_PLUGIN_ROOT}/skills/discover/SKILL.md`, except Step 2A's phases and Step 3's Greenfield Output (`GREENFIELD.md`) and Step 2B and Step 3's Brownfield Output (`BROWNFIELD.md`), all beside it.

Contents: Step 2B: Brownfield — Delta Discovery Interview · Brownfield Output (Step 3)

---

## Step 2B: Brownfield — Delta Discovery Interview

1. Read the existing `docs/product-vision-planning/product-vision.md` and `docs/product-vision-planning/concept-of-operations.md` in full.
2. Read the phase indexes (`docs/implementation-plan/phase-*/index.md`) and spot-check sidecars in `docs/implementation-plan/status/` to understand what phases and epics have been planned and built.
3. Read `docs/architecture.md` and `docs/design-notes.md` for current system context (skip either silently if absent).

Present a summary to the user:
```
## Current State
- Product Vision: [version, date, key scope items]
- ConOps: [number of scenarios, key features covered]
- Implementation: [N of M epics complete]

## What's New?
Based on your description, here's what I think has changed or needs to be added:
- [List of deltas inferred from the user's $ARGUMENTS]
```

Then conduct a focused interview covering ONLY what is new or changed. Use Step 2A's Interview Protocol (draft → react → iterate → gate) but skip sections that don't need updates.

For each existing section that needs changes, show the current content alongside the proposed update so the user can see exactly what's changing.
Draft each changed or new section as its entry in
`${CLAUDE_PLUGIN_ROOT}/skills/discover/GREENFIELD.md` says (Phases 1–4).

**Re-litigation check.** Before drafting a proposed capability into the vision or ConOps, run
`sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" search --json -- <2–4 key nouns or quoted phrases>`.
Exit 0 = no earlier decision. Exit 1 prints the Change Records that retired, superseded,
upheld, or recorded the idea as pending, each with its `reason`. A hit on an open `pending` record (no
`closed_by`) is not a re-proposal — do not ask: write the section's `Modified` (decided) or
`Pending` (undecided) row naming `(settles <CR-ID>)`, never a New Capabilities line. For each other
hit that is really the same idea, ask with `AskUserQuestion`:
- Question: `"<capability> was <retired / superseded / recorded as pending> in <CR-ID> (<date>): <reason, one line>. Bring it back anyway?"`
- Options: `["Bring it back — note why in the changelog", "Drop it — the earlier decision stands"]`

An `uphold` hit counts only when the change goes against the requirement it kept; ask the same, with
"kept as it is" and "Change it anyway?" — on yes, the change's `Modified` row names the record.

Otherwise, on "Bring it back", carry on and name the record in the capability's line under "New
Capabilities Identified" (`reintroduces the idea in <CR-ID>: <why now>`) so
`/peak-workflow:capture-requirements` gives it a new ID. On "Drop it", leave it out and list it
under "Deferred Items" with the record ID. Revise in place writes no changelog: put these
notes, `(settles <CR-ID>)` included, in the Step 5 summary instead.

**A capability that changes or goes away** is captured, not just discussed: every section edit
that changes what an existing capability does is a `Modified` row in the changelog, and every
capability withdrawn is a `Removed` row (*Brownfield Output*, below).

### Brownfield Output

When the run only settles a decision the project put off (Step 4.5) and the answer changes nothing in the
vision or ConOps, leave both as they are, write no changelog, and go on at Step 4.

1. Update `docs/product-vision-planning/product-vision.md` in place — increment the document version, update the date, and rewrite only the sections that changed **to the current state**: the document reads as if it had always said this. No "previously", "was", "removed in vN", strike-through, or change notes — the history lives in the changelog and git. A withdrawn capability is deleted from scope, scenarios, and the functional summary (move it to §7 Out of Scope or §11 Backlog only if it is genuinely still out of scope or future work).
2. Update `docs/product-vision-planning/concept-of-operations.md` in place — same approach. Renumber nothing that requirements cite: keep scenario numbers and step numbers stable, and leave a withdrawn scenario's number unused rather than shifting later ones. Product Vision §8 uses the same scenario numbers — leave a withdrawn one unused there too.
3. Write `docs/product-vision-planning/changelogs/discovery-changelog-{TIMESTAMP}.md` with content. `{TIMESTAMP}` is a second-granularity UTC timestamp — second granularity is required because parallel discovery sessions on different machines may produce changelogs within the same minute, and day-granularity would collide. Generate it with:

   ```bash
   date -u +%Y-%m-%d-%H%M%S
   ```

   Example filename: `discovery-changelog-2026-04-23-174205.md`. Do not substitute local time — UTC keeps filenames sortable and unambiguous across timezones.

```markdown
# Discovery Changelog

**Date:** [today's date]
**Mode:** Brownfield (post-MVP ideation)
**Previous Version:** [version from existing docs]

## What Changed

| Document | Section | Change Type | Summary |
|----------|---------|-------------|---------|
| product-vision.md | [section] | [Added / Modified / Removed / Pending] | [1-line summary] |
| concept-of-operations.md | [section] | [Added / Modified / Removed / Pending] | [1-line summary] |

## New Capabilities Identified

[Bulleted list of new capabilities that emerged from this discovery, each with a brief description. These are the inputs for `/peak-workflow:plan-project`.]

## Priority Signal

[Capture the user's stated priorities — what's most important, what's nice-to-have, what's deferred. This guides epic ordering in `/peak-workflow:plan-project`.]

## Deferred Items

[Items discussed but explicitly pushed to a future cycle.]
```

`Modified` and `Removed` rows are **mandatory** whenever an existing capability's behavior
changes or the capability is withdrawn — one row per affected section, with the Summary naming
the capability and what changed (`Modified`) or that it is withdrawn and why (`Removed`). A
wording change to a term the requirements use (no behavior change) is a `Modified` row whose
Summary starts `Wording only:`. A capability that **may** change but the user has not decided is
a `Pending` row (the documents keep describing today's behavior), naming the capability and
the open question. A change to an **existing** capability is written only as a `Modified` row —
never also under "New Capabilities Identified", which is for capabilities with no requirements
yet. Promoting an out-of-scope or backlog item into scope is an `Added` row (`promoted from
backlog`) on the section that now describes it — never a `Removed` row for the backlog line.
`/peak-workflow:capture-requirements` reads them: `Modified` rows send the requirements tracing
to that section through its decision test (reword, supersede, or record as pending),
`Removed` rows make those requirements retire candidates, and `Pending` rows make them
record-as-pending candidates. A change left out of this table
leaves its requirements silently stale.
