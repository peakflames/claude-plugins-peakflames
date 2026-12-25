---
name: mockup
description: |
  Low-fidelity UX prototyping on the docs/ branch. Turns ConOps operational scenarios into a
  screen inventory, per-scenario screen flows, and grayscale HTML wireframes, then feeds the
  screen names and the actions taken there back into the ConOps steps so /peak-workflow:capture-requirements
  derives TORs against named screens and states. Web app, Desktop app, and UI-bearing Hybrid
  projects only. Run after /peak-workflow:discover and before /peak-workflow:capture-requirements.
  Triggers on: "mockup", "wireframe", "prototype the screens", "sketch the UI",
  "what screens do we need", "screen flow", "storyboard the app".
argument-hint: "[scenario title or blank for all scenarios]"
---

**Standing rules (whole run).** If this skill's text was cut short (a compaction note says
so), read the full file at `${CLAUDE_PLUGIN_ROOT}/skills/mockup/SKILL.md` before the next
step. The person watching may not see your tool results: before your first step, say in a line
what you are about to do. As each step ends, say what you found and what's next in the same
message as your next tool call, so the update doesn't end your turn. Close with a short recap
that stands on its own: what was done, what was found, what needs the person, and the next
command.

You are producing low-fidelity UX mockups for the project's operational scenarios: a screen
inventory (`ux/screens.md`), one screen flow per scenario, and one grayscale wireframe per
screen. You then rewrite the ConOps scenario steps so each names the screen and the action taken
there. Exact control text lives only in `ux/screens.md` and the wireframes, so a later copy change
touches those files and the code, not the ConOps or a requirement. Mockups are **planning artifacts** approved by the `docs/` branch merge — they are not
requirements and not code. Low fidelity is deliberate: no colors, no typefaces, no brand, no
imagery. Aesthetic choices happen later, in the walking-skeleton epic that `/peak-workflow:plan-project`
forms. Do **not** invoke the `frontend-design` skill from this skill.

The user's request (scenario title, or blank for all scenarios): $ARGUMENTS

---

## Format Guard

**Before any other action:** run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" format`.
On exit 0 (`verdict: current`, or `new` for a project with no peak-workflow files yet), continue.
On any other exit, print its output and stop — it names the fix (`/peak-workflow:upgrade`, a
plugin update, or a Python install). After this guard, read the project's files only in the
current format.

## Files in this skill

`SKILL.md` holds the guards and the main path. The rest is in files beside it, each read as
`${CLAUDE_PLUGIN_ROOT}/skills/mockup/<FILE>`. A section cited by number (Step 9) lives in the file this
table names.

| File | Holds | Read by |
|---|---|---|
| `SCREENS_TEMPLATE.md` | The `ux/screens.md` format | Steps 3.1 and 4.2 |
| `WIREFRAME_TEMPLATE.md` | The wireframe and index templates, App Shell Conventions, `data-component` values | Step 3.1, for the app shell; Step 5; Step 8 |
| `WIREFRAMES.md` | Step 5: rules for the wireframes, `ux/README.md`, the index | Step 5 |
| `UX_CHANGELOG.md` | Step 7 item 5: the UX Changes section | Step 7 item 5, when feature files exist |
| `CHECKS.md` | Steps 8, 9 and 9.5: quality check and the two trace tables | Step 8 |
| `SUMMARY_TEMPLATE.md` | Step 10's summary | Step 10 |

## Project Type Guard

**Right after the Format Guard (read-only):** read `CLAUDE.md` at the repo root (do not re-read if
already in context) and take the **Project type** from its `Tool Hygiene & Operability`
section. If it is `CLI tool`, `Library`, `Service or API`, or a `Hybrid` whose description names
no UI, print and stop — before the branch guard, so a non-UI project never sees a branch question:

> `mockup` does not apply to `<type>` projects — there are no screens to prototype.
> Continue with `/peak-workflow:capture-requirements`.

If the section is missing, ask via `AskUserQuestion`:
- Question: `"CLAUDE.md has no Tool Hygiene & Operability section, so the project type is unknown. Is this a Web app, a Desktop app, or something without a UI?"`
- Options: `["Web app", "Desktop app", "No UI — stop"]`

On "No UI — stop", end here. Otherwise carry the project type into Step 1.

