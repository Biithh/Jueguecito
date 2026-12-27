'use strict';
// =============================================================== Mono dardero (inspirado en el mono de Bloons TD)
// Ficha: cabeza de pelo marrón con mechón, cara color melocotón en forma de corazón, orejas grandes y redondas, cola
// enroscada; lanza los dardos con la mano (la mano se queda vacía justo al tirar y coge otro dardo). Dardos de punta de
// acero, palo de madera y plumas rojas; al dar, el estallido dentado blanco de «¡POP!» de los globos, y si el mob muere,
// un «POP» grande con trozos de goma del color del mob. Triple dardo: lleva 3 dardos en abanico en la mano y al activarlo
// salta un abanico de dardos. Ulti: bolas de pinchos de hierro que ruedan (con sombra, estela y chispas al rebotar).
// C: piel de plátano dibujada en el suelo. Solo es aspecto: no cambia daños, tiempos ni equilibrio. Prefijo `dm`.
const DM_FUR = '#8a5a2e', DM_FUR_D = '#5b3717', DM_FACE = '#f3c99a', DM_LINE = '#3b2410';

// ---------------------------------------------------------------- dibujo de un dardo (x, y en la punta trasera; mira a +x)
function dmDart(g, x, y, s) {
  s = s || 1;
  g.fillStyle = '#b91c1c'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5 * s, y - 4 * s); g.lineTo(x + 3 * s, y - 1 * s); g.closePath(); g.fill();   // plumas
  g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5 * s, y + 4 * s); g.lineTo(x + 3 * s, y + 1 * s); g.closePath(); g.fill();
  g.fillStyle = '#ef4444'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4 * s, y - 2.6 * s); g.lineTo(x + 2 * s, y - 0.6 * s); g.closePath(); g.fill();
  g.strokeStyle = '#7c4a1e'; g.lineWidth = 1.8 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 11 * s, y); g.stroke();   // palo de madera
  g.fillStyle = '#d1d5db'; g.beginPath(); g.moveTo(x + 10 * s, y - 1.6 * s); g.lineTo(x + 17 * s, y); g.lineTo(x + 10 * s, y + 1.6 * s); g.closePath(); g.fill();   // punta de acero
  g.fillStyle = '#ffffff'; g.fillRect(x + 11 * s, y - 0.9 * s, 4 * s, 0.7 * s);
}

