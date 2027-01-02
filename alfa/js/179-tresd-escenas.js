'use strict';
// =============================================================== Escenas de las ultis en 3D: cada una con su protagonista modelado (usa 172-178). Prefijo: t3
// Cabeza de dragón (Escopetera), meteorito (Mago), campana de plata y festín (Chef), el Gólem que se desarma, cañones de luz (Rockera), cruz de oro (Médico), eclipse (Maestro).
// Ninguna comparte receta con otra: no volver a ponerles a todas «venas + púas + columna».
// T3_PZ[pieza] = ancho en unidades del modelo. t3Pieza la coloca: k = unidades del mapa por unidad del modelo; z = altura sobre el suelo.
const T3_PZ = { dragonfuego: 8.4, meteoro: 3.3, campana: 2.3, festin: 2.3, foco: 1.3, tarima: 2.3, cruz: 2.2, eclipse: 4.4, sierra: 3.2, salpica: 2.8 }, T3_PD = { dragonfuego: 'escopetera', meteoro: 'mago', campana: 'chef', festin: 'chef', foco: 'rockera', tarima: 'rockera', cruz: 'medico', sierra: 'medico', salpica: 'chef', eclipse: 'umbrarca' };
for (const n in T3_PZ) T3_HE[n] = { m: n, f: 'libre', k: 1, gros: 1.7 };
const T3_PP = {}, t3Px = new Map();
function t3Pieza(capa, n, x, y, k, o = {}) {   // capa 0 = por debajo de los personajes, 1 = por encima. o: z, yaw, lad, cab, al, dis, fl (destello), canto, tinte, borde, cen (anclada por su centro), hu(I) mueve huesos
  const V = T3F.V; if (!V || k < 1 || T3F.cu > 120 || !t3HeOk({ id: n })) return false; if (!cdSee(x, y, k * T3_PZ[n] + (o.z || 0))) return true; T3F.cu++;
  const P0 = T3_PP[n] || (T3_PP[n] = { f: -1, i: 0, L: [] }); if (P0.f !== T3.f) { P0.f = T3.f; P0.i = 0; } let I = P0.L[P0.i++]; if (!I) { I = t3HeToma(n); if (!I) return false; P0.L.push(I); }
  const U = I.U, M = I.M, al = k * M.alto, z = o.z || 0, cen = 0; I.cn = o.cen ? 1 : 0;   // centrada: gira sobre su centro, no sobre su base
  I.yaw = o.yaw || 0; I.ladeo = o.lad || 0; I.cabeceo = o.cab || 0; I.incX = I.incZ = 0; I.z = 0; I.fino = 1; I.gros = o.gros || T3_HE[n].gros; I.pf = o.pf || (o.cen ? 0.5 : T3_PIE);
  { const l = o.luz || 1.06; U.uLuz.value.set(l, l, l, 1); } const C = o.canto || [1, 1, 1, 0.9]; U.uCanto.value.set(C[0], C[1], C[2], C[3]); U.uFlash.value.set(1, 0.96, 0.85, o.fl || 0); if (o.tinte) U.uTinte.value.set(...o.tinte); else U.uTinte.value.w = 0; if (o.borde) U.uBorde.value.set(...o.borde); else U.uBorde.value.set(0, 0, 0); U.uCar.value = 9; U.uAl.value = o.al === undefined ? 1 : o.al; U.uDis.value = o.dis || 0; U.uT.value = 3;
  for (const m of I.mallas) m[0].visible = !z && !o.sin; I.mix0 = 1; if (o.hu) { if (I.guarda) { for (const [b, q] of I.guarda) b.quaternion.copy(q); I.guarda = null; } const R = I.raiz; R.position.set(0, 0, 0); R.scale.setScalar(1); R.rotation.set(0, I.yaw, 0); R.updateMatrixWorld(true); o.hu(I); }
  t3Coloca(I, k * T3_PZ[n] * 1.12 + 30, al); I.x = x; I.y = y - z * T3_S + cen; V.push(I); T3F.L[capa].push(I); return true;
}
const t3Arr = () => t3v('arr').set(0, 1, 0), t3Som = (e, x, y, r, al) => e(0, 'LUZ', x, y, r, { c1: '#12060c', c2: '#12060c', c3: '#12060c', al, p: [0.7, 0, 0, 0], px: 120 });   // sombra de algo que está en el aire

