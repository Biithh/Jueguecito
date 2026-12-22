'use strict';
// =============================================================== Científico (Rick, Rick y Morty): pistola de portales
// Estética: el portal de la serie. Borde líquido verde lima que ondula, interior en espiral que gira hacia un centro
// casi blanco, salpicaduras de baba fluorescente y, en la ulti, una dimensión que se lo traga todo: brazos en espiral,
// escombros que caen girando hacia dentro y chispazos verdes. Solo visual (motor RFX y marcas KFX).

const CK_G = '132,204,22', CK_L = '190,242,100', CK_C = '74,222,128', CK_W = '247,254,231';
function ckCoreSpr() { return rkSpr('ckcore', 128, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(247,254,231,1)'); gr.addColorStop(0.3, 'rgba(190,242,100,.95)'); gr.addColorStop(0.75, 'rgba(101,163,13,.95)'); gr.addColorStop(1, 'rgba(54,83,20,.95)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); }); }
function ckBlob(g, x, y, R, t, n, amp) { g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = R * (1 + amp * Math.sin(a * 5 + t * 4) + amp * 0.6 * Math.sin(a * 3 - t * 6)); i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); }
function ckDrops(x, y, n, a0, spread, sp) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = a0 === undefined ? Math.random() * TAU : a0 + rand(-spread, spread), v = (sp || 200) * rand(0.4, 1.1); rfx({ k: 'ckdrop', x, y, z: 6, vz: rand(80, 200), g: 700, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.3, life: rand(0.5, 0.9), s: rand(1.5, 3.2) }); } }

