// Postgres connection.
// On your computer: the five DB_ settings in .env (DB_HOST, DB_PORT, DB_NAME,
// DB_USER, DB_PASSWORD).
// On Vercel: the same five DB_ settings for your hosted database, or the
// DATABASE_URL that Vercel adds if you connect a database through its
// Storage tab. The DB_ settings win when DB_NAME is filled in.

const { Pool } = require('pg');

function connectionUrl() {
  const url = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim();
  // A DBeaver/Java "jdbc:" address cannot be used by Node.js.
  return /^postgres(ql)?:\/\//i.test(url) ? url : '';
}

// SSL: DB_SSL=true or false decides. Without it, SSL is used for a database
// on another machine when the site runs on Vercel (hosted databases need it),
// and not for Postgres on your own computer.
function useSsl(host) {
  const v = String(process.env.DB_SSL || '').trim().toLowerCase();
  if (v === 'true') return true;
  if (v === 'false') return false;
  const local = /^(localhost|127\.0\.0\.1|::1)$/i.test(host);
  return Boolean(process.env.VERCEL) && !local;
}

function poolConfig() {
  if (process.env.DB_NAME || !connectionUrl()) {
    const host = process.env.DB_HOST || 'localhost';
    return {
      host,
      port: Number(process.env.DB_PORT || 5432),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      ssl: useSsl(host) ? { rejectUnauthorized: true } : undefined
    };
  }
  const url = connectionUrl();
  const local = /@(localhost|127\.0\.0\.1)(:|\/)/i.test(url);
  // Hosted databases (Neon and others) need SSL.
  return { connectionString: url, ssl: local ? undefined : { rejectUnauthorized: true } };
}

const pool = new Pool({ ...poolConfig(), max: process.env.VERCEL ? 3 : 10 });

function settingsProblem() {
  if (process.env.DB_NAME) {
    const missing = ['DB_USER', 'DB_PASSWORD'].filter((k) => !process.env[k]);
    return missing.length ? missing.join(' and ') + ' empty' : '';
  }
  return connectionUrl() ? '' : 'Set DB_NAME, DB_USER and DB_PASSWORD (or DATABASE_URL on Vercel).';
}

// The same table as db/schema.sql, kept here so Vercel bundles it with the code.
const SCHEMA = `
CREATE TABLE IF NOT EXISTS survey_responses (
  id          BIGSERIAL PRIMARY KEY,
  survey_id   TEXT        NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  answers     JSONB       NOT NULL
);
CREATE INDEX IF NOT EXISTS survey_responses_created_at_idx ON survey_responses (created_at);
CREATE INDEX IF NOT EXISTS survey_responses_survey_id_idx  ON survey_responses (survey_id);
`;

async function migrate() {
  await pool.query(SCHEMA);
}

async function insertResponse(surveyId, answers) {
  const { rows } = await pool.query(
    'INSERT INTO survey_responses (survey_id, answers) VALUES ($1, $2) RETURNING id',
    [surveyId, answers]
  );
  return rows[0].id;
}

// Filters: version (exact answer to "Which version did you play?"),
// language, from / to (dates, YYYY-MM-DD, inclusive).
async function listResponses(surveyId, filters = {}) {
  const where = ['survey_id = $1'];
  const args = [surveyId];
  if (filters.version) { args.push(filters.version); where.push(`answers->>'version' = $${args.length}`); }
  if (filters.language) { args.push(filters.language); where.push(`answers->>'language' = $${args.length}`); }
  if (filters.from) { args.push(filters.from); where.push(`created_at >= $${args.length}::date`); }
  if (filters.to) { args.push(filters.to); where.push(`created_at < ($${args.length}::date + 1)`); }
  const { rows } = await pool.query(
    `SELECT id::text AS id, created_at, answers FROM survey_responses
     WHERE ${where.join(' AND ')} ORDER BY created_at ASC, id ASC`,
    args
  );
  return rows;
}

async function deleteResponse(surveyId, id) {
  const { rowCount } = await pool.query(
    'DELETE FROM survey_responses WHERE survey_id = $1 AND id = $2',
    [surveyId, id]
  );
  return rowCount > 0;
}

module.exports = { pool, migrate, insertResponse, listResponses, deleteResponse, settingsProblem };
