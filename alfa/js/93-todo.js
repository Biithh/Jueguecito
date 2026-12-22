'use strict';
// =============================================================== Hermano: Aoi Todo (Jujutsu Kaisen)
// Puñetazos brutales que comprimen el aire; la palmada es su técnica Boogie Woogie, instantánea y de energía maldita azul:
// las manos chocan con un «¡PLAS!»,
// Todo y su objetivo se cambian de sitio en el acto (destello que se cierra en un sitio y se abre en el otro, dos arcos
// que se cruzan y la silueta de Todo que se queda un instante donde estaba). En la ulti, «Mejor amigo», aparece su
// hermano imaginario (Itadori, pelo rosa y capucha roja) peleando a su lado, y la pantalla se tiñe del recuerdo inventado:
// luz dorada, destellos y pétalos. Todo sale de campos sincronizados (Q.aoClapT/aoCX/aoCY, Q.aoSwapT/aoSX0/aoSY0,
// Q.bestFriend), así que el invitado ve lo mismo. Prefijo `ao`.

const AO_GOLD = '253,224,71', AO_W = '255,255,255', AO_RED = '220,38,38', AO_PINK = '249,168,212';
const AO_CE = '56,189,248', AO_CE2 = '37,99,235', AO_CEW = '186,230,253';   // energía maldita: azul cielo, azul hondo y casi blanco

// marca la palmada y el intercambio en el jugador (lo llama el código de la palmada, de la ulti y de la C)
function aoMarkClap(Q, x, y) { Q.aoClapT = game.t; Q.aoCX = x; Q.aoCY = y; }
function aoMarkSwap(Q, x0, y0) { Q.aoSwapT = game.t; Q.aoSX0 = x0; Q.aoSY0 = y0; }
// C «Intercambio»: palmada y apareces donde apuntas (la misma lógica de antes, sin las partículas genéricas)
function aoDashSwap() {
  const ox = P.x, oy = P.y, n = particles.length;
  H.dash(300, 0, '#a16207'); particles.length = n;
  aoMarkClap(P, ox, oy); aoMarkSwap(P, ox, oy);
}

// ------------------------------------------------------------------ palmada: manos que chocan, líneas de impacto y «¡PLAS!»
function aoClapFx(Q, x, y) {
  const a = Q.angle, hx = x + Math.cos(a) * (Q.r + 4), hy = y + Math.sin(a) * (Q.r + 4);
  rfx({ k: 'aoclap', x: hx, y: hy, a, life: 0.42 });
  rkGlow(hx, hy, 56, 0.18, AO_CE); rkRing(hx, hy, 6, 78, 0.26, 3, AO_CE, 0); rkRing(hx, hy, 4, 46, 0.18, 2, AO_CEW, 0);
  aoCursed(hx, hy, 9, 1);
  rfx({ k: 'aoword', x: hx + Math.cos(a - 1.2) * 34, y: hy + Math.sin(a - 1.2) * 34 - 16, w: '¡PLAS!', life: 0.55, rot: rand(-0.2, 0.2) });
  game.shake = Math.max(game.shake, 4);
}
// ------------------------------------------------------------------ energía maldita: lenguas de llama azul que salen hacia fuera
// (como en el anime: el aura de Todo es azul con bordes que parpadean) y se apagan enseguida
function aoCursed(x, y, n, s) {
  for (let i = 0; i < n; i++) {
    const aa = i * TAU / n + rand(-0.35, 0.35), v = rand(70, 150) * s;
    rfx({ k: 'aowisp', x: x + Math.cos(aa) * 10, y: y + Math.sin(aa) * 10, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.04, a: aa, L: rand(18, 30) * s, W: rand(5, 8) * s, life: rand(0.32, 0.5), seed: Math.random() * 9 });
  }
}
// ------------------------------------------------------------------ intercambio: destello que se cierra / se abre y arcos cruzados
function aoSwapFx(Q, x0, y0, x1, y1) {
  if (Math.hypot(x1 - x0, y1 - y0) < 8) return;
  rfx({ k: 'aoblink', x: x0, y: y0, life: 0.32, out: 1 }); rfx({ k: 'aoblink', x: x1, y: y1, life: 0.32, out: 0 });
  rfx({ k: 'aoarc', x: x0, y: y0, x1, y1, side: 1, life: 0.36 }); rfx({ k: 'aoarc', x: x1, y: y1, x1: x0, y1: y0, side: 1, life: 0.36 });
  rfx({ k: 'aoghost', x: x0, y: y0, a: Q.angle, c: Q.c, life: 0.35 });   // la silueta de Todo se queda un instante
  for (const [px, py] of [[x0, y0], [x1, y1]]) for (let i = 0; i < 6; i++) { const aa = i * TAU / 6 + rand(-0.3, 0.3), v = rand(120, 220); rfx({ k: 'aoshard', x: px, y: py, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.02, life: rand(0.25, 0.4), a: aa }); }
  rkGlow(x1, y1, 60, 0.18, AO_CE); rkGlow(x0, y0, 40, 0.14, AO_CE2);
  aoCursed(x0, y0, 7, 0.8); aoCursed(x1, y1, 10, 1.1);
  rfx({ k: 'aoaura', x: x1, y: y1, Q, life: 0.55, seed: Math.random() * 9 });   // la energía maldita le envuelve un instante al aparecer
}

