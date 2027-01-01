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
  fue(o, f, e) {   // bola de fuego gorda que se abre, se oscurece por los bordes y deja lenguas y cascotes encendidos
    const u = o.t, R = o.r, G = R > 150, x = o.x, y = o.y; if (u < 0.2) t3Luz(e, x, y, R * 1.9, '#ffb060', 0.9 * (1 - u / 0.2));
    e(0, 'QUEMA', x, y, R * 0.86, { c1: '#ff9a3a', c2: '#c8481a', c3: '#1c1012', s: o.s, al: Math.min(1, u * 9) * (1 - acSuave(f, 0.55, 1)), p: [0.8 * (1 - f), 0, 0, 0] });
    t3Crater(e, x, y, R * 0.98, f, o.s, T3_PAL.boca, G ? 13 : 8); const b = clamp(u / (G ? 0.95 : 0.62), 0, 1);
    if (b < 1) e(1, G ? 'BOCA:26' : 'BOCA:14', x, y, R, { c1: '#ffdc5a', c2: '#ff7a18', c3: '#a52c1c', f: b, s: o.s, p: [0.6, G ? 0.6 : 0.45, 0.1, 0], q: [0.1, G ? 0.25 : 0.32, 0, 0.3], h: R * 1.1 });
    if (u > 0.1) { const v = clamp((u - 0.1) / (G ? 1.3 : 0.85), 0, 1); if (v < 1) e(1, G ? 'BOCA:14' : 'BOCA:7', x, y, R, { c1: '#8a6a72', c2: '#54404e', c3: '#2c2030', f: 0.12 + 0.88 * v, s: o.s + 9, p: [0.62, 0.95, 0.1, 0], q: [0.2, G ? 0.17 : 0.2, 0, 0], h: R * 1.3, op: 0.94, bajo: 0 }); }
    if (u < 0.42) e(1, 'ONDA', x, y, R * 1.03, t3o(T3_PAL.boca, { f: u / 0.42, s: o.s + 3, p: [G ? 0.34 : 0.42, 1, 2.8, 0.12], q: [1, 0, 0, 0], h: R * 0.45 }));
    if (u > 0.05 && u < 0.95) e(1, 'LLAMA:' + (G ? 16 : 7), x, y, R * 0.8, t3o(T3_PAL.llama, { f: clamp((u - 0.05) / 0.9, 0, 1), s: o.s, p: [1, 0, 0, 0], q: [0.4, G ? 0.16 : 0.21, -1, 0], h: R, bajo: 0 }));
    if (G && u < 0.5) e(1, 'PILAR', x, y, R * 0.17, t3o(T3_PAL.llama, { f, s: 5, al: t3On(u, 0, 0.05, 0.16, 0.5), p: [5.5, 1.5, 0.95, 0], h: R * 1.7, w: 1.75 }));
    if (G) { t3Polvo(e, x, y, R * 1.12, clamp((u - 0.08) / 1, 0, 1), o.s); }
    t3Cascos(e, x, y, R, clamp(u / 0.95, 0, 1), o.s, G ? 22 : 11, { c1: '#ffc060', c2: '#8a3a22', c3: '#2c1418' });
  },
  roca(o, f, e) {   // el peñasco se parte
    const u = o.t, R = o.r; t3Crater(e, o.x, o.y, R * 1.03, f, o.s, T3_PAL.gol, 9); if (u < 0.4) e(1, 'ONDA', o.x, o.y, R * 1.02, t3o(T3_PAL.gol, { f: u / 0.4, s: 4, p: [0.4, 1, 2.6, 0.15], q: [1, 0, 0, 0], h: R * 0.45 }));
    e(1, 'PICOS:9', o.x, o.y, R * 0.7, t3o(T3_PAL.pie, { f: Math.min(1, u / 0.7), s: o.s, p: [0.75, 0.6, 0, 0.1], q: [0.2, 0.7, 0, 0.5], h: R * 0.7, w: 1.4 })); t3Polvo(e, o.x, o.y, R, clamp(u / 0.8, 0, 1), o.s); t3Cascos(e, o.x, o.y, R * 1.05, clamp(u / 0.95, 0, 1), o.s, 20, T3_PAL.pie);
  },
  nata(o, f, e) {   // la tarta revienta: nata a pegotes, fresas que saltan y el charco se queda
    const u = o.t, R = o.r; if (u < 0.66) e(1, 'BOCA:20', o.x, o.y, R * 1.02, t3o(T3_PAL.crema, { f: u / 0.66, s: o.s, p: [1, 0.5, 0.05, 0], q: [0.1, 0.26, 0, 0], h: R * 0.9 })); if (u < 0.36) e(1, 'ONDA', o.x, o.y, R * 1.02, t3o(T3_PAL.crema, { f: u / 0.36, s: 2, p: [0.45, 1, 2.6, 0.2], q: [1, 0, 0, 0], h: R * 0.45 }));
    e(1, 'ROCAS:9', o.x, o.y, R * 0.95, t3o(T3_PAL.fresa, { f: clamp(u / 0.95, 0, 1), s: o.s, p: [0.85, 2, 5.2, 0.95], q: [0.1, 0.12, 0, 0], h: R })); e(1, 'ROCAS:10', o.x, o.y, R, { c1: '#ffe0a0', c2: '#e0a050', c3: '#8a5220', f: clamp(u / 0.95, 0, 1), s: o.s + 5, a: 1, p: [1, 1.5, 5.2, 0.95], q: [0.2, 0.08, 0, 0], h: R * 0.8, bajo: 0 });
  },
  med(o, f, e) {   // la jeringa gorda: medicina que salta y cristales
    const u = o.t, R = o.r; if (u < 0.2) t3Luz(e, o.x, o.y, R * 1.6, '#8ae6ff', 0.8 * (1 - u / 0.2)); if (u < 0.66) e(1, 'BOCA:18', o.x, o.y, R, t3o(T3_PAL.med, { f: u / 0.66, s: o.s, p: [1, 0.7, 0.05, 0], q: [0.1, 0.27, 0, 0.3], h: R })); if (u < 0.4) e(1, 'ONDA', o.x, o.y, R * 1.03, t3o(T3_PAL.med, { f: u / 0.4, s: 2, p: [0.5, 1, 2.6, 0.2], q: [1, 0, 0, 0], h: R * 0.5 }));
    e(1, 'PICOS:9', o.x, o.y, R * 0.6, t3o(T3_PAL.med, { f: Math.min(1, u / 0.5), s: o.s, p: [1, 0.6, 0.2, 0.1], q: [0.13, 1, 0, 0.45], h: R * 0.7, w: 1.4, bajo: 0 })); e(1, 'ROCAS:16', o.x, o.y, R, t3o(T3_PAL.med, { f: clamp(u / 0.95, 0, 1), s: o.s, p: [0.9, 1.9, 5.2, 0.95], q: [0.1, 0.07, 0, 0], h: R }));
  },
};
T3_FX.t3boom = (o, f, e, t) => (T3_EX[o.m] || T3_EX.fue)(o, f, e, t);
const T3_MATE = { golem: 'roca', chef: 'nata', medico: 'med' };
function t3Boom(x, y, r, color) {   // lo llama explosionAt: true = la explosión va en 3D
  if (!t3Mio(P) || color === EF_BFG || color === EF_PULSO) return false; const m = P.c.id === 'chef' && color !== EF_NATA ? 'fue' : T3_MATE[P.c.id] || 'fue'; if (P.c.id === 'golem' && r > 200) return true;
  rfx({ k: 't3boom', x, y, r, m, s: Math.floor(Math.random() * 90), life: r > 150 ? 1.7 : 1.1 }); return true;
}

