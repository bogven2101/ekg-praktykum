"use strict";
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const MID={};MER.forEach(m=>MID[m.id]=m);
const ORDER12=["LU","LI","ST","SP","HT","SI","BL","KI","PC","TE","GB","LR"];
const YIN_OF={wood:"LR",fire:"HT",earth:"SP",metal:"LU",water:"KI"},YANG_OF={wood:"GB",fire:"SI",earth:"ST",metal:"LI",water:"BL"};
const MCOL=m=>m.el?ELEM[m.el].c:(m.id==="GV"?"#7a4fb0":"#b0507a");
/* ---------- база точок ---------- */
const PT={},PLIST={};
for(const k in PTS_RAW){PLIST[k]=[];
  PTS_RAW[k].trim().split("\n").forEach(l=>{const f=l.split("|");
    const code=k==="EX"?f[0]:k+f[0];
    const p={code,mer:k,n:k==="EX"?0:+f[0],py:f[1],name:translit(f[1]),loc:f[2],depth:f[3],ind:f[4],extra:f[5]||""};
    PT[code]=p;PLIST[k].push(p)})}
const PCOUNT=Object.keys(PT).filter(c=>!c.startsWith("EX")).length;
function suCode(p){if(p.mer==="EX")return(p.extra.match(/Вітч\. (PC\d+)/)||[])[1]||"";const m=MID[p.mer];return `${m.su}(${ROMAN[m.id]})${p.n}`}
/* ---------- категорії точок ---------- */
function elIdx(e){return EL_ORDER.indexOf(e)}
function shuEls(m){return m.yy==="інь"?SHU5_EL_YIN:SHU5_EL_YANG}
function wx(m){const els=shuEls(m),i=elIdx(m.el),
  mo=EL_ORDER[(i+4)%5],ch=EL_ORDER[(i+1)%5],ct=EL_ORDER[(i+3)%5];
  const at=e=>m.shu5[els.indexOf(e)];
  return{ton:m.id+at(mo),sed:m.id+at(ch),hor:m.id+at(m.el),ctl:m.id+at(ct),mo,ch,ct}}
const GROUP_LUO={SP6:"групова ло-точка трьох інь-меридіанів ноги",PC5:"групова ло-точка трьох інь-меридіанів руки",TE8:"групова ло-точка трьох ян-меридіанів руки",GB39:"групова ло-точка трьох ян-меридіанів ноги"};
const CAT={};
function addCat(c,t,cls){(CAT[c]=CAT[c]||[]).push([t,cls||""])}
MER.forEach(m=>{
  if(m.shu5){m.shu5.forEach((n,i)=>addCat(m.id+n,SHU5_NAME[i]+" · "+ELEM[shuEls(m)[i]].n,"gold"));
    addCat(m.id+m.yuan,"юань","");addCat(m.id+m.luo,"ло","");addCat(m.id+m.xi,"сі","red");
    const w=wx(m);addCat(w.ton,"тонізуюча","");addCat(w.sed,"седативна","red");addCat(w.hor,"власна (горарна)","grey");
    addCat(m.mu,"му "+m.id,"blue");addCat(m.bshu,"шу "+m.id,"blue");if(m.lhe)addCat(m.lhe,"нижня хе "+m.id,"blue")}
  else addCat(m.id+m.luo,"ло","")});
