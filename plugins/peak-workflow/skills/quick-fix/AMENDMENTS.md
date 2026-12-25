# quick-fix — the amendment path: Step 1 item 6, Step 4 items 2a, 2b and 5a

Read when Step 1 item 6 applies (the request ends `— amends <TOR-ID>… (owner-approved)`, item 5 found a copy lift, or a requirement in play is itself wrong), and when Step 4 item 5's health check offers or takes Amend; add's adopt form and capture-requirements Step 3E read item 2b's brief. Sections it cites by number are in files beside it: Step 1 items 1–5 (item 3's plan step, **Clearing retired citations** and test-batch recognition included), Steps 2–3, Step 4's items other than 2a, 2b and 5a, and Steps 5–6 in `SKILL.md`; Step 1 item 3's test-batch **Entries**, Step 1 item 5c and Test-Batch Mode in `TEST_BATCHES.md`; Step 1 item 6 and Step 4 items 2a, 2b and 5a in `AMENDMENTS.md`.

Contents: Step 1 item 6: Amendment path · Step 4 item 2a: Amend the requirement · Step 4 item 2b: Reverify the successor · Step 4 item 5a: Reword

---

## Step 1 item 6: Amendment path

6. **Amendment path?** It applies when the request (`SKILL.md`, **the request above**) ends with `— amends <TOR-ID>[, <TOR-ID>…]
   (owner-approved)` (from `/peak-workflow:triage` or `/peak-workflow:doctor`), when item 5 found a
   copy lift, or when reading the code shows that a requirement in play is itself wrong, not the
   code. Settle it here, before the branch. Apply the rules below to **each** requirement; in a
   copy lift, if any one of them stops, the whole fix stops with that requirement's line — the
   new copy would break a requirement this path cannot change:
   - **Safety** (`safety: true`) — never amended here: stop with
     `/peak-workflow:capture-requirements <TOR>` (a `docs/` branch).
   - **Owning epic** (`states` row `epic`): **Complete**, or none → continue. **Not Started, In
     Progress, or Paused** → stop: `That epic builds it — amend the requirement first with
     /peak-workflow:capture-requirements <TOR> <description>.` **Implemented** → stop: `Epic <id>
     is waiting for wrapup — run /peak-workflow:wrapup-epic <id>; its Step 1.4b can amend the
     requirement there.`
   - **Edited before it was settled** — its `states` row has `historical_records`, or `check` has an
     **A** finding for it (in Step 1 item 5's run; at Step 4 item 5, an A finding this branch
     introduced is the edit being settled, not this rule) → stop: `<TOR> changed after it was verified (<CR-IDs>) — decide whether
     its meaning changed first with /peak-workflow:capture-requirements <TOR>.`
   - **Owning epic's sidecar is malformed** — a `check --json` finding C whose `path` is that
     epic's sidecar (`docs/implementation-plan/status/epic-<epic>.md`) → stop and print its
     message: `tor-lifecycle mark` refuses that sidecar, so the fix could not record its
     requirement change. The user corrects the line on a `docs/` branch, merges it, and re-runs.
   - **Size** — the requirement change plus the code fix must be about two hours or less; if
     not, stop and recommend `/peak-workflow:triage <request>`. A copy lift also needs at most
     15 requirements (more → split by screen, then feature file, one quick-fix per batch). A
     `/peak-workflow:doctor` batch of at most 15 is already sized — the two-hour rule does not
     stop it, even one marked "expect a long session". When the
     lift fits but the lift and the copy change together do not (the copy reaches many files
     across packages), stop here — before any branch — and print, in order, for a fresh session
     each: `/peak-workflow:quick-fix Lift <old text> requirements to the outcome form — amends
     <every quoting TOR> (owner-approved)` (one per batch of at most 15), then
     `/peak-workflow:quick-fix <original request>`. Once the lift has merged, the copy change
     changes no requirement and needs no reverify — a mechanical rename, sized on its own by item
     4a.

   These are the **eligibility rules**; Step 4 item 5's health check (`SKILL.md`) reuses them.
   - Ask with `AskUserQuestion` — always, even after a triage hand-off: this answer is the owner
     approval the record cites (`approved_by` is `git config user.name` — the person answering):
     - Question: `"<TOR> — <title> looks wrong: <why, one line>. Proposed: <new wording, one line, in the outcome form>. Amend it with this fix?"`
     - Options: `["Amend <TOR> (owner approval)", "Fix the code only — the requirement stands", "Stop"]`
     - A copy lift (item 5, or a `/peak-workflow:doctor` batch — args starting `Lift … to the
       outcome form`) asks once for all: print each `<TOR> — <title>: <quoted text> → <outcome
       wording>` above the question `"<N> requirements quote <old text>. Reword them to say what
       the screen tells the user instead of quoting its words, with this fix?"` (singular wording for one) (a doctor batch: `"<N> requirements quote UI wording (<the texts
       and screens the args name>). Reword them to say what the screen tells the user instead?"`) with `["Lift all <N> (owner approval)", "Stop"]` (`Lift it (owner approval)` for one), the first option described as `rewrites <N> requirements in <feature files>; <same IDs, no test changes | new IDs, <n> tests renamed and <e> epics re-checked>` (a mixed lift gives both, `<r> keep their IDs; <s> new IDs, …`), filled from the decision test below, run before asking — "Fix the code
       only" would leave them quoting text the product no longer shows.

     On **Lift all** or **Amend**, run the decision test (a copy lift ran it before asking: use that result) as `capture-requirements` states it once
     (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`, "Lifecycle Rules", L3) on each
     current block vs its proposed one: **reword-eligible** → the amendment is a **reword**;
     **narrowing-eligible** (L3 step 4: it only removes detail or changes how it is reached — a quoted text
     replaced by what it means is the usual copy lift) → a **narrowing reword**, same ID, used in
     place of a supersede: no successor, no test retargeted, no reverify (item 5a); **meaning
     change** → a **supersede**. A copy lift may mix them: one `reword` record for the narrowing
     ones and one `supersede` record for the rest. For a supersede, generate the
     successor ID now, in the same feature number — generate the 7-character suffix with `LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 7` and regenerate it while it is all digits or `git grep --untracked -q <suffix>` finds it anywhere (feature files and `docs/requirements/changes/` included) — so the plan's tests cite it from the
     start.
     Every successor (and every reworded block) is written in the **outcome form** (`capture-requirements`
     Step 3A.2a, `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md`): the state plus **one domain action**, a Then that asserts **only what the title
     promises** — no key, click or focus-move procedure unless the title is about it, no count, order,
     timing or internal detail the title does not promise, and one When/Then. When the block
     also holds a `procedure`, `over-constrained` or `bundled` detail, this path never lifts it:
     stop with `/peak-workflow:capture-requirements <TOR>` (capture-requirements' "A requirement that
     quotes UI copy" rule, end of L5 in `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`). A title that itself promises several behaviors, with one When/Then for
     each, is **not** bundled (3A.2a): lift its copy and keep every pair; splitting it is a
     capture-requirements matter. A plan step's entries give each requirement's proposed outcome
     wording: propose exactly that.
     Carry the result into the plan (Step 4 items 2a and 5a).

## Step 4 item 2a: Amend the requirement

2a. **Amend the requirement** (amendment path only — omit otherwise). Written as
   `capture-requirements` states it once (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`, "Lifecycle Rules" L4 and L5;
   `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/CHANGE_RECORD_TEMPLATE.md`; the record's `CR-`
   suffix is generated like the successor's),
   with `approved_via = "quick-fix"`, `approved_by` = `git config user.name`, and `refs` naming the
   issue (if any) and `"epic <owning epic>"`. Check the record with `tor-lifecycle validate <record>`
   until it prints `ok`.
   - **Reword** (same ID): nothing here — the reword is item 5a, after the code commit, because
     its evidence must be the tree the citing tests ran against.
   - **Supersede** (new ID): write the record's header, then per requirement the successor's block to a scratch file and run `tor-lifecycle supersede <old> <block file> --record <record> --rev <base-branch> --retarget` — it does what follows in one call (`--dry-run` first to see it), and prints any `CLAUDE.md` line still naming the old ID as a hand edit. What it writes: the successor's block — in the outcome form (Step 1 item 6; `capture-requirements` 3A.2a) — in place of the old one (L5 choice 3),
     the `supersede` record (a copy lift writes **one** record with one `[[changes]]` entry per
     lifted requirement, each with its own successor; old `text` and `fingerprint` from
     `tor-lifecycle text <TOR> --rev <base-branch> --json`), and the tracing swap — delete the old
     entry (its sources go into `traced_to`) and add the successor's with the same `traces_to` and
     `"rationale": "Supersedes <old TOR> (<CR-ID>): <reason>"`, in the old entry's place; its
     paraphrases are the old one's, so rewrite each that no longer fits the new block (the helper
     counts them). The fix's tests cite the
     successor; retarget any test still citing the old ID, and every other citation outside
     `docs/requirements/` (`tor-lifecycle sweep <old ID>`: `tests/manual/` checklists,
     `docs/architecture.md`, `docs/design-notes.md`) — renaming a checklist file named by the ID
     with `git mv`. With no owning epic, the successor stays
     unassigned: Step 4 item 7 prints `/peak-workflow:add` for it. The successor's `rationale`
     keeps the old entry's rationale first when it still holds.
   - **Disputed** (the requirement has an open `pending` record): ask capture-requirements 3C step
     3's settle question (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/AMEND_MODE.md`). Yes → `refs` also lists the pending record's ID. No → also write the
     renewed `pending` record on the requirement that now carries the dispute, as 3C step 3 says.
   - **Vision and ConOps** (reword or supersede): if a vision or ConOps line states the detail
     this change replaced, rewrite it to the current state on this branch — no record — and list
     it in the commit body.

