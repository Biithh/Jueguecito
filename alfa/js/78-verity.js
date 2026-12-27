'use strict';
// =============================================================== Lord Sonrisa (Lord Verity, Horror Skunx): ficha nueva y efectos
// Cara sonriente amarilla con sombrero blanco de ala ancha y cinta dorada, traje blanco con galones dorados, guantes
// dorados y bastón con bola sonriente (look a lo «Smooth Criminal»). Dispara caritas doradas que revientan en confeti de
// lunares; llama a sus súbditos con un foco desde arriba y una carita pintada en el suelo; «Sonrisa de oro» con destello
// en los dientes; y la Forma verdadera: la carita estalla en trozos y sale el monstruo esquelético de dientes enormes,
// con una onda de miedo que hace temblar a los mobs y zarpazos de dedos largos. Solo visual: daño y tiempos no cambian.

const LV_G = '250,204,21', LV_Y = '253,224,71', LV_W = '255,255,255', LV_R = '220,38,38';

function lvSmiley(g, x, y, R, grin) {   // carita amarilla vista de frente (para el suelo, trozos y proyectiles)
  g.beginPath(); g.arc(x, y, R, 0, TAU); g.fillStyle = '#facc15'; g.fill(); g.strokeStyle = '#a16207'; g.lineWidth = Math.max(1, R * 0.12); g.stroke();
  g.fillStyle = '#111'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * R * 0.32, y - R * 0.22, R * 0.1, R * 0.17, 0, 0, TAU); g.fill(); }
  g.strokeStyle = '#111'; g.lineWidth = Math.max(1, R * 0.11); g.beginPath(); g.arc(x, y + R * 0.02, R * 0.55, 0.35 - grin * 0.25, Math.PI - 0.35 + grin * 0.25); g.stroke();
}
function lvSmileSpr() { return rkSpr('lvsmile', 64, (g, S) => lvSmiley(g, S / 2, S / 2, S * 0.44, 0.3)); }

// ---------------------------------------------------------------- disparos: fogonazo en el bastón y carita que revienta
const LV_TRACK = [];
function lvShotsTick() {
  for (const b of bullets) if (b.style === 'smile' && !b._lv) { b._lv = 1; LV_TRACK.push(b); rkGlow(b.x, b.y, 26, 0.12, LV_G); for (let i = 0; i < 3; i++) rfx({ k: 'lvdot', x: b.x, y: b.y, vx: rand(-80, 80) + b.vx * 0.15, vy: rand(-80, 80) + b.vy * 0.15, drag: 0.05, life: 0.3 }); }
  for (let i = LV_TRACK.length - 1; i >= 0; i--) {
    const b = LV_TRACK[i];
    if (!b.dead && bullets.includes(b)) { if (Math.random() < 0.35) rfx({ k: 'lvdot', x: b.x, y: b.y, vx: rand(-20, 20), vy: rand(-20, 20), drag: 0.3, life: 0.35 }); continue; }
    LV_TRACK.splice(i, 1);
    if (b.life > 0.03) lvPop(b.x, b.y, Math.atan2(b.vy, b.vx));   // ha chocado (no se ha acabado el alcance)
  }
  if (LV_TRACK.length > 60) LV_TRACK.length = 0;
}
function lvPop(x, y, a) {
  rfx({ k: 'lvpop', x, y, a, life: 0.3 }); rkGlow(x, y, 30, 0.14, LV_G);
  for (let i = 0; i < 6; i++) { const t = a + rand(-1.2, 1.2), v = rand(80, 220); rfx({ k: 'lvdot', x, y, vx: Math.cos(t) * v, vy: Math.sin(t) * v, drag: 0.03, life: rand(0.3, 0.5), big: 1 }); }
}

// ---------------------------------------------------------------- súbditos, Sonrisa de oro, sonrisa completa
function lvSummon(x, y) {
  rfx({ k: 'lvspot', x, y, life: 0.9 }); rkGlow(x, y, 60, 0.3, LV_Y);
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10, d = rand(40, 60); rfx({ k: 'lvdot', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: -Math.cos(a) * d * 2.2, vy: -Math.sin(a) * d * 2.2, drag: 0.05, life: 0.4 }); }
}
function lvGolden(Q) { rfx({ k: 'lvoro', x: Q.x, y: Q.y, life: 1.5 }); rfx({ k: 'lvting', o: Q, x: Q.x, y: Q.y, life: 0.55 }); rkRing(Q.x, Q.y, Q.r, 90, 0.4, 5, LV_G, 0); for (let i = 0; i < 14; i++) { const a = i * TAU / 14; rfx({ k: 'lvdot', x: Q.x, y: Q.y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, drag: 0.04, life: 0.5, big: 1 }); } }

