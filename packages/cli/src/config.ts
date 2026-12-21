/**
 * Configuration loading and defaults.
 */

import { existsSync } from 'fs';
import { readFile } from 'fs/promises';
import { resolve, join, basename, dirname } from 'path';
import { parseToml, type TomlTable } from './toml.js';
import { execSync } from 'child_process';

import type { ThemePreset } from '@mojodoc/transform';

const VALID_PRESETS = new Set<ThemePreset>(['inferno', 'midnight', 'nord', 'paper', 'forest']);

export interface ModocConfig {
  package: {
    name: string;
    version: string;
    path: string;
  };
  output: {
    dir: string;
  };
  site: {
    title: string;
    description: string;
    baseUrl: string;
    repository?: string;
    editLink: boolean;
  };
  theme: {
    preset?: ThemePreset;
    mode: 'auto' | 'light' | 'dark';
    accent?: string;
    fontSans?: string;
    fontMono?: string;
    /** Absolute paths (resolved against the project root). */
    logo?: string;
    favicon?: string;
    customCss?: string;
    footer?: string;
  };
  nav: {
    order: string[];
    hide: string[];
    links: Array<{ label: string; url: string }>;
  };
  pages: {
    /** Absolute directory of markdown pages; unset means no pages. */
    dir?: string;
    title: string;
    sections: string[];
  };
  llms: {
    enabled: boolean;
    title?: string;
    summary?: string;
    notes?: string;
  };
}

function defaultConfig(): ModocConfig {
  return {
    package: { name: '', version: '0.1.0', path: '.' },
    output: { dir: 'target/doc' },
    site: { title: '', description: '', baseUrl: '/', editLink: false },
    theme: { mode: 'auto' },
    nav: { order: [], hide: [], links: [] },
    pages: { title: 'Docs', sections: [] },
    llms: { enabled: true },
  };
}

const str = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined);
const strList = (v: unknown): string[] | undefined =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : undefined;
const table = (v: unknown): TomlTable =>
  typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as TomlTable) : {};

/**
 * Apply one config table (the contents of mojodoc.toml, or [tool.mojodoc] in
 * pixi.toml) on top of `config`. Unknown keys are ignored.
 */
export function applyUserConfig(config: ModocConfig, user: TomlTable, root: string): void {
  const site = table(user.site);
  config.site.title = str(site.title) ?? config.site.title;
  config.site.description = str(site.description) ?? config.site.description;
  config.site.baseUrl = str(site.base_url) ?? config.site.baseUrl;
  config.site.repository = str(site.repository) ?? config.site.repository;
  if (typeof site.edit_link === 'boolean') config.site.editLink = site.edit_link;

  const theme = table(user.theme);
  const preset = str(theme.preset);
  if (preset && VALID_PRESETS.has(preset as ThemePreset)) {
    config.theme.preset = preset as ThemePreset;
  }
  const mode = str(theme.mode);
  if (mode === 'auto' || mode === 'light' || mode === 'dark') config.theme.mode = mode;
  config.theme.accent = str(theme.accent) ?? config.theme.accent;
  config.theme.fontSans = str(theme.font_sans) ?? config.theme.fontSans;
  config.theme.fontMono = str(theme.font_mono) ?? config.theme.fontMono;
  config.theme.footer = str(theme.footer) ?? config.theme.footer;
  for (const [key, field] of [
    ['logo', 'logo'],
    ['favicon', 'favicon'],
    ['custom_css', 'customCss'],
  ] as const) {
    const v = str(theme[key]);
    if (v) config.theme[field] = resolve(root, v);
  }

  const nav = table(user.nav);
  config.nav.order = strList(nav.order) ?? config.nav.order;
  config.nav.hide = strList(nav.hide) ?? config.nav.hide;
  if (Array.isArray(nav.links)) {
    config.nav.links = nav.links
      .map((entry) => {
        if (typeof entry === 'string') {
          const i = entry.indexOf('|');
          return i > 0 ? { label: entry.slice(0, i).trim(), url: entry.slice(i + 1).trim() } : null;
        }
        if (typeof entry === 'object' && entry !== null && !Array.isArray(entry)) {
          const label = str(entry.label);
          const url = str(entry.url);
          return label && url ? { label, url } : null;
        }
        return null;
      })
      .filter((l): l is { label: string; url: string } => l !== null && l.url !== '');
  }

  const pages = table(user.pages);
  const pagesDir = str(pages.dir);
  if (pagesDir) config.pages.dir = resolve(root, pagesDir);
  config.pages.title = str(pages.title) ?? config.pages.title;
  config.pages.sections = strList(pages.sections) ?? config.pages.sections;

  const llms = table(user.llms);
  if (typeof llms.enabled === 'boolean') config.llms.enabled = llms.enabled;
  config.llms.title = str(llms.title) ?? config.llms.title;
  config.llms.summary = str(llms.summary) ?? config.llms.summary;
  config.llms.notes = str(llms.notes) ?? config.llms.notes;

  const output = table(user.output);
  config.output.dir = str(output.dir) ?? config.output.dir;
}

