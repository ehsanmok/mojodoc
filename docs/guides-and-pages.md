---
title: Guides and pages
section: Guides
order: 3
summary: Add tutorials, a home page and a changelog in plain markdown.
---

# Guides and pages

API docs answer "what does this do?". Guides answer "how do I use it?". Add markdown pages next to the API reference by pointing mojodoc at a folder:

```toml
[pages]
dir = "docs"
title = "Docs"                                   # header link label
sections = ["Start here", "Guides", "Reference"] # sidebar order
```

```
docs/
├── index.md            # becomes the site home page
├── getting-started.md
├── guides/
│   ├── tcp.md
│   └── tls.md
└── changelog.md
```

## Frontmatter

Every key is optional:

```markdown
---
title: Your first connection
section: Start here
order: 2
summary: One line shown in search and llms.txt.
---

# Your first connection

Content...
```

| Key | Default |
| --- | --- |
| `title` | the first `# Heading`, then the file name |
| `section` | the folder name, or "Start here" for top-level files |
| `order` | within a section, ascending; ties sort by title |
| `summary` | the first paragraph |

The leading `# Heading` is used as the page title and not repeated in the body.

## Linking

Link between pages with relative `.md` paths. mojodoc rewrites them to the generated URLs, and the links still work when you browse the folder on GitHub:

```markdown
See [TCP in depth](guides/tcp.md#streams) or go [home](../index.md).
```

Link to API items from anywhere with the generated path, for example `/mylib/net/tcp/index.html#tcpstream` (include your `base_url`).

## What pages get

- A sidebar grouped by section, with the current page highlighted.
- An "On this page" table of contents built from `##` and `###` headings, with anchor links.
- Previous / next links following sidebar order.
- Syntax-highlighted code blocks, tables, task lists and callouts (blockquotes).
- Search entries for each page and each heading.
- A place in `llms.txt` and `llms-full.txt`.

## Home page

If the folder has an `index.md` it becomes the site root. Without it, the root redirects to the API reference. The header always shows `Docs` and `API` links so readers can move between the two.