// ================================================================ Escopetera: el dragón de fuego sale de la escopeta, da una vuelta entera a su alrededor y se mete en el cañón
function t3DragonHu(curva, abre, t) { return I => { const E = t3Arr(); for (let i = 1; i < 9; i++) t3Mundo(I, 'c' + i, E, curva * (i === 1 ? 0.6 : 1) + 0.1 * Math.sin(t * 15 - i * 0.9)); t3Mundo(I, 'boca', t3v('lat').set(Math.cos(I.yaw), 0, -Math.sin(I.yaw)), abre); }; }
T3_FX.t3dragon = (o, f, e, t) => {   // no hace daño: por eso se enrosca pegado a ella y no llega a los enemigos
  const u = o.t, R = Math.min(o.r, 64), Q = o.q || me, x = Q && Q.x || o.x, y = Q && Q.y || o.y, D = 0.66; if (u < 0.3) t3Luz(e, x, y, R * 2, '#ff9a40', 0.9 * (1 - u / 0.3)); e(0, 'ONDA', o.x, o.y, R, t3o(T3_PAL.boca, { f: Math.min(1, u / 0.42), s: 5, p: [0.3, 1, 2.6, 0.3], q: [1, 0, 0, 0], h: R * 0.35 }));
  e(0, 'QUEMA', o.x, o.y, R * 0.9, { c1: '#ff9a3a', c2: '#c8481a', c3: '#1c1012', s: 4, al: 0.5 * Math.min(1, u * 6) * (1 - acSuave(f, 0.4, 1)), p: [1 - f, 0, 0, 0] });
  const v = clamp(u / D, 0, 1), th = -2.2 + v * 7.6, rr = R * 0.7 * t3On(v, 0, 0.24, 0.8, 1) + 6, z = 14 + 40 * t3On(v, 0.02, 0.35, 0.75, 1), k = 44 * acSuave(v, 0, 0.16) * (1 - 0.75 * acSuave(v, 0.86, 1)), X = x + Math.cos(th) * rr, Y = y + Math.sin(th) * rr * 0.86, he = th + Math.PI / 2 + (v > 0.8 ? 0.9 * acSuave(v, 0.8, 1) : -0.5 * (1 - acSuave(v, 0, 0.3)));
  if (u < D) { t3Som(e, X, Y, k * 1.5, 0.5); t3Pieza(Math.sin(th) > -0.25 ? 1 : 0, 'dragonfuego', X, Y, k, { z, yaw: t3Yaw(he), cen: 1, sin: 1, canto: [3, 1.6, 0.4, 1.2], hu: t3DragonHu(0.42, 0.25 + 0.4 * t3On(v, 0.1, 0.3, 0.6, 0.8), t) }); }
  if (u > D) { const q = (u - D) / 0.4, B = Q && t3Salida(Q); if (q < 1 && B) { t3Fogata(e, B.x, B.y, Q.angle || 0, 60, q, 3, T3_PAL.llama); t3Luz(e, B.x, B.y, 200, '#ffb050', 1 - q); } }
};
function t3Mordisco(e, x, y, a, R, f, s, k, t) {   // el tiro del dragón: la cabeza sale del cañón, corre hasta el final del alcance y cierra las fauces
  if (f >= 1) return; const v = 1 - (1 - clamp(f / 0.62, 0, 1)) ** 2.4, d = 30 + (R - 30 - k * 0.5) * v, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, ab = t3On(f, 0.02, 0.16, 0.42, 0.56), q = acSuave(f, 0.62, 1);
  e(0, 'QUEMA', x + Math.cos(a) * R * 0.55, y + Math.sin(a) * R * 0.55, R * 0.42, { c1: '#ff9a3a', c2: '#c8481a', c3: '#1c1012', s, al: 0.6 * (1 - f), p: [1 - f, 0, 0, 0] }); if (f > 0.5) { const w = (f - 0.5) / 0.5; e(1, 'BOCA:9', X + Math.cos(a) * k * 0.6, Y + Math.sin(a) * k * 0.6, k * 1.7, t3o(T3_PAL.llama, { f: w, s, a, p: [1, 0.3, 0.1, 0], q: [0.05, 0.28, 2.6, 0.6], h: 50 })); t3Chispas(e, X, Y, k * 3, w, s, T3_PAL.boca, 9, a, 2); }
  t3Pieza(1, 'dragonfuego', X, Y, k * (0.55 + 0.45 * acSuave(f, 0, 0.2)), { z: 14, yaw: t3Yaw(a), cen: 1, sin: 1, dis: q * 0.95, fl: 0.5 * (1 - acSuave(f, 0, 0.12)), canto: [3, 1.6, 0.4, 1.2], hu: t3DragonHu(0.02, 0.75 * ab, t) });
}
T3_FX.kzdrag = (o, f, e, t) => { t3Luz(e, o.x + Math.cos(o.a) * 90, o.y + Math.sin(o.a) * 90, 220, '#ff9a40', 0.8 * (1 - f)); t3Mordisco(e, o.x, o.y, o.a, 220, clamp(o.t / 0.5, 0, 1), 5, 46, t); };
t3Llamarada = (e, x, y, a, R, f, s) => t3Mordisco(e, x, y, a, R, f, s, 27, T3F.t);

