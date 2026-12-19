/* Резервні копії даних (спільний модуль для всіх застосунків).
   1) Автокопія: кожна зміна localStorage дублюється у власне сховище Android (Capacitor Preferences),
      яке не залежить від Chrome/WebView. Якщо сховище WebView спорожніло — дані відновлюються автоматично.
   2) bkUI(): вікно «Зберегти копію у файл / Відновити з файлу / з автокопії». */
(function(){
window.APP_VER=(function(v){return v.indexOf("__")===0?"веб-версія":v})("__APPVER__");
document.addEventListener("DOMContentLoaded",function(){if(window.APP_VER!=="веб-версія")[].forEach.call(document.querySelectorAll(".appver"),function(e){e.textContent=window.APP_VER})});
var APP=window.BK_APP||"app",K="__bk_v1",ready=false,T=null,LS;
try{LS=window.localStorage}catch(e){return}
var si=Storage.prototype.setItem,ri=Storage.prototype.removeItem,cl=Storage.prototype.clear;
function P(){var c=window.Capacitor;return c&&c.Plugins&&c.Plugins.Preferences}
function isNative(){var c=window.Capacitor;return !!(c&&c.isNativePlatform&&c.isNativePlatform())}
function dump(){var o={};for(var i=0;i<LS.length;i++){var k=LS.key(i);if(k&&k.indexOf("__bk")!==0)o[k]=LS.getItem(k)}return o}
function cnt(o){var n=0;for(var k in o)n++;return n}
function save(){T=null;if(!ready)return;var p=P();if(!p)return;try{var d=dump();if(!cnt(d))return;p.set({key:K,value:JSON.stringify({app:APP,t:Date.now(),d:d})})}catch(e){}}
function sched(){if(T)clearTimeout(T);T=setTimeout(save,1200)}
Storage.prototype.setItem=function(k,v){si.call(this,k,v);if(this===LS&&String(k).indexOf("__bk")!==0)sched()};
Storage.prototype.removeItem=function(k){ri.call(this,k);if(this===LS&&String(k).indexOf("__bk")!==0)sched()};
document.addEventListener("visibilitychange",function(){if(document.hidden&&T){clearTimeout(T);save()}});
function getNative(){var p=P();if(!p)return Promise.resolve(null);return p.get({key:K}).then(function(r){try{return r&&r.value?JSON.parse(r.value):null}catch(e){return null}},function(){return null})}
function apply(d){var k,keep=[];for(var i=0;i<LS.length;i++){k=LS.key(i);if(k&&k.indexOf("__bk")!==0)keep.push(k)}keep.forEach(function(x){ri.call(LS,x)});for(k in d)si.call(LS,k,d[k])}
/* автовідновлення: лише якщо на старті сховище WebView порожнє */
var startEmpty=cnt(dump())===0;
if(isNative()&&P()){getNative().then(function(b){
  var guard=false;try{guard=sessionStorage.getItem("__bk_r")==="1"}catch(e){}
  if(startEmpty&&b&&b.d&&cnt(b.d)>0&&!guard){apply(b.d);try{sessionStorage.setItem("__bk_r","1")}catch(e){}location.reload();return}
  ready=true;setTimeout(save,2500)})}
else ready=true;
/* ---------- вікно резервної копії ---------- */
function fmt(t){var d=new Date(t);function z(n){return(n<10?"0":"")+n}return z(d.getDate())+"."+z(d.getMonth()+1)+"."+d.getFullYear()+" "+z(d.getHours())+":"+z(d.getMinutes())}
function b64(s){return btoa(unescape(encodeURIComponent(s)))}
function exportFile(){var d=dump(),n=cnt(d);if(!n){alert("Поки що немає збережених даних.");return Promise.resolve()}
  var now=new Date(),name=APP+"-backup-"+now.getFullYear()+("0"+(now.getMonth()+1)).slice(-2)+("0"+now.getDate()).slice(-2)+".json",
      txt=JSON.stringify({app:APP,v:1,t:Date.now(),d:d});
  var c=window.Capacitor,FS=c&&c.Plugins&&c.Plugins.Filesystem,SH=c&&c.Plugins&&c.Plugins.Share;
  if(isNative()&&FS&&SH){return FS.writeFile({path:name,data:b64(txt),directory:"CACHE"}).then(function(r){return SH.share({title:"Резервна копія",text:name,url:r.uri,dialogTitle:"Зберегти копію (Диск, Telegram, Файли…)"})}).then(function(){msg("✅ Копію передано: "+name)},function(e){var m=String(e&&e.message||e);if(/cancel/i.test(m))msg("Скасовано");else msg("Не вдалося: "+m)})}
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"application/json"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},2000);msg("✅ Збережено: "+name);return Promise.resolve()}
function importText(txt){var o;try{o=JSON.parse(txt)}catch(e){alert("Це не файл резервної копії.");return}
  if(!o||!o.d||typeof o.d!=="object"){alert("Це не файл резервної копії.");return}
  if(o.app&&o.app!==APP){alert("Цей файл — копія іншого застосунку ("+o.app+").");return}
  if(!confirm("Замінити поточні дані копією від "+fmt(o.t||Date.now())+" ("+cnt(o.d)+" записів)?"))return;
  apply(o.d);ready=true;save();location.reload()}
