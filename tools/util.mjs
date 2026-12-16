// Seeded RNG + helpers shared by the question-bank generators.
export function makeRand(seed) {
  let a = seed >>> 0;
  const next = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const R = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  const pick = (arr) => arr[Math.floor(next() * arr.length)];
  const shuffle = (arr) => { const x = arr.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const sample = (arr, n) => shuffle(arr).slice(0, n);
  return { next, R, pick, shuffle, sample };
}
export const B = (ar, en) => ({ ar, en });
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a, b) => (a / gcd(a, b)) * b;
export const fmt = (n) => (typeof n === 'string' ? n : Number.isInteger(n) ? String(n) : String(+n.toFixed(2)));
export const frac = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : `${n}/${d}`; };

// Build a shuffled option list: correct answer + 3 distractors (hints first, then padding).
export function opts(r, ans, hints = [], pad = null, { pos = true, int = false } = {}) {
  const seen = new Map([[fmt(ans), ans]]);
  const cand = [];
  const ok = (v) => {
    if (typeof v === 'number') { if (!Number.isFinite(v)) return false; if (pos && v <= 0 && ans > 0) return false; if (int && !Number.isInteger(v)) return false; }
    if (typeof v === 'number' && typeof ans === 'number' && Math.abs(v) > Math.max(60, Math.abs(ans) * 12)) return false;
    return !seen.has(fmt(v));
  };
  for (const h of r.shuffle(hints)) if (ok(h)) { seen.set(fmt(h), h); cand.push(h); }
  let tries = 0;
  while (cand.length < 3 && tries++ < 200) {
    let v;
    if (pad) v = pad();
    else {
      const step = Number.isInteger(ans) ? Math.max(1, Math.round(Math.abs(ans) * 0.1)) : 0.5;
      v = ans + r.R(1, 5) * step * (r.next() < 0.5 ? -1 : 1);
      if (Number.isInteger(ans)) v = Math.round(v);
    }
    if (ok(v)) { seen.set(fmt(v), v); cand.push(v); }
  }
  if (cand.length < 3) return null;
  const all = r.shuffle([ans, ...cand.slice(0, 3)]);
  return { o: all.map(fmt), a: all.findIndex((x) => fmt(x) === fmt(ans)) };
}
