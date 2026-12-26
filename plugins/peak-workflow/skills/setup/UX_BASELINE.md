# setup — Step 3: the UX Baseline section

Read when Step 2 reported that section `[MISS]` or `[WEAK]` and the project has a user interface, before the one confirmation; the file map lists its later readers. Step numbers with no skill name are setup's; the file map in `${CLAUDE_PLUGIN_ROOT}/skills/setup/SKILL.md` says which file holds each. `code_present` is Step 1's flag, "the confirmation" is Step 3's one confirmation, "the sheet" is the reference sheet `SHAPE_QUESTIONS.md` chose, and "the toolchain table" is in Step 3 of `SKILL.md`.

Contents: Items 1–13 and their defaults · The section's template

---

**UX Baseline** (if missing — Project type Web app, Desktop app, or Hybrid with a UI only):

If the Project type is CLI tool, Service or API, Library, or Embedded, write nothing and report
`[N/A] UX Baseline — no user interface`.

This section is the UI counterpart of Tool Hygiene & Operability: the interaction conventions
every screen must meet, each turned into a baseline TOR by
`/peak-workflow:capture-requirements` (Step 3A.2.2) and checked on every UI epic by
`/peak-workflow:wrapup-epic`. It covers UX, not visual style — palette, typography, and brand
belong in a design doc or the `frontend-design` skill, never here. Every line has a default a
non-technical user can accept as-is. Do not ask about it separately: it appears in the single
confirmation as one plain summary line ("screens follow standard accessibility rules — keyboard
use, readable contrast, clear error messages, confirmation before deleting"), and is overridden
line by line only where the user asks.

1. *Design system* — a declaration consumed by the walking skeleton in
   `/peak-workflow:plan-project`, not a TOR. Default: **shadcn/ui on Tailwind v4**, themed
   only through CSS-variable tokens:
   - Tokens live in `:root` / `.dark` CSS variables in the global stylesheet, exposed to
     Tailwind through an `@theme inline` block. The path follows the stack's layout: `src/index.css`
     for a static SPA or a single-app Vite tree, `apps/web/src/index.css` for the web sheet's
     workspace layout, `src/renderer/src/index.css` for the desktop sheet. Name the path the
     project will actually have — the walking skeleton creates it.
   - `--radius` is the single radius knob — the whole radius scale derives from it.
   - Base color is chosen once, in the `components.json` and token stylesheet every sheet now
     ships (current set: `neutral`, `stone`, `zinc`, `mauve`, `olive`, `mist`, `taupe`; default
     `neutral`), and is not changed casually afterwards. `bunx shadcn@latest init` is never run —
     see the sheet's shadcn section.
   - Dark mode uses the `dark` class on the root element, switched by a ThemeProvider
     (light / dark / system).
   - New semantic colors are added by defining `--x` / `--x-foreground` in `:root` and `.dark`
     and mapping them in `@theme inline` — never by editing generated files under
     `components/ui/`. Regenerate components with `bunx shadcn@latest add <name> --overwrite`.
   - Components are composed through `className` and variants; app code imports `cn` from
     `@/lib/utils`.
   If the user names another design system, record it in the same shape (where tokens live,
   how themes change, what is never hand-edited). The TOR lines below apply regardless.

2. *Screen states* (TOR) — every data-bearing screen renders explicit loading, empty, error,
   and populated states, each distinguishable by visible text (WCAG 2.2 SC 4.1.3).

3. *Keyboard & focus* (TOR) — every interactive control is reachable and operable by keyboard
   alone with no keyboard trap, the focused control always shows a visible focus indicator that
   is not hidden behind sticky headers or overlays, and every modal dialog moves focus inside on
   open, keeps Tab within it, and returns focus to the invoking control on close
   (WCAG 2.2 SC 2.1.1, 2.1.2, 2.4.3, 2.4.7, 2.4.11; APG modal dialog pattern).

4. *Forms* (TOR) — every form field has a programmatically associated label, every validation
   error is shown in text next to the field naming the problem and the fix, and focus moves to
   the first invalid field on a failed submission (WCAG 2.2 SC 1.3.1, 3.3.1, 3.3.2, 3.3.3).

5. *Destructive actions* (TOR) — every irreversible action (delete, overwrite, send, pay)
   requires an explicit confirmation whose safe option is the default and is triggered by
   Escape (WCAG 2.2 SC 3.3.4; APG modal dialog pattern).

6. *Progress feedback* (TOR) — any operation longer than 1 second shows a visible progress
   indicator within 1 second, and any operation longer than 10 seconds can be cancelled
   (WCAG 2.2 SC 4.1.3).

7. *Layout floor* (TOR) — Web app: every screen is usable at 320 CSS px width and at 200% zoom
   with no horizontal scrolling, overlap, or clipped controls (WCAG 2.2 SC 1.4.10, 1.4.4).
   Desktop app: every window is usable at the declared minimum window size with no clipped
   controls, and the window refuses to shrink below it. Default: 800 x 600
   — changed only if the user names this line at the single confirmation.

8. *Contrast* (TOR) — body text has a contrast ratio of at least 4.5:1 (3:1 for large text),
   and control boundaries and focus indicators at least 3:1 against adjacent colors
   (WCAG 2.2 SC 1.4.3, 1.4.11).

9. *Reduced motion* (TOR) — when the OS reduce-motion preference is set, non-essential
   animation is disabled or replaced by an instant transition (WCAG 2.2 SC 2.3.3, 2.2.2).

10. *Navigation* (TOR) — every screen has a unique page or window title, a single visible H1
    matching it, and a primary navigation whose current item is marked (WCAG 2.2 SC 2.4.2,
    2.4.6, 3.2.3).

    Error-message wording is already governed by the Tool Hygiene `Error message standard`
    line — the section cross-references it and does not repeat it.

11. *Responsiveness budget* (optional TOR, default `N/A`) — Web app: at the 75th percentile the
    primary screens meet Core Web Vitals "good": LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
    Desktop app: a declared local-interaction latency (e.g., every click acknowledged within
    200 ms). Default: `N/A` — changed only if the user names this line at
    the single confirmation.

12. *Undo* (optional TOR, default `N/A`) — reversible actions offer Undo (Ctrl/Cmd+Z or an
    "Undo" control), and unsaved form input survives an accidental reload of the same screen
    (WCAG 2.2 SC 3.3.7). Default: `N/A` — changed only if the user names
    this line at the single confirmation.

13. *Desktop conventions* (Desktop app only — each bullet is a TOR; omit the whole line for
    Web apps). Any bullet may be marked `N/A`. Default the file-dialog bullet to `N/A` unless
    the vision / ConOps, `$ARGUMENTS`, or the user names Open, Save, Import, or Export:
    - Application menu with the platform's standard menus (App / File / Edit / View / Window /
      Help on macOS; File / Edit / View / Help elsewhere) using standard roles for Undo, Redo,
      Cut, Copy, Paste, Select All, Close, Minimize, Quit. Help > About is the in-app item
      declared under Version exposure, not a standard role.
    - Keyboard accelerators: primary commands use `CmdOrCtrl` accelerators matching the
      platform's standard shortcuts, and every menu item with a shortcut displays it.
    - Window size, position, and maximized state are restored on relaunch, clamped to a
      visible display.
    - Single instance: launching the app while it is running focuses and restores the existing
      window (and opens any passed file in it) instead of starting a second instance.
    - Open / Save / Export use the platform's native file dialogs, with file-type filters when
      a file is picked (a folder picker has none).

