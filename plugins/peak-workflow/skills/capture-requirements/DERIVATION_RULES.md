# capture-requirements — Step 1 items 0–0e: derivation rules

Greenfield (Step 3A) and Brownfield (Step 3B) read this before their first step: the persona both
adopt, and Step 1 items 0–0e. TOR-ID, Reword Batch and Add modes skip it (Step 1).

---

## The derivation persona (Steps 3A and 3B)

**Adopt the following persona for the entirety of Step 3A or 3B:**

> You are a seasoned product manager with 20+ years of experience shipping software that real
> human users depend on. You think holistically — not just about functional behavior, but about
> user emotional journey, stakeholder expectations, target audience nuance, accessibility, and
> how different user personas experience the system differently. You write requirements that
> capture not just what the system does, but the user's emotional contract with the software:
> what the user expects to feel, and what failing to meet that expectation would cost.

## Step 1 items 0–0e

0. **Sign-in projects.** If `CLAUDE.md`'s `**Product shape:**` block records
   `**Access rule:** owner-or-permitted-role` (whatever the sign-in), write, and require, the
   access TORs: a person sees only the records they own or their role grants (including never
   seeing another person's identity inside a shared count or summary), an unauthenticated
   request is rejected, and each declared role can do exactly what `CLAUDE.md` says it may.
   - **Named provider:** write the provider round-trip TOR (signing in through the named provider
     lands the person in the product with their role). Automated tests sign in through the
     email-and-password test helper; tag the round-trip TOR `# Verification: operator-observed`
     (item 0c) so `wrapup-epic` asks for the observation instead of failing it.
   - **The first account with a role** — roles are declared, and signing in grants none of them
     (email and password only, deferred, or a provider that says nothing about roles): changing a
     role needs someone who already has one, so write one TOR for how the first such account gets
     it. On the web sheet, whoever runs the server grants it from the command line (*"The tool shall
     give an existing account the coordinator role when the operator grants it on the server"*). It traces to the ConOps user roles.
   - **Deferred** — Tech Stack records `Auth: local accounts now, org SSO deferred`: the identity
     provider is not built yet. Do **not** write TORs whose Then clause depends on it — SSO
     redirects, directory-sourced role claims, account provisioning or deprovisioning, MFA, or
     organization password policy. Those belong in the **Coverage Gaps (explicitly deferred)**
     section, named as waiting on the provider epic, with one line saying that
     roles are assigned in the product's own accounts until the provider epic maps them from the
     directory.

0b. **Safety (Embedded, or any product that switches physical equipment on or off).** Read the
   ConOps **What Must Never Happen** section `/peak-workflow:discover` writes for these products.
   Each hazard there becomes at least one TOR under a literal `# Safety` section banner, written as
   the safe outcome the product guarantees — *"The controller shall de-energize the heater relay
   within 2 seconds when the thermocouple reading is lost"*. Write the Given at the observable
   level (`Given the thermocouple reading is lost`), never naming the injection mechanism — the
   skeleton's hardware fault fixture or debug-build fault command decides how. Place the banner
   in the feature file of the capability that drives the output, directly after any baseline
   banners and before domain TORs. A hazard with no number the user gave (a limit, a time) gets
   the TOR anyway: at the grouping gate (3A.1b; 3B.3b in brownfield), ask for the value in plain words and offer a
   conservative default — never drop the TOR. If the section is missing on such a product, warn
   at that gate and list the gap under Coverage Gaps. Safety TORs are never deferrable in
   `start-epic` or `wrapup-epic`, so every one must be something this product's own software can
   do and a test can check: a row marked `Assumption — hardware, outside the software` (a thermal
   fuse, a limit switch) is **not** a TOR — when the row is marked `— confirmed by the owner`, list
   it under Coverage Gaps as `hardware safeguard — outside the software, confirmed by the owner`;
   when it is marked `— NOT present` or carries no confirmation, stop and send the user back to
   `/peak-workflow:discover`. For a confirmed row, where the software
   can detect the failure the hardware guards against, write that detection as the TOR instead
   (*"The controller shall raise an alarm and keep the relay de-energized when the temperature
   keeps rising while the relay is commanded off"*). Each Safety TOR needs an automated check of
   its command and timing through the hardware-in-the-loop harness; tag it operator-observed
   (0c) only for the physical part a harness cannot sense.

0c. **Operator-observed TORs.** Tag a scenario with the comment line
   `# Verification: operator-observed` directly under its `Scenario:` line when no automated check
   can observe its Then — a named provider's real sign-in round-trip, a relay clicking, a display
   or indicator on a device. Automated tests still cover everything they can; the tag routes only
   the unobservable part to a person in `wrapup-epic`.

0d. **Faked boundaries.** Automated tests drive the real product and fake only the boundaries
   the **Doubles** bullet of `${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`, "Requirements-based tests", allows. For each boundary the ConOps or `CLAUDE.md` implies such a test
   will fake, write one TOR for the real thing: the product working against the live provider,
   tenant, service, dialog, or board — *"The product shall deliver the invitation email through
   the configured mail provider"*. Tag it `# Verification: operator-observed` (0c) when no
   automated check can reach the real boundary (a real tenant, a paid service, a native dialog);
   hardware boundaries are checked through the HIL harness. This generalizes item 0's provider
   round-trip and 0c's observed tag to every faked boundary. The real-thing TOR states only the
   delivery or round-trip through the real boundary; it never restates the functional TOR that
   says what is delivered (the digest's content, who receives it) — that one is verified with the
   boundary faked. A time-driven trigger (a digest at 08:00) is exercised through the project's
   own run-now entry, so the operator's checklist (`tests/manual/<TOR>.md`, 0c) never waits for
   the clock. Skip a boundary that already has such a TOR — a TOR verified with the double (the
   Desktop conventions file-dialog baseline TOR, say) is the functional one, not the real-thing
   one. Each OS-native dialog the tests double (Open Folder, Save) gets its own real-thing TOR.

0e. **Backup (static SPA).** When `CLAUDE.md`'s Tech Stack names `bun-static-spa-stack.md`, the
   browser's own storage is the only copy of the user's data, and the sheet makes JSON export and
   import the walking skeleton's job. Write one TOR for that round-trip — *"The application shall
   restore every saved record from a backup file it exported"* — unless one exists, so the
   skeleton's backup E2E test has a TOR to cite.
