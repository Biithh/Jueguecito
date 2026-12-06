'use strict';
// =============================================================== Tusk (Johnny Joestar): uñas giratorias, agujeros, actos y rotación dorada
// Estética: la espiral áurea (rotación de la proporción dorada) como hilo conductor. Las uñas giran como peonzas con un
// anillo de rotación, dejan agujeros en el suelo que se arrastran hasta los mobs, cada acto se anuncia con una espiral
// dorada que se abre y el ACT 4 rodea a Johnny de espirales y de la ráfaga de puñetazos del espíritu (ORA). Prefijo `tk`.
// Todo lo persistente sale de lo sincronizado (balas, zonas 'thole', P.act, P.inf4); las chispas son solo adorno.

const TK_PINK = '244,114,182', TK_GOLD = '253,224,71', TK_W = '255,255,255';
const TK_PHI = 1.618033988749895;
const tkH = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

// espiral áurea (crece un factor φ cada cuarto de vuelta) dibujada como polilínea; R = radio final
function tkSpiral(g, x, y, R, rot, turns, dir) {
  g.beginPath(); const n = Math.ceil(turns * 28), thM = turns * TAU;
  for (let i = 0; i <= n; i++) { const th = i / 28 * TAU, r = R * Math.pow(TK_PHI, (th - thM) / (Math.PI / 2)), a = rot + th * (dir || 1); i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
}

// ---------------------------------------------------------------- uñas: peonza con anillo de rotación y estela en hélice
function drawTkNail(b, x, y, a) {
  const g = ctx, gold = b.gold || b.tusk >= 4, R = b.r * (b.gold ? 1.3 : 1.6), t = game.t, sp = t * 60 + b.x * 0.01, c = Math.cos(a), s = Math.sin(a), rgb = gold ? TK_GOLD : TK_PINK;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  // estela: dos hebras en hélice detrás de la uña
  for (let h = 0; h < 2; h++) { g.globalAlpha = 0.55; g.strokeStyle = h ? '#fff' : `rgb(${rgb})`; g.lineWidth = h ? 1.2 : 2.2; g.beginPath(); for (let k = 0; k <= 12; k++) { const d = k * R * 0.7, o = Math.sin(k * 0.9 - t * 40 + h * Math.PI) * R * 0.7 * (1 - k / 14); k ? g.lineTo(x - c * d - s * o, y - s * d + c * o) : g.moveTo(x, y); } g.stroke(); }
  g.globalAlpha = gold ? 0.8 : 0.55; g.drawImage(rkGlowSpr(rgb), x - R * 2.6, y - R * 2.6, R * 5.2, R * 5.2);
  // anillo de rotación (elipse vista de lado que gira) y, en dorado, una espiral áurea
  g.globalAlpha = 0.85; g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y, R * 1.7, R * 0.55, a + Math.PI / 2 + Math.sin(t * 9) * 0.3, 0, TAU); g.stroke();
  if (gold) { g.globalAlpha = 0.75; g.strokeStyle = '#fef08a'; g.lineWidth = 2; tkSpiral(g, x, y, R * 2.2, -t * 14, 1.6); g.stroke(); }
  g.restore();
  g.save(); g.translate(x, y); g.rotate(a); g.scale(1, Math.cos(sp));   // la uña en sí, girando
  hell(0, 0, R, R * 0.75, 0, gold ? '#fde047' : '#fce7f3', gold ? '#a16207' : '#be185d', 1.2); hell(R * 0.25, 0, R * 0.45, R * 0.4, 0, gold ? '#fef9c3' : '#fbcfe8');
  g.strokeStyle = gold ? 'rgba(161,98,7,.6)' : 'rgba(190,24,93,.45)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-R * 0.7, -R * 0.3); g.lineTo(R * 0.6, -R * 0.3); g.moveTo(-R * 0.7, R * 0.3); g.lineTo(R * 0.6, R * 0.3); g.stroke();
  g.restore();
}
function tkNailHit(b, e) {
  const gold = b.gold || b.tusk >= 4, rgb = gold ? TK_GOLD : TK_PINK;
  rfx({ k: 'tkdrill', x: b.x, y: b.y, life: 0.32, r: e.r + 10, rgb, gold: gold ? 1 : 0, rot: Math.random() * TAU });
  for (let i = 0; i < 4; i++) { const a = Math.atan2(b.vy, b.vx) + Math.PI + rand(-1, 1), v = rand(100, 220); rfx({ k: 'tkmote', x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.06, life: rand(0.2, 0.35), rgb }); }
}
function tkMuzzle(Q) {   // la punta del dedo gira y suelta la uña
  if (Q._tkShot === Q.lastShotT) return; const first = Q._tkShot === undefined; Q._tkShot = Q.lastShotT; if (first || game.t - Q.lastShotT > 0.1) return;
  const ca = Math.cos(Q.angle), sa = Math.sin(Q.angle), hx = Q.x + ca * 20 + -sa * Q.r * 0.55, hy = Q.y + sa * 20 + ca * Q.r * 0.55;
  rfx({ k: 'tkspin', x: hx, y: hy, life: 0.14, rgb: (Q.act || 1) >= 4 ? TK_GOLD : TK_PINK });
}