Generate the section using this template. Keep the bold labels exactly as written — downstream
skills cite them. Bracketed `[Web app: … / Desktop app: …]` choices are resolved to the one
that applies; the `[Desktop app only:]` and `[shadcn stacks only …]` tags are conditionals, not
rendered text. The `**shadcn tooling:**` line is written by Step 9.0, not at Step 4.

```markdown
## UX Baseline

This section declares the interaction conventions every screen must meet. It covers UX, not
visual style. Each line marked TOR is a baseline TOR requirement source —
`/peak-workflow:capture-requirements` ensures at least one TOR exists per active line, and
`/peak-workflow:wrapup-epic` checks every line on each UI epic. Lines marked `N/A` are skipped.
Error-message wording is governed by the `Error message standard` line in Tool Hygiene &
Operability and is not repeated here.

**Design system:** [shadcn/ui on Tailwind v4, or the user's choice] (declaration — installed by
the walking skeleton, not a TOR)
- Tokens: `:root` / `.dark` CSS variables in [path from the stack's layout, e.g. `src/index.css`], mapped through `@theme inline`.
- `--radius` is the single radius knob. Base color: [neutral].
- Dark mode: `dark` class on the root element, switched by a ThemeProvider (light / dark / system).
- New semantic colors: define `--x` / `--x-foreground` in `:root` and `.dark`, map in `@theme inline`.
- Never edit generated files under `components/ui/`; regenerate with `bunx shadcn@latest add <name> --overwrite`.
- Compose through `className` and variants; import `cn` from `@/lib/utils`.

[shadcn stacks only — the line Step 9.0 writes:]
**shadcn tooling:** the shadcn/ui skill (`.claude/skills/shadcn/`) and the `shadcn` MCP server are part of this project. Any work on shadcn components uses them — look components up through the MCP tools before composing, and follow the skill's patterns — with the UX Baseline and design tokens taking precedence. The companion `migrate-radix-to-base` skill (`.claude/skills/migrate-radix-to-base/`) is used only when a task explicitly migrates components from Radix to Base UI.

**Screen states:** (TOR) Every data-bearing screen renders explicit loading, empty, error, and
populated states, each distinguishable by visible text. (WCAG 2.2 SC 4.1.3)

**Keyboard & focus:** (TOR) Every interactive control is reachable and operable by keyboard
alone with no keyboard trap; the focused control always shows a visible focus indicator that is
not hidden behind sticky UI; modal dialogs move focus inside on open, keep Tab within, and
return focus to the invoking control on close. (WCAG 2.2 SC 2.1.1, 2.1.2, 2.4.3, 2.4.7, 2.4.11)

**Forms:** (TOR) Every form field has a programmatically associated label; every validation
error is shown in text next to the field naming the problem and the fix; focus moves to the
first invalid field on a failed submission. (WCAG 2.2 SC 1.3.1, 3.3.1, 3.3.2, 3.3.3)

**Destructive actions:** (TOR) Every irreversible action requires an explicit confirmation whose
safe option is the default and is triggered by Escape. (WCAG 2.2 SC 3.3.4)

**Progress feedback:** (TOR) Any operation longer than 1 second shows a visible progress
indicator within 1 second; any operation longer than 10 seconds can be cancelled.
(WCAG 2.2 SC 4.1.3)

**Layout floor:** (TOR) [Web app: Every screen is usable at 320 CSS px width and at 200% zoom
with no horizontal scrolling, overlap, or clipped controls. (WCAG 2.2 SC 1.4.10, 1.4.4) /
Desktop app: Every window is usable at the minimum window size of [800 x 600] with no clipped
controls, and refuses to shrink below it.]

**Contrast:** (TOR) Body text has a contrast ratio of at least 4.5:1 (3:1 for large text);
control boundaries and focus indicators at least 3:1 against adjacent colors.
(WCAG 2.2 SC 1.4.3, 1.4.11)

**Reduced motion:** (TOR) When the OS reduce-motion preference is set, non-essential animation
is disabled or replaced by an instant transition. (WCAG 2.2 SC 2.3.3, 2.2.2)

**Navigation:** (TOR) Every screen has a unique page or window title, a single visible H1
matching it, and a primary navigation whose current item is marked. (WCAG 2.2 SC 2.4.2, 2.4.6, 3.2.3)

**Responsiveness budget:** [N/A / Web app: At the 75th percentile the primary screens meet
LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. / Desktop app: Every interaction is acknowledged on
screen within [200 ms].]

**Undo:** [N/A / Reversible actions offer Undo (Ctrl/Cmd+Z or an "Undo" control), and unsaved
form input survives an accidental reload of the same screen. (WCAG 2.2 SC 3.3.7)]

[Desktop app only:]
**Desktop conventions:** (each bullet is a TOR)
- Application menu with the platform's standard menus and standard roles for Undo, Redo, Cut,
  Copy, Paste, Select All, Close, Minimize, Quit; Help > About is the in-app item declared
  under Version exposure.
- Primary commands have `CmdOrCtrl` accelerators matching platform shortcuts; every menu item
  with a shortcut displays it.
- Window size, position, and maximized state are restored on relaunch, clamped to a visible display.
- A second launch focuses and restores the running window instead of starting a new instance.
- [N/A unless a file operation exists: Open / Save / Import / Export use native file dialogs,
  with file-type filters when a file is picked (a folder picker has none).]
```
