# mockup — Step 5: wireframes

Read at Step 5, every run; Step 6's adjustment rounds follow its 5.1 and 5.3 again. Step numbers with no skill name are mockup's: in `${CLAUDE_PLUGIN_ROOT}/skills/mockup/SKILL.md`, except Step 5 (`WIREFRAMES.md`), the write rules of Step 7 item 5 (`UX_CHANGELOG.md`), and Steps 8, 9 and 9.5 (`CHECKS.md`), all beside it.

---

## Step 5: Wireframes

### 5.1: One HTML file per screen

For every screen in scope — greenfield: every screen; brownfield: every screen Added or Modified
this run (not the Application menu and Window rows) — write the file its
`Wireframe` column in `ux/screens.md` names —
`docs/product-vision-planning/ux/wireframes/S-NN-<kebab-name>.html` — following
`${CLAUDE_PLUGIN_ROOT}/skills/mockup/WIREFRAME_TEMPLATE.md`. When this run changes the app shell or its
nav, also correct the header and footer of the wireframes it does not redraw. Each file is self-contained:

**Write these files in parallel.** Every screen's wireframe is independent of every other
screen's — none reads or depends on another's output — so issue one `Write` tool call per screen
and send them together in a single message/turn instead of one after another. This holds
regardless of screen count (2 screens or 20): batch every `Write` call for this step into one
turn.

- **Inline CSS only** — grayscale palette, system font stack, dashed region boxes with a small
  uppercase label. No external stylesheets, fonts, images, or scripts. No colors, no typefaces,
  no brand marks.
- **Header line** with the screen ID, name, the ConOps steps it serves, and its entry points.
- **Mock menu bar strip** naming the menus (desktop apps only; delete it for web apps).
- **State switcher** — four buttons (Loading / Empty / Error / Populated) toggling four
  `section.state` blocks with plain JS. The Populated state is active on load. A screen marked
  `n/a — not data-bearing` keeps only the Populated section and drops the switcher.
- **App shell** — the chosen shell's header and footer strip, identical on every signed-in screen,
  rendered as structural chrome (`.chrome` / `.app-header` / `.app-footer`) rather than as dashed
  regions. Plus a `data-component="PageHeader"` row in every state: `h1` left, primary actions
  right, count or subtitle beneath.
- **Layout floor** — the template's `@media` block is required, set from the UX Baseline *Layout
  floor* line. It must actually work: nav and account control collapse behind the `≡` trigger,
  page actions stack full-width, and any table reflows to labelled stacked blocks. Asserting the
  floor in prose without a media query does not satisfy it.
- **Regions** — one `div.region` per layout area, each carrying a `data-component` value from the
  table in `WIREFRAME_TEMPLATE.md`'s **`data-component` values** section (`PageHeader`, `Button`,
  `Dialog`, `AlertDialog`, `Sheet`, `DropdownMenu`, `Table`, `Form`, `Input`, `Select`,
  `Checkbox`, `Card`, `Tabs`, `Breadcrumb`, `Toast`, `Sidebar`). This is what the walking skeleton
  and later slices compose from. A missing primitive is added to that table in the same change,
  never invented in one wireframe.
- **Every control labeled with its visible text** — the exact text from the Primary actions
  column ("Save", "Delete…", "New order"). Placeholder data uses striped `.placeholder` blocks,
  not lorem ipsum.
- **Error and empty states carry their real copy** — the text drafted in Step 3.2, naming the
  problem and the next action, with the retry or call-to-action control present.
- **Design direction** — each Product Vision §9 bullet (read in Step 1) shows in a named region, control,
  or state copy; only purely visual ones wait for the walking skeleton. Step 9.5 traces them.
- **Destructive actions** show their confirmation inside the Populated state as a
  `data-component="AlertDialog"` region whose safe option (Cancel) is listed first, with a line
  noting that Escape closes without acting and the safe option is the default.
- **Footer** listing the ConOps step refs and the screens this one links to.
- The `:focus-visible` outline in the template stays — the wireframe itself models keyboard
  focus. Every control must be a real `button`, `a`, `input`, or `select` so Tab reaches it.

### 5.2: ux/README.md

Write `docs/product-vision-planning/ux/README.md` — one paragraph: these are low-fidelity
planning wireframes produced by `/peak-workflow:mockup`; open `wireframes/index.html` in a browser
(no server needed) to get a clickable list of every screen, then use the state buttons on each to
switch loading / empty / error / populated; they are grayscale on purpose — visual design happens
in the walking-skeleton epic; `screens.md` is the inventory and the ConOps references screens by
their `S-NN` IDs. Create it only if it does not exist.

### 5.3: Write the wireframe index

Write `docs/product-vision-planning/ux/wireframes/index.html` following the **Index Template** in
`${CLAUDE_PLUGIN_ROOT}/skills/mockup/WIREFRAME_TEMPLATE.md` — one linked row per screen in
`ux/screens.md`, in `S-NN` order. A removed screen's row has no link: its Screen cell is plain
text followed by its `retired …` purpose. This is the file Step 6 opens in the browser, so it is written
on every run, greenfield or brownfield, and regenerated in full whenever the screen set changes
(including after a Step 6 adjustment round that adds, merges, or drops a screen).

It is a review aid, not a screen: it gets no `S-NN` ID, no row in `ux/screens.md`, and no entry in
the Step 9 trace table.
