/* The survey: one section per step, answers kept as a draft in this browser
   until they are sent. */
(function () {
  const { SURVEY, conditionMet, isShown } = window.FC;
  const { el, store } = window.UI;

  const DRAFT_KEY = 'fc_draft_' + SURVEY.id;
  const SENT_KEY = 'fc_sent_' + SURVEY.id;

  const $ = (id) => document.getElementById(id);
  const answers = Object.assign({}, (store.get(DRAFT_KEY) || {}).answers);
  let step = 0;
  let sending = false;

  // ── Start screen ──
  $('intro-text').textContent = SURVEY.intro;
  $('play-link').href = SURVEY.gameLink;
  if (store.get(SENT_KEY)) {
    $('intro-notice').append(el('div', { class: 'banner' },
      ['You have already sent feedback from this browser, thank you! If you played again, you are welcome to send more. ',
        el('a', { href: '/results', text: 'See the community results' }), '.']));
  } else if (Object.keys(answers).length) {
    $('start').textContent = 'Continue where you left off →';
  }
  $('intro').hidden = false;
  $('start').addEventListener('click', () => {
    $('intro').hidden = true;
    $('survey').hidden = false;
    render();
  });

  function visibleSections() {
    return SURVEY.sections.filter((s) => conditionMet(s.showIf, answers));
  }

  function saveDraft() {
    store.set(DRAFT_KEY, { answers, at: Date.now() });
  }

  function setAnswer(id, value) {
    const empty = value === undefined || value === '' ||
      (Array.isArray(value) && value.length === 0) ||
      (value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0);
    if (empty) delete answers[id]; else answers[id] = value;
    saveDraft();
    updateVisibility();
  }

  // ── Building each question type ──
  function questionNode(section, q) {
    const qid = 'q_' + q.id;
    const help = q.help ? el('p', { class: 'help', id: qid + '_help', text: q.help }) : null;
    const error = el('div', { class: 'error', id: qid + '_err', role: 'alert' });
    const title = [q.title, q.required ? el('span', { class: 'req', 'aria-hidden': 'true', text: '*' }) : null];
    const described = [help ? qid + '_help' : null, qid + '_err'].filter(Boolean).join(' ');
    let body;

    if (q.type === 'radio' || q.type === 'checkbox') {
      const picked = answers[q.id];
      const opts = q.options.map((o, i) => el('label', { class: 'opt' }, [
        el('input', {
          type: q.type, name: qid, value: o, id: `${qid}_${i}`,
          checked: q.type === 'radio' ? picked === o : Array.isArray(picked) && picked.includes(o),
          onchange: () => {
            if (q.type === 'radio') setAnswer(q.id, o);
            else setAnswer(q.id, [...document.querySelectorAll(`input[name="${qid}"]:checked`)].map((x) => x.value).filter((v) => v !== '__other'));
          }
        }),
        el('span', { text: o })
      ]));
      if (q.other) {
        const otherKey = q.id + '__other';
        const hasOther = answers[otherKey] !== undefined;
        const text = el('input', {
          type: 'text', class: 'other-text', maxlength: '200', placeholder: 'Tell us what happened',
          'aria-label': 'Other: describe', value: answers[otherKey] || '', hidden: !hasOther,
          oninput: (e) => setAnswer(otherKey, e.target.value.trim() ? e.target.value : undefined)
        });
        const box = el('input', {
          type: 'checkbox', name: qid, value: '__other', checked: hasOther,
          onchange: (e) => {
            text.hidden = !e.target.checked;
            if (e.target.checked) text.focus();
            else { text.value = ''; setAnswer(otherKey, undefined); }
          }
        });
        opts.push(el('label', { class: 'opt' }, [box, el('span', { text: 'Other' })]), text);
      }
      body = el('div', { class: 'options' }, opts);
    } else if (q.type === 'scale') {
      const nums = [];
      for (let n = q.min; n <= q.max; n++) nums.push(n);
      body = el('div', null, [
        el('div', { class: 'scale' }, nums.map((n) => el('label', null, [
          el('input', {
            type: 'radio', name: qid, value: String(n), checked: answers[q.id] === n,
            'aria-label': `${n} of ${q.max}`, onchange: () => setAnswer(q.id, n)
          }),
          el('span', { 'aria-hidden': 'true', text: String(n) })
        ]))),
        el('div', { class: 'scale-ends', 'aria-hidden': 'true' }, [el('span', { text: `${q.min} = ${q.minLabel}` }), el('span', { text: `${q.max} = ${q.maxLabel}` })])
      ]);
    } else if (q.type === 'grid') {
      const current = Object.assign({}, answers[q.id]);
      body = el('div', { class: 'grid-wrap' }, el('table', { class: 'qgrid' }, [
        el('thead', null, el('tr', null, [el('th', { text: '' })].concat(q.cols.map((c) => el('th', { scope: 'col', text: c }))))),
        el('tbody', null, q.rows.map((r, ri) => el('tr', null, [el('th', { scope: 'row', text: r })].concat(
          q.cols.map((c) => el('td', null, el('label', { class: 'cell' }, [
            el('input', {
              type: 'radio', name: `${qid}_${ri}`, value: c, checked: current[r] === c,
              'aria-label': `${r}: ${c}`,
              onchange: () => { current[r] = c; setAnswer(q.id, Object.assign({}, current)); }
            }),
            // Column name beside each button, shown only on narrow screens.
            el('span', { class: 'cell-label', 'aria-hidden': 'true', text: c })
          ])))
        ))))
      ]));
    } else {
      const attrs = {
        id: qid, name: qid, value: answers[q.id] || '', 'aria-describedby': described,
        maxlength: q.type === 'text' ? '80' : '2000',
        oninput: (e) => setAnswer(q.id, e.target.value.trim() ? e.target.value : undefined)
      };
      if (q.type === 'text') {
        body = el('input', Object.assign({ type: 'text', autocomplete: 'off' }, attrs));
      } else {
        body = el('textarea', attrs);
        body.value = answers[q.id] || '';
      }
    }

    const isTextField = q.type === 'paragraph' || q.type === 'text';
    // Text fields get a real <label>; option groups get a fieldset and legend.
    const wrapper = isTextField
      ? el('div', { class: 'q', 'data-q': q.id }, [el('label', { class: 'q-title', for: qid }, title), help, body, error])
      : el('fieldset', { class: 'q', 'data-q': q.id, 'aria-describedby': described }, [el('legend', null, title), help, body, error]);
    wrapper.hidden = !isShown(section, q, answers);
    return wrapper;
  }

  function updateVisibility() {
    const s = visibleSections()[step];
    if (!s) return;
    for (const q of s.questions) {
      const node = document.querySelector(`[data-q="${q.id}"]`);
      if (node) node.hidden = !isShown(s, q, answers);
    }
    // The CPU section can appear or vanish when "modes" changes.
    updateProgress();
  }

  function updateProgress() {
    const sections = visibleSections();
    const total = sections.length;
    $('step-label').textContent = `Section ${step + 1} of ${total}`;
    const done = Math.round((step / total) * 100);
    $('step-pct').textContent = done + '% done';
    $('progress-bar').style.width = Math.max(done, 3) + '%';
    $('back').disabled = step === 0;
    $('next').textContent = step === total - 1 ? 'Send feedback ✓' : 'Next →';
  }

  function render(focusTitle) {
    const sections = visibleSections();
    if (step >= sections.length) step = sections.length - 1;
    const s = sections[step];
    $('section-title').textContent = s.title;
    $('section-help').textContent = s.help || '';
    $('section-help').hidden = !s.help;
    $('form-banner').replaceChildren();
    $('questions').replaceChildren(...s.questions.map((q) => questionNode(s, q)));
    updateProgress();
    if (focusTitle) {
      $('section-title').focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function showErrors(fields) {
    let first = null;
    for (const node of document.querySelectorAll('.q')) {
      const msg = fields[node.dataset.q];
      node.classList.toggle('has-error', Boolean(msg));
      node.querySelector('.error').textContent = msg || '';
      if (msg && !first) first = node;
    }
    if (first) {
      first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const input = first.querySelector('input, textarea');
      if (input) input.focus({ preventScroll: true });
    }
    return Boolean(first);
  }

  function missingInSection(s) {
    const fields = {};
    for (const q of s.questions) {
      if (q.required && isShown(s, q, answers) && answers[q.id] === undefined) fields[q.id] = 'Please answer this question.';
    }
    return fields;
  }

  $('back').addEventListener('click', () => {
    if (step > 0) { step--; render(true); }
  });

  $('survey').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;
    const sections = visibleSections();
    if (showErrors(missingInSection(sections[step]))) return;
    if (step < sections.length - 1) { step++; render(true); return; }
    await send();
  });

  async function send() {
    sending = true;
    $('next').disabled = true;
    $('next').textContent = 'Sending…';
    try {
      const res = await fetch('/api/responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers, website: $('website').value })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        store.del(DRAFT_KEY);
        store.set(SENT_KEY, Date.now());
        location.href = '/results?thanks=1';
        return;
      }
      if (res.status === 400 && data.fields) {
        // Jump to the first section with a missing answer.
        const sections = visibleSections();
        const idx = sections.findIndex((s) => s.questions.some((q) => data.fields[q.id]));
        if (idx >= 0) { step = idx; render(true); showErrors(data.fields); }
      }
      banner(data.error || 'Your answers could not be sent. Please try again.');
    } catch {
      banner('Could not reach the server. Check your connection and press Send again; your answers are kept.');
    } finally {
      sending = false;
      $('next').disabled = false;
      updateProgress();
    }
  }

  function banner(msg) {
    $('form-banner').replaceChildren(el('div', { class: 'banner error', text: msg }));
    $('form-banner').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
})();