// ---------------------------------------------------------------- el portal (habilidad y ulti)
function drawRickPortal(z, x, y) {
  const g = ctx, t = z.t, close = z.life - t, big = !!z.big;
  if (!z._ck) { z._ck = 1; rkGlow(z.x, z.y, z.r * 1.6, 0.3, CK_L); rkRing(z.x, z.y, 6, z.r * 1.5, 0.4, 6, CK_L, 6); ckDrops(z.x, z.y, big ? 18 : 10, undefined, 0, big ? 320 : 220); game.shake = Math.max(game.shake, big ? 10 : 3); if (big) addText(z.x, z.y - z.r - 30, '¡Wubba lubba dub dub!', '#bef264', 18, true, 1.4); }
  if (close < 0.25 && z._ck === 1) { z._ck = 2; rkGlow(z.x, z.y, z.r * 1.4, 0.25, CK_W); ckDrops(z.x, z.y, 8, undefined, 0, 180); rkRing(z.x, z.y, z.r, 4, 0.25, 4, CK_L, 0); }
  const open = rkBack(Math.min(1, t / 0.35)), shut = close < 0.25 ? Math.max(0, close / 0.25) : 1, R = z.r * open * (shut < 1 ? shut * shut : 1);
  if (R < 1) return;
  const spin = t * (big ? 2.2 : 3.5) + (1 - shut) * 8;
  if (big) ckDimFx(z, x, y, R);
  if (efPortal(g, x, y, R, t, spin, big)) { if (Math.random() < (big ? 0.5 : 0.25)) { const a = Math.random() * TAU; ckDrops(z.x + Math.cos(a) * R, z.y + Math.sin(a) * R, 1, a, 0.3, 90); } return; }   // 150-efectos.js; lo de abajo, solo mientras carga la hoja
  // sombra y halo en el suelo
  g.globalAlpha = 0.45; g.fillStyle = '#052e16'; ckBlob(g, x + 4, y + 6, R * 1.08, t, 32, 0.04); g.fill();
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.drawImage(rkGlowSpr(CK_G), x - R * 1.9, y - R * 1.9, R * 3.8, R * 3.8); g.globalCompositeOperation = 'source-over';
  // cuerpo: borde líquido verde oscuro → interior con degradado pre-dibujado
  g.globalAlpha = 1; g.fillStyle = '#3f6212'; ckBlob(g, x, y, R * 1.06, t, 36, 0.045); g.fill();
  g.save(); ckBlob(g, x, y, R * 0.97, t + 1, 36, 0.035); g.clip(); g.drawImage(ckCoreSpr(), x - R, y - R, R * 2, R * 2);
  // brazos en espiral que giran hacia el centro
  const arms = big ? 6 : 4; g.lineCap = 'round';
  for (let k = 0; k < arms; k++) {
    g.strokeStyle = k % 2 ? `rgba(${CK_W},.75)` : 'rgba(77,124,15,.8)'; g.lineWidth = Math.max(1.5, R * 0.07); g.beginPath();
    for (let i = 0; i <= 16; i++) { const f = i / 16, a = spin + k * TAU / arms + f * 3.2, r = R * (1 - f) * 0.95; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    g.stroke();
  }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85 + 0.15 * Math.sin(t * 9); g.drawImage(rkGlowSpr(CK_W), x - R * 0.55, y - R * 0.55, R * 1.1, R * 1.1); g.globalCompositeOperation = 'source-over';
  g.restore();
  // filo brillante que ondula
  g.globalAlpha = 1; g.strokeStyle = `rgb(${CK_L})`; g.lineWidth = 3; ckBlob(g, x, y, R, t, 36, 0.04); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2; ckBlob(g, x, y, R * 0.9, -t, 30, 0.03); g.stroke();
  // goteo y burbujas por el borde
  if (Math.random() < (big ? 0.5 : 0.25)) { const a = Math.random() * TAU; ckDrops(z.x + Math.cos(a) * R, z.y + Math.sin(a) * R, 1, a, 0.3, 90); }
}
function ckDimFx(z, x, y, R) {   // la dimensión verde: escombros que caen en espiral, ondas que se encogen y chispazos
  const g = ctx, t = z.t, P2 = z.pull || 520, k = Math.min(1, t * 2, (z.life - t) * 2);
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.6 * k; { const D = R * 3.1, q = g.createRadialGradient(x, y, R * 0.8, x, y, D); q.addColorStop(0, 'rgb(26,46,5)'); q.addColorStop(0.55, 'rgba(34,58,8,.85)'); q.addColorStop(1, 'rgba(60,90,20,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, D, 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over';   // el suelo se oscurece alrededor
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt';   // remolino exterior: brazos largos que arrastran hacia dentro
  for (let a2 = 0; a2 < 7; a2++) { const n = OPT.fx === 'bajo' ? 10 : 22; g.strokeStyle = a2 % 2 ? `rgb(${CK_L})` : `rgb(${CK_C})`; let px, py; for (let i = 0; i <= n; i++) { const f = i / n, a = -t * 1.6 + a2 * TAU / 7 + f * 2.9, r = R * (3 - f * 2) * (1 + 0.03 * Math.sin(f * 9 + a2 * 2 + t * 3)), X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (i) for (const [w, o] of [[3.2, 0.13], [1, 0.5]]) { g.globalAlpha = k * o * f * f; g.lineWidth = (1 + 7 * f * (0.6 + 0.4 * (a2 % 3))) * w; g.beginPath(); g.moveTo(px, py); g.lineTo(X, Y); g.stroke(); } px = X; py = Y; } }   // nacen finos y tenues fuera y engordan al caer
  g.globalCompositeOperation = 'source-over';
  for (let n = 0; n < 2; n++) if (Math.random() < 0.7) { const a = Math.random() * TAU, d = rand(R * 1.6, Math.min(P2, 380)); rfx({ k: 'ckdebris', cx0: z.x, cy0: z.y, a, d, life: rand(0.8, 1.3), d0: d, rot: Math.random() * TAU, s: rand(5, 10), col: Math.random() < 0.5 ? '#57534e' : '#3f6212' }); }
  for (let i = 0; i < 3; i++) { const f = 1 - ((t * 0.7 + i / 3) % 1), r = R * 1.2 + (P2 - R * 1.2) * f; g.globalAlpha = 0.25 * (1 - f) * Math.min(1, t * 2, (z.life - t) * 2); g.strokeStyle = `rgb(${CK_L})`; g.lineWidth = 2; g.setLineDash([10, 14]); g.lineDashOffset = t * 80; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
  g.setLineDash([]); g.globalAlpha = 1;
  if (Math.random() < 0.15) { const a = Math.random() * TAU; rkBolt(z.x + Math.cos(a) * R, z.y + Math.sin(a) * R, z.x + Math.cos(a + rand(-0.4, 0.4)) * R * 1.8, z.y + Math.sin(a + rand(-0.4, 0.4)) * R * 1.8, 0.15, CK_L); }
}
function ckWarp(z, ox, oy, e) {   // un mob entra en el portal (se encoge girando) y sale por otro lejos
  rfx({ k: 'ckswirl', x: ox, y: oy, tx: z.x, ty: z.y, life: 0.35, r: e.r, col: e.color || '#ef4444' });
  rfx({ k: 'ckexit', x: e.x, y: e.y, life: 0.6, r: e.r * 1.6 });
}

// ---------------------------------------------------------------- disparo de baba fluorescente
function drawCkGoo(b, x, y, a) {
  const g = ctx, t = game.t, w = 1 + 0.15 * Math.sin(t * 30 + b.x * 0.1), r = b.r;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.save(); g.translate(x, y); g.rotate(a); g.drawImage(rkGlowSpr(CK_G), -r * 5, -r * 2, r * 6, r * 4); g.restore(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = '#365314'; g.beginPath(); g.ellipse(-r * 0.4, 1.5, r * 1.5 * w, r * 0.95 / w, 0, 0, TAU); g.fill();
  g.fillStyle = '#84cc16'; g.beginPath(); g.ellipse(-r * 0.3, 0, r * 1.45 * w, r * 0.9 / w, 0, 0, TAU); g.fill();
  g.fillStyle = '#bef264'; g.beginPath(); g.ellipse(0, -r * 0.1, r * 0.8, r * 0.5, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(r * 0.2, -r * 0.35, r * 0.25, 0, TAU); g.fill();
  g.restore();
  if (Math.random() < 0.3) rfx({ k: 'ckdrop', x: b.x, y: b.y, z: 4, vz: 0, g: 300, vx: 0, vy: 0, life: 0.4, s: rand(1.2, 2) });
}
function ckGooHit(b, e) {   // ¡splash! mancha en el suelo, gotas y aro
  const a = Math.atan2(b.vy, b.vx);
  rkGlow(e.x, e.y, 36, 0.15, CK_L); rkRing(e.x, e.y, 3, e.r + 12, 0.22, 3, CK_L, 3); ckDrops(e.x, e.y, 5, a, 0.9, 180);
  kfx({ k: 'ckstain', x: e.x + Math.cos(a) * e.r, y: e.y + Math.sin(a) * e.r, r: rand(7, 12), life: 2.5, seed: Math.random() * 100, a });
}
function ckRocketHit(b, e) { rkGlow(e.x, e.y, 70, 0.25, CK_L); rkRing(e.x, e.y, 8, 80, 0.35, 6, CK_L, 4); ckDrops(e.x, e.y, 10, undefined, 0, 260); kfx({ k: 'ckstain', x: e.x, y: e.y, r: 22, life: 3, seed: Math.random() * 100, a: 0 }); }

// ---------------------------------------------------------------- capas
function drawCkGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) if (o.k === 'ckstain') {   // charco de baba que se va secando
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy, k = Math.min(1, o.t / 0.12) * (1 - f * f);
    g.globalAlpha = 0.55 * k; g.fillStyle = '#4d7c0f'; ckBlob(g, x, y, o.r, o.seed, 14, 0.18); g.fill();
    g.globalAlpha = 0.6 * k; g.fillStyle = '#a3e635'; ckBlob(g, x - 1, y - 1, o.r * 0.55, o.seed + 2, 10, 0.2); g.fill();
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 * k; g.drawImage(rkGlowSpr(CK_G), x - o.r * 1.5, y - o.r * 1.5, o.r * 3, o.r * 3); g.globalCompositeOperation = 'source-over';
  }
  g.globalAlpha = 1;
}
function drawCkAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.k.charCodeAt(0) !== 99 || o.k.charCodeAt(1) !== 107) continue;   // solo las 'ck…'
    const f = o.t / o.life;
    if (o.k === 'ckdrop') { const x = o.x - cx, y = o.y - cy - o.z; g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = '#a3e635'; g.beginPath(); g.arc(x, y, o.s, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - o.s * 0.3, y - o.s * 0.3, o.s * 0.35, 0, TAU); g.fill(); }
    else if (o.k === 'ckswirl') {   // el mob se encoge girando hacia el centro del portal
      const p = rkOut(f), x = o.x + (o.tx - o.x) * p - cx, y = o.y + (o.ty - o.y) * p - cy, s = o.r * (1 - f), a = f * 12;
      g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = 1 - f * 0.5; g.fillStyle = o.col; g.beginPath(); g.ellipse(0, 0, s * 1.2, s * 0.6, 0, 0, TAU); g.fill(); g.strokeStyle = `rgb(${CK_L})`; g.lineWidth = 2; g.stroke(); g.restore();
    } else if (o.k === 'ckexit') {   // portal pequeño por donde sale el mob, que se cierra solo
      const x = o.x - cx, y = o.y - cy, R = o.r * (f < 0.3 ? rkBack(f / 0.3) : 1 - (f - 0.3) / 0.7);
      if (R > 1) { g.fillStyle = '#3f6212'; ckBlob(g, x, y, R * 1.08, o.t * 3, 20, 0.06); g.fill(); g.drawImage(ckCoreSpr(), x - R, y - R, R * 2, R * 2); g.strokeStyle = `rgb(${CK_L})`; g.lineWidth = 2; ckBlob(g, x, y, R, o.t * 3, 20, 0.06); g.stroke(); }
    } else if (o.k === 'ckdebris') {   // escombro que cae en espiral hacia la dimensión
      const p = f * f, d = o.d0 * (1 - p), a = o.a + p * 3, x = o.cx0 + Math.cos(a) * d - cx, y = o.cy0 + Math.sin(a) * d - cy;
      g.save(); g.translate(x, y); g.rotate(o.rot + f * 10); g.globalAlpha = Math.min(1, f * 5, (1 - f) * 4); const s = o.s * (1 - p * 0.7); g.fillStyle = o.col; g.fillRect(-s, -s * 0.7, s * 2, s * 1.4); g.strokeStyle = `rgba(${CK_L},.7)`; g.lineWidth = 1; g.strokeRect(-s, -s * 0.7, s * 2, s * 1.4); g.restore();
    }
  }
  g.globalAlpha = 1;
}
