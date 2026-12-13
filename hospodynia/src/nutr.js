/* ===== Харчова цінність і норма калорій ===== */
/* [ккал, білки, жири, вуглеводи] на 100 г / 100 мл; для продуктів у «шт» — на 1 шт (пучок, банку, буханець) */
const NUTR={potato:[77,2,.4,16.3],beet:[43,1.6,.2,9.6],carrot:[41,.9,.2,9.6],onion:[40,1.1,.1,9.3],garlic:[149,6.4,.5,33],cabbage:[25,1.3,.1,5.8],tomato:[18,.9,.2,3.9],cucumber:[15,.7,.1,3.6],pepper:[27,1,.3,6],zucchini:[17,1.2,.3,3.1],pumpkin:[26,1,.1,6.5],mushroom:[22,3.1,.3,3.3],
 dill:[11,.9,.3,1.8],parsley:[9,.7,.2,1.6],greenonion:[16,.9,.1,3.7],sorrel:[22,2,.7,3.2],lemon:[29,1.1,.3,9],apple:[52,.3,.2,14],banana:[89,1.1,.3,23],berries:[40,.8,.3,9],apricot:[48,1.4,.4,11],plum:[46,.7,.3,11],eggplant:[25,1,.2,6],horseradish:[59,3.2,.4,10.5],dillumb:[2,.1,0,.3],chili:[4,.2,0,.9],celery:[42,1.5,.3,9],leek:[90,2.2,.5,21],
 corn_c:[200,6,2.5,40],peas_c:[200,12,1,34],pork:[260,16,21,0],beef:[187,19,12,0],chicken:[190,18.6,12.5,0],fillet:[113,23.6,1.9,0],legs:[180,17,12,0],mince:[260,17,21,0],liver:[136,20,6,.7],salo:[770,2.4,85,0],sausage:[257,12,22,1.8],smoked:[400,15,37,0],hake:[86,16.6,2.2,0],herring:[430,36,31,0],bacon:[460,12,45,0],
 egg:[78,6.3,5.3,.6],milk:[52,2.8,2.5,4.7],kefir:[51,2.9,2.5,4],sourcream:[206,2.8,20,3.2],cottage:[159,16.7,9,2],cheese:[360,25,28,0],butter:[748,.5,82.5,.8],bryndza:[260,18,20,.4],cream:[205,2.8,20,3.7],mayo:[620,1,67,3],
 flour:[334,10.3,1.1,70],sugar:[398,0,0,99.8],salt:[0,0,0,0],oil:[827,0,92,0],buckwheat:[313,12.6,3.3,62],rice:[344,6.7,.7,78.9],millet:[342,11.5,3.3,66.5],oats:[352,12.3,6.1,61.8],pasta:[344,10.4,1.1,71.5],noodles:[340,10,1.2,70],semolina:[333,10.3,1,70.6],cornmeal:[337,8.3,1.2,71],peas:[298,20.5,2,49.5],beans:[298,21,2,47],
 yeast:[325,40,7,41],bakingpowder:[0,0,0,0],soda:[0,0,0,0],vanilla:[398,0,0,99],cocoa:[289,24,15,10],honey:[304,.3,0,82],poppy:[525,18,46,28],raisins:[299,3.1,.5,79],nuts:[654,15.2,65,7],driedfruit:[240,2.5,.5,58],starch:[343,.1,0,85],gelatin:[355,87,.4,.7],vinegar:[0,0,0,0],tpaste:[99,4.8,.5,19],tjuice:[18,.8,.1,3.5],beans_c:[230,16,1,40],
 bread:[1320,42,7,276],baton:[1310,37.5,14.5,256],breadcrumbs:[347,9.7,1.9,77.6],blackpepper:[251,10,3.3,64],peppercorn:[0,0,0,0],bayleaf:[0,0,0,0],paprika:[282,14,13,54],cumin:[375,18,22,44],cinnamon:[247,4,1.2,81],citric:[0,0,0,0],clove:[0,0,0,0],mustard:[143,9.9,12.7,5.3],herbsdry:[270,9,4,64],tea:[0,0,0,0],coffee:[0,0,0,0],water:[0,0,0,0],
 frozenveg:[40,2,.3,7],frozenberries:[45,.8,.3,10],dumplings:[240,9,9,31],chickpea:[364,19,6,61],lovage:[1,0,0,0],savory:[270,7,6,69],borsh:[20,.5,0,4.5],sauerkraut:[19,.9,.1,4.4],cucumber_p:[11,.8,.1,1.7]};
