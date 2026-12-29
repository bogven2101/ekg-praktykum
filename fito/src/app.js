const $ = id => document.getElementById(id);
const esc = s => (s||'').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const VIEWS = ['rep','list','api','zoo','cal','diet','test','inter','about'];
let cur = 'rep', sel = new Set(), size = 4;

function show(v){
  cur = v;
  document.querySelectorAll('.view').forEach(x => x.classList.toggle('on', x.id === 'v'+'-'+v));
  document.querySelectorAll('nav.tabs a').forEach(a => a.classList.toggle('on', a.dataset.v === v));
  window.scrollTo(0,0);
  if (v === 'list') renderList();
  if (v === 'api') renderApi();
  if (v === 'zoo') renderZoo();
  if (v === 'cal') renderCal();
  if (v === 'diet') renderDiet();
  if (v === 'test') renderTest();
  if (v === 'inter') renderInter();
  if (v === 'about') renderAbout();
}
function route(){ const h = (location.hash||'#rep').slice(1); show(VIEWS.includes(h) ? h : 'rep'); }
addEventListener('hashchange', route);

/* ---------- бейджі ---------- */
const LV = { stop:'Не застосовувати', restrict:'Жорсткі обмеження', caution:'Застереження' };
function badge(p){
  let h = '';
  if (p.s) h += `<span class="badge b-${p.s.level}">${LV[p.s.level]}</span>`;
  if (p.red) h += `<span class="badge b-red">Червона книга</span>`;
  if (p.h && !p.s) h += `<span class="badge b-hom">Гомеопатія</span>`;
  return h;
}

/* ---------- Підбір збору ---------- */
function initRep(){
  $('ind').innerHTML = Object.keys(REP).sort((a,b)=>REP[a].label.localeCompare(REP[b].label,'uk'))
    .map(k => `<option value="${k}">${esc(REP[k].label)}</option>`).join('');
  $('flags').innerHTML = Object.keys(FT.FLAGS)
    .map(k => `<button class="chip" data-f="${k}">${esc(FT.FLAGS[k].label)}</button>`).join('');
  $('size').innerHTML = [3,4,5,6]
    .map(n => `<button class="chip ${n===size?'on':''}" data-s="${n}">${n}</button>`).join('');
  $('flags').onclick = e => { const b = e.target.closest('.chip'); if(!b) return;
    const k = b.dataset.f; sel.has(k) ? sel.delete(k) : sel.add(k); b.classList.toggle('on'); };
  $('size').onclick = e => { const b = e.target.closest('.chip'); if(!b) return;
    size = +b.dataset.s; $('size').querySelectorAll('.chip').forEach(c=>c.classList.toggle('on', c===b)); };
  $('go').onclick = draw;
  draw();
}

function draw(){
  const key = $('ind').value;
  const r = FT.build(key, [...sel], size);
  const rc = FT.recipe(r);
  if (!rc){ $('out').innerHTML = `<div class="card"><div class="alert a-stop">
    Для цього показання за вибраних обмежень рослин не лишилося. Зніміть частину обмежень
    або оберіть інше показання.</div></div>`; return; }
  let h = `<div class="card"><h3>Збір при: ${esc(REP[key].label)}</h3>
    <table>${rc.parts.map(x => `<tr><td>${esc(x.p.name)}${badge(x.p)}
      <div class="lat">${esc(x.p.lat)}</div></td><td class="g">${x.g} г</td></tr>`).join('')}</table>
    <p class="dim" style="margin:12px 0 0">${esc(rc.method)}</p>
    <p style="margin:8px 0 0"><b>${esc(rc.dose)}</b></p>
    <p class="dim" style="margin:4px 0 0">${esc(rc.course)}</p></div>`;

  if (r.warn.length) h += `<div class="card"><h3>Застереження</h3>${
    r.warn.map(w => `<div class="alert a-warn">${esc(w)}</div>`).join('')}</div>`;

  const skForm = r.skipped.filter(s => s.form);
  const skCond = r.skipped.filter(s => !s.form);

  if (skForm.length) h += `<div class="card"><h3>Окремо від збору
    <span class="pill">(${skForm.length})</span></h3>
    <div class="dim" style="margin-bottom:8px">Показані при цьому стані, але в сухий
    збір не входять — призначають окремо.</div>${
    skForm.map(s => `<div class="item" data-p="${s.p.n}">
      ${esc(s.p.name)} <span class="dim">— ${esc(s.why)}</span></div>`).join('')}</div>`;

  if (skCond.length) h += `<div class="card"><h3>Виключено за станом пацієнта
    <span class="pill">(${skCond.length})</span></h3>${
    skCond.slice(0,10).map(s => `<div class="item" style="cursor:default">
      ${esc(s.p.name)} <span class="dim">— ${esc(s.why)}</span></div>`).join('')}</div>`;

  const dts = dietFor(key);
  if (dts.length) h += `<div class="card"><h3>Лікувальне харчування
    <span class="pill">(${dts.length})</span></h3>
    <div class="dim" style="margin-bottom:8px">Йде на бланк разом зі збором.</div>
    ${dts.map(d => dietCard(d, dts.length === 1)).join('')}</div>`;

  h += `<div class="row" style="margin-bottom:10px">
    <button class="btn sec" id="prn">Друк бланка</button>
    <button class="btn sec" id="cpy">Копіювати текст</button></div>`;
  $('out').innerHTML = h;
  $('prn').onclick = () => printSheet(key, rc, r);
  $('cpy').onclick = () => {
    const t = `Збір при: ${REP[key].label}\n` +
      rc.parts.map(x => `${x.p.name} (${x.p.lat}) — ${x.g} г`).join('\n') +
      `\n\n${rc.method}\n${rc.dose}\n${rc.course}` +
      (r.warn.length ? '\n\nЗастереження:\n' + r.warn.map(w=>'• '+w).join('\n') : '');
    navigator.clipboard && navigator.clipboard.writeText(t);
    $('cpy').textContent = 'Скопійовано';
    setTimeout(()=>$('cpy').textContent='Копіювати текст', 1500);
  };
}

