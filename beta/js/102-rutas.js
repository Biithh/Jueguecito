// Rutas de los mobs: un «mapa de distancias» (flow field) sobre una rejilla gruesa del mundo. Se calcula la distancia
// andando desde cada casilla hasta el jugador vivo más cercano (Dijkstra con pasos rectos y diagonales), así los mobs
// rodean paredes, rocas, árboles grandes y bloques en vez de quedarse empujando contra ellos.
// - La rejilla de obstáculos (paredes del mapa, sólidos y bloques del Minero) se rehace solo cuando cambian.
// - Las distancias se rehacen 4 veces por segundo o cuando un jugador cambia de casilla.
// - Cada mob mira si ir en línea recta le vale (la distancia andando es casi la recta); si no, sigue la ruta hacia el
//   punto más lejano de la ruta que ve sin obstáculos (así no va en zigzag de casilla en casilla).
// Solo lo usa el anfitrión (es quien mueve a los mobs).
let pfPar = null, pfParS = null, pfParN = -1, pfParW = -1;
const PF_HUECO = 34;             // un hueco más estrecho que esto (2 × CHQ_MIN de firme.js) no cuenta como paso
let PF_C = 32;                   // tamaño de casilla
const PF_INF = 0x3fffffff, PF_CUT = 2600;   // hasta qué distancia andando aparecen enemigos (y se calcula la ruta en los mapas enormes)
let pfW = 0, pfH = 0, pfBlk = null, pfDoor = null, pfJus = null, pfDist = null, pfHeap = null, pfSig = '', pfBlkT = -9, pfT = -9, pfKey = '', pfOn = false;

