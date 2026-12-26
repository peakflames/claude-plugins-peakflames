# capture-requirements — Step 3D: Reword Batch

Step 2 sends Reword Batch mode here. Read `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`, `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md` and
`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/TRACING_STEPS.md` at the steps that cite L1–L5, 3A.2a / 3A.3 and 3B.4.

Contents: Step 3D: Reword Batch — Many Over-Specified Requirements, One Review · Draft · Apply

---

## Step 3D: Reword Batch — Many Over-Specified Requirements, One Review

For a set of merged requirements that say more than they need to (a doctor plan, or a list the
owner gives), so the owner reviews every new wording in one list and one branch applies them —
not one session per requirement. Two phases; each is a doctor plan step of its own (draft, the
owner's review, apply), each in a fresh context (a new session, or a new agent).

The request: `reword-batch <TOR> <TOR> …` or a doctor plan step `Reword over-specified
requirements — draft (plan <path>, step <id>)` (its entries list the requirements and their
kinds) starts the **Draft**; `reword-batch <review file>` or `… — apply (plan <path>, step <id>)`
starts the **Apply**. A plan step follows the Plan-step protocol of
`${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md`.

**Delegated step** (the brief says `Delegated step`; that protocol's Delegated mode): this skill's
own agents — the Draft's independent check (item 4), a Split's verifier (Apply item 6) and the
tracing sub-agent — are each asked for with `NEEDS AGENT`, never done inline, each brief opening
with the protocol's trusted-agent paragraph. Judgment calls, each
recorded under the plan's "Choices made for you": a branch that already exists for this step →
continue on it; L4's "Reintroduce it anyway?" → Drop, the earlier decision stands. Owner only — park: a checklist at the Apply (item 3),
a Disputed requirement's decision, a correction nobody approved, and any `gh issue create`.

**Ship mode.** A plan step ships as the plan's answers say. A direct request (no plan) asks once
per phase, just before that phase's commit (never before a stop could end it), via
`AskUserQuestion`: `"Where should the <list | reworded requirements>
go once committed?"` — `["Solo — merge into <base> now", "Team — push the branch and open a pull
request", "Leave it on the branch"]`.

### Draft

1. **Who belongs.** Run `tor-lifecycle states --json` and `tor-lifecycle check --base <base>
   --json`. Only
   `check` findings about this batch's requirements matter here; `check` exiting 1 for others (a
   retired ID named in an old document, a Disputed requirement outside the batch) does not stop
   the Draft — note them in the list's Notes. Leave out, each with its route for the list's "Not
   in this list" line:
   - a `# Safety` requirement;
   - one that is Disputed, Changed since verified, Edited without a record or has
     `historical_records` (`/peak-workflow:capture-requirements <TOR>` first);
   - one whose owning epic is Implemented (after `/peak-workflow:wrapup-epic <id>`);
   - one no test names at all — not even a `tests/manual` checklist: no reword can be proven (a
     supersede, `/peak-workflow:capture-requirements <TOR>`). One named only by its checklist (an
     operator-observed requirement) stays in; its entry says `needs an observation`: the owner
     performs the checklist once at the Apply (item 3);
   - one already in an **open review list** — a `rewording-review-*.md` under
     `docs/doctor/doctor-cleanup/` or `docs/requirements/` that is not closed (`apply or close
     <that list> first`). A list is closed when it has an `Applied in …` or a `Closed unapplied —
     <why>` line at its top, or when a doctor plan header says `Closes <that list>, not applied`
     (a newer plan replaced the one it belonged to). The owner closes a list asked for directly by
     adding the `Closed unapplied` line. When only some are, leave those out and draft the
     rest; when every requirement asked for is in an open list (one or several), stop and name
     those lists instead of drafting another (Step 1's cleanup removes the empty branch).
2. **Draft each entry** — with more than about 20 requirements, one `general-purpose` sub-agent
   per feature file (or group), launched together, told to change nothing, given the paths of
   `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md` (3A.2a), `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md` (L3) and
   `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/REWORD_REVIEW_TEMPLATE.md`. Per requirement: the proposed block in the outcome form, same ID;
   every clause removed or generalised; L3 step 4's narrowing verdict under the project's
   `generalised_when` setting; for a `bundled` one, whether the second promise repeats another
   live TOR, is worth dropping, or is behavior of its own. **Repeats** is judged on the other
   requirement's Given/When/Then (`tor-lifecycle text <TOR>`), never its title: its scenario must
   check the same thing on the same screen and in the same case. When it checks it elsewhere (on
   another screen, for another case), it does not repeat it — keep the clause or move it to a
   new requirement, and say why in the entry. Otherwise it is behavior of its own (a new requirement block with
   a placeholder ID `TOR-NN-NEWk`, and the tests of that part); the tests naming it
   (L3 step 3's citing tests) and whether each still checks every clause of the new block. The
   Draft runs no test, so its narrowing verdict is **provisional** — the Apply confirms it when
   those tests pass unchanged. A new requirement (a second promise of its own) gets its L4
   re-litigation check here, before the owner sees it; its entry records the result.
3. **Decisions.** Collect, for the list's Decisions section, every question only the owner can
   answer: each second promise that could be a requirement of its own, each entry the drafts did
   not settle, and — when any entry generalises a When and `docs/.peak-workflow.toml` does not set
   `generalised_when` yet — that setting, as the template's decision 1 (each such entry then also
   carries its "keeping the procedure" block).
4. **Independent check.** Start a fresh sub-agent with the Agent tool (`general-purpose`, never a
   fork) — the session that drafted the entries never checks them itself. Give it the list, `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`
   (L3 step 4) and the requirements' current text; for every entry it:
   - says where a "narrowing: yes" adds, tightens or generalises anything, or widens the set of things a
   clause covers (L3 step 4's test, old set against new), naming each
     generalised When;
   - confirms every phrase missing from Proposed is listed under Removed;
   - reads each "repeats <TOR>" claim against that requirement's Given/When/Then (item 2), not
     its title;
   - confirms each citing test still checks every clause of Proposed.

   Correct the entries; record what it found in the list's Notes. A delegated step asks for this
   agent with `NEEDS AGENT` (the coordinator starts it). Otherwise, if no sub-agent can be started
   (a Draft run as a sub-agent cannot start one), write `Independent check: not run — <why>` in
   the Notes and say so in item 5's hand-off: the Apply runs it first.
5. **Write the list** from `REWORD_REVIEW_TEMPLATE.md` on the Draft's branch (Step 0), commit it
   alone (`docs(requirements): rewording review list <stamp> — <N> requirements`), and ship it
   (ship mode above; Solo merges it into the base) — the owner reviews it there. A plan step
   ticks its box in that commit. Then print where the list is, how to review it, and that the
   Apply step runs once it is reviewed. Write nothing else.

### Apply

1. **Read the reviewed list.** When its Notes say `Independent check: not run`, run Draft item 4
   now, on the list as reviewed, and leave out any entry it finds is not narrowing. Every
   Decision must be answered: an unanswered one leaves its entries out, listed. Per entry, the
   first that applies:
   - *skip* ticked → left out.
   - *change: …* written → the owner's wording, run through L3 step 4 again (no longer narrowing →
     left out with `/peak-workflow:capture-requirements <TOR> <their wording>`).
   - Decision 1 answered B and the entry generalises a When → *keep the procedure* ticked takes
     its "keeping the procedure" block; *supersede* ticked, or neither, is left out of this batch
     with `/peak-workflow:capture-requirements <TOR>` (its own run, in a fresh session). Set
     `generalised_when = "supersede"` in `docs/.peak-workflow.toml` in this branch's commit.
   - Otherwise (*approve*, or nothing ticked) → the proposed block.

   A block identical to the requirement's current text (a "keeping the procedure" block that
   changes nothing else, say) is `no change — skipped` (L3 step 1).
   Re-read each requirement's current text: one that changed since the list was drafted is left
   out (draft it again).
2. **Branch** (Step 0: `docs/reword-<stamp>` from the base, or the list's own branch when the
   list is not on the base) and confirm `git status --porcelain`
   shows no change outside `docs/`, so `HEAD` is the code the tests run on.
3. **Run the citing tests once**, at `HEAD`: every test file naming any entry's TOR, in as few
   runs of the test command `CLAUDE.md` lists as it allows — one name filter over the TOR IDs
   only when every citing test names its TOR in its title; a test that cites by a `// Cites`
   comment above it runs with its whole file. A
   requirement with a failing test is not narrowing-eligible: leave it out, listed. A test
   skipped on this platform is reported, not counted as passing; a requirement whose only tests
   skip here is left out until a run where they execute. For each entry marked `needs an
   observation`, print its checklist (`tests/manual/<TOR>.md`) and ask the owner via
   `AskUserQuestion` `"Perform the checklist for <TOR> — <title> once, on this build. Did every step
   pass?"` — `["Every step passed", "A step failed", "Not now"]`. Passed → that checklist counts
   as a passing citing test; failed or not now → the entry is left out, listed.
4. **Edit each block in place**, same ID. For a **Split**, write the new requirement after the
   original with a fresh ID (3A.3; L4 first), add a `// Cites <new TOR>` comment above each test
   of that part (the only test change this mode makes), and trace it (3B.4).
5. **One record.** Write one `reword` record (L5 choice 2) with one `[[changes]]` entry per
   reworded requirement — `from`, `to`, `removed` (the old words verbatim, the left side of each
   review-list "Removed" line), `text` — `[evidence]` `commit` = the `HEAD`
   of item 3, `result = "pass"`, `tests` = every citing file (each checklist the owner performed
   included), and an `equivalence` sentence that names any generalised When and each observation
   (`<checklist> performed by <owner> on <date>, every step passed`). `tor-lifecycle validate` until `ok`. Add `Applied in <CR-ID> on
   <date>; left out: <IDs or "none">.` as the review list's first line below its title, so a later
   Draft knows the list is closed.
6. **Splits under a Complete epic** join it as L5 choice 2 says: one fresh sub-agent per epic
   verifies its new requirements, then one `tor-lifecycle mark <epic> --append … --pass …` per
   epic. Splits of a requirement no epic owns get one `Adopt requirements` step, as 3E item 3's
   "No owning epic" says (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/ADD_MODE.md`), in this commit;
   a direct request with no plan prints that case's `/peak-workflow:add adopt` command instead.
7. Step 4.2's health check and Step 5's checks, then commit `docs(requirements): reword <N>
   over-specified requirement(s), keeping their IDs (<CR-ID>)` (singular when N is 1) (a plan step ticks its box in it),
   and ship it (ship mode above).
8. **Summary:** reworded (count and IDs), split (old → new ID), left out (each with its reason and
   route), and the record. No reverify follows: a narrowing reword stays Verified (reworded).
