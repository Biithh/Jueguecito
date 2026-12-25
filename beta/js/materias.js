'use strict';
// =============================================================== materias: tierra rota, niebla, ácido, llamas, energía y tela (beta)
// Dibujo de las técnicas que se veían como un aro o una mancha lisa. Solo aspecto: el daño sigue donde estaba.
//  · Son zonas del motor de nuevas.js (V[k].s = suelo, V[k].a = por encima) o funciones sueltas que llama el dibujo antiguo.
//  · Todo sale de z.t y z.seed: el invitado lo ve igual.
const Materias = (() => {
  const { V, zona, luz, humo, sombra, trazo, cinta, lugar, chispas, pocos, sat, sua, sal, sd, T } = Nuevas;
  const { sin, cos, PI, min, max, abs, hypot, atan2, floor } = Math;
  const fuera = (t, l, b) => sat((l - t) / b);
  // contorno blando y cerrado: r(i, ángulo) → radio
  function borde(g, n, r) {
    const p = []; for (let i = 0; i < n; i++) { const a = i * T / n, d = r(i, a); p.push(cos(a) * d, sin(a) * d); }
    g.beginPath(); for (let i = 0; i <= n; i++) { const a = i % n * 2, b = (i + 1) % n * 2, x = (p[a] + p[b]) / 2, y = (p[a + 1] + p[b + 1]) / 2; i ? g.quadraticCurveTo(p[a], p[a + 1], x, y) : g.moveTo(x, y); } g.closePath();
  }
  const guardado = new Map();
  function hoja(k, w, h, fn) { let c = guardado.get(k); if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); if (guardado.size > 24) guardado.delete(guardado.keys().next().value); guardado.set(k, c); } return c; }

  // ================================================================ tierra rota: placas del suelo que se levantan con cada sacudida
  // z.hitT = z.t de la última sacudida; el frente tarda .42 s en llegar al borde
  const ANILLO = [0, 62, 128, 204, 292], TROZOS = [5, 8, 12, 16], losas = new Map();
  function placas(s) {
    s %= 7; let L = losas.get(s); if (L) return L; L = [];
    const v = (r, i, n) => { const k = r * 31 + i % n; if (!r) return [0, 0]; const a = T * i / n + (sd(s + k) - .5) * T / n * .95, d = ANILLO[r] + (sd(s + k * 3.3) - .5) * 52; return [cos(a) * d, sin(a) * d]; };
    for (let r = 0; r < 4; r++) { const n = TROZOS[r]; for (let i = 0; i < n; i++) {
      const P0 = r ? [v(r, i, n), v(r, i + 1, n)] : [[0, 0]], a0 = T * i / n, a1 = T * (i + 1) / n, d = ANILLO[r + 1] * (r === 3 ? .8 + .26 * sd(s + i * 7.7) : 1);
      const q = (a, k) => { const e = d + (sd(s + r * 50 + k) - .5) * 46; return [cos(a) * e, sin(a) * e]; };
      const pts = [...P0.slice(0, 1), q(a0 + .02, i * 2), q((a0 + a1) / 2, i * 2 + 1), q(a1 - .02, i * 2 + 2), ...P0.slice(1).reverse()].map(p => p.slice()); if (r) pts.splice(4, 1, P0[1]);
      let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } x /= pts.length; y /= pts.length;
      for (const p of pts) { const e = hypot(p[0] - x, p[1] - y) || 1, k = (e - 3 - 8 * sd(s + i * 3 + r)) / e; p[0] = (p[0] - x) * k; p[1] = (p[1] - y) * k; }
      const c = new Path2D(); pts.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
      L.push({ x, y, d: hypot(x, y), c, k: sd(s + r * 9 + i * 5), a: atan2(y, x), r });
    } }
    losas.set(s, L); return L;
  }
  const BARRO = ['#5a4430', '#4b3827', '#67503a', '#403022'];
  V.tierrarota = {
    s(z, t) {   // las losas no se suben a las casas ni al agua, y el suelo se queda roto (terreno.js)
      const P2 = Terreno.charco(0, 0, z.r * 1.12); ctx.save(); if (P2) Terreno.ponClip(P2); this.losas(z, t); ctx.restore(); if (!z._hu && t > .6) { z._hu = 1; Terreno.nueva({ x: z.x, y: z.y, r: z.r * .92, s: z.seed }); }
    },
    losas(z, t) {
      const g = ctx, R = z.r, e = R / 292, q = sat(t / .12) * fuera(t, z.life, 1.1), u = t - (z.hitT || 0), fr = R * sal(u / .42) * 1.12, viva = u < .8, S = z.seed; if (q <= 0) return;
      g.globalAlpha = q * .5; borde(g, 26, (i, a) => R * (.92 + .1 * sd(S + i)) * sal(t / .4)); g.fillStyle = '#120c08'; g.fill();
      const L = placas(S), n = pocos() ? 13 : L.length, sale = sal(t / .4) * R * 1.05;
      for (let i = 0; i < n; i++) {
        const p = L[i], d = p.d * e; if (d > sale) continue;
        const o = viva ? Math.exp(-(((d - fr) / 46) ** 2)) * (1 - u) : 0, alto = (1.6 + 5 * p.k + o * 20) * q, giro = o * (p.k - .5) * .34, x = p.x * e, y = p.y * e;
        g.save(); g.translate(x, y); g.rotate(giro); g.scale(e, e);
        g.globalAlpha = q * .55; g.fillStyle = '#080504'; g.translate(3 + o * 5, 4 + o * 8); g.fill(p.c); g.translate(-3 - o * 5, -4 - o * 8);
        g.globalAlpha = q; g.fillStyle = '#33241a'; g.translate(0, 1.5); g.fill(p.c); g.translate(0, -1.5 - alto * .55);                    // canto de tierra
        g.fillStyle = BARRO[i % 4]; g.globalAlpha = q * (p.r === 3 ? .72 : .94); g.fill(p.c); g.save(); g.clip(p.c);
        g.globalAlpha = q * .3; g.strokeStyle = '#ffe6bd'; g.lineWidth = 5; g.translate(2, 2.4); g.stroke(p.c); g.translate(-4, -5); g.strokeStyle = '#140c06'; g.lineWidth = 7; g.stroke(p.c); g.restore();
        g.globalAlpha = q * .5; g.fillStyle = '#2b1e13'; for (let j = 0; j < 4; j++) { const a = sd(i * 7 + j) * T, m = 22 * sd(i + j * 5); g.fillRect(cos(a) * m, sin(a) * m, 2 + 3 * sd(j + i), 2); }
        g.globalAlpha = q; g.restore();
      }
      if (viva && u < .42) {   // la onda empuja un lomo de tierra: terrones pegados, sin huecos
        const w = 1 - u / .42, alto = sin(PI * sat(u / .42 + .14)) * R / 300, m = min(pocos() ? 30 : 64, max(12, floor(T * fr / 21)));
        for (let k = 0; k < 3; k++) { g.globalAlpha = q * min(1, w * 3) * [.55, 1, .5][k]; g.fillStyle = ['#0d0805', '#4d3825', '#a5835a'][k]; g.beginPath();
          for (let i = 0; i < m; i++) { const a = T * (i + .7 * sd(i + S)) / m, d = fr + 20 * (sd(i * 3 + S) - .5), r = (9 + 13 * sd(i * 5 + S)) * alto * [1.22, 1, .42][k], x = cos(a) * d + [2, 0, -r * .5][k], y = sin(a) * d + [5, -2, -4 - r * .7][k]; if (k === 2 && i % 3) continue; for (let j = 0; j < 6; j++) { const b = j * T / 6 + i, e = r * (.78 + .44 * sd(i * 7 + j)); j ? g.lineTo(x + cos(b) * e, y + sin(b) * e) : g.moveTo(x + cos(b) * e, y + sin(b) * e); } g.closePath(); } g.fill(); }
      }
    },
    a(z, t) {
      const u = t - (z.hitT || 0), g = ctx, S = z.seed + floor((z.hitT || 0) * 7), R = z.r; if (u > .75 || t > z.life - .5) return;
      const n = pocos() ? 8 : 18, f = u / .62;
      for (let i = 0; i < (pocos() ? 4 : 9); i++) { const a = T * i / 9 + sd(S + i), d = R * (.35 + .75 * sal(f)) * (.7 + .4 * sd(S + i * 3)); humo(cos(a) * d, sin(a) * d - 12 * f, 34 + 40 * f, .42 * (1 - sat(u / .75))); }
      if (f < 1) for (let i = 0; i < n; i++) {   // piedras que saltan y caen
        const a = T * sd(S + i * 3.7), d = R * (.12 + .8 * sd(S + i * 9.1)) + 24 * f, h = sin(PI * f) * (34 + 62 * sd(S + i * 5)), r = 4 + 7 * sd(S + i * 2), x = cos(a) * d, y = sin(a) * d; sombra(x, y + 3, r * 1.1, r * .55, .4 * (1 - h / 130));
        lugar(x, y - h, f * 9 * (sd(i) - .5) + i, 1, () => { g.fillStyle = '#17100b'; g.beginPath(); g.moveTo(r + 1.6, 1); g.lineTo(1, r + 1.6); g.lineTo(-r - 1.6, 2); g.lineTo(-2, -r - 1.6); g.fill(); g.fillStyle = BARRO[i % 4]; g.beginPath(); g.moveTo(r, 1); g.lineTo(1, r); g.lineTo(-r, 2); g.lineTo(-2, -r); g.fill(); g.fillStyle = 'rgba(255,226,180,.45)'; g.beginPath(); g.moveTo(r * .5, -1); g.lineTo(-r, 2); g.lineTo(-2, -r); g.fill(); });
      }
    },
  };
  function sacudida(x, y, R) {   // cada golpe del terremoto: reaprovecha el suelo ya roto o rompe otro
    const z = zones.find(q => q.k === 'tierrarota' && q.o === P && !q.nuFin && d2(q.x, q.y, x, y) < 1600 && q.t < q.life - .3);
    if (z) { z.hitT = z.t; z.life = z.t + 1.9; return z; }
    return zona('tierrarota', x, y, R, 1.9, { mv: 1, hitT: 0, o: P });
  }

  // ================================================================ niebla: banco oscuro que rueda, con destellos dentro
  const nube = s => hoja('nube' + s, 220, 220, g => {
    g.translate(110, 110); for (let i = 0; i < 26; i++) { const a = T * sd(s + i), d = 58 * Math.sqrt(sd(s + i * 3)), r = 24 + 24 * sd(s + i * 7), x = cos(a) * d, y = sin(a) * d, q = g.createRadialGradient(x - r * .2, y - r * .28, 0, x, y, r), c = i % 4 === 0 ? '104,70,150' : i % 3 ? '34,22,54' : '62,42,92'; q.addColorStop(0, `rgba(${c},.62)`); q.addColorStop(.6, `rgba(${c},.3)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, T); g.fill(); }
  });
  function bancos(z, n, capa, al) {
    const g = ctx, t = z.t, R = z.r, S = z.seed, ent = sal(t / .7), q = g.globalAlpha;
    for (let i = 0; i < n; i++) {
      const s = sd(S + i * 3.1 + capa * 40), v = (capa ? 1 : -1) * (.1 + .12 * sd(i + S)), a = T * (i + s) / n + t * v, d = R * (i % 3 === 0 ? .3 * s + .08 : .5 + .36 * s) * ent, r = R * (.32 + .16 * sd(S + i * 7)) * (1 + .07 * sin(t * 1.7 + i));
      g.globalAlpha = q * al * (.75 + .25 * sin(t * 1.1 + i * 2)); g.save(); g.translate(cos(a) * d, sin(a) * d); g.rotate(a + t * v * 2); g.drawImage(nube(i % 3), -r, -r, r * 2, r * 2); g.restore();
    }
    g.globalAlpha = q;
  }
  V.niebla = {
    s(z, t) {
      const g = ctx, o = sat(t / .35) * fuera(t, z.life, 1.2), R = z.r; if (o <= 0) return; g.globalAlpha = o * .8;
      borde(g, 30, (i, a) => R * sal(t / .7) * (.93 + .05 * sin(a * 5 + t * 1.3 + z.seed) + .03 * sin(a * 9 - t * 1.9))); g.fillStyle = '#0d0818'; g.fill(); g.globalAlpha = o; bancos(z, pocos() ? 9 : 18, 0, .95);
    },
    a(z, t) {
      const g = ctx, o = sat(t / .35) * fuera(t, z.life, 1.2), R = z.r; if (o <= 0) return; g.globalAlpha = o; bancos(z, pocos() ? 6 : 12, 1, .36);
      const n = pocos() ? 7 : 14; g.lineCap = 'round';   // jirones que se enroscan en el borde
      for (let i = 0; i < n; i++) { const a = T * i / n + t * .22 + sd(z.seed + i) * .4, d = R * (.9 + .06 * sin(t * 2 + i)) * sal(t / .7), p = []; for (let k = 0; k <= 8; k++) { const w = k / 8, b = a + w * .42, e = d + 26 * sin(w * 4 + t * 2.4 + i) * w + 34 * w; p.push(cos(b) * e, sin(b) * e); } g.globalAlpha = o * (.35 + .25 * sin(t * 1.4 + i * 3)); cinta(p, w => 15 * sin(PI * min(1, w * .85 + .15)), '#241638'); }
      for (let i = 0; i < 3; i++) { const c = t * .9 + i * .37, k = c % 1, m = floor(c) + i * 17; if (k > .24) continue; const a = T * sd(z.seed + m), d = R * .7 * sd(m * 3 + 1); luz(cos(a) * d, sin(a) * d, R * .5, '150,96,255', .8 * (1 - k / .24) * o); }
      g.globalAlpha = 1;
    },
  };

  // ================================================================ ácido: charco que borbotea, humea y se come el suelo
  function acido(z, x, y, al) {
    const g = ctx, t = z.t, R = z.r, S = (z.seed || floor(z.r * 3.7)) % 97, few = pocos(), k = sal(t / .45), v = al === undefined ? 1 : al; g.save(); g.translate(x, y); g.lineJoin = g.lineCap = 'round';
    const orilla = (m, a) => R * k * (1 + .022 * sin(a * 3 + S) + .036 * sin(a * 5 - S * 2) + .034 * sin(a * 9 + S * 3) + .012 * sin(a * 7 + t * 2)) + m, N = few ? 22 : 34;
    g.globalAlpha = v * .5; borde(g, N, (i, a) => orilla(9 + 5 * sd(i + S), a)); g.fillStyle = '#0a0d05'; g.fill();                 // suelo quemado alrededor
    g.globalAlpha = v * .95; borde(g, N, (i, a) => orilla(1, a)); g.fillStyle = '#12210a'; g.fill();                              // pared del hueco
    g.globalAlpha = v * .92; borde(g, N, (i, a) => orilla(-6, a)); g.fillStyle = '#2f5a0c'; g.fill();
    g.save(); g.clip(); g.translate(3, 5); g.globalAlpha = v * .85; borde(g, N, (i, a) => orilla(-13, a)); g.fillStyle = '#4c8c12'; g.fill(); g.translate(-3, -5);
    for (let i = 0; i < (few ? 5 : 11); i++) {   // vetas claras que giran despacio
      const a = i * 2.4 + t * (.16 + .08 * (i % 3)), d = R * (.16 + .066 * i) * k, p = []; for (let j = 0; j <= 7; j++) { const b = a + j * .15, e = d + 9 * sin(j * .9 + t * 1.5 + i); p.push(cos(b) * e, sin(b) * e); }
      g.globalAlpha = v * (i % 2 ? .5 : .32); cinta(p, w => (8 + 7 * sd(i)) * sin(PI * w), i % 2 ? '#86d422' : '#b9f24a');
    }
    for (let i = 0; i < (few ? 3 : 6); i++) {   // restos de suelo que aún no se ha comido: menguan
      const a = i * 2.4 + S, d = R * (.28 + .1 * i) * k, r = (17 - 1.4 * i) * (1 - .75 * sat(t / (z.life * .8))); if (r < 2) continue;
      g.save(); g.translate(cos(a) * d, sin(a) * d); g.globalAlpha = v * .9; borde(g, 9, j => r * (.8 + .4 * sd(i * 9 + j)) + 3); g.fillStyle = '#c9ff5c'; g.fill(); borde(g, 9, j => r * (.8 + .4 * sd(i * 9 + j))); g.fillStyle = '#1c2118'; g.fill(); g.globalAlpha = v * .5; borde(g, 7, () => r * .5); g.fillStyle = '#39422f'; g.fill(); g.restore();
    }
    g.restore();
    g.globalAlpha = v * .9; borde(g, N, (i, a) => orilla(-5.5, a)); g.strokeStyle = '#a8f03a'; g.lineWidth = 2; g.stroke();
    for (let i = 0; i < (few ? 8 : 20); i++) {   // burbujas: crecen, brillan y revientan
      const c = t * (.7 + .5 * sd(i)) + sd(i * 3), u = c % 1, m = floor(c) * 7 + i, a = T * sd(m + S), d = R * .82 * Math.sqrt(sd(m * 3 + S)) * k, r = (5 + 9 * sd(m * 5)), bx = cos(a) * d, by = sin(a) * d;
      if (u < .78) { const w = r * sal(u / .7); g.globalAlpha = v * .9; g.fillStyle = '#254a0a'; g.beginPath(); g.arc(bx, by + 1.4, w + 1.3, 0, T); g.fill(); g.fillStyle = '#7fcb1f'; g.beginPath(); g.arc(bx, by, w, 0, T); g.fill(); g.globalAlpha = v * .55; g.fillStyle = '#d6ff7d'; g.beginPath(); g.arc(bx - w * .2, by - w * .25, w * .55, 0, T); g.fill(); g.globalAlpha = v * .95; g.fillStyle = '#fbffe6'; g.beginPath(); g.ellipse(bx - w * .35, by - w * .42, w * .22, w * .13, -.7, 0, T); g.fill(); }
      else { const w = (u - .78) / .22; g.globalAlpha = v * (1 - w); g.strokeStyle = '#d6ff7d'; g.lineWidth = 2.4 * (1 - w) + .4; g.beginPath(); g.ellipse(bx, by, r * (1 + w), r * (1 + w) * .86, 0, 0, T); g.stroke(); g.fillStyle = '#b9f24a'; for (let j = 0; j < 4; j++) { const b = j * 1.57 + m, e = r * (.8 + 1.7 * w); g.beginPath(); g.arc(bx + cos(b) * e, by + sin(b) * e - 14 * sin(PI * w), 2 * (1 - w) + .4, 0, T); g.fill(); } }
    }
    g.globalAlpha = v; luz(0, 0, R * 1.25 * k, '132,220,30', .2 + .04 * sin(t * 5));
    for (let i = 0; i < (few ? 4 : 9); i++) { const u = (t * .45 + i / 9) % 1, a = i * 2.4 + S, d = R * .74 * sd(i + S) ** .5 * k; g.globalAlpha = v * .34 * sin(PI * u); Pulido.stamp('glow', '#d5e8b0', cos(a) * d + 9 * sin(u * 5 + i), sin(a) * d - u * 54, 17 + 26 * u, v * .34 * sin(PI * u)); }
    g.restore();
  }

  // ================================================================ llamas: chorro denso que se dobla y suelo que se queda ardiendo
  const FUEGO = [['#5c1208', 1.16], ['#d8330c', 1], ['#ff7a12', .74], ['#ffc22e', .5], ['#fff3b8', .27]];
  function lengua(g, x, y, r, a, l) { const c = cos(a), s = sin(a); g.moveTo(x + c * l, y + s * l); g.quadraticCurveTo(x + c * r * .5 - s * r, y + s * r * .5 + c * r, x - s * r, y + c * r); g.arc(x, y, r, a + PI / 2, a - PI / 2 + T, false); g.quadraticCurveTo(x + c * r * .5 + s * r, y + s * r * .5 - c * r, x + c * l, y + s * l); }
  V.llamarada = {
    p(z) { if (!P.fireBreath) { z.life = min(z.life, z.t + .28); return; } z.a = P.angle; z.x = P.x + cos(P.angle) * (P.r + 6); z.y = P.y + sin(P.angle) * (P.r + 6); if (z.t - (z.br || 0) > .16) { z.br = z.t; const d = 70 + Math.random() * 140, a = P.angle + (Math.random() - .5) * .5; zona('rescoldo', P.x + cos(a) * d, P.y + sin(a) * d, 26 + Math.random() * 16, 2.6); } },
    a(z, t) {
      const g = ctx, L = z.r, q = sat(t / .14) * fuera(t, z.life, .28), n = pocos() ? 16 : 34, B = []; if (q <= 0) return; g.rotate(z.a); Soplos.recorta(z.x, z.y, z.a, .62, L);
      luz(L * .45, 0, L * .85, '255,120,30', .55 * q);
      for (let i = 0; i < n; i++) { const c = t * 2.6 + i / n, u = c % 1, m = floor(c) * 5 + i; if (c < i / n + u * .4) continue; const s = sd(m * 3.3), b = (s - .5) * .62, d = 6 + L * .96 * u ** .82, r = (5 + 25 * u ** .8) * (1 - .55 * sat((u - .72) / .28)) * (.75 + .5 * sd(m)), y = d * Math.tan(b) + 7 * sin(u * 7 + m) * u; B.push([d, y, r, b + .55 * sin(m + t * 9), r * (1.35 + 1.15 * sd(m * 7)) * (.75 + .5 * u), u]); }
      B.sort((a, b) => b[5] - a[5]);
      for (let i = 0; i < (pocos() ? 3 : 7); i++) { const u = (t * 1.3 + i / 7) % 1, d = L * (.72 + .5 * u), y = (sd(i * 3) - .5) * L * .62; Pulido.stamp('glow', '#2a1a18', d, y, 20 + 34 * u, .42 * q * sin(PI * u)); }
      for (let k = 0; k < 3; k++) { const [c, e] = FUEGO[k]; g.globalAlpha = q * (k ? .94 : .6); g.fillStyle = c; g.beginPath(); for (const b of B) { const r = b[2] * e; if (r > 1) lengua(g, b[0], b[1], r, b[3], b[4] * e); } g.fill(); }
      // corazón del chorro: cintas que serpentean y se afinan, sin granos sueltos
      const h = pocos() ? 2 : 4; for (let k = 3; k < 5; k++) for (let i = 0; i < h; i++) { const p = [], largo = L * (k === 3 ? .8 : .5) * (.8 + .3 * sd(i * 7) + .1 * sin(t * 13 + i * 2)), ab = (i - (h - 1) / 2) * .13; for (let j = 0; j <= 9; j++) { const w = j / 9, d = 2 + largo * w; p.push(d, d * Math.tan(ab) + 11 * w * sin(w * 7 - t * 17 + i * 1.9)); } g.globalAlpha = q * (k === 3 ? .92 : .95); cinta(p, w => (k === 3 ? 25 : 14) * Math.sqrt(max(0, w * 1.1 + .1)) * (1 - w) ** .8 + 1, FUEGO[k][0]); }
      g.globalAlpha = q * .95; g.fillStyle = FUEGO[3][0]; g.beginPath(); for (let i = 0; i < B.length; i += 3) { const b = B[i]; if (b[5] > .55 && b[5] < .9) lengua(g, b[0] - 4, b[1], b[2] * .3, b[3], b[4] * .5); } g.fill();
      g.globalAlpha = q; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < (pocos() ? 6 : 14); i++) { const c = t * 1.9 + sd(i * 5), u = c % 1, m = floor(c) + i * 9, b = (sd(m) - .5) * .9, d = L * (.2 + 1.05 * u); g.globalAlpha = q * (1 - u); g.fillStyle = i % 2 ? '#ffd35c' : '#ff8b2e'; g.fillRect(d, d * Math.tan(b), 3.4 * (1 - u) + 1, 2); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    },
  };
  V.rescoldo = { s(z, t) {
    const g = ctx, R = z.r, S = z.seed, q = sat(t / .15) * fuera(t, z.life, .7), n = pocos() ? 4 : 7; Pulido.stamp('burn', '#120806', 0, 0, R * 1.5, .8 * sat(t / .15) * fuera(t, z.life, .4), R * 1.35); g.globalAlpha = 1; luz(0, 0, R * 1.9, '255,110,24', .4 * q);
    for (let k = 1; k < 5; k++) { g.globalAlpha = .92; g.fillStyle = FUEGO[k][0]; g.beginPath(); for (let i = 0; i < n; i++) { const a = i * 2.4 + S, d = R * .72 * Math.sqrt(sd(S + i * 3)), w = .72 + .28 * sin(t * 12 + i * 2.3), r = R * (.2 + .13 * sd(S + i)) * q * FUEGO[k][1]; if (r > .8) lengua(g, cos(a) * d, sin(a) * d + 3, r, -PI / 2 + .35 * sin(t * 6 + i * 2), r * (1.9 + 1.2 * w)); } g.fill(); }
    g.globalAlpha = 1;
  } };

  // ================================================================ energía: esfera con remolinos y corona
  const remolino = (s, claro, medio) => hoja('giro' + s + (medio || ''), 256, 256, g => {
    g.translate(128, 128); g.beginPath(); g.arc(0, 0, 124, 0, T); g.clip(); g.lineCap = 'round';
    for (let i = 0; i < 54; i++) { const a = T * sd(s + i), d = 14 + 104 * sd(s + i * 3), l = .5 + 1.5 * sd(s + i * 5), w = 2 + 11 * sd(s + i * 7) * (1 - d / 190), c = i % 5 === 0 ? '#ffffff' : i % 2 ? claro || '#96e2ff' : medio || '#4696ff'; for (let j = 0; j < 9; j++) { const u = j / 9; g.strokeStyle = c; g.globalAlpha = max(0, .42 * sin(PI * (u + .06))); g.lineWidth = w * sin(PI * (u + .06)); g.beginPath(); g.arc(0, 0, d * (1 - .16 * u), a + l * u, a + l * (u + .13)); g.stroke(); } }
  });
  const cuerpo = () => hoja('bola', 256, 256, g => { const q = g.createRadialGradient(100, 92, 8, 128, 128, 124); q.addColorStop(0, '#f4fdff'); q.addColorStop(.3, '#a9e6ff'); q.addColorStop(.66, '#3c9df6'); q.addColorStop(.9, '#1452c4'); q.addColorStop(1, '#0b2f8f'); g.fillStyle = q; g.beginPath(); g.arc(128, 128, 124, 0, T); g.fill(); });
  function esfera(x, y, r, t, al) {
    const g = ctx, few = pocos(), v = al === undefined ? 1 : al; g.save(); g.translate(x, y); g.globalCompositeOperation = 'source-over'; g.globalAlpha = v;
    luz(0, 0, r * 2.5, '60,150,255', .75 * v);
    for (let k = 0; k < 2; k++) { g.globalAlpha = v * (k ? .55 : .35); borde(g, few ? 20 : 36, (i, a) => r * (k ? 1.1 : 1.22) + r * (k ? .05 : .09) * (sin(a * 7 + t * 5) + sin(a * 11 - t * 8 + k))); g.fillStyle = k ? '#7fd0ff' : '#2f7bea'; g.fill(); }
    g.globalAlpha = v; g.drawImage(cuerpo(), -r, -r, r * 2, r * 2); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < (few ? 1 : 3); k++) { g.save(); g.rotate(t * [.9, -1.4, 2.3][k] + k); g.scale(1, [1, .86, .7][k]); g.globalAlpha = v * [.85, .6, .5][k]; const m = r * [.97, .92, .8][k]; g.drawImage(remolino(k), -m, -m, m * 2, m * 2); g.restore(); }
    g.globalAlpha = v; for (let i = 0; i < (few ? 2 : 5); i++) { const c = t * 2.2 + i * .37, u = c % 1, m = floor(c) + i * 11, a = T * sd(m), p = []; for (let j = 0; j <= 6; j++) { const e = r * (1.02 + .26 * sin(PI * j / 6) + .07 * (sd(m + j + floor(t * 16)) - .5)), b = a + j * .11; p.push(cos(b) * e, sin(b) * e); } if (u < .45) { trazo(p, 3.6, '#58b4ff', .6 * v); trazo(p, 1.3, '#ffffff', v); } }
    g.globalCompositeOperation = 'source-over'; g.restore();
  }
  // energía que llega de todo alrededor: estelas curvas hacia (0,0)
  function acude(x, y, r, t, al) {
    const g = ctx, n = pocos() ? 9 : 22; g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const c = t * (.55 + .25 * sd(i)) + sd(i * 3), u = c % 1, m = floor(c) * 3 + i, a = T * sd(m), D = 260 + 240 * sd(m * 5), p = []; for (let j = 0; j <= 6; j++) { const w = sat(u - j * .024), d = r + D * (1 - w) ** 1.7, b = a + .9 * w * w; p.push(cos(b) * d, sin(b) * d); } const o = al * min(1, u * 5) * (1 - sat((u - .9) / .1)); trazo(p, 5, '#3f9dff', o * .4); trazo(p, 1.8, '#dff6ff', o); luz(p[0], p[1], 13, '120,200,255', o); }
    g.restore();
  }

  // explosión enorme de energía: pared de luz que se abre; por dentro se vacía enseguida para que se vea a los mobs. C = colores de Pulido.ramp
  function cupula(R, C, S, u, f) {
    const g = ctx, few = pocos(), k = sal(f / .34) * 1.02, o = 1 - sat((f - .5) / .5) ** 1.6, r = R * k, dentro = 1 - sat((f - .1) / .32), q = g.globalAlpha; g.save(); g.lineCap = 'round';
    g.globalCompositeOperation = 'lighter'; Pulido.stamp('glow', C.mid, 0, 0, R * (1.5 + .4 * f), .8 * o); g.globalAlpha = 1;
    for (let i = 0; i < (few ? 2 : 3); i++) { g.save(); g.rotate((i % 2 ? -1 : 1) * (S + u * (1.6 + i))); g.globalAlpha = q * o * (.34 + .6 * dentro) * [1, .8, .7][i]; const m = r * [1, .9, .74][i]; g.drawImage(remolino(i, C.light, C.mid), -m, -m, m * 2, m * 2); g.restore(); }
    Pulido.stamp('glow', '#ffffff', 0, 0, r * (1.15 - .2 * f), .95 * dentro); Pulido.stamp('wave', C.light, 0, 0, r * 1.1, .95 * o);
    const N = few ? 26 : 48; for (const [c, w, e, d] of [[C.deep, 20, .55, 0], [C.mid, 13, .85, 1], ['#ffffff', 5, .95, 2]]) { g.globalAlpha = q * o * e; g.strokeStyle = c; g.lineWidth = w * (1 - .6 * f) * min(1.3, R / 230); borde(g, N, (i, a) => r * (.985 + .02 * sin(a * 9 + u * 21 + S) + .014 * sin(a * 17 - u * 33)) - d); g.stroke(); }
    for (let i = 0; i < (few ? 12 : 30); i++) { const s = sd(S + i * 3.1), a = T * (i + s) / 30 * (few ? 2.5 : 1), d = r * (.97 + .5 * sat(f * 1.6) * s), l = R * (.09 + .26 * s) * (1 - f), x = cos(a), y = sin(a); g.globalAlpha = q * o * .9; g.strokeStyle = i % 3 ? C.light : '#ffffff'; g.lineWidth = (2 + 4 * s) * (1 - f) + .5; g.beginPath(); g.moveTo(x * d, y * d); g.lineTo(x * (d + l), y * (d + l)); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; if (!few) for (let i = 0; i < 16; i++) { const s = sd(S + i * 9), a = T * i / 16 + s, d = r * (.5 + .6 * s), z = sin(PI * sat(f * 1.15)) * R * .34 * (.4 + s), w = 4 + 7 * s; sombra(cos(a) * d, sin(a) * d, w, w * .5, .35 * o); lugar(cos(a) * d, sin(a) * d - z, u * 6 * (s - .5) + i, 1, () => { for (const [c, m] of [['#14100f', w + 1.6], [i % 2 ? '#5b4c43' : '#766357', w]]) { g.globalAlpha = q * o; g.fillStyle = c; g.beginPath(); g.moveTo(-m, m * .5); g.lineTo(-m * .2, -m); g.lineTo(m, -m * .1); g.lineTo(m * .3, m); g.fill(); } }); }
    g.restore();
  }

  // ================================================================ tela de araña: se abre de golpe, cuelga y se pega
  const telas = new Map();
  function tela(s, R) {
    const k = s % 5 + '|' + R; let q = telas.get(k); if (q) return q; const n = 13, A = [], hilos = new Path2D(), vueltas = new Path2D(), nudos = [];
    for (let i = 0; i < n; i++) A.push([T * i / n + (sd(s + i) - .5) * .3, R * (.86 + .2 * sd(s + i * 3))]);
    for (const [a, d] of A) { hilos.moveTo(0, 0); hilos.lineTo(cos(a) * d, sin(a) * d); nudos.push([cos(a) * d, sin(a) * d, a]); }
    for (let v = 1; v <= 7; v++) for (let i = 0; i < n; i++) { const [a, d] = A[i], [b, e] = A[(i + 1) % n], f = v / 7.6 + (sd(s + v * 5 + i) - .5) * .03, x0 = cos(a) * d * f, y0 = sin(a) * d * f, x1 = cos(b) * e * f, y1 = sin(b) * e * f, w = .8; vueltas.moveTo(x0, y0); vueltas.quadraticCurveTo((x0 + x1) / 2 * w, (y0 + y1) / 2 * w, x1, y1); }
    q = { hilos, vueltas, nudos }; if (telas.size > 12) telas.clear(); telas.set(k, q); return q;
  }
  V.telarana = {
    s(z, t) {
      const g = ctx, R = z.r, q = fuera(t, z.life, .6), W = tela(z.seed, R), e = t < .1 ? .1 : t < .26 ? 1.1 * sal((t - .1) / .16) : 1 + .1 * Math.exp(-(t - .26) * 9) * cos((t - .26) * 34); if (t < .08) return;
      g.globalAlpha = q * .3; luz(0, 0, R * 1.1, '190,205,230', .16 * q); g.save(); g.scale(e, e); g.lineCap = 'round';
      g.save(); g.translate(2.5, 4); g.globalAlpha = q * .42; g.strokeStyle = '#05070c'; g.lineWidth = 3.4; g.stroke(W.hilos); g.lineWidth = 2; g.stroke(W.vueltas); g.restore();
      g.globalAlpha = q; g.strokeStyle = '#9fb0c8'; g.lineWidth = 3; g.stroke(W.hilos); g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.stroke(W.hilos); g.globalAlpha = q * .92; g.strokeStyle = '#dfe8f5'; g.lineWidth = 1.5; g.stroke(W.vueltas);
      g.fillStyle = '#ffffff'; for (const [x, y, a] of W.nudos) { g.globalAlpha = q; g.beginPath(); g.ellipse(x, y, 8, 4.6, a, 0, T); g.fill(); for (const s of [-.6, .6]) trazo([x, y, x + cos(a + s) * 13, y + sin(a + s) * 13], 2.2, '#ffffff', q * .9); }
      if (!pocos()) for (let i = 0; i < 16; i++) { const [x, y] = W.nudos[i % 13], f = .2 + .7 * sd(z.seed + i * 3); g.globalAlpha = q * (.5 + .5 * sin(t * 3 + i * 2)); g.beginPath(); g.arc(x * f, y * f, 1.9, 0, T); g.fill(); }
      g.restore();
    },
    a(z, t) {
      const g = ctx, q = fuera(t, z.life, .5); if (t < .2 && z.x0 !== undefined) { const f = sat(t / .1), x = z.x0 - z.x, y = z.y0 - z.y, o = 1 - sat((t - .1) / .1); trazo([x, y, x * (1 - f), y * (1 - f)], 4.4, '#93a4bd', o); trazo([x, y, x * (1 - f), y * (1 - f)], 2, '#ffffff', o); if (f < 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x * (1 - f), y * (1 - f), 7, 0, T); g.fill(); } }
      if (t < .22) return; let n = 0;
      for (const e of enemies) { if (e.dead || d2(e.x, e.y, z.x, z.y) > z.r * z.r || ++n > (pocos() ? 10 : 26)) continue; const x = e.x - z.x, y = e.y - z.y, r = e.r * 1.06, s = floor(e.r * 7) % 9; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = i * .83 + s, b = a + PI + (sd(i + s) - .5) * .9, k = .22 * sin(t * 13 + i) * r * .3; for (const [c, w] of [['#7f90aa', 3.2], ['#ffffff', 1.7]]) { g.globalAlpha = q; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x + cos(a) * r, y + sin(a) * r); g.quadraticCurveTo(x + k, y - r * .2 + k, x + cos(b) * r, y + sin(b) * r); g.stroke(); } } }
      g.globalAlpha = 1;
    },
  };

  return { sacudida, acido, esfera, cupula, acude, lengua, FUEGO, borde, hoja };
})();
