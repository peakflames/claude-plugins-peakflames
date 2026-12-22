# capture-requirements — Step 3C: TOR-ID mode — amend one requirement

Step 2 sends TOR-ID mode here. Read `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`, `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md` and
`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/TRACING_STEPS.md` at the steps that cite L1–L5, 3A.2a / 3A.3 and 3B.4.

Contents: Step 3C: TOR-ID Mode — Amend One Requirement

---

## Step 3C: TOR-ID Mode — Amend One Requirement

The request = `<TOR-ID> [<TOR-ID> …] [description]`. This mode changes one requirement (or
retires several for one reason, each step below applied to every ID, one record for all): one that changed
since it was verified (finding D), one edited without a record, one recorded as
pending, or one the description asks to change. It reads no changelog and writes no
greenfield files.

1. **Look it up.** Run `tor-lifecycle titles <TOR-ID>`.
   - Exit 1 (unknown) → stop: `"<TOR-ID> is not a requirement in this project."`
   - Superseded or retired → stop and print the line: the ID is history; amend its successor
     instead.

   In either stop, if Step 0 created the branch, run `git checkout <base>` and
   `git branch -D docs/amend-<tor-id-lowercased>`.
2. **Read its state.** Run `tor-lifecycle states --json` and take this ID's row, and
   `tor-lifecycle check --base <base> --json` and take the findings naming it. Print the title,
   state, owning epic, and those findings in plain words.
