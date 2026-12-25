/* ---------- printable A4 chart, drawn on canvas ---------- */
const A4_DPI = 200, A4_W_IN = 8.27, A4_H_IN = 11.69;
const SHEET_FONT = '"Manrope",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
const SH_INK = "#1b1b24", SH_MUTE = "#5d6070", SH_GOLD = "#a9761a", SH_LINE = "#d8d3c6", SH_BG = "#fffdf7";

/* Break text into lines that fit maxW. */
function shWrap(ctx, t, maxW) {
  const out = [];
  for (const block of String(t).split("\n")) {
    let line = "";
    for (const w of block.split(" ")) {
      const s = line ? line + " " + w : w;
      if (ctx.measureText(s).width > maxW && line) { out.push(line); line = w; } else line = s;
    }
    out.push(line);
  }
  return out;
}

/* Keep only the first n sentences, so the page stays within one sheet. */
function shFirst(t, n) {
  const parts = String(t).split(/(?<=[.!?])\s+/);
  return parts.slice(0, n).join(" ");
}

function shPara(D, text, o) {
  o = o || {};
  const size = (o.size || 9.6) * D.s, lh = (o.lh || 1.42) * size;
  D.ctx.font = `${o.weight || 400} ${size}px ${SHEET_FONT}`;
  D.ctx.fillStyle = o.color || SH_INK;
  D.ctx.textAlign = o.align || "left";
  const x = o.align === "center" ? D.W / 2 : D.x + (o.indent || 0);
  for (const ln of shWrap(D.ctx, text, D.w - (o.indent || 0))) { D.y += lh; D.ctx.fillText(ln, x, D.y); }
  D.y += (o.gap === undefined ? 4 : o.gap) * D.s;
}

function shHead(D, t) {
  D.y += 9 * D.s;
  D.ctx.textAlign = "left";
  D.ctx.font = `800 ${11 * D.s}px ${SHEET_FONT}`;
  D.ctx.fillStyle = SH_GOLD;
  D.y += 11 * D.s;
  D.ctx.fillText(t.toUpperCase(), D.x, D.y);
  D.y += 4 * D.s;
  D.ctx.strokeStyle = SH_LINE; D.ctx.lineWidth = Math.max(1, 0.8 * D.s);
  D.ctx.beginPath(); D.ctx.moveTo(D.x, D.y); D.ctx.lineTo(D.x + D.w, D.y); D.ctx.stroke();
  D.y += 3 * D.s;
}

/* A gold ring with the number inside and a caption under it. */
function shNumCircle(ctx, cx, cy, r, label, caption, sub, s) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI);
  ctx.fillStyle = "#faf2df"; ctx.fill();
  ctx.lineWidth = Math.max(1.2, r * 0.06); ctx.strokeStyle = SH_GOLD; ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = SH_GOLD;
  let fs = r * 1.05;
  ctx.font = `800 ${fs}px ${SHEET_FONT}`;
  while (ctx.measureText(label).width > r * 1.5) { fs *= 0.9; ctx.font = `800 ${fs}px ${SHEET_FONT}`; }
  ctx.fillText(label, cx, cy + fs * 0.03);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = SH_INK; ctx.font = `700 ${8.4 * s}px ${SHEET_FONT}`;
  ctx.fillText(caption, cx, cy + r + 11 * s);
  if (sub) { ctx.fillStyle = SH_MUTE; ctx.font = `500 ${7.4 * s}px ${SHEET_FONT}`; ctx.fillText(sub, cx, cy + r + 20 * s); }
  ctx.restore();
}

