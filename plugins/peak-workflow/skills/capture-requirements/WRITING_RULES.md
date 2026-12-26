# capture-requirements — Steps 3A.2, 3A.2a and 3A.3: writing requirements and their IDs

Read before writing or changing any requirement's text or making a TOR ID, in every mode. `doctor`
reads 3A.2a (the outcome form) here; `quick-fix`, `wrapup-epic` and `start-epic` cite 3A.2a and 3A.2
(About the product) by number.

Contents: 3A.2: Requirement Derivation · 3A.2a: Specify the Outcome, Not the Wording or the Procedure · 3A.3: TOR ID Generation

---

### 3A.2: Requirement Derivation

For each functional area, derive discrete "The {subject} shall …" requirements. Each
requirement must be:

- **Authored as a single Scenario where the title carries the full shall statement.** The
  Scenario title is the formal requirement; the Given/When/Then is the verification procedure
  that demonstrates it. There is no separate "Requirement:" or "Verification:" field — one
  Scenario, two roles. See `FEATURE_TEMPLATE.md` "Core Principle" for the full rationale.
- **Independently verifiable** — one Given/When/Then per requirement, testable in isolation.
- **About the product** — the subject of the shall statement is the product, and someone who
  uses, operates or installs it would notice if it stopped being true. Not requirements: how the
  tests run, test doubles and fixtures, lint and build output, the CI and release pipeline (what
  runs on a push or a tag), repository layout, the developer workflow — those are conventions and go in `CLAUDE.md` (its Verification & Quality Gates or
  Important Reminders). The boundary: "the installed app ignores test-only settings" is about the
  product and stays; "the tests use an isolated home folder" is not; what the installed package
  does (its installer, its updates) is about the product, how the release is built and published
  is not. When the one who would
  notice is an attacker or a checker, not a user — a Content Security Policy, an audit trail, an
  accessibility rule — ask it of them: an attacker who could now run injected script, an auditor
  who finds an entry missing. Those are about the product.
- **Observable from the outside** — black-box, testable without reading source code.
- **Traceable** — maps to at least one of: a ConOps scenario step, a PV section/goal, or a
  legitimate implicit user expectation surfaced by the PM persona.
- **Faked boundaries and the other Step 1 items** (Greenfield and Brownfield only; `DERIVATION_RULES.md`) — also write the TORs Step 1 items 0, 0b, 0d
  and 0e require (a sign-in provider's round-trip, a hazard's Safety TOR, each faked boundary's
  real-thing TOR, a static SPA's backup round-trip); derivation from the ConOps alone does not reach them.
- **Not an idea already decided against** — run the re-litigation check (L4) once per
  functional area before writing its requirements. With no Change Records (Step 1 item 7) its
  search can only come back empty: skip it.
- **At the outcome level** — exact only where the detail is the requirement (3A.2a). UI copy,
  control labels, and layout stay out of the TOR; so do click-by-click procedure, counts, order,
  or timings the title does not promise, and a second When/Then the title does not state.

One ConOps scenario step often yields **multiple requirements**:
- The positive/happy path
- The negative path (invalid input, unauthorized access, unavailable resource)
- Edge cases (boundary values, empty states, maximum limits)
- Error handling and user feedback (what the system communicates when things go wrong)
- Accessibility and usability expectations (where applicable)

When `screens_present = true`, Givens and Whens name screens exactly as the inventory does —
`the Orders List (S-01)` — never a paraphrase, so the wireframe, the ConOps step, and the TOR
agree on one name. Actions are named by what they do, not by their control's text (3A.2a). Each
data-bearing screen's empty and error states (from the inventory's `## States`) are explicit
negative-path requirements, one TOR each, asserting what the state tells the user and that it
offers the call-to-action or retry — the state's visible text stays in `ux/screens.md` — except
the reference screen(s), whose empty and error states are already the 3A.2.2 Screen states TORs.

### 3A.2a: Specify the Outcome, Not the Wording or the Procedure

A TOR is both the requirement and its acceptance test, so every detail written into it is fixed
until a Change Record replaces it — L3 counts a changed literal string as a meaning change. Ask
first of the whole requirement: would changing or dropping it change what the product does for
its user? When not, it is no requirement at all (3A.2, **About the product**). Then ask it of
each detail: put a detail in the TOR only when changing it would change what the product does for its user. Put the
rest in the design artifacts (`ux/screens.md`, wireframes) and the tests, where a
`/peak-workflow:quick-fix` can change it without a new ID.

