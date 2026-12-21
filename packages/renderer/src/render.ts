/**
 * Main renderer - generates static HTML site from DocSite with parallel I/O
 * and minified lightweight assets.
 */

import { mkdir, writeFile, rm, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import { dirname, join } from 'path';
import type { DocSite, Module, Package } from '@mojodoc/transform';
import {
  layoutTemplate,
  moduleTemplate,
  packageIndexTemplate,
  customAssetPath,
  pageTemplate,
} from './templates.js';
import { buildLlmsTxt, buildLlmsFullTxt } from './llms.js';
import { styles } from './styles.js';
import { scripts } from './scripts.js';

/** Safely minify CSS by stripping block comments and redundant whitespace. */
export function minifyCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

/** Safely compact JS by removing full-line comments, indentation, and blank lines. */
export function compactJs(js: string): string {
  return js
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('//'))
    .join('\n');
}

const MINIFIED_STYLES = minifyCss(styles);
const COMPACT_SCRIPTS = compactJs(scripts);

interface FileWriteTask {
  dest: string;
  content: string;
}

interface FileCopyTask {
  src: string;
  dest: string;
}

/**
 * Render a DocSite to static HTML files.
 * All directory creation is deduplicated and file writes/copies execute in parallel.
 */
export async function render(site: DocSite, outDir: string): Promise<void> {
  if (existsSync(outDir)) {
    await rm(outDir, { recursive: true, force: true });
  }

  const dirs = new Set<string>([outDir, join(outDir, 'assets')]);
  const writes: FileWriteTask[] = [];
  const copies: FileCopyTask[] = [];

  const queueWrite = (dest: string, content: string) => {
    dirs.add(dirname(dest));
    writes.push({ dest, content });
  };

  const queueCopy = (src: string, dest: string) => {
    dirs.add(dirname(dest));
    copies.push({ src, dest });
  };

  // Static CSS & JS assets (minified/compacted once per process)
  queueWrite(join(outDir, 'assets', 'styles.css'), MINIFIED_STYLES);
  queueWrite(join(outDir, 'assets', 'main.js'), COMPACT_SCRIPTS);

  // User-supplied theme files (logo, favicon, custom CSS)
  const t = site.config.theme;
  for (const file of [t.logo, t.favicon, t.customCss]) {
    if (!file) continue;
    if (!existsSync(file)) throw new Error(`Theme file not found: ${file}`);
    queueCopy(file, join(outDir, customAssetPath(file)));
  }

  // Page image/diagram assets
  for (const asset of site.pageAssets ?? []) {
    if (!existsSync(asset.sourcePath)) continue;
    queueCopy(asset.sourcePath, join(outDir, 'docs', 'assets', asset.path));
  }

  // Compact minified search index (lazy-loaded on search open)
  queueWrite(join(outDir, 'search-index.json'), JSON.stringify(site.searchIndex));

  // LLM-friendly exports (https://llmstxt.org)
  if (site.config.llms.enabled) {
    queueWrite(join(outDir, 'llms.txt'), buildLlmsTxt(site));
    queueWrite(join(outDir, 'llms-full.txt'), buildLlmsFullTxt(site));
  }

  // Precompute page route set once for all rendered pages
  const pageUrlSet = new Set(site.pages.map((p) => p.urlPath));

  // API reference pages (packages & modules)
  if (site.hasApi) {
    collectPackageWrites(site, site.rootPackage, outDir, '', pageUrlSet, queueWrite);
  }

  // Hand-written pages (guides, tutorials)
  for (let i = 0; i < site.pages.length; i++) {
    const page = site.pages[i];
    const { html, toc } = pageTemplate(page, site, i);
    queueWrite(
      join(outDir, page.urlPath, 'index.html'),
      layoutTemplate(html, site, page.urlPath, toc, pageUrlSet)
    );
  }

  // Root index redirect when no index.md home page exists
  const hasHome = site.pages.some((p) => p.slug === 'index');
  if (!hasHome) {
    const targetPath = site.hasApi
      ? `${site.rootPackage.name}/`
      : site.pages[0]
        ? `${site.pages[0].urlPath}/`
        : '';
    const redirectLabel = site.hasApi ? site.rootPackage.name : site.config.name;
    queueWrite(
      join(outDir, 'index.html'),
      rootRedirectTemplate(redirectLabel, targetPath, site.config.baseUrl)
    );
  }

  // Create all unique directories in parallel, then write & copy all files in parallel
  await Promise.all([...dirs].map((dir) => mkdir(dir, { recursive: true })));
  await Promise.all([
    ...writes.map((w) => writeFile(w.dest, w.content)),
    ...copies.map((c) => copyFile(c.src, c.dest)),
  ]);
}