// ------------------------------------------------------------------ puñetazo: el aire se comprime delante del puño y revienta en lo que toca
function aoPunchFx(s) {
  if (s._ao) return; s._ao = 1;
  const own = s.o || P, a = s.ang, px = s.x + Math.cos(a) * s.range * 0.7, py = s.y + Math.sin(a) * s.range * 0.7;
  rfx({ k: 'aopress', x: px, y: py, a, life: 0.2, R: s.range * 0.45 });
  let m = 0;
  for (const e of enemies) {
    if (e.dead || m >= 3) continue; const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy); if (d > s.range + e.r) continue;
    let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > 0.8) continue;
    m++; const ix = e.x - Math.cos(a) * e.r * 0.5, iy = e.y - Math.sin(a) * e.r * 0.5;
    rfx({ k: 'aoimpact', x: ix, y: iy, a, life: 0.24, s: e.r + 14 });
    kjDust(e.x + Math.cos(a) * e.r, e.y + Math.sin(a) * e.r, rand(14, 20), 0.5, Math.cos(a) * 160, Math.sin(a) * 160);
    for (let i = 0; i < 3; i++) rkChunk(e.x, e.y, a + rand(-0.7, 0.7), rand(120, 240), '#44403c');
  }
  if (m && own === me) game.shake = Math.max(game.shake, 3);
}

