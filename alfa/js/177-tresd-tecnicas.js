'use strict';
// =============================================================== Técnicas de los personajes esculpidos, con las piezas de 175-tresd-fx.js. Prefijo: t3
// T3_FX[k] = efecto suelto (rfx/kfx `k`); T3_HE[id].fx = lo que dura mientras el personaje hace algo. El radio de cada pieza es el alcance real del golpe.
// Cada técnica va en tres tiempos: coger impulso, impacto (lo más claro y grande, muy corto) y deshacerse.
const T3_PAL = { trueno: { c1: '#ffffff', c2: '#ffdc6a', c3: '#d07a10' }, som: { c1: '#efe8ff', c2: '#7d4dff', c3: '#0d0620' }, som2: { c1: '#8d6bff', c2: '#2a1560', c3: '#07030f' }, oro: { c1: '#fff8d8', c2: '#ffb52e', c3: '#c43a16' }, jade: { c1: '#ffffff', c2: '#5dffd2', c3: '#0b8f96' }, fue: { c1: '#ffd060', c2: '#ff7a18', c3: '#5a2030' }, nub: { c1: '#ffffff', c2: '#f2e2bd', c3: '#b08a54' } };
const T3_MT = { tierra: { c1: '#c9a676', c2: '#8a6a46', c3: '#3c2a1c' }, tabla: { c1: '#d9a86a', c2: '#99683a', c3: '#46291a' }, chapa: { c1: '#d4dde8', c2: '#8593a6', c3: '#39424f' }, losas: { c1: '#e0d7c2', c2: '#a0957f', c3: '#4b4338' } };
const t3Mat = () => T3_MT[typeof EF_FIRME !== 'undefined' && EF_FIRME[curBiome] || 'losas'] || T3_MT.losas, t3U = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const t3o = (p, o) => Object.assign({}, p, o);
// piezas compuestas que usan varios: polvareda, cráter y chispas
function t3Polvo(e, x, y, r, f, s, M = t3Mat()) { if (f >= 1) return; e(0, 'ONDA', x, y, r * 1.06, { c1: '#f4e8d2', c2: M.c1, c3: M.c2, f, s, p: [0.1, 1, 1.7, 0.45], q: [1.6, 0, 0, 0], h: r * 0.14, op: 0.75 * (1 - f) ** 1.4, bajo: 0 }); }
// el choque de una ulti: púas de luz que salen del centro y se recogen en 0,3 s. Va en capa 0 si tiene que quedar detrás del héroe
function t3Fogonazo(e, x, y, R, u, s, Pa, capa = 1, k = 1) { if (u < 0.3) e(capa, 'PICOS:13', x, y, R * 0.34, { c1: Pa.c1, c2: Pa.c2, c3: Pa.c3, f: 0.3 + 0.7 * u / 0.3, s: s + 1, a: 0.3, p: [0.9 * k, 2.1, 0.2, 0.05], q: [0.2, 1, 0, 0.35], h: R * 0.6, w: 3, px: 420 }); }
function t3Crater(e, x, y, r, f, s, luz, n = 9) { e(0, 'GRIETA', x, y, r, t3o(luz, { f, s, p: [n, 1, 0, 0] })); }
function t3Cascos(e, x, y, r, f, s, n = 14, M = t3Mat()) { e(1, 'ROCAS:' + n, x, y, r, t3o(M, { f, s, p: [0.75, 1.7, 5.2, 0.95], q: [0.32, Math.min(0.07, 7 / r), 0, 0], h: r * 0.8 })); }
// ================================================================ Maestro de las Sombras
T3_FX.umgri = (o, f, e, t) => {   // la grieta corre desde la mano hasta donde brotan las garras
  const dx = o.x1 - o.x, dy = o.y1 - o.y, d = Math.hypot(dx, dy) || 1, v = 0.04 + d / 1250, L = o.life; e(0, 'SURCO', (o.x + o.x1) / 2, (o.y + o.y1) / 2, d / 2 + 4, t3o(T3_PAL.som, { f, s: o.s, a: Math.atan2(dy, dx), p: [Math.min(0.2, 15 / d), L / v, 0.3, 3 + d / 26], q: [1.1, 0, 0, 0] }));
  if (o.t < v * 1.3) { const u = clamp(o.t / v, 0, 1), x = o.x + dx * u, y = o.y + dy * u; e(1, 'PICOS:5', x, y, 20, t3o(T3_PAL.som, { f: 0.3, s: o.s, a: u * 9, p: [1.1, 0.35, 0, 0], q: [0.3, 1, 0, 0], h: 30 })); }
};
T3_FX.umbrota = (o, f, e, t) => {   // zarpazo de sombra
  const w = o.w || 0; if (o.t < w) return; const u = clamp((o.t - w) / (o.life - w), 0, 1), r = Math.min(o.r, 60) + 17;
  e(0, 'CHARCO', o.x, o.y, r * 1.15, t3o(T3_PAL.som2, { f: u, s: o.s, al: t3On(u, 0, 0.12, 0.6, 1), p: [2, 1, 1, 0.95] })); const z = (o.t - w) / 0.26; if (z < 1) { const b = o.a + (Math.round(o.s) & 1 ? 0.75 : -0.75), R = 88; for (let i = -1; i < 2; i++) e(1, 'TAJO', o.x - Math.cos(b) * (R - 9 - i * 13), o.y - 14 - Math.sin(b) * (R - 9 - i * 13), R, t3o(T3_PAL.som, { f: clamp(z * 1.1 - (i + 1) * 0.06, 0.02, 1), s: i * 3 + o.s, a: b, p: [-0.52, 0.52, 0.16, 0.05], h: 10, pr: 3 })); if (z < 0.8) t3Chispas(e, o.x, o.y - 12, r * 1.6, z / 0.8, o.s, T3_PAL.som, 6, b + 1.57, 2); }   // tres cortes paralelos que duran un parpadeo sobre un charco de sombra: con púas alrededor parecía un calamar
};
T3_FX.umfrag = (o, f, e, t) => {   // la sombra del caído vuela hasta él, con la cola deshaciéndose
  const Q = o.q; if (!Q) return; const hx = Q.x - o.x, hy = Q.y - o.y, d = Math.hypot(hx, hy) || 1, cu = (o.s % 2 ? 1 : -1) * Math.min(56, d * 0.34), u = acSuave(f, 0.06, 0.95);
  for (let i = 5; i >= 0; i--) { const v = clamp(u - i * 0.045, 0, 1), b = t3Si(Math.PI * v); e(1, 'LLAMA:1', o.x + hx * v - hy / d * b * cu, o.y + hy * v + hx / d * b * cu - 26 * b, 17 - i * 2, t3o(i ? T3_PAL.som2 : { c1: '#ffffff', c2: '#a483ff', c3: '#2a1270' }, { f: 0.3, s: o.s + i, p: [0, 0, 0.4, 0], q: [0, 0.85, 0, 0], h: 40 })); }
  if (f < 0.55) e(0, 'ONDA', o.x, o.y, 44, t3o(T3_PAL.som, { f: f / 0.55, s: o.s, p: [0.5, 1, 2.2, 0.3], h: 24, bajo: 0 })); if (f > 0.86) e(1, 'ONDA', Q.x, Q.y, 46, t3o(T3_PAL.som, { f: 1 - (1 - f) / 0.14 * 0.7, p: [0.8, 0.6, 2, 0.4], h: 40 }));
};
T3_FX.umcae = (o, f, e, t) => {   // brota del suelo entre una corona de tinta; las púas marcan justo hasta donde llega el golpe
  const u = o.t, x = o.x, y = o.y, R = o.r; e(0, 'CHARCO', x, y, R * 0.98, t3o(T3_PAL.som2, { f, s: o.s, al: t3On(f, 0, 0.1, 0.45, 1), p: [2, 1, 1, 0.95] })); t3Tinta(x, y - 4, R * 1.06, u, o.s, 0.5, 0); e(0, 'LUZ', x, y - 26, 84, { c1: '#e6dcff', c2: '#9a7cff', c3: '#9a7cff', al: 0.75 * t3On(u, 0, 0.05, 0.25, 0.55), p: [1.3, 0, 0, 0], px: 120 });   // halo claro a su espalda: su silueta se separa de la tinta
  e(0, 'PICOS:13', x, y, R * 0.95, t3o(T3_PAL.som, { f: Math.min(1, u / 0.52), s: o.s, a: o.s, p: [0.42, 0.75, 0.18, 0.2], q: [0.09, 0.9, 0, 0.5], h: R * 0.6, w: 1.3, bajo: 0 }));
  e(1, 'ROCAS:12', x, y, R, t3o({ c1: '#8a62ff', c2: '#3c1f9a', c3: '#120a2a' }, { f: clamp(u / 0.7, 0, 1), s: o.s, p: [0.8, 1.9, 5.2, 0.95], q: [0.2, 0.06, 0, 0], h: R }));
};
// salpicadura de tinta negra con filo violeta (la misma pieza de la nata, teñida)
function t3Tinta(x, y, R, u, s, D = 0.5, capa = 1) { if (u >= D) return; const a = 1 - (1 - clamp(u / 0.16, 0, 1)) ** 3, al = a * (1 - acSuave(u, 0.2, D) * 0.97); t3Pieza(capa, 'salpica', x, y + 3, R * (0.36 + 0.37 * a) * (1 - acSuave(u, D * 0.8, D)), { yaw: s, sin: 1, tinte: [0.04, 0.018, 0.12, 0.96], canto: [0.9, 0.5, 2.3, 1.1], hu: I => { const b = I.huesos.raiz; if (b) { b.scale.set(1, 0.06 + 0.95 * al, 1); b.updateMatrixWorld(true); } } }); }
T3_FX.umvia = (o, f, e, t) => {   // donde estaba se hunde en su charco y una sola sombra corre hasta donde sale
  const dx = o.x - o.x0, dy = o.y - o.y0, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx), u = clamp(o.t / 0.1, 0, 1); e(0, 'SURCO', o.x0 + dx / 2, o.y0 + dy / 2, d / 2, t3o(T3_PAL.som, { f, s: d, a, p: [Math.min(0.26, 30 / d), 4, 0.3, 4], q: [0.5, 0, 0, 0] })); e(0, 'CHARCO', o.x0, o.y0, 50 * (1 - 0.8 * acSuave(f, 0.3, 1)), t3o(T3_PAL.som2, { f, s: 3, al: 1, p: [5, 1, 1, 0.95] }));
  t3Tinta(o.x0, o.y0, 44, o.t, 2, 0.34); if (u < 1) for (let i = 0; i < 3; i++) { const v = Math.max(0, u - i * 0.16); e(1, 'LLAMA:1', o.x0 + dx * v, o.y0 + dy * v, 26 - i * 5, t3o(T3_PAL.som2, { f: 0.3, s: i, a, p: [0, 0, 0, 0], q: [0, 1.2, 0, 1], h: 20 })); }
};
T3_FX.umtoca = (o, f, e, t) => {   // pone la palma en el suelo: se raja todo el círculo y sube la noche
  const R = o.r, u = o.t; t3Crater(e, o.x, o.y, R * 1.05, f, 7, T3_PAL.som, 15); e(1, 'ONDA', o.x, o.y, R * 1.06, t3o(T3_PAL.som, { f: Math.min(1, u / 0.6), s: 5, p: [0.55, 1, 2.4, 0.1], q: [1, 0, 0, 0], h: R * 0.55 }));
  e(1, 'PICOS:20', o.x, o.y, R, t3o(T3_PAL.som, { f: Math.min(1, u / 0.85), s: 9, p: [0.5, 0.42, 0.25, 0.1], q: [0.075, 0.9, 0, 0.45], h: R * 0.6, w: 1.25 })); e(1, 'PILAR', o.x, o.y, 42, t3o(T3_PAL.som, { f, s: 2, al: t3On(u, 0, 0.06, 0.2, 0.6), p: [5, 1.5, 0.85, 0], h: 260, w: 1.75 })); e(0, 'LLAMA:12', o.x, o.y, R, t3o(T3_PAL.som2, { f: Math.min(1, u / 0.8), s: 3, p: [0.9, 0.12, 0, 0], q: [0.4, 0.11, 0, 0], h: R * 0.6, bajo: 0 }));
};
T3_FX.umpua = (o, f, e, t) => { e(0, 'PICOS:5', o.x, o.y, o.r * 1.15, t3o(T3_PAL.som, { f: Math.min(1, f * 1.2), s: o.s, a: o.s, p: [1.1, 0.75, 0.1, 0.05], q: [0.17, 0.9, 0, 0.35], h: o.r * 1.6, w: 1.5 })); t3Toque(e, o.x, o.y - 10, undefined, o.r * 0.62, clamp(f * 1.5, 0, 1), o.s, T3_PAL.som, 5, 5); };   // púas cortas a su espalda y la estrella violeta: enteras y por delante parecían tentáculos
T3_FX.umcierra = (o, f, e, t) => {   // la noche se cierra de golpe sobre el centro y revienta
  const k = 1 - acSuave(f, 0, 0.3); if (f < 0.32) { e(0, 'CHARCO', o.x, o.y, o.r * (0.12 + 0.9 * k), t3o(T3_PAL.som, { s: 3, p: [9, 1, 1, 0.95], q: [0.3, 0, 0, 0] })); e(1, 'GIRO:6', o.x, o.y, o.r * (0.15 + 0.9 * k), t3o(T3_PAL.som, { s: 1, p: [1, 4, 14, 0.5], q: [0.5, 0.2, 0, 0], h: 90 })); return; }
  const u = (f - 0.32) / 0.68; e(1, 'ONDA', o.x, o.y, o.r * 1.02, t3o(T3_PAL.som, { f: u, s: 4, p: [0.55, 1, 2.8, 0.05], q: [1, 0, 0, 0], h: o.r * 0.5 })); e(1, 'PICOS:14', o.x, o.y, o.r * 0.55, t3o(T3_PAL.som, { f: u, s: 6, p: [1.1, 0.5, 0, 0.1], q: [0.13, 1, 0, 0.35], h: o.r * 0.8, w: 1.4 })); t3Crater(e, o.x, o.y, o.r, u, 3, T3_PAL.som, 13);
};
T3_FX.umorden = (o, f, e, t) => {   // abre las manos y su sombra se desgarra hacia cada sitio donde va a salir un espectro: es una llamada, no un tajo
  const n = o.n || 1, v = acSuave(f, 0, 0.42), al = 1 - acSuave(f, 0.55, 1); for (let i = 0; i < n; i++) { const a = o.a + (i - (n - 1) / 2) * 1.1, L = UM_LLAMA * v, x = o.x + Math.cos(a) * L / 2, y = o.y + Math.sin(a) * L / 2; e(0, 'SURCO', x, y, L / 2 + 10, t3o(T3_PAL.som, { f: 0.2 + 0.5 * f, s: i * 5 + 2, a, p: [0.24, 0.7, 0, 0], q: [0.5, 0, 0, 0], op: al, bajo: 0 })); e(1, 'LLAMA:3', o.x + Math.cos(a) * L, o.y + Math.sin(a) * L, 26, t3o(T3_PAL.som, { f: 0.2 + 0.6 * f, s: i, t: t * 2, a, p: [0.6, 0.5, 0.1, 1.8], q: [0.1, 0.4, 0, 0], h: 40, op: al })); }
  e(0, 'ONDA', o.x, o.y + 4, 46, t3o(T3_PAL.som, { f, s: 1, p: [0.16, 1, 2.2, 0.2], h: 16 }));
};
T3_FX.gpgasta = (o, f, e, t) => {   // cada sombra guardada salta de su cuerpo al charco
  const u = acSuave(f, 0, 1), b = Math.sin(Math.PI * u), dx = o.x1 - o.x, dy = o.y1 - o.y, d = Math.hypot(dx, dy) || 1, c = (o.s - 1) * 22 * b; e(1, 'LLAMA:1', o.x + dx * u - dy / d * c, o.y + dy * u + dx / d * c, 9, t3o(T3_PAL.som, { f: 0.35, s: o.s * 9 + o.x % 7, t: t * 2, a: Math.atan2(dy, dx) + Math.PI, p: [0, 0, 0, 0], q: [0, 1.2, 0, 1], h: 24 + 44 * b, op: Math.min(1, (1 - f) * 6) }));
};
T3_HE.umbrarca.fx = (S, e, t) => {
  const { Q, o } = S; const u = o.esp ? Q.u : t - (Q.umA || -9), s = o.esp ? (Q.nk & 1 ? 1 : -1) : Q.umAs || 1, k = o.esp ? 0.72 : 1;
  if (u >= 0 && u < 0.32) for (let i = 0; i < 3; i++) e(1, 'TAJO', Q.x + Math.cos(Q.angle) * 8, Q.y + Math.sin(Q.angle) * 8, (74 - i * 15) * k, t3o(o.esp ? { c1: '#ffffff', c2: '#a58bff', c3: '#3a1aa0' } : T3_PAL.som, { f: clamp((u - i * 0.012) / 0.3, 0.02, 1), s: i * 5 + s, a: Q.angle, p: [-1.25 * s, 1.15 * s, 0.26, 0.42], h: 40, pr: 2.6 }));
  if (o.esp) return; if (S.mue > 0.3) e(0, 'LLAMA:6', Q.x - Math.cos(S.I.dir || 0) * 14, Q.y - Math.sin(S.I.dir || 0) * 14 + 4, 26, t3o(T3_PAL.som2, { f: 0.4, s: 1, p: [0.9, 0.1, 0, 1.9], q: [0.2, 0.34, 0, 0], h: 40, op: 0.9, bajo: 0 }));
  if (Q.umQ > 0) { const fi = 1 - acSuave(Q.umQ, 0, 0.5), R = umRadio(Q) * (1 - 0.86 * fi * fi), d = t - Q.umQ0;
    e(0, 'CHARCO', Q.x, Q.y, R * 1.05, t3o({ c1: '#b69bff', c2: '#3c1f9a', c3: '#080412' }, { s: 3, al: 1.06, p: [0.7 + 5 * fi, 0.95, 1, 0.9], q: [0.22, 0, 0, 0], px: 720 })); const n = OPT.fx === 'bajo' ? 1 : 2; for (let i = 0; i < n; i++) { const c = d / 1.7 + i * 0.5, f = c % 1; if (d > 0.5 + i * 0.4 && !fi) e(1, 'PICOS:9', Q.x, Q.y, R * (0.97 - i * 0.05), t3o(T3_PAL.som, { f, s: Math.floor(c) * 7 + i, a: Math.floor(c) * 1.7 + i, p: [0.3, 0.5, 0.2, 0.3], q: [0.055, 0.9, 0, 0.45], h: R * 0.35, w: 1.2 })); }
    e(1, 'GIRO:4', Q.x, Q.y, R, t3o(T3_PAL.som2, { s: 2, al: 0.62 * (1 - fi), p: [0.92, 2.6, 1.3, 0.16], q: [1.03, 0.13, 0, 0], h: 50, bajo: 0 }));  }
};
// ================================================================ Rey de las Bestias
T3_HE.reybestias.fx = (S, e, t) => {   // el barrido arde por donde pasa la punta; el tercero es una estocada que revienta al final
  const { Q, o } = S, u = S.ur, so = S.gs('sopla'); if (so >= 0.05 && so < 0.3 && !o.esp) { const h = t3HePunto(Q, 'handr'); if (h) t3Mechon(e, h.x, h.y + 8, 5 + 4 * so / 0.3, 6, t, 9, acSuave(so, 0.05, 0.1), 40); }   // el mechón que se ha arrancado
  if (!S.tip || u === undefined || u > 0.5) return; const a = Q.angle, R = RB_R.v1 * (Q.reachMult || 1) * (o.esp ? 0.62 : 1), P0 = o.esp ? { c1: '#ffffff', c2: '#ffd84a', c3: '#e08a10' } : T3_PAL.oro;
  if (S.ap < 3) { const s = S.ap === 2 ? -1 : 1, f = (u - 0.035) / 0.34; if (f > 0 && f < 1) { e(1, 'TAJO', Q.x, Q.y, R, t3o(P0, { f, s: S.ap, a, p: [-1.25 * s, 1.3 * s, 0.34, 0.26], h: 36, pr: 3.6 })); e(0, 'TAJO', Q.x, Q.y, R * 0.97, t3o(t3Mat(), { f: clamp(f * 0.9, 0, 1), s: 4, a, p: [-1.1 * s, 1.2 * s, 0.16, 0.02], op: 0.55, pr: 3.6, bajo: 0 })); } return; }
  const f = (u - 0.04) / 0.36, L = S.vr || RB_R.v3; if (f > 0 && f < 1) { if (f < 0.55) { const X = Q.x + Math.cos(a) * L, Y = Q.y + Math.sin(a) * L + 12 * Math.abs(Math.cos(a)), w = a, q = L * 0.36 * (1 - f); e(0, 'ASTRO', X - Math.cos(w) * q * 0.9, Y - Math.sin(w) * q * 0.9, q, t3o(P0, { f: 0.3, s: 1, t, a: w, p: [1, 0.3, 0, 0], q: [0, 0, 0, 0], h: 20, op: 1 - f / 0.55 })); } const x = Q.x + Math.cos(a) * L, y = Q.y + Math.sin(a) * L; if (!o.esp) { e(1, 'ONDA', x, y, 48, t3o(P0, { f, s: 2, p: [0.7, 1, 2.2, 0.15], h: 40 })); t3Crater(e, x, y, 52, f, 4, P0, 7); t3Cascos(e, x, y, 50, f, 3, 9); } }
};
T3_FX.rbtoque = (o, f, e, t) => t3Toque(e, o.x, o.y - 8, o.a, o.g ? 36 : 23, f, o.x, o.z ? T3_PAL.fue : T3_PAL.oro, o.g ? 12 : 7, o.g ? 9 : 6);
T3_FX.rbzarpa = (o, f, e, t) => { const Q = o.q || o, s = o.s || 1; for (let i = 0; i < 3; i++) e(1, 'TAJO', Q.x, Q.y, o.r - i * 16, t3o({ c1: '#ffffff', c2: '#ff9a2c', c3: '#d6283a' }, { f: clamp(f * 1.05 - i * 0.03, 0.02, 1), s: i * 3 + s, a: o.a, p: [1.15 * s, -1.0 * s, 0.3, 0.3], h: 30, pr: 3.2 })); };
T3_FX.rbsismo = (o, f, e, t) => {   // los nudillos hunden el suelo: cráter, bloques que se levantan hasta el borde del golpe y polvareda
  const u = o.t, M = t3Mat(); t3Crater(e, o.x, o.y, o.r, f, o.s, { c1: '#ffe9a0', c2: '#ff9a2c', c3: M.c3 }, 11); e(1, 'PICOS:13', o.x, o.y, o.r * 0.84, t3o(M, { f: Math.min(1, u / 0.95), s: o.s, a: o.s, p: [0.36, 0.5, 0, 0.1], q: [0.15, 0, 0, 0.6], h: o.r * 0.4, w: 1.3 }));
  if (u < 0.45) e(1, 'ONDA', o.x, o.y, o.r * 1.02, t3o(T3_PAL.oro, { f: u / 0.45, s: o.s, p: [0.42, 1, 2.8, 0.1], q: [1, 0, 0, 0], h: o.r * 0.4 })); t3Polvo(e, o.x, o.y, o.r * 0.95, u / 0.8, o.s, M); if (u < 1) t3Cascos(e, o.x, o.y, o.r * 0.9, u, o.s, 18, M);
};
T3_FX.rbpisa = (o, f, e, t) => { if (o.s === 2) { t3Crater(e, o.x, o.y, o.r * 1.2, f, o.x, { c1: '#ffe9a0', c2: '#ffb52e', c3: t3Mat().c3 }, 7); e(0, 'ONDA', o.x, o.y, o.r * 1.5, t3o(t3Mat(), { f, s: 1, p: [0.35, 1, 2.2, 0.2], h: 20 })); } t3Polvo(e, o.x, o.y, o.r * 1.5, f, o.y); };
T3_FX.rbmuda = (o, f, e, t) => {   // cambio de forma: estalla en una nube de cuento con un torbellino de su color
  const Q = o.q || o, C = RB_COL[o.n] || RB_COL[0]; e(0, 'BOCA:14', Q.x, Q.y - 16, 78, t3o(T3_PAL.nub, { f: 0.2 + 0.8 * f, s: o.n || 0, p: [1, 0.25, 0.02, 0], q: [0.5, 0.2, 0, 0.3], h: 60, w: 1.4 })); e(1, 'GIRO:5', Q.x, Q.y, 62, { c1: '#ffffff', c2: C, c3: C, f, s: 2, al: 1 - acSuave(f, 0.45, 1), t: o.t, p: [1, 3, 9, 1.1 * acSuave(f, 0, 0.5)], q: [0.9, 0.16, 0, 0], h: 70 });
  e(0, 'ONDA', Q.x, Q.y, 88, { c1: '#ffffff', c2: C, c3: '#c43a16', f, s: 1, p: [0.3, 1, 2.4, 0.2], h: 26 }); e(1, 'ROCAS:12', Q.x, Q.y, 84, { c1: '#ffffff', c2: '#ffe08a', c3: C, f, s: 5, p: [1, 1.8, 4.4, 0.95], q: [0.2, 0.06, 0, 0], h: 80, bajo: 0 });
};
T3_FX.rbplum = (o, f, e, t) => t3Toque(e, o.x, o.y - 6, o.a + Math.PI, 17, f, o.s, { c1: '#ffffff', c2: '#ffc24a', c3: '#1d5fd0' }, 6, 5);
const T3_PELO = { c1: '#fff3c0', c2: '#ffb83a', c3: '#b8560e' };
function t3Mechon(e, x, y, r, n, t, v, op, s) { for (let i = 0; i < n; i++) { const a = i * 2.4 + t * v * (0.8 + 0.4 * srnd(i, s)), d = r * (0.25 + 0.75 * srnd(i, s + 1)); e(1, 'TAJO', x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8 - 12 * srnd(i, s + 2), 19 + 8 * srnd(i, s + 3), t3o(T3_PELO, { f: 0.42, s: i + s, a: a + 1.5, p: [-0.9, 0.9, 0.34, 0.5], h: 26, pr: 2.4, op })); } }   // pelos sueltos: hilos curvos de oro que giran
T3_FX.gppelo = (o, f, e, t) => {   // el soplido se abre en dos remolinos de pelo que giran cada vez más cerrados hasta donde nace el doble
  const u = acSuave(f, 0, 0.8), x = o.x + (o.x1 - o.x) * u, y = o.y + (o.y1 - o.y) * u, al = 1 - acSuave(f, 0.8, 1); t3Mechon(e, x, y - 16, 13 + 15 * Math.sin(Math.PI * u), OPT.fx === 'bajo' ? 5 : 9, o.t, 13 * (o.s || 1), al, 20 + (o.s || 0) * 7);
  e(1, 'GIRO:3', x, y - 6, 12 + 16 * u, t3o(T3_PELO, { s: o.s, al: 0.8 * al, p: [0.6, 1.6, 9, 1.1], q: [1, 0.14, 0, 0], h: 34, bajo: 0 }));
};
T3_FX.gppuf = (o, f, e, t) => {   // ¡puf!: nubecilla de oro baja que se abre en aro, y el doble ya está de pie en medio
  e(1, 'BOCA:9', o.x, o.y, 34, t3o({ c1: '#fffdf2', c2: '#ffe3a0', c3: '#d99a3a' }, { f: 0.12 + 0.88 * f, s: o.s, p: [1, 0.5, 0.3, 0], q: [0.25, 0.46, 0, 0.3], h: 34 })); e(0, 'ONDA', o.x, o.y, 50, t3o(T3_PELO, { f, s: 2, p: [0.26, 1, 2.2, 0.2], h: 22 })); if (f < 0.7) t3Mechon(e, o.x, o.y - 14, 18 + 38 * acSuave(f, 0, 0.7), 6, o.t, 3, 1 - f / 0.7, 60 + o.s);
};
// ---- Quilin: cae un pilar de tormenta, se levanta de manos dentro de la luz y, al pisar, revienta el suelo
function t3Centella(e, x, y, f, s, k = 1, PL = T3_PAL.trueno) {   // rayo que baja del cielo y golpea
  if (f < 0.42) { e(1, 'RAYO:2', x, y, 70 * k, t3o(PL, { f: f / 0.42 * 0.8, s, a: s, p: [0.03, 6, 0.24, 0.17], q: [6, 0, 0, 0], h: 420 * k, px: 620 })); }
  if (f < 0.6) e(0, 'ONDA', x, y, 62 * k, t3o(PL, { f: f / 0.6, s, p: [0.2, 1, 2.4, 0.3], q: [0.8, 0, 0, 0], h: 24 * k })); e(0, 'QUEMA', x, y, 46 * k, { c1: '#fff0b0', c2: '#ffb030', c3: '#241608', s, al: 0.75 * (1 - acSuave(f, 0.4, 1)), p: [Math.max(0, 1 - f * 1.6), 0, 0, 0] }); e(1, 'PICOS:9', x, y, 40 * k, t3o({ c1: '#ffffff', c2: PL.c1, c3: PL.c2 }, { f: Math.min(1, f * 2.2), s, p: [0.5, 1.15, 0.1, 0.02], q: [0.11, 1, 0, 0.3], h: 46 * k, w: 1.4 })); t3Chispas(e, x, y, 60 * k, Math.min(1, f * 1.3), s, PL, 7);
}
T3_FX.rbcentella = (o, f, e, t) => {   // el rayo de la tormenta; el último, al acabar, son tres a la vez en triángulo y una onda hasta donde pega: una sola columna ancha tapaba al Rey
  const R = o.r || 60; if (R < 120) return t3Centella(e, o.x, o.y, f, o.s, R / 60); const u = o.t, b = Math.min(1, u / 0.62); if (u < 0.3) t3Luz(e, o.x, o.y, R * 1.7, '#ffe08a', 1 - u / 0.3);
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3 - 0.5, q = (u - i * 0.05) / 0.55; if (q > 0 && q < 1) t3Centella(e, o.x + Math.cos(a) * 62, o.y + Math.sin(a) * 50, q, o.s + i * 3, 0.95); } if (b < 1) e(1, 'ONDA', o.x, o.y, R, t3o(T3_PAL.oro, { f: b, s: 4, p: [0.3, 1, 2.4, 0.12], q: [1, 0, 0, 0], h: R * 0.4 })); t3Crater(e, o.x, o.y, R * 0.72, f, 6, T3_PAL.trueno, 11); t3Cascos(e, o.x, o.y, R * 0.8, Math.min(1, f * 1.3), 5, 12); t3Chispas(e, o.x, o.y, R, b, 9, T3_PAL.trueno, 16);
};
T3_FX.rbclava = (o, f, e, t) => {   // el cielo se abre un instante: trueno de oro fino, nubes que se apartan y el quilin ya se ve alzado dentro
  const u = o.t, x = o.x, y = o.y, O = T3_PAL.trueno; if (u < 0.6) e(0, 'SELLO', x, y, 150, { c1: '#ffffff', c2: '#ffdf7a', c3: '#b8730c', f: u, al: t3On(u, 0, 0.05, 0.3, 0.6), p: [1.2, 14, 6, 0.3] });
  if (u < 0.34) e(1, 'PILAR', x, y, 40, { ...O, s: 3, al: t3On(u, 0, 0.03, 0.1, 0.34), p: [13, 1.2, 0.94, 0], h: 560, w: 1.75, px: 640 });
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.5, v = u - 0.03 - i * 0.055; if (v > 0 && v < 0.3) t3Centella(e, x + Math.cos(a) * 165, y + Math.sin(a) * 125, v / 0.6, i * 11, 1.05, O); }
  if (u < 0.5) { e(1, 'ONDA', x, y, 150, { ...O, f: u / 0.5, s: 2, p: [0.35, 1, 2.4, 0.1], q: [1, 0, 0, 0], h: 60 }); e(0, 'BOCA:14', x, y, 150, { c1: '#ffffff', c2: '#cfeee6', c3: '#4f9a9c', f: Math.min(1, u / 0.5), s: 7, p: [1, 0.16, 0, 0], q: [0.3, 0.24, 0, 0], h: 50 }); }
  if (u < 0.8) t3Chispas(e, x, y, 190, u / 0.8, 5, O, 16);
};
T3_FX.rbestampa = (o, f, e) => {   // el pisotón: nace en el mismo instante en que hiere
  const p = Math.min(0.999, f + 0.03), x = o.x, y = o.y, R = o.r; { t3Fogonazo(e, x, y, R, o.t, 11, { c1: '#ffffff', c2: '#b8ffe9', c3: '#1fb89c' }, 0); t3Crater(e, x, y, R * 1.02, p, 11, T3_PAL.jade, 17); e(1, 'ONDA', x, y, R * 1.05, t3o(T3_PAL.jade, { f: Math.min(1, p / 0.3), s: 6, p: [0.42, 1, 2.5, 0.08], q: [1, 0, 0, 0], h: R * 0.4, px: 760 })); e(1, 'PICOS:16', x, y, R * 0.9, { c1: '#ffffff', c2: '#39d8b8', c3: '#0a5a6a', f: Math.min(1, 0.2 + p / 0.75), s: 8, p: [0.4, 0.5, 0, 0.12], q: [0.085, 0.7, 0, 0.5], h: R * 0.5, w: 1.25, px: 700 }); t3Cascos(e, x, y, R, Math.min(1, p * 1.3), 9, 26); }
};
T3_FX.rbluz = () => {};
T3_FX.rbrayo = (o, f, e, t) => {   // la descarga sale de las astas y salta de rival en rival
  const p = o.p, h = o.q && t3HePunto(o.q, 'cabeza', [0, 0.3, 0.2]); let x0 = p[0], y0 = p[1], z0 = 80; if (h) { x0 = h.x; y0 = h.y + h.h * T3_S; z0 = h.h; } if (f < 0.5) e(1, 'BOCA:6', x0, y0, 30, t3o(T3_PAL.trueno, { f: f * 1.6, s: o.s, a: Math.atan2(p[3] - y0, p[2] - x0), p: [1, 0.2, z0 / 30, 0], q: [0, 0.5, 2, 1], h: 130 }));
  for (let i = 2, n = 0; i < p.length; i += 2, n++) { const u = o.t - n * 0.028; if (u < 0) break; const x1 = p[i], y1 = p[i + 1], d = Math.max(12, Math.hypot(x1 - x0, y1 - y0)), g = clamp(u / (o.life - n * 0.028), 0, 1); e(1, 'RAYO:2', x0, y0, d, t3o(T3_PAL.trueno, { f: g, s: o.s + n * 7, a: Math.atan2(y1 - y0, x1 - x0), p: [1, 3 + Math.round(d / 42), Math.min(0.3, 24 / d), (17 - n * 2) / d], q: [z0 / d, 26 / d, 0, 0], h: 120 })); t3Golpecito(e, x1, y1, g, o.s + n); x0 = x1; y0 = y1; z0 = 26; }
};
function t3Golpecito(e, x, y, f, s) { e(0, 'ONDA', x, y, 44, t3o(T3_PAL.trueno, { f, s, p: [0.7, 1, 2.2, 0.15], h: 30 })); e(1, 'PICOS:7', x, y - 12, 17, { c1: '#ffffff', c2: '#ffdc6a', c3: '#d07a10', f: Math.min(1, f * 1.5), s, p: [0.1, 8, 0, 0], q: [0.17, 1, 0, 0.3], h: 24, bajo: 0 }); }
T3_HE.rbdragon.fx = (S, e, t) => {   // el fuego sale de la boca y llega justo hasta donde quema (y se corta donde choca)
  const Q = S.Q, so = Q.rbSo && S.ua < 0.34 && Q.rbA >= Q.rbFu; S.I.fu = (S.I.fu || 0) + ((so ? 1 : 0) - (S.I.fu || 0)) * (1 - Math.exp(-S.dt * (so ? 20 : 9))); const k = S.I.fu; if (k < 0.04) return; const h = t3HePunto(Q, 'boca', [0, 0.25, 0]) || { x: Q.x, y: Q.y, h: 30 }, a = Q.angle, x = h.x, y = h.y + h.h * T3_S, R = Math.min(RB_R.fuego * (Q.reachMult || 1), rayClip(Q.x, Q.y, a, 400)) - Math.hypot(x - Q.x, y - Q.y) * 0.7;
  e(0, 'QUEMA', x + Math.cos(a) * R * 0.62, y + Math.sin(a) * R * 0.62, R * 0.5, { c1: '#ffb52e', c2: '#ff6a18', c3: '#1c0d0a', s: 4, al: 0.6 * k, p: [1, 0, 0, 0] }); const n = OPT.fx === 'bajo' ? 10 : 18;   // un chorro de lenguas que corren desde los dientes: nacen pequeñas y amarillas y engordan y enrojecen al llegar al final
  for (let i = n - 1; i >= 0; i--) { const v = t * 2.7 + i / n, c = v % 1, q = Math.floor(v) * 7 + i, b = a + (srnd(q, 77) - 0.5) * 1.1 * (0.35 + 0.65 * c), l = (10 + 20 * Math.sin(Math.PI * Math.min(1, c * 0.62 + 0.12))) * k * (1 - 0.55 * acSuave(c, 0.78, 1)), D = (R - l * 0.7) * c; e(c > 0.45 || Math.sin(a) < -0.5 ? 0 : 1, 'LLAMA:1', h.x + Math.cos(b) * D, h.y + (y - h.y) * c * 0.7 + Math.sin(b) * D, l, { c1: c < 0.4 ? '#fff3a8' : '#ffd24a', c2: c < 0.4 ? '#ffb01e' : '#ff7a18', c3: c < 0.4 ? '#f2590f' : '#c4220c', f: 0.3 + 0.3 * c, s: q, a: b, t: t * 2, p: [0, 0, 0, 0], q: [0, 1.15, 0, 1], h: 24 }); }
};
T3_HE.rbquilin.fx = (S, e, t) => {   // mientras dura: noche de tormenta alrededor, chispas en las astas y nubes bajo los cascos
  const Q = S.Q, n = S.nace, fi = Q.rbQ > 0 ? acSuave(Q.rbQ, 0, 0.7) : 0, k = acSuave(n, 0, 0.3) * fi; e(0, 'LUZ', Q.x, Q.y, 560, { c1: '#06182a', c2: '#06182a', c3: '#06182a', al: 0.72 * k, p: [0.55, 0, 0, 0], px: 200 }); e(0, 'LUZ', Q.x, Q.y, 190, { c1: '#c8fff0', c2: '#2fd8b8', c3: '#0b8f96', al: 0.55 * k * (0.9 + 0.1 * t3Si(t * 9)), p: [1.6, 0, 0, 0], px: 200 });
  if (n > 0.9) { const d = S.I.dir === undefined ? Q.angle : S.I.dir; for (let i = 0; i < 4; i++) { const b = d + 0.55 + i * 1.571 + (i & 1 ? 0.45 : 0), X = Q.x + Math.cos(b) * 34 - Math.cos(d) * 10 * S.mue, Y = Q.y + Math.sin(b) * 22 + 6; e(0, 'BOCA:5', X, Y, 24, { c1: '#ffffff', c2: '#dff8f2', c3: '#8fd0c8', f: 0.22 + 0.02 * Math.sin(t * 3 + i), s: i * 4 + 1, t: t * 0.6, a: i, p: [0.7, 0.12, 0, 0], q: [0.34, 0.5, 0, 0], h: 20, op: k }); e(0, 'GIRO:2', X, Y + 2, 20, { c1: '#ffffff', c2: '#7adfcf', c3: '#2a8f8a', s: i, al: 0.8 * k, t: t * 0.5, p: [1, 2.4, 3, 0.1], q: [0.3, 0.16, 0, 0], h: 12, bajo: 0 }); } }
  const q = Math.floor(t * 9), c = t * 9 - q; if (srnd(q, 41) > 0.35 && k > 0.5) { const h = t3HePunto(Q, 'cabeza', [0, 0.55, 0.1]); if (h) e(1, 'RAYO:2', h.x - 18, h.y + h.h * T3_S, 40, t3o(T3_PAL.trueno, { f: c * 0.8, s: q, a: 0, p: [0.9, 5, 0.28, 0.1], q: [h.h / 40, h.h / 40, 0, 0], h: h.h * 1.6, bajo: 0 })); }
};
