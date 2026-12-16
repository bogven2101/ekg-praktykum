/* ===== Точковий масаж, акупресура, шиацу: рецепти самомасажу + таймер ===== */
const AC_RX=[
 {id:"head",e:"🤕",t:"Головний біль напруги",m:"s",p:[["GB20",90],["EX-HN5",60],["LI4",60],["LR3",60]],n:"Біль «обручем», напруження шиї й плечей.",w:"LI4 — не під час вагітності.",red:"Раптовий найсильніший у житті біль, біль з гарячкою й ригідністю потилиці, після травми, з порушенням мови, зору чи слабкістю в кінцівках — негайно 103."},
 {id:"nausea",e:"🤢",t:"Нудота, заколисування",m:"s",p:[["PC6",120],["ST36",60]],n:"PC6 — найкраще досліджена точка акупресури: є докази зменшення нудоти (післяопераційної, при хіміотерапії, у вагітних). Можна носити браслет з кулькою на PC6.",w:"",red:"Блювання з кров'ю, сильний біль у животі, ознаки зневоднення — до лікаря."},
 {id:"sleep",e:"😴",t:"Безсоння",m:"s",p:[["GV29",90],["HT7",90],["PC6",60],["SP6",60]],n:"Виконувати за 30–60 хв до сну, повільно, з глибоким видихом під час натискання.",w:"SP6 — не під час вагітності.",red:""},
 {id:"stress",e:"😮‍💨",t:"Стрес, тривога",m:"s",p:[["GV29",60],["HT7",90],["PC6",90],["LR3",60]],n:"Поєднувати з повільним диханням: вдих 4 с, видих 6 с.",w:"",red:"Панічні атаки, що повторюються, думки про самоушкодження — зверніться до лікаря чи на лінію психологічної підтримки."},
 {id:"neck",e:"🦒",t:"Біль і скутість у шиї",m:"s",p:[["GB20",90],["GB21",60],["SI3",60],["EX-UE8",60]],n:"EX-UE8 (вай лао гун) масажувати, одночасно повільно повертаючи голову.",w:"GB21 — лише легкий тиск; не під час вагітності.",red:"Оніміння чи слабкість у руці, біль після травми, запаморочення з порушенням зору — до лікаря."},
 {id:"back",e:"🔙",t:"Біль у попереку",m:"s",p:[["EX-UE7",90],["BL40",60],["BL23",90],["BL60",60]],n:"EX-UE7 (яо тун дянь) на тилі кисті — масажувати, обережно рухаючи поперекoм.",w:"BL60 — не під час вагітності.",red:"Порушення сечовипускання, оніміння промежини, слабкість у нозі, гарячка, травма — негайно до лікаря."},
 {id:"nose",e:"🤧",t:"Закладеність носа",m:"t",p:[["LI20",60],["GV29",60],["LI4",60]],n:"LI20 — легкі кругові рухи біля крил носа.",w:"LI4 — не під час вагітності.",red:"Висока температура понад 3 дні, біль у ділянці пазух з набряком повік — до лікаря."},
 {id:"fatigue",e:"🔋",t:"Втома, знижений тонус",m:"t",p:[["ST36",90],["CV6",60],["KI3",60],["LI4",45]],n:"Тонізуюча техніка вранці або вдень, не перед сном.",w:"CV6, LI4 — не під час вагітності.",red:"Тривала необґрунтована втома, схуднення, задишка — обстежитися."},
 {id:"mens",e:"🌸",t:"Менструальний біль",m:"s",p:[["SP6",120],["SP8",60],["LI4",60],["LR3",60]],n:"Почати за 1–2 дні до менструації й продовжувати в перші дні.",w:"Усі ці точки протипоказані під час вагітності.",red:"Дуже сильний біль, кровотеча зі згустками, біль поза менструацією — до гінеколога."},
 {id:"tooth",e:"🦷",t:"Зубний біль (до стоматолога)",m:"s",p:[["LI4",120],["ST6",60],["ST44",60]],n:"LI4 — на боці, протилежному болю, або з обох боків.",w:"LI4 — не під час вагітності.",red:"Набряк щоки, гарячка, утруднене ковтання — терміново до стоматолога."},
 {id:"eyes",e:"👀",t:"Втома очей (робота з екраном)",m:"s",p:[["BL2",45],["EX-HN4",45],["EX-HN5",45],["GB20",60]],n:"Із заплющеними очима; після — правило 20-20-20: кожні 20 хв дивитися 20 с на 6 м.",w:"Не тиснути на очне яблуко.",red:"Раптове погіршення зору, біль в оці з почервонінням — терміново до офтальмолога."},
 {id:"hicc",e:"😵‍💫",t:"Гикавка",m:"s",p:[["CV22",30],["PC6",60],["BL17",60]],n:"CV22 — дуже легко, натискати вниз за грудину, не на трахею.",w:"",red:"Гикавка понад 48 годин — до лікаря."}
];
const AC_RULES=`<details class="acc" open><summary><span>📏</span>Правила самомасажу</summary><div class="in small"><ul>
<li>Зручне положення, розслаблені м'язи; коротко підстрижені нігті; руки теплі.</li>
<li>Тиснути подушечкою великого або середнього пальця перпендикулярно до шкіри, до відчуття ломоти, розпирання чи тепла — <b>не до гострого болю</b>.</li>
<li><b>Заспокійлива (гальмівна) техніка</b> — при болю, спазмі, збудженні, безсонні: плавне наростання тиску, повільне обертання без відриву пальця, 1–3 хв на точку, плавне зменшення тиску.</li>
<li><b>Тонізуюча (збуджувальна) техніка</b> — при втомі, зниженому тонусі: короткі переривчасті натискання з вібрацією, 30–60 с на точку.</li>
<li>Парні точки — з обох боків по черзі. Курс — 1–2 рази на день, 7–10 днів.</li>
<li>Не масажувати одразу після їжі, на голодний шлунок, у стані сп'яніння.</li></ul></div></details>
<details class="acc"><summary><span>⛔</span>Коли не можна</summary><div class="in small"><ul>
<li>Гарячка, гостра інфекція, гострий біль невідомої причини.</li>
<li>Пошкодження, запалення, родимки, варикозні вени, набряк у місці масажу; тромбоз глибоких вен — <b>не масажувати ногу</b>.</li>
<li>Свіжі травми й переломи, виражений остеопороз (лише легкий тиск).</li>
<li>Вагітність: не стимулювати LI4, SP6, BL60, BL67, GB21, CV3–CV7 (позначені в атласі).</li>
<li>Прийом антикоагулянтів — легкий тиск (синці).</li>
<li>Не тиснути на передню поверхню шиї (сонні артерії, каротидний синус) і на очне яблуко.</li>
<li>Онкологічне захворювання — не масажувати ділянку пухлини; узгодити з лікарем.</li></ul>
<div class="note tiny">Самомасаж полегшує симптоми, але не замінює діагностики. Якщо стан не покращується за кілька днів або є «червоні прапорці» — до лікаря.</div></div></details>`;
const AC_SHI=`<details class="acc" open><summary><span>🇯🇵</span>Що таке шиацу</summary><div class="in small"><p>Японський метод пальцевого тиску («ши» — палець, «ацу» — тиск). Склався на основі традиційного масажу анма й китайської теорії меридіанів; як окремий метод лікування офіційно визнаний у Японії в середині XX ст.</p><ul>
<li><b>Школа Намікосі</b> — анатомо-фізіологічний підхід: тиск по анатомічних лініях і точках, без опори на теорію меридіанів.</li>
<li><b>Дзен-шиацу (Масунага)</b> — робота з меридіанами, оцінка стану «кьо» (порожнеча, недостатність — потребує тривалого підтримувального тиску) і «дзіцу» (надлишок, напруження — потребує розсіювального впливу); діагностика по животу (хара).</li></ul></div></details>
<details class="acc"><summary><span>✋</span>Техніка</summary><div class="in small"><ul>
<li>Тиск подушечками великих пальців, долонями, рідше ліктями й колінами; <b>вагою тіла</b>, а не силою м'язів рук — руки прямі, тиск іде від центру тіла.</li>
<li>Тиск перпендикулярний, стаціонарний, без ковзання по шкірі; можна через тонкий одяг, без олії.</li>
<li>Звичайна тривалість натискання на точку — 3–7 с, повтор 2–3 рази; при болю й напруженні — довше (до 10–30 с), з плавним наростанням і зменшенням.</li>
<li>Натискати на <b>видиху</b> пацієнта, відпускати на вдиху.</li>
<li>Принцип «двох рук»: одна рука (материнська) лежить спокійно й відчуває відповідь, друга виконує тиск.</li>
<li>Сила — до «приємного болю»; рухатися вздовж ліній через 1–2 см, від проксимальних ділянок до дистальних.</li></ul></div></details>
<details class="acc"><summary><span>🧭</span>Базові послідовності</summary><div class="in small">
<p><b>Шия й плечі (сидячи, 5–7 хв):</b> 1) долонний тиск на надпліччя; 2) великими пальцями — по верхньому краю трапецієподібного м'яза від шиї до плеча (до GB21, легко); 3) три лінії задньої поверхні шиї: паравертебрально, по середині м'язів, по задньому краю груднинно-ключично-соскоподібного м'яза (тільки задня поверхня!); 4) під потиличною кісткою — від GV16 до GB20 і за вухо; 5) завершити розтиранням надпліч.</p>
<p><b>Спина (лежачи на животі, 10 хв):</b> 1) долонями «крокувати» вздовж хребта; 2) великими пальцями — по лінії 1,5 цуня від остистих відростків (точки шу спини BL13–BL25) згори донизу; 3) по лінії 3 цуні (BL42–BL52); 4) крижі (BL31–BL34); 5) завершити долонним тиском. На ребра й остисті відростки не тиснути, у міжлопатковій зоні — помірно.</p>
<p><b>Голова й обличчя (лежачи на спині, 5 хв):</b> тім'я — лінія від лоба до GV20; брови — BL2, EX-HN4, EX-HN5 (скроні); вилиці — ST2, LI20; кругові рухи біля скронево-нижньощелепного суглоба (ST7); потилиця — GB20.</p>
<p><b>Ноги (лежачи):</b> задня поверхня стегна й гомілки по центральній лінії (BL36→BL40→BL57), зовнішня поверхня (GB31→GB34), внутрішня — легко (SP9→SP6). При варикозі й тромбозі — не виконувати.</p></div></details>
<details class="acc"><summary><span>⛔</span>Протипоказання шиацу</summary><div class="in small"><p>Ті самі, що й для самомасажу (див. «Самомасаж»), а також: тромбоз глибоких вен, гострі запалення суглобів, переломи, виражений остеопороз, тяжка серцева недостатність, перші дні після інсульту, інфаркту, операції. Під час вагітності — лише фахівець, без протипоказаних точок і без глибокого тиску на живіт.</p></div></details>
<p class="tiny mute">Узагальнення методик шиацу й акупресури з загальновідомих джерел; не копія конкретної книги.</p>`;
let AC_T=null;
function acBeep(f=880,d=180){try{const a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.frequency.value=f;o.connect(g);g.connect(a.destination);g.gain.value=.15;o.start();o.stop(a.currentTime+d/1000);setTimeout(()=>a.close(),d+100)}catch(e){}try{navigator.vibrate&&navigator.vibrate(150)}catch(e){}}
function acPtName(c){const p=PT[c];return p?`${c} · ${p.name}`:c}
function acRun(B,rx){clearInterval(AC_T?.iv);const pts=rx.p;let i=0,left=pts[0][1],paused=false,wl=null;
  try{navigator.wakeLock&&navigator.wakeLock.request("screen").then(w=>wl=w).catch(()=>{})}catch(e){}
  const stop=()=>{clearInterval(AC_T?.iv);AC_T=null;try{wl&&wl.release()}catch(e){}};
  const draw=()=>{const [c,dur]=pts[i],p=PT[c]||{};const pct=100-left/dur*100;
    B.innerHTML=`<div class="card" style="text-align:center"><div class="tiny mute">${rx.e} ${rx.t} · точка ${i+1} з ${pts.length} · ${rx.m==="s"?"заспокійлива техніка":"тонізуюча техніка"}</div>
     <div style="font-size:22px;font-weight:800;margin:8px 0 2px">${c}</div><div class="small">${esc(p.name||"")}</div>
     <div style="font-size:54px;font-weight:800;margin:10px 0;font-variant-numeric:tabular-nums">${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}</div>
     <div class="bar"><i style="width:${pct}%"></i></div>
     <div class="small" style="text-align:left;margin-top:10px"><b>Де:</b> ${esc(p.loc||"")}</div>
     <div class="small" style="text-align:left;margin-top:6px">${rx.m==="s"?"Плавно наростаючий тиск, повільні кругові рухи без відриву пальця; парні точки — половину часу з кожного боку.":"Короткі переривчасті натискання з вібрацією (1–2 за секунду); парні точки — половину часу з кожного боку."}</div>
     <div class="row" style="gap:6px;justify-content:center;margin-top:12px"><button class="btn sm sec" id="acPrev">⏮</button><button class="btn sm" id="acPause">${paused?"▶ Продовжити":"⏸ Пауза"}</button><button class="btn sm sec" id="acNext">⏭</button><button class="btn sm sec" id="acStop">⏹</button></div>
     <button class="btn sm sec" style="margin-top:8px" id="acSee">📍 Точка в атласі</button></div>`;
    $("#acPause").onclick=()=>{paused=!paused;draw()};$("#acStop").onclick=()=>{stop();acRecipes(B)};
    $("#acNext").onclick=()=>go(1);$("#acPrev").onclick=()=>go(-1);$("#acSee").onclick=()=>openPoint(c)};
  const go=d=>{i+=d;if(i<0)i=0;if(i>=pts.length){stop();acBeep(660,200);setTimeout(()=>acBeep(990,300),260);B.innerHTML=`<div class="card" style="text-align:center"><div style="font-size:40px">✅</div><b>Сеанс завершено</b><div class="small mute" style="margin:6px 0">${rx.t}</div><button class="btn" id="acBack">До рецептів</button></div>`;$("#acBack").onclick=()=>acRecipes(B);return}left=pts[i][1];acBeep();draw()};
  AC_T={iv:setInterval(()=>{if(!$("#acStop")){stop();return}if(paused)return;left--;if(left===Math.floor(pts[i][1]/2)&&pts[i][1]>=60)acBeep(520,120);if(left<=0)go(1);else draw()},1000)};acBeep();draw()}
