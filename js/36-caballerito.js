'use strict';
// =============================================================== Caballerito (Hollow Knight). Prefijo `ch`
// Estética de Hallownest: blanco y negro, alma blanca luminosa, vacío negro que se retuerce y la infección naranja
// que salpica de los bichos al golpearlos.
// · Ficha: máscara blanca con dos cuernos, ojos negros grandes, capa gris oscura con el borde roto y el aguijón.
// · Aguijón: media luna blanca gruesa que se afila en las puntas, con estela y brillo en la punta. Al dar: raya
//   blanca que cruza al mob, rayitas en estrella, gotas naranjas de infección, tinta negra y almas que vuelan a él.
// · Parada: el tajo que devuelve un disparo suelta un destello en estrella con «¡TING!».
// · Alma vengativa: espíritu blanco que chilla (ojos y boca), con zarcillos detrás; sale con un anillo y al
//   desaparecer se deshace en almas.
// · Abismo descendente (C): onda blanca y anillo de vacío del tamaño del golpe, púas de alma por el suelo, grietas
//   que brillan y polvo.
// · Danza de espadas (ulti): el Tajo ciclón. Gira sobre sí mismo con 3 estelas de aguijón alrededor, remolino de
//   vacío debajo, borde del alcance marcado y viento.
// No cambia daños, tiempos ni alcances.

const CH_SOUL = '241,245,249', CH_BLUE = '199,210,254', CH_INF = '251,146,60';
function chInk(x, y, n, a0, spread, sp) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = a0 === undefined ? Math.random() * TAU : a0 + rand(-spread, spread), v = (sp || 180) * rand(0.5, 1.2); rfx({ k: 'chink', x, y, z: 4, vz: rand(40, 140), g: 500, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.4, life: rand(0.4, 0.7), s: rand(2.6, 5.5) }); } }
function chOrange(x, y, n, a0, spread, sp) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = a0 + rand(-spread, spread), v = (sp || 200) * rand(0.5, 1.2); rfx({ k: 'chinf', x, y, z: 6, vz: rand(60, 160), g: 520, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.35, life: rand(0.35, 0.6), s: rand(2, 3.6) }); } }
function chWisp(x, y, Q) { rfx({ k: 'chwisp', x, y, sx: x, sy: y, life: rand(0.4, 0.6), Q, ph: Math.random() * TAU }); }
function chTendril(x, y, a, L, life, w) { rfx({ k: 'chtend', x, y, a, L, life, w: w || 5, ph: Math.random() * TAU }); }
function chMote(x, y, vx, vy, life, s) { rfx({ k: 'chmote', x, y, vx, vy, drag: 0.08, life, s: s || 3 }); }
function chT() { return game ? game.t : performance.now() / 1000; }
function chCyc(Q) { return !!(Q && Q.ultBuff && Q.ultBuff.id === 'blades'); }

