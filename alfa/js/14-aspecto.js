'use strict';
// =============================================================== aspecto de los personajes (vista desde arriba)
// Cada personaje se dibuja en su propio sistema: +x es hacia donde mira. Primero lo de la espalda, luego hombros y
// manos con el arma, después la cabeza con volumen y encima pelo, sombrero o casco y la cara.
const SKIN = { claro: '#fcd9b6', medio: '#e8b88a', moreno: '#a8693f', oscuro: '#6b4226' };
function hcirc(x, y, r, fill, line, lw) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw || 1.5; ctx.stroke(); } }
function hell(x, y, rx, ry, rot, fill, line, lw) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw || 1.5; ctx.stroke(); } }
function hpoly(pts, fill, line, lw) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw || 1.5; ctx.stroke(); } }
function hrect(x, y, w, h, fill, line, lw, rad) { ctx.beginPath(); if (rad && ctx.roundRect) ctx.roundRect(x, y, w, h, rad); else ctx.rect(x, y, w, h); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw || 1.5; ctx.stroke(); } }
// pelo o gorro que tapa la parte de atrás de la cabeza (deja la cara delante)
function hair(r, col, open, line) { ctx.beginPath(); ctx.arc(-r * 0.1, 0, r * 0.98, open, TAU - open); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); fnPeina(r, col, open); if (line) { ctx.strokeStyle = line; ctx.lineWidth = 1.2; ctx.stroke(); } }
// pelo de pinchos hacia atrás
function spikyHair(r, col, n, len, open, line, wob) {
  ctx.beginPath();
  for (let i = 0; i <= n * 2; i++) {
    const a = open + (TAU - 2 * open) * i / (n * 2), rr = i % 2 ? r * 0.95 : r * (0.95 + len) + (wob || 0) * Math.sin(i * 1.7);
    ctx.lineTo(-r * 0.1 + Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); if (line) { ctx.strokeStyle = line; ctx.lineWidth = 1.2; ctx.stroke(); }
}
function heyes(r, o, col, size, fwd, gap) {
  const bl = vdBlink(o || VD_0);   // parpadeo (131-vida.js)
  for (const s of [-1, 1]) {
    hell(r * (fwd || 0.5), s * r * (gap || 0.32), (size || 2.6) * 0.85 * bl, size || 2.6, 0, col || '#0b0d10');
    if (bl > 0.6) hcirc(r * (fwd || 0.5) + 0.6, s * r * (gap || 0.32) - 0.8, (size || 2.6) * 0.35, 'rgba(255,255,255,.85)');
  }
}
let HAND_BUSY = 0;   // manos que ya dibuja el gesto o el rayo (0 ninguna, 1 la derecha, -1 la izquierda, 2 las dos): lo pone drawHero con fnBusy (132-fichas.js)
let HH_V = null, HH_R = 16;   // gesto de disparo a mano limpia (131-vida.js)
function hhand(x, y, col, line, sz) { if (HAND_BUSY === 2 || (HAND_BUSY && HAND_BUSY * y > 0)) return; if (HH_V && HH_V.tm * y > 0) { x += HH_R * 0.72 * HH_V.mk; y *= 1 - 0.32 * HH_V.mk; sz = (sz || 4) * (1 + 0.16 * HH_V.mk); } hcirc(x, y, sz || 4, col, line || 'rgba(0,0,0,.55)', 1.2); }

const HEROES = {
  recluta: { head: SKIN.medio, suit: '#4d7c0f', line: '#1a2e05',
    back(g) { hrect(-g.r - 6, -8, 9, 16, '#3f6212', '#1a2e05', 1.5, 3); hrect(-g.r - 4, -6, 3, 12, '#65a30d'); },
    weapon(g) { const b = g.rc * 4;
      hrect(4 - b, 2, 34, 7, '#374151', '#111827', 1.2, 2); hrect(2 - b, 1.5, 9, 8, '#a16207'); hrect(18 - b, 9, 5, 7, '#1f2937'); hrect(14 - b, -1.5, 10, 3.5, '#111827'); hcirc(19 - b, 0, 2, '#60a5fa');
      hhand(8 - b, 9, SKIN.medio); hhand(26 - b, 7, SKIN.medio); },
    top(g) { const r = g.r; hair(r, '#4d7c0f', 0.95, '#1a2e05'); for (const [px, py, s] of [[-6, -5, 3], [-2, 6, 2.5], [-9, 3, 2], [2, -8, 2]]) hcirc(px, py, s, '#365314'); ctx.strokeStyle = '#1a2e05'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(-r * 0.1, 0, r * 0.98, 0.95, TAU - 0.95); ctx.stroke(); hrect(r * 0.3, -r * 0.62, 4, r * 1.24, '#111827', null, 0, 2); hrect(r * 0.32, -r * 0.5, 3, r * 0.35, '#7dd3fc'); hrect(r * 0.32, r * 0.15, 3, r * 0.35, '#7dd3fc'); },
    face: false },
  escopetera: { head: SKIN.claro, suit: '#7c2d12', line: '#431407',
    back(g) { const sw = Math.sin(g.t * 6) * 0.25; ctx.save(); ctx.rotate(Math.PI + sw); hell(g.r + 6, 0, 9, 4.5, 0, '#ea580c', '#7c2d12', 1.2); hcirc(g.r - 1, 0, 3, '#fde047'); ctx.restore(); },
    weapon(g) { const b = g.rc * 5; if (!hArma('escopeta', 18 - b, 7, 42)) { hrect(6 - b, 3, 28, 8, '#6b7280', '#111827', 1.2, 2); hrect(6 - b, 7, 28, 2, '#374151'); hrect(9 - b, 1.5, 11, 11, '#7c4a1e', '#3f2a14', 1); } hhand(10 - b, 11, SKIN.claro); hhand(24 - b, 10, SKIN.claro);
      for (let k = 0; k < 4; k++) hrect(-4 + k * 3.5, -g.r * 0.9, 2.5, 5, '#dc2626'); },
    top(g) { const r = g.r; hair(r, '#ea580c', 1.0, '#9a3412'); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(-r * 0.7, k * 3); ctx.lineTo(r * 0.1, k * 3.4); ctx.stroke(); } hrect(r * 0.15, -r * 0.85, 4, r * 1.7, '#dc2626', null, 0, 2); hcirc(r * 0.17, -r * 0.6, 1, '#fff'); hcirc(r * 0.17, r * 0.4, 1, '#fff'); } },
  mago: { head: SKIN.claro, suit: '#5b21b6', line: '#2e1065',
    back(g) { const sw = Math.sin(g.t * 3) * 0.12; hpoly([[-2, -g.r * 0.95], [-g.r - 10, -g.r * 0.7 + sw * 10], [-g.r - 13, 0], [-g.r - 10, g.r * 0.7 + sw * 10], [-2, g.r * 0.95]], '#4c1d95', '#2e1065', 1.5); for (let k = 0; k < 4; k++) hcirc(-g.r - 6 + (k % 2) * 3, -8 + k * 5, 1.2, '#fde047'); },
    weapon(g) { const b = g.rc * 3; hrect(4 - b, 6, 36, 3.5, '#8b6b4a', '#3f2a14', 1, 1.5); hhand(12 - b, 8, SKIN.claro); hhand(26 - b, 8, SKIN.claro);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(40 - b, 7.5, 7 + Math.sin(g.t * 6), 'rgba(196,181,253,.45)'); ctx.restore(); hcirc(40 - b, 7.5, 4.5, g.c.bullet, '#ede9fe', 1.2); },
    top(g) { const r = g.r; hcirc(-1, 0, r + 4, '#4c1d95', '#2e1065', 2); hcirc(-2, 0, r * 0.72, '#6d28d9'); hcirc(-4, 0, r * 0.42, '#7c3aed'); hcirc(-6, 0, r * 0.16, '#8b5cf6');
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; efCirc(ctx, -1, 0, r * 0.72); for (let k = 0; k < 5; k++) { const aa = k * TAU / 5 + 0.3; hcirc(Math.cos(aa) * r * 1.0, Math.sin(aa) * r * 1.0, 1.4, '#fde047'); }
      hpoly([[r + 2, -5], [r + 9, 0], [r + 2, 5]], '#f5f5f4', '#d6d3d1', 1); },
    face: false },
  rockera: { head: SKIN.claro, suit: '#111827', line: '#f472b6',
    weapon() {},
    top(g) { const r = g.r; hair(r, '#1f2937', 1.1); ctx.beginPath(); for (let i = 0; i <= 8; i++) { const xx = -r - 2 + i * (r * 1.7) / 8, up = i % 2 ? 2.5 : 7 + Math.sin(g.t * 9 + i) * 1.2; ctx.lineTo(xx, -up); } for (let i = 8; i >= 0; i--) { const xx = -r - 2 + i * (r * 1.7) / 8, up = i % 2 ? 2.5 : 7 + Math.sin(g.t * 9 + i) * 1.2; ctx.lineTo(xx, up); } ctx.closePath(); ctx.fillStyle = '#f472b6'; ctx.fill(); ctx.strokeStyle = '#9d174d'; ctx.lineWidth = 1; ctx.stroke();
      for (const s of [-1, 1]) hcirc(1, s * (r - 1), 2, '#e5e7eb', '#6b7280', 1); },
    face(g) { const r = g.r; hrect(r * 0.42, -r * 0.62, 4.5, r * 1.24, '#0b0d10', null, 0, 2); hrect(r * 0.48, -r * 0.5, 1.5, 3, '#f9a8d4'); hrect(r * 0.48, r * 0.2, 1.5, 3, '#f9a8d4'); } },
  mono: { head: '#b45309', suit: '#92400e', line: '#451a03',
    back(g) { ctx.strokeStyle = '#92400e'; ctx.lineWidth = 4; ctx.lineCap = 'round'; const w = Math.sin(g.t * 3) * 0.3; ctx.beginPath(); ctx.moveTo(-g.r + 2, 0); ctx.quadraticCurveTo(-g.r - 14, 12 + w * 10, -g.r - 8, 22); ctx.quadraticCurveTo(-g.r - 2, 26, -g.r - 1, 20); ctx.stroke(); ctx.lineCap = 'butt'; },
    weapon(g) { const b = g.rc * 4; hrect(6 - b, -2, 32, 5, '#65a30d', '#3f6212', 1, 2); for (const k of [10, 20, 30]) hrect(k - b, -2, 2, 5, '#3f6212'); hhand(10 - b, -4, '#92400e'); hhand(10 - b, 3.5, '#92400e'); },
    top(g) { const r = g.r; for (const s of [-1, 1]) { hcirc(-1, s * (r + 1), 5.5, '#92400e', '#451a03', 1.2); hcirc(-1, s * (r + 1), 3, '#fbcfe8'); } hell(r * 0.35, 0, r * 0.62, r * 0.7, 0, '#fcd9a8'); hcirc(-r * 0.45, 0, 3, '#78350f'); },
    face(g) { const r = g.r; heyes(r, g.o, '#0b0d10', 2.4, 0.42, 0.28); hell(r * 0.85, 0, 2, 3.5, 0, '#78350f'); } },
  sombra: { head: '#1f2937', suit: '#111827', line: '#a5b4fc',
    back(g) { const sw = Math.sin(g.t * 3) * 0.18, r = g.r; hpoly([[0, -r * 1.05], [-r * 1.9, -r * 1.25 + sw * 8], [-r * 1.55, -r * 0.4], [-r * 2.1, 0 + sw * 5], [-r * 1.55, r * 0.4], [-r * 1.9, r * 1.25 + sw * 8], [0, r * 1.05]], '#0b1120', '#a5b4fc', 1.3); },
    weapon(g) { if (!g.o.thrown) { ctx.save(); ctx.translate(8, g.r * 0.85); drawBoomerangShape(0, 0, 8, 0.4); ctx.restore(); } hhand(8, g.r * 0.85, '#374151'); hhand(10, -g.r * 0.7, '#374151'); hrect(-3, -g.r * 1.0, 6, g.r * 2, '#facc15', null, 0, 1); },
    top(g) { const r = g.r; for (const s of [-1, 1]) hpoly([[-2, s * r * 0.45], [-r * 0.9, s * r * 0.95], [-r * 0.1, s * r * 0.85]], '#111827', '#a5b4fc', 1); hell(r * 0.55, 0, r * 0.32, r * 0.55, 0, '#fcd9b6'); },
    face(g) { const r = g.r; for (const s of [-1, 1]) hpoly([[r * 0.2, s * r * 0.15], [r * 0.5, s * r * 0.42], [r * 0.2, s * r * 0.5]], '#f8fafc'); } },
  tinta: { head: '#f5f5f4', suit: '#f5f5f4', line: '#111111',
    back(g) { ctx.strokeStyle = '#111'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; const w = Math.sin(g.t * 5) * 4; ctx.beginPath(); ctx.moveTo(-g.r, 0); ctx.bezierCurveTo(-g.r - 10, -8, -g.r - 12, 10 + w, -g.r - 20, 4 + w); ctx.stroke(); hpoly([[-g.r - 20, 4 + w], [-g.r - 26, 0 + w], [-g.r - 25, 9 + w]], '#111'); ctx.lineCap = 'butt'; },
    weapon(g) { const b = g.rc * 4; if (!hArma('pluma', 21 - b, 5, 32)) { hrect(10 - b, 2, 16, 6, '#111', null, 0, 2); hpoly([[26 - b, 2], [35 - b, 5], [26 - b, 8]], '#d4d4d4', '#111', 1); } hcirc(10 - b, 5, 6, '#fff', '#111', 2); hcirc(6, -g.r * 0.85, 5.5, '#fff', '#111', 2); ctx.strokeStyle = '#111'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(6, -g.r * 0.85 - 2); ctx.lineTo(9, -g.r * 0.85 - 2); ctx.stroke(); },
    top(g) { const r = g.r; for (const s of [-1, 1]) hcirc(-r * 0.35, s * r * 0.85, 6, '#111'); },
    face(g) { const r = g.r; for (const s of [-1, 1]) { ctx.save(); ctx.translate(r * 0.42, s * r * 0.3); hell(0, 0, 3.2, 4.8, 0, '#111'); hpoly([[0.5, -1], [3, -3.5], [3, 0.5]], '#fff'); ctx.restore(); } ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(r * 0.6, 0, 4, -1.1, 1.1); ctx.stroke(); } },
  centella: { head: '#facc15', suit: '#eab308', line: '#fff',
    back(g) { const r = g.r; for (const s of [-1, 1]) { const ea = Math.PI + s * 0.45 + Math.sin(g.t * 8 + s) * 0.08; hell(Math.cos(ea) * 17, Math.sin(ea) * 17, 12, 4.5, ea, '#facc15', '#fff', 1.5); hell(Math.cos(ea) * 18, Math.sin(ea) * 18, 7, 2, ea, '#fda4af'); }
      const w = Math.sin(g.t * 14) * 3; hpoly([[-r * 0.6, -3], [-r - 14, -6 + w], [-r - 10, 0], [-r - 16, 5 + w], [-r * 0.6, 3]], '#ef4444', '#991b1b', 1); },
    weapon(g) { hhand(6, -g.r * 0.9, '#fff', '#a16207', 4.5); hhand(6, g.r * 0.9, '#fff', '#a16207', 4.5); },
    top(g) { const r = g.r; spikyHair(r, '#eab308', 4, 0.35, 1.5); hcirc(r * 0.55, 0, r * 0.45, '#fef3c7'); },
    face(g) { heyes(g.r, g.o, '#0b0d10', 2.6, 0.38, 0.33); hcirc(g.r * 0.92, 0, 2, '#fb7185'); } },
  caballerito: { head: '#cbd5e1', suit: '#94a3b8', line: '#475569',
    back(g) { const pa = Math.PI + Math.sin(g.t * 4) * 0.25; hell(Math.cos(pa) * 13, Math.sin(pa) * 13, 11, 4.5, pa, '#dc2626', '#7f1d1d', 1); hpoly([[-2, -g.r], [-g.r - 6, -g.r * 0.6], [-g.r - 8, g.r * 0.6], [-2, g.r]], '#1e3a8a', '#172554', 1); },
    weapon(g) { ctx.save(); ctx.rotate((g.swing || 1) * 0.6); hrect(12, -1.8, 21, 3.6, '#e5e7eb', '#64748b', 1); hrect(10, -5, 3, 10, '#facc15'); hhand(9, 0, '#94a3b8'); ctx.restore();
      hell(4, -g.r * 0.95, 4.5, 8, 0, '#b91c1c', '#facc15', 1.5); hcirc(4, -g.r * 0.95, 1.5, '#facc15'); },
    top(g) { const r = g.r; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r * 0.5, 0); ctx.stroke(); },
    face(g) { const r = g.r; hrect(r * 0.42, -r * 0.55, 4.5, r * 1.1, '#0f172a', null, 0, 1.5); hrect(r * 0.2, -1, r * 0.3, 2, '#94a3b8'); } },
  espina: { head: '#fef3c7', suit: '#7f1d1d', line: '#14532d',
    back(g) { const sw = Math.sin(g.t * 3) * 0.15; hpoly([[0, -g.r], [-g.r * 1.7, -g.r * 0.9 + sw * 6], [-g.r * 2.0, 0], [-g.r * 1.7, g.r * 0.9 + sw * 6], [0, g.r]], '#991b1b', '#450a0a', 1.3); },
    weapon(g) { if (!g.o.thrown) { ctx.save(); ctx.translate(9, g.r * 0.85); drawSpearShape(0, 0, -0.12, 1); ctx.restore(); } hhand(2, g.r * 0.85, '#fef3c7'); hhand(10, -g.r * 0.8, '#fef3c7'); },
    top(g) { const r = g.r; hpoly([[r * 0.6, -r * 0.95], [-r * 0.2, -r * 1.05], [-r * 1.75, 0], [-r * 0.2, r * 1.05], [r * 0.6, r * 0.95], [r * 0.25, 0]], '#166534', '#14532d', 1.5); },
    face(g) { const r = g.r; hell(r * 0.55, 0, 4, r * 0.55, 0, '#1c1917'); for (const s of [-1, 1]) hcirc(r * 0.6, s * r * 0.28, 1.6, '#4ade80'); } },
  chef: { head: SKIN.claro, suit: '#fafafa', line: '#d6d3d1',
    weapon(g) { const b = g.rc * 4; hrect(10 - b, 4, 9, 5, '#3f2a14'); hpoly([[19 - b, 3], [34 - b, 5.5], [19 - b, 9]], '#e5e7eb', '#94a3b8', 1); hhand(10 - b, 6.5, SKIN.claro); hhand(8, -g.r * 0.85, SKIN.claro); },
    top(g) { for (const [d, s] of [[-6, -5], [-6, 5], [-10, 0], [-2, 0]]) hcirc(d, s, 6.5, '#fff', '#d6d3d1', 1); hrect(-1, -g.r * 0.9, 3, g.r * 1.8, '#e7e5e4'); },
    face(g) { const r = g.r; heyes(r, g.o, '#111', 2.2, 0.45, 0.32); ctx.fillStyle = '#44403c'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(r * 0.82, s * 3.5, 1.8, 4.5, s * 0.6, 0, TAU); ctx.fill(); } } },
  forjadora: { head: SKIN.moreno, suit: '#14532d', line: '#052e16',
    weapon(g) { const b = g.rc * 4; hhand(12 - b, 6, '#111827', null, 4.5); ctx.save(); ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 12; hcirc(14 - b, 6, 3.5, null, '#86efac', 2.5); ctx.restore(); hhand(8, -g.r * 0.85, '#111827', null, 4.5); hrect(-3, -g.r * 0.9, 5, g.r * 1.8, '#4ade80'); },
    top(g) { const r = g.r; hair(r, '#0b0d10', 0.9); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(-r * 0.4, 0, 4, 'rgba(74,222,128,.25)'); ctx.restore(); },
    face(g) { const r = g.r; hell(r * 0.5, 0, 3.5, r * 0.62, 0, '#14532d'); for (const s of [-1, 1]) hell(r * 0.55, s * r * 0.3, 1.5, 2.6, 0, '#f0fdf4'); } },
  titan: { head: '#111827', suit: '#1f2937', line: '#f97316',
    back(g) { const r = g.r, sw = Math.sin(g.t * 9) * 4; hpoly([[-r * 0.4, -4], [-r - 18, -6 + sw], [-r - 26, sw * 0.5], [-r - 16, 2 + sw], [-r * 0.4, 5]], '#f97316', '#9a3412', 1); },
    weapon(g) { const b = g.rc * 6, sw = g.swing || 1; hhand(10 + (sw > 0 ? b * 2 : 0), -g.r * 0.65, '#f97316', '#7c2d12', 5); hhand(10 + (sw < 0 ? b * 2 : 0), g.r * 0.65, '#f97316', '#7c2d12', 5); },
    top(g) { const r = g.r; spikyHair(r, '#78350f', 5, 0.3, 1.0); hrect(-r * 0.15, -r * 0.95, 3, r * 1.9, '#f97316'); },
    face(g) { const r = g.r; for (const s2 of [-1, 1]) { hcirc(r * 0.5, s2 * r * 0.32, 4, '#7dd3fc', '#f97316', 1.5); hcirc(r * 0.55, s2 * r * 0.32 - 1, 1.2, '#fff'); } } },
  jardinero: { head: SKIN.claro, suit: '#e5e7eb', line: '#78716c',
    back(g) { hrect(-g.r - 7, -7, 10, 14, '#92400e', '#451a03', 1.2, 3); for (const s of [-1, 1]) hell(-g.r - 6, s * 4, 4, 2, s * 0.6 + Math.sin(g.t * 4) * 0.2, '#4ade80'); },
    weapon(g) { const b = g.rc * 3; hhand(12 - b, 6, SKIN.claro); hcirc(16 - b, 6, 4, ['#ef4444', '#facc15', '#3b82f6'][Math.floor(g.t * 2) % 3], '#111', 1); hhand(8, -g.r * 0.85, SKIN.claro); },
    top(g) { const r = g.r; hcirc(-2, 0, r + 1, '#a16207', '#713f12', 1.5); hcirc(-3, 0, r - 5, '#ca8a04'); hrect(-r + 1, -r * 0.62, 3, r * 1.24, '#7c2d12'); },
    face: false },
  // cazador y acechador: 120-cazadores.js
  guerrero: { head: SKIN.claro, suit: '#f97316', line: '#7c2d12',
    weapon(g) { const b = g.rc * 4; for (const s of [-1, 1]) { hrect(5 - b, s * g.r * 0.7 - 3, 6, 6, '#1e3a8a'); hhand(12 - b, s * g.r * 0.6, SKIN.claro); } ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(16 - b, 0, 4 + Math.sin(g.t * 10), 'rgba(253,224,71,.55)'); ctx.restore(); },
    top(g) { const r = g.r, col = g.o.transform ? '#facc15' : '#111827'; if (g.o.transform) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(-3, 0, r + 6, 'rgba(250,204,21,.25)'); ctx.restore(); } spikyHair(r, col, 6, 0.6, 1.1, g.o.transform ? '#a16207' : null, 1.5); },
    face(g) { heyes(g.r, g.o, '#0b0d10', 2.4, 0.5, 0.3); } },
  prodigio: { head: SKIN.claro, suit: '#115e59', line: '#042f2e',
    back(g) { hpoly([[-2, -g.r * 0.9], [-g.r - 6, -g.r * 0.5], [-g.r - 6, g.r * 0.5], [-2, g.r * 0.9]], '#0f766e', '#042f2e', 1); },
    weapon(g) { const b = g.rc * 6; hhand(12 + b, g.r * 0.55, '#f0fdfa', '#0f766e', 4.8); hhand(8, -g.r * 0.65, '#f0fdfa', '#0f766e', 4.8); },
    top(g) { const r = g.r; hair(r, '#14532d', 1.0); for (let k = 0; k < 5; k++) { const aa = 1.6 + k * 0.7; hcirc(Math.cos(aa) * r * 0.8, Math.sin(aa) * r * 0.8, 3.5, '#166534'); } hpoly([[0, -2], [-r * 0.4, -r * 0.9], [-r * 0.2, -2]], '#166534'); },
    face(g) { heyes(g.r, g.o, '#14532d', 2.8, 0.5, 0.33); } },
  boxeador: { head: SKIN.claro, suit: '#7c2d12', line: '#431407',
    weapon(g) { const b = g.rc * 6, sw = g.swing || 1; for (const s of [-1, 1]) { const push = (s === sw ? b * 1.6 : 0); hrect(4, s * g.r * 0.7 - 2.5, 7 + push, 5, '#fef3c7'); hhand(12 + push, s * g.r * 0.62, g.o.curse ? '#111' : '#dc2626', '#fff', 5.5); } },
    top(g) { const r = g.r; spikyHair(r, g.o.curse ? '#111' : '#f9a8d4', 7, 0.28, 1.0, g.o.curse ? '#ef4444' : '#be185d', 0.5); if (g.o.curse) { ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.3, s * r * 0.15); ctx.lineTo(r * 0.75, s * r * 0.55); ctx.stroke(); } } },
    face(g) { heyes(g.r, g.o, g.o.curse ? '#ef4444' : '#0b0d10', 2.4, 0.55, 0.3); } },
  explorador: { head: SKIN.claro, suit: '#15803d', line: '#14532d',
    back(g) { const r = g.r; hcirc(-r * 0.7, 0, 9, '#1e40af', '#facc15', 2); hpoly([[-r * 0.7, -4], [-r * 0.7 + 4, 0], [-r * 0.7, 4], [-r * 0.7 - 4, 0]], '#facc15'); const sw = Math.sin(g.t * 5) * 3; hpoly([[-r * 0.3, -5], [-r * 2.0, sw - 2], [-r * 1.9, sw + 3], [-r * 0.3, 5]], '#16a34a', '#14532d', 1.2); },
    weapon(g) { if (!g.o.swinging) { ctx.save(); ctx.rotate(0.5); hrect(12, -1.8, 20, 3.6, '#e2e8f0', '#64748b', 1); hrect(10, -4.5, 3, 9, '#1e40af'); ctx.restore(); } hhand(10, g.r * 0.55, SKIN.claro); hhand(6, -g.r * 0.85, SKIN.claro); },
    top(g) { const r = g.r; hair(r, '#fde047', 1.25); hell(-r * 0.15, 0, r * 0.85, r * 0.8, 0, '#16a34a', '#14532d', 1.2); },
    face(g) { heyes(g.r, g.o, '#1e3a8a', 2.3, 0.55, 0.3); for (const s of [-1, 1]) hpoly([[0, s * g.r * 0.85], [-2, s * (g.r + 6)], [3, s * g.r * 0.9]], SKIN.claro); } },
  shinobi: { head: SKIN.claro, suit: '#1e1b4b', line: '#3b0764',
    back(g) { for (const s of [-1, 1]) { const w = Math.sin(g.t * 9 + s) * 4; hpoly([[-g.r * 0.7, s * 2], [-g.r - 16, s * 6 + w], [-g.r - 14, s * 10 + w], [-g.r * 0.7, s * 5]], '#a78bfa'); } },
    weapon(g) { const b = g.rc * 4; for (const s of [-1, 1]) { hhand(10 - b, s * g.r * 0.6, '#1e1b4b', '#a78bfa', 4); hpoly([[12 - b, s * g.r * 0.6 - 2.5], [23 - b, s * g.r * 0.6], [12 - b, s * g.r * 0.6 + 2.5]], '#d1d5db', '#6b7280', 1); } },
    top(g) { const r = g.r; spikyHair(r, '#312e81', 5, 0.4, 1.15); hrect(r * 0.05, -r * 0.95, 3.5, r * 1.9, '#a78bfa', null, 0, 1); hrect(r * 0.08, -2.5, 3, 5, '#d1d5db'); },
    face(g) { const r = g.r; hell(r * 0.7, 0, 3.5, r * 0.6, 0, '#1e1b4b'); heyes(r, g.o, '#0b0d10', 2, 0.48, 0.3); } },
  tronador: { head: SKIN.claro, suit: '#475569', line: '#1e3a8a',
    back(g) { const r = g.r, sw = Math.sin(g.t * 4); hpoly([[-2, -r * 1.05], [-r * 1.9, -r * 1.15 + sw * 3], [-r * 2.2, 0], [-r * 1.9, r * 1.15 - sw * 3], [-2, r * 1.05]], '#b91c1c', '#7f1d1d', 1.5); },
    weapon(g) { if (!g.o.thrown) { ctx.save(); ctx.translate(10, g.r * 0.75); hrect(-1, -2, 14, 4, '#78350f'); hrect(10, -7, 10, 14, '#9ca3af', '#4b5563', 1.2, 2); ctx.restore(); } hhand(10, g.r * 0.75, SKIN.claro); hhand(8, -g.r * 0.8, SKIN.claro); },
    top(g) { const r = g.r; hair(r, '#fbbf24', 1.0); hell(-r * 0.05, 0, r * 0.75, r * 0.72, 0, '#94a3b8', '#475569', 1.5); for (const s of [-1, 1]) hpoly([[-2, s * r * 0.6], [-r * 0.9, s * (r + 7)], [-r * 0.2, s * (r * 0.8)]], '#e2e8f0', '#94a3b8', 1); },
    face(g) { const r = g.r; heyes(r, g.o, '#1e3a8a', 2.2, 0.55, 0.3); hell(r * 0.85, 0, 3, r * 0.45, 0, '#f59e0b'); } },
  armadura: { head: '#b91c1c', suit: '#991b1b', line: '#facc15',
    weapon(g) { const b = g.rc * 4; for (const s of [-1, 1]) { hhand(12 - b, s * g.r * 0.65, '#b91c1c', '#facc15', 4.5); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(16 - b, s * g.r * 0.65, 2.5 + g.rc * 3, '#67e8f9'); ctx.restore(); } },
    top(g) { const r = g.r; hell(r * 0.4, 0, r * 0.55, r * 0.7, 0, '#facc15', '#a16207', 1); ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-r * 0.8, 0); ctx.lineTo(r * 0.0, 0); ctx.stroke(); },
    face(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) hrect(r * 0.55, s * r * 0.3 - 1.2, 4, 2.4, '#a5f3fc'); ctx.restore(); hrect(r * 0.75, -0.8, 3, 1.6, '#7f1d1d'); } },
  elastico: { head: SKIN.claro, suit: '#dc2626', line: '#7f1d1d',
    weapon(g) { const b = g.rc * 10, sw = g.swing || 1; for (const s of [-1, 1]) { const ext = s === sw ? b : 0; hrect(4, s * g.r * 0.9 - 2, 12 + ext, 4, SKIN.claro); hhand(17 + ext, s * g.r * 0.85, SKIN.claro, '#9a3412', 4.5); } },
    top(g) { const r = g.r; hair(r, '#111827', 1.0); hcirc(-1, 0, r + 3, '#fde68a', '#a16207', 1.5); hcirc(-1, 0, r * 0.75, '#facc15'); ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3; efCirc(ctx, -1, 0, r * 0.78); ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 0.8; for (let k = 0; k < 10; k++) { const aa = k * TAU / 10; ctx.beginPath(); ctx.moveTo(-1 + Math.cos(aa) * r * 0.85, Math.sin(aa) * r * 0.85); ctx.lineTo(-1 + Math.cos(aa) * (r + 2), Math.sin(aa) * (r + 2)); ctx.stroke(); } },
    face: false },
  motosierra: { head: '#f97316', suit: '#3f6212', line: '#7c2d12',
    weapon(g) { const o = g.o, L = 30 + (o.sawLen || 0) * 9; hrect(8, -7, 10, 14, '#f97316', '#7c2d12', 1.5); hrect(16, -5, L, 10, '#9ca3af', null, 0, 5); const off = o.sawOn > 0 ? (g.t * 90) % 6 : 0; ctx.fillStyle = '#e5e7eb'; for (let k = 16 + off; k < 15 + L; k += 6) { ctx.fillRect(k, -7, 3, 2.5); ctx.fillRect(k, 4.5, 3, 2.5); }
      if (o.sawOn > 0) { ctx.globalAlpha *= 0.5; for (let k = 0; k < 3; k++) hcirc(16 + L + Math.random() * 6, (Math.random() - 0.5) * 10, 1.5, '#fde68a'); ctx.globalAlpha /= 0.5; } hhand(7, -g.r * 0.6, SKIN.medio); hhand(7, g.r * 0.6, SKIN.medio); },
    top(g) { const r = g.r; for (let k = 0; k < 6; k++) { const aa = k * TAU / 6; hpoly([[Math.cos(aa) * r * 0.5, Math.sin(aa) * r * 0.5], [Math.cos(aa + 0.25) * (r + 4), Math.sin(aa + 0.25) * (r + 4)], [Math.cos(aa + 0.5) * r * 0.5, Math.sin(aa + 0.5) * r * 0.5]], '#9ca3af', '#4b5563', 0.8); } hcirc(0, 0, r * 0.55, '#f97316', '#7c2d12', 1.5); },
    face(g) { const r = g.r; for (const s of [-1, 1]) hcirc(r * 0.35, s * 3.5, 1.8, '#fde047'); } },
  cadena: { head: '#1c1917', suit: '#450a0a', line: '#ef4444',
    back(g) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 7; k++) { const aa = Math.PI + (k - 3) * 0.32, fl = 6 + Math.sin(g.t * 14 + k * 1.9) * 3; hpoly([[Math.cos(aa - 0.15) * g.r * 0.8, Math.sin(aa - 0.15) * g.r * 0.8], [Math.cos(aa) * (g.r + fl), Math.sin(aa) * (g.r + fl)], [Math.cos(aa + 0.15) * g.r * 0.8, Math.sin(aa + 0.15) * g.r * 0.8]], k % 2 ? 'rgba(253,224,71,.8)' : 'rgba(249,115,22,.85)'); } ctx.restore(); },
    weapon(g) { const b = g.rc * 4; ctx.strokeStyle = '#9ca3af'; ctx.setLineDash([3, 2]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4, g.r * 0.8); ctx.lineTo(18 - b, g.r * 0.7); ctx.stroke(); ctx.setLineDash([]); hpoly([[18 - b, g.r * 0.7 - 3], [27 - b, g.r * 0.7], [18 - b, g.r * 0.7 + 3]], '#ef4444', '#7f1d1d', 1); hhand(6, g.r * 0.8, '#292524', '#ef4444'); hhand(8, -g.r * 0.8, '#292524', '#ef4444'); },
    top(g) { const r = g.r; hell(r * 0.15, 0, r * 0.75, r * 0.7, 0, '#e7e5e4', '#78716c', 1); },
    face(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) hcirc(r * 0.4, s * r * 0.3, 2.8 + Math.sin(g.t * 12) * 0.6, '#f97316'); ctx.restore(); for (const s of [-1, 1]) hcirc(r * 0.4, s * r * 0.3, 1.3, '#fde047'); for (let k = -1; k <= 1; k++) hrect(r * 0.72, k * 2.5 - 0.8, 2, 1.6, '#1c1917'); } },
  escarcha: { head: '#f0f9ff', suit: '#0891b2', line: '#0e7490',
    back(g) { const sw = Math.sin(g.t * 3) * 3; hpoly([[-2, -g.r * 0.9], [-g.r - 8, -g.r * 0.7 + sw], [-g.r - 12, 0], [-g.r - 8, g.r * 0.7 - sw], [-2, g.r * 0.9]], '#bae6fd', '#0891b2', 1); },
    weapon(g) { const b = g.rc * 4; hhand(12 - b, 6, '#e0f2fe', '#0891b2'); hpoly([[15 - b, 2], [21 - b, 6], [15 - b, 10], [12 - b, 6]], '#a5f3fc', '#fff', 1); hhand(8, -g.r * 0.8, '#e0f2fe', '#0891b2'); },
    top(g) { const r = g.r; hair(r, '#e0f2fe', 1.0, '#7dd3fc'); for (let k = 0; k < 5; k++) { const aa = Math.PI * 0.55 + k * Math.PI * 0.225; hpoly([[Math.cos(aa - 0.12) * r * 0.75, Math.sin(aa - 0.12) * r * 0.75], [Math.cos(aa) * (r + 8 - (k % 2) * 3), Math.sin(aa) * (r + 8 - (k % 2) * 3)], [Math.cos(aa + 0.12) * r * 0.75, Math.sin(aa + 0.12) * r * 0.75]], '#a5f3fc', '#fff', 1); } },
    face(g) { heyes(g.r, g.o, '#0e7490', 2.4, 0.55, 0.3); } },
  // hechicero (Doctor Strange): la ficha está en 64-hechicero.js
  mercenario: { head: '#b91c1c', suit: '#27272a', line: '#0b0d10',
    back(g) { if (g.o.mode !== 'katanas') for (const s of [-1, 1]) { ctx.save(); ctx.rotate(s * 0.55); hrect(-g.r - 14, -1.5, 24, 3, '#e5e7eb', '#71717a', 1); hrect(-g.r + 8, -2.5, 6, 5, '#111'); ctx.restore(); } },
    weapon(g) { const b = g.rc * 4;
      if (g.o.mode === 'katanas') dpArmas(g);   // 162-alardes.js
      else for (const s of [-1, 1]) { if (!hArma('pistola', 19 - b, s * 7, 25)) { hrect(10 - b, s * 7 - 2.5, 16, 5, '#374151', '#111', 1); hrect(10 - b, s * 7, 5, 5 * s, '#1f2937'); } hhand(10 - b, s * 7, '#111827'); } },
    top(g) { const r = g.r; ctx.strokeStyle = '#0b0d10'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.9, 0); ctx.lineTo(r * 0.2, 0); ctx.stroke(); },
    face(g) { const r = g.r; for (const s of [-1, 1]) { hell(r * 0.5, s * r * 0.35, 4.5, 5.5, 0, '#0b0d10'); hell(r * 0.55, s * r * 0.35, 2.5, 3.5, 0, '#f8fafc'); } } },
  velocista: { head: SKIN.claro, suit: '#a16207', line: '#365314',
    back(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(-r * 0.2, 0, 5 + Math.sin(g.t * 8), 'rgba(132,204,22,.5)'); ctx.restore(); hcirc(-r * 0.2, 0, 3.5, '#d9f99d', '#365314', 1); },
    weapon(g) { const b = g.rc * 3; for (const s of [-1, 1]) { if (!hArma('pistola', 18 - b, s * 7, 24)) { hrect(10 - b, s * 7 - 2.5, 15, 5, '#374151', '#111', 1); } hhand(10 - b, s * 7, SKIN.claro); } },
    top(g) { const r = g.r; spikyHair(r, '#78350f', 6, 0.38, 0.9, null, 2); hrect(r * 0.35, -r * 0.75, 4.5, r * 1.5, '#84cc16', '#365314', 1, 2); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hrect(r * 0.4, -r * 0.6, 3, r * 1.2, 'rgba(217,249,157,.6)'); ctx.restore(); },
    face: false },
  tirano: { head: '#111827', suit: '#1f2937', line: '#4b5563',
    back(g) { const r = g.r, sw = Math.sin(g.t * 3) * 0.15; hpoly([[0, -r * 1.1], [-r * 2.1, -r * 1.3 + sw * 8], [-r * 2.4, 0], [-r * 2.1, r * 1.3 + sw * 8], [0, r * 1.1]], '#0b0d10', '#374151', 1.5); hpoly([[-2, -r * 0.8], [-r * 1.7, -r * 0.9 + sw * 6], [-r * 1.9, 0], [-r * 1.7, r * 0.9 + sw * 6], [-2, r * 0.8]], '#7f1d1d'); },
    weapon(g) { hhand(9, g.r * 0.65, '#111827', '#4b5563'); hhand(8, -g.r * 0.8, '#111827', '#4b5563');
      if (!g.o.thrown) { ctx.save(); ctx.translate(9, g.r * 0.65); ctx.rotate(-0.5 * (g.swing || 1)); ctx.fillStyle = '#9ca3af'; ctx.fillRect(-5, -2, 9, 4); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        for (const [w, col] of [[8, 'rgba(220,38,38,.35)'], [4, 'rgba(248,113,113,.9)'], [1.6, '#fff']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(36, 0); ctx.stroke(); } ctx.restore(); } },
    top(g) { const r = g.r; hpoly([[r * 0.9, -r * 0.55], [r * 0.2, -r * 0.95], [-r * 0.9, -r * 0.6], [-r * 1.05, 0], [-r * 0.9, r * 0.6], [r * 0.2, r * 0.95], [r * 0.9, r * 0.55]], '#1f2937', '#4b5563', 1.5); for (const s of [-1, 1]) hpoly([[-r * 0.2, s * r * 0.6], [-r * 0.75, s * (r + 4)], [-r * 0.5, s * r * 0.5]], '#374151'); hpoly([[r * 0.3, 0], [-r * 0.9, -2], [-r * 0.9, 2]], '#374151'); },
    face(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; hrect(r * 0.55, -r * 0.55, 3, r * 1.1, 'rgba(239,68,68,.95)', null, 0, 1.5); ctx.restore(); } },
  lobo: { head: '#6b7280', suit: '#4b5563', line: '#1f2937',
    back(g) { const w = Math.sin(g.t * 6) * 0.3; ctx.save(); ctx.rotate(Math.PI + w); hell(g.r + 9, 0, 13, 6, 0, '#6b7280', '#1f2937', 1.5); hell(g.r + 17, 0, 5, 4, 0, '#e5e7eb'); ctx.restore(); },
    weapon(g) { const b = g.rc * 5, sw = g.swing || 1; for (const s of [-1, 1]) { const push = s === sw ? b : 0; hhand(9 + push, s * g.r * 0.72, '#4b5563', '#1f2937', 4.8); for (let k = -1; k <= 1; k++) hpoly([[12 + push, s * g.r * 0.72 + k * 2.5], [19 + push, s * g.r * 0.72 + k * 3.2], [12 + push, s * g.r * 0.72 + k * 2.5 + 1.2]], '#f1f5f9'); } },
    top(g) { const r = g.r; spikyHair(r, '#4b5563', 6, 0.25, 1.2, '#1f2937'); for (const s of [-1, 1]) hpoly([[-r * 0.1, s * r * 0.45], [-r * 0.55, s * (r + 7)], [r * 0.25, s * r * 0.85]], '#4b5563', '#1f2937', 1.2); for (const s of [-1, 1]) hpoly([[-r * 0.05, s * r * 0.55], [-r * 0.4, s * (r + 3)], [r * 0.15, s * r * 0.82]], '#f9a8d4');
      hell(r * 0.75, 0, r * 0.5, r * 0.38, 0, '#9ca3af', '#1f2937', 1.2); hcirc(r * 1.18, 0, 2.6, '#0b0d10'); },
    face(g) { const r = g.r, glow = g.o.moon; if (glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) hcirc(r * 0.32, s * r * 0.38, 4.5, 'rgba(250,204,21,.5)'); ctx.restore(); } for (const s of [-1, 1]) { hell(r * 0.32, s * r * 0.38, 2, 2.6, 0, '#facc15'); hell(r * 0.35, s * r * 0.38, 0.9, 2, 0, '#0b0d10'); } } },
  demonio: { head: '#b91c1c', suit: '#7f1d1d', line: '#450a0a',
    back(g) { const r = g.r, fl = Math.sin(g.t * 5) * 0.2;
      for (const s of [-1, 1]) { ctx.save(); ctx.rotate(s * (2.3 + fl)); hpoly([[r * 0.5, 0], [r * 1.9, -r * 0.35], [r * 2.2, r * 0.25], [r * 1.7, r * 0.15], [r * 1.5, r * 0.55], [r * 1.2, r * 0.35], [r * 0.9, r * 0.7]], '#450a0a', '#991b1b', 1.2); ctx.restore(); }
      ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 3; ctx.lineCap = 'round'; const w = Math.sin(g.t * 4) * 6; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(-r - 12, w, -r - 20, -w * 0.5); ctx.stroke(); ctx.lineCap = 'butt';
      hpoly([[-r - 20, -w * 0.5 - 4], [-r - 27, -w * 0.5], [-r - 20, -w * 0.5 + 4], [-r - 17, -w * 0.5]], '#450a0a'); },
    weapon(g) { const blue = g.o.blueFire; for (const s of [-1, 1]) { hhand(11, s * g.r * 0.55, '#991b1b', '#450a0a', 4.5); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(14, s * g.r * 0.55, 3 + Math.sin(g.t * 14 + s) * 1.2, blue ? 'rgba(96,165,250,.8)' : 'rgba(249,115,22,.8)'); ctx.restore(); } },
    top(g) { const r = g.r; hair(r, '#1c1917', 1.15); for (const s of [-1, 1]) hpoly([[r * 0.1, s * r * 0.45], [-r * 0.5, s * (r + 9)], [-r * 0.9, s * (r + 6)], [-r * 0.25, s * r * 0.75]], '#e7e5e4', '#78716c', 1.2); },
    face(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) hcirc(r * 0.45, s * r * 0.32, 3.4, g.o.blueFire ? 'rgba(96,165,250,.7)' : 'rgba(250,204,21,.6)'); ctx.restore(); for (const s of [-1, 1]) hell(r * 0.45, s * r * 0.32, 1.6, 2.4, 0, '#fef08a'); for (let k = -1; k <= 1; k += 2) hpoly([[r * 0.78, k * 3], [r * 0.95, k * 2], [r * 0.78, k * 1]], '#f5f5f4'); } },
  diablillo: { head: '#dc2626', suit: '#991b1b', line: '#450a0a',
    back(g) { ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 2; ctx.beginPath(); const w = Math.sin(g.t * 8) * 4; ctx.moveTo(-g.r, 0); ctx.quadraticCurveTo(-g.r - 8, w, -g.r - 13, -w); ctx.stroke(); hpoly([[-g.r - 13, -w - 3], [-g.r - 18, -w], [-g.r - 13, -w + 3]], '#450a0a'); },
    weapon(g) { for (const s of [-1, 1]) hhand(7, s * g.r * 0.7, '#991b1b', '#450a0a', 3); },
    top(g) { const r = g.r; for (const s of [-1, 1]) hpoly([[0, s * r * 0.5], [-r * 0.7, s * (r + 5)], [-r * 0.2, s * r * 0.8]], '#f5f5f4', '#78716c', 1); },
    face(g) { const r = g.r; for (const s of [-1, 1]) hcirc(r * 0.45, s * r * 0.33, 1.8, '#fde047'); } },
  topo: { head: '#3f2a1d', suit: '#2f1f15', line: '#1c120b',
    back(g) { ctx.strokeStyle = '#f9a8d4'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-g.r, 0); ctx.lineTo(-g.r - 8, Math.sin(g.t * 5) * 2); ctx.stroke(); ctx.lineCap = 'butt'; },
    weapon(g) { const b = g.rc * 4; for (const s of [-1, 1]) { ctx.save(); ctx.translate(7 + b * 0.5, s * (g.r * 0.85 + b)); ctx.rotate(s * 0.5); hell(0, 0, 7, 5.5, 0, '#f9a8d4', '#9d174d', 1.2); for (let k = -1; k <= 1; k++) hpoly([[5, k * 3 - 1], [11, k * 3.6], [5, k * 3 + 1]], '#f1f5f9'); ctx.restore(); } },
    top(g) { const r = g.r; for (let k = 0; k < 6; k++) { const aa = Math.PI * 0.6 + k * 0.32; hcirc(Math.cos(aa) * r * 0.75, Math.sin(aa) * r * 0.75, 3, '#2a1c13'); } hcirc(-r * 0.35, 0, r * 0.5, '#facc15', '#a16207', 1.5); hrect(-r * 0.35 - 1, -r * 0.5, 2, r, '#a16207'); hrect(r * 0.1, -3, 5, 6, '#374151', null, 0, 1.5); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(r * 0.1 + 5, 0, 2.6, '#fef9c3'); ctx.globalAlpha *= 0.22; hpoly([[r * 0.4, -3], [r * 2.4, -12], [r * 2.4, 12], [r * 0.4, 3]], '#fef3c7'); ctx.restore(); },
    face(g) { const r = g.r; hell(r * 0.95, 0, 4.5, 4, 0, '#f472b6', '#9d174d', 1); for (const s of [-1, 1]) hcirc(r * 0.6, s * r * 0.36, 1.4, '#0b0d10'); for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(r * 0.85, s * 3); ctx.lineTo(r * 1.2, s * (6 + k * 3)); ctx.stroke(); } } },
  paragon: { head: SKIN.claro, suit: '#f8fafc', line: '#1e40af',
    back(g) { const r = g.r, sw = Math.sin(g.t * 4); hpoly([[-2, -r * 1.1], [-r * 2.2, -r * 1.25 + sw * 4], [-r * 2.6, 0], [-r * 2.2, r * 1.25 - sw * 4], [-2, r * 1.1]], '#1d4ed8', '#1e3a8a', 1.5); },
    weapon(g) { const b = g.rc * 6, sw = g.swing || 1; hhand(10 + (sw > 0 ? b * 2 : 0), -g.r * 0.65, '#f8fafc', '#1e40af', 5); hhand(10 + (sw < 0 ? b * 2 : 0), g.r * 0.65, '#f8fafc', '#1e40af', 5); hpoly([[0, -4], [5, 0], [0, 4], [-5, 0]], '#facc15'); },
    top(g) { const r = g.r; hair(r, '#1c1917', 0.95); ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r * 0.4, -3, 3.5, 2.6, 5.8); ctx.stroke(); },
    face(g) { const r = g.r, burn = g.o.eyes; heyes(r, g.o, '#1e3a8a', 2.3, 0.62, 0.28); } },
  aracnido: { head: '#111827', suit: '#0f766e', line: '#2dd4bf',
    weapon(g) { for (const s2 of [-1, 1]) hhand(10, s2 * g.r * 0.65, '#0f766e', '#042f2e', 4); },
    top(g) { const r = g.r; ctx.strokeStyle = 'rgba(45,212,191,.7)'; ctx.lineWidth = 1; for (let k = 0; k < 8; k++) { const aa = k * TAU / 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(aa) * r * 0.95, Math.sin(aa) * r * 0.95); ctx.stroke(); } for (const rr of [0.35, 0.65]) { efCirc(ctx, 0, 0, r * rr); } },
    face(g) { const r = g.r; for (const s2 of [-1, 1]) { ctx.save(); ctx.translate(r * 0.5, s2 * r * 0.36); ctx.rotate(s2 * 0.5); hell(0, 0, 3.4, 5.5, 0, '#fde047', '#111827', 1.5); ctx.restore(); } } },
  psiquico: { head: SKIN.claro, suit: '#4c1d95', line: '#2e1065',
    weapon(g) { for (const s2 of [-1, 1]) hhand(9, s2 * g.r * 0.7, SKIN.claro); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(14, 0, 4 + Math.sin(g.t * 8), 'rgba(192,132,252,.55)'); ctx.restore(); },
    top(g) { const r = g.r; spikyHair(r, '#e5e7eb', 6, 0.22, 0.95, '#a8a29e'); },
    face(g) { heyes(g.r, g.o, '#0b0d10', 1.9, 0.55, 0.3); ctx.strokeStyle = '#a16207'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(g.r * 0.85, -2); ctx.lineTo(g.r * 0.85, 2); ctx.stroke(); } },
  embaucador: { head: SKIN.claro, suit: '#78350f', line: '#451a03',
    weapon(g) { const b = g.rc * 4; hhand(10 - b, 6, SKIN.claro); hcirc(14 - b, 6, 3, '#f8fafc'); hhand(8, -g.r * 0.8, SKIN.claro); hpoly([[2, -2], [9, 0], [2, 2]], '#a21caf'); },
    top(g) { const r = g.r; hair(r, '#ca8a04', 1.05); for (let k = 0; k < 4; k++) hpoly([[-r * 0.2 + k * 2, -r * 0.6 + k * 4], [r * 0.3, -r * 0.2 + k * 4], [-r * 0.1, -r * 0.4 + k * 4]], '#eab308'); },
    face(g) { const r = g.r; hrect(r * 0.45, -r * 0.62, 4, r * 1.24, '#111827', null, 0, 2); hrect(r * 0.5, -r * 0.5, 1.5, 3, 'rgba(255,255,255,.5)'); } },
  cibernetico: { head: SKIN.medio, suit: '#111827', line: '#4ade80',
    back(g) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) hrect(-g.r - 2 + k * 4, -1.5, 3, 3, g.o.sande ? `hsl(${(g.t * 400 + k * 60) % 360},90%,60%)` : '#4ade80'); ctx.restore(); },
    weapon(g) { const b = g.rc * 3; hrect(8 - b, 2, 22, 6, '#374151', '#111', 1, 1); hrect(14 - b, 8, 4, 6, '#1f2937'); hhand(10 - b, 6, SKIN.medio); hhand(22 - b, 4, SKIN.medio); },
    top(g) { const r = g.r; hair(r, '#1c1917', 1.15); ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 1; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-r * 0.2, s2 * r * 0.5); ctx.lineTo(r * 0.2, s2 * r * 0.8); ctx.stroke(); } },
    face(g) { heyes(g.r, g.o, '#14532d', 2.2, 0.55, 0.3); } },
  visor: { head: SKIN.claro, suit: '#1e3a8a', line: '#facc15',
    weapon(g) { for (const s2 of [-1, 1]) hhand(9, s2 * g.r * 0.7, '#facc15', '#a16207'); },
    top(g) { const r = g.r; hair(r, '#78350f', 1.0); },
    face(g) { const r = g.r; hrect(r * 0.3, -r * 0.8, 6, r * 1.6, '#374151', null, 0, 2); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hrect(r * 0.45, -r * 0.65, 3.5, r * 1.3, '#ef4444', null, 0, 1.5); hcirc(r * 0.6, 0, 6 + Math.sin(g.t * 8), 'rgba(239,68,68,.25)'); ctx.restore(); } },
  triplet: { head: '#a16207', suit: '#92400e', line: '#451a03',
    weapon(g) { ctx.save(); ctx.rotate((g.swing || 1) * 0.55); hrect(8, -2.5, 34, 6, '#d6a36b', '#78350f', 1, 3); hrect(30, -4, 12, 9, '#c08a52', '#78350f', 1, 4); hhand(9, 0, '#a16207', '#451a03'); ctx.restore(); hhand(6, -g.r * 0.85, '#a16207', '#451a03'); },
    top(g) { const r = g.r; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.2; for (const rr of [0.25, 0.5, 0.75]) { efCirc(ctx, -r * 0.1, 0, r * rr); } hcirc(-r * 0.1, 0, 2, '#78350f'); },
    face(g) { const r = g.r; for (const s2 of [-1, 1]) { hcirc(r * 0.5, s2 * r * 0.35, 4, '#fff', '#111', 1); hcirc(r * 0.6, s2 * r * 0.35, 2, '#111'); } ctx.strokeStyle = '#111'; ctx.lineWidth = 2; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.25, s2 * r * 0.15); ctx.lineTo(r * 0.35, s2 * r * 0.55); ctx.stroke(); } } },
  cientifico: { head: SKIN.claro, suit: '#f8fafc', line: '#94a3b8',
    weapon(g) { const b = g.rc * 3; if (!hArma('portales', 18 - b, 6, 33)) { hrect(8 - b, 2, 16, 7, '#e5e7eb', '#475569', 1, 2); hcirc(24 - b, 5.5, 3.5, '#84cc16', '#365314', 1); } hhand(10 - b, 6, SKIN.claro); hhand(6, -g.r * 0.85, SKIN.claro); hrect(2, -g.r * 0.95, 4, 7, '#a3e635'); },
    top(g) { const r = g.r; for (let k = 0; k < 6; k++) { const aa = Math.PI * 0.55 + k * 0.32; hcirc(Math.cos(aa) * r * 0.8, Math.sin(aa) * r * 0.8, 3.2, '#e5e7eb'); } hrect(-r * 0.05, -r * 0.6, 5, r * 1.2, '#1f2937', null, 0, 2); for (const s2 of [-1, 1]) hcirc(r * 0.0, s2 * r * 0.32, 3.2, '#a3e635', '#1f2937', 1); },
    face(g) { heyes(g.r, g.o, '#0b0d10', 1.8, 0.62, 0.28); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(g.r * 0.4, -g.r * 0.5); ctx.lineTo(g.r * 0.5, -g.r * 0.1); ctx.moveTo(g.r * 0.4, g.r * 0.5); ctx.lineTo(g.r * 0.5, g.r * 0.1); ctx.stroke(); } },
  voltio: { head: '#0e7490', suit: '#0891b2', line: '#083344',
    weapon(g) { const b = g.rc * 4, ch = g.o.charge || 0; hrect(6 - b, 2, 22, 10, '#0e7490', '#083344', 1.5, 4); hcirc(28 - b, 7, 4, '#083344'); if (ch > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(30 - b, 7, 4 + ch * 9, ch >= 1 ? 'rgba(253,224,71,.6)' : 'rgba(103,232,249,.5)'); ctx.restore(); } hhand(8, -g.r * 0.8, '#0891b2', '#083344'); },
    top(g) { const r = g.r; for (const s2 of [-1, 1]) hcirc(-r * 0.05, s2 * r * 0.95, 4.5, '#22d3ee', '#083344', 1.5); hrect(-r * 0.6, -1.5, r * 0.9, 3, '#22d3ee'); hell(r * 0.5, 0, r * 0.42, r * 0.5, 0, SKIN.claro); },
    face(g) { heyes(g.r, g.o, '#0e7490', 2.4, 0.55, 0.25); } },
  giro: { head: SKIN.medio, suit: '#1e3a8a', line: '#0f172a',
    weapon(g) { for (const s2 of [-1, 1]) { hhand(9, s2 * g.r * 0.75, SKIN.medio); if (!g.o.thrown) { hcirc(14, s2 * g.r * 0.75, 5, '#64748b', '#e2e8f0', 1.5); } } },
    top(g) { const r = g.r; hcirc(-1, 0, r + 2, '#1e293b', '#0f172a', 1.5); hcirc(-2, 0, r * 0.6, '#334155'); hrect(-r * 0.2, -r - 1, 3, 2 * r + 2, '#facc15'); for (let k = 0; k < 4; k++) hpoly([[-r * 0.6 - k * 2, -r * 0.6 + k * 3], [-r - 6 - k, -r * 0.5 + k * 4], [-r * 0.7 - k * 2, -r * 0.4 + k * 3]], '#78350f'); },
    face(g) { heyes(g.r, g.o, '#0b0d10', 2.2, 0.7, 0.3); } },
  saltarin: { head: SKIN.claro, suit: '#15803d', line: '#14532d',
    weapon(g) { for (const s2 of [-1, 1]) hhand(9, s2 * g.r * 0.72, '#f8fafc', '#94a3b8', 4.3); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(13, g.r * 0.72, 3 + Math.sin(g.t * 12), 'rgba(251,146,60,.6)'); ctx.restore(); },
    top(g) { const r = g.r; hcirc(-r * 0.15, 0, r * 0.92, '#f97316', '#9a3412', 1.5); hell(r * 0.55, 0, r * 0.45, r * 0.7, 0, '#ea580c', '#9a3412', 1); hcirc(-r * 0.2, 0, 4, '#fef08a'); },
    face(g) { const r = g.r; heyes(r, g.o, '#1e3a8a', 2, 0.55, 0.28); for (const s2 of [-1, 1]) hell(r * 0.85, s2 * 3.5, 2, 4.5, s2 * 0.6, '#3f2a14'); } },
  gloton: { head: '#a3e635', suit: '#65a30d', line: '#365314',
    weapon(g) { for (const s2 of [-1, 1]) hcirc(4, s2 * (g.r + 2), 5, '#a3e635', '#365314', 1.5); },
    top(g) { const r = g.r; if (g.o.copy) { const col = (Object.values(COPY).find(q => q.name === g.o.copy) || {}).color || '#fff'; hpoly([[-r * 0.4, -r * 0.7], [-r * 1.1, 0], [-r * 0.4, r * 0.7], [-r * 0.2, 0]], col, '#1f2937', 1); } },
    face(g) { const r = g.r; for (const s2 of [-1, 1]) { hell(r * 0.35, s2 * r * 0.35, 2.4, 4, 0, '#111'); hcirc(r * 0.38, s2 * r * 0.35 - 1.5, 1, '#fff'); hell(r * 0.2, s2 * r * 0.7, 2.5, 1.5, 0, 'rgba(244,114,182,.6)'); }
      if (g.o.inhale) hell(r * 0.75, 0, 5, 7, 0, '#3f0d12'); else { ctx.strokeStyle = '#3f0d12'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(r * 0.55, 0, 3, -1.2, 1.2); ctx.stroke(); } } },
  cazadora: { head: '#6b21a8', suit: '#3b0764', line: '#facc15',
    weapon(g) { const b = g.rc * 4; if (!hArma('canon', 19 - b, 7.5, 38)) { hrect(6 - b, 2, 24, 11, '#581c87', '#facc15', 1.5, 4); hcirc(30 - b, 7.5, 4, '#0f172a'); } ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(30 - b, 7.5, 2.5 + g.rc * 3, '#67e8f9'); ctx.restore(); hhand(8, -g.r * 0.8, '#581c87', '#facc15', 4.5); },
    top(g) { const r = g.r; for (const s2 of [-1, 1]) hcirc(-2, s2 * (r + 1), 7, '#7e22ce', '#facc15', 1.5); hrect(-r * 0.9, -2, r * 1.1, 4, '#581c87'); },
    face(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; hell(r * 0.5, 0, r * 0.32, r * 0.55, 0, 'rgba(45,212,191,.85)'); ctx.restore(); hell(r * 0.45, -r * 0.2, 1.5, 3, 0.4, 'rgba(255,255,255,.7)'); } },
  segador: { head: '#1e1b4b', suit: '#111827', line: '#94a3b8',
    back(g) { const r = g.r, sw = Math.sin(g.t * 3) * 0.2; hpoly([[0, -r * 1.05], [-r * 2.0, -r * 1.2 + sw * 6], [-r * 2.3, -r * 0.3], [-r * 2.1, r * 0.4], [-r * 2.0, r * 1.2 - sw * 6], [0, r * 1.05]], '#0b0d10', '#334155', 1.2); },
    weapon(g) { if (!g.o.swinging) { ctx.save(); ctx.rotate(0.6); hrect(4, -2, 40, 4, '#3f2a14'); ctx.beginPath(); ctx.moveTo(42, -2); ctx.quadraticCurveTo(52, -24, 30, -34); ctx.quadraticCurveTo(44, -20, 38, -2); ctx.closePath(); ctx.fillStyle = '#e2e8f0'; ctx.fill(); ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); } hhand(10, g.r * 0.5, '#e2e8f0', '#64748b', 3.8); hhand(6, -g.r * 0.8, '#e2e8f0', '#64748b', 3.8); },
    top(g) { const r = g.r; hpoly([[r * 0.9, -r * 0.7], [-r * 0.3, -r * 1.05], [-r * 1.5, 0], [-r * 0.3, r * 1.05], [r * 0.9, r * 0.7], [r * 0.4, 0]], '#1e1b4b', '#334155', 1.5); },
    face(g) { const r = g.r; hell(r * 0.55, 0, r * 0.3, r * 0.5, 0, '#e2e8f0'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const glow = Math.min(1, 0.3 + (g.o.souls || 0) / 400); for (const s2 of [-1, 1]) hcirc(r * 0.6, s2 * r * 0.2, 2.2, `rgba(165,180,252,${glow})`); ctx.restore(); } },
  anima: { head: SKIN.claro, suit: '#1e1b4b', line: '#0b0d10',
    weapon(g) { for (const s2 of [-1, 1]) hhand(7, s2 * g.r * 0.8, SKIN.claro); hrect(2, g.r * 0.4, 6, 3, '#facc15'); },
    top(g) { const r = g.r; spikyHair(r, '#111827', 7, 0.35, 0.9, null, 1.5); hcirc(-r * 0.15, 0, r * 0.75, '#111827'); hrect(r * 0.3, -r * 0.85, 4, r * 1.7, '#111827', null, 0, 2); hrect(r * 0.33, -r * 0.3, 3, 4, '#facc15'); },
    face(g) { const r = g.r; for (const s2 of [-1, 1]) { hell(r * 0.68, s2 * r * 0.3, 1.6, 2.6, 0, '#0b0d10'); } ctx.strokeStyle = '#0b0d10'; ctx.lineWidth = 1.5; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.55, s2 * r * 0.12); ctx.lineTo(r * 0.6, s2 * r * 0.5); ctx.stroke(); } } },
  infinito: { head: SKIN.claro, suit: '#111827', line: '#1e3a8a',
    weapon(g) { for (const s2 of [-1, 1]) hhand(9, s2 * g.r * 0.72, SKIN.claro); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(14, -g.r * 0.72, 3 + Math.sin(g.t * 8), 'rgba(239,68,68,.6)'); hcirc(14, g.r * 0.72, 3 + Math.cos(g.t * 8), 'rgba(96,165,250,.6)'); ctx.restore(); },
    top(g) { const r = g.r; spikyHair(r, '#f8fafc', 8, 0.32, 0.85, '#cbd5e1', 1.5); hrect(-r * 0.9, -r * 0.95, r * 0.6, 3, '#111827'); },
    face(g) { const r = g.r; for (const s2 of [-1, 1]) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(r * 0.55, s2 * r * 0.32, 3.2, 'rgba(96,165,250,.6)'); ctx.restore(); hcirc(r * 0.55, s2 * r * 0.32, 1.8, '#bfdbfe'); } } },
  respiro: { head: SKIN.claro, suit: '#14532d', line: '#052e16',
    back(g) { const r = g.r; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) hrect(-r * 1.15 - i * 3, -r * 0.95 + j * r * 0.48, 3, r * 0.48, '#0b0d10'); },
    weapon(g) { if (!g.o.swinging) { ctx.save(); ctx.rotate(0.55); hrect(8, -1.5, 34, 3, '#1e293b'); hrect(16, -1.2, 26, 2.4, '#0ea5e9'); hrect(7, -4, 3, 8, '#111'); ctx.restore(); } hhand(9, g.r * 0.55, SKIN.claro); hhand(6, -g.r * 0.8, SKIN.claro); },
    top(g) { const r = g.r; spikyHair(r, '#7f1d1d', 7, 0.25, 0.95, '#450a0a', 1); for (const s2 of [-1, 1]) hrect(r * 0.15, s2 * (r + 2) - 2, 4, 4, '#f8fafc', '#b91c1c', 1); },
    face(g) { const r = g.r; heyes(r, g.o, '#7f1d1d', 2, 0.58, 0.3); hrect(r * 0.62, r * 0.05, 3, 3, 'rgba(185,28,28,.65)'); } },
  capitan: { head: SKIN.claro, suit: '#78350f', line: '#1c1917',
    back(g) { const r = g.r, sw = Math.sin(g.t * 3) * 0.15; hpoly([[-2, -r * 0.9], [-r * 1.6, -r * 0.8 + sw * 4], [-r * 1.75, r * 0.8 - sw * 4], [-2, r * 0.9]], '#166534', '#14532d', 1.2); for (const s2 of [-1, 1]) hrect(-r * 0.7, s2 * r * 1.05 - 3, r * 0.9, 6, '#64748b', '#334155', 1, 2); },
    weapon(g) { for (const s2 of [-1, 1]) { ctx.save(); ctx.translate(8, s2 * g.r * 0.75); ctx.rotate(s2 * 0.3 - (g.o.swinging ? s2 * 0.8 : 0)); hrect(0, -1.5, 26, 3, '#e2e8f0', '#94a3b8', 0.8); hrect(-4, -2.5, 6, 5, '#475569'); ctx.restore(); hhand(8, s2 * g.r * 0.75, SKIN.claro); } },
    top(g) { const r = g.r; hair(r, '#111827', 0.95); hrect(-r * 0.95, -r * 0.4, r * 0.4, r * 0.8, '#1f2937'); },
    face(g) { const r = g.r; for (const s2 of [-1, 1]) { hell(r * 0.66, s2 * r * 0.3, 1.2, 2.4, 0, '#0b0d10'); ctx.strokeStyle = '#0b0d10'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(r * 0.5, s2 * r * 0.15); ctx.lineTo(r * 0.55, s2 * r * 0.48); ctx.stroke(); } } },
  verdugo: { head: '#3f6212', suit: '#4d7c0f', line: '#1a2e05',
    weapon(g) { const b = g.rc * 5, fury = g.o.berserk; if (fury) { for (const s2 of [-1, 1]) hhand(12, s2 * g.r * 0.7, '#4d7c0f', '#ef4444', 5.5); return; } const bf = g.o.pl && g.o.pl.bfgT > game.t && artGet('fx-bfg'); if (bf) { const q = clamp((g.o.pl.bfgT - game.t - 0.72) / 0.28, 0, 1) * 9; ctx.drawImage(bf, -4 - q, -31, 62, 62); hhand(8 - q, g.r * 0.72, '#4d7c0f', '#1a2e05', 5); hhand(22 - q, -g.r * 0.74, '#4d7c0f', '#1a2e05', 5); return; }   /* mientras dispara el BFG lo lleva en las manos */ if (!hArma('recortada', 27 - b, g.r * 0.22, 46)) { hrect(2 - b, -5, 32, 10, '#374151', '#111827', 1.5, 2); hrect(30 - b, -4.5, 6, 4, '#111827'); hrect(30 - b, 0.5, 6, 4, '#111827'); hrect(2 - b, -3, 10, 6, '#78350f'); } for (const [x0, y0, x1, y1] of [[-1, g.r * 0.92, 11 - b * 0.6, g.r * 0.56], [1, -g.r * 0.9, 27 - b, -g.r * 0.2]]) { ctx.lineCap = 'round'; for (const [c, w] of [['#141f06', 10.5], ['#567a20', 8], ['#7ba035', 2.4]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0 - (w < 3 ? 1.8 : 0)); ctx.lineTo(x0 + (x1 - x0) * 0.72, y0 + (y1 - y0) * 0.72 - (w < 3 ? 1.8 : 0)); ctx.stroke(); } ctx.lineCap = 'butt'; hhand(x1, y1, '#31401a', '#0d1405', 5.2); ctx.strokeStyle = 'rgba(190,214,130,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x1, y1, 3.4, 3.6, 5.2); ctx.stroke(); } },
    top(g) { const r = g.r; hcirc(-r * 0.1, 0, r * 0.9, '#4d7c0f', '#1a2e05', 1.5); hrect(-r * 0.6, -r * 0.15, r * 0.9, r * 0.3, '#365314'); },
    face(g) { const r = g.r; hpoly([[r * 0.25, -r * 0.6], [r * 0.95, -r * 0.3], [r * 0.95, r * 0.3], [r * 0.25, r * 0.6]], '#fbbf24', '#78350f', 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hpoly([[r * 0.4, -r * 0.4], [r * 0.85, -r * 0.2], [r * 0.85, r * 0.2], [r * 0.4, r * 0.4]], 'rgba(253,230,138,.4)'); ctx.restore(); } },
  huesos: { head: '#f1f5f9', suit: '#1d4ed8', line: '#475569',   // Sans (103-sans.js)
    back(g) { snHeroBack(g); }, weapon(g) { snHeroWeapon(g); }, top(g) { snHeroTop(g); }, face(g) { snHeroFace(g); } },
  karateka: { head: SKIN.moreno || SKIN.claro, suit: '#f8fafc', line: '#94a3b8',
    back(g) { const r = g.r, sw = Math.sin(g.t * 6); for (const s2 of [-1, 1]) hpoly([[-r * 0.8, s2 * 2], [-r * 1.9, s2 * (6 + sw * 3)], [-r * 1.8, s2 * (10 + sw * 3)], [-r * 0.8, s2 * 4]], '#dc2626'); },
    weapon(g) { const p = g.o.swinging ? 8 : 0; hhand(10 + p, g.r * 0.65, '#7f1d1d', '#450a0a', 4.8); hhand(8, -g.r * 0.75, '#7f1d1d', '#450a0a', 4.8); },
    top(g) { const r = g.r; hair(r, '#1c1917', 1.05); hrect(-r * 0.15, -r - 1, 4, 2 * r + 2, '#dc2626'); },
    face(g) { const r = g.r; heyes(r, g.o, '#1c1917', 1.8, 0.6, 0.3); for (const s2 of [-1, 1]) { ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r * 0.5, s2 * r * 0.15); ctx.lineTo(r * 0.55, s2 * r * 0.5); ctx.stroke(); } } },
  taladro: { head: '#c81e1e', suit: '#b91c1c', line: '#450a0a', fist: '#b91c1c',   // Gurren Lagann (94-taladro.js)
    back(g) { tlHeroBack(g); }, weapon(g) { tlHeroWeapon(g); }, top(g) { tlHeroTop(g); }, face(g) { tlHeroFace(g); } },
  caos: { head: '#111827', suit: '#1f2937', line: '#ef4444',
    back(g) { const r = g.r; for (let k = 0; k < 5; k++) { const a = Math.PI + (k - 2) * 0.38; hpoly([[Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5], [Math.cos(a - 0.2) * r * 0.8, Math.sin(a - 0.2) * r * 0.8], [Math.cos(a) * r * 1.9, Math.sin(a) * r * 1.9], [Math.cos(a + 0.2) * r * 0.8, Math.sin(a + 0.2) * r * 0.8]], '#111827', '#ef4444', 1.2); } },
    weapon(g) { for (const s2 of [-1, 1]) { hhand(8, s2 * g.r * 0.75, '#f8fafc', '#94a3b8', 4.5); hcirc(4, s2 * g.r * 0.75, 2.5, null, '#facc15', 1.5); } },
    top(g) { const r = g.r; hpoly([[-r * 0.2, -r * 0.4], [-r * 1.0, -r * 0.6], [-r * 0.6, -r * 0.1]], '#ef4444'); hpoly([[-r * 0.2, r * 0.4], [-r * 1.0, r * 0.6], [-r * 0.6, r * 0.1]], '#ef4444'); hell(r * 0.55, 0, r * 0.3, r * 0.55, 0, '#e7c9a0'); },
    face(g) { const r = g.r; for (const s2 of [-1, 1]) { hell(r * 0.45, s2 * r * 0.3, 2.8, 3.6, s2 * 0.3, '#f8fafc'); hcirc(r * 0.55, s2 * r * 0.28, 1.6, '#dc2626'); } } },
  remolino: { head: '#f97316', suit: '#ea580c', line: '#7c2d12',
    weapon(g) { for (const s2 of [-1, 1]) hhand(7, s2 * g.r * 0.85, '#f8fafc', '#94a3b8', 4.6); },
    top(g) { const r = g.r; for (let k = 0; k < 3; k++) hpoly([[-r * 0.3, (k - 1) * r * 0.3], [-r * 1.2, (k - 1) * r * 0.45], [-r * 0.5, (k - 1) * r * 0.3 + 3]], '#c2410c'); hell(-r * 0.1, -r * 0.95, 4, 7, 0.4, '#f97316', '#7c2d12', 1); hell(-r * 0.1, r * 0.95, 4, 7, -0.4, '#f97316', '#7c2d12', 1); hell(r * 0.55, 0, r * 0.38, r * 0.5, 0, '#fde68a'); },
    face(g) { const r = g.r; for (const s2 of [-1, 1]) hell(r * 0.45, s2 * r * 0.32, 2.4, 3.4, 0, '#166534'); hcirc(r * 0.95, 0, 3, '#111'); ctx.strokeStyle = '#111'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(r * 0.6, 0, r * 0.35, -0.6, 0.6); ctx.stroke(); } },
  espartano: { head: '#e5e7eb', suit: '#7f1d1d', line: '#57534e',
    back(g) { const r = g.r; hell(-r * 0.7, 0, r * 0.5, r * 1.05, 0, '#78350f', '#451a03', 1.2); },
    weapon(g) { const axe = g.o.axe === 'hand' || g.o.axe === undefined;
      if (g.o.rage) { for (const s2 of [-1, 1]) { ctx.save(); ctx.translate(12, s2 * g.r * 0.75); ctx.rotate(s2 * 0.5); if (s2 < 0) ctx.scale(1, -1); drawChaosBlade(26, 4); ctx.restore(); drawChain(-4, s2 * g.r * 0.9, 10, s2 * g.r * 0.72, 0.3, g.t); hhand(10, s2 * g.r * 0.7, '#e5e7eb', '#57534e', 5); } return; }
      if (axe && !g.o.swinging) { ctx.save(); ctx.translate(18, g.r * 0.55); ctx.rotate(-0.3); drawAxeShape(0, 0, 0, true); ctx.restore(); }
      hhand(10, g.r * 0.6, '#e5e7eb', '#57534e', 5); hhand(8, -g.r * 0.8, '#e5e7eb', '#57534e', 5); },
    top(g) { const r = g.r; ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); hrect(-r, -r * 0.25, r * 2, r * 0.4, '#b91c1c'); ctx.restore(); },
    face(g) { const r = g.r; hell(r * 0.68, 0, r * 0.3, r * 0.55, 0, '#3f3f46'); for (const s2 of [-1, 1]) hell(r * 0.45, s2 * r * 0.32, 1.6, 2.6, 0, '#0b0d10'); } },
  hermano: { head: SKIN.medio, suit: '#1f2937', line: '#0b0d10',   // Aoi Todo: moño con coleta, cicatriz, cejas gruesas y brazos enormes
    back(g) { const r = g.r, sw = Math.sin(g.t * 4) * 0.18; ctx.save(); ctx.rotate(Math.PI + sw); hpoly([[r * 0.55, -r * 0.22], [r * 1.55, -r * 0.12], [r * 1.85, 0], [r * 1.55, r * 0.12], [r * 0.55, r * 0.22]], '#1c1917', '#000', 1.2); ctx.strokeStyle = 'rgba(120,113,108,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(r * 0.7, -r * 0.05); ctx.lineTo(r * 1.6, 0); ctx.stroke(); ctx.restore(); },
    weapon(g) { const p = g.o.swinging ? 6 : 0; for (const s2 of [-1, 1]) { hcirc(2, s2 * g.r * 0.98, 7.5, SKIN.medio, '#5b3a22', 1.4); hell(4, s2 * g.r * 0.98, 3, 1.6, 0, 'rgba(255,255,255,.22)'); hhand(11 + (s2 > 0 ? p : 0), s2 * g.r * 0.72, SKIN.medio, '#5b3a22', 6.4); } },
    top(g) { const r = g.r; hair(r, '#1c1917', 1.15, '#000');
      ctx.strokeStyle = 'rgba(168,162,158,.45)'; ctx.lineWidth = 1.2; for (const k of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(r * 0.35, k * r * 0.7); ctx.quadraticCurveTo(-r * 0.2, k * r * 0.9, -r * 0.75, k * r * 0.35); ctx.stroke(); }   // mechones peinados hacia el moño
      hcirc(-r * 0.78, 0, r * 0.36, '#1c1917', '#000', 1.4); hcirc(-r * 0.86, -r * 0.1, r * 0.12, 'rgba(168,162,158,.35)');   // moño
      hrect(-r * 0.5, -r * 0.3, r * 0.12, r * 0.6, '#f5f5f4', '#57534e', 0.8, 1.5);   // goma blanca del moño
      for (const s2 of [-1, 1]) hpoly([[r * 0.45, s2 * r * 0.82], [r * 0.15, s2 * r * 0.95], [r * 0.05, s2 * r * 0.72]], '#1c1917');   // patillas
    },
    face(g) { const r = g.r; heyes(r, g.o, '#1c1917', 1.8, 0.6, 0.3);
      for (const s2 of [-1, 1]) { ctx.fillStyle = '#0b0d10'; ctx.beginPath(); ctx.moveTo(r * 0.36, s2 * r * 0.08); ctx.lineTo(r * 0.5, s2 * r * 0.1); ctx.lineTo(r * 0.56, s2 * r * 0.55); ctx.lineTo(r * 0.42, s2 * r * 0.58); ctx.closePath(); ctx.fill(); }   // cejas gruesas
      ctx.lineCap = 'round'; ctx.strokeStyle = '#3b1f12'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(r * 0.22, -r * 0.62); ctx.lineTo(r * 0.85, -r * 0.18); ctx.stroke();
      ctx.strokeStyle = '#e8a598'; ctx.lineWidth = 1.8; ctx.stroke();   // cicatriz sobre el ojo
      ctx.strokeStyle = '#3b1f12'; ctx.lineWidth = 1; for (const u of [0.3, 0.55, 0.8]) { const x0 = r * (0.22 + 0.63 * u), y0 = -r * (0.62 - 0.44 * u); ctx.beginPath(); ctx.moveTo(x0 - 2, y0 - 2.5); ctx.lineTo(x0 + 2, y0 + 2.5); ctx.stroke(); } } },
  cazaespectros: { head: SKIN.claro, suit: '#d6c7a1', line: '#78716c', fist: SKIN.claro,   // mono beige y mochila de protones
    back(g) { const r = g.r; hrect(-r * 1.65, -r * 0.8, r * 1.05, r * 1.6, '#374151', '#111827', 1.5, 3); hrect(-r * 1.55, -r * 0.65, r * 0.4, r * 1.3, '#4b5563');
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) hcirc(-r * 1.15, -r * 0.45 + k * r * 0.3, 2, Math.sin(g.t * 8 + k) > 0 ? 'rgba(239,68,68,.95)' : 'rgba(250,204,21,.8)'); ctx.restore();
      hcirc(-r * 1.35, r * 0.55, 4.5, '#1f2937', '#9ca3af', 1); ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r * 0.7, r * 0.7); ctx.quadraticCurveTo(0, r * 1.4, 10, g.r * 0.55); ctx.stroke(); },
    weapon(g) { const b = g.rc * 3; if (!hArma('protones', 16 - b, g.r * 0.55, 42)) { hrect(4 - b, g.r * 0.4, 22, 6, '#6b7280', '#111827', 1, 2); hrect(22 - b, g.r * 0.4 + 0.5, 5, 5, '#f97316'); hrect(8 - b, g.r * 0.4 - 3, 6, 3, '#111827'); } hhand(8 - b, g.r * 0.55, SKIN.claro); hhand(16 - b, g.r * 0.55, SKIN.claro); },
    top(g) { const r = g.r; hair(r, '#5b3a1e', 1.05); },
    face(g) { heyes(g.r, g.o, '#1c1917', 1.9, 0.6, 0.3); } },
  coloso: { head: '#6b7280', suit: '#4b5563', line: '#1f2937', fist: '#4b5563',   // gigante de hierro
    back(g) { const r = g.r; if (g.o.war) { for (const s2 of [-1, 1]) { hrect(-r * 0.9, s2 * r * 0.95 - 5, r * 0.8, 10, '#374151', '#111827', 1.2, 2); hcirc(-r * 0.15, s2 * r * 0.95, 4, '#ef4444'); } hrect(-r * 1.3, -6, r * 0.6, 12, '#1f2937', '#ef4444', 1.2, 2); } },
    weapon(g) { const b = g.rc * 6, sw = g.swing || 1; for (const s2 of [-1, 1]) { hrect(0, s2 * g.r * 0.8 - 4, 14, 8, '#4b5563', '#1f2937', 1.2); hcirc(16 + (s2 === sw ? b * 2 : 0), s2 * g.r * 0.8, 7, g.o.war ? '#7f1d1d' : '#4b5563', '#1f2937', 1.5); } if (g.o.war) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s2 of [-1, 1]) hcirc(22, s2 * g.r * 0.8, 3 + g.rc * 3, 'rgba(239,68,68,.8)'); ctx.restore(); } },
    top(g) { const r = g.r; hell(-r * 0.1, 0, r * 0.85, r * 0.75, 0, '#9ca3af'); hrect(-r * 0.9, -1.5, r * 1.3, 3, '#4b5563'); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; hcirc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, 1.4, '#374151'); } if (g.o.war) hpoly([[-r * 0.3, -r * 0.2], [-r * 1.1, 0], [-r * 0.3, r * 0.2]], '#991b1b'); },
    face(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s2 of [-1, 1]) { hcirc(r * 0.55, s2 * r * 0.32, 5.5, g.o.war ? 'rgba(239,68,68,.5)' : 'rgba(253,224,71,.4)'); hcirc(r * 0.55, s2 * r * 0.32, 3, g.o.war ? '#fecaca' : '#fef9c3'); } ctx.restore(); hrect(r * 0.85, -r * 0.3, 2, r * 0.6, '#1f2937'); } },
  conejo: { head: '#d1d5db', suit: '#9ca3af', line: '#4b5563', fist: '#f8fafc',   // conejo gris con orejas largas
    weapon(g) { const b = g.rc * 4; hhand(9 - b, g.r * 0.7, '#f8fafc', '#94a3b8', 4.5); hhand(8, -g.r * 0.8, '#f8fafc', '#94a3b8', 4.5); ctx.save(); ctx.translate(14 - b, g.r * 0.7); hpoly([[8, 0], [-4, -3], [-4, 3]], '#f97316'); hell(-6, 0, 3, 1.4, 0, '#22c55e'); ctx.restore(); },
    top(g) { const r = g.r, sw = Math.sin(g.t * 3) * 0.1; for (const s2 of [-1, 1]) { ctx.save(); ctx.rotate(Math.PI + s2 * (0.35 + sw)); hell(r * 1.2, 0, r * 0.95, r * 0.33, 0, '#d1d5db', '#6b7280', 1.2); hell(r * 1.25, 0, r * 0.7, r * 0.16, 0, '#fbcfe8'); ctx.restore(); } },
    face(g) { const r = g.r; hell(r * 0.6, 0, r * 0.38, r * 0.62, 0, '#f8fafc'); for (const s2 of [-1, 1]) { hell(r * 0.38, s2 * r * 0.3, 2.4, 3.5, 0, '#111'); hcirc(r * 0.4, s2 * r * 0.3 - 1.4, 0.9, '#fff'); } hcirc(r * 0.93, 0, 2, '#f472b6'); hrect(r * 0.82, -2, 3, 4, '#f8fafc', '#94a3b8', 0.6); ctx.strokeStyle = '#4b5563'; ctx.lineWidth = 0.8; for (const s2 of [-1, 1]) for (const k of [-0.3, 0.3]) { ctx.beginPath(); ctx.moveTo(r * 0.85, s2 * 3); ctx.lineTo(r * 1.15, s2 * (8 + k * 8)); ctx.stroke(); } } },
  aventurero: { head: '#f8fafc', suit: '#38bdf8', line: '#94a3b8', fist: SKIN.claro,   // gorro blanco de oso, camiseta celeste y mochila verde
    back(g) { const r = g.r; hrect(-r * 1.55, -r * 0.7, r * 0.75, r * 1.4, '#16a34a', '#14532d', 1.5, 4); hrect(-r * 1.45, -r * 0.4, r * 0.3, r * 0.8, '#15803d'); },
    weapon(g) { if (!g.o.swinging) { ctx.save(); ctx.rotate(0.6); const L = g.o.grass ? 52 : 30, col = g.o.grass ? '#4ade80' : g.o.demonSword ? '#dc2626' : '#facc15'; hrect(8, -2, L, 4, col, 'rgba(0,0,0,.4)', 1); hrect(6, -5, 3, 10, '#78350f'); ctx.restore(); } hhand(10, g.r * 0.55, SKIN.claro); hhand(8, -g.r * 0.8, SKIN.claro); },
    top(g) { const r = g.r; for (const s2 of [-1, 1]) hcirc(-r * 0.15, s2 * r * 0.78, 4.5, '#f8fafc', '#cbd5e1', 1.2); },
    face(g) { const r = g.r; hell(r * 0.55, 0, r * 0.38, r * 0.58, 0, SKIN.claro); for (const s2 of [-1, 1]) hcirc(r * 0.62, s2 * r * 0.25, 1.7, '#111'); ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(r * 0.72, 0, 2.5, -1, 1); ctx.stroke(); } },
  perrito: { head: '#f59e0b', suit: '#f59e0b', line: '#b45309', fist: '#f59e0b',   // perro amarillo con orejas caídas
    weapon(g) { for (const s2 of [-1, 1]) hhand(9, s2 * g.r * 0.75, '#f59e0b', '#b45309', 4.5); },
    top(g) { const r = g.r; for (const s2 of [-1, 1]) hell(-r * 0.15, s2 * r * 0.9, r * 0.45, r * 0.28, s2 * 0.4, '#d97706', '#92400e', 1); },
    face(g) { const r = g.r; hell(r * 0.68, 0, r * 0.32, r * 0.5, 0, '#fcd34d'); for (const s2 of [-1, 1]) { hcirc(r * 0.35, s2 * r * 0.35, 4, '#fff', '#111', 1); hcirc(r * 0.4, s2 * r * 0.35, 1.8, '#111'); } hell(r * 0.92, 0, 2.6, 3.4, 0, '#111'); } },
  gema: { head: SKIN.claro, suit: '#dc2626', line: '#7f1d1d', fist: SKIN.claro,   // pelo negro rizado y camiseta roja con estrella
    weapon(g) { hhand(9, -g.r * 0.75, SKIN.claro); drawGmHandShield(g); },
    top(g) { const r = g.r; for (let k = 0; k < 9; k++) { const a = Math.PI * 0.45 + k * 0.26; hcirc(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, 4.2, '#111827'); } hcirc(-r * 0.25, 0, r * 0.6, '#111827'); },
    face(g) { const r = g.r; heyes(r, g.o, '#1c1917', 2, 0.6, 0.3); ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(r * 0.7, 0, 3, -1, 1); ctx.stroke(); } },
  arrendajo: { head: '#60a5fa', suit: '#3b82f6', line: '#1e3a8a', fist: '#60a5fa',   // arrendajo azul con cresta y cara blanca
    weapon(g) { const b = g.rc * 6, sw = g.swing || 1; for (const s2 of [-1, 1]) hhand(10 + (s2 === sw ? b * 2 : 0), s2 * g.r * 0.75, '#60a5fa', '#1e3a8a', 4.5); },
    back(g) { const r = g.r, sw = Math.sin(g.t * 4) * 0.08; ctx.save(); ctx.rotate(Math.PI + sw); for (let k = -1; k <= 1; k++) { hpoly([[r * 0.6, k * r * 0.25], [r * 1.75, k * r * 0.5 - r * 0.16], [r * 1.85, k * r * 0.5 + r * 0.16]], '#2563eb', '#1e3a8a', 1); hpoly([[r * 1.55, k * r * 0.5 - r * 0.12], [r * 1.85, k * r * 0.5 - r * 0.16], [r * 1.85, k * r * 0.5 + r * 0.16], [r * 1.55, k * r * 0.5 + r * 0.12]], '#f8fafc'); } ctx.restore(); },   // cola de plumas con puntas blancas
    top(g) { const r = g.r; for (let k = 0; k < 3; k++) { const o = (k - 1); hpoly([[-r * 0.1, o * 4 - 3], [-r * 1.55, o * r * 0.42], [-r * 0.35, o * 4 + 3]], '#2563eb', '#1e3a8a', 1); } ctx.strokeStyle = 'rgba(191,219,254,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-r * 0.2, 0); ctx.lineTo(-r * 1.3, 0); ctx.stroke(); },   // cresta de tres plumas
    face(g) { const r = g.r; hell(r * 0.5, 0, r * 0.42, r * 0.62, 0, '#f8fafc'); for (const s2 of [-1, 1]) { hcirc(r * 0.45, s2 * r * 0.3, 3.4, '#fff', '#1e3a8a', 0.8); hcirc(r * 0.5, s2 * r * 0.3, 1.5, '#111'); } hpoly([[r * 0.8, -3], [r * 1.25, 0], [r * 0.8, 3]], '#374151'); } },
  mapache: { head: '#a47148', suit: '#7c4a22', line: '#3b2412', fist: '#8b5a2b',   // mapache marrón con antifaz y cola de rayas
    back(g) { const r = g.r; for (let k = 0; k < 5; k++) hcirc(-r * 1.0 - k * 4.5, Math.sin(g.t * 6 + k) * 2, 5 - k * 0.3, k % 2 ? '#3b2412' : '#b98352', '#2a190c', 0.6); },
    weapon(g) { const b = g.rc * 5, sw = g.swing || 1; for (const s2 of [-1, 1]) hhand(9 + (s2 === sw ? b * 2 : 0), s2 * g.r * 0.75, '#8b5a2b', '#2a190c', 4); },
    top(g) { const r = g.r; for (const s2 of [-1, 1]) { hpoly([[-r * 0.1, s2 * r * 0.5], [-r * 0.5, s2 * r * 1.05], [r * 0.2, s2 * r * 0.85]], '#8b5a2b', '#2a190c', 1); hpoly([[-r * 0.05, s2 * r * 0.62], [-r * 0.35, s2 * r * 0.92], [r * 0.1, s2 * r * 0.8]], '#d6a77a'); } },
    face(g) { const r = g.r; hell(r * 0.45, 0, r * 0.2, r * 0.75, 0, '#2a190c'); for (const s2 of [-1, 1]) { hcirc(r * 0.48, s2 * r * 0.32, 2.6, '#fff'); hcirc(r * 0.52, s2 * r * 0.32, 1.2, '#111'); } hell(r * 0.85, 0, r * 0.18, r * 0.3, 0, '#e8c9a0'); hcirc(r * 0.98, 0, 1.8, '#111'); } },
  garras: { head: '#facc15', suit: '#1d4ed8', line: '#111827', fist: '#1d4ed8',   // traje amarillo y azul, máscara con aletas y garras de metal
    weapon(g) { const b = g.rc * 4; for (const s2 of [-1, 1]) { hhand(9 - b, s2 * g.r * 0.72, '#1d4ed8', '#111827', 4.5); ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 1.6; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(12 - b, s2 * g.r * 0.72 + k * 2.4); ctx.lineTo(26 - b, s2 * g.r * 0.72 + k * 3.2); ctx.stroke(); } } },
    top(g) { const r = g.r; for (const s2 of [-1, 1]) hpoly([[r * 0.1, s2 * r * 0.35], [-r * 0.9, s2 * r * 1.25], [-r * 0.3, s2 * r * 0.35]], '#111827', '#111827', 1); hcirc(-r * 0.25, 0, r * 0.55, '#111827'); },
    face(g) { const r = g.r; hpoly([[r * 0.2, -r * 0.7], [r * 0.8, -r * 0.55], [r * 0.8, r * 0.55], [r * 0.2, r * 0.7]], '#111827'); for (const s2 of [-1, 1]) hpoly([[r * 0.38, s2 * r * 0.18], [r * 0.7, s2 * r * 0.28], [r * 0.4, s2 * r * 0.5]], '#f8fafc'); if (g.o.berserkW) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(0, 0, r + 6, 'rgba(239,68,68,.25)'); ctx.restore(); } } },
  verde: { head: '#22c55e', suit: '#16a34a', line: '#14532d', fist: '#22c55e',   // gigante verde, pelo negro y cara de enfado
    weapon(g) { const b = g.rc * 6, sw = g.swing || 1; for (const s2 of [-1, 1]) hhand(11 + (s2 === sw ? b * 2 : 0), s2 * g.r * 0.75, '#22c55e', '#14532d', 7); },
    top(g) { const r = g.r; hair(r, '#0f172a', 1.35); for (let k = 0; k < 5; k++) { const aa = Math.PI + (k - 2) * 0.45; hpoly([[Math.cos(aa - 0.2) * r * 0.75, Math.sin(aa - 0.2) * r * 0.75], [Math.cos(aa) * r * 1.2, Math.sin(aa) * r * 1.2], [Math.cos(aa + 0.2) * r * 0.75, Math.sin(aa + 0.2) * r * 0.75]], '#0f172a'); } },
    face(g) { const r = g.r, mad = (g.o.ira || 0) > 50; for (const s2 of [-1, 1]) { hcirc(r * 0.58, s2 * r * 0.3, 2.3, mad ? '#fef08a' : '#14532d'); ctx.strokeStyle = '#14532d'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(r * 0.4, s2 * r * 0.12); ctx.lineTo(r * 0.5, s2 * r * 0.5); ctx.stroke(); } hrect(r * 0.82, -r * 0.3, 3, r * 0.6, '#f8fafc', '#14532d', 0.8); } },
  furia: { head: '#111827', suit: '#1f2937', line: '#0b0d10', fist: '#1f2937',   // dragón negro con alas, ojos verdes y aleta roja en la cola
    back(g) { const r = g.r, fl = Math.sin(g.t * (g.o.fly ? 14 : 4)) * (g.o.fly ? 0.35 : 0.12);
      for (const s2 of [-1, 1]) { ctx.save(); ctx.rotate(s2 * (1.5 + fl)); hpoly([[0, 0], [r * 2.6, -r * 0.7], [r * 2.9, 0], [r * 2.3, r * 0.5], [r * 1.5, r * 0.4], [r * 0.8, r * 0.45]], '#111827', '#374151', 1.5); ctx.strokeStyle = '#374151'; ctx.lineWidth = 1; for (const k of [0.4, 0.7, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 2.6 * k, r * 0.45 * k - r * 0.4); ctx.stroke(); } ctx.restore(); }
      const tw = Math.sin(g.t * 3) * 4; ctx.strokeStyle = '#111827'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.8, 0); ctx.quadraticCurveTo(-r * 1.8, tw, -r * 2.6, tw * 0.5); ctx.stroke();
      hpoly([[-r * 2.5, tw * 0.5], [-r * 3.0, tw * 0.5 - 7], [-r * 2.8, tw * 0.5]], '#111827'); hpoly([[-r * 2.5, tw * 0.5], [-r * 3.0, tw * 0.5 + 7], [-r * 2.8, tw * 0.5]], '#dc2626'); },
    weapon(g) { for (const s2 of [-1, 1]) hcirc(r0(g) * 0.6, s2 * g.r * 0.7, 4, '#1f2937', '#0b0d10', 1); },
    top(g) { const r = g.r; for (const s2 of [-1, 1]) hpoly([[-r * 0.2, s2 * r * 0.45], [-r * 0.9, s2 * r * 0.75], [-r * 0.6, s2 * r * 0.3]], '#1f2937', '#374151', 1); for (const s2 of [-1, 1]) hell(-r * 0.6, s2 * r * 0.2, 3, 1.5, 0, '#374151'); },
    face(g) { const r = g.r; hell(r * 0.7, 0, r * 0.35, r * 0.5, 0, '#1f2937'); for (const s2 of [-1, 1]) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; hell(r * 0.42, s2 * r * 0.38, 3.6, 2.8, 0, 'rgba(74,222,128,.9)'); ctx.restore(); hell(r * 0.44, s2 * r * 0.38, 0.8, 2.2, 0, '#052e16'); } } },
  paladin: { head: '#a8a29e', suit: '#78716c', line: '#facc15',
    back(g) { const r = g.r, sw = Math.sin(g.t * 3); hpoly([[-2, -r * 1.05], [-r * 1.8, -r * 1.05 + sw * 2], [-r * 2.0, 0], [-r * 1.8, r * 1.05 - sw * 2], [-2, r * 1.05]], '#f8fafc', '#facc15', 1.5); hpoly([[-r * 1.2, -4], [-r * 1.2, 4], [-r * 1.5, 0]], '#facc15'); },
    weapon(g) { if (!g.o.swinging) { ctx.save(); ctx.rotate(0.7); hrect(8, -2.5, 26, 5, '#78350f'); hrect(28, -10, 14, 20, '#a8a29e', '#57534e', 1.5, 2); hrect(31, -10, 3, 20, '#facc15'); ctx.restore(); } hhand(10, g.r * 0.6, '#a8a29e', '#57534e', 5); hhand(8, -g.r * 0.8, '#a8a29e', '#57534e', 5); },
    top(g) { const r = g.r; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-r * 0.9, 0); ctx.lineTo(r * 0.9, 0); ctx.moveTo(0, -r * 0.9); ctx.lineTo(0, r * 0.9); ctx.stroke(); },
    face(g) { const r = g.r; hrect(r * 0.45, -r * 0.55, 3.5, r * 1.1, '#1c1917'); hrect(r * 0.3, -1.5, r * 0.45, 3, '#1c1917'); } },
};
function drawAxeShape(x, y, rot, noGlow) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const im = artGet('fx-hacha'); if (im) {   // hoja de arte/armas.py (frio)
    if (!noGlow) { ctx.save(); ctx.rotate(-rot); ctx.globalAlpha *= 0.45; ctx.drawImage(cdSoft('0,0,0'), -24, -14, 54, 46); ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.55 + 0.15 * Math.sin(game.t * 5); ctx.drawImage(cdSoft('120,205,255'), -10, -38, 46, 46); ctx.restore(); }
    const k = noGlow ? 0.3 : 0.36; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, -100 * k, -104 * k, 200 * k, 160 * k); ctx.restore(); return;
  }
  hrect(-14, -2, 28, 4, '#57534e', '#292524', 1);
  ctx.beginPath(); ctx.moveTo(6, -2); ctx.quadraticCurveTo(20, -16, 16, 6); ctx.quadraticCurveTo(12, 2, 6, 2); ctx.closePath(); ctx.fillStyle = '#e0f2fe'; ctx.fill(); ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.5; ctx.stroke();
  hrect(3, -3, 3, 6, '#facc15');
  ctx.restore();
}
// Ñam: bola amarilla con boca que se abre y se cierra
function drawCome(c, x, y, a, o) {
  const r = c.r, open = o.chomp ? 0.5 + 0.35 * Math.sin((o.t || 0) * 40) : 0.08 + 0.32 * Math.abs(Math.sin((o.t || 0) * 9));
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, open, TAU - open); ctx.closePath();
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.4, 1, 0, 0, r); g.addColorStop(0, '#fef08a'); g.addColorStop(1, o.hurtFlash > 0 ? '#fca5a5' : '#eab308');
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#a16207'; ctx.lineWidth = 2; ctx.stroke();
  hcirc(r * 0.15, -r * 0.5, 2.2, '#111');
  ctx.restore();
}
// Minero: todo cuadrado, de cubos
const mnPix = (q, H, n, m, fn) => { const w = H * 2 / n, h = H * 2 / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { q.fillStyle = fn(i, j, srnd(i * 17 + j, 831)); q.fillRect(-H + i * w, -H + j * h, w + 0.5, h + 0.5); } };
function mnTexCabeza(q, H) {   // cabeza de 8 × 8: pelo moteado detrás y a los lados, flequillo a escalones y la cara delante
  const P = ['#3a2415', '#442b1a', '#4f3320', '#5d3e28', '#6b4a31'], K = ['#b57f55', '#c08a5f', '#cb966b'];
  mnPix(q, H, 8, 8, (i, j, k) => i === 6 && (j === 1 || j === 6) ? '#f8fafc' : i === 6 && (j === 2 || j === 5) ? '#4b3fc4' : i === 7 && (j === 3 || j === 4) ? '#8d5636' : (i > 4 && j > 0 && j < 7) || (i === 4 && (j === 2 || j === 5)) ? K[Math.floor(k * 3)] : P[Math.floor(k * 5)]);
}
function mnTexTorso(q, H) { const C = ['#0b8fa3', '#0d9db2', '#12abc0', '#22b9cc']; mnPix(q, H, 5, 11, (i, j, k) => (i > 1 && Math.abs(j - 5) < 2) ? '#a8744b' : C[Math.floor(k * 4)]); }
function drawMinero(c, x, y, a, o) {
  const r = c.r, hurt = o.hurtFlash > 0, tier = TIERS[o.tier || 0] || TIERS[0], sw = o.swinging ? (o.swing || 1) : 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  // hombros (camiseta cian y brazos)
  const [lx, ly] = fqLuz({ a }), tex = (clave, w, h) => { const c = hurt ? null : efEstHoja(clave, 128, clave === 'mnCabeza' ? mnTexCabeza : mnTexTorso); hrect(-w / 2, -h / 2, w, h, hurt ? '#fca5a5' : '#4a2f1d', clave === 'mnCabeza' ? '#1d110a' : '#062e37', 2.4); if (!c) return; ctx.imageSmoothingEnabled = false; ctx.drawImage(c, -w / 2, -h / 2, w, h); ctx.imageSmoothingEnabled = true;
    const k = r * 0.13; for (const [nx, ny, X, Y, W, H] of [[-1, 0, -w / 2, -h / 2, k, h], [1, 0, w / 2 - k, -h / 2, k, h], [0, -1, -w / 2, -h / 2, w, k], [0, 1, -w / 2, h / 2 - k, w, k]]) { const d = nx * lx + ny * ly; ctx.fillStyle = d > 0 ? `rgba(255,255,255,${0.34 * d})` : `rgba(8,4,16,${-0.42 * d})`; ctx.fillRect(X, Y, W, H); } };   // cantos del cubo: claros hacia la luz y oscuros al otro lado
  tex('mnTorso', r * 1.24, r * 2.68);
  // brazo con pico
  const arq = o.pl && RFX.find(q => q.k === 'arquero' && q.q === o.pl); if (arq) { for (const s of [-1, 1]) { ctx.save(); ctx.translate(6, s * r * 0.75); ctx.rotate(-s * (s > 0 ? 0.55 : 0.3)); hrect(0, -3, s > 0 ? 15 : 24, 6, '#c08457', '#7c4a2d', 1); ctx.restore(); } o.pl.c.id === 'minero' ? mnArco(ctx, r * 1.5, 0, 3.4, Math.max(0, 1 - arq.t * 9)) : efPieza(ctx, 4, r * 1.5 - 4 * Math.max(0, 1 - arq.t * 9), 0, 58, 0, 1, 0.4); }
  if (!arq) mnBrazos(ctx, r, o, hurt);   // brazos de bloque y el pico en la mano (53-minero.js)
  // cabeza cúbica
  ctx.save(); ctx.globalAlpha *= 0.3; ctx.fillStyle = '#04161c'; ctx.fillRect(-r - lx * 4, -r - ly * 4, r * 2, r * 2); ctx.restore(); tex('mnCabeza', r * 2, r * 2);
  ctx.restore();
}
// ---------- aspecto más parecido a cada inspiración (colores y rasgos característicos)
Object.assign(HEROES, {
  tinta: { head: '#fafafa', suit: '#1c1917', line: '#111111', fist: '#fafafa',   // cabeza de taza con pajita
    weapon(g) { const b = g.rc * 4; if (!hArma('pluma', 21 - b, 5, 34)) { hrect(10 - b, 2, 14, 6, '#fafafa', '#111', 1.5, 3); hrect(22 - b, 3.5, 7, 3, '#fafafa', '#111', 1); } hcirc(10 - b, 5, 6, '#fff', '#111', 2); hcirc(6, -g.r * 0.85, 5.5, '#fff', '#111', 2); for (let k = 0; k < 3; k++) { ctx.strokeStyle = '#111'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(4 + k * 2, -g.r * 0.85 - 4); ctx.lineTo(4 + k * 2, -g.r * 0.85 - 1); ctx.stroke(); } },
    top(g) { const r = g.r;
      ctx.save(); ctx.beginPath(); ctx.arc(-r * 0.25, 0, r * 0.62, 0, TAU); ctx.clip(); hcirc(-r * 0.25, 0, r * 0.62, '#5b2c0f'); hell(-r * 0.4, -r * 0.2, r * 0.3, r * 0.15, -0.5, 'rgba(255,255,255,.18)'); ctx.restore();
      hcirc(-r * 0.25, 0, r * 0.62, null, '#111', 2); hcirc(-r * 0.25, 0, r * 0.7, null, '#d4d4d4', 1.2);
      ctx.save(); ctx.translate(-r * 0.3, -r * 0.1); ctx.rotate(-2.4); for (let k = 0; k < 6; k++) hrect(k * 4, -2.2, 4, 4.4, k % 2 ? '#fafafa' : '#ef4444'); ctx.strokeStyle = '#111'; ctx.lineWidth = 1; ctx.strokeRect(0, -2.2, 24, 4.4); ctx.restore();
      ctx.strokeStyle = '#111'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(-r * 0.2, r * 1.0, 5, -0.2, Math.PI + 0.2); ctx.stroke(); ctx.strokeStyle = '#fafafa'; ctx.lineWidth = 1.8; ctx.stroke(); },
    face(g) { const r = g.r; for (const s of [-1, 1]) { ctx.save(); ctx.translate(r * 0.55, s * r * 0.32); hell(0, 0, 2.8, 4.2, 0, '#111'); hpoly([[0.4, -0.8], [2.6, -3], [2.6, 0.4]], '#fff'); ctx.restore(); } hcirc(r * 0.92, 0, 2.6, '#ef4444', '#7f1d1d', 0.8); } },
  centella: { head: '#1d4ed8', suit: '#1d4ed8', line: '#0b1f5c', fist: '#f8fafc',   // erizo azul con púas hacia atrás
    back(g) { const r = g.r, w = Math.sin(g.t * 10) * 0.05; for (const [a, L] of [[0, 1.9], [0.45, 1.6], [-0.45, 1.6], [0.85, 1.25], [-0.85, 1.25]]) { const aa = Math.PI + a + w; hpoly([[Math.cos(aa + 0.35) * r * 0.7, Math.sin(aa + 0.35) * r * 0.7], [Math.cos(aa) * r * L, Math.sin(aa) * r * L], [Math.cos(aa - 0.35) * r * 0.7, Math.sin(aa - 0.35) * r * 0.7]], '#1d4ed8', '#0b1f5c', 1.2); } },
    weapon(g) { hhand(6, -g.r * 0.9, '#fff', '#94a3b8', 4.5); hhand(6, g.r * 0.9, '#fff', '#94a3b8', 4.5); },
    top(g) { const r = g.r; for (const s of [-1, 1]) { hpoly([[-r * 0.1, s * r * 0.45], [-r * 0.55, s * r * 1.05], [r * 0.15, s * r * 0.85]], '#1d4ed8', '#0b1f5c', 1); hpoly([[-r * 0.05, s * r * 0.55], [-r * 0.4, s * r * 0.9], [r * 0.05, s * r * 0.78]], '#fecaca'); } hell(r * 0.62, 0, r * 0.42, r * 0.55, 0, '#fcd9b6'); },
    face(g) { const r = g.r; hell(r * 0.45, 0, r * 0.3, r * 0.62, 0, '#fff', '#0b1f5c', 1); for (const s of [-1, 1]) hcirc(r * 0.55, s * r * 0.25, 2.1, '#16a34a'); hcirc(r * 0.98, 0, 2.4, '#111'); } },
  caballerito: { head: '#f8fafc', suit: '#334155', line: '#1e293b', fist: '#334155',   // máscara blanca con cuernos y capa oscura
    back(g) { const r = g.r, sw = Math.sin(g.t * 4) * 0.12; hpoly([[r * 0.3, -r * 1.05], [-r * 1.5, -r * 1.2 + sw * 6], [-r * 1.8, 0], [-r * 1.5, r * 1.2 + sw * 6], [r * 0.3, r * 1.05]], '#334155', '#0f172a', 1.5); },
    weapon(g) { ctx.save(); ctx.rotate((g.swing || 1) * 0.6); hrect(10, -1.6, 22, 3.2, '#e2e8f0', '#64748b', 1); hrect(8, -3, 3, 6, '#475569'); hhand(9, 0, '#334155', '#0f172a'); ctx.restore(); },
    top(g) { const r = g.r; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-r * 0.1, s * r * 0.35); ctx.quadraticCurveTo(-r * 0.6, s * r * 1.35, -r * 1.45, s * r * 1.2); ctx.quadraticCurveTo(-r * 0.7, s * r * 0.95, -r * 0.45, s * r * 0.15); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2; ctx.stroke(); } },
    face(g) { const r = g.r; for (const s of [-1, 1]) hell(r * 0.42, s * r * 0.34, 3.4, 5.2, 0, '#0b0d10'); } },
  espina: { head: '#f8fafc', suit: '#b91c1c', line: '#7f1d1d', fist: '#1c1917',   // máscara blanca con dos cuernos rectos y capa roja
    back(g) { const sw = Math.sin(g.t * 3) * 0.15; hpoly([[g.r * 0.2, -g.r * 1.05], [-g.r * 1.7, -g.r * 0.95 + sw * 6], [-g.r * 2.0, 0], [-g.r * 1.7, g.r * 0.95 + sw * 6], [g.r * 0.2, g.r * 1.05]], '#b91c1c', '#450a0a', 1.3); },
    weapon(g) { if (!g.o.thrown) { ctx.save(); ctx.translate(9, g.r * 0.85); drawSpearShape(0, 0, -0.12, 1); ctx.restore(); } hhand(2, g.r * 0.85, '#1c1917'); hhand(10, -g.r * 0.8, '#1c1917'); },
    top(g) { const r = g.r; for (const s of [-1, 1]) hpoly([[-r * 0.2, s * r * 0.3], [-r * 1.9, s * r * 0.75], [-r * 0.1, s * r * 0.62]], '#f8fafc', '#94a3b8', 1); },
    face(g) { const r = g.r; for (const s of [-1, 1]) hpoly([[r * 0.25, s * r * 0.15], [r * 0.75, s * r * 0.3], [r * 0.3, s * r * 0.6]], '#0b0d10'); } },
  titan: { head: SKIN.claro, suit: '#facc15', line: '#0b1f5c', fist: '#1d4ed8',   // Invincible: traje amarillo, hombros, guantes y antifaz azules (95-invencible.js)
    weapon(g) { ivHeroWeapon(g); }, top(g) { ivHeroTop(g); }, face(g) { ivHeroFace(g); } },
  motosierra: { head: '#f97316', suit: '#f8fafc', line: '#7c2d12', fist: '#f97316',   // cabeza naranja con una motosierra saliendo de la frente
    weapon: HEROES.motosierra.weapon,
    top(g) { const r = g.r; hrect(-r * 0.2, -4.5, r * 1.9, 9, '#9ca3af', '#4b5563', 1, 2); ctx.fillStyle = '#e5e7eb'; for (let k = 0; k < r * 1.9; k += 4) { ctx.fillRect(-r * 0.2 + k, -6, 2.5, 2); ctx.fillRect(-r * 0.2 + k, 4, 2.5, 2); } hcirc(-r * 0.75, 0, 3, null, '#1f2937', 1.8); hrect(-r * 0.75, -1, -6, 2, '#1f2937'); },
    face(g) { const r = g.r; for (const s of [-1, 1]) hcirc(r * 0.35, s * r * 0.55, 1.8, '#fef9c3'); ctx.fillStyle = '#f8fafc'; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(r * 0.75, k * 2.6 - 1.2); ctx.lineTo(r * 0.98, k * 2.6); ctx.lineTo(r * 0.75, k * 2.6 + 1.2); ctx.fill(); } } },
  cadena: { head: '#facc15', suit: '#ca8a04', line: '#422006', fist: '#1c1917',   // ninja amarillo con máscara negra
    back: HEROES.cadena.back, weapon: HEROES.cadena.weapon,
    top(g) { const r = g.r; hrect(-r * 0.95, -r * 0.18, r * 1.2, r * 0.36, '#1c1917'); for (const s of [-1, 1]) hpoly([[-r * 0.3, s * r * 0.2], [-r * 0.9, s * r * 0.6], [-r * 0.5, s * r * 0.15]], '#a16207'); },
    face(g) { const r = g.r; hpoly([[r * 0.55, -r * 0.7], [r * 0.98, -r * 0.2], [r * 0.98, r * 0.2], [r * 0.55, r * 0.7]], '#1c1917'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) hell(r * 0.42, s * r * 0.3, 1.6, 3, 0, 'rgba(255,255,255,.95)'); ctx.restore(); } },
  mercenario: { head: '#b91c1c', suit: '#991b1b', line: '#0b0d10', fist: '#1c1917',   // traje rojo, manchas negras en los ojos y katanas a la espalda
    back: HEROES.mercenario.back, weapon: HEROES.mercenario.weapon,
    top(g) { const r = g.r; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-r * 0.95, 0); ctx.lineTo(r * 0.2, 0); ctx.stroke(); },
    face(g) { const r = g.r; for (const s of [-1, 1]) { ctx.save(); ctx.translate(r * 0.5, s * r * 0.36); ctx.rotate(s * 0.35); hell(0, 0, 4, 6, 0, '#0b0d10'); hell(0.8, 0, 2, 3.4, 0, '#f8fafc'); ctx.restore(); } } },
  velocista: { head: SKIN.claro, suit: '#ea580c', line: '#7c2d12', fist: SKIN.claro,   // pelo castaño de punta, gafas naranjas y acelerador azul en el pecho
    back(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(r * 0.1, 0, 6 + Math.sin(g.t * 8), 'rgba(56,189,248,.55)'); ctx.restore(); hcirc(r * 0.1, 0, 4, '#e0f2fe', '#0369a1', 1.2); },
    weapon: HEROES.velocista.weapon,
    top(g) { const r = g.r; spikyHair(r, '#78350f', 7, 0.42, 0.9, '#451a03', 2); hrect(r * 0.35, -r * 0.78, 4.5, r * 1.56, '#f97316', '#9a3412', 1, 2); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hrect(r * 0.4, -r * 0.62, 3, r * 1.24, 'rgba(254,215,170,.55)'); ctx.restore(); },
    face: false },
  aracnido: { head: '#dc2626', suit: '#1d4ed8', line: '#111827', fist: '#dc2626',   // máscara roja con telaraña y ojos blancos, traje rojo y azul
    weapon(g) { for (const s2 of [-1, 1]) hhand(10, s2 * g.r * 0.65, '#dc2626', '#111827', 4); },
    top(g) { const r = g.r; ctx.strokeStyle = 'rgba(17,24,39,.75)'; ctx.lineWidth = 0.9; for (let k = 0; k < 10; k++) { const aa = k * TAU / 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(aa) * r, Math.sin(aa) * r); ctx.stroke(); } for (const rr of [0.35, 0.65, 0.92]) { ctx.beginPath(); for (let k = 0; k <= 10; k++) { const aa = k * TAU / 10; const mid = (k + 0.5) * TAU / 10; ctx.lineTo(Math.cos(aa) * r * rr, Math.sin(aa) * r * rr); if (k < 10) ctx.quadraticCurveTo(Math.cos(mid) * r * rr * 0.85, Math.sin(mid) * r * rr * 0.85, Math.cos(aa + TAU / 10) * r * rr, Math.sin(aa + TAU / 10) * r * rr); } ctx.stroke(); } },
    face(g) { const r = g.r; for (const s2 of [-1, 1]) { ctx.save(); ctx.translate(r * 0.52, s2 * r * 0.36); ctx.rotate(s2 * 0.55); hell(0, 0, 3.4, 5.6, 0, '#f8fafc', '#111827', 1.8); ctx.restore(); } } },
  psiquico: { head: SKIN.claro, suit: '#111827', line: '#030712', fist: SKIN.claro,   // corte de tazón negro y uniforme negro
    weapon: HEROES.psiquico.weapon,
    top(g) { const r = g.r; hair(r, '#111827', 1.15); hrect(r * 0.42, -r * 0.62, 3, r * 1.24, '#111827', null, 0, 1); },
    face(g) { const r = g.r; for (const s of [-1, 1]) hcirc(r * 0.72, s * r * 0.28, 1.3, '#0b0d10'); } },
  embaucador: { head: SKIN.claro, suit: '#6b7280', line: '#374151', fist: SKIN.claro,   // pelo castaño claro peinado, traje gris y corbata rosa
    weapon(g) { const b = g.rc * 4; hhand(10 - b, 6, SKIN.claro); hcirc(14 - b, 6, 3, '#f8fafc'); hhand(8, -g.r * 0.8, SKIN.claro); hpoly([[2, -2], [11, 0], [2, 2]], '#f472b6', '#be185d', 0.8); },
    top(g) { const r = g.r; hair(r, '#c8a27a', 1.0, '#8a6a46'); for (let k = 0; k < 4; k++) { ctx.strokeStyle = 'rgba(138,106,70,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-r * 0.8, -r * 0.6 + k * r * 0.4); ctx.quadraticCurveTo(0, -r * 0.7 + k * r * 0.45, r * 0.4, -r * 0.5 + k * r * 0.35); ctx.stroke(); } },
    face(g) { heyes(g.r, g.o, '#3f2a14', 1.9, 0.6, 0.3); } },
  cibernetico: { head: SKIN.medio, suit: '#facc15', line: '#111827', fist: SKIN.medio,   // chaqueta amarilla, pelo negro rapado a los lados
    back: HEROES.cibernetico.back, weapon: HEROES.cibernetico.weapon,
    top(g) { const r = g.r; hair(r, '#3f3f46', 1.2); hell(-r * 0.25, 0, r * 0.7, r * 0.38, 0, '#0b0d10'); },
    face(g) { heyes(g.r, g.o, '#3f2a14', 2, 0.55, 0.3); } },
  saltarin: { head: SKIN.claro, suit: '#dc2626', line: '#7f1d1d', fist: '#f8fafc',   // gorra roja con círculo blanco, bigote y guantes blancos
    weapon: HEROES.saltarin.weapon,
    top(g) { const r = g.r; for (const s of [-1, 1]) hell(-r * 0.6, s * r * 0.55, 4, 3, 0, '#3f2a14'); hcirc(-r * 0.12, 0, r * 0.9, '#dc2626', '#7f1d1d', 1.5); hell(r * 0.6, 0, r * 0.35, r * 0.72, 0, '#b91c1c', '#7f1d1d', 1); hcirc(-r * 0.1, 0, 4.8, '#f8fafc'); hcirc(-r * 0.1, 0, 2.6, '#dc2626'); },
    face(g) { const r = g.r; hcirc(r * 0.98, 0, 3.2, '#f5c19a', '#c08457', 0.8); for (const s2 of [-1, 1]) hell(r * 0.95, s2 * 4, 1.8, 4.5, s2 * 0.4, '#1c1917'); } },
  gloton: { head: '#f9a8d4', suit: '#f9a8d4', line: '#be185d', fist: '#f9a8d4',   // bolita rosa con pies rojos
    back(g) { for (const s2 of [-1, 1]) hell(-g.r * 0.55, s2 * g.r * 0.6, 7, 4.5, 0, '#dc2626', '#7f1d1d', 1); },
    weapon(g) { for (const s2 of [-1, 1]) hcirc(4, s2 * (g.r + 2), 5, '#f9a8d4', '#be185d', 1.5); },
    top: HEROES.gloton.top,
    face(g) { const r = g.r; for (const s2 of [-1, 1]) { hell(r * 0.4, s2 * r * 0.28, 2.2, 4.5, 0, '#111'); hell(r * 0.42, s2 * r * 0.28 + 1.5, 1.4, 1.8, 0, '#1d4ed8'); hcirc(r * 0.4, s2 * r * 0.28 - 2, 1, '#fff'); hell(r * 0.3, s2 * r * 0.7, 2.5, 1.5, 0, 'rgba(244,63,94,.6)'); }
      if (g.o.inhale > 1) { const k = 1 + 0.08 * Math.sin(g.t * 40); hell(r * 0.62, 0, r * 0.42 * k, r * 0.62 * k, 0, '#7a0f2e', '#be185d', 1.5); hell(r * 0.5, 0, r * 0.2, r * 0.36, 0, '#3b0414'); } else if (g.o.inhale) hell(r * 0.75, 0, 5, 7, 0, '#9f1239'); else { ctx.strokeStyle = '#9f1239'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(r * 0.6, 0, 2.5, -1.2, 1.2); ctx.stroke(); } } },
  cazadora: { head: '#dc2626', suit: '#f59e0b', line: '#7f1d1d', fist: '#f59e0b',   // traje de energía naranja y rojo con visor verde y hombreras redondas
    weapon(g) { const b = g.rc * 4; if (!hArma('canon', 20 - b, 7.5, 38)) { hrect(6 - b, 2, 24, 11, '#f59e0b', '#7f1d1d', 1.5, 4); hrect(20 - b, 3, 6, 9, '#dc2626'); hcirc(30 - b, 7.5, 4, '#0f172a'); } ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(30 - b, 7.5, 2.5 + g.rc * 3, '#fde047'); ctx.restore(); hhand(8, -g.r * 0.8, '#f59e0b', '#7f1d1d'); },
    top(g) { const r = g.r; for (const s2 of [-1, 1]) { hcirc(-2, s2 * (r + 2), 8, '#f59e0b', '#7f1d1d', 1.5); hcirc(-2, s2 * (r + 2), 4.5, '#dc2626'); } hrect(-r * 0.95, -1.5, r * 1.1, 3, '#b91c1c'); },
    face(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; hell(r * 0.55, 0, r * 0.3, r * 0.6, 0, 'rgba(74,222,128,.9)'); ctx.restore(); hell(r * 0.5, -r * 0.2, 1.5, 3, 0.4, 'rgba(255,255,255,.7)'); } },
  voltio: { head: '#2563eb', suit: '#2563eb', line: '#1e3a8a', fist: '#38bdf8',   // casco azul con franja y discos celestes
    weapon(g) { const b = g.rc * 4, ch = g.o.charge || 0; hrect(6 - b, 2, 22, 10, '#38bdf8', '#1e3a8a', 1.5, 4); hcirc(28 - b, 7, 4, '#1e3a8a'); if (ch > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(30 - b, 7, 4 + ch * 9, ch >= 1 ? 'rgba(253,224,71,.6)' : 'rgba(103,232,249,.5)'); ctx.restore(); } hhand(8, -g.r * 0.8, '#38bdf8', '#1e3a8a'); },
    top(g) { const r = g.r; for (const s2 of [-1, 1]) hcirc(-r * 0.05, s2 * r * 0.95, 4.8, '#38bdf8', '#1e3a8a', 1.5); hrect(-r * 0.75, -2, r * 1.1, 4, '#38bdf8'); hell(r * 0.55, 0, r * 0.38, r * 0.5, 0, SKIN.claro); },
    face(g) { heyes(g.r, g.o, '#2563eb', 2.4, 0.6, 0.25); } },
  cientifico: { head: SKIN.claro, suit: '#f8fafc', line: '#94a3b8', fist: SKIN.claro,   // pelo celeste de punta, bata blanca y uniceja
    weapon: HEROES.cientifico.weapon,
    top(g) { const r = g.r; for (let k = 0; k < 9; k++) { const aa = Math.PI * 0.5 + k * 0.25; hpoly([[Math.cos(aa - 0.15) * r * 0.6, Math.sin(aa - 0.15) * r * 0.6], [Math.cos(aa) * (r + 6), Math.sin(aa) * (r + 6)], [Math.cos(aa + 0.15) * r * 0.6, Math.sin(aa + 0.15) * r * 0.6]], '#bae6fd', '#7dd3fc', 0.8); } hcirc(-r * 0.25, 0, r * 0.62, '#bae6fd'); },
    face(g) { const r = g.r; heyes(r, g.o, '#0b0d10', 1.6, 0.6, 0.28); ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(r * 0.45, -r * 0.5); ctx.quadraticCurveTo(r * 0.55, 0, r * 0.45, r * 0.5); ctx.stroke(); hcirc(r * 0.88, r * 0.25, 1.4, 'rgba(163,230,53,.8)'); } },
  infinito: { head: SKIN.claro, suit: '#111827', line: '#1e3a8a', fist: SKIN.claro,   // pelo blanco de punta y venda negra en los ojos
    weapon: HEROES.infinito.weapon, top: HEROES.infinito.top,
    face(g) { const r = g.r; hrect(r * 0.32, -r * 0.88, 6, r * 1.76, '#0b0d10', null, 0, 2); if (g.o.ultLeft || g.o.domain) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) hcirc(r * 0.55, s * r * 0.32, 3, 'rgba(96,165,250,.7)'); ctx.restore(); } } },
});
// color de los puños de cada personaje (los puñetazos y brazos estirados se dibujan de su color)
// ---------- rediseños: Paragón, Paladín y Cibernético
Object.assign(HEROES, {
  impostor: { head: '#c51111', suit: '#c51111', line: '#5b0a0a', fist: '#c51111',   // tripulante: cuerpo de judía, visor azul y mochila
    back(g) { const r = g.r; hrect(-r * 1.45, -r * 0.6, r * 0.6, r * 1.2, '#a10e0e', '#5b0a0a', 2, 4); },
    weapon(g) { const b = g.rc * 6; ctx.save(); ctx.translate(10 - b, g.r * 0.65); if (!hArma('tactico', 11, 0, 32)) { hrect(0, -1.5, 14, 3, '#e5e7eb', '#475569', 0.8); hrect(-4, -2, 5, 4, '#111827'); } hhand(3, 0, '#c51111', '#5b0a0a', 4); ctx.restore(); },
    face(g) { const r = g.r; hrect(r * 0.25, -r * 0.62, r * 0.6, r * 1.24, '#94c8de', '#1e3a4a', 2, 6); hrect(r * 0.42, -r * 0.45, r * 0.18, r * 0.5, 'rgba(255,255,255,.75)', null, 0, 3); } },
  isaac: { head: '#f5d0c5', suit: '#f5d0c5', line: '#a3776a', fist: '#f5d0c5',   // niño calvo con lágrimas
    weapon(g) { hhand(7, g.r * 0.7, '#f5d0c5', '#a3776a', 3.5); hhand(7, -g.r * 0.7, '#f5d0c5', '#a3776a', 3.5); },
    face(g) { const r = g.r, brim = g.o.brimC > 0;
      for (const s2 of [-1, 1]) { hcirc(r * 0.45, s2 * r * 0.34, r * 0.24, '#fff', '#111', 1); hcirc(r * 0.52, s2 * r * 0.34, r * 0.15, '#111'); hcirc(r * 0.56, s2 * r * 0.3, r * 0.05, '#fff');
        hell(r * 0.15, s2 * r * 0.55, r * 0.12, r * 0.06, 0, brim ? '#dc2626' : '#93c5fd'); hell(-r * 0.2, s2 * r * 0.6, r * 0.1, r * 0.05, 0, brim ? '#dc2626' : '#93c5fd'); }
      ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(r * 0.95, 0, r * 0.2, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke(); } },
  angel: { head: SKIN.claro, suit: '#f8fafc', line: '#ca8a04', fist: '#f8fafc',   // sanadora rubia con alas doradas y báculo
    back(g) { const r = g.r, vk = g.o.pl && g.o.pl.valk > 0, open = vk ? 1.5 : 1, fl = Math.sin(g.t * (vk ? 9 : 3)) * 0.12;
      for (const s2 of [-1, 1]) { ctx.save(); ctx.rotate(Math.PI + s2 * (0.95 + fl) * Math.min(1.25, open)); for (let k = 0; k < 4; k++) { const L = (r * 1.7 + k * 6) * open; hpoly([[0, s2 * 2], [L, s2 * (3 + k * 4)], [L * 0.8, s2 * (10 + k * 4)]], k % 2 ? '#fde68a' : '#fef9c3', '#ca8a04', 0.8); } ctx.restore(); }
      if (vk) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(0, 0, r * 2.2, 'rgba(253,224,71,.12)'); ctx.restore(); } },
    weapon(g) { const b = g.rc * 3; ctx.save(); ctx.translate(4, g.r * 0.8); if (!hArma('baculo', 15, 0, 44)) { hrect(0, -1.5, 28, 3, '#f8fafc', '#a16207', 0.8, 1); hcirc(29, 0, 4.5, '#fde047', '#a16207', 1); hpoly([[25, -2], [31, -7], [30, -1]], '#fef9c3'); hpoly([[25, 2], [31, 7], [30, 1]], '#fef9c3'); } ctx.restore();
      ctx.save(); ctx.translate(9 - b * 1.8, -g.r * 0.85); ctx.rotate(-0.42 * g.rc); if (!hArma('pistola', 8, 0, 21)) hrect(1, -2, 11, 4, '#e5e7eb', '#a16207', 0.8, 1); ctx.restore(); hhand(7 - b * 1.8, -g.r * 0.8, '#f8fafc', '#a16207');   // la pistola da un tirón hacia atrás
      hhand(4, g.r * 0.8, '#f8fafc', '#a16207'); },
    top(g) { const r = g.r; hell(-r * 0.3, 0, r * 0.6, r * 0.82, 0, '#fde047', '#ca8a04', 1); hell(-r * 1.0, 0, r * 0.42, r * 0.2, 0, '#facc15', '#ca8a04', 1); hpoly([[r * 0.0, -r * 0.85], [r * 0.45, -r * 0.45], [r * 0.05, -r * 0.35]], '#facc15'); hpoly([[r * 0.0, r * 0.85], [r * 0.45, r * 0.45], [r * 0.05, r * 0.35]], '#facc15');
      ctx.save(); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-r * 0.1, 0, r * 0.95, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke(); ctx.restore(); },
    face(g) { heyes(g.r, g.o, '#2563eb', 2.2, 0.45, 0.3); } },
  medico: { head: SKIN.claro, suit: '#f8fafc', line: '#94a3b8', fist: '#111827',   // médico con bata blanca, gafas, mochila con depósito y pistola de curación
    back(g) { const r = g.r; hrect(-r * 1.55, -r * 0.62, r * 0.75, r * 1.24, '#57534e', '#1c1917', 1.5, 3); hcirc(-r * 1.18, 0, r * 0.32, '#ef4444', '#7f1d1d', 1.2); hrect(-r * 1.27, -1.5, r * 0.18, 3, '#fff'); hrect(-r * 1.2, -r * 0.09 - 3, 3, r * 0.18 + 6, '#fff');
      ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.9, r * 0.5); ctx.quadraticCurveTo(-r * 0.2, r * 1.3, 6, g.r * 0.85); ctx.stroke(); },
    weapon(g) { const b = g.rc * 2; ctx.save(); ctx.translate(6 - b, g.r * 0.8); if (!hArma('jeringa', 13, 0, 38)) { hrect(0, -4, 18, 8, '#e5e7eb', '#475569', 1, 2); hrect(16, -2.5, 9, 5, '#ef4444', '#7f1d1d', 0.8, 1); hrect(3, -5.5, 6, 2, '#ef4444'); } ctx.restore(); hhand(6, g.r * 0.8, '#111827'); hhand(8, -g.r * 0.75, '#111827'); },
    top(g) { const r = g.r; hell(-r * 0.35, 0, r * 0.55, r * 0.8, 0, '#292524'); hpoly([[r * 0.05, -r * 0.6], [-r * 0.3, -r * 0.85], [-r * 0.2, -r * 0.2]], '#1c1917'); hpoly([[r * 0.05, r * 0.6], [-r * 0.3, r * 0.85], [-r * 0.2, r * 0.2]], '#1c1917'); },
    face(g) { const r = g.r; for (const s2 of [-1, 1]) { hcirc(r * 0.55, s2 * r * 0.3, 4, 'rgba(186,230,253,.55)', '#1f2937', 1.4); hcirc(r * 0.6, s2 * r * 0.3, 1.4, '#0b0d10'); } hrect(r * 0.5, -1, 3, 2, '#1f2937'); } },
  ingeniero: { head: SKIN.claro, suit: '#b45309', line: '#451a03', fist: '#fbbf24',   // casco amarillo, gafas de soldar y peto
    back(g) { const r = g.r; hrect(-r * 1.3, -r * 0.55, r * 0.5, r * 1.1, '#78350f', '#451a03', 1.2, 2); },
    weapon(g) { const b = g.rc * 5; if (!hArma('obra', 17 - b, g.r * 0.7, 40)) { hrect(6 - b, g.r * 0.6, 24, 5, '#57534e', '#1c1917', 1, 1); hrect(6 - b, g.r * 0.6 - 2, 8, 9, '#92400e'); } hhand(6, g.r * 0.7, '#fbbf24'); ctx.save(); ctx.translate(8, -g.r * 0.8); ctx.rotate(-0.4); if (!hArma('llave', 9, 0, 27)) { hrect(0, -1.5, 14, 3, '#9ca3af', '#374151', 0.8); hcirc(15, 0, 3.5, null, '#9ca3af', 2.5); } ctx.restore(); hhand(7, -g.r * 0.8, '#fbbf24'); },
    top(g) { const r = g.r; hcirc(-r * 0.1, 0, r * 0.8, '#facc15', '#a16207', 1.5); hrect(r * 0.3, -r * 0.85, r * 0.25, r * 1.7, '#eab308', '#a16207', 1, 2); hrect(-r * 0.3, -r * 0.55, r * 0.4, r * 1.1, '#1f2937', null, 0, 3); for (const s2 of [-1, 1]) hcirc(-r * 0.1, s2 * r * 0.28, 3.5, '#38bdf8', '#111827', 1); },
    face(g) { const r = g.r; hcirc(r * 0.82, 0, 2, '#7c2d12'); } },
  ritmo: { head: '#8d5524', suit: '#15803d', line: '#052e16', fist: '#a3e635',   // rastas, gafas verdes, patines y amplificador
    back(g) { const r = g.r; for (const s2 of [-1, 1]) hell(-r * 0.2, s2 * r * 1.0, 6, 3.5, 0, '#a3e635', '#14532d', 1); },
    weapon(g) { const b = g.rc * 3; if (!hArma('altavoz', 18 - b, g.r * 0.6, 38)) { hrect(6 - b, g.r * 0.45, 18, 10, '#a3e635', '#14532d', 1.2, 3); hcirc(24 - b, g.r * 0.45 + 5, 5, '#facc15', '#14532d', 1); } hhand(6, g.r * 0.8, '#8d5524'); hhand(8, -g.r * 0.8, '#8d5524'); },
    top(g) { const r = g.r; for (let k = 0; k < 9; k++) { const aa = Math.PI * 0.55 + k * 0.23; hell(Math.cos(aa) * r * 0.85, Math.sin(aa) * r * 0.85, 6, 3, aa, '#1c1917', '#15803d', 1.2); } hcirc(-r * 0.3, 0, r * 0.55, '#292524'); },
    face(g) { const r = g.r; hrect(r * 0.4, -r * 0.6, 5, r * 1.2, '#a3e635', '#14532d', 1, 2); } },
  escudera: { head: SKIN.claro, suit: '#9ca3af', line: '#374151', fist: '#f97316',   // armadura, trenzas pelirrojas, mangual y escudo
    back(g) { const r = g.r; for (const s2 of [-1, 1]) { hell(-r * 1.1, s2 * r * 0.55, 7, 3.5, s2 * 0.4, '#c2410c', '#7c2d12', 1); hcirc(-r * 1.5, s2 * r * 0.7, 3, '#c2410c'); } },
    weapon(g) { const b = g.rc * 4; ctx.save(); ctx.translate(4, -g.r * 0.9); hell(6, 0, 7, 13, 0, '#f97316', '#7c2d12', 2); hell(6, 0, 3.5, 8, 0, '#fdba74'); ctx.restore();
      ctx.save(); ctx.translate(8 - b, g.r * 0.8); ctx.rotate(Math.sin(g.t * 6) * 0.3 * (g.swing || 1)); hrect(0, -1.8, 14, 3.6, '#78350f', '#2a1206', 1); if (brFuera(g.o.pl)) { ctx.restore(); hhand(8, g.r * 0.8, '#f97316'); return; } if (artGet('fx-lanza')) { brChain(ctx, 13, 0, 22, 4); efPieza(ctx, 6, 26, 5, 23, 0.3, 1, 0); ctx.restore(); hhand(8, g.r * 0.8, '#f97316'); return; } hcirc(23, 4, 5, '#9ca3af', '#374151', 1.2); for (let k = 0; k < 6; k++) { const aa = k * TAU / 6; hcirc(23 + Math.cos(aa) * 5.5, 4 + Math.sin(aa) * 5.5, 1.3, '#d1d5db'); } ctx.restore(); hhand(8, g.r * 0.8, '#f97316'); },
    top(g) { const r = g.r; hcirc(-r * 0.25, 0, r * 0.65, '#c2410c'); hpoly([[r * 0.15, -r * 0.75], [-r * 0.4, -r * 0.9], [-r * 0.2, -r * 0.2]], '#ea580c'); hpoly([[r * 0.15, r * 0.75], [-r * 0.4, r * 0.9], [-r * 0.2, r * 0.2]], '#ea580c'); },
    face(g) { heyes(g.r, g.o, '#1e3a8a', 2, 0.45, 0.3); } },
  bola: { head: '#e5e7eb', suit: '#64748b', line: '#1e293b', fist: '#94a3b8',   // robot con cabina de cristal y un hámster dentro; rodando es una bola de metal
    back(g) { const r = g.r; if (g.o.pl && g.o.pl.hball > 0) return; for (const s2 of [-1, 1]) hrect(-r * 1.05, s2 * r * 0.75 - 4, r * 0.6, 8, '#475569', '#1e293b', 1.2, 2); },
    weapon(g) { if (g.o.pl && g.o.pl.hball > 0) return; const b = g.rc * 3; for (const s2 of [-1, 1]) { hrect(6 - b, s2 * g.r * 0.85 - 4, 18, 3.5, '#334155'); hrect(6 - b, s2 * g.r * 0.85 + 1, 18, 3.5, '#334155'); hcirc(6, s2 * g.r * 0.85, 5, '#94a3b8', '#1e293b', 1.2); } },
    top(g) { const r = g.r, roll = g.o.pl && g.o.pl.hball > 0;
      if (roll) return;   // la bola rodando la dibuja 75-bola.js
      hcirc(r * 0.1, 0, r * 0.55, 'rgba(186,230,253,.55)', '#e5e7eb', 2); hcirc(r * 0.15, 0, r * 0.35, '#d97706'); hcirc(r * 0.3, 0, r * 0.18, '#fef3c7'); for (const s2 of [-1, 1]) hcirc(r * 0.05, s2 * r * 0.28, 2.5, '#fbbf24'); hcirc(r * 0.45, 0, 1.3, '#111'); },
    face(g) { } },
  estrella: { head: SKIN.claro, suit: '#1e3a8a', line: '#0f172a', fist: '#dc2626',   // casco azul con la A y alas blancas; escudo redondo con estrella
    weapon(g) { if (!g.o.thrown) { ctx.save(); ctx.translate(7, g.r * 0.9); hcirc(0, 0, 11, '#dc2626', '#7f1d1d', 1.2); hcirc(0, 0, 8, '#f8fafc'); hcirc(0, 0, 5.5, '#dc2626'); hcirc(0, 0, 3.8, '#1d4ed8'); hcirc(0, 0, 1.6, '#fff'); ctx.restore(); } hhand(10, -g.r * 0.8, '#dc2626'); },
    top(g) { const r = g.r; hcirc(-r * 0.1, 0, r * 0.82, '#1d4ed8', '#0f172a', 1.5); for (const s2 of [-1, 1]) hpoly([[-r * 0.2, s2 * r * 0.55], [-r * 0.75, s2 * r * 0.95], [-r * 0.45, s2 * r * 0.45]], '#f8fafc', '#94a3b8', 0.8); ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.round(r * 0.75)}px Segoe UI, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.save(); ctx.rotate(Math.PI / 2); ctx.fillText('A', 0, r * 0.15); ctx.restore(); ctx.textBaseline = 'alphabetic'; },
    face(g) { heyes(g.r, g.o, '#1e3a8a', 2, 0.55, 0.3); } },
  golem: { head: '#78716c', suit: '#57534e', line: '#292524', fist: '#78716c',   // roca con grietas, musgo y ojos turquesa
    back(g) { const r = g.r; for (const [dx, dy, rr] of [[-0.9, -0.5, 0.35], [-0.8, 0.55, 0.3], [-1.1, 0, 0.28]]) hcirc(r * dx, r * dy, r * rr, '#6b6560', '#292524', 1.5); },
    weapon(g) { const r = g.r; for (const s2 of [-1, 1]) { hcirc(r * 0.45, s2 * r * 1.0, r * 0.42, '#78716c', '#292524', 2); hcirc(r * 0.55, s2 * r * 0.95, r * 0.12, '#57534e'); } },
    top(g) { const r = g.r; hcirc(0, 0, r * 0.95, '#8a847e', '#292524', 2); ctx.strokeStyle = '#3f3a36'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.2); ctx.lineTo(-r * 0.1, -r * 0.35); ctx.lineTo(r * 0.1, -r * 0.1); ctx.moveTo(-r * 0.4, r * 0.5); ctx.lineTo(0, r * 0.3); ctx.stroke(); for (const [dx, dy] of [[-0.5, 0.2], [-0.3, -0.6], [0.0, 0.65]]) hcirc(r * dx, r * dy, r * 0.17, 'rgba(74,124,58,.85)'); },
    face(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s2 of [-1, 1]) { hcirc(r * 0.62, s2 * r * 0.3, 4.5, 'rgba(34,211,238,.45)'); hcirc(r * 0.62, s2 * r * 0.3, 2.2, '#a5f3fc'); } ctx.restore(); } },
  mechakaiju: { head: '#94a3b8', suit: '#64748b', line: '#1e293b', fist: '#cbd5e1',   // mecha plateado con placas, púas dorsales y ojos rojos
    back(g) { const r = g.r; for (let k = 0; k < 4; k++) hpoly([[-r * (0.2 + k * 0.32), -4], [-r * (0.38 + k * 0.32), 0], [-r * (0.2 + k * 0.32), 4], [-r * (0.05 + k * 0.32), 0]], '#e2e8f0', '#334155', 1); const w = Math.sin(g.t * 3) * 3; hpoly([[-r * 0.8, -5], [-r * 2.0, w], [-r * 0.8, 5]], '#64748b', '#1e293b', 1.5); },
    weapon(g) { const r = g.r, b = g.rc * 3; for (const s2 of [-1, 1]) { hrect(4 - b, s2 * r * 0.85 - 4, 14, 8, '#94a3b8', '#1e293b', 1.2, 2); for (let k = 0; k < 3; k++) hcirc(18 - b, s2 * r * 0.85 - 2.5 + k * 2.5, 1.1, '#ef4444'); } },
    top(g) { const r = g.r; hcirc(0, 0, r * 0.85, '#94a3b8', '#1e293b', 2); for (let k = 0; k < 5; k++) { const aa = Math.PI * 0.6 + k * 0.2; hrect(Math.cos(aa) * r * 0.55 - 3, Math.sin(aa) * r * 0.55 - 3, 6, 6, '#cbd5e1', '#475569', 0.8, 1); } hell(r * 0.55, 0, r * 0.4, r * 0.45, 0, '#cbd5e1', '#1e293b', 1.5); },
    face(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s2 of [-1, 1]) { hell(r * 0.75, s2 * r * 0.25, 3.5, 2, 0, 'rgba(239,68,68,.6)'); hell(r * 0.75, s2 * r * 0.25, 1.8, 1, 0, '#fecaca'); } ctx.restore(); } },
  glacial: { head: '#1d4ed8', suit: '#1e3a8a', line: '#0f172a', fist: '#bae6fd',   // ninja azul con máscara y capucha, manos heladas
    back(g) { const r = g.r, w = Math.sin(g.t * 5) * 3; hpoly([[-r * 0.7, -4], [-r * 1.7, -6 + w], [-r * 1.75, 2 + w], [-r * 0.7, 4]], '#1e40af', '#0f172a', 1); },
    weapon(g) { for (const s2 of [-1, 1]) { hhand(11, s2 * g.r * 0.55, '#bae6fd', '#0369a1', 4.5); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(14, s2 * g.r * 0.55, 3 + Math.sin(g.t * 10 + s2) * 1.2, 'rgba(125,211,252,.8)'); ctx.restore(); } },
    top(g) { const r = g.r; hcirc(-r * 0.1, 0, r * 0.88, '#1d4ed8', '#0f172a', 1.5); hpoly([[-r * 0.2, -r * 0.85], [-r * 1.0, 0], [-r * 0.2, r * 0.85]], '#1e3a8a'); hrect(r * 0.15, -r * 0.7, r * 0.55, r * 1.4, '#cbd5e1', '#475569', 1, 3); hrect(r * 0.2, -r * 0.6, r * 0.4, r * 1.2, '#0f172a', null, 0, 2); },
    face(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s2 of [-1, 1]) { hell(r * 0.5, s2 * r * 0.3, 2.8, 1.6, 0, 'rgba(56,189,248,.7)'); hell(r * 0.5, s2 * r * 0.3, 1.4, 0.8, 0, '#f0f9ff'); } ctx.restore(); } },
  subaru: { head: SKIN.claro, suit: '#111827', line: '#f97316', fist: SKIN.claro,   // chándal negro con rayas naranjas y pelo negro corto
    weapon(g) { for (const s2 of [-1, 1]) hhand(9, s2 * g.r * 0.7, SKIN.claro, '#78350f'); },
    top(g) { const r = g.r; spikyHair(r, '#111827', 6, 0.18, 1.0, '#000', 1); ctx.strokeStyle = '#f97316'; ctx.lineWidth = 1.5; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-r * 0.2, s2 * r * 0.95); ctx.lineTo(r * 0.4, s2 * r * 0.85); ctx.stroke(); } },
    face(g) { const r = g.r; heyes(r, g.o, '#111', 1.6, 0.55, 0.3); ctx.strokeStyle = '#111'; ctx.lineWidth = 1.2; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.4, s2 * r * 0.45); ctx.lineTo(r * 0.62, s2 * r * 0.22); ctx.stroke(); } } },
  enten: { head: SKIN.claro, suit: '#111827', line: '#f59e0b', fist: SKIN.claro,   // chaqueta negra, pelo negro y katana con guarda dorada
    back(g) { const r = g.r; hpoly([[-r * 0.6, -r * 0.8], [-r * 1.5, -r * 0.6], [-r * 1.6, r * 0.6], [-r * 0.6, r * 0.8]], '#0f172a', '#1e293b', 1); },
    weapon(g) { if (!g.o.swinging) { ctx.save(); ctx.rotate(0.5); hrect(8, -1.5, 36, 3, '#e5e7eb', '#475569', 0.8); hrect(5, -4, 4, 8, '#f59e0b', '#78350f', 0.8); hrect(-2, -1.8, 8, 3.6, '#111'); ctx.restore(); } hhand(9, g.r * 0.55, SKIN.claro); hhand(6, -g.r * 0.8, SKIN.claro); },
    top(g) { const r = g.r; hair(r, '#0b0d10', 1.05); hpoly([[r * 0.3, -r * 0.6], [r * 0.55, -r * 0.2], [r * 0.25, -r * 0.1]], '#0b0d10'); },
    face(g) { heyes(g.r, g.o, '#0b0d10', 1.6, 0.6, 0.28); } },
  doraemon: { head: '#1e9bd7', suit: '#1e9bd7', line: '#0b3954', fist: '#f8fafc',   // vista desde arriba: frente detrás, barbilla delante; ojos grandes juntos, nariz roja, bigotes y collar con cascabel
    back(g) { const r = g.r; hell(-r * 0.35, 0, r * 0.75, r * 0.9, 0, '#1e9bd7', '#0b3954', 1.5); hell(-r * 0.15, 0, r * 0.45, r * 0.62, 0, '#f8fafc'); },   // el cuerpo y la barriga blanca asoman por detrás
    weapon(g) { const r = g.r, b = g.rc * 7, q = 1 + g.rc * 0.22;   // el cañón recula y se hincha al soltar el aire
      ctx.save(); ctx.translate(0, r * 0.62 + 5); ctx.rotate(g.rc * 0.16); ctx.scale(1, q); ctx.translate(0, -r * 0.62 - 5);
      hrect(4 - b, r * 0.62, 20, 10, '#9ca3af', '#374151', 1.4, 4); hrect(20 - b, r * 0.62 - 1, 5, 12, '#6b7280', '#374151', 1.2, 2); hcirc(24 - b, r * 0.62 + 5, 2.6, '#111827'); ctx.restore();   // cañón de aire
      hcirc(5 - b, r * 0.62 + 5, 5.2, '#f8fafc', '#64748b', 1.2); hcirc(9 - g.rc * 4, -r * (0.8 + 0.1 * g.rc), 5.2, '#f8fafc', '#64748b', 1.2); },   // manos redondas blancas
    top(g) { const r = g.r; hcirc(0, 0, r * 0.98, '#1e9bd7', '#0b3954', 1.6); hcirc(r * 0.2, 0, r * 0.8, '#ffffff', '#94a3b8', 0.8); },   // cabeza azul y la cara blanca
    face(g) { const r = g.r;
      ctx.strokeStyle = '#111827'; ctx.lineWidth = 0.9; for (const s2 of [-1, 1]) for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(r * 0.6 + i * r * 0.08, s2 * r * 0.34); ctx.lineTo(r * 0.62 + i * r * 0.17, s2 * r * 0.72); ctx.stroke(); }   // bigotes en las mejillas, sin tocar los ojos
      for (const s2 of [-1, 1]) { hell(r * 0.12, s2 * r * 0.165, r * 0.25, r * 0.165, 0, '#ffffff', '#111827', 1.2); hcirc(r * 0.23, s2 * r * 0.07, r * 0.07, '#111827'); }   // ojos ovalados que se tocan y pupilas hacia el centro
      ctx.strokeStyle = '#111827'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(r * 0.5, 0); ctx.lineTo(r * 0.78, 0); ctx.stroke();   // raya de la nariz a la boca
      ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(r * 0.42, 0, r * 0.4, -1.05, 1.05); ctx.stroke();   // sonrisa
      hcirc(r * 0.5, 0, r * 0.12, '#e11d2a', '#7f1d1d', 1); hcirc(r * 0.46, -r * 0.04, r * 0.04, '#ffffff');   // nariz roja con brillo
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, r * 0.97, -0.75, 0.75); ctx.stroke();   // collar bajo la barbilla
      hcirc(r * 1.02, 0, r * 0.15, '#facc15', '#854d0e', 1); ctx.strokeStyle = '#854d0e'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(r * 0.95, 0); ctx.lineTo(r * 1.1, 0); ctx.stroke(); hcirc(r * 1.06, 0, 1, '#854d0e'); } },   // cascabel
  claude: { head: '#f5f0e8', suit: '#f5f0e8', line: '#d97757', fist: '#d97757',   // la chispa naranja de Claude
    weapon(g) { for (const s2 of [-1, 1]) hhand(9, s2 * g.r * 0.7, '#d97757', '#9a3412'); },
    top(g) { const r = g.r; hcirc(0, 0, r * 0.9, '#f5f0e8', '#d97757', 1.5); ctx.save(); ctx.rotate(g.t * 0.6); ctx.strokeStyle = '#d97757'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; for (let k = 0; k < 8; k++) { const aa = k * Math.PI / 4, L = r * (k % 2 ? 0.55 : 0.78); ctx.beginPath(); ctx.moveTo(Math.cos(aa) * 2, Math.sin(aa) * 2); ctx.lineTo(Math.cos(aa) * L, Math.sin(aa) * L); ctx.stroke(); } ctx.restore(); },
    face(g) { } },
  chatgpt: { head: '#f8fafc', suit: '#0f172a', line: '#10a37f', fist: '#f8fafc',   // el nudo de ChatGPT
    weapon(g) { for (const s2 of [-1, 1]) hhand(9, s2 * g.r * 0.7, '#f8fafc', '#334155'); },
    top(g) { const r = g.r; hcirc(0, 0, r * 0.9, '#0f172a', '#10a37f', 1.5); ctx.save(); ctx.rotate(g.t * 0.4); ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { const aa = k * Math.PI / 3; ctx.beginPath(); ctx.ellipse(Math.cos(aa) * r * 0.25, Math.sin(aa) * r * 0.25, r * 0.42, r * 0.18, aa + 0.6, 0, TAU); ctx.stroke(); } ctx.restore(); },
    face(g) { } },
  duo: { head: '#58cc02', suit: '#58cc02', line: '#3c8d00', fist: '#ffc800',   // búho verde
    back(g) { const r = g.r; for (const s2 of [-1, 1]) hell(-r * 0.3, s2 * r * 0.9, r * 0.5, r * 0.25, s2 * 0.3, '#46a302', '#3c8d00', 1); },
    weapon(g) { for (const s2 of [-1, 1]) hhand(8, s2 * g.r * 0.75, '#ffc800', '#b38b00'); },
    top(g) { const r = g.r, mad = g.o.pl && g.o.pl.angryDuo > 0; hcirc(0, 0, r * 0.92, '#58cc02', '#3c8d00', 1.5); hell(-r * 0.25, 0, r * 0.45, r * 0.6, 0, '#89e219'); for (const s2 of [-1, 1]) hpoly([[-r * 0.7, s2 * r * 0.4], [-r * 1.05, s2 * r * 0.75], [-r * 0.45, s2 * r * 0.7]], '#46a302'); },
    face(g) { const r = g.r, mad = g.o.pl && g.o.pl.angryDuo > 0; for (const s2 of [-1, 1]) { hcirc(r * 0.35, s2 * r * 0.35, r * 0.3, '#fff', '#3c8d00', 1); hcirc(r * 0.45, s2 * r * 0.35, r * 0.15, mad ? '#ef4444' : '#111'); if (mad) { ctx.strokeStyle = '#111'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(r * 0.15, s2 * r * 0.1); ctx.lineTo(r * 0.55, s2 * r * 0.6); ctx.stroke(); } } hpoly([[r * 0.6, -r * 0.15], [r * 0.95, 0], [r * 0.6, r * 0.15]], '#ffc800', '#b38b00', 1); } },
  vegeta: { head: SKIN.claro, suit: '#1e3a8a', line: '#f8fafc', fist: '#f8fafc',   // pelo en punta hacia arriba, armadura blanca
    back(g) { const r = g.r; hrect(-r * 0.9, -r * 0.95, r * 0.5, r * 1.9, '#f8fafc', '#a16207', 1.2, 3); },
    weapon(g) { for (const s2 of [-1, 1]) hhand(9, s2 * g.r * 0.7, '#f8fafc', '#94a3b8'); },
    top(g) { const r = g.r, pl = g.o.pl, ss = pl && pl.breath && pl.breath.pal === 'gold', blue = (pl && pl.ssjBlue) || (pl && pl.breath && pl.breath.pal === 'blue'), hair = blue ? '#38bdf8' : ss ? '#facc15' : '#111827'; for (let k = 0; k < 7; k++) { const aa = Math.PI + (k - 3) * 0.32; hpoly([[Math.cos(aa - 0.2) * r * 0.5, Math.sin(aa - 0.2) * r * 0.5], [Math.cos(aa) * (r + 9), Math.sin(aa) * (r + 9)], [Math.cos(aa + 0.2) * r * 0.5, Math.sin(aa + 0.2) * r * 0.5]], hair); } hcirc(-r * 0.25, 0, r * 0.62, hair); hpoly([[r * 0.35, 0], [-r * 0.1, -r * 0.5], [-r * 0.1, r * 0.5]], hair); },
    face(g) { heyes(g.r, g.o, '#111', 1.7, 0.6, 0.28); } },
  mecamaru: { head: '#64748b', suit: '#334155', line: '#0f172a', fist: '#94a3b8',   // marioneta-robot con capucha y ojos rojos (y el robot gigante en el modo absoluto)
    back(g) { const r = g.r; if (!(g.o.pl && g.o.pl.megaMech > 0)) return; for (const s2 of [-1, 1]) { hrect(-r * 1.1, s2 * r * 0.95 - 7, r * 0.9, 14, '#1e293b', '#0f172a', 1.5, 3); hrect(-r * 0.3, s2 * r * 0.95 - 4, r * 0.8, 8, '#475569'); hcirc(r * 0.5, s2 * r * 0.95, 4, '#38bdf8'); } hpoly([[-r * 1.4, -r * 0.4], [-r * 2, 0], [-r * 1.4, r * 0.4]], '#facc15', '#a16207', 1); },
    weapon(g) { const b = g.rc * 3; hrect(6 - b, g.r * 0.55, 18, 8, '#64748b', '#0f172a', 1.2, 2); hcirc(24 - b, g.r * 0.55 + 4, 3.5, '#7dd3fc'); hhand(8, -g.r * 0.8, '#94a3b8', '#0f172a'); },
    top(g) { const r = g.r;
      if (g.o.pl && g.o.pl.megaMech > 0) {   // robot gigante: casco de placas doradas y negras con antena
        hcirc(0, 0, r * 0.95, '#1e293b', '#facc15', 2); hpoly([[r * 0.9, 0], [r * 0.2, -r * 0.8], [-r * 0.7, -r * 0.6], [-r * 0.7, r * 0.6], [r * 0.2, r * 0.8]], '#334155', '#facc15', 1.5);
        for (const s2 of [-1, 1]) hpoly([[-r * 0.1, s2 * r * 0.75], [-r * 0.9, s2 * r * 1.15], [-r * 0.5, s2 * r * 0.55]], '#facc15', '#a16207', 1);
        hrect(-r * 0.75, -1.5, r * 0.5, 3, '#facc15'); hcirc(-r * 0.25, 0, 3, '#ef4444'); return; }
      hcirc(-r * 0.05, 0, r * 0.9, '#475569', '#0f172a', 1.5); hpoly([[-r * 0.2, -r * 0.88], [-r * 1.0, 0], [-r * 0.2, r * 0.88]], '#1e293b'); hrect(r * 0.2, -r * 0.55, r * 0.5, r * 1.1, '#94a3b8', '#0f172a', 1, 3); },
    face(g) { const r = g.r;
      if (g.o.pl && g.o.pl.megaMech > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; hrect(r * 0.45, -r * 0.5, 6, r, 'rgba(56,189,248,.9)', null, 0, 2); hcirc(r * 0.55, 0, r * 0.5, 'rgba(56,189,248,.18)'); ctx.restore(); return; }
      for (const s2 of [-1, 1]) hrect(r * 0.5, s2 * r * 0.28 - 1.5, 5, 3, '#ef4444'); } },
  broly: { head: '#d39a68', suit: '#c98d5a', line: '#5c3414', fist: '#d39a68',   // Broly de DBS (50-broly.js)
    back(g) { blHeroBack(g); }, weapon(g) { blHeroWeapon(g); }, top(g) { blHeroTop(g); }, face(g) { blHeroFace(g); } },
  balatro: { head: '#f8fafc', suit: '#1e3a8a', line: '#ef4444', fist: '#f8fafc',   // bufón con gorro de dos puntas y cascabeles
    weapon(g) { ctx.save(); ctx.translate(10, g.r * 0.7); ctx.rotate(0.3); for (let k = 0; k < 3; k++) hrect(-4 + k * 3, -6, 8, 11, '#fff', '#111', 0.8, 1); ctx.fillStyle = '#ef4444'; ctx.font = 'bold 6px Segoe UI'; ctx.fillText('A', 3, 2); ctx.restore(); hhand(9, -g.r * 0.75, '#f8fafc'); },
    top(g) { const r = g.r; hcirc(-r * 0.1, 0, r * 0.85, '#f8fafc', '#94a3b8', 1); for (const s2 of [-1, 1]) { hpoly([[0, 0], [-r * 1.4, s2 * r * 1.1], [-r * 0.4, s2 * r * 0.1]], s2 < 0 ? '#ef4444' : '#2563eb', '#111', 1); hcirc(-r * 1.4, s2 * r * 1.1, 3.5, '#facc15', '#a16207', 1); } },
    face(g) { const r = g.r; heyes(r, g.o, '#111', 1.8, 0.5, 0.3); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r * 0.5, 0, r * 0.35, -1, 1); ctx.stroke(); } },
  miku: { head: SKIN.claro, suit: '#64748b', line: '#0f766e', fist: SKIN.claro,   // coletas larguísimas turquesa con lazos, cascos con micro
    back(g) { const r = g.r;
      for (const s2 of [-1, 1]) { const bx = -r * 0.25, by = s2 * r * 0.72;
        fnCola(g, bx, by, -r * 1.35, s2 * r * 1.0, -r * 2.9, s2 * r * 1.5, r * 0.92, ['#2fd0c0', '#14897f', '#ccfbf1', '#07403b'], s2);
        hrect(bx - 3, by - 4, 6, 8, '#111827', '#f472b6', 1.2, 1.5); } },   // lazos negros con borde rosa
    weapon(g) { ctx.save(); ctx.translate(8, g.r * 0.75); hrect(0, -2, 20, 4, '#f0fdf4', '#86efac', 0.8, 2); hpoly([[20, -2], [27, -5], [27, 5], [20, 2]], '#22c55e'); ctx.restore();
      for (const s2 of [-1, 1]) hrect(-1, s2 * g.r * 0.92 - 3.5, 7, 7, '#111827', '#2dd4bf', 1, 2);   // manguitos negros con borde turquesa
      hhand(8, -g.r * 0.75, SKIN.claro); },
    top(g) { const r = g.r; hcirc(-r * 0.15, 0, r * 0.84, '#2dd4bf', '#0f766e', 1.2);
      ctx.strokeStyle = 'rgba(15,118,110,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-r * 0.9, 0); ctx.lineTo(-r * 0.1, 0); ctx.stroke();   // raya del pelo
      hcirc(-r * 0.35, -r * 0.3, r * 0.22, 'rgba(204,251,241,.35)');
      for (const k of [-1, 0, 1]) hpoly([[r * 0.25, k * r * 0.34 - r * 0.2], [r * 0.78, k * r * 0.3], [r * 0.25, k * r * 0.34 + r * 0.2]], '#2dd4bf', '#0f766e', 0.8);   // flequillo en puntas
      for (const s2 of [-1, 1]) { hrect(-r * 0.32, s2 * r * 0.92 - 4, 9, 8, '#334155', '#94a3b8', 1, 2); hcirc(-r * 0.32 + 4.5, s2 * r * 0.92, 1.8, '#f472b6'); }   // cascos con luz rosa
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-r * 0.1, r * 0.95); ctx.quadraticCurveTo(r * 0.5, r * 1.0, r * 0.75, r * 0.45); ctx.stroke(); hcirc(r * 0.75, r * 0.45, 2.2, '#1f2937');   // micro
    },
    face(g) { heyes(g.r, g.o, '#0f766e', 2.2, 0.55, 0.3); } },
  peacemaker: { head: '#e5e7eb', suit: '#f8fafc', line: '#1e3a8a', fist: '#dc2626',   // casco cromado y traje blanco con rojo y azul
    back(g) { const r = g.r; hrect(-r * 1.0, -r * 0.7, r * 0.4, r * 1.4, '#dc2626', '#7f1d1d', 1, 2); },
    weapon(g) { const b = g.rc * 4; if (!hArma('pistola', 15 - b, g.r * 0.62, 24)) { hrect(6 - b, g.r * 0.6, 14, 5, '#374151', '#111', 1, 1); } hhand(6, g.r * 0.65, '#dc2626'); hhand(8, -g.r * 0.75, '#dc2626'); },
    top(g) { const r = g.r; const gr = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, '#d1d5db'); gr.addColorStop(1, '#6b7280'); hcirc(-r * 0.05, 0, r * 0.95, gr, '#4b5563', 1.5); hrect(-r * 0.6, -r * 0.08, r * 1.2, r * 0.16, '#9ca3af'); },
    face(g) { const r = g.r; hrect(r * 0.55, -r * 0.4, 4, r * 0.8, '#111', null, 0, 1); } },
  kai: { head: '#dc2626', suit: '#dc2626', line: '#111', fist: '#dc2626',
    back(g) { const r = g.r, w = Math.sin(g.t * 6) * 3; hpoly([[-r * 0.6, -3], [-r * 1.6, -5 + w], [-r * 1.6, 1 + w], [-r * 0.6, 3]], '#facc15', '#111', 0.8); },
    top(g) { const r = g.r; hcirc(-r * 0.1, 0, r * 0.88, '#dc2626', '#111', 1.5); hrect(r * 0.25, -r * 0.6, r * 0.42, r * 1.2, '#f5d0b0', null, 0, 3); hrect(-r * 0.6, -r * 0.92, r * 0.5, r * 1.84, '#facc15', null, 0, 2); },
    face(g) { heyes(g.r, g.o, '#111', 1.8, 0.5, 0.28); } },
  cole: { head: '#1c1917', suit: '#1c1917', line: '#111', fist: '#1c1917',
    back(g) { const r = g.r, w = Math.sin(g.t * 6) * 3; hpoly([[-r * 0.6, -3], [-r * 1.6, -5 + w], [-r * 1.6, 1 + w], [-r * 0.6, 3]], '#78716c', '#111', 0.8); },
    top(g) { const r = g.r; hcirc(-r * 0.1, 0, r * 0.88, '#1c1917', '#111', 1.5); hrect(r * 0.25, -r * 0.6, r * 0.42, r * 1.2, '#f5d0b0', null, 0, 3); hrect(-r * 0.6, -r * 0.92, r * 0.5, r * 1.84, '#78716c', null, 0, 2); },
    face(g) { heyes(g.r, g.o, '#111', 1.8, 0.5, 0.28); } },
  jay: { head: '#2563eb', suit: '#2563eb', line: '#111', fist: '#2563eb',
    back(g) { const r = g.r, w = Math.sin(g.t * 6) * 3; hpoly([[-r * 0.6, -3], [-r * 1.6, -5 + w], [-r * 1.6, 1 + w], [-r * 0.6, 3]], '#fde047', '#111', 0.8); },
    top(g) { const r = g.r; hcirc(-r * 0.1, 0, r * 0.88, '#2563eb', '#111', 1.5); hrect(r * 0.25, -r * 0.6, r * 0.42, r * 1.2, '#f5d0b0', null, 0, 3); hrect(-r * 0.6, -r * 0.92, r * 0.5, r * 1.84, '#fde047', null, 0, 2); },
    face(g) { heyes(g.r, g.o, '#111', 1.8, 0.5, 0.28); } },
  zane: { head: '#f1f5f9', suit: '#f1f5f9', line: '#111', fist: '#f1f5f9',
    back(g) { const r = g.r, w = Math.sin(g.t * 6) * 3; hpoly([[-r * 0.6, -3], [-r * 1.6, -5 + w], [-r * 1.6, 1 + w], [-r * 0.6, 3]], '#7dd3fc', '#111', 0.8); },
    top(g) { const r = g.r; hcirc(-r * 0.1, 0, r * 0.88, '#f1f5f9', '#111', 1.5); hrect(r * 0.25, -r * 0.6, r * 0.42, r * 1.2, '#f5d0b0', null, 0, 3); hrect(-r * 0.6, -r * 0.92, r * 0.5, r * 1.84, '#7dd3fc', null, 0, 2); },
    face(g) { heyes(g.r, g.o, '#111', 1.8, 0.5, 0.28); } },
  reyhielo: { head: '#93c5fd', suit: '#1d4ed8', line: '#1e3a8a', fist: '#93c5fd',   // piel azul, corona dorada, nariz larga y una barba blanca enorme hacia delante
    back(g) { const r = g.r; hell(-r * 0.4, 0, r * 0.9, r * 0.95, 0, '#1e40af', '#172554', 1.5); },   // la túnica azul
    weapon(g) { for (const s2 of [-1, 1]) hhand(7, s2 * g.r * 0.95, '#93c5fd', '#1e3a8a'); },
    top(g) { const r = g.r; hcirc(-r * 0.1, 0, r * 0.8, '#93c5fd', '#1e3a8a', 1.5); hcirc(-r * 0.3, 0, r * 0.55, '#facc15', '#a16207', 1.5); for (let k = 0; k < 3; k++) { const aa = Math.PI + (k - 1) * 0.9; hpoly([[Math.cos(aa - 0.3) * r * 0.5 - r * 0.3, Math.sin(aa - 0.3) * r * 0.5], [Math.cos(aa) * r * 0.95 - r * 0.3, Math.sin(aa) * r * 0.95], [Math.cos(aa + 0.3) * r * 0.5 - r * 0.3, Math.sin(aa + 0.3) * r * 0.5]], '#facc15', '#a16207', 1); hcirc(Math.cos(aa) * r * 0.45 - r * 0.3, Math.sin(aa) * r * 0.45, 2.2, '#ef4444'); } },
    face(g) { const r = g.r, w = Math.sin(g.t * 5) * 2;
      hpoly([[r * 0.25, -r * 0.62], [r * 1.15, -r * 0.7], [r * 1.85, -r * 0.3 + w * 0.4], [r * 2.25, w], [r * 1.85, r * 0.3 + w * 0.4], [r * 1.15, r * 0.7], [r * 0.25, r * 0.62], [r * 0.5, 0]], '#f8fafc', '#94a3b8', 1.5);   // barba hacia delante
      ctx.strokeStyle = 'rgba(148,163,184,.7)'; ctx.lineWidth = 1.2; for (const s2 of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.7, s2 * r * 0.35); ctx.quadraticCurveTo(r * 1.4, s2 * r * 0.4 + w, r * 2.0, s2 * r * 0.12 + w); ctx.stroke(); }
      for (const s2 of [-1, 1]) { hcirc(r * 0.42, s2 * r * 0.33, 3, '#fff'); hcirc(r * 0.46, s2 * r * 0.33, 1.3, '#111'); }
      hpoly([[r * 0.45, -3.5], [r * 1.35, 0], [r * 0.45, 3.5]], '#93c5fd', '#1e3a8a', 1); } },
  gunter: { head: '#111827', suit: '#111827', line: '#000', fist: '#111827',   // pingüino; ORGALORG: masa verde con tentáculos y muchos ojos
    back(g) { const r = g.r, og = g.o.pl && g.o.pl.orga > 0; if (!og) return; for (let k = 0; k < 8; k++) { const aa = k * TAU / 8 + Math.sin(g.t * 3 + k) * 0.3, L = r * (1.9 + 0.4 * Math.sin(g.t * 5 + k * 2)); ctx.strokeStyle = '#065f46'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(aa + 0.5) * L * 0.6, Math.sin(aa + 0.5) * L * 0.6, Math.cos(aa) * L, Math.sin(aa) * L); ctx.stroke(); ctx.strokeStyle = '#34d399'; ctx.lineWidth = 3; ctx.stroke(); } },
    weapon(g) { if (g.o.pl && g.o.pl.orga > 0) return; for (const s2 of [-1, 1]) hell(2, s2 * g.r * 0.95, g.r * 0.5, g.r * 0.22, s2 * 0.5, '#111827', '#000', 1); },
    top(g) { const r = g.r; if (g.o.pl && g.o.pl.orga > 0) { hcirc(0, 0, r * 1.0, '#047857', '#022c22', 2.5); hcirc(-r * 0.2, 0, r * 0.6, '#059669'); for (let k = 0; k < 5; k++) { const aa = k * 1.3 + 0.4; hcirc(Math.cos(aa) * r * 0.55, Math.sin(aa) * r * 0.55, 3.2, '#fde047', '#022c22', 1); hcirc(Math.cos(aa) * r * 0.55, Math.sin(aa) * r * 0.55, 1.2, '#111'); } return; }
      hcirc(0, 0, r * 0.95, '#111827', '#000', 1.5); hell(r * 0.25, 0, r * 0.6, r * 0.62, 0, '#f8fafc'); },
    face(g) { const r = g.r; if (g.o.pl && g.o.pl.orga > 0) { hpoly([[r * 0.6, -r * 0.3], [r * 1.2, 0], [r * 0.6, r * 0.3]], '#facc15', '#022c22', 1); return; } for (const s2 of [-1, 1]) hcirc(r * 0.4, s2 * r * 0.3, 2, '#111'); hpoly([[r * 0.6, -3], [r * 1.05, 0], [r * 0.6, 3]], '#f59e0b', '#92400e', 1); } },
  lich: { head: '#86d39a', suit: '#4b6352', line: '#1f3b2a', fist: '#dcfce7',   // como en la serie: capucha verde con corona dentada, calavera de cuencas negras, cuernos de carnero en espiral y manos de hueso con fuego verde
    back(g) { const r = g.r, t = g.t || 0;   // capa harapienta que ondea detrás
      const pts = [[r * 0.3, -r * 1.05]]; for (let i = 0; i <= 8; i++) { const q = i / 8, yy = -r * 1.25 + q * r * 2.5, w = Math.sin(t * 3 + i * 1.3) * r * 0.12; pts.push([-r * (1.55 + (i % 2 ? 0.45 : 0)) + w, yy]); } pts.push([r * 0.3, r * 1.05]);
      hpoly(pts, '#4b6352', '#1f3b2a', 1.5); hpoly(pts.map(([x, y]) => [x * 0.7 + r * 0.05, y * 0.8]), '#5f7d66'); },
    weapon(g) { const r = g.r, t = g.t || 0;
      for (const s2 of [-1, 1]) { const hx = 11, hy = s2 * r * 0.78;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const fr = 6.5 + Math.sin(t * 11 + s2) * 1.2; ctx.drawImage(rkGlowSpr('74,222,128'), hx + 3 - fr * 1.6, hy - fr * 1.6, fr * 3.2, fr * 3.2); hcirc(hx + 4, hy, fr * 0.55, 'rgba(187,247,208,.9)'); ctx.restore();   // fuego verde en la palma
        ctx.strokeStyle = '#1f3b2a'; ctx.lineWidth = 1; ctx.fillStyle = '#dcfce7'; for (let f = -1.5; f <= 1.5; f++) { ctx.beginPath(); ctx.ellipse(hx + 4, hy + f * 2, 3.2, 0.9, 0, 0, TAU); ctx.fill(); ctx.stroke(); }   // dedos de hueso
        hcirc(hx, hy, 2.6, '#dcfce7', '#1f3b2a', 1); } },
    top(g) { const r = g.r;
      for (const s2 of [-1, 1]) {   // cuernos de carnero en espiral, crema con franjas marrones
        const P0 = [r * 0.15, s2 * r * 0.72], C1 = [-r * 0.1, s2 * r * 1.75], P1 = [-r * 0.85, s2 * r * 1.35], C2 = [-r * 1.05, s2 * r * 0.95], P2 = [-r * 0.55, s2 * r * 1.0];
        const path = () => { ctx.beginPath(); ctx.moveTo(P0[0], P0[1]); ctx.quadraticCurveTo(C1[0], C1[1], P1[0], P1[1]); ctx.quadraticCurveTo(C2[0], C2[1], P2[0], P2[1]); };
        ctx.lineCap = 'round'; path(); ctx.strokeStyle = '#3f2d12'; ctx.lineWidth = 8.5; ctx.stroke(); path(); ctx.strokeStyle = '#fff1a8'; ctx.lineWidth = 6; ctx.stroke();
        ctx.setLineDash([2.5, 6]); path(); ctx.strokeStyle = '#9c7a3c'; ctx.lineWidth = 6; ctx.stroke(); ctx.setLineDash([]); }
      const [lx, ly] = fqLuz(g); hcirc(0, 0, r * 0.95, dvBola(0, 0, r * 0.95, lx, ly, ['#c4f2cf', '#86d39a', '#4f9464', '#285238']), '#12291b', 1.6);   // capucha
      ctx.strokeStyle = '#1f3b2a'; ctx.lineWidth = 1.6; ctx.beginPath();   // corona dentada alrededor de la capucha
      for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, rr = r * (i % 2 ? 0.7 : 0.86); i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      ctx.stroke(); ctx.fillStyle = '#9aa5a0'; ctx.fillRect(-r * 0.9, -1, r * 0.4, 2); },
    face(g) { const r = g.r;   // la calavera asoma por delante de la capucha
      hell(r * 0.42, 0, r * 0.5, r * 0.62, 0, '#f8fafc', '#1f3b2a', 1.2); hell(r * 0.3, 0, r * 0.3, r * 0.48, 0, '#ccf5dc');
      for (const s2 of [-1, 1]) { hell(r * 0.5, s2 * r * 0.27, r * 0.2, r * 0.22, 0, '#0a0a0a'); hcirc(r * 0.54, s2 * r * 0.25, 1.3, '#a3e635'); hcirc(r * 0.46, s2 * r * 0.33, 0.8, 'rgba(255,255,255,.7)'); }
      ctx.fillStyle = '#3f3f46'; ctx.beginPath(); ctx.moveTo(r * 0.62, 0); ctx.lineTo(r * 0.72, -2); ctx.lineTo(r * 0.72, 2); ctx.closePath(); ctx.fill();   // nariz
      ctx.fillStyle = '#fefce8'; ctx.strokeStyle = '#1f3b2a'; ctx.lineWidth = 0.8; for (let i = -2; i <= 2; i++) { ctx.fillRect(r * 0.8, i * 2.6 - 1.1, 3, 2.2); ctx.strokeRect(r * 0.8, i * 2.6 - 1.1, 3, 2.2); }   // dientes
      ctx.fillStyle = '#f8fafc'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(r * 0.9, i * 3 - 1.5); ctx.lineTo(r * 1.05, i * 3); ctx.lineTo(r * 0.9, i * 3 + 1.5); ctx.fill(); } } },   // barba deshilachada
  tron: { head: '#0f172a', suit: '#0f172a', line: '#22d3ee', fist: '#0f172a',   // traje negro con circuitos de luz cian y casco
    weapon(g) { if (!g.o.thrown) { ctx.save(); ctx.translate(8, g.r * 0.85); hcirc(0, 0, 8, '#020617', '#22d3ee', 2.5); hcirc(0, 0, 3.5, '#020617', '#a5f3fc', 1); ctx.restore(); } hhand(10, -g.r * 0.8, '#0f172a', '#22d3ee'); },
    top(g) { const r = g.r; hcirc(0, 0, r * 0.92, '#0f172a', '#22d3ee', 2); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-r * 0.8, 0); ctx.lineTo(-r * 0.2, 0); ctx.lineTo(0, -r * 0.5); ctx.moveTo(-r * 0.2, 0); ctx.lineTo(0, r * 0.5); ctx.stroke(); hcirc(-r * 0.45, 0, 2.5, '#a5f3fc'); ctx.restore(); },
    face(g) { const r = g.r; hrect(r * 0.35, -r * 0.55, r * 0.4, r * 1.1, '#020617', '#22d3ee', 1.2, 4); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hrect(r * 0.5, -r * 0.35, 2.5, r * 0.7, '#67e8f9'); ctx.restore(); } },
  dio: { head: SKIN.claro, suit: '#eab308', line: '#713f12', fist: '#facc15',   // pelo rubio, diadema verde con corazón y el espíritu dorado detrás
    back(g) { const r = g.r, za = g.o.pl && g.o.pl.za > 0; ctx.save(); ctx.globalAlpha = za ? 0.95 : 0.55; hcirc(-r * 1.3, 0, r * 0.95, '#facc15', '#713f12', 1.5); hcirc(-r * 1.15, 0, r * 0.5, '#fde68a'); for (const s2 of [-1, 1]) { hcirc(-r * 1.0, s2 * r * 1.0, r * 0.4, '#ca8a04', '#713f12', 1); hcirc(-r * 0.95, s2 * r * 0.3, 1.8, '#111'); } ctx.restore(); },
    weapon(g) { for (const s2 of [-1, 1]) hhand(10, s2 * g.r * 0.7, '#facc15', '#713f12', 4.5); },
    top(g) { const r = g.r; spikyHair(r, '#fde047', 6, 0.22, 1.0, '#ca8a04', 1); hrect(r * 0.05, -r * 0.85, r * 0.22, r * 1.7, '#16a34a', '#14532d', 1, 2); hcirc(r * 0.16, 0, 2.8, '#ef4444'); },
    face(g) { heyes(g.r, g.o, '#b91c1c', 1.9, 0.6, 0.28); } },
  gatito: { head: '#fdba74', suit: '#f97316', line: '#9a3412', fist: '#fdba74',   // el gatito que sale del huevo de Gunter
    back(g) { const r = g.r, w = Math.sin(g.t * 6) * 4; ctx.strokeStyle = '#f97316'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(-r * 1.8, w, -r * 2.1, -w); ctx.stroke(); },
    top(g) { const r = g.r; hcirc(0, 0, r * 0.95, '#fdba74', '#9a3412', 1.5); for (const s2 of [-1, 1]) hpoly([[r * 0.1, s2 * r * 0.4], [-r * 0.3, s2 * r * 1.25], [-r * 0.5, s2 * r * 0.35]], '#fb923c', '#9a3412', 1); },
    face(g) { const r = g.r; for (const s2 of [-1, 1]) hcirc(r * 0.45, s2 * r * 0.35, 1.8, '#111'); hcirc(r * 0.75, 0, 1.4, '#f472b6'); } },
  thanos: { head: '#7e5aa6', suit: '#1e40af', line: '#3b2a5a', fist: '#7e5aa6',   // titán morado con armadura azul y oro y el guantelete
    back(g) { const r = g.r; for (const s2 of [-1, 1]) hell(-r * 0.1, s2 * r * 0.95, r * 0.5, r * 0.32, 0, '#ca8a04', '#713f12', 1.5); },
    weapon(g) { const r = g.r, b = g.rc * 7, sw = g.swing || 1, st = g.o.stones || [];
      hhand(10 + (sw === -1 ? b * 2 : 0), -r * 0.75, '#7e5aa6', '#3b2a5a', 6);
      ctx.save(); ctx.translate(r * 1.15 + (sw === 1 ? b * 2 : 0), r * 0.85); ctx.scale(1.35, 1.35); hcirc(0, 0, 8, '#eab308', '#713f12', 1.5);   // guantelete
      const order = ['poder', 'espacio', 'realidad', 'alma', 'tiempo', 'mente'];
      order.forEach((k, i) => { const a = -1.2 + i * 0.48, has = st.includes(k); hcirc(Math.cos(a) * 5.5, Math.sin(a) * 5.5, 1.8, has ? STONES[k].col : '#713f12'); if (has) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(Math.cos(a) * 5.5, Math.sin(a) * 5.5, 3.5, STONES[k].col + '66'); ctx.restore(); } });
      ctx.restore(); },
    top(g) { const r = g.r; for (let k = -2; k <= 2; k++) { ctx.strokeStyle = '#5b3f80'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(r * 0.85, k * r * 0.18); ctx.lineTo(r * 0.55, k * r * 0.22); ctx.stroke(); } },   // surcos de la barbilla
    face(g) { const r = g.r; for (const s2 of [-1, 1]) { hcirc(r * 0.5, s2 * r * 0.3, 2.2, '#1e1b4b'); ctx.strokeStyle = '#3b2a5a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r * 0.35, s2 * r * 0.15); ctx.lineTo(r * 0.45, s2 * r * 0.45); ctx.stroke(); } } },
  blaster: { head: '#0f172a', suit: '#0284c7', line: '#020617', fist: '#f8fafc',   // casco negro con visor azul, traje azul con rayos blancos
    back(g) { const r = g.r; for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(125,211,252,${0.5 - k * 0.15})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.8, (k - 1) * r * 0.5); ctx.lineTo(-r * (1.6 + (g.o.moving ? 1.2 : 0.3)), (k - 1) * r * 0.6); ctx.stroke(); } },
    weapon(g) { const b = g.rc * 7, sw = g.swing || 1; for (const s2 of [-1, 1]) hhand(9 + (s2 === sw ? b * 2 : 0), s2 * g.r * 0.72, '#f8fafc', '#0284c7', 4.5); for (const s2 of [-1, 1]) hpoly([[-2, s2 * g.r * 0.6], [4, s2 * g.r * 1.0], [0, s2 * g.r * 1.05], [6, s2 * g.r * 1.35]], '#f8fafc'); },
    top(g) { const r = g.r; hpoly([[-r * 0.9, -r * 0.4], [-r * 1.5, -r * 0.15], [-r * 0.9, 0], [-r * 1.5, r * 0.15], [-r * 0.9, r * 0.4]], '#0f172a', '#38bdf8', 1); },
    face(g) { const r = g.r; ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, -0.9, 0.9); ctx.lineTo(r * 0.25, 0); ctx.closePath(); ctx.fillStyle = '#38bdf8'; ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(186,230,253,.6)'; ctx.fillRect(r * 0.5, -r * 0.5, 3, r * 0.6); ctx.restore(); } },
  proyector: { head: '#fcd9b6', suit: '#1e1b4b', line: '#0f0a2e', fist: '#fcd9b6',   // pelo rubio con raíces oscuras, piercings y kimono azul oscuro
    back(g) { const r = g.r; hpoly([[r * 0.2, -r * 1.05], [-r * 1.0, -r * 1.15], [-r * 1.25, 0], [-r * 1.0, r * 1.15], [r * 0.2, r * 1.05]], '#1e1b4b', '#0f0a2e', 1.5); ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(r * 0.3, -r * 0.6); ctx.lineTo(-r * 0.9, r * 0.2); ctx.stroke(); },
    weapon(g) { const b = g.rc * 6, sw = g.swing || 1; for (const s2 of [-1, 1]) hhand(10 + (s2 === sw ? b * 2 : 0), s2 * g.r * 0.72, '#fcd9b6', '#c08457', 4); },
    top(g) { const r = g.r; hair(r, '#facc15', 1.05); hcirc(-r * 0.55, 0, r * 0.38, '#3f2a14'); for (let k = 0; k < 5; k++) { const a = Math.PI + (k - 2) * 0.35; hpoly([[Math.cos(a - 0.15) * r * 0.7, Math.sin(a - 0.15) * r * 0.7], [Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15], [Math.cos(a + 0.15) * r * 0.7, Math.sin(a + 0.15) * r * 0.7]], '#fde047'); } },
    face(g) { const r = g.r; heyes(r, g.o, '#3f2a14', 2, 0.6, 0.32); for (const s2 of [-1, 1]) hcirc(r * 0.1, s2 * r * 0.98, 1.6, '#cbd5e1', '#475569', 0.6); } },
  tusk: { head: '#fde68a', suit: '#1e293b', line: '#92400e', fist: '#fcd9b6',   // jinete rubio con gorro negro de estrellas, a caballo, con su espíritu Tusk al lado
    back(g) { drawCaballo(g, 0) || drawHorse(g, '#c69c6d', '#5b3a1a', '#3f2a14'); drawTusk(g); },
    weapon(g) { const b = g.rc * 3; hhand(12 - b, g.r * 0.55, '#fcd9b6', '#c08457', 4); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(17 - b, g.r * 0.55, 3 + g.rc * 3, 'rgba(244,114,182,.6)'); ctx.restore(); hhand(8, -g.r * 0.7, '#fcd9b6', '#c08457', 4); },
    top(g) { const r = g.r; hair(r, '#fcd34d', 1.1); hcirc(-r * 0.25, 0, r * 0.68, '#111827', '#000', 1.2); hell(r * 0.35, 0, r * 0.2, r * 0.6, 0, '#1f2937', '#000', 1);   // gorro con visera
      for (const [sx, sy] of [[-r * 0.4, -r * 0.25], [-r * 0.15, r * 0.25], [-r * 0.55, r * 0.2]]) { ctx.save(); ctx.translate(sx, sy); ctx.fillStyle = '#fde047'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const aa = k * Math.PI / 5, rr = k % 2 ? 1.3 : 3; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); } },
    face(g) { heyes(g.r, g.o, '#1d4ed8', 2, 0.72, 0.32); } },
  gyro: { head: '#fcd9b6', suit: '#0f766e', line: '#134e4a', fist: '#fcd9b6',   // sombrero verde, melena rubia, dientes de oro y bolas de acero, a caballo
    back(g) { drawCaballo(g, 1) || drawHorse(g, '#3f2a1d', '#1c1917', '#0c0a09'); const r = g.r, M = ['#f4c94f', '#b9821f', '#fff0b0', '#4a2e08']; fnCola(g, -r * 0.6, 0, -r * 1.2, r * 0.08, -r * 1.86, 0, r * 0.62, M, 3); for (const s2 of [-1, 1]) fnCola(g, -r * 0.4, s2 * r * 0.55, -r * 1.15, s2 * r * 0.86, -r * 1.78, s2 * r * 0.62, r * 0.6, M, s2); },   // melena
    weapon(g) { const b = g.rc * 5, thrown = g.o.thrown; hhand(10 - b, g.r * 0.7, '#fcd9b6', '#c08457', 4); if (!thrown) { hcirc(15 - b, g.r * 0.7, 5, '#22c55e', '#14532d', 1.2); ctx.strokeStyle = '#064e3b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(15 - b, g.r * 0.7, 3, g.t * 20, g.t * 20 + 2); ctx.stroke(); } hhand(8, -g.r * 0.7, '#fcd9b6', '#c08457', 4); },
    top(g) { const r = g.r; hcirc(-r * 0.1, 0, r * 1.05, '#16a34a', '#14532d', 1.5); hcirc(-r * 0.15, 0, r * 0.62, '#22c55e', '#14532d', 1.2); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; efCirc(ctx, -r * 0.15, 0, r * 0.62);   // sombrero verde
      ctx.fillStyle = '#facc15'; ctx.font = `bold ${Math.round(r * 0.4)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.save(); ctx.translate(-r * 0.15, 0); ctx.rotate(Math.PI / 2); ctx.fillText('GO', 0, 0); ctx.restore(); },
    face(g) { const r = g.r; for (const s2 of [-1, 1]) hcirc(r * 0.72, s2 * r * 0.3, 1.8, '#0f766e'); hrect(r * 0.86, -r * 0.25, 3, r * 0.5, '#facc15', '#a16207', 0.8); } },
  subdito: { head: '#e0b48a', suit: '#475569', line: '#7c4a2d',   // humano hipnotizado con una sonrisa amarilla pintada en la cara
    weapon(g) { const b = g.rc * 5; hhand(9 - b, g.r * 0.7, '#e0b48a', '#7c4a2d', 3.5); hhand(9, -g.r * 0.7, '#e0b48a', '#7c4a2d', 3.5); },
    top(g) { hair(g.r, '#3f2a14', 0.85); },
    face(g) { const r = g.r; hcirc(r * 0.45, 0, r * 0.5, '#facc15', '#a16207', 1); for (const s2 of [-1, 1]) hcirc(r * 0.55, s2 * r * 0.18, 1.3, '#111'); ctx.strokeStyle = '#111'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(r * 0.4, 0, r * 0.35, -0.9, 0.9); ctx.stroke(); } },
  paragon: { head: SKIN.claro, suit: '#1d4ed8', line: '#172554', fist: SKIN.claro,   // traje azul, capa roja con el escudo de la S, pelo negro engominado con el rizo
    back(g) { pgCape(g); },
    weapon(g) { const b = g.rc * 6, sw = g.swing || 1; for (const s2 of [-1, 1]) { const ex = 10 + (s2 === sw ? b * 2 : 0); hrect(0, s2 * g.r * 0.68 - 3.5, ex, 7, '#1d4ed8', '#172554', 1); hrect(ex - 3, s2 * g.r * 0.68 - 3.5, 2, 7, '#dc2626'); hhand(ex, s2 * g.r * 0.68, SKIN.claro, '#c08457', 5); } },
    top(g) { const r = g.r;
      hair(r, '#0b1120', 0.95);   // pelo negro engominado con brillo azulado
      ctx.save(); ctx.beginPath(); ctx.arc(-r * 0.1, 0, r * 0.98, 0.95, TAU - 0.95); ctx.closePath(); ctx.clip(); ctx.strokeStyle = 'rgba(96,165,250,.3)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      for (const k of [-0.45, -0.1]) { ctx.beginPath(); ctx.moveTo(r * 0.3, k * r); ctx.quadraticCurveTo(-r * 0.15, k * r * 1.3 - r * 0.12, -r * 0.6, k * r * 1.25); ctx.stroke(); } ctx.restore();
      ctx.strokeStyle = '#0b1120'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r * 0.42, -r * 0.3); ctx.bezierCurveTo(r * 0.85, -r * 0.42, r * 0.85, r * 0.02, r * 0.62, r * 0.02); ctx.bezierCurveTo(r * 0.45, r * 0.02, r * 0.5, -r * 0.2, r * 0.66, -r * 0.16); ctx.stroke(); ctx.lineCap = 'butt';   // el rizo en forma de S
    },
    face(g) { heyes(g.r, g.o, '#1d4ed8', 2.3, 0.62, 0.28); } },
  paladin: { head: '#9ca3af', suit: '#6b7280', line: '#a16207', fist: '#6b7280',   // armadura enorme plateada y dorada, casco con cresta de león y martillo cohete
    back(g) { const r = g.r; hrect(-r * 1.15, -r * 0.75, r * 0.7, r * 1.5, '#4b5563', '#1f2937', 1.5, 4); for (const s2 of [-1, 1]) hcirc(-r * 0.95, s2 * r * 0.45, 4, '#1f2937', '#fbbf24', 1.2); },
    weapon(g) { const sw2 = g.o.swinging; ctx.save(); ctx.rotate(sw2 ? (g.swing || 1) * -0.9 : 0.75); hrect(6, -2.5, 40, 5, '#57534e', '#1c1917', 1); hrect(36, -12, 20, 24, '#9ca3af', '#374151', 1.8, 3); hrect(38, -12, 5, 24, '#fbbf24'); hrect(50, -9, 7, 18, '#4b5563'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(58, 0, 3, 'rgba(56,189,248,.8)'); ctx.restore(); ctx.restore();
      for (const s2 of [-1, 1]) hhand(10, s2 * g.r * 0.6, '#6b7280', '#1f2937', 5.5); },
    top(g) { const r = g.r; for (const s2 of [-1, 1]) { hell(-2, s2 * r * 1.05, r * 0.62, r * 0.48, 0, '#9ca3af', '#374151', 2); hell(-2, s2 * r * 1.05, r * 0.42, r * 0.3, 0, '#d1d5db'); hcirc(-2, s2 * r * 1.05, 2.5, '#fbbf24'); }   // hombreras enormes
      hpoly([[r * 0.95, -3], [-r * 0.6, -r * 0.35], [-r * 1.0, 0], [-r * 0.6, r * 0.35], [r * 0.95, 3]], '#fbbf24', '#a16207', 1);   // cresta dorada
      for (let k = 0; k < 4; k++) hpoly([[-r * 0.2 - k * 5, -4], [-r * 0.5 - k * 5, -7], [-r * 0.4 - k * 5, 0], [-r * 0.5 - k * 5, 7], [-r * 0.2 - k * 5, 4]], '#e5e7eb', '#9ca3af', 0.6); },
    face(g) { const r = g.r; hpoly([[r * 0.35, -r * 0.6], [r * 0.95, -r * 0.25], [r * 0.95, r * 0.25], [r * 0.35, r * 0.6]], '#6b7280', '#374151', 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hrect(r * 0.55, -r * 0.45, 2.5, r * 0.9, 'rgba(56,189,248,.85)'); ctx.restore(); hrect(r * 0.75, -1, r * 0.2, 2, '#fbbf24'); } },
  cibernetico: { head: SKIN.medio, suit: '#facc15', line: '#111827', fist: SKIN.medio,   // chaqueta amarilla con cuello negro, pelo rapado con cresta y columna implantada que brilla
    back(g) { const r = g.r, on = g.o.sande; for (let k = 0; k < 5; k++) { const x = -r * 0.95 - k * 4; hrect(x - 2, -3.5, 4, 7, '#6b7280', '#1f2937', 0.8, 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(x, 0, 2, on ? `hsl(${(g.t * 400 + k * 60) % 360},90%,60%)` : '#4ade80'); ctx.restore(); } },
    weapon(g) { const b = g.rc * 3; hrect(8 - b, 2, 22, 6, '#374151', '#111', 1, 1); hrect(14 - b, 8, 4, 6, '#1f2937'); hrect(4, 3, 6, 4, '#111827'); hhand(10 - b, 6, SKIN.medio); hhand(22 - b, 4, SKIN.medio); for (const s2 of [-1, 1]) hrect(-4, s2 * g.r * 0.95 - 1.5, 9, 3, '#0d9488'); },
    top(g) { const r = g.r; hair(r, '#52525b', 1.25); hell(-r * 0.2, 0, r * 0.75, r * 0.32, 0, '#0b0d10'); hpoly([[r * 0.3, -r * 0.3], [r * 0.75, -r * 0.05], [r * 0.3, r * 0.15]], '#0b0d10'); hrect(-r * 0.9, -r * 1.02, r * 1.0, 3, '#111827'); hrect(-r * 0.9, r * 1.02 - 3, r * 1.0, 3, '#111827'); },
    face(g) { const r = g.r; heyes(r, g.o, '#14532d', 2, 0.58, 0.3); ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 0.9; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.5, s2 * r * 0.45); ctx.lineTo(r * 0.72, s2 * r * 0.5); ctx.stroke(); } } },
});
function gomaBrazo(g, x0, y0, cx, cy, x1, y1, w, sz, col, manga, f, ext) {   // brazo de goma con volumen: ancho en el hombro y la muñeca, fino en medio, con pliegues que corren hacia el puño
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 4) return; const n = Math.max(10, Math.min(34, Math.round(L / 13))), A = [], B = [], C = [], fin = 1 - 0.3 * ext;
  for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u, x = v * v * x0 + 2 * v * u * cx + u * u * x1, y = v * v * y0 + 2 * v * u * cy + u * u * y1, dx = 2 * v * (cx - x0) + 2 * u * (x1 - cx), dy = 2 * v * (cy - y0) + 2 * u * (y1 - cy), h = Math.hypot(dx, dy) || 1, nx = -dy / h, ny = dx / h;
    const e = w * (fin + (1.35 - fin) * Math.pow(1 - u, 3) + Math.max(0, sz * 0.62 / w - fin) * Math.pow(u, 5)) * (1 + 0.07 * Math.sin(u * L * 0.09 - f * 26)); A.push([x + nx * e, y + ny * e]); B.push([x - nx * e, y - ny * e]); C.push([x, y, nx, ny, e]); }
  const cinta = (k0, k1) => { g.beginPath(); C.forEach(([x, y, nx, ny, e], i) => { const X = x + nx * e * k0, Y = y + ny * e * k0; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); for (let i = n; i >= 0; i--) { const [x, y, nx, ny, e] = C[i]; g.lineTo(x + nx * e * k1, y + ny * e * k1); } g.closePath(); };
  const sy = C[0][3] >= 0 ? 1 : -1; g.save(); g.lineJoin = 'round'; g.save(); g.translate(5, 8); g.globalAlpha *= 0.26; g.fillStyle = '#140a06'; cinta(1, -1); g.fill(); g.restore();
  cinta(1, -1); g.strokeStyle = shadeColor(col, -0.72); g.lineWidth = 3; g.stroke(); g.fillStyle = col; g.fill();
  cinta(sy, sy * 0.28); g.fillStyle = shadeColor(col, -0.32); g.globalAlpha *= 0.75; g.fill(); cinta(sy, sy * 0.68); g.fillStyle = shadeColor(col, -0.5); g.globalAlpha *= 0.7; g.fill(); g.globalAlpha /= 0.525;
  cinta(-sy * 0.42, -sy * 0.78); g.fillStyle = shadeColor(col, 0.55); g.globalAlpha *= 0.85; g.fill(); g.globalAlpha /= 0.85;
  g.strokeStyle = shadeColor(col, -0.55); g.lineCap = 'round'; const P0 = 34, off = (f * 210) % P0;   // pliegues de la piel al estirarse
  for (let s = 18 + off; s < L - sz * 0.8; s += P0) { const i = Math.min(n - 1, Math.floor(s / L * n)), q = s / L * n - i, a = C[i], b = C[i + 1], x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q, e = a[4] * 0.92, tx = -a[3], ty = a[2]; g.globalAlpha *= 0.34; g.lineWidth = Math.max(1, w * 0.13); g.beginPath(); g.moveTo(x + a[2] * e * sy, y + a[3] * e * sy); g.quadraticCurveTo(x - tx * w * 0.5, y - ty * w * 0.5, x - a[2] * e * 0.1 * sy, y - a[3] * e * 0.1 * sy); g.stroke(); g.globalAlpha /= 0.34; }
  if (manga) { const m = Math.max(1, Math.min(n, Math.round(n * Math.min(0.3, 14 / L)))), a = Math.atan2(C[m][1] - y0, C[m][0] - x0); g.translate(x0, y0); g.rotate(a); const e = Math.min(w * 1.55, w * 0.8 + 6); const mg = () => { g.beginPath(); g.moveTo(0, -e * 0.92); g.bezierCurveTo(-e * 1.15, -e * 0.9, -e * 1.15, e * 0.9, 0, e * 0.92); g.quadraticCurveTo(8, e * 1.12, 13, e * 0.98); g.quadraticCurveTo(18, 0, 13, -e * 0.98); g.quadraticCurveTo(8, -e * 1.12, 0, -e * 0.92); g.closePath(); }; mg(); g.fillStyle = manga; g.fill(); g.save(); g.clip(); g.fillStyle = shadeColor(manga, -0.34); g.beginPath(); g.ellipse(2, e * 0.95 * (Math.cos(a) >= 0 ? 1 : -1), 22, e * 0.72, 0, 0, TAU); g.fill(); g.fillStyle = shadeColor(manga, 0.35); g.globalAlpha *= 0.7; g.beginPath(); g.ellipse(1, -e * 0.55 * (Math.cos(a) >= 0 ? 1 : -1), 8, e * 0.2, 0, 0, TAU); g.fill(); g.globalAlpha /= 0.7; g.strokeStyle = shadeColor(manga, -0.5); g.lineWidth = 1.6; g.beginPath(); g.moveTo(9.5, -e * 1.1); g.quadraticCurveTo(14, 0, 9.5, e * 1.1); g.stroke(); g.restore(); mg(); g.strokeStyle = shadeColor(manga, -0.6); g.lineWidth = 2; g.stroke(); }   // manga con hombro redondo, sombra y dobladillo
  g.restore();
}
function fistColor(c) { const H = HEROES[c.hero || c.id]; if (H && H.fist) return H.fist; return { elastico: SKIN.claro, guerrero: SKIN.claro, boxeador: SKIN.claro, prodigio: SKIN.claro, paragon: '#f8fafc', hermano: SKIN.medio, karateka: '#7f1d1d', anima: '#7e22ce', verdugo: '#4d7c0f', espartano: '#e5e7eb', titan: '#1e3a8a', triplet: '#a16207' }[c.id] || SKIN.claro; }
const r0 = g => g.r;
function shade(hex, f) {   // aclara (+) u oscurece (-) un color #rrggbb
  if (!hex || hex[0] !== '#' || hex.length !== 7) return hex;
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
const HO_PERFIL = [[-1.98, 0.1], [-1.8, 0.46], [-1.4, 0.74], [-0.85, 0.69], [-0.2, 0.6], [0.45, 0.67], [0.95, 0.6], [1.4, 0.47], [1.8, 0.4], [2.12, 0.46], [2.45, 0.43], [2.8, 0.27], [3.05, 0.27], [3.2, 0.12]];   // media anchura de la grupa al hocico
setTimeout(() => artGet('galope'), 0);   // se pide al arrancar: los retratos del menú lo usan
function drawCaballo(g, n) {   // caballo modelado (`arte/monturas.py galope`): fila 0/1 al galope, 2/3 parado; la silla queda bajo el jinete
  const im = artGet('galope'); if (!im) return false; const on = g.o.moving, t = g.t, W = im.naturalWidth / 8, H = im.naturalHeight / 4, k = g.r * 0.0385, f = on ? Math.floor(t * 14 / TAU * 8) & 7 : clamp(Math.round(3.5 + 3.4 * Math.sin(t * 0.7) * Math.abs(Math.sin(t * 0.31 + n))), 0, 7), z = on ? 1 : 1 + 0.008 * Math.sin(t * 2.2);
  ctx.save(); ctx.translate(g.r * 0.06, 0); ctx.scale(k * z, k * z * 1.14); ctx.drawImage(im, f * W, (n + (on ? 0 : 2)) * H, W, H, -101, -56, 208, 112); ctx.restore(); return true;
}
function drawHorse(g, col, mane, hoof) {   // caballo visto desde arriba, debajo del jinete: una sola silueta con grupa, cruz, cuello y cabeza; la crin y la cola, por mechones
  const r = g.r, on = g.o.moving ? 1 : 0, t = g.t, mv = Math.sin(t * 14) * on, [lx, ly] = fqLuz(g), os = gzMix(col, '#140a06', 0.55), so = gzMix(col, '#140a06', 0.3), cl = gzMix(col, '#fff2d8', 0.34), cab = Math.sin(t * 7) * 0.05 * on + Math.sin(t * 1.3) * 0.03 * (1 - on), lin = gzMix(col, '#0c0503', 0.82);
  ctx.save(); ctx.scale(r, r); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const [x, s, ph] of [[0.85, 1, 0], [0.85, -1, 0.9], [-1.35, 1, 2.6], [-1.35, -1, 3.5]]) {   // patas: galopan por parejas, casi escondidas bajo el cuerpo
    const w = Math.sin(t * 14 + ph) * on, dx = (x > 0 ? 0.12 : -0.1) + w * 0.52, y0 = s * 0.46, y1 = s * (0.74 + 0.07 * Math.abs(w)), hx = x + dx, a = Math.atan2(y1 - y0, dx || 0.01) * 0.4;
    for (const [q, c] of [[0.36, lin], [0.25, so]]) { ctx.strokeStyle = c; ctx.lineWidth = q; ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x + dx * 0.4, y1, hx, y1); ctx.stroke(); }
    ctx.save(); ctx.translate(hx, y1); ctx.rotate(a * s); hell(0.05, 0, 0.17, 0.13, 0, hoof, lin, 0.05); ctx.restore();
  }
  for (let k = 0; k < 5; k++) {   // cola: cinco mechones que ondean y se abren
    const q = (k - 2) * 0.06, L = 1.0 + 0.2 * srnd(k, 851), w = p => Math.sin(t * (3 + 5 * on) - p * 2.4 + k * 0.5) * 0.13 * p, w0 = 0.1, X = p => -1.86 - L * p, Y = p => q * (1 + 1.5 * p) + w(p); ctx.beginPath(); ctx.moveTo(X(0), Y(0) - w0); ctx.bezierCurveTo(X(0.35), Y(0.35) - w0 * 1.7, X(0.7), Y(0.7) - w0, X(1), Y(1)); ctx.bezierCurveTo(X(0.7), Y(0.7) + w0, X(0.35), Y(0.35) + w0 * 1.7, X(0), Y(0) + w0); ctx.closePath(); ctx.strokeStyle = lin; ctx.lineWidth = 0.09; ctx.stroke(); ctx.fillStyle = k % 2 ? gzMix(mane, '#ffe9c8', 0.28) : mane; ctx.fill();
  }
  const pt = (x, y) => { const k = clamp((x - 1) / 2.3, 0, 1); return [x, y + cab * k * k * 6]; }, sil = () => { const P = [...HO_PERFIL.map(([x, h]) => pt(x, -h)), ...HO_PERFIL.slice().reverse().map(([x, h]) => pt(x, h))], n = P.length; ctx.beginPath(); ctx.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2); for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } ctx.closePath(); };
  for (const s of [-1, 1]) { const e = pt(1.86, s * 0.22), f = pt(1.62, s * 0.6), h = pt(2.1, s * 0.38); hpoly([e, f, h], so, lin, 0.07); }   // orejas
  sil(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = lin; ctx.lineWidth = 0.1; ctx.stroke(); ctx.save(); ctx.clip();
  for (const [x, y, a, b, k] of [[-1.3, 0, 0.75, 0.75, 1], [0.6, 0, 0.8, 0.66, 0.9], [2.35, cab * 3, 0.75, 0.32, 0.9]]) { const cx = x + lx * a * 0.3, cy = y + ly * b * 0.45, G = ctx.createRadialGradient(cx, cy, 0.03, cx, cy, a); G.addColorStop(0, cl); G.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = 0.8 * k; ctx.fillStyle = G; ctx.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); } ctx.globalAlpha = 1;
  { const s = ly > 0 ? -1 : 1; ctx.strokeStyle = 'rgba(20,8,6,.3)'; ctx.lineWidth = 0.34; ctx.beginPath(); HO_PERFIL.forEach(([x, h], i) => { const p = pt(x, s * h); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke(); }   // costado en sombra
  { const p = pt(3.1, 0); hell(p[0], p[1], 0.3, 0.32, 0, os); for (const s of [-1, 1]) { const q = pt(3.06, s * 0.12); hell(q[0], q[1], 0.05, 0.035, 0, '#0a0403'); } const e = pt(2.3, 0); hpoly([[e[0] - 0.2, e[1]], [e[0], e[1] - 0.1], [e[0] + 0.5, e[1]], [e[0], e[1] + 0.1]], '#fff6e4'); }   // hocico y lucero
  ctx.restore();
  for (const s of [-1, 1]) { const q = pt(2.32, s * 0.33); hell(q[0], q[1], 0.1, 0.075, 0, '#120805'); hcirc(q[0] + 0.02, q[1] - 0.02, 0.022, '#ffffff'); }
  for (let i = 0; i < 8; i++) {   // crin: mechones que caen a un lado del cuello, con su cara clara
    const x = 2.14 - i * 0.17, s = 1, p = pt(x, -0.04), sw = Math.sin(t * (4 + 4 * on) + i) * 0.04, L = (i ? 0.27 : 0.2) + 0.08 * srnd(i, 853), tx = p[0] - L * 0.75, ty = p[1] + s * L * 0.8 + sw, m = [p[0] - 0.04, p[1] + s * 0.14];
    ctx.beginPath(); ctx.moveTo(p[0] + 0.1, p[1] - 0.03 * s); ctx.quadraticCurveTo(m[0] + 0.12, m[1], tx, ty); ctx.quadraticCurveTo(m[0] - 0.14, m[1] - s * 0.06, p[0] - 0.12, p[1] - 0.05 * s); ctx.closePath(); ctx.strokeStyle = lin; ctx.lineWidth = 0.07; ctx.stroke(); ctx.fillStyle = mane; ctx.fill(); ctx.beginPath(); ctx.moveTo(p[0] + 0.1, p[1] - 0.03 * s); ctx.quadraticCurveTo(m[0] + 0.12, m[1], tx, ty); ctx.quadraticCurveTo(m[0], m[1] - s * 0.03, p[0] + 0.1, p[1] - 0.03 * s); ctx.fillStyle = gzMix(mane, '#ffe9c8', 0.34); ctx.fill();
  }
  { const a = pt(2.78, 0), b = pt(2.08, 0); ctx.strokeStyle = '#2a1008'; ctx.lineWidth = 0.075; ctx.beginPath(); ctx.moveTo(a[0], a[1] - 0.27); ctx.lineTo(a[0], a[1] + 0.27); ctx.moveTo(b[0], b[1] - 0.44); ctx.lineTo(b[0], b[1] + 0.44); for (const s of [-1, 1]) { ctx.moveTo(a[0], a[1] + s * 0.27); ctx.lineTo(b[0], b[1] + s * 0.43); ctx.quadraticCurveTo(1.5, s * 0.6 + cab, 0.62, s * 0.3); } ctx.stroke(); for (const s of [-1, 1]) hcirc(a[0], a[1] + s * 0.28, 0.06, '#f2c64a', '#4a2a06', 0.02); }   // cabezada y riendas
  hrect(-1.02, -0.8, 1.36, 1.6, '#9c2f2a', '#3a0b0a', 0.09, 0.22); ctx.strokeStyle = '#f0c766'; ctx.lineWidth = 0.05; ctx.strokeRect(-0.93, -0.71, 1.18, 1.42); hell(-0.35, 0, 0.62, 0.56, 0, '#7a3a1a', '#2a0f06', 0.08); hell(-0.5, -0.12, 0.3, 0.2, 0, 'rgba(255,220,170,.28)');   // manta y silla
  ctx.restore();
}
function drawTusk(g) {   // el espíritu Tusk flotando al lado: crece con cada acto
  const act = g.o.act || 1, r = g.r, t = g.t, inf = g.o.inf4;
  if (!g.o.act && g.c.id !== 'tusk') return;
  const sc = [0, 0.45, 0.6, 0.8, 1.15][inf ? 4 : act], ox = -r * 0.4, oy = -r * (1.7 + sc * 0.6) + Math.sin(t * 3) * 2;
  ctx.save(); ctx.translate(ox, oy); ctx.scale(sc, sc); ctx.globalAlpha *= 0.92;
  if (act >= 4 || inf) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(0, 0, r * 1.6, 'rgba(253,224,71,.25)'); ctx.restore(); }
  if (act >= 3) for (const s2 of [-1, 1]) { hell(r * 0.2, s2 * r * 0.95, r * 0.5, r * 0.32, 0, '#f9a8d4', '#9d174d', 1.5); hcirc(r * 0.75, s2 * r * 0.9, r * 0.28, '#fbcfe8', '#9d174d', 1.2); }   // brazos
  if (act === 2) { ctx.strokeStyle = '#f9a8d4'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-r * 0.6, 0); ctx.quadraticCurveTo(-r * 1.4, Math.sin(t * 5) * 6, -r * 1.8, 0); ctx.stroke(); }
  hcirc(0, 0, r, act >= 4 || inf ? '#f0abfc' : '#f9a8d4', '#9d174d', 2);
  ctx.fillStyle = act >= 4 || inf ? '#fde047' : '#fdf2f8'; for (const [sx, sy] of [[-r * 0.3, -r * 0.4], [-r * 0.45, r * 0.35], [r * 0.05, r * 0.55]]) { ctx.save(); ctx.translate(sx, sy); ctx.beginPath(); for (let k = 0; k < 10; k++) { const aa = k * Math.PI / 5, rr = k % 2 ? r * 0.09 : r * 0.22; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }   // estrellas
  for (const s2 of [-1, 1]) { hcirc(r * 0.45, s2 * r * 0.35, r * (act === 1 ? 0.28 : 0.2), '#fff', '#831843', 1); hcirc(r * 0.52, s2 * r * 0.35, r * 0.1, '#111'); }
  if (act >= 3) hrect(r * 0.7, -r * 0.35, r * 0.15, r * 0.7, '#831843');
  ctx.restore();
}
function drawHero(c, x, y, a, o) {
  const H = HEROES[c.hero || c.id], r = c.r, hurt = o.hurtFlash > 0;
  FN_ANG = a; const g = { c, r, a, t: o.t || 0, rc: o.recoil || 0, o, swing: o.swing || 1 };
  const V = vdPose(o), stp = V.S ? vdOnda(V) : Math.sin(V.ph), breath = Math.sin(g.t * 2.6) * (1 - V.m);   // postura del cuerpo (131-vida.js)
  g.V = V; if (H.cuerpo) { const al = ctx.globalAlpha; if (o.blink) ctx.globalAlpha = al * 0.72; ctx.save(); ctx.translate(x, y); ctx.rotate(a); if (o.tend !== 2) H.cuerpo(g, V); else if (H.suelta) H.suelta(g); ctx.restore(); ctx.globalAlpha = al; return; }   // fichas por piezas que se dibujan enteras (164 y 165)
  y -= Math.abs(stp) * 1.7 * V.m * (V.S && (V.S.hop || !V.pie) ? 0 : 1 - V.h);   // pequeño rebote en cada paso
  if (o.tend === 2) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); HAND_BUSY = 2; if (c.kind === 'strum') drawGuitar(0, 0, 0, 0); else if (H.weapon) H.weapon(g); HAND_BUSY = 0; ctx.restore(); return; }   // solo el arma, la que se le escapa al caer (158-caida.js)
  const a0 = ctx.globalAlpha, fade = o.blink ? 0.72 : 1;
  ctx.globalAlpha = a0 * fade;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  const gold = o.superForm;
  if (gold) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 2.4); gl.addColorStop(0, 'rgba(253,224,71,.55)'); gl.addColorStop(1, 'rgba(253,224,71,0)'); ctx.fillStyle = gl; circle(0, 0, r * 2.4); ctx.fill(); ctx.restore(); }
  if (V.h > 0.05 && V.pie) {   // en vuelo las piernas, debajo de la capa, van detrás, juntas y con un vaivén pequeño
    const ft = Math.atan2(V.fy, V.fx), cf = Math.cos(ft), sf = Math.sin(ft); for (const s of [-1, 1]) { const L = r * (0.62 + 0.42 * V.h) + Math.sin(g.t * 3.1 + s) * 0.8, l = s * r * 0.27; hell(-cf * L - sf * l, -sf * L + cf * l, r * 0.46, r * 0.23, ft, shade(H.suit, -0.32), 'rgba(0,0,0,.55)', 1.2); } }
  if (H.back) { ctx.save(); ctx.rotate(V.cl); ctx.scale(1 + V.run * 0.1 * Math.max(0, V.fx), 1 - V.run * 0.05); if (gold && !H.gold) ctx.filter = 'hue-rotate(190deg) saturate(1.6) brightness(1.5)'; H.back(g); ctx.filter = 'none'; ctx.restore(); }   // la capa o la cola se queda atrás al girar
  if (V.m * V.pie * (1 - V.h) > 0.06) {   // pies: van en la dirección en la que andas; el que se levanta avanza y se ve más grande
    const ft = Math.atan2(V.fy, V.fx), back = Math.abs(ft) > 1.75 ? ft + Math.PI : ft;
    for (const s of [-1, 1]) { const e = V.S && V.S.dos ? 1 : s, st = stp * e, up = Math.max(0, Math.cos(V.ph) * e) * V.m, d = st * r * 0.95 * V.m * V.pie, q = 1 + up * 0.14; hell(V.fx * d - r * 0.08, s * r * 0.4 + V.fy * d, r * 0.37 * q, r * 0.25 * q, back, shade(H.suit, -0.35 + up * 0.12), 'rgba(0,0,0,.55)', 1.2); }
  }
  ctx.save(); ctx.rotate(V.sh + V.tw * V.k * 0.38);   // hombros: braceo al andar, respiración, y giro en el golpe
  for (const s of [-1, 1]) { const q = 1 + breath * 0.035; hell(-3 - stp * s * r * 0.17 * V.m * V.br, s * r * (0.9 + breath * 0.018), r * 0.48 * q, r * 0.4 * q, 0, hurt ? '#fca5a5' : gold && !H.gold ? '#facc15' : H.suit, H.line, 2); if (H.pad && !hurt) H.pad(g, s); }
  ctx.restore();
  ctx.save(); ctx.translate(-Math.abs(stp) * 0.7 * V.m + breath * 0.5, stp * 1.1 * V.m);   // las manos acompañan el paso
  HAND_BUSY = fnBusy(o.pl); HH_V = V.mk > 0.01 && V.pl ? V : null; HH_R = r;
  if (o.tend) { }   // tendido: las manos y el arma van aparte
  else if (c.kind === 'strum') { ctx.restore(); ctx.restore(); drawGuitar(x, y, a, g.rc); ctx.save(); ctx.save(); ctx.translate(x, y); ctx.rotate(a); hhand(8, -r * 0.6, SKIN.claro); hhand(18, 7, SKIN.claro); }
  else if (H.weapon && !(o.pl && o.pl.anim && o.pl.anim.k === 'slash' && c.id === 'kai' && artGet('fx-filos')) && !(o.pl && o.pl.anim && o.pl.anim.k === 'slam' && SLAM_W[c.id] && SLAM_W[c.id] !== 'fist')) {   // durante el martillazo el arma está en la mano levantada
    const hs = o.big && o.pl ? heldSwingRot(o.pl) : null;   // el arma de la mano barre con el golpe
    if (hs && hs.no) { } else if (hs) { ctx.save(); ctx.rotate(hs.rot); if (hs.av) ctx.translate(hs.av, 0); ctx.scale(hs.sc, hs.sc); FN_HS = hs; H.weapon(g); FN_HS = null; ctx.restore(); } else H.weapon(g);
  }
  HAND_BUSY = 0; HH_V = null; ctx.restore(); ctx.restore();
  // cabeza con volumen (la luz viene siempre de arriba a la izquierda)
  const hs = H.hs || 1, rh = r * hs;   // H.hs < 1: cabeza algo más pequeña para que se vean el traje y los hombros
  if (!H.sinBola) { hcirc(x, y, rh, hurt ? '#fca5a5' : gold && !H.gold ? '#facc15' : H.head);
    shadeBall(x, y, rh);
    ctx.lineWidth = 2.5; ctx.strokeStyle = H.line; efCirc(ctx, x, y, rh); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); if (hs !== 1) ctx.scale(hs, hs);
  if (H.top) { if (gold && !H.gold) ctx.filter = 'hue-rotate(190deg) saturate(1.6) brightness(1.5)'; H.top(g); ctx.filter = 'none'; }
  if (H.face !== false) { if (H.face) H.face(g); else heyes(r, o); }
  ctx.restore();
  ctx.globalAlpha = a0;
}
// luz y sombra encima de un cuerpo redondo: brillo arriba a la izquierda, sombra abajo a la derecha y contorno
function volume(x, y, R, rim) {
  const g = ctx.createRadialGradient(x - R * 0.38, y - R * 0.42, R * 0.08, x, y, R * 1.02);
  g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(0.75, 'rgba(0,0,0,.06)'); g.addColorStop(1, 'rgba(0,0,0,.34)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
  if (rim) { ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1.6; ctx.stroke(); }
}
const VIS_SCALE = 1.2;   // los personajes se dibujan un poco más grandes de lo que mide su cuerpo real
// contorno de luz del personaje cuando lo rodean o lo tapa el humo: su propia silueta, engordada y hueca (nada de círculos)
const SI = { k: 0, t: -1, hum: 0, a: null, b: null, c: null, d: null, on: 0 }, SI_L = 190;
function siMide() {   // 0 = se ve de sobra; 1 = rodeado del todo
  if (SI.t === game.t) return SI.k; const dt = clamp(game.t - SI.t, 0, 0.1); SI.t = game.t; SI.on = 0; if (game.lobby || P.dead) return SI.k = 0;
  let n = 0; for (const e of enemies) if (!e.dead) { const d = Math.hypot(e.x - P.x, e.y - P.y) - e.r; if (d < 95) n += e.r > 30 ? 2 : 1; }
  SI.hum = SI.luz = 0; for (const E of efB) { const u = (game.t - E.t0) / 0.7; if (u >= 0 && u < 1 && Math.hypot(E.x - P.x, E.y - P.y) < E.R * 0.95) { SI.hum = 1; if (E.R > 130) SI.luz = Math.max(SI.luz, 0.92 * clamp((0.62 - u) / 0.3, 0, 1)); } } for (const E of efAs) { const t = game.t - E.t0; if (t >= 0 && t < 1.25 && Math.hypot(E.x - P.x, E.y - P.y) < E.R * 1.15) { SI.hum = 1; SI.luz = Math.max(SI.luz, 0.92 * clamp((1.25 - t) / 0.4, 0, 1)); } }   // luz: con un estallido grande encima, el propio héroe se repasa entero, no solo su filo
  if (n >= 4) { SI.hum = 1; SI.luz = Math.max(SI.luz, 0.8 * clamp((n - 3) / 3, 0, 1)); }   // rodeado: el héroe se repasa por encima de sus propios destellos
  const q = Math.max(clamp((n - 2) / 4, 0, 1), SI.hum * 0.4);   // sin horda encima, el repaso tras una explosión es solo un filo: entero parecía una pegatina
  if (SI.luz && n < 3) return SI.k = Math.max(SI.k, 0.34); if (SI.luz) return SI.k = Math.max(SI.k, 0.8); return SI.k += (q - SI.k) * (1 - Math.exp(-dt * (q > SI.k ? 9 : 3)));
}
function siContorno(c, AV, x, y) {
  const q = OPT.fx === 'bajo' ? 1 : 1.5, N = Math.ceil(SI_L * q), o = AV[3], z = o.scale || 1; if (z > 1.5) return;   // de gigante no hace falta
  if (!SI.a || SI.a.width !== N) for (const k of 'abcd') { SI[k] = document.createElement('canvas'); SI[k].width = SI[k].height = N; }
  const A = SI.a.getContext('2d'), B = SI.b.getContext('2d'), H = SI_L / 2; A.setTransform(1, 0, 0, 1, 0, 0); A.globalCompositeOperation = 'source-over'; A.globalAlpha = 1; A.clearRect(0, 0, N, N); A.setTransform(q, 0, 0, q, 0, 0);
  withCtx(A, () => { ctx.save(); try { drawAvatar(c, H + AV[0] - x, H + AV[1] - y, AV[2], Object.assign({}, o, { sinSombra: true })); } catch (e) { } ctx.restore(); });
  if (SI.hum) { if (!SI.e || SI.e.width !== N) { SI.e = document.createElement('canvas'); SI.e.width = SI.e.height = N; } const E = SI.e.getContext('2d'); E.clearRect(0, 0, N, N); E.drawImage(SI.a, 0, 0); }
  A.setTransform(1, 0, 0, 1, 0, 0); A.globalAlpha = 1; A.globalCompositeOperation = 'source-in'; A.fillStyle = '#fffbe9'; A.fillRect(0, 0, N, N);
  const C = SI.c.getContext('2d'), D = SI.d.getContext('2d'), ro = (G, im, r, n, a0) => { for (let i = 0; i < n; i++) G.drawImage(im, Math.cos(a0 + i * TAU / n) * r * q, Math.sin(a0 + i * TAU / n) * r * q); };
  C.clearRect(0, 0, N, N); ro(C, SI.a, 1.85, 4, 0); D.clearRect(0, 0, N, N); ro(D, SI.c, 1.85, 4, TAU / 8);   // se ensancha en dos pasos cortos y el borde de fuera parte de lo ya ensanchado: 15 copias en vez de 24
  B.globalCompositeOperation = 'source-over'; B.clearRect(0, 0, N, N); ro(B, SI.d, 2.8, 6, 0); B.globalCompositeOperation = 'source-in'; B.fillStyle = shade(efHondo(efTono(c.color)), -0.45); B.fillRect(0, 0, N, N); B.globalCompositeOperation = 'source-over'; B.drawImage(SI.d, 0, 0); B.globalCompositeOperation = 'destination-out'; B.drawImage(SI.a, 0, 0); SI.on = 1;   // filo claro y, por fuera, otro oscuro de su color: como una pegatina, se lee sobre cualquier montón
  ctx.save(); ctx.globalAlpha *= SI.k * 0.7; ctx.drawImage(cdSoft('6,8,18'), x - 58, y - 56, 116, 116); ctx.globalAlpha = Math.min(1, SI.k) * 0.95; ctx.drawImage(SI.b, x - H, y - H, SI_L, SI_L); ctx.restore();
}
function siEncima(cx, cy) { { const I = t3HeDe(me); if (I) { if (SI.k > 0.02 && SI.hum && !me.dead) { ctx.save(); ctx.globalAlpha = Math.max(SI.luz, Math.min(0.8, SI.k * 2)); t3Copia(ctx, I, me.x - cx, me.y - cy + I.pies); ctx.restore(); } return; } }   // el humo pinta después: el contorno se repasa por encima
  if (!SI.on || !SI.hum || me.dead) return; ctx.save(); if (SI.e) { ctx.globalAlpha = Math.max(SI.luz, Math.min(0.8, SI.k * 2)); ctx.drawImage(SI.e, me.x - cx - SI_L / 2, me.y - cy - SI_L / 2, SI_L, SI_L); } ctx.globalAlpha = SI.k * (SI.luz ? 0.5 : 0.7); ctx.drawImage(SI.b, me.x - cx - SI_L / 2, me.y - cy - SI_L / 2, SI_L, SI_L); ctx.restore();
}
function drawAvatar(c, x, y, a, o) {
  o = o || {}; if (T3.on && t3Avatar(c, x, y, a, o)) return;   // 174-tresd-heroes.js
  const big = o.big && c.id !== 'kaiju' && c.id !== 'pilota';
  const HF = c.skin ? null : HEROES[c.id]; let alto = 0; if (big && o.pl && o.pl._vd && !o.preview && !o.tend) { alto = vdAlto(o.pl._vd, o.t || 0); a += vdGiro(o.pl._vd); if (HF && HF.alto) alto += HF.alto(o.pl); }
  if (big && o.sinSombra) { o.scale = (o.scale || 1) * VIS_SCALE; o.noShadow = true; }
  else if (big) { o.scale = (o.scale || 1) * VIS_SCALE; const aire = Math.min(1, alto / 15), R = c.r * o.scale * (1 - 0.3 * aire), sx = x + 4 + alto * 0.55, sy = y + R * 0.7 + alto * 0.55, sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, R * 1.5);   // cuanto más alto va, más pequeña y apartada queda la sombra
    sg.addColorStop(0, `rgba(0,0,0,${0.4 + 0.12 * aire})`); if (aire > 0.2) sg.addColorStop(0.5, `rgba(0,0,0,${0.34 * aire})`); sg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.translate(sx, sy); ctx.scale(1, 0.5 + 0.16 * aire); ctx.translate(-sx, -sy); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, R * 1.5, 0, TAU); ctx.fill(); ctx.restore(); o.noShadow = true; }
  if (big) {   // respira en reposo; al andar no cambia de tamaño (lo pidió el usuario)
    const t = o.t || 0; { const V = vdPose(o); o.scale *= 1 + 0.018 * (1 - V.m) * Math.sin(t * 2.6); } y -= alto;
    const R = c.r * o.scale;   // halo oscuro: separa al personaje del suelo
    if (!(HF && HF.cuerpo)) { ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.arc(x, y, R + 2.6, 0, TAU); ctx.fill(); }
    if (o.moving && o.pl && alto < 4 && c.id !== 'umbrarca' && OPT.fx !== 'bajo' && Math.random() < 0.18 && particles.length < 500) particles.push({ x: o.pl.x - Math.cos(a) * c.r + rand(-5, 5), y: o.pl.y - Math.sin(a) * c.r + c.r * 0.5, vx: rand(-20, 20), vy: rand(-25, -5), t: 0, life: 0.4, color: 'rgba(214,211,209,.5)', size: rand(3, 5) });
  }
  if (HF && HF.bajo) { ctx.save(); ctx.translate(x, y); ctx.scale(o.scale || 1, o.scale || 1); HF.bajo(c.r, a, o, alto); ctx.restore(); }   // lo que asoma fuera del recuadro que se esculpe (el bastón del Rey)
  if (!(HF && HF.sinVo) && !(o.pl && o.pl.megaMech > 0) && !(o.big && !big) && voFicha(x, y, c.r * (o.scale || 1), () => drawAvatarRaw(c, x, y, a, o))) return;   // figura con volumen (151-volumen.js)
  drawAvatarRaw(c, x, y, a, o);
  if (big && !(o.pl && (o.pl.megaMech > 0)) && !(HEROES[c.hero || c.id] || {}).sinBola) {
    const R = c.r * o.scale * 0.98; volume(x, y, R, false);
  }
}
function drawAvatarRaw(c, x, y, a, o) {
  o = o || {};
  if (!o.noShadow && c.id !== 'pilota' && c.id !== 'kaiju') {   // sombra en el suelo
    const r = c.r * (o.scale || 1), lift = o.moving ? Math.abs(Math.sin((o.t || 0) * 12)) * 2 : 0;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 3, y + r * 0.62 + 2, r * (1.05 - lift * 0.03), r * 0.5, 0, 0, TAU); ctx.fill();
  }
  const t = o.t || 0, recoil = o.recoil || 0;
  if (o.scale && o.scale !== 1) { ctx.save(); ctx.translate(x, y); ctx.scale(o.scale, o.scale); x = 0; y = 0; }
  const body = c.body || c.color, outline = c.outline || (c.body ? c.color : '#ffffff');
  const back = recoil * 4;
  if (c.skin && skDrawRaw(c, x, y, a, o)) { if (o.scale && o.scale !== 1) ctx.restore(); return; }   // skins con dibujo propio (108-skins.js)
  if (c.id === 'pilota') { drawPilota(c, x, y, a, o); if (o.scale && o.scale !== 1) ctx.restore(); return; }
  if (c.id === 'omni') { drawOmni(c, x, y, a, o); if (o.scale && o.scale !== 1) ctx.restore(); return; }
  if (c.id === 'rayo') { drawCar(c, x, y, a, o); if (o.scale && o.scale !== 1) ctx.restore(); return; }
  if (c.id === 'esponja') { drawSponge(c, x, y, a, o); if (o.scale && o.scale !== 1) ctx.restore(); return; }
  if (c.id === 'come') { drawCome(c, x, y, a, o); if (o.scale && o.scale !== 1) ctx.restore(); return; }
  if (c.id === 'minero') { drawMinero(c, x, y, a, o); if (o.scale && o.scale !== 1) ctx.restore(); return; }
  if (HEROES[c.hero || c.id]) { drawHero(c, x, y, a, o); if (o.scale && o.scale !== 1) ctx.restore(); return; }
  if (c.id === 'kaiju') {   // se dibuja a tamaño base y se agranda según su radio
    const K = (o.scale ? 1 : c.r / 14) * (o.pl && !o.preview ? gzVis(o.pl) : 1);   // Godzilla Earth se dibuja mucho más grande
    ctx.save(); ctx.translate(x, y); ctx.scale(K, K); drawKaiju(Object.assign({}, c, { r: 14 }), 0, 0, a, o); ctx.restore();
    if (o.scale && o.scale !== 1) ctx.restore();
    return;
  }
  // ---- detrás del cuerpo
  if (c.id === 'sombra') {        // capa
    const sway = Math.sin(t * 3) * 0.15;
    ctx.fillStyle = '#0b1120'; ctx.strokeStyle = '#a5b4fc'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a + 1.6) * 13, y + Math.sin(a + 1.6) * 13);
    ctx.lineTo(x + Math.cos(a + Math.PI + 0.5 + sway) * 27, y + Math.sin(a + Math.PI + 0.5 + sway) * 27);
    ctx.lineTo(x + Math.cos(a + Math.PI + sway) * 22, y + Math.sin(a + Math.PI + sway) * 22);
    ctx.lineTo(x + Math.cos(a + Math.PI - 0.5 + sway) * 27, y + Math.sin(a + Math.PI - 0.5 + sway) * 27);
    ctx.lineTo(x + Math.cos(a - 1.6) * 13, y + Math.sin(a - 1.6) * 13);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (c.id === 'centella') {      // orejas largas hacia atrás
    for (const s of [-1, 1]) {
      const ea = a + Math.PI + s * 0.45 + Math.sin(t * 8 + s) * 0.06;
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x + Math.cos(ea) * 17, y + Math.sin(ea) * 17, 11, 4.5, ea, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fda4af'; ctx.beginPath(); ctx.ellipse(x + Math.cos(ea) * 18, y + Math.sin(ea) * 18, 6.5, 2, ea, 0, TAU); ctx.fill();
    }
  }
  if (c.id === 'caballerito') {   // penacho
    const pa = a + Math.PI + Math.sin(t * 4) * 0.2;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.ellipse(x + Math.cos(pa) * 14, y + Math.sin(pa) * 14, 10, 4.5, pa, 0, TAU); ctx.fill();
  }
  if (c.id === 'espina') {        // capucha en punta
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a + 1.7) * 14, y + Math.sin(a + 1.7) * 14);
    ctx.lineTo(x + Math.cos(a + Math.PI) * 26, y + Math.sin(a + Math.PI) * 26);
    ctx.lineTo(x + Math.cos(a - 1.7) * 14, y + Math.sin(a - 1.7) * 14);
    ctx.closePath(); ctx.fill();
  }
  if (c.id === 'mancha') {        // depósito de pintura a la espalda
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = '#0e7490'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-c.r - 7, -8, 12, 16, 4); else ctx.rect(-c.r - 7, -8, 12, 16); ctx.fill();
    ctx.fillStyle = '#22d3ee'; ctx.fillRect(-c.r - 5, -6 + 12 * (1 - (o.paint === undefined ? 1 : o.paint)), 8, 12 * (o.paint === undefined ? 1 : o.paint));
    ctx.restore();
  }
  if (c.id === 'mono') {          // cola enroscada
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    const ta = a + Math.PI;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(ta) * 12, y + Math.sin(ta) * 12);
    ctx.quadraticCurveTo(x + Math.cos(ta + 0.6) * 28, y + Math.sin(ta + 0.6) * 28, x + Math.cos(ta + 0.2 + Math.sin(t * 3) * 0.2) * 24, y + Math.sin(ta + 0.2 + Math.sin(t * 3) * 0.2) * 24);
    ctx.stroke(); ctx.lineCap = 'butt';
  }
  // ---- arma
  if (c.kind === 'strum') drawGuitar(x, y, a, recoil);
  else if (c.kind === 'gun' || c.kind === 'orb') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    if (c.id === 'recluta') {
      ctx.fillStyle = '#374151'; ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 1.2;
      ctx.fillRect(4 - back, -4, 36, 8); ctx.strokeRect(4 - back, -4, 36, 8);
      ctx.fillStyle = '#c2a36b'; ctx.fillRect(2 - back, -4, 10, 8);
      ctx.fillStyle = '#1f2937'; ctx.fillRect(20 - back, 4, 5, 8); ctx.fillRect(14 - back, -7, 12, 3);
    } else if (c.id === 'escopetera') {
      ctx.fillStyle = '#6b7280'; ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 1.5;
      ctx.fillRect(6 - back, -4, 28, 8); ctx.strokeRect(6 - back, -4, 28, 8);
      ctx.fillStyle = '#7c4a1e'; ctx.fillRect(10 - back, -5, 9, 10);
    } else if (c.id === 'mago') {
      ctx.fillStyle = '#8b6b4a'; ctx.fillRect(6 - back, -2.5, 30, 5);
      ctx.fillStyle = c.bullet; circle(38 - back, 0, 6); ctx.fill();
    } else if (c.id === 'mono') {
      ctx.fillStyle = '#65a30d'; ctx.fillRect(8 - back, -2.5, 28, 5);
      ctx.fillStyle = '#3f6212'; ctx.fillRect(8 - back, -2.5, 4, 5); ctx.fillRect(22 - back, -2.5, 3, 5);
    } else if (c.id === 'tinta') {     // pluma
      ctx.fillStyle = '#111'; ctx.fillRect(8 - back, -3.5, 18, 7);
      ctx.fillStyle = '#d4d4d4'; ctx.beginPath(); ctx.moveTo(26 - back, -3.5); ctx.lineTo(35 - back, 0); ctx.lineTo(26 - back, 3.5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#111'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(27 - back, 0); ctx.lineTo(34 - back, 0); ctx.stroke();
    } else if (c.id === 'shinobi') {
      ctx.fillStyle = '#111'; ctx.fillRect(10 - back, -2, 8, 4); ctx.fillStyle = '#d1d5db'; ctx.beginPath(); ctx.moveTo(18 - back, -3.5); ctx.lineTo(30 - back, 0); ctx.lineTo(18 - back, 3.5); ctx.closePath(); ctx.fill();
    } else if (c.id === 'armadura' || c.id === 'escarcha' || c.id === 'hechicero') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = c.bullet; ctx.globalAlpha = 0.8; circle(22 - back, 0, 5 + recoil * 3); ctx.fill(); ctx.restore();
      if (c.id === 'hechicero') { ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 1.5; efCirc(ctx, 22, 0, 9); }
    } else if (c.id === 'velocista' || (c.id === 'mercenario' && o.mode !== 'katanas')) {
      for (const sg of [-1, 1]) { ctx.fillStyle = '#374151'; ctx.fillRect(10 - back, sg * 7 - 2.5, 16, 5); ctx.fillStyle = '#1f2937'; ctx.fillRect(10 - back, sg * 7, 5, 6 * sg); }
    } else if (c.id === 'mercenario') {
      for (const sg of [-1, 1]) { ctx.save(); ctx.rotate(sg * 0.5); ctx.fillStyle = '#e5e7eb'; ctx.fillRect(10, -1.5, 28, 3); ctx.fillStyle = '#111'; ctx.fillRect(4, -2, 7, 4); ctx.restore(); }
    } else if (c.id === 'tahur') {     // abanico de cartas en la mano
      for (let k = -1; k <= 1; k++) {
        ctx.save(); ctx.translate(16 - back, 6); ctx.rotate(k * 0.35);
        ctx.fillStyle = '#fefce8'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1; ctx.fillRect(0, -4, 12, 8); ctx.strokeRect(0, -4, 12, 8);
        ctx.fillStyle = k ? '#dc2626' : '#111'; circle(7, 0, 1.8); ctx.fill();
        ctx.restore();
      }
    } else if (c.id === 'mancha') {    // lanzapintura con depósito
      ctx.fillStyle = '#0e7490'; ctx.fillRect(6 - back, -4, 26, 8);
      ctx.fillStyle = '#22d3ee'; ctx.fillRect(9 - back, -6.5, 10, 3); circle(32 - back, 0, 3.5); ctx.fill();
      ctx.fillStyle = '#164e63'; ctx.fillRect(13 - back, 4, 4, 6);
    } else if (c.id === 'chef') {      // cuchillo
      ctx.fillStyle = '#3f2a14'; ctx.fillRect(10 - back, -2.5, 9, 5);
      ctx.fillStyle = '#e5e7eb'; ctx.beginPath(); ctx.moveTo(19 - back, -3.5); ctx.lineTo(34 - back, -1); ctx.lineTo(19 - back, 3); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  } else if (c.kind === 'boomer') {
    if (!o.thrown) {
      ctx.save(); ctx.translate(x + Math.cos(a + 0.8) * 16, y + Math.sin(a + 0.8) * 16); ctx.rotate(a);
      if (c.id === 'sombra') drawBoomerangShape(0, 0, 9, 0);
      else if (c.id === 'tronador') { ctx.fillStyle = '#78350f'; ctx.fillRect(-2, -10, 4, 14); ctx.fillStyle = '#9ca3af'; ctx.fillRect(-9, -16, 18, 9); }
      else drawSpearShape(0, 0, 0, 0.75);
      ctx.restore();
    }
  } else if (c.kind === 'melee' && c.style === 'saw') {   // motosierra fija delante (gira solo al atacar)
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = '#f97316'; ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 1.5; ctx.fillRect(8, -7, 10, 14); ctx.strokeRect(8, -7, 10, 14);
    ctx.fillStyle = '#9ca3af'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(16, -5, 30, 10, 5); else ctx.rect(16, -5, 30, 10); ctx.fill();
    ctx.fillStyle = '#e5e7eb'; const off = o.sawOn > 0 ? (o.t * 90) % 6 : 0;
    for (let k = 16 + off; k < 45; k += 6) { ctx.fillRect(k, -7, 3, 2.5); ctx.fillRect(k, 4.5, 3, 2.5); }
    if (o.sawOn > 0) { ctx.globalAlpha = 0.5; ctx.fillStyle = '#fde68a'; for (let k = 0; k < 3; k++) circle(46 + Math.random() * 6, (Math.random() - 0.5) * 10, 1.5); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
  } else if (c.kind === 'melee' && c.style === 'blade') {   // solo el paladín lleva su martillo a la vista (y no mientras golpea)
    if (c.id === 'paladin' && !o.swinging) { ctx.save(); ctx.translate(x, y); ctx.rotate(a + 0.7); ctx.fillStyle = '#78350f'; ctx.fillRect(8, -2.5, 26, 5); ctx.fillStyle = '#a8a29e'; ctx.fillRect(28, -10, 14, 20); ctx.restore(); }
  } else if (c.kind === 'melee' && c.style === 'sword') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + (o.swing || 1) * 0.6);
    ctx.fillStyle = '#e5e7eb'; ctx.fillRect(12, -1.8, 20, 3.6);
    ctx.fillStyle = '#facc15'; ctx.fillRect(10, -5, 3, 10);
    ctx.restore();
  }
  // ---- cuerpo
  ctx.globalAlpha = o.blink ? 0.55 : 1;
  ctx.fillStyle = o.hurtFlash > 0 ? '#fca5a5' : body;
  circle(x, y, c.r); ctx.fill();
  shadeBall(x, y, c.r);
  ctx.lineWidth = c.id === 'tinta' ? 3.5 : 3; ctx.strokeStyle = outline; ctx.stroke();
  ctx.globalAlpha = 1;
  // ---- detalles encima
  const fx = (d, s, side) => x + Math.cos(a) * d + Math.cos(a + Math.PI / 2) * side * s;
  const fy = (d, s, side) => y + Math.sin(a) * d + Math.sin(a + Math.PI / 2) * side * s;
  if (c.id === 'recluta') {           // casco
    ctx.fillStyle = '#4d7c0f';
    ctx.beginPath(); ctx.arc(x - Math.cos(a) * 2, y - Math.sin(a) * 2, c.r - 3, a + 1.2, a - 1.2 + TAU); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#365314'; ctx.lineWidth = 1.5; ctx.stroke();
  } else if (c.id === 'mago') {       // sombrero de ala ancha con estrella
    ctx.fillStyle = '#4c1d95'; circle(x - Math.cos(a) * 3, y - Math.sin(a) * 3, c.r - 4); ctx.fill();
    ctx.fillStyle = '#6d28d9'; circle(x - Math.cos(a) * 5, y - Math.sin(a) * 5, c.r - 9); ctx.fill();
    ctx.fillStyle = '#fde047'; circle(x - Math.cos(a) * 5, y - Math.sin(a) * 5, 2); ctx.fill();
  } else if (c.id === 'chef') {       // gorro de cocinero
    for (const [d, s] of [[-6, -5], [-6, 5], [-10, 0]]) { ctx.fillStyle = '#fff'; circle(fx(d, 1, 0) + Math.cos(a + Math.PI / 2) * s, fy(d, 1, 0) + Math.sin(a + Math.PI / 2) * s, 6); ctx.fill(); ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 1; ctx.stroke(); }
  } else if (c.id === 'mono') {       // cara y orejas
    for (const s of [-1, 1]) { ctx.fillStyle = '#92400e'; circle(fx(-2, 14, s), fy(-2, 14, s), 5); ctx.fill(); ctx.fillStyle = '#fbcfe8'; circle(fx(-2, 14, s), fy(-2, 14, s), 2.5); ctx.fill(); }
    ctx.fillStyle = '#fcd9a8'; ctx.beginPath(); ctx.ellipse(fx(5, 0, 0), fy(5, 0, 0), 8, 9, a, 0, TAU); ctx.fill();
  } else if (c.id === 'espina') {
    ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.ellipse(fx(6, 0, 0), fy(6, 0, 0), 6, 7, a, 0, TAU); ctx.fill();
  } else if (c.id === 'forjadora') {   // anillo brillante en la mano
    ctx.save(); ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 10; ctx.strokeStyle = '#86efac'; ctx.lineWidth = 3;
    efCirc(ctx, fx(14, 9, 1), fy(14, 9, 1), 4); ctx.restore();
  } else if (c.id === 'jardinero') {   // sombrero de explorador
    ctx.fillStyle = '#a16207'; circle(x - Math.cos(a) * 3, y - Math.sin(a) * 3, c.r - 2); ctx.fill();
    ctx.fillStyle = '#ca8a04'; circle(x - Math.cos(a) * 4, y - Math.sin(a) * 4, c.r - 7); ctx.fill();
  } else if (c.id === 'cazador') {     // visera oscura
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = '#1c1917'; ctx.fillRect(3, -9, 9, 18);
    ctx.fillStyle = '#f97316'; ctx.fillRect(9, -6, 2, 3); ctx.fillRect(9, 3, 2, 3);
    ctx.fillStyle = '#44403c'; ctx.fillRect(-6, 8, 10, 6);
    ctx.restore();
  } else if (c.id === 'acechador') {   // cabeza alargada y cola
    ctx.strokeStyle = c.body; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(fx(-12, 0, 0), fy(-12, 0, 0)); ctx.quadraticCurveTo(fx(-26, 10, Math.sin(t * 4)), fy(-26, 10, Math.sin(t * 4)), fx(-34, 4, -1), fy(-34, 4, -1)); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = '#4c1d95'; ctx.beginPath(); ctx.ellipse(fx(9, 0, 0), fy(9, 0, 0), 11, 7, a, 0, TAU); ctx.fill();
  } else if (c.id === 'guerrero') {    // cinta en la frente
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, c.r - 3, a + 2.2, a + 4.1); ctx.stroke();
  } else if (c.id === 'tahur') {       // sombrero de copa con cinta dorada
    const hx = x - Math.cos(a) * 3, hy = y - Math.sin(a) * 3;
    ctx.fillStyle = '#111827'; circle(hx, hy, c.r - 2); ctx.fill();
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; efCirc(ctx, hx, hy, c.r - 6);
    ctx.fillStyle = '#1f2937'; circle(hx, hy, c.r - 8); ctx.fill();
    ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.moveTo(fx(10, 0, 0), fy(10, 0, 0)); ctx.lineTo(fx(13, 4, 1), fy(13, 4, 1)); ctx.lineTo(fx(13, 4, -1), fy(13, 4, -1)); ctx.closePath(); ctx.fill();   // pajarita
  } else if (c.id === 'mancha') {      // pelo lleno de manchas de pintura y gafas
    for (let k = 0; k < 6; k++) { const aa = a + Math.PI + (k - 2.5) * 0.45, rr = c.r - 2; ctx.fillStyle = k % 2 ? '#22d3ee' : '#0891b2'; circle(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr, 5.5 - (k % 3)); ctx.fill(); }
    ctx.fillStyle = '#22d3ee'; circle(x - Math.cos(a) * 4, y - Math.sin(a) * 4, c.r - 7); ctx.fill();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, c.r - 2, a - 1.3, a + 1.3); ctx.stroke();
  } else if (c.id === 'boxeador') {    // guantes
    for (const s of [-1, 1]) { ctx.fillStyle = '#dc2626'; circle(fx(12, 10, s), fy(12, 10, s), 5.5); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke(); }
  }
  // ojos
  if (c.id === 'caballerito') {       // casco con visera
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(6, -7, 4, 14);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(-2, -1, 8, 2);
    ctx.restore();
  } else if (c.id === 'sombra') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = '#fff'; ctx.fillRect(6, -6, 3, 4); ctx.fillRect(6, 2, 3, 4);
    ctx.restore();
  } else if (c.id === 'tinta') {      // ojos de dibujo antiguo
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(fx(6, 5, s), fy(6, 5, s)); ctx.rotate(a);
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(0, 0, 3, 4.6, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0.5, -1); ctx.lineTo(3, -3.5); ctx.lineTo(3, 0.5); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(fx(9, 0, 0), fy(9, 0, 0), 4, a - 1.1, a + 1.1); ctx.stroke();
  } else if (c.id === 'mancha') {     // gafas de bucear
    for (const s of [-1, 1]) { ctx.fillStyle = '#e0f2fe'; circle(fx(7, 5, s), fy(7, 5, s), 3.6); ctx.fill(); ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#0b0d10'; circle(fx(8, 5, s), fy(8, 5, s), 1.6); ctx.fill(); }
  } else if (c.id === 'chef') {
    for (const s of [-1, 1]) { ctx.fillStyle = '#111'; circle(fx(8, 5, s), fy(8, 5, s), 2.3); ctx.fill(); }
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(fx(10, 0, 0), fy(10, 0, 0), 3.5, a - 1.6, a + 1.6, true); ctx.stroke();
  } else {
    const dx = c.id === 'mono' ? 8 : 6, dy = c.id === 'mono' ? 3.5 : 5;
    for (const s of [-1, 1]) { ctx.fillStyle = '#0b0d10'; circle(fx(dx, dy, s), fy(dx, dy, s), 2.6); ctx.fill(); }
    if (c.id === 'centella') { ctx.fillStyle = '#fb7185'; circle(fx(12, 0, 0), fy(12, 0, 0), 2); ctx.fill(); }
  }
  if (o.scale && o.scale !== 1) ctx.restore();
}
// D.Va: el MEKA (o ella sola a pie). Lo dibuja 117-dva.js
function drawPilota(c, x, y, a, o) { dvDraw(c, x, y, a, o); }
// columna de fuego de la flecha del Boxeador
function drawFirePillar(x, y, f, r) {
  const rise = Math.min(1, f * 5), fade = Math.min(1, (1 - f) * 2.2), H = 380 * rise, W = r * 0.42 * (1 - f * 0.35);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g0 = ctx.createRadialGradient(x, y, 10, x, y, r * 1.1);
  g0.addColorStop(0, `rgba(253,224,71,${0.6 * fade})`); g0.addColorStop(0.5, `rgba(249,115,22,${0.35 * fade})`); g0.addColorStop(1, 'rgba(239,68,68,0)');
  ctx.fillStyle = g0; ctx.beginPath(); ctx.ellipse(x, y, r * 1.1, r * 0.75, 0, 0, TAU); ctx.fill();
  const layers = [[1, 'rgba(239,68,68,', 0.55], [0.7, 'rgba(249,115,22,', 0.7], [0.42, 'rgba(253,224,71,', 0.85], [0.18, 'rgba(255,251,235,', 0.95]];
  for (const [k, col, al] of layers) {
    ctx.fillStyle = col + (al * fade) + ')';
    ctx.beginPath(); ctx.moveTo(x - W * k, y);
    for (let i = 0; i <= 12; i++) { const yy = y - H * i / 12, wob = Math.sin(game.t * 22 + i * 1.3 + k * 4) * W * 0.18 * k; ctx.lineTo(x - W * k * (1 - i / 16) + wob, yy); }
    for (let i = 12; i >= 0; i--) { const yy = y - H * i / 12, wob = Math.sin(game.t * 19 + i * 1.7 + k * 3) * W * 0.18 * k; ctx.lineTo(x + W * k * (1 - i / 16) + wob, yy); }
    ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 6; i++) {   // lenguas de fuego que se escapan por arriba
    const yy = y - H - ((game.t * 260 + i * 60) % 120), xx = x + Math.sin(game.t * 7 + i * 2) * W * 0.5;
    ctx.fillStyle = `rgba(249,115,22,${0.5 * fade})`; circle(xx, yy, 10 - i); ctx.fill();
  }
  ctx.restore();
}
// símbolos de la tragaperras
function drawSlotSym(k, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  if (k === 'siete') { ctx.fillStyle = '#ef4444'; ctx.font = `900 ${Math.round(s * 1.15)}px Segoe UI, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('7', 0, 1); ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 1; ctx.strokeText('7', 0, 1); }
  else if (k === 'bar') { ctx.fillStyle = '#111827'; ctx.fillRect(-s * 0.48, -s * 0.24, s * 0.96, s * 0.48); ctx.fillStyle = '#f8fafc'; ctx.font = `900 ${Math.round(s * 0.34)}px Segoe UI, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BAR', 0, 1); }
  else if (k === 'diamante') { ctx.fillStyle = '#22d3ee'; ctx.beginPath(); ctx.moveTo(0, -s * 0.45); ctx.lineTo(s * 0.38, 0); ctx.lineTo(0, s * 0.45); ctx.lineTo(-s * 0.38, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#cffafe'; ctx.beginPath(); ctx.moveTo(0, -s * 0.45); ctx.lineTo(s * 0.15, 0); ctx.lineTo(0, s * 0.1); ctx.lineTo(-s * 0.15, 0); ctx.closePath(); ctx.fill(); }
  else if (k === 'campana') { ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.3, Math.PI, 0); ctx.lineTo(s * 0.4, s * 0.28); ctx.lineTo(-s * 0.4, s * 0.28); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#a16207'; circle(0, s * 0.34, s * 0.09); ctx.fill(); }
  else if (k === 'cereza') { ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-s * 0.18, s * 0.08); ctx.quadraticCurveTo(0, -s * 0.45, s * 0.12, -s * 0.4); ctx.moveTo(s * 0.2, s * 0.12); ctx.quadraticCurveTo(s * 0.1, -s * 0.2, s * 0.12, -s * 0.4); ctx.stroke(); ctx.fillStyle = '#dc2626'; circle(-s * 0.18, s * 0.18, s * 0.17); ctx.fill(); circle(s * 0.2, s * 0.22, s * 0.17); ctx.fill(); }
  else { ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.4, s * 0.26, -0.3, 0, TAU); ctx.fill(); ctx.strokeStyle = '#a16207'; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.restore();
}
// la máquina tragaperras encima de la cabeza del Tahúr
function drawSlotMachine(x, y) {
  const sp = P.slotSpin, sh = P.slotShow, w = 84, h = 32;
  const im = artGet('fx-tragaperras'); if (im) {   // mueble modelado (arte/enseres.py): los símbolos ruedan dentro de las ventanas
    const K = im.naturalWidth / 480, k = 0.5, X = x - 130 * k, Y = y - 88 * k, g = ctx, jk = sh && !sp && sh.a === 'siete' && sh.b === 'siete' && sh.c === 'siete', gana = sh && !sp && sh.a === sh.b && sh.b === sh.c, pl = sp ? Math.min(1, (1 - sp.t / sp.total) * 4) : 0, vib = sp ? Math.sin(game.t * 70) * 0.5 : 0;
    g.save(); g.translate(X + vib, Y); g.scale(k, k); g.globalAlpha = 0.4; g.drawImage(cdSoft('0,0,0'), 0, 20, 270, 140); g.globalAlpha = 1;
    if (gana) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 + 0.3 * Math.sin(game.t * 20); g.drawImage(cdSoft(jk ? '255,210,60' : '255,150,190'), -50, -50, 360, 260); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    { const a = -0.9 + pl * 1.6, bx = 250 + Math.cos(a) * 30, by = 86 + Math.sin(a) * 42; g.strokeStyle = '#2a2f3a'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(250, 86); g.lineTo(bx, by); g.stroke(); g.strokeStyle = '#d6dde6'; g.lineWidth = 5; g.stroke(); g.drawImage(im, 0, 0, 262 * K, 140 * K, 0, 0, 262, 140); g.drawImage(im, 284 * K, 44 * K, 32 * K, 32 * K, bx - 16, by - 16, 32, 32); }
    for (let i = 0; i < 3; i++) {
      const cx = 70 + i * 60, quieto = !sp || 1 - sp.t / sp.total > (i + 1) / 3.6, F = quieto ? [(sp || sh).a, (sp || sh).b, (sp || sh).c][i] : null, sim = (q, yy, al) => { const n = SLOT_KEYS.indexOf(q); g.globalAlpha = al; g.drawImage(im, n * 80 * K, 150 * K, 80 * K, 80 * K, cx - 29, 86 + yy - 29, 58, 58); };
      g.save(); cdRR(g, cx - 26, 58, 52, 56, 7); g.clip();
      if (quieto) { const u = sp ? clamp((1 - sp.t / sp.total - (i + 1) / 3.6) * 9, 0, 1) : 1; sim(F, Math.sin(u * Math.PI) * 9 * (1 - u), 1); } else { const v = game.t * 13 + i * 2.3, b = Math.floor(v), f = v - b; for (const d of [-1, 0, 1]) for (const e of [0, 0.16]) sim(SLOT_KEYS[(((b - d) * 5 + i * 2) % 6 + 6) % 6], (f + d - e) * 60, e ? 0.35 : 0.6); }
      g.globalAlpha = 1; const G = g.createLinearGradient(0, 58, 0, 114); G.addColorStop(0, 'rgba(30,14,24,.62)'); G.addColorStop(0.28, 'rgba(255,255,255,0)'); G.addColorStop(0.36, 'rgba(255,255,255,.28)'); G.addColorStop(0.5, 'rgba(255,255,255,0)'); G.addColorStop(0.74, 'rgba(30,14,24,0)'); G.addColorStop(1, 'rgba(30,14,24,.55)'); g.fillStyle = G; g.fillRect(cx - 26, 58, 52, 56); g.restore();
    }
    for (let i = 0; i < 26; i++) {   // bombillas que corren por el marco
      const t = i / 26 * 612, q = t < 196 ? [32 + t, 32] : t < 306 ? [239, 32 + (t - 196) * 0.88] : t < 502 ? [228 - (t - 306), 128] : [21, 128 - (t - 502) * 0.88]; if (q[1] < 40 && q[0] > 74 && q[0] < 186) continue; const on = gana ? Math.floor(game.t * 9) % 2 === i % 2 : (i + Math.floor(game.t * (sp ? 16 : 5))) % 3 === 0;
      g.fillStyle = on ? '#fff3b0' : '#8a4a28'; g.beginPath(); g.arc(q[0], q[1], 3.4, 0, TAU); g.fill(); if (on) { g.globalCompositeOperation = 'lighter'; g.drawImage(cdSoft('255,200,90'), q[0] - 11, q[1] - 11, 22, 22); g.globalCompositeOperation = 'source-over'; } }
    g.restore();
    if (sh && !sp && sh.t < 0.9) { ctx.save(); ctx.globalAlpha = Math.min(1, (0.9 - sh.t) * 6, sh.t * 5); ctx.font = '800 14px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(12,8,20,.9)'; ctx.strokeText(sh.label, x, Y - 1); ctx.fillStyle = sh.color; ctx.fillText(sh.label, x, Y - 1); ctx.restore(); }
    return;
  }
  const jack = (sp && false) || (sh && sh.a === 'siete' && sh.b === 'siete' && sh.c === 'siete');
  ctx.save();
  if (jack) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.3 * Math.sin(game.t * 20); ctx.fillStyle = '#facc15'; ctx.fillRect(x - w / 2 - 8, y - h / 2 - 8, w + 16, h + 16); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  ctx.fillStyle = '#0b0f1a'; ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 3;   // panel de pachinko de Hakari, con bombillas de neón
  ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h / 2, w, h, 6); else ctx.rect(x - w / 2, y - h / 2, w, h); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 12; i++) { const on = (i + Math.floor(game.t * 14)) % 3 === 0; ctx.fillStyle = on ? (i % 2 ? '#fde047' : '#67e8f9') : 'rgba(148,163,184,.4)'; circle(x - w / 2 + 5 + i * (w - 10) / 11, y - h / 2 - 0.5, 1.8); ctx.fill(); circle(x - w / 2 + 5 + i * (w - 10) / 11, y + h / 2 + 0.5, 1.8); ctx.fill(); }
  for (let i = 0; i < 3; i++) {
    const rx = x - 26 + i * 26;
    ctx.fillStyle = '#fefce8'; ctx.fillRect(rx - 11, y - 11, 22, 22);
    let k;
    if (sp) { const prog = 1 - sp.t / sp.total; k = prog > (i + 1) / 3.6 ? [sp.a, sp.b, sp.c][i] : SLOT_KEYS[Math.floor(game.t * 22 + i * 2.3) % 6]; }
    else k = [sh.a, sh.b, sh.c][i];
    ctx.save(); ctx.beginPath(); ctx.rect(rx - 11, y - 11, 22, 22); ctx.clip();
    drawSlotSym(k, rx, y + (sp && !(1 - sp.t / sp.total > (i + 1) / 3.6) ? ((game.t * 200) % 22) - 11 : 0), 18);
    ctx.restore();
  }
  // palanca
  const pull = sp ? Math.min(1, (1 - sp.t / sp.total) * 4) : 0;
  ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2 + 8, y - 14 + pull * 22); ctx.stroke();
  ctx.fillStyle = '#ef4444'; circle(x + w / 2 + 8, y - 14 + pull * 22, 4.5); ctx.fill();
  if (sh && !sp) { ctx.font = 'bold 13px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.strokeText(sh.label, x, y - h / 2 - 7); ctx.fillStyle = sh.color; ctx.fillText(sh.label, x, y - h / 2 - 7); }
  ctx.restore();
}
function drawBoomerangShape(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = '#111827'; ctx.strokeStyle = '#a5b4fc'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-s, -s * 0.2); ctx.quadraticCurveTo(0, -s * 1.1, s, -s * 0.2); ctx.lineTo(s * 0.8, s * 0.25); ctx.quadraticCurveTo(0, -s * 0.45, -s * 0.8, s * 0.25); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
}
function drawSpearShape(x, y, rot, sc) {   // la aguja de Hornet: acero largo y afilado con nervio central, ojo por donde pasa la seda y un lazo rojo
  const im = efEstHoja('aguja', 256, (q, h) => {
    q.scale(h / 60, h / 60); q.lineJoin = q.lineCap = 'round'; const P = new Path2D('M-17 -2.1 C-6 -3 4 -3.3 12 -2.9 C19 -2.4 24 -1.2 29 0 C24 1.2 19 2.4 12 2.9 C4 3.3 -6 3 -17 2.1 Z'), O = new Path2D(); O.ellipse(-21, 0, 5, 3.7, 0, 0, TAU);
    q.strokeStyle = '#141a26'; q.lineWidth = 3; q.stroke(P); q.lineWidth = 4.6; q.stroke(O); q.strokeStyle = '#dfe6f0'; q.lineWidth = 2; q.stroke(O); const G = q.createLinearGradient(0, -3.2, 0, 3.2); G.addColorStop(0, '#ffffff'); G.addColorStop(0.46, '#e4eaf3'); G.addColorStop(0.54, '#97a4b8'); G.addColorStop(1, '#c3ccd9'); q.fillStyle = G; q.fill(P);
    q.strokeStyle = 'rgba(40,52,74,.55)'; q.lineWidth = 0.5; q.beginPath(); q.moveTo(-15, 0); q.lineTo(26, 0); q.stroke(); q.fillStyle = '#d42536'; q.strokeStyle = '#4c0812'; q.lineWidth = 0.7; q.beginPath(); q.roundRect(-16.4, -3.1, 3.6, 6.2, 1); q.fill(); q.stroke();
  }), k = 30 * (sc || 1); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(im, -k, -k, k * 2, k * 2); ctx.restore();
}

function drawBeam(ox, oy, ang, len, w, intensity, palette, taper) {
  Fulgor.beam(ox,oy,ang,len,w,intensity,palette,P?.c?.id);
  if (efChorro(ctx, ox, oy, ang, len, w, intensity, EF_CHORRO[palette] || '#4a9bff', taper || 0)) return;   // 150-efectos.js; lo de abajo solo mientras carga la hoja
  const ex = ox + Math.cos(ang) * len, ey = oy + Math.sin(ang) * len;
  const wob = 1 + 0.1 * Math.sin(game.t * 45);
  const pal = palette === 'red'
    ? [[2.6, 'rgba(220,38,38,.22)'], [1.6, 'rgba(248,113,113,.5)'], [1.0, 'rgba(254,202,202,.9)'], [0.42, '#ffffff']]
    : palette === 'ink'
    ? [[2.4, 'rgba(0,0,0,.35)'], [1.5, 'rgba(10,10,10,.9)'], [0.9, 'rgba(59,130,246,.9)'], [0.38, '#ffffff']]
    : palette === 'pink'
    ? [[2.8, 'rgba(219,39,119,.25)'], [1.7, 'rgba(244,114,182,.55)'], [1.0, 'rgba(251,207,232,.92)'], [0.42, '#ffffff']]
    : palette === 'green'
    ? [[2.6, 'rgba(22,163,74,.25)'], [1.6, 'rgba(74,222,128,.55)'], [1.0, 'rgba(187,247,208,.92)'], [0.42, '#ffffff']]
    : palette === 'gold'
    ? [[2.6, 'rgba(234,179,8,.25)'], [1.6, 'rgba(250,204,21,.55)'], [1.0, 'rgba(254,240,138,.92)'], [0.42, '#ffffff']]
    : palette === 'purple'
    ? [[2.6, 'rgba(126,34,206,.22)'], [1.6, 'rgba(192,132,252,.5)'], [1.0, 'rgba(233,213,255,.9)'], [0.42, '#ffffff']]
    : [[2.6, 'rgba(37,99,235,.20)'], [1.6, 'rgba(59,130,246,.45)'], [1.0, 'rgba(147,197,253,.9)'], [0.42, '#ffffff']];
  if (taper) {   // sale fino de los ojos y se abre en cono hasta su ancho total
    const tl = Math.min(taper, len), sx = ox + Math.cos(ang) * tl, sy = oy + Math.sin(ang) * tl, px = -Math.sin(ang), py = Math.cos(ang);
    for (const [k, col] of pal) { const w0 = 3 * k, w1 = w * k * wob * intensity / 2; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ox + px * w0, oy + py * w0); ctx.lineTo(sx + px * w1, sy + py * w1); ctx.lineTo(ex + px * w1, ey + py * w1); ctx.lineTo(ex - px * w1, ey - py * w1); ctx.lineTo(sx - px * w1, sy - py * w1); ctx.lineTo(ox - px * w0, oy - py * w0); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.95)'; circle(ox, oy, 5 * wob); ctx.fill(); return;
  }
  ctx.lineCap = 'round';
  for (const [k, col] of pal) {
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, w * k * wob * intensity);
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ex, ey); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  ctx.fillStyle = palette === 'red' ? 'rgba(254,202,202,.85)' : palette === 'pink' ? 'rgba(251,207,232,.9)' : 'rgba(191,219,254,.8)'; circle(ox, oy, Math.max(4, w * 0.7 * wob)); ctx.fill();
}

function drawPlayer(cx, cy) { if (FE.foto && P === me) return;
  if (game.lobby && lobbyAnim && P === me && doorFrac() > 0.85) return;   // dentro de la máquina, con la puerta cerrada
  if (game.lobby && lobbyAnim && lobbyAnim.phase === 'war' && P === me && !lobbyAnim.dr) { const A = lobbyAnim, k = Math.max(0.02, 1 - (A.t / 0.55) ** 2 * 0.95), X = P.x - cx, Y = P.y - cy; A.dr = 1; ctx.save(); ctx.translate(X, Y); ctx.scale(k, k); ctx.translate(-X, -Y); drawPlayer(cx, cy); ctx.restore(); A.dr = 0; return; }   // el portal te traga
  if (P.tunnel) return;   // bajo tierra
  { const z = pasoZ(P); if (z !== 1 && !PASO.dr) { const X = P.x - cx, Y = P.y - cy; PASO.dr = 1; ctx.save(); ctx.translate(X, Y); ctx.scale(z, z); ctx.translate(-X, -Y); try { drawPlayer(cx, cy); } finally { ctx.restore(); PASO.dr = 0; } return; } }   // recién salido del portal (146-fotos.js)
  if (!P.dead && T3_HE[P.c.id] && t3Llega(P, P.x - cx, P.y - cy)) return;   // su modelo aún está llegando
  if (P.c.id === 'tron' && tzCuerpo(cx, cy)) return;   // aún viaja hecho cubos (162-alardes.js)
  if (game.lobby && !P._sentado) {   // sentado en un banco de la base (134-ciudadela.js): silba si se queda un rato
    const s = cdSienta(P); if (s) { P._sentado = 1; ctx.save(); ctx.translate(s[0], s[1]); const z = 1 + 0.05 * Math.sin(Math.PI * s[2]); ctx.translate(P.x - cx, P.y - cy); ctx.scale(z, z); ctx.translate(cx - P.x, cy - P.y); drawPlayer(cx, cy); ctx.restore(); P._sentado = 0;
      if (s[3] > 3 && s[2] === 1) for (let i = 0; i < 2; i++) { const q = (s[3] * 0.32 + i * 0.5) % 1, X = P.x - cx + s[0] + 14 + q * 20 + Math.sin(q * 9 + i) * 5, Y = P.y - cy + s[1] - 16 - q * 40; ctx.globalAlpha = Math.sin(Math.PI * q) * 0.9; efNota(ctx, X, Y, 9 + 2 * q, ['#ffe08a', '#9fd8ff'][i], i, Math.sin(q * 7) * 0.2); ctx.globalAlpha = 1; }
      return; }
  }
  const x = P.x - cx, y = P.y - cy, a = P.angle, c = P.c;
  if (P.brawl > 0) { ctx.save(); ctx.translate(x, y); ctx.scale(1.4, 1.4); drawBrawl(0, 0); ctx.restore(); return; }
  if (P.fusKind) { if (P.fusLead) drawFusion(P, x, y, a); return; }
  if (P.orga > 0 && c.id === 'gunter') { drawOrgalorg(x, y, game.t, P); return; }
  if (P.rush && P.rush.ball) { drawSpinBall(x, y, game.t); return; }   // Sonic hecho bola   // fusionados: un solo cuerpo
  if (P.cycle > 0 && efMoto(ctx, P, x, y, P.cycAng ?? a)) return;
  if (P.cycle > 0) {   // Tron en la moto de luz
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(2, 8, 34, 12, 0, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(34,211,238,.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 44, 18, 0, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    hrect(-30, -9, 60, 18, '#0b1220', '#22d3ee', 2, 9); hcirc(-22, 0, 9, '#020617', '#22d3ee', 2.5); hcirc(22, 0, 9, '#020617', '#22d3ee', 2.5); hrect(-10, -5, 22, 10, '#0f172a', '#67e8f9', 1.2, 4); hcirc(2, 0, 6, '#e0f2fe', '#22d3ee', 1.5); hrect(26, -2, 10, 4, '#a5f3fc');
    ctx.restore(); return;
  }
  if (P.spin > 0 && SPIN_EL[c.id]) { drawSpinjitzu(P, c, x, y); return; }   // Spinjitzu: tornado del elemento (56-ninjago.js)
  if (P.flight) { ivFlightDraw(P, P.x - x, P.y - y); return; }   // Titán en el aire: sombra y mira donde caerá (95-invencible.js)
  if (P.burrow && artGet('fx-topo')) {   // Topo bajo tierra: lomo de terrones que avanza, con las garras apartando la tierra
    const v = P.moving ? 11 : 2.4; topoPieza(ctx, Math.floor(game.t * v) % 3, x, y + Math.sin(game.t * v * 2) * 0.8, P._topoA = (P._topoA ?? a) + Math.atan2(Math.sin(a - (P._topoA ?? a)), Math.cos(a - (P._topoA ?? a))) * 0.25, 78 + Math.sin(game.t * v * 2) * 1.6, 1);
    if (P.moving && state === 'playing' && !(P._topoT > game.t)) { P._topoT = game.t + 0.07; const q = a + Math.PI + rand(-0.9, 0.9); rfx({ k: 'chunk', x: P.x + Math.cos(q) * 20, y: P.y + Math.sin(q) * 16, z: 6, vz: rand(90, 190), g: 700, vx: Math.cos(q) * rand(40, 110), vy: Math.sin(q) * rand(40, 110), drag: 0.4, life: rand(0.5, 0.8), col: Math.random() < 0.5 ? '#7a4e2c' : '#5a3820', rot: Math.random() * TAU, vr: rand(-9, 9), w: rand(3, 6), h: rand(2, 5) }); if (Math.random() < 0.4) kjDust(P.x - Math.cos(a) * 26, P.y - Math.sin(a) * 26, 15, 0.6); }
    return;
  }
  if (P.burrow) {   // Topo bajo tierra: un montículo de tierra que se mueve
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 6, 24, 12, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 9; i++) { const aa = i * TAU / 9 + 0.3, rr = 12 + Math.sin(game.t * (P.moving ? 14 : 3) + i * 1.9) * 2.5; ctx.fillStyle = i % 2 ? '#78350f' : '#92400e'; circle(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr * 0.8, 8); ctx.fill(); }
    ctx.fillStyle = '#a16207'; circle(x - 3, y - 3, 9); ctx.fill(); ctx.fillStyle = 'rgba(253,230,138,.25)'; circle(x - 6, y - 6, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(28,18,8,.7)'; ctx.lineWidth = 1.5;
    for (let k = 0; k < 4; k++) { const aa = k * 1.6 + 0.4; ctx.beginPath(); ctx.moveTo(x + Math.cos(aa) * 8, y + Math.sin(aa) * 6); ctx.lineTo(x + Math.cos(aa + 0.3) * 20, y + Math.sin(aa + 0.3) * 15); ctx.stroke(); }
    ctx.restore();
    return;
  }
  if (P.submerged && artGet('fx-buceo')) {   // Mancha buceando: charco vivo que respira y empuja una onda por delante (arte/enseres.py buceo)
    const T = efHoja('fx-buceo', c.color, 512, 128), im = artGet('fx-buceo'), w = 74, q = game.t * (P.moving ? 9 : 3), i = Math.floor(q) % 4, f = q % 1, cw = im.naturalWidth / 4;
    if (T) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(4,20,30,.3)'; ctx.beginPath(); ctx.ellipse(3, 5, 25, 21, 0, 0, TAU); ctx.fill(); ctx.rotate(a);
      for (const [k, al] of [[i, 1], [(i + 1) % 4, f]]) { ctx.globalAlpha = al; ctx.drawImage(T, k * 128, 0, 128, 128, -w / 2, -w / 2, w, w); }
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.28; ctx.drawImage(im, i * cw, 0, cw, cw, -w / 2, -w / 2, w, w); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      const pes = Math.sin(game.t * 1.7) > 0.985 ? 0.15 : 1; for (const s of [-1, 1]) { ctx.fillStyle = '#083344'; ctx.beginPath(); ctx.ellipse(9, s * 6.4, 5, 5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#f8fdff'; ctx.beginPath(); ctx.ellipse(9.4, s * 6.4, 4 * pes, 4, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#0b1220'; ctx.beginPath(); ctx.ellipse(10.8, s * 6.2, 2 * pes, 2.2, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(11.4, s * 6.2 - 0.8, 0.7, 0, TAU); ctx.fill(); }
      ctx.restore(); return; }
  }
  if (P.submerged) {   // Mancha buceando: solo se ve una mancha que se mueve y sus ojos
    ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = c.color;
    ctx.beginPath(); for (let i = 0; i < 10; i++) { const aa = i * TAU / 10, rr = 17 + Math.sin(game.t * 9 + i * 1.7) * 3; ctx.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr * 0.75); } ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 21 + Math.sin(game.t * 6) * 3, 15, 0, 0, TAU); ctx.stroke();
    for (const sg of [-1, 1]) { const ex = x + Math.cos(a) * 6 - Math.sin(a) * 5 * sg, ey = y + Math.sin(a) * 6 + Math.cos(a) * 5 * sg; ctx.fillStyle = '#fff'; circle(ex, ey, 3); ctx.fill(); ctx.fillStyle = '#0b0d10'; circle(ex + Math.cos(a), ey + Math.sin(a), 1.5); ctx.fill(); }
    ctx.restore();
    return;
  }
  if (c.id === 'forjadora' && P.boost > 0) glCarDraw(P, x, y);   // coche de luz (43-forjadora.js)
  else if (false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(P.carAng);
    ctx.globalAlpha = 0.85; ctx.fillStyle = 'rgba(74,222,128,.3)'; ctx.strokeStyle = '#86efac'; ctx.lineWidth = 3;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-30, -18, 60, 36, 10); else ctx.rect(-30, -18, 60, 36); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#14532d'; for (const [wx, wy] of [[-18, -20], [18, -20], [-18, 20], [18, 20]]) { ctx.fillRect(wx - 7, wy - 4, 14, 8); }
    ctx.fillStyle = '#fef08a'; ctx.fillRect(26, -14, 4, 7); ctx.fillRect(26, 7, 4, 7);
    ctx.restore();
  }
  if (!game.lobby || P === me) {   // luz suave y aro de su color a los pies: el personaje destaca del suelo
    const R = P.r * 3.2, gl = ctx.createRadialGradient(x, y + 4, 0, x, y + 4, R); gl.addColorStop(0, 'rgba(255,250,235,.16)'); gl.addColorStop(1, 'rgba(255,250,235,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y + 4, R, 0, TAU); ctx.fill(); ctx.restore();
    ctx.save(); ctx.strokeStyle = P === me ? c.color : 'rgba(255,255,255,.6)'; ctx.globalAlpha = 0.55; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, y + P.r * 0.55, P.r * 1.45, P.r * 0.62, 0, 0, TAU); ctx.stroke(); ctx.restore();
  }
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  if (!t3HeDe(P)) ctx.drawImage(SHADOW, x - P.r * 1.1 + 5, y + P.r * 0.25, P.r * 2.3, P.r * 1.05);
  if (c.id === 'guerrero' && (P.kiCharge || P.windup && P.windup.kind === 'sphere')) gkCarga(P, x, y);
  if (P.fury > 0) efPoder(ctx, x, y, P.r + 11, 'oro', Math.min(1, P.fury * 1.5), game.t);
  if (P.aura > 0 && c.id !== 'aura') efAura(ctx, x, y, P.r + 13, '#4ade80', 0.75, game.t);
  if ((P.boost > 0 && c.id !== 'forjadora') || (c.id === 'centella' && P.moving)) {   // estelas de velocidad
    efPrisa(ctx, P, x, y, P.boost > 0 ? 1 : 0.5);
  }
  let lit = 0, mouth = 0;
  if (P.breath) {
    if (P.breath.phase === 'charge') { const prog = 1 - P.breath.t / P.breath.total; lit = Math.min(1, prog / 0.6); mouth = clamp((prog - 0.55) / 0.45, 0, 1); }
    else { lit = 1; mouth = 1; }
  }
  if (P.hurtFlash > (P._hfV || 0) + 0.02 || game.t < P._hfT) { P._hfR = game.t - P._hfT < 1.5 && game.t >= P._hfT; P._hfT = game.t; } P._hfV = P.hurtFlash;   // ¿golpes seguidos? Rodeado, el héroe ni parpadea ni se queda rojo: solo un destello corto por golpe
  const blink = !P._hfR && !(P._t3h && T3.on && !T3.no) && P.hurtCd > 0 && Math.floor(P.hurtCd * 20) % 2 === 0, rojo = P._hfR ? Math.max(0, P.hurtFlash - 0.17) : P.hurtFlash;
  const thrown = (c.kind === 'boomer' || c.id === 'tirano' || c.id === 'giro' || c.id === 'estrella') && bullets.some(b => b.boomer && b.o === P);
  if (c.id === 'triplet' && P.giant > 0) lgTambor(ctx, P, x, y);   // 160-llegadas.js
  if (P.transform > 0) {   // aura dorada de la transformación
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.restore(); efPoder(ctx, x, y, P.r + 12, 'oro', Math.min(1, P.transform * 2), game.t * 1.3);
  }
  if (P.jackpot > 0) {   // jackpot: brillo dorado y fichas girando
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.6 + 0.2 * Math.sin(game.t * 10); { const s = P.r * 3.4; ctx.drawImage(cdSoft('255,196,60'), x - s, y - s, s * 2, s * 2); }
    ctx.globalCompositeOperation = 'source-over'; for (let k = 0; k < 6; k++) { const aa = game.t * 2.6 + k * TAU / 6, d = P.r + 17 + 3 * Math.sin(game.t * 4 + k * 2); efMoneda(ctx, x + Math.cos(aa) * d, y + Math.sin(aa) * d, 7, game.t * 5 + k); }
    ctx.restore();
  }
  if (P.jump && c.id === 'verde') { hkJumpDraw(P, x, y, c, a); return; }   // Gran salto de la Bestia verde (69-verde.js)
  if (P.jump) {   // Saltarín en el aire: sombra en el suelo y el personaje arriba
    const f = 1 - P.jump.t / P.jump.total, h = Math.sin(f * Math.PI) * 90;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, y + 6, 14 - h * 0.05, 7 - h * 0.025, 0, 0, TAU); ctx.fill();
    drawAvatar(c, x, y - h, a, { t: game.t, recoil: P.recoil, scale: 1 + h / 300 });
    return;
  }
  if (c.id === 'bola' && P.hball > 0) { drawWbBall(P, x, y); return; }   // Bola Demoledora rodando (75-bola.js)
  if (P.ball > 0) {   // Cazadora en esfera
    ctx.save(); ctx.translate(x, y); ctx.rotate(game.t * 14);
    ctx.restore(); efEsfera(ctx, x, y, 11, game.t * 14); return;
  }
  if (P.star > 0) efSuperestrella(ctx, P, x, y, Math.min(1, P.star * 2));
  if (P.mechDrop) {   // el mecha cayendo del cielo
    const f = 1 - P.mechDrop.t / P.mechDrop.total;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, y + 8, 14 + f * 16, 6 + f * 7, 0, 0, TAU); ctx.fill();
    drawAvatar(c, x, y - (1 - f) * 420, a, { t: game.t, mech: true });
  }
  if (P.stealth > 0) ctx.globalAlpha = 0.28;
  const t3h = t3HeDe(P), AB = t3h ? null : animBody(P); if (!t3h) drawAnimFx(P, x, y, 'under');
  let VB = vdBody(P, vdTick(P)); if (t3h) VB = { dx: 0, dy: 0, sa: 0, sx: 1, sy: 1 };   // inercia, embestida y retroceso (131-vida.js)
  ctx.save(); ctx.translate(x + VB.dx, y + VB.dy); ctx.rotate(VB.sa); ctx.scale(VB.sx, VB.sy); ctx.rotate(-VB.sa); ctx.translate(-x, -y);
  if (P.flyF > 0 && c.id === 'furia') { const k = furiaAlto(P), z = 1 + 0.2 * k; ctx.translate(x - 5 * k, y - (24 + 3 * Math.sin(game.t * 5)) * k); ctx.scale(z, z); ctx.translate(-x, -y); }   // Desdentao en el aire: más cerca de la cámara, separado de su sombra
  if (P.champT) { const z = maCrece(P); if (z !== 1) { ctx.translate(x, y); ctx.scale(z, z); ctx.translate(-x, -y); } }   // Mario tras el champiñón
  if (AB) { ctx.save(); ctx.translate(x + AB.dx * Math.cos(a), y + AB.dx * Math.sin(a) - AB.lift); ctx.scale(AB.sc, AB.sc); ctx.translate(-x, -y); if (AB.alpha < 1) ctx.globalAlpha *= AB.alpha; }
  const IR = c.id === 'reyhielo' ? iceRageLook(P) : null;   // Rey Hielo enfadado y volando durante su ulti
  if (IR) drawIceKingRageUnder(P, x, y, IR);
  const AV = [x + (IR ? IR.shake : 0), y - (IR ? IR.lift : 0), (c.id === 'rayo' ? a + efTrompo(P) : c.id === 'remolino' && (P.spinT > 0 || P.tornado > 0) ? a + game.t * 34 : c.id === 'caballerito' && chCyc(P) ? a + game.t * 22 : a) + (AB ? AB.rot : 0), { pl: P, big: true, t: game.t, recoil: P.recoil, mode: P.mode, pink: P.pinkMode, sawLen: P.sawLen || 0, inhale: P.feast > 0 ? 2 : P.inhale, copy: P.copy, souls: P.souls || 0, tier: P.tier || 0, sande: P.sande > 0, alien: P.alien === undefined ? -1 : P.alien, alienX: P.alienX > 0, superForm: P.superForm > 0, grin: P.grin || 0, trueForm: P.trueForm > 0, aura: P.aura || 0, auraInf: P.auraInf > 0, pose: P.pose > 0, act: P.act || 1, inf4: P.inf4 > 0, stones: P.stones, brimC: P.brimC || 0, ultimate: P.ultimate > 0, champ: P.champ > 0, berserkW: P.berserkW > 0, ira: P.ira || 0, fly: P.flyF > 0, war: P.war > 0, grass: P.grass > 0, demonSword: P.demonSword, chomp: P.chomp > 0 || !!P.rush, axe: P.axeState, rage: P.rage > 0, spiral: P.spiral || 0, drillSpin: P.drillSpin || 0, chaosOn: P.chaosOn > 0, berserk: P.berserk > 0, badTime: P.badTime, giant: P.giant > 0, charge: P.vcharge || 0, blueFire: P.blueFire || !!ultBuff('hell'), moon: P.moon > 0, scale: IR ? IR.scale : P.titan > 0 ? 2.1 : P.orga > 0 ? 2 : P.megaMech > 0 ? 1.8 : P.angryDuo > 0 ? 1.6 : P.lssj > 0 ? 1.4 : P.r100 > 0 ? 1.15 : P.moon > 0 ? 1.35 : P.war > 0 ? 1.3 : P.c.id === 'verde' ? 1 + (P.ira || 0) / 500 : P.flyF > 0 ? 1.25 : P.trueForm > 0 ? 1.8 : P.giant > 0 ? (P.c.id === 'perrito' ? 1.9 : 1.6) : P.c.id === 'segador' && P.souls ? 1 + Math.min(0.3, P.souls / 3000) : P.bigJump ? 1.25 : undefined, curse: P.curse > 0, transform: P.transform > 0, mech: P.mechOn, moving: P.moving, dash: !!P.dash, paint: P.paint / (P.paintMax || 100), sawOn: P.sawOn, swinging: !HELD_W[c.id] && slashes.some(q => q.follow && q.style === 'blade' && q.o === P), hurtFlash: rojo, blink, red: P.redMode > 0, lit, mouth,
                          tailAim: P.breath && P.breath.phase === 'fire' && (P.tailBeam || P.breath.tail) ? P.breath.tailAng : undefined, swing: P.swing, thrown }];
  if (P === me && !t3h && siMide() > 0.02) siContorno(c, AV, x, y);   // rodeado: el personaje se despega del montón
  const HI = P.feast > 0 ? 1 + 0.7 * Math.min(1, (2 - P.feast) * 6, P.feast * 7) * (1 + 0.05 * Math.sin(game.t * 34)) : 0; if (HI) { ctx.save(); ctx.translate(x, y); ctx.scale(HI, HI); ctx.translate(-x, -y); }   // Kirby se hincha para aspirar
  if (!mdBano(P, x, y, () => drawAvatar(c, ...AV))) drawAvatar(c, ...AV); if (HI) ctx.restore();
  if (AB) ctx.restore();
  ctx.restore();
  if (IR) drawIceKingRageOver(P, x, y - IR.lift, IR);
  ctx.globalAlpha = 1;
  if (c.id === 'cazador' || c.id === 'acechador') ytDraw(P, x, y, a);   // camuflaje, sombra y mira (120-cazadores.js)
  if (!t3h) { drawAnimFx(P, x, y - (AB ? AB.lift : 0), 'over'); drawBeamHands(P, x, y); }
  if ((P.shield > 0 || P.dash) && !(P.dvMx > 0) && !(P.c.id === 'pilota' && P.dash)) {   // D.Va tiene su matriz y sus turbinas
    if (P.dash) { const v = Math.hypot(P.dash.vx, P.dash.vy) || 1, q = Math.atan2(P.dash.vy, P.dash.vx); if (P.c.id === 'escopetera') gpEmbiste(P, x, y); else if (v > 1) efArco(ctx, x - P.dash.vx / v * 8, y - P.dash.vy / v * 8, P.r + 26, 0.3 + 0.12 * Math.sin(game.t * 40), P.c.color, 1, q, 2.2); }   // aire que se comprime delante
    else if (c.id === 'psiquico') lgMuro(ctx, P, x, y, P.r + 27); else if (!mdProtege(P)) lgEscudo(ctx, P, x, y, P.r + 17);   // 160-llegadas.js
    ctx.globalAlpha = 1;
  }
  if (P.slotSpin || P.slotShow) drawSlotMachine(x, y - P.r - 34);
  if (c.id === 'pilota' && P.mechOn) {   // barra del blindaje sobre el mecha
    efBarrita(ctx, x, y + P.r + 9, 48, P.mechHp / P.mechMax, '#f45aa8');
  }
  if (P.reloading) {
    const f = 1 - P.reloadT / P.reloadTotal;
    const by = P.mechOn ? y + P.r + 22 : y + 27; efBarrita(ctx, x, by, 52, f, '#f7c21c');
    ctx.font = 'bold 11px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3.4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(28,16,4,.9)'; ctx.strokeText('RECARGANDO', x, by + 19); ctx.fillStyle = '#ffe9a6'; ctx.fillText('RECARGANDO', x, by + 19);
  } else if (c.kind === 'gun' && c.mag > 0 && !ultBuff('dragon') && P.ammo <= Math.ceil(magSize() * 0.2)) {
    ctx.fillStyle = '#fca5a5'; ctx.font = 'bold 11px Segoe UI, sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 3.4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(24,4,8,.92)'; const tx = `${P.ammo} ${P.ammo === 1 ? 'bala' : 'balas'} · R`; ctx.strokeText(tx, x, y + 40); ctx.fillStyle = '#ffd9d2'; ctx.fillText(tx, x, y + 40);
  }
}
const GEMA_T = [['#38b6ff', '40,170,255', 0], ['#35d978', '60,230,130', 1], ['#ff4d5e', '255,80,96', 2], ['#b06bff', '190,130,255', 1], ['#ffd23c', '255,215,80', 1], ['#ff6fb5', '255,120,190', 0]];   // tres de botín y tres más de los secretos del Reino Helado
function gemaHoja(n) {   // joya tallada vista desde arriba, dibujada una vez: mesa, corona y facetas con la luz arriba a la izquierda
  return efEstHoja('gema' + n, 112, (q, H) => {
    const col = GEMA_T[n][0], L = [6, 8, 8, 6, 10, 7][n], e = [0.76, 0.8, 1, 0.86, 1, 0.94][n], R = H * 0.86, V = (k, d = 0) => Array.from({ length: L }, (_, i) => { const a = (i + 0.5 + d) * TAU / L; return [Math.cos(a) * R * k * e, Math.sin(a) * R * k]; }), F = (P, c) => { q.fillStyle = c; q.beginPath(); P.forEach(p => q.lineTo(p[0], p[1])); q.closePath(); q.fill(); };
    const A = V(1), B = V(0.72, 0.5), C = V(0.5), luz = (x, y) => { const l = Math.hypot(x, y) || 1; return -(x * 0.55 + y * 0.83) / l; }, tono = (k, s = 0) => shade(col, clamp(k * 0.62 + s, -0.72, 0.85));
    F(V(1.09), shade(col, -0.52)); for (let i = 0; i < L; i++) { const a = A[i], b = A[(i + 1) % L], c = B[i], p = B[(i + L - 1) % L], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; F([a, b, c], tono(luz(m[0], m[1]), -0.06)); F([a, c, C[i]], tono(luz(a[0] + c[0], a[1] + c[1]), 0.12)); F([a, C[i], p], tono(luz(a[0] + p[0], a[1] + p[1]), 0.02)); F([c, C[(i + 1) % L], C[i]], tono(luz(c[0], c[1]), 0.24)); }
    const G = q.createLinearGradient(-R * 0.4, -R * 0.5, R * 0.4, R * 0.5); G.addColorStop(0, shade(col, 0.78)); G.addColorStop(0.42, shade(col, 0.25)); G.addColorStop(0.58, shade(col, -0.12)); G.addColorStop(1, shade(col, 0.45)); q.fillStyle = G; q.beginPath(); C.forEach(p => q.lineTo(p[0], p[1])); q.closePath(); q.fill();
    q.strokeStyle = 'rgba(255,255,255,.55)'; q.lineWidth = 1.6; q.stroke(); q.fillStyle = 'rgba(255,255,255,.95)'; q.beginPath(); q.ellipse(-R * 0.26 * e, -R * 0.36, R * 0.17, R * 0.07, -0.6, 0, TAU); q.fill();
  });
}
function drawGem(g, cx, cy) {
  const x = g.x - cx, y = g.y - cy;
  if (x < -30 || y < -30 || x > VW + 30 || y > VH + 30) return;
  const n = g.v >= 5 ? 2 : g.v >= 2 ? 1 : 0, s = [8.9, 10, 11.6][n], rgb = GEMA_T[n][1], low = OPT.fx === 'bajo', sd = g._js || (g._js = 1 + srnd(Math.round(g.x * 3 + g.y * 5), 5401) * 6), t = game.t + sd, c = gemaHoja(n), k = g._jn === undefined ? (g._jn = game.t, 0) : Math.min(1, (game.t - g._jn) * 4), al = 3 + 2.2 * Math.sin(t * 2.6), z = s * (k < 1 ? 0.3 + 0.7 * rkBack(k) : 1);
  if (g._jx !== undefined && g.pull && !low) { const vx = g._jx - x - cx, vy = g._jy - y - cy, L = Math.hypot(vx, vy); if (L > 1.5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 1; i < 7; i++) { const d = z * (1.1 - i * 0.13); ctx.globalAlpha = 0.6 - i * 0.085; ctx.drawImage(cdSoft(rgb), x + vx / L * i * 6 - d, y + vy / L * i * 6 - al - d, d * 2, d * 2); } ctx.restore(); } }
  if (g._jt !== game.t) { g._jt = game.t; g._jx = g._ju; g._jy = g._jv; g._ju = g.x; g._jv = g.y; }
  if (!low) { ctx.globalAlpha = 0.42; ctx.drawImage(cdSoft('6,8,18'), x - z * 0.9 + 1.5, y - z * 0.55 + 3, z * 2.1, z * 1.5); ctx.globalAlpha = 0.46 + 0.1 * Math.sin(t * 3); ctx.drawImage(cdSoft(rgb), x - z * 2.1, y - z * 1.7 + 1, z * 4.2, z * 3.7); ctx.globalAlpha = 1; }
  ctx.save(); ctx.translate(x, y - al); ctx.rotate(Math.sin(t * 1.3) * 0.32); ctx.drawImage(c, -z, -z, z * 2, z * 2); ctx.restore();
  const u = (t * 0.55) % 1; if (!low && u < 0.22) { const q = Math.sin(u / 0.22 * Math.PI) * z * 0.95, X = x - z * 0.3, Y = y - al - z * 0.4; ctx.fillStyle = '#fff'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + u * 2, d = i % 2 ? q * 0.14 : q; ctx.lineTo(X + Math.cos(a) * d, Y + Math.sin(a) * d); } ctx.fill(); }   // destello que salta de una faceta
}
// puño visto desde arriba: palma, cuatro nudillos delante y el pulgar
function drawFist(x, y, ang, sz, col) {
  if ((col === '#78716d' || col === '#1c1917' && sz > 14) && artGet('fx-golem')) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); if (col === '#78716d') goPieza(2, 0, 0, sz * 1.9); else { const R = sz * 3.8; ctx.drawImage(efEstHoja('punocole', 256, (q, H) => { const im = artGet('fx-golem'), n = im.naturalHeight; q.filter = 'hue-rotate(218deg)'; q.drawImage(im, n * 2, 0, n, n, -H, -H, H * 2, H * 2); q.filter = 'none'; q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(150,92,30,.26)'; q.fillRect(-H, -H, H * 2, H * 2); }), -R, -R, R * 2, R * 2); } ctx.restore(); return; }   // los puños del Gólem son de piedra, y los de Cole cuando golpea con la tierra
  { const T = efHoja('fx-puno', efPiel(col), 208, 208); if (T) { const s = sz * 1.5; ctx.save(); ctx.translate(x, y); if (OPT.fx !== 'bajo') { const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * 0.4; ctx.drawImage(cdSoft('0,0,0'), -s * 1.1 + sz * 0.15, -s * 1.1 + sz * 0.3, s * 2.2, s * 2.2); ctx.globalAlpha = a0; } ctx.rotate(ang); ctx.imageSmoothingQuality = 'high'; const F = efEstHoja('puno' + efPiel(col) + (sz > 26 ? 'G' : 'P'), 256, (q, H) => { const N = efHoja('fx-puno', shadeColor(efPiel(col), -0.82), 208, 208), h = H * 0.88, w = H * (sz > 26 ? 0.028 : 0.066); q.imageSmoothingQuality = 'high'; if (N) for (let i = 0; i < 12; i++) q.drawImage(N, -h + Math.cos(i * TAU / 12) * w, -h + Math.sin(i * TAU / 12) * w, h * 2, h * 2); q.drawImage(T, -h, -h, h * 2, h * 2); }), k = s / 0.88; ctx.drawImage(F, -k, -k, k * 2, k * 2); ctx.restore(); return; } }   // puño modelado (arte/enseres.py)
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const dk = shadeColor(col, -0.45), lt = shadeColor(col, 0.25);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(2, 3, sz * 1.05, sz * 0.95, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = col; ctx.strokeStyle = dk; ctx.lineWidth = Math.max(1.5, sz * 0.13);
  ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-sz * 0.9, -sz * 0.8, sz * 1.5, sz * 1.6, sz * 0.4); else ctx.rect(-sz * 0.9, -sz * 0.8, sz * 1.5, sz * 1.6); ctx.fill(); ctx.stroke();
  for (let k = 0; k < 4; k++) { const ky = -sz * 0.6 + k * sz * 0.4; ctx.beginPath(); ctx.ellipse(sz * 0.6, ky, sz * 0.32, sz * 0.21, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(-sz * 0.05, sz * 0.8, sz * 0.5, sz * 0.24, 0.3, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = lt; ctx.globalAlpha *= 0.6; ctx.beginPath(); ctx.ellipse(-sz * 0.3, -sz * 0.35, sz * 0.35, sz * 0.18, -0.4, 0, TAU); ctx.fill();
  ctx.restore();
}
function impactStar(x, y, R, a, ang) { if (artGet('fx-impacto')) { efImpacto(ctx, x, y, ang || 0, '#ffe0a0', clamp(1 - a, 0, 0.98), R * 1.5, Math.round(x * 3 + y) | 0, true); return; }
  ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.beginPath();
  for (let k = 0; k < 16; k++) { const aa = k * TAU / 16, rr = k % 2 ? R * 0.45 : R; ctx.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
// cada arma corta a su manera: efecto del golpe según el personaje (o el alienígena)
const SLASH_FX = { garras: 'tri', cazador: 'wrist', mercenario: 'katana2', caballerito: 'nail', kaiju: 'kaiju', acechador: 'xeno', lobo: 'wolf', giro: 'yoyo', respiro: 'water', capitan: 'levi', escudera: 'flail' };
function slashFx(s) {
  if (s.fx) return s.fx;
  if (s.style !== 'claw' && s.style !== 'sword' && s.style !== 'blade') return null;
  const own = s.o || P; return own && own.c ? SLASH_FX[own.c.id] || null : null;
}
function drawWeapFx(fx, s, x, y, f) {
  const prog = Math.min(1, f * 2.6), a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2, R = s.range, fl = s.flip || 1;
  const cur = fl > 0 ? a0 + (a1 - a0) * prog : a1 - (a1 - a0) * prog;
  const arcPath = (r, w, col, from = fl > 0 ? a0 : cur, to = fl > 0 ? cur : a1) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, r, from, to); ctx.stroke(); };
  ctx.lineCap = 'round';
  if (fx === 'tri') {   // tres garras de metal: tres cortes rectos y paralelos que cruzan en diagonal, con chispas
    ctx.translate(x, y); ctx.rotate(s.ang); const sw = easeOut(Math.min(1, f * 3.5)), op = Math.min(1, (1 - f) * 1.8), cola = clamp((f - 0.35) / 0.65, 0, 1) * 0.7;
    for (let k = -1; k <= 1; k++) {   // cada garra abre un surco curvo que se afila en las dos puntas: sombra de tinta, acero y filo
      const L = R * (0.92 - 0.1 * Math.abs(k)), X = R * 0.62 + k * 11, Q = u => { const v = u - 0.5; return [X + (0.25 - v * v) * R * 0.42 + v * 14 * fl, v * L * fl * 1.1]; };
      for (const [w, col, al, dx] of [[7.2, '#1b2433', 0.6, 1.2], [4.8, '#8fa3bd', 1, 0], [2.2, '#ffffff', 1, 0.8]]) { ctx.globalAlpha = op * al; ctx.fillStyle = col; ctx.beginPath(); const I = []; for (let q = 0; q <= 10; q++) { const u = cola + (sw - cola) * q / 10, h = w * Math.sin(Math.PI * Math.min(1, q / 10 * 0.96 + 0.02)) / 2, [a, b] = Q(u); ctx.lineTo(a + h + dx, b); I.push([a - h + dx, b]); } for (const [a, b] of I.reverse()) ctx.lineTo(a, b); ctx.closePath(); ctx.fill(); }
    }
    if (f < 0.4) { ctx.fillStyle = '#fde68a'; for (let k = 0; k < 5; k++) { ctx.globalAlpha = 1 - f * 2.5; ctx.fillRect(R * (0.3 + Math.random() * 0.6), (Math.random() - 0.5) * R * 0.8, 2, 2); } }
    return true;
  }
  if (fx === 'wrist') {   // cuchillas de muñeca: estocada recta hacia delante, dos hojas dentadas
    const ext = f < 0.35 ? f / 0.35 : 1 - (f - 0.35) / 0.65, L = R * (0.35 + 0.65 * ext);
    ctx.translate(x, y); ctx.rotate(s.ang); ctx.globalAlpha = Math.min(1, (1 - f) * 2.5);
    for (const sy of [-4, 4]) {
      ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(14, sy - 2); for (let k = 18; k < L - 8; k += 7) { ctx.lineTo(k, sy - 2); ctx.lineTo(k + 3.5, sy - 4.5); } ctx.lineTo(L, sy); ctx.lineTo(14, sy + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (OPT.fx === 'bajo') { ctx.globalAlpha = (1 - f) * 0.4; ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(L, 0); ctx.stroke(); }
    return true;
  }
  if (fx === 'katana2') {   // dos katanas: un corte en X
    ctx.translate(x, y); ctx.rotate(s.ang); const sw = Math.min(1, f * 3);
    for (const [k, d] of [[-1, 0], [1, 0.12]]) {
      const ss = Math.max(0, Math.min(1, (f - d) * 3.4)); if (ss <= 0) continue;
      const ox = R * 0.3, oy = -R * 0.5 * k, ex = R * 0.95, ey = R * 0.5 * k, tx = ox + (ex - ox) * ss, ty = oy + (ey - oy) * ss;
      ctx.globalAlpha = (1 - f) * 0.6; ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.globalAlpha = 1 - f; ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 2.5; ctx.stroke();
    }
    void sw; return true;
  }
  if (fx === 'nail') return chNailDraw(s, x, y, f);   // aguijón (36-caballerito.js)
  if (fx === 'jsfist') return jsFistSlash(s, x, y, f, R, fl);   // Josuke (79-josuke.js)
  if (fx === 'lvclaw') return lvClawSlash(s, x, y, f, R, fl);   // Lord Sonrisa (78-verity.js)
  if (fx === 'kaiju') {   // zarpazo enorme: tres surcos gruesos con brillo naranja
    ctx.globalAlpha = 1 - f;
    for (let k = 0; k < 3; k++) { const r = R * (0.55 + k * 0.17), f0 = fl > 0 ? a0 : cur, f1 = fl > 0 ? cur : a1; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(80,150,255,.55)'; efSurco(ctx, x, y, r, f0, f1, 24, 5230 + k); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = k === 1 ? '#f4f9ff' : '#b9dcff'; efSurco(ctx, x, y, r, f0, f1, 10, 5240 + k); }
    kjClawFx(s, x, y, f, R);
    return true;
  }
  if (fx === 'xeno') {   // alienígena: un golpe sí y otro no es la cola, una estocada negra con punta; si no, garras con gotas de ácido
    if (fl < 0) {
      const ext = f < 0.3 ? f / 0.3 : 1 - (f - 0.3) / 0.7, L = R * 1.15 * ext; ctx.translate(x, y); ctx.rotate(s.ang + Math.sin(f * 9) * 0.06); ctx.globalAlpha = 1;
      ctx.strokeStyle = '#18181b'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(L * 0.5, 10, L - 10, 0); ctx.stroke();
      ctx.fillStyle = '#27272a'; ctx.beginPath(); ctx.moveTo(L - 14, -7); ctx.lineTo(L + 8, 0); ctx.lineTo(L - 14, 7); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#52525b'; ctx.lineWidth = 1; ctx.stroke();
    } else {
      ctx.globalAlpha = 1 - f; for (let k = 0; k < 2; k++) { const r = R * (0.65 + k * 0.2); arcPath(r, 5, '#3f3f46'); arcPath(r, 1.6, '#a1a1aa'); }
      ctx.fillStyle = '#a3e635'; for (let k = 0; k < 3; k++) { const a = s.ang + (k - 1) * 0.35, r = R * (0.6 + f * 0.5); circle(x + Math.cos(a) * r, y + Math.sin(a) * r + f * 12, 2.4); ctx.fill(); }
    }
    return true;
  }
  if (fx === 'wolf') {   // lobo: zarpazo de cuatro garras paralelas; la de dentro muerde más hondo y cada una llega un instante después
    const an = s.ang;
    for (let k = 0; k < 4; k++) { const q = clamp(f * 2.6 - k * 0.12, 0, 1), d = (k - 1.6) * R * 0.17, r = R * (0.62 - Math.abs(k - 1.4) * 0.05), h = 0.86 - Math.abs(k - 1.4) * 0.12, a0 = an - h * fl, a1 = an + (-h + 2 * h * (1 - (1 - q) * (1 - q))) * fl; if (q > 0.04) efZarpa(ctx, x + Math.cos(an) * d, y + Math.sin(an) * d, r, Math.min(a0, a1), Math.max(a0, a1), 7.5 - Math.abs(k - 1.4), '#7c8ea8', Math.min(1, (1 - f) * 2), '#f8fbff'); }
    return true;
  }
  if (fx === 'yoyo') {   // dos yoyós de acero que salen con su cuerda siguiendo el barrido
    ctx.globalAlpha = Math.min(1, (1 - f) * 2.5); const ext = Math.sin(Math.min(1, f * 1.4) * Math.PI);
    for (const off of [-0.2, 0.2]) {
      const a = cur + off, r = R * (0.35 + 0.65 * ext), yx = x + Math.cos(a) * r, yy = y + Math.sin(a) * r;
      efYoyo(ctx, yx, yy, 10, f * 1.3 + off, x, y, ctx.globalAlpha);
      ctx.globalAlpha *= 0.35; arcPath(r, 6, '#cbd5e1', a - 0.5 * fl, a); ctx.globalAlpha = Math.min(1, (1 - f) * 2.5);
    }
    return true;
  }
  if (fx === 'water') {   // respiración del agua: una ola azul con espuma y gotas
    ctx.globalAlpha = 1 - f * 0.8;
    const g = ctx.createRadialGradient(x, y, R * 0.4, x, y, R); g.addColorStop(0, 'rgba(56,189,248,0)'); g.addColorStop(0.7, 'rgba(14,165,233,.75)'); g.addColorStop(1, 'rgba(224,242,254,.95)');
    arcPath(R * 0.78, 18, g); arcPath(R * 0.92, 3, '#f0f9ff');
    ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2; const from = fl > 0 ? a0 : cur, to = fl > 0 ? cur : a1;
    for (let a = from; a < to; a += 0.28) { ctx.beginPath(); ctx.arc(x + Math.cos(a) * R * 0.86, y + Math.sin(a) * R * 0.86, 5, a, a + Math.PI); ctx.stroke(); }
    ctx.fillStyle = '#7dd3fc'; for (let k = 0; k < 4; k++) { const a = cur + rand(-0.3, 0.3), r = R * (0.85 + f * 0.4); circle(x + Math.cos(a) * r, y + Math.sin(a) * r, 2.5); ctx.fill(); }
    return true;
  }
  if (fx === 'levi') {   // dos hojas finas: dos arcos rápidos cruzados con gas
    ctx.globalAlpha = 1 - f;
    arcPath(R * 0.85, 2.2, '#f1f5f9'); arcPath(R * 0.85, 7, 'rgba(203,213,225,.3)');
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.15 * fl); ctx.translate(-x, -y); arcPath(R * 0.68, 2.2, '#e2e8f0'); ctx.restore();
    if (f < 0.5) { ctx.fillStyle = 'rgba(241,245,249,.35)'; for (let k = 0; k < 3; k++) { circle(x - Math.cos(s.ang) * (14 + k * 8), y - Math.sin(s.ang) * (14 + k * 8), 6 + k * 2); ctx.fill(); } }
    return true;
  }
  if (fx === 'flail') {   // mangual cohete: la bola de pinchos gira en arco unida por la cadena, con su propulsor
    const bx = x + Math.cos(cur) * R * 0.92, by = y + Math.sin(cur) * R * 0.92, hx = x + Math.cos(cur) * 16, hy = y + Math.sin(cur) * 16;
    ctx.globalAlpha = Math.min(1, (1 - f) * 2.5);
    ctx.strokeStyle = 'rgba(251,191,36,.35)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x, y, R * 0.92, fl > 0 ? a0 : cur, fl > 0 ? cur : a1); ctx.stroke();   // estela
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(hx, hy); ctx.stroke();   // mango
    if (!efCadena(ctx, hx, hy, bx, by, 8, game.t, 0.9)) { ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 2; ctx.setLineDash([3, 2]); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]); }   // cadena
    const ta = cur - fl * Math.PI / 2; ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(bx + Math.cos(ta + 0.4) * 9, by + Math.sin(ta + 0.4) * 9); ctx.lineTo(bx + Math.cos(ta) * (22 + Math.random() * 8), by + Math.sin(ta) * (22 + Math.random() * 8)); ctx.lineTo(bx + Math.cos(ta - 0.4) * 9, by + Math.sin(ta - 0.4) * 9); ctx.fill();   // fuego del cohete
    ctx.fillStyle = '#fde68a'; circle(bx + Math.cos(ta) * 11, by + Math.sin(ta) * 11, 3.5); ctx.fill();
    ctx.fillStyle = '#d1d5db'; for (let k = 0; k < 8; k++) { const aa = k * TAU / 8 + game.t * 8; ctx.beginPath(); ctx.moveTo(bx + Math.cos(aa - 0.25) * 9, by + Math.sin(aa - 0.25) * 9); ctx.lineTo(bx + Math.cos(aa) * 15, by + Math.sin(aa) * 15); ctx.lineTo(bx + Math.cos(aa + 0.25) * 9, by + Math.sin(aa + 0.25) * 9); ctx.fill(); }
    hcirc(bx, by, 10, '#6b7280', '#1f2937', 2); hcirc(bx - 3, by - 3, 3, 'rgba(255,255,255,.5)');
    if (prog >= 1 && f < 0.6) { ctx.globalAlpha = 1 - f / 0.6; ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3; efCirc(ctx, bx, by, 14 + f * 50); }
    return true;
  }
  if (fx === 'imp') {   // impostor: un golpe es un cuchillazo y el siguiente la lengua roja afilada
    ctx.translate(x, y);
    if (fl > 0) {
      ctx.rotate(cur); ctx.globalAlpha = 1 - f * 0.6;
      ctx.save(); ctx.rotate(-s.arc * 0.25 * fl); ctx.globalAlpha *= 0.35; ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, R * 0.8, -s.arc * 0.3, 0); ctx.stroke(); ctx.restore();
      ctx.fillStyle = '#1f2937'; ctx.fillRect(10, -3, 12, 6);   // mango
      ctx.fillStyle = '#e5e7eb'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(22, -4); ctx.lineTo(R * 0.85, -1); ctx.lineTo(R * 0.95, 2); ctx.lineTo(22, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(24, -3, R * 0.55, 1.2);
    } else {
      const ext = f < 0.35 ? f / 0.35 : 1 - (f - 0.35) / 0.65, L = R * 1.1 * ext; ctx.rotate(s.ang);
      ctx.strokeStyle = '#991b1b'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(8, 0); ctx.quadraticCurveTo(L * 0.5, Math.sin(f * 20) * 6, L - 8, 0); ctx.stroke();
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4.5; ctx.stroke();
      ctx.fillStyle = '#fca5a5'; ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(L - 12, -6); ctx.lineTo(L + 12, 0); ctx.lineTo(L - 12, 6); ctx.closePath(); ctx.fill(); ctx.stroke();   // punta afilada
      ctx.fillStyle = 'rgba(254,202,202,.8)'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(L * (0.3 + k * 0.2), Math.sin(f * 20 + k) * 3 + 4, 1.5, 0, TAU); ctx.fill(); }   // babas
    }
    return true;
  }
  if (fx === 'hoof') {   // casco de caballo: puñetazo con herradura y onda morada
    const ext = f < 0.35 ? f / 0.35 : 1 - (f - 0.35) / 0.65, L = R * 0.85 * ext + 10, oy = 8 * fl;
    ctx.translate(x, y); ctx.rotate(s.ang); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(6, oy); ctx.lineTo(L, oy * 0.4); ctx.stroke();
    hell(L + 3, oy * 0.4, 8, 7, 0, '#292524', '#0c0a09', 1.5); ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(L + 3, oy * 0.4, 5, -1.9, 1.9); ctx.stroke();
    if (f > 0.25) { const q = (f - 0.25) / 0.75; ctx.globalAlpha = 1 - q; ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(R * 0.85, 0, 8 + q * 26, -1.3, 1.3); ctx.stroke(); }
    return true;
  }
  // ---- alienígenas del reloj
  if (fx === 'speed') {   // supervelocidad: varias estelas azules superpuestas
    ctx.globalAlpha = 1 - f;
    for (let k = 0; k < 5; k++) { ctx.save(); ctx.translate(x, y); ctx.rotate((k - 2) * 0.18 * fl); ctx.translate(-x, -y); arcPath(R * (0.5 + k * 0.1), 2.5, k % 2 ? '#93c5fd' : '#1d4ed8'); ctx.restore(); }
    return true;
  }
  if (fx === 'ghost') {   // fantasma: zarcillos blanquecinos ondulados
    ctx.globalAlpha = (1 - f) * 0.85; ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 4;
    for (let k = 0; k < 4; k++) { const a = s.ang + (k - 1.5) * s.arc / 4; ctx.beginPath(); for (let t = 0; t <= 1; t += 0.1) { const r = R * t * Math.min(1, f * 3), w = Math.sin(t * 8 + f * 10 + k) * 8; ctx.lineTo(x + Math.cos(a) * r - Math.sin(a) * w, y + Math.sin(a) * r + Math.cos(a) * w); } ctx.stroke(); }
    ctx.fillStyle = 'rgba(167,139,250,.25)'; circle(x + Math.cos(s.ang) * R * 0.6, y + Math.sin(s.ang) * R * 0.6, R * 0.3); ctx.fill();
    return true;
  }
  if (fx === 'vine') {   // látigo de enredadera: una liana que restalla con hojas
    const ext = f < 0.4 ? f / 0.4 : 1, L = R * ext, wob = (1 - f) * 18 * fl;
    ctx.translate(x, y); ctx.rotate(s.ang); ctx.globalAlpha = Math.min(1, (1 - f) * 2);
    ctx.strokeStyle = '#3f6212'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(10, 0); ctx.bezierCurveTo(L * 0.35, -wob, L * 0.7, wob, L, 0); ctx.stroke();
    ctx.strokeStyle = '#84cc16'; ctx.lineWidth = 3; ctx.stroke();
    for (let k = 1; k < 5; k++) { const t = k / 5, lx = L * t, ly = (t < 0.5 ? -wob : wob) * Math.sin(t * Math.PI) * 0.8; hell(lx, ly + (k % 2 ? -5 : 5), 5, 2.5, k % 2 ? -0.6 : 0.6, '#a3e635'); }
    return true;
  }
  if (fx === 'fierce') {   // bestia: zarpazos anaranjados irregulares
    ctx.globalAlpha = 1 - f;
    for (let k = 0; k < 3; k++) { const r = R * (0.55 + k * 0.17); arcPath(r, 6, 'rgba(234,88,12,.55)'); arcPath(r, 2, '#fed7aa'); }
    return true;
  }
  if (fx === 'quad') {   // cuatro brazos: cuatro puñetazos rojos que impactan a la vez
    ctx.translate(x, y); ctx.rotate(s.ang); const ext = f < 0.35 ? f / 0.35 : 1 - (f - 0.35) / 0.65;
    for (const [oy, d] of [[-22, 0.8], [-8, 1], [8, 1], [22, 0.8]]) { const L = R * 0.85 * d * ext + 12; ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(6, oy * 0.6); ctx.lineTo(L, oy); ctx.stroke(); hcirc(L, oy, 8, '#dc2626', '#7f1d1d', 1.5); }
    if (f > 0.3 && f < 0.6) { ctx.globalAlpha = 0.6; ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3; efCirc(ctx, R * 0.85, 0, 26 * (f - 0.25) * 3); }
    return true;
  }
  return false;
}
function drawSlash(s, cx, cy) {
  if (s._f3 && s._f3 === T3.f && s.style !== 'strum') return;   // en 3D: 178-tresd-golpes.js
  if (s.style === 'uni') { irUniFx(s, cx, cy); return; }   // Unirrayo de Iron Man (83-ironman.js)
  if (s.style === 'raf') { efRafaga(ctx, s.x - cx, s.y - cy, s.ang, s.range, s.t / s.life, s.color); return; }   // rastro de quien aparece de golpe en otro sitio
  Fulgor.slash(s,s.x-cx,s.y-cy,s.t/s.life);
  const f = s.t / s.life, x = s.x - cx, y = s.y - cy;
  ctx.save();
  if (s.style === 'glc') { glSlashFx(s, x, y, f); ctx.restore(); return; }   // construcciones de la Forjadora (43-forjadora.js)
  if (s.style === 'chaosblades') { drawChaosSwing(s, x, y, f); ctx.restore(); return; }
  if (s.style === 'strum') { drawStrumFx(s, x, y, f); ctx.restore(); return; }
  if (s.style === 'deku') { drawDekuSlash(s, x, y, f); ctx.restore(); return; }
  if (s.style === 'punch' && (s.o || P) && (s.o || P).c.id === 'arrendajo') arPunchFx(s);
  if (s.style === 'punch' && (s.o || P) && (s.o || P).c.id === 'mapache') mpPunchFx(s);
  if (s.style === 'punch' && (s.o || P) && (s.o || P).c.id === 'coloso') coPunchFx(s);
  if (s.style === 'punch' && (s.o || P) && (s.o || P).c.id === 'boxeador') bxPunchFx(s);
  if (s.style === 'punch' && (s.o || P) && (s.o || P).c.id === 'paragon') pgPunchFx(s);
  if (s.style === 'punch' && (s.o || P) && (s.o || P).c.id === 'broly') blPunchFx(s);
  if (s.style === 'punch' && (s.o || P) && (s.o || P).c.id === 'titan') ivPunchFx(s);   // Invincible (95-invencible.js)
  if (s.style === 'punch' && (s.o || P) && (s.o || P).c.id === 'hermano') aoPunchFx(s);   // aire comprimido (93-todo.js)
  if (s.style === 'punch' && (s.o || P) && (s.o || P).c.id === 'cole') cnPunchFx(s);
  if (s.style === 'punch' && (s.o || P) && (s.o || P).c.id === 'dio') diPunchFx(s);
  if (s.style === 'blade' && (s.o || P) && (s.o || P).c.id === 'minero') { mnSwingFx(s); mnBarre(ctx, s, x, y, f); ctx.restore(); return; }
  if (s.style === 'blade' && (s.o || P) && (s.o || P).c.id === 'kai') kaSlashFx(s, x, y, f);
  if (s.style === 'blade' && (s.o || P) && (s.o || P).c.id === 'jay') jySwingFx(s, x, y, f);
  if (s.style === 'blade' && (s.o || P) && (s.o || P).c.id === 'espartano') spSwingFx(s);
  if (s.style === 'shock' && s.color === '#58cc02' && (s.o || P) && (s.o || P).c.id === 'duo') { dyYellFx(s, x, y, f); ctx.restore(); return; }   // grito de Duo (51-duo.js)
  if (s.style === 'shock' && s.color === '#93c5fd' && (s.o || P) && (s.o || P).c.id === 'arrendajo') { ctx.restore(); return; }   // el grito lo dibuja 31-arrendajo.js
  if (s.style === 'blade' && (s.o || P) && (s.o || P).c.id === 'aventurero') avSlashFx(s, x, y, f);
  if (s.style === 'blade' && (s.o || P) && (s.o || P).c.id === 'escudera') { brFlailFx(s, x, y, f); ctx.restore(); return; }
  { const own = s.o || P; if (own && own.c && own.c.id === 'enten' && s.style === 'blade' && etSlashFx(s, x, y, f)) { ctx.restore(); return; } }   // pincelada de tinta y oro (92-enten.js)
  { const own = s.o || P; if (own && own.c && HELD_W[own.c.id] && HELD_STY.has(s.style) && s.follow && !(own.c.id === 'mercenario' && own.mode !== 'katanas')) { drawHeldTrail(s, x, y, f); ctx.restore(); return; } }   // solo la estela: el arma es la de la mano
  { const own = s.o || P; if (own && own.c && own.c.id === 'blaster' && (s.style === 'punch' || s.style === 'kick') && bzSlashFx(s, x, y, f)) { ctx.restore(); return; } }   // Speed Blaster (91-blaster.js)
  { const own = s.o || P; if (own && own.c && own.c.id === 'omni' && (s.fx || s.style === 'punch') && omSlashFx(s, x, y, f)) { ctx.restore(); return; } }   // golpes de cada alien (89-omni.js)
  { const fx = slashFx(s); if (fx && drawWeapFx(fx, s, x, y, f)) { ctx.restore(); return; } }
  if (s.style === 'blade' || s.style === 'saw') {
    const prog = Math.min(1, f * 2.2), ease = 1 - (1 - prog) * (1 - prog);
    const a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2, cur = s.flip > 0 ? a0 + (a1 - a0) * ease : a1 - (a1 - a0) * ease;
    const own = s.o || P, id = own ? own.c.id : '';
    // estela del barrido
    if (!efTajo(ctx, x, y, s.range * 0.98, cur, (a1 - a0) * ease, s.flip > 0 ? 1 : -1, f, s.green ? '#4ade80' : s.style === 'saw' ? '#fb923c' : id === 'aventurero' ? avTono(own) : '#7cc8ff', Math.min(1, (1 - f) * 1.8))) {
    ctx.globalAlpha = (1 - f) * 0.55; ctx.lineCap = 'round';
    ctx.strokeStyle = s.green ? '#86efac' : s.style === 'saw' ? '#fdba74' : '#e0f2fe'; ctx.lineWidth = s.style === 'saw' ? 10 : 14;
    ctx.beginPath(); if (s.flip > 0) ctx.arc(x, y, s.range * 0.78, a0, cur); else ctx.arc(x, y, s.range * 0.78, cur, a1); ctx.stroke(); }
    ctx.globalAlpha = Math.min(1, (1 - f) * 2);
    // la espada (o martillo) girando
    ctx.save(); ctx.translate(x, y); ctx.rotate(cur);
    const L = s.range * 0.95;
    if (id === 'medico' && artGet('fx-filos')) { }   // la sierra la lleva en la mano (16-animaciones.js, 'slash')
    else if (id === 'paladin') {   // el martillo-cohete del cruzado: mango largo, cabeza enorme con bordes dorados y propulsor
      if (efMazo(ctx, 0, L - 14, 50)) { for (const q of [-1, 0, 1]) efLengua(ctx, 'azul', L - 36, q * 7, 26 + 8 * Math.sin(game.t * 40 + q * 2), Math.PI, game.t + q, 0.9); } else {
      ctx.fillStyle = '#334155'; ctx.fillRect(8, -3.5, L - 26, 7); ctx.fillStyle = '#ca8a04'; for (let k = 20; k < L - 30; k += 18) ctx.fillRect(k, -3.5, 4, 7);
      const hx = L - 30, hw = 34, hh = 46; ctx.fillStyle = '#64748b'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2; ctx.fillRect(hx, -hh / 2, hw, hh); ctx.strokeRect(hx, -hh / 2, hw, hh);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(hx + 4, -hh / 2 + 4, hw - 8, hh - 8); ctx.fillStyle = '#ca8a04'; ctx.fillRect(hx, -hh / 2, hw, 5); ctx.fillRect(hx, hh / 2 - 5, hw, 5); ctx.fillRect(hx + hw / 2 - 3, -hh / 2, 6, hh);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(hx - 8, -9, 8, 18); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(56,189,248,.8)'; ctx.beginPath(); ctx.moveTo(hx - 8, -7); ctx.lineTo(hx - 24 - Math.random() * 8, 0); ctx.lineTo(hx - 8, 7); ctx.closePath(); ctx.fill(); ctx.restore(); }
    } else if (id === 'aventurero' || id === 'explorador') {   // espada dorada de Finn / espada maestra
      const gold = id === 'aventurero', grass = gold && own.grass > 0;
      ctx.fillStyle = grass ? '#4ade80' : gold ? '#facc15' : '#e2e8f0'; ctx.strokeStyle = grass ? '#166534' : gold ? '#a16207' : '#475569'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(18, -4); ctx.lineTo(L - 10, -3); ctx.lineTo(L, 0); ctx.lineTo(L - 10, 3); ctx.lineTo(18, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(20, -1.2, L - 34, 1.4);
      ctx.fillStyle = gold ? '#a16207' : '#4338ca'; ctx.beginPath(); ctx.moveTo(12, -10); ctx.lineTo(18, -4); ctx.lineTo(18, 4); ctx.lineTo(12, 10); ctx.lineTo(15, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = gold ? '#7c2d12' : '#1e3a8a'; ctx.fillRect(3, -2.5, 10, 5); if (!gold) { ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(15, 0, 2, 0, TAU); ctx.fill(); }
    } else if (id === 'minero') {   // pico pixelado del material que tenga (madera → piedra → hierro → diamante → netherita)
      const tr = TIERS[own.tier || 0] || TIERS[0], px = 5, hl = L * 0.82;
      ctx.fillStyle = '#5b3a1a'; for (let k = 8; k < hl; k += px) ctx.fillRect(k, -2.5, px, 5);           // mango de madera a cuadros
      ctx.fillStyle = '#7c4a2d'; for (let k = 8; k < hl; k += px * 2) ctx.fillRect(k, -2.5, px, 2.5);
      const dk = shade(tr.col, -0.4), lt = shade(tr.col, 0.35);
      for (let j = -5; j <= 5; j++) {   // cabeza en media luna, perpendicular al mango, hecha de píxeles
        const xo = -Math.round(j * j * 0.24) * px, bx = hl + xo - px / 2, by = j * px - px / 2;
        ctx.fillStyle = '#1f1f1f'; ctx.fillRect(bx - 1, by - 1, px + 2, px + 2);
        ctx.fillStyle = Math.abs(j) === 5 ? dk : j < 0 ? lt : tr.col; ctx.fillRect(bx, by, px, px);
        if (Math.abs(j) < 4) { ctx.fillStyle = dk; ctx.fillRect(bx - px, by, px, px); }
      }
      if ((own.tier || 0) >= 3) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = (own.tier || 0) === 3 ? 'rgba(103,232,249,.25)' : 'rgba(168,85,247,.22)'; circle(hl - 6, 2, 16); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
    } else if (id === 'triplet') {   // bate de madera
      const g2 = ctx.createLinearGradient(0, -6, 0, 6); g2.addColorStop(0, '#e7c08a'); g2.addColorStop(1, '#a16207'); ctx.fillStyle = g2; ctx.strokeStyle = '#5b3a1a'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(8, -2.5); ctx.lineTo(L * 0.45, -3); ctx.quadraticCurveTo(L - 4, -8, L, -4); ctx.lineTo(L, 4); ctx.quadraticCurveTo(L - 4, 8, L * 0.45, 3); ctx.lineTo(8, 2.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1f2937'; ctx.fillRect(8, -3, 14, 6);
    } else if (id === 'espartano' && artGet('fx-hacha')) { const k = (L + 2) / 150; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(artGet('fx-hacha'), 4 - 15 * k, -104 * k, 200 * k, 160 * k);
    } else if (id === 'espartano') {   // hacha con el filo de hielo
      ctx.fillStyle = '#4a2f1d'; ctx.fillRect(8, -2.5, L - 12, 5); ctx.fillStyle = '#9ca3af'; ctx.fillRect(L * 0.55, -3, 5, 6);
      ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(L - 18, -3); ctx.quadraticCurveTo(L - 22, -20, L - 4, -24); ctx.quadraticCurveTo(L + 8, -10, L + 2, 2); ctx.lineTo(L - 6, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(L - 4, -23); ctx.quadraticCurveTo(L + 7, -10, L + 2, 1); ctx.stroke();
    } else if (id === 'segador') {   // guadaña: palo largo y hoja curva
      ctx.fillStyle = '#292524'; ctx.fillRect(4, -2.5, L, 5);
      ctx.fillStyle = '#d1d5db'; ctx.strokeStyle = '#374151'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(L, -2); ctx.quadraticCurveTo(L - 6, -34, L - 40, -40); ctx.quadraticCurveTo(L - 14, -24, L - 6, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = s.green ? '#86efac' : '#e5e7eb'; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(18, -3.5); ctx.lineTo(L - 8, -2.5); ctx.lineTo(L, 0); ctx.lineTo(L - 8, 2.5); ctx.lineTo(18, 3.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = id === 'espadachin' ? '#fde047' : '#a16207'; ctx.fillRect(13, -8, 4, 16);
      ctx.fillStyle = '#3f2a14'; ctx.fillRect(4, -2.5, 10, 5);
      if (id === 'espadachin') { ctx.fillStyle = '#fde047'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const aa = k * Math.PI / 5, rr = k % 2 ? 4 : 9; ctx.lineTo(L + Math.cos(aa) * rr, Math.sin(aa) * rr); } ctx.closePath(); ctx.fill(); }
      if (s.style === 'saw') { ctx.fillStyle = '#f97316'; for (let k = 18; k < L; k += 7) ctx.fillRect(k, -6, 3, 3); }
    }
    ctx.restore();
  } else if (s.style === 'claw' || s.style === 'sword') {
    const pg = Math.min(1, f * 3), z0 = s.ang - s.arc / 2, z1 = s.ang + s.arc / 2, zc = s.flip > 0 ? z0 + (z1 - z0) * pg : z1 - (z1 - z0) * pg;
    if (s.style === 'sword' && efTajo(ctx, x, y, s.range * 0.97, zc, (z1 - z0) * pg, s.flip > 0 ? 1 : -1, f, '#9fc4e8', Math.min(1, (1 - f) * 1.8))) { ctx.restore(); return; }
    if (s.style === 'claw') { const al = Math.min(1, (1 - f) * 1.7), u = Math.max(0, f - 0.4) * 0.7, A = s.flip > 0 ? z0 + (z1 - z0) * u : z1 - (z1 - z0) * u; for (let k = 0; k < 3; k++) efZarpa(ctx, x, y, s.range * (0.58 + k * 0.17), A + (zc - A) * 0.04 * (k - 1), zc, s.range * 0.035 * (1.3 - Math.abs(k - 1) * 0.3), '#6fc6ff', al); ctx.restore(); return; }
    ctx.globalAlpha = 1 - f;
    ctx.lineCap = 'round';
    const layers = s.style === 'sword' ? 2 : 3;
    for (let k = 0; k < layers; k++) {
      const r = s.range * (s.style === 'sword' ? 0.8 + k * 0.15 : 0.62 + k * 0.17);
      const a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2;
      ctx.strokeStyle = s.style === 'sword' ? (k ? '#e5e7eb' : '#fff') : (k === 1 ? '#ffffff' : '#bae6fd'); ctx.lineWidth = s.style === 'sword' ? 6 - k * 3 : 5 - k;
      ctx.beginPath();
      const prog = Math.min(1, f * 3);
      if (s.flip > 0) ctx.arc(x, y, r, a0, a0 + (a1 - a0) * prog); else ctx.arc(x, y, r, a1 - (a1 - a0) * prog, a1);
      ctx.stroke();
    }
  } else if (s.style === 'saber') {   // espada de plasma: arco rojo brillante con el centro blanco
    const prog = Math.min(1, f * 2.6), a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2, cur = s.flip > 0 ? a0 + (a1 - a0) * prog : a1 - (a1 - a0) * prog;
    const hecho = efTajo(ctx, x, y, s.range * 0.98, cur, (a1 - a0) * prog, s.flip > 0 ? 1 : -1, f, '#ff2f2f', Math.min(1, (1 - f) * 1.8)); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    if (!hecho) for (const [w, col] of [[16, 'rgba(220,38,38,.35)'], [8, 'rgba(248,113,113,.8)'], [3, '#fff']]) {
      ctx.globalAlpha = 1 - f; ctx.strokeStyle = col; ctx.lineWidth = w;
      ctx.beginPath(); if (s.flip > 0) ctx.arc(x, y, s.range * 0.8, a0, cur); else ctx.arc(x, y, s.range * 0.8, cur, a1); ctx.stroke();
    }
    ctx.globalAlpha = 1 - f * 0.5;
    for (const [w, col] of [[9, 'rgba(239,68,68,.6)'], [3, '#fee2e2']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + Math.cos(cur) * 18, y + Math.sin(cur) * 18); ctx.lineTo(x + Math.cos(cur) * s.range, y + Math.sin(cur) * s.range); ctx.stroke(); }
  } else if (s.style === 'dirt') {   // zarpazo del topo: anillo de tierra y arañazos alrededor
    if (artGet(EF_TZ)) {   // el suelo salta en pedazos: polvo, terrones que vuelan con su sombra y arañazos
      const al = Math.min(1, (1 - f) * 1.8), sd = Math.round((s.ang + 9) * 97); efOnda(ctx, x, y, s.range * (0.4 + 0.6 * f), f * 0.8, '#b98a4e', al * 0.9, true);
      for (let k = 0; k < 14; k++) { const a = srnd(k, sd) * TAU, u = Math.min(1, f * 1.5), r = s.range * (0.35 + 0.75 * srnd(k, sd + 1)) * (1 - (1 - u) * (1 - u)), z = Math.sin(Math.PI * u) * (14 + 18 * srnd(k, sd + 2)), P2 = EF_PIEDRA[2 + k % 4], X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r, h = 7 - z * 0.08; ctx.globalAlpha = al * 0.4; ctx.drawImage(cdSoft('0,0,0'), X + z * 0.3 - h, Y + z * 0.5 - h, h * 2, h * 2); ctx.globalAlpha = al; efTrozo(ctx, P2[0], P2[1], P2[2], X, Y, (0.22 + 0.2 * srnd(k, sd + 3)) * (1 + z * 0.012), k + f * 6 * (k % 2 ? 1 : -1)); }
      for (let k = 0; k < 3; k++) { const a = s.ang + k * TAU / 3 + f * 1.4 * s.flip; for (const q of [0.62, 0.76, 0.9]) efZarpa(ctx, x, y, s.range * q * (0.8 + 0.2 * Math.min(1, f * 3)), a, a + 0.95, s.range * 0.026, '#e0b878', al * 0.9, '#fff6df'); }
      ctx.restore(); return;
    }
    ctx.globalAlpha = 1 - f;
    ctx.strokeStyle = 'rgba(161,98,7,.55)'; ctx.lineWidth = 10 * (1 - f) + 2; efCirc(ctx, x, y, s.range * (0.45 + f * 0.55));
    ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (let k = 0; k < 6; k++) { const a = s.ang + k * TAU / 6 + f * 2 * s.flip, r0 = s.range * 0.35, r1 = s.range * (0.65 + f * 0.3); ctx.beginPath(); ctx.arc(x, y, (r0 + r1) / 2, a, a + 0.5); ctx.stroke(); }
    ctx.fillStyle = '#78350f'; for (let k = 0; k < 10; k++) { const a = k * 0.63 + s.ang, r = s.range * (0.5 + f * 0.5); circle(x + Math.cos(a) * r, y + Math.sin(a) * r, 3.5 * (1 - f) + 1); ctx.fill(); }
  } else if (s.style === 'bite') {   // mordisco: dos quijadas que se abren y se cierran de golpe, con colmillos curvos que encajan entre sí
    const z = clamp(s.range / 62, 0.85, 1.7), op = f < 0.22 ? f / 0.22 : Math.max(0, 1 - ((f - 0.22) / 0.2) ** 2), gap = (3 + 25 * op) * z, d = s.range * 0.66, al = f > 0.6 ? (1 - f) / 0.4 : 1, w = 27 * z;
    ctx.save(); ctx.translate(x + Math.cos(s.ang) * d, y + Math.sin(s.ang) * d); ctx.rotate(s.ang); ctx.lineJoin = 'round';
    for (const sg of [-1, 1]) { ctx.save(); ctx.scale(1, sg); ctx.globalAlpha = al;
      const q = ctx.createLinearGradient(0, gap - 2, 0, gap + 15 * z); q.addColorStop(0, '#e0525c'); q.addColorStop(0.55, '#96202e'); q.addColorStop(1, 'rgba(60,8,16,0)'); ctx.fillStyle = q;
      ctx.beginPath(); ctx.moveTo(-w, gap + 9 * z); ctx.quadraticCurveTo(-w * 0.5, gap + 1.5 * z, 0, gap + 2 * z); ctx.quadraticCurveTo(w * 0.9, gap + 1.5 * z, w * 1.25, gap + 6 * z); ctx.quadraticCurveTo(w * 1.3, gap + 14 * z, w * 0.6, gap + 14 * z); ctx.quadraticCurveTo(-w * 0.4, gap + 17 * z, -w, gap + 9 * z); ctx.fill();
      for (let k = 0; k < 6; k++) { const u = k / 5, tx = (-0.7 + 1.78 * u) * w + sg * 1.6 * z, L = (k === 4 ? 17 : k === 2 ? 11.5 : 8.5) * z, b = (k === 4 ? 4 : 3) * z, ty = gap + 4.5 * z; ctx.fillStyle = '#fbf4e2'; ctx.strokeStyle = '#4a1019'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(tx - b, ty); ctx.quadraticCurveTo(tx - b * 0.7, ty - L * 0.5, tx - b * 0.9, ty - L); ctx.quadraticCurveTo(tx + b * 0.9, ty - L * 0.55, tx + b, ty); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(150,96,60,.3)'; ctx.fillRect(tx - b, ty - 2 * z, b * 2, 2 * z); }
      ctx.restore(); }
    if (f > 0.4) { const u = (f - 0.4) / 0.6; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - u) * 0.9; for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.3 + srnd(k, 4121) * 0.5, r0 = (9 + u * 26) * z, r1 = r0 + (13 * (1 - u) + 3) * z * (0.6 + srnd(k, 4122)); ctx.strokeStyle = k % 2 ? '#ffd9c8' : '#ff6b5e'; ctx.lineWidth = 2.4 * (1 - u) * z; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.8); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * 0.8); ctx.stroke(); } }
    ctx.restore();
  } else if (s.style === 'kick') {   // patada giratoria: una pierna con su pie que da la vuelta
    const ang = s.ang + f * TAU, L = s.range, k = 1 - f * 0.3;
    ctx.globalAlpha = 0.35; ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, L * 0.75, ang - 1.4, ang); ctx.stroke(); ctx.globalAlpha = 1;
    const kx = x + Math.cos(ang) * L * 0.45, ky = y + Math.sin(ang) * L * 0.45, fx = x + Math.cos(ang) * L * k, fy = y + Math.sin(ang) * L * k;
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();   // pantalón del kimono
    ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.ellipse(fx, fy, 9, 6, ang, 0, TAU); ctx.fill(); ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 1.5; ctx.stroke();   // pie
  } else if (s.style === 'stretch') {   // brazo de goma que se estira con un puño gigante al final
    const own = s.o || P, ext = f < 0.4 ? f / 0.4 : 1 - (f - 0.4) / 0.6, r = s.range * ext;
    const th = (own && own.giant > 0 ? 2.2 : 1) * (s.big ? Math.sqrt(s.big) : 1), sz = (own ? own.r : 15) * 0.95 * (own && own.giant > 0 ? 2.2 : 1) * (own && own.c && own.c.id === 'elastico' ? 1.15 : 1) * (s.big ? 1 + (s.big - 1) * Math.min(1, (f < 0.4 ? 0.55 + 1.2 * ext : 0.12 + 1.15 * ext)) : 1);   // el puño gigante se desinfla al volver al hombro
    const side = (s.flip || 1) * (own ? own.r * 0.7 : 10), sx2 = x + Math.cos(s.ang + Math.PI / 2) * side, sy2 = y + Math.sin(s.ang + Math.PI / 2) * side;
    const px = x + Math.cos(s.ang) * Math.max(14, r), py = y + Math.sin(s.ang) * Math.max(14, r), col = own ? fistColor(own.c) : '#fcd9b6';
    const wob = Math.sin(f * 30) * 6 * (1 - ext), mx = (sx2 + px) / 2 + Math.cos(s.ang + Math.PI / 2) * wob, my = (sy2 + py) / 2 + Math.sin(s.ang + Math.PI / 2) * wob;
    if (own && own.gatling > 0 && own.c && own.c.id === 'elastico' && !s.big) alRafaga(s, own, x, y, sz, col);
    gomaBrazo(ctx, sx2, sy2, mx, my, px, py, 5.2 * th, sz, col, own && own.c ? animSuit(own.c) : null, f, ext);
    if (ext > 0.6) { ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.55 * Math.min(1, (ext - 0.6) * 4); for (const k of [-1, 1]) { const q = v => [px - Math.cos(s.ang) * sz * v - Math.sin(s.ang) * k * sz * 0.9, py - Math.sin(s.ang) * sz * v + Math.cos(s.ang) * k * sz * 0.9]; ctx.fill(efTrazo([q(1.2), q(2.4), q(4.4)], 2.8, 3)); } ctx.globalAlpha = 1; }
    drawFist(px, py, s.ang, sz, col);
    if (f > 0.3 && f < 0.6) impactStar(px + Math.cos(s.ang) * sz, py + Math.sin(s.ang) * sz, sz * 1.8, 1 - (f - 0.3) / 0.3, s.ang);
    if (own && own.c && own.c.id === 'perrito') jkPunchFx(s, px, py, f, sz);
  } else if (s.style === 'punch' && (s.o || P) && FP[(s.o || P).c.id] && !(s.o || P).c.skin) {   // el puño lo pone la propia ficha (169-piezas.js); aquí solo el aire que empuja
    ctx.globalAlpha = 1; efCanonazo(ctx, x + Math.cos(s.ang) * (s.o || P).r * 1.6, y + Math.sin(s.ang) * (s.o || P).r * 1.6, s.ang, s.range * 0.62, 0.9, f, '#e9e2d4');
  } else if (s.style === 'punch') {   // puñetazo: un puño de verdad que sale, con líneas de velocidad y estrella al impactar
    const own = s.o || P, gz = own && own.giant > 0 ? 1.6 : 1, sale = Math.min(1, f / 0.3), vuelve = clamp((f - 0.5) / 0.5, 0, 1), prog = easeOut(sale) * (1 - vuelve * vuelve * (3 - 2 * vuelve)), cuerpo = own ? own.r * gz : 14, sz = own ? Math.max(7, own.r * 0.62) * gz : 9, r = cuerpo * 0.85 + Math.max(sz, s.range - sz * 1.35 - cuerpo * 0.85) * prog;   // los nudillos llegan justo hasta donde llega el golpe
    const lado = (s.flip || 1) * cuerpo * 0.78 * (1 - prog), px = x + Math.cos(s.ang) * r - Math.sin(s.ang) * lado, py = y + Math.sin(s.ang) * r + Math.cos(s.ang) * lado, fc = own ? fistColor(own.c) : '#fcd9b6';   // sale del hombro, llega recto y se recoge hasta su sitio
    ctx.globalAlpha = 1;
    if (own && own.c && r > own.r * 1.5) { const hs = (s.flip || 1) * own.r * 0.8 * (own.giant > 0 ? 1.6 : 1); animArm(x - Math.sin(s.ang) * hs, y + Math.cos(s.ang) * hs, px - Math.cos(s.ang) * sz * 0.7, py - Math.sin(s.ang) * sz * 0.7, sz * 0.8, animSuit(own.c), fc); }   // el brazo que une el hombro con el puño
    ctx.globalAlpha = Math.max(0, 1 - f / 0.55); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2;
    if (f < 0.55) for (const k of [-1, 0, 1]) { const ox = Math.cos(s.ang + Math.PI / 2) * k * sz * 0.7, oy = Math.sin(s.ang + Math.PI / 2) * k * sz * 0.7; ctx.beginPath(); ctx.moveTo(px - Math.cos(s.ang) * (sz * 3.5) + ox, py - Math.sin(s.ang) * (sz * 3.5) + oy); ctx.lineTo(px - Math.cos(s.ang) * sz * 1.4 + ox, py - Math.sin(s.ang) * sz * 1.4 + oy); ctx.stroke(); }
    ctx.globalAlpha = 1; drawFist(px, py, s.ang, sz, fc);
    if (sale >= 1 && f < 0.7) impactStar(px + Math.cos(s.ang) * sz, py + Math.sin(s.ang) * sz, sz * (1.2 + f * 2), 1 - f / 0.7, s.ang);
  } else if (s.style === 'cursed') {
    { const pg = Math.min(1, f * 3), z0 = s.ang - s.arc / 2, z1 = s.ang + s.arc / 2, zc = s.flip > 0 ? z0 + (z1 - z0) * pg : z1 - (z1 - z0) * pg, al = Math.min(1, (1 - f) * 1.8); if (efTajo(ctx, x, y, s.range * 0.98, zc, (z1 - z0) * pg, s.flip > 0 ? 1 : -1, f, '#ef2438', al)) { for (const [k, w] of [[0.84, 0.04], [0.7, 0.025]]) efZarpa(ctx, x, y, s.range * k, s.flip > 0 ? z0 : z1, zc, s.range * w, '#7a0616', al, '#0c0206'); ctx.restore(); return; } }
    ctx.globalAlpha = 1 - f; ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      ctx.strokeStyle = k ? '#111' : '#ef4444'; ctx.lineWidth = k ? 2 : 5;
      const r = s.range * (0.75 + k * 0.15), a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2, prog = Math.min(1, f * 3);
      ctx.beginPath(); if (s.flip > 0) ctx.arc(x, y, r, a0, a0 + (a1 - a0) * prog); else ctx.arc(x, y, r, a1 - (a1 - a0) * prog, a1); ctx.stroke();
    }
  } else if (s.style === 'shock') {
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; const own = s.o || P; if (!(own && own.c.id === 'prodigio')) efCanonazo(ctx, x, y, s.ang, s.range, s.arc, f, s.color || '#ffffff');   // la de Deku la pinta drawDekuSmash
  } else if (s.style === 'pan') {
    drawCfPan(s, x, y, f); ctx.restore(); return;   // sartén del Chef (61-chef.js)
    ctx.globalAlpha = 1 - f;
    ctx.fillStyle = '#374151'; ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
    const a = s.ang - s.arc / 2 + s.arc * Math.min(1, f * 2.5), r = s.range * 0.7;
    circle(x + Math.cos(a) * r, y + Math.sin(a) * r, 15); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#3f2a14'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 14), y + Math.sin(a) * (r - 14)); ctx.stroke();
  } else {
    for (let k = 0; k < 3; k++) {
      const ff = clamp(f * 1.4 - k * 0.15, 0, 1);
      if (ff <= 0 || ff >= 1) continue;
      ctx.globalAlpha = (1 - ff) * 0.9;
      ctx.strokeStyle = s.perfect ? '#facc15' : FRETS[(k * 2) % 5];
      ctx.lineWidth = s.perfect ? 6 : 4;
      ctx.beginPath(); ctx.arc(x, y, s.range * (0.25 + ff * 0.75), s.ang - s.arc / 2, s.ang + s.arc / 2); ctx.stroke();
    }
  }
  ctx.restore();
}
function balaAlto(b) {   // quien vuela dispara desde arriba: la bala nace a la altura de su mano y baja enseguida a su línea (solo dibujo)
  if (b._z === undefined) { const V = b.o && b.o._vd; b._z = V && !b.boomer ? vdAlto(V, game.t) : 0; b._zt = game.t; }
  return b._z ? b._z * Math.max(0, 1 - (game.t - b._zt) / 0.28) : 0;
}
function drawBullet(b, cx, cy) {
  const x = b.x - cx, y = b.y - cy;
  if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40 || (b._f3 && b._f3 === T3.f)) return;   // en 3D: 178-tresd-golpes.js
  const a = Math.atan2(b.vy, b.vx);
  if (b.style === 'fireball' && (b.o || P).c.id === 'mago') { efUlt = b; gpBolaMago(b, x, y, a); return; }   // 170-golpes.js
  if ((b.style === 'fireball' || b.style === 'fire') && (b.o || P).c.id !== 'respiro' && b.color && EF_ASCUA.has(b.color) && efBrasa(ctx, b, x, y)) { efUlt = b; return; }   // toda bola de fuego vuela con lenguas de llama de verdad
  if (t3CosaBala(b, x, y, a)) { efUlt = b; return; }   // objetos modelados (178-tresd-golpes.js)
  efCola(ctx, b, x, y, a); Fulgor.shot(b,x,y,a); efUlt = b;
  if (AIB[b.style] && AIB[b.style].draw) { AIB[b.style].draw(b, x, y, a); return; }   // balas de las skins ('sk…', 108-skins.js) y de los personajes de AIX (96-ias.js)
  switch (b.style) {
    case 'note': if (P && P.c.id === 'ritmo') drawLucioShot(b, x, y); else drawNoteFx(b, x, y); break;
    case 'orb':
      efOrbe(ctx, b, x, y); break;   // 150-efectos.js
    case 'chsoul': chSoulDraw(b, x, y, a); break;   // Alma vengativa (36-caballerito.js)
    case 'soul': {
      lgAlma(ctx, x, y, a, b.r); break;   // 160-llegadas.js
    }
    case 'spike': {
      if (efArma(ctx, 'erizo', x, y, b.r * 3.1, b.rot)) break;
      ctx.save(); ctx.translate(x, y); ctx.rotate(b.rot);
      ctx.fillStyle = '#d6d3d1';
      ctx.beginPath();
      for (let i = 0; i < 16; i++) { const rr = i % 2 ? b.r * 0.75 : b.r * 1.35, aa = i * TAU / 16; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#78350f'; circle(0, 0, b.r * 0.75); ctx.fill();
      ctx.strokeStyle = '#451a03'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#a16207'; circle(-b.r * 0.2, -b.r * 0.2, b.r * 0.3); ctx.fill();
      ctx.restore();
      break;
    }
    case 'dart':
      if (efArma(ctx, 'dardo', x, y, 32, a)) break;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(6, 0); ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-13, -3.5); ctx.lineTo(-11, 0); ctx.lineTo(-13, 3.5); ctx.closePath(); ctx.fill();
      ctx.restore(); break;
    case 'ink':
      if (P && P.c.id === 'tinta') { drawInkShot(b, x, y, a); break; }
      ctx.save(); ctx.translate(x, y); ctx.rotate(b.boomer ? b.rot * 3 : a);
      ctx.fillStyle = b.color && b.color !== '#111111' ? b.color : '#0a0a0a'; ctx.strokeStyle = '#f5f5f4'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(b.r * 1.3, 0); ctx.quadraticCurveTo(0, -b.r * 1.1, -b.r * 1.5, 0); ctx.quadraticCurveTo(0, b.r * 1.1, b.r * 1.3, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore(); break;
    case 'knife':
      if (P && P.c.id === 'dio') { drawDiKnife(b, x, y); break; }
      if (P && P.c.id === 'chef') { drawCfKnife(b, x, y); break; }   // cuchillos de Dio (59-dio.js)
      if (efArma(ctx, 'cuchillo', x, y, 30, b.rot)) break;
      ctx.save(); ctx.translate(x, y); ctx.rotate(b.rot);
      ctx.fillStyle = '#3f2a14'; ctx.fillRect(-9, -2, 6, 4);
      ctx.fillStyle = '#e5e7eb'; ctx.beginPath(); ctx.moveTo(-3, -3); ctx.lineTo(10, -0.5); ctx.lineTo(-3, 2.5); ctx.closePath(); ctx.fill();
      ctx.restore(); break;
    case 'fist':
      if (P && P.c.id === 'mapache') { drawRigbyFist(b, x, y); break; }
      if (P && P.c.id === 'forjadora') { drawGlFist(b, x, y); break; }
      if (P && P.c.id === 'escudera') { drawBrWhip(b, x, y); break; }
      if (P && P.c.id === 'triplet') { efBatazo(ctx, b, x, y, a); break; }   // el golpe del bate: un frente de aire en media luna
      if (P && artGet('fx-puno')) { const om = P.c.id === 'omni', col = om ? b.color : P.c.id === 'anima' ? '#a583ee' : fistColor(P.c), s = om ? b.r : Math.max(9, b.r * 1.7), d = om ? 0 : srnd(Math.round(a * 997), 6101) * 46 - 30, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(X, Y); ctx.rotate(a); ctx.globalAlpha = 0.5; ctx.drawImage(cdSoft('255,246,224'), -s * 4.2, -s * 0.8, s * 5, s * 1.6); ctx.restore(); drawFist(X, Y, a, s, col); break; }   // puñetazo de aire: el puño de quien lo lanza, con su guante o su piel
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.globalAlpha = 0.35; ctx.fillStyle = '#4ade80'; circle(0, 0, b.r * 1.7); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = '#86efac'; ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 2;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-b.r, -b.r * 0.8, b.r * 1.8, b.r * 1.6, 4); else ctx.rect(-b.r, -b.r * 0.8, b.r * 1.8, b.r * 1.6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); for (let k = -1; k <= 1; k++) { ctx.moveTo(b.r * 0.2, k * b.r * 0.45); ctx.lineTo(b.r * 0.8, k * b.r * 0.45); } ctx.stroke();
      ctx.restore(); break;
    case 'sprout': drawJdSprout(b, x, y); break;   // brotes del Jardinero (63-jardinero.js)
    case 'ki':
    case 'plasma':
      if (irOwn(b)) { drawIrRepulsor(b, x, y, a); break; }   // repulsor de Armadura (83-ironman.js)
      if (b.ard) { drawArBall(b, x, y); break; }
      if (b.bfg) { bfBola(ctx, b, x, y, a); break; }   // 162-alardes.js
      if (b.style === 'plasma' && P && P.c.id === 'chatgpt') { drawGptTok(b, x, y, a); break; }
      if (P && P.c.id === 'forjadora') { if (b.style === 'ki') drawGlBall(b, x, y); else drawGlBolt(b, x, y); break; }   // 43-forjadora.js
      if (P && P.c.id === 'vegeta' && b.style === 'ki') { drawVgKi(b, x, y, a); break; }   // 88-vegeta.js
      if (P && P.c.id === 'blaster' && b.r > 12) { efBalaCombo(ctx, b, x, y, a); break; }
      if (efProy(ctx, b, x, y, a, b.r * 1.2 * (P && P.c.id === 'cazadora' && b.r < 9 ? 1.45 : 1), b.color)) break;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.45; ctx.fillStyle = b.color; circle(x, y, b.r * 2); ctx.fill();
      ctx.globalAlpha = 1; circle(x, y, b.r); ctx.fill();
      ctx.fillStyle = '#fff'; circle(x, y, b.r * 0.5); ctx.fill();
      ctx.restore(); break;
    case 'tire': { ctx.save(); ctx.translate(x, y); ctx.rotate(game.t * 10 + b.x); ctx.fillStyle = '#78716c'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc((k - 1) * 3, (k % 2) * 3 - 1, b.r * 0.6, 0, TAU); ctx.fill(); } ctx.restore(); break; }
    case 'bubble': {
      const gran = !b.gbub && b.r >= 24 && P && P.c.id === 'esponja', R = b.r * (gran ? 1.9 * Math.min(1, 0.45 + 2.2 * ((b._bt = (b._bt || 0) + 1 / 60))) * (1 + 0.03 * Math.sin(game.t * 7)) : 1);   // la pompa gigante de Bob crece al salir
      if (gran) zhPompas(b, x, y, R);
      if (efPompa(ctx, x, y, R * 1.08, 1, gran ? 0.4 : b.x * 0.01)) break;
      ctx.save(); const g = ctx.createRadialGradient(x - R * 0.3, y - R * 0.3, R * 0.1, x, y, R); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.7, 'rgba(186,230,253,.18)'); g.addColorStop(1, 'rgba(244,114,182,.45)');
      ctx.fillStyle = g; circle(x, y, R); ctx.fill(); ctx.strokeStyle = 'rgba(224,242,254,.9)'; ctx.lineWidth = 1.5; efCirc(ctx, x, y, R);
      ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(x - R * 0.35, y - R * 0.4, R * 0.22, R * 0.12, -0.6, 0, TAU); ctx.fill(); ctx.restore(); break;
    }
    case 'nplasma': {
      if (efProy(ctx, b, x, y, a, b.r * 1.15, '#8b5cf6')) break;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let k = 1; k <= 4; k++) { ctx.fillStyle = `rgba(139,92,246,${0.3 - k * 0.06})`; circle(x - Math.cos(a) * k * 7, y - Math.sin(a) * k * 7, b.r * (1 - k * 0.12)); ctx.fill(); }
      const g = ctx.createRadialGradient(x, y, 1, x, y, b.r * 1.6); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#c4b5fd'); g.addColorStop(0.7, 'rgba(96,165,250,.7)'); g.addColorStop(1, 'rgba(139,92,246,0)'); ctx.fillStyle = g; circle(x, y, b.r * 1.6); ctx.fill();
      ctx.restore(); break;
    }
    case 'gem': if (P && P.c.id === 'omni') { efDiamante(ctx, b, x, y, a); break; } drawMlGem(b, x, y, a); break;   // cristal de Madeline (86-madeline.js)
    case 'laser': {
      if (P && (P.c.id === 'armadura' && b.r > 12 || P.c.id === 'visor' && b.r === 8)) break;   // el Unirrayo ya se dibuja entero, del pecho a la punta
      if (P && P.c.id === 'thanos' && b.r === 8) { rzHaz(ctx, b, x, y, a); break; }
      if (P && P.c.id === 'omni') { drawOmLaser(b, x, y, a, b.r > 6); break; }   // Circuito y Alien X (89-omni.js)
      if (efDardo(ctx, b, x, y, a, b.r > 6 ? 74 : 40, Math.max(5, b.r * 1.5), b.color || '#ef4444')) break;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(239,68,68,.45)'; ctx.lineWidth = b.r * 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * (b.r > 6 ? 60 : 26), y - Math.sin(a) * (b.r > 6 ? 60 : 26)); ctx.lineTo(x, y); ctx.stroke();
      ctx.strokeStyle = '#fecaca'; ctx.lineWidth = b.r; ctx.stroke(); ctx.restore(); break;
    }
    case 'carrot': {
      if (efArma(ctx, 'zanahoria', x, y, 38, a + Math.sin(game.t * 20 + b.x) * 0.2)) break;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.sin(game.t * 20 + b.x) * 0.3);
      ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-8, -4.5); ctx.lineTo(-8, 4.5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#c2410c'; ctx.lineWidth = 1; for (const k of [-3, 1, 5]) { ctx.beginPath(); ctx.moveTo(k, -3 + k * 0.1); ctx.lineTo(k - 2, 0); ctx.stroke(); }
      ctx.fillStyle = '#22c55e'; for (const s2 of [-1, 0, 1]) { ctx.beginPath(); ctx.ellipse(-11, s2 * 3, 4, 1.6, s2 * 0.5, 0, TAU); ctx.fill(); }
      ctx.restore(); break;
    }
    case 'pshield': drawGmShield(b, x, y); break;   // escudo de Rose (62-gema.js)
    case 'arm': {   // brazo que se estira
      if (P && P.c.id === 'perrito') { drawJakeArm(b, x, y); break; }
      const own = P, th = own && own.giant > 0 ? 2.2 : 1; if (own) { ctx.lineCap = 'round'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 9 * th; ctx.beginPath(); ctx.moveTo(own.x - (b.x - x), own.y - (b.y - y)); ctx.lineTo(x, y); ctx.stroke(); ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 6 * th; ctx.stroke(); }
      ctx.fillStyle = '#f59e0b'; circle(x, y, 9 * th); ctx.fill(); ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2; ctx.stroke(); break;
    }
    case 'chaos': {   // lanza del caos
      if (efDardo(ctx, b, x, y, a, b.r * 7, Math.max(7, b.r * 1.25), '#ffb400')) { efChispaCaos(ctx, b, x, y, a); break; }
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(250,204,21,.35)'; ctx.beginPath(); ctx.moveTo(b.r * 2.4, 0); ctx.lineTo(-b.r * 3, -b.r * 1.1); ctx.lineTo(-b.r * 2, 0); ctx.lineTo(-b.r * 3, b.r * 1.1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.moveTo(b.r * 2, 0); ctx.lineTo(-b.r * 1.6, -b.r * 0.5); ctx.lineTo(-b.r * 1.6, b.r * 0.5); ctx.closePath(); ctx.fill();
      ctx.restore(); break;
    }
    case 'axe': drawAxeShape(x, y, b.rot || 0); break;
    case 'water': {   // ola cortante (agua o fuego)
      if (b.color === '#4ade80' && avOnda(b, x, y, a)) break; const fire = b.color !== '#38bdf8'; if (artGet('fx-halo')) { efLuna(ctx, x - Math.cos(a) * b.r * 0.7, y - Math.sin(a) * b.r * 0.7, a, b.r * 1.7, fire ? b.color === '#ef4444' ? '#e02418' : '#ff7a1c' : '#2ba8f5'); break; }
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 4; k++) { ctx.strokeStyle = fire ? `rgba(251,146,60,${0.6 - k * 0.13})` : `rgba(56,189,248,${0.6 - k * 0.13})`; ctx.lineWidth = 7 - k; ctx.beginPath(); ctx.arc(-b.r - k * 8, Math.sin(game.t * 20 + k) * 2, b.r * (1.7 - k * 0.1), -1.0, 1.0); ctx.stroke(); }
      ctx.strokeStyle = fire ? '#fef3c7' : '#f0f9ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-b.r, 0, b.r * 1.7, -0.9, 0.9); ctx.stroke();
      ctx.restore(); break;
    }
    case 'bone': snBoneDraw(b, x, y); break;   // Sans (103-sans.js)
    case 'snbeam': break;   // el rayo lo dibuja la calavera (103-sans.js)
    case 'rock': {   // roca de verdad: piedra irregular que gira
      if (P && (P.c.id === 'verde' || P.c.id === 'golem' || P.c.id === 'cole' && b.r > 15)) { drawHkBoulder(b, x, y); break; }   // 69-verde.js
      if (artGet(EF_TZ)) { b._ef3 = 2; const [sx, sy, sz] = EF_PIEDRA[Math.floor((b.seed || 0) * 7 + b.r) % 2]; ctx.save(); ctx.globalAlpha = 0.4; ctx.drawImage(cdSoft('0,0,0'), x + 6 - b.r * 1.1, y + 11 - b.r * 0.9, b.r * 2.2, b.r * 1.8); ctx.restore(); efTrozo(ctx, sx, sy, sz, x, y, b.r * 1.1 / (sz === 60 ? 26 : 20), game.t * 8 + (b.seed || 0)); break; }
      ctx.save(); ctx.translate(x, y); ctx.rotate(game.t * 8 + (b.seed || 0)); const R = b.r;
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(4, R * 0.7, R, R * 0.4, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#78716c'; ctx.strokeStyle = '#44403c'; ctx.lineWidth = 2; ctx.beginPath();
      for (let k = 0; k < 9; k++) { const aa = k * TAU / 9, rr = R * (0.78 + 0.22 * Math.sin(k * 2.7 + 1)); ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#a8a29e'; ctx.beginPath(); ctx.arc(-R * 0.3, -R * 0.3, R * 0.3, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(41,37,36,.6)'; ctx.beginPath(); ctx.moveTo(-R * 0.2, R * 0.1); ctx.lineTo(R * 0.4, R * 0.3); ctx.stroke();
      ctx.fillStyle = '#4d7c0f'; ctx.beginPath(); ctx.arc(R * 0.35, -R * 0.4, R * 0.2, 0, TAU); ctx.fill();   // un poco de hierba arrancada
      ctx.restore(); break;
    }
    case 'tear': {   // lágrima: gota con volumen, borde oscuro, luz que la atraviesa y brillo húmedo
      const R = b.r * (1 + 0.05 * Math.sin(game.t * 22 + b.x * 0.05)), c = b.color || '#7dd3fc', g = ctx, up = Math.cos(a) >= 0 ? -1 : 1, gota = k => { g.beginPath(); g.moveTo(-R * 2.1 * k, 0); g.bezierCurveTo(-R * 1.2 * k, -R * 0.12 * k, -R * 0.75 * k, -R * 0.98 * k, R * 0.12 * k, -R * 0.98 * k); g.arc(R * 0.12 * k, 0, R * 0.98 * k, -Math.PI / 2, Math.PI / 2); g.bezierCurveTo(-R * 0.75 * k, R * 0.98 * k, -R * 1.2 * k, R * 0.12 * k, -R * 2.1 * k, 0); g.closePath(); };
      g.save(); g.translate(x, y); g.save(); g.globalAlpha = 0.24; g.translate(4, 8); g.rotate(a); g.fillStyle = '#0a1420'; gota(0.95); g.fill(); g.restore(); g.rotate(a);
      gota(1); g.lineJoin = 'round'; g.strokeStyle = shadeColor(c, -0.68); g.lineWidth = 2; g.stroke(); const G = g.createRadialGradient(R * 0.35, up * -R * 0.45, R * 0.1, -R * 0.1, 0, R * 1.7); G.addColorStop(0, shadeColor(c, 0.62)); G.addColorStop(0.42, c); G.addColorStop(1, shadeColor(c, -0.42)); g.fillStyle = G; g.globalAlpha = 0.96; g.fill();
      g.globalAlpha = 0.95; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(R * 0.22, up * R * 0.48, R * 0.36, R * 0.2, up * 0.35, 0, TAU); g.fill(); g.globalAlpha = 0.8; g.beginPath(); g.arc(-R * 0.4, up * R * 0.4, R * 0.1, 0, TAU); g.fill(); g.restore(); break;
    }
    case 'jsglass': drawJsGlass(b, x, y, a); break;   // Bala restaurada de Josuke
    case 'cbwave': drawCbWave(b, x, y, a); break;
    case 'ibomb': { if (efArma(ctx, 'bomba', x, y, b.r * 3.5, a + game.t * 6)) break; ctx.fillStyle = '#111827'; circle(x, y, b.r); ctx.fill(); ctx.fillStyle = '#fde047'; circle(x + b.r * 0.6, y - b.r * 0.8, 2 + Math.random() * 1.5); ctx.fill(); break; }
    case 'tnail': {   // uña que gira como una bala (dorada en la rotación)
      if (P && P.c.id === 'tusk') { drawTkNail(b, x, y, a); break; }   // 90-tusk.js
      const R = b.r * (b.gold ? 1.3 : 1.6), sp = game.t * 60;
      if (b.gold || b.tusk >= 4) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(253,224,71,.35)'; circle(x, y, R * 2); ctx.fill(); ctx.strokeStyle = 'rgba(253,224,71,.5)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x, y, R * (1.3 + k * 0.35), sp + k * 2, sp + k * 2 + 2.2); ctx.stroke(); } ctx.restore(); }
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = 0.35; ctx.fillStyle = b.color; ctx.fillRect(-R * 3, -R * 0.3, R * 2.4, R * 0.6); ctx.globalAlpha = 1;
      ctx.scale(1, Math.cos(sp)); hell(0, 0, R, R * 0.75, 0, b.gold ? '#fde047' : '#fce7f3', b.gold ? '#a16207' : '#be185d', 1.2); hell(R * 0.25, 0, R * 0.45, R * 0.4, 0, b.gold ? '#fef9c3' : '#fbcfe8'); ctx.restore();
      break;
    }
    case 'sball': case 'bbreak': {   // bola de acero de Gyro (y la gigante de la ulti) con ondas de rotación
      if (gyBola(ctx, x, y, b.r, a, b.style === 'bbreak')) break;
      const big = b.style === 'bbreak', R = b.r, sp = game.t * (big ? 6 : 22);
      ctx.save(); ctx.translate(x, y);
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = big ? 'rgba(250,204,21,.45)' : 'rgba(74,222,128,.4)'; ctx.lineWidth = 2; for (let k = 1; k <= 3; k++) { efCirc(ctx, 0, 0, R * (1 + k * 0.28 + (game.t * 2 % 0.28))); } ctx.globalCompositeOperation = 'source-over';
      ctx.rotate(sp); const g = ctx.createRadialGradient(-R * 0.3, -R * 0.3, 1, 0, 0, R); g.addColorStop(0, big ? '#fef9c3' : '#d1fae5'); g.addColorStop(0.6, big ? '#eab308' : '#22c55e'); g.addColorStop(1, big ? '#854d0e' : '#14532d'); ctx.fillStyle = g; circle(0, 0, R); ctx.fill();
      ctx.strokeStyle = big ? '#713f12' : '#064e3b'; ctx.lineWidth = Math.max(1, R * 0.08); for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(0, 0, R * 0.62, k * Math.PI / 2, k * Math.PI / 2 + 1); ctx.stroke(); } efCirc(ctx, 0, 0, R * 0.25);
      if (big) { ctx.rotate(-sp); ctx.globalAlpha = 0.6; hcirc(R * 0.1, -R * 0.15, R * 0.42, '#f5f5f4', '#57534e', 2); for (const s2 of [-1, 1]) hcirc(R * 0.25, s2 * R * 0.15 - R * 0.15, R * 0.09, '#111'); ctx.fillStyle = '#111'; ctx.fillRect(R * 0.05, R * 0.05, R * 0.3, R * 0.06); ctx.globalAlpha = 1; }   // el esqueleto del Ball Breaker
      ctx.restore(); break;
    }
    case 'smile': lvBullet(b, x, y, a); break;   // Lord Sonrisa (78-verity.js)
    case 'hadou': {   // bola de energía (la grande, sin sumar luz para que se vea azul y no blanca)
      if (P && P.c.id === 'vegeta') { drawVgBigBang(b, x, y, a); break; }
      if (b.blEraser) { blEraserDraw(b, x, y, a); break; }   // Eraser Cannon de Broly (50-broly.js)   // Big Bang Attack (88-vegeta.js)
      if (P && P.c.id === 'karateka' && artGet('fx-llama')) { ryHadou(ctx, b, x, y, a); break; }   // 162-alardes.js
      if (efProy(ctx, b, x, y, a, b.r * 1.08, b.color === '#a855f7' ? '#a855f7' : b.r > 30 ? '#2f74f5' : '#4a9bff', b.r > 30 ? 0.7 : 1)) break;
      ctx.save(); ctx.globalCompositeOperation = b.r > 30 ? 'source-over' : 'lighter';
      const dark = b.color === '#a855f7', c1 = dark ? 'rgba(168,85,247,' : 'rgba(96,165,250,';
      for (let k = 1; k <= 4; k++) { ctx.fillStyle = c1 + (0.25 - k * 0.05) + ')'; circle(x - Math.cos(a) * k * b.r * 0.7, y - Math.sin(a) * k * b.r * 0.7, b.r * (1 - k * 0.12)); ctx.fill(); }
      ctx.fillStyle = c1 + '.45)'; circle(x, y, b.r * 1.5); ctx.fill();
      const big = b.r > 30;   // la bola grande de la ulti: azul intenso (no blanca)
      ctx.fillStyle = dark ? '#c084fc' : big ? '#3b82f6' : '#93c5fd'; circle(x, y, b.r); ctx.fill();
      if (big) { ctx.fillStyle = dark ? '#d8b4fe' : '#60a5fa'; circle(x, y, b.r * 0.72); ctx.fill(); ctx.strokeStyle = dark ? '#f5d0fe' : '#bfdbfe'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x, y, b.r * (0.5 + k * 0.15), game.t * 6 + k * 2, game.t * 6 + k * 2 + 2); ctx.stroke(); } }
      ctx.fillStyle = big ? (dark ? '#f5d0fe' : '#bfdbfe') : '#ffffff'; circle(x + Math.cos(a) * b.r * 0.2, y + Math.sin(a) * b.r * 0.2, b.r * (big ? 0.32 : 0.5)); ctx.fill();
      ctx.restore(); break;
    }
    case 'air':   // onda de aire: media luna brillante con estela
      if (P && P.c.id === 'gloton') { lgSoplo(ctx, b, x, y, a); break; }
      if (b.ox !== undefined && P && P.c.id === 'prodigio') { dkFrente(ctx, b, b.ox - cx, b.oy - cy, x, y); break; }   // Smash de aire: las tres ondas forman un solo frente que se abre
      if (artGet('fx-halo')) { efLuna(ctx, x - Math.cos(a) * b.r * 0.8, y - Math.sin(a) * b.r * 0.8, a, b.r * 1.75, '#2dd4bf', 0.8, 0.95); break; }
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineCap = 'round';
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(45,212,191,.28)'; ctx.beginPath(); ctx.arc(-b.r * 0.6, 0, b.r * 2, -1.1, 1.1); ctx.arc(-b.r * 1.8, 0, b.r * 1.7, 1.0, -1.0, true); ctx.closePath(); ctx.fill();
      for (let k = 1; k <= 3; k++) { ctx.strokeStyle = `rgba(94,234,212,${0.45 - k * 0.12})`; ctx.lineWidth = 6 - k; ctx.beginPath(); ctx.arc(-b.r - k * 9, 0, b.r * (1.6 - k * 0.12), -0.85, 0.85); ctx.stroke(); }
      ctx.strokeStyle = '#f0fdfa'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-b.r, 0, b.r * 1.6, -0.95, 0.95); ctx.stroke();
      ctx.strokeStyle = '#5eead4'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(-b.r * 0.6, 0, b.r * 1.75, -0.9, 0.9); ctx.stroke();
      ctx.restore(); break;
    case 'cut':
      if (artGet('fx-halo')) { const X = x - Math.cos(a) * b.r * 0.6, Y = y - Math.sin(a) * b.r * 0.6; efLuna(ctx, X, Y, a, b.r * 1.4, '#ef2438', 0.7); efZarpa(ctx, X, Y, b.r * 1.28, a - 1, a + 1, b.r * 0.12, '#12030a', 1, '#12030a'); break; }
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(239,68,68,.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(-b.r * 0.6, 0, b.r * 1.3, -1.1, 1.1); ctx.stroke();
      ctx.strokeStyle = '#111'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(-b.r * 0.6, 0, b.r * 1.3, -0.9, 0.9); ctx.stroke();
      ctx.restore(); break;
    case 'kunai':
      if (efArma(ctx, 'kunai', x, y, 32, a)) break;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.fillStyle = '#1f2937'; ctx.fillRect(-10, -1.5, 8, 3); ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 1.5; efCirc(ctx, -12, 0, 2.5);
      ctx.fillStyle = '#e5e7eb'; ctx.beginPath(); ctx.moveTo(-2, -3.5); ctx.lineTo(10, 0); ctx.lineTo(-2, 3.5); ctx.closePath(); ctx.fill();
      ctx.restore(); break;
    case 'missile':
      if (b.tlDrill) { tlDrawShot(b, x, y, a); break; }   // taladro lanzado (94-taladro.js)
      if (b.mk) { drawMkMissile(b, x, y, a); break; }
      if (irOwn(b)) { drawIrMissile(b, x, y, a); break; }   // micromisil de Armadura
      if (P && P.c.id === 'forjadora') { drawGlMissile(b, x, y); break; }   // misil de luz (43-forjadora.js)
      if (artGet('fx-armas')) { const q = efHoja('fx-halo', b.color || '#4ade80', 64, 64); if (q) { ctx.globalAlpha = 0.8; ctx.drawImage(q, x - 20, y - 20, 40, 40); ctx.globalAlpha = 1; } if (efT.size) efLlama(ctx, x - Math.cos(a) * 17, y - Math.sin(a) * 17, 11, game.t * 2 + b.x * 0.01, a); efArma(ctx, 'misil', x, y, 36, a); break; }
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.fillStyle = b.color || '#4ade80'; circle(-10, 0, 8); ctx.fill();
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      ctx.fillStyle = shadeColor(b.color || '#4ade80', 0.35); ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-8, -5); ctx.lineTo(-8, 5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = shadeColor(b.color || '#4ade80', -0.6); ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore(); break;
    case 'firearrow':
      if (artGet('fx-armas') && artGet('fx-fuego')) { for (let k = 2; k >= 0; k--) efLlama(ctx, x + Math.cos(a) * (12 - k * 15), y + Math.sin(a) * (12 - k * 15), 17 - k * 4, game.t * 1.6 + k * 0.4, a + k); efArma(ctx, 'flecha', x, y, 40, a); break; }
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.5; ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.ellipse(-14, 0, 26, 9, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(14, 0); ctx.stroke();
      ctx.fillStyle = '#fff7ed'; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(8, -7); ctx.lineTo(8, 7); ctx.closePath(); ctx.fill();
      ctx.restore(); break;
    case 'hammer': drawTdHammer(b, x, y); break;   // Mjolnir (82-thor.js)
    case 'arrowp': case 'chain':
      if (b.style === 'arrowp' && P && P.c.id === 'minero') { if (Math.random() < 0.7) mnCrit(b.x, b.y, 1, a + Math.PI); mnFlecha(ctx, x, y, a, 4, game.t); break; }
      if (b.style === 'arrowp') { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.75; ctx.drawImage(cdSoft('150,255,190'), -92, -6, 104, 12); ctx.drawImage(cdSoft('255,250,205'), -58, -2.5, 74, 5); ctx.restore(); }   // estela de viento
      if (!efArma(ctx, b.style === 'chain' ? 'arpon' : 'flecha', x, y, b.style === 'chain' ? 36 : 44, a)) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.strokeStyle = b.style === 'chain' ? '#9ca3af' : '#a16207'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(6, 0); ctx.stroke();
      ctx.fillStyle = b.style === 'chain' ? '#ef4444' : '#e5e7eb'; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(3, -4.5); ctx.lineTo(3, 4.5); ctx.closePath(); ctx.fill();
      ctx.restore(); }
      if (b.style === 'chain' && P && !efCadena(ctx, P.x - (b.x - x) + Math.cos(a) * 16, P.y - (b.y - y) + Math.sin(a) * 16, x - Math.cos(a) * 15, y - Math.sin(a) * 15, 9, game.t, 0.45)) { ctx.strokeStyle = 'rgba(156,163,175,.8)'; ctx.setLineDash([4, 3]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(P.x - (b.x - x), P.y - (b.y - y)); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]); }
      break;
    case 'sphere':
      efAspas(ctx, x, y, b.r * 1.95, game.t * 15, '#8f6bff', a); if (efProy(ctx, b, x, y, a, b.r, '#9b7bff', 0.6)) break;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.35; ctx.fillStyle = '#a78bfa'; circle(x, y, b.r * 1.3); ctx.fill();
      ctx.globalAlpha = 0.9; ctx.strokeStyle = '#ede9fe'; ctx.lineWidth = 3;
      for (let k = 0; k < 4; k++) { const aa = game.t * 12 + k * Math.PI / 2; ctx.beginPath(); ctx.arc(x, y, b.r * 0.8, aa, aa + 1.2); ctx.stroke(); }
      ctx.fillStyle = '#f5f3ff'; circle(x, y, b.r * 0.4); ctx.fill();
      ctx.restore(); break;
    case 'ice':
      if (P && P.c.id === 'zane') { drawZnShuriken(b, x, y); break; }   // shuriken de Zane (56-ninjago.js)
      efCarambano(ctx, b, x, y, a, Math.max(17, b.r * 3.4), Math.max(5, b.r)); break;
    case 'rune': drawHcRune(b, x, y); break;   // runas y látigo del Hechicero (64-hechicero.js)
    case 'starwave': case 'swordbeam':
      if (b.style === 'swordbeam' && (b.o || P) && (b.o || P).c.id === 'segador' && efGuadana(b, x, y, a)) break;
      if (b.style === 'swordbeam' && (b.o || P) && (b.o || P).c.id === 'enten') { etBeamDraw(b, x, y, a); break; }   // tajo con pez (92-enten.js)
      if (artGet('fx-halo') && /^#[0-9a-f]{6}$/i.test(b.color)) { efLuna(ctx, x - Math.cos(a) * b.r * 0.6, y - Math.sin(a) * b.r * 0.6, a, b.r * 1.08, b.color, b.style === 'starwave' ? 1 : 0.8); if (b.style === 'starwave') { ctx.fillStyle = '#fef9c3'; for (let k = -1; k <= 1; k++) { ctx.save(); ctx.translate(x + Math.cos(a + k * 0.7) * b.r * 0.4, y + Math.sin(a + k * 0.7) * b.r * 0.4); avStar(ctx, 0, 0, 5, game.t * 6 + k); ctx.fill(); ctx.restore(); } } break; }
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.85; ctx.strokeStyle = b.color; ctx.lineWidth = b.style === 'starwave' ? 6 : 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-b.r * 0.6, 0, b.r, -1.1, 1.1); ctx.stroke();
      if (b.style === 'starwave') { ctx.fillStyle = '#fef9c3'; for (let k = -1; k <= 1; k++) { circle(b.r * 0.35, k * b.r * 0.55, 3); ctx.fill(); } }
      ctx.restore(); break;
    case 'card': {   // carta que gira (los ases brillan)
      if (P && P.c.id === 'balatro' && lgNaipe(ctx, b, x, y, a)) break;
      ctx.save(); ctx.translate(x, y); ctx.rotate(b.rot);
      if (b.ace) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.fillStyle = '#facc15'; circle(0, 0, 13); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
      ctx.fillStyle = b.ace ? '#fef08a' : '#fefce8'; ctx.strokeStyle = b.ace ? '#a16207' : '#78350f'; ctx.lineWidth = 1.2;
      ctx.fillRect(-6, -8.5, 12, 17); ctx.strokeRect(-6, -8.5, 12, 17);
      const red = b.suit < 2;
      ctx.fillStyle = red ? '#dc2626' : '#111827';
      if (b.ace) { ctx.font = '900 10px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('A', 0, 1); ctx.textBaseline = 'alphabetic'; }
      else if (b.suit === 1 || b.suit === 3) { ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(3, 0); ctx.lineTo(0, 4); ctx.lineTo(-3, 0); ctx.closePath(); ctx.fill(); }
      else { circle(-1.5, -1, 2); ctx.fill(); circle(1.5, -1, 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(-3.3, 0); ctx.lineTo(0, 4); ctx.lineTo(3.3, 0); ctx.closePath(); ctx.fill(); }
      ctx.restore(); break;
    }
    case 'mech': {   // proyectil del cañón del mecha
      if (efProy(ctx, b, x, y, a, b.r * 1.2, '#ff8a2a', 1.3)) break;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(251,146,60,.6)'; ctx.lineWidth = b.r * 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 22, y - Math.sin(a) * 22); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = '#fef3c7'; circle(x, y, b.r * 0.9); ctx.fill();
      ctx.restore(); break;
    }
    case 'paint': {  // gota de pintura con salpicones detrás
      ctx.fillStyle = b.color;
      for (let k = 1; k <= 3; k++) { circle(x - Math.cos(a) * k * 6 + Math.sin(game.t * 30 + k) * 1.5, y - Math.sin(a) * k * 6, b.r * (0.75 - k * 0.15)); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(x, y, b.r * 1.25, b.r * 0.9, a, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.6)'; circle(x - 1.5, y - 1.5, b.r * 0.3); ctx.fill();
      break;
    }
    case 'saberthrow': {   // espada de plasma girando
      if (efSableGira(ctx, b, x, y, '#ff2a2a')) break;
      ctx.save(); ctx.translate(x, y); ctx.rotate(b.rot); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (const [w, col] of [[12, 'rgba(220,38,38,.35)'], [6, 'rgba(248,113,113,.85)'], [2.5, '#fff']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(26, 0); ctx.stroke(); }
      ctx.globalAlpha = 0.25; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; efCirc(ctx, 0, 0, 26);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#9ca3af'; ctx.fillRect(-12, -2.5, 10, 5); ctx.fillStyle = '#111'; ctx.fillRect(-9, -2.5, 2, 5);
      ctx.restore(); break;
    }
    case 'web': {
      efHebra(ctx, x - Math.cos(a) * 34, y - Math.sin(a) * 34, x, y, 1.6, game.t + b.rot, 0.55);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1.25, 0.95); efTela(ctx, 0, 0, b.r * 2, b.rot, 0.95, 7); ctx.restore(); break;
    }
    case 'psy': {
      if (P && P.c.id === 'embaucador') { drawRgPsy(b, x, y); break; }
      if (lgMente(ctx, b, x, y, a)) break;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(168,85,247,.35)'; circle(x, y, b.r * 2); ctx.fill(); ctx.fillStyle = '#e9d5ff'; circle(x, y, b.r * 0.8); ctx.fill();
      ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, b.r * 1.4, game.t * 8, game.t * 8 + 4); ctx.stroke();
      ctx.restore(); break;
    }
    case 'salt': drawSalt(b, x, y); break;
    case 'saltwave': {
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = 0.85;
      ctx.fillStyle = 'rgba(248,250,252,.35)'; ctx.beginPath(); ctx.ellipse(0, 0, b.r * 0.5, b.r * 1.2, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f8fafc'; for (let k = 0; k < 18; k++) ctx.fillRect(rand(-b.r * 0.5, b.r * 0.4), rand(-b.r * 1.1, b.r * 1.1), 3, 3);
      ctx.restore(); break;
    }
    case 'optic': {
      if (efDardo(ctx, b, x, y, a, 74, Math.max(8, b.r * 1.9), '#ff2d2d')) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); const G = ctx.createLinearGradient(6, 0, -52, 0); G.addColorStop(0, '#ffffff'); G.addColorStop(0.6, '#ffe3df'); G.addColorStop(1, 'rgba(255,170,160,0)'); ctx.fillStyle = G; ctx.beginPath(); ctx.moveTo(9, 0); ctx.quadraticCurveTo(0, -3.1, -14, -2.4); ctx.lineTo(-56, 0); ctx.lineTo(-14, 2.4); ctx.quadraticCurveTo(0, 3.1, 9, 0); ctx.fill(); ctx.restore(); break; }
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (const [w, col] of [[8, 'rgba(239,68,68,.45)'], [3, '#fee2e2']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 46, y - Math.sin(a) * 46); ctx.lineTo(x, y); ctx.stroke(); }
      ctx.restore(); break;
    }
    case 'goo': { if (P && P.c.id === 'cientifico') { drawCkGoo(b, x, y, a); break; }
      ctx.fillStyle = '#65a30d'; circle(x - Math.cos(a) * 5, y - Math.sin(a) * 5, b.r * 0.7); ctx.fill();
      ctx.fillStyle = b.color; circle(x, y, b.r); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.6)'; circle(x - 2, y - 2, b.r * 0.3); ctx.fill(); break;
    }
    case 'buster': vlShotDraw(b, x, y, a); break;   // Voltio (104-voltio.js)
    case 'vlblade': vlBladeDraw(b, x, y, a); break;
    case 'airshot': drawDrAir(b, x, y, a); break;   // aire de Doraemon (60-doraemon.js)
    case 'spark': drawClSpark(b, x, y); break;
    case 'grokx': case 'gemtw': case 'cpribbon': case 'pxcite': case 'maring': case 'gnbanana': case 'cpclip': case 'mtheart': case 'aaair': case 'aawater': case 'aaearth': case 'aafire': case 'frzolt': case 'dmdart': case 'dmspike': case 'hqball': case 'rlcard': case 'sqring': case 'ytdisc': case 'xnsting': AIB[b.style].draw(b, x, y, a); break;   // IA nuevas (96-ias.js)   // chispa de Claude (54-claude.js)
    case 'lesson': drawDuoCard(b, x, y, a); break;   // tarjeta de vocabulario / notificación (51-duo.js)
    case 'tdisc': {   // disco de identidad de Tron
      if (efDiscoLuz(ctx, b, x, y, a)) break;
      ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter'; hcirc(0, 0, b.r * 1.6, 'rgba(34,211,238,.25)'); ctx.globalCompositeOperation = 'source-over'; ctx.rotate(game.t * 20); hcirc(0, 0, b.r, '#020617', '#22d3ee', 3); hcirc(0, 0, b.r * 0.45, '#020617', '#a5f3fc', 1.5); hrect(-b.r, -1, b.r * 0.5, 2, '#a5f3fc'); ctx.restore(); break;
    }
    case 'cshield': drawEsShield(b, x, y); break;   // 74-estrella.js
    case 'agbolt': drawAgBolt(b, x, y); break;
    case 'mmshot': drawMmShot(b, x, y); break;
    case 'wbshot': drawWbShot(b, x, y); break;   // cañones de la Bola Demoledora (75-bola.js)   // Cañón ultra de Mechamaru (68-mecamaru.js)   // pistola de Ángel (65-angel.js)
    case 'syringe': {   // jeringa: tubo con líquido y aguja
      if (b.r >= 8) { drawMdBigSyringe(b, x, y, a); break; }   // jeringa explosiva (66-medico.js)
efRastro(ctx, b, x, y, 58, 5.5, '96,206,255', '8,30,56'); efJeringa(ctx, x, y, a, 46, b); break;
    }
    case 'silkblade': {   // cuchilla bumerán blanca con hilo
      if (P) efHebra(ctx, P.x - (b.x - x), P.y - (b.y - y), x, y, 1.6, game.t, 0.85);
      ctx.save(); ctx.translate(x, y); ctx.rotate(game.t * 22);
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); for (let i = 0; i < 4; i++) { const aa = i * Math.PI / 2; ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(aa + 0.6) * b.r, Math.sin(aa + 0.6) * b.r, Math.cos(aa) * b.r * 1.3, Math.sin(aa) * b.r * 1.3); ctx.quadraticCurveTo(Math.cos(aa - 0.2) * b.r * 0.5, Math.sin(aa - 0.2) * b.r * 0.5, 0, 0); } ctx.fill();
      ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = '#b91c1c'; circle(0, 0, 3.5); ctx.fill();
      ctx.restore(); break;
    }
    case 'silkneedle': {   // púa blanca con punta roja
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.strokeStyle = 'rgba(248,250,252,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-6, 0); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-10, -2); ctx.lineTo(-10, 2); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(6, -1.6); ctx.lineTo(6, 1.6); ctx.closePath(); ctx.fill();
      ctx.restore(); break;
    }
    case 'sawblade': if (b.color === '#94a3b8' && b.r === 12 && (b.o || P) && (b.o || P).c.id === 'giro' && efYoBomba(b, x, y)) break; drawMsBlade(b, x, y); break;   // 72-motosierra.js
    case 'yoyo': {   // yoyó con su hilo hasta la mano
      efYoyo(ctx, x, y, b.r * 1.3, game.t, P ? P.x - (b.x - x) + Math.cos(P.angle + (b.side || 1) * 1.2) * 12 : x, P ? P.y - (b.y - y) + Math.sin(P.angle + (b.side || 1) * 1.2) * 12 : y, 1); break;
    }
    case 'bottle': {   // botella de cristal verde girando
      if (P && P.c.id === 'gunter') { ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x + 3, y + 10, 8, 3, 0, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(rkGlowSpr('134,239,172'), x - 16, y - 16, 32, 32); ctx.restore(); }
      ctx.save(); ctx.translate(x, y); if (P && P.c.id === 'gunter') ctx.scale(1.5, 1.5); ctx.rotate(game.t * 14 + b.x * 0.01); hrect(-8, -4, 12, 8, 'rgba(74,222,128,.85)', '#14532d', 1.2, 3); hrect(4, -2, 6, 4, 'rgba(74,222,128,.85)', '#14532d', 1); hrect(9, -2.5, 2.5, 5, '#a16207'); hrect(-6, -3, 6, 2, 'rgba(255,255,255,.6)'); ctx.restore(); break;
    }
    case 'gfire': {   // bola de fuego verde del Lich: llamas que ondean, cola de chispas y núcleo blanco
      const wob = Math.sin(game.t * 28 + b.x * 0.05) * 3, R = b.r * 1.3;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let k = 1; k <= 4; k++) { ctx.fillStyle = `rgba(22,163,74,${0.35 - k * 0.06})`; circle(x - Math.cos(a) * k * 7 + Math.sin(game.t * 20 + k) * 2, y - Math.sin(a) * k * 7 + wob * 0.4, R * (1 - k * 0.15)); ctx.fill(); }
      ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = 'rgba(74,222,128,.75)'; ctx.beginPath(); ctx.moveTo(R, 0); for (let k = 0; k <= 8; k++) { const aa = Math.PI / 2 + k * Math.PI / 8, rr = R * (k % 2 ? 1.0 : 1.5 + 0.3 * Math.sin(game.t * 30 + k)); ctx.lineTo(Math.cos(aa) * rr - (k % 2 ? 0 : R * 0.4), Math.sin(aa) * rr); } ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#86efac'; circle(0, 0, R * 0.75); ctx.fill(); ctx.fillStyle = '#f0fdf4'; circle(R * 0.15, 0, R * 0.38); ctx.fill();
      ctx.globalCompositeOperation = 'source-over'; ctx.rotate(-a); ctx.fillStyle = 'rgba(5,46,22,.85)';   // calavera que grita dentro de la llama (siempre derecha)
      for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s2 * R * 0.32, -R * 0.18, R * 0.2, R * 0.24, 0, 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(0, R * 0.3, R * 0.16, R * 0.2 + Math.sin(game.t * 20 + b.x) * R * 0.06, 0, 0, TAU); ctx.fill();
      ctx.restore(); if (Math.random() < 0.4) particles.push({ x: b.x, y: b.y, vx: rand(-30, 30), vy: rand(-50, -10), t: 0, life: 0.35, color: '#4ade80', size: 3 }); break;
    }
    case 'fireball': {
      if (P && P.c.id === 'omni') { drawOmFire(b, x, y, a); break; }   // Llamarada (89-omni.js)
      const wob = Math.sin(game.t * 30 + b.x * 0.05) * 3;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(249,115,22,.5)'; circle(x - Math.cos(a) * 8, y - Math.sin(a) * 8 + wob * 0.5, b.r * 0.9); ctx.fill();
      ctx.fillStyle = '#fb923c'; circle(x, y + wob * 0.3, b.r); ctx.fill(); ctx.fillStyle = '#fef08a'; circle(x, y + wob * 0.3, b.r * 0.5); ctx.fill();
      ctx.restore(); break;
    }
    case 'redorb': drawGjRed(b, x, y, a); break;   // Rojo de Infinito (80-gojo.js)
    case 'gjpurple': drawGjPurple(b, x, y, a); break;
    case 'boomerang': if (P && P.c.id === 'sombra') { drawBatarang(b, x, y); break; } drawBoomerangShape(x, y, b.r, b.rot); break;
    case 'spear': {   // la aguja blanca con su hilo fino hasta Espina (se ve que la lanza y la recoge)
      const own = b.o || P; if (b.color === '#bae6fd') { efCarambano(ctx, b, x, y, a, 48, 9.5); break; } if (own && own.c && own.c.id === 'espina') { const X = own.x - (b.x - x), Y = own.y - (b.y - y), hx = b.ret ? a + Math.PI : a, ex = x - Math.cos(hx) * 30, ey = y - Math.sin(hx) * 30, D = Math.hypot(ex - X, ey - Y) || 1, nx = -(ey - Y) / D, ny = (ex - X) / D, T = new Path2D(), n = Math.max(6, Math.min(26, Math.round(D / 14)));   // la seda: un hilo que ondea desde la mano hasta el ojo de la aguja
        for (let i = 0; i <= n; i++) { const u = i / n, w = Math.sin(u * Math.PI) * (b.ret ? 13 : 6) * Math.sin(u * 7 - game.t * 16); T.lineTo(X + (ex - X) * u + nx * w, Y + (ey - Y) * u + ny * w); } ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; for (const [c, w] of [['rgba(60,20,34,.55)', 4.2], ['#ffffff', 2.1]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(T); }
        if (OPT.fx !== 'bajo') for (let k = 3; k > 0; k--) { ctx.globalAlpha = 0.3 - k * 0.07; drawSpearShape(x - Math.cos(a) * k * 15, y - Math.sin(a) * k * 15, hx, 1.45); } ctx.globalAlpha = 0.9; ctx.translate(x, y); ctx.rotate(a); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(40, q * 3); ctx.quadraticCurveTo(22, q * 10, -14, q * 13); ctx.stroke(); } ctx.restore(); }
      drawSpearShape(x, y, b.ret ? a + Math.PI : a, own && own.c && own.c.id === 'espina' ? 1.45 : 1); break;
    }
    case 'fire':
      if ((b.o || P) && (b.o || P).c.id === 'respiro' && efTajoFuego(b, x, y, a)) break;
      ctx.fillStyle = '#f97316'; circle(x, y, b.r * 1.3); ctx.fill();
      ctx.fillStyle = '#fde047'; circle(x, y, b.r * 0.6); ctx.fill(); break;
    case 'tracer': if (b.o && b.o.c && b.o.c.id === 'cibernetico') { cyTracer(b, x, y, a); break; }
      if (b.o && b.o.c && b.o.c.id === 'peacemaker') { drawPmTracer(b, x, y, a); break; }   // 87-peacemaker.js; las demás trazadoras siguen al dibujo común
      if (b.o && b.o.c && b.o.c.id === 'escopetera') { gpPerdigon(b, x, y, a); break; }
    default:
      if (b.sp) { efDardo(ctx, b, x, y, a, b.r * 7, b.r * 1.5, b.color); break; }
      ctx.strokeStyle = b.color; ctx.lineWidth = b.r * 1.4; ctx.lineCap = 'round';
      ctx.globalAlpha = 0.45;
      ctx.beginPath(); ctx.moveTo(x - b.vx / b.sp * b.r * 3.5, y - b.vy / b.sp * b.r * 3.5); ctx.lineTo(x, y); ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineCap = 'butt';
      ctx.fillStyle = '#fff'; circle(x, y, b.r * 0.75); ctx.fill();
  }
}

function render() {
  VO.n = 0; Fulgor.begin(); TXC.on = !game.lobby; mxPisa();
  caeCamara(DPR * ZOOM, cam.x, cam.y);   // cámara normal, o acercándose al que acaba de caer (158-caida.js)
  const sh = OPT.shake ? game.shake : 0, sx = sh > 0 ? rand(-sh, sh) : 0, sy = sh > 0 ? rand(-sh, sh) : 0;
  const cx = cam.x + sx, cy = cam.y + sy; t3Prepara(cx, cy);   // los modelos 3D de este fotograma (172-tresd.js)
  if (curBiome === 'helado') dhFloor(cx, cy);   // Reino Helado: pradera, glaciar y castillo (130-deshielo.js)
  else {
  if (curBiome === 'base') { cdFloor(cx, cy); drawLobbyFloor(cx, cy); }   // la base tiene su propio suelo entero (134-ciudadela.js)
  else if (ftOn()) ftFloor(cx, cy);   // mapa modelado en 3D (146-fotos.js)
  else {
  drawGround(cx, cy);
  drawMapFloor(cx, cy);
  drawNewMapFloor(cx, cy);
  drawBiomeDecor(cx, cy);
  drawAmbientGround(cx, cy);
  }
  drawProps(cx, cy);
  }
  if (curBiome === 'laberinto') (ftOn() && muLuces ? muLuces(ctx, cx, cy) : drawBackroomsLights(cx, cy));   // fluorescentes del techo (13-mapas.js)
  drawMapWalls(cx, cy);
  if (curBiome === 'base') { drawLobby(cx, cy); }
  arMuros(cx, cy);
  pasoSuelo(cx, cy);
  for (const z of zones) if (z.type === 'scorch' || z.type === 'paint' || z.type === 'hellgate' || z.type === 'rift') drawZone(z, cx, cy);
  drawHazards(cx, cy, false);
  drawPortal(cx, cy);
  for (const z of zones) if (z.type !== 'ink' && z.type !== 'tornado' && z.type !== 'mfoot' && z.type !== 'scorch' && z.type !== 'paint' && z.type !== 'hellgate' && z.type !== 'rift') drawZone(z, cx, cy);
  drawRockGround(cx, cy);   // Rockera: escenario, pentagrama, ondas
  drawKaijuGround(cx, cy);   // Kaiju: surcos, suelo fundido, cráter, coletazo
  drawMechaGround(cx, cy);   // Mecha-Kaiju: retículas y carga del rayo
  drawAventGround(cx, cy);   // Aventurero: salto, mochila, espada de hierba
  drawJakeGround(cx, cy);   // Perro mágico: martillo, pisotones del gigante
  drawGunterGround(cx, cy);   // Gunter: charcos, estela, cosmos de ORGALORG
  drawLichGround(cx, cy);   // Lich: pozo que se abre y suelta almas
  drawArrGround(cx, cy);   // Arrendajo: carrito de golf y marcas
  drawMapacheGround(cx, cy);   // Mapache: carga y puño de la muerte, nube de pelea
  drawSombraGround(cx, cy);   // Sombra: batseñal y batgancho
  drawTintaGround(cx, cy);   // Tinta: manchas, parry y Super Arts
  topoSismo(cx, cy);   // Topo: grietas y olas de tierra del Terremoto
  drawCentellaGround(cx, cy);   // Centella: velocidad, carga
  drawCabGround(cx, cy);   // Caballerito: estela del alma, abismo, danza
  drawEspinaGround(cx, cy);   // Espina: agujas clavadas, hilos, remolino de seda
  drawProyGround(cx, cy);   // Proyector: tira de película, dominio
  drawVisorGround(cx, cy);   // Visor: el visor se abre
  drawGbGround(cx, cy);   // Cazaespectros: trampa, cruzar los rayos
  drawRgGround(cx, cy);   // Embaucador: confundidos, Reigen al 100 %
  drawGlGround(cx, cy);   // Forjadora: jaula, símbolo estampado
  drawColosoGround(cx, cy);   // Coloso: máquina de guerra
  drawDekuGround(cx, cy);   // Prodigio: Full Cowl, carga del golpe definitivo
  drawLucioGround(cx, cy);   // Lúcio: ecualizador de la canción
  drawBrGround(cx, cy);   // Brigitte: escudo, aura de reagrupar
  drawPgGround(cx, cy);   // Paragón: vuelo supersónico
  drawBrolyGround(cx, cy);   // Broly: aura de furia, súper saiyan legendario, embestida
  drawDuoGround(cx, cy);   // Duo: sombra roja de Duo furioso
  drawCkGround(cx, cy);   // Científico: charcos de baba
  drawMineroGround(cx, cy);   // Minero: cráteres de la TNT
  drawClaudeGround(cx, cy);   // Claude: mandala del pensamiento extendido
  drawGptGround(cx, cy);   // ChatGPT: ecualizador del modo voz
  drawNinjaGround(cx, cy);   // Ninjago: suelo quemado, fin del Spinjitzu
  drawMikuGround(cx, cy);   // Miku: escenario del concierto holográfico
  drawSpartanGround(cx, cy);   // Espartano: escarcha, hacha, aura de la furia
  drawDoraGround(cx, cy);   // Doraemon: puertas mágicas, bolsillo
  drawChefGround(cx, cy);   // Chef: nata, mesa del banquete
  drawGemaGround(cx, cy);   // Gema: rosas que brotan
  drawJardineroGround(cx, cy);   // Jardinero: seta venenosa
  drawHechiceroGround(cx, cy);   // Hechicero: Ojo de Agamotto
  drawAngelGround(cx, cy);   // Ángel: rayos de Valquiria
  drawMedicoGround(cx, cy);   // Médico: charco de la jeringa explosiva
  drawMecamaruGround(cx, cy);   // Mechamaru: sombra del robot gigante
  drawVerdeGround(cx, cy);   // Bestia verde: cráteres, cicatriz del aplauso, aura del enfado
  drawNaipes(cx, cy, 0);   // Balatro: cartas clavadas en el suelo
  drawBoxGround(cx, cy);   // Boxeador: forma maldita
  drawPaladinGround(cx, cy);   // Paladín: grietas de magma, carga
  drawGarrasGround(cx, cy);   // Garras: aura del Frenesí, embestida
  drawMotosierraGround(cx, cy);   // Motosierra: aura del Frenesí
  drawGolemGround(cx, cy);   // Gólem: pilares de piedra
  drawEstrellaGround(cx, cy);   // Capitán Estrella: estrella de la ulti, aura de los aliados
  drawBolaGround(cx, cy);   // Bola Demoledora: surcos
  drawCaballauraGround(cx, cy);   // Caballaura: pose, corro de llamas de la ulti
  drawPmGround(cx, cy);
  drawVgGround(cx, cy);
  drawOmGround(cx, cy);
  drawTkGround(cx, cy);
  drawAoGround(cx, cy);   // Hermano (Todo): círculo dorado de «Mejor amigo»
  drawTlGround(cx, cy);   // Taladro: surcos y aura del poder espiral
  drawIvGround(cx, cy);   // Titán: salpicaduras
  drawSnGround(cx, cy);
  drawVlGround(cx, cy);   // Voltio: perro cohete, barra de la megacarga, quemaduras del plasma   // Sans: mundo apagado en la ulti, grietas de los huesos
  drawAiGround(cx, cy);   // IA nuevas (96-ias.js)
  skGround(cx, cy);   // skins (108-skins.js)
  drawEtGround(cx, cy);   // Enten: ondas de agua del Pez dorado, círculo del Espejo carmesí
  drawBzGround(cx, cy);   // Speed Blaster: estela del Overdrive   // Tusk: espirales del ACT 4   // Omnichico: presencia de cada alien, espacio de Alien X   // Vegeta: aura, cráter del Big Bang   // Peacemaker: sombra de Eagly
  drawMadelineGround(cx, cy);   // Madeline: recuperar el impulso, pluma, espejo de Badeline
  drawGodzillaGround(cx, cy);   // Godzilla: carga del aliento, pulso nuclear, cráter
  drawIronGround(cx, cy);   // Armadura: suelo quemado por el unirrayo
  drawThorGround(cx, cy);   // Tronador: quemaduras de los rayos
  drawDavidGround(cx, cy);   // Cibernético: inicio y fin del Sandevistan, casquillos
  drawGojoGround(cx, cy);   // Infinito: barrera rota, surco del Púrpura
  drawJosukeGround(cx, cy);   // Josuke: Crazy Diamond, onda de Restaurar
  drawVerityGround(cx, cy);   // Lord Sonrisa: focos de los súbditos, onda de miedo
  jdNivel(cx, cy, true); lgSuelo(cx, cy);
  jdSuelo(cx, cy);   // quemadura y trozos del jefe vencido (159-derrota.js)
  caeSuelo(cx, cy);   // compañeros caídos (158-caida.js)
  drawIceFxGround(cx, cy);   // sombras de los trozos de hielo, ondas y cristales
  for (const m of markers) {
    const f = m.t / m.life, x = m.x - cx, y = m.y - cy;
    if (m.pillar || m.glHam || m.glHam2) continue;   // el martillo de la Forjadora lo dibuja 43-forjadora.js
    if (m.coin || m.paintdrop || m.mechcall) {   // marca en el suelo donde caerá algo
      const q = m.r * (0.35 + 0.65 * f); ctx.globalAlpha = 0.45 * f; ctx.drawImage(cdSoft('8,6,14'), x - q, y - q, q * 2, q * 2); efAura(ctx, x, y, m.r * (1.2 - f * 0.4), m.color, 0.35 + 0.55 * f, game.t); ctx.globalAlpha = 1; continue;
    }
    if (m.meteor && m._f3 && m._f3 === T3.f) continue;
    if (m.meteor) { ctx.save(); efSelloCae(ctx, x, y, m.r, f, m.t); const q = m.r * (0.9 - 0.45 * f); ctx.globalAlpha = 0.34 + 0.4 * f; ctx.drawImage(cdSoft('10,4,2'), x - q, y - q, q * 2, q * 2); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * f * f; ctx.drawImage(cdSoft('255,120,30'), x - m.r, y - m.r, m.r * 2, m.r * 2); ctx.restore(); continue; }   // el suelo se calienta y la sombra se cierra
    if (m.mechbomb) {   // zona de la autodestrucción
      const late = Math.pow(0.5 + 0.5 * Math.cos(m.t * (6 + f * 16) * 2), 2);   // el latido se acelera hasta estallar
      ctx.save(); efAura(ctx, x, y, m.r, '#ff4a4a', 0.55 + 0.45 * late, game.t); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.10 + 0.34 * late * (0.4 + 0.6 * f); ctx.drawImage(cdSoft('255,60,50'), x - m.r, y - m.r, m.r * 2, m.r * 2); ctx.restore(); continue;
    }
    if (m.lock) {   // mira de fijación del cañón de hombro
      const tx = (m.target && !m.target.dead ? m.target.x : m.x) - cx, ty = (m.target && !m.target.dead ? m.target.y : m.y) - cy;
      efMira(ctx, tx, ty, m.r * (1.7 - 0.7 * Math.min(1, f * 1.8)), 0.8 - f * 0.8, Math.min(1, f * 8) * Math.min(1, (1 - f) * 5));
      continue;
    }
    if (m.sphere || m.hammer) {   // esfera de energía o martillo cayendo
      const h = (1 - f) * 360;
      { const q = m.r * (0.3 + f * 0.7); ctx.globalAlpha = 0.2 + 0.4 * f; ctx.drawImage(cdSoft('6,10,24'), x - q, y - q, q * 2, q * 2); efAura(ctx, x, y, m.r, m.color, 0.35 + 0.6 * f, game.t); ctx.globalAlpha = 1; }
      if (!m.sphere) {   // la esfera vuela por encima de todos: lgEsfera, más abajo
        ctx.save(); ctx.translate(x, y - h); ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#4ade80'; ctx.fillRect(-60, -38, 120, 60); ctx.fillRect(-10, -150, 20, 120);
        ctx.strokeStyle = '#dcfce7'; ctx.lineWidth = 3; ctx.strokeRect(-60, -38, 120, 60);
        ctx.restore();
      }
      continue;
    }
    if (m.portal) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - f;
      ctx.strokeStyle = '#f0abfc'; ctx.lineWidth = 4; efCirc(ctx, x, y, m.r * (0.6 + f));
      ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2; for (let k = 0; k < 8; k++) { const aa = k * TAU / 8 + game.t * 6; ctx.beginPath(); ctx.arc(x, y, m.r * (0.6 + f) + 6, aa, aa + 0.3); ctx.stroke(); }
      ctx.restore(); continue;
    }
    if (m.rift) { jnDrawRift(m, x, y, f); continue; }   // grieta de Fortnite (85-jonesy.js)
    if (m.r < 24) { const c = cdSoft(efRGB(m.color)), q = m.r * 2; ctx.globalAlpha = 0.7 * (1 - f * 0.4); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(c, x - q, y - q, q * 2, q * 2); ctx.globalCompositeOperation = 'source-over'; }
    else { const q = m.r * (0.3 + 0.7 * f); ctx.globalAlpha = 0.4 * f; ctx.drawImage(cdSoft('10,6,8'), x - q, y - q, q * 2, q * 2); efAura(ctx, x, y, m.r, m.color, 0.6 + 0.4 * Math.abs(Math.sin(m.t * 12)), game.t); }
    ctx.globalAlpha = 1;
  }
  for (const it of items) drawItem(it, cx, cy);
  Fulgor.stage(cx,cy);
  for (const g of gems) drawGem(g, cx, cy);
  for (const w of walls) drawWall(w, cx, cy);
  t3Cadaveres(cx, cy); jdBajas(cx, cy);   // los que acaban de caer (173-tresd-enemigos.js y 159-derrota.js)
  for (const e of t3Orden(enemies)) drawEnemy(e, cx, cy);
  jdCuerpo(cx, cy);   // el jefe que acaba de caer
  if (curBiome === 'helado') dhWorld(cx, cy);   // ayudantes, pedazos de hielo y secretos (130-deshielo.js)
  for (const s of slashes) asP(s.o || P, () => drawSlash(s, cx, cy));
  for (const b of bullets) asP(b.o || P, () => { const f = balaDesde(b); if (f) { const X = b.x - cx + f[0], Y = b.y - cy - balaAlto(b) + f[1]; ctx.save(); ctx.translate(X, Y); ctx.scale(f[2], f[2]); ctx.translate(-X, -Y); drawBullet(b, cx - f[0], cy + balaAlto(b) - f[1]); ctx.restore(); return; } const l = balaLado(b), v = l ? Math.hypot(b.vx, b.vy) || 1 : 1; drawBullet(b, cx + b.vy / v * l, cy + balaAlto(b) - b.vx / v * l); });
  for (const b of ebullets) {
    const x = b.x - cx, y = b.y - cy;
    if (x < -20 || y < -20 || x > VW + 20 || y > VH + 20) continue;
    if (b.arrow) {
      const a = Math.atan2(b.vy, b.vx);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      if (!efArma(ctx, 'flecha', 0, 0, 34, 0)) { ctx.strokeStyle = '#a16207'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(6, 0); ctx.stroke(); }
      ctx.restore();
      continue;
    }
    foShot(b, x, y);   // 136-mobs.js
  }
  for (const Q of drawOrder()) asP(Q, () => drawPlayerUnder(cx, cy));
  // brotes del Jardinero corriendo por el suelo (63-jardinero.js)
  for (const mn of minions) { const x = mn.x - cx, y = mn.y - cy; if (x > -20 && y > -20 && x < VW + 20 && y < VH + 20) drawJdMinion(mn, cx, cy); }
  // estelas de teletransporte
  for (const gh of ghosts) {
    const fa = 1 - gh.t / gh.life;
    if (gh.line) {
      efDestello(ctx, gh.x - cx, gh.y - cy, gh.x2 - cx, gh.y2 - cy, (gh.o || P).c, gh.t / gh.life);
    } else if (gh.hue !== undefined) cyGhost(gh, cx, cy, fa);   // silueta del Sandevistan (81-david.js)
    else { ctx.globalAlpha = fa * 0.45; drawAvatar((gh.o || P).c, gh.x - cx, gh.y - cy, gh.a, { t: game.t }); ctx.globalAlpha = 1; }
  }
  // aliados de la Grieta
  const rot = [];   // sitios ya ocupados por una barra: si dos aliados se juntan, la segunda sube
  for (const al of allies) {
    const [ax, ay] = al.badeline && al.bt0 ? mlBadeSitio(al) : [al.x, al.y], x = ax - cx, y = ay - cy;
    if (al.dummyAlly) {   // muñeco aliado: poste azul con una cruz, y su vida encima
      if (al.home) { al.x = al.home[0]; al.y = al.home[1]; }
      if (drawMuneco(x, y + 2, 2, 0.72, 0, 0)) { efVidaAliado(ctx, x, y - 50, 44, al.hp / al.maxHp, al.hp / al.maxHp < 0.6 ? '#facc15' : '#4ade80', 'Aliado'); continue; }
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 4, y + 14, 22, 9, 0, 0, TAU); ctx.fill();
      hrect(x - 4, y - 4, 8, 22, '#7c5a2e', '#3f2a14', 1.5, 2); hcirc(x, y - 6, 18, '#3b82f6', '#1e3a8a', 2.5); hcirc(x, y - 6, 12, '#dbeafe'); hrect(x - 2.5, y - 14, 5, 16, '#ef4444'); hrect(x - 8, y - 8.5, 16, 5, '#ef4444'); volume(x, y - 6, 18, false);
      const f = al.hp / al.maxHp; ctx.fillStyle = 'rgba(0,0,0,.65)'; rrect(x - 24, y - 38, 48, 8, 4); ctx.fill(); ctx.fillStyle = f < 0.6 ? '#facc15' : '#4ade80'; rrect(x - 22, y - 36, 44 * f, 4, 2); ctx.fill();
      ctx.fillStyle = '#bfdbfe'; ctx.font = 'bold 10px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.strokeStyle = 'rgba(16,20,44,.85)'; ctx.lineWidth = 3; ctx.strokeText('Aliado', x, y + 34); ctx.fillText('Aliado', x, y + 34); continue;
    }
    const bu = al.badeline && al.bt0 ? al.bt0 - al.t : 9; if (bu < 0.52) continue;   // Badeline aún está dentro del espejo (86-madeline.js)
    efAura(ctx, x, y, al.r + 13, al.imp ? '#ff4a42' : al.nieve ? '#7fd0ff' : '#b06cff', 0.75 + 0.2 * Math.sin(game.t * 4), game.t);
    if (al.nieve) efMuneco(ctx, al, x, y); else drawAvatar(al.c, x, y, al.angle, { al, big: true, t: game.t, recoil: al.recoil, swing: al.swing, bade: al.badeline, hallu: al.hallu, scale: bu < 0.86 ? 0.35 + 0.65 * easeOut((bu - 0.52) / 0.34) : al.golemita ? 0.74 : 1 });
    let ry = y - al.r - 16; for (let k = 0; k < 6 && rot.some(q => Math.abs(q[0] - x) < 74 && Math.abs(q[1] - ry) < 21); k++) ry -= 21; if (!al.imp && players.some(q => Math.abs(q.x - al.x) < 74 && q.y - cy > ry - 44 && q.y - cy < ry + 20)) ry = y + al.r + 28; rot.push([x, ry]);   // si el jugador lo taparía, la etiqueta baja

    efVidaAliado(ctx, x, ry, 42, al.hp / al.maxHp, al.imp ? '#ef4444' : al.nieve ? '#4fb4ee' : '#a95cff', al.imp || !al.badeline && allies.filter(o => o.c && al.c && o.c.name === al.c.name && !o.badeline).length > 1 ? '' : `${al.badeline ? 'Badeline' : al.hallu ? 'Alucinación' : al.nieve ? 'Muñeco de nieve' : al.golemita ? 'Golemita' : al.c.name} · ${Math.ceil(al.t)} s`);
  }
  acAire(cx, cy); fpAire(cx, cy);   // espectros del Maestro y dobles del Rey (164-umbrarca.js)
  for (const Q of drawOrder()) asP(Q, () => drawPlayerOver(cx, cy));
  if (curBiome === 'base') cdAir(cx, cy);   // copas de los árboles de la ciudadela (134-ciudadela.js)
  drawHazards(cx, cy, true);
  for (const z of zones) if (z.type === 'ink' || z.type === 'tornado' || z.type === 'mfoot') drawZone(z, cx, cy);
  drawRockAir(cx, cy);   // Rockera: notas, chispas, confeti
  drawKaijuAir(cx, cy);   // Kaiju: polvo, bola de fuego y hongo
  drawMechaAir(cx, cy);   // Mecha-Kaiju: humo de misiles, placas del escudo, taladro
  drawAventAir(cx, cy);   // Aventurero: hojas, estrellitas y objetos de la mochila
  drawJakeAir(cx, cy);   // Perro mágico: estrellas de cómic, nubes, tirones
  drawGunterAir(cx, cy);   // Gunter: cristales, gotas, cáscara, estrellas
  drawLichAir(cx, cy);   // Lich: llamas, almas y «Caed»
  drawArrAir(cx, cy);   // Arrendajo: plumas, Os del grito, mareo
  drawMapacheAir(cx, cy);   // Mapache: palabras de cómic
  drawSombraAir(cx, cy);   // Sombra: murciélagos, capa y ojos en la noche
  drawTintaAir(cx, cy);   // Tinta: gotas y carta del arma
  drawCentellaAir(cx, cy);   // Centella: siluetas, anillos dorados, explosión sónica
  drawCabAir(cx, cy);   // Caballerito: tinta, almas, zarcillos de vacío
  drawEspinaAir(cx, cy);   // Espina: agujas que caen y fibras
  drawProyAir(cx, cy);   // Proyector: fotos, imágenes residuales, cristales
  drawVisorAir(cx, cy);   // Visor: destello del visor, rebotes con ángulos
  drawGbAir(cx, cy);   // Cazaespectros: punta del rayo, ectoplasma, mochila
  drawRgAir(cx, cy);   // Embaucador: sal, bocadillos, tarjetas, contador
  drawGlAir(cx, cy);   // Forjadora: construcciones de luz
  drawColosoAir(cx, cy);   // Coloso: placas y ojos rojos
  drawBoxAir(cx, cy);   // Boxeador: Destello oscuro, energía maldita, marcas
  drawDekuAir(cx, cy);   // Prodigio: nombres de los Smash, brazo roto
  drawLucioAir(cx, cy);   // Lúcio: notas, disco, escudo de la barrera
  drawBrAir(cx, cy);   // Brigitte: curas, chispas, estandarte
  drawPgAir(cx, cy);   // Paragón: estampidos, vaho, capa
  drawBrolyAir(cx, cy);   // Broly: estela de ki y rocas que se levantan
  drawDuoAir(cx, cy);   // Duo: notificaciones, ✓, campanas, plumas, llama de la racha
  drawCkAir(cx, cy);   // Científico: gotas, mobs absorbidos, portales de salida, escombros
  drawMineroAir(cx, cy);   // Minero: cubos, críticos, barrido, experiencia, humo, logro
  drawClaudeAir(cx, cy);   // Claude: tarjetas de herramientas, código, diff, plan, pensamientos
  drawGptAir(cx, cy);   // ChatGPT: alucinaciones, cursor, imagen generada, esfera de voz
  drawNinjaAir(cx, cy);   // Ninjago: llamas, brasas, hilos dorados del Spinjitzu
  drawMikuAir(cx, cy);   // Miku: puerro giratorio, notas, clave de sol, holograma
  drawSpartanAir(cx, cy);   // Espartano: estela del hacha, púas de hielo, atrapada, tatuaje
  drawDioAir(cx, cy);   // Dio: El Mundo, puños, MUDA, cuchillos, WRYYY, apisonadora
  drawDoraAir(cx, cy);   // Doraemon: viento, inventos, linterna, cañón, dorayakis, gorrocóptero
  drawChefAir(cx, cy);   // Chef: vapor, sartén, platos, comida, tarta
  drawGemaAir(cx, cy);   // Gema: pétalos, estallidos de burbuja, corazones
  drawJardineroAir(cx, cy);   // Jardinero: silbato, impactos por tipo, nave cebolla, fantasmitas
  drawHechiceroAir(cx, cy);   // Hechicero: runa cargándose, chispas
  drawAngelAir(cx, cy);   // Ángel: plumas, halo, estela, pilares de luz
  drawMedicoAir(cx, cy);   // Médico: brillo de la Supercarga, sierra, cruces, salpicaduras
  drawIngenieroAir(cx, cy);   // Ingeniero: fogonazos, casquillos, rayos del dispensador, chispas
  drawMecamaruAir(cx, cy);   // Mechamaru: robots que caen, propulsores
  drawVerdeAir(cx, cy);   // Bestia verde: cascotes, polvo, ondas, vapor
  drawPaladinAir(cx, cy);   // Paladín: barrera, estela del martillo, losas, tumbados
  drawGarrasAir(cx, cy);   // Garras: marcas de 3 garras, siluetas, rugido
  drawMotosierraAir(cx, cy);   // Motosierra: peonza, chispas, humo, ¡BRRRUM!
  drawGolemAir(cx, cy);   // Gólem: rocas volando, rayos de las grietas
  drawCaballauraAir(cx, cy);   // Caballaura: herraduras, flashes, textos de aura
  drawPmAir(cx, cy);
  drawVgAir(cx, cy);
  drawOmAir(cx, cy);
  drawTkAir(cx, cy);
  drawAoAir(cx, cy);   // Hermano (Todo): palmada, intercambio, hermano imaginario, recuerdo
  drawTlAir(cx, cy);   // Taladro: espirales, trozos, líneas de manga, GIGA DRILL BREAK
  drawIvAir(cx, cy);   // Titán: golpes, estampidos, caída y rótulo INVENCIBLE
  drawSnAir(cx, cy);
  drawVlAir(cx, cy);   // Voltio: carga del cañón, fogonazos, esferas, teletransporte   // Sans: Gaster Blasters, huesos rotos, esquiva y bocadillo
  drawAiAir(cx, cy); zoAire(cx, cy);   // IA nuevas (96-ias.js) y niebla de Shamak (155-zonas.js)
  skAir(cx, cy);   // skins (108-skins.js)
  drawEtAir(cx, cy);   // Enten: banco de peces, espejos, tinta, cortes
  drawBzAir(cx, cy);   // Speed Blaster: contador de combo, Blitz, Overdrive   // Tusk: actos, ráfaga ORA, taladro de las uñas   // Omnichico: transformación, fin del reloj, Alien X   // Vegeta: cúpula del Big Bang, carga de los rayos, chispas   // Peacemaker: Eagly, fogonazos, ondas del casco
  drawMadelineAir(cx, cy);   // Madeline: siluetas del impulso, cristales rotos, pluma
  drawGodzillaAir(cx, cy);   // Godzilla: sangre, fuego, rayos dorsales, macroexplosión
  drawIronAir(cx, cy);   // Armadura: anillos de los repulsores, humo de los misiles
  drawThorAir(cx, cy);   // Tronador: rayo del trueno, Thor cargado
  drawDavidAir(cx, cy);   // Cibernético: fogonazos, casquillos, motas congeladas, hackeo
  drawGojoAir(cx, cy);   // Infinito: ondas de la barrera, escombros del azul, 無量空処
  drawJosukeAir(cx, cy);   // Josuke: golpes, diamantes, rocas, curas, textos
  drawPresas(cx, cy); drawGestos(cx, cy); drawVerityAir(cx, cy);   // Lord Sonrisa: lunares dorados, caritas que revientan, trozos, cortes
  drawEstrellaAir(cx, cy);   // Capitán Estrella: estrellas, ¡CLANG!, escudo en alto
  drawBolaAir(cx, cy);   // Bola Demoledora: garfio, ¡BONK!
  drawNaipes(cx, cy, 1);
  drawThanosAir(cx, cy);   // Thanos: poderes de las gemas, ceniza del chasquido
  drawIceFxAir(cx, cy);   // trozos de hielo, polvo de nieve y destellos
  for (const z of zones) if (z.type === 'ragestorm') drawRageSky(z, cx, cy);   // nube, rayos y destellos por encima de todo
  for (const m of markers) {   // cosas que caen del cielo y la columna de fuego
    const f = m.t / m.life, x = m.x - cx, y = m.y - cy;
    if (m.pillar) drawFirePillar(x, y, f, m.r);
    else if (m.sphere) lgEsfera(ctx, m, cx, cy, f);
    else if (m.coin) {
      const h = (1 - f) * 260, sq = Math.abs(Math.cos(m.t * 18)); if (efMoneda(ctx, x, y - h, 14, m.t * 14 + (m.x + m.y) * 0.1)) continue;
      ctx.fillStyle = '#a16207'; ctx.beginPath(); ctx.ellipse(x, y - h, 10 * sq + 1.5, 10, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.ellipse(x, y - h, 8 * sq + 1, 8, 0, 0, TAU); ctx.fill();
    } else if (m.paintdrop) {
      const h = (1 - f) * 300;
      efGoton(ctx, x, y - h, 13, m.color);
    } else if (m.mechbomb) {
      const tb = Math.pow(f, 2.2) * 3.4, tn = Math.floor(m.t * 40); asP(m.o || P, () => drawAvatar(CHARS.find(q => q.id === 'pilota'), x + (srnd(tn, 7711) - 0.5) * tb, y + (srnd(tn, 7712) - 0.5) * tb, m.ang + (srnd(tn, 7713) - 0.5) * tb * 0.03, { t: game.t, mech: true, hurtFlash: Math.floor(m.t * (4 + f * 14)) % 2 }));
      ctx.font = '900 22px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.8)';
      const tx = Math.max(0, m.life - m.t).toFixed(1); ctx.strokeText(tx, x, y - 36); ctx.fillStyle = '#fca5a5'; ctx.fillText(tx, x, y - 36);
    }
  }
  for (const m of markers) if (m.meteor && !(m._f3 && m._f3 === T3.f)) {   // meteorito cayendo
    const f = m.t / m.life, x = m.x - cx + (1 - f) * 260, y = m.y - cy - (1 - f) * 520;
    efMeteoro(ctx, x, y, 0.62 + 0.34 * f, game.t * 5, Math.atan2(-520, 260), 1);
  }
  efBooms(ctx, cx, cy);
  // partículas y ondas con brillo (mezcla aditiva)
  ctx.globalCompositeOperation = 'lighter';
  efChispas(ctx, cx, cy); efRings(ctx, cx, cy);   // chispas, ondas de choque y estallidos en volumen (150-efectos.js)
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  efAsoma(cx, cy); siEncima(cx, cy);
  Fulgor.over(cx,cy);
  drawCanopies(cx, cy);
  efAvisosCopa(ctx, cx, cy); efRayos(ctx, cx, cy);   // rayos con ramas (150-efectos.js)
  drawLighting(cx, cy);
  drawMapSky(cx, cy);
  drawAmbientAir(cx, cy);
  efPantallas(ctx);   // carteles a pantalla completa: por encima de copas y nubes
  if (curBiome === 'laberinto') { ctx.fillStyle = 'rgba(250,240,170,.05)'; ctx.fillRect(0, 0, VW, VH); }
  if (curBiome === 'nave' && game.t % 14 < 4) { ctx.fillStyle = `rgba(220,38,38,${0.08 + 0.07 * Math.sin(game.t * 7)})`; ctx.fillRect(0, 0, VW, VH); }   // luz amarillenta de fluorescentes
  drawMotes(cx, cy);
  drawArena(cx, cy); if (LAB.choq && game.mode === 'lab') chqPinta(cx, cy);
  // noche cerrada: todo oscuro menos alrededor del jugador
  if (ultBuff('night')) {
    const nk = Math.min(1, P.ultBuff.t / 0.6, (6 - P.ultBuff.t) / 0.5);   // entra y sale con suavidad
    const g = ctx.createRadialGradient(P.x - cx, P.y - cy, 50, P.x - cx, P.y - cy, Math.max(VW, VH) * 0.42);
    g.addColorStop(0, `rgba(5,7,20,${0.25 * nk})`); g.addColorStop(1, `rgba(5,7,20,${0.85 * nk})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); if (nk > 0.3) efResalta(cx, cy, 0, 0, 0, '130,150,255');
  }
  tdStormOverlay(cx, cy);   // Tormenta divina (82-thor.js)
  if (players.some(q => q.sande > 0 && !q.dead && q.c.id !== 'cibernetico')) { ctx.globalAlpha = 0.08; ctx.fillStyle = '#22c55e'; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }   // implante de otros personajes (fusión, etc.)
  if (players.some(q => q.tstop > 0 && !q.dead)) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'hsl(0,0%,50%)'; ctx.fillRect(0, 0, VW, VH); if (players.some(q => q.za > 0)) { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(80,60,0,.12)'; ctx.fillRect(0, 0, VW, VH); } ctx.restore(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#4c1d95'; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
  diTimeTop(cx, cy);   // Dio y El Mundo siguen en color con el tiempo parado; reloj y «ゴゴゴ» (59-dio.js)
  hcTimeOverlay(cx, cy);   // Tiempo detenido del Hechicero (64-hechicero.js)
  gwRageOverlay();   // Frenesí de Garras (71-garras.js)
  cbOverlay();   // pose y ulti de Caballaura (77-caballaura.js)
  lvOverlay();   // Forma verdadera de Lord Sonrisa (78-verity.js)
  if (P.thermal > 0) drawThermal(cx, cy);
  drawConcertSky(cx, cy);
  if (curBiome === 'helado') dhAir(cx, cy);   // efectos del Reino Helado (130-deshielo.js)
  drawTintaFilm(cx, cy);   // Tinta: película antigua durante los «Super Arts»   // Rockera: oscuridad de sala, focos y láseres del «Concierto final»
  ctx.textAlign = 'center';
  efTextos(cx, cy);   // 150-efectos.js
  ctx.globalAlpha = 1;
  caRumbo();   // de dónde ha venido el golpe si llega de lejos (167-cartas.js)
  if (P.hurtFlash > 0) {
    const g = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.3, VW / 2, VH / 2, Math.max(VW, VH) * 0.7);
    g.addColorStop(0, 'rgba(220,38,38,0)'); g.addColorStop(1, `rgba(220,38,38,${P.hurtFlash * 1.4})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  }
  if (game.flash > 0) {   // fogonazo: sube la exposición sin tapar la escena con un velo lechoso
    const q = Math.min(1, game.flash * 1.3); ctx.fillStyle = '#fff6dc'; if (OPT.fx !== 'bajo') { ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = q * 0.6; ctx.fillRect(0, 0, VW, VH); ctx.globalCompositeOperation = 'source-over'; }
    ctx.globalAlpha = q * (q > 0.9 ? 0.45 : 0.15); ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1;
  }
  lgPolvo(cx, cy); lgCura(cx, cy); jdNivel(cx, cy, false);   // polvo de la llegada del jefe y subida de nivel
  jdRecoge(cx, cy);   // objetos recién cogidos (159-derrota.js)
  if (!vignette || vignette.width !== Math.max(1, VW)) makeVignette();
  ctx.drawImage(vignette, 0, 0, VW, VH);
  drawAtmosphere(); ftTelon(cx, cy); pasoRemolino(cx, cy);
  if (me && me.pendingUps > 0 && !game.lobby && state !== 'levelup' && !(game.banner > 0 && !game.bannerWho)) {   // aviso de mejoras guardadas
    const n = me.pendingUps, txt = `${n} mejora${n > 1 ? 's' : ''} lista${n > 1 ? 's' : ''} · ${MOBILE ? 'toca Mejoras' : 'pulsa V'}`, pu = 0.5 + 0.5 * Math.sin(game.t * 5); ctx.font = 'bold 15px "Segoe UI Emoji", Segoe UI, sans-serif'; const w = ctx.measureText(txt).width + 30, xa = hudEst() ? VW - 14 - w / 2 : VW / 2, x = xa - w / 2, y = hudEst() ? (game.boss && !game.boss.dead ? 166 : 116) : 78;
    ctx.save(); ctx.shadowColor = '#facc15'; ctx.shadowBlur = 8 + pu * 14; ctx.fillStyle = 'rgba(30,24,6,.92)'; rrect(x, y, w, 32, 16); ctx.fill(); ctx.restore(); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; rrect(x, y, w, 32, 16); ctx.stroke(); ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center'; ctx.fillText(txt, xa, y + 21); ctx.textAlign = 'left';
  }
  if (!FE.foto && state !== 'gameover' && (!caeUltimo() || caeT(me) < 0.3)) drawHud(); caeAire(cx, cy);
  if (emoteWheel) drawEmoteWheel();
  if (toolWheel && performance.now() - toolWheel.t0 > 230) drawToolWheel();
  else if (state === 'playing' || state === 'netguest') drawCrosshair();
  if (me && me.dead && players.length > 1) caeAviso();
}

// orden de dibujo: primero el compañero y al final tú, para que siempre te veas encima
function drawOrder() { return players.filter(q => q !== me && !q.dead).concat(me && !me.dead ? [me] : []); }
// lo que va debajo de los enemigos (rayos, torreta, escudo...)
function drawPlayerUnder(cx, cy) {
  if (P.berserk > 0 && !P.dead) efFuria(ctx, P.x - cx, P.y - cy, P.r, game.t, Math.min(1, P.berserk / 0.5));   // el Verdugo arde de rabia mientras dura
  if (P.c.id === 'infinito' && !P.dead && !(P.infDown > 0)) gjBarrier(P, P.x - cx, P.y - cy);   // barrera Infinito (80-gojo.js)
  if (P.giga && !P.dead) tlGigaDraw(P, P.x - cx, P.y - cy);   // Giga Drill Break (94-taladro.js)
  if (P.c.id === 'espartano' && !P.dead && (P.axeState === 'stuck' || P.axeState === 'back')) {
    if (P.axeState === 'back') { const a = Math.atan2(P.axeY - P.y, P.axeX - P.x), ax = P.axeX - cx, ay = P.axeY - cy; ctx.save(); ctx.translate(ax, ay); ctx.rotate(a); ctx.globalCompositeOperation = 'lighter'; const G = ctx.createLinearGradient(0, 0, 130, 0); G.addColorStop(0, 'rgba(150,220,255,.6)'); G.addColorStop(1, 'rgba(150,220,255,0)'); ctx.fillStyle = G; ctx.beginPath(); ctx.moveTo(0, -17); ctx.quadraticCurveTo(60, -10, 130, 0); ctx.quadraticCurveTo(60, 10, 0, 17); ctx.fill(); ctx.restore(); }   // estela de escarcha al volver
    drawAxeShape(P.axeX - cx, P.axeY - cy, P.axeState === 'back' ? (P.axeRot || 0) : 0.8);
  }
  if (P.c.id === 'remolino' && !P.dead && (P.masks > 0 || P.aku > 0)) {   // máscaras que flotan a su lado
    mscDraw(ctx, P, P.x - cx, P.y - cy);   // 160-llegadas.js
  }
  if ((P.spinT > 0 || P.tornado > 0) && !P.dead) efPeonza(ctx, P.x - cx, P.y - cy, P.tornado > 0 ? 74 : (P.c.reach + 6) * P.reachMult, game.t, P.tornado > 0 ? 1 : 0.8, P.tornado > 0);   // torbellino del giro
  // el carrito de golf del Arrendajo se dibuja en 31-arrendajo.js (debajo del jugador)
  if (P.war > 0 && !P.dead) {   // aura roja de la máquina de guerra y radio de las descargas
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(239,68,68,${0.25 + 0.15 * Math.sin(game.t * 10)})`; ctx.restore(); efAura(ctx, P.x - cx, P.y - cy, 240, '#ef4444', 0.6 + 0.12 * Math.sin(game.t * 10), game.t);
    if (P.wch > 0) {   // carga de los láseres: brillo rojo en los ojos que crece y una mira de dispersión
      const ch = P.wch, ex = P.x - cx + Math.cos(P.angle) * 26, ey = P.y - cy + Math.sin(P.angle) * 26;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, 14 + ch * 30); g.addColorStop(0, ch >= 1 ? 'rgba(255,255,255,.95)' : 'rgba(254,202,202,.9)'); g.addColorStop(1, 'rgba(239,68,68,0)'); ctx.fillStyle = g; circle(ex, ey, 14 + ch * 30); ctx.fill();
      const n = 2 + Math.round(ch * 5), spread = 0.05 + ch * 0.22; 
      for (let k = 0; k < n; k++) efCarril(ctx, ex, ey, P.angle + (k / (n - 1) - 0.5) * spread, 420, 5, ch, '255,90,80', 0.4 + 0.5 * ch);
      ctx.restore();
    }
  }
  if (P.pbub > 0 && !P.dead) drawGmBubble(P, cx, cy);   // burbuja rosa (62-gema.js)
  if (P.zip && !P.dead) {   // cable del gancho
    { const ax = P.zip.tx - cx, ay = P.zip.ty - cy, a = Math.atan2(ay - P.y + cy, ax - P.x + cx); for (const k of [-1, 1]) efCable(ctx, P.x - cx - Math.sin(a) * k * P.r * 0.75, P.y - cy + Math.cos(a) * k * P.r * 0.75, ax - Math.sin(a) * k * 9, ay + Math.cos(a) * k * 9, game.t + k, 1); }
  }
  if (P.c.id === 'verdugo' && !P.dead && P === me) {   // enemigos listos para ejecutar
    const th = P.ripTear ? 0.4 : 0.25;
    ctx.save();
    for (const e of enemies) {
      if (e.dead || e.type === 'jefe' || !e.maxHp || e.hp > e.maxHp * th) continue;
      const ex = e.x - cx, ey = e.y - cy; if (ex < -40 || ey < -40 || ex > VW + 40 || ey > VH + 40) continue;
      vdMarca(ctx, ex, ey, e.r, game.t, e.x % 5);   // 160-llegadas.js
    }
    ctx.restore();
  }
  if (P.c.id === 'anima' && !P.dead) ayStar(P, cx, cy);   // Star Platinum: detrás normalmente, delante cuando pega (143-aliados.js)
  if (P.pbeamT > 0 && !P.dead && P.pLocked && P.pEx !== undefined) {   // enganchado: el rayo sale hacia donde apuntas y se curva hasta el enemigo
    const a0 = P.angle, ox = P.x + Math.cos(a0) * 16, oy = P.y + Math.sin(a0) * 16, d = Math.hypot(P.pEx - ox, P.pEy - oy);
    efProton(ctx, ox - cx, oy - cy, ox + Math.cos(a0) * d * 0.55 - cx, oy + Math.sin(a0) * d * 0.55 - cy, P.pEx - cx, P.pEy - cy, 20 * (P.protonWide || 1) * (P.crossT > 0 ? 3 : 1), game.t);
  } else if (P.mbeamT > 0 && !P.dead && P.c.id === 'miku') { drawMikuBeam(P.x - cx + Math.cos(P.angle) * 16, P.y - cy + Math.sin(P.angle) * 16, P.angle, mikuLen(), game.t);
  } else if (P.pbeamT > 0 && !P.dead) { const ang = P.angle, L = protonLen(), x0 = P.x - cx + Math.cos(ang) * 16, y0 = P.y - cy + Math.sin(ang) * 16, x1 = x0 + Math.cos(ang) * L, y1 = y0 + Math.sin(ang) * L; efProton(ctx, x0, y0, (x0 + x1) / 2, (y0 + y1) / 2, x1, y1, 20 * (P.protonWide || 1) * (P.crossT > 0 ? 3 : 1), game.t); }
  if (P.vbeamT > 0 && !P.dead) drawBeam(P.x - cx + Math.cos(P.angle) * 14, P.y - cy + Math.sin(P.angle) * 14, P.angle, 560 * P.rangeMult, 16, 1, 'red');
  if (P.web) {   // telaraña del Arácnido
    const ax = P.web.ax - cx, ay = P.web.ay - cy;
    if (P.c.id === 'capitan') { const a = Math.atan2(ay - P.y + cy, ax - P.x + cx); for (const k of [-1, 1]) efCable(ctx, P.x - cx - Math.sin(a) * k * P.r * 0.75, P.y - cy + Math.cos(a) * k * P.r * 0.75, ax - Math.sin(a) * k * 7, ay + Math.cos(a) * k * 7, game.t + k, 1); } else efHebra(ctx, P.x - cx, P.y - cy, ax, ay, 2.6, game.t, 1);
    if (P.c.id === 'capitan') { if (Math.random() < 0.6) for (const k of [-1, 1]) kjDust(P.x - Math.cos(P.angle) * 22 - Math.sin(P.angle) * k * 9, P.y - Math.sin(P.angle) * 22 + Math.cos(P.angle) * k * 9, 15, 0.6, -Math.cos(P.angle) * 90 + rand(-30, 30), -Math.sin(P.angle) * 90 + rand(-30, 30), '#e9eff7'); }
    else {
    efTela(ctx, ax, ay, 24, 0.4, 1, 9);
    }
  }
  if (P.overflow > 0 && P.c.id !== 'embaucador') {   // aura del Psíquico desbordado (la de Reigen la dibuja 42-embaucador.js)
    psyDomo(ctx, P, P.x - cx, P.y - cy, 200);   // 150-efectos.js
  }
  if (P.choke) {   // agarre oscuro: zona que tira hacia el centro y rayos rojos desde la mano
    const ch = P.choke, x = ch.x - cx, y = ch.y - cy, f = 1 - ch.t / ch.total;
    efAgarre(ctx, x, y, ch.r, f, P.x - cx + Math.cos(P.angle) * 20, P.y - cy + Math.sin(P.angle) * 20, game.t);
  }
  if (P.c.kind === 'strum' && game.beatFlash > 0) {
rkPulso(ctx, P, P.x - cx, P.y - cy, clamp(1 - game.beatFlash / 0.12, 0, 1));   // 24-rockera.js: el pulso, a los dos lados, sin aro alrededor
    ctx.globalAlpha = 1;
  }
  // rayo atómico
  if (P.breath && P.breath.phase === 'fire') {
    const b = P.breath, w = beamWidthNow() * (b.wide || 1);
    const fade = Math.min(1, b.t * 3, (b.total - b.t) * 6 + 0.3);
    const pal = b.pal || (P.pinkMode ? 'pink' : P.redMode > 0 ? 'red' : 'blue');
    if (b.sk && skOf(P) && skOf(P).beam) skOf(P).beam(P, b, cx, cy, w, fade);   // rayo propio de una skin (108-skins.js)
    else if (P.c.id === 'kaiju' && b.shin) gzShinBeam(P, b, cx, cy, fade);   // Shin: rayo fino y limpio (84-godzilla.js)
    else if (b.twin) { const px = -Math.sin(b.ang), py = Math.cos(b.ang), off = P.r * 0.32;   // dos rayos finos, uno por ojo
      if (P.c.id !== 'kaiju') { Fulgor.beam(P.x - cx + Math.cos(b.ang) * b.eye, P.y - cy + Math.sin(b.ang) * b.eye, b.ang, b.len, w * 0.32, fade, pal, P.c.id); efOjosRayo(ctx, P.x - cx + Math.cos(b.ang) * b.eye, P.y - cy + Math.sin(b.ang) * b.eye, b.ang, b.len, w, off, fade, EF_CHORRO[pal] || '#4a9bff'); } else
      for (const s2 of [-1, 1]) drawBeam(P.x - cx + Math.cos(b.ang) * b.eye + px * off * s2, P.y - cy + Math.sin(b.ang) * b.eye + py * off * s2, b.ang, b.len, w * 0.32, fade, pal); }
    else drawBeam(P.x - cx + Math.cos(b.ang) * (b.eye || 14), P.y - cy + Math.sin(b.ang) * (b.eye || 14), b.ang, b.len, w, fade, pal, b.taper);
    if (P.c.id === 'kaiju' && !b.twin && !b.shin) kjBeamFx(P, b, cx, cy, w, fade, pal);
    if (P.c.id === 'kaiju' && !b.twin && !b.shin) gzBeamFx(P, b, cx, cy, w, fade);   // rayo propio de cada Godzilla (84-godzilla.js)
    if (P.c.id === 'mechakaiju' && !b.twin && !b.sk) mkBeamFx(P, b, cx, cy, w, fade);
    if (P.c.id === 'lich' && b.twin) lcBeamFx(P, b, cx, cy, w, fade);
    if (P.c.id === 'coloso' && b.twin) coEyesFx(P, b, cx, cy);
    if (P.c.id === 'paragon' && b.twin) pgHeatFx(P, b, cx, cy);
    if (P.c.id === 'visor' && !b.twin) vsBeamFx(P, b, cx, cy, w, fade);
    if (P.c.id === 'broly' && !b.twin) blBeamFx(P, b, cx, cy, w, fade);
    if (P.c.id === 'armadura' && !b.twin && !b.sk) irBeamFx(P, b, cx, cy, w, fade);
    if (P.c.id === 'vegeta' && !b.twin) vgBeamFx(P, b, cx, cy, w, fade);
    if (P.tailBeam) { const tip = kaijuTailTip(); drawBeam(tip.x - cx, tip.y - cy, b.tailAng, b.len * 0.8, w * 0.6, fade, P.pinkMode ? 'pink' : P.redMode > 0 ? 'red' : 'purple'); }
  }
  if (P.turret && P.c.id === 'forjadora') glTurretDraw(P, cx, cy);   // torreta de luz (43-forjadora.js)
  else if (P.turret) {
    const tr = P.turret, x = tr.x - cx, y = tr.y - cy;
    ctx.save(); ctx.globalAlpha = Math.min(1, tr.t * 2);
    ctx.fillStyle = 'rgba(74,222,128,.25)'; circle(x, y, 20); ctx.fill();
    ctx.fillStyle = '#14532d'; ctx.strokeStyle = '#86efac'; ctx.lineWidth = 2; ctx.fillRect(x - 11, y - 11, 22, 22); ctx.strokeRect(x - 11, y - 11, 22, 22);
    ctx.translate(x, y); ctx.rotate(tr.ang); ctx.fillStyle = '#86efac'; ctx.fillRect(4, -3, 16, 6);
    ctx.restore();
  }
  // el escudo de barrera del paladín lo dibuja 70-paladin.js
  // la peonza de la Motosierra la dibuja 72-motosierra.js
  if (P.chargeT > 0) {   // runa cargándose en la mano
    const x = P.x - cx + Math.cos(P.angle) * 24, y = P.y - cy + Math.sin(P.angle) * 24, r = 5 + P.chargeT * 13;
    ctx.save(); ctx.translate(x, y); ctx.rotate(game.t * 6); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = P.c.bullet; ctx.lineWidth = 2; efCirc(ctx, 0, 0, r);
    ctx.beginPath(); for (let k = 0; k < 3; k++) { const aa = k * TAU / 3; ctx.lineTo(Math.cos(aa) * r, Math.sin(aa) * r); } ctx.closePath(); ctx.stroke();
    ctx.restore();
  }
}
// el personaje y lo que lleva encima
function drawPlayerOver(cx, cy) {
  if (P.orbitYo && !P.dead) for (let k = 0; k < 2; k++) {   // yoyós en órbita
    const a = P.orbitYo.ang + k * Math.PI, x = P.x - cx + Math.cos(a) * 85, y = P.y - cy + Math.sin(a) * 85;
    efYoyo(ctx, x, y, 13, game.t + k, P.x - cx, P.y - cy, 1);
  }
  if ((P.inhale || P.feast > 0) && !P.dead) {   // viento que entra en la boca
    const x = P.x - cx, y = P.y - cy, R = P.feast > 0 ? 260 : 200;
    ctx.save(); if (!efSorbo(ctx, x, y, R, game.t, P.angle, P.feast > 0 ? TAU : 1.3)) { ctx.strokeStyle = 'rgba(236,252,203,.45)'; ctx.lineWidth = 2; }
    if (!artGet('fx-humo')) for (let k = 0; k < 5; k++) { const a = P.angle + (P.feast > 0 ? k * TAU / 5 + game.t : (k - 2) * 0.22), r0 = R * (1 - ((game.t * 2 + k * 0.2) % 1)); ctx.beginPath(); ctx.arc(x, y, r0, a - 0.15, a + 0.15); ctx.stroke(); }
    ctx.restore();
  }
  if ((P.c.id === 'glacial' || P.iceBreath > 0) && game.t - (P.flameT || -9) < 0.15 && !P.dead) {   // chorro de hielo (y el aliento helado de Paragón)
    const range = P.iceBreath > 0 ? 260 : P.c.range * P.rangeMult * (P.blizzard > 0 ? 1.4 : 1), x = P.x - cx + Math.cos(P.angle) * (P.r + 2), y = P.y - cy + Math.sin(P.angle) * (P.r + 2);
    if (!efLanza(ctx, x, y, P.angle, range, 0.38, 'hielo', game.t)) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [k, col] of [[1, 'rgba(29,78,216,.3)'], [0.75, 'rgba(56,189,248,.4)'], [0.45, 'rgba(240,249,255,.55)']]) {
      const L = range * k * (0.94 + 0.06 * Math.sin(game.t * 30 + k * 7)), hw = 0.38 * k; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y);
      for (let i = 0; i <= 8; i++) { const a = P.angle - hw + (2 * hw) * i / 8, rr = L * (0.88 + 0.12 * Math.sin(game.t * 22 + i * 2.1)); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.3;
    for (let k = 0; k < 5; k++) { const f = (game.t * 2.2 + k / 5) % 1, a = P.angle + Math.sin(k * 7.3) * 0.3, px = x + Math.cos(a) * range * f, py = y + Math.sin(a) * range * f, s2 = 3 + f * 3; ctx.beginPath(); for (let j = 0; j < 3; j++) { const b = j * Math.PI / 3 + game.t * 4; ctx.moveTo(px - Math.cos(b) * s2, py - Math.sin(b) * s2); ctx.lineTo(px + Math.cos(b) * s2, py + Math.sin(b) * s2); } ctx.stroke(); }   // copos
    ctx.restore();
    }
  }
  if (P.c.id === 'glacial' && P.blizzard > 0 && !P.dead) {   // ventisca alrededor
glVentisca(ctx, P.x - cx, P.y - cy, 360, game.t, Math.min(1, P.blizzard * 2));
  }
  if (P.fireBreath && !P.dead) {   // aliento de fuego de Scorpion: arranca de golpe y se apaga encogiendo
    const v = P.fireBreath.t, q = Math.min(1, (3 - v) * 6 + 0.25, v * 4 + 0.2), px = P.x - cx + Math.cos(P.angle) * (P.r + 3), py = P.y - cy + Math.sin(P.angle) * (P.r + 3);
    efLanza(ctx, px, py, P.angle, 238 * q, 0.37, 'fuego', game.t);
  }
  if (P.c.id === 'demonio' && game.t - (P.flameT || -9) < 0.15 && !P.dead) {   // cono de llamas del lanzallamas
    const blue = P.blueFire || ultBuff('hell'), range = P.c.range * P.rangeMult * (ultBuff('hell') ? 1.6 : 1);
    const x = P.x - cx + Math.cos(P.angle) * (P.r + 2), y = P.y - cy + Math.sin(P.angle) * (P.r + 2);
    if (!efLanza(ctx, x, y, P.angle, range, 0.36, blue ? 'azul' : 'fuego', game.t)) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [k, col] of [[1, blue ? 'rgba(37,99,235,.35)' : 'rgba(220,38,38,.35)'], [0.75, blue ? 'rgba(96,165,250,.45)' : 'rgba(249,115,22,.5)'], [0.45, blue ? 'rgba(224,242,254,.6)' : 'rgba(253,224,71,.6)']]) {
      const L = range * k * (0.92 + 0.08 * Math.sin(game.t * 40 + k * 7)), hw = 0.36 * k;
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y);
      for (let i = 0; i <= 8; i++) { const a = P.angle - hw + (2 * hw) * i / 8, rr = L * (0.85 + 0.15 * Math.sin(game.t * 30 + i * 2.1)); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    }
  }
  if (P.emote) drawEmoteBubble(P.x - cx, P.y - cy - P.r - 46, P.emote);
  if (P.inkBeam) {
    const b = P.inkBeam, fade = Math.min(1, b.t * 3, (b.total - b.t) * 6 + 0.3);
    if (!efTintero(ctx, P.x - cx + Math.cos(b.ang) * 16, P.y - cy + Math.sin(b.ang) * 16, b.ang, b.len, 42, fade, b.total - b.t)) drawBeam(P.x - cx + Math.cos(b.ang) * 16, P.y - cy + Math.sin(b.ang) * 16, b.ang, b.len, 42, fade, 'ink');
  }
  if (P === players[0]) drawHealBeams(cx, cy);
  ctx.globalAlpha = 1; drawPlayer(cx, cy);   // un efecto de antes que se dejaba la transparencia puesta pintaba al héroe medio borrado
  if (P !== me) drawMateTag(cx, cy);
  if (P.ghost) {   // fantasma de tinta
    const gh = P.ghost, x = gh.x - cx, y = gh.y - cy + Math.sin(game.t * 5) * 4, IM = artGet('fx-tinta');
    if (IM) { const n = (IM.naturalWidth || IM.width) / 4, dx = gh.x - (gh._x ?? gh.x), dy = gh.y - (gh._y ?? gh.y); if (dx * dx + dy * dy > 0.02) gh._a = (gh._a ?? P.angle) + Math.atan2(Math.sin(Math.atan2(dy, dx) - (gh._a ?? P.angle)), Math.cos(Math.atan2(dy, dx) - (gh._a ?? P.angle))) * 0.18; gh._x = gh.x; gh._y = gh.y; const al = Math.min(1, gh.t); ctx.save(); ctx.globalAlpha = 0.4 * al; ctx.drawImage(cdSoft('0,0,0'), x - 38 + 8, y - 34 + 24, 76, 68); ctx.globalAlpha = 0.95 * al; ctx.translate(x, y); ctx.rotate(gh._a ?? P.angle); ctx.drawImage(IM, (Math.floor(game.t * 9) & 3) * n, 0, n, n, -45, -45, 90, 90); ctx.restore(); }   // sábana modelada que ondea (arte/enseres.py hoja «tinta»)
    else {
    ctx.save(); ctx.globalAlpha = Math.min(1, gh.t) * 0.92;
    ctx.fillStyle = '#f5f5f4'; ctx.strokeStyle = '#0a0a0a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y - 6, 22, Math.PI, 0);
    for (let i = 0; i <= 6; i++) ctx.lineTo(x + 22 - i * 44 / 6, y + 18 + (i % 2 ? -6 : 2) + Math.sin(game.t * 10 + i) * 2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0a0a0a';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 8, y - 8, 4, 6.5, 0, 0, TAU); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(x, y + 5, 5, 4, 0, 0, TAU); ctx.fill();
    ctx.restore(); }
  }
  if (P.saw && P.c.id === 'forjadora') glSawDraw(P, cx, cy);   // sierra de luz unida al anillo (43-forjadora.js)
  else if (P.saw) {
    const sw = P.saw, x = sw.x - cx, y = sw.y - cy;
    ctx.save(); ctx.translate(x, y); ctx.rotate(sw.rot);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, sw.t) * 0.9;
    ctx.fillStyle = 'rgba(74,222,128,.35)'; circle(0, 0, 50); ctx.fill();
    ctx.fillStyle = '#86efac'; ctx.beginPath();
    for (let i = 0; i < 24; i++) { const rr = i % 2 ? 30 : 44, aa = i * TAU / 24; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
    ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#14532d'; circle(0, 0, 12); ctx.fill();
    ctx.restore();
  }
  if (P.orbiters) {   // brotes girando alrededor
    const o = P.orbiters;
    for (let i = 0; i < o.n; i++) {
      const a = o.ang + i * TAU / o.n, r = 70 + (i % 2) * 40, x = P.x - cx + Math.cos(a) * r, y = P.y - cy + Math.sin(a) * r;
      jdDraw(SPROUTS[i % SPROUTS.length].id, x, y, a + Math.PI / 2, 0.7, 1);
    }
  }
  if (P.windup) {     // cargando una ulti
    const w = P.windup, f = 1 - w.t / w.total, x = P.x - cx, y = P.y - cy;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (w.kind === 'sphere') {
      const r = 15 + f * 60;
      if (efBola(ctx, x, y - 90 - f * 30, r, '#38bdf8', 1, game.t * 1.5)) { for (let k = 0; k < (OPT.fx === 'bajo' ? 4 : 12); k++) { const u = (game.t * 1.1 + srnd(k, 2971)) % 1, a = srnd(k, 2972) * TAU, d = r + (1 - u) * 130, s = 3 + 4 * u; ctx.globalAlpha = Math.sin(Math.PI * u); ctx.drawImage(cdSoft('170,230,255'), x + Math.cos(a) * d - s, y - 90 - f * 30 + Math.sin(a) * d - s, s * 2, s * 2); } } else {
      ctx.globalAlpha = 0.45; ctx.fillStyle = '#38bdf8'; circle(x, y - 90 - f * 30, r * 1.4); ctx.fill();
      ctx.globalAlpha = 0.9; ctx.fillStyle = '#bae6fd'; circle(x, y - 90 - f * 30, r); ctx.fill(); }
    } else if (w.kind === 'arrow') {   // flecha de fuego formándose: las llamas acuden a la mano, se estiran y la punta se pone al blanco
      const c = Math.cos(P.angle), s = Math.sin(P.angle), L = 18 + f * 40, X = x + c * (12 + L), Y = y + s * (12 + L), g = ctx, lo = OPT.fx === 'bajo'; g.globalAlpha = 0.35 + 0.5 * f; const q = 26 + 44 * f; g.drawImage(cdSoft('255,110,30'), X - c * L * 0.4 - q, Y - s * L * 0.4 - q, q * 2, q * 2);
      g.globalCompositeOperation = 'source-over'; for (let k = 0; k < 3; k++) efLengua(g, 'fuego', X - c * 6 + s * (k - 1) * 4, Y - s * 6 - c * (k - 1) * 4, (L * 0.75 + 16 * f) * (k === 1 ? 1.25 : 0.9), P.angle + Math.PI + (k - 1) * 0.16 + 0.07 * Math.sin(game.t * 21 + k * 2), game.t * 1.5 + k * 0.3, 0.6 + 0.4 * f, k % 2);
      g.save(); g.translate(X, Y); g.rotate(P.angle); for (const [m, col] of [[1, '#ff7a1a'], [0.68, '#ffd23f'], [0.36, '#fffbe6']]) { g.fillStyle = col; g.beginPath(); g.moveTo(17 * (0.6 + f * 0.6) * (0.55 + m * 0.45), 0); g.lineTo(-7 * m, 9 * m * (0.6 + f * 0.6)); g.lineTo(-3 * m, 2.2 * m); g.lineTo(-L * 0.9 * m, 1.6 * m); g.lineTo(-L * 0.9 * m, -1.6 * m); g.lineTo(-3 * m, -2.2 * m); g.lineTo(-7 * m, -9 * m * (0.6 + f * 0.6)); g.closePath(); g.fill(); } g.restore();
      g.globalCompositeOperation = 'lighter'; for (let k = 0; k < (lo ? 5 : 14); k++) { const u = (game.t * 1.7 + srnd(k, 2981)) % 1, a = srnd(k, 2982) * TAU + u * 1.6, d = (1 - u) * (46 + 40 * f), z = 2 + 4 * u; g.globalAlpha = Math.sin(Math.PI * u) * 0.9; g.drawImage(cdSoft('255,190,90'), X + Math.cos(a) * d - z, Y + Math.sin(a) * d - z, z * 2, z * 2); }
    }
    ctx.restore();
    if (w.kind === 'prodigio' && P.c.id === 'elastico') {   // infla el puño gigante echándolo hacia atrás
      const e = f * f * (3 - 2 * f), pull = 16 + e * 104, sh = Math.sin(game.t * 71) * 2.4 * f, la = P.angle + Math.PI - 0.42 * (1 - e * 0.4), fx = x + Math.cos(la) * pull + sh, fy = y + Math.sin(la) * pull - sh, sz = P.r * (0.9 + e * 3.4) * (1 + 0.05 * Math.sin(game.t * 34) * f), col = fistColor(P.c), hx = x - Math.sin(P.angle) * P.r * 0.72, hy = y + Math.cos(P.angle) * P.r * 0.72;
      const d = Math.hypot(fx - hx, fy - hy), nx = -(fy - hy) / d, ny = (fx - hx) / d; gomaBrazo(ctx, hx, hy, (hx + fx) / 2 + nx * 16 * f, (hy + fy) / 2 + ny * 16 * f, fx - Math.cos(la) * sz * 0.5, fy - Math.sin(la) * sz * 0.5, 5.2 + 5 * e, sz * 0.8, col, animSuit(P.c), f, e);
      drawFist(fx, fy, P.angle, sz, col);
      if (f > 0.35) for (let k = 0; k < (OPT.fx === 'bajo' ? 3 : 7); k++) { const u = (game.t * 1.6 + srnd(k, 2995)) % 1, q = srnd(k, 2996) * TAU; efBocanada(ctx, fx + Math.cos(q) * sz * (1.1 + 0.7 * u), fy + Math.sin(q) * sz * (1.1 + 0.7 * u), 9 + 15 * u, u, '#ffffff', 0.55 * Math.sin(Math.PI * u) * f, k); }   // vapor de la piel al inflarse
    } else if (w.kind === 'prodigio' || w.kind === 'punch') {   // echa el puño hacia atrás antes del golpe
      const pull = 10 + f * 16, sh = rand(-1.5, 1.5) * f;
      const fx = x - Math.cos(P.angle) * pull + sh, fy = y - Math.sin(P.angle) * pull + sh;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const q = 22 + 22 * f; ctx.globalAlpha = 0.4 + 0.5 * f; const gl = w.kind === 'punch' ? efRGB(P.c.color) : '70,235,200'; ctx.drawImage(cdSoft(gl), fx - q, fy - q, q * 2, q * 2); ctx.restore(); drawFist(fx, fy, P.angle, P.r * (0.72 + f * 0.5), fistColor(P.c));   // el puño se carga: brilla y le saltan rayos verdes
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.5 * f; for (let k = 0; k < (OPT.fx === 'bajo' ? 2 : 4); k++) { const n = Math.floor(game.t * 14) + k * 7, a = srnd(n, 2991) * TAU, d = 13 + (14 + 18 * f) * srnd(n, 2992); efRayito(ctx, fx + Math.cos(a) * 7, fy + Math.sin(a) * 7, fx + Math.cos(a + 0.5) * d, fy + Math.sin(a + 0.5) * d, w.kind === 'punch' ? efRGB(P.c.color) : '110,255,214', game.t + k); } ctx.restore();
    }
  }
  if (P.forgeHold && P.forgeHold.t > 0.12) glHoldFx(P, P.x - cx, P.y - cy);   // manteniendo para abrir el menú de objetos
  if (false) {
    const f = Math.min(1, P.forgeHold.t / 0.6), x = P.x - cx, y = P.y - cy;
    ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 6; efCirc(ctx, x, y, P.r + 14);
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, P.r + 14, -Math.PI / 2, -Math.PI / 2 + TAU * f); ctx.stroke();
  }
  if (P.kiCharge) {   // cargando la onda de energía
    const f = P.kiCharge.t / 3, x = P.x - cx + Math.cos(P.angle) * 22, y = P.y - cy + Math.sin(P.angle) * 22;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (efBola(ctx, x, y, 9 + f * 17, '#38bdf8', 1, game.t * 3)) { ctx.restore(); } else {
    ctx.globalAlpha = 0.5; ctx.fillStyle = '#38bdf8'; circle(x, y, 8 + f * 18); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = '#e0f2fe'; circle(x, y, 4 + f * 8); ctx.fill();
    ctx.restore(); }
  }
  if (P.spinCharge) {   // barra de carga de Centella
    const f = clamp(P.spinCharge.t / 6, 0, 1); alRato(ctx, P.x - cx, P.y - cy, P.r + 18, Math.max(0.02, f), f >= 1 ? '#7dd3fc' : '#ffc93c', 1, OPT.fx === 'bajo');   // cuentas que se van encendiendo; azules al estar a tope
  }
}
function drawEmoteBubble(x, y, em) {
  const pop = Math.min(1, (2.6 - em.t) * 6), fade = Math.min(1, em.t * 3), sc = 0.6 + 0.4 * pop + Math.sin(game.t * 8) * 0.03;
  ctx.save(); ctx.globalAlpha = fade; ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 21, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 18); ctx.lineTo(0, 30); ctx.lineTo(6, 18); ctx.closePath(); ctx.fill();
  ctx.font = '24px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(EMOTES[em.i] || '❓', 0, 1);
  ctx.restore();
}
function drawEmoteWheel() {
  const w = emoteWheel, sel = emoteSel(), n = EMOTES.length;
  ctx.save();
  ctx.fillStyle = 'rgba(10,12,16,.55)'; circle(w.x, w.y, 130); ctx.fill();
  for (let i = 0; i < n; i++) {
    const a = i * TAU / n, x = w.x + Math.cos(a) * 90, y = w.y + Math.sin(a) * 90, on = i === sel;
    ctx.fillStyle = on ? 'rgba(250,204,21,.95)' : 'rgba(30,36,45,.95)'; ctx.strokeStyle = on ? '#fff' : '#475569'; ctx.lineWidth = 2;
    circle(x, y, on ? 32 : 26); ctx.fill(); ctx.stroke();
    ctx.font = `${on ? 30 : 24}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(EMOTES[i], x, y + 1);
  }
  ctx.fillStyle = '#e8ecf1'; ctx.font = 'bold 13px Segoe UI, sans-serif'; ctx.textBaseline = 'middle';
  ctx.fillText(sel < 0 ? 'Mueve el ratón' : 'Suelta F', w.x, w.y);
  ctx.textBaseline = 'alphabetic';
  // línea hacia el ratón
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.lineTo(mouse.rx, mouse.ry); ctx.stroke();
  ctx.restore();
}
function drawMateTag(cx, cy) {
  const x = P.x - cx, y = P.y - cy, r = P.r;
  efVidaAliado(ctx, x, y - r - 17, 44, P.hp / P.maxHp, '#35c96a', playerName(P));
}
let atmoCv = null, atmoRays = null;
function drawAtmosphere() {   // viñeta suave y rayos de luz por encima del escenario
  const W = Math.ceil(VW), H = Math.ceil(VH);
  if (!atmoCv || atmoCv.width !== W || atmoCv.height !== H) {
    atmoCv = document.createElement('canvas'); atmoCv.width = W; atmoCv.height = H; const g = atmoCv.getContext('2d');
    const v = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.5, VW / 2, VH / 2, Math.max(VW, VH) * 0.8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.5, 'rgba(2,6,14,.1)'); v.addColorStop(1, 'rgba(2,6,14,.44)'); g.fillStyle = v; g.fillRect(0, 0, VW, VH);
    // rayos de sol: cada haz son muchas franjas finas superpuestas (borde difuminado), a un cuarto de tamaño. Se pintan 4,5 veces más fuertes y se rebajan al componer: con alfas de milésimas el redondeo a 8 bits dejaba una trama de puntos
    atmoRays = document.createElement('canvas'); atmoRays.width = Math.ceil(VW / 4); atmoRays.height = Math.ceil(VH / 4); const r = atmoRays.getContext('2d'); r.scale(0.25, 0.25); r.globalCompositeOperation = 'lighter';
    for (const [fx, w, al] of [[0.84, 0.2, 0.1], [0.6, 0.12, 0.07], [1.03, 0.1, 0.06]]) for (let k = 0; k < 14; k++) {
      const h = VW * w * (k + 1) / 28, x0 = VW * fx, q = r.createLinearGradient(x0, 0, x0 - VW * 0.42, VH); q.addColorStop(0, `rgba(255,240,205,${(al / 14 * 1.9 * 4.5).toFixed(4)})`); q.addColorStop(0.55, `rgba(255,240,205,${(al / 14 * 4.5).toFixed(4)})`); q.addColorStop(1, 'rgba(255,240,205,0)'); r.fillStyle = q;
      r.beginPath(); r.moveTo(x0 - h, -10); r.lineTo(x0 + h, -10); r.lineTo(x0 + h * 1.5 - VW * 0.5, VH + 10); r.lineTo(x0 - h * 1.5 - VW * 0.5, VH + 10); r.closePath(); r.fill();
    }
  }
  const B = BIOMES[curBiome];
  if (B && !game.lobby && (B.dark || 0) < 0.6 && !mapRooms && !SU_INDOOR.has(curBiome) && OPT.fx !== 'bajo' && curBiome !== 'barco' && !((game.night || 0) > 0.1 && (curBiome === 'camping' || curBiome === 'claro'))) {
    if (curBiome !== 'claro') atmoHaces();   // en el Claro los pinta la penumbra del laberinto
  }
  ctx.drawImage(atmoCv, 0, 0, VW, VH);
}
function atmoHaces() { if (!atmoRays) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (0.75 + 0.25 * Math.sin(game.t * 0.4)) / 4.5; ctx.drawImage(atmoRays, Math.sin(game.t * 0.11) * VW * 0.02, 0, VW, VH); ctx.restore(); }
function rrect(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); else ctx.rect(x, y, w, h); }
const BAR_COL = new Map();
function barCol(c) {   // en las barras gruesas va un letrero blanco encima: los colores muy claros se oscurecen lo justo
  let v = BAR_COL.get(c); if (v !== undefined) return v; v = c; const m = /^#([0-9a-f]{6})$/i.exec(c), q = m ? [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)) : /^rgb\(/.test(c) ? c.match(/[\d.]+/g).map(Number) : null;
  if (q) { const l = (0.3 * q[0] + 0.59 * q[1] + 0.11 * q[2]) / 255; if (l > 0.62) v = `rgb(${q.slice(0, 3).map(n => Math.round(n * 0.6 / l)).join()})`; } if (BAR_COL.size > 200) BAR_COL.clear(); BAR_COL.set(c, v); return v;
}
function bar(x, y, w, h, f, color, bg) {
  ctx.fillStyle = bg || 'rgba(0,0,0,.65)'; rrect(x, y, w, h, h / 2); ctx.fill();
  const fw = Math.max(0, (w - 4) * clamp(f, 0, 1));
  if (fw > 1) {   // relleno con volumen: luz por arriba, sombra por abajo, brillo fino y la punta encendida
    ctx.fillStyle = h >= 15 ? barCol(color) : color; rrect(x + 2, y + 2, fw, h - 4, (h - 4) / 2); ctx.fill(); ctx.fillStyle = hudVert(y, h, 'b'); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.34)'; rrect(x + 5, y + 3.2, Math.max(0, fw - 6), Math.max(1, (h - 4) * 0.2), (h - 4) / 4); ctx.fill();
    if (fw > h && f < 0.995) { ctx.fillStyle = 'rgba(255,255,255,.5)'; rrect(x + fw - 1.5, y + 4.5, 2, h - 9, 1); ctx.fill(); }
  }
}
const TIRO_NOM = { chef: 'cuchillo', shinobi: 'kunái,kunáis', forjadora: 'puño', jardinero: 'brote', guerrero: 'bola de ki,bolas de ki', vegeta: 'bola de ki,bolas de ki', piccolo: 'bola de ki,bolas de ki', prodigio: 'golpe de aire,golpes de aire', tahur: 'bola', armadura: 'repulsor,repulsores', escarcha: 'fragmento', hechicero: 'runa', aracnido: 'telaraña', psiquico: 'objeto', embaucador: 'pellizco de sal,pellizcos de sal', visor: 'rayo', cientifico: 'disparo', voltio: 'limón,limones', saltarin: 'bola de fuego,bolas de fuego', gloton: 'bocanada', cazadora: 'disparo', infinito: 'orbe', huesos: 'hueso', caos: 'lanza', cazaespectros: 'rayo', conejo: 'zanahoria', gema: 'escudo', esponja: 'pompa', furia: 'bola de plasma,bolas de plasma', sonrisa: 'sonrisa', isaac: 'lágrima', mechakaiju: 'misil,misiles', claude: 'chispa', chatgpt: 'respuesta', grok: 'equis,equis', gemini: 'chispa', copilot: 'cinta', perplexity: 'cita', metaai: 'anillo', duo: 'lección,lecciones', mecamaru: 'pulso', balatro: 'carta', gambito: 'carta', madeline: 'cristal,cristales', miku: 'rayo musical,rayos musicales', zane: 'shuriken,shurikens', genji: 'shuriken,shurikens', reyhielo: 'rayo de hielo,rayos de hielo', gunter: 'botella', lich: 'llama', doraemon: 'cañonazo', aang: 'golpe elemental,golpes elementales', frieren: 'rayo', doom: 'rayo', mrbeast: 'fajo', bakugo: 'explosión,explosiones',
  sombra: 'batarang,batarangs', espina: 'aguja', tronador: 'martillo', gyro: 'bola', tron: 'disco', shangchi: 'anillo' };   // lo que lanza cada uno, en singular y plural (si no basta con añadir una «s»)
const tiroNom = (c, n) => { const [s, p] = (c.skin ? 'disparo' : TIRO_NOM[c.id] || (c.id === 'mono' ? 'dardo' : 'disparo')).split(','); const u = n > 1 ? p || s + 's' : s; return u === 'disparo' || u === 'disparos' ? (n > 1 ? 'proyectiles' : 'proyectil') : u; };
const HUD_GR = new Map();
function hudVert(y, h, k) {   // degradado vertical guardado por altura y sitio: 'b' barra, 'p' cristal de panel, 'f' filo de panel
  const id = k + Math.round(y * 2) + '_' + h; let g = HUD_GR.get(id); if (g) return g; if (HUD_GR.size > 160) HUD_GR.clear(); g = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [q, c] of k === 'b' ? [[0, 'rgba(255,255,255,.26)'], [0.45, 'rgba(255,255,255,0)'], [0.55, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']] : k === 'p' ? [[0, 'rgba(30,38,52,.84)'], [0.5, 'rgba(15,20,29,.8)'], [1, 'rgba(8,11,17,.86)']] : [[0, 'rgba(214,228,255,.34)'], [0.35, 'rgba(214,228,255,.1)'], [1, 'rgba(214,228,255,.05)']]) g.addColorStop(q, c);
  HUD_GR.set(id, g); return g;
}
function panel(x, y, w, h) {   // cristal oscuro con sombra debajo y el filo de arriba iluminado
  ctx.fillStyle = 'rgba(0,0,0,.2)'; rrect(x - 1, y + 2, w + 2, h + 1.5, 12); ctx.fill();
  ctx.fillStyle = hudVert(y, h, 'p'); rrect(x, y, w, h, 11); ctx.fill(); ctx.strokeStyle = hudVert(y, h, 'f'); ctx.lineWidth = 1.2; rrect(x + 0.6, y + 0.6, w - 1.2, h - 1.2, 10.5); ctx.stroke();
}
function hudTecla(x, y, s, tx, on) {   // tecla de teclado con relieve
  ctx.fillStyle = 'rgba(0,0,0,.55)'; rrect(x, y + 2, s, s, 5); ctx.fill(); ctx.fillStyle = on ? '#fff6d6' : '#cfd7e3'; rrect(x, y, s, s - 1, 5); ctx.fill(); ctx.fillStyle = on ? '#ffffff' : '#eef2f8'; rrect(x + 2, y + 1.2, s - 4, s - 5.5, 4); ctx.fill();
  ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#1b2230'; ctx.fillText(tx, x + s / 2, y + s / 2 + 3);
}

const HUD_CARA = new Map();
// caja que ocupa cada personaje mirando a 0,5 rad con escala 1: [centro x, centro y, semilado]. Sacada con getImageData; sirve para encuadrar los retratos de los menús sin cortar armas ni capas
const AV_CAJA = { umbrarca:[4,3,26], reybestias:[-10,-4,38], recluta:[8,3,29], escopetera:[2,2,30], mago:[2,1,30], kaiju:[-12,-6,32], rockera:[9,5,27], mono:[-5,-2,21], sombra:[-11,-5,29], tinta:[6,-3,25], centella:[-4,-2,23], caballerito:[-3,6,27], espina:[-6,0,25], chef:[5,3,27], forjadora:[-1,-1,20], titan:[1,0,21], jardinero:[-4,1,23], cazador:[-3,0,28], acechador:[-14,-7,38], guerrero:[-2,-2,24], prodigio:[-6,-3,26], boxeador:[-1,0,21], explorador:[-2,8,29], shinobi:[-2,-1,33], tronador:[-3,3,35], armadura:[1,-1,20], elastico:[2,1,21], motosierra:[10,2,30], cadena:[-8,-3,27], escarcha:[-4,0,25], hechicero:[-8,-7,34], mercenario:[0,-2,30], velocista:[5,2,24], paladin:[1,17,44], tahur:[0,0,20], pilota:[6,4,39], mancha:[1,0,28], tirano:[5,-5,43], lobo:[2,0,27], demonio:[-6,-5,30], topo:[3,3,27], paragon:[-15,-11,37], aracnido:[0,-1,19], psiquico:[1,0,19], embaucador:[0,-1,19], cibernetico:[3,1,23], visor:[1,0,20], triplet:[2,9,32], cientifico:[3,1,26], voltio:[3,2,22], giro:[3,1,21], saltarin:[-1,-1,19], gloton:[-1,1,22], cazadora:[5,1,27], segador:[4,5,40], anima:[-4,-3,24], infinito:[0,-1,22], respiro:[5,8,33], capitan:[17,13,44], verdugo:[12,5,33], huesos:[0,-1,19], karateka:[-8,-4,28], minero:[13,12,35], taladro:[8,-3,36], caos:[-5,-4,23], come:[0,0,17], remolino:[0,-1,20], espartano:[6,1,32], hermano:[-3,1,30], cazaespectros:[1,2,29], coloso:[3,2,35], conejo:[-5,-1,25], aventurero:[2,11,31], perrito:[-2,0,23], gema:[-1,1,21], arrendajo:[-4,0,27], mapache:[-6,-4,24], omni:[1,0,20], garras:[7,4,25], rayo:[-5,-2,30], esponja:[0,1,22], verde:[3,3,35], furia:[-12,1,42], sonrisa:[-1,3,25], aura:[3,-1,24], tusk:[-1,-2,45], gyro:[-2,3,48], blaster:[-1,-1,22], proyector:[-2,-2,21], impostor:[2,4,27], isaac:[2,0,19], thanos:[1,2,32], angel:[-4,-2,37], medico:[6,2,28], ingeniero:[7,4,29], ritmo:[1,4,30], escudera:[-5,9,39], bola:[6,5,32], estrella:[-1,4,27], golem:[6,4,41], mechakaiju:[-6,0,33], glacial:[-9,-5,28], subaru:[0,0,20], enten:[5,9,32], claude:[1,0,20], chatgpt:[1,0,20], grok:[1,0,20], gemini:[1,0,20], copilot:[1,0,20], perplexity:[1,0,20], metaai:[1,0,20], duo:[-3,-1,19], vegeta:[-3,-2,24], mecamaru:[-1,2,25], broly:[-5,0,33], balatro:[-4,1,26], madeline:[-4,0,23], miku:[-11,-4,39], peacemaker:[-1,0,22], kai:[0,8,35], cole:[-10,-5,32], jay:[3,7,39], zane:[-8,-4,28], reyhielo:[4,0,29], gunter:[0,0,18], lich:[-6,-5,31], tron:[1,3,23], dio:[-6,-5,28], josuke:[1,0,21], doraemon:[1,4,25], aang:[3,2,23], frieren:[-4,-2,35], gambito:[-5,0,25], shangchi:[4,0,24], genji:[-3,1,22], joker:[-4,3,25], doom:[-10,-5,29], mrbeast:[-2,2,22], bakugo:[3,2,25], piccolo:[-10,-5,29] };
function avCabe(g, c, x, y, lado) {   // dibuja al personaje centrado en (x, y) y encajado en un cuadrado de ese lado
  if (t3Encaja(g, c, x, y, lado)) return; const [bx, by, R] = AV_CAJA[c.id] || [0, 0, 26], s = clamp(lado / 2 / (R + 1), lado / 100, lado / 44); withCtx(g, () => { ctx.save(); try { drawAvatar(c, x - bx * s, y - by * s, 0.5, { t: 1.3, scale: s }); } catch (e) { } ctx.restore(); });
}
function hudCara(c, N = 132, suelto = 0) {   // el personaje en partida, visto desde arriba, recortado en redondo; se repinta cada dos segundos por si aún cargaba su dibujo o cambia de ropa
  let o = suelto ? null : HUD_CARA.get(c), now = performance.now(); if (o && now - o.t < 2000) return o.c; if (HUD_CARA.size > 12) HUD_CARA.clear(); if (!o) { o = { c: document.createElement('canvas') }; if (!suelto) HUD_CARA.set(c, o); } o.t = now; o.c.width = o.c.height = N; const g = o.c.getContext('2d'), R = N / 2, G = g.createRadialGradient(R, R * 0.8, 4, R, R, R); G.addColorStop(0, shade(c.color, -0.1)); G.addColorStop(0.7, shade(c.color, -0.62)); G.addColorStop(1, '#070a12'); g.beginPath(); g.arc(R, R, R, 0, TAU); g.clip(); g.fillStyle = G; g.fillRect(0, 0, N, N);
  g.drawImage(cdSoft('0,0,8'), R * 0.33, R * 0.6, R * 1.33, R * 1.27); if (suelto) avCabe(g, c, R, R * 1.02, N * 0.8); else if (t3Encaja(g, c, R, R * 1.16, N * 1.02)) { } else withCtx(g, () => { ctx.save(); try { drawAvatar(c, R, R * 1.05, 0.6, { t: 1.3, scale: N / 48 }); } catch (e) { } ctx.restore(); }); if (t3Viene(c)) o.t = now - 1800; return o.c;
}
function hudAro(x, y, r) {   // marco de metal de los medallones
  const G = ctx.createLinearGradient(x - r, y - r, x + r * 0.5, y + r); G.addColorStop(0, '#f4f7ff'); G.addColorStop(0.35, '#8b95a8'); G.addColorStop(0.55, '#4b5366'); G.addColorStop(0.8, '#a9b3c6'); G.addColorStop(1, '#2a3040'); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(4,5,12,.85)'; circle(x, y, r); ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = G; circle(x, y, r + 0.6); ctx.stroke();
}
function hudMedalla(x, y, r, c, xp, nivel) {   // retrato con la experiencia alrededor y el nivel en una placa
  ctx.drawImage(cdSoft('0,0,0'), x - r * 1.3, y - r * 1.2, r * 2.6, r * 2.7); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(hudCara(c), x - r + 3, y - r + 3, r * 2 - 6, r * 2 - 6); hudAro(x, y, r - 1);
  ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,14,26,.9)'; circle(x, y, r - 5); ctx.stroke(); ctx.strokeStyle = '#4cc9ff'; ctx.beginPath(); ctx.arc(x, y, r - 5, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(xp, 0.001, 1)); ctx.stroke(); ctx.lineCap = 'butt';
  const t = String(nivel), w = 16 + t.length * 7, py = y + r - 7; ctx.fillStyle = 'rgba(0,0,0,.6)'; rrect(x - w / 2 - 1, py - 8, w + 2, 18, 8); ctx.fill(); ctx.fillStyle = '#f6b62a'; rrect(x - w / 2, py - 8, w, 16, 7); ctx.fill(); ctx.fillStyle = hudVert(py - 8, 16, 'b'); ctx.fill(); ctx.strokeStyle = '#fff0b8'; ctx.lineWidth = 1; rrect(x - w / 2 + 0.5, py - 7.5, w - 1, 15, 6.5); ctx.stroke();
  ctx.textAlign = 'center'; ctx.font = '900 12px Segoe UI, sans-serif'; ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(70,34,0,.9)'; ctx.strokeText(t, x, py + 4.5); ctx.fillStyle = '#fff'; ctx.fillText(t, x, py + 4.5); ctx.textAlign = 'left';
}
const hudEst = () => VW < 740 && VH > VW;   // pantalla estrecha (móvil en vertical): tiempo, bajas y monedas en una columna a la derecha y la barra del jefe debajo
function hudTapa(x, y, r, w) {   // ¿el jefe asoma por detrás de su barra? Entonces la barra se aclara y los rótulos se van a otro sitio
  const t = y - cam.y - r * 1.3 < (hudEst() ? 176 : 150) && Math.abs(x - cam.x - VW / 2) < w / 2 + r; HUD_FASE.a += ((t ? 0.34 : 1) - HUD_FASE.a) * 0.12; HUD_FASE.tapa = t; return HUD_FASE.a;
}
function hudCartel(tx, sub) {   // cartel de oleada, jefe o aviso: entra de golpe sobre una cinta de sombra con filos y rombos de su color
  if (HUD_CARTEL.tx !== tx || game.banner > HUD_CARTEL.b + 0.05) { HUD_CARTEL.tx = tx; HUD_CARTEL.t = performance.now(); HUD_CARTEL.tx0 = tx; const J = /derrotado/.test(tx) && JD.d; HUD_CARTEL.b0 = /¡FASE/.test(tx) ? !!game.boss && Math.abs(game.boss.x - cam.x - VW / 2) < 250 + game.boss.r * 1.5 && game.boss.y - cam.y - game.boss.r * 1.7 < (hudEst() ? 214 : 178) : /JEFE/.test(tx) && game.boss ? game.boss.y < P.y + 40 : J && Math.abs(J.x - cam.x - VW / 2) < 420 && J.y - cam.y < VH * 0.46; } HUD_CARTEL.b = game.banner; const el = (performance.now() - HUD_CARTEL.t) / 1000, k = Math.min(1, el / 0.3), jefe = /JEFE/.test(tx), col = jefe ? '#ff4d5e' : /Descanso|derrotado/.test(tx) ? '#4ade80' : tx.startsWith('¡') ? P.c.color : '#ffd36b', al = Math.min(1, game.banner * 1.8) * (HUD_CARTEL.b0 && HUD_CARTEL.tx0 === tx ? clamp(4 - el * 2, 0, 1) : 1), tq = jefe ? 0.55 : 1.15, sube = el > tq ? 1 - Math.pow(1 - Math.min(1, (el - tq) / 0.35), 3) : 0, fase = /¡FASE/.test(tx), abajo = HUD_CARTEL.b0 && HUD_CARTEL.tx0 === tx, y = abajo ? VH * (MOBILE ? 0.72 : 0.8) : fase ? (hudEst() ? 184 : MOBILE ? 150 : 145) : Math.max(VH * 0.24, game.boss && !game.boss.dead ? 184 : 0) * (1 - sube) + (hudEst() ? (game.boss && !game.boss.dead ? 194 : 150) : game.boss && !game.boss.dead ? 142 : MOBILE ? 112 : 110) * sube, L = efLetra(tx, col, jefe), z = Math.min((fase ? 21 : (MOBILE ? 34 : 46) * (1 - 0.52 * sube)) / 48, (VW - 90) / L.w), W = Math.min(VW * 0.94, Math.max(L.w * z, sub ? sub.length * 8.6 : 0) + 250) * (0.35 + 0.65 * (1 - Math.pow(1 - k, 3))), H = fase ? 34 : (sub ? 96 : 72) - 56 * sube * (sub ? 1 : 0.5), cy = y + (sub ? 13 * (1 - sube) : 0) * (fase ? 0 : 1), x = VW / 2; if (fase) sub = '';   // el cambio de fase, en pequeño bajo la barra del jefe: no tapa la pelea
  ctx.save(); ctx.globalAlpha = al; const G = ctx.createLinearGradient(x - W / 2, 0, x + W / 2, 0), b = efRGB(col); G.addColorStop(0, 'rgba(6,8,18,0)'); G.addColorStop(0.22, 'rgba(6,8,18,.66)'); G.addColorStop(0.78, 'rgba(6,8,18,.66)'); G.addColorStop(1, 'rgba(6,8,18,0)'); ctx.fillStyle = G; ctx.fillRect(x - W / 2, cy - H / 2, W, H);
  const F = ctx.createLinearGradient(x - W / 2, 0, x + W / 2, 0); F.addColorStop(0, `rgba(${b},0)`); F.addColorStop(0.3, `rgba(${b},.95)`); F.addColorStop(0.7, `rgba(${b},.95)`); F.addColorStop(1, `rgba(${b},0)`); ctx.fillStyle = F; for (const s of [-1, 1]) { ctx.fillRect(x - W / 2, cy + s * H / 2 - 1, W, 2); ctx.save(); ctx.translate(x, cy + s * H / 2); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#0a0c16'; ctx.fillRect(-6.5, -6.5, 13, 13); ctx.fillStyle = col; ctx.fillRect(-4.2, -4.2, 8.4, 8.4); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(-4.2, -4.2, 4.2, 4.2); ctx.restore(); ctx.fillStyle = F; }
  if (el < 0.9) { ctx.globalCompositeOperation = 'lighter'; const q = el / 0.9, u = x - W / 2 + W * (0.1 + 0.8 * q); ctx.globalAlpha = al * Math.sin(Math.PI * q); for (const s of [-1, 1]) ctx.drawImage(cdSoft(b), u - 90, cy + s * H / 2 - 7, 180, 14); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = al; }
  ctx.save(); ctx.translate(x, y); const e = z * (k < 1 ? 1.7 - 0.7 * rkBack(k) : 1); ctx.globalAlpha = al * Math.min(1, k * 2); ctx.scale(e, e); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(L.c, -L.c.width / 2, -L.c.height / 2 - 1); ctx.restore();
  if (sub && sube < 1) { ctx.globalAlpha = al * clamp((el - 0.15) / 0.25, 0, 1) * (1 - sube); ctx.textAlign = 'center'; ctx.font = '600 16px Segoe UI, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(4,5,12,.8)'; ctx.strokeText(sub, x, y + 40, VW - 60); ctx.fillStyle = '#f2f5fb'; ctx.fillText(sub, x, y + 40, VW - 60); }
  ctx.restore();
}
const HUD_FASE = { k: '', m: 1, a: 1 };
const HUD_CARTEL = { tx: '', t: 0, b: 0 };
let hudCine = false;
let hudPaseo = false;
function drawHud() {
  if (state === 'netguest' && game.waiting) {   // esperando a entrar en la base o la partida del amigo
    caeEspera(net.waitMsg || 'Esperando al anfitrión…'); return;
  }
  const cine = !!game.lobby && cdCineOn(); if (cine !== hudCine) document.body.classList.toggle('cine', hudCine = cine); if (hudPaseo !== !!game.lobby) document.body.classList.toggle('paseo', hudPaseo = !!game.lobby); if (cine) return;   // mientras la cámara sigue a la luz hasta el portal, nada delante
  if (MOBILE && $('levelup').classList.contains('show')) return;   // en el móvil las tarjetas ocupan toda la pantalla
  ctx.textBaseline = 'alphabetic';
  const c = P.c;
  const dhm = dhOn(), hx = 16, hy = 24;   // en el Reino Helado, el panel de las gotas en vez de la vida (130-deshielo.js)
  const paseo = !dhm && !!game.lobby && P.hp >= P.maxHp && !(P.extraHp > 0) && !(P.xp > 0);   // paseando por la base: solo quién eres, sin barras que tapen las vistas
  if (paseo) {
    ctx.font = '800 16px Segoe UI, sans-serif'; const n1 = ctx.measureText(c.name).width; ctx.font = '13px Segoe UI, sans-serif'; const n2 = ctx.measureText(c.weapon).width, w = Math.min(252, Math.max(n1, n2) + 72);
    panel(hx - 6, hy - 14, w, 50); ctx.drawImage(cdSoft('0,0,0'), hx - 5, hy - 14, 56, 56); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(hudCara(c), hx + 1, hy - 10, 42, 42); hudAro(hx + 22, hy + 11, 23);
    ctx.textAlign = 'left'; ctx.fillStyle = '#f1f5fb'; ctx.font = '800 16px Segoe UI, sans-serif'; ctx.fillText(c.name, hx + 54, hy + 8, 182); ctx.fillStyle = hudClaro(c.color); ctx.font = '13px Segoe UI, sans-serif'; ctx.fillText(c.weapon, hx + 54, hy + 26, 182);
  } else if (!dhm) {
  bar(0, 0, VW, 12, P.xp / P.xpNext, '#38bdf8', 'rgba(0,0,0,.75)');
  ctx.font = 'bold 15px Segoe UI, sans-serif'; const hnw = ctx.measureText(c.name).width; ctx.font = '13px Segoe UI, sans-serif'; const hpw = clamp(84 + hnw + ctx.measureText(c.weapon).width, 252, hudEst() ? VW - 262 : Math.max(252, Math.min(330, VW / 2 - 146)));   // con nombres largos la ficha se ensancha en vez de encoger la letra
  panel(hx - 6, hy - 6, hpw, 66); const vx = hx + 58, vw = hpw - 70;
  const hf = clamp(P.hp / P.maxHp, 0, 1), hb = hf < 0.3 ? '#ef4444' : hf < 0.55 ? '#eab308' : '#22c55e'; if (!(P._hpR >= hf)) P._hpR = hf; else P._hpR = Math.max(hf, P._hpR - (P._hpR - hf) * 0.045 - 0.0006);
  bar(vx, hy, vw, 22, P._hpR, P._hpR > hf + 0.004 ? '#ffe3b0' : hb); if (P._hpR > hf + 0.004) bar(vx, hy, vw, 22, hf, hb, 'rgba(0,0,0,0)');   // lo perdido se queda un instante en claro
  if (P.maxHp < 5000) { ctx.fillStyle = 'rgba(0,0,0,.28)'; const st = P.maxHp > 1200 ? 250 : P.maxHp > 500 ? 100 : 25; for (let v = st; v < P.maxHp; v += st) ctx.fillRect(vx + 2 + (vw - 4) * v / P.maxHp, hy + 4, 1.2, v % (st * 4) ? 7 : 14); }
  if (hf < 0.3) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(game.t * 7); ctx.strokeStyle = '#ff6b5e'; ctx.lineWidth = 2; rrect(vx - 1, hy - 1, vw + 2, 24, 12); ctx.stroke(); ctx.globalAlpha = 1; }
  if (P.extraHp > 0) { ctx.fillStyle = 'rgba(163,230,53,.85)'; ctx.fillRect(vx + 2, hy + 2, (vw - 4) * Math.min(1, P.extraHp / P.maxHp), 6); }   // salud adicional (barra amarillo-verde encima)
  ctx.font = 'bold 13px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
  ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 3; ctx.strokeText(`${Math.ceil(P.hp)} / ${P.maxHp}` + (P.extraHp > 0 ? `  +${Math.ceil(P.extraHp)}` : ''), vx + vw / 2, hy + 16, vw - 12);
  ctx.fillText(`${Math.ceil(P.hp)} / ${P.maxHp}` + (P.extraHp > 0 ? `  +${Math.ceil(P.extraHp)}` : ''), vx + vw / 2, hy + 16, vw - 12);
  ctx.textAlign = 'left'; ctx.font = 'bold 15px Segoe UI, sans-serif'; ctx.fillStyle = '#e8ecf1';
  const sinA = vw - Math.min(vw * 0.62, hnw) - 10 < (ctx.font = '13px Segoe UI, sans-serif', ctx.measureText(c.weapon).width) * 0.74, nw = Math.min(sinA ? vw - 4 : vw * 0.62, hnw); ctx.font = 'bold 15px Segoe UI, sans-serif'; ctx.fillText(c.name, vx + 2, hy + 41, nw);   // si el arma no cabe, solo el nombre: ya sale en su panel de abajo
  ctx.fillStyle = hudClaro(c.color); ctx.font = hudEst() ? '600 15px Segoe UI, sans-serif' : '13px Segoe UI, sans-serif';
  if (!sinA) ctx.fillText(c.weapon, vx + 10 + nw, hy + 41, vw - nw - 10);
  hudMedalla(hx + 23, hy + 27, 29, c, P.xp / P.xpNext, P.level);
  }
  let by = dhm ? dhHudTop() : paseo ? hy + 46 : hy + 70;
  if (c.id === 'segador' || c.id === 'gloton') {   // almas del Segador / poder copiado del Glotón
    panel(hx - 6, by - 4, 252, 26);
    ctx.font = 'bold 13px Segoe UI, sans-serif'; ctx.textAlign = 'left';
    if (c.id === 'segador') { const bonus = Math.round((P.soulLord ? (P.souls || 0) / 250 : Math.min(2, (P.souls || 0) / 500)) * 100); ctx.fillStyle = '#c7d2fe'; ctx.fillText(`Almas: ${P.souls || 0} · +${bonus} % de daño`, hx, by + 14); }
    else { ctx.fillStyle = P.copy ? (Object.values(COPY).find(q => q.name === P.copy) || {}).color : '#94a3b8'; ctx.fillText(P.copy ? `Poder copiado: ${P.copy}` : 'Sin poder: trágate a un enemigo especial', hx, by + 14); }
    by += 30;
  }
  if (c.id === 'psiquico') {   // medidor de emoción
    panel(hx - 6, by - 4, 252, 30);
    bar(hx, by, 240, 20, P.overflow > 0 ? 1 : (P.emo || 0) / 100, P.overflow > 0 ? (Math.floor(game.t * 8) % 2 ? '#f0abfc' : '#a855f7') : '#c084fc');
    ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    hudBarra(P.overflow > 0 ? `¡¿¿???%!! ${P.overflow.toFixed(1)} s` : `Emoción ${Math.floor(P.emo || 0)} %`, hx + 120, by + 15, 226);
    ctx.textAlign = 'left'; by += 34;
  }
  if (c.id === 'infinito') {   // energía de la barrera
    panel(hx - 6, by - 4, 252, 30);
    bar(hx, by, 240, 20, P.infDown > 0 ? 1 - P.infDown / 4 : P.inf / (P.infMax || 100), P.infDown > 0 ? '#64748b' : '#93c5fd');
    ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    hudBarra(P.infDown > 0 ? `¡Barrera rota! Vuelve en ${P.infDown.toFixed(1)} s` : `Barrera ${Math.round(P.inf)}`, hx + 120, by + 15, 226);
    ctx.textAlign = 'left'; by += 34;
  }
  if ((AIX[c.id] && AIX[c.id].bar) || (skOf(P) && skOf(P).bar) || c.id === 'taladro' || c.id === 'remolino' || c.id === 'espartano' || c.id === 'come' || c.id === 'omni' || c.id === 'verde' || c.id === 'sonrisa' || c.id === 'aura' || c.id === 'tusk' || c.id === 'blaster' || c.id === 'proyector' || c.id === 'thanos' || (c.id === 'isaac' && P.ibrim) || c.id === 'impostor' || c.id === 'angel' || c.id === 'medico' || c.id === 'ingeniero' || c.id === 'ritmo' || c.id === 'bola' || c.id === 'escudera' || c.id === 'estrella' || c.id === 'subaru' || c.id === 'enten' || ['reyhielo', 'gunter', 'tron', 'dio', 'capitan', 'claude', 'chatgpt', 'duo', 'vegeta', 'mecamaru', 'broly', 'balatro', 'madeline', 'miku', 'embaucador', 'kai', 'cole', 'jay', 'zane'].includes(c.id)) {
    panel(hx - 6, by - 4, 252, 30);
    let f = 0, col = '#4ade80', tx = '';
    if (c.id === 'taladro') { const sp = P.spiral || 0, cap = P.spiralInf ? 1e9 : 525; f = Math.min(1, sp / 525); tx = `Poder espiral ${Math.floor(sp)} · +${Math.round(Math.min(P.spiralInf ? 99 : 1.5, sp / 200) * 100)} % de daño`; if (sp >= cap) tx += ' (máx.)'; }
    if (c.id === 'remolino') { f = P.aku > 0 ? P.aku / 6 : (P.fruit || 0) / (P.fruitNeed || 30); col = P.aku > 0 ? '#fde047' : '#f97316'; tx = P.aku > 0 ? `¡Invencible! ${P.aku.toFixed(1)} s` : `Frutas ${P.fruit || 0}/${P.fruitNeed || 30} · Máscaras ${P.masks || 0}/3`; }
    if (c.id === 'espartano') { f = P.rage > 0 ? 1 : P.axeState === 'hand' ? 1 : 0.3; col = P.rage > 0 ? '#f97316' : '#7dd3fc'; tx = P.rage > 0 ? `¡Furia! ${P.rage.toFixed(1)} s` : P.axeState === 'hand' ? 'Hacha en la mano' : P.axeState === 'back' ? 'El hacha vuelve…' : 'Hacha lanzada · clic derecho para llamarla'; }
    if (c.id === 'omni') { const al = P.alien >= 0 ? ALIENS[P.alien] : null; f = al ? (P.ultimate > 0 ? 1 : P.alienT / (20 * (P.omniLong || 1) + (P.omniExtra || 0))) : P.omniCd > 0 ? 1 - P.omniCd / 6 : 1; col = al ? '#22c55e' : '#64748b'; tx = P.alienX ? 'ALIEN X' : al ? `${al.name}${P.ultimate > 0 ? ' definitivo' : ` · ${Math.ceil(P.alienT)} s`}` : P.omniCd > 0 ? `Reloj recargándose (${Math.ceil(P.omniCd)} s)` : 'Clic derecho: transformarse'; }
    if (c.id === 'thanos') { const n = (P.stones || []).length, ak = activeStone(); f = n / 6; col = ak ? STONES[ak].col : '#a855f7'; tx = n >= 6 ? `¡6 gemas! Q: chasquido · Activa: ${STONES[ak].name} (C)` : n ? `Gemas ${n}/6 · Activa: ${STONES[ak].name}` + (n > 1 ? ' (C para cambiar)' : '') : 'Gemas 0/6 · viaja por los portales'; }
    if (c.id === 'isaac') { f = P.brimC || 0; col = '#dc2626'; tx = f >= 0.6 ? '¡Suelta para disparar el rayo!' : 'Mantén el clic para cargar el Azufre'; }
    if (c.id === 'reyhielo') { const rg = P.iceRageT >= 0 ? P.iceRageT : -1; f = rg >= 0 ? 1 - rg / (P.iceRageL || 8) : 0; col = rg >= 0 ? '#f87171' : '#7dd3fc'; tx = rg >= 0 ? `¡Tormenta de Rabia Helada! ${Math.max(0, (P.iceRageL || 8) - rg).toFixed(1)} s` : 'Frío acumulado: 8 golpes = cubo de hielo'; }
    if (c.id === 'gunter') { f = P.orga > 0 ? P.orga / (12 + (P.orgaLong || 0)) : 0; col = '#34d399'; tx = P.orga > 0 ? `ORGALORG ${P.orga.toFixed(1)} s` : 'Wenk'; }
    if (c.id === 'tron') { f = P.cycle > 0 ? P.cycle / (9 + (P.cycleLong || 0)) : 0; col = '#22d3ee'; tx = P.cycle > 0 ? `Moto de luz ${P.cycle.toFixed(1)} s` : 'Fin de línea'; }
    if (c.id === 'dio') { f = P.za > 0 ? P.za / (5 + (P.zaLong || 0)) : 0; col = '#facc15'; tx = P.za > 0 ? `Tiempo parado ${P.za.toFixed(1)} s` : 'Cada golpe te cura'; }
    if (c.id === 'capitan') { f = P.titan > 0 ? P.titan / 15 : 0; col = '#fde047'; tx = P.titan > 0 ? `¡Titán! ${P.titan.toFixed(1)} s · Espacio: agarrar y lanzar` : 'Ganchos y hojas'; }
    if (c.id === 'claude') { f = P.think > 0 ? P.think / (10 + (P.thinkLong || 0)) : 1; col = '#d97757'; tx = P.think > 0 ? `Pensando a fondo ${P.think.toFixed(1)} s` : 'Siguiente herramienta: ' + ['Búsqueda web', 'Ejecutar código', 'Editar', 'Crear artefacto'][P.toolI || 0]; }
    if (AIX[c.id] && AIX[c.id].bar) { const o = AIX[c.id].bar(); f = o[0]; col = o[1]; tx = o[2]; }
    if (skOf(P) && skOf(P).bar) { const o = skOf(P).bar(); f = o[0]; col = o[1]; tx = o[2]; }
    if (c.id === 'chatgpt') { f = P.voice > 0 ? P.voice / 8 : 0; col = '#10a37f'; tx = P.voice > 0 ? `Modo voz ${P.voice.toFixed(1)} s` : 'Escribiendo…'; }
    if (c.id === 'duo') { f = Math.min(1, (P.streak || 0) / 60); col = P.angryDuo > 0 ? '#ef4444' : '#f97316'; tx = (P.angryDuo > 0 ? `¡FURIOSO! ${P.angryDuo.toFixed(1)} s · ` : '') + `Racha ${P.streak || 0} · +${Math.round(Math.min(P.streakKeep ? 100 : 60, (P.streak || 0) * (P.streakPow || 1)))} % de daño`; }
    if (c.id === 'vegeta') { f = P.hp / P.maxHp; col = P.hp < P.maxHp * 0.4 ? '#ef4444' : P.ssjBlue ? '#38bdf8' : '#facc15'; tx = P.hp < P.maxHp * 0.4 ? '¡Orgullo saiyan! Más daño' : P.ssjBlue ? 'Súper saiyan azul' : 'Príncipe de los saiyans'; }
    if (c.id === 'mecamaru') { const n = zones.filter(z => z.o === P && z.robot).length; f = P.megaMech > 0 ? P.megaMech / (12 + (P.megaLong || 0)) : n / (P.robotMax || 2); col = '#94a3b8'; tx = P.megaMech > 0 ? `¡Modo absoluto! ${P.megaMech.toFixed(1)} s` : `Robots: ${n}/${P.robotMax || 2}`; }
    if (c.id === 'broly') { f = (P.rage || 0) / (P.rageMax || 100); col = P.lssj > 0 ? '#4ade80' : '#ef4444'; tx = (P.lssj > 0 ? `¡Legendario! ${P.lssj.toFixed(1)} s · ` : '') + `Furia ${Math.round(P.rage || 0)} · +${Math.round((P.rage || 0) / 2)} % de daño`; }
    if (c.id === 'balatro') { const h = P.hand || [], k = handKind(h), m = (HAND_NAMES[k][1] + (P.extraMult || 0)) * (P.jokerT > 0 ? 2 : 1) * (P.balDouble ? 2 : 1); f = h.length / 5; col = P.jokerT > 0 ? '#facc15' : '#ef4444'; tx = (h.length ? h.map(cd => (['', '', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'][cd.r]) + '♠♥♦♣'[cd.s]).join(' ') : 'Sin cartas') + ` · ${HAND_NAMES[k][0]} ×${m}`; }
    if (c.id === 'madeline') { f = P.abCd > 0 ? 1 - P.abCd / abilityCd() : 1; col = P.abCd > 0 ? '#60a5fa' : '#ef4444'; tx = P.abCd > 0 ? 'Impulso gastado (pelo azul)' : 'Impulso listo (pelo rojo)'; }
    if (c.id === 'miku') { const z = zones.find(q => q.o === P && q.type === 'concert'); f = z ? 1 - z.t / z.life : 0; col = '#2dd4bf'; tx = z ? `Concierto ${(z.life - z.t).toFixed(1)} s` : 'Canta (dispara) para curar al equipo'; }
    if (c.id === 'embaucador') { f = P.r100 > 0 ? P.r100 / 12 : P.ult; col = P.r100 > 0 ? '#f9a8d4' : '#a8a29e'; tx = P.r100 > 0 ? `¡REIGEN AL 100 %! ${P.r100.toFixed(1)} s` : `Poder prestado ${Math.floor(P.ult * 100)} %`; }
    if (['kai', 'cole', 'jay', 'zane'].includes(c.id)) { f = P.spin > 0 ? P.spin / (6 + (P.spinLong || 0)) : 0; col = SPIN_EL[c.id][0]; tx = P.spin > 0 ? `¡Spinjitzu! ${P.spin.toFixed(1)} s` : 'Ninja de ' + ({ kai: 'fuego', cole: 'tierra', jay: 'rayo', zane: 'hielo' })[c.id]; }
    if (c.id === 'subaru') { f = P.parryT > 0 ? P.parryT / (1 + (P.parryLong || 0)) : P.autoRbd ? 1 - Math.max(0, P.rbdCd || 0) / 75 : 0; col = P.parryT > 0 ? '#a855f7' : '#f97316'; tx = P.parryT > 0 ? '¡Preparado para regresar!' : `Regresos: ${P.rbd || 0}` + (P.autoRbd ? (P.rbdCd > 0 ? ` · bruja en ${Math.ceil(P.rbdCd)} s` : ' · bruja lista') : ''); }
    if (c.id === 'enten') { f = P.mirror > 0 ? P.mirror / 8 : P.entenBoost > 0 ? P.entenBoost / (5 + (P.entenLong || 0)) : 0; col = P.mirror > 0 ? '#ef4444' : '#fbbf24'; tx = P.mirror > 0 ? `Espejo carmesí ${P.mirror.toFixed(1)} s` : P.entenBoost > 0 ? `Pez dorado ${P.entenBoost.toFixed(1)} s` : 'Cada tajo lanza otro a distancia'; }
    if (c.id === 'ingeniero') { const k = P.engNext || 0, n = zones.filter(z => z.o === P && z.type === 'eng' && !z.mini).length; f = n / 3; col = '#f59e0b'; tx = `Siguiente: ${['Torreta', 'Dispensador', 'Teletransportador'][k]} · ${n}/3 construidos`; }
    if (c.id === 'ritmo') { f = P.amp > 0 ? P.amp / 6 : 1; col = P.song === 1 ? '#facc15' : '#4ade80'; tx = (P.song === 1 ? '♪ Canción: velocidad' : '♪ Canción: curación') + (P.amp > 0 ? ` · ¡AMPLIFICADA! ${P.amp.toFixed(1)} s` : ' · Espacio para cambiar'); }
    if (c.id === 'bola') { f = P.hball > 0 ? P.hball / (6 + (P.rollLong || 0)) : 0; col = '#94a3b8'; tx = P.hball > 0 ? `Rodando ${P.hball.toFixed(1)} s` : 'Modo robot'; }
    if (c.id === 'escudera') { f = P.rally > 0 ? P.rally / 10 : 0; col = '#fbbf24'; tx = P.rally > 0 ? `¡Reagrupaos! ${P.rally.toFixed(1)} s` : 'Tus golpes curan a los de alrededor'; }
    if (c.id === 'estrella') { const out = bullets.some(b => b.boomer && b.o === P); f = P.capUlt > 0 ? P.capUlt / (8 + (P.capLong || 0)) : out ? 0 : 1; col = P.capUlt > 0 ? '#ef4444' : '#3b82f6'; tx = P.capUlt > 0 ? `¡Vengadores! ${P.capUlt.toFixed(1)} s` : out ? 'Escudo lanzado' : 'Escudo en mano: para los disparos'; }
    if (c.id === 'angel') { const T = P.beamIdx >= 0 ? players.find(o => o.idx === P.beamIdx) : P; f = P.valk > 0 ? P.valk / (10 + (P.valkLong || 0)) : T ? T.hp / T.maxHp : 0; col = P.valk > 0 ? '#fde047' : P.beamDmgMode ? '#60a5fa' : '#facc15'; tx = P.valk > 0 ? `Valquiria ${P.valk.toFixed(1)} s` : (T === P || !T ? 'Rayo: a ti misma' : 'Rayo: ' + playerName(T)) + (P.beamDmgMode ? ' · +50 % de daño' : ' · curando'); }
    if (c.id === 'medico') { const T = P.beamIdx >= 0 ? players.find(o => o.idx === P.beamIdx) : P; f = P.uber > 0 ? P.uber / 8 : T ? T.hp / T.maxHp : 0; col = P.uber > 0 ? '#fde68a' : '#ef4444'; tx = P.uber > 0 ? `¡SUPERCARGA! ${P.uber.toFixed(1)} s` : (T === P || !T ? 'Rayo: a ti mismo' : 'Rayo: ' + playerName(T)) + (P.beamDmgMode ? ' · +50 % de daño' : ' · curando'); }
    if (c.id === 'impostor') { f = P.sabotage > 0 ? P.sabotage / (8 + (P.sabLong || 0)) : P.stealth > 0 ? 1 : 0; col = P.sabotage > 0 ? '#ef4444' : '#94a3b8'; tx = P.sabotage > 0 ? `Sabotaje ${P.sabotage.toFixed(1)} s` : P.stealth > 0 ? 'Invisible · el próximo golpe hace el triple' : 'Visible'; }
    if (c.id === 'blaster') { f = P.overdrive > 0 ? P.overdrive / 8 : Math.max(0, (P.comboT || 0) / (P.comboTime || 1.2)); col = P.overdrive > 0 ? '#f0abfc' : '#38bdf8'; tx = (P.overdrive > 0 ? `OVERDRIVE ${P.overdrive.toFixed(1)} s · ` : '') + `Combo ${P.combo || 0} · +${Math.round((comboMult() - 1) * 100)} % de daño`; }
    if (c.id === 'proyector') { f = (P.accel || 0) / (P.accelMax || 5); col = '#fbbf24'; tx = `Velocidad ${P.accel || 0}/${P.accelMax || 5} · +${Math.round((accelMult() - 1) * 100)} % de daño`; }
    if (c.id === 'tusk') { const a = P.act || 1, k = (P.tuskKills || 0) * (P.actFast || 1); f = a >= 4 ? 1 : (k - ACTS[a - 1]) / (ACTS[a] - ACTS[a - 1]); col = a >= 4 ? '#fde047' : '#f472b6'; tx = P.inf4 > 0 ? `¡ACT 4! Rotación infinita ${P.inf4.toFixed(1)} s` : `Tusk ACT ${a}` + (a < 4 ? ` · ${Math.floor(k)}/${ACTS[a]} para el ACT ${a + 1}` : ' · máximo'); }
    if (c.id === 'sonrisa') { f = P.trueForm > 0 ? P.trueForm / 9 : P.grin || 0; col = P.trueForm > 0 || f >= 1 ? '#dc2626' : '#facc15'; tx = P.trueForm > 0 ? `Forma verdadera ${P.trueForm.toFixed(1)} s` : `Sonrisa ${Math.round(f * 100)} % · +${Math.round(f * 60)} % de daño`; }
    if (c.id === 'aura') { f = (P.aura || 0) / 100; col = P.auraInf > 0 ? '#f5d0fe' : '#a855f7'; tx = P.auraInf > 0 ? `¡AURA INFINITA! ${P.auraInf.toFixed(1)} s` : `Aura ${Math.round(P.aura || 0)} · +${Math.round((P.aura || 0) / 2 * (P.auraPow || 1))} % de daño` + (P.aura >= 80 ? ' · ondas' : ''); }
    if (c.id === 'verde') { f = (P.ira || 0) / 100; col = f > 0.7 ? '#dc2626' : '#22c55e'; tx = `Enfado ${Math.round(P.ira || 0)} % · +${Math.round((P.ira || 0) * (P.iraPow || 1))} % de daño`; }
    if (c.id === 'come') { f = P.pill > 0 ? P.pill / (8 * (P.pillLong || 1)) : ((P.dotsEaten || 0) % 25) / 25; col = P.pill > 0 ? '#3b82f6' : '#facc15'; tx = P.pill > 0 ? `¡Superpastilla! ${P.pill.toFixed(1)} s` : `Puntos comidos: ${P.dotsEaten || 0}`; }
    bar(hx, by, 240, 20, f, col);
    ctx.font = 'bold 12px Segoe UI, sans-serif'; hudBarra(tx, hx + 120, by + 15, 226);
    ctx.textAlign = 'left'; by += 34;
  }
  if (c.id === 'minero') {   // mochila de bloques y pico
    panel(hx - 6, by - 4, 252, 30);
    const tr = TIERS[P.tier || 0], nx = TIERS[(P.tier || 0) + 1];
    bar(hx, by, 240, 20, (P.blocks || 0) / (P.blockMax || 64), '#a16207');
    ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.fillText(`Bloques ${P.blocks || 0} · Pico de ${tr.n}` + (nx ? ` (${P.mined || 0}/${nx.k})` : ''), hx + 120, by + 15);
    ctx.textAlign = 'left'; by += 34;
  }
  if (c.id === 'glacial') {   // barra de frío de las manos
    panel(hx - 6, by - 4, 252, 30); const hv = (P.heat || 0) / 100;
    bar(hx, by, 240, 20, P.blizzard > 0 ? P.blizzard / 8 : hv, P.blizzard > 0 ? '#e0f2fe' : P.overheat ? (Math.floor(game.t * 6) % 2 ? '#60a5fa' : '#1e3a8a') : '#38bdf8');
    ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.fillText(P.blizzard > 0 ? `¡Ventisca! ${P.blizzard.toFixed(1)} s` : P.overheat ? '¡Manos entumecidas! Esperando…' : `Frío en las manos ${Math.round(P.heat || 0)} %`, hx + 120, by + 15);
    ctx.textAlign = 'left'; by += 34;
  }
  if (c.id === 'demonio') {   // barra de calor
    panel(hx - 6, by - 4, 252, 30);
    const hv = (P.heat || 0) / 100;
    bar(hx, by, 240, 20, hv, P.overheat ? (Math.floor(game.t * 6) % 2 ? '#ef4444' : '#7f1d1d') : hv > 0.7 ? '#f97316' : '#facc15');
    ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.fillText(ultBuff('hell') ? '¡Infierno! Sin límite' : P.overheat ? '¡Sobrecalentado! Enfriándose…' : `Calor ${Math.round((P.heat || 0))} %`, hx + 120, by + 15);
    ctx.textAlign = 'left'; by += 34;
  }
  if (c.id === 'pilota' || c.id === 'mancha') {   // blindaje del mecha / tanque de pintura
    const pil = c.id === 'pilota';
    panel(hx - 6, by - 4, 252, 30);
    const f = pil ? (P.mechOn ? P.mechHp / P.mechMax : 0) : P.paint / (P.paintMax || 100);
    bar(hx, by, 240, 20, f, pil ? '#f472b6' : '#22d3ee');
    ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.fillText(pil ? (P.mechOn ? `Blindaje ${Math.ceil(P.mechHp)} / ${P.mechMax}` : P.mechDrop ? '¡El mecha está cayendo!' : 'Sin mecha · carga la ulti (Q) para pedir otro')
      : P.paintStorm ? '¡Pintura infinita!' : P.submerged ? `Buceando · pintura ${Math.floor(P.paint)}` : `Pintura ${Math.floor(P.paint)}`, hx + 120, by + 15);
    ctx.textAlign = 'left';
    by += 34;
  }
  const effects = [[P.tstop, 'Tiempo parado', '#e9d5ff'], [P.barrage ? P.barrage.t : 0, 'Ráfaga', '#c084fc'], [P.star, '¡Superestrella!', '#fde047'], [P.ball, 'Esfera', '#a855f7'], [P.orbitYo && P.orbitYo.t < 999 ? P.orbitYo.t : 0, 'Órbita', '#cbd5e1'], [P.sande, 'Implante', '#4ade80'], [P.giant, '¡Despierta!', '#fbbf24'], [P.megaT, 'Megacarga', '#22d3ee'], [P.quake ? P.quake.t : 0, 'Terremoto', '#d6a36b'], [P.moon, 'Luna llena', '#c4b5fd'], [P.choke ? P.choke.t : 0, 'Agarre oscuro', '#ef4444'], [P.jackpot, '¡JACKPOT! Inmortal', '#facc15'], [P.luckDmg, 'Suerte: +30 % daño', '#f87171'], [P.luckSpeed, 'Suerte: velocidad', '#fde047'], [P.luckSmall, 'Suerte: +10 % daño', '#bef264'],
                   [P.paintStorm ? P.paintStorm.t : 0, 'Tormenta de pintura', '#22d3ee'], [P.timeStop, 'Tiempo detenido', '#4ade80'], [P.spinSaw ? P.spinSaw.t : 0, 'Peonza', '#f97316'], [P.fireBreath ? P.fireBreath.t : 0, 'Aliento de fuego', '#f97316'], [P.curse, 'Forma maldita', '#ef4444'], [ultBuff('hunt') ? P.ultBuff.t : 0, 'Cacería x' + P.huntCombo, '#f97316'], [P.saw ? P.saw.t : 0, 'Sierra', '#4ade80'], [P.orbiters ? P.orbiters.t : 0, 'Ejército de brotes', '#4ade80'], [P.stealth, 'Sigilo', '#c084fc'], [P.transform, 'Transformación', '#facc15'], [P.fury, 'Furia', '#facc15'], [P.shield, 'Escudo', '#60a5fa'], [P.redMode, 'Modo rojo', '#f87171'], [P.boost, 'Turbo', '#facc15'],
                   [P.tripleT, 'Triple dardo', P.c.color], [P.ghost ? P.ghost.t : 0, 'Fantasma', '#e5e7eb'], [P.inkBeam ? P.inkBeam.t : 0, 'Chorro de tinta', '#3b82f6'],
                   [P.rush ? P.rush.t : 0, 'Embestida', '#facc15'],
                   [P.ultBuff ? P.ultBuff.t : 0, P.c.ult.name, P.c.color]];
  ctx.textAlign = 'left';
  for (const [v, label, col] of effects) {
    if (v > 0 && v < 9999) {
      panel(hx - 6, by - 4, 170, 24);
      ctx.fillStyle = col; ctx.font = 'bold 14px Segoe UI, sans-serif';
      ctx.fillText(`${label} ${v.toFixed(1)} s`, hx, by + 13);
      by += 28;
    }
  }
  if (MOBILE && !paseo && !dhm) hudPausa(by);
  ctx.textAlign = 'center';
  if (game.lobby) drawLobbyHud(); else if (game.inspect) drawInspectHud(); else if (dhm) dhHud(); else {
  const est = hudEst(), tw = est ? 230 : 260, tx = est ? VW - 14 - tw / 2 : VW / 2;
  const vj = !est && game.boss && !game.boss.dead ? HUD_FASE.a : 1; ctx.save(); ctx.globalAlpha = 0.58 + 0.42 * vj; panel(tx - tw / 2, 18, tw, 60); ctx.restore();   // el jefe asoma por detrás: también el reloj deja ver
  const con = (tx2, y2, m) => { if (vj < 0.98) { ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = 3.6; ctx.strokeStyle = 'rgba(12,8,24,.9)'; ctx.strokeText(tx2, tx, y2, m); ctx.restore(); } ctx.fillText(tx2, tx, y2, m); };
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px Segoe UI, sans-serif';
  con(fmtTime(game.t), 44);
  ctx.font = est ? '600 15.5px Segoe UI, sans-serif' : '13px Segoe UI, sans-serif';
  let sub;
  if (game.phase === 'fight') { ctx.fillStyle = '#8e98a6'; sub = `Oleada ${game.wave} · descanso en ${Math.ceil(game.phaseT)} s`; }
  else if (game.phase === 'rest') { ctx.fillStyle = '#4ade80'; sub = `Descanso · oleada ${game.wave + 1} en ${Math.ceil(game.phaseT)} s`; }
  else if (game.phase === 'lab') { ctx.fillStyle = '#38bdf8'; sub = `Laboratorio · ${enemies.filter(e => !e.dead).length} enemigos`; }
  else { ctx.fillStyle = '#ead6ff'; sub = `Oleada ${game.wave} · ¡derrota al jefe!`; }
  con(sub, 61, tw - 14);
  if (game.phase === 'fight' || game.phase === 'rest') { const f = clamp(game.phaseT / (HUD_FASE.k === game.phase + game.wave ? HUD_FASE.m : (HUD_FASE.k = game.phase + game.wave, HUD_FASE.m = Math.max(1, game.phaseT))), 0, 1), rest = game.phase === 'rest'; ctx.fillStyle = 'rgba(255,255,255,.1)'; rrect(tx - tw / 2 + 14, 70, tw - 28, 3, 1.5); ctx.fill(); ctx.fillStyle = rest ? '#4ade80' : '#ffc84a'; rrect(tx - (tw / 2 - 14) * f, 70, (tw - 28) * f, 3, 1.5); ctx.fill(); }   // lo que queda de oleada: se cierra hacia el centro
  if (game.boss && !game.boss.dead) {
    const w = est ? VW - 114 : VW < 900 ? Math.min(520, VW - 40) : Math.min(520, VW - 580), x = est ? 96 : VW / 2 - w / 2, y = est ? (by > 100 ? by + 6 : 118) : 86, xm = x + w / 2;   // sin pisar las barras del personaje
    const rot = tx => { ctx.save(); ctx.globalAlpha = 1; ctx.font = 'bold 13px Segoe UI, sans-serif'; if (HUD_FASE.a < 0.98) { ctx.lineJoin = 'round'; ctx.lineWidth = 3.4; ctx.strokeStyle = 'rgba(12,8,24,.92)'; ctx.strokeText(tx, xm, y + 10); } ctx.fillStyle = '#efe4ff'; ctx.fillText(tx, xm, y + 10); ctx.restore(); };
    { const B = game.boss; hudTapa(B.x, B.y, B.r, w); ctx.save(); ctx.globalAlpha = HUD_FASE.a; }   // si el jefe asoma por detrás, la barra se aclara
    panel(x - 4, y - 4, w + 8, 40);
    ctx.globalAlpha = Math.max(HUD_FASE.a, 0.86);   // se aclara el panel, no la vida
    const bph = bossPhaseOf(game.boss);
    bar(x, y + 14, w, 14, game.boss.hp / game.boss.maxHp, bph === 3 ? '#ef4444' : bph === 2 ? '#f59e0b' : '#a855f7');
    ctx.fillStyle = 'rgba(255,255,255,.75)'; for (const m of [0.33, 0.66]) ctx.fillRect(x + w * m - 1, y + 14, 2, 14);   // marcas de las fases
    rot(`${game.boss.name} · Fase ${bph}/3`); ctx.restore();   // el nombre, siempre entero
  }
  ctx.textAlign = 'right';
  if (est) { panel(VW - 244, 82, 230, 26); ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = 'bold 16px Segoe UI, sans-serif'; ctx.fillText(`${stats.kills}`, VW - 210, 101); ctx.textAlign = 'right'; } else {
  panel(VW - 170, 18, 156, 50);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Segoe UI, sans-serif';
  ctx.fillText(`${stats.kills}`, VW - 26, 44);
  ctx.fillStyle = '#8e98a6'; ctx.font = '13px Segoe UI, sans-serif';
  ctx.fillText('enemigos eliminados', VW - 26, 61); }
  { const sx = est ? VW - 226 : VW - 40 - Math.max(24, String(stats.kills).length * 12), sy = est ? 94 : 36; ctx.fillStyle = '#f1f4fa'; ctx.beginPath(); ctx.arc(sx, sy, 8.5, Math.PI * 0.86, Math.PI * 2.14); ctx.lineTo(sx + 4.6, sy + 5.4); ctx.lineTo(sx + 4.6, sy + 9); ctx.lineTo(sx - 4.6, sy + 9); ctx.lineTo(sx - 4.6, sy + 5.4); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#141a24'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx + s * 3.5, sy + 0.8, 2.5, 2.8, s * 0.2, 0, TAU); ctx.fill(); ctx.fillRect(sx + s * 1.7 - 0.5, sy + 6.2, 1, 3); } ctx.beginPath(); ctx.moveTo(sx, sy + 2.6); ctx.lineTo(sx + 1.3, sy + 5); ctx.lineTo(sx - 1.3, sy + 5); ctx.fill(); }
  { const my = est ? 95 : 84; est || panel(VW - 170, 72, 156, 24); ctx.fillStyle = '#facc15'; ctx.font = 'bold 13px Segoe UI, sans-serif'; ctx.fillText(`+${runCoins()} monedas`, VW - 26, my + 5); efMoneda(ctx, VW - 34 - ctx.measureText(`+${runCoins()} monedas`).width - 6, my, 9, game.t * 1.6); }

  }
  drawPortalArrow();
  const baja = VW < 1500 && !game.lobby && $('levelup').classList.contains('show') ? 1 : hudBase();   // al elegir mejora, las tarjetas no se montan sobre los paneles de abajo. En la base, los paneles de combate se guardan por abajo y salen al acercarte a la zona de pruebas o al atacar
  if (baja < 0.99) {
    ctx.save(); ctx.translate(0, baja * 150);
    if (MOBILE) { const u = armaViva(P) ? 0 : clamp((game.t - 14) / 0.6, 0, 1); if (u < 1) { ctx.save(); ctx.translate(260 - VW, 7 + u * u * 120); drawWeaponBox(); ctx.restore(); } }   // en móvil, abajo a la izquierda: la técnica y la ulti ya están en sus botones
    else drawWeaponBox();
    drawUpgradeRow();
    drawAbilityBox();
    drawUltBar();
    ctx.restore();
  }
  // tus compañeros en el modo online
  const mates = players.filter(q => q !== P);
  mates.forEach((mate, i) => {
    const y0 = (hudEst() ? (game.boss && !game.boss.dead ? 168 : 114) : 100) + i * 52;
    ctx.textAlign = 'left';
    panel(VW - 170, y0, 156, 46);
    ctx.fillStyle = hudClaro(mate.c.color); ctx.font = 'bold 13px Segoe UI, sans-serif';
    hudCabe(`${playerName(mate)} · ${mate.c.name}`, VW - 162, y0 + 17, 140);
    if (mate.dead) { ctx.fillStyle = '#fca5a5'; ctx.fillText(`Reaparece en ${Math.max(1, Math.ceil(mate.respawnT))} s`, VW - 162, y0 + 38); }
    else bar(VW - 164, y0 + 25, 144, 14, mate.hp / mate.maxHp, '#22c55e');
  });
  if (mates.length && netOn()) {   // ping (el tuyo si te has unido; el de cada amigo si eres el anfitrión)
    const list = net.role === 'host' ? net.peers.map(g => [`J${g.idx + 1}`, g.ping]) : [['', net.ping]];
    ctx.textAlign = 'right'; ctx.font = 'bold 12px Segoe UI, sans-serif';
    list.forEach(([who, pg0], i) => { const pg = Math.round(pg0 || 0); ctx.fillStyle = pg < 80 ? '#4ade80' : pg < 160 ? '#facc15' : '#f87171'; ctx.fillText(`${who ? who + ' · ' : ''}${pg ? 'Ping ' + pg + ' ms' : 'Ping …'}`, VW - 18, (hudEst() ? (game.boss && !game.boss.dead ? 180 : 126) : 112) + mates.length * 52 + i * 15); });
  }
  if (P.autoAim && !MOBILE) {
    ctx.textAlign = 'center'; ctx.font = 'bold 13px Segoe UI, sans-serif';
    const tx = 'AUTOAPUNTADO · mantén L para disparar · P para quitarlo';
    panel(VW / 2 - 200, VH - 70 - (Object.keys(P.upgrades).length ? 34 : 0), 400, 24);
    ctx.fillStyle = '#fca5a5'; ctx.fillText(tx, VW / 2, VH - 53 - (Object.keys(P.upgrades).length ? 34 : 0));
  }

  olHud();
  if (game.banner > 0 && game.bannerWho && typeof roDraw === 'function') roDraw();   // rótulo de ulti o habilidad (129-rotulos.js)
  else if (game.banner > 0 && !jdAgoniza() && !$('levelup').classList.contains('show')) hudCartel(game.bannerText, game.bannerSub);
  if (SFX.muted) { ctx.textAlign = 'center'; ctx.fillStyle = '#8e98a6'; ctx.font = '12px Segoe UI, sans-serif'; ctx.fillText('Sonido apagado (M)', VW / 2, VH - 12); }
  drawAchToasts(1 / 60);
  const my = hudEst() ? (game.boss && !game.boss.dead ? 176 : 126) + mates.length * 60 : 84;   // modo de juego
  if (game.mode === 'caos' && game.chaos) { ctx.textAlign = 'center'; ctx.font = 'bold 13px Segoe UI, sans-serif'; ctx.fillStyle = '#e9d5ff'; ctx.fillText(`Caos: ${CHAOS[game.chaos].name} · cambia en ${Math.ceil(game.chaosT)} s`, VW / 2, my); }
  else if (game.mode && game.mode !== 'normal' && MODES[game.mode] && !game.lobby) { ctx.textAlign = 'center'; ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.fillStyle = MODES[game.mode].col; ctx.fillText(MODES[game.mode].name + (game.daily ? ' · ' + game.daily.map(k => CHAOS[k].name).join(' + ') : ''), VW / 2, my); }
}
const HUD_BASE = { v: 1, t: -9 };   // al llegar a la base ya está guardado: si no, asomaba y se iba
function hudBase() {
  if (!game.lobby) { HUD_BASE.v = 1; HUD_BASE.t = -9; return 0; }
  if (mouse.down || P.abCd > 0 || (me && me.x > 1840 && me.y > 640 && me.y < 1180)) HUD_BASE.t = game.t;
  const q = game.t - HUD_BASE.t >= 0 && game.t - HUD_BASE.t < 3 ? 0 : 1; HUD_BASE.v += clamp(q - HUD_BASE.v, -0.07, 0.05); return HUD_BASE.v * HUD_BASE.v * (3 - 2 * HUD_BASE.v);
}
function armaViva(Q) {   // ¿el panel del arma cuenta algo que cambia (balas, calor, pintura, combo)? Si no, en móvil se lee al empezar y se guarda
  const c = Q.c; return c.kind === 'strum' || c.id === 'tinta' || Q.minigun || c.kind === 'gun' && (c.mag > 0 || ['glacial', 'demonio', 'pilota', 'mancha'].includes(c.id));
}
function drawWeaponBox() {   // en ventanas estrechas se encoge hacia su esquina para no montarse en la habilidad
  const k = MOBILE ? 1 : clamp((VW - 268) / 250, 0.55, 1); if (k === 1) return armaCaja(); ctx.save(); ctx.translate(VW * (1 - k), VH * (1 - k)); ctx.scale(k, k); armaCaja(); ctx.restore();
}
function armaCaja() {
  const c = P.c, ax = VW - 20, ay = VH - 22;
  panel(VW - 250, VH - 99, 236, 87);
  ctx.textAlign = 'left'; ctx.fillStyle = '#a3adba'; ctx.font = '12px Segoe UI, sans-serif';
  const line2 = (big, small, col) => {
    ctx.font = 'bold 19px Segoe UI, sans-serif'; ctx.fillStyle = hudClaro(col || c.color); hudCabe(big, VW - 238, ay - 30, 212);
    ctx.font = '13.5px Segoe UI, sans-serif'; ctx.fillStyle = '#e8ecf1'; hudCabe(small, VW - 238, ay - 8, 212);
  };
  if (c.kind === 'gun' && c.mag > 0) {
    if (ultBuff('dragon') || P.permDragon) { hudCabe('¡Aliento de dragón!', VW - 238, ay - 58, 212); line2('Munición infinita', 'Perdigones de fuego', '#f97316'); return; }
    if (P.minigun) { hudCabe('Minigun', VW - 238, ay - 58, 212); line2('Munición infinita', MOBILE ? 'Dispara solo' : 'Mantén el clic', '#a3e635'); return; }
    hudCabe(MOBILE ? 'Munición' : 'Munición · R recarga', VW - 238, ay - 58, 212);
    const ms = magSize();
    ctx.textAlign = 'right';
    ctx.font = 'bold 34px Segoe UI, sans-serif';
    ctx.fillStyle = P.reloading ? '#8e98a6' : P.ammo <= Math.ceil(ms * 0.2) ? '#f87171' : '#fff';
    const colN = ctx.fillStyle; ctx.font = 'bold 18px Segoe UI, sans-serif'; ctx.fillStyle = '#a3adba'; const wm = ctx.measureText(`/ ${ms}`).width;
    ctx.fillText(`/ ${ms}`, VW - 26, ay - 30);
    ctx.font = 'bold 34px Segoe UI, sans-serif'; ctx.fillStyle = colN; ctx.fillText(P.reloading ? '--' : String(P.ammo), VW - 34 - wm, ay - 30);
    if (P.reloading) {
      bar(VW - 238, ay - 18, 212, 16, 1 - P.reloadT / P.reloadTotal, '#facc15');
      ctx.fillStyle = '#111'; ctx.font = 'bold 11px Segoe UI, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('RECARGANDO', VW - 132, ay - 6);
    } else {
      const shown = Math.min(ms, 40), w = 212 / shown;
      for (let i = 0; i < shown; i++) {
        const on = i < Math.round(P.ammo / ms * shown), bx = VW - 238 + i * w, bw = Math.min(9, Math.max(2, w - 2)), py = ay - 18;   // cada bala: vaina de latón con su punta de cobre
        ctx.fillStyle = on ? '#e8b94a' : '#2c3440'; ctx.fillRect(bx, py + 5, bw, 10);
        ctx.fillStyle = on ? '#d9764a' : '#353e4b'; ctx.beginPath(); ctx.moveTo(bx, py + 5); ctx.quadraticCurveTo(bx + bw * 0.1, py - 1, bx + bw / 2, py - 1.5); ctx.quadraticCurveTo(bx + bw * 0.9, py - 1, bx + bw, py + 5); ctx.fill();
        if (on) { ctx.fillStyle = 'rgba(255,248,214,.75)'; ctx.fillRect(bx + bw * 0.18, py + 5, Math.max(0.8, bw * 0.22), 8.4); ctx.fillStyle = 'rgba(90,55,10,.55)'; ctx.fillRect(bx, py + 13, bw, 1); }
      }
    }
  } else if (c.id === 'tinta') {
    hudCabe(MOBILE ? 'Disparo · Habilidad cambia' : 'Disparo · clic derecho para cambiar', VW - 238, ay - 58, 212);
    const s = INK_SHOTS[P.shotIdx];
    line2(s.name, '', s.color);
    INK_SHOTS.forEach((sh, i) => {
      ctx.globalAlpha = i === P.shotIdx ? 1 : 0.3;
      ctx.fillStyle = sh.color; circle(VW - 230 + i * 22, ay - 12, i === P.shotIdx ? 8 : 6); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = i === P.shotIdx ? 2 : 1; ctx.stroke();
    });
    ctx.globalAlpha = 1;
  } else if (c.kind === 'gun') {
    if (c.id === 'glacial') { hudCabe(MOBILE ? 'Aliento de hielo' : 'Aliento de hielo · mantén el clic', VW - 238, ay - 58, 212); line2(P.overheat ? '¡Manos entumecidas!' : `Frío ${Math.round(P.heat || 0)} %`, 'Enfría poco a poco hasta congelar', P.overheat ? '#93c5fd' : c.color); return; }
    if (c.id !== 'pilota' && c.id !== 'mancha' && c.id !== 'demonio') hudCabe(`${c.weapon} · munición infinita`, VW - 238, ay - 58, 212);
    const n = (c.id === 'genji' ? 3 : c.pellets || 1) + P.extraProj;
    if (c.id === 'demonio') { hudCabe(MOBILE ? 'Lanzallamas' : 'Lanzallamas · mantén el clic', VW - 238, ay - 58, 212); line2(P.overheat ? '¡Sobrecalentado!' : `Calor ${Math.round(P.heat || 0)} %`, MOBILE ? 'Se enfría al dejar de disparar' : 'Suelta el clic para enfriarte', P.overheat ? '#f87171' : c.color); return; }
    if (c.id === 'pilota') { hudCabe(P.mechOn ? 'Cañones dobles del mecha' : 'Pistola (a pie)', VW - 238, ay - 58, 212); line2(P.mechOn ? `Blindaje ${Math.ceil(P.mechHp)}` : '¡Sin mecha!', P.mechOn ? 'Munición infinita' : 'Carga la ulti para pedir otro', P.mechOn ? c.color : '#fca5a5'); return; }
    if (c.id === 'mancha') { hudCabe('Lanzapintura · gasta pintura', VW - 238, ay - 58, 212); line2(`Pintura ${Math.floor(P.paint)} / ${Math.round(P.paintMax || 100)}`, 'Bucea en tu pintura para recargar', c.color); return; }
    { const ar = tiroNom(c, n); line2(`${n} ${ar} por disparo`, sinMulti(c) ? (MOBILE ? 'Dispara solo al acercarte' : 'Mantén el clic para seguir') : `Atraviesan ${1 + (c.pierce || 0) + P.pierce} enemigo${1 + (c.pierce || 0) + P.pierce > 1 ? 's' : ''}`); }
  } else if (c.kind === 'orb') {
    hudCabe('Orbes teledirigidos · sin recarga', VW - 238, ay - 58, 212);
    line2(`${P.orbCount} orbe${P.orbCount > 1 ? 's' : ''} por disparo`, `Cada orbe golpea hasta ${Math.min(8, P.orbHits)} veces`);
  } else if (c.kind === 'boomer') {
    hudCabe(`${c.weapon} · vuelve a tu mano`, VW - 238, ay - 58, 212);
    line2(`${P.boomerCount} ${tiroNom(c, P.boomerCount)}`, 'Golpea a la ida y a la vuelta');
  } else if (c.kind === 'spin') {
    hudCabe(MOBILE ? 'Giro: te lanzas solo' : 'Giro: clic para lanzarte', VW - 238, ay - 58, 212);
    line2(`Velocidad ${Math.round(P.speed)}`, P.boost > 0 ? '¡Turbo activado!' : 'Eres invencible al girar');
  } else if (c.kind === 'melee') {
    hudCabe(`${c.weapon} · cuerpo a cuerpo`, VW - 238, ay - 58, 212);
    line2(`Alcance ${Math.round(c.reach * P.reachMult)}`, P.aura > 0 ? `Piel radiactiva: ${P.aura} daño/s` : MOBILE ? 'Ataca solo al acercarte' : 'Mantén clic para atacar');
  } else {
    hudCabe(`Ritmo ${c.bpm + P.bpmBonus} BPM · clic en el pulso`, VW - 238, ay - 58, 212);
    const bonus = Math.min(P.comboCap, P.combo * 0.05);
    ctx.font = 'bold 22px Segoe UI, sans-serif'; ctx.fillStyle = P.combo > 0 ? '#facc15' : '#e8ecf1';
    ctx.fillText(`Combo x${P.combo}`, VW - 238, ay - 30);
    ctx.font = '14px Segoe UI, sans-serif'; ctx.fillStyle = '#e8ecf1';
    ctx.fillText(`+${Math.round(bonus * 100)} % de daño (máx. +${Math.round(P.comboCap * 100)} %)`, VW - 238, ay - 8);
    const ph = (game.t % beatLen()) / beatLen();
    FRETS.forEach((col, i) => {
      ctx.globalAlpha = i === Math.floor(game.t / beatLen()) % 5 ? 1 - ph * 0.7 : 0.25;
      ctx.fillStyle = col; circle(VW - 104 + i * 18, ay - 36, 6.5); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }
}
function drawAbilityBox() {
  const c = P.c, x = 10, y = VH - 92, w = 250, h = 80; if (MOBILE) { const q = abilityTxt(P.abCd); if (!q || /^(Recargando|Toca)/.test(q)) return; ctx.font = 'bold 13px Segoe UI, sans-serif'; ctx.textAlign = 'left'; const n = ctx.measureText(q).width + 22; panel(258, VH - 38, n, 26); ctx.fillStyle = hudClaro(c.color); ctx.fillText(q, 269, VH - 20); return; }   // en móvil solo se cuenta lo que el botón no dice
  panel(x, y, w, h);
  const cxx = x + 40, cyy = y + 40, r = 26;
  const total = abilityCd() || 1, left = P.abCd;
  ctx.fillStyle = '#05070a'; circle(cxx, cyy, r + 2); ctx.fill(); ctx.fillStyle = '#141a24'; circle(cxx, cyy, r); ctx.fill();
  const busy = P.breath || P.solo || P.dash || P.boost > 0 || P.rush || P.spinCharge || P.tripleT > 0 || P.submerged || P.slotSpin;
  if (left <= 0 && !busy) {
    ctx.lineWidth = 2; ctx.strokeStyle = c.color; for (let k = 0; k < 2; k++) { const u = (game.t * 0.7 + k / 2) % 1; ctx.globalAlpha = 0.5 * (1 - u) * (1 - u); circle(cxx, cyy, r + u * 7); ctx.stroke(); } ctx.globalAlpha = 1;   // lista: late hacia fuera
  }
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(Fulgor.icono(P, 0), cxx - r - 5, cyy - r - 5, r * 2 + 10, r * 2 + 10);   // el efecto de su habilidad, con marco
  if (left > 0 || busy) {   // recargando: una sombra lo tapa y se va abriendo como un reloj
    const a1 = -Math.PI / 2 + TAU * clamp(1 - left / total, 0, 1); if (left > 0) { ctx.fillStyle = 'rgba(4,6,14,.74)'; ctx.beginPath(); ctx.moveTo(cxx, cyy); ctx.arc(cxx, cyy, r + 0.5, a1, Math.PI * 1.5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cxx, cyy); ctx.lineTo(cxx + Math.cos(a1) * r, cyy + Math.sin(a1) * r); ctx.stroke(); }
  } else if (total > 0 && P._abZ !== undefined && game.t - P._abZ < 0.45) { const u = (game.t - P._abZ) / 0.45; ctx.globalAlpha = 1 - u; ctx.fillStyle = '#fff'; circle(cxx, cyy, r); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3 * (1 - u); circle(cxx, cyy, r + u * 20); ctx.stroke(); ctx.globalAlpha = 1; }   // al volver, un fogonazo
  if (left > 0) P._abL = 1; else if (P._abL) { P._abL = 0; P._abZ = game.t; }
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = `bold ${busy ? 11 : left > 0 ? 16 : 13}px Segoe UI, sans-serif`;
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)';
  const label = left > 0 && !busy ? String(Math.ceil(left)) : busy ? 'ACTIVA' : '';
  if (label) { if (left > 0 || busy) ctx.drawImage(cdSoft('2,4,10'), cxx - r * 1.05, cyy - r * 1.05, r * 2.1, r * 2.1); ctx.lineJoin = 'round'; ctx.lineWidth = busy ? 4 : 5; ctx.strokeStyle = 'rgba(2,4,10,.92)'; if (left > 0 && !busy) ctx.font = '900 22px Segoe UI, sans-serif'; const ly = cyy + (busy ? 4 : 8);   // fondo oscuro tras la cifra: se lee también sobre un emblema blanco
    ctx.strokeText(label, cxx, ly); ctx.fillText(label, cxx, ly); }
  ctx.textAlign = 'left';
  ctx.fillStyle = hudClaro(c.color); ctx.font = 'bold 16px Segoe UI, sans-serif';
  hudCabe(c.id === 'thanos' ? (activeStone() ? STONES[activeStone()].ab : 'Rayo del guantelete') : c.ability.name, x + 76, y + 30, w - 88);
  ctx.fillStyle = '#8e98a6'; ctx.font = '12px Segoe UI, sans-serif';
  { const s = abilityTxt(left), q = ctx.measureText(esTxt(s)).width > w - 80 ? s.split(' · ') : [s]; q.forEach((t, i) => hudCabe(i ? t[0].toUpperCase() + t.slice(1) : t, x + 76, y + (q.length > 1 ? 47 : 50) + i * 16, w - 88)); }   // si es largo, en dos líneas
}
function abilityTxt(left) {   // qué está haciendo o cómo se usa la habilidad
  const c = P.c;
  let st = MOBILE ? 'Toca «Habilidad»' : 'Clic derecho o Espacio';
  if (P.breath) st = P.breath.phase === 'charge' ? '¡Cargando el rayo!' : 'Mueve el ratón para apuntarlo';
  else if (P.solo) st = `¡Solo! ${P.solo.t.toFixed(1)} s`;
  else if (P.boost > 0) st = `¡Turbo! ${P.boost.toFixed(1)} s`;
  else if (P.spinCharge) st = `Cargando ${P.spinCharge.t.toFixed(1)} / 6 s · suelta`;
  else if (P.rush) st = '¡Arrasando!';
  else if (c.id === 'tinta') st = `Ahora: ${INK_SHOTS[P.shotIdx].name}`;
  else if (c.id === 'mercenario') st = `Ahora: ${P.mode} · clic derecho para cambiar`;
  else if (c.id === 'forjadora') st = `Objeto: ${FORGE[P.forgeSel].name} · mantén para cambiar`;
  else if (c.id === 'centella' && left <= 0) st = 'Mantén clic derecho y suelta';
  else if (c.id === 'gloton') st = P.inhale ? '¡Aspirando!' : 'Mantén para aspirar';
  else if (c.id === 'aracnido' && !c.skin) st = P.web ? '¡Balanceándote! Suelta para salir disparado' : 'Mantén para lanzar la telaraña';
  else if (c.id === 'capitan') st = P.web ? '¡Balanceándote! Ataca para lanzarte girando' : 'Mantén para engancharte';
  else if (c.id === 'topo') st = P.burrow ? 'Bajo tierra · pulsa para salir' : 'En la superficie · pulsa para excavar';
  else if (c.id === 'mancha') st = P.submerged ? '¡Buceando! Nadie te toca' : 'Mantén encima de tu pintura';
  else if (c.id === 'tahur' && P.slotSpin) st = '¡Girando los rodillos!';
  else if (c.id === 'pilota' && left <= 0) st = P.mechOn ? 'Vuela hacia delante arrollando' : 'Voltereta rápida';
  else if (left > 0) st = 'Recargando habilidad…';
  if (MOBILE) st = tacTx(st.replace(/clic derecho/i, 'Habilidad').replace('Mueve el ratón para apuntarlo', 'Mueve el dedo para apuntarlo'));
  return st;
}
const HUD_PA = { y: 0, t: 0, px: -1 }; function hudPausa(by) {   // en el móvil, el botón de pausa va debajo de la última barra; baja al momento y solo sube cuando llevan un rato sin salir barras
  if (by >= HUD_PA.y || game.t < HUD_PA.t - 9) { HUD_PA.y = by; HUD_PA.t = game.t; } else if (game.t - HUD_PA.t > 4) { HUD_PA.y = by; HUD_PA.t = game.t; }
  if (by >= HUD_PA.y) HUD_PA.t = game.t; const px = Math.round((HUD_PA.y + 2) * innerHeight / VH); if (px !== HUD_PA.px) { HUD_PA.px = px; $('tbPause').style.setProperty('--py', px + 'px'); }
}
function hudBarra(tx, x, y, w) {   // letrero centrado sobre una barra: con borde oscuro (se lee sobre cualquier color de relleno), encogido si no cabe y con el nombre del botón en el móvil
  if (MOBILE) tx = tx.replace(/clic derecho/i, 'Habilidad'); tx = esTxt(tx); ctx.save(); let z = 12; ctx.textAlign = 'center'; ctx.font = 'bold 12px Segoe UI, sans-serif'; const m = ctx.measureText(tx).width; if (m > w) { z = Math.max(8.5, 12 * w / m); ctx.font = `bold ${z.toFixed(1)}px Segoe UI, sans-serif`; }
  ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,11,20,.82)'; ctx.strokeText(tx, x, y - (12 - z) * 0.4); ctx.fillStyle = '#fff'; ctx.fillText(tx, x, y - (12 - z) * 0.4); ctx.restore();
}
function hudCabe(s, x, y, w) {   // escribe con la letra puesta y, si no cabe en w, la encoge lo justo
  s = esTxt(String(s)).replace(/(\d) (?=[A-Za-zÁ-ú])/g, '$1\u00a0\u2009'); const f = ctx.font, n = ctx.measureText(s).width; if (n > w) { const m = /(\d+(?:\.\d+)?)px/.exec(f), z = +m[1]; ctx.font = f.replace(m[0], Math.max(z * 0.62, z * w / n - 0.05).toFixed(2) + 'px'); } ctx.fillText(s, x, y, w); ctx.font = f;
}
function hudC(x, y, f) {   // el emblema de la C al final de su barra; mientras recarga se abre como un reloj
  if (MOBILE) return; const r = 15; x -= 1; ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(Fulgor.icono(P, 1), x - r, y - r, r * 2, r * 2); if (f < 1) { ctx.fillStyle = 'rgba(4,6,14,.68)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * 0.93, -Math.PI / 2 + TAU * f, Math.PI * 1.5); ctx.fill(); } ctx.restore();
}
function hudBarraC(x, y, w, f, nom, cd, rgb) {   // la segunda habilidad: tecla, nombre, lo que le falta y su emblema
  if (!MOBILE) y -= 4; const ok = f >= 1, m = MOBILE ? 12 : 34; panel(x, y, w, 26); bar(x + 4, y + 4, w - 8, 18, clamp(f, 0, 1), ok ? `rgb(${rgb})` : `rgba(${rgb},.45)`, '#0b0e12'); if (!MOBILE) hudTecla(x + 7, y + 4, 18, 'C', ok);
  ctx.font = 'bold 12px Segoe UI, sans-serif'; const t = ok ? nom : `${nom} · ${Math.ceil(cd)} s`, L = w - m * 2, an = ctx.measureText(t).width; if (an > L) ctx.font = `bold ${Math.max(9.5, 12 * L / an).toFixed(1)}px Segoe UI, sans-serif`; hudRotulo(t, x + w / 2, y + 17); hudC(x + w - 12, y + 13, f);
}
function drawUltBar() {
  if (MOBILE) {   // en móvil la ulti y la C ya viven en sus botones (con su carga): aquí solo la herramienta elegida de Hornet, que no se ve en ningún otro sitio
    if (P.c.id === 'espina') { const i = P.toolSelI || 0, T = SILK_TOOLS[i], cd = (P.toolCd && P.toolCd[i]) || 0, f = cd > 0 ? 1 - cd / (T.cd * (P.cdMult || 1)) : 1; hudBarraC(10, VH - 122, 250, f, f >= 1 ? `${T.ic} ${T.n} · mantén C` : T.n, cd, '239,68,68'); }
    return;
  }
  const c = P.c, x = 10, y = VH - 128, w = 250, h = 30;
  panel(x, y, w, h);
  const ready = P.ult >= 1;
  bar(x + 4, y + 4, w - 8, h - 8, P.ult, ready ? c.color : 'rgba(148,163,184,.55)', '#0b0e12');
  if (ready) {   // cargada: un destello recorre la barra y el filo late en su color
    ctx.save(); rrect(x + 6, y + 6, w - 12, h - 12, 9); ctx.clip(); const q = (game.t * 0.55 % 1) * (w + 120) - 60; ctx.fillStyle = 'rgba(255,255,255,.42)'; ctx.beginPath(); ctx.moveTo(x + q, y); ctx.lineTo(x + q + 30, y); ctx.lineTo(x + q + 14, y + h); ctx.lineTo(x + q - 16, y + h); ctx.fill(); ctx.restore();
    ctx.globalAlpha = 0.55 + 0.35 * Math.sin(game.t * 5); ctx.strokeStyle = c.color; ctx.lineWidth = 2; rrect(x - 1, y - 1, w + 2, h + 2, 12); ctx.stroke(); ctx.globalAlpha = 1;
  }
  ctx.textAlign = 'center'; ctx.font = 'bold 13px Segoe UI, sans-serif';
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)';
  const un = c.id === 'pilota' && !P.mechOn ? 'Llamar al mecha' : hasAltUlt(P) ? (P.ultAlt === 1 ? EVO[c.id].ult[0] : c.ult.name) + ' ⇄' : c.ult.name;
  const txt = ready ? `¡${un}!` : `${un} · ${Math.floor(P.ult * 100)} %`, mx = x + w / 2 + (MOBILE ? -14 : 0);
  ctx.strokeText(txt, mx, y + 20, w - 78); ctx.fillStyle = '#fff'; ctx.fillText(txt, mx, y + 20, w - 78);
  { const ir = MOBILE ? 21 : 20, ix = x + w - 12, iy = y + h / 2; ctx.imageSmoothingQuality = 'high'; if (ready) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(game.t * 5); ctx.drawImage(cdSoft(efRGB(c.color)), ix - ir * 2, iy - ir * 2, ir * 4, ir * 4); ctx.restore(); } ctx.drawImage(Fulgor.icono(P, 2), ix - ir, iy - ir, ir * 2, ir * 2); if (!ready) { const a1 = -Math.PI / 2 + TAU * P.ult; ctx.fillStyle = 'rgba(4,6,14,.68)'; ctx.beginPath(); ctx.moveTo(ix, iy); ctx.arc(ix, iy, ir * 0.88, a1, Math.PI * 1.5); ctx.closePath(); ctx.fill(); } }   // el efecto de su ulti: se destapa según se carga
  if (!MOBILE) { hudTecla(x + 7, y + 5 + (ready ? Math.max(0, Math.sin(game.t * 6)) * 1.6 : 0), 20, 'Q', ready); ctx.font = 'bold 12px Segoe UI, sans-serif'; }
  if (c.id === 'espina') {   // herramienta elegida (tecla C; mantén C para la rueda)
    const i = P.toolSelI || 0, T = SILK_TOOLS[i], cd = (P.toolCd && P.toolCd[i]) || 0, f = cd > 0 ? 1 - cd / (T.cd * (P.cdMult || 1)) : 1;
    hudBarraC(x, y - 30, w, f, f >= 1 ? `${T.ic} ${T.n} · mantén C` : T.n, cd, '239,68,68');
  }
  if (c.id === 'paragon') hudBarraC(x, y - 30, w, P.secCd > 0 ? 1 - P.secCd / (8 * (P.cdMult || 1)) : 1, 'Soplido helado', P.secCd, '140,205,250');
  if (P.evoSec && EVO[c.id] && EVO[c.id].sec && c.id !== 'paragon') {   // segunda habilidad (tecla C)
    const ev = EVO[c.id]; hudBarraC(x, y - 30, w, P.secCd > 0 ? 1 - P.secCd / (ev.sec[1] * P.cdMult) : 1, ev.sec[0], P.secCd, '192,132,252');
    caHud(x, y - 30);
  }
}
const HUD_CL = {}; function hudClaro(col) {   // color de un personaje para escribir sobre los paneles oscuros: si es muy oscuro (Cole, Joker…) se aclara lo justo para leerse
  if (HUD_CL[col]) return HUD_CL[col]; let [r, g, b] = efRGB(col).split(',').map(Number), n = 0; while ((r * 0.299 + g * 0.587 + b * 0.114) < 160 && n++ < 24) { r += (255 - r) * 0.08; g += (255 - g) * 0.08; b += (255 - b) * 0.08; } return (HUD_CL[col] = `rgb(${r | 0},${g | 0},${b | 0})`);
}
function hudRotulo(s, x, y) {   // texto claro sobre una barra de color: canto oscuro para que se lea
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = 3.6; ctx.strokeStyle = 'rgba(10,6,24,.92)'; ctx.strokeText(s, x, y); ctx.fillStyle = '#fff'; ctx.fillText(s, x, y); ctx.restore();
}
function drawCrosshair() {
  const x = P.autoAim ? P.aimX - cam.x : mouse.x, y = P.autoAim ? P.aimY - cam.y : mouse.y;
  if (x < 2 && y < 2 || P.autoAim && game.lobby) return;   // sin ratón ni objetivo todavía: nada en la esquina
  if (P.autoAim) {   // autoapuntado: mira roja que gira sobre el objetivo
    ctx.strokeStyle = '#f87171'; ctx.lineWidth = 2.5;
    for (let k = 0; k < 4; k++) { const a = game.t * 3 + k * TAU / 4; ctx.beginPath(); ctx.arc(x, y, 22, a, a + 0.8); ctx.stroke(); }
  }
  ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 4;
  const lines = () => { ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x - 5, y); ctx.moveTo(x + 5, y); ctx.lineTo(x + 14, y); ctx.moveTo(x, y - 14); ctx.lineTo(x, y - 5); ctx.moveTo(x, y + 5); ctx.lineTo(x, y + 14); };
  lines(); ctx.stroke();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; lines(); ctx.stroke();
  if (P.reloading) {
    const f = 1 - P.reloadT / P.reloadTotal;
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 19, -Math.PI / 2, -Math.PI / 2 + f * TAU); ctx.stroke();
  }
  if (P.c.kind === 'strum') {
    const bl = beatLen(), ph = (game.t % bl) / bl;
    const R = 14 + 34 * (1 - ph), gol = game.beatFlash > 0;   // cuatro púas que se cierran al compás sobre la mira; en el golpe se encienden en oro
    const con = P.ultBuff && P.ultBuff.id === 'concert' ? 1 : 0; ctx.save(); ctx.lineCap = 'round';
    if (con) { const im = cdSoft('8,4,18'), q = 52; ctx.globalAlpha = 0.26; ctx.drawImage(im, x - q, y - q, q * 2, q * 2); ctx.globalAlpha = 1; }   // en el concierto todo destella: un fondo oscuro deja leer el compás
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; if (con) efZarpa(ctx, x, y, gol ? 19 : R, a - 0.5, a + 0.5, gol ? 7 : 5 + ph * 2, '#12061c', 0.9, '#12061c', 0); efZarpa(ctx, x, y, gol ? 19 : R, a - 0.42, a + 0.42, (gol ? 3.4 : 1.5 + ph * 1.3) * (1 + con * 0.45), gol ? '#ffd84a' : con ? '#ffffff' : '#f472b6', gol ? 1 : con ? 0.7 + ph * 0.3 : 0.35 + ph * 0.6); }
    if (gol) { const im = cdSoft('255,216,90'); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, game.beatFlash * 6) * 0.6; ctx.drawImage(im, x - 40, y - 40, 80, 80); ctx.globalCompositeOperation = 'source-over'; }
    ctx.globalAlpha = 0.35; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; efCirc(ctx, x, y, 14); ctx.restore();
  }
}

let menuT = 0;
function renderMenuBg(dt) {
  menuT += dt;
  ctx.setTransform(DPR * ZOOM, 0, 0, DPR * ZOOM, 0, 0);
  drawGround(WORLD.w / 2 - VW / 2 + Math.sin(menuT * 0.1) * 300, WORLD.h / 2 - VH / 2 + Math.cos(menuT * 0.08) * 200);
}

// Eren convertido en titán: cuerpo musculoso sin piel, pelo largo oscuro y ojos verdes brillantes
{ const C = HEROES.capitan, b0 = C.back, w0 = C.weapon, t0 = C.top, f0 = C.face, T = g => g.o.pl && g.o.pl.titan > 0;
  C.back = g => { if (!T(g)) return b0 && b0(g); const r = g.r; for (const s2 of [-1, 1]) hell(-r * 0.1, s2 * r * 1.0, r * 0.55, r * 0.4, 0, '#b45c3c', '#5b2a1a', 1.5); };
  C.weapon = g => { if (!T(g)) return w0 && w0(g); const r = g.r, b = g.rc * 5; for (const s2 of [-1, 1]) { hcirc(r * 0.75 - b, s2 * r * 0.85, r * 0.42, '#c2714f', '#5b2a1a', 1.5); for (let k = 0; k < 3; k++) hrect(r * 0.95 - b, s2 * r * 0.85 - 4 + k * 3, 4, 2, '#5b2a1a'); } };
  C.top = g => { if (!T(g)) return t0 && t0(g); const r = g.r; hcirc(0, 0, r * 0.92, '#c2714f', '#5b2a1a', 2); ctx.strokeStyle = 'rgba(91,42,26,.7)'; ctx.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(-r * 0.1, k * r * 0.3); ctx.lineTo(r * 0.5, k * r * 0.22); ctx.stroke(); }
    const w = Math.sin(g.t * 5) * 2; hpoly([[r * 0.25, -r * 0.9], [-r * 1.3, -r * 0.75 + w], [-r * 1.5, w], [-r * 1.3, r * 0.75 + w], [r * 0.25, r * 0.9], [-r * 0.05, 0]], '#1c1917', '#0c0a09', 1.5); };
  C.face = g => { if (!T(g)) return f0 && f0(g); const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s2 of [-1, 1]) { hell(r * 0.55, s2 * r * 0.3, 3.4, 2, 0, 'rgba(74,222,128,.7)'); hell(r * 0.55, s2 * r * 0.3, 1.6, 1, 0, '#dcfce7'); } ctx.restore(); ctx.fillStyle = '#fef3c7'; for (let k = -2; k <= 2; k++) ctx.fillRect(r * 0.8, k * 3 - 1, 3, 2); };
}

function glVentisca(g, x, y, R, t, al) {   // ventisca de Glacial: niebla helada que gira por capas, ráfagas y copos arrastrados
  const low = OPT.fx === 'bajo', A = efHoja('fx-humo', '#e4f5ff', 512, 256); efAura(g, x, y, R, '#a9defc', 0.7 * al, t); g.save();
  if (A) for (let j = 0; j < 3; j++) { const n = low ? 4 : 8 + j * 2, r = R * (0.42 + 0.22 * j), v = 1.5 - j * 0.3; for (let i = 0; i < n; i++) { const a = i * TAU / n + t * v + j * 0.7; g.globalAlpha = al * (0.13 + 0.05 * j) * (0.75 + 0.25 * Math.sin(t * 2 + i * 2.3)); efCuadro(g, A, 128, i % 3, x + Math.cos(a) * r, y + Math.sin(a) * r, R * (0.2 + 0.04 * j), a + 1.4); } }
  for (const [m, v, o, b] of low ? [[1.02, 1.5, 0.5, 5]] : [[1.04, 1.4, 0.55, 5], [0.86, 2.1, 0.5, 6], [0.6, 3, 0.55, 5]]) { const q = R * m; g.save(); g.translate(x + Math.sin(t * 2 + m * 5) * 6, y + Math.cos(t * 1.7 + m * 5) * 6); g.rotate(t * v); g.scale(1, -1); g.globalAlpha = al * o; g.drawImage(efEspiral('226,245,255', b), -q, -q, q * 2, q * 2); g.restore(); }   // hebras de viento que se enroscan, sin cortes
  g.lineCap = 'round'; for (let k = 0; k < (low ? 26 : 60); k++) { const v = 1.5 + (k % 3) * 0.4, a = k * 2.4 + t * v, r = 40 + (k * 53) % 310, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (k % 5 === 0) efCopito(g, X, Y, 6 + k % 4, 0.9 * al); else { g.globalAlpha = 0.8 * al; g.strokeStyle = '#fff'; g.lineWidth = 1.3 + (k % 3) * 0.8; g.beginPath(); g.arc(x, y, r, a - 9 * v / r, a); g.stroke(); } }
  g.restore(); g.globalAlpha = 1;
}
