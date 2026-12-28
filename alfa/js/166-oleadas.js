'use strict';
// =============================================================== oleadas con plan (prefijo «ol»)
// Solo en el modo Normal. Mismos enemigos, misma cantidad y mismo ritmo que una oleada corriente: lo que cambia es por dónde vienen y dónde se ponen.
//   pinza  → llegan por dos lados opuestos y el hueco queda señalado; a mitad de oleada el eje gira
//   puesto → unos cuantos tiradores se apostan junto a un objeto: ir a por ellos, coger el objeto o esperar a cubierto
// Para volver a las oleadas de antes: OL_ON = false (o window.SIN_PLAN = true en las pruebas).
const OL_ON = true, OL_DE = { 2: 'pinza', 4: 'puesto', 7: 'pinza', 8: 'puesto' };   // de la 10 en adelante se repite cada 5: segunda, pinza; cuarta, puesto
const OL_TXT = { pinza: 'por los dos lados', puesto: 'tiradores vigilando un objeto' };
const olKind = w => !OL_ON || window.SIN_PLAN || !game || game.lobby || game.mode !== 'normal' ? '' : OL_DE[w] || (w > 9 ? (w % 5 === 2 ? 'pinza' : w % 5 === 4 ? 'puesto' : '') : '');
// punto de llegada por un lado concreto de la pantalla de Q (0 izquierda, 1 derecha, 2 arriba, 3 abajo) o null si por ahí no se puede
function olLado(Q, s, m = 70) {
  const V = Q.view || { x: cam.x, y: cam.y, w: VW, h: VH };
  for (let k = 0; k < 6; k++) {
    const f = 0.5 + (Math.random() - 0.5) * (0.35 + k * 0.13), x = s === 0 ? V.x - m : s === 1 ? V.x + V.w + m : V.x + V.w * f, y = s === 2 ? V.y - m : s === 3 ? V.y + V.h + m : V.y + V.h * f;
    if (x > 30 && x < WORLD.w - 30 && y > 30 && y < WORLD.h - 30 && !(mapWalls.length && wallHit(x, y, 24)) && pfReachable(x, y)) return { x, y };
  }
  return null;
}
// cuánto se puede andar desde Q hacia un lado antes de topar (0 a 420)
function olAnda(Q, s) {
  const dx = s < 2 ? (s ? 1 : -1) : 0, dy = s > 1 ? (s === 3 ? 1 : -1) : 0; let mejor = 0;
  for (const q of [-0.5, 0, 0.5]) { let l = 0; for (let d = 30; d <= 420; d += 30) { const x = Q.x + dx * d - dy * q * d, y = Q.y + dy * d + dx * q * d; if (x < 40 || y < 40 || x > WORLD.w - 40 || y > WORLD.h - 40 || !chqVale(x, y, Q.r)) break; l = d; } mejor = Math.max(mejor, l); }
  return mejor;
}
// eje de la pinza: 0 = llegan por izquierda y derecha, 1 = por arriba y abajo, -1 = aquí no hay sitio para hacerla
function olEje(Q, evita = -1) {
  const v = [0, 1].map(e => { const h = [olAnda(Q, e ? 0 : 2), olAnda(Q, e ? 1 : 3)], ok = olLado(Q, e ? 2 : 0) && olLado(Q, e ? 3 : 1); return !ok || Math.max(...h) < 240 ? -1 : h[0] + h[1] + (e === evita ? -10000 : 0); });
  const m = Math.max(...v); return m === -1 ? -1 : v[0] === m ? 0 : 1;
}
function olEmpieza() {   // al empezar la oleada; devuelve el subtítulo del cartel o ''
  const k = olKind(game.wave), Q = alivePlayers()[0] || me; game.ol = null; if (!k) return '';
  if (k === 'pinza') { const e = olEje(Q); if (e < 0) return ''; game.ol = { k, e, t: 0, av: 3, g: 0 }; return olHueco(e); }
  game.ol = { k, t: 0, av: 0, g: 0, x: 0, y: 0 }; return 'Unos tiradores van a vigilar un objeto: tú decides si vas';
}
const olHueco = e => e ? 'Vienen por arriba y por abajo: tienes hueco a los lados' : 'Vienen por los dos lados: tienes hueco arriba y abajo';
// sitio para el puesto: a tiro de arco, con camino andando y a la vista del jugador
function olPuesto(Q) {
  for (let k = 0; k < 40; k++) { const a = Math.random() * TAU, r = 400 + Math.random() * 90, x = Q.x + Math.cos(a) * r, y = Q.y + Math.sin(a) * r; if (x < 120 || y < 120 || x > WORLD.w - 120 || y > WORLD.h - 120 || !chqVale(x, y, 30) || !pfReachable(x, y) || losBlocked(x, y, Q.x, Q.y)) continue; return { x, y }; }
  return null;
}
function olTick(dt) {   // cada fotograma de combate, antes de que salgan los enemigos
  const O = game.ol; if (!O) return; O.t += dt; if (O.av > 0) O.av -= dt;
  if (O.k === 'pinza' && !O.g && game.phaseT < FIGHT_LEN * 0.46) { O.g = 1; const Q = alivePlayers()[0] || me, e = olEje(Q, O.e); if (e >= 0 && e !== O.e) { O.e = e; O.av = 3; banner('Cambian de lado', olHueco(e)); } }
  if (O.k === 'puesto' && !O.g && O.t > 3.5) {
    const Q = alivePlayers()[0] || me, p = olPuesto(Q); if (!p) { if (O.t > 9) O.g = 2; return; }
    O.g = 1; O.x = p.x; O.y = p.y; O.av = 3.5; const n = Math.min(5, 3 + (players.length > 1 ? 1 : 0) + (game.wave > 7 ? 1 : 0)), a0 = Math.atan2(Q.y - p.y, Q.x - p.x);
    for (let i = 0; i < n; i++) { const a = a0 + Math.PI / 2 + (i / Math.max(1, n - 1)) * Math.PI, q = sitioLibre(p.x + Math.cos(a) * 62, p.y + Math.sin(a) * 62, 16) || p, e = spawnEnemy(i === n - 1 && n > 3 ? 'escupidor' : 'arquero', q); e.pst = [q.x, q.y, game.t + 16]; e.shootT = 1.6 + i * 0.35; rings.push({ x: q.x, y: q.y, r: 4, max: 34, t: 0, life: 0.45, color: '#fca5a5' }); }
    O.deuda = n; spawnItemNear(null, p.x, p.y); game.itemT = rand(15, 22);   // el objeto es el que tocaba, no uno de más
    banner('Tiradores apostados', 'Guardan un objeto: ve a por ellos o no te pongas a tiro');
  }
}
// dónde sale el siguiente grupo; null = como siempre. Devuelve uno o dos puntos y cuántos van a cada uno
function olBases(n) {
  const O = game.ol; if (!O) return null; if (O.k === 'puesto') return null;
  const L = alivePlayers(), Q = L.length ? L[Math.floor(Math.random() * L.length)] : me; O.v = 1 - (O.v || 0);
  const A = olLado(Q, O.e ? 2 : 0), B = olLado(Q, O.e ? 3 : 1); if (!A && !B) return null; if (!A || !B) return [[A || B, n, O.e ? 2 : 0]];
  const a = O.v ? Math.ceil(n / 2) : Math.floor(n / 2); return [[A, a, O.e ? 2 : 0], [B, n - a, O.e ? 2 : 0]];
}
const olDebe = n => { const O = game.ol; if (!O || !O.deuda) return n; const q = Math.min(n, O.deuda); O.deuda -= q; return n - q; };   // los tiradores salen de la misma cuenta: los grupos siguientes llegan más cortos
// tirador apostado: no se acerca ni persigue; se mueve a los lados de su sitio. Devuelve true si se ocupa él del movimiento
function olFirme(e, d, dx, dy, sp, dt) {
  const p = e.pst; if (!p) return false; if (game.t > p[2] || game.phase !== 'fight') { e.pst = null; return false; }
  const hx = p[0] - e.x, hy = p[1] - e.y, h = Math.hypot(hx, hy); if (h > 26) { e.x += hx / h * sp * dt; e.y += hy / h * sp * dt; } else { e.x += -dy / d * sp * 0.35 * dt * e.strafe; e.y += dx / d * sp * 0.35 * dt * e.strafe; if (h > 20) e.strafe *= -1; }
  return true;
}
const olDescanso = w => { if (!game || game.mode !== 'normal') return ''; if (w % BOSS_EVERY === 0) return `Luego llega ${nextBoss().name}`; const k = olKind(w); return k ? `Luego vienen ${OL_TXT[k]}`.replace('vienen tiradores', 'habrá tiradores') : ''; };
// ---------------------------------------------------------------- aviso en el borde de la pantalla: tres puntas que entran por donde van a llegar
const olPunta = () => efEstHoja('olpunta', 96, (g, H) => {
  g.scale(H / 48, H / 48); g.lineJoin = 'round'; const f = () => { g.beginPath(); g.moveTo(15, 0); g.quadraticCurveTo(-3, -8, -13, -19); g.quadraticCurveTo(-9, -8, -4, 0); g.quadraticCurveTo(-9, 8, -13, 19); g.quadraticCurveTo(-3, 8, 15, 0); g.closePath(); };
  f(); g.lineWidth = 5; g.strokeStyle = 'rgba(24,6,8,.8)'; g.stroke(); const q = g.createLinearGradient(-12, -8, 12, 8); q.addColorStop(0, '#b91c1c'); q.addColorStop(0.55, '#f05a3c'); q.addColorStop(1, '#ffd7a0'); g.fillStyle = q; g.fill(); g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,240,214,.7)'; g.stroke(); });
function olHud() {
  const O = game.ol; if (!O || !(O.av > 0) || game.phase !== 'fight') return; const g = ctx, al = Math.min(1, O.av / 0.5, (3 - Math.min(3, O.av)) / 0.2 + 0.2), H = olPunta(), pon = (x, y, a) => { for (let i = 0; i < 3; i++) { const u = (game.t * 1.5 + i / 3) % 1, k = Math.sin(u * Math.PI); g.globalAlpha = al * k; g.save(); g.translate(x, y); g.rotate(a); g.translate(u * 58 - 18, 0); const s = 50 + u * 14; g.drawImage(H, -s / 2, -s / 2, s, s); g.restore(); } };
  g.save();
  if (O.k === 'pinza') { const y = VH * 0.5, x = VW * 0.5; if (O.e === 0) { const m = hudEst() ? 26 : 40; for (const q of [-72, 0, 72]) { pon(m, y + q, 0); pon(VW - m, y + q, Math.PI); } } else { const v = hudEst(), a = v ? 0.24 : 0.3; for (const q of [-1, 1]) { pon(x + q * VW * a, v ? 330 : 118, Math.PI / 2); pon(x + q * VW * (v ? a : 0.2), VH - (v ? 260 : 64), -Math.PI / 2); } if (!v) pon(x, VH - 64, -Math.PI / 2); } }
  else if (O.g === 1) { const dx = O.x - P.x, dy = O.y - P.y, d = Math.hypot(dx, dy); if (d > 120) { const a = Math.atan2(dy, dx); pon(P.x - cam.x + Math.cos(a) * 78, P.y - cam.y + Math.sin(a) * 78, a); } }
  g.restore();
}
