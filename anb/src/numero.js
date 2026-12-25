/* Numerology engine, taken from the "НУМЕРОЛОГІЯ" app in this repo (Jordan method). */
/* Numerology engine — Jordan's classical system, adapted to the Ukrainian alphabet.
   Letter table: alphabetical order, numbers 1-9 cycling; Ґ counts as Г, Ї counts as І.
   Every public function is pure: no DOM, no storage. */

const NU_ALPHA = "АБВГДЕЄЖЗИІЙКЛМНОПРСТУФХЦЧШЩЬЮЯ"; /* 31 counted letters */

const NU_NUM = (() => {
  const m = {};
  [...NU_ALPHA].forEach((ch, i) => { m[ch] = i % 9 + 1; });
  m["Ґ"] = m["Г"];
  m["Ї"] = m["І"];
  return m;
})();

const NU_VOWELS = new Set([..."АЕЄИІЇОУЮЯ"]);

/* Letters that carry no number: apostrophes, hyphens, spaces, latin, digits. */
const nuLetters = s => [...String(s || "").toUpperCase().replace(/Ё/g, "Е")]
  .filter(ch => NU_NUM[ch] !== undefined);

const nuIsVowel = ch => NU_VOWELS.has(ch);

const nuDigits = n => String(Math.abs(n)).split("").reduce((a, c) => a + (+c), 0);

/* Reduce to a single digit, keeping the whole chain so the UI can show the work.
   master: 11 or 22 seen on the way; karmic: 13, 14, 16 or 19 seen on the way. */
function nuVal(total) {
  const chain = [total];
  let n = total;
  while (n > 9) { n = nuDigits(n); chain.push(n); }
  const twoDigit = chain.filter(x => x > 9);
  return {
    total,
    chain,
    v: n,
    master: twoDigit.find(x => x === 11 || x === 22) || null,
    karmic: twoDigit.find(x => x === 13 || x === 14 || x === 16 || x === 19) || null
  };
}

/* Label such as "9", "(11) 2" or "(16) 7" — the book's own notation. */
const nuLabel = x => (x.master || x.karmic) ? `(${x.master || x.karmic}) ${x.v}` : String(x.v);

/* ---------- name ---------- */

/* Split a full name into its parts (surname, given name, patronymic). */
const nuParts = name => String(name || "").trim().split(/[\s]+/)
  .map(p => p.replace(/^[-'’]+|[-'’]+$/g, "")).filter(p => nuLetters(p).length);

function nuLetterRows(part) {
  return nuLetters(part).map(ch => ({ ch, n: NU_NUM[ch], vowel: nuIsVowel(ch) }));
}

const nuSum = rows => rows.reduce((a, r) => a + r.n, 0);

/* Destiny: each part is reduced on its own, then those digits are summed and reduced. */
function nuDestiny(parts) {
  const per = parts.map(p => ({ part: p, rows: nuLetterRows(p), x: nuVal(nuSum(nuLetterRows(p))) }));
  return { per, x: nuVal(per.reduce((a, p) => a + p.x.v, 0)) };
}

/* Heart: vowels only. Appearance: consonants only (Й and Ь count as consonants). */
function nuHeart(parts) {
  const per = parts.map(p => ({ part: p, x: nuVal(nuSum(nuLetterRows(p).filter(r => r.vowel))) }));
  return { per, x: nuVal(per.reduce((a, p) => a + p.x.v, 0)) };
}
function nuAppearance(parts) {
  const per = parts.map(p => ({ part: p, x: nuVal(nuSum(nuLetterRows(p).filter(r => !r.vowel))) }));
  return { per, x: nuVal(per.reduce((a, p) => a + p.x.v, 0)) };
}

/* ---------- birth date ---------- */

/* Birth force: reduced day + reduced month ordinal + reduced year digit sum. */
function nuBirthForce(d, m, y) {
  const dd = nuVal(d), mm = nuVal(m), yy = nuVal(nuDigits(y));
  return { dd, mm, yy, x: nuVal(dd.v + mm.v + yy.v) };
}

/* Reality: destiny plus birth force. */
const nuReality = (destiny, force) => nuVal(destiny.v + force.v);

/* ---------- planes of expression ---------- */

const NU_PLANES = [
  { id: "phys", nums: [4, 5] },
  { id: "ment", nums: [1, 8] },
  { id: "emo", nums: [2, 3, 6] },
  { id: "intu", nums: [7, 9] }
];

/* Counts of every number 1-9 across all letters of the full name. */
function nuCounts(parts) {
  const c = {}; for (let i = 1; i <= 9; i++) c[i] = 0;
  parts.forEach(p => nuLetterRows(p).forEach(r => { c[r.n]++; }));
  return c;
}