/* Letters of one name part with their numbers under them. */
function shLetters(D, part) {
  const rows = [...part.toUpperCase()].filter(ch => NU_NUM[ch] !== undefined)
    .map(ch => ({ ch, n: NU_NUM[ch], v: "АЕЄИІЇОУЮЯ".includes(ch) }));
  const cw = 15 * D.s, ch = 20 * D.s;
  let x = D.x, y = D.y + 2 * D.s;
  D.ctx.textAlign = "center";
  for (const r of rows) {
    if (x + cw > D.x + D.w) { x = D.x; y += ch + 3 * D.s; }
    D.ctx.fillStyle = r.v ? "#eef7f4" : "#f4f2ec";
    D.ctx.strokeStyle = r.v ? "#8bbdb4" : SH_LINE;
    D.ctx.lineWidth = Math.max(1, 0.7 * D.s);
    D.ctx.beginPath(); D.ctx.roundRect(x, y, cw - 2 * D.s, ch, 3 * D.s); D.ctx.fill(); D.ctx.stroke();
    D.ctx.fillStyle = SH_INK; D.ctx.font = `700 ${8.6 * D.s}px ${SHEET_FONT}`;
    D.ctx.fillText(r.ch, x + (cw - 2 * D.s) / 2, y + 9 * D.s);
    D.ctx.fillStyle = r.v ? "#2f7d70" : SH_MUTE; D.ctx.font = `600 ${7 * D.s}px ${SHEET_FONT}`;
    D.ctx.fillText(String(r.n), x + (cw - 2 * D.s) / 2, y + 17 * D.s);
    x += cw;
  }
  D.y = y + ch + 4 * D.s;
  D.ctx.textAlign = "left";
}

/* Simple table with right-aligned last column. */
function shTable(D, head, rows, frac) {
  const s = D.s, lh = 13 * s;
  const cols = frac.map(f => f * D.w);
  const xs = cols.reduce((a, c, i) => (a.push(i ? a[i - 1] + cols[i - 1] : D.x), a), []);
  D.ctx.textAlign = "left";
  D.ctx.font = `700 ${8.4 * s}px ${SHEET_FONT}`; D.ctx.fillStyle = SH_GOLD;
  D.y += lh; head.forEach((h, i) => D.ctx.fillText(h, xs[i], D.y));
  D.y += 3 * s;
  D.ctx.strokeStyle = SH_LINE; D.ctx.lineWidth = Math.max(1, 0.7 * s);
  D.ctx.beginPath(); D.ctx.moveTo(D.x, D.y); D.ctx.lineTo(D.x + D.w, D.y); D.ctx.stroke();
  for (const r of rows) {
    D.ctx.font = `400 ${8.6 * s}px ${SHEET_FONT}`;
    const wrapped = r.map((cell, i) => { D.ctx.font = `${i === 0 ? 700 : 400} ${8.6 * s}px ${SHEET_FONT}`; return shWrap(D.ctx, String(cell), cols[i] - 6 * s); });
    const h = Math.max(...wrapped.map(w => w.length)) * (8.6 * s * 1.35);
    let yy = D.y;
    wrapped.forEach((w, i) => {
      D.ctx.font = `${i === 0 ? 700 : 400} ${8.6 * s}px ${SHEET_FONT}`;
      D.ctx.fillStyle = i === 0 ? SH_INK : SH_MUTE;
      let y2 = yy;
      for (const ln of w) { y2 += 8.6 * s * 1.35; D.ctx.fillText(ln, xs[i], y2); }
    });
    D.y = yy + h + 4 * s;
    D.ctx.strokeStyle = "#eceae2";
    D.ctx.beginPath(); D.ctx.moveTo(D.x, D.y - 2 * s); D.ctx.lineTo(D.x + D.w, D.y - 2 * s); D.ctx.stroke();
  }
  D.y += 2 * s;
}

