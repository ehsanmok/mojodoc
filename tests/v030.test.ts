/**
 * Tests for mojodoc v0.3.0 features, UX upgrades, and performance/payload invariants.
 */

import { describe, it, expect } from 'vitest';
import { mkdtempSync, readFileSync, existsSync, writeFileSync, rmSync } from 'fs';
import { execFileSync } from 'child_process';
import { resolve, dirname, join } from 'path';
import { tmpdir } from 'os';
import { fileURLToPath } from 'url';
import { gzipSync } from 'zlib';

import { parseJson } from '../packages/parser/src/index.js';
import {
  transform,
  transformPagesOnly,
  renderMarkdown,
  renderPageMarkdown,
} from '../packages/transform/src/index.js';
import { render, layoutTemplate, moduleTemplate } from '../packages/renderer/src/index.js';
import { parseToml } from '../packages/cli/src/toml.js';
import { loadConfig } from '../packages/cli/src/config.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const nestedJson = readFileSync(resolve(__dirname, 'fixtures/nested.json'), 'utf-8');

describe('v0.3.0 TOML & config upgrades', () => {
  it('parses triple-quoted multi-line strings (""" and \'\'\')', () => {
    const parsed = parseToml(`
[llms]
enabled = true
notes = """
Line one of notes.
Line two with "quotes" inside.
"""
raw = '''
Literal line A
Literal line B
'''
`);
    const llms = parsed.llms as Record<string, unknown>;
    expect(llms.enabled).toBe(true);
    expect(llms.notes).toBe('Line one of notes.\nLine two with "quotes" inside.\n');
    expect(llms.raw).toBe('Literal line A\nLiteral line B\n');
  });

  it('loads valid theme presets and ignores unknown ones', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'mojodoc-preset-'));
    try {
      const cfgPath = join(dir, 'mojodoc.toml');
      writeFileSync(cfgPath, '[theme]\npreset = "nord"\n');
      const cfg = await loadConfig(cfgPath, dir);
      expect(cfg.theme.preset).toBe('nord');

      writeFileSync(cfgPath, '[theme]\npreset = "nonexistent"\n');
      const fallback = await loadConfig(cfgPath, dir);
      expect(fallback.theme.preset).toBeUndefined();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('v0.3.0 rich authoring & dual-theme Excalidraw', () => {
  it('converts GitHub-style callout admonitions into styled callout boxes', () => {
    const html = renderMarkdown(`
> [!NOTE]
> Helpful context.

> [!WARNING]
> Watch out for edge cases.

> [!TIP]
> Press \`/\` to search.
`);
    expect(html).toContain('class="callout callout-note"');
    expect(html).toContain('<div class="callout-title">Note</div>');
    expect(html).toContain('class="callout callout-warning"');
    expect(html).toContain('class="callout callout-tip"');
    expect(html).not.toContain('[!NOTE]');
  });

  it('wraps fenced code blocks with language badge and Copy button while keeping mermaid containers', () => {
    const { html } = renderPageMarkdown(`
\`\`\`mojo
def add(a: Int, b: Int) -> Int:
    return a + b
\`\`\`

\`\`\`mermaid
flowchart LR
  A --> B
\`\`\`
`);
    expect(html).toContain('class="code-block"');
    expect(html).toContain('class="code-lang">mojo</span>');
    expect(html).toContain('class="code-copy-btn"');
    expect(html).toContain('class="mermaid-diagram"');
    expect(html).not.toContain('code-lang">mermaid');
  });

  it('decodes HTML entities in extracted page heading text (no &amp; double-escaping)', () => {
    const { headings } = renderPageMarkdown('## Traits & Aliases\n\nBody');
    expect(headings).toHaveLength(1);
    expect(headings[0].text).toBe('Traits & Aliases');
  });

  it('emits native light/dark Excalidraw pairs when a sibling .dark.excalidraw.svg exists', () => {
    const site = transform(parseJson(nestedJson), {
      pages: [
        {
          path: 'index.md',
          content:
            '# Home\n\n![Arch](diagrams/arch.excalidraw.svg)\n\n![Solo](diagrams/solo.excalidraw.svg)',
        },
      ],
      pageAssets: [
        { path: 'diagrams/arch.excalidraw.svg', sourcePath: '/a' },
        { path: 'diagrams/arch.dark.excalidraw.svg', sourcePath: '/b' },
        { path: 'diagrams/solo.excalidraw.svg', sourcePath: '/c' },
      ],
    });
    const html = site.pages[0].html;
    expect(html).toContain('class="excalidraw-pair"');
    expect(html).toContain('class="excalidraw-img excalidraw-light"');
    expect(html).toContain('class="excalidraw-img excalidraw-dark"');
    expect(html).toContain('arch.dark.excalidraw.svg');
    // Single-file fallback stays backwards compatible
    expect(html).toContain('class="excalidraw-img" src="/docs/assets/diagrams/solo.excalidraw.svg"');
  });
});

describe('v0.3.0 UX, presets, and pages-only mode', () => {
  it('renders theme preset, 3-col right TOC, spotlight filter chips, and omits Google Fonts for custom fonts', () => {
    const site = transform(parseJson(nestedJson), {
      theme: { preset: 'forest', fontSans: '"Inter Custom", sans-serif' },
    });
    const html = layoutTemplate('<p>Body</p>', site, 'demolib', '<a href="#intro">Intro</a>');
    expect(html).toContain('data-preset="forest"');
    expect(html).toContain('id="toc-rail"');
    expect(html).toContain('data-kind="struct"');
    expect(html).toContain('data-kind="module"');
    expect(html).not.toContain('fonts.googleapis.com');
  });

  it('renders collapsible struct methods and Copy Markdown action on module pages', () => {
    const site = transform(parseJson(nestedJson));
    const netPkg = site.rootPackage.subpackages.find((p) => p.name === 'net');
    const tcpMod = netPkg?.modules.find((m) => m.name === 'tcp');
    expect(tcpMod).toBeDefined();
    const html = moduleTemplate(tcpMod!);
    expect(html).toContain('copy-md-btn');
    expect(html).toContain('method-disclosure');
    expect(html).toContain('toggle-methods-btn');
  });

  it('builds a full static site in pages-only mode without a Mojo package', async () => {
    const outDir = mkdtempSync(join(tmpdir(), 'mojodoc-pages-only-'));
    try {
      const site = transformPagesOnly({
        name: 'myguide',
        version: '0.3.0',
        description: 'Pure markdown documentation.',
        pagesConfig: { title: 'Docs', sections: ['Guides'] },
        pages: [
          { path: 'index.md', content: '# Welcome\n\nSee [Setup](setup.md).' },
          {
            path: 'setup.md',
            content: '---\ntitle: Setup\nsection: Guides\n---\n\n# Setup\n\n## Install\n\nRun it.',
          },
        ],
      });
      expect(site.hasApi).toBe(false);
      expect(site.pages).toHaveLength(2);

      await render(site, outDir);

      expect(existsSync(join(outDir, 'index.html'))).toBe(true);
      expect(existsSync(join(outDir, 'docs/setup/index.html'))).toBe(true);
      expect(existsSync(join(outDir, 'search-index.json'))).toBe(true);
      expect(existsSync(join(outDir, 'llms.txt'))).toBe(true);
      expect(existsSync(join(outDir, 'llms-full.txt'))).toBe(true);

      const llms = readFileSync(join(outDir, 'llms.txt'), 'utf-8');
      expect(llms).toContain('Setup');
      expect(llms).not.toContain('## Public API');
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });
});

describe('v0.3.0 performance & lightweight payload invariants', () => {
  it('externalizes search-index.json, ships lean gzipped assets, and renders quickly', async () => {
    const outDir = mkdtempSync(join(tmpdir(), 'mojodoc-perf-'));
    try {
      const site = transform(parseJson(nestedJson), {
        pages: [{ path: 'index.md', content: '# Home\n\n## Quickstart\n\nHello.' }],
      });

      const t0 = performance.now();
      await render(site, outDir);
      const elapsedMs = performance.now() - t0;

      // Parallel build I/O should render this multi-module site well under 250ms
      expect(elapsedMs).toBeLessThan(250);

      // HTML pages must NOT inline window.SEARCH_INDEX
      const homeHtml = readFileSync(join(outDir, 'index.html'), 'utf-8');
      const pkgHtml = readFileSync(join(outDir, 'demolib/index.html'), 'utf-8');
      expect(homeHtml).not.toContain('window.SEARCH_INDEX');
      expect(pkgHtml).not.toContain('window.SEARCH_INDEX');

      // search-index.json is minified (single-line) and includes modules
      const indexRaw = readFileSync(join(outDir, 'search-index.json'), 'utf-8');
      expect(indexRaw.includes('\n')).toBe(false);
      const index = JSON.parse(indexRaw) as { items: Array<{ kind: string }> };
      expect(index.items.some((item) => item.kind === 'module')).toBe(true);

      // Combined minified CSS + JS must stay lean (<55 KB raw, <15 KB gzipped)
      const css = readFileSync(join(outDir, 'assets/styles.css'));
      const js = readFileSync(join(outDir, 'assets/main.js'));
      expect(css.length + js.length).toBeLessThan(55_000);
      expect(gzipSync(css).length + gzipSync(js).length).toBeLessThan(15_000);
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });

  it('resolves local type links against decl.name even when config name differs', () => {
    const site = transform(parseJson(nestedJson), { name: 'workspace-alias' });
    const netPkg = site.rootPackage.subpackages.find((p) => p.name === 'net');
    const tcpMod = netPkg?.modules.find((m) => m.name === 'tcp');
    const html = moduleTemplate(tcpMod!);
    expect(html).toContain('href="/demolib/net/address/index.html#ipaddr"');
    expect(html).not.toContain('href="/workspace-alias/');
  });
});

describe('v0.3.0 regression guards (nav links, base_url, CLI end-to-end)', () => {
  it('supports both inline-table and pipe-delimited [nav] links in TOML', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'mojodoc-navlinks-'));
    try {
      const cfgPath = join(dir, 'mojodoc.toml');
      writeFileSync(
        cfgPath,
        `
[nav]
links = [
  { label = "Showcase", url = "https://ehsanmok.github.io/flare/" },
  "Changelog|https://github.com/ehsanmok/mojodoc/releases",
]
`
      );
      const cfg = await loadConfig(cfgPath, dir);
      expect(cfg.nav.links).toEqual([
        { label: 'Showcase', url: 'https://ehsanmok.github.io/flare/' },
        { label: 'Changelog', url: 'https://github.com/ehsanmok/mojodoc/releases' },
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('preserves https:// in root redirect and normalizes missing trailing slash on baseUrl', async () => {
    const outDir = mkdtempSync(join(tmpdir(), 'mojodoc-baseurl-'));
    try {
      const site = transform(parseJson(nestedJson), {
        baseUrl: 'https://ehsanmok.github.io/mylib',
      });
      expect(site.config.baseUrl).toBe('https://ehsanmok.github.io/mylib/');
      await render(site, outDir);

      const redirectHtml = readFileSync(join(outDir, 'index.html'), 'utf-8');
      expect(redirectHtml).toContain('url=https://ehsanmok.github.io/mylib/demolib/');
      expect(redirectHtml).not.toContain('https:/ehsanmok');
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });

  it('CLI --version, --from-json, and --pages-only run end-to-end cleanly', () => {
    const repoRoot = resolve(__dirname, '..');
    const cliBin = resolve(repoRoot, 'packages/cli/dist/index.js');
    const outJson = mkdtempSync(join(tmpdir(), 'mojodoc-cli-json-'));
    const outPages = mkdtempSync(join(tmpdir(), 'mojodoc-cli-pages-'));
    try {
      const version = execFileSync(process.execPath, [cliBin, '--version'], {
        cwd: repoRoot,
        encoding: 'utf-8',
      }).trim();
      expect(version).toBe('0.3.0');

      execFileSync(
        process.execPath,
        [cliBin, '--from-json', resolve(__dirname, 'fixtures/nested.json'), '--out-dir', outJson],
        { cwd: repoRoot, stdio: 'pipe' }
      );
      expect(existsSync(join(outJson, 'demolib/index.html'))).toBe(true);
      expect(existsSync(join(outJson, 'search-index.json'))).toBe(true);
      expect(existsSync(join(outJson, 'llms.txt'))).toBe(true);

      execFileSync(process.execPath, [cliBin, '--pages-only', '--out-dir', outPages], {
        cwd: repoRoot,
        stdio: 'pipe',
      });
      const home = readFileSync(join(outPages, 'index.html'), 'utf-8');
      expect(home).toContain('Showcase');
      expect(home).toContain('mojo-forge');
      expect(home).toContain('excalidraw-pair');
      expect(home).not.toContain('window.SEARCH_INDEX');
      expect(existsSync(join(outPages, 'docs/api-tutorial/index.html'))).toBe(true);
    } finally {
      rmSync(outJson, { recursive: true, force: true });
      rmSync(outPages, { recursive: true, force: true });
    }
  });
});
