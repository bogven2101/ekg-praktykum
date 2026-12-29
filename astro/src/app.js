/* ===== Застосунок «Здоров'я, зірки та ви» ===== */
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const n360=AST.n360;
const DAY=86400000;
const MON=["січня","лютого","березня","квітня","травня","червня","липня","серпня","вересня","жовтня","листопада","грудня"];
const MONN=["Січень","Лютий","Березень","Квітень","Травень","Червень","Липень","Серпень","Вересень","Жовтень","Листопад","Грудень"];
const WD=["неділя","понеділок","вівторок","середа","четвер","п'ятниця","субота"];
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const sIdx=lon=>Math.floor(n360(lon)/30);
const SG=i=>SIGNS[(i%12+12)%12];
function fmtLon(lon,withSign=true){const l=n360(lon),d=Math.floor(l%30),m=Math.floor((l%1)*60);return `${d}°${String(m).padStart(2,"0")}′`+(withSign?` ${SG(sIdx(l)).g} ${SG(sIdx(l)).n}`:"")}
const fmtDate=t=>{const d=new Date(t);return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`};
const fmtDM=t=>{const d=new Date(t);return `${d.getDate()} ${MON[d.getMonth()]}`};
const fmtTime=t=>{const d=new Date(t);return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`};
const fmtDT=t=>`${fmtDM(t)}, ${fmtTime(t)}`;
const ymd=t=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const startDay=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
const plural=(n,a,b,c)=>{n=Math.abs(n);const m10=n%10,m100=n%100;return m10===1&&m100!==11?a:(m10>=2&&m10<=4&&(m100<10||m100>=20)?b:c)};
const DISC=`<div class="disc">⚠ Інформація має виключно пізнавальний характер і не замінює консультацію лікаря. Будь-які рішення щодо здоров'я приймайте спільно з лікарем. При невідкладному стані — телефонуйте 103.</div>`;
function tbl(h,rows){rows=rows.filter(Boolean);return `<div class="tw"><table class="t">${h?`<tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr>`:""}${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`}
const ul=a=>`<ul class="l">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`;

/* ---------- Місяць: ілюстрація фази ---------- */
function moonSVG(elong,size=74){
  const r=size/2-2,c=size/2,k=Math.cos(elong*Math.PI/180),waxing=elong<180;
  const rx=Math.abs(k)*r;
  // освітлена частина
  const sweepOuter=waxing?1:0, sweepInner=(k>0)===waxing?0:1;
  const d=`M ${c} ${c-r} A ${r} ${r} 0 0 ${sweepOuter} ${c} ${c+r} A ${rx} ${r} 0 0 ${k>0?(waxing?0:1):(waxing?1:0)} ${c} ${c-r} Z`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${c}" cy="${c}" r="${r}" fill="#262b58"/><path d="${d}" fill="#f4e7bf"/><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#ffffff22"/></svg>`}
function phaseInfo(t){const p=AST.phase(t);let i;
  if(p.age<3||p.age>=28.2)i=0;else if(p.age<13.3)i=1;else if(p.age<15.9)i=2;else i=3;
  const names=["Новолуння","Молодий Місяць","Перша чверть","Зростаючий Місяць","Повний місяць","Спадаючий Місяць","Остання чверть","Старий Місяць"];
  const e=p.elong,ni=e<22.5||e>=337.5?0:e<67.5?1:e<112.5?2:e<157.5?3:e<202.5?4:e<247.5?5:e<292.5?6:7;
  return {...p,book:PHASES[i],name:names[ni],waxing:e<180}}

/* ---------- Місяць: вхід у знак, «без курсу» ---------- */
function moonIngress(t,dir=1){const s0=sIdx(AST.lonAt("mo",t));let a=t,b=t;
  for(let i=0;i<40;i++){b=a+dir*3*3600000;if(sIdx(AST.lonAt("mo",b))!==s0)break;a=b}
  for(let i=0;i<25;i++){const m=(a+b)/2;if(sIdx(AST.lonAt("mo",m))===s0)a=m;else b=m}return dir>0?b:a}
const ASP_ANG=[0,60,90,120,180];
function voc(t){ // повертає {start,end} для знаку, в якому Місяць у момент t
  const end=moonIngress(t,1),beg=moonIngress(t,-1);
  const keys=["su","me","ve","ma","ju","sa","ur","ne","pl"];let last=null;
  const step=3600000;let prev=null;
  for(let x=beg;x<=end;x+=step){const m=AST.lonAt("mo",x),cur={};
    for(const k of keys)cur[k]=AST.lonAt(k,x);
    if(prev){for(const k of keys)for(const A of ASP_ANG)for(const sgn of (A===0||A===180?[1]:[1,-1])){
      const f=v=>{let d=n360(v.m-v.p-sgn*A);return d>180?d-360:d};
      const f0=f({m:prev.m,p:prev[k]}),f1=f({m,p:cur[k]});
      if(Math.abs(f0)<20&&Math.abs(f1)<20&&f0<0&&f1>=0){let a=x-step,b=x;
        for(let i=0;i<14;i++){const mm=(a+b)/2;const v=f({m:AST.lonAt("mo",mm),p:AST.lonAt(k,mm)});if(v<0)a=mm;else b=mm}
        if(!last||b>last.t)last={t:b,k,A}}}}
    prev={m,...cur}}
  return {start:last?last.t:beg,end,last}}

/* ---------- Затемнення та фази ---------- */
function syzygies(from,to){const out=[];let t=from-16*DAY;
  while(t<to+16*DAY){for(const tg of[0,180]){const e=AST.findElong(t,tg);if(e>=from&&e<to&&!out.some(o=>Math.abs(o.t-e)<5*DAY&&o.full===!!tg)){
      const b=Math.abs(AST.moonLat(e));out.push({t:e,full:!!tg,ecl:tg?b<1.0:b<1.55})}}t+=7*DAY}
  return out.sort((a,b)=>a.t-b.t)}
function nextEvents(t){const s=syzygies(t,t+400*DAY);return {nm:s.find(x=>!x.full),fm:s.find(x=>x.full),ecl:s.filter(x=>x.ecl).slice(0,2)}}

/* ---------- Профілі ---------- */
const CITIES=[["Івано-Франківськ",48.92,24.71,"Europe/Kiev"],["Київ",50.45,30.52,"Europe/Kiev"],["Львів",49.84,24.03,"Europe/Kiev"],["Харків",49.99,36.23,"Europe/Kiev"],["Одеса",46.48,30.73,"Europe/Kiev"],["Дніпро",48.46,35.05,"Europe/Kiev"],["Запоріжжя",47.84,35.14,"Europe/Kiev"],["Вінниця",49.23,28.47,"Europe/Kiev"],["Тернопіль",49.55,25.59,"Europe/Kiev"],["Чернівці",48.29,25.94,"Europe/Kiev"],["Ужгород",48.62,22.29,"Europe/Kiev"],["Мукачево",48.44,22.72,"Europe/Kiev"],["Луцьк",50.75,25.33,"Europe/Kiev"],["Рівне",50.62,26.25,"Europe/Kiev"],["Хмельницький",49.42,26.99,"Europe/Kiev"],["Житомир",50.25,28.66,"Europe/Kiev"],["Чернігів",51.49,31.29,"Europe/Kiev"],["Суми",50.91,34.80,"Europe/Kiev"],["Полтава",49.59,34.55,"Europe/Kiev"],["Черкаси",49.44,32.06,"Europe/Kiev"],["Кропивницький",48.51,32.26,"Europe/Kiev"],["Миколаїв",46.98,31.99,"Europe/Kiev"],["Херсон",46.64,32.61,"Europe/Kiev"],["Донецьк",48.02,37.80,"Europe/Kiev"],["Луганськ",48.57,39.31,"Europe/Kiev"],["Сімферополь",44.95,34.10,"Europe/Simferopol"],["Севастополь",44.62,33.53,"Europe/Simferopol"],["Коломия",48.53,25.04,"Europe/Kiev"],["Калуш",49.03,24.37,"Europe/Kiev"],["Надвірна",48.63,24.58,"Europe/Kiev"],["Кишинів",47.01,28.86,"Europe/Chisinau"],["Варшава",52.23,21.01,"Europe/Warsaw"],["Краків",50.06,19.94,"Europe/Warsaw"],["Прага",50.08,14.44,"Europe/Prague"],["Берлін",52.52,13.40,"Europe/Berlin"],["Відень",48.21,16.37,"Europe/Vienna"],["Будапешт",47.50,19.04,"Europe/Budapest"],["Бухарест",44.43,26.10,"Europe/Bucharest"],["Рим",41.90,12.50,"Europe/Rome"],["Мілан",45.46,9.19,"Europe/Rome"],["Мадрид",40.42,-3.70,"Europe/Madrid"],["Лісабон",38.72,-9.14,"Europe/Lisbon"],["Париж",48.86,2.35,"Europe/Paris"],["Лондон",51.51,-0.13,"Europe/London"],["Торонто",43.65,-79.38,"America/Toronto"],["Нью-Йорк",40.71,-74.01,"America/New_York"],["Чикаго",41.88,-87.63,"America/Chicago"]];
let profiles=store.get("astro-profiles",[]),activeId=store.get("astro-active",null);
const activeProfile=()=>profiles.find(p=>p.id===activeId)||profiles[0]||null;

/* ---------- Натальна карта ---------- */
function dignity(k,si){const p=PL[k];if(!p.dom)return null;
  if(p.dom.includes(si))return {n:"Обитель (власний знак)",c:"ok",strong:true};
  if(p.exa===si)return {n:"Екзальтація",c:"ok",strong:true};
  if(["su","mo","me","ve","ma","ju","sa"].includes(k)){
    if(p.dom.some(x=>(x+6)%12===si))return {n:"Вигнання",c:"red",weak:true};
    if(p.exa!=null&&(p.exa+6)%12===si)return {n:"Падіння",c:"red",weak:true}}
  return null}
function critDeg(lon){const si=sIdx(lon),d=Math.floor(n360(lon)%30);return QUAL[SG(si).q].crit.includes(d)}
function aspectsOf(pos,keys){const out=[];
  for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++){const a=keys[i],b=keys[j];
    let d=Math.abs(n360(pos[a]-pos[b]));if(d>180)d=360-d;
    for(const A of ASPECTS){let orb=A.orb+((a==="su"||a==="mo"||b==="su"||b==="mo")?1:0);
      if(Math.abs(d-A.a)<=orb){out.push({a,b,asp:A,orb:Math.abs(d-A.a)});break}}}
  return out.sort((x,y)=>x.orb-y.orb)}
const AFFL=["ma","sa","ur","ne","pl"];
function computeChart(p){
  const t=AST.localToUTC(p.y,p.m,p.d,p.timeKnown?p.h:12,p.timeKnown?p.mi:0,p.tz,p.off);
  const P=AST.positions(t),pos={};for(const k of PORD)pos[k]=P[k].lon;
  let H=null;if(p.timeKnown)H=AST.houses(t,p.lat,p.lon);
  const house=k=>H?AST.houseOf(pos[k],H.cusps):null;
  const asp=aspectsOf(pos,PORD);
  const hasAsp=(a,b,types)=>asp.find(x=>((x.a===a&&x.b===b)||(x.a===b&&x.b===a))&&types.includes(x.asp.a));
  // слабкі планети
  const weak={};
  for(const k of ["su","mo","me","ve","ma","ju","sa"]){const why=[];const dg=dignity(k,sIdx(pos[k]));if(dg&&dg.weak)why.push(dg.n.toLowerCase());
    for(const m of AFFL){if(m===k)continue;const h=hasAsp(k,m,[90,180]);if(h)why.push(`${h.asp.n.toLowerCase()} з ${PL[m].n==="Марс"?"Марсом":PL[m].n==="Сатурн"?"Сатурном":PL[m].n==="Уран"?"Ураном":PL[m].n==="Нептун"?"Нептуном":"Плутоном"}`);
      if((m==="sa"||m==="ma")&&hasAsp(k,m,[0]))why.push(`кон'юнкція з ${m==="sa"?"Сатурном":"Марсом"}`)}
    if(why.length)weak[k]=why}
  // навантаження знаків
  const cnt=new Array(12).fill(0);for(const k of PORD)cnt[sIdx(pos[k])]++;
  const ascS=H?sIdx(H.asc):null;
  const load=si=>cnt[si]+(ascS===si?1:0);
  // стихії (Сонце, Місяць, ASC — подвійна вага)
  const el={fire:0,earth:0,air:0,water:0};
  for(const k of PORD)el[SG(sIdx(pos[k])).el]+=(k==="su"||k==="mo")?2:1;if(H)el[SG(ascS).el]+=2;
  const domEl=Object.entries(el).sort((a,b)=>b[1]-a[1])[0][0];
  return {t,P,pos,H,house,asp,hasAsp,weak,cnt,load,ascS,el,domEl,p}}

/* перевірка «формул хвороб» */
function formulas(C,now){
  const T=AST.positions(now),tl=k=>T[k].lon;
  const conjT=(k,natal,orb=3)=>{let d=Math.abs(n360(tl(k)-C.pos[natal]));if(d>180)d=360-d;return d<=orb};
  const aspT=(k,natal,A,orb=3)=>{let d=Math.abs(n360(tl(k)-C.pos[natal]));if(d>180)d=360-d;return Math.abs(d-A)<=orb};
  const inH=(k,hs)=>C.H&&hs.includes(C.house(k));
  const L=si=>C.load(si)>=2;
  const satIn=sis=>sis.includes(sIdx(C.pos.sa));
  const ascIn=sis=>C.H&&sis.includes(C.ascS);
  const w=k=>!!C.weak[k];
  const sq=(a,b)=>!!C.hasAsp(a,b,[90]);
  const hard=(a,b)=>!!C.hasAsp(a,b,[90,180]);
  const six=C.H?PORD.filter(k=>C.house(k)===6):[];
  const R={
   cardio:[[hard("su","sa")||hard("su","ur"),"Сонце □/☍ Сатурн або Уран"],[L(4),"Знак Лева навантажений (≥ 2 тіл або ASC)"],[satIn([4]),"Сатурн (хронічна зона) у Леві"],[ascIn([4]),"Асцендент у Леві"],[aspT("sa","su",90),"Зараз: транзитний Сатурн □ натальне Сонце"]],
   gi:[[sq("mo","ma"),"Місяць □ Марс (гіперацидний тип)"],[sq("mo","sa"),"Місяць □ Сатурн (атрофічний тип)"],[six.length>0,"6-й будинок активований"+(six.length?` (${six.map(k=>PL[k].n).join(", ")})`:"")],[w("me"),"Меркурій уражений"],[satIn([3,5]),"Сатурн (хронічна зона) у Раку або Діві"],[ascIn([5]),"Асцендент у Діві"]],
   kid:[[!!C.hasAsp("mo","ju",[0,60,90,120,180])&&C.P.ju.retro,"Місяць в аспекті з ретроградним Юпітером"],[C.H&&C.house("me")===7,"Меркурій у 7-му будинку"],[L(6),"Знак Терезів навантажений"],[satIn([6]),"Сатурн (хронічна зона) у Терезах"],[w("ve"),"Венера (управитель нирок) уражена"]],
   oda:[[sq("sa","ma"),"Сатурн □ Марс (запальний артрит)"],[L(9),"Знак Козорога навантажений"],[satIn([9]),"Сатурн у Козорозі"],[w("sa"),"Сатурн уражений"],[conjT("sa","ma"),"Зараз: транзитний Сатурн через натальний Марс"]],
   psy:[[sq("mo","ne")||sq("mo","pl"),"Місяць □ Нептун або □ Плутон"],[inH("ne",[6,12]),"Нептун у 6-му або 12-му будинку"],[sq("sa","mo"),"Сатурн □ Місяць"],[w("mo"),"Місяць уражений"]],
   resp:[[L(2)||L(5),"Близнюки або Діва навантажені"],[[8,11].includes(sIdx(C.pos.me)),"Меркурій у вигнанні (Стрілець, Риби)"],[satIn([2]),"Сатурн (хронічна зона) у Близнюках"],[sIdx(tl("sa"))===2,"Зараз: транзитний Сатурн у Близнюках"]],
   rep:[[L(7),"Скорпіон навантажений"],[w("ve")||w("ma"),"Венера або Марс уражені"],[satIn([7]),"Сатурн (хронічна зона) у Скорпіоні"],[conjT("pl","ve"),"Зараз: транзитний Плутон через натальну Венеру"]]};
  return FORMULAS.map(f=>{const ind=R[f.id].filter(x=>x[0]);return {...f,ind,all:R[f.id]}})}

