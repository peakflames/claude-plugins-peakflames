# discover — the greenfield interview's phases and document structure

Read at Step 2A, and at Step 2B for the entries of the sections that change. Step numbers with no skill name are discover's: in `${CLAUDE_PLUGIN_ROOT}/skills/discover/SKILL.md`, except Step 2A's phases and Step 3's Greenfield Output (`GREENFIELD.md`) and Step 2B and Step 3's Brownfield Output (`BROWNFIELD.md`), all beside it.

Contents: Phase 1: Identity & Problem · Phase 2: Goals, Scope & Boundaries · Phase 3: Scenarios · Phase 4: Constraints, Data & Future · Greenfield Output (Step 3)

---

### Phase 1: Identity & Problem

Produce draft content for Product Vision sections 1–4:

- **Section 1 — Product Name:** Propose a name and tagline based on the user's description.
- **Section 2 — Problem Statement:** Draft 2–4 paragraphs describing the problem. Include current pain points as bullet points. Draw from the user's description and reasonable inferences about the domain.
- **Section 3 — Target Users:** Draft a table of user groups and their primary needs.
- **Section 4 — Vision Statement:** Draft a single-paragraph vision statement.

### Phase 2: Goals, Scope & Boundaries

Produce draft content for Product Vision sections 5–7:

- **Section 5 — Goals & Success Criteria (MVP):** Draft a table with 4–8 goals and measurable success criteria.
- **Section 6 — MVP Scope Summary:** Draft the scope organized by view/feature area. Each area gets a bulleted feature list. Include a "Cross-cutting Concerns" subsection.
- **Section 7 — Out of Scope for MVP:** Draft a bulleted list of 5–10 items explicitly excluded.

### Phase 3: Scenarios

This is the heart of the discovery. Produce draft content for Product Vision section 8 and ConOps sections 1–6:

- **Product Vision Section 8 — Key Business Scenarios:** Draft 3–6 scenario summaries (actor, trigger, goal, outcome — 1 paragraph each).
- **ConOps Section 1 — Purpose & Scope:** Draft a short paragraph: what this document covers, and the Product Vision as its companion.
- **ConOps Section 2 — Current State ("As-Is"):** Draft a table of current methods and their limitations, plus a numbered list of core pain points.
- **ConOps Section 3 — Proposed System ("To-Be"):** Draft a 2–3 paragraph system description.
- **ConOps Section 4 — User Roles & Profiles:** Draft a table of roles and the questions they bring to the app.
- **ConOps Section 5 — Operational Scenarios:** When `CLAUDE.md`'s shape block records `Q2 … no — attribution only (entered-by field)`, the scenarios that create records name that field (e.g. *"types their initials in Entered by"*) so it becomes a requirement. For each scenario from PV Section 8, expand into the full ConOps format:
  ```
  ### Scenario N: [Title]
  **Actor:** [Role]
  **Trigger:** [What initiates the scenario]
  **Goal:** [What the actor wants to achieve]

  **Steps:**
  1. [Concrete step with specific UI elements named]
  2. [...]

  **Outcome:** [What the actor walks away with]
  ```
  Each scenario should have 4–12 steps that are specific enough to derive acceptance criteria from. Name UI elements, data fields, and user actions explicitly. *(For CLI projects, "UI elements" means flags, arguments, stdin/stdout, and exit codes — e.g., "user runs `fibcalc 10`, tool prints `55` to stdout and exits 0". For a Service or API, it means endpoints, query parameters, request and response fields, and status codes — e.g., "caller sends `GET /pokemon?type=fire&page=2`, receives `200` with 20 items and a `next` link". For Embedded, it means physical controls, indicators, displays, and the debug console — e.g., "potter holds START for 2 seconds, the display shows `FIRING 1/4`".)*
- **ConOps Section 6 — System Interfaces & Data Flows:** Draft data source tables and a data flow diagram (ASCII or description).

### Phase 4: Constraints, Data & Future

Produce draft content for Product Vision sections 9–11 and ConOps sections 7–9:

