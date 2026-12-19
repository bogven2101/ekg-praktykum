/* ===== Господиня 365 ===== */
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const DAY=86400000;
const MON=["січня","лютого","березня","квітня","травня","червня","липня","серпня","вересня","жовтня","листопада","грудня"];
const MONN=["Січень","Лютий","Березень","Квітень","Травень","Червень","Липень","Серпень","Вересень","Жовтень","Листопад","Грудень"];
const WD=["Нд","Пн","Вт","Ср","Чт","Пт","Сб"],WDL=["неділя","понеділок","вівторок","середа","четвер","п'ятниця","субота"];
const MEALS={b:"Сніданок",l:"Обід",d:"Вечеря"};
const ymd=t=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const parseYmd=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d).getTime()};
const today=()=>ymd(Date.now());
const daysTo=s=>Math.round((parseYmd(s)-parseYmd(today()))/DAY);
const fmtD=s=>{const d=new Date(parseYmd(s));return `${d.getDate()} ${MON[d.getMonth()]}`};
const money=v=>Math.round(v).toLocaleString("uk-UA")+" грн";
const uid=()=>Math.random().toString(36).slice(2,9);
const plural=(n,a,b,c)=>{n=Math.abs(n);const m10=n%10,m100=n%100;return m10===1&&m100!==11?a:(m10>=2&&m10<=4&&(m100<10||m100>=20)?b:c)};
function toast(m){const t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("on"),2200)}
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){toast("Не вдалося зберегти: пам'ять переповнена")}}};
/* ---------- Стан ---------- */
const DEF={fridge:[],menu:{},shop:[],spent:[],budget:8000,prices:{},family:{size:3,members:[]},staples:["salt","water","blackpepper","peppercorn","bayleaf","sugar","oil","flour","soda","vinegar","paprika","cumin","cinnamon","clove","citric","vanilla","herbsdry","bakingpowder","starch"],myrec:[],favs:[],cooked:{},photos:{},chores:{},name:""};
let S=Object.assign({},DEF,store.get("hosp-state",{}));
const save=()=>{store.set("hosp-state",S);badges()};
/* ---------- Рецепти ---------- */
const UNITNAME={dill:"пучок",parsley:"пучок",greenonion:"пучок",sorrel:"пучок",corn_c:"банка",peas_c:"банка",beans_c:"банка",bread:"шт",baton:"шт",bayleaf:"лист.",lovage:"пучок",peppercorn:"гор.",clove:"шт"};
const UPL={"пучок":["пучок","пучки","пучків"],"банка":["банка","банки","банок"]};
function recFromRaw(r){return {id:r[0],n:r[1],c:r[2],e:r[3],sv:r[4],t:r[5],df:r[6],tags:r[7]?r[7].split(","):[],ing:r[8],st:r[9],tip:r[10]}}
let RECIPES=[];
function loadRecipes(){RECIPES=RECIPES_RAW.map(recFromRaw).concat((S.myrec||[]).map(r=>({...r,my:true})))}
loadRecipes();
const REC=id=>RECIPES.find(r=>r.id===id);
const price=pid=>S.prices[pid]!=null?S.prices[pid]:(PROD[pid]?PROD[pid].p:0);
function fmtQty(pid,q,unitOverride){const P=PROD[pid];const u=unitOverride||(P?P.u:"шт");
  if(!q)return "за смаком";
  if((u==="г"||u==="мл")&&q<1)return "щіпка";
  if(u==="г")return q>=1000?(Math.round(q/100)/10).toString().replace(".",",")+" кг":Math.round(q)+" г";
  if(u==="мл")return q>=1000?(Math.round(q/100)/10).toString().replace(".",",")+" л":Math.round(q)+" мл";
  const fr={0.25:"¼",0.5:"½",0.75:"¾"};let s=q%1&&q<1&&fr[Math.round(q*4)/4]?fr[Math.round(q*4)/4]:(Math.round(q*4)/4).toString().replace(".",",").replace(",5","½").replace(",25","¼").replace(",75","¾");
  const un=UNITNAME[pid]||"шт";const pl=UPL[un];return s+" "+(pl?(q%1?pl[1]:plural(Math.round(q),pl[0],pl[1],pl[2])):un)}
function costOf(pid,q){const P=PROD[pid];if(!P||!q)return 0;return P.u==="шт"?q*price(pid):q/1000*price(pid)}
function recipeCost(r,k=1){return r.ing.reduce((a,[pid,q])=>a+costOf(pid,q*k),0)}
function famSize(){return Math.max(1,+S.family.size||1)}
function defaultServ(r){return ["preserve","bake","drink","soup"].includes(r.c)?r.sv:famSize()}
/* наявність у холодильнику */
function fridgeQty(pid){return S.fridge.filter(x=>x.pid===pid).reduce((a,x)=>a+(+x.qty||0),0)}
const isStaple=pid=>S.staples.includes(pid);
function recipeMatch(r){const need=r.ing.filter(([pid,q])=>q&&!isStaple(pid));if(!need.length)return {pct:100,have:0,need:0,miss:[]};
  const miss=need.filter(([pid])=>fridgeQty(pid)<=0);return {pct:Math.round((need.length-miss.length)/need.length*100),have:need.length-miss.length,need:need.length,miss}}
function usesExpiring(r){const exp=S.fridge.filter(x=>x.pid&&x.exp&&daysTo(x.exp)<=3).map(x=>x.pid);return r.ing.some(([pid])=>exp.includes(pid))}
function excludedIn(r){const words=(S.family.members||[]).flatMap(m=>(m.excl||"").toLowerCase().split(/[,;]+/).map(s=>s.trim()).filter(Boolean).map(w=>({w,m:m.name})));
  const hits=[];for(const [pid] of r.ing){const P=PROD[pid];if(!P)continue;for(const x of words)if(P.n.toLowerCase().includes(x.w.slice(0,Math.max(3,x.w.length-2))))hits.push(`${x.m}: ${P.n.toLowerCase()}`)}return [...new Set(hits)]}
/* ---------- Навігація і листи ---------- */
function openSheet(t,h){$("sh-t").textContent=t;$("sh-b").innerHTML=h;$("sheet").classList.add("on");$("sheet").querySelector(".box").scrollTop=0;if(!(history.state&&history.state.sh))history.pushState({sh:1},"")}
function closeSheet(){$("sheet").classList.remove("on")}
$("sh-x").onclick=closeSheet;$("sheet").onclick=e=>{if(e.target.id==="sheet")closeSheet()};
window.addEventListener("popstate",()=>{if($("cook").classList.contains("on")){closeCook();return}closeSheet()});
let curView="home";const RENDER={};
function go(v){curView=v;document.querySelectorAll("nav.tabs button").forEach(b=>b.classList.toggle("on",b.dataset.v===v));document.querySelectorAll(".view").forEach(s=>s.classList.toggle("on",s.id==="v-"+v));RENDER[v]();window.scrollTo(0,0)}
document.querySelectorAll("nav.tabs button").forEach(b=>b.onclick=()=>go(b.dataset.v));
function refresh(){RENDER[curView]();badges()}
function badges(){const ex=S.fridge.filter(x=>x.exp&&daysTo(x.exp)<=1).length,sh=S.shop.filter(x=>!x.done).length;
  const a=$("bd-fridge"),b=$("bd-shop");a.hidden=!ex;a.textContent=ex;b.hidden=!sh;b.textContent=sh}
/* ---------- Головна ---------- */
function greet(){const h=new Date().getHours();return h<5?"Доброї ночі":h<12?"Доброго ранку":h<18?"Доброго дня":"Доброго вечора"}
RENDER.home=function(){const td=today(),d=new Date(),m=S.menu[td]||{};
  const exp=S.fridge.filter(x=>x.exp&&daysTo(x.exp)<=2).sort((a,b)=>a.exp.localeCompare(b.exp));
  const sh=S.shop.filter(x=>!x.done);const spent=monthSpent();const due=choresDue();const se=SEASON[d.getMonth()];
  let h=`<div class="card hero"><div class="tiny mute">${WDL[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}</div><div class="big">${greet()}${S.name?", "+esc(S.name):""}!<br>Що сьогодні приготуємо?</div>
   <div class="row wrap" style="margin-top:12px;gap:8px"><button class="btn" onclick="aiPhoto()">📷 Сфотографувати продукти</button><button class="btn sec" onclick="kFilter='fridge';go('kitchen')">🔍 З того, що є</button></div></div>`;
  h+=`<div class="card"><h2>📅 Моє меню сьогодні</h2>${["b","l","d"].map(k=>{const ids=m[k]||[];return `<div class="meal"><span class="lbl">${MEALS[k]}</span><span class="val" onclick="${ids.length?`openRecipe('${ids[0]}')`:`pickMeal('${td}','${k}')`}">${ids.length?ids.map(i=>REC(i)?REC(i).e+" "+esc(REC(i).n):"").join(", "):`<span class="mute">＋ додати</span>`}</span></div>`}).join("")}
   <div class="row" style="margin-top:8px"><button class="btn sm sec" onclick="go('menu')">Меню на тиждень →</button></div></div>`;
  if(exp.length)h+=`<div class="card"><h2>⏰ Термін закінчується</h2>${exp.slice(0,5).map(x=>`<div class="li"><span class="e">${x.e||"📦"}</span><div class="grow"><b>${esc(x.n)}</b> <span class="tiny mute">${fmtQty(x.pid,x.qty,x.u)}</span></div>${expPill(x.exp)}</div>`).join("")}
   <div class="row wrap" style="margin-top:8px;gap:8px"><button class="btn sm ol" onclick="kFilter='expiring';go('kitchen')">🍳 Що приготувати з них</button><button class="btn sm sec" onclick="go('fridge')">Холодильник →</button></div></div>`;
  h+=`<div class="card"><h2>🛒 Покупки і бюджет</h2><div class="small">${sh.length?`У списку <b>${sh.length}</b> ${plural(sh.length,"позиція","позиції","позицій")} · ≈ ${money(sh.reduce((a,x)=>a+itemCost(x),0))}`:"Список покупок порожній."}</div>
   ${budgetBar(spent)}<div class="row" style="margin-top:8px"><button class="btn sm sec" onclick="go('shop')">До покупок →</button></div></div>`;
  h+=`<div class="card"><h2>🧹 Домашні справи</h2>${due.length?due.slice(0,4).map(c=>choreRow(c)).join(""):`<div class="small mute">На сьогодні все зроблено 👍</div>`}${due.length>4?`<div class="tiny mute">…і ще ${due.length-4}</div>`:""}<div class="row" style="margin-top:8px"><button class="btn sm sec" onclick="openHouse('chores')">Усі справи →</button></div></div>`;
  h+=`<div class="card"><h2>🌿 ${se.m}: сезон і заготовки</h2><div class="small"><b>Сезонні продукти:</b> ${se.prod}.</div><div class="small" style="margin-top:4px">${se.pres}</div><div class="chips" style="margin-top:8px">${se.rec.map(id=>REC(id)?`<button onclick="openRecipe('${id}')">${REC(id).e} ${esc(REC(id).n)}</button>`:"").join("")}</div></div>`;
  h+=`<div class="tiles"><div class="tile" onclick="openHouse('season')"><i>🫙</i>Заготовки</div><div class="tile" onclick="openHouse('chores')"><i>🧹</i>Господарство</div><div class="tile" onclick="openFamily()"><i>👨‍👩‍👧</i>Моя сім'я</div></div><div class="tiles" style="margin-top:8px;grid-template-columns:1fr 1fr"><div class="tile" onclick="openNorm(mainMemberIdx()>=0?mainMemberIdx():null)"><i>🔥</i>Норма калорій</div><div class="tile" onclick="openBio()"><i>🧬</i>Біологічний вік</div></div>`;
  $("v-home").innerHTML=h;bindChores($("v-home"))};
