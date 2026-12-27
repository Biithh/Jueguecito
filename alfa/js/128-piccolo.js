'use strict';
// =============================================================== Piccolo (Dragon Ball) — personaje nuevo, id `piccolo`
// El namekiano: turbante y capa con hombreras (pesan una tonelada), gi morado y técnicas de ki.
//  · Ficha: turbante blanco con pliegues, antenas verdes delante, orejas puntiagudas, capa blanca con hombreras anchas,
//    gi morado con fajín azul y brazos verdes con las manchas rosas.
//  · Disparo: ráfagas de ki amarillo (mano alterna), rápidas y pequeñas.
//  · Habilidad «Makankosappo»: dos dedos en la frente cargando (chispas en espiral) y un rayo fino con una espiral
//    alrededor que lo atraviesa todo.
//  · C «Brazo elástico» (evolución): estira el brazo, agarra al primer enemigo, lo trae y le pega.
//  · Ulti «Hellzone Grenade»: lanza 16 esferas de ki que se quedan flotando alrededor de los enemigos; cierra el puño y
//    todas caen a la vez en una explosión enorme.
// Campos sincronizados: pcHand, pcCh (carga del Makankosappo), pcArm (brazo), pcUlt/pcUX/pcUY (ulti). Prefijo `pc`.
const PC_K = '253,224,71', PC_KL = '254,249,195', PC_W = '255,255,240', PC_P = '192,132,252', PC_ULT = 2.1, PC_UR = 150, PC_N = 16, PC_CH = 0.55;
function pcHash(n) { const s = Math.sin(n * 47.853) * 31415.927; return s - Math.floor(s); }

// ---------------------------------------------------------------- ficha
HEROES.piccolo = { head: '#4ade80', suit: '#6d28d9', line: '#1e1b4b', fist: '#4ade80',
  back(g) {   // capa blanca larga con pliegues (pesada: ondea poco)
    const r = g.r, t = g.t, mv = g.o.moving ? 1 : 0, L = r * 2.5, W = r * 1.45, pts = [[-2, -r * 1.15]];
    for (let i = 0; i <= 6; i++) { const v = -1 + i / 3, wave = Math.sin(t * (2.5 + mv * 3) - i * 1.1) * r * (0.06 + mv * 0.07); pts.push([-L + wave - (1 - v * v) * r * 0.2, v * W]); }
    pts.push([-2, r * 1.15]);
    hpoly(pts, '#f1f5f9', '#64748b', 1.6);
    ctx.save(); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.clip();
    for (let k = -2; k <= 2; k++) { const yy = k * W * 0.38, ph = Math.sin(t * 3 - k) * r * 0.08; ctx.strokeStyle = k % 2 ? 'rgba(100,116,139,.45)' : 'rgba(255,255,255,.8)'; ctx.lineWidth = k % 2 ? 3 : 2; ctx.beginPath(); ctx.moveTo(-r * 0.5, yy * 0.7); ctx.quadraticCurveTo(-L * 0.6, yy + ph, -L - 2, yy * 1.05 + ph * 1.5); ctx.stroke(); }
    ctx.fillStyle = 'rgba(30,41,59,.18)'; ctx.fillRect(-r * 0.9, -W - 2, r * 0.45, W * 2 + 4);
    ctx.restore();
    hrect(-r * 0.55, -r * 0.22, r * 0.5, r * 0.44, '#38bdf8', '#0c4a6e', 1, 2);   // nudo del fajín azul
  },
  weapon(g) {   // brazos verdes con manchas rosas; dos dedos en la frente al cargar el Makankosappo
    const r = g.r, Q = g.o.pl, hand = Q ? (Q.pcHand || 1) : 1, b = g.rc * 5, ch = Q && Q.pcCh > 0, arm = Q && Q.pcArm > 0;
    for (const s of [-1, 1]) {
      let x = 11 - (s === hand ? b : 0), y = s * r * 0.7;
      if (ch && s === 1) { x = r * 0.55; y = r * 0.15; }   // dedos en la frente
      if (arm && s === 1) continue;                         // el brazo estirado se dibuja aparte
      ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, s * r * 0.75); ctx.lineTo(x, y); ctx.stroke();
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5; ctx.stroke(); ctx.lineCap = 'butt';
      hcirc((x) * 0.5, (s * r * 0.75 + y) * 0.5, 1.8, '#f9a8d4');
      hhand(x, y, '#4ade80', '#14532d', 4.5);
      if (ch && s === 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(game.t * 30); ctx.drawImage(rkGlowSpr(PC_K), x + 2 - 9, y - 9, 18, 18); ctx.restore(); }
    }
  },
  top(g) {   // orejas, hombreras, turbante y antenas
    const r = g.r;
    for (const s of [-1, 1]) hpoly([[-r * 0.05, s * r * 0.8], [-r * 0.55, s * r * 1.15], [r * 0.2, s * r * 0.95]], '#4ade80', '#14532d', 1);   // orejas puntiagudas
    for (const s of [-1, 1]) { hrect(-r * 0.75, s * r * 0.85 - (s > 0 ? 0 : r * 0.55), r * 0.95, r * 0.55, '#f8fafc', '#64748b', 1.4, 2); hrect(-r * 0.75, s * r * 0.85 - (s > 0 ? 0 : r * 0.55) + (s > 0 ? r * 0.42 : 0), r * 0.95, r * 0.13, '#cbd5e1'); }   // hombreras
    hcirc(-r * 0.25, 0, r * 0.74, '#f8fafc', '#94a3b8', 1.4);   // turbante (deja ver la frente verde)
    ctx.save(); ctx.beginPath(); ctx.arc(-r * 0.25, 0, r * 0.74, 0, TAU); ctx.clip(); ctx.strokeStyle = 'rgba(148,163,184,.75)'; ctx.lineWidth = 1.2;
    for (const k of [-0.5, -0.1, 0.3]) { ctx.beginPath(); ctx.moveTo(-r * 1.0, k * r - r * 0.25); ctx.quadraticCurveTo(-r * 0.3, k * r + r * 0.15, r * 0.4, k * r + r * 0.45); ctx.stroke(); }   // vueltas de la tela
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.ellipse(-r * 0.5, -r * 0.35, r * 0.25, r * 0.12, -0.5, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(-r * 0.25, 0, r * 0.7, -0.95, 0.95); ctx.stroke();   // ribete morado del turbante
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.45, s * r * 0.16); ctx.quadraticCurveTo(r * 0.9, s * r * 0.14, r * 1.05, s * r * 0.42); ctx.stroke(); hcirc(r * 1.05, s * r * 0.42, 1.4, '#22c55e'); }   // antenas
    ctx.lineCap = 'butt';
  },
  face(g) {
    const r = g.r;
    ctx.strokeStyle = '#15803d'; ctx.lineWidth = 1.6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.7, s * r * 0.48); ctx.lineTo(r * 0.85, s * r * 0.12); ctx.stroke(); }   // cejas marcadas
    for (const s of [-1, 1]) { hcirc(r * 0.8, s * r * 0.3, 1.8, '#f8fafc'); hcirc(r * 0.84, s * r * 0.3, 0.9, '#111'); }
  } };

