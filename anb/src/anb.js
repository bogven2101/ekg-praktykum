/* ANB engine — one birth record, three profiles computed independently, then compared.
   Nothing here assumes the systems agree: the cross-map is a declared convention,
   and every comparison it produces has to be read against the chance baseline in stats.js. */

const SIGNS = ["Овен","Телець","Близнюки","Рак","Лев","Діва","Терези","Скорпіон","Стрілець","Козоріг","Водолій","Риби"];
const ELEM = ["fire","earth","air","water"];           /* sign index % 4 */
const MODAL = ["cardinal","fixed","mutable"];          /* sign index % 3 */
const ELEM_UA = { fire: "вогонь", earth: "земля", air: "повітря", water: "вода" };
const MODAL_UA = { cardinal: "кардинальна", fixed: "фіксована", mutable: "мутабельна" };

const PLANETS = ["su","mo","me","ve","ma","ju","sa","ur","ne","pl"];
const PLANET_UA = { su:"Сонце", mo:"Місяць", me:"Меркурій", ve:"Венера", ma:"Марс",
                    ju:"Юпітер", sa:"Сатурн", ur:"Уран", ne:"Нептун", pl:"Плутон" };

/* Classical rulers only — the modern ones would add another arbitrary choice. */
const SIGN_RULER = ["ma","ve","me","mo","su","me","ve","ma","ju","sa","sa","ju"];

/* Planetary days of the week, 0 = Sunday. This part is not disputed between schools. */
const WEEKDAY_RULER = ["su","mo","ma","me","ju","ve","sa"];
const WEEKDAY_UA = ["неділя","понеділок","вівторок","середа","четвер","п'ятниця","субота"];

/* DECLARED CONVENTION, not a finding: one esoteric planet-number table among several.
   Any agreement computed through it is partly definitional, so it is always reported
   together with the baseline rate the same table produces on random dates. */
const PLANET_NUM = { su:1, mo:2, ju:3, ur:4, me:5, ve:6, ne:7, sa:8, ma:9 };
const PLANET_NUM_SOURCE = "езотерична відповідність, наведена у вихідному діалозі; у різних шкіл вона різна";

const signOf = lon => Math.floor(((lon % 360) + 360) % 360 / 30);

/* ---------- module A: astrology ---------- */
function moduleA(rec, AST) {
  const ms = AST.localToUTC(rec.y, rec.m, rec.d, rec.hh || 0, rec.mi || 0, rec.tz, rec.tzOff);
  const P = AST.positions(ms);
  const pos = {}; PLANETS.forEach(k => { pos[k] = P[k].lon; });
  const hasTime = rec.hh !== null && rec.hh !== undefined && rec.lat != null && rec.lon != null;
  const H = hasTime ? AST.houses(ms, rec.lat, rec.lon) : null;
  const el = { fire:0, earth:0, air:0, water:0 }, mo = { cardinal:0, fixed:0, mutable:0 };
  PLANETS.forEach(k => { const s = signOf(pos[k]); el[ELEM[s % 4]]++; mo[MODAL[s % 3]]++; });
  const wd = new Date(ms).getUTCDay();
  return {
    ms, hasTime, pos,
    sun: signOf(pos.su), moon: signOf(pos.mo),
    asc: H ? signOf(H.asc) : null, mc: H ? signOf(H.mc) : null,
    ascLon: H ? H.asc : null, cusps: H ? H.cusps : null,
    chartRuler: H ? SIGN_RULER[signOf(H.asc)] : null,
    sunRuler: SIGN_RULER[signOf(pos.su)],
    elements: el, modalities: mo,
    domElement: Object.keys(el).sort((a, b) => el[b] - el[a])[0],
    domModality: Object.keys(mo).sort((a, b) => mo[b] - mo[a])[0],
    weekday: wd, weekdayRuler: WEEKDAY_RULER[wd]
  };
}

/* ---------- module N: numerology ---------- */
/* Two life-path methods are kept apart on purpose: they can flag different special
   numbers for the same date, so which one is used is a research variable, not a detail. */
function moduleN(rec, NU) {
  const digitSum = n => String(n).split("").reduce((a, c) => a + (+c), 0);
  const raw = digitSum(rec.d) + digitSum(rec.m) + digitSum(rec.y);
  const lpDigits = NU.nuVal(raw);                                   /* all digits at once */
  const bf = NU.nuBirthForce(rec.d, rec.m, rec.y);                  /* each part reduced first */
  const lpParts = bf.x;
  return {
    birthday: NU.nuVal(rec.d),
    month: NU.nuVal(rec.m),
    year: NU.nuVal(digitSum(rec.y)),
    lpDigits, lpParts,
    lpAgree: lpDigits.v === lpParts.v,
    masterDigits: lpDigits.master, masterParts: lpParts.master,
    karmicDigits: lpDigits.karmic, karmicParts: lpParts.karmic,
    bf
  };
}