addCat("SP21","великий ло","");
HUI.forEach(([c,t])=>addCat(c,"гуй "+t.split(" ")[0],"gold"));
COMMAND.forEach(([c,t])=>addCat(c,"командна: "+t.split(" (")[0],"gold"));
EXTRA8.forEach(([a,k,b,k2])=>{addCat(k,"ключ "+a,"blue");addCat(k2,"ключ "+b,"blue")});
for(const c in GROUP_LUO)addCat(c,"групова ло","");
const CODE_RE=/\b(EX-(?:HN|B|CA|UE|LE)\d{1,2}|(?:LU|LI|ST|SP|HT|SI|BL|KI|PC|TE|GB|LR|GV|CV)\d{1,2})\b/g;
const lk=s=>String(s).replace(CODE_RE,c=>PT[c]?`<span class="pc" data-p="${c}">${c}</span>`:c);
/* ---------- утиліти ---------- */
function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove("on"),1900)}
const LS={get(k,d){try{const v=localStorage.getItem("rf_"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem("rf_"+k,JSON.stringify(v))}catch(e){}}};
let RX=LS.get("rx",[]);
function merAt(h){return["GB","LR","LU","LI","ST","SP","HT","SI","BL","KI","PC","TE"][Math.floor(((h+1)%24)/2)]}
const hh=h=>`${(h+24)%24}–${(h+2)%24}`;
async function copy(t){try{await navigator.clipboard.writeText(t);toast("Скопійовано")}catch(e){const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();try{document.execCommand("copy");toast("Скопійовано")}catch(_){}a.remove()}}
/* ---------- шит з історією ---------- */
let STACK=[];
function openSheet(fn){STACK.push(fn);history.pushState({rf:STACK.length},"");renderSheet()}
function renderSheet(){const fn=STACK[STACK.length-1];if(!fn){$("#sheet").classList.remove("on");return}
  const r=fn();$("#sbox").innerHTML=`<div class="grab"></div><div class="stop">${STACK.length>1?'<button class="x" data-act="back">‹</button>':""}<h2>${r.t}</h2><button class="x" data-act="close">✕</button></div>${r.h}`;
  $("#sheet").classList.add("on");$("#sbox").scrollTop=0;r.after&&r.after()}
function closeSheet(){const n=STACK.length;STACK=[];$("#sheet").classList.remove("on");if(n)history.go(-n)}
addEventListener("popstate",()=>{if(!STACK.length)return;STACK.pop();renderSheet()});
$("#sheet").addEventListener("click",e=>{if(e.target.id==="sheet")closeSheet()});
document.addEventListener("click",e=>{const a=e.target.closest("[data-act]");
  if(a){const act=a.dataset.act;
    if(act==="close")closeSheet();else if(act==="back")history.back();
    else if(ACT[act])ACT[act](a);return}
  const p=e.target.closest("[data-p]");if(p){openPoint(p.dataset.p);return}
  const m=e.target.closest("[data-m]");if(m){openMer(m.dataset.m);return}});
/* ---------- точка ---------- */
function ptRow(p,short){const tags=(CAT[p.code]||[]).slice(0,4).map(([t,c])=>`<span class="pill ${c}">${esc(t)}</span>`).join("");
  return `<div class="pt" data-p="${p.code}"><div class="code">${p.code}</div><div class="grow"><div class="nm">${esc(p.name)} <span class="tiny mute">${esc(suCode(p))}</span></div><div class="ds">${esc(short?p.ind.split(";")[0]:p.loc).slice(0,140)}</div>${tags?`<div class="tags">${tags}</div>`:""}</div></div>`}
function openPoint(code){const p=PT[code];if(!p)return;openSheet(()=>{
  const m=MID[p.mer],tags=(CAT[code]||[]).map(([t,c])=>`<span class="pill ${c}">${esc(t)}</span>`).join(" "),inRx=RX.includes(code);
  const ex=p.mer==="EX",warn=!ex&&p.extra||(ex&&/Ризик|!|Не /.test(p.extra)?p.extra:""),note=ex&&!warn?p.extra:"";
  const grp=GROUP_LUO[code]?`<div class="okb">${GROUP_LUO[code]}</div>`:"";
  const hui=HUI.find(h=>h[0]===code),cmd=COMMAND.find(h=>h[0]===code),x8=EXTRA8.find(e=>e[1]===code||e[3]===code);
  let sp="";if(hui)sp+=`<div class="okb">Гуй-точка (впливова) — ${hui[1]}.</div>`;if(cmd)sp+=`<div class="okb">Командна точка: ${cmd[1]}.</div>`;
  if(x8){const k=x8[1]===code;sp+=`<div class="okb">Ключова точка дивного меридіана <b>${k?x8[0]:x8[2]}</b>; пара — ${lk(k?x8[3]:x8[1])} (${k?x8[2]:x8[0]}). Зона: ${x8[4]}.</div>`}
  return{t:`${code} · ${esc(p.name)}`,h:`
  <div class="row wrap" style="gap:6px;margin-bottom:8px"><span class="pill grey">${esc(p.py)}</span>${suCode(p)?`<span class="pill blue">вітч. ${esc(suCode(p))}</span>`:""}${ex?'<span class="pill grey">позамеридіанна</span>':`<span class="pill" data-m="${m.id}" style="cursor:pointer;background:${MCOL(m)}22;color:${MCOL(m)}">${esc(m.full.split(" —")[0])} ›</span>`}</div>
  ${tags?`<div class="tags" style="margin-bottom:10px">${tags}</div>`:""}
  ${figCard({hl:code,h:"46vh"})}
  <div class="card"><dl class="kv"><dt>Локалізація</dt><dd>${lk(esc(p.loc))}</dd><dt>Техніка</dt><dd>${esc(p.depth)}</dd><dt>Показання</dt><dd>${lk(esc(p.ind))}</dd></dl></div>
  ${warn?`<div class="warn">⚠️ ${lk(esc(warn))}</div>`:""}${note?`<div class="note">${lk(esc(note))}</div>`:""}${grp}${sp}
  <div class="row" style="margin-top:10px"><button class="btn ${inRx?"sec":""} grow" data-act="rxToggle" data-c="${code}">${inRx?"✓ У рецепті — прибрати":"＋ Додати до рецепту"}</button>${!ex?`<button class="btn sec" data-m="${m.id}">Меридіан</button>`:""}</div>
  <p class="tiny mute" style="margin-top:12px">Глибину вказано орієнтовно для дорослого середньої статури; враховуйте конституцію і стан тканин.</p>`}})}
/* ---------- меридіан ---------- */
function merSpecial(m){if(!m.shu5)return"";const w=wx(m),pair=MID[m.pair];
  return `<div class="tw"><table class="t"><tr><th>Категорія</th><th>Точки</th></tr>
  <tr><td>Античні (5 шу)</td><td>${m.shu5.map((n,i)=>`${lk(m.id+n)} <span class="tiny mute">${SHU5_NAME[i].split("-")[1]} · ${ELEM[shuEls(m)[i]].n}</span>`).join("<br>")}</td></tr>
  <tr><td>Тонізуюча / седативна</td><td>${lk(w.ton)} (${ELEM[w.mo].n} — «мати») / ${lk(w.sed)} (${ELEM[w.ch].n} — «син»)</td></tr>
  <tr><td>Власна (горарна)</td><td>${lk(w.hor)}</td></tr>
  <tr><td>Юань / ло / сі</td><td>${lk(m.id+m.yuan)} / ${lk(m.id+m.luo)} / ${lk(m.id+m.xi)}</td></tr>
  <tr><td>Му / шу</td><td>${lk(m.mu)} / ${lk(m.bshu)}</td></tr>${m.lhe?`<tr><td>Нижня хе</td><td>${lk(m.lhe)}</td></tr>`:""}
  <tr><td>Парний меридіан</td><td><span class="pc" data-m="${pair.id}">${pair.id} — ${pair.n}</span> (юань–ло: ${lk(m.id+m.yuan)} + ${lk(pair.id+pair.luo)})</td></tr></table></div>`}
function openMer(id){const m=MID[id];if(id==="EX"){openSheet(()=>({t:"Позамеридіанні точки",h:`<p class="small mute">Найуживаніші позамеридіанні («нові») точки за стандартом ВООЗ (EX) з вітчизняними відповідниками (PC — «punctum curiosum»).</p>${figCard({mer:"EX"},"🧍 Схема")}<div class="card">${PLIST.EX.map(p=>ptRow(p,true)).join("")}</div>`}));return}
  openSheet(()=>{const opp=m.h!=null?ORDER12.find(k=>MID[k].h===(m.h+12)%24):null;
  return{t:`${m.id} · ${esc(m.n)}`,h:`
  <div class="card" style="border-left:6px solid ${MCOL(m)}"><div class="row wrap" style="gap:6px">
   <span class="pill blue">вітч. ${m.su}(${ROMAN[m.id]})</span><span class="pill ${m.yy==="ян"?"gold":"grey"}">${m.yy}</span>
   ${m.el?`<span class="pill" style="background:${ELEM[m.el].c}22;color:${ELEM[m.el].c}">${ELEM[m.el].i} ${ELEM[m.el].n}</span>`:""}
   ${m.limb?`<span class="pill grey">${m.lvl}, ${m.limb}</span>`:""}${m.h!=null?`<span class="pill">🕒 ${hh(m.h)} год</span>`:""}<span class="pill grey">${PLIST[id].length} точок</span></div>
   <p class="small" style="margin:10px 0 0">${esc(m.course)}</p>
   ${m.h!=null?`<p class="small mute" style="margin:6px 0 0">Максимум активності ${hh(m.h)} год, мінімум ${hh(m.h+12)} год; протилежний меридіан («полудень — північ») — <span class="pc" data-m="${opp}">${opp}</span>.</p>`:""}</div>
  ${figCard({mer:id},"🧍 Схема меридіана")}
  ${merSpecial(m)}
  <div class="card">${PLIST[id].map(p=>ptRow(p)).join("")}</div>`}})}

/* ---------- схеми ---------- */
const BREAKS=new Set(["BL30","BL40","BL54","ST4","ST7","GV28"]);
const XSEG={head:[["ST5","ST9"]],back:[["BL54","BL40"]]};
function merLines(id,view){const segs=[];let cur=[];
  (PLIST[id]||[]).forEach(p=>{const m=(MAP[p.code]||[]).find(a=>a[0]===view);if(!m){if(cur.length>1)segs.push(cur);cur=[];return}
    if(view==="face"&&p.code==="GV29"){if(cur.length>1)segs.push(cur);cur=[];return}
    cur.push([m[1],m[2]]);if(BREAKS.has(p.code)){if(cur.length>1)segs.push(cur);cur=[]}});
  if(cur.length>1)segs.push(cur);
  (XSEG[view]||[]).forEach(([a,b])=>{if(a.replace(/\d+/,"")!==id)return;const A=(MAP[a]||[]).find(x=>x[0]===view),B=(MAP[b]||[]).find(x=>x[0]===view);if(A&&B)segs.push([[A[1],A[2]],[B[1],B[2]]])});
  return segs}
function viewsOf(codes){const v=[];["front","back","face","head"].forEach(w=>{if(codes.some(c=>(MAP[c]||[]).some(a=>a[0]===w)))v.push(w)});return v}
function figSVG(view,o){const F=FIG[view],vb=F.vb.split(" ").map(Number);
  const mers=o.mer?[o.mer]:MER.map(m=>m.id).concat(o.all?["EX"]:[]);
  const codes=o.mer?PLIST[o.mer].map(p=>p.code):o.hl?[o.hl]:Object.keys(MAP);
  let box=vb;
  if(o.crop){const pts=codes.flatMap(c=>(MAP[c]||[]).filter(a=>a[0]===view));
    if(pts.length){let x0=Math.min(...pts.map(a=>a[1])),x1=Math.max(...pts.map(a=>a[1])),y0=Math.min(...pts.map(a=>a[2])),y1=Math.max(...pts.map(a=>a[2]));
      const minW=o.hl?70:90,pad=14;let h=Math.max(y1-y0+2*pad,minW*1.15),w=Math.max(x1-x0+2*pad,minW,h*.62);
      const cx=(x0+x1)/2,cy=(y0+y1)/2;w=Math.min(w,vb[2]);h=Math.min(h,vb[3]);
      let bx=Math.min(Math.max(cx-w/2,vb[0]),vb[0]+vb[2]-w),by=Math.min(Math.max(cy-h/2,vb[1]),vb[1]+vb[3]-h);box=[bx,by,w,h]}}
  const k=Math.max(box[2]/120,box[3]/200),r=Math.max(1.1,1.9*k),fs=Math.max(3.2,4.6*k);
  let s=`<svg viewBox="${box.map(v=>v.toFixed(1)).join(" ")}" xmlns="http://www.w3.org/2000/svg" font-family="Manrope,sans-serif" style="max-height:${o.h||"62vh"}"><path d="${F.body}" fill="#f4f0e6" stroke="#a49d8f" stroke-width="${.9*k}"/>${F.det.map(d=>`<path d="${d}" fill="none" stroke="#c4bdb0" stroke-width="${.6*k}"/>`).join("")}`;
  const hlMer=o.hl?PT[o.hl].mer:null;
  mers.forEach(id=>{if(id==="EX")return;const col=MCOL(MID[id]),faint=o.hl&&id!==hlMer;
    merLines(id,view).forEach(seg=>{s+=`<polyline points="${seg.map(p=>p.join(",")).join(" ")}" fill="none" stroke="${col}" stroke-width="${(o.mer||o.hl?1.1:.8)*k}" stroke-opacity="${faint?.18:.8}" stroke-linejoin="round" stroke-linecap="round"/>`})});
  const dots=o.mer?codes:o.hl?Object.keys(MAP).filter(c=>PT[c]&&(PT[c].mer===hlMer)):Object.keys(MAP);
  dots.forEach(c=>{const p=PT[c];if(!p)return;const col=p.mer==="EX"?"#777":MCOL(MID[p.mer]);
    (MAP[c]||[]).filter(a=>a[0]===view).forEach(([,x,y])=>{
      if(c===o.hl)return;
      s+=`<g data-p="${c}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="${r*2.2}" fill="transparent"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="#fff" stroke-width="${.35*k}"/>${o.mer?`<text x="${x+r*1.3}" y="${y-r*.6}" font-size="${fs}" font-weight="800" fill="#1f2d28" stroke="#fffefb" stroke-width="${.8*k}" paint-order="stroke">${p.n||c}</text>`:""}</g>`})});
  if(o.hl)(MAP[o.hl]||[]).filter(a=>a[0]===view).forEach(([,x,y])=>{s+=`<circle cx="${x}" cy="${y}" r="${r*3.4}" fill="#b8322a" fill-opacity=".18"><animate attributeName="r" values="${r*2.2};${r*4.4};${r*2.2}" dur="1.6s" repeatCount="indefinite"/></circle><circle cx="${x}" cy="${y}" r="${r*1.5}" fill="#b8322a" stroke="#fff" stroke-width="${.5*k}"/><text x="${x+r*2.2}" y="${y-r*1.2}" font-size="${fs*1.25}" font-weight="800" fill="#b8322a" stroke="#fffefb" stroke-width="${k}" paint-order="stroke">${o.hl}</text>`});
  return s+"</svg>"}
function figCard(o,title){const codes=o.mer?PLIST[o.mer].map(p=>p.code):o.hl?[o.hl]:Object.keys(MAP);const vs=viewsOf(codes);
  if(!vs.length)return `<div class="note tiny">Для цієї точки схеми немає — орієнтуйтеся на опис локалізації.</div>`;
  const id="fg"+Math.random().toString(36).slice(2,7);
  setTimeout(()=>{const box=document.getElementById(id);if(!box)return;let v=vs[0],crop=!!(o.mer||o.hl);
    const draw=()=>{box.querySelector(".fgs").innerHTML=figSVG(v,Object.assign({},o,{crop}));
      box.querySelectorAll("[data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v===v));const z=box.querySelector("[data-z]");if(z)z.textContent=crop?"⤢ Уся фігура":"🔍 Наблизити"};
    box.addEventListener("click",e=>{const b=e.target.closest("[data-v]");if(b){v=b.dataset.v;draw()}if(e.target.closest("[data-z]")){crop=!crop;draw()}});draw()},0);
  return `<div class="card" id="${id}">${title?`<h2>${title}</h2>`:""}<div class="chips">${vs.map(w=>`<button data-v="${w}">${FIG[w].t}</button>`).join("")}${o.mer||o.hl?`<button data-z="1"></button>`:""}</div><div class="fgs svgw"></div><p class="tiny mute" style="margin:6px 0 0">Схема орієнтовна; точки показано з одного боку (симетричні). Точне місце — за описом і пальпацією.</p></div>`}

/* ---------- діагностика ---------- */
function abdSVG(){const pts=[["LU1",58,26,"легені"],["CV17",100,58,"перикард"],["CV15",100,92,"серце"],["LR14",132,98,"печінка"],["CV12",100,120,"шлунок"],["LR13",150,128,"селезінка"],["GB24",126,110,"ж. міхур"],["ST25",124,170,"т. кишка"],["CV5",100,192,"3 обігрівачі"],["CV4",100,204,"т. кишка (тонка)"],["CV3",100,216,"сеч. міхур"]];
  let s=`<svg viewBox="-24 -10 248 262" xmlns="http://www.w3.org/2000/svg" font-family="Manrope,sans-serif"><path d="M30 14Q100 0 170 14L176 70Q186 150 160 210Q130 244 100 246Q70 244 40 210Q14 150 24 70Z" fill="#f4f0e6" stroke="#a49d8f"/><path d="M62 84Q100 120 138 84" fill="none" stroke="#c4bdb0" stroke-dasharray="3 3"/><circle cx="100" cy="170" r="4" fill="none" stroke="#a49d8f"/><line x1="100" y1="40" x2="100" y2="236" stroke="#c4bdb0" stroke-dasharray="2 3"/>`;
  pts.forEach(([c,x,y,t])=>{const l=x<=100;s+=`<g data-p="${c}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="4" fill="#1f7a64" stroke="#fff"/><text x="${l?x-7:x+7}" y="${y+3}" text-anchor="${l?"end":"start"}" font-size="8" font-weight="800" fill="#1f2d28">${c} ${t}</text></g>`});
  s+=`<g font-size="8" fill="#b8322a" font-weight="800"><ellipse cx="100" cy="100" rx="16" ry="11" fill="#b8322a" fill-opacity=".12"/><text x="100" y="80" text-anchor="middle">серце</text><ellipse cx="62" cy="140" rx="13" ry="20" fill="#2f6fa8" fill-opacity=".12"/><text x="62" y="166" text-anchor="middle" fill="#2f6fa8">легені</text><ellipse cx="140" cy="148" rx="13" ry="20" fill="#3f8f4a" fill-opacity=".12"/><text x="140" y="174" text-anchor="middle" fill="#3f8f4a">печінка</text><ellipse cx="100" cy="140" rx="13" ry="15" fill="#c9952e" fill-opacity=".15"/><ellipse cx="100" cy="226" rx="16" ry="10" fill="#2f6fa8" fill-opacity=".15"/><text x="100" y="242" text-anchor="middle" fill="#2f6fa8">нирки</text></g>`;
  return s+`<text x="100" y="-2" text-anchor="middle" font-size="7.5" fill="#6f7d77">сигнальні точки й органні поля</text><text x="100" y="7" text-anchor="middle" font-size="7" fill="#6f7d77">(за «Ней-цзін»: печінка — ліворуч, легені — праворуч)</text></svg>`}
function tongueSVG(){return `<svg viewBox="0 0 220 230" xmlns="http://www.w3.org/2000/svg" font-family="Manrope,sans-serif"><path d="M40 20H180Q196 20 196 40V120Q196 215 110 222Q24 215 24 120V40Q24 20 40 20Z" fill="#f2c4c0" stroke="#b77d78" stroke-width="1.5"/>
 <path d="M58 72H162M58 150H162" stroke="#b77d78" stroke-dasharray="4 3"/><path d="M58 30V182M162 30V182" stroke="#b77d78" stroke-dasharray="4 3"/>
 <g font-size="10" font-weight="800" fill="#5b2420" text-anchor="middle"><text x="110" y="50">Нирки</text><text x="110" y="62" font-size="8" font-weight="600">корінь — нижній обігрівач</text>
 <text x="110" y="106">Селезінка, шлунок</text><text x="110" y="118" font-size="8" font-weight="600">середина — середній обігрівач</text>
 <text x="110" y="180">Серце, легені</text><text x="110" y="192" font-size="8" font-weight="600">кінчик — верхній обігрівач</text>
 <text x="41" y="112" transform="rotate(-90 41 112)">Печінка, ж. міхур</text><text x="179" y="112" transform="rotate(90 179 112)">Печінка, ж. міхур</text></g></svg>`}
function openDiag(tab){openSheet(()=>({t:"🔎 Традиційна діагностика",h:`<div class="chips"><button data-dg="abd" class="${tab!=="tongue"?"on":""}">Живіт</button><button data-dg="tongue" class="${tab==="tongue"?"on":""}">Язик</button></div><div id="dgb"></div><p class="tiny mute">За Собецьким В.В. «Клиническая рефлексотерапия» (1995), переказ і власні схеми. Традиційна діагностика доповнює, але не замінює клінічного обстеження.</p>`,
  after(){const draw=t=>{$("#dgb").innerHTML=`<div class="card small">${lk(t==="tongue"?DIAG_TONGUE:DIAG_ABD)}</div>`;const a=$("#abdSvg");if(a)a.innerHTML=abdSVG();const g=$("#tongueSvg");if(g)g.innerHTML=tongueSVG();document.querySelectorAll("#sbox [data-dg]").forEach(b=>b.classList.toggle("on",b.dataset.dg===t))};
    draw(tab||"abd");document.querySelectorAll("#sbox [data-dg]").forEach(b=>b.addEventListener("click",()=>draw(b.dataset.dg)))}}))}
/* ---------- головна ---------- */
function renderHome(){const d=new Date(),h=d.getHours(),a=merAt(h),mn=merAt((h+12)%24),ma=MID[a],mm=MID[mn];
  $("#v-home").innerHTML=`
  <div class="card hero"><div class="tiny mute" style="font-weight:800">ЗАРАЗ ${String(h).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")} · ДОБОВЕ КОЛО</div>
   <div class="big" style="margin-top:4px">Максимум: <span class="pc" data-m="${a}">${a}</span> — ${esc(ma.n)}</div>
   <div class="small">${ELEM[ma.el].i} ${ELEM[ma.el].n} · ${hh(ma.h)} год · тонізуюча ${lk(wx(ma).ton)}, седативна ${lk(wx(ma).sed)}</div>
   <div class="small mute" style="margin-top:4px">Мінімум: <span class="pc" data-m="${mn}">${mn}</span> — ${esc(mm.n)} (${hh(mm.h)})</div></div>
  <input id="hs" placeholder="🔍 Точка, назва або симптом: ST36, хе-гу, безсоння…" style="margin-bottom:12px">
  <div class="tiles" style="margin-bottom:12px">
   <div class="tile" data-act="goAtlas"><i>📍</i>Атлас точок</div>
   <div class="tile" data-act="builder"><i>🧮</i>Конструктор рецепту</div>
   <div class="tile" data-act="myRx"><i>📝</i>Мій рецепт${RX.length?` (${RX.length})`:""}</div>
   <div class="tile" data-act="cun"><i>📏</i>Цуні</div>
   <div class="tile" data-act="diag"><i>🔎</i>Діагностика: живіт, язик</div>
   <div class="tile" data-act="emerg"><i>🚑</i>Невідкладна допомога</div>
   <div class="tile" data-act="quiz"><i>🎓</i>Тест</div>
   <div class="tile" data-act="about"><i>ⓘ</i>Про довідник</div></div>
  <div class="card"><h2>🧭 Модулі довідника</h2>
   <div class="mod" data-act="goAtlas"><div class="e">🪡</div><div class="grow"><b>Акупунктура</b><div class="tiny mute">${PCOUNT} точок 14 меридіанів + ${PLIST.EX.length} позамеридіанних, правила, ${NOSO.length} нозологій, сучасні методи</div></div><span class="pill">відкрито</span></div>
   <div class="mod" data-act="auri"><div class="e">👂</div><div class="grow"><b>Аурикулотерапія</b><div class="tiny mute">карта вушної раковини (104 точки), рецептури, методика</div></div><span class="pill">відкрито</span></div>
   <div class="mod" data-act="sujok"><div class="e">✋</div><div class="grow"><b>Мікросистеми, Су-Джок</b><div class="tiny mute">системи відповідності кисті, «комаха», мінісистеми, хронопунктура</div></div><span class="pill">відкрито</span></div>
   <div class="mod" data-act="lmas"><div class="e">💆</div><div class="grow"><b>Лікувальний масаж</b><div class="tiny mute">прийоми, сегментарний масаж, ~60 методик при захворюваннях, протипоказання</div></div><span class="pill">відкрито</span></div>
   <div class="mod" data-act="acup"><div class="e">👐</div><div class="grow"><b>Точковий масаж і шиацу</b><div class="tiny mute">12 рецептів самомасажу з таймером, шиацу, правила</div></div><span class="pill">відкрито</span></div>
   <div class="mod" data-act="farm"><div class="e">💉</div><div class="grow"><b>Фармакопунктура і біотерапія</b><div class="tiny mute">техніка й безпека, антигомотоксикологія за Реквегом, довідник засобів, мої схеми</div></div><span class="pill">відкрито</span></div>
   <div class="mod" data-act="thermo"><div class="e">🔥</div><div class="grow"><b>Термо-, лазеро- й хвильові методи</b><div class="tiny mute">мокса, лазеропунктура, ВЛОК, КВЧ/МРТ, інформотерапія — параметри й доказовість</div></div><span class="pill">відкрито</span></div></div>
  <div class="note tiny">Довідник для лікарів-рефлексотерапевтів і студентів. Не замінює навчання, обстеження і клінічного рішення лікаря.</div>`;
  $("#hs").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.value.trim())openSearch(e.target.value.trim())});
  $("#hs").addEventListener("change",e=>{if(e.target.value.trim())openSearch(e.target.value.trim())})}
