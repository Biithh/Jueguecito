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
function vdTick(Q) {   // una vez por fotograma y jugador
  const t = game.t; let V = Q._vd;
  if (!V || t < V.t || V.c !== Q.c) V = Q._vd = { t, c: Q.c, x: Q.x, y: Q.y, a: Q.angle, vx: 0, vy: 0, m: 0, ph: 0, cl: 0, clv: 0, sh: 0, shv: 0, kick: 0, atk: 9, tw: 1, rc: 0, sw: Q.swing, hp: Q.hp, hit: 0 };
  let left = t - V.t; if (left <= 0) return V;
  V.t = t; left = Math.min(left, 0.1);
  const dx = Q.x - V.x, dy = Q.y - V.y, w = angDiff(Q.angle, V.a) / left; V.x = Q.x; V.y = Q.y; V.a = Q.angle;
  const jump = dx * dx + dy * dy > 90 * 90, vx = jump ? 0 : dx / left, vy = jump ? 0 : dy / left, f = 1 - Math.exp(-14 * left);   // un teletransporte no cuenta como velocidad
  V.vx += (vx - V.vx) * f; V.vy += (vy - V.vy) * f;
  const sp = Math.hypot(V.vx, V.vy), ca = Math.cos(Q.angle), sa = Math.sin(Q.angle);
  V.sp = sp; V.m += (clamp(sp / 130, 0, 1) - V.m) * f; V.ph += left * (4 + Math.min(sp, 420) * 0.045);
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
  if (swung || rc > V.rc + 0.25) { if (melee) { V.atk = 0; V.tw = Q.swing || 1; } else V.kick = Math.max(V.kick, Math.min(1, rc)); }
  V.rc = rc; V.kick = Math.max(0, V.kick - left * 8); V.atk += left;
  if (Q.hp < V.hp - 0.5 && Q.hurtCd > 0) V.hit = 1; V.hp = Q.hp; V.hit = Math.max(0, V.hit - left * 5.5);
  return V;
}
function vdAtk(V) { const u = V.atk / 0.24; return u < 1 ? (1 - u) * (1 - u) : 0; }   // empuje del golpe: sale de golpe y vuelve suave
// desplazamiento, estirón y dirección del estirón del dibujo entero
function vdBody(Q, V) {
  const busy = Q.anim || Q.breath || Q.windup || Q.kiCharge ? 0 : 1, a = Q.angle, k = vdAtk(V) * busy, push = k * 5.5 - V.kick * 2.4 * busy, R = VD_B;
  R.dx = Math.cos(a) * push + V.vx * 0.0055 * busy; R.dy = Math.sin(a) * push + V.vy * 0.0055 * busy;
  const run = clamp((V.sp - 430) / 700, 0, 1);   // embestidas y vuelos: se estira en la dirección en la que va
  R.sa = run > 0.02 ? Math.atan2(V.vy, V.vx) : a; R.sx = 1 + run * 0.16 + k * 0.05 - V.kick * 0.045 * busy; R.sy = 1 - run * 0.1 - k * 0.03 + V.kick * 0.045 * busy;
  if (V.hit > 0) { const q = V.hit * V.hit; R.sx *= 1 - q * 0.1; R.sy *= 1 - q * 0.1; R.dx += Math.sin(V.t * 95) * q * 2.4; R.dy += Math.cos(V.t * 83) * q * 1.6; }
  return R;
}
const VD_B = { dx: 0, dy: 0, sx: 1, sy: 1, sa: 0 };
// postura para drawHero: los retratos y clones sin jugador usan un ciclo sencillo
const VD_0 = { m: 0, ph: 0, fx: 1, fy: 0, cl: 0, sh: 0, tw: 1, k: 0, run: 0, pl: false };
function vdPose(o) {
  const V = o.pl && !o.preview ? o.pl._vd : null, t = o.t || 0;
  if (!V) { VD_0.m = o.moving ? 1 : 0; VD_0.ph = t * 13; VD_0.fx = 1; VD_0.fy = 0; VD_0.cl = Math.sin(t * 1.7) * 0.05; VD_0.sh = 0; VD_0.k = 0; VD_0.run = o.moving ? 0.5 : 0; VD_0.pl = false; return VD_0; }
  V.k = o.pl.anim ? 0 : vdAtk(V); V.run = Math.min(1, V.sp / 300); V.pl = true; return V;
}
function vdBlink(o) { const t = (o.t || 0) + ((o.pl && o.pl.pi) || 0) * 1.3, u = (t % 3.4) / 0.13; return u < 1 ? 1 - Math.sin(u * Math.PI) * 0.9 : 1; }   // 1 = ojo abierto
