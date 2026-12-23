'use strict';
// =============================================================== Cibernético (David Martínez, Cyberpunk: Edgerunners): efectos rehechos
// Sandevistan: siluetas completas de David que se quedan atrás en verde y cian (en la Sobrecarga, magenta y rojo) y
// el mundo se congela (motas suspendidas en el aire). Sin efectos de cámara (lo pidió el usuario). Subfusil:
// fogonazo, casquillos que rebotan y trazadoras que se desdoblan en colores con el implante. C: hackeo rápido con
// retícula y «HACKEADO» sobre cada mob. Solo visual: daño y tiempos no cambian.

const CY_G = '74,222,128', CY_C = '34,211,238', CY_M = '232,121,249', CY_Y = '250,204,21';

// ---------------------------------------------------------------- siluetas del Sandevistan
const CY_POOL = []; let cyPoolI = 0;
function cyGhost(gh, cx, cy, fa) {
  const Q = gh.o || P, S = 84;
  if (!gh.spr) {
    if (CY_POOL.length < 16) { const c = document.createElement('canvas'); c.width = c.height = S; CY_POOL.push(c); }
    const c = CY_POOL[cyPoolI++ % CY_POOL.length], q = c.getContext('2d'); gh.spr = c; gh.sprId = cyPoolI;
    q.clearRect(0, 0, S, S); withCtx(q, () => drawAvatar(Q.c, S / 2, S / 2, gh.a, { t: game.t, scale: VIS_SCALE, noShadow: true, moving: true, pl: Q, sande: true }));
    const h = gh.ult ? 300 + (gh.hue % 60) : 120 + (gh.hue % 90);   // verde → cian; en la Sobrecarga, magenta → rojo
    q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.75; q.fillStyle = `hsl(${h},95%,58%)`; q.fillRect(0, 0, S, S); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
  }
  if (gh.sprId < cyPoolI - CY_POOL.length + 1) return;   // su lienzo ya lo usa otra silueta más nueva
  const g = ctx; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = fa * 0.75; g.drawImage(gh.spr, gh.x - cx - S / 2, gh.y - cy - S / 2); g.restore();
}

