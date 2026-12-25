# mockup — Step 10: the summary

Read at Step 10, every run. Step numbers with no skill name are mockup's: in `${CLAUDE_PLUGIN_ROOT}/skills/mockup/SKILL.md`, except Step 5 (`WIREFRAMES.md`), the write rules of Step 7 item 5 (`UX_CHANGELOG.md`), and Steps 8, 9 and 9.5 (`CHECKS.md`), all beside it.

---

```
## Mockup — Complete

### Documents Written
- `docs/product-vision-planning/ux/screens.md` — [Created v1.0 / Updated to v{N.N}]
- `docs/product-vision-planning/ux/wireframes/S-NN-<name>.html` — [one line per file written]
- `docs/product-vision-planning/ux/wireframes/index.html` — [Created / Regenerated], {N} screens linked
- `docs/product-vision-planning/ux/README.md` — [Created / unchanged]
- `docs/product-vision-planning/concept-of-operations.md` — Section 5 steps concretized, v{N.N}
[Only when `feature_files_exist = true`:] - `docs/product-vision-planning/changelogs/discovery-changelog-{TIMESTAMP}.md` — [UX Changes appended / replaced / created]

### By the Numbers
- Screens: {N} ({M} new, {K} modified, {R} removed) [desktop: + Application menu and Window rows]
- Flows: {N} (one per scenario in scope)
- Wireframes: {N} files, {N} data-bearing screens × 4 states
- ConOps steps concretized: {X} of {Y} in scope ({Z} split)
- Trace gaps resolved: {M}

### Self-Check (final passing tables)
[Paste the full trace table from Step 9 — every row Explicit=Y and Ambiguous=N, or an explicit
n/a / N/A entry]

[Paste the Design Direction trace table from Step 9.5 — every row Y or an explicit Deferred with
its owner named]

[If the UX Baseline section was absent in Step 1:]
### Advisory
`CLAUDE.md` has no **UX Baseline** section. Run `/peak-workflow:setup` before
`/peak-workflow:capture-requirements` so the baseline UX TORs (screen states, keyboard and focus,
forms, destructive actions, progress feedback, layout floor[, desktop conventions]) are derived
against these screens.

### Next Step
Run `/peak-workflow:capture-requirements` next on this same `docs/` branch. It reads
`ux/screens.md` and the concretized ConOps, and cites screens and states (`S-NN`) in its
Given/When/Then and trace table. After that, `/peak-workflow:plan-project` forms the
walking-skeleton epic that installs the design system, builds the app shell, and ships the
reference screen these wireframes assume.
```
