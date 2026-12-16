/* ===== Біологічний вік і функціональні тести ===== */
function hMember(){const M=S.family.members||[];const i=mainMemberIdx();return i>=0?M[i]:null}
function hAgeSex(){const m=hMember();return{age:m?+m.age:0,sex:m?m.sex||"m":"m",name:m?m.name:""}}
function hSave(rec){S.health=S.health||[];S.health.push({d:today(),who:hAgeSex().name,...rec});save()}
function hHist(type){return (S.health||[]).filter(x=>x.t===type).slice(-6).reverse()}
/* норми */
const STS30={m:[[60,14,19],[65,12,18],[70,12,17],[75,11,17],[80,10,15],[85,8,14],[90,7,12]],f:[[60,12,17],[65,11,16],[70,10,15],[75,10,15],[80,9,14],[85,8,13],[90,4,11]]};
function sts30Norm(age,sex){const T=STS30[sex==="f"?"f":"m"];let r=T[0];for(const x of T)if(age>=x[0])r=x;return age<60?null:r}
function sts5Ref(age){return age>=80?14.8:age>=70?12.6:age>=60?11.4:age>=50?10.8:age>=40?7.6:6.2}
function judge5(t,age){const ref=sts5Ref(age);if(t<4)return["gold","Надто швидко для 5 повних вставань — перевірте, чи кожного разу повністю випрямлялися й сідали, і повторіть."];return t>15?["red","⚠ Знижена сила ніг (понад 15 с — критерій EWGSOP2 для ймовірної саркопенії); підвищений ризик падінь. Варто обговорити з лікарем і почати силові вправи."]:t>12?["gold","Понад 12 с — підвищений ризик падінь у людей старшого віку; варто тренувати ноги."]:t<=ref?["ol",`Добре: не повільніше за середнє для вашого віку (≈${ref} с).`]:["ol",`У межах норми; середнє для вашого віку ≈${ref} с.`]}
function judge30(n,age,sex){const r=sts30Norm(age,sex);if(!r)return n>=15?["ol","Добрий результат (для дорослих до 60 років зазвичай ≥15)."]:["gold","Нижче, ніж очікується для дорослих до 60 років (зазвичай ≥15)."];
  return n<r[1]?["red",`Нижче норми для ${r[0]}–${r[0]+4} років (${r[1]}–${r[2]}). Сила ніг знижена — силові вправи, консультація лікаря чи реабілітолога.`]:n>r[2]?["ol",`Вище норми для ${r[0]}–${r[0]+4} років (${r[1]}–${r[2]}) — відмінно!`]:["ol",`У межах норми для ${r[0]}–${r[0]+4} років (${r[1]}–${r[2]}).`]}
/* PhenoAge (Levine et al., Aging 2018) */
const PH=[["alb","Альбумін","г/л",45],["cr","Креатинін","мкмоль/л",85],["glu","Глюкоза натще","ммоль/л",5.2],["crp","С-реактивний білок","мг/л",1],["ly","Лімфоцити","%",30],["mcv","Середній об'єм еритроцита (MCV)","фл",90],["rdw","Ширина розподілу еритроцитів (RDW)","%",13],["alp","Лужна фосфатаза","Од/л",70],["wbc","Лейкоцити","×10⁹/л",6]];
function phenoAge(o){const crp=Math.max(+o.crp,0.1)/10;const xb=-19.907-0.0336*o.alb+0.0095*o.cr+0.1953*o.glu+0.0954*Math.log(crp)-0.0120*o.ly+0.0268*o.mcv+0.3306*o.rdw+0.00188*o.alp+0.0554*o.wbc+0.0804*o.age;
  const g=0.0076927,M=1-Math.exp(-Math.exp(xb)*(Math.exp(120*g)-1)/g);return 141.50225+Math.log(-0.00553*Math.log(1-M))/0.090165}