/* ---------- атлас ---------- */
function renderAtlas(){$("#v-atlas").innerHTML=`
  ${figCard({all:true,h:"70vh"},"🧍 Усі меридіани")}<div class="card"><h2>📍 Меридіани</h2><p class="small mute" style="margin:0 0 10px">${PCOUNT} класичні точки (361 + GV29 Інь-тан), коди ВООЗ і вітчизняні (за Мачерет–Самосюк).</p>
  <div class="mgrid">${MER.map(m=>`<div class="mcell" style="--c:${MCOL(m)}" data-m="${m.id}"><b>${m.id} <span class="tiny mute">${m.su}(${ROMAN[m.id]})</span></b><span>${esc(m.n)}</span><span>${m.el?ELEM[m.el].i+" ":""}${PLIST[m.id].length} т.${m.h!=null?" · "+hh(m.h):""}</span></div>`).join("")}
  <div class="mcell" style="--c:#888" data-m="EX"><b>EX</b><span>Позамеридіанні</span><span>${PLIST.EX.length} т.</span></div></div></div>
  <div class="row" style="margin-bottom:12px"><button class="btn sec grow" data-act="cun">📏 Пропорційні цуні</button><button class="btn sec grow" data-act="search">🔍 Пошук</button></div>
  <div class="card"><h2>⭐ Точки загальної дії</h2>${["LI4","LI11","ST36","SP6","PC6","HT7","LR3","GB20","GB34","GV14","GV20","CV4","CV6","CV12","BL23","KI3"].map(c=>ptRow(PT[c],true)).join("")}</div>`}
