# PeakFlames Claude Code Plugins

[![Discord](https://img.shields.io/badge/Discord-Join%20the%20server-5865F2?logo=discord&logoColor=white)](https://discord.gg/rXzph4Y5B)

A plugin marketplace for [Claude Code](https://docs.anthropic.com/en/docs/claude-code) by PeakFlames.

## Plugins

> **Recommended:** `peak-workflow` is the preferred plugin for new projects. It introduces a
> formal requirements baseline (Gherkin-style TOR requirements — TOR: Tool Operational Requirement, a term from RTCA DO-330) that makes acceptance criteria
> explicit, traceable, and independently verifiable — eliminating the ambiguity of prose
> checklists. From peak-workflow 3.0.0 there is no migration path from `epic-workflow` projects.

> **Upgrading peak-workflow 2.x to 3.0.0:** 3.0.0 adds a requirements lifecycle (amend, retire,
> record a dispute, re-verify) and needs **Python 3.11+**. After updating the plugin, run
> `/peak-workflow:upgrade` once in each project; every other command stops until you do. See
> [Upgrading an existing project](plugins/peak-workflow/README.md#upgrading-an-existing-project).

| Plugin | Description |
|--------|-------------|
| [peak-workflow](plugins/peak-workflow/) ⭐ | Requirements-driven development lifecycle — formal Gherkin TOR requirements serve as the single source of truth for acceptance criteria, test derivation, and verification; Change Records amend, retire, and re-verify them, and versioned upgrades bring older projects forward |
| [epic-workflow](plugins/epic-workflow/) | Structured epic-based project lifecycle — discovery, planning, implementation, and verification using prose acceptance criteria |
| [peak-media](plugins/peak-media/) | Faceless motion-graphics video from a brief or a web page — a narration or beat-grid spine sets the clock, each beat is a plate (HyperFrames motion or slide, or a live recorded page), and assembly adds audio and a brand outro. Also makes still images: blog heroes, thumbnails, social cards. macOS; Windows and Linux in beta |

## Installation

1. Start Claude Code CLI
2. Add the marketplace:
   ```bash
   /plugin marketplace add https://github.com/peakflames/claude-plugins-peakflames.git
   ```
   This tracks the repository's default branch, `main`, which holds released plugin versions only.
   To try unreleased work, add the `develop` branch instead — `…claude-plugins-peakflames.git#develop`
   — and expect it to change without a release.
3. Install your plugin:
   ```bash
   /plugin install peak-workflow
   ```
4. Restart Claude Code

For full documentation, see each plugin's README:
- [peak-workflow/README.md](plugins/peak-workflow/README.md)
- [epic-workflow/README.md](plugins/epic-workflow/README.md)
- [peak-media/README.md](plugins/peak-media/README.md)

## Scripts

- [scripts/claude-code-setup](scripts/claude-code-setup/) — one-line installer for standardized Claude Code usage

## License

MIT
