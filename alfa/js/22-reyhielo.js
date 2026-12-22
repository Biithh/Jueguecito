'use strict';
// =============================================================== Rey Hielo: pasiva «Frío acumulado» y ulti «Tormenta de Rabia Helada»
// Pensado para la cámara cenital: todo lo que «sube» se dibuja desplazado hacia arriba con su sombra en el suelo.

function srnd(seed, i) { const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); }   // aleatorio repetible (igual en todos los ordenadores)
const eOut3 = p => 1 - Math.pow(1 - p, 3), eBack = p => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };

// =============================================================== motor de efectos de hielo (solo visual: corre igual en el anfitrión y en los invitados)
const IFX = [], IFX_MAX = 380; let ifxLast = -1;
const ISPR = {};   // imágenes pre-dibujadas (degradados caros hechos una sola vez)
function spr(key, size, paint) { if (ISPR[key]) return ISPR[key]; const c = document.createElement('canvas'); c.width = c.height = size; paint(c.getContext('2d'), size); return ISPR[key] = c; }
const sprGlow = () => spr('glow', 128, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(165,225,255,.65)'); gr.addColorStop(1, 'rgba(56,189,248,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); });
const sprSmoke = () => spr('smoke', 96, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(226,232,240,.9)'); gr.addColorStop(0.55, 'rgba(148,163,184,.45)'); gr.addColorStop(1, 'rgba(100,116,139,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); });
const sprDark = () => spr('dark', 256, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, S * 0.025, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(4,12,32,.66)'); gr.addColorStop(0.72, 'rgba(14,40,90,.5)'); gr.addColorStop(0.9, 'rgba(10,25,60,.32)'); gr.addColorStop(1, 'rgba(14,40,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); });
const sprSoft = () => spr('soft', 96, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(240,249,255,.95)'); gr.addColorStop(0.55, 'rgba(224,242,254,.45)'); gr.addColorStop(1, 'rgba(186,230,253,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); });
function sprCube(r) {   // el cubo de hielo entero (halo, sombra, cuerpo, cantos y borde) para un tamaño de mob
  const s = Math.round(r) + 8, M = s * 2 + 4, S = (s + M) * 2;
  return spr('cube' + s, S, (g) => {
    g.translate(S / 2, S / 2);
    const gw = g.createRadialGradient(0, 0, s * 0.6, 0, 0, s * 1.9); gw.addColorStop(0, 'rgba(125,211,252,.28)'); gw.addColorStop(1, 'rgba(125,211,252,0)'); g.fillStyle = gw; g.beginPath(); g.arc(0, 0, s * 1.9, 0, TAU); g.fill();
    g.fillStyle = 'rgba(8,47,73,.4)'; g.beginPath(); g.ellipse(5, s * 0.9, s * 1.1, s * 0.38, 0, 0, TAU); g.fill();
    const rr = (x, y, w, h, ra) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, ra); else g.rect(x, y, w, h); };
    const gr = g.createLinearGradient(-s, -s, s, s); gr.addColorStop(0, 'rgba(240,249,255,.55)'); gr.addColorStop(0.5, 'rgba(125,211,252,.32)'); gr.addColorStop(1, 'rgba(14,116,144,.55)'); g.fillStyle = gr; rr(-s, -s, s * 2, s * 2, 5); g.fill();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(-s + 2, -s + 2); g.lineTo(s - 2, -s + 2); g.lineTo(s - 8, -s + 8); g.lineTo(-s + 8, -s + 8); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(-s + 2, -s + 2); g.lineTo(-s + 8, -s + 8); g.lineTo(-s + 8, s - 8); g.lineTo(-s + 2, s - 2); g.closePath(); g.fill();
    g.fillStyle = 'rgba(12,74,110,.38)'; g.beginPath(); g.moveTo(s - 2, -s + 2); g.lineTo(s - 2, s - 2); g.lineTo(-s + 2, s - 2); g.lineTo(-s + 8, s - 8); g.lineTo(s - 8, s - 8); g.lineTo(s - 8, -s + 8); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(240,249,255,.95)'; g.lineWidth = 2; rr(-s, -s, s * 2, s * 2, 5); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-s * 0.5, s * 0.1); g.lineTo(-s * 0.1, -s * 0.4); g.moveTo(s * 0.2, s * 0.5); g.lineTo(s * 0.5, s * 0.2); g.stroke();   // vetas de escarcha
  });
}
function ifx(o) { if (IFX.length >= (OPT.fx === 'bajo' ? 160 : IFX_MAX)) IFX.shift(); o.t = 0; IFX.push(o); return o; }
const ICE_COLS = [['#f0f9ff', '#7dd3fc'], ['#e0f2fe', '#38bdf8'], ['#bae6fd', '#0284c7'], ['#ffffff', '#93c5fd']];
function shardShape(n) { const pts = []; for (let j = 0; j < n; j++) { const a = j / n * TAU + rand(-0.35, 0.35), d = rand(0.45, 1); pts.push([Math.cos(a) * d, Math.sin(a) * d * rand(0.4, 1)]); } return pts; }
function iceShards(x, y, n, o) {   // trozos de hielo que saltan, giran, caen con su sombra y rebotan
  o = o || {}; if (OPT.fx === 'bajo') n = Math.ceil(n / 2);
  for (let k = 0; k < n; k++) {
    const a = (o.a !== undefined ? o.a + rand(-o.spread || -1, o.spread || 1) : Math.random() * TAU), sp = rand(o.sp0 || 70, o.sp1 || 240), c = ICE_COLS[k % ICE_COLS.length];
    ifx({ k: 'shard', x: x + Math.cos(a) * (o.r0 || 0), y: y + Math.sin(a) * (o.r0 || 0), z: o.z || 4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rand(o.vz0 || 140, o.vz1 || 360), rot: Math.random() * TAU, vr: rand(-14, 14), s: rand(o.s0 || 3, o.s1 || 7), pts: shardShape(3 + (k % 3)), c1: c[0], c2: c[1], life: rand(o.l0 || 0.9, o.l1 || 1.4), b: 0 });
  }
}
function iceRing(x, y, r0, r1, life, w, col, ease) { ifx({ k: 'ring', x, y, r0, r1, life, w, col, ease: ease || 3 }); }
function iceGlow(x, y, r, life, c0, c1) { ifx({ k: 'glow', x, y, r, life, c0: c0 || '255,255,255', c1: c1 || '125,211,252' }); }
function iceSparks(x, y, n, len, sp) { for (let k = 0; k < n; k++) { const a = k / n * TAU + rand(-0.2, 0.2); ifx({ k: 'spark', x, y, a, len: len * rand(0.6, 1.2), sp: sp * rand(0.6, 1.2), life: rand(0.18, 0.3) }); } }
function icePuff(x, y, r, life, z, vz, col) { ifx({ k: 'puff', x, y, r, life, z: z || 0, vz: vz || 0, col: col || '240,249,255' }); }
function ifxTick() {
  const now = game.t; if (ifxLast < 0 || now < ifxLast - 0.5) { ifxLast = now; if (now < 0.1) IFX.length = 0; return; }
  const dt = Math.min(0.05, now - ifxLast); ifxLast = now; if (dt <= 0) return;
  for (let i = IFX.length - 1; i >= 0; i--) {
    const o = IFX[i]; o.t += dt;
    if (o.k === 'crystal' && !o.broke && o.t >= o.brk) { o.broke = true; crystalBreak(o); }
    if (o.t >= o.life) { IFX[i] = IFX[IFX.length - 1]; IFX.pop(); continue; }
    if (o.k === 'shard' || o.k === 'flake') {
      o.x += o.vx * dt; o.y += o.vy * dt; o.rot += (o.vr || 0) * dt;
      if (o.k === 'flake') { o.z = Math.max(0, o.z + o.vz * dt); o.vx += Math.sin(now * 3 + o.ph) * 30 * dt; continue; }
      o.vz -= 980 * dt; o.z += o.vz * dt;
      if (o.z <= 0) { o.z = 0; if (o.b < 1 && o.vz < -90) { o.vz = -o.vz * 0.32; o.vx *= 0.45; o.vy *= 0.45; o.vr *= 0.5; o.b++; } else { o.vz = 0; o.vx *= 0.8; o.vy *= 0.8; o.vr *= 0.7; } }
    } else if (o.k === 'puff') o.z += o.vz * dt;
  }
}
function drawIceFxGround(cx, cy) {   // sombras de lo que vuela, ondas en el suelo y cristales clavados
  ifxTick(); if (!IFX.length) return;
  ctx.save();
  for (const o of IFX) {
    const x = o.x - cx, y = o.y - cy; if (x < -200 || y < -200 || x > VW + 200 || y > VH + 200) continue;
    const f = o.t / o.life;
    if (o.k === 'shard' && o.z > 0.5 && o.s > 2.4) { const k = Math.max(0.25, 1 - o.z / 160); ctx.globalAlpha = 0.32 * k * Math.min(1, (o.life - o.t) * 3); ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.ellipse(x + 2, y + 2, o.s * k, o.s * 0.5 * k, 0, 0, TAU); ctx.fill(); }
    else if (o.k === 'ring') { const p = 1 - Math.pow(1 - f, o.ease), r = o.r0 + (o.r1 - o.r0) * p; ctx.globalAlpha = (1 - f) * (1 - f); ctx.strokeStyle = o.col; ctx.lineWidth = o.w * (1 - f * 0.6); if (r > 14 && !zones.some(q => q.type === 'ragestorm') && efOnda(ctx, x, y, r, 0.15 + f * 0.7, '#9adcff', (1 - f) * 0.9, true)) { ctx.globalAlpha = 1; continue; } circle(x, y, r); ctx.stroke(); }
    else if (o.k === 'crystal') drawCrystal(o, x, y);
    else if (o.k === 'decal') { ctx.globalAlpha = 0.6 * (1 - f); ctx.drawImage(sprSoft(), x - o.R, y - o.R, o.R * 2, o.R * 2); }
    else if (o.k === 'pellet') { ctx.globalAlpha = Math.min(1, (o.life - o.t) * 2); ctx.fillStyle = '#e0f2fe'; circle(x, y, o.s); ctx.fill(); ctx.fillStyle = '#7dd3fc'; circle(x + o.s * 0.3, y + o.s * 0.3, o.s * 0.5); ctx.fill(); ctx.fillStyle = '#fff'; circle(x - o.s * 0.35, y - o.s * 0.35, o.s * 0.3); ctx.fill(); }   // bolitas de granizo en el suelo
  }
  ctx.restore();
}
function setLocal(B, x, y, rot, s) { const c = Math.cos(rot) * s, n = Math.sin(rot) * s; ctx.setTransform(B.a * c + B.c * n, B.b * c + B.d * n, -B.a * n + B.c * c, -B.b * n + B.d * c, B.a * x + B.c * y + B.e, B.b * x + B.d * y + B.f); }
function drawIceFxAir(cx, cy, force) {   // trozos en el aire, polvo de nieve, chispas y destellos
  if (!IFX.length) return;
  if (!force && zones.some(q => q.type === 'ragestorm')) return;   // con tormenta se dibuja por encima de la nube
  ctx.save(); const B = ctx.getTransform();
  for (const o of IFX) {
    const x = o.x - cx, y = o.y - cy; if (x < -200 || y < -260 || x > VW + 200 || y > VH + 200) continue;
    const f = o.t / o.life, fade = Math.min(1, (o.life - o.t) * 3.5);
    if (o.k === 'shard') {
      ctx.globalAlpha = fade; setLocal(B, x, y - o.z, o.rot, o.s);
      ctx.beginPath(); const p = o.pts; ctx.moveTo(p[0][0], p[0][1]); for (let j = 1; j < p.length; j++) ctx.lineTo(p[j][0], p[j][1]); ctx.closePath(); ctx.fillStyle = o.c1; ctx.fill(); ctx.lineWidth = 1.6 / o.s; ctx.strokeStyle = o.c2; ctx.stroke();
      ctx.setTransform(B);
    } else if (o.k === 'puff') { ctx.globalAlpha = 0.85 * (1 - f); const rr = o.r * (0.5 + 0.8 * eOut3(f)); ctx.drawImage(o.col === '240,249,255' ? sprSoft() : sprSmoke(), x - rr, y - o.z - rr, rr * 2, rr * 2); }
    else if (o.k === 'flake') { ctx.globalAlpha = 0.9 * fade; ctx.fillStyle = '#f8fafc'; circle(x, y - o.z, o.s); ctx.fill(); }
    else if (o.k === 'spark') { const d = o.sp * o.t; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - f; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x + Math.cos(o.a) * d, y + Math.sin(o.a) * d); ctx.lineTo(x + Math.cos(o.a) * (d + o.len * (1 - f)), y + Math.sin(o.a) * (d + o.len * (1 - f))); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'glow') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.pow(1 - f, 2); ctx.drawImage(o.c0 === o.c1 ? sprSoft() : sprGlow(), x - o.r, y - o.r, o.r * 2, o.r * 2); ctx.globalCompositeOperation = 'source-over'; }
  }
  ctx.restore();
}
// cristal de hielo con picos que deja cada rayo: crece de golpe, brilla, se agrieta y estalla
function iceCrystal(x, y, seed, big) {
  const sp = []; const n = big ? 9 : 7; for (let i = 0; i < n; i++) sp.push({ a: i / n * TAU + srnd(seed, i) * 0.5, L: (big ? 26 : 16) + srnd(seed + 3, i) * (big ? 26 : 14), w: 5 + srnd(seed + 5, i) * 4 });
  return ifx({ k: 'crystal', x, y, sp, life: 1.55, brk: 1.25, seed });
}
function drawCrystal(o, x, y) {
  const g = Math.min(1, o.t / 0.12), sc = o.t < 0.12 ? eBack(g) : 1, crack = clamp((o.t - 0.85) / 0.4, 0, 1);
  if (o.broke) return;
  const jx = crack > 0.6 ? Math.sin(o.t * 90) * 1.2 : 0;
  ctx.globalAlpha = 0.4; ctx.fillStyle = '#020617';
  for (const s of o.sp) { ctx.beginPath(); ctx.moveTo(x + 4, y + 5); ctx.lineTo(x + 4 + Math.cos(s.a - 0.15) * s.L * sc * 0.6, y + 5 + Math.sin(s.a - 0.15) * s.L * sc * 0.45); ctx.lineTo(x + 4 + Math.cos(s.a) * s.L * sc, y + 5 + Math.sin(s.a) * s.L * sc * 0.7); ctx.fill(); }
  ctx.globalAlpha = 1;
  for (const s of o.sp) {   // cada pico con una cara clara y otra oscura: parece que sale del suelo
    const tx = x + jx + Math.cos(s.a) * s.L * sc, ty = y + Math.sin(s.a) * s.L * sc - 10 * sc, bx1 = x + jx + Math.cos(s.a - 1.57) * s.w * 0.5 * sc, by1 = y + Math.sin(s.a - 1.57) * s.w * 0.5 * sc, bx2 = x + jx + Math.cos(s.a + 1.57) * s.w * 0.5 * sc, by2 = y + Math.sin(s.a + 1.57) * s.w * 0.5 * sc, mx = x + jx, my = y - 6 * sc;
    ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.moveTo(bx1, by1); ctx.lineTo(tx, ty); ctx.lineTo(mx, my); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.moveTo(bx2, by2); ctx.lineTo(tx, ty); ctx.lineTo(mx, my); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#0c4a6e'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(bx1, by1); ctx.lineTo(tx, ty); ctx.lineTo(bx2, by2); ctx.stroke();
  }
  ctx.fillStyle = '#ffffff'; circle(x + jx, y - 6 * sc, 5 * sc); ctx.fill();
  const gl = (o.t * 1.6) % 1; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 * (1 - gl); ctx.fillStyle = '#e0f2fe'; circle(x + jx + Math.cos(o.seed) * 10, y - 8, 3 + gl * 10); ctx.fill(); ctx.restore();   // destello que recorre el cristal
  if (crack > 0) { ctx.strokeStyle = `rgba(255,255,255,${0.6 + 0.4 * crack})`; ctx.lineWidth = 1.3; ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = srnd(o.seed + 9, i) * TAU, L = 22 * crack; ctx.moveTo(x + jx, y - 6); ctx.lineTo(x + jx + Math.cos(a) * L * 0.5 + 3, y - 6 + Math.sin(a) * L * 0.5); ctx.lineTo(x + jx + Math.cos(a) * L, y - 6 + Math.sin(a) * L); } ctx.stroke(); }
}
function crystalBreak(o) { iceShards(o.x, o.y, 8, { sp0: 60, sp1: 200, vz0: 120, vz1: 280, s0: 3, s1: 7, z: 10 }); icePuff(o.x, o.y, 34, 0.5); iceRing(o.x, o.y, 6, 46, 0.35, 3, 'rgba(224,242,254,.9)'); }

