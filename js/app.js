(() => {
'use strict';
// ====================================================================
//  Config
// ====================================================================
const CATS = { verbal: ['analogy', 'completion', 'error', 'rc', 'odd', 'vocab'], quant: ['comparison', 'arithmetic', 'algebra', 'geometry', 'stats'] };
const MIX = { verbal: { completion: 6, analogy: 7, vocab: 3, error: 4, rc: 6, odd: 4 }, quant: { comparison: 8, arithmetic: 8, algebra: 5, geometry: 5, stats: 4 } };
const SEC_TIME = 25 * 60; // seconds per full-simulation section
const CMP_KEYS = ['cmpA', 'cmpB', 'cmpEq', 'cmpUnk'];
const LET = { ar: ['أ', 'ب', 'ج', 'د'], en: ['A', 'B', 'C', 'D'] };
const typeOf = (c) => (CATS.quant.includes(c) ? 'quant' : 'verbal');

// ====================================================================
//  Utilities
// ====================================================================
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = (a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const store = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, del: (k) => { try { localStorage.removeItem(k); } catch {} } };
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
let lang = ls.get('qd.lang') || ((navigator.language || '').startsWith('ar') ? 'ar' : 'en');
const tl = (lg, k, v) => { let s = (I18N[lg] && I18N[lg][k]) ?? I18N.en[k] ?? k; if (v) for (const [a, b] of Object.entries(v)) s = s.replaceAll(`{${a}}`, b); return s; };
const t = (k, v) => tl(lang, k, v);
const L = (x, lg = lang) => (x && typeof x === 'object' ? x[lg] : x);
const num = (n) => (lang === 'ar' ? String(n) : String(n));
const fmtTime = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ':' : '') + String(m).padStart(h ? 2 : 1, '0') + ':' + String(x).padStart(2, '0'); };
const fmtDur = (s) => { const m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : m ? `${m}m ${s % 60}s` : `${s}s`; };
const fmtDate = (ts) => new Date(ts).toLocaleString(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
const toast = (m) => { const el = $('#toast'); el.textContent = m; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2600); };
const logoSvg = '<svg viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#0b6b46"/><circle cx="256" cy="256" r="150" fill="none" stroke="#e9d28a" stroke-width="22"/><path d="M190 262l48 48 88-104" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function modal(html, { actions } = {}) {
  return new Promise((res) => {
    const root = $('#modal-root'); root.innerHTML = `<div class="ov"><div class="dlg" role="dialog">${html}<div class="acts">${actions.map((a, i) => `<button class="btn ${a.cls || ''}" data-i="${i}">${esc(a.label)}</button>`).join('')}</div></div></div>`;
    const done = (v) => { root.innerHTML = ''; res(v); };
    $$('.acts button', root).forEach((b) => (b.onclick = () => done(actions[+b.dataset.i].value)));
    root.querySelector('.ov').onclick = (e) => { if (e.target.classList.contains('ov')) done(null); };
    const f = $('input', root); if (f) f.focus();
  });
}
const confirmDlg = (title, body, ok = t('ok'), cls = '') => modal(`<h3>${esc(title)}</h3><div class="muted">${body}</div>`, { actions: [{ label: t('cancel'), value: false, cls: 'ghost' }, { label: ok, value: true, cls }] });

// ====================================================================
//  Data layer: server API with local fallback (static hosting / offline)
// ====================================================================
const Data = {
  api: false, user: null, attempts: [], allowReg: true,
  async req(path, opt = {}) {
    const r = await fetch('/api' + path, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, ...opt, body: opt.body ? JSON.stringify(opt.body) : undefined });
    const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(j.error || 'error'); e.code = j.error; e.status = r.status; throw e; } return j;
  },
  async init() {
    try { const c = await this.req('/config'); if (c.api !== true) throw 0; this.api = true; this.allowReg = c.allowRegistration; } catch { this.api = false; }
    if (this.api) { try { this.user = (await this.req('/me')).user; } catch { this.user = null; } }
    else this.user = { id: 'local', name: t('guest'), role: 'student', local: true };
    if (this.user) await this.loadAttempts();
  },
  async loadAttempts() {
    this.attempts = this.api ? (await this.req('/attempts')).attempts : store.get('qd.local.attempts', []);
    this.attempts.sort((a, b) => b.t - a.t);
    const pend = store.get('qd.pending', []);
    if (this.api && pend.length) { const left = []; for (const p of pend) { try { await this.req('/attempts', { method: 'POST', body: p }); } catch { left.push(p); } } store.set('qd.pending', left); if (left.length !== pend.length) this.attempts = (await this.req('/attempts')).attempts; }
  },
  async save(rec) {
    if (this.api) { try { const a = (await this.req('/attempts', { method: 'POST', body: rec })).attempt; this.attempts.unshift(a); return a; } catch (e) { const p = store.get('qd.pending', []); p.push(rec); store.set('qd.pending', p); toast(t('saveFail')); const a = { ...rec, id: 'tmp' + Date.now(), t: Date.now() }; this.attempts.unshift(a); return a; } }
    const a = { ...rec, id: 'l' + Date.now(), t: Date.now() }; this.attempts.unshift(a); store.set('qd.local.attempts', this.attempts.slice(0, 200)); return a;
  },
  async clear() { if (this.api) await this.req('/attempts', { method: 'DELETE' }); else store.del('qd.local.attempts'); this.attempts = []; },
};

