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
  const t = game.t; let F = Q._fp; if (!F || F.c !== Q.c || t < F.t) F = Q._fp = { c: Q.c, t, s: -9, gap: 0.6, rc: 0, mu: 0, q: 0, n: 0 }; const dt = clamp(t - F.t, 0, 0.1); F.t = t; if (!dt && F.v && (Q.recoil || 0) <= F.rc + 0.25 && !(Q.c.kind === 'melee' && (Q.fireCd || 0) > (F.cd || 0) + 0.15)) return F; F.v = 1;
  const cd = Q.fireCd || 0, mel = Q.c.kind === 'melee' && cd > (F.cd || 0) + 0.15 ? 1 : 0; F.cd = cd; const rc = Q.recoil || 0; if (rc > F.rc + 0.25 || mel) { F.gap = clamp(t - F.s, 0.12, 2); F.fc = Q.fireCd > 0.05 ? Q.fireCd : Math.min(F.gap, 0.62); F.s = t; F.n++; } F.rc = rc;
  const al = FP[Q.c.id].largo || 0; if (al) { const nece = al * Q.c.r * VIS_SCALE + 6; let d = nece; for (let k = 16; k <= nece; k += 6) if (obstacleAt(Q.x + Math.cos(Q.angle) * k, Q.y + Math.sin(Q.angle) * k)) { d = k; break; } F.mu += ((nece - d) / (Q.c.r * VIS_SCALE) - F.mu) * (1 - Math.exp(-16 * dt)); }   // pared delante: recoge el arma en vez de atravesarla
  F.q = V.m > 0.05 || t - F.s < 1 || Q.anim || Q.reloading || Q.dash || Q.hurtFlash > 0 ? 0 : F.q + dt; return F;
}
let fpPlano = false;   // se está dibujando la silueta para el contorno: sin resplandores, que la convertirían en un disco
function fpAliado(al) {   // los aliados con la misma ficha (golemitas) andan y pegan con lo que se han movido entre dos fotogramas
  const t = game.t; let F = al._fp; if (!F || t < F.t) F = al._fp = { t, s: -9, gap: 0.8, fc: 0.8, rc: 0, mu: 0, q: 0, n: 0, x: al.x, y: al.y, V: { ...VD_0 } }; const dt = clamp(t - F.t, 0, 0.1); if (!dt) return F; F.t = t; const dx = al.x - F.x, dy = al.y - F.y, d = Math.hypot(dx, dy); F.x = al.x; F.y = al.y;
  const V = F.V, an = d / dt > 18 ? 1 : 0; V.m += (an - V.m) * Math.min(1, dt * 9); V.ph += d * 0.075; if (d > 0.05) { const a = Math.atan2(dy, dx) - al.angle; V.fx = Math.cos(a); V.fy = Math.sin(a); } const rc = al.recoil || 0; if (rc > F.rc + 0.25 || (rc === F.rc && rc >= 1 && t - F.s > 0.7)) { F.s = t; F.n++; } F.rc = rc; return F;
}
const fpHay = n => { const im = artGet(n); return im && im.ok !== false && (im.naturalWidth || im.width) ? im : null; };
function fpTinte(n, col = 'rgba(255,120,100,.55)') {   // la misma hoja, encendida: al recibir un golpe
  const im = fpHay(n); if (!im) return null; const k = n + col; let T = FP_TI[k]; if (T && T.im === im) return T.c; const c = document.createElement('canvas'); c.width = 640; c.height = 480; const q = c.getContext('2d'); q.drawImage(im, 0, 0, 640, 480); q.globalCompositeOperation = 'source-atop'; q.fillStyle = col; q.fillRect(0, 0, 640, 480); FP_TI[k] = { im, c }; return c;
}
function fpKit(g, V) {   // postura de este fotograma
  const o = g.o, Q = fpQ(o), D = FP[g.c.id], F = Q ? fpEstado(Q, V) : o.al ? o.al._fp || fpAliado(o.al) : { s: -9, mu: 0, q: 0, gap: 0.6, fc: 0.6, n: 0 }; return D.pose(o, Q, V, F, g.t);
}
function fpRegistra(id, D) {
  FP[id] = D; const V0 = HEROES[id]; HEROES[id] = { sinBola: true, sinVo: true, head: V0.head, suit: V0.suit, line: V0.line, fist: V0.fist,
    cuerpo(g, V) {
      if (!fpHay(D.hoja)) { hcirc(0, 0, g.r, V0.suit, V0.line, 2); hcirc(0, 0, g.r * 0.7, V0.head, V0.line, 1.5); heyes(g.r, g.o); return; }
      if (g.o.al) V = fpAliado(g.o.al).V; const K = fpKit(g, V); acDano(g.o, g.r); if (K.gira) ctx.rotate(K.gira); const h = g.o.hurtFlash > 0 ? fpTinte(D.hoja) : g.o.al && g.o.al.golemita ? fpTinte(D.hoja, 'rgba(24,52,46,.5)') : null, vie = AC_HOJA; if (h) AC_HOJA = h; fpPlano = !!g.o.sinSombra; try { D.pinta(g, V, K); } finally { AC_HOJA = vie; fpPlano = false; }
    },
    suelta(g) { if (fpHay(D.hoja) && D.arma) D.arma(g); } };
}
// punta visible del arma en el mundo
function salidaDe(Q) { { const s = t3Salida(Q); if (s) return s; }
  const D = Q && Q.c && !Q.c.skin && FP[Q.c.id]; if (!D || !D.sal) return null; const V = Q._vd || VD_0, F = fpEstado(Q, V) || { s: -9, mu: 0, q: 0, gap: 0.6, fc: 0.6, n: 0 }, K = D.pose({ pl: Q, t: game.t }, Q, V, F, game.t), [x, y, a] = D.sal(K), A = Q.angle + (Q._vd && Q._vd.S ? vdGiro(Q._vd) : 0) + (K.gira || 0), z = Q.c.r * VIS_SCALE, c = Math.cos(A), s = Math.sin(A);
  return { x: Q.x + (x * c - y * s) * z, y: Q.y + (x * s + y * c) * z, a: A + (a || 0) };
}
function balaDesde(b) {   // cuánto se aparta el dibujo de la bala de la bala de verdad mientras sale del arma: [x, y, tamaño]
  if (b._fpx === undefined) { const Q = b.o || P, s = Q && !Q.breath && Math.abs(b.x - Q.x) + Math.abs(b.y - Q.y) < 90 && !Q.dash && !(FP[Q.c.id] && FP[Q.c.id].radial && FP[Q.c.id].radial(Q)) ? salidaDe(Q) : null; b._fpt = game.t; if (s) { b._fpx = s.x - b.x; b._fpy = s.y - b.y; b._fpd = FP[Q.c.id].junta || 0.16; } else b._fpx = b._fpy = 0; }
  const k = b._fpd ? Math.max(0, 1 - (game.t - b._fpt) / b._fpd) : 0; b._fox = b._fpx * k; b._foy = b._fpy * k; return k ? [b._fpx * k, b._fpy * k, b.style === 'tracer' || b.style === 'rock' ? 1 : 0.3 + 0.7 * (1 - k)] : null;   // y nace pequeña
}
// lo que se dibuja en el mundo por encima del personaje: fogonazo en la boca, humo y casquillos
function fpAire(cx, cy) { for (const Q of players) { const D = Q.c && !Q.c.skin && FP[Q.c.id]; if (!D || !D.aire || t3Mio(Q) || Q.dead || Q.fusKind || !cdSee(Q.x, Q.y, 120) || !Q._fp) continue; ctx.save(); D.aire(Q, Q._fp, cx, cy); ctx.restore(); } }