let HT={tab:"chair",mode:5,run:0,t0:0,n:0,iv:null};
function openBio(tab){if(tab)HT.tab=tab;hStop();const a=hAgeSex();
  openSheet("🧬 Біологічний вік",`<div class="chips" style="flex-wrap:wrap"><button data-ht="chair">🪑 Тест зі стільцем</button><button data-ht="blood">🩸 За аналізами</button><button data-ht="more">💪 Інші тести</button><button data-ht="act">🏃 Рух на тиждень</button></div>
   <div class="tiny mute" style="margin:4px 0 8px">${a.name?`Для: <b>${esc(a.name)}</b>, ${a.age} р. (з «Моєї сім'ї»)`:"Вкажіть вік і стать у «Нормі калорій» або «Моїй сім'ї» — тоді результати порівнюватимуться з нормою."}</div><div id="hb"></div>`);
  $("sh-b").querySelectorAll("[data-ht]").forEach(b=>{b.classList.toggle("on",b.dataset.ht===HT.tab);b.onclick=()=>{hStop();HT.tab=b.dataset.ht;$("sh-b").querySelectorAll("[data-ht]").forEach(x=>x.classList.toggle("on",x===b));hDraw()}});hDraw()}
function hStop(){if(HT.iv)clearInterval(HT.iv);HT.iv=null;HT.run=0}
function hDraw(){const b=$("hb");if(!b)return;if(HT.tab==="blood")return hBlood(b);if(HT.tab==="more")return hMore(b);if(HT.tab==="act")return hAct(b);hChair(b)}
function hChair(b){const a=hAgeSex();
  b.innerHTML=`<div class="card"><div class="chips"><button data-md="5" class="${HT.mode===5?"on":""}">5 разів на час</button><button data-md="30" class="${HT.mode===30?"on":""}">Скільки за 30 секунд</button></div>
   <details style="margin-top:6px"><summary class="small" style="font-weight:800;cursor:pointer">Як виконувати</summary><ol class="small" style="padding-left:18px;margin:6px 0">
    <li>Стілець без підлокітників висотою ~43–45 см, притулений до стіни, щоб не ковзав.</li><li>Сядьте посередині, стопи на ширині плечей, руки схрещені на грудях.</li>
    <li>${HT.mode===5?"За командою «Старт» якнайшвидше 5 разів повністю встаньте й сядьте. Зупиніть секундомір, коли сядете після 5-го вставання.":"За 30 секунд якнайбільше разів повністю встаньте й сядьте. Помічник натискає «+1» на кожне повне вставання."}</li>
    <li>Кожен раз повністю випрямляйтесь і повністю сідайте; руками не допомагати.</li><li>Безпека: поруч — помічник; при болю, запамороченні, задишці — негайно зупинитися.</li></ol></details>
   <div style="text-align:center;margin:14px 0"><div id="h-big" style="font-size:54px;font-weight:800;font-variant-numeric:tabular-nums">${HT.mode===5?"0.0 с":"30"}</div><div class="small mute" id="h-sub">${HT.mode===5?"секундомір":"секунд · вставань: 0"}</div></div>
   <div class="grid2"><button class="btn" id="h-go">▶ Старт</button><button class="btn ol" id="h-tap" disabled>${HT.mode===5?"■ Сів (5-й раз)":"＋1 вставання"}</button></div>
   <div id="h-res"></div>
   <div class="row" style="margin-top:10px;gap:8px"><input id="h-man" type="number" step="0.1" placeholder="${HT.mode===5?"або введіть секунди":"або введіть кількість"}"><button class="btn sm sec" id="h-manok">OK</button></div></div>
   ${hHistCard(HT.mode===5?"sts5":"sts30")}`;
  b.querySelectorAll("[data-md]").forEach(x=>x.onclick=()=>{hStop();HT.mode=+x.dataset.md;hChair(b)});
  const big=$("h-big"),sub=$("h-sub"),go=$("h-go"),tap=$("h-tap");
  const finish=v=>{hStop();go.textContent="↺ Ще раз";tap.disabled=true;const [c,txt]=HT.mode===5?judge5(v,a.age):judge30(v,a.age,a.sex);
    hSave({t:HT.mode===5?"sts5":"sts30",v});$("h-res").innerHTML=`<div class="card" style="margin-top:10px;background:var(--${c}-soft)"><b style="font-size:18px">${HT.mode===5?v.toFixed(1)+" с":v+" "+plural(v,"вставання","вставання","вставань")}</b><div class="small">${txt}</div></div>`;try{beep()}catch(e){}};
  go.onclick=()=>{hStop();$("h-res").innerHTML="";HT.run=1;HT.n=0;HT.t0=Date.now();tap.disabled=false;go.textContent="⏹ Скинути";
    go.onclick=()=>{hStop();hChair(b)};
    if(HT.mode===5){HT.iv=setInterval(()=>{if(!document.getElementById("h-big"))return hStop();big.textContent=((Date.now()-HT.t0)/1000).toFixed(1)+" с"},100);tap.onclick=()=>finish((Date.now()-HT.t0)/1000)}
    else{HT.iv=setInterval(()=>{if(!document.getElementById("h-big"))return hStop();const left=Math.max(0,30-(Date.now()-HT.t0)/1000);big.textContent=Math.ceil(left);if(left<=0)finish(HT.n)},100);tap.onclick=()=>{HT.n++;sub.textContent="секунд · вставань: "+HT.n;try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}}}};
  $("h-manok").onclick=()=>{const v=+$("h-man").value;if(!(v>0)){toast("Введіть значення");return}finish(HT.mode===5?v:Math.round(v))}}
function hHistCard(t){const L=hHist(t);if(!L.length)return "";const u=t==="sts5"?" с":t==="sts30"?"":t==="grip"?" кг":t==="gait"?" м/с":t==="pheno"?" р.":"";
  return `<div class="card"><h2>📈 Попередні результати</h2>${L.map(x=>`<div class="li"><div class="grow small">${fmtD(x.d)}${x.who?" · "+esc(x.who):""}</div><b>${typeof x.v==="number"?(t==="sts5"||t==="gait"||t==="pheno"?(+x.v).toFixed(1):x.v):x.v}${u}</b></div>`).join("")}</div>`}
function hBlood(b){const a=hAgeSex(),last=(S.healthLab||{});
  b.innerHTML=`<div class="card"><div class="small">Фенотиповий вік (Phenotypic Age, Levine et al., 2018) за 9 стандартними аналізами крові й віком. Добре прогнозує ризик смертності й хвороб старіння в популяційних дослідженнях (NHANES).</div>
   <label class="f">Календарний вік, років</label><input id="ph-age" type="number" value="${last.age||a.age||""}">
   ${PH.map(([k,n,u,ex])=>`<label class="f">${n}, ${u}</label><input id="ph-${k}" type="number" step="any" inputmode="decimal" value="${last[k]??""}" placeholder="напр., ${ex}">`).join("")}
   <button class="btn full" style="margin-top:12px" id="ph-ok">🧬 Розрахувати</button><div id="ph-res"></div></div>
   <div class="card small mute">Беріть аналізи одного дня, без гострої інфекції (СРБ і лейкоцити тимчасово зростають). Альбумін у г/дл помножте на 10; СРБ у мг/дл — на 10; креатинін у мг/дл — на 88,4.</div>${hHistCard("pheno")}`;
  $("ph-ok").onclick=()=>{const o={age:+$("ph-age").value};for(const [k] of PH)o[k]=+$("ph-"+k).value;
    if(!(o.age>0)||PH.some(([k])=>!(o[k]>0))){toast("Заповніть усі показники");return}
    S.healthLab=o;const p=phenoAge(o),d=p-o.age;if(!isFinite(p)){toast("Перевірте значення й одиниці");return}hSave({t:"pheno",v:Math.round(p*10)/10});
    const c=d<=-2?"ol":d<2?"gold":"red";
    $("ph-res").innerHTML=`<div class="card" style="margin-top:12px;background:var(--${c}-soft)"><div class="small">Фенотиповий вік</div><div style="font-size:34px;font-weight:800">${p.toFixed(1)} р.</div>
     <div class="small">${d<0?`на ${Math.abs(d).toFixed(1)} р. <b>молодший</b> за календарний`:`на ${d.toFixed(1)} р. <b>старший</b> за календарний`} (${o.age} р.). ${d<=-2?"Чудово!":d<2?"Приблизно відповідає віку.":"Варто обговорити з лікарем фактори ризику: глюкозу, запалення (СРБ), функцію нирок."}</div></div>
     <div class="tiny mute">Найбільше «старять» показники: висока глюкоза, СРБ, RDW, креатинін, низький альбумін. Це статистичний показник для групи, а не діагноз; для однієї людини похибка — кілька років.</div>`}}
function hMore(b){const a=hAgeSex();const gc=a.sex==="f"?16:27;
  b.innerHTML=`<div class="card"><h2>✊ Сила кисті (динамометр)</h2><div class="small">Сидячи, лікоть зігнутий під 90°, 3 спроби кожною рукою — беріть найкращу. Сила кисті — один із найкращих простих маркерів біологічного старіння й загального здоров'я.</div>
    <div class="row" style="margin-top:8px;gap:8px"><input id="g-v" type="number" step="0.5" placeholder="кг"><button class="btn sm" id="g-ok">Оцінити</button></div><div id="g-r"></div>${hHistCard("grip")}</div>
   <div class="card"><h2>🚶 Швидкість ходи</h2><div class="small">Відміряйте 4 м (плюс 1–2 м для розгону), пройдіть у звичному темпі й засічіть час проходження 4 м.</div>
    <div class="row" style="margin-top:8px;gap:8px"><input id="w-v" type="number" step="0.1" placeholder="секунд на 4 м"><button class="btn sm" id="w-ok">Оцінити</button></div><div id="w-r"></div>${hHistCard("gait")}</div>
   <div class="card"><h2>🧘 Тест «сісти-встати з підлоги» (SRT)</h2><div class="small">Босоніж, без опори: сядьте на підлогу схрестивши ноги й встаньте. Старт — 5 балів за сідання + 5 за вставання; мінус 1 бал за кожну опору (рука, коліно, лікоть, бік стопи), мінус 0,5 — за втрату рівноваги.</div>
    <div class="row" style="margin-top:8px;gap:8px"><input id="s-v" type="number" step="0.5" min="0" max="10" placeholder="бали 0–10"><button class="btn sm" id="s-ok">Оцінити</button></div><div id="s-r"></div>${hHistCard("srt")}
    <div class="tiny mute">Виконувати лише за доброго самопочуття, поруч із помічником; не при болю в суглобах, після операцій, при запамороченні.</div></div>`;
  const res=(id,c,t)=>$(id).innerHTML=`<div class="card" style="margin-top:8px;background:var(--${c}-soft)"><div class="small">${t}</div></div>`;
  $("g-ok").onclick=()=>{const v=+$("g-v").value;if(!(v>0))return;hSave({t:"grip",v});res("g-r",v<gc?"red":"ol",v<gc?`Нижче ${gc} кг — знижена м'язова сила (критерій EWGSOP2 для ймовірної саркопенії). Перевірте тест зі стільцем, порадьтеся з лікарем; допомагають силові вправи й достатньо білка.`:`Сила кисті ≥ ${gc} кг — у межах норми для ${a.sex==="f"?"жінок":"чоловіків"}.`)};
  $("w-ok").onclick=()=>{const t=+$("w-v").value;if(!(t>0))return;const v=Math.round(4/t*100)/100;hSave({t:"gait",v});res("w-r",v<=0.8?"red":v<1?"gold":"ol",`${v} м/с — ${v<=0.8?"знижена (≤ 0,8 м/с): ознака зниженої фізичної працездатності, підвищеного ризику падінь і госпіталізацій":v<1?"нижче оптимальної (≥ 1 м/с)":"добра (≥ 1 м/с) — пов'язана з кращим прогнозом здоров'я"}.`)};
  $("s-ok").onclick=()=>{const v=+$("s-v").value;if(!(v>=0&&v<=10))return;hSave({t:"srt",v});res("s-r",v<4?"red":v<8?"gold":"ol",`${v} бал. — ${v<4?"0–3,5 бали: у дослідженні Araújo та ін. (2012) — у 5–6 разів вищий ризик смерті порівняно з 8–10 балами; варто обговорити з лікарем і працювати над силою, гнучкістю й рівновагою":v<8?"4–7,5: середній результат; є що покращити (сила ніг, гнучкість, рівновага)":"8–10: відмінний результат"}.`)}}
