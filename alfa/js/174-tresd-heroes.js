'use strict';
// =============================================================== Los ocho personajes esculpidos, en 3D (usa 172 y 173). Prefijo: t3
// T3_HE[id] = { m modelo, f familia de movimientos, k unidades del mapa por unidad del modelo, pose(S) → añade movimientos a S.L, tras(S) → manos, arma y piezas }
// Todo sale de lo que ya viaja por la red (recoil, anim, rbA, umA…): el invitado ve lo mismo. `Q._t3` y lo que cuelga de él es dibujo de cada pantalla.
const T3_TALLA = 1.27, T3_HE = {}, T3_ID = { golemHeroe: 'golem' }, T3_V = {}, t3v = n => T3_V[n] || (T3_V[n] = new TRES.Vector3()), t3q = n => T3_V['q' + n] || (T3_V['q' + n] = new TRES.Quaternion());
T3.hp = new Map(); T3.hv = [];
function t3Heroes() {   // primero el personaje elegido; los demás, sin prisa
  const yo = me && me.c.id, L = [yo, ...(yo === 'reybestias' ? Object.values(T3_RBF) : []), ...Object.keys(T3_PD).filter(n => T3_PD[n] === yo), ...Object.keys(T3_HE)].filter((n, i, a) => T3_HE[n] && a.indexOf(n) === i); for (const n of L.slice(0, yo === 'reybestias' ? 6 : 1)) t3Pide(T3_HE[n].m, ...T3_HF[T3_HE[n].f]); let i = 0; const s = () => { if (i >= L.length || T3.no) return; const D = T3_HE[L[i++]]; t3Pide(D.m, ...T3_HF[D.f]); setTimeout(s, 160); }; setTimeout(s, 500);
}
const T3_HF = { cm: ['cm-general', 'cm-mueve', 'cm-mueve2', 'cm-melee', 'cm-rango', 'cm-vida'], cg: ['cg-general', 'cg-mueve', 'cg-melee', 'cg-vida'] };
const t3HeOk = c => { const D = c && !c.skin && T3_HE[c.id]; return !!D && T3.on && !T3.no && T3.M.has(D.m) && T3_HF[D.f].every(n => T3.pide.get(n) === 2); };
// mientras llega el modelo (al empezar nada más abrir el juego, o con internet lento) no se ve la ficha plana: una columna de luz de su color que se abre cuando está listo. A los 8 s se rinde y sale la ficha de siempre
const T3_ESP = {};
function t3Viene(c) { const D = c && !c.skin && T3_HE[c.id]; if (!D || T3.no || OPT.tresd === false || t3HeOk(c) || T3.pide.get(D.m) === -1) return false; const n = performance.now(); if (!T3_ESP[c.id]) T3_ESP[c.id] = n; return n - T3_ESP[c.id] < 8000; }
function t3Llega(Q, x, y) {   // true = aún no hay cuerpo que pintar
  const n = performance.now() / 1000, v = t3Viene(Q.c); if (v) Q._t3ll = n; const k = v ? 1 : 1 - (n - (Q._t3ll || -9)) / 0.45; if (k <= 0) return false;
  const g = ctx, c = efRGB(Q.c.color), ab = v ? 1 : 1 + 1.4 * (1 - k); g.save(); g.globalAlpha = 0.75 * k; g.drawImage(rkGlowSpr(c), x - 54 * ab, y - 22 * ab + 8, 108 * ab, 54 * ab); g.globalAlpha = (0.85 + 0.1 * Math.sin(n * 7)) * k; g.drawImage(rkGlowSpr(c), x - 30 * ab, y - 92, 60 * ab, 120); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7 * k; g.drawImage(rkGlowSpr('255,255,255'), x - 9 * ab, y - 74, 18 * ab, 92);
  for (let i = 0; i < 7; i++) { const u = (n * 0.9 + i * 0.37) % 1, s = 7 * (1 - u) + 2; g.globalAlpha = Math.sin(Math.PI * u) * k; g.drawImage(rkGlowSpr('255,255,255'), x + Math.cos(i * 2.4 + n * 2) * 20 * ab - s / 2, y + 12 - u * 78 - s / 2, s, s); } g.restore(); return v;
}
function t3HeToma(id) { const D = T3_HE[id], L = T3.hp.get(D.m); let I = L && L.pop(); if (!I) { I = t3Crea(D.m, D.f); if (!I) return null; I.cad = []; I.raiz.traverse(b => { const q = T3_COL.find(c => c[0].test(b.name)); if (q && b.isBone) I.cad.push({ b, q0: b.quaternion.clone(), d: new TRES.Vector3(), c: q, n: +(/(\d)$/.exec(b.name) || [0, 1])[1], s: I.cad.length }); }); } I.nuevo = true; I.yaw = null; I.tor = 0; I.v = 0; I.z = 0; I.ladeo = I.cabeceo = 0; I.id = id; I.dir = undefined; I.px = undefined; for (const c of I.cad) c.d.set(0, 0, 0); return I; }
function t3HeDeja(I) { I.raiz.visible = false; const k = I.M && T3_HE[I.id].m, L = T3.hp.get(k) || []; L.push(I); T3.hp.set(k, L); }
// ---------------------------------------------------------------- piezas blandas: pelo, plumas, capa, cola… siguen al cuerpo con retraso y el aire las tiende hacia atrás
// [nombre, rapidez, viento, peso, vaivén, giro máximo]
const T3_COL = [[/^cresta/, 13, 0.35, 0.1, 0.05, 0.7], [/^coleta/, 8, 0.9, 0.35, 0.08, 1.2], [/^gorro/, 10, 0.5, 0.12, 0.05, 0.8], [/^barba/, 9, 0.5, 0.4, 0.05, 0.6], [/^pluma/, 9, 0.6, 0.1, 0.07, 0.9], [/^faja/, 7, 1.0, 0.35, 0.12, 1.2], [/^cola/, 6, 0.5, 0.0, 0.16, 1.0], [/^humo/, 7, 1.1, -0.04, 0.16, 1.0], [/^capa/, 7, 1.0, 0.2, 0.1, 1.1], [/^bata/, 9, 0.8, 0.3, 0.05, 0.9], [/^mel/, 7, 0.9, 0.05, 0.2, 1.0], [/^bigo/, 6, 0.8, 0.05, 0.22, 1.1]];
function t3Blando(I, vx, vz, dt, t) {
  const D = t3v('D'), W = t3v('W'), P = t3q('p'), G = t3q('g'), K = t3q('k'), es = Math.max(0, -Math.cos(I.yaw || 0)); for (const o of I.cad) {   // es: de espaldas, la corona de humo se endereza; echada hacia la cámara eran cuatro bolas
    const [, ra, vi, pe, va, mx] = o.c, b = o.b; b.parent.updateWorldMatrix(false, false); b.parent.getWorldQuaternion(P); D.set(0, 1, 0).applyQuaternion(o.q0).applyQuaternion(P);
    W.copy(D); W.x -= vx * vi; W.z -= vz * vi; W.y -= pe * (0.3 + 0.25 * o.n); if (es > 0.05 && o.b.name[0] === 'h') { W.y += 1.1 * es; W.z -= 0.75 * es; } const f = t * (2.1 + Math.hypot(vx, vz) * 5) - o.n * 0.9 + o.s * 0.7; W.x += va * Math.sin(f); W.z += va * 0.7 * Math.cos(f * 0.83); W.normalize();
    if (o.d.lengthSq() < 0.1) o.d.copy(W); else o.d.lerp(W, 1 - Math.exp(-dt * ra * (1.25 - 0.12 * o.n))).normalize(); const an = D.angleTo(o.d); W.copy(o.d); if (an > mx) W.copy(D).lerp(o.d, mx / an).normalize();
    G.setFromUnitVectors(D, W); K.copy(P).invert(); b.quaternion.copy(o.q0).premultiply(P).premultiply(G).premultiply(K); b.updateMatrix(); b.matrixWorld.multiplyMatrices(b.parent.matrixWorld, b.matrix);
  }
}
// ---------------------------------------------------------------- huesos movidos a mano, encima del movimiento grabado
function t3Toca(I, b) { const G = I.guarda || (I.guarda = []); if (!G.some(g => g[0] === b)) G.push([b, b.quaternion.clone()]); }
function t3Tuerce(I, n, y, x = 0) { const b = I.huesos[n]; if (!b) return; t3Toca(I, b); const q = t3q('t'); if (y) b.quaternion.premultiply(q.setFromAxisAngle(t3v('e').set(0, 1, 0), y)); if (x) b.quaternion.premultiply(q.setFromAxisAngle(t3v('e').set(1, 0, 0), x)); }
function t3Mano(I, s, T, w = 1) {   // lleva la mano `s` (l o r) al punto T del cuerpo entero (T3_V en el espacio de la raíz)
  if (w <= 0.01) return; const E = I.huesos['hand' + s], e = t3v('e1'), b = t3v('b1'), P = t3q('p1'), W = t3q('w1'), R = t3q('r1'), O = t3q('o1'); if (!E) return;
  for (let n = 0; n < 4; n++) for (const k of ['lowerarm', 'upperarm']) { const B = I.huesos[k + s]; t3Toca(I, B); E.getWorldPosition(e); B.getWorldPosition(b); e.sub(b).normalize(); b.subVectors(T, b).normalize(); R.setFromUnitVectors(e, b); if (w < 1) R.slerp(O.identity(), 1 - w); B.getWorldQuaternion(W); B.parent.getWorldQuaternion(P); B.quaternion.copy(P.invert()).multiply(R).multiply(W); B.updateMatrixWorld(true); }
}
function t3Mundo(I, n, eje, a) { const b = I.huesos[n]; if (!b || !a) return; t3Toca(I, b); const W = t3q('mw'), P = t3q('mp'), R = t3q('mr').setFromAxisAngle(eje, a); b.getWorldQuaternion(W); b.parent.getWorldQuaternion(P); b.quaternion.copy(P.invert()).multiply(R).multiply(W); b.updateMatrixWorld(true); }
function t3Cara(I, k) {   // levanta la cabeza hacia la cámara y la ladea un poco: desde arriba se le tiene que ver la cara
  const h = I.huesos.head; if (!h || !k) return; const f = t3v('cf').set(0, 0, 1).applyQuaternion(h.getWorldQuaternion(t3q('cq'))), y = Math.atan2(f.x, f.z), c = (1 + Math.cos(y)) / 2; t3Mundo(I, 'head', t3v('ce').set(0, 1, 0), -Math.sin(y) * 0.34 * k); t3Mundo(I, 'head', t3v('ce').set(1, 0, 0), -(0.16 + 0.24 * c + 1.1 * Math.max(0, -Math.asin(clamp(f.y, -1, 1)))) * k);   // y deshace lo que se haya agachado al correr
}
function t3Apunta(S, k = 0.92) {   // el cañón, recto hacia donde apunta: el arma gira en la mano lo que falte
  const I = S.I, b = I.huesos.arma; if (!b || S.o.foto || k < 0.02) return; const W = b.getWorldQuaternion(t3q('aw')), a = t3Yaw(S.Q.angle || 0), D = t3v('ad').set(1, 0, 0).applyQuaternion(W), F = t3v('af').set(Math.sin(a), 0, Math.cos(a)); if (D.dot(F) < -0.2) return; const R = t3q('ar').setFromUnitVectors(D, F).slerp(t3q('ai').identity(), 1 - k), P = b.parent.getWorldQuaternion(t3q('ap')); t3Toca(I, b); b.quaternion.copy(P.invert()).multiply(R).multiply(W); b.updateMatrixWorld(true);
}
const t3Punto = (I, n, x, y, z, k) => t3v(k || 'pt').set(x, y, z).applyMatrix4(I.huesos[n].matrixWorld);   // punto de un hueso, en el espacio de la raíz
// golpe grabado: en el instante `imp` tiene que ir por la fracción fi; arranca en f0 y acaba en `dur` segundos
function t3Golpe(S, clip, u, imp, fi, f0, dur, parte = '^', w = 9, ve = 1) { if (u < 0 || u > dur || !t3Clip(S.I, clip)) return 0; const D = t3Clip(S.I, clip).duration, f = u < imp ? f0 + (fi - f0) * (u / imp) : fi + (u - imp) * ve / D, c = 1 - acSuave(u, dur * 0.62, dur); S.L.push([clip, -clamp(f, 0.001, 0.995), w * c, parte]); S.atq = Math.max(S.atq, c); return c; }
// ---------------------------------------------------------------- estado y postura de un personaje en este fotograma
function t3HePosa(I, Q, D, t, dt, o) {   // o: { al aliado, k escala, dor doble dorado, esp espectro }
  const c = Q.c, V = Q._vd || VD_0; let dx = Q.x - (I.px ?? Q.x), dy = Q.y - (I.py ?? Q.y), d = Math.hypot(dx, dy); if (d > 70) d = dx = dy = 0; I.px = Q.x; I.py = Q.y; const v = dt > 0 ? d / dt : I.v; I.v += (v - I.v) * Math.min(1, dt * 14); if (d > 0.25) { const a = Math.atan2(dy, dx); I.dir = I.dir === undefined ? a : t3Gira(I.dir, a, Math.min(1, dt * 16)); }
  const S = { I, Q, D, t, dt, L: [], atq: 0, mue: clamp((I.v - 8) / 45, 0, 1), k: (o.k || D.k) * T3_TALLA, F: null, o, an: Q.angle, vel: 15, al: 1, z: 0, cab: 0, lad: 0, gesto: n => { const A = Q.anim; return A && A.k === n ? clamp((t - A.s) / A.d, 0, 1) : -1; }, gs: n => { const A = Q.anim; return A && A.k === n ? t - A.s : -1; } };
  I.ph += d / (S.k * 1.5 * (D.zan || 1.75)); const ci = ((I.ph % 1) + 1) % 1; S.F = o.al || !FP[c.id] ? (Q._fp && o.al ? Q._fp : { s: -9, n: 0 }) : fpEstado(Q, V) || { s: -9, n: 0 }; if (o.al) { S.F = fpAliado(Q); } S.u = t - S.F.s; S.re = (I.re = (I.re || 0) + dt);
  S.ci = ci; D.pose(S); const ocu = S.atq > 0.05 || S.apunta, mira = S.mira !== undefined ? S.mira : Q.angle;
  // el cuerpo va hacia donde camina; al atacar, el tronco gira hacia el objetivo y, si queda a la espalda, anda hacia atrás
  let base = S.mue > 0.15 && I.dir !== undefined ? I.dir : mira, atras = false; if (ocu && S.mue > 0.15 && Math.abs(angDiff(mira, base)) > 1.95) { base += Math.PI; atras = true; } if (S.entero) base = mira; if (S.rumbo !== undefined) base = S.rumbo;
  const tk = o.foto ? 0 : (D.tres ?? 0.5), y3 = (y, k) => y - k * Math.sin(y) * acSuave(Math.cos(y), -0.95, -0.2), y = y3(t3Yaw(base), tk * (1 - 0.5 * S.mue)), ym = y3(t3Yaw(mira), tk * (1 - 0.5 * S.mue)), yt = y3(t3Yaw(mira), tk * 0.6);   // de perfil se abre un poco hacia la cámara: se le ven la cara y el pecho; el arma sigue yendo a donde apunta
  I.yaw = I.yaw === null ? y : t3Gira(I.yaw, y, 1 - Math.exp(-dt * (S.gira || (S.u < 0.12 && ocu && !atras ? 45 : 13)))); const tq = ocu && !S.entero ? clamp(Math.atan2(Math.sin(yt - I.yaw), Math.cos(yt - I.yaw)), -1.9, 1.9) : 0; I.tor = (I.tor || 0) + (tq - (I.tor || 0)) * (1 - Math.exp(-dt * (S.u < 0.12 ? 90 : 24)));
  const ca = clamp(Math.atan2(Math.sin(ym - I.yaw), Math.cos(ym - I.yaw)), -0.8, 0.8); I.cue = (I.cue || 0) + ((ocu ? 0 : ca) - (I.cue || 0)) * (1 - Math.exp(-dt * 9));
  const W = D.corre || 'corre', fc = atras ? 1 - ci : ci; S.L.unshift([S.quieto || D.quieto || 'quieto', S.re, 1 - S.mue, ''], [W, -Math.max(0.001, fc), S.mue, '']);
  if (Q.hurtFlash > (I.hfA || 0) + 0.02) { I.daR = t - (I.daT ?? -9) < 1.3; I.daT = t; I.daS = (I.daS || 1) * -1; } I.hfA = Q.hurtFlash || 0; const da = t - (I.daT ?? -9), dg = da >= 0 && da < 0.34 ? fpGolpe(da, 0.045, 0.28) : 0;   // recibe un golpe: se dobla entero hacia atrás y vuelve
  if (dg > 0 && t3Clip(I, 'golpe')) S.L.push(['golpe', -clamp(0.06 + da * 1.3, 0.02, 0.6), ocu ? 1.2 : 5, '^']); if (dg > 0) { S.cab -= 0.3 * dg; S.z += 5 * Math.sin(Math.PI * clamp(da / 0.18, 0, 1)); }
  const R = I.raiz, rt = (S.retro || 0) * I.M.alto; R.position.set(-Math.cos(base) * rt, 0, -Math.sin(base) * rt); R.scale.setScalar(1); R.rotation.set(0, I.yaw, 0); t3Mezcla(I, S.L, dt, S.atq > 0.5 ? 42 : S.vel); R.updateMatrixWorld(true);
  if (Math.abs(I.tor) > 0.01) { t3Tuerce(I, 'hips', I.tor * 0.16); t3Tuerce(I, 'spine', I.tor * 0.42); t3Tuerce(I, 'chest', I.tor * 0.42); } if (Math.abs(I.cue) > 0.02) { t3Tuerce(I, 'chest', I.cue * 0.25); t3Tuerce(I, 'head', I.cue * 0.75); } if (dg > 0) { t3Tuerce(I, 'chest', 0.34 * I.daS * dg, -0.3 * dg); t3Tuerce(I, 'head', -0.2 * I.daS * dg, -0.25 * dg); } if (D.antes) D.antes(S); R.updateMatrixWorld(true); t3Cara(I, D.cara ?? 1); if (D.tras) D.tras(S); const ve = 1 / 210; S.vx = d && dt ? dx / dt * ve : 0; S.vz = d && dt ? dy / dt * ve / T3_C : 0; t3Blando(I, S.vx, S.vz, dt, t);
  const al = S.k * I.M.alto; I.z = S.z; I.cabeceo = 0; I.ladeo = 0; const q = S.cab + S.mue * (D.echa ?? 0.1) * (atras ? -0.5 : 1); I.incX = Math.cos(base) * q; I.incZ = Math.sin(base) * q; I.fino = MOBILE || OPT.fx === 'bajo' ? 1 : 1.25; t3Coloca(I, S.lado || al * (D.lad || 1.7) + 40 + S.z * 1.3, al);
  const U = I.U, lz = o.al ? 1 : 1.07; U.uLuz.value.set(lz, lz, lz, 1); const C = D.canto || [1, 0.85, 0.95, 1]; U.uCanto.value.set(C[0], C[1], C[2], C[3]); const os = I.id === 'umbrarca'; U.uFlash.value.set(os ? 0.85 : 1, os ? 0.75 : 0.6, os ? 1 : 0.5, da >= 0 && da < 0.07 ? (I.daR ? 0.1 : os ? 0.2 : 0.26) : 0); if (!I.daR && da >= 0.07 && da < 0.3) { const q = 1 - (da - 0.07) / 0.23; U.uFlash.value.set(1, 0.22, 0.16, (os ? 0.14 : 0.28) * q); }; U.uTinte.value.set(1, 1, 1, 0); U.uDis.value = 0; U.uAl.value = S.al * (Q.stealth > 0 ? 0.5 : 1); I.gros = D.gros || 1.7; U.uBorde.value.set(0, 0, 0);
  if (!o.al && Q === me && SI.k > 0.02 && SI.t === t) { const s = Math.min(1, SI.k * 1.2); U.uBorde.value.set(0.9 * s, 0.82 * s, 0.6 * s); } if (D.luz) D.luz(S); t3Oro(S); I.S = S; I.pies = t3PieY(c.r || 14); return S;
}
function t3HePrepara(cx, cy, t, dt, V) {
  const nv = []; const pon = (Q, c, id, o) => {
    let I = Q._t3h; if (I && I.id !== id) { t3HeDeja(I); I = Q._t3h = null; } if (!I) { I = Q._t3h = t3HeToma(id); if (!I) return; } (o.cae !== undefined ? t3HeCae : o.obj ? t3ObjPosa : T3_HE[id].bestia ? t3BePosa : t3HePosa)(I, Q, T3_HE[id], t, dt, o); I.hf = T3.f; I.due = Q; nv.push(Q); V.push(I); };
  for (const Q of players) { if (Q.dead && !Q.fusKind && t3HeOk(Q.c) && Q._caeT0 && cdSee(Q.x, Q.y, 160)) { pon(Q, Q.c, Q.c.id, { cae: caeT(Q) }); continue; } if (Q.dead || !t3HeOk(Q.c) || Q.fusKind || Q.tunnel) continue; const id = T3_HE[Q.c.id].id ? T3_HE[Q.c.id].id(Q) : Q.c.id; if (!id || !t3HeOk({ id })) continue; if (!cdSee(Q.x, Q.y, 160)) continue; if (Q === me) siMide(); pon(Q, Q.c, id, {}); }
  for (const al of allies) { if (al.dead || !al.c || al.nieve || al.hallu || !t3HeOk(al.c) || !cdSee(al.x, al.y, 120)) continue; pon(al, al.c, al.c.id, { al: 1, k: T3_HE[al.c.id].k * (al.golemita ? 0.56 : 0.92) }); }
  for (const z of zones) if ((z.fx === 'umesp' || z.fx === 'rbdob') && t3HeZona) t3HeZona(z, pon, t);
  if (typeof t3Altavoces === 'function') t3Altavoces(pon, t);
  for (const Q of T3.hv) if (Q._t3h && Q._t3h.hf !== T3.f) { t3HeDeja(Q._t3h); Q._t3h = null; } T3.hv = nv;
}
const t3HeDe = Q => Q && Q._t3h && (Q._t3h.f === T3.f || T3F.en) ? Q._t3h : null;
// dónde está en el mundo un punto de un hueso suyo (para fogonazos, rayos y tajos)
function t3HePunto(Q, n, p) { const I = t3HeDe(Q); if (!I) return null; const h = t3Hueso(I, n, p); return h && { x: Q.x + h.x, y: Q.y + I.pies + h.y, h: h.h }; }
function t3Avatar(c, x, y, a, o) {   // lo llama drawAvatar antes que nada; true = ya está dibujado
  if (T3.no || !T3.on || !c || c.skin || !T3_HE[c.id]) return false; const Q = o && !o.preview && !o.tend && (o.pl || o.al), I = Q && o.big && !o.sinSombra ? t3HeDe(Q) : null;
  if (I) { const al = ctx.globalAlpha; if (o.pl) ctx.globalAlpha = 1; t3Copia(ctx, I, x, y + I.pies); ctx.globalAlpha = al; return true; } if (Q && o.pl && T3_HE[c.id].id && !T3_HE[c.id].id(o.pl)) return false; if (!t3HeOk(c)) return false;
  const D = T3_HE[c.id]; let J = T3.ret && T3.ret.get(c.id); if (!J) { J = t3HeToma(c.id); if (!J) return false; (T3.ret = T3.ret || new Map()).set(c.id, J); } const s = (o && o.scale) || 1, t = (o && o.t) || 0; t3HeFoto(J, D, a, t, o || {}); const la = D.k * J.M.alto * s * 1.9;
  t3Suelto(ctx, J, x, y + t3PieY(c.r) * s, la, { ve: D.k * J.M.alto * 1.9, px: clamp(Math.abs(ctx.getTransform().a) || 1, 0.7, 3), sinSombra: !!o.noShadow || !!o.sinSombra }); return true;
}
// derrotado: el golpe lo congela, sale despedido de espaldas con la caída grabada, rebota contra el suelo y se queda tendido
function t3HeCae(I, Q, D, t, dt, o) {
  const u = Math.max(0, o.cae - CAE_VUELO), v = clamp(u / (CAE_SUELO - CAE_VUELO), 0, 1), b = u - (CAE_SUELO - CAE_VUELO), R = I.raiz, L = []; if (I.yaw === null || I.caY === undefined || o.cae < 0.05) { I.caY = t3Yaw(Q._caeA || 0); } I.nuevo = I.caF !== Q._caeT0; I.caF = Q._caeT0;
  const S = { I, Q, D, t, dt, L, atq: 1, mue: 0, k: D.k * T3_TALLA, F: { s: -9, n: 0 }, o, u: 9, re: t, al: 1, z: 0, cab: 0, e: 0, est: 1, tip: 0, gesto: () => -1, gs: () => -1, ci: 0, caido: 1 }; L.push(['muere', -clamp(0.06 + 0.9 * (v < 1 ? v * 0.62 : 0.62 + 0.38 * clamp(b / 0.3, 0, 1)), 0.001, 0.985), 1, '']);
  I.yaw = I.caY; R.position.set(0, 0, 0); R.scale.setScalar(1); R.rotation.set(0, I.caY, 0); t3Mezcla(I, L, dt, 40); R.updateMatrixWorld(true); const te = Math.sin(t * 90) * (o.cae < CAE_VUELO ? 0.12 : 0); if (te) t3Tuerce(I, 'chest', te, -0.3); if (D.tras && I.id === 'reybestias') D.tras(S); R.updateMatrixWorld(true); t3Blando(I, -Math.sin(I.caY) * 0.8 * (1 - v), -Math.cos(I.caY) * 0.8 * (1 - v), dt, t);
  const al = S.k * I.M.alto, U = I.U; I.z = 46 * Math.sin(Math.PI * v) * (v < 1 ? 1 : 0) + (b > 0 && b < 0.2 ? 11 * Math.sin(Math.PI * b / 0.2) : 0); I.cabeceo = I.ladeo = I.incX = I.incZ = 0; I.fino = MOBILE || OPT.fx === 'bajo' ? 1 : 1.25; t3Coloca(I, al * 2.3 + 60, al); I.pf = undefined;
  const C = D.canto || [1, 0.85, 0.95, 1], lu = o.cae < CAE_VUELO ? 0.85 : Math.max(0, 0.85 - (o.cae - CAE_VUELO) / 0.16); U.uLuz.value.set(1, 1, 1, 1); U.uCanto.value.set(C[0], C[1], C[2], C[3]); U.uFlash.value.set(1, 0.95, 0.92, lu); U.uTinte.value.set(0.25, 0.2, 0.36, 0.22 * clamp(b / 0.5, 0, 1)); U.uBorde.value.set(0, 0, 0); U.uCar.value = 0; U.uAl.value = 1; U.uDis.value = I.id === 'umbrarca' ? 0.8 * acSuave(b, 0.1, 1.2) : 0; I.gros = D.gros || 1.7; I.S = S; I.pies = t3PieY(Q.c.r || 14);
}
function t3HeFoto(J, D, a, t, o) {   // quieto y de frente a `a`: retratos, vitrinas y vestuario
  const L = [], S = { I: J, Q: { c: { id: J.id, r: 14 }, angle: a }, D, t, dt: 0, L, atq: 0, mue: 0, k: D.k, F: { s: -9, n: o.n || 0 }, o: { foto: 1 }, an: a, u: o.u === undefined ? 9 : o.u, re: t, al: 1, z: 0, cab: 0, gesto: () => -1, gs: () => -1, ci: 0 }; J.nuevo = true; D.pose(S); if (o.moving) L.unshift([D.corre || 'corre', (t * 1.2) % 1 * -0.998 - 0.001, 1, '']); else L.unshift([S.quieto || D.quieto || 'quieto', t, 1, '']); if (o.clip) { L.length = 0; L.push(...o.clip); }
  J.yaw = t3Yaw(a); const R = J.raiz; R.position.set(0, 0, 0); R.scale.setScalar(1); R.rotation.set(0, J.yaw, 0); t3Mezcla(J, L, 0); R.updateMatrixWorld(true); if (D.antes) D.antes(S); R.updateMatrixWorld(true); t3Cara(J, D.cara ?? 1); if (D.tras) D.tras(S); for (const c of J.cad) c.d.set(0, 0, 0); t3Blando(J, 0, 0, 1, t);
  const U = J.U; U.uAl.value = 1; U.uDis.value = 0; U.uFlash.value.w = 0; U.uTinte.value.w = 0; U.uBorde.value.set(0, 0, 0); const C = D.canto || [1, 0.85, 0.95, 1]; U.uCanto.value.set(C[0], C[1], C[2], C[3]); J.gros = D.gros || 1.7; J.z = 0; J.incX = J.incZ = 0; if (D.luz) D.luz(S); t3Coloca(J, 100, D.k * J.M.alto);
}
// ================================================================ los ocho
// ---- Escopetera: el arma siempre en las dos manos; recula con cada tiro y la izquierda tira de la corredera
T3_HE.escopetera = { m: 'escopetera', f: 'cm', k: 50, corre: 'correFusil', quieto: 'fusil', canto: [1.2, 0.85, 0.55, 1],
  pose(S) {
    const { Q, t, u } = S, gC = S.gs('culata'), gR = S.gesto('racion'); S.b = 0; if (S.mue < 0.5) S.apunta = 1;
    if (Q.dash) { S.L.push(['correFusil', -Math.max(0.001, t * 2.4 % 1), 6, '']); S.cab = 0.42; S.rumbo = Math.atan2(Q.dash.vy, Q.dash.vx); S.z = 2; return; }
    if (gR >= 0) { S.L.push(['fusilCarga', -clamp(0.1 + gR * 0.8, 0.001, 0.99), 8, '^']); S.apunta = 1; S.cab = -0.1 * Math.sin(Math.PI * gR); return; }
    const f = gC >= 0 ? gC : u, K = gC >= 0 ? 2.1 : 1; if (f < 0.6) { t3Golpe(S, 'fusilTira', f, 0.05, 0.2, 0.12, 0.6, '^', 9, 1.5); const r = fpGolpe(f, 0.03, 0.2 * K); S.cab = -0.3 * r * K; S.rec = r * K; S.retro = 0.13 * r * K; S.b = fpGolpe(f - 0.16, 0.08, 0.16); S.z = gC >= 0 ? 9 * Math.sin(Math.PI * clamp(f / 0.3, 0, 1)) : 0; }
    else if (Q.reloading && Q.reloadTotal > 0) { const q = clamp(1 - Q.reloadT / Q.reloadTotal, 0, 1); S.L.push(['fusilCarga', -clamp(q, 0.001, 0.99), 8, '^']); S.apunta = 1; S.rel = 1; }
  },
  antes(S) { if (S.rec) { t3Tuerce(S.I, 'chest', -0.16 * S.rec, -0.3 * S.rec); t3Tuerce(S.I, 'head', 0.1 * S.rec, 0.22 * S.rec); } },
  tras(S) { if (S.rel || !S.I.huesos.arma || S.Q.dash) return; t3Apunta(S, 1 - 0.5 * S.mue * (1 - S.atq)); t3Mano(S.I, 'l', t3Punto(S.I, 'arma', -0.02, 0.0, 0.0), 0); },
  luz(S) { const d = S.Q.permDragon || (S.Q.ultBuff && S.Q.ultBuff.id === 'dragon'); if (d) S.I.U.uCanto.value.set(2.6, 0.9, 0.2, 1.6); },
};
// ---- Mago: empuja el báculo al lanzar, lo clava para la tormenta y lo alza para el meteorito
T3_HE.mago = { m: 'mago', f: 'cm', k: 53, canto: [0.9, 0.7, 1.6, 1.1],
  pose(S) {
    const { u } = S, gT = S.gs('toca'), gF = S.gs('lanzaf'), gM = S.gesto('mete');
    if (gT >= 0) { t3Golpe(S, 'dosTajo', gT, 0.3, 0.53, 0.18, 0.85, '', 9, 1.1); S.entero = 1; S.cab = -0.14 * Math.sin(Math.PI * clamp(gT / 0.3, 0, 1)) + 0.2 * fpGolpe(gT - 0.28, 0.04, 0.3); return; }
    if (gF >= 0) { S.atq = 1; t3Golpe(S, 'conjura', gF, 0.3, 0.13, 0.04, 0.72, '^', 9, 1); S.cab = -0.16 * Math.sin(Math.PI * clamp(gF / 0.28, 0, 1)) + 0.24 * fpGolpe(gF - 0.28, 0.04, 0.3); return; }
    if (gM >= 0) { S.L.push(['alza', -clamp(0.05 + gM * 0.7, 0.001, 0.99), 9, '']); S.atq = 1; S.entero = 1; S.z = 10 * Math.sin(Math.PI * gM); return; }
    if (u < 0.5) { t3Golpe(S, 'conjura', u, 0.04, 0.13, 0.04, 0.5, '^', 9, 1); S.cab = 0.1 * fpGolpe(u, 0.04, 0.2); }
  },
  tras(S) {   // el báculo nunca apunta a la cámara: quieto va de pie, un poco adelantado y echado hacia el fondo; al disparar, la gema señala el blanco
    const I = S.I, b = I.huesos.handslotr, ge = S.gs('toca') >= 0 || S.gesto('mete') >= 0, gF = S.gs('lanzaf'), al = gF < 0 ? 0 : t3On(gF, 0, 0.14, 0.24, 0.31), w = ge ? 0 : 1; I.bv = I.bv === undefined || S.o.foto ? w : I.bv + (w - I.bv) * (1 - Math.exp(-S.dt * 14)); if (!b || I.bv < 0.02) return; const g = gF >= 0 ? t3On(gF, 0.24, 0.31, 0.46, 0.7) : S.o.foto && S.u > 1 ? 0 : t3On(S.u, 0, 0.05, 0.2, 0.42), y = I.yaw + 0.25 * (1 - g), ch = I.huesos.chest; if (ch) { const C = ch.getWorldPosition(t3v('mgc')), q = I.yaw + (I.tor || 0); const fr = Math.max(0, Math.cos(q)) * (1 - g), la = 0.42 + (0.3 + 0.34 * Math.max(0, Math.sin(q))) * Math.min(1, fr * 1.6), si = acSuave(Math.abs(Math.sin(q)), 0.74, 0.98) * (1 - g), ad = 0.5 - 0.1 * fr + 0.42 * si; t3Mano(I, 'r', C.add(t3v('mgm').set(Math.sin(q) * ad - Math.cos(q) * la, -0.3 + 0.12 * g + 0.5 * al, Math.cos(q) * ad + Math.sin(q) * la)), I.bv * (1 - 0.6 * g)); } const W = b.getWorldQuaternion(t3q('bw')), D = t3v('bd').set(0, 1, 0).applyQuaternion(W), fb = Math.max(0, Math.cos(y)) * (1 - g), U = t3v('bu').set(Math.sin(y) * (0.75 + 0.55 * g) - 0.42 * fb, 1 - 0.35 * g, Math.cos(y) * (0.6 + 0.7 * g) - 0.34 * (1 - g) - 0.5 * fb).normalize(), R = t3q('br').setFromUnitVectors(D, U).slerp(t3q('bi').identity(), 1 - I.bv), P = b.parent.getWorldQuaternion(t3q('bp')); t3Toca(I, b); b.quaternion.copy(P.invert()).multiply(R).multiply(W); b.updateMatrixWorld(true); } };
