import sys, os
src = os.path.dirname(os.path.abspath(__file__))
R = lambda f: open(os.path.join(src, f), encoding="utf-8").read()

h = R("app.html")

fonts = "".join(
    f"@font-face{{font-family:Manrope;font-weight:{w};font-display:swap;"
    f"src:url(fonts/manrope-{s}-{w}-normal.woff2) format('woff2');unicode-range:{u}}}"
    for w in (400, 500, 600, 700, 800)
    for s, u in (
        ("cyrillic", "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116"),
        ("latin", "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"),
    )
)

head = '''<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="АНБ-модель">'''

tail = ('<script>if(!(window.Capacitor)&&"serviceWorker" in navigator&&location.protocol==="https:")'
        '{navigator.serviceWorker.register("sw.js").catch(()=>{})}</script>')

# glue: anb.js takes the numerology engine as an object, so hand it the globals
glue = "\nconst NUM = { nuVal, nuBirthForce, nuLabel, nuChart, nuDigits };\n"

h = h.replace("/*FONTS*/", fonts).replace("<!--HEAD-->", head).replace("<!--TAIL-->", tail)
h = h.replace("/*ASTRO*/", R("astro.js"))
h = h.replace("/*NUMERO*/", R("numero.js") + glue)
h = h.replace("/*CORE*/", "\n".join([R("anb.js"), R("stats.js"), R("chrono.js"), R("desc.js")]))
h = h.replace("/*APP*/", R("app.js"))

out = sys.argv[1]
open(out, "w", encoding="utf-8").write(h)
print("ok", out, len(h))