/* ---------- Довідник рослин ---------- */
let flt = '';
let prt = '';
function renderList(){
  const q = ($('q').value||'').trim().toLowerCase();
  let list = PLANTS.filter(p => !q ||
    p.name.toLowerCase().includes(q) || (p.syn||'').toLowerCase().includes(q) ||
    (p.lat||'').toLowerCase().includes(q));
  if (flt === 'hom')   list = list.filter(p => p.h);
  if (flt === 'toxic') list = list.filter(p => p.s && p.s.level !== 'caution');
  if (flt === 'red')   list = list.filter(p => p.red || p.redq);
  if (prt) { const set = new Set(PIDX[prt] || []); list = list.filter(p => set.has(p.n)); }
  $('plants').innerHTML = list.length ? list.map(p => `<div class="item" data-n="${p.n}">
    <b>${esc(p.name)}</b>${badge(p)}<div class="lat">${esc(p.lat)}</div></div>`).join('')
    : '<div class="dim">Нічого не знайдено.</div>';
}
function openPlant(n){
  const p = FT.byN[n]; if (!p) return;
  $('stitle').textContent = p.name;
  let h = `<div class="card"><div class="lat" style="font-size:15px">${esc(p.lat)}</div>
    ${p.syn ? `<div class="dim">${esc(p.syn)}</div>` : ''}
    ${p.fam ? `<div class="dim">Родина: ${esc(p.fam)}</div>` : ''}</div>`;
  if (p.red){
    h += `<div class="card"><h3>Червона книга України</h3>
      <div class="alert a-red">Природоохоронний статус: ${esc(p.red.st)}.
      ${p.red.note ? ' ' + esc(p.red.note) : ''}
      <br><br>Збирання в природі заборонене. Торгівля та вивезення без дозволу заборонені,
      спеціальне використання задля отримання доходу — також. Рослина лишається в довіднику:
      обмеження стосується заготівлі, а не знання про неї.</div></div>`;
  }
  if (p.redq){
    h += `<div class="card"><div class="dim">Статус у Червоній книзі потребує звірки з чинним
      переліком: джерела розходяться.</div></div>`;
  }
  if (p.s){
    const cls = p.s.level === 'stop' ? 'a-stop' : 'a-warn';
    h += `<div class="card"><h3>Матеріальна доза — ${LV[p.s.level].toLowerCase()}</h3>
      <div class="alert ${cls}"><b>Чому:</b> ${esc(p.s.why)}<br><br>
      <b>Що робити:</b> ${esc(p.s.action)}
      ${p.s.book ? `<br><br><span class="dim">У книжці: ${esc(p.s.book)}</span>` : ''}</div>
      ${/Піролізидин/i.test(p.s.why) ? `<div class="dim">${esc(PA_NOTE)}</div>` : ''}</div>`;
  }
  if (p.h){
    h += `<div class="card"><h3>Гомеопатичне застосування</h3>
      <div class="alert a-hom"><b>${esc(p.h.rem)}</b>
      ${p.h.ind ? `<br>${esc(p.h.ind)}` : ''}
      ${p.h.pot ? `<br><br><span class="dim">Типові потенції: ${esc(p.h.pot)}</span>` : ''}</div>
      ${p.s && p.s.level === 'stop' ? `<div class="dim">Обмеження вище стосується матеріальної
       дози. У потенції рослина застосовується як звичайний гомеопатичний засіб — це різні
       режими, і плутати їх не можна.</div>` : ''}</div>`;
  }
  const sec = [['Як виглядає', p.look], ['Де росте', p.where],
               ['Що й коли збирають', p.collect], ['Коли застосовують', p.use]];
  h += sec.filter(s => s[1]).map(s =>
    `<div class="card"><h3>${s[0]}</h3><div>${esc(s[1])}</div></div>`).join('');
  $('sbody').innerHTML = h;
  $('sheet').classList.add('on');
}
$('sx').onclick = () => $('sheet').classList.remove('on');

