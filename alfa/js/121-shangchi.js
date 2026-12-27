'use strict';
// =============================================================== Shang-Chi (Marvel) — personaje nuevo, id `shangchi`
// Maestro de kung-fu con los Diez Anillos: diez aros de hierro en los antebrazos (cinco en cada uno) que brillan en azul
// y que él lanza, encadena y hace girar a su alrededor.
//  · Ficha: pelo negro corto, chaqueta roja con escamas doradas de dragón (el traje de Ta Lo) y los anillos en los
//    antebrazos. Los anillos que están fuera desaparecen del brazo: siempre se ve cuántos le quedan.
//  · Disparo: lanza un anillo con un puñetazo (brazos alternos); golpea a la ida y vuelve al brazo.
//  · Habilidad «Látigo de anillos»: los diez anillos se encadenan en un látigo de energía y barren un arco delante.
//  · C «Barrera de anillos» (evolución): los anillos giran a su alrededor, golpean a quien se acerca y paran las balas.
//  · Ulti «Los Diez Anillos»: los diez anillos suben, forman un halo gigante sobre él y caen uno tras otro sobre los
//    enemigos más fuertes; al final vuelven todos a la vez con una onda.
// Campos sincronizados: sqWhip/sqWA (látigo), sqOrb (barrera), sqUlt (ulti). Prefijo `sq`.
const SQ_B = '96,165,250', SQ_BL = '191,219,254', SQ_W = '255,255,255', SQ_G = '251,191,36';
const SQ_WHIP_T = 0.42, SQ_ULT_T = 3.4;

// ---------------------------------------------------------------- un anillo visto desde arriba (hierro con energía azul)
function sqRing(g, R, glow, rot) {
  if (glow > 0 && !artGet('fx-anillo')) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, glow); g.drawImage(rkGlowSpr(SQ_B), -R * 2.2, -R * 2.2, R * 4.4, R * 4.4); g.restore(); }
  const im = artGet('fx-anillo'); if (im) {   // anillo de hierro forjado (arte/enseres.py) y su vena de luz
    const s = R * 1.28; if (R > 14 && OPT.fx !== 'bajo') { const q = g.globalAlpha; g.globalAlpha = q * 0.4; g.filter = 'none'; g.drawImage(im, -s + R * 0.12, -s + R * 0.2, s * 2, s * 2); g.globalAlpha = q; } if (R > 14 && EF_CLAROS.has(curBiome)) { const q = g.globalAlpha, z = R * 1.5, h = efEstHoja('sqhondo', 128, (c, H) => { const l = c.createRadialGradient(0, 0, H * 0.4, 0, 0, H); l.addColorStop(0, 'rgba(8,24,56,0)'); l.addColorStop(0.42, 'rgba(8,24,56,.62)'); l.addColorStop(1, 'rgba(8,24,56,0)'); c.fillStyle = l; c.fillRect(-H, -H, H * 2, H * 2); }); g.globalAlpha = q * 0.9; g.drawImage(h, -z, -z, z * 2, z * 2); g.globalAlpha = q; }   // sobre nieve o arena clara, un cerco hondo para que el hierro no se lave
    g.save(); g.rotate(rot || 0); g.drawImage(im, -s, -s, s * 2, s * 2); g.restore();
    if (glow > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= Math.min(1, glow) * (EF_CLAROS.has(curBiome) ? 0.14 : 0.5); const h = R * 2.1; g.drawImage(rkGlowSpr(SQ_B), -h, -h, h * 2, h * 2); g.restore(); } return;
  }
  const w = Math.max(1.6, R * 0.34);
  g.lineWidth = w + 2; g.strokeStyle = '#0b1220'; efCirc(g, 0, 0, R);   // contorno
  g.lineWidth = w; g.strokeStyle = '#475569'; g.stroke();                                              // hierro
  g.lineWidth = w * 0.45; g.strokeStyle = glow > 0 ? `rgb(${SQ_B})` : '#64748b'; g.stroke();           // vena de energía
  g.lineWidth = Math.max(0.8, w * 0.28); g.strokeStyle = 'rgba(255,255,255,.75)';                    // brillo arriba a la izquierda
  g.beginPath(); g.arc(0, 0, R, Math.PI * 1.05, Math.PI * 1.55); g.stroke();
  g.fillStyle = '#0b1220'; for (let k = 0; k < 4; k++) { const a = (rot || 0) + k * TAU / 4; g.beginPath(); g.arc(Math.cos(a) * R, Math.sin(a) * R, w * 0.32, 0, TAU); g.fill(); }   // remaches: se ve el giro
}
function sqRingsOut(Q) {   // cuántos anillos no están en los brazos ahora mismo
  if (Q.sqUlt > 0 || Q.sqOrb > 0 || Q.sqWhip > 0) return 10;
  let n = 0; for (const b of bullets) if (b.style === 'sqring' && !b.dead) n++;
  return Math.min(10, n);
}

