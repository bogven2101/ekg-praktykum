/* ===== Су-Джок: трипочаткова хронопунктура (за Пак Чже Ву «Триначальная хронопунктура») ===== */
const SJ_FN={2:"вказівний (II)",3:"середній (III)",4:"безіменний (IV)",5:"мізинець (V)"};
const SJ_JN=["п'ястково-фаланговий","проксимальний міжфаланговий","дистальний міжфаланговий"];
const SJ_JS=["П-Ф","ПМФ","ДМФ"];
const SJ_CAT={5:"Нейто",2:"Гетеро",4:"Гомо",3:"Нейтро"};
const SJ_MON=["січ","лют","бер","кві","тра","чер","лип","сер","вер","жов","лис","гру"];
const sjMod=n=>((n%12)+12)%12;
/* траєкторія з 12 суглобів: пальці по черзі, напрямок чергується (основа→кінчик, кінчик→основа) */
function sjCycle(order,start){const i0=order.indexOf(start),seq=[];for(let k=0;k<4;k++){const f=order[(i0+k)%4];(k%2?[2,1,0]:[0,1,2]).forEach(j=>seq.push([f,j]))}return seq}
const SJ_CREATIVE=[5,2,4,3],SJ_SIZE=[2,3,4,5];
const sjYearFinger=d=>({0:5,1:2,2:4,3:3})[((d%4)+4)%4];
function sjHour(h,m){return{h:(h+(m>=30?1:0))%24,next:h===23&&m>=30}}
/* v: homo | obj | subj */
function sjCalc(v,ev,bd){const M=ev.getMonth()+1,D=ev.getDate(),hr=sjHour(ev.getHours(),ev.getMinutes()).h;
  let seq,mi,yf=null,note="";
  if(v==="homo"){seq=sjCycle(SJ_SIZE,2);mi=sjMod(M-3)}
  else if(v==="obj"){yf=sjYearFinger(ev.getFullYear());seq=sjCycle(SJ_CREATIVE,yf);mi=M-1}
  else{const bM=bd.getMonth()+1,bD=bd.getDate(),bH=sjHour(bd.getHours(),bd.getMinutes()).h;
    yf=sjYearFinger(ev.getFullYear()-bd.getFullYear());seq=sjCycle(SJ_CREATIVE,yf);mi=M-bM;
    const di=mi+(D-bD),hi=di+(hr-bH);
    return{seq,yf,m:seq[sjMod(mi)],d:seq[sjMod(di)],h:seq[sjMod(hi)],mi:sjMod(mi),di:sjMod(di),hi:sjMod(hi),hr,note:`Відлік від дня народження (${bD}.${String(bM).padStart(2,"0")}, ${bH} год) у ${ev.getFullYear()} р.; рік життя — ${SJ_CAT[yf]}.`}}
  const di=mi+D-1,hi=di+hr;
  return{seq,yf,m:seq[sjMod(mi)],d:seq[sjMod(di)],h:seq[sjMod(hi)],mi:sjMod(mi),di:sjMod(di),hi:sjMod(hi),hr,note}}
