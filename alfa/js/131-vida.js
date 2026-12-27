'use strict';
// =============================================================== Vida del cuerpo: movimiento común de todos los personajes (solo visual)
// Cada jugador lleva un estado local Q._vd (los campos «_…» no viajan por la red: cada cliente lo calcula al dibujar).
//   · pasos al ritmo de la velocidad real y en la dirección en la que andas (no hacia donde apuntas)
//   · capas, colas y melenas que se quedan atrás al girar y se estiran al correr (muelles)
//   · hombros que llegan un poco tarde al giro, embestida en los golpes cuerpo a cuerpo y retroceso al disparar
//   · encogerse al recibir un golpe, estirarse al salir disparado y parpadeo
// Nada de esto mueve al personaje de verdad: el cuerpo que recibe golpes sigue en P.x, P.y.

function vdSpring(o, k, target, stiff, damp, dt) {   // muelle amortiguado (o[k] = posición, o[k + 'v'] = velocidad)
  o[k + 'v'] += ((target - o[k]) * stiff - o[k + 'v'] * damp) * dt; o[k] += o[k + 'v'] * dt;
}
// cada cual se mueve a su manera. z: unidades de mundo por ciclo de dos pasos · gi: cuánto gira el cuerpo · la: balanceo a los lados · hop: alto del bote
// pie: tamaño de la zancada (0 = no pisa) · alt: 1 siempre en el aire, 2 solo al moverse · dos: los dos pies a la vez · seco: movimiento de máquina · br: vaivén de hombros
const VD_ST = {
  paso: { z: 108, gi: 0.04, la: 0.8 }, sereno: { z: 150, gi: 0.018, la: 0.4, br: 0.5, pie: 0.9 }, pesado: { z: 160, gi: 0.065, la: 2.4, br: 1.3, pie: 1.1 }, robot: { z: 128, gi: 0.035, la: 1.2, seco: 1 },
  ninja: { z: 96, gi: 0.02, la: 0.3, br: 0.3, pie: 1.15 }, rayo: { z: 96, gi: 0.015, la: 0.2, br: 0.25, pie: 1.2 }, pato: { z: 84, gi: 0.15, la: 1.4, br: 0.5, pie: 0.7 }, bote: { z: 150, hop: 15, pie: 0.5, dos: 1 },
  saltito: { z: 92, gi: 0.05, la: 0.5, hop: 5, pie: 0.9 }, brinco: { z: 150, gi: 0.085, la: 1.3, hop: 8, br: 1.2 }, galope: { z: 130, hop: 5, br: 1.5, dos: 1 }, trote: { z: 122, gi: 0.02, hop: 5, br: 0.5, pie: 0.9 },
  patina: { z: 250, gi: 0.18, la: 6, pie: 1.1 }, rueda: { z: 40, pie: 0, br: 0 }, flota: { z: 120, pie: 0, br: 0, alt: 1 }, vuela: { z: 108, gi: 0.03, la: 0.5, br: 0.6, alt: 2 } }, VD_DE = {};
for (const [s, ids] of Object.entries({ sereno: 'tirano infinito embaucador sonrisa frieren doom dio anima enten shangchi segador', pesado: 'kaiju golem verde thanos broly hermano espartano tronador verdugo paladin cole demonio', robot: 'coloso mechakaiju mecamaru taladro pilota minero voltio bola',
  ninja: 'shinobi genji glacial kai jay zane', rayo: 'centella caos velocista blaster proyector', pato: 'gunter doraemon jardinero chef isaac impostor', bote: 'conejo triplet duo', saltito: 'esponja gloton saltarin tinta gema mancha perrito huesos madeline', brinco: 'joker miku mono aventurero aang balatro',
  galope: 'lobo acechador remolino mapache topo', trote: 'tusk gyro', patina: 'ritmo', rueda: 'rayo come', flota: 'claude chatgpt grok gemini copilot perplexity metaai lich reyhielo', vuela: 'paragon titan angel armadura forjadora guerrero vegeta piccolo hechicero furia' })) for (const i of ids.split(' ')) VD_DE[i] = VD_ST[s];
