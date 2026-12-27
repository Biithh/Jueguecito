'use strict';
// =============================================================== Mecha-Kaiju (Mechagodzilla): misiles, escudo de hexágonos, garra taladro y rayo de plasma
// Estética: máquina de guerra cromada. Misiles con llama y humo, hexágonos de energía cian, chispas metálicas
// naranjas, retículas de fijación rojas y un rayo de plasma con anillos que viajan por él. Solo visual: usa el motor
// RFX (24-rockera.js) y las marcas de suelo KFX (25-kaiju.js).

const MK_CYAN = '56,189,248', MK_ICE = '186,230,253', MK_RED = '239,68,68', MK_HOT = '255,170,80', MK_WHITE = '255,255,255';

// ---------------------------------------------------------------- 1) MISILES
function drawMkMissile(b, x, y, a) {
  const g = ctx, t = game.t;
  if (!b._mk) { b._mk = { last: t, born: t }; rkSmoke(b.x, b.y, 14, 0.5, 10); rkGlow(b.x, b.y, 22, 0.12, MK_HOT); }
  if (t - b._mk.last > 0.035) { b._mk.last = t; rfx({ k: 'mksmoke', x: b.x - Math.cos(a) * 12, y: b.y - Math.sin(a) * 12, r: 9, life: 0.6, vx: rand(-12, 12), vy: rand(-12, 12), drag: 0.2 }); }
  g.save(); g.translate(x, y); g.rotate(a); g.scale(1.35, 1.35);
  g.globalCompositeOperation = 'lighter';   // llama del motor que parpadea
  const fl = 0.8 + 0.3 * Math.sin(t * 60 + x);
  g.globalAlpha = 0.9; g.drawImage(rkGlowSpr(MK_HOT), -24 * fl - 8, -9, 24 * fl, 18); g.drawImage(rkGlowSpr(MK_WHITE), -14, -5, 10, 10);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.fillStyle = '#334155'; g.beginPath(); g.moveTo(-8, -3.5); g.lineTo(-12, -7); g.lineTo(-5, -3.5); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-8, 3.5); g.lineTo(-12, 7); g.lineTo(-5, 3.5); g.closePath(); g.fill();   // aletas
  const body = g.createLinearGradient(0, -3.5, 0, 3.5); body.addColorStop(0, '#f1f5f9'); body.addColorStop(0.45, '#94a3b8'); body.addColorStop(1, '#475569');
  g.fillStyle = body; g.strokeStyle = '#0f172a'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-9, -3.5); g.lineTo(6, -3.5); g.quadraticCurveTo(13, -2, 14, 0); g.quadraticCurveTo(13, 2, 6, 3.5); g.lineTo(-9, 3.5); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = b.color && b.color !== '#fca5a5' ? b.color : '#ef4444'; g.beginPath(); g.moveTo(6, -3.5); g.quadraticCurveTo(13, -2, 14, 0); g.quadraticCurveTo(13, 2, 6, 3.5); g.closePath(); g.fill();   // punta roja
  g.restore();
}
function mkMissileHit(b, e) {   // impacto: fogonazo, onda, metralla y humo
  const x = b.x, y = b.y, big = !!b.boom, a = Math.atan2(b.vy, b.vx);
  rkGlow(x, y, big ? 80 : 46, 0.22, MK_HOT); rkGlow(x, y, big ? 34 : 20, 0.12, MK_WHITE);
  rkRing(x, y, 6, big ? 80 : 40, 0.3, big ? 6 : 4, MK_HOT, 0);
  rkSparks(x, y, big ? 9 : 5, 300, MK_HOT, a, 1.0);
  for (let i = 0; i < (big ? 4 : 2); i++) rkChunk(x, y, a + rand(-1.2, 1.2), rand(90, 200), i % 2 ? '#334155' : '#94a3b8');
  for (let i = 0; i < (big ? 3 : 1); i++) rfx({ k: 'mksmoke', x: x + rand(-8, 8), y: y + rand(-8, 8), r: big ? 22 : 14, life: 0.8, vx: rand(-25, 25), vy: rand(-25, 25), drag: 0.3 });
  if (big) game.shake = Math.max(game.shake, 3);
}