// ---- Chef: lanza cuchillos con la derecha; la sartén es la izquierda
T3_HE.chef = { m: 'chef', f: 'cm', k: 50, canto: [1.1, 0.9, 0.8, 1],
  pose(S) {
    const { u, t } = S, gS = S.gs('sarten'), gU = S.gs('sirve'), gT = S.gs('tarta');
    if (gS >= 0) { t3Golpe(S, 'dosBarre', gS, 0.2, 0.36, 0.1, 0.62, '', 9, 1.2); S.entero = 1; S.cab = -0.12 * Math.sin(Math.PI * clamp(gS / 0.18, 0, 1)) + 0.24 * fpGolpe(gS - 0.18, 0.04, 0.3); return; }
    if (gU >= 0) { S.L.push(['celebra', gU, 9, '']); S.atq = 1; S.entero = 1; return; }
    if (gT >= 0) { t3Golpe(S, 'lanza', gT, 0.2, 0.47, 0.2, 0.55, '^', 9, 1.3); S.cab = 0.18 * fpGolpe(gT - 0.16, 0.05, 0.25); return; }
    if (u < 0.45) { t3Golpe(S, 'lanza', u, 0.045, 0.49, 0.38, 0.45, '^', 9, 1.25); S.cab = 0.1 * fpGolpe(u, 0.05, 0.2); S.la = 1; }
  },
  tras(S) { const gS = S.gs('sarten'); if (gS >= 0 && gS < 0.6) { t3Sarten(S, gS); return; }
    const gP = S.gs('tarta'); if (gP >= 0 && gP < 0.45) {   // saca la tarta de detrás de la cadera, la sube en la palma y la lanza
      const I = S.I, ch = I.huesos.chest, kn = I.huesos.handslotr; if (kn) { kn.scale.setScalar(0.001); kn.updateMatrixWorld(true); } if (ch) { const y = t3Yaw(S.Q.angle), up = acSuave(gP, 0, 0.09), la = acSuave(gP, 0.14, 0.2), f = -0.2 - 0.14 * up + 1.15 * la, l = 0.44 + 0.16 * up - 0.48 * la, h = -0.3 + 0.95 * up - 0.3 * la; t3Mano(I, 'r', ch.getWorldPosition(t3v('tc')).add(t3v('td').set(Math.sin(y) * f - Math.cos(y) * l, h, Math.cos(y) * f + Math.sin(y) * l)), 1 - acSuave(gP, 0.3, 0.45)); } return; } if (S.I.huesos.handslotl) S.I.huesos.handslotl.scale.setScalar(1); const I = S.I, b = I.huesos.handslotr; if (b) { const k = S.la ? (S.u < 0.045 ? 1 : acSuave(S.u, 0.17, 0.25)) : 1; b.scale.setScalar(Math.max(0.001, k)); b.updateMatrixWorld(true); } if (S.la) { const y = I.yaw + (I.tor || 0); t3Mano(I, 'l', t3Punto(I, 'hips', 0, 0, 0, 'ch').add(t3v('cd').set(Math.cos(y) * 0.5 - Math.sin(y) * 0.05, -0.34, -Math.sin(y) * 0.5 - Math.cos(y) * 0.05)), 0.85 * (1 - acSuave(S.u, 0.3, 0.45))); } } };   // el cuchillo que vuela es el que tenía en la mano; la sartén baja para no taparle la cara
