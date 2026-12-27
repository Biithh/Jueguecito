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
  for (const c of sh.cracks) for (let q = 0; q < 2; q++) { g.lineCap = 'round'; g.strokeStyle = q ? '#f4ecff' : `rgb(${JN_V})`; let p0 = [c[0][0] * 0.8, c[0][1] * 0.8]; c.forEach((p, k) => { g.lineWidth = (q ? 1.8 : 5) * (1 - k / c.length); g.globalAlpha = (q ? 0.9 : 0.4) * s; g.beginPath(); g.moveTo(p0[0] * R * s, p0[1] * R * s); g.lineTo(p[0] * R * s, p[1] * R * s); g.stroke(); p0 = p; }); }   // grietas que se afilan por el aire
  g.globalCompositeOperation = 'source-over';
  const low = OPT.fx === 'bajo', V = sh.pts.map((p, i) => { const w = 1 + Math.sin(t * 9 + i * 1.7) * 0.04; return [p[0] * R * s * w, p[1] * R * s * w]; }), I = V.map((p, i) => { const k = 0.76 + 0.07 * Math.sin(i * 2.3); return [p[0] * k, p[1] * k]; }), poli = Q => { g.beginPath(); for (const p of Q) g.lineTo(p[0], p[1]); g.closePath(); };
  poli(I); g.save(); g.clip(); g.globalAlpha = s; const gr = g.createRadialGradient(R * 0.05, -R * 0.08, 0, 0, 0, R * 0.9 * s); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.16, '#c9f4ff'); gr.addColorStop(0.42, '#38a9ee'); gr.addColorStop(0.75, '#3b2fb8'); gr.addColorStop(1, '#160a4a'); g.fillStyle = gr; g.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4);   // al otro lado: un túnel de luz que se hunde
  if (!low) { g.globalCompositeOperation = 'screen'; for (const [z, v, al, c] of [[1.5, 1.5, 0.75, '150,215,255'], [1.0, -2.4, 0.7, '214,170,255'], [0.55, 3.6, 0.9, '255,255,255']]) { const D = R * z * 1.25; g.save(); g.rotate(t * v); g.scale(0.8, 1); g.globalAlpha = al * s; g.drawImage(efEspiral(c, 5), -D, -D, D * 2, D * 2); g.restore(); }
    for (let i = 0; i < 16; i++) { const q = (t * 0.9 + srnd(i, 8501)) % 1, a = srnd(i, 8502) * TAU + q * 1.4, d = R * 0.95 * q * q; g.globalAlpha = q * s; g.fillStyle = '#ffffff'; const z = 0.6 + q * 1.5; g.beginPath(); g.arc(Math.cos(a) * d * 0.7, Math.sin(a) * d, z, 0, TAU); g.fill(); } }   // estrellas que pasan hacia fuera
  g.restore(); g.globalAlpha = s; g.lineJoin = 'round';
  for (let i = 0; i < V.length; i++) { const j = (i + 1) % V.length, l = Math.atan2(V[i][1] + V[j][1], V[i][0] + V[j][0]), k = Math.cos(l + 2.4); g.beginPath(); g.moveTo(V[i][0], V[i][1]); g.lineTo(V[j][0], V[j][1]); g.lineTo(I[j][0], I[j][1]); g.lineTo(I[i][0], I[i][1]); g.closePath(); g.fillStyle = k > 0.45 ? '#ffffff' : k > -0.1 ? '#d9c4ff' : k > -0.6 ? '#a77cf5' : '#6d3fd0'; g.fill(); }   // canto de cristal roto, con sus facetas
  poli(V); g.strokeStyle = '#2b1266'; g.lineWidth = 1.6; g.stroke(); poli(I); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1; g.stroke();
  g.globalCompositeOperation = 'lighter'; poli(V); g.strokeStyle = `rgb(${JN_V})`; g.lineWidth = 6; g.globalAlpha = 0.35 * s; g.stroke(); g.globalCompositeOperation = 'source-over';
  for (const c of sh.cubes) {   // cubitos de realidad rota que flotan y giran, con sus tres caras
    const ph = (t * c.sp + c.a) % 1, d = R * (c.d + ph * 0.5) * s, a = c.a + t * 0.3, z = c.s * 0.8, C = ph < 0.5 ? ['#e2fbff', '#67d6f7', '#2280c4'] : ['#f3e4ff', '#b98af7', '#6b35c9'];
    g.save(); g.translate(Math.cos(a) * d * 0.75, Math.sin(a) * d); g.rotate(c.rot + t * 0.8); g.globalAlpha = Math.sin(ph * Math.PI) * s; [[0, -z, z, -z / 2, 0, 0, -z, -z / 2], [-z, -z / 2, 0, 0, 0, z, -z, z / 2], [z, -z / 2, 0, 0, 0, z, z, z / 2]].forEach((q, k) => { g.fillStyle = C[k]; g.beginPath(); for (let i = 0; i < 8; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); g.fill(); }); g.restore();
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
