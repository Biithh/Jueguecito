'use strict';
// =============================================================== Minero (Steve, Minecraft): pico, bloques, arco y TNT
// Estética: todo son cubos y píxeles. Trozos cúbicos del material al romper, chispas de crítico (estrellitas grises),
// barrido blanco del pico, orbes de experiencia verde-amarillos que vuelan hacia él, grietas por fases en los bloques,
// TNT que parpadea en blanco y explosiones de humo cúbico. Solo visual (motor RFX y marcas KFX).

const MN_MAT = [['#8b5a2b', '#6b4423', '#4f9a2f'], ['#9ca3af', '#6b7280', '#d1d5db'], ['#e5e7eb', '#9ca3af', '#fff'], ['#1e1b4b', '#4c1d95', '#7c3aed'], ['#3f3f46', '#18181b', '#71717a']];   // igual que el dibujo de los bloques (13-mapas.js)
function mnCubes(x, y, n, cols, sp, a0, spread, big) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = a0 === undefined ? Math.random() * TAU : a0 + rand(-spread, spread), v = (sp || 160) * rand(0.4, 1.1); rfx({ k: 'mncube', x: x + rand(-6, 6), y: y + rand(-6, 6), z: rand(4, 14), vz: rand(90, 220), g: 800, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.35, life: rand(0.6, 1.1), s: (big ? rand(3, 5) : rand(2, 3.5)), col: cols[i % cols.length] }); } }
function mnCrit(x, y, n, a0) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = a0 + rand(-1.2, 1.2), v = rand(60, 180); rfx({ k: 'mncrit', x, y, z: rand(6, 18), vz: rand(40, 120), g: 260, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.2, life: rand(0.4, 0.7), dark: Math.random() < 0.4 }); } }

