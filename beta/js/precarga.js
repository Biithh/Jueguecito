'use strict';
// =============================================================== la precarga (26-12-2026, beta): se entra con todo hecho
// Todo no cabe en la memoria (35 mapas y más de 300 personajes), así que se prepara lo que de verdad vas a ver:
//   · al abrir el juego: la base entera. Mientras tanto el botón «Jugar» enseña cuánto falta (Precarga.menu, la llama frame())
//   · al salir en la cápsula: Precarga.va(fn). La cápsula sigue volando hasta que está todo, y entonces se llama a fn (newGame…)
//       1. ensayo: una partida de mentira, tapada por el cielo, en el mapa de destino. Tu personaje hace su ataque, su habilidad, la C y la ulti contra los
//          enemigos de las primeras oleadas: así salen todos los dibujos, sonidos e imágenes que se calculan la primera vez. Una vez por personaje y aspecto
//       2. la partida de verdad: se dibuja sin moverse hasta que el suelo, las hojas y las colas de Fogon están listos
//   · mientras se ensaya, `ensayando` (01-nucleo.js) es true: no se guarda nada, no suena nada y no salen avisos
// En línea no hay ensayo (el anfitrión no puede dejar parado a su amigo); la cápsula y la nave esperan igual a Precarga.lista()
const Precarga = (() => {
  const { min, max, sin, cos, PI, hypot } = Math, ya = () => performance.now(), sat = v => max(0, min(1, v)), S = v => { v = sat(v); return v * v * (3 - 2 * v); };
  const RATO = MOBILE ? 20 : 15, TOPE1 = 9000, TOPE2 = 7000, hechos = new Set();   // milisegundos de trabajo por fotograma y lo máximo que se espera en cada parte
  let f = 0, fn = null, t = 0, t0 = 0, e = 0, prog = 0, meta = 0, guion = null, txt = '', fin = 0, dib = 0, tapon = 0, idx = 0, listos = 0;
  const colas = () => Fogon.todos();
  function trabaja(ms) { const a = ya(); do Fogon.paso(max(.6, ms - (ya() - a))); while (colas() && ya() - a < ms); }
  // ¿está ya todo lo de este sitio? La usan también la cápsula y la nave cuando no hay pantalla de carga
  const lista = () => Baldosas.listo() && (!game || game.lobby || colas() === 0);

  // ---------------------------------------------------------------- el ensayo
  const clave = i => { const c = CHARS[i]; return c.id + '|' + (skChosen(c.id) || '') + '|' + (c.id === 'kaiju' ? store('asedio_kaiju_estilo') || '' : '') + '|' + OPT.fx + (Motor.on ? 'm' : ''); };
  function* ensayo(i, mapa) {
    const yo = g => withPlayer(me, g), modo = curMode, tu = tuto, ult = lastCharIdx, mx = mouse.x, my = mouse.y, rx = mouse.rx, ry = mouse.ry;
    const suelta = () => { curMode = modo; tuto = tu; lastCharIdx = ult; mapaSig = mapa; mouse.x = mx; mouse.y = my; mouse.rx = rx; mouse.ry = ry; mouse.down = false; keys.clear(); cineZ = 1; };
    try {
      curMode = 'normal'; mapaSig = mapa; newGame(i); const G = game; if (G.lobby) return; G.mode = 'lab'; G.phase = 'rest'; G.phaseT = 1e9; G.spawnLeft = 0; G.banner = 0; G.t = 6; me.cae = 0;
      const T = new Set(); for (let w = 1; w < 5; w++) for (const [k, p] of listaTipos(w)) if (p > 0 && ETYPES[k]) T.add(k);
      const pon = () => { let n = 0; for (const k of T) { const a = n * 2.4, d = 95 + 13 * n; n++; const o = spawnEnemy(k, { x: clamp(me.x + cos(a) * d, 40, WORLD.w - 40), y: clamp(me.y + sin(a) * d, 40, WORLD.h - 40) }); if (o) { o.hp = o.maxHp = 4000; o.xp = 1; } } };
      let v = 0; const paso = () => { if (game !== G || state !== 'playing') return false; me.hp = me.maxHp; G.phaseT = 1e9; mouse.x = mouse.rx = VW / 2 + 130; mouse.y = mouse.ry = VH / 2 - 30; update(.05); if (!MOBILE || v++ % 2 === 0) render(); return game === G && state === 'playing'; };
      pon(); const K = [
        [1.1, () => { mouse.down = true; }],
        [1.1, () => { mouse.down = false; yo(() => { P.abCd = 0; useAbility(); }); }],
        [.3, () => yo(() => releaseAbility())],
        [1.2, () => yo(() => { P.evoSec = true; P.secCd = 0; useSecond(); })],
        [3.4, () => { if (enemies.length < 3) pon(); yo(() => { P.ult = 1; useUlt(); }); }],
        [.9, () => { for (const o of enemies.slice()) if (!o.dead) yo(() => damageEnemy(o, 1e7)); gainXp(me.xpNext); }]], N = K.reduce((a, k) => a + k[0] * 20, 0); let n = 0;
      for (const [seg, haz] of K) { try { haz(); } catch (err) { console.error(err); } for (let j = Math.round(seg * 20); j > 0; j--) { if (!paso()) return; yield ++n / N; } }
    } finally { suelta(); }
  }
  function unPaso() { ensayando = true; try { return guion.next(); } finally { ensayando = false; } }

  // ---------------------------------------------------------------- la pantalla de carga: la cápsula entre las nubes
  function va(go) {   // go: lo que empieza la partida (newGame y Capsula.cae)
    const daily = curMode === 'diario'; idx = lastCharIdx; if (net.role || f || !CHARS[idx] || !isUnlocked(CHARS[idx].id)) { go(); return; }
    f = 1; fn = go; t = e = prog = meta = fin = dib = tapon = listos = 0; t0 = ya(); txt = 'Preparando a ' + CHARS[idx].name; document.body.classList.add('precarga'); mouse.down = false; keys.clear();
    const mapa = daily ? null : mapaSig || mapaQueToca(); guion = daily || hechos.has(clave(idx)) ? null : ensayo(idx, mapa); if (guion) hechos.add(clave(idx)); if (mapa && !guion) mapaSig = mapa;
  }
  function empieza() { f = 2; t0 = ya(); txt = 'Colocando a los enemigos'; const g = fn; fn = null; guion = null; try { g(); } catch (err) { console.error(err); } if (!game || game.lobby || state !== 'playing') acaba(); }
  function acaba() { f = 0; guion = fn = null; document.body.classList.remove('precarga'); }
  function cuadro(dt) {   // sustituye al juego mientras dura
    t += dt; const a = ya(); Baldosas.tic(dt);
    if (f === 1) {
      if (guion) { do { const r = unPaso(); if (r.done) { guion = null; break; } meta = .06 + .6 * r.value; if (r.value > .75) txt = 'Afilando la ulti'; } while (ya() - a < RATO); if (guion && a - t0 > TOPE1) { ensayando = true; try { guion.return(); } finally { ensayando = false; } guion = null; } }
      if (!guion && t > .45) { meta = max(meta, .68); empieza(); }
    } else if (f === 2) {
      dib++; if (dib % 2) try { render(); } catch (err) { console.error(err); } const q = colas(); tapon = max(tapon, q, 1); if (!Baldosas.listo()) txt = 'Cargando ' + ((BIOMES[curBiome] || {}).name || 'el mapa');
      else if (q) txt = 'Colocando a los enemigos'; meta = .68 + .3 * (1 - q / tapon) * (Baldosas.listo() ? 1 : .5); listos = dib > 5 && lista() ? listos + 1 : 0; if (listos > 3 || a - t0 > TOPE2) { f = 3; meta = 1; txt = '¡Listo!'; }
    } else if (f === 3) { fin += dt; if (fin > .42) { acaba(); updateCam(); return true; } }
    if (f > 1) trabaja(max(4, RATO - (ya() - a))); else if (!guion) trabaja(6);
    prog += (meta - prog) * min(1, dt * (f === 3 ? 12 : 5)); pinta(); return false;
  }
  function pinta() {
    const g = ctx, X = VW / 2, Y = VH / 2 - min(30, VH * .05), R = hypot(VW, VH) * .5, tr = 2.2, low = OPT.fx === 'bajo'; g.setTransform(DPR * ZOOM, 0, 0, DPR * ZOOM, 0, 0); g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const q = g.createRadialGradient(X, Y, 0, X, Y, R * 1.2); q.addColorStop(0, '#a9d6f5'); q.addColorStop(.5, '#6fb0e6'); q.addColorStop(1, '#3f7cc4'); g.fillStyle = q; g.fillRect(0, 0, VW, VH);
    const N = low ? 8 : 15; for (let i = 0; i < N; i++) { const u = (t * .17 + i / N) % 1, a = i * 2.39996 + Math.floor(t * .17 + i / N) * 1.3, d = R * (.1 + 1.35 * u * u); Capsula.nube(i, X + cos(a) * d, Y + sin(a) * d, R * (.12 + .5 * u), a + i, sat(u * 5) * sat((1 - u) * 4) * .95); }
    g.lineCap = 'round'; g.strokeStyle = '#ffffff'; for (let i = 0; i < (low ? 10 : 26); i++) { const u = (t * 1.1 + srnd(i, 172)) % 1, a = srnd(i, 173) * TAU, d = R * (.24 + .95 * u), l = R * .15 * u; g.globalAlpha = .42 * sin(PI * u); g.lineWidth = 1 + 3 * u; g.beginPath(); g.moveTo(X + cos(a) * d, Y + sin(a) * d); g.lineTo(X + cos(a) * (d + l), Y + sin(a) * (d + l)); g.stroke(); }
    g.globalAlpha = 1; Capsula.vuela(X + sin(t * 91) * tr, Y + cos(t * 77) * tr, 1.38 + .05 * sin(t * 1.7), t, .9 + .12 * sin(t * .9));
    barra(g, X, VH - max(54, VH * .13)); g.globalAlpha = max(1 - t / .4, f === 3 ? S((fin - .1) / .3) : 0); if (g.globalAlpha > 0) { g.fillStyle = '#f3f8ff'; g.fillRect(0, 0, VW, VH); } g.restore();
  }
  function barra(g, x, y) {   // barra maciza, con el color del personaje
    const w = min(420, VW * .62), h = 16, c = Emblemas.tono(CHARS[idx]), sale = S((t - .15) / .35), n = Math.round(100 * min(1, prog)), rr = (X, Y, W, H, r) => { g.beginPath(); g.roundRect(X, Y, W, H, r); g.fill(); }; if (sale <= 0) return; g.save(); g.globalAlpha = sale; g.translate(x, y + 14 * (1 - sale));
    g.fillStyle = '#17121d'; rr(-w / 2 - 5, -h / 2 - 5, w + 10, h + 14, 12); rr(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, 12); g.fillStyle = '#3a3350'; rr(-w / 2, -h / 2, w, h, 8); const L = max(h, w * sat(prog)); g.fillStyle = `rgb(${c.map(v => Math.round(v))})`; rr(-w / 2, -h / 2, L, h, 8); g.fillStyle = 'rgba(255,255,255,.34)'; rr(-w / 2 + 5, -h / 2 + 3, max(4, L - 10), 4, 2);
    g.font = '900 17px Inter, "Segoe UI", sans-serif'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#17121d'; g.fillStyle = '#ffffff'; for (const [s, al, X] of [[txt, 'left', -w / 2], [n + ' %', 'right', w / 2]]) { g.textAlign = al; g.strokeText(s, X, -h / 2 - 21); g.fillText(s, X, -h / 2 - 21); } g.restore();
  }

  // ---------------------------------------------------------------- al abrir el juego: la base, por debajo del menú
  const bot = document.getElementById('mpJugar'), rot = bot && bot.querySelector('span'); let mt = 0, mn = 0, mp = 0, base = false, visto = -1;
  function menu(dt) {   // una vez por fotograma mientras se ve el menú
    if (base) return; if (!game || !game.lobby) { base = true; return; } mt += dt; Baldosas.tic(dt); if (mt > .3 && mn++ % 5 === 0) try { render(); } catch (err) { console.error(err); }
    let n = 0, ok = 0; for (const k in ARTS) { n++; if (ARTS[k].ok || ARTS[k].bad) ok++; } const T = [...CDT.T.values()]; n += T.length; ok += T.filter(o => o.b).length; const q = Fogon.quedan();
    const m = min(1, mt / 2.6) * .35 + .5 * (n ? ok / n : 0) + (q ? 0 : .15); mp = max(mp, mp + (m - mp) * min(1, dt * 6)); if (mt > 2.6 && mn > 60 && cdLista() && ok === n && !q || mt > 12) { base = true; mp = 1; }
    const v = Math.round(mp * 100); if (bot && (base || v !== visto)) { visto = v; bot.style.setProperty('--pc', mp); if (rot) rot.textContent = base ? 'Jugar' : v + ' %'; bot.classList.toggle('carga', !base); }
  }
  for (const n of ['keydown', 'keyup', 'mousedown', 'pointerdown', 'touchstart', 'click', 'wheel']) addEventListener(n, ev => { if (f && !/^F\d/.test(ev.key || '')) { ev.stopImmediatePropagation(); if (ev.cancelable && n !== 'touchstart' && n !== 'wheel') ev.preventDefault(); } }, true);
  if (bot) { bot.classList.add('carga'); if (rot) rot.textContent = '0 %'; }
  return { va, cuadro, lista, menu, hechos, get on() { return f > 0; }, get f() { return f; }, get base() { return base; }, get prog() { return prog; } };
})();
