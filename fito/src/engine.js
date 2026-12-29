/* Рушій підбору фітозбору. Правила дозування — традиційні (Кархут),
   обмеження — із шару безпеки. */
const FT = (() => {
  const byN = {};
  PLANTS.forEach(p => byN[p.n] = p);

  const LEVEL_RANK = { stop: 0, restrict: 1, caution: 2 };
  function level(p) { return p.s ? p.s.level : null; }

  /* Кандидати за показанням, упорядковані рушієм репертарію */
  function candidates(key) {
    const r = REP[key];
    if (!r) return [];
    const list = r.plants.map(n => byN[n]).filter(Boolean).filter(p => level(p) !== 'stop');
    /* рослини з жорсткими обмеженнями — в кінець: беруться лише коли інших немає */
    const prime = (REP[key] && REP[key].prime) || [];
    const w = p => level(p) === 'restrict' ? 2
      : prime.indexOf(p.n) >= 0 ? -1
      : level(p) === 'caution' ? 1 : 0;
    return list.map((p, i) => [w(p), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
  }

  /* Фільтр за станом пацієнта: повертає причину виключення або null */
  const FLAGS = {
    preg:  { label: 'вагітність',        hit: p => /вагітн/i.test(p.s && p.s.action || '') },
    lact:  { label: 'лактація',          hit: p => /лактац|годуванн/i.test(p.s && p.s.action || '') },
    liver: { label: 'хвороби печінки',   hit: p => /печінк|гепатотокс/i.test((p.s&&p.s.why||'')+(p.s&&p.s.action||'')) },
    kidney:{ label: 'хвороби нирок',     hit: p => /нирк|нефрит|нефротокс/i.test((p.s&&p.s.why||'')+(p.s&&p.s.action||'')) },
    htn:   { label: 'артеріальна гіпертензія', hit: p => /гіпертенз|підвищ[уе].{0,10}тиск/i.test((p.s&&p.s.why||'')+(p.s&&p.s.action||'')) },
    cardio:{ label: 'серцеві глікозиди в терапії', hit: p => /глікозид/i.test((p.s&&p.s.why||'')+(p.s&&p.s.action||'')) },
    antico:{ label: 'антикоагулянти',    hit: p => /антикоагул|згортанн/i.test((p.s&&p.s.why||'')+(p.s&&p.s.action||'')) },
    child: { label: 'дитячий вік',       hit: p => /діти|дитяч/i.test(p.s && p.s.action || '') }
  };

  function excluded(p, flags) {
    const out = [];
    for (const k of flags) if (FLAGS[k] && FLAGS[k].hit(p)) out.push(FLAGS[k].label);
    return out;
  }

  /* Складання збору: n рослин, із урахуванням станів пацієнта */
  function build(key, flags, size) {
    size = size || 4;
    const res = { picked: [], skipped: [], warn: [], key };
    for (const p of candidates(key)) {
      const ex = excluded(p, flags || []);
      if (ex.length) { res.skipped.push({ p, why: ex.join(', ') }); continue; }
      if (p.nomix) { res.skipped.push({ p, why: p.nomix, form: true }); continue; }
      if (res.picked.length < size) res.picked.push(p);
    }
    /* частки: рівні, із заокругленням до 5 г на 100 г збору */
    const k = res.picked.length;
    if (k) {
      const share = Math.round(100 / k / 5) * 5;
      res.parts = res.picked.map((p, i) => ({
        p, g: i === k - 1 ? 100 - share * (k - 1) : share
      }));
    } else res.parts = [];
    res.picked.forEach(p => {
      if (level(p) === 'restrict') res.warn.push(`${p.name}: ${p.s.action}`);
      if (level(p) === 'caution')  res.warn.push(`${p.name}: ${p.s.action}`);
    });
    return res;
  }

  /* Спосіб приготування за Кархутом: настій 1 ст. ложка збору на 200 мл окропу */
  function recipe(res) {
    if (!res.parts.length) return null;
    return {
      total: 100,
      method: 'Настій: 1 столову ложку подрібненого збору залити 200 мл окропу, '
            + 'настоювати 20–30 хв під кришкою, процідити.',
      dose:  'По 1/2 склянки 2–3 рази на день за 20–30 хв до їди.',
      course:'Курс 3–4 тижні, далі перерва 10–15 діб.',
      parts: res.parts
    };
  }

  return { byN, candidates, build, recipe, level, FLAGS };
})();
