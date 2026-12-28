'use strict';
// Fichas por piezas modeladas (arte/ocho.py → img/arte/fx-p-<id>.webp): cuerpo, cabeza, brazos con codo, arma y pies se mueven por separado. Prefijo `fp`.
//  · FP[id] = { hoja, pose(o, r, V, F) → postura, pinta(g, V, K), sal(K) → [x, y, ángulo] de la punta visible del arma, en radios }.
//  · La postura sale de lo que ya viaja por la red (retroceso, recarga, gesto, embestida, ulti): el invitado la ve igual. `Q._fp` es estado del dibujo de cada pantalla.
//  · salidaDe(Q): de dónde salen a la vista fogonazos, balas y hechizos. No cambia dónde nace la bala de verdad (js/06-combate.js): el dibujo de la bala arranca en la punta y se junta con ella en 0,16 s.
const FP = {}, FP_G = 1.55, FP_TI = {};
const fpS = acSuave, fpExp = (u, d) => u < 0 ? 0 : Math.exp(-u / d), fpMez = (a, b, f) => a + (b - a) * f;
const fpQ = o => o.preview ? null : o.pl;
// golpe seco y vuelta: sube en `a` segundos y baja en `b`
const fpGolpe = (u, a, b) => u < 0 || u > a + b ? 0 : u < a ? u / a : (1 - (u - a) / b) ** 2;
const fpRot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
function fpP(n, i, x, y, r, a = 0, sx = 1, sy = 1) { acPieza(n, 4, i, x, y, r, a, sx, sy); }
function fpC(n, i, x, y, r, a = 0, sx = 1, sy = 1) { acPieza(n, 4, i, x, y, r / FP_G, a, sx, sy); }   // las del cuerpo, que se fotografían más grandes
// brazo de dos piezas con codo: hombro (hx, hy), mano (tx, ty); s = lado hacia el que se abre el codo
function fpBrazo(n, iA, iB, hx, hy, tx, ty, r, s, L1 = 0.95, L2 = 1.05, gr = 0.42, gm = gr, gi = 0) {
  const A = L1 * r, B = L2 * r, dx = tx - hx, dy = ty - hy, D = Math.hypot(dx, dy) || 1, d = clamp(D, Math.abs(A - B) + r * 0.08, (A + B) * 0.998), b = Math.atan2(dy, dx), q = b + s * Math.acos(clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1));
  const ex = hx + Math.cos(q) * A, ey = hy + Math.sin(q) * A, c = Math.atan2(ty - ey, tx - ex), l = Math.hypot(tx - ex, ty - ey);
  acPieza(n, 4, iA, (hx + ex) / 2, (hy + ey) / 2, A / 2, q, 1, gr * r / (A / 2) * s); acPieza(n, 4, iB, (ex + tx) / 2, (ey + ty) / 2, l / 2, c, 1, gm * r / (l / 2) * s); return c;
}
function fpPies(n, i, V, r, o = {}) {   // pisan hacia donde anda, aunque mire a otro lado
  const s = V.S ? vdOnda(V) : Math.sin(V.ph), ft = Math.atan2(V.fy, V.fx), bk = Math.abs(ft) > 1.75 ? ft + Math.PI : ft, sep = o.sep || 0.4, ab = o.abre || 0;
  for (const e of [-1, 1]) { const up = Math.max(0, Math.cos(V.ph) * e) * V.m, d = s * e * r * 0.78 * V.m, q = (o.k || 1) * (1 + up * 0.12); fpC(n, i, V.fx * d + r * (0.06 + e * ab), e * r * (sep + Math.abs(ab) * 0.25) + V.fy * d, r * q, bk * V.m + e * 0.12 * (1 - V.m) + (o.gira || 0), 1, e); }
}
function fpCurva(x, y, a, L, dobla, onda, t, n = 9) { return rbCurva(x, y, a, L, dobla, onda, t, n); }
// estado del dibujo: cuándo fue el último tiro, cuánto sitio hay delante y desde cuándo está quieto
function fpEstado(Q, V) {
  const t = game.t; let F = Q._fp; if (!F || F.c !== Q.c || t < F.t) F = Q._fp = { c: Q.c, t, s: -9, gap: 0.6, rc: 0, mu: 0, q: 0, n: 0 }; const dt = clamp(t - F.t, 0, 0.1); F.t = t; if (!dt && F.v) return F; F.v = 1;
  const rc = Q.recoil || 0; if (rc > F.rc + 0.25) { F.gap = clamp(t - F.s, 0.12, 2); F.fc = Q.fireCd > 0.05 ? Q.fireCd : Math.min(F.gap, 0.62); F.s = t; F.n++; } F.rc = rc;
  const al = FP[Q.c.id].largo || 0; if (al) { const nece = al * Q.c.r * VIS_SCALE + 6; let d = nece; for (let k = 16; k <= nece; k += 6) if (obstacleAt(Q.x + Math.cos(Q.angle) * k, Q.y + Math.sin(Q.angle) * k)) { d = k; break; } F.mu += ((nece - d) / (Q.c.r * VIS_SCALE) - F.mu) * (1 - Math.exp(-16 * dt)); }   // pared delante: recoge el arma en vez de atravesarla
  F.q = V.m > 0.05 || t - F.s < 1 || Q.anim || Q.reloading || Q.dash || Q.hurtFlash > 0 ? 0 : F.q + dt; return F;
}
const fpHay = n => { const im = artGet(n); return im && im.ok !== false && (im.naturalWidth || im.width) ? im : null; };
function fpTinte(n) {   // la misma hoja, encendida: al recibir un golpe
  const im = fpHay(n); if (!im) return null; let T = FP_TI[n]; if (T && T.im === im) return T.c; const c = document.createElement('canvas'); c.width = 640; c.height = 480; const q = c.getContext('2d'); q.drawImage(im, 0, 0, 640, 480); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(255,120,100,.55)'; q.fillRect(0, 0, 640, 480); FP_TI[n] = { im, c }; return c;
}
function fpKit(g, V) {   // postura de este fotograma
  const o = g.o, Q = fpQ(o), D = FP[g.c.id], F = Q ? fpEstado(Q, V) : { s: -9, mu: 0, q: 0, gap: 0.6, fc: 0.6, n: 0 }; return D.pose(o, Q, V, F, g.t);
}
function fpRegistra(id, D) {
  FP[id] = D; const V0 = HEROES[id]; HEROES[id] = { sinBola: true, sinVo: true, head: V0.head, suit: V0.suit, line: V0.line, fist: V0.fist,
    cuerpo(g, V) {
      if (!fpHay(D.hoja)) { hcirc(0, 0, g.r, V0.suit, V0.line, 2); hcirc(0, 0, g.r * 0.7, V0.head, V0.line, 1.5); heyes(g.r, g.o); return; }
      const K = fpKit(g, V); if (K.gira) ctx.rotate(K.gira); const h = g.o.hurtFlash > 0 ? fpTinte(D.hoja) : null, vie = AC_HOJA; if (h) AC_HOJA = h; try { D.pinta(g, V, K); } finally { AC_HOJA = vie; }
    },
    suelta(g) { if (fpHay(D.hoja) && D.arma) D.arma(g); } };
}
// punta visible del arma en el mundo
function salidaDe(Q) {
  const D = Q && Q.c && !Q.c.skin && FP[Q.c.id]; if (!D || !D.sal) return null; const V = Q._vd || VD_0, F = Q._fp || { s: -9, mu: 0, q: 0, gap: 0.6, fc: 0.6, n: 0 }, K = D.pose({ pl: Q, t: game.t }, Q, V, F, game.t), [x, y, a] = D.sal(K), A = Q.angle + (Q._vd && Q._vd.S ? vdGiro(Q._vd) : 0) + (K.gira || 0), z = Q.c.r * VIS_SCALE, c = Math.cos(A), s = Math.sin(A);
  return { x: Q.x + (x * c - y * s) * z, y: Q.y + (x * s + y * c) * z, a: A + (a || 0) };
}
function balaDesde(b) {   // cuánto se aparta el dibujo de la bala de la bala de verdad mientras sale del arma: [x, y, tamaño]
  if (b._fpx === undefined) { const Q = b.o || P, s = Q && !Q.breath && Math.abs(b.x - Q.x) + Math.abs(b.y - Q.y) < 90 && !Q.dash ? salidaDe(Q) : null; b._fpt = game.t; if (s) { b._fpx = s.x - b.x; b._fpy = s.y - b.y; b._fpd = FP[Q.c.id].junta || 0.16; } else b._fpx = b._fpy = 0; }
  const k = b._fpd ? Math.max(0, 1 - (game.t - b._fpt) / b._fpd) : 0; return k ? [b._fpx * k, b._fpy * k, b.style === 'tracer' ? 1 : 0.3 + 0.7 * (1 - k)] : null;   // y nace pequeña
}
// lo que se dibuja en el mundo por encima del personaje: fogonazo en la boca, humo y casquillos
function fpAire(cx, cy) { for (const Q of players) { const D = Q.c && !Q.c.skin && FP[Q.c.id]; if (!D || !D.aire || Q.dead || Q.fusKind || !cdSee(Q.x, Q.y, 120) || !Q._fp) continue; ctx.save(); D.aire(Q, Q._fp, cx, cy); ctx.restore(); } }

