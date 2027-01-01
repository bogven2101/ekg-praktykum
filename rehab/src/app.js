"use strict";
const $=s=>document.querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LS={get(k,d){try{const v=localStorage.getItem("rh_"+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem("rh_"+k,JSON.stringify(v));return true}catch(e){return false}}};
const ul=a=>a&&a.length?`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"";
const ev=k=>`<span class="ev ${k}">${EVT[k][0]}</span>`;
const thumb=e=>e.f?exFig(e):`<span class="nofig">${esc(EX_G[e.g].split(" ")[0])}</span>`;
const exRow=(e,x)=>`<button class="row" data-ex="${e.id}">${thumb(e)}<span class="g"><b>${esc(e.n)}</b><span class="s">${esc(x||e.dose)}</span></span></button>`;
const PFIG={stroke:"gait_aid",cp:"tummy",tbi:"one_leg",sci:"chair_push",amp:"hip_ext_prone",limb:"knee_ext",nerve:"towel",poly:"bridge",wad:"band_row",ptsd:"gait_int",burn:"clasp_up"};
const TITLES={home:"Довідник реабілітолога",ex:"Лікувальна фізкультура",dev:"Фізіопроцедури",sc:"Шкали й калькулятори",learn:"Навчання",plan:"План реабілітації"};

/* ---------- navigation ---------- */
let cur="home",curProg=null;
/* An open sheet owns one history entry, so the Android Back button closes it first. */
let sheetUp=false;
function go(h){if(location.hash==="#"+h||(!location.hash&&h==="home")){if(sheetUp)history.back();else route()}else if(sheetUp)location.replace("#"+h);else location.hash=h}
function route(){
 const h=(location.hash||"#home").slice(1),m=h.match(/^prog-(\w+)$/);
 closeSheet();
 if(m&&PM[m[1]]){cur="prog";curProg=m[1];renderProg()}
 else{cur=TITLES[h]?h:"home";if(cur==="plan")renderPlan();if(cur==="learn")renderLearn()}
 $$(".view").forEach(v=>v.classList.toggle("on",v.id==="v-"+cur));
 $$("nav button").forEach(b=>b.classList.toggle("on",b.dataset.v===(cur==="prog"?"home":cur)));
 $("#ttl").textContent=cur==="prog"?PM[curProg].n:TITLES[cur];
 $("#back").hidden=cur!=="prog";scrollTo(0,0)}
addEventListener("hashchange",route);
$("#back").onclick=()=>go("home");
$$("nav button").forEach(b=>b.onclick=()=>go(b.dataset.v));
function openSheet(t,html,after){$("#st").textContent=t;$("#sbody").innerHTML=html;if(!sheetUp){sheetUp=true;try{history.pushState({sheet:1},"")}catch(e){}}$("#sheet").classList.add("on");$("#sheet").scrollTop=0;document.body.style.overflow="hidden";if(after)after($("#sbody"));$("#sx").focus({preventScroll:true})}
function closeSheet(){if(tmr){clearInterval(tmr);tmr=null}sheetUp=false;$("#sheet").classList.remove("on");document.body.style.overflow=""}
let tmr=null;
const dismiss=()=>{if(!sheetUp)return;if(history.state&&history.state.sheet)history.back();else closeSheet()};
$("#sx").onclick=dismiss;addEventListener("keydown",e=>{if(e.key==="Escape")dismiss()});
addEventListener("popstate",e=>{if(sheetUp&&!(e.state&&e.state.sheet))closeSheet()});
document.addEventListener("click",e=>{const b=e.target.closest("[data-ex],[data-dev],[data-sc],[data-prog],[data-pt]");if(!b)return;const d=b.dataset;
 if(d.ex)openEx(d.ex);else if(d.dev)openDev(d.dev);else if(d.sc)openScale(d.sc);else if(d.prog)go("prog-"+d.prog);else if(d.pt)openPt(d.pt)});

/* ---------- home ---------- */
function heroFig(){
 const g=[[{h:[62,97],t:180,A:[6,2],B:[6,2],L:[0,0],M:[0,0]},"лежить","M6 106H124"],[{h:[168,76],t:-90,A:[80,30],B:[80,30],L:[0,90],M:[0,90]},"сидить","M150 82H190M150 82V106M186 82V106M150 82V36"],
 [{h:[245,54],t:-80,A:[40,20],B:[40,20],L:[80,92],M:[100,104]},"стоїть","M284 46V104M276 46H290M270 104H298"],[{h:[325,54],t:-88,A:[60,50],B:[110,90],L:[66,80],M:[112,122,20]},"з ціпком","M346 48V104M341 48H348"],[{h:[405,54],t:-86,A:[40,0],B:[135,75],L:[58,76],M:[116,134,26]},"іде сам",""]];
 return`<svg viewBox="0 -14 450 142" role="img" aria-label="Шлях відновлення: лежить, сидить, стоїть, ходить з ціпком, іде сам"><path class="pr" d="M0 108H450"/>${g.map(([p,t,o],i)=>{const k=fkPose(p),pl=a=>a.map(q=>q.map(v=>v.toFixed(1)).join()).join(" ");
 return`<path class="pr" d="${o||"M0 0"}"/><g class="mn ${i===4?"last":""}"><polyline class="far" points="${pl(k.M)}"/><polyline class="far" points="${pl(k.B)}"/><polyline class="tr" points="${pl([k.H,k.S])}"/><polyline points="${pl(k.L)}"/><polyline points="${pl(k.A)}"/><circle cx="${k.hd[0].toFixed(1)}" cy="${k.hd[1].toFixed(1)}" r="8"/></g><text x="${[62,170,256,330,408][i]}" y="123">${t}</text>`}).join("")}</svg>`}
$("#v-home").innerHTML=`<div class="hero"><h1>Програми реабілітації</h1><p>Фази, команда, апарати, вправи вдома й пам'ятка на друк.</p>${heroFig()}</div>
<div style="margin-top:8px">${PROG.map(p=>`<button class="row" data-prog="${p.id}">${exFig(EXM[PFIG[p.id]])}<span class="g"><b>${esc(p.n)}</b><span class="s">${esc(p.tag)}</span></span></button>`).join("")}</div>
<p class="sm mut" style="margin-top:16px">Довідник для медичних працівників і студентів. План для конкретної людини складає лікар фізичної та реабілітаційної медицини разом із командою.</p>`;

/* ---------- program ---------- */
const PST={};
function renderProg(){
 const p=PM[curProg],s=PST[p.id]||(PST[p.id]={tab:"ph",ph:0}),T={ph:"Етапи",team:"Команда",dev:"Апарати",home:"Вдома",acu:"Рефлексотерапія",src:"Шкали й джерела"};
 const body={
 ph(){const h=p.ph[s.ph];return`<div class="seg">${p.ph.map((x,i)=>`<button data-ph="${i}" class="${i===s.ph?"on":""}">${esc(x.n)}</button>`).join("")}</div>
  <p class="mut sm">${esc(h.t)}</p><h2 style="margin-top:0">${esc(h.goal)}</h2>${ul(h.do)}<h3>Вправи етапу</h3>${h.ex.map(i=>exRow(EXM[i])).join("")}<div class="box ok"><b>Перехід далі:</b> ${esc(h.go)}</div>
  <h3>Приклади цілей</h3>${ul(p.goals)}`},
 team(){return`<dl>${Object.entries(p.team).map(([k,t])=>`<dt>${esc(ROLES[k][0])}</dt><dd>${esc(t)}</dd>`).join("")}</dl><div class="box sm">Спільна нарада щотижня: одна ціль пацієнта — один відповідальний — один строк.</div>`},
 dev(){return p.dev.map(([i,e,t])=>`<button class="row" data-dev="${i}"><span class="g"><b>${esc(DM[i].n)}</b><span class="s">${esc(t||DM[i].for)}</span></span>${ev(e)}</button>`).join("")+`<div class="box sm">Процедура готує до руху або підсилює його. Заняття з активними вправами не замінює жодна.</div>`},
 home(){return`<h3>Що можна вдома</h3>${ul(p.home)}<h3>Чого не робити</h3><div class="box no">${ul(p.no)}</div><h3>Домашні апарати</h3>${p.dev.filter(d=>DM[d[0]].home&&d[1]!=="X").map(d=>`<button class="row" data-dev="${d[0]}"><span class="g"><b>${esc(DM[d[0]].n)}</b><span class="s">${esc(DM[d[0]].h)}</span></span></button>`).join("")||"<p>Окремих апаратів не потрібно.</p>"}`},
 acu(){const a=p.acu;return`<p>${ev(a.ev)}</p><p>${esc(a.t)}</p><h3>Точки</h3><div class="chips wrap">${a.p.map(c=>`<button class="chip" data-pt="${c}">${c}</button>`).join("")}</div><h3>Методика</h3><p>${esc(a.tip)}</p><div class="box y"><b>Обережно.</b> ${esc(a.w)}</div><p class="sm mut">Точки й рецепти взято з вашого «Довідника рефлексотерапевта». Лише як доповнення до активної реабілітації.</p>`},
 src(){return`<h3>Шкали для цієї програми</h3>${p.sc.map(scRow).join("")}<h3>Джерела</h3>${ul(p.src)}`}};
 $("#v-prog").innerHTML=`<p style="margin-top:16px">${esc(p.ov)}</p><details class="red" ${s.red===false?"":"open"}><summary>Коли зупинитися й кликати лікаря</summary>${ul(p.red)}</details>
 <div class="btns"><button class="btn" id="pMemo">Пам'ятка пацієнту</button><button class="btn sec" id="pPlan">Скласти план</button></div>
 <div class="chips">${Object.entries(T).map(([k,t])=>`<button class="chip ${k===s.tab?"on":""}" data-tab="${k}">${t}</button>`).join("")}</div><div id="pbody">${body[s.tab]()}</div>`;
 const V=$("#v-prog");V.querySelector("details").ontoggle=e=>s.red=e.target.open;
 const re=()=>{const y=scrollY,x=V.querySelector(".chips").scrollLeft;renderProg();scrollTo(0,y);$("#v-prog .chips").scrollLeft=x};
 $$("[data-tab]",V).forEach(b=>b.onclick=()=>{s.tab=b.dataset.tab;re()});$$("[data-ph]",V).forEach(b=>b.onclick=()=>{s.ph=+b.dataset.ph;re()});
 $("#pMemo").onclick=()=>preview("patient",defPlan(p.id,s.ph));$("#pPlan").onclick=()=>{PL=defPlan(p.id,s.ph);savePL();go("plan")}}
function openPt(c){const a=POINTS[c];openSheet(c+(a?" · "+a[0]:""),a?`<dl><dt>Де</dt><dd>${esc(a[1])}</dd><dt>Техніка</dt><dd>${esc(a[2])}</dd><dt>Показання за посібником</dt><dd>${esc(a[3])}</dd></dl>${a[4]?`<div class="box no">${esc(a[4])}</div>`:""}<p class="sm mut">Показання традиційні, за посібником Мачерет — Самосюка.</p>`:"<p>Опис точки — у «Довіднику рефлексотерапевта».</p>")}

/* ---------- exercises ---------- */
let exG="",exQ="";
function renderEx(){const q=exQ.toLowerCase();$("#exl").innerHTML=EX.filter(e=>(!exG||e.g===exG)&&(!q||(e.n+e.how).toLowerCase().includes(q))).map(e=>exRow(e)).join("")||"<p>Такої вправи немає. Спробуйте інше слово.</p>";$$("#exg .chip").forEach(b=>b.classList.toggle("on",b.dataset.g===exG))}
$("#v-ex").innerHTML=`<input class="inp" id="exq" type="search" placeholder="Знайти вправу" aria-label="Знайти вправу" style="margin-top:16px"><div class="chips" id="exg" style="margin-top:8px"><button class="chip" data-g="">Усі ${EX.length}</button>${Object.entries(EX_G).map(([k,t])=>`<button class="chip" data-g="${k}">${t}</button>`).join("")}</div><div id="exl"></div>`;
$("#exq").oninput=e=>{exQ=e.target.value;renderEx()};$$("#exg .chip").forEach(b=>b.onclick=()=>{exG=b.dataset.g;renderEx()});renderEx();
function openEx(id){const e=EXM[id],u=PROG.filter(p=>p.ph.some(h=>h.ex.includes(id)));
 openSheet(e.n,`${e.f?`<div class="bigfig">${exFig(e)}</div>`:""}<p>${esc(e.how)}</p><div class="box"><b>Скільки:</b> ${esc(e.dose)}</div><div class="box y"><b>Обережно:</b> ${esc(e.c)}</div><h3>Програми</h3><div class="chips wrap">${u.map(p=>`<button class="chip" data-prog="${p.id}">${esc(p.n)}</button>`).join("")}</div>`)}

/* ---------- devices ---------- */
let dvC=LS.get("cond",[]),dvH=false;
const dvLevel=(d,c)=>{let l=0,w=[];c.forEach(k=>{const v=d.x[k]||0;if(v>l){l=v;w=[]}if(v&&v===l)w.push(COND[k].toLowerCase())});return[l,w]};
function renderDev(){
 $$("#dvc .chip").forEach(b=>b.classList.toggle("on",dvC.includes(b.dataset.c)));$("#dvh").classList.toggle("on",dvH);
 const L=DEV.filter(d=>!dvH||d.home),lev=d=>dvLevel(d,dvC),row=d=>{const[l,w]=lev(d);return`<button class="row" data-dev="${d.id}"><span class="g"><b>${esc(d.n)}</b><span class="s">${l?esc(w.join(", ")):esc(d.for)}</span></span>${dvC.length?`<span class="ev ${["A","B","X"][l]}">${["можна","обережно","не можна"][l]}</span>`:ev(d.ev)}</button>`};
 $("#dvl").innerHTML=dvC.length?[0,1,2].map(n=>{const a=L.filter(d=>lev(d)[0]===n);return a.length?`<h2>${["Протипоказань за цим станом немає","Обережно, рішення лікаря","Протипоказано"][n]}</h2>${a.map(row).join("")}`:""}).join("")
  :Object.entries(DEV_G).map(([g,t])=>{const a=L.filter(d=>d.g===g);return a.length?`<h2>${t}</h2>${a.map(row).join("")}`:""}).join("")}
$("#v-dev").innerHTML=`<h2>Що є в пацієнта?</h2><p class="mut sm">Позначте стани, і список покаже, які процедури не можна.</p><div class="chips wrap" id="dvc">${Object.entries(COND).map(([k,t])=>`<button class="chip bad" data-c="${k}">${t}</button>`).join("")}</div><div class="btns"><button class="chip" id="dvh">Тільки для дому</button><button class="chip" id="dvx">Скинути</button></div><div id="dvl"></div><p class="sm mut" style="margin-top:14px">Перелік не вичерпний. Остаточно — інструкція апарата й рішення лікаря.</p>`;
$$("#dvc .chip").forEach(b=>b.onclick=()=>{const c=b.dataset.c;dvC=dvC.includes(c)?dvC.filter(x=>x!==c):dvC.concat(c);LS.set("cond",dvC);renderDev()});
$("#dvh").onclick=()=>{dvH=!dvH;renderDev()};$("#dvx").onclick=()=>{dvC=[];dvH=false;LS.set("cond",dvC);renderDev()};renderDev();
function openDev(id){const d=DM[id],xs=n=>Object.keys(d.x).filter(k=>d.x[k]===n).map(k=>COND[k]),u=PROG.filter(p=>p.dev.some(q=>q[0]===id));
 openSheet(d.n,`<p>${ev(d.ev)} <span class="mut sm">${esc(EVT[d.ev][1])}</span></p><p><b>Для чого:</b> ${esc(d.for)}</p><h3>Параметри</h3>${ul(d.p)}<p class="sm mut">Орієнтовні значення. Звіряйте з інструкцією апарата.</p>${d.h?`<div class="box ok"><b>Удома:</b> ${esc(d.h)}</div>`:`<div class="box"><b>Удома:</b> ні, лише в закладі.</div>`}
 <h3>Не можна</h3><div class="box no">${ul(xs(2).concat(d.no))}</div>${xs(1).length?`<h3>Обережно</h3><div class="box y">${ul(xs(1))}</div>`:""}<h3>Програми</h3><div class="chips wrap">${u.map(p=>`<button class="chip" data-prog="${p.id}">${esc(p.n)} · ${EVT[p.dev.find(q=>q[0]===id)[1]][0]}</button>`).join("")}</div>`)}

/* ---------- scales ---------- */
const SW={barthel:"Самообслуговування, 0–100",tug:"Секундомір, ризик падіння",walk:"Секундомір, м/с",hrr:"Формула Карвонена",gas:"Ціль від −2 до +2, T-бал",pcptsd:"5 запитань"};
function scRow(k){const n=SINT[k]||SREF[k].n,w=SW[k]||SREF[k].w;return`<button class="row" data-sc="${k}"><span class="g"><b>${esc(n)}</b><span class="s">${esc(w)}</span></span></button>`}
$("#v-sc").innerHTML=`<h2>Порахувати</h2>${Object.keys(SINT).map(scRow).join("")}<h2>Підглянути</h2>${Object.keys(SREF).map(scRow).join("")}`;
function bartV(s){return s<=20?"Повна залежність":s<=60?"Виражена залежність":s<=90?"Помірна залежність":s<100?"Легка залежність":"Незалежність у базовому самообслуговуванні"}
function gasT(a){/* a: [[weight,score]] Kiresuk–Sherman, rho 0.3 */let s=0,w2=0,w=0;a.forEach(([q,x])=>{s+=q*x;w2+=q*q;w+=q});return 50+10*s/Math.sqrt(.7*w2+.3*w*w)}
function hrr(age,rest,a,b){const mx=220-age;return[mx,Math.round(rest+(mx-rest)*a/100),Math.round(rest+(mx-rest)*b/100)]}
function stopwatch(B,cb){let t0=0;const o=B.querySelector(".big"),b=B.querySelector("#sw");b.onclick=()=>{if(tmr){clearInterval(tmr);tmr=null;const s=(Date.now()-t0)/1000;o.textContent=s.toFixed(1).replace(".",",")+" с";b.textContent="Почати знову";cb(s)}else{t0=Date.now();b.textContent="Стоп";tmr=setInterval(()=>o.textContent=((Date.now()-t0)/1000).toFixed(1).replace(".",",")+" с",100)}}}
function openScale(k){
 if(SREF[k]){const r=SREF[k];return openSheet(r.n,`<p class="mut">${esc(r.w)}</p><table>${r.r.map(x=>`<tr><td>${esc(x[0])}</td><td>${esc(x[1])}</td></tr>`).join("")}</table>${r.t?`<div class="box">${esc(r.t)}</div>`:""}`)}
 if(k==="barthel"){const a=BARTHEL.map(()=>null);return openSheet(SINT[k],`<p class="mut sm">Оцінюйте, що людина робить насправді, а не що могла б.</p>${BARTHEL.map((q,i)=>`<h3>${q[0]}</h3><div class="chips wrap">${q[1].map(([t,v])=>`<button class="chip" data-i="${i}" data-p="${v}">${t} · ${v}</button>`).join("")}</div>`).join("")}<div class="box" id="br" aria-live="polite">Позначте всі 10 пунктів.</div><p class="sm mut">Mahoney F., Barthel D., 1965. Значуща зміна після інсульту — близько 9 балів зі 100 (1,85 у 20-бальній версії).</p>`,B=>$$("[data-i]",B).forEach(b=>b.onclick=()=>{a[b.dataset.i]=+b.dataset.p;$$(`[data-i="${b.dataset.i}"]`,B).forEach(x=>x.classList.toggle("on",x===b));const n=a.filter(x=>x!=null).length,s=a.reduce((m,x)=>m+(x||0),0);$("#br").innerHTML=n<10?`Позначено ${n} з 10, поки ${s} балів.`:`<div class="big">${s}</div><b>${bartV(s)}</b>`}))}
 if(k==="tug")return openSheet(SINT[k],`<p>Сидячи на стільці з підлокітниками, людина за командою встає, іде 3 м звичним кроком, повертається й сідає. Звичний ціпок дозволено.</p><div class="box"><div class="big">0,0 с</div><p id="tr" aria-live="polite">Натисніть «Почати» на команді «йдіть».</p></div><button class="btn" id="sw">Почати</button>`,B=>stopwatch(B,s=>$("#tr").textContent=s<=10?"Рухливість збережена.":s<12?"Невелике сповільнення.":s<=20?"12 с і довше — підвищений ризик падіння, потрібна програма рівноваги.":s<=30?"Потрібна допомога поза домом, високий ризик падіння.":"Залежність у пересуванні."));
 if(k==="walk")return openSheet(SINT[k],`<p>Розмітьте 14 м: 2 м розгін, 10 м вимір, 2 м гальмування. Засікайте лише середні 10 м.</p><div class="box"><div class="big">0,0 с</div><p id="tr" aria-live="polite">Запускайте, коли нога перетнула першу позначку.</p></div><button class="btn" id="sw">Почати</button>`,B=>stopwatch(B,s=>{const v=10/s;$("#tr").innerHTML=`<b>${v.toFixed(2).replace(".",",")} м/с.</b> `+(v<.4?"Ходьба переважно вдома.":v<=.8?"Обмежено поза домом.":"Вільно поза домом.")+" Значуща зміна — 0,1 м/с."}));
 if(k==="hrr")return openSheet(SINT[k],`<label class="f" for="ha">Вік, років</label><input class="inp" id="ha" type="number" inputmode="numeric" value="60"><label class="f" for="hr">Пульс у спокої</label><input class="inp" id="hr" type="number" inputmode="numeric" value="72"><label class="f" for="hz">Інтенсивність</label><select id="hz"><option value="40,60">40–60 % — початок, після перерви</option><option value="60,85" selected>60–85 % — відновлення ходьби після інсульту</option></select><div class="box" id="ho" aria-live="polite"></div><div class="box y">Бета-блокатор, фібриляція передсердь або кардіостимулятор — орієнтуйтеся на шкалу Борга 12–14, а не на пульс. Перед інтенсивним тренуванням після інсульту чи інфаркту потрібен огляд кардіолога.</div>`,B=>{const f=()=>{const a=+$("#ha").value,r=+$("#hr").value,[x,y]=$("#hz").value.split(",").map(Number);if(!(a>=10&&a<=110&&r>=35&&r<=130)){$("#ho").textContent="Вкажіть вік 10–110 і пульс 35–130.";return}const[m,l,u]=hrr(a,r,x,y);$("#ho").innerHTML=`<div class="big">${l}–${u}</div>ударів за хвилину. Розрахунковий максимум ${m}.`};$$("input,select",B).forEach(i=>i.oninput=f);f()});
 if(k==="gas"){const a=[[1,0]];return openSheet(SINT[k],`<p>0 — очікуваний результат, +1 і +2 — кращий, −1 і −2 — гірший. Вага 1–3 показує важливість для пацієнта.</p><div id="gl"></div><button class="btn sec" id="ga">Додати ціль</button><div class="box" id="go" aria-live="polite"></div>`,()=>{const f=()=>{$("#gl").innerHTML=a.map((g,i)=>`<h3>Ціль ${i+1}</h3><div class="chips wrap">${[-2,-1,0,1,2].map(v=>`<button class="chip ${g[1]===v?"on":""}" data-g="${i}" data-s="${v}">${v>0?"+":v<0?"−":""}${Math.abs(v)}</button>`).join("")}<button class="chip" data-w="${i}">вага ${g[0]}</button></div>`).join("");const t=gasT(a);$("#go").innerHTML=`<div class="big">${t.toFixed(1).replace(".",",")}</div>T-бал. 50 — цілей досягнуто саме так, як планували.`;$$("[data-s]",$("#gl")).forEach(b=>b.onclick=()=>{a[b.dataset.g][1]=+b.dataset.s;f()});$$("[data-w]",$("#gl")).forEach(b=>b.onclick=()=>{const g=a[b.dataset.w];g[0]=g[0]%3+1;f()});$("#ga").hidden=a.length>4};$("#ga").onclick=()=>{a.push([1,0]);f()};f()})}
 if(k==="pcptsd"){const a=PCP.map(()=>null);return openSheet(SINT[k],`<p>Спершу з'ясуйте, чи була травматична подія. Далі — за <b>останній місяць</b>:</p>${PCP.map((q,i)=>`<p style="margin:14px 0 6px">${q}</p><div class="chips" style="padding-bottom:0"><button class="chip" data-i="${i}" data-p="1">Так</button><button class="chip" data-i="${i}" data-p="0">Ні</button></div>`).join("")}<div class="box" id="pr" aria-live="polite">Дайте відповідь на 5 запитань.</div><p class="sm mut">Робочий переклад PC-PTSD-5 (VA, США), не офіційна валідована версія. Скринінг не встановлює діагнозу.</p>`,B=>$$("[data-i]",B).forEach(b=>b.onclick=()=>{a[b.dataset.i]=+b.dataset.p;$$(`[data-i="${b.dataset.i}"]`,B).forEach(x=>x.classList.toggle("on",x===b));if(a.includes(null))return;const s=a.reduce((x,y)=>x+y,0);$("#pr").innerHTML=`<div class="big">${s} з 5</div>`+(s>=4?"Скринінг позитивний: потрібна оцінка психіатра або психотерапевта.":s===3?"Пограничний результат: повторна розмова й оцінка фахівця, особливо в жінок і при порушенні функції.":"Скринінг негативний. Якщо скарги є — повторіть через місяць.")+`<p style="margin-top:8px">Окремо прямо запитайте про думки про самогубство.</p>`}))}}

/* ---------- learning ---------- */
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function renderLearn(){const st=LS.get("quiz",{}),cs=LS.get("case",{});
 $("#v-learn").innerHTML=`<h2>Клінічні кейси</h2>${CASES.map((c,i)=>`<button class="row" data-case="${i}">${exFig(EXM[PFIG[c.p]])}<span class="g"><b>${esc(c.n)}</b><span class="s">${esc(PM[c.p].n)}</span></span>${cs[i]!=null?`<span class="ev ${cs[i]===c.s.length?"A":"B"}">${cs[i]} з ${c.s.length}</span>`:""}</button>`).join("")}
 <h2>Тести</h2><button class="btn" data-quiz="">10 випадкових запитань</button><div style="margin-top:8px">${Object.entries(QZ_T).map(([k,t])=>`<button class="row" data-quiz="${k}"><span class="g"><b>${t}</b><span class="s">${QZ.filter(q=>q[0]===k).length} запитань</span></span>${st[k]!=null?`<span class="ev ${st[k]>=80?"A":"B"}">${st[k]} %</span>`:""}</button>`).join("")}</div>`;
 $$("[data-case]").forEach(b=>b.onclick=()=>{const c=CASES[b.dataset.case];runQ(c.n,c.s.map(s=>["",...s]),`<div class="box">${esc(c.i)}</div>`,r=>{const o=LS.get("case",{}),i=b.dataset.case;o[i]=Math.max(r,o[i]||0);LS.set("case",o)},c.p)});
 $$("[data-quiz]").forEach(b=>b.onclick=()=>{const k=b.dataset.quiz,q=shuf(k?QZ.filter(x=>x[0]===k):QZ).slice(0,k?99:10);runQ(k?QZ_T[k]:"Змішаний тест",q,"",r=>{if(!k)return;const o=LS.get("quiz",{}),v=Math.round(r/q.length*100);o[k]=Math.max(v,o[k]||0);LS.set("quiz",o)})})}
function runQ(title,qs,intro,done,prog){let i=0,ok=0;const bad=[];
 const step=()=>{if(i===qs.length){done(ok);renderLearn();openSheet(title,`<div class="big">${ok} з ${qs.length}</div><p>${ok===qs.length?"Усе правильно.":"Перегляньте місця, де помилилися:"}</p>${bad.map(q=>`<div class="box"><b>${esc(q[1])}</b><p>${esc(q[2][0])}</p></div>`).join("")}<div class="btns"><button class="btn" id="qr">Ще раз</button>${prog?`<button class="btn sec" data-prog="${prog}">Відкрити програму</button>`:""}</div>`);$("#qr").onclick=()=>{i=ok=0;bad.length=0;step()};return}
  const q=qs[i];openSheet(title,`${intro}<p class="mut sm">${i+1} з ${qs.length}</p><h2 style="margin-top:0">${esc(q[1])}</h2>${shuf(q[2].map((t,n)=>[t,n])).map(([t,n])=>`<button class="opt" data-n="${n}">${esc(t)}</button>`).join("")}<div id="qx" aria-live="polite"></div>`,B=>$$(".opt",B).forEach(b=>b.onclick=()=>{const g=b.dataset.n==="0";if(g)ok++;else{bad.push(q);b.classList.add("no")}$$(".opt",B).forEach(x=>{x.disabled=true;if(x.dataset.n==="0")x.classList.add("ok")});
   $("#qx").innerHTML=`<div class="box"><b>${g?"Правильно.":"Ні."}</b> ${esc(q[3])}</div><button class="btn" id="qn">${i+1===qs.length?"Підсумок":"Далі"}</button>`;$("#qn").onclick=()=>{i++;step()};$("#qn").scrollIntoView({block:"nearest"})}))};step()}

/* ---------- plan ---------- */
function defPlan(id,ph){const p=PM[id];return{id:Date.now(),name:"",prog:id,ph:ph||0,goal:p.goals[Math.min(ph||0,p.goals.length-1)],team:Object.keys(p.team).slice(0,20),ex:p.ph[ph||0].ex.slice(),dev:p.dev.filter(d=>d[1]==="A"&&!(d[0]==="ipc"&&ph)).map(d=>d[0]),cond:[],note:"",next:""}}
let PL=LS.get("draft",null);if(!PL||!PM[PL.prog])PL=defPlan("stroke",1);
const savePL=()=>LS.set("draft",PL);
function renderPlan(){const p=PM[PL.prog],ck=(g,v,t,s)=>`<label class="ck"><input type="checkbox" data-k="${g}" value="${v}" ${PL[g].includes(v)?"checked":""}><span>${esc(t)}${s||""}</span></label>`,sv=LS.get("plans",[]);
 const allEx=[...new Set(p.ph[PL.ph].ex.concat(PL.ex,p.ph.flatMap(h=>h.ex)))];
 $("#v-plan").innerHTML=`<label class="f" for="plN" style="margin-top:16px">Пацієнт (ініціали або номер картки)</label><input class="inp" id="plN" maxlength="60" value="${esc(PL.name)}" autocomplete="off">
 <label class="f" for="plP">Програма</label><select id="plP">${PROG.map(x=>`<option value="${x.id}" ${x.id===PL.prog?"selected":""}>${esc(x.n)}</option>`).join("")}</select>
 <label class="f" for="plH">Етап</label><select id="plH">${p.ph.map((h,i)=>`<option value="${i}" ${i===PL.ph?"selected":""}>${esc(h.n)} · ${esc(h.t)}</option>`).join("")}</select>
 <label class="f" for="plG">Ціль: дія, скільки, до якого строку</label><textarea id="plG">${esc(PL.goal)}</textarea>
 <h2>Супутні стани</h2><div class="chips wrap" id="plC">${Object.entries(COND).map(([k,t])=>`<button class="chip bad ${PL.cond.includes(k)?"on":""}" data-c="${k}">${t}</button>`).join("")}</div>
 <h2>Апарати</h2>${p.dev.map(([d,e])=>{const[l,w]=dvLevel(DM[d],PL.cond),x=e==="X"||l===2;return`<label class="ck"><input type="checkbox" data-k="dev" value="${d}" ${PL.dev.includes(d)&&!x?"checked":""} ${x?"disabled":""}><span class="g" style="flex:1">${esc(DM[d].n)}${l?`<br><span class="sm mut">${l===2?"Не можна":"Обережно"}: ${esc(w.join(", "))}</span>`:""}</span>${ev(e)}</label>`}).join("")}
 <h2>Вправи</h2>${allEx.map(i=>ck("ex",i,EXM[i].n,p.ph[PL.ph].ex.includes(i)?"":` <span class="mut sm">інший етап</span>`)).join("")}
 <h2>Команда</h2>${Object.keys(p.team).map(r=>ck("team",r,ROLES[r][0])).join("")}
 <label class="f" for="plT">Примітки: обмеження навантаження, ліки, дозвіл хірурга</label><textarea id="plT">${esc(PL.note)}</textarea>
 <label class="f" for="plD">Наступний огляд</label><input class="inp" id="plD" type="date" value="${esc(PL.next)}">
 <div class="btns"><button class="btn" id="plA">Бланк пацієнта</button><button class="btn" id="plB">План команди</button></div><div class="btns"><button class="btn sec" id="plS">Зберегти</button><button class="btn sec" id="plX">Новий план</button></div><p id="plM" class="sm" role="status"></p>
 ${sv.length?`<h2>Збережені плани</h2>${sv.map(s=>`<div class="row"><button class="g" data-open="${s.id}" style="border:0;background:none;text-align:left;padding:0;min-height:44px"><b>${esc(s.name||"Без імені")}</b><span class="s">${esc(PM[s.prog].n)} · ${new Date(s.at||s.id).toLocaleDateString("uk-UA")}</span></button><button class="btn sec sm" data-del="${s.id}">Видалити</button></div>`).join("")}`:""}<p class="sm mut" style="margin-top:14px">Плани зберігаються лише на цьому пристрої.</p>`;
 const V=$("#v-plan"),keep=f=>{f();savePL();const y=scrollY;renderPlan();scrollTo(0,y)};
 [["plN","name"],["plG","goal"],["plT","note"],["plD","next"]].forEach(([i,k])=>$("#"+i).oninput=e=>{PL[k]=e.target.value;savePL()});
 $("#plP").onchange=e=>keep(()=>{const n=defPlan(e.target.value,0);PL=Object.assign(n,{id:PL.id,name:PL.name,cond:PL.cond,note:PL.note,next:PL.next})});
 $("#plH").onchange=e=>keep(()=>{PL.ph=+e.target.value;PL.ex=p.ph[PL.ph].ex.slice()});
 $$("#plC .chip").forEach(b=>b.onclick=()=>keep(()=>{const c=b.dataset.c;PL.cond=PL.cond.includes(c)?PL.cond.filter(x=>x!==c):PL.cond.concat(c)}));
 $$("[data-k]",V).forEach(b=>b.onchange=()=>{const k=b.dataset.k;PL[k]=b.checked?PL[k].concat(b.value):PL[k].filter(x=>x!==b.value);savePL()});
 $("#plA").onclick=()=>preview("patient",PL);$("#plB").onclick=()=>preview("team",PL);
 $("#plS").onclick=()=>{const a=LS.get("plans",[]).filter(s=>s.id!==PL.id);a.unshift(Object.assign({},PL,{at:Date.now()}));const o=LS.set("plans",a);savePL();renderPlan();$("#plM").textContent=o?"План збережено.":"Не вдалося зберегти: сховище цього браузера недоступне."};
 $("#plX").onclick=()=>{PL=defPlan(PL.prog,0);savePL();renderPlan();scrollTo(0,0)};
 $$("[data-open]",V).forEach(b=>b.onclick=()=>{const s=LS.get("plans",[]).find(x=>x.id==b.dataset.open);if(s){PL=s;savePL();renderPlan();scrollTo(0,0)}});
 $$("[data-del]",V).forEach(b=>b.onclick=()=>{if(b.dataset.sure){LS.set("plans",LS.get("plans",[]).filter(x=>x.id!=b.dataset.del));const y=scrollY;renderPlan();scrollTo(0,y)}else{b.dataset.sure=1;b.textContent="Точно видалити?"}})}

/* ---------- print ---------- */
const PCSS=`.a4{font:11pt/1.4 Arial,"Helvetica Neue",Roboto,sans-serif;color:#111;background:#fff}.a4 h1{font-size:19pt;line-height:1.15;margin:0 0 2mm;color:#0e5a63}.a4 h2{font-size:13pt;margin:5mm 0 2mm;color:#0e5a63;border-bottom:.4mm solid #0e5a63;padding-bottom:1mm;break-after:avoid}.a4 p{margin:0 0 2mm}.a4 ul{margin:0 0 2mm;padding-left:5mm}.a4 li{margin:1mm 0}.a4 .meta{display:flex;gap:1mm 6mm;flex-wrap:wrap;border:.3mm solid #999;padding:2mm 3mm;margin:2mm 0 3mm}.a4 .e{display:flex;gap:4mm;align-items:center;break-inside:avoid;border-bottom:.2mm solid #bbb;padding:2mm 0}.a4 .e svg{width:36mm;flex:none}.a4 .e .nf{width:36mm;flex:none;text-align:center;color:#555;font-size:10pt}.a4 .e div{flex:1;min-width:0}.a4 .st{border:.6mm solid #c8401f;padding:2mm 3mm;margin:3mm 0;break-inside:avoid}.a4 .st b{color:#c8401f}.a4 table{width:100%;border-collapse:collapse;font-size:10pt}.a4 tr,.a4 .lg{break-inside:avoid}.a4 td,.a4 th{border:.2mm solid #888;padding:1.2mm 1.5mm;vertical-align:top;text-align:left}.a4 .lg td{height:7mm}.a4 .sg{display:flex;justify-content:space-between;gap:8mm;margin-top:7mm}.a4 .ft{font-size:9pt;color:#555;margin-top:4mm}.a4 .mn{stroke:#0e5a63}.a4 .mn circle{fill:#0e5a63;stroke:none}.a4 .mn .far{stroke:#86b6ba}.a4 .gh{stroke:#ccd6d8}.a4 .gh circle{fill:#ccd6d8;stroke:none}.a4 polyline{fill:none;stroke-width:6;stroke-linecap:round;stroke-linejoin:round}.a4 .tr{stroke-width:9}.a4 .pr{stroke:#777;fill:none;stroke-width:2}.a4 .pr.dk{stroke:#c8401f;stroke-width:3.5}.a4 .pp{fill:#ffc3a3}.a4 .pa{fill:#c8401f}.a4 .pa.ln,.a4 .ar{fill:none;stroke:#c8401f;stroke-width:3}`;
const dUA=s=>{const m=/^(\d+)-(\d+)-(\d+)$/.exec(s||"");return m?`${m[3]}.${m[2]}.${m[1]}`:"____________"};
function docHTML(kind,pl){const p=PM[pl.prog],h=p.ph[pl.ph],today=new Date().toLocaleDateString("uk-UA"),ok=d=>{const q=p.dev.find(x=>x[0]===d);return q&&q[1]!=="X"&&dvLevel(DM[d],pl.cond)[0]<2},dv=pl.dev.filter(ok),nm=pl.name?esc(pl.name):"______________________";
 const meta=`<div class="meta"><span><b>Пацієнт:</b> ${nm}</span><span><b>Дата:</b> ${today}</span><span><b>Етап:</b> ${esc(h.n)}</span><span><b>Наступний огляд:</b> ${dUA(pl.next)}</span></div>`;
 if(kind==="patient"){const hd=dv.filter(d=>DM[d].home);return`<div class="a4"><h1>Домашня програма: ${esc(p.n.toLowerCase().replace(/^птср/,"ПТСР").replace(/^чмт/,"ЧМТ"))}</h1>${meta}${pl.goal?`<p><b>Моя ціль:</b> ${esc(pl.goal)}</p>`:""}${pl.note?`<p><b>Обмеження:</b> ${esc(pl.note)}</p>`:""}
 <div class="st"><b>Зупиніться й зверніться по допомогу, якщо:</b>${ul(PAL[p.id])}</div>
 <h2>Вправи</h2>${pl.ex.map(i=>{const e=EXM[i];return`<div class="e">${e.f?exFig(e):`<span class="nf">${esc(EX_G[e.g])}</span>`}<div><b>${esc(e.n)}.</b> ${esc(e.how)}<br><b>Скільки:</b> ${esc(e.dose)}.<br><i>${esc(e.c)}</i></div></div>`}).join("")||"<p>Вправи призначить терапевт.</p>"}
 <h2>Щодня пам'ятайте</h2>${ul(p.pat)}<h2>Удома</h2>${ul(p.home.concat(hd.map(d=>DM[d].n+": "+DM[d].h)))}<h2>Не робіть</h2>${ul(PNO[p.id]||p.no)}
 <h2>Щоденник</h2><table class="lg"><tr><th>День</th>${["Пн","Вт","Ср","Чт","Пт","Сб","Нд"].map(d=>`<th>${d}</th>`).join("")}</tr>${["Вправи, разів","Ходьба, хв","Біль 0–10","Самопочуття"].map(r=>`<tr><td>${r}</td>${"<td></td>".repeat(7)}</tr>`).join("")}</table>
 <div class="sg"><span>Фахівець: ____________________</span><span>Телефон: ____________________</span></div><p class="ft">Пам'ятка не замінює огляду. Швидка допомога — 103.</p></div>`}
 return`<div class="a4"><h1>План команди: ${esc(p.n)}</h1>${meta}<p><b>Ціль пацієнта:</b> ${esc(pl.goal||"____________________________")}</p>${pl.cond.length?`<p><b>Супутні стани:</b> ${esc(pl.cond.map(c=>COND[c]).join("; "))}</p>`:""}${pl.note?`<p><b>Примітки:</b> ${esc(pl.note)}</p>`:""}
 <h2>${esc(h.n)}: ${esc(h.goal.toLowerCase())}</h2>${ul(h.do)}<p><b>Критерій переходу:</b> ${esc(h.go)}</p>
 <h2>Завдання фахівців</h2><table><tr><th style="width:38mm">Фахівець</th><th>Завдання</th><th style="width:30mm">Прізвище, дні</th></tr>${pl.team.filter(r=>p.team[r]).map(r=>`<tr><td><b>${esc(ROLES[r][0])}</b></td><td>${esc(p.team[r])}</td><td></td></tr>`).join("")}</table>
 <h2>Апарати</h2>${dv.length?`<table><tr><th>Метод</th><th>Орієнтовні параметри</th></tr>${dv.map(d=>{const[l,w]=dvLevel(DM[d],pl.cond);return`<tr><td><b>${esc(DM[d].n)}</b>${l?`<br>Обережно: ${esc(w.join(", "))}`:""}</td><td>${esc(DM[d].p.join(". "))}</td></tr>`}).join("")}</table>`:"<p>Не призначено.</p>"}
 <h2>Вправи</h2><p>${esc(pl.ex.map(i=>EXM[i].n).join("; "))||"Не вибрано"}.</p>
 <h2>Шкали</h2><table class="lg"><tr><th>Шкала</th><th>Початок</th><th>Повторно</th><th>Підсумок</th></tr>${p.sc.map(s=>`<tr><td>${esc(SINT[s]||SREF[s].n)}</td><td></td><td></td><td></td></tr>`).join("")}</table>
 <div class="st"><b>Негайно повідомити лікаря:</b>${ul(p.red)}</div><div class="sg"><span>Лікар ФРМ: __________________</span><span>Пацієнт ознайомлений: __________________</span></div></div>`}
const fullDoc=(b,t)=>`<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t)}</title><style>@page{size:A4;margin:14mm 14mm 14mm 18mm}body{margin:0}@media screen{body{max-width:190mm;margin:auto;padding:14px}}${PCSS}</style></head><body>${b}</body></html>`;
const isNative=()=>!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
/* Android WebView ignores window.print(), so native builds use the Printer plugin. */
function printDoc(html,name,fail){if(isNative()&&Capacitor.Plugins&&Capacitor.Plugins.Printer){Capacitor.Plugins.Printer.printHtml({html,name}).catch(fail);return}
 const o=document.getElementById("prnfr");if(o)o.remove();const f=document.createElement("iframe");f.id="prnfr";f.setAttribute("aria-hidden","true");f.style.cssText="position:fixed;right:0;bottom:0;width:1px;height:1px;opacity:0;border:0";document.body.appendChild(f);const d=f.contentWindow.document;d.open();d.write(html);d.close();setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){fail()}},350)}