## Step 0: Branch Guard

**After the project type guard:**

1. Run `git branch --show-current`. Capture the result as `<current-branch>`.
2. If `<current-branch>` is `develop`, `main`, or `master` — stop immediately:

   > `mockup` writes planning artifacts (screen inventory, flows, wireframes) and rewrites
   > ConOps scenario steps. These changes must travel through a `docs/{task-short-name}` branch
   > so the merge event serves as the approval gate. Run `/peak-workflow:discover` first — it
   > will create the `docs/` branch and produce the ConOps this skill needs. Or create the
   > branch manually:
   > ```bash
   > git checkout -b docs/{task-short-name}
   > ```

3. If `<current-branch>` does **not** start with `docs/` (and is not develop/main/master) —
   warn the user but allow continuation:
   > Current branch (`<current-branch>`) is not a `docs/` branch. Proceeding will mix
   > mockup and ConOps changes with other work on this branch.

   Use `AskUserQuestion`:
   - Question: `"Current branch is not a docs/ branch. Continue anyway, or stop to create one?"`
   - Options: `["Continue on this branch", "Stop — I'll create a docs/ branch first"]`

   If the user chooses Stop, end here.

4. If `<current-branch>` starts with `docs/` — continue. No action needed.

---

Follow these steps exactly:

## Step 1: Load Context

1. From `CLAUDE.md` (already read by the Project Type Guard), capture:
   - **Project type** — as resolved by the Project Type Guard (Web app, Desktop app, or a
     Hybrid with a UI).
   - The **UX Baseline** section, when present: the declared design system (default shadcn/ui),
     the *Screen states* line, the *Layout floor* line (minimum width or window size), and for
     desktop apps the *Desktop conventions* line (standard menus, accelerators, window-state
     persistence). If the section is absent, note it — Step 3 assumes shadcn/ui primitives and
     Step 10 advises running `/peak-workflow:setup`.
   - Set `is_desktop = true` when the project type is `Desktop app` or a Hybrid that names a
     desktop UI.
2. Read `docs/product-vision-planning/product-vision.md` — Sections 6 (MVP Scope Summary),
   8 (Key Business Scenarios), and 9 (Design Direction). If missing or skeleton (no substantive
   `## 2. Problem Statement` content), stop:
   > Run `/peak-workflow:discover` first to produce the product vision and ConOps documents.
3. Read `docs/product-vision-planning/concept-of-operations.md` — Sections 4 (User Roles &
   Profiles), 5 (Operational Scenarios), and 7 (Functional Summary). If missing, skeleton, or
   Section 5 has no numbered steps, stop with the same message. Capture the ConOps
   **Document Version** and each scenario's title and numbered steps. Refer to steps as
   `S{scenario}.{step}` (e.g., `S3.4` = Scenario 3, step 4).
4. List existing UX artifacts:
   ```bash
   ls docs/product-vision-planning/ux/ docs/product-vision-planning/ux/wireframes/ 2>/dev/null
   ```
   If `docs/product-vision-planning/ux/screens.md` exists, read it in full and capture every
   `S-NN` ID, name, and the highest existing number.

Report the loaded state:
```
Mockup context:
- Project type: [Web app / Desktop app / Hybrid (UI)]   Desktop conventions: [yes / no]
- Design system: [from UX Baseline, or "not declared — assuming shadcn/ui"]
- Layout floor: [e.g., 320 px / 800×600 window / "not declared"]
- ConOps v[N.N]: [N] scenarios, [N] steps total
- Existing screens.md: [none / N screens, highest S-NN]
- Scope: [all scenarios / "Scenario N: {title}" from $ARGUMENTS]
```

If `$ARGUMENTS` names a scenario that does not match any ConOps Section 5 title (case-insensitive
substring match), list the available titles and ask the user to pick one via `AskUserQuestion`.

---

## Step 2: Detect Greenfield vs Brownfield

First, in either mode, list the unprocessed discovery changelogs:
```bash
ls docs/product-vision-planning/changelogs/discovery-changelog-*.md 2>/dev/null | grep -v '\.processed$'
```
If two or more are listed, stop before drafting anything — Step 7 could write the UX delta to
neither. Print the same message `/peak-workflow:capture-requirements` 3B.1 uses:
> Found {N} unprocessed discovery changelogs:
> {list filenames}
>
> Please reconcile — delete superseded ones or merge their "New Capabilities" sections into a
> single file, then re-run.

