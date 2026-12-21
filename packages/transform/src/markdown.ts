/**
 * Markdown, LaTeX, admonition, code block, and Mojo signature processing.
 */

import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js/lib/core';
import python from 'highlight.js/lib/languages/python';
import bash from 'highlight.js/lib/languages/bash';
import ini from 'highlight.js/lib/languages/ini';
import json from 'highlight.js/lib/languages/json';
import yaml from 'highlight.js/lib/languages/yaml';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import typescript from 'highlight.js/lib/languages/typescript';
import javascript from 'highlight.js/lib/languages/javascript';
import markdownLang from 'highlight.js/lib/languages/markdown';
import diff from 'highlight.js/lib/languages/diff';
import c from 'highlight.js/lib/languages/c';
import cpp from 'highlight.js/lib/languages/cpp';
import rust from 'highlight.js/lib/languages/rust';
import sql from 'highlight.js/lib/languages/sql';
import plaintext from 'highlight.js/lib/languages/plaintext';
import katex from 'katex';

// Register only the languages needed for Mojo documentation (avoids loading 190+ grammars)
hljs.registerLanguage('python', python);
hljs.registerAliases(['mojo', 'py'], { languageName: 'python' });
hljs.registerLanguage('bash', bash);
hljs.registerAliases(['sh', 'shell', 'zsh'], { languageName: 'bash' });
hljs.registerLanguage('ini', ini);
hljs.registerAliases(['toml'], { languageName: 'ini' });
hljs.registerLanguage('json', json);
hljs.registerLanguage('yaml', yaml);
hljs.registerAliases(['yml'], { languageName: 'yaml' });
hljs.registerLanguage('xml', xml);
hljs.registerAliases(['html', 'svg'], { languageName: 'xml' });
hljs.registerLanguage('css', css);
hljs.registerLanguage('typescript', typescript);
hljs.registerAliases(['ts'], { languageName: 'typescript' });
hljs.registerLanguage('javascript', javascript);
hljs.registerAliases(['js'], { languageName: 'javascript' });
hljs.registerLanguage('markdown', markdownLang);
hljs.registerAliases(['md'], { languageName: 'markdown' });
hljs.registerLanguage('diff', diff);
hljs.registerLanguage('c', c);
hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('rust', rust);
hljs.registerAliases(['rs'], { languageName: 'rust' });
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('plaintext', plaintext);
hljs.registerAliases(['text', 'txt'], { languageName: 'plaintext' });

// Create marked instance with syntax highlighting
const marked = new Marked(
  markedHighlight({
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      const normalized = (lang || '').trim().toLowerCase();
      if (normalized === 'mermaid') {
        return escapeHtml(code);
      }
      const language = normalized && hljs.getLanguage(normalized) ? normalized : 'plaintext';
      return hljs.highlight(code, { language }).value;
    },
  })
);

marked.setOptions({
  gfm: true,
  breaks: false,
});

// ============================================================================
// Type Registry - maps type names to their documentation URLs
// ============================================================================

export type TypeRegistry = Map<string, string>;

const STDLIB_BASE = 'https://docs.modular.com/mojo/stdlib';
const SIMD_TYPE_RE =
  /^(Scalar|SIMD|Int8|Int16|Int32|Int64|UInt8|UInt16|UInt32|UInt64|Float16|Float32|Float64)$/;

const STDLIB_BUILTIN_SIMPLE: Record<string, string> = {
  Int: 'builtin/int/Int',
  UInt: 'builtin/int/UInt',
  Bool: 'builtin/bool/Bool',
  String: 'collections/string/string/String',
  StringLiteral: 'builtin/string_literal/StringLiteral',
  StringSlice: 'utils/string_slice/StringSlice',
  Error: 'builtin/error/Error',
  NoneType: 'builtin/none/NoneType',
  Tuple: 'builtin/tuple/',
  List: 'collections/list/List',
  Dict: 'collections/dict/Dict',
  Optional: 'collections/optional/Optional',
  Span: 'memory/span/Span',
  UnsafePointer: 'memory/unsafe_pointer/UnsafePointer',
  Variant: 'utils/variant/Variant',
};

