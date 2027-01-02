'use strict';
// =============================================================== Técnicas en 3D de Escopetera, Mago, Chef, Gólem, Rockera y Médico (piezas de 175-tresd-fx.js). Prefijo: t3
// T3_BA[estilo] = balas; T3_TJ[estilo] = tajos (`slashes`); T3_AR[id] = ondas sueltas (`rings`); T3_EX[materia] = explosiones (rfx `t3boom`).
// Lo que ya tiene dibujo aquí lleva `_f3` y los dibujos planos se lo saltan. Los efectos nuevos son rfx/kfx, así que llegan al invitado.
const T3_SE = new Set(['escopetera', 'mago', 'chef', 'golem', 'rockera', 'medico']), t3Mio = Q => !!(Q && Q.c && !Q.c.skin && T3.on && !T3.no && T3_SE.has(Q.c.id) && !Q.fusKind && t3HeOk(Q.c));
Object.assign(T3_PAL, { boca: { c1: '#fffbe0', c2: '#ffb01e', c3: '#d8340e' }, arc: { c1: '#ffffff', c2: '#7f8cff', c3: '#3a1aa8' }, arc2: { c1: '#9f8cff', c2: '#3f2ab0', c3: '#120a40' }, rayo: { c1: '#ffffff', c2: '#6fd0ff', c3: '#2a4be0' }, crema: { c1: '#ffffff', c2: '#ffeed2', c3: '#e0a878' }, llama: { c1: '#fff3a8', c2: '#ffa21c', c3: '#ea420c' }, fresa: { c1: '#ff9a9a', c2: '#ea3048', c3: '#8a1030' }, cob: { c1: '#fffdf0', c2: '#ffd78a', c3: '#e07a2a' }, gol: { c1: '#eafffb', c2: '#2fe0c8', c3: '#0a5a72' }, pie: { c1: '#b9bfe0', c2: '#7f86b4', c3: '#3c3f66' }, rosa: { c1: '#ffffff', c2: '#ff4db4', c3: '#8a0f78' }, lila: { c1: '#f2e6ff', c2: '#9a5cff', c3: '#3a1290' }, cian: { c1: '#ffffff', c2: '#3fd8ff', c3: '#1450b8' }, acero: { c1: '#ffffff', c2: '#d4e2f0', c3: '#d23048' }, cura: { c1: '#f6ffe8', c2: '#6df08a', c3: '#128a5a' }, med: { c1: '#f0feff', c2: '#54cdf5', c3: '#1464a8' } });
const t3Rot = (x, y, a, d, l) => [x + Math.cos(a) * d - Math.sin(a) * l, y + Math.sin(a) * d + Math.cos(a) * l];
// luz breve en el suelo, chispas macizas que saltan y anillo fino: lo que remata casi todos los impactos
const t3Luz = (e, x, y, r, c, al) => e(0, 'LUZ', x, y, r, { c1: c, c2: c, c3: c, al, p: [1.7, 0, 0, 0], suma: 1, px: 160, bajo: 0 });
const t3Chispas = (e, x, y, r, f, s, P, n, a, arco) => e(1, 'ROCAS:' + n, x, y, r, { c1: '#ffffff', c2: P.c2, c3: P.c3, f, s, a: a || 0, p: [1, 1.3, 4, 0.9], q: [0.12, Math.min(0.09, 5 / r), arco || 0, 0], h: r * 0.9, bajo: 0 });

// ================================================================ explosiones: cada materia la suya
const T3_EX = {
  fue(o, f, e, t0 = o.t) {   // bola de fuego gorda que se abre, se oscurece por los bordes y deja lenguas y cascotes encendidos
    const u = o.t, R = o.r, G = R > 150, x = o.x, y = o.y; if (u < 0.2) t3Luz(e, x, y, R * 1.9, '#ffb060', 0.9 * (1 - u / 0.2));
    e(0, 'QUEMA', x, y, R * 0.86, { c1: '#ff9a3a', c2: '#c8481a', c3: '#1c1012', s: o.s, al: Math.min(1, u * 9) * (1 - acSuave(f, 0.55, 1)), p: [0.8 * (1 - f), 0, 0, 0] });
    t3Crater(e, x, y, R * 0.98, f, o.s, T3_PAL.boca, G ? 13 : 8); const b = clamp(u / (G ? 1.05 : 0.7), 0, 1);
    if (b < 1) { const E = { c1: '#fff8d8', c2: '#ff9a1e', c3: '#d8340e', f: b, s: o.s, p: [0.8, G ? 0.7 : 0.55, 0.04, 0], q: [0.04, G ? 0.25 : 0.34, 0, 0], h: R * 1.3, px: 700 }; if (!G) { const ca = players.some(Q => !Q.dead && Q.y > y - 14 && d2(Q.x, Q.y, x, y) < (R * 1.2) ** 2) ? 0 : 1; e(ca, 'FUEGO:9', x, y, R, E); if (b > 0.22 && R > 50) { const v = (b - 0.22) / 0.78; if (OPT.fx !== 'bajo') for (let i = 0; i < 5; i++) { const a = i * 2.4 + o.s, d = R * (0.2 + 0.34 * v) * (0.5 + srnd(i, 6)); e(ca, 'LUZ', x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8 - R * (0.15 + 0.7 * v) * (0.6 + 0.6 * srnd(i, 7)), R * (0.3 + 0.3 * v), { c1: '#ffe9d6', c2: '#a08c8a', c3: '#a08c8a', al: 0.55 * Math.min(1, v * 5) * (1 - v), p: [1, 0, 0, 0], px: 90 }); } } } }
    if (G) t3Fogonazo(e, x, y, R, u, o.s, { c1: '#ffffff', c2: '#ffe27a', c3: '#ff9a1e' });   // fogonazo del choque
    if (G && u < 0.9) e(0, 'FUEGO:14', x, y, R * 0.92, { c1: '#fff3b8', c2: '#ff9418', c3: '#c42c0a', f: 0.1 + 0.8 * (u / 0.9), s: o.s + 6, p: [1, 0.12, 0.01, 0], q: [0.25, 0.17, -1, 0], h: R * 0.5, px: 520, bajo: 0 });   // lecho de fuego que une las llamas por abajo
    if (G && u < 0.7) { const v = u / 0.7, n = OPT.fx === 'bajo' ? 8 : 14, ab = 1 - (1 - v) ** 2.6, viv = acSuave(v, 0, 0.1) * (1 - acSuave(v, 0.5, 1)); for (let i = 0; i < n; i++) { const a = (i + 0.4 * srnd(i, 4)) / n * TAU + o.s, d = R * (0.2 + 0.62 * ab) * (0.84 + 0.26 * srnd(i, 5)), y1 = Math.sin(a) * d * 0.88, k = (y1 > 0 ? 0.2 : 0.32) * (0.4 + 1.25 * srnd(i, 8) ** 1.6) * viv; if (k > 0.02) e(y1 > -R * 0.15 ? 1 : 0, 'LLAMA:3', x + Math.cos(a) * d, y + y1, R * k, { c1: '#fff1a8', c2: '#ff9a1c', c3: '#dd3a0c', f: 0.3, s: o.s + i * 5, t: t0 * 1.3 + i, p: [0.5, 0.2, 0, 0.8], q: [0.5, 0.66, 0, 0], h: R * k * 2.2, px: 220 }); } if (v < 0.4) e(0, 'BOCA:8', x, y, R * 0.5, { c1: '#ffffff', c2: '#ffd060', c3: '#ff8a1a', f: v / 0.4, s: o.s + 2, p: [1, 0.5, 0.02, 0], q: [0.1, 0.34, 0, 0.8], h: R * 0.6, px: 240 }); }   // se abre en corona: el centro queda despejado y se ve quién hay dentro
    if (u < 0.42) e(1, 'ONDA', x, y, R * 1.03, t3o(T3_PAL.boca, { f: u / 0.42, s: o.s + 3, p: [G ? 0.34 : 0.42, 1, 2.8, 0.12], q: [1, 0, 0, 0], h: R * 0.45 }));
    if (G) { t3Polvo(e, x, y, R * 1.12, clamp((u - 0.08) / 1, 0, 1), o.s); }
    t3Cascos(e, x, y, R, clamp(u / 0.95, 0, 1), o.s, G ? 22 : 11, { c1: '#ffc060', c2: '#8a3a22', c3: '#2c1418' });
  },
  roca(o, f, e) {   // el peñasco se parte
    const u = o.t, R = o.r; t3Crater(e, o.x, o.y, R * 1.03, f, o.s, T3_PAL.gol, 9); if (u < 0.4) e(1, 'ONDA', o.x, o.y, R * 1.02, t3o(T3_PAL.gol, { f: u / 0.4, s: 4, p: [0.4, 1, 2.6, 0.15], q: [1, 0, 0, 0], h: R * 0.45 }));
    e(1, 'PICOS:9', o.x, o.y, R * 0.7, t3o(T3_PAL.pie, { f: Math.min(1, u / 0.7), s: o.s, p: [0.75, 0.6, 0, 0.1], q: [0.2, 0.7, 0, 0.5], h: R * 0.7, w: 1.4 })); t3Polvo(e, o.x, o.y, R, clamp(u / 0.8, 0, 1), o.s); t3Cascos(e, o.x, o.y, R * 1.05, clamp(u / 0.95, 0, 1), o.s, 20, T3_PAL.pie);
  },
  nata(o, f, e) {   // la tarta revienta: corona de nata que se levanta y cae, fresas que saltan y el charco se queda
    const u = o.t, R = o.r, x = o.x, y = o.y; t3Corona(x, y, R, u, o.s, [1, 0.95, 0.84, 0.35], [1.5, 1.3, 1, 1]);
    e(1, 'ROCAS:9', x, y, R * 0.95, t3o(T3_PAL.fresa, { f: clamp(u / 0.95, 0, 1), s: o.s, p: [0.85, 2, 5.2, 0.95], q: [0.1, 0.12, 0, 0], h: R })); e(1, 'ROCAS:10', x, y, R, { c1: '#ffe0a0', c2: '#e0a050', c3: '#8a5220', f: clamp(u / 0.95, 0, 1), s: o.s + 5, a: 1, p: [1, 1.5, 5.2, 0.95], q: [0.2, 0.08, 0, 0], h: R * 0.8, bajo: 0 });
  },
  med(o, f, e) {   // la jeringa gorda: corona de medicina y cristales que saltan
    const u = o.t, R = o.r, x = o.x, y = o.y; if (u < 0.2) t3Luz(e, x, y, R * 1.6, '#8ae6ff', 0.8 * (1 - u / 0.2)); t3Corona(x, y, R, u, o.s, [0.3, 0.86, 1, 0.78], [1.2, 2.2, 2.6, 1.3]); if (u < 0.36) e(1, 'ONDA', x, y, R * 1.03, t3o(T3_PAL.med, { f: u / 0.36, s: 2, p: [0.35, 1, 2.6, 0.25], q: [1, 0, 0, 0], h: R * 0.4 }));
    e(1, 'ROCAS:16', x, y, R, t3o(T3_PAL.med, { f: clamp(u / 0.95, 0, 1), s: o.s, p: [0.9, 1.9, 5.2, 0.95], q: [0.1, 0.07, 0, 0], h: R })); e(1, 'PICOS:9', x, y, R * 0.6, t3o(T3_PAL.med, { f: Math.min(1, u / 0.5), s: o.s, p: [0.8, 1, 0.2, 0.1], q: [0.09, 1, 0, 0.45], h: R * 0.7, w: 1.4, bajo: 0 }));
  },
};
// corona de líquido: nace aplastada, se levanta mientras se abre y se vuelve a hundir en el charco. El borde de las gotas llega justo al radio del golpe
function t3Corona(x, y, R, u, s, tinte, canto) { const D = 0.62; if (u >= D) return; const a = 1 - (1 - clamp(u / 0.2, 0, 1)) ** 3, al = a * (1 - acSuave(u, 0.26, D) * 0.96); t3Pieza(1, 'salpica', x, y + 2, R * (0.38 + 0.37 * a) * (1 + 0.06 * u / D), { yaw: s, sin: 1, tinte, canto, fl: 0.6 * (1 - acSuave(u, 0, 0.1)), dis: 0.9 * acSuave(u, 0.46, D), hu: I => { const b = I.huesos.raiz; if (b) { b.scale.set(1, 0.06 + 1.15 * al, 1); b.updateMatrixWorld(true); } } }); }
T3_FX.t3boom = (o, f, e, t) => (T3_EX[o.m] || T3_EX.fue)(o, f, e, t);
const T3_MATE = { golem: 'roca', chef: 'nata', medico: 'med' };
function t3Bomba(x, y, r) { if (T3.on && !T3.no) rfx({ k: 't3boom', x, y, r, m: 'fue', s: Math.floor(Math.random() * 90), life: 1.1 }); }   // la de un enemigo bomba: la misma bola de dibujo para todos
function t3Boom(x, y, r, color) {   // lo llama explosionAt: true = la explosión va en 3D
  if (color === '#f97316' && r === 80 && T3.on && !T3.no) { t3Bomba(x, y, r); return true; }   // al morir un enemigo bomba
  if (!t3Mio(P) || color === EF_BFG || color === EF_PULSO) return false; const m = P.c.id === 'chef' && color !== EF_NATA ? 'fue' : T3_MATE[P.c.id] || 'fue'; if (P.c.id === 'golem' && r > 200) return true;
  rfx({ k: 't3boom', x, y, r, m, s: Math.floor(Math.random() * 90), life: r > 150 ? 1.7 : 1.1 }); return true;
}

