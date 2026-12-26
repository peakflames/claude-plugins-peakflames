# setup — Step 3: the shape questions, sign-in, and the stack they choose

Read under Tech Stack, before any stack is offered, for a Web app, Service or API, Desktop app, or Hybrid; and by discover Step 4.5, for changed answers. Step numbers with no skill name are setup's; the file map in `${CLAUDE_PLUGIN_ROOT}/skills/setup/SKILL.md` says which file holds each. `code_present` is Step 1's flag, "the confirmation" is Step 3's one confirmation, "the sheet" is the reference sheet `SHAPE_QUESTIONS.md` chose, and "the toolchain table" is in Step 3 of `SKILL.md`.

Contents: Shape questions · If question 2 is yes (separate accounts, provider answers, Deferred mode) · Every sign-in yes (items 1–5) · Route on the answers (which reference sheet) · Record the answers (the `**Product shape:**` block, dropped rows, the Stack Summary)

---

**Shape questions — ask before offering any stack.**

A project type does not determine a stack on its own: a Web app that stores everything in the
browser and a Web app with accounts and file uploads share almost no layers. Ask these five
questions **before** reading any sheet, for project type **Web app** or **Hybrid with a web UI**.

Ask them in plain language and assume the user has never deployed software. Do not use the words
client-side, backend, database, authentication, or object storage in the questions — those are
the answers, not the questions. Ask all five as one block and accept one combined answer.

| # | Ask it like this | What a "yes" pulls in |
|---|---|---|
| 1 | "If someone uses this on their laptop and later opens it on their phone, should they see the same information — or is it fine for it to live only on the device they used?" | Server, database, migrations, container |
| 2 | "Will people need to sign in? Does anyone other than them ever see their information?" | Auth, sessions, per-user access rules |
| 3 | "Will people attach photos, PDFs, or other files?" | Object storage, presigned uploads, local S3 |
| 4 | "Does anything on screen need to update by itself while they are watching — like a message arriving from someone else?" | Live updates — a broadcast stream, long-lived connections |
| 5 | "Does the product need to keep any password or key of its own secret from the people using it?" — **skip this one and record "yes — implied by sign-in / file uploads" if question 2 or 3 was yes**; it is a consequence of those answers, not an independent choice, and a lay "no" here is simply wrong | Server — a browser-only app cannot hold a secret |

If the user is unsure on questions 1, 3 or 4, treat it as **no** and say so plainly: *"I'll assume
no for now — every one of these is easier to add later than to carry unused."* Adding a server to
a browser-only app is a bounded migration the static sheet's Growth Path describes (it rates the
move Medium, not free); carrying an unused storage and streaming layer through every epic is not.

**Question 2 is the exception: unsure means yes.** "No" there selects a stack with no access
control at all, so guessing wrong is only cheap in one direction. If the user hesitates, re-ask
with a concrete example — *"Will a manager, a colleague, or an administrator ever need to open
something another person entered?"* — and take a maybe as a yes.

**If question 2 is "yes", ask two follow-ups.** Sign-in is the answer most likely to stall a
project: an organization's identity provider is usually someone else's decision, behind an IT
approval the user cannot give during a planning session.

- *Provider:* "Do you already know how people will sign in — a provider your organization has
  approved, such as Microsoft, Google, or Okta — or is that still to be worked out? Or is an email
  address and a password all you want?"
- *Roles:* "Will different people be able to do different things — for example, some only look,
  some enter the work, and others review or approve it?"

**Separate accounts, or just a name on each record?** Before treating question 2 as "yes", ask one
clarifier: *"Does each person need their own private sign-in, or is it enough to note who entered
something — for example by typing their initials?"* Noting who entered something is an
**attribution field**, not sign-in. People who share one computer and one login, or who only
receive an exported file, do not "see the data" in the sense question 2 means. Record
`no — attribution only (entered-by field)` and route as a "no" (Important Reminders records the
field so discovery turns it into a requirement). Only separate accounts is a "yes" here —
*seeing the same data from another device* is question 1's to answer, never re-asked under
question 2. **"Unsure" means yes only about separate accounts.** A "maybe later" about another
computer or device follows question 1's rule (unsure means no) and is recorded as a growth note in
the shape block, not as sign-in.