const STDLIB_TRAITS: Record<string, string> = {
  Sized: 'builtin/len/Sized',
  Stringable: 'builtin/str/Stringable',
  Representable: 'builtin/repr/Representable',
  Writable: 'utils/write/Writable',
  Writer: 'utils/write/Writer',
  Formattable: 'utils/format/Formattable',
  Copyable: 'builtin/value/Copyable',
  Movable: 'builtin/value/Movable',
  ExplicitlyCopyable: 'builtin/value/ExplicitlyCopyable',
  CollectionElement: 'builtin/value/CollectionElement',
  EqualityComparable: 'builtin/equality_comparable/EqualityComparable',
  Hashable: 'builtin/hash/Hashable',
  Intable: 'builtin/int/Intable',
  Boolable: 'builtin/bool/Boolable',
  AnyType: 'builtin/anytype/AnyType',
  Defaultable: 'builtin/value/Defaultable',
};

/**
 * Infer a stdlib documentation URL for a type name based on stable URL patterns.
 */
export function inferStdlibUrl(typeName: string): string | null {
  if (SIMD_TYPE_RE.test(typeName)) {
    return `${STDLIB_BASE}/builtin/simd/`;
  }
  if (typeName === 'DType') return `${STDLIB_BASE}/builtin/dtype/DType`;

  const builtinPath = STDLIB_BUILTIN_SIMPLE[typeName];
  if (builtinPath) return `${STDLIB_BASE}/${builtinPath}`;

  const traitPath = STDLIB_TRAITS[typeName];
  if (traitPath) return `${STDLIB_BASE}/${traitPath}`;

  return null;
}

// ============================================================================
// LaTeX Math, Mermaid, Admonitions, and Code Block Enhancements
// ============================================================================

