'use strict';
// =============================================================== Proyector (Naoya, Jujutsu Kaisen): técnica de proyección de 24 fotogramas
// Estética: película de cine. Fotogramas de celuloide con perforaciones, cristal cian que congela, imágenes
// residuales a saltos (24 por segundo), destellos dorados del pelo rubio. Solo visual (motor RFX y marcas KFX).

const PJ_CY = '125,211,252', PJ_GOLD = '251,191,36';
function pjPanel(g, x, y, w, h, rot, al, cracks) {   // fotograma de película: borde de celuloide con perforaciones y cristal
  const im = OPT.fx !== 'bajo' && artGet('fx-cine');
  if (im) {   // fotograma modelado (arte/enseres.py): la ventana lleva un cristal frío con un reflejo que la cruza y, al romperse, grietas finas
    const K = (im.naturalWidth || im.width) / 512, L = w * 0.68, H = h * 0.86, u = (game.t * 0.55 + x * 0.003 + 9) % 1.6; g.save(); g.translate(x, y); g.rotate(rot);
    g.globalAlpha = al * 0.32; g.drawImage(cdSoft('8,8,20'), -w * 0.72 + 6, -h * 0.68 + 9, w * 1.44, h * 1.36); g.globalAlpha = al;
    const gl = g.createLinearGradient(-L / 2, -H / 2, L / 2, H / 2); gl.addColorStop(0, 'rgba(190,232,255,.42)'); gl.addColorStop(0.5, 'rgba(96,180,226,.16)'); gl.addColorStop(1, 'rgba(12,74,110,.4)'); g.fillStyle = gl; g.fillRect(-L / 2, -H / 2, L, H);
    g.save(); g.beginPath(); g.rect(-L / 2, -H / 2, L, H); g.clip(); g.globalCompositeOperation = 'lighter'; const X = -L + u * L * 1.6; for (const [d, b, o] of [[0, 0.2, 0.2], [L * 0.3, 0.07, 0.3]]) { g.globalAlpha = al * o; g.fillStyle = '#d8f2ff'; g.beginPath(); g.moveTo(X + d, H / 2); g.lineTo(X + d + L * b, H / 2); g.lineTo(X + d + L * (b + 0.5), -H / 2); g.lineTo(X + d + L * 0.5, -H / 2); g.closePath(); g.fill(); }
    g.globalCompositeOperation = 'source-over'; if (cracks) { g.fillStyle = '#f2fbff'; g.globalAlpha = al * 0.85; for (let i = 0; i < cracks * 3; i++) { const a = i * 2.1 + 0.5, q = 0.5 + 0.5 * srnd(i, 3301); g.fill(efTrazo(efQuiebra([[0, 0], [Math.cos(a) * L * 0.3 * q, Math.sin(a) * H * 0.26 * q], [Math.cos(a + 0.3) * L * 0.75 * q, Math.sin(a + 0.3) * H * 0.7 * q]], i), 2.2, i)); } } g.restore();
    g.globalAlpha = al; g.drawImage(im, 2 * K, 66 * K, 156 * K, 188 * K, -w * 0.54, -h * 0.515, w * 1.08, h * 1.03); g.restore(); g.globalAlpha = 1; return;
  }
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = al;
  g.fillStyle = 'rgba(15,23,42,.85)'; g.fillRect(-w / 2 - 7, -h / 2 - 3, w + 14, h + 6);   // tira oscura
  g.fillStyle = '#e2e8f0'; for (const sx of [-w / 2 - 4.5, w / 2 + 1.5]) for (let i = 0; i < 4; i++) g.fillRect(sx, -h / 2 + 2 + i * (h - 4) / 4, 3, (h - 4) / 4 - 3);   // perforaciones
  const gl = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); gl.addColorStop(0, 'rgba(224,242,254,.55)'); gl.addColorStop(0.5, 'rgba(125,211,252,.22)'); gl.addColorStop(1, 'rgba(14,116,144,.45)');
  g.fillStyle = gl; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = `rgb(${PJ_CY})`; g.lineWidth = 2; g.strokeRect(-w / 2, -h / 2, w, h);
  g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(-w / 2 + w * 0.35, -h / 2); g.lineTo(-w / 2, -h / 2 + h * 0.35); g.closePath(); g.fill();   // brillo
  if (cracks) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < cracks; i++) { const a = i * 2.1 + 0.5; g.moveTo(0, 0); g.lineTo(Math.cos(a) * w * 0.25, Math.sin(a) * h * 0.2); g.lineTo(Math.cos(a + 0.3) * w * 0.48, Math.sin(a + 0.3) * h * 0.45); } g.stroke(); }
  g.restore(); g.globalAlpha = 1;
}
function pjCinta(g, pts, w, al, off) {   // tira de película modelada que sigue una línea y se retuerce un poco al vuelo
  const im = OPT.fx !== 'bajo' && artGet('fx-cine'); if (!im) return false; const K = (im.naturalWidth || im.width) / 512, P = efCurva(pts, 9), z = w / 60; let s = ((off % 256) + 256) % 256;
  for (let i = 0; i < P.length - 1; i++) { const [x, y] = P[i], dx = P[i + 1][0] - x, dy = P[i + 1][1] - y, l = Math.hypot(dx, dy); if (l < 0.01) continue; const tw = 0.86 + 0.14 * Math.cos(i * 0.35 + off * 0.03); g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, dx)); g.globalAlpha = al; g.drawImage(im, s * K, 2 * K, (l / z + 1) * K, 60 * K, 0, -w * tw / 2, l + z + 0.4, w * tw); if (tw < 0.8) { g.globalAlpha = al * (0.8 - tw) * 3; g.fillStyle = '#e6f4ff'; g.fillRect(0, -w * tw * 0.3, l + 0.5, w * tw * 0.2); } g.restore(); s = (s + l / z) % 256; }
  return true;
}
function pjBobina(g, x, y, r, rot, al) { const im = artGet('fx-cine'); if (!im) return; const K = (im.naturalWidth || im.width) / 512; g.save(); g.globalAlpha = al * 0.4; g.drawImage(cdSoft('8,8,20'), x - r * 1.1 + 5, y - r * 1.05 + 8, r * 2.3, r * 2.3); g.translate(x, y); g.rotate(rot); g.globalAlpha = al; g.drawImage(im, 174 * K, 84 * K, 152 * K, 152 * K, -r, -r, r * 2, r * 2); g.restore(); }
function pjShards(x, y, n) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rand(120, 300); rfx({ k: 'pjshard', x, y, z: 10, vz: rand(150, 330), g: 900, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.4, life: rand(0.6, 1.0), rot: Math.random() * TAU, vr: rand(-14, 14), s: rand(4, 9), film: i % 4 === 0 }); } }