/* схема лівої кисті, долонна поверхня (великий палець праворуч) */
const SJ_GEO={5:{x:46,top:96,w:24},4:{x:84,top:52,w:27},3:{x:122,top:38,w:28},2:{x:160,top:60,w:27}};
const SJ_BASE=168;
function sjJointXY(f,j){const g=SJ_GEO[f],L=SJ_BASE-g.top;return[g.x,[SJ_BASE,SJ_BASE-L*0.42,SJ_BASE-L*0.72][j]]}
function sjHandSVG(r,months){let s=`<svg viewBox="0 0 250 300" xmlns="http://www.w3.org/2000/svg" font-family="Manrope,sans-serif">
 <path d="M30 175Q28 150 34 ${SJ_BASE}H176Q186 168 192 180L226 150Q240 140 244 154Q246 166 236 180L200 238Q190 262 176 282H58Q36 262 32 226Z" fill="#f6e3d6" stroke="#b99a86" stroke-width="1.4"/>`;
  for(const f of [5,4,3,2]){const g=SJ_GEO[f];s+=`<rect x="${g.x-g.w/2}" y="${g.top}" width="${g.w}" height="${SJ_BASE-g.top+14}" rx="${g.w/2}" fill="#f6e3d6" stroke="#b99a86" stroke-width="1.4"/>`;
    [0,1,2].forEach(j=>{const[x,y]=sjJointXY(f,j);s+=`<path d="M${x-g.w/2+4} ${y}H${x+g.w/2-4}" stroke="#c9ab97" stroke-width="1.2"/>`});
    s+=`<text x="${g.x}" y="${g.top-5}" text-anchor="middle" font-size="9" font-weight="800" fill="#7a5a48">${["","","II","III","IV","V"][f]}</text>`}
  s+=`<path d="M206 214L232 170" stroke="#c9ab97" stroke-width="1.2"/><text x="236" y="146" font-size="9" font-weight="800" fill="#7a5a48">I</text>
  <path d="M36 ${SJ_BASE}H178" stroke="#e8d3c4" stroke-width="0"/>`;
  if(months)r.seq.forEach(([f,j],i)=>{const[x,y]=sjJointXY(f,j);s+=`<text x="${x}" y="${y-4}" text-anchor="middle" font-size="6.5" fill="#9a8476">${months[i]}</text>`});
  /* траєкторія */
  s+=`<polyline points="${r.seq.concat([r.seq[0]]).map(([f,j])=>sjJointXY(f,j).join(",")).join(" ")}" fill="none" stroke="#1f7a64" stroke-opacity=".25" stroke-width="1.4" stroke-dasharray="3 3"/>`;
  const marks={};const add=(k,c,t)=>{const key=k.join("-");(marks[key]=marks[key]||{k,items:[]}).items.push([c,t])};
  if(r.yf)add([r.yf,0],"#7a4fb0","Рік (тил)");add(r.m,"#2f6fa8","Місяць");add(r.d,"#c79a2b","День");if(r.hour!==false)add(r.h,"#b8322a","Година");
  Object.values(marks).forEach(({k,items})=>{const[x,y]=sjJointXY(k[0],k[1]);items.forEach(([c],i)=>{s+=`<circle cx="${x+(i-(items.length-1)/2)*7}" cy="${y}" r="${items.length>1?4.2:5.5}" fill="${c}" stroke="#fff" stroke-width="1.2"/>`})});
  s+=`<g font-size="8" font-weight="800"><circle cx="20" cy="292" r="4" fill="#7a4fb0"/><text x="27" y="295">рік</text><circle cx="60" cy="292" r="4" fill="#2f6fa8"/><text x="67" y="295">місяць</text><circle cx="115" cy="292" r="4" fill="#c79a2b"/><text x="122" y="295">день</text><circle cx="160" cy="292" r="4" fill="#b8322a"/><text x="167" y="295">година</text></g>`;
  return s+`<text x="125" y="12" text-anchor="middle" font-size="8.5" fill="#6f7d77">ліва кисть, долонна поверхня</text></svg>`}
function sjPointsSVG(){return `<svg viewBox="-16 0 252 120" xmlns="http://www.w3.org/2000/svg" font-family="Manrope,sans-serif">
 <ellipse cx="110" cy="60" rx="34" ry="30" fill="#f6e3d6" stroke="#b99a86" stroke-width="1.4"/>
 <g font-size="9" font-weight="800"><circle cx="110" cy="30" r="5" fill="#1f7a64"/><text x="110" y="18" text-anchor="middle">Нейто — середина долонної (інь) поверхні</text>
 <circle cx="110" cy="90" r="5" fill="#c79a2b"/><text x="110" y="110" text-anchor="middle">Нейтро — середина тильної (ян) поверхні</text>
 <circle cx="76" cy="60" r="5" fill="#2f6fa8"/><text x="68" y="57" text-anchor="end">Гетеро</text><text x="68" y="68" text-anchor="end" font-size="7.5" font-weight="600">бік мізинця</text>
 <circle cx="144" cy="60" r="5" fill="#b8322a"/><text x="152" y="57">Гомо</text><text x="152" y="68" font-size="7.5" font-weight="600">бік великого пальця</text></g></svg>`}