// ================================================================ Mago: el meteorito
T3_FX.t3meteo = (o, f, e, t) => {
  const k = clamp(f, 0, 1), al = Math.min(1, o.t * 6); e(0, 'QUEMA', o.x, o.y, o.r * 0.97, { c1: '#ffd870', c2: '#ff6a18', c3: '#2a0f0c', s: 2, al: al * (0.35 + 0.55 * k), p: [0.5 + 0.5 * k, 0, 0, 0] }); for (let i = 0; i < 2; i++) e(0, 'ONDA', o.x, o.y, o.r * (0.985 - i * 0.05), t3o(i ? T3_PAL.fue : T3_PAL.llama, { f: 0.34 - 0.14 * k, s: 3 + i * 5 - t * (1.5 + i * 0.5), p: [(0.1 + 0.1 * k) * al, 0.6, 2, 1], q: [0.5, 0, 0, 0], h: o.r * 0.24, op: al * (0.75 + 0.25 * k) }));   // el borde arde: hasta ahí llega el golpe
  e(0, 'LUZ', o.x, o.y, o.r, { c1: '#ffd060', c2: '#ff6a10', c3: '#ff6a10', al: 0.2 + 0.7 * k * k, p: [1.1, 0, 0, 0] }); t3Som(e, o.x, o.y, 30 + 110 * k, 0.2 + 0.75 * k);
  const v = k ** 1.25, z = (1 - v) * 560, X = o.x + (1 - v) * 260, Y = o.y - z, s = 44 + 26 * k, c = Math.atan2(-560, 260); t3Luz(e, X, Y, s * 4.4, '#ff8a30', 0.8);
  for (let i = 6; i >= 0; i--) { const d = s * (0.35 + i * 0.5); e(1, 'LLAMA:1', X + Math.cos(c) * d, Y + Math.sin(c) * d, s * (1.25 - i * 0.12), t3o(i > 3 ? T3_PAL.fue : T3_PAL.llama, { f: 0.3 + i * 0.05, s: i * 7, t: t * 1.5 + i, a: c + [0.1, -0.16, 0.2, -0.22, 0.16, -0.1, 0][i] + 0.09 * Math.sin(t * 22 + i), p: [0, 0, 0, 0], q: [0, 1.15, 0, 1], h: s })); }
  t3Pieza(1, 'meteoro', X, Y, s, { cen: 1, sin: 1, yaw: t * 2.1, cab: t * 3.4, canto: [3, 1.3, 0.3, 1.4], gros: 2.2 });
};
const t3Trozo = (i, u, R, x, y, g = 1) => { const a = i * 2.39996 + 0.4, d = R * (0.45 + 0.55 * srnd(i, 31)) * (1 - (1 - clamp(u / 0.85, 0, 1)) ** 1.8), T = 0.55 + 0.35 * srnd(i, 9), q = clamp(u / T, 0, 1); return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9, 4 * (60 + 90 * srnd(i, 4)) * g * q * (1 - q)]; };
{ const fue0 = T3_EX.fue; T3_EX.fue = (o, f, e, t) => { fue0(o, f, e, t); if (o.r > 150 && t3DeId('mago')) for (let i = 0; i < 7; i++) { const [X, Y, z] = t3Trozo(i, o.t, o.r * 0.95, o.x, o.y); t3Pieza(z > 6 ? 1 : 0, 'meteoro', X, Y, (9 + 7 * srnd(i, 2)) * (1 - acSuave(f, 0.75, 1)), { z: z > 2 ? z : 0, cen: 1, yaw: o.t * 6 * (z > 2 ? 1 : 0) + i, cab: z > 2 ? o.t * 9 : i, canto: [3, 1.2, 0.3, 1.2] }); } }; }

