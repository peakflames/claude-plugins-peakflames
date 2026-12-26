# mockup — Steps 8, 9 and 9.5: checks before the summary

Read at Step 8, every run. Step numbers with no skill name are mockup's: in `${CLAUDE_PLUGIN_ROOT}/skills/mockup/SKILL.md`, except Step 5 (`WIREFRAMES.md`), the write rules of Step 7 item 5 (`UX_CHANGELOG.md`), and Steps 8, 9 and 9.5 (`CHECKS.md`), all beside it.

Contents: Step 8: Quality Check · Step 9: Self-Check — Trace ConOps Steps to Screens · Step 9.5: Self-Check — Trace Design Direction to Wireframes

---

## Step 8: Quality Check

Before the self-check, verify:

- [ ] Every ConOps Section 5 step in scope maps to exactly one screen (or is `n/a — no screen`),
  except a brownfield step Step 7 item 1 may not split, which names both.
- [ ] Every screen in `ux/screens.md` appears in at least one flow (rows marked `retired …`
  and the Application menu and Window rows are exempt).
- [ ] Every data-bearing screen not marked `retired …` lists all four states in `ux/screens.md` **and** its wireframe
  has all four `section.state` blocks with matching copy.
- [ ] Every primary action names a control with its visible text, and the same text appears in
  the wireframe (the Application menu, Window and `retired …` rows have none). The rewritten ConOps step names the action, not the text.
- [ ] Every path in the `Wireframe` column of `ux/screens.md` exists under
  `docs/product-vision-planning/ux/` (`wireframes/S-NN-<kebab-name>.html`), and every file in
  `wireframes/` **except `index.html`** appears in that column. Only the Application menu and
  Window rows, and rows marked `retired …`, carry `—`.
- [ ] `wireframes/index.html` exists and links to every `S-NN` wireframe file, with no dead links
  and no link to a screen that was dropped during a Step 6 adjustment round.
- [ ] Every `div.region` carries a `data-component` value from the table in
  `WIREFRAME_TEMPLATE.md`'s **`data-component` values** section.
- [ ] `ux/screens.md` has an `## App Shell` section naming the chosen shell and its layout-floor
  behavior, and no wireframe carries `data-component="Sidebar"` unless that section justifies it
  with 4+ top-level destinations:
  ```bash
  grep -q '^## App Shell' docs/product-vision-planning/ux/screens.md || echo "MISSING App Shell section"
  grep -rl 'data-component="Sidebar"' docs/product-vision-planning/ux/wireframes/
  ```
- [ ] Every wireframe carrying app chrome has an `@media` block at the declared layout floor, and
  the app header and footer strip are identical across the signed-in screens, apart from the mark
  on the current nav item and, when roles differ, the role's nav items:
  ```bash
  for f in docs/product-vision-planning/ux/wireframes/S-*.html; do  # brownfield: only files written this run
    grep -q '@media' "$f" || echo "$f: no layout-floor media query"
  done
  ```
- [ ] Every destructive confirmation is `data-component="AlertDialog"` with its safe option first.
- [ ] **Every Product Vision §9 Design Direction bullet is accounted for** in the Step 9.5 trace —
  each one either satisfied by a named region, control, or state copy in a specific wireframe, or
  explicitly deferred to the walking skeleton with a reason. §9 is loaded in Step 1 and is the only
  statement of what the product's screens are *for*; a wireframe set that ignores it is structurally
  complete and substantively wrong. An unaddressed bullet is a gap — fix the wireframe, do not
  reword §9.
- [ ] Desktop apps: `ux/screens.md` has the Application menu and Window rows; every wireframe
  has the menu-bar strip.
- [ ] No color names, hex values other than grays, `font-family` other than the system stack,
  images, or external URLs anywhere in `ux/`. Run the hex test against each file's `<style>`
  block only — dialog copy such as `Delete order #0412?` would otherwise match — and the other
  checks file-wide:
  ```bash
  for f in docs/product-vision-planning/ux/wireframes/*.html; do
    sed -n '/<style>/,/<\/style>/p' "$f" | grep -oiE '#[0-9a-f]{3,6}\b' | grep -viE '^#(fff|f2f2f2|e5e5e5|999|777|222)$' | sed "s|^|$f: |"
  done
  grep -rnoiE 'font-family:[^;]*|url\(|<img|<link|https?://' docs/product-vision-planning/ux/wireframes/ | grep -viE 'system-ui'
  ```
  Any output is a violation — fix it.