**Greenfield** = `ux/screens.md` does not exist or has zero screen rows. All scenarios in scope
are processed from scratch (or only the scenario named in `$ARGUMENTS`).

**Brownfield** = `ux/screens.md` exists with at least one screen row. Existing screens are the
baseline; this run only **adds, changes, or removes** screens for the scenarios named in `$ARGUMENTS` or
in the unprocessed discovery changelog listed above. Read the changelog **read-only** — do not
archive or rename it; `/peak-workflow:capture-requirements` does that. Its "What Changed" rows
for `concept-of-operations.md` Section 5 identify the scenarios in scope. A `Pending` row does not put
its scenario in scope — the documents still describe today's behavior. A changelog whose
`**Mode:**` line reads `Brownfield (UX concretization)` is this skill's own output from an earlier
run on this branch — it names no changed scenarios, so for scoping it counts as no discovery
changelog: fall through to `$ARGUMENTS` or the git-diff fallback below. It still counts toward
the two-or-more stop above and still receives the Step 7 item 5 in-place update. If `$ARGUMENTS`
is empty and no discovery changelog scopes the run, diff the ConOps against the last commit that
touched `ux/screens.md`:
```bash
git diff $(git log -1 --format=%H -- docs/product-vision-planning/ux/screens.md) -- docs/product-vision-planning/concept-of-operations.md
```
Scenarios whose steps changed are in scope; when `ux/screens.md` was never committed, all are. If nothing is in scope, say so and stop.

Set `feature_files_exist = true` when `docs/requirements/*.feature.md` matches at least one file
— Step 7 uses it.

Report detection:
```
Mode: [Greenfield / Brownfield]
Scenarios in scope: [list of "Scenario N: {title}"]
Unprocessed discovery changelog: [filename / filename (UX concretization — not used for scoping) / "none found"]
```

---

## Step 3: Screen Inventory

Derive the inventory from the ConOps Section 5 steps of every scenario in scope. Walk each step
and ask: *which screen is the actor looking at, and which control do they use?* A screen is a
distinct place in the app the user can name ("the Orders list", "the Edit Supplier dialog") —
not a component and not a state.

**Draft this autonomously — hold no inline interview.** The inventory table and the mermaid flows
are machine-readable artifacts bound for `screens.md`: a nine-column table wraps into mush in a
terminal and a mermaid block is just source code there, so presenting either for approval asks
the user to review a format they cannot read. The wireframes are what a person can actually
judge. This skill therefore drafts the inventory, the states, and the flows in one pass, writes
`screens.md`, generates the wireframes, and gates **once** — on the wireframes, at Step 6. A
wrong inventory is cheap to correct there: the rows change and the affected wireframes are
rewritten.

### 3.1: Draft the inventory

One row per screen, with these columns (the table format is in
`${CLAUDE_PLUGIN_ROOT}/skills/mockup/SCREENS_TEMPLATE.md`):

| Column | Rule |
|---|---|
| **Screen ID** | `S-NN`, 2-digit zero-padded, sequential from `S-01`. Brownfield: continue from the highest existing number; never renumber. |
| **Name** | Title-case noun phrase the user would say — "Orders List", "Order Detail", "Sign In". |
| **Wireframe** | `wireframes/S-NN-<kebab-name>.html`, relative to `ux/` — the file Step 5.1 writes. The Application menu and Window rows write `—`. Downstream skills copy this path verbatim into epic `## Screens` tables. |
| **Purpose** | One sentence: what the actor accomplishes here. |
| **Entry points** | How the user arrives: a nav item, a control on another screen (`S-02 "Open" button`), a deep link, app launch. |
| **Primary actions** | Each action **names its control and its visible text** — "Save button", "Delete… menu item", "Status filter select". No bare verbs. |
| **Data shown** | The fields, lists, and counts the screen renders. |
| **States** | `loading / empty / error / populated` — every data-bearing screen has all four. A screen with no data (e.g., a pure form, an About dialog) says `n/a — not data-bearing`. |
| **Serves** | The ConOps steps this screen serves, `S3.4` style, comma-separated. |

