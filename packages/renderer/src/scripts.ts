/**
 * Lean client-side JavaScript for mojodoc v0.3.0.
 * Lazy-loaded search index, kind filters, type-signature search (A -> B),
 * code copy, Copy as Markdown, collapsible methods, TOC scroll-spy, and zoom lightbox.
 */

export const scripts = `
(function() {
  'use strict';

  const html = document.documentElement;
  const baseUrl = window.BASE_URL || '/';

  // Theme toggle
  const themeToggle = document.getElementById('theme-toggle');
  themeToggle?.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', next);
    try { localStorage.setItem('mojodoc-theme', next); } catch (e) {}
    window.dispatchEvent(new CustomEvent('mojodoc:theme-change', { detail: { theme: next } }));
  });

  // Mobile sidebar drawer
  const sidebarToggle = document.querySelector('.sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  sidebarToggle?.addEventListener('click', () => sidebar?.classList.toggle('open'));
  document.addEventListener('click', (e) => {
    if (sidebar?.classList.contains('open') && !sidebar.contains(e.target) && !sidebarToggle?.contains(e.target)) {
      sidebar.classList.remove('open');
    }
  });

  // Toast feedback
  let toastEl = null;
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }

  // Lazy-loaded Spotlight Search with kind filters & type-signature search (A -> B)
  const searchTrigger = document.getElementById('search-trigger');
  const searchModal = document.getElementById('search-modal');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  const searchFilters = document.getElementById('search-filters');
  let searchItems = null;
  let loadingIndex = null;
  let activeKind = 'all';
  let selectedIndex = -1;

  const KIND_LABELS = { function: 'def', struct: 'st', trait: 'tr', alias: 'al', field: 'fd', method: 'def', page: 'pg', module: 'mod' };
  const PREFIX_MAP = { def: 'function', func: 'function', struct: 'struct', st: 'struct', trait: 'trait', tr: 'trait', mod: 'module', module: 'module', page: 'page', pg: 'page', alias: 'alias', const: 'alias' };

  function loadIndex() {
    if (searchItems) return Promise.resolve(searchItems);
    if (!loadingIndex) {
      loadingIndex = fetch(baseUrl + 'search-index.json')
        .then((r) => r.json())
        .then((data) => { searchItems = Array.isArray(data.items) ? data.items : []; return searchItems; })
        .catch(() => { searchItems = []; return searchItems; });
    }
    return loadingIndex;
  }

  function openSearch() {
    searchModal?.removeAttribute('hidden');
    searchInput?.focus();
    document.body.style.overflow = 'hidden';
    if (!searchItems) {
      searchResults.innerHTML = '<div class="search-hint">Loading search index...</div>';
      loadIndex().then(() => runSearch(searchInput?.value || ''));
    } else {
      runSearch(searchInput?.value || '');
    }
  }

  function closeSearch() {
    searchModal?.setAttribute('hidden', '');
    if (searchInput) searchInput.value = '';
    if (searchResults) searchResults.innerHTML = '';
    selectedIndex = -1;
    document.body.style.overflow = '';
  }

  function isSubsequence(needle, hay) {
    let i = 0;
    for (let j = 0; j < hay.length && i < needle.length; j++) {
      if (hay[j] === needle[i]) i++;
    }
    return i === needle.length;
  }

  function runSearch(raw) {
    if (!searchItems) return;
    let query = raw.trim();
    if (!query && activeKind === 'all') {
      searchResults.innerHTML = '<div class="search-hint">Type a symbol name, filter prefix (<code>def:</code>, <code>struct:</code>, <code>mod:</code>, <code>page:</code>), or type signature (<code>String -> Int</code>).</div>';
      selectedIndex = -1;
      return;
    }

    let kindFilter = activeKind;
    const prefixMatch = query.match(/^([a-z]+):(.*)$/i);
    if (prefixMatch && PREFIX_MAP[prefixMatch[1].toLowerCase()]) {
      kindFilter = PREFIX_MAP[prefixMatch[1].toLowerCase()];
      query = prefixMatch[2].trim();
    }

    const q = query.toLowerCase();
    const isTypeQuery = q.includes('->');
    const [inPart, outPart] = isTypeQuery ? q.split('->').map((s) => s.trim()) : ['', ''];
    const inTypes = inPart ? inPart.split(',').map((t) => t.trim()).filter(Boolean) : [];

    const scored = [];
    for (const item of searchItems) {
      if (kindFilter !== 'all') {
        const matchKind = kindFilter === 'function'
          ? (item.kind === 'function' || item.kind === 'method')
          : item.kind === kindFilter;
        if (!matchKind) continue;
      }

      if (!q) {
        scored.push({ item, score: 1 });
        continue;
      }

      let score = 0;
      if (isTypeQuery) {
        if (item.kind !== 'function' && item.kind !== 'method') continue;
        if (outPart && item.outputType && item.outputType.includes(outPart)) score += 60;
        if (inTypes.length > 0 && item.inputTypes) {
          const joined = item.inputTypes.join(',');
          let matched = 0;
          for (const t of inTypes) if (joined.includes(t)) matched++;
          if (matched > 0) score += matched * 30;
        }
      } else {
        const nameL = item.name.toLowerCase();
        const pathL = item.fullPath.toLowerCase();
        if (nameL === q) score += 120;
        else if (nameL.startsWith(q)) score += 70;
        else if (nameL.includes(q)) score += 35;
        else if (q.length >= 2 && isSubsequence(q, nameL)) score += 15;
        if (pathL.includes(q)) score += 12;
        if (item.summary && item.summary.toLowerCase().includes(q)) score += 8;
        if (item.signature && item.signature.toLowerCase().includes(q)) score += 6;
      }

      if (score > 0) scored.push({ item, score });
    }

    scored.sort((a, b) => b.score - a.score);
    const top = scored.slice(0, 18);

    if (top.length === 0) {
      searchResults.innerHTML = '<div class="search-empty">No results for <strong>' + escapeHtml(raw) + '</strong></div>';
      selectedIndex = -1;
      return;
    }

    searchResults.innerHTML = top.map(({ item }, idx) =>
      '<a href="' + baseUrl + (item.urlPath ? item.urlPath + '/' : '') + 'index.html' + (item.anchor ? '#' + item.anchor : '') +
      '" class="search-result' + (idx === 0 ? ' selected' : '') + '" data-index="' + idx + '">' +
      '<div class="search-result-header"><span class="kind-badge ' + item.kind + '">' + (KIND_LABELS[item.kind] || item.kind.slice(0, 2)) + '</span>' +
      '<span class="search-result-name">' + highlightMatch(item.name, query) + '</span></div>' +
      '<div class="search-result-path">' + escapeHtml(item.fullPath) + '</div>' +
      (item.summary ? '<div class="search-result-summary">' + escapeHtml(item.summary) + '</div>' : '') +
      '</a>'
    ).join('');
    selectedIndex = 0;
  }

  function updateSelection() {
    const items = searchResults.querySelectorAll('.search-result');
    items.forEach((el, idx) => el.classList.toggle('selected', idx === selectedIndex));
    items[selectedIndex]?.scrollIntoView({ block: 'nearest' });
  }

  searchTrigger?.addEventListener('click', openSearch);
  searchModal?.querySelector('.search-backdrop')?.addEventListener('click', closeSearch);
  searchInput?.addEventListener('input', (e) => runSearch(e.target.value));
  searchFilters?.addEventListener('click', (e) => {
    const chip = e.target.closest('.search-chip');
    if (!chip) return;
    activeKind = chip.dataset.kind || 'all';
    searchFilters.querySelectorAll('.search-chip').forEach((c) => c.classList.toggle('active', c === chip));
    runSearch(searchInput?.value || '');
    searchInput?.focus();
  });

  searchInput?.addEventListener('keydown', (e) => {
    const items = searchResults.querySelectorAll('.search-result');
    if (e.key === 'Escape') closeSearch();
    else if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); selectedIndex = (selectedIndex + 1) % items.length; updateSelection(); }
    else if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); selectedIndex = (selectedIndex - 1 + items.length) % items.length; updateSelection(); }
    else if (e.key === 'Enter' && items[selectedIndex]) { e.preventDefault(); const href = items[selectedIndex].href; closeSearch(); location.href = href; }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchModal?.hasAttribute('hidden') ? openSearch() : closeSearch();
    } else if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName || '')) {
      e.preventDefault();
      openSearch();
    }
  });

  // Delegated click handlers: signature copy, code-block copy, Copy Markdown, expand/collapse methods
  document.addEventListener('click', (e) => {
    const sigBtn = e.target.closest('.copy-btn');
    if (sigBtn) {
      navigator.clipboard?.writeText(sigBtn.dataset.copy || '').then(() => showToast('Copied signature'));
      return;
    }

    const codeBtn = e.target.closest('.code-copy-btn');
    if (codeBtn) {
      const code = codeBtn.closest('.code-block')?.querySelector('pre code')?.textContent || '';
      navigator.clipboard?.writeText(code).then(() => {
        codeBtn.textContent = 'Copied';
        setTimeout(() => { codeBtn.textContent = 'Copy'; }, 1500);
      });
      return;
    }

    const toggleMethods = e.target.closest('.toggle-methods-btn');
    if (toggleMethods) {
      const collapsing = toggleMethods.dataset.state === 'expanded';
      document.querySelectorAll('details.method-disclosure').forEach((d) => { d.open = !collapsing; });
      toggleMethods.dataset.state = collapsing ? 'collapsed' : 'expanded';
      toggleMethods.textContent = collapsing ? 'Expand methods' : 'Collapse methods';
      return;
    }

    const copyMd = e.target.closest('.copy-md-btn');
    if (copyMd) {
      const md = articleToMarkdown(document.querySelector('main.content article'));
      navigator.clipboard?.writeText(md).then(() => showToast('Copied page as Markdown'));
    }
  });

  function articleToMarkdown(article) {
    if (!article) return '';
    const lines = [];
    const title = article.querySelector('.page-title')?.textContent?.trim();
    if (title) lines.push('# ' + title, '');
    const summary = article.querySelector('.page-summary')?.textContent?.trim();
    if (summary) lines.push('> ' + summary, '');
    article.querySelectorAll('.prose > *, .module-description > *, .package-description > *, .doc-item').forEach((el) => {
      if (el.classList.contains('code-block')) {
        const lang = el.querySelector('.code-lang')?.textContent?.trim().toLowerCase() || '';
        const code = el.querySelector('pre code')?.textContent?.trimEnd() || '';
        lines.push('\`\`\`' + lang, code, '\`\`\`', '');
      } else if (el.classList.contains('doc-item')) {
        const name = el.querySelector('.item-name')?.textContent?.trim() || '';
        const sig = el.querySelector('.signature')?.textContent?.trim() || '';
        const desc = el.querySelector('.item-summary, .item-description')?.textContent?.trim() || '';
        if (name) lines.push('## ' + name, '');
        if (sig) lines.push('\`\`\`mojo', sig, '\`\`\`', '');
        if (desc) lines.push(desc, '');
      } else if (/^H[2-4]$/.test(el.tagName)) {
        const lvl = Number(el.tagName[1]);
        lines.push('#'.repeat(lvl) + ' ' + el.textContent.replace(/#$/, '').trim(), '');
      } else {
        const txt = el.textContent?.trim();
        if (txt) lines.push(txt, '');
      }
    });
    return lines.join('\\n').replace(/\\n{3,}/g, '\\n\\n').trim() + '\\n';
  }

  // Persist sidebar <details> state & keep active item scrolled into view
  (function initNavTree() {
    const nav = document.getElementById('sidebar');
    if (!nav) return;
    let saved = {};
    try { saved = JSON.parse(sessionStorage.getItem('mojodoc-nav') || '{}'); } catch (e) {}
    nav.querySelectorAll('details[data-nav]').forEach((d) => {
      const key = d.getAttribute('data-nav');
      if (!d.open && saved[key]) d.open = true;
      d.addEventListener('toggle', () => {
        saved[key] = d.open;
        try { sessionStorage.setItem('mojodoc-nav', JSON.stringify(saved)); } catch (e) {}
      });
    });
    nav.querySelectorAll('summary a').forEach((a) => a.addEventListener('click', (e) => e.stopPropagation()));
    nav.querySelector('a[aria-current="page"]')?.scrollIntoView?.({ block: 'nearest' });
  })();

  // Right-rail TOC scroll-spy
  (function initTocSpy() {
    const tocLinks = Array.from(document.querySelectorAll('#toc-rail .toc-link[href^="#"]'));
    if (!tocLinks.length || !('IntersectionObserver' in window)) return;
    const targets = tocLinks.map((a) => ({ a, el: document.getElementById(a.getAttribute('href').slice(1)) })).filter((x) => x.el);
    if (!targets.length) return;
    const visible = new Set();
    const obs = new IntersectionObserver((entries) => {
      for (const e of entries) e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id);
      const active = targets.find((t) => visible.has(t.el.id));
      if (active) tocLinks.forEach((a) => a.classList.toggle('active', a === active.a));
    }, { rootMargin: '-12% 0px -65% 0px' });
    targets.forEach((t) => obs.observe(t.el));
  })();

  // Interactive image & diagram zoom lightbox
  (function initDiagramZoom() {
    let overlay = null, stage = null, contentEl = null, zoomLabel = null;
    let scale = 1, tx = 0, ty = 0, dragging = false, sx = 0, sy = 0;

    function apply() {
      if (contentEl) contentEl.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
      if (zoomLabel) zoomLabel.textContent = Math.round(scale * 100) + '%';
    }
    function setScale(n) { scale = Math.min(5, Math.max(0.5, n)); apply(); }
    function reset() { scale = 1; tx = 0; ty = 0; apply(); }
    function close() {
      overlay?.remove();
      overlay = stage = contentEl = zoomLabel = null;
      document.body.style.overflow = '';
    }
    function open(node) {
      close();
      scale = 1; tx = 0; ty = 0;
      overlay = document.createElement('div');
      overlay.className = 'zoom-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.innerHTML =
        '<div class="zoom-toolbar">' +
          '<button type="button" class="zoom-btn" data-zoom="out" aria-label="Zoom out">−</button>' +
          '<span class="zoom-pct">100%</span>' +
          '<button type="button" class="zoom-btn" data-zoom="in" aria-label="Zoom in">+</button>' +
          '<button type="button" class="zoom-btn" data-zoom="reset" aria-label="Reset zoom">Reset</button>' +
          '<button type="button" class="zoom-btn" data-zoom="close" aria-label="Close">×</button>' +
        '</div><div class="zoom-stage"></div>';
      stage = overlay.querySelector('.zoom-stage');
      zoomLabel = overlay.querySelector('.zoom-pct');
      contentEl = node.cloneNode(true);
      contentEl.classList.add('zoom-target');
      contentEl.removeAttribute('width');
      contentEl.removeAttribute('height');
      stage.appendChild(contentEl);
      overlay.querySelector('[data-zoom="in"]').addEventListener('click', () => setScale(scale * 1.25));
      overlay.querySelector('[data-zoom="out"]').addEventListener('click', () => setScale(scale / 1.25));
      overlay.querySelector('[data-zoom="reset"]').addEventListener('click', reset);
      overlay.querySelector('[data-zoom="close"]').addEventListener('click', close);
      stage.addEventListener('click', (e) => { if (e.target === stage) close(); });
      stage.addEventListener('wheel', (e) => { e.preventDefault(); setScale(scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); }, { passive: false });
      stage.addEventListener('pointerdown', (e) => {
        if (e.target === stage) return;
        dragging = true; sx = e.clientX - tx; sy = e.clientY - ty;
        stage.classList.add('dragging');
        stage.setPointerCapture(e.pointerId);
      });
      stage.addEventListener('pointermove', (e) => { if (!dragging) return; tx = e.clientX - sx; ty = e.clientY - sy; apply(); });
      const end = () => { dragging = false; stage?.classList.remove('dragging'); };
      stage.addEventListener('pointerup', end);
      stage.addEventListener('pointercancel', end);
      document.body.appendChild(overlay);
      document.body.style.overflow = 'hidden';
      apply();
    }

    document.addEventListener('keydown', (e) => {
      if (!overlay) return;
      if (e.key === 'Escape') close();
      else if (e.key === '+' || e.key === '=') setScale(scale * 1.25);
      else if (e.key === '-') setScale(scale / 1.25);
      else if (e.key === '0') reset();
    });
    document.addEventListener('click', (e) => {
      const target = e.target.closest?.('.prose img, .mermaid-diagram svg');
      if (target) { e.preventDefault(); open(target); }
    });
  })();

  function escapeHtml(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function highlightMatch(text, query) {
    const escaped = escapeHtml(text);
    if (!query || query.includes('->')) return escaped;
    const safe = escapeHtml(query).replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&');
    return escaped.replace(new RegExp('(' + safe + ')', 'gi'), '<mark>$1</mark>');
  }
})();
`;