// ---------------------------------------------------------------- Forma verdadera
function lvRevealStart(Q) {
  for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + rand(-0.2, 0.2), v = rand(160, 300); rfx({ k: 'lvshard', x: Q.x, y: Q.y, z: 10, vz: rand(150, 280), g: 700, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.3, life: 1.1, rot: Math.random() * TAU, vr: rand(-10, 10), s: rand(6, 10), seed: i }); }   // la carita se rompe
  rfx({ k: 'lvwave', x: Q.x, y: Q.y, R: 320, life: 0.75 }); rkGlow(Q.x, Q.y, 140, 0.35, LV_R);
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, Q.x, Q.y) < 320 * 320) rfx({ k: 'lvfear', e, x: e.x, y: e.y, life: 1.6, ph: Math.random() * 9 });
  rfx({ k: 'lvtxt', x: Q.x, y: Q.y - 80, txt: '¡JI-JI!', life: 1.1 });
  if (Q === me) lvOverlay.t0 = game.t;
}
function lvGashes(hits, a) { for (const e of hits) { rfx({ k: 'lvgash', x: e.x, y: e.y, a: a + (P.swing || 1) * 0.6, s: e.r * 2.6, life: 0.5 }); rkSparks(e.x, e.y, 4, 260, LV_G, a, 0.9); rkGlow(e.x, e.y, 36, 0.12, LV_R); } if (hits.length) game.shake = Math.max(game.shake, 6); }
function lvClawSlash(s, x, y, f, R, fl) {   // zarpazo de dedos larguísimos: 4 surcos dorados con sombra granate
  const g = ctx, p = rkOut(Math.min(1, f * 2.6)), a0 = s.ang - fl * s.arc / 2, a1 = a0 + fl * s.arc * p;
  g.translate(x, y); g.lineCap = 'round';
  for (let k = 0; k < 4; k++) { const r = R * (0.55 + k * 0.13), al = (1 - f) * (0.9 - k * 0.12);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = al * 0.55; g.strokeStyle = '#450a0a'; g.lineWidth = 8 - k; efCurvo(g, 0, 0, r, Math.min(a0, a1), Math.max(a0, a1));
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = al; g.strokeStyle = `rgb(${LV_G})`; g.lineWidth = 3 - k * 0.4; efCurvo(g, 0, 0, r, Math.min(a0, a1), Math.max(a0, a1)); g.strokeStyle = '#fff'; g.lineWidth = 1; g.globalAlpha = al * 0.8; efCurvo(g, 0, 0, r, a1 - fl * 0.15, a1); }
  return true;
}

