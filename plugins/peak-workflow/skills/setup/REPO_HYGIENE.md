# setup — Step 7: Audit Repo Hygiene Files

Read before the one confirmation, which needs 7.4 and 7.4b; the rest runs at Step 7. Step numbers with no skill name are setup's; the file map in `${CLAUDE_PLUGIN_ROOT}/skills/setup/SKILL.md` says which file holds each. `code_present` is Step 1's flag, "the confirmation" is Step 3's one confirmation, "the sheet" is the reference sheet `SHAPE_QUESTIONS.md` chose, and "the toolchain table" is in Step 3 of `SKILL.md`.

Contents: 7.1 README.md · 7.2 CHANGELOG.md · 7.3 LICENSE · 7.4 .gitignore · 7.4b Line endings · 7.5 CI Configuration · 7.6 Lockfile · 7.7 Repo Hygiene Summary

---

## Step 7: Audit Repo Hygiene Files

These are the load-bearing repo-root files and CI / build artifacts that mature projects
maintain. Some are safe to stub (prose); others are detect-and-warn only (legal artifacts,
build-system files that must come from the toolchain).

For each item, check the repo root and report `[PASS]` / `[MISS]` / `[WEAK]`.

### 7.1: README.md

Check whether `README.md` exists at the repo root.

- If **present with more than a title** (about two lines of real content): `[PASS] README.md — exists`.
  A title-only README is `[WEAK]`: add the Project Overview line and the Documentation links
  below it, preserving what is there.
- If **missing or empty**: create the stub without asking — it is a default, and the user saw it
  listed in the Step 3 confirmation. Use this template (substitute project name and tech stack
  from CLAUDE.md):

```markdown
# {Project Name}

> {One-line description derived from CLAUDE.md's Project Overview.}

## Install

{Project-type-specific install command. Examples:
 - Python:    `pip install {pkg}` or `uv pip install {pkg}`
 - Node:      `npm install {pkg}` or `bun add {pkg}`
 - Rust:      `cargo install {pkg}`
 - Go:        `go install {module}@latest`
 - .NET:      `dotnet tool install --global {tool}`}

## Quick Start

{One copy-pasteable example exercising the primary use case. For a CLI tool, show a
common invocation and its expected output. For a web app, show how to start it locally
and what URL to open. For a library, show a minimal `import` and call.}

## Documentation

- [Architecture](docs/architecture.md)
- [Design Notes](docs/design-notes.md)
- [Requirements](docs/requirements/) — TOR requirements baseline
- [Implementation Plan](docs/implementation-plan/) — epic registry; run `/peak-workflow:status` for the dashboard

## Development

See [CLAUDE.md](CLAUDE.md) for the project's development workflow conventions and
[CONTRIBUTING.md](CONTRIBUTING.md) (if present) for contributor guidelines.

## License

See [LICENSE](LICENSE).
```

### 7.2: CHANGELOG.md

Check whether `CHANGELOG.md` exists at the repo root.

