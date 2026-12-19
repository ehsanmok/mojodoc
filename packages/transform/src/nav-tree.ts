/**
 * Build navigation tree from package structure.
 */

import type { PackageDecl, ModuleDecl } from '@mojodoc/parser';
import type { NavNode, NavItemRef, NavConfig } from './types.js';

/**
 * Build the navigation tree from a package.
 */
export function buildNavTree(
  pkg: PackageDecl,
  basePath: string = '',
  navConfig?: NavConfig
): NavNode[] {
  const nodes: NavNode[] = [];

  // Create package node
  const pkgPath = basePath ? `${basePath}.${pkg.name}` : pkg.name;
  const pkgUrlPath = pkgPath.replace(/\./g, '/');

  const pkgNode: NavNode = {
    type: 'package',
    name: pkg.name,
    path: pkgPath,
    urlPath: pkgUrlPath,
    children: [],
    summary: pkg.summary || '',
  };

  // Add modules as children (sorted by name for a stable, scannable tree)
  const sortedModules = [...pkg.modules].sort((a, b) => a.name.localeCompare(b.name));
  for (const mod of sortedModules) {
    if (mod.name === '__init__') {
      // __init__ module items go directly on the package
      pkgNode.items = getModuleNavItems(mod);
    } else {
      const modPath = `${pkgPath}.${mod.name}`;
      const modUrlPath = `${pkgUrlPath}/${mod.name}`;

      pkgNode.children.push({
        type: 'module',
        name: mod.name,
        path: modPath,
        urlPath: modUrlPath,
        children: [],
        items: getModuleNavItems(mod),
        summary: mod.summary || '',
      });
    }
  }

  // Add subpackages recursively
  for (const subPkg of pkg.packages) {
    const subNodes = buildNavTree(subPkg, pkgPath, navConfig);
    pkgNode.children.push(...subNodes);
  }

  // Interleave modules and subpackages alphabetically
  pkgNode.children.sort((a, b) => a.name.localeCompare(b.name));

  if (navConfig) {
    const hidden = new Set(navConfig.hide);
    // A hide entry is either a bare name or a dotted path below the root package.
    const rel = (n: NavNode) => n.path.split('.').slice(1).join('.');
    pkgNode.children = pkgNode.children.filter((n) => !hidden.has(n.name) && !hidden.has(rel(n)));
    const rank = (n: NavNode) => {
      const i = navConfig.order.indexOf(n.name);
      return i === -1 ? Number.MAX_SAFE_INTEGER : i;
    };
    // Array.prototype.sort is stable: unlisted names keep their alphabetical order.
    pkgNode.children.sort((a, b) => rank(a) - rank(b));
  }

  nodes.push(pkgNode);
  return nodes;
}

/**
 * Get navigation item references from a module.
 */
function getModuleNavItems(mod: ModuleDecl): NavItemRef[] {
  const items: NavItemRef[] = [];

  // Functions
  for (const fn of mod.functions) {
    items.push({
      kind: 'function',
      name: fn.name,
      anchor: toAnchor(fn.name),
    });
  }

  // Structs
  for (const struct of mod.structs) {
    items.push({
      kind: 'struct',
      name: struct.name,
      anchor: toAnchor(struct.name),
    });
  }

  // Traits
  for (const trait of mod.traits) {
    items.push({
      kind: 'trait',
      name: trait.name,
      anchor: toAnchor(trait.name),
    });
  }

  // Aliases
  for (const alias of mod.aliases) {
    items.push({
      kind: 'alias',
      name: alias.name,
      anchor: toAnchor(alias.name),
    });
  }

  return items;
}

/**
 * Is `node` the page at `currentPath` or one of its ancestors?
 * Both are slash-separated URL paths (e.g. "pkg/sub/mod").
 */
export function isOnPath(node: NavNode, currentPath: string): boolean {
  return currentPath === node.urlPath || currentPath.startsWith(node.urlPath + '/');
}

/**
 * Convert a name to a URL-safe anchor.
 */
export function toAnchor(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Flatten the nav tree into a list for search/iteration.
 */
export function flattenNavTree(nodes: NavNode[]): NavNode[] {
  const flat: NavNode[] = [];

  function visit(node: NavNode) {
    flat.push(node);
    for (const child of node.children) {
      visit(child);
    }
  }

  for (const node of nodes) {
    visit(node);
  }

  return flat;
}
