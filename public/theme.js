/* Light / Dark / System theme. Loaded in <head> so the right colours apply
   before the page is drawn. The choice is remembered in this browser. */
(function () {
  const KEY = 'fc_theme';
  // Icons are drawn as SVG, so they don't depend on the fonts a device has.
  const ICONS = {
    light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    dark: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    system: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'
  };
  const CHOICES = [
    { id: 'light', label: 'Light' },
    { id: 'dark', label: 'Dark' },
    { id: 'system', label: 'System' }
  ];

  function iconFor(id) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: '15', height: '15', fill: 'none', stroke: 'currentColor',
      'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false' })) {
      svg.setAttribute(k, v);
    }
    // The markup is fixed text from this file, parsed as SVG.
    const doc = new DOMParser().parseFromString(`<svg xmlns="${ns}">${ICONS[id]}</svg>`, 'image/svg+xml');
    for (const child of [...doc.documentElement.childNodes]) svg.append(document.importNode(child, true));
    return svg;
  }

  function saved() {
    try {
      const v = localStorage.getItem(KEY);
      return CHOICES.some((c) => c.id === v) ? v : 'system';
    } catch {
      return 'system';
    }
  }

  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    for (const btn of document.querySelectorAll('[data-theme-choice]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.themeChoice === theme));
    }
  }

  function choose(theme) {
    try { localStorage.setItem(KEY, theme); } catch { /* storage off: still switch for this visit */ }
    apply(theme);
  }

  apply(saved());

  // Build the switch inside every element marked data-theme-switch.
  function build() {
    for (const slot of document.querySelectorAll('[data-theme-switch]')) {
      if (slot.childElementCount) continue;
      slot.classList.add('theme-switch');
      slot.setAttribute('role', 'group');
      slot.setAttribute('aria-label', 'Colour theme');
      for (const c of CHOICES) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.themeChoice = c.id;
        b.title = c.label + ' theme';
        const icon = iconFor(c.id);
        const text = document.createElement('span');
        text.className = 'theme-label';
        text.textContent = c.label;
        b.append(icon, text);
        b.addEventListener('click', () => choose(c.id));
        slot.append(b);
      }
    }
    apply(saved());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
