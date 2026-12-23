'use strict';
// =============================================================== estilo de las fichas (beta): el mismo para todos los personajes
// Las fichas de antes (figuras.js, retratos.js, taller.js, elenco-caras.js) se pintan con el estilo de las tandas nuevas: colores planos
// con una sombra recortada en vez de degradados, puños con nudillos, antebrazos con manga y contorno #110e1b.
//   tinta(a, b, luz)   → relleno por facetas (lo devuelven grad(), lit() y enamel()); tr/p/path/el/ball/hrect saben pintarlo
//   puno(color, r)     → puño visto desde arriba en (0,0), nudillos hacia +Y
//   brazo(x0,y0,x1,y1,w,tela,puño)  → antebrazo entre el hombro y la mano
const Estilo = (() => {
  const K = '#110e1b', { min, max, abs, sqrt, hypot, atan2 } = Math;
  const nums = c => { if (typeof c !== 'string') return null; if (/^#[0-9a-f]{3}$/i.test(c)) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; const m = /^#([0-9a-f]{6})/i.exec(c); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const mezclas = new Map();
  function mix(a, b, k) { const q = a + b + k; let r = mezclas.get(q); if (r) return r; const x = nums(a), y = nums(b); r = !x || !y ? a : '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); if (mezclas.size > 6000) mezclas.clear(); mezclas.set(q, r); return r; }
  const claro = c => { const n = nums(c); return n ? (n[0] * .3 + n[1] * .59 + n[2] * .11) / 255 : .5; };
  class Tinta { constructor(a, b, luz) { this.base = a; this.sombra = b; this.luz = luz; } toString() { return this.base; } }
  const tintas = new Map();
  // a: color; b: el que tenía el degradado por abajo; luz: canto iluminado (opcional)
  function tinta(a, b, luz) {
    if (a instanceof Tinta) a = a.base; if (b instanceof Tinta) b = b.sombra; const q = a + '|' + b + '|' + (luz || ''); let r = tintas.get(q); if (r) return r;
    const base = mix(a, b, .14), s = claro(b) < .16 ? mix(a, b, claro(a) > .6 ? .4 : .5) : mix(a, b, .8); r = new Tinta(base, s, luz || null);
    if (tintas.size > 3000) tintas.clear(); tintas.set(q, r); return r;
  }
  const es = f => f instanceof Tinta, color = f => f instanceof Tinta ? f.base : f;
  // tamaño de un trazo «M0 0L…» para saber cuánta sombra le cabe
  const cajas = new Map();
  function caja(d) {
    let r = cajas.get(d); if (r) return r; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, x = 0, y = 0, c = '', i = 0; const t = String(d).match(/[a-zA-Z]|-?(?:\d*\.)?\d+/g) || [], ve = () => { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); };
    while (i < t.length) { if (/[a-zA-Z]/.test(t[i])) { c = t[i++]; if (c === 'Z' || c === 'z') continue; } const R = c >= 'a', k = c.toUpperCase(); if (k === 'H') x = (R ? x : 0) + +t[i++]; else if (k === 'V') y = (R ? y : 0) + +t[i++]; else if (k === 'A') { i += 5; x = (R ? x : 0) + +t[i++]; y = (R ? y : 0) + +t[i++]; } else { const n = k === 'Q' ? 2 : k === 'C' ? 3 : 1, ox = R ? x : 0, oy = R ? y : 0; for (let j = 0; j < n; j++) { x = ox + +t[i++]; y = oy + +t[i++]; ve(); } } if (x === x && y === y) ve(); else { x = y = 0; } }
    r = [x1 - x0, y1 - y0]; if (cajas.size > 6000) cajas.clear(); cajas.set(d, r); return r;
  }
  const poco = () => typeof OPT !== 'undefined' && OPT.fx === 'bajo';
  // planos de cada punta (mechones, cuernos, picos de capa, hojas): el lado de la luz más claro y el otro en sombra, como en las tandas nuevas
  const puntas = new Map();
  function contornos(d) {   // «M0 0Q…» → listas de puntos [x, y, vértice]
    const t = String(d).match(/[a-zA-Z]|-?(?:\d*\.)?\d+/g) || [], R = []; let i = 0, c = '', x = 0, y = 0, q = null; const n = () => +t[i++], pon = (a, b, v) => { if (q) q.push([a, b, v]); };
    while (i < t.length) {
      if (/[a-zA-Z]/.test(t[i])) { c = t[i++]; if (c === 'Z' || c === 'z') { if (q) q.z = 1; continue; } }
      const r = c >= 'a', k = c.toUpperCase(), ox = r ? x : 0, oy = r ? y : 0;
      if (k === 'M') { x = ox + n(); y = oy + n(); R.push(q = [[x, y, 1]]); c = r ? 'l' : 'L'; }
      else if (k === 'L' || k === 'T') { x = ox + n(); y = oy + n(); pon(x, y, 1); }
      else if (k === 'H') { x = ox + n(); pon(x, y, 1); } else if (k === 'V') { y = oy + n(); pon(x, y, 1); }
      else if (k === 'Q' || k === 'S') { const a = ox + n(), b = oy + n(), u = ox + n(), v = oy + n(); for (const f of [.3, .7]) { const m = 1 - f; pon(m * m * x + 2 * m * f * a + f * f * u, m * m * y + 2 * m * f * b + f * f * v, 0); } x = u; y = v; pon(x, y, 1); }
      else if (k === 'C') { const a = ox + n(), b = oy + n(), e = ox + n(), h = oy + n(), u = ox + n(), v = oy + n(); for (const f of [.25, .5, .75]) { const m = 1 - f; pon(m ** 3 * x + 3 * m * m * f * a + 3 * m * f * f * e + f ** 3 * u, m ** 3 * y + 3 * m * m * f * b + 3 * m * f * f * h + f ** 3 * v, 0); } x = u; y = v; pon(x, y, 1); }
      else if (k === 'A') { i += 5; x = ox + n(); y = oy + n(); pon(x, y, 1); } else i++;
    }
    return R;
  }
  function planos(d) {
    let r = puntas.get(d); if (r !== undefined) return r; let osc = '', luz = ''; const F = v => v.toFixed(2);
    for (const q of contornos(d)) {
      if (!q.z || q.length < 3) continue; const n = q.length; let A = 0; for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const G = A > 0 ? 1 : -1; if (abs(A) < 24) continue;
      for (let i = 0; i < n; i++) {
        const T = q[i]; if (!T[2]) continue; const a = q[(i + n - 1) % n], b = q[(i + 1) % n], ax = a[0] - T[0], ay = a[1] - T[1], bx = b[0] - T[0], by = b[1] - T[1], la = hypot(ax, ay), lb = hypot(bx, by); if (min(la, lb) < 3.4) continue;
        const z = (ax * by - ay * bx) * -G, ang = atan2(abs(ax * by - ay * bx), ax * bx + ay * by); if (z <= 0 || ang > 1.32) continue;   // solo las puntas hacia fuera y afiladas
        const L = min(la, lb, 17), a2 = [T[0] + ax / la * L, T[1] + ay / la * L], b2 = [T[0] + bx / lb * L, T[1] + by / lb * L], m = [(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2], e = [T[0] + (m[0] - T[0]) * 1.22, T[1] + (m[1] - T[1]) * 1.22];
        const fuera = p => (p[0] - m[0]) * .62 + (p[1] - m[1]) * .78, o = fuera(a2) > fuera(b2) ? a2 : b2, c = o === a2 ? b2 : a2;   // luz arriba a la izquierda
        osc += `M${F(T[0])} ${F(T[1])}L${F(o[0])} ${F(o[1])}L${F(e[0])} ${F(e[1])}Z`;
        if (L > 6.5) { const g = [T[0] + (m[0] - T[0]) * .86, T[1] + (m[1] - T[1]) * .86], h = [c[0] + (m[0] - c[0]) * .3, c[1] + (m[1] - c[1]) * .3], w = [g[0] + (h[0] - g[0]) * .42, g[1] + (h[1] - g[1]) * .42]; luz += `M${F(T[0] + (m[0] - T[0]) * .16)} ${F(T[1] + (m[1] - T[1]) * .16)}L${F(h[0])} ${F(h[1])}L${F(w[0])} ${F(w[1])}Z`; }
      }
    }
    r = osc ? [new Path2D(osc), luz ? new Path2D(luz) : null] : null; if (puntas.size > 5000) puntas.clear(); puntas.set(d, r); return r;
  }
  // rellena un trazo guardado (Path2D) por facetas; d: su texto (para medirlo)
  function llena(g, p, f, d) {
    if (!es(f)) { g.fillStyle = f; g.fill(p); return; }
    const [w, h] = d ? caja(d) : [16, 16], m = min(w, h); if (m < 3.2 || poco()) { g.fillStyle = f.base; g.fill(p); return; }
    const k = min(2.7, m * .17), F = d ? planos(d) : null; g.fillStyle = f.sombra; g.fill(p); g.save(); g.clip(p); g.translate(-k * .95, -k * 1.05); g.fillStyle = f.base; g.fill(p); g.translate(k * .95, k * 1.05);
    if (F) { g.fillStyle = mix(f.base, f.sombra, .95); g.fill(F[0]); if (F[1]) { g.fillStyle = f.luz || mix(f.base, '#ffffff', claro(f.base) > .6 ? .55 : .3); g.fill(F[1]); } }
    g.restore();
  }
  function llenaOval(g, x, y, u, v, rot, f) {
    const t = Math.PI * 2; if (!es(f)) { g.beginPath(); g.ellipse(x, y, u, v, rot, 0, t); g.fillStyle = f; g.fill(); return; }
    const m = min(u, v); if (m < 1.8 || poco()) { g.beginPath(); g.ellipse(x, y, u, v, rot, 0, t); g.fillStyle = f.base; g.fill(); return; }
    const k = min(2.7, m * .3); g.beginPath(); g.ellipse(x, y, u, v, rot, 0, t); g.fillStyle = f.sombra; g.fill(); g.save(); g.clip(); g.beginPath(); g.ellipse(x - k * .95, y - k * 1.05, u, v, rot, 0, t); g.fillStyle = f.base; g.fill(); g.restore();
  }
  // ------------------------------------------------------------------ manos y brazos
  const guard = new Map(), T = d => { let p = guard.get(d); if (!p) guard.set(d, p = new Path2D(d)); return p; };
  const pon = (d, f, b, w) => { const g = ctx, p = T(d); if (f) { g.fillStyle = f; g.fill(p); } if (b) { g.strokeStyle = b; g.lineWidth = w; g.stroke(p); } };
  function tonos(c) { c = color(c); if (typeof c !== 'string' || !nums(c)) c = '#ffca9b'; const l = claro(c); return [c, mix(c, l > .55 ? '#8a3f3a' : '#07050f', l > .8 ? .27 : .36), mix(c, '#ffffff', l < .3 ? .28 : .58)]; }
  function puno(c, r) {
    const g = ctx, [m, b, h] = tonos(c), k = r / 5 * (.72 + .28 * B); g.save(); g.scale(k / A, k);   // el puño, a la medida del brazo
     g.lineCap = g.lineJoin = 'round';
    pon('M-5.4 -2Q-4.6 -6 0 -5.4L4.2 -4.4Q6.4 -2 5.4 3L3.4 5.4L-2 5.4L-5.2 2.4Z', m, K, 1.2 / k); pon('M4.2 -3.6L5.2 1.8L3.3 4.8H-3L1 2.2Z', b);
    pon('M-1.2 4.8V2.3M1.9 4.6V2.2', null, K, .72); g.save(); g.translate(-4.1, -.8); g.rotate(.45); g.beginPath(); g.ellipse(0, 0, 2.1, 2.9, 0, 0, 7); g.fillStyle = m; g.fill(); g.strokeStyle = K; g.lineWidth = .85; g.stroke(); g.restore(); pon('M-2 -3.3Q0 -4.9 3 -3.3', null, h, 1.05); g.restore();
  }
  function brazo(x0, y0, x1, y1, w, tela, puño) {
    const g = ctx, [m, b, h] = tonos(tela), L = hypot(x1 - x0, y1 - y0); if (L < 3) return; if (typeof Equipo !== 'undefined' && Equipo.tiene()) w = min(12.4, w * 1.2); w *= B / A; g.save(); g.translate(x0, y0); g.rotate(atan2(-(x1 - x0), y1 - y0)); g.lineCap = 'round'; g.lineJoin = 'round';
    const raya = (x, a, z, c, v) => { g.beginPath(); g.moveTo(x, a); g.lineTo(x, z); g.strokeStyle = c; g.lineWidth = v; g.stroke(); };
    raya(0, 0, L, K, w + 2.4); raya(0, 0, L, b, w); raya(-w * .11, 0, L, m, w * .78); raya(-w * .3, w * .2, L * .78, h, w * .15);
    if (typeof Equipo !== 'undefined' && Equipo.tiene()) { Equipo.dibuja(L, w); g.restore(); return; }
    if (puño && L > 7) { const [m2, b2, h2] = tonos(puño), y = L - w * .5, q = w * .62; g.fillStyle = m2; g.beginPath(); g.moveTo(-q, y - 4); g.lineTo(q, y - 4); g.lineTo(q * 1.12, y + 1.4); g.lineTo(-q * 1.12, y + 1.4); g.closePath(); g.fill(); g.fillStyle = b2; g.beginPath(); g.moveTo(q * .3, y - 4); g.lineTo(q, y - 4); g.lineTo(q * 1.12, y + 1.4); g.lineTo(q * .4, y + 1.4); g.closePath(); g.fill(); g.strokeStyle = h2; g.lineWidth = .8; g.beginPath(); g.moveTo(-q * .7, y - 2.7); g.lineTo(q * .2, y - 2.7); g.stroke(); g.strokeStyle = K; g.lineWidth = 1.05; g.beginPath(); g.moveTo(-q, y - 4); g.lineTo(q, y - 4); g.lineTo(q * 1.12, y + 1.4); g.lineTo(-q * 1.12, y + 1.4); g.closePath(); g.stroke(); }
    g.restore();
  }
  // cara de frente: cráneo redondo, pómulos y mandíbula en planos (radio 16, barbilla hacia +Y). Los de dibujos (testa 1) conservan la cara redonda.
  const FINA = new Set('escopetera rockera angel medusa atlas_0 atlas_3 atlas_5 atlas_7 mikasa yor bruja tormenta harley widow lara yorha marceline korra bayonetta chell rogue espina velocista mancha miku madeline frieren fern eleven jinx jett kiriko nobara maki power vi wonder chunli cazadora escudera nezuko toph gon killua psiquico prodigio harry aang megumi'.split(' '));
  function cara(g, c, id) {
    const [m, b, h] = es(c) ? [c.base, c.sombra, mix(c.base, '#ffffff', .4)] : tonos(c), f = FINA.has(id);
    const d = f ? 'M-16.1 -1A16.1 16.1 0 0 1 16.1 -1L15 6Q11.6 13 3.2 16.7H-3.2Q-11.6 13 -15 6Z' : 'M-16.2 -1A16.2 16.2 0 0 1 16.2 -1L15.2 7L10.6 13.4L5 16.8H-5L-10.6 13.4L-15.2 7Z', p = T(d);
    g.lineJoin = 'round'; g.fillStyle = m; g.fill(p); g.fillStyle = b; g.fill(T(f ? 'M12.4 0H16L15 6Q11.6 13 3.2 16.7H1.6Q9.8 11.4 11.6 5.6Z' : 'M12 0H16.2L15.2 7L10.6 13.4L5 16.8H1.6L9 11.6L11.4 6Z'));
    g.strokeStyle = h; g.lineWidth = 1.1; g.stroke(T(f ? 'M-13.4 6.4Q-11.4 10.6 -7.4 13.2' : 'M-13.4 7.2L-9.6 12.2L-6 14.4')); g.strokeStyle = K; g.lineWidth = 1.5; g.stroke(p);
  }
  // tamaño de cada ficha: los del Elenco (cuerpos de elenco-caras.js) van algo encogidos en su dibujo y se igualan aquí con el resto
  // proporción de la cabeza: 1 solo para los que son cabezones de verdad (dibujos, bolas, niños); los adultos .8 y los gigantes menos.
  // La cabeza se encoge hacia delante: la barbilla se queda donde estaba y por detrás asoman los hombros y la espalda.
  const TESTA = {}, testar = (k, ids) => { for (const i of ids.split(' ')) TESTA[i] = k; };
  testar(1, 'mono tinta centella caballerito chef jardinero saltarin gloton remolino conejo perrito gema esponja come rayo triplet topo bola gunter duo impostor isaac metaai claude chatgpt grok gemini copilot perplexity deepseek siri alexa huesos minero mancha caos doraemon psiquico vsupersonic vodyssey vfionna metaknight gengar dipper mabel morty agallas tomjerry walle eva stan kyle cartman kenny butters vherobrine');
  testar(.76, 'coloso golem eva01 optimus'); testar(.86, 'verde thanos broly vfixit vmark1 darkseid escanor heavy vdarkages');
  testar(.88, 'paladin paragon cole espartano demonio lobo guts akuma ganondorf spawn duende vvasto vheroe charizard vsimbionte vreythor');
  testar(1, 'vcaliz skellington aventurero arrendajo mapache omni aang frieren miku madeline rimuru vstevenrosa sailormoon chicle vmegax zero voltio papyrus luigi homer po toph freddy eleven mikasa_ jinx harry');
  testar(1, 'knuckles pikachu tails spyro stitch gumball yoda perry patricio bill skibidi nyan ghidorah mothra lucario');
  testar(.8, 'kong winston'); testar(.88, 'dk allmight omniman venom jefemaestro cyborg vmaestro vkratosgr terminator'); testar(.86, 'bowser');
  const testa = id => TESTA[id] ?? .95;
  // complexión de cada personaje: [tamaño, ancho de hombros, grosor de brazos]. Todos comparten la misma estructura (hombros, dos brazos, dos puños y
  // cabeza); lo que cambia es la talla: Yor no abulta lo mismo que Venom. Solo es dibujo: el cuerpo que recibe los golpes sigue siendo c.r.
  const TALLA = {}, talla = (t, ids) => { for (const i of ids.split(' ')) TALLA[i] = t; };
  talla([.8, .95, .92], 'yoda gunter caballerito jardinero pikachu gatobotas mapache stitch');
  talla([.87, .95, .92], 'mono tinta vcaliz gon killua stan kyle cartman kenny butters dipper mabel morty isaac gumball metaknight spyro perry toph agallas tomjerry skibidi duo doraemon tails voltio');
  talla([.92, .95, .92], 'centella caos vsupersonic aang edward psiquico harry minero vherobrine subaru prodigio vdekuoscuro huesos vmegax rocket ratchet saltarin vodyssey');
  talla([.9, .86, .76], 'espina velocista mancha miku madeline frieren fern eleven jinx jett kiriko nobara maki power sailormoon chicle rimuru vgwen vfionna raven makima nezuko');
  talla([.95, .87, .78], 'escopetera rockera angel medusa atlas_3 atlas_7 mikasa yor bruja tormenta harley widow lara yorha marceline korra bayonetta chell rogue');
  talla([.98, .92, .88], 'escudera cazadora wonder chunli vi atlas_0 atlas_5');
  talla([.98, .9, .82], 'aracnido embaucador cientifico cibernetico tahur proyector gambito joker orfeo sasuke itachi megumi zenitsu levi giorno loki jokerdc zagreus daredevil spy wick neo ghostface duende nightcrawler antman hisoka pain sekiro yasuo v2099 tron jay kai zane vbatmanrie vdiocielo surfer mago hechicero vstrange enten arrendajo');
  talla([.95, .97, 1], 'knuckles');
  talla([1.05, .88, .78], 'infinito sefirot alucard papyrus gandalf jack vjackviejo skellington acechador freezer lucario mewtwo beerus');
  talla([1.02, .97, .94], 'recluta sombra forjadora boxeador explorador shinobi capitan elastico respiro anima josuke gyro tusk medico ingeniero peacemaker mercenario visor glacial cadena shangchi genji mrbeast bakugo kakashi zoro sanji ace yuta toji rengoku inosuke todoroki ichigo jinwoo genos trunks pantera moonknight flash magneto ghostrider hanzo geralt dante cloud raiden ezio leon zuko mando saitama madara octopus vision vreverse vbaryon vmadara6 vcapidigno spyro_ snake zero profesorx homer luigi vviejologan maul vanakin zenyatta junkrat vsimbionte vt1000 ultron');
  talla([1.07, 1, 1.02], 'guerrero vegeta titan armadura piccolo gohan cell karateka garras vegetto vgokuui vblack vultraego akaza meruem dio estrella tirano segador doom vdoomdios lich reyhielo anubis wukong atlas_4 atlas_6 joseph aquaman homelander cazador motosierra vkratosgr verdugo');
  talla([1.17, 1.02, 1.1], 'tronador vreythor paragon vinjustice omniman espartano atlas_1 atlas_2 zeus ganondorf guts akuma cole triplet demonio lobo buu cyborg terminator jefemaestro vdarkages spawn vheroe vcarnage vvasto shrek po freddy vspringtrap hermano sentry vstevenrosa');
  talla([1.28, 1.02, 1.18], 'paladin allmight escanor venom dk bowser winston vmark1 aku heavy darkseid');
  talla([1.38, 1.02, 1.22], 'verde broly thanos vfixit vmaestro charizard');
  talla([1.5, 1, 1], 'optimus eva01 kong');
  let A = 1, B = 1;   // complexión de la ficha que se está dibujando (la pone Figuras.draw)
  const cuerpo = id => { const c = TALLA[id]; A = c ? c[1] : 1; B = c ? c[2] : 1; return A; }, ancho = id => TALLA[id]?.[1] ?? 1, grueso = () => B / A;
  // la cabeza no se estrecha con los hombros
  function cabeza(id, fn, eje) { const k = testa(id); if (k === 1 && A === 1) return fn(); const d = (1 - k) * 15; ctx.save(); if (eje === 'y') { ctx.translate(0, d); ctx.scale(k / A, k); } else { ctx.translate(d, 0); ctx.scale(k, k / A); } try { return fn(); } finally { ctx.restore(); } }
  // cada tanda se dibujó a una escala; aquí se igualan y se aplica la talla
  const NUEVOS = new Set(), ELENCO = new Set(), esc = c => { const T = TALLA[c.skin] || TALLA[c.id], b = NUEVOS.has(c.id) ? .92 : ELENCO.has(c.id) ? 1.1 : 1.01; return T ? T[0] * b * 16 / c.r : b; };
  return { testar, testa, talla, TALLA, cuerpo, ancho, grueso, cabeza, NUEVOS, ELENCO, esc, K, cara, mix, tinta, es, color, tonos, llena, llenaOval, puno, brazo, caja, Tinta };
})();