function acShare(rx){const t=`${rx.t} — самомасаж\n${rx.m==="s"?"Заспокійлива техніка: плавний тиск з обертанням":"Тонізуюча техніка: короткі переривчасті натискання"}\n`+rx.p.map(([c,s])=>`• ${acPtName(c)} — ${s>=60?Math.round(s/60*10)/10+" хв":s+" с"}${PT[c]?": "+PT[c].loc:""}`).join("\n")+(rx.n?`\n${rx.n}`:"")+(rx.w?`\n⚠️ ${rx.w}`:"")+(rx.red?`\n🚩 ${rx.red}`:"")+`\nТиснути до відчуття ломоти, не до гострого болю. 1–2 рази на день.\n— Довідник рефлексотерапевта`;
  if(navigator.share)navigator.share({text:t}).catch(()=>{});else{try{navigator.clipboard.writeText(t);toast("Скопійовано")}catch(e){toast("Не вдалося скопіювати")}}}
function acRecipes(B){B.innerHTML=`<p class="small mute">Рецепти для самомасажу пацієнтів. «▶ Почати» запускає таймер з підказками й звуковим сигналом на кожній точці; «📤» — надіслати пацієнтові текстом.</p>`+AC_RX.map((r,k)=>`<details class="acc"><summary><span>${r.e}</span>${r.t}</summary><div class="in small">
   <div class="tiny mute">${r.m==="s"?"Заспокійлива техніка":"Тонізуюча техніка"} · ≈${Math.round(r.p.reduce((a,x)=>a+x[1],0)/60)} хв</div>
   ${r.p.map(([c,s])=>`<div class="li" data-pt="${c}" style="cursor:pointer;padding:5px 0;border-bottom:1px solid #00000009"><b style="width:62px;flex:none">${c}</b><div class="grow">${esc(PT[c]?PT[c].name:"")}<div class="tiny mute">${esc(PT[c]?PT[c].loc:"")}</div></div><span class="tiny">${s>=60?Math.round(s/60*10)/10+" хв":s+" с"}</span></div>`).join("")}
   ${r.n?`<p style="margin:6px 0">${r.n}</p>`:""}${r.w?`<div class="warn tiny">⚠️ ${r.w}</div>`:""}${r.red?`<div class="tiny" style="margin-top:4px">🚩 ${r.red}</div>`:""}
   <div class="row" style="gap:6px;margin-top:8px"><button class="btn sm" data-go="${k}">▶ Почати</button><button class="btn sm sec" data-sh="${k}">📤 Пацієнтові</button></div></div></details>`).join("");
  B.querySelectorAll("[data-pt]").forEach(r=>r.onclick=()=>openPoint(r.dataset.pt));
  B.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>acRun(B,AC_RX[+b.dataset.go]));
  B.querySelectorAll("[data-sh]").forEach(b=>b.onclick=()=>acShare(AC_RX[+b.dataset.sh]))}
