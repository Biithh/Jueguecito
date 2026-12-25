'use strict';
// =============================================================== jugar con amigos: levantar al que cae y marcar cosas (26-12-2026, beta)
// Las reglas las lleva el anfitrión (paso). Al invitado le llegan Q.lev / Q.levN con el resto del jugador y las marcas en la instantánea (mk).
//   Levantar: quédate dentro del círculo del caído; en 2,6 s se levanta con media vida y empuja a los que lo rodean. Si te vas, el aro se vacía despacio.
//             Si nadie llega, vuelve solo a los 10 s, como siempre.
//   Marcar:   T o el botón central del ratón (en móvil, el botón y luego tocar el sitio). Reconoce jefe, enemigo, objeto, grieta, portal, aliado y compañero caído.
const Compa = (() => {
  const { sin, cos, PI, min, max, hypot, atan2, floor } = Math, T = PI * 2, { luz, sombra } = Nuevas, { S, sal, sat, flecha, rgb, claro } = EventosVista;
  const RADIO = 82, TARDA = 2.6, COL = ['#ffd23a', '#3fb6ff', '#ff6fb5', '#7be35a'], colorDe = Q => COL[(Q.idx | 0) % 4], juntos = () => players.length > 1 && !game.vs, N = 'rgba(10,8,22,.92)';
  const F = '"Segoe UI", system-ui, sans-serif', texto = (g, s, x, y, px, c, w = 800, al = 'center') => { g.font = `${w} ${px}px ${F}`; g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = px * .28; g.strokeStyle = 'rgba(8,6,18,.88)'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); };

  // ------------------------------------------------------------------ levantar: reglas (solo el anfitrión)
  const ayuda = Q => players.filter(o => o !== Q && !o.dead && !(o.vi > 0) && !(o.cae > 0) && !(o.baja > 0) && hypot(o.x - Q.x, o.y - Q.y) < RADIO + 6);
  function cae(Q) { Q.lev = 0; Q.levN = 0; Q.caT = game.t; Q.caA = Q.angle; pushOutSolids(Q); Q.x = min(max(Q.x, 40), WORLD.w - 40); Q.y = min(max(Q.y, 40), WORLD.h - 40); }
  function levanta(Q, o) {
    Q.dead = false; Q.hp = max(1, Math.round(Q.maxHp * .5)); Q.lev = 0; Q.levN = 0; Q.hurtCd = 1.6; Q.shield = max(Q.shield, 2.2); Q.alz = .55; if (Q.c.id === 'pilota' && !Q.mechOn) Q.r = 13; pushOutSolids(Q);
    for (const e of enemies) { const d = hypot(e.x - Q.x, e.y - Q.y); if (!e.dead && d < 175 + e.r) { stun(e, .9); if (e.type !== 'jefe' && e.type !== 'pieza' && d > 1) { const f = 70 * (1 - d / 260); e.x += (e.x - Q.x) / d * f; e.y += (e.y - Q.y) / d * f; } } }
    ebullets = ebullets.filter(b => hypot(b.x - Q.x, b.y - Q.y) > 190);
    withPlayer(Q, () => { Nuevas.zona('coalza', Q.x, Q.y, 175, .8, {}); addText(Q.x, Q.y - 46, '¡Arriba!', colorDe(o), 20, true, 1.1); game.shake = max(game.shake, 6); sfx('coarriba'); });
  }
  function paso(dt) {
    for (const Q of players) {
      if (Q.alz > 0) Q.alz = max(0, Q.alz - dt); if (!Q.dead || !juntos()) { if (Q.lev) Q.lev = Q.levN = 0; continue; }
      const L = game.lobby || Jefes.quieto() ? [] : ayuda(Q), a = Q.lev || 0; Q.levN = L.length; if (L.length) { Q.lev = min(1, a + dt / TARDA * (1 + .6 * (L.length - 1))); if (floor(Q.lev * 5) > floor(a * 5) && Q.lev < 1) withPlayer(Q, () => sfx('colat' + min(4, floor(Q.lev * 5)))); if (Q.lev >= 1) levanta(Q, L[0]); } else if (a) Q.lev = max(0, a - dt * .22);
    }
    if (!game.mk) game.mk = [];
    for (const m of game.mk) { m.t += dt; if (m.e) { if (m.e.dead || !enemies.includes(m.e)) { if (!m.fin) { m.fin = 1; m.t = m.L - .45; } } else { m.x = m.e.x; m.y = m.e.y; } } if (m.it && !items.includes(m.it) && !m.fin) { m.fin = 1; m.t = max(m.t, m.L - .3); } if (m.q) { const q = players.find(p => p.idx === m.q - 1); if (!q || !q.dead) m.t = max(m.t, m.L - .3); else { m.x = q.x; m.y = q.y; } } }
    game.mk = game.mk.filter(m => m.t < m.L);
  }

  // ------------------------------------------------------------------ marcar: qué hay debajo del cursor
  const K = { enemigo: 'Enemigo', elite: 'Peligroso', jefe: 'Jefe', cofre: 'Cofre', objeto: 'Objeto', aliado: 'Aliado', grieta: 'Grieta', portal: 'Portal', caido: '¡Levantadlo!', sitio: 'Aquí' };
  function que(x, y) {
    let b = null, bd = 1e9; const mira = (o, r, d) => { const q = hypot(o.x - x, o.y - y) - r; if (q < 30 && q < bd) { bd = q; b = d; } };
    for (const Q of players) if (Q.dead) mira(Q, 40, { k: 'caido', x: Q.x, y: Q.y, q: Q.idx + 1, r: 40, L: 9 });
    for (const e of enemies) if (!e.dead && !e.dummy && !e.vsQ && !(e.charm > 0)) { const J = e.type === 'jefe'; mira(e, e.r + (J ? 30 : 0), { k: J ? 'jefe' : e.elite || e.cap ? 'elite' : 'enemigo', x: e.x, y: e.y, e, r: e.r, L: 9 }); }
    for (const it of items) mira(it, 16, { k: it.key === 'cofre' ? 'cofre' : 'objeto', x: it.x, y: it.y, it, n: ITEMS[it.key].name, i: it.key, r: 18, L: 9 });
    if (game.portal) mira(game.portal, 60, { k: 'portal', x: game.portal.x, y: game.portal.y, r: 60, L: 9 });
    if (game.inv && !game.inv.f) mira(game.inv, 60, { k: 'grieta', x: game.inv.x, y: game.inv.y, r: 60, L: 9 });
    if (game.res && !game.res.f) mira(game.res, 50, { k: 'aliado', x: game.res.x, y: game.res.y, r: 46, L: 9 });
    return b || { k: 'sitio', x, y, r: 26, L: 7 };
  }
  let num = 0;
  function pon(Q, x, y) {   // en el anfitrión, con el jugador que marca; una marca por persona
    if (!game || !(x > -200 && y > -200 && x < WORLD.w + 200 && y < WORLD.h + 200) || game.t - (Q._mkT ?? -9) < .35) return; Q._mkT = game.t; if (!game.mk) game.mk = [];
    const m = Object.assign(que(x, y), { t: 0, n0: ++num, o: Q.idx }); game.mk = game.mk.filter(q => q.o !== Q.idx || q.fin); game.mk.push(m);
    withPlayer(Q, () => sfx(m.k === 'jefe' || m.k === 'elite' || m.k === 'enemigo' ? 'comarcae' : m.k === 'caido' ? 'comarcac' : m.k === 'sitio' ? 'comarca' : 'comarcao'));
  }
  const manda = () => game.mk && game.mk.length ? game.mk.map(m => [m.n0, m.o, m.k, Math.round(m.x), Math.round(m.y), Math.round(m.r), +m.t.toFixed(2), m.L, m.i || '', m.fin ? 1 : 0]) : null;
  function red(L) { const v = game.mk || []; game.mk = (L || []).map(a => { const m = v.find(q => q.n0 === a[0]), t = m && Math.abs(m.t - a[6]) < .35 && !a[9] ? m.t : a[6]; return { n0: a[0], o: a[1], k: a[2], x: m ? m.x + (a[3] - m.x) * .4 : a[3], y: m ? m.y + (a[4] - m.y) * .4 : a[4], r: a[5], t, L: a[7], i: a[8], n: a[8] ? ITEMS[a[8]].name : '', fin: a[9] }; }); }
  function marca(sx, sy) { if (!me || !game || game.vs || !(state === 'playing' || state === 'netguest') || game.waiting || lobbyPanel || Jefes.cine()) return; const x = sx + cam.x, y = sy + cam.y; if (state === 'netguest') guestEv('mk', { x: Math.round(x), y: Math.round(y) }); else pon(me, x, y); }

  // teclas: T o la rueda del ratón pulsada. En móvil, el botón deja el dedo «cargado» y el siguiente toque pone la marca
  let dedo = 0; const boton = () => $('tbMark');
  addEventListener('keydown', e => { if (e.code !== 'KeyT' || e.repeat || !me || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || (typeof tuto !== 'undefined' && tuto && game.lobby)) return; if (MOBILE) { dedo = dedo > performance.now() ? 0 : performance.now() + 5000; boton()?.classList.toggle('listo', !!dedo); return; } marca(mouse.rx, mouse.ry); });
  cv.addEventListener('mousedown', e => { if (e.button === 1) { e.preventDefault(); marca(e.clientX / ZOOM, e.clientY / ZOOM); } });
  cv.addEventListener('touchstart', e => { if (dedo < performance.now()) return; dedo = 0; boton()?.classList.remove('listo'); const t = e.changedTouches[0]; e.preventDefault(); e.stopImmediatePropagation(); marca(t.clientX / ZOOM, t.clientY / ZOOM); }, { passive: false, capture: true });
  function movil() { const b = boton(); if (!b) return; b.classList.toggle('off', !juntos()); if (dedo && dedo < performance.now()) { dedo = 0; b.classList.remove('listo'); } }

  // ------------------------------------------------------------------ iconos de las marcas (dibujados una vez cada uno)
  const I = {
    enemigo(g) { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.rotate(PI / 4); g.beginPath(); g.moveTo(0, -11.5); g.lineTo(2.3, -8.5); g.lineTo(2.3, 3); g.lineTo(-2.3, 3); g.lineTo(-2.3, -8.5); g.closePath(); g.fill(); g.stroke(); g.fillRect(-4.6, 3, 9.2, 2.6); g.fillRect(-1.5, 5, 3, 5.4); g.restore(); } },
    calavera(g) { g.beginPath(); g.moveTo(-9, -1); g.bezierCurveTo(-10, -13, 10, -13, 9, -1); g.quadraticCurveTo(9, 3, 5.4, 4.4); g.lineTo(5, 9); g.lineTo(-5, 9); g.lineTo(-5.4, 4.4); g.quadraticCurveTo(-9, 3, -9, -1); g.fill(); g.stroke(); g.fillStyle = N; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 3.9, -1.2, 2.7, 3, s * .3, 0, T); g.fill(); } g.beginPath(); g.moveTo(0, 2); g.lineTo(1.6, 4.8); g.lineTo(-1.6, 4.8); g.fill(); for (const x of [-2, 0, 2]) g.fillRect(x - .45, 6, .9, 3); },
    sitio(g) { g.beginPath(); g.moveTo(-6.4, 10.5); g.lineTo(-6.4, -10.5); g.lineTo(-3.6, -10.5); g.lineTo(-3.6, 10.5); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-3.6, -9.8); g.quadraticCurveTo(2, -12.6, 8.8, -8); g.lineTo(5.6, -3.8); g.lineTo(8.8, .6); g.quadraticCurveTo(2, -3, -3.6, .6); g.closePath(); g.fill(); g.stroke(); },
    caido(g) { g.beginPath(); for (const [x, y] of [[-3.4, 10], [-3.4, 1], [-9, 1], [0, -10.5], [9, 1], [3.4, 1], [3.4, 10]]) g.lineTo(x, y); g.closePath(); g.fill(); g.stroke(); },
    portal(g) { g.lineWidth = 3.4; g.strokeStyle = '#fff'; g.lineCap = 'round'; for (const [r, a] of [[9, 0], [4.6, 2.4]]) { g.beginPath(); g.arc(0, 0, r, a, a + 4.4); g.stroke(); } },
    grieta(g) { g.beginPath(); for (const [x, y] of [[2, -11.5], [6, -4], [2.6, -1.6], [6.6, 4], [-2.4, 11.5], [-6, 4.4], [-1.8, 1.6], [-6.4, -4]]) g.lineTo(x, y); g.closePath(); g.fill(); g.stroke(); },
    aliado(g) { g.beginPath(); g.moveTo(0, 10); g.bezierCurveTo(-15, -1, -8, -12, 0, -5.4); g.bezierCurveTo(8, -12, 15, -1, 0, 10); g.fill(); g.stroke(); }
  };
  const chapas = {}; function chapa(k, i, c) {   // la chapa con su icono, en un lienzo de 96
    const id = k + (i || '') + c; if (chapas[id]) return chapas[id]; const w = chapas[id] = document.createElement('canvas'), g = w.getContext('2d'); w.width = 96; w.height = 116; g.scale(2, 2); g.translate(24, 24); g.lineJoin = 'round';
    const gota = r => { g.beginPath(); g.arc(0, 0, r, PI * .72, PI * .28); g.lineTo(0, r + 9.5); g.closePath(); }; gota(20.5); g.fillStyle = N; g.fill(); gota(17.6); const q = g.createLinearGradient(0, -18, 0, 24); q.addColorStop(0, `rgb(${claro(rgb(c), .38)})`); q.addColorStop(.5, c); q.addColorStop(1, Pulido.mix(c, '#0a0816', .35)); g.fillStyle = q; g.fill(); g.beginPath(); g.arc(0, 0, 14, 0, T); g.fillStyle = 'rgba(12,10,26,.86)'; g.fill(); g.beginPath(); g.arc(0, 0, 16, PI * 1.08, PI * 1.62); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.8; g.lineCap = 'round'; g.stroke();
    g.fillStyle = '#fff'; g.strokeStyle = N; g.lineWidth = 1.2; g.scale(.86, .86); const f = k === 'jefe' || k === 'elite' ? 'calavera' : k; if (I[f]) I[f](g); else { const C = ctx; ctx = g; try { drawItemIcon(i || 'cofre', 0, 0, 9.5); } finally { ctx = C; } } return w;
  }

  // ------------------------------------------------------------------ dibujo a ras de suelo
  const aro = (g, r, a0, a1, w, c) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, r, a0, a1); g.stroke(); };
  function suelo(cx, cy) {
    if (!game || !me) return; const g = ctx, t = game.t;
    for (const m of game.mk || []) {   // el aro de la marca: cuatro tramos que giran y se cierran sobre lo marcado
      const Q = players.find(q => q.idx === m.o), c = COL[m.o % 4], x = m.x - cx, y = m.y - cy, e = sal(m.t / .35), f = sat((m.L - m.t) / .4), r = (m.r + 13) * (m.fin ? 1 + .5 * (1 - f) : 1) * (1.9 - .9 * e); if (x < -200 || y < -200 || x > VW + 200 || y > VH + 200) continue;
      g.save(); g.translate(x, y); g.globalAlpha = e * f; g.lineCap = 'round'; luz(0, 0, r * 1.5, rgb(c), .26); if (m.t < .7) { const u = m.t / .7; g.globalAlpha = (1 - u) * f; aro(g, r + 70 * sal(u), 0, T, 5 * (1 - u) + .5, c); g.globalAlpha = e * f; } g.rotate(t * 1.1 + 3 * (1 - e)); for (let i = 0; i < 4; i++) { const a = i * PI / 2; aro(g, r, a + .24, a + PI / 2 - .24, 6.4, N); aro(g, r, a + .26, a + PI / 2 - .26, 3.4, c); g.save(); g.rotate(a); g.translate(r + 3 + 3 * sin(t * 5), 0); g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, -5.6); g.lineTo(6, 5.6); g.closePath(); g.lineWidth = 2.4; g.strokeStyle = N; g.stroke(); g.fillStyle = c; g.fill(); g.restore(); } g.restore();
    }
    if (!juntos()) return;
    for (const Q of players) { if (!Q.dead) continue; const x = Q.x - cx, y = Q.y - cy; if (x < -160 || y < -160 || x > VW + 160 || y > VH + 160) continue; caido(g, Q, x, y, t); }
  }
  function caido(g, Q, x, y, t) {
    const c = colorDe(Q), v = Q.lev || 0, con = Q.levN > 0, e = sal((t - (Q.caT ?? t - 9)) / .45), lat = .5 + .5 * sin(t * (con ? 9 : 4)), R = RADIO * (.3 + .7 * e);
    g.save(); g.translate(x, y); g.lineCap = 'round'; g.globalAlpha = e;
    const q = g.createRadialGradient(0, 0, R * .3, 0, 0, R); q.addColorStop(0, `rgba(${rgb(c)},0)`); q.addColorStop(1, `rgba(${rgb(c)},${con ? .34 : .14 + .1 * lat})`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, T); g.fill();
    g.save(); g.rotate(t * (con ? 1.4 : .25)); for (let i = 0; i < 16; i++) aro(g, R, i * T / 16 + .06, i * T / 16 + .26, 3, `rgba(${rgb(c)},.85)`); g.restore();
    g.restore();
  }
  function cuerpos(cx, cy) { if (!game || !me || !juntos()) return; for (const Q of players) { if (!Q.dead) continue; const x = Q.x - cx, y = Q.y - cy; if (x > -160 && y > -160 && x < VW + 160 && y < VH + 160) cuerpo(ctx, Q, x, y, game.t); } }
  function cuerpo(g, Q, x, y, t) {
    const c = colorDe(Q), v = Q.lev || 0, con = Q.levN > 0, e = sal((t - (Q.caT ?? t - 9)) / .45), R = RADIO * (.3 + .7 * e); g.save(); g.translate(x, y); g.lineCap = 'round'; g.globalAlpha = e;
    if (v > 0) { aro(g, R - 9, 0, T, 9, 'rgba(10,8,22,.62)'); aro(g, R - 9, -PI / 2, -PI / 2 + T * v, 6, c); aro(g, R - 9, -PI / 2, -PI / 2 + T * v, 2, '#fff'); const a = -PI / 2 + T * v; luz(cos(a) * (R - 9), sin(a) * (R - 9), 18, claro(rgb(c), .5), 1); }
    if (con) for (const o of ayuda(Q)) {   // la ayuda llega en chispas desde cada compañero
      const dx = o.x - Q.x, dy = o.y - Q.y, d = hypot(dx, dy) || 1, k = rgb(colorDe(o)); for (let i = 0; i < 7; i++) { const u = (t * 1.5 + i / 7) % 1, s = sin(u * PI) * 13 * (i % 2 ? 1 : -1), X = dx * (1 - u) - dy / d * s, Y = dy * (1 - u) + dx / d * s; luz(X, Y, 11, k, .9 * sin(u * PI)); g.fillStyle = '#fff'; g.globalAlpha = sin(u * PI); g.beginPath(); g.arc(X, Y, 2.3, 0, T); g.fill(); } g.globalAlpha = 1;
    }
    // el cuerpo, tendido de lado; según lo levantan se va incorporando
    const ti = 1 - S(v) * .55, A = (Q.caA ?? 0); sombra(0, 9, 27, 17, .5); g.save(); if ('filter' in g && OPT.fx !== 'bajo') g.filter = `saturate(${.45 + .55 * v}) brightness(${.78 + .22 * v})`; g.rotate((A > -PI / 2 && A < PI / 2 ? 1 : -1) * PI / 2 * ti * e); drawAvatar(Q.c, 0, 0, PI / 2, { t: 0, pl: undefined, scale: 1, skin: Q.skin }); g.filter = 'none'; g.restore();
    for (let i = 0; i < 3; i++) { const a = t * 2.6 + i * T / 3, X = cos(a) * 21, Y = -27 + sin(a) * 6.5; g.save(); g.translate(X, Y); g.rotate(t * 3 + i); g.scale(.85 + .25 * sin(a), .85 + .25 * sin(a)); g.beginPath(); for (let j = 0; j < 10; j++) g.lineTo(cos(j * PI / 5) * (j % 2 ? 3 : 7.2), sin(j * PI / 5) * (j % 2 ? 3 : 7.2)); g.closePath(); g.lineWidth = 2; g.strokeStyle = N; g.stroke(); g.fillStyle = '#ffe27a'; g.fill(); g.restore(); }
    g.restore();
  }

  // ------------------------------------------------------------------ por encima de todo
  function aire(cx, cy) {
    if (!game || !me) return; const g = ctx, t = game.t;
    if (juntos()) for (const Q of players) {
      if (!Q.dead) continue; const c = colorDe(Q), x = Q.x - cx, y = Q.y - cy, s = max(0, Math.ceil(Q.respawnT)), yo = Q === me, cerca = !yo && !me.dead && hypot(me.x - Q.x, me.y - Q.y) < 260;
      if (!yo) flecha(Q.x, Q.y, rgb(c), (h, r) => drawAvatar(Q.c, 0, 2, PI / 2, { t: 0, scale: .8 * 18 / (Q.c.r || 16) }));
      g.save(); texto(g, Q.levN > 0 ? `Levantando… ${floor(Q.lev * 100)} %` : cerca ? 'Quédate aquí para levantarlo' : yo ? '' : `${playerName(Q)} ha caído · ${s}`, x, y + RADIO + 17, 14, Q.levN > 0 ? '#fff' : `rgb(${claro(rgb(c), .45)})`); g.restore();
    }
    for (const m of game.mk || []) {
      const c = COL[m.o % 4], q = players.find(p => p.idx === m.o), mia = m.o === me.idx, x = m.x - cx, e = m.t / .3, f = sat((m.L - m.t) / .3), alto = 1 - sat(e), bota = e < 1 ? 0 : 7 * Math.abs(sin(min(1, (m.t - .3) / .45) * PI)) * (1 - sat((m.t - .3) / .9)), y = m.y - cy - m.r - 14 - 130 * alto * alto - bota - 2.4 * sin(t * 3.4);
      if (!mia || hypot(m.x - me.x, m.y - me.y) > 700) flecha(m.x, m.y, rgb(c), (h, r) => { h.drawImage(chapa(m.k, m.i, c), 13, 13, 70, 70, -r, -r, r * 2, r * 2); });
      if (x < -80 || x > VW + 80 || y < -60 || y > VH + 120) continue;
      g.save(); g.globalAlpha = f * sat(e * 2); const k = m.fin ? 1 + .4 * (1 - f) : 1; g.translate(x, y); g.scale(k, k); g.drawImage(chapa(m.k, m.i, c), -24, -53, 48, 58); texto(g, m.fin && m.k !== 'cofre' && m.k !== 'objeto' ? '¡Hecho!' : m.n || K[m.k], 0, -64, 14, '#fff'); if (q && !mia) texto(g, playerName(q), 0, -80, 11.5, `rgb(${claro(rgb(c), .4)})`, 700); g.restore();
    }
    if (me.dead && juntos()) tuCaida(g, t);
    if (dedo > performance.now()) { g.save(); texto(g, 'Toca lo que quieras marcar', VW / 2, VH * .22, 18, COL[me.idx % 4]); g.restore(); }
  }
  function tuCaida(g, t) {   // el que está en el suelo: cuánto falta y quién viene
    const v = me.lev || 0, con = me.levN > 0, c = colorDe(me), Y = VH * .3, e = sal((t - (me.caT ?? t - 9)) / .4), W = 300; g.save(); g.globalAlpha = e; const G = g.createLinearGradient(VW / 2 - 280, 0, VW / 2 + 280, 0); for (const [p, a] of [[0, 0], [.25, .82], [.75, .82], [1, 0]]) G.addColorStop(p, `rgba(9,7,20,${a})`); g.fillStyle = G; g.fillRect(VW / 2 - 280, Y - 32, 560, 92);
    texto(g, con ? '¡Te están levantando!' : 'Has caído', VW / 2, Y - 6, 30, con ? '#fff' : '#ffb0a8', 900); const f = con || v > .02 ? v : 1 - sat(me.respawnT / 10); g.fillStyle = N; g.beginPath(); g.roundRect(VW / 2 - W / 2 - 3, Y + 17, W + 6, 14, 7); g.fill(); g.fillStyle = con || v > .02 ? c : '#8b93b4'; if (f > .02) { g.beginPath(); g.roundRect(VW / 2 - W / 2, Y + 20, max(8, W * f), 8, 4); g.fill(); } const o = players.filter(q => q !== me && !q.dead).sort((a, b) => hypot(a.x - me.x, a.y - me.y) - hypot(b.x - me.x, b.y - me.y))[0], s = max(1, Math.ceil(me.respawnT));
    texto(g, con ? 'Aguanta' : o ? `Un compañero puede levantarte · vuelves solo en ${s} s` : `Vuelves en ${s} s`, VW / 2, Y + 46, 14, '#c9d2ea', 700); g.restore();
  }
  Nuevas.V.coalza = { s(z, t, f) { const g = ctx, c = '#fff3c4', q = 1 - f; luz(0, 0, 230 * sal(f * 1.4), '255,214,110', .8 * q); Nuevas.grietas(90 * sal(f * 3), z.seed, q, '#ffe08a', q); }, a(z, t, f) { const g = ctx, q = 1 - f; Luces.onda(0, 0, z.r * sal(f * 1.25), 22 * q + 1, '#ffd66e', q); Luces.onda(0, 0, z.r * .72 * sal(f * 1.6), 9 * q + 1, '#ffffff', q); for (let i = 0; i < (Nuevas.pocos() ? 8 : 16); i++) { const a = i * T / 16 + z.seed, d = 24 + 120 * sal(f * (.7 + .5 * srnd(i, 5))), h = 70 * f * (1 + srnd(i, 9)); Nuevas.cinta([cos(a) * d, sin(a) * d - h * .5, cos(a) * (d - 10), sin(a) * (d - 10) - h * .3, cos(a) * (d - 22), sin(a) * (d - 22) - h * .1], u => 6 * q * (1 - u), i % 3 ? '#ffd66e' : '#fff'); } } };
  function datos(m) { return m.dead ? (m.levN > 0 ? `Levantándolo · ${floor(m.lev * 100)} %` : `Ha caído · ${max(1, Math.ceil(m.respawnT))} s`) : ''; }

  const X = SFX_EXTRA, bip = (a, L, v = .1, ty = 'triangle', d = .085) => L.forEach((f, i) => { tone(a, ty, f, f, d * 2.1, v, i * d, 0, .004); tone(a, 'sine', f * 2, f * 2, d * 1.6, v * .3, i * d, 0, .004); });
  X.comarca = a => bip(a, [660, 990]); X.comarcao = a => bip(a, [784, 988, 1318], .09); X.comarcae = a => { bip(a, [523, 392], .12, 'square', .1); noiseBurst(a, .08, .05, 'highpass', 3000); }; X.comarcac = a => bip(a, [880, 660, 880, 660], .1, 'square', .09);
  [392, 494, 587, 740, 784].forEach((f, i) => { X['colat' + i] = a => { tone(a, 'sine', 70, 52, .16, .22); tone(a, 'triangle', f, f, .16, .07, .03, 0, .01); }; });
  X.coarriba = a => { bip(a, [523, 659, 784, 1046], .11, 'triangle', .07); tone(a, 'sine', 110, 46, .4, .25); noiseBurst(a, .45, .12, 'bandpass', 1400, .05, .02); };
  return { cuerpos, paso, cae, levanta, pon, manda, red, suelo, aire, movil, datos, colorDe, juntos, RADIO, marca };
})();
