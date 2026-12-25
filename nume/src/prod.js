/* ---------- poster, pendant and magnet ---------- */
const PO_SIZES = [
  { id: "8x10", w: 8, h: 10, dpi: 300, n: "8×10″" },
  { id: "11x14", w: 11, h: 14, dpi: 300, n: "11×14″" },
  { id: "A4", w: 8.27, h: 11.69, dpi: 300, n: "A4" },
  { id: "A3", w: 11.69, h: 16.54, dpi: 300, n: "A3" }
];
const PO_THEMES = {
  night: { n: "Нічна", bg: ["#0b1020", "#1b2450"], fg: "#f3f1fb", dim: "#9aa0c4", acc: "#e7bd5c", ring: "#e7bd5c" },
  cream: { n: "Кремова", bg: ["#fffdf7", "#f3ead7"], fg: "#1b1b24", dim: "#6a6b78", acc: "#a9761a", ring: "#a9761a" },
  deep: { n: "Смарагдова", bg: ["#071a1c", "#0f3b3c"], fg: "#eafaf7", dim: "#8fc3bd", acc: "#f0cd79", ring: "#6fe0d3" }
};
const PO_FONT = SHEET_FONT;

/* Letters spaced out, the way poster titles are set. */
function poSpaced(ctx, t, cx, y, extra) {
  const chars = [...t];
  const w = chars.reduce((a, c) => a + ctx.measureText(c).width + extra, 0) - extra;
  let x = cx - w / 2;
  for (const c of chars) { ctx.fillText(c, x + ctx.measureText(c).width / 2, y); x += ctx.measureText(c).width + extra; }
}

function drawPoster(ctx, W, H, C, o) {
  const T = PO_THEMES[o.theme] || PO_THEMES.night;
  const u = Math.min(W, H) / 100;
  const g = ctx.createLinearGradient(0, 0, W * 0.3, H);
  g.addColorStop(0, T.bg[0]); g.addColorStop(1, T.bg[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  /* thin frame */
  ctx.strokeStyle = T.ring + "66"; ctx.lineWidth = u * 0.22;
  ctx.strokeRect(u * 4, u * 4, W - u * 8, H - u * 8);

  ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";

  /* heading */
  ctx.fillStyle = T.dim; ctx.font = `600 ${u * 2.1}px ${PO_FONT}`;
  poSpaced(ctx, "НУМЕРОЛОГІЧНА КАРТА", W / 2, u * 12.5, u * 0.5);

  /* central destiny number in a ring */
  const cx = W / 2, cy = H * 0.33, R = Math.min(W * 0.265, H * 0.185);
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI);
  ctx.strokeStyle = T.ring; ctx.lineWidth = u * 0.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.9, 0, 2 * Math.PI);
  ctx.strokeStyle = T.ring + "55"; ctx.lineWidth = u * 0.18; ctx.stroke();
  ctx.fillStyle = T.acc; ctx.textBaseline = "middle";
  let fs = R * 1.1; ctx.font = `800 ${fs}px ${PO_FONT}`;
  const dl = nuLabel(C.destiny.x);
  while (ctx.measureText(dl).width > R * 1.35) { fs *= 0.9; ctx.font = `800 ${fs}px ${PO_FONT}`; }
  ctx.fillText(dl, cx, cy);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = T.dim; ctx.font = `600 ${u * 1.9}px ${PO_FONT}`;
  poSpaced(ctx, "ЧИСЛО ДОЛІ", cx, cy + R + u * 4.6, u * 0.42);

  /* four satellite numbers */
  const sat = [[C.bf.x, "СИЛА НАРОДЖЕННЯ"], [C.heart.x, "ЧИСЛО СЕРЦЯ"], [C.appearance.x, "ЗОВНІШНІЙ ВИГЛЯД"], [C.reality, "РЕАЛЬНІСТЬ"]];
  const sy = cy + R + u * 16, sr = Math.min(W * 0.082, u * 8.2), step = (W - u * 22) / 4;
  sat.forEach(([x, cap], i) => {
    const sx = u * 11 + step * (i + 0.5);
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 2 * Math.PI);
    ctx.strokeStyle = T.ring + "99"; ctx.lineWidth = u * 0.24; ctx.stroke();
    ctx.fillStyle = T.acc; ctx.textBaseline = "middle";
    let f2 = sr * 0.95; ctx.font = `800 ${f2}px ${PO_FONT}`;
    while (ctx.measureText(nuLabel(x)).width > sr * 1.4) { f2 *= 0.9; ctx.font = `800 ${f2}px ${PO_FONT}`; }
    ctx.fillText(nuLabel(x), sx, sy);
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = T.dim; ctx.font = `600 ${u * 1.25}px ${PO_FONT}`;
    const words = cap.split(" ");
    words.forEach((w, k) => ctx.fillText(w, sx, sy + sr + u * (2.6 + k * 1.8)));
  });

  /* name and date */
  let y = sy + sr + u * 13.5;
  ctx.fillStyle = T.fg;
  let ns = u * 5.2; ctx.font = `800 ${ns}px ${PO_FONT}`;
  while (ctx.measureText(C.name).width > W - u * 16 && ns > u * 2) { ns *= 0.94; ctx.font = `800 ${ns}px ${PO_FONT}`; }
  ctx.fillText(C.name, W / 2, y);
  y += u * 3.6;
  ctx.fillStyle = T.dim; ctx.font = `500 ${u * 2.1}px ${PO_FONT}`;
  ctx.fillText(fmtDate(C.d, C.m, C.y), W / 2, y);

  /* a short reading */
  y += u * 7;
  ctx.strokeStyle = T.ring + "55"; ctx.lineWidth = u * 0.14;
  ctx.beginPath(); ctx.moveTo(W / 2 - u * 14, y - u * 2.6); ctx.lineTo(W / 2 + u * 14, y - u * 2.6); ctx.stroke();
  const v = C.destiny.x.master || C.destiny.x.v;
  const txt = o.text === "core" ? NU_CORE[v].e : shFirst(NU_POS.destiny.x[v], 2);
  ctx.fillStyle = T.fg; ctx.font = `400 ${u * 2.3}px ${PO_FONT}`;
  for (const ln of shWrap(ctx, txt, W - u * 22)) { ctx.fillText(ln, W / 2, y); y += u * 3.3; }
}