function preview(kind,pl){const t=kind==="patient"?"Пам'ятка пацієнту":"План команди",b=docHTML(kind,pl),html=fullDoc(b,t),art=!!(window.claude&&claude.use),fn=(kind==="patient"?"Pamiatka":"Plan-komandy")+"-"+pl.prog+".html";
 openSheet(t,`<div class="btns" style="margin-top:0">${art?"":`<button class="btn" id="prP">Друкувати</button>`}<button class="btn ${art?"":"sec"}" id="prS">Зберегти файл</button></div><p id="prM" class="sm" role="status">${art?"У цій пробній версії друк іде через файл: збережіть, відкрийте й натисніть «Друк».":""}</p><div class="paper"><div id="prv"></div></div>`,()=>{
  const r=$("#prv").attachShadow({mode:"open"});r.innerHTML=`<style>${PCSS}.a4{padding:14px;font-size:14px}.a4 h1{font-size:22px}.a4 h2{font-size:17px}.a4 .e svg,.a4 .e .nf{width:96px}.a4 table{font-size:12px}.a4 .ft{font-size:12px}</style>${b}`;
  const M=x=>{const m=$("#prM");if(m)m.textContent=x};if(!art)$("#prP").onclick=()=>printDoc(html,t,()=>M("Не вдалося відкрити друк. Збережіть файл і надрукуйте з браузера."));
  $("#prS").onclick=async()=>{try{
   if(art){const dl=await claude.use("downloads");if(!dl)throw 0;await dl.save({filename:fn,data:html});M("Файл збережено. Відкрийте його й натисніть «Друк».");return}
   if(isNative()){const{Filesystem:F,Share:S}=Capacitor.Plugins,w=await F.writeFile({path:fn,data:btoa(unescape(encodeURIComponent(html))),directory:"CACHE"});await S.share({title:t,url:w.uri,dialogTitle:"Зберегти або надіслати"});return}
   const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([html],{type:"text/html"}));a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);M("Файл збережено.")}catch(e){M("Файл не збережено. Спробуйте ще раз.")}}})}

