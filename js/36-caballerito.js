'use strict';
// =============================================================== Caballerito (Hollow Knight): aguijón, alma vengativa, abismo descendente y danza de espadas
// Estética de Hallownest: blanco y negro. Alma blanca luminosa, vacío negro que se retuerce en zarcillos, tinta
// negra que salpica y destellos del aguijón. Solo visual (motor RFX y marcas KFX).

const CH_SOUL = '241,245,249', CH_BLUE = '199,210,254';
function chInk(x, y, n, a0, spread, sp) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = a0 === undefined ? Math.random() * TAU : a0 + rand(-spread, spread), v = (sp || 180) * rand(0.5, 1.2); rfx({ k: 'chink', x, y, z: 4, vz: rand(40, 140), g: 500, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.4, life: rand(0.4, 0.7), s: rand(2.6, 5.5) }); } }
function chWisp(x, y, Q) { rfx({ k: 'chwisp', x, y, sx: x, sy: y, life: rand(0.4, 0.6), Q, ph: Math.random() * TAU }); }
function chTendril(x, y, a, L, life, w) { rfx({ k: 'chtend', x, y, a, L, life, w: w || 5, ph: Math.random() * TAU }); }

// ---------------------------------------------------------------- 1) AGUIJÓN (lo llama el tajo 'nail')
function chNailFx(s) {
  if (s._ch) return; s._ch = true; const own = s.o || P;
  for (const e of enemies) {
    if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (s.range + e.r) ** 2) continue;
    let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > s.arc / 2 + 0.2) continue;
    const a = Math.atan2(dy, dx); rkGlow(e.x, e.y, 46, 0.14, CH_SOUL); rkSparks(e.x, e.y, 4, 300, CH_SOUL, a, 0.6); chInk(e.x, e.y, 7, a, 0.8, 220); chTendril(e.x, e.y, a, 26, 0.25, 3); if (own && Math.random() < 0.6) chWisp(e.x, e.y, own);
  }
}

// ---------------------------------------------------------------- 2) ALMA VENGATIVA: estela de vacío y estallido
function chSoulTrail() {
  for (const b of bullets) {
    if (b.style !== 'soul' || b.dead) continue; const own = b.o || P; if (!own || own.c.id !== 'caballerito') continue;
    if (!b._ch) { b._ch = { last: 0, hit: 0 }; rkGlow(b.x, b.y, 50, 0.2, CH_SOUL); rkRing(b.x, b.y, 8, 40, 0.25, 4, CH_SOUL, 0); }
    if (game.t - b._ch.last > 0.03) { b._ch.last = game.t; const a = Math.atan2(b.vy, b.vx) + Math.PI; chTendril(b.x, b.y, a + rand(-0.5, 0.5), rand(20, 36), 0.35, 4); }
    if (b.hit && b.hit.length > b._ch.hit) { b._ch.hit = b.hit.length; const e = b.hit[b.hit.length - 1]; if (e) { rkGlow(e.x, e.y, 60, 0.2, CH_SOUL); chInk(e.x, e.y, 6); rkRing(e.x, e.y, 6, 46, 0.25, 4, CH_BLUE, 0); } }
  }
}

// ---------------------------------------------------------------- 3) ABISMO DESCENDENTE (C)
function chDiveFx(Q, cx, cy) {
  const dt = game.t - Q.chDive; if (!(dt >= 0 && dt < 0.8)) return;
  const st = Q._ch || (Q._ch = {}), g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (st.dive !== Q.chDive) {   // impacto: dos ondas (blanca y negra), zarcillos de vacío, grietas, polvo y temblor
    st.dive = Q.chDive; rkGlow(Q.x, Q.y, 140, 0.3, CH_SOUL); rkRing(Q.x, Q.y, 14, 170, 0.45, 10, CH_SOUL, 4); rfx({ k: 'chvoidring', x: Q.x, y: Q.y, life: 0.6, R: 160 });
    for (let i = 0; i < 10; i++) chTendril(Q.x, Q.y, i / 10 * TAU + rand(-0.15, 0.15), rand(80, 140), 0.6, 7);
    kjCracks(Q.x, Q.y, 16, 140, 10, 1.5); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; kjDust(Q.x + Math.cos(a) * 30, Q.y + Math.sin(a) * 30, 22, 0.7, Math.cos(a) * 170, Math.sin(a) * 170); }
    chInk(Q.x, Q.y, 12, undefined, 0, 260); game.shake = Math.max(game.shake, 8);
  }
  if (dt < 0.25) { const k = 1 - dt / 0.25; g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; g.fillStyle = `rgba(${CH_SOUL},.6)`; g.fillRect(x - 10 * k - 4, y - 220, 20 * k + 8, 220); g.drawImage(rkGlowSpr(CH_SOUL), x - 50, y - 50, 100, 100); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }   // columna de luz al caer
}