// ---------------------------------------------------------------- subfusil
function cyTracer(b, x, y, a) {
  const g = ctx, own = b.o, on = own && own.sande > 0, L = on ? 46 : 26, ca = Math.cos(a), sa = Math.sin(a);
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  if (on) for (const [s, c] of [[-1, '255,60,90'], [1, CY_C]]) { g.globalAlpha = 0.55; g.strokeStyle = `rgb(${c})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x - sa * s * 2, y + ca * s * 2); g.lineTo(x - ca * L - sa * s * 2, y - sa * L + ca * s * 2); g.stroke(); }   // aberración de color
  g.globalAlpha = 0.5; g.strokeStyle = `rgb(${CY_Y})`; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - ca * L, y - sa * L); g.stroke();
  g.globalAlpha = 1; g.strokeStyle = '#fefce8'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - ca * L * 0.6, y - sa * L * 0.6); g.stroke();
  g.restore();
}
const CY_TRACK = [];
function cyShotsTick() {
  for (const b of bullets) if (b.style === 'tracer' && !b._cy && b.o && b.o.c && b.o.c.id === 'cibernetico') {
    b._cy = 1; CY_TRACK.push(b); const a = Math.atan2(b.vy, b.vx), Q = b.o;
    rfx({ k: 'cyflash', x: b.x, y: b.y, a, life: 0.06 });
    if (Math.random() < 0.7) { const s = a + Math.PI / 2 + rand(-0.3, 0.3), v = rand(90, 150); rfx({ k: 'cycase', x: Q.x + Math.cos(a) * 10, y: Q.y + Math.sin(a) * 10, z: 8, vz: rand(60, 120), g: 600, vx: Math.cos(s) * v, vy: Math.sin(s) * v, drag: 0.3, life: 0.7, rot: Math.random() * TAU, vr: rand(-20, 20) }); }
  }
  for (let i = CY_TRACK.length - 1; i >= 0; i--) {
    const b = CY_TRACK[i]; if (!b.dead && bullets.includes(b)) continue;
    CY_TRACK.splice(i, 1); if (b.life > 0.03) { rkSparks(b.x, b.y, 2, 180, b.o && b.o.sande > 0 ? CY_C : CY_Y, Math.atan2(b.vy, b.vx) + Math.PI, 0.9); rkGlow(b.x, b.y, 14, 0.08, CY_Y); }
  }
  if (CY_TRACK.length > 120) CY_TRACK.length = 0;
}

// ---------------------------------------------------------------- hackeo rápido (C)
function cyHackFx(Q) {
  const list = enemies.filter(e => !e.dead).sort((p, q) => d2(p.x, p.y, Q.x, Q.y) - d2(q.x, q.y, Q.x, Q.y)).slice(0, 4);
  list.forEach((e, i) => { const o = rfx({ k: 'cyhack', e, o: Q, x: e.x, y: e.y, life: 0.9 }); o.t = -i * 0.06; });
}

// ---------------------------------------------------------------- Sandevistan (habilidad y Sobrecarga)
function cySandeStart(Q) {
  const ult = Q.fury > 0, c = ult ? CY_M : CY_G;
  rkRing(Q.x, Q.y, Q.r, 160, 0.35, 5, c, 0); rkGlow(Q.x, Q.y, 90, 0.25, c);
  for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, d = rand(30, 320); rfx({ k: 'cyfrz', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, life: rand(1.5, 3), s: rand(1, 2.4), ult: ult ? 1 : 0 }); }   // motas suspendidas: el mundo se ha parado
}
function drawDavidGround(cx, cy) {
  cyShotsTick();
  for (const Q of players) {
    if (Q.c.id !== 'cibernetico') continue;
    const on = Q.sande > 0 && !Q.dead;
    if (on && !Q._cyS) cySandeStart(Q);
    if (!on && Q._cyS) { rkRing(Q.x, Q.y, 120, Q.r, 0.3, 3, CY_C, 0); }
    Q._cyS = on;
  }
}
function drawDavidAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 99 || o.k.charCodeAt(1) !== 121) continue;   // solo las 'cy…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'cyflash') { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(o.a); g.globalAlpha = 1 - f; g.fillStyle = '#fef9c3'; g.beginPath(); g.moveTo(14, 0); g.lineTo(2, -4); g.lineTo(-2, 0); g.lineTo(2, 4); g.closePath(); g.fill(); g.drawImage(rkGlowSpr(CY_Y), -10, -10, 20, 20); g.restore(); }
    else if (o.k === 'cycase') { g.save(); g.globalAlpha = f > 0.7 ? (1 - f) / 0.3 : 1; g.translate(x, y - (o.z || 0)); g.rotate(o.rot); g.fillStyle = '#d4a017'; g.fillRect(-2, -1, 4, 2); g.fillStyle = '#fde68a'; g.fillRect(-2, -1, 4, 0.8); g.restore(); }
    else if (o.k === 'cyfrz') { const al = Math.min(1, f * 8) * (f > 0.7 ? (1 - f) / 0.3 : 1); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.8; g.fillStyle = o.ult ? `rgb(${CY_M})` : (o.s > 1.8 ? `rgb(${CY_C})` : `rgb(${CY_G})`); g.fillRect(x - o.s / 2, y - o.s / 2, o.s, o.s); g.restore(); }
    else if (o.k === 'cyhack') {   // retícula de esquinas, línea de datos y «HACKEADO»
      const e = o.e, Q = o.o; if (!e) continue; const ex = e.x - cx, ey = e.y - cy, R = e.r + 8 + (1 - Math.min(1, f * 5)) * 14, al = f > 0.75 ? (1 - f) / 0.25 : 1;
      g.save(); g.globalAlpha = al; g.strokeStyle = `rgb(${CY_G})`; g.lineWidth = 2;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(ex + sx * R, ey + sy * R * 0.5); g.lineTo(ex + sx * R, ey + sy * R); g.lineTo(ex + sx * R * 0.5, ey + sy * R); g.stroke(); }
      if (Q && f < 0.5) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.7; g.setLineDash([4, 5]); g.lineDashOffset = -game.t * 120; g.beginPath(); g.moveTo(Q.x - cx, Q.y - cy); g.lineTo(ex, ey); g.stroke(); g.setLineDash([]); g.globalCompositeOperation = 'source-over'; }
      if (f > 0.15) { const gl = Math.floor(game.t * 30) % 5 === 0 ? 3 : 0; g.font = '700 10px Consolas, monospace'; g.textAlign = 'center'; g.fillStyle = 'rgba(2,6,23,.85)'; g.fillRect(ex - 32, ey - R - 18, 64, 13); g.fillStyle = `rgb(${CY_G})`; g.fillText('HACKEADO', ex + gl, ey - R - 8); }
      g.restore();
    }
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- ficha: chaqueta amarilla con cuello negro, pelo oscuro con los lados rapados,
// ojos Kiroshi y el Sandevistan como una franja corta en la nuca (no sobresale del cuerpo)
HEROES.cibernetico = { head: SKIN.medio, suit: '#f5c518', line: '#111827', fist: SKIN.medio,
  weapon(g) {
    const r = g.r, b = g.rc * 3;
    for (const s of [-1, 1]) { hell(-2, s * r * 0.95, r * 0.5, r * 0.4, 0, '#f5c518', '#111827', 1.6); hrect(-r * 0.4, s * r * 0.95 - (s > 0 ? 0 : 2.4), r * 0.55, 2.4, '#111827'); }   // hombros de la chaqueta con franja negra
    if (!hArma('subfusil', 22 - b, 5, 36)) { hrect(8 - b, 2, 22, 6, '#374151', '#111', 1, 1); hrect(14 - b, 8, 4, 6, '#1f2937'); hrect(24 - b, 3, 5, 4, '#111827'); } hhand(10 - b, 6, SKIN.medio); hhand(22 - b, 4, SKIN.medio);   // subfusil
  },
  top(g) {
    const r = g.r, on = g.o.sande;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.02, Math.PI * 0.55, Math.PI * 1.45); ctx.strokeStyle = '#111827'; ctx.lineWidth = 3.2; ctx.stroke();   // cuello negro de la chaqueta
    hair(r, '#3a3a40', 0.95);   // lados y nuca rapados (deja ver la cara por delante)
    ctx.beginPath(); ctx.moveTo(r * 0.75, -r * 0.3); ctx.quadraticCurveTo(r * 0.2, -r * 0.62, -r * 0.7, -r * 0.35); ctx.quadraticCurveTo(-r * 0.95, 0, -r * 0.7, r * 0.35); ctx.quadraticCurveTo(r * 0.2, r * 0.62, r * 0.75, r * 0.3); ctx.quadraticCurveTo(r * 0.95, 0, r * 0.75, -r * 0.3); ctx.fillStyle = '#18181b'; ctx.fill();   // pelo oscuro por arriba
    ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1; for (const k of [-0.2, 0.15]) { ctx.beginPath(); ctx.moveTo(r * 0.6, k * r); ctx.quadraticCurveTo(0, k * r * 1.6, -r * 0.6, k * r * 0.8); ctx.stroke(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = on ? 1 : 0.55; ctx.fillStyle = on ? '#86efac' : '#22c55e'; ctx.fillRect(-r * 0.98, -1.2, r * 0.28, 2.4); if (on) ctx.drawImage(rkGlowSpr(CY_G), -r * 1.15, -6, 12, 12); ctx.restore();   // Sandevistan en la nuca
  },
  face(g) { const r = g.r; for (const s of [-1, 1]) { hcirc(r * 0.72, s * r * 0.3, 1.5, '#ef4444'); } } };   // ojos Kiroshi