A "yes" to question 2 routes to the web-app sheet either way, and a Desktop app with a "yes"
becomes a Hybrid with the web sheet's service layers. When `code_present = true` or a required
platform skipped the sheets, it adds the sign-in layers to that stack instead. Once anyone other than the owner can see the data from another
device, the rule about who sees what has to be enforced somewhere the person cannot edit, which
means a server. Deferring the provider does not restore the static sheet — say this plainly rather
than letting the user infer that deferral keeps the project small.

| Provider answer | What goes in the stack |
|---|---|
| Named and approved | The sheet's auth layer with that provider enabled (the web sheet's 6.3 shows Google and Microsoft; for any other provider, such as Okta, the sheet has no recipe — the skeleton configures it from the provider's own documentation, and if that cannot be done there, use Deferred mode and record the provider as the candidate). Record the provider in the Tech Stack table. Tests still sign in through the email-and-password test helper; the provider round-trip is verified by hand against the real tenant. **Ask who signs in:** only people inside the organization (*org-only* — restrict to the organization's domain), or outsiders too — volunteers, customers (*mixed audience* — no domain restriction; the organization's role, e.g. coordinator, is granted only to accounts the provider verifies as inside the organization's domain; outsiders may use the same provider with a personal account or email and password). Record the mode next to the provider. |
| A vendor is likely but unconfirmed — *"I think we use Microsoft, I'd have to ask IT"* | **Deferred mode** below, and record the candidate and who confirms it. Hand the user the one question to ask: *"Are we on Microsoft Entra ID, and can we register an application?"* A named vendor usually turns the later work into a configuration change, not a rebuild — do not discard the hint. |
| Still to be worked out, or "I don't know" | **Deferred mode** below. |
| An email address and a password is all they want — no organization stands behind the product | **Local accounts only:** record `Auth: local accounts only` in the Tech Stack table. Nothing is deferred: items 1–3 below, no items 4 and 5, no later epic. |

**Deferred mode — local accounts now, the organization's sign-in later.** Defer *who vouches for
the identity*. Never defer authentication itself, and never defer *who owns the data*. Ownership is
the half that is ruinous to retrofit — it means migrating every table and rewriting every query
later — and a hand-built sign-in placeholder is never the answer, because the sheet already ships
a real one.

**Do not build a sign-in stub.** The web sheet's auth layer (Better Auth) supports email and
password out of the box, with real password hashing, real session cookies, and a real test helper.
Email-and-password accounts need no IT approval, no tenant, and no provider decision — so the
project gets *real authentication from the first epic*, and the organization's provider is added
later as an additional method against the same user and session tables. A fake identity module
would be more work, less safe, and would make every later access-control test meaningless.

**Every sign-in "yes" — named provider, local accounts only, or deferred — records items 1–3 below** and writes the
greppable line `**Access rule:** owner-or-permitted-role` in the `**Product shape:**` block. Other
skills key their access-control TORs, skeleton work, and wrapup gate on that line, so keep it
verbatim. It also appends the *Sign-in projects only* reminders to `CLAUDE.md`'s Security Baseline
when they are not there (`${CLAUDE_PLUGIN_ROOT}/skills/setup/CLAUDE_SECTIONS.md`).
**Deferred mode adds items 4 and 5.**

1. **Authentication is real from the first epic** — the sheet's auth layer, with email and password
   enabled at least for tests. No placeholder, no bypass, no "anonymous in development" default.
