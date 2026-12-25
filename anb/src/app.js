/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" })[c]);
const ul = a => `<ul class="l">${a.map(x => `<li>${x}</li>`).join("")}</ul>`;
const pct = x => (x * 100).toFixed(1) + "%";
const store = {
  get(k, d) { try { const v = localStorage.getItem("anb_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("anb_" + k, JSON.stringify(v)); } catch (e) {} }
};
let _toastT = null;
function toast(t) {
  let e = $("toast");
  if (!e) { e = document.createElement("div"); e.id = "toast";
    e.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(88px + env(safe-area-inset-bottom));z-index:80;background:#17212e;border:1px solid #ffffff22;color:#e8edf3;padding:10px 16px;border-radius:14px;font:600 13.5px Manrope,system-ui,sans-serif;box-shadow:0 8px 24px #0008;max-width:88vw;text-align:center";
    document.body.appendChild(e); }
  e.textContent = t; e.style.display = "block";
  clearTimeout(_toastT); _toastT = setTimeout(() => { e.style.display = "none"; }, 2800);
}
let ARM = null;
function sure(key, label) {
  if (ARM === key) { ARM = null; return true; }
  ARM = key; toast(`Натисніть ще раз, щоб ${label}`);
  setTimeout(() => { if (ARM === key) ARM = null; }, 4000);
  return false;
}
function openSheet(t, h) { $("sh-t").innerHTML = t; $("sh-b").innerHTML = h; $("sheet").classList.add("on"); $("sh-b").scrollTop = 0; }
const closeSheet = () => $("sheet").classList.remove("on");

const MON = ["січень","лютий","березень","квітень","травень","червень","липень","серпень","вересень","жовтень","листопад","грудень"];
const MONG = ["січня","лютого","березня","квітня","травня","червня","липня","серпня","вересня","жовтня","листопада","грудня"];
const fmtDate = (d, m, y) => `${d} ${MONG[m - 1]} ${y}`;

const CITIES = [
  ["Івано-Франківськ",48.9226,24.7111],["Київ",50.4501,30.5234],["Львів",49.8397,24.0297],
  ["Одеса",46.4825,30.7233],["Харків",49.9935,36.2304],["Дніпро",48.4647,35.0462],
  ["Вінниця",49.2331,28.4682],["Тернопіль",49.5535,25.5948],["Чернівці",48.2921,25.9358],
  ["Ужгород",48.6208,22.2879],["Луцьк",50.7472,25.3254],["Рівне",50.6199,26.2516],
  ["Хмельницький",49.4229,26.9871],["Полтава",49.5883,34.5514],["Запоріжжя",47.8388,35.1396],
  ["Миколаїв",46.9750,31.9946],["Житомир",50.2547,28.6587],["Черкаси",49.4444,32.0598]
];

/* ---------- study state ---------- */
/* Baselines are exact: computed by enumerating every real date from 1940 to 2010
   (and, for c3, every date 1960-1990 at eight moments of the day). */
const HYP = [
  { id:"blind", base:0.5,     t:"Сліпий вибір опису",
    d:"Оцінювач обирає між справжнім описом учасника і чужим, не знаючи, де який. Випадковий рівень — 50%." },
  { id:"c1", base:0.1119, t:"Управитель дня тижня ↔ число дня",  d:"" },
  { id:"c2", base:0.1111, t:"Управитель знака Сонця ↔ життєвий шлях", d:"" },
  { id:"c3", base:0.1110, t:"Управитель Асцендента ↔ життєвий шлях", d:"" },
  { id:"c4", base:0.2499, t:"Стихія Сонця ↔ група життєвого шляху",   d:"" },
  { id:"c6", base:0.6846, t:"Особливе число за обома методами",        d:"" }
];

let STUDY = store.get("study", { locked: false, lockedAt: null, chosen: ["blind","c1","c2","c3","c4"], note: "" });
let PARTS = store.get("parts", []);
let BLIND = store.get("blind", []);
let REVEAL = store.get("reveal", false);
const saveAll = () => { store.set("study", STUDY); store.set("parts", PARTS); store.set("blind", BLIND); store.set("reveal", REVEAL); };

const recOf = p => ({ y:p.y, m:p.m, d:p.d, hh:p.hh, mi:p.mi, tz:"Europe/Kiev", lat:p.lat, lon:p.lon });
const profOf = (p, onMs) => anbProfile(recOf(p), AST, NUM, onMs === undefined ? Date.now() : onMs);
const hasTime = p => p.hh !== null && p.hh !== undefined;

/* ---------- navigation ---------- */
let VIEW = "parts";
function render() {
  const fn = { parts:viewParts, profile:viewProfile, blind:viewBlind, analysis:viewAnalysis, method:viewMethod }[VIEW];
  const el = $("v-" + VIEW);
  el.innerHTML = fn ? fn() : "";
  if (fn && fn.bind_) fn.bind_();
  window.scrollTo(0, 0);
}
function go(v) {
  VIEW = v;
  document.querySelectorAll(".view").forEach(s => s.classList.toggle("on", s.id === "v-" + v));
  document.querySelectorAll("nav.tabs button").forEach(b => b.classList.toggle("on", b.dataset.v === v));
  render();
}

/* ---------- participants ---------- */
const nextCode = () => {
  let n = 1;
  while (PARTS.some(p => p.code === "П" + String(n).padStart(3, "0"))) n++;
  return "П" + String(n).padStart(3, "0");
};

function viewParts() {
  const done = PARTS.filter(p => p.chrono && p.chrono.fWake).length;
  const tested = new Set(BLIND.map(b => b.pid)).size;
  return `
  <div class="card"><h2>▤ Учасники дослідження</h2>
    <div class="small mute">Внесено ${PARTS.length} · анкета сну заповнена в ${done} · сліпий тест пройдено для ${tested}</div>
    <div class="prog"><i style="width:${PARTS.length ? Math.min(100, PARTS.length / 50 * 100) : 0}%"></i></div>
    <div class="tiny mute">Цільова вибірка — 50 осіб. При 50 учасниках сліпий тест потребує 32 влучань, щоб перевищити випадковість.</div>
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn" id="p-new" style="flex:1">＋ Додати учасника</button>
      <button class="btn sec" id="p-exp">⬇ CSV</button></div></div>
  ${STUDY.locked ? "" : `<div class="lock">Гіпотези ще не зафіксовані. Зафіксуйте їх на вкладці «Методика» <b>до</b> внесення даних — інакше результат не можна буде трактувати.</div>`}
  <div class="card"><h2>Список</h2>
    ${PARTS.length ? PARTS.map((p, i) => `<div class="posrow" data-p="${i}">
      <div class="num sm">${esc(p.code.replace("П",""))}</div>
      <div><b>${esc(p.code)}${p.rel ? " · " + esc(p.rel) : ""}</b>
      <small>${fmtDate(p.d, p.m, p.y)} · ${p.sex === "f" ? "жін" : "чол"} · ${hasTime(p) ? String(p.hh).padStart(2,"0") + ":" + String(p.mi).padStart(2,"0") : "час невідомий"}${p.chrono && p.chrono.fWake ? " · сон ✓" : ""}</small></div>
      <div class="ch">›</div></div>`).join("") : `<p class="empty">Ще нікого не внесено.</p>`}</div>`;
}
viewParts.bind_ = () => {
  $("p-new").onclick = () => partForm(null);
  $("p-exp").onclick = exportCSV;
  document.querySelectorAll("#v-parts [data-p]").forEach(e => e.onclick = () => partForm(+e.dataset.p));
};

function partForm(idx) {
  const p = idx === null
    ? { code: nextCode(), rel:"", sex:"m", d:"", m:1, y:"", hh:"", mi:"", city:0, lat:CITIES[0][1], lon:CITIES[0][2], consent:false }
    : PARTS[idx];
  openSheet(idx === null ? "＋ Новий учасник" : "✎ " + esc(p.code), `
    <label class="f">Код учасника (імені не вносимо)</label>
    <input id="f-code" value="${esc(p.code)}" maxlength="12">
    <label class="f">Ким доводиться (необов'язково, без імені)</label>
    <input id="f-rel" value="${esc(p.rel || "")}" placeholder="колега, родич, знайомий">
    <label class="f">Стать</label>
    <div class="seg" id="f-sex"><button data-s="m" class="${p.sex !== "f" ? "on" : ""}">чоловіча</button><button data-s="f" class="${p.sex === "f" ? "on" : ""}">жіноча</button></div>
    <label class="f">Дата народження</label>
    <div class="row"><input id="f-d" type="number" min="1" max="31" inputmode="numeric" value="${p.d || ""}" placeholder="день" style="flex:1">
      <select id="f-m" style="flex:1.4">${MON.map((n,i)=>`<option value="${i+1}" ${+p.m===i+1?"selected":""}>${n}</option>`).join("")}</select>
      <input id="f-y" type="number" min="1930" max="2026" inputmode="numeric" value="${p.y || ""}" placeholder="рік" style="flex:1.1"></div>
    <label class="f">Час народження — лишіть порожнім, якщо невідомий</label>
    <div class="row"><input id="f-hh" type="number" min="0" max="23" inputmode="numeric" value="${p.hh === null || p.hh === undefined ? "" : p.hh}" placeholder="год" style="flex:1">
      <input id="f-mi" type="number" min="0" max="59" inputmode="numeric" value="${p.mi === null || p.mi === undefined ? "" : p.mi}" placeholder="хв" style="flex:1"></div>
    <p class="tiny mute" style="margin-top:4px">Без часу Асцендент і будинки не рахуються, тож порівняння c3 для цієї людини випадає. Часовий пояс береться історичний для України автоматично.</p>
    <label class="f">Місце народження</label>
    <select id="f-city">${CITIES.map((c,i)=>`<option value="${i}" ${+p.city===i?"selected":""}>${c[0]}</option>`).join("")}</select>
    <label class="f" style="display:flex;gap:8px;align-items:flex-start;margin-top:14px">
      <input type="checkbox" id="f-cons" ${p.consent ? "checked" : ""} style="width:auto;margin-top:2px">
      <span style="color:var(--ink);font-weight:500;font-size:13px">Людина поінформована про мету спостереження і згодна на внесення її даних під кодом</span></label>
    <div class="row" style="margin-top:14px;gap:8px">
      <button class="btn" id="f-ok" style="flex:1">Зберегти</button>
      ${idx !== null ? `<button class="btn sec" id="f-chrono">😴 Сон</button><button class="btn sec" id="f-del">🗑</button>` : ""}
    </div>`);
  let sex = p.sex || "m";
  document.querySelectorAll("#f-sex [data-s]").forEach(b => b.onclick = () => {
    sex = b.dataset.s;
    document.querySelectorAll("#f-sex [data-s]").forEach(q => q.classList.toggle("on", q === b));
  });
  $("f-ok").onclick = () => {
    const d = +$("f-d").value, m = +$("f-m").value, y = +$("f-y").value;
    const hhRaw = $("f-hh").value.trim(), miRaw = $("f-mi").value.trim();
    if (!(d >= 1 && d <= 31) || !(y >= 1930 && y <= 2026)) { toast("Перевірте дату"); return; }
    if (d > new Date(y, m, 0).getDate()) { toast("У цьому місяці менше днів"); return; }
    if (!$("f-cons").checked) { toast("Без згоди вносити дані не можна"); return; }
    const ci = +$("f-city").value;
    const rec = { code: $("f-code").value.trim() || nextCode(), rel: $("f-rel").value.trim(), sex,
      d, m, y, hh: hhRaw === "" ? null : Math.max(0, Math.min(23, +hhRaw)),
      mi: hhRaw === "" ? null : Math.max(0, Math.min(59, +miRaw || 0)),
      city: ci, lat: CITIES[ci][1], lon: CITIES[ci][2], consent: true,
      chrono: (idx !== null ? p.chrono : null) || null };
    if (idx === null) PARTS.push(rec); else PARTS[idx] = rec;
    saveAll(); closeSheet(); render(); toast("Збережено");
  };
  if (idx !== null) {
    $("f-chrono").onclick = () => chronoForm(idx);
    $("f-del").onclick = () => {
      if (!sure("del" + idx, "видалити учасника")) return;
      BLIND = BLIND.filter(b => b.pid !== PARTS[idx].code);
      PARTS.splice(idx, 1); saveAll(); closeSheet(); render();
    };
  }
}

/* ---------- sleep and shift questionnaire ---------- */
function chronoForm(idx) {
  const p = PARTS[idx], c = p.chrono || { workDays: 5, shift: "day", shiftYears: 0 };
  const sc = c.scales || {};
  openSheet("😴 Сон і зміни — " + esc(p.code), `
    <p class="small mute">Хронотип рахується з реального часу сну, а не з балів анкети. Відповідайте за типовий останній місяць.</p>
    <label class="f">Робочі дні: коли лягаєте / скільки засинаєте / коли встаєте</label>
    <div class="row"><input id="c-wb" value="${esc(c.wBed||"")}" placeholder="23:00" style="flex:1">
      <input id="c-wl" type="number" inputmode="numeric" value="${c.wLat??15}" placeholder="хв" style="flex:.7">
      <input id="c-ww" value="${esc(c.wWake||"")}" placeholder="06:30" style="flex:1"></div>
    <label class="f">Вільні дні: те саме</label>
    <div class="row"><input id="c-fb" value="${esc(c.fBed||"")}" placeholder="00:30" style="flex:1">
      <input id="c-fl" type="number" inputmode="numeric" value="${c.fLat??15}" placeholder="хв" style="flex:.7">
      <input id="c-fw" value="${esc(c.fWake||"")}" placeholder="09:00" style="flex:1"></div>
    <label class="f">Робочих днів на тиждень</label>
    <input id="c-wd" type="number" min="0" max="7" inputmode="numeric" value="${c.workDays??5}">
    <label class="f">Характер роботи</label>
    <select id="c-sh">${SHIFT_KINDS.map(s=>`<option value="${s.id}" ${c.shift===s.id?"selected":""}>${s.t}</option>`).join("")}</select>
    <label class="f">Стаж змінної роботи, років</label>
    <input id="c-sy" type="number" min="0" max="60" inputmode="numeric" value="${c.shiftYears??0}">
    ${SCALES.map(s=>`<label class="f">${s.t} — 1 ${s.lo}, 5 ${s.hi}</label>
      <div class="seg" data-sc="${s.id}">${[1,2,3,4,5].map(v=>`<button data-v="${v}" class="${+sc[s.id]===v?"on":""}">${v}</button>`).join("")}</div>`).join("")}
    <div id="c-prev" class="small mute" style="margin:10px 0"></div>
    <button class="btn" id="c-ok" style="margin-top:4px">Зберегти анкету</button>`);
  const picked = Object.assign({}, sc);
  document.querySelectorAll("#sh-b [data-sc]").forEach(g => g.querySelectorAll("[data-v]").forEach(b => b.onclick = () => {
    picked[g.dataset.sc] = +b.dataset.v;
    g.querySelectorAll("[data-v]").forEach(q => q.classList.toggle("on", q === b));
  }));
  const collect = () => ({ wBed:$("c-wb").value.trim(), wLat:+$("c-wl").value||0, wWake:$("c-ww").value.trim(),
    fBed:$("c-fb").value.trim(), fLat:+$("c-fl").value||0, fWake:$("c-fw").value.trim(),
    workDays:+$("c-wd").value||0, shift:$("c-sh").value, shiftYears:+$("c-sy").value||0, scales:picked });
  const preview = () => {
    const r = chronotype(collect());
    $("c-prev").innerHTML = r
      ? `Середина сну з поправкою <b style="color:var(--gold2)">${minToHHMM(r.msfsc)}</b> — ${r.band} хронотип · соціальний джетлаг ${(r.socialJetlag/60).toFixed(1)} год · сон у робочі ${(r.W.dur/60).toFixed(1)} год, у вільні ${(r.F.dur/60).toFixed(1)} год`
      : "Заповніть час сну у форматі 23:00, щоб порахувати хронотип.";
  };
  ["c-wb","c-wl","c-ww","c-fb","c-fl","c-fw","c-wd"].forEach(id => { $(id).oninput = preview; });
  preview();
  $("c-ok").onclick = () => {
    const c2 = collect();
    if (!chronotype(c2)) { toast("Перевірте час сну — потрібен формат 23:00"); return; }
    PARTS[idx].chrono = c2; saveAll(); closeSheet(); render(); toast("Анкету збережено");
  };
}

/* ---------- profile ---------- */
let CURP = 0;
function viewProfile() {
  if (!PARTS.length) return `<div class="card"><h2>◈ Профіль</h2><p class="small">Спершу внесіть учасника.</p></div>`;
  if (CURP >= PARTS.length) CURP = 0;
  const p = PARTS[CURP], P = profOf(p);
  const ch = p.chrono ? chronotype(p.chrono) : null;
  const ph = birthPhotoperiod(recOf(p));
  const bio = P.B;
  return `
  <div class="prof" style="margin-bottom:10px">${PARTS.map((q,i)=>`<button data-c="${i}" class="${i===CURP?"on":""}">${esc(q.code)}</button>`).join("")}</div>
  <div class="card"><h2>◈ ${esc(p.code)}</h2>
    <div class="small mute">${fmtDate(p.d,p.m,p.y)}${hasTime(p)?` о ${String(p.hh).padStart(2,"0")}:${String(p.mi).padStart(2,"0")}`:""} · ${CITIES[p.city][0]}</div></div>

  <div class="card"><h2>А · астрологія</h2>
    <div class="kv"><b>Сонце</b><span>${SIGNS[P.A.sun]}</span>
      <b>Місяць</b><span>${SIGNS[P.A.moon]}</span>
      ${P.A.asc!==null?`<b>Асцендент</b><span>${SIGNS[P.A.asc]}</span><b>MC</b><span>${SIGNS[P.A.mc]}</span>`:`<b>Асцендент</b><span class="mute">немає часу народження</span>`}
      <b>Стихії</b><span>${Object.keys(P.A.elements).map(k=>ELEM_UA[k]+" "+P.A.elements[k]).join(", ")}</span>
      <b>День тижня</b><span>${WEEKDAY_UA[P.A.weekday]} — ${PLANET_UA[P.A.weekdayRuler]}</span></div></div>

  <div class="card"><h2>Н · нумерологія</h2>
    <div class="kv"><b>Число дня</b><span>${P.N.birthday.v}</span>
      <b>Життєвий шлях</b><span>${P.N.lpParts.v} — обидва методи</span>
      <b>Особливе число</b><span>${P.N.masterDigits||P.N.karmicDigits||"немає"} (усі цифри) · ${P.N.masterParts||P.N.karmicParts||"немає"} (частинами)</span></div>
    <p class="tiny mute">Підсумкова цифра в обох методах збігається завжди — це властивість дати за модулем 9. Розходиться лише ярлик особливого числа.</p></div>

  <div class="card"><h2>Б · біоритми на сьогодні</h2>
    <div class="kv">${Object.keys(BIO_CYCLES).map(k=>`<b>${BIO_UA[k]}</b><span>${bio.v[k]>=0?"+":""}${bio.v[k].toFixed(3)} · ${bio.phase[k]==="up"?"висхідна":bio.phase[k]==="down"?"спадна":"критична"}</span>`).join("")}
      <b>Днів від народження</b><span>${bio.days}</span></div>
    <p class="tiny mute">Математичний блок. Класична теорія 23-28-33 не має підтвердженої фізіологічної основи.</p></div>

  <div class="card"><h2>Х · хронобіологія</h2>
    ${ch ? `<div class="kv"><b>Хронотип</b><span>${minToHHMM(ch.msfsc)} — ${ch.band}</span>
      <b>Соціальний джетлаг</b><span>${(ch.socialJetlag/60).toFixed(1)} год</span>
      <b>Сон робочі / вільні</b><span>${(ch.W.dur/60).toFixed(1)} / ${(ch.F.dur/60).toFixed(1)} год</span>
      <b>Зміни</b><span>${(SHIFT_KINDS.find(s=>s.id===p.chrono.shift)||{t:"—"}).t}, стаж ${p.chrono.shiftYears} р.</span></div>`
      : `<p class="small mute">Анкета сну не заповнена.</p>`}
    <div class="kv" style="margin-top:6px"><b>Фотоперіод при народженні</b><span>${ph.hours.toFixed(1)} год світла, ${ph.seasonName}</span></div>
    <button class="btn sec sm" id="pr-chrono" style="margin-top:10px">${ch?"✎ Змінити анкету":"＋ Заповнити анкету сну"}</button></div>

  <div class="card"><h2>Перехресні порівняння</h2>
    ${Object.keys(CROSS).map(k=>{const v=P.cross[k];
      return `<div class="res"><span>${CROSS[k].t}</span><span class="n">${v===null?"—":v?"збіг":"розбіжність"}</span></div>`}).join("")}
    <p class="tiny mute" style="margin-top:8px">На одній людині це нічого не означає. Сенс з'являється лише в частоті по всій групі проти базового рівня.</p></div>`;
}
viewProfile.bind_ = () => {
  document.querySelectorAll("#v-profile [data-c]").forEach(b => b.onclick = () => { CURP = +b.dataset.c; render(); });
  const b = $("pr-chrono"); if (b) b.onclick = () => chronoForm(CURP);
};

/* ---------- blind test ---------- */
/* The pairing is fixed the first time a card is shown, so the test cannot be retried
   until a convenient decoy turns up. */
function hashCode(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function blindPending() { const done = new Set(BLIND.map(b => b.pid)); return PARTS.filter(p => !done.has(p.code)); }

function makePair(p) {
  const others = PARTS.filter(q => q.code !== p.code);
  if (!others.length) return null;
  const rnd = mulberry(hashCode(p.code + "|" + PARTS.length));
  const decoy = others[Math.floor(rnd() * others.length)];
  const realFirst = rnd() < 0.5;
  return { decoy, realFirst };
}

function viewBlind() {
  const pend = blindPending();
  const n = BLIND.length;
  if (PARTS.length < 2) return `<div class="card"><h2>◑ Сліпий тест</h2><p class="small">Потрібно щонайменше двоє учасників, щоб було з чим порівнювати.</p></div>`;
  if (!pend.length) return `<div class="card"><h2>◑ Сліпий тест</h2>
    <p class="small">Пройдено для всіх ${n} учасників. Результат — на вкладці «Аналіз».</p>
    <div class="prog"><i style="width:100%"></i></div>
    <button class="btn sec sm" id="bl-reset">Скинути відповіді</button></div>`;
  const p = pend[0];
  const pair = makePair(p);
  const real = portrait(profOf(p));
  const fake = portrait(profOf(pair.decoy));
  const A = pair.realFirst ? real : fake, B = pair.realFirst ? fake : real;
  return `
  <div class="card"><h2>◑ Сліпий тест</h2>
    <div class="prog"><i style="width:${n / PARTS.length * 100}%"></i></div>
    <div class="small mute">Пройдено ${n} із ${PARTS.length}</div>
    <p class="small" style="margin-top:10px">Нижче два описи. Один складений з дати народження учасника <b>${esc(p.code)}</b>${p.rel ? " (" + esc(p.rel) + ")" : ""}, другий — з дати іншої людини. Який із них краще пасує саме цій людині?</p>
    <p class="tiny mute">Відповідь не показується і не змінюється. Якщо жоден не пасує — все одно оберіть той, що ближчий: порожніх відповідей методика не передбачає.</p>
    <div class="ab">
      <button data-ch="A"><b>ОПИС А</b>${A.map(l => esc(l)).join("<br>")}</button>
      <button data-ch="B"><b>ОПИС Б</b>${B.map(l => esc(l)).join("<br>")}</button>
    </div></div>`;
}
viewBlind.bind_ = () => {
  const r = $("bl-reset");
  if (r) r.onclick = () => { if (!sure("blreset", "скинути всі відповіді сліпого тесту")) return; BLIND = []; REVEAL = false; saveAll(); render(); };
  document.querySelectorAll("#v-blind [data-ch]").forEach(b => b.onclick = () => {
    const pend = blindPending(); if (!pend.length) return;
    const p = pend[0], pair = makePair(p);
    const chosenIsReal = (b.dataset.ch === "A") === pair.realFirst;
    BLIND.push({ pid: p.code, decoy: pair.decoy.code, hit: chosenIsReal, at: Date.now() });
    saveAll(); toast("Записано"); render();
  });
};

/* ---------- analysis ---------- */
function groupEta2(groups, vals) {
  const gm = {}, n = vals.length;
  const mean = vals.reduce((a, b) => a + b, 0) / n;
  groups.forEach((g, i) => { (gm[g] = gm[g] || []).push(vals[i]); });
  let ssb = 0, sst = 0;
  vals.forEach(v => { sst += (v - mean) ** 2; });
  for (const g in gm) { const m = gm[g].reduce((a, b) => a + b, 0) / gm[g].length; ssb += gm[g].length * (m - mean) ** 2; }
  return sst ? ssb / sst : 0;
}

function viewAnalysis() {
  const withChart = PARTS.length;
  if (withChart < 2) return `<div class="card"><h2>∑ Аналіз</h2><p class="small">Замало даних.</p></div>`;
  const pend = blindPending().length;
  const locked = pend > 0 && !REVEAL;

  /* cross-comparison rates across the cohort */
  const profs = PARTS.map(p => profOf(p));
  const rows = [];
  const ps = [];
  HYP.filter(h => h.id !== "blind").forEach(h => {
    let k = 0, n = 0;
    profs.forEach(P => { const v = P.cross[h.id]; if (v === null || v === undefined) return; n++; if (v) k++; });
    if (!n) return;
    const t = binomTest(k, n, h.base);
    rows.push({ h, t }); ps.push(t.p);
  });
  const adj = holm(ps);
  rows.forEach((r, i) => { r.adj = adj[i]; });

  /* blind test */
  const bk = BLIND.filter(b => b.hit).length, bn = BLIND.length;
  const bt = bn ? binomTest(bk, bn, 0.5) : null;

  /* chronobiology */
  const ch = PARTS.map(p => p.chrono && chronotype(p.chrono)).filter(Boolean);
  let chronoBlock = `<p class="small mute">Анкета сну ще не заповнена ні для кого.</p>`;
  if (ch.length >= 3) {
    const msf = ch.map(c => c.msfsc), sjl = ch.map(c => c.socialJetlag / 60);
    const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
    const idx = PARTS.map((p, i) => p.chrono && chronotype(p.chrono) ? i : -1).filter(i => i >= 0);
    const health = idx.map(i => (PARTS[i].chrono.scales || {}).health).map(v => +v || 0);
    const quality = idx.map(i => (PARTS[i].chrono.scales || {}).sleepQ).map(v => +v || 0);
    const okH = health.every(v => v > 0), okQ = quality.every(v => v > 0);
    const r1 = okH ? permTest(sjl, health, (a, b) => pearson(a, b), 5000) : null;
    const r2 = okQ ? permTest(sjl, quality, (a, b) => pearson(a, b), 5000) : null;
    const sunEl = idx.map(i => ELEM[profOf(PARTS[i]).A.sun % 4]);
    const lp = idx.map(i => String(profOf(PARTS[i]).N.lpParts.v));
    const e1 = permTest(sunEl, msf, (g, v) => groupEta2(g, v), 5000);
    const e2 = permTest(lp, msf, (g, v) => groupEta2(g, v), 5000);
    chronoBlock = `
      <div class="res"><span>Середина сну з поправкою, середня</span><span class="n">${minToHHMM(mean(msf))}</span></div>
      <div class="res"><span>Соціальний джетлаг, середній</span><span class="n">${mean(sjl).toFixed(1)} год</span>
        <small>понад 2 години вважають вираженим</small></div>
      ${r1 ? `<div class="res"><span>Джетлаг ↔ самооцінка здоров'я</span><span class="n ${r1.p<0.05?"sig":"nsig"}">r = ${r1.obs.toFixed(2)}, p = ${r1.p.toFixed(3)}</span></div>` : ""}
      ${r2 ? `<div class="res"><span>Джетлаг ↔ якість сну</span><span class="n ${r2.p<0.05?"sig":"nsig"}">r = ${r2.obs.toFixed(2)}, p = ${r2.p.toFixed(3)}</span></div>` : ""}
      <div class="res"><span>Стихія Сонця пояснює хронотип</span><span class="n ${e1.p<0.05?"sig":"nsig"}">η² = ${e1.obs.toFixed(3)}, p = ${e1.p.toFixed(3)}</span>
        <small>це і є головне питання: чи додає символіка щось понад хронотип</small></div>
      <div class="res"><span>Число життєвого шляху пояснює хронотип</span><span class="n ${e2.p<0.05?"sig":"nsig"}">η² = ${e2.obs.toFixed(3)}, p = ${e2.p.toFixed(3)}</span></div>`;
  }

  return `
  <div class="card"><h2>∑ Сліпий тест</h2>
    ${locked
      ? `<div class="lock">Результат закрито, поки тест не пройдено для всіх. Лишилося ${pend}. Якщо подивитися зараз, решта відповідей перестане бути сліпою.
         <div style="margin-top:8px"><button class="btn sec sm" id="an-reveal">Усе одно показати</button></div></div>`
      : bn ? `<div class="res"><span>Влучань</span><span class="n">${bk} з ${bn} — ${pct(bt.rate)}</span>
          <small>випадковий рівень 50% · потрібно ${critical(bn, 0.5)} влучань</small></div>
        <div class="res"><span>Точний біноміальний тест</span><span class="n ${bt.p<0.05?"sig":"nsig"}">p = ${bt.p.toFixed(4)}</span></div>
        <div class="res"><span>95% довірчий інтервал</span><span class="n">${pct(bt.ci[0])} – ${pct(bt.ci[1])}</span></div>
        <p class="small" style="margin-top:8px">${bt.p < 0.05
          ? "Частка влучань перевищує випадковість. Перед висновком переконайтеся, що жодна відповідь не ставилася після перегляду результату."
          : "Частка влучань не відрізняється від випадкової. Для цієї вибірки це означає, що сильного зв'язку немає; слабкий на такій кількості не видно."}</p>`
      : `<p class="small mute">Відповідей ще немає.</p>`}</div>

  <div class="card"><h2>∑ Перехресні збіги проти випадковості</h2>
    ${rows.length ? rows.map(r => `<div class="res"><span>${r.h.t}</span>
      <span class="n ${r.adj<0.05?"sig":"nsig"}">${r.t.k}/${r.t.n} — ${pct(r.t.rate)}</span>
      <small>базовий рівень ${pct(r.h.base)} · p = ${r.t.p.toFixed(3)} · після поправки на ${rows.length} порівнянь p = ${r.adj.toFixed(3)}</small></div>`).join("")
      : `<p class="small mute">Немає даних.</p>`}
    <p class="tiny mute" style="margin-top:8px">Базові рівні пораховані повним перебором усіх реальних дат 1940–2010. Перевищення базового рівня — єдине, що тут щось означає.</p></div>

  <div class="card"><h2>∑ Хронобіологія</h2>${chronoBlock}</div>

  <div class="card"><h2>⬇ Дані</h2>
    <p class="small">Знеособлена таблиця з усіма змінними для зовнішнього аналізу.</p>
    <button class="btn" id="an-exp">Зберегти CSV</button></div>`;
}
viewAnalysis.bind_ = () => {
  const r = $("an-reveal");
  if (r) r.onclick = () => { if (!sure("reveal", "розкрити результат достроково")) return; REVEAL = true; saveAll(); render(); };
  const e = $("an-exp"); if (e) e.onclick = exportCSV;
};

/* ---------- method and pre-registration ---------- */
function viewMethod() {
  return `
  <div class="card"><h2>⌕ Що саме перевіряється</h2>
    <p class="small">Три системи рахуються з однієї дати народження, тому їхня взаємна узгодженість є властивістю календаря, а не людини. Єдине, що тут щось означає — перевищення базового рівня, порахованого на всіх реальних датах.</p>
    <div class="tw"><table class="t"><tr><th>Порівняння</th><th>Базовий рівень</th><th>Треба з 50</th></tr>
      ${HYP.map(h => `<tr><td>${h.t}</td><td><b style="color:var(--gold2)">${pct(h.base)}</b></td><td>${critical(50, h.base)}</td></tr>`).join("")}
    </table></div>
    <p class="tiny mute">Базові рівні — повний перебір 25 933 реальних днів 1940–2010; для Асцендента ще й 90 584 карт на різні моменти доби.</p></div>

  <div class="card"><h2>⚯ Таблиця відповідностей чисел і планет</h2>
    <p class="small">Саме через цю таблицю рахуються порівняння c1, c2 і c3. Вона оголошена, а не виведена: у різних езотеричних шкіл вона різна, і заміна таблиці змінює всі результати разом із базовими рівнями.</p>
    <div class="tw"><table class="t"><tr><th>Число</th><th>Планета</th><th>Бере участь</th></tr>
      ${[1,2,3,4,5,6,7,8,9].map(n => {
        const pl = Object.keys(PLANET_NUM).find(k => PLANET_NUM[k] === n);
        const modern = pl === "ur" || pl === "ne";
        const used = SIGN_RULER.includes(pl) || WEEKDAY_RULER.includes(pl);
        return `<tr><td><b style="color:var(--gold2)">${n}</b></td>
          <td>${PLANET_UA[pl]}${modern ? "<sup>*</sup>" : ""}</td>
          <td class="${used ? "" : "mute"}">${used ? "так" : "ніколи"}</td></tr>`;
      }).join("")}
    </table></div>
    <p class="tiny mute"><sup>*</sup> Уран і Нептун — сучасні відповідності, яких класична традиція не знала.</p>
    <div class="warn">Наслідок, який треба мати на увазі: управителями днів тижня і знаків є лише сім класичних планет, тому числа <b>4</b> і <b>7</b> астрологічна сторона не видає ніколи. Людина з числом життєвого шляху 4 або 7 не може дати збіг у c2 і c3 у принципі — а це <b>22,2%</b> усіх дат. У базових рівнях це вже враховано, але при тлумаченні про це треба пам'ятати.</div>
    <p class="small">Джерело таблиці: ${esc(PLANET_NUM_SOURCE)}.</p></div>

  <div class="card"><h2>⚑ Фіксація гіпотез</h2>
    ${STUDY.locked
      ? `<div class="good">Гіпотези зафіксовано ${new Date(STUDY.lockedAt).toLocaleDateString("uk-UA")}. Перелік змінити не можна — саме це й робить результат придатним для трактування.</div>
         <div class="tagrow">${STUDY.chosen.map(id => `<span class="pill gold">${esc((HYP.find(h => h.id === id) || {}).t || id)}</span>`).join("")}</div>
         ${STUDY.note ? `<p class="small"><b>Нотатка:</b> ${esc(STUDY.note)}</p>` : ""}`
      : `<p class="small">Оберіть порівняння, які заявляєте заздалегідь, і зафіксуйте їх <b>до</b> внесення даних. Усе, що перевірите понад цей перелік, буде пошуковим і потребуватиме окремої перевірки на новій групі.</p>
         <div class="chips" id="m-pick">${HYP.map(h => `<button data-h="${h.id}" class="${STUDY.chosen.includes(h.id) ? "on" : ""}">${esc(h.t)}</button>`).join("")}</div>
         <label class="f">Нотатка до протоколу (необов'язково)</label>
         <textarea id="m-note" rows="2" placeholder="кого включаємо, як набираємо">${esc(STUDY.note || "")}</textarea>
         <button class="btn" id="m-lock" style="margin-top:10px">🔒 Зафіксувати гіпотези</button>`}</div>

  <div class="card"><h2>◆ Що вже доведено розрахунком</h2>
    <p class="small"><b>Два методи числа життєвого шляху ніколи не розходяться.</b> Перевірено на 47 847 датах від 1900 до 2030: підсумкова цифра збігається у 100% випадків, бо обидва методи дають дату за модулем 9. Розходиться лише ярлик особливого числа — у 34,6% дат. Отже суперечка шкіл стосується назви, а не числа.</p>
    <p class="small"><b>Стихія й число життєвого шляху збігаються у чверті випадків просто так.</b> Базовий рівень 24,99% — це наслідок того, що дев'ять чисел поділено на чотири групи, а не ознака зв'язку.</p></div>

  <div class="card"><h2>△ Обмеження, які треба назвати в будь-якому звіті</h2>
    ${ul([
      "Оцінювач знає учасників особисто, тому сліпий вибір із двох описів — єдина частина, захищена від упередження.",
      "Вибірка нераптова: родичі, знайомі й колеги схожі між собою за віком, фахом і способом життя.",
      "На 50 учасниках видно лише сильний зв'язок. Відсутність результату не доводить відсутності зв'язку.",
      "Класичні біоритми 23-28-33 не мають підтвердженої фізіологічної основи й присутні тут як математичний блок.",
      "Планетарно-числова таблиця — одна з кількох езотеричних; збіг, отриманий через неї, почасти закладений у саму таблицю.",
      "Дані не можна використовувати для діагностики, оцінки ризику хвороб чи призначення лікування."
    ])}</div>

  <div class="card"><h2>🔒 Дані й згода</h2>
    <p class="small">Імена не вносяться — лише коди. Усе зберігається на цьому пристрої й нікуди не надсилається. Згода кожного учасника відмічається у його картці. Для публікації результатів потрібне погодження етичної комісії — внутрішнє спостереження його не замінює.</p>
    <button class="btn sec sm" id="m-wipe">🗑 Стерти всі дані дослідження</button></div>`;
}
viewMethod.bind_ = () => {
  const pick = $("m-pick");
  if (pick) pick.querySelectorAll("[data-h]").forEach(b => b.onclick = () => {
    const id = b.dataset.h, i = STUDY.chosen.indexOf(id);
    if (i >= 0) STUDY.chosen.splice(i, 1); else STUDY.chosen.push(id);
    saveAll(); b.classList.toggle("on");
  });
  const l = $("m-lock");
  if (l) l.onclick = () => {
    if (!STUDY.chosen.length) { toast("Оберіть хоча б одне порівняння"); return; }
    if (PARTS.length) { if (!sure("lockLate", "зафіксувати, хоча дані вже вносяться")) return; }
    else if (!sure("lock", "зафіксувати перелік назавжди")) return;
    STUDY.note = ($("m-note") || {}).value || "";
    STUDY.locked = true; STUDY.lockedAt = Date.now();
    saveAll(); render(); toast("Гіпотези зафіксовано");
  };
  const w = $("m-wipe");
  if (w) w.onclick = () => {
    if (!sure("wipe", "стерти всі дані безповоротно")) return;
    PARTS = []; BLIND = []; REVEAL = false;
    STUDY = { locked: false, lockedAt: null, chosen: ["blind","c1","c2","c3","c4"], note: "" };
    saveAll(); render(); toast("Дані стерто");
  };
};

/* ---------- export ---------- */
function exportCSV() {
  if (!PARTS.length) { toast("Немає даних"); return; }
  const head = ["code","rel","sex","birth","time","place","lat","sun","moon","asc","dom_element","weekday_ruler",
    "birthday_num","life_path","special_digits","special_parts","photoperiod_h","season",
    "bio_phys","bio_emo","bio_intel","msfsc_min","chronotype","social_jetlag_h","sleep_work_h","sleep_free_h",
    "shift","shift_years","sleepQ","sleepy","health","mood","recover","blind_hit","blind_decoy"];
  const q = v => { const s = String(v == null ? "" : v); return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const lines = [head.join(",")];
  PARTS.forEach(p => {
    const P = profOf(p), ch = p.chrono ? chronotype(p.chrono) : null, ph = birthPhotoperiod(recOf(p));
    const sc = (p.chrono && p.chrono.scales) || {};
    const b = BLIND.find(x => x.pid === p.code);
    lines.push([p.code, p.rel, p.sex, `${p.y}-${String(p.m).padStart(2,"0")}-${String(p.d).padStart(2,"0")}`,
      hasTime(p) ? `${String(p.hh).padStart(2,"0")}:${String(p.mi).padStart(2,"0")}` : "",
      CITIES[p.city][0], p.lat.toFixed(4),
      SIGNS[P.A.sun], SIGNS[P.A.moon], P.A.asc === null ? "" : SIGNS[P.A.asc],
      ELEM_UA[P.A.domElement], PLANET_UA[P.A.weekdayRuler],
      P.N.birthday.v, P.N.lpParts.v, P.N.masterDigits || P.N.karmicDigits || "", P.N.masterParts || P.N.karmicParts || "",
      ph.hours.toFixed(2), ph.seasonName,
      P.B.v.phys.toFixed(3), P.B.v.emo.toFixed(3), P.B.v.intel.toFixed(3),
      ch ? Math.round(ch.msfsc) : "", ch ? ch.band : "", ch ? (ch.socialJetlag/60).toFixed(2) : "",
      ch ? (ch.W.dur/60).toFixed(2) : "", ch ? (ch.F.dur/60).toFixed(2) : "",
      p.chrono ? p.chrono.shift : "", p.chrono ? p.chrono.shiftYears : "",
      sc.sleepQ || "", sc.sleepy || "", sc.health || "", sc.mood || "", sc.recover || "",
      b ? (b.hit ? 1 : 0) : "", b ? b.decoy : ""].map(q).join(","));
  });
  const txt = "\ufeff" + lines.join("\n");
  const name = `АНБ-дані-${new Date().toISOString().slice(0,10)}.csv`;
  const b64 = btoa(unescape(encodeURIComponent(txt)));
  const c = window.Capacitor, FS = c && c.Plugins && c.Plugins.Filesystem, SH = c && c.Plugins && c.Plugins.Share;
  if (c && c.isNativePlatform && c.isNativePlatform() && FS && SH) {
    FS.writeFile({ path: name, data: b64, directory: "CACHE" })
      .then(r => SH.share({ title: "Дані АНБ", url: r.uri, dialogTitle: "Зберегти таблицю" }))
      .then(() => toast("Передано"), e => toast(/cancel/i.test(String(e && e.message)) ? "Скасовано" : "Не вдалося"));
  } else {
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8;base64," + b64; a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 1500);
    toast("Збережено " + name);
  }
}

/* ---------- about ---------- */
function aboutSheet() {
  openSheet("ⓘ Про дослідження", `
    <p class="small"><b>АНБ-модель</b> — інструмент спостереження, а не калькулятор гороскопів. Версія: <span class="appver">веб-версія</span>.</p>
    <p class="small">Астрономічні положення рахуються на пристрої, з урахуванням історичного часового поясу України. Нумерологія — класичний метод, обидва варіанти числа життєвого шляху. Біоритми — математичний блок без фізіологічної основи. Хронобіологія — єдина частина з реальною доказовою базою.</p>
    <p class="small">Жоден показник не придатний для діагностики, оцінки ризику хвороб чи призначення лікування.</p>
    <button class="btn sec sm" id="ab-bk" style="margin-top:8px">💾 Резервна копія</button>`);
  const b = $("ab-bk"); if (b) b.onclick = () => { closeSheet(); if (window.bkUI) window.bkUI(); else toast("Копія доступна лише в Android-версії"); };
}

/* ---------- init ---------- */
document.querySelectorAll("nav.tabs button").forEach(b => b.onclick = () => go(b.dataset.v));
$("sh-x").onclick = closeSheet;
$("sheet").onclick = e => { if (e.target.id === "sheet") closeSheet(); };
$("b-about").onclick = aboutSheet;
document.addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });
if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
  window.Capacitor.Plugins.App.addListener("backButton", () => {
    if ($("sheet").classList.contains("on")) { closeSheet(); return; }
    if (VIEW !== "parts") { go("parts"); return; }
    window.Capacitor.Plugins.App.exitApp();
  });
}
render();
