# setup — Step 9.2: Publish to GitHub

Read at Step 9.2. "The reminders" are Step 9.3. Step numbers with no skill name are setup's; the file map in `${CLAUDE_PLUGIN_ROOT}/skills/setup/SKILL.md` says which file holds each. `code_present` is Step 1's flag, "the confirmation" is Step 3's one confirmation, "the sheet" is the reference sheet `SHAPE_QUESTIONS.md` chose, and "the toolchain table" is in Step 3 of `SKILL.md`.

Contents: Already has a remote · No remote (the two questions) · Get `gh` ready · Pick the owner · Create and push · Default branch · Protect · Verify · Record it

---

### 9.2: Publish to GitHub (asked)

**Already has a remote.** If `git remote get-url origin` succeeds, do not create anything. When
`gh` is installed and authenticated and the remote is on GitHub, read
`gh repo view --json defaultBranchRef,viewerPermission`. If the default branch is already `develop`,
report it and skip to the reminders. Otherwise the repository is probably shared, and changing its
default branch changes it for everyone — ask once via `AskUserQuestion`:
`"This repository's default branch on GitHub is <branch>. Switch it to develop and protect main and develop?"`
— options `["Yes — switch and protect", "No — leave GitHub as it is"]`. The Yes option's
description names every rule in plain words: *"A pull request and 1 approval to change `main` or
`develop`. Approvals stay when new commits are pushed. Every review comment must be resolved. No
force-push or deletion. Admins can skip these rules. A branch that already has its own rules is
left as it is."* On Yes, push `develop`
(the answer is the consent for that push), then follow *Default branch* and *Protect* below —
only when `viewerPermission` is `ADMIN`; otherwise print those commands for an administrator to
run and continue. A remote that is not on GitHub (GitLab, Azure DevOps, a bare server), or a
machine without a signed-in `gh`, gets `[N/A] GitHub — existing remote <url> left as it is`; do
not install `gh` for it.

**No remote.** Ask once, both questions in a single `AskUserQuestion` call. Use the repository
directory's name, slugified, as `<name>`:

- Question 1: `"Put this project on GitHub now, as <name>? It's how you back it up and share it."`
  Options: `["Yes — in my organization's GitHub", "Yes — in my personal GitHub account", "Not now — keep it on this computer"]`.
  Each Yes option's description says that `main` and `develop` are protected next, and lists the
  rules in the same plain words: *"Then protects `main` and `develop`: a pull request and 1
  approval to change them. Approvals stay when new commits are pushed. Every review comment must
  be resolved. No force-push or deletion. Admins can skip these rules."*
- Question 2: `"Who should be able to see it?"`
  Options: `["Only people I invite (private) (Recommended)", "Everyone in my organization (internal)", "Anyone on the internet (public)"]`

**Not now** ends this sub-step: report `[N/A] GitHub — not published; run /peak-workflow:setup
again to publish` and skip to the reminders. Ignore Question 2. Internal needs an organization on
GitHub Enterprise; if the user picked it with a personal account, say so and use private.

**Get `gh` ready.** Publishing uses the GitHub CLI.

1. `command -v gh`. If it is missing, say in one sentence that you are installing the GitHub
   command-line tool to publish the project, then install it with the platform's package manager:
   macOS `brew install gh`; Windows `winget install --id GitHub.cli -e`; Fedora
   `sudo dnf install gh`; Debian/Ubuntu `sudo apt install gh`. A command needing `sudo`, or a
   machine with no package manager, is the user's to run — ask them to type `! <command>` (or
   follow https://github.com/cli/cli#installation) and wait. If `gh` still cannot be installed,
   report `[MISS] GitHub — gh not installed; nothing published` and skip to the reminders — setup
   is otherwise complete.