// ---------------------------------------------------------------- ficha
function chHeroBack(g) {   // capa gris oscura con el borde de abajo roto, ondea al andar
  const r = g.r, t = g.t, mv = g.o.moving ? 1 : 0.4, sw = Math.sin(t * (g.o.moving ? 12 : 3)) * 0.12 * mv;
  ctx.beginPath(); ctx.moveTo(r * 0.35, -r * 1.0);
  ctx.quadraticCurveTo(-r * 0.9, -r * 1.35 - sw * 4, -r * 1.55, -r * 0.7 + sw * 5);
  ctx.lineTo(-r * 1.4, -r * 0.3); ctx.quadraticCurveTo(-r * 1.75, 0 + sw * 6, -r * 1.4, r * 0.3); ctx.lineTo(-r * 1.55, r * 0.7 - sw * 5);
  ctx.quadraticCurveTo(-r * 0.9, r * 1.35 + sw * 4, r * 0.35, r * 1.0); ctx.closePath();
  ctx.fillStyle = '#2a3242'; ctx.fill(); ctx.strokeStyle = '#0b0f17'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.save(); ctx.globalAlpha = 0.35; hpoly([[r * 0.2, -r * 0.8], [-r * 1.1, -r * 0.7], [-r * 1.2, 0], [-r * 1.1, r * 0.7], [r * 0.2, r * 0.8]], '#3b475c'); ctx.restore();
}
function chHeroWeapon(g) {   // el aguijón: hoja estrecha y clara, guarda corta y puño
  const sw = (g.swing || 1);
  ctx.save(); ctx.rotate(sw * 0.6);
  hpoly([[11, -1.8], [33, -1.1], [37, 0], [33, 1.1], [11, 1.8]], '#d9e0e8', '#475569', 1);
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(13, -0.6); ctx.lineTo(33, -0.3); ctx.stroke();
  hrect(8.5, -3.4, 2.6, 6.8, '#64748b', '#1e293b', 0.8, 1);
  hrect(4.5, -1.2, 4.5, 2.4, '#3b2f2a', '#0f0a08', 0.6, 1);
  hhand(8, 0, '#2a3242', '#0b0f17', 3.6);
  ctx.restore();
}
function chHeroTop(g) {   // cuernos de la máscara: curvos, afilados y con sombra en un lado
  const r = g.r;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(r * 0.05, s * r * 0.42);
    ctx.quadraticCurveTo(-r * 0.45, s * r * 1.45, -r * 1.35, s * r * 1.02);
    ctx.quadraticCurveTo(-r * 0.75, s * r * 0.95, -r * 0.55, s * r * 0.1); ctx.closePath();
    ctx.fillStyle = '#f4f6f8'; ctx.fill(); ctx.strokeStyle = '#1e2533'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.35, s * r * 0.5); ctx.quadraticCurveTo(-r * 0.8, s * r * 1.12, -r * 1.25, s * r * 1.0);
    ctx.strokeStyle = 'rgba(100,116,139,.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  hcirc(0, 0, r, '#f4f6f8'); ctx.lineWidth = 2.2; ctx.strokeStyle = '#1e2533'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  const m = ctx.getTransform(), ang = Math.atan2(m.b, m.a);   // sombra abajo a la derecha y brillo arriba a la izquierda del mundo
  ctx.save(); ctx.rotate(-ang); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.clip();
  hcirc(r * 0.45, r * 0.45, r * 0.95, 'rgba(100,116,139,.28)'); hell(-r * 0.35, -r * 0.4, r * 0.38, r * 0.2, -0.6, 'rgba(255,255,255,.85)');
  ctx.restore();
}
function chHeroFace(g) {   // ojos negros, grandes y ovalados, sin brillo (como en el juego)
  const r = g.r;
  for (const s of [-1, 1]) hell(r * 0.46, s * r * 0.33, r * 0.25, r * 0.36, s * 0.15, '#06070a');
}