/* ---------- Календар ---------- */
const CAL = [
 ['Березень – квітень','Кора: дуб, крушина, верба, калина. Бруньки: береза, тополя, сосна. Коріння до початку соковиділення.'],
 ['Травень','Листя: мати-й-мачуха, подорожник, кропива. Квіт: конвалія, глід, первоцвіт, фіалка.'],
 ['Червень','Квіт: липа, бузина, ромашка, волошка. Трава під час цвітіння: звіробій, деревій, материнка.'],
 ['Липень','Трава в повному цвіту: звіробій, материнка, чебрець, пижмо, полин. Квіт: цмин, нагідки.'],
 ['Серпень','Плоди: малина, чорниця, смородина. Трава: спориш, хвощ. Початок заготівлі коренів.'],
 ['Вересень – жовтень','Коріння й кореневища: валеріана, лопух, оман, алтея, кульбаба. Плоди: шипшина, глід, горобина, яловець.'],
 ['Листопад','Завершення заготівлі підземних органів. Сушіння й закладання на зберігання.']
];
function renderCal(){
  $('cal').innerHTML = CAL.map(c => `<div class="card"><h3>${esc(c[0])}</h3>
    <div class="dim">${esc(c[1])}</div></div>`).join('') +
   `<div class="card"><div class="alert a-warn">Рослини Червоної книги України збирати заборонено.
     Торгівля ними та вивезення без дозволу заборонені, спеціальне використання задля
     отримання доходу — також.</div></div>`;
}

/* ---------- Про ---------- */
const SITE = 'https://bogven2101.github.io/ekg-praktykum/';
function qrSVG(text, col){
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(), m = 2; let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++)
    if (q.isDark(r, c)) d += `M${c+m} ${r+m}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n+m*2} ${n+m*2}" xmlns="http://www.w3.org/2000/svg">`+
    `<rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="${col}"/></svg>`;
}


/* ---------- Лікувальне харчування ---------- */
function dietFor(key){ return DIET.filter(d => d.k.indexOf(key) >= 0); }

function dietCard(d, open){
  return `<details class="acc"${open?' open':''}>
    <summary><span>🍽</span><div><b>${d.n ? 'Дієта № ' + esc(d.n) : 'Дієта без номера'}</b>
      <span class="dim">${esc(d.t)}</span></div></summary>
    <div class="in">
      ${d.how?`<div class="small" style="margin-bottom:8px"><b>Режим.</b> ${esc(d.how)}</div>`:''}
      ${d.yes?`<div class="small" style="margin-bottom:8px"><b>Рекомендовано.</b> ${esc(d.yes)}</div>`:''}
      ${d.no?`<div class="small" style="color:var(--red)"><b>Обмежити або вилучити.</b> ${esc(d.no)}</div>`:''}
    </div></details>`;
}


/* ---------- Симуляційні кейси ---------- */
let QZ = null, QZN = 10, QZT = '';

function qzBest(){
  try { return +(localStorage.getItem('fito-best-' + QZN + QZT) || 0); } catch(e){ return 0; }
}
function qzSaveBest(v){
  try { if (v > qzBest()) localStorage.setItem('fito-best-' + QZN + QZT, String(v)); } catch(e){}
}
function qzShuffle(a){
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}


/* ---------- Сумісність і отруєння ---------- */
let IQ = '', IMODE = 'drug';
const EVL = { 'док':['Документовано','ev-doc'], 'оч':['Очікувано','ev-exp'], 'теор':['Теоретично','ev-the'] };

function interRow(x){
  const p = PLANTS.find(q => q.n === x[0]);
  const [lbl, cls] = EVL[x[4]] || ['', ''];
  return `<div class="ir">
    <div class="ir-h"><b class="pt" data-p="${x[0]}">${esc(p ? p.name : '')}</b>
      <span class="ev ${cls}">${lbl}</span></div>
    <div class="small"><b>Механізм.</b> ${esc(x[2])}</div>
    <div class="small" style="margin-top:4px"><b>Що відбувається.</b> ${esc(x[3])}</div>
    <div class="small" style="margin-top:4px;color:var(--ac)"><b>Дії.</b> ${esc(x[5])}</div>
  </div>`;
}