// ---------------------------------------------------------------- ficha
function dmPl(g) { return g.o && g.o.pl; }
function dmUlt(pl) { return pl && pl.ultBuff && pl.ultBuff.id === 'spikes' && pl.ultBuff.t > 0; }
function dmHeroBack(g) {   // cola larga enroscada en espiral, que se mueve sola
  const r = g.r, t = g.t, w = Math.sin(t * 3) * 0.25;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.7, r * 0.15); ctx.bezierCurveTo(-r * 1.6, r * 0.5 + w * 8, -r * 2.2, -r * 0.2, -r * 1.75, -r * 0.55 - w * 4);
  ctx.bezierCurveTo(-r * 1.45, -r * 0.8, -r * 1.2, -r * 0.45, -r * 1.45, -r * 0.3);
  ctx.strokeStyle = DM_LINE; ctx.lineWidth = 5.5; ctx.stroke(); ctx.strokeStyle = DM_FUR; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,180,.35)'; ctx.lineWidth = 1; ctx.stroke();
  dmTrigger(g);
}
function dmHeroWeapon(g) {   // dos brazos peludos: uno lanza con el hombro y el otro espera con el siguiente dardo; se turnan
  const r = g.r, pl = dmPl(g), V = HH_V, tm = pl && pl._vd ? pl._vd.tm || 1 : 1, u = pl && pl._vd ? (pl._vd.at2 === undefined ? 9 : pl._vd.at2) : 9, ulti = dmUlt(pl);
  const tira = u < 0.26 ? Math.sin(Math.PI * Math.min(1, u / 0.26 * 0.7 + 0.3)) : 0, lleva = u > 0.2; HH_V = null;
  for (const s of [-1, 1]) {
    if (HAND_BUSY === 2 || HAND_BUSY && HAND_BUSY * s > 0) continue; const act = s === tm, prox = s === -tm && lleva, atras = prox ? clamp((u - 0.2) * 7, 0, 1) : 0;   // el que toca después se arma hacia atrás
    const hx = act ? r * (0.86 + tira * 0.78) : r * (0.86 - atras * 0.12), hy = s * r * (act ? 0.74 - tira * 0.46 : 0.76 + atras * 0.24), sx = -r * 0.12, sy = s * r * 0.74, mx = (sx + hx) / 2 + (act ? 0 : -r * 0.06), my = (sy + hy) / 2 + s * r * (0.26 - (act ? tira * 0.24 : 0));
    ctx.lineCap = 'round'; for (const [w, c] of [[r * 0.5, DM_LINE], [r * 0.36, DM_FUR]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,226,180,.3)'; ctx.lineWidth = r * 0.09; ctx.beginPath(); ctx.moveTo(sx, sy - r * 0.08); ctx.quadraticCurveTo(mx, my - r * 0.09, hx, hy - r * 0.08); ctx.stroke();
    if (ulti) { if (prox) dmSpikeBall(ctx, hx + 6, hy, 7, g.t * 2, false); }
    else if (prox && atras > 0.3) { const tri = pl && pl.tripleT > 0 ? [-0.45, 0, 0.45] : [0]; for (const k of tri) { ctx.save(); ctx.translate(hx, hy); ctx.rotate(k - s * 0.12); dmDart(ctx, -3, 0, 1.15); ctx.restore(); } }
    hhand(hx, hy, DM_FACE, DM_LINE, 3.8);
  }
  HH_V = V;
}
function dmHeroTop(g) {   // orejas grandes, mechón y cara en forma de corazón
  const r = g.r;
  for (const s of [-1, 1]) { hcirc(-r * 0.05, s * r * 1.02, r * 0.42, DM_FUR, DM_LINE, 1.4); hcirc(-r * 0.02, s * r * 1.04, r * 0.24, DM_FACE); hell(-r * 0.12, s * r * 0.95, r * 0.12, r * 0.07, 0, 'rgba(255,255,255,.35)'); }
  ctx.beginPath(); ctx.moveTo(r * 0.98, 0); ctx.bezierCurveTo(r * 0.8, -r * 0.6, r * 0.2, -r * 0.75, r * 0.12, -r * 0.3); ctx.bezierCurveTo(r * 0.05, -r * 0.05, r * 0.05, r * 0.05, r * 0.12, r * 0.3);
  ctx.bezierCurveTo(r * 0.2, r * 0.75, r * 0.8, r * 0.6, r * 0.98, 0); ctx.closePath(); ctx.fillStyle = DM_FACE; ctx.fill(); ctx.strokeStyle = 'rgba(59,36,16,.55)'; ctx.lineWidth = 1; ctx.stroke();   // cara de corazón
  hell(r * 0.45, -r * 0.28, r * 0.18, r * 0.08, -0.5, 'rgba(255,255,255,.45)');
  ctx.strokeStyle = DM_FUR_D; ctx.lineWidth = 2; ctx.lineCap = 'round';   // mechón de pelo en la coronilla
  for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(-r * 0.25, k * r * 0.12); ctx.quadraticCurveTo(-r * 0.05, k * r * 0.3, r * 0.1, k * r * 0.42 + r * 0.02); ctx.stroke(); }
  hell(-r * 0.45, -r * 0.45, r * 0.3, r * 0.14, -0.6, 'rgba(255,255,255,.22)');
}
function dmHeroFace(g) {   // ojos grandes con brillo y una sonrisilla
  const r = g.r;
  for (const s of [-1, 1]) { hell(r * 0.62, s * r * 0.24, r * 0.12, r * 0.15, 0, '#1b1208'); hcirc(r * 0.66, s * r * 0.2, r * 0.05, '#fff'); }
  ctx.strokeStyle = '#7c3f15'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(r * 0.68, 0, r * 0.18, -0.9 + Math.PI, 0.9 + Math.PI, true); ctx.stroke();
}
HEROES.mono = { head: DM_FUR, suit: DM_FUR, line: DM_LINE, fist: DM_FACE, back: dmHeroBack, weapon: dmHeroWeapon, top: dmHeroTop, face: dmHeroFace };