// ---------------------------------------------------------------- 1) AGUIJÓN
function chCrescent(x, y, R, thick, from, to, dir) {   // media luna gruesa en el centro y afilada en las puntas
  const n = 14; ctx.beginPath();
  for (let i = 0; i <= n; i++) { const u = i / n, a = from + (to - from) * u; ctx.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); }
  for (let i = n; i >= 0; i--) { const u = i / n, a = from + (to - from) * u, w = thick * Math.pow(Math.sin(Math.PI * u), 0.8) * (dir > 0 ? 0.6 + 0.4 * u : 1 - 0.4 * u); ctx.lineTo(x + Math.cos(a) * (R - w), y + Math.sin(a) * (R - w)); }
  ctx.closePath();
}
function chNailDraw(s, x, y, f) {
  chNailFx(s);
  const own = s.o || P, ult = s.arc > 2.4 && chCyc(own), R = s.range, fl = s.flip || 1, half = s.arc / 2 + 0.15;
  const p = rkOut(Math.min(1, f * 3.2)), a0 = s.ang - half * fl, sweep = 2 * half * fl * p, al = f < 0.45 ? 1 : Math.max(0, 1 - (f - 0.45) / 0.55);
  const th = R * (ult ? 0.2 : 0.3);
  ctx.save();
  ctx.globalAlpha = al * 0.45; ctx.fillStyle = '#0b0f17';   // sombra oscura por dentro: se lee sobre suelos claros
  chCrescent(x, y, R * 0.93 - th * 0.35, th * 0.55, a0, a0 + sweep, fl); ctx.fill();
  ctx.globalAlpha = al * (ult ? 0.55 : 0.95); ctx.fillStyle = '#f8fafc';
  chCrescent(x, y, R, th, a0, a0 + sweep, fl); ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = al * 0.35; chCrescent(x, y, R * 1.06, th * 0.5, a0 - 0.25 * fl, a0 + sweep - 0.25 * fl, fl); ctx.fillStyle = `rgb(${CH_BLUE})`; ctx.fill();   // estela
  ctx.globalAlpha = al * 0.9; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, R, a0, a0 + sweep, fl < 0); ctx.stroke();
  if (f < 0.4 && !ult) {   // destello en la punta que va delante
    const ta = a0 + sweep, tx = x + Math.cos(ta) * R, ty = y + Math.sin(ta) * R, k = 1 - f / 0.4, sz = 9 * k + 3;
    ctx.globalAlpha = k; ctx.drawImage(rkGlowSpr(CH_SOUL), tx - sz * 1.5, ty - sz * 1.5, sz * 3, sz * 3);
  }
  ctx.restore();
  return true;
}
function chNailFx(s) {   // golpes del aguijón (una vez por tajo, en cada cliente)
  if (s._ch) return; s._ch = true; const own = s.o || P, ult = s.arc > 2.4;
  let n = 0;
  for (const e of enemies) {
    if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (s.range + e.r) ** 2) continue;
    let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > s.arc / 2 + 0.2) continue;
    const a = Math.atan2(dy, dx); n++;
    if (ult && n > 4) continue;   // en el ciclón no se repite en todos para no tapar
    rfx({ k: 'chcut', x: e.x, y: e.y, a: a + Math.PI / 2 + rand(-0.35, 0.35), L: e.r * 2.4 + 10, life: 0.16 });
    rfx({ k: 'chstar', x: e.x, y: e.y, a: rand(0, TAU), s: e.r + 8, life: 0.14 });
    chOrange(e.x, e.y, ult ? 2 : 4, a, 0.7, 230); chInk(e.x, e.y, ult ? 2 : 4, a, 0.8, 200);
    if (own && Math.random() < (ult ? 0.25 : 0.6)) chWisp(e.x, e.y, own);
  }
  if (n && !ult && game) game.shake = Math.max(game.shake, 1.6);
}
// el tajo que devuelve un disparo enemigo
let chParryT = -9;
function chParry(x, y) {
  const now = game ? game.t : 0; if (now - chParryT < 0.3) { rkSparks(x, y, 3, 260, CH_SOUL); return; } chParryT = now;
  rfx({ k: 'chstar', x, y, a: 0.4, s: 26, life: 0.22, big: 1 });
  rkRing(x, y, 4, 34, 0.22, 3, CH_SOUL, 0); rkSparks(x, y, 6, 320, CH_SOUL);
  rfx({ k: 'chting', x, y, life: 0.5 });
  if (game) game.shake = Math.max(game.shake, 3);
  sfx('knife');
}

