(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let lang = localStorage.getItem('qd.lang') || 'ar';
const t = (k, v) => { let s = (I18N[lang] && I18N[lang][k]) ?? I18N.en[k] ?? k; if (v) for (const [a, b] of Object.entries(v)) s = s.replaceAll(`{${a}}`, b); return s; };
const date = (ts) => (ts ? new Date(ts).toLocaleString(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : t('admNever'));
const toast = (m) => { const el = $('#toast'); el.textContent = m; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2400); };
async function req(path, opt = {}) { const r = await fetch('/api' + path, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, ...opt, body: opt.body ? JSON.stringify(opt.body) : undefined }); const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(j.error); e.code = j.error; throw e; } return j; }
const errMsg = (e) => t('e_' + e.code);
function dlg(html, actions) { return new Promise((res) => { const root = $('#modal-root'); root.innerHTML = `<div class="ov"><div class="dlg">${html}<div class="acts">${actions.map((a, i) => `<button class="btn ${a.cls || ''}" data-i="${i}">${a.label}</button>`).join('')}</div></div></div>`; $$('.acts button', root).forEach((b) => (b.onclick = () => { const v = actions[+b.dataset.i].value; const vals = $$('input,select', root).map((x) => (x.type === 'checkbox' ? x.checked : x.value)); root.innerHTML = ''; res(v ? { v, vals } : null); })); const f = $('input', root); if (f) f.focus(); }); }
let me = null, data = null;