/* ---------- Кухня ---------- */
let kCat="all",kFilter="",kQuery="";
RENDER.kitchen=function(){
  let h=`<div class="card" style="padding:10px 12px"><input id="kq" placeholder="🔍 Пошук: борщ, курка, сир…" value="${esc(kQuery)}"><div class="chips" style="margin-top:8px">${[["fridge","🧊 З того, що є"],["expiring","⏰ Рятуємо продукти"],["md","🇲🇩 Молдавська кухня"],["fav","❤ Улюблені"],["quick","⚡ До 30 хв"],["my","✍ Мої рецепти"]].map(([k,n])=>`<button class="${kFilter===k?"on":""}" data-f="${k}">${n}</button>`).join("")}</div>
   <div class="chips">${[["all","Усі"],...Object.entries(CATS)].map(([k,n])=>`<button class="${kCat===k?"on":""}" data-c="${k}">${n}</button>`).join("")}</div></div><div id="klist"></div>
   <button class="btn sec full" onclick="editMyRecipe()">✍ Додати свій рецепт</button>`;
  $("v-kitchen").innerHTML=h;
  $("kq").oninput=e=>{kQuery=e.target.value;kList()};
  $("v-kitchen").querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{kFilter=kFilter===b.dataset.f?"":b.dataset.f;RENDER.kitchen()});
  $("v-kitchen").querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{kCat=b.dataset.c;RENDER.kitchen()});
  kList()};
function kList(){const q=kQuery.trim().toLowerCase();
  let L=RECIPES.filter(r=>(kCat==="all"||r.c===kCat));
  if(q)L=L.filter(r=>(r.n+" "+r.tags.join(" ")+" "+r.ing.map(([p])=>PROD[p]?PROD[p].n:"").join(" ")).toLowerCase().includes(q.length>4?q.slice(0,q.length-1):q));
  if(kFilter==="fav")L=L.filter(r=>S.favs.includes(r.id));
  if(kFilter==="quick")L=L.filter(r=>r.t<=30);
  if(kFilter==="my")L=L.filter(r=>r.my);
  if(kFilter==="md")L=L.filter(r=>r.tags.includes("Молдова"));
  if(kFilter==="expiring")L=L.filter(usesExpiring);
  const M=new Map(L.map(r=>[r.id,recipeMatch(r)]));
  if(kFilter==="fridge"){L=L.filter(r=>M.get(r.id).pct>=50&&r.c!=="preserve").sort((a,b)=>M.get(b.id).pct-M.get(a.id).pct)}
  if(kFilter==="expiring")L.sort((a,b)=>M.get(b.id).pct-M.get(a.id).pct);
  const hasFridge=S.fridge.length>0;
  $("klist").innerHTML=L.length?L.map(r=>{const mt=M.get(r.id),k=defaultServ(r)/r.sv,c=recipeCost(r,k),ex=excludedIn(r);
    return `<div class="rc" onclick="openRecipe('${r.id}')"><div class="em">${S.photos[r.id]?`<img src="${S.photos[r.id]}" alt="">`:r.e}</div><div class="grow"><b>${esc(r.n)}${S.favs.includes(r.id)?" ❤":""}</b><div class="meta"><span>⏱ ${r.t>=60?Math.floor(r.t/60)+" год"+(r.t%60?" "+r.t%60+" хв":""):r.t+" хв"}</span><span>· ≈ ${money(c)}</span>${hasFridge&&r.c!=="preserve"?`<span class="pill ${mt.pct===100?"ol":mt.pct>=60?"gold":"grey"}">є ${mt.have}/${mt.need}</span>`:""}${usesExpiring(r)?`<span class="pill red">⏰</span>`:""}${ex.length?`<span class="pill red">⚠ ${esc(ex[0].split(":")[0])}</span>`:""}</div></div></div>`}).join(""):
    `<div class="empty">${kFilter==="fridge"?"У холодильнику поки замало продуктів для повних рецептів. Додайте продукти або сфотографуйте їх.":kFilter==="expiring"?"Немає продуктів, у яких закінчується термін 👍":"Нічого не знайдено."}</div>`}
