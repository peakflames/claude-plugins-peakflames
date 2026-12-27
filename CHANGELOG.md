# Changelog — claude-plugins-peakflames

This marketplace bundles independently versioned plugins and scripts, each with its own
changelog. This file only tracks marketplace-level releases; see the linked changelogs
for the history of each component.

| Component | Changelog |
|-----------|-----------|
| [peak-workflow](plugins/peak-workflow/CHANGELOG.md) | Requirements-driven epic workflow |
| [epic-workflow](plugins/epic-workflow/CHANGELOG.md) | Prose-acceptance-criteria epic workflow |
| [peak-media](plugins/peak-media/CHANGELOG.md) | Faceless motion-graphics video and still images |
| [scripts/claude-code-setup](scripts/CHANGELOG.md) | Claude Code status line installer |

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
Versioning follows [Semantic Versioning](https://semver.org/).

---

## [1.13.0] — 2026-12-27

### Added

- **Bundles `peak-media` v0.6.0** — `image-create` makes blog heroes, thumbnails and social cards; videos can carry backdrops and cutouts. See the [peak-media changelog](plugins/peak-media/CHANGELOG.md).

### Fixed

- **Bundles `peak-media` v0.6.0** — contact sheet times no longer hide the top-left corner of each frame.

## [1.12.0] — 2026-12-26

### Added

- **Bundles `peak-media` v0.5.0** — every skill starts with standing rules: re-read after compaction, progress as it goes, a closing recap. See the [peak-media changelog](plugins/peak-media/CHANGELOG.md).

### Changed

- **Bundles `peak-workflow` v3.6.0** — large skills split into files, standing rules in every skill, `wrapup-epic` held to its verifier model. See the [peak-workflow changelog](plugins/peak-workflow/CHANGELOG.md).

### Fixed

- **Bundles `peak-workflow` v3.6.0** — epics start only on merged dependencies; web apps with local accounts get a first administrator; task epics work before any code.

## [1.11.0] — 2026-12-14

### Added

- **Bundles `peak-workflow` v3.5.0** — task epics and platform checks, the `/add` adopt form, capture-requirements Add mode. See the [peak-workflow changelog](plugins/peak-workflow/CHANGELOG.md).
- **Bundles `scripts/claude-code-setup` v0.3.0** — status line shows effort and a prompt-cache countdown, refreshing every 30 s. See the [scripts changelog](scripts/CHANGELOG.md).

## [1.10.0] — 2026-12-13

### Added

- **Bundles `peak-workflow` v3.4.0** — doctor's cleanup plan, run from one session with `continue --all`; narrowing rewords keep IDs. See the [peak-workflow changelog](plugins/peak-workflow/CHANGELOG.md).

## [1.9.0] — 2026-12-11

### Added

- **Bundles `peak-media` v0.4.0** — brand-styled captions and `capture --brand`; build records removed. See the [peak-media changelog](plugins/peak-media/CHANGELOG.md).

### Fixed

- **Bundles `peak-media` v0.4.0** — music hits its loudness target; capture and render robustness fixes; no claude.ai install warnings.
- **Bundles `peak-workflow` v3.3.0** — TOR is defined on first use; skill descriptions fit claude.ai limits. See the [peak-workflow changelog](plugins/peak-workflow/CHANGELOG.md).

## [1.8.0] — 2026-12-09

### Fixed

- **Bundles `peak-workflow` v3.2.0** — `setup` branch protection keeps approvals across new pushes, still requires every review thread resolved, leaves a branch's existing rules alone, and names every rule before Yes (#50). Retired working docs removed. See the [peak-workflow changelog](plugins/peak-workflow/CHANGELOG.md).

## [1.7.0] — 2026-12-09

### Added

- **Bundles `peak-workflow` v3.1.0** — autopilot (proof of concept) runs queued epics unattended; requirements-based testing only, with `/doctor` auditing requirements and tests; tighter Gherkin (outcome form, three new kinds); `status` Left for Later. See the [peak-workflow changelog](plugins/peak-workflow/CHANGELOG.md).
- **Bundles `scripts` v0.2.0** — `autopilot-lab`, the seeded projects and oracle tests used to evaluate autopilot runs. See the [scripts changelog](scripts/CHANGELOG.md).

## [1.6.0] — 2026-11-11

### Added

- **Bundles `peak-media` v0.3.0** — Windows x64 and Linux x64 support (beta) alongside macOS, verified by a 3-OS CI matrix. Breaking: `scripts/setup.mjs` replaces `setup.sh`. See the [peak-media changelog](plugins/peak-media/CHANGELOG.md).

## [1.5.0] — 2026-11-10

### Added

- **Bundles `peak-media` v0.2.0** — adds `/peak-media:web2video` (a page or folder to an MP4 for a named destination, with presets, sign-in and one approval) and breaking `video-capture` changes: `beat()` storyboards and `--out` as the MP4. See the [peak-media changelog](plugins/peak-media/CHANGELOG.md).

## [1.4.0] — 2026-11-10

### Added

- **Bundles `peak-media` v0.1.0** — a new plugin for faceless motion-graphics video from web
  content: narration spine, HyperFrames and live-capture plates, assembly with audio and a brand
  outro. macOS only.

## [1.3.1] — 2026-11-05

### Fixed

- **Bundles `peak-workflow` v3.0.1** — Windows fixes for the `tor-lifecycle` helper (UTF-8 output,
  kept line endings) and step 0002 keeping a wrapped reference-screen note whole.

## [1.3.0] — 2026-11-04

### Changed

- **Bundles `peak-workflow` v3.0.0** — a major release: a requirements lifecycle (amend,
  supersede, retire, pending, uphold), the `tor-lifecycle` helper, and `/peak-workflow:upgrade`.
  2.1 projects must run `/upgrade`; Python 3.11+ required.
- **Bundles the `claude-code-setup` scripts v0.1.1** — setup scripts detect a node that won't
  start. `epic-workflow` v2.5.1 is unchanged.

## [1.2.0] — 2026-10-26

### Changed

- **Bundles `peak-workflow` v2.1.0** — team orientation (epic provenance, "new since you last
  looked", Ready to Start table, epic card before branching, freshness guard) and the RustFS fix
  for local S3. Also bundles `epic-workflow` v2.5.1 and the `claude-code-setup` scripts v0.1.0,
  both unchanged.

## [1.1.0] — 2026-09-16

### Changed

- **Bundles `peak-workflow` v2.0.0** — a major release: shape-driven stack selection, a
  defaults-first `setup`, and design skills invoked in every UI epic. Also bundles
  `epic-workflow` v2.5.1 and the `claude-code-setup` scripts v0.1.0, both unchanged.

## [1.0.0] — 2026-09-02

### Added

- **Initial marketplace release**, bundling `peak-workflow` v1.5.0, `epic-workflow`
  v2.5.1, and the `claude-code-setup` scripts v0.1.0.
