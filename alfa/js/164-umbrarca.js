'use strict';
// =============================================================== Maestro de las Sombras · id `umbrarca` (prefijo `um`)
// Una sombra viva: derriba enemigos, absorbe sus sombras (hasta seis, una fisura de luz por cada una) y decide cuándo gastarlas.
//  · Básico «Garra del umbral»: una grieta sale de la mano, corre por el suelo y brotan garras bajo hasta tres rivales del cono.
//  · Pasiva «Absorción»: solo las bajas de sus propios golpes. La última deja una marca en el suelo 6 s.
//  · Habilidad «Paso umbrío»: salta a una marca si la apunta, o hasta 134 unidades. Deja una marca de vuelta y golpea al llegar.
//  · C «Corte de espectros»: un espectro, y uno más por cada tres sombras. Q «Dominio del eclipse»: círculo que frena y tres espectros más.
// Campos que viajan: umS (sombras), umX/umY/umT (marca de la baja), umRX/umRY/umRT (marca de vuelta), umQ (dominio), umA/umAs (ataque y
// brazo), umJ/umJX/umJY (salto). Los espectros son zonas `evoz` con `fx: 'umesp'`.
const UM_MARCA = 6, UM_R = 164, UM_PASO = 134, UM_VUELVE = 219, UM_GOLPE = 72;

// ---------------------------------------------------------------- acompañantes temporales (espectros y dobles de pelo): zonas sin cuerpo que mueve su dueño
function acPon(fx, x, y, life, o) { zones.push(Object.assign({ type: 'evoz', fx, x, y, r: 14, t: 0, life, tick: 1e9, dps: 0, slow: 0, col: '#8b7cf6', hp: 0, cd: 0.35 + Math.random() * 0.2 }, o)); }
const acMios = fx => zones.filter(z => z.fx === fx && z.o === P && z.t < z.life);
function acPose(z, ang, golpe) { if (golpe) z.nk = ((z.nk || 0) + 1) % 90 + 1; z.hp = (z.nk || 0) * 1000 + Math.round((((ang % TAU) + TAU) % TAU) * 100); }   // rumbo y número de golpe en una sola cifra: es lo que se manda de cada zona en marcha
function acLee(z) { const n = Math.floor((z.hp || 0) / 1000), s = z._s || (z._s = { x: z.x, y: z.y, a: 0, n, at: -9 }); if (n !== s.n) { s.n = n; s.at = z.t; } const d = Math.min(1, (game.t - (s.t || game.t)) * 16); s.t = game.t; if (Math.hypot(z.x - s.x, z.y - s.y) > 160) { s.x = z.x; s.y = z.y; } s.vx = (z.x - s.x) * d; s.vy = (z.y - s.y) * d; s.x += s.vx; s.y += s.vy; s.a += angDiff((z.hp || 0) % 1000 / 100, s.a) * Math.min(1, d * 1.4); return s; }
// mueve a los acompañantes `L` y los hace pegar. c: { ve velocidad, al alcance, cd, dmg, lejos, n cuántos toca, son }. Nunca absorben, recogen ni frenan a nadie
function acMueve(L, dt, c) {
  const visto = new Set(); L.forEach((z, i) => {
    z.cd -= dt; if (z.t < (c.nace || 0)) { acPose(z, P.angle); return; } let e = z._e; if (e && (e.dead || e.charm > 0 || e.inv > 0 || d2(e.x, e.y, P.x, P.y) > (c.lejos + 60) ** 2)) e = null;
    if (!e || (z._b = (z._b || 0) - dt) <= 0) { z._b = 0.4; let m = 1e9; e = null; for (const q of enemies) { if (q.dead || q.charm > 0 || q.inv > 0 || d2(q.x, q.y, P.x, P.y) > c.lejos ** 2) continue; const d = Math.hypot(q.x - z.x, q.y - z.y) + (visto.has(q) ? (c.sep ? 170 : 90) : 0); if (d < m && !losBlocked(z.x, z.y, q.x, q.y)) { m = d; e = q; } } }
    z._e = e; let tx, ty, a; const g = i / L.length * TAU + game.t * 0.5;
    if (e) { visto.add(e); a = Math.atan2(e.y - z.y, e.x - z.x); const w = e.r + c.al * 0.55, k = Math.atan2(-0.62 - 0.3 * (i >> 1), (e.x >= P.x ? 1 : -1) * (i & 1 ? -1 : 1)) + 0.16 * Math.sin(game.t + i);   // por encima del rival y a un lado: así da la cara a la cámara y no lo tapa
      tx = e.x + Math.cos(k) * w; ty = e.y + Math.sin(k) * w; const px = tx - P.x, py = ty - P.y, pd = Math.hypot(px, py) || 1, sp = c.sep || 0; if (pd < sp) { tx = P.x + px / pd * sp; ty = P.y + py / pd * sp; } if (sp && i) { const w0 = L[0], wx = tx - w0.x, wy = ty - w0.y, wd = Math.hypot(wx, wy) || 1; if (wd < 64) { tx += (wx / wd || 1) * (64 - wd); ty += wy / wd * (64 - wd); } } } else { tx = P.x + Math.cos(g) * 58; ty = P.y + Math.sin(g) * 58; a = P.angle; }
    const dx = tx - z.x, dy = ty - z.y, d = Math.hypot(dx, dy); if (d > 3) { const v = Math.min(d, c.ve * dt * (d > 300 ? 2 : 1)); z.x = clamp(z.x + dx / d * v, 14, WORLD.w - 14); z.y = clamp(z.y + dy / d * v, 14, WORLD.h - 14); if (!e) a = Math.atan2(dy, dx); }
    if (c.sep && i) { const w = L[0], wx = z.x - w.x, wy = z.y - w.y, wd = Math.hypot(wx, wy) || 1, f = Math.min(66 - wd, 260 * dt); if (f > 0) { z.x = clamp(z.x + (wx / wd || 1) * f, 14, WORLD.w - 14); z.y = clamp(z.y + wy / wd * f, 14, WORLD.h - 14); } }   // los dos dobles se reconocen: nunca uno encima del otro
    if (e && z.cd <= 0 && Math.hypot(e.x - z.x, e.y - z.y) < e.r + c.al) {
      z.cd = c.cd; acPose(z, a, true); let n = c.n; const da = q => { const q0 = Math.hypot(q.x - z.x, q.y - z.y) || 1; damageEnemy(q, c.dmg * P.wDmg); if (!q.dead && q.type !== 'jefe') { q.x += (q.x - z.x) / q0 * 4; q.y += (q.y - z.y) / q0 * 4; } };
      da(e); if (--n > 0) for (const q of enemies) if (n > 0 && q !== e && !q.dead && !(q.charm > 0) && Math.hypot(q.x - z.x, q.y - z.y) < q.r + c.al && Math.abs(angDiff(Math.atan2(q.y - z.y, q.x - z.x), a)) < 1.1) { da(q); n--; }
      if (!((P._acS || 0) > game.t)) { P._acS = game.t + 0.16; sfx(c.son); }   // seis golpes a la vez suenan como uno
    } else acPose(z, a);
  });
}
function acAire(cx, cy) {   // se pintan a la altura de los aliados
  for (const z of zones) if ((z.fx === 'umesp' || z.fx === 'rbdob') && t3HeAcomp(z, cx, cy)) continue; else if (z.fx === 'umesp') umEspectro(ctx, z, cx, cy); else if (z.fx === 'rbdob') rbDoble(ctx, z, cx, cy);
}