function recipeNutr(r){const t=[0,0,0,0];let unk=0;for(const [pid,q] of r.ing){if(!q)continue;const N=NUTR[pid],P=PROD[pid];if(!N||!P){unk++;continue}const k=P.u==="шт"?q:q/100;for(let i=0;i<4;i++)t[i]+=N[i]*k}
  const sv=Math.max(1,r.sv);return{kcal:Math.round(t[0]/sv),p:Math.round(t[1]/sv),f:Math.round(t[2]/sv),c:Math.round(t[3]/sv),unk}}
function nutrLine(r){const n=recipeNutr(r);return `${n.kcal} ккал · Б ${n.p} · Ж ${n.f} · В ${n.c} г`}
/* меню: на 1 людину — по одній порції кожної страви */
function dayNutr(d){const m=S.menu[d]||{};const t={kcal:0,p:0,f:0,c:0,n:0};Object.values(m).flat().forEach(id=>{const r=REC(id);if(!r)return;const n=recipeNutr(r);t.kcal+=n.kcal;t.p+=n.p;t.f+=n.f;t.c+=n.c;t.n++});return t}
/* ---- норма за формулою Міффліна — Сан-Жеора ---- */
const ACT=[[1.2,"Сидячий, малорухливий спосіб життя"],[1.375,"Легка активність: щоденні прогулянки, хатні справи, 1–3 тренування на тиждень"],[1.55,"Помірна: активна робота або 3–5 занять на тиждень"],[1.725,"Висока: важка фізична праця або щоденні тренування"],[1.9,"Дуже висока: професійний спорт, дуже важка праця"]];
const GOALS={keep:["Підтримати вагу",1],lose:["Плавно схуднути (−15 %)",.85],gain:["Набрати вагу (+10 %)",1.1]};
function calcNorm(m){const sex=m.sex||"m",a=+m.age,h=+m.h,w=+m.w;if(!(a>0&&h>0&&w>0))return null;
  const bmr=10*w+6.25*h-5*a+(sex==="m"?5:-161),act=ACT[m.act??1]?ACT[m.act??1][0]:1.375,g=GOALS[m.goal||"keep"]||GOALS.keep;
  const keep=bmr*act,goal=keep*g[1],floor=sex==="m"?1500:1200,bmi=w/((h/100)**2);
  const pk=a>=65?[1,1.2]:[.8,1.2],prot=[Math.round(w*pk[0]),Math.round(w*pk[1])];
  return{bmr:Math.round(bmr),keep:Math.round(keep),goal:Math.round(Math.max(goal,m.goal==="lose"?floor:0)),rawGoal:Math.round(goal),floor,low:m.goal==="lose"&&goal<floor,prot,bmi:Math.round(bmi*10)/10,table:ACT.slice(0,3).map(([k,t])=>[k,t,Math.round(bmr*k),Math.round(bmr*k*.85)])}}