// ================================================================ Escopetera
const ES = 'fx-p-escopetera', ES_Z = 0.68;   // tamaño del arma: de la culata (-1,9) a la boca (1,88) de su celda
// postura: x, y = culata; a = ángulo del arma; gi = giro del tronco; cor = corredera (0 delante, 1 atrás); mi = mano izquierda suelta [x, y] o null (en la corredera)
function esPose(o, Q, V, F, t) {
  const K = { x: -0.2, y: 0.6, a: -0.045, gi: 0.42, cor: 0, em: 0, ca: 0.05, lean: 0, mi: null, bala: 0, gira: 0, cas: -1, br: 0, brasa: 0, dash: 0, lat: 0 };
  let u = Q ? t - F.s : 9, gap = Q ? F.fc || 0.6 : 0.6, pt = o.preview ? t % 7 : -1; if (o.preview) { u = pt - 2.2; }
  const cu = acGesto(o, 'culata'), ca = acGesto(o, 'racion'), drag = Q && (Q.permDragon || (Q.ultBuff && Q.ultBuff.id === 'dragon'));
  let fu = 1; if (cu >= 0 && t - Q.anim.s <= u + 0.05) { u = cu * 0.62; gap = 0.95; fu = 1.75; K.fuerte = 1; }
  if (u < 1.2) {   // retroceso y bombeo: el arma recula contra el hombro y la mano izquierda tira de la corredera
    const re = fpGolpe(u, 0.025, 0.17 * Math.sqrt(fu)) * fu; K.x -= 0.4 * re; K.a -= 0.05 * re; K.gi += 0.2 * re; K.em -= 0.16 * re; K.ca -= 0.1 * re; K.br = re;
    const B = clamp(gap * 0.9, 0.2, 0.5), b = clamp((u - B * 0.34) / (B * 0.66), 0, 1); K.cor = b <= 0 || b >= 1 ? 0 : b < 0.42 ? fpS(b, 0, 0.42) : 1 - fpS(b, 0.52, 0.95); K.a += 0.07 * K.cor; K.y += 0.03 * K.cor; const cz = (u - B * 0.6) / 0.42; K.cas = cz >= 0 && cz < 1 ? cz : -1;
  }
  const rel = Q ? Q.reloading && Q.reloadTotal > 0 ? clamp(1 - Q.reloadT / Q.reloadTotal, 0, 1) : -1 : pt > 3.6 && pt < 5.6 ? (pt - 3.6) / 2 : -1;
  if (rel >= 0 && !(cu >= 0)) {   // recarga: ladea el arma, mete cartuchos de la canana uno a uno y monta con un golpe de corredera
    const f = fpS(rel, 0, 0.12) * (1 - fpS(rel, 0.84, 0.96)); K.x += (0.02 - K.x) * f; K.y += (0.72 - K.y) * f; K.a += (-0.62 - K.a) * f; K.gi += (0.1 - K.gi) * f; K.ca += (0.3 - K.ca) * f; K.rel = f;
    const n = 4, w = clamp((rel - 0.1) / 0.68, 0, 0.9999) * n, k = w % 1; if (rel > 0.06 && rel < 0.8) { const c = Math.cos(K.a), s = Math.sin(K.a), L = (1.9 - 0.25) * ES_Z, px = K.x + c * L - s * -0.16, py = K.y + s * L + c * -0.16, q = fpS(k, 0.3, 0.72) * (1 - fpS(k, 0.86, 1)), hx = -0.12, hy = -0.72; K.mi = [fpMez(hx, px, q), fpMez(hy, py, q)]; K.bala = k > 0.16 && k < 0.8 ? 1 : 0; K.y += 0.05 * fpGolpe(k - 0.7, 0.06, 0.16); K.dedo = 1; }
    else if (rel >= 0.8) { const b = clamp((rel - 0.86) / 0.13, 0, 1); K.cor = b < 0.45 ? fpS(b, 0, 0.45) : 1 - fpS(b, 0.5, 1); }
  }
  if (ca >= 0 && Q.anim.s >= F.s - 0.02) {   // ulti: mete el cartucho de dragón, monta de un tirón y la planta
    const f = fpS(ca, 0, 0.14) * (1 - fpS(ca, 0.72, 0.92)); K.x += (0.1 - K.x) * f; K.y += (0.6 - K.y) * f; K.a += (-0.5 - K.a) * f; K.gi += (0.05 - K.gi) * f; K.lean -= 0.1 * f; K.brasa = 1;
    if (ca < 0.42) { const c = Math.cos(K.a), s = Math.sin(K.a), L = 1.65 * ES_Z, q = fpS(ca, 0.1, 0.34); K.mi = [fpMez(-0.1, K.x + c * L + s * 0.16, q), fpMez(-0.7, K.y + s * L - c * 0.16, q)]; K.bala = 2; K.dedo = 1; } else { const b = clamp((ca - 0.44) / 0.32, 0, 1); K.cor = b < 0.4 ? fpS(b, 0, 0.4) : 1 - fpS(b, 0.5, 0.85); K.x -= 0.2 * fpGolpe(ca - 0.68, 0.03, 0.2); }
  }
  if (Q && Q.dash) {   // embestida: mete el hombro, el arma cruzada y pegada al pecho, y el cuerpo por delante de los pies
    if (Q._fpD !== Q.dash) { Q._fpD = Q.dash; Q._fpDt = t; } K.dash = fpS(t - Q._fpDt, 0, 0.07); F.dt = t; F.da = Math.atan2(Q.dash.vy, Q.dash.vx);
  } else if (Q && F.dt !== undefined && t - F.dt < 0.22 && t >= F.dt) K.dash = 1 - fpS(t - F.dt, 0, 0.2);
  if (K.dash > 0) { const f = K.dash, D = angDiff(F.da, Q.angle); K.gira = D * f; K.x += (0.42 - K.x) * f; K.y += (1.02 - K.y) * f; K.a += (-1.32 - K.a) * f; K.gi += (-0.62 - K.gi) * f; K.lean += 0.42 * f; K.ca += (0.25 - K.ca) * f; K.mi = null; }
  if (F.mu > 0.02 && K.dash < 0.5) { K.x -= Math.min(0.95, F.mu); K.a -= 0.12 * Math.min(1, F.mu); }
  const z = o.preview ? (pt < 1.7 ? 1 : 0) * fpS(pt, 0, 0.3) * (1 - fpS(pt, 1.4, 1.7)) : fpS(F.q, 3.5, 4); if (z > 0) { K.a += 0.42 * z; K.y += 0.05 * z; K.x += 0.04 * z; K.gi -= 0.2 * z; K.ca += (0.32 * Math.sin((o.preview ? pt * 3.4 : t * 0.9))) * z; }   // rato quieta: baja el arma y mira alrededor
  K.mov = V.m * (1 - K.dash); const s = V.S ? vdOnda(V) : Math.sin(V.ph); K.x += 0.035 * s * K.mov; K.a += 0.03 * s * K.mov; K.gi += V.sh * 0.6 + s * 0.05 * K.mov; K.y += 0.012 * Math.sin(t * 2.4) * (1 - V.m); K.u = u; K.drag = drag; return K;
}
const esEn = (K, x, y = 0) => { const L = (x + 1.9) * ES_Z, c = Math.cos(K.a), s = Math.sin(K.a); return [K.x + K.em * 0.5 + c * L - s * y, K.y + s * L + c * y]; };   // punto x del arma (en su celda) → radios
function esArma(K, r, brasa) {
  const [cx, cy] = esEn(K, 0), [qx, qy] = esEn(K, 0.62 - 0.36 * K.cor); fpP(ES, 6, cx * r, cy * r, r * ES_Z, K.a); fpP(ES, 7, qx * r, qy * r, r * ES_Z, K.a);
  if (brasa) { const [bx, by] = esEn(K, 1.2); ctx.save(); ctx.translate(bx * r, by * r); ctx.rotate(K.a); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= brasa; ctx.drawImage(rkGlowSpr('255,96,20'), -r * 0.75, -r * 0.24, r * 1.5, r * 0.48); ctx.restore(); }
}
fpRegistra('escopetera', { hoja: ES, pose: esPose, largo: 2.3, junta: 0.15, sal: K => { const p = esEn(K, 1.9); return [p[0], p[1], K.a]; },
  arma(g) { const r = g.r; fpP(ES, 6, 0, 0, r * 0.75, 0); fpP(ES, 7, 0.62 * 0.75 * r, 0, r * 0.75, 0); },
  pinta(g, V, K) {
    const r = g.r, t = g.t, o = g.o, D = K.dash, le = (K.lean + K.em * 0.5), tx = le * r, br = 1 + 0.02 * Math.sin(t * 2.6) * (1 - V.m);
    if (D > 0) for (const e of [-1, 1]) fpC(ES, 4, r * (-0.35 + e * 0.62 * Math.sin(t * 26) * D), e * r * 0.36, r, 0, 1, e); else fpPies(ES, 4, V, r, { abre: 0.12 * Math.min(1, K.br + (K.drag ? 0.6 : 0.35)) });
    fpC(ES, 9, -r * 0.08 + tx * 0.35, 0, r * 0.98, K.gi * 0.35);
    ctx.save(); ctx.translate(tx, 0); ctx.rotate(K.gi); fpC(ES, 0, 0, 0, r * 1.02, 0, 1, br); ctx.restore();
    const [ax, ay] = fpRot(0.02, -0.76, K.gi), [bx, by] = fpRot(-0.02, 0.78, K.gi), co = esEn(K, 0.62 - 0.36 * K.cor, 0.02), em = esEn(K, -0.86, 0.02), m = K.mi || co;
    if (!o.tend) { fpBrazo(ES, 2, 3, ax * r + tx, ay * r, m[0] * r, m[1] * r, r, -1); fpBrazo(ES, 2, 3, bx * r + tx, by * r, em[0] * r, em[1] * r, r, 1, 0.85, 0.9);
      esArma(K, r, K.drag ? 0.55 + 0.2 * Math.sin(t * 11) : 0);
      if (K.bala) { const a = K.a; if (K.bala === 2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(rkGlowSpr('255,170,60'), m[0] * r - r * 0.7 + r * 0.25, m[1] * r - r * 0.7, r * 1.4, r * 1.4); ctx.restore(); } fpP(ES, 8, m[0] * r + Math.cos(a) * r * 0.3, m[1] * r + Math.sin(a) * r * 0.3, r * 0.24, a); }
      if (K.cas >= 0) { const c = K.cas, [ex, ey] = esEn(K, -0.2, 0.1); ctx.save(); ctx.globalAlpha *= 1 - c ** 4; fpP(ES, 8, (ex - 0.55 * c) * r, (ey + 1.55 * c) * r, r * 0.2 * (1 + 0.7 * Math.sin(Math.PI * c)), K.a + c * 11); ctx.restore(); } }
    const hx = (0.16 + K.em * 0.35 + K.lean * 0.75) * r + tx * 0.4, hy = r * 0.02, ha = K.ca - V.cl * 0.12; ctx.save(); ctx.translate(hx, hy); ctx.rotate(ha);   // coleta: nace detrás, se queda atrás al girar y se tiende al correr
    const run = Math.max(V.run, D); fpColeta(ES, 5, -r * 0.6, 0, r, V, t, run, K.br); fpC(ES, 1, 0, 0, r * 1.06); ctx.restore();
  },
  aire(Q, F, cx, cy) {
    const u = game.t - F.s, S = salidaDe(Q); if (!S) return; const x = S.x - cx, y = S.y - cy, A = Q.anim, cu = A && A.k === 'culata' ? game.t - A.s : 9, dr = Q.permDragon || (Q.ultBuff && Q.ultBuff.id === 'dragon');
    if (F.dr && !dr) F.fin = game.t; F.dr = dr; const fin = game.t - (F.fin ?? -9);
    if (cu < 0.2) fpFogonazo(x, y, S.a, '255,96,16', cu / 0.2, 120); else if (u < 0.12) fpFogonazo(x, y, S.a, dr ? '255,84,12' : '255,128,20', u / 0.12, dr ? 96 : 86);
    if (u > 0.05 && u < 0.6 && !dr && OPT.fx !== 'bajo') for (let i = 0; i < 2; i++) { const f = clamp((u - 0.05 - i * 0.05) / 0.5, 0, 1); if (f > 0 && f < 1) efBocanada(ctx, x + Math.cos(S.a + (i - 0.5)) * 12 * f, y + Math.sin(S.a + (i - 0.5)) * 12 * f - 12 * f, 8 + 13 * f, f, '#d9d3cb', 0.34 * (1 - f), F.n * 3 + i); }
    if (fin < 1.6) for (let i = 0; i < 5; i++) { const f = (fin * 0.9 + i / 5) % 1, k = Math.min(1, (1.6 - fin) * 1.5); efBocanada(ctx, x + Math.sin(f * 5 + i) * 5, y - 40 * f, 8 + 15 * f, f, '#8b8580', 0.5 * k * Math.sin(Math.PI * f), i); }   // el cañón humea al acabarse el dragón
  } });
