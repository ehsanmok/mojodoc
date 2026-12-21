---
title: Diagrams and math
section: Authoring
order: 3
summary: Author dual-theme Excalidraw diagrams with @excalidraw/cli, Mermaid flowcharts, and KaTeX math.
---

# Diagrams and math

Technical documentation shines when prose is paired with crisp diagrams and equations. `mojodoc` supports **Excalidraw**, **Mermaid**, and **KaTeX** out of the box — with zero manual HTML and a built-in click-to-zoom lightbox on every visual.

## Dual-theme Excalidraw via `@excalidraw/cli`

All diagrams in these docs were generated locally with [`@excalidraw/cli`](https://www.npmjs.com/package/@excalidraw/cli) — no account or cloud upload needed.

### 1. Lay out and validate a diagram

Describe nodes, groups, and edges in a small JSON spec, let `@excalidraw/cli` measure text and route arrows, and verify zero overlaps with `check --strict`:

```bash
npx @excalidraw/cli diagram arch.json --style excalidraw --out docs/diagrams/arch.excalidraw
npx @excalidraw/cli check docs/diagrams/arch.excalidraw --strict
```

### 2. Render both light and dark SVGs

```bash
npx @excalidraw/cli render docs/diagrams/arch.excalidraw --theme light --padding 24 \
  --out docs/diagrams/arch.excalidraw.svg
npx @excalidraw/cli render docs/diagrams/arch.excalidraw --theme dark --padding 24 \
  --out docs/diagrams/arch.dark.excalidraw.svg
```

### 3. Embed once in Markdown

Reference only the light file in your `.md` page:

```markdown
![Architecture](diagrams/arch.excalidraw.svg)
```

When `mojodoc` sees a sibling `*.dark.excalidraw.svg` (or `.png`) in your `[pages] dir`, it automatically emits a native `<span class="excalidraw-pair">` that switches cleanly between the true light and dark SVGs whenever the reader toggles the theme — no harsh CSS color inversion required.

> [!NOTE]
> If you only provide a single `*.excalidraw.svg` file, `mojodoc` still falls back gracefully to a gentle dark-mode filter so hand-exported single SVGs remain legible.

## Mermaid diagrams

Write a standard fenced ```` ```mermaid ```` block in any Markdown page or Mojo docstring. `mojodoc` loads Mermaid only on pages that actually contain a diagram (zero cost on every other page) and re-renders automatically when the reader switches light/dark mode:

```mermaid
flowchart LR
    Src[Mojo + Markdown] --> Build[mojodoc build]
    Build --> HTML[3-Col HTML]
    Build --> Search[search-index.json]
    Build --> LLMs[llms.txt + llms-full.txt]
```

## KaTeX math

Write inline math with `$...$` and display equations with `$$...$$` in both guides and Mojo docstrings. KaTeX is rendered **at build time** into static HTML (no client-side JS flash!).

Inline example: relative luminance $L = 0.2126 R + 0.7152 G + 0.0722 B$ determines foreground contrast, and display equations render cleanly:

$$\mathrm{speedup} = \frac{T_{\text{inline}}(N)}{T_{\text{lazy}}(N)} = \frac{N \cdot S_{\text{index}} + S_{\text{html}}}{S_{\text{index}} + S_{\text{html}}}$$

> [!TIP]
> Dollar signs inside inline `` `code` `` spans and fenced code blocks are never parsed as math, so shell snippets like `echo $HOME` stay untouched.

## Click-to-zoom lightbox

Click any Excalidraw image, standard PNG/SVG diagram, or rendered Mermaid chart on a page to inspect it full-screen. Press `Esc` or click anywhere outside the image to close.
