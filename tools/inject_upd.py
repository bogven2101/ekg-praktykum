#!/usr/bin/env python3
"""Вставляє модуль оновлення (tools/upd.js) у кожен додаток.

Для додатків із src/ вставляє в src/app.html між маркерами <!--UPD-->…<!--/UPD-->,
щоб збірка з джерела його не змивала. Для решти — просто у www/index.html.
Маркери створює сам, якщо їх ще немає.
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
QR   = (ROOT / "astro/src/qrgen.min.js").read_text(encoding="utf-8")
UPD  = (ROOT / "tools/upd.js").read_text(encoding="utf-8")

# тека: (назва, файл APK, шлях у вебі)
APPS = {
 ".":           ("ЕКГ Практикум",            "EKG-Praktykum.apk",       ""),
 "paramedic":   ("Довідник парамедика",      "Paramedyk.apk",           "paramedic/"),
 "bunker":      ("Темний Бункер",            "Temnyi-Bunker.apk",       "bunker/"),
 "astro":       ("Медична астрологія",       "Medychna-Astrolohiia.apk","astro/"),
 "hospodynia":  ("Господиня 365",            "Hospodynia-365.apk",      "hospodynia/"),
 "reflexo":     ("Довідник рефлексотерапевта","Reflexoterapevt.apk",    "reflexo/"),
 "homeo":       ("Гомеопат",                 "Homeopat.apk",            "homeo/"),
 "nume":        ("Нумерологія",              "Numerolohiia.apk",        "nume/"),
 "anb":         ("АНБ-модель",               "ANB-model.apk",           "anb/"),
 "fito":        ("Фітодовідник",             "Fitodovidnyk.apk",        "fito/"),
 "rehab":       ("Довідник реабілітолога",   "Reabilitoloh.apk",        "rehab/"),
}

OPEN, CLOSE = "<!--UPD-->", "<!--/UPD-->"

def block(name, apk, web, with_qr):
    head = f'<script>window.UPD_NAME={name!r};window.UPD_APK={apk!r};window.UPD_WEB={web!r};</script>'
    qr = f"<script>{QR}</script>" if with_qr else ""
    return f"{OPEN}\n{head}\n{qr}\n<script>{UPD}</script>\n{CLOSE}"

def put(path, payload):
    s = path.read_text(encoding="utf-8")
    if OPEN in s and CLOSE in s:
        s = re.sub(re.escape(OPEN) + r".*?" + re.escape(CLOSE), lambda _: payload, s, flags=re.S)
    else:
        i = s.rfind("</body>")
        if i < 0:
            raise SystemExit(f"{path}: немає </body>")
        s = s[:i] + payload + "\n" + s[i:]
    path.write_text(s, encoding="utf-8")

def main():
    for d, (name, apk, web) in APPS.items():
        base = ROOT / d
        src = base / "src/app.html"
        # qrgen уже є у фіто й астро — не дублюємо
        has_qr = (base / "src/qrgen.min.js").exists()
        payload = block(name, apk, web, with_qr=not has_qr)
        target = src if src.exists() else base / "www/index.html"
        if not target.exists():
            print(f"  {d}: пропущено, немає {target.name}")
            continue
        put(target, payload)
        print(f"  {d:<12} → {target.relative_to(ROOT)}"
              f"{'  (qrgen свій)' if has_qr else ''}")

if __name__ == "__main__":
    main()