// ====================================================================
//  Question bank
// ====================================================================
const Bank = {
  byId: new Map(), cat: {}, loaded: {},
  js(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src + '?v=1'; s.onload = ok; s.onerror = () => no(new Error('load ' + src)); document.head.appendChild(s); }); },
  async ensure(lg) {
    const need = ['quant', 'verbal_' + lg].filter((k) => !this.loaded[k]);
    await Promise.all(need.map(async (k) => { await this.js('data/' + k.replace('_', '-') + '.js'); this.loaded[k] = true; BANK[k].forEach((q) => { q.lg = k === 'quant' ? null : lg; this.byId.set(q.i, q); (this.cat[(q.lg || 'x') + q.c] ||= []).push(q); }); }));
  },
  async all() { await Promise.all([this.ensure('ar'), this.ensure('en')]); },
  list(c, lg) { return this.cat[(typeOf(c) === 'quant' ? 'x' : lg) + c] || []; },
  passage(q) { return (BANK['passages_' + q.lg] || {})[q.p]; },
  count(lg) { return Object.entries(this.cat).filter(([k]) => k[0] === 'x' || k.startsWith(lg)).reduce((s, [, v]) => s + v.length, 0); },
};
const seenMap = () => { const m = new Map(); Data.attempts.forEach((a) => a.secs.forEach((s) => s.ids.forEach((id) => m.set(id, (m.get(id) || 0) + 1)))); return m; };
function sampleCat(c, n, lg, seen, diff) {
  let pool = Bank.list(c, lg); if (!pool.length || n <= 0) return [];
  if (diff) { const f = pool.filter((q) => q.d === diff); if (f.length >= n) pool = f; }
  if (c === 'rc') {
    const groups = {}; pool.forEach((q) => (groups[q.p] ||= []).push(q));
    const gs = shuffle(Object.values(groups)).sort((a, b) => Math.min(...a.map((q) => seen.get(q.i) || 0)) - Math.min(...b.map((q) => seen.get(q.i) || 0)));
    const out = []; for (const g of gs) { if (out.length >= n) break; out.push(...g); } return out.slice(0, n);
  }
  return shuffle(pool).sort((a, b) => (seen.get(a.i) || 0) - (seen.get(b.i) || 0)).slice(0, n);
}
function composeSection(type, lg, seen, scale = 1, diff = 0) {
  let qs = []; for (const [c, n] of Object.entries(MIX[type])) qs.push(...sampleCat(c, Math.max(1, Math.round(n * scale)), lg, seen, diff));
  if (type === 'quant') qs = shuffle(qs);
  return qs.map((q) => q.i);
}

// ====================================================================
//  State
// ====================================================================
let view = 'home'; let E = null; let tick = null;
const setLang = (lg) => { lang = lg; ls.set('qd.lang', lg); document.documentElement.lang = lg; document.documentElement.dir = lg === 'ar' ? 'rtl' : 'ltr'; };
const setTheme = (th) => { ls.set('qd.theme', th); document.documentElement.dataset.theme = th; };
const isDark = () => document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);

// ====================================================================
//  Shell
// ====================================================================
function topbar(active) {
  const u = Data.user;
  return `<header class="top"><div class="wrap">
    <button class="brand" data-go="home">${logoSvg}<span>${t('appName')}</span></button>
    <nav class="nav">${[['home', 'navHome'], ['setup', 'navPractice'], ['records', 'navRecords'], ['mistakes', 'navMistakes']].map(([v, k]) => `<button data-go="${v}" class="${active === v ? 'on' : ''}">${t(k)}</button>`).join('')}</nav>
    <div class="sp"></div>
    <button class="ib" id="b-lang" title="Language">${lang === 'ar' ? 'EN' : 'عربي'}</button>
    <button class="ib" id="b-theme" title="Theme">${isDark() ? '☀️' : '🌙'}</button>
    ${u ? `<div class="user"><button class="ib" id="b-user">👤 <span class="hide-m">${esc(u.name)}</span></button><div class="menu hide" id="umenu"><div class="who">${esc(u.name)}${u.username ? ` · @${esc(u.username)}` : ''}</div>
      ${u.role === 'admin' ? `<a href="/admin">⚙️ ${t('adminPanel')}</a>` : ''}${Data.api ? `<button id="m-pw">🔑 ${t('changePw')}</button><button id="m-out">↩️ ${t('logout')}</button>` : ''}</div></div>` : ''}
  </div></header>`;
}
function bottomNav(active) {
  document.body.classList.add('has-bnav');
  return `<nav class="bnav">${[['home', '🏠', 'navHome'], ['setup', '✏️', 'navPractice'], ['records', '📊', 'navRecords'], ['mistakes', '❗', 'navMistakes']].map(([v, e, k]) => `<button data-go="${v}" class="${active === v ? 'on' : ''}"><span class="e">${e}</span>${t(k)}</button>`).join('')}</nav>`;
}
function page(active, inner) {
  $('#app').innerHTML = `${topbar(active)}<div class="page wrap">${inner}</div>${bottomNav(active)}`;
  bindShell();
}
function bindShell() {
  $$('[data-go]').forEach((b) => (b.onclick = () => go(b.dataset.go)));
  const bl = $('#b-lang'); if (bl) bl.onclick = () => { setLang(lang === 'ar' ? 'en' : 'ar'); Data.user?.local && (Data.user.name = t('guest')); render(); };
  const bt = $('#b-theme'); if (bt) bt.onclick = () => { setTheme(isDark() ? 'light' : 'dark'); render(); };
  const bu = $('#b-user'); if (bu) bu.onclick = (e) => { e.stopPropagation(); $('#umenu').classList.toggle('hide'); };
  document.onclick = () => $('#umenu')?.classList.add('hide');
  const mo = $('#m-out'); if (mo) mo.onclick = async () => { await Data.req('/logout', { method: 'POST' }); Data.user = null; Data.attempts = []; go('home'); };
  const mp = $('#m-pw'); if (mp) mp.onclick = changePw;
}
async function changePw() {
  const root = $('#modal-root');
  root.innerHTML = `<div class="ov"><div class="dlg"><h3>${t('changePw')}</h3><div class="field"><label>${t('curPw')}</label><input class="inp" id="pw1" type="password"></div><div class="field"><label>${t('newPw')}</label><input class="inp" id="pw2" type="password"></div><div class="err hide" id="pwe"></div><div class="acts"><button class="btn ghost" id="pwc">${t('cancel')}</button><button class="btn" id="pws">${t('save')}</button></div></div></div>`;
  $('#pwc').onclick = () => (root.innerHTML = '');
  $('#pws').onclick = async () => { try { await Data.req('/me/password', { method: 'POST', body: { current: $('#pw1').value, next: $('#pw2').value } }); root.innerHTML = ''; toast(t('saved')); } catch (e) { const el = $('#pwe'); el.textContent = t('e_' + e.code); el.classList.remove('hide'); } };
}
function go(v, arg) { if (E && !['exam'].includes(v) && view === 'exam') { E = null; clearInterval(tick); } view = v; window.scrollTo(0, 0); render(arg); }

