/* ---------- binary helpers: JPEG DPI tag, minimal PDF, saving ---------- */
function b64ToBytes(b) { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
function bytesToB64(u) { let s = ""; const ch = 0x8000; for (let i = 0; i < u.length; i += ch) s += String.fromCharCode.apply(null, u.subarray(i, i + ch)); return btoa(s); }

/* Write the real DPI into the JFIF header so printers size the page correctly. */
function jpgDpi(u, dpi) {
  if (u[2] === 0xFF && u[3] === 0xE0 && u[6] === 0x4A && u[7] === 0x46) {
    u[13] = 1; u[14] = dpi >> 8; u[15] = dpi & 255; u[16] = dpi >> 8; u[17] = dpi & 255;
  }
  return u;
}

/* One-page PDF wrapping a JPEG, sized in points (72 pt = 1 inch). */
function pdfFromJpeg(jpg, wPx, hPx, wPt, hPt) {
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const push = x => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.length; };
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const obj = (n, body, stream) => { offs[n] = len; push(`${n} 0 obj\n${body}\n`); if (stream) { push("stream\n"); push(stream); push("\nendstream\n"); } push("endobj\n"); };
  const content = `q ${wPt.toFixed(2)} 0 0 ${hPt.toFixed(2)} 0 0 cm /Im0 Do Q`;
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt.toFixed(2)} ${hPt.toFixed(2)}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>`);
  obj(4, `<< /Length ${content.length} >>`, enc.encode(content));
  obj(5, `<< /Type /XObject /Subtype /Image /Width ${wPx} /Height ${hPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>`, jpg);
  const xref = len;
  let x = "xref\n0 6\n0000000000 65535 f \n";
  for (let i = 1; i <= 5; i++) x += String(offs[i]).padStart(10, "0") + " 00000 n \n";
  push(x + `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  const out = new Uint8Array(len); let p = 0;
  for (const b of parts) { out.set(b, p); p += b.length; }
  return out;
}

const isNative = () => { const c = window.Capacitor; return !!(c && c.isNativePlatform && c.isNativePlatform()); };

/* Hand files to the system: share sheet on Android, plain download in a browser. */
async function saveFiles(files, title) {
  const c = window.Capacitor, FS = c && c.Plugins && c.Plugins.Filesystem, SH = c && c.Plugins && c.Plugins.Share;
  if (isNative() && FS && SH) {
    const uris = [];
    for (const f of files) {
      const r = await FS.writeFile({ path: f.name, data: f.b64, directory: "CACHE" });
      uris.push(r.uri);
    }
    try {
      await SH.share({ title: title || "Нумерологічна карта", text: files.map(f => f.name).join(", "), files: uris, dialogTitle: "Зберегти або надіслати" });
      return "shared";
    } catch (e) {
      if (/cancel/i.test(String(e && e.message || e))) return "cancelled";
      await SH.share({ title: title || "Нумерологічна карта", url: uris[0], dialogTitle: "Зберегти або надіслати" });
      return "shared";
    }
  }
  for (const f of files) {
    const a = document.createElement("a");
    a.href = "data:" + f.type + ";base64," + f.b64;
    a.download = f.name;
    document.body.appendChild(a); a.click();
    setTimeout(() => a.remove(), 1500);
    await new Promise(r => setTimeout(r, 120));
  }
  return "downloaded";
}

const cvFree = cv => { cv.width = 1; cv.height = 1; };

/* Canvas to JPEG bytes with the DPI tag set, plus a matching PDF. */
function cvFiles(cv, dpi, base, wIn, hIn, want) {
  const jb = jpgDpi(b64ToBytes(cv.toDataURL("image/jpeg", 0.94).split(",")[1]), dpi);
  const out = [];
  if (!want || want.jpg) out.push({ name: base + ".jpg", b64: bytesToB64(jb), type: "image/jpeg" });
  if (!want || want.pdf) out.push({ name: base + ".pdf", b64: bytesToB64(pdfFromJpeg(jb, cv.width, cv.height, wIn * 72, hIn * 72)), type: "application/pdf" });
  return out;
}

/* Older WebViews lack roundRect; a plain rectangle is an acceptable fallback. */
if (typeof CanvasRenderingContext2D !== "undefined" && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    r = Math.min(+r || 0, w / 2, h / 2);
    this.beginPath();
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
    return this;
  };
}