/* Draw the whole sheet at a given text scale; returns the final y so the caller can retry smaller. */
function drawSheet(ctx, W, H, C, s) {
  const pad = Math.round(W * 0.075);
  ctx.fillStyle = SH_BG; ctx.fillRect(0, 0, W, H);
  const D = { ctx, x: pad, y: pad * 0.45, W, H, w: W - pad * 2, s };
  const now = new Date(), Y = now.getFullYear();
  const age = ageOn(C, now), st = nuStageAt(C.stages, age), si = C.stages.indexOf(st);
  const py = nuPersonalYear(C.bf, Y);
  const len = Object.values(C.counts).reduce((a, b) => a + b, 0);
  const domPlane = [...C.planes].sort((a, b) => b.expr - a.expr)[0];

  /* header */
  ctx.textAlign = "center";
  ctx.fillStyle = SH_GOLD; ctx.font = `700 ${10 * s}px ${SHEET_FONT}`;
  D.y += 12 * s; ctx.fillText("НУМЕРОЛОГІЧНА КАРТА", W / 2, D.y);
  ctx.fillStyle = SH_INK; ctx.font = `800 ${21 * s}px ${SHEET_FONT}`;
  D.y += 26 * s; ctx.fillText(C.name, W / 2, D.y);
  ctx.fillStyle = SH_MUTE; ctx.font = `500 ${9.4 * s}px ${SHEET_FONT}`;
  D.y += 14 * s; ctx.fillText(`народження ${fmtDate(C.d, C.m, C.y)} · вік ${age}`, W / 2, D.y);
  D.y += 10 * s;
  ctx.textAlign = "left";

  /* five main numbers */
  const items = [
    [C.bf.x, "Сила народження", "вроджений характер"],
    [C.destiny.x, "Число долі", "завдання життя"],
    [C.heart.x, "Число серця", "справжні бажання"],
    [C.appearance.x, "Зовнішній вигляд", "як вас бачать"],
    [C.reality, "Реальність", "кінцева мета"]
  ];
  const r = Math.min(D.w / 13, 34 * s);
  const step = D.w / items.length;
  const cy = D.y + r + 6 * s;
  items.forEach(([x, cap, sub], i) => shNumCircle(ctx, D.x + step * (i + 0.5), cy, r, nuLabel(x), cap, sub, s));
  D.y = cy + r + 26 * s;

  /* what each of them means */
  shHead(D, "Що кажуть головні числа");
  items.forEach(([x, cap]) => {
    const k = ["force", "destiny", "heart", "look", "real"][items.findIndex(q => q[1] === cap)];
    shPara(D, `${cap} ${nuLabel(x)}. ${shFirst(NU_POS[k].x[x.master || x.v], 2)}`, { size: 9.2, gap: 3 });
  });

  /* name letters */
  shHead(D, "Ім'я по літерах");
  C.destiny.per.forEach((p, i) => {
    shPara(D, `${p.part} — усі літери ${chainStr(p.x)}, голосні ${chainStr(C.heart.per[i].x)}, приголосні ${chainStr(C.appearance.per[i].x)}`, { size: 8.6, weight: 600, color: SH_MUTE, gap: 1 });
    shLetters(D, p.part);
  });

  /* planes and repeats */
  shHead(D, "З чого зроблений характер");
  shPara(D, C.planes.map(p => `${NU_PLANE_INFO[p.id].t.replace(" план", "")} ${p.expr} — ${nuLabel(p.x)}`).join("   ·   "), { size: 9, weight: 600, gap: 2 });
  shPara(D, `Повтори чисел: ${[1,2,3,4,5,6,7,8,9].map(n => `${n}×${C.counts[n]}`).join(", ")} — разом ${len} літер.`, { size: 8.8, color: SH_MUTE, gap: 2 });
  shPara(D, `Переважає ${NU_PLANE_INFO[domPlane.id].t.toLowerCase()}. ${shFirst(NU_PLANE_INFO[domPlane.id].d, 2)}`, { size: 9.2 });

  /* challenge */
  shHead(D, "Прихований виклик");
  shPara(D, `${NU_CHAL_KIND[C.challenges.kind].t} ${C.challenges.main}. ${shFirst(NU_CHAL[C.challenges.main], 2)}`, { size: 9.2 });

  /* aptitudes */
  const apt = NU_APT.filter(A => A.nums.reduce((t, n) => t + C.counts[n], 0) >
    A.nums.reduce((t, n) => t + NU_BASE[n] * len / NU_BASE_LEN, 0) * 1.25);
  if (apt.length) {
    shHead(D, "До чого є хист");
    apt.forEach(A => shPara(D, `${A.t}. ${shFirst(A.d, 1)}`, { size: 9.2, gap: 2 }));
  }

  /* heart against appearance */
  shHead(D, "Чого хочете і яким вас бачать");
  const hv2 = C.heart.x.master || C.heart.x.v, lv2 = C.appearance.x.master || C.appearance.x.v;
  shPara(D, hv2 === lv2
    ? `Бажання і враження збігаються — число ${nuLabel(C.heart.x)}. Ви майже не граєте ролі: люди бачать вас таким, який ви є всередині.`
    : `Усередині вас веде ${nuLabel(C.heart.x)}: ${shFirst(NU_POS.heart.x[hv2], 1).toLowerCase()} Бачать же вас як ${nuLabel(C.appearance.x)}: ${shFirst(NU_POS.look.x[lv2], 1).toLowerCase()} Звідси непорозуміння: від вас часто чекають не того, чого ви самі хочете.`,
    { size: 9.2 });

  /* stages */
  shHead(D, "Етапи життя");
  shTable(D, ["Етап", "Вік", "Число", "Що це за період"],
    C.stages.map((q, i) => [`${i + 1}-й`, (q.to === null ? `${q.from}+` : `${q.from}–${q.to}`) + (q === st ? " · зараз" : ""), nuLabel(q.x), shFirst(NU_STAGE[q.x.v], 1)]),
    [0.11, 0.14, 0.11, 0.64]);

  /* this year */
  shHead(D, `Рік ${Y}`);
  shPara(D, `Персональне число року — ${nuLabel(py)}. ${NU_PY[py.master || py.v]} Зараз іде ${si + 1}-й етап життя з числом ${nuLabel(st.x)}.`, { size: 9.2 });

  /* footer */
  const fy = H - pad * 0.55;
  ctx.textAlign = "center"; ctx.fillStyle = SH_MUTE; ctx.font = `400 ${7.4 * s}px ${SHEET_FONT}`;
  ctx.fillText("Нумерологія не є наукою й нічого не передбачає. Карта — привід подумати про себе, не підстава для рішень про здоров'я, гроші чи стосунки.", W / 2, fy - 10 * s);
  ctx.fillText(`Складено ${now.getDate()} ${MONG[now.getMonth()]} ${now.getFullYear()} у застосунку «НУМЕРОЛОГІЯ: числа і долі»`, W / 2, fy);
  ctx.textAlign = "left";
  return D.y;
}