// ---------------------------------------------------------------- reglas
const umPrisa = () => 1 / (P.c.fireRate * P.rateMult * (P.fury > 0 ? 1.3 : 1) * (P.rushBuff > 0 ? 2 : 1) * rateBonus());
const umVale = e => !e.dead && !(e.charm > 0);
const umCaza = e => e.type !== 'jefe' && !e.dummy && e.dhc === undefined && !e.dhBoss && !e._umB;   // de quién se puede quedar la sombra
function umDa(e, dmg, ux, uy, kb) {   // golpe propio: si lo derriba, se queda con su sombra (una sola vez y solo su autor)
  if (e.dead) return; const x = e.x, y = e.y, ok = umCaza(e); onHit(e, dmg, ux, uy, kb); if (e.dead && ok) { e._umB = 1; umAbsorbe(e, x, y); }
}
function umAbsorbe(e, x, y) {
  if (P.dead) return; const antes = P.umS || 0; P.umS = Math.min(6, antes + 1);
  const o = { x, y, r: P.r, c: P.c }, q = chqVale(x, y, P.r, true) ? o : chqSaca(o, true) >= 0 && Math.hypot(o.x - x, o.y - y) < 44 && chqVale(o.x, o.y, P.r, true) ? o : null;
  if (q) { P.umX = q.x; P.umY = q.y; P.umT = UM_MARCA + (P.umMem || 0); }
  if (P.umQ > 0 && P.umNoche) { const m = Math.min(0.5, 4 - (P.umQx || 0)); if (m > 0) { P.umQx = (P.umQx || 0) + m; P.umQ += m; } }
  if (P.umCura) heal(P.umCura); rfx({ k: 'umfrag', x, y, q: P, n: P.umS, life: 0.46, s: Math.floor(Math.random() * 99) }); if (!((P._umAS || 0) > game.t)) { P._umAS = game.t + 0.09; sfx('umabs'); }
}
function umGarra() {
  if (P.fireCd > 0) return false; P.fireCd = umPrisa();
  const Q = P, vj = P._vj, R = UM_R * P.reachMult, a0 = P.angle, dmg = P.c.dmg * 1.15 * P.wDmg, L = []; P.umAs = P.umAs === 1 ? -1 : 1; P.umA = game.t;
  for (const e of enemies) { if (!umVale(e)) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; if (d - e.r > R) continue; const f = Math.abs(angDiff(Math.atan2(dy, dx), a0)); if (f > 0.6 + Math.atan2(e.r, d)) continue; if (losBlocked(P.x, P.y, e.x - dx / d * e.r * 0.8, e.y - dy / d * e.r * 0.8)) continue; L.push([d + f * 70, e, d]); }
  L.sort((a, b) => a[0] - b[0]); L.length = Math.min(L.length, 3 + (P.umMas || 0)); const mx = P.x + Math.cos(a0 + P.umAs * 0.5) * 26, my = P.y + Math.sin(a0 + P.umAs * 0.5) * 26, sd = Math.floor(Math.random() * 900);
  if (!L.length) { const d = rayClip(P.x, P.y, a0, Math.min(R, Math.max(70, Math.hypot(P.aimX - P.x, P.aimY - P.y)))), x = P.x + Math.cos(a0) * d, y = P.y + Math.sin(a0) * d; umSurca(mx, my, x, y, sd, 1); }
  L.forEach(([, e, d], i) => {
    const v = 0.04 + Math.min(d, R) / 1250; umSurca(mx, my, e.x, e.y, sd + i * 31, 0);
    later(v, () => { if (Q.dead || Q._vj !== vj || e.dead) return; const k = Math.hypot(e.x - P.x, e.y - P.y) || 1; rfx({ k: 'umbrota', x: e.x, y: e.y, r: e.r, a: Math.atan2(e.y - P.y, e.x - P.x), life: 0.42, s: sd + i }); umDa(e, dmg, (e.x - P.x) / k, (e.y - P.y) / k, P.c.knock); });
  });
  sfx('umgarra'); stats.shots++; return true;
}
function umMano(Q, s) { { const p = t3HePunto(Q, s > 0 ? 'handr' : 'handl'); if (p) return [p.x, p.y + p.h * T3_S]; }   // la punta de los dedos del brazo que ataca, con la misma cuenta que lo dibuja
  const r = Q.c.r * VIS_SCALE, u = game.t - (Q.umA || -9), k = u < 0.34 ? Math.min(1, u / 0.05) * (1 - acSuave(u, 0.13, 0.34)) : 0, g = Q.angle + (Q._vd ? Q._vd.sh : 0) - s * k * 0.2, a = g + s * (0.45 - 0.62 * k), L = 2.75 * (0.62 + 0.42 * k) * r, y = s * r * 0.8;
  return [Q.x - Math.sin(g) * y + Math.cos(a) * L, Q.y + Math.cos(g) * y + Math.sin(a) * L];
}
function umSurca(x0, y0, x1, y1, s, solo) { kfx({ k: 'umgri', x: x0, y: y0, x1, y1, s, life: 0.85, v: solo, q: P, m: P.umAs }); if (solo) rfx({ k: 'umbrota', x: x1, y: y1, r: 9, a: Math.atan2(y1 - y0, x1 - x0), life: 0.42, s, w: 0.04 + Math.hypot(x1 - x0, y1 - y0) / 1250 }); }
// hasta dónde llega el paso hacia (tx, ty) con el cuerpo real: resbala en lo que roza y se para en lo que tiene delante
function umBarre(Q, tx, ty) {
  const o = { x: Q.x, y: Q.y, r: Q.r, c: Q.c, _okx: Q.x, _oky: Q.y }, d = Math.hypot(tx - o.x, ty - o.y), n = Math.max(1, Math.ceil(d / 7)), dx = (tx - o.x) / n, dy = (ty - o.y) / n; let bx = o.x, by = o.y;
  for (let i = 0; i < n; i++) { o.x += dx; o.y += dy; pushOutSolids(o, true); if (chqVale(o.x, o.y, o.r, true)) { bx = o.x; by = o.y; } }
  return { x: bx, y: by, d: Math.hypot(bx - Q.x, by - Q.y) };
}
const umMarcas = Q => [Q.umT > 0 && { x: Q.umX, y: Q.umY, k: 1 }, Q.umRT > 0 && { x: Q.umRX, y: Q.umRY, k: 2 }].filter(Boolean);
function umDestino(Q) {   // dónde caería ahora mismo. Con autoapuntado (móvil) manda hacia dónde te mueves
  const auto = Q.autoAim || Q.apunta, a = auto && Q.moving && Q._mdx !== undefined ? Math.atan2(Q._mdy, Q._mdx) : Q.angle, R = UM_VUELVE * (Q.umMem ? 1.15 : 1); let mejor = null, bd = 1e9, mal = null;
  for (const m of umMarcas(Q)) { const d = Math.hypot(m.x - Q.x, m.y - Q.y); if (d < 24 || d > R) continue; const w = auto ? Math.abs(angDiff(Math.atan2(m.y - Q.y, m.x - Q.x), a)) / 0.42 : Math.hypot(Q.aimX - m.x, Q.aimY - m.y) / 46; if (w > 1 || w > bd) continue; const q = umBarre(Q, m.x, m.y); if (Math.hypot(q.x - m.x, q.y - m.y) < 12) { mejor = { x: m.x, y: m.y, k: m.k, d }; bd = w; } else mal = m; }
  if (mejor) return mejor; const d = auto ? UM_PASO : Math.min(UM_PASO, Math.max(40, Math.hypot(Q.aimX - Q.x, Q.aimY - Q.y))), q = umBarre(Q, Q.x + Math.cos(a) * d, Q.y + Math.sin(a) * d); q.k = 0; q.mal = mal; return q;
}
function umPaso() {
  const t = umDestino(P), sx = P.x, sy = P.y; if (t.d < 14) { P.abCd = 0.25; addText(P.x, P.y - 44, t.mal ? 'La marca está al otro lado' : 'No hay sitio para pasar', '#c9c2ff', 14, true, 0.8); return; }
  P.x = t.x; P.y = t.y; P._okx = t.x; P._oky = t.y; P.umJ = game.t; P.umJX = sx; P.umJY = sy;
  if (t.k === 1) P.umT = 0; P.umRX = sx; P.umRY = sy; P.umRT = UM_MARCA + (P.umMem || 0);
  const R = UM_GOLPE * (P.evoAb ? 1.3 : 1), dmg = 26 * P.wDmg * (P.evoAb ? 1.4 : 1); kfx({ k: 'umcae', x: t.x, y: t.y, r: R, life: 0.62, s: Math.floor(Math.random() * 99) }); kfx({ k: 'umvia', x: t.x, y: t.y, x0: sx, y0: sy, a: P.angle, life: 0.42 });
  for (const e of enemies.slice()) { if (!umVale(e)) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; if (d - e.r > R || losBlocked(P.x, P.y, e.x - dx / d * e.r * 0.8, e.y - dy / d * e.r * 0.8)) continue; umDa(e, dmg, dx / d, dy / d, 14); if (P.evoAb && !e.dead) e.slow = Math.max(e.slow || 0, 1.2); }
  game.shake = Math.max(game.shake, 3); sfx('umpaso');
}
const UM_LLAMA = 62;   // a qué distancia salen: con 40 se montaban encima de él y no se distinguían
function umCorte() {
  const S = P.umS || 0, mas = Math.min(2, Math.floor(S / 3)); for (const z of acMios('umesp')) if (!z.dom) z.life = z.t; P.umS = S - mas * 3;
  for (let i = 0; i <= mas; i++) { const a = P.angle + (i - mas / 2) * 1.1; const X = P.x + Math.cos(a) * UM_LLAMA, Y = P.y + Math.sin(a) * UM_LLAMA; acPon('umesp', X, Y, 6, { sd: i }); kfx({ k: 'gpnace', x: X, y: Y, x0: P.x, y0: P.y, s: i * 3 + 2, life: 0.9 }); rfx({ k: 'gpsube', x: X, y: Y, s: i, life: 0.6 });
    if (i) for (let j = 0; j < 3; j++) rfx({ k: 'gpgasta', x: P.x, y: P.y, x1: X, y1: Y, s: j, life: 0.26 + 0.05 * j }); }
  rfx({ k: 'umorden', x: P.x, y: P.y, a: P.angle, n: mas + 1, life: 0.36 }); sfx('umorden');
}
function umEclipse() { P.umQ = 8; P.umQ0 = game.t; P.umQx = 0; kfx({ k: 'umtoca', x: P.x, y: P.y, r: UM_R, life: 0.9 }); game.shake = Math.max(game.shake, 9); sfx('umecl'); }
function umFin(Q, todo) {   // al caer o cambiar de mapa no queda nada pendiente: ni marcas, ni espectros, ni golpes en camino
  Q.umT = Q.umRT = 0; Q.umJ = -9; for (const z of zones) if (z.fx === 'umesp' && z.o === Q) z.life = z.t; if (todo) Q.umS = Q.umQ = 0;
}
// el eclipse muerde: cada 0,85 s brotan púas que hieren a todo el que esté dentro y, al cerrarse, la noche los arrastra al centro y los aplasta
const UM_PU = { cada: 0.85, d: 20, fin: 100 };
function umPuas(dt, R) {
  P.umPt = (P.umPt === undefined || P.umQ > 7.9 ? 0.5 : P.umPt) - dt; const fin = P.umQ <= 0; if (P.umPt > 0 && !fin) return; P.umPt = UM_PU.cada; let n = 0;
  for (const e of enemies.slice()) { if (!umVale(e)) continue; const dx = P.x - e.x, dy = P.y - e.y, l = Math.hypot(dx, dy) || 1; if (l - e.r >= R) continue; n++; onHit(e, (fin ? UM_PU.fin : UM_PU.d) * P.wDmg, dx / l, dy / l, fin ? 14 : 0); if (!fin && n < 7) rfx({ k: 'umpua', x: e.x, y: e.y, r: e.r + 12, life: 0.5, s: Math.floor(Math.random() * 99) }); }
  if (fin) { kfx({ k: 'umcierra', x: P.x, y: P.y, r: R, life: 0.7 }); game.shake = Math.max(game.shake, 11); sfx('umaplasta'); } else if (n) sfx('umpuas');
}
function umTick(dt) {
  if (P.umT > 0) P.umT = Math.max(0, P.umT - dt); if (P.umRT > 0) P.umRT = Math.max(0, P.umRT - dt);
  if (P.umQ > 0) {
    P.umQ = Math.max(0, P.umQ - dt); const R = UM_R * (P.evoUlt ? 1.2 : 1); umPuas(dt, R); for (const e of enemies) if (umVale(e) && e.type !== 'jefe' && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) e.slow = Math.max(e.slow || 0, 0.25);
    const D = acMios('umesp').filter(z => z.dom); if (P.umQ > 0) for (let i = D.length; i < 3; i++) { const a = i * TAU / 3 + 0.5; acPon('umesp', P.x + Math.cos(a) * 60, P.y + Math.sin(a) * 60, P.umQ, { sd: 3 + i, dom: 1 }); } else sfx('umsale');
    for (const z of D) z.life = z.t + P.umQ;
  }
  const L = acMios('umesp'); if (L.length) acMueve(L, dt, { ve: 340, al: 40, cd: 0.62, dmg: 13 * (P.umEsp || 1) * (P.evoUlt ? 1.15 : 1), lejos: 300, n: 1, son: 'umgolpe' });
}
AIX.umbrarca = { shoot: umGarra, ab: umPaso, sec: umCorte, ult: umEclipse, tick: umTick, corta: umFin,
  bar() { const n = P.umS || 0; return [n / 6, n === 6 ? '#ffffff' : '#a99cff', `Sombras ${n}/6${P.evoSec ? ` · ${MOBILE ? 'Segunda' : 'C'}: ${1 + Math.min(2, Math.floor(n / 3))} ${n < 3 ? 'espectro' : 'espectros'}` : ''}`]; } };