function bmiText(b){return b<18.5?"недостатня маса тіла":b<25?"норма":b<30?"надлишкова маса тіла":"ожиріння"}
function normOf(i){const M=S.family.members||[];const m=M[i];return m?calcNorm(m):null}
function mainMemberIdx(){const M=S.family.members||[];const i=M.findIndex(m=>m.main&&calcNorm(m));return i>=0?i:M.findIndex(m=>calcNorm(m))}
function normResult(m,n){if(!n)return `<div class="card small mute">Заповніть вік, зріст і вагу — розрахунок з'явиться одразу.</div>`;
  return `<div class="card"><h2>📊 Результат</h2>
    <div class="row wrap" style="gap:6px"><span class="pill">Базовий обмін ${n.bmr} ккал</span><span class="pill gold">ІМТ ${n.bmi} — ${bmiText(n.bmi)}</span></div>
    <div style="font-size:30px;font-weight:800;margin:10px 0 0">${n.goal} <span style="font-size:15px">ккал/день</span></div><div class="small">${GOALS[m.goal||"keep"][0].toLowerCase()} · підтримання ваги — ${n.keep} ккал</div>
    ${n.low?`<div class="small" style="color:#b8322a;margin-top:6px">⚠ Розрахунок дає ${n.rawGoal} ккал — нижче безпечної межі ${n.floor} ккал; показано межу. Сильніше обмеження — лише під наглядом лікаря.</div>`:""}
    <div class="small" style="margin-top:8px">🥚 Білок: <b>${n.prot[0]}–${n.prot[1]} г</b> на день${+m.age>=65?" (після 65 років — 1,0–1,2 г/кг для збереження м'язів)":" (0,8–1,2 г/кг)"}</div>
    <table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:10px"><tr style="color:#8a7a6a"><th style="text-align:left;padding:4px">Рухливість</th><th>Підтримання</th><th>Зниження −15 %</th></tr>${n.table.map(([k,t,a,b])=>`<tr style="border-top:1px solid #0000000d"><td style="padding:4px">${t.split(":")[0]} (${k})</td><td style="text-align:center"><b>${a}</b></td><td style="text-align:center">${Math.max(b,n.floor)}</td></tr>`).join("")}</table></div>
   <div class="card small"><h2>🍽 Практичні орієнтири</h2><ul style="padding-left:18px;margin:0">
    <li>Безпечна нижня межа без нагляду лікаря — ${n.floor} ккал/день (${m.sex==="f"?"жінки":"чоловіки"}), щоб не втрачати м'язи й енергію.</li>
    <li>Джерело білка — до кожного основного прийому їжі: риба, птиця, яйця, кисломолочний сир, бобові.</li>
    <li>Тарілка: ½ — овочі, ¼ — білкова страва, ¼ — цільнозернові крупи або картопля; олію й соуси міряйте ложкою (1 ст. л. олії ≈ 120 ккал).</li>
    <li>Формула має похибку ~10 %: стежте за середньою вагою 2–3 тижні й за потреби змінюйте раціон на 100–150 ккал.</li>
    <li>При цукровому діабеті, хворобах нирок, щитоподібної залози, серця — норму калорій і білка узгодьте з лікарем.</li></ul></div>`}