// ================================================================ Escopetera
const T3_FO = [[0, 1], [0.34, 0.74], [-0.34, 0.74], [0.8, 0.5], [-0.8, 0.5]], t3Fogata = (e, x, y, a, r, f, s, P) => { const v = 0.16 + 0.84 * f; for (const [d, k] of T3_FO) e(1, 'LLAMA:1', x + Math.cos(a + d) * r * 0.36 * k, y + Math.sin(a + d) * r * 0.36 * k, r * 0.34 * k, t3o(P, { f: v, s: s + d * 9, a: a + d * (0.8 + 0.3 * f), t: s + f * 2, p: [0, 0, 0, 0], q: [0, 1.25 - 0.3 * Math.abs(d), 0, 1], h: 10, bajo: k < 0.6 ? 0 : 1 })); e(1, 'BOCA:1', x, y, r * 0.24, t3o(P, { f: v, s, p: [0, 0, 0, 0], q: [0, 1, 0, 0.9], h: 8, bajo: 0 })); };
// llamarada: bolas de fuego que corren en abanico con lenguas por delante y humo que se queda detrás
function t3Llamarada(e, x, y, a, R, f, s) { if (f >= 1) return; x += Math.cos(a) * 26; y += Math.sin(a) * 26; R -= 26; e(1, 'BOCA:15', x, y, R, { c1: '#ffdc5a', c2: '#ff7a18', c3: '#b5301a', f, s, a, p: [1, 0.05, 0.05, 0], q: [0.02, 0.13, 0.85, 0.3], h: 80 }); for (let i = 0; i < 5; i++) { const d = (i - 2) * 0.2, k = 1 - Math.abs(i - 2) * 0.12, v = acSuave(f, 0, 0.5); e(1, 'LLAMA:1', x + Math.cos(a + d) * R * 0.52 * v * k, y + Math.sin(a + d) * R * 0.52 * v * k, R * 0.15, t3o(T3_PAL.llama, { f: 0.12 + 0.86 * f, s: s + i * 3, a: a + d, t: s + f * 3, p: [0, 0, 0, 0], q: [0, 1.2, 0, 1], h: 20, bajo: i & 1 ? 0 : 1 })); } if (f > 0.25) e(1, 'BOCA:8', x, y, R, { c1: '#8a6a72', c2: '#5c4652', c3: '#32242f', f, s: s + 4, a, p: [0.8, 0.25, 0.1, 0], q: [0.1, 0.1, 0.9, 0], h: 90, op: 0.9, bajo: 0 }); }
T3_HE.escopetera.fx = (S, e, t) => {
  const { Q } = S, u = S.u, dr = Q.permDragon || (Q.ultBuff && Q.ultBuff.id === 'dragon'), B = t3Salida(Q); if (!B) return; const x = B.x, y = B.y, a = Q.angle || 0, n = (S.F.n || 0) % 30;
  const cu = S.gs ? S.gs('culata') : -1; if (cu >= 0 && cu < 0.24) t3Fogata(e, x, y, a, 110, cu / 0.24, n, T3_PAL.llama); else if (u >= 0 && u < 0.16 && !dr) { t3Fogata(e, x, y, a, 74, u / 0.16, n, T3_PAL.llama); t3Luz(e, x, y, 120, '#ffb050', 0.6 * (1 - u / 0.16)); }
  if (u > 0.06 && u < 0.5 && !dr) e(1, 'BOCA:4', x + Math.cos(a) * 20, y + Math.sin(a) * 20, 30, { c1: '#ffffff', c2: '#dcd3cc', c3: '#9a8f92', f: (u - 0.06) / 0.44, s: n, a, p: [1, 0.9, 0.2, 0], q: [0.1, 0.34, 1, 0], h: 36, op: 0.7, bajo: 0 });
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
  if (u >= 0 && u < 0.2) { const f = u / 0.2; e(1, 'BOCA:5', B.x, B.y, 30, t3o(T3_PAL.arc, { f, s: 3, a, p: [1, 0.1, 0.1, 0], q: [0, 0.36, 1.6, 0.6], h: 20 })); t3Luz(e, B.x, B.y, 90, '#8f9cff', 0.7 * (1 - f)); }
  if (g >= 0 && g < 0.3) e(1, 'GIRO:4', B.x, B.y, 40, t3o(T3_PAL.rayo, { s: 1, al: acSuave(g, 0, 0.15), p: [1 - g * 2.4, 5, 16, 0.3], q: [0.2, 0.3, 0, 0], h: 30 }));
  if (gF >= 0 && gF < 0.3) e(1, 'LLAMA:5', B.x, B.y - 4, 8 + 60 * gF, t3o(T3_PAL.fue, { f: 0.4, s: 1, p: [0.5, 0.5, 0, 2.4], q: [0.2, 0.6, 0, 0], h: 40 }));
  if (gM >= 0 && gM < 1) { const k = Math.sin(Math.PI * clamp(gM * 1.1, 0, 1)); e(0, 'SELLO', Q.x, Q.y + 4, 76, t3o(T3_PAL.fue, { f: Math.min(0.6, gM), s: 1, t, al: k, p: [1.6, 12, 5, 0], op: k })); e(1, 'GIRO:5', Q.x, Q.y, 62, t3o(T3_PAL.fue, { s: 3, al: 0.4 + 0.6 * k, p: [1, 3, 9, 1.7], q: [0.3, 0.26, 0, 0], h: 110 })); e(1, 'LLAMA:4', B.x, B.y - 6, 26, t3o(T3_PAL.boca, { f: 0.4, s: 2, p: [0.5, 0.5, 0, 2.6], q: [0.2, 0.6, 0, 0], h: 40, op: k })); }
};
T3_FX.sellomago = (o, f, e, t) => { const k = t3On(f, 0, 0.1, 0.6, 1); e(0, 'SELLO', o.x, o.y, o.r, t3o(T3_PAL.fue, { f: Math.min(0.6, f), s: 3, t, al: k, p: [1.2, 14, 5, 0], op: k })); };
T3_FX.t3rayo = (o, f, e, t) => {   // rayo de la tormenta: cae gordo, clava púas de luz y deja el suelo rajado
  const u = o.t, R = o.r; if (u < 0.18) { t3Luz(e, o.x, o.y, R * 1.7, '#9fdcff', 0.9 * (1 - u / 0.18)); } if (u < 0.26) { const q = u / 0.26, h = 460; e(1, 'RAYO:2', o.x, o.y, 100, t3o(T3_PAL.rayo, { f: q * 0.9, s: o.s, a: o.s, t: t, p: [0.4, 8, 0.3, 0.13], q: [0.02, h / 100, 0, 0], h: h * 1.1, w: 1.6 })); }
  if (u < 0.34) e(1, 'ONDA', o.x, o.y, R, t3o(T3_PAL.rayo, { f: u / 0.34, s: o.s, p: [0.34, 1, 2.6, 0.1], q: [1, 0, 0, 0], h: R * 0.4 })); e(1, 'PICOS:7', o.x, o.y, R * 0.42, t3o({ c1: '#dff4ff', c2: '#4aa8ff', c3: '#1c2fb0' }, { f: Math.min(1, u / 0.36), s: o.s, p: [0.9, 0.9, 0.1, 0.05], q: [0.13, 0.6, 0, 0.35], h: R * 0.6, w: 1.4, bajo: 0 }));
  t3Crater(e, o.x, o.y, R * 0.8, f, o.s, T3_PAL.rayo, 7); t3Cascos(e, o.x, o.y, R * 0.9, f, o.s, 7);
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
T3_FX.gpabolla = (o, f, e) => { const r = o.r * 1.25; e(1, 'PICOS:9', o.x, o.y - 10, r, t3o(T3_PAL.boca, { f: Math.min(1, f * 1.1), s: o.s, p: [0.1, 8, 0, 0], q: [0.18, 1, 0, 0.35], h: 20 })); e(1, 'BOCA:6', o.x, o.y - 8, r * 0.9, t3o(T3_PAL.cob, { f, s: o.s, a: o.a, p: [1, 0.3, 0.3, 0], q: [0, 0.34, 2, 0.8], h: 30 })); e(1, 'ONDA', o.x, o.y, r * 1.1, t3o(T3_PAL.cob, { f, s: o.s, p: [0.4, 1, 2.6, 0.2], h: 24 })); if (!o.m) t3Chispas(e, o.x, o.y, r * 1.8, f, o.s, T3_PAL.boca, 9, o.a, 1.8); };
T3_FX.cfsplat = (o, f, e, t) => e(0, 'CHARCO', o.x, o.y, o.r, t3o(T3_PAL.crema, { s: o.x, al: Math.min(1.04, 0.3 + o.t * 5) * (1 - 0.5 * acSuave(f, 0.8, 1)), p: [0.15, 0.8, 1, 1 - acSuave(f, 0.85, 1)], q: [1, 0, 0, 0] }));
T3_FX.t3mesa = (o, f, e, t) => {   // ¡a la mesa!: el mantel cae de golpe, el aire dulce se abre y el olor sube en remolino
  const u = o.t, R = o.r; if (u < 0.3) t3Luz(e, o.x, o.y, R * 2, '#ffd890', 0.5 * (1 - u / 0.3)); e(1, 'ONDA', o.x, o.y, R * 1.05, t3o(T3_PAL.cob, { f: Math.min(1, u / 0.5), s: 5, p: [0.5, 1, 2.6, 0.2], q: [1, 0, 0, 0], h: R * 0.55 })); e(1, 'GIRO:5', o.x, o.y, R * 0.8, t3o(T3_PAL.cob, { s: 2, al: 1 - acSuave(f, 0.3, 0.9), p: [0.9, 3, 7, 1.4], q: [0.35, 0.22, 0, 0], h: R * 1.3 })); e(1, 'BOCA:14', o.x, o.y, R * 1.15, { c1: '#fff2d0', c2: '#ffd489', c3: '#d98a3a', f: clamp(u / 0.8, 0, 1), s: 4, p: [1, 0.25, 0, 0], q: [0.75, 0.11, 0, 0], h: R * 0.4 }); e(1, 'ROCAS:16', o.x, o.y, R * 1.2, { c1: '#ff6a5a', c2: '#e0303a', c3: '#7a1024', f: clamp(u / 0.95, 0, 1), s: 9, t, p: [1, 2.6, 5, 0.95], q: [0.2, 0.05, 0, 0], h: R, bajo: 0 }); t3Chispas(e, o.x, o.y, R * 1.2, clamp(u / 0.95, 0, 1), 3, T3_PAL.boca, 16);
};
// ================================================================ Gólem
T3_FX.gowhoosh = (o, f, e) => {   // manotazo de piedra: barrido turquesa, suelo que se raja y losas que saltan
  const s = o.sw < 0 ? -1 : 1, R = 84, [x, y] = [o.x + Math.cos(o.a) * 8, o.y + Math.sin(o.a) * 8], [X, Y] = [o.x + Math.cos(o.a) * 62, o.y + Math.sin(o.a) * 62]; for (let i = 0; i < 2; i++) e(1, 'TAJO', x, y, R - i * 20, t3o(i ? T3_PAL.pie : T3_PAL.gol, { f: clamp(f * 1.1 - i * 0.05, 0.02, 1), s: i * 9, a: o.a, p: [-0.95 * s, 0.95 * s, 0.42, 0.3], h: 40, pr: 3.2 }));
  e(1, 'ONDA', X, Y, 46, t3o(T3_PAL.gol, { f, s: 2, p: [0.5, 1, 2.6, 0.2], h: 30 })); t3Cascos(e, X, Y, 60, f * 0.8, 4, 7);
};
T3_FX.hkstar = (o, f, e) => { const a = o.a || 0, r = 26 * (o.s || o.z || 1); e(1, 'BOCA:6', o.x, o.y - 6, Math.min(80, r), t3o(T3_PAL.gol, { f, s: o.x, a, p: [1, 0.35, 0.3, 0], q: [0, 0.34, 0, 0.7], h: 34 })); };
T3_FX.gopillar = (o, f, e) => e(1, 'PICOS:5', o.x, o.y, o.s * 1.45, t3o(T3_PAL.pie, { f, s: o.seed * 9, a: o.a, p: [1.5, 0.28, 0, 0.1], q: [0.42, 0.9, 0, 0.68], h: o.s * 2, w: 1.35 }));
T3_FX.t3pisa = (o, f, e) => { t3Polvo(e, o.x, o.y, 46, f, o.s); const M = t3Mat(); e(0, 'ROCAS:6', o.x, o.y, 44, { c1: M.c1, c2: M.c2, c3: M.c3, f, s: o.s, p: [0.7, 1.5, 5, 0.9], q: [0.25, 0.1, 0, 0], h: 40, bajo: 0 }); };   // pisada del Gólem