function collectPackageWrites(
  site: DocSite,
  pkg: Package,
  outDir: string,
  parentPath: string,
  pageUrlSet: Set<string>,
  queueWrite: (dest: string, content: string) => void
): void {
  const pkgDir = parentPath ? join(outDir, parentPath, pkg.name) : join(outDir, pkg.name);
  const currentPath = parentPath ? `${parentPath}/${pkg.name}` : pkg.name;

  const { html: indexContent, toc } = packageIndexTemplateWithToc(
    pkg,
    site.config.baseUrl,
    parentPath
  );
  queueWrite(
    join(pkgDir, 'index.html'),
    layoutTemplate(indexContent, site, currentPath, toc, pageUrlSet)
  );

  for (const mod of pkg.modules) {
    if (mod.name === '__init__') continue;
    const modPath = `${currentPath}/${mod.name}`;
    const sourceLink = site.config.repository
      ? buildSourceLink(site.config.repository, site.rootPackage.name, mod.sourceFile)
      : null;
    const { html: modContent, toc: modToc } = moduleTemplateWithToc(
      mod,
      sourceLink,
      site.config.baseUrl
    );
    queueWrite(
      join(pkgDir, mod.name, 'index.html'),
      layoutTemplate(modContent, site, modPath, modToc, pageUrlSet)
    );
  }

  for (const subPkg of pkg.subpackages) {
    collectPackageWrites(site, subPkg, outDir, currentPath, pageUrlSet, queueWrite);
  }
}

function moduleTemplateWithToc(
  mod: Module,
  sourceLink: string | null,
  baseUrl: string
): { html: string; toc: string } {
  const html = moduleTemplate(mod, sourceLink, baseUrl);
  const groups: Array<{
    id: string;
    label: string;
    items: Array<{ name: string; anchor: string }>;
  }> = [];
  if (mod.functions.length > 0) {
    groups.push({
      id: 'functions',
      label: 'Functions',
      items: mod.functions.map((f) => ({ name: f.name, anchor: f.anchor })),
    });
  }
  if (mod.structs.length > 0) {
    groups.push({
      id: 'structs',
      label: 'Structs',
      items: mod.structs.map((s) => ({ name: s.name, anchor: s.anchor })),
    });
  }
  if (mod.traits.length > 0) {
    groups.push({
      id: 'traits',
      label: 'Traits',
      items: mod.traits.map((t) => ({ name: t.name, anchor: t.anchor })),
    });
  }
  if (mod.aliases.length > 0) {
    groups.push({
      id: 'constants',
      label: 'Constants & Aliases',
      items: mod.aliases.map((a) => ({ name: a.name, anchor: a.anchor })),
    });
  }

  if (groups.length === 0) return { html, toc: '' };

  const toc = `<div class="toc-header">On this page</div><ul class="page-toc">${groups
    .map(
      (g) =>
        `<li class="toc-l2"><a href="#${g.id}" class="toc-link">${g.label} <span class="toc-count">${g.items.length}</span></a></li>${g.items
          .map(
            (item) =>
              `<li class="toc-l3"><a href="#${item.anchor}" class="toc-link toc-mono">${escapeHtmlSmall(item.name)}</a></li>`
          )
          .join('')}`
    )
    .join('')}</ul>`;
  return { html, toc };
}

function packageIndexTemplateWithToc(
  pkg: Package,
  baseUrl: string,
  parentPath: string
): { html: string; toc: string } {
  const html = packageIndexTemplate(pkg, baseUrl, parentPath);
  const links: Array<{ id: string; label: string }> = [];
  if (pkg.publicApi.some((s) => s.items.length > 0)) {
    links.push({ id: 're-exports', label: 'Public API' });
  }
  if (pkg.modules.some((m) => m.name !== '__init__')) {
    links.push({ id: 'modules', label: 'Modules' });
  }
  if (pkg.subpackages.length > 0) {
    links.push({ id: 'subpackages', label: 'Subpackages' });
  }
  if (links.length === 0) return { html, toc: '' };

  const toc = `<div class="toc-header">On this page</div><ul class="page-toc">${links
    .map((l) => `<li class="toc-l2"><a href="#${l.id}" class="toc-link">${l.label}</a></li>`)
    .join('')}</ul>`;
  return { html, toc };
}

function escapeHtmlSmall(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function rootRedirectTemplate(label: string, targetPath: string, baseUrl: string): string {
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const targetUrl = `${base}${targetPath.replace(/^\/+/, '')}`;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${targetUrl}"><title>Redirecting...</title><style>body{font-family:system-ui,-apple-system,sans-serif;display:flex;justify-content:center;align-items:center;height:100vh;margin:0;background:#09090b;color:#fafafa}a{color:#ff6b35}</style></head><body><p>Redirecting to <a href="${targetUrl}">${escapeHtmlSmall(label)} documentation</a>...</p></body></html>`;
}

/**
 * Build a source link URL for GitHub/GitLab repositories.
 */
export function buildSourceLink(
  repository: string,
  packageName: string,
  sourceFile: string
): string {
  const repoUrl = repository.replace(/\/$/, '');
  if (repoUrl.includes('gitlab.com')) {
    return `${repoUrl}/-/blob/main/${packageName}/${sourceFile}`;
  }
  return `${repoUrl}/blob/main/${packageName}/${sourceFile}`;
}