function t3Ejes(I, n) {   // hacia dónde mira lo que lleva una mano (frente y arriba del modelo), en el espacio de ese hueso
  const K = I.ejes || (I.ejes = {}); if (K[n]) return K[n]; let M = null; I.raiz.traverse(o => { if (!M && o.skeleton) { const i = o.skeleton.bones.indexOf(I.huesos[n]); if (i >= 0) M = o.skeleton.boneInverses[i]; } }); return K[n] = M ? [new TRES.Vector3(0, 0, 1).transformDirection(M), new TRES.Vector3(0, 1, 0).transformDirection(M)] : null;
}
function t3Blande(S, n, D, U) {   // pone un hueso de la mano apuntando a D con la cara hacia U
  const I = S.I, b = I.huesos[n], E = t3Ejes(I, n); if (!b || !E) return; const M = T3._mb || (T3._mb = [new TRES.Matrix4(), new TRES.Matrix4(), new TRES.Vector3(), new TRES.Vector3()]), base = (m, d, u) => { const x = M[2].crossVectors(u, d).normalize(), y = M[3].crossVectors(d, x).normalize(); return m.makeBasis(x, y, d); };
  base(M[0], D, U); base(M[1], E[0], E[1]); const W = t3q('sw').setFromRotationMatrix(M[0].multiply(M[1].transpose())), P = b.parent.getWorldQuaternion(t3q('sp')).invert(); t3Toca(I, b); b.quaternion.copy(P.multiply(W)); b.updateMatrixWorld(true);
}
function t3Sarten(S, u) {   // sartenazo a dos manos: la sartén crece, barre el arco entero con la cara por delante y se queda temblando
  const I = S.I, ch = I.huesos.chest, b = I.huesos.handslotl, kn = I.huesos.handslotr; if (!ch || !b) return; if (kn) { kn.scale.setScalar(0.001); kn.updateMatrixWorld(true); }
  const w = 1 - acSuave(u, 0.42, 0.6), a0 = S.Q.angle, a = a0 + (1.3 + 0.35 * acSuave(u, 0, 0.14)) * (1 - acSuave(u, 0.11, 0.18)) - 1.0 * acSuave(u, 0.3, 0.44) + 0.1 * Math.sin((u - 0.18) * 90) * Math.exp(-Math.max(0, u - 0.18) * 22) * (u > 0.18 ? 1 : 0), y = t3Yaw(a), D = t3v('sd').set(Math.sin(y), 0.02, Math.cos(y)).normalize(), C = ch.getWorldPosition(t3v('sc')), m = 0.34 + 0.16 * acSuave(u, 0.12, 0.2), H = t3v('sh').set(C.x + D.x * m, C.y - 0.02, C.z + D.z * m);
  t3Mano(I, 'l', H, w); t3Mano(I, 'r', t3v('sr').copy(H).addScaledVector(D, -0.13), w); if (w > 0.5) t3Blande(S, 'handslotl', D, t3v('su').set(Math.cos(y) * 0.6, 0.8, -Math.sin(y) * 0.6)); b.scale.setScalar(1 + 0.62 * acSuave(u, 0, 0.17) * w); b.updateMatrixWorld(true); S.lado = Math.max(S.lado || 0, S.k * 4.6);
}
const t3GolRoca = g => ({ d: 44 * (1 - acSuave(g, 0.1, 0.2)) + 50 * acSuave(g, 0.23, 0.3), lift: 92 * acSuave(g, 0.04, 0.18) - 30 * acSuave(g, 0.23, 0.3) });   // por dónde va el peñasco (píxeles): lo siguen la piedra y las dos manos
// ---- Gólem: enorme y pesado; puñetazo con cada brazo
T3_HE.golem = { m: 'golemHeroe', f: 'cg', k: 33, zan: 1.5, corre: 'anda', canto: [0.4, 1.3, 1.25, 1], echa: 0.05, gros: 2,
  pose(S) {
    const { Q, u } = S, gP = S.gs('pisa'), gA = S.gs('arranca'), gE = S.gs('estalla');
    if (gP >= 0) { t3Golpe(S, 'machaca', gP, 0.36, 0.3, 0.06, 0.75, '', 1.7, 1.1); S.entero = 1; S.z = 26 * Math.sin(Math.PI * clamp(gP / 0.36, 0, 1)) ** 0.8 * (gP < 0.36 ? 1 : 0); return; }
    if (gA >= 0) { t3Golpe(S, 'dosGolpe', gA, 0.3, 0.3, 0.1, 0.65, '', 2, 1.4); S.entero = 1; return; }
    if (gE >= 0) { S.L.push(['musculo', -clamp(0.08 + gE * 0.5, 0.001, 0.99), 9, '']); S.atq = 1; S.entero = 1; return; }
    if (u < 0.55) { if (S.F.n & 1) t3Golpe(S, 'puño', u, 0.05, 0.42, 0.3, 0.55, '^', 9, 1.1); else t3Golpe(S, 'tajo', u, 0.05, 0.4, 0.28, 0.55, '^', 9, 1.1); S.cab = 0.14 * fpGolpe(u, 0.05, 0.3); }
    const p = S.ci * 2 % 1; S.z += S.mue * 7 * Math.sin(Math.PI * clamp(p * 1.25, 0, 1)); S.cab += S.mue * 0.07 * Math.sin(p * TAU);
  },
  antes(S) {   // anda como una mole: balancea la cadera y los hombros a cada paso y lleva los brazos abiertos
    const I = S.I, pn = Math.floor(S.ci * 2 + 0.28); if (pn !== I.pn) { if (I.pn !== undefined && S.mue > 0.6 && !S.o.foto && !game.lobby) { const s = pn & 1 ? 1 : -1, a = I.yaw; rfx({ k: 't3huella', x: S.Q.x + Math.cos(a) * 15 * s, y: S.Q.y - Math.sin(a) * 11 * s + 6, s: pn % 50, life: 0.5 }); if (S.Q === me) game.shake = Math.max(game.shake, 1.6); } I.pn = pn; } const y = I.yaw + (I.tor || 0), F = t3v('gf').set(Math.sin(y), 0, Math.cos(y)), b = Math.sin(S.ci * TAU) * S.mue, a = S.atq > 0.3 ? 0 : 0.16 + 0.14 * S.mue; t3Mundo(I, 'hips', F, 0.13 * b); t3Mundo(I, 'chest', F, -0.2 * b); t3Tuerce(I, 'chest', 0.2 * b); t3Mundo(I, 'upperarml', F, a); t3Mundo(I, 'upperarmr', F, -a);
  },
  tras(S) {   // el puño llega justo hasta donde pega: sin esto tocaba a enemigos que no recibían nada
    const gA = S.gs('arranca'); if (gA >= 0 && gA < 0.52) {   // las dos manos van pegadas al peñasco hasta que lo suelta
      const r = t3GolRoca(gA), a = S.Q.angle, y = t3Yaw(a), w = acSuave(gA, 0, 0.05) * (1 - acSuave(gA, 0.36, 0.52)), X = Math.cos(a) * r.d / S.k, Y = r.lift / (S.k * T3_S) + 0.2, Z = Math.sin(a) * r.d / (S.k * T3_C); for (const [s, z] of [['l', 1], ['r', -1]]) t3Mano(S.I, s, t3v('gr' + s).set(X + Math.cos(y) * 0.46 * z, Y, Z - Math.sin(y) * 0.46 * z), w); return;
    }
    const u = S.u, g = S.o.foto ? 0 : t3On(u, 0, 0.02, 0.24, 0.46), I = S.I, ch = I.huesos.chest; if (g < 0.02 || S.gs('pisa') >= 0 || S.gs('arranca') >= 0 || S.gs('estalla') >= 0 || !ch) return; const C = ch.getWorldPosition(t3v('gc')); for (const s of ['l', 'r']) { const h = I.huesos['hand' + s]; if (!h) continue; const p = h.getWorldPosition(t3v('gh' + s)); p.sub(C); const q = Math.hypot(p.x, p.z), m = 1.3; if (s === (S.F.n & 1 ? 'r' : 'l')) { const a = t3Yaw(S.Q.angle), l = u < 0.03 ? 0.62 + 0.46 * u / 0.03 : 1.08 - 0.34 * acSuave(u, 0.16, 0.4), lado = (s === 'r' ? -1 : 1) * 0.16; const ar = Math.max(0, -Math.sin(S.Q.angle)), l2 = l * (1 + 0.3 * ar); p.set(Math.sin(a) * l2 + Math.cos(a) * lado * (1 + 3.4 * ar), -0.28 + 1.15 * ar, Math.cos(a) * l2 - Math.sin(a) * lado);   // hacia arriba lo sube y lo abre: si no, su propio cuerpo tapaba el puñetazo
      } else if (q > m) { const k = m / q; p.x *= 1 + (k - 1) * g; p.z *= 1 + (k - 1) * g; } t3Mano(I, s, p.add(C), g); if (s === (S.F.n & 1 ? 'r' : 'l')) { t3Toca(I, h); h.scale.setScalar(1 + 0.6 * g * (1 - acSuave(u, 0.12, 0.38))); h.updateMatrixWorld(true); } }   // el puño que pega crece en el golpe
  },
  fxp(S, e) { } };