// ---------------------------------------------------------------- golpes: cada golpe «saca una foto»
function pjHitFx(hits) {
  for (const e of hits) { if (!e) continue; rfx({ k: 'pjsnap', x: e.x, y: e.y, life: 0.16, r: e.r }); rkSparks(e.x, e.y, 3, 240, PJ_GOLD, P.angle, 0.6); }
}
function pjShatter(e) {   // el fotograma se rompe: destello, cristales, trozos de película y onda
  rkGlow(e.x, e.y, 70, 0.2, '255,255,255'); rkGlow(e.x, e.y, 50, 0.3, PJ_CY); rkRing(e.x, e.y, e.r, e.r + 50, 0.3, 5, PJ_CY, 0); pjShards(e.x, e.y, 14); game.shake = Math.max(game.shake, 4);
}
// enemigo congelado en un fotograma (sustituye al cristal plano)
function pjFramed(e, x, y, r) {
  const k = Math.min(1, (0.5 - Math.min(0.5, e.frameT)) / 0.08 + 0.001), sc = rkBack(Math.min(1, k)), w = r * 2.7 * sc, h = r * 3.1 * sc, shake = e.frameT < 0.12 ? rand(-1.5, 1.5) : 0;
  pjPanel(ctx, x + shake, y + shake, w, h, 0, 0.95, e.frameT < 0.2 ? 3 : 1);
}
function pjPips(e, x, y, r) {   // cuántos golpes lleva (al tercero se congela)
  const n = (e.frames || 0) % 3; if (!n || e.frameT > 0) return; const g = ctx;
  for (let i = 0; i < 3; i++) { const px = x - 9 + i * 9, py = y + r + 9; g.fillStyle = i < n ? `rgb(${PJ_CY})` : 'rgba(15,23,42,.7)'; g.strokeStyle = '#0f172a'; g.lineWidth = 1; g.fillRect(px - 3, py - 4, 6, 8); g.strokeRect(px - 3, py - 4, 6, 8); }
}