// ---------------------------------------------------------------- efectos que se lanzan al ver el cambio de estado (anfitrión e invitado)
function dmTrigger(g) {
  const pl = dmPl(g); if (!pl || !g.o || g.o.preview) return;
  const st = pl._dm || (pl._dm = { tri: 0, ult: 0 });
  const tri = pl.tripleT > 0 ? 1 : 0, ult = dmUlt(pl) ? 1 : 0;
  if (tri && !st.tri) dmTripleFx(pl);
  if (ult && !st.ult) dmUltFx(pl);
  st.tri = tri; st.ult = ult;
}
function dmTripleFx(Q) {   // abanico de dardos que salta alrededor y aro dorado
  const a0 = Q.angle || 0;
  rkRing(Q.x, Q.y, 12, 95, 0.4, 3, '253,224,71', 0); rkGlow(Q.x, Q.y, 40, 0.12, '253,224,71');
  for (let i = 0; i < 12; i++) { const a = a0 + i / 12 * TAU; rfx({ k: 'dmdartfx', x: Q.x + Math.cos(a) * 18, y: Q.y + Math.sin(a) * 18, vx: Math.cos(a) * 330, vy: Math.sin(a) * 330, drag: 0.02, a, life: 0.32 }); }
  rfx({ k: 'dmx3', x: Q.x, y: Q.y - 34, life: 0.9 });
}
function dmUltFx(Q) {   // se arma con las bolas: golpe metálico, chispas y polvo
  rkRing(Q.x, Q.y, 14, 120, 0.45, 5, '203,213,225', 0); rkGlow(Q.x, Q.y, 50, 0.14, '254,240,138');
  rkSparks(Q.x, Q.y, 14, 380, '254,215,170'); kjDust(Q.x, Q.y, 60, 0.7);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; rfx({ k: 'dmspkfx', x: Q.x, y: Q.y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, drag: 0.03, life: 0.45, rot: a, vr: 9 }); }
  game.shake = Math.max(game.shake || 0, 5);
}

// ---------------------------------------------------------------- dardo
AIB.dmdart = {
  draw(b, x, y, a) {
    const g = ctx; g.save(); g.translate(x, y); g.rotate(a);
    g.globalAlpha = 0.3; g.strokeStyle = '#ffffff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-40, 0); g.lineTo(-16, 0); g.stroke(); g.globalAlpha = 0.15; g.lineWidth = 5; g.stroke();   // estela de velocidad
    g.globalAlpha = 1; g.save(); g.globalAlpha = 0.28; g.translate(3, 6); g.fillStyle = '#000'; g.beginPath(); g.ellipse(2, 0, 21, 3, 0, 0, TAU); g.fill(); g.restore(); g.save(); g.lineCap = 'round'; g.strokeStyle = '#2a0f08'; g.lineWidth = 7; g.beginPath(); g.moveTo(-18, 0); g.lineTo(10, 0); g.stroke(); g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-18, 0); g.lineTo(-30, -9); g.lineTo(-12, -2); g.moveTo(-18, 0); g.lineTo(-30, 9); g.lineTo(-12, 2); g.stroke(); g.restore(); dmDart(g, -18, 0, 2.2);
    g.restore();
  },
  hit(b, e) {
    const a = Math.atan2(b.vy, b.vx);
    if (e.dead) dmPop(e.x, e.y, e.r, (e.t && e.t.color) || '#ef4444', true);
    else if (!(e._dmT > game.t)) { e._dmT = game.t + 0.08; rfx({ k: 'dmpop', x: b.x, y: b.y, life: 0.16, s: 9, a: rand(0, TAU) }); rkSparks(b.x, b.y, 2, 160, '255,255,255', a, 0.6); }
  },
};
function dmPop(x, y, r, col, big) {   // «¡POP!» de globo: estallido dentado blanco con borde negro, trozos de goma y el rótulo
  if (dmPop.t === game.t && dmPop.n++ > 3) return; if (dmPop.t !== game.t) { dmPop.t = game.t; dmPop.n = 0; }   // como mucho 4 por fotograma
  rfx({ k: 'dmpop', x, y, life: 0.24, s: r + 12, a: rand(0, TAU) });
  if (OPT.fx !== 'bajo') for (let i = 0; i < 6; i++) { const a = rand(0, TAU), v = rand(140, 300); rfx({ k: 'dmrub', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.04, life: rand(0.3, 0.5), rot: rand(0, 6), vr: rand(-14, 14), col, s: rand(3, 5.5) }); }
  if (big) rfx({ k: 'dmtxt', x: x + rand(-8, 8), y: y - r - 6, vy: -50, drag: 0.1, life: 0.55, rot: rand(-0.3, 0.3) });
}