- If **present**: `[PASS] CHANGELOG.md — exists`.
- If **missing**: create a [Keep a Changelog](https://keepachangelog.com/) stub without asking —
  the Release Protocol default already committed the project to one. Generate:

```markdown
# Changelog

All notable changes to this project are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
This project adheres to [Semantic Versioning](https://semver.org/).

---

## [Unreleased]

### Added
### Changed
### Fixed

---

## [0.1.0] — UNDER DEVELOPMENT

Initial development.
```

### 7.3: LICENSE

Check whether `LICENSE` (or `LICENSE.md`, `LICENSE.txt`) exists at the repo root.

- If **present**: `[PASS] LICENSE — exists`.
- If **missing**: do NOT auto-generate. Auto-creating legal documents is unsafe — the
  project's license choice carries legal weight and may depend on org policy, dependency
  licenses, or commercial intent. Print a `[MISS]` warning with this guidance:

  > LICENSE is missing. Without one, others legally cannot use, copy, or modify the code.
  > Common open-source choices: MIT (permissive, short), Apache-2.0 (permissive with
  > patent grant), BSD-3-Clause (permissive). For internal/proprietary projects, add a
  > `Copyright {year} {holder}. All rights reserved.` notice. Add a LICENSE file at the
  > repo root before publishing.

### 7.4: .gitignore

Run this check **before the Step 3 confirmation** (like Step 8) so any entries to append are listed
there. Editor-preference entries (`.vscode/`, `.idea/`) are never listed or appended.

Check whether `.gitignore` exists at the repo root.

- If **missing entirely** and `code_present = false`: report `[N/A] .gitignore — no code yet;
  the walking-skeleton epic creates it for the stack`. Nothing to do now.
- If **missing entirely** and `code_present = true`: print `[MISS] .gitignore — file missing`. Recommend creating
  one from a tech-stack-appropriate template (e.g., GitHub's gitignore templates at
  `https://github.com/github/gitignore`). Do NOT auto-generate — the right template
  depends on the full toolchain.
- If **present**: do a lightweight content audit. Verify the following high-signal entries
  are present (or equivalent patterns):
  - `.env` (and variants like `.env.local`, `.env.*.local`)
  - Build / dependency artifact directories appropriate to the tech stack:
    - Node: `node_modules/`, `dist/`, `build/`
    - Python: `__pycache__/`, `*.pyc`, `.venv/`, `venv/`, `dist/`, `build/`, `*.egg-info/`
    - Rust: `target/`
    - Go: build outputs (project-specific)
    - .NET: `bin/`, `obj/`
  - OS files: `.DS_Store`, `Thumbs.db`

  For each missing high-signal entry, report `[WEAK] .gitignore — missing entries: {list}`
  and append them only if the Step 3 confirmation listed them and the user did not strike
  them — projects often intentionally exclude or include patterns, so never append an entry the
  user was not shown.

  **shadcn stacks:** also check that no pattern excludes `.claude/skills/`, `skills-lock.json`, or `.mcp.json` (e.g. a
  bare `.claude/` line) — Step 9.0 commits them. List a fix in the confirmation that narrows such a
  pattern to `.claude/settings.local.json`, which stays ignored.

### 7.4b: Line endings (.gitattributes)

Run with 7.4, before the Step 3 confirmation. Git for Windows checks text out with CRLF by
default, and formatters (Biome, Prettier, Ruff), linters and peak-workflow's own scripts expect
LF, so a Windows checkout without an LF rule fails its lint for no real reason. Every project type
gets the rule, because a teammate or a later machine may be on Windows.

Check the repo-root `.gitattributes` for a line that sets `eol=lf` on `*` (e.g. `* text=auto eol=lf`).

- **Present:** `[PASS] .gitattributes — line endings pinned to LF`.
- **Missing** (no file, or no such line): `[MISS] .gitattributes — line endings not pinned`. List
  in the Step 3 confirmation *"I'll pin line endings to LF so the project checks out the same on
  Windows"*, and on a confirmed setup add these lines to `.gitattributes` (creating it when
  absent, keeping any existing lines):

  ```
  # Same line endings on every machine (Git for Windows checks text out as CRLF by default).
  * text=auto eol=lf
  *.bat text eol=crlf
  *.cmd text eol=crlf
  ```

  Then, in a repository that has commits, `git add --renormalize .`, so the setup commit also carries any file that was committed
  with CRLF. After the setup commit, on a Windows checkout of existing code, refresh the working
  tree to LF: `git rm -rq --cached . && git reset -q --hard` (safe only on the clean tree right
  after that commit; never with uncommitted changes).

### 7.5: CI Configuration

