/**
 * Internal representation types for rendering.
 */

import type { DocItemKind } from '@mojodoc/parser';

// ============================================================================
// Site-level types
// ============================================================================

export interface PageAsset {
  /** Path relative to the pages directory, using "/" separators. */
  path: string;
  /** Absolute file path on disk to copy from. */
  sourcePath: string;
}

export interface DocSite {
  config: SiteConfig;
  /** False when built in pages-only mode without a Mojo package. */
  hasApi: boolean;
  /** Hand-written markdown pages (guides, tutorials), in sidebar order. */
  pages: DocPage[];
  /** Static image/diagram assets discovered inside the pages directory. */
  pageAssets: PageAsset[];
  rootPackage: Package;
  searchIndex: SearchIndex;
  navTree: NavNode[];
  allModules: Module[];
}

export type ThemePreset = 'inferno' | 'midnight' | 'nord' | 'paper' | 'forest';

export interface SiteConfig {
  name: string;
  title?: string;
  version: string;
  description: string;
  baseUrl: string;
  repository?: string;
  editLink: boolean;
  theme: ThemeConfig;
  nav: NavConfig;
  llms: LlmsConfig;
  pages: PagesConfig;
}

/** Look and feel. Every field is optional; defaults give the stock theme. */
export interface ThemeConfig {
  /** Built-in theme preset ("inferno", "midnight", "nord", "paper", "forest"). */
  preset?: ThemePreset;
  /** Accent color (any CSS color), e.g. "#7c3aed". */
  accent?: string;
  /** Initial color scheme. "auto" follows the OS. */
  mode: 'auto' | 'light' | 'dark';
  /** Font stacks (any CSS font-family value). */
  fontSans?: string;
  fontMono?: string;
  /** Header logo image (path resolved by the CLI to an absolute file). */
  logo?: string;
  /** Favicon image (path resolved by the CLI to an absolute file). */
  favicon?: string;
  /** Extra stylesheet appended after the built-in one. */
  customCss?: string;
  /** Footer text (plain text). */
  footer?: string;
}

/** Extra link in the header bar. */
export interface NavLink {
  label: string;
  /** Absolute URL, or a path starting with "/" (relative to the site base URL). */
  url: string;
}

export interface PagesConfig {
  /** Label of the header link to the guides, e.g. "Docs". */
  title: string;
  /** Section names in sidebar order; unlisted sections follow alphabetically. */
  sections: string[];
}

/** A hand-written markdown page. */
export interface DocPage {
  /** Path without extension, e.g. "guides/getting-started"; "index" is the home page. */
  slug: string;
  /** URL directory relative to the site base: "docs/guides/getting-started", "" for home. */
  urlPath: string;
  title: string;
  section: string;
  order: number;
  summary: string;
  /** Markdown body without frontmatter or the leading H1. */
  markdown: string;
  html: string;
  headings: Array<{ level: number; id: string; text: string }>;
}

export interface NavConfig {
  /** Extra links shown in the header bar. */
  links: NavLink[];
  /** Names listed first (in this order) at every level of the tree. */
  order: string[];
  /** Names or dotted paths (e.g. "net.tls") to hide from the nav tree. */
  hide: string[];
}

export interface LlmsConfig {
  enabled: boolean;
  title?: string;
  summary?: string;
  notes?: string;
}

// ============================================================================
// Package and Module
// ============================================================================

export interface Package {
  name: string;
  path: string;
  fullPath: string;
  summary: string;
  description: string;
  descriptionHtml: string;
  modules: Module[];
  subpackages: Package[];
  /** Public API exported from __init__.mojo */
  publicApi: PublicApiSection[];
}

/**
 * A section of the public API (e.g., "Core API", "Struct Serialization").
 */
export interface PublicApiSection {
  title: string;
  items: PublicApiItem[];
}

/**
 * A reference to an item in the public API.
 */
export interface PublicApiItem {
  kind: 'function' | 'struct' | 'trait' | 'alias';
  name: string;
  sourceModule: string;
  urlPath: string;
  anchor: string;
  summary: string;
}

export interface Module {
  name: string;
  path: string;
  fullPath: string;
  urlPath: string;
  summary: string;
  description: string;
  descriptionHtml: string;
  functions: FunctionItem[];
  structs: StructItem[];
  traits: TraitItem[];
  aliases: AliasItem[];
  parentPackage: string;
  /** Source file path relative to package root (e.g., "config.mojo") */
  sourceFile: string;
}

// ============================================================================
// Doc Items
// ============================================================================

export interface FunctionItem {
  kind: 'function';
  name: string;
  anchor: string;
  overloads: ProcessedOverload[];
}

export interface ProcessedOverload {
  signature: string;
  signatureHtml: string;
  summary: string;
  description: string;
  descriptionHtml: string;
  args: ProcessedArg[];
  typeParams: ProcessedTypeParam[];
  returns: ProcessedReturn | null;
  raises: ProcessedRaises | null;
  isStatic: boolean;
  isAsync: boolean;
  deprecated: string | null;
}

export interface ProcessedArg {
  name: string;
  type: string;
  typeHtml: string;
  typePath: string | null;
  description: string;
  descriptionHtml: string;
  convention: string;
  default: string | null;
}

export interface ProcessedTypeParam {
  name: string;
  type: string;
  description: string;
  descriptionHtml: string;
  constraints: string[];
}

export interface ProcessedReturn {
  type: string;
  typeHtml: string;
  typePath: string | null;
  description: string;
  descriptionHtml: string;
}

export interface ProcessedRaises {
  description: string;
  descriptionHtml: string;
}

export interface StructItem {
  kind: 'struct';
  name: string;
  anchor: string;
  signature: string;
  signatureHtml: string;
  summary: string;
  description: string;
  descriptionHtml: string;
  typeParams: ProcessedTypeParam[];
  fields: ProcessedField[];
  methods: FunctionItem[];
  deprecated: string | null;
}

export interface ProcessedField {
  name: string;
  type: string;
  typeHtml: string;
  typePath: string | null;
  summary: string;
  description: string;
  descriptionHtml: string;
}

export interface TraitItem {
  kind: 'trait';
  name: string;
  anchor: string;
  signature: string;
  signatureHtml: string;
  summary: string;
  description: string;
  descriptionHtml: string;
  typeParams: ProcessedTypeParam[];
  methods: FunctionItem[];
  deprecated: string | null;
}

export interface AliasItem {
  kind: 'alias';
  name: string;
  anchor: string;
  signature: string;
  signatureHtml: string;
  summary: string;
  description: string;
  descriptionHtml: string;
  value: string;
  typeParams: ProcessedTypeParam[];
  deprecated: string | null;
}

// ============================================================================
// Navigation
// ============================================================================

export interface NavNode {
  type: 'package' | 'module';
  name: string;
  path: string;
  urlPath: string;
  children: NavNode[];
  items?: NavItemRef[];
  /** One-line summary, shown as a tooltip in the nav tree */
  summary?: string;
}

export interface NavItemRef {
  kind: DocItemKind;
  name: string;
  anchor: string;
}

// ============================================================================
// Search
// ============================================================================

export interface SearchIndex {
  items: SearchItem[];
}

export interface SearchItem {
  id: string;
  kind: DocItemKind | 'page' | 'module';
  name: string;
  fullPath: string;
  urlPath: string;
  anchor: string;
  signature: string;
  summary: string;
  inputTypes: string[];
  outputType: string | null;
}
