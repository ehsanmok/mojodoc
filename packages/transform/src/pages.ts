/**
 * Hand-written markdown pages (guides, tutorials, changelog...) that sit
 * next to the generated API reference.
 *
 * A page is a `.md` file with optional frontmatter:
 *
 *     ---
 *     title: Your first server
 *     section: Start here
 *     order: 2
 *     summary: One line shown in search and llms.txt.
 *     ---
 */

import type { DocPage, PagesConfig } from './types.js';
import { renderPageMarkdown, extractSummary } from './markdown.js';

export interface PageSource {
  /** Path relative to the pages directory, using "/" separators. */
  path: string;
  content: string;
}

const humanize = (s: string): string =>
  s
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^./, (c) => c.toUpperCase());

/** Split `---` frontmatter (simple `key: value` lines) from the body. */
export function parseFrontmatter(source: string): {
  meta: Record<string, string>;
  body: string;
} {
  const m = source.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!m) return { meta: {}, body: source };
  const meta: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (kv) meta[kv[1].toLowerCase()] = kv[2].trim().replace(/^["']|["']$/g, '');
  }
  return { meta, body: source.slice(m[0].length) };
}

export function slugFor(path: string): string {
  const noExt = path.replace(/\.md$/i, '');
  if (noExt === 'index') return 'index';
  return noExt.replace(/\/index$/, '');
}

export const pageUrlPath = (slug: string): string => (slug === 'index' ? '' : `docs/${slug}`);

/** Full URL of a page's HTML file. */
export const pageHref = (baseUrl: string, page: Pick<DocPage, 'urlPath'>): string =>
  `${baseUrl}${page.urlPath ? page.urlPath + '/' : ''}index.html`;

/**
 * Turn page sources into ordered DocPages. Links between pages written as
 * relative `.md` paths are rewritten to the generated URLs.
 */
export function buildPages(sources: PageSource[], baseUrl: string, config: PagesConfig): DocPage[] {
  const slugs = new Set(sources.map((s) => slugFor(s.path)));

  const pages = sources.map((src): DocPage => {
    const slug = slugFor(src.path);
    const { meta, body } = parseFrontmatter(src.content);

    let markdown = body.replace(/^\s+/, '');
    let h1: string | undefined;
    const h1m = markdown.match(/^#\s+(.+?)\s*#*\s*(?:\r?\n|$)/);
    if (h1m) {
      h1 = h1m[1];
      markdown = markdown.slice(h1m[0].length).replace(/^\s+/, '');
    }

    const dir = src.path.includes('/') ? src.path.slice(0, src.path.lastIndexOf('/')) : '';
    const fileName = slug.split('/').pop() || slug;
    const title = meta.title || h1 || humanize(fileName === 'index' ? 'Overview' : fileName);
    const section = meta.section || (dir ? humanize(dir.split('/')[0]) : 'Start here');
    const order =
      meta.order !== undefined && !isNaN(Number(meta.order)) ? Number(meta.order) : 1000;

    const rendered = renderPageMarkdown(markdown);
    const html = rewriteMdLinks(rendered.html, dir, slugs, baseUrl);

    return {
      slug,
      urlPath: pageUrlPath(slug),
      title,
      section,
      order: slug === 'index' && meta.order === undefined ? -1 : order,
      summary: meta.summary || extractSummary(markdown),
      markdown,
      html,
      headings: rendered.headings,
    };
  });

  const rank = (section: string): number => {
    const i = config.sections.indexOf(section);
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };
  return pages.sort(
    (a, b) =>
      rank(a.section) - rank(b.section) ||
      a.section.localeCompare(b.section) ||
      a.order - b.order ||
      a.title.localeCompare(b.title)
  );
}

/** Rewrite href="other.md#x" / "../guides/x.md" to the generated page URLs. */
function rewriteMdLinks(html: string, dir: string, slugs: Set<string>, baseUrl: string): string {
  return html.replace(/href="([^"]+?\.md)(#[^"]*)?"/gi, (whole, target: string, hash = '') => {
    if (/^[a-z][a-z0-9+.-]*:|^\//i.test(target)) return whole;
    const parts = (dir ? dir.split('/') : []).concat(target.split('/'));
    const stack: string[] = [];
    for (const part of parts) {
      if (part === '..') stack.pop();
      else if (part !== '.' && part !== '') stack.push(part);
    }
    const slug = slugFor(stack.join('/'));
    if (!slugs.has(slug)) return whole;
    const urlPath = pageUrlPath(slug);
    return `href="${baseUrl}${urlPath ? urlPath + '/' : ''}index.html${hash}"`;
  });
}

/** Search entries for pages and their headings. */
export function pageSearchItems(pages: DocPage[]) {
  const items = [];
  for (const p of pages) {
    items.push({
      id: `page:${p.slug}`,
      kind: 'page' as const,
      name: p.title,
      fullPath: `${p.section} / ${p.title}`,
      urlPath: p.urlPath,
      anchor: '',
      signature: '',
      summary: p.summary,
      inputTypes: [],
      outputType: null,
    });
    for (const h of p.headings) {
      items.push({
        id: `page:${p.slug}#${h.id}`,
        kind: 'page' as const,
        name: `${p.title} › ${h.text}`,
        fullPath: `${p.section} / ${p.title}`,
        urlPath: p.urlPath,
        anchor: h.id,
        signature: '',
        summary: '',
        inputTypes: [],
        outputType: null,
      });
    }
  }
  return items;
}