function drawVerityGround(cx, cy) {
  const g = ctx; lvShotsTick();
  for (const al of allies) if (al.c && al.c.id === 'subdito') { const x = al.x - cx, y = al.y - cy; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 + 0.1 * Math.sin(game.t * 4 + al.x); g.drawImage(rkGlowSpr(LV_Y), x - 24, y - 24, 48, 48); g.restore(); }   // brillo hipnótico bajo los súbditos
  for (const Q of players) {
    if (Q.c.id !== 'sonrisa' || Q.dead) { if (Q._lvT) Q._lvT = 0; continue; }
    const tf = Q.trueForm > 0, gold = Q.bDmg > 0, gr = Q.grin || 0;
    if (tf && !Q._lvT) { Q._lvT = game.t; lvRevealStart(Q); }
    if (!tf && Q._lvT) { Q._lvT = 0; rkRing(Q.x, Q.y, 90, Q.r, 0.4, 5, LV_Y, 0); rkGlow(Q.x, Q.y, 60, 0.3, LV_Y); rfx({ k: 'lvting', o: Q, x: Q.x, y: Q.y, life: 0.55 }); }
    if (gold && !Q._lvG) lvGolden(Q); Q._lvG = gold;
    if (gold && Math.random() < 0.3) rfx({ k: 'lvdot', x: Q.x + rand(-22, 22), y: Q.y + rand(-22, 22), vx: 0, vy: -25, life: 0.5 });
    if (!tf && gr >= 1 && (Q._lvGr || 0) < 1) { rfx({ k: 'lvting', o: Q, x: Q.x, y: Q.y, life: 0.55 }); rkRing(Q.x, Q.y, Q.r, 60, 0.35, 3, LV_R, 0); }
    if (gr < (Q._lvGr || 0) - 0.3) for (let i = 0; i < 6; i++) rfx({ k: 'lvdot', x: Q.x, y: Q.y, vx: rand(-150, 150), vy: rand(-150, 150), drag: 0.05, life: 0.4, big: 1 });   // le han tocado: se le cae la sonrisa
    Q._lvGr = gr;
    if (tf) { const x = Q.x - cx, y = Q.y - cy, R = Q.r * 3.4; g.save(); g.globalAlpha = 0.5; g.drawImage(lvDarkSpr(), x - R, y - R, R * 2, R * 2); g.restore(); }   // sombra de miedo bajo el monstruo
  }
  for (const o of RFX) {
    if (o.t < 0) continue;
    const f = o.t / o.life;
    if (o.k === 'lvspot') {   // foco desde arriba y carita pintada en el suelo
      const x = o.x - cx, y = o.y - cy, up = f < 0.2 ? rkOut(f / 0.2) : 1 - (f - 0.2) / 0.8;
      g.save(); g.globalAlpha = up * 0.8; g.drawImage(lvSmileSpr(), x - 22, y - 22, 44, 44); g.globalCompositeOperation = 'lighter'; g.globalAlpha = up * 0.6; g.drawImage(rkGlowSpr(LV_W), x - 46, y - 46, 92, 92); g.restore();
    } else if (o.k === 'lvoro') { lvOro(g, o.x - cx, o.y - cy, f);
    } else if (o.k === 'lvwave') {   // onda de miedo: aro oscuro con borde rojo
      const x = o.x - cx, y = o.y - cy, R = o.R * rkOut(f), al = 1 - f;
      g.save(); g.globalAlpha = al * 0.55; g.strokeStyle = '#1c0505'; g.lineWidth = 26 * (1 - f) + 4; efCirc(g, x, y, R);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.8; g.strokeStyle = `rgb(${LV_R})`; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 48; i++) { const t = i / 48 * TAU, rr = R + Math.sin(t * 9 + f * 20) * 5; i ? g.lineTo(x + Math.cos(t) * rr, y + Math.sin(t) * rr) : g.moveTo(x + Math.cos(t) * rr, y + Math.sin(t) * rr); } g.stroke(); g.restore();
    }
  }
}
function lvOro(g, x, y, f) {   // sonrisa de oro que se despliega a los pies: labio granate, dientes de oro macizo y un destello que los recorre
  const ab = rkBack(Math.min(1, f / 0.22)), al = f > 0.72 ? 1 - (f - 0.72) / 0.28 : 1, A = 1.18 * ab, R0 = 46, R1 = 84, n = 11, c = Math.PI / 2; if (A <= 0.02) return;
  const gro = u => (R1 - R0) * Math.pow(Math.cos(u * Math.PI / 2), 0.62), P2 = (u, v) => { const a = c + u * A, r = (R0 + R1) / 2 + gro(u) * (v - 0.5); return [x + Math.cos(a) * r, y - 14 + Math.sin(a) * r]; };
  const banda = (u0, u1, v0, v1, e = 0) => { g.beginPath(); const N = u1 - u0 > 1 ? 56 : 8; for (let i = 0; i <= N; i++) { const p = P2(u0 + (u1 - u0) * i / N, v0 - e); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } for (let i = N; i >= 0; i--) { const p = P2(u0 + (u1 - u0) * i / N, v1 + e); g.lineTo(p[0], p[1]); } g.closePath(); };
  g.save(); g.lineJoin = 'round'; g.globalAlpha = al * 0.5; g.drawImage(rkGlowSpr(LV_G), x - 120, y - 80, 240, 220); g.globalAlpha = al; banda(-1, 1, 0, 1, 0.1); g.fillStyle = '#5a1010'; g.fill(); g.strokeStyle = '#22060a'; g.lineWidth = 6; g.stroke();
  const G = g.createLinearGradient(x, y + 24, x, y + 74); G.addColorStop(0, '#fff3b0'); G.addColorStop(0.35, '#ffd23f'); G.addColorStop(0.7, '#e09a12'); G.addColorStop(1, '#a9650a');
  for (let i = 0; i < n; i++) { const u0 = -0.95 + i * 1.9 / n + 0.012, u1 = -0.95 + (i + 1) * 1.9 / n - 0.012; for (const [v0, v1] of [[0.05, 0.47], [0.53, 0.95]]) { banda(u0, u1, v0, v1); g.fillStyle = G; g.fill(); g.strokeStyle = 'rgba(90,40,4,.75)'; g.lineWidth = 1.3; g.stroke(); } }
  const s = -1 + ((f - 0.2) / 0.42) * 2; if (s > -1.1 && s < 1.1) { g.save(); banda(-0.95, 0.95, 0.05, 0.95); g.clip(); g.globalCompositeOperation = 'lighter'; const p = P2(clamp(s, -1, 1), 0.5); g.globalAlpha = al * 0.95; g.drawImage(rkGlowSpr(LV_W), p[0] - 34, p[1] - 40, 68, 80); g.restore(); const q = 15 * Math.cos(clamp(s, -1, 1) * 1.3); g.translate(p[0], p[1]); g.rotate(f * 4); g.globalAlpha = al; g.fillStyle = '#fffbe6'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = i % 2 ? q * 0.2 : q * 1.5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }
  g.restore();
}
function lvDarkSpr() { return rkSpr('lvdark', 128, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(20,4,4,.8)'); gr.addColorStop(0.6, 'rgba(40,6,6,.35)'); gr.addColorStop(1, 'rgba(40,6,6,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); }); }
function drawVerityAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 108 || o.k.charCodeAt(1) !== 118 || o.k === 'lvspot' || o.k === 'lvwave' || o.k === 'lvoro') continue;   // solo las 'lv…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'lvdot') {   // lunar dorado brillante (como los del traje)
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 0.95; const s = o.big ? 2.4 : 1.6; g.drawImage(rkGlowSpr(LV_G), x - s * 4, y - s * 4, s * 8, s * 8); g.fillStyle = '#fff7cc'; g.beginPath(); g.arc(x, y, s * (1 - f * 0.5), 0, TAU); g.fill(); g.restore();
    } else if (o.k === 'lvpop') {   // la carita se estira en una sonrisa enorme y revienta
      const sc = 1 + rkOut(f) * 1.3; g.save(); g.translate(x, y); g.globalAlpha = 1 - f; g.scale(sc, sc * (1 - f * 0.4)); g.drawImage(lvSmileSpr(), -9, -9, 18, 18); g.restore();
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 0.9; g.strokeStyle = `rgb(${LV_Y})`; g.lineWidth = 2; efCirc(g, x, y, 6 + f * 22); g.restore();
    } else if (o.k === 'lvting') {   // destello en los dientes / el ala del sombrero
      const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, p = Math.sin(f * Math.PI), a = Q ? Q.angle : 0, tx = qx + Math.cos(a) * 14 - 6, ty = qy + Math.sin(a) * 14 - 10;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = p; g.drawImage(rkGlowSpr(LV_Y), tx - 30, ty - 30, 60, 60); g.fillStyle = '#fff'; g.translate(tx, ty); g.rotate(f * 1.5); gmTwinkle(g, 0, 0, 4 + p * 13); g.restore();
    } else if (o.k === 'lvshard') {   // trozo de la carita que salta
      const al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1; g.save(); g.globalAlpha = 0.35 * al; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 2, y + 3, o.s, o.s * 0.5, 0, 0, TAU); g.fill(); g.globalAlpha = al; g.translate(x, y - (o.z || 0)); g.rotate(o.rot);
      g.beginPath(); g.moveTo(0, -o.s); g.lineTo(o.s * 0.9, o.s * 0.3); g.lineTo(-o.s * 0.2, o.s * 0.9); g.lineTo(-o.s * 0.9, -o.s * 0.1); g.closePath(); g.fillStyle = '#facc15'; g.fill(); g.strokeStyle = '#a16207'; g.lineWidth = 1.2; g.stroke();
      if (o.seed % 3 === 0) { g.fillStyle = '#111'; g.beginPath(); g.ellipse(0, -o.s * 0.2, 1.4, 2.4, 0, 0, TAU); g.fill(); } else if (o.seed % 3 === 1) { g.strokeStyle = '#111'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, -o.s * 0.6, o.s * 0.8, 0.6, 1.6); g.stroke(); }
      g.restore();
    } else if (o.k === 'lvfear') {   // el mob tiembla de miedo: garabato oscuro y «!» encima
      const e = o.e; if (!e || e.dead) continue; const ex = e.x - cx + Math.sin(game.t * 60 + o.ph) * 1.6, ey = e.y - cy, al = Math.min(1, f * 6, (1 - f) * 4);
      g.save(); g.globalAlpha = al * 0.8; g.strokeStyle = '#3b0764'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= 10; i++) { const t = i / 10 * TAU * 2, rr = e.r + 4 + (i % 2) * 3; i ? g.lineTo(ex + Math.cos(t + game.t * 6) * rr, ey + Math.sin(t + game.t * 6) * rr) : g.moveTo(ex + Math.cos(t) * rr, ey + Math.sin(t) * rr); } g.stroke();
      g.globalAlpha = al; g.font = '900 15px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#1c0505'; g.strokeText('!', ex, ey - e.r - 8); g.fillStyle = '#fca5a5'; g.fillText('!', ex, ey - e.r - 8); g.restore();
    } else if (o.k === 'lvgash') {   // 4 cortes de dedos largos con borde dorado
      const al = f < 0.6 ? 1 : 1 - (f - 0.6) / 0.4, draw = Math.min(1, f * 6), ca = Math.cos(o.a), sa = Math.sin(o.a);
      g.save(); g.lineCap = 'round';
      for (let k = -1.5; k <= 1.5; k += 1) { const ox = -sa * k * o.s * 0.16, oy = ca * k * o.s * 0.16, x0 = x + ox - ca * o.s * 0.5, y0 = y + oy - sa * o.s * 0.5, x1 = x0 + ca * o.s * draw, y1 = y0 + sa * o.s * draw;
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = al * 0.75; g.strokeStyle = '#450a0a'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = al; g.strokeStyle = `rgb(${LV_G})`; g.lineWidth = 1.6; g.stroke(); }
      g.restore();
    } else if (o.k === 'lvtxt') {
      const sc = f < 0.15 ? rkBack(f / 0.15) : 1, al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1;
      g.save(); g.translate(x + Math.sin(game.t * 50) * 1.5, y - f * 14); g.scale(sc * 1.3, sc * 1.3); g.globalAlpha = al; g.font = 'italic 900 17px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.lineWidth = 6; g.strokeStyle = '#1c0505'; g.strokeText(o.txt, 0, 0); g.fillStyle = '#facc15'; g.fillText(o.txt, 0, 0); g.restore();
    }
  }
  g.globalAlpha = 1;
}
function lvOverlay() {   // al transformarse, la pantalla se oscurece con un tinte rojo y luego queda una viñeta oscura mientras dura
  if (!me || me.c.id !== 'sonrisa' || !(me.trueForm > 0) || me.dead) return;
  const e = game.t - (lvOverlay.t0 || 0), k = Math.max(0.45, Math.min(1, e / 0.1) * Math.max(0, 1 - (e - 0.4) / 0.8)) * Math.min(1, me.trueForm / 0.5), g = ctx;
  if (!lvOverlay.spr || lvOverlay.w !== VW || lvOverlay.h !== VH) { const c = document.createElement('canvas'); c.width = Math.ceil(VW / 4); c.height = Math.ceil(VH / 4); const q = c.getContext('2d'), gr = q.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * 0.3, c.width / 2, c.height / 2, Math.max(c.width, c.height) * 0.7); gr.addColorStop(0, 'rgba(30,4,4,0)'); gr.addColorStop(1, 'rgba(30,4,4,.85)'); q.fillStyle = gr; q.fillRect(0, 0, c.width, c.height); lvOverlay.spr = c; lvOverlay.w = VW; lvOverlay.h = VH; }
  g.save(); g.globalAlpha = k; g.drawImage(lvOverlay.spr, 0, 0, VW, VH); g.restore();
}