/* Expression = how many letters fall in the plane.
   Value = sum of (count x number) over the plane's numbers, reduced. */
function nuPlanes(counts) {
  return NU_PLANES.map(pl => {
    const parts = pl.nums.map(n => ({ n, c: counts[n] })).filter(p => p.c);
    const expr = parts.reduce((a, p) => a + p.c, 0);
    return { id: pl.id, nums: pl.nums, parts, expr, x: nuVal(parts.reduce((a, p) => a + p.c * p.n, 0)) };
  });
}

/* ---------- challenges ---------- */

/* Four challenges, each the absolute difference of two reduced date numbers. */
function nuChallenges(bf) {
  const d = bf.dd.v, m = bf.mm.v, y = bf.yy.v;
  const c1 = Math.abs(d - m), c2 = Math.abs(d - y);
  const c3 = Math.abs(c1 - c2), c4 = Math.abs(m - y);
  const all = [c1, c2, c3, c4];
  const zeros = all.filter(v => v === 0).length;
  const tally = {};
  all.forEach(v => { tally[v] = (tally[v] || 0) + 1; });
  const repeated = Object.keys(tally).map(Number)
    .filter(v => v !== 0 && tally[v] >= 2)
    .sort((a, b) => tally[b] - tally[a] || a - b);
  let kind;
  if (zeros === 4) kind = "absolute";
  else if (zeros === 3 || zeros === 2) kind = "double";
  else if (zeros === 1) kind = "single";
  else if (repeated.length) kind = "standout";
  else kind = "mixed";
  /* The repeated value is what stands out; otherwise the third challenge rules the middle of life. */
  const main = repeated.length ? repeated[0] : c3;
  return { all, zeros, tally, kind, main };
}

/* ---------- life stages ---------- */

/* Four stages; the first ends at 36 minus the birth force, each later one lasts 9 years. */
function nuStages(bf) {
  const d = bf.dd.v, m = bf.mm.v, y = bf.yy.v;
  const s1 = nuVal(d + m), s2 = nuVal(d + y);
  const s3 = nuVal(s1.v + s2.v), s4 = nuVal(m + y);
  const end1 = 36 - bf.x.v;
  const bounds = [[0, end1], [end1, end1 + 9], [end1 + 9, end1 + 18], [end1 + 18, null]];
  return [s1, s2, s3, s4].map((x, i) => ({ i, x, from: bounds[i][0], to: bounds[i][1] }));
}

const nuStageAt = (stages, age) =>
  stages.find(s => age >= s.from && (s.to === null || age < s.to)) || stages[3];

/* The three earlier stages also map onto the day: 0-8, 8-16 and 16-24 hours. */
const NU_HOURS = [[0, 8], [8, 16], [16, 24]];

/* ---------- personal cycles ---------- */

/* Personal year: reduced birth day + reduced birth month + reduced calendar year. */
function nuPersonalYear(bf, year) {
  return nuVal(bf.dd.v + bf.mm.v + nuVal(nuDigits(year)).v);
}
/* Personal month: personal year plus the month's own number. */
const nuPersonalMonth = (py, month) => nuVal(py.v + nuVal(month).v);
/* Personal day: month number + reduced day + personal year. */
const nuPersonalDay = (py, month, day) => nuVal(nuVal(month).v + nuVal(day).v + py.v);
/* Universal day, the same for everyone: month + day + reduced calendar year. */
const nuUniversalDay = (year, month, day) =>
  nuVal(nuVal(month).v + nuVal(day).v + nuVal(nuDigits(year)).v);

/* ---------- whole chart ---------- */

function nuChart(name, d, m, y) {
  const parts = nuParts(name);
  const destiny = nuDestiny(parts);
  const heart = nuHeart(parts);
  const appearance = nuAppearance(parts);
  const bf = nuBirthForce(d, m, y);
  const counts = nuCounts(parts);
  return {
    name: String(name || "").trim(), parts, d, m, y,
    destiny, heart, appearance, bf,
    reality: nuReality(destiny.x, bf.x),
    counts,
    planes: nuPlanes(counts),
    challenges: nuChallenges(bf),
    stages: nuStages(bf)
  };
}

if (typeof module !== "undefined") module.exports = {
  NU_NUM, nuVal, nuLabel, nuParts, nuChart, nuBirthForce, nuPersonalYear,
  nuPersonalMonth, nuPersonalDay, nuUniversalDay, nuStages, nuChallenges
};
