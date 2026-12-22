# wrapup-epic — Step 1.3 Access-control check and UX Baseline check

Read at Step 1.3 when either check applies to this epic, and in R3 for the UX Baseline check. Sections it cites by number are in files beside it: Steps 1.1, 1.2b, 1.3 (its list, Tests gate and gate discrepancies), 1.4, 1.4b and 1.5 in `SKILL.md`; Step 1.2 in `VERIFY_REQUIREMENTS.md`; Step 1.1 items 0 and 4a's platform check, and the Removal, Task and Platform check gates, in `EPIC_KINDS.md`; the Access-control check and the UX Baseline check in `ACCESS_AND_UX_CHECKS.md`; Step 1.1 items 3a.2 and 5.2 and Step 1.4b's Amend requirement and Record as pending in `REQUIREMENT_CHANGES.md`; Step 1.4b's below-level conversion and Step 1.4c in `TEST_CLEANUP.md`; the report in `REPORT_TEMPLATE.md`; Phases 2–3 and Steps 4–5 in `COMPLETE_AND_SHIP.md`.

---

## Step 1.3: Access-control check and UX Baseline check

**Access-control check.** A quality gate, not a code-review note, on any epic that adds or changes
user data in a project with sign-in — named provider or deferred. Record PASS / FAIL per line with the
evidence, and treat a FAIL like any other failed gate — Fix now or Stop, never a Known Issue:

- **No sign-in bypass.** Grep the diff and the auth configuration for a development-only login,
  an anonymous fallback, or a current user taken from a request header, query parameter, or
  environment variable. Any hit is a FAIL. Tests signing in through the auth layer's own test
  helper are not a bypass.
- **Owner on every new table.** Each table this epic added carries an owner column. FAIL if one
  does not.
- **Every new read and write goes through the access rule.** Each route this epic added calls the
  project's single access rule rather than re-deriving access inline or relying on a front-end
  check. FAIL on any that does not.
- **Role checks are server-side.** If roles are declared, the permission decision happens on the
  server. A role read only from client state is a FAIL.

**UX Baseline check.** This is a quality gate, not a code-review note. Web app: `playwright-cli`
against the running app with real data. Desktop app: the project's Playwright Electron harness
(`@playwright/test` with `_electron.launch`, in the last entry on the Test directories line —
setup lists the E2E directory last); `playwright-cli` cannot attach to an Electron window. Open
every screen this epic adds or changes and confirm each active line of the UX Baseline holds
on it:

- **Screen states** — loading, empty, error, and populated states each render with visible
  text. Force each one with the skeleton's test-only fault / latency switch (or an empty dataset for the empty state).
- **Keyboard & focus** — every interactive element is reachable by Tab in a sensible order
  with no trap; Enter / Space activate; Escape closes dialogs and menus; focus is visibly
  indicated at each stop and not hidden behind sticky UI; a modal keeps focus inside and
  returns it to the invoker on close.
- **Forms** — every field has an associated label; a failed submission names the problem and
  the fix next to the field, and focus moves to the first invalid field.
- **Destructive actions** — an irreversible action asks for confirmation with the safe option
  as the default and Escape cancelling.
- **Progress feedback** — an operation longer than a second shows progress within a second;
  one longer than ten seconds can be cancelled.
- **Layout floor** — the screen is usable at 320 px and 200% zoom (web) or the declared
  minimum window size (desktop) with no clipped controls and no horizontal page scroll.
- **Contrast** — body text at least 4.5:1, control boundaries and focus indicators at least 3:1.
- **Reduced motion** — with the OS reduce-motion preference set, non-essential animation is off.
- **Navigation** — unique page or window title, one visible H1 matching it, current item
  marked in the primary navigation.
- **Desktop conventions** (desktop apps only) — new commands appear in the application menu
  with accelerators; file choices use native dialogs; window state and single-instance
  behavior still hold.
- **Wireframe fidelity** (only when `ux/screens.md` exists — Step 1.1 item 4b) — check every
  screen this epic adds or changes, taking the wireframe path from the `Wireframe` column of
  `ux/screens.md` when the screen is owned by another epic's `## Screens` table: the screen's
  regions, control texts, and four states match its wireframe. This line never yields FAIL — report
  `PASS (deviations noted)` and record each deviation in Code Review Findings; a deviation a
  TOR's Then requires is not a deviation.
- Any project-specific line the section declares (Responsiveness budget, Undo) when not `N/A`.

The skeleton epic's baseline UX TORs proved these behaviors once on the reference screen; this
gate checks that the new screens kept the pattern. Report one of these per line:
- `PASS`
- `PASS (deviations noted)` — Wireframe fidelity only; each deviation goes to Code Review Findings
- `FAIL — <baseline line>: <screen>: <one-line detail>`
- `N/A — <baseline line>: no <form / irreversible action / long operation / file operation> on
  the screens this epic adds or changes (<screens checked>)` — must name the screens checked
  and does not fail the gate. N/A is never valid for Screen states, Keyboard & focus, Layout
  floor, Contrast, Reduced motion, or Navigation.

A FAIL is handled in Step 1.4b as a failing gate (Fix now / Stop) — it cannot be deferred. A
configured `frontend-design` or brand skill does not replace this check.