// ================================================================ Escopetera
const ES = 'fx-p-escopetera', ES_Z = 0.68;   // tamaño del arma: de la culata (-1,9) a la boca (1,88) de su celda
// postura: x, y = culata; a = ángulo del arma; gi = giro del tronco; cor = corredera (0 delante, 1 atrás); mi = mano izquierda suelta [x, y] o null (en la corredera)
function esPose(o, Q, V, F, t) {
  const K = { x: -0.2, y: 0.6, a: -0.045, gi: 0.42, cor: 0, em: 0, ca: 0.05, lean: 0, mi: null, bala: 0, gira: 0, cas: -1, br: 0, brasa: 0, dash: 0, lat: 0 };
  let u = Q ? t - F.s : 9, gap = Q ? F.fc || 0.6 : 0.6, pt = o.preview ? t % 7 : -1; if (o.preview) { u = pt - 2.2; }
  const cu = acGesto(o, 'culata'), ca = acGesto(o, 'racion'), drag = Q && (Q.permDragon || (Q.ultBuff && Q.ultBuff.id === 'dragon'));
  if (ca >= 0) u = 9;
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
  if (ca >= 0) {   // ulti: mete el cartucho de dragón, monta de un tirón y la planta
    const f = fpS(ca, 0, 0.14) * (1 - fpS(ca, 0.72, 0.92)); K.x += (0.1 - K.x) * f; K.y += (0.6 - K.y) * f; K.a += (-0.5 - K.a) * f; K.gi += (0.05 - K.gi) * f; K.lean -= 0.1 * f; K.brasa = 1;
    if (ca < 0.42) { const c = Math.cos(K.a), s = Math.sin(K.a), L = 1.65 * ES_Z, q = fpS(ca, 0.1, 0.34); K.mi = [fpMez(-0.1, K.x + c * L + s * 0.16, q), fpMez(-0.7, K.y + s * L - c * 0.16, q)]; K.bala = 2; K.dedo = 1; } else { const b = clamp((ca - 0.44) / 0.32, 0, 1); K.cor = b < 0.4 ? fpS(b, 0, 0.4) : 1 - fpS(b, 0.5, 0.85); K.x -= 0.2 * fpGolpe(ca - 0.68, 0.03, 0.2); }
  }
  if (Q && Q.dash) {   // embestida: mete el hombro, el arma cruzada y pegada al pecho, y el cuerpo por delante de los pies
    if (Q._fpD !== Q.dash) { Q._fpD = Q.dash; Q._fpDt = t; } K.dash = fpS(t - Q._fpDt, 0, 0.07); F.dt = t; F.da = Math.atan2(Q.dash.vy, Q.dash.vx);
  } else if (Q && F.dt !== undefined && t - F.dt < 0.22 && t >= F.dt) K.dash = 1 - fpS(t - F.dt, 0, 0.2);
  if (K.dash > 0) { const f = K.dash, D = angDiff(F.da, Q.angle); K.gira = D * f; K.x += (1.2 - K.x) * f; K.y += (1.12 - K.y) * f; K.a += (-1.42 - K.a) * f; K.gi += (-0.3 - K.gi) * f; K.lean += 0.22 * f; K.ca += (0.12 - K.ca) * f; K.mi = null; }   // el arma va delante de la cara, como una barra: es lo que choca
  if (F.mu > 0.02 && K.dash < 0.5) { K.x -= Math.min(0.95, F.mu); K.a -= 0.12 * Math.min(1, F.mu); }
  const z = o.preview ? (pt < 1.7 ? 1 : 0) * fpS(pt, 0, 0.3) * (1 - fpS(pt, 1.4, 1.7)) : fpS(F.q, 3.5, 4); if (z > 0) { K.a += 0.42 * z; K.y += 0.05 * z; K.x += 0.04 * z; K.gi -= 0.2 * z; K.ca += (0.32 * Math.sin((o.preview ? pt * 3.4 : t * 0.9))) * z; }   // rato quieta: baja el arma y mira alrededor
  K.mov = V.m * (1 - K.dash); const s = V.S ? vdOnda(V) : Math.sin(V.ph); K.x += 0.035 * s * K.mov; K.a += 0.03 * s * K.mov; K.gi += V.sh * 0.6 + s * 0.05 * K.mov; K.y += 0.012 * Math.sin(t * 2.4) * (1 - V.m); K.u = u; K.drag = drag; return K;
}
const esEn = (K, x, y = 0) => { const L = (x + 1.9) * ES_Z, c = Math.cos(K.a), s = Math.sin(K.a); return [K.x + K.em * 0.5 + c * L - s * y, K.y + s * L + c * y]; };   // punto x del arma (en su celda) → radios
function esArma(K, r, brasa) {
  const [cx, cy] = esEn(K, 0), [qx, qy] = esEn(K, 0.62 - 0.36 * K.cor); fpP(ES, 6, cx * r, cy * r, r * ES_Z, K.a); fpP(ES, 7, qx * r, qy * r, r * ES_Z, K.a);
  if (brasa && !fpPlano) { const [bx, by] = esEn(K, 1.2); ctx.save(); ctx.translate(bx * r, by * r); ctx.rotate(K.a); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= brasa; ctx.drawImage(rkGlowSpr('255,96,20'), -r * 0.75, -r * 0.24, r * 1.5, r * 0.48); ctx.restore(); }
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
    if (cu < 0.2) gpBoca(x, y, S.a, cu / 0.2, 132, F.n); else if (u < 0.15) { if (dr) fpFogonazo(x, y, S.a, '255,84,12', u / 0.15, 96); else gpBoca(x, y, S.a, u / 0.15, 96, F.n); }
    if (dr && u < 0.42) esSopla(x, y, S.a, u / 0.42, F.n);
    if (u > 0.05 && u < 0.6 && !dr && OPT.fx !== 'bajo') for (let i = 0; i < 2; i++) { const f = clamp((u - 0.05 - i * 0.05) / 0.5, 0, 1); if (f > 0 && f < 1) efBocanada(ctx, x + Math.cos(S.a + (i - 0.5)) * 12 * f, y + Math.sin(S.a + (i - 0.5)) * 12 * f - 12 * f, 8 + 13 * f, f, '#d9d3cb', 0.34 * (1 - f), F.n * 3 + i); }
    if (fin < 1.6) for (let i = 0; i < 5; i++) { const f = (fin * 0.9 + i / 5) % 1, k = Math.min(1, (1.6 - fin) * 1.5); efBocanada(ctx, x + Math.sin(f * 5 + i) * 5, y - 40 * f, 8 + 15 * f, f, '#8b8580', 0.5 * k * Math.sin(Math.PI * f), i); }   // el cañón humea al acabarse el dragón
  } });