## Step 4 item 2b: Reverify the successor

2b. **Reverify the successor** (supersede with an owning epic only; a copy lift runs one
   sub-agent per owning epic, given all of that epic's successors). Verification stays
   independent: launch a fresh `general-purpose` sub-agent with the `Agent` tool (never a fork —
   it must not see this session). Give it only the successor's Scenario block
   (`tor-lifecycle text <successor>`), the repository root, the Test directories line and the test
   command wherever `CLAUDE.md` lists them, and this brief: *"Independently verify this
   requirement against the code in the working tree at <repo root>. Find its tests by grepping the
   test directories for the ID; run them; read the implementation. A test that passes without
   exercising the Given/When/Then is a FAIL. A Then about what UI text says passes only if the
   test asserts the exact copy in docs/product-vision-planning/ux/screens.md or the screen's
   wireframe — for an assertion this fix added or changed (the working tree against
   <base-branch> — `git diff <base-branch>`, nothing is committed yet — by diff hunk; a hunk that only swaps TOR IDs does not count); an older assertion of a fragment
   passes with a note. Do not modify any file. Reply PASS, FAIL, or CANNOT
   VERIFY with test file:line, implementation file:line, and one sentence of reasoning."* Then
   record the result and append the successor to the owning Complete epic in **one** call — the
   only change ever made to a Complete epic's `requirements:` (the old ID stays, now superseded),
   and never without a `verified:` or `unverified:` line beside it:
   - **Operator-observed successor** (its block carries `# Verification: operator-observed`): its
     check is a checklist in `tests/manual/` (or `tests/hil/`), not an automated test — give the
     sub-agent those directories too, and ask the owner to perform the checklist now, as
     `wrapup-epic` Step 1.2 item 7 does (`${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/VERIFY_REQUIREMENTS.md`). A match is a PASS with the annotation
     `operator-observed: <their words>`, carried on its `Reverified:` commit body line. When nobody
     can look now, `--fail <successor> "NOT OBSERVED — <what a person must still do>"`: it shows
     under Left for Later in `status`, not as a failure to fix.
   - **PASS** → `tor-lifecycle mark <epic> --append <successor> --pass <successor>`. A copy lift
     runs **one** `mark` per epic: every successor after `--append`, the passing ones after
     `--pass`, and one `--fail <successor> "<reason>"` (NOT OBSERVED or otherwise) for each of the
     rest.
   - **FAIL / CANNOT VERIFY** → ask: `"<successor> did not verify: <reason>. How to proceed?"`
     with `["Fix it and verify again", "Ship it marked unverified", "Stop"]`. **Ship it marked
     unverified** runs `tor-lifecycle mark <epic> --append <successor> --fail <successor> "<reason>"` (it then reads
     Verification failed) and Step 4 item 7 prints its reverify command. Never leave a successor
     with neither line — it would read as verified.

## Step 4 item 5a: Reword

5a. **Reword <TOR>** (reword amendments only — omit otherwise). With no uncommitted change outside
   `docs/`, run the citing tests (`git grep -l -w <TOR> -- <Test directories>`; a test that cites by a `// Cites` comment above it runs with its whole file, not a name filter). All pass → edit the block
   in place (after a health-check Amend, to the block Step 4 item 5 saved), write the `reword` record per item 2a (`from` = the old fingerprint, `to` =
   `tor-lifecycle fingerprint` of the new block, `[evidence]` `commit` = `git rev-parse --short
   HEAD`, `result = "pass"`, `tests` = the citing files, and an `equivalence` sentence — why no
   plausible implementation passes one version and fails the other; for a **narrowing** reword,
   also `removed` and `text` in each `[[changes]]` entry and an `equivalence` saying why the
   unchanged tests check a superset — L5 choice 2), validate it, run item 5's health check,
   and commit `docs: reword <TOR> (<CR-ID>)` with the body line `Amends: <TOR> reworded
   (<CR-ID>)`. Any failure, or no citing tests → it is not a reword: ask
   `"<TOR> cannot be reworded: <reason>. How to proceed?"` with `["Supersede it", "Stop"]` —
   Supersede runs items 2a–2b as a supersede, then item 5 again. On a reword, item 5's subject
   names only the code change; with no code change, skip item 5's commit (5a's evidence commit is
   HEAD) and put the `Closes #<N>` trailer on this commit instead. A copy lift's narrowing
   rewords (or two rewords in one fix, one of them from a health-check Amend) share one record and one commit, `docs: reword <N> requirements to the outcome form,
   keeping their IDs (<CR-ID>)`, with one `Amends: <TOR> reworded (<CR-ID>)` line each.
