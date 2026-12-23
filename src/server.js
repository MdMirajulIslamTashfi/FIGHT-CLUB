// FIGHT CLUB playtest survey: anonymous survey, public results, admin dashboard.

require('dotenv').config({ override: true }); // .env wins over Windows settings of the same name
const path = require('path');
const express = require('express');
const db = require('./db');
const auth = require('./auth');
const { validateSubmission, SURVEY } = require('./validate');
const { summarise, publicSummary } = require('./stats');
const { toCsv } = require('./csv');

// ── Settings ──
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_RESULTS = String(process.env.PUBLIC_RESULTS || 'true') !== 'false';
const PUBLIC_RESULTS_MIN = Number(process.env.PUBLIC_RESULTS_MIN || 3);

const ON_VERCEL = Boolean(process.env.VERCEL);

function configProblems() {
  const problems = [];
  if ((process.env.ADMIN_PASSWORD || '').length < 8) problems.push('ADMIN_PASSWORD must be at least 8 characters.');
  if ((process.env.SESSION_SECRET || '').length < 32) problems.push('SESSION_SECRET must be at least 32 characters (run: npm run secret).');
  const dbProblem = db.settingsProblem();
  if (dbProblem) problems.push(dbProblem);
  return problems;
}

// The table is created on the first request that needs the database, so it
// also works on Vercel, where the app is started fresh for each instance.
let migrated = null;
function dbReady() {
  if (!migrated) migrated = db.migrate().catch((err) => { migrated = null; throw err; });
  return migrated;
}

// Small in-memory rate limiter. It keys on the IP address in memory only;
// IP addresses are never written to the database or the logs.
function rateLimit({ windowMs, max }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  }, windowMs).unref();
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip;
    let h = hits.get(key);
    if (!h || h.reset < now) { h = { count: 0, reset: now + windowMs }; hits.set(key, h); }
    h.count++;
    if (h.count > max) {
      res.setHeader('Retry-After', Math.ceil((h.reset - now) / 1000));
      return res.status(429).json({ error: 'Too many requests. Please wait a few minutes and try again.' });
    }
    next();
  };
}

function filtersFrom(query) {
  const f = {};
  const date = /^\d{4}-\d{2}-\d{2}$/;
  if (typeof query.version === 'string' && query.version) f.version = query.version.slice(0, 100);
  if (typeof query.language === 'string' && query.language) f.language = query.language.slice(0, 100);
  if (typeof query.from === 'string' && date.test(query.from)) f.from = query.from;
  if (typeof query.to === 'string' && date.test(query.to)) f.to = query.to;
  return f;
}

// Signed-in admins see the exact problem (setting names and the database's
// own error message, never values). Everyone else sees a general message.
function asyncRoute(fn) {
  return async (req, res) => {
    const admin = auth.isAdmin(req);
    const problems = configProblems();
    if (problems.length) {
      console.error('Settings problem: ' + problems.join(' '));
      return res.status(503).json({ error: admin
        ? 'Missing settings: ' + problems.join(' ')
        : 'The server is missing settings. The site owner needs to check its environment variables.' });
    }
    try {
      await dbReady();
      await fn(req, res);
    } catch (err) {
      console.error(err);
      if (!res.headersSent) {
        res.status(500).json({ error: admin
          ? `Database error: ${err.message} (connecting with ${db.connectionSource()})`
          : 'Something went wrong on the server. Check the database connection.' });
      }
    }
  };
}

const app = express();
app.disable('x-powered-by');
if (ON_VERCEL) app.set('trust proxy', true);
else if (process.env.TRUST_PROXY) app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? true : process.env.TRUST_PROXY);

