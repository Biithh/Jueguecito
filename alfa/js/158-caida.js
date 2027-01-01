'use strict';
// =============================================================== La caída
// Cuando un jugador cae no desaparece: el golpe se congela un instante, sale despedido dando una vuelta, aterriza levantando polvo y se queda tendido.
// Si era el último en pie, la cámara se acerca, el mundo pierde el color y queda un foco sobre él hasta que entra el panel del final (game.deathT, en playerDown).
// Todo sale de Q.dead y del reloj de la pantalla: no viaja nada por la red y el invitado lo ve igual.
const CAE_VUELO = 0.16, CAE_SUELO = 0.66;
function caeT(Q) { if (!Q.dead) { if (Q._caeT0) Q._vuelve = performance.now(); Q._caeT0 = 0; Q._caeS = null; return -1; } if (!Q._caeT0) { Q._caeT0 = performance.now(); Q._caeA = Q.angle || 0; } return (performance.now() - Q._caeT0) / 1000; }
function caeUltimo() { return !FE.foto && me && me.dead && (state === 'dead' || state === 'gameover'); }
function caeHoja(Q) {   // el personaje tal y como iba (con su ropa), en una hoja aparte para poder volcarlo
  if (Q._caeS) return Q._caeS; const suelta = !CAE_ENTERO.has(Q.c.id) && HEROES[Q.c.hero || Q.c.id] ? 1 : 0, N = 320, c = document.createElement('canvas'); c.width = c.height = N;
  asP(Q, () => withCtx(c.getContext('2d'), () => { ctx.save(); try { if (suelta) caeMiembros(Q.c, N / 2, Q.c.r * 2.2); drawAvatar(Q.c, N / 2, N / 2, 0, { t: 1.3, scale: 2.2, noShadow: true, tend: suelta || (Q.c.id === 'golem' && !Q.c.skin ? 3 : 0) }); } catch (e) { } ctx.restore(); }));
  const w = document.createElement('canvas'); w.width = w.height = N; const arma = suelta && (CAE_ARMA.has(Q.c.id) || Q.c.skin === 'mqsni'); if (arma) asP(Q, () => withCtx(w.getContext('2d'), () => { ctx.save(); ctx.translate(N / 2, N / 2); ctx.scale(2.2, 2.2); try { drawHero(Q.c, 0, 0, 0, { t: 1.3, tend: 2 }); } catch (e) { } ctx.restore(); }));   // el arma, suelta
  const b = document.createElement('canvas'); b.width = b.height = N; const g = b.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(0, 0, N, N); return Q._caeS = { c, b, w: arma ? w : null, suelta };
}
const CAE_ENTERO = new Set(['kaiju', 'mechakaiju', 'furia', 'tusk', 'gyro', 'bola', 'impostor', 'gloton', 'golem', 'coloso', 'duo', 'jardinero', 'motosierra']);   // los que no tienen brazos y piernas que soltar (coches, monstruos, bolas): se vuelcan tal cual
const CAE_ARMA = new Set(['reybestias', 'recluta', 'escopetera', 'mago', 'rockera', 'tinta', 'sombra', 'caballerito', 'espina', 'chef', 'explorador', 'shinobi', 'tronador', 'mercenario', 'velocista', 'paladin', 'mancha', 'tirano', 'cibernetico', 'triplet', 'cientifico', 'voltio', 'cazadora', 'segador', 'respiro', 'capitan', 'verdugo', 'taladro', 'espartano', 'cazaespectros', 'aventurero', 'gema', 'sonrisa', 'angel', 'medico', 'ingeniero', 'ritmo', 'escudera', 'estrella', 'enten', 'peacemaker', 'kai', 'jay', 'aang', 'frieren', 'genji', 'joker', 'doraemon']);   // los que llevan algo de verdad en la mano
function caeMiembros(c, m, r) {   // tendido: los brazos abiertos con la palma hacia arriba y las piernas flojas, una más doblada que la otra
  const suit = animSuit(c), col = fistColor(c), pant = shade(suit, -0.32), bota = shade(suit, -0.62), w = r * 0.42;
  if (c.id === 'umbrarca' && !c.skin && artGet('fx-umbrarca')) {   // no tiene piernas: se deshace en jirones que se quedan en el suelo
    ctx.save(); ctx.translate(m, m); ctx.fillStyle = '#0a0812'; ctx.strokeStyle = `rgba(${UM_LUZ},.42)`; ctx.lineWidth = 0.7; for (let i = 0; i < 7; i++) umJiron(-r * 0.4, (i - 3) * r * 0.2, Math.PI + (i - 3) * 0.2, r * (1.35 + 0.6 * srnd(i, 47)), r * 0.15, 0.3 * (srnd(i, 48) - 0.5));
    for (const [s, a] of [[1, 1.0], [-1, -1.45]]) umBrazo(2, 0, s * r * 0.75, r, a, 0.8, s, 0, 0); ctx.restore(); return;
  }
  for (const [s, a, L] of [[1, 2.72, 1.75], [-1, -2.86, 1.62]]) { const x0 = m + Math.cos(a) * r * 0.5, y0 = m + s * r * 0.36, x1 = m + Math.cos(a) * r * L, y1 = m + Math.sin(a) * r * L; animArm(x0, y0, x1, y1, w * 1.1, pant, pant); drawFist(x1, y1, a, r * 0.3, bota); }
  const D = !c.skin && FP[c.id];
  if (D && fpHay(D.hoja)) {   // con ficha por piezas: sus propias botas, mangas y guantes
    ctx.save(); ctx.translate(m, m); for (const [a, L] of [[2.72, 1.8], [-2.86, 1.67]]) fpC(D.hoja, 4, Math.cos(a) * r * L, Math.sin(a) * r * L, r, a, 1, a > 0 ? 1 : -1);
    for (const [s, a, L] of [[1, 1.32, 1.95], [-1, -1.72, 1.9]]) fpBrazo(D.hoja, 2, D.palma || 3, 0, s * r * 0.55, Math.cos(a) * r * L, Math.sin(a) * r * L, r, s, 0.8, 0.9); ctx.restore(); return;
  }
  for (const [s, a, L] of [[1, 1.32, 1.72], [-1, -1.72, 1.66]]) { const x1 = m + Math.cos(a) * r * L, y1 = m + Math.sin(a) * r * L; animArm(m, m + s * r * 0.6, x1, y1, w, suit, col); drawPalm(x1 + Math.cos(a) * r * 0.12, y1 + Math.sin(a) * r * 0.12, a + s * 0.3, r * 0.34, col); }
}
function caeCuerpo(Q, cx, cy, t) {
  const J = !T3.no && T3.on && t3HeDe(Q), h = J ? {} : caeHoja(Q), u = clamp((t - CAE_VUELO) / (CAE_SUELO - CAE_VUELO), 0, 1), e = easeOut(u), a0 = Q._caeA, dx = -Math.cos(a0) * 36 * e, dy = -Math.sin(a0) * 36 * e, sube = Math.sin(Math.PI * u), bote = t > CAE_SUELO ? Math.max(0, Math.sin(Math.min(1, (t - CAE_SUELO) / 0.2) * Math.PI)) * 0.06 : 0, x = Q.x - cx + dx, y = Q.y - cy + dy, z = (1 + 0.3 * sube + bote) * 320 / 2.2, tend = u, r = Q.r || 16;
  ctx.save(); ctx.globalAlpha = 0.5 - 0.22 * sube; const q = r * (1.5 + 0.5 * sube); ctx.drawImage(cdSoft('4,4,14'), x - q + 3, y - q * 0.8 + 7 + 16 * sube, q * 2, q * 1.7);
  if (t > CAE_SUELO - 0.02) { const p = (t - CAE_SUELO + 0.02) / 0.75; if (p < 1) { for (let i = 0; i < 7; i++) { const b = i / 7 * TAU + srnd(i, 77), d = r * 0.8 + 34 * easeOut(p); ctx.globalAlpha = 1; efBocanada(ctx, x + Math.cos(b) * d, y + Math.sin(b) * d * 0.8, 46, 0.2 + 0.8 * p, '#d9cfc0', 0.34 * (1 - p), i); } ctx.save(); efOnda(ctx, x, y, 74, p, Q.c.color, 0.7, true); ctx.restore(); } }
  if (Q.c.id === 'reybestias' && Q._rbM > 0) { const f = t / 0.55; if (f < 1) { ctx.save(); rbNube(ctx, x, y, f, RB_COL[0]); ctx.restore(); } else Q._rbM = undefined; }   // cae transformado: vuelve a ser él dentro de la nube
  if (h.w) {   // el arma se le va de las manos: sale por un lado dando vueltas, cae un poco más tarde y rebota
    const ua = clamp((t - CAE_VUELO) / 0.72, 0, 1), ea = easeOut(ua), la = a0 + Math.PI + 1.02, da = r * 2.7 * ea, alto = Math.sin(Math.PI * ua), bo = ua >= 1 ? Math.max(0, Math.sin(Math.min(1, (t - CAE_VUELO - 0.72) / 0.18) * Math.PI)) * 0.08 : 0, X = Q.x - cx + Math.cos(la) * da, Y = Q.y - cy + Math.sin(la) * da, ga = a0 + ea * (TAU * 1.5 + 0.9), za = (1 + 0.4 * alto + bo) * 320 / 2.2, sm = r * 1.5; ctx.save();
    ctx.globalAlpha = 0.34 - 0.16 * alto; ctx.translate(X + 2, Y + 4 + 22 * alto); ctx.rotate(ga); ctx.drawImage(cdSoft('4,4,14'), r * 0.75 - sm, -sm * 0.5 + r * 0.3, sm * 2, sm); ctx.restore(); ctx.save(); ctx.globalAlpha = 1; ctx.translate(X, Y); ctx.rotate(ga); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(h.w, -za / 2, -za / 2, za, za); ctx.restore();
  }
  const fun = Q.c.id === 'umbrarca' && !Q.c.skin ? acSuave(t, CAE_SUELO, CAE_SUELO + 1.1) : 0; if (fun > 0) { const q = r * (0.8 + 2.1 * fun); ctx.save(); ctx.globalAlpha = 0.85 * Math.min(1, fun * 4); ctx.translate(x, y); ctx.rotate(a0); ctx.drawImage(umMancha(), -q, -q * 0.86, q * 2, q * 1.72); ctx.restore(); }   // la sombra no se queda como un muñeco: se escurre en el suelo
  if (J) { const q = J.alto * 0.46 * acSuave(u, 0.45, 1); ctx.globalAlpha = 1; t3Copia(ctx, J, x + Math.cos(a0) * q, y + Math.sin(a0) * q * 0.72 + J.pies * (1 - 0.6 * u)); } else { ctx.globalAlpha = 1 - 0.72 * fun; ctx.translate(x, y); ctx.rotate(a0 + e * (TAU + 0.55)); if (fun) ctx.scale(1 + 0.22 * fun, 1 - 0.3 * fun); ctx.scale(1, 1 - 0.1 * tend); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(h.c, -z / 2, -z / 2, z, z);
  const luz = t < CAE_VUELO ? 1 : Math.max(0, 1 - (t - CAE_VUELO) / 0.14); if (luz > 0) { ctx.globalAlpha = luz * 0.9; ctx.drawImage(h.b, -z / 2, -z / 2, z, z); } }
  ctx.restore();
  if (t > CAE_SUELO + 0.1) {   // se le escapa la energía de su color y le dan vueltas las estrellas
    const k = clamp((t - CAE_SUELO - 0.1) / 0.5, 0, 1), s = cdSoft(efRGB(Q.c.color)), w = cdSoft('255,250,235'); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (OPT.fx === 'bajo' ? 5 : 11); i++) { const v = (t * (0.28 + 0.16 * srnd(i, 31)) + srnd(i, 32)) % 1, X = x + (srnd(i, 33) - 0.5) * r * 2.2 + Math.sin(t * 1.7 + i * 2) * 5, Y = y - v * 64, m = (2.2 + 2.6 * srnd(i, 34)) * (1 - v * 0.6); ctx.globalAlpha = k * Math.sin(Math.PI * v) * 0.85; ctx.drawImage(s, X - m * 2, Y - m * 2, m * 4, m * 4); ctx.drawImage(w, X - m * 0.7, Y - m * 0.7, m * 1.4, m * 1.4); }
    ctx.restore(); ctx.save(); ctx.globalAlpha = k; if (Q.c.id !== 'umbrarca') { const q = J ? J.alto * 0.34 : 0; efAturde(ctx, x - Math.cos(a0) * q, y - r * 1.15 - Math.sin(a0) * q * 0.72); } ctx.restore();
  }
}
function caeVuelta(Q, cx, cy) {   // al volver, la energía de su color se le junta de golpe y estalla en haces
  const t = (performance.now() - Q._vuelve) / 1000; if (t > 1.1) { Q._vuelve = 0; return; } const x = Q.x - cx, y = Q.y - cy, c = efRGB(Q.c.color), u = clamp(t / 0.3, 0, 1), v = clamp((t - 0.3) / 0.8, 0, 1), s = cdSoft(c), w = cdSoft('255,252,240'); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (u < 1) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + srnd(i, 51), d = 92 * (1 - u * u) * (0.6 + 0.4 * srnd(i, 52)), m = 7 * (0.6 + 0.6 * srnd(i, 53)); ctx.globalAlpha = 0.9 * u; ctx.drawImage(s, x + Math.cos(a) * d - m, y + Math.sin(a) * d - m, m * 2, m * 2); ctx.drawImage(w, x + Math.cos(a) * d - m * 0.4, y + Math.sin(a) * d - m * 0.4, m * 0.8, m * 0.8); }
  else { const k = Math.pow(1 - v, 1.6), R = 60 + 50 * easeOut(v); ctx.globalAlpha = 0.85 * k; ctx.drawImage(s, x - R, y - R, R * 2, R * 2); ctx.globalAlpha = 0.8 * k * k; ctx.drawImage(w, x - R * 0.55, y - R * 0.55, R * 1.1, R * 1.1); ctx.save(); ctx.translate(x, y); efHaces(ctx, 150 * (0.6 + 0.4 * easeOut(v)), 12, c, '255,250,235', 0.9 * k, t * 0.5 + Q.idx); ctx.restore(); }
  ctx.restore();
}
function caeCorro(dt) {   // cuando cae el último, los que estaban cerca se arriman sin prisa, le hacen corro y lo celebran a brincos
  const X = me.x - Math.cos(me._caeA || 0) * 36, Y = me.y - Math.sin(me._caeA || 0) * 36, t = caeT(me), L = enemies.filter(e => !e.dead && !e.boss && !e.dummy && Math.hypot(e.x - X, e.y - Y) < 460).slice(0, 40);
  L.forEach((e, i) => { const d = Math.hypot(e.x - X, e.y - Y) || 1, D = 74 + e.r + 46 * srnd(i, 641) + 30 * Math.floor(i / 12), falta = d - D; if (e.stun > 0 || e.frozen > 0) return;
    if (falta > 3 && t > 0.45) { const v = Math.min(falta, 78 * dt * Math.min(1, (t - 0.45) * 2)); e.x -= (e.x - X) / d * v; e.y -= (e.y - Y) / d * v; e.wob = (e.wob || 0) + dt * 9; e._salto = 0; } else if (falta < -3 && t > 0.3) { const v = Math.min(-falta, 95 * dt); e.x += (e.x - X) / d * v; e.y += (e.y - Y) / d * v; e.wob = (e.wob || 0) + dt * 9; }
    else if (t > 1) { e._salto = Math.abs(Math.sin(t * (6.2 + 1.6 * srnd(i, 642)) + i * 1.9)) * (6 + 5 * srnd(i, 643)); e.wob = (e.wob || 0) + dt * 5; }
    for (let j = 0; j < i; j++) { const o = L[j], dx = e.x - o.x, dy = e.y - o.y, q = Math.hypot(dx, dy) || 1, m = (e.r + o.r) * 1.02 - q; if (m > 0) { const k = Math.min(m, 60 * dt) / q; e.x += dx * k; e.y += dy * k; } } });
}
function caeSuelo(cx, cy) {   // debajo de los enemigos: los compañeros caídos, con lo que les falta para volver
  if (game.lobby) return; for (const Q of players) { const t = caeT(Q); if (Q._vuelve) caeVuelta(Q, cx, cy); if (t < 0 || (Q === me && (FE.foto || caeUltimo()))) continue; caeCuerpo(Q, cx, cy, t);
    if (Q.respawnT > 0 && t > 0.8) { const x = Q.x - cx - Math.cos(Q._caeA) * 36, y = Q.y - cy - Math.sin(Q._caeA) * 36, R = 34, f = clamp(1 - Q.respawnT / 10, 0, 1); ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(6,8,16,.6)'; circle(x, y, R); ctx.stroke(); ctx.lineWidth = 3.4; ctx.strokeStyle = Q.c.color; ctx.beginPath(); ctx.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + Math.max(0.02, f) * TAU); ctx.stroke(); ctx.restore(); } }
}
function caeCamara(k, cx, cy) {   // acercamiento al último caído, con una sacudida corta en el golpe
  if (!caeUltimo()) { ctx.setTransform(k, 0, 0, k, 0, 0); return; } const t = Math.max(0, caeT(me)), u = clamp((t - 0.05) / 1.5, 0, 1), z = 1 + 0.42 * u * u * (3 - 2 * u), s = OPT.shake ? 9 * Math.exp(-t * 7) : 0, ax = clamp(me.x - cx, 0, VW), ay = clamp(me.y - cy, 0, VH), ox = Math.sin(t * 95) * s * (z > 1.01 ? 1 : 0), oy = Math.cos(t * 81) * s * (z > 1.01 ? 1 : 0); ctx.setTransform(k * z, 0, 0, k * z, k * (ax * (1 - z) + clamp(ox, -(z - 1) * (VW - ax), (z - 1) * ax)), k * (ay * (1 - z) + clamp(oy, -(z - 1) * (VH - ay), (z - 1) * ay)));
}
function caeAire(cx, cy) {   // por encima de todo: se va el color, se cierra la luz y él se queda en su foco
  if (!caeUltimo()) return; const t = Math.max(0, caeT(me)), k = easeOut(clamp((t - 0.1) / 0.9, 0, 1)), x = me.x - cx - Math.cos(me._caeA) * 30, y = me.y - cy - Math.sin(me._caeA) * 30, D = Math.hypot(VW, VH); ctx.save(); ctx.globalAlpha = 1;
  if (OPT.fx !== 'bajo') { ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = 0.78 * k; ctx.fillStyle = 'hsl(0,0%,50%)'; ctx.fillRect(0, 0, VW, VH); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  let G = ctx.createRadialGradient(x, y, 40, x, y, D * 0.5); G.addColorStop(0, 'rgba(8,8,24,0)'); G.addColorStop(0.16, `rgba(8,8,24,${0.16 * k})`); G.addColorStop(0.45, `rgba(6,6,20,${0.66 * k})`); G.addColorStop(1, `rgba(4,4,14,${0.9 * k})`); ctx.fillStyle = G; ctx.fillRect(0, 0, VW, VH);
  ctx.globalCompositeOperation = 'lighter'; const R = 150; ctx.globalAlpha = 0.34 * k; ctx.drawImage(cdSoft('255,236,200'), x - R, y - R * 0.86, R * 2, R * 1.72); ctx.globalAlpha = 0.3 * k; ctx.drawImage(cdSoft(efRGB(me.c.color)), x - R * 0.7, y - R * 0.6, R * 1.4, R * 1.2); ctx.globalCompositeOperation = 'source-over';
  const h = Math.exp(-t * 3.2); G = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.22, VW / 2, VH / 2, D * 0.52); G.addColorStop(0, 'rgba(220,30,44,0)'); G.addColorStop(1, `rgba(220,30,44,${0.6 * h})`); ctx.globalAlpha = 1; ctx.fillStyle = G; ctx.fillRect(0, 0, VW, VH); ctx.restore(); caeCuerpo(me, cx, cy, t);
}
function caeAviso() {   // has caído pero queda alguien en pie: cuánto falta para volver, debajo de ti para no taparte
  if (!players.some(q => !q.dead)) { const y = VH * 0.68; ctx.save(); panel(VW / 2 - 134, y - 25, 268, 42); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = 'italic 900 19px Segoe UI, sans-serif'; ctx.fillStyle = '#ffd9d9'; ctx.fillText('No queda nadie en pie', VW / 2, y + 2); ctx.restore(); return; }
  const n = Math.max(1, Math.ceil(me.respawnT)), y = VH * 0.68, w = 268, f = clamp(1 - me.respawnT / 10, 0, 1); ctx.save(); panel(VW / 2 - w / 2, y - 27, w, 54); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = 'italic 900 19px Segoe UI, sans-serif'; ctx.fillStyle = '#ffd9d9'; ctx.fillText(`Has caído · vuelves en ${n} s`, VW / 2, y - 1); ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.moveTo(VW / 2 - w / 2 + 22, y + 14); ctx.lineTo(VW / 2 + w / 2 - 22, y + 14); ctx.stroke();
  ctx.strokeStyle = hudClaro(me.c.color); ctx.beginPath(); ctx.moveTo(VW / 2 - w / 2 + 22, y + 14); ctx.lineTo(VW / 2 - w / 2 + 22 + (w - 44) * f, y + 14); ctx.stroke(); ctx.restore();
}
function caeEspera(msg) {   // aviso del invitado mientras espera al anfitrión: una frase por línea, la primera como título
  const L = msg.split(/(?<=\.)\s+/).map(s => s.replace(/([^.])\.$/, '$1')), F = i => L.length > 1 && !i ? 'italic 900 22px Segoe UI, sans-serif' : '600 16px Segoe UI, sans-serif', M = VW - 40; ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  let w = 0; L.forEach((s, i) => { ctx.font = F(i); w = Math.max(w, ctx.measureText(s).width); }); w = Math.min(M, w + 64); const h = 34 + L.length * 27, y = VH / 2 - h / 2; panel(VW / 2 - w / 2, y, w, h);
  L.forEach((s, i) => { ctx.font = F(i); ctx.fillStyle = L.length > 1 && !i ? '#ffd65a' : i === L.length - 1 ? '#b9c3d6' : '#f1f4fb'; const p = s.endsWith('…') ? s.slice(0, -1) + '.'.repeat(1 + Math.floor(performance.now() / 450) % 3) : s; if (p !== s) { ctx.textAlign = 'left'; const m = ctx.measureText(s).width, k = Math.min(1, (w - 40) / m); ctx.fillText(p, VW / 2 - m * k / 2, y + 37 + i * 27, ctx.measureText(p).width * k); ctx.textAlign = 'center'; } else ctx.fillText(s, VW / 2, y + 37 + i * 27, w - 40); }); ctx.restore();
}
