/* Statistics for the ANB study. Everything here answers one question:
   is what we see more than the arithmetic alone would produce? */

const lnFact = (() => { const c = [0, 0]; return n => { for (let i = c.length; i <= n; i++) c[i] = c[i - 1] + Math.log(i); return c[n]; }; })();
const lnChoose = (n, k) => lnFact(n) - lnFact(k) - lnFact(n - k);

/* P(X >= k) for X ~ Binomial(n, p). */
function binomUpper(n, k, p) {
  if (k <= 0) return 1;
  let s = 0;
  for (let i = k; i <= n; i++) s += Math.exp(lnChoose(n, i) + i * Math.log(p) + (n - i) * Math.log(1 - p));
  return Math.min(1, s);
}
/* P(X <= k). */
function binomLower(n, k, p) {
  let s = 0;
  for (let i = 0; i <= k; i++) s += Math.exp(lnChoose(n, i) + i * Math.log(p) + (n - i) * Math.log(1 - p));
  return Math.min(1, s);
}

/* Clopper-Pearson interval: exact, never dips below 0 or above 1. */
function ciExact(k, n, conf) {
  conf = conf || 0.95;
  const a = (1 - conf) / 2;
  const find = (lo, hi, target, upper) => {
    for (let i = 0; i < 80; i++) {
      const m = (lo + hi) / 2;
      if (upper) { if (binomLower(n, k, m) > target) lo = m; else hi = m; }
      else { if (binomUpper(n, k, m) > target) hi = m; else lo = m; }
    }
    return (lo + hi) / 2;
  };
  return [k === 0 ? 0 : find(0, 1, a, false), k === n ? 1 : find(0, 1, a, true)];
}

/* One-sided exact test: did we beat the chance rate? */
function binomTest(k, n, p0) {
  return { k, n, rate: n ? k / n : 0, p0, p: binomUpper(n, k, p0), ci: ciExact(k, n) };
}

/* How many hits are needed at this n to clear the 5% level. */
function critical(n, p0, alpha) {
  alpha = alpha || 0.05;
  for (let k = 0; k <= n; k++) if (binomUpper(n, k, p0) < alpha) return k;
  return n + 1;
}
/* Chance of detecting a true rate p1 at this n. */
const power = (n, p0, p1, alpha) => binomUpper(n, critical(n, p0, alpha), p1);

/* Permutation test: break the link between x and y and see how often the real
   statistic is beaten. Used for everything that is not a simple hit count. */
function permTest(x, y, stat, iters, rnd) {
  iters = iters || 10000;
  rnd = rnd || Math.random;
  const obs = stat(x, y);
  const z = y.slice();
  let ge = 0;
  for (let it = 0; it < iters; it++) {
    for (let i = z.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [z[i], z[j]] = [z[j], z[i]]; }
    if (Math.abs(stat(x, z)) >= Math.abs(obs)) ge++;
  }
  return { obs, p: (ge + 1) / (iters + 1), iters };
}

/* Pearson correlation, for the chronobiology side where both values are numbers. */
function pearson(x, y) {
  const n = x.length;
  const mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { const a = x[i] - mx, b = y[i] - my; sxy += a * b; sxx += a * a; syy += b * b; }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
}

/* Cramer's V for two categorical variables. */
function cramersV(a, b) {
  const ca = [...new Set(a)], cb = [...new Set(b)];
  const n = a.length, t = {};
  for (let i = 0; i < n; i++) { const k = a[i] + "|" + b[i]; t[k] = (t[k] || 0) + 1; }
  const ra = {}, rb = {};
  for (let i = 0; i < n; i++) { ra[a[i]] = (ra[a[i]] || 0) + 1; rb[b[i]] = (rb[b[i]] || 0) + 1; }
  let chi = 0;
  for (const x of ca) for (const y of cb) {
    const o = t[x + "|" + y] || 0, e = ra[x] * rb[y] / n;
    if (e > 0) chi += (o - e) * (o - e) / e;
  }
  const k = Math.min(ca.length, cb.length) - 1;
  return k > 0 ? Math.sqrt(chi / (n * k)) : 0;
}

/* Holm correction — honest about how many comparisons were made. */
function holm(ps) {
  const idx = ps.map((p, i) => [p, i]).sort((u, v) => u[0] - v[0]);
  const out = new Array(ps.length);
  let prev = 0;
  idx.forEach(([p, i], r) => { const adj = Math.min(1, Math.max(prev, (ps.length - r) * p)); out[i] = adj; prev = adj; });
  return out;
}

if (typeof module !== "undefined") module.exports = {
  binomUpper, binomLower, ciExact, binomTest, critical, power, permTest, pearson, cramersV, holm
};