// ====================================================================
//  Auth screen
// ====================================================================
function authView(mode = 'login', error = '') {
  document.body.classList.remove('has-bnav');
  $('#app').innerHTML = `<div class="auth"><div class="center" style="margin-bottom:18px"><div class="brand" style="justify-content:center;font-size:1.5rem">${logoSvg}<span>${t('appName')}</span></div><p class="muted">${t('tagline')}</p></div>
  <div class="card"><div class="tabs"><button data-m="login" class="${mode === 'login' ? 'on' : ''}">${t('login')}</button>${Data.allowReg ? `<button data-m="register" class="${mode === 'register' ? 'on' : ''}">${t('register')}</button>` : ''}</div>
  ${error ? `<div class="err">${esc(error)}</div>` : ''}
  <form id="af">${mode === 'register' ? `<div class="field"><label>${t('fullName')}</label><input class="inp" name="name" required autocomplete="name"></div>` : ''}
  <div class="field"><label>${t('username')}</label><input class="inp" name="username" required autocomplete="username" dir="ltr" autocapitalize="none"></div>
  <div class="field"><label>${t('password')}</label><input class="inp" name="password" type="password" required autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}" dir="ltr"></div>
  <button class="btn" style="width:100%">${mode === 'login' ? t('login') : t('register')}</button></form>
  <div class="center mt"><button class="ib" id="b-lang">${lang === 'ar' ? 'English' : 'العربية'}</button></div></div></div>`;
  $$('.tabs button').forEach((b) => (b.onclick = () => authView(b.dataset.m)));
  $('#b-lang').onclick = () => { setLang(lang === 'ar' ? 'en' : 'ar'); authView(mode); };
  $('#af').onsubmit = async (e) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
    try { Data.user = (await Data.req('/' + mode, { method: 'POST', body: f })).user; await Data.loadAttempts(); render(); }
    catch (er) { authView(mode, t('e_' + er.code)); }
  };
}

// ====================================================================
//  Home
// ====================================================================
function stats() {
  const a = Data.attempts; const full = a.filter((x) => x.mode === 'full');
  return { n: a.length, avg: a.length ? Math.round(a.reduce((s, x) => s + x.score, 0) / a.length) : null, best: a.length ? Math.max(...a.map((x) => x.score)) : null, qs: a.reduce((s, x) => s + x.total, 0), full: full.length };
}
function homeView() {
  const s = stats(); const saved = store.get('qd.exam' + (Data.user?.id || ''), null);
  const mode = (id, ico, name, desc) => `<button class="mode" data-start="${id}"><div class="ico">${ico}</div><b>${t(name)}</b><span>${t(desc)}</span></button>`;
  page('home', `
  <section class="hero"><h1>${t('heroTitle', { name: esc(Data.user?.name || '') })}</h1><p>${t('heroText')}</p>
    <div class="row"><button class="btn gold" data-start="full">▶ ${t('startFull')}</button><button class="btn light" data-start="quick">⚡ ${t('quick')}</button>${saved ? `<button class="btn light" id="resume">⏯ ${t('resume')}</button>` : ''}</div></section>
  <div class="grid g4">
    <div class="card stat"><b>${s.n}</b><span>${t('examsTaken')}</span></div>
    <div class="card stat"><b>${s.avg ?? '–'}${s.avg != null ? '%' : ''}</b><span>${t('avgScore')}</span></div>
    <div class="card stat"><b>${s.best ?? '–'}${s.best != null ? '%' : ''}</b><span>${t('bestScore')}</span></div>
    <div class="card stat"><b>${s.qs}</b><span>${t('qAnswered')}</span></div></div>
  <div class="sec"><h2>${t('chooseMode')}</h2></div>
  <div class="grid g3">
    ${mode('full', '🎯', 'mFull', 'mFullD')}${mode('verbal', '📖', 'mVerbal', 'mVerbalD')}${mode('quant', '🧮', 'mQuant', 'mQuantD')}
    ${mode('setup', '🎛️', 'mCustom', 'mCustomD')}${mode('mistakes', '❗', 'mMistakes', 'mMistakesD')}${mode('records', '📊', 'mRecords', 'mRecordsD')}</div>
  <div class="sec"><h2>${t('recent')}</h2>${s.n ? `<button class="btn ghost sm" data-go="records">${t('viewAll')}</button>` : ''}</div>
  ${s.n ? attemptsTable(Data.attempts.slice(0, 5)) : `<div class="card empty">${t('noExams')}</div>`}
  ${Data.user?.local ? `<p class="muted small center mt">${t('localNote')}</p>` : ''}`);
  $$('[data-start]').forEach((b) => (b.onclick = () => startMode(b.dataset.start)));
  const r = $('#resume'); if (r) r.onclick = resumeExam;
  bindAttemptRows();
}
function startMode(m) {
  if (m === 'setup' || m === 'mistakes' || m === 'records') return go(m);
  newExam(m);
}

// ====================================================================
//  Practice setup
// ====================================================================
const setup = { cats: new Set([...CATS.verbal, ...CATS.quant]), n: 20, timed: true, instant: false, diff: 0 };
function setupView() {
  const chip = (c) => `<button class="chip ${setup.cats.has(c) ? 'on' : ''}" data-c="${c}">${t('c_' + c)}</button>`;
  page('setup', `<div class="sec"><h2>${t('mCustom')}</h2></div><div class="card">
    <div class="field"><label>${t('verbal')}</label><div class="chips">${CATS.verbal.map(chip).join('')}</div></div>
    <div class="field"><label>${t('quant')}</label><div class="chips">${CATS.quant.map(chip).join('')}</div></div>
    <div class="field"><label>${t('numQ')}</label><div class="chips">${[10, 20, 30, 50].map((n) => `<button class="chip ${setup.n === n ? 'on' : ''}" data-n="${n}">${n}</button>`).join('')}</div></div>
    <div class="field"><label>${t('difficulty')}</label><div class="chips">${[[0, 'any'], [1, 'easy'], [2, 'medium'], [3, 'hard']].map(([d, k]) => `<button class="chip ${setup.diff === d ? 'on' : ''}" data-d="${d}">${t(k)}</button>`).join('')}</div></div>
    <div class="field"><label>${t('options')}</label><div class="chips"><button class="chip ${setup.timed ? 'on' : ''}" data-o="timed">⏱ ${t('timed')}</button><button class="chip ${setup.instant ? 'on' : ''}" data-o="instant">💡 ${t('instant')}</button></div></div>
    <button class="btn" id="go">${t('start')}</button></div>`);
  $$('[data-c]').forEach((b) => (b.onclick = () => { const c = b.dataset.c; setup.cats.has(c) ? setup.cats.delete(c) : setup.cats.add(c); setupView(); }));
  $$('[data-n]').forEach((b) => (b.onclick = () => { setup.n = +b.dataset.n; setupView(); }));
  $$('[data-d]').forEach((b) => (b.onclick = () => { setup.diff = +b.dataset.d; setupView(); }));
  $$('[data-o]').forEach((b) => (b.onclick = () => { setup[b.dataset.o] = !setup[b.dataset.o]; setupView(); }));
  $('#go').onclick = () => { if (!setup.cats.size) return toast(t('pickCat')); newExam('custom'); };
}

