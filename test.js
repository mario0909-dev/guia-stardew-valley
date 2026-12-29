// node test.js — comprueba el motor con casos conocidos del juego.
const fs = require('fs'), assert = require('assert');
const CROPS = new Function(fs.readFileSync(__dirname + '/data.js', 'utf8') + ';return CROPS')();
const K = require('./calc.js');
const by = n => CROPS.find(c => c.es === n);
const base = { season: 0, day: 1, sve: 1, stage: 3, sell: 'raw', prof: 'none', fert: 'none', level: 0, fcost: 0 };
const sim = (n, x) => K.simulate(by(n), { ...base, ...x });
const eq = (a, b, m) => assert.deepStrictEqual(a, b, m);

eq(sim('Fresa', { day: 13 }).days, [21, 25], 'fresa tras el festival');
eq(sim('Fresa', { stage: 1 }).days, [21, 25], 'fresa: no se puede sembrar antes del 13 el primer año');
eq(sim('Fresa').days.length, 5);
eq(sim('Arándano', { season: 1 }).days, [14, 18, 22, 26]);
eq(sim('Arándano rojo', { season: 2 }).days, [8, 13, 18, 23, 28]);
eq(sim('Carambola', { season: 1 }).days, [14, 27]);
eq(sim('Fruta monstruosa', { season: 1 }).days, [26]);
eq(sim('Raíz del vacío', { season: 3 }).days, [9, 17, 25]);
eq(sim('Boniato', { season: 2 }).days, [13, 25]);
eq(sim('Seta monstruosa', { season: 2 }).days, [14, 27]);
eq(sim('Maíz', { season: 1 }).days.length, 11);
eq(sim('Coliflor', { day: 17 }), null);
eq(sim('Cactus'), null);
for (const [n, s, d] of [['Coliflor', 0, 16], ['Patata', 0, 22], ['Col rizada', 0, 22], ['Melón', 1, 16], ['Carambola', 1, 15], ['Arándano', 1, 15], ['Calabaza', 2, 15], ['Ñame', 2, 18], ['Fruta monstruosa', 1, 3]]) eq(K.lastSow(by(n), s, base), d, n);
const o = { ...base, fert: 'speed' };
eq(K.growDays(by('Fresa'), o), 7);
eq(K.growDays(by('Carambola'), { ...base, fert: 'dspeed' }), 9);
eq(K.processed(by('Carambola'), 'keg', 'artisan').v, 3150);
eq(Math.round(K.processed(by('Fruta ancestral'), 'keg', 'artisan').v), 2310);
eq(K.processed(by('Raíz del vacío'), 'keg', 'none').v, 528);
eq(K.processed(by('Fruta monstruosa'), 'keg', 'none').v, 4575);
eq(K.processed(by('Baya de gema dulce'), 'keg', 'none'), null);
for (const l of [0, 5, 10]) for (const f of ['none', 'deluxe']) { const q = K.qualityOdds(l, f); assert(Math.abs(q.ir + q.g + q.s + q.n - 1) < 1e-9 && Math.min(q.ir, q.g, q.s, q.n) >= 0); }
for (let season = 0; season < 5; season++) for (let day = 1; day <= 28; day++) for (const sell of ['raw', 'best', 'keg', 'jar', 'dry']) for (const r of K.rank(CROPS, { ...base, season, day, sell })) assert(Number.isFinite(r.perDay) && r.days.length > 0, r.c.es);
// Centro Cívico: todos los lotes tienen nombre, premio, objetos con ficha e icono, y se pueden completar.
const C = new Function(['bundles.js', 'items.js'].map(f => fs.readFileSync(__dirname + '/' + f, 'utf8')).join('\n') + ';return {BUNDLES,ITEMS,BNAMES,ROOMS,REWARDS,BCOLORS}')();
const { ICONS } = require('./icons.js');
for (const m of ['base', 'sve', 'hard']) {
  eq(C.BUNDLES[m].filter(b => b[0] !== 36).length, 30, m);
  eq(new Set(C.BUNDLES[m].map(b => b[0])).size, 31, m);
  for (const b of C.BUNDLES[m]) {
    assert(C.BNAMES[b[0]] && C.ROOMS.some(r => r[0] === b[1]) && C.BCOLORS[b[4]], 'lote ' + b[0]);
    assert(!b[2] || C.REWARDS[b[2]], 'premio ' + b[2]);
    assert(b[5] >= 1 && b[5] <= b[6].length, 'objetos del lote ' + b[0]);
    for (const [id] of b[6]) { const t = C.ITEMS[id]; assert(t && /^[0-3]*$/.test(t[1]) && ICONS[t[3] || id], 'objeto ' + id); }
  }
}
// Los cultivos de los lotes: su estación coincide con la de la calculadora.
for (const id in C.ITEMS) { const t = C.ITEMS[id], c = t[3] && CROPS.find(c => c.id === String(t[3])); if (c && id !== '398') eq(t[1], c.s.join(''), t[0]); }
for (const c of CROPS) assert(ICONS[c.id], 'icono de ' + c.es);
console.log('Todo correcto:', CROPS.length, 'cultivos');
for (const s of [0, 1, 2, 3, 4]) for (const [stage, sell, prof] of [[1, 'raw', 'none'], [2, 'raw', 'none'], [3, 'raw', 'none'], [3, 'best', 'artisan']]) console.log(s, stage, sell, K.rank(CROPS, { ...base, season: s, stage, sell, prof }).slice(0, 5).map(r => `${r.c.es} ${r.perDay.toFixed(1)}`).join(', '));
