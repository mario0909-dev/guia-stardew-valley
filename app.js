{
const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' });
const g = n => fmt(n) + ' g';
const DEF = { season: 0, day: 1, sve: 1, stage: 2, sell: 'raw', prof: 'none', fert: 'none', level: 3, fcost: 0, tiles: 50, budget: 0 };
const LIM = { season: [0, 4], day: [1, 28], sve: [0, 1], stage: [1, 3], level: [0, 10], fcost: [0, 9999], tiles: [1, 5000], budget: [0, 99999999] };
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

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
const tag = c => (c.sve ? ' <span class="tag">Expanded</span>' : '') + (c.id && scarce(c) ? ' <span class="tag">Pocas semillas</span>' : '');

function detail(r) {
  const u = r.hv.units * r.days.length * o.tiles;
  const span = r.days.length ? r.span : 1;
  const per = r.hv.mode === 'dry' ? 5 : r.c.id === '433' && r.hv.mode === 'keg' ? 5 : 1;
  const m = r.hv.days ? Math.ceil(u / per * r.hv.days / Math.max(r.hv.days, span)) : 0;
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

function calc() {
  const list = rank(CROPS, o);
  const max = Math.max(1, list[0]?.perDay || 0);
  // Con dinero limitado gana lo que más da en total; sin límite, lo que más da por casilla y día.
  const fit = r => o.budget && r.c.cost ? Math.min(o.tiles, Math.floor(o.budget / r.c.cost)) : o.tiles;
  const b = list.filter(r => r.profit > 0 && !scarce(r.c) && fit(r) > 0).sort((x, y) => y.perDay * fit(y) - x.perDay * fit(x))[0];
  if (b) {
    const n = fit(b);
    $('best').innerHTML = `<div class="top"><h3>${b.c.es}${n < o.tiles ? ` en ${fmt(n)} casillas` : ''}</h3><p>${b.c.src}. ${o.season < 4 && b.sow > o.day ? `Se siembra el día ${b.sow}. ` : ''}Cosechas: ${listDays(b)}.</p>
      <div class="figs"><div><span class="big">${g(b.perDay)}</span>por casilla y día</div><div><span class="big">${g(b.profit * n)}</span>de beneficio con ${fmt(n)} casillas</div><div><span class="big">${g(b.c.cost * n)}</span>para la primera siembra</div></div>
      ${n < o.tiles ? `<p>Tu dinero no llega a las ${fmt(o.tiles)} casillas. Rellena el resto con algo más barato de la lista.</p>` : ''}</div>`;
  } else $('best').innerHTML = `<div class="top"><h3>Hoy no compensa plantar</h3><p>${o.season === 3 ? 'En invierno casi nada crece fuera. Mira el invernadero, la mina y los barriles.' : 'No queda tiempo para que nada madure con beneficio. Ahorra para la próxima estación.'}</p></div>`;
  const f = list.filter(r => !q || (r.c.es + ' ' + r.c.en).toLowerCase().includes(q));
  $('rank').innerHTML = f.slice(0, all || q ? 99 : 10).map(r => `<button type="button" class="row" data-id="${r.c.id}" aria-expanded="${open === r.c.id}">
      <span class="r1"><span><b>${r.c.es}</b> <small>${r.c.en}</small>${tag(r.c)}</span><span class="val">${g(r.perDay)} al día</span></span>
      <span class="bar"><i style="width:${Math.max(0, r.perDay / max * 100)}%"></i></span>
      <small>${r.days.length} ${r.days.length === 1 ? 'cosecha' : 'cosechas'}, ${g(r.profit)} por casilla${r.hv.mode === 'raw' ? '' : `, como ${r.hv.name.toLowerCase()}`}</small></button>${open === r.c.id ? detail(r) : ''}`).join('') || '<p>Ningún cultivo coincide con la búsqueda o da tiempo a cosecharlo.</p>';
  $('more').hidden = !!q || f.length <= 10;
  $('more').textContent = all ? 'Ver solo los 10 mejores' : `Ver los ${f.length} cultivos`;
}

function calendar() {
  const s = o.season;
  $('calTitle').textContent = s === 4 ? 'En el invernadero no hay fechas límite' : `Hasta cuándo sembrar en ${SEASONS[s].toLowerCase()}`;
  document.querySelector('.key').hidden = s === 4;
  document.querySelector('.key').style.display = s === 4 ? 'none' : '';
  if (s === 4) {
    $('calIntro').textContent = 'Siembra cualquier día del año: nada muere al cambiar de estación. Lo único que importa es cada cuánto cosechas.';
    $('cal').innerHTML = $('fest').innerHTML = '';
    return;
  }
  const rows = available(CROPS, o).map(c => ({ c, l: lastSow(c, s, o), r: simulate(c, o) })).filter(x => x.l).sort((a, b) => a.l - b.l || a.c.es.localeCompare(b.c.es));
  $('calIntro').textContent = `Tiene en cuenta tu abono y tu profesión. Las cosechas marcadas son las que tendrías sembrando el día ${o.day}. Los cultivos que aguantan la estación siguiente se pueden sembrar hasta más tarde.`;
  const D = [...Array(28)].map((_, i) => i + 1), F = FESTIVALS[s];
  $('cal').innerHTML = `<thead><tr><th scope="col">Cultivo</th>${D.map(d => `<th scope="col" class="${d === o.day ? 'now' : ''} ${F[d] ? 'f' : ''}">${d}</th>`).join('')}</tr></thead><tbody>` +
    rows.map(({ c, l, r }) => { const first = c.id === '745' && o.stage === 1 ? 13 : 1; return `<tr><th scope="row">${c.es}</th>${D.map(d => `<td class="${d === l ? 'l' : d < l && d >= first ? 's' : ''} ${r && r.days.includes(d) ? 'h' : ''}"></td>`).join('')}</tr>`; }).join('') + '</tbody>';
  const by = {};
  for (const d in F) (by[F[d]] ||= []).push(d);
  $('fest').innerHTML = Object.entries(by).map(([n, d]) => `<li><b>${d.length > 1 ? `${d[0]} a ${d.at(-1)}` : d[0]}</b> ${n}</li>`).join('');
}

const only = a => a.filter(x => o.sve || !x.at(-1) || x.at(-1) !== 1);
function plan() {
  const p = PLANS[o.season];
  $('planTitle').textContent = o.season === 4 ? 'Plan para el invernadero y la isla' : `Plan de ${SEASONS[o.season].toLowerCase()}`;
  $('planLead').textContent = p.lead;
  $('steps').innerHTML = only(p.steps).map(s => `<li><b>${s[0]}</b>${s[1]}</li>`).join('');
}

function year() {
  const res = [0, 1, 2, 3].map(s => rank(CROPS, { ...o, season: s, day: 1 }, true).find(r => r.profit > 0 && !scarce(r.c)));
  const v = res.map(r => r ? r.profit * o.tiles : 0), max = Math.max(1, ...v);
  $('yearIntro').textContent = `Con ${fmt(o.tiles)} casillas al aire libre y las opciones de la calculadora, plantando el mejor cultivo de cada estación desde el día 1. Se descuentan las semillas.`;
  $('yearBars').innerHTML = res.map((r, i) => `<div class="yb"><span>${SEASONS[i]}</span><i style="width:${v[i] / max * 100}%"></i><b>${g(v[i])}</b><small>${r ? `${r.c.es}, ${r.days.length} ${r.days.length === 1 ? 'cosecha' : 'cosechas'}` : 'Nada rentable fuera con estas semillas'}</small></div>`).join('') + `<p class="total">Total del año: <b class="big">${g(v.reduce((a, b) => a + b, 0))}</b></p>`;
  const done = store.get('hechos') || {};
  $('years').innerHTML = YEARS.map(([t, sub, it]) => `<div><h3>${t}</h3><p>${sub}</p>${only(it).map(x => `<label><input type="checkbox" id="${x[0]}" ${done[x[0]] ? 'checked' : ''}><span>${x[1]}</span></label>`).join('')}</div>`).join('');
}

function machines() {
  const sel = $('mc'), cur = sel.value || '486';
  const cs = CROPS.filter(c => (o.sve || !c.sve) && (c.keg || 'fv'.includes(c.t))).sort((a, b) => a.es.localeCompare(b.es));
  sel.innerHTML = cs.map(c => `<option value="${c.id}">${c.es}</option>`).join('');
  sel.value = cs.some(c => c.id === cur) ? cur : '486';
  const c = CROPS.find(x => x.id === sel.value);
  const till = o.prof !== 'none' && tillerOk(c) ? 1.1 : 1;
  const it = [['Fresco', c.p * till, '']];
  for (const [m, n] of [['keg', 'Barril'], ['jar', 'Conservera'], ['dry', 'Deshidratador']]) {
    const p = processed(c, m, o.prof);
    if (!p) continue;
    const lot = m === 'dry' || c.id === '433' ? 5 : 1;
    it.push([`${n}: ${p.name.toLowerCase()}`, p.v, `${g(p.v * lot / p.days)} por máquina y día`]);
    if (m === 'keg' && p.name === 'Vino') it.push(['Barrica: vino de iridio', p.v * 2, 'tras 56 días más']);
  }
  const max = Math.max(...it.map(x => x[1]));
  $('mach').innerHTML = it.map(x => `<div class="mb"><div><span>${x[0]}</span><b>${g(x[1])}</b></div><span class="bar"><i style="width:${x[1] / max * 100}%"></i></span><small>${x[2]}</small></div>`).join('') + '<p><small>Valor por cada unidad cosechada, con la profesión que has elegido arriba.</small></p>';
}

const labelled = (heads, rows) => `<thead><tr>${heads.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${heads[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
function tables() {
  $('trees').innerHTML = labelled(['Árbol', 'Cuesta', 'Fruta', 'Estación', 'Se amortiza en'], TREES.filter(t => o.sve || !t[4]).map(t => [t[0] + (t[4] ? tag({ sve: 1 }) : ''), t[1] ? g(t[1]) : 'Santuario', g(t[2]), t[3] === 4 ? 'Todas' : SEASONS[t[3]], t[1] ? `${Math.ceil(t[1] / t[2])} frutas` : 'Enseguida']));
  $('animals').innerHTML = labelled(['Animal', 'Producto', 'Al día', 'A tener en cuenta'], ANIMALS.filter(a => o.sve || !a[5]).map(a => [a[0] + (a[5] ? tag({ sve: 1 }) : ''), `${a[1]}, ${g(a[2])}`, g(a[2] / a[3]), a[4]]));
  $('expanded').hidden = !o.sve;
  document.querySelector('nav a[href="#expanded"]').hidden = !o.sve;
}

function render() {
  document.documentElement.dataset.season = o.season;
  $('title').textContent = o.season === 4 ? 'Qué plantar en el invernadero' : `Qué plantar el ${o.day} de ${SEASONS[o.season].toLowerCase()}`;
  $('seasons').innerHTML = SEASONS.map((s, i) => `<button type="button" data-s="${i}" aria-pressed="${i === o.season}">${s}</button>`).join('');
  document.querySelector('.dayrow').style.visibility = o.season === 4 ? 'hidden' : '';
  $('dayOut').textContent = o.day;
  const left = 28 - o.day;
  $('dayNote').textContent = o.season === 4 ? '' : (FESTIVALS[o.season][o.day] ? FESTIVALS[o.season][o.day] + '. ' : '') + (left ? `${left === 1 ? 'Queda 1 día' : `Quedan ${left} días`} de estación.` : 'Último día de la estación.');
  for (const k in DEF) { const e = $(k); if (!e || e === document.activeElement && e.type === 'number') continue; if (e.type === 'checkbox') e.checked = !!o[k]; else e.value = k === 'budget' && !o[k] ? '' : o[k]; }
  calc(); calendar(); plan(); year(); machines(); tables();
  store.set('granja', o);
}

$('rows').innerHTML = [0, 1].map(r => [...Array(22)].map((_, i) => { const x = 20 + i * 56 - r * 24, y = 372 + r * 34; return `<path fill="var(--leaf)" d="M${x} ${y}h6v-12h6v-8h6v8h6v12h6v8H${x}z"/><path fill="var(--crop)" d="M${x + 9} ${y - 14}h12v12h-12z"/>`; }).join('')).join('');
$('unl').innerHTML = UNLOCKS.map(u => `<div><dt>${u[0]}</dt><dd class="g">${u[1]}</dd><dd>${u[2]}</dd></div>`).join('');

$('seasons').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; o.season = +b.dataset.s; open = null; render(); $('seasons').children[o.season].focus(); });
$('day').addEventListener('input', e => { o.day = +e.target.value; render(); });
$('opts').addEventListener('input', e => { const t = e.target; o = clean({ ...o, [t.id]: t.type === 'checkbox' ? +t.checked : t.value === '' ? DEF[t.id] : t.value }); render(); });
$('opts').addEventListener('focusout', () => setTimeout(render));
$('rank').addEventListener('click', e => { const b = e.target.closest('.row'); if (!b) return; open = open === b.dataset.id ? null : b.dataset.id; calc(); $('rank').querySelector(`[data-id="${b.dataset.id}"]`).focus(); });
$('more').addEventListener('click', () => { all = !all; calc(); });
$('q').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); calc(); });
$('mc').addEventListener('change', machines);
$('years').addEventListener('change', e => { const d = store.get('hechos') || {}; d[e.target.id] = e.target.checked; store.set('hechos', d); });
$('share').addEventListener('click', async () => {
  const url = location.origin + location.pathname + '?' + new URLSearchParams(o);
  let msg = 'Enlace copiado';
  try { await navigator.clipboard.writeText(url); } catch { history.replaceState(null, '', url); msg = 'Copia la dirección del navegador'; }
  $('toast').textContent = msg; setTimeout(() => { $('toast').textContent = ''; }, 2500);
});
render();
}
