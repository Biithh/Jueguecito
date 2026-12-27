'use strict';
// =============================================================== Gema (Steven Universe): escudo de Rose, burbuja, curación y burbuja gigante
// Estética: rosa de Rose Quartz. Escudo con la rosa en relieve que gira dejando pétalos, burbujas de jabón rosas con
// reflejos irisados que se abollan donde empujan a los mobs y estallan en gotas, rosas que brotan del suelo al curar y,
// en la ulti, la estrella amarilla de la camiseta en el suelo. Solo visual: se dibuja a partir de P.pbub, las balas
// 'pshield' y las zonas 'bubble' rosas, así que los invitados del online lo ven igual (motores RFX y KFX).

const GM_PINK = '244,114,182', GM_LIGHT = '253,242,248', GM_HEAL = '134,239,172', GM_GOLD = '253,224,71';
const GM_IRIS = ['165,243,252', '253,224,71', '196,181,253'];   // reflejos irisados de la burbuja

// ---------------------------------------------------------------- sprites
function gmShieldSpr() {   // escudo de Rose: borde con lóbulos, cuerpo con volumen y la rosa en relieve en el centro
  return rkSpr('gmshield', 96, (g, S) => {
    const c = S / 2, R = S * 0.46; g.translate(c, c);
    g.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU, r = R * (1 + 0.035 * Math.cos(a * 12)); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath();
    let gr = g.createRadialGradient(-R * 0.35, -R * 0.35, R * 0.1, 0, 0, R); gr.addColorStop(0, '#fce7f3'); gr.addColorStop(0.55, '#f9a8d4'); gr.addColorStop(1, '#db2777');
    g.fillStyle = gr; g.fill(); g.lineWidth = S * 0.035; g.strokeStyle = '#831843'; g.stroke();
    g.strokeStyle = 'rgba(131,24,67,.55)'; g.lineWidth = S * 0.02; efCirc(g, 0, 0, R * 0.78);   // aro interior
    for (let k = 0; k < 8; k++) { const a = k * TAU / 8; g.fillStyle = 'rgba(190,24,93,.55)'; g.beginPath(); g.ellipse(Math.cos(a) * R * 0.66, Math.sin(a) * R * 0.66, R * 0.09, R * 0.045, a + 1.2, 0, TAU); g.fill(); }   // hojitas del aro
    for (let ring = 0; ring < 3; ring++) {   // rosa: tres vueltas de pétalos
      const n = 5 + ring, rr = R * (0.46 - ring * 0.13), off = ring * 0.6;
      for (let k = 0; k < n; k++) { const a = off + k * TAU / n; g.fillStyle = ring === 0 ? '#ec4899' : ring === 1 ? '#db2777' : '#be185d'; g.strokeStyle = '#831843'; g.lineWidth = S * 0.012; g.beginPath(); g.ellipse(Math.cos(a) * rr * 0.55, Math.sin(a) * rr * 0.55, rr * 0.55, rr * 0.38, a, 0, TAU); g.fill(); g.stroke(); }
    }
    g.fillStyle = '#9d174d'; g.beginPath(); g.arc(0, 0, R * 0.08, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-R * 0.42, -R * 0.5, R * 0.3, R * 0.12, -0.7, 0, TAU); g.fill();   // brillo
  });
}
function gmPetalSpr() { return rkSpr('gmpetal', 32, (g, S) => { g.translate(S / 2, S / 2); const gr = g.createLinearGradient(-S * 0.4, 0, S * 0.4, 0); gr.addColorStop(0, '#fbcfe8'); gr.addColorStop(1, '#db2777'); g.fillStyle = gr; g.beginPath(); g.moveTo(-S * 0.42, 0); g.quadraticCurveTo(-S * 0.1, -S * 0.36, S * 0.42, -S * 0.05); g.quadraticCurveTo(S * 0.05, S * 0.3, -S * 0.42, 0); g.fill(); g.strokeStyle = 'rgba(131,24,67,.5)'; g.lineWidth = 1.2; g.stroke(); }); }
function gmRoseSpr() {   // rosa vista desde arriba con hojas
  return rkSpr('gmrose', 64, (g, S) => {
    g.translate(S / 2, S / 2); const R = S * 0.3;
    for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 0.4; g.fillStyle = k % 2 ? '#15803d' : '#16a34a'; g.strokeStyle = '#14532d'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(Math.cos(a) * R * 1.05, Math.sin(a) * R * 1.05, R * 0.6, R * 0.28, a, 0, TAU); g.fill(); g.stroke(); }
    for (let ring = 0; ring < 4; ring++) { const n = 5, rr = R * (1 - ring * 0.22); for (let k = 0; k < n; k++) { const a = ring * 0.7 + k * TAU / n; g.fillStyle = ['#f472b6', '#ec4899', '#db2777', '#be185d'][ring]; g.strokeStyle = '#831843'; g.lineWidth = 1; g.beginPath(); g.ellipse(Math.cos(a) * rr * 0.45, Math.sin(a) * rr * 0.45, rr * 0.55, rr * 0.4, a, 0, TAU); g.fill(); g.stroke(); } }
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-R * 0.35, -R * 0.4, R * 0.25, R * 0.1, -0.7, 0, TAU); g.fill();
  });
}
function gmHeart(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.6, y - s * 1.2, x, y - s * 0.4); g.bezierCurveTo(x + s * 0.6, y - s * 1.2, x + s * 1.4, y - s * 0.1, x, y + s * 0.9); g.closePath(); }
function gmStar(g, x, y, R, r, rot) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r : R; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }
function gmTwinkle(g, x, y, s) { g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s); g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s); g.fill(); }

