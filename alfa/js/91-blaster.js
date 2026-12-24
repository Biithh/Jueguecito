'use strict';
// =============================================================== Speed Blaster: combos eléctricos, Blitz y Overdrive
// Estética: velocista con casco de visor azul. Cada golpe deja rayos azules y siluetas residuales; la patada giratoria es
// un torbellino de luz; el remate revienta con chispazos; el Blitz salta de mob en mob dejando un zigzag de rayo y copias
// del corredor; el Overdrive le rodea de electricidad con una estela de siluetas, y encima siempre está el contador de
// combo, que crece y cambia de color. Lo persistente sale de lo sincronizado (tajos, P.combo, P.overdrive). Prefijo `bz`.

const BZ_BLUE = '56,189,248', BZ_ICE = '186,230,253', BZ_W = '255,255,255', BZ_PURP = '240,171,252', BZ_GOLD = '253,224,71';
const bzTier = c => c >= 100 ? BZ_GOLD : c >= 50 ? BZ_PURP : c >= 25 ? '125,211,252' : BZ_BLUE;

// silueta residual del corredor (casco negro con visor azul), vista desde arriba
const bzSil = new Map();
function bzGhost(g, x, y, a, s, al, rgb, id = 'blaster') {   // el propio corredor hecho de luz: conserva su volumen, con el canto encendido y un arrastre corto detrás
  let c = bzSil.get(id + rgb);
  if (!c) {
    const S = 168, nu = () => { const k = document.createElement('canvas'); k.width = k.height = S; return k; }, av = nu(), q0 = av.getContext('2d'); q0.scale(2, 2);
    withCtx(q0, () => drawAvatar(charById(id), 42, 42, 0, { t: game.t, scale: VIS_SCALE, noShadow: true, moving: true }));
    c = nu(); const q = c.getContext('2d'); q.drawImage(av, 0, 0);
    q.globalCompositeOperation = 'color'; q.fillStyle = `rgb(${rgb})`; q.fillRect(0, 0, S, S);
    q.globalCompositeOperation = 'screen'; q.globalAlpha = 0.34; q.fillRect(0, 0, S, S); q.globalAlpha = 1;
    const bo = nu(), b = bo.getContext('2d'); b.fillStyle = '#eaf8ff'; b.fillRect(0, 0, S, S); b.globalCompositeOperation = 'destination-in'; b.drawImage(av, 0, 0); b.globalCompositeOperation = 'destination-out'; b.drawImage(av, 4, 4, S - 8, S - 8);   // canto
    q.globalAlpha = 0.8; q.drawImage(bo, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; q.drawImage(av, 0, 0); bzSil.set(id + rgb, c);
  }
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  if (OPT.fx !== 'bajo') { g.globalAlpha = al * 0.2; g.drawImage(c, -42 - 17, -40, 84, 80); }
  g.globalAlpha = al; g.drawImage(c, -42, -42, 84, 84); g.restore(); g.globalAlpha = 1;
}
function bzZig(g, x0, y0, x1, y1, seed, amp) {   // zigzag de rayo repetible
  const P = efRayoPts(x0, y0, x1, y1, seed, amp * 2); g.lineJoin = 'round'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
}

// ---------------------------------------------------------------- golpes: puños con rayos, patada en torbellino
function bzSlashFx(s, x, y, f) {
  const g = ctx, Q = s.o || P, R = s.range, a = s.ang, fl = s.flip || 1, rgb = bzTier(Q.combo || 0), seed = Math.floor(s.x * 0.3 + s.y * 0.7);
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (s.style === 'kick') {   // patada giratoria: pierna azul que barre la vuelta entera con estela de luz
    const ang = a + rkOut(f) * TAU, L = R;
    g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) { g.globalAlpha = (1 - f) * (0.55 - k * 0.15); g.strokeStyle = k ? `rgb(${rgb})` : '#fff'; g.lineWidth = 16 - k * 4; g.beginPath(); g.arc(x, y, L * (0.82 - k * 0.12), ang - 1.6 + k * 0.2, ang); g.stroke(); }
    g.globalAlpha = (1 - f) * 0.8; g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 2; bzZig(g, x + Math.cos(ang - 1.2) * L * 0.9, y + Math.sin(ang - 1.2) * L * 0.9, x + Math.cos(ang) * L * 0.95, y + Math.sin(ang) * L * 0.95, seed + Math.floor(f * 12), 8); g.stroke();
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    const fx2 = x + Math.cos(ang) * L * 0.85, fy2 = y + Math.sin(ang) * L * 0.85;
    g.strokeStyle = '#020617'; g.lineWidth = 12; g.beginPath(); g.moveTo(x, y); g.lineTo(fx2, fy2); g.stroke(); g.strokeStyle = '#0284c7'; g.lineWidth = 9; g.stroke();
    g.strokeStyle = '#f8fafc'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + Math.cos(ang) * L * 0.3, y + Math.sin(ang) * L * 0.3); g.lineTo(x + Math.cos(ang) * L * 0.6, y + Math.sin(ang) * L * 0.6); g.stroke();   // raya blanca del traje
    hell(fx2, fy2, 8, 6, ang, '#f8fafc', '#0f172a', 1.5);
  } else {   // puñetazo: brazo que sale disparado con estela de luz y estrella eléctrica al llegar
    g.translate(x, y); g.rotate(a); const ext = f < 0.3 ? rkOut(f / 0.3) : 1 - (f - 0.3) / 0.7, L = R * 0.85 * ext + 10, oy = 7 * fl;
    g.globalCompositeOperation = 'lighter';
    for (let k = 1; k <= 3; k++) { g.globalAlpha = (1 - f) * 0.3; g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 12 - k * 2; g.beginPath(); g.moveTo(L * (0.2 + k * 0.1), oy * (1 - k * 0.15)); g.lineTo(L - k * 10, oy * 0.4); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.strokeStyle = '#0284c7'; g.lineWidth = 6.5; g.beginPath(); g.moveTo(5, oy); g.lineTo(L, oy * 0.4); g.stroke(); hcirc(L + 2, oy * 0.4, 6, '#f8fafc', '#0284c7', 1.5);
    if (f > 0.2 && f < 0.7) { const q = (f - 0.2) / 0.5; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - q; g.drawImage(rkGlowSpr(rgb), R * 0.85 - 22, oy * 0.4 - 22, 44, 44);
      g.strokeStyle = '#fff'; g.lineWidth = 1.6; for (let k = 0; k < 4; k++) { const aa = k * TAU / 4 + seed; bzZig(g, R * 0.85, oy * 0.4, R * 0.85 + Math.cos(aa) * (14 + q * 16), oy * 0.4 + Math.sin(aa) * (14 + q * 16), seed + k, 4); g.stroke(); } }
  }
  g.restore();
  return true;
}
function bzFinisherFx(x, y, a, rgb) {   // remate: chispazos en abanico, onda y chispas
  rkGlow(x, y, 60, 0.18, rgb); rkRing(x, y, 8, 80, 0.3, 4, rgb); rkRing(x, y, 4, 50, 0.22, 2, BZ_W);
  for (let i = 0; i < 5; i++) { const aa = a + rand(-1, 1); rkBolt(x, y, x + Math.cos(aa) * rand(50, 90), y + Math.sin(aa) * rand(50, 90), 0.12, BZ_ICE); }
  for (let i = 0; i < 8; i++) { const aa = a + rand(-1.2, 1.2), v = rand(160, 320); rfx({ k: 'bzmote', x, y, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.05, life: rand(0.2, 0.35), rgb }); }
}