// ---- Rockera: la guitarra cuelga del pecho; una mano en el mástil y la otra rasguea
T3_HE.rockera = { m: 'rockera', f: 'cm', k: 50, canto: [1.6, 0.6, 1.1, 1.1], echa: 0.07,
  pose(S) {
    const { Q, u, t } = S, gP = S.gesto('punteo'), gC = S.gesto('concierto'), gM = S.gs('molino'); S.ra = u < 0.34 ? fpGolpe(u, 0.04, 0.3) : 0; S.bo = S.mue < 0.2 ? 1 : 0.4;
    if (gP >= 0) { S.ra = 0.5 + 0.5 * Math.sin(t * 42); S.cab = -0.26 * Math.sin(Math.PI * gP); S.atq = 1; S.pu = 1; } if (gC >= 0) { S.L.push(['celebra', gC * 0.9, 5, '_']); S.atq = 1; S.entero = 1; S.z = 24 * Math.abs(Math.sin(Math.PI * gC * 1.5)); S.ra = 0.5 + 0.5 * Math.sin(t * 36); } if (gC < 0 && gP < 0 && gM < 0 && Q._rkCon && !Q._rkCon.end) { const bl = 60 / ((Q.c.bpm || 120) + (Q.bpmBonus || 0)), b = game.t / bl % 1; S.ra = 0.5 + 0.5 * Math.sin(t * 30); S.cab = -0.16 + 0.34 * (1 - b) ** 2; S.z += 15 * Math.sin(Math.PI * b); S.atq = 1; } if (Q.solo) {   // solo: rodilla al suelo, espalda arqueada y melena atrás; cada compás, un latigazo de cabeza
      const s = 5 + (Q.soloExtra || 0) - Q.solo.t, k = acSuave(s, 0, 0.16), bl = 60 / ((Q.c.bpm || 120) + (Q.bpmBonus || 0)), b = game.t / bl % 1; S.L.push(['agachado', 0.3, 7 * k, '']); S.atq = 1; S.pu = 1; S.ra = 0.5 + 0.5 * Math.sin(t * 44); S.cab = (-0.42 + 0.3 * (1 - b) ** 4) * k + 0.05 * Math.sin(t * 9); }
    const gF = Q._rkSolo && Q._rkSolo.t1 && !Q.solo ? t - Q._rkSolo.t1 : -1; if (gF >= 0 && gF < 0.5) { S.atq = 1; S.z += 34 * Math.sin(Math.PI * clamp(gF / 0.4, 0, 1)); S.ra = fpGolpe(gF, 0.2, 0.3); S.cab = -0.2 + 0.5 * acSuave(gF, 0.2, 0.34); }   // acorde final de un salto
    if (gM >= 0) { S.mo = clamp(gM / 0.25, 0, 1); S.atq = 1; S.cab = -0.15 + 0.3 * acSuave(gM, 0.16, 0.26); } if (u < 0.34) { S.atq = 1; S.cab += 0.34 * S.ra - 0.12 * fpGolpe(u - 0.14, 0.08, 0.12); S.z += 7 * Math.sin(Math.PI * clamp(u / 0.24, 0, 1)); }
  },
  antes(S) { const b = Math.sin(S.t * 7.2) * S.bo; t3Tuerce(S.I, 'head', 0, 0.06 * b + 0.16 * S.ra); t3Tuerce(S.I, 'hips', 0.16 * Math.sin(S.t * 3.6) * S.bo + 0.22 * S.ra); t3Tuerce(S.I, 'chest', -0.1 * Math.sin(S.t * 3.6) - 0.2 * S.ra, S.pu ? -0.2 : 0.03 * b); },
  tras(S) {
    const I = S.I; if (!I.huesos.guitarra) return; const r = S.ra, q = Math.sin(S.t * 7.2) * 0.02; t3Mano(I, 'l', t3Punto(I, 'guitarra', 0.03, (S.pu ? 0.5 + 0.1 * Math.sin(S.t * 19) : 0.58) + q, 0.06), 1);
    const T = t3Punto(I, 'guitarra', 0.02 + 0.62 * (0.5 - r), -0.12 - 0.04 * r, 0.12 + 0.12 * Math.sin(Math.PI * r), 'mr'); if (S.mo !== undefined) { const h = I.huesos.upperarmr.getWorldPosition(t3v('ho')), a = -2.2 + S.mo * Math.PI * 2, f = Math.sin(Math.PI * S.mo), D = t3v('di').set(-0.14, -Math.cos(a) * 0.55, Math.sin(a) * 0.55).applyAxisAngle(t3v('ej').set(0, 1, 0), I.yaw + I.tor).add(h); T.lerp(D, f); } t3Mano(I, 'r', T, 1);
  } };