// ---------------------------------------------------------------- 2) ESCUDO DE HEXÁGONOS
function mkHexPath(g, hx, hy, s) { g.beginPath(); for (let k = 0; k < 6; k++) { const aa = k * Math.PI / 3; k ? g.lineTo(hx + Math.cos(aa) * s, hy + Math.sin(aa) * s) : g.moveTo(hx + Math.cos(aa) * s, hy + Math.sin(aa) * s); } g.closePath(); }
function drawHexShield(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, R = z.r, t = z.t, endT = z.life - z.t, hs = 15;
  const st = z._mk || (z._mk = { hp: z.hp, hits: [], broke: false });
  if (z.hp < st.hp - 0.5) {   // golpe absorbido: se ilumina un hexágono del borde por donde viene el mob más cercano
    let best = null, bd = 1e9; for (const e of enemies) { if (e.dead) continue; const d = (e.x - z.x) ** 2 + (e.y - z.y) ** 2; if (d < bd) { bd = d; best = e; } }
    const a = best ? Math.atan2(best.y - z.y, best.x - z.x) : Math.random() * TAU;
    st.hits.push({ a, t: game.t }); if (st.hits.length > 8) st.hits.shift();
    rkSparks(z.x + Math.cos(a) * R, z.y + Math.sin(a) * R, 3, 200, MK_ICE, a, 0.8);
  }
  st.hp = z.hp;
  if (!st.dep) { st.dep = true; rkRing(z.x, z.y, 10, R, 0.45, 5, MK_ICE, 0); rkGlow(z.x, z.y, 70, 0.3, MK_CYAN); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; rkSparks(z.x + Math.cos(a) * 20, z.y + Math.sin(a) * 20, 1, 260, MK_ICE, a, 0.1); } }
  if (t >= 0.45 && !st.full) { st.full = true; rkRing(z.x, z.y, R * 0.95, R * 1.15, 0.35, 4, MK_ICE, 0); rkGlow(z.x, z.y, R * 1.1, 0.25, MK_CYAN); }
  if (endT < 0.32 && !st.broke) {   // se rompe en placas
    st.broke = true; rkRing(z.x, z.y, R * 0.6, R * 1.3, 0.4, 6, MK_CYAN, 0); rkGlow(z.x, z.y, R * 1.2, 0.3, MK_CYAN);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + rand(-0.15, 0.15); rfx({ k: 'mkhex', x: z.x + Math.cos(a) * R * 0.9, y: z.y + Math.sin(a) * R * 0.9, vx: Math.cos(a) * rand(90, 180), vy: Math.sin(a) * rand(90, 180), drag: 0.1, life: rand(0.5, 0.8), rot: rand(0, TAU), vr: rand(-8, 8), s: rand(6, 10) }); }
  }
  if (endT < 0.3) { g.globalAlpha = 1; return; }
  const build = Math.min(1, t / 0.45), dmgK = z.maxHp ? 1 - z.hp / z.maxHp : 0, warn = endT < 1 ? 0.5 + 0.5 * Math.sin(game.t * 30) : 1;
  // cúpula: relleno suave con brillo del borde
  const RD = R * (0.3 + 0.7 * rkOut(build)), gr = g.createRadialGradient(x - R * 0.3, y - R * 0.42, R * 0.1, x, y, RD); gr.addColorStop(0, `rgba(${MK_WHITE},${0.1 * warn})`); gr.addColorStop(0.6, `rgba(${MK_CYAN},${0.05 * build * warn})`); gr.addColorStop(0.9, `rgba(30,110,190,${0.3 * build * warn})`); gr.addColorStop(1, `rgba(14,60,130,${0.5 * build * warn})`);
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, RD, 0, TAU); g.fill();
  // panal: cada hexágono se enciende cuando lo alcanza la onda de montaje; una línea de barrido lo recorre
  const scan = ((game.t * 0.9) % 1) * 2 - 1;
  const cup = (px, py) => { const d = Math.hypot(px, py) || 1, q = R * Math.sin(Math.min(1.5708, d / R * 1.42)) / d; return [x + px * q, y + py * q]; };   // los paneles van sobre una esfera: hacia el borde se estrechan
  for (let row = -5; row <= 5; row++) for (let col = -6; col <= 6; col++) {
    const H = 19, hx = col * H * 1.5, hy = row * H * 1.73 + (col & 1 ? H * 0.87 : 0), d = Math.hypot(hx, hy); if (d > R * 1.02) continue;
    const on = clamp((build * (R + 40) - d) / 40, 0, 1); if (on <= 0) continue;
    const [qx, qy] = cup(hx, hy), nx = (qx - x) / R, ny = (qy - y) / R, sc = Math.max(0, 1 - Math.abs(ny - scan) * 6), edge = d / R, lu = clamp(-nx * 0.55 - ny * 0.83, -1, 1);
    let hit = 0; for (const h of st.hits) { const age = game.t - h.t; if (age > 0.35) continue; const da = Math.abs(angDiff(Math.atan2(hy, hx), h.a)); if (da < 0.6 && edge > 0.45) hit = Math.max(hit, (1 - age / 0.35) * (1 - da / 0.6)); }
    const s = (H - 1.3) * (0.6 + 0.4 * rkBack(on)); g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6, v = cup(hx + Math.cos(a) * s, hy + Math.sin(a) * s); g.lineTo(v[0], v[1]); } g.closePath();
    g.globalAlpha = (0.07 + 0.3 * Math.abs(lu) * edge + 0.22 * sc + 0.6 * hit) * on * warn; g.fillStyle = `rgb(${hit > 0 || lu > 0 ? MK_WHITE : '20,90,170'})`; g.fill();
    g.globalAlpha = (0.45 + 0.35 * edge + 0.2 * sc + 0.4 * hit) * on * warn; g.strokeStyle = lu > -0.1 ? `rgb(${MK_ICE})` : '#3aa7e8'; g.lineWidth = 1.3; g.stroke();
  }
  g.globalAlpha = 0.85 * build * warn; g.strokeStyle = '#1c6fb4'; g.lineWidth = 4.5; efCirc(g, x, y, RD); g.fillStyle = '#ffffff'; g.globalAlpha = 0.55 * build * warn; g.beginPath(); g.ellipse(x - R * 0.4, y - R * 0.56, R * 0.24, R * 0.075, -0.62, 0, TAU); g.fill();
  g.globalAlpha = 0.9 * build * warn; g.strokeStyle = `rgb(${MK_ICE})`; g.lineWidth = 2.5; efCirc(g, x, y, R * (0.3 + 0.7 * rkOut(build)));
  g.globalCompositeOperation = 'source-over';
  if (dmgK > 0.25) {   // grietas cuando le queda poca resistencia
    g.globalAlpha = Math.min(1, (dmgK - 0.25) * 2) * warn; g.strokeStyle = '#e0f2fe'; g.lineWidth = 1.6; const n = Math.ceil(dmgK * 6);
    for (let i = 0; i < n; i++) { const a = srnd(z.seed || 1, i) * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R); g.lineTo(x + Math.cos(a + 0.15) * R * 0.7, y + Math.sin(a + 0.15) * R * 0.7); g.lineTo(x + Math.cos(a - 0.05) * R * 0.45, y + Math.sin(a - 0.05) * R * 0.45); g.stroke(); }
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 3) GARRA TALADRO (embestida)
function drawDrill(Q, cx, cy) {
  const dt = game.t - Q.mkDrill; if (!(dt >= 0 && dt < 0.75)) return;
  const g = ctx, active = !!Q.dash, a = Q.dash ? Math.atan2(Q.dash.vy, Q.dash.vx) : (Q._mkDA !== undefined ? Q._mkDA : Q.angle), k = active ? Math.min(1, dt / 0.08) : Math.max(0, 1 - (dt - (Q._mkDEnd || dt)) / 0.25);
  if (active) { Q._mkDA = a; Q._mkDEnd = dt; } if (k <= 0) return;
  const x = Q.x - cx, y = Q.y - cy, L = 46, W = 15, spin = game.t * 40;
  // chispas, humo del propulsor y surco en el suelo mientras avanza
  if (active) {
    if (Math.random() < 0.8) rkSparks(Q.x + Math.cos(a) * (Q.r + L * 0.8), Q.y + Math.sin(a) * (Q.r + L * 0.8), 2, 320, MK_HOT, a + Math.PI, 1.1);
    if (Math.random() < 0.6) rfx({ k: 'mksmoke', x: Q.x - Math.cos(a) * Q.r, y: Q.y - Math.sin(a) * Q.r, r: 12, life: 0.6, vx: -Math.cos(a) * 60 + rand(-20, 20), vy: -Math.sin(a) * 60 + rand(-20, 20), drag: 0.2 });
    if (!Q._mkDL || game.t - Q._mkDL > 0.05) { if (Q._mkDP) kfx({ k: 'melt', x1: Q._mkDP[0], y1: Q._mkDP[1], x2: Q.x, y2: Q.y, w: 12, rgb: MK_HOT, life: 1.2 }); Q._mkDP = [Q.x, Q.y]; Q._mkDL = game.t; }
    for (const e of enemies) { if (e.dead || e._mkDr === Q.mkDrill) continue; if ((e.x - Q.x) ** 2 + (e.y - Q.y) ** 2 < (Q.r + L + e.r) ** 2) { e._mkDr = Q.mkDrill; rkGlow(e.x, e.y, 50, 0.2, MK_HOT); rkSparks(e.x, e.y, 8, 340, MK_HOT, a, 0.9); rkChunk(e.x, e.y, a + rand(-0.8, 0.8), 180, '#64748b'); game.shake = Math.max(game.shake, 4); } }
  } else Q._mkDP = null;
  g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = k;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * k; g.drawImage(rkGlowSpr(MK_CYAN), -Q.r - 40, -16, 40, 32); g.drawImage(rkGlowSpr(MK_WHITE), -Q.r - 18, -7, 16, 14); g.globalCompositeOperation = 'source-over'; g.globalAlpha = k;   // propulsor
  const x0 = Q.r - 4;
  const cone = g.createLinearGradient(0, -W, 0, W); cone.addColorStop(0, '#e2e8f0'); cone.addColorStop(0.5, '#94a3b8'); cone.addColorStop(1, '#334155');
  g.fillStyle = cone; g.strokeStyle = '#0f172a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0, -W); g.lineTo(x0 + L, 0); g.lineTo(x0, W); g.closePath(); g.fill(); g.stroke();
  g.save(); g.clip(); g.strokeStyle = '#1e293b'; g.lineWidth = 2;   // estrías en espiral que giran
  for (let i = -2; i < 8; i++) { const p = ((i + spin * 0.15) % 6) / 6, sx = x0 + p * L; g.beginPath(); g.moveTo(sx, -W); g.lineTo(sx + 9, W); g.stroke(); }
  g.restore();
  g.fillStyle = '#475569'; g.fillRect(x0 - 6, -W - 2, 7, W * 2 + 4); g.strokeRect(x0 - 6, -W - 2, 7, W * 2 + 4);
  if (active) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7; g.drawImage(rkGlowSpr(MK_HOT), x0 + L - 14, -14, 28, 28); g.globalCompositeOperation = 'source-over'; }
  g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 4) RAYO DE PLASMA (ulti): fijación de objetivos, salva de misiles y rayo con anillos