// ---------------------------------------------------------------- disparo: ráfagas de ki
AIB.pcki = {
  draw(b, x, y) {
    const g = ctx, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp;
    if (efProy(g, b, x, y, Math.atan2(uy, ux), Math.max(9.5, b.r * 1.35), '#f2c230')) return;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    g.globalAlpha = 0.5; g.strokeStyle = `rgb(${PC_K})`; g.lineWidth = 7; g.beginPath(); g.moveTo(x - ux * 20, y - uy * 20); g.lineTo(x, y); g.stroke();
    g.globalAlpha = 0.6; g.drawImage(rkGlowSpr(PC_K), x - 13, y - 13, 26, 26);
    g.globalAlpha = 1; g.drawImage(rkGlowSpr(PC_W), x - 5, y - 5, 10, 10);
    g.restore();
  },
  hit(b, e) { rkGlow(e.x, e.y, 30, 0.12, PC_K); rkSparks(e.x, e.y, 4, 260, PC_KL, Math.atan2(b.vy, b.vx), 1); rkRing(e.x, e.y, 4, 26, 0.18, 2, PC_K, 0); },
};
function pcShoot() {
  if (P.fireCd > 0 || P.pcCh > 0) return false;
  P.fireCd = 1 / (P.c.fireRate * P.rateMult);
  P.pcHand = -(P.pcHand || 1);
  const a = P.angle + rand(-0.05, 0.05), hx = P.x + Math.cos(a) * 18 - Math.sin(a) * P.pcHand * 10, hy = P.y + Math.sin(a) * 18 + Math.cos(a) * P.pcHand * 10;
  bulletOut(hx, hy, a, 1000, P.c.dmg * P.wDmg, { life: 0.65, r: 5, color: '#fde047', knock: 4, style: 'pcki' });
  rkGlow(hx, hy, 18, 0.06, PC_K); P.recoil = 1; sfx('magic'); stats.shots++;
  return true;
}