// ====================================================================
//  Build / run an exam
// ====================================================================
async function newExam(mode, opt = {}) {
  $('#app').innerHTML = '<div class="boot"><div class="spinner"></div></div>';
  await Bank.ensure(lang); const seen = seenMap(); let secs = [], instant = false;
  if (mode === 'full') secs = ['verbal', 'quant', 'verbal', 'quant'].map((type) => ({ type, ids: composeSection(type, lang, seen), time: SEC_TIME }));
  else if (mode === 'verbal' || mode === 'quant') secs = [{ type: mode, ids: composeSection(mode, lang, seen), time: SEC_TIME }];
  else if (mode === 'quick') { instant = true; const v = composeSection('verbal', lang, seen, 0.17), q = composeSection('quant', lang, seen, 0.17); secs = [{ type: 'mixed', ids: shuffle([...v.slice(0, 5), ...q.slice(0, 5)]), time: 0 }]; }
  else if (mode === 'custom') {
    const cats = [...setup.cats]; const per = Math.max(1, Math.floor(setup.n / cats.length)); let ids = [];
    cats.forEach((c, i) => ids.push(...sampleCat(c, i === cats.length - 1 ? setup.n - per * (cats.length - 1) : per, lang, seen, setup.diff).map((q) => q.i)));
    ids = ids.slice(0, setup.n); const tp = [...new Set(ids.map((i) => typeOf(Bank.byId.get(i).c)))];
    secs = [{ type: tp.length > 1 ? 'mixed' : tp[0], ids, time: setup.timed ? ids.length * 60 : 0 }]; instant = setup.instant;
  } else if (mode === 'mistakes') {
    const ids = opt.ids.filter((i) => Bank.byId.has(i)).slice(0, 30); secs = [{ type: 'mixed', ids: shuffle(ids), time: 0 }]; instant = true;
  }
  secs = secs.filter((s) => s.ids.length); if (!secs.length) { toast(t('noQuestions')); return go('home'); }
  secs.forEach((s) => (s.used = 0));
  E = { mode, lang, instant, secs, si: 0, qi: 0, ans: {}, flags: {}, reveal: {}, phase: 'intro', deadline: 0, secStart: 0, startedAt: Date.now() };
  view = 'exam'; renderExam();
}
function persist() { if (E) store.set('qd.exam' + (Data.user?.id || ''), E); }
async function resumeExam() {
  const s = store.get('qd.exam' + (Data.user?.id || ''), null); if (!s) return;
  setLang(s.lang); await Bank.ensure(s.lang); E = s; view = 'exam';
  if (E.phase === 'run' && E.secs[E.si].time && Date.now() > E.deadline) return endSection(true);
  renderExam();
}
const cur = () => E.secs[E.si]; const curQ = () => Bank.byId.get(cur().ids[E.qi]);
function startSection() { const s = cur(); E.phase = 'run'; E.secStart = Date.now(); E.deadline = s.time ? Date.now() + s.time * 1000 : 0; E.qi = 0; persist(); renderExam(); }
function remaining() { return E.secs[E.si].time ? Math.round((E.deadline - Date.now()) / 1000) : Math.round((Date.now() - E.secStart) / 1000); }
function startTick() { clearInterval(tick); tick = setInterval(() => { if (!E || E.phase !== 'run') return clearInterval(tick); const r = remaining(); const el = $('#timer'); if (el) { el.textContent = fmtTime(r); el.classList.toggle('low', !!cur().time && r <= 60); } if (cur().time && r <= 0) { clearInterval(tick); endSection(true); } }, 500); }