function pfSignature() {
  let s = 0; for (const b of blockList) s += b.x * 3 + b.y * 7;
  return WORLD.w + '|' + WORLD.h + '|' + mapWalls.length + '|' + solids.length + '|' + blockList.length + '|' + s;
}
function pfBuildBlocked() {
  pfW = Math.ceil(WORLD.w / PF_C); pfH = Math.ceil(WORLD.h / PF_C);
  const n = pfW * pfH;
  if (!pfBlk || pfBlk.length !== n) { pfBlk = new Uint8Array(n); pfDoor = new Uint8Array(n); pfJus = new Uint8Array(n); pfDist = new Int32Array(n); pfHeap = new Int32Array(n * 8 + 16); }
  else { pfBlk.fill(0); pfDoor.fill(0); pfJus.fill(0); }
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
  for (const s of solids) { const J = s.solid + 15; if (s.solid >= 6) mark(s.x - J, s.y - J, s.x + J, s.y + J, (x, y) => (x - s.x) ** 2 + (y - s.y) ** 2 < J * J, pfJus);   // casillas muy justas: se puede, pero mejor por otro lado
    const R = s.solid * 0.85 + 12; if (R < 26) continue;   // los sólidos muy pequeños se rodean solos al empujarlos
    mark(s.x - R, s.y - R, s.x + R, s.y + R, (x, y) => (x - s.x) ** 2 + (y - s.y) ** 2 < R * R);
  }
  if (pfPar && pfParS === solids && pfParN === solids.length && pfParW === mapWalls.length - mapDoors.filter(d => !d.open).length && pfPar.length === n) { for (let k = 0; k < n; k++) if (pfPar[k]) pfBlk[k] = 1; }
  else {   // dos obstáculos con un hueco por el que no cabe un cuerpo (una valla de postes, dos rocas juntas) son una pared: se tapa la línea que los une
    pfPar = new Uint8Array(n); pfParS = solids; pfParN = solids.length; pfParW = mapWalls.length - mapDoors.filter(d => !d.open).length; const L = solids.filter(s => s.solid > 0).sort((a, b) => a.x - b.x), mx = L.reduce((q, s) => Math.max(q, s.solid), 0);
    for (let i = 0; i < L.length; i++) { const a = L[i]; for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (b.x - a.x > a.solid + mx + PF_HUECO + 1) break; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 1 || d - a.solid - b.solid > PF_HUECO) continue; const l2 = d * d;
      mark(Math.min(a.x, b.x) - 17, Math.min(a.y, b.y) - 17, Math.max(a.x, b.x) + 17, Math.max(a.y, b.y) + 17, (x, y) => { const f = clamp(((x - a.x) * dx + (y - a.y) * dy) / l2, 0, 1); return (a.x + dx * f - x) ** 2 + (a.y + dy * f - y) ** 2 < 272; }, pfPar); } }
    const E = 60, bordes = [{ x: -E, y: -E, w: E, h: WORLD.h + 2 * E }, { x: WORLD.w, y: -E, w: E, h: WORLD.h + 2 * E }, { x: -E, y: -E, w: WORLD.w + 2 * E, h: E }, { x: -E, y: WORLD.h, w: WORLD.w + 2 * E, h: E }];
    for (const w of mapWalls.concat(bordes)) if (!w.nocol && !w.door) for (const s of L) {   // lo mismo entre una pared (o el borde del mapa) y un obstáculo pegado a ella
      const qx = clamp(s.x, w.x, w.x + w.w), qy = clamp(s.y, w.y, w.y + w.h), dx = s.x - qx, dy = s.y - qy, d = Math.hypot(dx, dy); if (d - s.solid > PF_HUECO || d - s.solid < 2) continue;
      mark(Math.min(qx, s.x) - 17, Math.min(qy, s.y) - 17, Math.max(qx, s.x) + 17, Math.max(qy, s.y) + 17, (x, y) => { const f = clamp(((x - qx) * dx + (y - qy) * dy) / (d * d), 0, 1); return (qx + dx * f - x) ** 2 + (qy + dy * f - y) ** 2 < 272; }, pfPar); }
    for (let k = 0; k < n; k++) if (pfPar[k]) pfBlk[k] = 1;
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
    const rel = (q, c) => { const nv = dv + c + (pfDoor[q] ? 500 : 0) + (pfJus[q] ? 45 : 0) + (pfPen.size ? pfPen.get(q) || 0 : 0); if (nv < D[q]) { D[q] = nv; push(q, nv); } };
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
  if ((key !== pfKey && game.t - pfT > 0.15) || game.t - pfT > 0.5) { pfKey = key; pfT = game.t; pfBuildDist(srcs, (WORLD.w > 5000 ? PF_CUT * 1.6 : 14000) / PF_C * 10); }   // en los demás, todo el mapa: con el río en medio y el puente lejos se quedaban en la orilla
}
// ¿hay camino andando desde aquí hasta algún jugador? (si no hay mapa de rutas, todo vale)
function pfReachable(x, y) {
  if (!pfOn || !pfDist || !pfDist.length) return true;
  const k = pfCell(x, y), W = pfW, tope = PF_CUT / PF_C * 10; if (pfDist[k] <= tope) return true;
  for (const q of [k - 1, k + 1, k - W, k + W]) if (q >= 0 && q < pfDist.length && pfDist[q] <= tope && !losBlocked(x, y, (q % W + 0.5) * PF_C, (Math.floor(q / W) + 0.5) * PF_C)) return true;   // la vecina vale solo si no hay pared en medio
  return false;
}
// Atascos: si un mob lleva unos segundos empujando sin avanzar, su casilla se encarece para todos (la ruta busca otro paso) y él da un rodeo corto hacia un lado
const pfPen = new Map(); let pfPenT = 0;
function pfDetour(e, dt, d, sp) {
  if (e.uT > 0) { e.uT -= dt; return [e.uX, e.uY]; }
  if (d < 170 || sp < 20 || e.type === 'murcielago' || e.type === 'fantasma' || (e.t.ranged && d < e.t.ranged.far + 40)) { e.uC = 0; return null; }
  if (game.t - (e._cola || -9) < 0.25) { e.uC = 0; return null; }   // hace cola detrás de otro: no está atascado
  e.uC = (e.uC || 0) + dt; if (e.uC < 1.6) { if (e.uC <= dt * 1.5) { e.uPX = e.x; e.uPY = e.y; } return null; }
  e.uC = 0; if (Math.hypot(e.x - e.uPX, e.y - e.uPY) > 16) { e.uN = 0; return null; }
  if (pfW) { if (game.t - pfPenT > 25 || game.t < pfPenT) { pfPen.clear(); pfPenT = game.t; } const k = pfCell(e.x + (P.x - e.x) / d * 24, e.y + (P.y - e.y) / d * 24); pfPen.set(k, Math.min(900, (pfPen.get(k) || 0) + 220)); }
  e.uN = (e.uN || 0) + 1; const a0 = Math.atan2(P.y - e.y, P.x - e.x), sg = (e.uN & 1 ? 1 : -1) * (e.detS || 1);
  for (const k of [1.4, -1.4, 2, -2, 2.7, -2.7, 3.14]) { const a = a0 + k * sg, x = e.x + Math.cos(a) * 46, y = e.y + Math.sin(a) * 46; if (losBlocked(e.x, e.y, x, y) || solids.some(o => o.solid && Math.hypot(o.x - x, o.y - y) < o.solid * 0.85 + e.r * 0.7)) continue; e.uX = Math.cos(a); e.uY = Math.sin(a); e.uT = Math.min(1.6, (50 + 30 * e.uN) / sp); e.pfT = 0; e.pfK = -1; return [e.uX, e.uY]; }
  return null;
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
// ¿se interpone un obstáculo suelto entre el mob y ese punto? (el cuerpo no cabe)
function pfRoza(e, X, Y) {
  const dx = X - e.x, dy = Y - e.y, l2 = dx * dx + dy * dy || 1, r = (e._rc || chqCuerpo(e.r)) * 0.8;
  for (const s of chqCerca(e.x + dx / 2, e.y + dy / 2, Math.sqrt(l2) / 2 + r)) { if (s.solid === undefined) continue; const ax = s.x - e.x, ay = s.y - e.y, f = (ax * dx + ay * dy) / l2; if (f <= 0) continue; const g = Math.min(1, f); if (Math.hypot(ax - dx * g, ay - dy * g) < s.solid + r) return true; }
  return false;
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
      if (pfDist[q] >= PF_INF) continue; const X = (q % W + 0.5) * PF_C, Y = (Math.floor(q / W) + 0.5) * PF_C, v = pfDist[q] + (pfRoza(e, X, Y) ? 1e6 : 0);
      if (v < bv && !losBlocked(e.x, e.y, X, Y)) { bv = v; best = q; }   // sin atravesar la pared y, si se puede, sin querer salir por entre dos postes
    }
    if (best < 0) return null;   // no hay camino: va recto (y rompe puertas o bloques)
    k = best; dv = pfDist[best]; stuck = true;
  }
  e.pfT = (e.pfT || 0) - 1;
  if (e.pfT <= 0 || e.pfLK !== k) { e.pfLK = k; const D = Math.hypot(P.x - e.x, P.y - e.y), f = Math.min(1, 110 / (D || 1)); e.pfLos = pfClear(e.x, e.y, P.x, P.y, e.r) && (D < 60 || !pfRoza(e, e.x + (P.x - e.x) * f, e.y + (P.y - e.y) * f)); if (e.pfLos) e.pfT = 6; }   // ¿te ve sin nada en medio?
  if (e.pfLos) return null;
  if (e.pfK === k && e.pfT > 0 && e.pfX !== undefined) return [e.pfX, e.pfY];
  // baja por la ruta hasta 10 casillas y se queda con la más lejana que ve en línea recta
  let cur = k, tx = (k % W + 0.5) * PF_C, ty = (Math.floor(k / W) + 0.5) * PF_C;
  if (!stuck) for (let step = 0; step < 10; step++) {   // pegado a una pared: primero sale a la casilla libre
    const nb = pfBest(cur); if (nb < 0) break;
    cur = nb;
    const cx = (cur % W + 0.5) * PF_C, cy = (Math.floor(cur / W) + 0.5) * PF_C;
    if (step === 0 || pfClear(e.x, e.y, cx, cy, e.r) && !pfRoza(e, cx, cy)) { tx = cx; ty = cy; } else break;
    if (pfDist[cur] === 0) break;
  }
  e.pfK = k; e.pfT = 8; e.pfX = tx; e.pfY = ty;   // se reaprovecha unos fotogramas mientras siga en la misma casilla
  return [tx, ty];
}