// ---------------------------------------------------------------- agujero: pozo en el suelo con borde roto y espiral que gira
function tkHoleDraw(z, x, y, fade) {
  const g = ctx, t = game.t, r = z.r, gold = z.act >= 4, rgb = gold ? TK_GOLD : TK_PINK, grow = rkOut(Math.min(1, z.t / 0.2)), R = r * 1.3 * (0.4 + 0.6 * grow), sd = Math.floor(z.x * 0.1 + z.y * 0.07);
  g.save(); g.globalAlpha = fade;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, rr = R * (1.35 + 0.2 * tkH(i, sd)); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill();   // tierra removida
  g.fillStyle = '#050208'; g.beginPath(); for (let i = 0; i < 14; i++) { const a = i * TAU / 14, rr = R * (0.92 + 0.14 * tkH(i, sd + 1)); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill();   // el pozo
  g.save(); g.clip();
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 2; g.globalAlpha = 0.75 * fade; tkSpiral(g, x, y, R * 0.95, t * 9, 1.8); g.stroke();
  g.globalAlpha = 0.35 * fade; g.lineWidth = 1; tkSpiral(g, x, y, R * 0.95, t * 9 + Math.PI, 1.8); g.stroke();
  g.restore();
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * fade; g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, R * 0.98, 0, TAU); g.stroke();
  for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + t * 3; omLikeStar(g, x + Math.cos(a) * R * 1.12, y + Math.sin(a) * R * 1.12, 3, gold ? '#fde047' : '#fbcfe8', a); }
  g.restore(); g.globalAlpha = 1;
  if (Math.random() < 0.15) rfx({ k: 'tkdirt', x: z.x + rand(-r, r), y: z.y + rand(-r, r), vx: rand(-40, 40), vy: rand(-40, 40), drag: 0.2, life: 0.4 });
}
function omLikeStar(g, x, y, s, col, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col; g.beginPath(); for (let j = 0; j < 10; j++) { const aa = j * Math.PI / 5, rr = j % 2 ? s * 0.42 : s; g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } g.closePath(); g.fill(); g.restore(); }

