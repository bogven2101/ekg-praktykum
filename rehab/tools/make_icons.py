#!/usr/bin/env python3
"""Draw the launcher icon and splash screens from one SVG (needs Chrome and Pillow)."""
import pathlib,asyncio,io
from PIL import Image,ImageDraw
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent;RES=ROOT/"android/app/src/main/res"
# A walking person on three rising steps. Coordinates are on a 108x108 adaptive-icon grid.
STEPS='<path d="M26 79H45V71H64V63H82" fill="none" stroke="#7fc4ca" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>'
MAN='<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M50 51L42 59L34 70" stroke="#ffb59e" stroke-width="5.6"/><path d="M54 36L45 41L42 49" stroke="#ffb59e" stroke-width="5"/><path d="M54 35L50 51" stroke="#fff" stroke-width="8.4"/><path d="M50 51L61 54L59 65" stroke="#fff" stroke-width="5.8"/><path d="M54 36L61 43L69 40" stroke="#fff" stroke-width="5"/></g><circle cx="58" cy="25.500" r="5.8" fill="#fff"/>'
def svg(bg,s=1.0,vb="0 0 108 108"):return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{"<rect width=108 height=108 fill=#0e5a63 />" if bg else ""}<g transform="translate(54 54) scale({s}) translate(-54 -52)">{STEPS}{MAN}</g></svg>'
async def shot(b,s,n):
    p=await b.new_page(viewport={"width":n,"height":n});await p.set_content(f"<style>*{{margin:0}}svg{{display:block;width:{n}px;height:{n}px}}</style>{s}")
    d=await p.screenshot(omit_background=True);await p.close();return Image.open(io.BytesIO(d)).convert("RGBA")
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        full=await shot(b,svg(True,1.38),1024);ring=await shot(b,svg(True,1.18),1024);fg=await shot(b,svg(False,.88),1024);await b.close()
    sv=lambda im,path,n,rgb=True:(im.convert("RGB") if rgb else im).resize((n,n),Image.LANCZOS).save(path,optimize=True)
    for n in(180,192,512):sv(full,ROOT/f"www/icon-{n}.png",n)
    sv(full,ROOT/"store/icon-512.png",512)
    m=Image.new("L",(1024,1024),0);ImageDraw.Draw(m).ellipse((0,0,1023,1023),fill=255);rnd=ring.copy();rnd.putalpha(m)
    for d,n in dict(mdpi=48,hdpi=72,xhdpi=96,xxhdpi=144,xxxhdpi=192).items():
        q=RES/f"mipmap-{d}";sv(full,q/"ic_launcher.png",n);sv(rnd,q/"ic_launcher_round.png",n,False);sv(fg,q/"ic_launcher_foreground.png",n*108//48,False)
    for f in RES.glob("drawable*/splash.png"):
        w,h=Image.open(f).size;c=Image.new("RGB",(w,h),"#0e5a63");k=int(min(w,h)*.7);i=fg.resize((k,k),Image.LANCZOS);c.paste(i,((w-k)//2,(h-k)//2),i);c.save(f,optimize=True)
asyncio.run(main())