const CODE_SPLIT_RE = /(^```[\s\S]*?^```|`[^`\n]+`)/gm;
const DISPLAY_MATH_RE = /\$\$([\s\S]+?)\$\$/g;
const INLINE_MATH_RE = /(^|[^\\$])\$([^\s$][^$\n]*?[^\s$\\]|[^\s$\\])\$(?!\$)/g;
const CURRENCY_RE = /^\d[\d,.]*$/;

function extractMath(markdown: string): { text: string; placeholders: Map<string, string> } {
  const placeholders = new Map<string, string>();
  let idx = 0;

  const store = (expr: string, displayMode: boolean): string => {
    const key = `MOJODOCMATHPLACEHOLDER${idx++}END`;
    const rendered = katex.renderToString(expr.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
    });
    placeholders.set(key, displayMode ? `<div class="math-display">${rendered}</div>` : rendered);
    return key;
  };

  const parts = markdown.split(CODE_SPLIT_RE);
  const transformed = parts
    .map((part, i) => {
      if (i % 2 === 1) return part;

      let out = part.replace(DISPLAY_MATH_RE, (_m, expr: string) => store(expr, true));
      out = out.replace(INLINE_MATH_RE, (whole, prefix: string, expr: string) => {
        if (CURRENCY_RE.test(expr)) return whole;
        return `${prefix}${store(expr, false)}`;
      });

      return out;
    })
    .join('');

  return { text: transformed, placeholders };
}

function restoreMath(html: string, placeholders: Map<string, string>): string {
  if (placeholders.size === 0) return html;
  let out = html;
  for (const [key, rendered] of placeholders) {
    out = out.replaceAll(`<p>${key}</p>`, rendered);
    out = out.replaceAll(key, rendered);
  }
  return out;
}

const ADMONITION_LABELS: Record<string, string> = {
  note: 'Note',
  tip: 'Tip',
  important: 'Important',
  warning: 'Warning',
  caution: 'Caution',
};

/**
 * Convert GitHub-style callout blockquotes (`> [!NOTE]`, `> [!TIP]`, etc.)
 * into styled callout boxes.
 */
function transformAdmonitions(html: string): string {
  if (!html.includes('[!')) return html;
  return html.replace(
    /<blockquote>\s*<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:<br\s*\/?>|\r?\n|\s*)([\s\S]*?)<\/blockquote>/gi,
    (_m, rawKind: string, rest: string) => {
      const kind = rawKind.toLowerCase();
      const label = ADMONITION_LABELS[kind] || rawKind;
      const body = rest.trimStart().startsWith('</p>')
        ? rest.replace(/^\s*<\/p>\s*/, '')
        : `<p>${rest}`;
      return `<div class="callout callout-${kind}" role="note"><div class="callout-title">${label}</div><div class="callout-body">${body}</div></div>`;
    }
  );
}

/**
 * Convert mermaid code fences into diagram containers and wrap all other
 * fenced code blocks with a language label and one-click copy button.
 */
function enhanceCodeBlocks(html: string): string {
  if (!html.includes('<pre><code')) return html;
  return html.replace(
    /<pre><code class="hljs language-([a-z0-9_-]*)">([\s\S]*?)<\/code><\/pre>/gi,
    (_m, lang: string, body: string) => {
      const normalized = (lang || '').toLowerCase();
      if (normalized === 'mermaid') {
        return `<div class="mermaid-diagram"><pre class="mermaid">${body}</pre></div>`;
      }
      const displayLang = normalized && normalized !== 'plaintext' ? normalized : '';
      const langBadge = displayLang
        ? `<span class="code-lang">${displayLang}</span>`
        : '<span></span>';
      return `<div class="code-block">${`<div class="code-block-header">${langBadge}<button type="button" class="code-copy-btn" aria-label="Copy code">Copy</button></div>`}<pre><code class="hljs language-${normalized || 'plaintext'}">${body}</code></pre></div>`;
    }
  );
}

function postProcessHtml(html: string, placeholders: Map<string, string>): string {
  let out = placeholders.size > 0 ? restoreMath(html, placeholders) : html;
  out = transformAdmonitions(out);
  out = enhanceCodeBlocks(out);
  return out;
}

// Small bounded memo cache for repeated short docstrings (e.g., "May raise an exception.")
const MARKDOWN_CACHE_LIMIT = 2048;
const markdownCache = new Map<string, string>();

/**
 * Convert docstring markdown to HTML.
 */
export function renderMarkdown(markdown: string): string {
  if (!markdown || markdown.trim() === '') {
    return '';
  }

  const cacheable = markdown.length <= 256;
  if (cacheable) {
    const cached = markdownCache.get(markdown);
    if (cached !== undefined) return cached;
  }

  const processed = preprocessDocstring(markdown);
  let html = '';
  if (processed.includes('$')) {
    const { text, placeholders } = extractMath(processed);
    const result = marked.parse(text);
    if (typeof result === 'string') {
      html = postProcessHtml(result, placeholders);
    }
  } else {
    const result = marked.parse(processed);
    if (typeof result === 'string') {
      html = postProcessHtml(result, EMPTY_PLACEHOLDERS);
    }
  }

  if (cacheable) {
    if (markdownCache.size >= MARKDOWN_CACHE_LIMIT) markdownCache.clear();
    markdownCache.set(markdown, html);
  }
  return html;
}

const EMPTY_PLACEHOLDERS = new Map<string, string>();

export interface PageHeading {
  level: number;
  id: string;
  text: string;
}

const stripTags = (html: string): string =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/&[a-z]+;/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * Render a hand-written markdown page (not a docstring): GitHub-flavoured
 * markdown with highlighted code, callout admonitions, LaTeX math, Mermaid
 * diagrams, and anchored h2/h3 headings for the "On this page" table of contents.
 */
export function renderPageMarkdown(markdown: string): { html: string; headings: PageHeading[] } {
  let html: string;
  if (markdown.includes('$')) {
    const { text, placeholders } = extractMath(markdown);
    const raw = marked.parse(text);
    html = typeof raw === 'string' ? postProcessHtml(raw, placeholders) : '';
  } else {
    const raw = marked.parse(markdown);
    html = typeof raw === 'string' ? postProcessHtml(raw, EMPTY_PLACEHOLDERS) : '';
  }

  const headings: PageHeading[] = [];
  const used = new Map<string, number>();
  html = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_m, lvl: string, inner: string) => {
    const text = stripTags(inner);
    const base = slugify(text) || 'section';
    const n = used.get(base) ?? 0;
    used.set(base, n + 1);
    const id = n === 0 ? base : `${base}-${n}`;
    headings.push({ level: Number(lvl), id, text });
    return `<h${lvl} id="${id}">${inner}<a class="heading-anchor" href="#${id}" aria-label="Link to this section">#</a></h${lvl}>`;
  });
  return { html, headings };
}