/* критичні точки року */
function addMonths(t,m){const d=new Date(t);const day=d.getDate();d.setMonth(d.getMonth()+m);if(d.getDate()<day)d.setDate(0);return d.getTime()}
function cyclePoints(p,now){
  let bd=new Date(new Date(now).getFullYear(),p.m-1,p.d).getTime();if(bd>startDay(now))bd=new Date(new Date(now).getFullYear()-1,p.m-1,p.d).getTime();
  const sunS=sIdx(computeChartCached(p).pos.su);
  const pts=[0,3,6,9].map((m,i)=>({i,t:addMonths(bd,m),sign:(sunS+i*3)%12}));
  const nextBd=new Date(new Date(bd).getFullYear()+1,p.m-1,p.d).getTime();
  pts.push({i:4,t:nextBd,sign:sunS,next:true});
  return {bd,nextBd,pts,sunS}}
let chartCache={};
function computeChartCached(p){const key=JSON.stringify([p.y,p.m,p.d,p.h,p.mi,p.timeKnown,p.lat,p.lon,p.tz,p.off]);if(!chartCache[key])chartCache[key]=computeChart(p);return chartCache[key]}

/* цикли Сатурна — точні дати */
function saturnCycles(C){const s0=C.pos.sa,out=[];let prevL=s0,cum=0,maxc=0;const step=5*DAY;
  const nm=["Повернення","Перша квадратура Сатурна","Опозиція Сатурна","Друга квадратура Сатурна"],ord=["Перше","Друге","Третє","Четверте"];
  for(let t=C.t+step;t<C.t+92*365.25*DAY;t+=step){const l=AST.lonAt("sa",t);let dl=l-prevL;if(dl>180)dl-=360;if(dl<-180)dl+=360;cum+=dl;prevL=l;
    if(cum>maxc){const k0=Math.floor(maxc/90),k1=Math.floor(cum/90);for(let k=k0+1;k<=k1;k++){const r=k%4;out.push({t,A:r===0?360:r*90,name:r===0?`${ord[k/4-1]||""} повернення Сатурна`:nm[r]})}maxc=cum}}
  return out}
/* ---------- Колесо натальної карти (SVG) ---------- */
function wheelSVG(C){
  const S=360,c=S/2,R1=172,R2=146,R3=122,R4=70;const asc=C.H?C.H.asc:0;
  const ang=l=>(180+n360(l-asc))*Math.PI/180;const X=(l,r)=>c+r*Math.cos(ang(l)),Y=(l,r)=>c-r*Math.sin(ang(l));
  const elc={fire:"#ff8a6b",earth:"#8fd18a",air:"#9ec9ff",water:"#7f9bff"};
  let s=`<svg class="wheel" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" xmlns="http://www.w3.org/2000/svg">`;
  s+=`<circle cx="${c}" cy="${c}" r="${R1}" fill="#12163d" stroke="#e7bd5c66"/><circle cx="${c}" cy="${c}" r="${R2}" fill="#0f1334" stroke="#e7bd5c44"/><circle cx="${c}" cy="${c}" r="${R4}" fill="#0c0f2b" stroke="#ffffff18"/>`;
  for(let i=0;i<12;i++){const l=i*30;s+=`<line x1="${X(l,R2)}" y1="${Y(l,R2)}" x2="${X(l,R1)}" y2="${Y(l,R1)}" stroke="#e7bd5c55"/>`;
    const m=l+15;s+=`<text x="${X(m,(R1+R2)/2)}" y="${Y(m,(R1+R2)/2)}" fill="${elc[SIGNS[i].el]}" font-size="15" text-anchor="middle" dominant-baseline="central">${SIGNS[i].g}&#xFE0E;</text>`}
  if(C.H){C.H.cusps.forEach((cu,i)=>{const ax=i%3===0;s+=`<line x1="${X(cu,R4)}" y1="${Y(cu,R4)}" x2="${X(cu,R2)}" y2="${Y(cu,R2)}" stroke="${ax?"#e7bd5c":"#ffffff30"}" stroke-width="${ax?1.6:1}"/>`;
      const nx=C.H.cusps[(i+1)%12],mid=cu+n360(nx-cu)/2;s+=`<text x="${X(mid,R4+10)}" y="${Y(mid,R4+10)}" fill="#a3a6c4" font-size="9" text-anchor="middle" dominant-baseline="central">${i+1}</text>`});
    s+=`<text x="${X(C.H.asc,R4+16)}" y="${Y(C.H.asc,R4+16)-6}" fill="#f6d991" font-size="9" text-anchor="middle">ASC</text>`;
    s+=`<text x="${X(C.H.mc,R1)}" y="${Y(C.H.mc,R1)-4}" fill="#f6d991" font-size="10" text-anchor="middle">MC</text>`}
  // аспекти
  for(const a of C.asp){if(a.asp.a===0)continue;const col=a.asp.hard?"#ff7a7a":"#6fd6a3";s+=`<line x1="${X(C.pos[a.a],R4)}" y1="${Y(C.pos[a.a],R4)}" x2="${X(C.pos[a.b],R4)}" y2="${Y(C.pos[a.b],R4)}" stroke="${col}" stroke-opacity="${a.asp.a===60||a.asp.a===120?.45:.6}" stroke-width="1"/>`}
  // планети з розведенням
  const pl=PORD.map(k=>({k,l:C.pos[k],d:C.pos[k]})).sort((a,b)=>a.l-b.l);
  for(let it=0;it<30;it++){let mv=false;for(let i=0;i<pl.length;i++){const a=pl[i],b=pl[(i+1)%pl.length];let gap=n360(b.d-a.d);if(pl.length>1&&gap<9){a.d-=(9-gap)/2;b.d+=(9-gap)/2;mv=true}}if(!mv)break}
  for(const q of pl){s+=`<line x1="${X(q.l,R2)}" y1="${Y(q.l,R2)}" x2="${X(q.l,R2-6)}" y2="${Y(q.l,R2-6)}" stroke="#f6d991"/>`;
    s+=`<text x="${X(q.d,R3-6)}" y="${Y(q.d,R3-6)}" fill="${C.weak[q.k]?"#ffb3b3":"#f4ecd2"}" font-size="17" text-anchor="middle" dominant-baseline="central">${PL[q.k].g}&#xFE0E;</text>`;
    if(C.P[q.k].retro)s+=`<text x="${X(q.d,R3-22)}" y="${Y(q.d,R3-22)}" fill="#ffb3b3" font-size="8" text-anchor="middle" dominant-baseline="central">R</text>`}
  return s+`</svg>`}

/* ---------- Сьогодні ---------- */
function dayInfo(t){
  const P=AST.positions(t),moonS=sIdx(P.mo.lon),ph=phaseInfo(t),dow=new Date(t).getDay();
  return {P,moonS,ph,dow}}
function renderDay(t,personal=true,compact=false){
  const I=dayInfo(t),S=SG(I.moonS),ph=I.ph;
  const ingr=moonIngress(t,1),V=voc(t);
  const dayS=startDay(t),dayE=dayS+DAY;
  const vocToday=V.start<dayE&&V.end>dayS;
  const ev=syzygies(dayS-DAY,dayE+DAY).filter(e=>e.t>=dayS&&e.t<dayE);
  const full=ph.book.n==="Повний місяць"||ev.some(e=>e.full);
  let h=`<div class="card"><div class="moonbig">${moonSVG(ph.elong)}<div><div class="tiny mute">${esc(WD[I.dow])}, ${fmtDate(t)}</div><div class="big">${S.g} Місяць у ${S.loc}</div><div class="small">${ph.name} · освітлено ${Math.round(ph.illum*100)}% · вік ${ph.age.toFixed(1)} доби</div></div></div>
   <div class="small mute" style="margin-top:8px">Перехід у ${SG(I.moonS+1).loc} — ${fmtDT(ingr)}</div>`;
  for(const e of ev)h+=`<div class="${e.ecl?"alert":"warn"}">${e.full?"🌕 Повний місяць":"🌑 Новолуння"} о ${fmtTime(e.t)}${e.ecl?` — <b>${e.full?"місячне":"сонячне"} затемнення</b>. Уникайте планових операцій ±2 тижні.`:""}</div>`;
  if(vocToday)h+=`<div class="warn">⊘ <b>Місяць без курсу</b>: ${fmtDT(Math.max(V.start,dayS-DAY*3))} → ${fmtDT(V.end)}. За книгою — непередбачувані результати; не плануйте операцій і важливих процедур.</div>`;
  h+=`</div>`;
  h+=`<div class="card"><h2>🫀 Активізовані органи</h2><div class="kv"><b>Органи</b><span>${S.mo[0]}</span><b>Прояви</b><span>${S.mo[1]}</span><b>Порада</b><span>${S.mo[2]}</span></div>
   <h3>✂ Золоте правило хірургії</h3><div class="small">Сьогодні уникати операцій на: <b>${S.surg.toLowerCase()}</b>.${full?" <span class='pill red'>Повний місяць — плановим операціям не сприятливо</span>":""}${ph.book.n==="Спадаючий Місяць"&&!vocToday?" <span class='pill ok'>Спадаючий Місяць — сприятливіший час</span>":""}</div></div>`;
  h+=`<div class="card"><h2>${ph.book.i} ${ph.book.n} <span class="tiny mute">(дні ${ph.book.days})</span></h2><div class="kv"><b>Рекомендовано</b><span>${ph.book.rec}</span><b>Уникати</b><span>${ph.book.av}</span></div></div>`;
  const rx=[];if(I.P.me.retro)rx.push(["☿ Меркурій ретроградний",`<b>Уникати:</b> ${MERC_RX.av.join("; ").toLowerCase()}.<br><b>Оптимально:</b> ${MERC_RX.ok.join("; ").toLowerCase()}.`]);
  if(I.P.ma.retro)rx.push(["♂ Марс ретроградний",`${MARS_RX.slice(0,3).join("; ")}. Скоротіть тренування на 30–50%, уникайте силових видів спорту та планових операцій; йога, тай-чі, плавання.`]);
  if(rx.length)h+=`<div class="card"><h2>℞ Ретроградні планети</h2>${rx.map(r=>`<div class="warn"><b>${r[0]}</b><br>${r[1]}</div>`).join("")}</div>`;
  if(!compact){const w=WEEK[I.dow],pl=PL[w[1]];
    h+=`<div class="card"><h2>${pl.g} День ${pl.gen}</h2><div class="kv"><b>Органи уваги</b><span>${w[2]}</span><b>Трави</b><span>${w[3]}</span><b>Активність</b><span>${w[4]}</span></div></div>`;
    const mo=new Date(t).getMonth(),se=SEASONS[[3,3,0,0,0,1,1,1,2,2,2,3][mo]];
    h+=`<div class="card"><h2>${se.i} ${se.n} <span class="tiny mute">${se.s}</span></h2><div class="kv"><b>Характерні</b><span>${se.ill}</span><b>Рекомендації</b><span>${se.rec}</span></div></div>`}
  if(personal){const p=activeProfile();if(p)h+=personalToday(p,t,I)}
  return h}
function personalToday(p,t,I){const C=computeChartCached(p),cp=cyclePoints(p,t),msg=[];
  const mS=I.moonS;
  if(mS===sIdx(C.pos.su))msg.push(STRONG_MOON[0]);
  if(C.H&&mS===C.ascS)msg.push(STRONG_MOON[1]);
  const ws=Object.keys(C.weak).filter(k=>sIdx(C.pos[k])===mS);if(ws.length)msg.push(STRONG_MOON[2]+` (${ws.map(k=>PL[k].n).join(", ")})`);
  if(mS===(sIdx(C.pos.mo)+6)%12)msg.push(STRONG_MOON[3]);
  const td=startDay(t);let near=cp.pts.filter(x=>x.t>=td).sort((a,b)=>a.t-b.t)[0];const dd=Math.round((near.t-td)/DAY);
  const pre=(cp.nextBd-td)/DAY,post=(td-cp.bd)/DAY;
  let zone="";if(pre<=30&&pre>0)zone=ZONES[0];else if(post>=0&&post<14)zone=ZONES[1];else if(Math.abs(post-182)<=10)zone=ZONES[2];
  let h=`<div class="card"><h2>👤 Для: ${esc(p.name)}</h2>`;
  h+=msg.length?msg.map(m=>`<div class="warn">☾ ${m}</div>`).join(""):`<div class="small mute">Сьогодні Місяць не утворює особливо сильних транзитів до вашої карти.</div>`;
  const nm=near.next?"День народження":POINTS[near.i].join?POINTS[near.i][0]:"";
  h+=`<div class="small" style="margin-top:6px">Найближча критична точка: <b>${near.next?"День народження":POINTS[near.i][0]}</b> — ${fmtDate(near.t)} ${dd===0?"(<b>сьогодні</b>)":`(через ${dd} ${plural(dd,"день","дні","днів")})`}</div>`;
  if(zone)h+=`<div class="alert"><b>${zone[0]}</b> (${zone[1].toLowerCase()}): ${zone[2]}. Стратегія: ${zone[3].toLowerCase()}.</div>`;
  return h+`<div class="row" style="margin-top:8px"><button class="btn sm sec" onclick="go('chart')">Моя карта →</button></div></div>`}
