---
title: Overview
section: Start Here
order: 0
summary: Fast, lightweight, next-generation documentation generator for Mojo packages and guides.
---

# mojodoc

**Fast, lightweight, next-generation documentation for Mojo.** One binary turns your Mojo docstrings and Markdown guides into a cohesive, 3-column static site with type-signature search, dual-theme Excalidraw diagrams, KaTeX math, and LLM-ready `llms.txt` — with zero client-side frameworks and ~12 KB gzipped of minified CSS & JS.

![mojodoc v0.3.0 architecture](diagrams/mojodoc-pipeline.excalidraw.svg)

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
