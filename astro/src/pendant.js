/* ---------- Кулон з натальною картою: векторні файли для лазера ---------- */
const PEN={cut:"#FF0000",eng:"#000000",cutW:0.05};
const f2=v=>(Math.round(v*1000)/1000).toString();
const f6=v=>(Math.round(v*1e7)/1e7).toString();
/* символ (заливка) по центру в точці x,y; size — висота «кегля» у мм */
function glyphAt(ch,x,y,size,set){const g=(set||GSYM)[ch];if(!g)return "";const k=size/GLYPH_UPM,[x0,y0,x1,y1]=g[2];
  const cx=(x0+x1)/2,cy=(y0+y1)/2;return `<path fill="${PEN.eng}" stroke="none" transform="translate(${f2(x-cx*k)} ${f2(y+cy*k)}) scale(${f6(k)} ${f6(-k)})" d="${g[0]}"/>`}
/* рядок тексту жирним шрифтом, по центру; повертає {svg,w} */
function textLine(str,cx,baseY,size,maxW){str=String(str||"").replace(/'/g,"’");let k=size/GLYPH_UPM;
  const chars=[...str].map(c=>GTXT[c]||GTXT["?"]);let w=chars.reduce((a,g)=>a+g[1],0)*k;
  if(maxW&&w>maxW){k*=maxW/w;w=maxW}
  let x=cx-w/2,out="";for(const g of chars){if(g[0])out+=`<path fill="${PEN.eng}" stroke="none" transform="translate(${f2(x)} ${f2(baseY)}) scale(${f6(k)} ${f6(-k)})" d="${g[0]}"/>`;x+=g[1]*k}
  return {svg:out,w,size:k*GLYPH_UPM}}
/* контур кулона з вушком (різка) */
function pendantOutline(R){const rb=Math.max(2.8,R*0.18),y0=-(R+rb*0.62),y=(R*R-rb*rb+y0*y0)/(2*y0),x=Math.sqrt(Math.max(0,R*R-y*y));
  return {svg:`<path fill="none" stroke="${PEN.cut}" stroke-width="${PEN.cutW}" d="M ${f2(x)} ${f2(y)} A ${f2(R)} ${f2(R)} 0 1 1 ${f2(-x)} ${f2(y)} A ${f2(rb)} ${f2(rb)} 0 1 1 ${f2(x)} ${f2(y)} Z"/><circle cx="0" cy="${f2(y0)}" r="${f2(Math.min(1.4,rb*0.45))}" fill="none" stroke="${PEN.cut}" stroke-width="${PEN.cutW}"/>`,top:y0-rb}}
function svgWrap(D,top,body,title){const R=D/2,m=1,x=-R-m,y=top-m,w=D+2*m,h=R+m-y;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${f2(w)}mm" height="${f2(h)}mm" viewBox="${f2(x)} ${f2(y)} ${f2(w)} ${f2(h)}">\n<title>${esc(title)}</title>\n<desc>Червоний (#FF0000) — різка, чорний — гравіювання. Розміри в мм. Створено в застосунку «Медична астрологія».</desc>\n${body}\n</svg>`}
function pendantFront(C,D,opt={}){const R=D/2,eng=PEN.eng,lw=Math.max(0.25,D*0.008);
  const rOut=R-0.9,band=R*0.2,rIn=rOut-band,gS=band*0.62,rP=rIn-band*0.82,pS=band*0.66,rA=R*0.3;
  const asc=C.H?C.H.asc:0;const P=(lon,r)=>{const a=(180+n360(lon-asc))*Math.PI/180;return [r*Math.cos(a),-r*Math.sin(a)]};
  const O=pendantOutline(R);let b=O.svg;
  const ln=(p1,p2,w)=>`<line x1="${f2(p1[0])}" y1="${f2(p1[1])}" x2="${f2(p2[0])}" y2="${f2(p2[1])}" stroke="${eng}" stroke-width="${f2(w)}" stroke-linecap="round"/>`;
  const circ=(r,w)=>`<circle cx="0" cy="0" r="${f2(r)}" fill="none" stroke="${eng}" stroke-width="${f2(w)}"/>`;
  b+=circ(rOut,lw*1.2)+circ(rIn,lw);
  for(let i=0;i<12;i++){b+=ln(P(i*30,rIn),P(i*30,rOut),lw*0.8);const [x,y]=P(i*30+15,(rIn+rOut)/2);b+=glyphAt(SIGNS[i].g,x,y,gS)}
  // будинки
  if(C.H){C.H.cusps.forEach((cu,i)=>{const ax=i%3===0;b+=ln(P(cu,rA),P(cu,rP-pS*0.8),ax?lw*1.25:lw*0.6)})}
  // планети з розведенням
  const minSep=(pS*1.18)/rP*180/Math.PI;const pl=PORD.map(k=>({k,l:C.pos[k],d:C.pos[k]})).sort((a,b)=>a.l-b.l);
  for(let it=0;it<60;it++){let mv=false;for(let i=0;i<pl.length;i++){const a=pl[i],c=pl[(i+1)%pl.length];const gap=n360(c.d-a.d);if(gap<minSep){a.d-=(minSep-gap)/2;c.d+=(minSep-gap)/2;mv=true}}if(!mv)break}
  for(const q of pl){b+=ln(P(q.l,rIn),P(q.l,rIn-band*0.28),lw*0.8);const [x,y]=P(q.d,rP);b+=glyphAt(PL[q.k].g,x,y,pS)}
  // аспекти — «сузір'я» в центрі: лише найточніші
  if(opt.aspects!==false){b+=circ(rA,lw*0.8);
    const A=C.asp.filter(a=>a.asp.a!==0&&a.orb<=4).slice(0,9);
    for(const a of A)b+=ln(P(C.pos[a.a],rA),P(C.pos[a.b],rA),lw*0.55);
    const used=new Set(A.flatMap(a=>[a.a,a.b]));for(const k of used){const [x,y]=P(C.pos[k],rA);b+=`<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(lw*0.9)}" fill="${eng}"/>`}}
  else b+=circ(rA,lw*0.8);
  return svgWrap(D,O.top,b,"Кулон — лицьовий бік")}
function pendantBack(C,p,D,lines){const R=D/2,lw=Math.max(0.25,D*0.008);const O=pendantOutline(R);
  let b=O.svg+`<circle cx="0" cy="0" r="${f2(R-0.9)}" fill="none" stroke="${PEN.eng}" stroke-width="${f2(lw*1.2)}"/>`;
  const su=SIGNS[sIdx(C.pos.su)];b+=glyphAt(su.g,0,-R*0.48,R*0.42);
  const maxW=R*1.55;let y=-R*0.02;
  const L=lines.filter(x=>x&&x.t.trim());const sizes={name:R*0.24,info:R*0.15};
  for(const l of L){const t=textLine(l.t,0,y+sizes[l.k]*0.72,sizes[l.k],l.k==="name"?maxW:maxW*0.92);b+=t.svg;y+=t.size*1.45}
  return svgWrap(D,O.top,b,"Кулон — зворотний бік")}
function pendantSpec(C,p,D,opt){const su=SIGNS[sIdx(C.pos.su)],st=SIGN_STONES[sIdx(C.pos.su)];
  return `ТЗ: кулон з натальною картою (акрил, лазер)

• Файли: «kulon-lytse.svg» (лицьовий бік) і «kulon-zvorot.svg» (зворотний бік), масштаб 1:1, одиниці — мм.
• Діаметр кулона: ${D} мм (з вушком для кільця, отвір ≈ 2,8 мм).
• Матеріал: акрил 2–3 мм. Колір за знаком (${su.n}): ${st[1]} — або прозорий / дзеркальний золотий / чорний на вибір.
• Червоні лінії (#FF0000, тонкі) — РІЗКА: зовнішній контур і отвір у вушку.
• Чорне — ГРАВІЮВАННЯ: колесо зодіаку, символи планет, лінії будинків${opt.aspects!==false?", аспекти в центрі":""}; на звороті — ім'я та дата.
• Усі символи й текст уже перетворені на криві (шрифти не потрібні).
• Мінімальна товщина ліній ≈ ${Math.max(0.25,D*0.008).toFixed(2).replace(".",",")} мм.
• Якщо гравіюєте зсередини прозорого акрилу (з тильного боку), віддзеркальте лицьовий малюнок.
• Кільце й ланцюжок — за домовленістю.`}
/* прев'ю PNG обох боків (щоб бачити у Viber / галереї) */
function svgToImg(svg){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg)})}
async function previewPNG(front,back,title,D){const W=1400,H=860,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
  x.fillStyle="#ffffff";x.fillRect(0,0,W,H);
  const strip=s=>s.replace(/^<\?xml[^>]*>\s*/,"").replace(/stroke="#FF0000" stroke-width="[^"]*"/g,'stroke="#c9a227" stroke-width="0.35"').replace(/width="[^"]*mm" height="[^"]*mm"/,'width="620" height="700"');
  const [a,b]=await Promise.all([svgToImg(strip(front)),svgToImg(strip(back))]);
  x.drawImage(a,40,60,620,700);x.drawImage(b,740,60,620,700);
  x.fillStyle="#3a3a40";x.font="600 30px Manrope, sans-serif";x.textAlign="center";x.fillText(title,W/2,44);
  x.font="500 22px Manrope, sans-serif";x.fillStyle="#7a7a80";x.fillText("лицьовий бік",350,800);x.fillText("зворотний бік",1050,800);x.fillText(`діаметр ${D} мм · золотий контур — лінія різки`,W/2,840);
  return c.toDataURL("image/png")}