// ---------------------------------------------------------------- Makankosappo (clic derecho)
function pcBeam() {
  P.pcCh = PC_CH; P.pcChA = P.angle;
  rfx({ k: 'pcword', x: P.x, y: P.y - 50, w: '¡Makankosappo!', life: 1.1 });
  sfx('charge');
}
function pcBeamFire() {
  const a = P.angle, L = 900, sx = P.x + Math.cos(a) * 20, sy = P.y + Math.sin(a) * 20;
  let ex = sx + Math.cos(a) * L, ey = sy + Math.sin(a) * L;
  for (let k = 0; k < 90 && losBlocked(sx, sy, ex, ey); k++) { ex -= Math.cos(a) * 10; ey -= Math.sin(a) * 10; }
  const dx = ex - sx, dy = ey - sy, d = Math.hypot(dx, dy) || 1;
  for (const e of enemies) {
    if (e.dead) continue; const f = clamp(((e.x - sx) * dx + (e.y - sy) * dy) / (d * d), 0, 1);
    if (d2(e.x, e.y, sx + dx * f, sy + dy * f) > (16 + e.r) ** 2) continue;
    onHit(e, 120 * P.wDmg * (P.pcEvoAb ? 1.3 : 1), dx / d, dy / d, 50); rkGlow(e.x, e.y, 40, 0.15, PC_K); rkSparks(e.x, e.y, 8, 360, PC_KL, a, 0.6);
    if (P.pcEvoAb && !e.dead) stun(e, 0.6);
  }
  rfx({ k: 'pcbeam', x: sx, y: sy, x1: ex, y1: ey, life: 0.75 });
  rkGlow(ex, ey, 60, 0.2, PC_K); rkRing(ex, ey, 6, 50, 0.3, 3, PC_K, 0); for (let i = 0; i < 5; i++) kjDust(ex, ey, rand(14, 28), rand(0.5, 0.9), rand(-90, 90), rand(-90, 90)); for (let i = 0; i < 9; i++) rkChunk(ex, ey, a + Math.PI + rand(-1.2, 1.2), rand(140, 330), i % 2 ? '#57534e' : '#a8a29e'); rkSparks(ex, ey, 14, 420, PC_KL, a + Math.PI, 1.3);
  P.recoil = 2; game.shake = Math.max(game.shake, 8); sfx('beam'); sfx('zap');
}

// ---------------------------------------------------------------- Brazo elástico (C)
function pcArm() {
  const a = P.angle, L = 340; let hit = null, best = 1e9;
  for (const e of enemies) {
    if (e.dead) continue; const px = e.x - P.x, py = e.y - P.y, f = px * Math.cos(a) + py * Math.sin(a);
    if (f < 0 || f > L) continue; const off = Math.abs(-px * Math.sin(a) + py * Math.cos(a)); if (off > e.r + 18) continue;
    if (f < best && !losBlocked(P.x, P.y, e.x, e.y)) { best = f; hit = e; }
  }
  const tx = hit ? hit.x : P.x + Math.cos(a) * L, ty = hit ? hit.y : P.y + Math.sin(a) * L;
  P.pcArm = 0.5; P.pcAX = tx; P.pcAY = ty;
  sfx('throw');
  if (hit) {
    const Q = P, e = hit;
    later(0.18, () => withPlayer(Q, () => {   // lo trae
      if (e.dead) return; const d = Math.hypot(e.x - P.x, e.y - P.y) || 1, k = Math.max(0, d - 34) / d;
      e.x -= (e.x - P.x) * k; e.y -= (e.y - P.y) * k; pushOutWalls(e);
      P.pcAX = e.x; P.pcAY = e.y;
      later(0.1, () => withPlayer(Q, () => { if (e.dead) return; onHit(e, 60 * P.wDmg, Math.cos(P.angle), Math.sin(P.angle), 40); stun(e, 0.8); rkGlow(e.x, e.y, 40, 0.15, PC_K); rkRing(e.x, e.y, 6, 44, 0.25, 3, PC_KL, 0); rkSparks(e.x, e.y, 8, 300, PC_KL); game.shake = Math.max(game.shake, 5); sfx('punch'); }));
    }));
  }
}