// ------------------------------------------------------------------ el hermano imaginario (Itadori) visto desde arriba
function aoBrother(g, x, y, a, punch, al) {
  const r = 19;
  g.save(); g.globalAlpha = al; g.translate(x, y);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.45; g.drawImage(rkGlowSpr(AO_GOLD), -r * 2.2, -r * 2.2, r * 4.4, r * 4.4);   // brillo de «recuerdo»
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = al;
  g.rotate(a);
  hpoly([[-r * 0.4, -r * 0.75], [-r * 1.35, -r * 0.55], [-r * 1.45, r * 0.55], [-r * 0.4, r * 0.75]], '#b91c1c', '#450a0a', 1.2);   // capucha roja
  for (const s of [-1, 1]) { const ext = s === 1 ? punch * 16 : 0; hell(-2, s * r * 0.88, r * 0.46, r * 0.38, 0, '#111827', '#000', 1.6); hhand(9 + ext, s * r * (0.62 - punch * 0.3 * (s === 1)), SKIN.claro, '#7c4a2d', 4.6); }   // hombros del uniforme y puños
  if (punch > 0.6) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (punch - 0.6) * 2.5; g.drawImage(rkGlowSpr(AO_W), 9 + 16 + 4 - 14, r * 0.62 * (1 - 0.3) - 14, 28, 28); g.globalCompositeOperation = 'source-over'; g.globalAlpha = al; }
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${AO_GOLD},${0.7 * al})`; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r + 3, 0, TAU); g.stroke(); g.globalCompositeOperation = 'source-over';   // contorno de «recuerdo»
  hcirc(0, 0, r, SKIN.claro, '#1c1917', 2);
  g.beginPath(); g.arc(-r * 0.12, 0, r * 0.98, 0.95, TAU - 0.95); g.closePath(); g.fillStyle = '#f4a3b4'; g.fill();   // pelo rosa con raíces oscuras
  g.strokeStyle = '#3f2a2a'; g.lineWidth = 1.4; g.beginPath(); g.arc(-r * 0.12, 0, r * 0.55, 1.6, TAU - 1.6); g.stroke();
  for (let i = -2; i <= 2; i++) { g.fillStyle = '#fbcfe8'; g.beginPath(); g.moveTo(r * 0.55, i * r * 0.22 - 2); g.lineTo(r * 0.88, i * r * 0.22); g.lineTo(r * 0.55, i * r * 0.22 + 2); g.fill(); }   // flequillo de punta
  for (const s of [-1, 1]) { hcirc(r * 0.5, s * r * 0.34, 1.6, '#1c1917'); }
  g.restore();
}

// ------------------------------------------------------------------ vigilancia de lo sincronizado
function aoWatch(Q) {
  const bf = !!Q.bestFriend;
  if (Q._aoW === undefined) { Q._aoW = 1; Q._aoC = Q.aoClapT; Q._aoS = Q.aoSwapT; Q._aoBF = bf; return; }
  if (Q.aoClapT !== Q._aoC) { Q._aoC = Q.aoClapT; if (game.t - Q.aoClapT < 0.3) aoClapFx(Q, Q.aoCX, Q.aoCY); }
  if (Q.aoSwapT !== Q._aoS) { Q._aoS = Q.aoSwapT; if (game.t - Q.aoSwapT < 0.3) aoSwapFx(Q, Q.aoSX0, Q.aoSY0, Q.x, Q.y); }
  if (bf && !Q._aoBF) {   // empieza «Mejor amigo»
    Q._aoBFT = game.t; rkGlow(Q.x, Q.y, 120, 0.4, AO_GOLD); rkRing(Q.x, Q.y, Q.r, 150, 0.5, 5, AO_GOLD, 3);
    rfx({ k: 'aofocus', x: Q.x, y: Q.y, Q, life: 0.8 }); game.flash = Math.max(game.flash || 0, 0.08);
    for (let i = 0; i < 14; i++) { const aa = Math.random() * TAU, v = rand(60, 200); rfx({ k: 'aospark', x: Q.x, y: Q.y, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.1, life: rand(0.6, 1.1), s: rand(4, 8) }); }
  }
  if (!bf && Q._aoBF) {   // se despide el hermano entre destellos
    const bx = Q.x + Math.cos(Q.angle + 1.6) * 34, by = Q.y + Math.sin(Q.angle + 1.6) * 34;
    for (let i = 0; i < 10; i++) { const aa = Math.random() * TAU, v = rand(30, 120); rfx({ k: 'aospark', x: bx, y: by, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v - 30, drag: 0.2, life: rand(0.6, 1), s: rand(3, 7) }); }
    rkGlow(bx, by, 40, 0.4, AO_PINK);
  }
  Q._aoBF = bf;
}

// recuerdo inventado: viñeta dorada, destellos y pétalos (solo en la pantalla de quien hace la ulti)
function aoMemory(Q) {
  const g = ctx, el = game.t - (Q._aoBFT || game.t), left = Q.bestFriend ? Q.bestFriend.t : 0, k = Math.min(1, el / 0.5, left / 0.6);
  if (k <= 0) return;
  g.save();
  const R0 = Math.min(VW, VH) * 0.38, R1 = Math.hypot(VW, VH) * 0.55, gr = g.createRadialGradient(VW / 2, VH / 2, R0, VW / 2, VH / 2, R1);
  gr.addColorStop(0, 'rgba(253,224,171,0)'); gr.addColorStop(1, `rgba(251,191,36,${0.4 * k})`);
  g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
  const t = game.t;
  for (let i = 0; i < 16; i++) {   // pétalos que caen en diagonal
    const sx = ((i * 137.5 + t * 40) % (VW + 80)) - 40, sy = ((i * 89.3 + t * (55 + (i % 4) * 10)) % (VH + 60)) - 30, edge = Math.min(sx, VW - sx, sy, VH - sy);
    if (edge > Math.min(VW, VH) * 0.3) continue;
    g.save(); g.translate(sx, sy); g.rotate(t * 2 + i); g.globalAlpha = 0.75 * k; g.fillStyle = '#fbcfe8'; g.strokeStyle = '#db2777'; g.lineWidth = 0.8;
    g.beginPath(); g.ellipse(0, 0, 5, 2.6, 0, 0, TAU); g.fill(); g.stroke(); g.restore();
  }
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 12; i++) {   // destellos de cuatro puntas por los bordes
    const side = i % 4, u = ((i * 0.618 + t * 0.05) % 1), px = side === 0 ? u * VW : side === 1 ? VW - 26 - (i % 3) * 14 : side === 2 ? u * VW : 26 + (i % 3) * 14, py = side === 0 ? 24 + (i % 3) * 14 : side === 1 ? u * VH : side === 2 ? VH - 26 - (i % 3) * 14 : u * VH;
    const tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7), s = 5 + 6 * tw; g.globalAlpha = k * tw; g.fillStyle = '#fff7d6';
    g.beginPath(); g.moveTo(px, py - s); g.lineTo(px + s * 0.25, py - s * 0.25); g.lineTo(px + s, py); g.lineTo(px + s * 0.25, py + s * 0.25); g.lineTo(px, py + s); g.lineTo(px - s * 0.25, py + s * 0.25); g.lineTo(px - s, py); g.lineTo(px - s * 0.25, py - s * 0.25); g.closePath(); g.fill();
  }
  g.restore();
}

// ------------------------------------------------------------------ capas
function drawAoGround(cx, cy) {
  const g = ctx;
  for (const Q of players) {
    if (Q.dead || !Q.c || Q.c.id !== 'hermano' || !Q.bestFriend) continue;
    const x = Q.x - cx, y = Q.y - cy, t = game.t;   // círculo dorado bajo los pies durante la ulti
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${AO_GOLD},.35)`; g.lineWidth = 2; g.setLineDash([6, 8]); g.lineDashOffset = -t * 30;
    g.beginPath(); g.arc(x, y, Q.r + 20, 0, TAU); g.stroke(); g.setLineDash([]); g.restore();
  }
}
function drawAoAir(cx, cy) {
  const g = ctx;
  for (const Q of players) {
    if (!Q.c || Q.c.id !== 'hermano') continue; aoWatch(Q); if (Q.dead || !Q.bestFriend) continue;
    if (Q === me) aoMemory(Q);
    // el hermano pelea a su lado: se pone en el flanco, mira al enemigo más cercano y pega a ritmo de las palmadas
    let tgt = null, bd = 1e12; for (const e of enemies) { if (e.dead) continue; const q = d2(e.x, e.y, Q.x, Q.y); if (q < bd && q < 260 * 260) { bd = q; tgt = e; } }
    const side = Q.angle + 1.7, bx = Q.x + Math.cos(side) * 44, by = Q.y + Math.sin(side) * 44, ba = tgt ? Math.atan2(tgt.y - by, tgt.x - bx) : Q.angle;
    const el = game.t - (Q._aoBFT || game.t), ph = (el % 0.4) / 0.4, punch = ph < 0.25 ? ph / 0.25 : Math.max(0, 1 - (ph - 0.25) / 0.3);
    const al = Math.min(1, el / 0.3, Q.bestFriend.t / 0.4) * 0.9;
    aoBrother(g, bx - cx, by - cy, ba, punch, al);
  }
  for (const o of RFX) {
    if (o.k.charCodeAt(0) !== 97 || o.k.charCodeAt(1) !== 111) continue;   // solo las «ao…»
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    g.save();
    if (o.k === 'aoclap') {   // dos medias lunas (las manos) que se cierran y estallan en líneas de impacto
      g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter';
      const close = Math.min(1, f * 6), gap = 16 * (1 - close);
      if (close < 1) { g.globalAlpha = 0.9; g.drawImage(rkGlowSpr(AO_CE), -24, -24, 48, 48); g.strokeStyle = `rgb(${AO_CEW})`; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.arc(0, s * (gap + 6), 9, s > 0 ? Math.PI * 1.15 : Math.PI * 0.15, s > 0 ? Math.PI * 1.85 : Math.PI * 0.85); g.stroke(); } }
      else {
        const p = rkOut((f - 1 / 6) / (5 / 6)), al = 1 - p;
        g.globalAlpha = al; g.drawImage(rkGlowSpr(AO_CE), -40, -40, 80, 80); g.drawImage(rkGlowSpr(AO_W), -16, -16, 32, 32);
        g.strokeStyle = `rgb(${AO_CEW})`; g.lineCap = 'round';
        for (let i = 0; i < 14; i++) { const aa = i * TAU / 14 + (i % 2) * 0.1, r0 = 10 + p * 30, r1 = r0 + (i % 2 ? 14 : 26) * (1 - p * 0.5); g.lineWidth = i % 2 ? 1.5 : 2.6; g.beginPath(); g.moveTo(Math.cos(aa) * r0, Math.sin(aa) * r0); g.lineTo(Math.cos(aa) * r1, Math.sin(aa) * r1); g.stroke(); }
        g.globalAlpha = al * 0.8; g.strokeStyle = `rgb(${AO_CE})`; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 8 + p * 40, 0, TAU); g.stroke();
      }
    }
    else if (o.k === 'aoword') {   // «¡PLAS!» en bocadillo de cómic con picos
      const s = rkBack(Math.min(1, f * 5)), al = 1 - Math.max(0, (f - 0.6) / 0.4);
      g.translate(x, y); g.rotate(o.rot); g.scale(s, s); g.globalAlpha = al;
      g.fillStyle = '#0c1a3a'; g.strokeStyle = `rgb(${AO_CE})`; g.lineWidth = 2.5;
      g.beginPath(); for (let i = 0; i < 16; i++) { const aa = i * TAU / 16, rr = i % 2 ? 15 : 24; g.lineTo(Math.cos(aa) * rr * 1.5, Math.sin(aa) * rr); } g.closePath(); g.fill(); g.stroke();
      g.font = '900 15px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.lineWidth = 3; g.strokeStyle = `rgb(${AO_CE2})`; g.strokeText(o.w, 0, 1); g.fillText(o.w, 0, 1);
    }
    else if (o.k === 'aoblink') {   // destello vertical: se cierra donde estaba, se abre donde aparece
      const p = rkOut(f), w = o.out ? 26 * (1 - p) : 26 * Math.sin(Math.PI * Math.min(1, f * 1.4)), h = 46 * (o.out ? 1 - p * 0.4 : 0.6 + 0.4 * p);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75 * (1 - f * 0.6);
      g.drawImage(rkGlowSpr(AO_CE), x - w - 10, y - h, (w + 10) * 2, h * 2);
      g.globalAlpha = (1 - f) * 0.6; g.fillStyle = '#e0f2fe'; g.beginPath(); g.ellipse(x, y, Math.max(0.5, w * 0.22), h * 0.7, 0, 0, TAU); g.fill();   // núcleo fino: no tapa a Todo
      g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.globalAlpha = (1 - f) * 0.8; g.beginPath(); g.moveTo(x - 30 * (1 - f), y); g.lineTo(x + 30 * (1 - f), y); g.stroke();
    }
    else if (o.k === 'aoarc') {   // arco del intercambio: la cabeza viaja y deja una cinta que se apaga
      const x1 = o.x1 - cx, y1 = o.y1 - cy, dx = x1 - x, dy = y1 - y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, bend = Math.min(60, L * 0.3) * o.side;
      const mx = (x + x1) / 2 + nx * bend, my = (y + y1) / 2 + ny * bend, head = rkOut(Math.min(1, f * 2.2)), tail = Math.max(0, (f - 0.35) / 0.65);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      const pt = u => [(1 - u) * (1 - u) * x + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) * (1 - u) * y + 2 * (1 - u) * u * my + u * u * y1];
      for (const [w, col, al] of [[9, `rgb(${AO_CE2})`, 0.45], [5, `rgb(${AO_CE})`, 0.5], [2.2, '#fff', 0.95]]) {
        g.strokeStyle = col; g.lineWidth = w; g.globalAlpha = al * (1 - f * 0.5); g.beginPath();
        for (let i = 0; i <= 18; i++) { const u = tail + (head - tail) * i / 18, [px, py] = pt(u); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
      }
      if (head < 1) { const [hx, hy] = pt(head); g.globalAlpha = 1; g.drawImage(rkGlowSpr(AO_CE), hx - 14, hy - 14, 28, 28); }
    }
    else if (o.k === 'aoghost') {   // la silueta de Todo que se queda donde estaba
      g.globalAlpha = 0.55 * (1 - f); drawHero(o.c, x, y, o.a, { t: 0 });
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * (1 - f); g.drawImage(rkGlowSpr(AO_CE), x - 30, y - 30, 60, 60);
    }
    else if (o.k === 'aoshard') { g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = f < 0.4 ? '#fff' : `rgb(${AO_CE})`; g.fillRect(-5, -1, 10, 2); }
    else if (o.k === 'aoaura') {   // corona de llamas azules alrededor de Todo que sigue al personaje y se apaga
      const qx = o.Q.x - cx, qy = o.Q.y - cy, R = o.Q.r + 6, al = (f < 0.1 ? f / 0.1 : 1 - (f - 0.1) / 0.9);
      g.translate(qx, qy); g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.5 * al; g.drawImage(rkGlowSpr(AO_CE), -R * 2, -R * 2, R * 4, R * 4);
      for (let i = 0; i < 10; i++) {
        const aa = i * TAU / 10 + o.seed, h = (8 + 7 * Math.abs(Math.sin(o.t * 22 + i * 1.7 + o.seed))) * al, bx = Math.cos(aa) * R, by = Math.sin(aa) * R, nx = Math.cos(aa), ny = Math.sin(aa);
        for (const [k, col, a2] of [[1, AO_CE2, 0.7], [0.55, AO_CEW, 0.85]]) {
          g.globalAlpha = a2 * al; g.fillStyle = `rgb(${col})`; g.beginPath();
          g.moveTo(bx - ny * 5 * k, by + nx * 5 * k); g.quadraticCurveTo(bx + nx * h * 0.5, by + ny * h * 0.5, bx + nx * h * (0.6 + 0.4 * k) - ny * 2, by + ny * h * (0.6 + 0.4 * k) + nx * 2); g.quadraticCurveTo(bx + nx * h * 0.4, by + ny * h * 0.4, bx + ny * 5 * k, by - nx * 5 * k); g.fill();
        }
      }
    }
    else if (o.k === 'aowisp') {   // lengua de energía maldita: llama azul que se estira hacia fuera, ondula y se apaga
      const L = o.L * (0.45 + 0.75 * Math.min(1, f * 5)) * (1 - f * 0.35), w = o.W * (1 - f * 0.7), wob = Math.sin(o.t * 38 + o.seed) * 3.5, fl = 0.8 + 0.2 * Math.sin(o.t * 60 + o.seed * 3);
      const tongue = (k, dx) => { g.beginPath(); g.moveTo(-L * 0.3 + dx, 0); g.quadraticCurveTo(L * 0.25, -w * k, L * (0.55 + 0.45 * k * 0.6), wob * k); g.quadraticCurveTo(L * 0.25, w * k, -L * 0.3 + dx, 0); g.fill(); };
      g.translate(x, y); g.rotate(o.a);
      g.globalAlpha = 0.55 * (1 - f); g.fillStyle = '#07112b'; tongue(1.35, -2);   // borde oscuro, como el trazo del anime
      g.globalCompositeOperation = 'lighter';
      for (const [k, col, al] of [[1.15, AO_CE2, 0.75], [0.8, AO_CE, 0.9], [0.38, AO_CEW, 1]]) { g.globalAlpha = al * (1 - f) * fl; g.fillStyle = `rgb(${col})`; tongue(k, 0); }
    }
    else if (o.k === 'aopress') {   // aire comprimido delante del puño
      const p = rkOut(f); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 * (1 - f);
      g.strokeStyle = '#f8fafc'; g.lineWidth = 3 * (1 - f) + 1; g.beginPath(); g.arc(-o.R * 0.6, 0, o.R * (0.6 + 0.5 * p), -0.7, 0.7); g.stroke();
      g.globalAlpha = 0.3 * (1 - f); g.lineWidth = 1.2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-o.R * 0.9, s * 8); g.lineTo(-o.R * 0.3 + p * 10, s * 6); g.stroke(); }
    }
    else if (o.k === 'aoimpact') {   // estrella de impacto: líneas blancas y destello
      const p = rkOut(f); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f;
      g.drawImage(rkGlowSpr(AO_W), -o.s * 0.7, -o.s * 0.7, o.s * 1.4, o.s * 1.4);
      g.strokeStyle = '#fff'; g.lineCap = 'round';
      for (let i = 0; i < 8; i++) { const aa = i * TAU / 8 + 0.2, r0 = o.s * 0.25 + p * 6, r1 = r0 + (i % 2 ? 0.35 : 0.6) * o.s * (1 - p * 0.4); g.lineWidth = i % 2 ? 1.4 : 2.4; g.beginPath(); g.moveTo(Math.cos(aa) * r0, Math.sin(aa) * r0); g.lineTo(Math.cos(aa) * r1, Math.sin(aa) * r1); g.stroke(); }
    }
    else if (o.k === 'aofocus') {   // líneas de manga hacia Todo al empezar la ulti
      const Q = o.Q, qx = Q.x - cx, qy = Q.y - cy, al = f < 0.15 ? f / 0.15 : 1 - (f - 0.15) / 0.85;
      g.globalAlpha = 0.5 * al; g.strokeStyle = '#1c1917'; g.lineCap = 'round';
      for (let i = 0; i < 40; i++) { const aa = i * TAU / 40 + (i * 7 % 5) * 0.02, r0 = 90 + (i * 13 % 7) * 12, r1 = Math.max(VW, VH); g.lineWidth = 1 + (i % 3); g.beginPath(); g.moveTo(qx + Math.cos(aa) * r0, qy + Math.sin(aa) * r0); g.lineTo(qx + Math.cos(aa) * r1, qy + Math.sin(aa) * r1); g.stroke(); }
    }
    else if (o.k === 'aospark') {   // destello de cuatro puntas
      const s = o.s * (1 - f * 0.5); g.translate(x, y); g.rotate(f * 3); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = '#fff7d6';
      g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.25, -s * 0.25); g.lineTo(s, 0); g.lineTo(s * 0.25, s * 0.25); g.lineTo(0, s); g.lineTo(-s * 0.25, s * 0.25); g.lineTo(-s, 0); g.lineTo(-s * 0.25, -s * 0.25); g.closePath(); g.fill();
    }
    g.restore();
  }
}