2. **Ownership is built now.** Every record carries an owner, and every read and write goes through
   one access rule. The rule is *owner, or a role the product grants access to* — not owner-only.
   A product that answered question 2 "yes" because someone else reviews the work needs that
   someone else to be able to read it; an owner-only filter makes the product's reason for
   existing impossible.
3. **Roles are modelled now if the roles follow-up was yes** — name the actual roles the user gave
   (e.g. *inspector*, *supervisor*), a role field on the account, and one permission helper every
   route calls. Write down what each role may read and may change; that sentence is what the
   access rule in item 2 implements.
4. **The organization's provider is added, not swapped in.** It becomes an extra sign-in method on
   the same accounts. Plan for what it actually brings: a callback route, the provider's own
   session configuration, mapping directory groups onto the roles from item 3, and updating the
   end-to-end sign-in helper. It is not a one-module change.
5. **The deferral is an open decision**, recorded in the Tech Stack table as a row whose text
   begins with the exact greppable string `Auth: local accounts now, org SSO deferred` — other
   skills match on that string, so keep it verbatim — followed by the candidate provider and who
   confirms it, when the user named one. Write the same decision into `docs/design-notes.md`
   (setup: at Step 6), as the *Organization Sign-In Deferred* section in
   `${CLAUDE_PLUGIN_ROOT}/skills/setup/DOC_STUBS.md`.
   `/peak-workflow:plan-project` turns it into its own epic.

In Deferred mode, tell the user, in plain language, what this does and does not buy: *"You can build and use the
whole product this way — people will sign in with an email address and a password, which is real
security, not a placeholder. Connecting it to your organization's own sign-in is a separate piece
of work later, usually a week or more with your IT people involved. Doing it this way means you
are not blocked on them now; it does not make that work smaller."*

**Route on the answers, not on the project type alone.** Two things skip every sheet, whatever
the answers: `code_present = true` (the code is the stack — see *Existing projects* in `SKILL.md`), and a
required language or platform no sheet uses (take its toolchain-table row). The shape answers are
still recorded in both cases; they decide which layers the project needs.

| Answers | Reference sheet — read its Section 2 before offering a stack |
|---|---|
| Web app, **all five "no"** | `${CLAUDE_PLUGIN_ROOT}/references/bun-static-spa-stack.md` — browser-only SPA, data in IndexedDB, deployed to GitHub Pages |
| Web app, **any "yes"** | `${CLAUDE_PLUGIN_ROOT}/references/bun-web-app-stack.md` |
| **Service or API** | `${CLAUDE_PLUGIN_ROOT}/references/bun-web-app-stack.md` (same sheet; skip Section 7 Frontend Wiring and the SPA half of Section 8). Ask questions 2–4 phrased for callers — *"Must callers identify themselves?"*, *"Will callers upload files?"*, *"Must callers be told about changes as they happen?"* |
| **Desktop app** | `${CLAUDE_PLUGIN_ROOT}/references/bun-electron-desktop-stack.md` — ask questions 1–3 (question 1 as *"…on another computer?"*) and record Q6; a "yes" to any of 1–3 means the desktop app also needs the web sheet's service layers, which makes it a Hybrid |
| **Hybrid** | The sheet matching the primary interface, plus the other sheet's layers for the secondary one |
| **CLI tool / Library / Embedded** | No sheet, and no shape questions — the toolchain table |

Paths are relative to the installed plugin, not the user's repository. If `${CLAUDE_PLUGIN_ROOT}`
does not resolve in this session, locate the sheet under the plugin's own `references/` directory
— do not proceed from memory.

**Record the answers, not just their consequences.** Write the block verbatim in this shape above
the Tech Stack table — `/peak-workflow:discover` Step 4.5 reads it back by these fixed labels, so
keep `Q1:`–`Q5:` even when an answer is short. A question not asked for this project type is
written `not asked (<type>)`, never left out. `Q6` appears for Desktop apps only. CLI tool,
Library, and Embedded projects get no shape questions and **no `**Product shape:**` block at all**.

