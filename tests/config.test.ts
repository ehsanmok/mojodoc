/**
 * Tests for config loading (TOML subset parser, precedence, nav options).
 */

import { describe, it, expect } from 'vitest';
import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve, dirname } from 'path';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { parseToml } from '../packages/cli/src/toml.js';
import { loadConfig } from '../packages/cli/src/config.js';
import { parseJson } from '../packages/parser/src/index.js';
import { transform } from '../packages/transform/src/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

function project(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'mojodoc-cfg-'));
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content);
  return dir;
}

describe('parseToml', () => {
  it('parses tables, scalars, arrays and comments', () => {
    const t = parseToml(`
      top = 1 # comment
      [theme]
      accent = "#7c3aed" # purple
      dark = true
      [nav]
      order = [
        "net",   # first
        'http',
      ]
      [a.b]
      c = "x#y"
    `);
    expect(t.top).toBe(1);
    expect(t.theme).toEqual({ accent: '#7c3aed', dark: true });
    expect((t.nav as { order: string[] }).order).toEqual(['net', 'http']);
    expect((t.a as { b: { c: string } }).b.c).toBe('x#y');
  });

  it('skips constructs it does not understand instead of failing', () => {
    const t = parseToml(`
      [dependencies]
      mojodoc = { git = "https://example.com/x.git", branch = "main" }
      ok = "yes"
    `);
    expect((t.dependencies as { ok: string }).ok).toBe('yes');
  });
});

describe('loadConfig', () => {
  it('reads name and version from the workspace table, not the first name = anywhere', async () => {
    const dir = project({
      'pixi.toml': `[workspace]\nname = "mylib"\nversion = "2.3.4"\n\n[dependencies]\nname = "other"\n`,
    });
    const cfg = await loadConfig(undefined, dir);
    expect(cfg.package.name).toBe('mylib');
    expect(cfg.package.version).toBe('2.3.4');
    expect(cfg.site.title).toBe('mylib - API Documentation');
  });

  it('mojodoc.toml overrides [tool.mojodoc] in pixi.toml', async () => {
    const dir = project({
      'pixi.toml': `[workspace]\nname = "mylib"\n[tool.mojodoc.theme]\naccent = "#111111"\nmode = "dark"\n`,
      'mojodoc.toml': `[theme]\naccent = "#222222"\ncustom_css = "extra.css"\n[llms]\nenabled = false\n`,
    });
    const cfg = await loadConfig(undefined, dir);
    expect(cfg.theme.accent).toBe('#222222');
    expect(cfg.theme.mode).toBe('dark'); // from pixi.toml, not overridden
    expect(cfg.theme.customCss).toBe(resolve(dir, 'extra.css'));
    expect(cfg.llms.enabled).toBe(false);
  });

  it('errors when an explicit config path is missing', async () => {
    const dir = project({});
    await expect(loadConfig('nope.toml', dir)).rejects.toThrow(/not found/);
  });
});

describe('pages config', () => {
  it('resolves the pages dir and parses header links', async () => {
    const dir = project({
      'mojodoc.toml': `[pages]\ndir = "docs"\ntitle = "Guides"\nsections = ["A", "B"]\n[nav]\nlinks = ["Blog|/blog/", "Repo|https://x.dev/r", "bad"]\n`,
    });
    const cfg = await loadConfig(undefined, dir);
    expect(cfg.pages).toEqual({ dir: resolve(dir, 'docs'), title: 'Guides', sections: ['A', 'B'] });
    expect(cfg.nav.links).toEqual([
      { label: 'Blog', url: '/blog/' },
      { label: 'Repo', url: 'https://x.dev/r' },
    ]);
  });
});

describe('nav config', () => {
  const json = readFileSync(resolve(__dirname, 'fixtures/nested.json'), 'utf-8');

  it('hides names and dotted paths, and orders listed names first', () => {
    const site = transform(parseJson(json), {
      nav: { hide: ['errors', 'net.tls'], order: ['net', 'http'] },
    });
    const root = site.navTree[0];
    expect(root.children.map((c) => c.name)).toEqual(['net', 'http']);
    const net = root.children[0];
    expect(net.children.map((c) => c.name)).toEqual(['address', 'tcp']);
  });
});
