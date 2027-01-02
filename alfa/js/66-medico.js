'use strict';
// =============================================================== Médico (estilo TF2): pistola de curación, jeringas, sierra de huesos y Supercarga
// Rayo rojo de dos cintas en hélice con partículas que fluyen hacia el paciente; en la Supercarga, rayo dorado con
// chispazos y un brillo metálico que barre al médico y a su paciente. Jeringas de cristal que salpican, sierra con
// dientes y chispas, y la jeringa gorda de la C que estalla en líquido. Solo visual.

const MD_RED = '239,68,68', MD_GOLD = '253,230,138', MD_BLUE = '56,189,248';

// ---------------------------------------------------------------- rayo de la pistola de curación
function drawMdBeam(Q, T, sx, sy, tx, ty, A) {   // A = hacia dónde mira la boca de la pistola: el haz sale recto de ella y se curva hasta el paciente
  const g = ctx, ub = Q.uber > 0, rgb = ub ? MD_GOLD : MD_RED, t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  if (T === Q) { g.strokeStyle = `rgb(${rgb})`; g.globalAlpha = 0.6; g.lineWidth = 3; for (let i = 0; i < 2; i++) { efCurvo(g, tx, ty, Q.r + 9, t * 5 + i * Math.PI, t * 5 + i * Math.PI + 1.6); } g.globalAlpha = 0.3; g.drawImage(rkGlowSpr(rgb), tx - Q.r * 2, ty - Q.r * 2, Q.r * 4, Q.r * 4); g.restore(); return; }
  const dx = tx - sx, dy = ty - sy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, sag = Math.sin(t * 2.5) * Math.min(26, L * 0.08);
  const w = A === undefined ? 0 : Math.min(90, L * 0.55), ax = sx + (w ? Math.cos(A) * w : dx * 0.33), ay = sy + (w ? Math.sin(A) * w : dy * 0.33), bx = tx - dx * 0.25, by = ty - dy * 0.25;
  const at = (q, o) => { const p = 1 - q, a = p * p * p, b = 3 * p * p * q, c = 3 * p * q * q, d = q * q * q, ux = 3 * (p * p * (ax - sx) + 2 * p * q * (bx - ax) + q * q * (tx - bx)), uy = 3 * (p * p * (ay - sy) + 2 * p * q * (by - ay) + q * q * (ty - by)), l = Math.hypot(ux, uy) || 1, z = Math.sin(q * Math.PI) * sag + o; return [a * sx + b * ax + c * bx + d * tx - uy / l * z, a * sy + b * ay + c * by + d * ty + ux / l * z]; };
  if (OPT.fx !== 'bajo') {   // dos mangueras de luz trenzadas: la que pasa por detrás va más fina y oscura; por dentro viajan pulsos y cruces hacia el paciente
    const C = ub ? ['#6b3400', '#ffae1f', '#fff6c8', '#c46a08'] : ['#5a0616', '#ff3d55', '#ffe3e0', '#a8132e'], N = clamp(Math.round(L / 7), 16, 46), am = ub ? 12 : 9.5, w0 = ub ? 8 : 6.4; g.globalCompositeOperation = 'source-over'; g.lineJoin = 'round'; g.lineCap = 'butt';
    const B = []; for (const s of [0, Math.PI]) for (let i = 0; i < N; i++) { const q = i / N, r = (i + 1.25) / N, f = h => h * L * 0.042 - t * 11 + s, e = h => Math.min(1, h * 5, (1 - h) * 5 + 0.15), z = Math.cos(f(q + 0.5 / N)), pu = Math.max(0, Math.sin(q * L * 0.03 - t * 16)) ** 6; B.push([z, at(q, Math.sin(f(q)) * am * e(q)), at(Math.min(1, r), Math.sin(f(r)) * am * e(Math.min(1, r))), w0 * (0.72 + 0.34 * z + 0.5 * pu), pu]); }
    B.sort((u, v) => u[0] - v[0]); for (const k of [0, 1, 2]) for (const [z, p, q, w, pu] of B) { if (k === 2 && z < -0.2 && pu < 0.4) continue; g.globalAlpha = k === 2 ? 0.55 + 0.45 * Math.max(z, pu) : 1; g.strokeStyle = C[k === 1 && z < -0.25 ? 3 : k]; g.lineWidth = k === 0 ? w + 4 : k === 1 ? w : w * 0.34; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
    g.globalAlpha = 1; const nc = Math.max(2, Math.round(L / 70)); for (let k = 0; k < nc; k++) { const q = (t * 1.1 + k / nc) % 1, p = at(q, 0); mdCruz(g, p[0], p[1], 7.5 * Math.min(1, q * 6, (1 - q) * 6), 1, 0.2 * Math.sin(t * 5 + k), ub); }
    for (const [x, y, r] of [[sx, sy, 7], [tx, ty, 0]]) if (r) { g.fillStyle = C[1]; g.beginPath(); g.arc(x, y, r + Math.sin(t * 20), 0, TAU); g.fill(); g.fillStyle = C[2]; g.beginPath(); g.arc(x, y, r * 0.5, 0, TAU); g.fill(); } g.globalCompositeOperation = 'lighter';
  } else { g.strokeStyle = `rgb(${rgb})`; g.globalAlpha = 0.9; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 14; i++) { const p = at(i / 14, 0); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
  if (ub && Math.random() < 0.5) { const q = Math.random(), p = at(q, 0), p2 = at(Math.min(1, q + 0.08), rand(-14, 14)); g.globalAlpha = 0.9; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo((p[0] + p2[0]) / 2 + rand(-6, 6), (p[1] + p2[1]) / 2 + rand(-6, 6)); g.lineTo(p2[0], p2[1]); g.stroke(); }   // chispazos
  g.globalAlpha = 0.45; g.drawImage(rkGlowSpr(rgb), tx - T.r * 2.2, ty - T.r * 2.2, T.r * 4.4, T.r * 4.4);
  g.globalAlpha = 0.8; g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 2; g.beginPath(); g.arc(tx, ty, T.r + 5, -t * 3, -t * 3 + 4.2); g.stroke();   // contorno del paciente
  g.restore();
  if (Math.random() < 0.15) rfx({ k: 'mdcross', x: T.x + rand(-12, 12), y: T.y - 8, life: 0.7, gold: ub });
}

// ---------------------------------------------------------------- Supercarga: brillo metálico en el médico y su paciente
const mdProtege = Q => players.some(M => M.c.id === 'medico' && M.uber > 0 && !M.dead && (M === Q || M.beamIdx === Q.idx));   // la Supercarga lleva su propio dibujo: con el escudo azul encima no se veía a quién protegía
const MD_PULSO = [[0, 0], [0.3, 0], [0.36, 0.16], [0.42, 0], [0.47, -0.2], [0.53, 1], [0.59, -0.46], [0.64, 0], [0.74, 0.24], [0.84, 0], [1, 0]], mdPico = u => { u -= Math.floor(u); for (let i = 1; i < MD_PULSO.length; i++) if (u <= MD_PULSO[i][0]) { const [a, p] = MD_PULSO[i - 1], [b, q] = MD_PULSO[i]; return p + (q - p) * (u - a) / (b - a); } return 0; };   // un latido de electrocardiograma
function mdLatido(g, x, y, R, n, alto, w, al, giro, fin) {   // latido que da la vuelta alrededor de (x, y): n trazos de monitor, cada uno con la cabeza encendida y la cola que se apaga
  if (al <= 0.01 || R < 4) return; const N = Math.round(clamp(R * 1.5, 80, 260)), C = fin ? ['70,8,4', '255,74,40', '255,226,200'] : ['92,46,2', '255,186,38', '255,250,220']; g.save(); g.translate(x, y); g.rotate(giro); g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i <= N; i++) { const u = i / N, r = R + alto * mdPico(u * n), a = u * TAU; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(r, 0); } g.closePath();
  C.forEach((c, k) => { const q = g.createConicGradient(0, 0, 0); for (let i = 0; i < n; i++) { q.addColorStop(i / n, `rgba(${c},${k ? 0 : 0.05})`); q.addColorStop((i + 0.5) / n, `rgba(${c},${k === 2 ? 0.25 : 0.55})`); q.addColorStop((i + 0.93) / n, `rgba(${c},1)`); q.addColorStop(Math.min(1, (i + 0.999) / n), `rgba(${c},0)`); } g.strokeStyle = q; g.globalAlpha = al * [0.6, 1, 1][k]; g.lineWidth = w * [2.3, 1.25, 0.45][k]; g.stroke(); }); g.restore();
}
function mdOro(Q) {   // cuánto metal lleva encima quien está bajo la Supercarga (0-1): se baña de golpe y al final parpadea
  let ub = 0; for (const M of players) if (M.c.id === 'medico' && !M.c.skin && !M.dead && (M === Q || M.beamIdx === Q.idx)) ub = Math.max(ub, M.uber || 0); if (!ub) return 0; return Math.min(1, (8 - ub) / 0.16 + 0.25) * (ub < 2 ? (ub * (ub < 1 ? 4 : 2)) % 1 > 0.42 ? 1 : 0.2 : 1);
}
let mdMetCv = null; function mdMetal(im, k) {   // la figura ya esculpida, bañada en oro pulido: mismo volumen, reflejos que le recorren el cuerpo
  const n = im.width; if (!mdMetCv) { mdMetCv = document.createElement('canvas'); mdMetCv._g = mdMetCv.getContext('2d'); } if (mdMetCv.width !== n) mdMetCv.width = mdMetCv.height = n; const g = mdMetCv._g, t = game.t; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, n, n); g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'color'; g.globalAlpha = 0.94 * k; g.fillStyle = '#c9a04e'; g.fillRect(0, 0, n, n); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.62 * k; g.fillStyle = '#f0b440'; g.fillRect(0, 0, n, n); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.9 * k; { const G = g.createLinearGradient(0, n * 0.22, n * 0.5, n * 0.86); G.addColorStop(0, '#fff3b8'); G.addColorStop(0.4, '#ffb82a'); G.addColorStop(0.62, '#8a4a06'); G.addColorStop(0.8, '#ffd566'); G.addColorStop(1, '#5a2c04'); g.fillStyle = G; g.fillRect(0, 0, n, n); }
  g.globalCompositeOperation = 'lighter'; { const z = ((t * 0.9) % 1.5) - 0.25, G = g.createLinearGradient(n * (z - 0.09), 0, n * (z + 0.13), n * 0.16); G.addColorStop(0, 'rgba(255,240,190,0)'); G.addColorStop(0.5, 'rgba(255,240,190,.6)'); G.addColorStop(1, 'rgba(255,240,190,0)'); g.globalAlpha = k; g.fillStyle = G; g.fillRect(0, 0, n, n); }
  g.globalCompositeOperation = 'destination-in'; g.globalAlpha = 1; g.drawImage(im, 0, 0); return mdMetCv;
}
let mdBaCv = null; function mdBano(Q, x, y, pinta) {   // dibuja al protegido en un lienzo aparte y lo devuelve bañado en oro; false si no toca (y entonces no ha dibujado nada)
  const k = OPT.fx === 'bajo' || (!Q.c.skin && t3HeOk(Q.c) && t3HeDe(Q)) ? 0 : mdOro(Q); if (k <= 0) return false; const O = ctx, T = O.getTransform(), h = Q.r * 5.4, n = clamp(Math.ceil(Math.hypot(T.a, T.b) * h * 2 / 64) * 64, 128, 448), z = n / (h * 2); if (!mdBaCv) { mdBaCv = document.createElement('canvas'); mdBaCv._g = mdBaCv.getContext('2d'); } if (mdBaCv.width !== n) mdBaCv.width = mdBaCv.height = n;
  const a = mdBaCv._g; a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, n, n); a.save(); a.setTransform(z, 0, 0, z, n / 2 - x * z, n / 2 - y * z); ctx = a; try { pinta(); } finally { ctx = O; a.restore(); } O.drawImage(mdMetal(mdBaCv, k), x - h, y - h, h * 2, h * 2); return true;
}
function mdUberShine(Q, cx, cy, ub = 0) {   // quién está protegido y cuánto le queda: una cruz por segundo a su alrededor (la que se gasta revienta) y un latido que le sale del cuerpo. Los dos últimos segundos, en rojo
  const g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t, low = OPT.fx === 'bajo', fin = ub < 2, W = Q.r + 25, v = (ub * (ub < 1 ? 4 : fin ? 2 : 1)) % 1, la = 1 - v, on = !fin || v > 0.42, nace = clamp((8 - ub) / 0.3, 0, 1), n = Math.ceil(ub - 1e-4);
  const en3 = t3Mio(players.find(q => q.c.id === 'medico' && q.uber > 0)); if (!en3) { g.save(); { const Z = W * (1.75 + 0.35 * v); g.beginPath(); g.arc(x, y, Z, 0, TAU); g.arc(x, y, W * 0.7, 0, TAU, true); g.clip(); g.globalAlpha = (0.42 + 0.36 * v * v) * nace; g.drawImage(cdSoft(fin ? '255,70,30' : '255,160,20'), x - Z, y - Z, Z * 2, Z * 2); } g.restore();
  if (low && VO.no !== undefined) { g.save(); g.globalAlpha = 0.34 * (on ? 1 : 0.3); g.globalCompositeOperation = 'lighter'; const R = Q.r + 7; g.drawImage(rkGlowBig(fin ? MD_RED : '255,190,60'), x - R, y - R, R * 2, R * 2); g.restore(); }
  mdLatido(g, x, y, W - 7 + 24 * la * la, 3, 7 + 5 * v, 2.1, nace * Math.min(1, la * 6) * (1 - la) ** 0.8, t * 2.2, fin); }
  for (let i = 0; i < 8; i++) { const vivo = i < n, a = -Math.PI / 2 + i * TAU / 8 + t * 0.7, u = i === n - 1 ? v : 1, s = (fin ? 8.5 + (on ? 2.5 : 0) : 6.8 + (i === n - 1 ? 1.2 : 0.7 * v)) * rkBack(clamp((8 - ub) * 5 - i * 0.12, 0, 1)), X = x + Math.cos(a) * W, Y = y + Math.sin(a) * W * 0.96;
    if (vivo) { if (!low) { g.save(); g.globalAlpha = 0.5; const z = s * 2.1; g.drawImage(cdSoft(fin ? '255,70,40' : '255,196,70'), X - z, Y - z, z * 2, z * 2); g.restore(); } mdCruz(g, X, Y, s * (u < 0.15 ? 1 + (0.15 - u) * 3 : 1), fin && !on ? 0.45 : 1, 0, !fin); }
    else if (i === n && la < 0.4 && ub > 0) { const f = la / 0.4; mdCruz(g, X + Math.cos(a) * 16 * f, Y + Math.sin(a) * 16 * f, s * (1.1 + 0.5 * f), 1 - f, f * 1.5, !fin); } }   // la que se acaba de gastar sale despedida
  g.globalAlpha = 1;
}
function mdOlaUber(g, o, x, y) {   // la Supercarga al estallar: el latido sale del médico y llega justo hasta donde aturde, levantando el suelo y escupiendo cruces
  const low = OPT.fx === 'bajo', f = o.t / o.life, u = clamp(o.t / 0.34, 0, 1), e = 1 - (1 - u) ** 2.4, R = 16 + (o.r - 16) * e, fade = 1 - clamp((o.t - 0.26) / 0.34, 0, 1) ** 1.4;
  g.save(); if (f < 0.6) { const Z = R * 1.12; g.globalAlpha = 0.4 * fade; g.drawImage(cdSoft('255,168,30'), x - Z, y - Z, Z * 2, Z * 2); }
  if (!low) for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + srnd(i, 8821) * 0.4, w = clamp(o.t / 0.6 - 0.12, 0, 1), d = R * (0.86 + 0.12 * srnd(i, 8822)); efBocanada(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 20 + 26 * w, w, null, 0.55 * (1 - w) * Math.min(1, u * 4), i + 3); }
  mdLatido(g, x, y, R, 6, 36 * (1 - 0.4 * e), 6.6 - 2 * e, fade, o.a + e * 1.1, false); if (o.t > 0.06 && !low) mdLatido(g, x, y, R * 0.72, 6, 20 * (1 - 0.4 * e), 3, 0.65 * fade, o.a + 0.5 - e * 0.8, false);
  for (let i = 0; i < 12; i++) { const a = o.a + (i + 0.5 * srnd(i, 8823)) * TAU / 12, k = clamp(o.t / (0.42 + 0.14 * srnd(i, 8824)), 0, 1), d = 20 + (o.r - 30) * (0.55 + 0.45 * srnd(i, 8825)) * (1 - (1 - k) ** 2.6), h = Math.sin(Math.PI * k) * 22, al = Math.min(1, (o.life - o.t) * 4), s = 8 + 5 * srnd(i, 8826); if (low && i % 2) continue; const X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d - h; if (k < 0.9) { g.globalAlpha = 0.8 * (1 - k); g.strokeStyle = '#ffd45a'; g.lineWidth = 5; efPua(g, X - Math.cos(a) * 34 * (1 - k), Y - Math.sin(a) * 34 * (1 - k), X, Y); } mdCruz(g, X, Y, s * (0.6 + 0.4 * Math.min(1, k * 3)) * (1 - 0.35 * Math.max(0, k * 2 - 1)), al, (1 - k) * 5 * (i % 2 ? 1 : -1), true); }
  if (o.t < 0.12) { const k = 1 - o.t / 0.12, Z = 70 + 60 * (1 - k); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75 * k; g.drawImage(rkGlowBig('255,214,110'), x - Z, y - Z, Z * 2, Z * 2); } g.restore(); g.globalAlpha = 1;
}
function mdUberFin(Q) {   // se acaba: el baño de oro se rompe en láminas que saltan y ruedan
  const n = OPT.fx === 'bajo' ? 8 : 20; for (let i = 0; i < n; i++) { const a = (i + Math.random()) * TAU / n, v = rand(60, 170); rfx({ k: 'mdlamina', x: Q.x + Math.cos(a) * Q.r * 0.7, y: Q.y + Math.sin(a) * Q.r * 0.7, z: rand(4, 14), vz: rand(90, 210), g: 620, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.25, life: rand(0.6, 0.95), rot: Math.random() * TAU, vr: rand(-13, 13), s: rand(4, 8.5) }); }
}

