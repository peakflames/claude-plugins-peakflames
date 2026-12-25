# mockup — Step 7 item 5: writing the UX Changes section

Read at Step 7 item 5, only when `feature_files_exist = true` (Step 2). Step numbers with no skill name are mockup's: in `${CLAUDE_PLUGIN_ROOT}/skills/mockup/SKILL.md`, except Step 5 (`WIREFRAMES.md`), the write rules of Step 7 item 5 (`UX_CHANGELOG.md`), and Steps 8, 9 and 9.5 (`CHECKS.md`), all beside it.

---

- If exactly one unprocessed discovery changelog exists (Step 2 already stopped on two or
  more), append this section to it. If the changelog already has a `## UX Changes` section
  (a second run on the same `docs/` branch), update that section in place rather than
  appending a second one: one row per screen, saying how it differs from before this branch, and
  keep the rows of screens this run did not touch:
  ```markdown
  ## UX Changes

  | Screen | Change Type | Summary | Citing TORs |
  |--------|-------------|---------|-------------|
  | S-NN {Name} | [Added / Modified / Removed] | [1-line summary — which steps it now serves, or why it is gone] | [Modified / Removed only: the TOR IDs citing S-NN, or `none`] |
  ```
- If none exists, create `docs/product-vision-planning/changelogs/discovery-changelog-{TIMESTAMP}.md`
  with `{TIMESTAMP}` from:
  ```bash
  date -u +%Y-%m-%d-%H%M%S
  ```
  containing:
  ```markdown
  # Discovery Changelog

  **Date:** [today's date]
  **Mode:** Brownfield (UX concretization)
  **Previous Version:** ConOps [version before this run]

  ## UX Changes

  | Screen | Change Type | Summary | Citing TORs |
  |--------|-------------|---------|-------------|
  | S-NN {Name} | [Added / Modified / Removed] | [1-line summary] | [Modified / Removed only: TOR IDs, or `none`] |

  ## New Capabilities Identified

  None — UX concretization only.
  ```
- **Citing TORs** for a `Modified` or `Removed` row: for `Removed`, every TOR whose Scenario
  block in `docs/requirements/*.feature.md` names that `S-NN` (`grep -n 'S-NN'
  docs/requirements/*.feature.md`, then read each hit's `Scenario:` line for its ID). For
  `Modified`, only those whose Given/When/Then names a control, option, text, or state this
  change adds, removes, or renames; add the others as `(unaffected: TOR-…, …)` so the reader
  sees they were checked. Do not edit the feature files —
  `/peak-workflow:capture-requirements` runs its decision test on the `Modified` rows' TORs and
  treats the `Removed` rows' TORs as retire candidates. Leaving a citing TOR out of the row
  leaves that requirement silently stale.