function renderInter(){
  const q = IQ.toLowerCase().trim();
  let body = '';
  if (IMODE === 'drug') {
    body = DRUGS.map(([k, t, ex]) => {
      let rows = INTER.filter(x => x[1] === k);
      if (q) rows = rows.filter(x => {
        const p = PLANTS.find(n => n.n === x[0]);
        return (t + ' ' + ex + ' ' + (p ? p.name : '') + ' ' + x[2] + ' ' + x[3]).toLowerCase().includes(q);
      });
      if (!rows.length) return '';
      const doc = rows.filter(r => r[4] === 'док').length;
      return `<details class="acc"><summary><span>💊</span><div>
        <b>${esc(t)}</b> <span class="pill">${rows.length}</span>
        ${doc ? `<span class="pill p-red">${doc} документовано</span>` : ''}
        ${ex ? `<div class="dim" style="font-size:12px">${esc(ex)}</div>` : ''}
        </div></summary><div class="in">${rows.map(interRow).join('')}</div></details>`;
    }).join('');
  } else if (IMODE === 'cond') {
    body = CGROUPS.map(([k, t, sub, intro]) => {
      let rows = COND.filter(c => c[1] === k);
      if (q) rows = rows.filter(c => {
        const p = PLANTS.find(n => n.n === c[0]);
        return (t + ' ' + (p ? p.name : '') + ' ' + c[2] + ' ' + c[3] + ' ' + c[4]).toLowerCase().includes(q);
      });
      if (!rows.length) return '';
      return `<details class="acc" open><summary><span>❤️</span><div>
        <b>${esc(t)}</b> <span class="pill">${rows.length}</span>
        <div class="dim" style="font-size:12px">${esc(sub)}</div></div></summary>
        <div class="in"><div class="small" style="margin-bottom:10px">${esc(intro)}</div>
        ${rows.map(c => {
          const p = PLANTS.find(n => n.n === c[0]);
          return `<div class="ir">
            <div class="ir-h"><b class="pt" data-p="${c[0]}">${esc(p ? p.name : '')}</b>
              <span class="ev ev-the">${esc(c[2])}</span></div>
            <div class="small">${esc(c[3])}</div>
            <div class="small dim" style="margin-top:4px">${esc(c[4])}</div></div>`;
        }).join('')}</div></details>`;
    }).join('');
  } else {
    let rows = TOX;
    if (q) rows = rows.filter(x => (x[1] + x[2] + x[3] + x[6]).toLowerCase().includes(q));
    body = rows.map(x => `<details class="acc"><summary><span>☠️</span><div>
      <b>${esc(x[1])}</b>
      <div class="dim" style="font-size:12px">Летальність: ${esc(x[5])} · початок: ${esc(x[4])}</div>
      </div></summary><div class="in">
      <div class="small"><b>Механізм.</b> ${esc(x[2])}</div>
      <div class="small" style="margin-top:6px"><b>Клінічна картина.</b> ${esc(x[3])}</div>
      <div class="small" style="margin-top:6px;color:var(--ac)"><b>Тактика.</b> ${esc(x[6])}</div>
      <div class="row" style="margin-top:8px">
        <button class="btn sec pt" data-p="${x[0]}">Відкрити статтю</button></div>
      </div></details>`).join('');
  }

  /* only the note, the button state and the list change here.
     The input itself is static markup: recreating the focused field inside its
     own input event crashes the view in iOS Safari. */
  $('inote').textContent = IMODE === 'cond' ? CNOTE
    : IMODE === 'drug'
      ? 'Рослини згруповано за класом препарату, з яким вони несумісні. Позначка показує, '
      + 'наскільки взаємодія підтверджена: документовано — описані випадки або дослідження '
      + 'в пацієнтів; очікувано — передбачувано з фармакології; теоретично — лише in vitro '
      + 'або поодинокі повідомлення. Перелік не вичерпний: якщо рослини тут немає, '
      + 'взаємодія не виключена, а невідома.'
      : 'Клінічна картина при випадковому чи навмисному прийомі. Час початку важливий: '
      + 'при деяких отруєннях пацієнт у перші години виглядає добре.';

  document.querySelectorAll('#imode [data-m]').forEach(b =>
    b.className = 'btn' + (b.dataset.m === IMODE ? '' : ' sec'));

  $('iq').placeholder = IMODE === 'drug' ? '🔍 Препарат, рослина або механізм'
    : IMODE === 'tox' ? '🔍 Рослина або симптом' : '🔍 Рослина або діюча речовина';

  $('ilist').innerHTML = body ||
    `<p class="small mute">За запитом «${esc(IQ)}» нічого не знайдено в цьому розділі.
     Спробуйте інший запит або перемкніть розділ вище.</p>`;
  $('ilist').querySelectorAll('[data-p]').forEach(el =>
    el.onclick = () => openPlant(+el.getAttribute('data-p')));
}