Rules:
- Every ConOps step in scope maps to **exactly one** screen. A step that reads "user opens X and
  edits Y" is two steps for this purpose — split it in Step 7 when rewriting the ConOps.
- Steps with no UI (a background job runs, an email is sent) are recorded as `n/a — no screen`
  in Step 9; do not invent a screen for them.
- Prefer the fewest screens that satisfy the scenarios. A dialog or sheet that has its own
  actions and data is a screen; a confirmation dialog for a destructive action is **not** — it
  is an action on its parent screen and appears in the wireframe's populated state.
- Scenario 1's thinnest list screen carries the entity's row-level `"Delete…"` action, with its
  confirmation dialog in the populated state (as `WIREFRAME_TEMPLATE.md` shows) — this is what
  the **Destructive actions** baseline TOR (Tool Operational Requirement, a term from RTCA DO-330) in `/peak-workflow:capture-requirements` anchors on.
- Keep to the design-system primitives the UX Baseline declares (default shadcn/ui). Name nothing
  the walking skeleton cannot compose from them.
- **Pick the app shell and record it.** Low fidelity governs color, type, and brand — not layout.
  Choose one of the three shells in `WIREFRAME_TEMPLATE.md`'s **App Shell Conventions** (site
  header / sidebar shell / auth block) and write a `## App Shell` section into `ux/screens.md`
  naming which one, why, and how it behaves at the declared layout floor. The site header is the
  default; the sidebar shell needs 4+ top-level destinations to be justified — a nav rail holding
  one link and a sign-out action is a defect, not a style choice. Overlays follow the same
  section's table: `Dialog` for focused forms, `Sheet` for drawers and long mobile-first forms,
  `AlertDialog` for destructive confirmations.
- **Match the content primitive to the device and the task.** A `Card` list for phone-first items
  carrying one primary action each; a `Table` for desk-side scanning across several columns; `Tabs`
  only when one screen genuinely holds parallel sections. State the choice in the screen's
  `Data shown` column so the walking skeleton does not re-decide it.
- **Role-partitioned apps keep one shell.** When roles see different screens through the same app
  (admin vs. member, coordinator vs. volunteer), the shell is identical and only the nav items and
  reachable screens differ. Note per-role nav in the `## App Shell` section; do not draw a second
  shell.
- **Desktop apps (`is_desktop = true`)** also get two rows that share the ID space but are not
  screens: an **Application menu** row (Primary actions = every menu and its items with
  accelerators, following the platform order the UX Baseline *Desktop conventions* line names)
  and a **Window** row (Data shown = minimum size, remembered bounds and maximized state, title
  format including the unsaved marker). Both use `States: n/a — not data-bearing`.

### 3.2: Draft the States

For every data-bearing screen, draft the four states as one short line each:
- **loading** — what is skeletoned or spinning, and what text (if any) is visible.
- **empty** — the visible text ("No orders yet") and the call-to-action control it offers.
- **error** — the visible text naming the problem *and* the next action, plus the retry control.
- **populated** — what is rendered when data exists (reference the Data shown column).

### 3.3: Print the orientation line, not the table

Do not print the inventory table or the states list to the terminal. Print one compact line per
screen so the user knows what is being drawn and can interrupt if a screen is obviously wrong,
then continue straight to Step 4:

```
Drafting {N} screens, then writing wireframes:
- S-01 {Screen Name} — {purpose, trimmed to ~8 words}
- S-02 {Screen Name} — {purpose, trimmed to ~8 words}
```

---

## Step 4: Screen Flows

### 4.1: Draft one flow per scenario

For each scenario in scope, draw a mermaid `flowchart LR`:
- **Nodes** = screens, labeled with ID and name. Use the ID without the hyphen as the node
  handle: `S01["S-01 Orders List"]`.
- **Edges** = user actions, labeled with the action *and the control*: `-->|"Click New order button"|`.
- Start at the scenario's entry screen (or `Launch(["App launch"])` for desktop apps); end at the
  screen where the Outcome is visible.
- **Draw error and empty branches explicitly**: an edge to the same screen's error state
  (`S02 -->|"Save fails"| S02err["S-02 error state"]`) and the empty branch where a list may
  have no items. A flow with only a happy path is incomplete.