- **Product Vision Section 9 — Design Direction:** Draft 3–6 bullet points on visual and UX direction. If `CLAUDE.md` has a **UX Baseline** section, draft §9 within its **Design system** declaration — do not propose another component library, token scheme, or dark-mode mechanism. *(For CLI/terminal projects, "design direction" means output formatting conventions, flag naming style, error message tone, and exit code behavior — not visual/GUI design. For a Service or API, it means resource naming, pagination and filtering conventions, error body shape, and versioning. For Embedded, it means what the person sees and presses on the device and how it signals trouble.)*
- **Product Vision Section 10 — Data Strategy:** Draft the data architecture description (sources, freshness, any background processes).
- **Product Vision Section 11 — Backlog / Future Vision:** Draft a bulleted list of 5–10 deferred items representing the product's growth trajectory.
- **ConOps Section 7 — Functional Summary:** Draft tables summarizing features by view/area.
- **ConOps Section 8 — Operational Constraints & Assumptions:** Draft a table of constraints (deployment, users, auth, data freshness, etc.).
- **ConOps Section 8 — What Must Never Happen** *(Embedded, or any product that switches physical equipment on or off — a heater, motor, valve, relay)*: draft first, as for every other section — a `### What Must Never Happen` table under §8 with the hazards this kind of product typically has (hazard, what could cause it, the safe state, the limit), then ask the user to react in plain words: *"Here's what I think this must never do, even if a wire comes loose, the power blinks, or a reading goes wrong — what's missing or wrong?"* For anything that moves or heats (mains power, a heater, a motor, a valve, an actuator), include a row per such output stating that a **hardware** safeguard independent of the software is assumed — for heat, a thermal fuse or an over-temperature limit switch; for a motor, valve or actuator, a mechanical stop or a limit switch wired to cut its power — since software cannot protect against a relay that has welded shut or a driver stuck on — and mark it `Assumption — hardware, outside the software` for the user to confirm. Record the answer in the row (`— confirmed by the owner` / `— NOT present`). A `NOT present` answer is a stop: warn plainly that software alone cannot make the product safe, name the fix (*"install an independent thermal fuse or over-temperature limit switch"* for heat, *"fit a mechanical stop or a limit switch that cuts the motor's power"* for a motor, valve or actuator, *"then run `/peak-workflow:discover` again"*), and add under ConOps §8 the line `**Open — blocks planning:** <hazard> has no hardware safeguard` — `/peak-workflow:plan-project` stops on it. `/peak-workflow:capture-requirements` turns each hazard row the software can act on into a `# Safety` TOR (Tool Operational Requirement, a term from RTCA DO-330; assumption rows stay assumptions), and `/peak-workflow:plan-project` ships it with the first epic that drives that output. Do not skip this because the user is a hobbyist — they are the people least likely to raise it unprompted.
- **ConOps Section 9 — Glossary:** Draft a table of domain terms and definitions.

### Greenfield Output

1. Create the directory if needed: `docs/product-vision-planning/`
2. Write `docs/product-vision-planning/product-vision.md` following this exact structure:

```markdown
# [Product Name] — Product Vision & Brief

**Document Version:** 1.0
**Date:** [today's date]
**Status:** Draft

---

## 1. Product Name
## 2. Problem Statement
## 3. Target Users
## 4. Vision Statement
## 5. Goals & Success Criteria (MVP)
## 6. MVP Scope Summary
## 7. Out of Scope for MVP
## 8. Key Business Scenarios
## 9. Design Direction
## 10. Data Strategy
## 11. Backlog / Future Vision
```

3. Write `docs/product-vision-planning/concept-of-operations.md` following this exact structure:

```markdown
# [Product Name] — Concept of Operations (ConOps)

**Document Version:** 1.0
**Date:** [today's date]
**Status:** Draft

---

## 1. Purpose & Scope
## 2. Current State ("As-Is")
## 3. Proposed System ("To-Be")
## 4. User Roles & Profiles
## 5. Operational Scenarios
## 6. System Interfaces & Data Flows
## 7. Functional Summary
## 8. Operational Constraints & Assumptions
## 9. Glossary
```