/**
 * Preprocess docstring markdown for Mojo-specific patterns.
 */
function preprocessDocstring(markdown: string): string {
  let result = markdown;

  // Handle Example: sections FIRST - convert to proper code blocks
  if (/example/i.test(result)) {
    result = result.replace(
      /^(Example(?:s)?:)\s*\n((?:(?!^(?:Args?|Returns?|Raises?|Note|Warning|See Also|Parameters?):)[^\n]*\n?)*)/gim,
      (_match, header: string, code: string) => {
        const trimmedCode = code.trim();
        if (!trimmedCode) return _match;
        if (trimmedCode.startsWith('```')) {
          return `**${header}**\n\n${trimmedCode}`;
        }
        return `**${header}**\n\n\`\`\`mojo\n${trimmedCode}\n\`\`\``;
      }
    );

    result = result.replace(
      /^(Example(?:s)?:)\s+(\S[^\n]*(?:\n(?!(?:Args?|Returns?|Raises?|Note|Warning)[:\s])(?!\n)[^\n]+)*)$/gim,
      (_match, header: string, code: string) => {
        const trimmedCode = code.trim();
        if (!trimmedCode) return _match;
        if (trimmedCode.startsWith('**') || trimmedCode.startsWith('```')) return _match;
        if (trimmedCode.includes('=') || trimmedCode.includes('(')) {
          return `**${header}**\n\n\`\`\`mojo\n${trimmedCode}\n\`\`\``;
        }
        return _match;
      }
    );
  }

  // Escape Mojo generic syntax outside code blocks (only if '[' appears)
  if (result.includes('[')) {
    const lines = result.split('\n');
    let inCodeBlock = false;
    const processedLines = lines.map((line) => {
      if (line.startsWith('```')) {
        inCodeBlock = !inCodeBlock;
        return line;
      }
      if (inCodeBlock || !line.includes('[')) return line;
      let processed = line.replace(/(\w+)\[([^\]]*[=:][^\]]*)\]\(([^)]+)\)/g, '`$1[$2]($3)`');
      processed = processed.replace(/(\w+)\[([^\]]*[=:"][^\]]*)\](?!\()/g, '`$1[$2]`');
      return processed;
    });
    result = processedLines.join('\n');
  }

  // Handle Note: and Warning: docstring sections
  if (/^(?:Note|Warning):/im.test(result)) {
    result = result.replace(/^(Note:)\s*/gim, '\n> [!NOTE]\n> ');
    result = result.replace(/^(Warning:)\s*/gim, '\n> [!WARNING]\n> ');
  }

  return result;
}

/**
 * Extract the first paragraph as a summary.
 */
export function extractSummary(markdown: string): string {
  if (!markdown) return '';
  const idx = markdown.search(/\n\n+/);
  const firstPara = (idx === -1 ? markdown : markdown.slice(0, idx)).trim();
  if (firstPara.length > 200) {
    return firstPara.substring(0, 197) + '...';
  }
  return firstPara;
}

// ============================================================================
// Signature highlighting with type cross-references
// ============================================================================

const SIGNATURE_KEYWORDS = new Set([
  'fn',
  'def',
  'struct',
  'trait',
  'alias',
  'comptime',
  'var',
  'let',
  'mut',
  'owned',
  'ref',
  'out',
  'inout',
  'raises',
  'async',
  'staticmethod',
]);

const BUILTIN_TYPES = new Set([
  'Int',
  'Int8',
  'Int16',
  'Int32',
  'Int64',
  'UInt',
  'UInt8',
  'UInt16',
  'UInt32',
  'UInt64',
  'Float16',
  'Float32',
  'Float64',
  'Bool',
  'String',
  'List',
  'Dict',
  'Optional',
  'Tuple',
  'Self',
  'None',
]);

/**
 * Highlight a Mojo signature, optionally creating links for types.
 * Uses optional single-type override to avoid cloning typeRegistry on hot paths.
 */