/* ---------- module B: classical biorhythms ---------- */
/* A mathematical block only. The 23/28/33-day theory has no accepted physiological basis. */
const BIO_CYCLES = { phys: 23, emo: 28, intel: 33 };
const BIO_UA = { phys: "фізичний", emo: "емоційний", intel: "інтелектуальний" };

function moduleB(rec, onMs) {
  const birth = Date.UTC(rec.y, rec.m - 1, rec.d);
  const day = Math.floor((onMs - birth) / 86400000);
  const out = { days: day, v: {}, phase: {}, critical: [] };
  for (const k in BIO_CYCLES) {
    const T = BIO_CYCLES[k];
    const v = Math.sin(2 * Math.PI * day / T);
    out.v[k] = v;
    out.phase[k] = v > 0.05 ? "up" : v < -0.05 ? "down" : "critical";
    if (out.phase[k] === "critical") out.critical.push(k);
  }
  return out;
}

/* ---------- declared cross-comparisons ---------- */
/* Each returns true, false or null (not computable). They are the pre-registered
   comparisons; their chance rates come from stats.js, never from intuition. */
/* Declared element-number grouping, from the same esoteric tradition as PLANET_NUM. */
const ELEM_NUM = { fire: [1,5,9], earth: [4,8], air: [3,6], water: [2,7] };

const CROSS = {
  c1: {
    id: "c1",
    t: "Управитель дня тижня ↔ число дня народження",
    d: "Планета, якій традиційно належить день тижня народження, переводиться в число за оголошеною таблицею і порівнюється з числом дня народження.",
    f: (A, N) => PLANET_NUM[A.weekdayRuler] === N.birthday.v
  },
  c2: {
    id: "c2",
    t: "Управитель знака Сонця ↔ число життєвого шляху",
    d: "Планета-управитель сонячного знака переводиться в число і порівнюється з числом життєвого шляху (метод складання частин).",
    f: (A, N) => PLANET_NUM[A.sunRuler] === N.lpParts.v
  },
  c3: {
    id: "c3",
    t: "Управитель Асцендента ↔ число життєвого шляху",
    d: "Те саме, але від управителя Асцендента. Потребує часу й місця народження.",
    f: (A, N) => A.chartRuler ? PLANET_NUM[A.chartRuler] === N.lpParts.v : null
  },
  c4: {
    id: "c4",
    t: "Стихія Сонця ↔ група числа життєвого шляху",
    d: "Вогонь зіставляється з числами 1, 5, 9; земля — з 4, 8; повітря — з 3, 6; вода — з 2, 7. Відповідність оголошена, не виведена.",
    f: (A, N) => ELEM_NUM[ELEM[A.sun % 4]].includes(N.lpParts.v)
  },
  c5: {
    id: "c5",
    t: "Два методи числа життєвого шляху дають те саме число",
    d: "Перевірка самої нумерології: чи збігаються метод складання всіх цифр і метод зведення частин.",
    f: (A, N) => N.lpAgree
  },
  c6: {
    id: "c6",
    t: "Особливе число за обома методами",
    d: "Чи позначають обидва методи ту саму дату як особливу (майстер-число або кармічне).",
    f: (A, N) => !!(N.masterDigits || N.karmicDigits) === !!(N.masterParts || N.karmicParts)
  }
};

/* ---------- whole profile ---------- */
function anbProfile(rec, AST, NU, onMs) {
  const A = moduleA(rec, AST);
  const N = moduleN(rec, NU);
  const B = moduleB(rec, onMs === undefined ? Date.now() : onMs);
  const cross = {};
  for (const k in CROSS) cross[k] = CROSS[k].f(A, N, B);
  return { rec, A, N, B, cross };
}

if (typeof module !== "undefined") module.exports = {
  SIGNS, ELEM, MODAL, ELEM_UA, MODAL_UA, PLANETS, PLANET_UA, SIGN_RULER,
  WEEKDAY_RULER, WEEKDAY_UA, PLANET_NUM, PLANET_NUM_SOURCE, ELEM_NUM, BIO_CYCLES, BIO_UA,
  signOf, moduleA, moduleN, moduleB, CROSS, anbProfile
};
