---
title: Overview
section: Start Here
order: 0
summary: Static documentation generator for Mojo packages and Markdown guides.
---

# mojodoc

`mojodoc` turns Mojo docstrings and Markdown guides into a single 3-column static site with type-signature search, light and dark Excalidraw diagrams, KaTeX math, and `llms.txt`. The client bundle is ~12 KB gzipped of plain CSS and JavaScript, with no frontend framework.

> [!TIP]
> Press `⌘K` (or `/`) on this site to open search. Try filtering by `struct:` or `def:`, or search by Mojo type signature such as `Color -> String`. Open [`ember`](ember/index.html) in the left sidebar to inspect a live Mojo 1.3 API reference next to these guides.

## Quickstart via `mojo-forge`

Add `mojodoc` to `pixi.toml` from [`mojo-forge`](https://prefix.dev/channels/mojo-forge):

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

Build and preview with live reload:

```bash
pixi run -e dev mojodoc ./mypkg --open
```

## Architecture

`mojodoc` is split into four TypeScript packages (`@mojodoc/cli`, `@mojodoc/parser`, `@mojodoc/transform`, and `@mojodoc/renderer`). Data flows in one direction from Mojo sources and Markdown guides to static HTML, CSS, JavaScript, JSON, and plain-text outputs.

![mojodoc v0.3.0 architecture](diagrams/mojodoc-pipeline.excalidraw.svg)

### 1. Inputs and configuration (`@mojodoc/cli`)

Every build resolves configuration in order from CLI flags, then `mojodoc.toml`, then `[tool.mojodoc]` inside `pixi.toml`, and finally built-in defaults. A small zero-dependency TOML parser handles nested tables, inline tables, arrays, and triple-quoted multi-line strings.

For Mojo packages, the CLI invokes `mojo doc` once (through `pixi run mojo doc` when `pixi.toml` is present) and reads `.mojo` source files on disk to recover module docstrings and `__init__.mojo` re-export groups. Pass `--from-json` to build from saved JSON without invoking Mojo, or `--pages-only` (selected automatically when `[pages] dir` is configured and no Mojo sources are present) to build Markdown pages alone.

When `[pages] dir` is set, the CLI scans `.md` files and static assets (PNG, SVG, and Excalidraw files) recursively and reads `git remote` to generate `[src]` links.

### 2. Parsing (`@mojodoc/parser`)

`@mojodoc/parser` validates and normalizes raw `mojo doc` JSON into a typed tree of nested packages, modules, overloaded functions, structs, fields, traits, methods, compile-time parameters, and aliases. Keeping JSON parsing inside its own package isolates the rest of the pipeline from upstream `mojo doc` schema changes.

### 3. Transformation and indexing (`@mojodoc/transform`)

`@mojodoc/transform` turns the parsed declarations and Markdown pages into a single `DocSite` data structure:

- Cross-package `TypeRegistry`: scans declarations once and maps local type names to their generated `#anchor` URLs, keyed by the Mojo package's actual declaration name so workspace name differences do not break links. Standard library types link to Modular's stdlib docs. Signature highlighting reuses this map without cloning it for every parameter or field.
- Public API extraction: parses `from .module import ...` statements and comment headers in `__init__.mojo` in a single pass to populate grouped Public API tables on the package page.
- Markdown and media rendering: registers 16 languages on `highlight.js/lib/core` instead of loading all 190+ grammars, skips math, Mermaid, and callout passes when their markers are absent, and caches short repeated docstrings. At build time it renders KaTeX into static HTML, turns `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, and `[!CAUTION]` blockquotes into callout boxes, adds language labels and copy buttons to fenced code blocks, rewrites relative `.md` links, and pairs sibling `*.dark.excalidraw.{svg,png}` files with their light counterparts inside `<span class="excalidraw-pair">`.
- Search and navigation: builds the ordered and filtered `NavNode` sidebar tree plus one flat `SearchIndex` covering pages, headings, modules, structs, traits, aliases, functions, and methods. Each function entry records normalized `inputTypes` and `outputType` fields so client-side `A -> B` type queries work without a backend.

### 4. Static rendering and client runtime (`@mojodoc/renderer`)

`@mojodoc/renderer` writes the final `target/doc/` directory:

- Parallel file I/O: queues every HTML page, asset copy, `search-index.json`, `llms.txt`, and `llms-full.txt`, deduplicates `mkdir` calls, and runs all writes and copies concurrently with `Promise.all`.
- External lazy search index: writes one minified `search-index.json` file instead of embedding the index inside every HTML page. The browser fetches and caches it only when a reader opens search (`⌘K` or `/`), keeping individual pages small on multi-module libraries.
- Small, zero-FOUC runtime: minifies `styles.css` and `main.js` (~12 KB gzipped combined), sets light or dark mode in a short inline `<head>` script before first paint, loads Google Fonts with a non-blocking `<link>` (or skips them when custom fonts are configured), and sets `content-visibility: auto` on `.doc-item` cards for faster paint on large modules.
- Dev server and live reload: with `--open` or `serve`, an embedded Node HTTP server serves `target/doc/`, watches `.mojo`, `.md`, and diagram files, triggers rebuilds on change, and reloads open tabs over Server-Sent Events (`/_livereload`).

## Comparison with `mojo doc` and `cargo doc`

| Feature | `mojo doc` | `cargo doc` + `mdBook` | `mojodoc` v0.3.0 |
| --- | --- | --- | --- |
| Guides and nested API tree | No | Two separate tools | One site and search index |
| 3-column layout and right TOC | No | Partial | Built in with scroll-spy |
| Type-signature search (`A -> B`) | No | `cargo doc` only | Client-side with kind filters |
| Excalidraw, Mermaid, and KaTeX | No | Manual plugins | Built in with light/dark SVGs |
| `llms.txt`, `llms-full.txt`, and Copy MD | No | No | Generated automatically |
| Theme presets and custom CSS | No | Heavy overrides | 5 presets and 1-line accent |
| Asset size (`styles.css` + `main.js`) | Raw JSON | >150 KB | ~12 KB gzipped, lazy search JSON |

## Live in production

Mojo libraries published with `mojodoc`:

- [flare](https://ehsanmok.github.io/flare/): pure-Mojo TLS 1.3, HTTP/1.1, WebSocket, and TCP networking library
- [json](https://ehsanmok.github.io/json/): SIMD JSON parser and serializer in Mojo
- [pprint](https://ehsanmok.github.io/pprint/): pretty-printing for Mojo data structures
- [ember (bundled here)](ember/index.html): small Mojo 1.3 stub package rendered live on this site

## Where to go next

- [Getting started](getting-started.md): install from `mojo-forge`, run your first build, and write Mojo docstrings.
- [Tutorial](tutorial/01-first-site.md): document a small package step by step, from the first docstring to GitHub Pages.
- [API generation tutorial](api-tutorial.md): walk through the bundled `ember` stub Mojo library alongside its generated API pages.
- [Guides and pages](guides-and-pages.md): add tutorials, callouts, frontmatter, or run in `--pages-only` mode.
- [Customization](customization.md): pick a theme preset, adjust colors and fonts, add a logo, and configure navigation.
- [Diagrams and math](diagrams-and-math.md): generate light and dark Excalidraw SVGs with `@excalidraw/cli`, Mermaid flowcharts, and KaTeX equations.
- [llms.txt and agent output](llms-txt.md): publish `llms.txt`, `llms-full.txt`, and Copy Markdown for coding agents.
- [Publishing](publishing.md): deploy to GitHub Pages with GitHub Actions.