// ---------------------------------------------------------------- ficha
HEROES.shangchi = { head: '#f1c9a0', suit: '#b91c1c', line: '#3f0a0a', fist: '#f1c9a0',
  back(g) {
    const r = g.r;
    // espalda de la chaqueta: escamas doradas de dragón sobre el rojo
    hell(-r * 0.55, 0, r * 0.75, r * 1.05, 0, '#991b1b', '#3f0a0a', 1.4);
    ctx.strokeStyle = 'rgba(251,191,36,.7)'; ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) for (let j = -2; j <= 2; j++) { const x = -r * 0.25 - i * r * 0.32, y = j * r * 0.32 + (i % 2) * r * 0.16; if (Math.abs(y) > r * 0.85) continue; ctx.beginPath(); ctx.arc(x, y, r * 0.16, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke(); }
    hpoly([[-r * 0.15, -r * 0.3], [-r * 0.05, 0], [-r * 0.15, r * 0.3], [-r * 0.32, 0]], '#111827');   // cuello negro
  },
  weapon(g) {   // puños en guardia de kung-fu; los anillos que quedan, apilados en los antebrazos
    const Q = g.o.pl, out = Q ? sqRingsOut(Q) : 0, onArm = 10 - out, r = g.r;
    const sw = g.o.swing || 1, punch = g.rc;   // el brazo del lado del lanzamiento sale hacia delante
    for (const s of [-1, 1]) {
      const ext = (s === sw ? punch * 9 : 0), fwd = s === 1 ? 0 : 3;   // guardia: la izquierda un poco más adelantada
      const sx = -2, sy = s * r * 0.88, hx = r + 4 + fwd + ext, hy = s * r * (0.55 - ext * 0.02);
      ctx.strokeStyle = '#3f0a0a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 6; ctx.stroke(); ctx.lineCap = 'butt';
      // anillos del antebrazo (5 como mucho por brazo), apilados junto a la muñeca, por fuera de la cabeza
      const n = Math.max(0, Math.min(5, s === -1 ? Math.ceil(onArm / 2) : Math.floor(onArm / 2)));
      const ang = Math.atan2(hy - sy, hx - sx), ux = Math.cos(ang), uy = Math.sin(ang), px = -uy, py = ux;
      if (n > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(g.t * 5 + s); ctx.drawImage(rkGlowSpr(SQ_B), hx - ux * 7 - 9, hy - uy * 7 - 9, 18, 18); ctx.restore(); }
      for (let k = 0; k < n; k++) {
        const d = 4.5 + k * 2.3, cx = hx - ux * d, cy = hy - uy * d, L = 4.4;
        ctx.strokeStyle = '#0b1220'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(cx - px * L, cy - py * L); ctx.lineTo(cx + px * L, cy + py * L); ctx.stroke();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${SQ_B},${0.7 + 0.3 * Math.sin(g.t * 6 + k)})`; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
      }
      hhand(hx, hy, '#f1c9a0', '#3f0a0a', 4.3);
    }
  },
  top(g) {   // pelo negro corto, peinado hacia atrás con un mechón
    const r = g.r;
    hair(r, '#0f0f12', 1.15, '#000');
    ctx.strokeStyle = 'rgba(148,163,184,.35)'; ctx.lineWidth = 1; ctx.beginPath();
    for (const v of [-0.45, -0.15, 0.15, 0.45]) { ctx.moveTo(r * 0.2, v * r * 0.8); ctx.quadraticCurveTo(-r * 0.3, v * r, -r * 0.85, v * r * 1.1); } ctx.stroke();
    hpoly([[r * 0.42, -r * 0.42], [r * 0.62, -r * 0.1], [r * 0.3, -r * 0.05]], '#0f0f12');   // mechón sobre la frente
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.42, r * 0.3, r * 0.1, -0.5, 0, TAU); ctx.fill();
  },
  face(g) { const r = g.r; heyes(r, g.o, '#1c1410', 2.3, 0.56, 0.3); ctx.strokeStyle = '#0f0f12'; ctx.lineWidth = 1.3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.42, s * r * 0.16); ctx.lineTo(r * 0.5, s * r * 0.46); ctx.stroke(); } },
};

// ---------------------------------------------------------------- disparo: un anillo que va y vuelve
AIB.sqring = {
  draw(b, x, y) {
    const g = ctx, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp, R = b.r;
    g.save(); g.globalCompositeOperation = 'lighter';   // estela: copias que se apagan
    for (let i = 1; i <= 4; i++) { g.globalAlpha = 0.22 * (1 - i / 5); g.strokeStyle = `rgb(${SQ_B})`; g.lineWidth = R * 0.5; efCirc(g, x - ux * i * 9, y - uy * i * 9, R * (1 - i * 0.06)); }
    g.restore();
    g.save(); g.translate(x, y); sqRing(g, R * 1.1, 0.9, game.t * 18 + (b.rot || 0)); g.restore();
  },
  hit(b, e) {
    rkSparks(e.x, e.y, 5, 260, SQ_BL, Math.atan2(b.vy, b.vx), 0.9);
    rkRing(e.x, e.y, e.r * 0.6, e.r + 22, 0.2, 3, SQ_B, 0);
    rkGlow(e.x, e.y, 30, 0.12, SQ_B);
  },
};

// ---------------------------------------------------------------- Látigo de anillos (clic derecho)
function sqWhip() {
  const Q = P, L = 235 * (P.sqWhipEvo ? 1.35 : 1), arc = 1.15, dmg = 48 * P.wDmg * (P.sqWhipEvo ? 1.3 : 1);
  P.sqWhip = SQ_WHIP_T; P.sqWA = P.angle; P.sqWL = L;
  const a0 = P.angle;
  for (const e of enemies) {
    if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy);
    if (d > L + e.r) continue;
    const da = Math.atan2(Math.sin(Math.atan2(dy, dx) - a0), Math.cos(Math.atan2(dy, dx) - a0));
    if (Math.abs(da) > arc + 0.15 && d > 40) continue;
    const t = clamp((da + arc) / (2 * arc), 0, 1) * SQ_WHIP_T * 0.8;   // el golpe llega cuando pasa el látigo
    later(t, () => withPlayer(Q, () => {
      if (e.dead) return; const nx = (e.x - P.x) / (Math.hypot(e.x - P.x, e.y - P.y) || 1), ny = (e.y - P.y) / (Math.hypot(e.x - P.x, e.y - P.y) || 1);
      onHit(e, dmg, nx, ny, 70); stun(e, 0.45);
      rkSparks(e.x, e.y, 6, 300, SQ_BL); rkRing(e.x, e.y, 6, 40, 0.22, 4, SQ_B, 0); rkGlow(e.x, e.y, 44, 0.15, SQ_B);
    }));
  }
  if (P.sqWhipEvo) later(SQ_WHIP_T * 0.5, () => withPlayer(Q, () => { kfx({ k: 'sqarc', x: P.x, y: P.y, a: a0, L, arc, life: 1.2 }); }));
  kfx({ k: 'sqarc', x: P.x, y: P.y, a: a0, L, arc, life: 1.1 });
  game.shake = Math.max(game.shake, 6); sfx('swing'); later(0.12, () => sfx('punch'));
}

// ---------------------------------------------------------------- Barrera de anillos (C)
function sqBarrier() {
  P.sqOrb = 3.5; P._sqOrbHit = new Map();
  rkRing(P.x, P.y, 10, 70, 0.3, 4, SQ_B, 0); rkGlow(P.x, P.y, 80, 0.2, SQ_B);
  rfx({ k: 'sqword', x: P.x, y: P.y + 86, w: '十環', life: 0.9, rot: 0 });
  sfx('magic');
}
const SQ_ORB_R = 58;
function sqOrbPos(Q, k) { const a = game.t * 6.5 + k * TAU / 10, rr = SQ_ORB_R + Math.sin(game.t * 3 + k * 2.1) * 6; return [Q.x + Math.cos(a) * rr, Q.y + Math.sin(a) * rr, a]; }

// ---------------------------------------------------------------- Los Diez Anillos (ulti)
function sqUltPos(Q, k, el) {   // halo sobre él: los anillos giran despacio en un círculo grande
  const R = 34 + 50 * rkOut(Math.min(1, el / 0.55)), a = el * 1.6 + k * TAU / 10;
  return [Q.x + Math.cos(a) * R, Q.y + Math.sin(a) * R * 0.92];
}
function sqUlt() {
  const Q = P, n = 10, R = 88 * (P.sqUltEvo ? 1.3 : 1), dmg = 82 * P.wDmg * (P.sqUltEvo ? 1.35 : 1);
  P.sqUlt = SQ_ULT_T;
  cutin('¡LOS DIEZ ANILLOS!', 'El poder de diez anillos de hierro');
  rkRing(P.x, P.y, 10, 120, 0.5, 6, SQ_B, 0); rkGlow(P.x, P.y, 140, 0.35, SQ_B); game.shake = Math.max(game.shake, 6); sfx('magic');
  for (let i = 0; i < n; i++) later(0.65 + i * 0.17, () => withPlayer(Q, () => {
    const list = enemies.filter(e => !e.dead && d2(e.x, e.y, P.x, P.y) < 680 * 680).sort((a, b) => b.hp - a.hp);
    const e = list[i % Math.max(1, list.length)];
    const ang = P.angle + (i - 4.5) * 0.35, tx = e ? e.x : P.x + Math.cos(ang) * 240, ty = e ? e.y : P.y + Math.sin(ang) * 240;
    const [sx, sy] = sqUltPos(P, i, 0.65 + i * 0.17);
    rfx({ k: 'sqfly', x: sx, y: sy, x1: tx, y1: ty, life: 0.3, seed: i });
    later(0.3, () => withPlayer(Q, () => {
      for (const o of enemies) if (!o.dead && d2(o.x, o.y, tx, ty) < (R + o.r) ** 2) { const d = Math.hypot(o.x - tx, o.y - ty) || 1; onHit(o, dmg, (o.x - tx) / d, (o.y - ty) / d, 40); stun(o, 0.5); }
      sqSlam(tx, ty, R, 1);
    }));
  }));
  later(SQ_ULT_T - 0.45, () => withPlayer(Q, () => {   // los diez vuelven a la vez: onda final
    const RR = 220 * (P.sqUltEvo ? 1.3 : 1);
    for (const o of enemies) if (!o.dead && d2(o.x, o.y, P.x, P.y) < (RR + o.r) ** 2) { const d = Math.hypot(o.x - P.x, o.y - P.y) || 1; onHit(o, 60 * P.wDmg, (o.x - P.x) / d, (o.y - P.y) / d, 120); }
    rkRing(P.x, P.y, 20, RR, 0.5, 9, SQ_B, 6); rkRing(P.x, P.y, 10, RR * 0.7, 0.4, 5, SQ_W, 0); rkGlow(P.x, P.y, RR * 0.9, 0.3, SQ_B);
    rkSparks(P.x, P.y, 18, 520, SQ_BL);
    game.shake = Math.max(game.shake, 14); game.flash = Math.max(game.flash || 0, 0.25); sfx('boom');
  }));
}
function sqSlam(x, y, R, s) {   // impacto de un anillo gigante contra el suelo
  kfx({ k: 'sqmark', x, y, R: R * 0.55, life: 1.3, rot: Math.random() * TAU });
  rkGlow(x, y, R * 1.3, 0.22, SQ_B); rkGlow(x, y, R * 0.5, 0.12, SQ_W);
  rkRing(x, y, R * 0.3, R * 1.15, 0.42, 7 * s, SQ_B, 4); rkRing(x, y, 4, R * 0.7, 0.28, 3, SQ_W, 0);
  rkSparks(x, y, Math.round(10 * s), 420, SQ_BL);
  for (let i = 0; i < 6; i++) rkChunk(x, y, Math.random() * TAU, rand(120, 260), i % 2 ? '#475569' : '#334155');
  game.shake = Math.max(game.shake, 10); sfx('boom');
}

// ---------------------------------------------------------------- tick (anfitrión): barrera y temporizadores
function sqTick(dt) {
  if (P.sqWhip > 0) P.sqWhip = Math.max(0, P.sqWhip - dt);
  if (P.sqUlt > 0) P.sqUlt = Math.max(0, P.sqUlt - dt);
  if (P.sqOrb > 0) {
    P.sqOrb = Math.max(0, P.sqOrb - dt);
    const hitT = P._sqOrbHit || (P._sqOrbHit = new Map());
    for (let k = 0; k < 10; k++) {
      const [x, y] = sqOrbPos(P, k);
      for (const e of enemies) {
        if (e.dead || d2(e.x, e.y, x, y) > (e.r + 11) ** 2) continue;
        if ((hitT.get(e) || 0) > game.t) continue; hitT.set(e, game.t + 0.28);
        const d = Math.hypot(e.x - P.x, e.y - P.y) || 1; onHit(e, 14 * P.wDmg, (e.x - P.x) / d, (e.y - P.y) / d, 45);
        rkSparks(x, y, 3, 220, SQ_BL);
      }
    }
    for (const b of ebullets) {   // las balas que entran en el remolino se paran en seco
      if (b.dead || d2(b.x, b.y, P.x, P.y) > (SQ_ORB_R + 14) ** 2) continue;
      b.dead = true; b.life = 0; rkSparks(b.x, b.y, 3, 160, SQ_BL); rkGlow(b.x, b.y, 18, 0.1, SQ_B);
    }
  }
}

// ---------------------------------------------------------------- dibujo en el aire (látigo, barrera, halo de la ulti)
function sqAir(Q, cx, cy) {
  const g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (Q.sqWhip > 0) {   // los diez anillos encadenados barren el arco
    const p = 1 - Q.sqWhip / SQ_WHIP_T, arc = 1.15, L = Q.sqWL || 235, a0 = Q.sqWA !== undefined ? Q.sqWA : Q.angle;
    const e = rkOut(Math.min(1, p * 1.25)), a = a0 - arc + 2 * arc * e, ext = Math.min(1, p * 4) * (p > 0.8 ? 1 - (p - 0.8) * 2.5 : 1);
    const cola = p > 0.55 ? 1 - (p - 0.55) / 0.45 : 1;   // cada anillo deja su propia estela, más larga cuanto más lejos de la mano
    // la cadena: 10 anillos con un hilo de energía, un poco curvada por la inercia
    const pts = [];
    for (let k = 0; k < 10; k++) { const q = (k + 1) / 10, lag = -q * q * 0.32 * (p < 0.85 ? 1 : 0), aa = a + lag; pts.push([x + Math.cos(aa) * (18 + (L - 18) * q * ext), y + Math.sin(aa) * (18 + (L - 18) * q * ext)]); }
    if (ext > 0.05) for (let k = OPT.fx === 'bajo' ? 5 : 2; k < 10; k++) { const q = (k + 1) / 10, aa = a - q * q * 0.32 * (p < 0.85 ? 1 : 0), b = Math.min(1.55, aa - a0 + arc) * (0.45 + 0.55 * q) * cola; if (b > 0.06) alCola(g, x, y, 18 + (L - 18) * q * ext, aa, b, k === 9 ? 9 : 3 + k * 0.35, k === 9 ? '#5fb4ff' : k % 2 ? '#ffc65a' : '#79c4ff', (k === 9 ? 1 : 0.7) * ext); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${SQ_BL},.9)`; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); for (const [px, py] of pts) g.lineTo(px, py); g.stroke();
    g.strokeStyle = `rgba(${SQ_B},.45)`; g.lineWidth = 7; g.stroke(); g.restore();
    pts.forEach(([px, py], k) => { g.save(); g.translate(px, py); sqRing(g, 8 + k * 0.35, 0.8, game.t * 20 + k); g.restore(); });
  }
  if (Q.sqOrb > 0) {   // remolino de anillos alrededor
    const fin = Math.min(1, Q.sqOrb / 0.3), st = Math.min(1, (3.5 - Q.sqOrb) / 0.25), k0 = Math.min(fin, st);
    const rr = SQ_ORB_R * k0, low = OPT.fx === 'bajo'; for (let k = 0; k < 10; k++) { const a = game.t * 6.5 + (k - 0.4) * TAU / 10; g.save(); g.globalAlpha = 0.5 * k0; g.drawImage(cdSoft('30,100,225'), x + Math.cos(a) * rr - 26, y + Math.sin(a) * rr - 26, 52, 52); g.restore(); }
    for (let k = 0; k < 10; k++) { const a = game.t * 6.5 + k * TAU / 10; if (!low || k % 2) alCola(g, x, y, rr, a - 0.12, 1, 8, k % 2 ? '#3f8cff' : '#7fc0ff', 0.9 * k0); }   // cada anillo arrastra su cola de energía
    if (!low) for (let k = 0; k < 3; k++) { const h = Math.floor(game.t * 16) + k * 5, a = srnd(h, 9581) * TAU, b = a + 0.9 + srnd(h, 9582); efRayito(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr, x + Math.cos(b) * rr, y + Math.sin(b) * rr, '170,215,255', h); }
    for (let k = 0; k < 10; k++) { const a = game.t * 6.5 + k * TAU / 10, X = x + Math.cos(a) * rr, Y = y + Math.sin(a) * rr; g.save(); g.translate(X, Y); g.globalAlpha = 0.45 * k0; g.drawImage(cdSoft('0,8,30'), -13, -7, 30, 30); g.globalAlpha = 1; g.rotate(a); g.scale(0.42 + 0.58 * Math.abs(Math.cos(game.t * 5 + k * 0.63)), 1); sqRing(g, 13.5, 0.35, 0); g.restore(); }   // voltean mientras giran
  }
  if (Q.sqUlt > 0) {   // halo de los diez anillos que se van soltando
    const el = SQ_ULT_T - Q.sqUlt, gone = Math.min(10, Math.floor(Math.max(0, el - 0.65) / 0.17) + (el >= 0.65 ? 1 : 0)), back = el > SQ_ULT_T - 0.45;
    const up = rkOut(Math.min(1, el / 0.55));
    g.save(); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.35 * up * (back ? 0 : 1); g.drawImage(rkGlowSpr(SQ_B), x - 120, y - 120, 240, 240);
    // mandala: líneas entre los anillos que quedan
    if (OPT.fx !== 'bajo') for (let k = gone; k < 10; k++) { const q = (k + 3) % 10; if (q < gone) continue; const [px, py] = sqUltPos(Q, k, el), [qx, qy] = sqUltPos(Q, q, el); efRelamp(g, px - cx, py - cy - 10 * up, qx - cx, qy - cy - 10 * up, SQ_B, k * 7 + Math.floor(game.t * 14) * 0.7, 0.5 * up, 2.2, 14, 0); }
    g.restore();
    if (!back) for (let k = gone; k < 10; k++) { const [px, py] = sqUltPos(Q, k, el); g.save(); g.translate(px - cx, py - cy - 10 * up); sqRing(g, 11 + 11 * up, 0.5 + 0.2 * Math.sin(game.t * 10 + k), game.t * 8 + k); g.restore(); }
    if (back) {   // vuelven todos al brazo en espiral
      const f = Math.min(1, (el - (SQ_ULT_T - 0.45)) / 0.35);
      for (let k = 0; k < 10; k++) { const a = k * TAU / 10 + f * 4, rr = 180 * (1 - rkOut(f)); g.save(); g.translate(x + Math.cos(a) * rr, y + Math.sin(a) * rr); sqRing(g, 10, 1, game.t * 20); g.restore(); }
    }
  }
}

