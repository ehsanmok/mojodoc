---
title: 3. The public API
section: Tutorial
order: 3
summary: Re-export names from __init__.mojo, group them, and control the sidebar.
---

# 3. The public API

Readers want to know what to import before they care which file it lives in. `__init__.mojo` answers that.

## Re-export with headings

Replace `tinystats/__init__.mojo` with:

````mojo
"""Small descriptive statistics for lists of numbers.

Example:

```mojo
from tinystats import Summary

print(Summary([2.0, 4.0, 4.0, 10.0]).describe())
```
"""

# Averages
from .basic import mean

# Summaries
from .summary import Describe, Summary, clamp
````

Then save this next to `pixi.toml` as `main.mojo`:

~~~mojo
from tinystats import Summary, clamp, mean


def main() raises:
    print(mean([2.0, 4.0, 4.0, 10.0]))
    print(Summary([2.0, 4.0, 4.0, 10.0]).describe())
    print(clamp[0, 100](250))
~~~

```bash
pixi run -e dev mojo run -I . main.mojo
```

```text
5.0
n=4 mean=5.0 variance=9.0
100
```

## What the page does with it

![Re-exports feed the Public API table, modules feed the sidebar and search](../diagrams/tutorial-public-api.excalidraw.svg)

Start at the top left. Each `from .module import ...` line adds its names to the Public API table on the package page, and the `#` comment above it becomes the group heading, here "Averages" and "Summaries". The other boxes show that the sidebar and search come from the modules, so a name you do not re-export still has a page and can still be found.

A heading comment must be shorter than 50 characters and contain no colon, or it is ignored.

## Order and hide modules

Modules appear alphabetically. To change that, create `mojodoc.toml` next to `pixi.toml`:

```toml
[nav]
order = ["summary", "basic"]
```

`order` lists the modules that come first. `hide = ["basic"]` would remove a module from the sidebar; its page is still built and `mean` stays in the Public API table.

## Search

Build again, open the site and press `⌘K` or `/`. Try `struct:Summary`, `mod:basic`, or a type signature such as `-> String`. The [guides reference](../guides-and-pages.md#search-k-or) lists every filter.

## A larger example

The [API generation tutorial](../api-tutorial.md) walks through `ember`, the package bundled with `mojodoc`, and links each declaration to its live page.

Next: [4. Pages and navigation](04-pages-and-nav.md).