// ---------------------------------------------------------------- Hellzone Grenade (ulti)
function pcUlt() {
  let tx = P.aimX != null ? P.aimX : P.x + Math.cos(P.angle) * 220, ty = P.aimY != null ? P.aimY : P.y + Math.sin(P.angle) * 220;
  const d = Math.hypot(tx - P.x, ty - P.y); if (d > 420) { tx = P.x + (tx - P.x) / d * 420; ty = P.y + (ty - P.y) / d * 420; }
  let best = null, bs = -1e9;   // el grupo de enemigos más denso cerca de donde apuntas
  for (const e of enemies) {
    if (e.dead || d2(e.x, e.y, P.x, P.y) > 460 * 460) continue;
    let n = 0; for (const o of enemies) if (!o.dead && d2(o.x, o.y, e.x, e.y) < 150 * 150) n++;
    const sc = n - Math.hypot(e.x - tx, e.y - ty) / 160; if (sc > bs) { bs = sc; best = e; }
  }
  if (best) { tx = best.x; ty = best.y; }
  P.pcUlt = PC_ULT; P.pcUX = tx; P.pcUY = ty; P.pcBoom = 0; P.pcSX = P.x; P.pcSY = P.y;
  cutin('¡HELLZONE GRENADE!', 'No tenéis escapatoria');
  rkGlow(P.x, P.y, 80, 0.2, PC_K); sfx('charge');
}
function pcUltBoom() {
  const x = P.pcUX, y = P.pcUY, R = (PC_UR + 50) * (P.pcEvoUlt ? 1.2 : 1);
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < (R + e.r) ** 2) { const d = Math.hypot(e.x - x, e.y - y) || 1; onHit(e, 220 * P.wDmg * (P.pcEvoUlt ? 1.25 : 1), (e.x - x) / d, (e.y - y) / d, 60); }
  rfx({ k: 'pcblast', x, y, life: 1.0, R });
  rkRing(x, y, 20, R * 1.15, 0.55, 9, PC_K, 6); rkRing(x, y, 10, R * 0.8, 0.4, 3, PC_W, 0); rkGlow(x, y, R, 0.35, PC_K);
  rkSparks(x, y, 30, 600, PC_KL); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; kjDust(x + Math.cos(a) * 50, y + Math.sin(a) * 50, 24, 1, Math.cos(a) * 260, Math.sin(a) * 260); }
  kfx({ k: 'pccrater', x, y, life: 4, R: R * 0.6, a: Math.random() * TAU });
  game.shake = Math.max(game.shake, 18); game.flash = Math.max(game.flash || 0, 0.2); sfx('nuke');
}
// posición de cada esfera de la ulti (determinista: igual en todas las pantallas)
function pcOrbPos(Q, i, el) {
  const R = PC_UR * (Q.pcEvoUlt ? 1.2 : 1), a = i / PC_N * TAU + pcHash(i) * 0.4, rr = R * (0.75 + 0.35 * pcHash(i + 9));
  const hx = Q.pcUX + Math.cos(a + el * 0.6) * rr, hy = Q.pcUY + Math.sin(a + el * 0.6) * rr * 0.9;
  const t0 = i * 0.05, fly = clamp((el - t0) / 0.35, 0, 1);
  if (fly < 1) {   // sale de Piccolo en curva
    const q = rkOut(fly), cx = (Q.pcSX + hx) / 2 + Math.cos(a) * 120, cy = (Q.pcSY + hy) / 2 + Math.sin(a) * 120, u = 1 - q;
    return [u * u * Q.pcSX + 2 * u * q * cx + q * q * hx, u * u * Q.pcSY + 2 * u * q * cy + q * q * hy, fly > 0 ? 1 : 0];
  }
  if (el > 1.5) { const q = Math.min(1, (el - 1.5) / 0.18); return [hx + (Q.pcUX - hx) * q * q, hy + (Q.pcUY - hy) * q * q, 1]; }   // caen todas a la vez
  return [hx, hy + Math.sin(el * 5 + i) * 3, 1];
}

function pcTick(dt) {
  if (P.pcArm > 0) P.pcArm = Math.max(0, P.pcArm - dt);
  if (P.pcCh > 0) {
    P.pcCh = Math.max(0, P.pcCh - dt);
    if (Math.random() < 0.6) { const a = Math.random() * TAU, hx = P.x + Math.cos(P.angle) * 8, hy = P.y + Math.sin(P.angle) * 8; rfx({ k: 'pcmote', x: hx + Math.cos(a) * 40, y: hy + Math.sin(a) * 40, x1: hx, y1: hy, life: 0.25 }); }
    if (P.pcCh <= 0) pcBeamFire();
  }
  if (P.pcUlt > 0) {
    P.pcUlt = Math.max(0, P.pcUlt - dt); const el = PC_ULT - P.pcUlt;
    if (el > 0.02 && el < 0.85 && Math.floor(el / 0.05) !== P.pcLast) { P.pcLast = Math.floor(el / 0.05); P.recoil = 1; if (P.pcLast % 2 === 0) sfx('magic'); }
    if (el >= 1.68 && !P.pcBoom) { P.pcBoom = 1; pcUltBoom(); }
  }
}