2. `gh auth status`. If not signed in, `gh auth login` is interactive: ask the user to type
   `! gh auth login`, choose GitHub.com (or their company's GitHub Enterprise host) and sign in
   through the browser, then say when it is done. Re-check before continuing.
3. **Host.** If `gh auth status` lists more than one host, ask which one this project belongs on,
   and prefix every `gh` command below with `GH_HOST=<host>`.

**Pick the owner.**
- *Personal account:* `gh api user --jq .login`.
- *Organization:* `gh api user/orgs --jq '.[].login'`. One organization → use it and say so. Several
  → ask which via `AskUserQuestion` (up to four as options; "Other" takes a name). None → say that
  this GitHub account belongs to no organization, and ask whether to use the personal account or
  stop. An organization that restricts who may create repositories, or that uses single sign-on
  the token has not been authorized for, makes the create step fail — relay GitHub's message
  (it names the page to fix it on) and offer the personal account or stop.

**Create and push** — the user's Yes in Question 1 is the consent for every push in this sub-step:

```bash
gh repo create <owner>/<name> --private|--internal|--public --source . --remote origin \
  --description "<the first sentence of the Project Overview>"
git push -u origin main develop
```

If `<owner>/<name>` already exists, stop and ask for a different name — never push into an
existing repository.

**Default branch:**

```bash
gh repo edit <owner>/<name> --default-branch develop
```

**Protect** `main` and `develop` — the same rules on both. `enforce_admins: false` is what lets
administrators bypass. `dismiss_stale_reviews: false` keeps an approval when new commits are
pushed; `required_conversation_resolution: true` still makes every review thread be resolved.

**Leave existing rules alone.** Before protecting a branch, check whether rules already apply to
it. The PUT below **replaces** a branch's classic protection, so it must never run over rules the
repository already has:

```bash
gh api "repos/<owner>/<name>/rules/branches/$branch" --jq length   # more than 0 = a ruleset applies (org rulesets too)
gh api "repos/<owner>/<name>/branches/$branch/protection" >/dev/null 2>&1 && echo has-classic-protection
```

If either check finds rules, skip that branch: report
`[N/A] Branch protection — <branch> already has its own rules; left as it is`, and protect only
the other branch. A brand-new repository has no rules, so this matters only on the *Already has a
remote* path. For each branch with no rules:

```bash
gh api -X PUT "repos/<owner>/<name>/branches/$branch/protection" --input - <<'JSON'
{
  "required_status_checks": null,
  "enforce_admins": false,
  "required_pull_request_reviews": {
    "dismiss_stale_reviews": false,
    "required_approving_review_count": 1
  },
  "restrictions": null,
  "required_linear_history": false,
  "allow_force_pushes": false,
  "allow_deletions": false,
  "required_conversation_resolution": true
}
JSON
```

A private repository on a free GitHub plan cannot have branch protection — the call returns 403
with a message about upgrading or making the repository public. That is not a setup failure:
report `[WARN] Branch protection — not available for a private repository on this GitHub plan`,
explain it in one plain sentence, and continue. Any other error: relay it and continue.

**Verify** (skip the protection reads for a branch left as it is):

```bash
gh api repos/<owner>/<name> --jq .default_branch                                       # develop
gh api repos/<owner>/<name>/branches/develop/protection --jq .enforce_admins.enabled   # false
gh api repos/<owner>/<name>/branches/develop/protection \
  --jq .required_pull_request_reviews.dismiss_stale_reviews                             # false
gh api repos/<owner>/<name>/branches/develop/protection \
  --jq .required_conversation_resolution.enabled                                        # true
```

**Record it.** Add one line to the Git Workflow section of `CLAUDE.md`, reflecting what actually
happened:

```markdown
**Remote:** https://github.com/<owner>/<name> (<visibility>) — default branch `develop`; `main` and
`develop` protected (pull request with 1 approval (kept across new pushes), all review threads
resolved, no force-push, no deletion; admins may bypass).
```

(or `— branch protection not available on this plan` in place of the protection clause). A branch
left as it is reads `` `develop` protected by its own existing rules (left as it is) `` in place of
its part of the clause. If a
branch was protected, also add the *Protection note* (Release Protocol in `${CLAUDE_PLUGIN_ROOT}/skills/setup/CLAUDE_SECTIONS.md`)
to the Release Protocol section. Commit on `develop` as
`chore: record GitHub remote`, and `git push`. That push goes through the administrator bypass;
GitHub printing *"Bypassed rule violations"* is expected and confirms the bypass works. On
`develop` left as it is, its own rules decide; if they refuse the push, relay GitHub's message and
leave the commit for the user to land through a pull request.

Report `[PASS] GitHub — published to <url>, default branch develop, main and develop protected`
(or the `[WARN]` variant, or name a branch left as it is).