async function load() {
  try { me = (await req('/me')).user; } catch { return login(); }
  if (me.role !== 'admin') { $('#app').innerHTML = `<div class="auth"><div class="card center"><h2>403</h2><p class="muted">${t('e_forbidden')}</p><a class="btn" href="/">${t('admBack')}</a></div></div>`; return; }
  data = await req('/admin/overview'); draw();
}
function login(err = '') {
  $('#app').innerHTML = `<div class="auth"><div class="card"><h2 style="margin-top:0">⚙️ ${t('adm')}</h2>${err ? `<div class="err">${esc(err)}</div>` : ''}<form id="f"><div class="field"><label>${t('username')}</label><input class="inp" name="username" dir="ltr" required></div><div class="field"><label>${t('password')}</label><input class="inp" name="password" type="password" dir="ltr" required></div><button class="btn" style="width:100%">${t('login')}</button></form></div></div>`;
  $('#f').onsubmit = async (e) => { e.preventDefault(); try { await req('/login', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) }); load(); } catch (er) { login(errMsg(er)); } };
}
function draw() {
  const u = data.users;
  $('#app').innerHTML = `<header class="top"><div class="wrap"><div class="brand">⚙️ <span>${t('adm')}</span></div><div class="sp"></div><button class="ib" id="lg">${lang === 'ar' ? 'EN' : 'عربي'}</button><a class="btn sm" href="/">${t('admBack')}</a></div></header>
  <div class="wrap page" style="padding-top:20px;padding-bottom:40px">
  <div class="grid g3"><div class="card stat"><b>${data.totals.users}</b><span>${t('admTotals')}</span></div><div class="card stat"><b>${data.totals.attempts}</b><span>${t('admAttempts')}</span></div><div class="card stat"><b>${data.totals.avg ?? '–'}${data.totals.avg != null ? '%' : ''}</b><span>${t('admAvg')}</span></div></div>
  <div class="sec"><h2>${t('admUsers')}</h2><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><label class="chip ${data.settings.allowRegistration ? 'on' : ''}" style="cursor:pointer"><input type="checkbox" id="reg" ${data.settings.allowRegistration ? 'checked' : ''} style="display:none"> ${t('admReg')}</label><button class="btn sm" id="add">＋ ${t('admAdd')}</button></div></div>
  <div class="card scroll" style="padding:6px 10px"><table class="tbl"><thead><tr><th>${t('fullName')}</th><th>${t('username')}</th><th>${t('admRole')}</th><th>${t('admStatus')}</th><th>${t('admExams')}</th><th>${t('avgScore')}</th><th>${t('admBest')}</th><th>${t('admLast')}</th><th>${t('admActions')}</th></tr></thead><tbody>
  ${u.map((x) => `<tr><td>${esc(x.name)}</td><td dir="ltr" style="text-align:start">${esc(x.username)}</td><td><span class="pill ${x.role === 'admin' ? 'gold' : ''}">${t(x.role === 'admin' ? 'admAdmin' : 'admStudent')}</span></td><td><span class="pill ${x.disabled ? 'bad' : 'ok'}">${t(x.disabled ? 'admOff' : 'admActive')}</span></td><td>${x.attempts}</td><td>${x.avg ?? '–'}${x.avg != null ? '%' : ''}</td><td>${x.best ?? '–'}${x.best != null ? '%' : ''}</td><td class="small">${date(x.last || x.lastLogin)}</td>
  <td><div style="display:flex;gap:5px;flex-wrap:wrap"><button class="btn sm ghost" data-a="view" data-id="${x.id}">${t('admView')}</button><button class="btn sm ghost" data-a="rename" data-id="${x.id}">✏️</button><button class="btn sm ghost" data-a="role" data-id="${x.id}">${t('admPromote')}</button><button class="btn sm ghost" data-a="pw" data-id="${x.id}">🔑</button><button class="btn sm ghost" data-a="toggle" data-id="${x.id}">${t(x.disabled ? 'admEnable' : 'admDisable')}</button><button class="btn sm danger" data-a="del" data-id="${x.id}">🗑</button></div></td></tr>`).join('')}</tbody></table></div></div>`;
  $('#lg').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; localStorage.setItem('qd.lang', lang); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; draw(); };
  $('#reg').onchange = async (e) => { await req('/admin/settings', { method: 'POST', body: { allowRegistration: e.target.checked } }); load(); };
  $('#add').onclick = addUser;
  $$('[data-a]').forEach((b) => (b.onclick = () => act(b.dataset.a, data.users.find((x) => x.id === b.dataset.id))));
}
async function addUser() {
  const r = await dlg(`<h3>${t('admAdd')}</h3><div class="field"><label>${t('fullName')}</label><input class="inp"></div><div class="field"><label>${t('username')}</label><input class="inp" dir="ltr"></div><div class="field"><label>${t('password')}</label><input class="inp" type="password" dir="ltr"></div><div class="field"><label>${t('admRole')}</label><select class="inp"><option value="student">${t('admStudent')}</option><option value="admin">${t('admAdmin')}</option></select></div>`, [{ label: t('cancel'), value: null, cls: 'ghost' }, { label: t('save'), value: 1 }]);
  if (!r) return; try { await req('/admin/users', { method: 'POST', body: { name: r.vals[0], username: r.vals[1], password: r.vals[2], role: r.vals[3] } }); toast(t('admCreated')); load(); } catch (e) { toast(errMsg(e)); }
}
async function act(a, u) {
  try {
    if (a === 'toggle') await req('/admin/users/' + u.id, { method: 'PATCH', body: { disabled: !u.disabled } });
    else if (a === 'role') await req('/admin/users/' + u.id, { method: 'PATCH', body: { role: u.role === 'admin' ? 'student' : 'admin' } });
    else if (a === 'rename') { const r = await dlg(`<h3>${t('admRename')}</h3><div class="field"><input class="inp" value="${esc(u.name)}"></div>`, [{ label: t('cancel'), value: null, cls: 'ghost' }, { label: t('save'), value: 1 }]); if (!r) return; await req('/admin/users/' + u.id, { method: 'PATCH', body: { name: r.vals[0] } }); }
    else if (a === 'pw') { const r = await dlg(`<h3>${t('admReset')}</h3><p class="muted">${t('admNewPw')}</p><div class="field"><input class="inp" type="text" dir="ltr"></div>`, [{ label: t('cancel'), value: null, cls: 'ghost' }, { label: t('save'), value: 1 }]); if (!r) return; await req('/admin/users/' + u.id, { method: 'PATCH', body: { password: r.vals[0] } }); }
    else if (a === 'del') { const r = await dlg(`<h3>${t('admDelete')} · ${esc(u.name)}</h3><p class="muted">${t('admDelAsk')}</p>`, [{ label: t('cancel'), value: null, cls: 'ghost' }, { label: t('admDelete'), value: 1, cls: 'danger' }]); if (!r) return; await req('/admin/users/' + u.id, { method: 'DELETE' }); }
    else if (a === 'view') { const d = await req(`/admin/users/${u.id}/attempts`); const rows = d.attempts.map((x) => `<tr><td>${date(x.t)}</td><td>${esc(x.mode)}</td><td>${x.correct}/${x.total}</td><td><span class="pill ${x.score >= 75 ? 'ok' : x.score >= 50 ? 'gold' : 'bad'}">${x.score}%</span></td></tr>`).join(''); await dlg(`<h3>${t('admHist')} · ${esc(u.name)}</h3><div class="scroll">${rows ? `<table class="tbl"><tbody>${rows}</tbody></table>` : `<p class="muted">—</p>`}</div>`, [{ label: t('ok'), value: 1 }]); return; }
    toast(t('admDone')); load();
  } catch (e) { toast(errMsg(e)); }
}
load();
})();