// ================================================================ Chef: cae la campana de plata, suena, se levanta y debajo está el festín
T3_FX.t3mesa = (o, f, e, t) => {
  const u = o.t, R = o.r, x = o.x, y = o.y, Y = y - 92, c = clamp(u / 0.16, 0, 1), sube = acSuave(u, 0.5, 0.95), sq = u > 0.16 ? Math.exp(-(u - 0.16) * 11) * Math.sin((u - 0.16) * 38) : 0;
  if (u > 0.16) t3Fogonazo(e, x, Y, R * 0.9, u - 0.16, 2, { c1: '#ffffff', c2: '#fff0b0', c3: '#ffb52e' }, 0, 0.8);
  if (u < 0.16) t3Som(e, x, Y, 70 * c, 0.6 * c); if (u >= 0.14) { const q = clamp((u - 0.14) / 0.5, 0, 1); if (q < 1) { e(1, 'ONDA', x, y, R * 1.05, t3o(T3_PAL.cob, { f: q, s: 5, p: [0.34, 1, 2.6, 0.2], q: [1, 0, 0, 0], h: R * 0.4 })); t3Luz(e, x, y, R * 1.7, '#ffe6b0', 0.6 * (1 - q)); t3Polvo(e, x, Y + 20, 92, q, 4); } }
  if (sube > 0 && sube < 1) { e(1, 'GIRO:4', x, Y, 62, t3o(T3_PAL.cob, { s: 2, al: t3On(sube, 0, 0.2, 0.5, 1), p: [0.9, 3, 7, 1.5], q: [0.4, 0.22, 0, 0], h: 110 })); t3Chispas(e, x, Y, 120, sube, 3, T3_PAL.oro, 16); }
  t3Pieza(0, 'campana', x + 60 * sube * sube, Y, 70 * (1 + 0.1 * sq) * (0.8 + 0.2 * c), { z: 300 * (1 - c * c) + 190 * sube, lad: -0.75 * sube + 0.05 * sq, al: 1 - acSuave(sube, 0.55, 1), fl: 0.5 * Math.max(0, 1 - Math.abs(u - 0.18) / 0.08), canto: [2, 2.2, 2.8, 1.3], gros: 2.2 });
};
function t3Festin(z, e, t) { const fin = (z.t - z.life + 0.42) / 0.42; if (fin > 0 && fin < 1) { t3Toque(e, z.x, z.y - 104, undefined, 34, fin, 4, { c1: '#ffffff', c2: '#ffe98a', c3: '#e8a81e' }, 14, 8); e(0, 'ONDA', z.x, z.y, z.r || 250, t3o(T3_PAL.crema, { f: fin, s: 2, p: [0.12, 1, 2.2, 0.35], q: [0.8, 0, 0, 0], h: 50, op: 0.8 })); }   // se acaba: el festín desaparece en un destello y una última onda recorre el mantel
  const n = z.t, k = acSuave(n, 0.46, 0.5) * (1 + 0.22 * t3On(n, 0.72, 0.8, 0.84, 1)) * (1 - acSuave(n, z.life - 0.35, z.life)); if (k < 0.02) return; t3Pieza(0, 'festin', z.x, z.y - 92, 64 * k, { canto: [1.6, 1.3, 0.8, 1], hu: I => { for (let i = 0; i < 3; i++) { const b = I.huesos['ll' + i]; if (b) b.scale.setScalar(1 + 0.22 * Math.sin(t * 17 + i * 2)); } } }); if (n > 0.8 && OPT.fx !== 'bajo') e(1, 'BOCA:5', z.x - 3, z.y - 130, 28, { c1: '#ffffff', c2: '#fff0d8', c3: '#e8c8a0', f: 0.4, s: 3, p: [0.8, 2, 0, 0.5], q: [0.3, 0.34, 0, 0], h: 60, op: 0.5 * k }); }

// ================================================================ Gólem: se desarma en sus propias piezas, que salen volando, y vuelven a su sitio
T3_FX.gocore = (o, f, e, t) => {
  const u = o.t, R = 260, x = o.x, y = o.y; if (u < 0.35) t3Luz(e, x, y, R * 2, '#6affec', 1 - u / 0.35); t3Crater(e, x, y, R * 1.03, f, 3, T3_PAL.gol, 13); t3Fogonazo(e, x, y, R, u, 3, { c1: '#ffffff', c2: '#9dfff0', c3: '#12b8b0' }, 0);
  const q = u / 0.55; if (q < 1) e(1, 'ONDA', x, y, R * 1.02, t3o(T3_PAL.gol, { f: q, s: 5, p: [0.24, 1, 2.8, 0.08], q: [1, 0, 0, 0], h: R * 0.3 })); e(0, 'PICOS:13', x, y, R * 0.95, t3o(T3_PAL.pie, { f: Math.min(1, u / 1.1), s: 9, p: [0.24, 0.62, 0, 0.16], q: [0.13, 0.9, 0, 0.55], h: R * 0.35, w: 1.25 }));
  t3Polvo(e, x, y, R * 1.12, clamp(u / 1.1, 0, 1), 5); t3Cascos(e, x, y, R * 1.1, clamp(u / 1.1, 0, 1), 2, 24, T3_PAL.pie); if (u > 0.62 && u < 1.05) { const k = (u - 0.62) / 0.43; e(1, 'GIRO:5', x, y, 76 * (1 - 0.5 * k), t3o(T3_PAL.gol, { s: 2, al: t3On(k, 0, 0.3, 0.7, 1), p: [1, 4, 14, 1.1], q: [0.25, 0.26, 0, 0], h: 90 })); }
};
function t3Mueve(I, n, x, y, z) { const b = I.huesos[n]; if (!b) return; const G = I.guardaP || (I.guardaP = []); if (!G.some(g => g[0] === b)) G.push([b, b.position.clone()]); const P = t3q('mvp'); b.parent.getWorldQuaternion(P); b.position.add(t3v('mv').set(x, y, z).applyQuaternion(P.invert())); b.updateMatrixWorld(true); }
// [hueso, hacia dónde sale (x, alto, z), vueltas]
const T3_GP = [['head', 0.15, 1.5, 0, 3], ['upperarml', 1.7, 0.7, 0.1, 1.5], ['upperarmr', -1.8, 0.5, 0.1, -1.7], ['handl', 1.1, -0.3, 0.9, 2.4], ['handr', -1.1, -0.5, 0.9, -2.2], ['upperlegl', 1.0, -0.2, 1.5, 1.2], ['upperlegr', -0.9, -0.3, 1.6, -1.3]];
{ const G = T3_HE.golem, tras0 = G.tras; G.tras = S => {
  if (tras0) tras0(S); const I = S.I, Q = S.Q; if (I.guardaP) { for (const [b, p] of I.guardaP) b.position.copy(p); I.guardaP = null; I.raiz.updateMatrixWorld(true); } if (S.o.al || S.o.foto) return; let c = null; for (const o of RFX) if (o.k === 'gocore' && d2(o.x, o.y, Q.x, Q.y) < 1e5) c = o; if (!c || c.t > 1.05) return;
  const u = c.t, s = t3On(u, -0.01, 0.17, 0.52, 0.98), w = acSuave(u, 0, 0.98); if (s <= 0) return; S.z += 40 * s; S.desarma = s; for (const [n, x, y, z, g] of T3_GP) { t3Mueve(I, n, x * s, y * s, z * s); t3Mundo(I, n, t3v('gg').set(0.3, 1, 0.5).normalize(), g * TAU * 0.35 * w * (1 - acSuave(u, 0.8, 0.98))); } S.lado = S.k * I.M.alto * 4.6 + 90;
}; }

