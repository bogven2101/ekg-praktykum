/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const ul = a => `<ul class="l">${a.map(x => `<li>${x}</li>`).join("")}</ul>`;
const capf = s => String(s || "").charAt(0).toUpperCase() + String(s || "").slice(1);
/* Ukrainian plural of "число" after a count. */
const numWord = n => n === 1 ? "числа" : n < 5 ? "чисел" : "чисел";

const store = {
  get(k, d) { try { const v = localStorage.getItem("nu_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("nu_" + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem("nu_" + k); } catch (e) {} }
};

const MON = ["січень","лютий","березень","квітень","травень","червень","липень","серпень","вересень","жовтень","листопад","грудень"];
const MONG = ["січня","лютого","березня","квітня","травня","червня","липня","серпня","вересня","жовтня","листопада","грудня"];
const fmtDate = (d, m, y) => `${d} ${MONG[m - 1]} ${y}`;

/* Age in whole years on a given date. */
function ageOn(C, now) {
  let a = now.getFullYear() - C.y;
  const bd = new Date(now.getFullYear(), C.m - 1, C.d);
  if (now < bd) a--;
  return a;
}

/* ---------- profiles ---------- */
let PROF = store.get("prof", []);
let CUR = store.get("cur", 0);
const saveProf = () => { store.set("prof", PROF); store.set("cur", CUR); };
const curProf = () => PROF[CUR] || null;

/* Chart of the active profile, cached by its data. */
let _chart = null, _chartKey = "";
function chart() {
  const p = curProf();
  if (!p) return null;
  const k = [p.name, p.d, p.m, p.y].join("|");
  if (k !== _chartKey) { _chart = nuChart(p.name, p.d, p.m, p.y); _chartKey = k; }
  return _chart;
}

/* ---------- sheet ---------- */
function openSheet(title, html) {
  $("sh-t").innerHTML = title;
  $("sh-b").innerHTML = html;
  $("sheet").classList.add("on");
  $("sh-b").scrollTop = 0;
}
const closeSheet = () => $("sheet").classList.remove("on");

/* Two-tap confirmation: WebView dialogs are unreliable, so the button asks twice. */
let ARM = null;
function sure(key, label) {
  if (ARM === key) { ARM = null; return true; }
  ARM = key;
  toast(`Натисніть ще раз, щоб ${label}`);
  setTimeout(() => { if (ARM === key) ARM = null; }, 4000);
  return false;
}
let _toastT = null;
function toast(t) {
  let e = $("toast");
  if (!e) {
    e = document.createElement("div");
    e.id = "toast";
    e.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(88px + env(safe-area-inset-bottom));z-index:80;background:#1c2350;border:1px solid #ffffff22;color:#eceaf6;padding:10px 16px;border-radius:14px;font:600 13.5px Manrope,system-ui,sans-serif;box-shadow:0 8px 24px #0008;max-width:88vw;text-align:center";
    document.body.appendChild(e);
  }
  e.textContent = t;
  e.style.display = "block";
  clearTimeout(_toastT);
  _toastT = setTimeout(() => { e.style.display = "none"; }, 2600);
}

/* ---------- number badge and shared bits ---------- */
const badge = (x, cls) => `<div class="num ${cls || ""}">${x.v}</div>`;
const mark = x => (x.master ? `<span class="pill gold">майстер-число ${x.master}</span>` : "") +
                  (x.karmic ? `<span class="pill red">кармічне ${x.karmic}</span>` : "");

/* The chain of sums, shown as "28 → 1". */
const chainStr = x => x.chain.join(" → ");

function coreCard(v, extra) {
  const c = NU_CORE[v];
  if (!c) return "";
  return `<div class="row" style="align-items:flex-start;gap:12px"><div class="num">${c.n === "Одинадцять" ? 11 : c.n === "Двадцять два" ? 22 : v}</div>
    <div><b style="font-size:15.5px">${c.n} — ${c.t}</b><div class="small mute" style="margin-top:2px">${c.e}</div></div></div>
    <p class="small" style="margin-top:10px"><b>Сильний бік.</b> ${c.p}</p>
    <p class="small"><b>Тінь.</b> ${c.m}</p>${extra || ""}`;
}

/* ---------- profile chips ---------- */
function profChips() {
  if (!PROF.length) return "";
  return `<div class="prof" style="margin-bottom:10px">${PROF.map((p, i) =>
    `<button data-p="${i}" class="${i === CUR ? "on" : ""}">${esc(p.name.split(/\s+/)[0] || "Карта")}</button>`).join("")}
    <button data-p="new">＋</button></div>`;
}
function bindProf(root) {
  (root || document).querySelectorAll("[data-p]").forEach(b => b.onclick = () => {
    if (b.dataset.p === "new") { profForm(null); return; }
    CUR = +b.dataset.p; saveProf(); render();
  });
}

/* ---------- profile form ---------- */
function profForm(idx) {
  const p = idx === null ? { name: "", d: "", m: "", y: "" } : PROF[idx];
  openSheet(idx === null ? "＋ Нова карта" : "✎ Змінити карту", `
    <label class="f">Повне ім'я як у свідоцтві про народження</label>
    <input id="pf-name" value="${esc(p.name)}" placeholder="Прізвище Ім'я По батькові" autocomplete="off">
    <p class="tiny mute" style="margin-top:4px">Саме ім'я при народженні, а не теперішнє чи вживане. Якщо прізвище змінювалося, рахуйте за первісним.</p>
    <label class="f">Дата народження</label>
    <div class="row">
      <input id="pf-d" type="number" min="1" max="31" inputmode="numeric" value="${p.d || ""}" placeholder="день" style="flex:1">
      <select id="pf-m" style="flex:1.4">${MON.map((n, i) => `<option value="${i + 1}" ${+p.m === i + 1 ? "selected" : ""}>${n}</option>`).join("")}</select>
      <input id="pf-y" type="number" min="1900" max="2100" inputmode="numeric" value="${p.y || ""}" placeholder="рік" style="flex:1.1">
    </div>
    <div class="row" style="margin-top:14px;gap:8px">
      <button class="btn" id="pf-ok" style="flex:1">Зберегти</button>
      ${idx !== null ? `<button class="btn sec" id="pf-del">🗑</button>` : ""}
    </div>`);
  $("pf-ok").onclick = () => {
    const name = $("pf-name").value.trim();
    const d = +$("pf-d").value, m = +$("pf-m").value, y = +$("pf-y").value;
    if (nuParts(name).length < 1) { toast("Впишіть ім'я українськими літерами"); return; }
    if (!(d >= 1 && d <= 31) || !(y >= 1900 && y <= 2100)) { toast("Перевірте дату народження"); return; }
    const dim = new Date(y, m, 0).getDate();
    if (d > dim) { toast(`У цьому місяці ${dim} днів`); return; }
    const rec = { name, d, m, y };
    if (idx === null) { PROF.push(rec); CUR = PROF.length - 1; } else PROF[idx] = rec;
    saveProf(); _chartKey = ""; closeSheet(); render();
  };
  if (idx !== null) $("pf-del").onclick = () => {
    if (!sure("delprof" + idx, "видалити цю карту")) return;
    PROF.splice(idx, 1); if (CUR >= PROF.length) CUR = Math.max(0, PROF.length - 1);
    saveProf(); _chartKey = ""; closeSheet(); render();
  };
}

/* ---------- navigation ---------- */
let VIEW = "today";
function render() {
  const fn = { today: viewToday, chart: viewChart, stages: viewStages, ref: viewRef, prod: viewProd }[VIEW];
  const el = $("v-" + VIEW);
  el.innerHTML = fn ? fn() : "";
  if (fn && fn.bind_) fn.bind_();
  bindProf(el);
  window.scrollTo(0, 0);
}
function go(v) {
  VIEW = v;
  document.querySelectorAll(".view").forEach(s => s.classList.toggle("on", s.id === "v-" + v));
  document.querySelectorAll("nav.tabs button").forEach(b => b.classList.toggle("on", b.dataset.v === v));
  render();
}

/* ---------- view: today ---------- */
function viewToday() {
  const now = new Date();
  const Y = now.getFullYear(), M = now.getMonth() + 1, D = now.getDate();
  const uni = nuUniversalDay(Y, M, D);
  const C = chart();
  let head = `<div class="card"><h2>☀ ${D} ${MONG[M - 1]} ${Y}</h2>
    <div class="row" style="gap:12px;align-items:center">${badge(uni, "t")}
      <div><b>День ${uni.v} для всіх</b><div class="small mute">${NU_PD[uni.v]}</div></div></div>
    <p class="tiny mute" style="margin-top:8px">Це загальне число доби: ${nuVal(M).v} (місяць) + ${nuVal(D).v} (день) + ${nuVal(nuDigits(Y)).v} (рік) = ${chainStr(uni)}.</p></div>`;

  if (!C) return head + `<div class="card"><h2>✦ Ваша карта</h2>
    <p class="small">Щоб побачити персональні числа — рік, місяць і день, — впишіть ім'я та дату народження.</p>
    <button class="btn" data-p="new" style="margin-top:4px">＋ Скласти карту</button></div>` + discCard();

  const py = nuPersonalYear(C.bf, Y), pm = nuPersonalMonth(py, M), pd = nuPersonalDay(py, M, D);
  const age = ageOn(C, now), st = nuStageAt(C.stages, age), si = C.stages.indexOf(st);
  const h = now.getHours(), band = NU_HOURS.findIndex(b => h >= b[0] && h < b[1]);
  const hourStage = band >= 0 && band < 3 ? C.stages[band] : null;

  return profChips() + head + `
  <div class="card"><h2>✦ ${esc(C.parts[1] || C.parts[0])} — сьогодні</h2>
    <div class="posrow" data-n="py"><div class="num">${py.v}</div><div><b>Персональний рік ${nuLabel(py)}</b><small>${NU_PY[py.master || py.v].split(".")[0]}.</small></div><div class="ch">›</div></div>
    <div class="posrow" data-n="pm"><div class="num sm t">${pm.v}</div><div><b>Місяць ${nuLabel(pm)}</b><small>${NU_PM[pm.v]}</small></div><div class="ch">›</div></div>
    <div class="posrow" data-n="pd"><div class="num sm t">${pd.v}</div><div><b>Ваш день ${nuLabel(pd)}</b><small>${NU_PD[pd.v]}</small></div><div class="ch">›</div></div>
  </div>
  <div class="card"><h2>⌛ Де ви зараз</h2>
    <div class="row" style="gap:12px;align-items:flex-start"><div class="num">${st.x.v}</div>
      <div><b>${si + 1}-й етап життя — число ${nuLabel(st.x)}</b>
      <div class="small mute">${st.to === null ? `з ${st.from} років і далі` : `${st.from}–${st.to} років`} · вам ${age}</div></div></div>
    <p class="small" style="margin-top:10px">${NU_STAGE[st.x.v]}</p>
    <p class="small"><b>Виклик цього періоду:</b> число ${C.challenges.all[si]}. ${NU_CHAL[C.challenges.all[si]].split(".")[0]}.</p>
    ${hourStage ? `<p class="tiny mute">Доба теж поділена між трьома першими етапами по 8 годин. Зараз, о ${String(h).padStart(2, "0")}:00, діє етап з числом ${hourStage.x.v}.</p>` : `<p class="tiny mute">Останній етап збігається з місячним ритмом, тому за годинами доби не розподіляється.</p>`}
    <button class="btn sec sm" id="t-stages" style="margin-top:8px">Усі етапи →</button></div>` + discCard();
}
viewToday.bind_ = () => {
  const C = chart(); if (!C) return;
  const now = new Date(), Y = now.getFullYear(), M = now.getMonth() + 1, D = now.getDate();
  const py = nuPersonalYear(C.bf, Y);
  const open = {
    py: () => openSheet(`✦ Персональний рік ${nuLabel(py)}`, coreCard(py.master || py.v,
      `<p class="small"><b>Цей рік для вас.</b> ${NU_PY[py.master || py.v]}</p>
       <p class="tiny mute">Рахунок: ${C.bf.dd.v} (день народження) + ${C.bf.mm.v} (місяць народження) + ${nuVal(nuDigits(Y)).v} (${Y}) = ${chainStr(py)}. Рік змінюється у ваш день народження.</p>`)),
    pm: () => { const pm = nuPersonalMonth(py, M); openSheet(`✦ Місяць ${nuLabel(pm)}`, coreCard(pm.v,
      `<p class="small"><b>Цей місяць.</b> ${NU_PM[pm.v]}</p>
       <p class="tiny mute">Рахунок: ${py.v} (персональний рік) + ${nuVal(M).v} (${MON[M - 1]}) = ${chainStr(pm)}.</p>`)); },
    pd: () => { const pd = nuPersonalDay(py, M, D); openSheet(`✦ Ваш день ${nuLabel(pd)}`, coreCard(pd.v,
      `<p class="small"><b>Цей день.</b> ${NU_PD[pd.v]}</p>
       <p class="tiny mute">Рахунок: ${nuVal(M).v} (місяць) + ${nuVal(D).v} (день) + ${py.v} (персональний рік) = ${chainStr(pd)}.</p>`)); }
  };
  document.querySelectorAll("#v-today [data-n]").forEach(e => e.onclick = () => open[e.dataset.n]());
  const b = $("t-stages"); if (b) b.onclick = () => go("stages");
};

const discCard = () => `<div class="disc">Нумерологія не є наукою й нічого не передбачає. Карта — це впорядкований привід подумати про себе; рішень про здоров'я, гроші чи стосунки на підставі чисел ухвалювати не варто.</div>`;

/* ---------- letter table of a name ---------- */
function letterStrip(part) {
  const rows = [...part.toUpperCase()].filter(ch => NU_NUM[ch] !== undefined)
    .map(ch => ({ ch, n: NU_NUM[ch], v: "АЕЄИІЇОУЮЯ".includes(ch) }));
  return `<div class="lt">${rows.map(r => `<span class="${r.v ? "v" : ""}">${r.ch}<u>${r.n}</u></span>`).join("")}</div>`;
}

/* ---------- intensification level versus the Ukrainian norm ---------- */
function intLevel(C, n) {
  const len = Object.values(C.counts).reduce((a, b) => a + b, 0) || 1;
  const exp = NU_BASE[n] * len / NU_BASE_LEN;
  const c = C.counts[n];
  if (c === 0 || c < exp * 0.5) return { k: "lo", exp, c };
  if (c > exp * 1.6) return { k: "hi", exp, c };
  return { k: "mid", exp, c };
}
const planeLvl = expr => NU_PLANE_LVL.find(l => expr >= l[0] && expr <= l[1]) || NU_PLANE_LVL[2];

/* ---------- view: chart ---------- */
function viewChart() {
  const C = chart();
  if (!C) return `<div class="card"><h2>✦ Моя карта</h2>
    <p class="small">Карта складається з двох джерел: повного імені при народженні та дати народження.</p>
    <button class="btn" data-p="new">＋ Скласти карту</button></div>` + discCard();

  const pos = [["force", C.bf.x], ["destiny", C.destiny.x], ["heart", C.heart.x], ["look", C.appearance.x], ["real", C.reality]];
  const len = Object.values(C.counts).reduce((a, b) => a + b, 0);
  const maxC = Math.max(...Object.values(C.counts), 1);
  const domPlane = [...C.planes].sort((a, b) => b.expr - a.expr)[0];

  return profChips() + `
  <div class="card"><h2>✦ ${esc(C.name)}</h2>
    <div class="small mute">Народження: ${fmtDate(C.d, C.m, C.y)} · ${C.parts.length} ${C.parts.length === 1 ? "частина" : C.parts.length < 5 ? "частини" : "частин"} імені, ${len} літер</div>
    <button class="btn sec sm" id="c-edit" style="margin-top:10px">✎ Змінити дані</button></div>

  <div class="card"><h2>◈ Головні числа</h2>
    ${pos.map(([k, x]) => `<div class="posrow" data-pos="${k}">
      <div class="num ${k === "heart" || k === "look" ? "t" : ""}">${x.v}</div>
      <div><b>${NU_POS[k].t} ${nuLabel(x)}</b><small>${NU_CORE[x.master || x.v].t} · ${NU_POS[k].src}</small></div>
      <div class="ch">›</div></div>`).join("")}
    <p class="tiny mute" style="margin-top:8px">Натисніть будь-яке число, щоб побачити тлумачення й розрахунок.</p></div>

  <div class="card"><h2>▦ Ім'я по літерах</h2>
    ${C.destiny.per.map((p, i) => `<h3>${esc(p.part)}</h3>${letterStrip(p.part)}
      <div class="small mute">усі літери ${chainStr(p.x)} · голосні ${chainStr(C.heart.per[i].x)} · приголосні ${chainStr(C.appearance.per[i].x)}</div>`).join("")}
    <p class="tiny mute" style="margin-top:8px">Бірюзовим позначено голосні. Кожна частина імені зводиться окремо, і лише потім суми додаються — так вимагає система.</p></div>

  <div class="card"><h2>◎ Плани вираження</h2>
    <div class="bars">${C.planes.map(p => { const lvl = planeLvl(p.expr), w = Math.min(100, p.expr / Math.max(1, len) * 260);
      return `<div class="barrow" data-plane="${p.id}" style="cursor:pointer"><span>${NU_PLANE_INFO[p.id].g}</span>
        <div><div class="bar ${lvl[2] === "сильний" || lvl[2] === "переважний" ? "hi" : ""}"><i style="width:${w}%"></i></div>
        <div class="tiny mute" style="margin-top:2px">${NU_PLANE_INFO[p.id].t} · ${lvl[2]} · підсумок ${nuLabel(p.x)}</div></div>
        <span style="text-align:right;font-weight:800">${p.expr}</span></div>`; }).join("")}</div>
    <p class="small"><b>Переважає ${NU_PLANE_INFO[domPlane.id].t.toLowerCase()}.</b> ${NU_PLANE_INFO[domPlane.id].d}</p></div>

  <div class="card"><h2>⁘ Повтори чисел в імені</h2>
    <div class="bars">${[1,2,3,4,5,6,7,8,9].map(n => { const L = intLevel(C, n);
      return `<div class="barrow" data-int="${n}" style="cursor:pointer"><span style="font-weight:800;color:var(--gold2)">${n}</span>
        <div><div class="bar ${L.k === "hi" ? "hi" : ""}"><i style="width:${C.counts[n] / maxC * 100}%"></i></div>
        <div class="tiny mute" style="margin-top:2px">${C.counts[n]} ${C.counts[n] === 1 ? "раз" : C.counts[n] >= 2 && C.counts[n] <= 4 ? "рази" : "разів"} · норма ${L.exp.toFixed(1)} · ${L.k === "hi" ? "більше за норму" : L.k === "lo" ? "менше за норму" : "у межах норми"}</div></div>
        <span style="text-align:right;font-weight:800">${C.counts[n]}</span></div>`; }).join("")}</div>
    <p class="tiny mute">Норма порахована на вибірці з 55 680 поєднань поширених українських прізвищ, імен і по батькові. Книжкові норми складені для англійських імен і для української не підходять.</p></div>

  <div class="card"><h2>⬢ До чого є хист</h2>
    ${NU_APT.map(a => { const s = a.nums.reduce((t, n) => t + C.counts[n], 0), e = a.nums.reduce((t, n) => t + NU_BASE[n] * len / NU_BASE_LEN, 0);
      const strong = s > e * 1.25;
      return `<div class="row" style="align-items:flex-start;gap:10px;padding:8px 0;border-bottom:1px solid #ffffff0d">
        <div class="num sm ${strong ? "" : "t"}" style="opacity:${strong ? 1 : .55}">${a.nums.join("")}</div>
        <div><b style="font-size:14.5px">${a.t} ${strong ? '<span class="pill gold">виражено</span>' : ""}</b>
        <div class="small mute">${a.d}</div></div></div>`; }).join("")}</div>

  <div class="card"><h2>⚑ Прихований виклик</h2>
    <div class="row" style="gap:12px;align-items:flex-start"><div class="num">${C.challenges.main}</div>
      <div><b>${NU_CHAL_KIND[C.challenges.kind].t} ${C.challenges.main}</b>
      <div class="small mute">${NU_CHAL_KIND[C.challenges.kind].d}</div></div></div>
    <p class="small" style="margin-top:10px">${NU_CHAL[C.challenges.main]}</p>
    <h3>За періодами життя</h3>
    <div class="tw"><table class="t"><tr><th>Період</th><th>Вік</th><th>Виклик</th></tr>
      ${C.stages.map((s, i) => `<tr><td>${i + 1}-й</td><td>${s.to === null ? s.from + "+" : s.from + "–" + s.to}</td><td><b>${C.challenges.all[i]}</b> ${esc(NU_CHAL[C.challenges.all[i]].split(".")[0])}</td></tr>`).join("")}</table></div>
    <p class="tiny mute">Рахунок: ${C.bf.dd.v} (день), ${C.bf.mm.v} (місяць), ${C.bf.yy.v} (рік); різниці — ${C.challenges.all.join(", ")}.</p></div>

  ${conclusion(C)}

  <div class="card"><h2>🖨 Карта на друк</h2>
    <p class="small">Повна карта з описами на аркуші А4 — щоб роздрукувати або надіслати.</p>
    <button class="btn" id="c-print">Зробити аркуш А4</button></div>` + discCard();
}
viewChart.bind_ = () => {
  const C = chart(); if (!C) return;
  const b = $("c-edit"); if (b) b.onclick = () => profForm(CUR);
  document.querySelectorAll("#v-chart [data-pos]").forEach(e => e.onclick = () => posSheet(C, e.dataset.pos));
  document.querySelectorAll("#v-chart [data-plane]").forEach(e => e.onclick = () => planeSheet(C, e.dataset.plane));
  document.querySelectorAll("#v-chart [data-int]").forEach(e => e.onclick = () => intSheet(C, +e.dataset.int));
  const p = $("c-print"); if (p) p.onclick = () => makeSheetA4(C);
  const cp = $("c-copy"); if (cp) cp.onclick = () => {
    const t = $("sum-txt").value;
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast("Висновок скопійовано"), () => toast("Не вдалося скопіювати"));
    else { const a = $("sum-txt"); a.style.display = "block"; a.select(); document.execCommand("copy"); a.style.display = "none"; toast("Висновок скопійовано"); }
  };
};

/* ---------- sheets for a position, a plane, a repeated number ---------- */
function posSheet(C, k) {
  const P = NU_POS[k];
  const x = { force: C.bf.x, destiny: C.destiny.x, heart: C.heart.x, look: C.appearance.x, real: C.reality }[k];
  const v = x.master || x.v;
  let calc = "";
  if (k === "force") calc = `${C.bf.dd.v} (день ${C.d}) + ${C.bf.mm.v} (місяць ${C.m}) + ${C.bf.yy.v} (рік ${C.y}) = ${chainStr(x)}`;
  else if (k === "real") calc = `${C.destiny.x.v} (число долі) + ${C.bf.x.v} (сила народження) = ${chainStr(x)}`;
  else {
    const per = { destiny: C.destiny.per, heart: C.heart.per, look: C.appearance.per }[k];
    calc = per.map(p => `${esc(p.part)} ${chainStr(p.x)}`).join(" · ") + ` → разом ${chainStr(x)}`;
  }
  openSheet(`${P.g} ${P.t} ${nuLabel(x)}`, `
    <p class="small mute">${P.d}</p>
    ${coreCard(v)}
    <h3 style="color:var(--gold2);margin-top:14px">Що це означає у цій позиції</h3>
    <p class="small">${P.x[v]}</p>
    ${x.karmic ? `<div class="warn">${NU_KARMIC[x.karmic]}</div>` : ""}
    ${mark(x)}
    <p class="tiny mute" style="margin-top:10px"><b>Розрахунок.</b> ${calc}</p>`);
}
function planeSheet(C, id) {
  const p = C.planes.find(q => q.id === id), I = NU_PLANE_INFO[id], lvl = planeLvl(p.expr);
  openSheet(`${I.g} ${I.t}`, `
    <p class="small mute">${I.d}</p>
    <div class="row" style="gap:12px;align-items:flex-start;margin:10px 0"><div class="num t">${p.expr}</div>
      <div><b>Вираженість ${lvl[2]}</b><div class="small mute">${lvl[3]}</div></div></div>
    <p class="small"><b>Підсумок плану — ${nuLabel(p.x)}.</b> ${NU_CORE[p.x.master || p.x.v].e}</p>
    <p class="tiny mute">Числа плану: ${I.nums}. У вашому імені ${p.parts.map(q => `${q.c} × ${q.n}`).join(" + ") || "їх немає"}${p.parts.length ? ` = ${chainStr(p.x)}` : ""}.</p>`);
}
function intSheet(C, n) {
  const L = intLevel(C, n);
  openSheet(`⁘ Число ${n} в імені — ${C.counts[n]} ${C.counts[n] === 1 ? "раз" : "разів"}`, `
    ${coreCard(n)}
    <h3 style="color:var(--gold2);margin-top:14px">Скільки його у вас</h3>
    <p class="small">${NU_INTENS[n][L.k]}</p>
    <p class="tiny mute">У вашому імені ${C.counts[n]}, середнє для українського ПІБ такої довжини — ${L.exp.toFixed(1)}.</p>`);
}

/* ---------- plain-language conclusion ---------- */
function conclusion(C) {
  const now = new Date(), Y = now.getFullYear();
  const age = ageOn(C, now), st = nuStageAt(C.stages, age), si = C.stages.indexOf(st);
  const py = nuPersonalYear(C.bf, Y);
  const len = Object.values(C.counts).reduce((a, b) => a + b, 0);
  const domPlane = [...C.planes].sort((a, b) => b.expr - a.expr)[0];
  const hi = [1,2,3,4,5,6,7,8,9].filter(n => intLevel(C, n).k === "hi");
  const lo = [1,2,3,4,5,6,7,8,9].filter(n => intLevel(C, n).k === "lo");
  const apt = NU_APT.filter(a => a.nums.reduce((t, n) => t + C.counts[n], 0) >
    a.nums.reduce((t, n) => t + NU_BASE[n] * len / NU_BASE_LEN, 0) * 1.25);
  const fv = C.bf.x.master || C.bf.x.v, dv = C.destiny.x.master || C.destiny.x.v;
  const hv = C.heart.x.master || C.heart.x.v, lv = C.appearance.x.master || C.appearance.x.v;
  const rv = C.reality.master || C.reality.v;
  const first = C.parts[1] || C.parts[0];

  const who = `Від народження ваше число — ${nuLabel(C.bf.x)}, ${NU_CORE[fv].t.toLowerCase()}: ${NU_CORE[fv].p.toLowerCase().replace(/\.$/, "")}. Завдання життя дає інше — ${nuLabel(C.destiny.x)}: ${NU_POS.destiny.x[dv].split(".")[0].replace(/^Ваше завдання — /, "").toLowerCase()}.`;
  const want = hv === lv
    ? `Те, чого ви хочете, і те, яким вас бачать, збігається — число ${nuLabel(C.heart.x)}. Ви майже не граєте ролі: люди бачать вас таким, який ви є всередині.`
    : `Усередині вас веде число ${nuLabel(C.heart.x)} — ${NU_POS.heart.x[hv].split(".")[0].toLowerCase()}. А ось бачать вас інакше, як число ${nuLabel(C.appearance.x)}: ${NU_POS.look.x[lv].split(".")[0].toLowerCase()}. Звідси й непорозуміння: від вас часто чекають не того, чого ви самі хочете.`;
  const made = `Найсильніше у вас ${NU_PLANE_INFO[domPlane.id].t.toLowerCase()} (${domPlane.expr} з ${len} літер).` +
    (hi.length ? ` Понад норму ${hi.length === 1 ? "повторюється число" : "повторюються числа"} ${hi.join(", ")} — ${hi.map(n => NU_CORE[n].t.toLowerCase()).join("; ")}.` : "") +
    (lo.length ? ` Бракує ${numWord(lo.length)} ${lo.join(", ")}: ці риси доводиться добирати свідомо.` : "");
  const chal = `${NU_CHAL_KIND[C.challenges.kind].t.toLowerCase()} — число ${C.challenges.main}. ${NU_CHAL[C.challenges.main]}`;
  const nowTxt = `Вам ${age}, іде ${si + 1}-й етап життя з числом ${nuLabel(st.x)} (${st.to === null ? "з " + st.from + " років і далі" : st.from + "–" + st.to + " років"}). ${NU_STAGE[st.x.v]} У ${Y} році ваше персональне число — ${nuLabel(py)}: ${NU_PY[py.master || py.v].toLowerCase()}`;
  const aptTxt = apt.length ? apt.map(a => a.t.toLowerCase()).join("; ") : "яскраво вираженого ухилу немає — багато залежить від вибору й обставин";
  const goal = `${NU_POS.real.x[rv]}`;

  const txt = [
    `НУМЕРОЛОГІЧНИЙ ВИСНОВОК — ${C.name}`,
    `Народження: ${fmtDate(C.d, C.m, C.y)}`,
    `Хто ви. ${who}`,
    `Чого хочете і яким вас бачать. ${want}`,
    `З чого зроблений характер. ${made}`,
    `Головна трудність. ${capf(chal)}`,
    `До чого є хист: ${aptTxt}.`,
    `Де ви зараз. ${nowTxt}`,
    `Куди все приходить. ${goal}`,
    `Нумерологія не є наукою й нічого не передбачає. Це впорядкований привід подумати про себе, не більше.`
  ].join("\n\n");

  return `<div class="card" style="border-color:#e7bd5c66;box-shadow:0 0 0 1px #e7bd5c33,0 8px 24px #0006">
    <h2>💬 Висновок простою мовою</h2>
    <p class="small"><b>Хто ви.</b> ${who}</p>
    <p class="small"><b>Чого хочете і яким вас бачать.</b> ${want}</p>
    <p class="small"><b>З чого зроблений характер.</b> ${made}</p>
    <p class="small"><b>Головна трудність.</b> ${capf(chal)}</p>
    <p class="small"><b>До чого є хист.</b> ${capf(aptTxt)}.</p>
    <p class="small"><b>Де ви зараз.</b> ${nowTxt}</p>
    <p class="small"><b>Куди все приходить.</b> ${goal}</p>
    <p class="tiny mute">Нумерологія не є наукою й нічого не передбачає. Це впорядкований привід подумати про себе, не більше.</p>
    <button class="btn sm sec" id="c-copy">📋 Копіювати висновок</button></div>
    <textarea id="sum-txt" style="display:none">${esc(txt)}</textarea>`;
}

/* ---------- view: stages ---------- */
function viewStages() {
  const C = chart();
  if (!C) return `<div class="card"><h2>⌛ Етапи життя</h2>
    <p class="small">Щоб побачити етапи й персональні роки, складіть карту.</p>
    <button class="btn" data-p="new">＋ Скласти карту</button></div>` + discCard();
  const now = new Date(), Y = now.getFullYear(), age = ageOn(C, now);
  const st = nuStageAt(C.stages, age);
  const years = [];
  for (let k = -2; k <= 9; k++) {
    const y = Y + k, a = y - C.y - (new Date(y, C.m - 1, C.d) > new Date(y, 11, 31) ? 1 : 0);
    years.push({ y, py: nuPersonalYear(C.bf, y), age: y - C.y });
  }
  return profChips() + `
  <div class="card"><h2>⌛ Чотири етапи життя</h2>
    <p class="small mute">Перший етап закінчується у ${36 - C.bf.x.v} років (36 мінус сила народження ${C.bf.x.v}), далі кожен триває дев'ять років.</p>
    <div class="tl">${C.stages.map((s, i) => `<div class="st ${s === st ? "now" : ""}">
      <div class="dot">${s.x.v}</div>
      <b>${i + 1}-й етап · число ${nuLabel(s.x)}${s === st ? " · зараз" : ""}</b>
      <div class="small mute">${s.to === null ? `з ${s.from} років і далі` : `${s.from}–${s.to} років`} · виклик ${C.challenges.all[i]}</div>
      <p class="small" style="margin:4px 0 0">${NU_STAGE[s.x.v]}</p></div>`).join("")}</div>
    <p class="tiny mute">Числа етапів: день+місяць, день+рік, сума перших двох, місяць+рік — усі зведені до однієї цифри.</p></div>

  <div class="card"><h2>✦ Персональні роки</h2>
    <div class="tw"><table class="t"><tr><th>Рік</th><th>Вік</th><th>Число</th><th>Що це за рік</th></tr>
      ${years.map(r => `<tr style="${r.y === Y ? "background:#e7bd5c14" : ""}">
        <td>${r.y === Y ? "<b>" + r.y + "</b>" : r.y}</td><td>${r.age}</td>
        <td><b style="color:var(--gold2)">${nuLabel(r.py)}</b></td>
        <td>${esc(NU_PY[r.py.master || r.py.v].split(".")[0])}</td></tr>`).join("")}</table></div>
    <p class="tiny mute">Персональний рік змінюється у день народження, а не 1 січня.</p></div>

  <div class="card"><h2>▦ Персональні місяці ${Y}</h2>
    <div class="tw"><table class="t"><tr><th>Місяць</th><th>Число</th><th>Чим добрий</th></tr>
      ${MON.map((n, i) => { const pm = nuPersonalMonth(nuPersonalYear(C.bf, Y), i + 1);
        return `<tr style="${i + 1 === now.getMonth() + 1 ? "background:#56d0c414" : ""}"><td>${capf(n)}</td>
        <td><b style="color:var(--gold2)">${nuLabel(pm)}</b></td><td>${esc(NU_PM[pm.v])}</td></tr>`; }).join("")}</table></div></div>` + discCard();
}

/* ---------- view: reference ---------- */
function viewRef() {
  return `<div class="card"><h2>⌕ Довідник</h2>
    <p class="small mute">Числа, таблиця літер і те, як усе це читається.</p></div>
  <div class="card"><h2>◆ Значення чисел</h2>
    ${[1,2,3,4,5,6,7,8,9,11,22].map(n => `<div class="posrow" data-core="${n}">
      <div class="num ${n > 9 ? "t" : ""}">${n}</div>
      <div><b>${NU_CORE[n].n} — ${NU_CORE[n].t}</b><small>${esc(NU_CORE[n].e.split(".")[0])}.</small></div>
      <div class="ch">›</div></div>`).join("")}</div>
  ${NU_REF.map(r => `<div class="card"><h2>${r.g} ${r.t}</h2>${r.b}</div>`).join("")}`;
}
viewRef.bind_ = () => {
  document.querySelectorAll("#v-ref [data-core]").forEach(e => e.onclick = () => {
    const n = +e.dataset.core;
    openSheet(`${NU_CORE[n].g} ${NU_CORE[n].n}`, coreCard(n, `<h3 style="color:var(--gold2);margin-top:14px">У різних позиціях карти</h3>` +
      ["force","destiny","heart","look","real"].map(k => NU_POS[k].x[n] ? `<p class="small"><b>${NU_POS[k].t}.</b> ${NU_POS[k].x[n]}</p>` : "").join("") +
      (NU_STAGE[n] ? `<p class="small"><b>Як етап життя.</b> ${NU_STAGE[n]}</p>` : "") +
      (NU_PY[n] ? `<p class="small"><b>Як персональний рік.</b> ${NU_PY[n]}</p>` : "")));
  });
  const abc = $("ref-abc");
  if (abc) {
    const cols = [[],[],[],[],[],[],[],[],[]];
    [..."АБВГДЕЄЖЗИІЙКЛМНОПРСТУФХЦЧШЩЬЮЯ"].forEach(ch => cols[NU_NUM[ch] - 1].push(ch));
    cols[NU_NUM["Г"] - 1].push("Ґ"); cols[NU_NUM["І"] - 1].push("Ї");
    abc.innerHTML = `<div class="abc">${cols.map((_, i) => `<div class="h">${i + 1}</div>`).join("")}
      ${cols.map(c => `<div class="c">${c.join("<br>")}</div>`).join("")}</div>`;
  }
  const km = $("ref-karm");
  if (km) km.innerHTML = Object.keys(NU_KARMIC).map(k => `<p class="small"><b>${k}.</b> ${NU_KARMIC[k]}</p>`).join("");
};

/* ---------- view: print and products ---------- */
let POOPT = store.get("poopt", { theme: "night", text: "dest", sizes: ["8x10"], jpg: true, pdf: true });
const savePo = () => store.set("poopt", POOPT);

function viewProd() {
  const C = chart();
  if (!C) return `<div class="card"><h2>🖨 Друк</h2>
    <p class="small">Щоб роздрукувати карту, спочатку складіть її.</p>
    <button class="btn" data-p="new">＋ Скласти карту</button></div>` + discCard();

  return profChips() + `
  <div class="card"><h2>📄 Аркуш А4</h2>
    <p class="small">Повна карта з описами на одній сторінці: головні числа, ім'я по літерах, плани, виклик, етапи й поточний рік. Готується як JPG і PDF у 200 dpi.</p>
    <button class="btn" id="p-a4">Зробити аркуш А4</button></div>

  <div class="card"><h2>🖼 Постер</h2>
    <p class="small">Оформлений постер із числом долі в центрі — для друку вдома або на продаж.</p>
    <label class="f">Оформлення</label>
    <div class="seg" id="p-theme">${Object.keys(PO_THEMES).map(k => `<button data-t="${k}" class="${POOPT.theme === k ? "on" : ""}">${PO_THEMES[k].n}</button>`).join("")}</div>
    <label class="f">Текст унизу</label>
    <div class="seg" id="p-text">
      <button data-x="dest" class="${POOPT.text === "dest" ? "on" : ""}">Про завдання життя</button>
      <button data-x="core" class="${POOPT.text === "core" ? "on" : ""}">Про саме число</button></div>
    <label class="f">Розміри</label>
    <div class="chips" id="p-sizes">${PO_SIZES.map(s => `<button data-s="${s.id}" class="${POOPT.sizes.includes(s.id) ? "on" : ""}">${s.n}</button>`).join("")}</div>
    <label class="f">Формати</label>
    <div class="chips" id="p-fmt">
      <button data-f="jpg" class="${POOPT.jpg ? "on" : ""}">JPG</button>
      <button data-f="pdf" class="${POOPT.pdf ? "on" : ""}">PDF</button></div>
    <div id="p-pv" style="margin:10px 0"></div>
    <div class="row" style="gap:8px"><button class="btn sec" id="p-prev" style="flex:1">👁 Показати</button>
      <button class="btn" id="p-make" style="flex:1">⬇ Зберегти</button></div>
    <p class="tiny mute" style="margin-top:6px">Великі розміри у 300 dpi готуються по одному й можуть зайняти кілька секунд.</p></div>

  <div class="card"><h2>🔷 Кулон</h2>
    <p class="small">Контур для лазерного різання: коло з отвором, число долі, ім'я та дата. Файл SVG у міліметрах.</p>
    <label class="f">Діаметр, мм</label>
    <input id="p-pd" type="number" min="18" max="60" value="${store.get("pdia", 30)}" inputmode="numeric">
    <button class="btn teal" id="p-pend" style="margin-top:10px">⬇ Зберегти SVG</button></div>

  <div class="card"><h2>🧲 Магніт</h2>
    <p class="small">Круглий кольоровий магніт із числом долі — друкується у 600 dpi.</p>
    <label class="f">Діаметр, мм</label>
    <input id="p-md" type="number" min="25" max="90" value="${store.get("mdia", 55)}" inputmode="numeric">
    <div id="p-mpv" style="margin:10px 0"></div>
    <div class="row" style="gap:8px"><button class="btn sec" id="p-mprev" style="flex:1">👁 Показати</button>
      <button class="btn teal" id="p-mag" style="flex:1">⬇ Зберегти</button></div></div>` + discCard();
}
viewProd.bind_ = () => {
  const C = chart(); if (!C) return;
  const nameBase = C.name.split(/\s+/).slice(0, 2).join(" ");

  const a4 = $("p-a4"); if (a4) a4.onclick = () => makeSheetA4(C);

  document.querySelectorAll("#p-theme [data-t]").forEach(b => b.onclick = () => {
    POOPT.theme = b.dataset.t; savePo();
    document.querySelectorAll("#p-theme [data-t]").forEach(q => q.classList.toggle("on", q === b));
  });
  document.querySelectorAll("#p-text [data-x]").forEach(b => b.onclick = () => {
    POOPT.text = b.dataset.x; savePo();
    document.querySelectorAll("#p-text [data-x]").forEach(q => q.classList.toggle("on", q === b));
  });
  document.querySelectorAll("#p-sizes [data-s]").forEach(b => b.onclick = () => {
    const id = b.dataset.s, i = POOPT.sizes.indexOf(id);
    if (i >= 0) { if (POOPT.sizes.length === 1) { toast("Лишіть хоча б один розмір"); return; } POOPT.sizes.splice(i, 1); }
    else POOPT.sizes.push(id);
    savePo(); b.classList.toggle("on");
  });
  document.querySelectorAll("#p-fmt [data-f]").forEach(b => b.onclick = () => {
    const f = b.dataset.f;
    if (POOPT[f] && !(f === "jpg" ? POOPT.pdf : POOPT.jpg)) { toast("Лишіть хоча б один формат"); return; }
    POOPT[f] = !POOPT[f]; savePo(); b.classList.toggle("on");
  });

  const prev = $("p-prev"); if (prev) prev.onclick = async () => {
    $("p-pv").innerHTML = '<div class="small mute">⏳ Малюю…</div>';
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const s = PO_SIZES.find(z => z.id === POOPT.sizes[0]) || PO_SIZES[0];
    const cv = await poRender(C, POOPT, s, 900);
    const im = new Image(); im.src = cv.toDataURL("image/jpeg", 0.9);
    im.style.cssText = "width:100%;max-width:420px;border-radius:10px;box-shadow:0 6px 22px #0007;display:block;margin:0 auto";
    $("p-pv").innerHTML = ""; $("p-pv").appendChild(im); cvFree(cv);
  };
  const make = $("p-make"); if (make) make.onclick = async () => {
    toast("Готую файли…");
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const files = [];
      for (const id of POOPT.sizes) {
        const s = PO_SIZES.find(z => z.id === id);
        await new Promise(r => setTimeout(r, 40));
        const cv = await poRender(C, POOPT, s);
        files.push(...cvFiles(cv, s.dpi, `Постер ${nameBase} ${s.id}`, s.w, s.h, { jpg: POOPT.jpg, pdf: POOPT.pdf }));
        cvFree(cv);
      }
      const how = await saveFiles(files, "Постер");
      toast(how === "cancelled" ? "Скасовано" : "Готово: " + files.length + " файл(ів)");
    } catch (e) { toast("Не вдалося: " + (e && e.message || e)); }
  };

  const pend = $("p-pend"); if (pend) pend.onclick = async () => {
    const dia = Math.max(18, Math.min(60, +$("p-pd").value || 30));
    store.set("pdia", dia);
    const svg = pendantSVG(C, dia);
    const b64 = btoa(unescape(encodeURIComponent(svg)));
    const how = await saveFiles([{ name: `Кулон ${nameBase} ${dia}мм.svg`, b64, type: "image/svg+xml" }], "Кулон");
    toast(how === "cancelled" ? "Скасовано" : "Готово");
  };

  const mprev = $("p-mprev"); if (mprev) mprev.onclick = async () => {
    $("p-mpv").innerHTML = '<div class="small mute">⏳ Малюю…</div>';
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const dia = Math.max(25, Math.min(90, +$("p-md").value || 55));
    const cv = drawMagnet(C, dia, 150);
    const im = new Image(); im.src = cv.toDataURL("image/png");
    im.style.cssText = "width:200px;max-width:70%;border-radius:50%;box-shadow:0 6px 22px #0007;display:block;margin:0 auto";
    $("p-mpv").innerHTML = ""; $("p-mpv").appendChild(im); cvFree(cv);
  };
  const mag = $("p-mag"); if (mag) mag.onclick = async () => {
    const dia = Math.max(25, Math.min(90, +$("p-md").value || 55));
    store.set("mdia", dia);
    toast("Готую магніт…");
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const cv = drawMagnet(C, dia, 600);
      const files = cvFiles(cv, 600, `Магніт ${nameBase} ${dia}мм`, dia / 25.4, dia / 25.4);
      cvFree(cv);
      const how = await saveFiles(files, "Магніт");
      toast(how === "cancelled" ? "Скасовано" : "Готово");
    } catch (e) { toast("Не вдалося: " + (e && e.message || e)); }
  };
};

