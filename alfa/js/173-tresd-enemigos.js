'use strict';
// =============================================================== Enemigos en 3D (usa el motor de 172-tresd.js). Prefijo: t3
// T3_EN[tipo] = [modelo, alto en radios, familia de movimientos de KayKit ('' = los suyos), cuánto avanza en cada ciclo (en altos), altura a la que va (en radios)]
const T3_EN = {
  zombi: ['zombi', 4.5, '', 0.85], corredor: ['corredor', 3.7, '', 1.9], tanque: ['tanque', 3.5, '', 0.8], escupidor: ['escupidor', 4.3, '', 0.8], murcielago: ['murcielago', 3.3, '', 0, 2.1],
  babosa: ['babosa', 2.9, '', 0.8], babosita: ['babosita', 2.9, '', 0.9], kamikaze: ['kamikaze', 3.1, '', 0.9], golem: ['golem', 3.5, 'cg', 0.75], fantasma: ['fantasma', 4.2, '', 0, 0.7], chaman: ['chaman', 4.4, '', 0.8],
  arquero: ['arquero', 5.1, 'cm', 1.05], blindado: ['blindado', 4.5, 'cm', 1.05], saltador: ['saltador', 2.5, '', 1.6], nigromante: ['nigromante', 5.2, 'cm', 0.95], mortero: ['mortero', 3.5, '', 0.6], tambor: ['tambor', 4.2, '', 0.8],
  esqueleto: ['esqueleto', 4.6, 'cm', 1.05], raptor: ['raptor', 3.3, '', 1.6], leon: ['leon', 3.3, '', 1.9],
};
const T3_FAM = { cm: ['cm-general', 'cm-mueve', 'cm-melee', 'cm-rango', 'cm-extra'], cg: ['cg-general', 'cg-mueve', 'cg-melee'] };
T3.pool = new Map(); T3.cad = []; T3.vis = []; T3.cola = [];
const t3EnOk = k => { const D = T3_EN[k]; return !!D && T3.M.has(D[0]) && (!D[2] || T3_FAM[D[2]].every(n => T3.pide.get(n) === 2)); };
function t3Empieza() {   // los enemigos de las primeras oleadas antes; el resto, poco a poco
  const L = ['cm-general', 'cm-mueve', 'zombi', 'corredor', 'tanque', 'babosa', 'babosita', 'escupidor', 'murcielago', 'cm-melee', 'cm-rango', 'cm-extra', 'esqueleto', 'arquero', 'kamikaze', 'golem', 'cg-general', 'cg-mueve', 'cg-melee', 'chaman', 'fantasma', 'blindado', 'saltador', 'nigromante', 'mortero', 'tambor'];
  if (typeof t3Heroes === 'function') t3Heroes(); let i = 0; const s = () => { if (i >= L.length || T3.no) return; t3Pide(L[i++]); setTimeout(s, 70); }; s();
}
function t3Toma(k) { const D = T3_EN[k], L = T3.pool.get(k); let I = L && L.pop(); if (!I) { I = t3Crea(D[0], D[2]); if (!I) return null; I.tipo = k; } I.nuevo = true; I.yaw = null; I.v = 0; I.gol = -9; I.ladeo = I.cabeceo = 0; I.z = 0; I.fl = 0; return I; }
function t3Deja(I) { I.raiz.visible = false; I.e = null; const L = T3.pool.get(I.tipo) || []; L.push(I); T3.pool.set(I.tipo, L); }
function t3Tinte(I, e, t) {   // estado de un vistazo: hielo, veneno, fuego, susto, oro
  const u = I.U, T = u.uTinte.value, C = u.uCanto.value; let r = 0, g = 0, b = 0, a = 0; if (e.golden) { r = 1; g = 0.74; b = 0.14; a = 0.82; } else if (e.scared > 0 && !dyAnyAngry()) { r = 0.3; g = 0.45; b = 1; a = 0.7; } else if (e.frozen > 0) { r = 0.55; g = 0.85; b = 1; a = 0.75; } else if (e.stoneT > t) { r = g = b = 0.6; a = 0.9; } else if (e.chill > 0 || e.fcold > 0) { r = 0.5; g = 0.8; b = 1; a = Math.min(0.5, 0.15 + (e.chill || 30) / 200); }
  else if (e.dot) { const c = efRGB(e.dot.color).split(','); r = c[0] / 255; g = c[1] / 255; b = c[2] / 255; a = 0.34 + 0.1 * Math.sin(t * 9 + I.ph); } else if (e.charm > 0) { r = 1; g = 0.5; b = 0.8; a = 0.4; }
  T.set(r, g, b, a); const el = e.elite; C.set(el ? 2.2 : 0.95, el ? 1.1 : 0.72, el ? 0.5 : 0.85, el ? 1.5 : 0.8); const f = e.flash > 0; if (f && !I.fl) { I.golA = t - (I.gol ?? -9) < 0.32 ? 0.26 : 0.85; I.gol = t; }   // ametrallado, solo el primer golpe lo pone blanco: si no, no se le veía nunca
  I.fl = f; const q = t - I.gol; u.uFlash.value.set(1, 0.97, 0.92, q >= 0 && q < 0.1 ? I.golA * (1 - q / 0.1) : 0);
}
function t3EnPosa(I, e, k, D, t, dt) {
  const T = nearestPlayer(e.x, e.y) || P, oculto = T.stealth > 0 || T.burrow, an = oculto ? (e.wob || 0) * 0.2 : Math.atan2(T.y - e.y, T.x - e.x), still = e.stun > 0 || e.frozen > 0; let dx = e.x - I.x, dy = e.y - I.y, d = Math.hypot(dx, dy); if (I.nuevo || d > 90) { d = 0; I.x = e.x; I.y = e.y; } const v = dt > 0 ? d / dt : I.v; I.v += (v - I.v) * Math.min(1, dt * 9); I.x = e.x; I.y = e.y;
  const alto = D[1] * e.r * 1.16, cerca = !oculto && !T.dead && Math.hypot(T.x - e.x, T.y - e.y) < e.r + T.r + 16, mue = I.v > 9 && !still; if (d > 0.3 && mue) { const a = Math.atan2(dy, dx); I.dir = I.dir === undefined ? a : t3Gira(I.dir, a, Math.min(1, dt * 9)); }
  const mira = mue && !cerca && !(e.shootT < 0.6) && I.dir !== undefined ? I.dir : an, y = t3Yaw(mira); if (!still) I.yaw = I.yaw === null ? y : t3Gira(I.yaw, y, Math.min(1, dt * 11));
  if (!still) { I.ph += D[3] ? d / (alto * D[3]) : dt * (k === 'murcielago' ? 2.6 : 0.9); I.re = (I.re || Math.random() * 9) + dt; }
  const L = [], f = D[2], ci = ((I.ph % 1) + 1) % 1, rap = I.v > alto * 1.5, W = k === 'corredor' || k === 'leon' ? 'anda' : rap && (t3Clip(I, 'corre')) ? 'corre' : f === 'cm' && /esqueleto|nigromante/.test(k) ? 'huesoAnda' : 'anda', Qt = f === 'cm' && k !== 'arquero' ? 'hueso' : 'quieto'; const w = still ? 0 : clamp(I.v / (alto * 0.35), 0, 1); let arr = '';
  const atk = (cl, seg, frac) => { L.length = 0; L.push([cl, frac === undefined ? I.re % seg * (t3Clip(I, cl) || { duration: 1 }).duration / seg : -Math.max(0.001, frac), 1, '^'], [W, -Math.max(0.001, ci), w, '_'], [Qt, I.re, 1 - w, '_']); arr = 1; };
  const vu = D[4] !== undefined; L.push([vu ? (t3Clip(I, 'anda') ? 'anda' : 'quieto') : W, -Math.max(0.001, vu ? (I.re * (k === 'murcielago' ? 2.4 : 1)) % 1 : ci), vu ? 1 : w, ''], [Qt, I.re, vu ? 0 : 1 - w, '']);
  if (!still) {
    if (k === 'arquero') { const s = e.shootT; if (s < 0.5) atk('arcoTensa', 1, 0.15 + 0.8 * (1 - s / 0.5)); else if (s !== undefined && I.sT !== undefined && s > I.sT + 0.5) I.sol = t; if (t - (I.sol || -9) < 0.35) atk('arcoSuelta', 1, (t - I.sol) / 0.35); I.sT = s; }
    else if (k === 'nigromante') { if (e.cast > 0) atk('invoca', 1, 0.2 + 0.7 * (1 - e.cast / 0.5)); }
    else if (k === 'blindado') { if (e.guard > 0) atk('cubre', 1); else if (cerca) atk('tajo', 0.8); }
    else if (k === 'esqueleto') { if (cerca) atk('tajoDiag', 0.8); }
    else if (k === 'golem') { if (cerca) atk('machaca', 1.1); }
    else if (k === 'tambor') { if (e.beat > 0) atk('ataca', 1, 1 - e.beat / 0.3); }
    else if (k === 'mortero') { if (e.sT < 0.5) atk('ataca', 1, 1 - e.sT / 0.5); }
    else if (k === 'saltador') { if (e.air > 0) { L.length = 0; L.push(['salta', -0.5, 1, '']); } else if (cerca) atk('ataca', 0.7); }
    else if (e.shootT < 0.45) atk('ataca', 1, 0.15 + 0.6 * (1 - e.shootT / 0.45)); else if (cerca && k !== 'kamikaze' && k !== 'chaman') atk('ataca', k === 'tanque' ? 1 : 0.7);
  }
  const g = t - I.gol; if (g >= 0 && g < 0.3 && t3Clip(I, 'golpe') && !still) L.push(['golpe', -clamp(0.12 + g / 0.3 * 0.7, 0.001, 0.99), 2.2 * (1 - g / 0.3), '']);
  I.z = (D[4] || 0) * e.r + (e._salto || 0) + (k === 'saltador' ? (e.hop || 0) * 1.1 : 0) + (k === 'fantasma' ? 4 * Math.sin(t * 2.6 + I.ph) : 0);
  const ap = g >= 0 && g < 0.22 ? Math.sin(Math.PI * g / 0.22) * 0.16 : 0; t3Coloca(I, alto * (D[0] === 'murcielago' ? 3 : 1) * 1.75 + 40 + I.z * 1.4, alto); I.an = mira; t3Mezcla(I, L, still ? 0 : dt, 14); I.ap = ap; t3Tinte(I, e, t); I.U.uAl.value = 1; I.U.uDis.value = 0;
  const na = t - (I.nac ?? (I.nac = t)); if (na < 0.35) { I.U.uDis.value = 0.95 * (1 - na / 0.35); I.U.uT.value = I.ph; }
}
function t3Prepara(cx, cy) {
  if (!T3.on || T3.no) return; const t = game.t, dt = clamp(t - T3.tj, 0, 0.1) || 0; T3.tj = t; T3.f++; const V = T3.cola; V.length = 0; if (T3.g !== game) { for (const c of T3.cad) t3Deja(c.I); T3.cad.length = 0; for (const e of T3.vis) if (e._t3) { t3Deja(e._t3); e._t3 = null; } T3.vis.length = 0; T3.g = game; }
  for (const e of enemies) e._v3 = T3.f; const nv = [];
  for (const e of T3.vis) { if (e._v3 === T3.f && !e.dead) continue; const I = e._t3; if (!I) continue; e._t3 = null; if (e.boomed || e.frozen > 0 || e._sinCuerpo || e.vuela > t || T3.cad.length > (OPT.fx === 'bajo' ? 8 : 26) || !I.visto) { t3Deja(I); continue; }   // el que acaba de caer
    const Q = nearestPlayer(e.x, e.y) || me, a = Q ? Math.atan2(e.y - Q.y, e.x - Q.x) + (Math.random() - 0.5) * 0.6 : 0, m = clamp(18 / e.r, 0.45, 1.2); T3.cad.push({ I, t0: t, x: e.x, y: e.y, r: e.r, a, d: rand(46, 92) * m, h: rand(20, 36) * m, z0: I.z || 0, col: (e.t && e.t.color) || '#cbd5e1' }); e._jd3 = 1; }
  if (!game.lobby || true) for (const e of enemies) {
    const k = foKey(e), D = T3_EN[k]; if (!D || e.dead || e.dummy || e.dhc !== undefined || e.dhBoss || e.vuela > t || !t3EnOk(k)) { if (e._t3) { t3Deja(e._t3); e._t3 = null; } continue; }
    const x = e.x - cx, y = e.y - cy, m = e.r * D[1] + 30; if (x < -m || y < -m * 0.5 || x > VW + m || y > VH + m * 1.4) { if (e._t3) { t3Deja(e._t3); e._t3 = null; } continue; }
    let I = e._t3; if (!I) { I = e._t3 = t3Toma(k); if (!I) continue; I.nac = game.t - (e._conocido ? 1 : 0); e._conocido = 1; } t3EnPosa(I, e, k, D, t, dt); I.visto = 1; nv.push(e); V.push(I);
  }
  T3.vis = nv; const cad = []; for (const c of T3.cad) { const s = t - c.t0; if (s < 0 || s > 0.95) { t3Deja(c.I); continue; } cad.push(c); const I = c.I, u = clamp(s / 0.34, 0, 1); I.z = c.z0 * (1 - u) + Math.sin(Math.PI * u) * c.h; t3Coloca(I, I.alto * 2.6 + 40 + I.z * 1.4, I.alto); I.yaw = t3Gira(I.yaw || 0, t3Yaw(c.a + Math.PI), Math.min(1, dt * 14)); t3Mezcla(I, [[t3Clip(I, 'muere') ? 'muere' : 'golpe', -clamp(0.1 + s / 0.62 * 0.9, 0.001, 0.999), 1, '']], dt, 22); I.U.uFlash.value.w = s < 0.08 ? 0.95 : 0; I.U.uTinte.value.w *= 0.9; I.U.uCanto.value.set(1.6, 1.2, 0.8, 1); I.U.uDis.value = clamp((s - 0.5) / 0.42, 0, 1); I.U.uT.value = I.ph; c.X = c.x + Math.cos(c.a) * c.d * easeOut(u); c.Y = c.y + Math.sin(c.a) * c.d * easeOut(u); V.push(I); } T3.cad = cad;
  if (typeof t3HePrepara === 'function') t3HePrepara(cx, cy, t, dt, V); t3FxPrepara(V, t); t3Pinta(V);
}
const t3PieY = r => r * 0.75;   // los pies, algo por debajo del centro del cuerpo que choca
function t3Cadaveres(cx, cy) { for (const c of T3.cad) if (c.I.f === T3.f) t3Copia(ctx, c.I, c.X - cx, c.Y - cy + t3PieY(c.r)); }
function t3Orden(L) { return T3.on && !T3.no ? L.slice().sort((a, b) => a.y - b.y) : L; }
function t3Enemigo(e, x, y) { const I = e._t3; if (!I || I.f !== T3.f) return false; const g = ctx; if (I.ap) { g.save(); g.translate(x, y + t3PieY(e.r)); g.scale(1 + I.ap, 1 - I.ap); t3Copia(g, I, 0, 0); g.restore(); } else t3Copia(g, I, x, y + t3PieY(e.r)); return true; }