// ---------------------------------------------------------------- 2) ALMA VENGATIVA
function chSoulDraw(b, x, y, a) {   // espíritu blanco que chilla, con zarcillos que ondean detrás
  const r = b.r, t = chT(), pul = 1 + Math.sin(t * 30) * 0.05;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.5; ctx.drawImage(rkGlowSpr(CH_BLUE), -r * 3.4, -r * 3.4, r * 6.8, r * 6.8);
  ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) {   // zarcillos: trazos que se afinan y se apagan
    const off = (k - 1.5) * r * 0.32, ph = k * 1.7;
    let px = -r * 0.4, py = off;
    for (let i = 1; i <= 7; i++) {
      const u = i / 7, nx = -r * 0.4 - u * r * 3.2, ny = off * (1 + u * 0.9) + Math.sin(t * 22 + ph - u * 5) * r * 0.32 * u;
      ctx.globalAlpha = 0.75 * (1 - u); ctx.strokeStyle = u < 0.35 ? '#ffffff' : `rgb(${CH_BLUE})`; ctx.lineWidth = r * 0.42 * (1 - u * 0.8);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke(); px = nx; py = ny;
    }
  }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.beginPath();   // cabeza: gota redonda delante y afilada detrás
  ctx.moveTo(r * 1.05 * pul, 0);
  ctx.bezierCurveTo(r * 1.05, r * 1.0 * pul, -r * 0.6, r * 0.95, -r * 1.5, Math.sin(t * 20) * r * 0.2);
  ctx.bezierCurveTo(-r * 0.6, -r * 0.95, r * 1.05, -r * 1.0 * pul, r * 1.05 * pul, 0);
  ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.strokeStyle = 'rgba(165,180,252,.9)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; ctx.drawImage(rkGlowSpr(CH_SOUL), -r * 0.8, -r * 0.8, r * 1.6, r * 1.6);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#0b0d1a';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(r * 0.42, s * r * 0.36, r * 0.17, r * 0.27, s * 0.5, 0, TAU); ctx.fill(); }   // ojos rasgados
  ctx.beginPath(); ctx.ellipse(r * 0.78, 0, r * 0.14, r * 0.24 * (1 + Math.sin(t * 26) * 0.2), 0, 0, TAU); ctx.fill();   // boca que chilla
  ctx.restore();
}
function chSoulHit(b, e) {
  const a = Math.atan2(b.vy, b.vx);
  rkGlow(e.x, e.y, 30, 0.12, CH_SOUL); rkRing(e.x, e.y, 6, 36, 0.2, 2, CH_BLUE, 0);
  rfx({ k: 'chcut', x: e.x, y: e.y, a: a + Math.PI / 2, L: e.r * 2.6 + 12, life: 0.16 });
  chOrange(e.x, e.y, 4, a, 0.9, 260); chInk(e.x, e.y, 4, a, 0.9, 220);
}
function chSoulTrail() {   // salida, estela y final del alma (cada cliente con lo que ve)
  for (const b of bullets) {
    if (b.style !== 'chsoul' || b.dead) continue;
    if (!b._ch) {
      b._ch = { last: 0 }; chSoulTrack.push(b);
      const a = Math.atan2(b.vy, b.vx);
      rkGlow(b.x, b.y, 30 + b.r, 0.14, CH_SOUL); rkRing(b.x, b.y, 8, 26 + b.r * 1.5, 0.22, 3, CH_SOUL, 0);
      for (let i = 0; i < 8; i++) { const aa = a + Math.PI + rand(-1.1, 1.1), v = rand(80, 200); chMote(b.x, b.y, Math.cos(aa) * v, Math.sin(aa) * v, rand(0.3, 0.5), 2.5); }
      if (b.r > 12 && game) game.shake = Math.max(game.shake, 3);
    }
    b._ch.x = b.x; b._ch.y = b.y;
    if (OPT.fx !== 'bajo' && game.t - b._ch.last > 0.025) { b._ch.last = game.t; const a = Math.atan2(b.vy, b.vx) + Math.PI; chMote(b.x + Math.cos(a) * b.r, b.y + Math.sin(a) * b.r, Math.cos(a + rand(-0.6, 0.6)) * 60, Math.sin(a + rand(-0.6, 0.6)) * 60, rand(0.25, 0.4), rand(1.8, 3.2)); if (b.r > 12 && Math.random() < 0.3) chTendril(b.x, b.y, a + rand(-0.5, 0.5), rand(18, 30), 0.3, 3); }
  }
  for (let i = chSoulTrack.length - 1; i >= 0; i--) {   // al desaparecer se deshace en almas
    const b = chSoulTrack[i]; if (!b.dead && bullets.includes(b)) continue;
    chSoulTrack.splice(i, 1); const x = b._ch.x, y = b._ch.y;
    if (x === undefined) continue;
    rkGlow(x, y, 30 + b.r * 2, 0.18, CH_BLUE); rkRing(x, y, 4, 20 + b.r * 2, 0.25, 2, CH_SOUL, 0);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + rand(-0.2, 0.2), v = rand(60, 140); chMote(x, y, Math.cos(a) * v, Math.sin(a) * v, rand(0.35, 0.55), 2.6); }
  }
}
const chSoulTrack = [];

