'use strict';
// =============================================================== técnicas nuevas de los personajes clásicos (beta): motor
// Cada técnica es una ZONA (zones, type 'evoz', fx 'nn', k = nombre) o un ESTADO del jugador (P.nuK, P.nuT, P.nuL).
//  · Nuevas.V[k] = { s(z,t,f) dibujo en el suelo, a(z,t,f) por encima de todos, p(z,dt) lógica (solo el anfitrión, con P = dueño), fin(z) al acabar }
//  · Nuevas.C[id]() lanza la técnica (la llaman EVO y useUlt); Nuevas.S[id](Q) dibuja lo que el personaje lleva puesto siempre.
//  · Nuevas.J[k] = { bajo(Q,t,f), sobre(Q,t,f), cuerpo(Q,t,f,a) → sustituye a la ficha, mueve(dt,mx,my) → movimiento propio, p(dt), fin() }
// El lienzo llega ya en el centro de la zona o del jugador (0,0) y con las unidades del mundo. Todo sale de z.t, z.seed y game.t: el invitado lo ve igual.
// Lo que se mueve lleva z.mv = 1 (viaja x, y, a, len, kick y hitT). Un mob atado a una zona (ancla) puede taparse, encogerse o flotar: z.tapa, z.esc, z.alto.
const Nuevas = (() => {
  const { sin, cos, PI, min, max, abs, hypot, atan2, floor, pow } = Math, T = PI * 2;
  const sat = x => x < 0 ? 0 : x > 1 ? 1 : x, sua = x => { x = sat(x); return x * x * (3 - 2 * x); }, sal = x => 1 - pow(1 - sat(x), 3), sd = n => { const v = sin(n * 12.9898 + 4.137) * 43758.5453; return v - floor(v); };
  const V = {}, J = {}, S = {}, C = {}, FIG = {} /* fichas de skins propias: FIG[skin](c, o, t), mirando a +Y */, ancla = new WeakMap(), MUDO = new Set(['anima', 'hermano', 'rayo', 'omni', 'impostor', 'elastico', 'armadura', 'mercenario', 'conejo', 'arrendajo', 'mapache', 'aura', 'visor']) /* ya sacan su propio rótulo */, pocos = () => OPT.fx === 'bajo';
  const aparece = (t, l, a, b) => min(sat(t / (a || .15)), sat((l - t) / (b || .25)));
  // ------------------------------------------------------------------ zonas y estados
  function zona(k, x, y, r, life, o, e) {
    const z = Object.assign({ type: 'evoz', fx: 'nn', k, x, y, r, t: 0, life, tick: 0, dps: 0, slow: 0, col: P.c.color, seed: floor(Math.random() * 997), a: P.angle, len: 0, mv: 0 }, o || {});
    zones.push(z); if (e) ancla.set(z, e); return z;
  }
  const mob = z => ancla.get(z);
  function paso(z, dt) {   // desde updateOwnedZones: P es el dueño
    const d = V[z.k], e = ancla.get(z);
    if (e) { if (e.dead) { if (!z.suelto) { z.suelto = 1; z.life = min(z.life, z.t + (z.cola || .25)); } } else { z.x = e.x; z.y = e.y; } }
    if (z.sigue && !P.dead) { z.x = P.x; z.y = P.y; }
    if (z.kick > 0) z.kick = max(0, z.kick - dt * 5);
    if (d && d.p) d.p(z, dt, e);
    if (z.t + dt >= z.life && !z.nuFin) { z.nuFin = 1; if (d && d.fin) d.fin(z, e); }
  }
  function estado(k, life, o) { if (P.nuK) fin(); P.nuK = k; P.nuT = game.t; P.nuL = life; if (o) Object.assign(P, o); }
  function fin() { const d = J[P.nuK]; P.nuK = ''; if (d && d.fin) d.fin(); }
  function tick(dt) { if (P.nuAlt) { P.nuAlt = max(0, P.nuAlt - dt); } if (!P.nuK) return; const d = J[P.nuK]; if (!d || P.dead) { P.nuK = ''; return; } if (d.p) d.p(dt, game.t - P.nuT); if (P.nuK && game.t - P.nuT >= P.nuL) fin(); }
  const en = (Q, k) => Q && Q.nuK === k;
  function mueve(dt, mx, my) { const d = P.nuK && J[P.nuK]; if (!d || !d.mueve) return false; return d.mueve(dt, mx, my, game.t - P.nuT) !== false; }
  const lleva = Q => !!(Q.nuK && J[Q.nuK] && J[Q.nuK].mueve);
  function anda(dx, dy) { P.x = clamp(P.x + dx, P.r, WORLD.w - P.r); P.y = clamp(P.y + dy, P.r, WORLD.h - P.r); }
  // ------------------------------------------------------------------ combate (el daño va sin P.wDmg: lo pone NV.hurt)
  const grande = e => e.type === 'jefe', vivos = (x, y, r) => NV.foes(x, y, r);
  const da = (e, d, fx, x, y) => NV.hurt(e, d, fx, x, y);
  function cerca(n, r, x, y) { return aiNearest(x === undefined ? P.x : x, y === undefined ? P.y : y, n, r); }
  function delante(n, R, arc) { return skInCone(P.x, P.y, P.angle, R, arc).sort((p, q) => d2(p.x, p.y, P.x, P.y) - d2(q.x, q.y, P.x, P.y)).slice(0, n); }
  const pose = (k, d, h) => { P.anim = { k, s: game.t, d, h: h === undefined ? .15 : h }; };   // mantiene las manos de la ficha en ese gesto (posturas.js)
  // las balas enemigas que entran en el círculo salen devueltas contra los mobs
  function devuelve(x, y, R, d, o) {
    let n = 0; const vuelven = [];
    ebullets = ebullets.filter(b => { if (d2(b.x, b.y, x, y) > R * R) return true; n++; vuelven.push(b); return false; });
    for (const b of vuelven) { const e = aiNearest(b.x, b.y, 1, 520)[0], a = e ? atan2(e.y - b.y, e.x - b.x) : atan2(b.y - y, b.x - x); bulletOut(b.x, b.y, a, 760, d * P.wDmg, Object.assign({ life: .9, hitsLeft: 1, r: max(5, b.r || 5), color: b.color || '#fca5a5', knock: 10, style: 'nvorb' }, o)); }
    return n;
  }
  const luego = (t, fn) => NV.after(t, fn), veces = (n, c, fn) => NV.rep(n, c, fn);
  const tiembla = n => { game.shake = max(game.shake, n); };
  function arrastra(e, x, y, k) { if (grande(e)) return; e.x += (x - e.x) * k; e.y += (y - e.y) * k; }
  // ------------------------------------------------------------------ dibujo
  const kits = new Map();
  function kit(A, B) { const k = A + B; let q = kits.get(k); if (!q || q.g !== ctx) { q = Horda.kit(ctx, A, B, 0); q.g = ctx; kits.set(k, q); } return q; }
  function lugar(x, y, a, k, fn) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (k && k !== 1) ctx.scale(k, k); fn(); ctx.restore(); }
  function luz(x, y, r, rgb, al) { if (al <= .01 || r <= 0) return; const g = ctx, a = g.globalAlpha, c = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * min(1, al); g.drawImage(rkGlowSpr(rgb), x - r, y - r, r * 2, r * 2); g.globalAlpha = a; g.globalCompositeOperation = c; }
  function humo(x, y, r, al) { if (al <= .01) return; const a = ctx.globalAlpha; ctx.globalAlpha = a * min(1, al); ctx.drawImage(rkSmokeSpr(), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = a; }
  function sombra(x, y, a, b, al) { const g = ctx, q = g.globalAlpha; g.globalAlpha = q * (al === undefined ? .34 : al); g.fillStyle = '#05060c'; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, T); g.fill(); g.globalAlpha = q; }
  function trazo(p, w, c, al) { const g = ctx; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.strokeStyle = c; g.lineWidth = w; if (al !== undefined) { const q = g.globalAlpha; g.globalAlpha = q * al; g.stroke(); g.globalAlpha = q; } else g.stroke(); }
  // cinta que se afila: pts = [x,y,…], ancho según u (0 principio, 1 final)
  function cinta(p, w, c, borde, bw) {
    const n = p.length / 2, I = [], D = [];
    for (let i = 0; i < n; i++) { const a = max(0, i - 1), b = min(n - 1, i + 1), dx = p[b * 2] - p[a * 2], dy = p[b * 2 + 1] - p[a * 2 + 1], d = hypot(dx, dy) || 1, h = w(i / (n - 1)) / 2; I.push(p[i * 2] - dy / d * h, p[i * 2 + 1] + dx / d * h); D.push(p[i * 2] + dy / d * h, p[i * 2 + 1] - dx / d * h); }
    const g = ctx; g.beginPath(); g.moveTo(I[0], I[1]); for (let i = 1; i < n; i++) g.lineTo(I[i * 2], I[i * 2 + 1]); for (let i = n - 1; i >= 0; i--) g.lineTo(D[i * 2], D[i * 2 + 1]); g.closePath();
    if (c) { g.fillStyle = c; g.fill(); } if (borde) { g.lineJoin = 'round'; g.strokeStyle = borde; g.lineWidth = bw || 1.4; g.stroke(); }
  }
  function curva(x0, y0, cx, cy, x1, y1, n) { const p = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; p.push(v * v * x0 + 2 * v * u * cx + u * u * x1, v * v * y0 + 2 * v * u * cy + u * u * y1); } return p; }
  // relámpago que cambia 14 veces por segundo
  function chispazo(x0, y0, x1, y1, s, amp, c, w) {
    const q = floor(game.t * 14), d = hypot(x1 - x0, y1 - y0) || 1, n = max(3, min(14, floor(d / 20))), nx = -(y1 - y0) / d, ny = (x1 - x0) / d, p = [];
    for (let i = 0; i <= n; i++) { const u = i / n, k = i && i < n ? (sd(s + i * 3.1 + q * 7.7) - .5) * 2 * amp : 0; p.push(x0 + (x1 - x0) * u + nx * k, y0 + (y1 - y0) * u + ny * k); }
    const g = ctx, m = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; trazo(p, w * 3.4, c, .32); trazo(p, w * 1.5, c, .85); g.globalCompositeOperation = m; trazo(p, w * .7, '#ffffff', .95);
  }
  // cosas que salen despedidas y frenan: fn(i, x, y, u, ángulo)
  function vuelan(n, s, t, life, sp, fn, a0, abre) { for (let i = 0; i < n; i++) { const L = life * (.65 + .35 * sd(s + i)), u = t / L; if (u >= 1) continue; const a = a0 === undefined ? T * (i + sd(s + i * 2.3)) / n : a0 + (sd(s + i * 2.3) - .5) * 2 * abre, v = sp * (.45 + .75 * sd(s + i * 5.1)), d = v * (1 - Math.exp(-t * 4.2)) / 4.2 * 3; fn(i, cos(a) * d, sin(a) * d, u, a); } }
  function chispas(n, s, t, life, sp, c, a0, abre) { if (t >= life) return; const g = ctx, m = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; vuelan(pocos() ? n >> 1 : n, s, t, life, sp, (i, x, y, u, a) => { const l = 13 * (1 - u); trazo([x, y, x - cos(a) * l, y - sin(a) * l], 2.4 * (1 - u) + .4, i % 3 ? c : '#ffffff', 1 - u); }, a0, abre); g.globalCompositeOperation = m; }
  const tonoPolvo = new Map();
  function polvo(r, s, t, life, c) {   // corona de polvo levantado: nubecitas con volumen que se abren y se deshacen
    if (t >= life || t < 0) return; const f = t / life, n = pocos() ? 6 : 10, g = ctx, q = g.globalAlpha; c = c || '#b9a68c';
    let k = tonoPolvo.get(c); if (!k) { if (tonoPolvo.size > 30) tonoPolvo.clear(); tonoPolvo.set(c, k = Volumen.humo(Pulido.mix(c, '#1c1822', .5), Pulido.mix(c, '#1c1822', .2), Pulido.mix(c, '#ffffff', .25))); }
    for (let i = 0; i < n; i++) { const a = T * i / n + sd(s + i) * .5, d = r * (.35 + .7 * sal(f)) * (.8 + .3 * sd(s + i * 3)); Volumen.pon('polvo', k, .05 + f * .17, cos(a) * d, sin(a) * d, r * (.15 + .13 * sd(s + i * 7)) * (.7 + .85 * f) + 4, a + i, q * .78 * (1 - f * f)); }
    g.globalAlpha = q;
  }
  const rotos = new Map();
  function grietas(r, s, al, c, al2) {   // roturas del suelo que salen de (0,0); se guardan
    const k = s % 23 + '|' + Math.round(r / 12); let p = rotos.get(k);
    if (!p) { p = new Path2D(); const n = 7; for (let i = 0; i < n; i++) { let a = T * (i + sd(s + i) * .6) / n, x = cos(a) * r * .08, y = sin(a) * r * .08; const L = r * (.6 + .4 * sd(s + i * 9)); p.moveTo(x, y); for (let q = 1; q <= 5; q++) { a += (sd(s + i * 13 + q) - .5) * .9; x += cos(a) * L / 5; y += sin(a) * L / 5; p.lineTo(x, y); if (q === 3) { const b = a + (sd(s + i + 40) > .5 ? .8 : -.8); p.lineTo(x + cos(b) * L * .22, y + sin(b) * L * .22); p.moveTo(x, y); } } } if (rotos.size > 160) rotos.clear(); rotos.set(k, p); }
    const g = ctx, q = g.globalAlpha; g.lineCap = g.lineJoin = 'round'; g.globalAlpha = q * al; g.strokeStyle = '#0b0a10'; g.lineWidth = max(2.4, r * .035); g.stroke(p); if (c) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = q * (al2 === undefined ? al : al2); g.strokeStyle = c; g.lineWidth = max(1.1, r * .015); g.stroke(p); g.globalCompositeOperation = 'source-over'; } g.globalAlpha = q;
  }
  function onda(r, f, c, w) { if (f >= 1) return; const g = ctx, q = g.globalAlpha, m = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; g.strokeStyle = c; g.globalAlpha = q * (1 - f) * .9; g.lineWidth = (w || 10) * (1 - f) + .6; g.beginPath(); g.arc(0, 0, r * sal(f), 0, T); g.stroke(); g.globalCompositeOperation = m; g.globalAlpha = q; }
  function letras(s, x, y, tam, c, o, rot, fuente) { const g = ctx; g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.font = `900 ${tam}px ${fuente || 'Impact, "Arial Black", sans-serif'}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = o || '#120a14'; g.lineWidth = tam * .24; g.strokeText(s, 0, 0); g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); }
  // globito de cómic: aparece dando un salto
  function onoma(s, x, y, tam, c, o, t, life, rot) { if (t > life) return; const k = t < .12 ? .4 + 7 * t : 1.24 - .24 * sat((t - .12) / .1), q = ctx.globalAlpha; ctx.globalAlpha = q * sat((life - t) / .2); letras(s, x, y, tam * k, c, o, rot || 0); ctx.globalAlpha = q; }
  function estrella(r1, r2, n, c, o, w, rot) { const g = ctx; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (rot || 0) + PI * i / n, r = i % 2 ? r2 : r1; g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (o) { g.lineJoin = 'round'; g.strokeStyle = o; g.lineWidth = w || 1.5; g.stroke(); } }
  // ficha de un personaje (o de una skin) para acompañantes; filtro: matiz ya pre-dibujado
  const fichas = new Map();
  function personaje(id, piel) { const c = CHARS.find(q => q.id === id) || Variantes.PERS[id]; return piel && SKD[piel] ? skMake(c, piel) : c; }
  function ficha(id, piel, x, y, a, k, o) { const key = id + (piel || ''); let c = fichas.get(key); if (!c) { c = personaje(id, piel); if (!c) return; fichas.set(key, c); } drawAvatar(c, x, y, a, Object.assign({ t: game.t, scale: k || 1, noShadow: true }, o)); }
  const tenidas = new Map();
  function tenida(id, piel, filtro) {   // la ficha en otro color, guardada mirando a la derecha (96 px = 48 unidades por lado)
    const k = id + piel + filtro; let c = tenidas.get(k); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 240; const g = c.getContext('2d'); g.translate(120, 120); g.scale(2.5, 2.5); const b = document.createElement('canvas'); b.width = b.height = 240; const h = b.getContext('2d'); h.translate(120, 120); h.scale(2.5, 2.5);
    withCtx(h, () => drawAvatar(personaje(id, piel), 0, 0, 0, { t: 1, scale: 1, noShadow: true })); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = filtro; g.drawImage(b, 0, 0); tenidas.set(k, c); return c;
  }
  // ------------------------------------------------------------------ enganches del dibujo
  let lista = [];
  const ve = (z, m) => { const x = z.x - cam.x, y = z.y - cam.y; return x > -m && y > -m && x < VW + m && y < VH + m; };
  function capa(z, x, y, c) { const d = V[z.k]; if (!d || !d[c]) return; const g = ctx, w = d.rayo && z.len > 5 && c === 'a' ? Escena.contact(z.x, z.y, z.a, z.len, typeof d.rayo === 'function' ? d.rayo(z) : d.rayo, z.x - x, z.y - y) : null; g.save(); g.translate(x, y); g.lineCap = g.lineJoin = 'round'; try { d[c](z, z.t, z.t / z.life); } finally { g.restore(); Escena.finish(w, d.rcol || '#cfe6ff'); } }
  SKZ.nn = (z, x, y) => capa(z, x, y, 's');
  function aire(cx, cy) { for (const z of zones) if (z.fx === 'nn' && V[z.k]?.a && ve(z, (z.len || 0) + (z.r || 0) + 260)) capa(z, z.x - cx, z.y - cy, 'a'); }
  function jug(Q, c, x, y, a) { const d = Q.nuK && J[Q.nuK]; if (!d || !d[c]) return false; const t = game.t - Q.nuT, g = ctx; g.save(); g.translate(x, y); g.lineCap = g.lineJoin = 'round'; let r; try { r = d[c](Q, t, t / Q.nuL, a); } finally { g.restore(); } return r !== false; }
  const cuerpo = (Q, x, y, a) => jug(Q, 'cuerpo', x, y, a);
  function siempre(Q, cx, cy) { const d = S[Q.c.id]; if (!d || (Q.skin && !Q.c.de)) return; ctx.save(); ctx.translate(Q.x - cx, Q.y - cy); ctx.lineCap = ctx.lineJoin = 'round'; try { d(Q, game.t); } finally { ctx.restore(); } }   // lo que se lleva puesto (anillo de Sonic, Denjin…)
  const bajo = (Q, cx, cy) => jug(Q, 'bajo', Q.x - cx, Q.y - cy, Q.angle), sobre = (Q, cx, cy) => jug(Q, 'sobre', Q.x - cx, Q.y - cy, Q.angle);
  function nuevo() { lista = []; for (const z of zones) if (z.fx === 'nn') { const d = V[z.k]; if (d && d.pos) d.pos(z, z.t, z.t / z.life); if (z.tapa || z.esc || z.alto) lista.push(z); } }
  // qué le pasa al dibujo de este mob: null, o { tapa, esc, alto }
  function delMob(e) { if (!lista.length) return null; for (const z of lista) { const m = ancla.get(z); if (m ? m === e : z.o === undefined && !z.suelto && d2(z.x, z.y, e.x, e.y) < 90) return z; } return null; }
  const boom = (x, y, r, d, mat, c) => explosionAt(x, y, d * P.wDmg, r, c || P.c.color, false, mat === undefined ? undefined : Estallidos.LISTA.indexOf(mat));
  return { V, J, S, C, FIG, MUDO, boom, siempre, zona, mob, ancla, paso, estado, fin, tick, en, mueve, lleva, anda, grande, vivos, da, cerca, delante, luego, veces, tiembla, arrastra, pose, devuelve, kit, lugar, luz, humo, sombra, trazo, cinta, curva, chispazo, vuelan, chispas, polvo, grietas, onda, letras, onoma, estrella, ficha, personaje, tenida, aire, cuerpo, bajo, sobre, nuevo, delMob, pocos, aparece, sat, sua, sal, sd, T };
})();
// ------------------------------------------------------------------ sonidos propios de estas técnicas
Object.assign(SFX_EXTRA, {
  whip(a) { noiseBurst(a, .16, .05, 'bandpass', 900); noiseBurst(a, .05, .16, 'highpass', 3200, .14); tone(a, 'sine', 300, 1300, .15, .03); },
  glass(a) { noiseBurst(a, .08, .16, 'highpass', 4200); for (let i = 0; i < 7; i++) tone(a, 'triangle', 2200 + Math.random() * 3200, 1800 + Math.random() * 900, .12 + Math.random() * .16, .022, .02 + i * .028); },
  bounce(a) { tone(a, 'sine', 120, 420, .16, .1); tone(a, 'sine', 420, 180, .14, .05, .12); },
  bubble(a) { tone(a, 'sine', 240, 760, .13, .06); tone(a, 'sine', 420, 980, .09, .03, .06); },
  rocket(a) { noiseBurst(a, .9, .09, 'lowpass', 700, 0, .2); tone(a, 'sawtooth', 70, 190, .9, .03, 0, 420); },
  whoosh(a) { noiseBurst(a, .42, .11, 'bandpass', 760, 0, .08); },
  roar(a) { tone(a, 'sawtooth', 130, 58, .75, .09, 0, 620, .05); tone(a, 'sawtooth', 137, 64, .75, .07, 0, 480, .05); noiseBurst(a, .6, .07, 'bandpass', 380, .02); },
  splat(a) { noiseBurst(a, .12, .14, 'lowpass', 900); tone(a, 'sine', 260, 70, .14, .08); },
  laser(a) { tone(a, 'sawtooth', 1500, 380, .12, .025, 0, 3600); },
  jet(a) { noiseBurst(a, 1.5, .12, 'bandpass', 520, 0, .5); tone(a, 'sawtooth', 210, 74, 1.5, .035, 0, 900, .5); },
  taladrillo(a) { for (let i = 0; i < 4; i++) { noiseBurst(a, .12, .07, 'bandpass', 2400, i * .2); tone(a, 'square', 170, 340, .12, .025, i * .2, 1800); } },
  alarma(a) { for (let i = 0; i < 3; i++) { tone(a, 'square', 620, 620, .13, .035, i * .3, 1500); tone(a, 'square', 465, 465, .13, .035, .15 + i * .3, 1500); } },
  bocina(a) { tone(a, 'square', 392, 392, .3, .035, 0, 1300); tone(a, 'square', 494, 494, .3, .035, 0, 1300); },
  balido(a) { for (let i = 0; i < 6; i++) tone(a, 'sawtooth', 520 - i * 14, 470 - i * 14, .07, .035, i * .065, 1500); },
  tun(a) { tone(a, 'sine', 170, 62, .18, .22); noiseBurst(a, .05, .1, 'lowpass', 700); },
  relincho(a) { for (let i = 0; i < 9; i++) tone(a, 'sawtooth', 980 - i * 62, 820 - i * 50, .06, .03, i * .055, 2300); },
  cascos(a) { for (let i = 0; i < 6; i++) tone(a, 'triangle', 420, 170, .05, .07, i * .1 + (i % 3) * .015); },
  galope(a) { tone(a, 'triangle', 380, 150, .05, .06); },
  cadenas(a) { for (let i = 0; i < 12; i++) noiseBurst(a, .035, .06, 'bandpass', 2500 + Math.random() * 2600, i * .024); },
  aleteo(a) { for (let i = 0; i < 4; i++) noiseBurst(a, .07, .06, 'lowpass', 900, i * .09); },
  hielo(a) { noiseBurst(a, .3, .06, 'highpass', 3000); tone(a, 'triangle', 1500, 2600, .25, .03); tone(a, 'triangle', 2100, 1300, .3, .02, .08); },
  campana(a) { for (const [f, v] of [[880, .06], [1320, .035], [2210, .02]]) tone(a, 'sine', f, f * .99, .9, v); },
  oohh(a) { tone(a, 'sawtooth', 220, 165, .6, .03, 0, 700, .1); tone(a, 'sawtooth', 277, 208, .6, .025, 0, 700, .1); },
});
