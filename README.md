<p align="center">
  <img src="docs/logo.svg" alt="mojodoc logo" width="64" height="64">
</p>

<h1 align="center">mojodoc</h1>

<p align="center">
  <a href="https://github.com/ehsanmok/mojodoc/actions/workflows/ci.yml"><img src="https://github.com/ehsanmok/mojodoc/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://ehsanmok.github.io/mojodoc/"><img src="https://github.com/ehsanmok/mojodoc/actions/workflows/docs.yml/badge.svg" alt="Docs"></a>
  <a href="https://prefix.dev/channels/mojo-forge/packages/mojodoc"><img src="https://img.shields.io/badge/mojo--forge-mojodoc-f97316" alt="mojo-forge"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT"></a>
</p>

<p align="center">
  <strong>Static documentation generator for Mojo packages and Markdown guides.</strong><br>
  Builds a 3-column static site with API reference, guides, <code>A -&gt; B</code> type-signature search, dual-theme Excalidraw and Mermaid diagrams, build-time KaTeX math, and <code>llms.txt</code> in ~12 KB gzipped of CSS and JavaScript.
</p>

## What it builds

`mojodoc` generates API docs and Markdown tutorials in one static bundle, with shared navigation and search:

| Feature | `mojo doc` | `cargo doc` + `mdBook` | `mojodoc` v0.3.0 |
| --- | --- | --- | --- |
| Guides and nested API tree | None | Two separate sites | One site, sidebar, and search index |
| 3-column layout and right TOC | None | Partial | Built in with scroll-spy |
| Search (`⌘K` or `/`) | None | Separate indices | Lazy JSON, kind filters, and `A -> B` type search |
| Diagrams and math | None | Manual plugins | Excalidraw light/dark pairs, Mermaid, and build-time KaTeX |
| Callouts and code copy | None | Extra preprocessors | GitHub callouts (`NOTE`, `TIP`, `WARNING`, ...) and copy buttons |
| Agent output | None | None | `llms.txt`, `llms-full.txt`, and Copy Markdown |
| Theming | None | Manual CSS overrides | 5 presets (`inferno`, `midnight`, `nord`, `paper`, `forest`) and accent override |
| Client assets (`styles.css` + `main.js`) | Raw JSON | >150 KB | ~12 KB gzipped, external search index |

## Installation