// ---------------------------------------------------------------- dibujo común de las fichas por piezas (las usa también 165-reybestias.js)
let AC_HOJA = null;   // hoja cambiada mientras se dibuja una copia teñida (los dobles de pelo)
function acPieza(n, cols, i, x, y, r, a = 0, sx = 1, sy = 1) { const im = AC_HOJA || artGet(n); if (!im) return false; const q = (im.naturalWidth || im.width) / cols; ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (i % cols) * q, Math.floor(i / cols) * q, q, q, -r * 2, -r * 2, r * 4, r * 4); ctx.restore(); return true; }
function acCinta(n, cols, i, pts, w0, w1, banda = 0.13) {   // una tira modelada (cola, pluma) doblada sobre una curva: se dibuja por tramos cortos
  const im = AC_HOJA || artGet(n); if (!im) return; const q = (im.naturalWidth || im.width) / cols, X = (i % cols) * q, Y = Math.floor(i / cols) * q, N = pts.length - 1; ctx.imageSmoothingQuality = 'high';
  for (let k = 0; k < N; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], L = Math.hypot(x1 - x0, y1 - y0), m = Math.max(1, Math.min(6, Math.ceil(L / 3.2))); ctx.save(); ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0));   // cada tramo, en rodajas: si no, el borde sale en escalera al verlo grande
    for (let j = 0; j < m; j++) { const u = (k + (j + 0.5) / m) / N, w = w0 + (w1 - w0) * u; ctx.drawImage(im, X + q * (k + j / m) / N, Y + q * (0.5 - banda), q / N / m, q * banda * 2, L * j / m - 0.5, -w, L / m + 1, w * 2); } ctx.restore(); }
}
const acSuave = (u, a = 0, b = 1) => { u = clamp((u - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function acDano(o, r) { if (!(o.hurtFlash > 0) || o.preview) return; const h = clamp(o.hurtFlash / 0.25, 0, 1); ctx.translate(-r * 0.5 * h * h, 0); ctx.rotate(0.2 * h * Math.sin(h * 9)); ctx.scale(1 - 0.1 * h, 1 + 0.05 * h); }   // el golpe le echa el cuerpo atrás y lo tuerce
function acGesto(o, k) { const A = o.pl && !o.preview && o.pl.anim; return A && A.k === k ? clamp((game.t - A.s) / A.d, 0, 1) : -1; }

// ---------------------------------------------------------------- ficha del Maestro: piezas de arte/umbrarca.py
const UP = (i, x, y, r, a, sx, sy) => acPieza('fx-umbrarca', 4, i, x, y, r, a, sx, sy), UM_LUZ = '169,156,255';
function umJiron(x, y, a, L, w, c) {   // lengua de sombra que se afila, con un filo de luz fría
  const ca = Math.cos(a), sa = Math.sin(a), nx = -sa * w, ny = ca * w, mx = x + ca * L * 0.55 - sa * c * L, my = y + sa * L * 0.55 + ca * c * L, ex = x + Math.cos(a + c * 1.5) * L, ey = y + Math.sin(a + c * 1.5) * L;
  ctx.beginPath(); ctx.moveTo(x + nx, y + ny); ctx.quadraticCurveTo(mx + nx * 0.7, my + ny * 0.7, ex, ey); ctx.quadraticCurveTo(mx - nx * 0.7, my - ny * 0.7, x - nx, y - ny); ctx.closePath(); ctx.fill(); ctx.stroke();
}
function umFisura(x, y, a, L, k, fl) {   // raja de luz; apagada queda como una cicatriz
  const P0 = [[-0.5, 0.05], [-0.2, -0.1], [-0.04, 0.09], [0.2, -0.07], [0.5, 0.06]]; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineJoin = 'round';
  const forma = w => { ctx.beginPath(); P0.forEach(([u, v], i) => { const h = w * Math.sin(Math.PI * (0.06 + 0.88 * i / 4)); i ? ctx.lineTo(u * L, v * L - h) : ctx.moveTo(u * L, v * L - h * 0.2); }); for (let i = 4; i >= 0; i--) ctx.lineTo(P0[i][0] * L, P0[i][1] * L + w * Math.sin(Math.PI * (0.06 + 0.88 * i / 4)) * (i ? 1 : 0.2)); ctx.closePath(); };
  const a0 = ctx.globalAlpha; ctx.fillStyle = '#020107'; forma(1.5 + k); ctx.fill(); if (k < 0.04) { ctx.fillStyle = `rgba(${UM_LUZ},.3)`; forma(0.45); ctx.fill(); ctx.restore(); return; }
  ctx.globalAlpha = a0 * k * 0.5; ctx.drawImage(rkGlowSpr('128,104,255'), -L * 0.75, -L * 0.42, L * 1.5, L * 0.84); ctx.globalAlpha = a0 * k; ctx.fillStyle = '#6a55e6'; forma(1.55 + fl * 1.5); ctx.fill(); ctx.fillStyle = '#b8acff'; forma(0.95 + fl * 1.2); ctx.fill(); ctx.globalAlpha = a0 * Math.min(1, k * 1.3); ctx.fillStyle = '#fff'; forma(0.36 + fl * 1.1); ctx.fill();
  if (fl > 0.05) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * fl; ctx.drawImage(rkGlowSpr('214,206,255'), -L * 1.3, -L * 1.3, L * 2.6, L * 2.6); } ctx.restore();
}
function umLuces(o) {   // cuánto brilla cada fisura: se enciende con un fogonazo y se apaga al gastarla
  const pl = o.preview ? null : o.pl, t = o.t || 0; if (o.tend) return { v: [0, 0, 0, 0, 0, 0], f: [0, 0, 0, 0, 0, 0], n: 0 }; if (!pl) { const n = o.preview ? Math.min(6, Math.floor((t % 9) / 0.9)) : 4; return { v: [0, 1, 2, 3, 4, 5].map(i => i < n ? 1 : 0), f: [0, 0, 0, 0, 0, 0], n }; }
  const S = pl._umV || (pl._umV = { v: [0, 0, 0, 0, 0, 0], f: [0, 0, 0, 0, 0, 0], t: game.t }), dt = clamp(game.t - S.t, 0, 0.1), n = pl.umS || 0; S.t = game.t; S.n = n;
  for (let i = 0; i < 6; i++) { const q = i < n ? 1 : 0; if (q && S.v[i] < 0.05) S.f[i] = 1; S.v[i] += (q - S.v[i]) * Math.min(1, dt * (q ? 16 : 6)); S.f[i] = Math.max(0, S.f[i] - dt * 2.6); } return S;
}
function umBrazo(i, x, y, r, a, k, s, luz, fl) {   // hombro en (x, y); k alarga el brazo
  UP(i, x + Math.cos(a) * r * 1.5 * k, y + Math.sin(a) * r * 1.5 * k, r, a, k, s); umFisura(x + Math.cos(a) * r * (i === 3 ? 1.1 : 0.85) * k, y + Math.sin(a) * r * (i === 3 ? 1.1 : 0.85) * k, a, r * 0.74 * k, luz, fl);
}
let UM_CV = null; function umFilo(g, V) {   // durante el eclipse es negro sobre negro: un filo de luz violeta alrededor de su silueta de ese instante
  const c = UM_CV || (UM_CV = Object.assign(document.createElement('canvas'), { width: 240, height: 240 })), h = c.getContext('2d'), H = g.r * 3.75; h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = 'source-over'; h.globalAlpha = 1; h.clearRect(0, 0, 240, 240); h.setTransform(120 / H, 0, 0, 120 / H, 120, 120);
  withCtx(h, () => { ctx.save(); HEROES.umbrarca.cuerpo(Object.assign({}, g, { canto: 1 }), V); ctx.restore(); }); h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = 'source-in'; h.globalAlpha = 1; h.fillStyle = '#b9adff'; h.fillRect(0, 0, 240, 240);
  ctx.save(); ctx.globalAlpha *= 0.55; ctx.drawImage(rkGlowSpr('128,104,255'), -H * 0.9, -H * 0.9, H * 1.8, H * 1.8); ctx.restore(); for (let i = 0; i < 8; i++) ctx.drawImage(c, Math.cos(i * TAU / 8) * 1.7 - H, Math.sin(i * TAU / 8) * 1.7 - H, H * 2, H * 2);
}
HEROES.umbrarca = { sinBola: true, sinVo: true, head: '#15121f', suit: '#0c0a14', line: '#05040a', fist: '#15121f',
  cuerpo(g, V) {
    const o = g.o, r = g.r, t = g.t, pl = o.preview ? null : o.pl, S = umLuces(o), q = pl && pl.umQ > 0; if (!g.canto) { acDano(o, r); if (q && !o.tend && !o.sinSombra) umFilo(g, V); } const sale = pl ? clamp((game.t - (pl.umJ || -9)) / 0.2, 0, 1) : 1, ec = acGesto(o, 'eclip'), or = acGesto(o, 'orden'), un = o.preview ? acSuave(t % 9, 0, 0.9) : acSuave(sale), a0 = ctx.globalAlpha, lleno = S.n >= 6;
    ctx.globalAlpha = a0 * (0.25 + 0.75 * un); const baja = ec < 0 ? 0 : acSuave(ec, 0.34, 0.5) * (1 - acSuave(ec, 0.72, 1)), es = (0.45 + 0.55 * un) * (1 - 0.07 * baja), tb = lleno ? Math.sin(t * 47) * 0.35 : 0; ctx.translate(tb - V.m * r * 0.02, tb); ctx.scale(es * (1 + 0.5 * (1 - un)), es);
    const u = pl ? game.t - (pl.umA || -9) : 9, k = u < 0.34 ? Math.min(1, u / 0.05) * (1 - acSuave(u, 0.13, 0.34)) : 0, As = pl && pl.umAs || 1, giro = V.sh + As * k * -0.2;
    // jirones: cortos y quietos en reposo; al moverse se quedan atrás y al parar se recogen
    const at = Math.atan2(-V.fy, -V.fx), rn = Math.min(1, V.run * 1.5) * V.m; ctx.fillStyle = '#0a0812'; ctx.strokeStyle = `rgba(${UM_LUZ},.42)`; ctx.lineWidth = 0.7;
    for (let i = 0; i < 9; i++) { const f = (i - 4) / 4, b0 = Math.PI + f * 1.1, b = b0 + angDiff(at, b0) * 0.7 * rn + V.cl * 0.6, L = r * (0.5 + 0.28 * srnd(i, 41) + rn * (0.75 + 0.5 * srnd(i, 42)) + (q ? 0.35 : 0)), w = r * (0.11 + 0.05 * srnd(i, 43)); umJiron(Math.cos(b0) * r * 0.55, Math.sin(b0) * r * 0.8, b, L, w, 0.16 * Math.sin(t * (1.1 + rn * 5) + i * 1.9) - V.cl * 0.3); }
    ctx.save(); ctx.rotate(giro); if (!UP(0, 0, 0, r)) { ctx.restore(); hcirc(0, 0, r, '#15121f', '#a99cff', 1.5); hcirc(r * 0.5, -r * 0.25, r * 0.14, '#fff'); hcirc(r * 0.5, r * 0.25, r * 0.14, '#fff'); ctx.globalAlpha = a0; return; }
    [[-0.05, -0.86, 0.7], [-0.05, 0.86, -0.7], [-0.62, -0.42, 0.3], [-0.62, 0.42, -0.3]].forEach(([x, y, a], i) => umFisura(x * r, y * r, a + Math.PI, r * (0.74 + (q ? 0.14 : 0)), S.v[i], Math.max(S.f[i], q ? 0.28 + 0.18 * Math.sin(t * 5 + i * 2) : lleno ? 0.2 + 0.2 * Math.sin(t * 9 + i) : 0)));
    if (!o.tend) for (const s of [-1, 1]) {   // brazos: cuelgan quietos; el que ataca se alarga y se afila; en el eclipse se abren, recogen y tocan el suelo
      const L = S.v[s < 0 ? 4 : 5], F = Math.max(S.f[s < 0 ? 4 : 5], q ? 0.3 : 0), mio = k > 0.02 && As === s, vai = Math.sin(t * 1.3 + s) * 0.02 + (V.m ? -V.m * 0.12 : 0); let a = s * (0.34 + vai * s), e = 0.6, p = 2;
      if (mio) { a = s * (0.45 - 0.62 * k); e = 0.62 + 0.42 * k; p = 3; } else if (k > 0.02) a = s * (0.34 + 0.5 * k);
      if (or >= 0 && s > 0) { const z = acSuave(or, 0, 0.3) * (1 - acSuave(or, 0.7, 1)); a = s * (0.34 - 0.5 * z); e = 0.6 + 0.34 * z; p = z > 0.4 ? 3 : 2; }
      if (ec >= 0) { const ab = acSuave(ec, 0, 0.24), ju = acSuave(ec, 0.26, 0.42), vu = acSuave(ec, 0.74, 1); a = s * (0.34 + 1.1 * ab - 1.75 * ju + 0.31 * vu); e = 0.6 + 0.16 * ab + 0.02 * ju - 0.18 * vu; }
      umBrazo(p, r * 0.02, s * r * 0.8, r, a, e, s * (0.92 - (mio ? 0.1 * k : 0)), L, F);
    }
    ctx.restore(); const mira = o.preview ? 0.1 * Math.sin(t * 0.8) : 0; ctx.save(); ctx.translate(r * (0.16 + 0.1 * k + 0.1 * baja), 0); ctx.rotate(mira - giro * 0.4 + V.cl * 0.08); ctx.save(); ctx.globalAlpha = a0 * 0.8; ctx.drawImage(cdSoft('0,0,4'), -r * 1.05, -r * 0.8, r * 1.9, r * 1.6); ctx.restore(); UP(1, 0, 0, r * 0.86);
    ctx.globalCompositeOperation = 'lighter'; const ab = o.preview ? acSuave(t % 9, 0.5, 0.9) : 1, gl = r * (0.34 + (q ? 0.1 : 0)); ctx.globalAlpha = a0 * 0.55 * ab; for (const s of [-1, 1]) ctx.drawImage(rkGlowSpr('224,220,255'), r * 0.37 - gl, s * r * 0.18 - gl, gl * 2, gl * 2); if (o.hurtFlash > 0) { ctx.globalAlpha = a0 * 0.5; ctx.drawImage(rkGlowSpr('255,255,255'), -r * 1.4, -r * 1.4, r * 2.8, r * 2.8); } ctx.restore(); ctx.globalAlpha = a0;
  } };
VD_DE.umbrarca = 'flota';

// ---------------------------------------------------------------- suelo: su sombra, las marcas, el destino del salto y el eclipse
function umSil() { if (!artGet('fx-umbrarca')) return null; return efEstHoja('umsil', 128, (h, H) => withCtx(h, () => { const r = H / 2.6; UP(0, 0, 0, r); for (const s of [-1, 1]) UP(3, r * 1.0, s * r * 1.05, r, s * 0.12, 0.62, s); UP(1, r * 0.2, 0, r); ctx.globalCompositeOperation = 'source-in'; ctx.fillStyle = '#07050f'; ctx.fillRect(-H, -H, H * 2, H * 2); })); }
function umSilClara(s) { return efEstHoja('umsilc', 192, (h, H) => { const z = H * 0.84, c = document.createElement('canvas'); c.width = c.height = 192; const k = c.getContext('2d'); k.drawImage(s, 0, 0, 192, 192); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#cfc6ff'; k.fillRect(0, 0, 192, 192); for (let i = 0; i < 16; i++) { const a = i * TAU / 16; h.drawImage(c, -z + Math.cos(a) * 9, -z + Math.sin(a) * 9, z * 2, z * 2); } h.drawImage(s, -z, -z, z * 2, z * 2); }); }   // la marca de vuelta: su silueta clavada en el suelo, con borde claro para que se vea de noche
function umMancha() { return efEstHoja('ummancha', 128, (h, H) => { h.fillStyle = '#07050f'; h.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, d = H * (0.62 + 0.1 * Math.sin(a * 5 + 1) + 0.07 * Math.sin(a * 9 + 2) + 0.22 * Math.max(0, Math.sin(a * 7 + 0.5)) ** 6); h.lineTo(Math.cos(a) * d, Math.sin(a) * d); } h.fill(); h.strokeStyle = 'rgba(169,156,255,.9)'; h.lineWidth = 2; h.stroke(); }); }
function umBorde() { return efEstHoja('umborde', 640, (h, H) => {   // el eclipse: noche con remolinos de sombra y, alrededor del disco negro, una corona de hebras de luz desiguales
  const R = H * 0.8, q = h.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, 'rgba(26,12,62,.52)'); q.addColorStop(0.55, 'rgba(18,8,48,.68)'); q.addColorStop(0.9, 'rgba(4,2,14,.86)'); q.addColorStop(1, 'rgba(4,2,14,.72)'); h.fillStyle = q; h.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, d = R * (1 + 0.012 * Math.sin(a * 7 + 1) + 0.009 * Math.sin(a * 13 + 2)); h.lineTo(Math.cos(a) * d, Math.sin(a) * d); } h.fill();
  h.lineCap = 'round'; const hebra = (a0, r0, da, dr, w, c, al) => { h.strokeStyle = `rgba(${c},${al})`; let px = Math.cos(a0) * r0, py = Math.sin(a0) * r0; for (let k = 1; k <= 14; k++) { const u = k / 14, a = a0 + da * u, r = r0 + dr * u, X = Math.cos(a) * r, Y = Math.sin(a) * r; h.lineWidth = Math.max(0.3, w * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.08))); h.beginPath(); h.moveTo(px, py); h.lineTo(X, Y); h.stroke(); px = X; py = Y; } };
  for (let i = 0; i < 170; i++) { const r = R * (0.3 + 0.66 * srnd(i, 71) ** 0.7), v = srnd(i, 72), b = Math.floor(srnd(i, 73) * 5) * TAU / 5 + (srnd(i, 86) - 0.5) * 0.75 + r / R * 2.6, l = 0.35 + 0.5 * srnd(i, 74); hebra(b, r, -l, -r * (0.3 + 0.25 * srnd(i, 75)), 5 + 20 * srnd(i, 76), v > 0.86 ? '196,184,255' : v > 0.5 ? '112,84,228' : '3,1,12', v > 0.86 ? 0.13 : v > 0.5 ? 0.15 : 0.28); }   // remolinos
  for (let i = 0; i < 150; i++) { const a = srnd(i, 77) * TAU, z = 0.55 + 0.45 * Math.sin(a * 3 + 1) * Math.sin(a * 2), l = R * (0.03 + 0.2 * srnd(i, 78) ** 2) * (0.35 + z); hebra(a, R * (0.985 + 0.02 * srnd(i, 79)), 0.05 + 0.16 * srnd(i, 80), l, 2 + 5 * srnd(i, 81), i % 3 ? '128,104,255' : '206,196,255', i % 3 ? 0.3 : 0.55); }   // corona
  for (let i = 0; i < 26; i++) { const a = srnd(i, 82) * TAU, w = 0.12 + 0.3 * srnd(i, 83); hebra(a, R * (0.995 + 0.012 * srnd(i, 84)), w, 0, 1.6 + 3.4 * srnd(i, 85), '238,233,255', 0.7); } }); }
