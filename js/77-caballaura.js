'use strict';
// =============================================================== Caballaura (The Aura Farmer, Horror Skunx): ficha nueva y efectos
// Caballo marrón con tupé negro, gafas de aviador doradas y sonrisa enorme; traje azul con hombreras gigantes, camisa
// roja de lunares y cadena de oro. Su aura es fuego morado que crece con el aura que lleva: lenguas de llama alrededor
// del cuerpo, chispas doradas al posar (farmear) y un aviso al pasar cada 25. Cascos: puñetazo con estela y herradura
// de aura que se estampa en el mob; con mucha aura lanza medias lunas de fuego morado. Pose épica: foco desde arriba,
// flashes de cámara, estallido de llamas, onda hasta el radio real y «+1000 AURA». Aura infinita: anillo de llamas en el
// radio real del daño (150), suelo morado, chispazos y mobs ardiendo. Solo visual: daño y tiempos no cambian.

const CB_P = '168,85,247', CB_L = '233,213,255', CB_G = '250,204,21', CB_W = '255,255,255';

function cbFlameSpr(rgb, dark) {   // lengua de fuego (base abajo, punta arriba, con una lamida a un lado); dark = capa oscura de debajo
  return rkSpr('cbf' + rgb + (dark ? 'd' : ''), 96, (g, S) => {
    const W = S / 2, fl = (w, top, a, c, lick) => {
      g.beginPath(); g.moveTo(W + lick, top);
      g.bezierCurveTo(W + w * 0.35 + lick, S * 0.28, W + w * 1.05, S * 0.5, W + w * 0.8, S * 0.8); g.quadraticCurveTo(W + w * 0.5, S, W, S * 0.99); g.quadraticCurveTo(W - w * 0.5, S, W - w * 0.8, S * 0.8);
      g.bezierCurveTo(W - w * 1.1, S * 0.55, W - w * 0.2, S * 0.42, W - w * 0.45 + lick * 0.4, S * 0.3); g.quadraticCurveTo(W - w * 0.1, S * 0.36, W + lick, top); g.closePath();
      const gr = g.createLinearGradient(0, top, 0, S); gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(0.35, `rgba(${c},${a * 0.75})`); gr.addColorStop(1, `rgba(${c},${a})`); g.fillStyle = gr; g.fill(); };
    if (dark) { fl(S * 0.4, 0, 0.85, '46,16,101', S * 0.06); return; }
    fl(S * 0.38, 0, 0.7, '126,34,206', S * 0.06); fl(S * 0.28, S * 0.14, 0.85, rgb, S * 0.03); fl(S * 0.16, S * 0.42, 0.85, CB_L, 0); fl(S * 0.07, S * 0.68, 0.9, CB_W, 0);
  });
}
function cbDiscSpr() { return rkSpr('cbdisc', 256, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(88,28,135,.08)'); gr.addColorStop(0.7, 'rgba(126,34,206,.14)'); gr.addColorStop(0.92, 'rgba(168,85,247,.4)'); gr.addColorStop(1, 'rgba(168,85,247,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); }); }
// n lenguas de fuego en corro (centro x,y), saliendo desde d, largo L, ancho W; ph mueve el parpadeo
function cbTongues(g, x, y, n, d, L, W, t, al, rgb, ph) {
  const spr = cbFlameSpr(rgb || CB_P), dk = cbFlameSpr(rgb || CB_P, 1), low = OPT.fx === 'bajo';
  for (const pass of low ? [1] : [0, 1]) {   // 0: cuerpo oscuro (normal) que da contraste; 1: fuego que suma luz
    g.save(); g.globalCompositeOperation = pass ? 'lighter' : 'source-over';
    for (let k = 0; k < n; k++) {
      const th = k * TAU / n + (ph || 0) + Math.sin(t * 2 + k * 1.7) * 0.08, l = L * (0.7 + 0.3 * Math.sin(t * 13 + k * 2.3)) * (0.85 + 0.15 * Math.sin(t * 7.1 + k * 4.1)) * (pass ? 1 : 1.12), sk = Math.sin(t * 9 + k * 3.3) * 0.12;
      g.globalAlpha = al * (pass ? 1 : 0.55); g.save(); g.translate(x + Math.cos(th) * d, y + Math.sin(th) * d); g.rotate(th + Math.PI / 2); g.transform(1, 0, sk, 1, 0, 0); if (k % 2) g.scale(-1, 1); g.drawImage(pass ? spr : dk, -W / 2, -l * 0.92, W, l); g.restore();
    }
    g.restore();
  }
}
function cbShoe(g, s, lw) { g.lineCap = 'round'; g.lineWidth = lw; g.beginPath(); g.arc(0, 0, s, -2.35, 2.35); g.stroke(); }   // herradura (abierta hacia atrás)
function cbTxt(x, y, txt, s, gold) { rfx({ k: 'cbtxt', x, y, txt, s, gold: gold ? 1 : 0, life: 1.15 }); }