// ---------------------------------------------------------------- ficha
function lvHat(r, bx, tf) {   // sombrero blanco de ala ancha visto desde arriba, echado hacia atrás para que se vea la cara
  ctx.save(); ctx.translate(bx, 0); const R = r * (tf ? 0.95 : 0.88);
  const gr = ctx.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, '#e2e8f0'); gr.addColorStop(1, '#a8b3c4');
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.4; ctx.stroke();   // ala
  ctx.fillStyle = 'rgba(15,23,42,.18)'; ctx.beginPath(); ctx.arc(R * 0.08, R * 0.08, R * 0.6, 0, TAU); ctx.fill();   // sombra de la copa sobre el ala
  ctx.beginPath(); ctx.arc(0, 0, R * 0.56, 0, TAU); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.strokeStyle = '#eab308'; ctx.lineWidth = 2.6; ctx.stroke();   // copa con cinta dorada
  ctx.fillStyle = '#fff7cc'; for (let i = 0; i < 8; i++) { const t = i * TAU / 8; ctx.beginPath(); ctx.arc(Math.cos(t) * R * 0.56, Math.sin(t) * R * 0.56, 0.7, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(148,163,184,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-R * 0.4, 0); ctx.lineTo(R * 0.4, 0); ctx.stroke();   // pliegue de la copa
  hell(-R * 0.2, -R * 0.22, R * 0.2, R * 0.12, -0.5, 'rgba(255,255,255,.9)');
  ctx.restore();
}
HEROES.sonrisa = { head: '#facc15', suit: '#f1f5f9', line: '#6b5a2a', fist: '#facc15',
  back(g) {   // faldones de la levita blanca con galones dorados
    const r = g.r, tf = g.o.trueForm, sw = Math.sin(g.t * 4) * 0.08, L = tf ? 2.1 : 1.6;
    for (const k of [-1, 1]) hpoly([[-r * 0.2, k * r * 0.95], [-r * L, k * (r * 0.85 + sw * 6)], [-r * (L + 0.15), k * r * 0.12], [-r * 0.5, k * r * 0.05]], '#e2e8f0', '#94a3b8', 1.5);   // faldones de la levita
  },
  weapon(g) {
    const r = g.r, tf = g.o.trueForm, sw = g.swing || 1, b = g.rc;
    for (const s of [-1, 1]) { hrect(-r * 0.25, s * r * 0.95 - (s > 0 ? 0 : 3), r * 0.5, 3, '#facc15', '#a16207', 0.6); }   // galones dorados en los hombros
    if (tf) {   // brazos largos con mangas blancas, dos galones dorados y manos huesudas amarillas
      for (const s of [-1, 1]) {
        const ext = s === sw ? b * 14 : 0, ex = r * 0.95, ey = s * r * 1.3, hx = r * 1.85 + ext, hy = s * r * (1.0 - (s === sw ? b * 0.3 : 0));
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.1, s * r * 0.95); ctx.lineTo(ex, ey); ctx.lineTo(hx - r * 0.35, hy);
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = r * 0.42; ctx.stroke(); ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = r * 0.32; ctx.stroke();
        for (const k of [0.35, 0.5]) { const px = -r * 0.1 + (ex + r * 0.1) * k, py = s * r * 0.95 + (ey - s * r * 0.95) * k; ctx.strokeStyle = '#eab308'; ctx.lineWidth = 2.4; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(px - r * 0.05, py - r * 0.16); ctx.lineTo(px + r * 0.05, py + r * 0.16); ctx.stroke(); }   // galones
        hell(hx - r * 0.2, hy, r * 0.24, r * 0.2, 0, '#d9b44a', '#6b4f1d', 1.2);   // mano
        ctx.lineCap = 'round'; for (let k = -1.5; k <= 1.5; k++) { const fy = hy + k * r * 0.11; ctx.strokeStyle = '#6b4f1d'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(hx - r * 0.1, fy); ctx.quadraticCurveTo(hx + r * 0.3, fy + k * 1.5, hx + r * 0.55, fy + k * 2.4 - s * 2); ctx.stroke(); ctx.strokeStyle = '#e8c766'; ctx.lineWidth = 1.5; ctx.stroke(); }   // dedos larguísimos
      }
      return;
    }
    const c = b * 4, hy = r * 0.78;   // bastón negro con empuñadura blanca, punta y bola dorada
    ctx.lineCap = 'round'; ctx.strokeStyle = '#0f0f0f'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(6 - c, hy); ctx.lineTo(r * 2.05 - c, hy); ctx.stroke();
    ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(6 - c, hy); ctx.lineTo(r * 0.95 - c, hy); ctx.stroke(); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 0.8; for (let k = 0; k < 5; k++) { const xx = 8 - c + k * 3.4; ctx.beginPath(); ctx.moveTo(xx, hy - 1.8); ctx.lineTo(xx + 1.6, hy + 1.8); ctx.stroke(); }
    hrect(r * 2.05 - c - 2, hy - 2, 3.5, 4, '#facc15', '#a16207', 0.6);
    hcirc(5 - c, hy, 3.8, '#facc15', '#a16207', 1); hcirc(4 - c, hy - 1.2, 1.3, '#fff7cc');
    hhand(9 - c, hy, '#facc15', '#a16207', 4.2); hhand(9, -r * 0.72, '#facc15', '#a16207', 4.2);   // guantes dorados
  },
  top(g) {
    const r = g.r, tf = g.o.trueForm;
    if (tf) {   // monstruo: levita blanca y el sombrero tapándole la cabeza
      hell(-r * 0.1, 0, r * 0.9, r * 1.02, 0, '#f1f5f9', '#64748b', 1.5);   // cuello de la levita (tapa la cabeza redonda)
      hpoly([[r * 0.15, -r * 0.22], [r * 0.75, 0], [r * 0.15, r * 0.22]], '#eab308', '#a16207', 1);   // corbata dorada
      lvHat(r, r * 0.1, true);   // solo el sombrero: la cara del monstruo no se ve (lo pidió el usuario)
      return;
    }
    lvHat(r, -r * 0.5, false);
  },
  face(g) {
    const r = g.r, gr = g.o.grin || 0, tf = g.o.trueForm;
    if (tf) return;   // la cara del monstruo ya va dibujada en top()
    for (const s of [-1, 1]) { hell(r * 0.62, s * r * 0.3, r * 0.09, r * 0.15, 0, '#111'); hcirc(r * 0.6, s * r * 0.3 - 1, 0.8, 'rgba(255,255,255,.7)'); }   // ojos
    const sp = 0.55 + gr * 0.5, mr = r * 0.5;   // la sonrisa crece; llena, enseña los dientes
    if (gr > 0.6) { ctx.beginPath(); ctx.arc(r * 0.42, 0, mr, -sp, sp); ctx.arc(r * 0.42, 0, mr * 0.62, sp, -sp, true); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 0.6; for (let t = -sp + 0.2; t < sp; t += 0.22) { ctx.beginPath(); ctx.moveTo(r * 0.42 + Math.cos(t) * mr * 0.62, Math.sin(t) * mr * 0.62); ctx.lineTo(r * 0.42 + Math.cos(t) * mr, Math.sin(t) * mr); ctx.stroke(); } }
    ctx.strokeStyle = '#111'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(r * 0.42, 0, mr, -sp, sp); ctx.stroke();
  } };
