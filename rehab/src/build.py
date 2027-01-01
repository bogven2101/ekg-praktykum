#!/usr/bin/env python3
"""Build rehab/www/index.html from rehab/src. With --artifact PATH writes a copy without service worker, update and backup modules."""
import pathlib,re,base64,json,sys
S=pathlib.Path(__file__).resolve().parent;ROOT=S.parent.parent
R=lambda f:(S/f).read_text(encoding="utf-8")
U={"cyrillic":"U+0301,U+0400-045F,U+0490-0491,U+2116","latin":"U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212,U+2264-2265"}
fonts="".join("@font-face{font-family:Manrope;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"%(w,base64.b64encode((ROOT/f"reflexo/www/fonts/manrope-{s}-{w}-normal.woff2").read_bytes()).decode(),u) for w in (500,700,800) for s,u in U.items())
progs=R("programs.js");used=set()
for m in re.finditer(r'acu:\{.*?p:\[(.*?)\]',progs):used|=set(re.findall(r'"([A-Z]{2}\d+)"',m[1]))
pts={}
for f in ("points1.js","points2.js","points3.js"):
    for m in re.finditer(r'([A-Z]{2}):`([\s\S]*?)`',(ROOT/"reflexo/src"/f).read_text(encoding="utf-8")):
        for l in m[2].split("\n"):
            a=l.split("|")
            if m[1]+a[0] in used:pts[m[1]+a[0]]=a[1:]
assert used==set(pts),used-set(pts)
data="const POINTS="+json.dumps(pts,ensure_ascii=False)+";\n"+"\n".join(R(f) for f in ("exercises.js","programs.js","devices.js","scales.js","tests.js"))
h=R("app.html").replace("/*FONTS*/",fonts).replace("/*DATA*/",data).replace("/*APP*/",R("app.js"))
head='<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Реабілітолог">'
tail='<script>if(!window.Capacitor&&"serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{})</script>'
(S.parent/"www").mkdir(exist_ok=True)
(S.parent/"www/index.html").write_text(h.replace("<!--HEAD-->",head).replace("<!--TAIL-->",tail),encoding="utf-8")
if "--artifact" in sys.argv:
    a=re.sub(r"<!--(BK|UPD)-->[\s\S]*?<!--/\1-->","",h).replace("<!--HEAD-->","").replace("<!--TAIL-->","")
    pathlib.Path(sys.argv[sys.argv.index("--artifact")+1]).write_text(a,encoding="utf-8")
print("ok",len(h),"points",len(pts))