// ---------------------------------------------------------------- jeringas, sierra y C
function mdSyrHit(b, e) {
  const big = b.r >= 8;
  if (!big) {   // se clava, se vacía dentro y salpica hacia fuera por donde ha entrado
    const A = Math.atan2(b.vy, b.vx), n = OPT.fx === 'bajo' ? 2 : 5; let q = 0; for (const o of RFX) if (o.k === 'mdclava' && o.e === e) q++;
    if (q >= 3) { const v = RFX.find(o => o.k === 'mdclava' && o.e === e); if (v) v.t = Math.max(v.t, v.life * 0.62); }   // como un acerico: cada una se clava en otro sitio y con otro ángulo; a la cuarta se cae la más vieja
    if (q < 5) { const L = [0.05, 0.8, -0.75][(e._mdN = ((e._mdN || 0) + 1) % 3)]; rfx({ k: 'mdclava', e, x: e.x, y: e.y, a: A - L * 0.75 + rand(-0.12, 0.12), d: e.r * rand(0.55, 0.8), l: L * e.r * 0.8, h: [16, 30, 4][e._mdN], life: 0.8 }); } rfx({ k: 'mdsalpica', x: b.x, y: b.y, a: A + Math.PI, life: 0.28, sd: Math.random() * 40 });
    for (let i = 0; i < n; i++) { const a = A + Math.PI + rand(-0.85, 0.85), v = rand(70, 190); rfx({ k: 'mddrop', x: b.x, y: b.y, z: 6, vz: rand(50, 150), g: 520, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.2, life: rand(0.3, 0.5), s: rand(1.6, 3) }); } return;
  }
  rkGlow(e.x, e.y, 90, 0.15, MD_BLUE);
  for (let i = 0; i < 14; i++) { const a = Math.random() * TAU, v = rand(60, 280); rfx({ k: 'mddrop', x: e.x, y: e.y, z: 6, vz: rand(40, 140), g: 500, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.2, life: rand(0.35, 0.6), s: rand(1.5, 4) }); }
  kfx({ k: 'mdsplat', x: e.x, y: e.y, r: 70, life: 2.5, seed: Math.random() * 40 }); rkRing(e.x, e.y, 10, 110, 0.4, 5, MD_BLUE, 0); for (let i = 0; i < 6; i++) rfx({ k: 'mdglass', x: e.x, y: e.y, vx: rand(-200, 200), vy: rand(-200, 200), drag: 0.1, life: 0.45, rot: Math.random() * TAU, vr: rand(-15, 15) }); game.shake = Math.max(game.shake, 5);
}
function drawMdBigSyringe(b, x, y, a) {   // jeringa gorda de la C
  const g = ctx; g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(MD_BLUE), -24, -14, 48, 28); g.restore();
  efJeringa(g, x, y, a, 66, b);
}
let mdCruzCv = {};
function mdCruz(g, x, y, s, al, rot, gold) {   // cruz de botiquín con canto, brillo y sombra: s es medio lado
  const K = gold ? 'o' : 'r'; let c = mdCruzCv[K];
  if (!c) { c = mdCruzCv[K] = document.createElement('canvas'); c.width = c.height = 96; const q = c.getContext('2d'), [a, b, d] = gold ? ['#fff3c4', '#f2b632', '#8a5a0c'] : ['#ff9a8f', '#e23b3b', '#7d1420'], F = (m, W, col) => { q.fillStyle = col; q.beginPath(); q.roundRect(48 - W, 48 - m, W * 2, m * 2, 6); q.roundRect(48 - m, 48 - W, m * 2, W * 2, 6); q.fill(); };
    F(41, 18, '#ffffff'); q.save(); q.translate(0, 2.5); F(35, 12, d); q.restore(); const G = q.createLinearGradient(20, 10, 70, 88); G.addColorStop(0, a); G.addColorStop(0.45, b); G.addColorStop(1, d); F(34, 11.5, G); q.globalAlpha = 0.6; q.fillStyle = '#fff'; q.beginPath(); q.roundRect(40, 17, 5, 22, 2.5); q.roundRect(17, 40, 20, 4.5, 2.2); q.fill(); }
  g.save(); g.globalAlpha = al * 0.4; g.drawImage(cdSoft('10,14,24'), x - s * 1.3 + 2, y - s * 1.2 + 5, s * 2.6, s * 2.6); g.globalAlpha = al; g.translate(x, y); g.rotate(rot); g.drawImage(c, -s, -s, s * 2, s * 2); g.restore();
}
function mdSaw(Q, hits) {
  for (let i = 0; i < hits.length && i < 6; i++) for (let k = 0; k < (OPT.fx === 'bajo' ? 2 : 5); k++) rfx({ k: 'mdvida', x: hits[i].x + rand(-9, 9), y: hits[i].y + rand(-9, 9), o: Q, life: rand(0.38, 0.62), h: rand(-46, 46), s: rand(3.2, 6) }).t = -k * 0.045;   // la vida robada vuela hasta el médico
  for (const e of hits) { rkSparks(e.x, e.y, 5, 260, '254,240,138', Math.atan2(e.y - Q.y, e.x - Q.x), 0.9); rkGlow(e.x, e.y, 26, 0.12, MD_RED); }
  if (hits.length) { game.shake = Math.max(game.shake, 3); for (let i = 0; i < hits.length && i < 4; i++) rfx({ k: 'mdcross', x: Q.x + (i - (Math.min(4, hits.length) - 1) / 2) * 24, y: Q.y - 14 - (i % 2) * 9, life: 1.05, s: 11 }).t = -0.22 - i * 0.07; }
}
function mdUberStart(Q, T) { rfx({ k: 'mdola', x: Q.x, y: Q.y, r: 220, a: Q.angle || 0, life: 1.05 }); if (T && T !== Q) rfx({ k: 'mdola', x: T.x, y: T.y, r: 74, a: 0, life: 1.05 }); }