function esSopla(x, y, a, u, n) {   // cada tiro del aliento de dragón: una llamarada en abanico que corre con los perdigones y se apaga en hollín
  const im = artGet('fx-fuego'); if (!im) return; const g = ctx, few = OPT.fx === 'bajo', N = few ? 4 : 9, w = im.naturalWidth / 4, q = 1 - (1 - u) ** 2.4, al = Math.min(1, u * 9) * Math.min(1, (1 - u) * 2.6), a0 = g.globalAlpha; g.save();
  g.globalAlpha = a0 * 0.4 * al; g.drawImage(cdSoft('255,110,24'), x + Math.cos(a) * 80 * q - 90, y + Math.sin(a) * 80 * q - 90, 180, 180);
  for (let i = 0; i < N; i++) { const v = (i + 0.5) / N, h = (srnd(i + n * 7, 641) - 0.5) * 0.62, d = 14 + 168 * v * q, s = (13 + 25 * v) * (0.55 + 0.75 * q) * (0.8 + 0.4 * srnd(i + n, 642)), F = clamp(2.6 + u * 9.5 + v * 1.5, 2, 14.4), f = Math.floor(F), X = x + Math.cos(a + h) * d, Y = y + Math.sin(a + h) * d; for (const [k, m] of [[f, 1], [f + 1, F - f]]) if (m > 0.04) { g.globalAlpha = a0 * al * m; efCuadro(g, im, w, k, X, Y, s, i * 2.3 + n, i & 1 ? 1 : -1); } }
  if (!few) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) efLengua(g, i ? 'fuego' : 'oro', x, y, (46 + 34 * q) * (1 - u) * (i ? 0.85 : 1.1), a + (i ? (i - 1.5) * 0.44 : 0), game.t + i, al, i & 1); }
  g.restore();
}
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
    const k = fpGolpe(u, 0.05, 0.4), l = fpExp(u, 0.12); K.x += 0.44 * k; K.y -= 0.22 * k; K.gi -= 0.34 * k; K.mi[0] -= 0.75 * k; K.mi[1] -= 0.12 * k; K.luz += 0.9 * l; K.orb += 0.35 * l; K.em += 0.12 * k; K.ac = Math.max(K.ac, k); }
  const gT = acGesto(o, 'toca'), gF = acGesto(o, 'lanzaf'), gM = acGesto(o, 'mete'), h = 3 / 7;
  if (gT >= 0) {   // tormenta: levanta el báculo de pie con las dos manos y da con él en el suelo
    const al = fpS(gT, 0, h * 0.75), g = gT < h ? 0 : 1, ba = fpS(gT, 0.72, 1), f = al * (1 - ba), z = g ? fpGolpe(gT - h, 0.01, 0.3) : 0; K.x += (1.12 - K.x) * f; K.y += (0.34 - K.y) * f; K.a += (-0.42 - K.a) * f; K.ac += (0.5 - K.ac) * f; K.gi *= 1 - f; K.mi[0] += (1.16 - K.mi[0]) * f; K.mi[1] += (0.02 - K.mi[1]) * f; K.ab = 1 - f; K.orb += f * (g ? 0.35 + 0.6 * z : 0.55 * al); K.luz += f * (g ? 0.4 + z : 0.7 * al); K.em += 0.2 * z; }
  if (gF >= 0) {   // bola de fuego: recoge el báculo, el foco prende y lo descarga con todo el cuerpo
    const at = fpS(gF, 0, h * 0.8) * (gF < h ? 1 : 0), z = gF < h ? 0 : fpGolpe(gF - h, 0.02, 0.5); K.x += -0.3 * at + 0.6 * z; K.y += 0.42 * at - 0.24 * z; K.a -= 0.1 * at; K.gi += 0.3 * at - 0.5 * z; K.mi[0] += 0.55 * at - 0.9 * z; K.mi[1] += 0.36 * at; K.em += -0.12 * at + 0.24 * z; K.fue = gF < h ? fpS(gF, 0.04, h) : 1 - fpS(gF, h, 0.95); K.orb += 0.75 * at + 0.4 * z; K.luz += 0.8 * at + z; }
  if (Q && Q.anim && Q.anim.k === 'mete' && F.me !== Q.anim) { F.me = Q.anim; F.mt = Q.anim.s; } const m = Q && F.mt !== undefined && t >= F.mt ? t - F.mt : 9;
  if (m < 1.75) {   // meteorito: llama al cielo con el báculo en alto, lo señala y aguanta hasta que cae (0,4 + 1,1 s)
    const al = fpS(m, 0, 0.26), sn = m < 0.4 ? fpS(m, 0.28, 0.4) : 1, cae = m >= 1.5 ? fpGolpe(m - 1.5, 0.02, 0.22) : 0, fi = 1 - fpS(m, 1.5, 1.74), ti = m > 0.4 && m < 1.5 ? 0.02 * Math.sin(t * 43) : 0, dis = u < m && u < 0.35 ? fpS(u, 0.1, 0.35) : 1, f = al * fi * dis;
    K.fue = Math.max(K.fue, f); K.a += ((1 - sn) * 1.15 - 0.1 * sn + ti - K.a) * f; K.x += (fpMez(0.55, 1.0, sn) - K.x) * f; K.y += (fpMez(0.55, 0.42, sn) - K.y) * f; K.ac += (fpMez(0.42, 0.86, sn) - K.ac) * f; K.mi[0] += (fpMez(0.45, 1.0, sn) - K.mi[0]) * f; K.mi[1] += (fpMez(-1.25, -0.5, sn) + ti - K.mi[1]) * f; K.gi += (fpMez(-0.3, 0.1, sn) - K.gi) * f; K.orb += f * (0.5 + 0.12 * Math.sin(t * 19)); K.luz += f * 0.9; K.em -= 0.1 * f; K.em -= 0.3 * cae; K.ca -= 0.1 * cae; }
  if (Q && F.mu > 0.02) { const q = Math.min(1, F.mu) * (gT >= 0 || gF >= 0 || m < 1.75 ? 0.4 : 1); K.x = Math.max(K.x - 0.4 * q, 0.62); K.ac = Math.max(0.36, K.ac - 0.35 * q); K.a -= 0.5 * q; K.y = Math.max(K.y, 0.34); }
  const z = o.preview ? fpS(pt, 0.2, 0.7) * (1 - fpS(pt, 2.5, 3)) : fpS(F.q, 3.5, 4.1); if (z > 0) {   // rato quieto: planta el báculo como un bastón y se atusa la barba
    const q = o.preview ? pt : t, mb = Math.max(0, Math.sin(q * 1.5)); K.x += (0.5 - K.x) * z; K.y += (0.98 - K.y) * z; K.a += (0.5 - K.a) * z; K.ac += (0.42 - K.ac) * z; K.gi += (0.05 - K.gi) * z; K.orb += 0.22 * z; K.mi[0] += (1.18 + 0.12 * Math.sin(q * 5) * mb - K.mi[0]) * z * mb; K.mi[1] += (-0.16 - K.mi[1]) * z * mb; K.ca += 0.16 * Math.sin(q * 0.8) * z; K.barba = z * mb * 0.12 * Math.sin(q * 5); }
  K.u = u; return K;
}
const maFoco = K => { const L = (MA_ORB + 0.5) * MA_Z * K.ac; return [K.x + K.em * 0.6 + Math.cos(K.a) * L, K.y + Math.sin(K.a) * L]; };
function maBaculo(K, r) {
  const c = Math.cos(K.a), s = Math.sin(K.a), L = 0.5 * MA_Z * K.ac, gr = 1 + (1 - K.ac) * 0.22, X = (K.x + K.em * 0.6 + c * L) * r, Y = (K.y + s * L) * r; fpP(MA, 6, X, Y, r * MA_Z, K.a, K.ac, gr); const [fx, fy] = maFoco(K), R = r * 0.27 * K.orb, a0 = ctx.globalAlpha;
  fpP(MA, 7, fx * r, fy * r, R, 0.25 * Math.sin(K.u || 0)); if (fpPlano) return; if (K.fue > 0) { ctx.globalAlpha = a0 * K.fue * 0.85; ctx.drawImage(cdSoft('255,96,10'), fx * r - R * 1.25, fy * r - R * 1.25, R * 2.5, R * 2.5); ctx.globalAlpha = a0; } ctx.globalCompositeOperation = 'lighter'; if (K.fue > 0) { ctx.globalAlpha = a0 * K.fue; const z = R * 3.4; ctx.drawImage(rkGlowSpr(MA_FU), fx * r - z, fy * r - z, z * 2, z * 2); }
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

// ================================================================ Chef
const CH = 'fx-p-chef', CH_CU = 0.5, CH_SA = 0.74;   // tamaño del cuchillo y de la sartén
// postura: md, mi = manos; cd, ci = cuchillo en cada una [ángulo, tamaño]; sar = [ángulo de la sartén, tamaño]; tar = tarta en la mano izquierda (tamaño)
function chMano(u, gap, s, K, i) {   // un lanzamiento con hombro, codo y muñeca: latigazo, baja la mano al delantal, saca otro cuchillo y arma el brazo
  const C = clamp(gap, 0.16, 0.6) * 2; if (u < 0 || u > C * 1.3 + 0.3) return; const f = 1 - fpS(u, C * 1.3, C * 1.3 + 0.3), M = i ? K.mi : K.md, B = i ? K.ci : K.cd, r0 = [M[0], M[1]], a0 = B[0], z0 = B[1];
  const ext = [1.62, s * 0.3], cin = [0.28, s * 0.92], arm = [-0.28, s * 1.38], a = fpS(u, 0.07, C * 0.42), b = fpS(u, C * 0.46, C * 0.8), x = fpMez(fpMez(ext[0], cin[0], a), arm[0], b), y = fpMez(fpMez(ext[1], cin[1], a), arm[1], b) + s * 0.25 * Math.sin(Math.PI * a) * (1 - b);
  M[0] = fpMez(r0[0], x, f); M[1] = fpMez(r0[1], y, f); const z = u < C * 0.42 ? 0 : fpS(u, C * 0.42, C * 0.5); B[1] = fpMez(z0, z, f); B[0] = fpMez(a0, s * fpMez(1.5, -2.5 + 0.5, b) * (u > C * 0.42 ? 1 : 0), f); K.gi -= s * (0.5 * fpGolpe(u, 0.02, C * 0.42) - 0.24 * b * f); K.em += 0.12 * fpGolpe(u, 0.02, 0.2);
}
function chPose(o, Q, V, F, t) {
  const s = V.S ? vdOnda(V) : Math.sin(V.ph), mv = V.m, pt = o.preview ? t % 7 : -1, K = { md: [0.98 + 0.12 * s * mv, 0.66], mi: [0.7 - 0.3 * s * mv, -0.8 + 0.03 * Math.sin(t * 1.9)], cd: [-0.1, 1], ci: [0.1, 0], sar: null, tar: 0, gi: 0.1 - 0.07 * s * mv, em: 0, ca: 0, gira: 0, go: 0, abi: 1, br: 0 };
  let u = Q ? t - F.s : 9, gap = Q ? F.fc || 0.4 : 0.4, n = F.n; if (o.preview) { const L = [2.7, 3.1, 3.5]; n = 0; u = 9; L.forEach((q, i) => { if (pt >= q) { u = pt - q; n = i + 1; } }); if (n < 2) gap = 0.4; }
  const h = n & 1 ? 1 : -1, ant = n > 1 ? u + (Q ? F.gap : 0.4) : 99, ge = (k, d, t0) => o.preview ? (pt >= t0 && pt < t0 + d ? (pt - t0) / d : -1) : acGesto(o, k), gS = ge('sarten', 0.85, 4.7), gT = ge('tarta', 0.45, 5.9);
  if (Q && Q.anim && Q.anim.k === 'sirve' && F.me !== Q.anim) { F.me = Q.anim; F.mt = Q.anim.s; } const m = Q && F.mt !== undefined && t >= F.mt ? t - F.mt : 9;
  if (n) for (const [q, w] of [[h, u], [-h, ant]]) chMano(w, gap, q, K, q < 0 ? 1 : 0);
  if (Q && Q.plateT !== undefined) { if (F.pl !== undefined && Q.plateT > F.pl + 2) F.plT = t; F.pl = Q.plateT; } const pu = Q && F.plT !== undefined && t >= F.plT ? t - F.plT : 9;
  if (pu < 0.5) { const f = 1 - fpS(pu, 0.3, 0.5), k = fpS(pu, 0, 0.09); K.mi[0] = fpMez(K.mi[0], fpMez(0.1, 1.35, k), f); K.mi[1] = fpMez(K.mi[1], fpMez(-1.1, -0.9, k), f); K.ci[1] *= 1 - f; K.gi += 0.3 * f * k; K.plato = f; }
  if (gS >= 0) {   // sartenazo: la saca de la espalda, la lleva por encima del hombro izquierdo y barre todo el arco de delante
    const w = gS * 0.85, sa = fpS(w, 0, 0.14), ca = fpS(w, 0.06, 0.36), sw = clamp((w - 0.43) / 0.125, 0, 1), re = fpS(w, 0.6, 0.84); let a = fpMez(-3.5, -2.35, ca) + (w > 0.3 && w < 0.43 ? 0.03 * Math.sin(w * 90) : 0); a += (1 - (1 - sw) ** 1.8) * 3.7; a -= 0.16 * fpGolpe(w - 0.555, 0.03, 0.2); const f = 1 - re, z = 1 + 0.2 * ca * (1 - sw);
    K.sar = [a, z * (0.62 + 0.38 * fpS(w, 0.02, 0.2)) * fpS(w, 0, 0.05) * (1 - fpS(w, 0.76, 0.85))]; const g = [0.12 + Math.cos(a) * 0.78, Math.sin(a) * 0.86], q = sa * f; for (const [M, d] of [[K.md, 0], [K.mi, 0.27]]) { M[0] = fpMez(M[0], g[0] + Math.cos(a) * d, q); M[1] = fpMez(M[1], g[1] + Math.sin(a) * d, q); } K.sg = g; K.cd[1] = K.ci[1] = 0; K.abi = 0; K.gi = fpMez(K.gi, a * 0.32, f * sa); K.em += -0.14 * ca * (1 - sw) + 0.2 * sw * f; K.ca += (a < 0 ? a * 0.1 : a * 0.2) * f; }
  if (gT >= 0) {   // tarta: la sostiene en la palma, coge impulso y la empuja
    const w = gT * 0.45, at = fpS(w, 0, 0.1), em = fpS(w, 0.12, 0.2), f = 1 - fpS(w, 0.3, 0.45); K.mi[0] = fpMez(K.mi[0], fpMez(fpMez(0.5, -0.3, at), 1.62, em), f); K.mi[1] = fpMez(K.mi[1], fpMez(-1.12, -0.24, em), f); K.ci[1] = 0; K.tar = w < 0.2 ? fpS(w, 0, 0.05) * (1 + 0.15 * at) : 0; K.gi += (-0.4 * at + 0.85 * em) * f; K.em += (-0.1 * at + 0.3 * em) * f; K.abi = 1; }
  if (m < 1.05) {   // banquete: recoge los brazos y abre los cuchillos en abanico dando una vuelta entera
    const at = fpS(m, 0, 0.22), ab = fpS(m, 0.25, 0.33), f = 1 - fpS(m, 0.82, 1.05); for (const [M, q] of [[K.md, 1], [K.mi, -1]]) { M[0] = fpMez(M[0], fpMez(0.72, 0.12, ab), at * f); M[1] = fpMez(M[1], q * fpMez(-0.2, 1.72, ab), at * f); } const c = (m < 0.25 ? at : m < 0.45 ? 0 : m < 0.65 ? fpS(m, 0.45, 0.52) : 0) * f; for (const [B, q] of [[K.cd, 1], [K.ci, -1]]) { B[1] = m < 0.8 ? c : B[1]; if (m < 0.8) B[0] = q * fpMez(-0.6, 1.5, ab); } K.gira = TAU * (fpS(m, 0.22, 0.86)); K.gi *= 1 - f; K.em *= 1 - f; K.go += 0.14 * ab * f; }
  if (Q && F.mu > 0.02) { const q = Math.min(0.55, F.mu); K.md[0] -= q; K.mi[0] -= q * 0.6; }
  const z = o.preview ? fpS(pt, 0.1, 0.5) * (1 - fpS(pt, 2.3, 2.7)) : fpS(F.q, 3, 3.5);
  if (z > 0) {   // rato quieto: lanza el cuchillo al aire y se atusa el bigote
    const q = (o.preview ? pt * 0.86 : t) % 2.5, k = q < 0.95 ? q / 0.95 : -1; K.md[0] += (0.86 - K.md[0]) * z; K.md[1] += (0.86 - K.md[1]) * z; if (k >= 0) { K.vuela = [k, z]; K.md[0] -= 0.16 * Math.sin(Math.PI * k) * z; } const b = fpS(q, 1.1, 1.35) * (1 - fpS(q, 2.2, 2.45)); K.mi[0] += (0.92 + 0.05 * Math.sin(q * 16) - K.mi[0]) * b * z; K.mi[1] += (-0.68 - 0.06 * Math.cos(q * 16) - K.mi[1]) * b * z; K.big = b * z; K.ca += 0.1 * b * z; }
  K.br = V.hit || 0; K.u = u; K.h = h; K.gT = gT; return K;
}
const chMedio = (i, M, a, z, r) => fpP(CH, i, M[0] * r, M[1] * r, r * z, a);
function chCuchillo(M, B, r, z = 1) { if (B[1] < 0.03) return; const q = CH_CU * B[1] * z; fpP(CH, 6, M[0] * r + Math.cos(B[0]) * 1.15 * q * r, M[1] * r + Math.sin(B[0]) * 1.15 * q * r, r * q, B[0]); }
fpRegistra('chef', { hoja: CH, pose: chPose, largo: 1.9, junta: 0.14, radial: Q => Q._fp && Q._fp.mt !== undefined && game.t - Q._fp.mt < 1 && game.t >= Q._fp.mt,
  sal: K => { if (K.gT >= 0) return [K.mi[0] + 0.1, K.mi[1], 0]; const M = K.h < 0 ? K.mi : K.md; return [M[0] + 0.35, M[1], 0]; },
  arma(g) { fpP(CH, 6, 0, 0, g.r * 0.62, 0); },
  pinta(g, V, K) {
    const r = g.r, t = g.t, o = g.o, tx = K.em * r, run = V.run, br = 1 + 0.025 * Math.sin(t * 2.4) * (1 - V.m), n = V.cl;
    fpPies(CH, 4, V, r, { sep: 0.42 });
    for (const q of [-1, 1]) acCinta(CH, 4, 5, fpCurva(-r * 0.62 + tx, q * r * 0.08, Math.PI + q * (0.42 - 0.2 * run) + n * 0.8, r * (0.72 + 0.2 * run), -n * 1.6 + 0.3 * Math.sin(t * 1.8 + q) * (1 - run), 0.16 + 0.2 * run, t * (2 + 8 * run) + q * 2, 7), r * 0.12, r * 0.2, 0.13);
    fpC(CH, 9, -r * 0.06 + tx * 0.4, 0, r, K.gi * 0.35);
    ctx.save(); ctx.translate(tx, 0); ctx.rotate(K.gi); fpC(CH, 0, -r * 0.02, 0, r * 1.04, 0, br, br); ctx.restore();
    const [ax, ay] = fpRot(-0.04, -0.72, K.gi), [bx, by] = fpRot(-0.04, 0.72, K.gi), cx = r * (0.1 + K.em * 0.85), cg = K.ca - n * 0.12;
    const cabeza = () => { ctx.save(); ctx.translate(cx, 0); ctx.rotate(cg); fpC(CH, 1, 0, 0, r * 0.98); const w = 0.05 * Math.sin(t * 1.7) * (1 - V.m) - n * 0.25; fpC(CH, 8, -r * (0.5 + 0.08 * run) - K.em * r * 0.25, -n * r * 0.22 + 0.05 * r * Math.sin(V.ph) * V.m, r * 0.67, w + K.go, 1 + 0.02 * Math.sin(t * 2.4) + 0.07 * Math.abs(Math.sin(V.ph)) * V.m, 1 + 0.02 * Math.cos(t * 2.4) - 0.04 * Math.abs(Math.sin(V.ph)) * V.m); ctx.restore(); };
    if (!o.tend) {
      const sar = K.sar && K.sar[1] > 0.03 ? K.sar : null;
      if (sar) { const a = sar[0], q = CH_SA * sar[1]; fpP(CH, 7, K.sg[0] * r + tx + Math.cos(a) * 1.25 * q * r, K.sg[1] * r + Math.sin(a) * 1.25 * q * r, r * q, a); }
      chCuchillo([K.mi[0] + K.em, K.mi[1]], K.ci, r); if (!K.vuela) chCuchillo([K.md[0] + K.em, K.md[1]], K.cd, r);
      if (K.tar > 0.03) fpP(CH, 11, (K.mi[0] + 0.25) * r + tx, K.mi[1] * r, r * 0.46 * K.tar, t * 0.6);
      fpBrazo(CH, 2, K.abi && K.ci[1] < 0.5 ? 10 : 3, ax * r + tx, ay * r, K.mi[0] * r + tx, K.mi[1] * r, r, -1, 0.74, 0.84, 0.44); fpBrazo(CH, 2, K.vuela ? 10 : 3, bx * r + tx, by * r, K.md[0] * r + tx, K.md[1] * r, r, 1, 0.74, 0.84, 0.44);
      if (K.vuela) { const [k, z] = K.vuela, h = Math.sin(Math.PI * k) * z; chCuchillo([K.md[0] + 0.12 * h, K.md[1] + 0.06 * h], [K.cd[0] + TAU * 2 * fpS(k) * (z > 0.5 ? 1 : 0), 1], r, 1 + 0.5 * h); }
      cabeza();
    } else cabeza();
  } });

// ================================================================ Gólem
const GO = 'fx-p-golem', GO_L = '45,212,191';
// postura: md, mi = puños; pie = [alto 0-1, x, y] del pie que pisa; luz = grietas; ro = cuánto se ha abierto el cuerpo; pe = peñasco [x, y, tamaño, giro]
function goPose(o, Q, V, F, t) {
  const s = V.S ? vdOnda(V) : Math.sin(V.ph), mv = V.m, pt = o.preview ? t % 7 : -1, res = Math.sin(t * 1.5), K = { md: [0.96 + 0.52 * s * mv, 1.0 + 0.03 * res], mi: [0.96 - 0.52 * s * mv, -1.0 - 0.03 * res], pie: null, luz: 0.5 + 0.18 * Math.sin(t * 2.5), ro: 0, pe: null, gi: 0.12 * s * mv, em: 0, ca: 0, gira: 0, ab: 0, sc: 1, u: 9 };
  const ge = (k, d, t0) => o.preview ? (pt >= t0 && pt < t0 + d ? (pt - t0) / d : -1) : acGesto(o, k); let u = Q || o.al ? t - F.s : 9, sw = (Q ? Q.swing : o.swing) || 1; if (o.preview) { u = pt < 2.6 ? 9 : pt < 3.4 ? pt - 2.6 : pt - 3.4; sw = pt < 3.4 ? 1 : -1; }
  sw = -sw; const pre = Q && F.n && u > 0.4 && F.gap < 1.8 && Q.fireCd > 0 && Q.fireCd < 0.17 && !Q.anim ? fpS(0.17 - Q.fireCd, 0, 0.12) : 0; if (pre) { const A = sw > 0 ? K.mi : K.md; A[0] = fpMez(A[0], 0.12, pre); A[1] = fpMez(A[1], -sw * 1.3, pre); K.gi -= sw * 0.3 * pre; K.em -= 0.12 * pre; }   // echa atrás el puño que toca un instante antes, para que llegue con el golpe
  const gg = Q && V.S ? vdGiro(V) : 0, ob = fpRot(2.08, sw * 0.1, -gg);   // el puño acaba en la línea de tiro aunque el cuerpo gire con el golpe: ahí nacen el destello y el polvo
  if (u < 0.95) {   // puñetazo: el hombro va detrás del puño, el otro brazo hace de contrapeso y vuelve despacio porque pesa
    const k = u < 0.02 ? 0.72 + 14 * u : 1 - fpS(u, 0.15, 0.62), A = sw > 0 ? K.md : K.mi, B = sw > 0 ? K.mi : K.md, g = fpS(u, 0.5, 0.75) * (1 - fpS(u, 0.75, 0.95)); A[0] = fpMez(A[0], ob[0], k); A[1] = fpMez(A[1], ob[1], k); B[0] = fpMez(B[0], 0.1, k); B[1] = fpMez(B[1], -sw * 1.24, k); B[0] -= 0.2 * g; K.gi -= sw * 0.62 * k; K.em += 0.3 * k; K.luz += 0.8 * k; K.golpe = k; }
  const gP = ge('pisa', 0.7, 4.4), gA = ge('arranca', 0.45, 5.7), gE = o.preview ? -1 : acGesto(o, 'estalla');
  if (gP >= 0) {   // pisotón: carga el peso atrás, levanta la pierna y la deja caer; los brazos bajan con ella
    const w = gP * 0.7, al = fpS(w, 0, 0.26), ba = fpS(w, 0.31, 0.36), f = 1 - fpS(w, 0.5, 0.7), z = fpGolpe(w - 0.36, 0.01, 0.24); K.pie = [al * (1 - ba) * f, 0.92 * al * f, 0.5 + 0.28 * al * f]; K.em += (-0.32 * al * (1 - ba) + 0.2 * ba) * f; K.gi += (0.34 * al * (1 - ba) - 0.2 * ba) * f; for (const [M, q] of [[K.md, 1], [K.mi, -1]]) { M[0] = fpMez(M[0], fpMez(-0.1 - 0.15 * q, 0.86, ba), al * f); M[1] = fpMez(M[1], q * fpMez(1.62, 1.28, ba), al * f); } K.sc += 0.06 * al * (1 - ba) - 0.1 * z; K.luz += 0.9 * al * f; K.ab = al * (1 - ba) * f; }
  if (gA >= 0) {   // peñasco: hunde las manos, lo arranca, lo sube por encima de la cabeza y lo tira
    const w = gA * 0.62, hu = fpS(w, 0, 0.07), al = clamp((w - 0.06) / 0.17, 0, 1) ** 1.35, ti = fpS(w, 0.25, 0.3), f = 1 - fpS(w, 0.4, 0.62), x = fpMez(fpMez(1.5, 0.25, al), 1.72, ti); for (const [M, q] of [[K.md, 1], [K.mi, -1]]) { M[0] = fpMez(M[0], x, hu * f); M[1] = fpMez(M[1], q * fpMez(0.72, 0.5, ti), hu * f); } if (w < 0.3) K.pe = [x + 0.12, 0, fpMez(0.55, 1.2, fpS(w, 0, 0.2)) * (1 + 0.16 * al) * (1 + 0.32 * ti), 0.5 * al + 0.6 * ti + 0.025 * Math.sin(w * 150) * (1 - al), fpS(al, 0.12, 0.8) * (1 - fpS(ti, 0.3, 1))];K.em += (0.2 * hu - 0.5 * al + 0.7 * ti) * f; K.sc += 0.06 * al * (1 - ti); K.ab = f; K.luz += 0.7 * al * f; }
  if (gE >= 0) {   // muerte: se encoge sobre el núcleo, revienta en pedazos y se vuelve a juntar
    const w = gE, en = fpS(w, 0, 0.26) * (1 - fpS(w, 0.32, 0.34)), ro = fpS(w, 0.32, 0.4) * (1 - fpS(w, 0.6, 0.92)), v = 0.03 * Math.sin(t * 80) * en; for (const [M, q] of [[K.md, 1], [K.mi, -1]]) { M[0] = fpMez(M[0], 0.72 + v, en); M[1] = fpMez(M[1], q * 0.3 + v, en); } K.sc -= 0.12 * en; K.em -= 0.12 * en; K.luz += 2 * en + 1.4 * ro; K.ro = ro; K.gE = w; }
  if (o.tend) { K.ro = 0.62; K.luz = 0.05; K.roto = 1; }   // derrotado: se deshace en piezas apagadas
  const z = o.al ? 0 : o.preview ? fpS(pt, 0.2, 0.6) * (1 - fpS(pt, 2.1, 2.6)) : fpS(F.q, 3, 3.5);
  if (z > 0) { const q = (o.preview ? pt : t) % 2.4, c = fpGolpe(q - 0.5, 0.09, 0.5) + fpGolpe(q - 1.1, 0.09, 0.5); for (const [M, e] of [[K.md, 1], [K.mi, -1]]) { M[0] += (1.16 - M[0]) * z; M[1] += (e * fpMez(0.86, 0.46, Math.min(1, c)) - M[1]) * z; } K.luz += c * z * 0.8; K.choca = z * c; K.ca += 0.14 * Math.sin(t * 0.7) * z; }   // rato quieto: choca los puños
  if (Q && F.mu > 0.02) { const q = Math.min(0.9, F.mu); K.md[0] -= q; K.mi[0] -= q; } K.u = u; K.sw = sw; return K;
}
function goGrieta(x, y, R, al) { if (fpPlano || al <= 0) return; const a0 = ctx.globalAlpha; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * Math.min(1, al); ctx.drawImage(rkGlowSpr(GO_L), x - R, y - R, R * 2, R * 2); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a0; }
fpRegistra('golem', { hoja: GO, pose: goPose, largo: 0, junta: 0.12, sal: K => K.pe ? [K.pe[0], 0, 0] : [1.7, 0, 0],
  pinta(g, V, K) {
    const r = g.r * K.sc, t = g.t, tx = K.em * r, n = V.cl, L = K.luz, e = K.ro * r, br = 1 + 0.018 * Math.sin(t * 1.5);
    const X = (a, d) => [Math.cos(a) * d * e, Math.sin(a) * d * e];   // al reventar, cada pieza sale por su lado
    if (K.ro > 0.01) { const q = 0.75 + 0.35 * K.ro; if (!K.roto) { goGrieta(0, 0, r * 3.2 * q, K.ro); fpP(GO, 8, 0, 0, r * 0.62 * q, t * 3); } for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 1.6, d = r * (1.5 + 0.8 * srnd(i, 91)) * K.ro; fpP(GO, i & 1 ? 5 : 11, Math.cos(a) * d, Math.sin(a) * d, r * (0.15 + 0.08 * srnd(i, 17)), a * 3); } }
    const P0 = K.pie; if (P0) { fpC(GO, 4, -r * 0.1 + X(2.4, 1.3)[0], -r * 0.5, r, -0.1, 1, -1); if (P0[0] > 0.02) { ctx.save(); ctx.globalAlpha *= 0.45; ctx.drawImage(cdSoft('4,4,10'), P0[1] * r - r * 0.55 + 5, P0[2] * r - r * 0.45 + 9, r * 1.2, r); ctx.restore(); } fpBrazo(GO, 2, 2, r * 0.1, r * 0.3, P0[1] * r * 0.8, P0[2] * r, r, 1, 0.55, 0.55, 0.56); fpC(GO, 4, P0[1] * r, P0[2] * r, r * (1 + 0.34 * P0[0]), 0.08, 1, 1); }
    else { ctx.save(); const q = X(Math.PI, 0.9); ctx.translate(q[0], q[1]); fpPies(GO, 4, V, r, { sep: 0.5, k: 1.04, abre: K.ro * 1.2 }); ctx.restore(); }
    { const q = X(2.9, 0.5); fpC(GO, 9, -r * 0.1 + tx * 0.4 + q[0], q[1], r, K.gi * 0.4 + K.ro * 0.8); }
    { const q = X(3.5, 1.15); ctx.save(); ctx.translate(tx + q[0], q[1]); ctx.rotate(K.gi - K.ro * 0.9); goGrieta(0, 0, r * 0.95, L * 0.55); fpC(GO, 0, -r * 0.08, 0, r * 0.98, 0, br, br); goGrieta(-r * 0.1, 0, r * 0.8, (L - 0.4) * 0.5); ctx.restore(); }
    const pe = K.pe; if (pe && pe[4] < 1) { ctx.save(); ctx.globalAlpha *= 0.6; ctx.drawImage(cdSoft('20,12,4'), pe[0] * r - r, -r * 0.9, r * 2, r * 1.9); ctx.restore(); fpP(GO, 6, pe[0] * r, 0, r * 0.62 * pe[2], pe[3]); }
    for (const s of [-1, 1]) {
      const M = s > 0 ? K.md : K.mi, q = X(s * 1.25, 1.35), w = X(s * 0.62, 1.7), [hx, hy] = fpRot(0.02, s * 0.84, K.gi), x0 = hx * r + tx + q[0], y0 = hy * r + q[1], x1 = M[0] * r + tx * 0.6 + w[0], y1 = M[1] * r + w[1];
      fpBrazo(GO, 2, K.ab > 0.4 ? 10 : 3, x0, y0, x1, y1, r, s, 0.84, 1.0, 0.64, 0.8); if (K.golpe > 0.3 && s === K.sw) goGrieta(x1, y1, r * 0.9, K.golpe * 0.22); fpC(GO, 7, x0, y0, r * 0.92, s * 0.5 + K.gi + K.ro * s, 1, s);
    }
    if (K.choca > 0.8) goGrieta(1.5 * r, 0, r * 0.9, (K.choca - 0.8) * 4);
    { const q = X(0.15, 1.2), x = r * 0.26 + tx * 1.1 + q[0], a = K.ca - n * 0.1 + K.ro * 0.5; ctx.save(); ctx.globalAlpha *= 0.5; ctx.drawImage(cdSoft('0,0,0'), x - r * 1.05, q[1] - r * 0.95, r * 2.2, r * 2); ctx.restore(); fpC(GO, 1, x, q[1], r * 0.86, a); const c = Math.cos(a), s = Math.sin(a); for (const e of [-1, 1]) goGrieta(x + (0.62 * c - e * 0.19 * s) * r, q[1] + (0.62 * s + e * 0.19 * c) * r, r * 0.34, 0.35 + L * 0.4); }
    if (pe && pe[4] > 0.01) { ctx.save(); ctx.globalAlpha *= pe[4]; fpP(GO, 6, pe[0] * r, 0, r * 0.62 * pe[2], pe[3]); ctx.restore(); }
  } });