/* картка рецепта */
let curServ={};
function openRecipe(id){const r=REC(id);if(!r)return;const sv=curServ[id]||defaultServ(r),k=sv/r.sv;
  const mt=recipeMatch(r),c=recipeCost(r,k),ex=excludedIn(r);
  let h=`${S.photos[id]?`<img class="photo" src="${S.photos[id]}" alt="">`:`<div class="hl">${r.e}</div>`}
   <div class="row wrap" style="margin:10px 0;gap:6px"><span class="pill">${CATS[r.c]}</span><span class="pill grey">⏱ ${r.t} хв</span><span class="pill grey">${"●".repeat(r.df)}${"○".repeat(3-r.df)} складність</span>${r.tags.filter(Boolean).map(t=>`<span class="pill gold">${esc(t)}</span>`).join("")}</div>
   ${ex.length?`<div class="card" style="background:var(--red-soft);border-color:#f1c2bd"><b>⚠ Не їдять у сім'ї:</b> ${ex.map(esc).join("; ")}</div>`:""}
   <div class="card"><div class="row"><h2 style="margin:0;flex:1">🧺 Інгредієнти</h2><div class="stepper"><button data-sv="-1">−</button><span>${sv}</span><button data-sv="1">+</button></div></div><div class="tiny mute" style="text-align:right">${r.c==="preserve"?"банок / закладок":r.c==="bake"?"порцій (форм)":"порцій"}</div>
   ${r.ing.map(([pid,q])=>{const P=PROD[pid],have=fridgeQty(pid),st=!q||isStaple(pid)?"":have>=q*k?"ok":have>0?"part":"no";
     return `<div class="ing"><span>${P?P.e:"•"}</span><span>${P?esc(P.n):pid}</span>${st==="ok"?`<span class="ok">✓</span>`:st==="part"?`<span class="no" title="Не вистачає">½</span>`:st==="no"?`<span class="no">✗</span>`:""}<span class="q">${fmtQty(pid,q*k)}</span></div>`}).join("")}
   <div class="row" style="margin-top:10px"><div class="grow small">Вартість ≈ <b>${money(c)}</b>${r.c!=="preserve"?` · <span class="mute">${money(c/sv)} на порцію</span>`:""}</div></div>
   ${r.c!=="preserve"?`<div class="small" style="margin-top:6px">🔥 На порцію ≈ <b>${recipeNutr(r).kcal} ккал</b> · <span class="mute">білки ${recipeNutr(r).p} г · жири ${recipeNutr(r).f} г · вуглеводи ${recipeNutr(r).c} г</span></div>`:""}
   ${mt.miss.length?`<button class="btn sm ol" style="margin-top:8px" onclick="addMissing('${id}')">🛒 Додати відсутнє в покупки (${mt.miss.length})</button>`:S.fridge.length?`<div class="small" style="color:var(--ol);margin-top:6px">✓ Усе потрібне є вдома</div>`:""}</div>
   <div class="card"><h2>👩‍🍳 Приготування</h2>${r.st.map((s,i)=>`<div class="step"><span class="n">${i+1}</span><div class="grow">${esc(s)}</div></div>`).join("")}${r.tip?`<div class="small" style="background:var(--gold-soft);border-radius:12px;padding:10px;margin-top:8px">💡 ${esc(r.tip)}</div>`:""}</div>
   <button class="btn full" onclick="startCook('${id}')">▶ Готувати крок за кроком</button>
   <div class="grid2" style="margin-top:10px"><button class="btn sec" onclick="planRecipe('${id}')">📅 У меню</button><button class="btn sec" id="rf">${S.favs.includes(id)?"💔 З улюблених":"❤ В улюблені"}</button><button class="btn sec" onclick="cooked('${id}')">✅ Приготовано</button><span class="btn sec fbtn">📷 Своє фото<input type="file" accept="image/*" id="rph"></span>${r.my?`<button class="btn sec" onclick="editMyRecipe('${id}')">✎ Редагувати</button><button class="btn sec" onclick="delMyRecipe('${id}')">🗑 Видалити</button>`:""}</div>
   ${S.cooked[id]?`<div class="tiny mute" style="margin-top:8px;text-align:center">Готували ${S.cooked[id]} ${plural(S.cooked[id],"раз","рази","разів")}</div>`:""}`;
  openSheet(r.n,h);
  $("sh-b").querySelectorAll("[data-sv]").forEach(b=>b.onclick=()=>{curServ[id]=Math.max(1,Math.min(40,sv+ +b.dataset.sv));openRecipe(id)});
  $("rf").onclick=()=>{S.favs=S.favs.includes(id)?S.favs.filter(x=>x!==id):[...S.favs,id];save();openRecipe(id);refresh()};
  $("rph").onchange=e=>{const f=e.target.files[0];if(!f)return;shrink(f,640,.75).then(u=>{S.photos[id]=u;save();openRecipe(id);refresh();toast("Фото збережено")})}}
function shrink(file,max,q){return new Promise((res,rej)=>{const url=URL.createObjectURL(file),im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL("image/jpeg",q))};im.onerror=rej;im.src=url})}
function addMissing(id){const r=REC(id),k=(curServ[id]||defaultServ(r))/r.sv;let n=0;
  for(const [pid,q] of r.ing){if(!q||isStaple(pid))continue;const need=q*k-fridgeQty(pid);if(need>0){addShop(pid,need,"рецепт: "+r.n);n++}}
  save();toast(n?`Додано в покупки: ${n}`:"Усе є вдома");openRecipe(id)}
function cooked(id){const r=REC(id),k=(curServ[id]||defaultServ(r))/r.sv;
  openSheet("Приготовано!",`<p>Чудово! Списати використані продукти з холодильника?</p><div class="small mute">Буде зменшено кількість продуктів, які є в холодильнику, відповідно до рецепта на ${curServ[id]||defaultServ(r)} порц.</div><div class="row wrap" style="margin-top:12px;gap:8px"><button class="btn" id="ck-y">Так, списати</button><button class="btn sec" id="ck-n">Ні, лише відмітити</button></div>`);
  const fin=sub=>{S.cooked[id]=(S.cooked[id]||0)+1;if(sub){for(const [pid,q] of r.ing){if(!q)continue;let left=q*k;for(const x of S.fridge.filter(x=>x.pid===pid).sort((a,b)=>(a.exp||"9").localeCompare(b.exp||"9"))){const t=Math.min(left,+x.qty);x.qty=+(x.qty-t).toFixed(2);left-=t;if(left<=0)break}}S.fridge=S.fridge.filter(x=>x.qty>0.001)}save();closeSheet();toast("Смачного! 😋");refresh()};
  $("ck-y").onclick=()=>fin(true);$("ck-n").onclick=()=>fin(false)}
/* режим готування */
let ck=null,wake=null;
function startCook(id){const r=REC(id);ck={r,i:0,timers:{}};$("cook").classList.add("on");history.pushState({ck:1},"");
  try{navigator.wakeLock&&navigator.wakeLock.request("screen").then(w=>wake=w).catch(()=>{})}catch(e){}renderCook()}
function closeCook(){$("cook").classList.remove("on");if(ck)Object.values(ck.timers).forEach(t=>clearInterval(t.iv));ck=null;try{wake&&wake.release()}catch(e){}wake=null;try{speechSynthesis.cancel()}catch(e){}}
function stepTimers(s){const out=[];const re=/(\d+)(?:\s*[–-]\s*(\d+))?\s*(хв|год)/g;let m;while((m=re.exec(s))){const v=+(m[2]||m[1]);out.push((m[3]==="год"?v*60:v)*60)}return [...new Set(out)].slice(0,3)}
function renderCook(){if(!ck)return;const {r,i}=ck,s=r.st[i],T=stepTimers(s);
  $("cook").innerHTML=`<div class="row"><b class="grow">${r.e} ${esc(r.n)}</b><button class="x" onclick="history.back()">✕</button></div><div class="prog" style="margin-top:10px"><i style="width:${(i+1)/r.st.length*100}%"></i></div><div class="tiny mute" style="margin-top:6px">Крок ${i+1} з ${r.st.length}</div>
   <div class="txt">${esc(s)}</div><div>${T.map(sec=>{const t=ck.timers[i+"-"+sec];return `<button class="timer ${t?"run":""}" data-t="${sec}">⏱ ${t?fmtSec(t.left):fmtSec(sec)}</button>`}).join("")}${"speechSynthesis" in window?`<button class="timer" id="ck-say" style="background:var(--blue-soft);color:var(--blue)">🔊 Прочитати</button>`:""}</div>
   <div class="row" style="margin-top:14px;gap:10px"><button class="btn sec" style="flex:1" id="ck-p" ${i?"":"disabled"}>← Назад</button><button class="btn" style="flex:2" id="ck-n">${i+1<r.st.length?"Далі →":"✅ Готово"}</button></div>`;
  $("ck-p").onclick=()=>{ck.i--;renderCook()};$("ck-n").onclick=()=>{if(ck.i+1<r.st.length){ck.i++;renderCook()}else{const id=r.id;history.back();setTimeout(()=>cooked(id),150)}};
  $("cook").querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>toggleTimer(i,+b.dataset.t));
  if($("ck-say"))$("ck-say").onclick=()=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang="uk-UA";speechSynthesis.speak(u)}catch(e){toast("Озвучення недоступне на цьому пристрої")}}}
const fmtSec=s=>{const m=Math.floor(s/60),x=s%60;return m>=60?`${Math.floor(m/60)}:${String(m%60).padStart(2,"0")}:${String(x).padStart(2,"0")}`:`${m}:${String(x).padStart(2,"0")}`};
function toggleTimer(i,sec){const key=i+"-"+sec;if(ck.timers[key]){clearInterval(ck.timers[key].iv);delete ck.timers[key];renderCook();return}
  const t={left:sec,end:Date.now()+sec*1000};t.iv=setInterval(()=>{t.left=Math.max(0,Math.round((t.end-Date.now())/1000));if(t.left<=0){clearInterval(t.iv);delete ck.timers[key];beep();toast("⏰ Час вийшов!")}if(ck&&ck.i===i)renderCook()},1000);ck.timers[key]=t;renderCook()}
function beep(){try{navigator.vibrate&&navigator.vibrate([400,200,400,200,400])}catch(e){}try{const a=new (window.AudioContext||window.webkitAudioContext)();[0,0.4,0.8].forEach(d=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.3,a.currentTime+d);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+d+.3);o.start(a.currentTime+d);o.stop(a.currentTime+d+.3)})}catch(e){}}
/* свої рецепти */
function editMyRecipe(id){const r=id?REC(id):{n:"",c:"main",e:"🍽",sv:4,t:30,df:1,tags:[],ing:[],st:[],tip:""};
  const ingTxt=r.ing.map(([pid,q])=>`${PROD[pid]?PROD[pid].n:pid} — ${q||""}`).join("\n");
  openSheet(id?"Редагувати рецепт":"Свій рецепт",`<label class="f">Назва</label><input id="mr-n" value="${esc(r.n)}" placeholder="Напр.: Бабусині пироги">
   <div class="grid2"><div><label class="f">Категорія</label><select id="mr-c">${Object.entries(CATS).map(([k,v])=>`<option value="${k}" ${r.c===k?"selected":""}>${v}</option>`).join("")}</select></div><div><label class="f">Емодзі</label><input id="mr-e" value="${esc(r.e)}" maxlength="4"></div><div><label class="f">Порцій</label><input id="mr-sv" type="number" value="${r.sv}"></div><div><label class="f">Час, хв</label><input id="mr-t" type="number" value="${r.t}"></div></div>
   <label class="f">Інгредієнти — кожен з нового рядка: «назва — кількість у г / мл / шт»</label><textarea id="mr-i" rows="7" placeholder="Картопля — 500&#10;Яйця — 2&#10;Сіль — ">${esc(ingTxt)}</textarea><div class="tiny mute">Назви з каталогу розпізнаються автоматично (ціна, холодильник, покупки).</div>
   <label class="f">Кроки — кожен з нового рядка</label><textarea id="mr-s" rows="6">${esc(r.st.join("\n"))}</textarea>
   <label class="f">Порада (необов'язково)</label><input id="mr-tip" value="${esc(r.tip||"")}">
   <button class="btn full" style="margin-top:14px" id="mr-save">Зберегти рецепт</button>`);
  $("mr-save").onclick=()=>{const n=$("mr-n").value.trim();if(!n){toast("Вкажіть назву");return}
    const ing=[],unk=[];$("mr-i").value.split("\n").map(s=>s.trim()).filter(Boolean).forEach(line=>{const [a,b]=line.split(/\s+[—–-]\s+|:\s*/);const pid=findProd(a);const q=parseFloat(String(b||"").replace(",","."))||0;if(pid)ing.push([pid,q]);else{const cid="c_"+a.toLowerCase().replace(/[^a-zа-яіїєґ0-9]+/gi,"_");if(!PROD[cid])PROD[cid]={id:cid,n:a,u:"г",p:0,d:7,s:"other",pl:"f",e:"•"};S.custom=S.custom||{};S.custom[cid]=PROD[cid];ing.push([cid,q]);unk.push(a)}});
    const nr={id:id||("my_"+uid()),n,c:$("mr-c").value,e:$("mr-e").value||"🍽",sv:Math.max(1,+$("mr-sv").value||1),t:+$("mr-t").value||30,df:1,tags:["мій рецепт"],ing,st:$("mr-s").value.split("\n").map(s=>s.trim()).filter(Boolean),tip:$("mr-tip").value.trim()};
    S.myrec=(S.myrec||[]).filter(x=>x.id!==nr.id).concat([nr]);save();loadRecipes();closeSheet();toast("Рецепт збережено");refresh();setTimeout(()=>openRecipe(nr.id),100)}}
function delMyRecipe(id){if(!confirm("Видалити рецепт?"))return;S.myrec=S.myrec.filter(x=>x.id!==id);save();loadRecipes();closeSheet();refresh()}
function findProd(name){const n=String(name||"").toLowerCase().trim();if(!n)return null;
  let p=Object.values(PROD).find(x=>x.n.toLowerCase()===n);if(p)return p.id;
  const st=n.length>4?n.slice(0,n.length-2):n;p=Object.values(PROD).find(x=>x.n.toLowerCase().startsWith(st));if(p)return p.id;
  for(const [id,al] of Object.entries(PROD_ALIASES))if(al.split(" ").some(a=>a.startsWith(st)||st.startsWith(a)))return id;
  p=Object.values(PROD).find(x=>x.n.toLowerCase().includes(st));return p?p.id:null}
/* ---------- Холодильник ---------- */
function expPill(exp){if(!exp)return "";const d=daysTo(exp);return d<0?`<span class="pill red">прострочено</span>`:d===0?`<span class="pill red">сьогодні</span>`:d===1?`<span class="pill red">завтра</span>`:d<=3?`<span class="pill gold">${d} дні</span>`:`<span class="pill grey">до ${fmtD(exp)}</span>`}
RENDER.fridge=function(){const L=S.fridge.slice().sort((a,b)=>(a.exp||"9999").localeCompare(b.exp||"9999"));
  let h=`<div class="row wrap" style="gap:8px;margin-bottom:12px"><button class="btn" onclick="addFridge()">＋ Додати продукт</button><button class="btn sec" onclick="aiPhoto()">📷 З фото</button><button class="btn sec" onclick="pasteClaude()">📋 Список з Claude</button></div>`;
  if(!L.length)h+=`<div class="card empty">Холодильник порожній.<br>Додайте продукти вручну, сфотографуйте їх або відмітьте покупки — і застосунок підкаже, що приготувати і що варто з'їсти першим.</div>`;
  else{const exp=L.filter(x=>x.exp&&daysTo(x.exp)<=2);if(exp.length)h+=`<button class="btn ol full" style="margin-bottom:12px" onclick="kFilter='expiring';go('kitchen')">🍳 Що приготувати з продуктів, що псуються (${exp.length})</button>`;
    for(const [pl,name] of Object.entries(PLACES)){const g=L.filter(x=>(x.pl||"f")===pl);if(!g.length)continue;
      h+=`<div class="card"><h2>${name} <span class="tiny mute">${g.length}</span></h2>${g.map(x=>`<div class="li" data-fi="${x.id}"><span class="e">${x.e||"📦"}</span><div class="grow"><b>${esc(x.n)}</b><div class="tiny mute">${fmtQty(x.pid,x.qty,x.u)}</div></div>${expPill(x.exp)}</div>`).join("")}</div>`}
    h+=`<button class="btn sec full" onclick="kFilter='fridge';go('kitchen')">🔍 Що можна приготувати</button>`}
  $("v-fridge").innerHTML=h;$("v-fridge").querySelectorAll("[data-fi]").forEach(el=>el.onclick=()=>editFridge(el.dataset.fi))};
function prodAC(inputId,onPick){const inp=$(inputId),box=document.createElement("div");box.className="sug";box.hidden=true;inp.parentNode.classList.add("ac");inp.parentNode.appendChild(box);
  inp.oninput=()=>{const q=inp.value.trim().toLowerCase();if(q.length<2){box.hidden=true;return}const L=Object.values(PROD).filter(p=>p.n.toLowerCase().includes(q)||(PROD_ALIASES[p.id]||"").includes(q)).slice(0,8);
    box.innerHTML=L.map(p=>`<div data-p="${p.id}">${p.e} ${esc(p.n)}</div>`).join("");box.hidden=!L.length;box.querySelectorAll("[data-p]").forEach(d=>d.onclick=()=>{inp.value=PROD[d.dataset.p].n;box.hidden=true;onPick(d.dataset.p)})}}
function expFor(pid,pl){const P=PROD[pid];if(!P)return "";const d=pl==="z"&&P.pl!=="z"?Math.max(P.d,90):P.d;return ymd(Date.now()+d*DAY)}
function unitOf(pid){return PROD[pid]?PROD[pid].u:"шт"}
function addFridge(pre){openSheet("Додати в холодильник",`<div><label class="f">Продукт</label><input id="af-n" placeholder="Почніть вводити: молоко, курка…" autocomplete="off"></div>
  <div class="grid2"><div><label class="f">Кількість</label><input id="af-q" type="number" step="any" inputmode="decimal"></div><div><label class="f">Одиниця</label><select id="af-u"><option>г</option><option>мл</option><option>шт</option></select></div>
  <div><label class="f">Де зберігається</label><select id="af-pl">${Object.entries(PLACES).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select></div><div><label class="f">Придатний до</label><input id="af-d" type="date"></div></div>
  <div class="tiny mute" id="af-h" style="margin-top:6px">Підказка: 1 кг = 1000 г, 1 л = 1000 мл.</div><button class="btn full" style="margin-top:14px" id="af-ok">Додати</button>`);
  let pid=null;prodAC("af-n",p=>{pid=p;const P=PROD[p];$("af-u").value=P.u;$("af-pl").value=P.pl;$("af-d").value=expFor(p,P.pl);$("af-q").value=P.u==="шт"?1:P.u==="мл"?1000:500;$("af-h").textContent=`Термін за замовчуванням — ${P.d} ${plural(P.d,"день","дні","днів")}. Змініть за датою на упаковці.`});
  $("af-pl").onchange=()=>{if(pid)$("af-d").value=expFor(pid,$("af-pl").value)};
  $("af-ok").onclick=()=>{const n=$("af-n").value.trim();if(!n){toast("Вкажіть продукт");return}if(!pid)pid=findProd(n);const P=pid&&PROD[pid];
    S.fridge.push({id:uid(),pid:pid||null,n:P?P.n:n,e:P?P.e:"📦",qty:+String($("af-q").value).replace(",",".")||1,u:$("af-u").value,pl:$("af-pl").value,exp:$("af-d").value||"",added:today()});save();closeSheet();toast("Додано");refresh()}}
function editFridge(id){const x=S.fridge.find(f=>f.id===id);if(!x)return;
  openSheet(x.n,`<div class="grid2"><div><label class="f">Залишилось (${x.u||unitOf(x.pid)})</label><input id="ef-q" type="number" step="any" value="${x.qty}"></div><div><label class="f">Придатний до</label><input id="ef-d" type="date" value="${x.exp||""}"></div></div>
   <label class="f">Де зберігається</label><select id="ef-pl">${Object.entries(PLACES).map(([k,v])=>`<option value="${k}" ${x.pl===k?"selected":""}>${v}</option>`).join("")}</select>
   <div class="grid2" style="margin-top:14px"><button class="btn" id="ef-s">Зберегти</button><button class="btn sec" id="ef-del">🗑 Використано</button></div>
   ${x.pid?`<button class="btn sec full" style="margin-top:10px" id="ef-r">🍳 Рецепти з цим продуктом</button><button class="btn sec full" style="margin-top:8px" id="ef-b">🛒 Купити ще</button>`:""}`);
  $("ef-s").onclick=()=>{x.qty=+String($("ef-q").value).replace(",",".")||0;x.exp=$("ef-d").value;x.pl=$("ef-pl").value;if(x.qty<=0)S.fridge=S.fridge.filter(f=>f.id!==id);save();closeSheet();refresh()};
  $("ef-del").onclick=()=>{S.fridge=S.fridge.filter(f=>f.id!==id);save();closeSheet();refresh()};
  if($("ef-r"))$("ef-r").onclick=()=>{kQuery=PROD[x.pid].n.split(" ")[0];kFilter="";kCat="all";closeSheet();go("kitchen")};
  if($("ef-b"))$("ef-b").onclick=()=>{const P=PROD[x.pid];addShop(x.pid,P.u==="шт"?1:P.u==="мл"?1000:500,"");save();closeSheet();toast("Додано в покупки")}}
/* ---------- Меню ---------- */
let mWeek=0,mDay=today();
function weekDays(off){const d=new Date();d.setHours(0,0,0,0);const dow=(d.getDay()+6)%7;d.setDate(d.getDate()-dow+off*7);return [...Array(7)].map((_,i)=>ymd(d.getTime()+i*DAY+3600000))}
RENDER.menu=function(){const days=weekDays(mWeek);if(!days.includes(mDay))mDay=days[mWeek===0?(new Date().getDay()+6)%7:0];
  const m=S.menu[mDay]||{};let wc=0;const wOnce=new Set();days.forEach(d=>Object.values(S.menu[d]||{}).flat().forEach(id=>{const r=REC(id);if(!r)return;if(r.c==="soup"){if(wOnce.has(id))return;wOnce.add(id)}wc+=recipeCost(r,defaultServ(r)/r.sv)}));
  let h=`<div class="card"><div class="row"><button class="btn sm sec" id="mw-p">‹</button><b class="grow" style="text-align:center">${fmtD(days[0])} — ${fmtD(days[6])}</b><button class="btn sm sec" id="mw-n">›</button></div>
   <div class="week" style="margin-top:10px">${days.map(d=>{const dt=new Date(parseYmd(d));const has=Object.values(S.menu[d]||{}).some(a=>a&&a.length);return `<button class="${d===mDay?"on":""} ${has?"has":""}" data-d="${d}">${WD[dt.getDay()]}<b>${dt.getDate()}</b></button>`}).join("")}</div></div>
   <div class="card"><h2>${WDL[new Date(parseYmd(mDay)).getDay()]}, ${fmtD(mDay)}${mDay===today()?` <span class="pill">сьогодні</span>`:""}</h2>
   ${["b","l","d"].map(k=>`<div class="sec-h">${MEALS[k]}</div>${(m[k]||[]).map((id,i)=>{const r=REC(id);return r?`<div class="li"><span class="e">${r.e}</span><div class="grow" onclick="openRecipe('${id}')"><b>${esc(r.n)}</b><div class="tiny mute">≈ ${money(recipeCost(r,defaultServ(r)/r.sv))} · ${recipeNutr(r).kcal} ккал/порц.</div></div><button class="x" data-rm="${k}:${i}">✕</button></div>`:""}).join("")}<button class="btn sm sec" style="margin:4px 0" data-add="${k}">＋ ${k==="l"&&!(m[k]||[]).length?"Додати страву":"Ще страву"}</button>`).join("")}</div>
   ${menuNutrCard(days,mDay)}${menuHealthCard(days)}
   <div class="card"><div class="small">Меню на тиждень ≈ <b>${money(wc)}</b> на ${famSize()} ${plural(famSize(),"особу","особи","осіб")}</div>
   <div class="row wrap" style="gap:8px;margin-top:10px"><button class="btn ol" id="m-auto">✨ Заповнити тиждень</button><button class="btn ol" id="m-auto2">🥗 Здоровий тиждень</button><button class="btn" id="m-shop">🛒 Список покупок</button></div><button class="btn sm sec" style="margin-top:8px" id="m-clr">Очистити тиждень</button></div>`;
  $("v-menu").innerHTML=h;
  $("mw-p").onclick=()=>{mWeek--;mDay="";RENDER.menu()};$("mw-n").onclick=()=>{mWeek++;mDay="";RENDER.menu()};
  $("v-menu").querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{mDay=b.dataset.d;RENDER.menu()});
  $("v-menu").querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>pickMeal(mDay,b.dataset.add));
  $("v-menu").querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{const [k,i]=b.dataset.rm.split(":");S.menu[mDay][k].splice(+i,1);save();RENDER.menu()});
  if($("m-healthy"))$("m-healthy").onclick=()=>healthyWeek(days);
  $("m-norm").onclick=()=>{const i=mainMemberIdx();openNorm(i>=0?i:null)};
  $("m-auto").onclick=()=>autoWeek(days);$("m-auto2").onclick=()=>healthyWeek(days);$("m-shop").onclick=()=>menuToShop(days);
  $("m-clr").onclick=()=>{if(!confirm("Очистити меню цього тижня?"))return;days.forEach(d=>delete S.menu[d]);save();RENDER.menu()}};