// ---------------------------------------------------------------- 3) ABISMO DESCENDENTE (C)
function chDiveCast() {   // mismo golpe de antes (radio 160, 80 de daño, aturde 0,6 s) sin los anillos genéricos
  coneHit(160, TAU, 80 * P.wDmg, 60, true).forEach(e => stun(e, 0.6));
  P.chDive = game.t;
}
function chDiveFx(Q, cx, cy) {
  const dt = game.t - Q.chDive; if (!(dt >= 0 && dt < 0.8)) return;
  const st = Q._ch || (Q._ch = {});
  if (st.dive === Q.chDive) return;
  st.dive = Q.chDive;
  for (let i = 0; i < 12; i++) rfx({ k: 'chfall', x: Q.x, y: Q.y, a: i / 12 * TAU + rand(-0.12, 0.12), R: rand(95, 130), life: 0.16 });   // el vacío se cierra sobre él justo antes de estallar
  rkGlow(Q.x, Q.y, 100, 0.22, CH_SOUL);
  rfx({ k: 'chshock', x: Q.x, y: Q.y, life: 0.42, R: 160 });   // onda blanca que llega justo al borde del golpe
  rfx({ k: 'chvoidring', x: Q.x, y: Q.y, life: 0.6, R: 150 });
  for (let i = 0; i < 10; i++) rfx({ k: 'chspike', x: Q.x, y: Q.y, a: i / 10 * TAU + rand(-0.15, 0.15), L: rand(55, 95), life: rand(0.22, 0.3) });   // púas de alma por el suelo
  for (let i = 0; i < 8; i++) chTendril(Q.x, Q.y, i / 8 * TAU + rand(-0.2, 0.2), rand(60, 110), 0.55, 6);
  kjCracks(Q.x, Q.y, 16, 140, 10, 1.5);
  kfx({ k: 'chcrater', x: Q.x, y: Q.y, life: 1.6, R: 60 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; kjDust(Q.x + Math.cos(a) * 30, Q.y + Math.sin(a) * 30, 20, 0.7, Math.cos(a) * 190, Math.sin(a) * 190); }
  for (let i = 0; i < 16; i++) { const a = rand(0, TAU), v = rand(120, 300); chMote(Q.x, Q.y, Math.cos(a) * v, Math.sin(a) * v, rand(0.4, 0.7), rand(2.5, 4)); }
  chInk(Q.x, Q.y, 10, undefined, 0, 260); game.shake = Math.max(game.shake, 9);
}

// ---------------------------------------------------------------- 4) DANZA DE ESPADAS (tajo ciclón)
function chCycGround(Q, cx, cy) {
  const st = Q._ch || (Q._ch = {}), on = chCyc(Q), x = Q.x - cx, y = Q.y - cy, g = ctx;
  if (on && !st.dance) {
    st.dance = { t0: game.t, last: 0 };
    rkGlow(Q.x, Q.y, 80, 0.2, CH_SOUL); rkRing(Q.x, Q.y, 10, 140, 0.4, 5, CH_SOUL, 0); rkRing(Q.x, Q.y, 10, 90, 0.3, 3, CH_BLUE, 0);
    game.shake = Math.max(game.shake, 5);
  }
  if (!on && st.dance) {   // remate: anillo y almas que salen despedidas
    st.dance = null; rkRing(Q.x, Q.y, 30, 150, 0.35, 5, CH_SOUL, 0); rkGlow(Q.x, Q.y, 90, 0.2, CH_SOUL);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, v = rand(160, 280); chMote(Q.x, Q.y, Math.cos(a) * v, Math.sin(a) * v, 0.5, 3); }
  }
  if (!on) return;
  const t = game.t - st.dance.t0, k = Math.min(1, t / 0.3, Q.ultBuff.t / 0.35), R = 130 * (Q.reachMult || 1);
  g.save();
  g.globalAlpha = 0.42 * k; g.fillStyle = '#05050a'; g.beginPath(); g.arc(x, y, R * 0.98, 0, TAU); g.fill();   // remolino de vacío
  g.lineCap = 'round';
  for (let arm = 0; arm < 5; arm++) {
    g.beginPath();
    for (let i = 0; i <= 18; i++) { const s = i / 18, a = arm * TAU / 5 - s * 2.6 + t * 9, r = 14 + s * R * 0.95; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.globalAlpha = 0.55 * k; g.strokeStyle = '#000000'; g.lineWidth = 5; g.stroke();
    g.globalAlpha = 0.12 * k; g.strokeStyle = `rgb(${CH_BLUE})`; g.lineWidth = 1.5; g.stroke();
  }
  for (let i = 0; i < 9; i++) {   // jirones de vacío fuera del círculo que giran hacia dentro
    const u = (t * 0.7 + i * 0.37) % 1, r = R * (1.75 - 0.6 * u), a0 = i * 0.7 + t * 3.2 + u * 1.2;
    g.globalAlpha = 0.32 * k * Math.sin(Math.PI * u); g.strokeStyle = '#000000'; g.lineWidth = 7 * (1 - u) + 2;
    g.beginPath(); g.arc(x, y, r, a0, a0 + 0.7 + 0.5 * u); g.stroke();
  }
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 22; i++) {   // almas sueltas que el ciclón se traga en espiral
    const u = (t * 0.85 + i * 0.618) % 1, r = R * (1.7 - 1.45 * u), a = i * 2.4 + u * 3.6 + t * 2.2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    g.globalAlpha = 0.8 * k * Math.sin(Math.PI * u); g.fillStyle = i % 3 ? `rgb(${CH_SOUL})` : `rgb(${CH_BLUE})`;
    g.beginPath(); g.arc(px, py, 1.6 + 1.4 * (1 - u), 0, TAU); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 0.5 * k; g.strokeStyle = `rgba(${CH_SOUL},.7)`; g.lineWidth = 1.5; g.setLineDash([10, 8]); g.lineDashOffset = -t * 120;   // hasta dónde llega
  g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); g.setLineDash([]);
  g.restore();
}
function chCycAir(Q, cx, cy) {
  if (!chCyc(Q)) return;
  const st = Q._ch, x = Q.x - cx, y = Q.y - cy, g = ctx, t = game.t - (st && st.dance ? st.dance.t0 : game.t), k = Math.min(1, t / 0.25, Q.ultBuff.t / 0.35), R = 130 * (Q.reachMult || 1), rot = game.t * 22;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let b = 0; b < 3; b++) {   // 3 estelas del aguijón que giran: media luna rellena que se apaga hacia atrás
    const lead = rot + b * TAU / 3;
    for (let j = 0; j < 4; j++) {
      const a1 = lead - j * 0.32, a0 = a1 - 0.42;
      g.globalAlpha = k * (0.7 - j * 0.16); g.fillStyle = j === 0 ? '#ffffff' : `rgb(${CH_BLUE})`;
      chCrescent(x, y, R * 0.95, R * (0.3 - j * 0.05), a0, a1, 1); g.fill();
    }
    g.globalAlpha = k; g.strokeStyle = '#ffffff'; g.lineWidth = 2.2;   // filo del aguijón en la punta
    g.beginPath(); g.moveTo(x + Math.cos(lead) * R * 0.62, y + Math.sin(lead) * R * 0.62); g.lineTo(x + Math.cos(lead) * R * 0.96, y + Math.sin(lead) * R * 0.96); g.stroke();
  }
  for (let i = 0; i < 6; i++) {   // viento
    const a = -rot * 0.6 + i * 1.7, rr = R * (0.35 + (i % 3) * 0.2);
    g.globalAlpha = k * 0.3; g.strokeStyle = '#e2e8f0'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, rr, a, a + 0.7); g.stroke();
  }
  g.globalAlpha = k * 0.4; g.drawImage(rkGlowSpr(CH_SOUL), x - 34, y - 34, 68, 68);
  g.restore();
  if (OPT.fx !== 'bajo' && game.t - (st.dance.last || 0) > 0.05) {   // almas que salen despedidas
    st.dance.last = game.t; const a = rot + rand(0, TAU), v = rand(140, 240);
    chMote(Q.x + Math.cos(a) * R * 0.8, Q.y + Math.sin(a) * R * 0.8, Math.cos(a + 1.4) * v, Math.sin(a + 1.4) * v, 0.35, 2.4);
  }
}

