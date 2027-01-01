/* ===== Модуль оновлення. Вставляється інструментом tools/inject_upd.py.
   Нічого не правити тут вручну: правити tools/upd.js і запускати інжектор. ===== */
(function(){
  var SITE = "https://bogven2101.github.io/ekg-praktykum/";
  var REL  = "https://github.com/bogven2101/ekg-praktykum/releases/latest/download/";
  var APK  = window.UPD_APK || "";
  var WEB  = window.UPD_WEB || "";
  var NAME = window.UPD_NAME || "Додаток";

  var NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform &&
                  window.Capacitor.isNativePlatform());

  /* Android WebView rejects navigator.clipboard.writeText ("Write permission denied"),
     while the older selection-based copy works there. */
  function legacyCopy(text){
    var t = document.createElement("textarea"), f = document.activeElement, ok = false;
    t.value = text; t.setAttribute("readonly", "");
    t.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px;" +
      "-webkit-user-select:text;user-select:text";
    document.body.appendChild(t);
    t.focus({ preventScroll:true }); t.select(); t.setSelectionRange(0, text.length);
    try{ ok = document.execCommand("copy"); }catch(e){}
    t.remove();
    if (f && f.focus) f.focus({ preventScroll:true });
    return ok;
  }
  function copyText(text){
    if (legacyCopy(text)) return Promise.resolve();
    return modernCopy ? modernCopy(text) : Promise.reject(new Error("no clipboard"));
  }
  var modernCopy = navigator.clipboard && navigator.clipboard.writeText &&
                   navigator.clipboard.writeText.bind(navigator.clipboard);
  /* In the installed app route every "copy" button through the working way. */
  if (NATIVE) try{
    if (navigator.clipboard) navigator.clipboard.writeText = copyText;
    else Object.defineProperty(navigator, "clipboard", { value:{ writeText:copyText } });
  }catch(e){}

  function ver(){
    var v = window.APP_VER;
    return (!v || v.indexOf("__") === 0) ? null : v;
  }
  function num(v){
    var m = /(\d+)\.(\d+)\.(\d+)/.exec(v || "");
    return m ? (+m[1]) * 1e6 + (+m[2]) * 1e3 + (+m[3]) : 0;
  }

  function qr(text, colour){
    try{
      var q = qrcode(0, "M"); q.addData(text); q.make();
      var n = q.getModuleCount(), m = 2, d = "";
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++)
        if (q.isDark(r, c)) d += "M" + (c + m) + " " + (r + m) + "h1v1h-1z";
      return '<svg viewBox="0 0 ' + (n + m * 2) + ' ' + (n + m * 2) + '" ' +
        'xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto">' +
        '<rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="' + colour + '"/></svg>';
    }catch(e){ return '<div class="updq-fail">QR недоступний</div>'; }
  }

  /* Caches are network-first, so a plain reload usually suffices; this clears
     them anyway, for the case where the device is serving a stale copy. */
  function hardReload(btn){
    btn.disabled = true; btn.textContent = "Оновлюю…";
    var done = function(){ location.reload(); };
    try{
      var jobs = [];
      if (window.caches && caches.keys)
        jobs.push(caches.keys().then(function(k){
          return Promise.all(k.map(function(x){ return caches.delete(x); })); }));
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations)
        jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){
          return Promise.all(rs.map(function(r){ return r.update(); })); })
          .catch(function(){}));
      Promise.all(jobs).then(done, done);
      setTimeout(done, 2500);
    }catch(e){ done(); }
  }

  function check(btn, out){
    btn.disabled = true; btn.textContent = "Перевіряю…";
    var reset = function(){ btn.disabled = false; btn.textContent = "Перевірити оновлення"; };
    fetch("https://api.github.com/repos/bogven2101/ekg-praktykum/releases/latest",
          { headers:{ Accept:"application/vnd.github+json" } })
      .then(function(r){ if(!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function(j){
        var latest = (j.tag_name || "").replace(/^v/, ""), mine = ver();
        if (!latest) throw new Error("немає даних");
        if (!mine)
          out.innerHTML = '<b>Остання версія: ' + latest + '.</b> ' +
            'Яка стоїть у вас, визначити не вдалося — оновіть і звірте номер нижче.';
        else if (num(latest) > num(mine))
          out.innerHTML = '<b>Є новіша версія: ' + latest + '</b> (у вас ' + mine + '). ' +
            (NATIVE ? 'Натисніть «Завантажити новий APK» — встановлення поверх ' +
             'наявного зберігає ваші дані.' : 'Натисніть «Оновити зараз».');
        else
          out.innerHTML = 'У вас найновіша версія (' + mine + ').';
        reset();
      })
      .catch(function(e){
        out.innerHTML = 'Не вдалося перевірити: ' + e.message +
          '. Потрібен інтернет. Оновити можна й так — кодами нижче.';
        reset();
      });
  }

  function card(){
    var v = ver();
    var d = document.createElement("div");
    d.className = "card updc";
    d.innerHTML =
      '<h3>Оновлення</h3>' +
      '<div class="updv">' + NAME + (v ? ' · версія ' + v : ' · веб-версія') + '</div>' +
      '<div class="updrow">' +
        '<button class="btn" id="upd-chk">Перевірити оновлення</button>' +
        (NATIVE
          ? '<button class="btn sec ghost" id="upd-apk">Завантажити новий APK</button>'
          : '<button class="btn sec ghost" id="upd-now">Оновити зараз</button>') +
      '</div>' +
      '<div class="updout" id="upd-out">' + (NATIVE
        ? 'Це застосунок, установлений з файлу APK: його вміст лежить усередині, ' +
          'тож оновити його з мережі неможливо — потрібен новий файл. ' +
          'Встановлення поверх наявного зберігає ваші дані.'
        : 'Браузерна версія оновлюється кнопкою «Оновити зараз».') + '</div>' +
      '<div class="updqs">' +
        (APK ? '<div class="updq"><div class="updq-im">' + qr(REL + APK, "#1b5e20") +
               '</div><div class="updq-l">Android · APK</div></div>' : '') +
        '<div class="updq"><div class="updq-im">' + qr(SITE + WEB, "#0d47a1") +
        '</div><div class="updq-l">iPhone · веб</div></div>' +
      '</div>' +
      '<div class="updrow">' +
        (APK ? '<button class="btn sec ghost" id="upd-cp">Копіювати для Android</button>' : '') +
        '<button class="btn sec ghost" id="upd-cpw">Копіювати для iPhone</button>' +
        (shareApi() ? '<button class="btn sec ghost" id="upd-sh">Поділитися</button>' : '') +
      '</div>' +
      '<div class="updlink" id="upd-link" hidden></div>' +
      '<div class="updnote">Встановлення APK поверх наявного зберігає ваші дані: ' +
      'підпис той самий, тож це оновлення, а не окремий застосунок. ' +
      'Viber не пропускає файли .apk — надсилайте посилання або код.</div>';
    return d;
  }

  function shareApi(){
    var p = NATIVE && window.Capacitor.Plugins && window.Capacitor.Plugins.Share;
    if (p) return function(o){ return p.share(o); };
    return navigator.share ? function(o){ return navigator.share(o); } : null;
  }

  function copyButton(b, url){
    if (!b) return;
    var label = b.textContent, timer = 0;
    b.onclick = function(){
      var link = document.getElementById("upd-link");
      copyText(url).then(function(){
        b.textContent = "Скопійовано ✓"; link.hidden = true;
      }, function(){
        b.textContent = "Виділіть посилання нижче"; link.hidden = false; link.textContent = url;
      }).then(function(){
        clearTimeout(timer); timer = setTimeout(function(){ b.textContent = label; }, 2500);
      });
    };
  }

  function css(){
    if (document.getElementById("upd-css")) return;
    var s = document.createElement("style");
    s.id = "upd-css";
    s.textContent =
      ".updc .updv{opacity:.7;font-size:13px;margin-bottom:10px}" +
      ".updc .updrow{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}" +
      ".updc .updout{font-size:13px;line-height:1.45;opacity:.85;margin:8px 0}" +
      ".updc .updqs{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}" +
      ".updc .updq{text-align:center}" +
      ".updc .updq-im{border:1px solid rgba(128,128,128,.35);border-radius:10px;overflow:hidden}" +
      ".updc .updq-l{font-size:12px;font-weight:700;opacity:.8;margin-top:6px}" +
      ".updc .updq-fail{padding:18px 6px;font-size:12px;opacity:.6}" +
      ".updc .updlink{font-size:13px;word-break:break-all;padding:10px;margin:8px 0;" +
        "border:1px dashed rgba(128,128,128,.6);border-radius:10px;-webkit-user-select:all;user-select:all}" +
      ".updc .updnote{font-size:12px;line-height:1.45;opacity:.65;margin-top:10px}";
    document.head.appendChild(s);
  }

  function host(){
    var vs = document.querySelectorAll(".view");
    return vs.length ? vs[0] : document.body;
  }

  function mount(){
    if (document.querySelector(".updc")) return;
    css();
    var c = card();
    var h = host();
    h.appendChild(c);
    /* Apps redraw their first screen with innerHTML, which drops the card.
       Put the same node back, so its buttons and messages stay alive. */
    if (window.MutationObserver)
      new MutationObserver(function(){
        if (!h.contains(c)) h.appendChild(c);
      }).observe(h, { childList:true });
    var chk = document.getElementById("upd-chk"),
        now = document.getElementById("upd-now"),
        cp  = document.getElementById("upd-cp"),
        out = document.getElementById("upd-out");
    if (chk) chk.onclick = function(){ check(chk, out); };
    if (now) now.onclick = function(){ hardReload(now); };
    var apkb = document.getElementById("upd-apk");
    if (apkb) apkb.onclick = function(){ window.open(REL + APK, "_system"); };
    copyButton(cp, REL + APK);
    copyButton(document.getElementById("upd-cpw"), SITE + WEB);
    var sh = document.getElementById("upd-sh");
    if (sh) sh.onclick = function(){
      shareApi()({ title:NAME, text:NAME + "\n" + (APK ? "Android: " + REL + APK + "\n" : "") +
        "iPhone: " + SITE + WEB }).catch(function(){});        /* closing the sheet is not an error */
    };
  }

  /* An app on the home screen can sit on a stale build for weeks: iOS restores
     it from a snapshot and the service worker is only re-checked now and then.
     So the running copy asks the server which build is current and says so. */
  function banner(latest){
    if (document.getElementById("upd-ban")) return;
    var b = document.createElement("div");
    b.id = "upd-ban";
    b.innerHTML = '<span>Доступна версія ' + latest + '</span>' +
      '<button id="upd-ban-go">' + (NATIVE ? "Завантажити" : "Оновити") + '</button>' +
      '<button id="upd-ban-x" aria-label="Закрити">✕</button>';
    b.style.cssText = "position:fixed;left:8px;right:8px;z-index:9999;display:flex;gap:8px;" +
      "align-items:center;background:#1b5e20;color:#fff;border-radius:12px;padding:10px 12px;" +
      "font-size:14px;box-shadow:0 6px 24px rgba(0,0,0,.3);" +
      "top:calc(8px + env(safe-area-inset-top))";
    b.querySelector("span").style.cssText = "flex:1;line-height:1.3";
    b.querySelector("#upd-ban-go").style.cssText =
      "background:#fff;color:#1b5e20;border:0;border-radius:8px;padding:7px 12px;font-weight:700";
    b.querySelector("#upd-ban-x").style.cssText =
      "background:transparent;color:#fff;border:0;font-size:17px;padding:4px 6px";
    document.body.appendChild(b);
    b.querySelector("#upd-ban-go").onclick = NATIVE
      ? function(){ window.open(REL + APK, "_system"); }
      : function(){ hardReload(this); };
    b.querySelector("#upd-ban-x").onclick = function(){ b.remove(); };
  }

  function autoCheck(){
    var mine = ver();
    if (!mine) return;                       /* local copy: nothing to compare */
    fetch((NATIVE ? SITE + WEB : "") + "ver.txt", { cache:"no-store" })
      .then(function(r){ return r.ok ? r.text() : null; })
      .then(function(t){
        if (!t) return;
        var latest = t.trim();
        if (/^\d+\.\d+\.\d+$/.test(latest) && num(latest) > num(mine)) banner(latest);
      })
      .catch(function(){});                  /* offline is normal, stay quiet */
    /* also nudge the worker itself, which browsers re-check only now and then */
    try{
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration)
        navigator.serviceWorker.getRegistration()
          .then(function(r){ if (r && r.update) return r.update(); })
          .catch(function(){});
    }catch(e){}
  }

  function start(){ mount(); autoCheck(); }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
  document.addEventListener("visibilitychange", function(){
    if (!document.hidden) autoCheck();
  });
})();