// ================================================================ Rockera: cañones de luz que caen con los altavoces, paredes de sonido y fuentes de chispas al compás
const T3_FC = [[-150, 62], [150, 62], [-104, -96], [104, -96]];
T3_FX.t3conc = (o, f, e, t) => {
  const u = o.t, R = o.r, x = o.x, y = o.y, L = [T3_PAL.rosa, T3_PAL.cian, T3_PAL.oro]; t3Fogonazo(e, x, y, R * 0.8, u, 5, { c1: '#ffffff', c2: '#ffb0e4', c3: '#ff2aa0' }, 0); if (u < 0.3) t3Luz(e, x, y, R * 1.6, '#ff70c8', 1 - u / 0.3); L.slice(0, 2).forEach((Pa, i) => { const q = (u - i * 0.22) / 0.7; if (q > 0 && q < 1) e(0, 'ONDA', x, y, R, t3o(Pa, { f: q, s: i * 4, t, p: [0.3, 0.5, 2, 0.25], q: [0, 0, 64, 0], h: R * 0.35 })); }); t3Chispas(e, x, y, R * 0.8, clamp(u / 0.95, 0, 1), 3, T3_PAL.oro, 20);
};
function t3Focos(Q, e, t) {
  const st = Q._rkCon, k = rkConcertK(st), s = t - st.t0, bl = 60 / (((Q.c && Q.c.bpm) || 120) + (Q.bpmBonus || 0)), b = t / bl, pu = (1 - b % 1) ** 3, n = Math.floor(b), C = [T3_PAL.rosa, T3_PAL.cian, T3_PAL.oro, T3_PAL.lila]; if (st.x0 === undefined) { st.x0 = Q.x; st.y0 = Q.y; }
  const fb = b % 1; if (s > 0.9 && !st.end && fb < 0.9) { const Pn = C[n & 3]; e(0, 'ONDA', Q.x, Q.y, 290, t3o(Pn, { f: fb / 0.9, s: n * 3, t, p: [0.2, 1, 1.5, 0.25], q: [0, 0, 64, 0], h: 70 })); }
  { const en = 1 - (1 - clamp(s / 0.3, 0, 1)) ** 3, kt = k * en; if (kt > 0.03) t3Pieza(0, 'tarima', st.x0, st.y0 + 10, 84 * (0.3 + 0.7 * en) * (1 + 0.02 * pu), { al: k, sin: 1, yaw: 0.1, canto: [1.6, 0.8, 1.9, 0.5 + 0.9 * pu], gros: 2 }); }   // tarima del concierto: se queda donde empezó
  T3_FC.forEach(([dx, dy], i) => {
    const X = Q.x + dx, Y = Q.y + dy, c = clamp((s - i * 0.05) / 0.26, 0, 1), z = 260 * (1 - c * c), P0 = C[(n + i) & 3]; if (c <= 0) return; const a = Math.atan2(-dy, -dx) + 0.5 * Math.sin(t * 1.9 + i * 1.7); t3Pieza(dy > 0 ? 1 : 0, 'foco', X, Y, 30 * (0.4 + 0.6 * k), { z, yaw: t3Yaw(a), al: k, canto: [1.8, 0.7, 1.6, 1.2] });
    if (c >= 1) { const hx = X + Math.cos(a) * 12, hy = Y + Math.sin(a) * 8 - 14, al = (0.34 + 0.4 * pu) * k; e(0, 'HAZ', hx, hy, 200, { c1: P0.c2, c2: P0.c2, c3: P0.c3, s: i, a, p: [0.95, 0.26, 0.12, 1], q: [0, 0.14, 0, 0], h: 60, op: Math.min(0.85, al * 1.35), px: 300, suma: 1 }); e(0, 'LUZ', X + Math.cos(a) * 128, Y + Math.sin(a) * 104, 58, { c1: '#ffffff', c2: P0.c2, c3: P0.c3, al: Math.min(0.62, 0.95 * al), p: [1.3, 0, 0, 0], px: 120, suma: 1 }); } if (c >= 1 && s < 0.3 + i * 0.05 + 0.5) t3Polvo(e, X, Y, 46, clamp((s - 0.26 - i * 0.05) / 0.5, 0, 1), i); if (c >= 1 && OPT.fx !== 'bajo' && !st.end) { const q = b % 1; if (((n + i) & 1) === 0) e(1, 'ROCAS:12', X + Math.cos(a) * 20, Y + Math.sin(a) * 14 - 10, 70, { c1: '#ffffff', c2: P0.c2, c3: P0.c3, f: q, s: n * 5 + i, p: [0.4, 2.7, 4.6, 0.95], q: [0.05, 0.055, 0, 0], h: 120 }); }
  });
}