// ---- Médico: pistola de jeringas al frente; serrucha, bombea y suelta la supercarga
T3_HE.medico = { m: 'medico', f: 'cm', k: 50, canto: [1.3, 0.8, 0.8, 1],
  pose(S) {
    const { Q, t, u } = S, gS = S.gs('serrucho'), gU = S.gesto('uber'), gG = S.gs('gorda'), cu = Q.beamIdx >= 0; if (!S.o.foto) S.L.push(['pistola', S.re, u < 2 || cu ? 5 : 2.2, '^']);
    if (gS >= 0) { t3Golpe(S, 'tajoHor', gS, 0.14, 0.22, 0.05, 0.5, '^', 12, 1.2); S.cab = 0.2 * fpGolpe(gS - 0.1, 0.05, 0.25); return; }
    if (gU >= 0) { S.L.push(['celebra', gU * 0.9, 9, '']); S.atq = 1; S.entero = 1; S.z = 12 * Math.sin(Math.PI * gU); return; }
    if (cu) { S.apunta = 1; S.cab = -0.05; } if (gG >= 0) { t3Golpe(S, 'pistolaTira', gG, 0.04, 0.14, 0.06, 0.6, '^', 9, 0.9); S.rec = fpGolpe(gG, 0.04, 0.34) * 2; S.cab = -0.28 * fpGolpe(gG, 0.04, 0.3); return; }
    if (Q.reloading && Q.reloadTotal > 0) { S.L.push(['pistolaCarga', -clamp(1 - Q.reloadT / Q.reloadTotal, 0.001, 0.99), 9, '^']); S.apunta = 1; return; }
    if (u < 0.35) { t3Golpe(S, 'pistolaTira', u, 0.03, 0.14, 0.06, 0.35, '^', 9, 1.6); S.rec = fpGolpe(u, 0.02, 0.12); S.cab = -0.07 * S.rec; }
  }, antes(S) { if (S.rec) t3Tuerce(S.I, 'chest', 0, -0.12 * S.rec); },
  tras(S) { const b = S.I.huesos.arma; if (!b) return; const s = S.gs('serrucho'), k = s >= 0 && s < 0.56 ? Math.max(0.001, 1 - acSuave(s, 0, 0.05), acSuave(s, 0.42, 0.56)) : 1; b.scale.setScalar(k); if (s >= 0 && s < 0.46) { const ch = S.I.huesos.chest, y = t3Yaw(t3SierraA(S.Q, s)), C = ch.getWorldPosition(t3v('mc')), w = acSuave(s, 0, 0.06) * (1 - acSuave(s, 0.38, 0.46)); t3Mano(S.I, 'r', C.add(t3v('mm').set(Math.sin(y) * 0.78, -0.2, Math.cos(y) * 0.78)), w); b.updateMatrixWorld(true); return; } if (k < 1) b.updateMatrixWorld(true); else if (S.gesto('uber') < 0 && !(S.Q.reloading && S.Q.reloadTotal > 0)) t3Apunta(S); },
};
const t3SierraA = (Q, s) => Q.angle + 1.05 - 1.85 * acSuave(s, 0.05, 0.22) - 0.12 * acSuave(s, 0.22, 0.32) + 1.0 * acSuave(s, 0.31, 0.47);   // por dónde va la sierra: la misma cuenta para la mano y para la hoja
// ---- Maestro de las Sombras: no pisa, se desliza; las garras barren bajas y las fisuras se encienden con cada sombra
T3_HE.umbrarca = { m: 'umbrarca', f: 'cm', k: 53, tres: 0.8, corre: 'quieto', canto: [0.5, 0.36, 1.25, 1.2], echa: 0.34, gros: 1.9,
  pose(S) {
    const { Q, t, o } = S; S.z = 5 + 2.5 * Math.sin(t * 2.3 + (o.esp ? Q.sd || 0 : 0)); const u = o.esp ? Q.u : o.foto ? 9 : t - (Q.umA || -9), gE = S.gs('eclip'), gO = S.gs('orden'), sg = o.esp ? (Q.nk & 1 ? 1 : -1) : Q.umAs || 1;
    if (!o.foto) { S.L.push(['guardia', S.re, 0.8 + S.mue, '^']); }
    if (gE >= 0) { S.L.push(['invoca', -(gE < 0.52 ? 0.3 + 0.42 * acSuave(gE, 0, 0.52) ** 1.4 : 0.72 + 0.14 * clamp((gE - 0.52) / 0.5, 0, 1)), 9, '']); S.atq = 1; S.entero = 1; S.z += 34 * acSuave(gE, 0, 0.34) * (1 - acSuave(gE, 0.42, 0.53)) - 5 * acSuave(gE, 0.46, 0.53); return; }
    if (gO >= 0) { S.L.push(['invoca', -(gO < 0.14 ? 0.3 + 0.12 * acSuave(gO, 0, 0.14) : 0.42 + 0.34 * acSuave(gO, 0.14, 0.3)), 9 * (1 - acSuave(gO, 0.42, 0.6)), '^']); S.atq = 1; S.cab = -0.2 * fpGolpe(gO - 0.12, 0.08, 0.35); S.z += 12 * fpGolpe(gO - 0.1, 0.1, 0.35); return; }
    if (u < 0.42) { if (sg > 0) t3Golpe(S, 'tajoDiag', u, 0.05, 0.44, 0.28, 0.42, '^', 10, 1.3); else t3Golpe(S, 'dosBarre', u, 0.05, 0.36, 0.2, 0.42, '^', 10, 1.3); S.cab = 0.24 * fpGolpe(u, 0.06, 0.28); }
  },
  antes(S) {   // al salir del suelo brota estirado, se pasa de alto y se asienta
    const b = S.I.huesos.root; if (!b) return; const j = S.o.esp || S.o.foto ? 9 : S.t - (S.Q.umJ || -9), k = j >= 0 && j < 0.34, h = k ? 0.04 + 1.24 * acSuave(j, 0, 0.12) - 0.36 * acSuave(j, 0.1, 0.22) + 0.08 * acSuave(j, 0.2, 0.34) : 1, w = k ? 1.5 - 0.72 * acSuave(j, 0, 0.12) + 0.3 * acSuave(j, 0.1, 0.22) - 0.08 * acSuave(j, 0.2, 0.34) : 1; b.scale.set(w, h, w); if (k) b.updateMatrixWorld(true);
  },
  tras(S) {   // de espaldas a la cámara, las garras barren por delante y por encima de él: el zarpazo de siempre le pasaba por la nuca y parecían púas que le salían de la espalda
    const { Q, o, t, I } = S, u = o.esp ? Q.u : t - (Q.umA || -9), ar = o.foto ? 0 : acSuave(-Math.sin(Q.angle || 0), 0.35, 0.8); if (ar < 0.02 || !(u >= 0 && u < 0.46) || S.gs('eclip') >= 0 || S.gs('orden') >= 0) return; const ch = I.huesos.chest; if (!ch) return; const C = ch.getWorldPosition(t3v('uc')), w = ar * (1 - acSuave(u, 0.28, 0.46)), sg = o.esp ? (Q.nk & 1 ? 1 : -1) : Q.umAs || 1, a = t3Yaw(Q.angle), q = acSuave(u, 0, 0.13), F = [Math.sin(a), Math.cos(a)];
    for (const [s, z] of [['l', 1], ['r', -1]]) { const d = z === sg ? 1.5 - 1.7 * q : 1.15, L = z * d, l = z === sg ? 1.0 : 0.35; t3Mano(I, s, t3v('um' + s).set(C.x + F[0] * l + F[1] * L, C.y + (z === sg ? 0.75 - 0.35 * q : -0.1), C.z + F[1] * l - F[0] * L), w); }
  },
  luz(S) {
    const { Q, t, o, I } = S, U = I.U; if (o.esp) { U.uCar.value = 0; U.uTinte.value.set(0.05, 0.02, 0.16, 0.78); U.uCanto.value.set(1.5, 1.1, 3.2, 1.5); U.uBorde.value.set(0.78, 0.68, 1); U.uAl.value = 0.88; U.uDis.value = (1 - Q.fi) * 0.95; U.uT.value = Q.sd || 0; return; }
    if (o.foto) { U.uCar.value = 6; return; } const lu = umLuces({ pl: Q, t }); U.uCar.value = lu.v.reduce((a, b) => a + b, 0) + (Q.umQ > 0 ? 6 : 0); const f = Math.max(...lu.f, 0), j = t - (Q.umJ || -9); if (f > 0) U.uFlash.value.set(0.75, 0.66, 1, Math.max(U.uFlash.value.w, f * 0.4)); if (j >= 0 && j < 0.4) { U.uFlash.value.set(0.8, 0.7, 1, 0.5 * Math.max(0, 1 - j / 0.12)); const q = 1 - j / 0.4; U.uCanto.value.set(1.6 + 2.2 * q, 1.2 + 2 * q, 3 + 2 * q, 1.5 + 2 * q); U.uBorde.value.set(0.85 * q, 0.75 * q, q); } if (Q.umQ > 0) { const q = 1 + 0.25 * Math.sin(t * 6); U.uCanto.value.set(1.9 * q, 1.2 * q, 4.4 * q, 2.2); U.uBorde.value.set(0.52, 0.3, 1); }
  } };
