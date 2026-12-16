/* ===== Виробництво: персоналізовані постери натальної карти для Etsy (англійською) ===== */
const SIGN_EN=["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
const SIGN_G=["♈","♉","♊","♋","♌","♍","♎","♏","♐","♑","♒","♓"];
const PL_EN={su:"Sun",mo:"Moon",me:"Mercury",ve:"Venus",ma:"Mars",ju:"Jupiter",sa:"Saturn",ur:"Uranus",ne:"Neptune",pl:"Pluto"};
const PL_G={su:"☉",mo:"☽",me:"☿",ve:"♀",ma:"♂",ju:"♃",sa:"♄",ur:"♅",ne:"♆",pl:"♇"};
const MON_EN=["January","February","March","April","May","June","July","August","September","October","November","December"];
const SERIF=`"Noto Serif", Georgia, "Times New Roman", serif`;
const PR_THEMES={
 magic:{n:"Magic Galaxy (як магніт)",medal:true,bg:["#120d4a","#1b1a6e","#06061f"],stars:false,neb:false,fg:"#fff3cf",acc:"#f3c95a",ring:"#e6b84eaa",dim:"#f3c95a88",hard:"#7fe9ff",soft:"#46d6c8",inner:"#0a0e2b",gold:true},
 classic:{n:"Classic Gold",bg:["#0b1030","#141a4a","#070a22"],stars:true,neb:false,fg:"#f3e3b3",acc:"#e6bf62",ring:"#e6bf6299",dim:"#e6bf6255",hard:"#e98a7a",soft:"#8fd3b7",inner:"#0a0e2b",gold:true},
 minimal:{n:"Minimal",bg:["#fbfaf7","#fbfaf7","#f3f1ec"],stars:false,neb:false,fg:"#1d1d1f",acc:"#1d1d1f",ring:"#1d1d1f99",dim:"#1d1d1f33",hard:"#1d1d1f",soft:"#1d1d1f88",inner:"#fbfaf7",gold:false},
 vintage:{n:"Vintage",bg:["#efe1c0","#e6d3a8","#d9c08d"],stars:false,neb:false,paper:true,fg:"#4a2e14",acc:"#7a4a1c",ring:"#7a4a1caa",dim:"#7a4a1c44",hard:"#9b3b22",soft:"#4f6b3a",inner:"#ead9b2",gold:false},
 cosmic:{n:"Cosmic",bg:["#1a0f45","#2a0f5e","#07061c"],stars:true,neb:true,fg:"#eef1ff",acc:"#8fe3ff",ring:"#b99bff99",dim:"#b99bff44",hard:"#ff8ad0",soft:"#7ff0d0",inner:"#120a36",gold:false}};
const PR_SIZES=[
 {id:"8x10",n:"8×10 in (4:5)",w:8,h:10,u:"in",dpi:300},
 {id:"11x14",n:"11×14 in",w:11,h:14,u:"in",dpi:300},
 {id:"16x20",n:"16×20 in (4:5)",w:16,h:20,u:"in",dpi:250},
 {id:"18x24",n:"18×24 in (3:4)",w:18,h:24,u:"in",dpi:225},
 {id:"5x7",n:"5×7 in",w:5,h:7,u:"in",dpi:300},
 {id:"A4",n:"A4 (21×29,7 см)",w:210,h:297,u:"mm",dpi:300},
 {id:"A3",n:"A3 (29,7×42 см)",w:297,h:420,u:"mm",dpi:300},
 {id:"20x30",n:"20×30 см (2:3)",w:200,h:300,u:"mm",dpi:300},
 {id:"30x40",n:"30×40 см (3:4)",w:300,h:400,u:"mm",dpi:300},
 {id:"40x60",n:"40×60 см (2:3)",w:400,h:600,u:"mm",dpi:200},
 {id:"12x16",n:"12×16 in (3:4)",w:12,h:16,u:"in",dpi:300},
 {id:"12x18",n:"12×18 in (2:3)",w:12,h:18,u:"in",dpi:250},
 {id:"24x36",n:"24×36 in (2:3)",w:24,h:36,u:"in",dpi:150},
 {id:"50x70",n:"50×70 см (5:7)",w:500,h:700,u:"mm",dpi:150}];
/* розміри постерів Gelato + поля під обріз */
const PR_GELATO=["8x10","11x14","12x16","12x18","16x20","18x24","24x36","A4","A3","30x40","50x70"];
function prBleed(s,mm){if(!mm)return s;const [a,b]=prIn(s);return {...s,id:s.id,u:"mm",w:a*25.4+2*mm,h:b*25.4+2*mm}}
const PR_ETSY_SET=["8x10","11x14","16x20","A4","A3"];
const prIn=s=>s.u==="in"?[s.w,s.h]:[s.w/25.4,s.h/25.4];
const prPx=s=>{const [a,b]=prIn(s);return [Math.round(a*s.dpi),Math.round(b*s.dpi)]};
function prRng(seed){let a=seed>>>0||1;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function prSpaced(ctx,text,x,y,sp){const ch=[...text],ws=ch.map(c=>ctx.measureText(c).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(ch.length-1);let cx=x-tot/2;ctx.textAlign="left";
  ch.forEach((c,i)=>{ctx.fillText(c,cx,y);cx+=ws[i]+sp});ctx.textAlign="center";return tot}
function prFit(ctx,text,maxW,size,weight,sp){let s=size;for(let i=0;i<30;i++){ctx.font=`${weight} ${s}px ${SERIF}`;const w=[...text].reduce((a,c)=>a+ctx.measureText(c).width,0)+(sp?sp*s*([...text].length-1):0);if(w<=maxW)break;s*=0.94}return s}
/* ---- малювання постера ---- */
function drawPoster(ctx,W,H,C,o){const T=PR_THEMES[o.theme]||PR_THEMES.classic,u=Math.min(W,H)/100,rnd=prRng(o.seed||7);
  const L=o.texts?{tag:.07,nm:.118,R:Math.min(W*0.33,H*0.215),cy:.365,dt:.615,pl:.643,co:.665,z1:[.04,.16],z2:[.59,.96],h1:[.105,.07],h2:[.8,.24]}:{tag:.085,nm:.14,R:Math.min(W*0.40,H*0.285),cy:.465,dt:.80,pl:.835,co:.862,z1:[.05,.19],z2:[.76,.94],h1:[.12,.075],h2:[.855,.095]};
  const g=ctx.createLinearGradient(0,0,W*0.3,H);g.addColorStop(0,T.bg[0]);g.addColorStop(.55,T.bg[1]);g.addColorStop(1,T.bg[2]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  if(T.medal){galaxy(ctx,W/2,H/2,Math.hypot(W,H)/2,rnd,0.4);for(let i=0;i<26;i++){const x=rnd()*W,y=rnd()*H;if((y>H*L.z1[0]&&y<H*L.z1[1])||(y>H*L.z2[0]&&y<H*L.z2[1]))continue;sparkle(ctx,x,y,u*(0.5+rnd()*1.1),rnd()<0.5?"#ffd76a":"#cfe0ff")}
    const halo=(yc,rx,ry)=>{ctx.save();ctx.translate(W/2,yc);ctx.scale(1,ry/rx);const g2=ctx.createRadialGradient(0,0,0,0,0,rx);g2.addColorStop(0,"rgba(10,8,40,0.85)");g2.addColorStop(.6,"rgba(10,8,40,0.6)");g2.addColorStop(1,"rgba(8,6,32,0)");ctx.fillStyle=g2;ctx.fillRect(-rx,-rx,2*rx,2*rx);ctx.restore()};halo(H*L.h1[0],W*0.48,H*L.h1[1]);halo(H*L.h2[0],W*(o.texts?0.56:0.5),H*L.h2[1])}
  if(T.paper){for(let i=0;i<W*H/900;i++){ctx.fillStyle=`rgba(90,55,20,${rnd()*0.05})`;const r=rnd()*u*0.25;ctx.fillRect(rnd()*W,rnd()*H,r,r)}
    const v=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.3,W/2,H/2,Math.max(W,H)*0.75);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(90,50,10,0.28)");ctx.fillStyle=v;ctx.fillRect(0,0,W,H)}
  if(T.neb){ctx.save();ctx.globalCompositeOperation="lighter";for(let i=0;i<7;i++){const x=rnd()*W,y=rnd()*H,r=(0.25+rnd()*0.35)*Math.max(W,H),c=["#7a2fd0","#3a52e0","#c03fb0","#1fa0d8"][i%4];const q=ctx.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c+"40");q.addColorStop(1,c+"00");ctx.fillStyle=q;ctx.fillRect(0,0,W,H)}ctx.restore()}
  if(T.stars){for(let i=0;i<W*H/(u*u)*0.9;i++){const x=rnd()*W,y=rnd()*H,r=rnd()**3*u*0.22+u*0.03;ctx.globalAlpha=0.25+rnd()*0.7;ctx.fillStyle=rnd()<0.15?T.acc:"#ffffff";ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}ctx.globalAlpha=1}
  // рамка
  const m=4*u;ctx.strokeStyle=T.medal?goldGrad(ctx,0,0,W,H):T.ring;ctx.lineWidth=u*(T.medal?0.45:0.25);ctx.strokeRect(m,m,W-2*m,H-2*m);ctx.lineWidth=u*0.08;ctx.strokeRect(m+u*0.9,m+u*0.9,W-2*m-1.8*u,H-2*m-1.8*u);
  ctx.textAlign="center";ctx.textBaseline="middle";
  // заголовок
  const tag=(o.tag||"THE SKY ON THE DAY YOU WERE BORN").toUpperCase();ctx.fillStyle=T.medal?goldGrad(ctx,W*0.2,0,W*0.8,0):T.acc;let fs=prFit(ctx,tag,W*0.74,2.3*u,600,0.35);ctx.font=`600 ${fs}px ${SERIF}`;prSpaced(ctx,tag,W/2,H*L.tag,fs*0.35);
  const nm=o.name||"";if(nm){ctx.fillStyle=T.medal?goldGrad(ctx,W*0.15,H*0.1,W*0.85,H*0.18):T.fg;if(T.medal){ctx.shadowColor="#000a";ctx.shadowBlur=u*0.8}fs=prFit(ctx,nm,W*0.8,7.2*u,400,0.02);ctx.font=`400 ${fs}px ${SERIF}`;prSpaced(ctx,nm,W/2,H*L.nm,fs*0.02);ctx.shadowBlur=0}
  // колесо
  const R=L.R,cx=W/2,cy=H*L.cy;
  if(T.medal&&o._medal){const M=o._medal,mc=M.width/2,mr=M._r;ctx.save();ctx.shadowColor="#000";ctx.shadowBlur=R*0.06;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fillStyle="#000";ctx.fill();ctx.restore();
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.clip();ctx.drawImage(M,mc-mr,mc-mr,2*mr,2*mr,cx-R,cy-R,2*R,2*R);ctx.restore()}
  else drawWheel(ctx,cx,cy,R,C,T,o);
  // підпис
  const p=C.p,dt=`${p.d} ${MON_EN[p.m-1]} ${p.y}`.toUpperCase()+(p.timeKnown?`  ·  ${String(p.h).padStart(2,"0")}:${String(p.mi).padStart(2,"0")}`:"");
  ctx.fillStyle=T.fg;fs=prFit(ctx,dt,W*0.8,3.1*u,600,0.25);ctx.font=`600 ${fs}px ${SERIF}`;prSpaced(ctx,dt,W/2,H*L.dt,fs*0.25);
  const pl=(o.place||"").toUpperCase();if(pl){fs=prFit(ctx,pl,W*0.8,2.5*u,400,0.28);ctx.font=`400 ${fs}px ${SERIF}`;ctx.fillStyle=T.fg;prSpaced(ctx,pl,W/2,H*L.pl,fs*0.28)}
  if(o.coords){const cs=`${Math.abs(p.lat).toFixed(2)}°${p.lat>=0?"N":"S"}  ·  ${Math.abs(p.lon).toFixed(2)}°${p.lon>=0?"E":"W"}`;ctx.font=`400 ${1.7*u}px ${SERIF}`;ctx.fillStyle=T.acc;prSpaced(ctx,cs,W/2,H*L.co,1.7*u*0.3)}
  if(o.texts)drawBig3Text(ctx,W,H,C,T,H*0.69,H*0.935);
  // велика трійка
  if(o.big3&&!o.texts){const items=[["su",C.pos.su],["mo",C.pos.mo]];if(C.H)items.push(["asc",C.H.asc]);const lab=items.map(([k,l])=>[k,`${k==="asc"?"RISING":PL_EN[k].toUpperCase()} IN ${SIGN_EN[Math.floor(l/30)].toUpperCase()}`]);
    ctx.font=`600 ${2*u}px ${SERIF}`;const gs=2.6*u,gap=3.2*u,ws=lab.map(x=>[...x[1]].reduce((a,c)=>a+ctx.measureText(c).width,0)+2*u*0.18*(x[1].length-1)+gs*1.3);let tot=ws.reduce((a,b)=>a+b,0)+gap*(lab.length-1),sc=Math.min(1,W*0.84/tot);
    ctx.save();ctx.translate(W/2,H*0.905);ctx.scale(sc,sc);let x=-tot/2;lab.forEach(([k,t],i)=>{const gx=x+gs*0.5;if(k==="asc"){ctx.font=`700 ${1.6*u}px ${SERIF}`;ctx.fillStyle=T.acc;ctx.fillText("AC",gx,0)}else drawGlyph(ctx,PL_G[k],gx,0,gs,T.acc);
      ctx.font=`600 ${2*u}px ${SERIF}`;ctx.fillStyle=T.fg;ctx.textAlign="left";let tx=x+gs*1.3;for(const c of t){ctx.fillText(c,tx,0);tx+=ctx.measureText(c).width+2*u*0.18}ctx.textAlign="center";
      x+=ws[i]+gap;if(i<lab.length-1){ctx.fillStyle=T.dim;ctx.beginPath();ctx.arc(x-gap/2,0,u*0.25,0,7);ctx.fill()}});ctx.restore()}
  if(!C.H&&o.note!==false){ctx.font=`italic 400 ${1.45*u}px ${SERIF}`;ctx.fillStyle=T.dim;ctx.fillText("Birth time unknown — chart cast for noon, houses and rising sign not shown",W/2,H*(o.texts?0.95:0.94))}}
function drawWheel(ctx,cx,cy,R,C,T,o){const u=R/40;const asc=C.H?C.H.asc:0;const A=l=>(180+((l-asc)%360+360)%360)*Math.PI/180;
  const X=(l,r)=>cx+r*Math.cos(A(l)),Y=(l,r)=>cy-r*Math.sin(A(l));
  const r0=R,r1=R*0.84,r2=R*0.80,r3=R*0.44;
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fillStyle=T.inner+(T.stars?"cc":"");ctx.fill();ctx.restore();
  const circ=(r,w,c)=>{ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()};
  circ(r0,u*0.35,T.acc);circ(r0-u*0.8,u*0.08,T.ring);circ(r1,u*0.25,T.acc);circ(r2,u*0.08,T.ring);circ(r3,u*0.2,T.ring);
  const line=(l,ra,rb,w,c)=>{ctx.beginPath();ctx.moveTo(X(l,ra),Y(l,ra));ctx.lineTo(X(l,rb),Y(l,rb));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()};
  for(let d=0;d<360;d++){const L=d%30===0?0:d%10===0?0.035:d%5===0?0.025:0.012;if(L)line(d,r1,r1-R*L,u*0.07,T.ring)}
  for(let i=0;i<12;i++){line(i*30,r0-u*0.8,r1,u*0.15,T.acc);drawGlyph(ctx,SIGN_G[i],X(i*30+15,(r0+r1)/2-u*0.3),Y(i*30+15,(r0+r1)/2-u*0.3),R*0.075,T.acc)}
  if(C.H){C.H.cusps.forEach((c,i)=>{const ax=i%3===0;line(c,r3,ax?r1:r2,ax?u*0.3:u*0.1,ax?T.acc:T.dim);
      const nx=C.H.cusps[(i+1)%12],mid=c+(((nx-c)%360)+360)%360/2;ctx.font=`600 ${R*0.035}px ${SERIF}`;ctx.fillStyle=T.dim;ctx.fillText(String(i+1),X(mid,r3+R*0.05),Y(mid,r3+R*0.05))});
    ctx.font=`700 ${R*0.042}px ${SERIF}`;ctx.fillStyle=T.acc;const lab=(l,t)=>{ctx.fillText(t,X(l,r0+R*0.06),Y(l,r0+R*0.06))};lab(C.H.asc,"AC");lab(C.H.mc,"MC");lab(C.H.asc+180,"DC");lab(C.H.mc+180,"IC")}
  if(o.aspects!==false)for(const a of C.asp){if(a.asp.a===0)continue;ctx.beginPath();ctx.moveTo(X(C.pos[a.a],r3),Y(C.pos[a.a],r3));ctx.lineTo(X(C.pos[a.b],r3),Y(C.pos[a.b],r3));
    ctx.strokeStyle=a.asp.hard?T.hard:T.soft;ctx.globalAlpha=a.asp.a===60?0.55:0.8;ctx.lineWidth=u*(a.asp.a===180||a.asp.a===90?0.16:0.11);ctx.stroke();ctx.globalAlpha=1}
  const pl=PORD.map(k=>({k,l:C.pos[k],d:C.pos[k]})).sort((a,b)=>a.l-b.l);
  for(let it=0;it<40;it++){let mv=false;for(let i=0;i<pl.length;i++){const a=pl[i],b=pl[(i+1)%pl.length];let gap=(((b.d-a.d)%360)+360)%360;if(gap<8.5){a.d-=(8.5-gap)/2;b.d+=(8.5-gap)/2;mv=true}}if(!mv)break}
  for(const q of pl){line(q.l,r1,r1-R*0.05,u*0.22,T.fg);const rg=R*0.68;drawGlyph(ctx,PL_G[q.k],X(q.d,rg),Y(q.d,rg),R*0.085,T.fg);
    const dg=Math.floor(q.l%30),mi=Math.floor((q.l%1)*60);ctx.font=`600 ${R*0.032}px ${SERIF}`;ctx.fillStyle=T.acc;ctx.fillText(`${dg}°${String(mi).padStart(2,"0")}′${C.P[q.k].retro?" ℞":""}`,X(q.d,R*0.565),Y(q.d,R*0.565))}
  ctx.beginPath();ctx.arc(cx,cy,u*0.5,0,7);ctx.fillStyle=T.acc;ctx.fill()}
/* ---- файли ---- */
function b64ToBytes(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function bytesToB64(u){let s="";const ch=0x8000;for(let i=0;i<u.length;i+=ch)s+=String.fromCharCode.apply(null,u.subarray(i,i+ch));return btoa(s)}
function jpgDpi(u,dpi){if(u[2]===0xFF&&u[3]===0xE0&&u[6]===0x4A&&u[7]===0x46){u[13]=1;u[14]=dpi>>8;u[15]=dpi&255;u[16]=dpi>>8;u[17]=dpi&255}return u}
function pdfFromJpeg(jpg,wPx,hPx,wPt,hPt){const enc=new TextEncoder(),parts=[],offs=[];let len=0;const push=x=>{const b=typeof x==="string"?enc.encode(x):x;parts.push(b);len+=b.length};
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");const obj=(n,body,stream)=>{offs[n]=len;push(`${n} 0 obj\n${body}\n`);if(stream){push("stream\n");push(stream);push("\nendstream\n")}push("endobj\n")};
  const content=`q ${wPt.toFixed(2)} 0 0 ${hPt.toFixed(2)} 0 0 cm /Im0 Do Q`;
  obj(1,"<< /Type /Catalog /Pages 2 0 R >>");obj(2,"<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt.toFixed(2)} ${hPt.toFixed(2)}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>`);
  obj(4,`<< /Length ${content.length} >>`,enc.encode(content));
  obj(5,`<< /Type /XObject /Subtype /Image /Width ${wPx} /Height ${hPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>`,jpg);
  const xref=len;let x=`xref\n0 6\n0000000000 65535 f \n`;for(let i=1;i<=5;i++)x+=String(offs[i]).padStart(10,"0")+" 00000 n \n";push(x+`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  const out=new Uint8Array(len);let p=0;for(const b of parts){out.set(b,p);p+=b.length}return out}
async function prRender(C,o,s,maxSide){let [W,H]=prPx(s);if(maxSide){const k=maxSide/Math.max(W,H);W=Math.round(W*k);H=Math.round(H*k)}
  const T=PR_THEMES[o.theme]||{};let medal=null;
  if(T.medal){const R=o.texts?Math.min(W*0.33,H*0.215):Math.min(W*0.40,H*0.285),old=MAG.dpi;MAG.dpi=Math.min(1200,2*R/MAG.dia*25.4*1.02);try{medal=await drawMagnet(C,C.p,{name:"",date:"",city:""})}finally{MAG.dpi=old}medal._r=MAG.dia/2*(2*R/MAG.dia*1.02);}
  const cv=document.createElement("canvas");cv.width=W;cv.height=H;const ctx=cv.getContext("2d");drawPoster(ctx,W,H,C,{...o,_medal:medal});if(medal)prFree(medal);return cv}
function prWatermark(cv){const ctx=cv.getContext("2d"),W=cv.width,H=cv.height;ctx.save();ctx.translate(W/2,H/2);ctx.rotate(-Math.PI/6);ctx.font=`700 ${W*0.11}px ${SERIF}`;ctx.fillStyle="rgba(255,255,255,0.22)";ctx.strokeStyle="rgba(0,0,0,0.18)";ctx.lineWidth=W*0.003;ctx.textAlign="center";ctx.textBaseline="middle";
  for(const dy of [-0.32,0,0.32]){ctx.fillText("PREVIEW",0,dy*H);ctx.strokeText("PREVIEW",0,dy*H)}ctx.restore();return cv}
const prFree=cv=>{cv.width=1;cv.height=1};
async function prFiles(C,o,sizes,fmts,base){const files=[];
  for(const id of sizes){const s=PR_SIZES.find(x=>x.id===id);await new Promise(r=>setTimeout(r,30));const cv=await prRender(C,o,s);const [wi,hi]=prIn(s);
    if(fmts.jpg||fmts.pdf){const jb=jpgDpi(b64ToBytes(cv.toDataURL("image/jpeg",0.92).split(",")[1]),s.dpi);
      if(fmts.jpg)files.push({name:`${base}_${id}.jpg`,b64:bytesToB64(jb),type:"image/jpeg"});
      if(fmts.pdf)files.push({name:`${base}_${id}.pdf`,b64:bytesToB64(pdfFromJpeg(jb,cv.width,cv.height,wi*72,hi*72)),type:"application/pdf"})}
    if(fmts.png){const d=cv.toDataURL("image/png");files.push({name:`${base}_${id}.png`,b64:(typeof pngWithDpi==="function"?pngWithDpi(d,s.dpi):d.split(",")[1]),type:"image/png"})}
    prFree(cv)}
  return files}
/* ---- замовлення ---- */
let prOrders=store.get("prod-orders",[]);
function prSave(){store.set("prod-orders",prOrders)}
function prPurge(){const now=Date.now(),lim=30*86400000;let n=0;prOrders.forEach(x=>{if(x.st==="done"&&x.doneAt&&now-x.doneAt>lim&&!x.purged){Object.assign(x,{name:"",y:0,m:0,d:0,h:0,mi:0,place:"",lat:0,lon:0,purged:true});n++}});if(n)prSave();return n}
const PR_ST={new:"🆕 Нове",made:"🖨 Файли готові",done:"✅ Відправлено"};
function prOffStr(t,tz){const o=AST.tzOffsetMin(t,tz);if(o==null)return "невідомий пояс";const s=o<0?"−":"+",a=Math.abs(o);return `UTC${s}${String(Math.floor(a/60)).padStart(2,"0")}:${String(a%60).padStart(2,"0")}`}
function prTZs(){try{return Intl.supportedValuesOf("timeZone")}catch(e){return ["Europe/Kiev","Europe/London","Europe/Berlin","America/New_York","America/Chicago","America/Denver","America/Los_Angeles","Australia/Sydney"]}}
function openProd(){prPurge();openSheet("🛍 Виробництво постерів",`<p class="small">Персоналізовані постери натальної карти англійською для продажу на Etsy. Дані покупців зберігаються лише на цьому пристрої; через 30 днів після відправлення особисті дані видаляються автоматично.</p>
  <div class="row" style="gap:8px"><button class="btn" id="pr-new">＋ Нове замовлення</button></div><div id="pr-list" style="margin-top:12px"></div>`);
  const L=$("pr-list");L.innerHTML=prOrders.length?[...prOrders].reverse().map(x=>`<div class="it" style="cursor:pointer" data-o="${x.id}"><div class="gl">🪐</div><div><b>${esc(x.order||"без №")}</b> ${x.purged?"<span class='tiny mute'>(дані видалено)</span>":"· "+esc(x.name||"")}<small>${PR_ST[x.st]||""} · ${PR_THEMES[x.theme]?PR_THEMES[x.theme].n:""} · ${new Date(x.created).toLocaleDateString("uk-UA")}</small></div></div>`).join(""):`<p class="small mute">Замовлень ще немає.</p>`;
  L.querySelectorAll("[data-o]").forEach(e=>e.onclick=()=>{const x=prOrders.find(q=>q.id===e.dataset.o);if(x&&!x.purged)prEdit(x)});$("pr-new").onclick=()=>prEdit(null)}
function prEdit(x){x=x||{id:"o"+Date.now(),order:"",name:"",y:1995,m:6,d:15,h:12,mi:0,timeKnown:true,place:"",lat:"",lon:"",tz:"",theme:"magic",tag:"THE SKY ON THE DAY YOU WERE BORN",st:"new",created:Date.now(),big3:true,coords:true,aspects:true};
  const dv=`${x.y}-${String(x.m).padStart(2,"0")}-${String(x.d).padStart(2,"0")}`,tv=`${String(x.h).padStart(2,"0")}:${String(x.mi).padStart(2,"0")}`;
  openSheet(x.order?`Замовлення ${x.order}`:"Нове замовлення",`
  <label class="f">Номер замовлення Etsy</label><input id="pr-ord" value="${esc(x.order)}" placeholder="напр. 3456789012">
  <label class="f">Ім'я на постері (латиницею)</label><input id="pr-nm" value="${esc(x.name)}" placeholder="Olivia Grace" maxlength="40">
  <label class="f">Дата народження</label><input id="pr-date" type="date" value="${dv}" min="1900-01-01" max="2100-12-31">
  <label class="f">Час народження (місцевий)</label><div class="row"><input id="pr-time" type="time" value="${tv}" ${x.timeKnown?"":"disabled"}><label class="row small" style="flex:none;gap:6px"><input id="pr-unk" type="checkbox" ${x.timeKnown?"":"checked"}> невідомий</label></div>
  <label class="f">Місце народження</label><div class="row"><input id="pr-q" placeholder="London / New York / Lviv" value="${esc(x.place)}"><button class="btn sec" id="pr-find" style="flex:none">🔍</button></div>
  <div id="pr-res"></div>
  <div class="grid2"><div><label class="f">Широта</label><input id="pr-lat" type="number" step="0.0001" value="${x.lat}"></div><div><label class="f">Довгота</label><input id="pr-lon" type="number" step="0.0001" value="${x.lon}"></div></div>
  <label class="f">Часовий пояс (IANA)</label><input id="pr-tz" list="pr-tzl" value="${esc(x.tz)}" placeholder="Europe/London"><datalist id="pr-tzl">${prTZs().map(z=>`<option value="${z}">`).join("")}</datalist>
  <label class="f">Підпис місця на постері</label><input id="pr-pl" value="${esc(x.place)}" placeholder="London, United Kingdom">
  <label class="f">Верхній рядок</label><input id="pr-tag" value="${esc(x.tag)}">
  <label class="f">Стиль</label><select id="pr-th">${Object.entries(PR_THEMES).map(([k,t])=>`<option value="${k}" ${x.theme===k?"selected":""}>${t.n}</option>`).join("")}</select>
  <div class="row small" style="gap:14px;margin-top:8px;flex-wrap:wrap"><label><input type="checkbox" id="pr-b3" ${x.big3?"checked":""}> Sun · Moon · Rising</label><label><input type="checkbox" id="pr-tx" ${x.texts?"checked":""}> 📝 з поясненнями</label><label><input type="checkbox" id="pr-co" ${x.coords?"checked":""}> координати</label><label><input type="checkbox" id="pr-as" ${x.aspects?"checked":""}> аспекти</label></div>
  <div id="pr-chk" class="small" style="margin-top:10px"></div>
  <button class="btn" id="pr-prev" style="margin-top:10px">👁 Попередній перегляд</button>
  <div id="pr-pv" style="margin-top:10px;text-align:center"></div>
  <div class="card" style="margin-top:12px"><h2>📦 Файли для покупця</h2>
   <label class="row small" style="gap:6px"><input type="radio" name="pr-mode" value="etsy" checked> Комплект Etsy: 8×10, 11×14, 16×20, A4, A3</label>
   <label class="row small" style="gap:6px"><input type="radio" name="pr-mode" value="one"> Один розмір: <select id="pr-sz" style="margin-left:6px">${PR_SIZES.map(s=>`<option value="${s.id}">${s.n} · ${s.dpi} dpi</option>`).join("")}</select></label>
   <div class="row small" style="gap:14px;margin-top:6px"><label><input type="checkbox" id="pr-fj" checked> JPG</label><label><input type="checkbox" id="pr-fp"> PDF</label><label><input type="checkbox" id="pr-fn"> PNG</label></div>
   <div class="tiny mute">Etsy приймає до 5 файлів по 20 МБ на цифрове замовлення: для комплекту обирайте лише JPG (або лише PDF).</div>
   <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" id="pr-exp">⬇ Створити файли</button><button class="btn sec" id="pr-wm">🔒 Прев'ю з водяним знаком</button></div>
   <div id="pr-msg" class="small" style="margin-top:8px"></div></div>
  <div class="card" style="margin-top:12px"><h2>🖨 Друк через Gelato</h2>
   <div class="small">Для оголошень з друкованим постером: Gelato друкує й надсилає покупцю.</div>
   <label class="row small" style="gap:6px;margin-top:8px">Розмір, який замовив покупець: <select id="pr-gsz">${PR_GELATO.map(i=>{const z=PR_SIZES.find(q=>q.id===i);return `<option value="${i}">${z.n} · ${z.dpi} dpi</option>`}).join("")}</select></label>
   <label class="row small" style="gap:6px;margin-top:6px"><input type="checkbox" id="pr-gbl" checked> Поля під обріз 3 мм з кожного боку (рекомендовано)</label>
   <button class="btn" id="pr-gel" style="margin-top:10px">⬇ Файл для Gelato (PDF)</button>
   <div id="pr-gmsg" class="small" style="margin-top:8px"></div>
   <details class="small" style="margin-top:8px"><summary>Як передати в друк</summary>
    <ol style="margin:6px 0 0 18px;padding:0"><li>Замовлення з Etsy саме з'являється в кабінеті Gelato (Orders).</li><li>Відкрийте його й завантажте цей PDF як макет (той самий розмір, що в замовленні).</li><li>Перевірте прев'ю й підтвердьте — Gelato надрукує, відправить і передасть трек-номер в Etsy.</li></ol>
    <div class="tiny mute" style="margin-top:6px">Яскраві фіолетові й бірюзові відтінки на папері виходять трохи м'якшими, ніж на екрані, — це нормально для друку. Перше замовлення варто зробити собі як пробне.</div></details></div>
  <div class="row" style="gap:8px;margin-top:10px"><select id="pr-st">${Object.entries(PR_ST).map(([k,v])=>`<option value="${k}" ${x.st===k?"selected":""}>${v}</option>`).join("")}</select><button class="btn sec" id="pr-save">💾 Зберегти</button><button class="btn sec" id="pr-del">🗑</button></div>
  <button class="btn sec" style="margin-top:8px" id="pr-back">← До списку</button>`);
  $("pr-unk").onchange=e=>{$("pr-time").disabled=e.target.checked;chk()};
  const read=()=>{const dv=$("pr-date").value;if(!/^\d{4}-\d\d-\d\d$/.test(dv))return {err:"Вкажіть дату народження"};const [y,m,d]=dv.split("-").map(Number);const unk=$("pr-unk").checked;const [h,mi]=($("pr-time").value||"12:00").split(":").map(Number);
    const lat=parseFloat($("pr-lat").value),lon=parseFloat($("pr-lon").value),tz=$("pr-tz").value.trim();
    if(isNaN(lat)||isNaN(lon)||Math.abs(lat)>89.9||Math.abs(lon)>180)return {err:"Знайдіть місто або введіть координати"};if(!tz||AST.tzOffsetMin(Date.UTC(y,m-1,d),tz)==null)return {err:"Вкажіть правильний часовий пояс (напр. Europe/London)"};
    Object.assign(x,{order:$("pr-ord").value.trim(),name:$("pr-nm").value.trim(),y,m,d,h:unk?12:h,mi:unk?0:mi,timeKnown:!unk,lat,lon,tz,place:$("pr-pl").value.trim()||$("pr-q").value.trim(),tag:$("pr-tag").value.trim(),theme:$("pr-th").value,big3:$("pr-b3").checked,texts:$("pr-tx").checked,coords:$("pr-co").checked,aspects:$("pr-as").checked,st:$("pr-st").value});return {ok:true}};
  const chart=()=>computeChart({y:x.y,m:x.m,d:x.d,h:x.h,mi:x.mi,timeKnown:x.timeKnown,lat:x.lat,lon:x.lon,tz:x.tz,off:""});
  const chk=()=>{const r=read();if(r.err){$("pr-chk").innerHTML=`<span style="color:#ff9a9a">⚠️ ${r.err}</span>`;return null}const C=chart();
    $("pr-chk").innerHTML=`<div class="okb">✔ Перевірка: ${x.timeKnown?`${String(x.h).padStart(2,"0")}:${String(x.mi).padStart(2,"0")} місцевого часу = ${prOffStr(C.t,x.tz)} (з урахуванням літнього часу й історії пояса) → ${new Date(C.t).toISOString().slice(0,16).replace("T"," ")} UTC`:"час невідомий — карта на полудень, без домів і асцендента"}<br>☉ ${SIGN_EN[Math.floor(C.pos.su/30)]} · ☽ ${SIGN_EN[Math.floor(C.pos.mo/30)]}${C.H?` · AC ${SIGN_EN[Math.floor(C.H.asc/30)]}`:""}${!x.timeKnown&&Math.floor(AST.lonAt("mo",C.t-12*3600000)/30)!==Math.floor(AST.lonAt("mo",C.t+12*3600000)/30)?`<br><b>⚠️ Місяць цього дня змінює знак — без часу знак Місяця може бути неточним.</b>`:""}</div>`;return C};
  ["pr-date","pr-time","pr-lat","pr-lon","pr-tz"].forEach(i=>$(i).addEventListener("change",chk));
  $("pr-find").onclick=async()=>{const q=$("pr-q").value.trim();if(!q)return;$("pr-res").innerHTML=`<div class="small mute">Шукаю…</div>`;
    try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=en&format=json`);const j=await r.json();const R=j.results||[];
      $("pr-res").innerHTML=R.length?R.map((c,i)=>`<div class="it" style="cursor:pointer" data-i="${i}"><div class="gl">📍</div><div><b>${esc(c.name)}</b><small>${esc([c.admin1,c.country].filter(Boolean).join(", "))} · ${c.latitude.toFixed(2)}, ${c.longitude.toFixed(2)} · ${esc(c.timezone||"")}</small></div></div>`).join(""):`<div class="small mute">Не знайдено — введіть координати вручну.</div>`;
      $("pr-res").querySelectorAll("[data-i]").forEach(e=>e.onclick=()=>{const c=R[+e.dataset.i];$("pr-lat").value=c.latitude.toFixed(4);$("pr-lon").value=c.longitude.toFixed(4);$("pr-tz").value=c.timezone||"";$("pr-pl").value=`${c.name}, ${c.country||""}`.replace(/, $/,"");$("pr-res").innerHTML="";chk()})}
    catch(e){$("pr-res").innerHTML=`<div class="small" style="color:#ff9a9a">Немає з'єднання — введіть координати й пояс вручну.</div>`}};
  const opts=()=>({theme:x.theme,name:x.name,place:x.place,tag:x.tag,big3:x.big3,texts:x.texts,coords:x.coords,aspects:x.aspects,seed:(x.y*400+x.m*31+x.d)|0});
  const base=()=>`${(x.order||"order").replace(/[^\w-]/g,"")}_${x.theme}`;
  $("pr-prev").onclick=async()=>{const C=chk();if(!C)return;$("pr-pv").innerHTML='<div class="small mute">⏳ Малюю…</div>';const s=PR_SIZES.find(z=>z.id==="8x10");const cv=await prRender(C,opts(),s,1000);$("pr-pv").innerHTML="";const im=new Image();im.src=cv.toDataURL("image/jpeg",0.9);im.style.cssText="width:100%;max-width:520px;border-radius:8px;box-shadow:0 4px 20px #0006";$("pr-pv").appendChild(im);prFree(cv)};
  $("pr-wm").onclick=async()=>{const C=chk();if(!C)return;const cv=prWatermark(await prRender(C,opts(),PR_SIZES[0],1500));const b64=cv.toDataURL("image/jpeg",0.85).split(",")[1];prFree(cv);
    try{const r=await saveFiles([{name:`${base()}_preview.jpg`,b64,type:"image/jpeg"}]);$("pr-msg").textContent=r==="downloaded"?"Прев'ю збережено в «Завантаження».":"Готово."}catch(e){$("pr-msg").textContent="Помилка: "+(e.message||e)}};
  $("pr-exp").onclick=async()=>{const C=chk();if(!C)return;const mode=document.querySelector('input[name="pr-mode"]:checked').value;const sizes=mode==="etsy"?PR_ETSY_SET:[$("pr-sz").value];
    const f={jpg:$("pr-fj").checked,pdf:$("pr-fp").checked,png:$("pr-fn").checked};if(!f.jpg&&!f.pdf&&!f.png){$("pr-msg").textContent="Оберіть формат";return}
    $("pr-msg").textContent=`⏳ Малюю ${sizes.length} розмір(и) у високій роздільності… це може зайняти до хвилини.`;
    try{const files=await prFiles(C,opts(),sizes,f,base());const big=files.filter(q=>q.b64.length*0.75>20*1024*1024).map(q=>q.name);
      const r=await saveFiles(files);if(x.st==="new")x.st="made";upsert();$("pr-st").value=x.st;
      $("pr-msg").innerHTML=`${r==="downloaded"?"Файли збережено в «Завантаження»":"Готово"}: ${files.length} шт.${big.length?`<br>⚠️ Більше 20 МБ (Etsy не прийме): ${big.join(", ")} — оберіть JPG.`:""}`}
    catch(e){$("pr-msg").textContent="Не вдалося: "+(e.message||e)+" — спробуйте менший розмір."}};
  $("pr-gel").onclick=async()=>{const C=chk();if(!C)return;const id=$("pr-gsz").value,bl=$("pr-gbl").checked?3:0,s0=PR_SIZES.find(z=>z.id===id),s1=prBleed(s0,bl);
    $("pr-gmsg").textContent="⏳ Малюю файл для друку…";
    try{await new Promise(r=>setTimeout(r,30));const cv=await prRender(C,opts(),s1);const jb=jpgDpi(b64ToBytes(cv.toDataURL("image/jpeg",0.95).split(",")[1]),s1.dpi);const [wi,hi]=prIn(s1);
      const name=`${base()}_GELATO_${id}${bl?"_bleed3mm":""}.pdf`;const pdf=pdfFromJpeg(jb,cv.width,cv.height,wi*72,hi*72);prFree(cv);
      const r=await saveFiles([{name,b64:bytesToB64(pdf),type:"application/pdf"}]);if(x.st==="new")x.st="made";upsert();$("pr-st").value=x.st;
      $("pr-gmsg").innerHTML=`${r==="downloaded"?"Збережено в «Завантаження»":"Готово"}: <b>${esc(name)}</b> · ${(wi*25.4).toFixed(0)}×${(hi*25.4).toFixed(0)} мм · ${(pdf.length/1048576).toFixed(1)} МБ`}
    catch(e){$("pr-gmsg").textContent="Не вдалося: "+(e.message||e)}};
  const upsert=()=>{const i=prOrders.findIndex(q=>q.id===x.id);if(x.st==="done"&&!x.doneAt)x.doneAt=Date.now();if(i>=0)prOrders[i]=x;else prOrders.push(x);prSave()};
  $("pr-save").onclick=()=>{const r=read();if(r.err){$("pr-chk").innerHTML=`<span style="color:#ff9a9a">⚠️ ${r.err}</span>`;return}upsert();$("pr-msg").textContent="Збережено."};
  $("pr-del").onclick=()=>{if(!confirm("Видалити замовлення?"))return;prOrders=prOrders.filter(q=>q.id!==x.id);prSave();openProd()};
  $("pr-back").onclick=()=>openProd();
  if(x.lat!=="")chk()}