// =============================================================== pasiva: cargas de frío en los mobs
const FC_MAX = 8, FC_SLOW = 0.075, FC_WAIT = 1.5, FC_STEP = 0.5;   // máximo de cargas, freno por carga, espera antes de perderlas y ritmo al perderlas
function addFrost(e, n, O) {   // suma cargas; al llegar al máximo, cubo de hielo
  if (!e || e.dead || e.frozen > 0) return;
  O = O || P;
  e.fcold = Math.min(FC_MAX, (e.fcold || 0) + n * (O.chillMult || 1) * (e.type === 'jefe' ? 0.5 : 1)); e.fcoldT = 0;
  if (e.fcold >= FC_MAX - 0.001) { e.fcold = 0; freezeEnemy(e, e.type === 'jefe' ? 1.2 : 2.5, O); }
}
function freezeEnemy(e, T, O, quiet) {   // mete al mob en el cubo de hielo
  if (!e || e.dead) return;
  e.fcold = 0; e.frozen = Math.max(e.frozen || 0, T); e.frozenMax = e.frozen; stun(e, T);
  if (!quiet) addText(e.x, e.y - e.r - 18, '¡Congelado!', '#a5f3fc', 13, true);
  if (O && O.freezeHeal) asP(O, () => heal(O.maxHp * 0.02));
}
function iceShatter(e) { e.fcold = 0; e.frozenMax = 0; }   // la explosión del cubo se dibuja en iceCubeVisual (también en los invitados)
function fcoldTick(e, dt) {   // si deja de recibir golpes, pierde cargas poco a poco
  e.fcoldT = (e.fcoldT || 0) + dt;
  if (e.fcoldT > FC_WAIT) e.fcold = Math.max(0, e.fcold - dt / FC_STEP);
}
function fcoldSpeed(e) { return e.fcold > 0 ? 1 - Math.min(FC_MAX, e.fcold) * FC_SLOW : 1; }
function drawFcold(e, x, y, r) {   // azul, escarcha, copos y el indicador de cargas
  const v = e.fcold || 0, n = Math.ceil(v - 0.001), cx = e.x - x, cy = e.y - y;
  if (n > (e._fcN || 0) && !(e.frozen > 0)) { iceSparks(e.x, e.y, 5, 10, 120); iceRing(e.x, e.y, r, r + 12, 0.25, 2, 'rgba(186,230,253,.9)'); }   // cada carga nueva se nota
  e._fcN = n;
  if (n <= 0 || e.frozen > 0) return;
  const k = Math.min(1, v / FC_MAX);
  if (OPT.fx !== 'bajo' && Math.random() < 0.012 * n && IFX.length < 600) ifx({ k: 'flake', x: e.x + rand(-r, r), y: e.y + rand(-r, r) * 0.4, z: r * 0.8, vx: rand(-8, 8), vy: 2, vz: -26, s: 1.6, ph: Math.random() * 6, life: 1 });
  ctx.save();
  ctx.globalAlpha = 0.2 + 0.5 * k; ctx.fillStyle = '#3b82f6'; circle(x, y, r + 1); ctx.fill();   // se pone azul
  ctx.globalAlpha = 0.25 + 0.35 * k; ctx.fillStyle = '#e0f2fe'; circle(x - r * 0.25, y - r * 0.3, r * 0.45 * k + 2); ctx.fill();   // brillo helado
  ctx.globalAlpha = 0.55 + 0.4 * k; ctx.fillStyle = '#f8fafc';   // escarcha: picos blancos que crecen por el borde
  const sp = Math.round(5 + 9 * k);
  for (let i = 0; i < sp; i++) { const a = i * TAU / sp + (e.seed || 0), L = (3 + 6 * k) * (0.6 + 0.4 * Math.sin(i * 2.7 + 1)); ctx.beginPath(); ctx.moveTo(x + Math.cos(a - 0.2) * r, y + Math.sin(a - 0.2) * r); ctx.lineTo(x + Math.cos(a) * (r + L), y + Math.sin(a) * (r + L)); ctx.lineTo(x + Math.cos(a + 0.2) * r, y + Math.sin(a + 0.2) * r); ctx.fill(); }
  // indicador: barrita de 8 segmentos encima del mob
  ctx.globalAlpha = 1; const w = 4.6, gap = 1.4, tot = FC_MAX * w + (FC_MAX - 1) * gap, x0 = x - tot / 2, top = y + r + 7;
  ctx.fillStyle = 'rgba(2,6,23,.75)'; rrect(x0 - 2, top - 2, tot + 4, 8, 3); ctx.fill();
  for (let i = 0; i < FC_MAX; i++) { const on = i < n; ctx.fillStyle = on ? (n >= 6 ? '#e0f2fe' : '#38bdf8') : 'rgba(51,65,85,.9)'; rrect(x0 + i * (w + gap), top, w, 4, 1.2); ctx.fill(); }
  if (n >= 6) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.3 * Math.sin(game.t * 12); ctx.fillStyle = '#7dd3fc'; rrect(x0 - 2, top - 2, tot + 4, 8, 3); ctx.fill(); }   // a punto de congelarse
  ctx.restore();
}