// ================================================================ Escopetera
const T3_FO = [[0, 1], [0.34, 0.74], [-0.34, 0.74], [0.8, 0.5], [-0.8, 0.5]], t3Fogata = (e, x, y, a, r, f, s, P) => { e(1, 'FUEGO:7', x, y, r, { c1: '#fff8d8', c2: P.c2, c3: P.c3, f: 0.06 + 0.86 * f, s, a, p: [0.85, 0.1, 0.02, 0], q: [0.06, 0.2, 0.9, 0.25], h: r * 0.5 }); if (f < 0.55) for (const d of [0, 0.5, -0.5]) e(1, 'LLAMA:1', x + Math.cos(a + d) * r * 0.2, y + Math.sin(a + d) * r * 0.2, r * (d ? 0.16 : 0.24), t3o(P, { f: 0.1 + 1.5 * f, s: s + d * 9, a: a + d, t: s + f * 2, p: [0, 0, 0, 0], q: [0, 1.3, 0, 1], h: 10 })); };
// llamarada: bolas de fuego que corren en abanico con lenguas por delante y humo que se queda detrás
function t3Llamarada(e, x, y, a, R, f, s) { if (f >= 1) return; x += Math.cos(a) * 26; y += Math.sin(a) * 26; R -= 26; e(1, 'BOCA:15', x, y, R, { c1: '#ffdc5a', c2: '#ff7a18', c3: '#b5301a', f, s, a, p: [1, 0.05, 0.05, 0], q: [0.02, 0.13, 0.85, 0.3], h: 80 }); for (let i = 0; i < 5; i++) { const d = (i - 2) * 0.2, k = 1 - Math.abs(i - 2) * 0.12, v = acSuave(f, 0, 0.5); e(1, 'LLAMA:1', x + Math.cos(a + d) * R * 0.52 * v * k, y + Math.sin(a + d) * R * 0.52 * v * k, R * 0.15, t3o(T3_PAL.llama, { f: 0.12 + 0.86 * f, s: s + i * 3, a: a + d, t: s + f * 3, p: [0, 0, 0, 0], q: [0, 1.2, 0, 1], h: 20, bajo: i & 1 ? 0 : 1 })); } if (f > 0.25) e(0, 'BOCA:8', x, y, R, { c1: '#e8dcd4', c2: '#c0aca6', c3: '#948084', f, s: s + 4, a, p: [0.8, 0.25, 0.1, 0], q: [0.1, 0.1, 0.9, 0], h: 90, op: 0.5 * (1 - f), bajo: 0 }); }
T3_HE.escopetera.fx = (S, e, t) => {
  const { Q } = S, u = S.u, dr = Q.permDragon || (Q.ultBuff && Q.ultBuff.id === 'dragon'), B = t3Salida(Q); if (!B) return; const x = B.x, y = B.y, a = Q.angle || 0, n = (S.F.n || 0) % 30;
  const cu = S.gs ? S.gs('culata') : -1; if (cu >= 0 && cu < 0.24) t3Fogata(e, x, y, a, 110, cu / 0.24, n, T3_PAL.llama); else if (u >= 0 && u < 0.16 && !dr) { t3Fogata(e, x, y, a, 74, u / 0.16, n, T3_PAL.llama); t3Luz(e, x, y, 120, '#ffb050', 0.6 * (1 - u / 0.16)); }
  if (u > 0.08 && u < 0.45 && !dr) e(1, 'BOCA:5', x + Math.cos(a) * 6, y + Math.sin(a) * 6, 34, { c1: '#ffffff', c2: '#e9e0d8', c3: '#c9bcb8', f: (u - 0.08) / 0.37, s: n, a, p: [1, 0.9, 0.2, 0], q: [0.1, 0.2, 1, 0], h: 36, op: 0.5 * (1 - (u - 0.08) / 0.37), bajo: 0 });
  if (dr) {   // el cañón arde y cada tiro es una llamarada que llega hasta donde llegan los plomos
    e(1, 'LLAMA:5', x, y, 17, t3o(T3_PAL.fue, { f: 0.4, s: 2, a, p: [1, 0.3, 0.1, 2.6], q: [0.1, 0.62, 2.2, 0], h: 34 })); if (!S.esp) e(0, 'LLAMA:9', Q.x, Q.y + 4, Q.r * 1.9, t3o(T3_PAL.fue, { f: 0.4, s: 6, p: [1, 0.25, 0, 1.3], q: [0.75, 0.2, 0, 0], h: 30, bajo: 0 }));
    if (u >= 0 && u < 0.46) { const f = u / 0.46; t3Luz(e, x + Math.cos(a) * 90, y + Math.sin(a) * 90, 210, '#ff8a30', 0.7 * (1 - f)); t3Llamarada(e, x, y, a, 205, f, n * 3); }
  }
  if (Q.dash && Math.hypot(Q.dash.vx, Q.dash.vy) > 2) {   // embestida: morro de fuego delante del hombro y dos colas detrás
    const d = Math.atan2(Q.dash.vy, Q.dash.vx), [X, Y] = [Q.x + Math.cos(d) * 10, Q.y + Math.sin(d) * 10 - 12]; for (let i = 0; i < 2; i++) e(1, 'TAJO', X, Y, Q.r + 30 + i * 9, t3o(T3_PAL.boca, { f: 0.36 + 0.08 * ((t * 9 + i * 0.5) % 1), s: i * 5 + Math.floor(t * 18), a: d, p: [-1.35, 1.35, 0.42, 0.1], h: 22, pr: 9, op: i ? 0.7 : 1 })); 
    for (let i = 0; i < 4; i++) { const l = (i < 2 ? 1 : 0.6) * (i & 1 ? 1 : -1), [U, W] = t3Rot(Q.x, Q.y - 10, d, 14, l * Q.r * 0.95); e(0, 'LLAMA:1', U, W, (i < 2 ? 24 : 30) * (1 + 0.1 * Math.sin(t * 30 + i * 2)), t3o(T3_PAL.llama, { f: 0.35, s: i * 7, t: t * 2 + i, a: d + Math.PI - l * 0.12 + 0.07 * Math.sin(t * 26 + i), p: [0, 0, 0, 0], q: [0, 1.25, 0, 1], h: 30 })); }
  }
};
T3_FX.gpplomo = (o, f, e) => { e(1, 'BOCA:5', o.x, o.y, 24, t3o(T3_PAL.boca, { f, s: o.s, a: o.a + Math.PI, p: [1, 0.3, 0.3, 0], q: [0, 0.36, 2.2, 0.8], h: 26 })); t3Chispas(e, o.x, o.y, 42, f, o.s, T3_PAL.boca, 5, o.a + Math.PI, 1.6); };
T3_FX.gptiro = (o, f, e) => { t3Fogata(e, o.x, o.y, o.a, o.r * 1.5, f, o.s, T3_PAL.boca); e(1, 'ONDA', o.x, o.y, o.r, t3o(T3_PAL.boca, { f, s: o.s, p: [0.5, 1, 2.4, 0.2], h: 30 })); t3Chispas(e, o.x, o.y, o.r * 2, f, o.s, T3_PAL.boca, 10, o.a, 1.5); };
const t3Pisa = (e, o, f, r, a, n) => { const M = t3Mat(); e(1, 'BOCA:9', o.x, o.y, r, { c1: '#efe0c4', c2: M.c1, c3: M.c2, f, s: o.s, a, p: [1, 0.3, 0.05, 0], q: [0.1, 0.2, 1.1, 0], h: r * 0.5, op: 0.9 }); e(1, 'ROCAS:' + n, o.x, o.y, r * 1.2, t3o(M, { f, s: o.s, a, p: [1, 1.7, 5, 0.9], q: [0.1, 0.07, 1.2, 0], h: r * 0.6, bajo: 0 })); };
T3_FX.gparran = (o, f, e) => t3Pisa(e, o, f, 62, o.a + Math.PI, 8);
T3_FX.gpfreno = (o, f, e) => { t3Pisa(e, o, f, 54 + 10 * (o.n || 0), o.a, 10); if (o.n) e(1, 'ONDA', o.x + Math.cos(o.a) * 26, o.y + Math.sin(o.a) * 26, 56, t3o(T3_PAL.boca, { f, s: o.s, p: [0.5, 1, 2.6, 0.2], h: 34 })); };
T3_FX.gpmuro = (o, f, e) => { t3Pisa(e, o, f, 60, o.a + Math.PI, 14); t3Crater(e, o.x, o.y, 46, f, o.s, T3_PAL.boca, 7); e(1, 'ONDA', o.x, o.y, 52, t3o(T3_PAL.boca, { f, s: 1, p: [0.5, 1, 2.6, 0.2], h: 30 })); };
T3_FX.gparro = (o, f, e) => { const r = o.r * 1.15; e(1, 'BOCA:6', o.x, o.y - 8, r, t3o(T3_PAL.boca, { f, s: o.s, a: o.a, p: [1, 0.4, 0.4, 0], q: [0, 0.36, 1.9, 0.85], h: 40 })); e(1, 'PICOS:8', o.x, o.y - 8, r * 1.1, t3o(T3_PAL.boca, { f: Math.min(1, f * 1.1), s: o.s, p: [0.1, 7, 0, 0], q: [0.16, 1, 0, 0.3], h: 20, bajo: 0 })); t3Chispas(e, o.x, o.y, r * 1.7, f, o.s, T3_PAL.boca, 9, o.a, 1.9); };
T3_FX.gppolvo = (o, f, e) => { const M = t3Mat(); e(0, 'BOCA:3', o.x, o.y, o.r * 1.5, { c1: '#efe0c4', c2: M.c1, c3: M.c2, f: 0.15 + 0.85 * f, s: o.s, p: [0.6, 0.4, 0, 0], q: [0.3, 0.62, 0, 0], h: 16, op: 0.85, bajo: 0 }); };
T3_FX.gpsurco = (o, f, e) => e(0, 'SURCO', o.x, o.y, o.L * 0.7, { c1: '#ffb04a', c2: '#5a2a18', c3: '#1c1210', f, s: o.a * 9, a: o.a, p: [0.13, 9, 0.55, 3], q: [0.7, 0, 0, 0] });
T3_FX.kzdrag = (o, f, e) => { t3Luz(e, o.x + Math.cos(o.a) * 90, o.y + Math.sin(o.a) * 90, 220, '#ff9a40', 0.8 * (1 - f)); t3Llamarada(e, o.x, o.y, o.a, 220, clamp(o.t / 0.5, 0, 1), 5); };   // Cartucho de dragón
T3_FX.t3dragon = (o, f, e, t) => {   // la ulti: se carga el dragón. Aro de fuego que barre, lenguas altas alrededor y suelo encendido
  const u = o.t, R = o.r; if (u < 0.3) t3Luz(e, o.x, o.y, R * 2, '#ff9a40', 0.9 * (1 - u / 0.3)); t3Crater(e, o.x, o.y, R * 0.95, f, 4, T3_PAL.boca, 13); e(1, 'ONDA', o.x, o.y, R, t3o(T3_PAL.boca, { f: Math.min(1, u / 0.5), s: 5, p: [0.5, 1, 2.6, 0.1], q: [1, 0, 0, 0], h: R * 0.55 }));
  if (u > 0.05) e(1, 'LLAMA:30', o.x, o.y, R * 0.97, t3o(T3_PAL.llama, { f: clamp((u - 0.05) / 0.95, 0, 1), s: 8, p: [1, 0, 0, 0], q: [0.3, 0.19, -1, 0], h: R * 0.9 })); if (u < 0.55) e(1, 'PILAR', o.x, o.y, 26, t3o(T3_PAL.llama, { f, s: 2, al: t3On(u, 0, 0.06, 0.2, 0.55), p: [8, 1.5, 0.9, 0], h: 240, w: 1.75 })); e(1, 'GIRO:5', o.x, o.y, R * 0.6, t3o(T3_PAL.llama, { f, s: 1, al: 1 - acSuave(f, 0.2, 0.6), p: [0.4, 4, 9, 0.9], q: [1, 0.3, 0, 0], h: R * 0.8, bajo: 0 }));
};