function renderToday(){const now=Date.now();
  let h=renderDay(now);
  const ne=nextEvents(now);
  h+=`<div class="card"><h2>📅 Найближчі події</h2><div class="kv"><b>🌑 Новолуння</b><span>${fmtDT(ne.nm.t)}</span><b>🌕 Повний місяць</b><span>${fmtDT(ne.fm.t)}</span>${ne.ecl.map(e=>`<b>${e.full?"🌘 Місячне":"🌒 Сонячне"} затемнення</b><span>${fmtDate(e.t)}</span>`).join("")}</div></div>`;
  const hr=new Date(now).getHours();const oc=ORGCLOCK.find(r=>{const a=r[0],b=(r[0]+2)%24;return a<b?hr>=a&&hr<b:(hr>=a||hr<b)});
  h+=`<div class="card"><h2>🕐 Годинник органів ТКМ</h2><div class="small mute">${String(oc[0]).padStart(2,"0")}:00–${String((oc[0]+2)%24).padStart(2,"0")}:00 · меридіан ${oc[1]} · ${oc[7]}</div><div class="kv" style="margin-top:6px"><b>Функція</b><span>${oc[2]}</span><b>Рекомендовано</b><span>${oc[5]}</span><b>Уникати</b><span>${oc[6]}</span></div><div class="row" style="margin-top:8px"><button class="btn sm sec" onclick="openArt('clock')">Уся доба →</button></div></div>`;
  if(!activeProfile())h+=`<div class="card"><h2>✴︎ Персональний розрахунок</h2><div class="small">Введіть дату, час і місце народження — застосунок побудує натальну карту, розшифрує її за книгою та розрахує ваші критичні точки року.</div><div style="margin-top:10px"><button class="btn" onclick="go('chart')">Додати дані народження</button></div></div>`;
  h+=DISC;$("v-today").innerHTML=h}

/* ---------- Моя карта ---------- */
function profileForm(p){p=p||{name:"",y:1980,m:1,d:1,h:12,mi:0,timeKnown:true,city:"Івано-Франківськ",lat:48.92,lon:24.71,tz:"Europe/Kiev",off:""};
  const dv=`${p.y}-${String(p.m).padStart(2,"0")}-${String(p.d).padStart(2,"0")}`,tv=`${String(p.h).padStart(2,"0")}:${String(p.mi).padStart(2,"0")}`;
  return `<label class="f">Ім'я (для кого карта)</label><input id="pf-name" value="${esc(p.name)}" placeholder="Наприклад: Я, мама, син">
   <label class="f">Дата народження</label><input id="pf-date" type="date" value="${dv}" min="1900-01-01" max="2100-12-31">
   <label class="f">Час народження</label><div class="row"><input id="pf-time" type="time" value="${tv}" ${p.timeKnown?"":"disabled"}><label class="row small" style="flex:none;gap:6px"><input id="pf-unk" type="checkbox" ${p.timeKnown?"":"checked"}> невідомий</label></div>
   <div class="tiny mute">Без точного часу не розраховуються Асцендент і будинки; знак Місяця може бути неточним.</div>
   <label class="f">Місце народження</label><select id="pf-city">${CITIES.map(c=>`<option ${c[0]===p.city?"selected":""}>${c[0]}</option>`).join("")}<option value="__" ${p.city==="__"?"selected":""}>Інше місце (ввести координати)…</option></select>
   <div id="pf-man" style="display:${p.city==="__"?"block":"none"}"><div class="grid2"><div><label class="f">Широта (пн +)</label><input id="pf-lat" type="number" step="0.01" value="${p.lat}"></div><div><label class="f">Довгота (сх +)</label><input id="pf-lon" type="number" step="0.01" value="${p.lon}"></div></div>
   <label class="f">Часовий пояс у момент народження, год від UTC (порожньо — як у Києві з урахуванням історії)</label><input id="pf-off" type="number" step="0.5" value="${p.off===""||p.off==null?"":p.off/60}" placeholder="напр. 2 або 3"></div>
   <div class="row" style="margin-top:14px"><button class="btn" id="pf-save">Розрахувати карту</button>${p.id?`<button class="btn sec" id="pf-del">Видалити</button>`:""}</div>`}
function bindForm(p){$("pf-unk").onchange=e=>{$("pf-time").disabled=e.target.checked};
  $("pf-city").onchange=e=>{$("pf-man").style.display=e.target.value==="__"?"block":"none"};
  $("pf-save").onclick=()=>{const dv=$("pf-date").value;if(!/^\d{4}-\d\d-\d\d$/.test(dv)){alertBox("Вкажіть дату народження");return}
    const [y,m,d]=dv.split("-").map(Number);const unk=$("pf-unk").checked;const [hh,mm]=($("pf-time").value||"12:00").split(":").map(Number);
    const city=$("pf-city").value;let lat,lon,tz="Europe/Kiev",off="";
    if(city==="__"){lat=parseFloat($("pf-lat").value);lon=parseFloat($("pf-lon").value);const o=$("pf-off").value;off=o===""?"":Math.round(parseFloat(o)*60);if(isNaN(lat)||isNaN(lon)||Math.abs(lat)>89||Math.abs(lon)>180){alertBox("Перевірте координати");return}}
    else{const c=CITIES.find(x=>x[0]===city);lat=c[1];lon=c[2];tz=c[3]}
    const np={id:p&&p.id||("p"+Date.now()),name:$("pf-name").value.trim()||"Моя карта",y,m,d,h:unk?12:hh,mi:unk?0:mm,timeKnown:!unk,city,lat,lon,tz,off};
    const i=profiles.findIndex(x=>x.id===np.id);if(i>=0)profiles[i]=np;else profiles.push(np);activeId=np.id;store.set("astro-profiles",profiles);store.set("astro-active",activeId);
    closeSheet();renderChart();renderToday();renderCal()};
  if($("pf-del"))$("pf-del").onclick=()=>{if(!confirmBox("Видалити цю карту?"))return;profiles=profiles.filter(x=>x.id!==p.id);activeId=profiles[0]?profiles[0].id:null;store.set("astro-profiles",profiles);store.set("astro-active",activeId);closeSheet();renderChart();renderToday();renderCal()}}
function alertBox(m){try{alert(m)}catch(e){}}
function confirmBox(m){try{return confirm(m)}catch(e){return true}}
function editProfile(p){openSheet(p?"Редагувати дані":"Нова карта",(p?"":`<div class="row wrap" style="gap:8px;margin-bottom:6px"><button class="btn sm" onclick="scanQR()">📷 Сканувати QR</button>${photoBtn()}<button class="btn sec sm" onclick="pasteLink()">🔗 Посилання</button></div><div class="tiny mute">…або введіть дані вручну:</div>`)+profileForm(p));bindForm(p);bindPhoto()}
function renderChart(){const v=$("v-chart");const p=activeProfile();
  let h=`<div class="prof">${profiles.map(x=>`<button class="${p&&x.id===p.id?"on":""}" data-pid="${x.id}">${esc(x.name)}</button>`).join("")}<button data-pid="__new">＋ Додати</button></div>`;
  if(!p){v.innerHTML=h+`<div class="card"><h2>✴︎ Ваш астромедичний профіль</h2><div class="small">За алгоритмом розділу XX книги: знак Сонця, Місяця, Асцендент, Сатурн, 6-й будинок, домінуюча стихія і чотири критичні точки року.</div>${profileForm(null)}</div>${importButtons()}${DISC}`;bindForm(null);bindProf();bindPhoto();return}
  const C=computeChartCached(p),now=Date.now();
  const su=SG(sIdx(C.pos.su)),mo=SG(sIdx(C.pos.mo)),as=C.H?SG(C.ascS):null,sa=SG(sIdx(C.pos.sa));
  h+=`<div class="card"><div class="row"><div style="flex:1"><h2 style="margin:0">${esc(p.name)}</h2><div class="small mute">${p.d} ${MON[p.m-1]} ${p.y}${p.timeKnown?`, ${String(p.h).padStart(2,"0")}:${String(p.mi).padStart(2,"0")}`:" (час невідомий)"} · ${p.city==="__"?`${p.lat}°, ${p.lon}°`:esc(p.city)}</div></div><button class="btn sm sec" id="b-share" title="Поділитися">⤴</button><button class="btn sm sec" id="b-edit" style="margin-left:6px">✎</button></div>
   <div class="trio"><div><i>${su.g}</i><b>${su.n}</b><small>Сонце</small></div><div><i>${mo.g}</i><b>${mo.n}</b><small>Місяць${p.timeKnown?"":" ≈"}</small></div><div><i>${as?as.g:"—"}</i><b>${as?as.n:"невідомо"}</b><small>Асцендент</small></div></div>
   ${wheelSVG(C)}<div class="legend"><span><i style="background:#ff7a7a"></i>напружені аспекти</span><span><i style="background:#6fd6a3"></i>гармонійні</span><span><i style="background:#ffb3b3"></i>ослаблена планета</span>${C.H?`<span>будинки: ${C.H.sys}</span>`:""}</div></div>`;
  // Профіль за шаблоном XX.2
  const six=C.H?SG(sIdx(C.H.cusps[5])):null;const E=ELEM[C.domEl];
  const ascRuler=as?as.rk[0]:null;
  h+=`<div class="card"><h2>📋 Мій астромедичний профіль</h2>${tbl(null,[
    [`<b>Знак Сонця</b><br>${su.g} ${su.n}`,`<b>Органи уваги:</b> ${su.org.toLowerCase()}<br><span class="mute small">Схильності: ${su.tend.toLowerCase()}</span>`],
    [`<b>Знак Місяця</b><br>${mo.g} ${mo.n}`,`<b>Психосоматичні органи:</b> ${mo.org.toLowerCase()}<br><span class="mute small">${mo.ps}</span>`],
    [`<b>Асцендент</b><br>${as?as.g+" "+as.n:"—"}`,as?`<b>Конституційний тип:</b> ${ELEM[as.el].n.toLowerCase()} (${ELEM[as.el].con.toLowerCase()})<br><span class="mute small">Управитель ASC — ${PL[ascRuler].n} у ${SG(sIdx(C.pos[ascRuler])).loc}${C.weak[ascRuler]?" — <span style='color:#ffb3b3'>ослаблений</span>":""}: «планета-охоронець» тіла</span>`:`<span class="mute">потрібен точний час народження</span>`],
    [`<b>Знак Сатурна</b><br>${sa.g} ${sa.n}`,`<b>Хронічна зона:</b> ${sa.org.toLowerCase()}`],
    [`<b>6-й будинок</b><br>${six?six.g+" "+six.n:"—"}`,six?`<b>Поточне здоров'я:</b> ${six.org.toLowerCase()}${PORD.filter(k=>C.house(k)===6).length?`<br><span class="small">Планети в 6-му: ${PORD.filter(k=>C.house(k)===6).map(k=>PL[k].n).join(", ")}</span>`:""}`:`<span class="mute">потрібен точний час</span>`],
    (()=>{const bd=new Date(C.t);const dt=druidOf(bd.getMonth()+1,bd.getDate());
      return dt?[`<b>Дерево друїдів</b><br>🌳 ${dt.t}`,
        `<i>${dt.lat}</i>${dt.fix?` <span class="pill">${dt.fix}</span>`:""}`+
        `<br><span class="small">Період: ${druidRange(dt)}.</span>`+
        `<br><span class="tiny mute">Кельтський календар дерев — реконструкція XX ст. `+
        `Це календарний знак, а не лікарське призначення: фітотерапія з нього не випливає.</span>`+
        (dt.med?`<details class="acc" style="margin-top:8px"><summary><span>🌿</span><div>`+
        `<span class="small">Чи застосовується ця рослина в медицині</span></div></summary>`+
        `<div class="in"><span class="small">${dt.med}</span>`+
        `<div class="tiny mute" style="margin-top:6px">Довідка з фітотерапії, незалежна від `+
        `гороскопу: рослина має це застосування незалежно від дати народження.</div></div></details>`:"")]
      :null})(),
    [`<b>Домінуюча стихія</b><br>${E.i} ${E.n}`,`<b>${E.con}.</b> Слабкості: ${E.weak.toLowerCase()}<br><b>Рекомендації:</b> ${E.rec.toLowerCase()}`]])}
   <div class="tiny mute">Стихії: ${Object.entries(C.el).map(([k,v])=>`${ELEM[k].i} ${v}`).join(" · ")} (Сонце, Місяць і ASC — подвійна вага)</div></div>`;
  // Планети
  h+=`<div class="card"><h2>🪐 Положення планет</h2>${tbl(["","Знак","Буд.","Стан"],PORD.map(k=>{const si=sIdx(C.pos[k]),dg=dignity(k,si);
     const st=[];if(C.P[k].retro)st.push(`<span class="pill">R ретро</span>`);if(dg)st.push(`<span class="pill ${dg.c}">${dg.n}</span>`);if(critDeg(C.pos[k]))st.push(`<span class="pill gold">критичний ступінь</span>`);if(C.weak[k]&&!(dg&&dg.weak))st.push(`<span class="pill red">ослаблена</span>`);
     return [`<b>${PL[k].g} ${PL[k].n}</b>`,fmtLon(C.pos[k]),C.H?C.house(k):"—",st.join("")||"<span class='mute'>—</span>"]}))}
   ${C.H?`<div class="small mute">ASC ${fmtLon(C.H.asc)} · MC ${fmtLon(C.H.mc)} · ☊ Раху ${fmtLon(C.P.nn.lon)}</div>`:`<div class="small mute">☊ Раху ${fmtLon(C.P.nn.lon)}</div>`}
   <div class="tiny mute" style="margin-top:6px">Натисніть на назву знаку чи планети в «Довіднику», щоб прочитати повний опис.</div></div>`;
  // Будинки хвороби
  if(C.H){const rows=[1,6,8,12].map(hn=>{const ps=PORD.filter(k=>C.house(k)===hn);return [`<b>${hn}-й</b><br><span class="tiny mute">${HOUSES[hn][0]}</span>`,`${SG(sIdx(C.H.cusps[hn-1])).g} ${SG(sIdx(C.H.cusps[hn-1])).n}${ps.length?` · <b>${ps.map(k=>PL[k].g+" "+PL[k].n).join(", ")}</b>`:""}<br><span class="small mute">${HOUSES[hn][1]}</span>`]});
    h+=`<div class="card"><h2>🏛 Будинки здоров'я</h2>${tbl(null,rows)}<div class="small mute">Ключовий принцип: несприятливі планети в 6-му, 8-му або 12-му будинках підвищують схильність до захворювань відповідних систем.</div></div>`}
  // Слабкі планети → трави, харчування
  const wk=Object.keys(C.weak);
  h+=`<div class="card"><h2>🌿 Ослаблені планети: підтримка</h2>${wk.length?wk.map(k=>`<div style="margin:8px 0"><b>${PL[k].g} ${PL[k].n}</b> <span class="tiny mute">(${C.weak[k].join(", ")})</span><div class="small">Органи: ${PL[k].org.toLowerCase()}. Схильність: ${PL[k].weak.toLowerCase()}.</div><div class="small">🌿 <b>Трави:</b> ${PL[k].whb||PL[k].herbs}</div>${PL[k].food?`<div class="small">🍽 <b>Продукти:</b> ${PL[k].food.toLowerCase()}; ${PL[k].micro.toLowerCase()}</div>`:""}</div>`).join(""):`<div class="small">Явно ослаблених планет (вигнання, падіння, напружені аспекти зі «шкідниками») не виявлено.</div>`}
   <h3>Харчування за знаком Сонця (${su.n})</h3><div class="small">${su.food}</div>
   <div class="tiny mute" style="margin-top:6px">⚠ Трави й добавки — лише після консультації з лікарем, особливо при хронічних хворобах, вагітності та прийомі ліків.</div></div>`;
  // Формули хвороб
  const F=formulas(C,now);
  h+=`<div class="card"><h2>🔬 «Формули» схильностей (за Синицею)</h2><div class="small mute">Надійна формула підтверджується щонайменше в трьох різних шарах карти. Це зони уваги для профілактики — не діагноз.</div>`;
  for(const f of F){const n=f.ind.length;const lvl=n>=3?["red","тема повторюється ≥ 3 рази — зона уваги"]:n===2?["gold","тема помітна"]:n===1?["","одиночний індикатор"]:["ok","не звучить"];
    h+=`<details style="margin:8px 0"><summary class="row" style="cursor:pointer;list-style:none"><b style="flex:1">${f.n}</b><span class="pill ${lvl[0]}">${n} · ${lvl[1]}</span></summary><div style="padding:6px 0 4px">${f.all.map(x=>`<div class="ind"><i>${x[0]?"✔":"·"}</i><span class="${x[0]?"":"mute"}">${x[1]}</span></div>`).join("")}<div class="tiny mute" style="margin-top:4px">Класична формула: ${f.f}</div></div></details>`}
  h+=`</div>`;
  // Аспекти
  const hard=C.asp.filter(a=>a.asp.hard&&!(a.asp.a===0&&["su","mo","me","ve","ju"].includes(a.a)&&["su","mo","me","ve","ju"].includes(a.b)));
  h+=`<div class="card"><h2>📐 Напружені аспекти</h2>${hard.length?tbl(["Аспект","Орб","Системи"],hard.map(a=>[`${PL[a.a].g} ${a.asp.g} ${PL[a.b].g}<br><span class="tiny mute">${PL[a.a].n} — ${a.asp.n.toLowerCase()} — ${PL[a.b].n}</span>`,a.orb.toFixed(1)+"°",`<span class="small">${PL[a.a].org.split(",")[0]} ↔ ${PL[a.b].org.split(",")[0].toLowerCase()}</span>`])):`<div class="small">Жорстких аспектів між планетами немає.</div>`}
   <details style="margin-top:6px"><summary class="small" style="cursor:pointer;color:var(--gold2)">Гармонійні аспекти (ресурси)</summary>${tbl(null,C.asp.filter(a=>!a.asp.hard).map(a=>[`${PL[a.a].g} ${a.asp.g} ${PL[a.b].g} ${PL[a.a].n} — ${PL[a.b].n}`,a.orb.toFixed(1)+"°"]))}</details></div>`;
  // Психосоматика
  h+=`<div class="card"><h2>🧠 Психосоматика</h2><div class="small"><b>${su.g} Сонце в ${su.n==="Овен"?"Овні":su.loc}:</b> ${su.ps} → ${su.psb.toLowerCase()}</div>${mo.n!==su.n?`<div class="small" style="margin-top:6px"><b>${mo.g} Місяць у ${mo.loc}:</b> ${mo.ps} → ${mo.psb.toLowerCase()}</div>`:""}
   ${["mo","ma","sa","ne","pl"].filter(k=>C.weak[k]||(k!=="mo"&&C.hasAsp(k,"mo",[90,180]))).map(k=>PL[k].psyD?`<div class="small" style="margin-top:6px"><b>${PL[k].g} ${PL[k].n}:</b> ${PL[k].psyD}</div>`:"").join("")}
   <div class="tiny mute" style="margin-top:6px">Психологічна робота є частиною медичної профілактики.</div></div>`;
  // Критичні точки
  const cp=cyclePoints(p,now),td=startDay(now);
  h+=`<div class="card"><h2>🎯 Чотири критичні точки року</h2>${tbl(["Точка","Дата","Органи / обстеження"],cp.pts.slice(0,4).map((x,i)=>{const ps=i===0?su:i===2?SG(cp.sunS+6):i===3?null:SG(cp.sunS+3);
     const org=i===3?su.q2:ps.org;const past=x.t<td;
     return [`<b>${POINTS[i][0]}</b><br><span class="tiny mute">${POINTS[i][1]}</span>`,`<span class="${past?"mute":""}">${fmtDate(x.t)}</span>${!past&&x.t-td<45*DAY?`<br><span class="pill gold">через ${Math.round((x.t-td)/DAY)} дн.</span>`:""}`,`<span class="small"><b>${org}</b><br>${POINTS[i][3]}</span>`]}))}
   <div class="small">Наступний день народження: <b>${fmtDate(cp.nextBd)}</b>. «Передсонячний дефіцит» — з ${fmtDM(cp.nextBd-30*DAY)}; «постсонячна нестабільність» — до ${fmtDM(cp.nextBd+14*DAY)}.</div>
   <h3>Друга квадратура — найважча точка</h3><div class="small">Через 9 місяців після дня народження Сонце в ${SG(cp.sunS+9).loc}: навантажені <b>${su.q2.toLowerCase()}</b>.</div>${ul(Q2SIGNS)}
   <div class="row" style="margin-top:6px"><button class="btn sm sec" onclick="addPointsToCal()">Показати в календарі</button></div></div>`;
  // Сатурн і вік
  const sc=saturnCycles(C),age=(now-C.t)/(365.25*DAY);
  const ag=AGES.find(a=>age>=a[0]&&age<a[1]);
  h+=`<div class="card"><h2>♄ Цикли Сатурна — «іспити тіла»</h2><div class="small">Вік: <b>${Math.floor(age)} ${plural(Math.floor(age),"рік","роки","років")}</b>. ${ag?`Етап: <b>${ag[2]}</b> — ${ag[3].toLowerCase()}. <i>${ag[4]}.</i>`:""}</div>
   ${tbl(["Подія","Дата","Вік"],sc.filter(x=>(x.t-C.t)/(365.25*DAY)<91).map(x=>{const a=(x.t-C.t)/(365.25*DAY);const past=x.t<now;const near=!past&&x.t-now<2*365*DAY;return [`${x.A===360?"<b>":""}${x.name}${x.A===360?"</b>":""}`,`<span class="${past?"mute":""}">${MONN[new Date(x.t).getMonth()].toLowerCase()} ${new Date(x.t).getFullYear()}</span>${near?` <span class="pill gold">скоро</span>`:""}`,a.toFixed(1)]}))}
   <div class="tiny mute">Дати — перше точне проходження транзитного Сатурна; через ретроградність аспект може повторюватися ще 1–2 рази протягом року.</div></div>`;
  // Поточні транзити
  h+=transitsCard(C,now);
  h+=stonesCard(C);
  h+=plainSummary(C,p,now);
  h+=DISC;v.innerHTML=h;bindProf();$("b-edit").onclick=()=>editProfile(p);$("b-share").onclick=()=>shareProfile(p);if($("b-sumcopy"))$("b-sumcopy").onclick=async()=>{const t=$("sum-txt").value;let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){try{const ta=$("sum-txt");ta.style.display="block";ta.select();ok=document.execCommand("copy");ta.style.display="none"}catch(e2){}}$("b-sumcopy").textContent=ok?"✓ Скопійовано":"Не вдалося скопіювати"}}

