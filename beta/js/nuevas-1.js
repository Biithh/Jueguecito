'use strict';
// Técnicas nuevas, 1.ª tanda: Sonic, Invencible, Deku, Naruto, Iron Man, Luffy, Deadpool (motor en nuevas.js)
(() => {
  const { V, J, S, C, zona, mob, estado, fin, anda, grande, vivos, da, cerca, delante, luego, veces, tiembla, arrastra, pose, devuelve, kit, lugar, luz, humo, sombra, trazo, cinta, curva, chispazo, vuelan, chispas, polvo, grietas, onda, letras, onoma, estrella, ficha, tenida, pocos, sat, sua, sal, sd, T, boom } = Nuevas;
  const { sin, cos, PI, min, max, abs, hypot, atan2, floor } = Math;

  // ================================================================ Sonic: Estela de anillos (velocidad de la luz)
  function aro(x, y, r, giro, al, k) {   // anillo de oro que gira
    const g = ctx, q = g.globalAlpha, w = max(.16, abs(cos(giro))); g.globalAlpha = q * (al === undefined ? 1 : al); g.save(); g.translate(x, y); g.scale(k || 1, k || 1);
    for (const [c, l] of [['#4a2b00', 6.2], ['#e79a00', 4.4], ['#ffd21f', 2.8]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.ellipse(0, 0, r * w, r, 0, 0, T); g.stroke(); }
    g.strokeStyle = '#fffbd6'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, r * w, r, 0, 3.4, 4.9); g.stroke(); g.restore(); g.globalAlpha = q;
  }
  C.centella = () => {
    const L = max(90, rayClip(P.x, P.y, P.angle, 540)), a = P.angle, z = zona('anillos', P.x, P.y, 40, 1.15, { a, len: L }), dado = new Set();
    P.nuL0 = L; P.nuA = a; estado('luz', .52); P.nuAlt = .56; P.nuDado = dado; sfx('coin', 2); luego(.22, () => { sfx('dash'); sfx('spin'); });
  };
  J.luz = {
    mueve(dt, mx, my, t) { if (t < .22) return; const v = P.nuL0 / .28; anda(cos(P.nuA) * v * dt, sin(P.nuA) * v * dt); },
    p(dt, t) { if (t < .2) return; for (const e of vivos(P.x, P.y, 38)) if (!P.nuDado.has(e)) { P.nuDado.add(e); da(e, 50, { kb: 16 }); } if (P.trailT === undefined || game.t - P.trailT > .03) { P.trailT = game.t; sfx('coin', 1); } },
    fin() { P.nuDado = null; P.nuAn = 1; sfx('gem'); addText(P.x, P.y - 40, 'Anillo: te salva de un golpe', '#fde047', 13, true, .9); },
    bajo(Q, t) { if (t > .2) luz(0, 0, 54, '70,160,255', .9); }, sobre(Q, t) { if (t > .2) luz(0, 0, 34, '150,215,255', .75); },
  };
  V.anillos = { a(z, t) {
    const g = ctx, n = 9, f = sal(t / .2), u = sat((t - .22) / .28); g.save(); g.rotate(z.a);
    if (u > 0) {   // estela de luz que se recoge por detrás
      const x0 = z.len * sua((t - .4) / .6), x1 = z.len * u, m = g.globalCompositeOperation; if (x1 > x0 + 4) {
        const P3 = w => { g.beginPath(); g.moveTo(x0, 0); g.quadraticCurveTo(x0 + (x1 - x0) * .6, -w, x1, -w * .8); g.arc(x1, 0, w * .8, -PI / 2, PI / 2); g.quadraticCurveTo(x0 + (x1 - x0) * .6, w, x0, 0); g.fill(); };
        g.globalCompositeOperation = 'lighter'; const q = 1 - sat((t - .6) / .5); g.globalAlpha = q * .3; g.fillStyle = '#1d4ed8'; P3(25); g.globalAlpha = q * .55; g.fillStyle = '#2f8bff'; P3(15); g.globalAlpha = q * .9; g.fillStyle = '#bfe6ff'; P3(6.5);
        g.globalCompositeOperation = m; g.globalAlpha = 1;
        for (let i = 0; i < 9; i++) { const y = (sd(z.seed + i) - .5) * 58, a = x0 + (x1 - x0) * sd(i + z.seed * 2), l = 26 + 50 * sd(i * 3); trazo([a, y, min(x1, a + l), y], 1.6, '#dff2ff', q * .7); }
      }
    }
    for (let i = 1; i <= n; i++) {
      const d = z.len * i / n, tc = .22 + .28 * i / n;
      if (t < tc) aro(d * f, sin(i * 2.1) * 3, 11.5, t * 9 + i * .7, 1, .5 + .5 * f);
      else { const k = (t - tc) / .42; if (k < 1) { g.save(); g.translate(d, sin(i * 2.1) * 3 - 14 * k); g.globalAlpha = 1 - k; luz(0, 0, 24, '255,220,90', .8); estrella(12 * (1 - k * .5), 3, 4, '#fff7c2', 0, 0, k * 2); g.restore(); } }
    }
    g.restore();
  } };
  S.centella = (Q, t) => { if (!Q.nuAn) return; const a = t * 3.4; luz(cos(a) * 27, sin(a) * 27, 17, '255,205,60', .5); aro(cos(a) * 27, sin(a) * 27, 7.6, t * 6); };
  V.anillosfuera = { a(z, t) {   // un golpe: los anillos salen rebotando y parpadean
    const q = 1 - sat((t - .75) / .5); vuelan(12, z.seed, t, 1.7, 260, (i, x, y) => { if (t > .6 && floor(t * 16 + i) % 2) return; const h = abs(sin(t * 5.2 + i)) * 22 * (1 - t / 1.4); sombra(x, y + 6, 7, 3, .3 * q); aro(x, y - h, 9, t * 8 + i, q); }); onda(70, t / .35, '#fde047', 7);
  } };

  // ================================================================ Invencible: A rastras
  C.titan = () => {
    const e = delante(1, 190, 1.5)[0] || cerca(1, 120)[0]; if (e) P.angle = atan2(e.y - P.y, e.x - P.x);
    P.nuA = P.angle; P.nuDado = new Set(); if (e) P.nuDado.add(e); const z = zona('surco', P.x, P.y, 30, 3.4, { a: P.angle, len: 0, mv: 1 });
    P.nuE = e || null; P.nuZ = z; P.nuAc = 0; estado('rastras', .78); P.nuAlt = .8; pose('force', 1.5, .5); sfx('dash'); sfx('punch'); if (e) da(e, 40, { kb: 0 });
  };
  J.rastras = {
    mueve(dt, mx, my, t) { const v = 700 * sat(t * 9 + .25), x = P.x, y = P.y; anda(cos(P.nuA) * v * dt, sin(P.nuA) * v * dt); if (P.nuZ) P.nuZ.len = hypot(P.x - P.nuZ.x, P.y - P.nuZ.y); if (obstacleAt(P.x + cos(P.nuA) * 24, P.y + sin(P.nuA) * 24)) { P.nuL = min(P.nuL, t); } P.angle = P.nuA; },
    p(dt, t) {
      let e = P.nuE; const fx = P.x + cos(P.nuA) * 36, fy = P.y + sin(P.nuA) * 36;
      if (e && !e.dead) { if (grande(e)) { P.nuE = null; fin(); da(e, 90, { kb: 0 }); return; } e.x = clamp(fx, e.r, WORLD.w - e.r); e.y = clamp(fy, e.r, WORLD.h - e.r); e.stun = max(e.stun || 0, .25); P.nuAc -= dt; if (P.nuAc <= 0) { P.nuAc = .13; da(e, 17, { kb: 0 }); tiembla(3); } }
      for (const m of vivos(fx, fy, 34)) if (!P.nuDado.has(m)) { P.nuDado.add(m); da(m, 60, { kb: 210, stun: .5 }, P.x, P.y); sfx('punch'); rkGlow(m.x, m.y, 40, .16, '255,240,170'); }
    },
    fin() {
      const e = P.nuE, x = P.x + cos(P.nuA) * 40, y = P.y + sin(P.nuA) * 40; P.nuE = null; P.nuDado = null; P.nuZ = null;
      if (e && !e.dead) da(e, 60, { kb: 300, stun: .8 }); zona('estampado', x, y, 78, 1.5, { a: P.nuA }); for (const m of vivos(x, y, 70)) if (m !== e) da(m, 40, { kb: 120 }, x, y); tiembla(11); sfx('boom'); sfx('kick');
    },
    bajo(Q, t) { const g = ctx; g.rotate(Q.angle); for (let i = 0; i < 7; i++) { const y = (sd(i * 3) - .5) * 34, l = 40 + 60 * sd(i + floor(t * 20)); trazo([-14, y, -14 - l, y * 1.25], 2.2, i % 2 ? '#fff3b0' : '#ffffff', .5); } },
    sobre(Q, t) { ctx.rotate(Q.angle); vuelan(pocos() ? 5 : 10, floor(t * 12), (t * 12 % 1) * .3, .34, 300, (i, x, y, u) => { lugar(34 + x * .4, y, i, 1, () => { ctx.fillStyle = i % 2 ? '#7a6a55' : '#4a4036'; ctx.globalAlpha = 1 - u; ctx.fillRect(-3.5, -3, 7, 6); }); }, 0, 2.3); },
  };
  V.surco = { s(z, t, f) {
    const L = z.len, g = ctx; if (L < 6) return; g.rotate(z.a); g.globalAlpha = sat((z.life - t) / .8); const n = max(3, floor(L / 13)), p = [], b = []; for (let i = 0; i <= n; i++) { const x = 14 + (L + 18) * i / n; p.push(x, sin(i * 1.7 + z.seed) * 2.4); b.push(x, sin(i * 1.7 + z.seed) * 2.4); }
    const w = k => u => k * (.55 + .45 * sat(u * 6)) * (1 + .16 * sin(u * L * .19 + z.seed)); cinta(b, w(42), 'rgba(190,170,140,.26)'); cinta(p, w(30), 'rgba(16,12,10,.72)', 'rgba(30,22,16,.8)', 2); cinta(p, w(13), 'rgba(0,0,0,.45)');
    for (let i = 0; i < n * 2; i++) { const x = 14 + L * sd(z.seed + i), s = i % 2 ? 1 : -1, y = s * (15 + 9 * sd(i * 7)), r = 2.6 + 4 * sd(i * 11); lugar(x, y, i, 1, () => { g.fillStyle = '#1d1712'; g.beginPath(); g.moveTo(r + 1, 0); g.lineTo(0, r + 1); g.lineTo(-r - 1, 1); g.lineTo(-1, -r - 1); g.fill(); g.fillStyle = i % 3 ? '#85745f' : '#a08d74'; g.beginPath(); g.moveTo(r, 0); g.lineTo(0, r); g.lineTo(-r, 1); g.lineTo(-1, -r); g.fill(); }); }
    for (let i = 0; i < 4; i++) humo(L * (i + .5) / 4, 0, 30 + 22 * f, .5 * (1 - sat(t / 1.2)));
  } };
  V.estampado = { s(z, t, f) { grietas(z.r, z.seed, 1 - sat((t - .7) / .8), '#ffe9a0', 1 - sat(t / .35)); polvo(z.r, z.seed, t, .8, '#b7a487'); onda(z.r * 1.25, t / .32, '#fff4c4', 14); },
    a(z, t) { vuelan(pocos() ? 6 : 12, z.seed, t, .7, 330, (i, x, y, u) => lugar(x, y - 40 * sin(u * PI), i + t * 8, 1 - u * .5, () => { ctx.fillStyle = '#2a211a'; ctx.fillRect(-6, -5, 12, 10); ctx.fillStyle = i % 2 ? '#8d7b64' : '#6d5e4c'; ctx.fillRect(-5, -4, 10, 8); }), z.a, 1.5); luz(0, 0, 90, '255,240,190', (1 - t / .18) * .9); } };

  // ================================================================ Deku: Látigo Negro
  C.prodigio = () => {
    let L = delante(5, 340, 1.15); if (!L.length) L = cerca(3, 300); const n = L.length;
    if (!n) { for (const s of [-.35, 0, .35]) zona('latigo', P.x + cos(P.angle + s) * 250, P.y + sin(P.angle + s) * 250, 16, .5, { mv: 1, vacio: 1 }); }
    L.forEach((e, i) => zona('latigo', e.x, e.y, e.r, .74, { mv: 1, i: i - (n - 1) / 2 }, e)); P.nuFC = 6; P.nuFCt = game.t; sfx('whistle'); sfx('zap'); luego(.3, () => sfx('whip'));
  };
  V.latigo = {
    p(z, dt, e) {
      if (e && !e.dead) {
        if (!z.uno && z.t > .13) { z.uno = 1; da(e, 35, { kb: 0, stun: .7 }); }
        if (z.t > .24 && z.t < .52) { const a = P.angle + (z.i || 0) * .42, x = P.x + cos(a) * (54 + e.r), y = P.y + sin(a) * (54 + e.r); arrastra(e, x, y, 1 - Math.pow(.0009, dt / .28)); }
        if (!z.dos && z.t > .52) { z.dos = 1; da(e, 45, { kb: 26 }); rkSparks(e.x, e.y, 7, 260, '70,240,190'); tiembla(5); sfx('punch'); }
        z.x = e.x; z.y = e.y;
      }
      z.a = atan2(P.y - z.y, P.x - z.x); z.len = hypot(P.x - z.x, P.y - z.y);
    },
    a(z, t) {
      const ox = cos(z.a) * z.len, oy = sin(z.a) * z.len, u = sal(t / .13), v = 1 - sua((t - .56) / .18), g = ctx, nx = -sin(z.a), ny = cos(z.a), T1 = sat((t - .2) / .1); if (v <= 0) return;
      const ex = ox * (1 - u * v), ey = oy * (1 - u * v), L = z.len * u * v; g.globalAlpha = .4 + .6 * v;
      for (let k = 0; k < 3; k++) { const p = [], n = 13; for (let i = 0; i <= n; i++) { const w = i / n, am = sin(w * PI) * (18 - 11 * T1) * (k - 1 + .4 * sin(t * 26 + k * 2)) + sin(w * 11 - t * 32 + k * 2.1) * 5 * sin(w * PI); p.push(ox + (ex - ox) * w + nx * am, oy + (ey - oy) * w + ny * am); }
        const m = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; cinta(p, w => 15 - 6 * w, 'rgba(28,190,150,.26)'); g.globalCompositeOperation = m; cinta(p, w => 7.4 - 3.6 * w, '#07100f', '#1fd6a6', 1.1); trazo(p, .9, '#baffea', .5); }
      if (!z.vacio && t > .1) for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * 1.05 + t * 5); g.beginPath(); g.ellipse(0, 0, z.r + 5, (z.r + 5) * .42, 0, 0, T); g.strokeStyle = '#07100f'; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#25dbab'; g.lineWidth = 1.2; g.stroke(); g.restore(); }
    },
  };

  // ================================================================ Naruto: Modo Kurama
  C.shinobi = () => {
    estado('kurama', 10); P.bSpd = max(P.bSpd || 0, 10); P.nuAc = .2; P.nuBola = 0; heal(P.maxHp * .1); zona('manto', P.x, P.y, 150, .8); for (const e of vivos(P.x, P.y, 150)) da(e, 40, { kb: 150, stun: .5 }); tiembla(9); sfx('roar'); sfx('flame'); game.flash = max(game.flash, .12);
  };
  V.manto = { s(z, t) { grietas(120, z.seed, 1 - t / .8, '#ff9d2e'); onda(170, t / .45, '#ffb347', 16); }, a(z, t) { luz(0, 0, 150, '255,150,40', (1 - t / .4)); chispas(26, z.seed, t, .7, 420, '#ffb84a'); } };
  function llama(a, r, l, t, i) { const w = 5.6, x = cos(a) * r, y = sin(a) * r, b = a + sin(t * 7 + i * 2) * .35 + PI * .0, X = cos(b), Y = sin(b); const p = curva(x, y, x + X * l * .5 - Y * 5 * sin(t * 9 + i), y + Y * l * .5 + X * 5 * sin(t * 9 + i), x + X * l, y + Y * l, 5); cinta(p, u => w * 2 * (1 - u) + .4, '#ff7a18'); cinta(p, u => w * (1 - u) + .2, '#ffd257'); }
  J.kurama = {
    n: 'Modo Kurama',
    p(dt, t) {
      P.nuAc -= dt; const rest = P.nuL - t;
      if (P.nuAc <= 0) { P.nuAc = .5; let algo = 0; for (const e of vivos(P.x, P.y, 125)) { da(e, 15, { kb: 14, burn: 6, bt: 1 }); algo = 1; } if (algo) sfx('claw'); }
      if (rest < 1.15 && !P.nuBola) { P.nuBola = 1; zona('carga', P.x, P.y, 30, 1.12, { mv: 1 }); pose('call', 2.3, .5); sfx('charge'); }
    },
    fin() {
      const a = P.angle, x = P.x + cos(a) * 40, y = P.y + sin(a) * 40; if (P.dead) return; zona('bijuu', x, y, 34, 1.1, { mv: 1, a, vx: cos(a) * 640, vy: sin(a) * 640 }); P.recoil = 1; pose('force', .5, .05); tiembla(8); sfx('beam', 1); sfx('roar');
    },
    bajo(Q, t) {
      const g = ctx, al = min(sat(t / .3), sat((Q.nuL - t) / .3)), base = Q.angle + PI, n = pocos() ? 8 : 12; g.globalAlpha = al; luz(0, 0, 95, '255,130,20', .6);
      for (let k = 0; k < 9; k++) {   // nueve colas que barren alrededor
        const v = k - 4, a = base + v * .34 + sin(t * 2.7 + v * .25) * .95, L = (104 + 16 * sin(k * 2.3)) * sal(t / .35 - k * .03), p = []; if (L < 4) continue;
        for (let i = 0; i <= n; i++) { const u = i / n, b = a + sin(u * 2.6 - t * 3.6 + k * .9) * .42 * u; p.push(cos(b) * (10 + L * u), sin(b) * (10 + L * u)); }
        const W = u => sin(PI * Math.pow(.09 + .91 * u, 1.25)); cinta(p, u => .5 + 24 * W(u), '#e9640d', '#7a2406', 1.6); cinta(p, u => 14 * W(u), '#ffa52b'); cinta(p, u => 5 * W(u), '#ffe58a');
      }
    },
    sobre(Q, t) {
      const g = ctx, al = min(sat(t / .3), sat((Q.nuL - t) / .3)); g.rotate(Q.angle); g.globalAlpha = al; luz(0, 0, 27, '255,150,30', .42);
      const k = 1 + .025 * sin(t * 6); g.scale(k, k);   // la cabeza de Kurama, hecha de chakra
      const cab = () => { g.beginPath(); g.moveTo(56, 0); g.quadraticCurveTo(50, 9, 36, 14); g.quadraticCurveTo(26, 27, 8, 31); g.quadraticCurveTo(-18, 42, -58, 40); g.quadraticCurveTo(-32, 26, -22, 14); g.quadraticCurveTo(-27, 0, -22, -14); g.quadraticCurveTo(-32, -26, -58, -40); g.quadraticCurveTo(-18, -42, 8, -31); g.quadraticCurveTo(26, -27, 36, -14); g.quadraticCurveTo(50, -9, 56, 0); g.closePath(); };
      cab(); g.fillStyle = 'rgba(255,126,24,.2)'; g.fill(); g.strokeStyle = 'rgba(255,196,92,.85)'; g.lineWidth = 2; g.stroke();
      for (const s of [-1, 1]) { g.fillStyle = 'rgba(40,8,0,.75)'; g.beginPath(); g.moveTo(37, s * 6); g.quadraticCurveTo(26, s * 9, 15, s * 21); g.quadraticCurveTo(28, s * 17, 37, s * 6); g.fill(); g.fillStyle = '#ff2f1a'; g.beginPath(); g.ellipse(27, s * 12.5, 5, 1.9, -s * .75, 0, T); g.fill(); trazo([48, s * 5, 44, s * 9, 40, s * 6], 1.3, '#ffe9b8', .8); }
      if (!pocos()) { g.globalAlpha = al * .85; for (let i = 0; i < 9; i++) llama(PI + (i - 4) * .42, 15, 13 + 7 * sin(t * 11 + i * 1.9), t, i); }
    },
  };
  function bolaBijuu(r, t) {
    const g = ctx, q = kit('#1b0426', '#050008'); luz(0, 0, r * 2.5, '176,40,255', .75); g.beginPath(); g.arc(0, 0, r, 0, T); g.fillStyle = '#0d0214'; g.fill(); g.strokeStyle = '#d34bff'; g.lineWidth = 2.4; g.stroke();
    g.save(); g.clip(); for (let i = 0; i < 5; i++) { const p = [], b = i * T / 5 + t * 4; for (let j = 0; j <= 8; j++) { const u = j / 8; p.push(cos(b + u * 2.4) * r * u, sin(b + u * 2.4) * r * u); } trazo(p, 3.2, i % 2 ? '#7a1fc4' : '#b3164e', .8); } g.fillStyle = 'rgba(255,220,255,.4)'; g.beginPath(); g.ellipse(-r * .36, -r * .42, r * .3, r * .16, -.7, 0, T); g.fill(); g.restore();
    for (let i = 0; i < 4; i++) { const b = t * (6 + i) + i * 2; g.strokeStyle = i % 2 ? '#ff5d8a' : '#8d6bff'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, r + 4 + i * 2.4, b, b + 1.1); g.stroke(); }
  }
  V.carga = { p(z) { const a = P.angle; z.x = P.x + cos(a) * 44; z.y = P.y + sin(a) * 44; if (P.dead) z.life = 0; }, a(z, t, f) { const r = 6 + 27 * sua(f); for (let i = 0; i < 22; i++) { const u = (t * 1.7 + sd(i)) % 1, b = T * sd(i * 3) + u, d = 105 * (1 - u) + r * .5; ctx.globalAlpha = sat(u * 3) * sat(f * 5); ctx.fillStyle = i % 3 ? '#ff4d79' : '#6d8dff'; ctx.beginPath(); ctx.arc(cos(b) * d, sin(b) * d, 1.5 + 2.4 * u, 0, T); ctx.fill(); } ctx.globalAlpha = 1; bolaBijuu(r, t); } };
  V.bijuu = {
    p(z, dt) { z.x += z.vx * dt; z.y += z.vy * dt; let da0 = false; for (const e of vivos(z.x, z.y, z.r)) { da0 = true; break; } if (da0 && z.t > .06 || obstacleAt(z.x, z.y) || z.x < 0 || z.y < 0 || z.x > WORLD.w || z.y > WORLD.h) z.life = min(z.life, z.t); },
    fin(z) { boom(z.x, z.y, 185, 210, 'cosmos', '#c026d3'); zona('bijuufin', z.x, z.y, 185, 1.6); tiembla(20); game.flash = max(game.flash, .22); sfx('nuke'); },
    a(z, t) { const g = ctx; g.save(); g.rotate(z.a); for (let i = 1; i < 6; i++) { g.globalAlpha = .34 - i * .055; g.fillStyle = i % 2 ? '#a21caf' : '#3b0764'; g.beginPath(); g.ellipse(-i * 20, 0, 34 - i * 3, 30 - i * 4.4, 0, 0, T); g.fill(); } g.restore(); g.globalAlpha = 1; bolaBijuu(33, t); },
  };
  V.bijuufin = { s(z, t) { grietas(z.r, z.seed, 1 - sat((t - .8) / .8), '#d34bff', 1 - sat(t / .8)); }, a(z, t) {   // columna redonda de luz negra y morada
    const g = ctx, f = t / .7; if (f < 1) { const r = z.r * sal(f) * .72; g.globalAlpha = 1 - sua(f * 1.05); g.fillStyle = '#12021c'; g.beginPath(); g.arc(0, 0, r, 0, T); g.fill(); g.strokeStyle = '#ffb3ff'; g.lineWidth = 7 * (1 - f) + 1; g.stroke(); g.globalAlpha = 1; luz(0, 0, z.r * 1.35, '190,60,255', (1 - f) * .8); } chispas(30, z.seed, t, .9, 520, '#e58bff'); } };

  // ================================================================ Iron Man: Legión de Hierro
  const LEG = [['grayscale(1) brightness(1.5) contrast(1.1)', '180,225,255'], ['hue-rotate(205deg) saturate(1.1)', '140,220,255']];
  C.armadura = () => { for (let k = 0; k < 2; k++) { const s = k ? 1 : -1, a = P.angle + PI + s * .5; zona('legion', P.x + cos(a) * 900, P.y + sin(a) * 900, 20, 8.6, { mv: 1, v: k, tick0: .8 + k * .2, seed: k * 31 + 5 }); } pose('call', .8, .3); addText(P.x, P.y - 48, 'Legión de Hierro, conmigo', '#fde68a', 14, true, 1.2); sfx('rocket'); };
  V.legion = {
    p(z, dt) {
      const s = z.v ? 1 : -1, sal0 = z.t > z.life - .8, a = P.angle + s * 1.95, e = cerca(1, 430, z.x, z.y)[0]; let x = P.x + cos(a) * 62, y = P.y + sin(a) * 62 + sin(z.t * 3 + s) * 5;
      if (sal0) { z.vx = (z.vx || 0) + dt * 2600; z.x += cos(z.a) * z.vx * dt; z.y += sin(z.a) * z.vx * dt; z.len = 0; return; }
      const k = 1 - Math.pow(z.t < 1 ? .004 : .02, dt); z.x += (x - z.x) * k; z.y += (y - z.y) * k; z.a = e && z.t > .6 ? atan2(e.y - z.y, e.x - z.x) : P.angle;
      z.tick0 -= dt; if (z.kick <= 0) z.len = 0; if (e && z.tick0 <= 0 && !losBlocked(z.x, z.y, e.x, e.y)) { z.tick0 = .42; z.kick = 1; z.len = hypot(e.x - z.x, e.y - z.y); da(e, 7, { kb: 6 }, z.x, z.y); if (z.v) sfx('laser'); else sfx('zap'); }
    },
    s(z, t) { const h = min(1, t) * 14; sombra(6, 16 + h, 15, 8, .3 * sat((z.life - t) / .4)); },
    a(z, t) {
      const g = ctx, F = LEG[z.v], fuera = sat((t - z.life + .8) / .8), k = 1 + .06 * sin(t * 4 + z.v) + fuera * .5; g.globalAlpha = 1 - fuera * fuera; g.rotate(z.a);
      if (z.len > 0 && z.kick > 0) { const q = z.kick, m = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; trazo([18, 6, z.len, 0], 9 * q, `rgba(${F[1]},.4)`); trazo([18, 6, z.len, 0], 3.4 * q, '#ffffff'); g.globalCompositeOperation = m; luz(18, 6, 20 * q, F[1], 1); luz(z.len, 0, 30 * q, F[1], 1); g.save(); g.translate(z.len, 0); estrella(13 * q, 4, 6, '#ffffff', 0, 0, z.seed); g.restore(); }
      for (const s of [-1, 1]) { const l = 26 + 9 * sin(t * 40 + s) + fuera * 40; cinta([-9, s * 6, -9 - l * .5, s * 7, -9 - l, s * 8], u => 9 * (1 - u) + .5, 'rgba(90,190,255,.55)'); cinta([-9, s * 6, -9 - l * .3, s * 6.6, -9 - l * .65, s * 7.4], u => 4.6 * (1 - u) + .3, '#f2fbff'); }
      g.scale(k, k); const c = tenida('armadura', '', F[0]); g.drawImage(c, -48, -48, 96, 96);
    },
  };

  // ================================================================ Luffy: Globo de goma
  C.elastico = () => { estado('globo', 1.9); P.nuDado = new Map(); P.nuKick = 0; P.nuAlt = 1.9; sfx('charge'); sfx('bubble'); addText(P.x, P.y - 70, 'Gomu Gomu no Fūsen', '#fca5a5', 14, true, 1); };
  const barriga = t => 60 * (sal(t / .26) - .06 * sin(t * 24) * Math.exp(-t * 6)) * (1 - sua((t - 1.62) / .28));
  J.globo = {
    mueve(dt, mx, my) { anda(mx * P.c.speed * .45 * dt, my * P.c.speed * .45 * dt); },
    p(dt, t) {
      const R = barriga(t) + 6; P.nuKick = max(0, P.nuKick - dt * 5); if (R < 24) return; const n = devuelve(P.x, P.y, R + 8, 25, { color: '#fecaca', style: 'nvorb' }); if (n) { P.nuKick = 1; sfx('bubble'); }
      for (const e of vivos(P.x, P.y, R)) if ((P.nuDado.get(e) || 0) < t) { P.nuDado.set(e, t + .5); P.nuKick = 1; P.nuKa = atan2(e.y - P.y, e.x - P.x); da(e, 60, { kb: 340, stun: .45 }); luego(.16, () => { if (!e.dead) for (const m of vivos(e.x, e.y, 26)) if (m !== e) { da(m, 25, { kb: 90 }, e.x, e.y); break; } }); sfx('bounce'); rkRing(e.x, e.y, 6, 40, .25, 5, '255,220,210'); }
    },
    fin() { P.nuDado = null; pose('roar', .6, .05); zona('soplido', P.x, P.y, 210, .5, { a: P.angle }); for (const e of delante(20, 210, 1.1)) da(e, 40, { kb: 220 }); sfx('whoosh'); sfx('dash'); },
    cuerpo(Q, t, f, a) {
      const g = ctx, R = max(15, barriga(t)), k = Q.nuKick || 0, b = Q.nuKa || 0, q = kit('#f3b98d', '#7a3f22'); sombra(5, R * .5 + 8, R * 1.05, R * .7, .4);
      g.save(); if (k) { g.rotate(b); g.scale(1 - .16 * k, 1 + .1 * k); g.rotate(-b); } g.rotate(a);
      const gr = g.createRadialGradient(-R * .3, -R * .35, R * .1, 0, 0, R); gr.addColorStop(0, '#ffdcbc'); gr.addColorStop(.55, '#f3b98d'); gr.addColorStop(1, '#c77d52'); g.beginPath(); g.arc(0, 0, R, 0, T); g.fillStyle = gr; g.fill(); g.save(); g.clip();
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(R, s * R * .62); g.quadraticCurveTo(R * .1, s * R * .3, -R, s * R * .5); g.lineTo(-R, s * R * 1.2); g.lineTo(R, s * R * 1.2); g.closePath(); g.fillStyle = '#d62f2f'; g.fill(); g.strokeStyle = '#7d1414'; g.lineWidth = 2; g.stroke(); for (let i = 0; i < 3; i++) { g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(R * (.5 - i * .42), s * R * (.55 - i * .06), 2.6, 0, T); g.fill(); } }
      g.fillStyle = '#f2c83a'; g.fillRect(-R * 1.05, -R, R * .22, R * 2); g.strokeStyle = '#8a6410'; g.lineWidth = 1.6; g.strokeRect(-R * 1.05, -R, R * .22, R * 2); g.restore(); g.strokeStyle = '#2b1410'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, R, 0, T); g.stroke();
      g.globalAlpha = .55; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-R * .42, -R * .52, R * .24, R * .11, -.7, 0, T); g.fill(); g.globalAlpha = 1; trazo([R * .2, 0, R * .34, 3, R * .3, -2], 1.8, '#8f4f2d'); g.restore();
      ficha('elastico', '', cos(a) * R * .3, sin(a) * R * .3, a, 1);
    },
  };
  V.soplido = { a(z, t, f) { const g = ctx; g.rotate(z.a); g.globalAlpha = 1 - f; for (let i = 0; i < 9; i++) { const b = (i - 4) * .22, d = 30 + 190 * sal(f) * (.7 + .3 * sd(i)), p = []; for (let j = 0; j <= 7; j++) { const u = j / 7, r = 22 + (d - 22) * u, c = b + sin(u * 7 - t * 20 + i) * .09; p.push(cos(c) * r, sin(c) * r); } trazo(p, 3.4 * (1 - f) + .6, i % 2 ? '#ffffff' : '#d8efff', .75); } for (let i = 0; i < 4; i++) humo(60 + 150 * sal(f) * sd(i + 1), (i - 1.5) * 40 * f, 26 + 30 * f, .35); } };

  // ================================================================ Deadpool: Cuarta pared (C) y rehacerse a trozos (Q)
  const FRASES = ['Esto ya no lo necesito', '¡Uy! ¿Era importante?', 'Programador, me debes una', 'Así veo mejor', 'Me lo descuentas del sueldo'], TROZOS = ['¡Mi mejor lado!', '¿Eso es mío?', 'Ese brazo va al otro lado', 'Con el factor curativo no hay deberes', 'No miréis, qué vergüenza'];
  function cartela(s, x, y, t, life) {   // cajetín amarillo de cómic
    if (t < 0 || t > life) return; const g = ctx; g.save(); g.translate(x, y); const k = sal(t / .12); g.scale(k, k); g.globalAlpha *= sat((life - t) / .2); g.rotate(-.04); g.font = '700 12px "Comic Sans MS", "Trebuchet MS", sans-serif'; const w = g.measureText(s).width + 16; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-w / 2 + 3, -9, w, 22); g.fillStyle = '#ffe14a'; g.strokeStyle = '#141008'; g.lineWidth = 2; g.fillRect(-w / 2, -12, w, 22); g.strokeRect(-w / 2, -12, w, 22); g.fillStyle = '#141008'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 0); g.restore();
  }
  const borde = [[-66, -20], [-40, -23], [-18, -19], [8, -22], [34, -19], [64, -22], [68, -6], [62, 5], [67, 19], [40, 21], [22, 17], [3, 22], [-24, 18], [-46, 22], [-68, 18], [-62, 3], [-68, -8]];
  function trozoHud(v, k) {   // pedazo arrancado de la pantalla, con los bordes de cristal rotos
    const g = ctx; g.save(); g.beginPath(); for (const [x, y] of borde) g.lineTo(x, y); g.closePath(); g.fillStyle = 'rgba(0,0,0,.4)'; g.translate(4, 6); g.fill(); g.translate(-4, -6); g.fillStyle = '#121826'; g.fill(); g.save(); g.clip();
    if (v === 0) { g.fillStyle = '#2a0f14'; g.fillRect(-52, -6, 104, 14); g.fillStyle = '#e02943'; g.fillRect(-52, -6, 74, 14); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-52, -6, 74, 5); g.font = '700 10px sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('VIDA  84 / 120', 0, 4.5); g.font = '700 8px sans-serif'; g.fillStyle = '#9fb0cc'; g.fillText('DEADPOOL', -30, -10); }
    else if (v === 1) { g.textAlign = 'center'; letras('OLEADA 13', 0, 1, 20, '#ffd45a', '#1b1206'); }
    else { g.fillStyle = '#223049'; for (let i = 0; i < 4; i++) { g.fillRect(-56 + i * 29, -13, 24, 24); } g.font = '700 13px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#7fd0ff'; ['Q', 'C', '⟳', '?'].forEach((s, i) => g.fillText(s, -44 + i * 29, 4)); g.fillStyle = 'rgba(255,60,60,.5)'; g.fillRect(-56, -13, 24, 14); }
    trazo([-20, -22, -8, -4, -15, 6, -2, 22], 1.2, '#cfe6ff', .8); trazo([-8, -4, 18, -10, 40, -22], 1, '#cfe6ff', .6); g.restore(); g.strokeStyle = '#d6ecff'; g.lineWidth = 1.8; g.beginPath(); for (const [x, y] of borde) g.lineTo(x, y); g.closePath(); g.stroke(); g.restore();
  }
  C.mercenario = () => {
    const p = H.aim(360), z = zona('cuarta', p.x, p.y, 100, 1.75, { a: atan2(P.y - p.y, P.x - p.x), len: hypot(P.x - p.x, P.y - p.y), v: floor(Math.random() * 3), s: floor(Math.random() * FRASES.length) }); pose('call', .8, .55); sfx('glass');
    luego(.62, () => { for (const e of vivos(z.x, z.y, 100)) da(e, 110, { kb: 60, stun: .4 }, z.x, z.y); tiembla(9); sfx('glass'); sfx('boom'); }); luego(.4, () => { P.recoil = 1; sfx('throw'); });
  };
  V.cuarta = {
    s(z, t) { if (t < .62) { const f = sat((t - .3) / .32); if (f > 0) sombra(cos(z.a) * z.len * (1 - f), sin(z.a) * z.len * (1 - f), 40, 14, .35); return; } grietas(88, z.seed, 1 - sat((t - 1.1) / .6), '#a9dcff', 1 - sat((t - .62) / .4)); ctx.save(); onda(110, (t - .62) / .35, '#cfe9ff', 12); ctx.restore(); },
    a(z, t) {
      const ox = cos(z.a) * z.len, oy = sin(z.a) * z.len, g = ctx;
      if (t < .4) { const f = sua(t / .28), k = 1.9 - .9 * f; lugar(ox - 150 * (1 - f), oy - 54 - 210 * (1 - f), -.5 * (1 - f) + sin(t * 60) * .05 * (1 - f), k, () => { g.globalAlpha = sat(t / .06); trozoHud(z.v); }); if (t < .22) for (let i = 0; i < 6; i++) trazo([ox - 150 + 30 * i, oy - 300, ox - 150 + 34 * i + 20 * sd(i), oy - 262 + 30 * sd(i * 5)], 1.6, '#dff1ff', 1 - t / .22); }
      else if (t < .62) { const f = (t - .4) / .22; lugar(ox * (1 - f), oy * (1 - f) - 54 * (1 - f) - 30 * sin(f * PI), f * 13, 1, () => trozoHud(z.v)); }
      else { const q = t - .62; vuelan(pocos() ? 9 : 18, z.seed, q, .8, 360, (i, x, y, u) => lugar(x, y - 34 * sin(u * PI), q * (9 - i) + i, 1 - u * .4, () => { const s = 6 + 7 * sd(i); g.globalAlpha = 1 - u * u; g.fillStyle = ['#121826', '#e02943', '#1f2c44', '#ffd45a'][i % 4]; g.strokeStyle = '#d6ecff'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(s, 0); g.lineTo(-s * .4, s * .8); g.lineTo(-s, -s * .5); g.closePath(); g.fill(); g.stroke(); })); luz(0, 0, 90, '190,230,255', 1 - q / .2); onoma('¡CRASH!', 0, -46, 26, '#ffffff', '#c1121f', q, .7, -.08); }
      cartela(FRASES[z.s % 5], ox, oy - 46, t - .7, 1);
    },
  };
  C.mercenarioQ = () => { estado('trozos', 1.7); zona('pow', P.x, P.y, 60, .7, { sigue: 1 }); zona('frase', P.x, P.y, 20, 2.4, { sigue: 1, s: floor(Math.random() * TROZOS.length) }); sfx('splat'); sfx('punch'); luego(.95, () => { sfx('ready'); sfx('kick'); }); };
  V.frase = { a(z, t) { cartela(TROZOS[z.s % 5], 0, -48, t - .25, 2); } };
  V.pow = { a(z, t) { chispas(18, z.seed, t, .6, 300, '#ff4d5e'); } };
  J.trozos = { cuerpo(Q, t, f, a) {   // la ficha partida en siete pedazos que vuelven a su sitio
    const g = ctx, c = tenida('mercenario', '', 'none'), n = 7, ab = t < .18 ? sal(t / .18) : 1 - sua((t - .35) / .75); sombra(3, 14, 16, 8, .3); g.rotate(a);
    if (ab < .01 && t > .5) { g.drawImage(c, -48, -48, 96, 96); luz(0, 0, 40, '255,90,100', (1 - (t - 1.1) / .4) * .7); return; }
    for (let i = 0; i < n; i++) { const b = (i + .5) * T / n + .3, d = ab * (17 + 13 * sd(i * 3)), x = cos(b) * d, y = sin(b) * d; if (ab > .05) { const s = sin(t * 30 + i * 2) * 5, p = curva(0, 0, cos(b) * d * .5 - sin(b) * s, sin(b) * d * .5 + cos(b) * s, x + cos(b) * 7, y + sin(b) * 7, 6); trazo(p, 4.4, '#5e0a14'); trazo(p, 2.6, '#c81e32'); trazo(p, .9, '#ff9aa2'); }
      g.save(); g.translate(x, y); g.rotate(ab * (sd(i) - .5) * 2.6); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 60, b - PI / n - .02, b + PI / n + .02); g.closePath(); g.clip(); g.drawImage(c, -48, -48, 96, 96); g.restore(); }
  } };
})();