// ---------------------------------------------------------------- Blitz: saltos de mob en mob
function bzBlitzFx(pts) {   // pts = [[x,y], …] del recorrido
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], d = i * 0.035;
    rfx({ k: 'bzline', x: x0, y: y0, x1, y1, life: 0.35 + d, d, seed: Math.random() * 100 });
    const n = clamp(Math.round(Math.hypot(x1 - x0, y1 - y0) / 62) - 1, 1, 4); for (let k = 1; k <= n; k++) { const f = k / (n + 1); rfx({ k: 'bzghost', x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, a: Math.atan2(y1 - y0, x1 - x0), life: 0.4 + d, d }); }
    rfx({ k: 'bzhit', x: x1, y: y1, life: 0.3 + d, d });
  }
}

// ---------------------------------------------------------------- Overdrive y contador de combo
function bzWatch(Q) {
  const od = Q.overdrive > 0;
  if (Q._bzOd === undefined) { Q._bzOd = od; Q._bzC = Q.combo || 0; return; }
  if (od && !Q._bzOd) {   // empieza el Overdrive
    rkGlow(Q.x, Q.y, 160, 0.35, BZ_BLUE); rkRing(Q.x, Q.y, 10, 240, 0.5, 6, BZ_BLUE); rkRing(Q.x, Q.y, 10, 170, 0.4, 3, BZ_W);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + rand(-0.2, 0.2); rkBolt(Q.x, Q.y, Q.x + Math.cos(a) * rand(90, 150), Q.y + Math.sin(a) * rand(90, 150), 0.2, BZ_ICE); }
    rfx({ k: 'bzword', x: Q.x, y: Q.y - 60, life: 1, w: 'OVERDRIVE' });
  }
  if (!od && Q._bzOd) {   // final: estallido del combo
    rkGlow(Q.x, Q.y, 260, 0.4, bzTier(Q.combo || 0)); rfx({ k: 'bzfinal', x: Q.x, y: Q.y, life: 0.7, rgb: bzTier(Q.combo || 0) });
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; rkBolt(Q.x + Math.cos(a) * 30, Q.y + Math.sin(a) * 30, Q.x + Math.cos(a) * rand(200, 320), Q.y + Math.sin(a) * rand(200, 320), 0.25, BZ_ICE); }
  }
  const c = Q.combo || 0; if (c > Q._bzC) Q._bzPop = game.t; Q._bzC = c;
  Q._bzOd = od;
}
function bzOverdriveFx(Q, cx, cy, layer) {
  const g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t, rgb = bzTier(Q.combo || 0);
  g.save(); g.globalCompositeOperation = 'lighter';
  if (layer === 0) {   // estela de siluetas y halo
    g.globalAlpha = 0.45 + 0.1 * Math.sin(t * 20); g.drawImage(rkGlowSpr(rgb), x - 50, y - 50, 100, 100);
    const H = Q._bzTrail || []; for (let i = 0; i < H.length; i++) bzGhost(g, H[i][0] - cx, H[i][1] - cy, H[i][2], 1, 0.4 * (1 - i / H.length), rgb);
  } else {
    if (Math.random() < 0.35) { const a = Math.random() * TAU; rkBolt(Q.x + Math.cos(a) * 14, Q.y + Math.sin(a) * 14, Q.x + Math.cos(a + 0.6) * 34, Q.y + Math.sin(a + 0.6) * 34, 0.06, BZ_ICE); }
    g.globalAlpha = 0.7; g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 24 + 2 * Math.sin(t * 30), t * 8, t * 8 + 1.6); g.stroke(); g.beginPath(); g.arc(x, y, 24, t * 8 + Math.PI, t * 8 + Math.PI + 1.6); g.stroke();
  }
  g.restore(); g.globalAlpha = 1;
  if (layer === 1 && (!Q._bzTT || t - Q._bzTT > 0.04)) { Q._bzTT = t; const H = Q._bzTrail || (Q._bzTrail = []); H.unshift([Q.x, Q.y, Q.angle]); if (H.length > 6) H.length = 6; }
}
function bzCombo(Q, cx, cy) {   // contador encima del jugador: crece al subir y cambia de color por tramos
  const c = Q.combo || 0; if (c < 3) return;
  const g = ctx, x = Q.x - cx, y = Q.y - cy - 44, pop = Math.max(0, 1 - (game.t - (Q._bzPop || -9)) / 0.18), rgb = bzTier(c), s = 1 + pop * 0.35 + Math.min(0.4, c / 250);
  g.save(); g.translate(x, y); g.scale(s, s); g.textAlign = 'center'; g.font = '900 15px Segoe UI, sans-serif';
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.4 * pop; g.drawImage(rkGlowSpr(rgb), -30, -22, 60, 34); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.lineWidth = 4; g.strokeStyle = '#020617'; g.strokeText('×' + c, 0, 0); g.fillStyle = pop > 0.5 ? '#fff' : `rgb(${rgb})`; g.fillText('×' + c, 0, 0);
  const tl = Q.comboT > 0 ? Math.min(1, Q.comboT / (Q.comboTime || 1.2)) : 0; if (!Q.comboKeep && tl > 0) { g.fillStyle = 'rgba(2,6,23,.7)'; g.fillRect(-16, 4, 32, 3); g.fillStyle = `rgb(${rgb})`; g.fillRect(-16, 4, 32 * tl, 3); }   // tiempo que le queda al combo
  g.restore();
}

