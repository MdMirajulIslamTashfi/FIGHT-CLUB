// Checks one submission against shared/questions.js and returns a clean copy.
// Anything not in the survey is dropped, so only known answers reach the database.

const { SURVEY, allQuestions, isShown } = require('../public/shared/questions');

const MAX_PARAGRAPH = 2000;
const MAX_TEXT = 80;
const MAX_OTHER = 200;

function cleanText(v, max) {
  if (typeof v !== 'string') return undefined;
  // Drop control characters except new lines and tabs, then trim.
  const s = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (!s) return undefined;
  return s.slice(0, max);
}

function validateSubmission(input) {
  const raw = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const answers = {};
  const errors = {};

  // Pass 1: clean every answer, so showIf can be checked against clean values.
  for (const { q } of allQuestions()) {
    const v = raw[q.id];
    switch (q.type) {
      case 'radio':
        if (typeof v === 'string' && q.options.includes(v)) answers[q.id] = v;
        break;
      case 'checkbox':
        if (Array.isArray(v)) {
          const picked = q.options.filter((o) => v.includes(o)); // keeps survey order, no duplicates
          if (picked.length) answers[q.id] = picked;
        }
        if (q.other) {
          const other = cleanText(raw[q.id + '__other'], MAX_OTHER);
          if (other) answers[q.id + '__other'] = other;
        }
        break;
      case 'scale': {
        const n = Number(v);
        if (Number.isInteger(n) && n >= q.min && n <= q.max) answers[q.id] = n;
        break;
      }
      case 'grid':
        if (v && typeof v === 'object' && !Array.isArray(v)) {
          const g = {};
          for (const row of q.rows) if (q.cols.includes(v[row])) g[row] = v[row];
          if (Object.keys(g).length) answers[q.id] = g;
        }
        break;
      case 'paragraph': {
        const t = cleanText(v, MAX_PARAGRAPH);
        if (t) answers[q.id] = t;
        break;
      }
      case 'text': {
        const t = cleanText(v, MAX_TEXT);
        if (t) answers[q.id] = t;
        break;
      }
    }
  }

  // Pass 2: drop answers to hidden questions, and check required ones.
  for (const { section, q } of allQuestions()) {
    if (!isShown(section, q, answers)) {
      delete answers[q.id];
      delete answers[q.id + '__other'];
      continue;
    }
    if (q.required && answers[q.id] === undefined) errors[q.id] = 'This question is required.';
  }

  return { ok: Object.keys(errors).length === 0, answers, errors };
}

module.exports = { validateSubmission, SURVEY };