aiReg('sq', {
  air(o, f, x, y, g) {
    if (o.k === 'sqfly') {   // anillo gigante que sube en arco y cae sobre su blanco (con su sombra en el suelo)
      const x1 = o.x1 - (o.x - x), y1 = o.y1 - (o.y - y), p = f * f, px = x + (x1 - x) * p, py = y + (y1 - y) * p, z = Math.sin(Math.PI * Math.min(1, f)) * 70 * (1 - f * 0.4);
      const R = 18 + 24 * f;
      g.save(); g.globalAlpha = 0.35; g.fillStyle = '#020617'; g.beginPath(); g.ellipse(px, py, R * 0.9, R * 0.45, 0, 0, TAU); g.fill(); g.restore();
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgb(${SQ_B})`; g.lineCap = 'round'; g.globalAlpha = 0.5; g.lineWidth = 9;
      g.beginPath(); for (let i = 0; i <= 8; i++) { const q = Math.max(0, p - 0.3 + i / 8 * 0.3), qq = Math.sqrt(q * 1) ; void qq; const zz = Math.sin(Math.PI * Math.min(1, Math.sqrt(q))) * 70; const lx = x + (x1 - x) * q, ly = y + (y1 - y) * q - zz; i ? g.lineTo(lx, ly) : g.moveTo(lx, ly); } g.stroke(); g.restore();
      g.save(); g.translate(px, py - z); g.scale(1, 0.75 + 0.25 * f); sqRing(g, R, 0.45, game.t * 22 + o.seed); g.restore();
    } else if (o.k === 'sqword') {
      g.save(); const s = rkBack(Math.min(1, f * 6)), al = f > 0.65 ? 1 - (f - 0.65) / 0.35 : 1;
      g.translate(x, y - f * 14); g.rotate(o.rot); g.scale(s, s); g.globalAlpha = al;
      g.font = '900 20px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 5; g.strokeStyle = '#0b1220'; g.strokeText(o.w, 0, 0); g.fillStyle = `rgb(${SQ_BL})`; g.fillText(o.w, 0, 0);
      g.restore();
    }
  },
  ground(o, f, x, y, g) {
    if (o.k === 'sqmark') {   // aro quemado en el suelo con grietas que brillan en azul y se apagan
      const al = f < 0.1 ? f / 0.1 : 1 - (f - 0.1) / 0.9;
      g.globalAlpha = al; efCrater(g, x, y, o.R / 88, o.rot);   // losas hundidas por el anillo, con la energía azul asomando por las juntas
      g.save(); g.translate(x, y); g.rotate(o.rot); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (0.6 - f * 0.4); g.drawImage(rkGlowSpr(SQ_B), -o.R * 1.3, -o.R * 1.3, o.R * 2.6, o.R * 2.6); g.restore();
      if (f < 0.7) for (let k = 0; k < (OPT.fx === 'bajo' ? 2 : 5); k++) { const a = o.rot + k * TAU / 5 + 0.3; efRelamp(g, x + Math.cos(a) * o.R * 0.5, y + Math.sin(a) * o.R * 0.5, x + Math.cos(a) * o.R * 1.6, y + Math.sin(a) * o.R * 1.6, SQ_B, k * 5 + Math.floor(game.t * 16) + o.rot, (0.7 - f) * 1.3, 2.6, 0, 1); }
    } else if (o.k === 'sqarc') {   // surco del látigo en el suelo
      const al = 1 - f;
for (const [q, w] of [[0.78, 0.5], [1, 0.8]]) efArco(g, x, y, o.L * q, 0.62 + 0.3 * f, '#cfb58c', w * al, o.a, o.arc * 2);   // tierra que levanta el látigo
    }
  },
});

AIX.shangchi = {
  ab: sqWhip, sec: sqBarrier, ult: sqUlt, tick: sqTick, air: sqAir,
  abEvo() { P.sqWhipEvo = true; }, ultEvo() { P.sqUltEvo = true; },
  bar() { const out = sqRingsOut(P); return P.sqUlt > 0 ? [P.sqUlt / SQ_ULT_T, '#60a5fa', '¡Los Diez Anillos!'] : P.sqOrb > 0 ? [P.sqOrb / 3.5, '#93c5fd', 'Barrera de anillos'] : [(10 - out) / 10, '#60a5fa', `Anillos: ${10 - out}/10`]; },
};
