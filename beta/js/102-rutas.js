// Rutas de los mobs: un «mapa de distancias» (flow field) sobre una rejilla gruesa del mundo. Se calcula la distancia
// andando desde cada casilla hasta el jugador vivo más cercano (Dijkstra con pasos rectos y diagonales), así los mobs
// rodean paredes, rocas, árboles grandes y bloques en vez de quedarse empujando contra ellos.
// - La rejilla de obstáculos (paredes del mapa, sólidos y bloques del Minero) se rehace solo cuando cambian.
// - Las distancias se rehacen 4 veces por segundo o cuando un jugador cambia de casilla.
// - Cada mob mira si ir en línea recta le vale (la distancia andando es casi la recta); si no, sigue la ruta hacia el
//   punto más lejano de la ruta que ve sin obstáculos (así no va en zigzag de casilla en casilla).
// Solo lo usa el anfitrión (es quien mueve a los mobs).
let PF_C = 32;                   // tamaño de casilla
const PF_INF = 0x3fffffff, PF_CUT = 2600;   // distancia andando máxima que se calcula
let pfW = 0, pfH = 0, pfBlk = null, pfDoor = null, pfDist = null, pfHeap = null, pfSig = '', pfBlkT = -9, pfT = -9, pfKey = '', pfOn = false;

