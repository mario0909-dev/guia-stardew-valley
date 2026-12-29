{
mountIcons();
const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' });
const g = n => fmt(n) + ' g';
const DEF = { season: 0, day: 1, sve: 1, stage: 2, sell: 'raw', prof: 'none', fert: 'none', level: 3, fcost: 0, tiles: 50, budget: 0 };
const LIM = { season: [0, 4], day: [1, 28], sve: [0, 1], stage: [1, 3], level: [0, 10], fcost: [0, 9999], tiles: [1, 5000], budget: [0, 99999999] };
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const SICON = ['spring', 'summer', 'fall', 'winter', 'green'];
const node = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

/* ---------- animación ---------- */
const calmQ = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => calmQ.matches || document.hidden;
const EASE = 'cubic-bezier(.2,.9,.3,1.2)';
const move = (el, frames, ms = 380, opt = {}) => calm() ? null : el.animate(frames, { duration: ms, easing: EASE, ...opt });
const pop = (el, k = 1.18) => move(el, [{ transform: 'scale(1)' }, { transform: `scale(${k})` }, { transform: 'scale(1)' }], 320);
const rise = (el, i = 0) => move(el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 360, { delay: Math.min(i, 14) * 28, fill: 'backwards' });

// Cifras que cuentan hasta su nuevo valor.
function num(el, to, f = g) {
  const from = el._v ?? to;
  el._v = to;
  cancelAnimationFrame(el._r);
  if (from === to || calm()) { el.textContent = f(to); return; }
  const t0 = performance.now();
  const tick = t => { const p = Math.min(1, Math.max(0, (t - t0) / 450)), e = 1 - (1 - p) ** 3; el.textContent = f(p === 1 ? to : from + (to - from) * e); if (p < 1) el._r = requestAnimationFrame(tick); };
  el._r = requestAnimationFrame(tick);
}
function text(el, s) { if (el.textContent === s) return; const first = !el.textContent; el.textContent = s; if (!first) move(el, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 260); }

// Lista con memoria: conserva cada elemento, y al reordenar lo desliza a su nuevo sitio.
function keyed(box, items, key, make, upd) {
  const old = box._m || new Map(), top = new Map(), now = new Map(), foc = document.activeElement;
  for (const [k, e] of old) top.set(k, [e.offsetLeft, e.offsetTop]);
  const keep = new Set(items.map(key));
  for (const [k, e] of old) if (!keep.has(k)) e.remove();
  items.forEach((it, i) => {
    const k = key(it), e = old.get(k) || make(it);
    upd(e, it, i);
    if (box.children[i] !== e) box.insertBefore(e, box.children[i] || null);
    now.set(k, e);
  });
  if (foc && foc !== document.activeElement && box.contains(foc)) foc.focus({ preventScroll: true });
  let n = 0;
  const moved = [];
  for (const [k, e] of now) { const p = top.get(k); if (!p) moved.push([e, null]); else { const dx = p[0] - e.offsetLeft, dy = p[1] - e.offsetTop; if (dx || dy) moved.push([e, dx, dy]); } }
  for (const [e, dx, dy] of moved) dx === null ? rise(e, n++) : move(e, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], 420);
  box._m = now;
}