function renderExam() {
  document.body.classList.remove('has-bnav');
  if (E.phase === 'intro') return introView();
  if (E.phase === 'break') return introView(true);
  const s = cur(), q = curQ(), n = s.ids.length, lg = E.lang;
  const ans = E.ans[q.i], rev = E.instant && E.reveal[q.i];
  const last = E.qi === n - 1; const lastSec = E.si === E.secs.length - 1;
  $('#app').innerHTML = `<div class="exam">
  <div class="xbar"><div class="wrap"><div><div class="xtitle">${secName(s)}</div><div class="xsub">${E.secs.length > 1 ? t('sectionOf', { a: E.si + 1, b: E.secs.length }) + ' · ' : ''}${t('qOf', { a: E.qi + 1, b: n })}</div></div><div class="sp"></div>
    <div class="timer ${s.time && remaining() <= 60 ? 'low' : ''}" id="timer">${fmtTime(remaining())}</div>
    <button class="ib navtoggle" id="navt">☰</button><button class="ib" id="quit" title="${t('exit')}">✕</button></div></div>
  <div class="bar"><i style="width:${((E.qi + 1) / n) * 100}%"></i></div>
  <div class="xbody"><main><div class="qcard">${qHTML(q, lg, { sel: ans, reveal: rev, num: E.qi + 1, flagged: E.flags[q.i] })}</div></main>
    <aside class="navpane" id="navp"><div class="card" style="box-shadow:none"><b>${t('navigator')}</b><div class="navgrid mt">${s.ids.map((id, i) => `<button class="nb ${E.ans[id] != null ? 'ans' : ''} ${E.flags[id] ? 'fl' : ''} ${i === E.qi ? 'cur' : ''}" data-q="${i}">${i + 1}</button>`).join('')}</div>
      <div class="legend"><span><i style="background:var(--priS);border-color:var(--pri)"></i>${t('answered')}</span><span><i style="background:var(--gold)"></i>${t('flagged')}</span><span><i></i>${t('unanswered')}</span></div>
      <button class="btn mt" style="width:100%" id="finish">${lastSec ? t('submitExam') : t('finishSection')}</button></div></aside></div>
  <div class="xfoot"><div class="wrap"><button class="btn ghost" id="prev" ${E.qi === 0 ? 'disabled' : ''}>${lang === 'ar' ? '→' : '←'} <span class="hide-m">${t('prev')}</span></button>
    <button class="btn ghost flag ${E.flags[q.i] ? 'on' : ''}" id="flag">🚩 <span class="hide-m">${t('flag')}</span></button><div class="sp"></div>
    ${last ? `<button class="btn" id="finish2">${lastSec ? t('submitExam') : t('finishSection')}</button>` : `<button class="btn" id="next">${t('next')} ${lang === 'ar' ? '←' : '→'}</button>`}</div></div></div>`;
  bindExam(q); startTick();
}
const secName = (s) => (s.type === 'mixed' ? t('mixed') : t(s.type));
function bindExam(q) {
  const s = cur(), n = s.ids.length;
  $$('.opt[data-i]').forEach((b) => (b.onclick = () => pick(+b.dataset.i)));
  $$('.nb').forEach((b) => (b.onclick = () => { E.qi = +b.dataset.q; persist(); renderExam(); }));
  $('#prev').onclick = () => { if (E.qi > 0) { E.qi--; persist(); renderExam(); } };
  const nx = $('#next'); if (nx) nx.onclick = () => { E.qi++; persist(); renderExam(); window.scrollTo(0, 0); };
  $('#flag').onclick = () => { E.flags[q.i] ? delete E.flags[q.i] : (E.flags[q.i] = 1); persist(); renderExam(); };
  $('#navt').onclick = () => $('#navp').classList.toggle('open');
  [$('#finish'), $('#finish2')].forEach((b) => b && (b.onclick = () => endSection(false)));
  $('#quit').onclick = async () => { const r = await modal(`<h3>${t('exitTitle')}</h3><div class="muted">${t('exitBody')}</div>`, { actions: [{ label: t('cancel'), value: 'c', cls: 'ghost' }, { label: t('saveExit'), value: 's' }, { label: t('discard'), value: 'd', cls: 'danger' }] }); if (r === 's') { persist(); clearInterval(tick); E = null; go('home'); } else if (r === 'd') { store.del('qd.exam' + (Data.user?.id || '')); clearInterval(tick); E = null; go('home'); } };
}
function pick(i) {
  const q = curQ(); if (E.instant && E.reveal[q.i]) return;
  E.ans[q.i] = i; if (E.instant) E.reveal[q.i] = 1; persist(); renderExam();
}
document.addEventListener('keydown', (e) => {
  if (view !== 'exam' || !E || E.phase !== 'run' || $('#modal-root').children.length || e.target.matches('input')) return;
  const k = e.key.toLowerCase(); const map = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3, 'أ': 0, 'ب': 1, 'ج': 2, 'د': 3 };
  if (k in map) { pick(map[k]); return; }
  const fwd = lang === 'ar' ? 'arrowleft' : 'arrowright', back = lang === 'ar' ? 'arrowright' : 'arrowleft';
  if (k === fwd && E.qi < cur().ids.length - 1) { E.qi++; persist(); renderExam(); } else if (k === back && E.qi > 0) { E.qi--; persist(); renderExam(); } else if (k === 'f') { $('#flag').click(); }
});

function introView(isBreak) {
  const s = cur(); const nextType = secName(s);
  $('#app').innerHTML = `<div class="auth"><div class="card center"><div style="font-size:3rem">${isBreak ? '✅' : '📝'}</div>
  <h2>${isBreak ? t('sectionDone') : (E.mode === 'full' ? t('fullTitle') : t('readyTitle'))}</h2>
  <p class="muted">${t('nextSection')}: <b>${nextType}</b> · ${t('nQuestions', { n: s.ids.length })} · ${s.time ? t('minutes', { n: Math.round(s.time / 60) }) : t('noLimit')}</p>
  ${E.mode === 'full' && !isBreak ? `<ul class="muted" style="text-align:start;line-height:2"><li>${t('rule1')}</li><li>${t('rule2')}</li><li>${t('rule3')}</li></ul>` : ''}
  <button class="btn" id="st" style="width:100%">${t('startSection')}</button></div></div>`;
  $('#st').onclick = startSection;
}
async function endSection(auto) {
  const s = cur(); const unans = s.ids.filter((id) => E.ans[id] == null).length; const flg = s.ids.filter((id) => E.flags[id]).length;
  if (!auto) {
    const lastSec = E.si === E.secs.length - 1;
    const ok = await confirmDlg(lastSec ? t('submitExam') : t('finishSection'), `${unans ? `<p>⚠️ ${t('unansweredN', { n: unans })}</p>` : ''}${flg ? `<p>🚩 ${t('flaggedN', { n: flg })}</p>` : ''}<p>${lastSec || E.secs.length === 1 ? t('confirmSubmit') : t('confirmSection')}</p>`, lastSec ? t('submitExam') : t('finishSection'));
    if (!ok) return;
  } else toast(t('timeUp'));
  s.used = s.time ? Math.min(s.time, Math.round((Date.now() - E.secStart) / 1000)) : Math.round((Date.now() - E.secStart) / 1000);
  clearInterval(tick);
  if (E.si < E.secs.length - 1) { E.si++; E.qi = 0; E.phase = 'break'; persist(); return renderExam(); }
  finishExam();
}
async function finishExam() {
  const secs = E.secs.map((s) => ({ type: s.type, ids: s.ids, time: s.time, used: s.used }));
  const ids = secs.flatMap((s) => s.ids); const ok = (id) => E.ans[id] === Bank.byId.get(id).a;
  const right = ids.filter(ok), wrong = ids.filter((id) => E.ans[id] != null && !ok(id));
  const pct = (type) => { const l = ids.filter((id) => typeOf(Bank.byId.get(id).c) === type); return l.length ? Math.round((100 * l.filter(ok).length) / l.length) : null; };
  const rec = { mode: E.mode, lang: E.lang, secs, ans: E.ans, flags: Object.keys(E.flags), score: Math.round((100 * right.length) / ids.length), verbal: pct('verbal'), quant: pct('quant'), correct: right.length, total: ids.length, wrong, right };
  store.del('qd.exam' + (Data.user?.id || '')); E = null; view = 'result';
  const a = await Data.save(rec); go('result', a);
}