function stonesCard(C){const si=sIdx(C.pos.su),st=SIGN_STONES[si],su=SIGNS[si];
  const sw=c=>`<span style="display:inline-block;width:14px;height:14px;border-radius:5px;background:${c};vertical-align:-2px;margin-right:6px;border:1px solid #fff4"></span>`;
  const wk=Object.keys(C.weak).filter(k=>PLANET_STONES[k]).sort((a,b)=>C.weak[b].length-C.weak[a].length);
  return `<div class="card"><h2>💎 Камені, кольори і кулон</h2>
   <div class="kv"><b>Камені ${su.g} ${su.n==="Овен"?"Овна":su.n==="Лев"?"Лева":su.n==="Рак"?"Рака":su.n==="Козоріг"?"Козорога":su.n==="Стрілець"?"Стрільця":su.n==="Скорпіон"?"Скорпіона":su.n==="Водолій"?"Водолія":su.n==="Телець"?"Тельця":su.n==="Близнюки"?"Близнюків":su.n==="Терези"?"Терезів":su.n==="Діва"?"Діви":"Риб"}</b><span>${st[0]}</span><b>Колір</b><span>${sw(st[2])}${st[1]}</span>
   ${C.H?`<b>Камінь Асцендента</b><span>${SIGN_STONES[C.ascS][0].split(",")[0]} (${SIGNS[C.ascS].n})</span>`:""}
   ${wk.length?`<b>Для підсилення</b><span>${wk.slice(0,2).map(k=>`${PLANET_STONES[k][0].split(" (")[0].split(",")[0]} (${PL[k].n})`).join("; ")} <span class="tiny mute">(ведична традиція)</span></span>`:""}</div>
   <div class="tiny mute" style="margin-top:6px">${STONES_NOTE}</div>
   <div class="grid2" style="margin-top:12px"><button class="btn" onclick="openPendant()">🔷 Кулон<br><span class="tiny">для лазера (SVG)</span></button><button class="btn" style="background:linear-gradient(135deg,#8b5cf6,#3b2a9e);color:#fff" onclick="openMagnet()">🌌 Магніт 5,5 см<br><span class="tiny">кольоровий, для друку</span></button></div></div>`}
/* ---------- Висновок простою мовою ---------- */
const capf=s=>s.charAt(0).toUpperCase()+s.slice(1);
const STRONG_TXT={su:"добрий запас життєвих сил і здатність швидко відновлюватися",mo:"гарне відчуття потреб власного тіла",me:"гнучка нервова система, яка швидко пристосовується до змін",ve:"добрий гормональний баланс",ma:"фізична витривалість і швидке загоєння",ju:"потужні сили відновлення",sa:"дисциплінованість і задатки довголіття"};
const FPLAIN={cardio:"Серце і судини",gi:"Шлунок і травлення",kid:"Нирки",oda:"Суглоби і кістки",psy:"Нервова система і настрій (схильність до тривоги, пригніченості)",resp:"Органи дихання",rep:"Репродуктивна система"};
const WPLAIN={su:"Серце і судини",mo:"Шлунок і травлення",me:"Нервова система й органи дихання",ve:"Нирки та гормональна система",ma:"Кров і м'язи (схильність до запалень)",ju:"Печінка й обмін речовин",sa:"Кістки, суглоби і зуби"};
const EL_TXT={fire:"енергійний, «гарячий» тип: сил багато, але є схильність перенапружуватися й «перегріватися» — і фізично, і емоційно",earth:"стійкий, витривалий тип; слабке місце — обмін речовин, який може сповільнюватися, особливо при малорухливому житті",air:"рухливий, легкий тип з дуже чутливою нервовою системою: втома і стрес швидко позначаються на сні та самопочутті",water:"чутливий, сприйнятливий тип: самопочуття сильно залежить від емоційного стану й атмосфери довкола"};
function plainSummary(C,p,now){
  const su=SG(sIdx(C.pos.su)),mo=SG(sIdx(C.pos.mo)),sa=SG(sIdx(C.pos.sa)),E=ELEM[C.domEl],as=C.H?SG(C.ascS):null,six=C.H?SG(sIdx(C.H.cusps[5])):null;
  const strong=["su","mo","me","ve","ma","ju","sa"].filter(k=>{const d=dignity(k,sIdx(C.pos[k]));return d&&d.strong&&!C.weak[k]});
  const F=formulas(C,now).filter(f=>f.ind.length>=3);
  const zones=[];const add=t=>{if(!zones.some(z=>z.toLowerCase().split(" — ")[0]===t.toLowerCase().split(" — ")[0]))zones.push(t)};
  add(`${capf(su.org.toLowerCase())} — від народження найчутливіша зона вашого організму`);
  add(`${capf(sa.org.toLowerCase())} — тут з роками найімовірніші хронічні проблеми, тож профілактика саме цієї зони найважливіша`);
  for(const f of F)add(`${FPLAIN[f.id]} — на цю систему вказує одразу кілька ознак; варто регулярно обстежуватися`);
  if(six)add(`${capf(six.org.toLowerCase())} — ця зона першою реагує на перевтому і порушення режиму`);
  Object.keys(C.weak).slice(0,2).forEach(k=>add(`${WPLAIN[k]} — потребують підтримки`));
  const cp=cyclePoints(p,now),td=startDay(now),age=(now-C.t)/(365.25*DAY),ag=AGES.find(a=>age>=a[0]&&age<a[1]);
  const next=cp.pts.filter(x=>x.t>=td).sort((a,b)=>a.t-b.t)[0],q2=cp.pts[3].t>=td?cp.pts[3].t:addMonths(cp.pts[3].t,12);
  const help=[E.rec,su.food];if(ag&&/обстеж/i.test(ag[4]))help.push(ag[4]+" — краще за 2 тижні до дня народження");else{help.push("Щорічне профілактичне обстеження — за 2 тижні до дня народження");if(ag)help.push(ag[4])}
  const when=next.t===q2?`найближча і водночас найважча критична точка року — ${fmtDate(q2)}`:`найближча критична точка — ${fmtDate(next.t)}; найважчий період року — близько ${fmtDate(q2)}`;
  const nm=esc(p.name&&p.name!=="Моя карта"?p.name:"");
  const txt=[
    `ВИСНОВОК ПРО ЗДОРОВ'Я${nm?" — "+p.name:""}`,
    `Загальний тип: ${EL_TXT[C.domEl]}.${as?` Природна будова тіла — ${ELEM[as.el].con.toLowerCase()}.`:""}`,
    `Сильні сторони: ${strong.length?strong.map(k=>STRONG_TXT[k]).join("; "):"рівний організм без яскраво виражених сильних чи слабких сторін — багато залежить від способу життя"}.`,
    `На що звертати увагу:\n${zones.map(z=>"• "+z).join("\n")}`,
    `Емоції і стрес: стрес найперше відбивається на таких органах: ${mo.org.toLowerCase()}. Типовий внутрішній конфлікт: ${mo.ps.replace(/^«/,"«")}. Уміння відпочивати й говорити про свої почуття — частина вашої профілактики.`,
    `Що допоможе:\n${help.map(x=>"• "+capf(x.replace(/\.$/,""))).join("\n")}`,
    `Коли бути уважнішим: ${when}; також місяць перед днем народження (з ${fmtDM(cp.nextBd-30*DAY)}).`,
    `Це не діагноз, а схильності: вони підказують, де варто бути уважнішим. Будь-які симптоми обговорюйте з лікарем.`];
  return `<div class="card" style="border-color:#e7bd5c66;box-shadow:0 0 0 1px #e7bd5c33,0 8px 24px #0006"><h2>💬 Висновок простою мовою</h2>
   <p class="small"><b>Загальний тип.</b> ${capf(EL_TXT[C.domEl])}.${as?` Природна будова тіла — ${ELEM[as.el].con.toLowerCase()}.`:""}</p>
   <p class="small"><b>Сильні сторони.</b> ${strong.length?capf(strong.map(k=>STRONG_TXT[k]).join("; ")):"Рівний організм без яскраво виражених сильних чи слабких сторін — багато залежить від способу життя"}.</p>
   <p class="small" style="margin-bottom:2px"><b>На що звертати увагу:</b></p>${ul(zones)}
   <p class="small"><b>Емоції і стрес.</b> Стрес найперше відбивається на таких органах: ${mo.org.toLowerCase()}. Типовий внутрішній конфлікт: ${mo.ps}. Уміння відпочивати й говорити про свої почуття — частина вашої профілактики.</p>
   <p class="small" style="margin-bottom:2px"><b>Що допоможе:</b></p>${ul(help.map(x=>capf(x.replace(/\.$/,""))))}
   <p class="small"><b>Коли бути уважнішим.</b> ${capf(when)}; також місяць перед днем народження (з ${fmtDM(cp.nextBd-30*DAY)}).</p>
   <p class="tiny mute">Це не діагноз, а схильності: вони підказують, де варто бути уважнішим. Будь-які симптоми обговорюйте з лікарем.</p>
   <button class="btn sm sec" id="b-sumcopy">📋 Копіювати висновок</button></div>
   <textarea id="sum-txt" style="display:none">${esc(txt.join("\n\n"))}</textarea>`}
