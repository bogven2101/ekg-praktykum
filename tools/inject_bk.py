"""Вбудовує tools/bk.js у <head> кожного застосунку (між <!--BK--> і <!--/BK-->)."""
import re,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
JS=(R/"tools/bk.js").read_text()
T={"www/index.html":"ekg","paramedic/www/index.html":"paramedic","bunker/www/index.html":"bunker",
   "astro/src/app.html":"astro","hospodynia/src/app.html":"hospodynia","reflexo/src/app.html":"reflexo","homeo/src/app.html":"homeo","nume/src/app.html":"nume","anb/src/app.html":"anb","fito/src/app.html":"fito","rehab/src/app.html":"rehab"}
for f,app in T.items():
    p=R/f;s=p.read_text();blk=f'<!--BK--><script>window.BK_APP="{app}";\n{JS}</script><!--/BK-->'
    if "<!--BK-->" in s: s=re.sub(r"<!--BK-->.*?<!--/BK-->",lambda m:blk,s,flags=re.S)
    else:
        i=s.index("<head>")+len("<head>");s=s[:i]+"\n"+blk+s[i:]
    p.write_text(s);print("ok",f)
