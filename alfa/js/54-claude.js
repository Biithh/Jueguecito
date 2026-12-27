'use strict';
// =============================================================== Claude: chispas de pensamiento, herramientas y «Pensamiento extendido»
// Estética de la marca: terracota (#d97757) y crema (#f5f0e8), el asterisco de rayos irregulares del logo y paneles
// de interfaz limpios y redondeados. Cada herramienta tiene su tarjeta y su efecto (búsqueda = radar, código =
// terminal y símbolos que vuelan, editar = diff rojo/verde, artefacto = ventana que se monta). La ulti pinta un
// mandala del asterisco en el suelo con pensamientos que suben. Solo visual (motor RFX).

const CL_O = '217,119,87', CL_C = '245,240,232', CL_D = '154,52,18';
const CL_RAYS = [1, 0.62, 0.86, 0.55, 0.95, 0.68, 0.8, 0.58, 1, 0.66, 0.9, 0.6];   // largos de los rayos del asterisco
function clStar(g, x, y, R, rot, col, w) {
  g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = w || Math.max(1.5, R * 0.2);
  g.beginPath(); for (let k = 0; k < 12; k++) { const a = k * TAU / 12, L = R * CL_RAYS[k]; g.moveTo(Math.cos(a) * R * 0.12, Math.sin(a) * R * 0.12); g.lineTo(Math.cos(a) * L, Math.sin(a) * L); } g.stroke(); g.restore();
}
function clCard(g, x, y, w, title, icon, al, sc) {   // tarjeta crema de la interfaz con icono terracota
  const h = 22; g.save(); g.translate(x, y); g.scale(sc, sc); g.globalAlpha = al * 0.35; g.fillStyle = '#000'; dyRR(g, -w / 2 + 2, -h / 2 + 3, w, h, 7); g.fill();
  g.globalAlpha = al; g.fillStyle = '#f5f0e8'; dyRR(g, -w / 2, -h / 2, w, h, 7); g.fill(); g.strokeStyle = 'rgba(154,52,18,.35)'; g.lineWidth = 1; g.stroke();
  g.fillStyle = '#d97757'; dyRR(g, -w / 2 + 4, -h / 2 + 4, 14, 14, 4); g.fill(); g.fillStyle = '#fff'; g.font = '800 9px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(icon, -w / 2 + 11, 0.5);
  g.fillStyle = '#3d2b1f'; g.font = '700 10px Segoe UI, sans-serif'; g.textAlign = 'left'; g.fillText(title, -w / 2 + 23, 0.5); g.textBaseline = 'alphabetic'; g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- chispas (básico)
function drawClSpark(b, x, y) {
  const g = ctx, r = b.r || 6, rot = game.t * 5 + (b._cl || (b._cl = Math.random() * 6)), sp = Math.hypot(b.vx || 0, b.vy || 0) || 1, ux = (b.vx || 0) / sp, uy = (b.vy || 0) / sp;
  g.globalCompositeOperation = 'lighter';
  for (let i = 1; i <= 4; i++) { const d = i * r * 1.6, s = r * (2.4 - i * 0.4); g.globalAlpha = 0.42 - i * 0.08; g.drawImage(rkGlowSpr(CL_O), x - ux * d - s, y - uy * d - s, s * 2, s * 2); }   // estela
  g.globalAlpha = 0.65; g.drawImage(rkGlowSpr(CL_O), x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  clStar(g, x, y, r * 1.8, rot, '#d97757', 2.6); clStar(g, x, y, r * 1.0, rot, '#fde7d8', 1.4); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * 0.38, 0, TAU); g.fill();
  if (Math.random() < 0.4) rfx({ k: 'cldot', x: b.x, y: b.y, life: 0.35, s: rand(1.2, 2.2) });
}
function clHit(b, e) {   // el asterisco florece sobre el mob y suelta chispitas
  const a = Math.atan2(b.vy, b.vx); rkGlow(e.x, e.y, 46, 0.16, CL_O); rkGlow(e.x, e.y, 18, 0.1, CL_C);
  rfx({ k: 'clbloom', x: e.x, y: e.y, life: 0.36, R: e.r + 18, rot: Math.random() * TAU }); rkRing(e.x, e.y, 4, e.r + 16, 0.22, 2.5, CL_C, 0);
  rkSparks(e.x, e.y, 5, 240, CL_O, a, 1.1); for (let i = 0; i < 3; i++) { const b2 = a + rand(-1, 1), v = rand(60, 140); rfx({ k: 'cldot', x: e.x, y: e.y, vx: Math.cos(b2) * v, vy: Math.sin(b2) * v, drag: 0.05, life: 0.5, s: rand(1.6, 2.6) }); }
}

// ---------------------------------------------------------------- herramientas (habilidad)
const CL_TOOLS = [['Búsqueda web', '⌕'], ['Ejecutar código', '>_'], ['Editar', '✎'], ['Crear artefacto', '◧']];
function clToolFx(Q, k) {
  rfx({ k: 'clcard', x: Q.x, y: Q.y, o: Q, life: 1.3, n: k });
  rkGlow(Q.x, Q.y, 80, 0.25, CL_O); rfx({ k: 'clbloom', x: Q.x, y: Q.y, life: 0.45, R: 46, rot: 0 });
  if (k === 0) { const o = rfx({ k: 'clradar', x: Q.x, y: Q.y, life: 0.8, R: 360 }); void o; }
  else if (k === 1) {   // símbolos de código que vuelan a los 6 objetivos de los rayos
    const l = enemies.filter(e => !e.dead).sort((a, b) => d2(a.x, a.y, Q.x, Q.y) - d2(b.x, b.y, Q.x, Q.y)).slice(0, 6);
    l.forEach((e, i) => { const o = rfx({ k: 'clcode', x: Q.x, y: Q.y, tx: e.x, ty: e.y, life: 0.35, s: ['{ }', '</>', '( )', ';', '=>', '[ ]'][i] }); o.t = -i * 0.03; });
  }
  else if (k === 2) { rfx({ k: 'cldiff', x: Q.x, y: Q.y, o: Q, life: 1.2 }); rkRing(Q.x, Q.y, 10, 320, 0.6, 5, CL_O, 0); for (const P2 of players) if (!P2.dead && d2(P2.x, P2.y, Q.x, Q.y) < 320 * 320) rfx({ k: 'clplus', x: P2.x, y: P2.y, o: P2, life: 0.9 }); }
  else { const a = Q.angle || 0; rfx({ k: 'clwin', x: Q.x + Math.cos(a) * 60, y: Q.y + Math.sin(a) * 60, life: 0.7 }); }
}
function clPlanFx(Q) { rfx({ k: 'clplan', x: Q.x, y: Q.y, o: Q, life: 2.2 }); rkGlow(Q.x, Q.y, 70, 0.25, CL_O); }

// ---------------------------------------------------------------- Pensamiento extendido (ulti)
const CL_THOUGHTS = ['Hmm…', 'Pensando…', 'Paso 1', 'Considerando', 'Quizá…', 'Paso 2', 'Comprobando', '¡Ya está!'];
let clRamaS = null;
function clRamas() {   // el dibujo entero de las ramas (una sola vez) y dónde cae cada flor, en unidades del mundo
  if (clRamaS) return clRamaS; const S = 1100, u = S / 735, cv = document.createElement('canvas'), flor = [], L = []; cv.width = cv.height = S; const q = cv.getContext('2d'); q.translate(S / 2, S / 2); q.scale(u, u); q.lineCap = q.lineJoin = 'round'; let n = 0;
  const cerca = (x, y, R, pa) => { for (const P of L) if (P !== pa) for (const p of P) if (Math.abs(p[0] - x) < R && Math.hypot(p[0] - x, p[1] - y) < R) return true; return false; };
  const libre = (x, y, R) => !flor.some(f => Math.hypot(f[0] - x, f[1] - y) < R);
  const traza = (x0, y0, a, w, largo, id) => { let x = x0, y = y0; const P = [[x, y, w]], m = Math.max(4, Math.round(largo / 9)), c = (srnd(id, 7001) - 0.5) * 0.09; for (let i = 1; i <= m; i++) { a += c + (srnd(id * 31 + i, 7002) - 0.5) * 0.2; const h = Math.atan2(y, x); a += Math.atan2(Math.sin(h - a), Math.cos(h - a)) * 0.1; x += Math.cos(a) * largo / m; y += Math.sin(a) * largo / m; if (Math.hypot(x, y) > 318) break; P.push([x, y, w * (1 - 0.42 * i / m)]); } P.a = a; return P; };
  const rama = (x, y, a, w, largo, niv, pa) => {   // un tramo que serpentea, adelgaza y se parte en dos; si va a chocar con otro se abre hacia el hueco y, si no lo hay, no sale
    let P = null; const id0 = n; n += 9;
    for (let k = 0; k < 9 && !P; k++) { const T = traza(x, y, a + (k & 1 ? 1 : -1) * ((k + 1) >> 1) * 0.16, w, largo, id0 + k); if (T.length > 2 && !T.some((p, i) => i > T.length * 0.4 && cerca(p[0], p[1], 9 + 5 * i / T.length, pa))) P = T; }
    if (!P) return false; const id = id0; L.push(P); const e = P[P.length - 1], d = Math.hypot(e[0], e[1]), w1 = e[2]; let hijas = 0;
    if (niv > 1 && srnd(id, 7012) < 0.4 && libre(e[0], e[1], 34)) flor.push([e[0], e[1], d, 8 + 4 * srnd(id, 7013), srnd(id, 7014) * TAU]);
    if (niv < 4 && d < 292 && w1 > 0.8) { const s0 = 0.34 + 0.3 * srnd(id, 7003); hijas += rama(e[0], e[1], P.a + s0, w1 * 0.86, largo * (0.72 + 0.3 * srnd(id, 7004)), niv + 1, P) | 0; hijas += rama(e[0], e[1], P.a - s0 * (0.7 + 0.5 * srnd(id, 7005)), w1 * 0.8, largo * (0.72 + 0.3 * srnd(id, 7006)), niv + 1, P) | 0; }
    if (!hijas) { const m = P.length - 1; for (let i = 1; i <= m; i++) P[i][2] *= 1 - 0.75 * (i / m) ** 2; const r = libre(e[0], e[1], 30) ? 13 + 12 * srnd(id, 7008) ** 1.5 : libre(e[0], e[1], 17) ? 6.5 : 0; if (r) flor.push([e[0], e[1], d, r, srnd(id, 7009) * TAU]); }   // la que no sigue acaba en punta, con su flor o su capullo
    return true;
  };
  for (let i = 0; i < 12; i += 1) { const a = i * TAU / 12 + (srnd(i, 7011) - 0.5) * 0.12; rama(Math.cos(a) * 20, Math.sin(a) * 20, a, 7.4 * (0.62 + 0.38 * CL_RAYS[i]), 82 * (0.75 + 0.4 * CL_RAYS[i]), i % 2 ? 2 : 1); }
  const pasa = (dx, dy, mas, por, col, al) => { q.strokeStyle = col; q.globalAlpha = al; for (const P of L) for (let i = 1; i < P.length; i++) { q.lineWidth = Math.max(0.5, P[i][2] * por + mas); q.beginPath(); q.moveTo(P[i - 1][0] + dx, P[i - 1][1] + dy); q.lineTo(P[i][0] + dx, P[i][1] + dy); q.stroke(); } };
  q.globalAlpha = 1; const Z = document.createElement('canvas'); Z.width = Z.height = S; pasa(0, 0, 2.6, 1, '#6d2a12', 1); pasa(0, 0, 0, 1, '#d97757', 1); pasa(-0.4, -0.6, 0, 0.42, '#ffd9c2', 1);
  { const z = Z.getContext('2d'); z.globalAlpha = 0.34; z.filter = 'blur(3px)'; z.drawImage(cv, 5, 8); z.filter = 'none'; z.globalCompositeOperation = 'source-in'; z.globalAlpha = 1; z.fillStyle = '#1c0c06'; z.fillRect(0, 0, S, S); z.globalCompositeOperation = 'source-over'; z.drawImage(cv, 0, 0); }
  return (clRamaS = { cv: Z, flor });
}
const clFlor = () => rkSpr('clflor', 96, (q, S) => {   // el asterisco hecho flor: doce pétalos crema de largo desigual con el corazón terracota
  const H = S / 2; q.translate(H, H); for (const [mas, col] of [[3.4, '#6d2a12'], [0, '#fff3e6']]) { q.fillStyle = q.strokeStyle = col; q.lineWidth = mas; q.lineJoin = 'round'; for (let i = 0; i < 12; i++) { const L = (H - 5) * (0.72 + 0.28 * CL_RAYS[i]); q.save(); q.rotate(i * TAU / 12); q.beginPath(); q.moveTo(3, -2.4); q.quadraticCurveTo(L * 0.72, -5.2, L, 0); q.quadraticCurveTo(L * 0.72, 5.2, 3, 2.4); q.closePath(); q.fill(); if (mas) q.stroke(); q.restore(); } }
  const G = q.createRadialGradient(-2, -3, 0, 0, 0, 13); G.addColorStop(0, '#ffb794'); G.addColorStop(0.6, '#d97757'); G.addColorStop(1, '#a8492a'); q.fillStyle = G; q.beginPath(); q.arc(0, 0, 11, 0, TAU); q.fill();
});
function clThinkFx(Q, cx, cy) {
  const st = Q._cl || (Q._cl = {}), on = Q.think > 0, g = ctx, t = game.t;
  if (on && !st.on) { st.on = t; st.n = 0; rfx({ k: 'clbloom', x: Q.x, y: Q.y, life: 0.7, R: 330, rot: 0 }); rfx({ k: 'clbloom', x: Q.x, y: Q.y, life: 0.5, R: 160, rot: 0.26 }); rkGlow(Q.x, Q.y, 220, 0.5, CL_O); rkRing(Q.x, Q.y, 10, 340, 0.7, 10, CL_O, 6); rkRing(Q.x, Q.y, 10, 220, 0.5, 4, CL_C, 0); game.shake = Math.max(game.shake, 6); }
  if (!on) { if (st.on) { st.on = 0; rkGlow(Q.x, Q.y, 160, 0.35, CL_C); rfx({ k: 'clbloom', x: Q.x, y: Q.y, life: 0.6, R: 140, rot: 0 }); rkRing(Q.x, Q.y, 20, 350, 0.5, 5, CL_O, 0); rfx({ k: 'cldone', x: Q.x, y: Q.y, o: Q, life: 1.4 }); } return; }
  const k = Math.min(1, (t - st.on) / 0.5) * Math.min(1, Q.think / 0.6), x = Q.x - cx, y = Q.y - cy, R = 350;
  // el pensamiento crece: ramas que se bifurcan desde sus pies hasta el borde y florecen; el corte redondo que se abre las hace brotar
  const low = OPT.fx === 'bajo', B = clRamas(), v = R * 1.04 * (1 - (1 - Math.min(1, (t - st.on) / 1.9)) ** 2.2), lat = (t * 2) % 1;
  g.save(); g.translate(x, y); g.globalAlpha = 0.42 * k; g.drawImage(cdSoft('255,226,204'), -R * 1.1, -R * 1.1, R * 2.2, R * 2.2);
  g.save(); if (v < R) { g.beginPath(); g.arc(0, 0, v, 0, TAU); g.clip(); } g.globalAlpha = (0.72 + 0.24 * clamp(3.4 - (t - st.on), 0, 1)) * k; g.drawImage(B.cv, -R * 1.05, -R * 1.05, R * 2.1, R * 2.1); g.restore();
  for (const f of B.flor) {   // cada flor se abre cuando le llega la rama y late al paso de la cura
    const d = f[2], e = clamp((v - d) / 46, 0, 1); if (e <= 0) continue; const o = Math.max(0, 1 - Math.abs(d / R - lat) * 6), z = f[3] * rkBack(e) * k * (1 + 0.32 * o); if (o > 0.05 && !low) { g.globalAlpha = 0.7 * o * k; g.drawImage(cdSoft('255,214,180'), f[0] - z * 2, f[1] - z * 2, z * 4, z * 4); }
    g.save(); g.globalAlpha = k; g.translate(f[0], f[1]); g.rotate(f[4] + 0.12 * Math.sin(t * 1.4 + d)); g.drawImage(clFlor(), -z, -z, z * 2, z * 2); g.restore();
  }
  g.restore(); g.globalCompositeOperation = 'source-over'; g.strokeStyle = `rgb(${CL_O})`; g.lineWidth = 3; g.globalAlpha = 0.6 * k; efCirc(g, x, y, R); g.globalAlpha = 1;
  g.globalCompositeOperation = 'lighter';
  const pulse = (t * 2) % 1; g.globalAlpha = 0.45 * k * (1 - pulse); g.strokeStyle = `rgb(${CL_C})`; g.lineWidth = 3; efCirc(g, x, y, R * pulse);   // la cura de cada medio segundo
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (t - (st.last || 0) > 0.7) { st.last = t; const a = Math.random() * TAU, d = rand(60, R * 0.8); rfx({ k: 'clthought', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, life: 1.8, s: CL_THOUGHTS[st.n++ % CL_THOUGHTS.length] }); }
  if (Math.random() < 0.3) { const a = Math.random() * TAU, d = rand(30, R); rfx({ k: 'cldot', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, life: 0.8, s: rand(1.5, 2.5), up: true }); }
}
function clThinkAir(Q, cx, cy) {   // encabezado «Pensando» con puntos que se mueven, como en la app
  if (!(Q.think > 0)) return; const g = ctx, x = Q.x - cx, y = Q.y - cy - Q.r - 30, t = game.t, w = 92;
  clCard(g, x, y, w, 'Pensando' + '.'.repeat(1 + Math.floor(t * 3) % 3), '✳', 0.95, 1);
  clStar(g, x - w / 2 + 11, y, 5.5, t * 3, '#fff', 1.6);
  for (const P2 of players) if (!P2.dead && d2(P2.x, P2.y, Q.x, Q.y) < 350 * 350) clStar(g, P2.x - cx + P2.r * 0.9, P2.y - cy - P2.r * 0.9, 5, t * 2, `rgb(${CL_O})`, 2);   // aliados potenciados
}

// ---------------------------------------------------------------- capas
function drawClaudeGround(cx, cy) { for (const Q of players) if (!Q.dead && Q.c.id === 'claude') clThinkFx(Q, cx, cy); }
function drawClaudeAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 99 || o.k.charCodeAt(1) !== 108) continue;   // solo las 'cl…'
    const f = o.t / o.life;
    if (o.k === 'cldot') { const x = o.x - cx, y = o.y - cy - (o.up ? o.t * 30 : 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(CL_O), x - o.s * 3, y - o.s * 3, o.s * 6, o.s * 6); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'clbloom') { const R = o.R * rkOut(f); g.globalAlpha = 1 - f; clStar(g, o.x - cx, o.y - cy, R, o.rot + f * 0.6, `rgb(${CL_O})`, 3 * (1 - f) + 1); }
    else if (o.k === 'clcard') {   // tarjeta de la herramienta sobre Claude
      const Q = o.o, x = (Q ? Q.x : o.x) - cx, y = (Q ? Q.y : o.y) - cy - 62 - f * 8, sc = rkBack(Math.min(1, f * 6)), al = f > 0.75 ? 1 - (f - 0.75) / 0.25 : 1, tl = CL_TOOLS[o.n] || CL_TOOLS[0];
      g.font = '700 10px Segoe UI, sans-serif'; clCard(g, x, y, g.measureText(tl[0]).width + 34, tl[0], tl[1], al, sc);
    }
    else if (o.k === 'clradar') {   // búsqueda: barrido de radar y onda de búsqueda
      const x = o.x - cx, y = o.y - cy, R = o.R * rkOut(f), a = f * TAU * 1.2; g.globalAlpha = 0.5 * (1 - f); g.strokeStyle = `rgb(${CL_O})`; g.lineWidth = 3; efCirc(g, x, y, R);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 * (1 - f); g.fillStyle = `rgb(${CL_O})`; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R, a - 0.6, a); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over';
    }
    else if (o.k === 'clcode') {   // símbolo de código que vuela al objetivo y estalla
      const p = rkOut(f), x = o.x + (o.tx - o.x) * p - cx, y = o.y + (o.ty - o.y) * p - cy - Math.sin(p * Math.PI) * 30;
      g.globalAlpha = 1; g.font = '800 12px Consolas, monospace'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#1c1917'; g.strokeText(o.s, x, y); g.fillStyle = '#fdba74'; g.fillText(o.s, x, y);
      if (f > 0.92 && !o.done) { o.done = true; rfx({ k: 'clbloom', x: o.tx, y: o.ty, life: 0.3, R: 26, rot: 0 }); }
    }
    else if (o.k === 'cldiff') {   // editar: ventana de diff con una línea roja que se tacha y una verde que entra
      const Q = o.o, x = (Q ? Q.x : o.x) - cx + 56, y = (Q ? Q.y : o.y) - cy - 20, sc = rkBack(Math.min(1, f * 6)), al = f > 0.75 ? 1 - (f - 0.75) / 0.25 : 1;
      g.save(); g.translate(x, y); g.scale(sc, sc); g.globalAlpha = al; g.fillStyle = '#1c1917'; dyRR(g, -36, -18, 72, 36, 6); g.fill();
      g.fillStyle = 'rgba(239,68,68,.35)'; g.fillRect(-32, -12, 64, 10); g.fillStyle = 'rgba(34,197,94,.35)'; g.fillRect(-32, 2, 64 * Math.min(1, f * 3), 10);
      g.font = '700 8px Consolas, monospace'; g.textAlign = 'left'; g.fillStyle = '#fca5a5'; g.fillText('- daño', -30, -4); g.fillStyle = '#86efac'; if (f > 0.15) g.fillText('+ curado', -30, 10);
      if (f > 0.1) { g.strokeStyle = '#fca5a5'; g.lineWidth = 1; g.beginPath(); g.moveTo(-24, -7); g.lineTo(-24 + 30 * Math.min(1, (f - 0.1) * 6), -7); g.stroke(); } g.restore(); g.globalAlpha = 1;
    }
    else if (o.k === 'clplus') { const Q = o.o, x = (Q ? Q.x : o.x) - cx, y = (Q ? Q.y : o.y) - cy - 24 - f * 18; g.globalAlpha = 1 - f; g.font = '900 16px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#7c2d12'; g.strokeText('+', x, y); g.fillStyle = '#86efac'; g.fillText('+', x, y); }
    else if (o.k === 'clwin') {   // crear artefacto: una ventana que se monta pieza a pieza encima de la torreta
      const x = o.x - cx, y = o.y - cy, p = Math.min(1, f * 2.5), al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1, w = 50 * rkBack(p), h = 38 * rkBack(p);
      g.globalAlpha = al; g.fillStyle = 'rgba(245,240,232,.85)'; dyRR(g, x - w / 2, y - h / 2, w, h, 5); g.fill(); g.fillStyle = '#d97757'; g.fillRect(x - w / 2, y - h / 2, w, 6); g.strokeStyle = '#9a3412'; g.lineWidth = 1.5; dyRR(g, x - w / 2, y - h / 2, w, h, 5); g.stroke();
      g.globalAlpha = al * 0.8; g.fillStyle = '#d97757'; for (let i = 0; i < 3; i++) if (f > 0.15 + i * 0.1) g.fillRect(x - w / 2 + 5, y - h / 2 + 10 + i * 8, (w - 10) * (0.5 + 0.2 * i), 4);
    }
    else if (o.k === 'clplan') {   // modo plan: lista de tareas que se van marcando
      const Q = o.o, x = (Q ? Q.x : o.x) - cx, y = (Q ? Q.y : o.y) - cy - 106, sc = rkBack(Math.min(1, f * 6)), al = f > 0.8 ? 1 - (f - 0.8) / 0.2 : 1;
      g.save(); g.translate(x, y); g.scale(sc, sc); g.globalAlpha = al; g.fillStyle = '#f5f0e8'; dyRR(g, -46, -24, 92, 48, 7); g.fill(); g.strokeStyle = 'rgba(154,52,18,.4)'; g.lineWidth = 1; g.stroke();
      g.font = '800 9px Segoe UI, sans-serif'; g.textAlign = 'left'; g.fillStyle = '#9a3412'; g.fillText('Plan', -40, -12);
      const items = ['Analizar', 'Atacar', 'Ganar']; items.forEach((s, i) => { const yy = -1 + i * 10, done = f > 0.2 + i * 0.18; g.strokeStyle = '#9a3412'; g.strokeRect(-40, yy - 6, 7, 7); if (done) { g.strokeStyle = '#16a34a'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-39, yy - 3); g.lineTo(-37, yy); g.lineTo(-33, yy - 6); g.stroke(); g.lineWidth = 1; } g.fillStyle = done ? '#78716c' : '#3d2b1f'; g.font = '600 8px Segoe UI, sans-serif'; g.fillText(s, -29, yy); });
      g.restore(); g.globalAlpha = 1;
    }
    else if (o.k === 'cldone') {   // al acabar de pensar: tarjeta «¡Ya está!» con el visto
      const Q = o.o, x = (Q ? Q.x : o.x) - cx, y = (Q ? Q.y : o.y) - cy - 64 - f * 10, sc = rkBack(Math.min(1, f * 6)), al = f > 0.75 ? 1 - (f - 0.75) / 0.25 : 1;
      clCard(g, x, y, 82, '¡Ya está!', '✓', al, sc * 1.15);
    }
    else if (o.k === 'clthought') {   // pensamiento que sube y se desvanece
      const x = o.x - cx, y = o.y - cy - f * 30, al = Math.min(1, f * 5, (1 - f) * 2.5); g.globalAlpha = al * 0.9; g.font = 'italic 600 10px Segoe UI, sans-serif'; const w = g.measureText(o.s).width + 12;
      g.fillStyle = 'rgba(245,240,232,.85)'; dyRR(g, x - w / 2, y - 8, w, 16, 8); g.fill(); g.fillStyle = '#7c2d12'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.s, x, y + 0.5); g.textBaseline = 'alphabetic';
    }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  for (const Q of players) if (!Q.dead && Q.c.id === 'claude') clThinkAir(Q, cx, cy);
}
