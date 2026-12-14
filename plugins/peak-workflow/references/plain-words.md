# Plain Words in Output

The owner reads every question, summary, report, plan, review list and hand-off these skills
print. The words below belong to this plugin, not to the owner. `capture-requirements`, `doctor`,
`quick-fix` and `wrapup-epic` all follow this one rule, and so does every sub-agent whose text
reaches the owner.

**What counts as output:** chat text, every `AskUserQuestion` question and option, the doctor
report, the cleanup plan, a review list, commit bodies a person will read, and inside all of them
**table column headings, verdict words and hand-off names** ("Tighten partly testing tests").
Commands and entries inside fenced blocks count too, but a fence cannot carry a definition: define
the terms a fenced block uses in the prose above it or in the file's "Words used" section.

## The rule

1. **Say what changes, in which file, and what it costs** — `reword TOR-11-CJUNH2x in
   docs/requirements/11-projects.feature.md so it no longer names the button; same ID, no test
   changes` — never a term alone ("lift when touched"). Every `AskUserQuestion` option's
   description says what that answer does to which files, and when. A deferral says what is left
   and where it is written.
2. **Cost** means, for each answer or step: the files and tests it changes (counts), whether it
   writes a Change Record, whether a re-check or a fresh session follows, and what is lost (a
   test, a check, a requirement). Give counts you have from the audit or the plan; when you have
   none, say what the cost depends on instead of guessing a figure.
3. **Say what does not happen** when a word could be misread — and exactly what does: "reword
   them — no requirement is deleted; repeated clauses are removed from its text; no test's checks
   change; only a split part's tests change the ID they name" (never the shorter "no test is
   edited"); "retire — the requirement is withdrawn; its tests are
   removed by a later quick-fix". Never write a sentence that sounds like the opposite of what
   happens, nor one that a later line contradicts ("nothing is deleted", then clauses removed).
4. **No skill internals.** Never name a skill's section number or file (3A.2a, L3, "Step 3b",
   "start-epic PLAN_TEMPLATE.md") in owner-facing text: say the rule itself in a clause. Never
   write an example ID in the real ID's shape (`TOR-` + two digits + seven letters or digits) —
   the health check reads it as a citation; write `TOR-NN-…` instead.
