---
title: Overview
section: Start Here
order: 0
summary: Fast, lightweight, next-generation documentation generator for Mojo packages and guides.
---

# mojodoc

**Fast, lightweight, next-generation documentation for Mojo.** One binary turns your Mojo docstrings and Markdown guides into a cohesive, 3-column static site with type-signature search, dual-theme Excalidraw diagrams, KaTeX math, and LLM-ready `llms.txt` — with zero client-side frameworks and ~12 KB gzipped of minified CSS & JS.

> [!TIP]
> **Try it right on this site!** Press `⌘K` (or `/`) to open Spotlight search and try filtering by `struct:`, `fn:`, or searching by Mojo type signature like `Color -> String`. Explore the bundled [`ember`](ember/index.html) package in the left sidebar to see live API documentation next to these guides.

## Quickstart via `mojo-forge`

Add `mojodoc` to your `pixi.toml` from [`mojo-forge`](https://prefix.dev/channels/mojo-forge):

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

`mojodoc` is organized as a focused four-package TypeScript workspace (`@mojodoc/cli`, `@mojodoc/parser`, `@mojodoc/transform`, and `@mojodoc/renderer`) forming a clean, unidirectional build pipeline from Mojo source and Markdown guides to a zero-framework static bundle.

![mojodoc v0.3.0 architecture](diagrams/mojodoc-pipeline.excalidraw.svg)

### 1. Inputs & Configuration (`@mojodoc/cli`)

Every build resolves settings in strict precedence order — **CLI flags > `mojodoc.toml` > `[tool.mojodoc]` in `pixi.toml` > built-in defaults** — using a zero-dependency TOML parser that supports nested tables, inline tables, arrays, and multi-line triple-quoted strings.

- **Mojo package (optional)**: Invokes `mojo doc` in a single subprocess pass (via `pixi run mojo doc` when `pixi.toml` is present) and scans `.mojo` source files on disk to recover module-level docstrings and `__init__.mojo` re-export groupings. Pass `--from-json` to render from cached JSON without invoking Mojo, or `--pages-only` (auto-detected when `[pages] dir` is configured with no Mojo sources) to build a pure-Markdown documentation site.
- **Markdown guides & assets**: Recursively discovers `.md` pages plus images and Excalidraw SVGs/PNGs under `[pages] dir`, auto-detecting `git remote` for `[src]` links.

### 2. Parsing (`@mojodoc/parser`)

`@mojodoc/parser` validates and normalizes the raw JSON emitted by `mojo doc` into a strongly typed declaration tree covering nested packages to arbitrary depth, modules, overloaded functions, structs, fields, traits, methods, compile-time parameters, and aliases. Keeping parsing isolated from rendering ensures upstream `mojo doc` schema changes are absorbed in a single boundary layer.

### 3. Transformation & Indexing (`@mojodoc/transform`)

`@mojodoc/transform` converts the raw declaration AST and Markdown files into a unified, renderer-agnostic `DocSite` intermediate representation:

- **Cross-package `TypeRegistry` & zero-copy highlighting**: Scans every declaration once to map local type names to their exact generated `#anchor` URLs (keyed by the Mojo package's real declaration name so workspace aliases never break links) and standard library types to Modular's docs. Signature highlighting runs without cloning the registry `Map` per argument or field.
- **Public API extraction**: Parses `from .module import ...` statements and comment headers in `__init__.mojo` in linear time to populate grouped **Public API** tables on the package landing page.
- **Fast Markdown & rich media**: Uses `highlight.js/lib/core` with 16 curated languages (avoiding 190+ unused grammars), fast-path guards that skip math/mermaid/admonition passes when markers are absent, and a bounded memo cache for repeated short docstrings. At build time it renders KaTeX equations into static HTML, converts GitHub-style `[!NOTE]`/`[!TIP]`/`[!IMPORTANT]`/`[!WARNING]`/`[!CAUTION]` blockquotes into styled callouts, wraps fenced code blocks with language badges and copy buttons, rewrites relative `.md` links, and pairs sibling `*.dark.excalidraw.{svg,png}` files with their light variants into native `<span class="excalidraw-pair">` elements.
- **Unified search & navigation**: Builds the ordered/filtered sidebar `NavNode` tree and a single flat `SearchIndex` containing guides, headings, modules, structs, traits, aliases, functions, and methods — enriched with normalized `inputTypes` and `outputType` fields for client-side `A -> B` type-signature queries.

### 4. Static Rendering & Client Runtime (`@mojodoc/renderer`)

`@mojodoc/renderer` turns `DocSite` into a lean static directory (`target/doc/`) designed for instant page loads and fast CI builds:

- **Parallel build I/O**: Collects every HTML page, asset copy, `search-index.json`, `llms.txt`, and `llms-full.txt` into batched write/copy queues, deduplicates directory creation, and executes all filesystem operations concurrently via `Promise.all`.
- **External lazy search index**: Unlike generators that inline the entire search corpus into every HTML page, `mojodoc` writes one compact minified `search-index.json` and fetches + caches it in the browser only when the reader opens Spotlight (`⌘K` or `/`). Individual HTML pages stay tiny even on large multi-module libraries.
- **Lean, zero-FOUC assets**: Minifies `styles.css` and `main.js` (~12 KB gzipped combined), initializes light/dark mode via a tiny inline `<head>` script before first paint, loads Google Fonts non-blockingly (and skips them when custom fonts are configured), and applies `content-visibility: auto` to API item cards so long module pages paint immediately.
- **Dev server & live reload**: When run with `--open` or `serve`, an embedded Node HTTP server serves `target/doc/`, watches `.mojo`, `.md`, and diagram asset files, runs incremental rebuilds, and broadcasts reload events over Server-Sent Events (`/_livereload`).

## Beyond `cargo doc` + `mdBook`

Most language ecosystems force you to maintain two disconnected sites — one for API reference and another for tutorials. `mojodoc` unifies both into one crisp, blazing-fast static bundle:

| Capability | `mojo doc` | `cargo doc` + `mdBook` | `mojodoc` v0.3.0 |
| --- | --- | --- | --- |
| Unified Guides + Nested API Tree | No | Two separate tools | **Single site & search index** |
| 3-Column Layout + Sticky Right TOC | No | Partial | **Built-in with scroll-spy** |
| Type-Signature Search (`A -> B`) | No | `cargo doc` only | **Instant client-side + kind chips** |
| Dual-Theme Excalidraw, Mermaid & KaTeX | No | Manual plugins | **First-class out of the box** |
| `llms.txt` + `llms-full.txt` + Copy MD | No | No | **Generated automatically** |
| Theme Presets & Brand CSS | No | Heavy overrides | **5 built-in presets + 1-line accent** |
| Asset Footprint (`styles.css` + `main.js`) | Raw JSON | >150 KB | **~12 KB gzipped, lazy search JSON** |

## Live in Production

Real Mojo libraries published with `mojodoc`:

- [**flare**](https://ehsanmok.github.io/flare/) — Pure-Mojo TLS 1.3, HTTP/1.1, WebSocket & TCP networking library
- [**json**](https://ehsanmok.github.io/json/) — High-performance SIMD JSON parser and serializer in Mojo
- [**pprint**](https://ehsanmok.github.io/pprint/) — Ergonomic pretty-printing for Mojo data structures
- [**ember** (bundled here)](ember/index.html) — Compact Mojo 1.3 showcase package rendered live on this site

## Where to go next

- [**Getting started**](getting-started.md) — Install from `mojo-forge`, run your first build, and write clean Mojo docstrings.
- [**API generation tutorial**](api-tutorial.md) — Walk through the bundled `ember` stub Mojo library alongside its live generated API pages.
- [**Guides and pages**](guides-and-pages.md) — Add tutorials, admonitions, frontmatter, or run in `--pages-only` mode.
- [**Customization**](customization.md) — Switch theme presets, tune colors/fonts, add a custom logo, and organize navigation.
- [**Diagrams and math**](diagrams-and-math.md) — Build dual-theme Excalidraw SVGs with `@excalidraw/cli`, Mermaid flows, and KaTeX equations.
- [**llms.txt & AI readiness**](llms-txt.md) — Give coding agents clean Markdown with `llms.txt`, `llms-full.txt`, and Copy as Markdown.
- [**Publishing**](publishing.md) — Ship automatically to GitHub Pages in 20 lines of YAML.
