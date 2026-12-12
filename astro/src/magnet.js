/* ---------- Магніт 5,5 см: кольорова натальна карта в стилі таро (PNG для друку) ---------- */
const MAG={dia:55,bleed:2,dpi:600};
function rng(seed){let s=seed>>>0||1;return ()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function goldGrad(ctx,x0,y0,x1,y1){const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,"#fff6c8");g.addColorStop(.35,"#f3c95a");g.addColorStop(.6,"#c98f22");g.addColorStop(.85,"#f7da7c");g.addColorStop(1,"#a8701a");return g}
function glyphPath(ch,set){const g=(set||GSYM)[ch];if(!g)return null;return {p:new Path2D(g[0]),b:g[2]}}
function drawGlyph(ctx,ch,x,y,size,fill,set){const G=glyphPath(ch,set);if(!G)return;const k=size/GLYPH_UPM,[x0,y0,x1,y1]=G.b;
  ctx.save();ctx.translate(x-(x0+x1)/2*k,y+(y0+y1)/2*k);ctx.scale(k,-k);ctx.fillStyle=fill;ctx.fill(G.p);ctx.restore()}
function sparkle(ctx,x,y,r,col){ctx.save();ctx.translate(x,y);ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?r*0.18:r;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.closePath();
  ctx.shadowColor=col;ctx.shadowBlur=r*1.6;ctx.fillStyle=col;ctx.fill();ctx.shadowBlur=0;ctx.beginPath();ctx.arc(0,0,r*0.16,0,7);ctx.fillStyle="#fff";ctx.fill();ctx.restore()}
function galaxy(ctx,cx,cy,r,rnd,dense){ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.clip();
  const bg=ctx.createRadialGradient(cx,cy*0.9,r*0.1,cx,cy,r);bg.addColorStop(0,"#1b1a6e");bg.addColorStop(.55,"#120d4a");bg.addColorStop(1,"#06061f");ctx.fillStyle=bg;ctx.fillRect(cx-r,cy-r,2*r,2*r);
  ctx.globalCompositeOperation="lighter";const neb=["#7a2fd0","#3a52e0","#c03fb0","#1fa0d8","#5b2bd6"];
  for(let i=0;i<14;i++){const a=rnd()*7,d=Math.sqrt(rnd())*r,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d,rr=r*(0.18+rnd()*0.38);const g=ctx.createRadialGradient(x,y,0,x,y,rr);const c=neb[i%neb.length];g.addColorStop(0,c+"66");g.addColorStop(.5,c+"22");g.addColorStop(1,c+"00");ctx.fillStyle=g;ctx.fillRect(x-rr,y-rr,2*rr,2*rr)}
  ctx.globalCompositeOperation="source-over";
  const n=Math.round((dense||1)*r*r/180);for(let i=0;i<n;i++){const x=cx+(rnd()*2-1)*r,y=cy+(rnd()*2-1)*r,s=rnd()<0.92?r*0.0016+rnd()*r*0.002:r*0.004+rnd()*r*0.004;ctx.globalAlpha=0.35+rnd()*0.65;ctx.fillStyle=rnd()<0.85?"#ffffff":(rnd()<0.5?"#ffe7a8":"#bcd2ff");ctx.beginPath();ctx.arc(x,y,s,0,7);ctx.fill()}
  ctx.globalAlpha=1;ctx.restore()}
function arcText(ctx,text,cx,cy,radius,centerAngle,size,top,fill,arcMax){ctx.save();ctx.font=`700 ${size}px "Noto Serif", Georgia, "Times New Roman", serif`;ctx.textAlign="center";ctx.textBaseline="middle";
  let chars=[...text],ws=chars.map(c=>ctx.measureText(c).width),total=ws.reduce((a,b)=>a+b,0)+(chars.length-1)*size*0.04;const maxArc=radius*(arcMax||2.0);if(total>maxArc){const k=maxArc/total;size*=k;ctx.font=`700 ${size}px "Noto Serif", Georgia, "Times New Roman", serif`;ws=chars.map(c=>ctx.measureText(c).width);total=ws.reduce((a,b)=>a+b,0)+(chars.length-1)*size*0.04}let ang=centerAngle-(top?1:-1)*total/radius/2;
  for(let i=0;i<chars.length;i++){const w=ws[i],a=ang+(top?1:-1)*w/2/radius;ctx.save();ctx.translate(cx+radius*Math.cos(a),cy+radius*Math.sin(a));ctx.rotate(a+(top?Math.PI/2:-Math.PI/2));
    ctx.shadowColor="#000a";ctx.shadowBlur=size*0.18;ctx.shadowOffsetY=size*0.05;ctx.fillStyle=fill;ctx.fillText(chars[i],0,0);ctx.shadowColor="transparent";ctx.lineWidth=size*0.02;ctx.strokeStyle="#6b4410aa";ctx.strokeText(chars[i],0,0);ctx.restore();
    ang+=(top?1:-1)*(w+size*0.04)/radius}ctx.restore()}