async function poRender(C, o, s, maxSide) {
  let W = Math.round(s.w * s.dpi), H = Math.round(s.h * s.dpi);
  if (maxSide) { const k = maxSide / Math.max(W, H); W = Math.round(W * k); H = Math.round(H * k); }
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  drawPoster(cv.getContext("2d"), W, H, C, o);
  return cv;
}

/* ---------- pendant: SVG outline for a laser cutter ---------- */
function pendantSVG(C, dia) {
  const r = dia / 2, hole = 2.2, ring = r - 4.2;
  const v = nuLabel(C.destiny.x);
  const first = (C.parts[1] || C.parts[0] || "").toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${dia}mm" height="${dia + 8}mm" viewBox="0 0 ${dia} ${dia + 8}">
  <g fill="none" stroke="#000" stroke-width="0.1">
    <circle cx="${r}" cy="${r + 8}" r="${r}"/>
    <circle cx="${r}" cy="${4}" r="${hole}"/>
  </g>
  <g fill="#000" stroke="none" text-anchor="middle" font-family="Georgia,serif">
    <circle cx="${r}" cy="${r + 8}" r="${ring}" fill="none" stroke="#000" stroke-width="0.35"/>
    <text x="${r}" y="${r + 8 + r * 0.34}" font-size="${r * 0.95}" font-weight="700">${esc(v)}</text>
    <text x="${r}" y="${r + 8 + ring * 0.72}" font-size="${r * 0.2}" letter-spacing="${r * 0.04}">${esc(first)}</text>
    <text x="${r}" y="${r + 8 - ring * 0.62}" font-size="${r * 0.16}" letter-spacing="${r * 0.03}">${C.d}.${String(C.m).padStart(2, "0")}.${C.y}</text>
  </g>
</svg>`;
}

/* ---------- magnet: round colour print ---------- */
function drawMagnet(C, dia, dpi) {
  const px = Math.round(dia / 25.4 * dpi);
  const cv = document.createElement("canvas");
  cv.width = px; cv.height = px;
  const ctx = cv.getContext("2d"), u = px / 100, c = px / 2;
  const g = ctx.createRadialGradient(c, c * 0.8, px * 0.05, c, c, c);
  g.addColorStop(0, "#1b2450"); g.addColorStop(1, "#070c1c");
  ctx.fillStyle = g; ctx.fillRect(0, 0, px, px);
  ctx.textAlign = "center";
  ctx.strokeStyle = "#e7bd5c"; ctx.lineWidth = u * 1.1;
  ctx.beginPath(); ctx.arc(c, c, c - u * 4, 0, 2 * Math.PI); ctx.stroke();
  ctx.fillStyle = "#f6d991"; ctx.textBaseline = "middle";
  let fs = px * 0.34; ctx.font = `800 ${fs}px ${PO_FONT}`;
  const v = nuLabel(C.destiny.x);
  while (ctx.measureText(v).width > px * 0.46) { fs *= 0.9; ctx.font = `800 ${fs}px ${PO_FONT}`; }
  ctx.fillText(v, c, c - u * 4);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#cfd3ff"; ctx.font = `600 ${u * 6.4}px ${PO_FONT}`;
  poSpaced(ctx, "ЧИСЛО ДОЛІ", c, c + u * 16, u * 1.1);
  ctx.fillStyle = "#f3f1fb"; ctx.font = `700 ${u * 8}px ${PO_FONT}`;
  const nm = (C.parts[1] || C.parts[0] || "").toUpperCase();
  ctx.fillText(nm, c, c + u * 29);
  ctx.fillStyle = "#9aa0c4"; ctx.font = `500 ${u * 5.6}px ${PO_FONT}`;
  ctx.fillText(`${C.d}.${String(C.m).padStart(2, "0")}.${C.y}`, c, c + u * 37);
  return cv;
}