HEROES.subdito.face = function (g) {   // humano hipnotizado: máscara de carita amarilla con ojos en espiral
  const r = g.r; hcirc(r * 0.45, 0, r * 0.52, '#facc15', '#a16207', 1);
  ctx.strokeStyle = '#111'; ctx.lineWidth = 0.9; for (const s of [-1, 1]) { ctx.beginPath(); for (let i = 0; i <= 14; i++) { const t = i / 14 * TAU * 1.6 + g.t * 6, d = i / 14 * 2.3; i ? ctx.lineTo(r * 0.6 + Math.cos(t) * d, s * r * 0.2 + Math.sin(t) * d) : ctx.moveTo(r * 0.6, s * r * 0.2); } ctx.stroke(); }
  ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(r * 0.4, 0, r * 0.36, -0.9, 0.9); ctx.stroke();
};
function lvBullet(b, x, y, a) {   // carita dorada que gira, con brillo y estela de lunares
  const g = ctx, R = b.r * 1.15;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.drawImage(rkGlowSpr(LV_G), x - R * 2.6, y - R * 2.6, R * 5.2, R * 5.2);
  for (let k = 1; k <= 3; k++) { g.globalAlpha = 0.35 - k * 0.09; g.drawImage(rkGlowSpr(LV_Y), x - Math.cos(a) * k * R * 1.3 - R, y - Math.sin(a) * k * R * 1.3 - R, R * 2, R * 2); }
  g.restore(); g.save(); g.translate(x, y); g.rotate(Math.sin(game.t * 10 + b.x * 0.05) * 0.5); g.drawImage(lvSmileSpr(), -R * 1.15, -R * 1.15, R * 2.3, R * 2.3); g.restore();
}
