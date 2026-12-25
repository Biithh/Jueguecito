'use strict';
// =============================================================== el personaje secreto y cómo se consigue (25-12-2026, beta)
// Pasos: más de 130.000 puntos en el Festival de la Grieta en Experto → E cinco veces en la espada del estanque → ulti (Q) en el centro de la plaza.
// No sale en el gachapón ni se canjea. Todo es de cada jugador: no viaja por la red.
const Secreto = (() => {
  const ID = 'yo', META = 130000, ESP = [1984, 190], COL = ['#35c85a', '#e8404a', '#f7d038', '#3f8cf0', '#f58a2c'], RGB = COL.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).join(',')), NOTA = [196, 233.1, 261.6, 311.1, 392];
  const { sin, cos, PI, min, max, hypot, floor } = Math, sat = v => clamp(v, 0, 1), sal = v => 1 - (1 - sat(v)) ** 3;
  let n = 0, ms = 0, tE = -9, listo = store('asedio_secreto') === '1', vuelo = 0, esc = null, ult = 0, T = 0, mov = 0;
  const es = id => id === ID, hecho = () => getUnlocked().includes(ID), puede = () => MJ.rec('festival', 'experto') > META, activa = () => !listo && !hecho() && puede(), cerca = (o, R) => hypot(o.x - ESP[0], o.y - ESP[1]) < R;
  const son = (f, d, v, w) => { MJ.son(f, f, d, v, 'sawtooth', w, 1900); MJ.son(f * 1.5, f * 1.5, d, v * .7, 'sawtooth', w, 1500); MJ.son(f * 2.003, f * 2.003, d * .8, v * .4, 'triangle', w); };

  // ---------------------------------------------------------------- pasos
  function toca() {   // E junto a la espada
    if (!activa()) return; mov = 1;
    if (performance.now() - ms < 60) return; ms = performance.now(); tE = T; son(NOTA[n], .5, .05); burst(ESP[0], ESP[1], COL[n], 12, 170, 4); n++;
    if (n >= 5) { listo = true; n = 0; vuelo = .001; store('asedio_secreto', '1'); for (let i = 0; i < 5; i++) son(NOTA[i] * 2, .22, .03, .1 + i * .07); MJ.ruido(.7, .05, 'bandpass', 900, .3); if (OPT.shake) game.shake = max(game.shake || 0, 9); }
  }
  function ulti() {   // Q en el centro: devuelve true si el botón ha servido para esto
    if (esc) return true; if (!listo || hecho() || vuelo || !me || me.dead || !game.lobby || game.preview || lobbyPanel || lobbyAnim || Capsula.enBase() || hypot(me.x - CD.x, me.y - CD.y) > 105) return false;
    esc = { t: 0, x: me.x, y: me.y, g: 0 }; keys.clear(); document.body.classList.add('secreto'); MJ.son(60, 240, 1.3, .06, 'sawtooth', 0, 700); MJ.ruido(1.3, .05, 'bandpass', 500); return true;
  }
  const cine = () => !!esc;

  // ---------------------------------------------------------------- piezas
  const gema = i => rkSpr('segema' + i, 72, (q, S) => { q.translate(S / 2, S / 2); const e = (y, a, b, c) => { q.fillStyle = c; q.beginPath(); q.ellipse(0, y, a, b, 0, 0, TAU); q.fill(); }; e(3, 27, 24, '#0b0b14'); e(0, 26, 23, '#f4f6fb'); e(0, 21, 18.5, '#14141d'); e(0, 19.5, 17, COL[i]); e(-2, 11, 9, '#14141d'); e(-3, 9.6, 7.6, '#ffffff'); q.globalAlpha = .55; q.strokeStyle = '#fff'; q.lineWidth = 2.4; q.lineCap = 'round'; q.beginPath(); q.arc(0, 0, 16.4, PI * 1.12, PI * 1.62); q.stroke(); });
  const haz = rgb => rkSpr('sehaz' + rgb, 160, (q, S) => { const im = q.createImageData(S, S), c = rgb.split(',').map(Number); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = Math.abs(x / S * 2 - 1), v = y / S, w = .25 + .55 * v, a = max(0, 1 - (u / w) ** 2) ** 1.6 * min(1, v * 3) * (.75 + .25 * sin(x * .5) * sin(x * .23)), b = max(0, 1 - u / (w * .4)), i = (y * S + x) * 4; for (let k = 0; k < 3; k++) im.data[i + k] = c[k] + (255 - c[k]) * b * .8; im.data[i + 3] = 255 * a; } q.setTransform(1, 0, 0, 1, 0, 0); q.putImageData(im, 0, 0); });
  const pose = (w, negro) => rkSpr('sepose' + w + (negro ? 'n' : ''), 520, (q, S) => { q.translate(S / 2, S * .4); q.scale(6.4, 6.4); q.lineCap = q.lineJoin = 'round'; Fichas.yo(q, .4, { arma: w }); if (!negro) return; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#07060f'; q.fillRect(0, 0, 2000, 2000); });
  const sol = (g, rgb, x, y, r, a) => { if (a > .01) { g.globalAlpha = min(1, a); g.drawImage(cdSoft(rgb), x - r, y - r, r * 2, r * 2); } };
  const pon = (g, i, x, y, s, a) => { g.globalAlpha = a; const k = gema(i); g.drawImage(k, x - s, y - s, s * 2, s * 2); };
  const orbe = (i, t, r) => { const a = t * 1.5 + i * TAU / 5; return [CD.x + cos(a) * r, CD.y + sin(a) * r]; };

  // ---------------------------------------------------------------- lo que se ve en la base
  function suelo(g, t) {   // a ras de suelo: las cinco luces del pedestal y el corro de la plaza
    const dt = clamp(t - ult, 0, .06); ult = t; T += dt; mov = max(0, mov - dt * 3.4); if (n && (T - tE > 12 || !cerca(me, 300))) n = 0; if (vuelo) { vuelo += dt / 1.7; if (vuelo >= 1.25) vuelo = 0; }
    if (esc) paso(dt); if (hecho() && !esc) return; const low = cdLow(), [x, y] = ESP;
    if (cdSee(x, y, 160) && !listo && puede()) { g.save(); g.globalCompositeOperation = 'lighter'; const p = .5 + .5 * sin(t * 2.4);
      g.globalCompositeOperation = 'source-over'; sol(g, '30,110,255', x, y + 4, 92, .34 + .14 * p + n * .09); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5, X = x + cos(a) * 58, Y = y + 4 + sin(a) * 54, on = i < n, f = on && i === n - 1 ? sat(1 - (T - tE) * 3) : 0; if (on) sol(g, RGB[i], X, Y, 34 + 30 * f, .95); else { g.globalCompositeOperation = 'source-over'; sol(g, RGB[i], X, Y, 13, .5 + .25 * sin(t * 3 + i)); g.globalCompositeOperation = 'lighter'; } }
      g.globalCompositeOperation = 'source-over'; for (let i = 0; i < n; i++) { const a = -PI / 2 + i * TAU / 5, f = i === n - 1 ? sat((T - tE) * 5) : 1; pon(g, i, x + cos(a) * 58, y + 4 + sin(a) * 54 - 2 * sin(t * 4 + i), 13 * (f + .5 * sin(PI * f)), 1); } g.restore(); }
    if (listo && !vuelo && !esc && cdSee(CD.x, CD.y, 260)) { g.save(); g.globalCompositeOperation = 'lighter'; const d = hypot(me.x - CD.x, me.y - CD.y) < 105 ? 1 : .55; sol(g, '190,160,255', CD.x, CD.y, 130, .35 * d + .1 * sin(t * 3)); g.restore(); }
    g.globalAlpha = 1;
  }
  function espada(g, t) {   // brillo de la hoja y chispas que suben; más cada vez que se toca
    const [x, y] = ESP; if (!cdSee(x, y, 700)) return; const p = puede() && !listo, k = p ? n / 5 : 0, f = sat(1 - (T - tE) * 2.6); g.save(); g.globalCompositeOperation = 'lighter';
    if (p) { g.save(); g.translate(x + (mov > 0 ? sin(T * 70) * 2.4 * mov : 0), y - 12); g.scale(.2, 1); g.globalCompositeOperation = 'source-over'; for (const s of [-1, 1]) sol(g, '20,96,255', s * 52, 6, 40, .5 + .2 * sin(t * 2.4) + k * .4); g.globalCompositeOperation = 'lighter'; const v = (t * .6) % 1; sol(g, '255,255,255', 0, -14 + 44 * v, 13, sin(PI * v)); sol(g, '150,210,255', 0, 2, 40, k * .5 + f); g.restore();
      for (let i = 0, N = cdLow() ? 4 : 9; i < N; i++) { const u = (t * (.35 + .5 * k) + i / N) % 1, a = i * 2.4 + t * .5, r = 34 * (1 - u * .4); sol(g, i % 2 && n ? RGB[i % n] : '200,235,255', x + cos(a) * r, y + 18 - u * 70 + sin(a) * 10, 5.5 * (1 - u) + 2, sin(PI * u)); } }
    if (vuelo && vuelo < .5) { const u = vuelo / .5, a = sin(PI * u) ** .7; g.globalAlpha = a; g.drawImage(haz('150,205,255'), x - 58, y - 520, 116, 545); sol(g, '255,255,255', x, y, 80 * a, a); }
    g.restore(); g.globalAlpha = 1;
  }
  function notas(g, t) {   // vuelan del estanque a la plaza y allí dan vueltas hasta que alguien pulsa la ulti
    if (!listo || hecho() || esc) return; const low = cdLow(), pt = (i, u) => { const v = sal(sat(u)) * .35 + sat(u) ** 2 * .65, [ox, oy] = orbe(i, t, 92), a = -PI / 2 + i * TAU / 5, sx = ESP[0] + cos(a) * 58, sy = ESP[1] + sin(a) * 54, b = sin(PI * v) * (i - 2) * 85; return [sx + (ox - sx) * v + b * .6, sy + (oy - sy) * v - sin(PI * v) * 60 + b * .7]; };
    for (let i = 0; i < 5; i++) { const u = vuelo ? vuelo - i * .06 : 2, dq = vuelo && u < 0; if (dq) continue; const [x, y] = u < 1 ? pt(i, u) : orbe(i, t, 92), h = u < 1 ? 0 : 5 * sin(t * 2.6 + i * 1.3); if (!cdSee(x, y, 240)) continue; g.save(); g.globalCompositeOperation = 'lighter';
      for (let k = 1, N = low ? 5 : 12; k <= N; k++) { const [a, b] = u < 1 ? pt(i, max(0, u - k * .016)) : orbe(i, t - k * .034, 92); sol(g, RGB[i], a, b + h, 17 * (1 - k / (N + 2)), .5 * (1 - k / (N + 1))); } sol(g, RGB[i], x, y + h, 36, .75); g.restore(); if (u >= 1) sol(g, '0,0,0', x, y + 20, 14, .35); pon(g, i, x, y + h, 16, 1); }
    g.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- la escena: tres acordes, una pose por arma, y aparece
  const GOLPE = [1.35, 2, 2.65, 3.75], FIN = 7.4;
  function paso(dt) {
    esc.t += dt; const t = esc.t, k = sal(t / .8); me.x = esc.x + (CD.x - esc.x) * k; me.y = esc.y + (CD.y - esc.y) * k; me.vx = me.vy = 0; mouse.down = false;
    if (esc.g < 4 && t >= GOLPE[esc.g]) { const i = esc.g++, fin = i === 3; for (const m of fin ? [1, 1.189, 1.498, 2] : [1]) son([98, 116.5, 130.8, 98][i] * m, fin ? 1.9 : .5, fin ? .045 : .07); MJ.ruido(fin ? .8 : .2, fin ? .12 : .07, 'lowpass', fin ? 700 : 1400); if (OPT.shake) game.shake = max(game.shake || 0, fin ? 20 : 8); if (fin) sfx('jackpot'); }
    if (t >= FIN) acaba();
  }
  function acaba() { esc = null; document.body.classList.remove('secreto'); if (!hecho()) unlockChar(ID); const c = charById(ID); if (c) lobbyPick(CHARS.indexOf(c)); buildMenu(); }
  function salta() { if (esc && esc.t > GOLPE[3] + 1.2) esc.t = FIN; }
  function escena(g) {
    if (!esc) return; const t = esc.t, low = cdLow(), z = min(1.25, VH / 720 * 1.1, VW / 620), X = CD.x, Y = CD.y - 8 * z, ent = sal(t / .6), sa = sat((FIN - t) / .45), b = t - GOLPE[3], ya = b >= 0, q = esc.g ? t - GOLPE[esc.g - 1] : 9, f = sat(1 - q * 2.8);
    g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.globalAlpha = .84 * ent * sa; g.fillStyle = '#05040f'; g.fillRect(-20, -20, VW + 40, VH + 40); g.restore();
    g.save(); g.translate(X, Y); g.scale(z, z); const R = 700;
    for (let i = 0; i < 5; i++) {   // cinco carriles de luz que salen del centro; las notas corren hacia dentro
      const a = -PI / 2 + i * TAU / 5, l = R * sal((t - .15 - i * .07) / .8), w0 = 15, w1 = 78, C = cos(a), S = sin(a); if (l < 5) continue; g.save(); g.rotate(a); g.globalAlpha = sa; const G = g.createLinearGradient(0, 0, R, 0); G.addColorStop(0, `rgba(${RGB[i]},.75)`); G.addColorStop(.35, `rgba(${RGB[i]},.22)`); G.addColorStop(1, `rgba(${RGB[i]},0)`);
      const w = r => w0 + (w1 - w0) * r / R; g.fillStyle = G; g.beginPath(); g.moveTo(0, -w0); g.lineTo(l, -w(l)); g.lineTo(l, w(l)); g.lineTo(0, w0); g.fill(); const B = g.createLinearGradient(0, 0, R, 0); B.addColorStop(0, '#ffffff'); B.addColorStop(.8, `rgba(${RGB[i]},0)`); g.fillStyle = B; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, s * w0); g.lineTo(l, s * w(l)); g.lineTo(l, s * (w(l) - 5)); g.lineTo(0, s * (w0 - 1.6)); g.fill(); }
      g.restore(); for (let k = 0; k < 4; k++) { const v = (t * .85 + k / 4 + i * .13) % 1, r = R * (1 - v); if (r > l || r < 95) continue; g.globalCompositeOperation = 'lighter'; sol(g, RGB[i], C * r, S * r, 14 + 34 * r / R, .7 * sat(v * 4) * sa); g.globalCompositeOperation = 'source-over'; pon(g, i, C * r, S * r, 9 + 24 * r / R, sat(v * 4) * sa); }
      if (t < 1.35) { const u = sat(t / 1.35) ** 2, c = t * 1.5 + i * TAU / 5 + u * 9, r = 92 * (1 - u) / z; g.globalCompositeOperation = 'lighter'; sol(g, RGB[i], cos(c) * r, sin(c) * r, 40, .8); g.globalCompositeOperation = 'source-over'; pon(g, i, cos(c) * r, sin(c) * r, 17, 1); } }
    g.save(); g.globalCompositeOperation = 'lighter'; if (esc.g) { const c = ya ? '255,214,120' : RGB[[4, 0, 3][min(2, esc.g - 1)]]; sol(g, c, 0, 0, 250 + 130 * f, (.75 + .25 * f) * sa); sol(g, '255,255,255', 0, 0, 150 + 90 * f, (ya ? .35 : .85) * sa); for (let i = 0; i < 2; i++) { const u = q * 1.15 - i * .16; if (u > 0 && u < 1) { g.globalAlpha = (1 - u) * .9; const r = 90 + 460 * sal(u), H = g.createRadialGradient(0, 0, r * .8, 0, 0, r); H.addColorStop(0, `rgba(${c},0)`); H.addColorStop(.8, `rgba(${c},.8)`); H.addColorStop(.93, '#ffffff'); H.addColorStop(1, `rgba(${c},0)`); g.fillStyle = H; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); } } } else sol(g, '255,255,255', 0, 0, 120 * sat(t / 1.35) ** 3, sat(t / 1.35) ** 2);
    if (ya) for (let i = 0, N = low ? 24 : 60; i < N; i++) { const u = b / (1.1 + srnd(i, 903)); if (u >= 1) continue; const a = srnd(i, 901) * TAU, r = 60 + (260 + 260 * srnd(i, 902)) * sal(u); sol(g, RGB[i % 5], cos(a) * r, sin(a) * r + 60 * u * u, 13 * (1 - u) + 3, 1 - u); } g.restore();
    if (esc.g) { const rap = !ya && t > 3.15, w = ya ? 0 : rap ? floor((t - 3.15) * 12) % 3 : esc.g - 1, s = 250 * (1 + .22 * f * (ya ? 1.6 : 1)) * (1 + .012 * sin(t * 3)), im = pose(w, !ya); g.globalAlpha = sa; g.drawImage(im, -s / 2, -s * .44, s, s); if (ya && b < .35) { g.globalCompositeOperation = 'lighter'; sol(g, '255,255,255', 0, 0, 330, 1 - b / .35); g.globalCompositeOperation = 'source-over'; } }
    if (ya) { const u = sat((b - .25) / .35), c = charById(ID), e = u < 1 ? 1 + 1.6 * (1 - u) ** 2 : 1; if (u > 0) { g.globalAlpha = u * sa; g.save(); g.translate(0, 178); const L = g.createLinearGradient(-420, 0, 420, 0); L.addColorStop(0, 'rgba(8,6,20,0)'); L.addColorStop(.22, 'rgba(8,6,20,.93)'); L.addColorStop(.78, 'rgba(8,6,20,.93)'); L.addColorStop(1, 'rgba(8,6,20,0)'); g.fillStyle = L; g.fillRect(-420, -46, 840, 104); for (let i = 0; i < 5; i++) { const l = 420 * sal((b - .3 - i * .05) / .6); g.fillStyle = COL[i]; g.globalAlpha = u * sa * .9; g.fillRect(-l * .75 + (i - 2) * 4, -50 + i * 1.8, l * 1.5, 1.8); g.fillRect(-l * .75 - (i - 2) * 4, 58 + i * 1.8, l * 1.5, 1.8); }
      g.globalAlpha = u * sa; MJ.txt(g, 'PERSONAJE SECRETO DESBLOQUEADO', 0, -24, 15, '#ffe08a', { p: 800, g: 4 }); g.scale(e, e); let h = 44; g.font = `900 ${h}px Inter, system-ui, sans-serif`; h = min(h, h * 520 / g.measureText(c.name).width); MJ.txt(g, c.name, 0, 16, h, '#ffffff', { p: 900, g: 9 }); g.restore(); } }
    if (t > FIN - .5) { g.globalCompositeOperation = 'lighter'; sol(g, '255,255,255', 0, 0, 260, 1 - sa); }
    g.restore(); g.globalAlpha = 1;
  }
  function aire(g, t) { espada(g, t); notas(g, t); escena(g); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  window.addEventListener('keydown', e => { if (!esc || !game || !game.lobby) return; e.stopImmediatePropagation(); if (['Enter', 'KeyE', 'KeyQ', 'Space', 'Escape'].includes(e.code)) { e.preventDefault(); if (!e.repeat) salta(); } }, true);
  window.addEventListener('pointerdown', () => salta(), true);
  LOBBY.espada = { x: ESP[0], y: ESP[1], name: 'Espada', col: '#8fc8ff', e: 'tocar la espada' };
  return { ID, es, cerca, activa, hecho, puede, toca, ulti, cine, suelo, aire, get estado() { return { n, listo, vuelo, esc }; } };
})();