function transitsCard(C,now){const T=AST.positions(now),out=[];
  const conj=(tk,lon,orb)=>{let d=Math.abs(n360(T[tk].lon-lon));if(d>180)d=360-d;return d<=orb};
  if(C.H){const hs=k=>AST.houseOf(T[k].lon,C.H.cusps);
    if(conj("sa",C.H.asc,5)||sIdx(T.sa.lon)===C.ascS)out.push([TRANSITS[0][0],TRANSITS[0][2],"Сатурн зараз проходить знак/точку вашого Асцендента"]);
    const ar=SG(C.ascS).rk[0];if(conj("sa",C.pos[ar],4))out.push([TRANSITS[0][0],TRANSITS[0][2],`Сатурн з'єднується з управителем ASC (${PL[ar].n})`]);
    if(hs("ur")===6)out.push([TRANSITS[1][0],TRANSITS[1][2],"Уран у вашому 6-му будинку"]);
    if([6,12].includes(hs("ne")))out.push([TRANSITS[2][0],TRANSITS[2][2],`Нептун у вашому ${hs("ne")}-му будинку`]);
    if([1,6,8].includes(hs("pl")))out.push([TRANSITS[3][0],TRANSITS[3][2],`Плутон у вашому ${hs("pl")}-му будинку`]);
    if(conj("ma",C.pos.sa,3)||hs("ma")===6)out.push([TRANSITS[4][0],TRANSITS[4][2],conj("ma",C.pos.sa,3)?"Марс проходить натальний Сатурн":"Марс у вашому 6-му будинку"])}
  else if(conj("ma",C.pos.sa,3))out.push([TRANSITS[4][0],TRANSITS[4][2],"Марс проходить натальний Сатурн"]);
  let d=Math.abs(n360(T.sa.lon-C.pos.su));if(d>180)d=360-d;if(Math.abs(d-90)<=3)out.push(["Транзитний Сатурн □ натальне Сонце","Серцево-судинна система — елемент «формули»","Зараз активний"]);
  return `<div class="card"><h2>🔭 Поточні транзити</h2>${out.length?out.map(o=>`<div class="warn"><b>${o[0]}</b> — ${o[2]}.<br>${o[1]}</div>`).join(""):`<div class="small">Зараз немає ключових медичних транзитів повільних планет за таблицею розділу 10.</div>`}<div class="tiny mute">Правило «подвійного підтвердження»: поодинокий транзит сам по собі рідко спричиняє серйозне захворювання.</div></div>`}
function bindProf(){document.querySelectorAll("[data-pid]").forEach(b=>b.onclick=()=>{const id=b.dataset.pid;if(id==="__new"){editProfile(null);return}activeId=id;store.set("astro-active",id);renderChart();renderToday();renderCal()})}

/* ---------- Календар і щоденник ---------- */
let calM=new Date();calM.setDate(1);let showPts=store.get("astro-showpts",true);
let diary=store.get("astro-diary",{});
function renderCal(){const v=$("v-cal");const y=calM.getFullYear(),m=calM.getMonth();
  const first=new Date(y,m,1),start=new Date(first);start.setDate(1-((first.getDay()+6)%7));
  const mStart=first.getTime(),mEnd=new Date(y,m+1,1).getTime();const ev=syzygies(start.getTime(),start.getTime()+42*DAY);
  const p=activeProfile();let pts=[];if(p&&showPts){const cp=cyclePoints(p,mStart);pts=cp.pts.concat(cyclePoints(p,mEnd).pts).map(x=>({...x,d:ymd(x.t)}))}
  const today=ymd(Date.now());
  let h=`<div class="card"><div class="row"><button class="btn sm sec" id="c-prev">‹</button><h2 style="flex:1;justify-content:center;margin:0">${MONN[m]} ${y}</h2><button class="btn sm sec" id="c-next">›</button></div><div class="cal" style="margin-top:10px">${["Пн","Вт","Ср","Чт","Пт","Сб","Нд"].map(x=>`<div class="h">${x}</div>`).join("")}`;
  for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const t=d.getTime()+12*3600000;const key=ymd(t);
    const ms=sIdx(AST.lonAt("mo",t));const e=ev.find(x=>ymd(x.t)===key);
    const P={me:AST.lonAt("me",t+DAY)-AST.lonAt("me",t-DAY),ma:AST.lonAt("ma",t+DAY)-AST.lonAt("ma",t-DAY)};const rxMe=((P.me+540)%360-180)<0,rxMa=((P.ma+540)%360-180)<0;
    const dots=[];if(e&&e.ecl)dots.push("#ff7a7a");if(rxMe)dots.push("#9ec9ff");if(rxMa)dots.push("#ff8a6b");if(pts.some(x=>x.d===key))dots.push("#e7bd5c");if(diary[key])dots.push("#6fd6a3");
    h+=`<div class="d ${d.getMonth()!==m?"o":""} ${key===today?"today":""}" data-day="${t}"><span class="n">${d.getDate()}</span><span class="s">${SIGNS[ms].g}</span><span class="p">${e?(e.full?"🌕":"🌑"):""}</span><span class="dots">${dots.map(c=>`<i style="background:${c}"></i>`).join("")}</span></div>`}
  h+=`</div><div class="legend"><span>знак Місяця · 🌑🌕 фази</span><span><i style="background:#ff7a7a"></i>затемнення</span><span><i style="background:#9ec9ff"></i>☿ ретро</span><span><i style="background:#ff8a6b"></i>♂ ретро</span><span><i style="background:#e7bd5c"></i>мої критичні точки</span><span><i style="background:#6fd6a3"></i>запис у щоденнику</span></div>
   ${p?`<label class="row small" style="margin-top:8px;gap:6px"><input type="checkbox" id="c-pts" ${showPts?"checked":""}> показувати критичні точки (${esc(p.name)})</label>`:""}</div>`;
  const evm=ev.filter(x=>x.t>=mStart&&x.t<mEnd);
  h+=`<div class="card"><h2>🌙 Фази місяця</h2>${evm.map(e=>`<div class="small">${e.full?"🌕 Повний місяць":"🌑 Новолуння"} — ${fmtDT(e.t)} у ${SG(sIdx(AST.lonAt("mo",e.t))).loc}${e.ecl?` · <b style="color:#ff9a9a">${e.full?"місячне":"сонячне"} затемнення</b>`:""}</div>`).join("")}</div>`;
  h+=diaryStats();
  v.innerHTML=h;
  $("c-prev").onclick=()=>{calM.setMonth(calM.getMonth()-1);renderCal()};$("c-next").onclick=()=>{calM.setMonth(calM.getMonth()+1);renderCal()};
  if($("c-pts"))$("c-pts").onchange=e=>{showPts=e.target.checked;store.set("astro-showpts",showPts);renderCal()};
  v.querySelectorAll("[data-day]").forEach(el=>el.onclick=()=>openDay(+el.dataset.day))}
function addPointsToCal(){showPts=true;store.set("astro-showpts",true);const p=activeProfile();if(p){const cp=cyclePoints(p,Date.now());const nx=cp.pts.find(x=>x.t>=startDay(Date.now()));if(nx){calM=new Date(nx.t);calM.setDate(1)}}renderCal();go("cal")}
function openDay(t){const key=ymd(t);const e=diary[key]||{};
  let h=renderDay(t,true,true);
  h+=`<div class="card"><h2>📓 Щоденник здоров'я</h2><div class="small mute">Знак і фаза Місяця записуються автоматично. Через 3–6 місяців з'являться ваші особисті закономірності.</div>
   <label class="f">Рівень енергії (1–10)</label><div class="scale" id="dy-e">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<button class="${e.e===n?"on":""}" data-n="${n}">${n}</button>`).join("")}</div>
   ${[["sl","Сон"],["dg","Травлення"],["md","Настрій"]].map(([k,l])=>`<label class="f">${l}</label><div class="seg" data-k="${k}">${["погано","так собі","добре"].map((x,i)=>`<button class="${e[k]===i?"on":""}" data-n="${i}">${x}</button>`).join("")}</div>`).join("")}
   <label class="f">Симптоми, загострення</label><input id="dy-sym" value="${esc(e.sym||"")}" placeholder="Напр.: головний біль, тиск 150/90">
   <label class="f">Емоційні події, стреси</label><input id="dy-note" value="${esc(e.note||"")}">
   <div class="row" style="margin-top:12px"><button class="btn" id="dy-save">Зберегти запис</button>${diary[key]?`<button class="btn sec" id="dy-del">Видалити</button>`:""}</div></div>`;
  openSheet(fmtDate(t),h);
  const st={...e};
  document.querySelectorAll("#dy-e button").forEach(b=>b.onclick=()=>{st.e=+b.dataset.n;document.querySelectorAll("#dy-e button").forEach(x=>x.classList.toggle("on",x===b))});
  document.querySelectorAll(".seg[data-k]").forEach(sg=>sg.querySelectorAll("button").forEach(b=>b.onclick=()=>{st[sg.dataset.k]=+b.dataset.n;sg.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b))}));
  $("dy-save").onclick=()=>{st.sym=$("dy-sym").value.trim();st.note=$("dy-note").value.trim();const ph=phaseInfo(t);st.ms=sIdx(AST.lonAt("mo",t));st.ph=ph.book.n;diary[key]=st;store.set("astro-diary",diary);closeSheet();renderCal()};
  if($("dy-del"))$("dy-del").onclick=()=>{delete diary[key];store.set("astro-diary",diary);closeSheet();renderCal()}}
function diaryStats(){const ent=Object.entries(diary);
  let h=`<div class="card"><h2>📓 Мої закономірності</h2>`;
  if(ent.length<5)return h+`<div class="small">Натискайте на день у календарі й записуйте самопочуття. Після кількох тижнів записів тут з'являться закономірності: середня енергія і симптоми за знаками та фазами Місяця. Зараз записів: <b>${ent.length}</b>.</div>${ul(DIARY_HOWTO)}</div>`;
  const bySign=SIGNS.map((s,i)=>{const r=ent.filter(([k,v])=>v.ms===i);const en=r.filter(([k,v])=>v.e).map(([k,v])=>v.e);return {s,n:r.length,avg:en.length?en.reduce((a,b)=>a+b,0)/en.length:null,sym:r.filter(([k,v])=>v.sym).length}});
  const all=ent.filter(([k,v])=>v.e).map(([k,v])=>v.e);const avg=all.reduce((a,b)=>a+b,0)/(all.length||1);
  h+=`<div class="small mute">Записів: ${ent.length}. Середня енергія: <b>${avg.toFixed(1)}</b>.</div>`+tbl(["Місяць у","Днів","Енергія","Симптоми"],bySign.filter(x=>x.n).map(x=>[`${x.s.g} ${x.s.n}`,x.n,x.avg!=null?`<span style="color:${x.avg<avg-1?"#ff9a9a":x.avg>avg+1?"#8ff0c0":"inherit"}">${x.avg.toFixed(1)}</span>`:"—",x.sym?`${x.sym} (${Math.round(x.sym/x.n*100)}%)`:"—"]));
  const low=bySign.filter(x=>x.n>=2&&x.avg!=null&&x.avg<avg-1);if(low.length)h+=`<div class="warn">Знижена енергія, коли Місяць у: <b>${low.map(x=>x.s.loc).join(", ")}</b>. Органи цих знаків: ${low.map(x=>x.s.org.toLowerCase()).join("; ")}.</div>`;
  const byPh=PHASES.map(ph=>{const en=ent.filter(([k,v])=>v.ph===ph.n&&v.e).map(([k,v])=>v.e);return [ph.i+" "+ph.n,en.length,en.length?(en.reduce((a,b)=>a+b,0)/en.length).toFixed(1):"—"]});
  h+=`<h3>За фазами</h3>`+tbl(["Фаза","Днів","Енергія"],byPh);
  return h+`</div>`}