// ================================================================ Médico: la cruz de oro cae sobre él y revienta en cruces pequeñas
const T3_LLANA = 1.5708;   // tumbada en el suelo
T3_FX.mdola = (o, f, e, t) => {
  const u = o.t, R = o.r, x = o.x, y = o.y, G = R > 120, K = G ? 46 : 26, I0 = 0.13, c = clamp(u / I0, 0, 1), w = Math.max(0, u - I0), va = acSuave(u, 0.62, 0.86); if (va < 1) { const sq = w > 0 ? Math.exp(-w * 10) * Math.sin(w * 40) : 0; if (u < I0) t3Som(e, x, y, K * 1.5 * c, 0.5 * c); if (u < I0 + 0.05) t3Pieza(1, 'cruz', x, y - K * 0.2 * (1 - c), K * (1.3 - 0.3 * c + 0.14 * sq) * (1 + 0.5 * va), { z: 230 * (1 - c * c * c) + 3, cen: 1, sin: 1, yaw: (1 - c) * 5 + 0.35 * Math.sin(w * 5), cab: -T3_LLANA * c * c, dis: va * 0.95, canto: [3, 2.2, 0.8, 1.4], gros: 2.2, fl: 0.7 * Math.max(0, 1 - Math.abs(u - I0) / 0.06) }); } if (u < I0) return;
  const v = clamp((u - I0) / 0.8, 0, 1); if (v >= 1) return; if (G) t3Fogonazo(e, x, y, R, u - I0, 3, { c1: '#ffffff', c2: '#ffe680', c3: '#ffb020' }, 0); t3Luz(e, x, y, R * 1.9, '#ffd860', 0.9 * (1 - v)); e(1, 'ONDA', x, y, R * 1.02, t3o(T3_PAL.oro, { f: v, s: 3, t, p: [0.2, 0.5, 2, 0.15], q: [0, 0, 40, 0], h: R * 0.3 })); t3Chispas(e, x, y, R * 1.05, v, 3, T3_PAL.oro, G ? 16 : 7);
  const n = OPT.fx === 'bajo' ? 5 : G ? 11 : 5; for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.3, d = R * (0.5 + 0.4 * srnd(i, 3)) * (0.4 + 0.6 * (1 - (1 - v) ** 2.2)); t3Pieza(Math.sin(a) < 0 ? 0 : 1, 'cruz', x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9, (G ? 13 : 8) * acSuave(v, 0, 0.14) * (1 - acSuave(v, 0.65, 1)) * (0.8 + 0.5 * srnd(i, 7)), { z: 20 + 190 * v * (1 - v) * (0.5 + srnd(i, 5)), cen: 1, sin: 1, yaw: t * 7 + i, lad: 0.3 * Math.sin(i), canto: [2.6, 2, 0.8, 1.2] }); }
};
T3_HE.medico.fx = (fx0 => (S, e, t) => {
  const { Q } = S, ub = Q.uber; if (ub > 0) Q.uber = 0; try { fx0(S, e, t); } finally { if (ub > 0) Q.uber = ub; } const gs = S.o.foto ? -1 : S.gs('serrucho'); if (gs >= 0 && gs < 0.46) { const a = t3SierraA(Q, gs), q = acSuave(gs, 0.02, 0.1) * (1 - acSuave(gs, 0.38, 0.46)), H = t3HePunto(Q, 'handr') || { x: Q.x + Math.cos(a) * 24, y: Q.y + Math.sin(a) * 20 - 20 }; if (gs > 0.08 && gs < 0.42) e(Math.sin(a) > -0.3 ? 1 : 0, 'TAJO', Q.x, Q.y - 12, 104, t3o({ c1: '#ffffff', c2: '#ff6a78', c3: '#a81838' }, { f: 0.3 + 0.3 * clamp((gs - 0.08) / 0.34, 0, 1), s: 3, p: [Q.angle + 1.3, a, 0.36, 0.1], h: 30 })); t3Pieza(Math.sin(a) > -0.3 ? 1 : 0, 'sierra', H.x + Math.cos(a) * 20, H.y + Math.sin(a) * 18, 72 * q, { yaw: t3Yaw(a), sin: 1, cen: 1, canto: [0.5, 0.6, 0.8, 0.5], luz: 0.8, tinte: [0.3, 0.38, 0.52, 0.5], gros: 2 }); if (gs > 0.1 && gs < 0.3) t3Chispas(e, Q.x + Math.cos(a) * 66, Q.y + Math.sin(a) * 66 - 18, 46, (gs - 0.1) / 0.2, 7, T3_PAL.oro, 9, a - 1.4, 1.2); } if (!(ub > 0) || S.o.foto) return; const k = Math.min(1, ub * 2), T = Q.beamIdx >= 0 && players.find(o => o.idx === Q.beamIdx); for (const o of T && T !== Q && !T.dead ? [Q, T] : [Q]) { t3Luz(e, o.x, o.y, 120, '#ffce4a', 0.55 * k); { const n = 2; for (let i = 0; i < n; i++) { const b = i / n * TAU + t * 2.4, c = Math.sin(b); t3Pieza(0, 'cruz', o.x + Math.cos(b) * 42, o.y + c * 20 - 6, 15 * k, { z: 34 + 5 * Math.sin(t * 3 + i * 2), cen: 1, sin: 1, yaw: t3Yaw(b), canto: [3, 2.2, 0.8, 1.3], gros: 1.6 }); } const f = (t - (Q._ubT ??= t)) % 1; e(0, 'ONDA', o.x, o.y + 4, 62, t3o(T3_PAL.oro, { f, s: 3, p: [0.3, 1, 2.4, 0.3], h: 26 })); }   // cruces de oro que lo rodean y un latido por segundo
    e(1, 'ROCAS:8', o.x, o.y, o.r * 2, { c1: '#fffbe0', c2: '#ffd24a', c3: '#e8901a', f: (t * 0.9) % 1, s: Math.floor(t * 0.9) * 3, p: [0.5, 2.6, 1.2, 0.95], q: [0.55, 0.07, 0, 0], h: 76, op: k, bajo: 0 }); }
})(T3_HE.medico.fx);

