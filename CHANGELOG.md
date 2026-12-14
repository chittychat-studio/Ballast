# Changelog

All notable changes to Ballast are listed here, newest first. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/). A catalog row that caused harm and was switched to
`disabled` is noted here too (see [SAFETY.md](SAFETY.md)).

## [Unreleased]

Nothing yet.

## [0.1.11] - 2026-12-14

### Changed

- **The plugin folder has no images any more.** Claude's plugin directory cannot check images automatically, and
  for publishers that are not Verified organizations it refuses any text change in a plugin that bundles one: that
  refused 0.1.10. The icon `plugin/ballast-icon.png` and every reference to it (both manifests and the README) are
  removed, so the plugin is text and JSON only and text updates can pass. The logo in `dashboard/` is unchanged.
  This is the directory update that carries 0.1.5 to 0.1.10.
- The install instructions and the manifests point at `v0.1.11`.

## [0.1.10] - 2026-12-14

### Fixed

- **The privacy and safety claims now match what Ballast does.** The plugin README, the OpenAI listing text and
  PRIVACY.md still said Ballast "fetches nothing from the web", written before 0.1.6 added the opt-in check for a
  newer release. Claude's plugin directory refused 0.1.9 for that contradiction. They now say that the only web
  request is that check, made only after the user says yes, to GitHub, sending nothing about the computer, and
  PRIVACY.md lists it, and the dashboard artifact's Send to Claude button, among what can leave the computer.
- The install instructions and the manifests point at `v0.1.10`.

## [0.1.9] - 2026-12-14

### Fixed

- **The icon is back at `plugin/ballast-icon.png`, byte for byte the one in the live 0.1.4.** Claude's plugin
  directory cannot check images automatically, so it accepts only an image that is unchanged from the live version;
  moving it in 0.1.8 made it a new, unchecked file and the version was refused. This is the one directory update
  that carries 0.1.5 to 0.1.8.
- The install instructions and the manifests point at `v0.1.9`.

## [0.1.8] - 2026-12-14

### Changed

- **The plugin's entry file is now `plugin/start.md`** (it was `plugin/AGENTS.md`). Claude's plugin directory now
  refuses plugins that ship an `AGENTS.md` or `CLAUDE.md` from publishers that are not Verified organizations, which
  blocked 0.1.5 to 0.1.7 there. The rules inside are unchanged. The `AGENTS.md` at the root of a clone still
  points agents to the right file.
- The plugin icon moved to `plugin/.claude-plugin/icon.png`. Undone in 0.1.9.
- The install instructions and the manifests point at `v0.1.8`. This one directory update carries everything
  from 0.1.5, 0.1.6 and 0.1.7.

## [0.1.7] - 2026-12-14

### Fixed

- **Dashboard pane buttons.** Send my choices and Refresh could time out after 10 seconds while Claude was busy,
  because the press waited for the new turn to start. The press now hands the request to Claude and returns at
  once; the request still starts as soon as Claude is free.

### Changed

- The install instructions and the manifests point at `v0.1.7`.

## [0.1.6] - 2026-12-14

### Added

- **Choose inside the app you are using, no copying.** The dashboard order is now: a pane beside the chat (Claude
  Code), an artifact with a **Send my choices to Claude** button (Claude desktop, Cowork, claude.ai, where the app
  lets a page send a comment to Claude), or the chat itself with a multiple-choice prompt. Your ticks reach the agent
  as a message; it still re-checks each item and asks you before deleting it.
- **The Ballast dashboard pane**, an optional add-on for Claude Code ([addons/ballast-dashboard](addons/ballast-dashboard)):
  speedometer dials for disk, memory and graphics memory, a pie of where your disk goes, bar charts of space by tool
  and of the AI tools running, and tick boxes. Install it from this repository's marketplace with
  `/plugin install ballast-dashboard@ballast`. It is code, so it is not part of the text-only `ballast` plugin.
- **New version notice (opt-in).** At the start of a session the agent asks whether it may check GitHub for a newer
  release. With a yes it reads only the latest release number and description, and if there is a newer one says
  "Ballast <version> is available", with a short summary of what is new and the one step to update. It never
  downloads, runs or follows anything from that description.
