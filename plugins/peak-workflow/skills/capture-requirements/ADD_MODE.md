# capture-requirements — Step 3E: Plan-step Add

Step 2 sends Add mode here. Read `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`, `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md` and
`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/TRACING_STEPS.md` at the steps that cite L1–L5, 3A.2a / 3A.3 and 3B.4.

---

## Step 3E: Plan-step Add — Requirements a Doctor Decision Adds

A doctor plan step `Add requirements — <what> (plan <path>, step <id>)` (a decision's "Promise it"
answer: the owner chose to state behavior an orphan test already checks) adds requirements and
gets each one **verified by the epic that built it**. It follows the Plan-step protocol of
`${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md`, plus its Delegated mode under
`--all`: the tracing sub-agent of item 1 and the verifier of item 3 are each asked for with
`NEEDS AGENT`, never done inline; an existing branch → continue on it; L4's "Reintroduce it
anyway?" → Drop, the earlier decision stands (except the hit item 1 names); any `gh issue create` is owner only, parked.

Each entry reads `TOR-NN-NEWk — <behavior> — feature file <file> — test <path::name> — cited
before <TOR | none> — owning epic <id> (<slug>) | no owning epic`: the placeholder later plan steps
use, the behavior, the feature file, the test that checks it, the TOR that test cited before, and the
**owning epic** doctor found. The plan file on the base branch is the source; this skill asks none of its
questions again.

1. **Write each requirement.** For each entry: L4's check, then write it under the 3A.2 rules
   (state, one action, the promise; never wording or procedure) in the named feature file with a
   fresh ID (3A.3), and trace it (3B.4's sub-agent). L4's hit on the record that retired the TOR
   the test cited before, when the plan's decision names that record, is answered by the owner's
   "Promise it": skip its question (otherwise ask), keep the new
   ID and the `Reintroduces …` rationale (when the rationale below also applies, it joins both). The sub-agent traces vision and ConOps sources where there
   are any; for the rest this skill writes the entry's `rationale` itself (`Promised by the owner in
   doctor plan <stamp>, step <id>; checked by <path::name>`) and accepts the resulting
   `orphan_requirement` finding.
2. **Replace placeholders.** Replace every `TOR-NN-NEWk` the plan holds for the entries written
   (not a dropped one — see below) with the new ID, in the plan, in the same commit.
3. **Join the owning epic.** First put `// Cites <new TOR>` on the line above the test each entry
   names, whatever the epic's status, so a verifier finds it (replace a retired cite on that line, as
   quick-fix's **Clearing retired citations** does in `${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/SKILL.md`, rather than leave it). The epic is the one the entry names;
   an entry that names none is derived in this order — the epic that owns the TOR the test cited
   before, else the epic whose merge added the test (`git log --diff-filter=A --format=%h --
   <test file>`, then the merge that carries it), else none. By that epic's status:
   - **Complete:** one fresh verifier sub-agent per epic, with the brief of `quick-fix` Step 4
     item 2b (`${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/AMENDMENTS.md`; it checks each new requirement's Given/When/Then against the product and the
     citing test), then — only after every epic's verifier has returned — one `tor-lifecycle mark <epic> --append <new>… --pass <new>…` (or
     `--fail <new> "<reason>"`) per epic. On a FAIL or CANNOT VERIFY result this branch may change no
     code, so the options are only "Ship it marked unverified" (`--fail` with the reason) and "Stop"
     (delegated: the first, and the plan's `Done:` line names it).
   - **Not Started, In Progress or Paused:** add the ID to that epic's spec Requirements Anchors
     (and the title column when the table has one) and its sidecar's `requirements:` line; that epic
     verifies it.
   - **Implemented:** add a no-command step in the plan — after the epic's `wrapup-epic` step, else
     before the Hand edits step ("after `/peak-workflow:wrapup-epic <epic>`: a fresh agent, with `quick-fix` Step 4 item 2b's
     brief (quick-fix's `AMENDMENTS.md`), verifies <TOR>, then `tor-lifecycle mark <epic> --append <TOR> --pass <TOR>`") — in this commit. With no
     plan (L5 Split outside a plan), print that step instead. Never edit an Implemented epic's spec or sidecar.
   - **No owning epic:** add one letter-ID step, right after this step, covering all the
     no-owner entries together, in this commit: `Adopt requirements — <what>`, its command `/peak-workflow:add adopt
     <TOR>, <TOR>… — <what> (plan <path>, step <id>)` in a fenced `text` block (cost: one epic
     written, one check of it). `/add`'s adopt form writes a Complete epic for them, verified by a
     fresh agent, and runs under `--all`. With no plan (L5 Split outside a plan), print
     `/peak-workflow:add adopt <TOR> — <what>` instead. One step per epic for Implemented.

   An entry L4 drops (`Drop it — the earlier decision stands`) writes nothing: in the same commit,
   turn each later step's entry for its placeholder (`(cite TOR-NN-NEWk)`) into an `(orphan; no TOR)`
   delete entry — or add that entry when none exists — in the next unticked Remove step (a
   letter-ID Remove step, as the template says for a convention answer, when none is left), and
   name it in the `Done:` line and under Coverage Gaps (`dropped — <CR-ID> stands`). When every
   entry is dropped, the step ticks its box in a `docs:` commit of the plan alone, saying why. A
   stop after a verifier's FAIL or CANNOT VERIFY leaves no half-written files: `git checkout -- docs/
   <the entries' test files>`, then remove the `docs/add-<stamp>` branch as Step 1's Add-mode paragraph says (`git checkout <base>`,
   `git branch -D docs/add-<stamp>`).
4. `tor-lifecycle validate`, then Step 4.2's health check. Step 4's trace table does not run in
   this mode; of Step 5 the items TOR-ID mode keeps apply (ID format, Lifecycle Rules, sidecar,
   `validate`/`check`, and the outcome-form items for what item 1 wrote). Commit by path
   `docs(requirements): add <N> requirement(s) (plan <stamp>, step <id>)` with the plan's box
   ticked and its `Done:` line, `Refs #N` per the protocol, and ship it (ship mode as in 3D, `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/REWORD_BATCH_MODE.md`).
5. **Summary:** each new ID and how it joined (epic and verdict, or the step that will place it), printed as
   Step 7's Add-mode summary (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/SUMMARY.md`, Step 7 summaries); its Next Step is the plan step's
   orientation block.
