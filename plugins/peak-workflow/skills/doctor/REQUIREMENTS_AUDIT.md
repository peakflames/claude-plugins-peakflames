# doctor — the requirements part: Step 2's Requirements, Step 3, Step 4's Requirements batches

Read when the run audits requirements (blank arguments, or `requirements` first); give its path to each requirements worker. A `tests` run's Step 3b reads only Step 3's route table here, and the last paragraph of Step 4's Requirements batches (where a retire step goes). Sections it cites by number are in files beside it: the Format Guard, Step 1, Step 2's worker launch, Step 4's batch size and answers, Step 5 and Step 6 in `SKILL.md`; Continue Mode and `continue --all` in `CONTINUE_MODE.md`; Step 2's Requirements, Step 3 and Step 4's Requirements batches in `REQUIREMENTS_AUDIT.md`; Step 2's Tests, Step 3b and Step 4's Tests batches in `TESTS_AUDIT.md`. "The template" is `${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md`; "the block" is the **Requirements-based tests** block of `${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`; 3A.2 and 3A.2a are in `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md`; `tor-lifecycle` is the helper as the Format Guard calls it.

---

## Step 2: Requirements

For each live `Scenario:` block, find every **candidate**:
- a quoted string (`"…"` or `'…'`) in the title or any step;
- a control named by its label without quotes (`with a Retry control`, `activates Close`) —
  match against the control texts in `screens.md`'s primary actions **and** its States blocks;
- a layout or styling detail (position, order of fields, colour, icon) in a Then;
- a Given/When that scripts keys, clicks, focus moves or control sequences, or more than one
  domain action (`procedure`);
- a Then asserting a count, order, timing or internal detail the title does not promise
  (`over-constrained`);
- a second When/Then, or a Then about behavior the title does not state (`bundled`) — and
  whether that second promise repeats another live TOR (name it);
- a subject that is not the product (capture-requirements 3A.2, **About the product**, `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md`): the test
  suite, test doubles or fixtures, lint or build output, the CI and release pipeline, the
  repository, the developer workflow (`not about the product`; what the installed package does
  stays about the product) — a kind of its own, reported apart from wording.

Classify each candidate against 3A.2a:

| Class | Meaning | Examples |
|---|---|---|
| **Exact** | 3A.2a's left column — note which row. The keyboard path counts as Exact when the title is about the keyboard | JSON key, test data the Given creates, machine enum, path, business-rule number, declared log format (a Then quoting a log level such as `warn` counts only when `CLAUDE.md`'s Tool Hygiene section declares the levels; otherwise it is `diagnostic`), screen name from the inventory, platform convention, the keys of a shortcut the title names |
| **Over-specified** | 3A.2a's right column — note the kind: `copy`, `label`, `layout`, `diagnostic`, `procedure`, `over-constrained`, or `bundled` | an empty-state sentence, a `"Retry"` control, a tooltip, an error message's words, `presses Tab three times`, `exactly 3 rows in order`, a second When/Then |
| **Borderline** | 3A.2a does not settle it | text a regulation might fix but no source says so |

A scenario is **over-specified** when it has at least one Over-specified candidate. Keep one row
per over-specified scenario: `TOR | feature file | S-NN (if any) | candidates (quoted, with kind)
| proposed outcome wording (one line, per 3A.2a)`. A `bundled` scenario's row also names the
second behavior and whether it is a TOR of its own or should be dropped.

## Step 3: Route and Price — Requirements

Route each over-specified requirement by the `states` row (first match):

| Situation | Route |
|---|---|
| Kind `not about the product` | Its own step, whatever the owner: retire them together — `/peak-workflow:capture-requirements <TOR> <TOR> … retire — not about the product: <reason>` (one record per `removal` value, chosen by capture-requirements L5 choice 4 — usually `"tests"`:
the tooling stays), in a fresh context — then a quick-fix step, `Clear the citations of <TORs> retired by that record`. The rule each states moves to `CLAUDE.md` (a hand edit). Never listed as wording to fix |
| Under `# Safety` | Never batched. `/peak-workflow:capture-requirements <TOR> <lift to the outcome form>` on a `docs/` branch |
| Disputed, Changed since verified, Edited without a record (a `check` finding A), or its `states` row has `historical_records` | Settle first: `/peak-workflow:capture-requirements <TOR>` |
| Owning epic's sidecar has a `check` finding C | Correct the sidecar line on a `docs/` branch first |
| Owning epic Not Started, In Progress, or Paused | `/peak-workflow:capture-requirements <TOR> <lift to the outcome form>` — that epic builds it; cheapest before it is built |
| Owning epic Implemented | After `/peak-workflow:wrapup-epic <id>` completes it |
| Not merged (`tor-lifecycle text <TOR> --rev <base>` exits 1 — created on an unmerged branch; `<base>` is the first of `develop`, `main`, `master` that exists, and this row is skipped when that is the current branch) | Edit in place on that branch — no record (capture-requirements L1) |
| No test or checklist names it (`git grep -l -w <TOR> -- <test dirs>` finds none; a `tests/manual` checklist counts — the owner performs it at the batch's Apply) | `/peak-workflow:capture-requirements <TOR>` — without tests no reword can be proven, so its lift is a supersede |
| Owning epic Complete, or no owner | **Batchable** — the **reword batch** (`capture-requirements` Step 3D), every kind together: `copy`, `label`, `layout`, `diagnostic`, `procedure`, `over-constrained` and `bundled` |

**What a batchable fix costs.** A lift that only removes detail or changes how it is reached — and
widens no set of things the requirement covers (every table, not three) — is a *narrowing
reword* (capture-requirements L3 step 4): same ID, no test's checks change, no reverify — one review
list for the owner, one `docs/` branch, one run of the tests that name them. Only a bundled
block whose second promise is behavior of its own costs more: a new requirement for that part,
the tests of that part cited to it, and one check of it per owning epic. Price each batchable
requirement: its kinds, its owning epic, the test files that name it (`git grep -l -w <TOR> --
<test dirs>`), and for a `bundled` one whether its second promise repeats another TOR (removed)
or is its own (a split). Flag an operator-observed requirement (`# Verification:
operator-observed`) `needs an observation`: its checklist is the test that must still pass.

A title that itself promises several behaviors, with one When/Then pair for each, is not
`bundled` (3A.2a: the title promises the second); the reword keeps every pair, and splitting it
is a `/peak-workflow:capture-requirements <TOR>` matter for the owner.

## Step 4: Requirements batches

The batchable requirements form **reword batches** of at most the batch size's requirements,
grouped by feature file in file order (a feature file is split only when it alone exceeds the
size). Each batch is three plan steps, after every tests step (a reword changes no test, so the
order is only for the owner's attention):

1. **Draft** — `/peak-workflow:capture-requirements Reword over-specified requirements — draft
   (plan <plan path>, step <id>)`, fresh context; its entries are one line per requirement:
   `<TOR> — <kinds>: <candidates, quoted> → <proposed outcome wording>[; second promise repeats
   <TOR> | is its own]`. It writes the review list (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/REWORD_REVIEW_TEMPLATE.md`) and changes no
   requirement.
2. **Review** — a step with no command: the owner reads the list, answers its decisions and
   marks each entry; `/peak-workflow:doctor continue` asks whether it is done.
3. **Apply** — `/peak-workflow:capture-requirements Reword over-specified requirements — apply
   (plan <plan path>, step <id>)`, fresh context: one `docs/` branch, one record, one run of the
   tests that name them.

The `not about the product` retire and its quick-fix clearing step come first among the
requirements steps (a requirement retired needs no rewording).