function pfSignature() {
  let s = 0; for (const b of blockList) s += b.x * 3 + b.y * 7;
  return WORLD.w + '|' + WORLD.h + '|' + mapWalls.length + '|' + solids.length + '|' + blockList.length + '|' + s;
}
function pfBuildBlocked() {
  pfW = Math.ceil(WORLD.w / PF_C); pfH = Math.ceil(WORLD.h / PF_C);
  const n = pfW * pfH;
  if (!pfBlk || pfBlk.length !== n) { pfBlk = new Uint8Array(n); pfDoor = new Uint8Array(n); pfDist = new Int32Array(n); pfHeap = new Int32Array(n * 8 + 16); }
  else { pfBlk.fill(0); pfDoor.fill(0); }
  const mark = (x0, y0, x1, y1, test, arr) => {   // marca las casillas cuyo centro cae dentro de la caja (y pasa el test)
    const i0 = Math.max(0, Math.floor(x0 / PF_C - 0.5)), i1 = Math.min(pfW - 1, Math.ceil(x1 / PF_C - 0.5));
    const j0 = Math.max(0, Math.floor(y0 / PF_C - 0.5)), j1 = Math.min(pfH - 1, Math.ceil(y1 / PF_C - 0.5));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const cx = (i + 0.5) * PF_C, cy = (j + 0.5) * PF_C;
      if (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1 && (!test || test(cx, cy))) (arr || pfBlk)[j * pfW + i] = 1;
    }
  };
  const M = Math.max(4, (PF_C - 8) / 2);   // margen justo para que hasta la pared más fina (8 px) tape una fila de casillas
  for (const w of mapWalls) if (!w.nocol && !w.door) mark(w.x - M, w.y - M, w.x + w.w + M, w.y + w.h + M);
  // las puertas cerradas no son pared para la ruta: son un paso caro (el mob va hasta la puerta y la aporrea)
  for (const w of mapWalls) if (w.door) mark(w.x - M, w.y - M, w.x + w.w + M, w.y + w.h + M, null, pfDoor);
  for (const s of solids) {
    const R = s.solid * 0.85 + 12; if (R < 26) continue;   // los sólidos muy pequeños se rodean solos al empujarlos
    mark(s.x - R, s.y - R, s.x + R, s.y + R, (x, y) => (x - s.x) ** 2 + (y - s.y) ** 2 < R * R);
  }
  for (const b of blockList) mark(b.x - 20 - 12, b.y - 20 - 12, b.x + 20 + 12, b.y + 20 + 12);
  pfOn = pfBlk.indexOf(1) >= 0;
}
// distancias (en décimas de casilla: 10 recto, 14 en diagonal) desde los jugadores vivos
function pfBuildDist(srcs, cut) {
  const D = pfDist, B = pfBlk, W = pfW, H = pfH, hp = pfHeap; D.fill(PF_INF);
  let hn = 0;
  const push = (k, v) => { let i = hn++; hp[i * 2] = v; hp[i * 2 + 1] = k; while (i > 0) { const p = (i - 1) >> 1; if (hp[p * 2] <= v) break; hp[i * 2] = hp[p * 2]; hp[i * 2 + 1] = hp[p * 2 + 1]; hp[p * 2] = v; hp[p * 2 + 1] = k; i = p; } };
  const pop = () => {
    const k = hp[1]; hn--; const v = hp[hn * 2], kk = hp[hn * 2 + 1]; let i = 0;
    for (;;) { const l = i * 2 + 1, r = l + 1; let m = i, mv = v; if (l < hn && hp[l * 2] < mv) { m = l; mv = hp[l * 2]; } if (r < hn && hp[r * 2] < mv) { m = r; mv = hp[r * 2]; } if (m === i) break; hp[i * 2] = hp[m * 2]; hp[i * 2 + 1] = hp[m * 2 + 1]; i = m; }
    hp[i * 2] = v; hp[i * 2 + 1] = kk; return k;
  };
  for (const k of srcs) { D[k] = 0; push(k, 0); }
  while (hn > 0) {
    const dv = hp[0], k = pop();
    if (dv > D[k]) continue;
    if (dv > cut) break;   // más lejos de esto no hace falta: esos mobs aún están muy lejos
    const x = k % W, y = (k - x) / W;
    const L = x > 0 && !B[k - 1], R = x < W - 1 && !B[k + 1], U = y > 0 && !B[k - W], Dn = y < H - 1 && !B[k + W];
    const rel = (q, c) => { const nv = dv + c + (pfDoor[q] ? 500 : 0); if (nv < D[q]) { D[q] = nv; push(q, nv); } };
    if (L) rel(k - 1, 10); if (R) rel(k + 1, 10); if (U) rel(k - W, 10); if (Dn) rel(k + W, 10);
    if (L && U && !B[k - W - 1]) rel(k - W - 1, 14); if (R && U && !B[k - W + 1]) rel(k - W + 1, 14);   // diagonal solo si no corta una esquina
    if (L && Dn && !B[k + W - 1]) rel(k + W - 1, 14); if (R && Dn && !B[k + W + 1]) rel(k + W + 1, 14);
  }
}
// se llama una vez por fotograma antes de mover a los mobs
function pfUpdate() {
  if (!game || game.lobby) { pfOn = false; pfSig = ''; return; }
  if (game.t < pfBlkT || game.t < pfT) { pfBlkT = pfT = -9; }   // partida nueva: el reloj ha vuelto a empezar
  const sig = pfSignature();
  if (sig !== pfSig && game.t - pfBlkT > 0.4) { pfSig = sig; pfBlkT = game.t; pfBuildBlocked(); pfKey = ''; }
  if (!pfOn) return;
  const srcs = []; let key = '';
  for (const Q of players) if (!Q.dead) {
    const i = clamp(Math.floor(Q.x / PF_C), 0, pfW - 1), j = clamp(Math.floor(Q.y / PF_C), 0, pfH - 1);
    srcs.push(j * pfW + i); key += (j * pfW + i) + ',';
  }
  if (!srcs.length) return;
  if ((key !== pfKey && game.t - pfT > 0.15) || game.t - pfT > 0.5) { pfKey = key; pfT = game.t; pfBuildDist(srcs, PF_CUT / PF_C * 10); }
}
// ¿hay camino andando desde aquí hasta algún jugador? (si no hay mapa de rutas, todo vale)
function pfReachable(x, y) {
  if (!pfOn || !pfDist || !pfDist.length) return true;
  const k = pfCell(x, y), W = pfW;
  for (const q of [k, k - 1, k + 1, k - W, k + W]) if (q >= 0 && q < pfDist.length && pfDist[q] < PF_INF) return true;
  return false;
}
function pfCell(x, y) { return clamp(Math.floor(y / PF_C), 0, pfH - 1) * pfW + clamp(Math.floor(x / PF_C), 0, pfW - 1); }
// ¿se puede ir en línea recta de (x1,y1) a (x2,y2) sin pasar por casillas tapadas? (ignora el primer tramo: el mob
// puede estar pegado a una pared y su propia casilla contar como tapada)
function pfClear(x1, y1, x2, y2, r) {   // r: radio del mob (el cuerpo entero tiene que pasar, no solo su centro)
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), n = Math.ceil(d / 12), rr = (r || 0) * 0.9;
  for (let s = 1; s <= n; s++) {
    const f = s / n, x = x1 + dx * f, y = y1 + dy * f;
    if (f * d >= 22) { const k = pfCell(x, y); if (pfBlk[k] || pfDoor[k]) return false; }
    if (rr && mapWalls.length && wallHit(x, y, rr)) return false;
  }
  return true;
}
// la vecina con menos distancia (sin cortar esquinas de pared en diagonal)
function pfBest(k) {
  const W = pfW, x = k % W, B = pfBlk, D = pfDist; let nb = -1, nv = D[k];
  for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
    if (!ox && !oy) continue;
    const q = k + oy * W + ox; if (q < 0 || q >= D.length || x + ox < 0 || x + ox >= W) continue;
    if (ox && oy && (B[k + ox] || B[k + oy * W])) continue;
    if (D[q] < nv) { nv = D[q]; nb = q; }
  }
  return nb;
}
// dirección hacia la que tiene que andar el mob (o null si le vale ir recto)
function pfSteer(e, dStraight) {
  if (!pfOn || !pfDist) return null;
  let k = pfCell(e.x, e.y), dv = pfDist[k], stuck = false;
  const W = pfW;
  if (dv >= PF_INF) {   // su casilla está tapada o aislada: se sale a la vecina con mejor camino
    let best = -1, bv = PF_INF; const x = k % W;
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const q = k + oy * W + ox; if ((!ox && !oy) || q < 0 || q >= pfDist.length || (x + ox < 0) || (x + ox >= W)) continue;
      if (pfDist[q] < bv && !losBlocked(e.x, e.y, (q % W + 0.5) * PF_C, (Math.floor(q / W) + 0.5) * PF_C)) { bv = pfDist[q]; best = q; }   // sin atravesar la pared
    }
    if (best < 0) return null;   // no hay camino: va recto (y rompe puertas o bloques)
    k = best; dv = bv; stuck = true;
  }
  e.pfT = (e.pfT || 0) - 1;
  if (e.pfT <= 0 || e.pfLK !== k) { e.pfLK = k; e.pfLos = pfClear(e.x, e.y, P.x, P.y, e.r); if (e.pfLos) e.pfT = 6; }   // ¿te ve sin nada en medio?
  if (e.pfLos) return null;
  if (e.pfK === k && e.pfT > 0 && e.pfX !== undefined) return [e.pfX, e.pfY];
  // baja por la ruta hasta 10 casillas y se queda con la más lejana que ve en línea recta
  let cur = k, tx = (k % W + 0.5) * PF_C, ty = (Math.floor(k / W) + 0.5) * PF_C;
  if (!stuck) for (let step = 0; step < 10; step++) {   // pegado a una pared: primero sale a la casilla libre
    const nb = pfBest(cur); if (nb < 0) break;
    cur = nb;
    const cx = (cur % W + 0.5) * PF_C, cy = (Math.floor(cur / W) + 0.5) * PF_C;
    if (step === 0 || pfClear(e.x, e.y, cx, cy, e.r)) { tx = cx; ty = cy; } else break;
    if (pfDist[cur] === 0) break;
  }
  e.pfK = k; e.pfT = 8; e.pfX = tx; e.pfY = ty;   // se reaprovecha unos fotogramas mientras siga en la misma casilla
  return [tx, ty];
}
