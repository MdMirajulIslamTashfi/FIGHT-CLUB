// Turns stored responses into per-question summaries for the dashboards.

const { SURVEY, allQuestions } = require('../public/shared/questions');

function summarise(rows, { includeText }) {
  const total = rows.length;
  const questions = {};

  for (const { q } of allQuestions()) {
    const s = { id: q.id, type: q.type, answered: 0 };
    if (q.type === 'radio' || q.type === 'checkbox') {
      s.counts = Object.fromEntries(q.options.map((o) => [o, 0]));
      if (q.other) { s.counts.Other = 0; if (includeText) s.other = []; }
    } else if (q.type === 'scale') {
      s.counts = {};
      for (let i = q.min; i <= q.max; i++) s.counts[i] = 0;
      s.sum = 0;
    } else if (q.type === 'grid') {
      s.grid = Object.fromEntries(q.rows.map((r) => [r, Object.fromEntries(q.cols.map((c) => [c, 0]))]));
    } else if (includeText) {
      s.text = [];
    }
    questions[q.id] = s;
  }

  for (const row of rows) {
    const a = row.answers || {};
    for (const { q } of allQuestions()) {
      const s = questions[q.id];
      const v = a[q.id];
      const other = q.other ? a[q.id + '__other'] : undefined;
      if (v === undefined && other === undefined) continue;
      s.answered++;
      if (q.type === 'radio') {
        if (v in s.counts) s.counts[v]++;
      } else if (q.type === 'checkbox') {
        for (const o of v || []) if (o in s.counts) s.counts[o]++;
        if (other !== undefined) {
          s.counts.Other++;
          if (includeText) s.other.push({ id: row.id, at: row.created_at, text: other });
        }
      } else if (q.type === 'scale') {
        if (v in s.counts) { s.counts[v]++; s.sum += v; }
      } else if (q.type === 'grid') {
        for (const [r, c] of Object.entries(v)) if (s.grid[r] && c in s.grid[r]) s.grid[r][c]++;
      } else if (includeText) {
        s.text.push({ id: row.id, at: row.created_at, text: v });
      }
    }
  }

  for (const s of Object.values(questions)) {
    if (s.type === 'scale') {
      const n = Object.values(s.counts).reduce((x, y) => x + y, 0);
      s.average = n ? Math.round((s.sum / n) * 100) / 100 : null;
      delete s.sum;
    }
    if (s.text) s.text.reverse(); // newest first (rows arrive oldest first)
    if (s.other) s.other.reverse();
  }

  return { surveyId: SURVEY.id, total, questions };
}

// The public results page shows only these, as counts, never free text.
const PUBLIC_QUESTIONS = ['fighters', 'fav_stage', 'controls', 'fun', 'recommend', 'language', 'fighter_balance'];

function publicSummary(rows) {
  const full = summarise(rows, { includeText: false });
  const questions = {};
  for (const id of PUBLIC_QUESTIONS) questions[id] = full.questions[id];
  return { surveyId: full.surveyId, total: full.total, questions };
}

module.exports = { summarise, publicSummary };
