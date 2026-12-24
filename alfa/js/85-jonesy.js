'use strict';
// =============================================================== Recluta → Jonesy (Fortnite): ficha y grieta de la ulti
// Jonesy: pelo castaño corto, barba de pocos días, camiseta verde oliva con chaleco de correas y el SCAR dorado
// legendario. Grieta: como las de Fortnite, un desgarrón en el aire con bordes irregulares de cristal roto, el centro
// blanco azulado muy brillante, borde morado, grietas que se extienden, cubitos que flotan y chispazos; el personaje
// sale de dentro con un destello y la grieta se cierra. Solo visual.

const JN_V = '168,85,247', JN_C = '125,211,252', JN_W = '255,255,255';

function jnRiftShape(seed, n) {   // contorno irregular (se calcula una vez por grieta)
  let sd = Math.floor(seed * 9999) + 1; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
  const pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, r = (i % 2 ? 0.55 : 0.85) + rnd() * 0.3; pts.push([Math.cos(a) * r * 0.62, Math.sin(a) * r]); }
  const cracks = []; for (let i = 0; i < 7; i++) { const a = rnd() * TAU, segs = []; let r = 0.8, ang = a; for (let k = 0; k < 4; k++) { r += 0.18 + rnd() * 0.2; ang += (rnd() - 0.5) * 0.7; segs.push([Math.cos(ang) * r * 0.75, Math.sin(ang) * r]); } cracks.push(segs); }
  const cubes = []; for (let i = 0; i < 12; i++) cubes.push({ a: rnd() * TAU, d: 0.6 + rnd() * 0.9, s: 2 + rnd() * 4, sp: 0.4 + rnd() * 0.8, rot: rnd() * TAU });
  return { pts, cracks, cubes };
}
function jnDrawRift(m, x, y, f) {
  const g = ctx, R = m.r * 1.15, t = game.t, sh = m._jn || (m._jn = jnRiftShape(m.seed || 0.37, 16));
  const open = rkOut(Math.min(1, f / 0.28)), close = f > 0.78 ? Math.max(0, 1 - (f - 0.78) / 0.22) : 1, s = open * close;
  if (s <= 0.01) return;
  g.save(); g.translate(x, y); g.rotate(0.35);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.7 * s; g.drawImage(rkGlowSpr(JN_V), -R * 2.2, -R * 2.2, R * 4.4, R * 4.4);   // resplandor morado
  g.globalAlpha = 0.85 * s; g.strokeStyle = `rgb(${JN_V})`; g.lineWidth = 1.6; g.lineCap = 'round';
  for (const c of sh.cracks) { g.beginPath(); g.moveTo(c[0][0] * R * 0.8 * s, c[0][1] * R * 0.8 * s); for (const p of c) g.lineTo(p[0] * R * s, p[1] * R * s); g.stroke(); }   // grietas que se extienden por el aire
  g.globalCompositeOperation = 'source-over';
  g.beginPath(); sh.pts.forEach((p, i) => { const w = 1 + Math.sin(t * 9 + i * 1.7) * 0.04; i ? g.lineTo(p[0] * R * s * w, p[1] * R * s * w) : g.moveTo(p[0] * R * s * w, p[1] * R * s * w); }); g.closePath();
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, R * s); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, '#e0f2fe'); gr.addColorStop(0.7, '#7dd3fc'); gr.addColorStop(1, '#7c3aed');
  g.fillStyle = gr; g.globalAlpha = s; g.fill();   // interior de luz
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#f5f3ff'; g.lineWidth = 2.5; g.stroke(); g.strokeStyle = `rgb(${JN_V})`; g.lineWidth = 6; g.globalAlpha = 0.6 * s; g.stroke();   // borde
  for (const c of sh.cubes) {   // cubitos de realidad rota que flotan y giran
    const ph = (t * c.sp + c.a) % 1, d = R * (c.d + ph * 0.5) * s, a = c.a + t * 0.3, cxp = Math.cos(a) * d * 0.75, cyp = Math.sin(a) * d;
    g.save(); g.translate(cxp, cyp); g.rotate(c.rot + t * 2); g.globalAlpha = Math.sin(ph * Math.PI) * s; g.fillStyle = ph < 0.5 ? `rgb(${JN_C})` : `rgb(${JN_V})`; g.fillRect(-c.s / 2, -c.s / 2, c.s, c.s); g.strokeStyle = '#fff'; g.lineWidth = 0.8; g.strokeRect(-c.s / 2, -c.s / 2, c.s, c.s); g.restore();
  }
  for (let i = 0; i < 8; i++) { const p = (t * 1.6 + i / 8) % 1, a = i * 0.79 + 0.4, d = R * 1.8 * (1 - p); g.globalAlpha = p * 0.8 * s; g.fillStyle = '#e9d5ff'; g.fillRect(Math.cos(a) * d * 0.75 - 1, Math.sin(a) * d - 1, 2, 2); }   // el aire se mete dentro
  g.restore();
  if (Math.random() < 0.12 * s) { const a = Math.random() * TAU; rkBolt(m.x + Math.cos(a) * R * 0.5, m.y + Math.sin(a) * R * 0.6, m.x + Math.cos(a) * R * 1.4, m.y + Math.sin(a) * R * 1.5, 0.12, JN_C); }
  if (!m._jnOut && f > 0.33) { m._jnOut = 1; rkGlow(m.x, m.y, R * 2.2, 0.35, JN_C); rkRing(m.x, m.y, R * 0.5, R * 2.2, 0.45, 6, JN_V, 0); rkSparks(m.x, m.y, 10, 300, JN_C); game.shake = Math.max(game.shake, 6); }   // sale el personaje
}