const MEAL_CATS={b:["breakfast"],l:["soup","main"],d:["main","salad"]};
function pickMeal(day,k){let q="";const draw=()=>{const L=RECIPES.filter(r=>r.c!=="preserve"&&(q?r.n.toLowerCase().includes(q):MEAL_CATS[k].includes(r.c)||S.favs.includes(r.id))).sort((a,b)=>(usesExpiring(b)-usesExpiring(a))||(recipeMatch(b).pct-recipeMatch(a).pct));
   $("pm-l").innerHTML=L.slice(0,40).map(r=>{const mt=recipeMatch(r);return `<div class="rc" data-r="${r.id}"><div class="em" style="width:44px;height:44px;font-size:24px">${r.e}</div><div class="grow"><b>${esc(r.n)}</b><div class="meta"><span>⏱ ${r.t} хв</span>${S.fridge.length?`<span class="pill ${mt.pct===100?"ol":"grey"}">є ${mt.have}/${mt.need}</span>`:""}${usesExpiring(r)?`<span class="pill red">⏰ рятує продукти</span>`:""}</div></div></div>`}).join("")||`<div class="empty">Нічого не знайдено</div>`;
   $("pm-l").querySelectorAll("[data-r]").forEach(el=>el.onclick=()=>{S.menu[day]=S.menu[day]||{};(S.menu[day][k]=S.menu[day][k]||[]).push(el.dataset.r);save();closeSheet();toast("Додано в меню");refresh()})};
  openSheet(`${MEALS[k]}, ${fmtD(day)}`,`<input id="pm-q" placeholder="🔍 Пошук страви"><div id="pm-l" style="margin-top:10px"></div>`);$("pm-q").oninput=e=>{q=e.target.value.trim().toLowerCase();draw()};draw()}