function confetti(el, many) {
  if (calm()) return;
  const r = el.getBoundingClientRect(), cs = ['#fbd23f', '#ea4a76', '#5fb548', '#4f92f0', '#f58b2b', '#c964e6'];
  const box = document.createElement('div'); box.className = 'confetti'; document.body.append(box);
  for (let i = 0; i < (many ? 70 : 32); i++) {
    const p = document.createElement('i'); p.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + Math.min(r.height / 2, 120)}px;background:${cs[i % 6]}`; box.append(p);
    const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * (many ? 330 : 190);
    p.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 90}px) rotate(200deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(${Math.cos(a) * d * 1.15}px,${Math.sin(a) * d + 170}px) rotate(460deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.15,.7,.5,1)', fill: 'forwards' });
  }
  setTimeout(() => box.remove(), 1700);
}
function toast(msg, ic) { $('toast').innerHTML = icon(ic) + '<span></span>'; $('toast').lastChild.textContent = msg; $('toast').className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(() => { $('toast').className = ''; }, 2600); }

/* ---------- estado ---------- */
// Todo valor externo (enlace o memoria) pasa por aquí: números acotados u opciones existentes.
function clean(src) {
  const o = { ...DEF };
  for (const k in DEF) {
    if (src[k] == null || src[k] === '') continue;
    if (LIM[k]) { const n = Math.round(Number(src[k])); if (Number.isFinite(n)) o[k] = Math.min(LIM[k][1], Math.max(LIM[k][0], n)); }
    else if ([...$(k).options].some(x => x.value === src[k])) o[k] = src[k];
  }
  return o;
}
const link = Object.fromEntries(new URLSearchParams(location.search));
let o = clean(Object.keys(link).length ? link : store.get('granja') || {});
let open = null, all = false, q = '';

const dayName = d => `${(d - 1) % 28 + 1} de ${SEASONS[o.season + Math.floor((d - 1) / 28)].toLowerCase()}`;
const listDays = r => {
  if (o.season === 4) return r.c.re ? `a los ${r.g} días y luego cada ${r.c.re}` : `cada ${r.g} días`;
  const cross = r.days.at(-1) > 28;
  const t = r.days.slice(0, 8).map(d => cross ? dayName(d) : d);
  return (cross ? '' : r.days.length > 1 ? 'días ' : 'día ') + t.join(', ') + (r.days.length > 8 ? ` y ${r.days.length - 8} más` : '');
};
const tag = c => (c.sve ? ' <span class="tag">Expanded</span>' : '') + (c.id && scarce(c) ? ' <span class="tag few">Pocas semillas</span>' : '');
const crops = n => `${n} ${n === 1 ? 'cosecha' : 'cosechas'}`;

/* ---------- calculadora ---------- */
function detail(r) {
  const u = r.hv.units * r.days.length * o.tiles;
  const per = r.hv.mode === 'dry' || r.c.id === '433' && r.hv.mode === 'keg' ? 5 : 1;
  const m = r.hv.days ? Math.ceil(u / per * r.hv.days / Math.max(r.hv.days, r.span)) : 0;
  const names = { keg: 'barriles', jar: 'conserveras', dry: 'deshidratadores' };
  const ls = lastSow(r.c, o.season, o);
  return `<div class="more">
    <div><b>Dónde se consigue</b>${r.c.src}${r.c.cost ? `, ${g(r.c.cost)} por semilla` : ''}</div>
    <div><b>Crecimiento</b>${r.g} días${r.c.re ? `, repite cada ${r.c.re}` : ', una cosecha'}</div>
    <div><b>Cosechas</b>${r.days.length}: ${listDays(r)}</div>
    ${ls ? `<div><b>Último día para sembrar</b>${ls}</div>` : ''}
    <div><b>Precio fresco</b>${g(r.c.p)} de base</div>
    <div><b>Se vende como</b>${r.hv.name}, ${g(r.hv.v)} por cosecha y casilla</div>
    ${m ? `<div><b>Para procesarlo a tiempo</b>unos ${fmt(m)} ${names[r.hv.mode]}</div>` : ''}
    <div><b>${o.tiles} casillas</b>${g(r.profit * o.tiles)} de beneficio, ${g(r.seedCost * o.tiles)} en semillas</div>
  </div>`;
}

$('best').innerHTML = `<div class="top frame"><div class="pic"></div><div><h3></h3><p class="how"></p><div class="figs"><div><span class="big f1"></span>por casilla y día</div><div><span class="big f2"></span><span class="f2t"></span></div><div><span class="big f3"></span>para la primera siembra</div></div><p class="warn"></p></div></div><div class="podium" id="podium"></div>`;
const B = s => $('best').querySelector(s);
function calc() {
  const list = rank(CROPS, o);
  const max = Math.max(1, list[0]?.perDay || 0);
  // Con dinero limitado gana lo que más da en total; sin límite, lo que más da por casilla y día.
  const fit = r => o.budget && r.c.cost ? Math.min(o.tiles, Math.floor(o.budget / r.c.cost)) : o.tiles;
  const good = list.filter(r => r.profit > 0 && !scarce(r.c) && fit(r) > 0).sort((x, y) => y.perDay * fit(y) - x.perDay * fit(x));
  const b = good[0], n = b && fit(b), id = b ? b.c.id : SICON[o.season];
  if (B('.pic').dataset.id !== id) {
    B('.pic').dataset.id = id; B('.pic').innerHTML = icon(id);
    move(B('.pic').firstChild, [{ transform: 'scale(.2) rotate(-25deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 480);
    field(id);
  }
  text(B('h3'), b ? b.c.es + (n < o.tiles ? ` en ${fmt(n)} casillas` : '') : 'Hoy no compensa plantar');
  B('.how').textContent = b ? `${b.c.src}. ${o.season < 4 && b.sow > o.day ? `Se siembra el día ${b.sow}. ` : ''}Cosechas: ${listDays(b)}.` : o.season === 3 ? 'En invierno casi nada crece fuera. Mira el invernadero, la mina y los barriles.' : 'No queda tiempo para que nada madure con beneficio. Ahorra para la próxima estación.';
  B('.figs').hidden = !b;
  if (b) { num(B('.f1'), b.perDay); num(B('.f2'), b.profit * n); num(B('.f3'), b.c.cost * n); B('.f2t').textContent = `de beneficio con ${fmt(n)} casillas`; }
  B('.warn').textContent = b && n < o.tiles ? `Tu dinero no llega a las ${fmt(o.tiles)} casillas. Rellena el resto con algo más barato de la lista.` : '';
  keyed($('podium'), good.slice(1, 4), r => r.c.id, r => node(`<button type="button" class="pod" data-id="${r.c.id}">${icon(r.c.id)}<span><b>${r.c.es}</b><small></small></span></button>`), (e, r) => num(e.querySelector('small'), r.perDay, v => g(v) + ' al día'));

  const f = list.filter(r => !q || (r.c.es + ' ' + r.c.en).toLowerCase().includes(q));
  const show = f.slice(0, all || q ? 99 : 10);
  $('none').hidden = !!show.length;
  keyed($('rank'), show, r => r.c.id, r => node(`<div class="item"><button type="button" class="row" data-id="${r.c.id}">${icon(r.c.id)}<span class="rb"><span class="r1"><span><b>${r.c.es}</b> <small>${r.c.en}</small>${tag(r.c)}</span><span class="val"></span></span><span class="bar"><i></i></span><small class="sub"></small></span></button><div class="fold"><div></div></div></div>`), (e, r) => {
    const on = open === r.c.id;
    e.classList.toggle('open', on);
    e.firstChild.setAttribute('aria-expanded', on);
    num(e.querySelector('.val'), r.perDay, v => g(v) + ' al día');
    e.querySelector('.bar i').style.width = Math.max(0, r.perDay / max * 100) + '%';
    e.querySelector('.sub').textContent = `${crops(r.days.length)}, ${g(r.profit)} por casilla${r.hv.mode === 'raw' ? '' : `, como ${r.hv.name.toLowerCase()}`}`;
    const d = e.lastChild; d.inert = !on;
    if (on) d.firstChild.innerHTML = detail(r);
  });
  $('more').hidden = !!q || f.length <= 10;
  $('more').textContent = all ? 'Ver solo los 10 mejores' : `Ver los ${f.length} cultivos`;
}

/* ---------- calendario ---------- */
function calendar() {
  const s = o.season, off = s === 4, D = [...Array(28)].map((_, i) => i + 1), F = FESTIVALS[s] || {};
  text($('calTitle'), off ? 'En el invernadero no hay fechas límite' : `Hasta cuándo sembrar en ${SEASONS[s].toLowerCase()}`);
  document.querySelector('.key').style.display = off ? 'none' : '';
  $('cal').parentNode.style.display = off ? 'none' : '';
  if (off) { $('calIntro').textContent = 'Siembra cualquier día del año: nada muere al cambiar de estación. Lo único que importa es cada cuánto cosechas.'; $('fest').innerHTML = ''; return; }
  $('calIntro').textContent = `Tiene en cuenta tu abono y tu profesión. Los iconos marcan las cosechas que tendrías sembrando el día ${o.day}. Los cultivos que aguantan la estación siguiente se pueden sembrar hasta más tarde.`;
  const t = $('cal');
  if (!t.tBodies.length) t.innerHTML = `<thead><tr><th scope="col">Cultivo</th>${D.map(d => `<th scope="col">${d}</th>`).join('')}</tr></thead><tbody></tbody>`;
  D.forEach(d => { const h = t.tHead.rows[0].cells[d]; h.className = (d === o.day ? 'now ' : '') + (F[d] ? 'f' : ''); h.title = F[d] || ''; });
  const rows = available(CROPS, o).map(c => ({ c, l: lastSow(c, s, o), r: simulate(c, o) })).filter(x => x.l).sort((a, b) => a.l - b.l || a.c.es.localeCompare(b.c.es));
  keyed(t.tBodies[0], rows, x => x.c.id, x => node(`<table><tbody><tr><th scope="row"><span>${icon(x.c.id)}${x.c.es}</span></th>${'<td></td>'.repeat(28)}</tr></tbody></table>`).rows[0], (e, { c, l, r }) => {
    const first = c.id === '745' && o.stage === 1 ? 13 : 1, H = new Set(r ? r.days : []);
    for (const d of D) {
      const x = e.cells[d], k = d === l ? 'l' : d < l && d >= first ? 's' : '', h = H.has(d);
      if (x.className !== k) x.className = k;
      if (!!x.firstChild !== h) { x.innerHTML = h ? icon(c.id) : ''; if (h) move(x.firstChild, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], 260); }
    }
  });
  const by = {};
  for (const d in F) (by[F[d]] ||= []).push(d);
  $('fest').innerHTML = Object.entries(by).map(([n, d]) => `<li>${icon(SICON[s])}<b>${d.length > 1 ? `${d[0]} a ${d.at(-1)}` : d[0]}</b> ${n}</li>`).join('');
}

/* ---------- planes ---------- */
const only = a => a.filter(x => o.sve || x.at(-1) !== 1);
const HINTS = [[/pepino/i, 'Cucumber_Seed'], [/moscada/i, 'Butternut_Squash_Seed'], [/boniato/i, 'Sweet_Potato_Seed'], [/fruta monstruosa/i, 'Stalk_Seed'], [/seta monstruosa/i, 'Fungus_Seed'], [/raíz del vacío/i, 'Void_Seed'], [/baya joja/i, 'Joja_Berry_Starter'], [/Cobertizo del Abuelo/i, 'green'], [/submarino|pesca|Willy/i, 'fishui'], [/bayas de salmón/i, '396'], [/moras/i, '410'], [/fresas/i, '745'], [/chirivía/i, '472'], [/patata/i, '475'], [/mina|Caverna/, '334'], [/arándano rojo/i, '493'], [/arándano/i, '481'], [/lúpulo/i, '302'], [/melón/i, '479'], [/carambola/i, '486'], [/playa/i, '718'], [/calabaza/i, '490'], [/ñame/i, '492'], [/ancestral/i, '499'], [/árboles/i, 'tree'], [/semillas de invierno/i, '498'], [/barril/i, 'keg'], [/granero/i, 'cow'], [/Invernadero/i, 'green'], [/Isla/i, '88'], [/aspersor/i, 'gear']];
const hint = t => (HINTS.find(h => h[0].test(t)) || [0, SICON[o.season]])[1];
function plan() {
  const p = PLANS[o.season];
  text($('planTitle'), o.season === 4 ? 'Plan para el invernadero y la isla' : `Plan de ${SEASONS[o.season].toLowerCase()}`);
  $('planLead').textContent = p.lead;
  keyed($('steps'), only(p.steps), s => o.season + s[0] + s[1].slice(0, 12), s => node(`<li>${icon(hint(s[1]))}<div><b>${s[0]}</b>${s[1]}</div></li>`), () => {});
}

function year() {
  const res = [0, 1, 2, 3].map(s => rank(CROPS, { ...o, season: s, day: 1 }, true).find(r => r.profit > 0 && !scarce(r.c)));
  const v = res.map(r => r ? r.profit * o.tiles : 0), max = Math.max(1, ...v);
  $('yearIntro').textContent = `Con ${fmt(o.tiles)} casillas al aire libre y las opciones de la calculadora, plantando el mejor cultivo de cada estación desde el día 1. Se descuentan las semillas.`;
  if (!$('yearBars').children.length) $('yearBars').innerHTML = [0, 1, 2, 3].map(i => `<div class="yb y${i}"><span>${icon(SICON[i])}${SEASONS[i]}</span><i></i><b></b><small></small></div>`).join('') + '<p class="total">Total del año: <b class="big"></b></p>';
  res.forEach((r, i) => {
    const e = $('yearBars').children[i], s = e.querySelector('small'), k = r ? r.c.id : '';
    e.querySelector('i').style.width = v[i] / max * 100 + '%';
    num(e.querySelector('b'), v[i]);
    s.innerHTML = r ? `${icon(k)}${r.c.es}, ${crops(r.days.length)}` : 'Nada rentable fuera con estas semillas';
    if (s.dataset.k !== k) { if (s.dataset.k && s.firstElementChild) pop(s.firstElementChild, 1.6); s.dataset.k = k; }
  });
  num($('yearBars').querySelector('.big'), v.reduce((a, b) => a + b, 0));
  const done = store.get('hechos') || {};
  if ($('years').dataset.sve !== String(o.sve)) {
    $('years').dataset.sve = o.sve;
    $('years').innerHTML = YEARS.map(([t, sub, it], i) => `<div class="frame"><h3>${icon(['472', 'keg', '499'][i])}${t}</h3><p>${sub}</p><div class="meter small"><i></i></div>${only(it).map(x => `<label><input type="checkbox" id="${x[0]}" ${done[x[0]] ? 'checked' : ''}><span>${x[1]}</span></label>`).join('')}</div>`).join('');
  }
  yearMeters();
}
function yearMeters() { for (const e of $('years').children) { const c = [...e.querySelectorAll('input')]; e.querySelector('.meter i').style.width = c.filter(x => x.checked).length / c.length * 100 + '%'; } }

function machines() {
  const sel = $('mc'), cur = sel.value || '486';
  const cs = CROPS.filter(c => (o.sve || !c.sve) && (c.keg || 'fv'.includes(c.t))).sort((a, b) => a.es.localeCompare(b.es));
  if (sel.options.length !== cs.length) sel.innerHTML = cs.map(c => `<option value="${c.id}">${c.es}</option>`).join('');
  sel.value = cs.some(c => c.id === cur) ? cur : '486';
  const c = CROPS.find(x => x.id === sel.value);
  const till = o.prof !== 'none' && tillerOk(c) ? 1.1 : 1;
  const it = [['raw', 'Fresco', c.p * till, '', c.id]];
  for (const [m, n, k] of [['keg', 'Barril', 'keg'], ['jar', 'Conservera', 'jarui'], ['dry', 'Deshidratador', 'dry']]) {
    const p = processed(c, m, o.prof);
    if (!p) continue;
    const lot = m === 'dry' || c.id === '433' ? 5 : 1;
    it.push([m, `${n}: ${p.name.toLowerCase()}`, p.v, `${g(p.v * lot / p.days)} por máquina y día`, k]);
    if (m === 'keg' && p.name === 'Vino') it.push(['cask', 'Barrica: vino de iridio', p.v * 2, 'tras 56 días más', 'cask']);
  }
  const max = Math.max(...it.map(x => x[2]));
  keyed($('mach'), it, x => x[0], () => node('<div class="mb"><div class="mi"></div><div class="mt"><div><span></span><b></b></div><span class="bar"><i></i></span><small></small></div></div>'), (e, x) => {
    const i = e.querySelector('.mi');
    if (i.dataset.k !== x[4]) { i.dataset.k = x[4]; i.innerHTML = icon(x[4]); pop(i, 1.3); }
    e.querySelector('.mt span').textContent = x[1]; num(e.querySelector('b'), x[2]);
    e.querySelector('.bar i').style.width = x[2] / max * 100 + '%'; e.querySelector('small').textContent = x[3];
  });
}

const labelled = (heads, rows) => `<thead><tr>${heads.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${heads[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
const FRUIT = ['634', '638', '636', '635', '613', '637', 'Pear', 'Nectarine', 'Persimmon', 'money'], BEAST = ['chick', 'duck', 'cow', 'goat', 'sheep', 'pig', 'goose', 'camel'];
function tables() {
  if ($('trees').dataset.sve === String(o.sve)) return;
  $('trees').dataset.sve = o.sve;
  $('trees').innerHTML = labelled(['Árbol', 'Cuesta', 'Fruta', 'Estación', 'Se amortiza en'], TREES.map((t, i) => [t, FRUIT[i]]).filter(([t]) => o.sve || !t[4]).map(([t, k]) => [icon(k) + t[0] + (t[4] ? tag({ sve: 1 }) : ''), t[1] ? g(t[1]) : 'Santuario', g(t[2]), t[3] === 4 ? 'Todas' : icon(SICON[t[3]]) + SEASONS[t[3]], t[1] ? `${Math.ceil(t[1] / t[2])} frutas` : 'Enseguida']));
  $('animals').innerHTML = labelled(['Animal', 'Producto', 'Al día', 'A tener en cuenta'], ANIMALS.map((a, i) => [a, BEAST[i]]).filter(([a]) => o.sve || !a[5]).map(([a, k]) => [icon(k) + a[0] + (a[5] ? tag({ sve: 1 }) : ''), `${a[1]}, ${g(a[2])}`, g(a[2] / a[3]), a[4]]));
  $('expanded').hidden = !o.sve;
  document.querySelector('nav a[href="#expanded"]').hidden = !o.sve;
}

/* ---------- Centro Cívico ---------- */
let room = 0, mode = store.get('cc-modo');
if (!BUNDLES[mode]) mode = o.sve ? 'sve' : 'base';
const readDone = () => { const a = store.get('cc-' + mode); return new Set(Array.isArray(a) ? a.map(String) : []); };
let got = readDone();
const count = b => b[6].filter((_, i) => got.has(b[0] + ':' + i)).length;
const full = b => count(b) >= b[5];
const inRoom = r => BUNDLES[mode].filter(b => b[1] === ROOMS[r][0]);
const itemIcon = id => ITEMS[id][3] || id;
const QN = { 1: 'plata o mejor', 2: 'oro o mejor' };

function center() {
  $('ccmode').value = mode;
  const main = BUNDLES[mode].filter(b => b[0] !== 36), d = main.filter(full).length;
  num($('ccText'), d, v => `${Math.round(v)} de ${main.length} lotes terminados`);
  $('ccFill').parentNode.style.setProperty('--p', d / main.length * 100 + '%');
  keyed($('rooms'), ROOMS.map((r, i) => i), i => i, i => node(`<button type="button" class="room" data-r="${i}">${icon(ROOMS[i][3])}<b>${ROOMS[i][1]}</b><small></small><span class="meter small"><i></i></span></button>`), (e, i) => {
    const bs = inRoom(i), n = bs.filter(full).length;
    e.setAttribute('aria-pressed', i === room);
    e.classList.toggle('done', n === bs.length);
    e.querySelector('small').textContent = n === bs.length ? 'Completa' : `${n} de ${bs.length}`;
    e.querySelector('i').style.width = bs.reduce((a, b) => a + Math.min(1, count(b) / b[5]), 0) / bs.length * 100 + '%';
  });
  text($('gain'), `Al completarla: ${ROOMS[room][2][0].toLowerCase()}${ROOMS[room][2].slice(1)}.`);
  keyed($('bundles'), inRoom(room), b => mode + b[0], b => node(`<article class="frame bundle" style="--c:${BCOLORS[b[4]] || BCOLORS[0]}"><header>${icon('bag')}<h3>${BNAMES[b[0]]}</h3><span class="cnt"></span></header><div class="its">${b[6].map((it, i) => {
    const t = ITEMS[it[0]], money = it[0] === '-1';
    return `<button type="button" class="it" data-k="${b[0]}:${i}">${icon(itemIcon(it[0]))}<span><b>${money ? g(it[1]) : t[0] + (it[1] > 1 ? ` × ${it[1]}` : '')}</b><small>${QN[it[2]] ? `Calidad ${QN[it[2]]}. ` : ''}${t[2]}</small></span><span class="when">${t[1] ? [...t[1]].map(s => `<span title="${SEASONS[s]}">${icon(SICON[s])}<span class="sr">${SEASONS[s]}</span></span>`).join('') : ''}</span></button>`;
  }).join('')}</div>${b[2] ? `<p class="prize">${icon('347')}Premio: ${b[3]} × ${REWARDS[b[2]]}</p>` : ''}</article>`), (e, b) => {
    const n = count(b), f = full(b);
    e.classList.toggle('done', f);
    e.querySelector('.cnt').textContent = f ? 'Completo' : b[5] < b[6].length ? `${n} de ${b[5]} (elige)` : `${n} de ${b[5]}`;
    for (const x of e.querySelectorAll('.it')) x.setAttribute('aria-pressed', got.has(x.dataset.k));
  });
  missing();
}

function missing() {
  const s = o.season, main = BUNDLES[mode].filter(b => b[0] !== 36 && !full(b));
  const left = main.flatMap(b => b[6].map((it, i) => ({ k: b[0] + ':' + i, it, b, t: ITEMS[it[0]] })).filter(x => !got.has(x.k)));
  const season = left.filter(x => s < 4 && x.t[1].includes(s)).sort((a, b) => a.t[1].length - b.t[1].length || a.t[0].localeCompare(b.t[0]));
  const any = left.filter(x => !x.t[1]).length, last = season.filter(x => x.t[1].length === 1).length;
  text($('nowTitle'), s === 4 ? 'Te falta por conseguir' : `Te falta en ${SEASONS[s].toLowerCase()}`);
  $('nowText').textContent = !left.length ? 'Nada: el Centro Cívico está terminado.' : s === 4 ? `Quedan ${left.length} objetos posibles. Elige una estación arriba para ver los que solo salen entonces.` : season.length ? `${season.length} ${season.length === 1 ? 'objeto' : 'objetos'} de temporada${last ? `, ${last} de ellos solo ahora (marcados)` : ''}. Otros ${any} se consiguen todo el año.` : `Nada de temporada. Hay ${any} objetos que se consiguen todo el año.`;
  keyed($('now'), season, x => mode + x.k, x => node(`<button type="button" class="chip" data-k="${x.k}" title="${BNAMES[x.b[0]]}. ${x.t[2]}">${icon(itemIcon(x.it[0]))}<span><b>${x.t[0]}${x.it[1] > 1 ? ` × ${x.it[1]}` : ''}</b><small>${BNAMES[x.b[0]]}</small></span></button>`), (e, x) => e.classList.toggle('last', x.t[1].length === 1));
}

function deliver(btn) {
  const k = btn.dataset.k, b = BUNDLES[mode].find(x => x[0] === +k.split(':')[0]);
  const before = full(b), adding = !got.has(k), r = ROOMS.findIndex(x => x[0] === b[1]);
  adding ? got.add(k) : got.delete(k);
  store.set('cc-' + mode, [...got]);
  const box = btn.closest('.bundle') || btn.closest('.now');
  if (btn.classList.contains('it')) pop(btn.firstChild, 1.5);
  center();
  if (adding && !before && full(b)) {
    const whole = inRoom(r).every(full), center = BUNDLES[mode].filter(x => x[0] !== 36).every(full);
    confetti(box, whole);
    if (box.classList.contains('bundle')) pop(box, 1.03);
    toast(center ? '¡Centro Cívico terminado!' : whole ? `¡${ROOMS[r][1]} completa!` : `Lote completo: ${BNAMES[b[0]]}`, whole ? 'spirit' : 'bag');
  } else if (adding && !btn.classList.contains('it')) toast(`Entregado: ${ITEMS[b[6][+k.split(':')[1]][0]][0]}`, itemIcon(b[6][+k.split(':')[1]][0]));
}

/* ---------- escena ---------- */
function field(id) {
  $('rows').innerHTML = [0, 1].map(r => [...Array(20)].map((_, i) => `<g class="plant" style="--i:${i + r * 3}"><use href="#i-${id}" x="${14 + i * 62 - r * 30}" y="${344 + r * 34}" width="36" height="36"/></g>`).join('')).join('');
}
function weather() {
  $('home').setAttribute('href', o.season === 4 ? '#i-green' : '#i-house');
  $('woods').innerHTML = [[60, 236, 92], [150, 252, 72], [470, 222, 78], [720, 218, 96], [800, 236, 72], [1110, 226, 88]].map(([x, y, w], i) => `<use href="#i-${i % 3 === 1 || o.season === 3 ? 'conifer' : 'treebg'}" x="${x}" y="${y}" width="${w}" height="${w}"/>`).join('');
  $('air').innerHTML = o.season === 4 ? '' : [...Array(22)].map((_, i) => `<i style="left:${(i * 47) % 100}%;--s:${[7, 9, 12][i % 3]}px;animation-duration:${9 + i * 7 % 9}s;animation-delay:-${i * 13 % 17}s"></i>`).join('');
}

/* ---------- pintar ---------- */
$('seasons').innerHTML = SEASONS.map((s, i) => `<button type="button" data-s="${i}">${icon(SICON[i])}${s}</button>`).join('');
let shown = null, painted = '';
function render() {
  if (shown !== o.season) { shown = o.season; document.documentElement.dataset.season = o.season; weather(); }
  text($('title'), o.season === 4 ? 'Qué plantar en el invernadero' : `Qué plantar el ${o.day} de ${SEASONS[o.season].toLowerCase()}`);
  [...$('seasons').children].forEach((b, i) => b.setAttribute('aria-pressed', i === o.season));
  document.querySelector('.dayrow').style.visibility = o.season === 4 ? 'hidden' : '';
  $('dayOut').textContent = o.day;
  const p = (o.day - 1) / 27;
  $('sun').style.transform = `translate(${620 + p * 480}px, ${150 - Math.sin(p * Math.PI) * 80}px)`;
  const left = 28 - o.day;
  $('dayNote').textContent = o.season === 4 ? '' : (FESTIVALS[o.season][o.day] ? FESTIVALS[o.season][o.day] + '. ' : '') + (left ? `${left === 1 ? 'Queda 1 día' : `Quedan ${left} días`} de estación.` : 'Último día de la estación.');
  for (const k in DEF) { const e = $(k); if (!e || e === document.activeElement && e.type === 'number') continue; if (e.type === 'checkbox') e.checked = !!o[k]; else e.value = k === 'budget' && !o[k] ? '' : o[k]; }
  calc(); calendar();
  // Lo demás no depende del día: así el control del día va fluido.
  const rest = JSON.stringify({ ...o, day: 0 });
  if (rest !== painted) { painted = rest; plan(); center(); year(); machines(); tables(); }
  store.set('granja', o);
}
let queued = 0;
const later = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; render(); }); };

$('unl').innerHTML = UNLOCKS.map((u, i) => `<div class="frame">${icon(['green', 'Ancient_Ferns_Seed', 'Slime_Seed', 'Gold_Carrot_Seed', 'Joja_Berry_Starter', 'money', 'goose', 'cask', '301'][i])}<dt>${u[0]}</dt><dd class="g">${u[1]}</dd><dd>${u[2]}</dd></div>`).join('');

/* ---------- eventos ---------- */
$('seasons').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || +b.dataset.s === o.season) return;
  const go = () => { o.season = +b.dataset.s; open = null; render(); };
  if (!document.startViewTransition || calm()) return go();
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(go).ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 650, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
});
$('day').addEventListener('input', e => { o.day = +e.target.value; later(); });
$('opts').addEventListener('input', e => { const t = e.target; o = clean({ ...o, [t.id]: t.type === 'checkbox' ? +t.checked : t.value === '' ? DEF[t.id] : t.value }); if (t.id === 'sve' && !store.get('cc-modo')) { mode = o.sve ? 'sve' : 'base'; got = readDone(); } later(); });
$('opts').addEventListener('focusout', later);
$('rank').addEventListener('click', e => { const b = e.target.closest('.row'); if (!b) return; open = open === b.dataset.id ? null : b.dataset.id; calc(); });
$('best').addEventListener('click', e => { const b = e.target.closest('.pod'); if (!b) return; open = b.dataset.id; q = $('q').value = ''; all = true; calc(); $('rank').querySelector(`[data-id="${open}"]`).parentNode.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); });
$('more').addEventListener('click', () => { all = !all; calc(); });
$('q').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); calc(); });
$('mc').addEventListener('change', machines);
$('years').addEventListener('change', e => { const d = store.get('hechos') || {}; d[e.target.id] = e.target.checked; store.set('hechos', d); yearMeters(); const c = [...e.target.closest('.frame').querySelectorAll('input')]; if (e.target.checked && c.every(x => x.checked)) confetti(e.target.closest('.frame')); });
$('ccmode').addEventListener('change', e => { mode = e.target.value; store.set('cc-modo', mode); got = readDone(); center(); });
$('rooms').addEventListener('click', e => { const b = e.target.closest('.room'); if (!b) return; room = +b.dataset.r; pop(b.firstChild, 1.35); center(); });
for (const id of ['bundles', 'now']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) deliver(b); });
$('share').addEventListener('click', async () => {
  const url = location.origin + location.pathname + '?' + new URLSearchParams(o);
  try { await navigator.clipboard.writeText(url); toast('Enlace copiado', 'link'); } catch { history.replaceState(null, '', url); toast('Copia la dirección del navegador', 'link'); }
});
const links = [...document.querySelectorAll('nav a')];
const spy = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) for (const a of links) { const on = a.hash === '#' + e.target.id; if (on && !a.classList.contains('on')) a.parentNode.scrollTo({ left: a.offsetLeft - 60, behavior: calm() ? 'auto' : 'smooth' }); a.classList.toggle('on', on); } }, { rootMargin: '-30% 0px -65% 0px' });
document.querySelectorAll('main section').forEach(s => spy.observe(s));
const heroSpy = new IntersectionObserver(([e]) => document.querySelector('.hero').classList.toggle('still', !e.isIntersecting));
heroSpy.observe(document.querySelector('.hero'));
render();
}
