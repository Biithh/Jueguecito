'use strict';
// =============================================================== Hatsune Miku: rayo musical, puerro giratorio, nota aguda y concierto holográfico
// Estética de Miku: turquesa (#2dd4bf / #39c5bb), rosa, holograma con líneas de escaneo, el puerro del meme y, en el
// concierto, un escenario de luces: suelo de LED que late con cada compás, focos que barren, el público con barras de
// luz verdes y rosas, y pantallas holográficas. Solo visual (motor RFX); el escenario se dibuja con el tiempo de la
// zona, así que el invitado del online lo ve igual.

const MU_T = '57,197,187', MU_P = '244,114,182', MU_W = '236,254,255';

// ---------------------------------------------------------------- puerro giratorio (habilidad)
function muLeek(g, len, w) {   // puerro visto desde arriba: tallo blanco y hojas verdes abiertas en la punta
  g.fillStyle = '#f0fdf4'; g.strokeStyle = '#14532d'; g.lineWidth = 1.5; dyRR(g, 0, -w / 2, len * 0.6, w, w / 2); g.fill(); g.stroke();
  g.fillStyle = '#bbf7d0'; g.fillRect(len * 0.45, -w / 2 + 1, len * 0.15, w - 2);
  for (const s2 of [-1, 0, 1]) { g.fillStyle = s2 ? '#22c55e' : '#16a34a'; g.beginPath(); g.moveTo(len * 0.55, -w * 0.3); g.quadraticCurveTo(len * 0.8, s2 * w * 0.9, len, s2 * w * 1.1); g.quadraticCurveTo(len * 0.8, s2 * w * 0.4 + w * 0.3, len * 0.55, w * 0.3); g.closePath(); g.fill(); g.stroke(); }
  g.strokeStyle = '#a3a3a3'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-2, -w * 0.3 + i * w * 0.2); g.lineTo(-6, -w * 0.4 + i * w * 0.25); g.stroke(); }   // raicitas
}
function drawLeekSpin(z, x, y) {
  const g = ctx, f = z.t / z.life, R = z.r, rot = f * TAU * 2.2 - Math.PI / 2, al = f > 0.75 ? 1 - (f - 0.75) / 0.25 : 1;
  if (!z._mu) { z._mu = 1; rkGlow(z.x, z.y, R, 0.3, MU_T); rkRing(z.x, z.y, 10, R, 0.4, 6, MU_T, 4); for (let i = 0; i < 8; i++) rfx({ k: 'muleaf', x: z.x, y: z.y, vx: Math.cos(i * 0.8) * rand(150, 300), vy: Math.sin(i * 0.8) * rand(150, 300), drag: 0.1, life: rand(0.6, 1), rot: Math.random() * TAU, vr: rand(-10, 10) }); for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < (R + e.r) ** 2) { rfx({ k: 'mustar', x: e.x, y: e.y, life: 0.6 }); rkSparks(e.x, e.y, 4, 220, '74,222,128'); } game.shake = Math.max(game.shake, 4); }
  // estela del giro: abanico verde que sigue al puerro
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.18 * al; g.fillStyle = 'rgb(74,222,128)'; g.beginPath(); g.arc(x, y, R, rot - 1.1, rot); g.arc(x, y, R * 0.55, rot, rot - 1.1, true); g.closePath(); g.fill();   // barrido verde solo en la punta
  g.globalCompositeOperation = 'source-over';
  for (let c = 3; c >= 1; c--) { g.save(); g.translate(x, y); g.rotate(rot - c * 0.22); g.globalAlpha = al * (0.42 - c * 0.11); muLeek(g, R * 0.95, 13); g.restore(); }   // copias del puerro que giran detrás
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.8 * al; g.strokeStyle = `rgb(${MU_W})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R * 0.97, rot - 1.2, rot); g.stroke(); g.globalCompositeOperation = 'source-over';
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = al; muLeek(g, R * 0.95, 13); g.restore(); g.globalAlpha = 1;
  if (Math.random() < 0.5) { const a = rot + rand(-0.3, 0); rfx({ k: 'munote', x: z.x + Math.cos(a) * R * 0.8, y: z.y + Math.sin(a) * R * 0.8, life: 0.7, s: Math.random() < 0.5 ? '♪' : '♫', pink: Math.random() < 0.5 }); }
}

// ---------------------------------------------------------------- nota aguda (C): clave de sol que se ilumina y onda aguda
function muHighFx(Q) { rfx({ k: 'muclef', x: Q.x, y: Q.y - 30, life: 0.8 }); rkRing(Q.x, Q.y, 6, 120, 0.3, 3, MU_W, 10); rkRing(Q.x, Q.y, 6, 80, 0.25, 2, MU_P, 14); rkGlow(Q.x, Q.y, 70, 0.2, MU_T); }

// ---------------------------------------------------------------- rayo: chispas de notas donde termina
function muBeamTip(Q, len) { if (Math.random() < 0.35) { const z=Bocas.ray(Q),x=z.x+Math.cos(z.a)*len,y=z.y+Math.sin(z.a)*len; rfx({ k: 'munote', x: x + rand(-8, 8), y: y + rand(-8, 8), life: 0.6, s: Math.random() < 0.5 ? '♪' : '♫', pink: Math.random() < 0.5 }); rkSparks(x, y, 1, 140, MU_T); } }

// ---------------------------------------------------------------- concierto holográfico (ulti)
function drawMikuConcert(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, R = z.r, t = z.t, k = Math.min(1, t / 0.5) * Math.min(1, (z.life - t) / 0.5), beatP = (t % 0.5) / 0.5, beat = 1 - beatP;
  if (!z._mu) { z._mu = 1; rkGlow(z.x, z.y, 300, 0.5, MU_T); rkRing(z.x, z.y, 20, R, 0.7, 10, MU_T, 6); rkRing(z.x, z.y, 20, R * 0.7, 0.5, 5, MU_P, 0); game.shake = Math.max(game.shake, 6); }
  // suelo del escenario: oscuro con rejilla de LED hexagonal que late desde el centro con cada compás
  g.globalAlpha = 0.45 * k; g.fillStyle = '#04141a'; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip();
  const S = 34, wave = beatP * R * 1.2;
  const base = new Path2D(), lits = [];   // las apagadas en un solo trazo; solo las de la onda, una a una
  for (let gx = -R; gx <= R; gx += S * 1.5) for (let gy = -R; gy <= R; gy += S * 0.866) {
    const ox = gx + ((Math.round(gy / (S * 0.866)) & 1) ? S * 0.75 : 0), d = Math.hypot(ox, gy); if (d > R) continue;
    const lit = Math.max(0, 1 - Math.abs(d - wave) / 50);
    if (lit > 0.05) lits.push([ox, gy, lit, (Math.floor(ox / S + gy / S + t * 2) & 3) === 0]);
    else { const hx = x + ox, hy = y + gy, hs = S * 0.42; base.moveTo(hx + hs, hy); for (let q = 1; q < 6; q++) base.lineTo(hx + Math.cos(q * Math.PI / 3) * hs, hy + Math.sin(q * Math.PI / 3) * hs); base.closePath(); }
  }
  g.globalAlpha = 0.06 * k; g.fillStyle = `rgb(${MU_T})`; g.fill(base);
  for (const [ox, gy, lit, pink] of lits) { g.globalAlpha = (0.05 + 0.4 * lit) * k; g.fillStyle = pink ? `rgb(${MU_P})` : `rgb(${MU_T})`; mkHexPath(g, x + ox, y + gy, S * 0.42); g.fill(); }
  // focos que barren (luz aditiva en abanico desde cuatro torres del borde)
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const ba = i * Math.PI / 2 + Math.PI / 4, tx = x + Math.cos(ba) * R, ty = y + Math.sin(ba) * R, aim = ba + Math.PI + Math.sin(t * 1.3 + i * 1.7) * 0.6, L = R * 1.3; if (Trazos.cono(tx, ty, aim, 0.17, L, (i % 2 ? MU_T : MU_P).split(',').map(Number), 0.24 * k, g)) continue; g.globalAlpha = 0.16 * k; g.fillStyle = i % 2 ? `rgb(${MU_T})` : `rgb(${MU_P})`; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + Math.cos(aim - 0.16) * L, ty + Math.sin(aim - 0.16) * L); g.lineTo(tx + Math.cos(aim + 0.16) * L, ty + Math.sin(aim + 0.16) * L); g.closePath(); g.fill(); }
  g.restore(); g.globalCompositeOperation = 'source-over';
  // borde de neón y onda del compás
  g.globalAlpha = 0.9 * k; g.strokeStyle = `rgb(${MU_T})`; g.lineWidth = 4; aro(g, x, y, R);
  g.globalAlpha = 0.5 * k; g.strokeStyle = `rgb(${MU_P})`; g.lineWidth = 2; g.setLineDash([10, 8]); g.lineDashOffset = -t * 50; aro(g, x, y, R - 8); g.setLineDash([]);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * k * beat; g.strokeStyle = `rgb(${MU_W})`; g.lineWidth = 6 * beat + 1; aro(g, x, y, R * beatP); g.globalCompositeOperation = 'source-over';
  // el público fuera del escenario: barras de luz que se mueven al ritmo (determinista por índice)
  const N = Math.min(72, Math.round(R / 5));
  for (let i = 0; i < N; i++) { const a = i / N * TAU, d = R + 16 + (i % 3) * 9, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, sw = Math.sin(t * 6 + i * 0.9) * 0.6 + (beat > 0.7 ? 0.3 : 0), col = i % 4 === 0 ? MU_P : i % 4 === 2 ? '163,230,53' : MU_T;
    g.globalAlpha = 0.9 * k; g.strokeStyle = `rgb(${col})`; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a + sw) * 9, py + Math.sin(a + sw) * 9); g.stroke(); }
  // pantallas holográficas a los lados con una silueta de coletas y líneas de escaneo
  for (const s2 of [-1, 1]) { const sx = x + s2 * R * 0.62, sy = y - R * 0.55, w = 56, h = 38; g.globalAlpha = 0.3 * k; g.fillStyle = `rgb(${MU_T})`; g.fillRect(sx - w / 2, sy - h / 2, w, h); g.globalAlpha = 0.8 * k; g.strokeStyle = `rgb(${MU_W})`; g.lineWidth = 1.5; g.strokeRect(sx - w / 2, sy - h / 2, w, h);
    g.fillStyle = `rgba(${MU_W},.85)`; g.beginPath(); g.arc(sx, sy - 2, 7, 0, TAU); g.fill(); g.fillStyle = `rgba(${MU_T},.95)`; g.beginPath(); g.ellipse(sx - 12, sy + 4 + Math.sin(t * 6) * 2, 4, 11, 0.3, 0, TAU); g.ellipse(sx + 12, sy + 4 - Math.sin(t * 6) * 2, 4, 11, -0.3, 0, TAU); g.fill();
    g.globalAlpha = 0.35 * k; g.fillStyle = '#04141a'; for (let j = 0; j < h; j += 3) g.fillRect(sx - w / 2, sy - h / 2 + ((j + t * 30) % h), w, 1); }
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
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45; g.drawImage(rkGlowSpr(MU_T), x - R * 2, y - R * 2, R * 4, R * 4);
  g.globalAlpha = 0.6; g.strokeStyle = `rgb(${MU_W})`; g.lineWidth = 1; for (let j = -R; j < R; j += 4) { const yy = y + ((j + t * 40) % (R * 2)) - R, w = Math.sqrt(Math.max(0, R * R - (yy - y) ** 2)); g.beginPath(); g.moveTo(x - w, yy); g.lineTo(x + w, yy); g.stroke(); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

// ---------------------------------------------------------------- capas
function drawMikuGround(cx, cy) {
  for (const z of zones) { if (z.type === 'concert' && !zones.some(q => q.k === 'durave' && q.t > .3 && q.t < q.life - .3)) drawMikuConcert(z, cx, cy); }
  for (const Q of players) if (!Q.dead && Q.c.id === 'miku' && Q.mbeamT > 0) muBeamTip(Q, withPlayer(Q, mikuLen));
}
function drawMikuAir(cx, cy) {
  const g = ctx;
  for (const z of zones) if (z.type === 'leekspin') drawLeekSpin(z, z.x - cx, z.y - cy);
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 109 || o.k.charCodeAt(1) !== 117) continue;   // solo las 'mu…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'munote') { g.globalAlpha = Math.min(1, f * 6, (1 - f) * 2.5); g.font = '900 15px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#042f2e'; const yy = y - f * 26; g.strokeText(o.s, x + Math.sin(o.t * 6) * 4, yy); g.fillStyle = o.pink ? `rgb(${MU_P})` : `rgb(${MU_T})`; g.fillText(o.s, x + Math.sin(o.t * 6) * 4, yy); }
    else if (o.k === 'muleaf') { g.save(); g.translate(x, y); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = '#22c55e'; g.beginPath(); g.ellipse(0, 0, 7, 2.5, 0, 0, TAU); g.fill(); g.restore(); }
    else if (o.k === 'mustar') { g.globalAlpha = 1 - f; for (let i = 0; i < 3; i++) { const a = o.t * 8 + i * TAU / 3; g.fillStyle = i % 2 ? `rgb(${MU_P})` : `rgb(${MU_T})`; g.font = '900 10px Segoe UI, sans-serif'; g.textAlign = 'center'; g.fillText('★', x + Math.cos(a) * 12, y - 14 + Math.sin(a) * 5); } }
    else if (o.k === 'muclef') { const sc = rkBack(Math.min(1, f * 4)); g.save(); g.translate(x, y - f * 20); g.scale(sc, sc); g.globalAlpha = 1 - f * f; g.font = '900 30px Segoe UI Symbol, serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#042f2e'; g.strokeText('𝄞', 0, 0); g.fillStyle = `rgb(${MU_W})`; g.fillText('𝄞', 0, 0); g.restore(); }
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'miku') drawMikuHolo(Q, cx, cy);
}