const SJ_INFO=`
<p>Трипочаткова хронопунктура — авторська методика Пак Чже Ву (Су-Джок Академія), що поєднує систему суглобових меридіанів кисті з «фактором часу». Кожній одиниці часу (рік, місяць, день, година) відповідає певний суглоб пальців II–V; на ньому «гармонізують» час, коли почалася або загострилася хвороба, або час лікування.</p>
<h3>Трипочаткова модель пальців</h3><ul><li><b>V — Нейто</b> (зима), <b>II — Гетеро</b> (весна), <b>IV — Гомо</b> (осінь), <b>III — Нейтро</b> (літо). Великий палець — «нульовий світ», пренатальний період (для вроджених хвороб).</li>
<li>Суглоби: дистальний — Гетеро, проксимальний П-Ф — Гомо, середній — Нейтро; приховане зап'ястя — «нульове Нейто», навколонігтьовий меридіан — «Нейто нескінченності».</li></ul>
<h3>Точки суглобового меридіана</h3><div class="svgw" id="sjPts"></div>
<h3>Три варіанти розрахунку</h3><ul>
<li><b>Гомо-варіант (двовимірний, для початківців)</b> — фіксований: рік не враховують; березень — П-Ф суглоб II пальця, далі по «хвилі» (на II і IV пальцях від основи до кінчика, на III і V — від кінчика до основи); 1-ше число — на суглобі місяця, далі по дню на суглоб; 00 год — на суглобі дня, далі по годині.</li>
<li><b>Об'єктивний</b> — від календарного року: залишок від ділення року на 4 = 0 → V, 1 → II, 2 → IV, 3 → III палець (точка року — на тильній поверхні П-Ф суглоба). Січень — на П-Ф суглобі пальця року, далі «спіраллю»: у межах пальця суглоби по черзі, перехід на наступний палець за порядком творення V → II → IV → III → V.</li>
<li><b>Суб'єктивний</b> — від дати й години народження пацієнта: рік життя за різницею років (те саме правило ділення на 4), відлік місяців, днів і годин від «річниці» народження вперед або назад тією самою спіраллю.</li></ul>
<h3>Способи впливу на знайдений суглоб</h3><ol>
<li><b>«Відкрита» точка</b> — голка перпендикулярно в Нейто-точку суглобів року (на тилі), місяця, дня, години; 20–30 хв, усі голки знімають одночасно. Якщо суглоб повторюється — беруть Гетеро-, потім Гомо-, потім Нейтро-точку (або другу голку в ту саму точку).</li>
<li><b>Трипочаткова акупунктура</b> — напр., при болю й надлишку Гомо: гальмувати Гомо, тонізувати Гетеро, тонізувати Нейтро.</li>
<li><b>Точки відповідності</b> — 4 найболючіші точки по колу суглоба (діагностична паличка), стимуляція голкою, насінням, магнітом, масажем.</li>
<li><b>Шість Енергій (Шість Кі)</b> — за домінуючою енергією хвороби.</li>
<li><b>Твіст-терапія</b> — скручування суглоба в найкомфортнішому напрямку, фіксація на кілька хвилин.</li></ol>
<p class="small">Лікувати можна на будь-якій кисті; автор радить ліву (для всіх) або диференційовано: чоловікам — ліву, жінкам — праву. Сезонні хвороби (понад місяць) — голка в кінчик пальця сезону (на межі інь-ян).</p>
<div class="warn">Методика має езотеричне обґрунтування й не має наукових доказів ефективності. Використовуйте як доповнення до встановленого діагнозу й стандартного лікування; гострі стани — за протоколами.</div>`;
function openSuJok(tab){openSheet(()=>({t:"✋ Су-Джок",h:`<div class="chips"><button data-sj="std">🖐 Системи відповідності</button><button data-sj="calc">⏱ Хронопунктура</button><button data-sj="info">Про метод</button><button data-sj="soon">Невідкладна допомога</button></div><div id="sjb"></div>`,
  after(){const draw=t=>{document.querySelectorAll("#sbox [data-sj]").forEach(b=>b.classList.toggle("on",b.dataset.sj===t));
    if(t==="info"){$("#sjb").innerHTML=`<div class="card small">${SJ_INFO}</div>`;$("#sjPts").innerHTML=sjPointsSVG();return}
    if(t==="soon"){$("#sjb").innerHTML=`<div class="card small"><p>Невідкладні стани за книгою Пак Чже Ву «Су Джок терапия в экстренных ситуациях» (2001) з'являться після фото розділів II, IV і V (техніки, внутрішні хвороби, нещасні випадки) — з «червоними прапорцями».</p><div class="warn">При зупинці кровообігу — лише стандартна СЛР за ERC 2025 (30:2, 100–120/хв, АЗД); стимуляція зон Су-Джок не замінює й не повинна переривати реанімацію.</div></div>`;return}
    if(t==="std"){sjStdUI();return}
    sjCalcUI()};draw(tab||"std");document.querySelectorAll("#sbox [data-sj]").forEach(b=>b.addEventListener("click",()=>draw(b.dataset.sj)))}}))}
