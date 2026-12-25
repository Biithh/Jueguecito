'use strict';
// =============================================================== variantes con ficha propia (beta): motor
// Las fichas (fichas-tanda1..3.js) son las que trajo el usuario, hechas con ChatGPT, sin cambios: Fichas[id](lienzo, segundos, gestos), mirando a +Y.
// Cada variante es un personaje ENTERO con su id (vmaestro, vgwen…), que no sale en CHARS: se elige como skin del suyo (c.de = id del personaje base).
// Así no hereda nada del código del base. Variantes.def({...}) = KT.def + { de, short, lema, ficha(r, q, t, o) }:
//   ficha() afina los gestos r = { mueve, golpe, lado, ab, c, ulti, carga, forma, sinArma, largo… } con el estado del jugador q (null en los menús).
// Los gestos salen de P.anim (vab, vce, vul, vca, vgo) y de Q.vaT / Q.vaD (último golpe y lo que dura). Todo viaja al invitado.
// Los kits están en variantes-1.js … variantes-3.js; las técnicas son zonas V y estados J de Nuevas.
Nuevas.antiguas = new Set(Object.keys(Nuevas.V));   // zonas anteriores: 11-bucle.js les sigue descontando el reloj
Giro.viste();   // la cara al frente y el pecho recogido (giro.js)
const Variantes = (() => {
  const { V, zona, vivos, da, luz, cinta, trazo, sat, sua, sal, sd, T, pocos, lugar } = Nuevas, { sin, cos, PI, min, max, hypot, atan2, floor } = Math, PERS = {};
  Object.assign(KIND, { vab: [.5, .16], vce: [.6, .2], vul: [1, .34], vca: [.6, .3], vgo: [.34, .1] });
  const pulso = u => u <= 0 || u >= 1 ? 0 : u < .3 ? sua(u / .3) : 1 - sua((u - .42) / .58);
  // mano del arma (1 derecha, -1 izquierda): el arma no cambia de lado entre golpe y golpe. Los que no están aquí pegan con las dos manos
  const MANO = { vreythor: -1, vvasto: -1, vfixit: -1 }; for (const k of 'vmadara6 vodyssey vmegax vdarkages vherobrine vspringtrap vfionna vjackviejo vanakin vt1000 duende raven beerus meruem hisoka pain alucard guts edward makima escanor rimuru sailormoon zero snake chell sekiro metaknight yasuo heavy spy morty dipper mabel chicle tomjerry optimus maul eva01 eva nightcrawler stan kyle cartman kenny butters'.split(' ')) MANO[k] = 1;
  // puño: sale de golpe, aguanta y vuelve (las armas llevan el suyo, pulso)
  const puñada = u => u <= 0 || u >= 1 ? 0 : u < .1 ? .55 + 4.5 * u : u < .42 ? 1 : 1 - sua((u - .42) / .58);
  const mano = Q => MANO[(Q || P).c.id] || (Q || P).swing || 1;   // de qué lado sale el golpe o el disparo
  function gesto(o, t, d) {
    const q = o.pl && o.pl.c ? o.pl : null, r = { retrato: !q, mueve: o.moving ? 1 : 0, lado: MANO[d.id] || (q && q.swing < 0 ? -1 : 1), paso: Andares.mano(o, t), golpe: 0, ab: 0, c: 0, ulti: 0, carga: 0 };
    if (q) {
      const G = d.melee && !MANO[d.id], u = (game.t - (q.vaT ?? -9)) / (q.vaD || .26); r.golpe = (G ? puñada(u) : pulso(u)) * min(1, (q.vaD || .26) / .17); if (G) r.largo = 1.75;   // en ráfaga el retroceso es pequeño: no tiembla el personaje
      const A = q.anim, k = A && { vab: 'ab', vce: 'c', vul: 'ulti', vca: 'carga', vgo: 'golpe' }[A.k];
      if (k) { const p = (game.t - A.s) / A.d, h = min(.9, A.h || .1); if (p > 0 && p < 1) r[k] = max(r[k], p < h ? sua(p / h) : 1 - sua((p - h - .55 * (1 - h)) / (.45 * (1 - h)))); }
    }
    if (d.ficha) d.ficha(r, q, t, o);
    return r;
  }
  function def(d) {
    const limpia = q => q.replace(/<\/?b>/g, ''); d.ab[2] = limpia(d.ab[2]); d.sec[2] = limpia(d.sec[2]); d.ult[1] = limpia(d.ult[1]);   // en el vestuario la negrita parte la línea
    const c = KT.def(d); if (!c) return;
    Estilo.NUEVOS.add(d.id); Figuras.add(d.id, null, { body(o, t) { const r = gesto(o, t, d), av = r.golpe * (d.melee ? MANO[d.id] ? 3 : 8 : 0); if (!r.tam && !av) return Fichas[d.id](ctx, t, r); ctx.save(); if (av) ctx.translate(0, av); if (r.tam) ctx.scale(r.tam, r.tam); Fichas[d.id](ctx, t, r); ctx.restore(); } });
    if (d.de) { const b = CHARS.find(q => q.id === d.de); c.de = d.de; PERS[d.id] = c; if (!SKINS[d.de]) skBase(d.de, b.name, b.desc); skAdd(d.de, { id: d.id, name: d.short || d.name, desc: d.lema || '', pers: c }); }
    return c;
  }
  const familia = c => c.de || c.id;   // id del personaje del que sale (maestría, sinergias, red)

  // ------------------------------------------------------------------ golpes
  // ¿puede pegar ya? k: ritmo relativo; dur: cuánto dura el gesto del brazo
  function ritmo(dur, k) {
    if (P.fireCd > 0) return false; const s = 1 / (P.c.fireRate * P.rateMult * (P.bRate > 0 ? 1.35 : 1) * (k || 1));
    P.fireCd = s; P.recoil = 1; stats.shots++; P.swing = -(P.swing || 1); P.vaT = game.t; P.vaD = min(dur || .28, s * 1.15); P.vaN = ((P.vaN || 0) + 1) % 60; return true;
  }
  const alcance = R => R * (P.reachMult || 1);
  function golpea(R, arco, d, fx, a) { const h = NV.cone(R, arco, d, fx, a); if (h.length && NV.fxOn()) { const e = h[0]; skImpact(e.x, e.y, fx && fx.kb > 30 ? 1 : .62, NV.rgb(P.c.color), fx && fx.kb > 30 ? 4 : 1); } return h; }
  // los n primeros mobs que toca un disparo instantáneo; devuelve [a quién, hasta dónde]
  function primeros(x, y, a, L, w, n) { L = rayAncho(x, y, a, L, w); const l = enemies.filter(e => !e.dead && !e.burrow && rayToca(x, y, a, L, w, e)).map(e => [(e.x - x) * cos(a) + (e.y - y) * sin(a), e]).filter(q => q[0] > -10).sort((p, q) => p[0] - q[0]).slice(0, n); if (l.length >= n) L = max(12, l[l.length - 1][0]); return [l.map(q => q[1]), L]; }
  const tocados = new WeakMap();   // a quién ha tocado ya cada zona (solo en el anfitrión); cada: segundos hasta poder repetir
  function una(z, e, cada) { let m = tocados.get(z); if (!m) tocados.set(z, m = new Map()); const t = m.get(e); const n = z.t ?? game.t; if (t !== undefined && n - t < (cada || 1e9)) return false; m.set(e, n); return true; }
  const segmento = (x, y, x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1, u = sat(((x - x0) * dx + (y - y0) * dy) / q); return hypot(x - x0 - dx * u, y - y0 - dy * u); };

  // ------------------------------------------------------------------ dibujo compartido
  // media luna afilada por los dos extremos: canto de fuera en R, de a0 a a1, con gr de grueso hacia dentro
  function luna(R, a0, a1, gr, c, borde, bw) { const g = ctx, n = 14; g.beginPath(); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; g.lineTo(cos(a) * R, sin(a) * R); } for (let i = n; i >= 0; i--) { const u = i / n, a = a0 + (a1 - a0) * u, r = R - gr * sin(PI * u) ** .8; g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (borde) { g.lineJoin = 'round'; g.strokeStyle = borde; g.lineWidth = bw || 1.4; g.stroke(); } }
  // frente de aire o de choque: anillo de borde roto. R radio de fuera, w grueso, n picos, s semilla, mord: cuánto se muerde el borde (0-1)
  // grande: el borde de fuera es nítido y por dentro se deshace, como una onda de verdad (nada de anillo recortado con borde negro)
  const claros = new Map(), apaga = c => { let v = claros.get(c); if (!v) { if (claros.size > 90) claros.clear(); const m = /^rgba?\(/.test(c) ? c.match(/[\d.]+/g).map(Number) : [...NV.rgb(c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c).split(',').map(Number), 1], a = m[3] ?? 1; claros.set(c, v = [0, .5 * a, .95 * a].map(q => `rgba(${m[0]},${m[1]},${m[2]},${q})`)); } return v; };
  function ola(R, w, n, s, mord, c) {
    const g = ctx, m = min(26, w * (mord ?? .6) * .7), W = min(R - 1, w * 2.1 + 12), C = apaga(c), G = g.createRadialGradient(0, 0, max(0, R - W - m), 0, 0, R); G.addColorStop(0, C[0]); G.addColorStop(.62, C[1]); G.addColorStop(1, C[2]); n = min(72, n * 2); g.beginPath();
    const P = i => { const a = T * i / n; return [a, R - m * (.5 * sd(s + (i % n) * 2.7) + .5 * sd(s + ((i >> 2) % (n >> 2)) * 9.1))]; }; for (let i = 0; i < n; i++) { const [a, r] = P(i), [b, e] = P(i + 1), h = (a + b) / 2, o = (r + e) / 2; if (!i) g.moveTo(cos(h) * o, sin(h) * o); else g.quadraticCurveTo(cos(a) * r, sin(a) * r, cos(h) * o, sin(h) * o); } g.closePath(); const q = max(0, R - W - m); g.moveTo(q, 0); g.arc(0, 0, q, 0, T, true); g.fillStyle = G; g.fill('evenodd');
  }
  function frente(R, w, n, s, mord, c, borde, bw) { if (R < 4 || w < .5) return; if (R > 46) return ola(R, w, n, s, mord, c); const g = ctx, m = w * (mord === undefined ? .6 : mord); g.beginPath(); for (let i = 0; i <= n; i++) { const a = T * i / n, r = R - m * sd(s + (i % n) * 2.7) * (i % 2 ? 1 : .25); g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); for (let i = n; i >= 0; i--) { const a = T * (i + .5) / n, r = max(1, R - w - m * sd(s + 50 + (i % n) * 3.1) * (i % 2 ? .2 : 1)); g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); g.fillStyle = c; g.fill('evenodd'); if (borde) { g.lineJoin = 'round'; g.strokeStyle = borde; g.lineWidth = bw || 1.4; g.stroke(); } }
  const barre = (f, a0, a1) => [a0 + (a1 - a0) * sua((f - .28) / .72), a0 + (a1 - a0) * sal(f * 1.7)];   // [cola, cabeza] de un barrido
  const zigzag = (x0, y0, x1, y1, n, amp, s) => { const p = [x0, y0], d = hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d; for (let i = 1; i < n; i++) { const u = i / n, k = (sd(s + i * 3.7) - .5) * 2 * amp; p.push(x0 + (x1 - x0) * u + nx * k, y0 + (y1 - y0) * u + ny * k); } p.push(x1, y1); return p; };
  // mancha viva vista desde arriba: capas de dentro afuera; col = colores de fuera a dentro; dedos: lo que asoman las lenguas (0-1)
  function mancha(x, y, r, s, t, dedos, col) { const g = ctx, n = 28; col.forEach((c, k) => { const e = [1.12, 1, .74, .46, .24][k + (col.length < 5 ? 1 : 0)] || .2; g.fillStyle = c; g.beginPath(); for (let i = 0; i <= n; i++) { const a = T * i / n, d = r * e * (.8 + .12 * sin(a * 3 + s + t * 5) + .08 * sin(a * 7 - t * 9 + s) + dedos * (i % 4 === 0 ? .62 + .3 * sd(s + i % n) : i % 4 === 2 ? -.12 : .06)); g.lineTo(x + cos(a) * d, y + sin(a) * d); } g.closePath(); g.fill(); if (r > 34 && k === (col.length > 1 ? 1 : 0)) Trazos.vetas(g, x, y, r * e, .32, t * .3 + s); }); }
  // un charco oscuro y translúcido es bruma: sombra de borde deshecho en vez de una mancha marrón recortada. Con goteo claro por encima, si lo lleva
  function bruma(c, r) { if (typeof c !== 'string' || c[0] !== 'r' && ctx.globalAlpha > .82) return false; const v = Luces.lee(c); if (max(v[0], v[1], v[2]) > 76 || v[3] * ctx.globalAlpha > .82) return false; return Trazos.mancha(0, 0, r * 1.05, r * 1.05, 0, v, v[3] * ctx.globalAlpha, ctx); }
  // charco de borde redondeado que respira: lobulos grandes y goterones. Deja el camino puesto (para recortar o vaciar)
  function charco(r, s, t, c, borde, bw, al) { const g = ctx, n = 22, p = []; for (let i = 0; i < n; i++) { const a = T * i / n, d = r * (.86 + .1 * sin(a * 3 + s + t * 1.3) + .07 * sin(a * 5 - t * 1.7 + s * 2) + (i % 2 ? .13 * sd(s + i) : -.07) * (al ?? 1)); p.push([cos(a) * d, sin(a) * d]); } const m = (i, j) => [(p[i][0] + p[j][0]) / 2, (p[i][1] + p[j][1]) / 2]; g.beginPath(); const q = m(n - 1, 0); g.moveTo(q[0], q[1]); for (let i = 0; i < n; i++) { const e = m(i, (i + 1) % n); g.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } g.closePath(); if (c) { if (r > 34 && (bruma(c, r) || !borde && ctx.globalAlpha < .56 && c[0] === '#' && Trazos.mancha(0, 0, r, r, 0, Luces.lee(c), ctx.globalAlpha, ctx))) ; else { g.fillStyle = c; g.fill(); if (r > 34) Trazos.vetas(g, 0, 0, r * 1.06, .3, t * .08 + s); } } if (borde) { g.strokeStyle = borde; g.lineWidth = bw || 2; g.stroke(); } }
  // golpe que se nota: destello corto de puntas afiladas
  function clava(x, y, r, f, c, s) { if (f >= 1) return; const g = ctx; if (r > 48) { const k = 1 - f, R = r * (.6 + .6 * sal(f)), q = g.globalAlpha; g.save(); g.translate(x, y); g.rotate(s || 0); luz(0, 0, r * .95 * (.6 + .4 * k), '255,255,255', .85 * k); Remates.haces(5, R, (s || 0) * 3 + 1, .4, r * .1 * k, c, .85 * k); Nuevas.estrella(R * .8, r * .085 * k, 4, '#ffffff'); g.restore(); g.globalAlpha = q; return; } g.save(); g.translate(x, y); g.rotate(s || 0); const k = 1 - f; Nuevas.estrella(r * (.55 + .6 * sal(f)), r * .2 * k, 6, c); Nuevas.estrella(r * (.35 + .4 * sal(f)), r * .16 * k, 6, '#ffffff'); g.restore(); }
  // puñetazo: el puño es el de la ficha; aquí va el aire que empuja. Rayas de velocidad a los lados y un frente curvo que viaja hasta el enemigo
  // c = [oscuro, color, claro]; m: tamaño; llega(q): lo que pasa donde pega (ya colocado allí, mirando hacia +X)
  function puñetazo(z, t, f, c, m, llega) {
    const g = ctx, s = z.v < 0 ? -1 : 1, R = z.r, u = sal(f * 1.9), o = 1 - f, x0 = min(R * .6, 47), x1 = max(x0 + 14, R * .9), X = x0 + (x1 - x0) * u, y0 = -8 * s, Y = y0 * (1 - u), H = 15 * m * (.8 + .75 * u); g.save(); g.rotate(z.a);
    g.save(); g.globalAlpha *= sat(o * 1.7) * .8; g.fillStyle = c[2]; g.beginPath(); for (let i = -2; i <= 2; i++) { const y = y0 + i * 6.2 * m, a = x0 - (24 - 5 * Math.abs(i)) * m - 14 * f, b = x0 + 4 - 6 * Math.abs(i) + 16 * f; g.moveTo(a, y); g.lineTo(b, y - 1.5 * o); g.lineTo(b, y + 1.5 * o); } g.fill(); g.restore();   // rayas junto al brazo
    g.save(); g.translate(X, Y); g.globalAlpha *= sat(o * 1.5); g.save(); g.translate(-H * .8, 0); luna(H + 1.4, -1.12, 1.12, 9.6 * m * o + 1, '#120a1466'); luna(H, -1.08, 1.08, 7.6 * m * o + .5, c[1]); luna(H - .3, -.86, .86, 3.6 * m * o + .3, c[2]); g.restore();
    if (m > 1.25) { g.save(); g.globalAlpha *= .7; g.translate(-15 * m, -Y * .4); luna(H * .9, -.95, .95, 3.4 * m * o + .3, c[1]); g.restore(); }   // los más fuertes empujan una segunda ola de aire
    g.globalAlpha = 1; if (llega) { g.save(); llega(o); g.restore(); } g.restore(); g.restore();
  }
  const sprites = new Map();
  function hoja(k, w, h, fn) { let c = sprites.get(k); if (!c) { c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); g.lineCap = g.lineJoin = 'round'; withCtx(g, () => fn(g)); if (sprites.size > 60) sprites.delete(sprites.keys().next().value); sprites.set(k, c); } return c; }   // dibujo guardado al doble de tamaño
  const pinta = (c, x, y, a, k) => { const g = ctx; g.save(); g.translate(x, y); g.rotate(a); g.scale(k / 2, k / 2); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore(); };
  const add = fn => { const g = ctx, m = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(g); g.globalCompositeOperation = m; };
  const cosa = (k, x, y, a, e, o) => { const g = ctx; g.save(); g.translate(x, y); g.rotate(a); g.scale(e, e); Cosas[k](g, game.t, o || {}); g.restore(); };   // objetos de las fichas (escudo, dron, coche…), mirando a +Y
  const MX = 90, plena = (z, fn) => { const g = ctx; g.save(); g.translate(cam.x - z.x, cam.y - z.y); fn(g); g.restore(); };   // coordenadas de la pantalla
  const cubre = (g, c, al, modo) => { if (al <= .004) return; g.save(); if (modo) g.globalCompositeOperation = modo; g.globalAlpha *= al; g.fillStyle = c; g.fillRect(-MX, -MX, VW + MX * 2, VH + MX * 2); g.restore(); };
  // caminar mientras dura una técnica (J.mueve): k veces la velocidad normal; frente: avanza siempre hacia ese ángulo
  function camina(dt, mx, my, k, frente) { const v = moveSpeed() * k * dt; if (frente !== undefined) Nuevas.anda(cos(frente) * v, sin(frente) * v); else if (mx || my) Nuevas.anda(mx * v, my * v); }
  // llamas que suben alrededor de él, cada una a su ritmo (aura vista desde arriba)
  const aura = (t, R, k, cols, base) => {
    const n = pocos() ? 15 : R > 30 ? 36 : 24, c0 = cols[0] === '#120a14' ? Pulido.mix(cols[1], '#1a0a10', .35) : cols[0], L = []; for (let i = 0; i < n; i++) { const v = t * (1.7 + .6 * sd(i * 5)) + sd(i * 3), u = v - floor(v), m = floor(v) * 7 + i, a = T * (i + .7 * sd(m)) / n + .3 * sin(t * 5 + i * 2.1) * u, l = R * (.3 + .42 * sd(m * 3) ** 1.6) * (1 - .3 * u), d = (base || 15) + l * .5 + R * .4 * u; L.push([cos(a) * d, sin(a) * d, u, m, l, a]); }
    for (const [w, C] of [[1.14, [c0, c0, cols[1], cols[1]]], [.8, [cols[1], cols[2], cols[2], cols[3]]]]) for (const [x, y, u, m, l, a] of L) Remates.llama(C, m, .08 + .86 * u, x, y, l * .56 * w, a + .62 + .3 * sin(t * 6 + m), min(1, k) * min(1, u * 7) * (1 - sua((u - .8) / .2)), 2.1);
  };
  const quieto = () => true;   // J.mueve de quien no puede andar
  // punto del mundo de un sitio de la ficha: lx a su izquierda (+X del dibujo), ly hacia delante
  const punto = (lx, ly, Q) => { Q = Q || P; const k = VIS_SCALE * Estilo.esc(Q.c), c = cos(Q.angle) * k, s = sin(Q.angle) * k; return [Q.x + lx * s + ly * c, Q.y - lx * c + ly * s]; };
  return { plena, cubre, camina, quieto, punto, def, PERS, familia, ritmo, alcance, golpea, primeros, una, segmento, luna, frente, mancha, charco, barre, zigzag, clava, hoja, pinta, add, cosa, pulso, gesto, aura, mano, puñetazo };
})();