/* ---------- Довідник ---------- */
const ART=[
 {id:"about-book",t:"Про книгу та межі методу",i:"📖",ch:"Вступ, розд. XXI.2",b:()=>`<p>«Медична астрологія» — пізнавальний путівник однією з найдавніших систем осмислення здоров'я людини. Ця книга — не медичний довідник і не магічний рецептник, а цікавий спосіб подивитися на своє здоров'я крізь призму планетарних ритмів, зодіакальних відповідностей та місячних циклів.</p><h3>Чого медична астрологія НЕ може і НЕ повинна робити</h3>${ul(LIMITS)}`},
 {id:"history",t:"Коріння: від шумерів до сучасності",i:"🏺",ch:"Розділ 1",b:()=>HISTORY.map(x=>`<p>${x}</p>`).join("")},
 {id:"signs",t:"Анатомія зодіаку: 12 знаків",i:"♈",ch:"Розділ 2, Додаток Б",b:()=>`<p>Дванадцять знаків зодіаку управляють дванадцятьма зонами тіла — від голови (Овен) до ніг (Риби): тіло людини є дзеркалом Всесвіту.</p><div class="list">${SIGNS.map((s,i)=>`<div class="it" onclick="openSign(${i})"><div class="gl">${s.g}</div><div><b>${s.n} <span class="tiny mute">${s.d}</span></b><small>${s.org}</small></div><span class="ch">›</span></div>`).join("")}</div>`},
 {id:"planets",t:"Планети як лікарі і судді здоров'я",i:"🪐",ch:"Розділ 3, Додаток А",b:()=>`<p>Якщо знаки зодіаку вказують «де» схильність, то планети показують «яка» її природа.</p><div class="list">${PORD.map(k=>`<div class="it" onclick="openPlanet('${k}')"><div class="gl">${PL[k].g}</div><div><b>${PL[k].n}</b><small>${PL[k].org}</small></div><span class="ch">›</span></div>`).join("")}</div><div class="warn">${PL.sa.extra}</div>`},
 {id:"houses",t:"Дванадцять будинків",i:"🏛",ch:"Розділ 4",b:()=>`<p>Будинки показують, <i>у якій сфері</i> розгортається планетарна та зодіакальна енергія. Для медичного аналізу вирішальні чотири будинки:</p>${tbl(["Будинок","Назва","Медичне значення"],[1,6,8,12].map(n=>[n+"-й",HOUSES[n][0],HOUSES[n][1]]))}<p class="small">Ключовий принцип: несприятливі планети в 6-му, 8-му або 12-му будинках підвищують схильність до захворювань відповідних систем. Асцендент (куспид 1-го будинку) — найважливіша точка для оцінки загальної конституції.</p><h3>Усі будинки</h3>${tbl(null,HOUSE_NAMES.map((n,i)=>[(i+1)+"-й",n]))}`},
 {id:"aspects",t:"Аспекти: мова напруги і гармонії",i:"📐",ch:"Розділ 5, Додаток В",b:()=>`<p>Аспект — кутова відстань між двома планетами. У медичній астрології найважливіші жорсткі аспекти — кон'юнкція, квадратура та опозиція.</p>${tbl(["Аспект","Кут","Характер","Медичне значення"],ASPECTS.map(a=>[`${a.g} ${a.n}`,a.a+"°",a.ch,a.med]).concat([[ASP_MINOR.n,ASP_MINOR.a,ASP_MINOR.ch,ASP_MINOR.med]]))}`},
 {id:"formulas",t:"Формули хвороб за Синицею",i:"🔬",ch:"Розділи 5.2, 13",b:()=>`<p>«Практична медична астрологія» В.С. Синиці (Київ: Здоров'я, 2002) — перше вітчизняне видання, що систематично поєднало клінічні поняття зі структурою натальної карти.</p><h3>Алгоритм «формули хвороби»</h3><ol>${SINYTSA.map(x=>`<li>${x}</li>`).join("")}</ol><h3>П'ять компонентів формули</h3><ol>${SINYTSA5.map(x=>`<li>${x}</li>`).join("")}</ol><h3>Зведена таблиця</h3>${tbl(["Система","Індикатори"],FORMULAS.map(f=>[`<b>${f.n}</b>`,f.f]))}<div class="row"><button class="btn sm" onclick="closeSheet();go('chart')">Перевірити мою карту →</button></div>`},
 {id:"critdays",t:"Критичні дні та прогноз загострень",i:"📈",ch:"Розділ 6",b:()=>`<p>Місячний місяць має чотири поворотні точки, де Сонце і Місяць утворюють жорсткі кути. Саме в ці моменти у хворих найчастіше відбуваються критичні зміни.</p>${tbl(["День","Зміна Місяця","Значення"],CRIT_DAYS)}<h3>Знак Місяця на початку хвороби</h3>${tbl(["Тип знаку","Прогноз"],Object.values(QUAL).map(q=>[q.n,q.ill]))}<p class="small">Зв'язок Місяця з Юпітером або Венерою в кризовий день — знак покращення; взаємодія з Марсом або Сатурном — сигнал ускладнень.</p><div class="row"><button class="btn sm" onclick="illnessStart()">Розрахувати критичні дні моєї хвороби</button></div>`},
 {id:"surgery",t:"Місяць і хірургія",i:"✂",ch:"Розділ 7, Додаток Д",b:()=>`<h3>Класичні правила</h3>${ul(SURG_RULES)}<h3>Золоте правило</h3><p><b>Не проводьте операцію на тому органі, яким управляє знак, у якому зараз знаходиться Місяць.</b></p>${tbl(["Місяць у…","Уникати операцій на…"],SIGNS.map(s=>[`${s.g} ${s.loc}`,s.surg]))}<h3>Місячний календар здоров'я</h3>${tbl(["Фаза","Дні","Рекомендації","Уникати"],PHASES.map(p=>[p.i+" "+p.n,p.days,p.rec,p.av]))}<div class="row"><button class="btn sm" onclick="surgPlanner()">Підібрати дату для планової процедури</button></div>`},
 {id:"natal",t:"Натальна карта і конституція",i:"✴︎",ch:"Розділ 8",b:()=>`<p>Натальна карта — «космічний паспорт» здоров'я людини.</p>${tbl(["Елемент","Медичне значення"],[["Асцендент (ASC)","Загальна конституція, тип тіла, природна витривалість і вразливість"],["Управитель ASC","«Планета-охоронець» тіла. Її аспекти — загальний рівень здоров'я протягом усього життя"],["Сонце","Серцево-судинна система, хребет, загальна вітальність"],["Місяць","Травна система, емоційний стан, баланс рідин"],["Сатурн","Де стоїть — там найімовірніше хронічні захворювання (Сатурн у Близнюках → хронічні легеневі)"]])}<h3>Сонячне повернення</h3><p>Щороку в день народження Сонце повертається до своєї натальної точки. Карта цього моменту — «медичний прогноз» на 12 місяців. Особливо важливий «передсонячний місяць» — останні 30 днів перед днем народження.</p><h3>Чотири конституційні типи</h3>${tbl(["Стихія","Знаки","Конституція","Слабкості","Рекомендації"],Object.values(ELEM).map(e=>[e.i+" "+e.n,e.signs,e.con,e.weak,e.rec]))}`},
 {id:"axes",t:"Полярні осі, критичні ступені",i:"⚖",ch:"Розділ 9, Додаток Г",b:()=>`<h3>Полярні осі тіла</h3>${tbl(["Вісь","Органи полюсів","Взаємодія патологій"],AXES.map(a=>[`${SIGNS[a[0]].g} ${SIGNS[a[0]].n} ↔ ${SIGNS[a[1]].g} ${SIGNS[a[1]].n}`,a[2],a[3]]))}<h3>Критичні ступені зодіаку</h3><p class="small">Якщо планета в натальній карті стоїть на критичному ступені — її медичне значення посилюється.</p>${tbl(["Тип знаків","Ступені","Значення"],[["Кардинальні: Овен, Рак, Терези, Козоріг",QUAL.card.critT,QUAL.card.critM],["Фіксовані: Телець, Лев, Скорпіон, Водолій",QUAL.fix.critT,QUAL.fix.critM],["Змінні: Близнюки, Діва, Стрілець, Риби",QUAL.mut.critT,QUAL.mut.critM]])}<h3>Сатурнові цикли: «іспити тіла» кожні 7 років</h3>${tbl(["Вік","Аспект Сатурна","Значення"],SATURN.map(s=>s.slice(0,3)))}`},
 {id:"transits",t:"Транзити планет",i:"🔭",ch:"Розділ 10",b:()=>`<p>Якщо натальна карта — «статична конституція», то транзити — «динамічний прогноз»: коли і які схильності активізуються.</p>${tbl(["Транзит","Тривалість","Медичні прояви"],TRANSITS)}<div class="warn">Правило «подвійного підтвердження»: хвороба прогнозується надійно, коли три незалежні індикатори одночасно вказують на одну точку. Поодинокий транзит сам по собі рідко спричиняє серйозне захворювання.</div>`},
 {id:"diet",t:"Астродієтетика",i:"🍽",ch:"Розділ 11",b:()=>`<p>Слабка або напружена планета вказує на нестачу відповідних поживних речовин.</p>${tbl(["Планета","Продукти","Мікроелементи та трави"],["su","mo","ma","me","ju","ve","sa"].map(k=>[PL[k].g+" "+PL[k].n,PL[k].food,PL[k].micro]))}<h3>Харчування за знаком</h3>${tbl(null,SIGNS.map(s=>[s.g+" "+s.n,s.food]))}`},
 {id:"psycho",t:"Психосоматика",i:"🧠",ch:"Розділ 12",b:()=>`<h3>Емоції як планетарні сигнали</h3>${tbl(["Планета","Емоційний принцип","Пригнічений стан → хвороба"],["mo","ma","sa","ne","pl"].map(k=>[PL[k].g+" "+PL[k].n,PL[k].psy,PL[k].psyD]))}<h3>Психосоматичні «формули» знаків</h3>${tbl(["Знак","Конфлікт","Прояв"],SIGNS.map(s=>[s.g+" "+s.n,s.ps,s.psb]))}`},
 {id:"diaryart",t:"Астрологічний щоденник здоров'я",i:"📓",ch:"Розділ 14",b:()=>`<p>Ведення особистого астромедичного щоденника — найпростіший спосіб виявити свої індивідуальні закономірності.</p><h3>Що фіксувати щодня</h3>${ul(DIARY_HOWTO)}<p>Після 3–6 місяців ведення щоденника починають вимальовуватися чіткі закономірності. Наприклад: кожного разу, коли Місяць входить у Скорпіон, загострюється мігрень; у дні Місяця в Раку — підвищений апетит і емоційна вразливість.</p><div class="row"><button class="btn sm" onclick="closeSheet();openDay(Date.now())">Записати сьогодні</button></div>`},
 {id:"annual",t:"Річні цикли та чотири критичні точки",i:"🎯",ch:"Розділи 15–16",b:()=>`<h3>Три критичні зони</h3>${tbl(["Зона","Коли","Характер","Стратегія"],ZONES.map(z=>z.slice(0,4)))}${ZONES.map(z=>`<p class="small"><b>${z[0]}:</b> ${z[4]}</p>`).join("")}<h3>Система чотирьох точок</h3>${tbl(["Точка","Кут / коли","Медичний характер"],POINTS.map(p=>p.slice(0,3)))}<h3>Друга квадратура (270°)</h3><p class="small">«Фінальний іспит» перед закриттям річного кола — найважча з чотирьох точок.</p>${ul(Q2SIGNS)}${tbl(["Знак народження","Через 9 міс. Сонце в…","Органи під навантаженням"],SIGNS.map((s,i)=>[`${s.g} ${s.n} (${s.mon})`,SG(i+9).n,s.q2]))}<h3>Річний календар здоров'я</h3>${tbl(["Квартал","Тема","Стратегія"],QUARTERS)}<h3>Графік профілактичних обстежень</h3>${tbl(["Момент","Обстеження"],POINTS.map(p=>[p[0],p[3]]))}`},
 {id:"moontransit",t:"Транзит Місяця через знаки",i:"☾",ch:"Розділ XVII",b:()=>`<p>Місяць перебуває в кожному знаку приблизно 2–2,5 дні, здійснюючи повний оберт за 29,5 дня. Щоразу активізуються органи відповідного знаку.</p>${tbl(["Місяць у","Органи","Прояви","Порада"],SIGNS.map(s=>[s.g+" "+s.n,s.mo[0],s.mo[1],s.mo[2]]))}<h3>Особливо сильні місячні транзити</h3>${ul(STRONG_MOON)}`},
 {id:"phenom",t:"Особливі феномени: затемнення, ретроградність",i:"🌘",ch:"Розділ XVIII",b:()=>{const ne=nextEvents(Date.now());return `<h3>Затемнення</h3>${tbl(["Тип","Характер","Медичне значення"],ECLIPSE)}<p class="small">Якщо затемнення відбувається у вашому знаку або в знаку опозиції — цей рік особливо значущий для здоров'я. Уникайте планових операцій протягом двох тижнів навколо дати затемнення.</p><div class="small">Найближчі затемнення: ${ne.ecl.map(e=>`<b>${fmtDate(e.t)}</b> (${e.full?"місячне":"сонячне"}, у ${SG(sIdx(AST.lonAt(e.full?"mo":"su",e.t))).loc})`).join("; ")}</div><h3>Меркурій ретроградний</h3><p class="small">Тричі на рік приблизно по 3 тижні. Органи Меркурія — нервова система, легені, ШКТ.</p>${tbl(["Чого уникати","Що оптимально"],MERC_RX.av.map((x,i)=>[x,MERC_RX.ok[i]]))}<h3>Марс ретроградний</h3><p class="small">Приблизно раз на два роки на ~10 тижнів.</p>${ul(MARS_RX)}<div class="warn">Під час ретроградного Марса скоротіть тренування на 30–50%; уникайте силових видів спорту та планових операцій. Практикуйте йогу, тай-чі, плавання.</div><h3>Юпітер і Сатурн</h3><p class="small">${PL.ju.cyc}</p><p class="small">${PL.sa.cyc}</p>`}},
 {id:"herbs",t:"Астрологічна фітотерапія",i:"🌿",ch:"Розділ XIX",b:()=>`<p>Принцип Миколи Кулпепера: «подоба управляє схожим» — рослина Сонця лікує серце, рослина Місяця — шлунок.</p>${tbl(["Планета","Рослини","Напрямок","День збирання"],["su","mo","ma","me","ju","ve","sa","ne","pl"].map(k=>[PL[k].g+" "+PL[k].n,PL[k].herbs,PL[k].hdir,PL[k].hday]))}<div class="alert">Рослини Плутона (омела біла, болиголов, мухомор) — застосовувати ВИКЛЮЧНО під керівництвом досвідченого фітотерапевта. Самолікування може бути надзвичайно небезпечним!</div><h3>Що пити при ослабленій планеті</h3>${ul(["su","mo","ma","me","ju","ve","sa"].map(k=>`Слаб${["mo","me","ma","ju","sa"].includes(k)?"кий":"ке"} ${PL[k].n} → ${PL[k].whb}`.replace("Слабке Венера","Слабка Венера")))}`},
 {id:"profile-howto",t:"Як скласти власний астромедичний профіль",i:"🧭",ch:"Розділ XX",b:()=>`<ol><li><b>Знак народження (Сонце)</b> → органи та системи — перша «зона уваги».</li><li><b>Знак Місяця</b> → емоційно вразливі органи та патерни психосоматики.</li><li><b>Асцендент</b> → загальна конституція та природна витривалість.</li><li><b>Сатурн</b> → «хронічна зона».</li><li><b>Знак 6-го будинку</b> → поточний стан здоров'я.</li><li><b>Чотири критичні точки:</b> день народження + 3, + 6, + 9 місяців.</li><li><b>Астромедичний щоденник:</b> через 3–6 місяців — особисті закономірності.</li></ol><div class="good">Застосунок робить кроки 1–6 автоматично на вкладці «Моя карта», а крок 7 — у «Календарі».</div><div class="row"><button class="btn sm" onclick="closeSheet();go('chart')">Мій профіль →</button></div>`},
 {id:"integ",t:"Інтегративна медицина",i:"☯",ch:"Розділ XXI",b:()=>`<p>Медична астрологія є насамперед діагностично-профілактичним інструментом: прогнозування оптимальних часових вікон, профілактика конституційних слабкостей, холістичне розуміння здоров'я.</p>${tbl(["Система","Спільний принцип","Синергія"],INTEG)}<h3>Межі методу</h3>${ul(LIMITS)}`},
 {id:"cases",t:"Клінічні приклади",i:"🩺",ch:"Розділ XXII",b:()=>`<p class="small mute">Умовні дані в стилі підручника В.С. Синиці — узагальнені образи, а не конкретні особи.</p>${CASES_CLIN.map((c,i)=>`<h3>Приклад ${i+1}. ${c.t}</h3><p class="small"><b>Умовні дані:</b> ${c.data}</p>${c.rows?tbl(["Елемент","Значення"],c.rows):""}<p class="small"><b>Формула:</b> ${c.f}</p><p class="small"><b>Рекомендації:</b> ${c.rec}</p>`).join("")}`},
 {id:"seasons",t:"Календар здоров'я: пори року",i:"🍂",ch:"Розділ XXIII",b:()=>`${tbl(["Пора","Знаки","Характерні хвороби","Рекомендації"],SEASONS.map(s=>[`${s.i} ${s.n}<br><span class="tiny mute">${s.m}</span>`,s.s,s.ill,s.rec]))}<p class="small">«Кардинальні точки» — рівнодення та сонцестояння (≈ 21 березня, 22 червня, 23 вересня, 22 грудня) — «шарніри» року: особливо чутливі люди відчувають коливання самопочуття.</p>`},
 {id:"ages",t:"Астромедицина для різних вікових груп",i:"👪",ch:"Розділ XXIV",b:()=>tbl(["Вік","Цикл","Значення","Рекомендації"],AGES.filter((a,i)=>![5,7,9].includes(i)).map(a=>[a[1]>100?`${a[0]}+`:`${a[0]}–${a[1]}`,a[2],a[3],a[4]]))},
 {id:"science",t:"Медична астрологія і наука",i:"🔬",ch:"Розділ XXV",b:()=>`<p>Медична астрологія як система не визнана науковою медициною. Однак деякі її базові принципи знаходять часткове відображення в сучасних наукових дисциплінах.</p>${tbl(["Дисципліна","Відкриття","Резонанс"],SCIENCE)}<p class="small"><b>Висновок:</b> медична астрологія не є наукою, але деякі її спостереження передбачали явища, які наукова медицина підтвердила пізніше. Це дозволяє розглядати її як систему народних спостережень, що заслуговує поважного та уважного ставлення.</p>`},
 {id:"daily",t:"Практичні поради на кожен день",i:"☀",ch:"Розділ XXVI",b:()=>`<h3>Ранковий ритуал (5–10 хвилин)</h3><ol>${MORNING.map(x=>`<li>${x}</li>`).join("")}</ol><h3>Тижневий ритм: планетарні дні</h3>${tbl(["День","Планета","Органи","Трави","Активність"],WEEK.map(w=>[w[0],PL[w[1]].g+" "+PL[w[1]].n,w[2],w[3],w[4]]))}<p class="small">Традиція збереглася в назвах: Monday (Moon-day), Saturday (Saturn-day), Sunday (Sun-day).</p>`},
 {id:"faq",t:"Поширені питання",i:"❓",ch:"Розділ XXVII",b:()=>FAQ.map(f=>`<h3>${f[0]}</h3><p class="small">${f[1]}</p>`).join("")},
 {id:"clock",t:"Годинник органів ТКМ",i:"🕐",ch:"Розділ XXVIII",b:()=>`<p>Кожен із 12 головних меридіанів має двогодинний пік активності; через 12 годин після піку — мінімум, коли орган найбільш вразливий. Якщо людина регулярно прокидається в один і той самий час ночі — це сигнал від відповідного меридіана.</p>${tbl(["Час","Меридіан","Загострення","Що допомагає","Знак / планета"],ORGCLOCK.map(r=>[`<b>${String(r[0]).padStart(2,"0")}–${String((r[0]+2)%24).padStart(2,"0")}</b>`,r[1]+"<br><span class='tiny mute'>"+r[2]+"</span>",r[3],r[4],r[7]]))}<h3>«Правило трьох кроків» при загостренні</h3><ol><li>Зафіксуйте точний час: ведіть щоденник 2–3 тижні.</li><li>Визначте орган за годинником.</li><li>Підтвердіть через натальну карту: чи відповідна планета слабка або напружена. Збіг двох систем — сигнал для звернення до лікаря відповідного профілю.</li></ol><h3>Добовий розпорядок</h3>${tbl(["Час","Рекомендовано","Уникати"],[...ORGCLOCK.slice(1),ORGCLOCK[0]].map(r=>[`${String(r[0]).padStart(2,"0")}–${String((r[0]+2)%24).padStart(2,"0")}`,r[5],r[6]]))}<div class="good">Лягати спати до 23:00 — один із найбільш науково обґрунтованих принципів здоров'я.</div>`},
 {id:"stones",t:"Камені та кольори знаків",i:"💎",ch:"За традицією",b:()=>`${STONES_INTRO.map(x=>`<p class="small">${x}</p>`).join("")}<h3>За знаками (західна традиція)</h3>${tbl(["Знак","Камені","Колір"],SIGNS.map((s,i)=>[`${s.g} ${s.n}`,SIGN_STONES[i][0],`<span style="display:inline-block;width:12px;height:12px;border-radius:4px;background:${SIGN_STONES[i][2]};vertical-align:-1px;margin-right:6px;border:1px solid #fff3"></span>${SIGN_STONES[i][1]}`]))}<h3>За планетами (ведична традиція)</h3>${tbl(["Планета","Камінь","Колір"],["su","mo","ma","me","ju","ve","sa"].map(k=>[`${PL[k].g} ${PL[k].n}`,PLANET_STONES[k][0],PLANET_STONES[k][1]]).concat([["☊ Раху (північний вузол)",PLANET_STONES.nn[0],PLANET_STONES.nn[1]]]))}<div class="warn">${STONES_NOTE}</div>`},
 {id:"concl",t:"Висновки: зірки підказують — вибір за вами",i:"✨",ch:"Висновки, епілог",b:()=>`<p>Людина живе в ритмах. Ігнорування цих ритмів веде до хвороби. Усвідомлення та повага до них — до здоров'я.</p><ol>${CONCL.map(x=>`<li>${x}</li>`).join("")}</ol><p style="text-align:center;font-style:italic;color:var(--gold2)">«Зірки не керують людиною — вони лише пропонують ритм. Людина сама обирає, як танцювати.»</p>`},
 {id:"abbr",t:"Скорочення та література",i:"🔤",ch:"Довідкові матеріали",b:()=>`${tbl(null,ABBR)}<h3>Рекомендована література</h3><ol class="small"><li>Синиця В.С. Практична медична астрологія. — Київ: Здоров'я, 2002.</li><li>Hill J. The Astrological Body Types. — Spica Publications, 1997.</li><li>Culpeper N. Complete Herbal. — London, 1653.</li><li>Paracelsus. Das Buch Paragranum. — Frankfurt, 1565.</li><li>Dykes B. Traditional Astrology for Today. — Cazimi Press, 2011.</li><li>Greenbaum D. Temperament: Astrology's Forgotten Key. — The Wessex Astrologer, 2005.</li><li>Cornell H.L. Encyclopaedia of Medical Astrology. — New York, 1933.</li><li>Reinhart M. Chiron and the Healing Journey. — CPA Press, 2010.</li><li>Gunzburg D. The Decumbiture Book. — Bournemouth, 2006.</li><li>Hankins J. Medical Astrology in Practice. — ACS Publications, 2019.</li></ol>`}];
