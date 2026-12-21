---
title: Guides and pages
section: Authoring
order: 1
summary: Unify Markdown tutorials with API reference, admonitions, Spotlight search, and pages-only sites.
---

# Guides and pages

API docs explain *what* a symbol does; guides explain *how* the pieces fit together. `mojodoc` renders your Markdown files right beside your API reference in a unified 3-column layout with shared navigation and search.

![3-column reading-first site anatomy](diagrams/site-anatomy.excalidraw.svg)

## Enabling guides

Point `[pages]` at a directory of Markdown files in `mojodoc.toml`:

```toml
[pages]
dir = "docs"
title = "Guides"
sections = ["Start Here", "Authoring", "Distribution"]
```

- `docs/index.md` becomes the site home page (`/`). Without it, `/` redirects straight to your root Mojo package.
- Every other `.md` file becomes `/docs/<slug>/index.html`.
- Relative links like `[Customization](customization.md#theme-presets)` are rewritten automatically to the generated HTML URLs, while external URLs are left untouched.
- A sticky **On this page** table of contents is generated automatically in the right rail with active scroll-spy.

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
| `section` | First path segment or `""` | Groups pages under collapsible sidebar sections |
| `order` | `100` | Sort order within a section (ties sort alphabetically) |
| `summary` | First paragraph | `<meta name="description">`, search snippet, and `llms.txt` blurb |

## Pages-only mode

Need a fast documentation site for a tool, RFC collection, or spec without any Mojo source tree? Run in **pages-only mode**:

```bash
mojodoc --pages-only --open
```

When `[pages] dir` is configured and no Mojo package exists in the current directory, `mojodoc` automatically switches to pages-only mode — skipping `mojo doc` completely while still generating the 3-column site, Spotlight search, and `llms.txt`.

## GitHub-style callout admonitions

Prefix any blockquote with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, or `[!CAUTION]` — they work in both Markdown guides and Mojo docstrings:

> [!NOTE]
> Useful context that readers should keep in mind while skimming a guide.

> [!TIP]
> Shortcuts and best practices — like pressing `/` anywhere on the page to jump straight to Spotlight search.

> [!IMPORTANT]
> Key architectural constraints or invariants that affect correctness.

> [!WARNING]
> Caveats that require attention before deploying to production.

> [!CAUTION]
> Destructive operations or breaking behavior that could lose data.

## Ergonomic reading & code UX

- **One-click code copy**: Every fenced code block automatically gets a language label and a Copy button.
- **Collapsible struct & trait methods**: Dense Mojo types wrap their methods in expandable disclosures with a **Collapse all / Expand all** toggle at the top of the module page.
- **Copy as Markdown**: Every page and module includes a **Copy Markdown** button so readers can paste clean context directly into an AI assistant.

## Spotlight search (`⌘K` or `/`)

The search index lives in a single external `search-index.json` that is lazy-fetched on first use, keeping individual HTML pages tiny. Inside Spotlight you can:

- Click kind filter chips (`All`, `Pages`, `Modules`, `Functions`, `Structs`, `Traits`, `Aliases`) or type prefixes like `fn:summarize`, `struct:Palette`, `trait:Renderable`, `mod:metrics`, or `page:custom`.
- Search by **type signature** using `->`, e.g. `Color -> String` or `-> Float64`.
- Match symbols with fast subsequence matching (`sumlat` finds `summarize_latency`).