// ================================================================ Mago
T3_HE.mago.fx = (S, e, t) => {
  const { Q } = S, u = S.u, B = t3Salida(Q); if (!B) return; const g = S.gs ? S.gs('toca') : -1, gF = S.gs ? S.gs('lanzaf') : -1, gM = S.gesto ? S.gesto('mete') : -1, a = Q.angle || 0;
  const cB = B.y < Q.y + 2 && Math.abs(B.x - Q.x) < 26 ? 0 : 1;   // el cristal pasa por delante de la cara al armar el golpe: su luz va detrás
  if (u >= 0 && u < 0.2) { const f = u / 0.2; e(cB, 'BOCA:5', B.x, B.y, 30, t3o(T3_PAL.arc, { f, s: 3, a, p: [1, 0.1, 0.1, 0], q: [0, 0.36, 1.6, 0.6], h: 20 })); t3Luz(e, B.x, B.y, 90, '#8f9cff', 0.7 * (1 - f)); }
  if (g >= 0 && g < 0.3) e(cB, 'GIRO:4', B.x, B.y, 40, t3o(T3_PAL.rayo, { s: 1, al: acSuave(g, 0, 0.15), p: [1 - g * 2.4, 5, 16, 0.3], q: [0.2, 0.3, 0, 0], h: 30 }));
  if (gF >= 0 && gF < 0.36) { const k = acSuave(gF, 0, 0.26) * (1 - acSuave(gF, 0.3, 0.36)), r = 5 + 24 * k; e(cB, 'LLAMA:5', B.x, B.y - 2, r * 1.25, t3o(T3_PAL.llama, { f: 0.38, s: 1, t: t * 1.6, p: [0.45, 0.5, 0, 2], q: [0.2, 0.7, 0, 0], h: 44, op: Math.min(1, k * 4) })); e(cB, 'BOCA:1', B.x, B.y, r, t3o({ c1: '#fff7b0', c2: '#ffb52a', c3: '#f2590f' }, { f: 0.35, s: 2, t, p: [0, 0, 0, 0], q: [0, 1, 0, 0], h: 20, op: Math.min(1, k * 4) })); e(0, 'GIRO:4', B.x, B.y + 4, 52 * (1.15 - k), t3o(T3_PAL.fue, { s: 5, al: 0.8 * k, p: [1, 3, 14, 0.5], q: [0.2, 0.2, 0, 0], h: 34, bajo: 0 })); t3Luz(e, B.x, B.y, 60 + 90 * k, '#ff9a40', 0.7 * k); }   // la bola se cuece en la gema y sale de ahí
  if (gM >= 0 && gM < 1) { const k = Math.sin(Math.PI * clamp(gM * 1.1, 0, 1)); e(0, 'SELLO', Q.x, Q.y + 4, 76, t3o(T3_PAL.fue, { f: Math.min(0.6, gM), s: 1, t, al: k, p: [1.6, 12, 5, 0], op: k })); e(0, 'GIRO:5', Q.x, Q.y, 66, t3o(T3_PAL.fue, { s: 3, al: 0.4 + 0.6 * k, p: [1, 3, 9, 1.7], q: [0.3, 0.26, 0, 0], h: 110 })); e(cB, 'LLAMA:4', B.x, B.y - 6, 26, t3o(T3_PAL.boca, { f: 0.4, s: 2, p: [0.5, 0.5, 0, 2.6], q: [0.2, 0.6, 0, 0], h: 40, op: k })); }
};
T3_FX.sellomago = (o, f, e, t) => { const k = t3On(f, 0, 0.1, 0.5, 1); e(0, 'LLAMA:14', o.x, o.y, o.r * 0.8, t3o(T3_PAL.fue, { f: 0.35 + 0.3 * f, s: 3, t, p: [1, 0.3, 0, 1.2], q: [0.8, 0.13 * k, -1, 0], h: 40, op: k, bajo: 0 })); };
T3_FX.t3rayo = (o, f, e, t) => {   // rayo de la tormenta: cae gordo, clava púas de luz y deja el suelo rajado
  const u = o.t, R = o.r; if (u < 0.18) { t3Luz(e, o.x, o.y, R * 1.7, '#9fdcff', 0.9 * (1 - u / 0.18)); } if (u < 0.26) { const q = u / 0.26, h = 460; e(1, 'RAYO:2', o.x, o.y, 100, t3o(T3_PAL.rayo, { f: q * 0.9, s: o.s, a: o.s, t: t, p: [0.4, 8, 0.3, 0.13], q: [0.02, h / 100, 0, 0], h: h * 1.1, w: 1.6 })); }
  if (u < 0.26) e(0, 'ONDA', o.x, o.y, R, t3o(T3_PAL.rayo, { f: u / 0.26, s: o.s, p: [0.14, 1, 2.4, 0.3], q: [0.8, 0, 0, 0], h: R * 0.25 })); e(0, 'QUEMA', o.x, o.y, R * 0.62, { c1: '#bfe8ff', c2: '#3f8cff', c3: '#141a3a', s: o.s, al: 0.75 * (1 - acSuave(f, 0.35, 1)), p: [Math.max(0, 1 - u / 0.3), 0, 0, 0] });
  e(1, 'PICOS:8', o.x, o.y, R * 0.5, t3o({ c1: '#ffffff', c2: '#7cc4ff', c3: '#2c4fe0' }, { f: Math.min(1, u / 0.3), s: o.s, p: [0.55, 1.1, 0.1, 0.03], q: [0.1, 0.9, 0, 0.3], h: R * 0.5, w: 1.4 })); t3Chispas(e, o.x, o.y, R * 0.9, clamp(u / 0.42, 0, 1), o.s, T3_PAL.rayo, 7);
};
T3_FX.t3meteo = (o, f, e, t) => {   // el meteorito: sello en el suelo que se enciende, roca enorme que cae con cola de fuego
  const k = clamp(f, 0, 1), al = Math.min(1, o.t * 6); e(0, 'SELLO', o.x, o.y, o.r, t3o(T3_PAL.fue, { f: Math.min(0.5, f), s: 2, t, al, p: [0.9, 18, 6, 0], op: 0.95 })); e(0, 'LUZ', o.x, o.y, o.r, { c1: '#ffd060', c2: '#ff6a10', c3: '#ff6a10', al: 0.25 + 0.75 * k * k, p: [1.1, 0, 0, 0] }); e(0, 'LUZ', o.x, o.y, 60 + 90 * k, { c1: '#12060c', c2: '#12060c', c3: '#12060c', al: 0.9 * al * k, p: [0.7, 0, 0, 0] });
  const z = (1 - k) * 560, X = o.x + (1 - k) * 260, s = 60 + 34 * k, c = Math.atan2(-560, 260); t3Luz(e, X, o.y - z, s * 3.4, '#ff8a30', 0.8);
  for (let i = 4; i >= 0; i--) e(1, 'LLAMA:1', X, o.y - z, s * (i ? 1.05 : 1.3), t3o(i > 2 ? T3_PAL.fue : T3_PAL.llama, { f: 0.35, s: i * 7, t: t * 1.4 + i, a: c + [0, 0.36, -0.36, 0.7, -0.7][i] + 0.08 * Math.sin(t * 20 + i), p: [0, 0, 0, 0], q: [0, i ? 1.15 : 1.5, 0, 1], h: s * 1.2 }));
  e(1, 'ROCAS:16', X, o.y - z + s * 0.3, s, { c1: '#e0885a', c2: '#7a3430', c3: '#2e1426', f: 0.5, s: 3, t, a: t * 2, p: [0.7, 0, 1, 1], q: [0.05, 0.62, 0, 0], h: s * 1.6, w: 1.6 });
};
// ================================================================ Chef
T3_FX.cfslice = (o, f, e) => { const a = o.a - Math.PI / 2; e(1, 'TAJO', o.x - Math.cos(a) * 16, o.y - Math.sin(a) * 16, 34, t3o(T3_PAL.cob, { f, s: o.x, a, p: [-1.1, 1.1, 0.34, 0.3], h: 20, pr: 3.2 })); e(1, 'BOCA:5', o.x, o.y, 24, t3o(T3_PAL.cob, { f, s: o.y, a, p: [1, 0.3, 0.3, 0], q: [0, 0.3, 2, 0.6], h: 24, bajo: 0 })); t3Chispas(e, o.x, o.y, 44, f, o.x, T3_PAL.cob, 5, a, 1.4); };
T3_FX.gpsart = (o, f, e, t) => {   // sartenazo: barrido gordo que empuja el aire justo hasta donde pega
  const R = o.r, h = o.h / 2, s = -1; for (let i = 0; i < 3; i++) e(1, 'TAJO', o.x, o.y, R * (1 - i * 0.2), t3o(i ? T3_PAL.cob : T3_PAL.boca, { f: clamp(f * 1.12 - i * 0.05, 0.02, 1), s: i * 7, a: o.a, p: [-h * 1.06 * s, h * 1.06 * s, 0.4, 0.2 + i * 0.06], h: R * 0.4, pr: 3.4 }));
  const M = t3Mat(); e(0, 'BOCA:14', o.x, o.y, R, { c1: '#efe0c4', c2: M.c1, c3: M.c2, f, s: 3, a: o.a, p: [1, 0.12, 0, 0], q: [0.3, 0.12, o.h, 0], h: 30, op: 0.85, bajo: 0 }); if (f < 0.5) t3Luz(e, o.x + Math.cos(o.a) * R * 0.5, o.y + Math.sin(o.a) * R * 0.5, R, '#ffc060', 0.6 * (1 - f * 2));
};
T3_FX.cfsmell = (o, f, e) => {   // el aroma que cura: dos ondas bajas de vapor dorado que llegan justo hasta donde alcanza
  const Q = o.o && o.o.x !== undefined ? o.o : o; for (let i = 0; i < 2; i++) { const q = clamp(f * 1.35 - i * 0.3, 0, 1); if (q > 0 && q < 1) e(0, 'ONDA', Q.x, Q.y + 4, o.R, t3o({ c1: '#fffbe6', c2: '#ffdf8a', c3: '#e0a040' }, { f: q, s: 3 + i * 5, p: [0.13, 1, 2.2, 0.15], q: [0.8, 0, 0, 0], h: 40, op: 0.85 })); } if (f < 0.8) t3Chispas(e, Q.x, Q.y, o.R * 0.9, f / 0.8, 5, T3_PAL.oro, 14);
};
T3_FX.gpabolla = (o, f, e) => { const r = o.r * 1.25; e(1, 'PICOS:9', o.x, o.y - 10, r, t3o(T3_PAL.boca, { f: Math.min(1, f * 1.1), s: o.s, p: [0.1, 8, 0, 0], q: [0.18, 1, 0, 0.35], h: 20 })); e(1, 'BOCA:6', o.x, o.y - 8, r * 0.9, t3o(T3_PAL.cob, { f, s: o.s, a: o.a, p: [1, 0.3, 0.3, 0], q: [0, 0.34, 2, 0.8], h: 30 })); e(1, 'ONDA', o.x, o.y, r * 1.1, t3o(T3_PAL.cob, { f, s: o.s, p: [0.4, 1, 2.6, 0.2], h: 24 })); if (!o.m) t3Chispas(e, o.x, o.y, r * 1.8, f, o.s, T3_PAL.boca, 9, o.a, 1.8); };
T3_FX.cfsplat = (o, f, e, t) => e(0, 'CHARCO', o.x, o.y, o.r, t3o({ c1: '#ffffff', c2: '#fff6e4', c3: '#e9d3b4' }, { s: o.x, al: Math.min(1.08, 0.3 + o.t * 6) * (1 - 0.5 * acSuave(f, 0.8, 1)), p: [0.15, 0.8, 1, 1 - acSuave(f, 0.85, 1)], q: [1, 0, 0, 0] }));
T3_FX.t3mesa = (o, f, e, t) => {   // ¡a la mesa!: el mantel cae de golpe, el aire dulce se abre y el olor sube en remolino
  const u = o.t, R = o.r; if (u < 0.3) t3Luz(e, o.x, o.y, R * 2, '#ffd890', 0.5 * (1 - u / 0.3)); e(1, 'ONDA', o.x, o.y, R * 1.05, t3o(T3_PAL.cob, { f: Math.min(1, u / 0.5), s: 5, p: [0.5, 1, 2.6, 0.2], q: [1, 0, 0, 0], h: R * 0.55 })); e(1, 'GIRO:5', o.x, o.y, R * 0.8, t3o(T3_PAL.cob, { s: 2, al: 1 - acSuave(f, 0.3, 0.9), p: [0.9, 3, 7, 1.4], q: [0.35, 0.22, 0, 0], h: R * 1.3 })); e(1, 'BOCA:14', o.x, o.y, R * 1.15, { c1: '#fff2d0', c2: '#ffd489', c3: '#d98a3a', f: clamp(u / 0.8, 0, 1), s: 4, p: [1, 0.25, 0, 0], q: [0.75, 0.11, 0, 0], h: R * 0.4 }); e(1, 'ROCAS:16', o.x, o.y, R * 1.2, { c1: '#ff6a5a', c2: '#e0303a', c3: '#7a1024', f: clamp(u / 0.95, 0, 1), s: 9, t, p: [1, 2.6, 5, 0.95], q: [0.2, 0.05, 0, 0], h: R, bajo: 0 }); t3Chispas(e, o.x, o.y, R * 1.2, clamp(u / 0.95, 0, 1), 3, T3_PAL.boca, 16);
};
// ================================================================ Gólem
T3_FX.gowhoosh = (o, f, e) => {   // manotazo de piedra: barrido turquesa, suelo que se raja y losas que saltan
  const s = o.sw < 0 ? -1 : 1, R = 70, [x, y] = [o.x, o.y], [X, Y] = [o.x + Math.cos(o.a) * 46, o.y + Math.sin(o.a) * 46]; for (let i = 0; i < 2; i++) e(1, 'TAJO', x, y, R - i * 20, t3o(i ? T3_PAL.pie : T3_PAL.gol, { f: clamp(f * 1.1 - i * 0.05, 0.02, 1), s: i * 9, a: o.a, p: [-0.95 * s, 0.95 * s, 0.42, 0.3], h: 40, pr: 3.2 }));
  e(1, 'ONDA', X, Y, 30, t3o(T3_PAL.gol, { f, s: 2, p: [0.5, 1, 2.6, 0.2], h: 24 })); t3Cascos(e, X, Y, 44, f * 0.8, 4, 7);
};
T3_FX.hkstar = (o, f, e) => { const a = o.a || 0, r = 26 * (o.s || o.z || 1); e(1, 'BOCA:6', o.x, o.y - 6, Math.min(80, r), t3o(T3_PAL.gol, { f, s: o.x, a, p: [1, 0.35, 0.3, 0], q: [0, 0.34, 0, 0.7], h: 34 })); };
T3_FX.gopillar = (o, f, e) => e(1, 'PICOS:5', o.x, o.y, o.s * 1.45, t3o(T3_PAL.pie, { f, s: o.seed * 9, a: o.a, p: [1.5, 0.28, 0, 0.1], q: [0.42, 0.9, 0, 0.68], h: o.s * 2, w: 1.35 }));
T3_FX.t3pisa = (o, f, e, t) => {   // Pisotón: el suelo entero salta hacia arriba hasta el borde del golpe
  const u = o.t, R = o.r; if (u < 0.22) t3Luz(e, o.x, o.y, R * 1.8, '#5affe4', 0.8 * (1 - u / 0.22)); t3Crater(e, o.x, o.y, R * 1.04, f, 7, T3_PAL.gol, 15); e(1, 'ONDA', o.x, o.y, R * 1.02, t3o(T3_PAL.gol, { f: Math.min(1, u / 0.5), s: 5, p: [0.42, 1, 2.6, 0.1], q: [1, 0, 0, 0], h: R * 0.5 }));
  e(1, 'PICOS:18', o.x, o.y, R * 0.92, t3o(T3_PAL.pie, { f: Math.min(1, u / 1.25), s: 9, p: [0.42, 0.45, 0, 0.14], q: [0.12, 0.9, 0, 0.66], h: R * 0.55, w: 1.3 })); e(1, 'PICOS:9', o.x, o.y, R * 0.5, t3o(T3_PAL.gol, { f: Math.min(1, u / 0.8), s: 4, p: [0.7, 0.5, 0, 0.04], q: [0.14, 1, 0, 0.5], h: R * 0.4, w: 1.3, bajo: 0 })); t3Polvo(e, o.x, o.y, R * 1.1, clamp(u / 1.1, 0, 1), 3); t3Cascos(e, o.x, o.y, R * 1.05, clamp(u / 0.95, 0, 1), 2, 22);
};
T3_FX.gocore = (o, f, e, t) => {   // Muerte del gólem: la luz del núcleo revienta, columna al cielo y corona de roca hasta el borde
  const u = o.t, R = 260, x = o.x, y = o.y; if (u < 0.35) t3Luz(e, x, y, R * 2, '#6affec', 1 - u / 0.35); t3Crater(e, x, y, R * 1.03, f, 3, T3_PAL.gol, 17); e(1, 'DOMO', x, y, R * 0.95 * (1 - (1 - Math.min(1, u / 0.28)) ** 3), t3o(T3_PAL.gol, { f: 0, s: 2, al: 1 - acSuave(u, 0.22, 0.6), p: [0.7, 0, 1.5, 2.6], q: [0.1, 0.9, 0, 0], h: R * 0.7 })); e(1, 'PILAR', x, y, 74, t3o(T3_PAL.gol, { f, s: 2, al: t3On(u, 0, 0.06, 0.3, 0.8), p: [5, 1.5, 0.95, 0], h: 420, w: 1.75 }));
  for (let i = 0; i < 2; i++) { const q = (u - i * 0.14) / 0.6; if (q > 0 && q < 1) e(1, 'ONDA', x, y, R * (1.02 - i * 0.2), t3o(T3_PAL.gol, { f: q, s: 5 + i, p: [0.38, 1, 2.8, 0.08], q: [1, 0, 0, 0], h: R * 0.45 })); } e(1, 'PICOS:22', x, y, R * 0.9, t3o(T3_PAL.pie, { f: Math.min(1, u / 1.15), s: 9, p: [0.4, 0.5, 0, 0.16], q: [0.1, 0.9, 0, 0.62], h: R * 0.5, w: 1.3 })); e(1, 'PICOS:11', x, y, R * 0.5, t3o(T3_PAL.gol, { f: Math.min(1, u / 0.85), s: 4, p: [0.75, 0.5, 0, 0.06], q: [0.13, 1, 0, 0.5], h: R * 0.5, w: 1.3 }));
  t3Polvo(e, x, y, R * 1.15, clamp(u / 1.15, 0, 1), 5); t3Cascos(e, x, y, R * 1.1, clamp(u / 1.1, 0, 1), 2, 30, T3_PAL.pie);
};
T3_FX.goasm = (o, f, e) => { const Q = o.o || o; e(1, 'ONDA', Q.x, Q.y, 46, t3o(T3_PAL.gol, { f, s: 1, p: [0.5, 1, 2.4, 0.2], h: 30 })); e(1, 'GIRO:4', Q.x, Q.y, 34, t3o(T3_PAL.gol, { s: 1, al: 1 - f, p: [1, 3, 12, 1.5], q: [0.3, 0.3, 0, 0], h: 50 })); };
T3_HE.golem.fx = (S, e, t) => { const { Q } = S, gE = S.gs ? S.gs('estalla') : -1; if (gE >= 0 && gE < 0.34) { const k = gE / 0.34; e(1, 'GIRO:6', Q.x, Q.y, 90 - 40 * k, t3o(T3_PAL.gol, { s: 2, al: k, p: [1, 4, 14, 1.2], q: [0.2, 0.3, 0, 0], h: 100 })); e(1, 'DOMO', Q.x, Q.y, 46 + 10 * k, t3o(T3_PAL.gol, { al: 1, p: [1.3, 0, 1.8, 2.4], q: [0.1, 0.8 * k, 0, 0], h: 70 })); e(0, 'GRIETA', Q.x, Q.y, 90, t3o(T3_PAL.gol, { f: k * 0.3, s: 3, p: [9, 1, 0, 0] })); } };
// ================================================================ Rockera
T3_FX.rkgolpe = (o, f, e) => { const P0 = o.pf ? T3_PAL.oro : T3_PAL.rosa, r = (o.pf ? 44 : 32) + (o.r || 0) * 0.3; e(1, 'PICOS:8', o.x, o.y - 8, r, t3o(P0, { f: Math.min(1, f * 1.1), s: o.x, p: [0.1, 8, 0, 0], q: [0.17, 1, 0, 0.35], h: 20 })); e(1, 'BOCA:6', o.x, o.y - 8, r * 0.9, t3o(P0, { f, s: o.y, a: o.a, p: [1, 0.3, 0.3, 0], q: [0, 0.36, 1.9, 0.8], h: 30 })); t3Chispas(e, o.x, o.y, r * 1.7, f, o.x, P0, 7, o.a, 1.7); };
function t3Rasgueo(s, e, t) {   // el acorde: paredes de sonido que corren una detrás de otra hasta el alcance del golpe
  const f = clamp(s.t / s.life, 0, 1), L = [T3_PAL.rosa, T3_PAL.cian, T3_PAL.oro], h = (s.arc || 1.4) / 2; for (let i = 0; i < 3; i++) { const q = clamp(f * 1.3 - i * 0.14, 0, 1); if (q <= 0 || q >= 1) continue; const k = 1 - (1 - q) ** 4.2; e(1, 'TAJO', s.x, s.y, s.range * (0.4 + 0.62 * k), t3o(L[i], { f: 0.4 + 0.55 * q, s: i * 9 + s.x, a: s.ang, p: [-h, h, 0.34 * (1 - 0.45 * q) * (1 - i * 0.12), 0.2], h: 36, pr: 8 })); e(1, 'ONDA', s.x, s.y, s.range, t3o(L[i], { f: q, s: i * 7 + s.x, a: s.ang, p: [0.34, 0.8, 3.4, 0.4], q: [0.3, h, 0, 0], h: s.range * 0.4, bajo: 0 })); }
}
T3_FX.t3conc = (o, f, e, t) => {   // Concierto final: estallido de escenario, tres paredes de sonido y columnas de luz
  const u = o.t, R = o.r, x = o.x, y = o.y; if (u < 0.3) t3Luz(e, x, y, R * 1.6, '#ff70c8', 1 - u / 0.3); t3Crater(e, x, y, R * 0.7, f, 5, T3_PAL.rosa, 13); [T3_PAL.rosa, T3_PAL.cian, T3_PAL.oro].forEach((Pa, i) => { const q = (u - i * 0.16) / 0.8; if (q > 0 && q < 1) e(1, 'ONDA', x, y, R, t3o(Pa, { f: q, s: i * 4, p: [0.24, 1, 2.2, 0.06], q: [0.7, 0, 0, 0], h: R * 0.3 })); });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, d = R * 0.56, v = (u - 0.08 - i * 0.04) / 0.95; if (v > 0 && v < 1) e(1, 'LLAMA:5', x + Math.cos(a) * d, y + Math.sin(a) * d, 30 * (1 - 0.4 * v), t3o([{ c1: '#ffc2ea', c2: '#ff3fa8', c3: '#8a0f6a' }, { c1: '#c8fbff', c2: '#22c4ff', c3: '#1450a8' }, { c1: '#fff0a0', c2: '#ffb01c', c3: '#c0560a' }][i % 3], { f: 0.1 + 0.88 * v, s: i * 5, t: t * 1.5, p: [0.55, 0, 0, 0], q: [0.1, 1.15, 0, 0], h: 130, w: 2, bajo: i & 1 ? 0 : 1 })); } t3Chispas(e, x, y, R * 0.8, clamp(u / 0.95, 0, 1), 3, T3_PAL.oro, 20);
};
T3_FX.rksolo = (o, f, e) => {   // arranca el solo: tres paredes de sonido con altura, una detrás de otra, y púas de luz bajo los pies
  const L = [T3_PAL.rosa, T3_PAL.cian, T3_PAL.oro]; if (f < 0.5) t3Luz(e, o.x, o.y, 150, '#ff7ac8', 0.7 * (1 - f * 2)); e(0, 'PICOS:12', o.x, o.y + 4, 120, t3o(T3_PAL.rosa, { f: Math.min(1, f * 1.15), s: 5, p: [0.3, 1.1, 0.2, 0.06], q: [0.1, 1, 0, 0.35], h: 46 }));
  for (let k = 0; k < 2; k++) { const u = clamp(f * 1.35 - k * 0.3, 0, 1); if (u > 0 && u < 1) e(0, 'ONDA', o.x, o.y + 4, 150 - k * 30, t3o(L[k], { f: u, s: k * 5, t: o.t, p: [0.34, 0.55, 2, 0.3], q: [0, 0, 44, 0], h: 50 })); } t3Chispas(e, o.x, o.y, 120, f, 8, T3_PAL.oro, 12);
};
T3_HE.rockera.fx = (S, e, t) => {
  const { Q } = S, x = Q.x, y = Q.y; const bl = 60 / ((Q.c.bpm || 120) + (Q.bpmBonus || 0)), L = [T3_PAL.rosa, T3_PAL.cian, T3_PAL.oro, T3_PAL.lila];
  if (Q.solo) { { const i = 0, b = t / bl, f = b % 1; e(0, 'ONDA', x, y + 4, 104, t3o(L[Math.floor(b) & 3], { f, s: i * 3 + Math.floor(b), t, p: [0.42, 0.5, 1.7, 0.35], q: [0, 0, 36, 0], h: 60 })); } e(0, 'GIRO:3', x, y + 4, 58, t3o(T3_PAL.oro, { s: 1, al: 0.8, p: [0.9, 2.2, 4, 0.22], q: [0.86, 0.14, 0, 0], h: 16, bajo: 0 })); }
  for (const z of zones) if (z.fx === 'amp' && (z.o || P) === Q && z._ta && z._ta.onda) { const Z = z._ta; e(0, 'ONDA', z.x, z.y, z.r, t3o(L[Z.bn & 3], { f: clamp(1 - Z.pump ** 0.33, 0.01, 1), s: Z.bn, t, p: [0.2, 1, 1.7, 0.25], q: [0, 0, 52, 0], h: 30 })); }
  for (const Z of [Q._taL, Q._taR]) if (Z && Z._t3h && Z._t3h.hf === T3.f && Z.pump > 0.02) e(0, 'ONDA', Z.x, Z.y + 16, 84, t3o(L[Z.bn & 3], { f: clamp(1 - Z.pump ** 0.33, 0, 1), s: Z.bn, p: [0.24, 1, 1.9, 0.3], h: 20, bajo: 0 }));
};
// ================================================================ Médico
T3_FX.mdsalpica = (o, f, e) => { e(1, 'BOCA:6', o.x, o.y, 28, t3o(T3_PAL.med, { f, s: o.sd, a: o.a, p: [1, 0.4, 0.3, 0], q: [0, 0.34, 2, 0.5], h: 28 })); t3Chispas(e, o.x, o.y, 46, f, o.sd, T3_PAL.med, 6, o.a, 1.6); };
T3_FX.mdsplat = (o, f, e, t) => e(0, 'CHARCO', o.x, o.y, o.r, t3o(T3_PAL.med, { s: o.seed, t, al: Math.min(1.04, 0.3 + o.t * 5) * (1 - 0.6 * acSuave(f, 0.7, 1)), p: [0.5, 1, 1, 0.85 * (1 - acSuave(f, 0.8, 1))], q: [1, 0, 0, 0] }));
T3_FX.mdola = (o, f, e, t) => {   // Supercarga: onda de oro con cuerpo, corona de luz que brota y columna
  const u = o.t, R = o.r, x = o.x, y = o.y, G = R > 120; if (u < 0.3) t3Luz(e, x, y, R * 1.9, '#ffd860', 1 - u / 0.3); e(1, 'ONDA', x, y, R * 1.02, t3o(T3_PAL.oro, { f: Math.min(1, u / 0.55), s: 3, p: [0.46, 1, 2.6, 0.1], q: [1, 0, 0, 0], h: R * 0.5 })); e(1, 'LLAMA:14', x, y, G ? 70 : 40, t3o(T3_PAL.oro, { f: clamp(u / 0.8, 0, 1), s: 2, p: [1.1, 0, 0, 0], q: [0.8, 0.3, -1, 0], h: G ? 90 : 50, bajo: 0 })); if (G) { t3Crater(e, x, y, R * 0.9, f, 4, T3_PAL.oro, 13); e(1, 'PICOS:14', x, y, R * 0.8, t3o(T3_PAL.oro, { f: Math.min(1, u / 0.7), s: 6, p: [0.45, 0.5, 0.1, 0.12], q: [0.08, 1, 0, 0.45], h: R * 0.5, w: 1.3 })); e(1, 'GIRO:5', x, y, R * 0.55, t3o(T3_PAL.oro, { s: 2, al: 1 - acSuave(f, 0.3, 0.9), p: [0.4, 4, 9, 1.1], q: [1.2, 0.28, 0, 0], h: R * 0.7, bajo: 0 })); } t3Chispas(e, x, y, R * 1.05, clamp(u / 0.75, 0, 1), 3, T3_PAL.oro, 16);
};
T3_HE.medico.fx = (S, e, t) => {
  const { Q } = S, u = S.u, B = t3Salida(Q), a = Q.angle || 0; if (B && u >= 0 && u < 0.14 && !(S.gs && S.gs('serrucho') >= 0)) e(1, 'BOCA:4', B.x, B.y, 24, t3o(T3_PAL.med, { f: u / 0.14, s: 2, a, p: [1, 0.1, 0.1, 0], q: [0, 0.34, 1.2, 0.6], h: 16 }));
  if (Q.uber > 0) { const k = Math.min(1, Q.uber * 2), T = Q.beamIdx >= 0 && players.find(o => o.idx === Q.beamIdx); for (const o of T && T !== Q && !T.dead ? [Q, T] : [Q]) { e(1, 'GIRO:4', o.x, o.y, o.r * 2.3, t3o(T3_PAL.oro, { s: o.idx || 1, al: 0.85 * k, p: [1, 2.6, 5, 1.5], q: [0.75, 0.2, 0, 0], h: 76 })); e(0, 'LLAMA:9', o.x, o.y + 3, o.r * 2.2, t3o(T3_PAL.oro, { f: 0.4, s: 4, p: [1, 0.3, 0, 1.2], q: [0.75, 0.16, 0, 0], h: 40, op: k, bajo: 0 })); } }
};
// ================================================================ balas, tajos, ondas y rayos sueltos
function t3Penasco(e, c, x, y, s, v, t) { e(c, 'ROCAS:14', x, y, s, t3o(T3_PAL.pie, { f: 0.5, s: v, t, a: t * 8, p: [0.7, 0, 1, 1], q: [0.05, 0.66, 0, 0], h: s * 1.6, w: 1.6 })); }
T3_HE.golem.fx = (S, e, t) => {   // arranca el peñasco del suelo con tierra colgando y lo sube por encima de la cabeza antes de tirarlo
  const g = S.gs ? S.gs('arranca') : -1; if (g < 0.03 || g > 0.34) return; const { Q } = S, a = Q.angle || 0, u = acSuave(g, 0.05, 0.22), x = Q.x + Math.cos(a) * 44 * (1 - u), y = Q.y + Math.sin(a) * 40 * (1 - u) - 6, X = Q.x + Math.cos(a) * 44, Y = Q.y + Math.sin(a) * 40; if (g < 0.3) t3Penasco(e, 1, x, y - 92 * u, 33 * acSuave(g, 0.03, 0.12), 7, t * 0.4);
  const f = clamp((g - 0.03) / 0.32, 0, 1); t3Cascos(e, X, Y, 56, f * 0.9, 6, 10); t3Polvo(e, X, Y, 60, f, 4); e(0, 'GRIETA', X, Y, 50, t3o(T3_PAL.gol, { s: 3, al: 1 - f, p: [5, 0.9, 0, 0] }));
};
const T3_BA = {
  orb(b, x, y, a, e, t) { b._f3 = T3.f; const s = b.r * 1.55, v = (b._t3s ??= Math.floor(Math.random() * 60)); for (let i = 3; i > 0; i--) { if (i > 1) continue; e(1, 'LLAMA:1', x, y, s, t3o({ c1: '#cfd4ff', c2: '#6a5cff', c3: '#2c1690' }, { f: 0.35, s: v, t: t * 2, a: a + Math.PI + 0.12 * Math.sin(t * 30 + v), p: [0, 0, 0, 0], q: [0, 1.15, 0, 1], h: 14 })); } e(1, 'BOCA:1', x, y, s * 0.95, t3o({ c1: '#ffffff', c2: '#9fb0ff', c3: '#4a30d0' }, { f: 0.35, s: v, t, p: [0, 0, 0, 0], q: [0, 1, 0, 0], h: 14 })); t3Luz(e, x, y, s * 4, '#8f9cff', 0.55); },
  fireball(b, x, y, a, e, t) { b._f3 = T3.f; if ((b.o || P).c.id === 'mago' && Math.hypot(x - (b.o || P).x, y - (b.o || P).y) < 44) return; const G = (b.o || P).c.id === 'mago', s = b.r * (G ? 1.9 * acSuave(Math.hypot(x - (b.o || P).x, y - (b.o || P).y), 20, 90) : 1.7), v = (b._t3s ??= Math.floor(Math.random() * 60)); for (let i = G ? 2 : 1; i >= 0; i--) e(1, 'LLAMA:1', x, y, s * (1.25 - i * 0.22), t3o(T3_PAL.llama, { f: 0.35, s: v + i * 5, t: t * 1.6 + i, a: a + Math.PI + (i ? (i - 1.5) * 0.7 : 0) + 0.1 * Math.sin(t * 24 + i * 2), p: [0, 0, 0, 0], q: [0, 1.15, 0, 1], h: s, w: 1.7 })); e(1, 'BOCA:1', x, y, s, t3o({ c1: '#fff7b0', c2: '#ffb52a', c3: '#f2590f' }, { f: 0.35, s: v, t, p: [0, 0, 0, 0], q: [0, 1, 0, 0], h: s })); t3Luz(e, x, y, s * 4, '#ff9a40', 0.5); },
  rock(b, x, y, a, e, t) { b._f3 = T3.f; const s = b.r * 1.5, O = b.o || P, dd = Math.hypot(x - O.x, y - O.y), v = (b._t3s ??= Math.floor(Math.random() * 60)); if (O.c.id === 'golem') y -= 56 * (1 - acSuave(dd, 0, 110)); t3Penasco(e, 1, x, y, s, v, t); e(0, 'BOCA:5', x - Math.cos(a) * s * 1.1, y - Math.sin(a) * s * 1.1, s * 0.9, t3o(t3Mat(), { f: 0.35 + 0.3 * ((t * 3) % 1), s: v, t, a: a + Math.PI, p: [0.9, 0.3, 0, 1.6], q: [0.1, 0.4, 1.2, 0.3], h: s, op: 0.5, bajo: 0 })); },
};
T3_BA.fire = T3_BA.fireball;
const T3_TJ = {
  strum: t3Rasgueo,
  punch(s) { },   // el manotazo del Gólem ya lo pone gowhoosh
  pan(s) { cfSarten(s); },   // el sartenazo, gpsart
  blade(s, e) {   // sierra del Médico: doble filo de acero con canto rojo
    const f = clamp(s.t / s.life, 0, 1), h = s.arc / 2; for (let i = 0; i < 3; i++) e(1, 'TAJO', s.x, s.y, s.range * (1 - i * 0.17), t3o(i === 1 ? T3_PAL.fresa : T3_PAL.acero, { f: clamp(f * 1.1 - i * 0.05, 0.02, 1), s: i * 7, a: s.ang, p: [-h * 1.06, h * 1.06, 0.3, 0.24 + i * 0.05], h: 34, pr: 3.4 }));
  },
};
const T3_AR = { mago: 'arc', escopetera: 'boca', chef: 'cob', golem: 'gol', rockera: 'rosa', medico: 'cura' };
function t3Sueltos(e, t) {   // lo llama t3FxPrepara
  for (const b of bullets) { const Q = b.o || P, h = T3_BA[b.style]; if (!h || !t3Mio(Q) || !cdSee(b.x, b.y, 80)) continue; const d = balaDesde(b), l = balaLado(b), v = l ? Math.hypot(b.vx, b.vy) || 1 : 1; h(b, b.x + (d ? d[0] : -b.vy / v * l), b.y - balaAlto(b) + (d ? d[1] : b.vx / v * l), Math.atan2(b.vy, b.vx), e, t); }
  for (const s of slashes) { const Q = s.o || P, h = T3_TJ[s.style]; if (!h || !t3Mio(Q)) continue; s._f3 = T3.f; h(s, e, t); }
  let B = null; for (const r of rings) { if (r._t3 === undefined) { B = B || RFX.filter(o => o.k === 't3boom' || o.k === 't3rayo'); const id = r.pj || (r._pj !== 'tronador' && efDe(r)) || ''; r._t3 = B.some(o => d2(o.x, o.y, r.x, r.y) < 64) || id === 'golem' && r.max > 200 && t3DeId('golem') ? 2 : T3_AR[id] && t3DeId(id) ? T3_AR[id] : 0; } if (!r._t3) continue; r._f3 = T3.f; if (r._t3 === 2 || !(r.life > 0) || r.max > 420) continue; const u = clamp(r.t / r.life, 0, 1); e(1, 'ONDA', r.x, r.y, r.max, t3o(T3_PAL[r._t3], { f: u, s: r.x % 50, p: [Math.min(0.4, 46 / r.max), 1, 2.2, 0.15], q: [0.8, 0, 0, 0], h: Math.min(60, r.max * 0.4) })); }
  for (const b of bolts) { if (b._t3 === undefined) { const q = b.pts[b.pts.length - 1]; b._t3 = RFX.some(o => o.k === 't3rayo' && d2(o.x, o.y, q.x, q.y) < 900) ? 1 : 0; } if (b._t3) b._f3 = T3.f; }
  for (const m of markers) if (m.meteor && t3DeId('mago')) { m._f3 = T3.f; T3_FX.t3meteo(m, clamp(m.t / m.life, 0, 1), e, t); }
}
const t3DeId = id => players.some(Q => Q.c && Q.c.id === id && t3Mio(Q));

