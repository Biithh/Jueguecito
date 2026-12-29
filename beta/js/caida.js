'use strict';
// =============================================================== la caída del jugador y la pantalla final
// Cuando cae el último: golpe congelado, sale despedido dando una vuelta, suelta el arma, cae boca arriba y se le escapa el alma. La cámara se acerca, los enemigos hacen corro
// y lo celebran, y el panel de resultados entra a un lado sin tapar la escena. Solo aspecto: todo sale de P.dead, de game.deathT y del reloj de la pantalla.
const Caida = (() => {
  const { min, max, sin, cos, PI, atan2, hypot, floor } = Math, T = PI * 2, sat = v => max(0, min(1, v)), sal = u => 1 - (1 - sat(u)) ** 3, S = u => (u = sat(u), u * u * (3 - 2 * u)), N = 400, DE = 2.6;
  const DUR = 2.5;   // segundos desde el golpe hasta el panel (game.deathT)
  let otros = [], fijo = false; let Z = DE, g0 = null, t0 = 0, an = 0, hoja = null, arma = null, capa = null, cayo = false;
  const seg = () => (performance.now() - t0) / 1000;
  const viva = () => !!(g0 && g0 === game && me && (state === 'dead' || state === 'gameover'));
  function empieza(Q) {   // en playerDown
    g0 = game; t0 = performance.now(); cayo = true; fijo = false; otros = []; hoja = arma = null; const e = enemies.filter(e => !e.dead).sort((a, b) => hypot(a.x - Q.x, a.y - Q.y) - hypot(b.x - Q.x, b.y - Q.y))[0]; an = e && hypot(e.x - Q.x, e.y - Q.y) < 420 ? atan2(Q.y - e.y, Q.x - e.x) : Q.angle + PI;
    game.shake = 17; game.deathT = DUR; artGet('rescate'); sfx('caida');
  }
  function rinde() { if (g0 === game) return; g0 = game; t0 = performance.now(); hoja = arma = null; cayo = false; fijo = false; otros = []; artGet('rescate'); }   // se rinde: el personaje sigue de pie
  // el personaje y su arma en dos hojas: figuras.js y arsenal.js avisan con Caida.arma cada vez que dibujan un arma
  function hojas(Q) { if (hoja) return; for (Z = DE; Z > .6; Z *= .72) { saca(Q); const d = hoja.getContext('2d').getImageData(0, 0, N, N).data; let toca = false; for (let i = 0; i < N * 4 && !toca; i += 4) toca = d[i + 3] > 40 || d[(N - 1) * N * 4 + i + 3] > 40 || d[i * N + 3] > 40 || d[i * N + N * 4 - 1] > 40; if (!toca) return; } }   // si no cabe, se saca más pequeño
  function saca(Q) {
    const lienzo = () => { const c = document.createElement('canvas'); c.width = c.height = N; c.getContext('2d', { willReadFrequently: true }); return c; }; hoja = lienzo(); arma = lienzo(); capa = arma.getContext('2d'); capa.usada = false;
    try { asP(Q, () => withCtx(hoja.getContext('2d'), () => { ctx.save(); ctx.translate(N / 2, N / 2); ctx.scale(Z, Z); piernas(Q.c); drawAvatar(Q.c, 0, 0, PI / 2, { t: 0, noShadow: true, scale: VIS_SCALE }); ctx.restore(); })); } finally { if (!capa.usada) arma = null; capa = null; }
  }
  function piernas(c) {   // flojas, una más doblada que la otra
    const [p, b] = Andares.panta(c) || []; if (!p || Andares.QUIEN[c.id] === Andares.ST.rueda) return; const r = c.r * VIS_SCALE * .92, g = ctx; g.lineCap = 'round';
    for (const [k, a, L] of [[-1, PI / 2 + .3, 1.62], [1, PI / 2 - .5, 1.46]]) { const x0 = k * r * .32, x1 = x0 + cos(a) * r * L, y1 = sin(a) * r * L; for (const [w, f] of [[r * .52, '#17121d'], [r * .38, p]]) { g.beginPath(); g.moveTo(x0, 0); g.lineTo(x1, y1); g.lineWidth = w; g.strokeStyle = f; g.stroke(); } g.save(); g.translate(x1, y1); g.rotate(a + PI / 2 + k * .3); g.beginPath(); g.ellipse(0, -r * .12, r * .26, r * .36, 0, 0, T); g.fillStyle = b; g.fill(); g.lineWidth = r * .08; g.strokeStyle = '#17121d'; g.stroke(); g.restore(); }
  }
  // la llama quien dibuja un arma: si se están sacando las hojas, el arma va a la suya
  function suelta(fn) { if (!capa) return false; const g = capa; capa = null; g.usada = true; g.save(); g.setTransform(ctx.getTransform()); withCtx(g, fn); g.restore(); capa = g; return true; }
  // los compañeros que estaban contigo siguen ahí tendidos (o de pie, si os habéis retirado) hasta que llega la nave
  const tend = Q => Q.dead ? ((Q.caA ?? 0) > -PI / 2 && (Q.caA ?? 0) < PI / 2 ? 1 : -1) * PI / 2 : 0;
  function hojasDe(Q) { const g = [hoja, arma, Z]; hoja = arma = null; hojas(Q); const r = [hoja, arma, N / Z]; [hoja, arma, Z] = g; return r; }
  function grupo(L) { otros = L.filter(Q => Q !== me).slice(0, 3).map(Q => { const [img, ar, KH] = hojasDe(Q); return { idx: Q.idx, x: Q.x, y: Q.y, r: Q.c.r * VIS_SCALE, rota: tend(Q), img, arma: ar, KH }; }); }
  function tumba(L) { g0 = game; t0 = performance.now() - 9000; hoja = arma = null; cayo = !!me.dead; fijo = true; an = tend(me) < 0 ? PI : 0; artGet('rescate'); grupo(L); }   // invitado: su partida se queda quieta tal como estaba
  const sitio = Q => { if (fijo) return [Q.x, Q.y]; const e = cayo ? sal((seg() - .13) / .5) : 0; return [Q.x + cos(an) * 46 * e, Q.y + sin(an) * 46 * e]; };
  function cuerpo(Q, cx, cy) {
    const t = seg(); hojas(Q); const u = sat((t - .13) / .5), e = sal(u), alto = sin(PI * u) * 38, bote = t > .63 ? sin(PI * sat((t - .63) / .2)) * 8 : 0, [X, Y] = sitio(Q), x = X - cx, y = Y - cy, r = Q.c.r * VIS_SCALE, L = N / Z, lado = cos(an) < 0 ? -1 : 1, giro = lado * (T * e + .42 * S(u) + PI * S(u)), g = ctx, luz = t < .13 ? 1 : max(0, 1 - (t - .13) / .16);
    g.save(); g.globalAlpha = .5 - .2 * sin(PI * u); g.drawImage(cdSoft('6,4,16'), x - r * 1.9, y - r * 1.2 + 6, r * 3.8, r * 3); g.globalAlpha = 1;
    if (t > .6) { const p = sat((t - .6) / .7); if (p < 1) for (let i = 0; i < 9; i++) { const a = i / 9 * T + .4, d = r * .9 + 40 * sal(p), q = (9 + 5 * (i % 3)) * (1 - p) * sat(p * 9); g.beginPath(); g.arc(x + cos(a) * d, y + sin(a) * d * .85, q, 0, T); g.fillStyle = i % 2 ? '#e8dcc6' : '#cdbda2'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(23,18,29,.5)'; g.stroke(); } }
    if (arma) {   // el arma sale dando vueltas por el otro lado y rebota
      const v = sat((t - .13) / .72), w = sal(v), al = an + PI * .5 * lado, D = (62 + r) * w, h = sin(PI * v) * 54 + (v >= 1 ? sin(PI * sat((t - .85) / .18)) * 7 : 0), ax = Q.x - cx + cos(al) * D, ay = Q.y - cy + sin(al) * D; g.globalAlpha = .34; g.drawImage(cdSoft('6,4,16'), ax - 24, ay - 10, 48, 28); g.globalAlpha = 1; g.save(); g.translate(ax, ay - h); g.rotate(lado * (w * T * 1.6 + .5)); const k = L * (1 + h * .004); g.drawImage(arma, -k / 2, -k / 2, k, k); g.restore();
    }
    g.save(); g.translate(x, y - alto - bote); g.rotate(giro); const k = L * (1 + alto * .006); g.imageSmoothingQuality = 'high'; g.drawImage(hoja, -k / 2, -k / 2, k, k); if (luz > 0) { const b = blanca(); g.globalAlpha = luz; g.drawImage(b, -k / 2, -k / 2, k, k); } g.restore();
    if (t > .8) {
      const s = sat((t - .8) / .3); for (let i = 0; i < 4; i++) { const a = t * 2.8 + i * T / 4; estrella(x + cos(a) * r * 1.15, y - r * .9 + sin(a) * r * .34, 7 * s * (.8 + .25 * sin(a)), t * 3 + i); }
      const q = t - 1.05; if (q > 0 && q < 2.6) alma(Q, x + sin(q * 3) * 9, y - 14 - q * 46, sat(q * 4) * (1 - sat((q - 1.7) / .9)), r);
    }
    g.restore();
  }
  let bl = null; const blanca = () => { if (bl && bl.de === hoja) return bl; const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.drawImage(hoja, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(0, 0, N, N); c.de = hoja; return bl = c; };
  function estrella(x, y, r, a) { const g = ctx; g.beginPath(); for (let i = 0; i < 10; i++) { const q = a + i * PI / 5, s = i % 2 ? r * .45 : r; g.lineTo(x + cos(q) * s, y + sin(q) * s); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#17121d'; g.stroke(); g.fillStyle = '#ffd84a'; g.fill(); }
  function alma(Q, x, y, al, r) {   // fantasmita de su color, con aro y cola que ondea
    const g = ctx, t = performance.now() / 1000, w = r * .62, c = Emblemas.tono(Q.c); g.save(); g.globalAlpha = al * .92; g.translate(x, y); g.beginPath(); g.moveTo(-w, w * .9); g.bezierCurveTo(-w * 1.1, -w * 1.5, w * 1.1, -w * 1.5, w, w * .9); for (let i = 0; i < 4; i++) { const X = w - (i + 1) * w / 2; g.quadraticCurveTo(X + w / 4, w * (.9 + (i % 2 ? -.3 : .5)) + sin(t * 7 + i) * 2, X, w * .9 + sin(t * 7 + i * 1.7) * 2); } g.closePath();
    g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = '#17121d'; g.stroke(); g.fillStyle = '#f4f8ff'; g.fill(); g.save(); g.clip(); g.fillStyle = `rgba(${c},.55)`; g.beginPath(); g.ellipse(w * .75, w * .5, w * .8, w * 1.6, .3, 0, T); g.fill(); g.restore(); g.fillStyle = '#17121d'; for (const s of [-1, 1]) { g.lineWidth = 2; g.beginPath(); g.moveTo(s * w * .5, -w * .25); g.lineTo(s * w * .2, 0); g.moveTo(s * w * .5, 0); g.lineTo(s * w * .2, -w * .25); g.stroke(); } g.beginPath(); g.ellipse(0, w * .3, w * .13, w * .17, 0, 0, T); g.fill();
    g.beginPath(); g.ellipse(0, -w * 1.35, w * .55, w * .19, 0, 0, T); g.lineWidth = 5.5; g.stroke(); g.lineWidth = 2.6; g.strokeStyle = '#ffd84a'; g.stroke(); g.restore();
  }
  function paso(dt) {   // los que estaban cerca se arriman, hacen corro y lo celebran a saltitos
    if (!cayo) return; const [X, Y] = sitio(me), t = seg(); if (t < .5) return; const L = enemies.filter(e => !e.dead && !e.dummy && e.type !== 'jefe' && e.type !== 'pieza' && hypot(e.x - X, e.y - Y) < 480).slice(0, 36);
    L.forEach((e, i) => {
      if (e.stun > 0 || e.frozen > 0) return; const d = hypot(e.x - X, e.y - Y) || 1, D = 96 + e.r + (i * 37 % 46) + 34 * floor(i / 12), f = d - D; e.wob += dt * 8;
      if (Math.abs(f) > 4) { const v = max(-90 * dt, min(80 * dt, f)); e.x -= (e.x - X) / d * v; e.y -= (e.y - Y) / d * v; e._br = 0; } else e._br = Math.abs(sin(t * (6 + i % 4 * .7) + i * 1.9)) * (7 + i % 3 * 3);
      for (let j = 0; j < i; j++) { const o = L[j], dx = e.x - o.x, dy = e.y - o.y, q = hypot(dx, dy) || 1, m = (e.r + o.r) * 1.15 - q; if (m > 0) { const k = min(m, 70 * dt) / q; e.x += dx * k; e.y += dy * k; } }
    });
  }
  // cámara: [zoom, x, y] en unidades de pantalla. Una sacudida con el golpe y, en ese mismo medio segundo, lo justo para que luego el panel no tape al personaje; después, quieta del todo
  let c0 = null, bx = 0, by = 0;
  const hueco = () => { const w = innerWidth, h = innerHeight; return w > h * 1.15 ? [(w - max(w * .035, 18) - (h <= 520 ? min(480, w * .55) : min(500, w * .47))) / ZOOM - 105, 1e9] : [1e9, VH * .19]; };
  function camara(cx, cy) {
    if (!viva()) return null; if (c0 !== g0) { c0 = g0; bx = cam.x; by = cam.y; } const t = seg(), a = S((t - .06) / .56), z = 1 + .16 * a * Rescate.foco(), [X, Y] = sitio(me), [mx, my] = hueco();
    cam.x = bx + min(max(0, X - bx - mx) * a, max(0, WORLD.w - VW - bx)); cam.y = by + min(max(0, Y - by - my) * a, max(0, WORLD.h - VH - by)); const px = max(0, min(VW, X - cam.x)), py = max(0, min(VH, Y - cam.y)); if (t > .55) game.shake = 0;
    return [z, px - px * z, py - py * z];
  }
  // para el rescate: dónde ha quedado, con qué giro y dónde está su arma
  function pose(Q) { const [x, y] = sitio(Q); if (!cayo) return [x, y, 0, null]; const l = cos(an) < 0 ? -1 : 1, al = an + PI * .5 * l, D = 62 + Q.c.r * VIS_SCALE; return [x, y, l * (T + .42 + PI), [Q.x + cos(al) * D, Q.y + sin(al) * D, l * (T * 1.6 + .5)]]; }
  const mezc = (a, b, u) => a + (b - a) * u;
  function aire(cx, cy) {   // se cierra un círculo de luz sobre él
    if (!viva()) return; const t = seg(), k = S((t - .15) / 1.1) * Rescate.foco(), [X, Y] = sitio(me), x = X - cx, y = Y - cy, D = hypot(VW, VH), R = mezc(D, 210, sal((t - .15) / 1.2)), g = ctx, c = Emblemas.tono(me.c); g.save();
    if (OPT.fx !== 'bajo') { g.globalCompositeOperation = 'saturation'; g.globalAlpha = .7 * k; g.fillStyle = '#808080'; g.beginPath(); g.rect(-D, -D, D * 3, D * 3); g.arc(x, y, R, 0, T, true); g.fill(); g.globalCompositeOperation = 'source-over'; }
    for (const [q, al] of [[1, .42], [1.34, .4], [1.8, .4]]) { g.globalAlpha = al * k; g.fillStyle = '#0b0818'; g.beginPath(); g.rect(-D, -D, D * 3, D * 3); g.arc(x, y, R * q, 0, T, true); g.fill(); }
    g.globalAlpha = k * .8; g.strokeStyle = `rgb(${c})`; g.lineWidth = 3; g.setLineDash([26, 14]); g.lineDashOffset = -performance.now() / 60; aro(g, x, y, R); g.setLineDash([]);
    if (cayo && t < .4) { g.globalAlpha = .55 * (1 - t / .4); g.fillStyle = '#e02638'; g.fillRect(-D, -D, D * 3, D * 3); }
    if (!Rescate.colgado()) { for (const o of otros) { const X = o.x - cx, Y = o.y - cy; g.globalAlpha = .45; g.drawImage(cdSoft('6,4,16'), X - o.r * 1.9, Y - o.r * 1.2 + 6, o.r * 3.8, o.r * 3); g.globalAlpha = 1; g.save(); g.translate(X, Y); g.rotate(o.rota); g.drawImage(o.img, -o.KH / 2, -o.KH / 2, o.KH, o.KH); if (o.arma) g.drawImage(o.arma, -o.KH / 2, -o.KH / 2, o.KH, o.KH); g.restore(); } if (cayo) cuerpo(me, cx, cy); }
    g.restore();
  }
  // ------------------------------------------------------------------ panel de resultados
  const $e = (t, c, h) => { const e = document.createElement(t); e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
  function cuenta(el, v, f, ms, ini) { const a = performance.now() + ini; (function p() { if (!el.isConnected) return; const u = sat((performance.now() - a) / ms); el.textContent = f(v * (1 - (1 - u) ** 3)); if (u < 1) requestAnimationFrame(p); })(); }
  const num = n => Math.round(n).toLocaleString('es-ES');
  function panelFinal(d) {   // d: lo que ha calculado showGameOver
    if (!viva()) rinde(); const O = $('over'), c = P.c, col = `rgb(${Emblemas.tono(c)})`; O.style.setProperty('--pc', col); O.style.setProperty('--cx', Math.round(min(.5, hueco()[0] / VW) * 100) + '%'); O.classList.toggle('rinde', !!d.quit); const F = $e('div', 'fin'); F.id = 'fin';
    const quien = !d.quit && me.golpe && me.golpe.t > game.t - 4 ? me.golpe.n : '';
    F.innerHTML = `<div class="finq"><b>${c.name}</b><span>${d.modo} · ${d.mapa}</span></div><div class="finc"><i class="hueco"></i>${quien ? `<p class="fint">Te ha derribado: <b>${quien}</b></p>` : ''}${d.sig ? `<p class="fint">Siguiente mapa: <b>${d.sig}</b></p>` : ''}
      <div class="fintime"><div><small>HAS AGUANTADO</small><strong></strong></div><div class="finrec${d.record ? ' si' : ''}"></div></div>
      <div class="fing"></div><div class="finm">${Mejoras.html('moneda', '#ffcf4a', false)}<b></b><small>monedas · tienes ${num(d.total)}${d.dif ? ' · dificultad ' + d.dif : ''}</small></div><div class="finu">${d.mejoras}</div><details><summary>Más datos</summary><div class="finl">${d.mas.map(r => `<div>${r[0]}<b>${r[1]}</b></div>`).join('')}</div></details></div>`;
    { const p = d.quit ? null : Pistas.final(me); if (p) F.querySelector('.finm').before(p); } O.prepend(F); F.querySelector('.finc').append(O.querySelector('.btns')); $('overTitle').textContent = d.quit ? 'Te has retirado' : 'Has caído'; F.querySelector('.hueco').replaceWith($('overTitle')); $('recordText').textContent = d.record ? '¡Nuevo récord!' : 'Récord ' + d.mejor; F.querySelector('.finrec').append($('recordText')); cuenta(F.querySelector('.fintime strong'), d.t, fmtTime, 900, 350);
    const G = F.querySelector('.fing'); d.grandes.forEach(([n, v, k], i) => { const q = $e('div', 'find', `${Mejoras.html(k[0], k[1], false)}<b></b><small>${n}</small>`); q.style.animationDelay = .3 + i * .09 + 's'; G.append(q); cuenta(q.querySelector('b'), v, num, 700, 420 + i * 90); });
    cuenta(F.querySelector('.finm b'), d.ganas, v => (v < 0 ? '−' : '+') + num(Math.abs(v)), 900, 800); if (!d.quit) sfx('finpanel');
  }
  function guarda() { const O = $('over'), b = O.querySelector('#fin .btns'); if (b) { O.prepend($('overTitle'), $('recordText')); O.append(b); } $('fin')?.remove(); }   // el invitado del online usa el panel sencillo de siempre
  Object.assign(SFX_EXTRA, {
    caida: a => { noiseBurst(a, .16, .16, 'lowpass', 900); tone(a, 'sine', 190, 42, .5, .2); tone(a, 'triangle', 700, 90, .42, .06, .1); noiseBurst(a, .22, .12, 'lowpass', 500, .6); tone(a, 'sine', 96, 40, .3, .16, .6); [392, 330, 262, 196].forEach((f, i) => tone(a, 'triangle', f, f * .985, .42, .05, .95 + i * .17)); },
    finpanel: a => { noiseBurst(a, .2, .04, 'bandpass', 1500); [262, 330, 392, 523].forEach((f, i) => tone(a, 'triangle', f, f, .3, .035, .3 + i * .09)); },
  });
  return { empieza, rinde, viva, camara, paso, aire, suelta, panelFinal, guarda, DUR, get cayo() { return cayo && viva(); }, get hojas() { return [hoja, arma]; }, prepara: hojas, pose, grupo, tumba, get otros() { return otros; }, get lado() { return N / Z; } };
})();
