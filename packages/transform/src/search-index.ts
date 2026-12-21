/**
 * Build search index from documentation.
 */

import type { Module, SearchIndex, SearchItem } from './types.js';

/**
 * Build search index from all modules.
 */
export function buildSearchIndex(modules: Module[]): SearchIndex {
  const items: SearchItem[] = [];

  for (const mod of modules) {
    // Index module itself (excluding __init__)
    if (mod.name !== '__init__') {
      items.push({
        id: `mod:${mod.fullPath}`,
        kind: 'module',
        name: mod.name,
        fullPath: mod.fullPath,
        urlPath: mod.urlPath,
        anchor: '',
        signature: '',
        summary: mod.summary,
        inputTypes: [],
        outputType: null,
      });
    }

    // Index functions
    for (const fn of mod.functions) {
      for (const overload of fn.overloads) {
        items.push({
          id: `${mod.fullPath}.${fn.name}`,
          kind: 'function',
          name: fn.name,
          fullPath: `${mod.fullPath}.${fn.name}`,
          urlPath: mod.urlPath,
          anchor: fn.anchor,
          signature: overload.signature,
          summary: overload.summary || fn.overloads[0]?.summary || '',
          inputTypes: overload.args.map((a) => normalizeType(a.type)),
          outputType: overload.returns ? normalizeType(overload.returns.type) : null,
        });
      }
    }

    // Index structs
    for (const struct of mod.structs) {
      items.push({
        id: `${mod.fullPath}.${struct.name}`,
        kind: 'struct',
        name: struct.name,
        fullPath: `${mod.fullPath}.${struct.name}`,
        urlPath: mod.urlPath,
        anchor: struct.anchor,
        signature: struct.signature,
        summary: struct.summary,
        inputTypes: [],
        outputType: null,
      });

      // Index struct methods
      for (const method of struct.methods) {
        for (const overload of method.overloads) {
          items.push({
            id: `${mod.fullPath}.${struct.name}.${method.name}`,
            kind: 'method',
            name: `${struct.name}.${method.name}`,
            fullPath: `${mod.fullPath}.${struct.name}.${method.name}`,
            urlPath: mod.urlPath,
            anchor: `${struct.anchor}-${method.anchor}`,
            signature: overload.signature,
            summary: overload.summary,
            inputTypes: overload.args.map((a) => normalizeType(a.type)),
            outputType: overload.returns ? normalizeType(overload.returns.type) : null,
          });
        }
      }

      // Index struct fields
      for (const field of struct.fields) {
        items.push({
          id: `${mod.fullPath}.${struct.name}.${field.name}`,
          kind: 'field',
          name: `${struct.name}.${field.name}`,
          fullPath: `${mod.fullPath}.${struct.name}.${field.name}`,
          urlPath: mod.urlPath,
          anchor: `${struct.anchor}-${field.name}`,
          signature: `${field.name}: ${field.type}`,
          summary: field.summary,
          inputTypes: [],
          outputType: normalizeType(field.type),
        });
      }
    }

    // Index traits
    for (const trait of mod.traits) {
      items.push({
        id: `${mod.fullPath}.${trait.name}`,
        kind: 'trait',
        name: trait.name,
        fullPath: `${mod.fullPath}.${trait.name}`,
        urlPath: mod.urlPath,
        anchor: trait.anchor,
        signature: trait.signature,
        summary: trait.summary,
        inputTypes: [],
        outputType: null,
      });
    }

    // Index aliases
    for (const alias of mod.aliases) {
      items.push({
        id: `${mod.fullPath}.${alias.name}`,
        kind: 'alias',
        name: alias.name,
        fullPath: `${mod.fullPath}.${alias.name}`,
        urlPath: mod.urlPath,
        anchor: alias.anchor,
        signature: alias.signature,
        summary: alias.summary,
        inputTypes: [],
        outputType: null,
      });
    }
  }

  return { items };
}

/**
 * Normalize a type string for search matching.
 */
function normalizeType(type: string): string {
  return type
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/self\./gi, '');
}
