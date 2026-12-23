'use strict';
// =============================================================== piezas comunes de las tandas 4 a 7 (beta)
// Los dibujos de los personajes (fichas-tanda4..7.js) son los que trajo el usuario, sin cambios. Los kits están en tanda-4a.js … tanda-7c.js.
// Encima de Nuevas (zonas V, estados J) y Variantes (def, luna, frente…). Todo sale de z.t, z.seed y game.t: el invitado lo ve igual.
//   tajo(k, colores, o)   dibujo de un tajo en V[k];  pega(k, o) → función de ataque que lo usa
//   puño(k, colores, o)   aire de un puñetazo (el puño es el de la ficha)
//   rayo(id, daño, ancho, receta, colores, oy, o)   rayo que sale de él y sigue al ratón
//   embiste(k, vel, s, radio, daño, fx, o)   carrera de verdad hacia donde mira; V[k] la dibuja con a()/s()
const TA = (() => {
  const { V, J, zona, estado, vivos, da, cerca, luz, cinta, trazo, sombra, sat, sua, sal, sd, T, pocos, anda, tiembla, lugar } = Nuevas;
  const { luna, barre, ritmo, alcance, golpea, una, punto, clava, mancha, frente } = Variantes, { sin, cos, PI, min, max, hypot, atan2, floor, abs } = Math, N = '#120a14';
  const rgb = NV.rgb, tono = c => /,/.test(c) ? c : rgb(c), grande = e => e.type === 'jefe', suena = (k, fn) => { SFX_EXTRA[k] = fn; }, sinDaño = s => { P.hurtCd = max(P.hurtCd || 0, s); }, entra = (z, t, a, b) => min(sua(t / a), sua((z.life - t) / b));
  const bala = (k, fn) => NV.paint.shape(k, fn), aTraves = (f, a, b) => sat((f - a) / (b - a));
  // factor de daño que cambia con el tiempo (furia, forma…): no se acumula
  const factor = (k, v) => { const c = '_f' + k; if (P[c] !== v) { P.wDmg *= v / (P[c] || 1); P[c] = v; } };
  // ------------------------------------------------------------------ golpes
  function tajo(k, c, o) {
    o = o || {}; V[k] = { a(z, t, f) { const g = ctx, s = z.v < 0 ? -1 : 1, A = o.arco || 1.25, [a0, a1] = barre(f, A * s, -A * .82 * s), q = 1 - sua((f - .42) / .58), w = (o.w || 24) * (z.n || 1), R = z.r; g.rotate(z.a); if (o.antes) o.antes(z, t, f, a0, a1, q); luz(cos(a1) * R * .8, sin(a1) * R * .8, o.l || 54, tono(o.luz || c[1]), .55 * (1 - f)); g.globalAlpha = q; luna(R + 4, a0, a1, w, c[0], N, 2); luna(R + 2, a0 + (a1 - a0) * .08, a1, w * .66, c[1]); luna(R - 1, a0 + (a1 - a0) * .3, a1, w * .28, c[2] || '#ffffff'); if (o.x) o.x(z, t, f, a0, a1, q); } };
  }
  const pega = (k, o) => { o = o || {}; return () => { if (P.nuK && !o.libre) return false; const s = o.t || .27; if (!ritmo(s, o.r && o.r())) return false; const n = o.k ? o.k() : 1, R = alcance(P.c.reach) * (o.R ? o.R() : 1); zona(k, P.x, P.y, R, s, { sigue: 1, v: P.swing, n: o.n ? o.n() : 1 }); const h = golpea(R, o.arco || 2, P.c.dmg * n, typeof o.fx === 'function' ? o.fx() : o.fx || { kb: 14 }); sfx(P.c.sound); if (o.al) o.al(h, R); return true; }; };
  function puño(k, c, o) {
    o = o || {}; V[k] = { a(z, t, f) { const m = (o.m || 1) * (z.n || 1); Variantes.puñetazo(z, t, f, c, m, q => { luz(0, 0, 44 * m, tono(o.luz || c[1]), .6 * q); if (o.x) o.x(z, t, f, q, m); }); } };
  }
  // ------------------------------------------------------------------ embestida
  const FX = new WeakMap();
  J.taemb = { mueve(dt) { anda(cos(P.emA) * P.emV * dt, sin(P.emA) * P.emV * dt); P.angle = P.emA; } };
  function embiste(k, v, s, r, d, fx, o, al) { estado('taemb', s, { emV: v, emA: P.angle }); sinDaño(s + .12); const z = zona(k, P.x, P.y, r, s + .16, Object.assign({ sigue: 1, a: P.angle, emd: d, len: v * s }, o)); FX.set(z, { fx, al }); return z; }
  const choca = z => { const q = FX.get(z); if (z.emd) for (const e of vivos(z.x, z.y, z.r)) if (una(z, e, 9)) { da(e, z.emd, q && q.fx, z.x, z.y); if (q && q.al) q.al(e, z); } };
  // lo de una carrera: V[k].p = TA.choca; con aparta: true los empuja a los lados
  // ------------------------------------------------------------------ rayo que sigue al ratón. rc = receta de Rayos o fn(z, t, k)
  function rayo(id, d, w, rc, pal, oy, o) {
    o = o || {}; V[id] = { rayo: z => z.r, rcol: pal[1], p(z, dt) { if (P.dead) { z.life = z.t; return; } if (!o.fijo) z.a = P.angle; [z.x, z.y] = punto(o.ox || 0, oy); z.len = rayAncho(z.x, z.y, z.a, (o.L || 700) * min(1, z.t / .15 + .15), z.r); z.tick -= dt; if (z.tick <= 0 && z.life - z.t > .1) { z.tick += .12; const h = NV.lineRay(z.x, z.y, z.a, z.len, z.r, d, o.fx || { kb: 12 }); if (o.al) o.al(h, z); tiembla(o.t || 3); } }, a(z, t) { ctx.rotate(z.a); const q = min(1, t * 9, (z.life - t) * 9); if (typeof rc === 'function') rc(z, t, q); else Rayos.pinta(rc, z.len, z.r * w, t, q, { c: pal }); } };
  }
  // ------------------------------------------------------------------ varios
  // los de alrededor caminan hacia este punto (señuelos)
  function atrae(z, R, dt, v) { for (const e of vivos(z.x, z.y, R)) { if (grande(e) || e.stun > 0) continue; const dx = z.x - e.x, dy = z.y - e.y, d = hypot(dx, dy) || 1; if (d > z.r + e.r) { const s = min(d, (v || (e.speed || 80) * 1.1) * dt); e.x += dx / d * s; e.y += dy / d * s; } } }
  const suelto = (z, e) => z.life - z.t > .05 && !(e && e.dead);
  // copia de una ficha teñida de un color (guardada)
  const { hoja } = Variantes, teñida = (id, c, k, o, op) => hoja('ta' + id + c + k, 190, 190, q => { q.translate(95, 82); Fichas[id](q, 1, o || {}); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = op ?? .6; q.fillStyle = c; q.fillRect(0, 0, 500, 500); });
  const copia = (c, x, y, a, k) => { const g = ctx; g.save(); g.translate(x, y); g.rotate(a - PI / 2); g.scale(k || 1, k || 1); g.drawImage(c, -95, -82, 190, 190); g.restore(); };
  const ficha = (id, x, y, a, k, o, t) => { const g = ctx; g.save(); g.translate(x, y); g.rotate(a - PI / 2); g.scale(k, k); Fichas[id](g, t === undefined ? game.t : t, o || {}); g.restore(); };
  // enemigo más cercano al ratón (R: hasta dónde llega) o, si no hay, el más cercano a él
  const blanco = (R, r) => { const a = KT.aimAt(R); return cerca(1, r || 200, a.x, a.y)[0] || cerca(1, R)[0]; };
  // globo de cómic que sale de él y no se mueve con él
  const dice = (s, c, n) => addText(P.x, P.y - 48, s, c || P.c.color, n || 17, true, 1.2);
  // cuadradito de píxel art
  const px = (x, y, s, c) => { ctx.fillStyle = c; ctx.fillRect(x - s / 2, y - s / 2, s, s); };
  // Q siempre a mano; lista de zonas mías de una clase
  const mias = k => zones.filter(z => z.o === P && z.k === k && z.life - z.t > .05);
  const recto = (z, dt, v) => { z.x += cos(z.a) * v * dt; z.y += sin(z.a) * v * dt; };
  const rueda = (pts, c, b, w) => { const g = ctx; g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (b) { g.lineJoin = 'round'; g.strokeStyle = b; g.lineWidth = w || 1.6; g.stroke(); } };
  const disco = (x, y, r, c, b, w) => { const g = ctx; g.beginPath(); g.arc(x, y, max(.01, r), 0, T); if (c) { g.fillStyle = c; g.fill(); } if (b) { g.strokeStyle = b; g.lineWidth = w || 1.4; g.stroke(); } };
  const elip = (x, y, a, b, c, o, w, r) => { const g = ctx; g.beginPath(); g.ellipse(x, y, max(.01, a), max(.01, b), r || 0, 0, T); if (c) { g.fillStyle = c; g.fill(); } if (o) { g.strokeStyle = o; g.lineWidth = w || 1.4; g.stroke(); } };
  const caja = (x, y, w, h, r, c, o, l) => { const g = ctx; g.beginPath(); g.roundRect(x, y, w, h, r); if (c) { g.fillStyle = c; g.fill(); } if (o) { g.strokeStyle = o; g.lineWidth = l || 1.6; g.stroke(); } };
  // ------------------------------------------------------------------ montar o conducir: avanza solo y gira hacia el ratón. q: { v, g giro, r, d, cada, fx, ade, zig, al(e), paso(dt), fin() }
  const dif = (a, b) => atan2(sin(a - b), cos(a - b));
  J.tamonta = {
    mueve(dt, mx, my, t) { const g = P.moG * dt, d = dif(P.angle, P.moA); P.moA += max(-g, min(g, d)); const a = P.moA + (P.moZ || 0) * sin(t * 13); anda(cos(a) * P.moV * dt, sin(a) * P.moV * dt); P.angle = a; },
    p(dt) { const q = P._mo; if (!q) return; q.t += dt; sinDaño(.15); const k = q.ade || 0; if (q.d) for (const e of vivos(P.x + cos(P.moA) * k, P.y + sin(P.moA) * k, q.r)) if (una(q, e, q.cada || .8)) { da(e, q.d, q.fx); if (q.al) q.al(e); } if (q.paso) q.paso(dt); },
    fin() { const q = P._mo; P._mo = null; if (q && q.fin) q.fin(); }
  };
  function monta(s, q) { estado('tamonta', s, { moA: P.angle, moV: q.v, moG: q.g || 3.4, moZ: q.zig || 0 }); P._mo = Object.assign({ t: 0 }, q); }
  // criatura que va a por el enemigo más cercano (o vuelve con él si no hay). Devuelve a quién está tocando
  function caza(z, dt, v, R, sep) {
    let e = z._e; if (!e || e.dead || e.charm > 0 || hypot(e.x - z.x, e.y - z.y) > R * 1.5) e = z._e = cerca(1, R, z.x, z.y)[0];
    const x = e ? e.x : P.x - 50 * cos(z.seed), y = e ? e.y : P.y - 50 * sin(z.seed), d = hypot(x - z.x, y - z.y), a = atan2(y - z.y, x - z.x), lim = e ? z.r + e.r + (sep || 0) : 26; if (d > 6) z.a += dif(a, z.a) * min(1, dt * 11);
    z.v = d > lim ? 1 : 0; if (d > lim) { const q = min(d - lim, v * dt); z.x += cos(a) * q; z.y += sin(a) * q; } return e && d <= lim + 10 ? e : null;
  }
  const muerde = (z, dt, e, cada, d, fx) => { z.tick -= dt; if (e && z.tick <= 0) { z.tick = cada; z.kick = 1; da(e, d, fx, z.x, z.y); return true; } return false; };
  const dispara = (o, lx, ly) => { const n = 1 + (P.extraProj || 0); for (let i = 0; i < n; i++) { const [x, y] = punto(lx || 0, ly ?? 8); NV.shot(P.angle + (i - (n - 1) / 2) * .14, Object.assign({ d: P.c.dmg, x, y }, o)); } };
  const cura = (z, dt, n, R) => { z.cu = (z.cu || 0) - dt; if (z.cu <= 0) { z.cu = .5; for (const Q of players) if (!Q.dead && hypot(Q.x - z.x, Q.y - z.y) < R) withPlayer(Q, () => KT.heal(n / 2)); } };
  const comeBalas = (x, y, R) => { const n = ebullets.length; ebullets = ebullets.filter(b => (b.x - x) ** 2 + (b.y - y) ** 2 > R * R); return n - ebullets.length; };
  const asusta = (e, s) => { if (!grande(e)) e.scared = max(e.scared || 0, s); };
  const veloz = v => { if (P._vz !== v) { P.speed *= v / (P._vz || 1); P._vz = v; } };
  const ojo = (x, y, r, px, py, c) => { disco(x, y, r, '#fff', N, 1.5); disco(x + (px ?? r * .35), y + (py || 0), r * .42, c || N); };
  // coche visto desde arriba, mirando a +X
  function coche(c, d, o) { o = o || {}; for (const s of [-1, 1]) for (const x of [-22, 20]) caja(x - 7, s * 19 - 4, 14, 8, 2.5, '#15131c'); caja(-37, -19, 74, 38, 11, c, N, 2.6); rueda([[12, -15], [32, -12], [35, 0], [32, 12], [12, 15]], d); caja(-20, -15, 32, 30, 6, d, N, 1.6); rueda([[6, -13], [14, -15], [14, 15], [6, 13]], '#8fd2ff', N, 1.4); caja(-22, -12, 5, 24, 2, '#6fb4e0'); if (o.raya) for (const s of [-1, 1]) caja(-36, s * 5 - 2.6, 70, 5.2, 1, o.raya); if (o.cruz) { caja(-9, -2.6, 14, 5.2, 1, o.cruz); caja(-4.6, -7, 5.2, 14, 1, o.cruz); } for (const s of [-1, 1]) { elip(35, s * 11, 3, 4, '#fff6c8', N, 1); caja(-38, s * 11 - 3, 4, 6, 1, '#ff3a3a'); } }
  // sonidos comunes de las tandas
  for (const [k, fn] of Object.entries({
    jump: a => { tone(a, 'square', 260, 620, .13, .035, 0, 2200); noiseBurst(a, .08, .05, 'bandpass', 1200); }, powerup: a => { [523, 659, 784, 1047].forEach((f, i) => tone(a, 'triangle', f, f, .1, .05, i * .06)); },
    warp: a => { tone(a, 'sine', 900, 180, .22, .06); noiseBurst(a, .2, .07, 'bandpass', 700); }, trap: a => { noiseBurst(a, .09, .16, 'lowpass', 900); tone(a, 'square', 240, 110, .09, .05, 0, 1300); }
  })) if (!SFX_EXTRA[k]) SFX_EXTRA[k] = fn;
  // fuego en el suelo: una sola masa de llamas que se funden. cols: [borde, oscuro, vivo, claro]
  function fogata(R, S, t, k, cols, luzc) {
    const g = ctx, n = Nuevas.pocos() ? 5 : 8; Pulido.stamp('burn', '#0c0808', 0, 0, R * 1.5, .75 * k, R * 1.35); g.globalAlpha = 1; Nuevas.luz(0, 0, R * 1.9, luzc, .45 * k);
    for (let j = 0; j < 4; j++) { const m = [1.16, 1, .68, .36][j]; g.globalAlpha = k; g.fillStyle = cols[j]; g.beginPath(); g.ellipse(0, R * .12, R * .6 * m * k, R * .4 * m * k, 0, 0, Math.PI * 2); for (let i = 0; i < n; i++) { const a = i * 2.4 + S, d = R * .58 * Math.sqrt(Nuevas.sd(S + i * 3)), w = .72 + .28 * Math.sin(t * 12 + i * 2.3), r = R * (.24 + .13 * Nuevas.sd(S + i)) * k * m; Materias.lengua(g, Math.cos(a) * d, Math.sin(a) * d * .8 + 3, r, -Math.PI / 2 + .34 * Math.sin(t * 6 + i * 2), r * (1.7 + 1.3 * w)); } g.fill(); }
    g.globalAlpha = 1;
  }
  // zanja recta en el suelo hacia +X: bordes rotos, fondo oscuro y luz dentro. k: 0-1 lo abierta que está
  function zanja(L, w, S, k, c, luzc) {
    const n = max(6, floor(L / 42)), P1 = [], P2 = [], sdd = Nuevas.sd; for (let i = 0; i <= n; i++) { const u = i / n, h = w * k * (sin(PI * min(1, .12 + u * .95)) * .7 + .3 * sdd(S + i)), x = L * u + (sdd(S + i * 7) - .5) * 14; P1.push([x, -h]); P2.unshift([x + 8 * (sdd(S + i * 5) - .5), h * (.7 + .6 * sdd(S + i * 3))]); }
    rueda(P1.concat(P2), '#0a0710', '#2c2430', 3); const m = q => P1.concat(P2).map(([x, y]) => [x, y * q]); if (c) { rueda(m(.62), c[0]); rueda(m(.36), c[1]); rueda(m(.14), c[2]); if (luzc) for (let i = 1; i < 5; i++) Nuevas.luz(L * i / 5, 0, w * 3.4, luzc, .5 * k); }
    for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, x = L * (i + .5) / n, a = s * (.7 + .8 * sdd(S + i * 9)), l = w * (1 + 1.6 * sdd(S + i * 11)) * k; Nuevas.trazo([x, s * w * .5 * k, x + Math.cos(a) * l, s * w * .5 * k + Math.sin(a) * l], 2.2, '#140f18', .8); }
  }
  return { fogata, zanja, N, rgb, tono, grande, suena, sinDaño, entra, bala, aTraves, factor, tajo, pega, puño, embiste, choca, rayo, atrae, suelto, teñida, copia, ficha, blanco, dice, px, mias, recto, rueda, disco, elip, caja, monta, caza, muerde, dispara, cura, comeBalas, asusta, veloz, ojo, coche, dif };
})();
