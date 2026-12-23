// CSV export: one row per response, one column per question (grids get one
// column per row, e.g. "Did any fighter feel too strong or too weak? [Champa]").

const { allQuestions } = require('../public/shared/questions');

function cell(v) {
  if (v === undefined || v === null) return '';
  let s = String(v);
  // Stop spreadsheet apps from running a cell as a formula.
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function toCsv(rows) {
  const cols = [
    { head: 'Response ID', get: (r) => r.id },
    { head: 'Submitted (UTC)', get: (r) => new Date(r.created_at).toISOString() }
  ];
  for (const { q } of allQuestions()) {
    if (q.type === 'grid') {
      for (const row of q.rows) cols.push({ head: `${q.title} [${row}]`, get: (r) => r.answers[q.id] && r.answers[q.id][row] });
    } else if (q.type === 'checkbox') {
      cols.push({ head: q.title, get: (r) => (r.answers[q.id] || []).join('; ') });
      if (q.other) cols.push({ head: `${q.title} [Other]`, get: (r) => r.answers[q.id + '__other'] });
    } else {
      cols.push({ head: q.title, get: (r) => r.answers[q.id] });
    }
  }
  const lines = [cols.map((c) => cell(c.head)).join(',')];
  for (const r of rows) lines.push(cols.map((c) => cell(c.get(r))).join(','));
  // The byte order mark makes Excel read বাংলা text correctly.
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

module.exports = { toCsv };