// ====================================================================
//  Question rendering (exam, review)
// ====================================================================
const PAL = ['#0b6b46', '#c9a24a', '#2b7bb9', '#b8503c', '#7a5cb5'];
function pieSVG(ch, lg) {
  const R = 78, cx = 90, cy = 90; let a0 = -Math.PI / 2; const tot = ch.v.reduce((x, y) => x + y, 0);
  const arcs = ch.v.map((v, i) => { const a1 = a0 + (v / tot) * 2 * Math.PI; const big = a1 - a0 > Math.PI ? 1 : 0; const d = `M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 ${big} 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z`; a0 = a1; return `<path d="${d}" fill="${PAL[i % 5]}" stroke="var(--card)" stroke-width="2"/>`; }).join('');
  const leg = ch.l.map((l, i) => `<g transform="translate(200,${34 + i * 28})"><rect width="14" height="14" rx="3" fill="${PAL[i % 5]}"/><text x="22" y="12" font-size="13">${esc(L(l, lg))} — ${ch.v[i]}%</text></g>`).join('');
  return `<svg class="chart" viewBox="0 0 400 190" role="img"><text x="200" y="16" text-anchor="middle" font-size="13" font-weight="700">${esc(L(ch.t, lg))}</text><g transform="translate(0,6)">${arcs}</g>${leg}</svg>`;
}
function lineSVG(ch, lg) {
  const W = 420, H = 230, pad = 36, max = Math.max(...ch.v) * 1.15, step = (W - pad * 2) / (ch.v.length - 1);
  const xy = ch.v.map((v, i) => [pad + i * step, H - 40 - (v / max) * (H - 80)]);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img"><text x="${W / 2}" y="18" text-anchor="middle" font-size="13" font-weight="700">${esc(L(ch.t, lg))}</text><line x1="${pad}" y1="${H - 40}" x2="${W - pad}" y2="${H - 40}" stroke="var(--line)" stroke-width="2"/><polyline fill="none" stroke="var(--pri)" stroke-width="3" points="${xy.map((p) => p.join(',')).join(' ')}"/>${xy.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="var(--pri)"/><text x="${p[0]}" y="${p[1] - 10}" text-anchor="middle" font-size="12" font-weight="700">${ch.v[i]}</text><text x="${p[0]}" y="${H - 20}" text-anchor="middle" font-size="12">${esc(L(ch.l[i], lg))}</text>`).join('')}</svg>`;
}
function tableHTML(tb, lg) { return `<div class="scroll" style="margin-bottom:14px"><table class="tbl" style="max-width:420px;margin:0 auto"><thead><tr>${tb.h.map((h) => `<th>${esc(L(h, lg))}</th>`).join('')}</tr></thead><tbody>${tb.r.map((r) => `<tr>${r.map((c) => `<td>${esc(L(c, lg))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
function chartSVG(ch, lg) {
  if (ch.k === 'pie') return pieSVG(ch, lg); if (ch.k === 'line') return lineSVG(ch, lg);
  const W = 420, H = 230, pad = 34, max = Math.max(...ch.v) * 1.15, bw = (W - pad * 2) / ch.v.length;
  const bars = ch.v.map((v, i) => { const h = (v / max) * (H - 70), x = pad + i * bw + bw * 0.18, y = H - 36 - h; return `<rect x="${x}" y="${y}" width="${bw * 0.64}" height="${h}" rx="5" fill="var(--pri)" opacity="${0.55 + 0.45 * (v / Math.max(...ch.v))}"/><text x="${x + bw * 0.32}" y="${y - 6}" text-anchor="middle" font-size="13" font-weight="700">${v}</text><text x="${x + bw * 0.32}" y="${H - 16}" text-anchor="middle" font-size="12">${esc(L(ch.l[i], lg))}</text>`; }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img"><text x="${W / 2}" y="18" text-anchor="middle" font-size="13" font-weight="700">${esc(L(ch.t, lg))}</text><line x1="${pad}" y1="${H - 36}" x2="${W - pad}" y2="${H - 36}" stroke="var(--line)" stroke-width="2"/>${bars}</svg>`;
}
function optText(o, lg) { const s = L(o, lg); return /^[\d\s./\-−]+$/.test(String(s)) ? `<bdi dir="ltr">${esc(s)}</bdi>` : esc(s); }
function qHTML(q, lg, o = {}) {
  const lets = LET[lg]; const c = q.c;
  let head = '', body = '';
  const P = (k) => `<div class="prompt">${tl(lg, k)}</div>`;
  if (q.k === 'cmp') {
    head = P('p_cmp') + `<div class="cmp"><div><small>${tl(lg, 'colA')}</small>${esc(L(q.cmp.A, lg))}</div><div><small>${tl(lg, 'colB')}</small>${esc(L(q.cmp.B, lg))}</div></div>${q.cmp.cond ? `<div class="cond">${esc(L(q.cmp.cond, lg))}</div>` : '<div style="height:10px"></div>'}`;
  } else if (q.ch) head = `<div class="qtext">${esc(L(q.q, lg))}</div>${chartSVG(q.ch, lg)}`;
  else if (q.tb) head = `<div class="qtext">${esc(L(q.q, lg))}</div>${tableHTML(q.tb, lg)}`;
  else if (c === 'analogy') head = P('p_analogy') + `<div class="pair" dir="${lg === 'ar' ? 'rtl' : 'ltr'}">${esc(q.q)}</div>`;
  else if (c === 'odd') head = P('p_odd');
  else if (c === 'vocab') head = `<div class="qtext">${esc(q.q)}</div>`;
  else if (c === 'completion') head = P('p_completion') + `<div class="qtext">${esc(q.q).replace(/_{3,}/g, '<span class="blank"></span>')}</div>`;
  else if (c === 'error') { let i = 0; head = P('p_error') + `<div class="qtext">${esc(q.q).replace(/\[\[(.+?)\]\]/g, (_, w) => `<span class="mk"><sup>${lets[i++]}</sup>${w}</span>`)}</div>`; }
  else if (c === 'rc') { const p = Bank.passage(q); head = `<div class="passage"><h4>📄 ${esc(p?.t || '')}</h4>${esc(p?.x || '')}</div><div class="qtext">${esc(q.q)}</div>`; }
  else head = `<div class="qtext">${esc(L(q.q, lg))}</div>`;
  const options = q.k === 'cmp' ? CMP_KEYS.map((k) => tl(lg, k)) : q.o.map((x) => L(x, lg));
  const opts = options.map((x, i) => {
    let cls = ''; if (o.review) { if (i === q.a) cls = 'good'; else if (i === o.sel) cls = 'wrong'; } else if (o.reveal) { if (i === q.a) cls = 'good'; else if (i === o.sel) cls = 'wrong'; } else if (i === o.sel) cls = 'sel';
    const dis = o.review || o.reveal ? 'disabled' : '';
    return `<button class="opt ${cls}" data-i="${i}" ${dis}><span class="l">${lets[i]}</span><span>${q.k === 'cmp' ? esc(x) : c === 'error' ? esc(x) : optText(x, lg)}</span></button>`;
  }).join('');
  const showExp = o.review || o.reveal;
  const exp = showExp && q.e ? `<div class="expl"><b>💡 ${tl(lg, 'explanation')}:</b> ${esc(L(q.e, lg))}</div>` : '';
  return `<div class="qhead"><span class="qnum">${o.num ? tl(lg, 'question') + ' ' + o.num : ''}</span><span class="tag">${tl(lg, 'c_' + c)}</span></div>${head}<div class="opts">${opts}</div>${exp}`;
}

// ====================================================================
//  Results + review
// ====================================================================
function ringSVG(p) {
  const r = 70, c = 2 * Math.PI * r; const col = p >= 80 ? 'var(--ok)' : p >= 60 ? 'var(--gold)' : 'var(--bad)';
  return `<div class="ring"><svg viewBox="0 0 170 170" width="100%" height="100%"><circle cx="85" cy="85" r="${r}" fill="none" stroke="var(--line)" stroke-width="14"/><circle cx="85" cy="85" r="${r}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(c * p) / 100} ${c}"/></svg><div class="v"><b>${p}</b><span>${t('outOf100')}</span></div></div>`;
}
const grade = (p) => (p >= 90 ? 'g_excellent' : p >= 75 ? 'g_vgood' : p >= 60 ? 'g_good' : p >= 45 ? 'g_fair' : 'g_weak');
function catStats(a) {
  const m = {}; a.secs.forEach((s) => s.ids.forEach((id) => { const q = Bank.byId.get(id); if (!q) return; const o = (m[q.c] ||= { n: 0, ok: 0 }); o.n++; if (a.ans[id] === q.a) o.ok++; })); return m;
}
async function resultView(a, tab = 'all') {
  await Bank.ensure(a.lang); const ids = a.secs.flatMap((s) => s.ids); const cs = catStats(a);
  const used = a.secs.reduce((s, x) => s + (x.used || 0), 0); const unans = ids.filter((id) => a.ans[id] == null).length;
  const bar = (name, p, cls = '') => `<div class="row2"><div class="n">${name}</div><div class="meter ${cls}"><i style="width:${p}%"></i></div><div class="p">${p}%</div></div>`;
  const list = ids.filter((id) => { const q = Bank.byId.get(id); return tab === 'all' || (tab === 'wrong' && a.ans[id] != null && a.ans[id] !== q.a) || (tab === 'unans' && a.ans[id] == null) || (tab === 'flag' && (a.flags || []).includes(id)); });
  page('records', `<div class="sec"><h2>${t('resultTitle')}</h2><span class="muted small">${fmtDate(a.t)} · ${t('m_' + a.mode)}</span></div>
  <div class="card"><div class="res-top">${ringSVG(a.score)}<div style="flex:1;min-width:230px"><h2 style="margin:0">${t(grade(a.score))}</h2>
    <div class="kv mt"><div class="stat"><b style="color:var(--ok)">${a.correct}</b><span>${t('correct')}</span></div><div class="stat"><b style="color:var(--bad)">${a.total - a.correct - unans}</b><span>${t('wrongN')}</span></div><div class="stat"><b>${unans}</b><span>${t('unanswered')}</span></div><div class="stat"><b>${fmtDur(used)}</b><span>${t('timeUsed')}</span></div></div></div></div>
    ${a.verbal != null || a.quant != null ? `<div class="mt">${a.verbal != null ? bar(t('verbal'), a.verbal) : ''}${a.quant != null ? bar(t('quant'), a.quant, 'g') : ''}</div>` : ''}</div>
  <div class="sec"><h2>${t('byCategory')}</h2></div><div class="card">${Object.entries(cs).map(([c, o]) => bar(`${t('c_' + c)} <span class="muted small">(${o.ok}/${o.n})</span>`, Math.round((100 * o.ok) / o.n), typeOf(c) === 'quant' ? 'g' : '')).join('')}</div>
  <div class="row" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><button class="btn" data-go="home">${t('navHome')}</button>${a.wrong.length ? `<button class="btn ghost" id="retry">🔁 ${t('retryWrong')} (${a.wrong.length})</button>` : ''}<button class="btn ghost" data-go="records">${t('navRecords')}</button></div>
  <div class="sec"><h2>${t('review')}</h2><div class="chips">${[['all', 'all'], ['wrong', 'wrongOnly'], ['unans', 'unanswered'], ['flag', 'flagged']].map(([k, l]) => `<button class="chip ${tab === k ? 'on' : ''}" data-tab="${k}">${t(l)}</button>`).join('')}</div></div>
  ${list.length ? list.map((id) => { const q = Bank.byId.get(id), n = ids.indexOf(id) + 1; const st = a.ans[id] == null ? 'bad' : a.ans[id] === q.a ? 'ok' : 'bad'; return `<div class="rv"><div class="qcard"><div style="margin-bottom:8px"><span class="pill ${a.ans[id] == null ? 'gold' : st}">${a.ans[id] == null ? t('unanswered') : st === 'ok' ? t('correct') : t('wrongN')}</span></div>${qHTML(q, a.lang, { review: true, sel: a.ans[id], num: n })}</div></div>`; }).join('') : `<div class="card empty">${t('nothing')}</div>`}`);
  $$('[data-tab]').forEach((b) => (b.onclick = () => resultView(a, b.dataset.tab)));
  const rt = $('#retry'); if (rt) rt.onclick = () => { if (a.lang !== lang) setLang(a.lang); newExam('mistakes', { ids: a.wrong }); };
}

// ====================================================================
//  Records (history + progress) and mistakes
// ====================================================================
function attemptsTable(list) {
  return `<div class="card scroll" style="padding:6px 10px"><table class="tbl"><thead><tr><th>${t('date')}</th><th>${t('type')}</th><th>${t('verbal')}</th><th>${t('quant')}</th><th>${t('correct')}</th><th>${t('score')}</th></tr></thead><tbody>${list.map((a) => `<tr class="click" data-a="${a.id}"><td>${fmtDate(a.t)}</td><td>${t('m_' + a.mode)} <span class="tag">${a.lang.toUpperCase()}</span></td><td>${a.verbal ?? '–'}${a.verbal != null ? '%' : ''}</td><td>${a.quant ?? '–'}${a.quant != null ? '%' : ''}</td><td>${a.correct}/${a.total}</td><td><span class="pill ${a.score >= 75 ? 'ok' : a.score >= 50 ? 'gold' : 'bad'}">${a.score}%</span></td></tr>`).join('')}</tbody></table></div>`;
}
function bindAttemptRows() { $$('tr[data-a]').forEach((r) => (r.onclick = () => go('result', Data.attempts.find((x) => x.id === r.dataset.a)))); }
function spark(list) {
  if (list.length < 2) return '';
  const pts = list.slice().reverse().slice(-20), W = 600, H = 120, step = W / (pts.length - 1);
  const xy = pts.map((a, i) => [i * step, H - 10 - (a.score / 100) * (H - 24)]);
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><polyline fill="none" stroke="var(--pri)" stroke-width="3" points="${xy.map((p) => p.join(',')).join(' ')}"/>${xy.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--pri)"/>`).join('')}</svg>`;
}
async function recordsView() {
  $('#app').innerHTML = '<div class="boot"><div class="spinner"></div></div>';
  await Bank.all(); await Data.loadAttempts().catch(() => {});
  const A = Data.attempts, s = stats();
  const cat = {}; A.forEach((a) => a.secs.forEach((x) => x.ids.forEach((id) => { const q = Bank.byId.get(id); if (!q || a.ans[id] == null) return; const o = (cat[q.c] ||= { n: 0, ok: 0 }); o.n++; if (a.ans[id] === q.a) o.ok++; })));
  const bar = (name, p, cls = '') => `<div class="row2"><div class="n">${name}</div><div class="meter ${cls}"><i style="width:${p}%"></i></div><div class="p">${p}%</div></div>`;
  page('records', `<div class="sec"><h2>${t('navRecords')}</h2>${A.length ? `<button class="btn ghost sm" id="clr">🗑 ${t('clear')}</button>` : ''}</div>
  ${A.length ? `<div class="grid g4"><div class="card stat"><b>${s.n}</b><span>${t('examsTaken')}</span></div><div class="card stat"><b>${s.avg}%</b><span>${t('avgScore')}</span></div><div class="card stat"><b>${s.best}%</b><span>${t('bestScore')}</span></div><div class="card stat"><b>${s.qs}</b><span>${t('qAnswered')}</span></div></div>
  ${A.length > 1 ? `<div class="sec"><h2>${t('trend')}</h2></div><div class="card">${spark(A)}</div>` : ''}
  <div class="sec"><h2>${t('strengths')}</h2></div><div class="card">${Object.entries(cat).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).map(([c, o]) => bar(`${t('c_' + c)} <span class="muted small">(${o.ok}/${o.n})</span>`, Math.round((100 * o.ok) / o.n), typeOf(c) === 'quant' ? 'g' : '')).join('')}</div>
  <div class="sec"><h2>${t('allExams')}</h2></div>${attemptsTable(A)}
  <div class="sec"><h2>${t('navMistakes')}</h2><button class="btn ghost sm" data-go="mistakes">${t('open')}</button></div>` : `<div class="card empty">${t('noExams')}<br><br><button class="btn" data-go="home">${t('startFull')}</button></div>`}`);
  bindAttemptRows();
  const c = $('#clr'); if (c) c.onclick = async () => { if (await confirmDlg(t('clear'), t('clearAsk'), t('clear'), 'danger')) { await Data.clear(); recordsView(); } };
}
function failedMap() {
  // Latest status per question across all attempts (oldest first).
  const m = new Map();
  [...Data.attempts].reverse().forEach((a) => { a.wrong.forEach((id) => { const o = m.get(id) || { miss: 0, ok: 0, last: null, lang: a.lang, t: 0 }; o.miss++; o.last = 'wrong'; o.t = a.t; m.set(id, o); }); a.right.forEach((id) => { const o = m.get(id); if (o) { o.ok++; o.last = 'right'; } }); });
  return m;
}
let mistakeTab = 'open';
async function mistakesView() {
  $('#app').innerHTML = '<div class="boot"><div class="spinner"></div></div>';
  await Bank.all(); const fm = failedMap(); const all = [...fm.entries()].filter(([id]) => Bank.byId.has(id));
  const list = all.filter(([, o]) => (mistakeTab === 'open' ? o.last === 'wrong' : true)).sort((a, b) => b[1].t - a[1].t);
  const open = all.filter(([, o]) => o.last === 'wrong');
  page('mistakes', `<div class="sec"><h2>${t('navMistakes')}</h2><div class="chips"><button class="chip ${mistakeTab === 'open' ? 'on' : ''}" data-mt="open">${t('stillWrong')} (${open.length})</button><button class="chip ${mistakeTab === 'all' ? 'on' : ''}" data-mt="all">${t('everWrong')} (${all.length})</button></div></div>
  ${open.length ? `<div style="margin-bottom:14px"><button class="btn" id="prac">🔁 ${t('practiceMistakes')}</button></div>` : ''}
  ${list.length ? list.slice(0, 60).map(([id, o]) => { const q = Bank.byId.get(id); const a = Data.attempts.find((x) => x.wrong.includes(id) && x.ans[id] != null); return `<div class="rv"><div class="qcard"><div style="margin-bottom:8px;display:flex;gap:6px;flex-wrap:wrap"><span class="pill bad">${t('missedN', { n: o.miss })}</span>${o.last === 'right' ? `<span class="pill ok">${t('nowCorrect')}</span>` : ''}</div>${qHTML(q, q.lg || (a ? a.lang : lang), { review: true, sel: a ? a.ans[id] : null })}</div></div>`; }).join('') : `<div class="card empty">${t('noMistakes')}</div>`}`);
  $$('[data-mt]').forEach((b) => (b.onclick = () => { mistakeTab = b.dataset.mt; mistakesView(); }));
  const p = $('#prac'); if (p) p.onclick = () => { const mine = open.filter(([id]) => { const q = Bank.byId.get(id); return !q.lg || q.lg === lang; }).map(([id]) => id); if (!mine.length) return toast(t('noMistakesLang')); newExam('mistakes', { ids: mine }); };
}

// ====================================================================
//  Router
// ====================================================================
async function render(arg) {
  clearInterval(tick);
  if (!Data.user) return authView();
  if (view === 'exam' && E) return renderExam();
  document.body.classList.remove('has-bnav');
  if (view === 'home') return homeView();
  if (view === 'setup') return setupView();
  if (view === 'records') return recordsView();
  if (view === 'mistakes') return mistakesView();
  if (view === 'result') { $('#app').innerHTML = '<div class="boot"><div class="spinner"></div></div>'; return resultView(arg || Data.attempts[0]); }
  homeView();
}
(async () => {
  setLang(lang);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('/sw.js').catch(() => {});
  await Data.init(); view = 'home'; render();
})();
})();