/* ---------- search & about ---------- */
$("#find").onclick=()=>openSheet("Пошук",`<input class="inp" id="fq" type="search" placeholder="інсульт, плече, TENS, Ашворт" aria-label="Пошук"><div id="fr"></div>`,()=>{const f=()=>{const q=$("#fq").value.trim().toLowerCase(),m=x=>x.toLowerCase().includes(q);if(q.length<2){$("#fr").innerHTML="";return}
  const P=PROG.filter(p=>m(p.n+p.tag+p.ov)),E=EX.filter(e=>m(e.n+e.how)),D=DEV.filter(d=>m(d.n+d.for)),S=Object.keys(SINT).concat(Object.keys(SREF)).filter(k=>m((SINT[k]||SREF[k].n)+(SW[k]||SREF[k].w)));
  $("#fr").innerHTML=[["Програми",P.map(p=>`<button class="row" data-prog="${p.id}"><span class="g"><b>${esc(p.n)}</b></span></button>`)],["Вправи",E.map(e=>exRow(e))],["Апарати",D.map(d=>`<button class="row" data-dev="${d.id}"><span class="g"><b>${esc(d.n)}</b></span></button>`)],["Шкали",S.map(scRow)]].filter(x=>x[1].length).map(x=>`<h2>${x[0]}</h2>${x[1].join("")}`).join("")||"<p style='margin-top:14px'>Нічого не знайдено. Спробуйте коротше слово.</p>"};$("#fq").oninput=f;$("#fq").focus()});
