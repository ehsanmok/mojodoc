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
  <strong>Fast, lightweight, next-generation documentation generator for Mojo.</strong><br>
  Unified Markdown guides &amp; nested API reference, 3-column reading layout, type-signature search, dual-theme Excalidraw &amp; Mermaid diagrams, build-time KaTeX math, and LLM-ready <code>llms.txt</code> — in ~12 KB gzipped of zero-framework CSS &amp; JS.
</p>

## Why mojodoc?

Rather than splitting tutorials and API docs across two tools, `mojodoc` generates a single fast static site with modern authoring ergonomics out of the box:

| Capability | `mojo doc` | `cargo doc` + `mdBook` | `mojodoc` v0.3.0 |
| --- | --- | --- | --- |
| Unified Guides + Nested API Tree | — | Two separate sites | **One site, sidebar & search index** |
| 3-Column Layout + Sticky Right TOC | — | Partial | **Built-in with active scroll-spy** |
| Spotlight Search (`⌘K` / `/`) | — | Separate indices | **Lazy JSON, kind filters & `A -> B` type search** |
| Excalidraw, Mermaid & KaTeX Math | — | Manual plugins | **First-class + native dual-theme SVGs** |
| GitHub Admonitions & Code Copy | — | Extra preprocessors | **Built-in (`NOTE`, `TIP`, `WARNING`, …)** |
| AI / Agent Readiness | — | — | **`llms.txt`, `llms-full.txt` & Copy Markdown** |
| Theme Presets & Brand CSS | — | Heavy overrides | **5 presets (`inferno`, `nord`, …) + 1-line accent** |
| Client Payload (`styles.css` + `main.js`) | Raw JSON | >150 KB | **~12 KB gzipped, zero inline search bloat** |

## Architecture

`mojodoc` runs as a four-package pipeline (`@mojodoc/cli` → `@mojodoc/parser` → `@mojodoc/transform` → `@mojodoc/renderer`) that turns Mojo packages, Markdown guides, and diagram assets into a zero-framework static site:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/mojodoc-pipeline.dark.excalidraw.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/diagrams/mojodoc-pipeline.excalidraw.svg">
    <img src="docs/diagrams/mojodoc-pipeline.excalidraw.svg" alt="mojodoc v0.3.0 architecture">
  </picture>
</p>

1. **Inputs & CLI (`@mojodoc/cli`)** — Merges `CLI flags > mojodoc.toml > [tool.mojodoc] > defaults`, runs a single `mojo doc` pass (or skips Mojo in `--pages-only` / `--from-json` modes), and collects `.mojo` docstrings, `.md` guides, and diagram assets.
2. **Parser (`@mojodoc/parser`)** — Normalizes raw `mojo doc` JSON into a typed declaration tree of arbitrarily nested packages, modules, overloads, structs, traits, and aliases.
3. **Transform (`@mojodoc/transform`)** — Builds a cross-package `TypeRegistry` for zero-copy signature linking, extracts grouped Public API re-exports from `__init__.mojo`, renders Markdown with `highlight.js/lib/core`, build-time KaTeX math, GitHub admonitions, code copy headers, and dual-theme Excalidraw pairs, and emits a unified `DocSite` IR + `SearchIndex` with `A -> B` type metadata.
4. **Renderer (`@mojodoc/renderer`)** — Writes the 3-column HTML site, external lazy `search-index.json`, `llms.txt` / `llms-full.txt`, and minified `styles.css` + `main.js` (~12 KB gzipped) concurrently via `Promise.all`, with zero-FOUC theming and optional SSE live reload (`--open`).

## Installation

Add `mojodoc` from [mojo-forge](https://prefix.dev/channels/mojo-forge) to your project's `pixi.toml`:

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

Requires [pixi](https://pixi.sh). For the latest commit on `main` (requires `preview = ["pixi-build"]` under `[workspace]`):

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

Source links (`[src]`) are auto-detected from your `git remote`, and `__init__.mojo` re-exports are promoted into a grouped **Public API** section on the package landing page.

## Customization

Drop an optional `mojodoc.toml` next to `pixi.toml` (or configure `[tool.mojodoc]` inside `pixi.toml`). Precedence: CLI flags > `mojodoc.toml` > `[tool.mojodoc]` > defaults.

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

## Showcase

Real Mojo projects published with `mojodoc`:

- [**mojodoc**](https://ehsanmok.github.io/mojodoc/) — Self-hosted guides + live bundled `ember` Mojo 1.3 API reference
- [**flare**](https://ehsanmok.github.io/flare/) — Pure-Mojo networking library (TCP, UDP, TLS 1.3, HTTP/1.1, WebSocket)
- [**json**](https://ehsanmok.github.io/json/) — High-performance SIMD JSON parser and serializer
- [**pprint**](https://ehsanmok.github.io/pprint/) — Zero-boilerplate reflection-driven pretty printer
- [**mozz**](https://ehsanmok.github.io/mozz/) — Coverage-guided fuzzer for Mojo
- [**sqlite**](https://ehsanmok.github.io/sqlite/) — SQLite library with ORM support
- [**morph**](https://ehsanmok.github.io/morph/) — Type-safe serialization framework
- [**tempo**](https://ehsanmok.github.io/tempo/) — Date, time, and duration library
- [**envo**](https://ehsanmok.github.io/envo/) — Typed environment variable loader
- [**uuid**](https://ehsanmok.github.io/uuid/) — UUID generation and parsing

## Documentation

Full tutorials, visual examples, and live API showcase are published at **[ehsanmok.github.io/mojodoc](https://ehsanmok.github.io/mojodoc/)**:

| Guide | What it covers |
| --- | --- |
| [Getting started](docs/getting-started.md) | `mojo-forge` install, live reload, Mojo 1.3 docstrings, CLI flags |
| [API generation tutorial](docs/api-tutorial.md) | Live walkthrough of the bundled `ember` stub Mojo package |
| [Guides and pages](docs/guides-and-pages.md) | Unified guides + API, `--pages-only`, frontmatter, admonitions, Spotlight search |
| [Customization](docs/customization.md) | Theme presets, accent & fonts, logo, `brand.css` variables, nav config |
| [Diagrams and math](docs/diagrams-and-math.md) | `@excalidraw/cli` dual-theme SVGs, Mermaid diagrams, KaTeX math, lightbox |
| [llms.txt & AI readiness](docs/llms-txt.md) | `llms.txt`, `llms-full.txt`, multi-line `[llms] notes`, Copy Markdown |
| [Publishing](docs/publishing.md) | GitHub Pages CI workflow, `base_url`, custom domains, troubleshooting |

## CLI Options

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

Only [pixi](https://pixi.sh) is required — it provides Node 22+, pnpm, and Mojo 1.3 with zero global installs.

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
