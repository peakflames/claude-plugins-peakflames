# capture-requirements — Step 3B: Brownfield — delta derivation

Step 2 sends a brownfield run here. Before 3B.1 read `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/DERIVATION_RULES.md`
(the persona and Step 1 items 0–0e), `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md` (3A.2, 3A.2a, 3A.3) and
`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md` (L1–L5): before 3B.1 when Change Records exist (L4 needs it), otherwise as
soon as 3B.1 finds an input (from any of its sources) that changes, withdraws or extends a merged
requirement — a Modified, Removed or Pending row, or a Modified or Removed `UX Changes` row.

Contents: Step 3B: Brownfield — Delta Derivation · 3B.1: Source the Deltas · 3B.2: Map Against Existing Requirements · 3B.3: Assign IDs for New Requirements · 3B.3b: Brownfield Grouping Review Gate · 3B.4: Invoke Haiku Sub-Agent

---

## Step 3B: Brownfield — Delta Derivation

Adopt the same seasoned-PM persona as 3A (top of `DERIVATION_RULES.md`). Differences from greenfield:

### 3B.1: Source the Deltas

1. **Exactly one unprocessed changelog found:** Read it. Its inputs for 3B.2 are:
   - **"New Capabilities Identified"** — new requirements (add, after L4).
   - **"What Changed" `Modified` rows** — each names a vision/ConOps section whose meaning
     changed. Find the merged requirements that trace to it (tracing sidecars, then a read of
     the feature files) and run the decision test (L3) on each one whose text must change.
   - **"What Changed" `Removed` rows** — each withdrawn capability. Its requirements are retire
     candidates (L5 choice 4).
   - **"What Changed" `Pending` rows** — a capability that may change, undecided. Its
     requirements get the L5 question with Record as pending recommended.
   - A `Modified` row whose summary starts `Wording only:` changes terms, not behavior: its
     requirements usually test reword-eligible (L3).
   - **`## UX Changes` rows** (from `/peak-workflow:mockup`) — `Added` screens are new inputs;
     `Modified` and `Removed` screens list the TORs citing that `S-NN`, which go through the
     decision test (Modified) or are retire candidates (Removed).
   The "Priority Signal" section guides requirement priority. Record the changelog path for
   archival in Step 6. A changelog whose "New Capabilities Identified" reads "None — UX
   concretization only" (written by `/peak-workflow:mockup`) is still consumed and archived.

2. **Two or more unprocessed changelogs found:** STOP. Do not attempt to merge silently. Inform
   the user:
   > Found {N} unprocessed discovery changelogs:
   > {list filenames}
   >
   > Please reconcile — delete superseded ones or merge their "New Capabilities" sections into a
   > single file, then re-run.

3. **Zero unprocessed changelogs and the request above is non-empty:** Treat it as the
   change description (the brownfield delta).

4. **Zero unprocessed changelogs and the request above is empty:** Fall back to git-diff analysis
   on the vision/ConOps docs since the last commit touching a feature file:
   ```bash
   git diff "$(git log --format=%h -1 -- 'docs/requirements/*.feature.md')" -- docs/product-vision-planning/
   ```
   Extract changed or added sections as the delta. When the inner `git log` prints nothing (no
   feature file was ever committed), skip the diff: the whole vision and ConOps are the input, and 3B.2
   skips what is already covered.

### 3B.2: Map Against Existing Requirements

Read all existing `.feature.md` files. For each input from 3B.1:
- **Already covered by an existing TOR?** → Skip. Note: "already covered by `TOR-NN-XXXXXXX`".
- **Changes, withdraws, or extends a merged requirement?** (L1) → Draft the change, run the
  decision test (L3), and ask the L5 question for that requirement. Record the answer; apply it
  per L5 after the 3B.3b gate approves (the citing-test run for a reword happens then too). When
  the requirement is **Disputed** (an open `pending` record), also ask Step 3C step 3's settle
  question (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/AMEND_MODE.md`) and follow its renewal rule.
  There is no silent defer: a change the user does not want to make now is **Record as
  pending**.
- **Changes a requirement created on this branch?** → Edit it freely (L1).
- **Genuinely new?** → Run the re-litigation check (L4), then add it as a new TOR requirement
  per 3A.2 rules.
- **A boundary the new work fakes in tests?** → Step 1 item 0d: add its real-thing TOR unless one
  exists (with items 0, 0b and 0e, the same as in 3A.2).

**UX Baseline added after the baseline (UI projects only).** If
`ux_baseline_section_present = true` and no existing TOR traces to any `UX Baseline` line
(the project added the section after its first requirements capture), treat every active
TOR line of the section as part of the delta: derive TORs per Step 3A.2.2 (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/BASELINE_TORS.md`) and append them per
3B.3 under a `# UX Baseline` section banner in the first feature file, or in a new
`NN-ux-baseline.feature.md` if the user prefers at the 3B.3b gate. Lines already covered by an
existing TOR are skipped.

### 3B.3: Assign IDs for New Requirements

- New requirements added to an **existing feature file**: keep that file's `{NN}`, generate
  fresh 7-char suffixes per 3A.3 rules.
- New **functional area** with no existing file: assign `{NN}` = (highest existing feature
  number + 1), create a new `.feature.md` file from `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/FEATURE_TEMPLATE.md`, keeping
  the area capability-shaped, not layer-shaped (as in 3A.1; no need to open `GREENFIELD.md`).
- Append new `Scenario:` blocks at the **bottom** of the relevant feature file, under a new
  section banner (`FEATURE_TEMPLATE.md` "Brownfield Append Note"). A supersede successor goes in
  its predecessor's place instead (L5 choice 3). Never reorder scenarios; change a merged one
  only through L5.
- Write every successor in the outcome form (3A.2a): lift the block's quoted copy, procedure,
  unpromised counts, order, timings, and internal details, not only the one that prompted the
  change.

### 3B.3b: Brownfield Grouping Review Gate

Before writing any files, show the planned changes and ask for confirmation. Feature numbers
are stable once assigned and a merged TOR ID changes only through a Change Record — a wrong
grouping decision is expensive to reverse.

Present:
```
## Planned Requirements Changes

[For each existing file being extended:]
- Append {N} new TOR IDs to `docs/requirements/{NN}-{name}.feature.md`

[For each new file being created:]
- Create `docs/requirements/{NN}-{name}.feature.md` with {N} new TOR IDs

[For each L5 answer from 3B.2:]
- {Reword / Supersede / Retire / Record as pending}: `TOR-NN-XXXXXXX` — {title} → {successor ID(s) / removal = code|tests|none / owner}
```

Use `AskUserQuestion`:
- Question: `"Approve this requirements grouping, or tell me what to adjust?"`
- Options: `["Approve — write the requirements", "Adjust — I'll describe the change"]`

If the user chooses Adjust, incorporate the change, re-present once, and proceed.
One adjustment round maximum.


### 3B.4: Invoke Haiku Sub-Agent

In `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/TRACING_STEPS.md`. Then continue at Step 4 (`SKILL.md`).