```markdown
**Product shape:** (questions asked by `/peak-workflow:setup` before the stack was chosen)

- **Q1 Same information on another device:** [yes / no / not asked (<type>)] — [in the user's own words]
- **Q2 Sign-in, or others see the data:** [yes / no / no — attribution only (entered-by field)] — [in the user's own words]
  - **Sign-in:** [named provider — org-only (domain X) / mixed audience (org domain X) / `Auth: local accounts only` / `Auth: local accounts now, org SSO deferred` — candidate: X, confirmed by: Y]
  - **Roles:** [no / the actual role names and what each may read and change]
  - **Access rule:** owner-or-permitted-role
- **Q3 File attachments:** [yes / no / not asked (<type>)] — [in the user's own words]
- **Q4 Updates on screen without the person acting:** [yes / no / not asked (<type>)] — [in the user's own words]
- **Q5 Product holds a secret of its own:** [yes / no — "yes, implied by Q2/Q3" when either was yes / not asked (<type>)]
- **Q6 Internet on the computers it runs on:** [yes / no] — Desktop app only
- **Growth notes:** [anything answered "maybe later", e.g. "maybe a second PC later" — not built now]
```

The three indented lines under Q2 are written only when Q2 is "yes". Any Stack Summary row the
answers drop is written into the table as `N/A — <reason> (shape Q<N>)` rather than omitted. `/peak-workflow:plan-project`
reads the Stack Summary as a completeness checklist for the walking skeleton, so a row that is
simply absent reads as an oversight, while `N/A — no file uploads (shape Q3)` reads as a
decision.

On the web sheet the rows each answer drops are: Q2 "no" → Auth; Q3 "no" → Object storage and
Local S3; Q4 "no" → Live updates; Q5 "no" → Secrets (only reachable when Q2 and Q3 are also "no"). Email delivery follows Auth (sheet 2.1): it is dropped only when sign-up is not public and the product sends no mail of its own.
Per-request streaming is marked `N/A — no streamed responses` unless the product streams a long
generated reply (an AI answer, a report being written). A Service or API marks the frontend rows
(Frontend build, UI, Styling, Icons, Client state, Routing)
`N/A — no user interface (Service or API)`.
On the desktop sheet: Q6 "no" → Auto-update. Each sheet with a **Section 2.1 Dropping a
layer** lists what else leaves with the row — `plan-project` applies it. Not every "no" maps onto
a row — the static sheet has already excluded the server layers, and a Q1 "no" on the web sheet
removes nothing. Where there is no row to mark, the `**Product shape:**`
block **is** the record; do not invent a row to carry the `N/A`.

Read the matching sheet's **Section 2 Stack Summary** and take that table as the stack, with any
shape-dropped rows already marked `N/A`. Do not invent, substitute, or "modernize" a pick, and
do not paraphrase from memory — the sheet is the single source of truth. The stack is shown to
the user in the confirmation as a few short plain lines (where it
runs, where data lives, how people sign in, how it is checked — technical names in parentheses),
not as its own question and not as one line per layer. Record the accepted picks in
`CLAUDE.md`'s Tech Stack table, and note in the section which sheet it came from so
`plan-project` can read the same one. **A provider that costs money is written as a decision still to
make:** when the sheet leaves the concrete provider open — the web sheet's Hosting row and, when
kept, its Email delivery row — the Tech Stack row carries the sheet's pick as the candidate and
ends `— TBD — set by the walking-skeleton epic (provider confirmed with the user)`, so `plan-project`
lists it in the skeleton and `start-epic` asks which provider before anything is bought. A row the
sheet already settles at no cost (the static sheet's GitHub Pages hosting) is written as decided.
Sections 3 (Repository Layout), 4 (Configuration Files),
and the later sections are for `plan-project` to apply when it builds the walking skeleton —
not to be dumped into the conversation here.
