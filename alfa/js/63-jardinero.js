'use strict';
// =============================================================== Jardinero (estilo Pikmin): brotes de 8 tipos, silbato, seta venenosa y nave cebolla
// Cada brote es un bichito de su tipo visto desde arriba (cabeza con ojos, tallo con hoja, capullo o flor) con un rasgo
// propio: nariz del de fuego, aletas del de agua, orejas del eléctrico, piedra, ojos rojos del venenoso, bigotes del
// fuerte, cristal del de hielo y alas del volador. Vuelan en arco con sombra, y al golpear sale el efecto de su tipo.
// Solo visual (motores RFX y KFX).

const JD_COL = { fuego: '#ef4444', agua: '#3b82f6', electrico: '#facc15', roca: '#78716c', veneno: '#f5f5f4', fuerte: '#a855f7', hielo: '#a5f3fc', volador: '#f9a8d4' };
const JD_RGB = { fuego: '249,115,22', agua: '96,165,250', electrico: '253,224,71', roca: '168,162,158', veneno: '192,132,252', fuerte: '216,180,254', hielo: '186,230,253', volador: '251,207,232' };
const JD_KINDS = Object.keys(JD_COL);

// ---------------------------------------------------------------- sprite de cada tipo (mira hacia +x)
function jdSpr(kind, bloom) {
  return rkSpr('jd' + kind + (bloom || 0), 48, (g, S) => {
    g.translate(S / 2, S / 2); const R = S * 0.17, col = JD_COL[kind], dark = 'rgba(0,0,0,.6)';
    const blob = (x, y, rx, ry, fill) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); const gr = g.createRadialGradient(x - rx * 0.35, y - ry * 0.4, 0.5, x, y, Math.max(rx, ry)); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(0.35, fill); gr.addColorStop(1, fill); g.fillStyle = gr; g.fill(); g.strokeStyle = dark; g.lineWidth = 1.3; g.stroke(); };
    if (kind === 'volador') { g.fillStyle = 'rgba(253,242,248,.85)'; g.strokeStyle = 'rgba(131,24,67,.6)'; g.lineWidth = 1; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(-R * 0.6, s * R * 1.25, R * 0.9, R * 0.45, s * 0.5, 0, TAU); g.fill(); g.stroke(); } }
    if (kind === 'agua') { g.fillStyle = '#1d4ed8'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(R * 0.1, s * R * 1.05, R * 0.5, R * 0.22, s * 0.6, 0, TAU); g.fill(); } }
    if (kind === 'electrico') { g.fillStyle = col; g.strokeStyle = dark; g.lineWidth = 1.2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(R * 0.2, s * R * 0.6); g.lineTo(-R * 0.3, s * R * 1.7); g.lineTo(-R * 0.4, s * R * 0.5); g.closePath(); g.fill(); g.stroke(); } }
    if (kind === 'roca') { g.beginPath(); const n = 7; for (let i = 0; i < n; i++) { const a = i / n * TAU, r = R * (1.15 + 0.18 * Math.sin(i * 2.7)); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = '#78716c'; g.fill(); g.strokeStyle = '#292524'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-R * 0.3, -R * 0.4, R * 0.4, R * 0.18, -0.6, 0, TAU); g.fill(); g.strokeStyle = 'rgba(41,37,36,.6)'; g.beginPath(); g.moveTo(-R * 0.5, R * 0.3); g.lineTo(0, R * 0.1); g.lineTo(R * 0.2, R * 0.6); g.stroke(); }
    else {
      blob(-R * 0.75, 0, R * 0.75, R * 0.6, col);   // cuerpo
      blob(R * 0.25, 0, R, R * 0.92, col);           // cabeza
      if (kind === 'hielo') { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-R * 0.4, -R * 0.5); g.lineTo(R * 0.6, -R * 0.2); g.lineTo(R * 0.2, R * 0.6); g.stroke(); }
      if (kind === 'fuego') { g.fillStyle = col; g.strokeStyle = dark; g.lineWidth = 1.2; g.beginPath(); g.moveTo(R * 1.1, -R * 0.3); g.lineTo(R * 1.75, 0); g.lineTo(R * 1.1, R * 0.3); g.closePath(); g.fill(); g.stroke(); }
      if (kind === 'fuerte') { g.strokeStyle = '#3b0764'; g.lineWidth = 1; for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(R * 0.8, s * R * (0.2 + k * 0.2)); g.lineTo(R * 1.4, s * R * (0.5 + k * 0.3)); g.stroke(); } }
      const ey = kind === 'veneno' ? '#dc2626' : '#fff'; for (const s of [-1, 1]) { g.fillStyle = ey; g.beginPath(); g.arc(R * 0.75, s * R * 0.38, R * 0.3, 0, TAU); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(R * 0.88, s * R * 0.38, R * 0.15, 0, TAU); g.fill(); }
    }
    // tallo hacia atrás (se ve desde arriba) con hoja, capullo o flor
    g.strokeStyle = '#15803d'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-R * 0.8, -R * 0.2, -R * 1.6, -R * 0.1); g.stroke();
    const lx = -R * 1.75, ly = -R * 0.1;
    if (bloom === 2) { g.fillStyle = kind === 'fuego' || kind === 'volador' ? '#fde047' : '#fff'; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; g.beginPath(); g.ellipse(lx + Math.cos(a) * R * 0.38, ly + Math.sin(a) * R * 0.38, R * 0.32, R * 0.2, a, 0, TAU); g.fill(); } g.fillStyle = '#f59e0b'; g.beginPath(); g.arc(lx, ly, R * 0.22, 0, TAU); g.fill(); }
    else if (bloom === 1) { g.fillStyle = '#fbcfe8'; g.strokeStyle = '#9d174d'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(lx, ly, R * 0.38, R * 0.28, 0, 0, TAU); g.fill(); g.stroke(); }
    else { g.fillStyle = '#4ade80'; g.strokeStyle = '#14532d'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(lx, ly, R * 0.5, R * 0.22, 0.4, 0, TAU); g.fill(); g.stroke(); }
  });
}
function jdDraw(kind, x, y, a, s, bloom) { const spr = jdSpr(kind, bloom || 0), w = 48 * s; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.drawImage(spr, -w / 2, -w / 2, w, w); ctx.restore(); }