app.use((req, res, next) => {
  res.setHeader('Content-Security-Policy',
    "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; " +
    "frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});
app.use(express.json({ limit: '64kb' }));

// ── Pages, images and the shared survey file (on Vercel, its CDN serves public/) ──
app.use(express.static(path.join(__dirname, '..', 'public'), {
  maxAge: '5m',
  extensions: ['html'],
  setHeaders: (res, file) => {
    if (/\.exe$/i.test(file)) res.setHeader('Content-Disposition', 'attachment');
  }
}));

// ── Public API ──
app.get('/api/health', asyncRoute(async (req, res) => {
  await db.pool.query('SELECT 1');
  res.json({ ok: true });
}));

app.post('/api/responses', rateLimit({ windowMs: 10 * 60e3, max: 30 }), asyncRoute(async (req, res) => {
  const body = req.body || {};
  // Bots fill the hidden "website" box; pretend it worked and store nothing.
  if (body.website) return res.status(201).json({ ok: true });
  const result = validateSubmission(body.answers);
  if (!result.ok) return res.status(400).json({ error: 'Some required questions are not answered.', fields: result.errors });
  await db.insertResponse(SURVEY.id, result.answers);
  res.status(201).json({ ok: true });
}));

app.get('/api/results', rateLimit({ windowMs: 60e3, max: 60 }), asyncRoute(async (req, res) => {
  if (!PUBLIC_RESULTS) return res.json({ enabled: false });
  const rows = await db.listResponses(SURVEY.id);
  if (rows.length < PUBLIC_RESULTS_MIN) return res.json({ enabled: true, ready: false, needed: PUBLIC_RESULTS_MIN });
  res.json({ enabled: true, ready: true, ...publicSummary(rows) });
}));

// ── Admin API ──
app.post('/api/admin/login', rateLimit({ windowMs: 15 * 60e3, max: 10 }), (req, res) => {
  const problems = configProblems();
  // Names only, never values, so the owner can see what to add.
  if (problems.length) return res.status(503).json({ error: 'The server is missing settings: ' + problems.join(' ') });
  if (!auth.passwordMatches((req.body || {}).password)) return res.status(401).json({ error: 'Wrong password.' });
  auth.setSession(res);
  res.json({ ok: true });
});

app.post('/api/admin/logout', (req, res) => {
  auth.clearSession(res);
  res.json({ ok: true });
});

app.get('/api/admin/me', (req, res) => res.json({ admin: auth.isAdmin(req) }));

app.get('/api/admin/stats', auth.requireAdmin, asyncRoute(async (req, res) => {
  const rows = await db.listResponses(SURVEY.id, filtersFrom(req.query));
  res.json(summarise(rows, { includeText: true }));
}));

app.get('/api/admin/responses', auth.requireAdmin, asyncRoute(async (req, res) => {
  const rows = await db.listResponses(SURVEY.id, filtersFrom(req.query));
  res.json({ responses: rows.reverse() });
}));

app.delete('/api/admin/responses/:id', auth.requireAdmin, asyncRoute(async (req, res) => {
  if (!/^\d{1,18}$/.test(req.params.id)) return res.status(400).json({ error: 'Bad response ID.' });
  const gone = await db.deleteResponse(SURVEY.id, req.params.id);
  res.status(gone ? 200 : 404).json({ ok: gone });
}));

app.get('/api/admin/export.csv', auth.requireAdmin, asyncRoute(async (req, res) => {
  const rows = await db.listResponses(SURVEY.id, filtersFrom(req.query));
  const stamp = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="fightclub-survey-${stamp}.csv"`);
  res.send(toCsv(rows));
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// ── Start (on your computer; Vercel imports the app instead) ──
async function start() {
  const problems = configProblems();
  if (problems.length) {
    console.error('\nPlease fix your .env file:\n  - ' + problems.join('\n  - ') + '\n');
    process.exit(1);
  }
  try {
    await dbReady();
  } catch (err) {
    console.error('\nCould not connect to Postgres or create the table:\n  ' + err.message +
      '\nCheck DB_HOST, DB_PORT, DB_NAME, DB_USER and DB_PASSWORD in your .env file.\n');
    process.exit(1);
  }
  // Loaded only here, so Vercel doesn't bundle the downloads folder into the function.
  const { buildDownloadInfo } = require('../scripts/build-download-info');
  const download = buildDownloadInfo();
  app.listen(PORT, HOST, () => {
    const shown = HOST === '0.0.0.0' ? 'localhost' : HOST;
    console.log(`FIGHT CLUB site is running.
  Home page:        http://${shown}:${PORT}/
  Survey:           http://${shown}:${PORT}/survey
  Results:          http://${shown}:${PORT}/results
  Admin dashboard:  http://${shown}:${PORT}/admin/
  Windows download: ${download.available ? download.fileName + (download.sizeMB ? ' (' + download.sizeMB + ' MB)' : '') : 'none (put the .exe in public/downloads)'}`);
  });
}

if (require.main === module) start();
module.exports = app;