function openArt(id){const a=ART.find(x=>x.id===id);openSheet(a.t,`<div class="tiny mute" style="margin-bottom:6px">${a.ch}</div>${a.b()}${DISC}`)}
function openSign(i){const s=SIGNS[i],E=ELEM[s.el],Q=QUAL[s.q],ax=AXES.find(a=>a[0]===i||a[1]===i),opp=ax[0]===i?ax[1]:ax[0];
  openSheet(`${s.g} ${s.n}`,`<div class="row wrap"><span class="pill gold">${s.d}</span><span class="pill">${E.i} ${E.n}</span><span class="pill">${Q.n}</span><span class="pill">Управитель: ${s.ruler}</span></div>
  <div class="card" style="margin-top:10px"><div class="kv"><b>Органи</b><span>${s.org}</span><b>Схильності</b><span>${s.tend}</span></div></div>
  <h3>🧠 Психосоматика</h3><p class="small">${s.ps} → <b>${s.psb.toLowerCase()}</b></p>
  <h3>☾ Місяць у ${s.loc}</h3><div class="kv small"><b>Органи</b><span>${s.mo[0]}</span><b>Прояви</b><span>${s.mo[1]}</span><b>Порада</b><span>${s.mo[2]}</span><b>Операції</b><span>уникати на: ${s.surg.toLowerCase()}</span></div>
  <h3>🍽 Харчування</h3><p class="small">${s.food}</p>
  <h3>💎 Камені та колір <span class="tiny mute">(за традицією)</span></h3><p class="small">${SIGN_STONES[i][0]}; колір — <span style="display:inline-block;width:12px;height:12px;border-radius:4px;background:${SIGN_STONES[i][2]};vertical-align:-1px;margin:0 4px"></span>${SIGN_STONES[i][1]}.</p>
  <h3>⚖ Полярна вісь: ${s.n} ↔ ${SIGNS[opp].n}</h3><p class="small">${ax[2]}. ${ax[3]}.</p>
  <h3>🎯 Друга квадратура для народжених під цим знаком</h3><p class="small">Через 9 місяців після дня народження навантажені: <b>${s.q2.toLowerCase()}</b>.</p>
  <h3>Стихія ${E.n.toLowerCase()}</h3><p class="small">${E.con}. Слабкості: ${E.weak.toLowerCase()}. Рекомендації: ${E.rec.toLowerCase()}.</p>
  <p class="small">${Q.n} знак: якщо хвороба почалася, коли Місяць у такому знаку — ${Q.ill.toLowerCase()}. Критичні ступені: ${Q.critT}.</p>${DISC}`)}
function openPlanet(k){const p=PL[k];const doms=p.dom?p.dom.map(i=>SIGNS[i].n).join(", "):"";
  const ex=["su","mo","me","ve","ma","ju","sa"].includes(k)?p.dom.map(i=>SIGNS[(i+6)%12].n).join(", "):"";
  openSheet(`${p.g} ${p.n}`,`<div class="card"><div class="kv"><b>Органи</b><span>${p.org}</span><b>Слабка →</b><span>${p.weak}</span><b>Сильна →</b><span>${p.strong}</span><b>Психологія</b><span>${p.psy}</span>${p.psyD?`<b>Пригнічення</b><span>${p.psyD}</span>`:""}</div></div>
  ${doms?`<h3>Гідності</h3><div class="small">Обитель: <b>${doms}</b>${p.exa!=null?` · Екзальтація: <b>${SIGNS[p.exa].n}</b>`:""}${ex?` · Вигнання: <b>${ex}</b>`:""}${p.exa!=null&&ex?` · Падіння: <b>${SIGNS[(p.exa+6)%12].n}</b>`:""}</div>`:""}
  ${p.food?`<h3>🍽 Харчування</h3><p class="small">${p.food}. ${p.micro}.</p>`:""}
  <h3>🌿 Рослини</h3><p class="small">${p.herbs}${p.hdir?` — ${p.hdir.toLowerCase()}`:""}${p.hday?`. День збирання: ${p.hday.toLowerCase()}`:""}.</p>${p.whb?`<p class="small"><b>При ослабленні:</b> ${p.whb}</p>`:""}
  ${p.day?`<h3>📅 День тижня</h3><p class="small">${p.day}</p>`:""}${p.cyc?`<h3>Цикл</h3><p class="small">${p.cyc}</p>`:""}${p.extra?`<div class="warn">${p.extra}</div>`:""}
  ${k==="me"?`<h3>Ретроградний Меркурій</h3>${tbl(["Уникати","Оптимально"],MERC_RX.av.map((x,i)=>[x,MERC_RX.ok[i]]))}`:""}${k==="ma"?`<h3>Ретроградний Марс</h3>${ul(MARS_RX)}`:""}${DISC}`)}