// ================================================================ Maestro: el eclipse se cuelga sobre la noche y, al final, cae y la cierra
T3_FX.umtoca = (o, f, e, t) => {
  const R = o.r, u = o.t; e(0, 'ONDA', o.x, o.y, R * 1.06, t3o(T3_PAL.som, { f: Math.min(1, u / 0.6), s: 5, p: [0.26, 1, 2.4, 0.3], q: [1, 0, 0, 0], h: R * 0.35 })); e(0, 'PICOS:16', o.x, o.y, R * 1.02, t3o(T3_PAL.som, { f: Math.min(1, u / 0.85), s: 9, p: [0.34, 0.5, 0.3, 0.1], q: [0.06, 0.9, 0, 0.45], h: R * 0.45, w: 1.25 })); 
};
function t3Eclipse(Q, e, t) {
  const d = t - Q.umQ0, fin = Q.umQ, na = acSuave(d, 0.02, 0.3), ca = acSuave(1 - fin, 0.62, 1), k = (21 + 3 * Math.sin(t * 2.3)) * (0.25 + 0.75 * na) * (1 - 0.4 * ca), z = 40 + 128 * na - 130 * ca + 5 * Math.sin(t * 1.7), x = Q.x, y = Q.y - 34 * (1 - ca); t3Luz(e, x, y - z * T3_S, k * 6, '#8a5cff', 0.7 * na);
  t3Pieza(ca > 0.55 ? 0 : 1, 'eclipse', x, y, k, { z, cen: 1, sin: 1, yaw: 0, cab: -0.85, canto: [1.6, 1.1, 3.2, 1.5], fl: 0.8 * (1 - acSuave(d, 0.05, 0.3)), gros: 1.6, hu: I => { const c = I.huesos.corona; if (c) { t3Mundo(I, 'corona', t3v('az').set(0, 0, 1), t * 0.9); const q = 1 + 0.07 * Math.sin(t * 9); c.scale.set(q, q, q); } } });
}
T3_FX.umcierra = (o, f, e, t) => {   // el eclipse ya ha caído y se ha tragado la noche (t3Eclipse): aquí solo revienta
  const u = f; if (u < 0.3) t3Pieza(0, 'eclipse', o.x, o.y, 45 * (1 + 1.2 * u / 0.3), { cen: 1, sin: 1, cab: -0.85, dis: u / 0.3, canto: [1.6, 1.1, 3.2, 1.6], fl: 0.9 * (1 - u / 0.3) }); t3Crater(e, o.x, o.y, o.r, u, 4, T3_PAL.som, 12); t3Fogonazo(e, o.x, o.y, o.r, o.t, 4, { c1: '#ffffff', c2: '#b79bff', c3: '#3a1b8a' }, 0); t3Luz(e, o.x, o.y, o.r * 1.6, '#a47cff', 1 - u); e(0, 'ONDA', o.x, o.y, o.r * 1.02, t3o(T3_PAL.som, { f: u, s: 4, p: [0.4, 1, 2.8, 0.15], q: [1, 0, 0, 0], h: o.r * 0.4 })); e(0, 'PICOS:18', o.x, o.y, o.r * 0.9, t3o(T3_PAL.som, { f: u, s: 6, p: [0.55, 1.1, 0, 0.1], q: [0.07, 1, 0, 0.35], h: o.r * 0.6, w: 1.4 })); t3Chispas(e, o.x, o.y, o.r, u, 7, T3_PAL.som, 20);
};
T3_HE.umbrarca.fx = (fx0 => (S, e, t) => { fx0(S, e, t); if (S.o.esp || S.o.foto) return; if (S.Q.umQ > 0) t3Eclipse(S.Q, e, t); const g = S.gs('eclip'), Q = S.Q; if (g < 0 || g >= 0.54) return; const u = g / 0.52, k = acSuave(g, 0, 0.12);   // carga: la sombra de alrededor corre hacia él y el eclipse se le forma entre las garras
  e(0, 'GIRO:5', Q.x, Q.y + 2, 150 * (1 - 0.72 * acSuave(u, 0, 1)) + 20, t3o(T3_PAL.som, { s: 3, al: k, p: [1, 2.6, 15, 0.16], q: [0.3, 0.26, 0, 0], h: 40 })); e(0, 'CHARCO', Q.x, Q.y, 20 + 60 * u, t3o(T3_PAL.som, { s: 5, al: k, p: [9, 1, 1, 0.95], q: [0.3, 0, 0, 0] })); t3Pieza(1, 'eclipse', Q.x, Q.y - 4, 2 + 13 * acSuave(u, 0.1, 0.9), { z: 122 + 14 * u, cen: 1, sin: 1, yaw: 0, cab: -0.85, canto: [1.6, 1.1, 3.2, 1.5], fl: 0.6 * acSuave(u, 0.8, 1), gros: 1.6 }); })(T3_HE.umbrarca.fx);