// ---------------------------------------------------------------- escudo (básico)
function gmPetals(x, y, n, sp, a0, spread) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = a0 === undefined ? Math.random() * TAU : a0 + rand(-spread, spread), v = sp * rand(0.4, 1.1); rfx({ k: 'gmpetal', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.08, life: rand(0.6, 1.1), rot: Math.random() * TAU, vr: rand(-8, 8), s: rand(7, 11), ph: Math.random() * TAU }); } }
function drawGmShield(b, x, y) {
  const g = ctx, R = 15, spin = game.t * 14, spr = gmShieldSpr(), sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 3; i >= 1; i--) { g.globalAlpha = 0.16 * (4 - i) / 3; g.drawImage(rkGlowSpr(GM_PINK), x - ux * i * 11 - R * 1.4, y - uy * i * 11 - R * 1.4, R * 2.8, R * 2.8); }   // estela rosa
  g.globalAlpha = 0.45; g.drawImage(rkGlowSpr(GM_PINK), x - R * 2.2, y - R * 2.2, R * 4.4, R * 4.4); g.restore();
  g.save(); g.globalAlpha = 0.28; g.translate(x - ux * 9, y - uy * 9); g.rotate(spin - 0.5); g.drawImage(spr, -R, -R, R * 2, R * 2); g.restore();   // imagen fantasma del giro
  g.save(); g.translate(x, y); g.rotate(spin); g.drawImage(spr, -R, -R, R * 2, R * 2); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, R + 1, spin * 0.5, spin * 0.5 + 0.9); g.stroke(); g.restore();   // destello del borde al girar
  if (Math.random() < 0.3) rfx({ k: 'gmpetal', x: x - ux * 10, y: y - uy * 10, vx: -ux * 40 + rand(-30, 30), vy: -uy * 40 + rand(-30, 30), drag: 0.1, life: rand(0.5, 0.8), rot: Math.random() * TAU, vr: rand(-8, 8), s: rand(6, 9), ph: Math.random() * TAU });
}
function gmShieldHit(b, e) {
  const a = Math.atan2(b.vy, b.vx), hx = e.x - Math.cos(a) * e.r * 0.6, hy = e.y - Math.sin(a) * e.r * 0.6;
  rfx({ k: 'gmhit', x: hx, y: hy, a, life: 0.22 }); rkGlow(hx, hy, 46, 0.16, GM_PINK); rkSparks(hx, hy, 4, 260, GM_LIGHT, a, 0.9); gmPetals(hx, hy, 3, 150, a, 1);
}
function gmCatch(Q) { const hx = Q.x + Math.cos(Q.angle) * 14, hy = Q.y + Math.sin(Q.angle) * 14; rkRing(hx, hy, 6, 26, 0.22, 3, GM_PINK, 0); rkGlow(hx, hy, 30, 0.14, GM_LIGHT); }
function gmShieldOut(Q) { for (const b of bullets) if (b.style === 'pshield' && b.o === Q && !b.dead) return true; return false; }
function drawGmHandShield(g) {   // el escudo en el brazo (o la mano vacía si está volando)
  const r = g.r;
  if (g.o.pl && gmShieldOut(g.o.pl)) { hhand(13, r * 0.55, SKIN.claro); return; }
  ctx.save(); ctx.translate(11, r * 0.62); ctx.rotate(0.3); ctx.drawImage(gmShieldSpr(), -10, -10, 20, 20); ctx.restore(); hhand(7, r * 0.62, SKIN.claro);
}

