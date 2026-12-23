// Admin sign-in: one password from .env, kept in a signed, HttpOnly cookie.

const crypto = require('crypto');

const COOKIE = 'fc_admin';
const SESSION_HOURS = Number(process.env.ADMIN_SESSION_HOURS || 12);

function secret() {
  return process.env.SESSION_SECRET;
}

function sign(payload) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  // Compare digests so different lengths take the same time.
  return crypto.timingSafeEqual(
    crypto.createHash('sha256').update(x).digest(),
    crypto.createHash('sha256').update(y).digest()
  ) && x.length === y.length;
}

function passwordMatches(given) {
  const expected = process.env.ADMIN_PASSWORD || '';
  return expected.length > 0 && typeof given === 'string' && safeEqual(given, expected);
}

function makeToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_HOURS * 3600e3 })).toString('base64url');
  return payload + '.' + sign(payload);
}

function tokenValid(token) {
  if (typeof token !== 'string' || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!safeEqual(sig, sign(payload))) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return typeof exp === 'number' && exp > Date.now();
  } catch {
    return false;
  }
}

function readCookie(req, name) {
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return undefined;
}

function cookieFlags(maxAgeSeconds) {
  // Vercel always serves over HTTPS, so the cookie is marked Secure there.
  const secure = String(process.env.COOKIE_SECURE || 'false') === 'true' || process.env.VERCEL ? '; Secure' : '';
  return `; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeconds}${secure}`;
}

function setSession(res) {
  res.setHeader('Set-Cookie', COOKIE + '=' + makeToken() + cookieFlags(SESSION_HOURS * 3600));
}

function clearSession(res) {
  res.setHeader('Set-Cookie', COOKIE + '=' + cookieFlags(0));
}

function isAdmin(req) {
  return tokenValid(readCookie(req, COOKIE));
}

function requireAdmin(req, res, next) {
  if (isAdmin(req)) return next();
  res.status(401).json({ error: 'Please sign in.' });
}

module.exports = { passwordMatches, setSession, clearSession, isAdmin, requireAdmin };