- Each GitHub release now carries its changelog section as its description.

### Changed

- **Once you approve an item, the agent deletes it itself** under its own permission prompt, instead of handing you
  a command to run. It gives you a command only for what needs administrator rights, what you chose not to allow,
  or when it has no shell ([permissions.md](plugin/permissions.md), "Once approved, you do it").
- The artifact spec adds the charts: dials, the disk pie and the bar charts.
- The install instructions and both plugin manifests point at `v0.1.6`.

## [0.1.5] - 2026-12-14

### Added

- **The dashboard as an artifact in the chat.** In Claude desktop, Cowork and claude.ai the agent now shows the
  dashboard as an interactive artifact next to the conversation, built from the data it measured, so a plugin
  install gets the full dashboard without any web page in the plugin. [dashboard.md](plugin/dashboard.md) says what
  it shows and the rules it must keep: data first, from this session's measurements only; no network requests;
  names and paths shown as plain text; no delete, stop or run buttons; Clear only for Green and Yellow; the only
  output is a message the user copies back, which the agent still checks against its own list.
- **Vitals**, only what Ballast measures and can change: free disk space, memory in use (with a pressure word), graphics
  memory, and the AI tools still running, grouped (Claude Code sessions, MCP servers, headless browsers, dev servers,
  local model runners) with their count and memory. After a cleanup each figure shows its value before and the
  change. New optional `vitals` block in the data; how to read it, read-only, in
  [steps/02-measure.md](plugin/steps/02-measure.md) section 1c. Group labels only: never a command line, window title
  or file name.

### Changed

- The dashboard order is now: artifact when the app can show one, the static page in a clone, then the table in
  chat. The Markdown dashboard gains a short Vitals table. The static page is unchanged and still shows only the
  graphics line from the Vitals; the agent gives the rest as a table next to the link.
- The plugin is still text only, as Claude's plugin directory requires.
- The install instructions and both plugin manifests point at `v0.1.5`.

## [0.1.4] - 2026-11-10

### Added

