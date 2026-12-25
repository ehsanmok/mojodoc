---
title: Guides and pages
section: Authoring
order: 1
summary: Combine Markdown tutorials with API reference, callouts, search, and pages-only sites.
---

# Guides and pages

API docs explain what a symbol does; guides explain how the pieces fit together. `mojodoc` renders Markdown files alongside your API reference in a 3-column layout with shared navigation and search.

![3-column reading-first site anatomy](diagrams/site-anatomy.excalidraw.svg)

## Enabling guides

Point `[pages]` at a directory of Markdown files in `mojodoc.toml`:

```toml
[pages]
dir = "docs"
title = "Guides"
sections = ["Start Here", "Authoring", "Distribution"]
```

- `docs/index.md` becomes the site home page (`/`). Without it, `/` redirects to your root Mojo package.
- Every other `.md` file writes to `/docs/<slug>/index.html`.
- Relative links like `[Customization](customization.md#theme-presets)` rewrite automatically to the generated HTML URLs; external URLs stay unchanged.
- A sticky On this page table of contents appears in the right rail with active scroll-spy.

## Frontmatter

Every Markdown file supports optional YAML-style frontmatter:

```markdown
---
title: Getting started
section: Start Here
order: 1
summary: Install mojodoc and build your first documentation site.
---
```

| Field | Default | Purpose |
| --- | --- | --- |
| `title` | First `# Heading` or filename | Sidebar label, `<title>`, and search title |
| `section` | Folder name, or `Start here` at the top level | Groups pages under sidebar sections |
| `order` | `1000` | Sort order within a section (ties sort alphabetically) |
| `summary` | First paragraph | `<meta name="description">`, search snippet, and `llms.txt` blurb |

## Pages-only mode

To build a documentation site for a tool, RFC collection, or spec without any Mojo source tree, run in pages-only mode:

```bash
mojodoc --pages-only --open
```

When `[pages] dir` is configured and no Mojo package exists in the current directory, `mojodoc` selects pages-only mode automatically. It skips `mojo doc` and still writes the 3-column site, `search-index.json`, and `llms.txt`.

## GitHub-style callout admonitions

Prefix any blockquote with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, or `[!CAUTION]`. Callouts work in both Markdown guides and Mojo docstrings:

> [!NOTE]
> Useful context that readers should keep in mind while skimming a guide.

> [!TIP]
> Shortcuts and best practices, such as pressing `/` anywhere on the page to open search.

> [!IMPORTANT]
> Architectural constraints or invariants that affect correctness.

> [!WARNING]
> Caveats that require attention before deploying to production.

> [!CAUTION]
> Destructive operations or breaking behavior that could lose data.

## Reading and code helpers

Every fenced code block includes a language label and a Copy button. Structs and traits wrap their methods in collapsible disclosures with a Collapse methods / Expand methods toggle at the top of the module page. Every guide and module page also includes a Copy Markdown button for pasting a single page directly into an AI chat.

## Search (`⌘K` or `/`)

The search index lives in a single external `search-index.json` file that is fetched on first use, keeping individual HTML pages small. In the search dialog you can:

- Click kind filter chips (`All`, `Pages`, `Modules`, `Functions`, `Structs`, `Traits`, `Aliases`) or type prefixes like `def:summarize`, `struct:Palette`, `trait:Renderable`, `mod:metrics`, or `page:custom`.
- Search by type signature using `->`, such as `Color -> String` or `-> Float64`.
- Match symbols by subsequence (`sumlat` finds `summarize_latency`).