function planRecipe(id){const r=REC(id);const days=weekDays(0).concat(weekDays(1)).filter(d=>d>=today()).slice(0,8);
  openSheet("Додати в меню: "+r.n,`<label class="f">День</label><select id="pr-d">${days.map(d=>`<option value="${d}">${WDL[new Date(parseYmd(d)).getDay()]}, ${fmtD(d)}</option>`).join("")}</select><label class="f">Прийом їжі</label><select id="pr-k">${Object.entries(MEALS).map(([k,v])=>`<option value="${k}" ${MEAL_CATS[k].includes(r.c)?"selected":""}>${v}</option>`).join("")}</select><button class="btn full" style="margin-top:14px" id="pr-ok">Додати</button>`);
  $("pr-ok").onclick=()=>{const d=$("pr-d").value,k=$("pr-k").value;S.menu[d]=S.menu[d]||{};(S.menu[d][k]=S.menu[d][k]||[]).push(id);save();closeSheet();toast("Додано в меню");refresh()}}
function autoWeek(days){const used=new Set(days.flatMap(d=>Object.values(S.menu[d]||{}).flat()));let n=0;
  const okRec=r=>!excludedIn(r).length;
  const pick=(cats,avoid)=>{const L=RECIPES.filter(r=>cats.includes(r.c)&&okRec(r)&&!used.has(r.id)&&!avoid.includes(r.id));if(!L.length)return null;
    L.forEach(r=>r._s=(usesExpiring(r)?50:0)+recipeMatch(r).pct*0.3+(S.favs.includes(r.id)?20:0)+Math.random()*25);L.sort((a,b)=>b._s-a._s);return L[0]};
  let lastSoup=null;
  for(const d of days){if(d<today())continue;S.menu[d]=S.menu[d]||{};const m=S.menu[d];
    if(!(m.b||[]).length){const r=pick(["breakfast"],[]);if(r){m.b=[r.id];used.add(r.id);n++}}
    if(!(m.l||[]).length){let r;if(lastSoup&&Math.random()<0.6)r=REC(lastSoup);else{r=pick(["soup"],[]);if(r){used.add(r.id);lastSoup=r.id}}const r2=pick(["main"],[]);m.l=[r&&r.id,r2&&r2.id].filter(Boolean);if(r2)used.add(r2.id);n++}
    if(!(m.d||[]).length){const r=pick(["main","salad"],[]);if(r){m.d=[r.id];used.add(r.id);n++}}}
  save();RENDER.menu();toast(n?"Меню заповнено — перегляньте і змініть, що треба":"Тиждень уже заповнено")}
function menuToShop(days){const need={};const from=days.filter(d=>d>=today());
  const once=new Set();
  for(const d of from)for(const ids of Object.values(S.menu[d]||{}))for(const id of ids||[]){const r=REC(id);if(!r)continue;if(r.c==="soup"){if(once.has(id))continue;once.add(id)}const k=defaultServ(r)/r.sv;for(const [pid,q] of r.ing){if(!q||isStaple(pid))continue;need[pid]=(need[pid]||0)+q*k}}
  let n=0;for(const [pid,q] of Object.entries(need)){const inList=S.shop.filter(x=>x.pid===pid&&!x.done).reduce((a,x)=>a+x.qty,0);const left=q-fridgeQty(pid)-inList;if(left>0.01){addShop(pid,left,"меню");n++}}
  save();toast(n?`Додано в покупки: ${n}`:"Усе потрібне вже є вдома або в списку");if(n)go("shop")}
/* ---------- Покупки ---------- */
function roundBuy(pid,q){const P=PROD[pid];if(!P)return q;if(P.u==="шт")return Math.ceil(q);return Math.ceil(q/50)*50}
function addShop(pid,q,src){const P=PROD[pid];const ex=S.shop.find(x=>x.pid===pid&&!x.done);if(ex){ex.qty=roundBuy(pid,ex.qty+q);return}
  S.shop.push({id:uid(),pid,n:P?P.n:pid,e:P?P.e:"📦",qty:roundBuy(pid,q),u:P?P.u:"шт",sec:P?P.s:"other",done:false,src:src||""})}
function itemCost(x){if(x.price!=null&&x.price!=="")return +x.price;return x.pid?costOf(x.pid,x.qty):0}
function monthSpent(m){const k=m||today().slice(0,7);return S.spent.filter(s=>s.date.startsWith(k)).reduce((a,s)=>a+s.sum,0)}
function budgetBar(spent){const b=+S.budget||0;if(!b)return "";const p=Math.min(100,spent/b*100);return `<div class="small" style="margin-top:8px">Витрачено цього місяця: <b>${money(spent)}</b> з ${money(b)}</div><div class="bar ${spent>b?"over":""}" style="margin-top:4px"><i style="width:${p}%"></i></div>`}
RENDER.shop=function(){const L=S.shop;const open=L.filter(x=>!x.done),done=L.filter(x=>x.done);const tot=open.reduce((a,x)=>a+itemCost(x),0),dtot=done.reduce((a,x)=>a+itemCost(x),0);
  let h=`<div class="card"><div class="row"><div class="grow"><div class="small">До купівлі: <b>${open.length}</b> · ≈ <b>${money(tot)}</b></div>${done.length?`<div class="tiny mute">У кошику: ${done.length} · ≈ ${money(dtot)}</div>`:""}</div><button class="btn sm" onclick="addShopItem()">＋ Додати</button></div>${budgetBar(monthSpent())}</div>`;
  if(!L.length)h+=`<div class="card empty">Список порожній.<br>Додайте продукти вручну або сформуйте список з меню на тиждень.<div style="margin-top:12px"><button class="btn sm ol" onclick="go('menu')">📅 До меню</button></div></div>`;
  for(const [sk,sn] of Object.entries(SECTIONS)){const g=open.filter(x=>x.sec===sk);if(!g.length)continue;h+=`<div class="card"><h2 style="font-size:14px">${sn}</h2>${g.map(shopRow).join("")}</div>`}
  if(done.length)h+=`<div class="card"><h2 style="font-size:14px">✅ У кошику</h2>${done.map(shopRow).join("")}<button class="btn ol full" style="margin-top:10px" id="sh-fin">Покупки завершено</button></div>`;
  h+=`<div class="card"><h2>💰 Бюджет на продукти</h2><div class="row"><label class="small grow">Місячний бюджет, грн</label><input id="bud" type="number" value="${S.budget||""}" style="width:130px"></div>
   <h3>Витрати за місяцями</h3>${spendHistory()}<button class="btn sm sec" style="margin-top:8px" onclick="addSpent()">＋ Записати витрату вручну</button></div>
   ${L.length?`<button class="btn sm sec full" id="sh-clr">Очистити список</button>`:""}<div class="disc">Ціни орієнтовні. Натисніть на товар, щоб вказати ціну вашого магазину — застосунок її запам'ятає.</div>`;
  $("v-shop").innerHTML=h;
  $("v-shop").querySelectorAll("[data-chk]").forEach(c=>c.onchange=e=>{const x=S.shop.find(i=>i.id===c.dataset.chk);x.done=e.target.checked;save();RENDER.shop()});
  $("v-shop").querySelectorAll("[data-si]").forEach(el=>el.onclick=()=>editShop(el.dataset.si));
  $("bud").onchange=e=>{S.budget=+e.target.value||0;save()};
  if($("sh-fin"))$("sh-fin").onclick=finishShop;if($("sh-clr"))$("sh-clr").onclick=()=>{if(confirm("Очистити весь список покупок?")){S.shop=[];save();RENDER.shop()}}};
