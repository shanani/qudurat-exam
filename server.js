#!/usr/bin/env node
// Zero-dependency server: static files + JSON API (accounts, history, admin).
// Run: node server.js   (env: PORT, ADMIN_USER, ADMIN_PASS, DATA_DIR)
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');

const PORT = +process.env.PORT || 3000;
const ROOT = __dirname;
const DB_DIR = process.env.DATA_DIR || path.join(ROOT, 'storage');
const DB_FILE = path.join(DB_DIR, 'db.json');
fs.mkdirSync(DB_DIR, { recursive: true });

// ---------- tiny JSON database ----------
let db = { secret: crypto.randomBytes(32).toString('hex'), settings: { allowRegistration: true }, users: [], attempts: [] };
if (fs.existsSync(DB_FILE)) db = Object.assign(db, JSON.parse(fs.readFileSync(DB_FILE, 'utf8')));
let saveTimer = null;
const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(flush, 150); };
const flush = () => { const tmp = DB_FILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(db)); fs.renameSync(tmp, DB_FILE); };
process.on('SIGINT', () => { flush(); process.exit(0); });
process.on('SIGTERM', () => { flush(); process.exit(0); });

const uid = () => crypto.randomBytes(8).toString('hex');
const hashPw = (pw, salt = crypto.randomBytes(16).toString('hex')) => ({ salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') });
const checkPw = (pw, u) => { const h = crypto.scryptSync(pw, u.salt, 64); const b = Buffer.from(u.hash, 'hex'); return b.length === h.length && crypto.timingSafeEqual(h, b); };
const pub = (u) => ({ id: u.id, username: u.username, name: u.name, role: u.role, disabled: !!u.disabled, createdAt: u.createdAt, lastLogin: u.lastLogin || null });

if (!db.users.some((u) => u.role === 'admin')) {
  const username = process.env.ADMIN_USER || 'admin';
  const generated = !process.env.ADMIN_PASS;
  const pw = process.env.ADMIN_PASS || crypto.randomBytes(6).toString('base64url');
  db.users.push({ id: uid(), username, name: 'Administrator', role: 'admin', createdAt: Date.now(), ...hashPw(pw) });
  flush();
  console.log(`\n  Admin account created  ->  username: ${username}   password: ${pw}${generated ? '   (generated; change it from the admin page)' : ''}\n`);
}

// ---------- sessions (signed tokens) ----------
const sign = (s) => crypto.createHmac('sha256', db.secret).update(s).digest('base64url');
const makeToken = (id) => { const p = `${id}.${Date.now() + 30 * 864e5}`; return `${p}.${sign(p)}`; };
function authUser(req) {
  const raw = (req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith('qs='));
  const tok = raw ? decodeURIComponent(raw.slice(3)) : (req.headers.authorization || '').replace(/^Bearer /, '');
  const [id, exp, sig] = (tok || '').split('.');
  if (!sig || sign(`${id}.${exp}`) !== sig || +exp < Date.now()) return null;
  const u = db.users.find((x) => x.id === id);
  return u && !u.disabled ? u : null;
}
const fails = new Map();
const tooMany = (ip) => { const f = fails.get(ip); return f && f.n >= 8 && Date.now() - f.t < 15 * 60e3; };
const noteFail = (ip) => { const f = fails.get(ip); fails.set(ip, { n: f && Date.now() - f.t < 15 * 60e3 ? f.n + 1 : 1, t: Date.now() }); };

// ---------- helpers ----------
const send = (res, code, obj, headers = {}) => { const b = JSON.stringify(obj); res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers }); res.end(b); };
const body = (req) => new Promise((ok, no) => { let d = ''; req.on('data', (c) => { d += c; if (d.length > 2e6) { req.destroy(); no(new Error('too large')); } }); req.on('end', () => { try { ok(d ? JSON.parse(d) : {}); } catch { no(new Error('bad json')); } }); });
const cookie = (tok, max) => `qs=${encodeURIComponent(tok)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${max}`;
const clean = (s, n = 60) => String(s ?? '').trim().slice(0, n);
const validUser = (s) => /^[A-Za-z0-9_.\-@]{3,40}$/.test(s);
const summary = (a) => ({ id: a.id, t: a.t, mode: a.mode, lang: a.lang, score: a.score, verbal: a.verbal, quant: a.quant, correct: a.correct, total: a.total });