// ---------------------------------------------------------------- proyección: tira de película del recorrido y saltos a 24 fps
function drawPframe(z, cx, cy) {
  const k = z.plan ? Math.min(1, z.t / 0.12) : Math.max(0, 1 - z.t / Math.max(0.05, z.life));
  pjPanel(ctx, z.x - cx, z.y - cy, z.r * 1.7 * rkBack(Math.min(1, z.t / 0.15)), z.r * 2.1 * rkBack(Math.min(1, z.t / 0.15)), (z.a || 0) + Math.PI / 2, 0.75 * k, 0);
}
function pjRunFx(Q, cx, cy) {
  const st = Q._pj || (Q._pj = {});
  if (Q.projPlan) {   // planeando: tira de película que une los fotogramas
    const pts = Q.projPlan.pts || [{ x: Q.x, y: Q.y }, ...zones.filter(z => z.type === 'pframe' && z.plan && (z.o === Q || !z.o)).sort((a, b) => b.t - a.t)], g = ctx; if (pts.length > 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = 'rgb(255,176,72)'; for (const [w, o] of [[52, 0.1], [38, 0.16]]) { g.lineWidth = w; g.globalAlpha = o * (0.8 + 0.2 * Math.sin(game.t * 38)); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x - cx, p.y - cy) : g.moveTo(p.x - cx, p.y - cy)); g.stroke(); } g.restore(); }   // luz cálida del proyector que atraviesa la cinta y tiembla
    if (pts.length > 1 && pjCinta(g, pts.map(p => [p.x - cx, p.y - cy]), 32, 0.96, -game.t * 210)) pjBobina(g, pts[0].x - cx, pts[0].y - cy, 23, -game.t * 5, 1); else if (pts.length > 1) { g.strokeStyle = 'rgba(15,23,42,.7)'; g.lineWidth = 14; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x - cx, p.y - cy) : g.moveTo(p.x - cx, p.y - cy)); g.stroke(); g.strokeStyle = 'rgba(226,232,240,.8)'; g.lineWidth = 2; g.setLineDash([4, 6]); g.lineDashOffset = -game.t * 60; g.stroke(); g.setLineDash([]); }
  }
  if (Q.projRun) {
    if (!st.run) { st.run = true; st.n = 0; rkGlow(Q.x, Q.y, 60, 0.2, PJ_GOLD); rfx({ k: 'pjshutter', x: Q.x, y: Q.y, life: 0.3, r: 34, open: true }); }
    if (game.t - (st.last || 0) > 1 / 24) { st.last = game.t; st.n = (st.n || 0) % 24 + 1; rfx({ k: 'pjghost', x: Q.x, y: Q.y, life: 0.45, a: Q.angle, r: Q.r, c: Q.c, n: st.n }); if (st.n % 3 === 0) rfx({ k: 'pjlines', x: Q.x, y: Q.y, life: 0.25, a: Math.atan2(Q.y - (st.py || Q.y), Q.x - (st.px || Q.x)) }); st.px = Q.x; st.py = Q.y; }
    for (const e of enemies) { if (e.dead || e._pjR === Q.projRun) continue; if ((e.x - Q.x) ** 2 + (e.y - Q.y) ** 2 < (Q.r + e.r + 12) ** 2) { e._pjR = Q.projRun; rfx({ k: 'pjsnap', x: e.x, y: e.y, life: 0.2, r: e.r }); rkSparks(e.x, e.y, 4, 260, PJ_GOLD); } }
  } else if (st.run) { st.run = false; rkRing(Q.x, Q.y, 10, 90, 0.35, 5, PJ_GOLD, 0); rkGlow(Q.x, Q.y, 80, 0.2, '255,255,255'); kjDust(Q.x, Q.y, 18, 0.5); rfx({ k: 'pjshutter', x: Q.x, y: Q.y, life: 0.4, r: 46 }); game.shake = Math.max(game.shake, 4); for (const e of enemies) if (!e.dead && e._pjR && (e.x - Q.x) ** 2 + (e.y - Q.y) ** 2 < 300 * 300 && e._pjE !== e._pjR) { e._pjE = e._pjR; rfx({ k: 'pjsnap', x: e.x, y: e.y, life: 0.3, r: e.r }); rkSparks(e.x, e.y, 5, 260, PJ_CY); } }
}