// ================================================================ Rockera
const RQ = 'fx-p-rockera', RQ_Z = 0.72;   // tamaño de la guitarra; en su celda: pastillas en x = -0,85, mástil hasta 1,3 y clavijero en 1,85
const rqEn = (K, x, y = 0) => { const c = Math.cos(K.a), s = Math.sin(K.a); return [K.x + K.em * 0.8 + (c * x - s * y) * RQ_Z * K.zg, K.y + (s * x + c * y) * RQ_Z * K.zg]; };
// postura: x, y, a = guitarra; ras = mano derecha a lo ancho de las cuerdas (-1 arriba, 1 abajo); mas = mano izquierda a lo largo del mástil; mo = mano derecha suelta [x, y, tamaño] y cuánto; cu = cuernos
function rqPose(o, Q, V, F, t) {
  const K = { x: 1.1, y: 0.12, a: -0.86, zg: 1, gi: 0.16, em: 0, ca: 0, sc: 1, ras: 0.1, mas: 0.62, mo: null, cu: 0, vib: 0, cal: 1, gira: 0, ab: 0.05, cr: 0, ped: 0, pie: 0 };
  const bl = Q ? 60 / ((Q.c.bpm || 120) + (Q.bpmBonus || 0)) : 0.5, ph = ((t % bl) + bl) % bl / bl, bn = Math.floor(t / bl), nod = (1 - ph) ** 2.2, pt = o.preview ? t % 8 : -1, s = V.S ? vdOnda(V) : Math.sin(V.ph);
  let u = Q ? t - F.s : 9, q = Q ? Q.rkQ === undefined ? 1 : Q.rkQ : 3; if (o.preview) u = pt > 2 && pt < 5.8 ? (pt - 2) % bl : 9;
  K.ca += 0.05 * nod * (bn & 1 ? 1 : -1); K.cab = 0.07 * nod; K.gi += 0.04 * nod * (bn & 1 ? 1 : -1); K.cr = 0.2 * nod;   // la cabeza lleva el pulso: es el metrónomo del personaje
  // rasgueo: la mano cruza las cuerdas de un golpe y sigue de largo; después vuelve sin prisa
  const FZ = q >= 3 ? 1 : q === 2 ? 0.8 : q === 0 ? 0.75 : 0.62;
  if (u < 0.5) {
    const cae = clamp(u / 0.05, 0, 1), vu = fpS(u, 0.12, 0.34), g = 1 - fpS(u, 0.05, 0.36); K.ras = fpMez(fpMez(-0.9, 1.05 + 0.35 * (FZ - 0.6), cae), 0.1, vu); K.vib = (1 - u / 0.5) ** 1.5 * FZ; K.cal = q;
    if (q === 0) { K.ras += 0.7 * g; K.a += 0.2 * g; K.y += 0.1 * g; K.ca += 0.26 * Math.sin(u * 24) * (1 - u / 0.5); K.em -= 0.1 * g; K.vib = 0; K.mas += 0.35 * g; }   // fuera de ritmo: se le va la mano, encoge la guitarra y niega con la cabeza
    else { K.a += (q >= 3 ? 0.34 : 0.14) * g; K.gi += (q >= 3 ? 0.3 : 0.14) * g; K.em += (q >= 3 ? 0.16 : 0.06) * g; if (q >= 3) { K.zg += 0.09 * g; K.sc += 0.05 * fpGolpe(u, 0.05, 0.2); K.cr += 0.7 * g; K.ca += 0.12 * Math.sin(u * 13) * g; K.ab += 0.2 * g; } }
  }
  const esp = Q && Q.queuedStrum; if (esp) { if (F.qs === undefined || F.qs < 0) F.qs = t; } else F.qs = -1;
  const pre = o.preview ? (pt > 2 && pt < 5.8 ? fpS(ph, 0.6, 0.95) : 0) : esp ? fpS(t - F.qs, 0, 0.05) : u > bl * 0.5 && u < bl * 1.15 ? 0.75 * fpS(u, bl * 0.55, bl * 0.95) : 0;   // brazo en alto antes del pulso: el toque adelantado se ve preparado
  if (pre > 0) { K.ras = fpMez(K.ras, -1.25, pre); K.a -= 0.1 * pre; K.gi -= 0.12 * pre; K.em -= 0.05 * pre; }
  if (Q && Q.solo) {   // solo: arquea la espalda, sube el mástil y puntea a toda velocidad con la izquierda bajando por los trastes
    const f = fpS(5 + (Q.soloExtra || 0) - Q.solo.t, 0, 0.18) * fpS(Q.solo.t, 0, 0.15), n = t / bl * 4, k = Math.floor(n), z = srnd(k, 7), z2 = srnd(k + 1, 7); K.a = fpMez(K.a, -0.42 + 0.16 * Math.sin(t * TAU / bl / 4), f); K.y = fpMez(K.y, 0.22, f); K.x = fpMez(K.x, 1.06, f); K.em -= 0.16 * f; K.ras = fpMez(K.ras, 0.42 * Math.sin(n * TAU), u < 0.12 ? 0 : f); K.mas = fpMez(K.mas, 0.05 + 1.0 * fpMez(z, z2, fpS(n % 1, 0.5, 1)), f); K.vib = Math.max(K.vib, 0.7 * f); K.gi += 0.14 * Math.sin(t * TAU / bl / 2) * f; K.ca += (-0.12 + 0.1 * Math.sin(t * TAU / bl / 2)) * f; K.ab += 0.3 * f; K.zg += 0.05 * f; K.cr += 0.35 * f; K.solo = f; }
  const gP = acGesto(o, 'punteo'), gC = acGesto(o, 'concierto'), gM = acGesto(o, 'molino'), con = Q && Q.ultBuff && Q.ultBuff.id === 'concert' ? Q.ultBuff.t : -1;
  const aspa = (w, f, z = 1) => { const a = Math.PI * w; K.mo = [0.66 - 0.95 * (1 - Math.cos(2 * a)) / 2 + 0.1 * Math.sin(2 * a), 0.52 + 0.98 * Math.sin(a) + 0.24 * Math.sin(2 * a), 1 + 0.3 * Math.sin(a) * z, f]; };   // molinete: la mano sale de las cuerdas, da la vuelta por fuera y vuelve a caer en ellas
  if (con > -1) {   // concierto: un molinete por compás que cae justo en el pulso, salto y melenazo
    const f = gC >= 0 ? fpS(gC * 0.8, 0.42, 0.62) : Math.min(1, con * 4), w = fpMez(ph, ph * ph, 0.55); if (f > 0) aspa(w, f * (u < 0.1 ? 0 : 1)); const g = nod * f; K.a = fpMez(K.a, -0.66 + 0.3 * nod, f); K.vib = Math.max(K.vib, nod * f); K.cal = 3; K.sc += 0.1 * Math.sin(Math.PI * clamp((ph - 0.45) / 0.5, 0, 1)) * f; K.em += 0.2 * g; K.gi += 0.26 * g; K.cr += 0.8 * g; K.ca += 0.2 * nod * (bn & 1 ? 1 : -1) * f; K.cab += 0.12 * g; K.ab += 0.34 * f; K.zg += 0.08 * f;
    if (gC >= 0 && gC < 0.8) { const h = fpS(gC * 0.8, 0, 0.12) * (1 - fpS(gC * 0.8, 0.44, 0.6)); if (f < 0.5) { K.mo = [1.3, 1.2, 1.16, h]; K.cu = h > 0.4 ? 1 : 0; } K.gi += 0.35 * h; K.ca += 0.2 * h; } }   // y antes, los cuernos al público
  if (gP >= 0) { const w = gP * 0.8, f = fpGolpe(w, 0.1, 0.5); K.gira = TAU * fpS(w, 0, 0.42); K.sc += 0.08 * f; }   // el solo empieza con una vuelta entera
  if (gM >= 0) {   // amplificador: pisa el pedal con la izquierda y remata con un molinete
    const w = gM * 0.5; aspa(clamp(w / 0.25, 0, 1) ** 1.5, 1 - fpS(w, 0.27, 0.36)); K.ped = fpS(w, 0, 0.06) * (1 - fpS(w, 0.4, 0.5)); K.pie = fpS(w, 0, 0.12) * (1 - fpS(w, 0.21, 0.25)); K.pis = 1 - fpS(w, 0.32, 0.48); const g = w > 0.25 ? 1 - fpS(w, 0.25, 0.5) : 0; K.vib = Math.max(K.vib, g); if (g) K.cal = 3; K.em += 0.2 * g - 0.12 * K.pie; K.gi += 0.3 * g; K.cr += 0.6 * g; K.sc -= 0.06 * g; }
  const z = o.preview ? fpS(pt, 0.2, 0.6) * (1 - fpS(pt, 1.6, 1.95)) + fpS(pt, 6, 6.3) * (1 - fpS(pt, 7.6, 7.95)) : fpS(F.q, 3, 3.5) * (Q && Q.solo || con > 0 ? 0 : 1);
  if (z > 0) { const y = (o.preview ? pt : t) % 6; if (y < 3) { K.mas = fpMez(K.mas, 1.62, z); K.ras = fpMez(K.ras, 0.25 * Math.sin(t * TAU), z); K.ca += (-0.3 + 0.05 * Math.sin(t * 2)) * z; K.vib = Math.max(K.vib, 0.3 * z * nod); } else { K.mo = [1.28 + 0.05 * nod, 1.12 - 0.08 * nod, 1.1, z]; K.cu = z > 0.5 ? 1 : 0; K.ca += 0.22 * z; } }   // rato quieta: afina con el oído en el clavijero o saca los cuernos
  if (Q && Q.dash) K.em += 0.2; if (Q && F.mu > 0.02) { K.a -= 0.5 * Math.min(1, F.mu); K.x -= 0.3 * F.mu; }
  const hit = V.hit || 0; K.em -= 0.2 * hit; K.ca -= 0.2 * hit; K.a -= 0.12 * hit; K.x += 0.03 * s * V.m; K.a += 0.05 * s * V.m; K.gi += 0.07 * s * V.m; K.u = u; return K;
}
function rqGuitarra(K, r) {
  const [x, y] = rqEn(K, 0); fpP(RQ, 6, x * r, y * r, r * RQ_Z * K.zg, K.a); if (fpPlano || K.vib < 0.04) return; const [bx, by] = rqEn(K, -0.3), a0 = ctx.globalAlpha, col = K.cal >= 3 ? '255,214,90' : '255,130,200', L = r * RQ_Z * K.zg;
  ctx.save(); ctx.translate(bx * r, by * r); ctx.rotate(K.a); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * Math.min(1, K.vib * 1.2); ctx.drawImage(rkGlowSpr(col), -L * 1.4, -L * 0.3, L * 2.8, L * 0.6); ctx.globalAlpha = a0 * K.vib; ctx.strokeStyle = '#fff'; ctx.lineWidth = L * 0.035; const n = game ? game.t * 70 : 0;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); for (let k = 0; k <= 10; k++) { const v = k / 10, e = Math.sin(Math.PI * v) * L * 0.09 * K.vib * Math.sin(n + i * 2 + k * 1.3); ctx.lineTo((-1.1 + 2.6 * v) * L, i * L * 0.075 + e); } ctx.stroke(); } ctx.restore(); }