function fpFogonazo(x, y, a, rgb, u, L) {   // fogonazo de arma de fuego: lengua de luz, corazón blanco y resplandor en el suelo
  const k = (1 - u) ** 1.5, a0 = ctx.globalAlpha, X = x + Math.cos(a) * L * 0.2, Y = y + Math.sin(a) * L * 0.2; ctx.globalAlpha = a0 * 0.55 * k; ctx.drawImage(cdSoft(rgb), X - L * 0.75, Y - L * 0.75, L * 1.5, L * 1.5); ctx.globalAlpha = a0;
  efBoca(ctx, x, y, a, rgb, 0.12 + u * 0.88, L); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * k; ctx.drawImage(rkGlowSpr('255,236,190'), x - L * 0.24, y - L * 0.24, L * 0.48, L * 0.48); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a0;
}
function fpColeta(n, i, x, y, r, V, t, run, br) {
  const L = r * (1.75 + 0.35 * run), P0 = fpCurva(x, y, Math.PI + V.cl * 0.9, L, -V.cl * 1.7 + 0.35 * Math.sin(t * 1.3) * (1 - run) + br * 0.3, 0.3 + 0.18 * run, t * (2 + run * 7), 11); acCinta(n, 4, i, P0, r * 0.42, r * 0.07, 0.13);
}