function openCun(){openSheet(()=>({t:"📏 Пропорційні цуні",h:`<p class="small">Цунь (B-cun) — індивідуальна пропорційна одиниця: відстань між анатомічними орієнтирами ділять на встановлену кількість цунів. «Пальцевий» цунь (ширина міжфалангового суглоба великого пальця пацієнта) і «4 пальці = 3 цуні» — допоміжні.</p><div class="card tw"><table class="t"><tr><th>Відстань</th><th>Цунів</th></tr>${CUN.map(r=>`<tr><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td></tr>`).join("")}</table></div>`}))}
/* ---------- пошук ---------- */
function norm(s){return s.toLowerCase().replace(/[\s\-–]/g,"").replace(/ё/g,"е")}
const SU2={P:"LU",GI:"LI",E:"ST",RP:"SP",C:"HT",IG:"SI",V:"BL",R:"KI",MC:"PC",TR:"TE",VB:"GB",F:"LR",T:"GV",J:"CV"};
const CYR={"Р":"P","Е":"E","С":"C","В":"V","Т":"T","М":"M"};
function findCode(q){let s=q.toUpperCase().replace(/\s/g,"").replace(/[РЕСВТМ]/g,c=>CYR[c]);
  let m=s.match(/^([A-Z]{1,2})(\d{1,2})$/);if(m){if(PT[m[1]+m[2]])return m[1]+m[2];if(SU2[m[1]]&&PT[SU2[m[1]]+m[2]])return SU2[m[1]]+m[2]}
  m=s.match(/^([A-Z]{1,2})\([IVX]+\)(\d{1,2})$/);if(m&&SU2[m[1]])return SU2[m[1]]+m[2];
  if(PT[s])return s;return null}
