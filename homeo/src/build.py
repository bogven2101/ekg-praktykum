import sys,os
src=os.path.dirname(os.path.abspath(__file__))
R=lambda f:open(os.path.join(src,f),encoding="utf-8").read()
h=R("app.html")
fonts="".join(f"@font-face{{font-family:Manrope;font-weight:{w};font-display:swap;src:url(fonts/manrope-{s}-{w}-normal.woff2) format('woff2');unicode-range:{u}}}"
  for w in (400,500,600,700,800) for s,u in (("cyrillic","U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116"),("latin","U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD")))
head='''<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Гомеопат">'''
tail='<script>if(!(window.Capacitor)&&"serviceWorker" in navigator&&location.protocol==="https:"){navigator.serviceWorker.register("sw.js").catch(()=>{})}</script>'
h=h.replace("/*FONTS*/",fonts).replace("<!--HEAD-->",head).replace("<!--TAIL-->",tail)
import json
def table(f):return [l.split("|") for l in R(f).strip().split("\n")]
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(",",":")).replace("</","<\\/")
heel=[]
for r in table("heel.txt"):
    if r[0][0]=="#":heel.append([r[0][1:],[]])
    else:heel[-1][1].append(r)
rems=[[a,n[:1]+n[1:].lower()] for a,n in json.loads(R("data/rems.json"))]
nos=[]
for r in table("nosod.txt"):
    if r[0][0]=="#":nos.append([r[0][1:],[]])
    else:nos[-1][1].append(r)
data="\n".join(["const NOSOD="+J(nos)+";","const REMS="+J(rems)+";","const CUR="+R("data/cur.json")+";","const MMU="+J(table("mm.txt"))+";","const HEEL="+J(heel)+";","const NOSO="+J(table("noso.txt"))+";","const DICT="+J(R("dict.txt").strip())+";",R("method.js"),R("reck.js"),R("fpmm.js"),R("ngs.js")])
pack="".join(f'<script type="text/plain" id="z-{n}">{R("data/"+n+".txt")}</script>\n' for n in ("rub","rem","boer"))
h=h.replace("<!--PACK-->",pack).replace("/*DATA*/",data).replace("/*APP*/",R("app.js"))
open(sys.argv[1],"w",encoding="utf-8").write(h);print("ok",len(h))