/* The layout scales with the canvas width, so the best text size can be found
   on a third-size canvas and then applied once at full resolution. */
function fitScale(C, W, H) {
  const k = 3, w = Math.round(W / k), h = Math.round(H / k);
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const ctx = cv.getContext("2d");
  const limit = h - Math.round(w * 0.075) * 0.9;
  let lo = w / 1400, hi = w / 380;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    if (drawSheet(ctx, w, h, C, mid) <= limit) lo = mid; else hi = mid;
  }
  cvFree(cv);
  return lo * k * 0.985;
}

/* Render the sheet at the largest text size that still fits one page. */
async function renderSheet(C) {
  const W = Math.round(A4_W_IN * A4_DPI), H = Math.round(A4_H_IN * A4_DPI);
  const s = fitScale(C, W, H);
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  drawSheet(cv.getContext("2d"), W, H, C, s);
  return cv;
}

async function makeSheetA4(C) {
  toast("Малюю аркуш…");
  try {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await new Promise(r => setTimeout(r, 30));
    const cv = await renderSheet(C);
    const base = "Нумерологічна карта — " + C.name.split(/\s+/).slice(0, 2).join(" ");
    const files = cvFiles(cv, A4_DPI, base, A4_W_IN, A4_H_IN);
    cvFree(cv);
    const how = await saveFiles(files, "Нумерологічна карта");
    toast(how === "cancelled" ? "Скасовано" : how === "downloaded" ? "Файли збережено" : "Готово");
  } catch (e) {
    toast("Не вдалося: " + (e && e.message || e));
  }
}