var box=null;function msg(t){var m=box&&box.querySelector("#bk-msg");if(m)m.textContent=t}
window.bkUI=function(){if(box)box.remove();box=document.createElement("div");
  box.style.cssText="position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif";
  var b="display:block;width:100%;margin:8px 0;padding:13px;border:0;border-radius:12px;font-size:16px;font-weight:700;";
  box.innerHTML='<div style="background:#fff;color:#1b1b24;max-width:420px;width:100%;border-radius:18px;padding:18px 18px 12px;box-shadow:0 10px 40px rgba(0,0,0,.4)">'+
   '<div style="font-size:19px;font-weight:800;margin-bottom:6px">💾 Резервна копія даних</div><div style="font-size:12px;color:#888;margin:-4px 0 6px">Версія застосунку: '+window.APP_VER+'</div>'+
   '<div style="font-size:14px;color:#555;line-height:1.4">Усі ваші записи в цьому застосунку. Збережіть копію на Google Диск або в Telegram — її можна відновити після збою чи на новому телефоні.</div>'+
   '<div id="bk-auto" style="font-size:13px;color:#2a7a3a;margin:10px 0 4px">'+(isNative()?"Автокопія: перевіряю…":"Автокопія працює лише в Android-версії.")+'</div>'+
   '<button id="bk-exp" style="'+b+'background:#2f5bd3;color:#fff">⬇ Зберегти копію у файл</button>'+
   '<button id="bk-imp" style="'+b+'background:#eef1f8;color:#1b1b24">📂 Відновити з файлу</button>'+
   '<button id="bk-nat" style="'+b+'background:#eef7ef;color:#1b1b24;display:none">↺ Відновити з автокопії</button>'+
   '<input type="file" id="bk-file" style="display:none">'+
   '<div id="bk-msg" style="font-size:13px;color:#444;min-height:18px;margin-top:4px"></div>'+
   '<button id="bk-x" style="'+b+'background:none;color:#666;font-weight:600">Закрити</button></div>';
  document.body.appendChild(box);
  box.onclick=function(e){if(e.target===box){box.remove();box=null}};
  box.querySelector("#bk-x").onclick=function(){box.remove();box=null};
  box.querySelector("#bk-exp").onclick=exportFile;
  var f=box.querySelector("#bk-file");box.querySelector("#bk-imp").onclick=function(){f.value="";f.click()};
  f.onchange=function(){var x=f.files&&f.files[0];if(!x)return;var r=new FileReader();r.onload=function(){importText(String(r.result))};r.readAsText(x)};
  if(isNative())getNative().then(function(bk){var el=box&&box.querySelector("#bk-auto");if(!el)return;
    if(bk&&bk.d){el.textContent="✅ Автокопія: "+fmt(bk.t)+" · "+cnt(bk.d)+" записів";var nb=box.querySelector("#bk-nat");nb.style.display="block";
      nb.onclick=function(){if(confirm("Відновити дані з автокопії від "+fmt(bk.t)+"?")){apply(bk.d);location.reload()}}}
    else el.textContent="Автокопія ще не створена — вона з'явиться після першої зміни даних."})};
})();