// ---------------------------------------------------------------- bolas de pinchos (ulti)
function dmSpikeBall(g, x, y, R, rot, shadow) {
  if (shadow) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + R * 0.25, y + R * 0.35, R * 1.25, R * 1.05, 0, 0, TAU); g.fill(); }
  for (let i = 0; i < 10; i++) {   // pinchos cónicos con lado claro y lado oscuro
    const a = rot + i / 10 * TAU, ca = Math.cos(a), sa = Math.sin(a), bx = x + ca * R * 0.8, by = y + sa * R * 0.8, tx = x + ca * R * 1.7, ty = y + sa * R * 1.7, px = -sa * R * 0.3, py = ca * R * 0.3;
    const lit = Math.cos(a + 2.35) > 0;
    g.fillStyle = lit ? '#f8fafc' : '#cbd5e1'; g.beginPath(); g.moveTo(bx + px, by + py); g.lineTo(tx, ty); g.lineTo(bx, by); g.closePath(); g.fill();
    g.fillStyle = lit ? '#cbd5e1' : '#94a3b8'; g.beginPath(); g.moveTo(bx - px, by - py); g.lineTo(tx, ty); g.lineTo(bx, by); g.closePath(); g.fill();
  }
  lgHierro(g, x, y, R, rot);   // bola de hierro (160-llegadas.js)
}
AIB.dmspike = {
  draw(b, x, y, a) {
    const g = ctx, R = b.r, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp;
    const s = b._dm || (b._dm = { vx: b.vx, vy: b.vy });
    if ((s.vx * b.vx < 0) || (s.vy * b.vy < 0)) { rkSparks(b.x, b.y, 8, 320, '254,215,170'); rkRing(b.x, b.y, R, R * 3, 0.25, 3, '229,231,235', 0); kjDust(b.x, b.y, R * 2, 0.4); sfx('hit'); }   // rebote
    s.vx = b.vx; s.vy = b.vy;
    if (OPT.fx !== 'bajo' && Math.random() < 0.35) kfx({ k: 'dmscuff', x: b.x, y: b.y, a: Math.atan2(uy, ux), life: 0.9, s: R });
    g.save(); g.globalAlpha = 0.18; g.fillStyle = '#9ca3af'; for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(x - ux * R * 0.9 * k, y - uy * R * 0.9 * k, R * (1.2 - k * 0.2), 0, TAU); g.fill(); } g.restore();   // estela
    dmSpikeBall(g, x, y, R, (b.x * ux + b.y * uy) / R, true);   // gira según lo que avanza: se ve rodar
  },
  hit(b, e) {
    if (e.dead) dmPop(e.x, e.y, e.r, (e.t && e.t.color) || '#ef4444', true);
    else if (!(e._dmT > game.t)) { e._dmT = game.t + 0.15; rfx({ k: 'dmpop', x: (b.x + e.x) / 2, y: (b.y + e.y) / 2, life: 0.14, s: 8, a: rand(0, TAU) }); }   // pinchazo pequeño (sin llenar la pantalla de estrellas)
    if (OPT.fx !== 'bajo') rkSparks(b.x, b.y, 3, 240, '254,215,170');
  },
};