// ---------------------------------------------------------------- fotograma lanzado (C): un panel gigante que cae y atrapa
function drawPjBig(z, cx, cy) {
  const x = z.x - cx, y = z.y - cy, R = z.r, t = z.t, endT = z.life - t;
  if (!z._pj) { z._pj = 1; rkRing(z.x, z.y, 10, R * 1.2, 0.35, 6, PJ_CY, 0); rkGlow(z.x, z.y, R, 0.25, PJ_CY); game.shake = Math.max(game.shake, 4); }
  if (endT < 0.15 && z._pj === 1) { z._pj = 2; pjShards(z.x, z.y, 18); rkGlow(z.x, z.y, R, 0.25, '255,255,255'); }
  if (endT < 0.12) return;
  const drop = Math.min(1, t / 0.18), zf = (1 - drop) * 140, rot = (1 - drop) * 0.6 + Math.sin(t * 2) * 0.02;
  ctx.globalAlpha = 0.35 * drop; ctx.fillStyle = '#000'; ctx.fillRect(x - R * 0.8 + 8, y - R * 0.9 + 10, R * 1.6, R * 1.8); ctx.globalAlpha = 1;
  pjPanel(ctx, x, y - zf, R * 1.6, R * 1.8, rot, Math.min(1, endT / 0.3), endT < 0.6 ? 4 : 0);
}