// ---------------------------------------------------------------- burbujas (habilidad y ulti)
function gmBubblePath(g, x, y, R, t, amp) { g.beginPath(); for (let i = 0; i <= 56; i++) { const a = i / 56 * TAU, r = R * (1 + amp * Math.sin(a * 3 + t * 9) + amp * 0.5 * Math.sin(a * 5 - t * 7) + 0.008 * Math.sin(a * 2 + t * 3)); i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); }
function drawGmBubbleBody(x, y, R, t, amp, al, sidX, sidY) {   // película de jabón rosa con volumen, reflejos irisados y brillos
  const g = ctx;
  g.save(); g.globalAlpha = al; gmBubblePath(g, x, y, R, t, amp);
  const gr = g.createRadialGradient(x - R * 0.3, y - R * 0.35, R * 0.05, x, y, R * 1.02); gr.addColorStop(0, 'rgba(253,242,248,.16)'); gr.addColorStop(0.7, 'rgba(244,114,182,.06)'); gr.addColorStop(0.92, 'rgba(236,72,153,.22)'); gr.addColorStop(1, 'rgba(251,207,232,.55)');
  g.fillStyle = gr; g.fill();
  const peli = rkSpr('gmpelicula', 512, (q, N) => { q.translate(N / 2, N / 2); const C = q.createConicGradient(0.6, 0, 0), T = ['255,150,205', '255,214,170', '190,240,255', '214,180,255', '255,120,190', '255,230,240', '170,225,255', '255,150,205']; T.forEach((c, i) => C.addColorStop(i / 7, `rgb(${c})`)); q.fillStyle = C; q.beginPath(); q.arc(0, 0, N / 2, 0, TAU); q.fill(); q.globalCompositeOperation = 'destination-in'; const G = q.createRadialGradient(0, 0, N * 0.2, 0, 0, N / 2); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(0.62, 'rgba(0,0,0,.1)'); G.addColorStop(0.86, 'rgba(0,0,0,.34)'); G.addColorStop(0.955, 'rgba(0,0,0,.85)'); G.addColorStop(0.985, 'rgba(0,0,0,1)'); G.addColorStop(1, 'rgba(0,0,0,.0)'); q.fillStyle = G; q.fillRect(-N / 2, -N / 2, N, N); });   // película irisada: más densa hacia el canto, como una pompa de verdad
  g.save(); g.clip(); g.translate(x, y); g.rotate(t * 0.35); g.globalAlpha = al * 0.8; g.drawImage(peli, -R * 1.01, -R * 1.01, R * 2.02, R * 2.02); g.globalCompositeOperation = 'lighter'; g.rotate(-t * 0.8); g.globalAlpha = al * 0.35; g.drawImage(peli, -R * 1.01, -R * 1.01, R * 2.02, R * 2.02); g.restore();
  { const L = g.createLinearGradient(x - R * 0.7, y - R * 0.7, x + R * 0.7, y + R * 0.7); L.addColorStop(0, 'rgba(255,255,255,.95)'); L.addColorStop(0.45, 'rgba(255,190,225,.45)'); L.addColorStop(1, 'rgba(160,30,100,.6)'); g.strokeStyle = L; g.lineWidth = clamp(R * 0.012, 1.4, 2.6); g.stroke(); }   // canto fino, encendido por la luz y oscuro en la sombra
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';   // reflejos irisados que giran por el borde
  for (let i = 0; i < 3; i++) { const a0 = t * (0.7 + i * 0.25) * (i % 2 ? -1 : 1) + i * 2.1 + (sidX || 0); g.strokeStyle = `rgba(${GM_IRIS[i]},.55)`; g.lineWidth = Math.max(2, R * 0.025); g.beginPath(); g.arc(x, y, R * 0.965, a0, a0 + 0.9); g.stroke(); }
  const luna = (a0, a1, r1, gr0, al1) => {   // reflejo de ventana: media luna que sigue la curva de la esfera y se funde en las puntas
    const n = 18, am = (a0 + a1) / 2, L = g.createLinearGradient(x + Math.cos(am) * R * r1, y + Math.sin(am) * R * r1, x + Math.cos(am) * R * (r1 - gr0), y + Math.sin(am) * R * (r1 - gr0));
    L.addColorStop(0, `rgba(255,255,255,${al1})`); L.addColorStop(1, 'rgba(255,240,250,0)'); g.fillStyle = L; g.beginPath();
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, r = R * (r1 + 0.012 * Math.sin(a * 5 + t * 3)); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    for (let i = n; i >= 0; i--) { const u = i / n, a = a0 + (a1 - a0) * u, r = R * (r1 - gr0 * Math.sin(Math.PI * u)); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); };
  luna(-2.98, -1.78, 0.91, 0.15, 0.7); luna(-1.66, -1.42, 0.91, 0.045, 0.6); luna(0.4, 1.2, 0.91, 0.08, 0.35);
  if (OPT.fx !== 'bajo' && R > 60) for (let i = 0; i < 5; i++) { const a = t * 0.22 * (i % 2 ? 1 : -1) + i * 1.31 + (sidY || 0), d = R * (0.72 + 0.1 * Math.sin(t * 0.6 + i)), s = R * 0.42; g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.rotate(a + Math.PI / 2); g.globalAlpha = al * 0.16; g.drawImage(cdSoft(GM_IRIS[i % 3]), -s, -s * 0.36, s * 2, s * 0.72); g.restore(); }   // aguas de jabón que resbalan por la película
  g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { const a = (sidY || 0) + i * 1.7 + t * 0.4, tw = Math.max(0, Math.sin(t * 3 + i * 2.3)); if (tw > 0.1) gmTwinkle(g, x + Math.cos(a) * R * 0.85, y + Math.sin(a) * R * 0.85, 2 + tw * R * 0.035); }   // destellos
  g.restore();
}
function drawGmDents(x0, y0, R, cx, cy, al) {   // la burbuja se aboya y brilla donde empuja a un mob
  const g = ctx; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const e of enemies) { if (e.dead) continue; const dx = e.x - x0, dy = e.y - y0, d = Math.hypot(dx, dy); if (d > R + e.r + 8 || d < R - e.r - 8) continue; const a = Math.atan2(dy, dx), k = 1 - Math.abs(d - R - e.r * 0.5) / (e.r + 10), w = (e.r + 8) / R; g.globalAlpha = al * clamp(k, 0.2, 1); efArco(g, x0 - cx, y0 - cy, R + 2, 0.35, '#ff9ccf', al * clamp(k, 0.2, 1) * 0.9, a, w * 3); g.drawImage(rkGlowSpr(GM_PINK), e.x - cx - Math.cos(a) * e.r - 16, e.y - cy - Math.sin(a) * e.r - 16, 32, 32); }
  g.restore();
}
function gmPop(x, y, R, big) {
  rkRing(x, y, R * 0.9, R * 1.3, big ? 0.45 : 0.3, big ? 6 : 3, GM_LIGHT, 0); rkGlow(x, y, R * 1.2, big ? 0.3 : 0.2, GM_PINK);
  const n = OPT.fx === 'bajo' ? (big ? 18 : 8) : big ? 40 : 16;
  for (let i = 0; i < n; i++) { const a = i / n * TAU + rand(-0.1, 0.1), v = rand(120, big ? 380 : 240); rfx({ k: 'gmdrop', x: x + Math.cos(a) * R, y: y + Math.sin(a) * R, z: 8, vz: rand(40, 140), g: 500, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.15, life: rand(0.35, 0.7), s: rand(1.5, big ? 4 : 3), rgb: GM_IRIS[i % 3] }); }
  gmPetals(x, y, big ? 14 : 5, big ? 260 : 150);
  rfx({ k: 'gmpop', x, y: y - R * (big ? 0.2 : 0.9), life: 0.55, s: big ? 1.6 : 0.9 });
  if (big) game.shake = Math.max(game.shake, 8);
}
function drawGmBubble(Q, cx, cy) {   // burbuja personal (habilidad)
  if (!Q._gmb) { Q._gmb = { t0: game.t }; const gx = Q.x + Math.cos(Q.angle) * 4, gy = Q.y + Math.sin(Q.angle) * 4; rkGlow(gx, gy, 70, 0.3, GM_PINK); rkRing(gx, gy, 4, 60, 0.3, 4, GM_LIGHT, 0); gmPetals(Q.x, Q.y, 5, 160); }
  const age = game.t - Q._gmb.t0, R0 = Q.r + 32, sc = rkBack(Math.min(1, age / 0.28)), end = Q.pbub < 0.6 ? 1 - Q.pbub / 0.6 : 0;
  const R = R0 * sc, amp = 0.07 * Math.exp(-age * 4) + 0.012 + end * 0.03, al = end ? 0.75 + 0.25 * Math.sin(game.t * 40) : 1, x = Q.x - cx, y = Q.y - cy;
  if (age < 0.25) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - age / 0.25; ctx.drawImage(rkGlowSpr(GM_PINK), x - 30, y - 30, 60, 60); ctx.restore(); }   // la gema de la tripa se enciende
  drawGmBubbleBody(x, y, R, game.t, amp, al, Q.x * 0.01, Q.y * 0.01);
  drawGmDents(Q.x, Q.y, R, cx, cy, al);
}
function gmPetaloCristal(i) {   // pétalo tallado de la rosa grande: tres caras de cristal, canto encendido y nervio (i: vuelta, de fuera adentro)
  return rkSpr('gmpc' + i, 192, (g, S) => {
    g.translate(0, S / 2); const L = S * 0.96, w = S * 0.46, T = [['#ffd3e8', '#f27cb4', '#c13a82'], ['#ffc2df', '#ea5fa3', '#a92b72'], ['#ffb0d4', '#d9478f', '#8d1f60']][i];
    const forma = () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.2, -w * 0.75, L * 0.62, -w * 1.12, L * 0.9, -w * 0.42); g.quadraticCurveTo(L * 0.94, -w * 0.12, L, 0); g.quadraticCurveTo(L * 0.94, w * 0.12, L * 0.9, w * 0.42); g.bezierCurveTo(L * 0.62, w * 1.12, L * 0.2, w * 0.75, 0, 0); g.closePath(); };
    g.save(); forma(); g.clip(); const cara = (p, c, o) => { g.globalAlpha = o; g.fillStyle = c; g.beginPath(); for (const [x, y] of p) g.lineTo(x * L, y * w); g.closePath(); g.fill(); };
    cara([[0, 0], [1, -1.2], [1, 1.2]], T[1], 0.62); cara([[0, 0], [0.5, -1.2], [1, -1.2], [0.66, -0.16]], T[0], 0.7); cara([[0, 0], [0.66, 0.2], [1, 1.2], [0.4, 1.2]], T[2], 0.62); cara([[0.66, -0.16], [1, -0.7], [1, 0.1]], '#fff2f9', 0.62); cara([[0.66, 0.2], [1, 0.1], [1, 0.75]], T[1], 0.7);
    const G = g.createLinearGradient(0, 0, L, 0); G.addColorStop(0, 'rgba(90,10,60,.55)'); G.addColorStop(0.45, 'rgba(90,10,60,0)'); g.globalAlpha = 1; g.fillStyle = G; g.fillRect(0, -w * 1.3, L, w * 2.6); g.restore();
    g.lineJoin = 'round'; g.globalAlpha = 0.9; g.strokeStyle = 'rgba(255,240,248,.9)'; g.lineWidth = S * 0.014; forma(); g.stroke(); g.globalAlpha = 0.5; g.lineWidth = S * 0.008; g.beginPath(); g.moveTo(L * 0.08, 0); g.lineTo(L * 0.66, -w * 0.02); g.lineTo(L * 0.97, 0); g.stroke();
  });
}
function gmRosaCristal(g, x, y, R, t, al) {   // la rosa de Rose Quartz en el suelo: tres vueltas de pétalos que se abren una tras otra y un destello que las recorre
  for (let v = 0; v < 3; v++) { const n = 9 - v * 2, im = gmPetaloCristal(v), r0 = R * [0.88, 0.62, 0.38][v], gi = t * 0.05 * (v % 2 ? -1 : 1) + v * 0.4;
    for (let k = 0; k < n; k++) { const op = rkBack(clamp((t - 0.12 - v * 0.14 - k * 0.025) / 0.4, 0, 1)); if (op <= 0) continue; const a = gi + k * TAU / n, L = r0 * op, W = r0 * 0.92 * (0.4 + 0.6 * op), br = Math.max(0, Math.cos(a - t * 1.6));
      g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = al * (0.42 + 0.34 * br * br * br); g.drawImage(im, 0, -W / 2, L, W); g.restore(); } }
}
function drawGmBigBubble(z, cx, cy) {   // burbuja gigante (ulti): z.t y z.seed vienen sincronizados
  const t = z.t, x = z.x - cx, y = z.y - cy, sc = rkBack(Math.min(1, t / 0.45)), endF = clamp((t - (z.life - 1.2)) / 1.2, 0, 1), R = z.r * sc;
  if (!z._gm) { z._gm = 1; rkGlow(z.x, z.y, 300, 0.4, GM_PINK); rkRing(z.x, z.y, 20, z.r * 1.15, 0.6, 8, GM_LIGHT, 0); gmPetals(z.x, z.y, 16, 320); game.shake = Math.max(game.shake, 6); }
  const amp = 0.06 * Math.exp(-t * 3) + endF * 0.025, al = endF > 0 ? 0.8 + 0.2 * Math.sin(t * (20 + endF * 30)) : 1, g = ctx;
  // suelo: luz rosa y la estrella amarilla de la camiseta
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.22 * al * Math.min(1, t * 3); g.drawImage(rkGlowSpr(GM_PINK), x - R, y - R, R * 2, R * 2);
  g.globalCompositeOperation = 'source-over'; gmRosaCristal(g, x, y, R, t, al); g.globalCompositeOperation = 'lighter';
  efEstrella(g, x, y, R * 0.17, t * 0.15, GM_GOLD, Math.min(1, t * 2) * al * (0.8 + 0.2 * Math.sin(t * 2.4)));
  const hp = (t % 1.2) / 1.2; g.globalAlpha = 0.35 * (1 - hp) * al; g.strokeStyle = `rgb(${GM_HEAL})`; g.lineWidth = 3; efCirc(g, x, y, R * (0.15 + 0.8 * rkOut(hp)));   // pulso de curación
  g.restore();
  // pétalos que flotan dentro (posiciones deterministas)
  const ps = gmPetalSpr(), n = OPT.fx === 'bajo' ? 6 : 12;
  for (let i = 0; i < n; i++) { const s0 = (z.seed || 0) * 13 + i * 7.31, a = s0 + t * (0.25 + (i % 3) * 0.08) * (i % 2 ? 1 : -1), d = R * (0.25 + 0.6 * ((s0 * 0.37) % 1)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + Math.sin(t * 1.5 + i) * 6; g.save(); g.globalAlpha = 0.75 * al * Math.min(1, t * 2); g.translate(px, py); g.rotate(s0 + t * (1 + i % 3)); g.scale(1, 0.6 + 0.4 * Math.sin(t * 3 + i)); g.drawImage(ps, -7, -7, 14, 14); g.restore(); }
  { const rs = gmRoseSpr(), m = OPT.fx === 'bajo' ? 12 : 26; for (let i = 0; i < m; i++) { const q = i + (z.seed || 0) * 9, a = i / m * TAU + srnd(i, 41) * 0.14, op = rkBack(clamp((t - 0.25 - 0.02 * i) / 0.4, 0, 1)); if (op <= 0) continue; const s = (17 + 15 * srnd(i, 42)) * op * z.r / 230, d = R * (0.9 + 0.05 * srnd(i, 43)); g.save(); g.globalAlpha = al; g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.rotate(q * 1.7 + Math.sin(t * 1.4 + i) * 0.06); g.drawImage(rs, -s / 2, -s / 2, s, s); g.restore(); } }   // seto de rosas que brota junto a la pared
  drawGmBubbleBody(x, y, R, t, amp, al, z.seed, z.seed * 2);
  drawGmDents(z.x, z.y, R, cx, cy, al);
  if (z.maxHp) drawCracks(x, y, z, '#fdf2f8');
  if (Math.random() < 0.12) for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, z.x, z.y) < R * R) rfx({ k: 'gmplus', x: Q.x + rand(-14, 14), y: Q.y - 10, life: 0.8 });   // se ve que cura
}

