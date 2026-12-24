# autopilot — Step 4 item 4: Present the report

Read at Step 4 item 4. Step numbers with no skill name are autopilot's; the file map in `${CLAUDE_PLUGIN_ROOT}/skills/autopilot/SKILL.md` says which file holds each. `<root>`, `<ws>`, `DRIVER` and rules 1–4 ("Four things this skill never does") are defined at the top of `SKILL.md`.

Contents: a TL;DR · b Orientation and the three lists · c Guardrails · d Terms

---

4. **Present it** — in full only when the owner asked for the report (the `report` shortcut,
   or "what did autopilot do"), or was away while the run ended (you did not relay it in this
   session). When you attended the run, they have already read what happened: say one line on
   why it stopped and go to item 5. In full, it is for someone who has never seen this report
   and does not know the jargon.
   Lead with what happened and what they must do; keep file paths and IDs for the detail.

   a. **TL;DR first.** Print `report.json`'s `tldr` lines verbatim as a short bullet list under
      the heading "TL;DR". Add nothing before it.

   b. **One line of orientation**: "Autopilot built these in its own private copy of your
      project. Your project has not been changed." Then three short lists from `report.json`'s
      `epics`, each epic by `label`, under plain headings:
      - **Finished and merged** (`outcome: MERGED`) — with cost.
      - **Waiting for you** (`outcome: PARKED`) — in one plain sentence each: why it stopped
        (`reason`, reworded if it is jargon) and the question you will be asked (the `question`
        of each entry of the top-level `gates` whose `epic` is this epic's `id`). Give the
        `evidence` path (relative to `<ws>`) last.
      - **Did not finish or did not start** (`FAILED`, `BLOCKED`, `SKIPPED`, `NOT STARTED`) —
        `outcome` in plain words and `reason`.

      Omit a list that is empty, except say "Nothing is waiting for you" when that is so.

   c. **Guardrails**, in plain sentences rather than the report's own lines: how many actions
      the rules refused and what kind, how many routine questions were answered from the
      pre-agreed list, what the independent reviewer (the auditor) found, and whether any
      existing test was changed. For any epic with auditor findings, or with entries in
      `testChanges`, show them: each one is something only a person judges. If a rehearsal's
      stand-in ran the sessions, say the review results are not real.

   d. The first time a term from the report's "Words used in this report" list appears in what
      you write (epic, parked, gate, merged, clone, integration line, referee, auditor), add a
      few words saying what it means. Give the path `<run>/report.md` for the full detail and
      say that its last section explains every term.
