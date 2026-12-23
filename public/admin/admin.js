/* Admin dashboard: sign in, summary charts, written answers, every response. */
(function () {
  const { SURVEY, allQuestions } = window.FC;
  const { el, bars, histogram, stackedGrid, pct, fmtDate } = window.UI;
  const $ = (id) => document.getElementById(id);
  const QUESTIONS = allQuestions();
  const byId = Object.fromEntries(QUESTIONS.map(({ q }) => [q.id, q]));

  let stats = null;
  let responses = [];

  // ── Filters ──
  for (const o of byId.version.options) $('f-version').append(el('option', { value: o, text: o }));
  for (const o of byId.language.options) $('f-language').append(el('option', { value: o, text: o }));

  function filterQuery() {
    const p = new URLSearchParams();
    const pairs = [['version', 'f-version'], ['language', 'f-language'], ['from', 'f-from'], ['to', 'f-to']];
    for (const [k, id] of pairs) if ($(id).value) p.set(k, $(id).value);
    return p.toString();
  }

  async function api(path, opts) {
    const res = await fetch(path, Object.assign({ headers: { 'Content-Type': 'application/json' } }, opts));
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) { showLogin(); throw new Error('signed-out'); }
    if (!res.ok) throw new Error(data.error || 'Request failed.');
    return data;
  }

  // ── Sign in / out ──
  function showLogin() {
    $('dash-view').hidden = true;
    $('login-view').hidden = false;
    $('password').focus();
  }

  $('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('login-error').replaceChildren();
    const res = await fetch('/api/admin/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: $('password').value })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      $('login-error').replaceChildren(el('div', { class: 'banner error', text: data.error || 'Could not sign in.' }));
      return;
    }
    $('password').value = '';
    openDashboard();
  });

  $('logout').addEventListener('click', async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    showLogin();
  });

  async function openDashboard() {
    $('login-view').hidden = true;
    $('dash-view').hidden = false;
    await load();
  }

  // ── Loading ──
  async function load() {
    $('dash-error').replaceChildren();
    const qs = filterQuery();
    $('export').href = '/api/admin/export.csv' + (qs ? '?' + qs : '');
    try {
      const [s, r] = await Promise.all([api('/api/admin/stats?' + qs), api('/api/admin/responses?' + qs)]);
      stats = s;
      responses = r.responses;
      renderKpis();
      renderSummary();
      renderText();
      renderResponses();
    } catch (err) {
      if (err.message !== 'signed-out') {
        $('dash-error').replaceChildren(el('div', { class: 'banner error', text: err.message }));
      }
    }
  }

  ['f-version', 'f-language', 'f-from', 'f-to'].forEach((id) => $(id).addEventListener('change', load));
  $('refresh').addEventListener('click', load);

  // ── Tabs ──
  const tabs = ['summary', 'text', 'responses'];
  for (const t of tabs) {
    $('tab-' + t).addEventListener('click', () => {
      for (const u of tabs) {
        $('tab-' + u).setAttribute('aria-selected', String(u === t));
        $('panel-' + u).hidden = u !== t;
      }
    });
  }

  // ── KPIs ──
  function kpi(value, label) {
    return el('div', { class: 'kpi' }, [el('div', { class: 'v' }, value), el('div', { class: 'l', text: label })]);
  }

  function renderKpis() {
    const q = stats.questions;
    const crashed = (q.crash.counts['Yes, once'] || 0) + (q.crash.counts['Yes, more than once'] || 0);
    const avg = (v) => (v === null ? '–' : String(v));
    $('kpis').replaceChildren(
      kpi(String(stats.total), 'Responses'),
      kpi([avg(q.fun.average), el('small', { text: ' / 10' })], 'Average fun'),
      kpi([avg(q.controls.average), el('small', { text: ' / 5' })], 'Controls feel'),
      kpi([String(pct(q.recommend.counts.Yes || 0, q.recommend.answered)), el('small', { text: '%' })], 'Would play again (Yes)'),
      kpi([String(pct(crashed, q.crash.answered)), el('small', { text: '%' })], 'Had a crash or freeze'),
      kpi([String(pct((q.controller_ok.counts.Partly || 0) + (q.controller_ok.counts.No || 0),
        q.controller_ok.answered - (q.controller_ok.counts["Didn't use one"] || 0))), el('small', { text: '%' })], 'Controller trouble (of pad users)')
    );
  }

  // ── Summary tab ──
  function chartFor(q, s) {
    const meta = s.answered === 1 ? '1 answer' : `${s.answered} answers`;
    let body;
    if (q.type === 'radio') body = bars(s.counts, s.answered);
    else if (q.type === 'checkbox') body = bars(s.counts, s.answered);
    else if (q.type === 'scale') body = histogram(s.counts, s.average, q.max);
    else if (q.type === 'grid') body = stackedGrid(s.grid, q.cols);
    else {
      body = el('div', null, [
        el('p', { class: 'muted small', text: s.text.length ? `Latest: ` : 'No written answers yet.' }),
        s.text.length ? el('div', { class: 'text-item', text: s.text[0].text }) : null,
        s.text.length > 1 ? el('p', { class: 'small' }, el('a', {
          href: '#', text: `See all ${s.text.length} in Written answers →`,
          onclick: (e) => { e.preventDefault(); $('tab-text').click(); }
        })) : null
      ]);
    }
    const extra = q.type === 'checkbox' ? ' · people can pick more than one' : '';
    return el('div', { class: 'chart-card' }, [el('h3', { text: q.title }), el('p', { class: 'meta', text: meta + extra }), body]);
  }

  function renderSummary() {
    const panel = $('panel-summary');
    if (!stats.total) {
      panel.replaceChildren(el('div', { class: 'card empty' }, [
        el('h2', { text: 'No responses yet' }),
        el('p', { text: 'Share the survey link with your testers. Answers appear here as soon as they are sent.' })
      ]));
      return;
    }
    const out = [];
    SURVEY.sections.forEach((section, i) => {
      out.push(el('div', { class: 'section-head' }, [
        el('span', { class: 'eyebrow', text: `Section ${i + 1}` }),
        el('h2', { text: section.title })
      ]));
      out.push(el('div', { class: 'charts' }, section.questions.map((q) => chartFor(q, stats.questions[q.id]))));
    });
    panel.replaceChildren(...out);
  }

  // ── Written answers tab ──
  function renderText() {
    const term = $('text-search').value.trim().toLowerCase();
    const blocks = [];
    for (const { q } of QUESTIONS) {
      const s = stats.questions[q.id];
      const items = s.text || s.other;
      if (!items) continue;
      const shown = term ? items.filter((t) => t.text.toLowerCase().includes(term)) : items;
      const title = s.other ? `${q.title} (Other)` : q.title;
      blocks.push(el('div', { class: 'chart-card' }, [
        el('h3', { text: title }),
        el('p', { class: 'meta', text: `${shown.length} of ${items.length} shown` }),
        shown.length
          ? el('div', { class: 'text-list' }, shown.map((t) =>
            el('div', { class: 'text-item' }, [el('span', { class: 'when', text: `#${t.id} · ${fmtDate(t.at)}` }), t.text])))
          : el('p', { class: 'muted small', text: term ? 'No matches.' : 'No answers yet.' })
      ]));
    }
    $('text-list').replaceChildren(el('div', { class: 'charts' }, blocks));
  }
  $('text-search').addEventListener('input', renderText);

  // ── All responses tab ──
  function answerText(q, a) {
    const v = a[q.id];
    if (q.type === 'checkbox') {
      const parts = (v || []).slice();
      if (a[q.id + '__other']) parts.push('Other: ' + a[q.id + '__other']);
      return parts.join(', ');
    }
    if (q.type === 'grid') return v ? q.rows.filter((r) => v[r]).map((r) => `${r}: ${v[r]}`).join('\n') : '';
    if (q.type === 'scale') return v === undefined ? '' : `${v} / ${q.max}`;
    return v === undefined ? '' : String(v);
  }

  function detailRow(r, cols) {
    const items = [];
    for (const { q } of QUESTIONS) {
      const t = answerText(q, r.answers);
      if (!t) continue;
      items.push(el('dt', { text: q.title }), el('dd', { text: t }));
    }
    const del = el('button', {
      class: 'btn small danger', type: 'button', text: 'Delete this response',
      onclick: async () => {
        if (!confirm(`Delete response #${r.id}? This cannot be undone.`)) return;
        try {
          await api('/api/admin/responses/' + encodeURIComponent(r.id), { method: 'DELETE' });
          await load();
        } catch (err) {
          if (err.message !== 'signed-out') alert(err.message);
        }
      }
    });
    return el('tr', { class: 'detail' }, el('td', { colspan: String(cols) }, [el('dl', null, items), del]));
  }

  function renderResponses() {
    const panel = $('panel-responses');
    if (!responses.length) {
      panel.replaceChildren(el('div', { class: 'card empty', text: 'No responses match these filters.' }));
      return;
    }
    const heads = ['#', 'Submitted', 'Version', 'Language', 'Fun', 'Crash', 'Controller', ''];
    const body = el('tbody');
    for (const r of responses) {
      const a = r.answers;
      let open = null;
      const toggle = el('button', { class: 'btn small', type: 'button', text: 'View', 'aria-expanded': 'false' });
      const row = el('tr', { class: 'row' }, [
        el('td', { text: r.id }),
        el('td', { text: fmtDate(r.created_at) }),
        el('td', { text: a.version || '' }),
        el('td', { text: a.language || '' }),
        el('td', { text: a.fun === undefined ? '' : `${a.fun}/10` }),
        el('td', { text: a.crash || '' }),
        el('td', { text: a.controller_ok || '' }),
        el('td', null, toggle)
      ]);
      row.addEventListener('click', (e) => {
        if (e.target.closest('.detail')) return;
        if (open) { open.remove(); open = null; toggle.textContent = 'View'; toggle.setAttribute('aria-expanded', 'false'); return; }
        open = detailRow(r, heads.length);
        row.after(open);
        toggle.textContent = 'Hide';
        toggle.setAttribute('aria-expanded', 'true');
      });
      body.append(row);
    }
    panel.replaceChildren(el('div', { class: 'card' }, [
      el('p', { class: 'muted small', text: `${responses.length} responses, newest first. Click a row to see every answer.` }),
      el('div', { class: 'table-wrap' }, el('table', { class: 'list' }, [
        el('thead', null, el('tr', null, heads.map((h) => el('th', { scope: 'col', text: h })))),
        body
      ]))
    ]));
  }

  // ── Start ──
  fetch('/api/admin/me').then((r) => r.json()).then((d) => (d.admin ? openDashboard() : showLogin())).catch(showLogin);
})();