// ---------------------------------------------------------------- dibujo
aiReg('pc', {
  air(o, f, x, y, g) {
    if (o.k === 'pcbeam') {   // Makankosappo: núcleo de plasma recto y dos cintas que se enroscan a su alrededor como un sacacorchos; sale disparado de los dedos, taladra donde da y las espiras se abren al apagarse
      const x1 = o.x1 - (o.x - x), y1 = o.y1 - (o.y - y), L0 = Math.hypot(x1 - x, y1 - y) || 1, an = Math.atan2(y1 - y, x1 - x), low = OPT.fx === 'bajo', sale = Math.min(1, o.t / 0.09), L = L0 * sale, X = x + Math.cos(an) * L, Y = y + Math.sin(an) * L;
      const fin = clamp((f - 0.5) / 0.5, 0, 1), al = 1 - fin * fin, w = 1 - fin, golpe = Math.max(0, 1 - o.t / 0.22); g.save();
      const luz = (rgb, h, a) => { g.globalAlpha = a; g.save(); g.translate(x, y); g.rotate(an); const S = cdSoft(rgb), m = S.width / 2; g.drawImage(S, 0, 0, m, m * 2, -h, -h, h, h * 2); g.drawImage(S, m, 0, 1, m * 2, 0, -h, L, h * 2); g.drawImage(S, m, 0, m, m * 2, L, -h, h, h * 2); g.restore(); };
      luz('40,8,70', 40, 0.55 * al); g.globalCompositeOperation = 'lighter'; luz('150,70,255', 62, 0.5 * al); luz('255,205,70', 34, 0.7 * al); g.globalCompositeOperation = 'source-over';
      const paso = low ? 9 : 4, abre = 1 + fin * 1.5 + golpe * 0.5, cinta = del => { for (const [ph, c0, c1, c2] of [[0, '#6d25d6', '#b765ff', '#f6e6ff'], [Math.PI, '#c67a08', '#ffc233', '#fff9d2']]) {
        const pt = s => { const q = s * 0.052 - o.t * 46 + ph, A = 25 * abre * Math.min(1, s / 80 + 0.08) * (1 + 0.14 * Math.sin(s * 0.011 + o.t * 20)) * Math.min(1, (L - s) / 50 + 0.25); return [s, Math.sin(q) * A, Math.cos(q)]; };
        const T = [new Path2D(), new Path2D(), new Path2D()]; let R = []; const echa = () => { if (R.length > 1) for (const [T0, z, dy] of [[T[0], 1.5, 0], [T[1], 1, 0], [T[2], 0.46, -1]]) { R.forEach(([s, v, c], i) => { const h = (2.2 + 6.4 * Math.abs(c)) * z * w; i ? T0.lineTo(s - h * 0.8, v - h * 0.6 + dy) : T0.moveTo(s - h * 0.8, v - h * 0.6 + dy); }); for (let i = R.length - 1; i >= 0; i--) { const [s, v, c] = R[i], h = (2.2 + 6.4 * Math.abs(c)) * z * w; T0.lineTo(s + h * 0.8, v + h * 0.6 + dy); } T0.closePath(); } R = []; };
        for (let s = 0; s <= L; s += paso) { const p = pt(s); if ((p[2] > 0) === del) R.push(p); else { if (R.length) R.push(p); echa(); } } echa();
        g.globalAlpha = al; g.fillStyle = '#1c0733'; g.fill(T[0]); g.fillStyle = del ? c1 : c0; g.fill(T[1]); if (del) { g.fillStyle = c2; g.fill(T[2]); } } };   // la cinta se ensancha de cara y se afina de canto: la vuelta de atrás va en sombra
      const gira = fn => { g.save(); g.translate(x, y); g.rotate(an); fn(); g.restore(); };
      gira(() => cinta(false)); efChorro(g, x, y, an, L, 19 + 13 * golpe, Math.max(0.05, w), '#ffc21f', 26); g.globalCompositeOperation = 'source-over'; gira(() => cinta(true));
      if (o.t < 0.4) { const k = 1 - o.t / 0.4; g.globalCompositeOperation = 'lighter'; efEstrella(g, X, Y, 78 * (0.6 + 0.5 * k), o.t * 5, PC_KL, k); g.globalAlpha = k; g.drawImage(cdSoft('255,235,150'), X - 62, Y - 62, 124, 124); g.globalAlpha = k; g.drawImage(cdSoft('255,250,220'), x - 34, y - 34, 68, 68); g.globalCompositeOperation = 'source-over'; efOnda(g, x, y, 20 + 46 * (1 - k), 1 - k, '#c084fc', k * 0.9, low); efOnda(g, X, Y, 24 + 62 * (1 - k), 1 - k, '#ffd75a', k, low); }
      g.restore(); g.globalAlpha = 1;
    } else if (o.k === 'pcmote') {   // motas de ki que se juntan en los dedos
      const q = rkOut(f), px = x + (o.x1 - o.x) * q, py = y + (o.y1 - o.y) * q;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f * 0.5; g.drawImage(rkGlowSpr(f < 0.5 ? PC_P : PC_K), px - 4, py - 4, 8, 8); g.restore();
    } else if (o.k === 'pcblast') {   // explosión de la Hellzone Grenade: cada esfera revienta donde cae y las llamaradas de ki se funden en una sola
      const R = o.R, low = OPT.fx === 'bajo', N = low ? 6 : 13; g.save();
      { const k = Math.min(1, f * 12) * Math.pow(1 - f, 1.6); g.globalAlpha = 0.55 * k; g.drawImage(cdSoft('120,60,0'), x - R * 1.2, y - R * 1.2, R * 2.4, R * 2.4); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * k; g.drawImage(cdSoft('255,206,60'), x - R * 1.15, y - R * 1.15, R * 2.3, R * 2.3); g.globalCompositeOperation = 'source-over'; }
      for (let i = N - 1; i >= 0; i--) { const a = i * 2.39996, d = i ? R * 0.68 * Math.sqrt(i / N) : 0, t0 = i ? 0.02 + 0.16 * pcHash(i) : 0, u = (f - t0) / (i ? 0.62 : 0.8); if (u > 0 && u < 1) efFuego(g, x + Math.cos(a) * d, y + Math.sin(a) * d, R * (i ? 0.4 + 0.16 * pcHash(i + 5) : 0.78), u, i, 1); }
      g.restore(); if (f < 0.5) efOnda(g, x, y, R * (0.3 + 0.9 * rkOut(f * 2)), f * 1.9, '#ffd23a', 1 - f * 2, low);
    } else if (o.k === 'pcword') {
      const al = f < 0.12 ? f / 0.12 : f > 0.75 ? (1 - f) / 0.25 : 1;
      g.save(); g.globalAlpha = al; g.font = 'italic 900 16px Arial'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#3b0764'; g.strokeText(o.w, x, y - f * 12); g.fillStyle = `rgb(${PC_K})`; g.fillText(o.w, x, y - f * 12); g.restore();
    }
  },
  ground(o, f, x, y, g) {
if (o.k === 'pccrater') { const k = Math.min(1, (1 - f) * 2.5), q = artGet('fx-quemado'), R = o.R * 1.25; g.save(); if (q) { g.globalAlpha = 0.85 * k; g.drawImage(q, x - R, y - R, R * 2, R * 2); } g.globalAlpha = k; efCrater(g, x, y, o.R / 150, o.a || 0); g.restore(); }
  },
});
function pcBrazo(g, L, on) {   // brazo de goma: hombro ancho, tramo fino en medio, antebrazo marcado y muñequera; ondea mientras se estira
  const n = Math.max(8, Math.ceil(L / 7)), gr = q => 7 + 3.2 * Math.pow(1 - q, 6) + 2.6 * Math.exp(-(((q - 0.86) * L / 26) ** 2)) - 1.1 * Math.sin(Math.PI * q), ej = q => Math.sin(q * L * 0.05 - game.t * 34) * on * 9 * Math.sin(Math.PI * q);
  const traza = (k, d) => { g.beginPath(); for (let i = 0; i <= n; i++) { const q = i / n; g.lineTo(q * L, ej(q) - gr(q) * k + d); } for (let i = n; i >= 0; i--) { const q = i / n; g.lineTo(q * L, ej(q) + gr(q) * k + d); } g.closePath(); };
  traza(1, 0); g.lineJoin = 'round'; g.strokeStyle = '#0f3d22'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#2f8f4a'; g.fill(); traza(0.8, -0.9); g.fillStyle = '#4cc46c'; g.fill(); traza(0.24, -3.2); g.fillStyle = 'rgba(190,255,200,.55)'; g.fill();
  const m = Math.max(1, Math.floor((L - 34) / 30)); for (let i = 0; i < m; i++) { const x = 20 + i * 30, q = x / L, r = gr(q), y = ej(q); g.fillStyle = '#b85f7e'; g.beginPath(); g.ellipse(x, y + 0.6, 9, r * 0.66, 0, 0, TAU); g.fill(); g.fillStyle = '#ee9ab4'; g.beginPath(); g.ellipse(x, y - 0.3, 8, r * 0.54, 0, 0, TAU); g.fill(); g.strokeStyle = '#c56f8d'; g.lineWidth = 1; g.beginPath(); for (const d of [-3.4, 0, 3.4]) { g.moveTo(x + d, y - r * 0.42); g.quadraticCurveTo(x + d + 1.4, y, x + d, y + r * 0.36); } g.stroke(); }
  if (L > 34) { const x = L - 15, q = x / L, r = gr(q) + 1.4, y = ej(q); g.fillStyle = '#7a1f2c'; g.beginPath(); g.roundRect(x - 5, y - r, 10, r * 2, 3); g.fill(); g.fillStyle = '#c93a4c'; g.beginPath(); g.roundRect(x - 4, y - r + 1, 8, r * 1.5, 2.5); g.fill(); }
}
function pcAir(Q, cx, cy) {
  const g = ctx;
  if (Q.pcCh > 0) {   // carga del Makankosappo: chispas en espiral en los dedos
    const p = 1 - Q.pcCh / PC_CH, hx = Q.x + Math.cos(Q.angle) * 8 - cx, hy = Q.y + Math.sin(Q.angle) * 8 - cy;
    g.save(); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.5 + 0.5 * p; const s = 10 + p * 14; g.drawImage(rkGlowSpr(PC_K), hx - s, hy - s, s * 2, s * 2);
    g.strokeStyle = `rgb(${PC_P})`; g.lineWidth = 1.5; g.globalAlpha = 0.8;
    for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i <= 20; i++) { const q = i / 20, a = game.t * 18 + k * Math.PI + q * 6, rr = (1 - q) * (16 + p * 10); g.lineTo(hx + Math.cos(a) * rr, hy + Math.sin(a) * rr); } g.stroke(); }
    g.restore();
  }
  if (Q.pcArm > 0) {   // brazo elástico estirado
    const sx = Q.x - cx + Math.cos(Q.angle) * 6 - Math.sin(Q.angle) * 10, sy = Q.y - cy + Math.sin(Q.angle) * 6 + Math.cos(Q.angle) * 10;
    const out = Q.pcArm > 0.32 ? rkOut((0.5 - Q.pcArm) / 0.18) : Q.pcArm / 0.32, tx = sx + (Q.pcAX - cx - sx) * out, ty = sy + (Q.pcAY - cy - sy) * out;
    if (artGet('fx-brazo')) {   // brazo y mano modelados, con sus manchas rosas
      const L = Math.hypot(tx - sx, ty - sy), a = Math.atan2(ty - sy, tx - sx); const fino = clamp(L / 90, 0.62, 1); if (L > 8) { g.save(); g.globalAlpha = 0.3; g.translate(sx + 6, sy + 12); g.rotate(a); g.drawImage(cdSoft('0,0,0'), -8, -11, L + 24, 22); g.restore(); if (out < 1 && Q.pcArm > 0.32) { g.save(); g.fillStyle = '#eafff0'; for (let i = 0; i < 6; i++) { const l = (i - 2.5) * 7, d = L * (0.25 + 0.5 * srnd(i, 1281)); g.globalAlpha = 0.7 * (1 - out); efPuaR(g, sx + Math.cos(a) * d - Math.sin(a) * l, sy + Math.sin(a) * d + Math.cos(a) * l, sx + Math.cos(a) * (d + 60 * (1 - out) + 18) - Math.sin(a) * l, sy + Math.sin(a) * (d + 60 * (1 - out) + 18) + Math.cos(a) * l, 1.6); } g.restore(); } g.save(); g.translate(sx, sy); g.rotate(a); g.scale(1, fino); pcBrazo(g, L, Q.pcArm > 0.32 ? 1 - out : 0); g.restore(); }
      if (Q.pcArm > 0.32) drawPalm(tx, ty, a, 16 * (0.7 + 0.3 * fino), '#4cc46c'); else { drawFist(tx, ty, a, 14.5 * (0.7 + 0.3 * fino), '#4cc46c'); const v = (0.32 - Q.pcArm) / 0.16; if (v < 1) { g.save(); efOnda(g, Q.pcAX - cx, Q.pcAY - cy, 14 + 34 * easeOut(v), v, '#7dffa0', 0.9 * (1 - v), true); g.restore(); } }
    } else { g.save(); g.lineCap = 'round'; g.strokeStyle = '#14532d'; g.lineWidth = 8; g.beginPath(); g.moveTo(sx, sy); g.lineTo(tx, ty); g.stroke();
    g.strokeStyle = '#4ade80'; g.lineWidth = 5.5; g.stroke();
    const L = Math.hypot(tx - sx, ty - sy); for (let s = 18; s < L - 10; s += 26) { const q = s / (L || 1); hcirc(sx + (tx - sx) * q, sy + (ty - sy) * q, 1.6, '#f9a8d4'); }
    hcirc(tx, ty, 6, '#4ade80', '#14532d', 1.4);
    g.restore(); }
  }
  if (Q.pcUlt > 0) {   // esferas de ki de la Hellzone Grenade
    const el = PC_ULT - Q.pcUlt; if (el > 1.7) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < PC_N; i++) {
      const [px, py, vis] = pcOrbPos(Q, i, el); if (!vis) continue;
      const pul = 1 + 0.12 * Math.sin(game.t * 12 + i), s = 15 * pul, x = px - cx, y = py - cy; { const [qx, qy] = pcOrbPos(Q, i, Math.max(0, el - 0.05)), v = Math.hypot(px - qx, py - qy); g.globalCompositeOperation = 'source-over'; if (v > 3) { g.save(); g.translate(x, y); g.rotate(Math.atan2(qy - py, qx - px)); g.globalAlpha = 0.6; g.drawImage(cdSoft('255,190,40'), 0, -s * 0.8, Math.min(90, v * 4), s * 1.6); g.restore(); } g.globalAlpha = 0.28; g.drawImage(cdSoft('20,10,0'), x - s + 8, y - s + 22, s * 2, s * 2); const ok = efBola(g, x, y, s, '#ffc21f', 1, i, i); g.globalCompositeOperation = 'lighter'; if (ok) continue; }
      g.globalAlpha = 0.55; g.drawImage(rkGlowSpr(PC_K), x - s * 1.8, y - s * 1.8, s * 3.6, s * 3.6);
      g.globalAlpha = 1; g.drawImage(rkGlowSpr(PC_W), x - s * 0.6, y - s * 0.6, s * 1.2, s * 1.2);
    }
    if (el > 0.9 && el < 1.5) {   // red de luz entre las esferas antes de caer
      g.globalAlpha = 0.25 * Math.min(1, (el - 0.9) / 0.3); g.strokeStyle = `rgb(${PC_K})`; g.lineWidth = 1.2; g.beginPath();
      for (let i = 0; i < PC_N; i++) { const [ax, ay] = pcOrbPos(Q, i, el), [bx, by] = pcOrbPos(Q, (i + 5) % PC_N, el); g.moveTo(ax - cx, ay - cy); g.lineTo(bx - cx, by - cy); } g.stroke();
    }
    g.restore();
  }
}
function pcGround(Q, cx, cy) {
  if (!(Q.pcUlt > 0)) return;
  const el = PC_ULT - Q.pcUlt; if (el < 0.5 || el > 1.7) return;
  const g = ctx, x = Q.pcUX - cx, y = Q.pcUY - cy, R = PC_UR * (Q.pcEvoUlt ? 1.2 : 1) + 50, p = Math.min(1, (el - 0.5) / 0.4);
  g.save(); g.globalAlpha = 0.4 * p; g.drawImage(cdSoft('46,24,0'), x - R * 1.1, y - R * 1.1, R * 2.2, R * 2.2);   // el suelo se queda en penumbra y cada esfera le echa su charco de luz; nada de cúpula
  for (let i = 0; i < PC_N; i++) { const [px, py, vis] = pcOrbPos(Q, i, el); if (!vis) continue; const X = px - cx, Y = py - cy + 14, z = 44 + 5 * Math.sin(game.t * 9 + i); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.5 * p; g.drawImage(cdSoft('255,176,30'), X - z, Y - z * 0.8, z * 2, z * 1.6); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * p; g.drawImage(cdSoft('255,220,110'), X - z * 0.6, Y - z * 0.5, z * 1.2, z); }
  g.globalCompositeOperation = 'source-over'; const n = OPT.fx === 'bajo' ? 8 : 22; for (let i = 0; i < n; i++) { const a = i * 2.39996, d = R * Math.sqrt((i + 0.5) / n) * 0.92, h = Math.abs(Math.sin(game.t * (9 + 5 * srnd(i, 5511)) + i)) * 9 * p + 5 * p; g.globalAlpha = 0.25 * p; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + Math.cos(a) * d + 2, y + Math.sin(a) * d + 3, 4, 2.4, 0, 0, TAU); g.fill(); g.globalAlpha = p; efPiedra(g, x + Math.cos(a) * d, y + Math.sin(a) * d - h, 3 + 3.5 * srnd(i, 5512), i, game.t * 3 + i, 1); }   // guijarros que saltan con la presión del ki
  g.restore();
}

AIX.piccolo = {
  shoot: pcShoot, ab: pcBeam, sec: pcArm, ult: pcUlt, tick: pcTick, air: pcAir, ground: pcGround,
  abEvo() { P.pcEvoAb = true; }, ultEvo() { P.pcEvoUlt = true; },
  bar() { return P.pcUlt > 0 ? [P.pcUlt / PC_ULT, '#fde047', 'Hellzone Grenade'] : P.pcCh > 0 ? [1 - P.pcCh / PC_CH, '#c084fc', 'Makankosappo'] : [1, '#fde047', 'Ráfagas de ki']; },
};
