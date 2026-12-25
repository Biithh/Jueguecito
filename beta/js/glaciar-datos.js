'use strict';
// =============================================================== «Rompe el glaciar»: números y árbol de mejoras (25-12-2026)
// Modo incremental por capas. Aquí solo hay datos y cuentas (sirve también para herramientas/glaciar-sim.js, que juega sola para ajustar el ritmo):
//   · la capa d tiene trozos de vida ~12·Q^(d-1); cada trozo da su vida/10 en gotas (Glaciar.vida, Glaciar.hexas)
//   · N = árbol de mejoras (se paga con gotas y se pierde al reiniciar); E = árbol de los copos (para siempre)
//   · S = partida: { d capa, max, g gotas, n: {mejora: nivel}, e: {copo: nivel}, c copos… }
const Glaciar = (() => {
  const { min, max, floor, pow, sqrt } = Math, Q = 2, BASE = 117;   // BASE: daño por segundo «normal» de cualquier personaje antes de las mejoras
  // ---------------- ramas: color de la rama y nombre
  const RAMAS = { f: ['#fb7185', 'Golpe'], r: ['#fbbf24', 'Ritmo'], g: ['#38bdf8', 'Gotas'], n: ['#fb923c', 'Explosiones'], i: ['#2dd4bf', 'Ingenios'], a: ['#4ade80', 'Equipo'], c: ['#c084fc', 'Caída'] };
  // ---------------- mejoras: id: [rama, nombre, dibujo, x, y, de quién cuelga (id:nivel), tope, precio, sube, texto(nivel)]
  const pc = (v, s = '+', d = 0) => s + +(v * 100).toFixed(d) + ' %', por = v => '×' + (v < 10 ? (Math.round(v * 100) / 100).toString().replace('.', ',') : fmt(v));
  const N = {
    fuerza: ['f', 'Fuerza', 'fuerza', 0, -1.15, '', 999, 15, 1.6, 'Rompes más fuerte.', L => por(pow(1.18, L))],
    critico: ['f', 'Ojo de cantero', 'critico', -.62, -2, 'fuerza:3', 10, 600, 2.3, 'Algunos golpes dan justo en la veta y hacen el triple.', L => pc(L * .03, '')],
    onda: ['f', 'Onda de choque', 'onda', .62, -2, 'fuerza:4', 8, 4e3, 3, 'Cada golpe agrieta también los trozos de al lado.', L => pc(L * .08, '')],
    dcrit: ['f', 'Veta profunda', 'dcrit', -1.05, -2.95, 'critico:4', 10, 1e5, 2.9, 'Los golpes en la veta hacen aún más daño.', L => por(3 + L * .75)],
    remate: ['f', 'Punto débil', 'remate', 0, -2.95, 'critico:2,onda:2', 6, 4e4, 4, 'Los trozos a punto de romperse se rompen solos.', L => 'por debajo del ' + pc(L * .05, '')],
    titan: ['f', 'Golpe titánico', 'titan', 1.05, -2.95, 'onda:3', 10, 1.5e6, 3.2, 'Uno de cada 12 golpes sacude todo a su alrededor.', L => L ? por(4 + L) : 'nada'],
    furia: ['f', 'Sangre caliente', 'furia', 0, -3.95, 'remate:3', 8, 5e8, 5, 'Cada punto de combo te da más fuerza (hasta 100).', L => pc(L * .005, '+').replace('0 %', '0 %') + ' por punto'],

    rapidez: ['r', 'Rapidez', 'rapidez', -1.1, -.62, 'fuerza:1', 12, 250, 2.3, 'Atacas más deprisa.', L => pc(L * .06)],
    botas: ['r', 'Crampones', 'botas', -2.02, -1.12, 'rapidez:1', 8, 150, 2.2, 'Te mueves más deprisa.', L => pc(L * .05)],
    recarga: ['r', 'Recarga', 'recarga', -2.1, -.3, 'rapidez:3', 10, 2e3, 2.6, 'La habilidad y la C vuelven antes.', L => pc(1 - pow(.94, L), '−')],
    ulti: ['r', 'Rabia contenida', 'ulti', -3.1, -.55, 'recarga:2', 10, 2e4, 2.6, 'La ulti se carga antes.', L => pc(L * .15)],
    combo: ['r', 'Buen ritmo', 'combo', -2.95, -1.4, 'botas:2', 6, 1500, 2.5, 'Tienes más tiempo para seguir el combo.', L => (1.5 + L * .3).toFixed(1).replace('.', ',') + ' s'],
    combote: ['r', 'Racha sin fin', 'combote', -3.7, -2.05, 'combo:3', 10, 1e5, 3, 'El combo multiplica más las gotas.', L => 'hasta ' + por(2 + L * .3)],

    caudal: ['g', 'Caudal', 'caudal', 1.1, -.62, 'fuerza:1', 60, 40, 1.9, 'Cada trozo da más gotas.', L => por(1 + L * .15)],
    oro: ['g', 'Vetas de oro', 'oro', 2.05, -1.12, 'caudal:2', 10, 1200, 2.4, 'Más trozos llevan oro dentro.', L => pc(.01 + L * .006, '').replace('.', ',')],
    pepitas: ['g', 'Pepitas gordas', 'pepitas', 3, -1.4, 'oro:3', 15, 2e4, 2.3, 'El oro vale más.', L => por(10 * (1 + L * .4))],
    sonar: ['g', 'Sónar', 'sonar', 2.1, -.28, 'caudal:4', 1, 3e3, 1, 'Ves lo que hay escondido en toda la capa.', L => L ? 'encendido' : 'apagado'],
    cofres: ['g', 'Olfato', 'cofres', 3.1, -.5, 'sonar:1', 4, 1e5, 15, 'Un cofre más escondido en cada capa.', L => '+' + L],
    ahorro: ['g', 'Hucha', 'ahorro', 3.8, -2, 'pepitas:4', 10, 2e6, 3.4, 'Al caer de capa, tus gotas ahorradas crecen.', L => pc(L * .02)],

    nucleo: ['n', 'Núcleos', 'nucleo', 1.15, .62, 'fuerza:3', 10, 1500, 2.4, 'Más trozos llevan un núcleo que explota.', L => pc(.01 + L * .003, '', 1).replace('.', ',')],
    potencia: ['n', 'Pólvora', 'potencia', 2.1, .5, 'nucleo:2', 25, 8e3, 2.4, 'Las explosiones pegan más.', L => por(1 + L * .15)],
    radio: ['n', 'Onda expansiva', 'radio', 2, 1.35, 'nucleo:3', 10, 3e4, 2.6, 'Las explosiones llegan más lejos.', L => pc(L * .05)],
    metralla: ['n', 'Metralla', 'metralla', 3.05, .95, 'potencia:3,radio:2', 6, 8e5, 4.5, 'Cada explosión lanza bolas de fuego a otros trozos.', L => L + (L === 1 ? ' bola' : ' bolas')],
    meteoro: ['n', 'Meteoritos', 'meteoro', 3.95, 1.4, 'metralla:2', 15, 6e7, 3, 'Cae un meteorito del cielo cada pocos segundos.', L => L ? 'cada ' + (16 - L * .7).toFixed(1).replace('.', ',') + ' s' : 'nada'],

    picos: ['i', 'Picos en órbita', 'picos', 0, 1.15, 'fuerza:2', 6, 400, 6, 'Un pico más gira a tu alrededor y va picando solo.', L => L + (L === 1 ? ' pico' : ' picos')],
    filo: ['i', 'Acero templado', 'filo', -.68, 2, 'picos:2', 20, 1e4, 2.2, 'Los picos pegan más.', L => por(1 + L * .3)],
    bola: ['i', 'Bola rompehielos', 'bola', .68, 2, 'picos:2', 4, 1.2e5, 40, 'Una bola de acero con pinchos rebota por toda la capa.', L => L + (L === 1 ? ' bola' : ' bolas')],
    ingenieria: ['i', 'Ingeniería', 'ingenieria', 0, 2.75, 'filo:3,bola:1', 40, 4e5, 2.4, 'Todos los ingenios pegan más.', L => por(1 + L * .2)],
    dron: ['i', 'Drones taladro', 'dron', -.95, 3.35, 'ingenieria:2', 6, 4e6, 8, 'Un dron más busca hielo y lo perfora.', L => L + (L === 1 ? ' dron' : ' drones')],
    lente: ['i', 'Lente solar', 'lente', .95, 3.35, 'ingenieria:4', 10, 1e8, 3.4, 'Un rayo de sol gigante barre la capa cada 9 segundos.', L => L ? por(L) : 'nada'],
    tormenta: ['i', 'Tormenta', 'tormenta', 0, 3.95, 'dron:2,lente:2', 10, 1e10, 3.6, 'Los rayos saltan de trozo en trozo sin parar.', L => L ? 3 + L * 2 + ' trozos' : 'nada'],

    impacto: ['c', 'Aterrizaje', 'impacto', -1.15, .62, 'fuerza:2', 10, 800, 2.3, 'Al caer a otra capa, revientas el hielo de alrededor.', L => 'radio ' + (45 + 9 * L)],
    derrumbe: ['c', 'Derrumbe', 'derrumbe', -2.1, .45, 'impacto:2', 6, 1e4, 5, 'El suelo cede antes: rompe menos hielo para caer.', L => 'con el ' + pc(.92 - L * .05, '')],
    vertigo: ['c', 'Vértigo', 'vertigo', -3.05, .35, 'derrumbe:3', 5, 5e7, 12, 'Si vas sobrado de fuerza, caes varias capas de golpe.', L => 'hasta ' + (1 + L)],

    h0: ['a', 'Escopetera', 'escopetera', -1.9, 1.35, 'impacto:1', 999, 500, 1.2],
    h1: ['a', 'Steve', 'minero', -2.85, 1.35, 'h0:3', 999, 2e4, 1.2],
    h2: ['a', 'Thor', 'tronador', -3.75, 1.2, 'h1:3', 999, 1e6, 1.2],
    h3: ['a', 'Hulk', 'verde', -4.6, 1.65, 'h2:3', 999, 5e7, 1.2],
    h4: ['a', 'Kai', 'kai', -4.6, 2.55, 'h3:3', 999, 2.5e9, 1.2],
    h5: ['a', 'Gurren Lagann', 'taladro', -3.75, 3, 'h4:3', 999, 1.2e11, 1.2],
    h6: ['a', 'Vegeta', 'vegeta', -2.85, 3.15, 'h5:3', 999, 6e12, 1.2],
    h7: ['a', 'Godzilla', 'kaiju', -1.95, 3.4, 'h6:3', 999, 3e14, 1.2],
    equipo: ['a', 'Trabajo en equipo', 'equipo', -2.7, 2.25, 'h1:5', 40, 2e5, 2.5, 'Todos tus ayudantes rompen más.', L => por(1 + L * .15)],
  };
  // ---------------- ayudantes: qué hacen y cuánto rompe cada nivel por segundo
  const AYU = [['Aliento de dragón', 'cone'], ['Pico de diamante', 'pick'], ['Rayos del trueno', 'bolt'], ['Puñetazos sísmicos', 'smash'], ['Spinjitzu de fuego', 'spin'], ['Taladro espiral', 'drill'], ['Final Flash', 'beam'], ['Rayo atómico', 'atomic']];
  const HITOS = [10, 25, 50, 75, 100, 150, 200, 300, 400], hito = n => { let m = 1; for (const k of HITOS) if (n >= k) m *= 1.35; return m; };
  // ---------------- árbol de los copos eternos: id: [nombre, dibujo, x, y, de quién cuelga, tope, precio, sube, texto, valor]
  const E = {
    ef: ['Fuerza eterna', 'ef', 0, -1.1, '', 99, 3, 1.42, 'Rompes más fuerte en todas las partidas.', L => por(pow(1.6, L))],
    eg: ['Caudal eterno', 'eg', 1.05, -.3, '', 99, 3, 1.42, 'Más gotas en todas las partidas.', L => por(pow(1.5, L))],
    mochila: ['Mochila', 'mochila', -1.05, -.3, '', 10, 4, 1.6, 'Empiezas con Fuerza, Rapidez y Caudal ya subidos.', L => 'nivel ' + L * 3],
    ascensor: ['Ascensor', 'ascensor', .65, .9, '', 20, 6, 1.35, 'Empiezas varias capas más abajo.', L => 'capa ' + (1 + L * 3)],
    auto: ['Capataz', 'auto', -.65, .9, '', 1, 10, 1, 'Compra solo lo que mejor sale. Se enciende y se apaga en el árbol.', L => L ? 'contratado' : 'sin contratar'],
    ea: ['Equipo eterno', 'ea', -1.6, 1.4, 'auto:1', 30, 5, 1.45, 'Tus ayudantes rompen mucho más.', L => por(pow(2, L))],
    ei: ['Ingenios eternos', 'ei', 1.6, 1.4, 'ascensor:1', 30, 5, 1.45, 'Tus ingenios pegan mucho más.', L => por(pow(1.8, L))],
    suerte: ['Suerte de minero', 'suerte', 2.1, -.75, 'eg:2', 4, 9, 1.8, 'Salen más núcleos y más vetas de oro.', L => pc(L * .25)],
    racha: ['Racha helada', 'racha', -2.1, -.75, 'mochila:1', 5, 8, 1.7, 'El combo no se pierde al caer y empieza más alto.', L => 'desde ×' + L * 10],
    copon: ['Copos dobles', 'copon', 0, -2.1, 'ef:3', 10, 14, 1.6, 'Ganas más copos al reiniciar.', L => pc(L * .25)],
    furor: ['Ulti desatada', 'furor', 1.1, -1.75, 'ef:2', 5, 9, 1.7, 'La habilidad, la C y la ulti pegan más.', L => pc(L * .4)],
    sueno: ['Turno de noche', 'sueno', -1.1, -1.75, 'ef:1', 4, 6, 1.7, 'Tu equipo rompe más mientras no juegas.', L => pc(.5 + L * .125, '') + ' · ' + (8 + L * 4) + ' h'],
  };
  const lv = (S, k) => S.n[k] | 0, le = (S, k) => S.e[k] | 0;
  const vida = d => 12 * pow(Q, d - 1), trozos = d => d % 10 ? min(430, 130 + 46 * d) : 380, esJefe = d => d % 10 === 0, reino = d => floor((d - 1) / 10) % 5, vuelta = d => floor((d - 1) / 50);
  const vidaJefe = d => vida(d) * 620;
  const precio = (S, k, q = 1) => { const n = N[k], L = lv(S, k), r = n[8], c = n[7] * pow(r, L); return r === 1 ? c * q : c * (pow(r, q) - 1) / (r - 1); };
  const precioE = (S, k) => { const e = E[k]; return Math.ceil(e[6] * pow(e[7], le(S, k))); };
  const cumple = (S, r, f = lv) => !r || r.split(',').some(q => { const [k, v] = q.split(':'); return f(S, k) >= +v; });
  const abierta = (S, k) => lv(S, k) > 0 || cumple(S, N[k][5]), abiertaE = (S, k) => le(S, k) > 0 || cumple(S, E[k][4], le);
  // ---------------- lo que vale todo ahora mismo
  const col = (S, t) => (S.col && S.col[t]) || 0;   // lo que hay en la colección (para siempre)
  const fuerza = S => pow(1.18, lv(S, 'fuerza')) * pow(1.6, le(S, 'ef')) * pow(1.12, col(S, 'gem')) * pow(1.3, col(S, 'tro'));
  const gotas = S => (1 + .15 * lv(S, 'caudal')) * pow(1.5, le(S, 'eg')) * (1 + .04 * col(S, 'page')) * (1 + .08 * col(S, 'peng'));
  const ingenio = S => (1 + .2 * lv(S, 'ingenieria')) * pow(1.8, le(S, 'ei')), equipo = S => (1 + .15 * lv(S, 'equipo')) * pow(2, le(S, 'ea'));
  const ayuda = (S, i) => { const n = lv(S, 'h' + i); return n ? BASE * fuerza(S) * equipo(S) * (.05 + .035 * i) * sqrt(n) * hito(n) : 0; }, amigo = S => BASE * .22 * fuerza(S) * (1 + .1 * lv(S, 'equipo')) * pow(1.25, le(S, 'ea'));
  const derrumbe = S => .92 - .05 * lv(S, 'derrumbe'), pNuc = S => (.01 + .003 * lv(S, 'nucleo')) * (1 + .25 * le(S, 'suerte')), pOro = S => (.01 + .006 * lv(S, 'oro')) * (1 + .25 * le(S, 'suerte')), oro = S => 10 * (1 + .4 * lv(S, 'pepitas'));
  const copos = (S, d = S.max) => d < 10 ? 0 : floor(pow(d - 6, 1.45) * (1 + .25 * le(S, 'copon')));
  const polvora = S => 1 + .15 * lv(S, 'potencia');
  // golpes por segundo «normales» de cada ingenio, en segundos de tu fuerza
  const pico = S => .13 * (1 + .3 * lv(S, 'filo')), pBola = .45, pDron = .3, pLente = S => 1.6 * lv(S, 'lente'), pMet = S => 3 * (1 + .15 * lv(S, 'meteoro')) * polvora(S), pTor = S => .1 + .02 * lv(S, 'tormenta');
  function fmt(n) {
    if (!isFinite(n)) return '∞'; if (n < 1000) return (n < 10 && n % 1 > .05 ? n.toFixed(1) : floor(n + 1e-9).toString()).replace('.', ',');
    const U = ['K', 'M', 'mil M', 'B', 'mil B', 'T', 'mil T', 'C', 'mil C', 'Q', 'mil Q', 'S', 'mil S']; let i = floor(Math.log10(n) / 3 + 1e-9), x = n / pow(1000, i); if (x >= 999.5) { x /= 1000; i++; } if (i > U.length) return n.toExponential(2).replace('e+', 'e').replace('.', ',');
    return (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2)).replace('.', ',') + ' ' + U[i - 1];
  }
  const nueva = () => ({ v: 4, d: 1, max: 1, mej: 1, g: 0, tot: 0, n: {}, e: {}, c: 0, ct: 0, era: 0, col: {}, vis: {}, char: '', t: 0, tt: 0, hit: 0, best: 0, last: Date.now(), hr: 0, auto: 1, seed: 1 });
  return { Q, BASE, RAMAS, N, E, AYU, HITOS, hito, lv, le, vida, trozos, esJefe, reino, vuelta, vidaJefe, precio, precioE, abierta, abiertaE, fuerza, gotas, ingenio, equipo, ayuda, amigo, derrumbe, pNuc, pOro, oro, copos, polvora, pico, pBola, pDron, pLente, pMet, pTor, fmt, nueva, por, pc };
})();
if (typeof module !== 'undefined') module.exports = Glaciar;