// ---------------------------------------------------------------- curación mágica (C): rosas que brotan, corazones y destellos
function gmHealFx() {
  const x = P.x, y = P.y;
  rkGlow(x, y, 90, 0.4, GM_PINK); rkRing(x, y, 10, 110, 0.5, 5, GM_HEAL, 0); rkRing(x, y, 6, 70, 0.35, 3, GM_LIGHT, 0);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; rfx({ k: 'gmspark', x, y, a, d0: 70, life: 0.45 }); }   // destellos que se meten en Gema
  const nr = OPT.fx === 'bajo' ? 4 : 7; for (let i = 0; i < nr; i++) { const a = i / nr * TAU + rand(-0.2, 0.2), d = rand(38, 72); kfx({ k: 'gmrose', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, life: 2.4, dl: i * 0.05, s: rand(0.8, 1.15), rot: Math.random() * TAU }); }
  for (let i = 0; i < 6; i++) rfx({ k: 'gmheart', x: x + rand(-22, 22), y: y + rand(-10, 10), vy: rand(-60, -35), vx: rand(-15, 15), life: rand(0.9, 1.3), s: rand(4, 6.5), ph: Math.random() * TAU, t: 0 });
  gmPetals(x, y, 8, 180); rfx({ k: 'gmaura', x, y, o: P, life: 1.2 });
  for (let i = 0; i < 8; i++) rfx({ k: 'gmplus', x: x + rand(-18, 18), y: y + rand(-8, 12), life: 0.7 + i * 0.08 });
}

