// Motor de cálculo: sin DOM, para poder probarlo con Node (ver test.js).
const SEASONS = ['Primavera', 'Verano', 'Otoño', 'Invierno', 'Invernadero'];
const SPEED = { speed: 0.10, dspeed: 0.25, hyper: 0.33 };
const QUAL = { basic: 1, quality: 2, deluxe: 3 };

// Etapa mínima en la que se consigue la semilla: 1 Pierre y festivales, 2 desierto y año 2, 3 todo.
function stageOf(c) {
  if (c.id === '498') return 1;
  if (/año 2|^Oasis/.test(c.src)) return 2;
  if (/^Pierre|^Festival/.test(c.src)) return 1;
  return 3;
}

// Días hasta madurar. Reproduce el reparto por fases que hace el juego.
function growDays(c, o) {
  const ph = c.ph.slice();
  const total = ph.reduce((a, b) => a + b, 0);
  const speed = (SPEED[o.fert] || 0) + (o.prof === 'agri' ? 0.10 : 0);
  let cut = Math.ceil(total * speed - 1e-9);
  for (let pass = 0; cut > 0 && pass < 3; pass++) {
    for (let i = 0; i < ph.length && cut > 0; i++) {
      if ((i > 0 || ph[i] > 1) && ph[i] > 0) { ph[i]--; cut--; }
    }
  }
  return ph.reduce((a, b) => a + b, 0);
}

// Probabilidad de cada calidad según nivel de agricultura y abono.
function qualityOdds(level, fert) {
  const q = QUAL[fert] || 0;
  const gold = 0.2 * (level / 10) + 0.2 * q * ((level + 2) / 12) + 0.01;
  const silver = Math.min(0.75, gold * 2);
  const ir = q >= 3 ? gold / 2 : 0;
  const g = (1 - ir) * Math.min(1, gold);
  const s = (1 - ir - g) * silver;
  return { ir, g, s, n: 1 - ir - g - s };
}

const tillerOk = c => 'fvl'.includes(c.t);

function processed(c, mode, prof) {
  const art = prof === 'artisan' ? 1.4 : 1;
  if (mode === 'keg') {
    if (c.keg) return { v: c.keg[0] * art, name: c.keg[1], days: c.keg[2] };
    if (c.t === 'f') return { v: c.p * 3 * art, name: 'Vino', days: 7 };
    if (c.t === 'v') return { v: Math.floor(c.p * 2.25) * art, name: 'Zumo', days: 4 };
  }
  if (mode === 'jar') {
    if (c.t === 'f') return { v: (c.p * 2 + 50) * art, name: 'Mermelada', days: 3 };
    if (c.t === 'v') return { v: (c.p * 2 + 50) * art, name: 'Encurtido', days: 3 };
  }
  if (mode === 'dry' && c.t === 'f') {
    if (c.id === '301') return { v: 600 / 5 * art, name: 'Pasas (lote de 5)', days: 1 };
    return { v: (c.p * 7.5 + 25) / 5 * art, name: 'Fruta seca (lote de 5)', days: 1 };
  }
  return null;
}

// Valor de una cosecha de una casilla y a qué se destina.
function harvestValue(c, o) {
  const till = o.prof !== 'none' && tillerOk(c) ? 1.1 : 1;
  const od = c.id === '498' ? { ir: 0, g: 0, s: 0, n: 1 } : qualityOdds(o.level, o.fert);
  const price = m => Math.floor(c.p * m) * till;
  const units = c.n + c.x / (1 - c.x);
  const first = od.n * price(1) + od.s * price(1.25) + od.g * price(1.5) + od.ir * price(2);
  const raw = { v: first + (units - 1) * price(1), name: 'Fresco', days: 0, units, mode: 'raw' };
  const opt = m => { const p = processed(c, m, o.prof); return p && { ...p, unit: p.v, v: p.v * units, units, mode: m }; };
  if (o.sell === 'raw') return raw;
  if (o.sell !== 'best') return opt(o.sell) || raw;
  return ['keg', 'jar', 'dry'].map(opt).filter(Boolean).concat(raw).sort((a, b) => b.v - a.v)[0];
}

// Simula una casilla. Devuelve null si no da tiempo a cosechar.
// oneSeason: corta al final de la estación aunque el cultivo siga vivo en la siguiente.
function simulate(c, o, oneSeason) {
  const g = growDays(c, o);
  let start = o.day, avail, sow = o.day;
  if (o.season === 4) { avail = 112; start = sow = 0; }
  else {
    if (c.indoor || !c.s.includes(o.season)) return null;
    if (c.id === '745' && o.stage === 1) sow = Math.max(sow, 13); // las semillas se compran ese día
    let end = 28;
    if (!oneSeason && (c.re || sow + g > 28)) for (let s = o.season + 1; s < 4 && c.s.includes(s); s++) end += 28;
    avail = end - sow;
  }
  if (avail < g) return null;
  const days = [];
  if (c.re) for (let d = g; d <= avail; d += c.re) days.push(sow + d);
  else for (let d = g; d <= avail; d += g) days.push(sow + d);
  const seeds = c.re ? 1 : days.length;
  const hv = harvestValue(c, o);
  const seedCost = c.cost * seeds;
  const income = hv.v * days.length;
  const profit = income - seedCost - o.fcost;
  return { c, g, sow, days, seeds, hv, seedCost, income, profit, span: avail + sow - start, perDay: profit / (avail + sow - start) };
}

// Último día en que se puede sembrar y cosechar al menos una vez antes de que acabe la estación.
function lastSow(c, season, o) {
  if (season === 4 || c.indoor || !c.s.includes(season)) return null;
  let end = 28;
  for (let s = season + 1; s < 4 && c.s.includes(s); s++) end += 28;
  const d = end - growDays(c, o);
  return d < 1 ? null : Math.min(28, d);
}

// Semillas que solo se consiguen de una en una: se listan, pero no se recomiendan para un campo entero.
const scarce = c => c.id === 'Gold_Carrot_Seed' || c.id === '347';

function available(crops, o) {
  return crops.filter(c => (o.sve || !c.sve) && stageOf(c) <= o.stage);
}
function rank(crops, o, oneSeason) {
  return available(crops, o).map(c => simulate(c, o, oneSeason)).filter(Boolean).sort((a, b) => b.perDay - a.perDay);
}

if (typeof module !== 'undefined') module.exports = { stageOf, growDays, qualityOdds, processed, harvestValue, simulate, lastSow, scarce, available, rank };