// ---------------------------------------------------------------- el altavoz de la Rockera (el de la C y las dos torres del Concierto final): cae del cielo, se aplasta y late con el compás
T3_HE.altavoz = { m: 'altavoz', f: 'libre', k: 62, canto: [1.6, 0.5, 1.2, 1.2], gros: 2 };
function t3Altavoces(pon, t) {
  const A = { id: 'altavoz', r: 14 }; if (!t3HeOk(A)) return; const pu = Q => { const bl = 60 / (((Q.c && Q.c.bpm) || 120) + (Q.bpmBonus || 0)), b = t / bl; return [(1 - b % 1) ** 3, Math.floor(b)]; }, uno = (Z, x, y, c, k, Q) => { Z.c = A; Z.x = x; Z.y = y; Z.cae = c; Z.k = k; [Z.pump, Z.bn] = pu(Q); if (c > 0) Z.pump = 0; if (cdSee(x, y, 160)) pon(Z, A, 'altavoz', { obj: 1 }); return Z; };
  for (const z of zones) if (z.fx === 'amp') { const Q = z.o || P; if (!Q || !Q.c || Q.c.skin) continue; if (z.ax === undefined) { const a = Q.angle + Math.PI; z.ax = Math.cos(a) * 66 - Math.sin(Q.angle) * 34 * (Math.cos(Q.angle) < 0 ? -1 : 1); z.ay = Math.sin(a) * 46 + 30; } const Z = uno(z._ta || (z._ta = {}), z.x + z.ax, z.y + z.ay, clamp(1 - z.t / 0.32, 0, 1), 1.45, Q); Z.fin = clamp(1 - (z.life - z.t) / 0.55, 0, 1); Z.at = z.t - 0.32; if (Z.pump > 0.02 && !Z.fin) Z.onda = z; else Z.onda = null; }
  for (const Q of players) if (Q._rkCon && !Q.dead && t3Mio(Q)) { const st = Q._rkCon, k = rkConcertK(st), s = t - st.t0; for (const [n, d] of [['_taL', -1], ['_taR', 1]]) { const [x, y] = rkStackPos(Q, d), Z = uno(Q[n] || (Q[n] = {}), x, y, clamp(1 - s / 0.35, 0, 1), 1.4, Q); Z.fin = st.end ? 1 - k : 0; Z.at = s - 0.35; } }
}
function t3ObjPosa(I, Q, D, t, dt, o) {
  const c = Q.cae, sq = Q.at > 0 && Q.at < 0.3 ? 0.24 * Math.exp(-Q.at * 9) * Math.cos(Q.at * 34) : 0, pu = Q.pump, R = I.raiz, U = I.U; I.yaw = t3Yaw(Math.PI / 2 + 0.22); R.position.set(0, 0, 0); R.scale.set(1 + sq * 0.8 + 0.03 * pu, 1 - sq + 0.05 * pu, 1 + sq * 0.8 + 0.03 * pu); R.rotation.set(0, I.yaw + (Q.fin ? 0.06 * Math.sin(t * 60) : 0), 0);
  for (let i = 1; i < 5; i++) { const b = I.huesos['c' + i]; if (b) b.scale.setScalar(1 + 0.3 * pu * (i % 2 === (Q.bn & 1) ? 1 : 0.6)); } R.updateMatrixWorld(true); const al = D.k * (Q.k || 1); I.z = 240 * c * c; I.cabeceo = I.ladeo = I.incX = I.incZ = 0; I.fino = 1; t3Coloca(I, al * 2 + 40 + I.z * 1.3, al); const C = D.canto;
  U.uLuz.value.set(1 + 0.2 * pu, 1 + 0.1 * pu, 1 + 0.2 * pu, 1); U.uCanto.value.set(C[0], C[1], C[2], C[3] * (1 + pu)); U.uFlash.value.set(1, 0.9, 0.8, Q.fin > 0.5 ? (Q.fin - 0.5) * 1.6 : 0); U.uTinte.value.set(1, 1, 1, 0); U.uBorde.value.set(0, 0, 0); U.uCar.value = 0; U.uAl.value = 1; U.uDis.value = 0; I.gros = D.gros; I.S = null; I.pies = 12;
}
// ---------------------------------------------------------------- objetos que vuelan (cuchillo, jeringa, tarta): modelados, se fotografían una vez por giro y luego solo se copian
for (const n of ['cuchillo', 'jeringa', 'tarta']) T3_HE[n] = { m: n, f: 'libre', k: 1, canto: [1, 1, 1.2, 0.8], gros: 1.5 };
const T3_CO = new Map(), T3_CN = 32;
function t3Cosa(n, g, x, y, ang, s, al = 1) {   // `s` = unidades del juego por unidad del modelo; false si el modelo aún no ha llegado
  if (T3.no || !T3.on || !t3HeOk({ id: n })) return false; const q = ((Math.round(ang / TAU * T3_CN) % T3_CN) + T3_CN) % T3_CN, k = n + q; let c = T3_CO.get(k); if (!c) {
    let I = T3_CO.get(n); if (!I) { I = t3HeToma(n); if (!I) return false; T3_CO.set(n, I); } const U = I.U, D = T3_HE[n], C = D.canto, N = 144; I.yaw = t3Yaw(q / T3_CN * TAU); I.z = 0; I.ladeo = I.cabeceo = I.incX = I.incZ = 0; I.pf = undefined; I.gros = D.gros;
    U.uLuz.value.set(1.1, 1.1, 1.1, 1); U.uCanto.value.set(C[0], C[1], C[2], C[3]); U.uFlash.value.w = 0; U.uTinte.value.w = 0; U.uBorde.value.set(0, 0, 0); U.uCar.value = 0; U.uAl.value = 1; U.uDis.value = 0;
    c = document.createElement('canvas'); c.width = c.height = N; t3Coloca(I, 60, 24 * I.M.alto); t3Suelto(c.getContext('2d'), I, N / 2, N / 2, N, { ve: 60, px: 1.5, sinSombra: true, pie: 0.5 }); T3_CO.set(k, c); }
  const L = s * 2.5, a0 = g.globalAlpha; g.globalAlpha = a0 * al; g.imageSmoothingQuality = 'high'; g.drawImage(c, x - L / 2, y - L / 2, L, L); g.globalAlpha = a0; return true;
}
function t3CosaBala(b, x, y, a) {   // el cuchillo del Chef gira y la jeringa del Médico va recta; las dos llevan su sombra por el suelo
  const Q = b.o || P; if ((b.style !== 'knife' && b.style !== 'syringe') || !t3Mio(Q) || (Q.c.id !== 'chef' && Q.c.id !== 'medico')) return false; const G = b.r >= 8 && b.style === 'syringe', s = b.style === 'knife' ? 29 : G ? 66 : 27, n = b.style === 'knife' ? 'cuchillo' : 'jeringa', g = ctx;
  if (!t3HeOk({ id: n })) return false; g.save(); g.globalAlpha = 0.34; g.drawImage(cdSoft('8,4,20'), x - s * 0.9, y + 15 - s * 0.35, s * 1.8, s * 0.8); g.restore(); return t3Cosa(n, g, x, y, n === 'cuchillo' ? a + (b.rot || 0) : a, s);
}
Object.assign(T3_BA, {
  knife(b, x, y, a, e, t) { if ((b.o || P).c.id !== 'chef') return; e(0, 'HAZ', x - Math.cos(a) * 64, y - Math.sin(a) * 64, 60, t3o(T3_PAL.acero, { f: 0.35, s: Math.floor(t * 24), a, p: [1, 0.1, 0.1, 0], q: [0.5, 0.9, 0, 0], h: 14, op: 0.6, bajo: 0 })); },
  syringe(b, x, y, a, e, t) { if ((b.o || P).c.id !== 'medico') return; const G = b.r >= 8, s = G ? 24 : 9, at = G ? 46 : 20; if (G) { t3Luz(e, x, y, 70, '#5fe0ff', 0.6); e(1, 'GIRO:3', x, y, 26, t3o(T3_PAL.med, { s: 2, al: 0.9, p: [1, 2, 12, 0.4], q: [0.8, 0.2, 0, 0], h: 26, bajo: 0 })); } e(0, 'LLAMA:1', x - Math.cos(a) * at, y - Math.sin(a) * at, s, t3o(T3_PAL.med, { f: 0.35, s: 3, t: t * 2, a: a + Math.PI, p: [0, 0, 0, 0], q: [0, 0.8, 0, 1], h: 12, bajo: s > 12 ? 1 : 0 })); },
});
T3_FX.t3huella = (o, f, e) => { t3Polvo(e, o.x, o.y, 46, f, o.s); const M = t3Mat(); e(0, 'ROCAS:6', o.x, o.y, 44, { c1: M.c1, c2: M.c2, c3: M.c3, f, s: o.s, p: [0.7, 1.5, 5, 0.9], q: [0.25, 0.1, 0, 0], h: 40, bajo: 0 }); };   // pisada del Gólem
