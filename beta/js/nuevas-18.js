'use strict';
// =============================================================== técnicas con más cuerpo, 2.ª tanda (beta): solo dibujo, mismos daños
// Hornet (aguja con su hilo de seda), Kratos (Espadas del Caos), Aang (bola de aire), Shang-Chi (anillos), Gemini (dos estrellas y su trenza),
// Invencible (se le ve planear), Escopetera (llamarada de cada disparo) y Doom Slayer (la BFG en las manos).
// Las llaman los archivos de cada personaje: F.algo(…) dibuja en coordenadas de pantalla.
(() => {
  const { V, S, F, zona, luz, sombra, cinta, lugar, pocos, sat, sua, sal, sd, T } = Object.assign({ F: Nuevas.F }, Nuevas), { sin, cos, PI, min, max, hypot, atan2, abs, round, floor } = Math, P2 = Path2D, K = '#170f14';
  const rell = (p, c, b, w) => { const g = ctx; g.fillStyle = c; g.fill(p); if (b) { g.strokeStyle = b; g.lineWidth = w || 1.6; g.lineJoin = 'round'; g.stroke(p); } };
  // banda con lenguas de fuego: de a0 (cola) a a1 (punta), radio R. Pocos tonos planos y contorno oscuro
  function arcoFuego(R, a0, a1, w, t, al) {
    const g = ctx, q = g.globalAlpha, s = Math.sign(a1 - a0) || 1, L = abs(a1 - a0), m = max(3, round(L * R / 34)), tono = (k, c, fuera) => {
      const pt = (u, h) => { const a = a0 + (a1 - a0) * min(1, max(-.06, u)), r = R + h; return [cos(a) * r, sin(a) * r]; }, cu = u => w * max(0, u) ** .75 * (1 - .8 * sat((u - .92) / .08)); g.beginPath(); g.moveTo(...pt(0, 0));
      for (let i = 0; i < m; i++) { const u0 = i / m, u1 = (i + 1) / m, um = (u0 + u1) / 2, v = .5 + .5 * sin(t * 15 + i * 2.3), A = cu(um) * (.75 + .75 * v) * k + fuera, B = cu(u1) * .34 * k + fuera; const c1 = pt(u0 + .1 / m, A * .9), p1 = pt(u0 - .35 / m * (1 + v), A * 1.12), c2 = pt(um + .2 / m, A * 1.02), p2 = pt(u1, B); g.quadraticCurveTo(c1[0], c1[1], p1[0], p1[1]); g.quadraticCurveTo(c2[0], c2[1], p2[0], p2[1]); }   // cada lengua sube redonda y cae hacia la cola
      for (let i = 14; i >= 0; i--) { const u = i / 14; g.lineTo(...pt(u, -(cu(u) * .42 + fuera) * k)); } g.closePath(); g.fillStyle = c; g.fill();
    };
    g.globalAlpha = q * al; tono(1, '#5c1006', 2.2); tono(1, '#e2401a', 0); tono(.66, '#ff9a2e', 0); tono(.34, '#fff0a8', 0); g.globalAlpha = q;
  }


  // ---------------------------------------------------------------- Hornet: acero blanco con nervio, ojo por donde pasa la seda y un lazo rojo
  const AG = [new P2('M31 0L6 -4.6L-17 -2.9Q-20 -6.4 -25.4 -5.4Q-31 -4 -31 0Q-31 4 -25.4 5.4Q-20 6.4 -17 2.9L6 4.6Z'), new P2('M31 0L6 -4.6L-17 -2.9Q-20 -6.4 -25.4 -5.4Q-29 -4.6 -30 -1.6L-17 0Z'), new P2('M-28 0Q-27 -2.6 -23.4 -2.4L-19.6 0L-23.4 2.4Q-27 2.6 -28 0Z')];
  F.aguja = (rot, k) => { const g = ctx; g.save(); g.rotate(rot); g.scale(k, k); rell(AG[0], '#a7b4c9', K, 3); rell(AG[1], '#ffffff'); g.strokeStyle = '#6f7f9b'; g.lineWidth = 1; g.beginPath(); g.moveTo(-15, 0); g.lineTo(24, 0); g.stroke(); rell(AG[2], '#3a1420', K, 1); rell(new P2('M-16.4 -3.6L-13 -4V4L-16.4 3.6Z'), '#e5203f', K, 1); g.restore(); };
  // hilo que ondea desde la mano hasta el ojo de la aguja: más recto cuanto más tira
  F.hilo = (x0, y0, x1, y1, tira) => {
    const D = hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / D, uy = (y1 - y0) / D, n = max(10, min(34, round(D / 7))), t = game.t, g = ctx, p = (f, k) => { const q = new P2(); for (let i = 0; i <= n; i++) { const u = i / n, o = sin(PI * u) * (sin(u * 9 - t * 17 + f) * (3 + 9 * tira) + sin(u * 21 + t * 11 + f) * 2.4) * k; q.lineTo(x0 + ux * D * u - uy * o, y0 + uy * D * u + ux * o); } return q; };
    g.lineCap = g.lineJoin = 'round'; const A = p(0, 1); g.strokeStyle = 'rgba(40,16,26,.7)'; g.lineWidth = 4; g.stroke(A); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke(A); if (!pocos()) { g.strokeStyle = 'rgba(255,214,224,.75)'; g.lineWidth = 1; g.stroke(p(2.4, 1.5)); }
  };
  F.agujaSeda = (b, x, y, a) => {
    const o = b.o || P, ida = b.ret ? a + PI : a, g = ctx; g.save(); if (o && o.c && o.c.id === 'espina') { const m = Bocas.en(o, 12, 6); F.hilo(m.x - (b.x - x), m.y - (b.y - y), x - cos(ida) * 32, y - sin(ida) * 32, b.ret ? .1 : .7); }
    g.translate(x, y); g.globalAlpha *= .3; g.save(); g.translate(4, 11); g.rotate(ida); g.fillStyle = '#000'; g.fill(AG[0]); g.restore(); g.globalAlpha /= .3; F.aguja(ida, 1.25); g.restore();
  };

  // ---------------------------------------------------------------- Kratos: hojas anchas con el gancho atrás, runas encendidas y cadena de eslabones
  const HC = [new P2('M-3 -6L8 -9L13 -14L16 -9.4L40 -12Q55 -12 63 -1Q50 -2 46 5Q34 12 15 10L10 16L6 9.4L-3 6Z'), new P2('M-3 6L6 9.4L10 16L15 10Q34 12 46 5Q50 -2 63 -1Q50 -6.6 39 -4.6L-3 -1Z'), new P2('M7 -4L12 0L7 4M17 -4.6V4M17 -.4L23 -4.6M28 -5L33 -.6L28 3.4M38 -5.4L43 -2')];
  F.hojaCaos = (k, fl) => {
    const g = ctx, t = game.t, v = .75 + .25 * sin(t * 13 + (fl || 0)); g.save(); g.scale(k, k * (fl < 0 ? -1 : 1)); g.lineCap = g.lineJoin = 'round';
    rell(new P2('M-19 -2.6H-3V2.6H-19Z'), '#6a4126', K, 2.4); g.strokeStyle = '#c9a26b'; g.lineWidth = 1.4; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-16 + i * 4, -2.4); g.lineTo(-14 + i * 4, 2.4); g.stroke(); } rell(new P2('M-5 -9L0 -7V7L-5 9Q-8 0 -5 -9Z'), '#a5813f', K, 2);
    rell(HC[0], '#6f7484', K, 3.4); rell(HC[1], '#c6ccd8'); rell(new P2('M15 10Q34 12 46 5Q50 -2 63 -1Q52 -1 49 7Q34 15.4 15 13Z'), '#ff8a2a'); g.strokeStyle = '#8c1d08'; g.lineWidth = 3.6; g.stroke(HC[2]); g.strokeStyle = v > .8 ? '#fff0a8' : '#ffb347'; g.lineWidth = 1.7; g.stroke(HC[2]); g.restore();
  };
  F.cadena = (x0, y0, x1, y1, comba) => {   // eslabones alternos: uno de frente y otro de canto
    const g = ctx, D = hypot(x1 - x0, y1 - y0), n = max(3, round(D / 9.5)), mx = (x0 + x1) / 2 - (y1 - y0) * comba, my = (y0 + y1) / 2 + (x1 - x0) * comba, pt = f => [(1 - f) ** 2 * x0 + 2 * f * (1 - f) * mx + f * f * x1, (1 - f) ** 2 * y0 + 2 * f * (1 - f) * my + f * f * y1], A = new P2(), B = new P2();
    for (let i = 0; i < n; i++) { const p = pt(i / n), q = pt((i + 1) / n), a = atan2(q[1] - p[1], q[0] - p[0]), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, c = cos(a), s = sin(a); if (i % 2) { A.moveTo(x - c * 6, y - s * 6); A.lineTo(x + c * 6, y + s * 6); } else { B.moveTo(x + c * 6.4, y + s * 6.4); B.ellipse(x, y, 6.4, 3.9, a, 0, T); } }
    g.save(); g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 5; g.stroke(B); g.strokeStyle = '#d9641f'; g.lineWidth = 2.4; g.stroke(B); g.strokeStyle = K; g.lineWidth = 5.4; g.stroke(A); g.strokeStyle = '#ffb347'; g.lineWidth = 2.6; g.stroke(A); g.restore();
  };
  F.caosGiro = (z, x, y) => {
    const g = ctx, R = z.r * .8, a = z.t * 9, k = min(1, z.t * 5, (z.life - z.t) * 3), r = R * sal(k); g.save(); g.translate(x, y); luz(0, 0, z.r * 1.25, '255,110,30', .34 * k); g.globalAlpha *= k;
    for (const o of [0, PI]) arcoFuego(r, a + o - 2.3, a + o + .16, 34, game.t + o, .92);
    for (const o of [0, PI]) { const X = cos(a + o) * r, Y = sin(a + o) * r; F.cadena(cos(a + o - .5) * 14, sin(a + o - .5) * 14, X - cos(a + o + 1.3) * 16, Y - sin(a + o + 1.3) * 16, .14); g.save(); g.translate(X, Y); g.rotate(a + o + 1.32); F.hojaCaos(.98, 1); g.restore(); }
    g.restore();
  };
  F.caosTajo = (s, x, y, f) => {
    const g = ctx, e = 1 - (1 - min(1, f * 1.6)) ** 2, d = s.flip > 0 ? 1 : -1, a0 = s.ang - d * s.arc / 2, cur = a0 + d * s.arc * e, R = s.range * .82, k = 1 - max(0, f - .6) / .4; g.save(); g.translate(x, y); g.globalAlpha *= k; arcoFuego(R, cur - d * min(s.arc * e, 1.9), cur + d * .08, 24, game.t, .95);
    const X = cos(cur) * R, Y = sin(cur) * R, h = s.ang + d * .6; F.cadena(cos(h) * 15, sin(h) * 15, X - cos(cur) * 15, Y - sin(cur) * 15, .12 * d); g.translate(X, Y); g.rotate(cur + d * .55); F.hojaCaos(.84, d); g.restore();
  };

  // ---------------------------------------------------------------- Aang: la bola de aire que lleva debajo
  F.bolaAire = (x, y, k, t, va, v) => {   // va: hacia dónde rueda; v 0-1: lo deprisa que va
    const g = ctx, R = 39 * k; if (R < 2) return; g.save(); g.translate(x, y); sombra(4, 13, R * 1.02, R * .8, .36); const q = g.globalAlpha;
    if (v > .1) for (const s of [-1, 0, 1]) { const p = []; for (let i = 0; i <= 8; i++) { const u = i / 8, d = R * (.75 + u * (1.5 + .3 * s * s)), o = s * R * (.62 - .3 * u) + sin(u * 7 - t * 15 + s * 2) * 4 * u; p.push(cos(va + PI) * d - sin(va + PI) * o, sin(va + PI) * d + cos(va + PI) * o); } g.globalAlpha = q * .8 * v; cinta(p, u => (s ? 7 : 10) * (1 - u) + .3, s ? '#bfe3ff' : '#eef8ff'); }   // aire que se queda atrás
    g.globalAlpha = q * .8; g.fillStyle = '#5b9fd6'; circle(0, 0, R); g.fill(); g.fillStyle = '#a9d8f8'; circle(-R * .07, -R * .08, R * .88); g.fill(); g.globalAlpha = q * .9; g.fillStyle = '#dff3ff'; circle(-R * .16, -R * .18, R * .6); g.fill(); g.globalAlpha = q;
    for (let i = 0; i < (pocos() ? 3 : 5); i++) { const p = [], a0 = -t * 13 + i * T / 5, l = 1.7; for (let j = 0; j <= 9; j++) { const u = j / 9, a = a0 + u * l, r = R * (.28 + .68 * u); p.push(cos(a) * r, sin(a) * r); } cinta(p, u => 7.6 * sin(PI * min(1, u * 1.08)) + .3, i % 2 ? '#ffffff' : '#7fbde8'); }
    for (let i = 0; i < 4; i++) { const p = [], a0 = -t * 8 + i * T / 4; for (let j = 0; j <= 8; j++) { const a = a0 + j / 8 * 1.25, r = R * (1.01 + .09 * j / 8); p.push(cos(a) * r, sin(a) * r); } cinta(p, u => 5.4 * sin(PI * u) + .2, i % 2 ? '#eaf7ff' : '#4b8dc6'); }   // el aire se escapa por el borde
    g.restore();
  };

  // ---------------------------------------------------------------- Shang-Chi: la barrera; cada anillo voltea y arrastra su energía
  F.anillos = (x, y, R, k, t) => {
    const g = ctx, w = 6.5, D = []; g.save(); g.translate(x, y); luz(0, 0, R * 1.7, '90,170,255', .3 * k); g.globalAlpha *= k;
    for (let i = 0; i < 10; i++) { const a = t * w + i * T / 10, rr = R * k + sin(t * 3 + i * 2.1) * 4; D.push([a, rr, i]); const p = []; for (let j = 0; j <= 9; j++) { const u = j / 9, q = a - u * .58; p.push(cos(q) * (rr - 2 * u), sin(q) * (rr - 2 * u)); } cinta(p, u => 17 * (1 - u) ** .8 + .3, i % 2 ? '#2f7fe6' : '#3b93f2'); cinta(p, u => 8 * (1 - u) ** .9 + .2, '#c9ecff'); }
    for (const [a, rr, i] of D) { const f = abs(cos(t * 7 + i * 1.9)), e = .3 + .4 * f; g.save(); g.translate(cos(a) * rr, sin(a) * rr); g.rotate(a + PI / 2); for (const [c, l, r] of [[K, 8, 12], ['#5b6d8c', 5.2, 12], ['#dfeafc', 2, 11.2]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.ellipse(0, 0, r * e, r, 0, 0, T); g.stroke(); } g.strokeStyle = '#6cc6ff'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, 13.4 * e, 13.4, 0, -.9, .9); g.stroke(); g.restore(); }
    g.restore();
  };

  // ---------------------------------------------------------------- Gemini: dos estrellas gemelas de cuatro puntas y la trenza que las une
  const estr = (R, rot, h) => { const g = ctx; g.beginPath(); for (let i = 0; i < 4; i++) { const a = rot + i * PI / 2, b = a + PI / 2; if (!i) g.moveTo(cos(a) * R, sin(a) * R); g.quadraticCurveTo(cos(a + PI / 4) * R * h, sin(a + PI / 4) * R * h, cos(b) * R, sin(b) * R); } g.closePath(); };
  F.gemelas = (g, x, y, R0, f, rosa) => {   // la que sale es azul y la que llega, rosa
    const e = sal(min(1, f * 2.2)), v = 1 - sua((f - .4) / .6), R = R0 * .74 * (.35 + .75 * e) * (.2 + .8 * v); if (v <= .01) return; g.save(); g.translate(x, y); g.globalCompositeOperation = 'source-over'; luz(0, 0, R * 1.15, '140,110,255', .55 * v); g.globalAlpha = min(1, v * 1.6); g.lineJoin = 'round';
    const AZ = ['#1c3f9c', '#4b8bf5', '#c5deff'], RO = ['#7a2350', '#e0559c', '#ffc2dc']; for (const [k, r, [c0, c1, c2]] of [[.7, PI / 4 - f * .9, rosa ? AZ : RO], [1, f * .9, rosa ? RO : AZ]]) { estr(R * k, r, .17); g.fillStyle = c1; g.fill(); g.strokeStyle = c0; g.lineWidth = 2.2; g.stroke(); estr(R * k * .68, r, .15); g.fillStyle = c2; g.fill(); }
    estr(R * .42, f * .9, .16); g.fillStyle = '#ffffff'; g.fill(); if (!pocos()) for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .39, d = R0 * (.35 + .95 * e) * (.85 + .3 * sd(i)); g.save(); g.translate(cos(a) * d, sin(a) * d); estr((9 + 6 * sd(i * 3)) * v, a, .2); g.fillStyle = i % 2 ? '#ff9ac8' : '#8fbcff'; g.fill(); g.restore(); } g.restore();
  };
  F.trenza = (g, x, y, tx, ty, f) => {
    const D = hypot(tx - x, ty - y); if (D < 8) return; const v = 1 - sua((f - .3) / .7), cabo = sat(f * 5), cola = sua((f - .25) / .75) * .96, n = max(10, min(40, round(D / 9))), vu = max(1.5, D / 74); g.save(); g.translate(x, y); g.rotate(atan2(ty - y, tx - x)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = min(1, v * 1.5);
    const H = s => { const p = []; for (let i = 0; i <= n; i++) { const u = cola + (cabo - cola) * i / n; if (cabo <= cola) return null; p.push(D * u, s * sin(u * vu * T - f * 5) * 13 * sin(PI * min(1, u * 1.02)) ** .6); } return p; }; for (const [s, a, b, c] of [[1, '#1c3f9c', '#4b8bf5', '#d5e7ff'], [-1, '#7a2350', '#ee6aac', '#ffd9e9']]) { const p = H(s); if (!p) continue; cinta(p, u => 9.4 * sin(PI * (.08 + .84 * u)), b, a, 1.6); cinta(p, u => 3.6 * sin(PI * (.08 + .84 * u)), c); }
    for (let i = 0; i < (pocos() ? 3 : 7); i++) { const u = (i + .5) / 7; if (u < cola || u > cabo) continue; g.save(); g.translate(D * u, 0); estr(11 * v * (.7 + .5 * sd(i)), f * 4 + i, .2); g.fillStyle = '#ffffff'; g.fill(); g.restore(); } g.restore();
  };

  // ---------------------------------------------------------------- Invencible: planea por encima de donde va a caer
  F.planea = (Q, mx, my, el, last) => {
    const st = Q._iv || (Q._iv = {}), g = ctx, t = game.t; if (st.pt === undefined || t - st.pt > .4 || t < st.pt) { st.vx = Q.x; st.vy = Q.y; st.va = Q.angle || 0; st.vv = 0; } const dt = min(.05, max(0, t - (st.pt ?? t))); st.pt = t;
    const ax = Q.aimX || Q.x, ay = Q.aimY || Q.y, gi = t * 1.7, tx = ax + cos(gi) * 74 * (1 - last), ty = ay + sin(gi) * 46 * (1 - last), k = 1 - Math.exp(-dt * 5.5), nx = st.vx + (tx - st.vx) * k, ny = st.vy + (ty - st.vy) * k, vx = (nx - st.vx) / (dt || 1), vy = (ny - st.vy) / (dt || 1), v = hypot(vx, vy); st.vx = nx; st.vy = ny; if (dt) { st.vv += (min(1, v / 320) - st.vv) * .15; if (v > 14) st.va += angDiff(atan2(vy, vx), st.va) * min(1, dt * 9); }
    const up = sua((el - .28) / .5), alto = 118 * up * (1 - last * last * .2) + 5 * sin(t * 3.1), X = nx - (ax - mx), Y = ny - (ay - my); if (up <= 0) return; g.save(); g.globalAlpha *= up; sombra(X + 22, Y + 12, 26, 18, .38); g.translate(X, Y - alto); g.rotate(st.va);
    for (const s of [-1, 1]) for (const [d, l] of [[17, 62], [9, 44]]) { const p = []; for (let i = 0; i <= 8; i++) { const u = i / 8; p.push(-14 - u * l * (.4 + st.vv), s * (d + u * 5) + sin(u * 6 - t * 18 + s) * 3 * u); } g.globalAlpha = up * (.35 + .5 * st.vv); cinta(p, u => 5 * (1 - u) + .2, '#e6f3ff'); }   // el aire que corta
    g.rotate(-st.va); g.globalAlpha = up; g.scale(1.32, 1.32); drawAvatar(Q.c, 0, 0, st.va, { t, big: true }); g.restore();
  };

  // ---------------------------------------------------------------- Escopetera: cada disparo del Aliento de dragón suelta una llamarada en abanico
  V.esllama = { a(z, t, f) {
    const g = ctx, L = 140 * sal(min(1, f * 1.7)), k = 1 - sua((f - .35) / .65); if (k <= 0) return; g.save(); g.rotate(z.a); luz(60, 0, 110, '255,120,40', .55 * k);
    // bocanadas alargadas que salen del cañón, se ensanchan y se deshacen empezando por detrás; juntas hacen una sola nube de fuego con tres tonos
    const B = []; for (let i = 0; i < 15; i++) {
      const u = (i % 5) / 4 - .5, fila = floor(i / 5), h = .3 + fila * .33 + (sd(z.seed + i * 3) - .5) * .14, a = u * .86 * (.5 + .5 * fila / 2) + (sd(z.seed + i) - .5) * .1, d = 26 + L * h, q = f * 1.9 - (.25 + h * .75), R = (8.5 + 15 * h) * sal(min(1, f * 5 / (.5 + h))) * (q > 0 ? max(0, 1 - q * 1.5) : 1) * (1 - .12 * abs(u)); if (R > 1.5) B.push([cos(a) * d, sin(a) * d, a, R, h]);
    }
    const capa = (e, atras, c) => { g.fillStyle = c; g.beginPath(); for (const [x, y, a, R, h] of B) { const r = R * e - (e < .78 ? h * 9 : 0); if (r < 1) continue; const w = r * (1.55 + .12 * sin(t * 30 + R)); g.moveTo(x - cos(a) * atras + cos(a) * w, y - sin(a) * atras + sin(a) * w); g.ellipse(x - cos(a) * atras, y - sin(a) * atras, w, r, a, 0, TAU); } g.fill(); };
    const bo = f < .4 ? sal(min(1, f * 8)) * (1 - sua((f - .15) / .25)) : 0; if (bo > .05) { g.fillStyle = '#5c1006'; g.beginPath(); g.ellipse(30, 0, 24 * bo + 2.4, 9 * bo + 2.4, 0, 0, TAU); g.fill(); }
    capa(1.13, 0, '#5c1006'); capa(1, 0, '#e8481a'); if (bo > .05) { g.fillStyle = '#ff9a2e'; g.beginPath(); g.ellipse(30, 0, 24 * bo, 9 * bo, 0, 0, TAU); g.fill(); } capa(.8, 5, '#ff9a2e'); if (f < .55) capa(.76 * (1 - f * .7), 12, '#ffdf7a');
    if (!pocos()) for (let i = 0; i < 7; i++) { const a = (sd(z.seed + i) - .5) * .95, d = 40 + (L + 30) * sal(f * 1.2) * (.6 + .5 * sd(i * 3)); g.fillStyle = i % 2 ? '#ffb347' : '#e8481a'; circle(cos(a) * d, sin(a) * d, 3.6 * (1 - f)); g.fill(); }
    g.restore();
  } };
  F.llamarada = () => { zona('esllama', P.x, P.y, 60, .34, { a: P.angle }); };

  // ---------------------------------------------------------------- Doom Slayer: la BFG 9000. Boca hacia -Y, empuñadura en (0,0)
  F.bfg = () => {
    const g = ctx, t = game.t, v = .7 + .3 * sin(t * 21), box = (x, y, w, h, c, b) => { g.fillStyle = c; g.fillRect(x, y, w, h); if (b) { g.strokeStyle = b; g.lineWidth = 1.3; g.strokeRect(x, y, w, h); } }; g.save(); g.scale(1.16, 1.16);
    rell(new P2('M-9 6L-11 -14L-8 -30L-10 -44L-4 -48H4L10 -44L8 -30L11 -14L9 6Z'), '#3d4a3c', K, 2.4); rell(new P2('M-9 6L-11 -14L-8 -30L-10 -44L-4 -48H-1V6Z'), '#6b7d5e'); box(-6, -40, 12, 22, '#0c2416', K); g.fillStyle = '#1f9a3e'; g.fillRect(-4.6, -38.6, 9.2, 19.2); g.fillStyle = v > .7 ? '#d8ffc4' : '#7dff8a'; g.fillRect(-2.6, -37, 5.2, 16);
    for (const y of [-34, -29, -24]) box(-7, y, 14, 1.8, '#8c9a80', K); for (const s of [-1, 1]) rell(new P2(`M${s * 8} -30L${s * 13} -34L${s * 12} -46L${s * 7} -52L${s * 6} -44Z`), '#8c9a80', K, 1.5); box(-8, -12, 16, 7, '#c8742c', K); box(-6, -10.4, 3.4, 3.4, '#ffe27a'); box(2.4, -10.4, 3.4, 3.4, '#7dff8a'); box(-5, -2, 10, 6, '#20291f', K); luz(0, -29, 26, '90,255,120', .5 * v); luz(0, -52, 18, '120,255,130', .7 * v); g.restore();
  };
})();