// ---------------------------------------------------------------- cascos (básico)
function cbHoof(hits) {
  const Q = P, a = Q.angle, au = (Q.aura || 0) / 100, inf = Q.auraInf > 0;
  for (const e of hits) {
    rfx({ k: 'cbshoe', x: e.x - Math.cos(a) * e.r * 0.2, y: e.y - Math.sin(a) * e.r * 0.2, a, s: e.r * (0.7 + au * 0.35), life: 0.34, pow: 1 });
    rkSparks(e.x, e.y, 3 + Math.round(au * 3), 260, inf || au > 0.5 ? CB_P : CB_L, a, 0.8); rkGlow(e.x, e.y, 26 + au * 26, 0.12, CB_P);
    if (Math.random() < 0.35 + au * 0.4) rfx({ k: 'cbtw', x: e.x + rand(-8, 8), y: e.y + rand(-8, 8), vx: 0, vy: -30, life: 0.45, gold: 1 });
  }
  if (hits.length) game.shake = Math.max(game.shake, 2 + au * 2);
}
function cbHoofSlash(s, x, y, f, R, fl) {   // estela del puñetazo: media luna con aura; la mano la dibuja la ficha
  const Q = s.o || P, au = Q ? (Q.aura || 0) / 100 : 0, inf = Q && Q.auraInf > 0, g = ctx, p = rkOut(Math.min(1, f * 3)), L = R * 0.92;
  g.translate(x, y); g.rotate(s.ang); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  const al = (1 - f) * (0.8 + au * 0.2), oy = 7 * fl;
  for (const [w, a2, c] of [[13, 0.22, CB_P], [6, 0.55, inf ? CB_L : CB_P], [2, 0.9, CB_W]]) { g.globalAlpha = al * a2; g.strokeStyle = `rgb(${c})`; g.lineWidth = w; g.beginPath(); g.moveTo(10, oy); g.quadraticCurveTo(L * 0.5, oy * 1.6, 10 + (L - 10) * p, oy * 0.3); g.stroke(); }
  if (f > 0.18) {   // golpe de aire en la punta: herradura que se abre
    const q = (f - 0.18) / 0.82; g.save(); g.translate(L, oy * 0.3); g.globalAlpha = (1 - q) * (0.6 + au * 0.4); g.strokeStyle = `rgb(${CB_P})`; cbShoe(g, 8 + q * 16, 5 * (1 - q) + 1); g.strokeStyle = `rgb(${CB_G})`; g.globalAlpha *= 0.8; cbShoe(g, 6 + q * 13, 1.5); g.restore();
  }
  return true;
}
function drawCbWave(b, x, y, a) {   // media luna de fuego morado (ondas con mucha aura, ulti y C)
  const g = ctx, R = b.r * 2.1, t = game.t;
  g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  g.globalAlpha = 0.3; g.drawImage(rkGlowSpr(CB_P), -R * 1.4, -R * 1.4, R * 2.8, R * 2.8);
  const spr = cbFlameSpr(CB_P);
  for (let k = -2; k <= 2; k++) { const th = k * 0.36, px = -R * 0.55 + Math.cos(th) * R, py = Math.sin(th) * R, l = R * (0.9 + 0.35 * Math.sin(t * 22 + k * 2)); g.globalAlpha = 0.65; g.save(); g.translate(px, py); g.rotate(th * 0.4 - Math.PI / 2 - Math.PI); g.drawImage(spr, -R * 0.3, -l * 0.9, R * 0.6, l); g.restore(); }   // llamas que se quedan atrás
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.6; g.strokeStyle = '#3b0764'; g.lineWidth = R * 0.7; g.beginPath(); g.arc(-R * 0.55, 0, R, -0.85, 0.85); g.stroke(); g.globalCompositeOperation = 'lighter';   // cuerpo oscuro: contraste en suelos claros
  for (const [w, a2, c] of [[R * 0.5, 0.6, CB_P], [R * 0.22, 0.6, CB_L], [R * 0.07, 0.85, CB_W]]) { g.globalAlpha = a2; g.strokeStyle = `rgb(${c})`; g.lineWidth = w; g.beginPath(); g.arc(-R * 0.55, 0, R, -0.85, 0.85); g.stroke(); }
  g.restore();
  if (Math.random() < 0.4) rfx({ k: 'cbember', x: b.x + rand(-R, R) * 0.5, y: b.y + rand(-R, R) * 0.5, vx: -Math.cos(a) * 60 + rand(-30, 30), vy: -Math.sin(a) * 60 + rand(-30, 30), drag: 0.2, life: rand(0.3, 0.5) });
}

