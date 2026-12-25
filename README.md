<h1 align="center">
  <img src="docs/logo.svg" alt="mojodoc" width="120">
  <br>mojodoc
</h1>

<p align="center">
  <a href="https://prefix.dev/channels/mojo-forge/packages/mojodoc"><img src="https://img.shields.io/badge/mojo--forge-v0.3.0-ff6b35?style=flat-square" alt="mojo-forge v0.3.0"></a>
  <a href="https://github.com/ehsanmok/mojodoc/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/ehsanmok/mojodoc/ci.yml?branch=main&label=CI&style=flat-square" alt="CI"></a>
  <a href="https://ehsanmok.github.io/mojodoc/"><img src="https://img.shields.io/github/actions/workflow/status/ehsanmok/mojodoc/docs.yml?branch=main&label=docs&style=flat-square" alt="Docs"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-eab308?style=flat-square" alt="License: MIT"></a>
</p>

<p align="center"><em>Static documentation sites for Mojo packages and Markdown guides.</em></p>

<p align="center">
  <a href="https://ehsanmok.github.io/mojodoc/"><strong>Documentation</strong></a> ·
  <a href="https://ehsanmok.github.io/mojodoc/docs/getting-started/index.html">Getting started</a> ·
  <a href="https://ehsanmok.github.io/mojodoc/docs/tutorial/01-first-site/index.html">Tutorial</a> ·
  <a href="https://ehsanmok.github.io/mojodoc/docs/customization/index.html">Customization</a> ·
  <a href="https://ehsanmok.github.io/mojodoc/ember/index.html">API Reference example</a>
</p>

`mojodoc` reads standard Google-style Mojo docstrings (including Markdown, callouts, and LaTeX math), links `[src]` badges from your `git remote`, and groups re-exports from `__init__.mojo` into a Public API table on the package page:

```mojo
def greet(name: String) raises -> String:
    """Return a greeting for a caller.

    Args:
        name: Non-empty display name.

    Returns:
        Formatted greeting string.

    Raises:
        Error: If `name` is empty.
    """
    if len(name) == 0:
        raise Error("name cannot be empty")
    return String("Hello, ", name, "!")
```

```bash
pixi run -e dev mojodoc ./mypackage --open
```

## What mojodoc is

`mojodoc` takes a Mojo package and an optional folder of Markdown pages and outputs a single 3-column static site. Search runs client-side over a lazy-loaded `search-index.json` with kind filters (`def:`, `struct:`, `trait:`, `mod:`, `page:`) and `A -> B` type-signature queries. Diagrams (Excalidraw light/dark SVG pairs and Mermaid), build-time KaTeX math, GitHub callouts, `llms.txt`, and `llms-full.txt` work with no plugins. Total client assets (`styles.css` and `main.js`) are ~12 KB gzipped.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/mojodoc-pipeline.dark.excalidraw.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/diagrams/mojodoc-pipeline.excalidraw.svg">
    <img src="docs/diagrams/mojodoc-pipeline.excalidraw.svg" alt="mojodoc v0.3.0 architecture">
  </picture>
</p>

`mojodoc` runs as four workspace packages (`@mojodoc/cli`, `@mojodoc/parser`, `@mojodoc/transform`, and `@mojodoc/renderer`) in a single linear pass:

1. `@mojodoc/cli` resolves configuration, runs `mojo doc` once (or skips Mojo under `--pages-only` and `--from-json`), and collects `.mojo` files, `.md` pages, and image assets.
2. `@mojodoc/parser` normalizes `mojo doc` JSON into a typed tree of nested packages, modules, overloads, structs, traits, compile-time parameters, and aliases.
3. `@mojodoc/transform` builds a cross-package `TypeRegistry` for signature linking, extracts Public API re-exports from `__init__.mojo`, compiles Markdown with `highlight.js/lib/core`, build-time KaTeX, GitHub callouts, and light/dark Excalidraw pairs, and generates the unified `DocSite` and `SearchIndex`.
4. `@mojodoc/renderer` writes all HTML pages, `search-index.json`, `llms.txt`, `llms-full.txt`, and minified CSS and JS concurrently with `Promise.all`, plus an optional SSE live-reload server for `--open`.

