/* ---------- Обмін картою: QR-код і посилання ---------- */
const SHARE_BASE="https://bogven2101.github.io/ekg-praktykum/astro/";
function b64uEnc(str){const b=new TextEncoder().encode(str);let s="";b.forEach(x=>s+=String.fromCharCode(x));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function b64uDec(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";const bin=atob(s),b=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);return new TextDecoder().decode(b)}
function encodeProfile(p){const man=p.city==="__";return b64uEnc(JSON.stringify([1,p.name,p.y,p.m,p.d,p.timeKnown?p.h:-1,p.timeKnown?p.mi:0,man?"":p.city,+(+p.lat).toFixed(3),+(+p.lon).toFixed(3),man&&p.off!==""&&p.off!=null?p.off:""]))}
function shareURL(p){return SHARE_BASE+"#c="+encodeProfile(p)}
function decodeShare(text){const m=String(text||"").match(/[#?&]c=([A-Za-z0-9_-]+)/)||String(text||"").trim().match(/^([A-Za-z0-9_-]{20,})$/);if(!m)return null;
  try{const a=JSON.parse(b64uDec(m[1]));if(!Array.isArray(a)||a[0]!==1)return null;
    const [,name,y,mo,d,h,mi,city,lat,lon,off]=a;if(!(y>1800&&y<2200&&mo>=1&&mo<=12&&d>=1&&d<=31))return null;
    const c=city&&CITIES.find(x=>x[0]===city);
    return {name:String(name||"Карта").slice(0,40),y,m:mo,d,h:h<0?12:h,mi:h<0?0:mi,timeKnown:h>=0,city:c?c[0]:"__",lat:c?c[1]:+lat,lon:c?c[2]:+lon,tz:c?c[3]:"Europe/Kiev",off:c?"":(off===""||off==null?"":+off)}}catch(e){return null}}
function sameProfile(a,b){return a.y===b.y&&a.m===b.m&&a.d===b.d&&a.h===b.h&&a.mi===b.mi&&a.timeKnown===b.timeKnown&&Math.abs(a.lat-b.lat)<.01&&Math.abs(a.lon-b.lon)<.01}
function qrSVG(text){const q=qrcode(0,"M");q.addData(text);q.make();const n=q.getModuleCount(),m=2;let d="";
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+m} ${r+m}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n+2*m} ${n+2*m}" width="260" height="260" style="background:#fff;border-radius:14px;display:block;margin:0 auto" shape-rendering="crispEdges"><path d="${d}" fill="#0d1024"/></svg>`}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const ta=document.createElement("textarea");ta.value=t;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand("copy")}catch(e2){}ta.remove();return ok}}
function shareProfile(p){const url=shareURL(p);
  openSheet("Поділитися картою",`<p class="small">Карта <b>${esc(p.name)}</b> (${p.d} ${MON[p.m-1]} ${p.y}${p.timeKnown?`, ${String(p.h).padStart(2,"0")}:${String(p.mi).padStart(2,"0")}`:""}).</p>${qrSVG(url)}
  <div class="small" style="margin-top:12px"><b>Як відкрити на іншому телефоні:</b></div>
  <ul class="l small"><li>у застосунку: <b>Моя карта → ＋ Додати → Сканувати QR</b>;</li><li>або звичайною камерою телефону — відкриється вебверсія з цією картою;</li><li>або надішліть посилання в Viber / Telegram.</li></ul>
  <div class="row wrap" style="margin-top:8px;gap:8px"><button class="btn" id="sh-copy">🔗 Копіювати посилання</button>${navigator.share?`<button class="btn sec" id="sh-share">Надіслати…</button>`:""}</div>
  <div id="sh-msg" class="small mute" style="margin-top:8px"></div>
  <div class="tiny mute" style="margin-top:10px">У коді лише ім'я, дата, час і місце народження. Діліться тільки з тими, кому довіряєте.</div>`);
  $("sh-copy").onclick=async()=>{$("sh-msg").textContent=(await copyText(url))?"Посилання скопійовано — вставте його в повідомлення.":"Не вдалося скопіювати автоматично: "+url};
  if($("sh-share"))$("sh-share").onclick=()=>navigator.share({title:"Натальна карта — "+p.name,text:"Моя натальна карта в застосунку «Медична астрологія»",url}).catch(()=>{})}
function offerImport(np,src){
  const ex=profiles.find(x=>sameProfile(x,np));
  openSheet("Нова карта",`<div class="card"><h2>✴︎ ${esc(np.name)}</h2><div class="kv"><b>Дата</b><span>${np.d} ${MON[np.m-1]} ${np.y}</span><b>Час</b><span>${np.timeKnown?`${String(np.h).padStart(2,"0")}:${String(np.mi).padStart(2,"0")}`:"невідомий"}</span><b>Місце</b><span>${np.city==="__"?`${np.lat}°, ${np.lon}°`:esc(np.city)}</span></div></div>
   ${ex?`<div class="warn">Така карта вже є: «${esc(ex.name)}».</div>`:""}
   <label class="f">Ім'я в списку</label><input id="im-name" value="${esc(np.name)}">
   <div class="row" style="margin-top:12px;gap:8px"><button class="btn" id="im-ok">${ex?"Відкрити":"Додати і розібрати"}</button><button class="btn sec" id="im-no">Скасувати</button></div>`);
  $("im-no").onclick=()=>closeSheet();
  $("im-ok").onclick=()=>{if(ex){activeId=ex.id}else{np.name=$("im-name").value.trim()||np.name;np.id="p"+Date.now();profiles.push(np);activeId=np.id;store.set("astro-profiles",profiles)}
    store.set("astro-active",activeId);closeSheet();renderChart();renderToday();renderCal();go("chart")}}
function importText(t,src){const np=decodeShare(t);if(!np){alertBox("Це не посилання на карту із застосунку «Медична астрологія».");return false}stopScan();offerImport(np,src);return true}
/* сканер */
let scanStream=null,scanRAF=0;
function stopScan(){if(scanRAF)cancelAnimationFrame(scanRAF);scanRAF=0;if(scanStream){scanStream.getTracks().forEach(t=>t.stop());scanStream=null}}
function decodeCanvas(cv){const ctx=cv.getContext("2d",{willReadFrequently:true});const img=ctx.getImageData(0,0,cv.width,cv.height);const r=jsQR(img.data,img.width,img.height,{inversionAttempts:"attemptBoth"});return r&&r.data}
async function scanQR(){openSheet("Сканувати QR-код",`<div style="position:relative;border-radius:16px;overflow:hidden;background:#000;aspect-ratio:1/1;max-width:420px;margin:0 auto"><video id="sc-v" playsinline muted style="width:100%;height:100%;object-fit:cover"></video><div style="position:absolute;inset:18%;border:3px solid #e7bd5c;border-radius:16px;box-shadow:0 0 0 999px #0007"></div></div><canvas id="sc-c" style="display:none"></canvas><div id="sc-m" class="small mute" style="margin-top:10px;text-align:center">Наведіть камеру на QR-код карти…</div><div class="row" style="margin-top:10px;justify-content:center">${photoBtn()}</div>`);
  bindPhoto();
  try{scanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment",width:{ideal:1280},height:{ideal:1280}},audio:false})}
  catch(e){$("sc-m").innerHTML="Немає доступу до камери. Дозвольте доступ у налаштуваннях або виберіть фото / скриншот із QR-кодом.";return}
  const v=$("sc-v");v.srcObject=scanStream;await v.play().catch(()=>{});
  const cv=$("sc-c");let bd=null;try{if("BarcodeDetector" in window)bd=new BarcodeDetector({formats:["qr_code"]})}catch(e){}
  let busy=false,last=0;
  const tick=async(ts)=>{if(!scanStream)return;scanRAF=requestAnimationFrame(tick);if(busy||ts-last<180||v.readyState<2)return;busy=true;last=ts;
    try{let txt=null;if(bd){const r=await bd.detect(v);if(r&&r[0])txt=r[0].rawValue}
      if(!txt){const s=Math.min(v.videoWidth,v.videoHeight),sz=Math.min(640,s);cv.width=sz;cv.height=sz;cv.getContext("2d",{willReadFrequently:true}).drawImage(v,(v.videoWidth-s)/2,(v.videoHeight-s)/2,s,s,0,0,sz,sz);txt=decodeCanvas(cv)}
      if(txt){if(decodeShare(txt)){stopScan();importText(txt,"camera")}else $("sc-m").textContent="Знайдено QR-код, але це не карта із застосунку."}}catch(e){}
    busy=false};
  scanRAF=requestAnimationFrame(tick)}
function photoBtn(){return `<span class="btn sec sm" style="position:relative;overflow:hidden;display:inline-block">🖼 QR з фото / скриншота<input type="file" accept="image/*" class="ph-in" style="position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer"></span>`}
function bindPhoto(){document.querySelectorAll(".ph-in").forEach(inp=>inp.onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const url=URL.createObjectURL(f),im=new Image();
  im.onload=()=>{let ok=null;for(const mx of[1400,900,2000]){const k=Math.min(1,mx/Math.max(im.width,im.height)),cv=document.createElement("canvas");cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext("2d",{willReadFrequently:true}).drawImage(im,0,0,cv.width,cv.height);ok=decodeCanvas(cv);if(ok)break}
    URL.revokeObjectURL(url);if(ok)importText(ok,"photo");else alertBox("QR-код на зображенні не знайдено. Спробуйте чіткіше фото або скриншот.")};
  im.onerror=()=>alertBox("Не вдалося відкрити зображення.");im.src=url;e.target.value=""})}
function pasteLink(){openSheet("Вставити посилання",`<p class="small">Вставте посилання на карту, яке вам надіслали (Viber, Telegram, SMS).</p><textarea id="pl-t" rows="4" placeholder="https://bogven2101.github.io/ekg-praktykum/astro/#c=…"></textarea><div class="row" style="margin-top:10px;gap:8px"><button class="btn" id="pl-ok">Відкрити карту</button>${navigator.clipboard&&navigator.clipboard.readText?`<button class="btn sec" id="pl-cb">📋 З буфера</button>`:""}</div>`);
  $("pl-ok").onclick=()=>importText($("pl-t").value,"paste");
  if($("pl-cb"))$("pl-cb").onclick=async()=>{try{$("pl-t").value=await navigator.clipboard.readText()}catch(e){alertBox("Немає доступу до буфера — вставте вручну (довге натискання → Вставити).")}}}
function importButtons(){return `<div class="card"><h2>📲 Отримати карту з іншого телефону</h2><div class="small mute">Якщо хтось поділився з вами картою з цього застосунку:</div><div class="row wrap" style="gap:8px;margin-top:10px"><button class="btn sm" onclick="scanQR()">📷 Сканувати QR</button>${photoBtn()}<button class="btn sec sm" onclick="pasteLink()">🔗 Вставити посилання</button></div></div>`}
function checkHashImport(){const h=location.hash;if(/[#&]c=/.test(h)){try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}setTimeout(()=>importText(h,"link"),300)}}
