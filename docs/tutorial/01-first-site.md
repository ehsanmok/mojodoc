---
title: 1. A first site
section: Tutorial
order: 1
summary: Create a small Mojo package, give it docstrings, and build it into a site.
---

# 1. A first site

This tutorial documents a small package called `tinystats` from an empty folder to a published site. In this chapter you get one function onto a web page.

## The code to document

A docstring is the string right under a declaration. Here is a complete program with one documented function:

```mojo
def mean(values: List[Float64]) raises -> Float64:
    """Return the arithmetic mean of a list.

    Args:
        values: Numbers to average.

    Returns:
        The sum divided by the count.

    Raises:
        Error: If `values` is empty.
    """
    if len(values) == 0:
        raise Error("mean of an empty list")
    var total = 0.0
    for v in values:
        total += v
    return total / Float64(len(values))


def main() raises:
    print(mean([2.0, 4.0, 4.0, 10.0]))
```

<!-- output -->
```text
5.0
```

## Set up the project

`mojodoc` documents a package, which is a directory with an `__init__.mojo`. Make this layout:

```text
tinystats-project/
├── pixi.toml
└── tinystats/
    ├── __init__.mojo
    └── basic.mojo
```

`pixi.toml` installs Mojo and `mojodoc`. The `name` and `version` here also appear on the site:

```toml
[workspace]
name = "tinystats"
version = "0.1.0"
channels = [
  "https://prefix.dev/mojo-forge",
  "https://conda.modular.com/max",
  "conda-forge",
]
platforms = ["linux-64", "osx-arm64"]

[feature.dev.dependencies]
mojo = ">=1.3.0,<2.0.0"
mojodoc = ">=0.3.0,<0.4"

[environments]
dev = { features = ["dev"] }
```

`tinystats/basic.mojo` is the function above without `main`, with a docstring for the module at the top:

```mojo
"""Averages."""


def mean(values: List[Float64]) raises -> Float64:
    """Return the arithmetic mean of a list.

    Args:
        values: Numbers to average.

    Returns:
        The sum divided by the count.

    Raises:
        Error: If `values` is empty.
    """
    if len(values) == 0:
        raise Error("mean of an empty list")
    var total = 0.0
    for v in values:
        total += v
    return total / Float64(len(values))
```

`tinystats/__init__.mojo` describes the package and re-exports the function:

```mojo
"""Small descriptive statistics for lists of numbers."""

from .basic import mean
```

## Build it

```bash
pixi install
pixi run -e dev mojodoc ./tinystats
```

`target/doc/` now holds the whole site:

```text
target/doc/
├── index.html               # redirects to /tinystats/
├── tinystats/index.html     # package page
├── tinystats/basic/index.html
├── assets/styles.css
├── assets/main.js
├── search-index.json
├── llms.txt
└── llms-full.txt
```

![The package and pixi.toml go through mojo doc and mojodoc to target/doc](../diagrams/tutorial-build.excalidraw.svg)

Follow the diagram from the top. `mojodoc` asks the Mojo compiler (`mojo doc`) for a JSON description of your package, so code that does not compile cannot be documented. It reads the project name and version from `pixi.toml`, then writes static files.

## Look at it

```bash
pixi run -e dev mojodoc ./tinystats --open
```

This serves the site at `http://localhost:3000/` (or the next free port), opens a browser tab, and rebuilds when you save a `.mojo` file. Stop it with `Ctrl+C`.

## Common mistakes

- Opening `target/doc/index.html` from the file system. Asset links start with `/`, so the page needs a server. Use `--open`, or set a base URL as in [chapter 7](07-publishing.md).
- Pointing at a folder without `__init__.mojo` and expecting a package page.

Next: [2. Writing docstrings](02-docstrings.md).