// =============================================================== cubo de hielo: se forma, brilla, se agrieta y estalla
function iceCubeVisual(e, x, y, r) {
  let F = e._fz;
  if (!(e.frozen > 0)) { if (F) { cubeShatter(e.x, e.y, r); e._fz = null; } return; }
  if (!F) { F = e._fz = { t0: game.t, dur: e.frozenMax || 2.5, chips: 0, flashed: false, seed: (e.seed || 1) * 7 + (e._id || 0) }; iceRing(e.x, e.y, r + 30, r + 6, 0.25, 3, 'rgba(224,242,254,.9)', 2); }
  if (e.frozenMax && e.frozenMax > F.dur + 0.05) { F.dur = e.frozenMax; F.t0 = game.t - (e.frozenMax - e.frozen); }   // si lo vuelven a congelar
  const el = game.t - F.t0, left = e.frozenMax ? e.frozen : F.dur - el, prog = clamp(1 - left / F.dur, 0, 1);
  const form = clamp(el / 0.3, 0, 1), s0 = r + 8;
  if (form >= 1 && !F.flashed) { F.flashed = true; iceGlow(e.x, e.y, s0 * 3, 0.3); iceSparks(e.x, e.y, 6, 12, 160); }
  const crack = clamp((prog - 0.4) / 0.55, 0, 1);
  for (const th of [0.3, 0.55, 0.8, 0.95]) if (crack >= th && F.chips < [0.3, 0.55, 0.8, 0.95].indexOf(th) + 1) { F.chips++; const a = srnd(F.seed, F.chips) * TAU; iceShards(e.x + Math.cos(a) * s0, e.y + Math.sin(a) * s0, 2, { a, spread: 0.6, sp0: 20, sp1: 60, vz0: 40, vz1: 90, s0: 2, s1: 3.5, z: 8 }); }   // trocitos que se caen
  const jx = left < 0.35 ? Math.sin(game.t * 80) * (1 - left / 0.35) * 2.2 : 0;
  ctx.save(); ctx.translate(x + jx, y);
  if (form < 1) {   // se forma: picos de hielo que suben desde el suelo y se cierran sobre el mob
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, L = s0 * 1.5 * eOut3(form), bx = Math.cos(a) * s0 * 1.25, by = Math.sin(a) * s0 * 1.25; ctx.fillStyle = i % 2 ? '#bae6fd' : '#e0f2fe'; ctx.beginPath(); ctx.moveTo(bx + Math.cos(a + 1.57) * 4, by + Math.sin(a + 1.57) * 4); ctx.lineTo(bx - Math.cos(a) * L * 0.6, by - Math.sin(a) * L * 0.6 - 6 * form); ctx.lineTo(bx - Math.cos(a + 1.57) * 4, by - Math.sin(a + 1.57) * 4); ctx.fill(); }
  }
  const sc = form < 1 ? 1.3 - 0.3 * eBack(form) : 1, s = s0 * sc;
  ctx.globalAlpha = form; if (F.old === undefined) F.old = zones.some(q => q.type === 'ragestorm'); const IM = !F.old && artGet('fx-cubo');   // bloque tallado (arte/enseres.py cubo); en la Tormenta de Rabia Helada, el de siempre
  if (IM) { const n = IM.naturalWidth / 4, q = s * 1.32; ctx.save(); ctx.globalAlpha = form * 0.4; ctx.drawImage(cdSoft('6,24,48'), -s * 1.2, -s * 0.95, s * 2.9, s * 2.7); ctx.globalAlpha = form; ctx.drawImage(IM, (Math.abs(Math.floor(F.seed)) & 3) * n, 0, n, n, -q, -q, q * 2, q * 2); ctx.restore(); }
  else { const SP = sprCube(r), k = s / (Math.round(r) + 8); ctx.drawImage(SP, -SP.width / 2 * k, -SP.width / 2 * k, SP.width * k, SP.width * k); }
  { const u = ((game.t * 0.9 + F.seed) % 2.2) * 2 * s; if (u < 4 * s) { const a1 = u <= 2 * s ? [u - s, -s] : [s, u - 3 * s], a2 = u <= 2 * s ? [-s, u - s] : [u - 3 * s, s]; ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; } }   // reflejo que recorre la cara
  if (crack > 0) {   // grietas que crecen desde un punto
    const ox = (srnd(F.seed, 1) - 0.5) * s * 0.6, oy = (srnd(F.seed, 2) - 0.5) * s * 0.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = srnd(F.seed, 10 + i) * TAU, L = s * (0.9 + srnd(F.seed, 20 + i) * 0.6) * clamp(crack * 1.6 - i * 0.12, 0, 1); if (L <= 0) continue;
      const mx = ox + Math.cos(a) * L * 0.5 + (srnd(F.seed, 30 + i) - 0.5) * 6, my = oy + Math.sin(a) * L * 0.5 + (srnd(F.seed, 40 + i) - 0.5) * 6, ex = ox + Math.cos(a) * L, ey = oy + Math.sin(a) * L;
      for (const [w, col] of [[2.6, 'rgba(12,74,110,.55)'], [1.3, 'rgba(255,255,255,.95)']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(mx, my); ctx.lineTo(ex, ey); if (i % 2 === 0 && crack > 0.5) { ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(a + 0.9) * L * 0.35, my + Math.sin(a + 0.9) * L * 0.35); } ctx.stroke(); }
    }
    if (left < 0.35) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * (1 - left / 0.35); ctx.fillStyle = '#e0f2fe'; rrect(-s, -s, s * 2, s * 2, 5); ctx.fill(); }   // a punto de reventar
  }
  ctx.restore();
}
function frostDecal(x, y, R) { ifx({ k: 'decal', x, y, R, life: 1.6 }); }   // polvo de hielo en el suelo donde estalla
function cubeShatter(x, y, r) {   // el cubo explota en pedazos
  iceShards(x, y, 7, { sp0: 100, sp1: 260, vz0: 220, vz1: 420, s0: 7, s1: 12, r0: r * 0.6 });   // trozos grandes del cubo
  frostDecal(x, y, r * 1.8);
  iceShards(x, y, 9, { sp0: 120, sp1: 320, vz0: 140, vz1: 320, s0: 2.5, s1: 5 });
  iceGlow(x, y, r * 4, 0.28); iceSparks(x, y, 10, 18, 300);
  iceRing(x, y, r, r + 46, 0.35, 3, 'rgba(240,249,255,.95)'); icePuff(x, y, r * 2.4, 0.55, 4, 30);
  if (game.t - (cubeShatter.last || 0) > 0.08) { cubeShatter.last = game.t; sfx('frost'); }
}