- [ ] `ux/screens.md` mermaid blocks parse (node handles have no hyphens; every edge has a label).
- [ ] ConOps Document Version and Date were bumped, `ux/screens.md`'s `**Companion:**` line cites
  the bumped version, and every rewritten step names a screen ID.
- [ ] Brownfield: the per-file wireframe checks above ran on the wireframes written this run;
  untouched wireframes are out of scope.
- [ ] Brownfield: no existing `S-NN` ID was renumbered or reassigned; a removed screen keeps its
  row (`retired …` Purpose) and lost its wireframe, States block, and flow nodes.
- [ ] Every `Modified` and `Removed` UX Changes row lists its citing TORs (or `none`).

Fix every failure in place before continuing.

---

## Step 9: Self-Check — Trace ConOps Steps to Screens

Build an explicit trace table. Print it verbatim — it is part of the Step 10 summary, not
internal scratch.

```
## Self-Check: ConOps Step → Screen Trace

| # | Input (source:reference) | Captured as (screen + control) | Wireframe | Explicit? (Y/N) | Ambiguous? (Y/N) |
|---|--------------------------|--------------------------------|-----------|-----------------|-------------------|
| 1 | ConOps S1.1: "user opens the orders list" | S-01 Orders List (populated) | S-01-orders-list.html | Y | N |
| 2 | ConOps S1.2: "user creates a new order" | S-01 "New order" button → S-02 Order Form | S-02-order-form.html | Y | N |
| 3 | ConOps S1.5: "nightly job reconciles totals" | n/a — no screen | — | Y | N |
| 4 | ConOps S2.3: "user reviews the summary" | (not captured) | — | N | Y |
```

**Input sources to enumerate (one row per step; a step that says "X and Y" is two rows):**
- Every numbered step in every ConOps Section 5 scenario in scope — cite the **original** step
  text, before the Step 7 rewrite.
- Desktop apps: one row per menu the *Desktop conventions* line names, captured as the
  Application menu row.

**Rules:**
- A step may map to multiple screens only when Step 7 split it or may not split it (item 1, brownfield) —
  list both.
- `Explicit? N` → gap. `Ambiguous? Y` → gap (the step names no screen or action, or the control
  text differs between screens.md and the wireframe).
- Steps with no UI: `n/a — no screen` with `Explicit? Y`, `Ambiguous? N`.
- Steps withdrawn on this branch (their screen removed): `withdrawn — S-NN retired` with
  `Explicit? Y`, `Ambiguous? N`.
- Out-of-scope steps (brownfield, scenario not in scope): `N/A — not in scope` in the Ambiguous
  column.
- For every gap: add or tighten the screen row, state, wireframe, or ConOps step in place, then
  re-run the affected row. Do not present the summary with unresolved gaps.

---

## Step 9.5: Self-Check — Trace Design Direction to Wireframes

Product Vision §9 Design Direction is the only statement of what the screens are *for* — what must
be legible at a glance, which action dominates, how a failure should read. Step 8's other checks
prove the wireframes are *complete*; this one proves they are *right*. Build it as a second table
and print it verbatim.

```
## Self-Check: Design Direction → Wireframe Trace

| # | PV §9 bullet (trimmed) | Honored by | Addressed? (Y/N) |
|---|------------------------|------------|------------------|
| 1 | "Status is the design — legible at a glance, never by color alone" | S-03 `.status` badge: bordered uppercase text on every card, plus the Yours fill | Y |
| 2 | "One primary action per item" | S-03 shift cards: exactly one of "Claim this shift" / "Release this shift" / no action | Y |
| 3 | "Typography sets a calm tone" | Deferred — the walking skeleton owns type; wireframes are system-font by rule | Deferred |
```

**Rules:**
- One row per §9 bullet, in §9's order. Trim the bullet to its claim, not its whole sentence.
- `Honored by` names a **specific** wireframe and the region, control, or state copy that satisfies
  it. "The board is clear" is not an answer; `S-03 .status badge on every card` is.
- Purely visual bullets (color palette, typeface, motion easing) are legitimately
  `Deferred` — say so, and name what owns them (normally the walking-skeleton epic). Deferring a
  *structural* bullet — hierarchy, primary action, what a failure reads like — is a gap, not a
  deferral.
- `Addressed? N` → gap. Fix the wireframe and the matching `ux/screens.md` row, then re-run the
  row. Never resolve a gap by editing §9.
- If `CLAUDE.md` declares a UX Baseline, §9 was drafted inside it, so a bullet that merely restates
  a baseline TOR (keyboard, contrast, layout floor) traces to that TOR's own Step 8 check — cite it
  and move on.