// ---------------------------------------------------------------- dominio: tira de película que gira por el borde y contador de fotogramas
let pjAroC = null;
function pjAro(g, x, y, R, rot) {   // la cinta cerrada en círculo se compone una vez y luego solo gira
  if (!pjAroC) { if (!artGet('fx-cine')) return false; const c = document.createElement('canvas'); c.width = c.height = 768; const P = []; for (let i = 0; i <= 40; i++) P.push([384 + Math.cos(i / 40 * TAU) * 361, 384 + Math.sin(i / 40 * TAU) * 361]); if (!pjCinta(c.getContext('2d'), P, 40, 1, 0)) return false; pjAroC = c; }
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = 1; g.drawImage(pjAroC, -R - 1, -R - 1, R * 2 + 2, R * 2 + 2); g.restore(); return true;
}
function pjDomainFx(z, cx, cy) {
  if (z.r < 40) return; const g = ctx, x = z.x - cx, y = z.y - cy, R = z.r, n = Math.max(12, Math.floor(R / 24)), rot = game.t * 0.25;
  const mod = OPT.fx !== 'bajo' && pjAro(g, x, y, R, rot);
  if (mod) for (let i = 0; i < 4; i++) { const a = 0.385 + i * TAU / 4; pjBobina(g, x + Math.cos(a) * (R - 14), y + Math.sin(a) * (R - 14), Math.min(34, R * 0.16), game.t * (i % 2 ? 2.4 : -2.4), 1); }   // cuatro bobinas mueven la cinta del borde
  else {
  g.strokeStyle = 'rgba(15,23,42,.85)'; g.lineWidth = 22; efCirc(g, x, y, R - 12);
  g.fillStyle = '#e2e8f0'; for (let i = 0; i < n * 2; i++) { const a = rot + i * TAU / (n * 2); for (const d of [R - 20, R - 4]) { g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.rotate(a); g.fillRect(-1.5, -3, 3, 6); g.restore(); } }
  g.strokeStyle = `rgba(${PJ_CY},.7)`; g.lineWidth = 1.5; for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; g.beginPath(); g.moveTo(x + Math.cos(a) * (R - 18), y + Math.sin(a) * (R - 18)); g.lineTo(x + Math.cos(a) * (R - 6), y + Math.sin(a) * (R - 6)); g.stroke(); }
  }
  g.save(); g.beginPath(); g.arc(x, y, R - 24, 0, TAU); g.clip();
  const tick = Math.floor(game.t * 24), rnd = i => { const v = Math.sin(tick * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
  g.globalAlpha = 0.06 + 0.05 * rnd(99); g.fillStyle = '#fde68a'; g.fillRect(x - R, y - R, R * 2, R * 2);   // parpadeo del proyector, cálido
  g.globalAlpha = 0.5; g.strokeStyle = 'rgba(226,232,240,.55)'; g.lineWidth = 1; for (let i = 0; i < 3; i++) if (rnd(i) < 0.7) { const sx = x - R + rnd(i + 10) * R * 2; g.beginPath(); g.moveTo(sx, y - R); g.lineTo(sx + (rnd(i + 20) - 0.5) * 8, y + R); g.stroke(); }   // rayas de película vieja
  g.fillStyle = 'rgba(15,23,42,.8)'; for (let i = 0; i < 10; i++) { const px = x - R + rnd(i + 30) * R * 2, py = y - R + rnd(i + 50) * R * 2; g.globalAlpha = 0.5; g.fillRect(px, py, 1 + rnd(i + 70) * 3, 1 + rnd(i + 80) * 3); }   // motas de polvo
  const lb = y - R + ((game.t * 0.9) % 1) * R * 2; g.globalAlpha = 0.35; g.fillStyle = '#020617'; g.fillRect(x - R, lb, R * 2, 7); g.fillStyle = `rgba(${PJ_CY},.5)`; g.fillRect(x - R, lb + 7, R * 2, 1.5);   // línea de encuadre que baja
  g.restore(); g.globalAlpha = 1;
  const fr = Math.floor(game.t * 24) % 24 + 1; g.font = '900 15px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#0f172a'; g.strokeText(`▶ ${fr}/24`, x, y - R + 40); g.fillStyle = `rgb(${PJ_GOLD})`; g.fillText(`▶ ${fr}/24`, x, y - R + 40);
}

// ---------------------------------------------------------------- capas
function drawProyGround(cx, cy) {
  for (const z of zones) if (z.type === 'domain' && z.kind === 'frames') pjDomainFx(z, cx, cy);
  for (const Q of players) if (!Q.dead && Q.c.id === 'proyector') pjRunFx(Q, cx, cy);
}
function drawProyAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'pjsnap' && OPT.fx !== 'bajo' && artGet('fx-cine')) { const s = o.r * (2.5 + f * 1.1); pjPanel(g, o.x - cx, o.y - cy, s, s * 1.15, (o.x % 7 - 3) * 0.05, 1 - f, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 * (1 - f) * (1 - f); g.fillStyle = '#cfeaff'; g.fillRect(o.x - cx - s * 0.34, o.y - cy - s * 0.49, s * 0.68, s * 0.98); g.globalCompositeOperation = 'source-over'; continue; }
    if (o.k === 'pjsnap') { const s = o.r * (1.4 + f * 0.8); g.globalAlpha = 1 - f; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.strokeRect(o.x - cx - s, o.y - cy - s * 1.15, s * 2, s * 2.3); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * (1 - f); g.fillStyle = `rgb(${PJ_CY})`; g.fillRect(o.x - cx - s, o.y - cy - s * 1.15, s * 2, s * 2.3); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'pjghost') {   // imagen residual: Naoya de verdad, congelado dentro de un fotograma con su número
      const x = o.x - cx, y = o.y - cy, w = o.r * 2 + 12, h = o.r * 2 + 18, al = 0.75 * (1 - f) * (1 - f);
      if (OPT.fx !== 'bajo' && artGet('fx-cine')) { if (o.c) { g.globalAlpha = al * 0.9; drawAvatarRaw(o.c, x, y, o.a, {}); } pjPanel(g, x, y, w * 1.12, h * 1.05, Math.sin((o.n || 0) * 2.3) * 0.12, Math.min(1, al * 1.15), 0); continue; }
      g.globalAlpha = al * 0.8; g.fillStyle = 'rgba(15,23,42,.6)'; g.fillRect(x - w / 2 - 4, y - h / 2, w + 8, h); g.fillStyle = '#e2e8f0'; for (const sx of [x - w / 2 - 3, x + w / 2 + 1]) for (let i = 0; i < 4; i++) g.fillRect(sx, y - h / 2 + 2 + i * h / 4, 2, h / 4 - 3);
      if (o.c) { g.globalAlpha = al * 0.85; drawAvatarRaw(o.c, x, y, o.a, {}); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.35; g.fillStyle = `rgb(${PJ_CY})`; g.fillRect(x - w / 2, y - h / 2, w, h); g.globalCompositeOperation = 'source-over'; }
      g.globalAlpha = al; g.strokeStyle = `rgb(${PJ_CY})`; g.lineWidth = 1.5; g.strokeRect(x - w / 2, y - h / 2, w, h);
      if (o.n) { g.font = '800 8px Segoe UI, sans-serif'; g.textAlign = 'left'; g.fillStyle = `rgb(${PJ_GOLD})`; g.fillText(o.n, x - w / 2 + 2, y + h / 2 - 2); }
    }
    else if (o.k === 'pjlines') {   // rayas de velocidad doradas detrás del salto
      const x = o.x - cx, y = o.y - cy, ux = Math.cos(o.a), uy = Math.sin(o.a); g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${PJ_GOLD})`; g.lineWidth = 2; g.lineCap = 'round';
      for (let i = -2; i <= 2; i++) { const ox = -uy * i * 7, oy = ux * i * 7, L = 30 + (2 - Math.abs(i)) * 14; g.beginPath(); g.moveTo(x + ox - ux * 8, y + oy - uy * 8); g.lineTo(x + ox - ux * (8 + L * (1 - f * 0.5)), y + oy - uy * (8 + L * (1 - f * 0.5))); g.stroke(); }
    }
    else if (o.k === 'pjshutter') {   // obturador de cámara: 6 láminas que se cierran (o se abren) con un «clic»
      const x = o.x - cx, y = o.y - cy, R = o.r, p = o.open ? f : 1 - Math.abs(1 - f * 2), hole = R * (o.open ? 0.3 + 0.7 * f : 1 - p * 0.62);
      g.save(); g.translate(x, y); g.globalAlpha = Math.min(1, (1 - f) * 2.5);
      g.beginPath(); g.arc(0, 0, R, 0, TAU); g.arc(0, 0, Math.max(1, hole), 0, TAU, true); g.clip('evenodd');
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + game.t * 0.0 + p * 0.8; g.fillStyle = i % 2 ? '#1e293b' : '#334155'; g.beginPath(); g.moveTo(Math.cos(a) * hole, Math.sin(a) * hole); g.lineTo(Math.cos(a + 1.3) * R * 1.1, Math.sin(a + 1.3) * R * 1.1); g.lineTo(Math.cos(a + 0.2) * R * 1.1, Math.sin(a + 0.2) * R * 1.1); g.closePath(); g.fill(); g.strokeStyle = `rgba(${PJ_CY},.8)`; g.lineWidth = 1; g.stroke(); }
      g.restore(); g.globalAlpha = Math.min(1, (1 - f) * 2.5); g.strokeStyle = `rgb(${PJ_GOLD})`; g.lineWidth = 2.5; efCirc(g, x, y, R);
    }
    else if (o.k === 'pjshard') { const x = o.x - cx, y = o.y - cy - o.z; g.save(); g.translate(x, y); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 3); if (o.film) { g.fillStyle = '#1e293b'; g.fillRect(-o.s, -o.s * 0.5, o.s * 2, o.s); g.fillStyle = '#e2e8f0'; g.fillRect(-o.s * 0.6, -o.s * 0.35, 2, 2); g.fillRect(o.s * 0.3, -o.s * 0.35, 2, 2); } else { g.fillStyle = 'rgba(224,242,254,.85)'; g.strokeStyle = `rgb(${PJ_CY})`; g.lineWidth = 1; g.beginPath(); g.moveTo(o.s, 0); g.lineTo(-o.s * 0.5, -o.s * 0.6); g.lineTo(-o.s * 0.3, o.s * 0.5); g.closePath(); g.fill(); g.stroke(); } g.restore(); }
  }
  g.globalAlpha = 1;
}