function openSearch(q0){openSheet(()=>({t:"🔍 Пошук",h:`<input id="sq" value="${esc(q0||"")}" placeholder="ST36, E36, цзу-сань-лі, мігрень, кашель…"><div id="sr" style="margin-top:10px"></div>`,after(){const i=$("#sq"),run=()=>{$("#sr").innerHTML=searchHTML(i.value.trim())};i.addEventListener("input",run);run();if(!q0)setTimeout(()=>i.focus(),250)}}))}
function searchHTML(q){if(!q)return`<p class="small mute">Шукайте за кодом ВООЗ (LI4), вітчизняним кодом (GI4, E36, V40), назвою (хе-гу, хегу), піньїнем або показанням.</p>`;
  const c=findCode(q);let out=c?`<div class="card">${ptRow(PT[c],true)}</div>`:"";
  const nq=norm(q),ql=q.toLowerCase(),res=[];
  for(const k in PT){const p=PT[k];if(k===c)continue;let s=0;
    if(norm(p.name).includes(nq)||norm(p.py).includes(nq))s=3;else if(p.ind.toLowerCase().includes(ql))s=1;else if(p.loc.toLowerCase().includes(ql))s=0.5;
    if(s)res.push([s,p])}
  res.sort((a,b)=>b[0]-a[0]);
  const ns=NOSO.filter(n=>n.n.toLowerCase().includes(ql)||n.tip.toLowerCase().includes(ql));
  if(ns.length)out+=`<div class="card"><h2>🩺 Нозології</h2>${ns.map(n=>`<div class="pt" data-act="noso" data-i="${NOSO.indexOf(n)}"><div class="grow"><div class="nm">${esc(n.n)}</div></div><span class="pill ${n.ev==="A"?"":n.ev==="B"?"gold":"grey"}">${n.ev}</span></div>`).join("")}</div>`;
  out+=res.length?`<div class="card"><h2>📍 Точки (${res.length})</h2>${res.slice(0,60).map(r=>ptRow(r[1],true)).join("")}</div>`:(c||ns.length?"":`<p class="small mute">Нічого не знайдено.</p>`);
  return out}
/* ---------- правила ---------- */
function clockSVG(){const R=150,cx=170,cy=170,h=new Date().getHours()+new Date().getMinutes()/60;let s=`<svg viewBox="0 0 340 340" xmlns="http://www.w3.org/2000/svg" font-family="Manrope,sans-serif">`;
  const pt=(a,r)=>[cx+r*Math.sin(a),cy-r*Math.cos(a)];
  ORDER12.forEach(id=>{const m=MID[id],a0=m.h*Math.PI/12,a1=(m.h+2)*Math.PI/12,[x0,y0]=pt(a0,R),[x1,y1]=pt(a1,R),[x2,y2]=pt(a1,R-46),[x3,y3]=pt(a0,R-46),am=(a0+a1)/2,[tx,ty]=pt(am,R-23),[ux,uy]=pt(am,R-62);
    s+=`<path d="M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${R-46} ${R-46} 0 0 0 ${x3} ${y3}Z" fill="${ELEM[m.el].c}" fill-opacity="${id===merAt(Math.floor(h))?1:.55}" stroke="#fff" stroke-width="2"/>`;
    s+=`<text x="${tx}" y="${ty+5}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">${id}</text><text x="${ux}" y="${uy+4}" text-anchor="middle" font-size="10.5" fill="#6f7d77" font-weight="700">${m.h}–${(m.h+2)%24}</text>`});
  const [hx,hy]=pt(h*Math.PI/12,R+8);s+=`<line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="#b8322a" stroke-width="3" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="30" fill="#fffefb" stroke="#e3e2d8"/><text x="${cx}" y="${cy-2}" text-anchor="middle" font-size="12" font-weight="800" fill="#1f2d28">зараз</text><text x="${cx}" y="${cy+13}" text-anchor="middle" font-size="12" font-weight="800" fill="#b8322a">${String(Math.floor(h)).padStart(2,"0")}:${String(new Date().getMinutes()).padStart(2,"0")}</text></svg>`;return s}
function wxSVG(){const cx=170,cy=165,R=110,ang={fire:-90,earth:-18,metal:54,water:126,wood:198},P={};
  for(const e in ang){const a=ang[e]*Math.PI/180;P[e]=[cx+R*Math.cos(a),cy+R*Math.sin(a)]}
  const lab={wood:"LR · GB",fire:"HT SI PC TE",earth:"SP · ST",metal:"LU · LI",water:"KI · BL"};
  let s=`<svg viewBox="0 0 340 335" xmlns="http://www.w3.org/2000/svg" font-family="Manrope,sans-serif"><defs><marker id="ag" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#1f7a64"/></marker><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#b8322a"/></marker></defs>`;
  const sh=(a,b,col,mk,dash)=>{const [x1,y1]=P[a],[x2,y2]=P[b],dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),k=38/L;s+=`<line x1="${x1+dx*k}" y1="${y1+dy*k}" x2="${x2-dx*k}" y2="${y2-dy*k}" stroke="${col}" stroke-width="2.4" ${dash?'stroke-dasharray="6 5"':""} marker-end="url(#${mk})"/>`};
  EL_ORDER.forEach((e,i)=>sh(e,EL_ORDER[(i+1)%5],"#1f7a64","ag"));EL_ORDER.forEach((e,i)=>sh(e,EL_ORDER[(i+2)%5],"#b8322a","ar",1));
  for(const e in P){const [x,y]=P[e];s+=`<circle cx="${x}" cy="${y}" r="34" fill="${ELEM[e].c}"/><text x="${x}" y="${y-2}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${ELEM[e].n}</text><text x="${x}" y="${y+13}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">${lab[e]}</text>`}
  return s+`<text x="10" y="328" font-size="11" fill="#1f7a64" font-weight="800">→ породження (шен)</text><text x="200" y="328" font-size="11" fill="#b8322a" font-weight="800">⇢ пригнічення (ке)</text></svg>`}