// ---------------------------------------------------------------- Pose épica, subidas de aura, Aura infinita
function cbPoseStart(Q) {
  const R = 200 * (Q.poseBig || 1);
  rfx({ k: 'cbgpose', o: Q, x: Q.x, y: Q.y, R, life: 1.0 });
  rkRing(Q.x, Q.y, 24, R, 0.42, 12, CB_P, 0); rkRing(Q.x, Q.y, 16, R * 0.97, 0.36, 3, CB_W, 0); rkGlow(Q.x, Q.y, 120, 0.3, CB_P);
  for (let i = 0; i < 7; i++) { const o = rfx({ k: 'cbflash', x: Q.x + rand(-85, 85), y: Q.y + rand(-75, 45), life: 0.24 }); o.t = -i * 0.08 - 0.05; }   // flashes de cámara
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, Q.x, Q.y) < (R + e.r) ** 2) { const a = Math.atan2(e.y - Q.y, e.x - Q.x); rfx({ k: 'cbshoe', x: e.x, y: e.y, a, s: e.r * 1.4, life: 0.4 }); rkSparks(e.x, e.y, 3, 220, CB_P, a, 0.6); }
  cbTxt(Q.x, Q.y - 64, '+1000 AURA', 1.25, true);
  if (Q === me) cbOverlay.t0 = game.t, cbOverlay.d = 0.9;
}
function cbUltStart(Q) {
  rfx({ k: 'cbgpose', o: Q, x: Q.x, y: Q.y, R: 300, big: 1, life: 1.1 });
  rkGlow(Q.x, Q.y, 300, 0.45, CB_P); rkRing(Q.x, Q.y, 20, 300, 0.7, 16, CB_P, 0); rkRing(Q.x, Q.y, 20, 150, 0.45, 4, CB_W, 0);
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + rand(-0.3, 0.3); rkBolt(Q.x, Q.y, Q.x + Math.cos(a) * 160, Q.y + Math.sin(a) * 160, 0.25, CB_L); }
  cbTxt(Q.x, Q.y - 70, '∞ AURA', 1.6, true); game.shake = Math.max(game.shake, 12);
  if (Q === me) cbOverlay.t0 = game.t, cbOverlay.d = 1.2;
}
function drawCaballauraGround(cx, cy) {
  const g = ctx;
  for (const Q of players) {
    if (Q.c.id !== 'aura' || Q.dead) { if (Q._cbI) Q._cbI = 0; continue; }
    const pose = Q.pose > 0, inf = Q.auraInf > 0, lv = Math.floor((Q.aura || 0) / 25);
    if (pose && !Q._cbP) cbPoseStart(Q); Q._cbP = pose;
    if (inf && !Q._cbI) { Q._cbI = game.t; cbUltStart(Q); }
    if (!inf && Q._cbI) { Q._cbI = 0; rkRing(Q.x, Q.y, 150, 12, 0.35, 7, CB_P, 0); rkGlow(Q.x, Q.y, 140, 0.3, CB_P); }
    if (Q._cbLv === undefined) Q._cbLv = lv;
    if (lv > Q._cbLv && !inf && !pose) { rkRing(Q.x, Q.y, Q.r, Q.r * 3 + lv * 12, 0.4, 5, lv >= 4 ? CB_G : CB_P, 0); cbTxt(Q.x, Q.y - 52, `+${lv * 25} AURA`, 0.85 + lv * 0.05, lv >= 4); for (let i = 0; i < 4 + lv; i++) rfx({ k: 'cbtw', x: Q.x + rand(-30, 30), y: Q.y + rand(-30, 20), vx: 0, vy: -40, life: 0.6, gold: 1 }); }
    Q._cbLv = lv;
    if (!Q.moving && !inf && !pose && (Q.aura || 0) < 100 && Math.random() < 0.18) rfx({ k: 'cbtw', x: Q.x + rand(-24, 24), y: Q.y + rand(-22, 14), vx: 0, vy: -28, life: 0.6, gold: Math.random() < 0.5 ? 1 : 0 });   // farmeando aura
    if (inf) {   // Aura infinita: suelo morado y corro de llamas en el radio del daño (150)
      const x = Q.x - cx, y = Q.y - cy, k = Math.min(1, (game.t - Q._cbI) / 0.35) * Math.min(1, Q.auraInf / 0.5), R = 150;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75 * k; g.drawImage(cbDiscSpr(), x - R * 1.04, y - R * 1.04, R * 2.08, R * 2.08);
      g.globalAlpha = 0.45 * k; g.strokeStyle = `rgb(${CB_L})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); g.restore();
      cbTongues(g, x, y, 26, R - 8, 62 * k, 34, game.t, 0.85 * k, CB_P, game.t * 0.35);
      
      if (Math.random() < 0.6) { const a = Math.random() * TAU, d = rand(20, R); rfx({ k: 'cbember', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40 - 20, drag: 0.4, life: rand(0.4, 0.8) }); }
      if (Math.random() < 0.06) { const a = Math.random() * TAU; rkBolt(Q.x, Q.y, Q.x + Math.cos(a) * R, Q.y + Math.sin(a) * R, 0.14, CB_L); }
      for (const e of enemies) if (!e.dead && Math.random() < 0.12 && d2(e.x, e.y, Q.x, Q.y) < (R + e.r) ** 2) rfx({ k: 'cbburn', x: e.x + rand(-e.r, e.r) * 0.6, y: e.y + rand(-e.r, e.r) * 0.4, life: 0.45, s: e.r * 1.1 });
    }
  }
  for (const o of RFX) {   // lo que va por el suelo, debajo de los personajes
    if (o.t < 0 || o.k !== 'cbgpose') continue;
    const f = o.t / o.life, Q = o.o, x = (Q ? Q.x : o.x) - cx, y = (Q ? Q.y : o.y) - cy, up = f < 0.14 ? rkOut(f / 0.14) : Math.max(0, 1 - (f - 0.14) / 0.86);
    g.save(); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = up * 0.7; g.drawImage(rkGlowSpr(o.big ? CB_P : CB_L), x - 80, y - 80, 160, 160);   // foco desde arriba
    g.restore();
    cbTongues(g, x, y, o.big ? 22 : 16, 14, o.R * (o.big ? 0.45 : 0.55) * up, o.big ? 52 : 42, game.t * 2, 0.9 * Math.min(1, up * 1.5), CB_P, f * 1.5);
  }
}
function drawCaballauraAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 99 || o.k.charCodeAt(1) !== 98 || o.k === 'cbgpose') continue;   // solo las 'cb…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'cbshoe') {   // herradura de aura estampada en el mob
      const sc = 0.55 + rkOut(Math.min(1, f * 3)) * 0.75, al = f < 0.5 ? 1 : 1 - (f - 0.5) / 0.5;
      g.save(); g.translate(x, y); g.rotate(o.a + Math.PI); g.globalCompositeOperation = 'lighter';
      g.globalAlpha = al * 0.55; g.drawImage(rkGlowSpr(CB_P), -o.s * 1.3, -o.s * 1.3, o.s * 2.6, o.s * 2.6);
      if (o.pow && f < 0.45) { const q = f / 0.45; g.globalAlpha = 1 - q; g.strokeStyle = '#fff'; g.lineWidth = 2; g.lineCap = 'round'; for (let i = -2; i <= 2; i++) { const th = Math.PI + i * 0.42, d0 = o.s * (1.1 + q * 0.9); g.beginPath(); g.moveTo(Math.cos(th) * d0, Math.sin(th) * d0); g.lineTo(Math.cos(th) * (d0 + o.s * 0.9 * (1 - q)), Math.sin(th) * (d0 + o.s * 0.9 * (1 - q))); g.stroke(); } }   // líneas de impacto hacia atrás del golpe
      g.globalAlpha = al; g.strokeStyle = `rgb(${CB_P})`; cbShoe(g, o.s * sc, 7 * (1 - f) + 2); g.strokeStyle = `rgb(${CB_G})`; cbShoe(g, o.s * sc, 2);
      g.fillStyle = `rgb(${CB_W})`; for (let i = -2; i <= 2; i++) { if (!i) continue; const th = i * 0.75; g.beginPath(); g.arc(Math.cos(th) * o.s * sc, Math.sin(th) * o.s * sc, 1.4, 0, TAU); g.fill(); }   // clavos
      g.restore();
    } else if (o.k === 'cbtw') {   // destello de 4 puntas (aura farmeada)
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(f * Math.PI) * 0.9; g.fillStyle = o.gold ? `rgb(${CB_G})` : `rgb(${CB_L})`; gmTwinkle(g, x, y, 2 + Math.sin(f * Math.PI) * 3.5); g.restore();
    } else if (o.k === 'cbflash') {   // flash de cámara
      const p = Math.sin(Math.min(1, f) * Math.PI); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = p * 0.8; g.drawImage(rkGlowSpr(CB_W), x - 26, y - 26, 52, 52); g.globalAlpha = p; g.fillStyle = '#fff'; gmTwinkle(g, x, y, 4 + p * 11); g.restore();
    } else if (o.k === 'cbember') {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 0.9; g.drawImage(rkGlowSpr(CB_P), x - 7, y - 7, 14, 14); g.fillStyle = `rgb(${CB_L})`; g.beginPath(); g.arc(x, y, 1.6 * (1 - f) + 0.6, 0, TAU); g.fill(); g.restore();
    } else if (o.k === 'cbburn') {   // llamita morada sobre el mob que se quema
      const l = o.s * (0.6 + Math.sin(f * Math.PI) * 0.9); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(f * Math.PI) * 0.9; g.drawImage(cbFlameSpr(CB_P), x - l * 0.35, y - l * 0.9 - f * 8, l * 0.7, l); g.restore();
    } else if (o.k === 'cbtxt') {
      const sc = (f < 0.16 ? rkBack(f / 0.16) : 1) * o.s, al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1;
      g.save(); g.translate(x, y - rkOut(f) * 18); g.scale(sc, sc); g.globalAlpha = al;
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.6; g.drawImage(rkGlowSpr(CB_P), -60, -26, 120, 44); g.globalCompositeOperation = 'source-over'; g.globalAlpha = al;
      g.font = 'italic 900 17px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.lineWidth = 6; g.strokeStyle = '#2e1065'; g.strokeText(o.txt, 0, 0); g.lineWidth = 2; g.strokeStyle = '#c084fc'; g.strokeText(o.txt, 0, 0);
      const gr = g.createLinearGradient(0, -8, 0, 8); gr.addColorStop(0, '#fff'); gr.addColorStop(1, o.gold ? '#facc15' : '#e9d5ff'); g.fillStyle = gr; g.fillText(o.txt, 0, 0);
      g.restore();
    }
  }
  g.globalAlpha = 1;
}
function cbOverlay() {   // la pantalla se oscurece por los bordes en la pose y al empezar la ulti (jugador local)
  if (!me || me.c.id !== 'aura' || cbOverlay.t0 === undefined) return;
  const e = game.t - cbOverlay.t0; if (e < 0 || e > cbOverlay.d) return;
  const k = Math.min(1, e / 0.08, (cbOverlay.d - e) / 0.35), g = ctx;
  if (!cbOverlay.spr || cbOverlay.w !== VW || cbOverlay.h !== VH) { const c = document.createElement('canvas'); c.width = Math.ceil(VW / 4); c.height = Math.ceil(VH / 4); const q = c.getContext('2d'), gr = q.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * 0.28, c.width / 2, c.height / 2, Math.max(c.width, c.height) * 0.68); gr.addColorStop(0, 'rgba(24,6,40,0)'); gr.addColorStop(1, 'rgba(24,6,40,.8)'); q.fillStyle = gr; q.fillRect(0, 0, c.width, c.height); cbOverlay.spr = c; cbOverlay.w = VW; cbOverlay.h = VH; }
  g.save(); g.globalAlpha = k; g.drawImage(cbOverlay.spr, 0, 0, VW, VH); g.restore();
}

// ---------------------------------------------------------------- ficha: caballo con tupé, gafas de aviador, traje azul con hombreras, camisa roja y cadena de oro
HEROES.aura = { head: '#8a4b2a', suit: '#2f4fd8', line: '#3b1d0e', fist: '#3a2418',
  back(g) {   // aura: lenguas de fuego morado según el aura que lleva
    const r = g.r, au = (g.o.aura || 0) / 100, inf = g.o.auraInf, pose = g.o.pose;
    if (au < 0.12 && !inf && !pose) return;
    const k = inf ? 1.25 : pose ? 1 : au;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + k * 0.35; ctx.drawImage(rkGlowSpr(CB_P), -r * 2.6, -r * 2.6, r * 5.2, r * 5.2); ctx.restore();
    cbTongues(ctx, 0, 0, inf ? 12 : 9, r * 0.75, r * (0.7 + k * 1.1), r * 0.9, g.t * (inf ? 1.4 : 1), 0.35 + k * 0.5, CB_P, g.t * 0.8);
  },
  weapon(g) {
    const r = g.r, sw = g.swing || 1, b = g.rc * 7, pose = g.o.pose;
    for (const s of [-1, 1]) {   // brazos (manga azul) y manos oscuras con anillo de oro
      const hx = pose ? 4 : 11 + (s === sw ? b * 3.4 : 0), hy = s * r * (pose ? 1.55 : 0.78);
      ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = r * 0.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-2, s * r * 0.95); ctx.lineTo(hx - 3, hy); ctx.stroke(); ctx.strokeStyle = '#3156e0'; ctx.lineWidth = r * 0.36; ctx.stroke();
      if (s === 1) hrect(hx - 6, hy - 3, 3, 6, '#facc15', '#a16207', 0.8);   // reloj de oro
      hcirc(hx, hy, r * 0.3, '#3a2418', '#140a05', 1.3); hcirc(hx + r * 0.16, hy - s * r * 0.08, 1.6, '#fde047', '#a16207', 0.6);
    }
    for (const s of [-1, 1]) {   // hombreras enormes
      hell(-2, s * r * 1.02, r * 0.62, r * 0.5, 0, '#2f4fd8', '#172554', 2); hell(-r * 0.12, s * r * 0.92, r * 0.36, r * 0.22, 0, 'rgba(147,197,253,.45)');
    }
    for (const s of [-1, 1]) {   // solapas rojas de lunares (asoman entre la cabeza y las hombreras)
      ctx.beginPath(); ctx.arc(0, 0, r * 1.3, s * 0.32, s * 1.2, s < 0); ctx.arc(0, 0, r * 0.85, s * 1.2, s * 0.32, s > 0); ctx.closePath(); ctx.fillStyle = '#dc2626'; ctx.fill(); ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = 'rgba(196,181,253,.9)'; for (const [d, th] of [[1.15, 0.5], [1.18, 0.85], [1.12, 1.08], [1.22, 0.68]]) { ctx.beginPath(); ctx.arc(Math.cos(s * th) * r * d, Math.sin(s * th) * r * d, 1.2, 0, TAU); ctx.fill(); }
    }
    ctx.strokeStyle = '#a16207'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.arc(0, 0, r * 1.12, -0.42, 0.42); ctx.stroke(); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.2; ctx.setLineDash([2.4, 1.4]); ctx.stroke(); ctx.setLineDash([]);   // cadena de oro
  },
  top(g) {
    const r = g.r;
    for (const s of [-1, 1]) { hpoly([[-r * 0.1, s * r * 0.3], [-r * 0.85, s * r * 0.62], [-r * 0.35, s * r * 0.12]], '#7a3f22', '#3b1d0e', 1.2); hpoly([[-r * 0.2, s * r * 0.3], [-r * 0.65, s * r * 0.5], [-r * 0.35, s * r * 0.22]], '#c2876a'); }   // orejas
    hell(r * 0.95, 0, r * 0.72, r * 0.5, 0, '#8a4b2a', '#3b1d0e', 2);   // hocico largo
    hell(r * 1.42, 0, r * 0.34, r * 0.44, 0, '#4a3a35', '#24160f', 1.5); for (const s of [-1, 1]) hell(r * 1.55, s * r * 0.2, 2.6, 1.8, 0.3 * s, '#120b08');   // morro oscuro y ollares
    ctx.save();   // tupé negro brillante entre las orejas: mechón ancho delante que se afina hacia atrás con una onda
    ctx.beginPath(); ctx.moveTo(r * 0.2, -r * 0.05); ctx.quadraticCurveTo(r * 0.15, -r * 0.32, -r * 0.15, -r * 0.3); ctx.quadraticCurveTo(-r * 0.5, -r * 0.26, -r * 0.82, r * 0.06); ctx.quadraticCurveTo(-r * 0.45, -r * 0.02, -r * 0.2, r * 0.16); ctx.quadraticCurveTo(r * 0.1, r * 0.26, r * 0.2, -r * 0.05);
    const hg = ctx.createLinearGradient(0, -r * 0.3, 0, r * 0.25); hg.addColorStop(0, '#3a2a20'); hg.addColorStop(1, '#0c0806'); ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r * 0.08, -r * 0.18); ctx.quadraticCurveTo(-r * 0.25, -r * 0.24, -r * 0.5, -r * 0.05); ctx.stroke();
    ctx.restore();
  },
  face(g) {
    const r = g.r, pose = g.o.pose;
    for (const s of [-1, 1]) {   // sonrisa de dientes blancos a los lados del hocico
      hrect(r * 0.85, s > 0 ? r * 0.34 : -r * 0.46, r * 0.62, r * 0.12, '#f8fafc', '#3b1d0e', 0.8, 2);
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.6; for (let k = 1; k < 5; k++) { const xx = r * 0.85 + k * r * 0.124; ctx.beginPath(); ctx.moveTo(xx, s * r * 0.34); ctx.lineTo(xx, s * r * 0.46); ctx.stroke(); }
    }
    for (const s of [-1, 1]) {   // gafas de aviador doradas
      ctx.beginPath(); ctx.ellipse(r * 0.38, s * r * 0.42, r * 0.22, r * 0.3, s * 0.25, 0, TAU); ctx.fillStyle = 'rgba(217,119,6,.92)'; ctx.fill(); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.4; ctx.stroke();
      hell(r * 0.3, s * r * 0.34, r * 0.08, r * 0.13, s * 0.25, 'rgba(255,255,255,.55)');
    }
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(r * 0.5, -r * 0.2); ctx.quadraticCurveTo(r * 0.56, 0, r * 0.5, r * 0.2); ctx.stroke();
    if (pose || g.o.auraInf) { const p = (g.t * 1.6) % 1; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin(p * Math.PI); ctx.fillStyle = '#fff'; gmTwinkle(ctx, r * 0.42, -r * 0.5, 3 + 4 * Math.sin(p * Math.PI)); ctx.restore(); }   // brillo de las gafas
  } };