// ================================================================ Mago
const MA = 'fx-p-mago', MA_Z = 0.66, MA_ORB = 1.5, MA_VI = '176,132,255', MA_FU = '255,130,40';
// postura: x, y = donde la mano derecha agarra el báculo; a = ángulo; ac = largo visto desde arriba (1 tumbado, 0,3 de pie); mi = mano izquierda; orb = tamaño del foco; luz 0-1; fue = foco de fuego 0-1
function maPose(o, Q, V, F, t) {
  const s = V.S ? vdOnda(V) : Math.sin(V.ph), pt = o.preview ? t % 7 : -1, u = Q ? t - F.s : pt - 3.2, K = { x: 0.86, y: 0.62, a: -0.05, ac: 1, gi: 0.24, mi: [0.62 + 0.05 * Math.sin(t * 1.7), -0.86], ab: 1, orb: 1, luz: 0.25 + 0.06 * Math.sin(t * 3), fue: 0, em: 0, ca: 0, gira: 0, barba: 0 };
  const mv = V.m; K.ac -= 0.2 * mv * Math.max(0, s); K.x += 0.12 * s * mv; K.mi[0] -= 0.36 * s * mv; K.gi += V.sh * 0.6 - 0.07 * s * mv;
  if (u >= 0 && u < 0.7) {   // orbe: empuja el báculo hacia delante y el foco suelta su luz; la otra mano se va atrás para equilibrar
    const k = fpGolpe(u, 0.05, 0.4), l = fpExp(u, 0.12); K.x += 0.44 * k; K.y -= 0.22 * k; K.gi += 0.3 * k; K.mi[0] -= 0.75 * k; K.mi[1] -= 0.12 * k; K.luz += 0.9 * l; K.orb += 0.35 * l; K.em += 0.12 * k; K.ac = Math.max(K.ac, k); }
  const gT = acGesto(o, 'toca'), gF = acGesto(o, 'lanzaf'), gM = acGesto(o, 'mete'), h = 3 / 7;
  if (gT >= 0) {   // tormenta: levanta el báculo de pie con las dos manos y da con él en el suelo
    const al = fpS(gT, 0, h * 0.75), g = gT < h ? 0 : 1, ba = fpS(gT, 0.72, 1), f = al * (1 - ba), z = g ? fpGolpe(gT - h, 0.01, 0.3) : 0; K.x += (0.78 - K.x) * f; K.y += (0.1 - K.y) * f; K.a += (-0.5 - K.a) * f; K.ac += (0.34 - K.ac) * f; K.gi *= 1 - f; K.mi[0] += (0.72 - K.mi[0]) * f; K.mi[1] += (-0.1 - K.mi[1]) * f; K.ab = 1 - f; K.orb += f * (g ? 0.35 + 0.6 * z : 0.55 * al); K.luz += f * (g ? 0.4 + z : 0.7 * al); K.em += 0.2 * z; }
  if (gF >= 0) {   // bola de fuego: recoge el báculo, el foco prende y lo descarga con todo el cuerpo
    const at = fpS(gF, 0, h * 0.8) * (gF < h ? 1 : 0), z = gF < h ? 0 : fpGolpe(gF - h, 0.02, 0.5); K.x += -0.72 * at + 0.6 * z; K.y += 0.16 * at - 0.24 * z; K.a -= 0.16 * at; K.gi += -0.42 * at + 0.42 * z; K.mi[0] += 0.55 * at - 0.9 * z; K.mi[1] += 0.36 * at; K.em += -0.12 * at + 0.24 * z; K.fue = gF < h ? fpS(gF, 0.04, h) : 1 - fpS(gF, h, 0.95); K.orb += 0.75 * at + 0.4 * z; K.luz += 0.8 * at + z; }
  if (Q && Q.anim && Q.anim.k === 'mete' && F.me !== Q.anim) { F.me = Q.anim; F.mt = Q.anim.s; } const m = Q && F.mt !== undefined && t >= F.mt ? t - F.mt : 9;
  if (m < 1.75) {   // meteorito: llama al cielo con el báculo en alto, lo señala y aguanta hasta que cae (0,4 + 1,1 s)
    const al = fpS(m, 0, 0.26), sn = m < 0.4 ? fpS(m, 0.28, 0.4) : 1, cae = m >= 1.5 ? fpGolpe(m - 1.5, 0.02, 0.22) : 0, fi = 1 - fpS(m, 1.5, 1.74), ti = m > 0.4 && m < 1.5 ? 0.02 * Math.sin(t * 43) : 0, dis = u < m && u < 0.35 ? fpS(u, 0.1, 0.35) : 1, f = al * fi * dis;
    K.fue = Math.max(K.fue, f); K.a += ((1 - sn) * 1.15 - 0.1 * sn + ti - K.a) * f; K.x += (fpMez(0.55, 1.0, sn) - K.x) * f; K.y += (fpMez(0.55, 0.42, sn) - K.y) * f; K.ac += (fpMez(0.42, 0.86, sn) - K.ac) * f; K.mi[0] += (fpMez(0.45, 1.0, sn) - K.mi[0]) * f; K.mi[1] += (fpMez(-1.25, -0.5, sn) + ti - K.mi[1]) * f; K.gi += (fpMez(-0.3, 0.1, sn) - K.gi) * f; K.orb += f * (0.5 + 0.12 * Math.sin(t * 19)); K.luz += f * 0.9; K.em -= 0.1 * f; K.em -= 0.3 * cae; K.ca -= 0.1 * cae; }
  if (Q && F.mu > 0.02) { const q = Math.min(1, F.mu); K.x -= 0.4 * q; K.ac -= 0.35 * q; K.a -= 0.5 * q; }
  const z = o.preview ? fpS(pt, 0.2, 0.7) * (1 - fpS(pt, 2.5, 3)) : fpS(F.q, 3.5, 4.1); if (z > 0) {   // rato quieto: planta el báculo como un bastón y se atusa la barba
    const q = o.preview ? pt : t, mb = Math.max(0, Math.sin(q * 1.5)); K.x += (0.5 - K.x) * z; K.y += (0.98 - K.y) * z; K.a += (0.5 - K.a) * z; K.ac += (0.42 - K.ac) * z; K.gi += (0.05 - K.gi) * z; K.orb += 0.22 * z; K.mi[0] += (1.18 + 0.12 * Math.sin(q * 5) * mb - K.mi[0]) * z * mb; K.mi[1] += (-0.16 - K.mi[1]) * z * mb; K.ca += 0.16 * Math.sin(q * 0.8) * z; K.barba = z * mb * 0.12 * Math.sin(q * 5); }
  K.u = u; return K;
}
const maFoco = K => { const L = (MA_ORB + 0.5) * MA_Z * K.ac; return [K.x + K.em * 0.6 + Math.cos(K.a) * L, K.y + Math.sin(K.a) * L]; };
function maBaculo(K, r) {
  const c = Math.cos(K.a), s = Math.sin(K.a), L = 0.5 * MA_Z * K.ac, gr = 1 + (1 - K.ac) * 0.22, X = (K.x + K.em * 0.6 + c * L) * r, Y = (K.y + s * L) * r; fpP(MA, 6, X, Y, r * MA_Z, K.a, K.ac, gr); const [fx, fy] = maFoco(K), R = r * 0.27 * K.orb, a0 = ctx.globalAlpha;
  fpP(MA, 7, fx * r, fy * r, R, 0.25 * Math.sin(K.u || 0)); if (K.fue > 0) { ctx.globalAlpha = a0 * K.fue * 0.85; ctx.drawImage(cdSoft('255,96,10'), fx * r - R * 1.25, fy * r - R * 1.25, R * 2.5, R * 2.5); ctx.globalAlpha = a0; } ctx.globalCompositeOperation = 'lighter'; if (K.fue > 0) { ctx.globalAlpha = a0 * K.fue; const z = R * 3.4; ctx.drawImage(rkGlowSpr(MA_FU), fx * r - z, fy * r - z, z * 2, z * 2); }
  ctx.globalAlpha = a0 * Math.min(1, K.luz) * (1 - 0.6 * K.fue); const z = R * (2.2 + K.luz); ctx.drawImage(rkGlowSpr(MA_VI), fx * r - z, fy * r - z, z * 2, z * 2); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a0;
}
fpRegistra('mago', { hoja: MA, pose: maPose, largo: 2.4, junta: 0.3, sal: K => { const p = maFoco(K); return [p[0], p[1], 0]; },
  arma(g) { maBaculo({ x: 0, y: 0, a: 0, ac: 1, em: 0, orb: 1, luz: 0.3, fue: 0, u: 0 }, g.r * 1.1); },
  pinta(g, V, K) {
    const r = g.r, t = g.t, o = g.o, tx = K.em * r, run = V.run, br = 1 + 0.02 * Math.sin(t * 2.2) * (1 - V.m), n = V.cl;
    fpPies(MA, 4, V, r, { sep: 0.36, k: 0.92 });
    for (const [y, a, l] of [[-0.42, 0.3, 1.18], [0.42, -0.3, 1.18], [0, 0, 1.32]]) acCinta(MA, 4, 5, fpCurva(-r * 0.12 + tx * 0.5, y * r, Math.PI + a * (1 - 0.75 * run) + n * 0.7, r * (l + 0.25 * run), -n * 1.5 + 0.12 * Math.sin(t * 1.5 + y * 5) * (1 - run), 0.1 + 0.16 * run, t * (1.8 + 7 * run) + y * 3, 8), r * 0.42, r * 0.56, 0.13);
    fpC(MA, 11, -r * 0.02 + tx * 0.5, 0, r * 0.98, K.gi * 0.4);
    ctx.save(); ctx.translate(tx, 0); ctx.rotate(K.gi); fpC(MA, 0, 0, 0, r, 0, 1, br); ctx.restore();
    const [ax, ay] = fpRot(0, -0.78, K.gi), [bx, by] = fpRot(0, 0.78, K.gi), cx = r * (0.14 + K.em * 0.9), cg = K.ca - n * 0.12;
    const barba = () => { ctx.save(); ctx.translate(cx, 0); ctx.rotate(cg - n * 0.35 + K.barba); fpP(MA, 9, r * 0.52, 0, r * 0.98, 0, 1 + 0.05 * run); ctx.restore(); };
    if (!o.tend) { if (K.mi[0] < 0.95) barba(); fpBrazo(MA, 2, K.ab > 0.5 ? 10 : 3, ax * r + tx, ay * r, K.mi[0] * r + tx * 0.5, K.mi[1] * r, r, -1, 0.72, 0.86, 0.46); if (K.mi[0] >= 0.95) barba(); maBaculo(K, r); fpBrazo(MA, 2, 3, bx * r + tx, by * r, (K.x + K.em * 0.6) * r, K.y * r, r, 1, 0.7, 0.86, 0.46); } else barba();
    ctx.save(); ctx.translate(cx, 0); ctx.rotate(cg); fpC(MA, 1, -r * 0.294, 0, r * 0.98); ctx.save(); ctx.translate(-r * 0.48, 0); ctx.rotate(n * 0.9 + 0.1 * Math.sin(t * 1.3) + 0.12 * Math.sin(V.ph) * V.m); fpP(MA, 8, 0, 0, r * (0.92 + 0.05 * run)); ctx.restore(); ctx.restore();
  },
  aire(Q, F, cx, cy) {
    const S = salidaDe(Q); if (!S) return; const x = S.x - cx, y = S.y - cy, t = game.t, u = t - F.s, A = Q.anim, K = Q._fp; if (u < 0.22) { const k = 1 - u / 0.22; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; const z = 30 - 10 * k; ctx.drawImage(rkGlowSpr('214,190,255'), x - z, y - z, z * 2, z * 2); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
    const f = A && A.k === 'lanzaf' ? (t - A.s) / A.d : -1, m = F.mt !== undefined ? t - F.mt : 9; if ((f >= 0 && f < 3 / 7) || (m >= 0 && m < 1.5)) { const k = f >= 0 ? f * 7 / 3 : Math.min(1, m * 4); for (let i = 0; i < (OPT.fx === 'bajo' ? 1 : 3); i++) efLengua(ctx, i === 1 ? 'oro' : 'fuego', x, y, (13 + 15 * k) * (i === 1 ? 0.7 : 1), S.a + Math.PI * (f >= 0 ? 1 : 0.5) * (i ? (i === 1 ? 0.9 : 1.2) : 1) + 0.25 * Math.sin(t * 9 + i * 2), t * 1.3 + i * 0.37, 0.95 * k, i & 1); }
    if (f >= 3 / 7 && f < 0.7) fpFogonazo(x, y, Q.angle, MA_FU, (f - 3 / 7) / 0.28, 74);
  } });