async function drawMagnet(C,p,opt){const pxmm=MAG.dpi/25.4,full=MAG.dia+2*MAG.bleed,S=Math.round(full*pxmm),cv=document.createElement("canvas");cv.width=S;cv.height=S;const ctx=cv.getContext("2d");
  try{if(document.fonts&&document.fonts.load)await document.fonts.load(`700 40px "Noto Serif"`)}catch(e){}
  const c=S/2,mm=v=>v*pxmm,R=mm(MAG.dia/2),seed=(p.y*400+p.m*31+p.d)*1440+(p.h||0)*60+(p.mi||0),rnd=rng(seed);
  const asc=C.H?C.H.asc:0,pos=(lon,r)=>{const a=(180+n360(lon-asc))*Math.PI/180;return [c+r*Math.cos(a),c-r*Math.sin(a)]};
  // фон із полями під обріз
  ctx.fillStyle="#ffffff";ctx.fillRect(0,0,S,S);galaxy(ctx,c,c,mm(full/2),rnd,1.2);
  const G=goldGrad(ctx,0,0,S,S);
  // золотий обідок
  const ring=(r,w,st)=>{ctx.beginPath();ctx.arc(c,c,r,0,7);ctx.lineWidth=w;ctx.strokeStyle=st||G;ctx.stroke()};
  ctx.save();ctx.shadowColor="#000c";ctx.shadowBlur=mm(0.8);ring(R-mm(0.55),mm(1.1));ctx.restore();
  ring(R-mm(0.05),mm(0.18),"#7a5214");ring(R-mm(1.25),mm(0.22));
  for(let i=0;i<120;i++){const a=i/120*Math.PI*2,x=c+(R-mm(0.6))*Math.cos(a),y=c+(R-mm(0.6))*Math.sin(a);ctx.beginPath();ctx.arc(x,y,mm(i%10===0?0.28:0.16),0,7);ctx.fillStyle=i%10===0?"#fff2b8":"#e8b94a";ctx.fill()}
  for(let i=0;i<160;i++){const a=i/160*Math.PI*2;ctx.beginPath();ctx.arc(c+(R-mm(1.8))*Math.cos(a),c+(R-mm(1.8))*Math.sin(a),mm(0.09),0,7);ctx.fillStyle="#d9a43a";ctx.fill()}
  // радіуси
  const rZo=R*0.735,rZi=R*0.555,rP=R*0.455,rC=R*0.27;
  // підпис: ім'я дугою вгорі, дата/місто внизу
  const nm=(opt.name||"").trim();if(nm)arcText(ctx,nm,c,c,R*0.845,-Math.PI/2,mm(4.1)*Math.min(1,10/Math.max(6,nm.length)),true,goldGrad(ctx,c-R,c-R,c+R,c-R*0.6));
  ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.shadowColor="#000a";ctx.shadowBlur=mm(0.5);
  /* рядок по центру, що гарантовано вміщується всередині золотого кільця */
  const rIn=R-mm(2.3);
  const fitLine=(txt,y,size)=>{let f=size;ctx.font=`700 ${f}px "Noto Serif", Georgia, serif`;const dy=Math.abs(y-c)+f*0.45,maxW=2*Math.sqrt(Math.max(0,rIn*rIn-dy*dy))*0.92;const w=ctx.measureText(txt).width;
    if(w>maxW){f*=maxW/w;ctx.font=`700 ${f}px "Noto Serif", Georgia, serif`}return f};
  if(opt.date){const t=opt.date.trim(),y=c+R*0.785;fitLine(t,y,mm(2.6));ctx.fillStyle=goldGrad(ctx,c-R*0.3,0,c+R*0.3,0);ctx.fillText(t,c,y)}
  ctx.restore();
  if(opt.city&&opt.city.trim())arcText(ctx,opt.city.trim(),c,c,R*0.872,Math.PI/2,mm(2.2),false,"#f1cf73",1.15);
  // місяці та зорі в обідку
  {const a=48*Math.PI/180;drawGlyph(ctx,"☽",c-Math.sin(a)*R*0.85,c+Math.cos(a)*R*0.85,mm(3.0),"#f3c95a")}ctx.save();{const a=48*Math.PI/180;ctx.translate(c+Math.sin(a)*R*0.85,c+Math.cos(a)*R*0.85)};ctx.scale(-1,1);drawGlyph(ctx,"☽",0,0,mm(3.0),"#f3c95a");ctx.restore();
  const spk=[[200,1.3],[340,1.3],[180,1.7],[0,1.7],[230,1],[310,1],[155,1.1],[25,1.1]];
  for(const [deg,s] of spk){const a=deg*Math.PI/180;sparkle(ctx,c+R*0.83*Math.cos(a),c+R*0.83*Math.sin(a),mm(1.0*s),"#ffd76a")}
  // кільце знаків
  const segCol=["#7b2fd0","#1f58c8","#139aa8"];
  for(let i=0;i<12;i++){const a0=(180+n360(i*30-asc))*Math.PI/180,a1=a0+Math.PI/6;ctx.beginPath();ctx.arc(c,c,rZo,-a1,-a0);ctx.arc(c,c,rZi,-a0,-a1,true);ctx.closePath();
    const mid=-(a0+a1)/2,g=ctx.createRadialGradient(c,c,rZi,c,c,rZo),col=segCol[i%3];g.addColorStop(0,col+"cc");g.addColorStop(.6,col+"99");g.addColorStop(1,col+"dd");ctx.fillStyle=g;ctx.fill();
    ctx.save();ctx.clip();const sh=ctx.createLinearGradient(c+rZi*Math.cos(mid),c+rZi*Math.sin(mid),c+rZo*Math.cos(mid),c+rZo*Math.sin(mid));sh.addColorStop(0,"#ffffff00");sh.addColorStop(.85,"#ffffff22");sh.addColorStop(1,"#ffffff00");ctx.fillStyle=sh;ctx.fill();ctx.restore()}
  ring(rZo,mm(0.35));ring(rZi,mm(0.3));
  for(let i=0;i<12;i++){const [x0,y0]=pos(i*30,rZi),[x1,y1]=pos(i*30,rZo);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineWidth=mm(0.25);ctx.strokeStyle=G;ctx.stroke();
    const [gx,gy]=pos(i*30+15,(rZo+rZi)/2);ctx.save();ctx.shadowColor="#000b";ctx.shadowBlur=mm(0.4);drawGlyph(ctx,SIGNS[i].g,gx,gy,mm(3.0),goldGrad(ctx,gx-mm(2),gy-mm(2),gx+mm(2),gy+mm(2)));ctx.restore()}
  // шкала градусів
  for(let d=0;d<360;d+=2){const [x0,y0]=pos(d,rZi),[x1,y1]=pos(d,rZi-mm(d%10===0?0.7:0.35));ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineWidth=mm(0.08);ctx.strokeStyle="#e6b84e";ctx.stroke()}
  ring(rZi-mm(0.75),mm(0.12),"#e6b84e");
  // будинки
  if(C.H)C.H.cusps.forEach((cu,i)=>{const ax=i%3===0,[x0,y0]=pos(cu,rC),[x1,y1]=pos(cu,rZi-mm(0.75));ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineWidth=mm(ax?0.28:0.14);ctx.strokeStyle=ax?G:"#e6b84ecc";ctx.stroke()});
  else for(let i=0;i<12;i++){const [x0,y0]=pos(i*30,rC),[x1,y1]=pos(i*30,rZi-mm(0.75));ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineWidth=mm(0.12);ctx.strokeStyle="#e6b84e88";ctx.stroke()}
  // планети
  const pS=mm(2.6),minSep=(pS*1.25)/rP*180/Math.PI,pl=PORD.map(k=>({k,l:C.pos[k],d:C.pos[k]})).sort((a,b)=>a.l-b.l);
  for(let it=0;it<60;it++){let mv=false;for(let i=0;i<pl.length;i++){const a=pl[i],b=pl[(i+1)%pl.length],gap=n360(b.d-a.d);if(gap<minSep){a.d-=(minSep-gap)/2;b.d+=(minSep-gap)/2;mv=true}}if(!mv)break}
  for(const q of pl){const [x0,y0]=pos(q.l,rZi-mm(0.75)),[x1,y1]=pos(q.l,rZi-mm(1.6));ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineWidth=mm(0.2);ctx.strokeStyle="#fff1b5";ctx.stroke();
    const [gx,gy]=pos(q.d,rP);ctx.save();ctx.beginPath();ctx.arc(gx,gy,pS*0.55,0,7);ctx.fillStyle="#0d0b3a88";ctx.fill();ctx.shadowColor="#ffd76a";ctx.shadowBlur=mm(0.6);drawGlyph(ctx,PL[q.k].g,gx,gy,pS,goldGrad(ctx,gx-pS,gy-pS,gx+pS,gy+pS));ctx.restore()}
  // центр
  galaxy(ctx,c,c,rC,rnd,1.6);ctx.save();ctx.shadowColor="#ffd76a";ctx.shadowBlur=mm(0.8);ring(rC,mm(0.4));ctx.restore();ring(rC-mm(0.45),mm(0.1),"#e6b84e");
  const A=C.asp.filter(a=>a.asp.a!==0&&a.orb<=5).slice(0,9),pts=new Set();
  ctx.save();ctx.shadowColor="#5ff3ff";ctx.shadowBlur=mm(0.5);
  for(const a of A){const [x0,y0]=pos(C.pos[a.a],rC),[x1,y1]=pos(C.pos[a.b],rC);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineWidth=mm(0.14);ctx.strokeStyle=a.asp.hard?"#7fe9ff":"#46d6c8";ctx.stroke();pts.add(a.a);pts.add(a.b)}ctx.restore();
  for(const k of pts){const [x,y]=pos(C.pos[k],rC);ctx.beginPath();ctx.arc(x,y,mm(0.42),0,7);ctx.fillStyle=goldGrad(ctx,x-5,y-5,x+5,y+5);ctx.fill()}
  const su=SIGNS[sIdx(C.pos.su)];ctx.save();ctx.shadowColor="#ffcf5a";ctx.shadowBlur=mm(1.4);drawGlyph(ctx,su.g,c,c,rC*1.3,goldGrad(ctx,c-rC,c-rC,c+rC,c+rC));ctx.restore();
  drawGlyph(ctx,su.g,c,c,rC*1.3,goldGrad(ctx,c-rC*0.6,c-rC*0.6,c+rC*0.6,c+rC*0.6));
  // скляний відблиск
  ctx.save();ctx.beginPath();ctx.arc(c,c,R-mm(1.2),0,7);ctx.clip();const gl=ctx.createLinearGradient(c-R,c-R,c+R*0.2,c+R*0.2);gl.addColorStop(0,"#ffffff2a");gl.addColorStop(.45,"#ffffff08");gl.addColorStop(.46,"#ffffff00");ctx.fillStyle=gl;ctx.fillRect(0,0,S,S);ctx.restore();
  return cv}