function shopRow(x){return `<div class="li ${x.done?"done":""}"><input type="checkbox" data-chk="${x.id}" ${x.done?"checked":""}><span class="e">${x.e}</span><div class="grow" data-si="${x.id}"><b>${esc(x.n)}</b><div class="tiny mute">${fmtQty(x.pid,x.qty,x.u)}${x.src?" · "+esc(x.src):""}</div></div><span class="small" data-si="${x.id}">${itemCost(x)?money(itemCost(x)):""}</span></div>`}
function addShopItem(){openSheet("Додати в покупки",`<div><label class="f">Товар</label><input id="as-n" placeholder="Молоко, хліб, засіб для посуду…" autocomplete="off"></div><div class="grid2"><div><label class="f">Кількість</label><input id="as-q" type="number" step="any"></div><div><label class="f">Одиниця</label><select id="as-u"><option>шт</option><option>г</option><option>мл</option></select></div></div><button class="btn full" style="margin-top:14px" id="as-ok">Додати</button>`);
  let pid=null;prodAC("as-n",p=>{pid=p;const P=PROD[p];$("as-u").value=P.u;$("as-q").value=P.u==="шт"?1:P.u==="мл"?1000:1000});
  $("as-ok").onclick=()=>{const n=$("as-n").value.trim();if(!n)return;if(!pid)pid=findProd(n);const q=+String($("as-q").value).replace(",",".")||1;
    if(pid&&PROD[pid].n.toLowerCase()===n.toLowerCase()||pid&&PROD[pid].n===n)addShop(pid,q,"");else S.shop.push({id:uid(),pid:null,n,e:"📦",qty:q,u:$("as-u").value,sec:"other",done:false});
    save();closeSheet();refresh()}}