function renderTest(){
  const pool = QZT ? CASES.filter(c => c[1] === QZT) : CASES;
  const best = qzBest();
  $('test').innerHTML = `
  <div class="note small">Кейси перевіряють те, де помилка коштує дорого: протипоказання,
    дози, взаємодії та різницю між матеріальною дозою й потенцією. Правильну відповідь
    щоразу переставляють, тож запам'ятати позицію не вийде.</div>
  <div class="card"><h3>Тема</h3>
    <select id="qz-t">
      <option value="">Усі теми (${CASES.length})</option>
      ${THEMES.map(([k,v]) => {
        const n = CASES.filter(c => c[1] === k).length;
        return n ? `<option value="${k}"${k===QZT?' selected':''}>${esc(v)} (${n})</option>` : '';
      }).join('')}
    </select>
    <h3 style="margin-top:14px">Скільки кейсів</h3>
    <div class="row">${[5,10,25].filter(n => n <= pool.length || n === 5).map(n =>
      `<button class="btn ${n===QZN?'':'sec'}" data-n="${n}">${n}</button>`).join('')}</div>
    ${best ? `<div class="dim" style="margin-top:10px">Найкращий результат: ${best}%</div>` : ''}
    <div class="row" style="margin-top:12px"><button class="btn" id="qz-go">Почати</button></div>
  </div>`;
  $('qz-t').onchange = e => { QZT = e.target.value; setTimeout(renderTest, 0); };
  document.querySelectorAll('[data-n]').forEach(b =>
    b.onclick = () => { QZN = +b.dataset.n; renderTest(); });
  $('qz-go').onclick = qzStart;
}

function qzStart(){
  const pool = QZT ? CASES.filter(c => c[1] === QZT) : CASES;
  QZ = { q: qzShuffle(pool).slice(0, Math.min(QZN, pool.length)), i: 0, ok: 0, wrong: [] };
  qzStep();
}