Example:
```mermaid
flowchart LR
  S01["S-01 Orders List"] -->|"Click New order button"| S02["S-02 Order Form"]
  S02 -->|"Click Save button"| S03["S-03 Order Detail"]
  S02 -->|"Save fails — Retry button"| S02err["S-02 error state"]
  S02err -->|"Click Retry button"| S02
  S01 -->|"No orders — Create first order button"| S02
```

Do not print the flows to the terminal — mermaid does not render there. They go straight into
`screens.md`, where the user reads them rendered on the `docs/` branch.

### 4.2: Write screens.md

Write `docs/product-vision-planning/ux/screens.md` following
`${CLAUDE_PLUGIN_ROOT}/skills/mockup/SCREENS_TEMPLATE.md` (`mkdir -p docs/product-vision-planning/ux/wireframes`
first). Greenfield: create it at version 1.0. Brownfield: append new rows, `## States`
subsections, and `## Flows` blocks per the template's append note; replace a changed screen's
row and states in place, keeping the existing state copy verbatim unless this change alters
what the state shows; bump the document version (minor) and date.

**Removed screens (brownfield).** A screen is **removed** when no ConOps step in any scenario uses it
any more — its steps were withdrawn by `/peak-workflow:discover` (a `Removed` changelog row) or
now land on another screen. Keep its row, so the ID is never reused: set **Purpose** to
`retired {date} — {reason}` (add `— superseded by {S-NN}` when another screen took over its
steps), **Wireframe** and **Serves** to `—`. Delete its `## States` block, its flow nodes, and
its wireframe file. A screen only some steps left is **modified**, not removed.
A withdrawn scenario's `## Flows` block goes too, even when its screens stay.

---

## Step 5: Wireframes

Read `${CLAUDE_PLUGIN_ROOT}/skills/mockup/WIREFRAMES.md` and follow it: 5.1 writes one HTML file per screen, all in one
turn; 5.2 writes `ux/README.md`; 5.3 writes the wireframe index Step 6 opens.

---

## Step 6: Review Gate

This is the **only** human gate in the skill — Steps 3 and 4 drafted without one, because the
wireframes are the first artifact the user can actually see. Everything upstream (screen rows,
states, flows) is in scope for the feedback given here.

**Open the index in the user's default browser.** Do not rely on the user clicking a path —
several terminals (Ghostty among them) do not linkify bare paths, and a `file://` *directory* URL
opens Finder on macOS and renders not at all in Safari. Open the `index.html` file itself, with
the platform's own opener so the user's default browser is honored:

```bash
index="$(git rev-parse --show-toplevel)/docs/product-vision-planning/ux/wireframes/index.html"
case "$(uname -s)" in
  Darwin*)              open "$index" ;;
  Linux*)               if command -v wslview >/dev/null 2>&1; then wslview "$index"
                        else xdg-open "$index"; fi ;;
  MINGW*|MSYS*|CYGWIN*) start "" "$index" ;;
  *)                    echo "No opener for $(uname -s) — open manually: $index" ;;
esac
```

The command may fail on a headless, SSH, or container session with no browser — that is not an
error worth retrying. Either way, print the absolute paths as the fallback so the user can copy
one into a browser or their file manager:

```
- /abs/path/to/repo/docs/product-vision-planning/ux/wireframes/index.html   ← opened for you
- /abs/path/to/repo/docs/product-vision-planning/ux/wireframes/S-01-orders-list.html
- /abs/path/to/repo/docs/product-vision-planning/ux/wireframes/S-02-order-form.html
```

Then tell the user:

> The wireframe index is open in your browser — click a screen, then use its state buttons to
> switch loading / empty / error / populated.

Use `AskUserQuestion` — a **single call**, carrying the second question only when a design-canvas
skill (e.g., one named `design`) is available in this session:
- Question 1: `"Approve these wireframes, or tell me what to adjust?"`
  Options: `["Approve", "Adjust — I'll describe the changes"]`
- Question 2, only if a design-canvas skill is available: `"Also publish these wireframes to the design canvas for hand-tweaking? The HTML files under ux/wireframes/ remain the committed artifact either way."`
  Options: `["No — HTML files only", "Yes — publish to the canvas too"]`

If no design-canvas skill is available, ask Question 1 alone and never mention a canvas. Ask
Question 2 on the first round only — carry its answer across any adjustment rounds rather than
re-asking.