function editShop(id){const x=S.shop.find(i=>i.id===id);if(!x)return;const P=x.pid&&PROD[x.pid];
  openSheet(x.n,`<div class="grid2"><div><label class="f">Кількість (${x.u})</label><input id="es-q" type="number" step="any" value="${x.qty}"></div><div><label class="f">Ціна в чеку, грн</label><input id="es-p" type="number" step="any" value="${x.price??""}" placeholder="≈ ${Math.round(itemCost({...x,price:null}))}"></div></div>
   ${P?`<label class="f">Ціна за ${P.u==="шт"?"1 "+(UNITNAME[x.pid]||"шт"):P.u==="г"?"1 кг":"1 л"} у вашому магазині</label><input id="es-up" type="number" step="any" value="${price(x.pid)}"><div class="tiny mute">Запам'ятається для всіх розрахунків вартості.</div>`:""}
   <div class="grid2" style="margin-top:14px"><button class="btn" id="es-s">Зберегти</button><button class="btn sec" id="es-d">🗑 Видалити</button></div>`);
  $("es-s").onclick=()=>{x.qty=+String($("es-q").value).replace(",",".")||x.qty;const p=$("es-p").value;x.price=p===""?null:+p;if(P&&$("es-up").value!==""){const v=+$("es-up").value;if(v!==P.p)S.prices[x.pid]=v;else delete S.prices[x.pid]}save();closeSheet();refresh()};
  $("es-d").onclick=()=>{S.shop=S.shop.filter(i=>i.id!==id);save();closeSheet();refresh()}}
function finishShop(){const done=S.shop.filter(x=>x.done),est=Math.round(done.reduce((a,x)=>a+itemCost(x),0));const toFr=done.filter(x=>x.pid&&PROD[x.pid]&&!["home"].includes(PROD[x.pid].s));
  openSheet("Покупки завершено",`<label class="f">Сума за чеком, грн</label><input id="fs-sum" type="number" value="${est}"><div class="tiny mute">Розрахункова сума ≈ ${money(est)}. Вкажіть фактичну — так бюджет буде точним.</div>
   ${toFr.length?`<label class="row small" style="margin-top:12px;gap:8px"><input type="checkbox" id="fs-fr" checked> Додати продукти в холодильник (${toFr.length}) з автоматичними термінами придатності</label>`:""}
   <button class="btn full" style="margin-top:14px" id="fs-ok">Готово</button>`);
  $("fs-ok").onclick=()=>{const sum=+$("fs-sum").value||0;if(sum)S.spent.push({date:today(),sum,note:`${done.length} поз.`});
    if($("fs-fr")&&$("fs-fr").checked)for(const x of toFr){const P=PROD[x.pid];S.fridge.push({id:uid(),pid:x.pid,n:P.n,e:P.e,qty:x.qty,u:P.u,pl:P.pl,exp:ymd(Date.now()+P.d*DAY),added:today()})}
    S.shop=S.shop.filter(x=>!x.done);save();closeSheet();toast("Збережено 👍");refresh()}}
function spendHistory(){const m={};S.spent.forEach(s=>{const k=s.date.slice(0,7);m[k]=(m[k]||0)+s.sum});const ks=Object.keys(m).sort().reverse().slice(0,6);
  if(!ks.length)return `<div class="small mute">Ще немає записів. Після «Покупки завершено» сума потрапить сюди.</div>`;const mx=Math.max(...ks.map(k=>m[k]),+S.budget||0);
  return ks.map(k=>{const [y,mm]=k.split("-");return `<div class="row small" style="margin:6px 0"><span style="width:88px">${MONN[+mm-1]} ${y.slice(2)}</span><div class="bar grow ${S.budget&&m[k]>S.budget?"over":""}"><i style="width:${m[k]/mx*100}%"></i></div><b style="width:90px;text-align:right">${money(m[k])}</b></div>`}).join("")}
function addSpent(){openSheet("Записати витрату",`<label class="f">Сума, грн</label><input id="ad-s" type="number"><label class="f">Дата</label><input id="ad-d" type="date" value="${today()}"><label class="f">Примітка</label><input id="ad-n" placeholder="Ринок, АТБ…"><button class="btn full" style="margin-top:14px" id="ad-ok">Зберегти</button>`);
  $("ad-ok").onclick=()=>{const s=+$("ad-s").value;if(!s)return;S.spent.push({date:$("ad-d").value||today(),sum:s,note:$("ad-n").value});save();closeSheet();refresh()}}
/* ---------- Господарство ---------- */
function choreKey(c){return c[0]+":"+c[1]}
function choreDueDays(c){return {d:1,w:7,m:30,s:90}[c[0]]}
function choresDue(){const m=new Date().getMonth()+1;return CHORES.filter(c=>{if(c[0]==="s"&&!(c[2]||"").split(",").map(Number).includes(m))return false;const last=S.chores[choreKey(c)];if(!last)return c[0]!=="s"||true;return daysTo(last)*-1>=choreDueDays(c)})}
function choreRow(c){const last=S.chores[choreKey(c)];return `<label class="li" style="cursor:pointer"><input type="checkbox" data-ch="${esc(choreKey(c))}" ${last&&-daysTo(last)<choreDueDays(c)?"checked":""}><div class="grow"><b style="font-weight:700">${esc(c[1])}</b><div class="tiny mute">${CHORE_PER[c[0]]}${last?` · востаннє ${fmtD(last)}`:""}</div></div></label>`}
function bindChores(root){root.querySelectorAll("[data-ch]").forEach(c=>c.onchange=e=>{const k=c.dataset.ch;if(e.target.checked)S.chores[k]=today();else delete S.chores[k];save();if(curView==="home"&&!$("sheet").classList.contains("on"))setTimeout(()=>RENDER.home(),300)})}
function openHouse(tab){tab=tab||"chores";const m=new Date().getMonth();
  const tabs=`<div class="chips"><button class="${tab==="chores"?"on":""}" data-ht="chores">🧹 Справи</button><button class="${tab==="season"?"on":""}" data-ht="season">🫙 Сезон і заготовки</button></div>`;
  let h=tabs;
  if(tab==="chores"){for(const [k,n] of Object.entries(CHORE_PER)){const L=CHORES.filter(c=>c[0]===k);h+=`<div class="card"><h2>${n}</h2>${L.map(c=>{const inSeason=k!=="s"||(c[2]||"").split(",").map(Number).includes(m+1);return inSeason?choreRow(c):`<div class="li" style="opacity:.5"><span class="e">🗓</span><div class="grow">${esc(c[1])}<div class="tiny mute">місяці: ${(c[2]||"").split(",").map(x=>MONN[+x-1].toLowerCase()).join(", ")}</div></div></div>`}).join("")}</div>`}}
  else{h+=SEASON.map((s,i)=>`<div class="card" ${i===m?`style="border-color:var(--acc);box-shadow:0 0 0 2px var(--acc-soft)"`:""}><h2>${s.m}${i===m?` <span class="pill">зараз</span>`:""}</h2><div class="small"><b>Сезонні продукти:</b> ${s.prod}.</div><div class="small" style="margin-top:4px">${s.pres}</div><div class="chips" style="margin-top:6px">${s.rec.map(id=>REC(id)?`<button data-or="${id}">${REC(id).e} ${esc(REC(id).n)}</button>`:"").join("")}</div></div>`).join("");
    h+=`<div class="card"><h2>🫙 Усі рецепти заготовок</h2>${RECIPES.filter(r=>r.c==="preserve").map(r=>`<div class="li" data-or="${r.id}"><span class="e">${r.e}</span><div class="grow"><b style="font-weight:700">${esc(r.n)}</b><div class="tiny mute">${esc(r.tags.join(", "))}</div></div></div>`).join("")}</div>`}
  openSheet("Домашнє господарство",h);
  $("sh-b").querySelectorAll("[data-ht]").forEach(b=>b.onclick=()=>openHouse(b.dataset.ht));
  $("sh-b").querySelectorAll("[data-or]").forEach(b=>b.onclick=()=>openRecipe(b.dataset.or));
  bindChores($("sh-b"))}
/* ---------- Сім'я і налаштування ---------- */
function openFamily(){const M=S.family.members||[];
  openSheet("Моя сім'я",`<div class="card"><label class="f">Як до вас звертатися</label><input id="fm-name" value="${esc(S.name||"")}" placeholder="Ім'я">
   <label class="f">Скільки людей зазвичай їсть (порції за замовчуванням)</label><div class="stepper"><button id="fm-m">−</button><span id="fm-s">${famSize()}</span><button id="fm-p">+</button></div></div>
   <div class="card"><h2>👨‍👩‍👧 Члени сім'ї та вподобання</h2><div class="small mute">Вкажіть, хто чого не їсть (алергія, дієта, «не любить») — рецепти з цими продуктами позначатимуться ⚠, а автоменю їх оминатиме.</div>
   <div id="fm-list">${M.map((m,i)=>{const n=calcNorm(m);return `<div class="li"><div class="grow"><b>${esc(m.name)}</b><div class="tiny mute">не їсть: ${esc(m.excl||"—")}${n?` · норма ${n.goal} ккал`:""}</div></div><button class="btn sm sec" data-nrm="${i}">🔥</button><button class="x" data-del="${i}">✕</button></div>`}).join("")}</div>
   <div class="grid2" style="margin-top:8px"><input id="fm-mn" placeholder="Ім'я"><input id="fm-mx" placeholder="Не їсть: цибуля, гриби"></div><button class="btn sm sec" style="margin-top:8px" id="fm-add">＋ Додати</button> <button class="btn sm sec" style="margin-top:8px" id="fm-norm">🔥 Норма калорій</button></div>
   <div class="card"><h2>🧂 Базові запаси</h2><div class="small mute">Ці продукти вважаються завжди наявними — їх не додаватиме в покупки з меню.</div><div class="chips" style="flex-wrap:wrap">${["salt","sugar","oil","flour","blackpepper","peppercorn","bayleaf","soda","vinegar","paprika","cumin","cinnamon","vanilla","bakingpowder","starch","herbsdry","clove","citric","water"].map(p=>`<button class="${S.staples.includes(p)?"on":""}" data-st="${p}">${PROD[p].e} ${PROD[p].n}</button>`).join("")}</div></div>
   <button class="btn full" id="fm-ok">Зберегти</button>`);
  let sz=famSize();$("fm-m").onclick=()=>{sz=Math.max(1,sz-1);$("fm-s").textContent=sz};$("fm-p").onclick=()=>{sz=Math.min(20,sz+1);$("fm-s").textContent=sz};
  $("sh-b").querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>{const p=b.dataset.st;S.staples=S.staples.includes(p)?S.staples.filter(x=>x!==p):[...S.staples,p];b.classList.toggle("on")});
  $("sh-b").querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{S.family.members.splice(+b.dataset.del,1);save();openFamily()});
  $("sh-b").querySelectorAll("[data-nrm]").forEach(b=>b.onclick=()=>openNorm(+b.dataset.nrm));$("fm-norm").onclick=()=>openNorm(null);
  $("fm-add").onclick=()=>{const n=$("fm-mn").value.trim();if(!n)return;S.family.members=M.concat([{name:n,excl:$("fm-mx").value.trim()}]);S.family.size=sz;S.name=$("fm-name").value.trim();save();openFamily()};
  $("fm-ok").onclick=()=>{S.family.size=sz;S.name=$("fm-name").value.trim();save();closeSheet();toast("Збережено");refresh()}}
function openMenu(){openSheet("Меню",`<div class="tiles" style="grid-template-columns:1fr 1fr"><div class="tile" onclick="openHouse('chores')"><i>🧹</i>Господарство</div><div class="tile" onclick="openHouse('season')"><i>🫙</i>Сезон і заготовки</div><div class="tile" onclick="openFamily()"><i>👨‍👩‍👧</i>Моя сім'я</div><div class="tile" onclick="openNorm(mainMemberIdx()>=0?mainMemberIdx():null)"><i>🔥</i>Норма калорій</div><div class="tile" onclick="openBio()"><i>🧬</i>Біологічний вік</div><div class="tile" onclick="openAI()"><i>🤖</i>Розумні функції (ШІ)</div><div class="tile" onclick="openBackup()"><i>💾</i>Резервна копія</div><div class="tile" onclick="openAbout()"><i>ℹ️</i>Про застосунок</div></div>`)}
$("b-menu").onclick=openMenu;
function openBackup(){const data=JSON.stringify({v:1,app:"hospodynia",date:today(),S,key:undefined});
  openSheet("Резервна копія",`<p class="small">Усі ваші дані (холодильник, меню, покупки, свої рецепти, щоденні справи) зберігаються лише на цьому телефоні. Зробіть копію, щоб перенести їх на інший телефон або не втратити при перевстановленні.</p>
   <div class="grid2"><button class="btn" id="bk-copy">📋 Копіювати</button><button class="btn sec" id="bk-dl">⬇ Файлом</button></div>
   <label class="f" style="margin-top:16px">Відновити: вставте скопійований текст резервної копії</label><textarea id="bk-in" rows="4" placeholder='{"v":1,"app":"hospodynia",…}'></textarea><div class="row wrap" style="gap:8px;margin-top:8px"><button class="btn sec" id="bk-res">Відновити</button><span class="btn sec fbtn">📂 З файлу<input type="file" id="bk-file" accept=".json,application/json,text/plain"></span></div>
   <div class="tiny mute" style="margin-top:8px">Обсяг: ${Math.round(data.length/1024)} КБ${Object.keys(S.photos).length?` (з них фото рецептів — ${Object.keys(S.photos).length})`:""}.</div>`);
  $("bk-copy").onclick=async()=>{try{await navigator.clipboard.writeText(data);toast("Скопійовано — збережіть у нотатках або надішліть собі")}catch(e){$("bk-in").value=data;$("bk-in").select();try{document.execCommand("copy");toast("Скопійовано")}catch(e2){toast("Виділіть текст і скопіюйте вручну")}}};
  $("bk-dl").onclick=()=>{try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));a.download=`hospodynia-${today()}.json`;document.body.appendChild(a);a.click();a.remove()}catch(e){toast("Збереження файлом недоступне — скористайтеся «Копіювати»")}};
  const restore=txt=>{try{const o=JSON.parse(txt);if(o.app!=="hospodynia"||!o.S)throw 0;if(!confirm("Замінити всі поточні дані резервною копією?"))return;S=Object.assign({},DEF,o.S);save();loadRecipes();closeSheet();toast("Дані відновлено");refresh()}catch(e){toast("Це не резервна копія «Господині 365»")}};
  $("bk-res").onclick=()=>restore($("bk-in").value);$("bk-file").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>restore(r.result);r.readAsText(f)}}
function openAbout(){openSheet("Про застосунок",`<button class="btn" style="width:100%;margin-bottom:12px" onclick="bkUI()">💾 Резервна копія даних</button><button class="btn ol" style="width:100%;margin-bottom:12px" onclick="openPaywall()">👑 Господиня Преміум</button><div class="hl">🏡</div><div class="card" style="margin-top:12px"><h2>Господиня 365</h2><p class="small">Помічник для дому: ${RECIPES_RAW.length} українських рецептів із перерахунком порцій і вартості, холодильник з термінами придатності, меню на тиждень з автоматичним списком покупок, бюджет, заготовки за сезонами і домашні справи.</p>
   <p class="small"><b>Автор:</b> Богдан Венник — лікар медицини невідкладних станів вищої категорії, стаж у системі ЕМД 28 років, розробник медичних мобільних додатків.</p>
   <p class="small">Усі дані зберігаються лише на вашому пристрої. Ціни продуктів орієнтовні — змінюйте їх під свій магазин у «Покупках».</p><p class="tiny mute">Версія 1.0 · ${today().slice(0,4)}</p></div>`)}
/* ---------- ШІ: фото продуктів ---------- */
const AI_KEY="hosp-ai-key";
function openAI(){const k=store.get(AI_KEY,"");
  openSheet("Розумні функції (ШІ)",`<p class="small">Розпізнавання продуктів на фото холодильника працює через штучний інтелект Claude. Для цього потрібен власний ключ Anthropic API — він зберігається лише на цьому телефоні.</p>
   <div class="card"><b>Як отримати ключ</b><ol class="small" style="padding-left:18px;margin:6px 0"><li>Зайдіть на console.anthropic.com і зареєструйтеся.</li><li>Поповніть баланс (від $5).</li><li>У розділі «API Keys» створіть ключ і скопіюйте його.</li></ol><div class="tiny mute">Одне фото коштує приблизно 1–3 центи.</div></div>
   <label class="f">Ключ API</label><input id="ai-k" type="password" value="${esc(k)}" placeholder="sk-ant-…"><div class="grid2" style="margin-top:12px"><button class="btn" id="ai-s">Зберегти</button><button class="btn sec" id="ai-d">Видалити ключ</button></div>`);
  $("ai-s").onclick=()=>{store.set(AI_KEY,$("ai-k").value.trim());toast("Ключ збережено");closeSheet()};$("ai-d").onclick=()=>{localStorage.removeItem(AI_KEY);toast("Ключ видалено");closeSheet()}}
