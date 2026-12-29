"use strict";
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const LS={get(k,d){try{const v=localStorage.getItem("hm_"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem("hm_"+k,JSON.stringify(v))}catch(e){toast("Не вдалося зберегти")}}};
function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove("on"),2000)}
async function copy(t){try{await navigator.clipboard.writeText(t);toast("Скопійовано")}catch(e){const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();try{document.execCommand("copy");toast("Скопійовано")}catch(_){}a.remove()}}
async function share(title,text){const c=window.Capacitor,S=c&&c.isNativePlatform&&c.isNativePlatform()&&c.Plugins&&c.Plugins.Share;
  try{if(S)return await S.share({title,text});if(navigator.share)return await navigator.share({title,text})}catch(e){if(/abort|cancel/i.test(e.name+e.message))return}copy(text)}
/* ---------- remedies ---------- */
const RI={};REMS.forEach((r,i)=>RI[r[0]]=i);
const UA={};MMU.forEach(m=>UA[m[0]]={uk:m[1],fam:m[2],core:m[3],key:m[4],worse:m[5],better:m[6],diff:m[7]});
const ab=i=>REMS[i][0],lat=i=>REMS[i][1],ukn=i=>UA[ab(i)]?UA[ab(i)].uk:"";
const ABBR=/[A-Z][a-z]+(?:-[a-z]+)?\.|\b(?:Apis|Ruta|Aloe|Cina|Iris|Elaps|Naja)\b/g;
const lk=s=>String(s).replace(ABBR,a=>RI[a]!=null?`<span class="rl" data-r="${RI[a]}">${a}</span>`:a);
/* ---------- packed data ---------- */
async function unpack(id){const e=document.getElementById("z-"+id);if(typeof DecompressionStream==="undefined")throw new Error("old");
  const s=atob(e.textContent),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  const r=new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip")));e.remove();return id==="rem"?new Uint8Array(await r.arrayBuffer()):r.text()}
let SEG,SID,DEP,PAR,OFF,REM,CNT,SUK,BOER,ready=false,failed=false;
const LOAD=(async()=>{const [t,b,m]=await Promise.all([unpack("rub"),unpack("rem"),unpack("boer")]);
  const L=t.split("\n"),n=L.length,map=new Map();SEG=[];SID=new Int32Array(n);DEP=new Uint8Array(n);PAR=new Int32Array(n);OFF=new Int32Array(n);CNT=new Uint16Array(n);REM=b;
  const st=[];let p=0;const vi=()=>{let x=0,s=0,c;do{c=b[p++];x|=(c&127)<<s;s+=7}while(c&128);return x};
  for(let i=0;i<n;i++){const d=L[i].charCodeAt(0)-48,s=L[i].slice(1);let k=map.get(s);if(k==null){k=SEG.length;map.set(s,k);SEG.push(s)}SID[i]=k;DEP[i]=d;PAR[i]=d?st[d-1]:-1;st[d]=i;
    OFF[i]=p;const c=vi();CNT[i]=c;for(let j=0;j<c;j++)while(b[p++]&128);}
  SUK=SEG.map(trSeg);BOER={};JSON.parse(m).forEach(x=>BOER[x[0]]=x);ready=true})().catch(e=>{failed=true;console.error(e)});
function rems(i){let p=OFF[i];const b=REM,vi=()=>{let x=0,s=0,c;do{c=b[p++];x|=(c&127)<<s;s+=7}while(c&128);return x};
  const n=vi(),o=[];let r=0;for(let j=0;j<n;j++){const v=vi();r+=(v/3)|0;o.push([r,v%3+1])}return o}
const FAILMSG=`<div class="warn">Реперторій не розпакувався: система застаріла. Оновіть Android System WebView (Chrome) або iOS до 16.4 чи новішої. Картки препаратів, Рекевег і методика працюють.</div>`;
/* ---------- phrase translation ---------- */
const D={};DICT.split(/;|\n/).forEach(x=>{const i=x.indexOf("=");if(i>0)D[x.slice(0,i)]=x.slice(i+1)});
const CHUK={"Abdomen":"Живіт","Appetite":"Апетит","Back":"Спина","Bladder":"Сечовий міхур","Blood":"Кров","Chest":"Грудна клітка","Chill":"Озноб","Clinical":"Клінічні стани","Cough":"Кашель","Ear":"Вухо","Expectoration":"Мокротиння","External throat":"Шия зовні","Extremities":"Кінцівки","Eye":"Око","Face":"Обличчя","Fever":"Гарячка","Generalities":"Загальні","Genitalia female":"Жіночі статеві органи","Genitalia male":"Чоловічі статеві органи","Head":"Голова","Hearing":"Слух","Heart & Circulation":"Серце й кровообіг","Kidneys":"Нирки","Larynx and trachea":"Гортань і трахея","Mind":"Психіка","Mouth":"Рот","Nose":"Ніс","Perspiration":"Піт","Prostate gland":"Простата","Rectum":"Пряма кишка","Respiration":"Дихання","Skin":"Шкіра","Sleep":"Сон","Stomach":"Шлунок","Stool":"Стілець","Teeth":"Зуби","Throat":"Горло","Urethra":"Уретра","Urine":"Сеча","Vertigo":"Запаморочення","Vision":"Зір"};
const PRE=[["extending downward ","поширюється донизу: "],["extending to ","віддає в: "],["sensation of ","відчуття: "],["sensation as if ","відчуття, ніби "],["as if from ","ніби від: "],["after abuse of ","після зловживання: "],["alternating with ","чергується з: "],["desire for ","бажання: "],["desire to ","бажання: "],["aversion to ","відраза: "],["after ","після: "],["during ","під час: "],["before ","перед: "],["while ","під час: "],["when ","коли: "],["on ","при: "],["from ","від: "],["with ","з: "],["without ","без: "],["in ","у: "],["of ","— "],["and ","та "],["or ","або "],["as if ","ніби "]];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function trSeg(s){if(CHUK[s])return CHUK[s];const parts=s.split(", ");if(parts.length>1){const t=parts.map(trOne);return t.some(x=>x==null)?null:t.join(", ")}return trOne(s)}
function trOne(s){if(D[s])return D[s];let m;
  if(m=s.match(/^(\d+) ([ap])\.m\.$/))return m[1]%12+(m[2]==="p"?12:0)+" год";
  if(m=s.match(/^(.*?) \(.*\)$/)){const x=trOne(m[1]);if(x)return x}
  if(m=s.match(/^(.+) (agg|amel)\.$/)){const x=trOne(m[1]);return x&&x+(m[2]==="agg"?" — гірше":" — краще")}
  for(const[a,b]of PRE)if(s.startsWith(a)){const x=trOne(s.slice(a.length));return x&&b+x}
  if(m=s.match(/^(.+) and (.+)$/)){const x=trOne(m[1]),y=trOne(m[2]);return x&&y&&x+" і "+y}
  return null}
const segU=i=>SUK[SID[i]]||SEG[SID[i]];
function pathOf(i,en){const a=[];while(i>=0){a.unshift(en?SEG[SID[i]]:segU(i));i=PAR[i]}return a}
const enPath=i=>pathOf(i,true).join(", ");
const CURN={};CUR.forEach(g=>g[3].forEach(r=>CURN[r[0]]=[r[1],g[2]]));
const title=i=>CURN[i]?CURN[i][0]:cap(segU(i));
const sub=i=>enPath(i);
/* ---------- sheet with history ---------- */
let STACK=[];
function openSheet(fn){STACK.push(fn);history.pushState({hm:STACK.length},"");renderSheet()}
function renderSheet(keep){const fn=STACK[STACK.length-1];if(!fn){$("#sheet").classList.remove("on");fab();return}
  const y=$("#sbox").scrollTop,r=fn();$("#sbox").innerHTML=`<div class="grab"></div><div class="stop">${STACK.length>1?'<button class="x" data-act="back" aria-label="Назад">‹</button>':""}<h2>${r.t}</h2><button class="x" data-act="close" aria-label="Закрити">✕</button></div>${r.h}`;
  $("#sheet").classList.add("on");$("#sbox").scrollTop=keep?y:0;r.after&&r.after()}
function closeSheet(){const n=STACK.length;STACK=[];$("#sheet").classList.remove("on");if(n)history.go(-n);fab()}
addEventListener("popstate",()=>{if(!STACK.length)return;STACK.pop();renderSheet()});
$("#sheet").addEventListener("click",e=>{if(e.target.id==="sheet")closeSheet()});
document.addEventListener("click",e=>{const a=e.target.closest("[data-act]");if(a){const f=a.dataset.act;if(f==="close")closeSheet();else if(f==="back")history.back();else ACT[f]&&ACT[f](a);return}
  const r=e.target.closest("[data-r]");if(r){openRem(+r.dataset.r);return}
  const q=e.target.closest("[data-q]");if(q)openRub(+q.dataset.q)});
const acc=(i,t,h,o)=>`<details class="acc"${o?" open":""}><summary><span>${i}</span><div>${t}</div></summary><div class="in">${h}</div></details>`;
const li=s=>`<ul>${s.split("; ").map(x=>`<li>${esc(cap(x))}</li>`).join("")}</ul>`;
/* ---------- remedy ---------- */
function remRow(i,extra){const u=UA[ab(i)];return `<div class="pt" data-r="${i}"><div class="code">${esc(ab(i))}</div><div class="grow"><div class="nm">${esc(lat(i))}</div><div class="ds">${u?esc(u.uk+" · "+u.core).slice(0,120):"Берікке, оригінал"}</div></div>${extra||""}</div>`}
const SECU={"":"Загальна картина",Mind:"Психіка",Head:"Голова",Eyes:"Очі",Ears:"Вуха",Nose:"Ніс",Face:"Обличчя",Mouth:"Рот",Teeth:"Зуби",Throat:"Горло",Stomach:"Шлунок",Abdomen:"Живіт",Stool:"Стілець",Rectum:"Пряма кишка",Urine:"Сеча",Urinary:"Сечові органи",Male:"Чоловіче",Female:"Жіноче",Respiratory:"Дихання",Chest:"Груди",Heart:"Серце",Back:"Спина",Extremities:"Кінцівки",Sleep:"Сон",Skin:"Шкіра",Fever:"Гарячка",Modalities:"Модальності",Relationship:"Взаємини",Dose:"Доза"};
const md=s=>esc(s).replace(/\*([^*]+)\*/g,"<b>$1</b>").replace(/\n+/g,"<br>");
function boerHTML(i){const b=BOER[i];return b?`<p class="tiny mute">W. Boericke, Pocket Manual of Homoeopathic Materia Medica, 1906. Історичний текст: показання й дози не відповідають сучасним стандартам.</p><div class="en">${b[2].filter(s=>s[1]||s[0]).map((s,k)=>{const h=SECU[s[0]]?SECU[s[0]]:(k?s[0]:"Загальна картина");return `<h3>${esc(h)}</h3>${k||SECU[s[0]]||!s[0]?"":`<i>${esc(s[0])}</i><br>`}${md(s[1])}`}).join("")}</div>`:`<p class="small mute">У посібнику Берікке цього засобу немає.</p>`}
const TOX=new Set("Acon. Ars. Bell. Merc. Nux-v. Colch. Dig. Plb. Verat. Hyos. Stram. Gels. Con. Lach. Phos. Op. Tab. Ign. Cic. Merc-c. Ars-i. Crot-h. Naja Canth. Cupr. Aur. Bar-c. Strych. Oena. Sec. Coloc. Kali-bi. Ant-t. Sabad. Verat-v. Ran-b. Hell. Lob. Podo. Rhus-t.".split(" "));
function leadRub(i){const o=[];CUR.forEach(g=>g[3].forEach(r=>{const x=rems(r[0]).find(y=>y[0]===i);if(x&&x[1]===3)o.push([r[0],r[1],g[1],r[2]])}));return o.sort((a,b)=>a[3]-b[3])}
function openRem(i){openSheet(()=>{const a=ab(i),u=UA[a];let h=`<div class="tags" style="margin-bottom:10px">${u?`<span class="pill">${esc(u.uk)}</span><span class="pill grey">${esc(u.fam)}</span>`:""}<span class="pill gold">${esc(a)}</span>${TOX.has(a)?'<span class="pill red">токсична сировина</span>':""}</div>`;
  if(u)h+=`<div class="card hero"><b>${esc(u.core)}</b></div><div class="card small"><h2>🔑 Провідні симптоми</h2>${li(u.key)}</div>
   <div class="sa" style="margin-bottom:12px"><div class="sd"><b>▲ Гірше</b><br>${esc(u.worse)}</div><div class="tn"><b>▼ Краще</b><br>${esc(u.better)}</div></div>
   <div class="card small"><h2>⚖️ Відрізнити від</h2>${u.diff.split("; ").map(x=>`<div style="margin:5px 0">${lk(esc(x))}</div>`).join("")}</div>`;
  if(ready){const L=leadRub(i);if(L.length)h+=acc("📚",`Рубрики з 3 балами (${L.length})`,L.slice(0,40).map(r=>`<div class="pt" data-q="${r[0]}"><div class="grow"><div class="nm">${r[2]} ${esc(r[1])}</div></div><span class="pill grey">${r[3]}</span></div>`).join(""));
   h+=acc("📖","Берікке, оригінал (англ.)",boerHTML(i),!u)}
  else h+=failed?FAILMSG:`<p class="small mute">Завантажую повний текст…</p>`;
  h+=`<div class="row" style="margin-top:10px"><button class="btn grow" data-act="rx" data-i="${i}">📝 У рецепт</button><button class="btn sec grow" data-act="cmpAdd" data-i="${i}">⚖️ Порівняти</button></div>`;
  return{t:esc(lat(i)),h,after(){if(!ready&&!failed)LOAD.then(()=>{if(STACK.length)renderSheet(true)})}}})}
let MQ="",MF="ua";
function mmList(){const q=MQ.toLowerCase().trim();let L=REMS.map((_,i)=>i);
  if(q)L=L.filter(i=>{const u=UA[ab(i)];return(ab(i)+" "+lat(i)+(u?" "+u.uk+" "+u.fam+" "+u.core+" "+u.key:"")).toLowerCase().includes(q)});
  else if(MF==="ua")L=L.filter(i=>UA[ab(i)]);
  L.sort((a,b)=>(q?(!!UA[ab(b)]-!!UA[ab(a)]):0)||lat(a).localeCompare(lat(b)));
  return L.length?`<p class="tiny mute">Знайдено: ${L.length}</p><div class="card">${L.slice(0,q||MF==="ua"?200:900).map(i=>remRow(i)).join("")}</div>`:`<p class="small mute">Нічого не знайдено.</p>`}
function renderMM(){$("#v-mm").innerHTML=`<input id="mq" value="${esc(MQ)}" placeholder="🔍 Назва, скорочення або ознака" style="margin-bottom:8px">
  <div class="chips"><button data-mf="ua" class="${MF==="ua"?"on":""}">Картки українською (${MMU.length})</button><button data-mf="all" class="${MF==="all"?"on":""}">Усі (${REMS.length})</button><button data-mf="fam" class="${MF==="fam"?"on":""}">Родини за Фаррінгтоном</button><button data-act="cmp">⚖️ Порівняння</button></div><div id="ml"></div>`;
  const run=()=>{$("#ml").innerHTML=MF==="fam"&&!MQ?famHTML():mmList()};run();$("#mq").addEventListener("input",e=>{MQ=e.target.value;run()});
  document.querySelectorAll("[data-mf]").forEach(b=>b.onclick=()=>{MF=b.dataset.mf;MQ="";renderMM()})}
const famHTML=()=>`<p class="small mute">Е. А. Фаррінгтон вивчав засоби групами за походженням: спершу спільне, потім відмінності.</p>`+FAMILIES.map(f=>acc(f[0],`<b>${f[1]}</b><div class="tiny mute" style="font-weight:500">${f[2]}</div>`,`${f[3]?`<p>${f[3]}</p>`:""}${f[4].split(/(?<=[а-яіїєґ]\.) (?=[A-Z])/).map(x=>`<div style="margin:5px 0">${lk(x)}</div>`).join("")}`)).join("");
/* ---------- compare ---------- */
let CMP=LS.get("cmp",[]).filter(a=>RI[a]!=null);
function openCmp(){openSheet(()=>{const S=CMP.map(a=>RI[a]),opt=MMU.map(m=>m[0]).filter(a=>!CMP.includes(a));
  let h=`<div class="tags">${S.map(i=>`<button class="wb on" data-act="cmpDel" data-i="${i}">${esc(ab(i))} ✕</button>`).join("")}</div>${S.length<3?`<select id="cs" style="margin:8px 0"><option value="">＋ Додати засіб (до 3)</option>${opt.map(a=>`<option value="${a}">${a} — ${esc(UA[a].uk)}</option>`).join("")}</select>`:""}`;
  if(S.length>1){const F=[["Суть","core"],["Ознаки","key"],["Гірше","worse"],["Краще","better"]];
   h+=`<div class="card tw"><table class="t" style="min-width:${S.length*210}px"><tr>${S.map(i=>`<th><span class="rl" data-r="${i}">${esc(lat(i))}</span></th>`).join("")}</tr>${F.map(f=>`<tr><td colspan="${S.length}" class="tiny mute" style="border:0;padding-bottom:0"><b>${f[0]}</b></td></tr><tr>${S.map(i=>`<td>${esc((UA[ab(i)]||{})[f[1]]||"див. Берікке")}</td>`).join("")}</tr>`).join("")}</table></div>`;
   if(ready){const rows=[];CUR.forEach(g=>g[3].forEach(r=>{const m=new Map(rems(r[0])),v=S.map(i=>m.get(i)||0);if(Math.max(...v)===3&&Math.min(...v)<=1)rows.push([r,v,Math.max(...v)-Math.min(...v)])}));
    rows.sort((a,b)=>b[2]-a[2]||a[0][2]-b[0][2]);
    h+=`<div class="card tw"><h2>📚 Що розрізняє в реперторії</h2><table class="gridt"><tr><th>Рубрика</th>${S.map(i=>`<th>${esc(ab(i))}</th>`).join("")}</tr>${rows.slice(0,40).map(([r,v])=>`<tr data-q="${r[0]}"><td>${esc(r[1])}</td>${v.map(x=>`<td class="g${x}">${x||"–"}</td>`).join("")}</tr>`).join("")}</table></div>`}
  }else h+=`<p class="small mute">Оберіть щонайменше два засоби. Наприклад: Bry. і Rhus-t., Nux-v. і Puls., Ars. і Phos.</p>`;
  return{t:"⚖️ Порівняння засобів",h,after(){const s=$("#cs");if(s)s.onchange=()=>{CMP.push(s.value);LS.set("cmp",CMP);renderSheet()}}}})}
/* ---------- repertory ---------- */
let RQ="",CASE=LS.get("case",{n:"",note:"",r:[]}),SAVED=LS.get("saved",[]);
const inCase=i=>CASE.r.some(x=>x.i===i||(x.u||[]).includes(i));
function saveCase(){LS.set("case",CASE);fab()}
function fab(){const b=$("#fab"),n=CASE.r.length;b.textContent=`📋 Випадок: ${n}`;b.classList.toggle("on",n>0&&!STACK.length&&!!document.querySelector("#v-rep.on,#v-mm.on"))}
function rubRow(i,path){return `<div class="pt"><div class="grow" data-q="${i}"><div class="nm">${path?esc(pathOf(i).map((x,k)=>k?x:cap(x)).join(" › ")):esc(title(i))}</div><div class="crumb">${esc(enPath(i))}</div></div><span class="pill grey">${CNT[i]}</span><button class="wb ${inCase(i)?"on":""}" data-act="addR" data-i="${i}" aria-label="Додати до випадку">${inCase(i)?"✓":"＋"}</button></div>`}
const flat=t=>" "+t.toLowerCase().replace(/[^\p{L}\p{N}']+/gu," ");
const SYN=[[/^(в|у)?ноч|^ніч/,"вноч"],[/^(в|з)?ран(ку|о|ок|ков|ці)/,"вранц"],[/^(в|у)?веч(о|е|і)р/,"увеч"],[/^головн/,"голов"],[/^менстру|^місячн/,"менстру"],[/^вагітн/,"вагіт"]];
const STOP=new Set("при від під час для та на до із зі за після перед коли".split(" "));
const stem=w=>{for(const[r,x]of SYN)if(r.test(w))return x;return w.length>6?w.slice(0,-2):w.length>4||(w.length===4&&/[аеиіоуюяь]$/.test(w))?w.slice(0,-1):w};
function searchRub(q){const W=q.toLowerCase().replace(/[’`]/g,"'").split(/[\s,]+/).filter(w=>w.length>1&&!STOP.has(w)).slice(0,6);if(!W.length)return[];
  const S=W.map(w=>" "+stem(w)),full=(1<<W.length)-1,M=new Uint8Array(SEG.length);
  for(let k=0;k<SEG.length;k++){const t=flat(SEG[k]+" "+(SUK[k]||""));let m=0;for(let j=0;j<W.length;j++)if(t.includes(S[j]))m|=1<<j;M[k]=m}
  const n=SID.length,A=new Uint8Array(n),o=[];
  for(let i=0;i<n;i++){const own=M[SID[i]],p=PAR[i]>=0?A[PAR[i]]:0;A[i]=own|p;if(A[i]===full&&(own&~p)&&CNT[i])o.push(i)}
  const cu=[];CUR.forEach(g=>g[3].forEach(r=>{const t=flat(r[1]+" "+pathOf(r[0]).join(" ")+" "+enPath(r[0]));if(S.every(s=>t.includes(s)))cu.push(r[0])}));
  const seen=new Set(cu);o.sort((a,b)=>DEP[a]-DEP[b]||CNT[b]-CNT[a]);return cu.concat(o.filter(i=>!seen.has(i)))}
function renderRep(){const V=$("#v-rep");V.innerHTML=`<input id="rq" value="${esc(RQ)}" placeholder="🔍 Симптом: кашель вночі, fear death…" style="margin-bottom:8px"><div id="rl"></div>`;
  $("#rq").addEventListener("input",e=>{RQ=e.target.value;clearTimeout(V._t);V._t=setTimeout(repList,180)});repList();if(!ready&&!failed)LOAD.then(repList)}
function repList(){const B=$("#rl");if(!B)return;if(failed){B.innerHTML=FAILMSG;return}if(!ready){B.innerHTML=`<p class="small mute">Розпаковую реперторій…</p>`;return}
  if(RQ.trim().length>1){const L=searchRub(RQ);B.innerHTML=L.length?`<p class="tiny mute">Рубрик: ${L.length}${L.length>80?", показано 80 — уточніть запит":""}</p><div class="card">${L.slice(0,80).map(i=>CURN[i]?rubRow(i):rubRow(i,true)).join("")}</div>`:`<p class="small mute">Нічого не знайдено. Спробуйте коротше слово або англійський термін Кента.</p>`;return}
  B.innerHTML=`<div class="row" style="margin-bottom:12px"><button class="btn grow" data-act="kase">📋 Мій випадок (${CASE.r.length})</button><button class="btn sec" data-act="how">Як це працює</button></div>
   <div class="card"><h2>⭐ Головні рубрики українською</h2>${CUR.map((g,k)=>`<div class="mod" data-act="curG" data-i="${k}"><div class="e">${g[1]}</div><div class="grow"><b>${g[2]}</b><div class="tiny mute">${g[3].length} рубрик</div></div></div>`).join("")}</div>
   <div class="card"><h2>🗂 Повний реперторій</h2><p class="small mute">${SID.length.toLocaleString("uk")} рубрик. Переклад частковий (словник), під кожною рубрикою — англійський оригінал.</p><div class="mgrid">${roots().map(i=>`<div class="mcell" style="--c:var(--acc2)" data-act="tree" data-i="${i}"><span style="color:var(--ink);font-weight:700;font-size:13px">${esc(cap(segU(i)))}</span><span>${esc(SEG[SID[i]])}</span></div>`).join("")}</div></div>`}
let ROOTS;const roots=()=>ROOTS||(ROOTS=[...DEP.keys()].filter(i=>!DEP[i]));
function kids(i){const o=[],d=DEP[i];for(let k=i+1;k<DEP.length&&DEP[k]>d;k++)if(DEP[k]===d+1)o.push(k);return o}
function openTree(i){let q="",lim=150;openSheet(()=>({t:esc(cap(segU(i))),h:`<div class="crumb" style="margin-bottom:8px">${esc(enPath(i))}</div>${CNT[i]?`<button class="btn sec full" data-q="${i}" style="margin-bottom:8px">Засоби рубрики (${CNT[i]})</button>`:""}<input id="tq" placeholder="Фільтр у розділі"><div id="tl" style="margin-top:8px"></div>`,after(){const K=kids(i);
  const run=()=>{const L=q?K.filter(k=>(SEG[SID[k]]+" "+segU(k)).toLowerCase().includes(q)):K;$("#tl").innerHTML=`<div class="card">${L.slice(0,lim).map(k=>{const c=k+1<DEP.length&&DEP[k+1]>DEP[k];return `<div class="pt"><div class="grow" ${c?`data-act="tree" data-i="${k}"`:`data-q="${k}"`}><div class="nm">${esc(cap(segU(k)))}${c?" ›":""}</div>${SUK[SID[k]]?`<div class="crumb">${esc(SEG[SID[k]])}</div>`:""}</div><span class="pill grey" data-q="${k}">${CNT[k]}</span><button class="wb ${inCase(k)?"on":""}" data-act="addR" data-i="${k}">${inCase(k)?"✓":"＋"}</button></div>`}).join("")||"Порожньо"}</div>${L.length>lim?`<button class="btn sec full" id="tm">Показати ще (${L.length-lim})</button>`:""}`;const m=$("#tm");if(m)m.onclick=()=>{lim+=300;run()}};
  run();$("#tq").oninput=e=>{q=e.target.value.toLowerCase().trim();run()}}}))}
function openRub(i){if(!ready){toast("Реперторій ще завантажується");return}openSheet(()=>{const L=rems(i),K=kids(i),g=[3,2,1].map(w=>[w,L.filter(x=>x[1]===w)]);
  return{t:esc(title(i)),h:`<div class="crumb" style="margin-bottom:10px">${esc(pathOf(i).join(" › "))}<br>${esc(enPath(i))}</div>
  <button class="btn full ${inCase(i)?"sec":""}" data-act="addR" data-i="${i}">${inCase(i)?"✓ У випадку — прибрати":"＋ Додати до випадку"}</button>
  <div class="card" style="margin-top:12px"><h2>Засоби (${L.length})</h2>${g.map(([w,x])=>x.length?`<div class="tiny mute" style="font-weight:800;margin-top:6px">${w} ${w===1?"бал":"бали"} · ${x.length}</div><div class="rems">${x.sort((a,b)=>ab(a[0]).localeCompare(ab(b[0]))).map(y=>`<span class="g${w}" data-r="${y[0]}">${esc(ab(y[0]))}</span>`).join("")}</div>`:"").join("")||'<p class="small mute">Засобів немає, відкрийте підрубрики.</p>'}</div>
  ${K.length?`<button class="btn sec full" data-act="tree" data-i="${i}">Підрубрики (${K.length}) ›</button>`:""}`}})}
/* ---------- case analysis ---------- */
let METH_=LS.get("meth","bal"),LIM=20,CHK="",FREQ;
/* balanced score: grade x weight x ln(N/rubric size), divided by (remedy frequency)^0.25 */
/* a case entry may hold extra rubrics in u[]; they count as one symptom (highest grade wins) */
function union(x){const m=new Map();[x.i,...(x.u||[])].forEach(i=>rems(i).forEach(([r,g])=>{if((m.get(r)||0)<g)m.set(r,g)}));return m}
const names=x=>[x.i,...(x.u||[])].map(title).join(" + "),paths=x=>[x.i,...(x.u||[])].map(enPath).join(" + ");
function freq(){if(!FREQ){FREQ=new Float64Array(REMS.length);for(let i=0;i<SID.length;i++)for(const x of rems(i))FREQ[x[0]]++}return FREQ}
const OPP={};CUR.forEach(g=>g[3].forEach(r=>{if(r[3]!=null)OPP[r[0]]=r[3]}));
const against=(R,r)=>R.filter(y=>y.o&&(y.o.get(r)||0)>(y.m.get(r)||0)).map(y=>title(OPP[y.x.i]).toLowerCase());
function analyse(){const F=freq(),NR=F.reduce((a,x)=>a+(x>0),0),T=new Map(),R=CASE.r.map(x=>({x,m:union(x),o:OPP[x.i]!=null?new Map(rems(OPP[x.i])):null}));
  R.forEach(({x,m})=>{const k=Math.log(NR/Math.max(1,m.size));m.forEach((g,r)=>{const t=T.get(r)||{r,s:0,c:0,b:0};t.s+=g*x.w;t.b+=g*x.w*k;t.c++;T.set(r,t)})});
  let L=[...T.values()];L.forEach(t=>{t.b/=Math.pow(F[t.r],.25)});
  const must=R.filter(y=>y.x.e);if(must.length)L=L.filter(t=>must.every(y=>y.m.has(t.r)));
  const mb=L.reduce((a,t)=>Math.max(a,t.b),1e-9);L.forEach(t=>{t.b=Math.round(t.b/mb*100);t.x=against(R,t.r)});
  const RK={sum:(a,b)=>b.s-a.s||b.c-a.c,cov:(a,b)=>b.c-a.c||b.s-a.s,bal:(a,b)=>b.b-a.b||b.c-a.c||b.s-a.s};L.forEach(t=>t.p={});for(const k in RK)L.sort(RK[k]).forEach((t,i)=>t.p[k]=i+1);
  const K={bal:(a,b)=>b.b-a.b||b.c-a.c||b.s-a.s,sum:(a,b)=>b.s-a.s||b.c-a.c,cov:(a,b)=>b.c-a.c||b.s-a.s};L.sort(K[METH_]||K.bal);return{L,R}}
const val=t=>METH_==="sum"?t.s:METH_==="cov"?t.c:t.b;
function checkHTML(){const v=CHK.trim().toLowerCase();if(v.length<2)return"";const d=x=>x.toLowerCase().replace(".","");
  let k=REMS.findIndex(r=>d(r[0])===d(v)||r[1].toLowerCase()===v);if(k<0)k=REMS.findIndex(r=>r[1].toLowerCase().startsWith(v)||(UA[r[0]]&&UA[r[0]].uk.toLowerCase().startsWith(v)));
  if(k<0)return'<p class="small mute">Засіб не знайдено.</p>';const{L,R}=analyse(),p=L.findIndex(t=>t.r===k),x=against(R,k);
  return `<div style="margin:10px 0 4px"><span class="rl" data-r="${k}">${esc(lat(k))}</span> — ${p<0?"не ввійшов до результату":`місце ${p+1} з ${L.length}`}</div>${R.map(y=>{const g=y.m.get(k)||0;return `<div class="row small" style="padding:4px 0;border-bottom:1px solid var(--line)"><span class="grow">${esc(names(y.x))}</span><b class="g${g}">${g||"немає"}</b></div>`}).join("")}${x.length?`<div class="warn"><b>Проти:</b> у реперторії цей засіб має «${x.map(esc).join("», «")}».</div>`:""}`}
function caseText(){const{L}=analyse();return `Гомеопат — розбір випадку${CASE.n?`\n${CASE.n}`:""}\n${new Date().toLocaleDateString("uk-UA")}\n\nРубрики:\n${CASE.r.map(x=>`• ${names(x)} (${paths(x)}) ×${x.w}${x.e?" обов'язкова":""}`).join("\n")}\n\nРезультат:\n${L.slice(0,8).map((t,k)=>`${k+1}. ${lat(t.r)} — ${t.b}/100, сума балів ${t.s}, рубрик ${t.c}/${CASE.r.length}${t.x.length?` (проти: ${t.x.join(", ")})`:""}`).join("\n")}${CASE.note?`\n\nНотатки: ${CASE.note}`:""}`}
function openCase(){LIM=20;CHK="";openSheet(()=>{if(failed)return{t:"📋 Випадок",h:FAILMSG};if(!ready)return{t:"📋 Випадок",h:"<p>Завантажую…</p>",after(){LOAD.then(()=>renderSheet())}};
  const n=CASE.r.length;let h="";
  if(!n)h=`<div class="note">Додайте симптоми кнопкою ＋ у реперторії. Оптимально 5–8 рубрик.</div><button class="btn full" data-act="toRep">📚 До реперторію</button>`;
  else{const{L,R}=analyse(),mx=L.reduce((a,t)=>Math.max(a,val(t)),1),top=L.slice(0,8);
   h=`<div class="card">${CASE.r.map((x,k)=>`<div class="pt" style="cursor:default"><div class="grow"><div class="nm" data-q="${x.i}">${esc(names(x))}</div><div class="crumb">${esc(paths(x))} · ${x.u&&x.u.length?union(x).size:CNT[x.i]}</div><div class="tags"><button class="wb" data-act="wR" data-k="${k}">вага ×${x.w}</button><button class="wb ${x.e?"on":""}" style="padding:0 10px" data-act="eR" data-k="${k}">обов'язкова</button>${k?`<button class="wb" style="padding:0 10px" data-act="uR" data-k="${k}">⤴ об'єднати</button>`:""}${x.u&&x.u.length?`<button class="wb" style="padding:0 10px" data-act="sR" data-k="${k}">роз'єднати</button>`:""}<button class="wb" data-act="dR" data-k="${k}" aria-label="Прибрати">✕</button></div></div></div>`).join("")}</div>
   <div class="chips">${[["bal","Виважено"],["sum","Сума балів"],["cov","Кількість рубрик"]].map(k=>`<button data-act="ms" data-k="${k[0]}" class="${METH_===k[0]?"on":""}">${k[1]}</button>`).join("")}</div>
   <div class="card"><h2>🏁 Результат</h2>${L.length?L.slice(0,LIM).map((t,k)=>`<div class="pt" data-r="${t.r}"><div class="code">${k+1}. ${esc(ab(t.r))}</div><div class="grow"><div class="nm">${esc(lat(t.r))}</div><div class="crumb">${[["bal","виважено"],["sum","сума"],["cov","рубрики"]].filter(k=>k[0]!==METH_).map(k=>`${k[1]} №${t.p[k[0]]}`).join(" · ")}</div><div class="bar"><i style="width:${val(t)/mx*100}%"></i></div>${t.x.length?`<div class="tags"><span class="pill red" style="white-space:normal">проти: ${t.x.map(esc).join(", ")}</span></div>`:""}</div><span class="pill">${METH_==="cov"?t.s:val(t)}</span><span class="pill grey">${t.c}/${n}</span></div>`).join(""):"<p class='small mute'>Жоден засіб не входить у всі обов'язкові рубрики.</p>"}${L.length>LIM?`<button class="btn sec full" data-act="more">Показати ще (${L.length-LIM})</button>`:""}</div>
   <div class="card"><h2>🔎 Перевірити засіб</h2><p class="small mute" style="margin:0 0 8px">Чому засіб стоїть саме тут або не ввійшов.</p><input id="ck" value="${esc(CHK)}" placeholder="Напр. Ther. або Cocculus"><div id="co">${checkHTML()}</div></div>
   ${top.length?`<div class="card tw"><h2>🔢 Таблиця балів</h2><table class="gridt"><tr><th>Рубрика</th>${top.map(t=>`<th class="rl" data-r="${t.r}" style="border:0">${esc(ab(t.r))}</th>`).join("")}</tr>${R.map(({x,m})=>`<tr><td>${esc(names(x))}</td>${top.map(t=>{const g=m.get(t.r)||0;return `<td class="g${g}">${g||"–"}</td>`}).join("")}</tr>`).join("")}</table></div><button class="btn sec full" data-act="cmpTop" style="margin-bottom:12px">⚖️ Порівняти перші три</button>`:""}
   <div class="warn">Таблиця — підказка, а не призначення. Звірте засоби за Materia Medica та виключіть стани, що потребують стандартного лікування.</div>
   <div class="card"><label class="f">Позначка випадку (без прізвища)</label><input id="cn" value="${esc(CASE.n)}" placeholder="напр. Ж, 42, мігрень"><label class="f">Нотатки</label><textarea id="ct" rows="3" placeholder="діагноз, вибраний засіб, дата контролю">${esc(CASE.note)}</textarea>
   <div class="row" style="margin-top:10px"><button class="btn grow" data-act="sv">💾 Зберегти</button><button class="btn sec grow" data-act="sh">🔗 Поділитися</button></div><button class="btn sec full" style="margin-top:8px" data-act="clr">Почати новий</button></div>`}
  if(SAVED.length)h+=`<div class="card" style="margin-top:12px"><h2>🗃 Збережені випадки</h2>${SAVED.map((s,k)=>`<div class="pt" style="cursor:default"><div class="grow" data-act="ld" data-k="${k}"><div class="nm">${esc(s.n||"Без назви")}</div><div class="ds">${esc(s.d)} · рубрик: ${s.r.length}</div></div><button class="wb" data-act="ds" data-k="${k}" aria-label="Видалити">🗑</button></div>`).join("")}</div>`;
  return{t:"📋 Випадок",h,after(){const a=$("#cn"),b=$("#ct"),c=$("#ck");if(c)c.oninput=()=>{CHK=c.value;$("#co").innerHTML=checkHTML()};if(a){a.oninput=()=>{CASE.n=a.value;saveCase()};b.oninput=()=>{CASE.note=b.value;saveCase()}}}}})}
/* ---------- prescription ---------- */
const FORMS={"Гранули":["Granulae homoeopathicae","10,0","По 5 гранул під язик 2 рази на день"],"Краплі":["Guttae homoeopathicae","30 ml","По 10 крапель 3 рази на день"],"Таблетки":["Tabulettae homoeopathicae","N. 50","По 1 таблетці під язик 3 рази на день"],"Мазь":["Unguentum homoeopathicum","50,0","Наносити тонким шаром 2 рази на день"]};
let RXL=LS.get("rxl",[]);
function openRx(i0){let s={r:i0!=null?lat(i0):"",sc:"C",n:"30",f:"Гранули",q:FORMS["Гранули"][1],d:FORMS["Гранули"][2]};
  openSheet(()=>({t:"📝 Рецепт",h:`<div class="card"><label class="f">Засіб (латиною)</label><input id="xr" list="xl" value="${esc(s.r)}" placeholder="Arnica Montana"><datalist id="xl">${REMS.map(r=>`<option value="${esc(r[1])}">`).join("")}</datalist>
   <div class="row"><div class="grow"><label class="f">Шкала</label><select id="xs">${["D","C","LM"].map(x=>`<option ${x===s.sc?"selected":""}>${x}</option>`).join("")}</select></div><div class="grow"><label class="f">Потенція</label><input id="xn" inputmode="numeric" value="${s.n}"></div></div>
   <div class="row"><div class="grow"><label class="f">Форма</label><select id="xf">${Object.keys(FORMS).map(x=>`<option ${x===s.f?"selected":""}>${x}</option>`).join("")}</select></div><div class="grow"><label class="f">Кількість</label><input id="xq" value="${esc(s.q)}"></div></div>
   <label class="f">Спосіб приймання</label><textarea id="xd" rows="2">${esc(s.d)}</textarea></div><div id="xo"></div><div class="row"><button class="btn grow" id="xsv">💾 Зберегти</button><button class="btn sec grow" id="xsh">🔗 Поділитися</button></div>
   ${RXL.length?`<div class="card" style="margin-top:12px"><h2>🗃 Мої рецепти</h2>${RXL.map((x,k)=>`<div class="pt" style="cursor:default"><div class="grow small" style="white-space:pre-wrap">${esc(x)}</div><button class="wb" data-act="rxDel" data-k="${k}">🗑</button></div>`).join("")}</div>`:""}`,
   after(){const txt=()=>`Rp.: ${s.r||"…"} ${s.sc} ${s.n||"…"}\n      ${FORMS[s.f][0]} ${s.q}\nD. S. ${s.d}`;
    const run=()=>{const n=+s.n||0,p=s.sc==="D"?n:s.sc==="C"?2*n:Math.round(6+4.7*n),k=REMS.find(r=>r[1].toLowerCase()===s.r.toLowerCase().trim()),w=[];
     if(n){w.push(`<div class="okb">Розведення ≈ 10<sup>−${p}</sup>. ${p>=24?"За межею числа Авогадро: молекул вихідної речовини практично немає.":"Нижче межі Авогадро: молекули вихідної речовини ще присутні."}</div>`);
      if(k&&TOX.has(k[0])&&p<=6)w.push(`<div class="warn"><b>${esc(k[1])}: токсична сировина</b>, а розведення низьке й містить реальну її кількість. Лише зареєстрований промисловий препарат, за інструкцією; не для дітей і вагітних без прямого дозволу в інструкції.</div>`)}
     $("#xo").innerHTML=`<div class="rx">${esc(txt())}</div>${w.join("")}`};
    [["xr","r"],["xn","n"],["xq","q"],["xd","d"]].forEach(([a,b])=>$("#"+a).oninput=e=>{s[b]=b==="n"?e.target.value.replace(/\D/g,""):e.target.value;run()});
    $("#xs").onchange=e=>{s.sc=e.target.value;run()};$("#xf").onchange=e=>{s.f=e.target.value;s.q=$("#xq").value=FORMS[s.f][1];s.d=$("#xd").value=FORMS[s.f][2];run()};
    $("#xsv").onclick=()=>{if(!s.r.trim()){toast("Вкажіть засіб");return}RXL.unshift(txt()+"\n"+new Date().toLocaleDateString("uk-UA"));LS.set("rxl",RXL);toast("Збережено");renderSheet()};
    $("#xsh").onclick=()=>share("Рецепт",txt());run()}}))}
/* ---------- conditions ---------- */
function openNoso(k){const n=NOSO[k];openSheet(()=>({t:`${n[1]} ${esc(n[0])}`,h:`<div class="warn"><b>🚩 Спершу виключити:</b> ${esc(n[2])}</div><div class="card small"><h2>🌿 Диференціація засобів</h2>${n[3].split(";").map(x=>{const j=x.indexOf(":"),a=x.slice(0,j);return `<div class="pt" data-r="${RI[a]}"><div class="code">${a}</div><div class="grow">${esc(x.slice(j+1).trim())}</div></div>`}).join("")}</div><div class="card small"><h2>🧬 За Рекевегом (Heel)</h2>${esc(n[4])}</div><p class="tiny mute">Традиційне застосування. Не замінює діагностики та лікування за протоколом.</p>`}))}
const nosoList=()=>NOSO.map((n,k)=>`<div class="mod" data-act="noso" data-i="${k}"><div class="e">${n[1]}</div><div class="grow"><b>${n[0]}</b><div class="tiny mute">${n[3].split(";").map(x=>x.split(":")[0]).join(" · ")}</div></div></div>`).join("");
/* ---------- Heel / Reckeweg ---------- */
let HT="prep",HQ="",HG="";
const TAGS={};FP_MM.forEach(r=>r[5].forEach(t=>TAGS[t]=(TAGS[t]||0)+1));
function renderHeel(){const V=$("#v-heel");V.innerHTML=`<div class="chips">${[["prep","💊 Препарати Heel"],["phase","🧬 Фази"],["nos","🧫 Нозоди"],["plan","🧭 Підбір"],["my","📝 Мої схеми"],["ngs","🇺🇦 НГС"],["book","📚 Засоби з книги"]].map(x=>`<button data-ht="${x[0]}" class="${HT===x[0]?"on":""}">${x[1]}</button>`).join("")}</div><div id="hb"></div>`;
  V.querySelectorAll("[data-ht]").forEach(b=>b.onclick=()=>{HT=b.dataset.ht;HQ="";renderHeel()});const B=$("#hb");V.querySelector("[data-ht].on").scrollIntoView({block:"nearest",inline:"center"});
  if(HT==="my"){mySchemes(B);return}
  if(HT==="nos"){B.innerHTML=`<div class="note small"><b>Нозоди</b> — потенційовані препарати з патологічного матеріалу. За Рекевегом їх застосовують переважно при хронічних і рецидивних процесах та затяжному одужанні: рідкими введеннями, разом із дренажем (Lymphomyosot, Galium-Heel). Не є вакцинами й не захищають від інфекції.</div><input id="hq" value="${esc(HQ)}" placeholder="🔍 Нозод або стан"><div id="hl" style="margin-top:8px"></div>${acc("💉","Нозод з аутокров'ю (за Рекевегом)",AUTOHEMO)}${acc("📄","Herpes simplex-Nosode-Injeel: з інструкції",HERPLEAF)}<p class="tiny mute">Показання традиційні, подані стисло; ефективність не доведено. Пухлинні нозоди не наведено: онкологічне лікування ними не замінюють. Перед призначенням перевірте реєстрацію в Україні.</p>`;
   const run=()=>{const q=HQ.toLowerCase().trim();$("#hl").innerHTML=NOSOD.map(([g,L],k)=>{const M=L.filter(x=>!q||x.join(" ").toLowerCase().includes(q));return M.length?acc("🧫",`${g} <span class="tiny mute">(${M.length})</span>`,M.map(x=>`<div style="padding:9px 0;border-bottom:1px solid var(--line)"><b>${esc(x[0])}</b><div class="small">${esc(x[1])}</div>${x[2]?`<div class="tiny" style="color:var(--red);margin-top:2px">⚠️ ${esc(x[2])}</div>`:""}<button class="btn sec sm" style="margin-top:6px" data-act="schNew" data-n="${esc(x[0])}">＋ У мою схему</button></div>`).join(""),!!q||!k):""}).join("")||'<p class="small mute">Нічого не знайдено.</p>'};
   run();$("#hq").oninput=e=>{HQ=e.target.value;run()};return}
  if(HT==="phase"){B.innerHTML=FP_RECK;return}
  if(HT==="plan"){B.innerHTML=HEELP+`<div class="card small"><h2>🧩 Складання схеми</h2>${METHOD[METHOD.length-1][2]}</div>`;return}
  if(HT==="ngs"){
   const run=()=>{const q=HQ.toLowerCase().trim();
    const L=NGS.filter(d=>!q||(d.n+" "+d.l+" "+d.i+" "+d.c.map(c=>c[0]).join(" ")).toLowerCase().includes(q));
    $("#hl").innerHTML=`<p class="tiny mute">Знайдено: ${L.length}</p>`+L.map(d=>acc("💊",
     `${esc(d.n)} <span class="tiny mute">${esc(d.l)}</span>`,
     `<div class="small" style="margin-bottom:6px"><b>Склад</b> (на 10 г гранул, по 20 мг кожного):</div>
      <div style="margin-bottom:8px">${d.c.map(([r,p])=>
        `<div class="pt" data-rem="${esc(r)}" style="padding:5px 0;border-bottom:1px solid var(--line)">
         <b>${esc(r)}</b> <span class="tiny mute">${esc(p)}</span></div>`).join("")}</div>
      <div class="small"><b>Показання.</b> ${esc(d.i)}</div>
      <div class="small" style="margin-top:6px"><b>Дозування.</b> ${esc(d.d)}</div>
      <div class="small" style="margin-top:6px"><b>Вік.</b> ${esc(d.a)}</div>
      <div class="tiny" style="color:var(--red);margin-top:6px">⚠️ ${esc(d.x)}</div>`,
     false)).join("")||'<p class="small mute">Нічого не знайдено.</p>';
    $("#hl").querySelectorAll("[data-rem]").forEach(el=>el.onclick=()=>{
      MQ=el.getAttribute("data-rem").split(" ")[0];MF="all";renderMM();go("mm");});
   };
   B.innerHTML=`<div class="note small"><b>ПрАТ «Національна Гомеопатична Спілка»</b> — київський
    виробник серії «-Гран»: комплексні гомеопатичні гранули, пенал 10 г або контейнер
    дозуючий 5 г, без рецепта. Склад і дозування звірені з Компендіумом.
    <div class="tiny" style="margin-top:6px">${esc(NGS_NOTE)}</div></div>
    <input id="hq" value="${esc(HQ)}" placeholder="🔍 Препарат, показання або складник">
    <div id="hl" style="margin-top:8px"></div>`;
   run();$("#hq").oninput=e=>{HQ=e.target.value;run()};return}
  if(HT==="prep"){B.innerHTML=`<input id="hq" value="${esc(HQ)}" placeholder="🔍 Препарат або показання"><div id="hl" style="margin-top:8px"></div><p class="tiny mute">Показання подано за традиційним застосуванням виробника, стисло. Остаточне джерело — інструкція препарату.</p>`;
   const run=()=>{const q=HQ.toLowerCase().trim();$("#hl").innerHTML=HEEL.map(([g,L],k)=>{const M=L.filter(x=>!q||x.join(" ").toLowerCase().includes(q));return M.length?acc("💊",`${g} <span class="tiny mute">(${M.length})</span>`,M.map(x=>`<div style="padding:9px 0;border-bottom:1px solid var(--line)"><b>${esc(x[0])}</b> <span class="tiny mute">${esc(x[1])}</span><div class="small">${esc(x[2])}</div>${x[3]?`<div class="tiny" style="color:var(--red);margin-top:2px">⚠️ ${esc(x[3])}</div>`:""}</div>`).join(""),!!q||!k):""}).join("")||'<p class="small mute">Нічого не знайдено.</p>'};
   run();$("#hq").oninput=e=>{HQ=e.target.value;run()};return}
  B.innerHTML=`<input id="hq" value="${esc(HQ)}" placeholder="🔍 Латинська назва"><select id="hg" style="margin-top:8px"><option value="">Усі показання</option>${Object.keys(TAGS).sort((a,b)=>a.localeCompare(b,"uk")).map(t=>`<option value="${esc(t)}" ${t===HG?"selected":""}>${esc(t)} (${TAGS[t]})</option>`).join("")}</select><div id="hl" style="margin-top:8px"></div><p class="tiny mute">За книгою: Реквег Г.-Г. «Гомеопатическая антигомотоксикология» (розпізнаний скан). Можливі неточності в назвах, потенціях і показаннях — звіряйте з книгою.</p>`;
  const run=()=>{const q=HQ.toLowerCase().trim(),L=FP_MM.filter(r=>(!HG||r[5].includes(HG))&&(!q||(r[0]+" "+r[1]+" "+r[5].join(" ")).toLowerCase().includes(q)));$("#hl").innerHTML=`<p class="tiny mute">Знайдено: ${L.length}${L.length>120?", показано 120":""}</p>`+L.slice(0,120).map(r=>acc("🌿",esc(r[0]),`${r[5].length?`<b>Показання (ключові слова):</b> ${esc(r[5].join(", "))}<br>`:""}${r[3]?`<b>Форми:</b> ${esc(r[3])}`:""}`)).join("")};
  run();$("#hq").oninput=e=>{HQ=e.target.value;run()};$("#hg").onchange=e=>{HG=e.target.value;run()}}
/* ---------- own schemes ---------- */
let SCH=LS.get("sch",[]);
const SF=[["t","Назва (стан)","напр. Рецидивний герпес"],["d","Препарати","напр. Herpes simplex-Nosode-Injeel, Engystol"],["m","Спосіб, доза","шлях введення, об'єм"],["c","Курс","частота, кількість процедур"],["n","Примітки","протипоказання, спостереження"]];
function mySchemes(B){B.innerHTML=`<button class="btn full" data-act="schNew" style="margin-bottom:12px">＋ Нова схема</button>${SCH.map((x,k)=>acc("📝",esc(x.t),`${SF.slice(1).filter(f=>x[f[0]]).map(f=>`<p style="margin:4px 0;white-space:pre-wrap"><b>${f[1]}:</b> ${esc(x[f[0]])}</p>`).join("")}<div class="row" style="margin-top:8px"><button class="btn sec sm" data-act="schEd" data-k="${k}">✏️ Змінити</button><button class="btn sec sm" data-act="schDel" data-k="${k}">🗑 Видалити</button></div>`)).join("")||'<p class="small mute">Тут зберігаються ваші власні протоколи, лише на цьому пристрої.</p>'}`}
function schForm(k,name){const x=k>=0?{...SCH[k]}:{t:"",d:name||"",m:"",c:"",n:""};openSheet(()=>({t:"📝 Моя схема",h:`<div class="card">${SF.map(f=>`<label class="f">${f[1]}</label><textarea id="sf_${f[0]}" rows="2" placeholder="${f[2]}">${esc(x[f[0]])}</textarea>`).join("")}<button class="btn full" id="sfs" style="margin-top:10px">💾 Зберегти</button></div>`,after(){SF.forEach(f=>$("#sf_"+f[0]).oninput=e=>{x[f[0]]=e.target.value});$("#sfs").onclick=()=>{if(!x.t.trim()){toast("Вкажіть назву");return}if(k>=0)SCH[k]=x;else SCH.unshift(x);LS.set("sch",SCH);HT="my";closeSheet();renderHeel();toast("Збережено")}}}))}
/* ---------- patients and visits ---------- */
let PAT=LS.get("pat",[]);const savePat=()=>LS.set("pat",PAT);
const REACT=["Перший візит","Поліпшення","Загострення, потім поліпшення","Без змін","Погіршення","Нові симптоми","Повернулися старі симптоми"];
const today=()=>{const d=new Date(),z=n=>String(n).padStart(2,"0");return `${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`};
const dm=s=>s?s.split("-").reverse().join("."):"";
const vsort=p=>p.v.slice().sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:b.id-a.id);
const pget=id=>PAT.find(p=>p.id===id);
function openPats(){openSheet(()=>{const T=today(),L=PAT.slice().sort((a,b)=>a.n.localeCompare(b.n,"uk"));return{t:"👤 Пацієнти",h:`<button class="btn full" data-act="pNew">＋ Новий пацієнт</button><p class="tiny mute">Дані лишаються на цьому пристрої. Замість прізвища вписуйте ініціали або номер картки.</p>${L.length?`<div class="card">${L.map(p=>{const l=vsort(p)[0],due=l&&l.nx&&l.nx<=T;return `<div class="pt" data-act="pOpen" data-id="${p.id}"><div class="grow"><div class="nm">${esc(p.n)}</div><div class="ds">${esc([p.y,p.dx].filter(Boolean).join(" · "))}</div><div class="tags"><span class="pill grey">візитів: ${p.v.length}</span>${l&&l.nx?`<span class="pill ${due?"red":""}">контроль ${dm(l.nx)}</span>`:""}</div></div></div>`}).join("")}</div>`:""}`}})}
function patForm(id){const o=id?pget(id):null,x=o?{n:o.n,y:o.y,dx:o.dx,al:o.al}:{n:"",y:"",dx:"",al:""},F=[["n","Позначка (без прізвища)","напр. О. К., картка 27"],["y","Рік народження","1984"],["dx","Діагноз, супутні стани",""],["al","Алергії та постійні ліки",""]];
  openSheet(()=>({t:o?"✏️ Пацієнт":"👤 Новий пацієнт",h:`<div class="card">${F.map(f=>`<label class="f">${f[1]}</label><input id="pf_${f[0]}" value="${esc(x[f[0]])}" placeholder="${f[2]}"${f[0]==="y"?' inputmode="numeric"':""}>`).join("")}<button class="btn full" id="pfs" style="margin-top:12px">💾 Зберегти</button></div>`,after(){F.forEach(f=>$("#pf_"+f[0]).oninput=e=>{x[f[0]]=e.target.value});$("#pfs").onclick=()=>{if(!x.n.trim()){toast("Вкажіть позначку");return}if(o)Object.assign(o,x);else PAT.push({id:Date.now(),...x,v:[]});savePat();toast("Збережено");renderHome();history.back()}}}))}
function sevChart(V){const P=V.filter(v=>v.s!=="").slice().reverse();if(P.length<2)return null;const NS="http://www.w3.org/2000/svg",W=320,H=130,el=(t,a,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e},s=el("svg",{viewBox:`0 0 ${W} ${H}`,width:"100%",role:"img","aria-label":"Виразність скарг за візитами"}),f=document.createDocumentFragment();
  const X=i=>26+i*(W-46)/(P.length-1),Y=v=>12+(10-v)*8.4;[0,5,10].forEach(v=>{f.append(el("line",{x1:22,x2:W-8,y1:Y(v),y2:Y(v),stroke:"#e6dde2"}),el("text",{x:4,y:Y(v)+4,"font-size":11,fill:"#776a74"},v))});
  f.append(el("path",{d:P.map((p,i)=>(i?"L":"M")+X(i).toFixed(1)+" "+Y(+p.s).toFixed(1)).join(""),fill:"none",stroke:"#7a3563","stroke-width":2.5,"stroke-linejoin":"round"}));P.forEach((p,i)=>{f.append(el("circle",{cx:X(i),cy:Y(+p.s),r:4,fill:"#7a3563"}));if(!i||i===P.length-1)f.append(el("text",{x:X(i),y:H-6,"font-size":11,fill:"#776a74","text-anchor":i?"end":"start"},dm(p.d).slice(0,5)))});s.append(f);return s}
function openPat(id){openSheet(()=>{const p=pget(id);if(!p)return{t:"Пацієнт",h:"<p>Запис видалено.</p>"};const V=vsort(p);return{t:`👤 ${esc(p.n)}`,h:`${p.y||p.dx?`<div class="card small">${esc([p.y&&"р. н. "+p.y,p.dx].filter(Boolean).join(" · "))}</div>`:""}${p.al?`<div class="warn"><b>Алергії, ліки:</b> ${esc(p.al)}</div>`:""}
  <button class="btn full" data-act="vNew" data-id="${id}">＋ Додати візит</button><div class="card" id="sev" style="margin-top:12px;display:none"><h2>📈 Виразність скарг, 0–10</h2></div>
  ${V.map(v=>`<div class="card small" style="margin-top:12px"><div class="row"><b class="grow" style="font-size:15px">${dm(v.d)}</b>${v.s!==""?`<span class="pill">${v.s}/10</span>`:""}</div>${v.re?`<div class="tags"><span class="pill ${/Погірш|Нові/.test(v.re)?"red":/оліпш/.test(v.re)?"":"grey"}">${esc(v.re)}</span></div>`:""}${v.co?`<p style="white-space:pre-wrap;margin:8px 0">${esc(v.co)}</p>`:""}${v.r?`<div><b>Засіб:</b> ${esc([v.r,v.p].filter(Boolean).join(" "))}</div>`:""}${v.ds?`<div><b>Приймання:</b> ${esc(v.ds)}</div>`:""}${v.st?`<div><b>Інше лікування:</b> ${esc(v.st)}</div>`:""}${v.nx?`<div><b>Контроль:</b> ${dm(v.nx)}</div>`:""}${v.k?`<button class="btn sec sm" style="margin-top:8px" data-act="vCase" data-id="${id}" data-v="${v.id}">📋 Рубрики візиту (${v.k.r.length})</button>`:""}<div class="row" style="margin-top:8px"><button class="btn sec sm" data-act="vEd" data-id="${id}" data-v="${v.id}">✏️ Змінити</button><button class="btn sec sm" data-act="vDel" data-id="${id}" data-v="${v.id}">🗑 Видалити</button></div></div>`).join("")||'<p class="small mute">Візитів ще немає.</p>'}
  <div class="row wrap" style="margin-top:12px"><button class="btn sec sm" data-act="pEd" data-id="${id}">✏️ Дані пацієнта</button><button class="btn sec sm" data-act="pSh" data-id="${id}">🔗 Поділитися</button><button class="btn sec sm" data-act="pDel" data-id="${id}">🗑 Видалити пацієнта</button></div>`,after(){const c=sevChart(V);if(c){$("#sev").style.display="";$("#sev").append(c)}}}})}
function visForm(id,vid){const p=pget(id),o=vid?p.v.find(v=>v.id===vid):null,x=o?{...o}:{id:Date.now(),d:today(),re:p.v.length?"Поліпшення":"Перший візит",s:"",co:"",r:"",p:"",ds:"",st:"",nx:"",k:null};
  openSheet(()=>({t:o?"✏️ Візит":"＋ Візит",h:`<div class="card"><label class="f">Дата</label><input type="date" id="vf_d" value="${x.d}"><label class="f">Реакція на попереднє призначення</label><select id="vf_re">${REACT.map(r=>`<option ${r===x.re?"selected":""}>${r}</option>`).join("")}</select><label class="f">Виразність скарг: <b id="vsv">${x.s===""?"не вказано":x.s}</b></label><input type="range" id="vf_s" min="0" max="10" step="1" value="${x.s===""?5:x.s}" style="padding:0"><label class="f">Скарги, об'єктивно</label><textarea id="vf_co" rows="3">${esc(x.co)}</textarea>
   <label class="f">Засіб</label><input id="vf_r" list="vl" value="${esc(x.r)}" placeholder="Colchicum autumnale"><datalist id="vl">${REMS.map(r=>`<option value="${esc(r[1])}">`).join("")}${HEEL.flatMap(g=>g[1]).map(r=>`<option value="${esc(r[0])}">`).join("")}${NOSOD.flatMap(g=>g[1]).map(r=>`<option value="${esc(r[0])}">`).join("")}</datalist><label class="f">Потенція або форма</label><input id="vf_p" value="${esc(x.p)}" placeholder="C30, ампули"><label class="f">Спосіб приймання</label><textarea id="vf_ds" rows="2">${esc(x.ds)}</textarea><label class="f">Інше лікування</label><textarea id="vf_st" rows="2" placeholder="стандартна терапія, обстеження">${esc(x.st)}</textarea><label class="f">Дата контролю</label><input type="date" id="vf_nx" value="${x.nx}">
   ${CASE.r.length?`<label class="row small" style="margin-top:12px"><input type="checkbox" id="vf_k" style="width:22px;height:22px;flex:none" ${x.k?"checked":""}> Долучити поточний випадок (рубрик: ${CASE.r.length})</label>`:""}<button class="btn full" id="vfs" style="margin-top:12px">💾 Зберегти візит</button></div>`,
   after(){["d","re","co","r","p","ds","st","nx"].forEach(f=>$("#vf_"+f).oninput=e=>{x[f]=e.target.value});$("#vf_s").oninput=e=>{x.s=+e.target.value;$("#vsv").textContent=x.s};const c=$("#vf_k");if(c)c.onchange=()=>{x.k=c.checked?JSON.parse(JSON.stringify(CASE)):null};
    $("#vfs").onclick=()=>{if(!x.d){toast("Вкажіть дату");return}if(o)Object.assign(o,x);else p.v.push(x);savePat();toast("Збережено");history.back()}}}))}
const patText=p=>`${p.n}${p.dx?"\n"+p.dx:""}\n\n${vsort(p).map(v=>[dm(v.d)+(v.re?" — "+v.re:"")+(v.s!==""?` (${v.s}/10)`:""),v.co,v.r&&"Засіб: "+v.r+" "+v.p,v.ds&&"Приймання: "+v.ds,v.st&&"Інше лікування: "+v.st,v.nx&&"Контроль: "+dm(v.nx)].filter(Boolean).join("\n")).join("\n\n")}`;
/* ---------- quiz ---------- */
let QZ=null;const rnd=n=>Math.floor(Math.random()*n),mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
function newQuiz(){const P=mix(MMU).slice(0,10);QZ={i:0,ok:0,a:null,q:P.map((m,k)=>{const o=mix([m,...mix(MMU.filter(x=>x!==m)).slice(0,3)]);return{m,o,t:k%3===1?`<b>Гірше:</b> ${esc(m[5])}<br><b>Краще:</b> ${esc(m[6])}`:k%3===2?`<b>${esc(m[3])}</b>`:li(mix(m[4].split("; ")).slice(0,3).join("; "))}})}}
function openQuiz(){newQuiz();openSheet(()=>{const z=QZ;if(z.i>=z.q.length)return{t:"🎓 Тест",h:`<div class="card hero"><div class="big">Правильно ${z.ok} з ${z.q.length}</div></div><button class="btn full" data-act="qz">Ще раз</button>`};
  const q=z.q[z.i];return{t:`🎓 ${z.i+1} з ${z.q.length}`,h:`<div class="card">${q.t}</div><b>Який це засіб?</b>${q.o.map((m,k)=>`<button class="qopt ${z.a==null?"":m===q.m?"ok":k===z.a?"no":""}" data-act="qa" data-k="${k}">${esc(m[0])} — ${esc(m[1])}</button>`).join("")}${z.a!=null?`<div class="okb"><b>${esc(q.m[1])}.</b> ${esc(q.m[3])} <span class="rl" data-r="${RI[q.m[0]]}">Картка</span></div><button class="btn full" data-act="qn">Далі</button>`:""}`}})}
/* ---------- home, method, about ---------- */
function globalSearch(q){openSheet(()=>({t:"🔍 Пошук",h:`<input id="gq" value="${esc(q)}" placeholder="Засіб, симптом, стан, препарат Heel"><div id="gr" style="margin-top:10px"></div>`,after(){const I=$("#gq");const run=()=>{const v=I.value.trim(),l=v.toLowerCase();if(l.length<2){$("#gr").innerHTML="";return}let h="";
   const N=NOSO.map((n,k)=>[n,k]).filter(([n])=>n[0].toLowerCase().includes(stem(l)));if(N.length)h+=`<div class="card"><h2>🩺 Стани</h2>${N.map(([n,k])=>`<div class="pt" data-act="noso" data-i="${k}"><div class="nm">${n[1]} ${n[0]}</div></div>`).join("")}</div>`;
   const M=REMS.map((_,i)=>i).filter(i=>(ab(i)+" "+lat(i)+" "+ukn(i)).toLowerCase().includes(l)||(UA[ab(i)]&&UA[ab(i)].key.toLowerCase().includes(stem(l)))).slice(0,15);if(M.length)h+=`<div class="card"><h2>🌿 Засоби</h2>${M.map(i=>remRow(i)).join("")}</div>`;
   const H=[...HEEL.flatMap(g=>g[1]),...NOSOD.flatMap(g=>g[1].map(x=>[x[0],"",x[1]]))].filter(x=>(x[0]+" "+x[2]).toLowerCase().includes(stem(l))).slice(0,8);if(H.length)h+=`<div class="card small"><h2>💊 Heel</h2>${H.map(x=>`<div style="margin:6px 0"><b>${esc(x[0])}</b> — ${esc(x[2])}</div>`).join("")}</div>`;
   if(ready){const R=searchRub(v).slice(0,20);if(R.length)h+=`<div class="card"><h2>📚 Рубрики</h2>${R.map(i=>rubRow(i,!CURN[i])).join("")}</div>`}$("#gr").innerHTML=h||'<p class="small mute">Нічого не знайдено.</p>'};
   I.oninput=()=>{q=I.value;clearTimeout(I._t);I._t=setTimeout(run,200)};run();if(!q)setTimeout(()=>I.focus(),250)}}))}
function renderHome(){const d=new Date(),k=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/864e5)%MMU.length,m=MMU[k];
  $("#v-home").innerHTML=`<div class="card hero" data-r="${RI[m[0]]}" style="cursor:pointer"><div class="tiny mute" style="font-weight:800">ЗАСІБ ДНЯ</div><div class="big" style="margin:4px 0">${esc(REMS[RI[m[0]]][1])}</div><div class="small"><b>${esc(m[1])}.</b> ${esc(m[3])}</div></div>
  <button class="btn sec full" data-act="search" style="text-align:left;font-weight:600;color:var(--mute);margin-bottom:12px">🔍 Засіб, симптом, стан, препарат Heel</button>
  <div class="tiles" style="margin-bottom:12px"><div class="tile" data-act="toRep"><i>📚</i>Підбір за симптомами</div><div class="tile" data-act="kase"><i>📋</i>Мій випадок${CASE.r.length?` (${CASE.r.length})`:""}</div><div class="tile" data-act="pats"><i>👤</i>Пацієнти${PAT.length?` (${PAT.length})`:""}</div><div class="tile" data-act="nosoAll"><i>🩺</i>Стани (${NOSO.length})</div>
  <div class="tile" data-act="cmp"><i>⚖️</i>Порівняння</div><div class="tile" data-act="rx"><i>📝</i>Рецепт</div><div class="tile" data-act="qz"><i>🎓</i>Тест</div>
  <div class="tile" data-act="red"><i>🚑</i>Червоні прапорці</div><div class="tile" data-act="evid"><i>🔬</i>Доказовість</div></div>
  <div class="card"><h2>🧭 Розділи</h2><div class="mod" data-act="go" data-v="mm"><div class="e">🌿</div><div class="grow"><b>Materia Medica</b><div class="tiny mute">${MMU.length} карток українською, Берікке повністю, родини за Фаррінгтоном</div></div></div>
  <div class="mod" data-act="go" data-v="rep"><div class="e">📚</div><div class="grow"><b>Реперторій</b><div class="tiny mute">74 662 рубрики на основі Кента, аналіз випадку</div></div></div>
  <div class="mod" data-act="go" data-v="heel"><div class="e">🧬</div><div class="grow"><b>Антигомотоксична терапія</b><div class="tiny mute">фази Рекевега, препарати Heel, складання схем</div></div></div>
  <div class="mod" data-act="go" data-v="meth"><div class="e">📜</div><div class="grow"><b>Методика й рецептура</b><div class="tiny mute">Кент, Неш, Вітулкас, Герінг, Фаррінгтон</div></div></div></div>
  <div class="note tiny">Довідник гомеопатичної традиції для лікарів. Ефект понад плацебо надійно не доведено; не замінює діагностики та стандартного лікування.</div>`}
function renderMeth(){$("#v-meth").innerHTML=METHOD.map((m,k)=>acc(m[0],m[1],lk(m[2]),!k)).join("")}
const ABOUT=`<div class="card small"><h2>⚗️ Гомеопат</h2><p>Автор: Богдан Венник — лікар медицини невідкладних станів вищої категорії, стаж у системі ЕМД 28 років, розробник медичних мобільних додатків.</p><p>Версія: <span class="appver">${esc(window.APP_VER||"")}</span>. Працює без інтернету, даних не передає.</p><button class="btn sec full" onclick="bkUI()">💾 Резервна копія даних</button></div>
<div class="card small"><h2>📚 Джерела</h2><ul><li>Boericke W. Pocket Manual of Homoeopathic Materia Medica, 1906 — повний текст.</li><li>Repertorium Publicum (V. Polony) — електронний реперторій у традиції Кента, з проєкту OOREP, ліцензія GPL v3.</li><li>Farrington E. A. Clinical Materia Medica, 1887; Kent J. T., лекції; Nash E. B., Leaders, 1898 — методика й диференціація, стислий переказ.</li><li>Ідеї Дж. Вітулкаса — короткий переказ, без цитування лекцій.</li><li>Реквег Г.-Г. «Гомеопатическая антигомотоксикология».</li></ul><p>Українські картки, переклад рубрик і таблиці станів складено для цього додатка; перед клінічним використанням їх має перевірити лікар.</p><p>Додаток містить дані під ліцензією <b>GNU GPL v3</b> і поширюється на тих самих умовах. Код і дані: github.com/bogven2101/ekg-praktykum (папка homeo).</p></div>`;
/* ---------- actions ---------- */
const again=()=>{renderHome();repList();if(STACK.length)renderSheet(true);fab()};
/* two-tap confirmation: works in every WebView and sandbox, unlike confirm() */
let ARM=null;function sure(k,t){if(ARM===k){ARM=null;return true}ARM=k;toast(t+" Натисніть ще раз.");setTimeout(()=>{if(ARM===k)ARM=null},3500);return false}
const ACT={pats(){openPats()},pNew(){patForm()},pOpen(a){openPat(+a.dataset.id)},pEd(a){patForm(+a.dataset.id)},pSh(a){share("Історія пацієнта",patText(pget(+a.dataset.id)))},
 pDel(a){if(!sure("p"+a.dataset.id,"Видалити пацієнта з усіма візитами?"))return;PAT=PAT.filter(p=>p.id!==+a.dataset.id);savePat();renderHome();history.back()},
 vNew(a){visForm(+a.dataset.id)},vEd(a){visForm(+a.dataset.id,+a.dataset.v)},vDel(a){if(!sure("v"+a.dataset.v,"Видалити візит?"))return;const p=pget(+a.dataset.id);p.v=p.v.filter(v=>v.id!==+a.dataset.v);savePat();renderSheet(true)},
 vCase(a){const v=pget(+a.dataset.id).v.find(v=>v.id===+a.dataset.v);if(CASE.r.length&&JSON.stringify(CASE)!==JSON.stringify(v.k)&&!sure("vc"+a.dataset.v,"Поточний випадок буде замінено."))return;CASE=JSON.parse(JSON.stringify(v.k));saveCase();renderHome();openCase()},
 schNew(a){schForm(-1,a.dataset.n)},schEd(a){schForm(+a.dataset.k)},schDel(a){if(!sure("s"+a.dataset.k,"Видалити схему?"))return;SCH.splice(+a.dataset.k,1);LS.set("sch",SCH);renderHeel()},go(a){go(a.dataset.v)},toRep(){closeSheet();go("rep")},search(){globalSearch("")},kase(){openCase()},cmp(){openCmp()},rx(a){openRx(a.dataset.i!=null?+a.dataset.i:null)},qz(){if(STACK.length){newQuiz();renderSheet()}else openQuiz()},
 how(){openSheet(()=>({t:"📚 Як реперторизувати",h:`<div class="card small">${lk(METHOD[3][2])}</div>`}))},red(){openSheet(()=>({t:"🚑 Червоні прапорці",h:RED}))},evid(){openSheet(()=>({t:"🔬 Доказовість",h:EVID}))},about(){openSheet(()=>({t:"ⓘ Про додаток",h:ABOUT}))},
 nosoAll(){openSheet(()=>({t:"🩺 Стани",h:nosoList()}))},noso(a){openNoso(+a.dataset.i)},
 curG(a){const g=CUR[+a.dataset.i];openSheet(()=>({t:`${g[1]} ${g[2]}`,h:`<div class="card">${g[3].map(r=>rubRow(r[0])).join("")}</div>`}))},
 tree(a){openTree(+a.dataset.i)},
 addR(a){const i=+a.dataset.i;if(inCase(i)){CASE.r=CASE.r.flatMap(x=>{const a=[x.i,...(x.u||[])].filter(k=>k!==i);return a.length?[{...x,i:a[0],u:a.slice(1),p:enPath(a[0]),up:a.slice(1).map(enPath)}]:[]});toast("Прибрано")}else{CASE.r.push({i,w:1,e:0,p:enPath(i)});toast(`Додано. Рубрик: ${CASE.r.length}`)}saveCase();const on=inCase(i);
  document.querySelectorAll(`[data-act="addR"][data-i="${i}"]`).forEach(b=>{if(b.classList.contains("wb")){b.classList.toggle("on",on);b.textContent=on?"✓":"＋"}else{b.classList.toggle("sec",on);b.textContent=on?"✓ У випадку — прибрати":"＋ Додати до випадку"}});renderHome()},
 wR(a){const x=CASE.r[+a.dataset.k];x.w=x.w%3+1;saveCase();renderSheet(true)},eR(a){const x=CASE.r[+a.dataset.k];x.e=x.e?0:1;saveCase();renderSheet(true)},uR(a){const k=+a.dataset.k,x=CASE.r[k],y=CASE.r[k-1];y.u=[...(y.u||[]),x.i,...(x.u||[])];y.up=y.u.map(enPath);y.w=Math.max(y.w,x.w);y.e=y.e||x.e;CASE.r.splice(k,1);saveCase();toast("Об'єднано з попередньою");again()},
 sR(a){const k=+a.dataset.k,x=CASE.r[k];CASE.r.splice(k,1,...[x.i,...x.u].map(i=>({i,w:x.w,e:0,p:enPath(i)})));saveCase();again()},dR(a){CASE.r.splice(+a.dataset.k,1);saveCase();again()},more(){LIM+=40;renderSheet(true)},ms(a){METH_=a.dataset.k;LS.set("meth",METH_);renderSheet(true)},
 sv(){SAVED.unshift({...JSON.parse(JSON.stringify(CASE)),d:new Date().toLocaleDateString("uk-UA")});LS.set("saved",SAVED);toast("Збережено");renderSheet(true)},sh(){share("Розбір випадку",caseText())},
 clr(){if(!sure("clr","Очистити випадок?"))return;CASE={n:"",note:"",r:[]};saveCase();again()},
 ld(a){const s=SAVED[+a.dataset.k];CASE={n:s.n,note:s.note,r:JSON.parse(JSON.stringify(s.r))};saveCase();renderSheet();renderHome()},ds(a){if(!sure("ds"+a.dataset.k,"Видалити випадок?"))return;SAVED.splice(+a.dataset.k,1);LS.set("saved",SAVED);renderSheet(true)},
 cmpAdd(a){const x=ab(+a.dataset.i);if(!CMP.includes(x)){CMP.push(x);if(CMP.length>3)CMP.shift()}LS.set("cmp",CMP);openCmp()},cmpDel(a){CMP=CMP.filter(x=>x!==ab(+a.dataset.i));LS.set("cmp",CMP);renderSheet()},cmpTop(){CMP=analyse().L.slice(0,3).map(t=>ab(t.r));LS.set("cmp",CMP);openCmp()},
 rxDel(a){if(!sure("rx"+a.dataset.k,"Видалити рецепт?"))return;RXL.splice(+a.dataset.k,1);LS.set("rxl",RXL);renderSheet(true)},
 qa(a){if(QZ.a!=null)return;QZ.a=+a.dataset.k;const q=QZ.q[QZ.i];if(q.o[QZ.a]===q.m)QZ.ok++;renderSheet(true)},qn(){QZ.i++;QZ.a=null;renderSheet()}};
function go(v){document.querySelectorAll(".view").forEach(s=>s.classList.toggle("on",s.id==="v-"+v));document.querySelectorAll("nav.tabs button").forEach(b=>b.classList.toggle("on",b.dataset.v===v));scrollTo(0,0);if(v==="rep")repList();fab()}
document.querySelectorAll("nav.tabs button").forEach(b=>b.addEventListener("click",()=>go(b.dataset.v)));
$("#bSearch").onclick=()=>globalSearch("");$("#bAbout").onclick=()=>ACT.about();
renderHome();renderMM();renderRep();renderHeel();renderMeth();fab();
/* restore rubric indexes from their stored paths if the dataset changed */
LOAD.then(()=>{if(!ready)return;const bad=[CASE,...SAVED,...PAT.flatMap(p=>p.v.map(v=>v.k).filter(Boolean))].flatMap(c=>c.r).filter(x=>x.p&&enPath(x.i)!==x.p);if(bad.length){const m=new Map();for(let i=0;i<SID.length;i++)m.set(enPath(i),i);bad.forEach(x=>{const k=m.get(x.p);if(k!=null)x.i=k;if(x.up)x.u=x.up.map(z=>m.get(z)).filter(z=>z!=null)})}});