$("#about").onclick=()=>openSheet("Про довідник",`<p>Для лікарів ФРМ, фізичних терапевтів, ерготерапевтів, суміжних фахівців і студентів. Не є медичним виробом і не замінює клінічного рішення.</p><h3>Позначки доказовості</h3>${Object.keys(EVT).map(k=>`<p>${ev(k)} ${esc(EVT[k][1])}.</p>`).join("")}
<h3>На чому побудовано</h3>${ul(["«Основи клінічної реабілітології» — організація команди, шкали, інсульт, спинний мозок, ЧМТ, технології","Стандарти МОЗ: травма спинного мозку (№ 1601, 2025), ампутація (№ 1868, 2025), церебральний параліч (№ 1870, 2025), ПТСР (№ 1265, 2024)","Постанова КМУ № 1268 від 03.11.2021 — організація реабілітації","NICE: інсульт (2023), реабілітація після травми (2022), ПТСР","VA/DoD: ПТСР (2023), ампутація (2024), інсульт (2024)","Novak та ін. (2020) — втручання при ДЦП","«Довідник рефлексотерапевта» — точки й методики"])}
<div class="box y sm">ДЦП, ампутацій, поранень кінцівок, нервів, опіків і ПТСР у книзі немає: ці розділи складено за настановами.</div><p class="sm">Автор: Богдан Венник, лікар медицини невідкладних станів вищої категорії, стаж у системі ЕМД 28 років, розробник медичних мобільних додатків.</p>${window.bkUI?`<button class="btn sec" onclick="bkUI()">Резервна копія</button>`:""}<p class="sm mut">Версія <span class="appver">${esc(window.APP_VER||"пробна")}</span></p>`);
/* ---------- Android shell ---------- */
if(isNative()){const{App:A,SystemBars:B}=Capacitor.Plugins;
 if(A)A.addListener("backButton",({canGoBack})=>{if(sheetUp)dismiss();else if(cur!=="home"&&!canGoBack)go("home");else if(canGoBack)history.back();else A.exitApp()});
 if(B&&B.setStyle)B.setStyle({bar:"NavigationBar",style:"DEFAULT"}).catch(()=>{})}
route();