function umRadio(Q) { const R = UM_R * (Q.evoUlt ? 1.2 : 1), d = game.t - (Q.umQ0 === undefined ? game.t : Q.umQ0); return R * (1 - (1 - clamp(d / 0.32, 0, 1)) ** 3); }
AIX.umbrarca.ground = function (Q, cx, cy) {
  const g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t;
  if (Q.umQ > 0 && !t3HeDe(Q)) { const fi = 1 - acSuave(Q.umQ, 0, 0.5), R = umRadio(Q) * (1 - 0.86 * fi * fi), im = umBorde(), k = R / 0.8; g.save(); g.translate(x, y); g.rotate(t * 0.3 + fi * fi * 5); g.globalAlpha = 0.9; g.drawImage(im, -k, -k, k * 2, k * 2); g.rotate(t * 0.17 + 2 + fi * 2); g.globalAlpha = 0.42; g.drawImage(im, -k * 0.985, -k * 0.985, k * 1.97, k * 1.97); g.restore(); }   // al acabar, la noche se arremolina y se le mete dentro
  for (const [T, X, Y, k] of [[Q.umT, Q.umX, Q.umY, 1], [Q.umRT, Q.umRX, Q.umRY, 2]]) if (T > 0) {   // marcas: una mancha con ojos (la baja) o con la silueta de su dueño (la vuelta); el aro dice cuánto queda
    if (k === 2 && t3HeDe(Q)) continue;   // la de vuelta es una mano de sombra que sale de su charco (177)
    const mx = X - cx, my = Y - cy, f = Math.min(1, T * 2), m = Q === me, a = m ? 1 : 0.5; if (m) { g.globalAlpha = 0.5 * f; g.drawImage(cdSoft('150,120,255'), mx - 44, my - 44, 88, 88); } g.save(); g.translate(mx, my); g.globalAlpha = 0.8 * f * a; if (k === 1) { const z = 21 + 1.5 * Math.sin(t * 2); g.rotate(Math.sin(t * 0.7) * 0.2); g.drawImage(umMancha(), -z, -z, z * 2, z * 2); g.fillStyle = '#fff'; g.globalAlpha = f * a; const ab = Math.sin(t * 1.7) > -0.96 ? 1 : 0.15; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 4.4, -1, 2.9, 1.7 * ab, s * 0.45, 0, TAU); g.fill(); } } else { const s = umSil(); if (s) { g.rotate(Math.sin(t * 0.9) * 0.3 - 1.2); g.globalAlpha = 0.95 * f * a; g.drawImage(umSilClara(s), -44, -44, 88, 88); g.globalAlpha = f * a; g.fillStyle = '#ffffff'; for (const z of [-1, 1]) { g.beginPath(); g.ellipse(9, z * 3.6, 2.2, 3.4, z * 0.45, 0, TAU); g.fill(); } } }
    if (m) { g.globalAlpha = 0.85 * f; g.strokeStyle = k === 1 ? '#e9e5ff' : '#a99cff'; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, k === 1 ? 25 : 36, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, T / (UM_MARCA + (Q.umMem || 0)))); g.stroke(); } g.restore();
  }
  if (Q === me && !(Q.abCd > 0.15) && !Q.anim) {   // dónde caerías si pulsaras ahora
    const D = Q._umD && t - Q._umD.t < 0.05 && t >= Q._umD.t ? Q._umD : (Q._umD = Object.assign({ t }, umDestino(Q))), dx = D.x - cx, dy = D.y - cy, ok = D.d >= 14, al = 0.34 + 0.08 * Math.sin(t * 5); g.save(); g.translate(dx, dy);
    if (D.k) { g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#ffffff'; g.lineWidth = 2.6; g.globalAlpha = 0.95; for (let i = 0; i < 4; i++) { const a = t * 1.6 + i * TAU / 4; efCurvo(g, 0, 0, 31 + Math.sin(t * 6) * 1.5, a, a + 0.9); } } else if (ok && D.d > 30) { g.globalAlpha = al; const z = 17; g.drawImage(umMancha(), -z, -z, z * 2, z * 2); }
    g.restore();
  }
  const s = umSil(); if (s && !(Q.umQ > 0) && !t3HeDe(Q)) {   // su sombra va por libre: mira a otro lado, se estira y tarda en seguirle
    const W = Q._umW || (Q._umW = { x: Q.x, y: Q.y, a: Q.angle, t }), dt = clamp(t - W.t, 0, 0.1); W.t = t; const v = Math.min(1, dt * 7); if (Math.hypot(Q.x - W.x, Q.y - W.y) > 90) { W.x = Q.x; W.y = Q.y; } W.x += (Q.x - W.x) * v; W.y += (Q.y - W.y) * v; W.a += angDiff(Q.angle + 0.7 * Math.sin(t * 0.55) + 0.4 * Math.sin(t * 1.3), W.a) * Math.min(1, dt * 3);
    g.save(); g.translate(W.x - cx + 7, W.y - cy + 11); g.rotate(W.a); g.scale(1.08 + 0.1 * Math.sin(t * 0.9), 0.94); g.globalAlpha = 0.46; g.drawImage(s, -34, -34, 68, 68); g.restore(); }
};
AIX.umbrarca.air = function (Q, cx, cy) {   // la oscuridad que se le escapa por las fisuras durante el eclipse
  if (!(Q.umQ > 0) || OPT.fx === 'bajo' || t3HeDe(Q)) return; const x = Q.x - cx, y = Q.y - cy, t = game.t; for (let i = 0; i < 6; i++) { const u = (t * 0.7 + i / 6) % 1, a = i * 1.05 + Q.angle + u * 0.8, d = 12 + u * 34; efBocanada(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d - u * 6, 7 + u * 9, 0.2 + u * 0.7, '#1a1430', 0.5 * (1 - u), i); }
};
function umCanto(i) {   // la pieza con un canto de luz violeta por fuera y el cuerpo algo más claro: se lee sobre la noche del eclipse y sobre el suelo oscuro
  if (!artGet('fx-umbrarca')) return null; return efEstHoja('umcanto' + i, 192, (h, H) => { const pieza = () => withCtx(h, () => acPieza('fx-umbrarca', 4, i, 0, 0, H / 2)); const c = document.createElement('canvas'); c.width = c.height = 192; const q = c.getContext('2d'); q.translate(96, 96); withCtx(q, () => acPieza('fx-umbrarca', 4, i, 0, 0, H / 2)); q.globalCompositeOperation = 'source-in'; q.fillStyle = i > 5 ? '#ddd4ff' : '#cfc6ff'; q.fillRect(-96, -96, 192, 192);
    for (let k = 0; k < 12; k++) h.drawImage(c, Math.cos(k * TAU / 12) * (i > 5 ? 5 : 4.6) - 96, Math.sin(k * TAU / 12) * (i > 5 ? 5 : 4.6) - 96); pieza(); h.globalCompositeOperation = 'source-atop'; h.fillStyle = i > 5 ? 'rgba(80,62,190,.1)' : 'rgba(80,62,190,.24)'; h.fillRect(-96, -96, 192, 192); });
}
function umEspectro(g, z, cx, cy) {   // más pequeño y simple que él, violeta, sin fisuras: sube del charco, deja una cinta de sombra al moverse y se deshace en jirones
  const s = acLee(z), x = s.x - cx, y = s.y - cy, na = acSuave(z.t, 0.08, 0.34), fi = acSuave(z.life - z.t, 0, 0.4), u = z.t - s.at, k = u < 0.28 ? Math.sin(Math.PI * Math.min(1, u / 0.28)) : 0, al = na * fi, low = OPT.fx === 'bajo'; if (al < 0.02) return; const r = 23 * (0.45 + 0.55 * na) * (1 + 0.12 * Math.sin(Math.PI * na));
  const T = z._tr || (z._tr = []), u0 = T[T.length - 1]; if (!u0 || Math.hypot(u0[0] - s.x, u0[1] - s.y) > 4) { T.push([s.x, s.y, z.t]); if (T.length > 12) T.shift(); } while (T.length && z.t - T[0][2] > 0.3) T.shift();
  g.save(); if (T.length > 2 && !low) for (const [w, c, o] of [[1.25, '#7b68f4', 0.75], [1, '#0e0920', 0.92]]) { const L = [], R = [], n = T.length - 1; for (let i = 0; i <= n; i++) { const p = T[Math.max(0, i - 1)], q = T[Math.min(n, i + 1)], h = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, m = 11 * w * (i / n) ** 0.8 + (w > 1 ? 1 : 0), X = T[i][0] - cx, Y = T[i][1] - cy; L.push([X - (q[1] - p[1]) / h * m, Y + (q[0] - p[0]) / h * m]); R.unshift([X + (q[1] - p[1]) / h * m, Y - (q[0] - p[0]) / h * m]); } g.globalAlpha = o * al; g.fillStyle = c; g.beginPath(); for (const [X, Y] of L.concat(R)) g.lineTo(X, Y); g.fill(); }
  g.translate(x, y); g.globalAlpha = 0.5 * al; g.drawImage(cdSoft('4,2,14'), -22, -8, 44, 36); g.globalAlpha = 0.55 * al; g.drawImage(cdSoft('112,86,250'), -40, -43, 80, 80); g.globalAlpha = al; g.save(); g.translate(Math.cos(s.a) * k * 13, Math.sin(s.a) * k * 13 - 3 - Math.sin(game.t * 3 + (z.sd || 0) * 2) * 1.5); { const h = umCanto(k > 0.1 ? 7 : 6); if (h) { g.rotate(s.a); g.scale(1 + k * 0.18, 1 - k * 0.06); g.drawImage(h, -r * 2, -r * 2, r * 4, r * 4); } } g.restore();
  if (k > 0.08) { const a1 = s.a - 1 + 2 * Math.min(1, u / 0.13), v = 1 - u / 0.28; for (let i = 0; i < 3; i++) { const R = 21 + i * 9; efZarpa(g, 0, 0, R, s.a - 1, a1, 8 - i, '#120a2a', 0.85 * v * al, '#120a2a', 0); efZarpa(g, 0, 0, R, s.a - 0.95, a1, 4.4 - i * 0.6, '#9a86ff', v * al); } }
  if (fi < 1 && !low) for (let i = 0; i < 5; i++) { const a = i * 1.26, d = 8 + 26 * (1 - fi); efBocanada(g, Math.cos(a) * d, Math.sin(a) * d - 10 * (1 - fi), 11, 0.3 + 0.6 * (1 - fi), '#1b1236', 0.9 * Math.sin(Math.PI * fi), i); } g.restore();
}