function tonTable(){return `<div class="tw"><table class="t"><tr><th>Меридіан</th><th>Тонізуюча</th><th>Седативна</th><th>Власна</th><th>Юань</th><th>Ло</th></tr>${ORDER12.map(id=>{const m=MID[id],w=wx(m);return`<tr><td><span class="pc" data-m="${id}">${id}</span> ${ELEM[m.el].i}</td><td>${lk(w.ton)}</td><td>${lk(w.sed)}</td><td>${lk(w.hor)}</td><td>${lk(id+m.yuan)}</td><td>${lk(id+m.luo)}</td></tr>`}).join("")}</table></div>`}
function shumuTable(){return `<div class="tw"><table class="t"><tr><th>Орган</th><th>Му</th><th>Шу</th><th>Сі</th></tr>${ORDER12.map(id=>{const m=MID[id];return`<tr><td>${esc(m.n)}</td><td>${lk(m.mu)}</td><td>${lk(m.bshu)}</td><td>${lk(id+m.xi)}</td></tr>`}).join("")}</table></div>`}
function specialBox(){return `<h3>Вісім гуй-точок (впливових)</h3><div class="tw"><table class="t">${HUI.map(h=>`<tr><td>${lk(h[0])}</td><td>${esc(h[1])}</td></tr>`).join("")}</table></div>
 <h3>Командні точки</h3><div class="tw"><table class="t">${COMMAND.map(h=>`<tr><td>${lk(h[0])}</td><td>${esc(h[1])}</td></tr>`).join("")}</table></div>
 <h3>Вісім дивних меридіанів (ключ + пара)</h3><div class="tw"><table class="t"><tr><th>Меридіан</th><th>Ключ</th><th>Пара</th><th>Зона дії пари</th></tr>${EXTRA8.map(e=>`<tr><td>${e[0]}<br>${e[2]}</td><td>${lk(e[1])}<br>${lk(e[3])}</td><td>${lk(e[3])}<br>${lk(e[1])}</td><td class="tiny">${esc(e[4])}</td></tr>`).join("")}</table></div>`}
function renderRules(){$("#v-rules").innerHTML=`
  <div class="card hero"><h2>📜 Правила складання рецепту</h2><p class="small" style="margin:0">Класичні китайські правила вибору і поєднання точок у викладі вітчизняної школи (Мачерет Є.Л., Самосюк І.З.) з сучасними коментарями.</p>
  <div class="row" style="margin-top:10px"><button class="btn grow" data-act="builder">🧮 Конструктор</button><button class="btn sec grow" data-act="diag">🔎 Діагностика</button></div></div>
  ${RULES.map(r=>`<details class="acc" id="r-${r.id}"><summary><span style="font-size:20px">${r.i}</span>${esc(r.t)}</summary><div class="in">${lk(r.h)}</div></details>`).join("")}`;
  const fill=()=>{const c=$("#clockSvg");if(c)c.innerHTML=`<div class="svgw">${clockSVG()}</div>`;const w=$("#wxSvg");if(w)w.innerHTML=`<div class="svgw">${wxSVG()}</div>`;
    const t=$("#tonTable");if(t)t.innerHTML=tonTable();const s=$("#shumuTable");if(s)s.innerHTML=shumuTable();const b=$("#specialBox");if(b)b.innerHTML=specialBox()};fill();
  document.querySelectorAll("#v-rules details").forEach(d=>d.addEventListener("toggle",()=>{if(d.open&&d.id==="r-clock")d.querySelector("#clockSvg").innerHTML=`<div class="svgw">${clockSVG()}</div>`}))}
/* ---------- конструктор ---------- */
let BLD=LS.get("bld",{m:"LU",st:"def",acute:false});
function saAm(m,st){const i=elIdx(m.el),mo=EL_ORDER[(i+4)%5],ch=EL_ORDER[(i+1)%5],ct=EL_ORDER[(i+3)%5],els=shuEls(m),own=e=>m.id+m.shu5[els.indexOf(e)];
  const of=m.yy==="інь"?YIN_OF:YANG_OF,hor=e=>{const o=MID[of[e]];return o.id+o.shu5[shuEls(o).indexOf(e)]};
  return st==="def"?{ton:[own(mo),hor(mo)],sed:[own(ct),hor(ct)],why:`тонізувати точку стихії-матері (${ELEM[mo].n}) на власному меридіані й на меридіані-матері; седувати точку стихії, що пригнічує (${ELEM[ct].n}), на власному і на меридіані-«контролері»`}
    :{sed:[own(ch),hor(ch)],ton:[own(ct),hor(ct)],why:`седувати точку стихії-сина (${ELEM[ch].n}) на власному меридіані й на меридіані-сині; тонізувати точку стихії, що пригнічує (${ELEM[ct].n}), на власному і на меридіані-«контролері»`}}
function openBuilder(){openSheet(()=>({t:"🧮 Конструктор рецепту",h:`
  <p class="small mute" style="margin-top:0">Оберіть уражений меридіан і стан — отримаєте варіанти рецепту за класичними правилами. Це підказка для лікаря, а не готове призначення.</p>
  <label class="f">Меридіан</label><select id="bm">${ORDER12.map(id=>`<option value="${id}" ${BLD.m===id?"selected":""}>${id} — ${MID[id].n}</option>`).join("")}</select>
  <div class="chips" style="margin-top:10px"><button data-st="def" class="${BLD.st==="def"?"on":""}">Недостатність (сюй)</button><button data-st="exc" class="${BLD.st==="exc"?"on":""}">Надлишок (ші)</button><button data-ac="1" class="${BLD.acute?"on":""}">Гострий стан</button></div>
  <div id="bout"></div>`,after(){const draw=()=>{$("#bout").innerHTML=builderOut()};draw();
   $("#bm").addEventListener("change",e=>{BLD.m=e.target.value;LS.set("bld",BLD);draw()});
   document.querySelectorAll("#sbox [data-st]").forEach(b=>b.addEventListener("click",()=>{BLD.st=b.dataset.st;LS.set("bld",BLD);document.querySelectorAll("#sbox [data-st]").forEach(x=>x.classList.toggle("on",x===b));draw()}));
   const ac=$("#sbox [data-ac]");ac.addEventListener("click",()=>{BLD.acute=!BLD.acute;LS.set("bld",BLD);ac.classList.toggle("on",BLD.acute);draw()})}}))}
