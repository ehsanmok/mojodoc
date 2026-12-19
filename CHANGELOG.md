# Changelog

All notable changes to mojodoc. Earlier releases are listed on the [releases page](https://github.com/ehsanmok/mojodoc/releases).

## [0.2.0] - 2026-12-19

### Highlights

- **Navigation fixed.** A site-wide, collapsible package/module tree in the sidebar (expanded to the current page), breadcrumbs on package pages, and package pages now always list their modules and subpackages, so nested packages of any depth are reachable. Items defined in a package's `__init__.mojo` are rendered too.
- **Redesigned for reading.** Inter body text, a comfortable reading width, a calmer neutral sidebar, light overview tables, tinted kind tags and quieter cards.
- **Easy customization.** New `mojodoc.toml` (or `[tool.mojodoc]` in `pixi.toml`): accent color, light/dark mode, fonts, logo, favicon, custom CSS, footer, nav order/hide and header links. One accent color re-themes the whole site.
- **Guides and tutorials.** Point `[pages] dir` at a folder of markdown files: section-grouped sidebar, "On this page" table of contents, prev/next links, search, relative `.md` link rewriting, and a home page from `index.md`.
- **llms.txt.** Every build writes `llms.txt` (an index) and `llms-full.txt` (the full API as markdown) for AI agents. Configurable under `[llms]`.
- **New docs.** Guides for getting started, customization, pages, llms.txt and publishing in `docs/`.

### Other changes

- `--from-json <file>` builds from a saved `mojo doc` JSON (no Mojo toolchain needed), `--config` and `--base-url` documented.
- Toolchain: Node >=22 and pnpm >=10 from pixi; pnpm allows esbuild's build script so `pixi run install` works on pnpm 12.
- Name and version are now read from the parsed `pixi.toml` instead of the first regex match.
- Fixed unstyled code blocks in package descriptions; CLI `--version` now reports the right version.

### Upgrading

No changes are required: existing projects build as before. Package pages now show Modules and Subpackages even when `__init__.mojo` re-exports a public API.