- **Codex plugin packaging.** `plugin/plugin.json` (the manifest Codex and OpenAI's plugin directory read) and
  `.agents/plugins/marketplace.json` (so Codex can install from this repo). Install notes are in
  [providers/codex.md](providers/codex.md). This route was written from Codex's documentation and has not yet
  been run by the maintainers.
- Each release now also has `ballast-plugin-<tag>.zip`, the `plugin` folder alone, covered by the same checksum
  file and build attestation.

### Changed

- The `ballast` skill can find its instructions when a plugin is installed in an agent other than Claude Code:
  the plugin's folder is two levels above the skill file, used only when the agent knows the path the file was
  loaded from. It still never searches the disk and never fetches instructions from the web.
- The install instructions and both plugin manifests point at `v0.1.4`.

## [0.1.3] - 2026-11-10

Version 0.1.2 was merged but never tagged, so 0.1.3 is the first release after 0.1.1.

### Changed

- **The instructions moved into the [`plugin`](plugin) folder**, which is now the whole Claude Code plugin:
  `AGENTS.md`, `cleanup.md`, `permissions.md`, `weekly.md`, `dashboard.md`, `steps/`, `catalog/`, the skill and
  the plugin manifest. The root [AGENTS.md](AGENTS.md) is now a short pointer to
  [plugin/AGENTS.md](plugin/AGENTS.md), so "Read AGENTS.md and run cleanup.md" still works in a clone. The rules
  for what an agent may delete have not changed.
- **A plugin install no longer includes the dashboard page.** Claude's plugin directory refused 0.1.2 because it
  accepts only text and picture files from publishers it has not verified, and the page is HTML. A plugin install
  now shows the results as a table in the chat ([dashboard.md](plugin/dashboard.md)); the agent is told never to
  search for, download or write a page itself. A clone still has the page.
- The plugin's icon is now a PNG inside the plugin folder (`plugin/ballast-icon.png`); the SVG icon added in
  0.1.2 is removed.
- The install instructions and the plugin manifest point at `v0.1.3`.

### Added

- `plugin/README.md` (what the plugin is, for its directory listing) and copies of the licence and notice in
  `plugin/`.
- After a cleanup, the table in the chat shows the results (space before and after, items cleared, skipped and
  failed), as the page's Results view does.

## [0.1.2] - 2026-11-10

### Changed

- The install instructions and the plugin manifest now point at `v0.1.2`.

### Added

- Listing details in the plugin manifest for Claude's plugin directory: a display name, an icon, and links to the
  documentation, support and privacy pages, and a contact email. Nothing about what the plugin does has changed.
- A square icon, `dashboard/ballast-icon.svg` (the mark from the logo, without the word).
- Three example prompts and a Support section in the README.

## [0.1.1] - 2026-11-03

### Notice about the v0.1.0 tag

The `v0.1.0` tag was moved to a newer commit several times on 2 November 2026, while the first release was still
being finished. That is the opposite of what pinning a release is meant to give you. Anyone who pinned `v0.1.0`
on that day may hold different files from someone who pinned it later. If you need to know what you have, check
the release checksum and attestation ([how](SECURITY.md#verifying-a-release)), or wait for the next release.

**From the next release onwards, tags are never moved or deleted.** A fix ships as a new version. The repository
now has a tag ruleset that blocks updating or deleting any `v*` tag.

### Changed

- The install instructions and the plugin manifest now point at `v0.1.1`, the first tag that is covered by the
  tag ruleset. `v0.1.0` stays in place and is never moved again.
- Catalog row CD-002 (Claude desktop browser-style caches) is now Yellow instead of Green. Its status is still
  `review`, and `review` rows must be Yellow or Grey ([catalog/README.md](plugin/catalog/README.md)). The example item in
  [dashboard.md](plugin/dashboard.md) that cites CD-002 uses the same tier.
- README and the claims register list the new non-Markdown files, so the claim "no program to install or run"
  stays checkable.

### Added

- This changelog.
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) (Contributor Covenant 2.1).
- Issue forms for a bug report, a harmful or wrong catalog row, and a new catalog row proposal, and a link to
  private vulnerability reporting for security problems (`.github/ISSUE_TEMPLATE/`).
- A pull request template with the DCO sign-off, code-owner review, no-scripts and dashboard-test reminders.
- Dependabot updates for the GitHub Actions the release workflow uses (they are pinned to commit SHAs).
- `.gitignore` and `.editorconfig`.
- "Tags are never moved" in [SECURITY.md](SECURITY.md).

## [0.1.0] - 2026-11-02

First release.

### Added

- The instruction set: [cleanup.md](plugin/cleanup.md) (rules and flow), [permissions.md](plugin/permissions.md) (ask-first
  protocol and the blocked-item playbook), [weekly.md](plugin/weekly.md), and the eight steps in [steps/](plugin/steps).
- The catalog of known AI leftovers: Claude Code, the Claude desktop app and Cowork, orphan processes and the memory
  they hold, graphics memory (VRAM), the Temp folder and Recycle Bin, browser, Office and Windows caches, Codex,
  Gemini, local models and image tools. Starter rows for macOS and Linux are all `planned` and Grey. The Red list
  of never-deletable items is in [catalog/_protected.md](plugin/catalog/_protected.md).
- A static dashboard template ([dashboard/ballast-dashboard.html](dashboard/ballast-dashboard.html)) and its spec
  ([dashboard.md](plugin/dashboard.md)): Overview, tabs by tier, a Results view, a free-space gauge and light and dark
  themes. It makes no network requests and cannot delete anything.
- Sample pictures of the dashboard and the logo.
- Notes for Claude Code, Gemini CLI, Codex CLI and Antigravity ([providers/](providers)), and the Claude Code plugin
  packaging (`.claude-plugin/` and the `ballast` skill).
- Safety, privacy and security documents, a claims register, a comparison with similar tools, and the maintainer
  tests with real results ([dev/](dev)).
- A release workflow that builds a zip, a SHA-256 checksum file and a signed build attestation when a version tag
  is pushed.

### Notes

- Windows 11 is the first supported system. Rows from one real machine are marked `review`.