5. **Define every plugin term the first time an output uses it** — every term, listed below or
   not — in a short clause. A term is one a reader new to peak-workflow would not know; the
   project's own names (screens, files, what `CLAUDE.md` defines) and quoted test titles stay as
   they are, unexplained. A plan's ticked steps are never rewritten.
   - A **plan** or **review list** has a "Words used" section whenever it uses any plugin term (it
     is required then, never optional), with one line per term it uses.
   - The **doctor report** either defines each term where it first appears or opens with a link
     to its plan's "Words used" section and uses only the terms defined there.
   - A **decision** may be read on its own (copied into an issue, read on a phone): it defines the
     terms it uses inline, even when "Words used" defines them too. In a plan its title is plain
     text, never bold: only steps are bold-numbered. Each answer names the behavior it leads to;
     when both answers keep the same behavior, the decision says so ("Both answers keep the same
     behavior; this only decides …") instead of inventing a question about the product.
   - A **table** whose cells hold verdict words carries a one-line key under it, or every word in
     it is in "Words used".

**A prompt for the owner to copy** is a bare ```` ```text ```` fenced block holding only the
prompt, with one plain label line above it ("To continue in a new session:") — never separator
or marker lines (`>>>>> START OF PROMPT`) around it.

## Terms

Requirements and their records:
- *requirement* (TOR) — one "shall" statement in `docs/requirements/<NN>-<name>.feature.md`,
  with an ID (`TOR-NN-…`) that the tests name.
- *operator-observed* — a requirement no automated test can see (a relay clicking, a real
  sign-in); a person checks it with its checklist.
- *pending* / *disputed* — a requirement recorded as known to be wrong but not yet changed (a
  `pending` Change Record says so); it is settled by rewording it, superseding it, or upholding
  it as written.
- *Given / When / Then* — the three parts of a requirement's check: the starting situation, the
  action, and the outcome; *the Then* is the outcome a test must check.
- *screen inventory* — `ux/screens.md`, the list of the product's screens and what each shows;
  exact on-screen words live there, not in requirements.
- *Change Record* — a small file in `docs/requirements/changes/` saying what changed in a
  requirement, why, and who approved it.
- *reword* — change a requirement's text and keep its ID; the tests that name it must pass
  unchanged. *narrowing reword* — a reword that only removes detail or changes how it is reached.
- *supersede* — replace a requirement with a new one under a new ID; every test and document
  naming the old ID moves to the new one, and the requirement is checked again.
- *retire* — withdraw a requirement for good; its tests (and code) are removed afterwards.
- *record as pending* — note that a requirement is known to be wrong without changing it yet.
- *outcome form* / *lift* / *copy lift* — write a requirement as what the user gets ("says the
  user has no projects"), not the exact words, keys or layout ("shows 'No projects yet'"); to
  *lift* one is to rewrite it that way, and a *copy lift* does it for every requirement quoting
  changed screen text — the exact words stay in the screen inventory and the tests.
- *bundled* — makes a second promise beyond its title; *procedure* — spells out keys, clicks or
  focus moves; *over-constrained* — fixes a count, order, timing or internal detail its title
  does not promise.
- *reverify* — an independent re-check, in a fresh session, that the code and its tests meet the
  requirement.

Tests and doctor's verdicts:
- *system level* — a test that drives the running app as a person or another program does;
  *below level* — one that calls the code's parts directly (a unit or component test); a *level
  ruling* — the audit's reading of which of the two a kind of test is.
- *cite* — name a requirement's ID in a comment above a test; *recite* — change which ID a test
  names; *move* — move a test file to the directory its level belongs in; *expect* — write the
  value a test checks into the test, instead of importing it from the product.
- *cover* — the kept tests that check all of a requirement's Then; *in part* — a test that checks
  only some of it.
- *convert* — write the system-level test, then delete the below-level ones; *tighten* — add the
  missing checks to a test that covers a requirement only in part; a file a step *empties* —
  every test in it was deleted, so the file goes too.
- *coverage guard* — the check before any deletion that each requirement keeps at least one test
  covering it (one test per branch counts, when its outcome differs per platform, window or
  table); *clear the citations* — remove a retired requirement's ID from the tests that name it.
- *independent check* — a separate agent that did not write the work reads it against the rule;
  *second wave* — the audit's second pass, comparing the tests of each requirement that has
  several, to find repeats.
- *orphan* — a test that names no live requirement; *duplicate case* — two tests of one
  requirement checking the same case; *same-level* — one requirement checked the same way by two
  kinds of system-level test (an end-to-end and an API test both asserting what the user gets);
  *overlap* — one requirement's test already checks all of another requirement.
- *helper check* — a test of a test helper rather than of the product; *convention check* — a
  test of a project rule (file layout, lint) rather than of the product.
- *checklist* — a `tests/manual/<TOR>.md` list a person works through; *HIL* — hardware in the
  loop: a test that drives the real board.
- *batch* — the items one plan step takes in one session.
- *fresh context* — a new session, or a new agent that has seen nothing of the work before it;
  *step agent* — the agent `continue --all` starts for one step; *coordinating session* — the
  session that starts the step agents, checks each one's result, and never does a step's work.
- *delegated* — a step agent answers the skills' questions for you, by the plan's standard, and
  lists each choice under "Choices made for you" with how to reverse it; *parked* — a question
  only you can answer (a push, a checklist you perform, the board) waits, unanswered, until the
  run asks you at its end.
- *CI* — the checks that run on every push; *open question* / *borderline* — a detail the audit
  could not judge alone, so the owner decides.