/* збереження/надсилання файлів: APK → «Поділитися», браузер → завантаження */
async function saveFiles(files){
  const cap=window.Capacitor,FS=cap&&cap.Plugins&&cap.Plugins.Filesystem,SH=cap&&cap.Plugins&&cap.Plugins.Share;
  if(cap&&cap.isNativePlatform&&cap.isNativePlatform()&&FS&&SH){const uris=[];
    for(const f of files){const r=f.b64?await FS.writeFile({path:f.name,data:f.b64,directory:"CACHE"}):await FS.writeFile({path:f.name,data:f.text,directory:"CACHE",encoding:"utf8"});uris.push(r.uri)}
    await SH.share({title:"Кулон з натальною картою",text:"Файли для лазерного різання (SVG)",files:uris,dialogTitle:"Надіслати або зберегти файли"});return "shared"}
  const blobOf=f=>f.b64?new Blob([Uint8Array.from(atob(f.b64),ch=>ch.charCodeAt(0))],{type:f.type}):new Blob([f.text],{type:f.type||"image/svg+xml"});
  try{const F=files.map(f=>new File([blobOf(f)],f.name,{type:f.type||"image/svg+xml"}));if(navigator.canShare&&navigator.canShare({files:F})){await navigator.share({files:F,title:"Кулон з натальною картою"});return "shared"}}catch(e){if(e&&e.name==="AbortError")return "cancel"}
  for(const f of files){const a=document.createElement("a");a.href=URL.createObjectURL(blobOf(f));a.download=f.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
  return "downloaded"}
function openPendant(){const p=activeProfile();if(!p)return;const C=computeChartCached(p);
  const st=store.get("astro-pendant",{D:35,aspects:true});
  const dstr=`${String(p.d).padStart(2,"0")}.${String(p.m).padStart(2,"0")}.${p.y}`+(p.timeKnown?` · ${String(p.h).padStart(2,"0")}:${String(p.mi).padStart(2,"0")}`:"");
  const defName=p.name&&p.name!=="Моя карта"?p.name:"";
  openSheet("Кулон з натальною картою",`<p class="small">Векторні файли для лазерного різання й гравіювання акрилу: усе вже перетворено на криві, контур різки — червоним, гравіювання — чорним.</p>
   <label class="f">Діаметр</label><div class="seg" id="pd-d">${[30,35,40].map(d=>`<button data-d="${d}" class="${st.D===d?"on":""}">${d} мм</button>`).join("")}</div>
   <label class="row small" style="gap:8px;margin:6px 0"><input type="checkbox" id="pd-a" ${st.aspects?"checked":""}> аспекти «сузір'ям» у центрі</label>
   <div class="grid2" style="margin-top:10px"><div style="background:#f4f1ea;border-radius:14px;padding:6px" id="pd-f"></div><div style="background:#f4f1ea;border-radius:14px;padding:6px" id="pd-b"></div></div>
   <div class="tiny mute" style="text-align:center;margin-top:4px">лицьовий бік · зворотний бік</div>
   <label class="f">Напис на звороті — ім'я</label><input id="pd-n" value="${esc(defName)}" maxlength="24" placeholder="Напр.: Тамара">
   <label class="f">Дата (і час)</label><input id="pd-t" value="${esc(dstr)}" maxlength="30">
   <label class="f">Місце (необов'язково)</label><input id="pd-c" value="${esc(p.city==="__"?"":p.city)}" maxlength="24">
   <button class="btn" id="pd-save" style="width:100%;margin-top:14px">⬇ Надіслати майстру (SVG + картинка + ТЗ)</button><div class="grid2" style="margin-top:8px"><button class="btn sec" id="pd-png">🖼 Лише картинка</button><button class="btn sec" id="pd-spec">📋 ТЗ для майстра</button></div>
   <div id="pd-msg" class="small mute" style="margin-top:8px"></div>
   <div class="tiny mute" style="margin-top:8px">Файли відкриваються в LightBurn, CorelDRAW, Inkscape, RDWorks. SVG — креслення для верстата: Viber і галерея його не показують, тому до набору додається звичайна картинка для перегляду. Відкрити SVG на телефоні можна в Chrome.</div>`);
  let D=st.D,asp=st.aspects;
  const gen=()=>{const lines=[{k:"name",t:$("pd-n").value},{k:"info",t:$("pd-t").value},{k:"info",t:$("pd-c").value}];
    return {front:pendantFront(C,D,{aspects:asp}),back:pendantBack(C,p,D,lines)}};
  const prev=svg=>svg.replace(/^<\?xml[^>]*>\s*/,"").replace(/width="[^"]*mm" height="[^"]*mm"/,'width="100%" height="auto" style="display:block"');
  const draw=()=>{const g=gen();$("pd-f").innerHTML=prev(g.front);$("pd-b").innerHTML=prev(g.back);store.set("astro-pendant",{D,aspects:asp})};
  $("pd-d").querySelectorAll("button").forEach(b=>b.onclick=()=>{D=+b.dataset.d;$("pd-d").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));draw()});
  $("pd-a").onchange=e=>{asp=e.target.checked;draw()};["pd-n","pd-t","pd-c"].forEach(id=>$(id).oninput=draw);
  $("pd-save").onclick=async()=>{const g=gen();$("pd-msg").textContent="Готую файли…";
    try{let png=null;try{png=(await previewPNG(g.front,g.back,"Кулон з натальною картою"+($("pd-n").value.trim()?" — "+$("pd-n").value.trim():""),D)).split(",")[1]}catch(e){}
      const r=await saveFiles([...(png?[{name:`kulon-${D}mm-pereglyad.png`,b64:png,type:"image/png"}]:[]),{name:`kulon-${D}mm-lytse.svg`,text:g.front},{name:`kulon-${D}mm-zvorot.svg`,text:g.back},{name:"kulon-TZ.txt",text:pendantSpec(C,p,D,{aspects:asp}),type:"text/plain"}]);
      $("pd-msg").textContent=r==="downloaded"?"Файли збережено в «Завантаження».":r==="cancel"?"":"Готово."}catch(e){$("pd-msg").textContent="Не вдалося зберегти: "+(e.message||e)}};
  $("pd-png").onclick=async()=>{const g=gen();$("pd-msg").textContent="Готую картинку…";try{const png=(await previewPNG(g.front,g.back,"Кулон з натальною картою"+($("pd-n").value.trim()?" — "+$("pd-n").value.trim():""),D)).split(",")[1];const r=await saveFiles([{name:`kulon-${D}mm-pereglyad.png`,b64:png,type:"image/png"}]);$("pd-msg").textContent=r==="downloaded"?"Картинку збережено в «Завантаження».":r==="cancel"?"":"Готово."}catch(e){$("pd-msg").textContent="Не вдалося: "+(e.message||e)}};
  $("pd-spec").onclick=async()=>{const t=pendantSpec(C,p,D,{aspects:asp});try{await navigator.clipboard.writeText(t);$("pd-msg").textContent="ТЗ скопійовано — вставте в повідомлення майстру."}catch(e){openSheet("ТЗ для майстра",`<textarea rows="14" style="width:100%">${esc(t)}</textarea>`)}};
  draw()}