// ---------------------------------------------------------------- brotes lanzados (básico y silbato)
function drawJdSprout(b, x, y) {
  const g = ctx, kind = b.sprout || 'fuego', life0 = b._l0 || (b._l0 = b.life), f = b.boomer ? 0.5 : clamp(1 - b.life / life0, 0, 1), h = b.boomer ? 6 : Math.sin(f * Math.PI) * 18 + 4, spin = game.t * 16 + (b.x + b.y) * 0.01;
  g.globalAlpha = 0.28; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y + 3, 9, 4.5, 0, 0, TAU); g.fill(); g.globalAlpha = 1;   // sombra en el suelo
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.drawImage(rkGlowSpr(JD_RGB[kind]), x - 14, y - h - 14, 28, 28); g.restore();
  jdDraw(kind, x, y - h, spin, 1.0 + h * 0.01);
  if (Math.random() < 0.25) rfx({ k: 'jdleaf', x, y: y - h, vx: rand(-20, 20), vy: rand(-20, 20), drag: 0.2, life: 0.5, rot: Math.random() * TAU, vr: rand(-8, 8), col: kind });
}
function jdHit(b, e) {
  const k = b.sprout || 'fuego', x = e.x, y = e.y, rgb = JD_RGB[k]; rkGlow(x, y, 34, 0.15, rgb);
  if (k === 'fuego') { for (let i = 0; i < 6; i++) { const a = Math.random() * TAU; rfx({ k: 'jdflame', x, y, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60 - 30, drag: 0.1, life: rand(0.3, 0.5), s: rand(4, 7) }); } }
  else if (k === 'agua') { for (let i = 0; i < 8; i++) { const a = Math.random() * TAU, v = rand(80, 180); rfx({ k: 'jddrop', x, y, z: 6, vz: rand(60, 140), g: 500, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.2, life: 0.5, s: rand(1.5, 3), rgb }); } rkRing(x, y, 4, 34, 0.3, 2, rgb, 0); }
  else if (k === 'electrico') rkSparks(x, y, 6, 280, rgb);
  else if (k === 'roca') { for (let i = 0; i < 5; i++) rkChunk(x, y, Math.random() * TAU, rand(80, 180), '#78716c'); game.shake = Math.max(game.shake, 3); }
  else if (k === 'veneno') for (let i = 0; i < 4; i++) rfx({ k: 'jdpuff', x: x + rand(-8, 8), y: y + rand(-8, 8), vx: rand(-20, 20), vy: rand(-30, -10), life: rand(0.6, 0.9), s: rand(8, 12) });
  else if (k === 'fuerte') { rkRing(x, y, 6, 44, 0.25, 4, rgb, 0); rfx({ k: 'jdthud', x, y: y - e.r - 8, life: 0.4 }); game.shake = Math.max(game.shake, 2); }
  else if (k === 'hielo') for (let i = 0; i < 6; i++) { const a = Math.random() * TAU; rfx({ k: 'jdshard', x, y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, drag: 0.05, life: 0.35, rot: a }); }
  else if (k === 'volador') for (let i = 0; i < 5; i++) rfx({ k: 'jdleaf', x, y, vx: rand(-90, 90), vy: rand(-90, 90), drag: 0.1, life: 0.6, rot: Math.random() * TAU, vr: rand(-10, 10), col: 'volador' });
}
function jdWhistle(Q) { rfx({ k: 'jdwhistle', x: Q.x, y: Q.y, o: Q, life: 0.55, R: 300 }); for (let i = 0; i < 3; i++) rkNote(Q.x, Q.y - 10, -Math.PI / 2 + rand(-0.8, 0.8), 60, '253,224,71'); }