export function highlightSignature(
  signature: string,
  typeRegistry?: TypeRegistry,
  overrideType?: string,
  overrideHref?: string
): string {
  const tokens = tokenizeSignature(signature);
  const canLink = Boolean(typeRegistry || overrideHref);
  let out = '';

  for (const token of tokens) {
    switch (token.type) {
      case 'keyword':
        out += `<span class="sig-keyword">${escapeHtml(token.value)}</span>`;
        break;
      case 'name':
        out += `<span class="sig-name">${escapeHtml(token.value)}</span>`;
        break;
      case 'type': {
        const typeSpan = `<span class="sig-type">${escapeHtml(token.value)}</span>`;
        if (canLink) {
          const href =
            (overrideType && token.value === overrideType ? overrideHref : undefined) ??
            typeRegistry?.get(token.value) ??
            inferStdlibUrl(token.value);
          if (href) {
            out += `<a href="${escapeHtml(href)}" class="type-link">${typeSpan}</a>`;
            break;
          }
        }
        out += typeSpan;
        break;
      }
      case 'param':
        out += `<span class="sig-param">${escapeHtml(token.value)}</span>`;
        break;
      case 'punctuation':
        out += `<span class="sig-punct">${escapeHtml(token.value)}</span>`;
        break;
      default:
        out += escapeHtml(token.value);
        break;
    }
  }

  return out;
}

interface SignatureToken {
  type: 'keyword' | 'name' | 'type' | 'param' | 'punctuation' | 'text';
  value: string;
}

function tokenizeSignature(signature: string): SignatureToken[] {
  const tokens: SignatureToken[] = [];
  const pattern = /([a-zA-Z_][a-zA-Z0-9_]*)|([()[\]{}<>:,=\->])|(\s+)/g;
  let match: RegExpExecArray | null;
  let lastIndex = 0;

  while ((match = pattern.exec(signature)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: signature.slice(lastIndex, match.index) });
    }

    const [, identifier, punct, space] = match;

    if (identifier) {
      const firstChar = identifier[0];
      if (SIGNATURE_KEYWORDS.has(identifier)) {
        tokens.push({ type: 'keyword', value: identifier });
      } else if (BUILTIN_TYPES.has(identifier) || (firstChar >= 'A' && firstChar <= 'Z')) {
        tokens.push({ type: 'type', value: identifier });
      } else {
        tokens.push({ type: 'param', value: identifier });
      }
    } else if (punct) {
      tokens.push({ type: 'punctuation', value: punct });
    } else if (space) {
      tokens.push({ type: 'text', value: space });
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < signature.length) {
    tokens.push({ type: 'text', value: signature.slice(lastIndex) });
  }

  return tokens;
}

// ============================================================================
// Type highlighting with per-component cross-references (zero-copy)
// ============================================================================

/**
 * Highlight a type reference with individual links for each type component.
 */
export function highlightType(
  type: string,
  path?: string | null,
  baseUrl?: string,
  packageName?: string,
  typeRegistry?: TypeRegistry
): string {
  let overrideType: string | undefined;
  let overrideHref: string | undefined;

  if (path) {
    const href = resolveTypePath(path, baseUrl || '/', packageName || '');
    if (href) {
      const outerType = type.match(/^([A-Z][A-Za-z0-9_]*)/)?.[1];
      if (outerType) {
        overrideType = outerType;
        overrideHref = href;
      }
    }
  }

  return highlightSignature(type, typeRegistry, overrideType, overrideHref);
}

/**
 * Resolve a mojo doc type path to a URL.
 */
export function resolveTypePath(path: string, baseUrl: string, packageName: string): string | null {
  if (!path) return null;

  if (path.startsWith('/std/')) {
    const stdPath = path.slice(5);
    return `https://docs.modular.com/mojo/stdlib/${stdPath}`;
  }

  const pkgPrefix = `/${packageName}/`;
  if (packageName && path.startsWith(pkgPrefix)) {
    const localPath = path.slice(pkgPrefix.length);

    const anchorMatch = localPath.match(/^(.+)\/#(.+)$/);
    if (anchorMatch) {
      return `${baseUrl}${packageName}/${anchorMatch[1]}/index.html#${anchorMatch[2]}`;
    }

    const parts = localPath.split('/');
    if (parts.length >= 2) {
      const typeName = parts[parts.length - 1];
      const modulePath = parts.slice(0, -1).join('/');
      return `${baseUrl}${packageName}/${modulePath}/index.html#${typeName}`;
    }
  }

  return null;
}

/**
 * Escape HTML special characters.
 */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
