'use strict';
// =============================================================== oleadas con plan (29-12-2026)
// Solo en el modo Normal. Mismos enemigos, misma cantidad y mismo ritmo que una oleada corriente: cambia por dónde vienen y dónde se ponen.
//   pinza  → llegan por dos lados opuestos y se dice por dónde queda el hueco; a mitad de oleada cambian de eje
//   puesto → unos cuantos tiradores se apostan junto a un objeto: ir a por ellos, coger el objeto o quedarse a cubierto
// `game.ol` = {k: plan, e: eje, av: segundos de aviso, g: fase, x, y}. Al invitado le llega para pintar las flechas.
const Oleadas = (() => {
  const { PI, sin, cos, min, max, atan2, hypot, abs } = Math;
  const DE = { 2: 'pinza', 4: 'puesto', 7: 'pinza', 8: 'puesto' };   // de la 10 en adelante se repite cada cinco
  const cual = w => !game || game.lobby || game.vs || game.mode !== 'normal' || window.SIN_PLAN ? '' : DE[w] || (w > 9 ? ['', '', 'pinza', '', 'puesto'][w % 5] : '');
  const dentro = (x, y, m) => x > m && y > m && x < WORLD.w - m && y < WORLD.h - m;
  // punto de llegada por un lado de la pantalla de Q (0 izquierda, 1 derecha, 2 arriba, 3 abajo), o null si por ahí no hay camino
  function lado(Q, s) {
    const V = Q.view || { x: cam.x, y: cam.y, w: VW, h: VH }, m = 70;
    for (let k = 0; k < 6; k++) {
      const f = .5 + (Math.random() - .5) * (.35 + k * .13), x = s === 0 ? V.x - m : s === 1 ? V.x + V.w + m : V.x + V.w * f, y = s === 2 ? V.y - m : s === 3 ? V.y + V.h + m : V.y + V.h * f;
      if (dentro(x, y, 30) && !(mapWalls.length && wallHit(x, y, 24)) && pfReachable(x, y)) return { x, y };
    }
    return null;
  }
  function anda(Q, s) {   // cuánto se puede andar hacia un lado antes de topar (0 a 420)
    const dx = s === 0 ? -1 : s === 1 ? 1 : 0, dy = s === 2 ? -1 : s === 3 ? 1 : 0; let mejor = 0;
    for (const q of [-.5, 0, .5]) { let l = 0; for (let d = 30; d <= 420; d += 30) { const x = Q.x + dx * d - dy * q * d, y = Q.y + dy * d + dx * q * d; if (!dentro(x, y, 40) || !chqVale(x, y, Q.r, true)) break; l = d; } mejor = max(mejor, l); }
    return mejor;
  }
  // eje de la pinza: 0 = llegan por izquierda y derecha, 1 = por arriba y abajo, -1 = aquí no se puede (siempre tiene que quedarte una salida)
  function eje(Q, evita) {
    const v = [0, 1].map(e => { const h = [anda(Q, e ? 0 : 2), anda(Q, e ? 1 : 3)]; return !lado(Q, e ? 2 : 0) || !lado(Q, e ? 3 : 1) || max(...h) < 240 ? -1 : h[0] + h[1] + (e === evita ? -10000 : 1); }), m = max(...v);
    return m === -1 ? -1 : v[0] === m ? 0 : 1;
  }
  const HUECO = ['Vienen por los dos lados: tienes hueco arriba y abajo', 'Vienen por arriba y por abajo: tienes hueco a los lados'], uno = () => alivePlayers()[0] || me;
  function empieza() {   // al empezar la oleada; devuelve el subtítulo del cartel, o ''
    const k = cual(game.wave); game.ol = null; if (!k) return '';
    if (k === 'pinza') { const e = eje(uno()); if (e < 0) return ''; game.ol = { k, e, t: 0, av: 3, g: 0, x: 0, y: 0 }; return HUECO[e]; }
    game.ol = { k, e: 0, t: 0, av: 0, g: 0, x: 0, y: 0 }; return 'Unos tiradores van a vigilar un objeto: tú decides si vas';
  }
  function sitio(Q) {   // a tiro de arco, con camino andando y a la vista
    for (let k = 0; k < 40; k++) { const a = Math.random() * TAU, r = 400 + Math.random() * 90, x = Q.x + cos(a) * r, y = Q.y + sin(a) * r; if (dentro(x, y, 120) && chqVale(x, y, 30, true) && pfReachable(x, y) && !losBlocked(x, y, Q.x, Q.y)) return { x, y }; }
    return null;
  }
  function paso(dt) {   // cada fotograma de combate, antes de que salgan los enemigos
    const O = game.ol; if (!O) return; O.t += dt; if (O.av > 0) O.av = max(0, O.av - dt);
    if (O.k === 'pinza' && !O.g && game.phaseT < FIGHT_LEN * .46) { O.g = 1; const e = eje(uno(), O.e); if (e >= 0 && e !== O.e) { O.e = e; O.av = 3; banner('Cambian de lado', HUECO[e]); } }
    if (O.k === 'puesto' && !O.g && O.t > 3.5) {
      const Q = uno(), p = sitio(Q); if (!p) { if (O.t > 9) O.g = 2; return; }
      O.g = 1; O.x = p.x; O.y = p.y; O.av = 3.5; const n = min(5, 3 + (players.length > 1 ? 1 : 0) + (game.wave > 7 ? 1 : 0)), a0 = atan2(Q.y - p.y, Q.x - p.x);
      for (let i = 0; i < n; i++) { const a = a0 + PI / 2 + i / max(1, n - 1) * PI, q = hueco(p.x + cos(a) * 62, p.y + sin(a) * 62, 16) || p, e = spawnEnemy(i === n - 1 && n > 3 ? 'escupidor' : 'arquero', q); e.pst = [q.x, q.y, game.t + 16]; e.shootT = 1.6 + i * .35; rings.push({ x: q.x, y: q.y, r: 4, max: 34, t: 0, life: .45, color: '#fca5a5' }); }
      O.deuda = n; spawnItemNear(null, p.x, p.y); game.itemT = rand(15, 22);   // el objeto es el que tocaba, no uno de más
      banner('Tiradores apostados', 'Guardan un objeto: ve a por ellos o no te pongas a tiro');
    }
  }
  // dónde sale el siguiente grupo: [[punto, cuántos, lado]…], o null = como siempre
  function grupos(n) {
    const O = game.ol; if (!O || O.k !== 'pinza') return null; const L = alivePlayers(), Q = L.length ? L[Math.random() * L.length | 0] : me; O.v = O.v ? 0 : 1;
    const a = O.e ? 2 : 0, b = O.e ? 3 : 1, A = lado(Q, a), B = lado(Q, b); if (!A && !B) return null; if (!A || !B) return [[A || B, n, a]];
    const k = O.v ? Math.ceil(n / 2) : n >> 1; return [[A, k, a], [B, n - k, b]];
  }
  const quedan = n => { const O = game.ol; if (!O || !O.deuda) return n; const q = min(n, O.deuda); O.deuda -= q; return n - q; };   // los tiradores salen de la misma cuenta
  function firme(e, d, dx, dy, sp, dt) {   // tirador apostado: ni persigue ni huye, se mueve a los lados de su sitio
    const p = e.pst; if (!p) return false; if (game.t > p[2] || game.phase !== 'fight') { e.pst = null; return false; }
    const hx = p[0] - e.x, hy = p[1] - e.y, h = hypot(hx, hy); if (h > 26) { e.x += hx / h * sp * dt; e.y += hy / h * sp * dt; } else { e.x += -dy / d * sp * .35 * dt * e.strafe; e.y += dx / d * sp * .35 * dt * e.strafe; if (h > 20) e.strafe *= -1; }
    return true;
  }
  function descanso(w) {   // qué viene después, para el cartel del descanso
    if (!game || game.mode !== 'normal' || game.vs) return ''; if (w % BOSS_EVERY === 0) return game.bossCount < BOSS_KINDS.length ? `Luego llega ${BOSS_KINDS[game.bossCount].name}` : 'Luego llega un jefe';
    const k = cual(w); return k === 'pinza' ? 'Luego vienen por los dos lados' : k ? 'Luego habrá tiradores vigilando un objeto' : '';
  }
  // ------------------------------------------------------------------ flechas en el borde de la pantalla
  let F = null; function punta() {
    if (F) return F; const c = F = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.translate(64, 64); g.scale(2.4, 2.4); g.lineJoin = 'round';
    const f = k => { g.beginPath(); g.moveTo(17 * k, 0); g.quadraticCurveTo(0, -7, -12 * k, -18 * k); g.quadraticCurveTo(-7, -7, -5 * k, 0); g.quadraticCurveTo(-7, 7, -12 * k, 18 * k); g.quadraticCurveTo(0, 7, 17 * k, 0); g.closePath(); };
    f(1); g.lineWidth = 3; g.strokeStyle = '#3a0c12'; g.stroke(); g.fillStyle = '#e23b34'; g.fill(); g.save(); f(1); g.clip(); g.fillStyle = '#ff8a4c'; g.fillRect(-20, -20, 40, 17); g.restore(); f(.45); g.fillStyle = '#ffe3b0'; g.fill(); return c;
  }
  function hud() {
    const O = game.ol; if (!O || !(O.av > 0) || game.phase !== 'fight') return; const g = ctx, L = O.k === 'pinza' ? 3 : 3.5, al = min(1, O.av / .5, (L - O.av) / .2 + .1), im = punta(), pie = VH > VW;
    const pon = (x, y, a) => { for (let i = 0; i < 3; i++) { const u = (game.t * 1.5 + i / 3) % 1, s = 50 + u * 14; g.save(); g.globalAlpha = al * sin(u * PI); g.translate(x, y); g.rotate(a); g.translate(u * 58 - 18, 0); g.drawImage(im, -s / 2, -s / 2, s, s); g.restore(); } };
    if (O.k === 'pinza') {
      if (!O.e) { const m = pie ? 26 : 40; for (const q of [-72, 0, 72]) { pon(m, VH / 2 + q, 0); pon(VW - m, VH / 2 + q, PI); } }
      else { const a = pie ? .24 : .3; for (const q of [-1, 1]) { pon(VW / 2 + q * VW * a, pie ? 330 : 118, PI / 2); pon(VW / 2 + q * VW * (pie ? a : .2), VH - (pie ? 260 : 64), -PI / 2); } }
    } else if (O.g === 1 && !P.dead) { const dx = O.x - P.x, dy = O.y - P.y; if (hypot(dx, dy) > 120) { const a = atan2(dy, dx); pon(P.x - cam.x + cos(a) * 78, P.y - cam.y + sin(a) * 78, a); } }
  }
  const pack = () => { const O = game.ol; return O && O.av > 0 ? [O.k, O.e, +O.av.toFixed(2), O.g, Math.round(O.x), Math.round(O.y)] : null; }, red = q => { game.ol = q ? { k: q[0], e: q[1] | 0, av: q[2], g: q[3] | 0, x: q[4], y: q[5] } : null; };
  return { empieza, paso, grupos, quedan, firme, descanso, hud, pack, red, cual };
})();
