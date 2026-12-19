---
title: llms.txt
section: Guides
order: 4
summary: How mojodoc makes your library easy for AI agents to read.
---

# llms.txt

Every build writes two files to the site root, following [llmstxt.org](https://llmstxt.org). No configuration needed.

| File | Purpose |
| --- | --- |
| `llms.txt` | A short index: title, summary, your guides, your public API and a link to every package and module. Agents read this first and fetch what they need. |
| `llms-full.txt` | The whole reference as one markdown file: guides, then every module with signatures, args, returns, raises, fields and methods. Paste it into a context window. |

Each page also links to `llms.txt` in its `<head>` and footer.

## Make it useful

```toml
[llms]
summary = "One line saying what the library is for."
notes = "Things an agent should know: always call close(), requires Mojo 1.x, errors raise DemoError."
```

`summary` and `notes` appear at the top of both files. The best signal for agents is a good docstring on every public item: the files are built from your docstrings.

## Absolute links

Agents fetch `llms.txt` from a URL, so links should be absolute. Build with a full base URL:

```bash
pixi run -e dev mojodoc ./mylib --base-url https://me.github.io/mylib/
```

## Turn it off

```toml
[llms]
enabled = false
```
