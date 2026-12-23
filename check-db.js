// Checks the database settings in .env and tries to connect.
// Run it in the fightclub-survey folder:   node check-db.js
// It never prints your password, only how many characters it has.

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env'), override: true });
const { Client } = require('pg');

const e = process.env;
const pw = e.DB_PASSWORD || '';
console.log(`\nConnecting to ${e.DB_NAME} on ${e.DB_HOST || 'localhost'}:${e.DB_PORT || 5432} as ${e.DB_USER}` +
  ` (password: ${pw.length} characters${pw !== pw.trim() ? ', with a space at the start or end!' : ''})`);

const client = new Client({
  host: e.DB_HOST || 'localhost',
  port: Number(e.DB_PORT || 5432),
  database: e.DB_NAME,
  user: e.DB_USER,
  password: e.DB_PASSWORD
});

client.connect()
  .then(() => client.end())
  .then(() => console.log('CONNECTED. Now run: npm start\n'))
  .catch((err) => { console.log('FAILED: ' + err.message + '\n'); process.exit(1); });
