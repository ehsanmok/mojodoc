/**
 * llms.txt generation (https://llmstxt.org).
 *
 * `llms.txt` is a compact, link-based index of the library for LLM agents.
 * `llms-full.txt` is the entire API reference as one Markdown document, so an
 * agent can load the whole library into context without crawling pages.
 *
 * Both are pure functions of a DocSite, so they work for any library.
 */

import type {
  DocSite,
  Module,
  Package,
  FunctionItem,
  ProcessedOverload,
  StructItem,
  TraitItem,
  AliasItem,
} from '@mojodoc/transform';
import { pageHref } from '@mojodoc/transform';

const pageUrl = (site: DocSite, urlPath: string, anchor?: string): string =>
  `${site.config.baseUrl}${urlPath}/index.html${anchor ? `#${anchor}` : ''}`;

/** Collapse whitespace so a summary fits on one list line. */
const oneLine = (text: string): string => text.replace(/\s+/g, ' ').trim();

function heading(site: DocSite): { title: string; summary: string } {
  const { llms, name, description } = site.config;
  return {
    title: llms.title || name,
    summary: oneLine(llms.summary || description || site.rootPackage.summary || ''),
  };
}

function linkLine(label: string, url: string, summary: string): string {
  const s = oneLine(summary);
  return s ? `- [${label}](${url}): ${s}` : `- [${label}](${url})`;
}

/** Packages in document order, each with its own non-__init__ modules. */
function walkPackages(pkg: Package): Package[] {
  return [pkg, ...pkg.subpackages.flatMap(walkPackages)];
}

const realModules = (pkg: Package): Module[] => pkg.modules.filter((m) => m.name !== '__init__');

/**
 * Build the llms.txt index: title, summary, notes, the curated public API,
 * and a link to every package and module.
 */
export function buildLlmsTxt(site: DocSite): string {
  const { title, summary } = heading(site);
  const out: string[] = [`# ${title}`, ''];
  if (summary) out.push(`> ${summary}`, '');
  out.push(
    `Version ${site.config.version}. Full API reference in one file: [llms-full.txt](${site.config.baseUrl}llms-full.txt)`,
    ''
  );
  if (site.config.llms.notes) out.push(site.config.llms.notes.trim(), '');

  if (site.pages.length > 0) {
    const sections = [...new Set(site.pages.map((p) => p.section))];
    for (const section of sections) {
      out.push(`## ${section}`, '');
      for (const p of site.pages.filter((x) => x.section === section)) {
        out.push(linkLine(p.title, pageHref(site.config.baseUrl, p), p.summary));
      }
      out.push('');
    }
  }

  if (site.hasApi) {
    const apiItems = site.rootPackage.publicApi.flatMap((s) => s.items);
    if (apiItems.length > 0) {
      out.push('## Public API', '');
      for (const item of apiItems) {
        out.push(
          linkLine(
            `${item.name}`,
            pageUrl(site, item.urlPath, item.anchor),
            `${item.kind}${item.summary ? ` - ${item.summary}` : ''}`
          )
        );
      }
      out.push('');
    }

    for (const pkg of walkPackages(site.rootPackage)) {
      const mods = realModules(pkg);
      if (mods.length === 0 && pkg !== site.rootPackage) continue;
      out.push(`## ${pkg.fullPath}`, '');
      out.push(
        linkLine(
          `${pkg.fullPath} (package overview)`,
          pageUrl(site, pkg.fullPath.replace(/\./g, '/')),
          pkg.summary
        )
      );
      for (const mod of mods) {
        out.push(linkLine(mod.fullPath, pageUrl(site, mod.urlPath), mod.summary));
      }
      out.push('');
    }
  }

  return (
    out
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trimEnd() + '\n'
  );
}

// ---------------------------------------------------------------------------
// llms-full.txt
// ---------------------------------------------------------------------------

const fence = (code: string): string => '```mojo\n' + code.trim() + '\n```';