// ---------------------------------------------------------------- piel de plátano (C)
function dmBanana(z, x, y, fade) {
  const im = artGet('fx-platano');
  if (im) {   // la piel cae girando desde la mano, se aplasta al tocar el suelo y deja una pasta resbaladiza con brillos que corren
    const g = ctx, u = Math.min(1, z.t / 0.32), alto = (1 - u) * (1 - u) * 70, gol = z.t > 0.32 ? Math.exp(-(z.t - 0.32) * 9) * Math.cos((z.t - 0.32) * 26) : 0, giro = (z.x * 0.013 + z.y * 0.007) % TAU + (1 - u) * 7, ab = rkBack(clamp((z.t - 0.24) / 0.3, 0, 1));
    const M = efHoja('fx-mancha', '#fff0a6', 384, 384); g.save(); g.translate(x, y);
    if (M && ab > 0) { for (let i = 0; i < 3; i++) { const q = (i + (Math.abs(z.x) | 0)) % 4, s = z.r * (1.06 - i * 0.26) * ab; g.save(); g.rotate(i * 2.1 + z.x); g.globalAlpha = (0.34 + i * 0.05) * fade; g.drawImage(M, (q % 2) * 192, (q >> 1) * 192, 192, 192, -s, -s, s * 2, s * 2); g.restore(); }
      g.globalCompositeOperation = 'lighter'; const B = cdSoft('255,250,214'); for (let i = 0; i < 7; i++) { const a = srnd(i, 3611) * TAU, d = z.r * 0.8 * Math.sqrt(srnd(i, 3612)), p = Math.max(0, Math.sin(z.t * 1.7 + i * 1.9)), w = 9 + 9 * srnd(i, 3613); g.globalAlpha = 0.5 * p * fade; g.drawImage(B, Math.cos(a) * d - w, Math.sin(a) * d - w * 0.34, w * 2, w * 0.68); } g.globalCompositeOperation = 'source-over'; }
    g.globalAlpha = 0.34 * fade * (1 - alto / 110); g.drawImage(cdSoft('20,14,4'), -34 + alto * 0.2, -26 + alto * 0.35, 70, 58);
    const s = 68 * (1 + alto / 110); g.translate(0, -alto); g.rotate(giro); g.globalAlpha = fade; g.scale(1 + gol * 0.16, 1 + gol * 0.16); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, im.height, im.height, -s / 2, -s / 2, s, s); g.restore(); g.globalAlpha = 1; return;
  }
  const g = ctx, age = z.t, k = rkBack(Math.min(1, age / 0.25)), rot = (z.x * 0.013 + z.y * 0.007) % TAU;
  g.save(); g.globalAlpha = 0.18 * fade; g.fillStyle = '#fde047'; g.beginPath(); g.arc(x, y, z.r, 0, TAU); g.fill();   // zona resbaladiza
  g.globalAlpha = 0.45 * fade; g.strokeStyle = '#fde047'; g.lineWidth = 1.5; efAlcance(g, x, y, z.r);
  g.globalAlpha = fade; g.translate(x, y); g.rotate(rot); g.scale(k * 1.3, k * 1.3);
  const ST = [[0.25, 19, 1], [1.75, 15, -1], [3.0, 20, 1], [4.6, 16, -1]];   // cuatro tiras de piel, cada una distinta y doblada
  g.fillStyle = 'rgba(0,0,0,.28)'; for (const [a, L] of ST) { g.beginPath(); g.ellipse(Math.cos(a) * L * 0.5 + 2, Math.sin(a) * L * 0.5 + 3, L * 0.55, 5, a, 0, TAU); g.fill(); }
  for (const [a, L, bend] of ST) {
    g.save(); g.rotate(a);
    g.beginPath(); g.moveTo(0, -4); g.bezierCurveTo(L * 0.4, -5 + bend * 2, L * 0.8, -3 + bend * 5, L, bend * 5); g.bezierCurveTo(L * 0.85, 2 + bend * 5, L * 0.4, 5 + bend * 2, 0, 4); g.closePath();
    g.fillStyle = '#facc15'; g.fill(); g.strokeStyle = '#a16207'; g.lineWidth = 1.2; g.stroke();
    g.beginPath(); g.moveTo(2, -1.5); g.bezierCurveTo(L * 0.4, -2 + bend * 2, L * 0.75, bend * 4, L * 0.9, bend * 5); g.bezierCurveTo(L * 0.7, 1.5 + bend * 4, L * 0.4, 2 + bend * 2, 2, 1.5); g.closePath(); g.fillStyle = '#fef9c3'; g.fill();   // cara de dentro, blanca
    g.fillStyle = '#713f12'; g.beginPath(); g.arc(L * 0.98, bend * 5, 1.6, 0, TAU); g.fill(); g.beginPath(); g.arc(L * 0.45, -3.2 + bend, 0.9, 0, TAU); g.fill();   // punta y manchitas
    g.restore();
  }
  g.fillStyle = '#eab308'; g.beginPath(); g.arc(0, 0, 4.5, 0, TAU); g.fill(); g.strokeStyle = '#a16207'; g.lineWidth = 1; g.stroke();
  g.fillStyle = '#5b3717'; g.save(); g.rotate(-0.6); g.fillRect(-1.5, -9, 3, 6); g.restore();   // rabito
  g.restore();
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < (z.r + e.r) ** 2) {   // los que resbalan: patinan y les dan vueltas las estrellas
    const ex = x + (e.x - z.x), ey = y + (e.y - z.y) - e.r - 4, tt = game.t * 6 + e.x * 0.1;
    g.save(); g.globalAlpha = fade; g.strokeStyle = 'rgba(253,224,71,.8)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(ex, ey, e.r * 0.8, e.r * 0.3, 0, 0, TAU); g.stroke();
    for (let i = 0; i < 3; i++) { const a = tt + i / 3 * TAU, sx = ex + Math.cos(a) * e.r * 0.8, sy = ey + Math.sin(a) * e.r * 0.3; g.fillStyle = '#fde047'; g.beginPath(); for (let j = 0; j < 10; j++) { const aa = j / 10 * TAU - Math.PI / 2, rr = j % 2 ? 1.6 : 4; j ? g.lineTo(sx + Math.cos(aa) * rr, sy + Math.sin(aa) * rr) : g.moveTo(sx + Math.cos(aa) * rr, sy + Math.sin(aa) * rr); } g.closePath(); g.fill(); g.strokeStyle = '#a16207'; g.lineWidth = 0.8; g.stroke(); }
    g.restore();
  }
  if (Math.random() < 0.12 && OPT.fx !== 'bajo') rfx({ k: 'dmshine', x: z.x + rand(-14, 14), y: z.y + rand(-14, 14), life: 0.4 });
}

