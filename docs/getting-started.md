---
title: Getting started
section: Start Here
order: 1
summary: Install mojodoc from mojo-forge, build your first site, and write Mojo 1.3 docstrings.
---

# Getting started

`mojodoc` turns the docstrings in a Mojo package and any optional Markdown guides into a static site.

## 1. Install from `mojo-forge`

Install `mojodoc` from the [`mojo-forge`](https://prefix.dev/channels/mojo-forge) Pixi channel so Pixi fetches a prebuilt package:

```toml
# pixi.toml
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

> [!NOTE]
> To track the `main` branch instead of a release, add `preview = ["pixi-build"]` under `[workspace]` and set `mojodoc = { git = "https://github.com/ehsanmok/mojodoc.git", branch = "main" }`.

## 2. Build and preview with live reload

Run `mojodoc` on any directory that contains `__init__.mojo`:

```bash
pixi run -e dev mojodoc ./mypackage --open
```

`mojodoc` runs `mojo doc` once, writes the site to `target/doc/`, starts a local HTTP server, and opens a browser tab. Saving any `.mojo` file, `.md` page, or diagram asset rebuilds the site and refreshes the browser.

For CI or one-shot builds:

```bash
pixi run -e dev mojodoc ./mypackage --out-dir target/doc
```

If your repo has no Mojo package, pass `--pages-only` (or omit the path when `[pages] dir` is configured):

```bash
pixi run -e dev mojodoc --pages-only --open
```

## 3. Write Mojo docstrings

`mojodoc` parses Google-style docstrings containing Markdown, fenced code blocks, GitHub callout admonitions, and LaTeX math:

```mojo
def greet(name: String) raises -> String:
    """Return a friendly greeting for a caller.

    > [!TIP]
    > Call `greet` with a trimmed username to avoid extra whitespace.

    Args:
        name: Non-empty display name to greet.

    Returns:
        A formatted greeting string.

    Raises:
        Error: If `name` is empty.

    Example:

    ```mojo
    print(greet("Mojo"))
    ```
    """
    if len(name) == 0:
        raise Error("name cannot be empty")
    return String("Hello, ", name, "!")
```

### Public API re-exports

Put a module docstring at the top of `__init__.mojo` to describe the package. Symbols re-exported from `__init__.mojo` appear in the Public API section on the package landing page, grouped by comment headers:

```mojo
"""My library overview."""

# Core types
from .palette import Color, Palette, Renderable

# Instrumentation
from .metrics import Counter, summarize_latency
```

## 4. CLI reference

```bash
mojodoc [path] [options]
```

| Flag | Description |
| --- | --- |
| `-o, --open` | Serve `target/doc` locally with live reload and open a browser |
| `-p, --port <port>` | Port for the local server (default `3000`, increments if busy) |
| `--out-dir <path>` | Output directory (default `target/doc`) |
| `-b, --base-url <url>` | Base path or full origin (e.g. `/mylib/` or `https://you.github.io/mylib/`) |
| `-r, --repository <url>` | Repository URL for `[src]` links (auto-detected from `git remote`) |
| `-c, --config <path>` | Explicit path to `mojodoc.toml` |
| `--pages-only` | Build Markdown pages only without invoking `mojo doc` |
| `--from-json <file>` | Render from a saved `mojo doc` JSON file |
| `-v, --verbose` | Print warnings, including missing docstrings, and stack traces |

## Next steps

- [Follow the tutorial from an empty folder to a published site](tutorial/01-first-site.md)
- [Walk through the bundled `ember` stub library in the API generation tutorial](api-tutorial.md)
- [Add tutorials, callouts, and pages-only sites](guides-and-pages.md)
- [Choose a theme preset and customize the look](customization.md)
- [Add light/dark Excalidraw diagrams, Mermaid, and math](diagrams-and-math.md)
