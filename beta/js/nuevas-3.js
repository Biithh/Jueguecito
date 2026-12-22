'use strict';
// Técnicas nuevas, 2.ª tanda: Jonesy, Escopetera, Mago, Link (Q), Thor, Tung Tung, Kirby, Samus (motor en nuevas.js)
(() => {
  const { V, J, S, C, zona, mob, estado, fin, anda, grande, vivos, da, cerca, delante, luego, veces, tiembla, arrastra, pose, devuelve, kit, lugar, luz, humo, sombra, trazo, cinta, curva, chispazo, vuelan, chispas, polvo, grietas, onda, letras, onoma, estrella, ficha, pocos, sat, sua, sal, sd, T, boom } = Nuevas;
  const { sin, cos, PI, min, max, abs, hypot, atan2, floor } = Math;
  const add = fn => { const g = ctx, m = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(g); g.globalCompositeOperation = m; };
  const poli = (p, c, o, w) => { const g = ctx; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (o) { g.lineJoin = 'round'; g.strokeStyle = o; g.lineWidth = w || 1.6; g.stroke(); } };
  // algo que vuela en arco desde el jugador: la zona está en el destino, a/len apuntan a la mano
  const vuelo = (z, u, alto) => [cos(z.a) * z.len * (1 - u), sin(z.a) * z.len * (1 - u) - alto * sin(u * PI)];
  const lanza = (k, p, r, life, o) => zona(k, p.x, p.y, r, life, Object.assign({ a: atan2(P.y - p.y, P.x - p.x), len: hypot(P.x - p.x, P.y - p.y) }, o));

  // ================================================================ Jonesy: Granada de onda de choque + barricada por piezas + grieta
  C.recluta = () => {
    const p = H.aim(380); lanza('choque', p, 135, 1.25); sfx('throw'); luego(.36, () => {
      for (const e of vivos(p.x, p.y, 135)) da(e, 95, { kb: 480, stun: .7 }, p.x, p.y); const d = hypot(P.x - p.x, P.y - p.y);
      if (d < 165) { P.nuA = d > 4 ? atan2(P.y - p.y, P.x - p.x) : P.angle; estado('lanzado', .42); P.nuAlt = max(P.nuAlt || 0, .5); sfx('whoosh'); } tiembla(10); sfx('bubble'); sfx('boom');
    });
  };
  J.lanzado = { mueve(dt, mx, my, t) { const v = 860 * (1 - t / .5); anda(cos(P.nuA) * v * dt, sin(P.nuA) * v * dt); }, cuerpo(Q, t, f, a) { const h = 34 * sin(f * PI); sombra(3, 14, 15 - h * .1, 8, .3); for (let i = 0; i < 6; i++) { const y = (i - 2.5) * 6; lugar(0, -h, Q.nuA, 1, () => trazo([-20 - 18 * sd(i), y, -52 - 26 * sd(i * 3), y], 1.8, '#d8ccff', .7 * (1 - f))); } drawAvatar(Q.c, 0, -h, a + f * T, { t: game.t, noShadow: true, scale: 1 + h * .004 }); } };
  function granada(t) { const { ball, O, D } = kit('#9b7bff', '#4a2bb0'); O('M-4 -8L4 -8L4 8L-4 8Z', '#2c3142', '#0b0d16', 1.5); luz(0, 0, 22, '160,120,255', .8); poli([0, -10, 8.6, -5, 8.6, 5, 0, 10, -8.6, 5, -8.6, -5], '#8f6bff', '#160b38', 1.8); poli([0, -10, 0, 0, -8.6, 5, -8.6, -5], '#c9b6ff', null); poli([0, -6, 4, 0, 0, 6, -4, 0], '#ffffff', null); }
  V.choque = {
    s(z, t) { const q = t - .36; if (q < 0) { const [x, y] = vuelo(z, t / .36, 0); sombra(x, y + 6, 9, 5, .35); return; } grietas(z.r * .8, z.seed, 1 - sat((q - .4) / .45), '#a98bff', 1 - sat(q / .5)); },
    a(z, t) {
      const g = ctx, q = t - .36; if (q < 0) { const [x, y] = vuelo(z, t / .36, 80); lugar(x, y, t * 15, 1, () => granada(t)); return; } const f = q / .5; if (f >= 1.4) return;
      if (f < 1) { const r = z.r * sal(f) + 8, e = 1 - f; g.save(); g.globalAlpha = e * .55; const gr = g.createRadialGradient(0, 0, r * .55, 0, 0, r); gr.addColorStop(0, 'rgba(120,80,255,0)'); gr.addColorStop(.8, 'rgba(150,110,255,.45)'); gr.addColorStop(1, 'rgba(235,225,255,.95)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, T); g.fill(); g.globalAlpha = e; g.strokeStyle = '#f2ecff'; g.lineWidth = 5 * e + 1; g.stroke();
        g.lineWidth = 1.4; g.globalAlpha = e * .7; for (let i = 0; i < 18; i++) { const a = i * T / 18 + z.seed, d = r * (.82 - .22 * (i % 3)), s = 11 * (.6 + f * .6); g.beginPath(); for (let j = 0; j < 6; j++) g.lineTo(cos(a) * d + cos(j * PI / 3 + a) * s, sin(a) * d + sin(j * PI / 3 + a) * s); g.closePath(); g.stroke(); } g.restore(); }
      luz(0, 0, z.r * 1.2, '165,130,255', (1 - q / .22)); vuelan(pocos() ? 7 : 14, z.seed, q, .7, 420, (i, x, y, u, a) => lugar(x, y, a, 1 - u, () => poli([12, 0, 0, 4.5, -7, 0, 0, -4.5], i % 2 ? '#d7c8ff' : '#8f6bff', '#160b38', 1.3)));
    },
  };
  // barricada de Fortnite: tres paneles que se levantan uno tras otro. mat: 0 madera, 1 piedra, 2 metal (según las mejoras del muro)
  const MAT = [['#c58f4e', '#8a5a26', '#3a220b', '#e8bd7e'], ['#a3a7b1', '#6c717d', '#24262d', '#d4d8e0'], ['#7f97ad', '#4c6177', '#141d28', '#c9dcec']];
  Nuevas.barricada = (w, cx, cy) => {
    const g = ctx, x0 = w.x1 - cx, y0 = w.y1 - cy, L = hypot(w.x2 - w.x1, w.y2 - w.y1), n = max(3, Math.round(L / 50)), l = L / n, m = MAT[min(2, w.mat || 0)]; g.save(); g.translate(x0, y0); g.rotate(atan2(w.y2 - w.y1, w.x2 - w.x1));
    for (let i = 0; i < n; i++) {
      const c = abs(i - (n - 1) / 2), t = w.t - c * .11; if (t <= 0) continue; const k = t < .16 ? 1.5 - 3.1 * t : 1, al = sat(t / .06); g.save(); g.globalAlpha *= al; g.translate(l * (i + .5), 0); g.scale(k, k); const h = 9.5; sombra(4, 9, l / 2, 7, .35);
      rrect(-l / 2 + .8, -h, l - 1.6, h * 2, 2.5); g.fillStyle = m[1]; g.fill(); g.strokeStyle = m[2]; g.lineWidth = 2.2; g.stroke(); g.fillStyle = m[0]; g.fillRect(-l / 2 + 2.4, -h + 1.6, l - 4.8, h * 2 - 6);
      if (!w.mat) { trazo([-l / 2 + 3, -2.6, l / 2 - 3, -2.6], 1.4, m[2], .7); trazo([-l / 2 + 3, 2, l / 2 - 3, 2], 1.4, m[2], .7); trazo([-l * .28, -h + 2, -l * .1, h - 5], 4.2, m[1]); trazo([l * .28, -h + 2, l * .1, h - 5], 4.2, m[1]); for (const x of [-l / 2 + 5, l / 2 - 5]) for (const y of [-5.6, 3.4]) { g.fillStyle = m[2]; g.beginPath(); g.arc(x, y, 1.3, 0, T); g.fill(); } }
      else if (w.mat === 1) { trazo([-l / 2 + 2, -1, l / 2 - 2, -1], 1.5, m[2], .75); for (const [x, y] of [[-l * .2, -1], [l * .16, -1]]) trazo([x, -h + 2, x, y], 1.5, m[2], .75); for (const x of [-l * .34, 0, l * .33]) trazo([x, -1, x, h - 4], 1.5, m[2], .75); }
      else { trazo([-l / 2 + 4, h - 5, l / 2 - 4, -h + 3], 3, m[3], .75); trazo([-l / 2 + 4, -h + 3, l / 2 - 4, h - 5], 3, m[1]); for (const x of [-l / 2 + 5, l / 2 - 5]) for (const y of [-5.6, 3.4]) { g.fillStyle = m[3]; g.strokeStyle = m[2]; g.lineWidth = 1; g.beginPath(); g.arc(x, y, 2, 0, T); g.fill(); g.stroke(); } }
      trazo([-l / 2 + 4, -h + 2.4, l / 2 - 5, -h + 2.4], 1.6, m[3], .9);
      if (t < .32) { const q = 1 - t / .32; g.globalAlpha = q; g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#7fd0ff'; g.lineWidth = 2; rrect(-l / 2 - 3 * q, -h - 3 * q, l + 6 * q, h * 2 + 6 * q, 3); g.stroke(); g.fillStyle = `rgba(90,180,255,${.45 * q})`; g.fill(); }
      g.restore();
    }
    g.restore();
  };
  // grieta de Fortnite: el cielo rajado, un relámpago de cristal azul con esquirlas alrededor
  const formas = new Map();
  Nuevas.grieta = (m, x, y, f) => {
    const g = ctx, t = game.t, s = floor((m.seed || .4) * 997), R = m.r * 1.55, ab = f < .26 ? sal(f / .26) * (1 + .12 * sin(f * 60)) : f > .8 ? 1 - sua((f - .8) / .2) : 1; if (ab <= .01) return;
    let F = formas.get(s); if (!F) { const n = 22, I = []; for (let i = 0; i < n; i++) { const a = i * T / n, larga = i % 2 === 0, dir = abs(cos(a + .5)); I.push([a + (sd(s + i) - .5) * .12, larga ? .42 + .75 * dir * dir + .18 * sd(s + i * 3) : .17 + .13 * dir]); } const E = []; for (let i = 0; i < 13; i++) E.push([sd(s + i * 5) * T, .5 + .75 * sd(s + i * 7), 3.5 + 7 * sd(s + i * 9), sd(s + i * 11) * T]); F = { I, E }; if (formas.size > 40) formas.clear(); formas.set(s, F); }
    const cam0 = k => { g.beginPath(); F.I.forEach(([a, r], i) => { const w = R * r * k * ab * (1 + .035 * sin(t * 13 + i * 2.3)); g.lineTo(cos(a) * w, sin(a) * w); }); g.closePath(); };
    g.save(); g.translate(x, y); luz(0, 0, R * 1.35 * ab, '60,140,255', .75); g.lineJoin = 'miter'; cam0(1.16); g.fillStyle = 'rgba(36,20,120,.85)'; g.fill(); cam0(1); const gr = g.createRadialGradient(0, 0, 0, 0, 0, R * ab); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.22, '#d5f3ff'); gr.addColorStop(.5, '#4db8ff'); gr.addColorStop(1, '#2b52ff'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#eafaff'; g.lineWidth = 2; g.stroke();
    cam0(.52); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill(); add(() => { for (let i = 0; i < 4; i++) { const [a, r] = F.I[(i * 6 + floor(t * 9)) % 22], w = R * ab; chispazo(cos(a) * w * r * .6, sin(a) * w * r * .6, cos(a) * w * (r + .35), sin(a) * w * (r + .35), s + i, 7, '#59b8ff', 1.5); } });
    for (const [a, d, l, r] of F.E) { const b = a + t * .35, D = R * d * ab * (1 + .06 * sin(t * 3 + a)); lugar(cos(b) * D, sin(b) * D, r + t * 1.5, ab, () => { poli([l, 0, -l * .3, l * .55, -l * .7, -l * .3], 'rgba(120,205,255,.9)', '#1c2a8a', 1.2); trazo([l * .6, 0, -l * .4, -l * .1], 1, '#ffffff', .8); }); }
    if (f > .3 && f < .42) luz(0, 0, R * 1.8, '190,235,255', 1 - abs(f - .36) / .06); g.restore();
  };

  // ================================================================ Escopetera: Doble cañón al suelo
  C.escopetera = () => {
    const a = P.angle, x = P.x + cos(a) * 26, y = P.y + sin(a) * 26; zona('alsuelo', x, y, 125, 1.7, { a }); for (const e of vivos(x, y, 125)) da(e, 95, { kb: 230, stun: .7 }, x, y);
    P.nuA = a + PI; estado('atras', .34); P.nuAlt = max(P.nuAlt || 0, .4); P.recoil = 1; tiembla(13); sfx('shotgun'); sfx('shotgun'); sfx('boom');
  };
  J.atras = { mueve(dt, mx, my, t) { const v = 1080 * (1 - t / .42); anda(cos(P.nuA) * v * dt, sin(P.nuA) * v * dt); }, cuerpo(Q, t, f, a) { const h = 26 * sin(f * PI); sombra(3, 14, 15, 8, .3); for (let i = 0; i < 5; i++) lugar(0, -h, Q.nuA, 1, () => trazo([-18, (i - 2) * 7, -58 - 20 * sd(i), (i - 2) * 9], 2, '#ffe2b0', .6 * (1 - f))); drawAvatar(Q.c, 0, -h, a, { t: game.t, noShadow: true, recoil: 1 }); } };
  V.alsuelo = {
    s(z, t) { const q = 1 - sat((t - 1) / .7), g = ctx; g.save(); g.globalAlpha = q; g.fillStyle = 'rgba(14,9,6,.6)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(-sin(z.a) * 9 * s, cos(z.a) * 9 * s, 26, 19, z.a, 0, T); g.fill(); } for (let i = 0; i < 26; i++) { const a = sd(i) * T, d = 105 * Math.sqrt(sd(i * 7)); g.fillStyle = '#100b08'; g.beginPath(); g.arc(cos(a) * d, sin(a) * d, 1.6 + 1.6 * sd(i * 3), 0, T); g.fill(); } g.restore(); grietas(92, z.seed, q, '#ff9b3d', 1 - sat(t / .6)); onda(z.r * 1.1, t / .32, '#ffe6bd', 16); polvo(z.r * .9, z.seed, t, .9, '#b7a48a'); },
    a(z, t) {
      const g = ctx, q = 1 - t / .2; if (q > 0) for (const s of [-1, 1]) lugar(-sin(z.a) * 9 * s, cos(z.a) * 9 * s, z.a + s * .5, 1, () => { luz(0, 0, 90 * q + 20, '255,180,80', 1); estrella(72 * q + 8, 15 * q + 3, 9, '#ff8a1f', '#4a1503', 2, z.seed); estrella(48 * q + 6, 11 * q + 2, 9, '#ffd45a', 0, 0, z.seed + .3); estrella(24 * q + 4, 8 * q, 8, '#ffffff', 0, 0, z.seed); });
      for (let i = 0; i < 6; i++) { const a = i * T / 6 + z.seed; humo(cos(a) * 80 * sal(t / .8), sin(a) * 80 * sal(t / .8) - 14 * t, 30 + 26 * t, .55 * (1 - t / 1.1)); }
      for (const s of [-1, 1]) if (t < .9) { const u = t / .75, x = -cos(z.a) * 20 - sin(z.a) * s * 60 * u, y = -sin(z.a) * 20 + cos(z.a) * s * 60 * u - 46 * abs(sin(min(1, u) * PI)); g.globalAlpha = sat((.9 - t) / .2); lugar(x, y, t * 17 * s, 1, () => { rrect(-6.5, -3.4, 13, 6.8, 1.5); g.fillStyle = '#d3222c'; g.fill(); g.strokeStyle = '#2a0508'; g.lineWidth = 1.3; g.stroke(); g.fillStyle = '#e7b43c'; g.fillRect(-6.5, -3.4, 4, 6.8); }); g.globalAlpha = 1; }
    },
  };

  // ================================================================ Mago: Hechizo oveja
  C.mago = () => {
    const L = cerca(8, 400).filter(e => !grande(e)).slice(0, 3); for (const e of cerca(3, 260)) if (grande(e)) da(e, 80, { stun: .6 });
    L.forEach((e, i) => { zona('hilo', e.x, e.y, 20, .4, { a: atan2(P.y - e.y, P.x - e.x), len: hypot(P.x - e.x, P.y - e.y) }); luego(.12 + i * .08, () => { if (e.dead) return; da(e, 10, { kb: 0, stun: 3 }); const z = zona('oveja', e.x, e.y, max(15, e.r), 3, { mv: 1, tapa: 1, cola: .3, a: sd(i + e.x) * T }, e); z.px = e.x; z.py = e.y; sfx('balido'); }); }); sfx('magic'); if (!L.length) zona('hilo', P.x + cos(P.angle) * 160, P.y + sin(P.angle) * 160, 20, .4, { a: P.angle + PI, len: 160 });
  };
  V.hilo = { a(z, t, f) { const g = ctx, x = cos(z.a) * z.len, y = sin(z.a) * z.len, u = sal(f * 1.8), p = []; for (let i = 0; i <= 14; i++) { const w = i / 14 * u, s = sin(w * 12 - t * 20) * 12 * sin(w * PI); p.push(x * (1 - w) - sin(z.a) * s, y * (1 - w) + cos(z.a) * s); } g.globalAlpha = 1 - sua((f - .4) / .6); add(() => trazo(p, 10, 'rgba(192,90,255,.4)')); trazo(p, 3, '#f7ddff'); for (let i = 2; i < 15; i += 3) lugar(p[i * 2] || 0, p[i * 2 + 1] || 0, t * 8 + i, 1, () => estrella(7, 2, 4, i % 2 ? '#ff8ae2' : '#fff3a6', 0)); } };
  function oveja(r, t, salto) {
    const g = ctx, k = r / 16, q = kit('#ffffff', '#c3cbe0'); g.scale(k, k); for (const [x, y] of [[8, 9], [8, -9], [-9, 9], [-9, -9]]) { const s = sin(t * 13 + x + y * .3) * 3 * salto; q.E(x + s, y, 4.4, 3, '#2b2733', '#0c0a12', 1.3); }
    g.beginPath(); for (let i = 0; i < 11; i++) { const a = i * T / 11; g.moveTo(cos(a) * 13 - 2 + 6.4, sin(a) * 11); g.arc(cos(a) * 13 - 2, sin(a) * 11, 6.4, 0, T); } g.lineWidth = 3.4; g.strokeStyle = '#1b1826'; g.stroke(); g.fillStyle = '#eef1fb'; g.fill(); q.E(-2, 0, 13, 11, '#eef1fb', null); for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 3.4 * Math.sqrt(i); g.strokeStyle = 'rgba(150,163,200,.75)'; g.lineWidth = 1.5; g.beginPath(); g.arc(cos(a) * d - 2, sin(a) * d, 3.4, a, a + 3.6); g.stroke(); } q.E(-6, -5, 6, 3.6, 'rgba(255,255,255,.9)', null, 0, -.5);
    for (const s of [-1, 1]) q.E(12, s * 9, 2.6, 5.4, '#2b2733', '#0c0a12', 1.3, s * -.35); q.E(16, 0, 8, 6.4, '#38323f', '#0c0a12', 1.6); for (const s of [-1, 1]) { q.D(18, s * 3.4, 2.3, '#ffffff', '#0c0a12', .9); q.D(18.9, s * 3.4, 1.1, '#0c0a12', null); } for (const s of [-1, 1]) q.D(23, s * 1.4, .7, '#ffb3c4', null); for (const y of [-3, 0, 3]) q.D(9.6, y, 3.4, '#ffffff', '#1b1826', 1.1);
  }
  V.oveja = {
    p(z, dt, e) { if (!e || e.dead) return; e.stun = max(e.stun || 0, .2); const v = 26 * dt; z.a += sin(z.t * 1.7 + z.seed) * dt * 1.6; e.x = clamp(e.x + cos(z.a) * v, e.r, WORLD.w - e.r); e.y = clamp(e.y + sin(z.a) * v, e.r, WORLD.h - e.r); z.x = e.x; z.y = e.y; if (!z.b && z.t > 1.6) { z.b = 1; sfx('balido'); } },
    fin(z, e) { zona('lana', z.x, z.y, 74, .9); for (const m of vivos(z.x, z.y, 74)) da(m, m === e ? 60 : 40, { kb: 60 }, z.x, z.y); sfx('bubble'); },
    s(z) { sombra(2, 6, z.r * 1.05, z.r * .75, .36); },
    a(z, t) { if (z.suelto) return; const s = t < .16 ? sal(t / .16) * 1.25 : 1, h = abs(sin(t * 6.5 + z.seed)) * 7; if (t < .35) { luz(0, 0, 46, '210,120,255', 1 - t / .35); chispas(10, z.seed, t, .4, 220, '#ff9df0'); } lugar(0, -h, z.a, s * (1 + (t > 2.6 ? .1 * sin(t * 50) : 0)), () => oveja(z.r + 1, t, 1)); const q = (t + z.seed * .1) % 1.4; if (q < .7) onoma('¡Beee!', 14, -z.r - 12, 12, '#ffffff', '#3b2358', q, .7, .08); },
  };
  V.lana = { a(z, t) { luz(0, 0, 80, '255,240,255', (1 - t / .2)); vuelan(pocos() ? 9 : 20, z.seed, t, .9, 230, (i, x, y, u) => { const g = ctx, r = (5 + 6 * sd(i)) * (1 - u * .4); g.globalAlpha = 1 - u * u; g.beginPath(); for (let j = 0; j < 4; j++) { const a = j * PI / 2 + i; g.moveTo(x + cos(a) * r * .6 + r * .62, y - 20 * u + sin(a) * r * .6); g.arc(x + cos(a) * r * .6, y - 20 * u + sin(a) * r * .6, r * .62, 0, T); } g.strokeStyle = 'rgba(70,60,100,.55)'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#f6f4ff'; g.fill(); }); ctx.globalAlpha = 1; onoma('¡PUF!', 0, -10, 20, '#ffffff', '#7a3cb5', t, .5, -.1); } };

  // ================================================================ Link: Golpe de la Trifuerza (Q)
  C.explorador = () => {
    const e = NV.strong(P.x, P.y, 1, 640)[0]; if (!e) { zona('flechaluz', P.x + cos(P.angle) * 380, P.y + sin(P.angle) * 380, 20, .5, { a: P.angle + PI, len: 380 }); NV.lineHit(P.x, P.y, P.angle, 380, 20, 200, { kb: 20 }); P.ult = .4; return; }
    P.angle = atan2(e.y - P.y, e.x - P.x); zona('flechaluz', e.x, e.y, 20, .45, { a: P.angle + PI, len: hypot(e.x - P.x, e.y - P.y) }); sfx('knife'); sfx('magic'); const n = 7 + floor((P.arrowExtra || 0) / 8) * 3, dur = .55 + n * .105, z = zona('trifuerza', e.x, e.y, 78, dur + .9, { mv: 1, n, dur, cola: .5 }, e);
    P.nuZ = z; P.nuE = e; P.nuN = 0; P.nuTot = n; luego(.18, () => { da(e, 30, { kb: 0, stun: dur + .3 }); estado('tajos', dur + .1); P.nuAlt = dur + .3; }); luego(.18 + dur, () => {
      const x = z.x, y = z.y; for (const m of vivos(x, y, 235)) da(m, 200, { kb: 150, stun: 1 }, x, y); zona('trifin', x, y, 235, 1.7); tiembla(20); game.flash = max(game.flash, .3); sfx('campana'); sfx('nuke');
    });
  };
  V.flechaluz = { a(z, t, f) { const u = sat(t / .16), x = cos(z.a) * z.len, y = sin(z.a) * z.len, g = ctx; g.globalAlpha = 1 - sua((f - .4) / .6); add(() => { trazo([x, y, x * (1 - u), y * (1 - u)], 13, 'rgba(255,215,80,.4)'); }); trazo([x, y, x * (1 - u), y * (1 - u)], 4, '#fffbe0'); lugar(x * (1 - u), y * (1 - u), z.a + PI, 1, () => { luz(0, 0, 32, '255,225,110', 1); poli([18, 0, -2, 7, 3, 0, -2, -7], '#fffbe0', '#a86e00', 1.6); }); } };
  J.tajos = {
    mueve(dt, mx, my, t) { const z = P.nuZ, e = P.nuE; if (!z) return; const k = min(P.nuTot, floor(t / .105)); if (k > P.nuN) { P.nuN = k; const b = k * 2.42 + z.seed; P.x = clamp(z.x + cos(b) * 58, P.r, WORLD.w - P.r); P.y = clamp(z.y + sin(b) * 58, P.r, WORLD.h - P.r); P.recoil = 1; if (e && !e.dead) da(e, 45, { kb: 0, stun: .4 }); z.kick = 1; z.v = k; sfx('sword'); tiembla(5); } P.angle = atan2(z.y - P.y, z.x - P.x); },
    fin() { P.nuZ = null; P.nuE = null; }, sobre(Q, t) { luz(0, 0, 34, '255,225,120', .45); },
  };
  function tri(r, a, c, w, al) { const g = ctx; g.save(); g.rotate(a); g.beginPath(); for (let i = 0; i < 3; i++) g.lineTo(cos(i * T / 3 - PI / 2) * r, sin(i * T / 3 - PI / 2) * r); g.closePath(); g.globalAlpha *= al; add(() => { g.strokeStyle = 'rgba(255,190,40,.5)'; g.lineWidth = w * 3.4; g.stroke(); }); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.restore(); }
  function trifuerza(r, al) { const g = ctx, h = r * .866; g.save(); g.globalAlpha *= al; for (const [x, y] of [[0, -h / 2 - h * .16], [-r / 2, h / 2 - h * .16], [r / 2, h / 2 - h * .16]]) { const p = [x, y - h / 2, x + r / 2, y + h / 2, x - r / 2, y + h / 2]; poli(p, '#ffcf33', '#8a5a00', 2); poli([x, y - h / 2, x, y + h * .14, x - r / 2, y + h / 2], '#fff0a0', null); poli([x, y + h * .14, x + r / 2, y + h / 2, x - r / 2, y + h / 2], '#f0a916', null); } g.restore(); }
  V.trifuerza = {
    s(z, t) { const q = min(sat((t - .14) / .15), sat((z.dur + .2 - t) / .1)); if (q <= 0) return; const g = ctx; g.globalAlpha = q * .28; g.fillStyle = '#ffd24a'; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * PI / 3 - PI / 2 + t * 1.4; g.lineTo(cos(a) * z.r, sin(a) * z.r); } g.closePath(); g.fill(); g.globalAlpha = 1; luz(0, 0, z.r * 1.5, '255,200,60', q * .5); },
    a(z, t) {
      const q = min(sat((t - .14) / .15), sat((z.dur + .2 - t) / .1)), g = ctx; if (q > 0) { const k = 1.7 - .7 * sal((t - .14) / .18); lugar(0, 0, 0, k, () => { tri(z.r, t * 1.4, '#fffbe0', 4.4, q); tri(z.r, t * 1.4 + PI, '#ffe27a', 4.4, q); tri(z.r * .5, -t * 3, '#fffbe0', 2.2, q * .8); }); }
      const k = floor((t - .18) / .105); for (let i = max(1, k - 2); i <= min(k, z.n); i++) { const e = (t - .18 - i * .105) / .26; if (e < 0 || e > 1) continue; const b = i * 2.42 + z.seed; lugar(0, 0, b + PI, 1, () => { g.globalAlpha = 1 - e; const p = curva(-64, -20, 0, (i % 2 ? 26 : -26), 72, 14, 8); add(() => cinta(p, u => 26 * sin(u * PI) + 1, 'rgba(90,190,255,.5)')); cinta(p, u => 11 * sin(u * PI) + .4, '#ffffff', '#4bb8ff', 1.4); }); }
    },
  };
  V.trifin = { s(z, t) { grietas(z.r * .7, z.seed, 1 - sat((t - 1) / .7), '#ffdc6b', 1 - sat(t / .9)); }, a(z, t) { luz(0, 0, z.r * 1.3, '255,215,100', (1 - t / .5)); onda(z.r, t / .5, '#fff3bf', 22); onda(z.r * .75, (t - .08) / .45, '#ffcf4a', 12); if (t < 1.1) lugar(0, -8 * sal(t), 0, sal(t / .16) * (1 + t * .16), () => trifuerza(104, 1 - sua((t - .45) / .6))); chispas(30, z.seed, t, 1, 480, '#ffe48a'); } };

  // ================================================================ Thor: Vuelo de Mjolnir
  function mjolnir(k) { const g = ctx, { O, L } = kit('#b9c4d6', '#5b677c'); g.save(); g.scale(k, k); O('M-20 -2.4L4 -2.4L4 2.4L-20 2.4Z', '#6b4423', '#1d1006', 1.4); L('M-16 -2.4L-14 2.4M-11 -2.4L-9 2.4M-6 -2.4L-4 2.4', '#c89b5a', 1.2, .9); O('M3 -12L17 -12L20 -9L20 9L17 12L3 12L0 9L0 -9Z', '#aeb9cb', '#1a2130', 1.8); O('M3 -12L17 -12L20 -9L0 -9Z', '#e6edf7', null); O('M0 9L20 9L17 12L3 12Z', '#67738a', null); L('M10 -7L10 7M6 0L14 0', '#eaf4ff', 1.3, .7); g.restore(); }
  Nuevas.mjolnir = mjolnir;
  C.tronador = () => { estado('vuelom', 1.05); P.nuDado = new Set(); P.nuAc = 0; P.nuA = P.angle; P.nuAlt = 1.1; sfx('whoosh'); luego(.45, () => { sfx('dash'); sfx('zap'); }); };
  J.vuelom = {
    mueve(dt, mx, my, t) { if (t < .45) { anda(mx * P.c.speed * .5 * dt, my * P.c.speed * .5 * dt); P.nuA = P.angle; return; } const d = atan2(sin(P.angle - P.nuA), cos(P.angle - P.nuA)); P.nuA += clamp(d, -3 * dt, 3 * dt); const v = 900; anda(cos(P.nuA) * v * dt, sin(P.nuA) * v * dt); P.angle = P.nuA; },
    p(dt, t) {
      P.nuAc -= dt; if (t < .45) { ebullets = ebullets.filter(b => { if (d2(b.x, b.y, P.x, P.y) > 78 * 78) return true; rkSparks(b.x, b.y, 3, 160, '150,200,255'); return false; }); if (P.nuAc <= 0) { P.nuAc = .15; for (const e of vivos(P.x, P.y, 72)) da(e, 14, { kb: 30 }); } return; }
      if (P.nuAc <= 0) { P.nuAc = .06; zona('estelat', P.x, P.y, 46, .75, { a: P.nuA }); } for (const e of vivos(P.x, P.y, 48)) if (!P.nuDado.has(e)) { P.nuDado.add(e); da(e, 65, { kb: 120, stun: .4 }); sfx('zap'); bolts.push({ w: 'tronador', pts: jagged(e.x - 30, e.y - 260, e.x, e.y, 14), t: 0, life: .2 }); }
    },
    fin() { P.nuDado = null; const x = P.x + cos(P.nuA) * 20, y = P.y + sin(P.nuA) * 20; zona('caidat', x, y, 120, 1); for (const e of vivos(x, y, 120)) da(e, 60, { kb: 110, stun: .6 }, x, y); tiembla(13); sfx('boom'); sfx('zap'); },
    bajo(Q, t) { if (t > .45) { luz(0, 0, 70, '110,180,255', .7); ctx.rotate(Q.nuA); for (let i = 0; i < 7; i++) { const y = (sd(i) - .5) * 46; trazo([-16, y, -70 - 60 * sd(i + floor(t * 18)), y * 1.2], 2, '#dbeafe', .6); } } },
    sobre(Q, t) {
      const g = ctx, a = Q.angle; if (t < .45) { const x = cos(a) * 10 - sin(a) * -20, y = sin(a) * 10 + cos(a) * -20; g.translate(x * .4, y * .4 - 16); const b = t * 30 * (1 + t); add(() => { g.globalAlpha = .55; g.strokeStyle = '#8fc4ff'; g.lineWidth = 15; g.beginPath(); g.arc(0, 0, 46, b - 2.6, b); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 50, b - 1.5, b); g.stroke(); g.globalAlpha = 1; }); for (let i = 0; i < 4; i++) lugar(cos(b - i * .35) * 28, sin(b - i * .35) * 28, b - i * .35, 1, () => { g.globalAlpha = 1 - i * .27; mjolnir(1.15); }); g.globalAlpha = 1; chispazo(0, 0, cos(b) * 62, sin(b) * 62, 3, 10, '#6fb1ff', 1.8); }
      else lugar(cos(Q.nuA) * 34, sin(Q.nuA) * 34, Q.nuA, 1, () => { luz(8, 0, 40, '150,205,255', .9); mjolnir(1.25); for (let i = 0; i < 2; i++) chispazo(16, 0, -30, (i ? 1 : -1) * 34, i * 5, 9, '#7dbaff', 1.7); });
    },
  };
  V.estelat = { s(z, t, f) { ctx.globalAlpha = 1 - f; ctx.fillStyle = 'rgba(12,14,26,.4)'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 15, z.a, 0, T); ctx.fill(); }, a(z, t, f) { ctx.rotate(z.a); ctx.globalAlpha = 1 - f; chispazo(-34, (sd(z.seed) - .5) * 26, 30, (sd(z.seed + 1) - .5) * 26, z.seed, 13, '#5aa6ff', 2.6 * (1 - f) + .4); luz(0, 0, 42 * (1 - f), '120,180,255', .7); } };
  V.caidat = { s(z, t, f) { grietas(z.r * .85, z.seed, 1 - f, '#8fc4ff'); onda(z.r, t / .34, '#e6f2ff', 15); polvo(z.r * .7, z.seed, t, .7); }, a(z, t) { const q = 1 - t / .35; if (q > 0) { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .5; chispazo(0, 0, cos(a) * z.r * .9, sin(a) * z.r * .9, z.seed + i, 18, '#5aa6ff', 3 * q); } chispazo(-40, -330, 0, 0, z.seed + 9, 30, '#7dbaff', 5 * q); luz(0, 0, z.r, '170,215,255', q); } } };

  // ================================================================ Tung Tung Tung Sahur: Tres avisos
  C.triplet = () => {
    const p = H.aim(420), e = NV.strong(p.x, p.y, 1, 170)[0] || cerca(1, 420)[0]; if (!e) { addText(P.x, P.y - 46, '¿Hay alguien?', '#e7c08a', 15, true, .8); P.secCd = 1; return; }
    const a = atan2(P.y - e.y, P.x - e.x), z = zona('puerta', e.x, e.y, e.r, 1.75, { mv: 1, a, cola: .4 }, e); [.18, .52, .86].forEach((t, i) => luego(t, () => { z.kick = 1; sfx('tun'); if (!e.dead) da(e, 8, { kb: 0, stun: .6 }); tiembla(3 + i * 2); }));
    luego(1.12, () => {
      const b = z.a + PI, x = z.x + cos(b) * (z.r + 34), y = z.y + sin(b) * (z.r + 34); zona('apareceT', P.x, P.y, 30, .5); P.x = clamp(x, P.r, WORLD.w - P.r); P.y = clamp(y, P.r, WORLD.h - P.r); asienta(z, z.r + 34); P.angle = atan2(z.y - P.y, z.x - P.x); P.nuAlt = max(P.nuAlt || 0, .45); P.recoil = 1; zona('batazo', z.x, z.y, 95, .8, { a: P.angle });
      slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 2.6, range: 92, t: 0, life: .22, style: 'bat', flip: 1, follow: true }); if (!e.dead) da(e, 120, { kb: 440, stun: 1 }); for (const m of vivos(z.x, z.y, 95)) if (m !== e) da(m, 60, { kb: 240 }); tiembla(14); sfx('kick'); sfx('punch'); sfx('boom');
    });
  };
  V.puerta = { a(z, t) {   // una puerta delante de él y los tres golpes
    const g = ctx, q = min(sal(t / .15), t > 1.1 ? 1 - sat((t - 1.1) / .3) : 1); if (q <= 0) return; const k = z.kick || 0, d = z.r + 25, { O, D, L } = kit('#b5793c', '#6e431b'); g.save(); g.translate(cos(z.a) * d, sin(z.a) * d - 12); g.scale(q, q); g.rotate((sd(floor(t * 40)) - .5) * .14 * k); const abre = t > 1.1 ? sat((t - 1.1) / .1) : 0;
    sombra(0, 34, 26, 7, .4); O('M-23 -34L23 -34L23 32L-23 32Z', '#4b2b10', '#1a0d03', 2.2); g.save(); if (abre) { g.fillStyle = '#0b0604'; g.fillRect(-19, -30, 38, 62); } g.scale(1 - abre * .8, 1); g.translate(-abre * 60, 0); O('M-19 -30L19 -30L19 32L-19 32Z', '#a86a30', '#1a0d03', 1.6); for (const y of [-24, 4]) { O(`M-14 ${y}L-3 ${y}L-3 ${y + 21}L-14 ${y + 21}Z`, '#8a5424', '#4b2b10', 1.3); O(`M3 ${y}L14 ${y}L14 ${y + 21}L3 ${y + 21}Z`, '#8a5424', '#4b2b10', 1.3); L(`M-14 ${y + 21}L-14 ${y}L-3 ${y}M3 ${y + 21}L3 ${y}L14 ${y}`, '#dda262', 1, .7); } D(14.5, 1, 2.6, '#ffd45a', '#4b2b10', 1.2); g.restore(); g.restore();
    [.18, .52, .86].forEach((s, i) => onoma('¡TUN!', cos(z.a) * d + (i - 1) * 32, sin(z.a) * d - 66 - (i === 1 ? 12 : 0), 20 + i * 4, i === 2 ? '#ff5a3c' : '#ffd48a', '#2b1405', t - s, 1.25 - s, (i - 1) * .16)); if (k > 0) { g.globalAlpha = k; for (let i = 0; i < 6; i++) { const a = i * T / 6; trazo([cos(z.a) * d + cos(a) * 30, sin(z.a) * d - 12 + sin(a) * 38, cos(z.a) * d + cos(a) * 42, sin(z.a) * d - 12 + sin(a) * 52], 2.6, '#ffe7bd'); } }
  } };
  V.apareceT = { a(z, t, f) { for (let i = 0; i < 6; i++) { const a = i * T / 6; humo(cos(a) * 22 * f, sin(a) * 22 * f, 24 + 14 * f, .8 * (1 - f)); } } };
  V.batazo = { s(z, t, f) { grietas(z.r * .7, z.seed, 1 - f, '#ffc98a', 1 - f); }, a(z, t) { const q = 1 - t / .3; if (q > 0) { luz(0, 0, z.r, '255,215,150', q); estrella(62 * q + 8, 18 * q, 9, '#ffffff', '#c2571a', 3, z.seed); } onoma('¡SAHUR!', 0, -40, 25, '#ffe08a', '#7a1d06', t, .75, -.1); vuelan(9, z.seed, t, .6, 420, (i, x, y, u, a) => lugar(x, y, a + t * 9, 1 - u, () => poli([7, 0, -4, 3, -6, -3], '#b5793c', '#2b1405', 1)), z.a, .9); } };

  // ================================================================ Kirby: Escupir estrella
  AIB.nustar = { draw(b, x, y, a) { const g = ctx, r = b.r; sombra(x + 4, y + r * .8, r, r * .55, .35); for (let i = 1; i < 5; i++) lugar(x - cos(a) * i * r * .8, y - sin(a) * i * r * .8, b.t * 9 + i, 1, () => { g.globalAlpha = .5 - i * .1; estrella(r * (.7 - i * .1), r * (.33 - i * .05), 5, i % 2 ? '#ffd1ec' : '#fff3a6', 0); }); luz(x, y, r * 1.7, '255,225,110', .8); lugar(x, y, b.t * 13, 1, () => { g.lineJoin = 'round'; estrella(r * 1.12, r * .56, 5, '#ffd22e', '#6b3c00', max(2.4, r * .15)); estrella(r * .72, r * .36, 5, '#fff2a0', 0); g.rotate(-b.t * 13); for (const s of [-1, 1]) { g.fillStyle = '#3a1f00'; g.beginPath(); g.ellipse(s * r * .2, -r * .04, r * .075, r * .19, 0, 0, T); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(s * r * .2, -r * .13, r * .05, 0, T); g.fill(); } }); }, hit(b) { zona('estrellitas', b.x, b.y, b.r * 2.4, .7); sfx('bubble'); } };
  V.estrellitas = { a(z, t) { luz(0, 0, z.r * 1.2, '255,230,130', 1 - t / .2); vuelan(9, z.seed, t, .7, 300, (i, x, y, u) => lugar(x, y - 18 * sin(u * PI), t * 8 + i, 1 - u, () => estrella(9, 4.4, 5, i % 2 ? '#ffd22e' : '#ff9bd0', '#5c2a00', 1.4))); } };
  C.gloton = () => {
    const n = min(10, P.nuTr || 0), k = 1 + n * .13, r = 15 + n * 2.6; P.nuTr = 0; P.recoil = 1; bulletOut(P.x + cos(P.angle) * (P.r + 6), P.y + sin(P.angle) * (P.r + 6), P.angle, 560, 70 * k * P.wDmg, { life: 1.15, hitsLeft: 3 + n, r, color: '#ffd22e', knock: 60 + n * 8, style: 'nustar', boom: { r: 60 + n * 7, k: .55 } });
    zona('escupe', P.x + cos(P.angle) * 22, P.y + sin(P.angle) * 22, 30, .3, { a: P.angle }); tiembla(3 + n * .6); sfx('boomer'); sfx('kick');
  };
  V.escupe = { a(z, t, f) { ctx.rotate(z.a); ctx.globalAlpha = 1 - f; for (let i = 0; i < 7; i++) { const y = (i - 3) * .24; trazo([cos(y) * 14, sin(y) * 14, cos(y) * (24 + 40 * sal(f)), sin(y) * (24 + 40 * sal(f))], 3 * (1 - f) + .5, i % 2 ? '#ffffff' : '#ffc7e6'); } } };
  S.gloton = (Q, t) => { const n = min(10, Q.nuTr || 0); if (!n) return; for (let i = 0; i < n; i++) { const a = t * 1.8 + i * T / n; lugar(cos(a) * 28, sin(a) * 28, -t * 3 + i, 1, () => estrella(5.4, 2.6, 5, '#ffd22e', '#6b3c00', 1.2)); } };

  // ================================================================ Samus: Rayo de hielo
  C.cazadora = () => {
    const a = P.angle, L = rayAncho(P.x, P.y, a, 520, 20), s = NV.lineRay(P.x, P.y, a, L, 22, 45, { kb: 0, freeze: 2.4 }); zona('rayohielo', P.x, P.y, 20, .55, { a, len: L }); P.recoil = 1; sfx('hielo'); sfx('laser'); tiembla(4);
    const L2 = enemies.filter(e => { if (e.dead) return false; const dx = e.x - P.x, dy = e.y - P.y, u = dx * cos(a) + dy * sin(a), v = -dx * sin(a) + dy * cos(a); return u > 0 && u < L + e.r && abs(v) < 22 + e.r; }); for (const e of L2) { const z = zona('bloque', e.x, e.y, e.r, 2.5, { mv: 1, cola: .05 }, e); luego(.06, () => { z.hp = e.hp; }); }
  };
  V.rayohielo = { rayo: 22, rcol: '#bff0ff', a(z, t, f) {
    const g = ctx, L = z.len, q = 1 - sua((t - .18) / .37), u = sal(t / .07); g.rotate(z.a); const X = 20 + (L - 20) * u; add(() => { trazo([20, 0, X, 0], 26 * q + .1, 'rgba(70,190,255,.4)'); }); trazo([20, 0, X, 0], 9 * q + .1, '#e8fbff');
    for (const s of [-1, 1]) { const p = []; for (let i = 0; i <= 26; i++) { const x = 20 + (X - 20) * i / 26; p.push(x, s * sin(x * .06 - t * 30) * 13 * q); } trazo(p, 3.4 * q + .1, '#7fdcff'); } for (let i = 0; i < 12; i++) { const x = 24 + (X - 24) * sd(i + z.seed), y = (sd(i * 5) - .5) * 44 * (1 + f); lugar(x, y, i + t * 3, 1 - f, () => { for (let j = 0; j < 3; j++) { g.rotate(PI / 3); trazo([-6, 0, 6, 0], 1.6, '#dff7ff'); } }); } luz(X, 0, 46 * q, '150,230,255', 1);
  } };
  V.bloque = {
    p(z, dt, e) { if (!e || e.dead || z.hp === undefined || z.roto) return; if (e.hp < z.hp - .5) { z.roto = 1; z.life = z.t; e.nvIce = 0; } else z.hp = e.hp; },
    fin(z, e) { if (!z.roto && !(e && e.dead)) return; const r = 95; zona('esquirlas', z.x, z.y, r, .9, { v: z.r }); for (const m of vivos(z.x, z.y, r)) da(m, 105, { kb: 60, slow: 1.5 }, z.x, z.y); sfx('glass'); tiembla(7); },
    a(z, t) { const k = sal(t / .12), r = (z.r + 9) * k, g = ctx, q = sat((z.life - t) / .2) * .4 + .6, vib = t > 2 ? sin(t * 70) * 1.4 : 0; g.translate(vib, 0); const p = []; for (let i = 0; i < 8; i++) { const a = i * T / 8 + .3 + z.seed, d = r * (.92 + .22 * sd(z.seed + i)); p.push(cos(a) * d, sin(a) * d); } g.globalAlpha = q * .62; poli(p, '#8fe0ff', null); g.globalAlpha = q; poli(p, null, '#e9fcff', 2.4); g.globalAlpha = q * .7; poli([p[8], p[9], p[10], p[11], p[12], p[13], 0, 0], '#e6fbff', null); for (let i = 0; i < 8; i += 2) trazo([0, 0, p[i * 2], p[i * 2 + 1]], 1.2, '#ffffff', .55); trazo([-r * .5, -r * .55, -r * .1, -r * .72], 3, '#ffffff', .9); },
  };
  V.esquirlas = { s(z, t) { ctx.globalAlpha = 1 - t / z.life; ctx.fillStyle = 'rgba(170,230,255,.35)'; ctx.beginPath(); ctx.arc(0, 0, z.r * .7, 0, T); ctx.fill(); }, a(z, t) { luz(0, 0, z.r, '190,240,255', 1 - t / .22); onda(z.r, t / .32, '#e8fbff', 10); vuelan(pocos() ? 9 : 18, z.seed, t, .8, 330, (i, x, y, u, a) => lugar(x, y - 24 * sin(u * PI), a + t * (6 - i % 5 * 2), 1 - u * .6, () => { ctx.globalAlpha = 1 - u * u; const l = 7 + 9 * sd(i); poli([l, 0, -l * .3, l * .45, -l * .7, -l * .1, 0, -l * .4], i % 2 ? '#a8e9ff' : '#e9fcff', '#2b7ba8', 1.3); })); } };
})();