function mkChargeFx(Q, cx, cy) {
  const b = Q.breath, prog = 1 - b.t / b.total, g = ctx, x = Q.x - cx, y = Q.y - cy;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 + prog * 0.6; const r = 30 + prog * 50; const mx = x + Math.cos(b.ang) * (b.eye || 26), my = y + Math.sin(b.ang) * (b.eye || 26);
  g.drawImage(rkGlowSpr(MK_RED), mx - r, my - r, r * 2, r * 2); g.drawImage(rkGlowSpr(MK_WHITE), mx - r * 0.3, my - r * 0.3, r * 0.6, r * 0.6);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  // retículas rojas que se cierran sobre los 10 mobs más cercanos (los misiles van a por ellos)
  const list = enemies.filter(e => !e.dead).map(e => [e, (e.x - Q.x) ** 2 + (e.y - Q.y) ** 2]).sort((p, q) => p[1] - q[1]).slice(0, 10);
  list.forEach(([e], i) => {
    const p = clamp(prog * 2.4 - i * 0.06, 0, 1); if (p <= 0) return; const ex = e.x - cx, ey = e.y - cy, s = e.r + 9 + (1 - rkOut(p)) * 30, rot = (1 - p) * 1.5;
    g.globalAlpha = 0.35 * p; g.strokeStyle = `rgb(${MK_RED})`; g.lineWidth = 1; efHilo(g, x, y, ex, ey, 2);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * p; g.drawImage(rkGlowSpr(MK_RED), ex - s, ey - s, s * 2, s * 2); g.globalCompositeOperation = 'source-over';
    g.save(); g.translate(ex, ey); g.rotate(rot); g.strokeStyle = p >= 1 ? '#fef2f2' : `rgb(${MK_RED})`; g.lineWidth = 2.6; g.globalAlpha = 1;
    for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(s, s - 9); g.lineTo(s, s); g.lineTo(s - 9, s); g.stroke(); }
    if (p >= 1) { g.globalAlpha = 0.5 + 0.5 * Math.sin(game.t * 30); g.fillStyle = `rgb(${MK_RED})`; g.beginPath(); g.arc(0, 0, 2.5, 0, TAU); g.fill(); }
    g.restore();
  });
  g.globalAlpha = 1;
  if (prog > 0.5) game.shake = Math.max(game.shake, 2);
}
function mkBeamFx(Q, b, cx, cy, w, fade) {   // anillos de plasma que viajan por el rayo, núcleo vibrante e impacto
  const g = ctx, e = b.eye || 14, ox = Q.x + Math.cos(b.ang) * e, oy = Q.y + Math.sin(b.ang) * e, L = b.len || 0, ux = Math.cos(b.ang), uy = Math.sin(b.ang), t = game.t;
  const ex = ox + ux * L, ey = oy + uy * L;
  g.globalCompositeOperation = 'lighter';
  const n = Math.min(14, Math.floor(L / 70));
  for (let i = 0; i < n; i++) {   // anillos (vistos de canto: elipses) que salen de la boca y avanzan
    const p = ((t * 2.4 + i / n) % 1), d = p * Math.min(L, 980), rx = ox + ux * d - cx, ry = oy + uy * d - cy, ww = w * (1.05 + 0.25 * Math.sin(t * 20 + i));
    g.save(); g.translate(rx, ry); g.rotate(b.ang); g.globalAlpha = fade * (1 - p) * 0.9; g.strokeStyle = i % 2 ? `rgb(${MK_HOT})` : 'rgb(254,202,202)'; g.lineWidth = 2.6;
    g.beginPath(); g.ellipse(0, 0, ww * 0.22, ww * 0.85, 0, 0, TAU); g.stroke(); g.restore();
  }
  const mr = w * 1.4 + Math.sin(t * 45) * 3; g.globalAlpha = fade; g.drawImage(rkGlowSpr(MK_RED), ox - cx - mr, oy - cy - mr, mr * 2, mr * 2);
  const ir = w * 2.2 + Math.sin(t * 33) * 5; g.drawImage(rkGlowSpr(MK_HOT), ex - cx - ir, ey - cy - ir, ir * 2, ir * 2);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (!Q._mkB || Q._mkB.b !== b) Q._mkB = { b, boom: 0, burn: 0 };
  const st = Q._mkB;
  if (t - st.burn > 0.06) { st.burn = t; kfx({ k: 'melt', x1: ox + ux * 20, y1: oy + uy * 20, x2: ex, y2: ey, w: w * 0.9, rgb: MK_RED, life: 1.2 }); }
  if (t - st.boom > 0.1) {
    st.boom = t; rkGlow(ex, ey, 60, 0.22, MK_HOT); rkRing(ex, ey, 8, 60, 0.28, 4, MK_HOT, 0); rkSparks(ex, ey, 5, 300, MK_HOT); rfx({ k: 'mksmoke', x: ex, y: ey, r: 18, life: 0.7, vx: rand(-30, 30), vy: rand(-30, 30), drag: 0.3 });
    let m = 0; for (const en of enemies) { if (en.dead || m > 8) continue; const dx = en.x - ox, dy = en.y - oy, al = dx * ux + dy * uy, sd = Math.abs(-dx * uy + dy * ux); if (al < 0 || al > L || sd > w * 0.6 + en.r) continue; m++; rkGlow(en.x, en.y, 40, 0.15, MK_HOT); rkSparks(en.x, en.y, 3, 240, MK_RED); }
  }
}

// ---------------------------------------------------------------- capas
function drawMechaGround(cx, cy) {
  for (const Q of players) {
    if (Q.dead || Q.c.id !== 'mechakaiju') continue;
    if (Q.breath && Q.breath.phase === 'charge' && !Q.breath.sk) mkChargeFx(Q, cx, cy);
  }
}
function drawMechaAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.k === 'mksmoke') { const f = o.t / o.life, r = o.r * (0.6 + f * 1.4); efBocanada(g, o.x - cx, o.y - cy, r * 0.8, f, '#8a8580', 0.7, o._bs === undefined ? (o._bs = Math.random() * 6) : o._bs); }
    else if (o.k === 'mkhex') { const f = o.t / o.life; g.save(); g.translate(o.x - cx, o.y - cy); g.rotate(o.rot); g.globalAlpha = 1 - f; mkHexPath(g, 0, 0, o.s); g.fillStyle = `rgba(${MK_ICE},.35)`; g.fill(); g.strokeStyle = `rgb(${MK_CYAN})`; g.lineWidth = 1.5; g.stroke(); g.restore(); }
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'mechakaiju' && Q.mkDrill !== undefined) drawDrill(Q, cx, cy);
}
