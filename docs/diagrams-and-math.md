---
title: Diagrams and math
section: Authoring
order: 3
summary: Author dual-theme Excalidraw diagrams with @excalidraw/cli, Mermaid flowcharts, and KaTeX math.
---

# Diagrams and math

`mojodoc` supports Excalidraw SVGs, Mermaid diagrams, and KaTeX math with a built-in click-to-zoom lightbox on every image and rendered chart.

## Dual-theme Excalidraw via `@excalidraw/cli`

The diagrams in these docs were generated locally with [`@excalidraw/cli`](https://www.npmjs.com/package/@excalidraw/cli), which runs against a local Chromium install without an account or upload.

### 1. Lay out and validate a diagram

Describe nodes, groups, and edges in a JSON spec, let `@excalidraw/cli` size shapes and route arrows, and check for overlaps with `check --strict`:

```bash
npx @excalidraw/cli@latest diagram arch.json --style excalidraw --out docs/diagrams/arch.excalidraw
npx @excalidraw/cli@latest check docs/diagrams/arch.excalidraw --strict
```

### 2. Render both light and dark SVGs

```bash
npx @excalidraw/cli@latest render docs/diagrams/arch.excalidraw --theme light --padding 24 \
  --out docs/diagrams/arch.excalidraw.svg
npx @excalidraw/cli@latest render docs/diagrams/arch.excalidraw --theme dark --padding 24 \
  --out docs/diagrams/arch.dark.excalidraw.svg
```

### 3. Embed once in Markdown

Reference the light file in your `.md` page:

```markdown
![Architecture](diagrams/arch.excalidraw.svg)
```

When `mojodoc` finds a sibling `*.dark.excalidraw.svg` (or `.png`) under `[pages] dir`, it wraps both in `<span class="excalidraw-pair">` so the browser swaps between the true light and dark SVGs when the reader toggles the theme instead of applying a CSS invert filter.

> [!NOTE]
> If you only provide a single `*.excalidraw.svg` file, `mojodoc` falls back to a dark-mode CSS filter so single-file exports stay readable.

## Mermaid diagrams

Write a fenced ```` ```mermaid ```` block in any Markdown page or Mojo docstring. `mojodoc` loads Mermaid only on pages that contain a diagram and re-renders it when the reader switches between light and dark mode:

```mermaid
flowchart LR
    Src[Mojo + Markdown] --> Build[mojodoc build]
    Build --> HTML[3-Col HTML]
    Build --> Search[search-index.json]
    Build --> LLMs[llms.txt + llms-full.txt]
```

## KaTeX math

Write inline math with `$...$` and display equations with `$$...$$` in both guides and Mojo docstrings. KaTeX runs at build time and writes static HTML, avoiding client-side layout shift.

Inline example: relative luminance $L = 0.2126 R + 0.7152 G + 0.0722 B$ determines foreground contrast. Display equations render centered:

$$\mathrm{speedup} = \frac{T_{\text{inline}}(N)}{T_{\text{lazy}}(N)} = \frac{N \cdot S_{\text{index}} + S_{\text{html}}}{S_{\text{index}} + S_{\text{html}}}$$

> [!TIP]
> Dollar signs inside inline `` `code` `` spans and fenced code blocks are ignored by the math parser, so shell commands like `echo $HOME` stay untouched.

## Click-to-zoom lightbox

Click any Excalidraw image, PNG/SVG image, or rendered Mermaid diagram to inspect it full screen with zoom and pan controls. Press `Esc` or click outside the image to close.
