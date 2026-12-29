'use strict';
// =============================================================== mezcla del sonido (29-12-2026)
// Las recetas están en 156-sonido.js; aquí se decide cuándo y con cuánta fuerza sale cada una:
//   · lo que se repite se va apartando (baja de fuerza y de brillo) y vuelve entero cuando se calla
//   · peligro, daño propio y avisos van por su propio canal y el resto les deja hueco un instante
//   · lo que hace un compañero suena más bajo y desde su lado, y nunca tapa lo tuyo
// Con el estilo «Clásico» nada de esto actúa. Ajuste «Sonidos que se repiten» (OPT.rep: 0.5 vivos, 1 medidos, 2.2 discretos).
const Mezcla = (() => {
  const { min, max, exp, hypot, random, floor } = Math, E = {}, ULT = {}, VIVOS = []; let cad = 0, cadT = 0;
  // familia: k cuánto se aparta, tau segundos en olvidarlo, sep separación mínima, p prioridad (0 fondo … 3 peligro), j cuánto varía de tono
  const FAM = {
    peligro: { k: .05, tau: 1, sep: .09, p: 3, j: .05 }, amenaza: { k: .08, tau: 1.2, sep: .09, p: 2, j: .05 }, aviso: { k: .25, tau: 1.6, sep: .12, p: 2, j: 0 }, menu: { k: .12, tau: .7, sep: .05, p: 1, j: 0 }, musica: { k: 0, tau: 1, sep: .03, p: 1, j: 0 },
    acierto: { k: .2, tau: .8, sep: .055, p: 0, j: .09 }, baja: { k: .26, tau: 1.1, sep: .06, p: 0, j: .09 }, recoge: { k: .3, tau: 1.2, sep: .075, p: 0, j: 0 }, moneda: { k: .3, tau: 1.2, sep: .09, p: 1, j: .02 },
    estalla: { k: .22, tau: 1, sep: .07, p: 1, j: .08 }, basico: { k: .055, tau: 1.5, sep: .045, p: 0, j: .06 }, tecnica: { k: .06, tau: 1.2, sep: 0, p: 1, j: .04 }, resto: { k: .1, tau: .8, sep: .045, p: 0, j: .05 },
  }, DE = {};
  for (const [f, l] of Object.entries({ peligro: 'hurt latido', amenaza: 'bossShot', aviso: 'ready level jackpot', menu: 'boton uiabre uicierra uielige', musica: 'strum bass note ondac ampgo', acierto: 'hit', baja: 'kill', recoge: 'gem', moneda: 'coin pickup', estalla: 'boom meteor metralla' })) for (const n of l.split(' ')) DE[n] = f;
  const ESC = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 5 / 3, 3 / 2, 5 / 4, 9 / 8];   // las gemas en cadena suben y bajan por una escala
  let suena = 0;
  function pide(n, fam) {   // decide si suena ahora y cómo; null = se junta con el anterior
    if (OPT.snd === 'clasico' || !SFX.ctx) return { v: 1, r: 1, p: 0, lp: 0, pan: 0 };
    const fk = fam || DE[n] || (/^(mj|mp|kp)/.test(n) ? 'menu' : 'resto'), F = FAM[fk], otro = P && me && P !== me && game && !game.lobby ? '·2' : '', t = SFX.ctx.currentTime, clave = (DE[n] || n) + otro, e = E[clave] || (E[clave] = { v: 0, t }), sep = F.sep * (F.p > 1 ? 1 : 1 + min(1.4, .16 * e.v)), ya = ULT[n + otro];
    if (F.p !== 1 || fk !== 'menu') suena = performance.now(); if (ya !== undefined && t >= ya && t - ya < sep) return null; ULT[n + otro] = t;
    e.v = e.v * exp(-max(0, t - e.t) / F.tau) + 1; e.t = t; const K = OPT.rep || 1, x = max(0, e.v - 1), o = { v: max(K > 2 ? .2 : .36, 1 / (1 + F.k * K * x)), r: 1 + (random() * 2 - 1) * F.j, p: F.p, lp: F.p < 1 && x > 1.5 ? max(2600, 15000 / (1 + .22 * K * x)) : 0, pan: 0 };
    if (n === 'gem') { cad = t - cadT < .7 ? cad + 1 : 0; cadT = t; o.r = ESC[cad % ESC.length]; }
    if (otro) { const dx = P.x - me.x; o.p = 0; o.pan = clamp(dx / 520, -.65, .65); o.v *= .5 * clamp(1.25 - hypot(dx, P.y - me.y) / 1300, .25, 1); }
    return o;
  }
  function toca(n, L, vol, ritmo, dest, espera, o) {   // una versión distinta de la última; si hay demasiadas voces, se despide la más vieja de menos prioridad
    const a = SFX.ctx, s = a.createBufferSource(), g = a.createGain(), t = a.currentTime, p = o ? o.p : 0; const k = L.fx || 0; let i = k && L.length > k ? floor(random() * (k + 1)) : floor(random() * L.length); if (k && i === k && L.length > k) i += floor(random() * (L.length - k));   // cada grabado sale tanto como el calculado
     if (L.length > 1 && i === ULT['#' + n]) i = (i + 1) % L.length; ULT['#' + n] = i;
    s.buffer = L[i]; s.playbackRate.value = (ritmo || 1) * (o ? o.r : .96 + random() * .08); g.gain.value = vol * (o ? o.v : 1); let f = s;
    if (o && o.lp) { const q = a.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = o.lp; q.Q.value = .4; f.connect(q); f = q; } f.connect(g); f = g;
    if (o && o.pan && a.createStereoPanner) { const q = a.createStereoPanner(); q.pan.value = o.pan; f.connect(q); f = q; }
    auSalida(a); f.connect(dest || (p >= 2 ? SFX.pri : SFX.out)); if (p >= 2) aparta(p); if (!(espera > 0)) suena = performance.now();
    const z = { n, g, s, p }, saca = q => { const k = VIVOS.indexOf(q); if (k >= 0) VIVOS.splice(k, 1); }; s.start(t + (espera || 0)); if (dest) return;
    VIVOS.push(z); s.onended = () => saca(z); let igual = 0; for (const q of VIVOS) if (q.n === n) igual++;
    if (igual > 5 || VIVOS.length > (MOBILE ? 18 : 30)) { let v = null; for (const q of VIVOS) if (q !== z && (igual > 5 ? q.n === n : !v || q.p < v.p)) { v = q; if (igual > 5) break; } if (v) { v.g.gain.setTargetAtTime(0, t, .018); try { v.s.stop(t + .09); } catch (e) { } saca(v); } }
  }
  function aparta(p) { const G = SFX.out.gain, t = SFX.ctx.currentTime; G.cancelScheduledValues(t); G.setTargetAtTime(p > 2 ? .5 : .7, t, .014); G.setTargetAtTime(1, t + (p > 2 ? .17 : .24), .13); }
  return { pide, toca, FAM, DE, get suena() { return suena; }, get vivos() { return VIVOS.length; } };
})();
