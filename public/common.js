/* Helpers shared by the survey, results and admin pages. All text goes in
   with textContent, so nothing a tester types can become HTML. */
(function () {
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === undefined || v === null || v === false) continue;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'style') {
          // Set one property at a time: the page's security policy blocks style="" attributes.
          for (const decl of String(v).split(';')) {
            const i = decl.indexOf(':');
            if (i > 0) node.style.setProperty(decl.slice(0, i).trim(), decl.slice(i + 1).trim());
          }
        }
        else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
        else if (v === true) node.setAttribute(k, '');
        else node.setAttribute(k, v);
      }
    }
    for (const c of [].concat(children || [])) {
      if (c === null || c === undefined || c === false) continue;
      node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return node;
  }

  const COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)', 'var(--c7)'];

  function pct(n, d) {
    return d ? Math.round((n / d) * 100) : 0;
  }

  // Horizontal bars: one row per answer with count and share of "base".
  function bars(counts, base) {
    const max = Math.max(1, ...Object.values(counts));
    return el('div', { class: 'bars' }, Object.entries(counts).map(([label, n], i) =>
      el('div', { class: 'bar-row' }, [
        el('div', { class: 'bar-label', text: label }),
        el('div', { class: 'bar-track' }, el('div', {
          class: 'bar-fill',
          style: `width:${(n / max) * 100}%;background:${COLORS[i % COLORS.length]}`
        })),
        el('div', { class: 'bar-val', text: `${n} · ${pct(n, base)}%` })
      ])
    ));
  }

  // Column chart for a 1–N scale, with the average above it.
  function histogram(counts, average, max) {
    const top = Math.max(1, ...Object.values(counts));
    return el('div', null, [
      el('div', { class: 'avg' }, [average === null ? '–' : String(average), el('small', { text: ` / ${max} average` })]),
      el('div', { class: 'hist', role: 'img', 'aria-label': 'Answers per score' }, Object.entries(counts).map(([score, n]) =>
        el('div', { class: 'hist-col' }, [
          el('div', { class: 'hist-n', text: n ? String(n) : '' }),
          el('div', { class: 'hist-bar', style: `height:${(n / top) * 100}%` }),
          el('div', { class: 'hist-x', text: score })
        ])
      ))
    ]);
  }

  // One stacked bar per grid row (e.g. per fighter), coloured by column.
  function stackedGrid(grid, cols) {
    const rows = Object.keys(grid).map((row) => [row, grid[row]]).map(([row, byCol]) => {
      const total = Object.values(byCol).reduce((a, b) => a + b, 0);
      const stack = el('div', { class: 'stack', role: 'img', 'aria-label': row + ': ' + cols.map((c) => `${c} ${byCol[c]}`).join(', ') },
        total ? cols.map((c, i) => byCol[c] ? el('span', {
          style: `width:${(byCol[c] / total) * 100}%;background:${COLORS[i % COLORS.length]}`,
          title: `${c}: ${byCol[c]}`,
          text: pct(byCol[c], total) >= 12 ? `${byCol[c]}` : ''
        }) : null) : []);
      return el('div', { class: 'stack-row' }, [el('div', { text: row }), stack]);
    });
    const legend = el('div', { class: 'legend' }, cols.map((c, i) =>
      el('span', null, [el('i', { style: `background:${COLORS[i % COLORS.length]}` }), c])));
    return el('div', null, rows.concat(legend));
  }

  function fmtDate(iso) {
    const d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  }

  const store = {
    get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
    set(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage off */ } },
    del(key) { try { localStorage.removeItem(key); } catch { /* storage off */ } }
  };

  window.UI = { el, bars, histogram, stackedGrid, pct, fmtDate, store, COLORS };
})();
