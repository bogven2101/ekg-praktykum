/* ---------- Господиня Преміум (оплата Google Play) ----------
   PREM.on=false → усе безкоштовно (як зараз). Коли в Play Console з'явиться товар premium_lifetime —
   поставити on:true і зібрати нову версію. */
const PREM={on:false,id:"premium_lifetime",key:"hosp-premium",price:""};
const PREM_FEAT=[["🥗","Здоровий тиждень","середземноморське меню від лікаря на 7 днів"],["🔥","Калорії й норма","білки, жири, вуглеводи та денна норма для кожного в родині"],["🪑","Тести здоров'я","тест зі стільцем і біологічний вік за аналізами"],["🏃","План активності","тижневий план за рекомендаціями ВООЗ"],["✨","Майбутні розділи","усі нові преміум-функції без доплат"]];
function isPremium(){return !PREM.on||store.get(PREM.key,false)===true}
function setPremium(v){store.set(PREM.key,!!v);try{refresh()}catch(e){}}
function premStore(){return window.CdvPurchase&&window.CdvPurchase.store}
let premReady=null;
function premInit(){if(premReady)return premReady;const S=premStore();if(!S||!PREM.on)return premReady=Promise.resolve(false);
  const {ProductType,Platform}=window.CdvPurchase;
  S.register([{id:PREM.id,type:ProductType.NON_CONSUMABLE,platform:Platform.GOOGLE_PLAY}]);
  S.when().approved(t=>t.verify()).verified(r=>r.finish()).finished(()=>{setPremium(true);toast("👑 Дякую! Преміум активовано")})
   .productUpdated(p=>{if(p.id!==PREM.id)return;if(p.owned)setPremium(true);const o=p.pricing||(p.getOffer()&&p.getOffer().pricingPhases[0]);if(o&&o.price)PREM.price=o.price});
  return premReady=S.initialize([Platform.GOOGLE_PLAY]).then(()=>true,()=>false)}
function needPrem(feat,fn){if(isPremium())return fn();openPaywall(feat)}
function openPaywall(feat){premInit();const S=premStore(),native=!!S&&PREM.on;
  openSheet("👑 Господиня Преміум",`<div class="card" style="text-align:center"><div style="font-size:42px">👑</div>
   <h2 style="margin:6px 0">Більше для здоров'я вашої родини</h2>
   <p class="small mute" style="margin:0">${feat?`«${esc(feat)}» — частина Преміуму. `:""}Одна покупка назавжди: без підписки й без реклами.</p></div>
   <div class="card">${PREM_FEAT.map(f=>`<div class="row" style="gap:10px;align-items:flex-start;margin:8px 0"><div style="font-size:22px">${f[0]}</div><div><b>${f[1]}</b><div class="small mute">${f[2]}</div></div></div>`).join("")}</div>
   ${native?`<button class="btn" style="width:100%" id="pw-buy">Отримати Преміум${PREM.price?" · "+esc(PREM.price):""}</button>
   <button class="btn ol" style="width:100%;margin-top:8px" id="pw-rest">Відновити покупку</button>`
   :`<div class="card small" style="text-align:center">${PREM.on?"Покупка доступна в застосунку з Google Play.":"Зараз усі функції безкоштовні. Преміум з'явиться разом із виходом у Google Play."}</div>`}
   <p class="tiny mute" style="text-align:center;margin-top:10px">Оплата через Google Play. Автор: Богдан Венник, лікар.</p>`);
  if(!native)return;
  $("pw-buy").onclick=async()=>{await premInit();const p=S.get(PREM.id),o=p&&p.getOffer();if(!o){toast("Товар ще недоступний, спробуйте пізніше");return}const e=await o.order();if(e&&e.code!==window.CdvPurchase.ErrorCode.PAYMENT_CANCELLED)toast("Не вдалося: "+(e.message||e.code))};
  $("pw-rest").onclick=async()=>{await premInit();await S.restorePurchases();setTimeout(()=>toast(isPremium()?"👑 Преміум відновлено":"Покупку не знайдено на цьому акаунті Google"),1500)}}
/* обгортки функцій, що входять у Преміум */
(()=>{const w=(name,feat)=>{const f=window[name];if(typeof f!=="function")return;window[name]=function(...a){return needPrem(feat,()=>f.apply(this,a))}};
  w("healthyWeek","Здоровий тиждень");w("openNorm","Калорії й норма");w("openBio","Тести здоров'я");
  const hA=window.hAct;if(typeof hA==="function")window.hAct=function(b){if(isPremium())return hA(b);b.innerHTML=`<div class="card" style="text-align:center"><div style="font-size:34px">🏃</div><b>План активності — у Преміумі</b><p class="small mute">Тижневий план за рекомендаціями ВООЗ із щоденними відмітками.</p><button class="btn" onclick="openPaywall('План активності')">👑 Дізнатися більше</button></div>`}})();
document.addEventListener("deviceready",()=>premInit(),false);