// ---------------------------------------------------------------- efectos sueltos
function umRaja(g, P2, w, v, al, luz) {   // grieta abierta hasta la fracción v: hueco negro con el canto encendido
  const n = P2.length - 1, m = v * n, L = [], R = []; for (let i = 0; i <= n && i <= m + 1; i++) { let [x, y] = P2[i]; if (i > m) { const q = m - i + 1, [a, b] = P2[i - 1]; x = a + (x - a) * q; y = b + (y - b) * q; } const [a, b] = P2[Math.max(0, i - 1)], [c, d] = P2[Math.min(n, i + 1)], l = Math.hypot(c - a, d - b) || 1, h = w * Math.min(1, 0.35 + i * 0.5) * (i >= m ? 0 : 0.6 + 0.4 * Math.sin(i * 2.3)) * Math.min(1, (m - i) * 0.5 + 0.1); L.push([x - (d - b) / l * h, y + (c - a) / l * h]); R.push([x + (d - b) / l * h, y - (c - a) / l * h]); }
  g.beginPath(); L.concat(R.reverse()).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.lineJoin = 'round'; g.globalAlpha = al * (luz ? 0.8 : 0.5); g.strokeStyle = luz ? '#8f7cff' : '#6d5bff'; g.lineWidth = luz ? 7 : 3.6; g.stroke(); g.globalAlpha = al; g.strokeStyle = '#d9d3ff'; g.lineWidth = luz ? 2.8 : 1.3; g.stroke(); g.fillStyle = '#05030c'; g.fill();
}
aiReg('um', {
  ground(o, f, x, y, g) {
    if (o.k === 'umgri') {   // la grieta corre desde la mano hasta donde brotan las garras y luego se cierra
      const dx = o.x1 - o.x, dy = o.y1 - o.y, d = Math.hypot(dx, dy), v = clamp(o.t / (0.04 + d / 1250), 0.05, 1); if (!o._p) o._p = efRayoPts(0, 0, dx, dy, o.s, Math.min(16, d * 0.12), clamp(Math.round(d / 13), 3, 16));
      if (o.q && o.t < 0.32) { const [X, Y] = umMano(o.q, o.m || 1), D = o._d || (o._d = [0, 0]), q = Math.min(1, d * 0.7 / (Math.hypot(X - o.x, Y - o.y) || 1)); D[0] = (X - o.x) * q; D[1] = (Y - o.y) * q; }   // mientras los dedos están abajo, la grieta sale de ellos aunque él corra
      const D = o._d, n = o._p.length - 1, L = D ? o._p.map(([X, Y], i) => { const w = 1 - i / n; return [X + D[0] * w, Y + D[1] * w]; }) : o._p; g.save(); g.translate(x, y); umRaja(g, L, 4.2 * (1 - acSuave(o.t, 0.15, 0.31)), v, 1 - acSuave(o.t, 0.19, 0.31), o.q && o.q.umQ > 0); g.restore();
    } else if (o.k === 'umcae') {   // sale del suelo: charco de sombra que se abre en lenguas hasta donde llega el golpe
      const q = 1 - (1 - Math.min(1, f * 3.4)) ** 3, al = 1 - acSuave(f, 0.4, 1), k = o.r * q; g.save(); g.translate(x, y); g.rotate(o.s); g.globalAlpha = 0.62 * al; g.drawImage(umMancha(), -k * 0.62, -k * 0.62, k * 1.24, k * 1.24); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.25 * srnd(i, o.s), L = k * (0.8 + 0.2 * srnd(i, o.s + 1)); if (!o._r) o._r = []; if (!o._r[i]) o._r[i] = efRayoPts(o.r * 0.2 * Math.cos(a), o.r * 0.2 * Math.sin(a), o.r * Math.cos(a), o.r * Math.sin(a), o.s + i, 7, 7); if (L > 8) umRaja(g, o._r[i], 3 * al, q * (0.8 + 0.2 * srnd(i, o.s + 1)), al); } g.restore();
    } else if (o.k === 'umvia') {   // donde estaba, su silueta se hunde en un charco; por el suelo corre una sola sombra que ondula hasta donde sale
      const dx = o.x - o.x0, dy = o.y - o.y0, d = Math.hypot(dx, dy) || 1, X0 = o.x0 - o.x + x, Y0 = o.y0 - o.y + y, h = acSuave(f, 0, 0.42), s = umSil(); g.save();
      if (h < 1) { const z = 30 * (1 - 0.3 * h); g.globalAlpha = 0.85 * (1 - h); g.drawImage(umMancha(), X0 - z, Y0 - z * 0.9, z * 2, z * 1.8); if (s) { const q = 34 * (1 - 0.72 * h); g.save(); g.translate(X0, Y0 + 3 * h); g.rotate((o.a || 0) + h * 0.9); g.globalAlpha = 1 - 0.55 * h; g.drawImage(s, -q, -q * (1 - 0.35 * h), q * 2, q * 2 * (1 - 0.35 * h)); g.restore(); } }
      const lim = Math.max(0.1, 1 - 15 / d), v1 = acSuave(f, 0, 0.2) * lim, v0 = acSuave(f, 0.08, 0.34) * lim; if (v1 - v0 > 0.02) { const n = 16, L = [], R = [], nx = -dy / d, ny = dx / d; for (let i = 0; i <= n; i++) { const u = i / n, v = v0 + (v1 - v0) * u, w = 7.5 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.1)) ** 0.8, c = Math.sin(v * 9 + 1) * Math.min(9, d * 0.08) * Math.sin(Math.PI * v), px = X0 + dx * v + nx * c, py = Y0 + dy * v + ny * c; L.push([px + nx * w, py + ny * w]); R.push([px - nx * w, py - ny * w]); }
        g.globalAlpha = 0.95; g.beginPath(); L.concat(R.reverse()).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = '#7b6af0'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#0a0716'; g.fill(); } g.restore();
    } else if (o.k === 'umcierra') { efOnda(g, x, y, o.r, f, '#8f7cff', 1 - f);
    } else if (o.k === 'umtoca') { const q = Math.min(1, f * 2.2); g.save(); g.translate(x, y); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + 0.2 * srnd(i, 5); if (!o._r) o._r = []; if (!o._r[i]) o._r[i] = efRayoPts(0, 0, o.r * Math.cos(a), o.r * Math.sin(a), i + 3, 14, 10); umRaja(g, o._r[i], 4 * (1 - f), q, 1 - acSuave(f, 0.5, 1)); } g.restore(); }
  },
  air(o, f, x, y, g) {
    if (o.k === 'umpua') { g.save(); g.translate(x, y); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + o.s; g.globalAlpha = 1 - f; g.strokeStyle = '#8f7cff'; g.lineWidth = 6; efPua(g, Math.cos(a) * o.r * 0.4, Math.sin(a) * o.r * 0.4, Math.cos(a) * o.r * (1 + f * 0.4), Math.sin(a) * o.r * (1 + f * 0.4)); } g.restore(); }
    else if (o.k === 'umbrota') {   // garras que brotan alrededor del rival, se cierran y se hunden
      if (o.t < (o.w || 0)) return; const u = clamp((o.t - (o.w || 0)) / (o.life - (o.w || 0)), 0, 1), R = (Math.min(o.r, 46) + 9) / 1.32, sa = Math.min(1, u * 6), c = acSuave(u, 0.12, 0.34), fin = 1 - acSuave(u, 0.6, 1), e = (0.55 + 0.45 * sa) * (0.7 + 0.3 * fin); g.save(); g.translate(x, y); g.globalAlpha = fin * (1 - c); if (c < 1) UP(4, 0, 0, R * e, o.a + o.s); g.globalAlpha = fin * c; if (c > 0) UP(5, 0, 0, R * e, o.a + o.s); if (u < 0.4) { const p = (1 - u / 0.4) * 0.8; for (const s of [-0.35, 0, 0.35]) efZarpa(g, Math.cos(o.a) * -8, Math.sin(o.a) * -8 + s * 16, 17 + o.r * 0.4, o.a - 0.9, o.a - 0.9 + 1.9 * Math.min(1, u * 6), 3.4, '#b9adff', p); } g.restore();
    } else if (o.k === 'umfrag') {   // la sombra del caído va hasta la palma
      const Q = o.q; if (!Q) return; const u = acSuave(f, 0.08, 0.94), a = Q.angle + (Q.umAs || 1) * 0.35, hx = Q.x - o.x + Math.cos(a) * 24, hy = Q.y - o.y + Math.sin(a) * 24, d = Math.hypot(hx, hy) || 1, cu = (o.s % 2 ? 1 : -1) * Math.min(46, d * 0.3), pt = v => { const b = Math.sin(Math.PI * v) * cu; return [x + hx * v - hy / d * b, y + hy * v + hx / d * b - Math.sin(Math.PI * v) * 12]; };
      g.save(); g.lineCap = 'round'; for (let i = 7; i >= 0; i--) { const [px, py] = pt(Math.max(0, u - i * 0.035)), s = (9 - i * 0.9) * (1 - 0.4 * u); g.globalAlpha = (1 - i / 9) * Math.min(1, (1 - f) * 8); g.fillStyle = '#6d5bff'; g.beginPath(); g.arc(px, py, s * 0.62 + 1.6, 0, TAU); g.fill(); } for (let i = 7; i >= 0; i--) { const [px, py] = pt(Math.max(0, u - i * 0.035)), s = (9 - i * 0.9) * (1 - 0.4 * u); g.fillStyle = '#0a0716'; g.beginPath(); g.arc(px, py, s * 0.6, 0, TAU); g.fill(); }
      const [px, py] = pt(u); g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, 2.4, 0, TAU); g.fill(); if (f > 0.9) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 9; g.drawImage(rkGlowSpr('214,206,255'), px - 26, py - 26, 52, 52); } g.restore();
    } else if (o.k === 'umorden') { g.save(); g.translate(x, y); g.rotate(o.a); const v = 1 - (1 - f) ** 2; for (let i = 0; i < 3; i++) for (const [w, c, k] of [[4.5, '#140c30', 0.9], [0, i ? '#7b6af0' : '#a99cff', 1]]) efZarpa(g, -14, 0, 28 + i * 14 + v * 50, -0.7 + i * 0.09, 0.7 - i * 0.09, 6.5 - i * 1.3 + w, c, (1 - f) * k * (1 - i * 0.15), w ? c : '#ffffff', w ? 0 : 1.6); g.restore(); }
  }
});
