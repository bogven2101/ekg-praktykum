/* Astronomical engine, taken unchanged from the "Медична астрологія" app in this repo. */
/* ===== Астрономічне ядро: Сонце, Місяць, планети, Асцендент, будинки (Плацидус) =====
   Сонце — Meeus гл.25, Місяць — Meeus гл.47 (скорочені ряди), планети — елементи орбіт P. Schlyter
   зі збуреннями Юпітера/Сатурна/Урана. Точність ~0,01–0,1° — достатньо для знаків і градусів. */
const AST=(()=>{
const R=Math.PI/180,D=180/Math.PI;
const n360=x=>((x%360)+360)%360;
const sn=x=>Math.sin(x*R),cs=x=>Math.cos(x*R);
function jdOf(ms){return ms/86400000+2440587.5}
function deltaT(y){ // секунди, наближено
  if(y<1900)return -2.79; if(y<1950){const t=y-1900;return -2.79+1.494119*t-0.0598939*t*t+0.0061966*t*t*t-0.000197*t*t*t*t}
  if(y<1986){const t=y-1975;return 45.45+1.067*t-t*t/260-t*t*t/718}
  if(y<2005){const t=y-2000;return 63.86+0.3345*t-0.060374*t*t+0.0017275*t*t*t+0.000651814*t**4+0.00002373599*t**5}
  if(y<2050){const t=y-2000;return 62.92+0.32217*t+0.005589*t*t}
  return 93+0.5*(y-2050)}
function nut(T){const Om=125.04452-1934.136261*T,L=280.4665+36000.7698*T,Lp=218.3165+481267.8813*T;
  return {dpsi:(-17.20*sn(Om)-1.32*sn(2*L)-0.23*sn(2*Lp)+0.21*sn(2*Om))/3600,
          deps:(9.20*cs(Om)+0.57*cs(2*L)+0.10*cs(2*Lp)-0.09*cs(2*Om))/3600}}
function obl(T){return 23.4392911-0.0130042*T-1.64e-7*T*T+5.04e-7*T*T*T}
function sunLon(T){
  const L0=280.46646+36000.76983*T+0.0003032*T*T,M=357.52911+35999.05029*T-0.0001537*T*T;
  const C=(1.914602-0.004817*T-0.000014*T*T)*sn(M)+(0.019993-0.000101*T)*sn(2*M)+0.000289*sn(3*M);
  return n360(L0+C-0.00569)} /* аберація; нутацію додаємо окремо */
const ML=[[0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],[2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],[2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],[2,0,-1,2,-2602],[2,-1,-2,0,2390],[1,0,1,0,-2348],[2,-2,0,0,2236],[0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],[2,0,1,-2,-1773],[2,0,0,2,-1595],[4,-1,-1,0,1215],[0,0,2,2,-1110],[3,0,-1,0,-892],[2,1,1,0,-810],[4,-1,-2,0,759],[0,2,-1,0,-713],[2,2,-1,0,-700],[2,1,-2,0,691],[2,-1,0,-2,596],[4,0,1,0,549],[0,0,4,0,537],[4,-1,0,0,520],[1,0,-2,0,-487],[2,1,0,-2,-399],[0,0,2,-2,-381],[1,1,1,0,351],[3,0,-2,0,-340],[4,0,-3,0,330],[2,-1,2,0,327],[0,2,1,0,-323],[1,1,-1,0,299],[2,0,3,0,294]];
const MB=[[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200],[2,1,0,-1,-3359],[2,-1,-1,1,2463],[2,-1,0,1,2211],[2,-1,-1,-1,2065],[0,1,-1,-1,-1870],[4,0,-1,-1,1828],[0,1,0,1,-1794],[0,0,0,3,-1749],[0,1,-1,1,-1565],[1,0,0,1,-1491],[0,1,1,1,-1475],[0,1,1,-1,-1410],[0,1,0,-1,-1344],[1,0,0,-1,-1335],[0,0,3,1,1107],[4,0,0,-1,1021],[4,0,-1,1,833]];
function moon(T){
  const Lp=218.3164477+481267.88123421*T-0.0015786*T*T,Dd=297.8501921+445267.1114034*T-0.0018819*T*T,
  M=357.5291092+35999.0502909*T-0.0001536*T*T,Mp=134.9633964+477198.8675055*T+0.0087414*T*T,
  F=93.2720950+483202.0175233*T-0.0036539*T*T,A1=119.75+131.849*T,A2=53.09+479264.290*T,A3=313.45+481266.484*T,
  E=1-0.002516*T-0.0000074*T*T;
  let sl=0,sb=0;
  for(const[d,m,mp,f,c]of ML){const e=m?(Math.abs(m)===2?E*E:E):1;sl+=c*e*sn(d*Dd+m*M+mp*Mp+f*F)}
  for(const[d,m,mp,f,c]of MB){const e=m?(Math.abs(m)===2?E*E:E):1;sb+=c*e*sn(d*Dd+m*M+mp*Mp+f*F)}
  sl+=3958*sn(A1)+1962*sn(Lp-F)+318*sn(A2);
  sb+=-2235*sn(Lp)+382*sn(A3)+175*sn(A1-F)+175*sn(A1+F)+127*sn(Lp-Mp)-115*sn(Lp+Mp);
  return {lon:n360(Lp+sl/1e6),lat:sb/1e6}}
/* --- Планети за Schlyter --- */
const EL={
 me:[48.3313,3.24587e-5,7.0047,5.00e-8,29.1241,1.01444e-5,0.387098,0,0.205635,5.59e-10,168.6562,4.0923344368],
 ve:[76.6799,2.46590e-5,3.3946,2.75e-8,54.8910,1.38374e-5,0.723330,0,0.006773,-1.302e-9,48.0052,1.6021302244],
 ma:[49.5574,2.11081e-5,1.8497,-1.78e-8,286.5016,2.92961e-5,1.523688,0,0.093405,2.516e-9,18.6021,0.5240207766],
 ju:[100.4542,2.76854e-5,1.3030,-1.557e-7,273.8777,1.64505e-5,5.20256,0,0.048498,4.469e-9,19.8950,0.0830853001],
 sa:[113.6634,2.38980e-5,2.4886,-1.081e-7,339.3939,2.97661e-5,9.55475,0,0.055546,-9.499e-9,316.9670,0.0334442282],
 ur:[74.0005,1.3978e-5,0.7733,1.9e-8,96.6612,3.0565e-5,19.18171,-1.55e-8,0.047318,7.45e-9,142.5905,0.011725806],
 ne:[131.7806,3.0173e-5,1.7700,-2.55e-7,272.8461,-6.027e-6,30.05826,3.313e-8,0.008606,2.15e-9,260.2471,0.005995147]};
function kepler(M,e){let E=M+e*D*sn(M)*(1+e*cs(M));for(let i=0;i<12;i++){const dE=(E-e*D*sn(E)-M)/(1-e*cs(E));E-=dE;if(Math.abs(dE)<1e-7)break}return E}
function helio(k,d){
  const p=EL[k],N=p[0]+p[1]*d,i=p[2]+p[3]*d,w=p[4]+p[5]*d,a=p[6]+p[7]*d,e=p[8]+p[9]*d,M=n360(p[10]+p[11]*d);
  const E=kepler(M,e),xv=a*(cs(E)-e),yv=a*Math.sqrt(1-e*e)*sn(E),v=Math.atan2(yv,xv)*D,r=Math.hypot(xv,yv);
  let lon=Math.atan2(sn(N)*cs(v+w)+cs(N)*sn(v+w)*cs(i),cs(N)*cs(v+w)-sn(N)*sn(v+w)*cs(i))*D,
      lat=Math.asin(sn(v+w)*sn(i))*D;
  if(k==="ju"||k==="sa"||k==="ur"){
    const Mj=19.8950+0.0830853001*d,Ms=316.9670+0.0334442282*d,Mu=142.5905+0.011725806*d;
    if(k==="ju")lon+=-0.332*sn(2*Mj-5*Ms-67.6)-0.056*sn(2*Mj-2*Ms+21)+0.042*sn(3*Mj-5*Ms+21)-0.036*sn(Mj-2*Ms)+0.022*cs(Mj-Ms)+0.023*sn(2*Mj-3*Ms+52)-0.016*sn(Mj-5*Ms-69);
    if(k==="sa"){lon+=0.812*sn(2*Mj-5*Ms-67.6)-0.229*cs(2*Mj-4*Ms-2)+0.119*sn(Mj-2*Ms-3)+0.046*sn(2*Mj-6*Ms-69)+0.014*sn(Mj-3*Ms+32);
      lat+=-0.020*cs(2*Mj-4*Ms-2)+0.018*sn(2*Mj-6*Ms-49)}
    if(k==="ur")lon+=0.040*sn(Ms-2*Mu+6)+0.035*sn(Ms-3*Mu+33)-0.015*sn(Mj-Mu+20)}
  return {lon,lat,r}}
function pluto(d){
  const S=50.03+0.033459652*d,P=238.95+0.003968789*d;
  let lon=238.9508+0.00400703*d-19.799*sn(P)+19.848*cs(P)+0.897*sn(2*P)-4.956*cs(2*P)+0.610*sn(3*P)+1.211*cs(3*P)-0.341*sn(4*P)-0.190*cs(4*P)+0.128*sn(5*P)-0.034*cs(5*P)-0.038*sn(6*P)+0.031*cs(6*P)+0.020*sn(S-P)-0.010*cs(S-P);
  const lat=-3.9082-5.453*sn(P)-14.975*cs(P)+3.527*sn(2*P)+1.673*cs(2*P)-1.051*sn(3*P)+0.328*cs(3*P)+0.179*sn(4*P)-0.292*cs(4*P)+0.019*sn(5*P)+0.100*cs(5*P)-0.031*sn(6*P)-0.026*cs(6*P)+0.011*cs(S-P);
  const r=40.72+6.68*sn(P)+6.90*cs(P)-1.18*sn(2*P)-0.03*cs(2*P)+0.15*sn(3*P)-0.14*cs(3*P);
  /*PREC*/
  return {lon,lat,r}}
function sunSchlyter(d){const w=282.9404+4.70935e-5*d,e=0.016709-1.151e-9*d,M=n360(356.0470+0.9856002585*d);
  const E=kepler(M,e),xv=cs(E)-e,yv=Math.sqrt(1-e*e)*sn(E);return {lon:n360(Math.atan2(yv,xv)*D+w),r:Math.hypot(xv,yv)}}
function geo(k,d){
  const h=k==="pl"?pluto(d):helio(k,d),s=sunSchlyter(d);
  const x=h.r*cs(h.lon)*cs(h.lat)+s.r*cs(s.lon),y=h.r*sn(h.lon)*cs(h.lat)+s.r*sn(s.lon),z=h.r*sn(h.lat);
  return {lon:n360(Math.atan2(y,x)*D),lat:Math.atan2(z,Math.hypot(x,y))*D,dist:Math.hypot(x,y,z)}}
/* положення всіх тіл на момент ms (UTC) */
const KEYS=["su","mo","me","ve","ma","ju","sa","ur","ne","pl"];
function lonAt(k,ms){
  const y=new Date(ms).getUTCFullYear(),jd=jdOf(ms)+deltaT(y)/86400,T=(jd-2451545)/36525,d=jd-2451543.5,dp=nut(T).dpsi;
  if(k==="su")return n360(sunLon(T)+dp);
  if(k==="mo")return n360(moon(T).lon+dp);
  if(k==="nn")return n360(125.0445479-1934.1362891*T+0.0020754*T*T);
  return n360(geo(k,d).lon-0.0057+dp)} /* приблизна аберація */
function positions(ms){
  const o={};for(const k of KEYS){const l=lonAt(k,ms);
    const l1=lonAt(k,ms-43200000),l2=lonAt(k,ms+43200000);let sp=((l2-l1+540)%360)-180; /* °/добу */
    o[k]={lon:l,speed:sp,retro:k!=="su"&&k!=="mo"&&sp<0}}
  o.nn={lon:lonAt("nn",ms)};return o}
function moonLat(ms){const y=new Date(ms).getUTCFullYear(),jd=jdOf(ms)+deltaT(y)/86400;return moon((jd-2451545)/36525).lat}
/* зоряний час і кути */
function lst(ms,lonE){const jd=jdOf(ms),T=(jd-2451545)/36525;
  return n360(280.46061837+360.98564736629*(jd-2451545)+0.000387933*T*T-T*T*T/38710000+lonE)}
function angles(ms,lat,lonE){
  const y=new Date(ms).getUTCFullYear(),T=(jdOf(ms)+deltaT(y)/86400-2451545)/36525,n=nut(T),eps=obl(T)+n.deps;
  const ramc=n360(lst(ms,lonE)+n.dpsi*cs(eps));
  const mc=n360(Math.atan2(sn(ramc),cs(ramc)*cs(eps))*D);
  const asc=n360(Math.atan2(cs(ramc),-(sn(ramc)*cs(eps)+Math.tan(lat*R)*sn(eps)))*D);
  return {ramc,mc,asc,eps}}
function eclFromRA(ra,eps){return n360(Math.atan2(sn(ra),cs(ra)*cs(eps))*D)}
function houses(ms,lat,lonE){
  const a=angles(ms,lat,lonE),{ramc,eps}=a,c=new Array(12);
  c[0]=a.asc;c[9]=a.mc;c[3]=n360(a.mc+180);c[6]=n360(a.asc+180);
  let sys="Плацидус";
  if(Math.abs(lat)<66){
    const tp=Math.tan(lat*R);
    const solve=(fn)=>{let lam=eclFromRA(fn(90),eps);
      for(let i=0;i<30;i++){const dec=Math.asin(sn(eps)*sn(lam))*D;let x=-tp*Math.tan(dec*R);x=Math.max(-1,Math.min(1,x));
        const sda=Math.acos(x)*D;const nl=eclFromRA(fn(sda),eps);if(Math.abs(((nl-lam+540)%360)-180)<1e-6){lam=nl;break}lam=nl}
      return lam};
    c[10]=solve(sda=>ramc+sda/3);c[11]=solve(sda=>ramc+2*sda/3);
    c[1]=solve(sda=>ramc+180-2*(180-sda)/3);c[2]=solve(sda=>ramc+180-(180-sda)/3);
  }else{ sys="Порфирій";
    const q1=((a.mc-a.asc+360)%360); // від ASC до MC проти годинникової — використовуємо рівні частини квадрантів
    const arcA=(c[3]-c[0]+360)%360, arcB=(c[9]-c[3]+360)%360; // ASC→IC, IC→DSC...
    c[1]=n360(c[0]+arcA/3);c[2]=n360(c[0]+2*arcA/3);
    const arcC=(c[0]-c[9]+360)%360;c[10]=n360(c[9]+arcC/3);c[11]=n360(c[9]+2*arcC/3)}
  c[4]=n360(c[10]+180);c[5]=n360(c[11]+180);c[7]=n360(c[1]+180);c[8]=n360(c[2]+180);
  return {cusps:c,asc:a.asc,mc:a.mc,sys}}
function houseOf(lon,cusps){for(let i=0;i<12;i++){const a=cusps[i],b=cusps[(i+1)%12],w=(b-a+360)%360,x=(lon-a+360)%360;if(x<w)return i+1}return 1}
/* фаза Місяця */
function phase(ms){const e=n360(lonAt("mo",ms)-lonAt("su",ms));return {elong:e,age:e/360*29.530589,illum:(1-cs(e))/2}}
/* точний момент елонгації target (0 новолуння, 180 повня) поблизу ms */
function findElong(ms,target){let t=ms;for(let i=0;i<8;i++){const e=n360(lonAt("mo",t)-lonAt("su",t)-target);const de=e>180?e-360:e;t-=de/12.19*86400000;if(Math.abs(de)<1e-4)break}return t}
/* локальний час → UTC з урахуванням історичних часових поясів (Intl) */
function tzOffsetMin(ms,tz){try{const f=new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"});
  const p={};for(const x of f.formatToParts(new Date(ms)))p[x.type]=x.value;
  const asUTC=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour%24,+p.minute,+p.second);return (asUTC-ms)/60000}catch(e){return null}}
function localToUTC(y,mo,d,h,mi,tz,manualOff){
  const guess=Date.UTC(y,mo-1,d,h,mi);
  if(manualOff!=null&&manualOff!=="")return guess-manualOff*60000;
  let off=tzOffsetMin(guess,tz);if(off==null)return guess;
  let t=guess-off*60000;const off2=tzOffsetMin(t,tz);if(off2!=null&&off2!==off)t=guess-off2*60000;return t}
return {n360,lonAt,positions,moonLat,angles,houses,houseOf,phase,findElong,tzOffsetMin,localToUTC,jdOf}
})();
if(typeof module!=="undefined")module.exports=AST;
