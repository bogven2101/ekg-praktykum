/* Chronobiology module — the part of the study with a real evidence base.
   Chronotype is derived the Munich way: from actual sleep times, not from a scored
   questionnaire, so nothing here depends on licensed item wording. */

const hhmmToMin = s => {
  const m = String(s || "").match(/^(\d{1,2})[:.]?(\d{2})$/);
  if (!m) return null;
  const h = +m[1], mi = +m[2];
  return (h >= 0 && h < 24 && mi >= 0 && mi < 60) ? h * 60 + mi : null;
};
const minToHHMM = v => {
  v = ((v % 1440) + 1440) % 1440;
  return String(Math.floor(v / 60)).padStart(2, "0") + ":" + String(Math.round(v % 60)).padStart(2, "0");
};

/* Sleep from bedtime through to wake, crossing midnight. */
function sleepBlock(bed, latency, wake) {
  const b = hhmmToMin(bed), w = hhmmToMin(wake);
  if (b === null || w === null) return null;
  const onset = b + (+latency || 0);
  let dur = w - onset;
  while (dur <= 0) dur += 1440;
  if (dur > 960) return null;                 /* over 16 h is a data entry error */
  return { onset: ((onset % 1440) + 1440) % 1440, dur, mid: ((onset + dur / 2) % 1440 + 1440) % 1440 };
}

/* Munich chronotype: mid-sleep on free days, corrected for sleep debt built up on work days. */
function chronotype(c) {
  const W = sleepBlock(c.wBed, c.wLat, c.wWake);
  const F = sleepBlock(c.fBed, c.fLat, c.fWake);
  if (!W || !F) return null;
  const wd = Math.max(0, Math.min(7, +c.workDays || 0));
  const fd = 7 - wd;
  const sdWeek = (W.dur * wd + F.dur * fd) / 7;
  /* Correction applies only when free-day sleep is the longer one. */
  const msfsc = F.dur > sdWeek ? F.mid - (F.dur - sdWeek) / 2 : F.mid;
  let sjl = F.mid - W.mid;
  if (sjl > 720) sjl -= 1440; if (sjl < -720) sjl += 1440;
  return {
    W, F, workDays: wd, freeDays: fd,
    msw: W.mid, msf: F.mid, msfsc: ((msfsc % 1440) + 1440) % 1440,
    sdWeek, socialJetlag: Math.abs(sjl), sleepDebt: Math.max(0, F.dur - W.dur),
    band: chronoBand(((msfsc % 1440) + 1440) % 1440)
  };
}

/* Bands follow the usual Munich cut-offs, in local clock time of mid-sleep. */
const CHRONO_BANDS = [
  [0, 150, "вкрай ранній"],
  [150, 210, "ранній"],
  [210, 270, "помірно ранній"],
  [270, 330, "проміжний"],
  [330, 390, "помірно пізній"],
  [390, 450, "пізній"],
  [450, 1440, "вкрай пізній"]
];
const chronoBand = ms => (CHRONO_BANDS.find(b => ms >= b[0] && ms < b[1]) || CHRONO_BANDS[3])[2];

const SHIFT_KINDS = [
  { id: "day", t: "Тільки денні зміни" },
  { id: "d24", t: "Доба через дві-три" },
  { id: "rot", t: "Змінний графік із нічними" },
  { id: "night", t: "Переважно нічні" },
  { id: "none", t: "Не працює змінами" }
];

/* Plain self-report scales. Short on purpose: a long form on 50 people never gets filled in. */
const SCALES = [
  { id: "sleepQ", t: "Якість сну за останній місяць", lo: "дуже погана", hi: "дуже добра" },
  { id: "sleepy", t: "Денна сонливість", lo: "немає", hi: "виражена" },
  { id: "health", t: "Самооцінка здоров'я", lo: "погане", hi: "відмінне" },
  { id: "mood", t: "Загальний настрій за останній місяць", lo: "пригнічений", hi: "рівний, добрий" },
  { id: "recover", t: "Відновлення після зміни", lo: "дуже важко", hi: "легко" }
];

/* Photoperiod at birth — the one date-to-health link with real epidemiological support.
   Day length is computed for the birth latitude, so it is a physical quantity, not a symbol. */
function dayLengthHours(lat, date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const n = Math.floor((date - start) / 86400000);
  const decl = 23.44 * Math.PI / 180 * Math.sin(2 * Math.PI * (284 + n) / 365);
  const phi = lat * Math.PI / 180;
  const c = -Math.tan(phi) * Math.tan(decl);
  if (c >= 1) return 0;
  if (c <= -1) return 24;
  return 2 * Math.acos(c) * 12 / Math.PI;
}
const SEASONS = ["зима", "весна", "літо", "осінь"];
const seasonOf = m => [11, 0, 1].includes(m - 1) ? 0 : [2, 3, 4].includes(m - 1) ? 1 : [5, 6, 7].includes(m - 1) ? 2 : 3;

function birthPhotoperiod(rec) {
  const d = new Date(Date.UTC(rec.y, rec.m - 1, rec.d));
  const lat = rec.lat == null ? 49 : rec.lat;
  return { hours: dayLengthHours(lat, d), season: seasonOf(rec.m), seasonName: SEASONS[seasonOf(rec.m)] };
}

if (typeof module !== "undefined") module.exports = {
  hhmmToMin, minToHHMM, sleepBlock, chronotype, chronoBand, CHRONO_BANDS,
  SHIFT_KINDS, SCALES, dayLengthHours, birthPhotoperiod, SEASONS, seasonOf
};