// ================================================================ Rey: el trueno cae detrás y el quilin se ve desde el primer instante
T3_FX.rbclava = (o, f, e, t) => {
  const u = o.t, x = o.x, y = o.y, O = T3_PAL.trueno; if (u < 0.5) e(0, 'ONDA', x, y, 210, t3o(T3_PAL.oro, { f: u / 0.5, s: 3, p: [0.24, 1, 2.2, 0.25], q: [0.9, 0, 0, 0], h: 60 })); if (u < 0.3) t3Luz(e, x, y, 340, '#ffe08a', 1 - u / 0.3);
  if (u < 0.3) e(0, 'PILAR', x, y - 16, 34, { ...O, s: 3, al: t3On(u, 0, 0.02, 0.07, 0.3), p: [15, 1.1, 0.94, 0], h: 560, w: 1.75, px: 640 });
  if (u < 0.55) e(0, 'ONDA', x, y, 190, { c1: '#ffffff', c2: '#bff3df', c3: '#3fae96', f: u / 0.55, s: 7, p: [0.34, 1, 2, 0.25], q: [1, 0, 0, 0], h: 46, op: 0.9 }); if (u < 0.8) t3Chispas(e, x, y, 200, u / 0.8, 5, O, 16);
};

// lo que dura: lo llama t3FxPrepara a través de t3Sueltos
{ const sue0 = t3Sueltos; t3Sueltos = (e, t) => { sue0(e, t);
  for (const z of zones) if (z.fx === 'umesp' && z.t < 0.75 && cdSee(z.x, z.y, 120)) {   // cada espectro brota de su charco entre una corona de sombra: así se ve cuántos has llamado y dónde
    const f = z.t / 0.75, k = t3On(f, 0, 0.16, 0.55, 1); e(0, 'CHARCO', z.x, z.y, 44 * k + 4, t3o(T3_PAL.som, { s: z.x % 50, p: [9, 1, 1, 0.95], q: [0.3, 0, 0, 0] })); e(me && z.y < me.y + 6 ? 0 : 1, 'PICOS:7', z.x, z.y, 46, t3o(T3_PAL.som, { f, s: z.y % 50, p: [0.55, 0.5, 0.3, 0.1], q: [0.14, 0.9, 0, 0.4], h: 44, w: 1.4 })); e(0, 'ONDA', z.x, z.y, 74, t3o(T3_PAL.som, { f: Math.min(1, f * 1.5), s: 3, p: [0.35, 1, 2.2, 0.3], h: 30 })); }
  for (const z of zones) if (z.type === 'banquet' && t3Mio(z.o || P)) t3Festin(z, e, t); for (const Q of players) if (Q._rkCon && !Q.dead && t3Mio(Q)) t3Focos(Q, e, t); }; }
