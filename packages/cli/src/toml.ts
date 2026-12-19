/**
 * A small, forgiving TOML-subset parser.
 *
 * Supports what mojodoc config needs: [tables] (dotted), key = value with
 * strings, booleans, numbers and (multi-line) arrays of scalars, and comments.
 * Anything it does not understand (inline tables, multi-line strings, ...) is
 * skipped rather than rejected, so it can safely read a full pixi.toml.
 */

export type TomlValue = string | number | boolean | TomlValue[] | TomlTable;
export interface TomlTable {
  [key: string]: TomlValue;
}

/** Remove a trailing comment, respecting quotes. */
function stripComment(line: string): string {
  let quote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === '\\' && quote === '"') i++;
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '#') return line.slice(0, i);
  }
  return line;
}

/** Split array items on top-level commas. */
function splitItems(body: string): string[] {
  const items: string[] = [];
  let quote: string | null = null;
  let depth = 0;
  let cur = '';
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (quote) {
      cur += c;
      if (c === '\\' && quote === '"') cur += body[++i] ?? '';
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c;
      cur += c;
    } else if (c === '[' || c === '{') {
      depth++;
      cur += c;
    } else if (c === ']' || c === '}') {
      depth--;
      cur += c;
    } else if (c === ',' && depth === 0) {
      items.push(cur);
      cur = '';
    } else cur += c;
  }
  if (cur.trim()) items.push(cur);
  return items;
}

function parseValue(raw: string): TomlValue | undefined {
  const v = raw.trim();
  if (v === '') return undefined;
  if (v.startsWith('"""') || v.startsWith("'''")) return undefined;
  if (v.startsWith('"') && v.endsWith('"') && v.length >= 2) {
    try {
      return JSON.parse(v) as string;
    } catch {
      return v.slice(1, -1);
    }
  }
  if (v.startsWith("'") && v.endsWith("'") && v.length >= 2) return v.slice(1, -1);
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^[+-]?\d[\d_]*(\.\d+)?$/.test(v)) return Number(v.replace(/_/g, ''));
  if (v.startsWith('[') && v.endsWith(']')) {
    const out: TomlValue[] = [];
    for (const item of splitItems(v.slice(1, -1))) {
      const parsed = parseValue(item);
      if (parsed !== undefined) out.push(parsed);
    }
    return out;
  }
  return undefined; // inline tables etc.
}

function descend(root: TomlTable, path: string[]): TomlTable {
  let cur = root;
  for (const part of path) {
    const next = cur[part];
    if (typeof next === 'object' && next !== null && !Array.isArray(next)) cur = next;
    else {
      const created: TomlTable = {};
      cur[part] = created;
      cur = created;
    }
  }
  return cur;
}

function splitKey(key: string): string[] {
  return key
    .split('.')
    .map((k) => k.trim().replace(/^["']|["']$/g, ''))
    .filter(Boolean);
}

export function parseToml(text: string): TomlTable {
  const root: TomlTable = {};
  let table = root;
  const lines = text.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const line = stripComment(lines[i]).trim();
    if (!line) continue;

    if (line.startsWith('[[')) {
      table = {}; // array-of-tables: not needed; park values in a throwaway table
      continue;
    }
    if (line.startsWith('[') && line.endsWith(']')) {
      table = descend(root, splitKey(line.slice(1, -1)));
      continue;
    }

    const eq = line.indexOf('=');
    if (eq < 1) continue;
    const keyPath = splitKey(line.slice(0, eq));
    let rawValue = line.slice(eq + 1).trim();

    // Multi-line array: keep reading until brackets balance.
    if (rawValue.startsWith('[')) {
      let guard = 0;
      while (
        (rawValue.match(/\[/g) || []).length > (rawValue.match(/\]/g) || []).length &&
        i + 1 < lines.length &&
        guard++ < 1000
      ) {
        rawValue += ' ' + stripComment(lines[++i]).trim();
      }
    }

    const value = parseValue(rawValue);
    if (value === undefined || keyPath.length === 0) continue;
    const target = descend(table, keyPath.slice(0, -1));
    target[keyPath[keyPath.length - 1]] = value;
  }
  return root;
}