If Adjust, apply the changes to the affected wireframe files **and** to the matching rows,
states, or flows in `ux/screens.md` (they must not drift), then ask again. Maximum **3 adjustment
rounds** — if still adjusting after round 3, apply the most recent changes and proceed.

Feedback here may be **structural**, not just cosmetic — a screen is missing, two screens should
be one, a screen was invented that no ConOps step needs. Handle those by re-running Step 3.1 and
Step 4.1 for the affected rows only, then rewriting each affected wireframe (in parallel, per
Step 5.1). Never renumber an `S-NN` that survives the change; a screen dropped before any commit
loses its row, states, flow nodes and wireframe file, and frees its ID for reuse in this same run only.

**Design-canvas publish.** If the user answered Yes to Question 2, hand the wireframes to that
skill once they are **final** — after the last adjustment round, so the canvas receives the
approved artboards — as grayscale artboards, one per screen, instructed to add no colors,
typefaces, or imagery. Do not wait on the canvas before continuing to Step 7. Do not invoke
`frontend-design` under any circumstances.

---

## Step 7: Feed Back into ConOps

Rewrite the ConOps Section 5 steps of every scenario in scope so the requirements capture can
cite named screens and actions. **Never change scenario intent** — only make each step
concrete.

1. **Rewrite each step** to name the screen (by name, with the ID in parentheses) and the action
   the user takes there — not the control's visible text, which stays in `ux/screens.md` and the
   wireframe (`/peak-workflow:capture-requirements` Step 3A.2a). Split a step that touches two
   screens into two numbered steps.

   Before:
   ```
   3. User creates a new order and saves it.
   ```
   After:
   ```
   3. On the Orders List (S-01), user starts a new order; the Order Form (S-02) opens.
   4. User fills the Customer and Quantity fields and saves; the Order Detail (S-03) shows the new order.
   ```
   State-dependent steps name the state: `…the Orders List (S-01) shows its empty state, offering to create the first order`.
   **Brownfield:** never split or renumber a step a tracing sidecar cites (`grep -l '"S<N>"' docs/requirements/*.tracing.json`
   finds the scenario; check its `step` values) — name both screens in the one step instead.
   A step withdrawn by `/peak-workflow:discover` stays withdrawn; do not reintroduce it.
2. **Add a Screens cross-reference line** directly under each rewritten scenario's `**Outcome:**`
   line:
   ```
   **Screens:** S-01 Orders List, S-02 Order Form, S-03 Order Detail
   ```
3. **Update the header:** bump the ConOps **Document Version** by a minor increment (1.0 → 1.1)
   and set **Date** to today. Also set the `**Companion:**` line in `ux/screens.md` to the bumped
   ConOps version — Step 4.2 wrote it before the bump. When a
   split renumbered steps, correct the `S3.4`-style references to them in `ux/screens.md`, the
   wireframes and `wireframes/index.html`.
4. Do not touch Sections 1–4 or 6–9, and do not rewrite scenarios out of scope.
5. **Discovery changelog** — write one only when `feature_files_exist = true` (Step 2), in
   either mode. Otherwise the coming `/peak-workflow:capture-requirements` run is greenfield and
   would never consume it, and the stale file would later trip the two-unprocessed-changelogs
   stop — write no changelog. When it applies,
   read `${CLAUDE_PLUGIN_ROOT}/skills/mockup/UX_CHANGELOG.md` and write the section as it says.

---

## Step 8: Quality Check

## Step 9: Self-Check — Trace ConOps Steps to Screens

## Step 9.5: Self-Check — Trace Design Direction to Wireframes

Read `${CLAUDE_PLUGIN_ROOT}/skills/mockup/CHECKS.md` and run all three, in order, before Step 10.

---

## Step 10: Present Summary & Next Step

Read `${CLAUDE_PLUGIN_ROOT}/skills/mockup/SUMMARY_TEMPLATE.md` and print the summary it holds.

**Do NOT commit.** The full planning sequence (`discover` → `mockup` → `capture-requirements` →
`plan-project` → optional `add`) runs on the `docs/` branch before the user merges. Committing
happens only at the `plan-project` Commit Gate, with the user's confirmation, and the merge
(solo or team PR) is the approval gate for the mockups, requirements, and plan as a unit.