// ---------------------------------------------------------------- 4) DANZA DE ESPADAS (ultBuff 'blades')
function chDanceFx(Q, cx, cy) {
  const st = Q._ch || (Q._ch = {}), on = Q.ultBuff && Q.ultBuff.id === 'blades', g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (on && !st.dance) { st.dance = { t0: game.t, last: 0 }; rkGlow(Q.x, Q.y, 120, 0.3, CH_SOUL); rkRing(Q.x, Q.y, 10, 130, 0.4, 8, CH_SOUL, 0); for (let i = 0; i < 8; i++) chTendril(Q.x, Q.y, i / 8 * TAU, 90, 0.5, 6); game.shake = Math.max(game.shake, 4); }
  if (!on && st.dance) { st.dance = null; rkRing(Q.x, Q.y, 20, 100, 0.3, 4, CH_SOUL, 0); }
  if (!on) return;
  const t = game.t - st.dance.t0, k = Math.min(1, t / 0.3, Q.ultBuff.t / 0.4);
  g.globalAlpha = 0.55 * k; g.fillStyle = '#05050a';   // remolino de vacío bajo él
  for (let arm = 0; arm < 4; arm++) { g.beginPath(); for (let i = 0; i <= 16; i++) { const s = i / 16, a = arm * TAU / 4 + s * 2.4 + t * 7, r = 20 + s * 90, w = (1 - s) * 9 + 1; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.strokeStyle = '#05050a'; g.lineWidth = 6; g.stroke(); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * k; g.drawImage(rkGlowSpr(CH_SOUL), x - 60, y - 60, 120, 120); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (game.t - st.dance.last > 0.16) { st.dance.last = game.t; const a = Math.random() * TAU; rkSparks(Q.x + Math.cos(a) * 60, Q.y + Math.sin(a) * 60, 2, 200, CH_SOUL, a + 1.6, 0.4); }
}

// ---------------------------------------------------------------- capas
function drawCabGround(cx, cy) { chSoulTrail(); for (const Q of players) { if (Q.dead || Q.c.id !== 'caballerito') continue; chDanceFx(Q, cx, cy); if (Q.chDive !== undefined) chDiveFx(Q, cx, cy); } }
function drawCabAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'chink') { g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = '#05050a'; g.beginPath(); g.arc(o.x - cx, o.y - cy - (o.z || 0), o.s, 0, TAU); g.fill(); }
    else if (o.k === 'chwisp' && o.Q) { const p = rkOut(f), x = o.sx + (o.Q.x - o.sx) * p - cx + Math.sin(o.t * 12 + o.ph) * 6, y = o.sy + (o.Q.y - o.sy) * p - cy - Math.sin(Math.PI * p) * 20; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(Math.PI * f); g.drawImage(rkGlowSpr(CH_SOUL), x - 8, y - 8, 16, 16); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'chtend') {   // zarcillo de vacío que se retuerce y se encoge
      const L = o.L * (f < 0.3 ? rkOut(f / 0.3) : 1 - (f - 0.3) / 0.7 * 0.6), x = o.x - cx, y = o.y - cy; g.globalAlpha = 0.85 * (1 - f); g.strokeStyle = '#05050a'; g.lineCap = 'round';
      g.beginPath(); for (let i = 0; i <= 8; i++) { const s = i / 8, w = Math.sin(s * 6 + o.t * 14 + o.ph) * 6 * s; g.lineTo(x + Math.cos(o.a) * L * s - Math.sin(o.a) * w, y + Math.sin(o.a) * L * s + Math.cos(o.a) * w); } g.lineWidth = o.w * (1 - f * 0.5); g.stroke();
    } else if (o.k === 'chvoidring') { const r = o.R * rkOut(f); g.globalAlpha = 0.8 * (1 - f); g.strokeStyle = '#05050a'; g.lineWidth = 12 * (1 - f) + 2; g.beginPath(); g.arc(o.x - cx, o.y - cy, r * 0.85, 0, TAU); g.stroke(); }
  }
  g.globalAlpha = 1;
}
