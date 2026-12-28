'use strict';
// =============================================================== choques comunes: cuerpos contra muros, troncos, rocas, bordes y arena
// - `pushOutSolids(o)`: saca a un cuerpo de todo lo que toca a la vez (primero el contacto más hondo), sin dejarlo dentro de otra
//   cosa ni pasarlo al otro lado: lo que se ha movido de golpe se recorre a trocitos desde el último sitio bueno (`_okx`, `_oky`).
// - `mueveCuerpo(o, dx, dy)`: avanza sin atravesar nada (embestidas). `chqRecula`: hasta dónde llega un parpadeo.
// - `chqAsienta(o)`: tras un salto, teletransporte o viaje, lo deja en el sitio libre más cercano desde el que se puede salir andando.
const CHQ_G = 128, CHQ_M = 84, CHQ_LEJOS = 64;   // casilla, margen de cada casilla y paso a partir del cual es un traslado
let chqRej = new Map(), chqS = null, chqSn = -1, chqW = null, chqWn = -1, chqTodo = [];
function chqCerca(x, y, r) {   // muros y obstáculos que pueden tocar a un cuerpo; siempre en el mismo orden
  if (chqS !== solids || chqSn !== solids.length || chqW !== mapWalls || chqWn !== mapWalls.length) {
    chqS = solids; chqSn = solids.length; chqW = mapWalls; chqWn = mapWalls.length; chqRej = new Map(); chqTodo = [];
    const mete = (o, x0, y0, x1, y1) => { chqTodo.push(o); for (let i = Math.floor((x0 - CHQ_M) / CHQ_G); i <= Math.floor((x1 + CHQ_M) / CHQ_G); i++) for (let j = Math.floor((y0 - CHQ_M) / CHQ_G); j <= Math.floor((y1 + CHQ_M) / CHQ_G); j++) { const k = i * 4096 + j, l = chqRej.get(k); if (l) l.push(o); else chqRej.set(k, [o]); } };
    for (const w of mapWalls) if (!w.nocol) mete(w, w.x, w.y, w.x + w.w, w.y + w.h);
    for (const s of solids) mete(s, s.x - s.solid, s.y - s.solid, s.x + s.solid, s.y + s.solid);
  }
  return r > CHQ_M ? chqTodo : chqRej.get(Math.floor(x / CHQ_G) * 4096 + Math.floor(y / CHQ_G)) || [];
}
const CHQ = { p: 0, x: 0, y: 0, o: null };   // el contacto más hondo: cuánto, hacia dónde sale y con qué
function chqHondo(x, y, r, jug) {
  let p = 0, nx = 0, ny = 0, c = null;
  for (const s of chqCerca(x, y, r)) {
    if (s.solid !== undefined) {
      const dx = x - s.x, dy = y - s.y, m = s.solid + r, dd = dx * dx + dy * dy; if (dd >= m * m) continue;
      const d = Math.sqrt(dd), h = m - d; if (h > p) { p = h; c = s; if (d > 0.001) { nx = dx / d; ny = dy / d; } else { nx = 1; ny = 0; } }
    } else {
      const qx = clamp(x, s.x, s.x + s.w), qy = clamp(y, s.y, s.y + s.h), dx = x - qx, dy = y - qy, dd = dx * dx + dy * dy; if (dd >= r * r) continue;
      if (dd > 0.0001) { const d = Math.sqrt(dd); if (r - d > p) { p = r - d; c = s; nx = dx / d; ny = dy / d; } }
      else { const l = x - s.x, e = s.x + s.w - x, t = y - s.y, b = s.y + s.h - y, m = Math.min(l, e, t, b); if (r + m > p) { p = r + m; c = s; nx = m === l ? -1 : m === e ? 1 : 0; ny = nx ? 0 : m === t ? -1 : 1; } }
    }
  }
  if (jug) for (const b of blockList) if (b.world) {   // bloques del mundo: cuadrados, solo paran a los jugadores
    const ox = x - b.x, oy = y - b.y, hx = 20 + r - Math.abs(ox), hy = 20 + r - Math.abs(oy); if (hx <= 0 || hy <= 0) continue;
    if (Math.min(hx, hy) > p) { p = Math.min(hx, hy); c = b; if (hx < hy) { nx = ox < 0 ? -1 : 1; ny = 0; } else { nx = 0; ny = oy < 0 ? -1 : 1; } }
  }
  const borde = (h, a, b) => { if (h > p) { p = h; nx = a; ny = b; c = WORLD; } };
  borde(r - x, 1, 0); borde(x - WORLD.w + r, -1, 0); borde(r - y, 0, 1); borde(y - WORLD.h + r, 0, -1);
  if (game && game.arena) { const a = game.arena, dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy); if (d > 0) borde(d - a.r + r + 4, -dx / d, -dy / d); }
  CHQ.x = nx; CHQ.y = ny; CHQ.o = c; return CHQ.p = p;
}
function chqSaca(o, jug) {   // resuelve los contactos de uno en uno, del más hondo al menos; devuelve cuántas cosas distintas tocaba (o -1 si no cabe)
  let n = 0, c0 = null;
  for (let i = 0; i < 18; i++) { const p = chqHondo(o.x, o.y, o.r, jug); if (p < 0.02) return n; if (CHQ.o !== c0) { n++; c0 = CHQ.o; } o.x += CHQ.x * (p + 0.005); o.y += CHQ.y * (p + 0.005); }
  return chqHondo(o.x, o.y, o.r, jug) < 0.4 ? n : -1;
}
// Un enemigo gordo choca con el escenario con algo menos de cuerpo del que se le ve, y si toca dos cosas a la vez se encoge un poco más para pasar.
// Así cabe por todos los pasos por los que lo manda la ruta (102-rutas.js da por cerrado lo que mide menos de 2 × CHQ_MIN).
const CHQ_MIN = 17, chqCuerpo = r => Math.min(r, 10 + r * 0.4);
function pushOutSolids(o, ajeno) {
  if (o.c || !o.t || o.type === 'jefe') { chqEmpuja(o, ajeno); return; }
  const R = o.r, m = chqCuerpo(R); let r = Math.min(m, o._rc || m);
  if (r < m && o._okx !== undefined && chqHondo(o.x, o.y, Math.min(m, r + 0.8), false) < 0.1) r = Math.min(m, r + 0.12);   // ya hay sitio: vuelve a su tamaño
  o.r = r; const n = chqEmpuja(o, ajeno); o.r = R; if (n > 1 || n < 0) r = Math.max(Math.min(m, CHQ_MIN), r - 0.5);
  o._rc = r;
}
function chqEmpuja(o, ajeno) {   // `ajeno`: lo ha movido otra cosa (no sus pasos), así que ni resbala ni se planta
  const jug = !!o.c, r = o.r || 0, vuela = jug && (o.jump || o.zip || o.projRun || o.sgFly > 0 || o.bkUlt > 0);
  if (vuela) { o._okx = undefined; if (game.arena) keepInArena(o, game.arena); return 0; }   // va por el aire: se asienta al caer
  if (o._okx === undefined) { chqAsienta(o); return 0; }
  const tx = o.x, ty = o.y, ax = o._okx, ay = o._oky, d = Math.hypot(tx - ax, ty - ay);
  if (d > (jug ? CHQ_LEJOS : 160)) { chqAsienta(o); return 0; }
  const n = d > r * 0.6 ? Math.ceil(d / Math.max(4, r * 0.5)) : 1; o.x = ax; o.y = ay; let toca = 0;
  for (let i = 0; i < n; i++) {
    const px = o.x, py = o.y; o.x += (tx - ax) / n; o.y += (ty - ay) / n;
    const hay = chqSaca(o, jug); toca = hay < 0 ? -1 : toca < 0 ? -1 : Math.max(toca, hay);
    if (hay < 0) { if (chqHondo(px, py, r, jug) < 0.4) { o.x = px; o.y = py; } else { chqAsienta(o); return -1; } break; }   // no cabe: se queda donde estaba
    if (!jug || ajeno || !o.moving || o._mdx === undefined) continue;
    if (hay > 0) { const v = Math.hypot(o.x - px, o.y - py), k = d / n / v; if (k < 0.9) { const x = px + (o.x - px) * k, y = py + (o.y - py) * k; if (chqHondo(x, y, r, true) < 0.4) { o.x = x; o.y = y; } } }   // salir de una esquina no da velocidad
    if (hay === 1) chqResbala(o, px, py, d / n);
    else if (hay > 1 && (o.x - px) * o._mdx + (o.y - py) * o._mdy < d / n * 0.15 && chqHondo(px, py, r, true) < 0.05) { o.x = px; o.y = py; break; }   // rincón: si empujar no lleva a ningún sitio, quieto
  }
  if (jug && !ajeno && o.moving && o._sl) {   // va y viene en un rincón (vuelve casi al sitio de hace dos pasos): se queda apoyado, quieto
    const v = Math.hypot(o.x - ax, o.y - ay); if (v > 0.3 && o._slX !== undefined && Math.hypot(o.x - o._slX, o.y - o._slY) < v * 0.35) { o._slF = 2; o.x = ax; o.y = ay; }
    o._slX = ax; o._slY = ay;
  }
  o._okx = o.x; o._oky = o.y; return toca;
}
// de frente contra un tronco o una roca: resbala por un lado en vez de quedarse clavado, sin ir nunca más deprisa que andando
function chqResbala(o, px, py, paso) {
  if (!o.moving || o._mdx === undefined || paso < 0.01) return;
  let s = null, ux = 0, uy = 0; for (const q of chqCerca(o.x, o.y, o.r)) if (q.solid !== undefined) { const dx = o.x - q.x, dy = o.y - q.y, d = Math.hypot(dx, dy); if (d < q.solid + o.r + 0.05) { s = q; ux = dx / (d || 1); uy = dy / (d || 1); break; } }
  let lado = 0; if (!s) for (const q of chqCerca(o.x, o.y, o.r)) if (q.w !== undefined && (q.w <= 64 || q.h <= 64)) {   // un puesto o un poste rectangular y estrecho se rodea igual; un muro largo, no
    const nx = clamp(o.x, q.x, q.x + q.w), ny = clamp(o.y, q.y, q.y + q.h), dx = o.x - nx, dy = o.y - ny, d = Math.hypot(dx, dy); if (d > o.r + 0.05 || d < 0.01) continue;
    const enX = Math.abs(dy) > Math.abs(dx); if ((enX ? q.w : q.h) > 64) continue; s = q; ux = dx / d; uy = dy / d; lado = enX ? (o.x - q.x - q.w / 2) * -uy : (o.y - q.y - q.h / 2) * ux; break; }
  if (!s || -(ux * o._mdx + uy * o._mdy) <= 0.9) return;
  const t0 = -uy * o._mdx + ux * o._mdy; if (o._slT === undefined || Math.abs(game.t - o._slT) > 0.25) { o._sl = (Math.abs(t0) < 0.05 && lado ? lado : t0) >= 0 ? 1 : -1; o._slF = 0; } o._slT = game.t;
  if (o._slF === 2) return;   // rincón: solo se apoya
  const x = o.x, y = o.y, hecho = Math.hypot(x - px, y - py) * Math.sign(((x - px) * -uy + (y - py) * ux) * o._sl || 1), falta = Math.min(paso, 0.9 * paso - hecho); if (falta <= 0) return;
  const prueba = l => { o.x = x - uy * l * falta; o.y = y + ux * l * falta; const h = chqSaca(o, true), X = o.x, Y = o.y; let ok = h >= 0 && h <= 1 && Math.hypot(X - x, Y - y) > falta * 0.5;
    if (ok) { o.x += o._mdx * paso; o.y += o._mdy * paso; ok = chqSaca(o, true) >= 0 && ((o.x - x) * -uy + (o.y - y) * ux) * l > falta * 0.5; }   // si el siguiente paso lo devolviera, es un rincón: quieto
    o.x = ok ? X : x; o.y = ok ? Y : y; return ok; };
  if (prueba(o._sl)) return;
  if (!o._slF) { o._slF = 1; o._sl = -o._sl; }   // por ese lado está cerrado: una sola vez prueba el otro
}
function mueveCuerpo(o, dx, dy) {   // avanza parándose (o resbalando) en lo que encuentre
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / Math.max(4, o.r * 0.5)));
  if (o.flight) { o.x = clamp(o.x + dx, o.r, WORLD.w - o.r); o.y = clamp(o.y + dy, o.r, WORLD.h - o.r); return; }
  for (let i = 0; i < n; i++) { o.x += dx / n; o.y += dy / n; pushOutSolids(o); }
}
// zonas por las que se puede andar con un cuerpo de radio r (casillas de 8): las puertas cuentan como abiertas. Se calcula al hacer falta
const CHQ_Z = 8; let chqZonas = new Map(), chqZs = null, chqZw = null, chqZn = -1;
function chqMapa(r) {
  if (chqZs !== solids || chqZw !== mapWalls || chqZn !== mapWalls.length + solids.length) { chqZonas = new Map(); chqZs = solids; chqZw = mapWalls; chqZn = mapWalls.length + solids.length; }
  r = Math.round(r); let Q = chqZonas.get(r); if (Q) return Q;
  const C = CHQ_Z, W = Math.ceil(WORLD.w / C), H = Math.ceil(WORLD.h / C), Z = new Int32Array(W * H), fuera = game && game.gates || [];
  const marca = (x0, y0, x1, y1, f) => { const i0 = Math.max(0, Math.floor(x0 / C)), i1 = Math.min(W - 1, Math.ceil(x1 / C)); for (let j = Math.max(0, Math.floor(y0 / C)), j1 = Math.min(H - 1, Math.ceil(y1 / C)); j <= j1; j++) for (let i = i0; i <= i1; i++) if (f(i * C + 4, j * C + 4)) Z[j * W + i] = -1; };
  for (const s of solids) { const R = s.solid + r; marca(s.x - R, s.y - R, s.x + R, s.y + R, (x, y) => (x - s.x) ** 2 + (y - s.y) ** 2 < R * R); }
  for (const w of mapWalls) if (!w.nocol && !w.door && !fuera.includes(w)) { const R = r; marca(w.x - R, w.y - R, w.x + w.w + R, w.y + w.h + R, (x, y) => (x - clamp(x, w.x, w.x + w.w)) ** 2 + (y - clamp(y, w.y, w.y + w.h)) ** 2 < R * R); }
  const e = Math.ceil((r - 4) / C); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (i < e || j < e || i >= W - e || j >= H - e) Z[j * W + i] = -1;
  if (curBiome === 'tren' || curBiome === 'barco') for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (!onPlatform(i * C + 4, j * C + 4, 0)) Z[j * W + i] = -1;   // lo de fuera de los vagones o de la cubierta no es suelo
  let n = 0, gr = 0, mas = 0; const cola = new Int32Array(W * H);
  for (let k = 0; k < Z.length; k++) { if (Z[k]) continue; n++; let a = 0, b = 0; cola[b++] = k; Z[k] = n;
    while (a < b) { const q = cola[a++], i = q % W; if (i && !Z[q - 1]) { Z[q - 1] = n; cola[b++] = q - 1; } if (i < W - 1 && !Z[q + 1]) { Z[q + 1] = n; cola[b++] = q + 1; } if (q >= W && !Z[q - W]) { Z[q - W] = n; cola[b++] = q - W; } if (q + W < Z.length && !Z[q + W]) { Z[q + W] = n; cola[b++] = q + W; } }
    if (b > mas) { mas = b; gr = n; } }
  chqZonas.set(r, Q = { W, H, Z, gr }); return Q;
}
function chqSale(x, y, r) {   // ¿desde aquí se llega andando a la parte grande del mapa?
  const Q = chqMapa(r), i = Math.floor(x / CHQ_Z), j = Math.floor(y / CHQ_Z);
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (i + a >= 0 && j + b >= 0 && i + a < Q.W && j + b < Q.H && Q.Z[(j + b) * Q.W + i + a] === Q.gr) return true;
  return false;
}
function chqVale(x, y, r, jug) { return chqHondo(x, y, r, jug) < 0.4 && !(curBiome === 'coliseo' && Math.hypot(x - COLI.x, y - COLI.y) > COLI.R - r) && (!jug || (chqSale(x, y, r) && onPlatform(x, y, 0))); }
function sitioLibre(x, y, r, jug = true) {   // el sitio válido más cercano a un punto, o null
  if (chqVale(x, y, r, jug)) return { x, y };
  for (let R = 6; R < 700; R += R < 120 ? 6 : 16) for (let k = 0, n = Math.max(8, Math.round(R * 0.6)); k < n; k++) { const a = k * TAU / n, X = x + Math.cos(a) * R, Y = y + Math.sin(a) * R; if (chqVale(X, Y, r, jug)) return { x: X, y: Y }; }
  return null;
}
function chqAsienta(o) {
  const jug = !!o.c, x = o.x, y = o.y; if (jug && !onPlatform(x, y, 0) && !game.arena) o._cayo = true;   // ha caído fuera del tren o de la cubierta: `platformUpdate` le cobra el golpe
  if (chqSaca(o, jug) < 0 || Math.hypot(o.x - x, o.y - y) > 40 || (jug && !(chqSale(o.x, o.y, o.r) && onPlatform(o.x, o.y, 0)))) { const q = sitioLibre(x, y, o.r, jug); if (q) { o.x = q.x; o.y = q.y; } }
  o._okx = o.x; o._oky = o.y;
}
function chqRecula(o, tx, ty, ver) {   // el punto más lejano del camino donde cabe; `ver`: sin cruzar nada
  const d = Math.hypot(tx - o.x, ty - o.y) || 1, ux = (tx - o.x) / d, uy = (ty - o.y) / d;
  for (let k = d; k > 4; k -= 6) { const x = o.x + ux * k, y = o.y + uy * k; if (chqVale(x, y, o.r, !!o.c) && !(ver && losBlocked(o.x, o.y, x, y))) return { x, y }; }
  return { x: o.x, y: o.y };
}
// ---------- la arena del jefe: dónde se abre y qué pasa con los muros que caen dentro
const AR = { muros: [], a: 0 };   // muros que ahora no paran (se ven como un velo) y cuánto se ve el velo
function arSitio(x, y, R) {   // el centro con más sitio libre para un personaje grande, a menos de 700 unidades y a poder ser sin muros
  const Q = chqMapa(26), C = CHQ_Z, L = (v, m) => clamp(v, R + 40, m - R - 40); let mejor = null, mv = -9;
  const libre = (cx, cy) => { let a = 0, t = 0; for (let j = -R + 40; j < R - 30; j += 32) for (let i = -R + 40; i < R - 30; i += 32) { if (i * i + j * j > (R - 30) ** 2) continue; t++; if (Q.Z[Math.floor((cy + j) / C) * Q.W + Math.floor((cx + i) / C)] === Q.gr) a++; } return a / t; };
  for (const d of [260, 0, 130, 400, 550, 700]) for (let k = 0; k < (d ? 12 : 1); k++) {
    const a = Math.atan2(WORLD.h / 2 - y, WORLD.w / 2 - x) + k * TAU / 12, cx = L(x + Math.cos(a) * d, WORLD.w), cy = L(y + Math.sin(a) * d, WORLD.h), lejos = Math.hypot(cx - x, cy - y);
    let n = 0; for (const w of mapWalls) if (!w.nocol && rectNearCircle(w, cx, cy, R + 40)) n++; for (const b of blockList) if (b.world && Math.hypot(b.x - cx, b.y - cy) < R) n += 0.5;
    const v = libre(cx, cy) - (n ? 0.12 + Math.min(0.2, n * 0.01) : 0) - lejos / 5000 - (lejos > R - 60 ? 0.05 : 0) - (Math.hypot(WORLD.w / 2 - cx, WORLD.h / 2 - cy) > 1400 ? 0.01 : 0);
    if (v > mv) { mv = v; mejor = [cx, cy]; }
  }
  return mejor;
}
function arLimpia(L) { const a = game && game.arena; return a ? L.filter(w => !rectNearCircle(w, a.x, a.y, a.target + 40)) : L; }
function arManda() { if (net.role === 'host' && players.length > 1) netSend({ k: 'walls', w: mapWalls.map(wallPack) }); }
function arVelo(antes) { const k = w => w.x + ',' + w.y + ',' + w.w + ',' + w.h, S = new Set(mapWalls.map(k)); AR.muros = mapWalls.length < antes.length ? antes.filter(w => w.inv && !S.has(k(w))) : AR.muros; AR.fuera = mapWalls.length < antes.length; }
function arAbre() { const v = mapWalls, L = arLimpia(v); game.arW = null; if (L.length === v.length) return; game.arW = v.filter(w => !L.includes(w)); mapWalls = L; arVelo(v); arManda(); }
function arCierra() { const L = game.arW; game.arW = null; if (!L) return; const v = mapWalls; mapWalls = v.concat(L.filter(w => !v.includes(w) && !(w.door && w.open))); arVelo(v); arManda(); }
function arMuros(cx, cy) {   // los muros de la foto que el combate ha abierto: se apagan y se deshacen en luz, para que se vea que se puede pasar (y se rehacen al terminar)
  if (AR.bio !== curBiome || !AR.muros.length) { AR.bio = curBiome; if (!game.arena) AR.muros = []; AR.a = 0; AR.t = game.t; if (!AR.muros.length) return; }
  const dt = clamp(game.t - AR.t, 0, 0.1), quiere = AR.fuera && (game.arena || !game.arW) ? 1 : 0; AR.t = game.t; AR.a += (quiere - AR.a) * Math.min(1, dt * 4); if (!quiere && AR.a < 0.03) { AR.muros = []; return; }
  const C = (typeof EF_CERCO !== 'undefined' && EF_CERCO[game.boss && game.boss.kind || efCerco.k]) || ['#a56bff', '#5f7bff', '160,110,255'], low = OPT.fx === 'bajo', a = AR.a, luz = cdSoft(C[2]), bl = cdSoft('255,255,255');
  ctx.save();
  for (const w of AR.muros) {
    const x = w.x - cx, y = w.y - cy; if (x > VW + 40 || y > VH + 40 || x + w.w < -40 || y + w.h < -40) continue;
    const hz = w.w >= w.h, L = hz ? w.w : w.h, G = hz ? w.h : w.w, mx = x + w.w / 2, my = y + w.h / 2;
    ctx.globalAlpha = a * 0.62; ctx.fillStyle = '#0b0720'; ctx.beginPath(); ctx.roundRect(x - 2, y - 2, w.w + 4, w.h + 4, 7); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * (0.4 + 0.1 * Math.sin(game.t * 2 + w.x)); const m = Math.min(46, G * 0.9);
    ctx.drawImage(luz, x - m, y - m, w.w + m * 2, w.h + m * 2);
    const n = Math.min(low ? 6 : 26, Math.ceil(L / (low ? 60 : 24) * Math.max(1, G / 60)));   // motas que suben del muro deshecho
    for (let i = 0; i < n; i++) { const s = w.x * 7 + w.y * 13 + i, u = (game.t * (0.25 + 0.25 * srnd(s, 911)) + srnd(s, 912)) % 1, p = srnd(s, 913) - 0.5, q = srnd(s, 914) - 0.5, X = mx + (hz ? p * L : q * G) + Math.sin(u * 5 + i) * 5, Y = my + (hz ? q * G : p * L) - u * 22, r = (3 + 6 * srnd(s, 915)) * (1 - u * 0.6); ctx.globalAlpha = a * Math.sin(u * Math.PI) * 0.9; ctx.drawImage(i % 3 ? luz : bl, X - r, Y - r, r * 2, r * 2); }
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}
function chqPinta(cx, cy) {   // Laboratorio, «Ver los choques»: rojo para el paso y los disparos, azul solo el paso (agua, muretes), naranja puertas; en morado, por donde no cabe tu personaje
  const g = ctx, Q = chqMapa(P.r), C = CHQ_Z, S = 1 / DPR; g.save(); g.lineWidth = Math.max(1.5, S * 2);
  g.fillStyle = 'rgba(150,60,220,.3)'; for (let j = Math.max(0, Math.floor(cy / C)); j < Math.min(Q.H, (cy + VH) / C + 1); j++) for (let i = Math.max(0, Math.floor(cx / C)), a = -1; i <= Math.min(Q.W, Math.floor((cx + VW) / C) + 1); i++) { const m = i < Q.W && Q.Z[j * Q.W + i] !== Q.gr; if (m && a < 0) a = i; if (!m && a >= 0) { g.fillRect(a * C - cx, j * C - cy, (i - a) * C, C); a = -1; } }
  const pon = (col, f) => { g.beginPath(); f(); g.fillStyle = col.replace('1)', '.28)'); g.fill(); g.strokeStyle = col; g.stroke(); };
  for (const [low, col] of [[false, 'rgba(255,60,60,1)'], [true, 'rgba(60,190,255,1)']]) pon(col, () => { for (const s of solids) { const x = s.x - cx, y = s.y - cy, r = s.solid; if (!!s.low !== low || x < -r || y < -r || x > VW + r || y > VH + r) continue; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } });
  pon('rgba(255,60,60,1)', () => { for (const w of mapWalls) if (!w.nocol && !w.door) g.rect(w.x - cx, w.y - cy, w.w, w.h); for (const b of blockList) g.rect(b.x - 20 - cx, b.y - 20 - cy, 40, 40); });
  pon('rgba(255,170,40,1)', () => { for (const w of mapWalls) if (w.door) g.rect(w.x - cx, w.y - cy, w.w, w.h); });
  g.strokeStyle = '#fff'; g.beginPath(); for (const o of players.concat(enemies)) if (!o.dead) { const r = o.c || !o.t || o.type === 'jefe' ? o.r : o._rc || chqCuerpo(o.r); g.moveTo(o.x - cx + r, o.y - cy); g.arc(o.x - cx, o.y - cy, r, 0, TAU); } g.stroke(); g.restore();
}