fpRegistra('rockera', { hoja: RQ, pose: rqPose, largo: 2.2, junta: 0.2, sal: K => { const p = rqEn(K, -0.5); return [p[0], p[1], 0]; },
  arma(g) { fpP(RQ, 6, 0, 0, g.r * 0.8, 0); },
  pinta(g, V, K) {
    const r = g.r * K.sc, t = g.t, o = g.o, tx = K.em * r, run = V.run, n = V.cl, br = 1 + 0.02 * Math.sin(t * 2.6) * (1 - V.m);
    if (K.ped > 0.02) { fpP(RQ, 8, r * 1.18, -r * 0.72, r * 0.36 * K.ped, 0.12); if (K.pis > 0 && K.pie < 0.02 && !fpPlano) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= K.pis; ctx.drawImage(rkGlowSpr(RK_PINK), r * 0.3, -r * 1.6, r * 1.8, r * 1.8); ctx.restore(); }
      fpC(RQ, 4, -r * 0.12, r * 0.44, r, 0.15, 1, 1); fpC(RQ, 4, r * (0.4 + 0.62 * K.ped), -r * 0.66, r * (1 + 0.26 * K.pie), 0.1, 1, -1); } else fpPies(RQ, 4, V, r, { sep: 0.38, k: 0.96, abre: K.ab * (1 - V.m * 0.7) });
    for (const q of [-1, 1]) acCinta(RQ, 4, 5, fpCurva(-r * 0.36 + tx * 0.5, q * r * 0.2, Math.PI + q * (0.5 - 0.3 * run) + n * 0.8, r * (0.74 + 0.3 * run), -n * 1.6 + 0.16 * Math.sin(t * 1.8 + q) * (1 - run) - q * K.cr * 0.4, 0.1 + 0.18 * run, t * (2 + 8 * run) + q * 2, 7), r * 0.24, r * 0.36, 0.17);
    fpC(RQ, 9, -r * 0.08 + tx * 0.4, 0, r * 0.98, K.gi * 0.4);
    ctx.save(); ctx.translate(tx, 0); ctx.rotate(K.gi); fpC(RQ, 0, -r * 0.02, 0, r, 0, 1, br); ctx.restore();
    const [ax, ay] = fpRot(-0.02, -0.72, K.gi), [bx, by] = fpRot(-0.02, 0.72, K.gi), cx = r * (0.08 + K.em * 0.9 + (K.cab || 0)), cg = K.ca - n * 0.12;
    if (!o.tend) {
      rqGuitarra(K, r); const m = rqEn(K, K.mas, 0.02), q = rqEn(K, -0.78, K.ras * 0.5); let h = q, z = 1; if (K.mo) { const f = K.mo[3]; h = [fpMez(q[0], K.mo[0] + K.em, f), fpMez(q[1], K.mo[1], f)]; z = fpMez(1, K.mo[2], f); }
      fpBrazo(RQ, 2, 3, ax * r + tx, ay * r, m[0] * r, m[1] * r, r, -1, 0.74, 0.84, 0.42); fpBrazo(RQ, 2, K.cu ? 11 : 10, bx * r + tx, by * r, h[0] * r, h[1] * r, r, 1, 0.74 * z, 0.84 * z, 0.42 * z);
    }
    ctx.save(); ctx.translate(cx, 0); ctx.rotate(cg); fpC(RQ, 1, 0, 0, r * 0.94); const w = -n * 0.9 + 0.07 * Math.sin(t * 2.1) + 0.1 * Math.sin(V.ph) * V.m - K.ca * 0.5 + 0.35 * K.cr * Math.sin(t * 9), L = 1 + 0.12 * run + 0.16 * K.cr; ctx.translate(r * 0.24, 0); ctx.rotate(w); fpP(RQ, 7, -r * 0.52 * L, 0, r * 0.52, 0, L, 0.92); ctx.restore();
  } });

