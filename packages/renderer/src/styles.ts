/**
 * Lean, consolidated design system for mojodoc v0.3.0.
 * Zero dead rules, 5 built-in theme presets, 3-column reading layout,
 * admonitions, code block headers, dual-theme Excalidraw support, and content-visibility.
 */

export const styles = `
:root {
  --ember: #ff6b35;
  --ember-glow: color-mix(in srgb, var(--ember) 80%, white);
  --lava: #f59e0b;

  --color-function: var(--ember);
  --color-struct: #06b6d4;
  --color-trait: #a78bfa;
  --color-alias: #fbbf24;
  --color-field: #34d399;
  --color-module: #94a3b8;

  /* Default dark palette (Inferno) */
  --bg-void: #09090b;
  --bg-deep: #0c0c0f;
  --bg-surface: #111114;
  --bg-raised: #18181b;
  --bg-elevated: #1f1f23;
  --code-bg: #0c0c0f;
  --code-text: #e4e4e7;

  --text-primary: #fafafa;
  --text-secondary: #a1a1aa;
  --text-muted: #71717a;
  --text-dim: #52525b;

  --border-subtle: rgba(255, 255, 255, 0.07);
  --border-default: rgba(255, 255, 255, 0.12);
  --border-accent: color-mix(in srgb, var(--ember) 35%, transparent);

  --glass-bg: rgba(12, 12, 15, 0.86);
  --glass-border: rgba(255, 255, 255, 0.08);

  --font-sans: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace;

  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-10: 2.5rem;
  --space-12: 3rem;
  --space-16: 4rem;

  --header-height: 58px;
  --sidebar-width: 268px;
  --toc-width: 232px;
  --content-max-width: 820px;

  --radius-sm: 5px;
  --radius-md: 8px;
  --radius-lg: 11px;
  --radius-xl: 14px;
  --radius-full: 9999px;

  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
}

/* Light mode */
[data-theme="light"] {
  --bg-void: #fafafa;
  --bg-deep: #f4f4f5;
  --bg-surface: #ffffff;
  --bg-raised: #f8fafc;
  --bg-elevated: #eff1f5;
  --code-bg: #f6f8fa;
  --code-text: #1f2328;

  --text-primary: #09090b;
  --text-secondary: #3f3f46;
  --text-muted: #71717a;
  --text-dim: #a1a1aa;

  --border-subtle: rgba(15, 23, 42, 0.08);
  --border-default: rgba(15, 23, 42, 0.14);
  --glass-bg: rgba(255, 255, 255, 0.88);
  --glass-border: rgba(15, 23, 42, 0.08);
}

/* Built-in Theme Presets */
[data-preset="midnight"] {
  --ember: #38bdf8;
  --bg-void: #080d1a;
  --bg-deep: #0c1324;
  --bg-surface: #111b31;
  --bg-raised: #17233d;
  --bg-elevated: #1e2d4d;
  --code-bg: #0a1020;
  --glass-bg: rgba(8, 13, 26, 0.86);
}
[data-preset="midnight"][data-theme="light"] {
  --ember: #0284c7;
  --bg-void: #f8fafc;
  --bg-deep: #f1f5f9;
  --bg-surface: #ffffff;
  --bg-raised: #f8fafc;
  --bg-elevated: #e2e8f0;
  --glass-bg: rgba(248, 250, 252, 0.9);
}

[data-preset="nord"] {
  --ember: #88c0d0;
  --bg-void: #1e222a;
  --bg-deep: #242933;
  --bg-surface: #2b313e;
  --bg-raised: #323949;
  --bg-elevated: #3b4252;
  --code-bg: #222630;
  --glass-bg: rgba(30, 34, 42, 0.88);
}
[data-preset="nord"][data-theme="light"] {
  --ember: #3b7ea1;
  --bg-void: #eceff4;
  --bg-deep: #e5e9f0;
  --bg-surface: #f8fafc;
  --bg-raised: #eceff4;
  --bg-elevated: #d8dee9;
  --glass-bg: rgba(236, 239, 244, 0.9);
}

[data-preset="paper"] {
  --ember: #d95f2b;
  --bg-void: #151412;
  --bg-deep: #1b1916;
  --bg-surface: #22201c;
  --bg-raised: #2a2722;
  --bg-elevated: #332f29;
  --code-bg: #181613;
  --glass-bg: rgba(21, 20, 18, 0.88);
}
[data-preset="paper"][data-theme="light"] {
  --ember: #c2410c;
  --bg-void: #faf7f2;
  --bg-deep: #f3eee5;
  --bg-surface: #fffdf9;
  --bg-raised: #f5f0e7;
  --bg-elevated: #eae2d5;
  --code-bg: #f4efe6;
  --glass-bg: rgba(250, 247, 242, 0.9);
}

[data-preset="forest"] {
  --ember: #10b981;
  --bg-void: #08120e;
  --bg-deep: #0c1a14;
  --bg-surface: #11221b;
  --bg-raised: #172c23;
  --bg-elevated: #1e382d;
  --code-bg: #0a1611;
  --glass-bg: rgba(8, 18, 14, 0.88);
}
[data-preset="forest"][data-theme="light"] {
  --ember: #059669;
  --bg-void: #f5fbf7;
  --bg-deep: #ecf6f0;
  --bg-surface: #ffffff;
  --bg-raised: #f0f9f4;
  --bg-elevated: #dcf2e5;
  --glass-bg: rgba(245, 251, 247, 0.9);
}

/* Base reset */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { font-size: 16px; scroll-behavior: smooth; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
body { font-family: var(--font-sans); background: var(--bg-void); color: var(--text-primary); line-height: 1.7; min-height: 100vh; overflow-x: hidden; }
::selection { background: color-mix(in srgb, var(--ember) 28%, transparent); color: var(--text-primary); }
a { color: var(--ember); text-decoration: none; transition: color 120ms var(--ease-out); }
a:hover { color: var(--ember-glow); }
code, pre { font-family: var(--font-mono); }

/* Layout shell */
.app { min-height: 100vh; display: flex; flex-direction: column; }
.main-container { display: flex; flex: 1; padding-top: var(--header-height); }

/* Header */
.header {
  position: fixed; top: 0; left: 0; right: 0; height: var(--header-height);
  background: var(--glass-bg); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--glass-border);
  display: flex; align-items: center; justify-content: space-between; gap: var(--space-4);
  padding: 0 var(--space-5); z-index: 100;
}
.header-left, .header-right { display: flex; align-items: center; gap: var(--space-3); flex-shrink: 0; }
.header-center { flex: 1; display: flex; justify-content: center; max-width: 420px; margin-inline: auto; }

.logo { display: flex; align-items: center; gap: var(--space-2); font-weight: 700; font-size: 1.05rem; color: var(--text-primary); letter-spacing: -0.02em; }
.logo-icon { font-size: 1.35rem; line-height: 1; }
.logo-img { height: 26px; width: auto; display: block; border-radius: 5px; }
.version { font-size: 0.68rem; font-weight: 500; color: var(--text-muted); background: var(--bg-elevated); padding: 2px 8px; border-radius: var(--radius-full); border: 1px solid var(--border-subtle); font-family: var(--font-mono); }

.header-nav { display: flex; align-items: center; gap: 2px; margin-left: var(--space-2); }
.header-nav-link { padding: 5px 10px; border-radius: var(--radius-md); font-size: 0.875rem; font-weight: 500; color: var(--text-secondary); white-space: nowrap; }
.header-nav-link:hover { color: var(--text-primary); background: var(--bg-elevated); }
.header-nav-link.active { color: var(--ember); background: color-mix(in srgb, var(--ember) 10%, transparent); }

.sidebar-toggle, .theme-toggle, .github-link {
  background: transparent; border: 1px solid var(--border-subtle); color: var(--text-secondary);
  cursor: pointer; padding: 7px; border-radius: var(--radius-md); display: inline-flex; align-items: center; justify-content: center;
  transition: background 120ms, border-color 120ms, color 120ms;
}
.sidebar-toggle { display: none; }
.sidebar-toggle:hover, .theme-toggle:hover, .github-link:hover { background: var(--bg-elevated); border-color: var(--border-default); color: var(--text-primary); }
[data-theme="light"] .moon-icon, [data-theme="dark"] .sun-icon, html:not([data-theme]) .sun-icon { display: none; }

.search-trigger {
  width: 100%; display: flex; align-items: center; gap: var(--space-2);
  background: var(--bg-raised); border: 1px solid var(--border-subtle); border-radius: var(--radius-md);
  padding: 7px 12px; color: var(--text-muted); cursor: pointer; font-size: 0.85rem;
  transition: border-color 120ms, background 120ms, color 120ms;
}
.search-trigger:hover { border-color: var(--border-accent); background: var(--bg-elevated); color: var(--text-secondary); }
.search-trigger kbd { margin-left: auto; font-family: var(--font-mono); font-size: 0.68rem; font-weight: 600; background: var(--bg-void); padding: 2px 6px; border-radius: 4px; border: 1px solid var(--border-default); color: var(--text-dim); }

/* Left Sidebar */
.sidebar {
  position: fixed; top: var(--header-height); left: 0; bottom: 0; width: var(--sidebar-width);
  background: var(--bg-deep); border-right: 1px solid var(--border-subtle);
  overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--border-default) transparent;
}
.site-nav { padding: var(--space-4) var(--space-3) var(--space-3); border-bottom: 1px solid var(--border-subtle); }
.site-nav:last-child { border-bottom: 0; }
.sidebar-kind-header, .toc-header { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-muted); margin-bottom: var(--space-2); padding-left: var(--space-2); }
.site-nav ul { list-style: none; }
.site-nav .snav-children { margin-left: 8px; padding-left: var(--space-2); border-left: 1px solid var(--border-subtle); }
.site-nav summary { list-style: none; cursor: pointer; display: flex; align-items: center; }
.site-nav summary::-webkit-details-marker { display: none; }
.site-nav summary::before { content: ''; flex-shrink: 0; width: 0; height: 0; margin-right: 4px; border-left: 5px solid var(--text-muted); border-top: 4px solid transparent; border-bottom: 4px solid transparent; transition: transform 140ms var(--ease-out); }
.site-nav details[open] > summary::before { transform: rotate(90deg); }
.site-nav .snav-node.leaf { padding-left: 9px; }
.site-nav .snav-link { display: flex; align-items: center; flex: 1; min-width: 0; padding: 5px var(--space-2); border-radius: 6px; font-size: 0.86rem; font-weight: 450; color: var(--text-secondary); }
.site-nav .snav-link:hover { background: var(--bg-elevated); color: var(--text-primary); }
.site-nav .snav-link.active { background: color-mix(in srgb, var(--ember) 12%, transparent); color: var(--ember); font-weight: 600; }
.site-nav .snav-node.leaf .snav-link::before { content: ''; width: 5px; height: 5px; margin-right: 8px; flex-shrink: 0; border-radius: 50%; background: var(--text-dim); }
.site-nav .snav-node.leaf .snav-link.active::before { background: var(--ember); }
.site-nav summary .snav-link { font-weight: 550; color: var(--text-primary); }
.site-nav summary .snav-link.active { color: var(--ember); }
.site-nav .snav-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* Right TOC Rail (3-column layout) */
.toc-rail {
  position: fixed; top: var(--header-height); right: 0; bottom: 0; width: var(--toc-width);
  padding: var(--space-6) var(--space-4) var(--space-8); overflow-y: auto;
  border-left: 1px solid var(--border-subtle); scrollbar-width: thin;
}
.page-toc { list-style: none; display: flex; flex-direction: column; gap: 1px; }
.page-toc .toc-link { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 4px 8px; border-radius: 5px; font-size: 0.81rem; color: var(--text-muted); line-height: 1.4; border-left: 2px solid transparent; }
.page-toc .toc-link:hover { color: var(--text-primary); background: var(--bg-elevated); }
.page-toc .toc-link.active { color: var(--ember); border-left-color: var(--ember); background: color-mix(in srgb, var(--ember) 8%, transparent); font-weight: 550; }
.page-toc .toc-l3 .toc-link { padding-left: 18px; font-size: 0.78rem; }
.page-toc .toc-mono { font-family: var(--font-mono); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.toc-count { font-family: var(--font-mono); font-size: 0.68rem; color: var(--text-dim); background: var(--bg-raised); padding: 0 5px; border-radius: 8px; }

/* Main Content */
.content { flex: 1; margin-left: var(--sidebar-width); padding: var(--space-10) var(--space-10) var(--space-16); min-width: 0; }
.main-container.has-toc .content { margin-right: var(--toc-width); }
.content > article, .content > .site-footer { max-width: var(--content-max-width); margin-inline: auto; }

/* Page Header */
.page-header { margin-bottom: var(--space-8); padding-bottom: var(--space-6); border-bottom: 1px solid var(--border-subtle); position: relative; }
.page-header::after { content: ''; position: absolute; bottom: -1px; left: 0; width: 96px; height: 2px; background: var(--ember); border-radius: var(--radius-full); }
.breadcrumb { display: flex; align-items: center; gap: 6px; font-size: 0.82rem; color: var(--text-muted); margin-bottom: var(--space-3); flex-wrap: wrap; }
.breadcrumb a { color: var(--text-muted); }
.breadcrumb a:hover { color: var(--ember); }
.breadcrumb .separator { color: var(--text-dim); }
.breadcrumb-current { color: var(--text-primary); font-weight: 600; }

.page-title-row { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-4); flex-wrap: wrap; }
.page-title { display: flex; align-items: center; gap: var(--space-3); font-size: 2rem; font-weight: 700; letter-spacing: -0.025em; line-height: 1.2; }
.page-summary { font-size: 1.06rem; color: var(--text-secondary); max-width: 68ch; line-height: 1.65; margin-top: var(--space-3); }

.page-actions { display: flex; align-items: center; gap: var(--space-2); flex-shrink: 0; }
.action-pill, .source-link {
  display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px;
  font-size: 0.78rem; font-weight: 500; font-family: var(--font-sans);
  color: var(--text-secondary); background: var(--bg-raised); border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md); cursor: pointer; transition: border-color 120ms, color 120ms, background 120ms;
}
.action-pill:hover, .source-link:hover { color: var(--ember); border-color: var(--border-accent); background: color-mix(in srgb, var(--ember) 8%, transparent); }

/* Kind Badges */
.kind-badge { display: inline-flex; align-items: center; justify-content: center; padding: 1px 6px; border-radius: 5px; font-size: 0.64rem; font-weight: 650; text-transform: uppercase; letter-spacing: 0.04em; font-family: var(--font-mono); margin-right: 6px; }
.kind-badge.function, .kind-badge.fn { background: color-mix(in srgb, var(--ember) 14%, transparent); color: var(--ember); border: 1px solid color-mix(in srgb, var(--ember) 28%, transparent); }
.kind-badge.struct { background: color-mix(in srgb, var(--color-struct) 14%, transparent); color: var(--color-struct); border: 1px solid color-mix(in srgb, var(--color-struct) 28%, transparent); }
.kind-badge.trait { background: color-mix(in srgb, var(--color-trait) 14%, transparent); color: var(--color-trait); border: 1px solid color-mix(in srgb, var(--color-trait) 28%, transparent); }
.kind-badge.alias, .kind-badge.const { background: color-mix(in srgb, var(--color-alias) 14%, transparent); color: var(--color-alias); border: 1px solid color-mix(in srgb, var(--color-alias) 28%, transparent); }
.kind-badge.field { background: color-mix(in srgb, var(--color-field) 14%, transparent); color: var(--color-field); border: 1px solid color-mix(in srgb, var(--color-field) 28%, transparent); }
.kind-badge.module, .kind-badge.package, .kind-badge.page { background: color-mix(in srgb, var(--color-module) 14%, transparent); color: var(--color-module); border: 1px solid color-mix(in srgb, var(--color-module) 28%, transparent); }

/* Sections & Overview Tables */
.doc-section { margin-top: var(--space-10); margin-bottom: var(--space-12); }
.section-title { font-size: 1.2rem; font-weight: 650; letter-spacing: -0.015em; margin-bottom: var(--space-5); display: flex; align-items: center; gap: var(--space-3); }
.section-title::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, var(--border-default), transparent); }
.items-list { display: flex; flex-direction: column; gap: var(--space-5); }

.overview-sections { display: flex; flex-direction: column; gap: var(--space-6); margin-bottom: var(--space-6); }
.overview-group { margin-bottom: var(--space-4); }
.overview-heading, .re-export-kind-heading { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-muted); padding-bottom: var(--space-2); margin-bottom: var(--space-1); border-bottom: 1px solid var(--border-subtle); }
.overview-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
.overview-table tbody tr { border-bottom: 1px solid var(--border-subtle); transition: background 100ms; }
.overview-table tbody tr:last-child { border-bottom: 0; }
.overview-table tbody tr:hover { background: color-mix(in srgb, var(--ember) 4%, transparent); }
.overview-table .ov-name { width: 30%; min-width: 150px; padding: 9px 14px 9px 0; white-space: nowrap; vertical-align: baseline; }
.overview-table .ov-link { font-family: var(--font-mono); font-size: 0.87rem; font-weight: 600; color: var(--ember); }
.overview-table .ov-link:hover { text-decoration: underline; text-underline-offset: 3px; }
.overview-table .ov-summary { padding: 9px 0; color: var(--text-secondary); font-size: 0.88rem; vertical-align: baseline; }
.re-export-group { margin-bottom: var(--space-6); }
.section-divider { display: flex; align-items: center; gap: var(--space-4); margin: var(--space-8) 0; color: var(--text-dim); font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.1em; }
.section-divider::before, .section-divider::after { content: ''; flex: 1; height: 1px; background: var(--border-subtle); }

/* Doc Item Cards (content-visibility for instant paint on large modules) */
.doc-item {
  position: relative; background: var(--bg-surface); border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg); padding: var(--space-6) var(--space-6) var(--space-6) var(--space-8);
  scroll-margin-top: calc(var(--header-height) + var(--space-4));
  content-visibility: auto; contain-intrinsic-size: auto 240px;
}
.doc-item:hover { border-color: var(--border-default); }
.item-ribbon { position: absolute; left: 0; top: 0; bottom: 0; width: 3px; border-radius: var(--radius-lg) 0 0 var(--radius-lg); }
.item-ribbon.function { background: var(--ember); }
.item-ribbon.struct { background: var(--color-struct); }
.item-ribbon.trait { background: var(--color-trait); }
.item-ribbon.alias { background: var(--color-alias); }

.item-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-4); gap: var(--space-3); }
.item-title { display: flex; align-items: center; gap: 6px; font-size: 1.12rem; font-weight: 600; flex-wrap: wrap; }
.item-name { font-family: var(--font-mono); letter-spacing: -0.01em; }
.modifier-badge { font-size: 0.62rem; font-weight: 600; padding: 1px 6px; border-radius: var(--radius-full); background: var(--bg-elevated); border: 1px solid var(--border-subtle); color: var(--text-muted); text-transform: uppercase; }
.item-permalink { font-family: var(--font-mono); font-size: 0.85rem; color: var(--ember); margin-left: 4px; opacity: 0; transition: opacity 120ms; }
.doc-item:hover .item-permalink, .item-title:hover .item-permalink, .method-summary:hover .item-permalink { opacity: 1; }

.copy-btn { background: transparent; border: 1px solid var(--border-subtle); color: var(--text-muted); cursor: pointer; padding: 5px; border-radius: var(--radius-sm); display: inline-flex; transition: border-color 120ms, color 120ms, background 120ms; }
.copy-btn:hover { background: var(--bg-elevated); border-color: var(--border-default); color: var(--text-primary); }

/* Collapsible Methods */
.method-disclosure { padding: 0; overflow: hidden; margin-top: var(--space-3); content-visibility: visible; }
.method-summary { list-style: none; display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: 12px var(--space-5); cursor: pointer; background: var(--bg-raised); user-select: none; }
.method-summary::-webkit-details-marker { display: none; }
.method-summary-left { display: flex; align-items: center; gap: 6px; font-weight: 600; font-size: 0.94rem; }
.method-summary-left::before { content: '▸'; color: var(--text-muted); font-size: 0.78rem; transition: transform 140ms var(--ease-out); display: inline-block; width: 12px; }
.method-disclosure[open] > .method-summary .method-summary-left::before { transform: rotate(90deg); }
.method-summary-text { color: var(--text-muted); font-size: 0.83rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.method-body { padding: var(--space-4) var(--space-5) var(--space-5); border-top: 1px solid var(--border-subtle); }
.method-actions { display: flex; justify-content: flex-end; margin-bottom: var(--space-2); }

/* Signatures & Type Links */
.signature-card { background: var(--code-bg); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: var(--space-3) var(--space-4); margin-bottom: var(--space-4); overflow-x: auto; }
.signature { font-family: var(--font-mono); font-size: 0.86rem; line-height: 1.6; color: var(--code-text); white-space: pre-wrap; margin: 0; }
.sig-keyword { color: #c586c0; font-weight: 500; }
.sig-name { color: #dcdcaa; }
.sig-type { color: #4ec9b0; }
.sig-param { color: #9cdcfe; }
.sig-punct { color: #808080; }
[data-theme="light"] .sig-keyword { color: #af00db; }
[data-theme="light"] .sig-name { color: #795e26; }
[data-theme="light"] .sig-type { color: #0b7285; }
[data-theme="light"] .sig-param { color: #001080; }
[data-theme="light"] .sig-punct { color: #6e7781; }

a.type-link { color: inherit; border-bottom: 1px dotted #4ec9b0; }
a.type-link:hover { border-bottom-style: solid; }
.signature a.type-link { border-bottom: none; }
.signature a.type-link:hover { border-bottom: 1px dotted currentColor; }
[data-theme="light"] a.type-link { border-bottom-color: #0b7285; }
a.type-link[href^="https://"] .sig-type::after { content: '\\2009\\2197'; font-size: 0.7em; opacity: 0.55; }

/* Params, Fields, Returns, Raises */
.item-summary { font-size: 0.98rem; color: var(--text-secondary); margin-bottom: var(--space-3); max-width: 72ch; }
.params-section, .returns-section, .raises-section, .fields-section, .methods-section { margin-top: var(--space-5); }
.params-section h4, .returns-section h4, .raises-section h4, .fields-section h4, .methods-section h4,
.params-section h5, .returns-section h5, .raises-section h5 { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin-bottom: var(--space-2); }
.params-table, .fields-table { width: 100%; border-collapse: collapse; font-size: 0.87rem; }
.params-table tr, .fields-table tr { border-bottom: 1px solid var(--border-subtle); }
.params-table tr:last-child, .fields-table tr:last-child { border-bottom: 0; }
.param-name-cell, .field-name-cell { width: 20%; min-width: 96px; padding: 7px 12px 7px 0; vertical-align: top; white-space: nowrap; }
.param-type-cell, .field-type-cell { width: 25%; min-width: 110px; padding: 7px 12px; vertical-align: top; font-family: var(--font-mono); font-size: 0.83rem; }
.param-desc-cell, .field-desc-cell { padding: 7px 0; color: var(--text-secondary); vertical-align: top; line-height: 1.55; }
.param-desc-cell p { margin: 0; }
.param-name { font-family: var(--font-mono); font-weight: 600; color: var(--text-primary); }
.field-name { font-family: var(--font-mono); font-weight: 600; color: var(--color-field); }
.convention-badge { font-size: 0.6rem; font-weight: 700; padding: 1px 6px; margin-left: 4px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--ember) 14%, transparent); color: var(--ember); text-transform: uppercase; }
.param-default { display: inline-block; margin-top: 4px; font-size: 0.8rem; color: var(--text-muted); }
.raises-section { background: rgba(239, 68, 68, 0.07); border: 1px solid rgba(239, 68, 68, 0.22); border-left: 3px solid #ef4444; border-radius: var(--radius-md); padding: var(--space-3) var(--space-4); }
.raises-section h4, .raises-section h5 { color: #f87171; }
.deprecated-notice { background: rgba(245, 158, 11, 0.09); border: 1px solid rgba(245, 158, 11, 0.25); border-left: 3px solid #f59e0b; border-radius: var(--radius-md); padding: var(--space-3) var(--space-4); margin-top: var(--space-4); font-size: 0.88rem; }
.alias-value { background: var(--bg-raised); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 8px 14px; margin-bottom: var(--space-4); font-size: 0.88rem; display: flex; align-items: center; gap: var(--space-2); }
.value-label { color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.06em; }
.overload.additional { margin-top: var(--space-6); padding-top: var(--space-6); border-top: 1px dashed var(--border-default); }
.methods-overview { margin-bottom: var(--space-4); }

/* Prose, Markdown, Code Blocks & Admonitions */
.prose, .item-description, .module-description, .package-description { color: var(--text-secondary); line-height: 1.78; }
.prose > * + *, .item-description > * + *, .module-description > * + *, .package-description > * + * { margin-top: var(--space-4); }
.prose p, .prose ul, .prose ol, .item-description p, .module-description p, .package-description p { max-width: 74ch; }
.prose h2, .prose h3, .module-description h2, .package-description h2 { color: var(--text-primary); letter-spacing: -0.015em; scroll-margin-top: calc(var(--header-height) + var(--space-4)); }
.prose h2, .module-description h2, .package-description h2 { font-size: 1.4rem; font-weight: 650; margin-top: var(--space-10); padding-bottom: 6px; border-bottom: 1px solid var(--border-subtle); }
.prose h3 { font-size: 1.12rem; font-weight: 650; margin-top: var(--space-8); }
.prose strong, .item-description strong, .package-description strong { color: var(--text-primary); font-weight: 600; }
.prose a, .item-description a, .module-description a, .package-description a { color: var(--ember); text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1px; }
.prose ul, .prose ol, .item-description ul, .item-description ol, .package-description ul, .module-description ul { padding-left: var(--space-6); }
.prose li + li, .item-description li + li { margin-top: 4px; }
.prose hr { border: 0; border-top: 1px solid var(--border-subtle); margin: var(--space-8) 0; }
.heading-anchor { margin-left: 6px; color: var(--text-dim) !important; text-decoration: none !important; opacity: 0; transition: opacity 120ms; }
.prose h2:hover .heading-anchor, .prose h3:hover .heading-anchor, .heading-anchor:focus { opacity: 1; }

:not(pre) > code { font-family: var(--font-mono); font-size: 0.85em; padding: 0.12em 0.38em; border-radius: 5px; background: var(--bg-elevated); border: 1px solid var(--border-subtle); color: var(--text-primary); }

/* Fenced Code Block with Language Label + Copy Button */
.code-block { background: var(--code-bg); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); overflow: hidden; margin: var(--space-4) 0; }
.code-block-header { display: flex; align-items: center; justify-content: space-between; padding: 5px 12px; border-bottom: 1px solid var(--border-subtle); background: color-mix(in srgb, var(--bg-raised) 65%, transparent); font-size: 0.72rem; }
.code-lang { font-family: var(--font-mono); text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); font-weight: 600; }
.code-copy-btn { background: transparent; border: 1px solid var(--border-subtle); color: var(--text-muted); font-family: var(--font-sans); font-size: 0.72rem; font-weight: 500; padding: 2px 8px; border-radius: 4px; cursor: pointer; transition: color 120ms, border-color 120ms; }
.code-copy-btn:hover { color: var(--text-primary); border-color: var(--border-default); }
.code-block pre { margin: 0; padding: var(--space-4); overflow-x: auto; font-size: 0.85rem; line-height: 1.6; background: transparent; border: 0; }
.code-block pre code { background: transparent; border: 0; padding: 0; color: var(--code-text); }

/* Tables in markdown */
.prose table, .package-description table, .item-description table { width: 100%; border-collapse: collapse; font-size: 0.9rem; margin: var(--space-4) 0; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); overflow: hidden; }
.prose thead, .package-description thead, .item-description thead { background: var(--bg-raised); }
.prose th, .prose td, .package-description th, .package-description td, .item-description th, .item-description td { text-align: left; padding: 9px 12px; border-bottom: 1px solid var(--border-subtle); }
.prose th, .package-description th, .item-description th { color: var(--text-primary); font-weight: 600; font-size: 0.8rem; }
.prose tr:last-child td, .package-description tr:last-child td { border-bottom: 0; }

/* Blockquotes & GitHub-style Callout Admonitions */
.prose blockquote, .item-description blockquote, .package-description blockquote { margin: var(--space-4) 0; padding: var(--space-3) var(--space-5); border-left: 3px solid var(--ember); background: color-mix(in srgb, var(--ember) 7%, transparent); border-radius: 0 var(--radius-md) var(--radius-md) 0; color: var(--text-secondary); }
.callout { margin: var(--space-5) 0; padding: var(--space-4) var(--space-5); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); border-left: 3px solid var(--callout-color, var(--ember)); background: color-mix(in srgb, var(--callout-color, var(--ember)) 8%, transparent); }
.callout-title { font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--callout-color, var(--ember)); margin-bottom: 6px; }
.callout-body > *:first-child { margin-top: 0; }
.callout-body > *:last-child { margin-bottom: 0; }
.callout-note { --callout-color: #38bdf8; }
.callout-tip { --callout-color: #10b981; }
.callout-important { --callout-color: #a78bfa; }
.callout-warning { --callout-color: #f59e0b; }
.callout-caution { --callout-color: #ef4444; }

/* Syntax highlighting */
.hljs { background: transparent; color: var(--code-text); }
.hljs-keyword, .hljs-meta { color: #c586c0; }
.hljs-string { color: #ce9178; }
.hljs-number, .hljs-literal { color: #b5cea8; }
.hljs-comment { color: #6a9955; font-style: italic; }
.hljs-function, .hljs-title { color: #dcdcaa; }
.hljs-class, .hljs-built_in, .hljs-type { color: #4ec9b0; }
.hljs-variable, .hljs-attr, .hljs-params { color: #9cdcfe; }
[data-theme="light"] .hljs-keyword, [data-theme="light"] .hljs-meta { color: #cf222e; }
[data-theme="light"] .hljs-string { color: #0a3069; }
[data-theme="light"] .hljs-number, [data-theme="light"] .hljs-literal, [data-theme="light"] .hljs-built_in, [data-theme="light"] .hljs-attr { color: #0550ae; }
[data-theme="light"] .hljs-comment { color: #57606a; }
[data-theme="light"] .hljs-function, [data-theme="light"] .hljs-title { color: #8250df; }
[data-theme="light"] .hljs-class, [data-theme="light"] .hljs-type { color: #953800; }
[data-theme="light"] .hljs-variable, [data-theme="light"] .hljs-params { color: #1f2328; }

/* Diagrams, Math & Dual-Theme Excalidraw */
.math-display { margin: var(--space-5) 0; padding: var(--space-3); overflow-x: auto; text-align: center; }
.katex { font-size: 1.05em; }
.mermaid-diagram { margin: var(--space-6) 0; padding: var(--space-4); background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); overflow-x: auto; text-align: center; }
.mermaid-diagram pre.mermaid { margin: 0; background: transparent; border: 0; }
.mermaid-diagram svg { cursor: zoom-in; max-width: 100%; height: auto; }

.prose img { max-width: 100%; height: auto; border-radius: var(--radius-md); cursor: zoom-in; transition: box-shadow 140ms; }
.prose img:hover { box-shadow: 0 0 0 2px color-mix(in srgb, var(--ember) 45%, transparent); }
.prose img.excalidraw-img { display: block; margin: var(--space-6) auto; padding: var(--space-3); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); }
.prose img.excalidraw-light, .prose img.excalidraw-single { background: #ffffff; }
.prose img.excalidraw-dark { background: #121212; }
.excalidraw-pair { display: block; }
[data-theme="dark"] .excalidraw-pair .excalidraw-light { display: none; }
[data-theme="light"] .excalidraw-pair .excalidraw-dark { display: none; }
[data-theme="dark"] .prose img.excalidraw-img:not(.excalidraw-light):not(.excalidraw-dark),
[data-theme="dark"] .zoom-overlay img.excalidraw-img:not(.excalidraw-light):not(.excalidraw-dark) { filter: invert(0.92) hue-rotate(180deg); background: #ffffff; }

/* Prev / Next & Footer */
.page-nav { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); margin-top: var(--space-12); }
.page-nav-link { display: flex; flex-direction: column; gap: 2px; padding: var(--space-4) var(--space-5); border: 1px solid var(--border-default); border-radius: var(--radius-md); transition: border-color 120ms, background 120ms; }
.page-nav-link:hover { border-color: var(--ember); background: color-mix(in srgb, var(--ember) 5%, transparent); }
.page-nav-link.next { text-align: right; grid-column: 2; }
.page-nav-label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); }
.page-nav-title { color: var(--ember); font-weight: 600; }

.site-footer { margin-top: var(--space-16); padding-top: var(--space-6); border-top: 1px solid var(--border-subtle); display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-5); justify-content: space-between; font-size: 0.82rem; color: var(--text-muted); }
.site-footer a { color: var(--text-secondary); text-decoration: underline; text-underline-offset: 3px; }

/* Search Modal */
.search-modal { position: fixed; inset: 0; z-index: 200; display: flex; align-items: flex-start; justify-content: center; padding: 11vh var(--space-4) var(--space-4); }
.search-modal[hidden] { display: none; }
.search-backdrop { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.65); backdrop-filter: blur(6px); }
.search-dialog { position: relative; width: 100%; max-width: 640px; background: var(--bg-surface); border: 1px solid var(--border-default); border-radius: var(--radius-xl); box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45); overflow: hidden; }
.search-input-wrapper { display: flex; align-items: center; gap: var(--space-3); padding: 14px 18px; border-bottom: 1px solid var(--border-subtle); }
.search-input-wrapper svg { color: var(--ember); flex-shrink: 0; }
.search-input { flex: 1; border: 0; background: none; font-family: var(--font-sans); font-size: 1.02rem; color: var(--text-primary); outline: none; }
.search-input::placeholder { color: var(--text-muted); }
.search-input-wrapper kbd { font-family: var(--font-mono); font-size: 0.68rem; background: var(--bg-raised); padding: 2px 7px; border-radius: 4px; border: 1px solid var(--border-subtle); color: var(--text-dim); }
.search-filters { display: flex; align-items: center; gap: 6px; padding: 8px 16px; border-bottom: 1px solid var(--border-subtle); overflow-x: auto; }
.search-chip { background: var(--bg-raised); border: 1px solid var(--border-subtle); color: var(--text-secondary); font-family: var(--font-sans); font-size: 0.75rem; font-weight: 500; padding: 3px 10px; border-radius: var(--radius-full); cursor: pointer; white-space: nowrap; }
.search-chip.active, .search-chip:hover { border-color: var(--ember); color: var(--ember); background: color-mix(in srgb, var(--ember) 10%, transparent); }
.search-results { max-height: 400px; overflow-y: auto; padding: 8px; }
.search-result { display: flex; flex-direction: column; gap: 2px; padding: 10px 12px; border-radius: var(--radius-md); border: 1px solid transparent; }
.search-result:hover, .search-result.selected { background: var(--bg-raised); border-color: var(--border-accent); }
.search-result-header { display: flex; align-items: center; gap: 6px; }
.search-result-name { font-family: var(--font-mono); font-weight: 600; color: var(--text-primary); font-size: 0.9rem; }
.search-result-path { font-size: 0.76rem; color: var(--text-muted); font-family: var(--font-mono); }
.search-result-summary { font-size: 0.82rem; color: var(--text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.search-empty, .search-hint { padding: var(--space-8); text-align: center; color: var(--text-muted); font-size: 0.88rem; }
.search-result mark { background: color-mix(in srgb, var(--ember) 28%, transparent); color: inherit; border-radius: 2px; padding: 0 2px; }

/* Zoom Lightbox */
.zoom-overlay { position: fixed; inset: 0; z-index: 1000; background: rgba(7, 10, 16, 0.9); backdrop-filter: blur(8px); display: flex; flex-direction: column; }
[data-theme="light"] .zoom-overlay { background: rgba(248, 250, 252, 0.94); }
.zoom-toolbar { position: fixed; top: 16px; right: 20px; z-index: 1002; display: flex; align-items: center; gap: 6px; padding: 6px 10px; background: var(--bg-surface); border: 1px solid var(--border-default); border-radius: 10px; }
.zoom-btn { background: var(--bg-elevated); color: var(--text-primary); border: 1px solid var(--border-subtle); border-radius: 6px; padding: 4px 10px; font-size: 0.85rem; font-weight: 600; cursor: pointer; }
.zoom-btn:hover { border-color: var(--ember); color: var(--ember); }
.zoom-pct { min-width: 46px; text-align: center; font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-secondary); }
.zoom-stage { flex: 1; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 48px; cursor: grab; user-select: none; }
.zoom-stage.dragging { cursor: grabbing; }
.zoom-target { max-width: 92vw; max-height: 86vh; width: auto; height: auto; border-radius: var(--radius-md); transition: transform 60ms ease-out; touch-action: none; }
.zoom-stage.dragging .zoom-target { transition: none; }

/* Toast */
.toast { position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%) translateY(80px); background: var(--bg-elevated); border: 1px solid var(--border-default); color: var(--text-primary); padding: 9px 18px; border-radius: 10px; font-size: 0.85rem; font-weight: 500; z-index: 1100; opacity: 0; transition: transform 200ms var(--ease-out), opacity 200ms; pointer-events: none; }
.toast.show { transform: translateX(-50%) translateY(0); opacity: 1; }

/* Responsive */
@media (max-width: 1220px) {
  .toc-rail { display: none; }
  .main-container.has-toc .content { margin-right: 0; }
}
@media (max-width: 1024px) {
  .sidebar { transform: translateX(-100%); transition: transform 200ms var(--ease-out); z-index: 90; background: var(--bg-surface); }
  .sidebar.open { transform: translateX(0); box-shadow: 16px 0 48px rgba(0, 0, 0, 0.35); }
  .content { margin-left: 0; padding: var(--space-8) var(--space-5) var(--space-12); }
  .sidebar-toggle { display: inline-flex; }
}
@media (max-width: 760px) {
  .header-nav { display: none; }
  .search-trigger span { display: none; }
  .search-trigger { width: auto; }
  .page-title { font-size: 1.6rem; }
  .doc-item { padding: var(--space-5); }
  .page-nav { grid-template-columns: 1fr; }
  .page-nav-link.next { grid-column: auto; text-align: left; }
}
@media print {
  .header, .sidebar, .toc-rail, .search-modal, .page-actions { display: none !important; }
  .content { margin: 0 !important; padding: 0; }
  .doc-item { break-inside: avoid; content-visibility: visible; }
}
`;