/**
 * Load configuration. Precedence (later wins):
 * defaults < pixi.toml (name, version, [tool.mojodoc]) < mojodoc.toml.
 * CLI flags are applied by the caller on top of the result.
 */
export async function loadConfig(
  configPath?: string,
  cwd: string = process.cwd()
): Promise<ModocConfig> {
  const config = defaultConfig();

  const pixiPath = resolve(cwd, 'pixi.toml');
  if (existsSync(pixiPath)) {
    try {
      const pixi = parseToml(await readFile(pixiPath, 'utf-8'));
      const workspace = table(pixi.workspace ?? pixi.project);
      const pkg = table(pixi.package);
      const name = str(workspace.name) ?? str(pkg.name);
      const version = str(workspace.version) ?? str(pkg.version);
      if (name) config.package.name = name;
      if (version) config.package.version = version;
      applyUserConfig(config, table(table(pixi.tool).mojodoc), cwd);
    } catch {
      // Ignore errors reading pixi.toml
    }
  }

  const userPath = configPath ? resolve(cwd, configPath) : resolve(cwd, 'mojodoc.toml');
  if (existsSync(userPath)) {
    try {
      applyUserConfig(config, parseToml(await readFile(userPath, 'utf-8')), dirname(userPath));
    } catch (e) {
      throw new Error(`Could not read ${userPath}: ${(e as Error).message}`, { cause: e });
    }
  } else if (configPath) {
    throw new Error(`Config file not found: ${userPath}`);
  }

  // If no name found, use directory name
  if (!config.package.name) {
    config.package.name = basename(cwd);
  }
  if (!config.site.title) config.site.title = `${config.package.name} - API Documentation`;

  // Try to detect package path
  for (const p of [config.package.name, 'src', '.']) {
    const fullPath = resolve(cwd, p);
    if (existsSync(fullPath) && existsSync(join(fullPath, '__init__.mojo'))) {
      config.package.path = p;
      break;
    }
  }

  // Try to detect repository URL from git remote
  if (!config.site.repository) {
    try {
      const gitRemote = execSync('git remote get-url origin', {
        cwd,
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'ignore'],
      }).trim();

      // git@github.com:user/repo.git -> https://github.com/user/repo
      let repoUrl = gitRemote;
      if (repoUrl.startsWith('git@')) {
        repoUrl = repoUrl
          .replace('git@', 'https://')
          .replace(':', '/')
          .replace(/\.git$/, '');
      } else if (repoUrl.endsWith('.git')) {
        repoUrl = repoUrl.replace(/\.git$/, '');
      }
      config.site.repository = repoUrl;
    } catch {
      // Not a git repo or no remote, ignore
    }
  }

  return config;
}

/**
 * Find the package path to document.
 */
export function findPackagePath(cwd: string, specified?: string): string {
  if (specified) {
    return resolve(cwd, specified);
  }

  // Try common locations
  const candidates = [
    // Current directory if it has __init__.mojo
    '.',
    // src directory
    'src',
  ];

  for (const candidate of candidates) {
    const fullPath = resolve(cwd, candidate);
    if (existsSync(join(fullPath, '__init__.mojo'))) {
      return fullPath;
    }
    // Also check for any .mojo files
    if (existsSync(fullPath)) {
      return fullPath;
    }
  }

  // Default to current directory
  return cwd;
}