// ---------- API ----------
async function api(req, res, url) {
  const ip = req.socket.remoteAddress; const m = req.method; const p = url.pathname;
  const err = (c, msg) => send(res, c, { error: msg });
  if (p === '/api/config') return send(res, 200, { allowRegistration: db.settings.allowRegistration, api: true });
  if (p === '/api/login' && m === 'POST') {
    if (tooMany(ip)) return err(429, 'too_many');
    const b = await body(req); const u = db.users.find((x) => x.username.toLowerCase() === clean(b.username).toLowerCase());
    if (!u || !checkPw(String(b.password || ''), u)) { noteFail(ip); return err(401, 'bad_credentials'); }
    if (u.disabled) return err(403, 'disabled');
    u.lastLogin = Date.now(); save();
    return send(res, 200, { user: pub(u) }, { 'Set-Cookie': cookie(makeToken(u.id), 30 * 86400) });
  }
  if (p === '/api/register' && m === 'POST') {
    if (!db.settings.allowRegistration) return err(403, 'registration_closed');
    const b = await body(req); const username = clean(b.username, 40), name = clean(b.name), pw = String(b.password || '');
    if (!validUser(username)) return err(400, 'bad_username'); if (pw.length < 6) return err(400, 'weak_password'); if (!name) return err(400, 'bad_name');
    if (db.users.some((x) => x.username.toLowerCase() === username.toLowerCase())) return err(409, 'exists');
    const u = { id: uid(), username, name, role: 'student', createdAt: Date.now(), lastLogin: Date.now(), ...hashPw(pw) }; db.users.push(u); save();
    return send(res, 201, { user: pub(u) }, { 'Set-Cookie': cookie(makeToken(u.id), 30 * 86400) });
  }
  if (p === '/api/logout' && m === 'POST') return send(res, 200, { ok: true }, { 'Set-Cookie': cookie('', 0) });

  const me = authUser(req); if (!me) return err(401, 'unauthorized');
  if (p === '/api/me' && m === 'GET') return send(res, 200, { user: pub(me) });
  if (p === '/api/me/password' && m === 'POST') {
    const b = await body(req); if (!checkPw(String(b.current || ''), me)) return err(403, 'bad_credentials'); if (String(b.next || '').length < 6) return err(400, 'weak_password');
    Object.assign(me, hashPw(String(b.next))); save(); return send(res, 200, { ok: true });
  }
  if (p === '/api/attempts' && m === 'GET') return send(res, 200, { attempts: db.attempts.filter((a) => a.uid === me.id).sort((a, b) => b.t - a.t) });
  if (p === '/api/attempts' && m === 'POST') {
    const b = await body(req);
    if (!Array.isArray(b.secs) || !b.ans || typeof b.ans !== 'object' || !['ar', 'en'].includes(b.lang)) return err(400, 'bad_attempt');
    const ids = (x) => (Array.isArray(x) ? x : []).slice(0, 500).map((i) => clean(i, 12));
    const a = { id: uid(), uid: me.id, t: Date.now(), mode: clean(b.mode, 20), lang: b.lang, secs: b.secs.slice(0, 12).map((s) => ({ type: clean(s.type, 10), ids: ids(s.ids), time: +s.time || 0, used: +s.used || 0 })), ans: Object.fromEntries(Object.entries(b.ans).slice(0, 500).map(([k, v]) => [clean(k, 12), +v])), flags: ids(b.flags), score: +b.score || 0, verbal: b.verbal == null ? null : +b.verbal, quant: b.quant == null ? null : +b.quant, correct: +b.correct || 0, total: +b.total || 0, wrong: ids(b.wrong), right: ids(b.right) };
    db.attempts.push(a); save(); return send(res, 201, { attempt: a });
  }
  if (p === '/api/attempts' && m === 'DELETE') { db.attempts = db.attempts.filter((a) => a.uid !== me.id); save(); return send(res, 200, { ok: true }); }

  // ----- admin -----
  if (p.startsWith('/api/admin')) {
    if (me.role !== 'admin') return err(403, 'forbidden');
    if (p === '/api/admin/overview' && m === 'GET') {
      const users = db.users.map((u) => { const at = db.attempts.filter((a) => a.uid === u.id); return { ...pub(u), attempts: at.length, avg: at.length ? Math.round(at.reduce((s, a) => s + a.score, 0) / at.length) : null, best: at.length ? Math.max(...at.map((a) => a.score)) : null, last: at.length ? Math.max(...at.map((a) => a.t)) : null }; });
      const all = db.attempts; return send(res, 200, { settings: db.settings, users, totals: { users: users.length, attempts: all.length, avg: all.length ? Math.round(all.reduce((s, a) => s + a.score, 0) / all.length) : null } });
    }
    if (p === '/api/admin/settings' && m === 'POST') { const b = await body(req); db.settings.allowRegistration = !!b.allowRegistration; save(); return send(res, 200, { settings: db.settings }); }
    if (p === '/api/admin/users' && m === 'POST') {
      const b = await body(req); const username = clean(b.username, 40), name = clean(b.name), pw = String(b.password || '');
      if (!validUser(username)) return err(400, 'bad_username'); if (pw.length < 6) return err(400, 'weak_password'); if (!name) return err(400, 'bad_name');
      if (db.users.some((x) => x.username.toLowerCase() === username.toLowerCase())) return err(409, 'exists');
      const u = { id: uid(), username, name, role: b.role === 'admin' ? 'admin' : 'student', createdAt: Date.now(), ...hashPw(pw) }; db.users.push(u); save(); return send(res, 201, { user: pub(u) });
    }
    const um = p.match(/^\/api\/admin\/users\/([a-f0-9]+)(\/attempts)?$/);
    if (um) {
      const u = db.users.find((x) => x.id === um[1]); if (!u) return err(404, 'not_found');
      if (um[2] && m === 'GET') return send(res, 200, { user: pub(u), attempts: db.attempts.filter((a) => a.uid === u.id).sort((a, b) => b.t - a.t).map(summary) });
      if (m === 'PATCH') {
        const b = await body(req); const lastAdmin = u.role === 'admin' && db.users.filter((x) => x.role === 'admin' && !x.disabled).length <= 1;
        if (b.name != null) u.name = clean(b.name) || u.name;
        if (b.role && ['admin', 'student'].includes(b.role)) { if (b.role !== 'admin' && lastAdmin) return err(400, 'last_admin'); u.role = b.role; }
        if (b.disabled != null) { if (b.disabled && (lastAdmin || u.id === me.id)) return err(400, 'last_admin'); u.disabled = !!b.disabled; }
        if (b.password) { if (String(b.password).length < 6) return err(400, 'weak_password'); Object.assign(u, hashPw(String(b.password))); }
        save(); return send(res, 200, { user: pub(u) });
      }
      if (m === 'DELETE') {
        if (u.id === me.id || (u.role === 'admin' && db.users.filter((x) => x.role === 'admin').length <= 1)) return err(400, 'last_admin');
        db.users = db.users.filter((x) => x.id !== u.id); db.attempts = db.attempts.filter((a) => a.uid !== u.id); save(); return send(res, 200, { ok: true });
      }
    }
  }
  return err(404, 'not_found');
}