// ---------------------------------------------------------------- capas
function drawBzGround(cx, cy) {
  for (const Q of players) if (!Q.dead && Q.c && Q.c.id === 'blaster' && Q.overdrive > 0) bzOverdriveFx(Q, cx, cy, 0);
}
function drawBzAir(cx, cy) {
  const g = ctx;
  for (const Q of players) if (Q.c && Q.c.id === 'blaster') { bzWatch(Q); if (Q.dead) continue; if (Q.overdrive > 0) bzOverdriveFx(Q, cx, cy, 1); bzCombo(Q, cx, cy); }
  for (const o of RFX) {
    if (o.k.charCodeAt(0) !== 98 || o.k.charCodeAt(1) !== 122) continue;   // solo las «bz…»
    if (o.d && o.t < o.d) continue;
    const f = (o.t - (o.d || 0)) / (o.life - (o.d || 0)), x = o.x - cx, y = o.y - cy;
    g.globalCompositeOperation = 'lighter';
    if (o.k === 'bzmote') { g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(o.rgb), x - 5, y - 5, 10, 10); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, 2, 2); }
    else if (o.k === 'bzline') { const x1 = o.x1 - cx, y1 = o.y1 - cy; g.lineCap = 'round'; g.globalAlpha = (1 - f) * 0.5; g.strokeStyle = `rgb(${BZ_BLUE})`; g.lineWidth = 7; bzZig(g, x, y, x1, y1, o.seed + Math.floor(o.t * 30), 10); g.stroke(); g.globalAlpha = 1 - f; g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
    else if (o.k === 'bzghost') { g.globalCompositeOperation = 'source-over'; bzGhost(g, x, y, o.a, 1, 0.85 * (1 - f) * (1 - f * 0.4), BZ_BLUE); }
    else if (o.k === 'bzhit') { const p = rkOut(f); g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(BZ_ICE), x - 24, y - 24, 48, 48); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.3, r0 = 6 + p * 10, r1 = 14 + p * 22; g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); } g.stroke(); }
    else if (o.k === 'bzfinal') { const p = rkOut(f), R = 40 + 300 * p; const hx = '#' + o.rgb.split(',').map(v => (+v).toString(16).padStart(2, '0')).join(''); efOnda(g, x, y, R, f, hx, 1 - f, OPT.fx === 'bajo'); efOnda(g, x, y, R * 0.7, Math.min(0.99, f * 1.2), '#eaf7ff', (1 - f) * 0.7, OPT.fx === 'bajo'); }
    else if (o.k === 'bzword') { g.globalCompositeOperation = 'source-over'; const s = rkBack(Math.min(1, f * 4)); g.save(); g.translate(x, y - f * 16); g.scale(s, s); g.globalAlpha = 1 - Math.max(0, (f - 0.6) / 0.4); g.font = 'italic 900 20px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#020617'; g.strokeText(o.w, 0, 0); g.fillStyle = '#7dd3fc'; g.fillText(o.w, 0, 0); g.restore(); }
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