function qzStep(){
  if (QZ.i >= QZ.q.length) return qzDone();
  const c = QZ.q[QZ.i];
  const theme = (THEMES.find(t => t[0] === c[1]) || ['', ''])[1];
  const opts = qzShuffle(c[3].map((text, k) => ({ text, right: k === 0 })));
  $('test').innerHTML = `
  <div class="card">
    <div class="dim" style="font-size:12px">Кейс ${QZ.i+1} з ${QZ.q.length} · ${esc(theme)}</div>
    <div style="margin:10px 0 14px;font-weight:600;line-height:1.45">${esc(c[2])}</div>
    <div id="qz-o">${opts.map((o,k) =>
      `<button class="btn sec" data-k="${k}" style="display:block;width:100%;text-align:left;
        margin-bottom:8px;white-space:normal;line-height:1.4">${esc(o.text)}</button>`).join('')}</div>
    <div id="qz-ex"></div>
  </div>`;
  document.querySelectorAll('#qz-o [data-k]').forEach(b => b.onclick = () => {
    const o = opts[+b.dataset.k];
    if (o.right) QZ.ok++; else QZ.wrong.push(c);
    document.querySelectorAll('#qz-o [data-k]').forEach((x,k) => {
      x.disabled = true;
      if (opts[k].right) x.style.cssText += ';border-color:var(--ac);color:var(--ac)';
      else if (x === b) x.style.cssText += ';border-color:var(--red);color:var(--red)';
      else x.style.opacity = '.55';
    });
    $('qz-ex').innerHTML = `
      <div class="alert ${o.right?'a-ok':'a-warn'}" style="margin-top:4px">
        ${o.right ? 'Правильно.' : 'Хибно.'}</div>
      <div class="small" style="margin-top:8px">${esc(c[4])}</div>
      ${c[0] ? `<div class="row" style="margin-top:10px">
        <button class="btn sec" id="qz-card">Відкрити статтю</button></div>` : ''}
      <div class="row" style="margin-top:10px">
        <button class="btn" id="qz-next">${QZ.i+1 >= QZ.q.length ? 'Підсумок' : 'Далі'}</button></div>`;
    if (c[0] && $('qz-card')) $('qz-card').onclick = () => openPlant(c[0]);
    $('qz-next').onclick = () => { QZ.i++; qzStep(); };
  });
}

function qzDone(){
  const pct = Math.round(QZ.ok / QZ.q.length * 100);
  qzSaveBest(pct);
  $('test').innerHTML = `
  <div class="card"><h3>Підсумок</h3>
    <div style="font-size:30px;font-weight:800;margin:6px 0">${pct}%</div>
    <div class="dim">${QZ.ok} з ${QZ.q.length} правильно</div>
    ${QZ.wrong.length ? `<h3 style="margin-top:16px">Повторити</h3>${
      QZ.wrong.map(c => `<div class="item" data-p="${c[0]||''}" style="cursor:${c[0]?'pointer':'default'}">
        ${esc(c[2].slice(0,90))}${c[2].length>90?'…':''}</div>`).join('')}` : ''}
    <div class="row" style="margin-top:14px">
      <button class="btn" id="qz-again">Ще раз</button>
      <button class="btn sec" id="qz-back">До вибору</button></div></div>`;
  document.querySelectorAll('#test [data-p]').forEach(el => {
    const n = +el.getAttribute('data-p');
    if (n) el.onclick = () => openPlant(n);
  });
  $('qz-again').onclick = qzStart;
  $('qz-back').onclick = renderTest;
}

function renderDiet(){
  $('diet').innerHTML = `
  <div class="note small">${esc(DNOTE)}</div>
  <div class="card"><h3>Дієти за показанням</h3>
    ${DIET.map(d => dietCard(d, false)).join('')}</div>
  <div class="card"><h3>Звідки беруться нутрієнти</h3>
    ${DSRC.map(x => `<div style="padding:8px 0;border-bottom:1px solid var(--line)">
      <b>${esc(x.t)}</b><div class="small">${esc(x.s)}</div>
      ${x.n?`<div class="dim" style="font-size:12px;margin-top:3px">${esc(x.n)}</div>`:''}
    </div>`).join('')}</div>
  <div class="card"><h3>Добова норма за Кархутом</h3>
    <div class="small">${esc(DNORM)}</div></div>
  <div class="card"><h3>Що не перенесено з книжки</h3>
    <div class="small">${esc(DOMIT)}</div></div>`;
}

function renderAbout(){
  const st = PLANTS.filter(p=>p.s&&p.s.level==='stop').length;
  const re = PLANTS.filter(p=>p.s&&p.s.level==='restrict').length;
  const ca = PLANTS.filter(p=>p.s&&p.s.level==='caution').length;
  $('about').innerHTML = `
  <div class="card"><h3>Поділитися застосунком</h3>
    <div class="dim" style="margin-bottom:10px">Наведіть камеру телефона на потрібний код.</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div style="text-align:center">
        <div style="border:1px solid var(--line);border-radius:10px;overflow:hidden">
          ${qrSVG(SITE + 'Fitodovidnyk.apk', '#1b5e20')}</div>
        <div class="dim" style="margin-top:6px;font-weight:700">Android · APK</div></div>
      <div style="text-align:center">
        <div style="border:1px solid var(--line);border-radius:10px;overflow:hidden">
          ${qrSVG(SITE + 'fito/', '#0d47a1')}</div>
        <div class="dim" style="margin-top:6px;font-weight:700">iPhone · веб</div></div>
    </div>
    <div class="row" style="margin-top:12px">
      <button class="btn sec" id="shlink">Скопіювати посилання</button></div>
    <div class="dim" style="margin-top:8px;font-size:12px">
      Viber не пропускає файли .apk — надсилайте посилання або код.</div></div>
  <div class="card"><h3>Джерело</h3><div class="dim">
    Ботанічний опис, місця зростання, строки заготівлі та традиційні показання спираються на
    працю В. В. Кархута «Ліки навколо нас» (3-тє вид., Київ, «Здоров'я», 1993).
    Усі описові тексти перероблені; книжка використана як джерело фактів, не тексту.</div></div>
  <div class="card"><h3>Шар безпеки</h3><div class="dim">
    Протипоказання, обмеження й взаємодії додані окремо, за сучасними документами, а не за
    виданням 1993 року. Позначено рослин: не застосовувати — ${st},
    жорсткі обмеження — ${re}, застереження — ${ca}.</div></div>
  <div class="card"><h3>Обмеження інструмента</h3><div class="alert a-warn">
    Довідник призначений для лікаря. Склад збору — відправна точка для рішення, а не
    призначення. Рослинні засоби взаємодіють із синтетичними ліками; перевіряйте сумісність
    із терапією, яку пацієнт уже отримує.</div></div>`;
  const sh = $('shlink');
  if (sh) sh.onclick = () => {
    navigator.clipboard.writeText(SITE + 'fito/')
      .then(() => { sh.textContent = 'Скопійовано'; setTimeout(() => sh.textContent = 'Скопіювати посилання', 1600); })
      .catch(() => { sh.textContent = SITE + 'fito/'; });
  };
}

/* ---------- Друк бланка ---------- */
function sheetHTML(key, rc, r){
  let H = ``;
    H += `<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8">
  <title>Фіторецепт</title><style>
  @page{size:A4;margin:18mm}
  body{font:12pt/1.5 Georgia,serif;color:#111}
  h1{font-size:16pt;margin:0 0 2mm}
  .sub{color:#555;font-size:10pt;margin-bottom:6mm}
  table{width:100%;border-collapse:collapse;margin-bottom:5mm}
  td{padding:2mm 0;border-bottom:1px solid #ddd}
  td.g{text-align:right;white-space:nowrap;font-weight:bold}
  .lat{font-style:italic;color:#555;font-size:10pt}
  .box{border:1px solid #bbb;border-radius:3mm;padding:4mm;margin-bottom:4mm}
  .warn{border-color:#b26a00;background:#fff8ec}
  .sign{margin-top:12mm;display:flex;justify-content:space-between;font-size:10pt;color:#555}
  </style></head><body>
  <h1>Фіторецепт</h1>
  <div class="sub">Показання: ${esc(REP[key].label)} &nbsp;·&nbsp; Дата: ${new Date().toLocaleDateString('uk-UA')}</div>
  <div class="box"><table>${rc.parts.map(x=>`<tr><td>${esc(x.p.name)}
    <div class="lat">${esc(x.p.lat)}</div></td><td class="g">${x.g} г</td></tr>`).join('')}
    <tr><td><b>Разом</b></td><td class="g">100 г</td></tr></table></div>
  <div class="box"><b>Приготування.</b> ${esc(rc.method)}<br><br>
    <b>Приймання.</b> ${esc(rc.dose)}<br><b>Курс.</b> ${esc(rc.course)}</div>
  ${r.warn.length ? `<div class="box warn"><b>Застереження</b><ul>${
    r.warn.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
  ${(() => { const dd = dietFor(key); return dd.length ? dd.map(d => `
    <div class="box"><b>Лікувальне харчування — ${d.n ? 'дієта № ' + esc(d.n) : 'дієта без номера'}</b>
      <span class="lat">${esc(d.t)}</span>
      ${d.how ? `<br><br><b>Режим.</b> ${esc(d.how)}` : ''}
      ${d.yes ? `<br><br><b>Рекомендовано.</b> ${esc(d.yes)}` : ''}
      ${d.no ? `<br><br><b>Обмежити або вилучити.</b> ${esc(d.no)}` : ''}
    </div>`).join('') : ''; })()}
  <div class="sign"><span>Пацієнт: _______________________</span>
    <span>Лікар: _______________________</span></div>
  </body></html>`;
  return H;
}

/* Android WebView has no print dialog: window.print() silently does nothing and
   window.open() returns null. Native platforms go through the Printer plugin;
   the browser path uses a hidden iframe, which popup blockers do not touch. */
function printSheet(key, rc, r){
  const html = sheetHTML(key, rc, r);
  const native = window.Capacitor && Capacitor.isNativePlatform &&
                 Capacitor.isNativePlatform() &&
                 Capacitor.Plugins && Capacitor.Plugins.Printer;
  if (native) {
    Capacitor.Plugins.Printer.printHtml({ html, name: 'Фіторецепт' })
      .catch(() => printFrame(html));
    return;
  }
  printFrame(html);
}

function printFrame(html){
  const old = document.getElementById('prnfr');
  if (old) old.remove();
  const f = document.createElement('iframe');
  f.id = 'prnfr';
  f.setAttribute('aria-hidden', 'true');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;opacity:0;border:0';
  document.body.appendChild(f);
  let fired = false;
  const go = () => {
    if (fired) return; fired = true;
    try { f.contentWindow.focus(); f.contentWindow.print(); }
    catch (e) { window.print(); }
  };
  const d = f.contentWindow.document;
  d.open(); d.write(html); d.close();
  f.onload = go;
  setTimeout(go, 500);
}

/* ---------- старт ---------- */
$('q').oninput = renderList;
$('iq').oninput = e => { IQ = e.target.value; renderInter(); };
document.querySelectorAll('#imode [data-m]').forEach(b =>
  b.onclick = () => { IMODE = b.dataset.m; IQ = ''; $('iq').value = ''; renderInter(); });
$('plants').onclick = e => { const i = e.target.closest('.item'); if (i) openPlant(+i.dataset.n); };
initRep(); route();
$('prt').innerHTML = '<button class="chip on" data-pk="">Уся сировина</button>' +
  PGROUPS.map(([k, lbl, ic]) => {
    const n = (PIDX[k] || []).length;
    return n ? `<button class="chip" data-pk="${k}">${ic} ${esc(lbl)} <span class="dim">${n}</span></button>` : '';
  }).join('');
$('prt').onclick = e => { const b = e.target.closest('.chip'); if (!b) return;
  prt = b.dataset.pk;
  $('prt').querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b));
  renderList(); };

$('prt').innerHTML = '<button class="chip on" data-pk="">Уся сировина</button>' +
  PGROUPS.map(([k, lbl, ic]) => {
    const n = (PIDX[k] || []).length;
    return n ? `<button class="chip" data-pk="${k}">${ic} ${esc(lbl)} <span class="dim">${n}</span></button>` : '';
  }).join('');
$('prt').onclick = e => { const b = e.target.closest('.chip'); if (!b) return;
  prt = b.dataset.pk;
  $('prt').querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b));
  renderList(); };

$('flt').onclick = e => { const b = e.target.closest('.chip'); if(!b) return;
  flt = b.dataset.k; $('flt').querySelectorAll('.chip').forEach(c=>c.classList.toggle('on', c===b));
  renderList(); };

/* ---------- Глобальний пошук ---------- */
function norm(s){ return (s||'').toLowerCase().replace(/[’']/g,"'"); }
function findRender(){
  const q = norm($('fq').value).trim();
  if (q.length < 2){ $('fres').innerHTML =
    '<div class="dim">Уведіть щонайменше дві літери. Шукає за українською назвою, '
    + 'народними синонімами й латиною.</div>'; return; }
  const hit = PLANTS.filter(p => norm(p.name).includes(q) || norm(p.syn).includes(q)
    || norm(p.lat).includes(q));
  $('fres').innerHTML = hit.length
    ? hit.map(p => `<div class="item" data-n="${p.n}"><b>${esc(p.name)}</b>${badge(p)}
        <div class="lat">${esc(p.lat)}</div>
        ${p.syn ? `<div class="dim">${esc(p.syn)}</div>` : ''}
        <div class="dim" style="margin-top:3px">${esc((p.use||'').slice(0,110))}…</div></div>`).join('')
    : `<div class="dim">Рослини «${esc($('fq').value)}» у довіднику немає.
       Довідник охоплює ${PLANTS.length} видів.</div>`;
}
$('fab').onclick = () => { $('find').classList.add('on'); $('fq').value=''; findRender();
  setTimeout(()=>$('fq').focus(), 60); };
$('fx').onclick = () => $('find').classList.remove('on');
$('fq').oninput = findRender;
$('fres').onclick = e => { const i = e.target.closest('.item'); if(!i) return;
  $('find').classList.remove('on'); openPlant(+i.dataset.n); };

/* ---------- Продукти бджільництва ---------- */
function renderApi(){
  $('apilist').innerHTML = API.map(p => `
    <div class="card">
      <h3>${esc(p.name)}</h3>
      <div class="lat">${esc(p.lat)}</div>
      <div class="dim" style="margin:8px 0">${esc(p.what)}</div>
      ${p.stop ? `<div class="alert a-stop"><b>${esc(p.stop)}</b><br><br>${esc(p.why)}</div>` : ''}
      <div style="margin:8px 0"><b>Застосування.</b> ${esc(p.use)}</div>
      <div class="alert a-warn"><b>Застереження.</b> ${esc(p.care)}</div>
    </div>`).join('') +
    `<div class="card"><div class="dim">Сировина цих продуктів рослинного походження —
     нектар, пилок і смоли бруньок, — але профіль безпеки в них свій, не такий, як у трав.
     Спільне для всіх: ризик алергійних реакцій від місцевого дерматиту до системної
     анафілаксії, вищий в атопіків і хворих на астму.</div></div>`;
}

/* ---------- Тваринний ряд і гриби ---------- */
let ztab = 'zoo';
function renderZoo(){
  if (ztab === 'zoo'){
    $('zoolist').innerHTML =
      `<div class="card"><div class="dim">Засоби тваринного походження в гомеопатії.
        Наведено лише потенційовані форми — це аптечні препарати. Матеріальна доза отрут
        до застосування не призначена і тут не наводиться.</div></div>` +
      ZOO.map(z => `<div class="card"><h3>${esc(z.name)}</h3>
        <div class="dim">${esc(z.ua)}</div>
        <div class="alert a-hom" style="margin-top:8px">${esc(z.ind)}</div>
        <div class="dim">Типові потенції: ${esc(z.pot)}</div>
        ${z.note ? `<div class="dim" style="margin-top:6px">${esc(z.note)}</div>` : ''}
        </div>`).join('');
  } else {
    const folk = FUNGI.filter(f => f.cls === 'folk');
    const res  = FUNGI.filter(f => f.cls === 'res');
    const card = f => `<div class="card"><h3>${esc(f.name)}</h3>
      <div class="lat">${esc(f.lat)}</div>
      <div class="dim" style="margin:6px 0">${esc(f.what)}</div>
      <div><b>Що приписують.</b> ${esc(f.claim)}</div>
      <div style="margin-top:6px"><b>Що показують дані.</b> ${esc(f.evid)}</div>
      <div class="alert a-warn" style="margin-top:8px"><b>Ризик.</b> ${esc(f.risk)}</div></div>`;
    $('zoolist').innerHTML =
      `<div class="card"><div class="alert a-stop"><b>Прочитайте перед розділом.</b><br><br>
        Жоден із цих грибів не є протипухлинним лікуванням. Документована шкода при
        альтернативному лікуванні онкології — не отруєння, а відмова від ефективної
        терапії або її відтермінування. Розділ наведено, щоб лікар знав, що вживає
        пацієнт, а не щоб це призначати.</div></div>
       <h2>Народна практика: доказової бази немає</h2>${folk.map(card).join('')}
       <h2>Предмет клінічних досліджень</h2>
       <div class="card"><div class="dim">Йдеться про очищені полісахариди як додаток
         до стандартного лікування, а не про настоянки з грибів і не про заміну терапії.</div></div>
       ${res.map(card).join('')}`;
  }
}
$('zt').onclick = e => { const b = e.target.closest('.chip'); if(!b) return;
  ztab = b.dataset.z; $('zt').querySelectorAll('.chip').forEach(c=>c.classList.toggle('on', c===b));
  renderZoo(); };
