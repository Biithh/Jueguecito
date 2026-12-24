'use strict';
// =============================================================== Hatsune Miku: rayo musical, puerro giratorio, nota aguda y concierto holográfico
// Estética de Miku: turquesa (#2dd4bf / #39c5bb), rosa, holograma con líneas de escaneo, el puerro del meme y, en el
// concierto, un escenario de luces: suelo de LED que late con cada compás, focos que barren, el público con barras de
// luz verdes y rosas, y pantallas holográficas. Solo visual (motor RFX); el escenario se dibuja con el tiempo de la
// zona, así que el invitado del online lo ve igual.

const MU_T = '57,197,187', MU_P = '244,114,182', MU_W = '236,254,255';

// ---------------------------------------------------------------- puerro giratorio (habilidad)
function muLeek(g, len, w) {   // puerro visto desde arriba: tallo blanco y hojas verdes abiertas en la punta
  g.lineJoin = 'round'; g.strokeStyle = '#123f24'; g.lineWidth = 1.6;
  for (const [s2, L, c0, c1] of [[-1.25, 0.96, '#0f7a3a', '#0a5228'], [1.25, 0.98, '#0f7a3a', '#0a5228'], [-0.55, 1.04, '#22a94f', '#12763a'], [0.6, 1, '#22a94f', '#12763a'], [0.02, 1.06, '#4fd06e', '#1d9447']]) { const G = g.createLinearGradient(len * 0.5, 0, len, 0); G.addColorStop(0, '#c9f2c4'); G.addColorStop(0.3, c0); G.addColorStop(1, c1); g.fillStyle = G; g.beginPath(); g.moveTo(len * 0.5, -w * 0.34); g.bezierCurveTo(len * 0.66, s2 * w * 0.7 - w * 0.45, len * 0.85, s2 * w * 1.1 - w * 0.3, len * L, s2 * w * 1.35); g.bezierCurveTo(len * 0.85, s2 * w * 1.1 + w * 0.32, len * 0.66, s2 * w * 0.7 + w * 0.45, len * 0.5, w * 0.34); g.closePath(); g.fill(); g.stroke(); g.save(); g.strokeStyle = 'rgba(220,255,214,.55)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(len * 0.56, 0); g.quadraticCurveTo(len * 0.76, s2 * w * 0.85, len * (L - 0.04), s2 * w * 1.3); g.stroke(); g.restore(); }   // hojas en abanico con su nervio
  { const G = g.createLinearGradient(0, -w / 2, 0, w / 2); G.addColorStop(0, '#ffffff'); G.addColorStop(0.55, '#eef7e6'); G.addColorStop(1, '#a9c79a'); g.fillStyle = G; dyRR(g, 0, -w / 2, len * 0.6, w, w / 2); g.fill(); g.stroke(); const V = g.createLinearGradient(len * 0.3, 0, len * 0.6, 0); V.addColorStop(0, 'rgba(120,205,110,0)'); V.addColorStop(1, 'rgba(80,185,90,.85)'); g.fillStyle = V; g.fillRect(len * 0.3, -w / 2 + 1, len * 0.3 - 1, w - 2); g.strokeStyle = 'rgba(70,130,80,.45)'; g.lineWidth = 0.8; for (const q of [-0.2, 0.08, 0.3]) { g.beginPath(); g.moveTo(len * 0.05, q * w); g.lineTo(len * 0.58, q * w * 1.1); g.stroke(); } }
  g.strokeStyle = '#a3a3a3'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-2, -w * 0.3 + i * w * 0.2); g.lineTo(-6, -w * 0.4 + i * w * 0.25); g.stroke(); }   // raicitas
}
function drawLeekSpin(z, x, y) {
  const g = ctx, f = z.t / z.life, R = z.r, rot = f * TAU * 2.2 - Math.PI / 2, al = f > 0.75 ? 1 - (f - 0.75) / 0.25 : 1;
  if (!z._mu) { z._mu = 1; rkGlow(z.x, z.y, R, 0.3, MU_T); rkRing(z.x, z.y, 10, R, 0.4, 6, MU_T, 4); for (let i = 0; i < 8; i++) rfx({ k: 'muleaf', x: z.x, y: z.y, vx: Math.cos(i * 0.8) * rand(150, 300), vy: Math.sin(i * 0.8) * rand(150, 300), drag: 0.1, life: rand(0.6, 1), rot: Math.random() * TAU, vr: rand(-10, 10) }); for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < (R + e.r) ** 2) { rfx({ k: 'mustar', x: e.x, y: e.y, life: 0.6 }); rkSparks(e.x, e.y, 4, 220, '74,222,128'); } game.shake = Math.max(game.shake, 4); }
  // estela del giro: abanico verde que sigue al puerro
  g.globalCompositeOperation = 'lighter'; efTajo(g, x, y, R * 1.02, rot, 1.9, 1, 0.1, '#4ade80', al * 0.9); efTajo(g, x, y, R * 0.72, rot - 0.12, 1.5, 1, 0.2, '#5ff2e0', al * 0.55);   // aire cortado por el puerro
  g.globalCompositeOperation = 'source-over';
  for (let c = 3; c >= 1; c--) { g.save(); g.translate(x, y); g.rotate(rot - c * 0.22); g.globalAlpha = al * (0.42 - c * 0.11); muLeek(g, R * 0.95, 13); g.restore(); }   // copias del puerro que giran detrás
  g.globalCompositeOperation = 'source-over';
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = al; muLeek(g, R * 0.95, 13); g.restore(); g.globalAlpha = 1;
  if (Math.random() < 0.5) { const a = rot + rand(-0.3, 0); rfx({ k: 'munote', x: z.x + Math.cos(a) * R * 0.8, y: z.y + Math.sin(a) * R * 0.8, life: 0.7, s: Math.random() < 0.5 ? '♪' : '♫', pink: Math.random() < 0.5 }); }
}