function acTimer(B){B.innerHTML=`<div class="card"><h2>⏱ Таймер для довільної точки</h2>
  <label class="f">Код точки</label><input id="acC" placeholder="напр. ST36, LI4, EX-HN5" style="width:100%">
  <div id="acCn" class="tiny mute" style="margin:4px 0"></div>
  <label class="f">Техніка</label><div class="chips"><button data-m="s" class="on">Заспокійлива</button><button data-m="t">Тонізуюча</button></div>
  <label class="f">Тривалість, с</label><div class="chips">${[30,45,60,90,120,180,300].map(s=>`<button data-d="${s}" class="${s===120?"on":""}">${s<60?s+" с":s/60+" хв"}</button>`).join("")}</div>
  <button class="btn full" id="acGo" style="margin-top:10px">▶ Почати</button></div>`;
  let m="s",d=120;const C=$("#acC");C.oninput=()=>{const c=C.value.trim().toUpperCase();$("#acCn").textContent=PT[c]?PT[c].name+" — "+PT[c].loc:c?"Точку не знайдено":""};
  B.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{m=b.dataset.m;B.querySelectorAll("[data-m]").forEach(x=>x.classList.toggle("on",x===b));d=m==="t"?45:120;B.querySelectorAll("[data-d]").forEach(x=>x.classList.toggle("on",+x.dataset.d===d))});
  B.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{d=+b.dataset.d;B.querySelectorAll("[data-d]").forEach(x=>x.classList.toggle("on",x===b))});
  $("#acGo").onclick=()=>{const c=C.value.trim().toUpperCase();if(!PT[c]){toast("Введіть код точки");return}acRun(B,{e:"⏱",t:"Довільна точка",m,p:[[c,d]]})}}
function openAcup(tab){openSheet(()=>({t:"👐 Точковий масаж і шиацу",h:`<div class="chips"><button data-ac2="rx">Самомасаж</button><button data-ac2="tm">⏱ Таймер</button><button data-ac2="shi">🇯🇵 Шиацу</button><button data-ac2="rules">Правила</button></div><div id="acb"></div>`,
  after(){const draw=t=>{clearInterval(AC_T?.iv);AC_T=null;document.querySelectorAll("#sbox [data-ac2]").forEach(b=>b.classList.toggle("on",b.dataset.ac2===t));const B=$("#acb");
    if(t==="rx")return acRecipes(B);if(t==="tm")return acTimer(B);B.innerHTML=t==="shi"?AC_SHI:AC_RULES};
   draw(tab||"rx");document.querySelectorAll("#sbox [data-ac2]").forEach(b=>b.addEventListener("click",()=>draw(b.dataset.ac2)))}}))}