// ---------------------------------------------------------------- pico: barrido blanco, crítico y trozos del mob
function mnPico(g, x, y, largo, rot, tier, al) {   // el pico, hecho de cubos: mango de dos tonos y cabeza en media luna del material que tengas (x, y = la mano; largo = de la mano a la punta)
  const T = clamp(tier || 0, 0, 4), U = 14, C = efEstHoja('mnpico' + T, 280, (q, H) => {
    const base = ['#b7803f', '#a3adbb', '#eef2f7', '#4fe0e6', '#5c4f55'][T], luz = shade(base, 0.45), osc = shade(base, -0.34), P = [];
    for (let i = -9; i <= 5; i++) P.push([i, 0, i % 2 ? '#8a5a2c' : '#6e4420'], [i, 1, i % 2 ? '#5d3819' : '#4a2b12']);
    for (let k = -6; k <= 7; k++) { const j = k - 0.5, xo = Math.round(j * j * 0.13), t = Math.abs(j) > 5; P.push([7 - xo, k, t ? osc : luz], [6 - xo, k, base]); if (!t) P.push([5 - xo, k, osc]); }
    const pon = (d, h, f) => { for (const [i, k, c] of P) { q.fillStyle = f || c; q.fillRect(i * U + d - h, (k - 1) * U + d - h, U + h * 2, U + h * 2); } };
    q.translate(U, U * 0.5); pon(8, 4, '#15110f'); pon(0, 4, '#15110f'); pon(5, 0, 'rgba(20,14,12,.9)'); pon(0, 0);
    for (const [i, k] of P) { q.fillStyle = 'rgba(255,255,255,.26)'; q.fillRect(i * U, (k - 1) * U, U, 3); q.fillRect(i * U, (k - 1) * U, 3, U); q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(i * U, (k - 1) * U + U - 3, U, 3); q.fillRect(i * U + U - 3, (k - 1) * U, 3, U); }
  }), e = largo / 210; g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(rot); g.scale(e, e); g.drawImage(C, -140 + 98, -140); g.restore();   // la mano agarra el mango a un tercio
  if (T >= 3 && OPT.fx !== 'bajo') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.4 + 0.15 * Math.sin(game.t * 5); const s = largo * 0.5; g.drawImage(rkGlowSpr(T === 3 ? '90,225,240' : '170,90,240'), x + Math.cos(rot) * largo * 0.8 - s, y + Math.sin(rot) * largo * 0.8 - s, s * 2, s * 2); g.restore(); }
}
function mnGolpe(Q) { if (Q) for (const s of slashes) if (s.follow && s.o === Q && s.style === 'blade') return s; return null; }
function mnBrazos(g, r, o, hurt) {   // dos brazos de bloque; el derecho lleva el pico y barre con él (el origen es el centro del cuerpo, mirando a la derecha)
  const s = mnGolpe(o.pl), f = s ? s.t / s.life : 0, a = s ? swingCur(s) - s.ang : 0, d = s ? r * 1.15 + 9 * Math.sin(Math.min(1, 0.28 + f * 0.72) * Math.PI) : 0;
  const mx = s ? Math.cos(a) * d : r * 1.12, my = s ? Math.sin(a) * d : r * 0.86, brazo = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), w = r * 0.5; g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0)); hrect(-2, -w / 2, L + 4, w, hurt ? '#fca5a5' : '#c08457', '#3b2114', 1.6); hrect(-2, -w / 2, L * 0.45 + 2, w, hurt ? '#fca5a5' : '#0ea5b7', '#0b3f4b', 1.6); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-1, -w / 2 + 1, L + 2, w * 0.24); g.restore(); };
  brazo(0, -r * 0.8, s ? r * 0.72 : r * 0.82, -r * 0.8);
  mnPico(g, mx, my, s ? Math.max(40, Math.min(64, s.range * 0.6)) : 36, s ? a : -0.18, o.tier || 0, 1); brazo(0, r * 0.75, mx, my);
}
function mnBarre(g, s, x, y, f) {   // barrido del pico: cubos que nacen en la punta y se van quedando atrás, cada vez más pequeños
  const d = s.flip > 0 ? 1 : -1, cur = swingCur(s), hecho = Math.abs(cur - (s.ang - d * s.arc / 2)), al = Math.min(1, (1 - f) * 1.7), n = OPT.fx === 'bajo' ? 5 : 8; g.save();
  for (const [q, k] of [[0.9, 1], [0.7, 0.66]]) for (let i = n; i >= 0; i--) { const b = i * 0.2 + (k < 1 ? 0.1 : 0), u = 1 - i / (n + 1); if (b > hecho || u < f * 0.8) continue; const R = s.range * q * (1 - 0.05 * i / n), an = cur - d * b, z = (4 + 9 * u) * k, px = x + Math.cos(an) * R, py = y + Math.sin(an) * R; g.save(); g.translate(px, py); g.rotate(an + i * 0.35 + f * 2); g.globalAlpha = al * (0.35 + 0.65 * u); g.fillStyle = '#33414f'; g.fillRect(-z / 2 - 1.4, -z / 2 - 1.4, z + 4.6, z + 4.6); g.fillStyle = i % 2 ? '#ffffff' : '#dbe6ee'; g.fillRect(-z / 2, -z / 2, z, z); g.fillStyle = '#9fb2c0'; g.fillRect(-z / 2, z / 2 - z * 0.28, z, z * 0.28); g.restore(); }
  g.restore();
}
function mnSwingFx(s) {
  if (s._mn) return; s._mn = true; const own = s.o || P;
  for (const e of enemies) {
    if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (s.range + e.r) ** 2) continue; let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > s.arc / 2 + 0.2) continue;
    mnCrit(e.x, e.y - e.r * 0.3, 5, s.ang); mnCubes(e.x, e.y, 3, [e.color || '#ef4444', '#7f1d1d'], 140, s.ang, 0.9);
    const tr = MN_MAT[own && own.tier || 0] || MN_MAT[0]; rkSparks(e.x, e.y, 2, 200, '255,255,255', s.ang, 0.6);
    if ((own && own.tier || 0) >= 3) rkGlow(e.x, e.y, 30, 0.12, own.tier >= 4 ? '167,139,250' : '103,232,249');   // pico encantado: brillo morado / diamante
    void tr;
  }
}
// ---------------------------------------------------------------- bloques
function mnPlace(x, y, mat) { const c = MN_MAT[mat] || MN_MAT[1]; rfx({ k: 'mnpop', x, y, life: 0.25 }); mnCubes(x, y + 16, 4, c, 70, -Math.PI / 2, 1.4); kjDust(x, y + 14, 14, 0.4); }
function mnBlockBreak(z) { const c = MN_MAT[z.mat] || MN_MAT[1]; mnCubes(z.x, z.y, 14, c, 200, undefined, 0, true); kjDust(z.x, z.y, 20, 0.5); rkRing(z.x, z.y, 6, 34, 0.2, 3, '255,255,255', 0); }
function mnCracks(z) {   // grietas en 5 fases, hechas de píxeles negros como al picar un bloque
  const dmg = 1 - Math.max(0, z.hp) / z.maxHp; if (dmg < 0.08) return; const stage = Math.min(5, Math.ceil(dmg * 5)), g = ctx;
  let sd = Math.floor((z.seed || 1) * 977); const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
  // cada grieta nace en el centro y avanza a escalones de 3 px; por dentro, sombra; en el canto de abajo, un filo de luz
  const q = 3, C = []; for (let k = 0; k < stage + 2; k++) { let px = 0, py = 0; const an = (k + rnd() * 0.7) / (stage + 2) * TAU, L = 3 + stage * 1.4 + rnd() * 3; for (let j = 0; j < L; j++) { const d = an + (rnd() - 0.5) * 2.2; if (Math.abs(Math.cos(d)) > Math.abs(Math.sin(d))) px += Math.sign(Math.cos(d)); else py += Math.sign(Math.sin(d)); if (Math.abs(px) > 5 || Math.abs(py) > 5) break; C.push([px, py, j]); } }
  g.fillStyle = 'rgba(255,255,255,.28)'; for (const [a, b] of C) g.fillRect(a * q - q / 2 + 1, b * q - q / 2 + 1, q, q); g.fillStyle = '#17110b'; for (const [a, b] of C) g.fillRect(a * q - q / 2, b * q - q / 2, q, q);
}
// ---------------------------------------------------------------- experiencia y pico nuevo
function mnXp(e, Q) { const n = e.type === 'jefe' ? 12 : e.elite ? 5 : 2; for (let i = 0; i < n; i++) rfx({ k: 'mnxp', x: e.x + rand(-8, 8), y: e.y + rand(-8, 8), vx: rand(-120, 120), vy: rand(-120, 120), life: rand(0.9, 1.3), o: Q, s: rand(3, 5), ph: Math.random() * TAU }); }
function mnTierFx(Q, nt) { const tr = TIERS[nt] || TIERS[0], c = [tr.col, shade(tr.col, -0.35), shade(tr.col, 0.35)]; rkGlow(Q.x, Q.y, 140, 0.4, rkHex(tr.col)); rkRing(Q.x, Q.y, 10, 110, 0.5, 6, rkHex(tr.col), 0); mnCubes(Q.x, Q.y, 16, c, 220, undefined, 0, true); rfx({ k: 'mntoast', x: Q.x, y: Q.y, life: 2.2, n: tr.n, col: tr.col, o: Q }); game.shake = Math.max(game.shake, 4); }
// ---------------------------------------------------------------- TNT (ulti) y fortaleza
function drawMcTnt(z, x, y) {   // TNT encendida: salta al aparecer, parpadea en blanco cada vez más rápido
  const g = ctx, t = z.t, left = z.life - t, hop = t < 0.35 ? Math.sin(t / 0.35 * Math.PI) * 14 : 0, sw = left < 0.5 ? 1 + (0.5 - left) * 0.5 : 1, h = 16 * sw;
  g.globalAlpha = 0.35; g.fillStyle = '#000'; g.fillRect(x - h + 4, y - h + 6, h * 2, h * 2); g.globalAlpha = 1;
  const yy = y - hop;
  if (artGet('fx-enseres')) { efEnser(g, 'tnt', x, yy, 44 * sw, 0, 0); if (Math.sin(t * (left < 0.6 ? 40 : 14)) > 0.2) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85; g.drawImage(cdSoft('255,170,130'), x - 34, yy - 34, 68, 68); g.restore(); } if (Math.random() < 0.6) rfx({ k: 'mnsmoke', x: z.x + rand(-2, 2), y: z.y - hop - h * 0.65, z: 0, vz: 40, life: 0.5, s: rand(2, 4), light: true }); return; }
  g.fillStyle = '#b91c1c'; g.fillRect(x - h, yy - h, h * 2, h * 2);
  g.fillStyle = '#dc2626'; for (let i = 0; i < 4; i++) g.fillRect(x - h + i * h / 2, yy - h, h / 4, h * 2);   // rayas de la caja
  g.fillStyle = '#e5e7eb'; g.fillRect(x - h, yy - h * 0.3, h * 2, h * 0.6); g.fillStyle = '#111'; g.font = `900 ${Math.round(9 * sw)}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TNT', x, yy + 0.5); g.textBaseline = 'alphabetic';
  g.fillStyle = '#57534e'; g.fillRect(x - 3, yy - 3 - h * 0.65, 6, 6);   // mecha en la cara de arriba
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.strokeRect(x - h, yy - h, h * 2, h * 2);
  const fl = Math.sin(t * (left < 0.6 ? 40 : 14)) > 0.2; if (fl) { g.fillStyle = 'rgba(255,255,255,.65)'; g.fillRect(x - h, yy - h, h * 2, h * 2); }
  if (Math.random() < 0.6) rfx({ k: 'mnsmoke', x: x + (z.x - x) + rand(-2, 2), y: z.y - hop - h * 0.65, z: 0, vz: 40, life: 0.5, s: rand(2, 4), light: true });
}
function mnBoom(z) {   // explosión de Minecraft: bolas de humo cúbicas grises y blancas, destello y cráter de bloques
  const R = 120 * (0.7 + 0.3 * (z.pow || 1));
  rkGlow(z.x, z.y, R * 1.3, 0.25, '255,255,255'); rkGlow(z.x, z.y, R, 0.35, '251,146,60');
  for (let i = 0; i < (OPT.fx === 'bajo' ? 8 : 16); i++) { const a = Math.random() * TAU, d = rand(0, R * 0.8); rfx({ k: 'mnsmoke', x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d, z: 0, vz: rand(10, 40), life: rand(0.5, 0.9), s: rand(8, 16), vx: Math.cos(a) * 40, vy: Math.sin(a) * 40 }); }
  mnCubes(z.x, z.y, 14, ['#57534e', '#78716c', '#4f9a2f', '#6b4423'], 300, undefined, 0, true);
  kfx({ k: 'mncrater', x: z.x, y: z.y, r: R * 0.55, life: 4, seed: Math.random() * 50 });
}
function mnFortFx(Q) {   // la fortaleza se levanta: anillo de polvo y cubos en el borde del cuadrado
  const gx = Math.floor(Q.x / 40) * 40 + 20, gy = Math.floor(Q.y / 40) * 40 + 20;
  for (let i = -4; i <= 4; i++) for (const [px, py] of [[i, -4], [i, 4], [-4, i], [4, i]]) { const o = rfx({ k: 'mnpop', x: gx + px * 40, y: gy + py * 40, life: 0.3 }); o.t = -Math.hypot(px, py) * 0.025; }
  kjDust(Q.x, Q.y, 60, 0.6); rkRing(Q.x, Q.y, 20, 230, 0.5, 6, '255,255,255', 0); game.shake = Math.max(game.shake, 6);
}

// ---------------------------------------------------------------- capas
function drawMineroGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) if (o.k === 'mncrater') {   // cráter de bloques arrancados
    const f = o.t / o.life, k = 1 - f * f, x = o.x - cx, y = o.y - cy; let sd = Math.floor(o.seed * 1000); const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
    g.globalAlpha = 0.55 * k; for (let i = 0; i < 26; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * o.r; g.fillStyle = i % 3 ? '#1c1917' : '#44403c'; g.fillRect(Math.floor((x + Math.cos(a) * d) / 8) * 8 - 4, Math.floor((y + Math.sin(a) * d) / 8) * 8 - 4, 10, 10); }
  }
  g.globalAlpha = 1;
}
function drawMineroAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 109 || o.k.charCodeAt(1) !== 110) continue;   // solo las 'mn…'
    const f = o.t / o.life;
    if (o.k === 'mncube') { const x = o.x - cx, y = o.y - cy - o.z, s = o.s; g.globalAlpha = 0.3 * (1 - f); g.fillStyle = '#000'; g.fillRect(o.x - cx - s, o.y - cy - s * 0.4, s * 2, s * 0.8); g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = o.col; g.fillRect(Math.round(x - s), Math.round(y - s), s * 2, s * 2); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(Math.round(x - s), Math.round(y + s * 0.3), s * 2, s * 0.7); }
    else if (o.k === 'mncrit') { const x = o.x - cx, y = o.y - cy - o.z, s = 2.5 * (1 - f * 0.5); g.globalAlpha = 1 - f; g.fillStyle = o.dark ? '#57534e' : '#e7e5e4'; g.fillRect(x - s * 1.5, y - s * 0.5, s * 3, s); g.fillRect(x - s * 0.5, y - s * 1.5, s, s * 3); }
    else if (o.k === 'mnsweep') {   // barrido: media luna blanca hecha de bloques de píxeles
      const Q = o.o, x = (Q ? Q.x : o.x) - cx, y = (Q ? Q.y : o.y) - cy, p = rkOut(Math.min(1, f * 1.6)), al = 1 - f, n = 9;
      g.globalAlpha = 0.85 * al;
      for (let i = 0; i < n; i++) { const q = i / (n - 1); if (q > p) break; const a = o.a + (q - 0.5) * 1.6 * o.flip, r = o.R * (0.85 + 0.15 * Math.sin(q * Math.PI)), sz = 7 * Math.sin(q * Math.PI) + 3; g.fillStyle = i % 2 ? '#f5f5f4' : '#d6d3d1'; g.fillRect(Math.round(x + Math.cos(a) * r - sz / 2), Math.round(y + Math.sin(a) * r - sz / 2), sz, sz); g.fillStyle = 'rgba(120,113,108,.8)'; g.fillRect(Math.round(x + Math.cos(a) * (r - sz) - 2), Math.round(y + Math.sin(a) * (r - sz) - 2), 4, 4); }
    }
    else if (o.k === 'mnpop') { const x = o.x - cx, y = o.y - cy, s = 20 * (1 + f * 0.4); g.globalAlpha = 0.8 * (1 - f); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x - s, y - s, s * 2, s * 2); }
    else if (o.k === 'mnsmoke') { const x = o.x - cx, y = o.y - cy - o.z, s = o.s * (1 + f * 0.6); g.globalAlpha = (o.light ? 0.6 : 0.85) * (1 - f); g.fillStyle = f < 0.15 && !o.light ? '#fff' : (o.light ? '#a8a29e' : (f < 0.4 ? '#d6d3d1' : '#78716c')); g.fillRect(Math.round(x - s), Math.round(y - s), s * 2, s * 2); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(Math.round(x - s), Math.round(y + s * 0.4), s * 2, s * 0.6); }
    else if (o.k === 'mnxp') {   // orbe de experiencia: se esparce, flota y vuela hacia el minero
      const Q = o.o; if (Q && !Q.dead && o.t > 0.35) { const dx = Q.x - o.x, dy = Q.y - o.y, d = Math.hypot(dx, dy) || 1, sp = 300 + o.t * 500; o.vx = dx / d * sp; o.vy = dy / d * sp; if (d < 14) { o.t = o.life; rkGlow(Q.x, Q.y, 20, 0.12, '190,242,100'); continue; } }
      const x = o.x - cx, y = o.y - cy - Math.sin(o.t * 8 + o.ph) * 3, s = o.s * (0.9 + 0.2 * Math.sin(o.t * 20 + o.ph)), c = Math.sin(o.t * 10 + o.ph) > 0;
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7; g.drawImage(rkGlowSpr(c ? '190,242,100' : '250,204,21'), x - s * 3, y - s * 3, s * 6, s * 6); g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1; g.fillStyle = c ? '#a3e635' : '#facc15'; g.fillRect(Math.round(x - s), Math.round(y - s), s * 2, s * 2); g.fillStyle = '#fefce8'; g.fillRect(Math.round(x - s * 0.4), Math.round(y - s * 0.4), s * 0.8, s * 0.8);
    }
    else if (o.k === 'mntoast') {   // aviso de «¡Logro!» con el pico nuevo, sobre el minero
      const Q = o.o, x = (Q ? Q.x : o.x) - cx, y = (Q ? Q.y : o.y) - cy - 62, sc = f < 0.12 ? rkBack(f / 0.12) : 1, al = f > 0.8 ? 1 - (f - 0.8) / 0.2 : 1, w = 132, h = 30;
      g.save(); g.translate(x, y); g.scale(sc, sc); g.globalAlpha = al; g.fillStyle = '#1c1917'; g.fillRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4); g.fillStyle = '#44403c'; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = '#292524'; g.fillRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6);
      g.fillStyle = o.col; for (let i = 0; i < 5; i++) g.fillRect(-w / 2 + 8 + i * 3, -6 + Math.abs(i - 2) * 3 - 3, 3, 3); g.fillStyle = '#8b5a2b'; for (let i = 0; i < 4; i++) g.fillRect(-w / 2 + 14 + i * 2, -2 + i * 3, 3, 3);
      g.font = '700 9px monospace'; g.textAlign = 'left'; g.fillStyle = '#facc15'; g.fillText('¡Logro conseguido!', -w / 2 + 30, -3); g.fillStyle = '#fff'; g.fillText('Pico de ' + o.n, -w / 2 + 30, 9); g.restore();
    }
  }
  g.globalAlpha = 1;
}
// ---------------------------------------------------------------- arco y flecha de píxeles
const MN_FLECHA = ['cc.........g....', '.cc........hg...', '..cc.......hhg..', '..dmnmnmnmnhhhg.', '..bb.......hgg..', '.bb........gg...', 'bb.........g....'], MN_COL = { c: '#f4f4f4', b: '#c9c9c9', d: '#9a9a9a', m: '#8a5a2c', n: '#6d4420', h: '#eef2f6', g: '#aeb8c4' };
function mnFlecha(g, x, y, a, px, t) {   // flecha de bloques: sombra en el suelo, estela de cuadraditos y dibujo con contorno
  const sp = rkSpr('mnflecha', 72, (q, S) => { const u = 4, X = 4, Y = (S - 28) / 2; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) MN_FLECHA.forEach((f, j) => [...f].forEach((c, i) => { if (c !== '.') { q.fillStyle = '#1c120a'; q.fillRect(X + i * u + dx * 2, Y + j * u + dy * 2, u, u); } })); MN_FLECHA.forEach((f, j) => [...f].forEach((c, i) => { if (c !== '.') { q.fillStyle = MN_COL[c]; q.fillRect(X + i * u, Y + j * u, u, u); } })); }), L = 18 * px;
  g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = 0.28; g.translate(x + 5, y + 12); g.rotate(a); g.fillStyle = '#000'; g.fillRect(-L * 0.45, -3, L * 0.9, 6); g.restore();
  g.save(); g.translate(x, y); g.rotate(a); if (OPT.fx !== 'bajo') for (let i = 0; i < 9; i++) { const u = (t * 3 + i / 9) % 1, s = (1 - u) * 9 + 2, d = -L * 0.45 - u * 105; g.globalAlpha = 0.75 * (1 - u); g.fillStyle = ['#fff7cf', '#ffe07a', '#ffffff'][i % 3]; g.fillRect(d - s / 2, Math.round(Math.sin(i * 2.4) * 2) * 4 - s / 2, s, s); }
  g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(sp, -L / 2, -L / 2, L, L); g.restore();
}
function mnArco(g, x, y, px, T) {   // arco de bloques con la cuerda tensa (T = 1) o ya suelta y vibrando
  g.save(); g.translate(x, y); const N = 8, P2 = j => Math.round(Math.sqrt(1 - (j / (N + 1.4)) ** 2) * 5.4), tz = -Math.round(T * 5) + (T ? 0 : Math.round(Math.sin(game.t * 60)));
  const pinta = (off, f) => { for (let j = -N; j <= N; j++) { const q = P2(j); g.fillStyle = f || (Math.abs(j) < 2 ? '#4b3621' : j % 3 ? '#8a5a2c' : '#a8733c'); g.fillRect((q - 5) * px - off, j * px - off, px * (Math.abs(j) > 6 ? 1.6 : 2) + off * 2, px + off * 2); } };
  pinta(1.8, '#1c120a'); pinta(0); g.fillStyle = '#f2f2f2'; for (let j = -N; j <= N; j++) { const q = P2(N) - 5 + tz * (1 - Math.abs(j) / N); g.fillRect(Math.round(q) * px, j * px + px * 0.2, px * 0.6, px * 0.9); }
  g.restore();
}
