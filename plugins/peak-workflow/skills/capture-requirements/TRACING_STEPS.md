# capture-requirements — Steps 3A.5 and 3B.4: the traceability sub-agent

Read whenever a step runs the traceability sub-agent: 3A.5 (a new baseline) or 3B.4 (a delta, which
every other mode and Step 4 use).

---

### 3A.5: Invoke Haiku Sub-Agent for Traceability

After all feature files are written, invoke a Haiku sub-agent using the `Agent` tool with
`model: "haiku"`. Brief it with exactly this prompt (substitute actual file paths):

> Read every `.feature.md` file in `docs/requirements/`. For each, produce a corresponding
> `.feature.tracing.json` sidecar following the template at
> `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/TRACING_TEMPLATE.md`. The sidecar has
> exactly one entry per `Scenario:` in its feature file — trace only those IDs, never read
> `docs/requirements/changes/`, and never write a `title` field or a top-level `generated` key.
> Keep any existing `rationale` value exactly as it is and never write one yourself. For each TOR
> ID's scenario, find the most specific matching section in
> `docs/product-vision-planning/product-vision.md` and the most specific scenario step in
> `docs/product-vision-planning/concept-of-operations.md`. Write paraphrases in your own words
> — do not copy source text. Read the `Tool Hygiene & Operability` and `UX Baseline` sections
> of `CLAUDE.md`. Scenarios under the `# Tool Hygiene & Operability` banner or the
> `# UX Baseline` banner trace to `CLAUDE.md` — record them under `traces_to.claude_md`,
> citing `section` (`Tool Hygiene & Operability` or `UX Baseline`) and copying the bold label
> verbatim into `line` (for Desktop conventions, `Desktop conventions — <bullet>`); never
> record them as `orphan_requirement`. Scenarios under the `# Safety` banner trace to the ConOps
> §8 `What Must Never Happen` table — record them under `traces_to.conops` with `scenario: "§8"`,
> `step: null`, and the hazard row paraphrased; never as `orphan_requirement`. The requirements
> listed below as `<TOR ID> — <boundary name>` are real-thing TORs written for faked boundaries:
> record each under `traces_to.claude_md` with `section: "Faked boundaries"` and `line` the
> boundary name verbatim, in addition to any vision or ConOps trace; never as
> `orphan_requirement`. <list the `<TOR ID> — <boundary name>` pairs from Step 1 item 0d, or "none">
> <static SPA only:> `<TOR ID>` is the backup round-trip TOR (Step 1 item 0e): record it under
> `traces_to.claude_md` with `section: "Tech Stack"` and `line` `bun-static-spa-stack.md — backup`,
> plus any vision or ConOps trace; never as `orphan_requirement`. If no credible
> trace can be found for a requirement, record it under `coverage_gaps` with
> `gap_type: "orphan_requirement"`. Also enumerate ConOps scenario steps and PV goals not
> covered by any TOR ID and record those under `coverage_gaps` with
> `gap_type: "uncovered_source"` in the most relevant feature file's sidecar. Do NOT modify
> any `.feature.md` file: if one holds a `# Note:` block (other than the
> `# Note: reference screen(s)` line under `# UX Baseline`) or an AMENDED / REVISED /
> SUPERSEDED / MODIFIED / CHANGE-CONTROL marker, list it by file and line in your report. Do NOT
> commit. After processing all files, report one line per feature file: filename, TOR count,
> gap count — then any marker lines found.

If the sub-agent reports a note or marker line, move its content into the matching tracing
entry's `rationale` (or drop it if it is change history — that belongs in a Change Record) and
delete the line from the feature file.

Wait for the sub-agent to complete before proceeding to Step 4.


### 3B.4: Invoke Haiku Sub-Agent

Before invoking it, delete the tracing entries of every requirement this run retired (3B.2, or 3C in TOR-ID mode) yourself
(their sources are already copied into the records); `tor-lifecycle supersede` has already
swapped a superseded one in place (L5 choice 3). Then brief the sub-agent as
in 3A.5 (its faked-boundary list names only the real-thing TORs this run wrote, and its static-SPA line
appears only when this run wrote the backup round-trip TOR, Step 1 item 0e), but instruct it to **update only the affected `.feature.tracing.json` files**, to record
`uncovered_source` gaps only for sources this run's inputs touch (older gaps are listed in the
summary, not written), and: add
entries for new TOR IDs at the bottom of the `requirements` array; a successor's entry is already in
place (`tor-lifecycle supersede` swapped it), so rewrite only its paraphrases for the new block,
keeping its `traces_to` sources and its rationale; keep every other existing entry unchanged, and drop `coverage_gaps` entries naming an ID that is no longer
in the feature file. A whole-file retirement has no sidecar left to update. Skip the sub-agent
when this run added no new or successor ID (only rewords, retires, or pending records).