let SJ=LS.get("sj",{v:"obj",bd:"",bt:"12:00"});
function sjCalcUI(){const now=new Date(),pad=n=>String(n).padStart(2,"0");
  $("#sjb").innerHTML=`<div class="card"><label class="f">Варіант розрахунку</label><select id="sjv"><option value="homo">Гомо-варіант (простий, фіксований)</option><option value="obj">Об'єктивний (від календарного року)</option><option value="subj">Суб'єктивний (від дати народження)</option></select>
   <div class="row"><div class="grow"><label class="f">Дата події / лікування</label><input type="date" id="sjd" value="${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}"></div><div style="width:110px"><label class="f">Час</label><input type="time" id="sjt" value="${pad(now.getHours())}:${pad(now.getMinutes())}"></div></div>
   <div id="sjbirth"><div class="row"><div class="grow"><label class="f">Дата народження</label><input type="date" id="sjbd" value="${SJ.bd}"></div><div style="width:110px"><label class="f">Час</label><input type="time" id="sjbt" value="${SJ.bt}"></div></div></div>
   <p class="tiny mute" style="margin:8px 0 0">Подія — початок хвороби, загострення, травма або час процедури. Година округлюється: 10:30–11:29 → 11 год.</p></div><div id="sjr"></div>`;
  $("#sjv").value=SJ.v;const run=()=>{SJ.v=$("#sjv").value;SJ.bd=$("#sjbd").value;SJ.bt=$("#sjbt").value;LS.set("sj",SJ);
    $("#sjbirth").style.display=SJ.v==="subj"?"":"none";
    const ev=new Date(`${$("#sjd").value}T${$("#sjt").value||"00:00"}`);if(isNaN(ev)){$("#sjr").innerHTML="";return}
    let bd=null;if(SJ.v==="subj"){bd=new Date(`${SJ.bd}T${SJ.bt||"12:00"}`);if(!SJ.bd||isNaN(bd)){$("#sjr").innerHTML=`<div class="note small">Введіть дату народження пацієнта.</div>`;return}}
    const r=sjCalc(SJ.v,ev,bd);
    const months=SJ.v==="subj"?null:r.seq.map((_,i)=>SJ_MON[SJ.v==="homo"?(i+2)%12:i]);
    const jt=([f,j])=>`${SJ_FN[f]} палець — <b>${SJ_JN[j]}</b> суглоб`;
    const same=[];const used={};const pt=k=>{const key=k.join("-");used[key]=(used[key]||0)+1;return["Нейто","Гетеро","Гомо","Нейтро"][Math.min(used[key]-1,3)]};
    const rows=[];if(r.yf)rows.push(["#7a4fb0","Рік",`${SJ_FN[r.yf]} палець — ${SJ.v==="subj"?"рік життя":ev.getFullYear()+" р."} (${SJ_CAT[r.yf]}); точка на <b>тильній</b> поверхні П-Ф суглоба`]);
    rows.push(["#2f6fa8","Місяць",jt(r.m)+` · точка ${pt(r.m)}`]);rows.push(["#c79a2b","День",jt(r.d)+` · точка ${pt(r.d)}`]);rows.push(["#b8322a",`Година (${r.hr} год)`,jt(r.h)+` · точка ${pt(r.h)}`]);
    $("#sjr").innerHTML=`<div class="card"><h2>🖐 Суглоби часу</h2><div class="svgw">${sjHandSVG(r,months)}</div>
     ${rows.map(([c,t,d])=>`<div class="li" style="display:flex;gap:10px;padding:8px 0;border-bottom:1px solid #00000009"><span style="width:12px;height:12px;border-radius:50%;background:${c};flex:none;margin-top:5px"></span><div><b>${t}</b><div class="small">${d}</div></div></div>`).join("")}
     ${r.note?`<p class="tiny mute">${r.note}</p>`:""}
     <div class="okb small"><b>«Відкрита» точка:</b> голки перпендикулярно в зазначені точки ${r.yf?"року, ":""}місяця, дня й години, послідовно і ритмічно, на 20–30 хв. Для цілеспрямованого лікування — трипочаткова акупунктура, 4 болючі точки відповідності по колу суглоба або твіст-терапія на суглобі дня чи години.</div>
     <p class="tiny mute">Пунктиром — траєкторія 12 суглобів${months?"; сірим — місяці цього року на суглобах":""}. За кн.: Пак Чже Ву. Триначальная хронопунктура. Перевірено на прикладах автора.</p></div>`};
  ["#sjv","#sjd","#sjt","#sjbd","#sjbt"].forEach(s=>$(s).addEventListener("input",run));run()}
