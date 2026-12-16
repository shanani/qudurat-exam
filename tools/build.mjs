// Generates the question banks into data/*.js (deterministic: seeded RNG).
import fs from 'node:fs';
import { makeRand } from './util.mjs';
import { makeQuant } from './quant.mjs';
import * as AR from './verbal-ar.mjs';
import * as EN from './verbal-en.mjs';

const write = (name, key, arr, extra = {}) => {
  const body = `(window.BANK=window.BANK||{}).${key}=${JSON.stringify(arr)};` + Object.entries(extra).map(([k, v]) => `BANK.${k}=${JSON.stringify(v)};`).join('');
  fs.writeFileSync(new URL(`../data/${name}.js`, import.meta.url), body);
  console.log(name, arr.length, (body.length / 1024).toFixed(0) + ' KB');
};

function verbal(D, lang, seed, prefix, nAna, nOdd, extraItems = []) {
  const r = makeRand(seed); const out = []; const L = lang === 'ar';
  const rels = Object.keys(D.REL);
  // analogy
  const seen = new Set(); let g = 0;
  while (out.filter((x) => x.c === 'analogy').length < nAna && g++ < nAna * 40) {
    const rk = r.pick(rels); const ps = D.REL[rk].p; if (ps.length < 3) continue;
    const [s, t] = r.sample(ps, 2); const key = s.join() + t.join(); if (seen.has(key)) continue;
    const others = r.shuffle(rels.filter((k) => k !== rk));
    const used = new Set([...s, ...t]); const dist = [];
    // one reversed same-relation pair (typical trap)
    if (rk !== 'syn' && rk !== 'ant') dist.push([t[1], t[0]]);
    const have = new Set([t.join(' : '), ...dist.map((x) => x.join(' : '))]);
    for (const ok of others) { if (dist.length >= 3) break; const p = r.pick(D.REL[ok].p); if (p.some((w) => used.has(w)) || have.has(p.join(' : '))) continue; have.add(p.join(' : ')); dist.push(p); }
    if (dist.length < 3) continue; seen.add(key);
    const all = r.shuffle([t, ...dist]);
    out.push({ c: 'analogy', d: r.R(1, 3), q: s.join(' : '), o: all.map((p) => p.join(' : ')), a: all.indexOf(t), e: (L ? `العلاقة: ${D.REL[rk].n}، فالصحيح «${t.join(' : ')}».` : `Relationship: ${D.REL[rk].n}. The correct pair is "${t.join(' : ')}".`) });
  }
  // odd one out
  const seenO = new Set(); g = 0; let cnt = 0;
  while (cnt < nOdd && g++ < nOdd * 40) {
    const ci = r.R(0, D.ODD.length - 1); const [cn, cg, mem] = D.ODD[ci]; if (mem.length < 6) continue;
    const pool = D.ODD.filter((x) => x[1] !== cg); const [on, , om] = r.pick(pool);
    const four = r.sample(mem, 3); const odd = r.pick(om); const key = [...four].sort().join() + odd; if (seenO.has(key)) continue; seenO.add(key);
    const all = r.shuffle([...four, odd]);
    out.push({ c: 'odd', d: r.R(1, 2), q: null, o: all, a: all.indexOf(odd), e: L ? `جميع الكلمات من ${cn} ما عدا «${odd}» فهي من ${on}.` : `All are ${cn} except "${odd}", which belongs to ${on}.` }); cnt++;
  }
  // sentence completion
  for (const [s, o, a, e] of D.COMP) { const all = r.shuffle(o.map((x, i) => [x, i === a])); out.push({ c: 'completion', d: 2, q: s, o: all.map((x) => x[0]), a: all.findIndex((x) => x[1]), e }); }
  // contextual error
  for (const [s, a, e] of D.ERR) { const words = [...s.matchAll(/\[\[(.+?)\]\]/g)].map((m) => m[1]); out.push({ c: 'error', d: 2, q: s, o: words, a, e }); }
  // reading comprehension
  const passages = {};
  D.PASS.forEach((p, pi) => { const pid = `p${pi}`; passages[pid] = { t: p.t, x: p.x }; p.q.forEach(([q, o, a]) => { const all = r.shuffle(o.map((x, i) => [x, i === a])); out.push({ c: 'rc', d: 2, q, o: all.map((x) => x[0]), a: all.findIndex((x) => x[1]), p: pid, e: L ? `الإجابة الصحيحة: ${o[a]}` : `Correct answer: ${o[a]}` }); }); });
  extraItems.forEach((x, k) => { let pid; if (x.passage) { pid = `x${k}`; passages[pid] = x.passage; } out.push({ c: x.c, d: x.d || 2, q: x.q, o: x.o, a: x.a, e: x.e || '', ...(pid ? { p: pid } : {}) }); });
  out.forEach((q, i) => (q.i = `${prefix}${i}`));
  return { out, passages };
}

// Optional: merge your own licensed questions from content/*.json (see README).
function loadExtra() {
  const dir = new URL('../content/', import.meta.url); if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).flatMap((f) => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')));
}
const extra = loadExtra();
const quant = makeQuant(makeRand(2024), { arithmetic: 900, algebra: 650, geometry: 550, stats: 450, comparison: 600 });
for (const x of extra.filter((e) => e.lang === 'both')) quant.push({ c: x.c, d: x.d || 2, q: x.q, o: x.o, a: x.a, e: x.e || '' });
quant.forEach((q, i) => (q.i = `q${i}`));
const cnt = {}; quant.forEach((q) => (cnt[q.c] = (cnt[q.c] || 0) + 1)); console.log(cnt);
fs.mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
write('quant', 'quant', quant);
const ar = verbal(AR, 'ar', 11, 'a', 900, 700, extra.filter((e) => e.lang === 'ar')); write('verbal-ar', 'verbal_ar', ar.out, { passages_ar: ar.passages });
const en = verbal(EN, 'en', 12, 'e', 900, 700, extra.filter((e) => e.lang === 'en')); write('verbal-en', 'verbal_en', en.out, { passages_en: en.passages });
const c2 = {}; ar.out.forEach((q) => (c2[q.c] = (c2[q.c] || 0) + 1)); console.log('ar', c2);