function builderOut(){const m=MID[BLD.m],w=wx(m),pair=MID[m.pair],def=BLD.st==="def",sa=saAm(m,BLD.st),opp=ORDER12.find(k=>MID[k].h===(m.h+12)%24),
  moM=MID[(m.yy==="інь"?YIN_OF:YANG_OF)[w.mo]],chM=MID[(m.yy==="інь"?YIN_OF:YANG_OF)[w.ch]];
  const now=new Date().getHours(),act=merAt(now);
  const core=[def?w.ton:w.sed,m.id+m.yuan,pair.id+pair.luo,m.bshu,m.mu].concat(BLD.acute?[m.id+m.xi]:[]);
  return `
  <div class="card"><h2>1 · Правило «мати — син»</h2>${def?`<p class="small">Недостатність → <b>тонізувати «матір»</b>: тонізуюча точка ${lk(w.ton)} (${ELEM[w.mo].n}) на власному меридіані; додатково — тонізувати меридіан-матір <span class="pc" data-m="${moM.id}">${moM.id}</span> (його власна точка ${lk(wx(moM).hor)}).</p>`
   :`<p class="small">Надлишок → <b>седувати «сина»</b>: седативна точка ${lk(w.sed)} (${ELEM[w.ch].n}) на власному меридіані; додатково — седувати меридіан-син <span class="pc" data-m="${chM.id}">${chM.id}</span> (його власна точка ${lk(wx(chM).hor)}).</p>`}
  <p class="tiny mute">Власна (горарна) точка меридіана — ${lk(w.hor)}: посилює дію в обох напрямках.</p></div>
  <div class="card"><h2>2 · Чотири голки (метод Са-ам)</h2><div class="sa"><div class="tn"><b>Тонізувати</b><br>${sa.ton.map(lk).join(", ")}</div><div class="sd"><b>Седувати</b><br>${sa.sed.map(lk).join(", ")}</div></div><p class="tiny mute" style="margin-bottom:0">Логіка: ${sa.why}. Корейська класика XVII ст.; колють на одному (частіше протилежному) боці.</p></div>
  <div class="card"><h2>3 · Господар — гість (юань — ло)</h2><p class="small">${lk(m.id+m.yuan)} (юань ${m.id}) + ${lk(pair.id+pair.luo)} (ло парного ${pair.id}). Якщо першим уражений ${pair.id}: ${lk(pair.id+pair.yuan)} + ${lk(m.id+m.luo)}.</p></div>
  <div class="card"><h2>4 · Сигнальні точки</h2><p class="small">Шу ${lk(m.bshu)} + му ${lk(m.mu)} — перевірте болючість; при хронічному перебігу — частіше шу, при гострому — му.${m.lhe?` Нижня хе-точка: ${lk(m.lhe)}.`:""}${BLD.acute?` Гострий стан, біль: сі-точка ${lk(m.id+m.xi)}.`:""}</p></div>
  <div class="card"><h2>5 · Час сеансу</h2><p class="small">Максимум ${m.id}: <b>${hh(m.h)}</b>, мінімум: <b>${hh(m.h+12)}</b> (протилежний — <span class="pc" data-m="${opp}">${opp}</span>). ${def?`За посібником тонізація найдієвіша в час максимуму (${hh(m.h)}); за класичним На-цзи — одразу після нього (${hh(m.h+2)}).`:`За посібником гальмувати легше в час мінімуму (${hh(m.h+12)}); за класичним На-цзи — седувати в час максимуму (${hh(m.h)}).`}</p>
  <p class="tiny mute" style="margin-bottom:0">Зараз максимум у <span class="pc" data-m="${act}">${act}</span>. На практиці сеанс проводять у зручний час — хронологічний вибір необов'язковий.</p></div>
  <div class="card"><h2>📝 Базовий рецепт</h2><p class="small">${core.map(lk).join(" · ")}<br><span class="tiny mute">+ місцеві й симптоматичні точки, точки загальної дії. Метод: ${def?"збуджувальний (тонізуючий) II":"гальмівний I–II"}.</span></p>
  <button class="btn full" data-act="rxAdd" data-c="${core.join(",")}">＋ Додати до «Мого рецепту»</button></div>`}
/* ---------- мій рецепт ---------- */
function rxText(){return "Рецепт акупунктури\n"+RX.map((c,i)=>{const p=PT[c];return`${i+1}. ${c}${suCode(p)?" ("+suCode(p)+")":""} ${p.name} — ${p.loc}; ${p.depth}`}).join("\n")+"\n\n— Довідник рефлексотерапевта"}
function openRx(){openSheet(()=>({t:"📝 Мій рецепт",h:RX.length?`<div class="card">${RX.map(c=>{const p=PT[c];return`<div class="pt"><div class="code" data-p="${c}">${c}</div><div class="grow" data-p="${c}"><div class="nm">${esc(p.name)} <span class="tiny mute">${esc(suCode(p))}</span></div><div class="ds">${esc(p.loc).slice(0,120)}</div></div><button class="x" data-act="rxDel" data-c="${c}">✕</button></div>`}).join("")}</div>
  <div class="row"><button class="btn grow" data-act="rxCopy">📋 Копіювати</button><button class="btn sec grow" data-act="rxShare">📤 Поділитися</button></div><button class="btn sec full" style="margin-top:8px" data-act="rxClear">Очистити</button>`
  :`<p class="small mute">Рецепт порожній. Додавайте точки кнопкою «＋ Додати до рецепту» в картці точки або з конструктора.</p><button class="btn full" data-act="builder">🧮 Конструктор рецепту</button>`}))}
/* ---------- нозології ---------- */
let NG="all";
function renderNoso(){$("#v-noso").innerHTML=`
  <div class="card hero"><h2>🩺 Нозології</h2><p class="small" style="margin:0">Захворювання, при яких рефлексотерапія найдієвіша: рецепти за посібником Мачерет–Самосюк, сучасна доказовість і «червоні прапорці».</p></div>
  <div class="chips"><button data-g="all" class="${NG==="all"?"on":""}">Усі</button>${Object.entries(NOSO_G).map(([k,v])=>`<button data-g="${k}" class="${NG===k?"on":""}">${v}</button>`).join("")}</div>
  <div class="card">${NOSO.map((n,i)=>NG!=="all"&&n.g!==NG?"":`<div class="pt" data-act="noso" data-i="${i}"><div class="grow"><div class="nm">${esc(n.n)}</div><div class="ds">${esc(NOSO_G[n.g])}</div></div><span class="pill ${n.ev==="A"?"":n.ev==="B"?"gold":"grey"}">${n.ev}</span></div>`).join("")}</div>
  <p class="tiny mute">A — переконливі дані (Кокрейн, великі метааналізи, настанови); B — помірні або суперечливі; C — обмежені, переважно клінічний досвід.</p>`;
  document.querySelectorAll("#v-noso [data-g]").forEach(b=>b.addEventListener("click",()=>{NG=b.dataset.g;renderNoso()}))}
function openNoso(i){const n=NOSO[i];openSheet(()=>({t:esc(n.n),h:`
  <div class="row wrap" style="gap:6px;margin-bottom:8px"><span class="pill grey">${NOSO_G[n.g]}</span><span class="pill ${n.ev==="A"?"":n.ev==="B"?"gold":"grey"}">${n.ev} · ${EV_T[n.ev]}</span></div>
  <div class="okb">🔬 ${esc(n.ev_t)}</div>
  ${n.m.length?`<div class="card"><h2>Місцеві та сегментарні</h2>${n.m.map(c=>ptRow(PT[c],true)).join("")}</div>`:""}
  <div class="card"><h2>Віддалені та загальної дії</h2>${n.d.map(c=>ptRow(PT[c],true)).join("")}</div>
  <div class="card"><h2>💡 Методика</h2><p class="small" style="margin:0">${lk(esc(n.tip))}</p></div>
  ${n.red?`<div class="warn">🚩 ${esc(n.red)}</div>`:""}
  <button class="btn full" data-act="rxAdd" data-c="${n.m.slice(0,3).concat(n.d.slice(0,3)).join(",")}">＋ Основні точки до «Мого рецепту»</button>`}))}
/* ---------- методи ---------- */
function renderMeth(){$("#v-meth").innerHTML=`
  <div class="card hero"><h2>⚡ Сучасні методи</h2><p class="small" style="margin:0">Тригерні точки, сухе голковколювання, електроакупунктура, краніопунктура, аурикулотерапія та механізми дії.</p>
  <button class="btn full" style="margin-top:10px" data-act="quiz">🎓 Перевірити себе — тест</button></div>
  ${METHODS.map((m,i)=>`<details class="acc" ${i===0?"open":""}><summary><span style="font-size:20px">${m.i}</span>${esc(m.t)}</summary><div class="in">${lk(m.h)}</div></details>`).join("")}`;
  const t=$("#trigTable");if(t)t.innerHTML=`<div class="tw"><table class="t"><tr><th>М'яз</th><th>Зона відбитого болю</th><th>Близькі точки</th></tr>${TRIGGER.map(r=>`<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${lk(r[2])}</td></tr>`).join("")}</table></div>`;
  const j=$("#jiaoTable");if(j)j.innerHTML=`<div class="tw"><table class="t"><tr><th>Зона</th><th>Розташування</th><th>Показання</th></tr>${JIAO.map(r=>`<tr><td><b>${esc(r[0])}</b></td><td class="tiny">${esc(r[1])}</td><td class="tiny">${esc(r[2])}</td></tr>`).join("")}</table></div>`}