// ---------------------------------------------------------------- capas
function drawCabGround(cx, cy) {
  chSoulTrail();
  const g = ctx;
  for (const o of KFX) {   // cráter del abismo: grietas blancas que se apagan
    if (o.k !== 'chcrater') continue; const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    g.globalAlpha = 0.45 * (1 - f); g.fillStyle = '#05050a'; g.beginPath(); g.arc(x, y, o.R, 0, TAU); g.fill();
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * (1 - f) * (1 - f); g.drawImage(rkGlowSpr(CH_BLUE), x - o.R, y - o.R, o.R * 2, o.R * 2);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  for (const Q of players) { if (Q.dead || !Q.c || Q.c.id !== 'caballerito') continue; chCycGround(Q, cx, cy); if (Q.chDive !== undefined) chDiveFx(Q, cx, cy); }
}
function chStar(g, x, y, s, a) {   // estrella de 4 puntas muy finas
  g.save(); g.translate(x, y); g.rotate(a); g.beginPath();
  for (let i = 0; i < 4; i++) { const b = i * Math.PI / 2; g.lineTo(Math.cos(b) * s, Math.sin(b) * s); g.lineTo(Math.cos(b + 0.785) * s * 0.13, Math.sin(b + 0.785) * s * 0.13); }
  g.closePath(); g.fill(); g.restore();
}
function drawCabAir(cx, cy) {
  const g = ctx;
  for (const Q of players) if (!Q.dead && Q.c && Q.c.id === 'caballerito') chCycAir(Q, cx, cy);
  for (const o of RFX) {
    const k = o.k; if (k.charCodeAt(0) !== 99 || k.charCodeAt(1) !== 104) continue;   // 'ch'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (k === 'chink') { g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = '#05050a'; g.beginPath(); g.arc(x, y - (o.z || 0), o.s, 0, TAU); g.fill(); }
    else if (k === 'chinf') { g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = `rgb(${CH_INF})`; g.beginPath(); g.arc(x, y - (o.z || 0), o.s, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,237,213,.9)'; g.beginPath(); g.arc(x - o.s * 0.3, y - (o.z || 0) - o.s * 0.3, o.s * 0.35, 0, TAU); g.fill(); }
    else if (k === 'chwisp' && o.Q) { const p = rkOut(f), wx = o.sx + (o.Q.x - o.sx) * p - cx + Math.sin(o.t * 12 + o.ph) * 6, wy = o.sy + (o.Q.y - o.sy) * p - cy - Math.sin(Math.PI * p) * 20; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(Math.PI * f); g.drawImage(rkGlowSpr(CH_SOUL), wx - 9, wy - 9, 18, 18); g.globalCompositeOperation = 'source-over'; }
    else if (k === 'chmote') { const s = o.s * (1 - f * 0.6); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9 * (1 - f); g.drawImage(rkGlowSpr(CH_SOUL), x - s * 2.4, y - s * 2.4, s * 4.8, s * 4.8); g.globalCompositeOperation = 'source-over'; }
    else if (k === 'chtend') {   // zarcillo de vacío que se retuerce y se encoge
      const L = o.L * (f < 0.3 ? rkOut(f / 0.3) : 1 - (f - 0.3) / 0.7 * 0.6); g.globalAlpha = 0.85 * (1 - f); g.strokeStyle = '#05050a'; g.lineCap = 'round';
      g.beginPath(); for (let i = 0; i <= 8; i++) { const s = i / 8, w = Math.sin(s * 6 + o.t * 14 + o.ph) * 6 * s; g.lineTo(x + Math.cos(o.a) * L * s - Math.sin(o.a) * w, y + Math.sin(o.a) * L * s + Math.cos(o.a) * w); } g.lineWidth = o.w * (1 - f * 0.5); g.stroke();
    } else if (k === 'chvoidring') { const r = o.R * rkOut(f); g.globalAlpha = 0.8 * (1 - f); g.strokeStyle = '#05050a'; g.lineWidth = 12 * (1 - f) + 2; g.beginPath(); g.arc(x, y, r * 0.88, 0, TAU); g.stroke(); }
    else if (k === 'chshock') {   // onda blanca gruesa con borde azul
      const r = o.R * rkOut(f); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f;
      g.strokeStyle = `rgba(${CH_BLUE},.6)`; g.lineWidth = 18 * (1 - f) + 2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 6 * (1 - f) + 1; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.globalCompositeOperation = 'source-over';
    } else if (k === 'chspike') {   // púa de alma que sale por el suelo
      const p = rkOut(Math.min(1, f * 2.5)), L = o.L * p, w = 4 * (1 - f) + 0.6, ux = Math.cos(o.a), uy = Math.sin(o.a);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = '#f8fafc';
      g.beginPath(); g.moveTo(x + ux * L * 0.2 - uy * w, y + uy * L * 0.2 + ux * w); g.lineTo(x + ux * L, y + uy * L); g.lineTo(x + ux * L * 0.2 + uy * w, y + uy * L * 0.2 - ux * w); g.closePath(); g.fill();
      g.globalCompositeOperation = 'source-over';
    } else if (k === 'chfall') {   // raya de vacío que se cierra hacia el centro (la caída)
      const p = rkOut(f), r1 = o.R * (1 - p) + 10, r0 = r1 + 34 * (1 - f), ux = Math.cos(o.a), uy = Math.sin(o.a), w = 3.5 * (1 - f) + 0.8;
      g.globalAlpha = 0.85 * (1 - f * f); g.fillStyle = '#05070c';
      g.beginPath(); g.moveTo(x + ux * r0 - uy * w, y + uy * r0 + ux * w); g.lineTo(x + ux * r1, y + uy * r1); g.lineTo(x + ux * r0 + uy * w, y + uy * r0 - ux * w); g.closePath(); g.fill();
    } else if (k === 'chcut') {   // raya blanca que cruza al mob golpeado
      const L = o.L * (0.4 + 0.6 * rkOut(f * 3)), w = 4 * (1 - f) + 0.5, ux = Math.cos(o.a), uy = Math.sin(o.a);
      g.globalAlpha = 1 - f * f; g.fillStyle = '#ffffff';
      g.beginPath(); g.moveTo(x - ux * L, y - uy * L); g.lineTo(x - uy * w, y + ux * w); g.lineTo(x + ux * L, y + uy * L); g.lineTo(x + uy * w, y - ux * w); g.closePath(); g.fill();
    } else if (k === 'chstar') {
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = '#ffffff'; chStar(g, x, y, o.s * (0.6 + 0.6 * f), o.a + f * 0.6);
      if (o.big) { g.globalAlpha = (1 - f) * 0.8; g.drawImage(rkGlowSpr(CH_SOUL), x - o.s, y - o.s, o.s * 2, o.s * 2); }
      g.globalCompositeOperation = 'source-over';
    } else if (k === 'chting') {
      g.globalAlpha = Math.min(1, (1 - f) * 2.5); g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#0b0f17'; g.strokeText('¡TING!', x, y - 18 - f * 16); g.fillStyle = '#f8fafc'; g.fillText('¡TING!', x, y - 18 - f * 16); g.textAlign = 'left';
    }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- registro
Object.assign(HEROES.caballerito, { head: '#f4f6f8', suit: '#2a3242', line: '#1e2533', fist: '#2a3242', back: chHeroBack, weapon: chHeroWeapon, top: chHeroTop, face: chHeroFace });
