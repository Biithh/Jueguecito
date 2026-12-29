'use strict';
// =============================================================== marcador: técnicas con su emblema, avisos en fila y botones del móvil
// Emblemas.pinta(g, q, i, x, y, r, estado): medallón de la técnica i (0 habilidad, 1 C, 2 ulti) del personaje q = {c, …}
// Marcador.avisa({...}): avisos pequeños (logros, bestiario) en una esquina, nunca encima de la pelea
const Emblemas = (() => {
  const { min, max, cos, sin, PI } = Math, N = 160, HOJA = new Map(), C = 28, S = 80;
  // técnica que toca ahora en los que van cambiando (elemento de Aang, disparo de Cuphead, golpe de Ryu)
  const turno = q => q.c.id === 'aang' ? '@' + (q.aaEl | 0) : q.c.id === 'tinta' ? '@' + (q.shotIdx | 0) : q.c.id === 'karateka' ? '@' + (q.kStep | 0) : '';
  const hex = s => { const n = parseInt(s.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const mez = (a, b, t) => '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
  function tono(c) {   // color del personaje, con claridad suficiente para leerse sobre el marcador
    let s = pulsoPal(c)[0]; if (!/^#[0-9a-f]{6}$/i.test(s)) s = /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#9fc4ff'; const v = hex(s), l = (v[0] * .3 + v[1] * .59 + v[2] * .11) / 255; return l < .5 ? hex(mez(v, [255, 255, 255], (.5 - l) * .9)) : v;
  }
  const celda = (q, i) => { const c = q.c, t = i ? '' : turno(q), L = (t && EMB[c.id + t]) || EMB[c.skin] || EMB[c.id]; return L ? L[t && L.length < 3 ? 0 : i] ?? L[i] : undefined; };
  function medalla(q, i, apagado) {   // dibujo guardado: disco de dos tonos, emblema claro con su sombra y aro
    const c = q.c, im = artGet('emblemas'), e = im ? celda(q, i) : undefined, ic = (Escena.mode(q)?.iconos || AIX[c.id]?.iconos)?.[[0, 2, 1][i]], M = AIX[c.id]?.medalla?.(q, i), k = c.id + (c.skin || '') + i + '|' + e + (apagado ? 'a' : '') + !!im + (ic || '') + (M ? M[0] : ''); let H = HOJA.get(k); if (H) return H;
    H = document.createElement('canvas'); H.width = H.height = N; const g = H.getContext('2d'), R = N / 2, v = tono(c), osc = [12, 10, 26], A = apagado ? mez([74, 80, 98], osc, .3) : mez(v, osc, .42), B = apagado ? mez([74, 80, 98], osc, .55) : mez(v, osc, .68), cl = apagado ? '#8c94a8' : mez(v, [255, 255, 255], .86);
    const disco = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(R, R, r, 0, TAU); g.fill(); };
    disco(R - 2, '#0a0816'); disco(R - 8, apagado ? '#5c6478' : mez(v, [255, 255, 255], .25)); disco(R - 15, '#0a0816'); disco(R - 18, B);
    g.save(); g.beginPath(); g.arc(R, R, R - 18, 0, TAU); g.clip(); g.fillStyle = A; g.beginPath(); g.ellipse(R - 14, R - 22, R * .82, R * .74, -.5, 0, TAU); g.fill();   // luz arriba a la izquierda, con borde limpio
    if (M) { g.save(); g.translate(R, R); M[1](g); g.restore(); }   // lo dibuja el propio personaje
    else if (e !== undefined) {
      const L = N * .68, o = (N - L) / 2, tinta = col => { const m = document.createElement('canvas'); m.width = m.height = N; const h = m.getContext('2d'); h.drawImage(im._nb || im, e % C * S, (e / C | 0) * S, S, S, o, o, L, L); h.globalCompositeOperation = 'source-in'; h.fillStyle = col; h.fillRect(0, 0, N, N); return m; };
      const neg = tinta('#0a0816'), luz = tinta(cl), som = tinta(apagado ? '#6b7388' : mez(v, [255, 255, 255], .42)); for (let a = 0; a < 12; a++) g.drawImage(neg, cos(a / 12 * TAU) * 5, sin(a / 12 * TAU) * 5 + 2); g.drawImage(som, 0, 0);
      const h = luz.getContext('2d'); h.globalCompositeOperation = 'destination-in'; h.beginPath(); h.moveTo(0, 0); h.lineTo(N, 0); h.lineTo(N, N * .4); h.quadraticCurveTo(N * .5, N * .52, 0, N * .74); h.fill(); g.drawImage(luz, 0, 0);
    } else { g.lineWidth = 4; Pulsos.glyph(g, c, [0, 2, 1][i], R, R, 44, ic); }
    g.restore(); g.globalAlpha = .5; g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(R, R, R - 11, PI * 1.08, PI * 1.48); g.stroke();
    if (HOJA.size > 90) HOJA.clear(); HOJA.set(k, H); return H;
  }
  // o: f = cuánto lleva recargado (1 = lista), s = segundos que faltan, activa, lleno (la ulti se llena de abajo arriba)
  function pinta(g, q, i, x, y, r, o = {}) {
    const lista = (o.f ?? 1) >= 1 || o.activa, v = tono(q.c), t = performance.now() / 1000; g.save(); g.translate(x, y); g.imageSmoothingQuality = 'high';
    if (lista && !o.quieto && !o.cerrada) { const p = .5 + .5 * sin(t * (i === 2 ? 6 : 3.4)); if (i === 2) { g.save(); g.rotate(t * .7); g.fillStyle = `rgba(${v},${.55 + .3 * p})`; for (let k = 0; k < 12; k++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(-r * .13, -r * .95); g.lineTo(0, -r * (1.2 + (k % 2 ? .06 : .16) * p + .06)); g.lineTo(r * .13, -r * .95); g.fill(); } g.restore(); } else { g.strokeStyle = `rgba(${v},${.25 + .3 * p})`; g.lineWidth = r * .1; g.beginPath(); g.arc(0, 0, r * 1.05, 0, TAU); g.stroke(); } }
    g.drawImage(medalla(q, i, o.cerrada), -r, -r, r * 2, r * 2);
    if (!lista) {
      const f = max(0, min(1, o.f)); g.save(); g.beginPath();
      if (o.lleno) { g.arc(0, 0, r * .8, 0, TAU); g.clip(); g.fillStyle = 'rgba(6,6,18,.6)'; g.fillRect(-r, -r, r * 2, r * 2 * (1 - f)); if (f > .02) { g.fillStyle = `rgba(${v},.95)`; const Y = -r + r * 2 * (1 - f); g.beginPath(); g.moveTo(-r, Y + r * .1); for (let k = 0; k <= 8; k++) g.lineTo(-r + r * k / 4, Y + sin(k * 1.4 + t * 3) * r * .045); g.lineTo(r, Y + r * .1); g.fill(); } }
      else { g.moveTo(0, 0); g.arc(0, 0, r * .8, -PI / 2 + TAU * f, PI * 1.5); g.closePath(); g.fillStyle = 'rgba(6,6,18,.74)'; g.fill(); }
      g.restore(); const s = o.s; if (s) { const pc = o.lleno, yy = pc ? r * .5 : r * .04; g.font = `900 ${r * (pc ? .46 : String(s).length > 3 ? .56 : .74)}px "Segoe UI", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = r * .17; g.strokeStyle = '#0a0816'; g.strokeText(s, 0, yy); g.fillStyle = '#fff'; g.fillText(s, 0, yy); }
    } else if (o.activa) { g.strokeStyle = '#fff'; g.lineWidth = r * .09; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(0, 0, r * .9, t * 4 + k * TAU / 3, t * 4 + k * TAU / 3 + 1); g.stroke(); } }
    if (o.cerrada) { g.fillStyle = '#0a0816'; g.strokeStyle = '#c9d0de'; g.lineWidth = r * .1; g.translate(r * .62, r * .58); g.beginPath(); g.arc(0, 0, r * .36, 0, TAU); g.fill(); g.beginPath(); g.arc(0, -r * .06, r * .11, PI, 0); g.stroke(); g.fillStyle = '#c9d0de'; g.fillRect(-r * .17, -r * .06, r * .34, r * .25); }
    g.restore();
  }
  function lienzo(q, i, px) { const c = document.createElement('canvas'); c.width = c.height = px * 2; const p = g => { g.clearRect(0, 0, px * 2, px * 2); pinta(g, q, i, px, px, px * .96, { quieto: true }); }; p(c.getContext('2d')); if (!artGet('emblemas')) setTimeout(() => p(c.getContext('2d')), 700); return c; }   // para los paneles
  artGet('emblemas');
  return { pinta, lienzo, tono, celda };
})();

const Marcador = (() => {
  const { min, max, sin, PI } = Math, FU = '"Segoe UI", system-ui, sans-serif', sat = v => max(0, min(1, v));
  // ------------------------------------------------------------------ estado de las tres técnicas
  const ocupada = Q => Q.breath || Q.solo || Q.dash || Q.boost > 0 || Q.rush || Q.spinCharge || Q.tripleT > 0 || Q.submerged || Q.slotSpin;
  function nombreAb(Q) { const c = Q.c; return c.id === 'thanos' ? (activeStone() ? STONES[activeStone()].ab : 'Rayo del guantelete') : Escena.mode(Q)?.ab || AIX[c.id]?.nombre?.(Q) || c.ability.name; }
  function nombreUlt(Q) { const c = Q.c; return c.id === 'pilota' && !Q.mechOn ? 'Llamar al mecha' : hasAltUlt(Q) ? (Q.ultAlt === 1 ? EVO[c.id].ult[0] : c.ult.name) + ' ⇄' : c.ult.name; }
  function laC(Q) {   // la C que tiene ahora: [nombre, segundos que faltan, segundos en total] o null si aún no la ha conseguido
    const c = Q.c, m = Q.cdMult || 1, F = Escena.mode(Q); if (F) return [F.name, Escena.cd(Q), F.cd * m];
    if (c.id === 'espina') { const i = Q.toolSelI || 0, T = SILK_TOOLS[i]; return [T.n + ' · mantén', (Q.toolCd && Q.toolCd[i]) || 0, T.cd * m]; }
    if (c.id === 'paragon') return ['Aliento helado', Q.secCd, 8 * m]; if (c.id === 'thanos') return (Q.stones || []).length > 1 ? ['Cambiar gema', 0, 1] : null;
    if (Q.evoSec && EVO[c.id] && EVO[c.id].sec) return [EVO[c.id].sec[0], Q.secCd, EVO[c.id].sec[1] * m]; return null;
  }
  const seg = s => s > 0 ? (s < 1 ? s.toFixed(1).replace('.', ',') : String(Math.ceil(s))) : '';
  function estados(Q) {
    const oc = ocupada(Q), C = laC(Q); return [
      { i: 0, n: nombreAb(Q), k: MOBILE ? '' : 'CLIC DER.', o: { f: Q.abCd > 0 ? 1 - Q.abCd / abilityCd() : 1, s: seg(Q.abCd), activa: !!oc } },
      { i: 2, n: nombreUlt(Q), k: 'Q', o: { f: Q.ult, s: Math.floor(Q.ult * 100) + '%', lleno: true } },
      { i: 1, n: C ? C[0] : 'Al evolucionar', k: 'C', o: C ? { f: C[1] > 0 ? 1 - C[1] / C[2] : 1, s: seg(C[1]) } : { cerrada: true } }];
  }
  // solo lo que de verdad ayuda en ese momento (nada de «recargando» ni de repetir la tecla)
  function pista(Q) {
    const c = Q.c, L = Q.abCd <= 0;
    if (Q.breath) return Q.breath.phase === 'charge' ? '¡Cargando el rayo!' : MOBILE ? 'Mueve el dedo para apuntar' : 'Mueve el ratón para apuntar'; if (Q.solo) return `¡Solo! ${Q.solo.t.toFixed(1)} s`; if (Q.boost > 0) return `¡Turbo! ${Q.boost.toFixed(1)} s`; if (Q.spinCharge) return `Cargando ${Q.spinCharge.t.toFixed(1)} / 6 s · suelta`; if (Q.rush) return '¡Arrasando!';
    if (c.id === 'tinta') return 'Disparo: ' + INK_SHOTS[Q.shotIdx].name; if (c.id === 'mercenario') return 'Arma: ' + Q.mode; if (conAnillo(Q)) return AIX[c.id]?.objetos ? 'Mantén para elegir otra' : `Objeto: ${FORGE[Q.forgeSel].name} · mantén para cambiar`; if (c.id === 'centella' && L) return 'Mantén y suelta'; if (c.id === 'gloton') return Q.inhale ? '¡Aspirando!' : 'Mantén para aspirar';
    if (c.id === 'aracnido' && !c.skin) return Q.web ? 'Suelta para salir disparado' : 'Mantén para balancearte'; if (c.id === 'capitan') return Q.web ? 'Ataca para lanzarte girando' : 'Mantén para engancharte'; if (c.id === 'topo') return Q.burrow ? 'Bajo tierra · pulsa para salir' : ''; if (c.id === 'mancha') return Q.submerged ? '¡Buceando! Nadie te toca' : 'Mantén encima de tu pintura'; if (c.id === 'tahur' && Q.slotSpin) return '¡Girando los rodillos!';
    if (Q.ult >= 1) return MOBILE ? '' : '¡Ulti lista! Pulsa Q'; return '';
  }
  function texto(s, x, y, px, col, w, al = 'center') { ctx.textAlign = al; ctx.lineJoin = 'round'; ctx.font = `800 ${px}px ${FU}`; const a = ctx.measureText(s).width; if (a > w) ctx.font = `800 ${max(px * .72, px * w / a)}px ${FU}`; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(6,6,18,.9)'; ctx.strokeText(s, x, y, w); ctx.fillStyle = col; ctx.fillText(s, x, y, w); }
  function tecnicas() {
    const Q = P; ctx.save(); ctx.textBaseline = 'alphabetic'; const p = pista(Q);
    if (MOBILE) { if (p) { ctx.font = `800 13px ${FU}`; const w = min(VW * .42, ctx.measureText(p).width + 26); panel(VW / 2 - w / 2, VH - 32, w, 24); texto(p, VW / 2, VH - 15, 13, '#fff', w - 14); } botones(Q); ctx.restore(); return; }
    const E = estados(Q), paso = VW < 900 ? 96 : 122, Y = VH - 58;
    E.forEach((e, j) => {
      const x = VW / 2 + (j - 1) * paso, r = j === 1 ? 34 : 28, y = j === 1 ? Y - 5 : Y + 1; Emblemas.pinta(ctx, Q, e.i, x, y, r, e.o);
      if (e.k) { ctx.font = `800 10px ${FU}`; const w = max(18, ctx.measureText(e.k).width + 10), kx = x + (j === 1 ? 0 : 0), ky = y - r - 3; ctx.fillStyle = '#0a0816'; rrect(kx - w / 2 - 1.5, ky - 8.5, w + 3, 17, 6); ctx.fill(); ctx.fillStyle = e.o.cerrada ? '#6b7388' : '#eef2ff'; rrect(kx - w / 2, ky - 7, w, 13, 4.5); ctx.fill(); ctx.fillStyle = '#12101f'; ctx.textAlign = 'center'; ctx.fillText(e.k, kx, ky + 3.4); }
      texto(e.n, x, VH - 12, 12, e.o.cerrada ? '#8c94a8' : '#fff', paso - 8);
    }); Pistas.globo(VW / 2 + paso, Y - 42);
    if (p) { ctx.font = `800 13px ${FU}`; const w = ctx.measureText(p).width + 26, y = Y - 74; panel(VW / 2 - w / 2, y, w, 23); texto(p, VW / 2, y + 16, 13, Q.ult >= 1 && /Pulsa Q/.test(p) ? `rgb(${Emblemas.tono(Q.c)})` : '#fff', w); }
    ctx.restore();
  }
  // ------------------------------------------------------------------ móvil: el emblema dentro de cada botón
  const BT = {}; let nb = 0;
  function botones(Q) {
    if (nb++ % 4) return; const E = estados(Q);
    for (const [id, e] of [['tbAb', E[0]], ['tbUlt', E[1]], ['tbSec', E[2]]]) {
      let b = BT[id]; if (!b) { const el = $(id), c = document.createElement('canvas'); c.width = c.height = 180; el.textContent = ''; el.append(c); el.classList.add('emb'); b = BT[id] = { c, k: '' }; }
      const k = Q.c.id + (Q.c.skin || '') + e.n + (e.o.s || '') + (e.o.f >= 1 || e.o.activa ? nb >> 2 : (e.o.f * 60 | 0)) + !!artGet('emblemas'); if (k === b.k) continue; b.k = k; const g = b.c.getContext('2d'); g.clearRect(0, 0, 180, 180); Emblemas.pinta(g, Q, e.i, 90, 90, 72, e.o);
    }
  }
  // ------------------------------------------------------------------ avisos pequeños: logros y bestiario, en una esquina y de uno en uno
  const COLA = []; let foto = new Map();
  function avisa(o) { if (ensayando) return; const u = COLA.find(q => o.g && q.g === o.g && q.t < .9 * q.L); if (u && o.g) { u.n = (u.n || 1) + 1; u.tit = o.varios(u.n); u.cv = o.cv || u.cv; u.t = min(u.t, .5); return; } COLA.push({ t: 0, L: 3.4, ...o }); if (COLA.length > 4) COLA.splice(0, COLA.length - 4); }
  function pintaAvisos(dt) {
    if (!COLA.length || game.du) return; const g = ctx, chico = MOBILE || VW < 780, w = chico ? 212 : 268, h = chico ? 40 : 52, n = Object.keys(P.upgrades || {}).length, base = chico ? VH - 44 : VH - 22 - filas(n) * 30; let y = base - h;
    for (let i = COLA.length; i--;) if ((COLA[i].t += dt) > COLA[i].L) COLA.splice(i, 1);
    for (const o of COLA.slice(0, chico ? 1 : 3)) {
      const e = sat(o.t / .28), s = sat((o.L - o.t) / .25), q = 1 - (1 - e) ** 3, X = chico ? hudAlto() ? 14 : VW / 2 - w / 2 : 14 - (1 - q) * (w + 30), A = chico ? min(e, s) : s, Y = chico ? y + (1 - q) * 30 : y; g.save(); g.globalAlpha = A; g.translate(X, Y);
      g.fillStyle = '#0a0816'; rrect(-2, -2, w + 4, h + 4, 14); g.fill(); g.fillStyle = '#191731'; rrect(0, 0, w, h, 12); g.fill(); g.save(); rrect(0, 0, w, h, 12); g.clip(); g.fillStyle = o.col; g.globalAlpha = A * .9; g.beginPath(); g.moveTo(0, 0); g.lineTo(h * 1.1, 0); g.lineTo(h * .82, h); g.lineTo(0, h); g.fill(); g.globalAlpha = A; const b = sat((o.t - .2) / .5); if (b < 1) { g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); const bx = w * 1.3 * b - 40; g.moveTo(bx, 0); g.lineTo(bx + 26, 0); g.lineTo(bx + 8, h); g.lineTo(bx - 18, h); g.fill(); } g.restore();
      const im = o.cv; if (im && (im.width || im.complete)) g.drawImage(im, h * .06, h * .04, h * .92, h * .92); else copa(g, h * .47, h * .5, h * .3);
      g.textBaseline = 'alphabetic'; const tx = h * 1.16, tw = w - tx - 10; texto(o.sub, tx, h * .4, chico ? 10.5 : 11.5, o.col, tw, 'left'); texto(o.tit, tx, h * .78, chico ? 13.5 : 16, '#fff', tw, 'left'); g.restore(); y -= h + 8;
    }
  }
  function copa(g, x, y, r) { g.save(); g.translate(x, y); g.scale(r / 10, r / 10); g.lineJoin = 'round'; g.strokeStyle = '#0a0816'; g.fillStyle = '#fff3c4'; g.lineWidth = 2.4; g.beginPath(); g.arc(-6.5, -4, 3.4, 0, TAU); g.moveTo(9.9, -4); g.arc(6.5, -4, 3.4, 0, TAU); g.stroke(); const p = new Path2D('M-7 -9H7Q7 2 2 4V6H5V9H-5V6H-2V4Q-7 2 -7 -9Z'); g.stroke(p); g.fill(p); g.fillStyle = '#e0a21a'; g.fill(new Path2D('M2 -9H7Q7 2 2 4V6H5V9H1Z')); g.restore(); }
  function logro(a) { avisa({ col: '#ffc93a', sub: `LOGRO · +${a.c} MONEDAS`, tit: a.name, L: 4 }); }
  function bestia(k) { let im = foto.get(k); if (!im) foto.set(k, im = bestiaryIcon(k, true)); avisa({ g: 'b', col: k.startsWith('jefe:') ? '#ff6a5a' : '#7fd66a', sub: 'NUEVO EN EL BESTIARIO', tit: bestiaryName(k), cv: im, varios: n => `${n} enemigos nuevos`, L: 2.8 }); }
  // ------------------------------------------------------------------ mejoras que llevas: abajo a la izquierda
  const ancho = () => MOBILE ? max(26, VW - 560) : max(120, VW / 2 - 230), filas = n => n ? Math.ceil(n / max(1, Math.floor((ancho() + 4) / 30))) : 0;
  function mejoras() {
    const L = Object.entries(P.upgrades), sz = 26, paso = 30; if (!L.length || MOBILE) return; const por = max(1, Math.floor((ancho() + 4) / paso)), F = filas(L.length);
    L.forEach(([, u], i) => { const x = 14 + i % por * paso, y = VH - 12 - (F - (i / por | 0)) * paso; ctx.drawImage(iconCanvas(u.icon || 'star', u.ic || '#facc15', u.gold), x, y, sz, sz); if (u.n > 1) texto(String(u.n), x + sz, y + sz, 11, '#fff', 20, 'right'); });
  }
  // dónde va el cartel del juego: bajo el reloj, el jefe o las mejoras pendientes; nunca encima del personaje
  function carteles() { const chico = VW < 700 || VH < 500; return game.boss && !game.boss.dead ? (chico ? 150 : 158) : me && me.pendingUps > 0 && !MOBILE ? 148 : chico ? 82 : 112; }
  return { tecnicas, avisa, pintaAvisos, logro, bestia, mejoras, carteles, nombreUlt };
})();