// ---- Rey de las Bestias: la vara va a la espalda, la saca al golpear y en el tercer golpe crece de verdad hasta donde pega
T3_HE.reybestias = { m: 'reybestias', lad: 2.3, f: 'cm', k: 54, canto: [1.35, 0.95, 0.5, 1.1], zan: 1.9, echa: 0.2,
  id(Q) { if (!Q._rbP && T3.on) { Q._rbP = 1; for (const n of Object.values(T3_RBF)) t3Pide(T3_HE[n].m); } const F = rbMorf(Q, rbForma({ pl: Q })).F; return F && T3_RBF[F] && t3Hay(T3_HE[T3_RBF[F]].m) ? T3_RBF[F] : 'reybestias'; },   // las formas se piden en cuanto aparece; si alguna aún no ha llegado, sigue siendo el mono, nunca el dibujo viejo
  pose(S) {
    const { Q, t, o } = S, u = o.esp ? Q.u : o.foto ? 9 : t - (Q.rbA || -9), k = o.esp ? (u < 0.7 ? 1 + (Q.nk & 1) : 0) : Q.rbAk || 0, gC = S.gs('clava'), gS = S.gs('sopla'); if (!o.foto && !o.esp) S.k *= rbMorf(Q).k; S.e = 0; S.est = 1; S.tip = 0; S.sop = -1;
    if (Q.rbJt > 0 && Q.rbJd > 0) { const f = 1 - Q.rbJt / Q.rbJd; S.L.push(['esquiva', -clamp(f, 0.001, 0.99), 9, '']); S.z = 26 * Math.sin(Math.PI * f); S.rumbo = Q.rbJa; S.atq = 1; S.entero = 1; return; }
    if (gC >= 0) { t3Golpe(S, 'dosTajo', gC, 0.5, 0.53, 0.14, 1.1, '', 9, 1); S.entero = 1; S.e = 1; S.est = 1 + 0.5 * acSuave(gC, 0.1, 0.45); S.z = 46 * Math.sin(Math.PI * clamp((gC - 0.1) / 0.4, 0, 1)); return; }
    if (gS >= 0) { S.sop = gS; S.cab = -0.2 * acSuave(gS, 0.1, 0.27) * (1 - acSuave(gS, 0.28, 0.34)) + 0.3 * fpGolpe(gS - 0.28, 0.04, 0.26); return; }
    if (k > 0 && k < 4 && u < 0.66) {
      const c = k === 1 ? t3Golpe(S, 'dosBarre', u, 0.075, 0.37, 0.2, 0.62, '^', 10, 1.35) : k === 2 ? t3Golpe(S, 'dosGiro', u, 0.075, 0.31, 0.22, 0.62, '^', 10, 1.5) : t3Golpe(S, 'dosEstoca', u, 0.08, 0.27, 0.14, 0.66, '^', 10, 0.7); S.e = c > 0.02 ? 1 : 0; S.ap = k; S.ur = u;
      const R = (k === 3 ? RB_R.v3 * (Q.rbLargo || 1) : RB_R.v1) * (Q.reachMult || 1) * (o.esp ? 0.62 : 1); S.tip = R * (k === 3 ? (1 - (1 - clamp((u - 0.03) / 0.06, 0, 1)) ** 3) * (1 - acSuave(u, 0.24, 0.4)) : Math.sin(Math.PI * clamp((u + 0.06) / 0.44, 0, 1)) ** 0.5); S.cab = (k === 3 ? 0.3 : 0.16) * fpGolpe(u, 0.07, 0.3); S.k3 = k === 3 && u < 0.4; }
    else if (!o.foto && !o.esp && S.mue < 0.1 && u > 3) { const q = (I => I.ocio = S.mue < 0.1 && !Q.anim ? (I.ocio || 0) + S.dt : 0)(S.I), z = (q - 5) % 11; if (q > 5 && z < 1.34) { S.L.push(['dosGira', z, 8, '^']); S.e = 1; } } else if (!o.foto) S.I.ocio = 0;
  },
  antes(S) {   // el golpe sale de la cadera: se enrosca hacia un lado y se abre hacia el otro; en la estocada se vuelca entero sobre la vara
    const I = S.I, u = S.ur; if (S.k3) { const q = t3On(u, 0.02, 0.08, 0.22, 0.4), re = 1 - acSuave(u, 0, 0.05); t3Tuerce(I, 'hips', -0.3 * q, 0.12 * q); t3Tuerce(I, 'spine', -0.25 * q + 0.35 * re, 0.16 * q); t3Tuerce(I, 'chest', -0.2 * q + 0.3 * re, 0.1 * q); return; }
    if (!(S.tip > 0) || S.o.foto) return; const w = 1 - acSuave(u, 0.24, 0.46), g = (S.ap === 2 ? -1 : 1) * (0.7 * acSuave(u, 0, 0.03) - 1.45 * acSuave(u, 0.03, 0.12)) * w; t3Tuerce(I, 'hips', g * 0.35, 0.05 * w); t3Tuerce(I, 'spine', g * 0.4, 0.08 * w); t3Tuerce(I, 'chest', g * 0.35); t3Tuerce(I, 'head', -g * 0.8);
  },
  tras(S) {
    const I = S.I, v = I.huesos.vara, h = I.huesos.handslotr, ch = I.huesos.chest; if (!v || !h || !ch) return; I.ve = I.nuevo || I.ve === undefined || S.o.foto ? S.e : I.ve + (S.e - I.ve) * (1 - Math.exp(-S.dt * (S.e ? 60 : 11))); const M = T3._m || (T3._m = [new TRES.Matrix4(), new TRES.Matrix4(), new TRES.Vector3(), new TRES.Quaternion(), new TRES.Vector3()]);
    if (!I.v0) I.v0 = { p: v.position.clone(), q: v.quaternion.clone() }; if (!I.esp) { const q = new TRES.Quaternion().setFromEuler(new TRES.Euler(-0.3, 0, 0.72)); I.esp = new TRES.Matrix4().compose(new TRES.Vector3(0.0, 0.04, -0.3), q, new TRES.Vector3(1, 1, 1)); }
    M[0].copy(h.matrixWorld).invert().multiply(ch.matrixWorld).multiply(I.esp).decompose(M[2], M[3], M[4]); const e = I.ve; v.position.copy(M[2]).lerp(I.v0.p, e); v.quaternion.copy(M[3]).slerp(I.v0.q, e); { const q = 1 + 0.2 * (1 - e); v.scale.set(q, q, q); }   // a la espalda va algo más grande, para que asome por los dos lados
    if (S.tip > 0 && e > 0.5) {   // la punta pasa justo por donde alcanza el golpe (y se para en la pared): las manos van donde va la vara
      const Q = S.Q, a0 = Q.angle, s2 = S.ap === 2 ? -1 : 1, a = S.k3 ? a0 : a0 + s2 * (-1.35 - 0.3 * acSuave(S.ur, 0, 0.03) + 2.15 * acSuave(S.ur, 0.03, 0.11) + 0.35 * acSuave(S.ur, 0.12, 0.34)), R = S.o.esp ? S.tip : Math.min(S.tip, rayClip(Q.x, Q.y, a, S.tip) + 3), lm = R * Math.hypot(Math.cos(a), Math.sin(a) / T3_C) / S.k, ya = t3Yaw(a), y0 = t3Yaw(a0);
      const D = t3v('vd').set(Math.sin(ya), S.k3 ? -0.02 : -0.05, Math.cos(ya)).normalize(), C = ch.getWorldPosition(t3v('vc')), m = S.k3 ? 0.1 + 0.3 * clamp((S.ur - 0.02) / 0.06, 0, 1) : 0.24, H = t3v('vh').set(C.x + Math.sin(y0) * m, C.y + 0.02, C.z + Math.cos(y0) * m), es = Math.max(0.8, (lm - m * Math.cos(ya - y0)) / T3_VL), g = S.k3 ? 1 + 0.75 * clamp(es - 1, 0, 1) : 1.25, f = (e - 0.5) * 2;
      const pu = (k, d) => t3v(k).copy(H).addScaledVector(D, d); t3Mano(I, 'r', pu('v1', -0.14), f); t3Mano(I, 'l', pu('v2', 0.2), f); const P = t3q('va'), W = t3q('vb').setFromUnitVectors(t3v('ey').set(0, 1, 0), D), B = pu('v3', 0); h.updateMatrixWorld(true); h.worldToLocal(B); h.getWorldQuaternion(P).invert(); v.position.lerp(B, f); v.quaternion.slerp(P.multiply(W), f); v.scale.set(1 + (g - 1) * f, 1 + (es - 1) * f, 1 + (g - 1) * f); S.va = a; S.vr = R; S.lado = Math.max(R * 2.1 + 90, S.k * I.M.alto * 2.5 + 40); v.updateMatrixWorld(true); return; }
    else if (S.sop >= 0) { const g = S.sop, w = acSuave(g, 0, 0.07) * (1 - acSuave(g, 0.42, 0.55)), y = I.yaw + (I.tor || 0), q = acSuave(g, 0.07, 0.2), s = acSuave(g, 0.27, 0.34), Ca = t3Punto(I, 'head', 0, 0, 0, 'so'); Ca.addScaledVector(t3v('sf').set(Math.sin(y), 0, Math.cos(y)), 0.3 + 0.16 * s).add(t3v('sg').set(-Math.cos(y) * 0.1 * (1 - q), -0.34 + 0.24 * q, Math.sin(y) * 0.1 * (1 - q))); t3Mano(I, 'r', Ca, w); }   // se arranca un mechón del pecho, se lo lleva a la boca y sopla
    else if (S.est > 1) { v.scale.set(S.est, S.est * 1.25, S.est); S.lado = S.k * I.M.alto * 2.6 + S.z * 1.3; } v.updateMatrixWorld(true); if (S.e && e > 0.7 && !S.k3) t3Mano(I, 'l', t3Punto(I, 'vara', 0, 0.3 / v.scale.y, 0), 0.8);
  },
  luz(S) { const { Q, t, o, I } = S, U = I.U; if (o.esp) { U.uTinte.value.set(1, 0.72, 0.16, 0.34); U.uCanto.value.set(3.4, 2.5, 0.9, 2.6); U.uBorde.value.set(1, 0.8, 0.3); U.uAl.value = 1; U.uFlash.value.set(1, 0.95, 0.7, 0.8 * (1 - Q.na)); U.uDis.value = (1 - Q.fi) * 0.95; return; } if (o.foto) return; const g = S.gs('clava'); if (g > 0) { U.uTinte.value.set(0.45, 1, 0.8, 0.5 * acSuave(g, 0.1, 0.48)); U.uCanto.value.set(0.8, 3, 2.3, 2); } const Mo = rbMorf(Q); if (Mo.w > 0) U.uFlash.value.set(...t3RGB(t3Claro(RB_COL[Mo.n] || RB_COL[0], 0.45)), 0.92 * Mo.w); } };