/* ---------- тест ---------- */
let QZ=null;
function newQuiz(){const idx=[...QUIZ.keys()].sort(()=>Math.random()-.5).slice(0,10);QZ={idx,ord:idx.map(()=>[0,1,2,3].sort(()=>Math.random()-.5)),i:0,ok:0,ans:null}}
function openQuiz(){newQuiz();openSheet(()=>({t:"🎓 Тест",h:`<div id="qz"></div>`,after:drawQuiz}))}
function drawQuiz(){const b=$("#qz");if(!b)return;if(QZ.i>=QZ.idx.length){const best=LS.get("qbest",0);if(QZ.ok>best)LS.set("qbest",QZ.ok);
   b.innerHTML=`<div class="card hero" style="text-align:center"><div style="font-size:44px">${QZ.ok>=9?"🏆":QZ.ok>=7?"👍":"📚"}</div><div class="big">${QZ.ok} / ${QZ.idx.length}</div><div class="small mute">Найкращий результат: ${Math.max(best,QZ.ok)} / 10</div></div><button class="btn full" data-act="quizAgain">Ще раз</button>`;return}
  const q=QUIZ[QZ.idx[QZ.i]];
  b.innerHTML=`<div class="tiny mute" style="font-weight:800">ПИТАННЯ ${QZ.i+1} З ${QZ.idx.length} · правильних ${QZ.ok}</div><p style="font-weight:800;font-size:16px">${esc(q[0])}</p>${QZ.ord[QZ.i].map(k=>[q[1][k],k]).map(([o,k])=>`<button class="qopt ${QZ.ans!=null?(k===q[2]?"ok":k===QZ.ans?"no":""):""}" data-act="qa" data-k="${k}">${lk(esc(o))}</button>`).join("")}${QZ.ans!=null?`<button class="btn full" style="margin-top:8px" data-act="qnext">Далі ›</button>`:""}`}
/* ---------- про ---------- */
function openAbout(){openSheet(()=>({t:"ⓘ Про довідник",h:`
  <button class="btn" style="width:100%;margin-bottom:12px" onclick="bkUI()">💾 Резервна копія даних</button><div class="card"><h2>☯ Довідник рефлексотерапевта</h2><p class="small">Модуль 1 «Акупунктура»: атлас ${PCOUNT} точок 14 меридіанів і ${PLIST.EX.length} позамеридіанних з кодами ВООЗ і вітчизняними позначеннями, правила складання рецепту за китайською традицією, конструктор рецепту, ${NOSO.length} нозологій з рецептами й рівнем доказовості, сучасні методи, тест.</p>
  <p class="small"><b>Автор:</b> Богдан Венник — лікар медицини невідкладних станів вищої категорії, стаж у системі ЕМД 28 років, розробник медичних мобільних додатків.</p></div>
  <div class="card"><h2>📚 Джерела</h2><ul class="small" style="padding-left:18px;margin:0">
  <li>Мачерет Є.Л., Самосюк І.З. Руководство по рефлексотерапии. — 3-тє вид. — К.: Вища школа, 1989. — показання, методи, вітчизняна система позначень, рецепти при нозологіях (переклад і скорочення українською).</li>
  <li>WHO Standard Acupuncture Point Locations in the Western Pacific Region. — WHO, 2008 — локалізація точок.</li>
  <li>Собецький В.В. Клиническая рефлексотерапия. — К.: Здоров'я, 1995 — діагностика за животом і язиком, невідкладна голкорефлексотерапія, кровопускання, метод «цвітіння», прижигання, точковий масаж, дозування (переказ).</li>
  <li>Пак Чже Ву. Триначальная хронопунктура. — М.: Су Джок Академия; Су Джок терапия в экстренных ситуациях. — М., 2001 (переказ, власні схеми).</li>
  <li>Чжу Лянь. Руководство по современной чжэнь-цзю-терапии. — СПб.: Ирлен, 1992.</li>
  <li>Simons D.G., Travell J.G. Myofascial Pain and Dysfunction: The Trigger Point Manual.</li>
  <li>Кокрейнівські огляди: Linde 2016 (мігрень, головний біль напруги), Lee 2015 (PC6), White 2014 (куріння); Vickers 2018 (метааналіз IPD); NICE NG193 (2021); ACP (2017).</li>
  <li>Han J.S. Acupuncture and endorphins (2003–2004).</li></ul></div>
  <div class="warn">Довідник призначений для медичних працівників. Рефлексотерапію проводить лише лікар з відповідною підготовкою після встановлення діагнозу; застосунок не замінює клінічного рішення.</div>
  <p class="tiny mute">Версія ${window.APP_VER&&window.APP_VER!=="веб-версія"?window.APP_VER:"1.0 (веб)"} · працює офлайн · дані зберігаються лише на пристрої.</p>`}))}
/* ---------- дії ---------- */
const ACT={
  goAtlas(){go("atlas")},search(){openSearch("")},builder(){openBuilder()},myRx(){openRx()},cun(){openCun()},diag(){openDiag()},sujok(){openSuJok()},auri(){openAuri()},farm(){openFarm()},acup(){openAcup()},lmas(){openLmas()},thermo(){openThermo()},emerg(){go("noso");NG="emerg";renderNoso()},quiz(){openQuiz()},about(){openAbout()},
  noso(a){openNoso(+a.dataset.i)},
  rxToggle(a){const c=a.dataset.c;RX=RX.includes(c)?RX.filter(x=>x!==c):RX.concat(c);LS.set("rx",RX);toast(RX.includes(c)?"Додано до рецепту":"Прибрано з рецепту");renderSheet();renderHome()},
  rxAdd(a){let n=0;a.dataset.c.split(",").forEach(c=>{if(PT[c]&&!RX.includes(c)){RX.push(c);n++}});LS.set("rx",RX);toast(n?`Додано точок: ${n}`:"Ці точки вже в рецепті");renderHome()},
  rxDel(a){RX=RX.filter(x=>x!==a.dataset.c);LS.set("rx",RX);renderSheet();renderHome()},
  rxClear(){RX=[];LS.set("rx",RX);renderSheet();renderHome()},
  rxCopy(){copy(rxText())},
  async rxShare(){const t=rxText();if(navigator.share){try{await navigator.share({title:"Рецепт акупунктури",text:t})}catch(e){}}else copy(t)},
  qa(a){if(QZ.ans!=null)return;QZ.ans=+a.dataset.k;if(QZ.ans===QUIZ[QZ.idx[QZ.i]][2])QZ.ok++;drawQuiz()},
  qnext(){QZ.i++;QZ.ans=null;drawQuiz();$("#sbox").scrollTop=0},
  quizAgain(){newQuiz();drawQuiz()}};
/* ---------- навігація ---------- */
function go(v){document.querySelectorAll(".view").forEach(s=>s.classList.toggle("on",s.id==="v-"+v));document.querySelectorAll("nav.tabs button").forEach(b=>b.classList.toggle("on",b.dataset.v===v));scrollTo(0,0)}
document.querySelectorAll("nav.tabs button").forEach(b=>b.addEventListener("click",()=>go(b.dataset.v)));
$("#bSearch").addEventListener("click",()=>openSearch(""));$("#bAbout").addEventListener("click",openAbout);
renderHome();renderAtlas();renderRules();renderNoso();renderMeth();
setInterval(()=>{if(document.querySelector("#v-home.on")&&!STACK.length&&document.activeElement?.id!=="hs")renderHome()},60000);