// ---------------------------------------------------------------- nave cebolla (ulti) y seta venenosa (C)
function jdOnion(x, y) { rfx({ k: 'jdonion', x, y, life: 1.9 }); }
function drawJdOnion(o, x, y) {
  const g = ctx, f = o.t / o.life, inn = rkOut(Math.min(1, o.t / 0.35)), out = f > 0.75 ? (f - 0.75) / 0.25 : 0, hgt = (1 - inn) * 160 + out * 200, al = 1 - out;
  g.save(); g.globalAlpha = 0.3 * al; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, 60 * (0.6 + inn * 0.4), 30, 0, 0, TAU); g.fill();
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * al * (f > 0.15 && f < 0.75 ? 1 : 0.3); g.drawImage(rkGlowSpr('253,224,71'), x - 110, y - 110, 220, 220); g.restore();   // luz que baja de la nave
  const bu = artGet('fx-bulbo'); if (bu) {   // vista desde arriba: baja de la cámara girando, se queda flotando y vuelve a subir
    const n = bu.naturalHeight, e = (1 - inn) + out, k = 0.62 * (1 + e * 1.1), X = x, Y = y - 74 + 3 * Math.sin(o.t * 6), s = 128 * k; g.save(); g.globalAlpha = 0.45 * al * inn; g.drawImage(cdSoft('0,0,0'), X - s * 0.9 + 22, Y - s * 0.8 + 40, s * 2, s * 1.8);
    g.globalAlpha = al * Math.min(1, o.t / 0.12); g.translate(X, Y); g.rotate(0.5 * e + Math.sin(o.t * 2.4) * 0.08); g.drawImage(bu, 0, 0, n, n, -s, -s, s * 2, s * 2); g.translate(3, 5); for (const [v, q] of OPT.fx === 'bajo' ? [[0, 1]] : [[0, 1], [0.16, 0.45], [0.32, 0.25]]) { g.save(); g.rotate(o.t * 17 - v); g.globalAlpha *= q; g.drawImage(bu, n, 0, n, n, -s * 0.92, -s * 0.92, s * 1.84, s * 1.84); g.restore(); } g.restore(); return;
  }
  const oy = y - 70 - hgt; g.save(); g.globalAlpha = al;
  g.strokeStyle = '#57534e'; g.lineWidth = 4; for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + s * 22, oy + 18); g.lineTo(x + s * 48, oy + 62); g.stroke(); }   // patas
  const gr = g.createRadialGradient(x - 14, oy - 16, 4, x, oy, 46); gr.addColorStop(0, '#fef3c7'); gr.addColorStop(0.4, '#f59e0b'); gr.addColorStop(1, '#9a3412'); g.fillStyle = gr; g.strokeStyle = '#431407'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(x, oy - 54); g.bezierCurveTo(x + 52, oy - 30, x + 50, oy + 26, x, oy + 30); g.bezierCurveTo(x - 50, oy + 26, x - 52, oy - 30, x, oy - 54); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(67,20,7,.45)'; g.lineWidth = 2; for (const s of [-0.5, 0.5]) { g.beginPath(); g.moveTo(x, oy - 54); g.quadraticCurveTo(x + s * 60, oy - 6, x, oy + 30); g.stroke(); }
  for (let i = 0; i < 4; i++) { const a = game.t * 6 + i * TAU / 4; g.fillStyle = '#ef4444'; g.beginPath(); g.ellipse(x + Math.cos(a) * 40, oy - 62, 14, 4, a, 0, TAU); g.fill(); }   // hélice de la flor
  g.fillStyle = '#fde047'; g.beginPath(); g.arc(x, oy - 62, 6, 0, TAU); g.fill();
  g.restore();
}
function drawJdShroom(z, cx, cy) {   // seta venenosa: sombrero morado con motas, esporas y nube
  const g = ctx, x = z.x - cx, y = z.y - cy, t = z.t, inn = rkBack(Math.min(1, t / 0.35)), k = Math.min(1, (z.life - t) / 0.5), R = z.r;
  if (!z._jd) { z._jd = 1; rkRing(z.x, z.y, 10, R, 0.5, 4, '192,132,252', 0); rkGlow(z.x, z.y, 80, 0.3, '168,85,247'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; rfx({ k: 'jdspore', x: z.x, y: z.y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, drag: 0.05, life: 0.9 }); } for (let i = 0; i < 4; i++) rkChunk(z.x, z.y, Math.random() * TAU, 90, '#78350f'); }
  const S0 = artGet('fx-seta');
  if (S0) {   // la seta modelada brota del suelo, se hincha al soltar cada bocanada y el veneno rueda hasta el borde
    const pu = t * 1.25 % 1, s = 92 * inn * (1 + 0.07 * Math.exp(-pu * 5) * Math.sin(pu * 16)), n = OPT.fx === 'bajo' ? 5 : 11; g.save(); g.globalAlpha = 0.3 * k; efVol(g, '#5b2f86', x - R, y - R, R * 2, R * 2);
    for (let i = 0; i < n; i++) { const q = t * 0.42 + i / n, u = q % 1, a = i * 2.4 + Math.floor(q) * 1.3 + u * 0.5, d = R * (0.12 + 0.72 * rkOut(u)); efBocanada(g, x + Math.cos(a) * d, y + Math.sin(a) * d, R * (0.2 + 0.2 * u), 0.15 + u * 0.8, i % 3 ? '#8b3fd0' : '#b06be8', 0.75 * k * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.06)), i); }
    g.globalAlpha = 0.45 * k; g.strokeStyle = '#c084fc'; g.lineWidth = 2; efAlcance(g, x, y, R);
    g.translate(x, y); g.globalAlpha = 0.42 * k; g.drawImage(cdSoft('10,4,18'), -s * 0.44 + 5, -s * 0.44 + 8, s, s); g.globalAlpha = k; g.rotate((z.x * 0.02) % TAU); g.imageSmoothingQuality = 'high'; g.drawImage(S0, -s / 2, -s / 2, s, s); g.restore();
    if (Math.random() < 0.5 * k) rfx({ k: 'jdspore', x: z.x + rand(-12, 12), y: z.y + rand(-12, 12), vx: rand(-80, 80), vy: rand(-80, 80), drag: 0.3, life: rand(0.8, 1.3) }); return;
  }
  g.save(); g.globalAlpha = 0.32 * k; efVol(g, '#4a4352', x - R, y - R, R * 2, R * 2);
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + t * 0.4, u = (t * 0.35 + i * 0.11) % 1, d = R * (0.2 + 0.8 * u); const rr = 20 + u * 30; g.globalAlpha = 0.85 * k * Math.sin(u * Math.PI); g.drawImage(rkGlowSpr('147,51,234'), x + Math.cos(a) * d - rr, y + Math.sin(a) * d - rr, rr * 2, rr * 2); }   // nube que se extiende hasta el borde
  g.globalAlpha = 0.5 * k; g.strokeStyle = '#c084fc'; g.lineWidth = 2; efAlcance(g, x, y, R);
  g.globalAlpha = k; const s = 26 * inn * (1 + 0.04 * Math.sin(t * 5));
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 4, y + 5, s, s * 0.8, 0, 0, TAU); g.fill();
  const gr = g.createRadialGradient(x - s * 0.35, y - s * 0.4, 1, x, y, s); gr.addColorStop(0, '#e9d5ff'); gr.addColorStop(0.45, '#9333ea'); gr.addColorStop(1, '#4c1d95'); g.fillStyle = gr; g.strokeStyle = '#2e1065'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = '#f5f3ff'; for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, d = s * (i % 2 ? 0.55 : 0.3); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, s * (i % 2 ? 0.13 : 0.1), 0, TAU); g.fill(); }
  g.restore();
  if (Math.random() < 0.35 * k) rfx({ k: 'jdspore', x: z.x + rand(-10, 10), y: z.y + rand(-10, 10), vx: rand(-70, 70), vy: rand(-70, 70), drag: 0.3, life: rand(0.8, 1.3) });
}