// ---------------------------------------------------------------- capas
function mdCharco(g, o, x, y) {   // la medicina de la jeringa: charco translúcido con canto claro, espuma que burbujea y gotas sueltas; se encoge al secarse
  const f = o.t / o.life, n = Math.min(1, o.t / 0.16), r = o.r * (0.45 + 0.55 * rkBack(n)) * (1 - 0.22 * f * f), al = Math.min(1, o.t / 0.06) * (1 - f ** 3), k = Math.floor(Math.abs(o.seed) * 7), q = k % 4, W = (c, s, a, i = 0, gi = 0) => { const h = efHoja('fx-mancha', c, 384, 384), j = (q + i) % 4; if (!h) return; g.save(); g.rotate(o.seed * 3 + gi); g.globalAlpha = al * a; g.drawImage(h, (j % 2) * 192, (j >> 1) * 192, 192, 192, -r * s, -r * s, r * s * 2, r * s * 2); g.restore(); };
  g.save(); g.translate(x, y); g.save(); g.translate(3, 5); W('#0a2434', 1.3, 0.2); g.restore(); W('#e6faff', 1.3, 0.42); W('#5cc4ee', 1.22, 0.4); W('#9be6fd', 0.9, 0.26, 1, 1.9); W('#d8f6ff', 0.55, 0.3, 2, 0.8);
  for (let i = 0; i < (OPT.fx === 'bajo' ? 6 : 15); i++) { const u = (game.t * (0.55 + 0.5 * srnd(k + i, 811)) + srnd(k + i, 812)) % 1, a = srnd(k + i, 813) * TAU, d = r * 0.78 * Math.sqrt(srnd(k + i, 814)), s = (2.2 + 4.2 * srnd(k + i, 815)) * (0.35 + 0.65 * u), v = al * (u > 0.88 ? (1 - u) / 0.12 : 1), X = Math.cos(a) * d, Y = Math.sin(a) * d; g.globalAlpha = 0.32 * v; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X, Y, s, 0, TAU); g.fill(); g.globalAlpha = 0.9 * v; g.strokeStyle = '#eafaff'; g.lineWidth = 1; efCurvo(g, X, Y, s, 2.6, 5.4); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X - s * 0.35, Y - s * 0.4, s * 0.2, 0, TAU); g.fill(); }
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a = -2.5 + i * 0.6; g.save(); g.translate(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42); g.rotate(a + 1.57); g.globalAlpha = al * 0.7; g.drawImage(cdSoft('255,255,255'), -r * 0.17, -r * 0.045, r * 0.34, r * 0.09); g.restore(); } g.restore();
}
function mdUberSuelo(Q, cx, cy) {   // en 3D, el suelo de la Supercarga: cruz de oro y un aro que se vacía con los 8 s
  const g = ctx, q = clamp(Q.uber / 8, 0, 1), t = game.t, k = Math.min(1, Q.uber * 3) * Math.min(1, (8 - Q.uber) * 4), L = [Q], T = Q.beamIdx >= 0 && players.find(o => o.idx === Q.beamIdx); if (T && T !== Q && !T.dead) L.push(T);
  for (const o of L) { const R = o.r * 2.9; g.save(); g.translate(o.x - cx, o.y - cy + 4); g.scale(1, 0.78); g.globalAlpha = 0.5 * k; g.drawImage(cdSoft('255,190,50'), -R * 1.5, -R * 1.5, R * 3, R * 3); g.globalAlpha = 0.55 * k; g.strokeStyle = '#7a4a08'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.globalAlpha = k; g.strokeStyle = '#ffd24a'; g.lineWidth = 4.5; g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU * q); g.stroke(); mdCruz(g, 0, 0, R * (0.66 + 0.05 * Math.sin(t * 6.283)), 0.9 * k, t * 0.6, true); g.restore(); }
  g.globalAlpha = 1;
}
function drawMedicoGround(cx, cy) { for (const Q of players) if (Q.c.id === 'medico' && Q.uber > 0 && !Q.dead && t3Mio(Q)) mdUberSuelo(Q, cx, cy); for (const o of KFX) if (o.k === 'mdsplat' && !(o._f3 && o._f3 === T3.f)) mdCharco(ctx, o, o.x - cx, o.y - cy); }
function drawMedicoAir(cx, cy) {
  const g = ctx;
  for (const Q of players) if (Q.c.id === 'medico' && Q.uber > 0 && !Q.dead) { mdUberShine(Q, cx, cy, Q.uber); const T = Q.beamIdx >= 0 ? players.find(o => o.idx === Q.beamIdx) : null; if (T && !T.dead && T !== Q) mdUberShine(T, cx, cy, Q.uber); }
  for (const Q of players) { const k = !Q.dead && Q.c.id === 'medico' && Q.uber > 0 ? 1 : 0; if (Q._mdU && !k && !Q.dead && Q.c.id === 'medico') { mdUberFin(Q); const T = Q.beamIdx >= 0 && players.find(o => o.idx === Q.beamIdx); if (T && !T.dead && T !== Q) mdUberFin(T); } Q._mdU = k; }
  for (const o of RFX) { if (o._f3 && o._f3 === T3.f) continue;
    if (o.t < 0 || o.k.charCodeAt(0) !== 109 || o.k.charCodeAt(1) !== 100) continue;   // solo las 'md…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'mdcross') { const yy = y - f * 30; const s = (o.s || 8) * rkBack(Math.min(1, f * 5)); mdCruz(g, x + Math.sin(f * 7 + o.x) * 3, yy, s, Math.min(1, (1 - f) * 2.6), Math.sin(f * 6 + o.x) * 0.16, o.gold); g.globalAlpha = 1; }
    else if (o.k === 'mdvida') { const Q = o.o; if (!Q) continue; g.save(); g.globalCompositeOperation = 'lighter'; const X = Q.x - cx, Y = Q.y - cy, L = Math.hypot(X - x, Y - y) || 1, nx = -(Y - y) / L, ny = (X - x) / L, en = u => { const e = u * u * (3 - 2 * u), b = Math.sin(e * Math.PI) * o.h; return [x + (X - x) * e + nx * b, y + (Y - y) * e + ny * b]; }; for (let i = 6; i >= 0; i--) { const u = f - i * 0.05; if (u < 0) continue; const p = en(u), s = o.s * (1 - i * 0.12) * (i ? 1.5 : 2.4); g.globalAlpha = (i ? 0.5 * (1 - i / 7) : 1) * Math.min(1, (1 - f) * 5); g.drawImage(cdSoft(i ? '255,70,80' : '255,214,205'), p[0] - s, p[1] - s, s * 2, s * 2); } g.restore(); }
    else if (o.k === 'mddrop') { g.globalAlpha = Math.min(1, (1 - f) * 2.5); lgGota(g, x, y - o.z, o.s * 1.4, o.vx, (o.vy || 0) - (o.vz || 0), rgbHex(MD_BLUE), 1); }
    else if (o.k === 'mdola') mdOlaUber(g, o, x, y);
    else if (o.k === 'mdclava') { const e = o.e; if (!e || e.dead) continue; const c = Math.cos(o.a), s = Math.sin(o.a), w = clamp(o.t / 0.2, 0, 1), cae = clamp((f - 0.62) / 0.38, 0, 1), d = o.d + 7 + 11 * cae + 1.6 * Math.sin(o.t * 70) * (1 - w), X = e.x - cx - c * d - s * o.l, Y = e.y - cy - s * d + c * o.l + 9 * cae * cae; g.save(); g.globalAlpha = 1; if (cae) { const z = 1 - 0.55 * cae; g.translate(X, Y); g.scale(z, z); g.translate(-X, -Y); } const ga = o.a + 0.9 * cae * (o.l < 0 ? -1 : 1); if (!t3Cosa('jeringa', g, X, Y - (o.h === undefined ? 10 : o.h), ga, 18)) efJeringa(g, X, Y, ga, 30, { x: 0, vac: w }); g.restore(); }
    else if (o.k === 'mdsalpica') { const h = efHoja('fx-mancha', '#7fdcff', 384, 384), j = Math.floor(o.sd) % 4, z = 9 + 15 * rkOut(f); if (!h) continue; g.save(); g.translate(x + Math.cos(o.a) * 7 * f, y + Math.sin(o.a) * 7 * f); g.rotate(o.a); g.scale(1.25, 0.9); g.globalAlpha = 0.95 * (1 - f * f); g.drawImage(h, (j % 2) * 192, (j >> 1) * 192, 192, 192, -z, -z, z * 2, z * 2); g.restore(); }
    else if (o.k === 'mdlamina') { const c = Math.cos(o.rot * 1.7); g.save(); g.globalAlpha = 0.28 * (1 - f); g.fillStyle = '#1a0f02'; g.beginPath(); g.ellipse(x + 2, y + 4, o.s * 0.8, o.s * 0.4, 0, 0, TAU); g.fill(); g.globalAlpha = Math.min(1, (1 - f) * 3); g.translate(x, y - o.z); g.rotate(o.rot); g.scale(1, 0.35 + 0.65 * Math.abs(c)); g.beginPath(); g.moveTo(-o.s, -o.s * 0.5); g.lineTo(o.s * 0.3, -o.s * 0.85); g.lineTo(o.s, o.s * 0.15); g.lineTo(-o.s * 0.2, o.s * 0.8); g.closePath(); g.strokeStyle = '#5a3204'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = c > 0 ? '#ffe28a' : '#e8a01c'; g.fill(); g.restore(); }
    else if (o.k === 'mdglass') { g.save(); g.globalAlpha = 1 - f; g.translate(x, y); g.rotate(o.rot); g.fillStyle = 'rgba(226,232,240,.9)'; g.beginPath(); g.moveTo(-4, -2); g.lineTo(4, -1); g.lineTo(0, 3); g.closePath(); g.fill(); g.restore(); }
  }
  g.globalAlpha = 1;
}
