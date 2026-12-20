/**
 * Tests for hand-written markdown pages.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync, mkdtempSync, existsSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { parseJson } from '../packages/parser/src/index.js';
import { transform, buildPages, parseFrontmatter } from '../packages/transform/src/index.js';
import { render, buildLlmsTxt, buildLlmsFullTxt } from '../packages/renderer/src/index.js';
import { layoutTemplate, pageTemplate } from '../packages/renderer/src/templates.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const json = readFileSync(resolve(__dirname, 'fixtures/nested.json'), 'utf-8');

const SOURCES = [
  {
    path: 'index.md',
    content: '---\nsummary: Start.\n---\n# Home\n\nSee [start](getting-started.md#install).\n',
  },
  {
    path: 'getting-started.md',
    content:
      '---\norder: 2\n---\n# Getting started\n\n## Install\n\nRun it.\n\n## Install\n\nAgain.\n',
  },
  {
    path: 'guides/tcp.md',
    content: '# TCP\n\n### Backlog\n\nSee [home](../index.md) and [gone](missing.md).\n',
  },
  { path: 'changelog.md', content: '---\nsection: Reference\ntitle: Changelog\n---\nbody\n' },
];

const site = (extra: Parameters<typeof transform>[1] = {}) =>
  transform(parseJson(json), {
    name: 'demolib',
    pages: SOURCES,
    pagesConfig: { sections: ['Start here', 'Guides', 'Reference'] },
    ...extra,
  });

describe('frontmatter', () => {
  it('parses key: value pairs and returns the body', () => {
    const { meta, body } = parseFrontmatter('---\ntitle: "A: b"\norder: 3\n---\nHello');
    expect(meta).toEqual({ title: 'A: b', order: '3' });
    expect(body).toBe('Hello');
  });
  it('leaves documents without frontmatter alone', () => {
    expect(parseFrontmatter('# Hi').body).toBe('# Hi');
  });
});

describe('buildPages', () => {
  const pages = site().pages;

  it('derives title, section and slug; home has no URL directory', () => {
    const home = pages.find((p) => p.slug === 'index')!;
    expect(home.title).toBe('Home');
    expect(home.urlPath).toBe('');
    const tcp = pages.find((p) => p.slug === 'guides/tcp')!;
    expect(tcp.section).toBe('Guides');
    expect(tcp.urlPath).toBe('docs/guides/tcp');
  });

  it('orders by configured sections, then order, then title', () => {
    expect(pages.map((p) => p.slug)).toEqual([
      'index',
      'getting-started',
      'guides/tcp',
      'changelog',
    ]);
  });

  it('rewrites relative .md links and leaves unknown ones', () => {
    expect(pages[0].html).toContain('href="/docs/getting-started/index.html#install"');
    const tcp = pages.find((p) => p.slug === 'guides/tcp')!;
    expect(tcp.html).toContain('href="/index.html"');
    expect(tcp.html).toContain('href="missing.md"');
  });

  it('anchors headings uniquely and collects them', () => {
    const gs = pages.find((p) => p.slug === 'getting-started')!;
    expect(gs.headings.map((h) => h.id)).toEqual(['install', 'install-1']);
    expect(gs.html).toContain('<h2 id="install">');
  });

  it('works with no sections configured', () => {
    expect(buildPages(SOURCES, '/', { title: 'Docs', sections: [] })).toHaveLength(4);
  });
});

describe('page rendering', () => {
  const s = site();
  it('renders breadcrumb, table of contents and prev/next', () => {
    const page = s.pages.find((p) => p.slug === 'getting-started')!;
    const { html, toc } = pageTemplate(page, s);
    expect(html).toContain('Start here');
    expect(html).toContain('Previous');
    expect(html).toContain('Next');
    expect(toc).toContain('href="#install"');
  });

  it('adds pages nav and header links to every layout', () => {
    const html = layoutTemplate(
      'x',
      site({ nav: { links: [{ label: 'GitHub', url: 'https://g.com/x' }] } }),
      'demolib'
    );
    expect(html).toContain('class="header-nav"');
    expect(html).toContain('>Docs<');
    expect(html).toContain('href="https://g.com/x"');
    expect(html).toContain('pages-nav');
  });

  it('indexes pages and headings in search', () => {
    const items = s.searchIndex.items.filter((i) => i.kind === 'page');
    expect(items.some((i) => i.name === 'Getting started › Install')).toBe(true);
  });

  it('writes pages to disk and uses index.md as the site root', async () => {
    const out = mkdtempSync(join(tmpdir(), 'mojodoc-pages-'));
    await render(s, out);
    expect(existsSync(join(out, 'docs/guides/tcp/index.html'))).toBe(true);
    expect(readFileSync(join(out, 'index.html'), 'utf-8')).toContain('Home');
  });

  it('keeps the redirect root when there is no index.md', async () => {
    const out = mkdtempSync(join(tmpdir(), 'mojodoc-pages-'));
    await render(site({ pages: [SOURCES[3]] }), out);
    expect(readFileSync(join(out, 'index.html'), 'utf-8')).toContain('Redirecting');
  });
});

describe('llms with pages', () => {
  it('lists pages in llms.txt and includes their markdown in llms-full.txt', () => {
    const s = site();
    expect(buildLlmsTxt(s)).toContain('- [Getting started](/docs/getting-started/index.html)');
    expect(buildLlmsFullTxt(s)).toContain('Run it.');
  });
});

describe('rich markdown (LaTeX, Mermaid, Excalidraw assets)', () => {
  it('renders inline and display LaTeX math with KaTeX while leaving code blocks untouched', () => {
    const s = site({
      pages: [
        {
          path: 'math.md',
          content: [
            '# Math',
            '',
            'Inline $E = mc^2$ and code `$not_math$` and price $10.',
            '',
            '$$\\int_0^1 e^{-x^2}\\,dx$$',
          ].join('\n'),
        },
      ],
    });
    const html = s.pages[0].html;
    expect(html).toContain('class="katex"');
    expect(html).toContain('class="math-display"');
    expect(html).toContain('<code>$not_math$</code>');
    expect(html).toContain('$10');
  });

  it('converts mermaid fenced blocks into renderable mermaid containers', () => {
    const s = site({
      pages: [
        {
          path: 'diag.md',
          content: '# Diagrams\n\n```mermaid\nflowchart LR\n  A --> B\n```\n',
        },
      ],
    });
    expect(s.pages[0].html).toContain('<div class="mermaid-diagram"><pre class="mermaid">');
  });

  it('rewrites relative image and Excalidraw asset paths and tags Excalidraw images', () => {
    const s = site({
      baseUrl: '/mylib/',
      pages: [
        {
          path: 'guides/arch.md',
          content:
            '# Arch\n\n![Flow](../diagrams/flow.excalidraw.svg)\n![Logo](../images/logo.png)\n',
        },
      ],
      pageAssets: [
        { path: 'diagrams/flow.excalidraw.svg', sourcePath: '/tmp/flow.excalidraw.svg' },
        { path: 'images/logo.png', sourcePath: '/tmp/logo.png' },
      ],
    });
    const html = s.pages[0].html;
    expect(html).toContain('src="/mylib/docs/assets/diagrams/flow.excalidraw.svg"');
    expect(html).toContain('class="excalidraw-img"');
    expect(html).toContain('src="/mylib/docs/assets/images/logo.png"');
  });
});