/* пошук хвороб/органів */
const norm=s=>String(s).toLowerCase().replace(/[’ʼ`]/g,"'").replace(/ё/g,"е");
const stem=w=>w.length>6?w.slice(0,w.length-2):w.length>4?w.slice(0,w.length-1):w;
let IDX=null;
function buildIdx(){IDX=[];
  SIGNS.forEach((s,i)=>IDX.push({t:`${s.g} ${s.n}`,sub:"Знак зодіаку · "+s.d,txt:[s.n,s.org,s.tend,s.ps,s.psb,s.food,...s.mo,s.surg,s.q2].join(" "),k:s.org+" "+s.tend,go:()=>openSign(i),show:[["Органи",s.org],["Схильності",s.tend],["Психосоматика",s.psb],["Місяць у знаку",s.mo[0]+"; "+s.mo[1]],["Друга квадратура",s.q2],["Харчування",s.food]]}));
  PORD.forEach(k=>{const p=PL[k];IDX.push({t:`${p.g} ${p.n}`,sub:"Планета",txt:[p.n,p.org,p.weak,p.psy,p.psyD,p.food,p.micro,p.herbs,p.hdir].join(" "),k:p.org+" "+p.weak,go:()=>openPlanet(k),show:[["Органи",p.org],["При ослабленні",p.weak],["Трави",p.herbs],["Напрямок трав",p.hdir],["Продукти",p.food]]})});
  FORMULAS.forEach(f=>IDX.push({t:"🔬 "+f.n,sub:"Формула хвороби (Синиця)",txt:f.n+" "+f.f,go:()=>openArt("formulas"),show:[["Формула",f.f]]}));
  ORGCLOCK.forEach(r=>IDX.push({t:`🕐 ${String(r[0]).padStart(2,"0")}–${String((r[0]+2)%24).padStart(2,"0")} · меридіан ${r[1]}`,sub:"Годинник органів ТКМ",txt:[r[1],r[2],r[3],r[4]].join(" "),go:()=>openArt("clock"),show:[["Загострення",r[3]],["Допомагає",r[4]]]}));
  SEASONS.forEach(s=>IDX.push({t:`${s.i} ${s.n}`,sub:"Пора року",txt:s.ill+" "+s.rec,go:()=>openArt("seasons"),show:[["Хвороби",s.ill]]}));
  ART.forEach(a=>IDX.push({t:a.i+" "+a.t,sub:"Розділ книги · "+a.ch,txt:a.t,go:()=>openArt(a.id),show:[]}));}
function search(q){if(!IDX)buildIdx();const words=norm(q).split(/[^a-zа-яіїєґ'0-9]+/i).filter(w=>w.length>=3).map(stem);if(!words.length)return [];
  return IDX.map(e=>{const T=norm(e.txt+" "+e.t);let sc=0;for(const w of words){if(T.includes(w))sc+=norm(e.t).includes(w)?3:(e.k&&norm(e.k).includes(w)?2:1);else return null}return {e,sc}}).filter(Boolean).sort((a,b)=>b.sc-a.sc)}
function hl(s,words){let r=esc(s);for(const w of words){r=r.replace(new RegExp("("+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"[а-яіїєґ']*)","gi"),"<mark>$1</mark>")}return r}
const CHIPS=["серце","шлунок","печінка","нирки","легені","кістки","суглоби","щитоподібна","кишківник","нервова","шкіра","імунітет","мігрень","тиск","безсоння","алергії","набряки","депресія","репродуктивна","вени"];
function renderRef(){const v=$("v-ref");
  v.innerHTML=`<div class="card"><h2>⌕ Пошук хвороб і органів</h2><input id="q" placeholder="Напр.: печінка, гастрит, безсоння, Сатурн…" autocomplete="off"><div class="chips">${CHIPS.map(c=>`<button data-c="${c}">${c}</button>`).join("")}</div><div id="sr" class="sr"></div></div>
  <div class="card"><h2>♈ Знаки зодіаку</h2><div class="list">${SIGNS.map((s,i)=>`<div class="it" onclick="openSign(${i})"><div class="gl">${s.g}</div><div><b>${s.n} <span class="tiny mute">${s.d}</span></b><small>${s.org}</small></div><span class="ch">›</span></div>`).join("")}</div></div>
  <div class="card"><h2>🪐 Планети</h2><div class="list">${PORD.map(k=>`<div class="it" onclick="openPlanet('${k}')"><div class="gl">${PL[k].g}</div><div><b>${PL[k].n}</b><small>${PL[k].org}</small></div><span class="ch">›</span></div>`).join("")}</div></div>
  <div class="card"><h2>📖 Розділи книги</h2><div class="list">${ART.map(a=>`<div class="it" onclick="openArt('${a.id}')"><div class="gl">${a.i}</div><div><b>${a.t}</b><small>${a.ch}</small></div><span class="ch">›</span></div>`).join("")}</div></div>
  <div class="card"><h2>🛠 Інструменти</h2><div class="list"><div class="it" onclick="surgPlanner()"><div class="gl">✂</div><div><b>Підбір дати для процедури</b><small>За Місяцем, фазою, затемненнями та ретро-Меркурієм</small></div><span class="ch">›</span></div><div class="it" onclick="illnessStart()"><div class="gl">📈</div><div><b>Критичні дні хвороби</b><small>Дні 4, 7, 14, 21 і знак Місяця на початку хвороби</small></div><span class="ch">›</span></div></div></div>${DISC}`;
  const run=()=>{const q=$("q").value,res=search(q),words=norm(q).split(/[^a-zа-яіїєґ'0-9]+/i).filter(w=>w.length>=3).map(stem);
    $("sr").innerHTML=!q.trim()?"":res.length?res.slice(0,25).map((r,i)=>`<div class="hit" data-i="${i}"><b>${r.e.t}</b><small>${r.e.sub}</small>${r.e.show.filter(s=>s[1]&&words.some(w=>norm(s[1]).includes(w))).slice(0,3).map(s=>`<div class="small">${s[0]}: ${hl(s[1],words)}</div>`).join("")}</div>`).join(""):`<div class="empty">Нічого не знайдено. Спробуйте інше слово.</div>`;
    $("sr").querySelectorAll(".hit").forEach(el=>el.onclick=()=>res[+el.dataset.i].e.go())};
  $("q").oninput=run;v.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{$("q").value=b.dataset.c;run()})}
/* Інструмент: підбір дати процедури */
function surgPlanner(){openSheet("Підбір дати для процедури",`<label class="f">Орган / зона процедури</label><select id="sp-s">${SIGNS.map((s,i)=>`<option value="${i}">${s.surg} (${s.n})</option>`).join("")}</select><label class="f">Шукати з дати</label><input type="date" id="sp-d" value="${ymd(Date.now())}"><label class="f">Період, днів</label><select id="sp-n"><option>30</option><option selected>60</option><option>90</option></select><div style="margin-top:12px"><button class="btn" id="sp-go">Підібрати</button></div><div id="sp-r" style="margin-top:12px"></div>${DISC}`);
  $("sp-go").onclick=()=>{const si=+$("sp-s").value,[y,m,d]=$("sp-d").value.split("-").map(Number),n=+$("sp-n").value,from=new Date(y,m-1,d).getTime();
    const ev=syzygies(from-20*DAY,from+(n+20)*DAY),ecl=ev.filter(e=>e.ecl),rows=[];
    for(let i=0;i<n;i++){const t=from+i*DAY+12*3600000;const ms=sIdx(AST.lonAt("mo",t)),ph=phaseInfo(t),P=AST.positions(t);const why=[];let ok=true;
      if(ms===si){ok=false;why.push("Місяць у знаку органу")}
      if(ph.book.n==="Повний місяць"){ok=false;why.push("повний місяць")}
      if(ecl.some(e=>Math.abs(e.t-t)<14*DAY)){ok=false;why.push("±2 тижні від затемнення")}
      if(P.me.retro){ok=false;why.push("ретро-Меркурій")}
      if(P.ma.retro)why.push("ретро-Марс");
      const md=x=>{let dd=Math.abs(n360(P.mo.lon-P[x].lon));return dd>180?360-dd:dd};
      if(["ma","sa"].some(x=>[0,90,180].some(A=>Math.abs(md(x)-A)<5))){ok=false;why.push("Місяць у жорсткому аспекті з Марсом/Сатурном")}
      const V=voc(t);if(t>V.start&&t<V.end){ok=false;why.push("Місяць без курсу")}
      const best=ok&&ph.book.n==="Спадаючий Місяць";rows.push({t,ms,ph,ok,best,why})}
    const good=rows.filter(r=>r.ok);
    $("sp-r").innerHTML=`<div class="small mute">Перевірено ${n} днів (полудень). Сприятливих: ${good.length}.</div>`+tbl(["Дата","Місяць","Оцінка"],rows.map(r=>[fmtDM(r.t)+`<br><span class="tiny mute">${WD[new Date(r.t).getDay()]}</span>`,`${SIGNS[r.ms].g} ${ph2(r.ph)}`,r.best?`<span class="pill ok">найкраще</span>`:r.ok?`<span class="pill">можна</span>`:`<span class="pill red">ні</span> <span class="tiny mute">${r.why.join(", ")}</span>`]))}}
const ph2=ph=>ph.book.i;
/* Інструмент: критичні дні хвороби */
function illnessStart(){openSheet("Критичні дні хвороби",`<p class="small">Доктрина критичних днів — від Гіппократа: дні 4, 7, 14 і 20–21 від початку хвороби відповідають місячним кварталам.</p><label class="f">Дата і час початку хвороби</label><div class="grid2"><input type="date" id="il-d" value="${ymd(Date.now())}"><input type="time" id="il-t" value="12:00"></div><div style="margin-top:12px"><button class="btn" id="il-go">Розрахувати</button></div><div id="il-r" style="margin-top:12px"></div>${DISC}`);
  $("il-go").onclick=()=>{const [y,m,d]=$("il-d").value.split("-").map(Number),[hh,mm]=($("il-t").value||"12:00").split(":").map(Number);const t0=new Date(y,m-1,d,hh,mm).getTime();
    const m0=AST.lonAt("mo",t0),ms=sIdx(m0),S=SIGNS[ms];
    const find=A=>{let t=t0+ (A/13.2)*DAY;for(let i=0;i<8;i++){let dd=n360(AST.lonAt("mo",t)-m0-A);if(dd>180)dd-=360;t-=dd/13.2*DAY;if(Math.abs(dd)<.01)break}return t};
    const pts=[[90,"Перша квадратура","Перша криза — стабілізація або загострення"],[180,"Опозиція","Другий ключовий поворот"],[360,"Повернення до кон'юнкції","Третій критичний момент — найважливіший"],[450,"Наступна квадратура","Четверта контрольна точка"]];
    const rows=pts.map(([A,n,mn])=>{const t=find(A===360?360:A===450?90+360:A);return [fmtDT(t)+`<br><span class="tiny mute">день ${Math.round((t-t0)/DAY)+1}</span>`,`<b>${n}</b><br><span class="small">${mn}</span>`]});
    $("il-r").innerHTML=`<div class="warn">Місяць на початку хвороби — у ${S.loc} (${QUAL[S.q].n.toLowerCase()} знак): ${QUAL[S.q].ill.toLowerCase()}.</div>`+tbl(["Дата","Точка"],rows)+`<p class="small">Зв'язок Місяця з Юпітером або Венерою в кризовий день — знак покращення; з Марсом або Сатурном — сигнал ускладнень.</p><div class="alert">При погіршенні стану не чекайте «сприятливого дня» — звертайтеся до лікаря або телефонуйте 103.</div>`}}

/* ---------- Тест ---------- */
let QZ=null;
function renderQuiz(){const v=$("v-quiz");
  if(!QZ){const best=store.get("astro-quiz-best",null);
    v.innerHTML=`<div class="card"><h2>✓ Тест за книгою</h2><p class="small">Питання з розділів книги: знаки, планети, аспекти, «формули хвороб», критичні точки, Місяць і хірургія, фітотерапія, годинник органів. Після кожної відповіді — пояснення.</p><div class="seg" id="qn"><button data-n="10" class="on">10 питань</button><button data-n="20">20</button><button data-n="${QUIZ.length}">Усі ${QUIZ.length}</button></div><button class="btn" id="qgo" style="width:100%">Почати</button>${best!=null?`<div class="small mute" style="margin-top:8px">Найкращий результат: ${best}%</div>`:""}</div>${DISC}`;
    let n=10;v.querySelectorAll("#qn button").forEach(b=>b.onclick=()=>{n=+b.dataset.n;v.querySelectorAll("#qn button").forEach(x=>x.classList.toggle("on",x===b))});
    $("qgo").onclick=()=>{const idx=QUIZ.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,n);QZ={idx,i:0,ok:0,ans:null};renderQuiz()};return}
  if(QZ.i>=QZ.idx.length){const pc=Math.round(QZ.ok/QZ.idx.length*100);const best=store.get("astro-quiz-best",0);if(pc>best)store.set("astro-quiz-best",pc);
    v.innerHTML=`<div class="card" style="text-align:center"><div class="big">${pc}%</div><p>Правильних відповідей: <b>${QZ.ok}</b> з ${QZ.idx.length}</p><p class="small mute">${pc>=90?"Відмінно! Ви добре знаєте книгу.":pc>=70?"Добре! Перегляньте розділи, де були помилки.":"Варто повторити розділи «Довідника»."}</p><button class="btn" id="qre">Ще раз</button></div>`;$("qre").onclick=()=>{QZ=null;renderQuiz()};return}
  const q=QUIZ[QZ.idx[QZ.i]];if(!QZ.order)QZ.order=[0,1,2,3].sort(()=>Math.random()-.5);
  v.innerHTML=`<div class="card"><div class="row small mute"><span>Питання ${QZ.i+1} з ${QZ.idx.length}</span><span style="margin-left:auto">✔ ${QZ.ok}</span></div><div class="bar" style="margin:8px 0 12px"><i style="width:${QZ.i/QZ.idx.length*100}%"></i></div><h2>${q[0]}</h2>${QZ.order.map(o=>`<button class="qopt ${QZ.ans!=null?(o===0?"ok":(o===QZ.ans?"bad":"")):""}" data-o="${o}">${q[1][o]}</button>`).join("")}${QZ.ans!=null?`<div class="${QZ.ans===0?"good":"warn"}">${QZ.ans===0?"✔ Правильно. ":"✘ Правильна відповідь: "+q[1][0]+". "}${q[2]}</div><button class="btn" id="qnx" style="width:100%;margin-top:8px">${QZ.i+1<QZ.idx.length?"Далі":"Результат"}</button>`:""}</div>`;
  if(QZ.ans==null)v.querySelectorAll(".qopt").forEach(b=>b.onclick=()=>{QZ.ans=+b.dataset.o;if(QZ.ans===0)QZ.ok++;renderQuiz()});
  else $("qnx").onclick=()=>{QZ.i++;QZ.ans=null;QZ.order=null;renderQuiz()}}

/* ---------- Про застосунок ---------- */
function about(){openSheet("Про застосунок",`<button class="btn" style="width:100%;margin-bottom:12px;background:linear-gradient(135deg,#e6bf62,#a8701a);color:#1a1205" onclick="openProd()">🛍 Виробництво постерів (Etsy)</button><button class="btn" style="width:100%;margin-bottom:12px" onclick="bkUI()">💾 Резервна копія даних</button><div class="card"><h2>📖 «Медична астрологія»</h2><p class="small">Мобільна версія книги-путівника: 27 розділів і додатки — від історії астромедицини до практичного місячного календаря здоров'я, психосоматичних «формул» знаків і годинника органів ТКМ.</p><p class="small"><b>Автор:</b> Богдан Венник — лікар медицини невідкладних станів вищої категорії, стаж у системі ЕМД 28 років, розробник медичних мобільних додатків.</p></div>
  <div class="card"><h2>⚙ Як рахує застосунок</h2><p class="small">Положення Сонця, Місяця і планет обчислюються на пристрої за астрономічними алгоритмами (Meeus, Schlyter) з точністю близько 0,05°, звіреною зі Swiss Ephemeris. Будинки — система Плацидуса. Часові пояси, зокрема радянський час до 1990 р. і літній час, враховуються автоматично для обраного міста.</p><p class="small">Усі дані (карти, щоденник) зберігаються лише на цьому пристрої й нікуди не передаються.</p></div>${DISC}`)}

/* ---------- Навігація ---------- */
function openSheet(t,h){$("sh-t").textContent=t;$("sh-b").innerHTML=h;$("sheet").classList.add("on");$("sheet").querySelector(".box").scrollTop=0;if(!(history.state&&history.state.sheet))history.pushState({sheet:1},"")}
function closeSheet(){$("sheet").classList.remove("on");if(typeof stopScan==="function")stopScan()}
$("sh-x").onclick=()=>closeSheet();$("sheet").onclick=e=>{if(e.target.id==="sheet")closeSheet()};
window.addEventListener("popstate",()=>closeSheet());
const RENDER={today:renderToday,chart:renderChart,cal:renderCal,ref:renderRef,quiz:renderQuiz};
const done={};
function go(v){document.querySelectorAll("nav.tabs button").forEach(b=>b.classList.toggle("on",b.dataset.v===v));document.querySelectorAll(".view").forEach(s=>s.classList.toggle("on",s.id==="v-"+v));
  if(!done[v]||v==="today"){RENDER[v]();done[v]=1}window.scrollTo(0,0);store.set("astro-tab",v)}
document.querySelectorAll("nav.tabs button").forEach(b=>b.onclick=()=>go(b.dataset.v));
$("b-about").onclick=about;
const _rc=renderChart,_rt=renderToday,_rl=renderCal;
renderChart=function(){done.chart=1;_rc()};renderCal=function(){done.cal=1;_rl()};
go("today");
checkHashImport();window.addEventListener("hashchange",checkHashImport);
setInterval(()=>{if($("v-today").classList.contains("on")&&!$("sheet").classList.contains("on"))renderToday()},5*60000);