// ================================================================ Médico
const ME = 'fx-p-medico', ME_J = 0.52, ME_C = 0.44, ME_S = 0.62;   // tamaño de la pistola de jeringas, de la curadora y de la sierra
// postura: md = mano derecha y a = ángulo de la pistola de jeringas; mi = mano izquierda; em = curadora [x, y, ángulo]; su = cuánto cuelga de la cadera; sie = sierra [ángulo, tamaño]
function mePose(o, Q, V, F, t) {
  const s = V.S ? vdOnda(V) : Math.sin(V.ph), mv = V.m, pt = o.preview ? t % 8 : -1, K = { md: [0.92 + 0.05 * s * mv, 0.74], a: -0.07, gi: -0.04, em: 0, ca: 0, sc: 1, mi: null, cur: null, su: 0, sie: null, fr: null, ab: 0.04, luz: 0.35, br: 0 };
  // curadora: apunta siempre al paciente; sin paciente la lleva baja, vuelta hacia sí mismo
  let T = null; if (Q && Q.beamIdx >= 0) T = players.find(p => p.idx === Q.beamIdx && !p.dead); else if (Q && Q.beamAlly) T = { x: Q.beamAlly[0], y: Q.beamAlly[1] };
  let ag = -0.5 - 0.05 * Math.sin(t * 1.7), al = 0.62; if (o.preview) { ag = -0.35 + 0.2 * Math.sin(t * 0.8); al = 0.9; } if (T) { ag = angDiff(Math.atan2(T.y - Q.y, T.x - Q.x), Q.angle); const lim = F.atras ? 2.2 : 2.7; F.atras = ag > lim || ag < -2.6 ? 1 : 0; if (F.atras && ag > 0) ag -= TAU; ag = clamp(ag, -2.6, 1.15); al = 1; }   // el brazo solo llega hasta ahí: lo que falta lo hace la curva del haz. Cambia de lado con margen, para no dudar en el límite
  if (Q) { const dt = clamp(t - (F.mt2 === undefined ? t : F.mt2), 0, 0.1); if (F.ag === undefined || F.mt2 > t) { F.ag = ag; F.al = al; } F.mt2 = t; const k = 1 - Math.exp(-(T ? 15 : 12) * dt); F.ag += (ag - F.ag) * k; F.al += (al - F.al) * k; ag = F.ag; al = F.al; }
  const vue = clamp((-ag - 1.9) / 1.2, 0, 1) - clamp((ag - 0.5) / 1.2, 0, 1); K.gi -= 0.34 * vue; const hx = 0.05 + Math.cos(clamp(ag, -2.5, 0.9)) * 1.02 * al, hy = -0.72 + Math.sin(clamp(ag, -2.5, 0.9)) * 0.86 * al - 0.18; let C = [hx, hy, ag]; K.T = T; K.luz += T ? 0.35 : 0;
  // pistola de jeringas: tiembla a cada tiro y va girando el depósito
  let u = Q ? t - F.s : 9; if (o.preview) u = pt > 2 && pt < 3.6 ? (pt - 2) % 0.111 : 9; if (u < 0.2) { const g = fpGolpe(u, 0.012, 0.1); K.md[0] -= 0.24 * g; K.a -= 0.075 * g * (F.n & 1 ? 1 : -0.4); K.gi += 0.11 * g; K.em -= 0.055 * g; K.ca += 0.05 * g; K.br = g; K.bu = u; }
  const rel = Q ? Q.reloading && Q.reloadTotal > 0 ? clamp(1 - Q.reloadT / Q.reloadTotal, 0, 1) : -1 : pt > 3.9 && pt < 5.4 ? (pt - 3.9) / 1.5 : -1, gS = o.preview ? (pt > 5.8 && pt < 6.2 ? (pt - 5.8) / 0.4 : -1) : acGesto(o, 'serrucho'), gU = acGesto(o, 'uber'), gG = acGesto(o, 'gorda');
  let M = null;   // mano izquierda cuando suelta la curadora
  if (rel >= 0 && gS < 0) {   // recarga: deja la curadora colgada, saca el depósito vacío, coge otro del cinturón y lo encaja de una palmada
    const f = fpS(rel, 0, 0.12) * (1 - fpS(rel, 0.86, 1)); K.md[0] = fpMez(K.md[0], 0.86, f); K.md[1] = fpMez(K.md[1], 0.72, f); K.a = fpMez(K.a, -0.95, f); K.gi += 0.16 * f; K.ca += 0.24 * f; K.su = f; const d = [0.86 + Math.cos(K.a) * 0.55 - 0.05, 0.72 + Math.sin(K.a) * 0.55], b = [-0.1, -0.86], q1 = fpS(rel, 0.12, 0.26), q2 = fpS(rel, 0.32, 0.46), q3 = fpS(rel, 0.52, 0.7); const c = q1 - q2 + q3; M = [fpMez(b[0], d[0], c), fpMez(b[1], d[1], c)]; M.f = f; K.fr = rel > 0.26 && rel < 0.44 ? [0.75, 1] : rel > 0.5 && rel < 0.74 ? [1, 1] : null; K.vac = rel > 0.26 && rel < 0.72; K.md[0] -= 0.1 * fpGolpe(rel - 0.72, 0.02, 0.1); K.a += 0.1 * fpGolpe(rel - 0.72, 0.02, 0.1); }
  if (gS >= 0) {   // sierra: la saca del costado, la lleva atrás y siega de izquierda a derecha con todo el cuerpo
    const w = gS * 0.4, sa = fpS(w, 0, 0.05), at = fpS(w, 0, 0.055), sw = clamp((w - 0.055) / 0.2, 0, 1), re = fpS(w, 0.28, 0.4), a = fpMez(-1.3, -2.1, at) + (1 - (1 - sw) ** 1.7) * 3.05, f = 1 - re; K.su = Math.max(K.su, sa * f); K.sie = [a, fpS(w, 0, 0.05) * (1 - fpS(w, 0.33, 0.4)) * (1.06 + 0.42 * Math.sin(Math.PI * sw)), sw]; const q = [0.1 + Math.cos(a) * 1.0, -0.42 + Math.sin(a) * 0.95]; M = [q[0], q[1]]; M.f = sa * f; K.gi += (-0.4 * at * (1 - sw) + 0.62 * sw) * f; K.em += (-0.12 * at * (1 - sw) + 0.36 * sw) * f; K.md[0] = fpMez(K.md[0], 0.2, sa * f); K.md[1] = fpMez(K.md[1], 1.12, sa * f); K.a += 0.5 * sa * f; K.ca += (a * 0.12) * f; }
  if (gG >= 0) { const w = gG * 0.6, g = fpGolpe(w, 0.03, 0.4), h = fpS(w, 0, 0.03) * (1 - fpS(w, 0.34, 0.6)); K.md[0] -= 0.72 * g; K.md[1] += 0.1 * g; K.a -= 0.1 * g; K.em -= 0.42 * g; K.gi += 0.4 * g; K.ab += 0.3 * g; K.ca -= 0.12 * g; K.sc += 0.04 * g; K.go = h; K.gG = w; }   // jeringa gorda: el culatazo le echa atrás
  const ub = Q ? Q.uber || 0 : 0; if (ub > 0) { K.ub = Math.min(1, ub * 3); K.ab += 0.24 * K.ub; K.luz = 1.4; C[0] += 0.02 * Math.sin(t * 61); C[1] += 0.02 * Math.cos(t * 53); K.gi -= 0.08 * K.ub; }
  if (gU >= 0) { const w = gU * 0.8, up = fpS(w, 0, 0.1) * (1 - fpS(w, 0.45, 0.8)); C[0] = fpMez(C[0], 1.0, up); C[1] = fpMez(C[1], -1.3, up); K.zc = 1 + 0.34 * up; K.md[1] += 0.36 * up; K.a += 0.3 * up; K.sc += 0.08 * fpGolpe(w, 0.08, 0.4); K.em += 0.1 * up; K.ca -= 0.16 * up; }   // supercarga: alza la curadora y tira de la palanca
  const z = o.preview ? fpS(pt, 0.2, 0.6) * (1 - fpS(pt, 1.5, 1.9)) + fpS(pt, 6.6, 6.9) * (1 - fpS(pt, 7.6, 7.95)) : T || ub ? 0 : fpS(F.q, 3, 3.5);
  if (z > 0) { const q = (o.preview ? pt : t) % 5, g = fpS(q, 0.4, 0.75) * (1 - fpS(q, 1.5, 1.85)) * z, d = fpS(q, 2.4, 2.8) * (1 - fpS(q, 4.2, 4.6)) * z; if (g > 0.01) { K.su = Math.max(K.su, g); M = [0.86, -0.34 + 0.02 * Math.sin(q * 30)]; M.f = g; K.ca -= 0.1 * g; } K.md[0] -= 0.1 * d; K.md[1] -= 0.2 * d; K.a -= 0.7 * d; K.ca += 0.3 * d; if (d > 0.5) K.golpea = 1; K.a += 0.05 * Math.sin(q * 26) * d; }   // rato quieto: se sube las gafas y le da golpecitos al depósito
  const hit = V.hit || 0; K.em -= 0.2 * hit; K.ca += 0.2 * hit; K.md[0] -= 0.12 * hit; C[0] -= 0.12 * hit; if (Q && F.mu > 0.02) { const q = Math.min(0.75, F.mu); K.md[0] -= q; K.a -= 0.2 * q; }
  const cad = [-0.36, -0.98, -2.1]; let dA = C[2]; const n = K.su; K.cur = [fpMez(C[0], cad[0], n), fpMez(C[1], cad[1], n), fpMez(dA, cad[2], n)]; const lib = [C[0], C[1]]; K.mi = M ? [fpMez(lib[0], M[0], M.f), fpMez(lib[1], M[1], M.f)] : lib; K.suelta = !!(M && M.f > 0.5); K.gi += 0.05 * s * mv; K.u = u; return K;
}
const meBoca = K => { const L = (1.87 + 1.32) * ME_J, c = Math.cos(K.a), s = Math.sin(K.a); return [K.md[0] + K.em + c * L, K.md[1] + s * L]; };
const meEmi = K => { const L = (1.8 + 0.5) * ME_C * (K.zc || 1), a = K.cur[2]; return [K.cur[0] + K.em + Math.cos(a) * L, K.cur[1] + Math.sin(a) * L]; };
function emisorDe(Q) {   // boca de la pistola de curación, en el mundo
  const D = FP.medico; if (!D || Q.c.id !== 'medico' || Q.c.skin || !fpHay(ME)) return null; const V = Q._vd || VD_0, F = fpEstado(Q, V); if (!F) return null; const K = mePose({ pl: Q, t: game.t }, Q, V, F, game.t), [x, y] = meEmi(K), A = Q.angle + (Q._vd && Q._vd.S ? vdGiro(Q._vd) : 0), z = Q.c.r * VIS_SCALE * K.sc, c = Math.cos(A), s = Math.sin(A); return [Q.x + (x * c - y * s) * z, Q.y + (x * s + y * c) * z, A + K.cur[2]];
}
function meSoplo(r, p, K) {   // aire comprimido al salir la jeringa: bocanada corta que se abre en abanico y se deshace
  const g = ctx, f = clamp(K.bu / 0.1, 0, 1), L = r * (0.5 + 1.15 * rkOut(f)), W = r * (0.2 + 0.42 * f), al = (1 - f) ** 0.8; g.save(); g.translate(p[0] * r - r * 0.12, p[1] * r); g.rotate(K.a); for (const [k, w, c, a] of [[1, 1.25, '20,70,110', 0.45], [0.94, 1, '150,222,255', 0.9], [0.62, 0.5, '255,255,255', 1]]) { g.globalAlpha = al * a; for (const e of [-0.42, 0, 0.42]) { const q = L * k * (e ? 0.78 : 1), z = W * w * (e ? 0.62 : 0.8), G = g.createLinearGradient(0, 0, q, 0); G.addColorStop(0, `rgba(${c},.95)`); G.addColorStop(0.55, `rgba(${c},.6)`); G.addColorStop(1, `rgba(${c},0)`); g.save(); g.rotate(e * (0.7 + 0.5 * f)); g.fillStyle = G; g.beginPath(); g.moveTo(0, -z * 0.18); g.quadraticCurveTo(q * 0.6, -z, q, 0); g.quadraticCurveTo(q * 0.6, z, 0, z * 0.18); g.fill(); g.restore(); } } g.restore();
}
function meTubo(r, K, tx) {   // manguera de la mochila a la curadora
  const c = K.cur, L = (1.85 - 0.5) * ME_C, ex = (c[0] - Math.cos(c[2]) * L) * r + tx, ey = (c[1] - Math.sin(c[2]) * L) * r, x0 = tx - r * 0.72, y0 = -r * 0.42, g = ctx; g.lineCap = 'round'; for (const [w, col] of [[0.24, '#3a0d10'], [0.16, K.ub ? '#f0b83c' : '#c9302a'], [0.05, 'rgba(255,220,210,.75)']]) { g.strokeStyle = col; g.lineWidth = r * w; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 - r * 0.2, y0 - r * 0.75, ex - Math.cos(c[2]) * r * 0.7, ey - Math.sin(c[2]) * r * 0.7 - r * 0.16, ex, ey); g.stroke(); } g.lineCap = 'butt';
}
fpRegistra('medico', { hoja: ME, palma: 10, pose: mePose, largo: 2.5, junta: 0.12, sal: K => { const p = meBoca(K); return [p[0], p[1], K.a]; },
  arma(g) { fpP(ME, 6, 0, 0, g.r * 0.7, 0); },
  pinta(g, V, K) {
    const r = g.r * K.sc, t = g.t, o = g.o, tx = K.em * r, run = V.run, n = V.cl, br = 1 + 0.02 * Math.sin(t * 2.2) * (1 - V.m), luz = (x, y, R, col, al) => { if (fpPlano || al <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= Math.min(1, al); ctx.drawImage(rkGlowSpr(col), x - R, y - R, R * 2, R * 2); ctx.restore(); };
    fpPies(ME, 4, V, r, { sep: 0.38, k: 0.96, abre: K.ab * (1 - V.m * 0.7) });
    for (const [y, a, l] of [[-0.4, 0.26, 1.06], [0.4, -0.26, 1.06], [0, 0, 1.16]]) acCinta(ME, 4, 5, fpCurva(-r * 0.14 + tx * 0.5, y * r, Math.PI + a * (1 - 0.7 * run) + n * 0.75, r * (l + 0.24 * run), -n * 1.5 + 0.1 * Math.sin(t * 1.6 + y * 5) * (1 - run), 0.08 + 0.18 * run, t * (1.8 + 8 * run) + y * 3, 8), r * 0.44, r * 0.54, 0.2);
    fpC(ME, 9, -r * 0.05 + tx * 0.4, 0, r * 0.96, K.gi * 0.4);
    ctx.save(); ctx.translate(tx, 0); ctx.rotate(K.gi); fpC(ME, 0, 0, 0, r, 0, 1, br); for (const e of [-1, 1]) luz(-r * 0.6, e * r * 0.32, r * 0.42, K.ub ? MD_GOLD : MD_RED, K.luz * (0.55 + 0.25 * Math.sin(t * (K.ub ? 14 : 4) + e))); ctx.restore();
    const [ax, ay] = fpRot(0, -0.74, K.gi), [bx, by] = fpRot(0, 0.74, K.gi), cx = r * (0.1 + K.em * 0.9), cg = K.ca - n * 0.12;
    if (!o.tend) {
      meTubo(r, K, tx); const c = K.cur, zc = ME_C * (K.zc || 1), cura = () => { fpP(ME, 7, c[0] * r + tx + Math.cos(c[2]) * 0.5 * zc * r, c[1] * r + Math.sin(c[2]) * 0.5 * zc * r, r * zc, c[2]); const [ex, ey] = meEmi(K); luz(ex * r, ey * r, r * (K.ub ? 0.85 : 0.6), K.ub ? MD_GOLD : MD_RED, K.T || K.ub ? 0.9 : 0.3); };
      if (K.suelta) cura();
      const ca = Math.cos(K.a), sa = Math.sin(K.a), gx = (K.md[0] + ca * 1.32 * ME_J) * r + tx, gy = (K.md[1] + sa * 1.32 * ME_J) * r; fpP(ME, 6, gx, gy, r * ME_J, K.a); if (K.go) luz(meBoca(K)[0] * r, meBoca(K)[1] * r, r * 1.1, MD_BLUE, K.go); if (K.br > 0.05 && !fpPlano) meSoplo(r, meBoca(K), K);
      fpBrazo(ME, 2, 3, bx * r + tx, by * r, K.md[0] * r + tx, K.md[1] * r, r, 1, 0.74, 0.84, 0.43);
      if (K.sie && K.sie[1] > 0.03) { const [a, z] = K.sie, q = ME_S * z; fpP(ME, 8, K.mi[0] * r + tx + Math.cos(a) * 1.25 * q * r, K.mi[1] * r + Math.sin(a) * 1.25 * q * r, r * q, a); }
      if (!K.suelta) cura(); if (K.fr) fpP(ME, 11, K.mi[0] * r + tx + r * 0.1, K.mi[1] * r, r * 0.3, K.a);
      fpBrazo(ME, 2, K.suelta && !K.sie && !K.fr ? 10 : 3, ax * r + tx, ay * r, K.mi[0] * r + tx, K.mi[1] * r, r, -1, 0.74, 0.84, 0.43);
    }
    ctx.save(); ctx.translate(cx, 0); ctx.rotate(cg); fpC(ME, 1, 0, 0, r * 0.94); ctx.restore();
  } });
