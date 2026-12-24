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
function tkUna(oro, dorso) {   // la uña: placa curva de queratina con su media luna, estrías y canto; el dorso va en sombra. Se dibuja una vez y se guarda
  return efEstHoja('tkuna' + oro + dorso, 128, (q, H) => {
    const C = oro ? ['#fffbd6', '#fde047', '#c78a10', '#5c3b06'] : ['#fff6fa', '#fbb6d6', '#d8578f', '#5a1238'], P = () => { q.beginPath(); q.moveTo(-H * 0.62, -H * 0.42); q.quadraticCurveTo(-H * 0.72, 0, -H * 0.62, H * 0.42); q.bezierCurveTo(-H * 0.1, H * 0.6, H * 0.5, H * 0.5, H * 0.86, 0); q.bezierCurveTo(H * 0.5, -H * 0.5, -H * 0.1, -H * 0.6, -H * 0.62, -H * 0.42); q.closePath(); };
    const G = q.createLinearGradient(0, -H * 0.55, 0, H * 0.55); for (const [k, c] of dorso ? [[0, C[2]], [0.5, C[3]], [1, C[2]]] : [[0, C[1]], [0.3, C[0]], [0.62, C[1]], [1, C[2]]]) G.addColorStop(k, c);
    q.lineJoin = 'round'; P(); q.strokeStyle = C[3]; q.lineWidth = H * 0.13; q.stroke(); q.fillStyle = G; q.fill(); q.save(); P(); q.clip();
    q.fillStyle = dorso ? 'rgba(0,0,0,.2)' : 'rgba(255,255,255,.75)'; q.beginPath(); q.ellipse(-H * 0.66, 0, H * 0.26, H * 0.3, 0, 0, TAU); q.fill();
    q.strokeStyle = oro ? 'rgba(140,90,6,.4)' : 'rgba(170,40,100,.3)'; q.lineWidth = H * 0.03; q.beginPath(); for (const y of [-0.3, -0.12, 0.08, 0.27]) { q.moveTo(-H * 0.6, y * H); q.quadraticCurveTo(H * 0.2, y * H * 1.15, H * 0.8, y * H * 0.2); } q.stroke();
    if (!dorso) { q.strokeStyle = 'rgba(255,255,255,.95)'; q.lineCap = 'round'; q.lineWidth = H * 0.09; q.beginPath(); q.moveTo(-H * 0.35, -H * 0.3); q.quadraticCurveTo(H * 0.15, -H * 0.36, H * 0.52, -H * 0.12); q.stroke(); } q.restore(); });
}
function drawTkNail(b, x, y, a) {
  const g = ctx, gold = b.gold || b.tusk >= 4, R = b.r * (b.gold ? 1.3 : b.tusk >= 3 ? 1.6 : 2.15), t = game.t, sp = t * 34 + (b._id || 0) * 1.7 + (b.x + b.y * 3) * 0.02, rgb = gold ? TK_GOLD : TK_PINK, L = R * (gold ? 6.4 : 5), low = OPT.fx === 'bajo';
  g.save(); g.translate(x, y); g.rotate(a); if (!gold) { g.globalAlpha = 0.5; g.drawImage(cdSoft('70,8,48'), -L * 0.8, -R * 1.5, L * 0.95 + R, R * 3); } g.globalCompositeOperation = 'lighter';   // sombra de su color: se lee sobre arena y hierba al sol
  g.globalAlpha = gold ? 0.85 : 0.75; g.drawImage(cdSoft(rgb), -L, -R * 1.25, L * 1.35, R * 2.5);   // estela de aire que se afila por detrás
  if (!low) for (let h = 0; h < (gold ? 2 : 1); h++) {   // hebras trenzadas que se afinan hacia la cola
    g.globalAlpha = h ? 0.9 : 0.75; g.fillStyle = h ? '#fff' : `rgb(${rgb})`; g.beginPath(); for (const m of [1, -1]) for (let i = 0; i <= 10; i++) { const k = m > 0 ? i : 10 - i, u = k / 10, w = R * (h ? 0.1 : 0.2) * (1 - u); g.lineTo(-R * 0.4 - u * L * 0.8, Math.sin(u * 7.5 - t * 40 + h * Math.PI) * R * 0.62 * (1 - u) + m * w); } g.fill();
  }
  g.save(); g.rotate(-t * 26); g.globalAlpha = 0.8; const E = R * (gold ? 2.5 : 1.75); g.drawImage(efEspiral(rgb, 3), -E, -E, E * 2, E * 2); g.restore(); g.restore();   // rotación: remolino que la envuelve
  const c = Math.cos(sp), s = R * 1.5; g.save(); g.translate(x + 2, y + 5); g.rotate(a); g.globalAlpha *= 0.3; g.drawImage(cdSoft('0,0,0'), -s, -s * 0.7, s * 2, s * 1.4); g.restore();
  g.save(); g.translate(x, y); g.rotate(a); g.scale(1, Math.max(0.16, Math.abs(c))); g.drawImage(tkUna(gold ? 1 : 0, c < 0 ? 1 : 0), -s, -s, s * 2, s * 2); g.restore();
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
  g.drawImage(cdSoft('0,0,0'), x - R * 1.75, y - R * 1.7, R * 3.5, R * 3.5); if (fade > 0.05) efMarca(g, x, y, R * 1.5, 0.55, rgb, sd % 6, 0);
  if (OPT.fx !== 'bajo') for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + tkH(i, sd), d = R * (1.02 + 0.2 * tkH(i, sd + 3)); efPiedra(g, x + Math.cos(a) * d, y + Math.sin(a) * d, R * (0.16 + 0.12 * tkH(i, sd + 5)), i + sd, a, fade); }   // cascotes del borde
  g.globalAlpha = fade; g.fillStyle = '#050208'; g.beginPath(); g.ellipse(x, y, R, R, 0, 0, TAU); g.fill();   // el pozo: hebras que giran más deprisa cuanto más hondo
  for (const [m, v, al, c] of [[1.12, 5, 1, rgb], [0.78, 9, 0.9, rgb], [0.42, 15, 0.9, '255,255,255']]) { const q = R * m; g.save(); g.translate(x, y); g.rotate(t * v); g.globalAlpha = al * fade; g.drawImage(efEspiral(c, m > 1 ? 4 : 3), -q, -q, q * 2, q * 2); g.restore(); }
  g.globalAlpha = 0.9 * fade; g.drawImage(cdSoft('5,2,8'), x - R * 0.36, y - R * 0.36, R * 0.72, R * 0.72);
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