// ---------------------------------------------------------------- acto nuevo, salto por el agujero y ACT 4
function tkWatch(Q) {
  const act = Q.act || 1, inf = Q.inf4 > 0;
  if (Q._tkAct === undefined) { Q._tkAct = act; Q._tkInf = inf; return; }
  if (act > Q._tkAct) {   // ¡ACT n!: espiral áurea que se abre desde Johnny y estrellas
    const gold = act >= 4; rfx({ k: 'tkact', x: Q.x, y: Q.y, life: 1.2, gold: gold ? 1 : 0, q: Q });
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16, v = rand(140, 260); rfx({ k: 'tkstar', x: Q.x, y: Q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.1, life: rand(0.6, 1), rgb: gold ? TK_GOLD : TK_PINK, rot: a }); }
  }
  if (inf && !Q._tkInf) { rfx({ k: 'tkact', x: Q.x, y: Q.y, life: 1.4, gold: 1, big: 1, q: Q }); rkGlow(Q.x, Q.y, 140, 0.4, TK_GOLD); }
  Q._tkAct = act; Q._tkInf = inf;
}
function tkWarpFx(x0, y0, x1, y1) {   // Johnny se dispara a sí mismo por el agujero: espiral que se lo traga y lo escupe
  rfx({ k: 'tkwarp', x: x0, y: y0, life: 0.45, inn: 1 }); rfx({ k: 'tkwarp', x: x1, y: y1, life: 0.45, inn: 0 });
  for (let i = 0; i < 10; i++) { const f = i / 10; rfx({ k: 'tkmote', x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, vx: rand(-30, 30), vy: rand(-30, 30), drag: 0.3, life: 0.3 + f * 0.2, rgb: TK_PINK }); }
}
function tkInfAura(Q, cx, cy, layer) {   // ACT 4: espirales doradas que giran y la ráfaga de puños del espíritu
  const g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter';
  if (layer === 0) {
    g.globalAlpha = 0.35; g.drawImage(rkGlowSpr(TK_GOLD), x - 90, y - 90, 180, 180);
    for (let k = 0; k < 3; k++) { g.globalAlpha = 0.5 - k * 0.12; g.strokeStyle = k ? '#fde047' : '#fff7cc'; g.lineWidth = 2.5 - k * 0.6; tkSpiral(g, x, y, 70 + k * 12, t * (3 + k) + k * 2.1, 1.8, k % 2 ? -1 : 1); g.stroke(); }
  } else {
    const a = Q.angle, ca = Math.cos(a), sa = Math.sin(a);
    for (let k = 0; k < 7; k++) { const ph = (t * 9 + k * 0.37) % 1, side = (tkH(k, Math.floor(t * 9 + k * 0.37)) - 0.5) * 70, d = 30 + 70 * rkOut(ph), px = x + ca * d - sa * side, py = y + sa * d + ca * side;
      g.globalAlpha = (1 - ph) * 0.8; g.strokeStyle = '#f9a8d4'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(px - ca * 22, py - sa * 22); g.lineTo(px, py); g.stroke();
      g.globalCompositeOperation = 'source-over'; hcirc(px, py, 6, '#fbcfe8', '#9d174d', 1.2); g.globalCompositeOperation = 'lighter';
      if (ph > 0.85) { g.globalAlpha = 1; g.drawImage(rkGlowSpr(TK_GOLD), px - 14, py - 14, 28, 28); } }
  }
  g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- capas
function drawTkGround(cx, cy) {
  for (const Q of players) if (!Q.dead && Q.c && Q.c.id === 'tusk' && Q.inf4 > 0) tkInfAura(Q, cx, cy, 0);
}
function drawTkAir(cx, cy) {
  const g = ctx;
  for (const Q of players) if (Q.c && Q.c.id === 'tusk') { tkWatch(Q); if (Q.lastShotT !== undefined) tkMuzzle(Q); if (!Q.dead && Q.inf4 > 0) tkInfAura(Q, cx, cy, 1); }
  for (const o of RFX) {
    if (o.k.charCodeAt(0) !== 116 || o.k.charCodeAt(1) !== 107) continue;   // solo las «tk…»
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    g.globalCompositeOperation = 'lighter';
    if (o.k === 'tkmote') { g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(o.rgb), x - 5, y - 5, 10, 10); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, 2, 2); }
    else if (o.k === 'tkdrill') { const p = rkOut(f); g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 2.2; tkSpiral(g, x, y, o.r * (0.5 + 0.9 * p), o.rot + f * 10, 1.6); g.stroke(); g.globalAlpha = (1 - f) * 0.7; g.drawImage(rkGlowSpr(o.rgb), x - o.r, y - o.r, o.r * 2, o.r * 2); }
    else if (o.k === 'tkspin') { g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 4 + f * 8, f * 20, f * 20 + 4); g.stroke(); g.drawImage(rkGlowSpr(o.rgb), x - 8, y - 8, 16, 16); }
    else if (o.k === 'tkstar') { g.globalAlpha = 1 - f; omLikeStar(g, x, y, 4.5 * (1 - f * 0.4), `rgb(${o.rgb})`, o.rot + f * 6); }
    else if (o.k === 'tkact') {   // la espiral del acto se abre, gira y se desvanece; el número del acto en el centro
      const Q = o.q, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, p = rkOut(Math.min(1, f * 2)), rgb = o.gold ? TK_GOLD : TK_PINK, S = (o.big ? 230 : 150) * p;
      g.globalAlpha = (1 - f) * 0.9; g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 3.5; tkSpiral(g, qx, qy, S, -f * 5, 2); g.stroke();
      g.strokeStyle = '#fff'; g.lineWidth = 1.5; tkSpiral(g, qx, qy, S, -f * 5 + Math.PI, 2); g.stroke();
      if (f < 0.25) { g.globalAlpha = 1 - f / 0.25; g.drawImage(rkGlowSpr(rgb), qx - 80, qy - 80, 160, 160); }
    }
    else if (o.k === 'tkwarp') { const p = o.inn ? 1 - rkOut(f) : rkOut(f), al = 1 - f; g.globalAlpha = al; g.strokeStyle = `rgb(${TK_PINK})`; g.lineWidth = 2.5; tkSpiral(g, x, y, 12 + 40 * p, (o.inn ? 1 : -1) * f * 14, 1.6); g.stroke(); g.globalAlpha = al * 0.6; g.drawImage(rkGlowSpr(TK_PINK), x - 40, y - 40, 80, 80); }
    else if (o.k === 'tkdirt') { g.globalCompositeOperation = 'source-over'; g.globalAlpha = (1 - f) * 0.8; g.fillStyle = '#44403c'; g.fillRect(x - 1.5, y - 1.5, 3, 3); }
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