function openNorm(idx){const M=S.family.members||(S.family.members=[]);const blank={name:"",sex:"m",age:"",h:"",w:"",act:1,goal:"keep"};let m=idx!=null&&M[idx]?{...M[idx]}:{...blank};
  openSheet("🔥 Норма калорій",`<div class="card"><div class="small mute">Розрахунок за формулою Міффліна — Сан-Жеора (найточніша для дорослих). Дані зберігаються в «Моїй сім'ї».</div>
   ${M.length?`<label class="f">Член сім'ї</label><select id="nm-who"><option value="">— новий —</option>${M.map((x,i)=>`<option value="${i}">${esc(x.name)}</option>`).join("")}</select>`:""}
   <label class="f">Ім'я</label><input id="nm-n" placeholder="Напр., Богдан">
   <div class="grid2"><div><label class="f">Стать</label><select id="nm-s"><option value="m">чоловік</option><option value="f">жінка</option></select></div><div><label class="f">Вік, років</label><input id="nm-a" type="number" inputmode="numeric"></div>
   <div><label class="f">Зріст, см</label><input id="nm-h" type="number" inputmode="numeric"></div><div><label class="f">Вага, кг</label><input id="nm-w" type="number" step="0.1" inputmode="decimal"></div></div>
   <label class="f">Рухливість</label><select id="nm-act">${ACT.map(([k,t],i)=>`<option value="${i}">${k} — ${t}</option>`).join("")}</select>
   <label class="f">Мета</label><select id="nm-g">${Object.entries(GOALS).map(([k,[t]])=>`<option value="${k}">${t}</option>`).join("")}</select></div>
   <div id="nm-res"></div><button class="btn full" id="nm-ok">💾 Зберегти в «Мою сім'ю»</button>`);
  const fill=()=>{$("nm-n").value=m.name||"";$("nm-s").value=m.sex==="f"?"f":"m";$("nm-a").value=m.age||"";$("nm-h").value=m.h||"";$("nm-w").value=m.w||"";$("nm-act").value=String(m.act??1);$("nm-g").value=m.goal||"keep";if($("nm-who"))$("nm-who").value=idx!=null?String(idx):""};
  const rd=()=>{m.name=$("nm-n").value.trim();m.sex=$("nm-s").value;m.age=$("nm-a").value;m.h=$("nm-h").value;m.w=$("nm-w").value;m.act=+$("nm-act").value;m.goal=$("nm-g").value};
  const upd=()=>{rd();$("nm-res").innerHTML=normResult(m,calcNorm(m))};
  fill();upd();["nm-n","nm-a","nm-h","nm-w"].forEach(i=>$(i).oninput=upd);["nm-s","nm-act","nm-g"].forEach(i=>$(i).onchange=upd);
  if($("nm-who"))$("nm-who").onchange=e=>{const v=e.target.value;idx=v===""?null:+v;m=idx!=null?{...M[idx]}:{...blank};fill();upd()};
  $("nm-ok").onclick=()=>{rd();if(!m.name){toast("Вкажіть ім'я");return}if(idx!=null&&M[idx])M[idx]={...M[idx],...m};else{M.push({excl:"",...m});idx=M.length-1}S.family.members=M;save();toast("Збережено");refresh()}}
/* блок калорійності для меню */
function menuNutrCard(days,day){const mi=mainMemberIdx(),M=S.family.members||[],n=mi>=0?calcNorm(M[mi]):null;
  const d=dayNutr(day),filled=days.map(dayNutr).filter(x=>x.n),avg=filled.length?{kcal:Math.round(filled.reduce((a,x)=>a+x.kcal,0)/filled.length),p:Math.round(filled.reduce((a,x)=>a+x.p,0)/filled.length)}:null;
  const bar=(v,goal)=>goal?`<div class="bar" style="margin-top:4px"><i style="width:${Math.min(100,v/goal*100)}%;${v>goal*1.1?"background:#c8402e":""}"></i></div>`:"";
  return `<div class="card"><div class="row"><h2 style="margin:0;flex:1">🔥 Калорійність (на 1 особу)</h2><button class="btn sm sec" id="m-norm">${n?esc(M[mi].name):"Моя норма"}</button></div>
   <div class="small" style="margin-top:8px">За цей день: <b>${d.kcal} ккал</b> · білок ${d.p} г · жири ${d.f} г · вуглеводи ${d.c} г${n?` — норма ${n.goal} ккал, білок ${n.prot[0]}–${n.prot[1]} г`:""}</div>${bar(d.kcal,n&&n.goal)}
   ${avg?`<div class="small" style="margin-top:8px">Середнє за тиждень (${filled.length} ${plural(filled.length,"день","дні","днів")} з меню): <b>${avg.kcal} ккал</b>, білок ${avg.p} г${n?` · ${avg.kcal<n.goal*0.9?"менше за норму":avg.kcal>n.goal*1.1?"більше за норму":"у межах норми"}`:""}</div>`:""}
   <div class="tiny mute" style="margin-top:6px">Орієнтовно: одна порція кожної страви; хліб, напої, перекуси й олія, що лишилась на сковороді, не враховані.${n?"":" Натисніть «Моя норма», щоб розрахувати добову потребу."}</div></div>`}