3. **Pick the case** (first match):

   | Case | When | Old text (for L3) | New text |
   |---|---|---|---|
   | **Correction nobody approved** | The row has `unapproved_change` (an autopilot provisional run took a session's proposed correction; `/peak-workflow:status` lists it under Left for Later) | `tor-lifecycle text <replaced TOR> --json` is not available for a replaced ID: read the old text from the record named in `unapproved_change.record` (`text` under `[[changes]]`) | The current block, plus the description's change if one is given |
   | **Changed since verified** | Finding D, or state `Changed since verified` | `tor-lifecycle text <TOR> --verified --json` | The current block, plus the description's change if one is given |
   | **Edited without a record** | Finding A | `tor-lifecycle text <TOR> --rev <merged_commit> --json` (the finding's `detail.merged_commit`) | Same as above |
   | **Disputed** | State `Disputed` (an open `pending` record) | The current block | The description's change, if any (step 4 asks first whether it stands) |
   | **Requested change** | Anything else, with a description | The current block | The description's change |

   For the **Changed since verified** and **Edited without a record** cases the old text may be the right one — the vision, the ConOps, or the
   description still says what the verified (or merged) text said. Then the fix is **Restore**:
   write the old block back in place, same ID, no record (`check` accepts a requirement returned
   to its text as first merged, and its saved fingerprint matches again). When the description
   asks for exactly the old text (new text = old text), skip L3 and step 4's question: offer
   only `Restore the verified text` and `"Meaning unchanged — re-verify instead"`.

   **Correction nobody approved** is decided before anything else, whatever other case also
   matches. Show the owner both texts in full — "As it read" (the record's old `text`) and "As it
   reads now" (the current block) — and the record's `reason`, then ask via `AskUserQuestion`:
   `"<TOR> was corrected during an autopilot provisional run and nobody has approved the correction
   yet. Keep it?"` with `["Keep the correction", "Change it", "Leave it for now"]`.
   - **Keep the correction** → run `tor-lifecycle keep <TOR> --by "<git config user.name>"`
     (it writes the record that says a person kept it), `tor-lifecycle validate` until `ok`,
     commit both on this branch, and go to Step 5 (Quality Checks, `SKILL.md`). The requirement text does not change. When a
     description was also given, continue with it as a **Requested change** instead of stopping.
   - **Change it** → ask what it should say (or use the description) and continue as a
     **Requested change**: the new record is theirs, and the requirement leaves the list.
   - **Leave it for now** → write nothing; delete the branch Step 0 created; say it stays under
     Left for Later.

   A requested change with no description: stop and ask for one
   (`/peak-workflow:capture-requirements <TOR-ID> <what should change>`). A requirement that is
   not merged (L1) is edited freely — apply the description and skip to Step 5 (Quality Checks, `SKILL.md`).
   When a requirement in the **Changed since verified** and **Edited without a record** cases also has an open `pending` record, drop `Record as
   pending` from step 4's options (it is already pending) and do not offer `Uphold` — an uphold
   keeps today's text, which would endorse the unrecorded edit. A Restore writes no record, so say
   the dispute stays open: once the restore merges, `/peak-workflow:capture-requirements <TOR>`
   reaches the Disputed case, where Uphold closes it. After a
   Supersede or Reword, ask `"Does this change settle <CR-ID> (<its title>)?"` —
   `["Yes — it settles it", "No — the dispute still stands"]`. Yes: the new record's `refs` lists
   the pending record's ID. No: the new record does not ref it; also write a renewed `pending`
   record on the requirement that now carries the dispute (the successor for a supersede, the same
   ID for a reword) that refs the open one, copies its title, keywords, owner, and `tracker`, and
   keeps its reason with `Carried to <successor> by <new CR-ID>.` appended.
4. **Decide.** For **Disputed**, ask the owner question below first and run L3 only after
   `Change it`. Otherwise run the decision test (L3) on old vs new, then ask the L5 question with the
   "The requirement's text should change" row — except for a **Requested change** whose
   description withdraws the capability (skip L3; use the `Removed` row, Retire recommended) or
   raises a change without deciding it ("not sure", "maybe", "ops wants"; skip L3; use the
   `Pending` row) — and, for the **Changed since verified** and **Edited without a record** cases, with these four
   options instead: `Restore the verified text` (recommended when the vision, ConOps, or
   description matches the old text), `Supersede` (or `Reword` when L3 found it reword-eligible),
   `Record as pending`, and `"Meaning unchanged — re-verify instead"` (when L3 found a meaning change, say first: "L3 found a meaning change (<detail>); re-verifying accepts it as same meaning"; it ends this mode: print
   `/peak-workflow:wrapup-epic <owning epic> reverify <TOR-ID>`, leave every file as it was, and
   delete the branch if Step 0 created it and nothing else is on it). For **Disputed**, show the
   open record's title, reason, owner, and age, then ask
   `"<TOR-ID> — <title> is disputed (<CR-ID>, <N> days): <reason>. What did the owner decide?"`
   with `["Uphold — it stands as written", "Change it", "Retire it", "Renew the pending record"]`
   (recommend from the description: none or "it is right" → Uphold). Drop **Renew** for a
   requirement under `# Safety`. **Change it** asks what it should say when there is no
   description, runs L3, and applies it without the L5 question — Supersede on a meaning change,
   Reword when reword-eligible. **Renew** writes a new `pending`
   record that refs the open one, copies its title with ` (renewed)` appended, its keywords (topped up to 3–6 from the new reason),
   owner, and `tracker`, with a fresh
   reason. After **Change it** applies a Supersede or
   Reword, ask the settle question from step 3 too; on No, follow its renewal rule.
5. **Apply** the answer per L5, with these specifics:
   - **Supersede (any case):** write the successor in the outcome form (3A.2a). Lift every
     quoted copy or label, every `procedure` (keys, clicks, focus moves), every `over-constrained`
     Then, and — only on the owner's answer — split every `bundled` second When/Then into its own
     TOR. Never leave one of these details in the successor because it was not what the owner
     asked about; name each lifted detail in the summary. Such a lift is never handed to
     quick-fix (L5).
   - **Changed since verified / Edited without a record:** the *old* text is the verified (or
     merged) version, not today's text. When the state row has `historical_records` (an edit
     before 3.0, recorded by the upgrade), the new record's `refs` lists them and, with no
     description, its `reason` starts from theirs. Otherwise, with no description, draft the
     record's `reason` from the commit that made the unrecorded edit — for Changed since
     verified, `<merged_commit>` is the `commit` from step 3's `text --verified --json`
     (`git log --no-merges --invert-grep --grep='^chore(upgrade)' --format='%h %s' <merged_commit>..HEAD -- docs/requirements/<feature file>`) and
     show it in the L5 question so the user can correct it. A supersede gives today's block (with any described
     change) the new ID in place and writes the record with the old text and its fingerprint
     from step 3; the owning Complete epic keeps the old ID. A reword records `from` = the old
     fingerprint, `to` = today's.
   - **Restore:** the block from step 3's old-text command goes back verbatim; no record and no
     tracing change. The code and tests may still follow the unrecorded edit — the requirement
     would then read Verified while the product does something else. List every citing test
     (`git grep -n -w <TOR> -- . ':!docs/'`) **and the code those tests exercise** that still
     does the edited behavior, and offer the code fix in Step 7.1.
   - **Disputed:** the record's `refs` lists the open `pending` record's ID — that is what
     resolves (or renews) it. After an **Uphold**, say what still applies: `<TOR> now reads
     <underlying state>` — for Verification failed, `fix the code with /peak-workflow:quick-fix,
     then /peak-workflow:wrapup-epic <epic> reverify <TOR>`; for Changed since verified, the
     reverify.
   - **Vision and ConOps:** if a vision or ConOps line states the detail this change replaced
     (e.g. "10 per page"), rewrite that line to the current state on this branch — no record, no
     changelog — and list it in the summary.
6. **Trace.** Delete a retired entry from the tracing sidecar yourself (`tor-lifecycle supersede` has
   already swapped a superseded one in place, L5 choice 3), then run
   the sub-agent as in 3B.4 for that one feature file (skip it for a reword, retire, renewal,
   restore, uphold, or pending record).
7. Continue at Step 4 with a one-row trace table (the TOR-ID and the description — or, with none,
   the owner's decision and record, e.g. `Owner decision: uphold (CR-…)`), then Steps 5
   and 7. Step 6 does not apply.
