---
title: Getting started
section: Guides
order: 1
summary: Generate and preview documentation for a Mojo package in two minutes.
---

# Getting started

mojodoc turns the docstrings in your Mojo package into a searchable documentation site. It needs a **pixi-based project** (a `pixi.toml`) and a package directory that contains `__init__.mojo`.

## 1. Add mojodoc to your project

```toml
# pixi.toml
[workspace]
channels = ["https://conda.modular.com/max", "conda-forge"]
preview = ["pixi-build"]

[feature.dev.dependencies]
mojodoc = { git = "https://github.com/ehsanmok/mojodoc.git", branch = "main" }

[environments]
dev = { features = ["dev"] }
```

## 2. Generate and preview

```bash
pixi run -e dev mojodoc ./mypackage --open
```

This builds the site into `target/doc/`, starts a local server and opens your browser. While it runs, saving a `.mojo` file (or a markdown page, see [Guides and pages](guides-and-pages.md)) rebuilds the site and reloads the browser.

Build without serving:

```bash
pixi run -e dev mojodoc ./mypackage
```

## 3. Write good docstrings

mojodoc reads Google-style docstrings:

```mojo
fn greet(name: String) raises -> String:
    """Return a friendly greeting.

    Args:
        name: Who to greet.

    Returns:
        The greeting.

    Raises:
        Error: If name is empty.

    Example:
        ```mojo
        print(greet("Alice"))
        ```
    """
    ...
```

Put a docstring at the top of `__init__.mojo` to describe the whole package. The names you re-export from `__init__.mojo` become the **public API** section on the package page. Group them with comments to get named sections.

## What you get

- One page per package and module, nested to any depth, with a navigation tree and breadcrumbs.
- Full-text search on `Cmd/Ctrl+K`.
- `[src]` links to your repository (auto-detected from `git remote`).
- `llms.txt` and `llms-full.txt` for AI agents, see [llms.txt](llms-txt.md).

## Next steps

- [Customize the look and navigation](customization.md)
- [Add tutorials and guides](guides-and-pages.md)
- [Publish to GitHub Pages](publishing.md)