// ---------------------------------------------------------------- ficha
HEROES.recluta = { head: SKIN.claro, suit: '#5b6b35', line: '#2a3318', fist: SKIN.claro,
  back(g) {},
  weapon(g) {
    const r = g.r, b = g.rc * 4;
    if (HAND_BUSY !== 2) for (const s of [-1, 1]) { ctx.strokeStyle = '#4a3423'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(r * 0.35, s * r * 0.75); ctx.lineTo(-r * 0.75, s * r * 0.6); ctx.stroke(); }   // correas del chaleco
    const gg = ctx.createLinearGradient(0, -2, 0, 9); gg.addColorStop(0, '#fde68a'); gg.addColorStop(0.5, '#d4a017'); gg.addColorStop(1, '#8a6410');
    if (!hArma('fusil', 22 - b, 5, 42)) { hrect(4 - b, 2, 34, 7, gg, '#5c420a', 1.2, 2); hrect(2 - b, 1.5, 9, 8, '#b8860b', '#5c420a', 1); hrect(18 - b, 9, 5, 7, '#8a6410'); hrect(14 - b, -1.5, 10, 3.5, '#3f2d07'); hcirc(19 - b, 0, 1.8, '#7dd3fc');   // SCAR dorado legendario
    hrect(30 - b, 3.5, 8, 2, '#fef3c7'); }
    hhand(8 - b, 9, SKIN.claro, '#8a6040'); hhand(26 - b, 7, SKIN.claro, '#8a6040');
  },
  top(g) {
    const r = g.r;
    hair(r, '#5a3a22', 0.85, '#2e1d10');   // pelo castaño corto
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1; for (const k of [-0.35, 0, 0.35]) { ctx.beginPath(); ctx.moveTo(r * 0.3, k * r); ctx.quadraticCurveTo(-r * 0.2, k * r * 1.2, -r * 0.7, k * r * 0.8); ctx.stroke(); }
    ctx.globalAlpha = 0.45; ctx.strokeStyle = '#6b4a30'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(r * 0.05, 0, r * 0.88, -0.75, 0.75); ctx.stroke(); ctx.globalAlpha = 1;   // barba de pocos días
  },
  face(g) { heyes(g.r, g.o, '#2b1b0e', 1.8, 0.62, 0.3); } };