// ---------------------------------------------------------------- capas
const GM_SEEN = new Map();   // burbujas gigantes vistas: si desaparecen, estallan
function drawGemaGround(cx, cy) {
  const g = ctx, rs = gmRoseSpr();
  for (const o of KFX) if (o.k === 'gmrose') {
    const tt = o.t - o.dl; if (tt < 0) continue; const op = rkBack(Math.min(1, tt / 0.35)), f = o.t / o.life, al = f > 0.75 ? 1 - (f - 0.75) / 0.25 : 1, s = 36 * o.s * op;
    g.save(); g.globalAlpha = al; g.translate(o.x - cx, o.y - cy); g.rotate(o.rot + (1 - op) * 2); g.drawImage(rs, -s / 2, -s / 2, s, s); g.restore();
  }
  g.globalAlpha = 1;
}
function drawGemaAir(cx, cy) {
  const g = ctx;
  for (const Q of players) if (Q._gmb && !(Q.pbub > 0)) { Q._gmb = null; if (!Q.dead) gmPop(Q.x, Q.y, Q.r + 32, false); }
  for (const [sid, s] of GM_SEEN) s.seen = false;
  for (const z of zones) if (z.type === 'bubble' && z.pink) { const s = GM_SEEN.get(z.sid); if (s) { s.seen = true; s.x = z.x; s.y = z.y; } else GM_SEEN.set(z.sid, { x: z.x, y: z.y, r: z.r, seen: true }); }
  for (const [sid, s] of GM_SEEN) if (!s.seen) { GM_SEEN.delete(sid); if (!game.lobby) gmPop(s.x, s.y, s.r, true); }
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 103 || o.k.charCodeAt(1) !== 109) continue;   // solo las 'gm…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'gmpetal') { g.save(); g.globalAlpha = Math.min(1, (1 - f) * 2.5); g.translate(x + Math.sin(o.t * 6 + o.ph) * 4, y); g.rotate(o.rot); g.scale(1, 0.55 + 0.45 * Math.sin(o.t * 9 + o.ph)); g.drawImage(gmPetalSpr(), -o.s / 2, -o.s / 2, o.s, o.s); g.restore(); }
    else if (o.k === 'gmhit') { const sc = rkOut(f) * 1.2 + 0.4; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = `rgb(${GM_LIGHT})`; gmStar(g, x, y, 16 * sc, 6 * sc, o.a); g.fill(); g.fillStyle = `rgb(${GM_PINK})`; gmStar(g, x, y, 9 * sc, 3.5 * sc, o.a + 0.3); g.fill(); g.restore(); }
    else if (o.k === 'gmdrop') { const yy = y - o.z; g.globalAlpha = Math.min(1, (1 - f) * 2.5); lgGota(g, x, yy, o.s, o.vx, (o.vy || 0) - (o.vz || 0), rgbHex(o.rgb), 1); }
    else if (o.k === 'gmpop') { const sc = (f < 0.2 ? rkBack(f / 0.2) : 1) * o.s, al = f > 0.55 ? 1 - (f - 0.55) / 0.45 : 1; g.save(); g.translate(x, y - f * 16); g.scale(sc, sc); g.rotate(-0.12); g.globalAlpha = al; g.font = '900 20px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = '#831843'; g.strokeText('¡POP!', 0, 0); g.fillStyle = '#fce7f3'; g.fillText('¡POP!', 0, 0); g.textBaseline = 'alphabetic'; g.restore(); }
    else if (o.k === 'gmplus') { g.globalAlpha = Math.sin(f * Math.PI); g.fillStyle = `rgb(${GM_HEAL})`; g.strokeStyle = '#14532d'; g.lineWidth = 1; const yy = y - f * 26; g.fillRect(x - 1.5, yy - 5, 3, 10); g.fillRect(x - 5, yy - 1.5, 10, 3); }
    else if (o.k === 'gmspark') { const d = o.d0 * (1 - rkOut(f)), px = x + Math.cos(o.a + f * 2) * d, py = y + Math.sin(o.a + f * 2) * d; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f * 0.5; g.fillStyle = '#fff'; gmTwinkle(g, px, py, 5 * (1 - f) + 2); g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(GM_PINK), px - 10, py - 10, 20, 20); g.restore(); }
    else if (o.k === 'gmaura') { const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, al = Math.min(1, f * 8) * (1 - f); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 * al; g.drawImage(rkGlowSpr(GM_HEAL), qx - 36, qy - 36, 72, 72); g.globalAlpha = 0.5 * al; g.drawImage(rkGlowSpr(GM_PINK), qx - 26, qy - 26, 52, 52); g.restore(); }   // Gema brilla mientras se cura
    else if (o.k === 'gmheart') { const al = Math.min(1, f * 6, (1 - f) * 2.5), sc = f < 0.15 ? rkBack(f / 0.15) : 1, xx = x + Math.sin(o.t * 5 + o.ph) * 5; g.globalAlpha = al; g.fillStyle = '#f472b6'; g.strokeStyle = '#831843'; g.lineWidth = 1.5; gmHeart(g, xx, y, o.s * sc); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(xx - o.s * 0.4, y - o.s * 0.3, o.s * 0.2, 0, TAU); g.fill(); }
  }
  g.globalAlpha = 1;
}