/* PNG з позначкою 600 dpi (чанк pHYs) */
function pngWithDpi(dataURL,dpi){const b=atob(dataURL.split(",")[1]),u=Uint8Array.from(b,ch=>ch.charCodeAt(0));const ppm=Math.round(dpi/0.0254);
  const crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();const crc=a=>{let c=0xffffffff;for(const x of a)c=crcT[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0};
  const ch=new Uint8Array(21),dv=new DataView(ch.buffer);dv.setUint32(0,9);ch.set([112,72,89,115],4);dv.setUint32(8,ppm);dv.setUint32(12,ppm);ch[16]=1;dv.setUint32(17,crc(ch.subarray(4,17)));
  const out=new Uint8Array(u.length+21);out.set(u.subarray(0,33),0);out.set(ch,33);out.set(u.subarray(33),54);let s="";for(let i=0;i<out.length;i+=32768)s+=String.fromCharCode.apply(null,out.subarray(i,i+32768));return btoa(s)}
function magnetSpec(p){return `ТЗ: магніт з натальною картою

• Файл: «magnit-55mm.png», 600 dpi, розмір полотна ${MAG.dia+2*MAG.bleed}×${MAG.dia+2*MAG.bleed} мм.
• Готовий магніт: круглий, діаметр ${MAG.dia} мм (золотий обідок — по краю готового виробу).
• Поля під обріз: ${MAG.bleed} мм з кожного боку (космічний фон продовжується за край — так не буде білої смужки).
• Друк: фотопапір або вініл, глянцева ламінація чи епоксидна лінза (виглядає найкраще).
• Кольори: насичені, не освітлювати; профіль sRGB.`}
function openMagnet(){const p=activeProfile();if(!p)return;const C=computeChartCached(p);
  const dstr=`${String(p.d).padStart(2,"0")}.${String(p.m).padStart(2,"0")}.${p.y}`;const defName=p.name&&p.name!=="Моя карта"?p.name:"";
  openSheet("Магніт 5,5 см",`<p class="small">Кольорова натальна карта в стилі таро для друку на магніті: справжні положення планет, знак Сонця в центрі, аспекти «сузір'ям».</p>
   <div style="background:#fff;border-radius:16px;padding:8px;text-align:center"><img id="mg-img" style="width:100%;max-width:420px;border-radius:50%;display:block;margin:0 auto" alt=""><div id="mg-wait" class="small" style="color:#666;padding:30px 0">⏳ Малюю…</div></div>
   <label class="f">Ім'я дугою вгорі</label><input id="mg-n" value="${esc(defName)}" maxlength="18" placeholder="Напр.: Христина">
   <div class="grid2"><div><label class="f">Дата</label><input id="mg-d" value="${esc(dstr)}" maxlength="16"></div><div><label class="f">Місто</label><input id="mg-c" value="${esc(p.city==="__"?"":p.city)}" maxlength="18"></div></div>
   <button class="btn" id="mg-save" style="width:100%;margin-top:14px">⬇ Зберегти / надіслати (PNG для друку + ТЗ)</button>
   <div class="grid2" style="margin-top:8px"><button class="btn sec" id="mg-re">🔄 Оновити</button><button class="btn sec" id="mg-spec">📋 ТЗ для друку</button></div>
   <div id="mg-msg" class="small mute" style="margin-top:8px"></div>
   <div class="tiny mute" style="margin-top:6px">Файл ${MAG.dia+2*MAG.bleed}×${MAG.dia+2*MAG.bleed} мм, 600 dpi — з полями ${MAG.bleed} мм під обріз. Підходить для фотодруку, магнітів з епоксидною лінзою, наліпок.</div>`);
  let last=null;const opt=()=>({name:$("mg-n").value,date:$("mg-d").value,city:$("mg-c").value});
  const render=async()=>{$("mg-wait").style.display="block";await new Promise(r=>setTimeout(r,30));try{const cv=await drawMagnet(C,p,opt());last=cv.toDataURL("image/png");$("mg-img").src=last;$("mg-wait").style.display="none"}catch(e){$("mg-wait").textContent="Не вдалося намалювати: "+(e.message||e)}};
  let t=0;["mg-n","mg-d","mg-c"].forEach(id=>$(id).oninput=()=>{clearTimeout(t);t=setTimeout(render,700)});
  $("mg-re").onclick=render;
  $("mg-save").onclick=async()=>{if(!last)return;$("mg-msg").textContent="Готую файл…";try{const b64=pngWithDpi(last,MAG.dpi);const r=await saveFiles([{name:"magnit-55mm.png",b64,type:"image/png"},{name:"magnit-TZ.txt",text:magnetSpec(p),type:"text/plain"}]);$("mg-msg").textContent=r==="downloaded"?"Файл збережено в «Завантаження».":r==="cancel"?"":"Готово."}catch(e){$("mg-msg").textContent="Не вдалося зберегти: "+(e.message||e)}};
  $("mg-spec").onclick=async()=>{const s=magnetSpec(p);try{await navigator.clipboard.writeText(s);$("mg-msg").textContent="ТЗ скопійовано."}catch(e){openSheet("ТЗ для друку",`<textarea rows="10" style="width:100%">${esc(s)}</textarea>`)}};
  render()}