const vdStyle = c => VD_DE[c.id] || VD_ST.paso;
function vdTick(Q) {   // una vez por fotograma y jugador
  const t = game.t; let V = Q._vd;
  if (!V || t < V.t || V.c !== Q.c) V = Q._vd = { h: 0, oc: 0, pie: 1, br: 1, S: vdStyle(Q.c), t, c: Q.c, x: Q.x, y: Q.y, a: Q.angle, vx: 0, vy: 0, m: 0, ph: 0, cl: 0, clv: 0, sh: 0, shv: 0, kick: 0, atk: 9, tw: 1, rc: 0, sw: Q.swing, hp: Q.hp, hit: 0 };
  let left = t - V.t; if (left <= 0) return V;
  V.t = t; left = Math.min(left, 0.1);
  const dx = Q.x - V.x, dy = Q.y - V.y, w = angDiff(Q.angle, V.a) / left; V.x = Q.x; V.y = Q.y; V.a = Q.angle;
  const jump = dx * dx + dy * dy > 90 * 90, vx = jump ? 0 : dx / left, vy = jump ? 0 : dy / left, f = 1 - Math.exp(-14 * left);   // un teletransporte no cuenta como velocidad
  V.vx += (vx - V.vx) * f; V.vy += (vy - V.vy) * f;
  const sp = Math.hypot(V.vx, V.vy), ca = Math.cos(Q.angle), sa = Math.sin(Q.angle);
  V.sp = sp; V.m += (clamp(sp / 130, 0, 1) - V.m) * f; const S = V.S = vdStyle(Q.c), aire = Q.jump || Q.flight || Q.burrow || Q.submerged || Q.dash; if (!aire) V.ph += Math.min(sp * left / S.z * TAU / clamp((Q.c.r || 16) / 16, 0.85, 1.4), left * 21);   // los pasos van con lo que recorre: los pies no patinan
  V.pie = S.pie === undefined ? 1 : S.pie; V.br = S.br === undefined ? 1 : S.br; V.tir = Q.fireCd > 0 || V.atk < 0.3 || V.kick > 0.05 ? 0 : (V.tir === undefined ? 9 : V.tir) + left;   // al disparar vuela más bajo: los tiros salen a la altura de la mano
  const F = 1 - Math.exp(-7 * left); V.h = (V.h || 0) + ((S.alt === 1 ? 1 : S.alt === 2 ? V.m : 0) * (Q.breath || Q.anim || Q.kiCharge ? 0.15 : V.tir < 0.5 ? 0.3 : 1) - (V.h || 0)) * F; V.oc = (V.oc || 0) + ((V.atk < 0.3 || V.kick > 0.05 || Q.anim || Q.breath ? 1 : 0) - (V.oc || 0)) * (1 - Math.exp(-14 * left));
  V.fx = sp > 8 ? (V.vx * ca + V.vy * sa) / sp : 1; V.fy = sp > 8 ? (-V.vx * sa + V.vy * ca) / sp : 0;   // dirección del paso vista desde el cuerpo
  const run = Math.min(1, sp / 300);
  for (let h = left; h > 0; h -= 1 / 60) {   // a pasos cortos para que el muelle sea estable con pocos FPS
    const dt = Math.min(h, 1 / 60);
    vdSpring(V, 'cl', clamp(-w * 0.055, -0.55, 0.55) + V.fy * run * 0.42, 70, 9, dt);
    vdSpring(V, 'sh', clamp(-w * 0.03, -0.32, 0.32), 190, 20, dt);
  }
  V.cl = clamp(V.cl, -0.7, 0.7); V.sh = clamp(V.sh, -0.4, 0.4);
  const rc = Q.recoil || 0;
  const melee = Q.c.kind === 'melee', swung = melee && Q.swing !== V.sw; V.sw = Q.swing;   // cada golpe cambia de lado (P.swing)
  if (swung || rc > V.rc + 0.25) { if (melee) { V.atk = 0; V.tw = Q.swing || 1; } else { V.kick = Math.max(V.kick, Math.min(1, rc)); if (VD_MANO.has(Q.c.id) || VD_HOM[Q.c.id]) { V.at2 = 0; V.tm = -(V.tm || 1); } } }
  V.rc = rc; V.kick = Math.max(0, V.kick - left * 8); V.atk += left; V.at2 = (V.at2 === undefined ? 9 : V.at2) + left;
  if (Q.hp < V.hp - 0.5 && Q.hurtCd > 0) V.hit = 1; V.hp = Q.hp; V.hit = Math.max(0, V.hit - left * 5.5);
  return V;
}
function vdAtk(V) { const u = V.atk / 0.24; return u < 1 ? (1 - u) * (1 - u) : 0; }   // empuje del golpe: sale de golpe y vuelve suave
// desplazamiento, estirón y dirección del estirón del dibujo entero
// cuánto se separa del suelo (la sombra se queda abajo) y cuánto gira el cuerpo en cada paso
function vdOnda(V) { const s = Math.sin(V.ph); return V.S && V.S.seco ? clamp(s * 2.4, -1, 1) : s; }
function vdAlto(V, t) { const S = V.S; if (!S) return 0; const q = 1 - 0.75 * V.oc; return (S.hop ? S.hop * Math.abs(Math.sin(V.ph)) * V.m * q : 0) + (V.h > 0.02 ? V.h * (14 + 2 * Math.sin(t * 2.3) * q) : 0); }
const VD_HOM = { mono: 0.24, aracnido: 0.36, mercenario: 0.28, saltarin: 0.16, chef: 0.18, gambito: 0.18, mrbeast: 0.2, balatro: 0.18, isaac: 0 };   // cuánto adelanta el hombro del brazo que lanza (o que dispara), uno y luego el otro
function vdHombro(V) { const k = V.c && VD_HOM[V.c.id], u = (V.at2 === undefined ? 9 : V.at2) / 0.2; return k && u < 1 ? -k * (V.tm || 1) * Math.sin(Math.PI * Math.min(1, u * 0.75 + 0.25)) : 0; }
function vdGiro(V) { return vdHombro(V) + (V.S && V.S.gi ? V.S.gi * vdOnda(V) * V.m * (1 - 0.7 * V.oc) : 0); }
function vdBody(Q, V) {
  const busy = Q.anim || Q.breath || Q.windup || Q.kiCharge ? 0 : 1, a = Q.angle, k = vdAtk(V) * busy, push = k * 5.5 - V.kick * 3.2 * busy, R = VD_B;
  R.dx = Math.cos(a) * push + V.vx * 0.0055 * busy; R.dy = Math.sin(a) * push + V.vy * 0.0055 * busy;
  if (V.S && V.S.la && V.m > 0.02) { const l = V.S.la * vdOnda(V) * V.m * (1 - 0.7 * V.oc), v = V.sp || 1; R.dx -= V.vy / v * l; R.dy += V.vx / v * l; }   // balanceo hacia los lados del rumbo
  const run = clamp((V.sp - 430) / 700, 0, 1);   // embestidas y vuelos: se estira en la dirección en la que va
  R.sa = run > 0.02 ? Math.atan2(V.vy, V.vx) : a; R.sx = 1 + run * 0.16 + k * 0.05 - V.kick * 0.045 * busy; R.sy = 1 - run * 0.1 - k * 0.03 + V.kick * 0.045 * busy;
  if (V.hit > 0) { const q = V.hit * V.hit; R.sx *= 1 - q * 0.1; R.sy *= 1 - q * 0.1; R.dx += Math.sin(V.t * 95) * q * 2.4; R.dy += Math.cos(V.t * 83) * q * 1.6; }
  return R;
}
// Quien ataca con las manos desnudas adelanta la palma en cada tiro, una y luego la otra; y los tiros nacen de la mano, del cañón o de la punta del bastón (solo dibujo)
const VD_MANO = new Set('armadura claude chatgpt grok gemini copilot perplexity metaai psiquico embaucador hechicero infinito glacial reyhielo zane bakugo piccolo saltarin gambito mrbeast balatro escarcha aang guerrero vegeta prodigio shinobi mono conejo caos huesos jardinero aracnido madeline gunter sombra tahur lich mago'.split(' '));
const VD_CANON = { angel: -0.85, doraemon: 0.9 };   // arma en una sola mano: a qué lado sale el tiro
function vdLado(Q) { const c = Q && Q.c; if (!c || !(VD_CANON[c.id] || VD_MANO.has(c.id))) return 0; const V = Q._vd ? vdTick(Q) : null; const k = VD_CANON[c.id] !== undefined ? VD_CANON[c.id] : V && VD_MANO.has(c.id) ? 0.5 * (V.tm || 1) : 0; return k * (c.r || 16) * VIS_SCALE; }
function balaLado(b) {   // la bala sale de la mano y enseguida se mete en su línea
  if (b._ld === undefined) { const Q = b.o || P; b._ld = Q && !Q.breath && Math.abs(b.x - Q.x) + Math.abs(b.y - Q.y) < 90 ? vdLado(Q) : 0; b._lt = game.t; }
  return b._ld ? b._ld * Math.max(0, 1 - (game.t - b._lt) / 0.16) : 0;
}
const VD_B = { dx: 0, dy: 0, sx: 1, sy: 1, sa: 0 };
// postura para drawHero: los retratos y clones sin jugador usan un ciclo sencillo
const VD_0 = { pie: 1, br: 1, h: 0, oc: 0, m: 0, ph: 0, fx: 1, fy: 0, cl: 0, sh: 0, tw: 1, k: 0, run: 0, pl: false };
function vdPose(o) {
  const V = o.pl && !o.preview ? o.pl._vd : null, t = o.t || 0;
  if (!V) { VD_0.m = o.moving ? 1 : 0; VD_0.ph = t * 13; VD_0.fx = 1; VD_0.fy = 0; VD_0.cl = Math.sin(t * 1.7) * 0.05; VD_0.sh = 0; VD_0.k = 0; VD_0.run = o.moving ? 0.5 : 0; VD_0.pl = false; return VD_0; }
  V.k = o.pl.anim ? 0 : vdAtk(V); V.mk = o.pl.anim || !(V.at2 < 0.26) ? 0 : V.at2 < 0.04 ? 0.55 + V.at2 * 11 : (1 - (V.at2 - 0.04) / 0.22) ** 1.6; V.run = Math.min(1, V.sp / 300); V.pl = true; return V;
}
function vdBlink(o) { const t = (o.t || 0) + ((o.pl && o.pl.pi) || 0) * 1.3, u = (t % 3.4) / 0.13; return u < 1 ? 1 - Math.sin(u * Math.PI) * 0.9 : 1; }   // 1 = ojo abierto