// ---------- static ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon' };
const PUBLIC = /^\/(index\.html|admin\.html|sw\.js|manifest\.webmanifest|(css|js|data|icons)\/[\w.\-]+)$/;
const gz = new Map();
function serve(req, res, url) {
  let p = decodeURIComponent(url.pathname); if (p === '/') p = '/index.html'; if (p === '/admin') p = '/admin.html';
  if (!PUBLIC.test(p)) { res.writeHead(404); return res.end('Not found'); }
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end('Not found'); }
  const ext = path.extname(f); const big = p.startsWith('/data/');
  const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': big ? 'public, max-age=86400' : 'no-cache', 'X-Content-Type-Options': 'nosniff' };
  if (big && /gzip/.test(req.headers['accept-encoding'] || '')) { // question banks are large: serve a cached gzip copy
    const st = fs.statSync(f); const c = gz.get(f);
    if (!c || c.m !== st.mtimeMs) gz.set(f, { m: st.mtimeMs, b: zlib.gzipSync(fs.readFileSync(f), { level: 9 }) });
    res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', 'Vary': 'Accept-Encoding' }); return res.end(gz.get(f).b);
  }
  res.writeHead(200, headers);
  fs.createReadStream(f).pipe(res);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try { if (url.pathname.startsWith('/api/')) await api(req, res, url); else serve(req, res, url); }
  catch (e) { if (!res.headersSent) send(res, 400, { error: e.message }); }
}).listen(PORT, () => console.log(`Qudurat Exam running on http://localhost:${PORT}`));