// ---------------------------------------------------------------- nota aguda (C): clave de sol que se ilumina y onda aguda
function muHighFx(Q) { rfx({ k: 'muclef', x: Q.x, y: Q.y - 30, life: 0.8 }); rkRing(Q.x, Q.y, 6, 120, 0.3, 3, MU_W, 10); rkRing(Q.x, Q.y, 6, 80, 0.25, 2, MU_P, 14); rkGlow(Q.x, Q.y, 70, 0.2, MU_T); }

// ---------------------------------------------------------------- rayo: chispas de notas donde termina
function muBeamTip(Q, len) { if (Math.random() < 0.35) { const x = Q.x + Math.cos(Q.angle) * (16 + len), y = Q.y + Math.sin(Q.angle) * (16 + len); rfx({ k: 'munote', x: x + rand(-8, 8), y: y + rand(-8, 8), life: 0.6, s: Math.random() < 0.5 ? '♪' : '♫', pink: Math.random() < 0.5 }); rkSparks(x, y, 1, 140, MU_T); } }

// ---------------------------------------------------------------- concierto holográfico (ulti)
function drawMikuConcert(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, R = z.r, t = z.t, k = Math.min(1, t / 0.5) * Math.min(1, (z.life - t) / 0.5), beatP = (t % 0.5) / 0.5, beat = 1 - beatP;
  if (!z._mu) { z._mu = 1; rkGlow(z.x, z.y, 300, 0.5, MU_T); rkRing(z.x, z.y, 20, R, 0.7, 10, MU_T, 6); rkRing(z.x, z.y, 20, R * 0.7, 0.5, 5, MU_P, 0); game.shake = Math.max(game.shake, 6); }
  // suelo del escenario: tarima modelada (arte/enseres.py escenario) que se despliega y late; sin la hoja, rejilla de LED
  const tar = artGet('fx-escenario'); if (tar) { const q = R * 1.07 * (0.7 + 0.3 * rkOut(k)); g.globalAlpha = 0.5 * k; g.drawImage(cdSoft('0,0,0'), x - q * 1.12, y - q * 1.06, q * 2.28, q * 2.28); g.save(); g.translate(x, y); g.rotate((1 - rkOut(k)) * 0.8); g.globalAlpha = k; g.drawImage(tar, -q, -q, q * 2, q * 2);
    // ecualizador en corro: 36 columnas de siete baldosas que suben con cada compás y caen (la hoja «luz» es la misma tarima con todo encendido)
    const luz = artGet('fx-escenario-luz'); if (luz) { const n = Math.floor(t / 0.5), A = TAU / 36, u = q / 300; g.save(); g.beginPath(); for (let i = 0; i < 36; i++) { const m = i % 18 < 9 ? i % 18 : 17 - i % 18, h = 1.4 + 1.2 * Math.sin(t * 2.6 + m * 0.8) + 5.4 * srnd(m * 7 + n, 5701) * Math.pow(beat, 0.8), nb = Math.max(1, Math.min(7, Math.round(h))), r = (67 + nb * 26.6) * u; g.moveTo(0, 0); g.arc(0, 0, r, i * A, (i + 1) * A); g.closePath(); } g.clip(); g.drawImage(luz, -q, -q, q * 2, q * 2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * beat * beat * k; g.drawImage(luz, -q, -q, q * 2, q * 2); g.restore(); }
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.12 * beat * beat * k; g.drawImage(tar, -q, -q, q * 2, q * 2); if (OPT.fx !== 'bajo') { g.beginPath(); g.arc(0, 0, R * (0.12 + beatP * 0.9), 0, TAU); g.arc(0, 0, R * Math.max(0.01, beatP * 0.9 - 0.12), 0, TAU, true); g.clip(); g.globalAlpha = 0.35 * (1 - beatP) * k; g.drawImage(luz || tar, -q, -q, q * 2, q * 2); } g.restore(); }
  g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip();
  if (!tar) {
  g.globalAlpha = 0.45 * k; g.fillStyle = '#04141a'; efVelo(g, x, y, R);
  const S = 34, wave = beatP * R * 1.2;
  const base = new Path2D(), lits = [];   // las apagadas en un solo trazo; solo las de la onda, una a una
  for (let gx = -R; gx <= R; gx += S * 1.5) for (let gy = -R; gy <= R; gy += S * 0.866) {
    const ox = gx + ((Math.round(gy / (S * 0.866)) & 1) ? S * 0.75 : 0), d = Math.hypot(ox, gy); if (d > R) continue;
    const lit = Math.max(0, 1 - Math.abs(d - wave) / 50);
    if (lit > 0.05) lits.push([ox, gy, lit, (Math.floor(ox / S + gy / S + t * 2) & 3) === 0]);
    else { const hx = x + ox, hy = y + gy, hs = S * 0.42; base.moveTo(hx + hs, hy); for (let q = 1; q < 6; q++) base.lineTo(hx + Math.cos(q * Math.PI / 3) * hs, hy + Math.sin(q * Math.PI / 3) * hs); base.closePath(); }
  }
  g.globalAlpha = 0.10 * k; g.fillStyle = `rgb(${MU_T})`; g.fill(base); g.globalAlpha = 0.16 * k; g.strokeStyle = `rgb(${MU_W})`; g.lineWidth = 0.8; g.stroke(base);
  g.globalCompositeOperation = 'lighter';
  for (const [ox, gy, lit, pink] of lits) { const c = pink ? MU_P : MU_T, hs = S * (0.40 + 0.08 * lit), q = S * 1.1; g.globalAlpha = 0.5 * lit * k; g.drawImage(rkGlowSpr(c), x + ox - q, y + gy - q, q * 2, q * 2); g.globalAlpha = (0.05 + 0.42 * lit) * k; g.fillStyle = `rgb(${c})`; mkHexPath(g, x + ox, y + gy, hs); g.fill(); g.globalAlpha = 0.8 * lit * lit * k; g.strokeStyle = `rgb(${MU_W})`; g.lineWidth = 1.2; g.stroke(); }   // la baldosa que enciende el compás brilla y deja halo
  g.globalCompositeOperation = 'source-over';
  }
  // focos que barren (luz aditiva en abanico desde cuatro torres del borde)
  for (let i = 0; i < 4; i++) { const ba = i * Math.PI / 2 + Math.PI / 4, tx = x + Math.cos(ba) * R * 0.94, ty = y + Math.sin(ba) * R * 0.94, aim = ba + Math.PI + Math.sin(t * 1.3 + i * 1.7) * 0.6, L = R * (0.95 + 0.25 * Math.sin(t * 0.9 + i)); efFoco(g, tx, ty, tx + Math.cos(aim) * L, ty + Math.sin(aim) * L, 46, i % 2 ? MU_T : MU_P, (0.6 + 0.3 * beat) * k); }
  g.restore(); g.globalCompositeOperation = 'source-over';
  // borde de neón y onda del compás
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgb(${MU_T})`; g.beginPath(); g.arc(x, y, R, 0, TAU); for (const [w, q] of [[26, 0.10], [13, 0.2], [5, 0.75]]) { g.globalAlpha = q * k * (0.75 + 0.25 * beat); g.lineWidth = w; g.stroke(); } g.globalAlpha = 0.9 * k; g.strokeStyle = '#eafffb'; g.lineWidth = 1.6; g.stroke(); g.restore();
  g.globalAlpha = 0.5 * k; g.strokeStyle = `rgb(${MU_P})`; g.lineWidth = 2; efAlcance(g, x, y, R - 8);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * k * beat; efOnda(g, x, y, R * 1.04, beatP, '#7ff5e6', 0.8 * k * beat); g.globalCompositeOperation = 'source-over';
  // el público fuera del escenario: barras de luz que se mueven al ritmo (determinista por índice)
  const N = Math.min(72, Math.round(R / 5));
  for (let i = 0; i < N; i++) { const a = i / N * TAU, d = R + 16 + (i % 3) * 9, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, sw = Math.sin(t * 6 + i * 0.9) * 0.6 + (beat > 0.7 ? 0.3 : 0), col = i % 4 === 0 ? MU_P : i % 4 === 2 ? '163,230,53' : MU_T;
    g.globalAlpha = 0.9 * k; g.strokeStyle = `rgb(${col})`; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a + sw) * 9, py + Math.sin(a + sw) * 9); g.stroke(); }
  // pantallas holográficas a los lados con una silueta de coletas y líneas de escaneo
  efPantalla(g => { for (const s2 of [-1, 1]) {   // flotan por encima de los árboles: barras de sonido, nota y barrido
    const w = 84, h = 54, sx = clamp(x + s2 * R * 0.62, w, VW - w), sy = Math.max(h, y - R * 0.55) + Math.sin(t * 1.6 + s2) * 3; g.save(); g.translate(sx, sy); g.rotate(s2 * 0.06); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * k; g.drawImage(rkGlowSpr(MU_T), -w, -h * 1.3, w * 2, h * 2.6); g.globalCompositeOperation = 'source-over';
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 6); const G = g.createLinearGradient(0, -h / 2, 0, h / 2); G.addColorStop(0, 'rgba(6,40,48,.72)'); G.addColorStop(1, `rgba(${MU_T},.42)`); g.globalAlpha = 0.9 * k; g.fillStyle = G; g.fill(); g.save(); g.clip();
    for (let i = 0; i < 12; i++) { const v = (0.25 + 0.75 * Math.abs(Math.sin(t * (3 + srnd(i, 3071) * 3) + i))) * (0.45 + 0.55 * beat) * h * 0.72; g.globalAlpha = 0.85 * k; g.fillStyle = i % 4 === 1 ? `rgb(${MU_P})` : `rgb(${MU_W})`; g.fillRect(-w / 2 + 5 + i * 6.3, h / 2 - 4 - v, 4, v); }
    g.globalAlpha = 0.95 * k; efNota(g, 0, -h * 0.12, 17 + 3 * beat, '#eafffb', s2 >= 0, Math.sin(t * 3) * 0.12); g.globalAlpha = 0.22 * k; g.fillStyle = '#04141a'; for (let j = 0; j < h; j += 3) g.fillRect(-w / 2, -h / 2 + ((j + t * 30) % h), w, 1); g.restore();
    g.globalAlpha = 0.9 * k; g.strokeStyle = `rgb(${MU_W})`; g.lineWidth = 1.6; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 6); g.stroke(); g.restore(); } });
  // dos Mikus holográficas bailan en el escenario: copias de luz que giran, miran al centro y saltan con cada compás
  const own = z.o; if (own && own.c) for (let i = 0; i < 2; i++) {
    const a = t * 0.5 + i * Math.PI, hx = x + Math.cos(a) * R * 0.5, hy = y + Math.sin(a) * R * 0.5, face = Math.atan2(y - hy, x - hx) + Math.sin(t * 4 + i) * 0.6, hop = Math.abs(Math.sin(t * Math.PI * 2 + i)) * 5;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 * k; g.drawImage(rkGlowSpr(MU_T), hx - 44, hy - 44, 88, 88);
    g.save(); g.globalCompositeOperation = 'source-over'; g.translate(hx, hy - hop); g.scale(1.6, 1.6); g.globalAlpha = 0.6 * k; drawHero(own.c, 0, 0, face, { t: t * 1.3 + i, moving: true }); g.restore();
    g.globalAlpha = 0.3 * k; g.drawImage(rkGlowSpr(MU_T), hx - 30, hy - hop - 30, 60, 60);   // tinte de holograma
    g.globalAlpha = 0.35 * k; g.strokeStyle = `rgb(${MU_W})`; g.lineWidth = 1; for (let j = -34; j < 34; j += 4) { const yy = hy - hop + j + ((t * 24) % 4), w = Math.sqrt(Math.max(0, 34 * 34 - j * j)); g.beginPath(); g.moveTo(hx - w, yy); g.lineTo(hx + w, yy); g.stroke(); }   // líneas de escaneo
    g.globalAlpha = 0.5 * k; g.strokeStyle = `rgb(${MU_T})`; g.lineWidth = 2; g.beginPath(); g.ellipse(hx, hy + 4, 32, 13, 0, 0, TAU); g.stroke();   // aro del proyector en el suelo
    g.restore();
  }
  g.globalAlpha = 1;
  if (Math.random() < 0.5 * k) { const a = Math.random() * TAU, d = rand(30, R * 0.9); rfx({ k: 'munote', x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d, life: 1.1, s: Math.random() < 0.5 ? '♪' : '♫', pink: Math.random() < 0.4 }); }
}
function drawMikuHolo(Q, cx, cy) {   // holograma alrededor de Miku durante el concierto
  const z = zones.find(q => q.o === Q && q.type === 'concert'); if (!z) return; const g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t, R = Q.r + 14;
  // ella es la de verdad: nada de rayas ni transparencia, solo el foco blanco que la sigue y dos aros de luz que suben
  const b = 0.5 + 0.5 * Math.sin(t * Math.PI * 4); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.16 + 0.08 * b; g.drawImage(cdSoft('255,244,214'), x - R * 1.9, y - R * 1.9, R * 3.8, R * 3.8);
  for (let i = 0; i < 2; i++) { const f = (t * 0.7 + i / 2) % 1; g.globalAlpha = 0.8 * Math.sin(Math.PI * f); g.strokeStyle = `rgb(${i ? MU_P : MU_W})`; g.lineWidth = 2; efAlcance(g, x, y, R * (0.9 + 0.35 * f), 2 - i * 4); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

// ---------------------------------------------------------------- capas
function drawMikuGround(cx, cy) {
  for (const z of zones) { if (z.type === 'concert') drawMikuConcert(z, cx, cy); }
  for (const Q of players) if (!Q.dead && Q.c.id === 'miku' && Q.mbeamT > 0) muBeamTip(Q, withPlayer(Q, mikuLen));
}
function drawMikuAir(cx, cy) {
  const g = ctx;
  for (const z of zones) if (z.type === 'leekspin') drawLeekSpin(z, z.x - cx, z.y - cy);
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 109 || o.k.charCodeAt(1) !== 117) continue;   // solo las 'mu…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'munote') { g.globalAlpha = Math.min(1, f * 6, (1 - f) * 2.5); efNota(g, x + Math.sin(o.t * 6) * 4, y - f * 26 - 5, 9 * Math.min(1, f * 8), o.pink ? `rgb(${MU_P})` : `rgb(${MU_T})`, o.s === '♫', Math.sin(o.t * 5 + x * 0.1) * 0.3); }
    else if (o.k === 'muleaf') { g.save(); g.translate(x, y); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = '#22c55e'; g.beginPath(); g.ellipse(0, 0, 7, 2.5, 0, 0, TAU); g.fill(); g.restore(); }
    else if (o.k === 'mustar') { g.globalAlpha = 1 - f; for (let i = 0; i < 3; i++) { const a = o.t * 8 + i * TAU / 3; efNota(g, x + Math.cos(a) * 15, y - 14 + Math.sin(a) * 6, 6, i % 2 ? `rgb(${MU_P})` : `rgb(${MU_T})`, i % 2); } }
    else if (o.k === 'muclef') { const sc = rkBack(Math.min(1, f * 4)); g.save(); g.translate(x, y - f * 20); g.scale(sc, sc); g.globalAlpha = 1 - f * f; g.font = '900 30px Segoe UI Symbol, serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#042f2e'; g.strokeText('𝄞', 0, 0); g.fillStyle = `rgb(${MU_W})`; g.fillText('𝄞', 0, 0); g.restore(); }
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'miku') drawMikuHolo(Q, cx, cy);
}