function overloadMarkdown(name: string, ov: ProcessedOverload, level: number, kind = ''): string[] {
  const h = '#'.repeat(level);
  const out: string[] = [`${h} ${kind}${name}`, '', fence(ov.signature), ''];
  if (ov.deprecated) out.push(`**Deprecated:** ${ov.deprecated}`, '');
  const body = ov.description || ov.summary;
  if (body) out.push(body.trim(), '');
  if (ov.typeParams.length > 0) {
    out.push('**Parameters:**', '');
    for (const p of ov.typeParams) {
      out.push(
        `- \`${p.name}\`${p.type ? `: \`${p.type}\`` : ''}${p.description ? ` - ${oneLine(p.description)}` : ''}`
      );
    }
    out.push('');
  }
  if (ov.args.length > 0) {
    out.push('**Args:**', '');
    for (const a of ov.args) {
      if (a.name === 'self') continue;
      out.push(
        `- \`${a.name}\`: \`${a.type}\`${a.default ? ` = \`${a.default}\`` : ''}${a.description ? ` - ${oneLine(a.description)}` : ''}`
      );
    }
    out.push('');
  }
  if (ov.returns) {
    out.push(
      `**Returns:** \`${ov.returns.type}\`${ov.returns.description ? ` - ${oneLine(ov.returns.description)}` : ''}`,
      ''
    );
  }
  if (ov.raises) out.push(`**Raises:** ${oneLine(ov.raises.description)}`, '');
  return out;
}

function functionMarkdown(fn: FunctionItem, level: number, kind = ''): string[] {
  return fn.overloads.flatMap((ov) => overloadMarkdown(fn.name, ov, level, kind));
}

function structMarkdown(s: StructItem): string[] {
  const out: string[] = [`### struct ${s.name}`, '', fence(s.signature), ''];
  if (s.deprecated) out.push(`**Deprecated:** ${s.deprecated}`, '');
  const body = s.description || s.summary;
  if (body) out.push(body.trim(), '');
  if (s.fields.length > 0) {
    out.push('**Fields:**', '');
    for (const f of s.fields) {
      out.push(`- \`${f.name}\`: \`${f.type}\`${f.summary ? ` - ${oneLine(f.summary)}` : ''}`);
    }
    out.push('');
  }
  for (const m of s.methods) out.push(...functionMarkdown(m, 4));
  return out;
}

function traitMarkdown(t: TraitItem): string[] {
  const out: string[] = [`### trait ${t.name}`, '', fence(t.signature), ''];
  const body = t.description || t.summary;
  if (body) out.push(body.trim(), '');
  for (const m of t.methods) out.push(...functionMarkdown(m, 4));
  return out;
}

function aliasMarkdown(a: AliasItem): string[] {
  const out: string[] = [`### alias ${a.name}`, '', fence(a.signature), ''];
  const body = a.description || a.summary;
  if (body) out.push(body.trim(), '');
  return out;
}

function moduleMarkdown(site: DocSite, mod: Module): string[] {
  const out: string[] = [
    `## module ${mod.fullPath}`,
    '',
    `Page: ${pageUrl(site, mod.urlPath)}`,
    '',
  ];
  const body = mod.description || mod.summary;
  if (body) out.push(body.trim(), '');
  for (const fn of mod.functions) out.push(...functionMarkdown(fn, 3, 'fn '));
  for (const s of mod.structs) out.push(...structMarkdown(s));
  for (const t of mod.traits) out.push(...traitMarkdown(t));
  for (const a of mod.aliases) out.push(...aliasMarkdown(a));
  return out;
}

/**
 * Build llms-full.txt: the whole API reference as Markdown.
 */
export function buildLlmsFullTxt(site: DocSite): string {
  const { title, summary } = heading(site);
  const out: string[] = [`# ${title}`, ''];
  if (summary) out.push(`> ${summary}`, '');
  out.push(`Version ${site.config.version}`, '');
  if (site.config.llms.notes) out.push(site.config.llms.notes.trim(), '');
  const rootDesc = site.rootPackage.description;
  if (rootDesc) out.push(rootDesc.trim(), '');

  for (const p of site.pages) {
    out.push(`## ${p.section}: ${p.title}`, '', `Page: ${pageHref(site.config.baseUrl, p)}`, '');
    if (p.markdown.trim()) out.push(p.markdown.trim(), '');
  }

  if (site.hasApi) {
    for (const pkg of walkPackages(site.rootPackage)) {
      for (const mod of realModules(pkg)) out.push(...moduleMarkdown(site, mod));
      const init = pkg.modules.find((m) => m.name === '__init__');
      if (
        init &&
        (init.functions.length || init.structs.length || init.traits.length || init.aliases.length)
      ) {
        out.push(...moduleMarkdown(site, init));
      }
    }
  }
  return (
    out
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trimEnd() + '\n'
  );
}