/* ---------- about ---------- */
function aboutSheet() {
  openSheet("ⓘ Про застосунок", `
    <p class="small"><b>НУМЕРОЛОГІЯ: числа і долі</b> — класична нумерологія українською. Версія: <span class="appver">веб-версія</span>.</p>
    <p class="small">Система розрахунку відповідає класичній нумерології Джуно Джордан: число долі з імені, сила народження з дати, число серця з голосних, зовнішній вигляд з приголосних, плани вираження, прихований виклик та етапи життя.</p>
    <p class="small">Таблиця літер адаптована до українського алфавіту за тим самим принципом, що й у першоджерелі: літери за абеткою, числа 1–9 по колу, Ґ рахується як Г, Ї — як І.</p>
    <p class="small">Усі тлумачення написані спеціально для цього застосунку. Це не переклад жодної книжки.</p>
    <p class="small"><b>Дані</b> зберігаються лише на вашому пристрої й нікуди не надсилаються.</p>
    <div class="row" style="gap:8px;margin:12px 0">
      <button class="btn sec sm" id="ab-bk" style="flex:1">💾 Резервна копія</button>
      <button class="btn sec sm" id="ab-pr" style="flex:1">📄 Приватність</button></div>
    <div class="disc">Нумерологія не є наукою. Немає перевірених даних про те, що числа імені впливають на характер чи долю. Користуйтеся картою як приводом подумати, а не як підставою для рішень про здоров'я, гроші чи стосунки.</div>`);
  const b = $("ab-bk"); if (b) b.onclick = () => { closeSheet(); if (window.bkUI) window.bkUI(); else toast("Копія доступна лише в Android-версії"); };
  const p = $("ab-pr"); if (p) p.onclick = () => { location.href = "privacy.html"; };
}

/* ---------- init ---------- */
document.querySelectorAll("nav.tabs button").forEach(b => b.onclick = () => go(b.dataset.v));
$("sh-x").onclick = closeSheet;
$("sheet").onclick = e => { if (e.target.id === "sheet") closeSheet(); };
$("b-about").onclick = aboutSheet;
document.addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });

/* Android back button closes the sheet first, then steps back through the tabs. */
if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
  window.Capacitor.Plugins.App.addListener("backButton", () => {
    if ($("sheet").classList.contains("on")) { closeSheet(); return; }
    if (VIEW !== "today") { go("today"); return; }
    window.Capacitor.Plugins.App.exitApp();
  });
}

render();