// ---------------------------------------------------------------- brotes en el suelo (minions) y en órbita
function drawJdMinion(mn, cx, cy) {
  const x = mn.x - cx, y = mn.y - cy, g = ctx;
  if (!mn._jd) { mn._jd = game.t; mn._a = Math.random() * TAU; rfx({ k: 'jddirt', x: mn.x, y: mn.y, life: 0.4 }); rkChunk(mn.x, mn.y, Math.random() * TAU, rand(40, 90), '#78350f'); }
  const age = game.t - mn._jd, pop = age < 0.3 ? rkBack(age / 0.3) : 1, hop = age < 0.3 ? Math.sin(age / 0.3 * Math.PI) * 12 : 0;
  const dx = mn.x - (mn._px === undefined ? mn.x : mn._px), dy = mn.y - (mn._py === undefined ? mn.y : mn._py); if (dx * dx + dy * dy > 0.05) mn._a = Math.atan2(dy, dx); mn._px = mn.x; mn._py = mn.y;
  const att = mn.cd > 0.35 ? (mn.cd - 0.35) / 0.15 : 0, lean = att * 5, step = Math.sin(mn.bob) * 2.5;
  g.globalAlpha = 0.3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y + 3, 7, 3.5, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  g.strokeStyle = '#1f2937'; g.lineWidth = 1.5; const ca = Math.cos(mn._a), sa = Math.sin(mn._a);
  for (const s of [-1, 1]) { const lx = x - ca * 4 - sa * s * 3, ly = y - sa * 4 + ca * s * 3; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx - ca * 4 + ca * step * s, ly - sa * 4 + sa * step * s); g.stroke(); }
  jdDraw(mn.kind, x + ca * lean, y + sa * lean - hop, mn._a, 0.85 * pop, mn.t < 13 ? (mn.t < 8 ? 2 : 1) : 0);
}
function jdMinionDie(mn) { rfx({ k: 'jdghost', x: mn.x, y: mn.y, col: mn.kind, life: 1.2 }); }