// =============================================================== ulti: Tormenta de Rabia Helada
const RS = { R: 300, rage: 0.9, rise: 1.35, cloud0: 0.7, grow: 1.1, bolt0: 1.8, gap: 0.3, hailDur: 2.6, nHail: 210, endDur: 1.6 };
function rsTimes(z) {
  const b1 = RS.bolt0 + (z.nb - 1) * RS.gap, h0 = b1 + 0.45, h1 = h0 + RS.hailDur;
  return { b1, h0, h1, end: h1 + 0.25, life: h1 + 0.25 + RS.endDur + 1.5 };
}
function rsPoint(z, i, salt, k) { const a = srnd(z.seed + salt, i) * TAU, d = Math.sqrt(srnd(z.seed + salt + 7, i)) * z.r * (k || 0.92); return { x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d }; }
const HAIL_WIND = [-70, -230];   // de dónde viene el granizo (arriba a la izquierda, como empujado por el viento)
function rsHail(z, i, T) {
  const t0 = T.h0 + (i / RS.nHail) * (RS.hailDur - 0.7) + srnd(z.seed + 3, i) * 0.18, dur = 0.5 + srnd(z.seed + 5, i) * 0.22;
  return { t0, t1: t0 + dur, p: rsPoint(z, i, 11, 0.97), s: 4.5 + srnd(z.seed + 6, i) * 3.5 };
}
function castIceRage() {
  const nb = 14 + Math.round((P.stormLong || 0) * 1.4);
  const z = { type: 'ragestorm', x: P.x, y: P.y, r: RS.R, t: 0, life: 0, nb, fired: 0, hailDone: 0, seed: Math.floor(Math.random() * 9999) + 1, cr: [] };
  z.life = rsTimes(z).life; zones.push(z);
  P.iceRageT = 0; P.iceRageL = z.life - 1.5;   // baja cuando se deshace la nube (el suelo helado se queda un poco más)
  addText(P.x, P.y - 64, '¡¿Y MI INVITACIÓN?!', '#fca5a5', 22, true, 1.6);
  game.shake = Math.max(game.shake, 5); sfx('ult', 'reyhielo');
}
function iceRageTick(dt) { if (P.iceRageT === undefined || P.iceRageT < 0) return; P.iceRageT += dt; if (P.iceRageT >= (P.iceRageL || 9)) P.iceRageT = -1; }
function iceRageLook(Q) {
  const t = Q.iceRageT, L = Q.iceRageL || 9; if (t === undefined || t < 0) return null;
  const up = clamp((t - RS.rage) / (RS.rise - RS.rage), 0, 1) * clamp((L - 0.15 - t) / 1.0, 0, 1), sm = up * up * (3 - 2 * up);
  const angry = t < RS.rage ? Math.min(1, t / 0.12) : Math.max(0, 1 - (t - RS.rage) / 0.25);
  return { t, scale: 1 + 0.45 * sm + (angry > 0 ? 0.06 * Math.sin(t * 30) * angry : 0), lift: sm * 30 + Math.sin(t * 2.2) * 3 * sm, shadow: sm, shake: angry > 0 ? Math.sin(t * 75) * 3.5 * angry : 0, angry, up: sm };
}
function drawIceKingRageUnder(Q, x, y, L) {
  if (L.shadow > 0) { ctx.save(); ctx.globalAlpha = 0.4 * L.shadow; ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.ellipse(x + 12 * L.shadow, y + 14, Q.c.r * (1.15 - 0.2 * L.shadow), Q.c.r * 0.55, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  if (L.up > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - L.lift, 6, x, y - L.lift, 70); g.addColorStop(0, `rgba(165,243,252,${0.35 * L.up})`); g.addColorStop(1, 'rgba(56,189,248,0)'); ctx.fillStyle = g; circle(x, y - L.lift, 70); ctx.fill(); ctx.restore(); }   // aura de frío mientras vuela
  if (L.angry > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const pul = 0.6 + 0.4 * Math.sin(game.t * 22), g = ctx.createRadialGradient(x, y, 4, x, y, 64); g.addColorStop(0, `rgba(244,63,94,${0.9 * L.angry * pul})`); g.addColorStop(0.55, `rgba(168,85,247,${0.6 * L.angry * pul})`); g.addColorStop(1, 'rgba(168,85,247,0)'); ctx.fillStyle = g; circle(x, y, 64); ctx.fill(); ctx.restore(); }
}
function drawIceKingRageOver(Q, x, y, L) {
  const wx = Q.x, wy = Q.y;
  // humo saliendo de la cabeza por el enfado, el salto y el remolino de nieve al subir
  if (L.angry > 0 && game.t - (Q._steam || 0) > 0.07) { Q._steam = game.t; for (const s of [-1, 1]) icePuff(wx + s * 11 + rand(-3, 3), wy - Q.c.r - 2, rand(12, 18), 0.7, 6, rand(60, 95), '203,213,225'); }
  if (L.t > RS.rage && !Q._jumped) { Q._jumped = true; iceRing(wx, wy, 10, 90, 0.45, 5, 'rgba(240,249,255,.9)'); icePuff(wx, wy, 60, 0.6); for (let k = 0; k < 26; k++) { const a = k / 26 * TAU; ifx({ k: 'flake', x: wx + Math.cos(a) * 40, y: wy + Math.sin(a) * 40, z: 2, vx: -Math.sin(a) * 160 + Math.cos(a) * 40, vy: Math.cos(a) * 160 + Math.sin(a) * 40, vz: 70, s: 2.2, ph: k, life: 0.9 }); } }
  if (L.t < 0.2) Q._jumped = false;
  if (L.angry <= 0) return;
  ctx.save(); ctx.globalAlpha = 0.5 * L.angry * (0.6 + 0.4 * Math.sin(game.t * 22)); ctx.fillStyle = '#ef4444'; circle(x + L.shake, y, Q.c.r * L.scale * 1.15); ctx.fill(); ctx.restore();   // se pone rojo
  const s = 1.3 + 0.25 * Math.sin(game.t * 18); ctx.save(); ctx.translate(x + 20, y - Q.c.r * L.scale - 22); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, L.angry * 1.5);
  ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
  const vein = () => { for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.beginPath(); ctx.moveTo(sx * 3, sy * 9); ctx.quadraticCurveTo(sx * 3, sy * 3, sx * 9, sy * 3); ctx.stroke(); } };
  vein(); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3.2; vein(); ctx.restore();   // la venita 💢
  // la invitación que nunca llegó: un sobre tachado que tiembla al otro lado
  ctx.save(); ctx.translate(x - 24 + Math.sin(game.t * 40) * 1.5, y - Q.c.r * L.scale - 20); ctx.rotate(-0.25 + Math.sin(game.t * 9) * 0.1); ctx.globalAlpha = Math.min(1, L.angry * 1.5);
  ctx.fillStyle = '#fefce8'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.5; rrect(-11, -7, 22, 14, 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-11, -7); ctx.lineTo(0, 2); ctx.lineTo(11, -7); ctx.stroke();
  ctx.fillStyle = '#f472b6'; circle(0, 1, 2.6); ctx.fill();   // sello de corazón
  ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-13, -10); ctx.lineTo(13, 10); ctx.moveTo(13, -10); ctx.lineTo(-13, 10); ctx.stroke(); ctx.restore();
}
function rageStormUpdate(z, dt) {   // daño y congelación (solo quien manda la partida)
  const O = z.o || P, T = rsTimes(z);
  while (z.fired < z.nb && z.t >= RS.bolt0 + z.fired * RS.gap) {
    const inside = enemies.filter(e => !e.dead && !(e.frozen > 0) && d2(e.x, e.y, z.x, z.y) < (z.r + e.r) ** 2);
    const e = inside.length ? inside[Math.floor(Math.random() * inside.length)] : null, p = e ? { x: e.x, y: e.y } : rsPoint(z, z.fired, 21);
    z.cr.push({ x: p.x, y: p.y, t0: RS.bolt0 + z.fired * RS.gap, k: z.fired }); z.fired++;
    asP(O, () => {
      for (const o of enemies) { if (o.dead) continue; const dd = d2(o.x, o.y, p.x, p.y); if (dd > (o.r + 70) ** 2) continue;
        damageEnemy(o, (dd < (o.r + 30) ** 2 ? 60 : 25) * O.wDmg);
        if (!o.dead) { if (o === e || dd < (o.r + 18) ** 2) freezeEnemy(o, o.type === 'jefe' ? 1.2 : 3, O, true); else { addFrost(o, 3, O); if (o.type !== 'jefe') { const d = Math.sqrt(dd) || 1; o.x += (o.x - p.x) / d * 18; o.y += (o.y - p.y) / d * 18; } } } }
    });
    sfx('frost'); if (z.fired % 2) sfx('boom');
  }
  while (z.hailDone < RS.nHail) {
    const h = rsHail(z, z.hailDone, T); if (z.t < h.t1) break; z.hailDone++;
    asP(O, () => { for (const o of enemies) if (!o.dead && d2(o.x, o.y, h.p.x, h.p.y) < (o.r + 13) ** 2) { damageEnemy(o, 5 * O.wDmg); addFrost(o, 1, O); } });
  }
}
function rsBolts(z) { const out = []; for (let k = 0; k < z.nb; k++) { const t0 = RS.bolt0 + k * RS.gap, c = z.cr && z.cr[k]; out.push(c || Object.assign(rsPoint(z, k, 21), { t0, k })); } return out; }
// los sucesos con hora fija (rayos, granizo, deshacerse) lanzan sus efectos una vez, en todos los ordenadores
function rsEvents(z) {
  const T = rsTimes(z), a = z._lt === undefined ? z.t : z._lt, b = z.t; z._lt = b; if (b <= a) return;
  for (const c of rsBolts(z)) if (c.t0 > a && c.t0 <= b) boltImpact(z, c);
  for (let i = 0; i < RS.nHail; i++) { const h = rsHail(z, i, T); if (h.t1 > a && h.t1 <= b) hailImpact(z, h, i); }
  if (b > T.end && b < T.life - 0.3 && OPT.fx !== 'bajo') { const n = Math.round((b - a) * 90); for (let k = 0; k < n; k++) { const p = rsPoint(z, Math.floor(Math.random() * 999), 41, 0.95); ifx({ k: 'flake', x: p.x, y: p.y, z: rand(80, 170), vx: rand(20, 60), vy: rand(-6, 6), vz: rand(-80, -45), s: rand(1.4, 2.6), ph: Math.random() * 6, life: 2.2 }); } }   // la nube se deshace en copos
  if (a < RS.cloud0 + 0.1 && b >= RS.cloud0 + 0.1) iceRing(z.x, z.y, 40, z.r, 1.0, 6, 'rgba(148,163,184,.55)', 2);   // la nube se abre
}
function boltImpact(z, c) {
  iceGlow(c.x, c.y, 115, 0.26); iceGlow(c.x, c.y, 46, 0.14, '255,255,255', '255,255,255');
  iceRing(c.x, c.y, 8, 140, 0.4, 7, 'rgba(255,255,255,.95)', 4); iceRing(c.x, c.y, 4, 90, 0.6, 14, 'rgba(56,189,248,.55)', 3); iceRing(c.x, c.y, 30, 190, 1.1, 3, 'rgba(186,230,253,.35)', 2);
  iceShards(c.x, c.y, 15, { sp0: 90, sp1: 320, vz0: 220, vz1: 500, s0: 3.5, s1: 7.5, z: 6 }); iceShards(c.x, c.y, 5, { sp0: 60, sp1: 160, vz0: 300, vz1: 560, s0: 8, s1: 13, z: 6 });
  iceSparks(c.x, c.y, 14, 34, 520); icePuff(c.x, c.y, 70, 0.7, 0, 20); icePuff(c.x, c.y, 40, 0.45, 10, 60);
  iceCrystal(c.x, c.y, z.seed * 31 + c.k, true);
  frostStamp(z, c.x, c.y, 70, true);
  z._flash = game.t; game.shake = Math.max(game.shake, 7);
}
function hailImpact(z, h, i) {
  ifx({ k: 'pellet', x: h.p.x + rand(-3, 3), y: h.p.y + rand(-3, 3), s: h.s * 0.55, life: rand(0.9, 1.6) });
  if (i % 3 === 0) iceShards(h.p.x, h.p.y, 2, { sp0: 30, sp1: 90, vz0: 60, vz1: 140, s0: 1.8, s1: 3.2, l0: 0.5, l1: 0.8 });
  icePuff(h.p.x, h.p.y, 10 + h.s * 2, 0.35); if (i % 3 === 0) iceRing(h.p.x, h.p.y, 2, 16, 0.25, 1.5, 'rgba(240,249,255,.8)');
  frostStamp(z, h.p.x, h.p.y, 20 + h.s * 4, false);
}
// capa de escarcha del suelo: un lienzo propio de la tormenta donde se van «estampando» manchas y grietas
function frostLayer(z) {
  if (z._frost) return z._frost;
  const S = Math.ceil(z.r * 2 + 40), cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(S / 2); const g = cv.getContext('2d'); g.scale(0.5, 0.5); z._frost = { cv, g, S }; return z._frost;   // a media resolución
}
function frostStamp(z, wx, wy, R, cracks) {
  const F = frostLayer(z), g = F.g, x = wx - z.x + F.S / 2, y = wy - z.y + F.S / 2;
  const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, 'rgba(240,249,255,.42)'); gr.addColorStop(0.6, 'rgba(224,242,254,.16)'); gr.addColorStop(1, 'rgba(224,242,254,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.2;
  for (let i = 0; i < (cracks ? 14 : 5); i++) { const a = Math.random() * TAU, L = R * rand(0.4, cracks ? 1.3 : 0.8); g.beginPath(); g.moveTo(x, y); const mx = x + Math.cos(a) * L * 0.5 + rand(-6, 6), my = y + Math.sin(a) * L * 0.5 + rand(-6, 6); g.lineTo(mx, my); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); if (cracks) { g.moveTo(mx, my); g.lineTo(mx + Math.cos(a + 0.8) * L * 0.3, my + Math.sin(a + 0.8) * L * 0.3); } g.stroke(); }
  if (cracks) { const cr = g.createRadialGradient(x, y, 0, x, y, R * 0.42); cr.addColorStop(0, 'rgba(8,47,73,.55)'); cr.addColorStop(0.8, 'rgba(14,116,144,.35)'); cr.addColorStop(1, 'rgba(186,230,253,.6)'); g.fillStyle = cr; g.beginPath(); g.arc(x, y, R * 0.42, 0, TAU); g.fill(); }   // cráter helado
}
// la nube: 3 capas dibujadas una sola vez (sombra de abajo, cuerpo y cimas iluminadas) que luego giran y se mueven por separado
function cloudLayers(z) {   // huracán visto desde arriba: brazos en espiral, pared exterior y el ojo despejado en el centro
  if (z._cl) return z._cl;
  const R = z.r, S = Math.ceil(R * 2.7), m = S / 2, out = [], ARMS = 4;
  const pts = [];   // posiciones de las bolas de nube a lo largo de los brazos
  for (let a = 0; a < ARMS; a++) for (let i = 0; i < 80; i++) {
    const s = i / 79, th = a * TAU / ARMS + s * 3.4 + (srnd(z.seed, a * 99 + i) - 0.5) * 0.35, rr = R * (0.24 + 0.74 * s) + (srnd(z.seed + 1, a * 99 + i) - 0.5) * R * 0.1;
    pts.push([Math.cos(th) * rr, Math.sin(th) * rr, 0.5 + s * 0.9]);
  }
  for (let i = 0; i < 130; i++) { const th = srnd(z.seed + 2, i) * TAU, rr = R * (0.82 + srnd(z.seed + 3, i) * 0.18); pts.push([Math.cos(th) * rr, Math.sin(th) * rr, 1.05]); }   // pared de nubes del borde
  const specs = [   // capa: tamaño, color del centro, color del borde, desplazamiento, cuántas bolas usa
    [[28, 50], 'rgba(8,13,28,.42)', 'rgba(8,13,28,0)', [12, 15], 1],
    [[22, 42], 'rgba(61,74,96,.5)', 'rgba(51,65,85,0)', [0, 0], 1],
    [[12, 26], 'rgba(203,213,225,.34)', 'rgba(148,163,184,0)', [-8, -9], 0.7],
  ];
  specs.forEach(([[s0, s1], c0, c1, [ox, oy], use], L) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d');
    pts.forEach(([px, py, k], i) => {
      if (srnd(z.seed + L * 5, i) > use) return;
      const sz = (s0 + (s1 - s0) * srnd(z.seed + L * 19 + 2, i)) * k, x = m + px + ox, y = m + py + oy, gr = g.createRadialGradient(x - sz * 0.2, y - sz * 0.25, sz * 0.1, x, y, sz);
      gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.beginPath(); g.arc(x, y, sz, 0, TAU); g.fill();
    });
    if (L === 0) {   // velo que une los brazos (con el ojo despejado)
      const gr = g.createRadialGradient(m, m, R * 0.18, m, m, R * 1.02); gr.addColorStop(0, 'rgba(15,23,42,0)'); gr.addColorStop(0.3, 'rgba(15,23,42,.32)'); gr.addColorStop(0.85, 'rgba(30,41,59,.38)'); gr.addColorStop(1, 'rgba(30,41,59,0)'); g.fillStyle = gr; g.beginPath(); g.arc(m, m, R * 1.02, 0, TAU); g.fill();
    }
    out.push(cv);
  });
  const mg = out[1].getContext('2d'); mg.globalCompositeOperation = 'destination-over'; mg.drawImage(out[0], 0, 0);   // la capa oscura queda debajo del cuerpo
  return z._cl = { cvs: [out[1], out[2]], S };
}
function drawRageGround(z, x, y) {   // suelo: oscuridad fría, borde de escarcha, capa de escarcha y sombras del granizo
  rsEvents(z);
  const T = rsTimes(z), t = z.t, cx = z.x - x, cy = z.y - y;
  const ain = clamp((t - RS.cloud0) / 0.8, 0, 1), aout = clamp((z.life - t) / 1.5, 0, 1), dark = clamp(1 - (t - T.end) / (RS.endDur * 0.7), 0, 1), a = ain * dark;
  ctx.save();
  if (a > 0) {
    ctx.globalAlpha = a; const RR = z.r * 1.08; ctx.drawImage(sprDark(), x - RR, y - RR, RR * 2, RR * 2); ctx.globalAlpha = 1;   // oscuridad fría bajo la tormenta (imagen pre-dibujada)
    if (!z._edge && ain > 0.05) { z._edge = 1; for (let i = 0; i < 60; i++) { const an = i / 60 * TAU + srnd(z.seed, i) * 0.1, rr = z.r * (0.9 + srnd(z.seed + 1, i) * 0.12); frostStamp(z, z.x + Math.cos(an) * rr, z.y + Math.sin(an) * rr, 22 + srnd(z.seed + 2, i) * 26, false); } }   // escarcha del borde
  }
  if (z._frost) { ctx.globalAlpha = Math.min(0.8, aout * 1.2); ctx.drawImage(z._frost.cv, x - z._frost.S / 2, y - z._frost.S / 2, z._frost.S, z._frost.S); }   // escarcha acumulada
  if (OPT.fx !== 'bajo' && t > T.h0 - 0.1 && t < T.h1 + 0.6) for (let i = 0; i < RS.nHail; i++) {   // sombras del granizo: más pequeñas y oscuras al acercarse al suelo
    const h = rsHail(z, i, T); if (t < h.t0 || t >= h.t1) continue; const p = (t - h.t0) / (h.t1 - h.t0), px = h.p.x - cx, py = h.p.y - cy;
    ctx.globalAlpha = 0.15 + 0.5 * p; ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.ellipse(px + 2, py + 1, h.s * (2.2 - 1.3 * p), h.s * (1.1 - 0.65 * p), 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function drawRageSkyLow(z, cxw, cyw) {   // granizo cayendo (sale de debajo de la nube)
  const T = rsTimes(z), t = z.t; if (t < T.h0 - 0.1 || t > T.h1 + 0.6) return;
  ctx.save(); const B = ctx.getTransform();
  for (let i = 0; i < RS.nHail; i++) {
    const h = rsHail(z, i, T); if (t < h.t0 || t >= h.t1) continue;
    const p = (t - h.t0) / (h.t1 - h.t0), q = 1 - p * p, gx = h.p.x - cxw, gy = h.p.y - cyw, hx = gx + HAIL_WIND[0] * q * 0.35, hy = gy + HAIL_WIND[1] * q * 0.7, s = h.s * (1 + 0.5 * q);
    ctx.strokeStyle = `rgba(224,242,254,${0.12 + 0.25 * p})`; ctx.lineWidth = s * 0.45; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - 5, hy - 18); ctx.stroke();   // estela
    setLocal(B, hx, hy, i + t * 6, 1);
    ctx.fillStyle = '#f0f9ff'; ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.9, -s * 0.2); ctx.lineTo(s * 0.5, s * 0.8); ctx.lineTo(-s * 0.6, s * 0.7); ctx.lineTo(-s * 0.9, -s * 0.3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7dd3fc'; ctx.beginPath(); ctx.moveTo(s * 0.9, -s * 0.2); ctx.lineTo(s * 0.5, s * 0.8); ctx.lineTo(-s * 0.6, s * 0.7); ctx.lineTo(0, s * 0.1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#0369a1'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.9, -s * 0.2); ctx.lineTo(s * 0.5, s * 0.8); ctx.lineTo(-s * 0.6, s * 0.7); ctx.lineTo(-s * 0.9, -s * 0.3); ctx.closePath(); ctx.stroke();
    ctx.setTransform(B);
  }
  ctx.restore();
}
function drawRageSky(z, cxw, cyw) {   // nube, relámpagos dentro, rayos, nieve con viento y el destello de pantalla
  const T = rsTimes(z), t = z.t, x = z.x - cxw, y = z.y - cyw, R = z.r;
  const gp = clamp((t - RS.cloud0) / RS.grow, 0, 1), dis = clamp((t - T.end) / (RS.endDur * 0.6), 0, 1);
  const bolts = rsBolts(z);
  ctx.save();
  // tinte general: cambia el tiempo
  const amb = gp * (1 - dis);
  // nieve con viento helado dentro de la zona
  if (amb > 0 && OPT.fx !== 'bajo') {
    ctx.fillStyle = '#f8fafc';
    for (let i = 0; i < 110; i++) { const p = rsPoint(z, i, 71, 1.05), w = (t * (90 + srnd(z.seed, i) * 60) + srnd(z.seed + 4, i) * 400) % 400 - 200, px = p.x - cxw + w, py = p.y - cyw + w * 0.25 + Math.sin(t * 2 + i) * 6;
      if ((px - x) ** 2 + (py - y) ** 2 > R * R * 1.1) continue; ctx.globalAlpha = 0.7 * amb; circle(px, py, 1.3 + srnd(z.seed + 8, i) * 1.4); ctx.fill(); }
    ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 14; i++) { const p = rsPoint(z, i, 81, 0.9), w = ((t * 260 + i * 97) % 520) - 260, len = 50 + srnd(z.seed, i) * 60; ctx.globalAlpha = 0.18 * amb * Math.sin(Math.PI * (w + 260) / 520); ctx.beginPath(); ctx.moveTo(p.x - cxw + w, p.y - cyw + w * 0.25); ctx.lineTo(p.x - cxw + w + len, p.y - cyw + (w + len) * 0.25); ctx.stroke(); }   // ráfagas de viento
    ctx.globalAlpha = 1;
  }
  // la nube
  if (gp > 0 && dis < 1) {
    const C = cloudLayers(z), sc = (0.2 + 0.8 * eOut3(gp)) * (1 + 0.28 * dis), al = Math.min(1, gp * 1.6) * Math.pow(1 - dis, 1.4), swirl = (1 - gp) * 2.2;
    // se compone a media resolución en un lienzo propio y se pinta una sola vez (la nube es suave: no se nota y cuesta 4 veces menos)
    const Q = 3, BS = Math.ceil(R * 2.5 * Math.max(1, sc) / Q); if (!z._cb || z._cb.width < BS) { z._cb = document.createElement('canvas'); z._cb.width = z._cb.height = BS; }
    const bg = z._cb.getContext('2d'); bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, z._cb.width, z._cb.width);
    [[0.85, -0.23, 4, 5], [0.75, -0.32, -6, -8]].forEach(([la, rs, ox, oy], L) => {
      bg.setTransform(1, 0, 0, 1, BS / 2 + ox * sc / Q, BS / 2 + oy * sc / Q); bg.globalAlpha = la * (L === 1 ? 1 - dis * 0.6 : 1); bg.rotate(t * rs - swirl); bg.scale(sc / Q * (1 + 0.04 * Math.sin(t * 0.9 + L)), sc / Q * (1 + 0.04 * Math.cos(t * 0.8 + L)));
      bg.drawImage(C.cvs[L], -C.S / 2, -C.S / 2);
    });
    ctx.globalAlpha = al; ctx.drawImage(z._cb, 0, 0, BS, BS, x - BS * Q / 2, y - BS * Q / 2, BS * Q, BS * Q); ctx.globalAlpha = 1;
    // relámpagos dentro de la nube: se encienden justo antes de cada rayo y a ratos
    ctx.globalCompositeOperation = 'lighter';
    { const er = R * 0.22 * sc, pul = 0.5 + 0.5 * Math.sin(t * 4), g = ctx.createRadialGradient(x, y, er * 0.6, x, y, er * 1.5); g.addColorStop(0, 'rgba(125,211,252,0)'); g.addColorStop(0.5, `rgba(125,211,252,${(0.16 + 0.1 * pul) * al})`); g.addColorStop(1, 'rgba(125,211,252,0)'); ctx.fillStyle = g; circle(x, y, er * 1.5); ctx.fill(); }   // brillo del ojo del huracán
    for (const c of bolts) { const d = t - c.t0; if (d < -0.24 || d > 0.08) continue; const k = d < 0 ? (0.24 + d) / 0.24 : 1 - d / 0.08, ox = (c.x - cxw) * 0.65 + x * 0.35 - 20, oy = (c.y - cyw) * 0.65 + y * 0.35 - 60;
      const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, 150); g.addColorStop(0, `rgba(224,242,254,${0.7 * k * al})`); g.addColorStop(0.4, `rgba(56,189,248,${0.35 * k * al})`); g.addColorStop(1, 'rgba(56,189,248,0)'); ctx.fillStyle = g; circle(ox, oy, 150); ctx.fill(); }
    for (let i = 0; i < 4; i++) { const fl = Math.sin(t * (3.1 + i * 1.7) + i * 2) * Math.sin(t * (7.3 + i) + i); if (fl < 0.55) continue; const p = rsPoint(z, i + 50, 91, 0.7), g = ctx.createRadialGradient(p.x - cxw, p.y - cyw, 0, p.x - cxw, p.y - cyw, 90); g.addColorStop(0, `rgba(165,243,252,${(fl - 0.55) * 1.2 * al})`); g.addColorStop(1, 'rgba(34,211,238,0)'); ctx.fillStyle = g; circle(p.x - cxw, p.y - cyw, 90); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore(); drawRageSkyLow(z, cxw, cyw); drawIceFxAir(cxw, cyw, true); ctx.save();
  // rayos: fractales con ramas, núcleo blanco y halo cian; un primer trazo fino, el golpe y un segundo latigazo
  for (const c of bolts) {
    const d = t - c.t0; if (d < -0.07 || d > 0.24) continue;
    const tx = c.x - cxw, ty = c.y - cyw, ox = tx * 0.65 + x * 0.35 - 20, oy = ty * 0.65 + y * 0.35 - 190;
    const path = (salt) => { let pts = [[ox, oy], [tx, ty]]; for (let it = 0; it < 5; it++) { const np = []; for (let j = 0; j < pts.length - 1; j++) { const [ax, ay] = pts[j], [bx, by] = pts[j + 1], L = Math.hypot(bx - ax, by - ay), off = (srnd(z.seed + salt + it * 7, c.k * 64 + j) - 0.5) * L * 0.42; np.push([ax, ay], [(ax + bx) / 2 + (ay - by) / L * off, (ay + by) / 2 + (bx - ax) / L * off]); } np.push(pts[pts.length - 1]); pts = np; } return pts; };
    const stroke = (pts, layers) => { for (const [w, col] of layers) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, j) => j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); } };
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
    if (d < 0) { const pts = path(1), n = Math.max(2, Math.floor(pts.length * (1 + d / 0.07))); stroke(pts.slice(0, n), [[2, 'rgba(186,230,253,.6)']]); }   // guía
    else {
      const on = d < 0.06 || (d > 0.09 && d < 0.2), f = d < 0.06 ? 1 : d < 0.09 ? 0.25 : 1 - (d - 0.09) / 0.15; if (!on && f < 0.3) { ctx.globalCompositeOperation = 'source-over'; continue; }
      const pts = path(d < 0.09 ? 1 : 2);
      stroke(pts, [[30, `rgba(56,189,248,${0.28 * f})`], [13, `rgba(125,211,252,${0.75 * f})`], [4.5, `rgba(255,255,255,${f})`]]);
      for (let bi = 0; bi < 3; bi++) {   // ramas
        const j = Math.floor(pts.length * (0.2 + 0.2 * bi)), [bx, by] = pts[j], an = Math.atan2(ty - oy, tx - ox) + (srnd(z.seed, c.k * 5 + bi) - 0.5) * 2.2, L = 40 + srnd(z.seed + 1, c.k * 5 + bi) * 50;
        const bp = [[bx, by]]; for (let s = 1; s <= 4; s++) bp.push([bx + Math.cos(an) * L * s / 4 + (srnd(z.seed + 2, c.k * 20 + bi * 4 + s) - 0.5) * 14, by + Math.sin(an) * L * s / 4 + (srnd(z.seed + 3, c.k * 20 + bi * 4 + s) - 0.5) * 14]);
        stroke(bp, [[7, `rgba(56,189,248,${0.3 * f})`], [1.8, `rgba(240,249,255,${0.9 * f})`]]);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  // destello de toda la pantalla al caer cada rayo
  const fl = z._flash ? game.t - z._flash : 9; if (fl < 0.16) { ctx.globalAlpha = 0.32 * (1 - fl / 0.16); ctx.fillStyle = '#e0f2fe'; ctx.fillRect(0, 0, VW, VH); }
  ctx.restore();
}