// ---------------------------------------------------------------- partículas
aiReg('dm', {
  ground(o, f, x, y, g) {
    if (o.k !== 'dmscuff') return; g.globalAlpha = 0.3 * (1 - f); g.strokeStyle = '#1c1410'; g.lineWidth = 2;
    for (const s of [-1, 1]) { efPua(g, x - Math.cos(o.a) * 6 - Math.sin(o.a) * s * o.s * 0.6, y - Math.sin(o.a) * 6 + Math.cos(o.a) * s * o.s * 0.6, x + Math.cos(o.a) * 6 - Math.sin(o.a) * s * o.s * 0.6, y + Math.sin(o.a) * 6 + Math.cos(o.a) * s * o.s * 0.6); }
  },
  air(o, f, x, y, g) {
    const k = o.k;
    if (k === 'dmpop') {   // estallido dentado: blanco con borde negro, como al reventar un globo
      const s = o.s * (0.55 + rkOut(Math.min(1, f * 2.5)) * 0.6), al = f < 0.6 ? 1 : 1 - (f - 0.6) / 0.4;
      g.globalAlpha = al; g.beginPath();
      for (let i = 0; i < 18; i++) { const a = o.a + i / 18 * TAU, rr = i % 2 ? s * 0.55 : s * (0.9 + 0.15 * ((i * 7) % 3)); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = '#111111'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#fef08a'; g.beginPath(); g.arc(x, y, s * 0.3, 0, TAU); g.fill();
    } else if (k === 'dmrub') {   // trozo de goma del globo
      g.globalAlpha = Math.min(1, (1 - f) * 2.5); g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.fillStyle = o.col; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(-o.s, -o.s * 0.4); g.quadraticCurveTo(0, -o.s * 1.1, o.s, -o.s * 0.2); g.lineTo(o.s * 0.4, o.s * 0.6); g.lineTo(-o.s * 0.6, o.s * 0.4); g.closePath(); g.fill(); g.stroke(); g.restore();
    } else if (k === 'dmtxt') {
      const sc = 0.6 + rkBack(Math.min(1, f * 4)) * 0.5; g.globalAlpha = f < 0.7 ? 1 : 1 - (f - 0.7) / 0.3; g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(sc, sc);
      g.font = '900 15px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeText('¡POP!', 0, 0); g.fillStyle = '#ffffff'; g.fillText('¡POP!', 0, 0); g.restore();
    } else if (k === 'dmdartfx') { g.globalAlpha = 1 - f; g.save(); g.translate(x, y); g.rotate(o.a); dmDart(g, -10, 0, 1); g.restore(); }
    else if (k === 'dmspkfx') { g.globalAlpha = 1 - f; dmSpikeBall(g, x, y, 5, o.rot || 0, false); }
    else if (k === 'dmx3') {   // ya lo cuentan los tres dardos que le rondan (drawGestos)
    } else if (k === 'dmshine') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(f * Math.PI); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, rr = i % 2 ? 1 : 4; i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
  },
});
