/* The public results page: totals only, from /api/results. */
(function () {
  const { allQuestions } = window.FC;
  const { el, bars, histogram, stackedGrid, pct } = window.UI;
  const $ = (id) => document.getElementById(id);
  const byId = Object.fromEntries(allQuestions().map(({ q }) => [q.id, q]));

  if (new URLSearchParams(location.search).get('thanks')) $('thanks').hidden = false;

  function kpi(value, label) {
    return el('div', { class: 'kpi' }, [el('div', { class: 'v' }, value), el('div', { class: 'l', text: label })]);
  }

  function card(title, meta, body) {
    return el('div', { class: 'chart-card' }, [el('h3', { text: title }), meta ? el('p', { class: 'meta', text: meta }) : null, body]);
  }

  async function load() {
    let data;
    try {
      const res = await fetch('/api/results');
      data = await res.json();
      if (!res.ok) throw new Error(data.error);
    } catch {
      $('updated').textContent = 'Results could not be loaded right now.';
      return;
    }
    if (!data.enabled) {
      $('updated').textContent = 'The developer has kept results private for now.';
      return;
    }
    if (!data.ready) {
      $('updated').textContent = '';
      $('results').replaceChildren(el('div', { class: 'empty', text:
        `Results appear once ${data.needed} people have answered, so that nobody's answers can be picked out.` }));
      return;
    }

    const q = data.questions;
    const total = data.total;
    const fun = q.fun, controls = q.controls, rec = q.recommend;
    $('updated').textContent = `${total} ${total === 1 ? 'response' : 'responses'} so far · updated ${new Date().toLocaleTimeString()}`;

    const kpis = el('div', { class: 'kpis' }, [
      kpi(String(total), 'Responses'),
      kpi([fun.average === null ? '–' : String(fun.average), el('small', { text: ' / 10' })], 'Fun rating'),
      kpi([controls.average === null ? '–' : String(controls.average), el('small', { text: ' / 5' })], 'Controls'),
      kpi([String(pct(rec.counts.Yes || 0, rec.answered)), el('small', { text: '%' })], 'Would play again')
    ]);

    const charts = el('div', { class: 'charts' }, [
      card(byId.fun.title, `${fun.answered} answered`, histogram(fun.counts, fun.average, 10)),
      card(byId.fighters.title, `${q.fighters.answered} answered · players can pick more than one`, bars(q.fighters.counts, q.fighters.answered)),
      card(byId.fighter_balance.title, `${q.fighter_balance.answered} answered`, stackedGrid(q.fighter_balance.grid, byId.fighter_balance.cols)),
      card(byId.fav_stage.title, `${q.fav_stage.answered} answered`, bars(q.fav_stage.counts, q.fav_stage.answered)),
      card(byId.controls.title, `${controls.answered} answered`, histogram(controls.counts, controls.average, 5)),
      card(byId.recommend.title, `${rec.answered} answered`, bars(rec.counts, rec.answered)),
      card(byId.language.title, `${q.language.answered} answered`, bars(q.language.counts, q.language.answered))
    ]);

    $('results').replaceChildren(kpis, charts);
  }

  load();
  setInterval(load, 60000);
})();