Check whether any of these exist:
- `.github/workflows/*.yml` (GitHub Actions)
- `.gitlab-ci.yml` (GitLab CI)
- `.circleci/config.yml` (CircleCI)
- `azure-pipelines.yml` (Azure Pipelines)
- `bitbucket-pipelines.yml` (Bitbucket Pipelines)
- `Jenkinsfile` (Jenkins)

If **at least one is present**: `[PASS] CI configuration — detected ({which})`.

If **none present** and `code_present = false`: report `[N/A] CI configuration — no code yet;
the walking-skeleton epic sets up CI` and skip the guidance below.

If **none present**, `code_present = true`, and the `**Not decided yet:**` line lists CI: report
`[N/A] CI configuration — the walking-skeleton epic adds it (provider confirmed with you first)`
and skip the guidance below.

If **none present** and `code_present = true` otherwise: print `[MISS] CI configuration — no pipeline detected`. Do NOT
auto-create — CI configuration is platform-specific and depends on the team's CI provider,
secrets, and policies. Print this guidance:

> No CI pipeline detected. CI that runs tests on every PR is the highest-leverage quality
> investment a project can make — it catches regressions before they reach `develop` /
> `main`. Recommended baseline:
> - Run the test suite on every pull request to `develop` and `main`
> - Run linting / formatting checks on every pull request
> - Cache dependencies between runs
>
> Add a CI pipeline using your team's CI provider before merging significant work.

### 7.6: Lockfile

Check for a lockfile appropriate to the tech stack declared in CLAUDE.md:
- Node.js: `package-lock.json` | `yarn.lock` | `pnpm-lock.yaml` | `bun.lock` | `bun.lockb`
- Python: `poetry.lock` | `uv.lock` | `Pipfile.lock` | `requirements.txt` with pinned `==` versions
- Rust: `Cargo.lock`
- Go: `go.sum`
- .NET: `packages.lock.json` (NuGet locking enabled)
- Ruby: `Gemfile.lock`
- PHP: `composer.lock`

If **lockfile present**: `[PASS] Lockfile — {filename} present`.

If **lockfile missing** and `code_present = false`: report `[N/A] Lockfile — no code yet; the
walking-skeleton epic's first install creates it` and skip the guidance below.

If **lockfile missing** and `code_present = true`: print `[MISS] Lockfile — none found for
{stack}`. Do NOT auto-create — lockfiles must be generated by the package manager
(`npm install`, `poetry lock`, `cargo build`, etc.). Print this guidance:

> No lockfile found. Without one, `dev`/`prod` parity is at risk — different developers and
> CI runs may resolve different transitive dependency versions, producing flaky behavior.
> Generate the lockfile by running the package manager's install command, then commit it.
> For example:
> - Bun: `bun install` (creates `bun.lock`) — commit it
> - Node.js: `npm install` (creates `package-lock.json`) — commit it
> - Python (Poetry): `poetry lock` — commit `poetry.lock`
> - Python (uv): `uv lock` — commit `uv.lock`
> - Rust: `cargo build` (creates `Cargo.lock`) — commit it for binaries (libraries omit)
> - .NET: set `<RestorePackagesWithLockFile>true</RestorePackagesWithLockFile>` (e.g. in
>   `Directory.Build.props`), run `dotnet restore`, commit every `packages.lock.json`

### 7.7: Repo Hygiene Summary

Print a final checklist:
```
[PASS / MISS / WEAK] README.md
[PASS / MISS / WEAK] CHANGELOG.md
[PASS / MISS]        LICENSE
[PASS / MISS / WEAK / N/A] .gitignore
[PASS / MISS]        .gitattributes (LF)
[PASS / MISS / N/A]  CI configuration
[PASS / MISS / N/A]  Lockfile ({stack-specific filename})
```

For each `MISS` / `WEAK` not yet resolved, repeat the recommendation with the file path
and the next action. The user is responsible for the legal / build-system items
(LICENSE, CI config, lockfile); `/peak-workflow:setup` does not auto-create them.