const CLAUDE_PROMPT="Ти — помічник господині. Я прикріплю фото холодильника, полиці або покупок. Перелічи всі продукти, які впевнено бачиш, і оціни приблизну кількість. Відповідь дай ОДНИМ блоком коду без пояснень: перший рядок — #Господиня365, далі кожен продукт з нового рядка у форматі: назва; кількість; одиниця (г, мл або шт); місце (холодильник, морозилка або комора). Приклад:\n#Господиня365\nМолоко; 1000; мл; холодильник\nЯйця; 6; шт; холодильник";
function aiPhoto(){const k=store.get(AI_KEY,"");
  openSheet("Продукти з фото",`<div class="card" style="border-color:var(--ol)"><h2>🆓 Безкоштовно через Claude</h2>
   <ol class="small" style="padding-left:18px;margin:4px 0 10px"><li>Натисніть «Відкрити Claude» — завдання вже буде готове (воно також скопійоване).</li><li>Прикріпіть фото продуктів і надішліть.</li><li>Скопіюйте відповідь Claude і поверніться сюди.</li><li>Натисніть «Вставити результат».</li></ol>
   <div class="grid2"><a class="btn ol" id="cl-open" href="https://claude.ai/new?q=${encodeURIComponent(CLAUDE_PROMPT)}" target="_blank" rel="noopener" style="text-decoration:none;text-align:center">🤖 Відкрити Claude</a><button class="btn sec" id="cl-paste">📋 Вставити результат</button></div>
   <div class="tiny mute" style="margin-top:8px">Потрібен лише безкоштовний акаунт Claude. Якщо поле повідомлення в Claude порожнє — вставте завдання (довге натискання → Вставити).</div></div>
   <div class="card"><h2>⚡ В один дотик (власний ключ ШІ)</h2>
   ${k?`<div class="small mute">Ключ налаштовано. Сфотографуйте — і продукти розпізнаються одразу.</div>`:`<div class="small mute">Потрібен платний ключ Anthropic API (≈1–3 центи за фото). <a href="#" id="ai-set">Налаштувати →</a></div>`}
   <div class="grid2" style="margin-top:10px"><span class="btn fbtn ${k?"":"sec"}">📷 Камера<input type="file" accept="image/*" capture="environment" id="ai-cam"></span><span class="btn sec fbtn">🖼 З галереї<input type="file" accept="image/*" multiple id="ai-gal"></span></div></div><div id="ai-r"></div>`);
  $("cl-open").onclick=()=>{copyTxt(CLAUDE_PROMPT)};
  $("cl-paste").onclick=pasteClaude;
  if($("ai-set"))$("ai-set").onclick=e=>{e.preventDefault();openAI()};
  const go_=async files=>{if(!files||!files.length)return;if(!store.get(AI_KEY,"")){openAI();return}
    $("ai-r").innerHTML=`<div class="empty">⏳ Розпізнаю продукти…</div>`;
    try{const imgs=[];for(const f of [...files].slice(0,4))imgs.push(await shrink(f,1280,.8));const items=await aiRecognize(imgs);showAIResult(items,imgs[0])}catch(e){$("ai-r").innerHTML=`<div class="card" style="background:var(--red-soft)">Не вдалося розпізнати: ${esc(e.message||e)}</div>`}};
  $("ai-cam").onchange=e=>go_(e.target.files);$("ai-gal").onchange=e=>go_(e.target.files)}
async function copyTxt(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const ta=document.createElement("textarea");ta.value=t;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand("copy")}catch(e2){}ta.remove();return ok}}
function parseClaude(txt){const PL_={"холодильник":"f","морозилка":"z","морозильник":"z","комора":"p","шафа":"p"};const out=[];
  String(txt||"").replace(/```[a-z]*/gi,"").split(/\r?\n/).map(l=>l.trim().replace(/^[-•*\d.)\s]+/,"")).filter(l=>l&&!l.startsWith("#")).forEach(l=>{const a=l.split(/\s*[;|]\s*/);if(a.length<2)return;
    const name=a[0].replace(/[*_`]/g,"").trim();if(!name||name.length>60)return;const qty=parseFloat(String(a[1]||"").replace(",","."))||1;let u=(a[2]||"").toLowerCase().trim();u=u.startsWith("г")?"г":u.startsWith("м")?"мл":u.startsWith("к")?"г":u.startsWith("л")?"мл":"шт";
    const q=(a[2]||"").toLowerCase().startsWith("кг")||(a[2]||"").toLowerCase().startsWith("л")?qty*1000:qty;const pl=PL_[(a[3]||"").toLowerCase().trim()]||null;out.push({id:null,name,qty:q,unit:u,place:pl})});
  return out}
function pasteClaude(){openSheet("Вставити результат з Claude",`<p class="small">Скопіюйте відповідь Claude (кнопка «Копіювати» під блоком коду) і вставте сюди.</p><textarea id="pc-t" rows="8" placeholder="#Господиня365&#10;Молоко; 1000; мл; холодильник"></textarea>
   <div class="row wrap" style="gap:8px;margin-top:10px"><button class="btn" id="pc-ok">Розпізнати список</button>${navigator.clipboard&&navigator.clipboard.readText?`<button class="btn sec" id="pc-cb">📋 З буфера</button>`:""}</div><div id="ai-r" style="margin-top:12px"></div>`);
  const run=()=>{const items=parseClaude($("pc-t").value);if(!items.length){toast("Не бачу списку продуктів — скопіюйте всю відповідь Claude");return}showAIResult(items,null)};
  $("pc-ok").onclick=run;if($("pc-cb"))$("pc-cb").onclick=async()=>{try{$("pc-t").value=await navigator.clipboard.readText();run()}catch(e){toast("Вставте вручну: довге натискання → Вставити")}}}
async function aiRecognize(imgs){const key=store.get(AI_KEY,"");const cat=Object.values(PROD).filter(p=>p.s!=="home").map(p=>`${p.id}=${p.n}`).join("; ");
  const prompt=`Ти — помічник господині. На фото — продукти (холодильник, полиця або покупки). Перелічи всі продукти, які впевнено бачиш. Для кожного оцінки приблизну кількість. Використовуй каталог, якщо продукт є в ньому (поле id), інакше id = null.\nКаталог: ${cat}\nВідповідай ЛИШЕ JSON без пояснень: {"items":[{"id":"…або null","name":"назва українською","qty":число,"unit":"г|мл|шт","place":"f|z|p"}]}. place: f — холодильник, z — морозилка, p — комора. Для яєць — шт; для рідин — мл; для решти — г, якщо не штучне.`;
  const content=imgs.map(u=>({type:"image",source:{type:"base64",media_type:"image/jpeg",data:u.split(",")[1]}})).concat([{type:"text",text:prompt}]);
  const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":key,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:"claude-sonnet-5-5",max_tokens:2000,messages:[{role:"user",content}]})});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(r.status===401?"невірний ключ API":r.status===429?"забагато запитів, спробуйте за хвилину":(j.error&&j.error.message)||("помилка "+r.status));
  const txt=(j.content||[]).map(c=>c.text||"").join("");const m=txt.match(/\{[\s\S]*\}/);if(!m)throw new Error("незрозуміла відповідь");return (JSON.parse(m[0]).items||[]).filter(x=>x&&x.name)}
function showAIResult(items,img){if(!items.length){$("ai-r").innerHTML=`<div class="empty">Продуктів не розпізнано. Спробуйте ближче і при кращому освітленні.</div>`;return}
  const L=items.map(x=>{const pid=x.id&&PROD[x.id]?x.id:findProd(x.name);const P=pid&&PROD[pid];return {pid,n:P?P.n:x.name,e:P?P.e:"📦",qty:+x.qty||1,u:P?P.u:(["г","мл","шт"].includes(x.unit)?x.unit:"шт"),pl:["f","z","p"].includes(x.place)?x.place:(P?P.pl:"f")}});
  $("ai-r").innerHTML=`${img?`<img class="photo" src="${img}">`:""}<div class="card" style="margin-top:10px"><h2>Розпізнано: ${L.length}</h2><div class="tiny mute">Зніміть позначки з того, що не треба додавати.</div>${L.map((x,i)=>`<label class="li"><input type="checkbox" data-ai="${i}" checked><span class="e">${x.e}</span><div class="grow"><b>${esc(x.n)}</b><div class="tiny mute">≈ ${fmtQty(x.pid,x.qty,x.u)} · ${PLACES[x.pl]}</div></div></label>`).join("")}
   <button class="btn full" style="margin-top:10px" id="ai-add">Додати в холодильник</button></div>`;
  $("ai-add").onclick=()=>{let n=0;$("ai-r").querySelectorAll("[data-ai]").forEach(c=>{if(!c.checked)return;const x=L[+c.dataset.ai];const P=x.pid&&PROD[x.pid];S.fridge.push({id:uid(),pid:x.pid||null,n:x.n,e:x.e,qty:x.qty,u:x.u,pl:x.pl,exp:P?expFor(x.pid,x.pl):"",added:today()});n++});
    save();closeSheet();toast(`Додано: ${n}. Ось що можна приготувати 👇`);kFilter="fridge";kCat="all";kQuery="";go("kitchen")}}
/* ---------- Старт ---------- */
if(S.custom)Object.assign(PROD,S.custom);
badges();go("home");
setInterval(()=>{if(curView==="home"&&!$("sheet").classList.contains("on"))RENDER.home()},10*60000);