// ---------------------------------------------------------------- capas
function drawJdPuddle(z, x, y) {   // charco de veneno: borde irregular, brillo y burbujas que revientan
  const g = ctx, k = Math.min(1, z.t * 4, (z.life - z.t) * 1.5), R = z.r * rkOut(Math.min(1, z.t / 0.3)), s = (z.x + z.y) * 0.01;
  if (artGet('fx-mancha')) { g.save(); efCharco(g, x, y, R, z.t, true, k * 0.9, Math.abs(s % 1), 'veneno'); g.restore(); return; }
  g.save(); g.globalAlpha = 0.35 * k; g.fillStyle = '#3b0764'; ckBlob(g, x, y, R, s + z.t * 0.3, 40, 0.05); g.fill();
  g.globalAlpha = 0.3 * k; g.fillStyle = '#a855f7'; ckBlob(g, x - 3, y - 3, R * 0.72, s + 2 - z.t * 0.2, 32, 0.06); g.fill();
  g.globalAlpha = 0.35 * k; g.fillStyle = '#f5d0fe'; g.beginPath(); g.ellipse(x - R * 0.35, y - R * 0.35, R * 0.25, R * 0.08, -0.6, 0, TAU); g.fill();
  for (let i = 0; i < 4; i++) { const u = (z.t * 0.9 + i * 0.27) % 1, a = s * 7 + i * 1.7, d = R * 0.55 * ((i * 0.37 + s) % 1); g.globalAlpha = k * (1 - u); g.strokeStyle = '#f0abfc'; g.lineWidth = 1.2; efCirc(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + u * 5); }
  g.restore();
}
function drawJardineroGround(cx, cy) { for (const z of zones) if (z.type === 'evoz' && z.fx === 'shroom') drawJdShroom(z, cx, cy); }
function drawJardineroAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 106 || o.k.charCodeAt(1) !== 100) continue;   // solo las 'jd…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'jdleaf') { g.save(); g.globalAlpha = 1 - f; g.translate(x, y); g.rotate(o.rot); g.fillStyle = o.col === 'volador' ? '#fbcfe8' : '#4ade80'; g.beginPath(); g.ellipse(0, 0, 3.5, 1.6, 0, 0, TAU); g.fill(); g.restore(); }
    else if (o.k === 'jdflame') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr('249,115,22'), x - o.s * 2, y - o.s * 2, o.s * 4, o.s * 4); g.restore(); }
    else if (o.k === 'jddrop') lgGota(g, x, y - o.z, o.s, o.vx, (o.vy || 0) - (o.vz || 0), rgbHex(o.rgb), 1 - f);
    else if (o.k === 'jdpuff') { const q = o.s * (1.2 + 1.6 * f); g.globalAlpha = 0.75 * (1 - f); g.drawImage(cdSoft('150,70,220'), x - q, y - q, q * 2, q * 2); g.globalAlpha = 0.6 * (1 - f); g.drawImage(cdSoft('225,180,255'), x - q * 0.7, y - q * 0.8, q, q); }
    else if (o.k === 'jdspore') { g.globalAlpha = Math.sin(f * Math.PI) * 0.9; g.fillStyle = '#e9d5ff'; g.beginPath(); g.arc(x, y, 1.8, 0, TAU); g.fill(); }
    else if (o.k === 'jdshard') { g.save(); g.globalAlpha = 1 - f; g.translate(x, y); g.rotate(o.rot); g.fillStyle = '#e0f2fe'; g.beginPath(); g.moveTo(6, 0); g.lineTo(-3, -2); g.lineTo(-3, 2); g.closePath(); g.fill(); g.restore(); }
    else if (o.k === 'jdthud') { g.save(); g.globalAlpha = 1 - f; g.font = '900 12px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#3b0764'; g.strokeText('¡PUM!', x, y - f * 10); g.fillStyle = '#f3e8ff'; g.fillText('¡PUM!', x, y - f * 10); g.restore(); }
    else if (o.k === 'jdwhistle') {   // aro punteado del silbato que se abre hasta donde llegan los brotes
      const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, R = o.R * rkOut(f);
      g.save(); g.globalAlpha = 0.8 * (1 - f); g.strokeStyle = '#fde047'; g.lineWidth = 3; g.lineCap = 'round'; efAlcance(g, qx, qy, R);
      g.globalAlpha = 0.35 * (1 - f); g.drawImage(cdSoft('253,224,71'), qx - R, qy - R, R * 2, R * 2); g.restore();
    }
    else if (o.k === 'jddirt') { g.globalAlpha = 0.7 * (1 - f); g.fillStyle = '#78350f'; g.beginPath(); g.ellipse(x, y + 2, 7 + f * 8, 3 + f * 3, 0, 0, TAU); g.fill(); }
    else if (o.k === 'jdghost') { const yy = y - f * 50, xx = x + Math.sin(o.t * 5) * 6; g.save(); g.globalAlpha = 0.75 * (1 - f); g.fillStyle = '#f8fafc'; g.beginPath(); g.arc(xx, yy, 5, Math.PI, 0); g.lineTo(xx + 5, yy + 6); g.lineTo(xx + 2, yy + 4); g.lineTo(xx, yy + 7); g.lineTo(xx - 2, yy + 4); g.lineTo(xx - 5, yy + 6); g.closePath(); g.fill(); g.strokeStyle = JD_COL[o.col] || '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(xx, yy - 5); g.lineTo(xx, yy - 10); g.stroke(); g.fillStyle = '#111'; g.fillRect(xx - 2.5, yy - 1, 1.5, 1.5); g.fillRect(xx + 1, yy - 1, 1.5, 1.5); g.restore(); }   // fantasmita que sube
    else if (o.k === 'jdonion') drawJdOnion(o, x, y);
  }
  g.globalAlpha = 1;
}