Add `mojodoc` from [mojo-forge](https://prefix.dev/channels/mojo-forge) to `pixi.toml`:

```toml
[workspace]
channels = [
  "https://prefix.dev/mojo-forge",
  "https://conda.modular.com/max",
  "conda-forge",
]

[feature.dev.dependencies]
mojodoc = ">=0.3.0,<0.4"

[environments]
dev = { features = ["dev"] }
```

```bash
pixi install
```

This requires [pixi](https://pixi.sh). To track `main` directly instead of a release, add `preview = ["pixi-build"]` under `[workspace]` and use a Git dependency:

```toml
[feature.dev.dependencies]
mojodoc = { git = "https://github.com/ehsanmok/mojodoc.git", branch = "main" }
```

## Quickstart

```bash
# Build and serve with live reload (rebuilds on .mojo, .md, and diagram edits)
pixi run -e dev mojodoc ./mypackage --open

# Build static site into target/doc/
pixi run -e dev mojodoc ./mypackage

# Build for GitHub Pages with absolute llms.txt URLs
pixi run -e dev mojodoc ./mypackage --base-url https://you.github.io/mypackage/

# Build hand-written Markdown guides without a Mojo package
pixi run -e dev mojodoc --pages-only --open
```

Source links (`[src]`) come from your `git remote`. Re-exports in `__init__.mojo` appear in a grouped Public API table on the package page.

## Configuration

Create an optional `mojodoc.toml` next to `pixi.toml`, or put settings under `[tool.mojodoc]` in `pixi.toml`. Precedence is CLI flags, then `mojodoc.toml`, then `[tool.mojodoc]`, then defaults.

```toml
[theme]
preset = "nord"                  # inferno | midnight | nord | paper | forest
mode = "auto"                    # auto | light | dark
accent = "#ff6b35"               # optional 1-line accent override
logo = "docs/logo.svg"
custom_css = "docs/brand.css"
footer = "© 2026 Acme"

[pages]
dir = "docs"
sections = ["Start Here", "Authoring", "Distribution"]

[nav]
order = ["core", "net"]
hide = ["_internal"]
links = [{ label = "Changelog", url = "https://github.com/you/mylib/releases" }]

[llms]
enabled = true
notes = """
Guidance placed at the top of llms.txt and llms-full.txt for coding agents.
"""
```

## Architecture

`mojodoc` is split into four workspace packages (`@mojodoc/cli`, `@mojodoc/parser`, `@mojodoc/transform`, and `@mojodoc/renderer`) wired as a linear build pipeline:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/mojodoc-pipeline.dark.excalidraw.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/diagrams/mojodoc-pipeline.excalidraw.svg">
    <img src="docs/diagrams/mojodoc-pipeline.excalidraw.svg" alt="mojodoc v0.3.0 architecture">
  </picture>
</p>

1. `@mojodoc/cli` merges configuration from CLI flags, `mojodoc.toml`, and `pixi.toml`. It invokes `mojo doc` once (or skips Mojo under `--pages-only` and `--from-json`) and reads `.mojo` files, `.md` guides, and diagram assets from disk.
2. `@mojodoc/parser` validates and normalizes the `mojo doc` JSON into a typed tree of nested packages, modules, overloads, structs, traits, parameters, and aliases.
3. `@mojodoc/transform` builds a cross-package `TypeRegistry` for signature linking, extracts Public API re-exports from `__init__.mojo`, renders Markdown with `highlight.js/lib/core`, build-time KaTeX, GitHub callouts, code copy headers, and light/dark Excalidraw pairs, and produces a unified `DocSite` and `SearchIndex` with `A -> B` type metadata.
4. `@mojodoc/renderer` writes the 3-column HTML pages, external `search-index.json`, `llms.txt`, `llms-full.txt`, and minified `styles.css` and `main.js` (~12 KB gzipped) in parallel with `Promise.all`, and serves live-reloading previews over SSE when `--open` is passed.

See the [architecture guide](https://ehsanmok.github.io/mojodoc/#architecture) for the full breakdown.

## Projects using mojodoc

- [mojodoc](https://ehsanmok.github.io/mojodoc/): self-hosted guides and live `ember` Mojo 1.3 API reference
- [flare](https://ehsanmok.github.io/flare/): pure-Mojo networking library (TCP, UDP, TLS 1.3, HTTP/1.1, WebSocket)
- [json](https://ehsanmok.github.io/json/): SIMD JSON parser and serializer
- [pprint](https://ehsanmok.github.io/pprint/): reflection-driven pretty printer
- [mozz](https://ehsanmok.github.io/mozz/): coverage-guided fuzzer for Mojo
- [sqlite](https://ehsanmok.github.io/sqlite/): SQLite library with ORM support
- [morph](https://ehsanmok.github.io/morph/): type-safe serialization framework
- [tempo](https://ehsanmok.github.io/tempo/): date, time, and duration library
- [envo](https://ehsanmok.github.io/envo/): typed environment variable loader
- [uuid](https://ehsanmok.github.io/uuid/): UUID generation and parsing

## Documentation

Full guides and a live API reference are published at [ehsanmok.github.io/mojodoc](https://ehsanmok.github.io/mojodoc/):

| Guide | What it covers |
| --- | --- |
| [Getting started](docs/getting-started.md) | `mojo-forge` install, live reload, Mojo 1.3 docstrings, CLI flags |
| [API generation tutorial](docs/api-tutorial.md) | Walkthrough of the bundled `ember` stub Mojo package |
| [Guides and pages](docs/guides-and-pages.md) | Guides and API together, `--pages-only`, frontmatter, callouts, search |
| [Customization](docs/customization.md) | Theme presets, accent and fonts, logo, `brand.css` variables, nav config |
| [Diagrams and math](docs/diagrams-and-math.md) | `@excalidraw/cli` light/dark SVGs, Mermaid diagrams, KaTeX math, lightbox |
| [llms.txt and agent output](docs/llms-txt.md) | `llms.txt`, `llms-full.txt`, multi-line `[llms] notes`, Copy Markdown |
| [Publishing](docs/publishing.md) | GitHub Pages CI workflow, `base_url`, custom domains, troubleshooting |

## CLI options

| Option | Description |
| --- | --- |
| `-o, --open` | Start local server with live reload and open in browser |
| `-p, --port <port>` | Port for local server (default `3000`) |
| `--out-dir <path>` | Output directory (default `target/doc`) |
| `-b, --base-url <url>` | Base path or full origin (e.g. `/mylib/` or `https://you.github.io/mylib/`) |
| `-r, --repository <url>` | Override repository URL for `[src]` links (auto-detected from git) |
| `-c, --config <path>` | Explicit config file path (default `mojodoc.toml`) |
| `--pages-only` | Build Markdown pages only without running `mojo doc` |
| `--from-json <file>` | Build from a saved `mojo doc` JSON file |
| `--no-diagnose` | Suppress missing docstring diagnostics |
| `-v, --verbose` | Verbose output |

## Development

Only [pixi](https://pixi.sh) is needed. It provides Node 22+, pnpm, and Mojo 1.3 without global installs.

```bash
git clone https://github.com/ehsanmok/mojodoc.git && cd mojodoc
pixi run install
pixi run build
pixi run check
```

```bash
pixi run build         # Compile all workspace packages
pixi run tests         # Run the Vitest test suite
pixi run format        # Format code with Prettier
pixi run lint          # Lint with ESLint
pixi run check         # Run format-check + lint + tests
pixi run docs          # Build and preview mojodoc's own docs locally
pixi run docs-build    # Build mojodoc's own static docs to target/doc/
```

## License

[MIT](./LICENSE)
