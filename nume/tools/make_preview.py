"""Single-file preview with inlined fonts: python3 tools/make_preview.py out.html"""
import re, base64, sys

s = open("www/index.html", encoding="utf-8").read()
s = re.sub(r"url\((fonts/[^)]+)\)",
           lambda k: "url(data:font/woff2;base64," + base64.b64encode(open("www/" + k[1], "rb").read()).decode() + ")",
           s)
for a in ('<link rel="manifest" href="manifest.webmanifest">',
          '<link rel="icon" href="icon-192.png">',
          '<link rel="apple-touch-icon" href="icon-180.png">'):
    s = s.replace(a, "")
s = s.replace("<title>НУМЕРОЛОГІЯ: числа і долі</title>",
              '<title>НУМЕРОЛОГІЯ: числа і долі</title>\n<meta name="claude:search" content="Класична нумерологія українською: число долі, сила народження, число серця, зовнішній вигляд, плани вираження, прихований виклик, етапи життя, персональні роки. Карта на друк А4, постер, кулон, магніт. Ukrainian numerology chart app.">', 1)
open(sys.argv[1], "w", encoding="utf-8").write(s)
print("ok", sys.argv[1], len(s))