const T3_VL = 0.98, T3_RBF = { };
// ---------------------------------------------------------------- espectros del Maestro y dobles de pelo del Rey: su mismo cuerpo, en sombra o en oro
function dt3Esp(Z) { const t = game.t, d = clamp(t - (Z.tv ?? t - 0.016), 0, 0.1); Z.tv = t; return d; }   // el espectro se dibuja a un lado y por detrás de su presa: así se ve a quién ataca
function t3HeZona(z, pon, t) {
  const id = z.fx === 'umesp' ? 'umbrarca' : 'reybestias'; if (!t3HeOk({ id }) || !cdSee(z.x, z.y, 120)) return; const s = acLee(z), Z = z._tz || (z._tz = { c: { id, r: 14 } }); { let E = null, D = 52 * 52, ox = 0, oy = 0; for (const e of enemies) { const d = d2(e.x, e.y, s.x, s.y); if (d < D) { D = d; E = e; } } if (E) { const k = 1 - acSuave(Math.sqrt(D), 34, 52); ox = (s.x < E.x ? -1 : 1) * k * Math.max(0, 38 - Math.abs(s.x - E.x)); oy = k * Math.min(0, E.y - 14 - s.y); } const O = z.o; if (O && !O.dead) { const dx = s.x + ox - O.x, dy = s.y + oy - O.y, d = Math.hypot(dx, dy) || 1; if (d < 50) { ox += (dx / d || 1) * (50 - d); oy += dy / d * (50 - d) * 0.6; } }   // ni encima de su dueño: le tapaba la cara
     const q = 1 - Math.exp(-dt3Esp(Z) * 12); Z.ox = (Z.ox || 0) + (ox - (Z.ox || 0)) * q; Z.oy = (Z.oy || 0) + (oy - (Z.oy || 0)) * q; } Z.x = s.x + Z.ox; Z.y = s.y + Z.oy; Z.angle = s.a; Z.sd = z.sd || 0; Z.nk = Math.floor((z.hp || 0) / 1000); Z.u = z.t - s.at; Z.na = acSuave(z.t, 0.06, 0.34); Z.fi = acSuave(z.life - z.t, 0, 0.4); pon(Z, Z.c, id, { esp: 1, al: 0, k: (id === 'umbrarca' ? 27 : 40) * Math.max(0.05, Z.na * (1 + 0.5 * Math.sin(Math.PI * Z.na))) });
}
function t3HeAcomp(z, cx, cy) { const I = z._tz && t3HeDe(z._tz); if (!I) return false; t3Copia(ctx, I, z._tz.x - cx, z._tz.y - cy + 10); return true; }
// por dónde sale a la vista lo que dispara (lo usa salidaDe, en 169-piezas.js)
const T3_BOCA = { escopetera: ['arma', [1.05, 0.085, 0]], medico: ['arma', [1.15, 0.11, 0]], mago: ['handslotr', [0, 0.85, 0]], chef: ['handr', null], golem: ['handr', null], rockera: ['guitarra', [0, 0, 0.1]] };
function t3Salida(Q) { const B = Q && T3_BOCA[Q.c && Q.c.id], p = B && !Q.c.skin && t3HePunto(Q, B[0], B[1]); return p ? { x: p.x, y: p.y, a: Q.angle, h: p.h } : null; }
// vestuario: el elegido de cuerpo entero sobre su peana, asomando por encima del disco; cada pocos segundos (o al tocarlo) enseña su golpe
function t3Vitrina(g, c, N, a, t, v) {
  const X = N / 2, Y = N * 0.57, R = N * 0.395, ci = v % 5.2, n = Math.floor(v / 5.2), u = ci > 1.2 && ci < 2.4 ? ci - 1.2 : undefined, D = T3_HE[c.id], J = T3.ret && T3.ret.get(c.id), al = J ? J.M.alto : 1.9, z = N * 0.86 * (D.an || 1) / (D.k * al), en = acSuave(v, 0, 0.35), sa = 1 + 0.16 * Math.sin(Math.PI * clamp(v / 0.35, 0, 1));
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N); g.fillStyle = '#39414f'; g.beginPath(); g.arc(X, Y, R + 15, 0, TAU); g.fill(); g.fillStyle = '#c9d2e2'; g.beginPath(); g.arc(X, Y, R + 8, 0, TAU); g.fill(); g.save(); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.clip();
  const G = g.createRadialGradient(X, Y - R * 0.2, 10, X, Y, R * 1.05); G.addColorStop(0, shade(c.color, 0.25)); G.addColorStop(0.6, shade(c.color, -0.35)); G.addColorStop(1, shade(c.color, -0.78)); g.fillStyle = G; g.fillRect(0, 0, N, N); g.globalAlpha = 0.13; g.fillStyle = '#fff'; for (let k = 0; k < 12; k++) { const b = k * TAU / 12 + t * 0.08; g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, R, b, b + 0.24); g.fill(); } g.globalAlpha = 1;
  g.fillStyle = shade(c.color, -0.72); g.beginPath(); g.ellipse(X, Y + R * 0.62, R * 0.72, R * 0.3, 0, 0, TAU); g.fill(); g.fillStyle = shade(c.color, -0.2); g.beginPath(); g.ellipse(X, Y + R * 0.55, R * 0.72, R * 0.3, 0, 0, TAU); g.fill(); g.fillStyle = shade(c.color, 0.12); g.beginPath(); g.ellipse(X, Y + R * 0.55, R * 0.6, R * 0.235, 0, 0, TAU); g.fill(); g.restore();
  g.save(); g.beginPath(); g.rect(0, 0, N, Y); g.arc(X, Y, R + 8, 0, TAU); g.clip(); g.globalAlpha = 0.35 + 0.65 * en; withCtx(g, () => { ctx.save(); try { drawAvatar(c, X, Y + R * 0.55 - t3PieY(c.r) * z * sa, a, { t, scale: z * sa, u, n, noShadow: true }); } catch (e) { } ctx.restore(); }); g.restore();
}
function t3Encaja(g, c, x, y, lado) {   // retrato de cuerpo entero dentro de un cuadrado; false = que se dibuje la ficha de siempre
  if (typeof T3 === 'undefined' || T3.no || !c || c.skin || !T3_HE[c.id]) return false; if (!T3.on) return t3Viene(c); if (!t3HeOk(c)) { if (typeof ART_FALTA !== 'undefined') ART_FALTA++; return t3Viene(c); } const D = T3_HE[c.id]; if (!(T3.ret && T3.ret.get(c.id))) { const J = t3HeToma(c.id); if (!J) return false; (T3.ret = T3.ret || new Map()).set(c.id, J); }
  const z = lado * 1.04 * (D.an || 1) / (D.k * T3.ret.get(c.id).M.alto); withCtx(g, () => { ctx.save(); try { drawAvatar(c, x, y + lado * 0.44 - t3PieY(c.r) * z, 0.95, { t: 1.3, scale: z, noShadow: true }); } catch (e) { } ctx.restore(); }); return true;
}
T3_HE.reybestias.an = 0.84; T3_HE.medico.an = 0.95; T3_HE.umbrarca.an = 0.9;   // altos de adorno: un poco más pequeños en los retratos
function t3Oro(S) {   // Supercarga del Médico: él y quien lleva el rayo se vuelven de oro pulido (rojo los dos últimos segundos), con un brillo que los recorre
  const Q = S.Q, M = S.o.foto || S.o.al ? null : Q.uber > 0 ? Q : players.find(m => m.uber > 0 && !m.dead && m.beamIdx >= 0 && m.beamIdx === Q.idx); if (!M) return; const U = S.I.U, f = M.uber < 2 && Math.sin(S.t * 18) > 0, g = Math.pow(0.5 + 0.5 * Math.sin(S.t * 5), 6);
  if (f) { U.uTinte.value.set(1, 0.97, 0.8, 0.75); U.uCanto.value.set(3, 2.6, 1.4, 1.2); } else { U.uTinte.value.set(1, 0.7, 0.1, 0); U.uCanto.value.set(3.4, 2, 0.3, 1); U.uBorde.value.set(1, 0.72, 0.1); } U.uFlash.value.set(1, 0.9, 0.6, 0.05 * g);
}