Read the full walkthrough in the [architecture section](https://ehsanmok.github.io/mojodoc/#architecture).

## Comparison

| Capability | `mojo doc` | `cargo doc` + `mdBook` | `mojodoc` v0.3.0 |
| --- | --- | --- | --- |
| Guides and nested API reference | None | Two separate sites | One site, sidebar, and search index |
| 3-column layout and right TOC | None | Partial | Built in with scroll-spy |
| Search (`⌘K` or `/`) | None | Separate indices | Lazy JSON, kind filters, and `A -> B` type search |
| Diagrams and math | None | Manual plugins | Light/dark Excalidraw pairs, Mermaid, and build-time KaTeX |
| Callouts and code copy | None | Extra preprocessors | GitHub callouts (`NOTE`, `TIP`, `WARNING`, ...) and copy buttons |
| Agent output | None | None | `llms.txt`, `llms-full.txt`, and Copy Markdown |
| Theme customization | None | Manual CSS overrides | 5 presets (`inferno`, `midnight`, `nord`, `paper`, `forest`) and accent override |
| Client assets (`styles.css` + `main.js`) | Raw JSON | >150 KB | ~12 KB gzipped, no inline search index |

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

Requires [pixi](https://pixi.sh). To install the latest commit on `main` instead of a release, add `preview = ["pixi-build"]` under `[workspace]` and point at Git:

```toml
[feature.dev.dependencies]
mojodoc = { git = "https://github.com/ehsanmok/mojodoc.git", branch = "main" }
```

## Quickstart

Point `mojodoc` at a Mojo package directory containing `__init__.mojo`:

```bash
# Build into target/doc/ and open a live-reloading local server
pixi run -e dev mojodoc ./mypackage --open

# One-shot static build
pixi run -e dev mojodoc ./mypackage

# Build for GitHub Pages with absolute links in llms.txt
pixi run -e dev mojodoc ./mypackage --base-url https://you.github.io/mypackage/

# Build Markdown guides alone with no Mojo package
pixi run -e dev mojodoc --pages-only --open
```

## Configuration

Every setting is optional. Put a `mojodoc.toml` next to `pixi.toml` or add `[tool.mojodoc]` inside `pixi.toml` (precedence: CLI flags, `mojodoc.toml`, `[tool.mojodoc]`, defaults):

```toml
[theme]
preset = "nord"                  # inferno | midnight | nord | paper | forest
mode = "auto"                    # auto | light | dark
accent = "#ff6b35"               # optional accent override
logo = "docs/logo.svg"
favicon = "docs/favicon.svg"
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

See the [Customization guide](https://ehsanmok.github.io/mojodoc/docs/customization/index.html) for the full list of CSS variables and options.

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
| `-v, --verbose` | Verbose output, including missing docstring warnings |

## Documentation

Full guides and a live API reference built from the bundled `ember` stub package live at [ehsanmok.github.io/mojodoc](https://ehsanmok.github.io/mojodoc/):

| Section | Pages |
| --- | --- |
| Start here | [Overview and architecture](https://ehsanmok.github.io/mojodoc/), [Getting started](https://ehsanmok.github.io/mojodoc/docs/getting-started/index.html), [API generation tutorial (`ember`)](https://ehsanmok.github.io/mojodoc/docs/api-tutorial/index.html) |
| Tutorial | [A first site](https://ehsanmok.github.io/mojodoc/docs/tutorial/01-first-site/index.html), [Docstrings](https://ehsanmok.github.io/mojodoc/docs/tutorial/02-docstrings/index.html), [Public API](https://ehsanmok.github.io/mojodoc/docs/tutorial/03-public-api/index.html), [Pages and navigation](https://ehsanmok.github.io/mojodoc/docs/tutorial/04-pages-and-nav/index.html), [Theming](https://ehsanmok.github.io/mojodoc/docs/tutorial/05-theming/index.html), [Diagrams and math](https://ehsanmok.github.io/mojodoc/docs/tutorial/06-diagrams-and-math/index.html), [Publishing](https://ehsanmok.github.io/mojodoc/docs/tutorial/07-publishing/index.html) |
| Authoring | [Guides and pages](https://ehsanmok.github.io/mojodoc/docs/guides-and-pages/index.html), [Customization](https://ehsanmok.github.io/mojodoc/docs/customization/index.html), [Diagrams and math](https://ehsanmok.github.io/mojodoc/docs/diagrams-and-math/index.html) |
| Distribution | [llms.txt and agent output](https://ehsanmok.github.io/mojodoc/docs/llms-txt/index.html), [Publishing to GitHub Pages](https://ehsanmok.github.io/mojodoc/docs/publishing/index.html) |
| Reference | [Live `ember` API reference](https://ehsanmok.github.io/mojodoc/ember/index.html) |

## Sites built with mojodoc

- [flare](https://ehsanmok.github.io/flare/): pure-Mojo networking library (TCP, UDP, TLS 1.3, HTTP/1.1, WebSocket)
- [json](https://ehsanmok.github.io/json/): SIMD JSON parser and serializer
- [pprint](https://ehsanmok.github.io/pprint/): reflection-driven pretty printer
- [mozz](https://ehsanmok.github.io/mozz/): property-based testing and fuzzing for Mojo
- [sqlite](https://ehsanmok.github.io/sqlite/): SQLite library with ORM support
- [morph](https://ehsanmok.github.io/morph/): type-safe serialization framework
- [tempo](https://ehsanmok.github.io/tempo/): date, time, and duration library
- [envo](https://ehsanmok.github.io/envo/): typed environment variable loader
- [uuid](https://ehsanmok.github.io/uuid/): UUID generation and parsing

## Development

Only [pixi](https://pixi.sh) is needed; it provides Node 22+, pnpm, and Mojo 1.3 without global installs.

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
pixi run check         # Run format-check, lint, and tests
pixi run docs          # Build and preview mojodoc's own docs locally
pixi run docs-build    # Build mojodoc's own static docs to target/doc/
```

## License

[MIT](./LICENSE)