| Exact in the TOR | Outcome in the TOR; the detail lives in `ux/screens.md`, the wireframe, and the tests |
|---|---|
| Business rules and their numbers — limits, thresholds, page sizes, retention | Visible copy — headings, empty- and error-state text, button and menu labels, tooltips, toasts |
| Safety limits and timings (`# Safety`) | Which control performs an action (button, menu item, link) and where it sits |
| Access rules — who may see or do what | Layout, field order, styling, icons |
| Machine-read interfaces — API paths and payload shape, status codes, exit codes, stdout a script parses, file formats | Human-read diagnostics — the wording of an error, hint, or log message (assert that it names the problem and the next action, not its words) |
| Measurable quality floors from `CLAUDE.md` — contrast ratios, viewport width, timing budgets | |
| Text an owner or regulation fixes — a legal notice, a mandated label; name the source in the tracing `rationale` | |
| Platform conventions `CLAUDE.md` declares — standard menu roles and placement (Help > About), accelerators, native dialogs | |
| Formats `CLAUDE.md`'s Tool Hygiene section declares — the version line, the log record format | |
| Screen names from the inventory, used as window title, H1, or navigation item (`Overview`) — as stable as the `S-NN` | Text taken from another product or document (a tagline, another tool's message) — assert that it is shown; the text lives in `ux/screens.md` |
| Display formats a person reads as a structure (`Epic / step`, a date or duration format) and the display label of a machine value (`Provisional` for `provisional`) | Human-read log lines — unless `CLAUDE.md`'s Tool Hygiene section declares the format, which makes it a declared format |
| Command names a person types (`/peak-workflow:status`, a CLI subcommand) | Grammar checks (`not "1 entries"`) — assert the outcome: "uses the singular for one" |
| | A marker the app derives for display (not a recorded value), and heading text other than the inventory's screen name |
| State plus one domain action — `When the user opens the Conversation (S-08) for that step and jumps to the end` | Procedure — keys, clicks, focus moves, or a control sequence (`moves focus with Tab and activates it with Enter`); the keyboard path is exact only when the title is about the keyboard |
| A count, order, or timing the title promises (`shows the last entry`, `within 2 s`) | Over-constrained assertions — a count, order, timing, or internal detail (which request was sent, how many parts) the title does not promise |
| One When/Then per scenario, unless the title promises the second | Bundled scenarios — a second When/Then, or a Then about behavior the title does not state; split it into its own TOR, or drop it |

How to write the outcome form:
- **Unquoted labels count too.** A title or step that names a control by its label without
  quotes ("with a Retry control") fixes the label just as a quote does: write "a control that
  retries the load".
- **Name the action, not the control.** `When the user creates a project`, `When the user starts
  to delete "Q3 Report"` — not `activates the "Create" button`. Screens are still named by
  `S-NN`: a screen is the user's place in the product and changes far less often than its copy.
- **Assert what the text means, not the text.** `Then the main content region should show an
  empty state saying the user has no projects` — not `should contain visible text "No projects
  yet"`. Assert on roles and structure where they carry the meaning (role `alertdialog`, focus on the
  cancel control, `aria-invalid`).
- **Test data is not copy.** A value the Given creates (`a project named "Q3 Report"`) may appear
  in the Then — the test controls it.
- **The tests carry the exact text.** `start-epic`'s plan asserts the exact copy from the
  screen's `ux/screens.md` row and States block and its wireframe, and finds controls by role and
  that exact name; `wrapup-epic` fails a test that paraphrases it. Changing that text later is a
  quick-fix: code, test, `ux/screens.md`, and wireframe together — no Change Record.
- **The action verb is domain vocabulary; the label may differ.** A TOR says "checks out the
  item" while the button reads "Borrow" — `ux/screens.md` maps each action to its control.
- **State plus one action.** A Given sets the state; the When is one domain action. A When that
  lists keys, clicks, focus moves, or a control sequence is a `procedure`: write the action
  ("jumps to the end"), and let the test choose the keys. Keep the keyboard path only when the
  title is about the keyboard ("The dialog shall be dismissable with Escape") — and then only
  the keys the title names; "reachable by keyboard" does not license "Tab then Enter".
- **Assert only what the title promises.** Every Then must follow from the title. A count, an
  order, a timing, or an internal detail (which requests were sent, how many parts) the title
  does not promise is `over-constrained`: drop it, or promote it to a title of its own if it
  matters.
- **One When/Then.** A scenario with a second When/Then, or a Then about a different behavior
  than the title states, is `bundled`; a size, count, order or internal detail of the promised
  behavior itself is `over-constrained`, not bundled. Split it into its own TOR (own title, own ID) or drop it.
- **A Then repeating another TOR's promise belongs to that TOR.** Do not restate it here.

Worked example — `TOR-10-IqaCBmf` ("The Conversation shall offer, on a long stream, a way to
jump to the end that shows the stream's last entry without the user loading the parts in
between"), one kind at a time:

| Kind | Bad | Good |
|---|---|---|
| `procedure` | `When the user opens the Conversation (S-08) for that step, chooses to show all entries, moves focus to the control that jumps to the end with Tab and activates it with Enter` | `When the user opens the Conversation (S-08) for that step and jumps to the end` |
| `over-constrained` | `Then the parts of the stream between the first part and the last should not have been sent, and no single response should carry the whole stream` — the title promises "without loading the parts in between", but not the response size, which is `TOR-10-QgkAPGs`'s promise | `Then the stream's last entry should be shown in view, and the parts in between should not have been loaded` |
| `bundled` | a second `When the user opens the Conversation (S-08) for "CSV import / build-1" … whose whole stream fits in one part` / `Then no control that jumps to the end should be offered` — a different promise under a title that states only the long-stream case | split into its own TOR: `The Conversation shall offer no way to jump to the end when the whole stream fits in one part` (or drop it) |


### 3A.3: TOR ID Generation

For each requirement, generate a TOR ID using:

```bash
LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 7
```

Format: `TOR-{NN}-{XXXXXXX}` where `{NN}` is the feature number and `{XXXXXXX}` is the
7-character random alphanumeric suffix.

**Validation rules:**
- If the 7-char string contains only digits, regenerate.
- Ensure uniqueness across all IDs generated in this run AND all existing TOR IDs collected
  in Step 1 item 4. Regenerate on collision.

Example valid IDs: `TOR-01-Afs657G`, `TOR-02-Xyz5678`, `TOR-01-Bcd2345`
