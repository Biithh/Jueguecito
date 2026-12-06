'use strict';
// =============================================================== Infinito (Gojo Satoru, Jujutsu Kaisen): efectos rehechos
// Rojo (básico y C): esfera roja de energía que gira, con anillos que empujan hacia fuera y revienta en una onda que
// repele. Azul: singularidad azul oscura con horizonte brillante, brazos en espiral y escombros que caen hacia dentro;
// al final implosiona. Infinito: la barrera no se ve hasta que algo la toca: entonces salen ondas en el punto de
// contacto; al romperse estalla como cristal. Vacío sin límites: dentro del dominio hay espacio infinito (nebulosa,
// estrellas en dos capas que giran) y torrentes de información que caen hacia los mobs, que se quedan en blanco.
// Púrpura hueco: esfera púrpura enorme con el rojo y el azul girando dentro, que deja un surco de vacío.
// Solo visual: daño y tiempos no cambian.

const GJ_R = '239,68,68', GJ_B = '96,165,250', GJ_W = '255,255,255', GJ_V = '168,85,247';

function gjSpaceSpr() {   // espacio infinito pre-dibujado: nebulosa y estrellas (se gira al dibujarlo)
  return rkSpr('gjspace', 512, (g, S) => {
    let sd = 7; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
    g.fillStyle = '#02030d'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 14; i++) { const x = rnd() * S, y = rnd() * S, r = S * (0.12 + rnd() * 0.22), c = [[59, 7, 100], [30, 58, 138], [88, 28, 135], [14, 116, 144]][i % 4], gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${c},.55)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, S, S); }
    for (let i = 0; i < 420; i++) { const x = rnd() * S, y = rnd() * S, s = rnd() < 0.08 ? 1.6 : 0.7; g.fillStyle = rnd() < 0.2 ? '#bfdbfe' : '#fff'; g.globalAlpha = 0.4 + rnd() * 0.6; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
  });
}
function gjStarsSpr() { return rkSpr('gjstars', 512, (g, S) => { let sd = 91; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; }; for (let i = 0; i < 90; i++) { const x = rnd() * S, y = rnd() * S; g.fillStyle = '#fff'; g.globalAlpha = 0.6 + rnd() * 0.4; g.beginPath(); g.arc(x, y, 1.3, 0, TAU); g.fill(); g.globalAlpha *= 0.25; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); } }); }

// ---------------------------------------------------------------- Rojo
function drawGjRed(b, x, y, a) {
  const g = ctx, R = b.r, t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.35; g.strokeStyle = `rgb(${GJ_R})`; g.lineWidth = R * 0.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * R * 4, y - Math.sin(a) * R * 4); g.stroke();
  g.globalAlpha = 0.8; g.drawImage(rkGlowSpr(GJ_R), x - R * 3, y - R * 3, R * 6, R * 6);
  for (let k = 0; k < 3; k++) { const p = (t * 2.5 + k / 3) % 1; g.globalAlpha = (1 - p) * 0.6; g.strokeStyle = 'rgb(252,165,165)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, R * (1 + p * 1.8), a + 0.9, a + TAU - 0.9); g.stroke(); }   // anillos que empujan hacia fuera (abiertos por delante)
  g.translate(x, y); g.rotate(t * 14);
  g.globalAlpha = 0.9; g.strokeStyle = `rgb(${GJ_R})`; g.lineWidth = R * 0.35; for (let k = 0; k < 2; k++) { g.beginPath(); g.arc(0, 0, R * 0.85, k * Math.PI, k * Math.PI + 2); g.stroke(); }
  g.fillStyle = '#fee2e2'; g.beginPath(); g.arc(0, 0, R * 0.45, 0, TAU); g.fill();
  g.restore();
}
const GJ_TRACK = [];
function gjShotsTick() {
  for (const b of bullets) if ((b.style === 'redorb' || b.style === 'gjpurple') && !b._gj) { b._gj = 1; GJ_TRACK.push(b); if (b.style === 'redorb') { rkGlow(b.x, b.y, 30, 0.12, GJ_R); rkRing(b.x, b.y, 4, 26, 0.2, 2, GJ_R, 0); } else gjPurpleStart(b); }
  for (let i = GJ_TRACK.length - 1; i >= 0; i--) {
    const b = GJ_TRACK[i];
    if (!b.dead && bullets.includes(b)) { if (b.style === 'gjpurple') gjPurpleTrail(b); continue; }
    GJ_TRACK.splice(i, 1); if (b.style !== 'redorb') continue;
    const big = b.r > 12; rkRing(b.x, b.y, b.r, big ? 140 : 60, big ? 0.4 : 0.28, big ? 8 : 4, GJ_R, 0); rkGlow(b.x, b.y, big ? 110 : 45, 0.15, GJ_R); rkSparks(b.x, b.y, big ? 10 : 5, big ? 360 : 240, '252,165,165');
    if (big) game.shake = Math.max(game.shake, 7);
  }
  if (GJ_TRACK.length > 80) GJ_TRACK.length = 0;
}

// ---------------------------------------------------------------- Azul
function gjBlue(z, x, y) {
  const g = ctx, t = z.t, op = Math.min(1, t * 4, (z.life - t) * 3), pull = Math.min(1, t * 2.5), core = 20 + 4 * Math.sin(t * 18) + Math.min(1, t * 3) * 6;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 4; k++) {   // brazos en espiral que se enroscan hacia dentro
    g.globalAlpha = op * 0.35 * pull; g.strokeStyle = k % 2 ? `rgb(${GJ_B})` : 'rgb(191,219,254)'; g.lineWidth = 3 - k * 0.4; g.beginPath();
    for (let i = 0; i <= 40; i++) { const f = i / 40, rr = core + f * 220, th = k * TAU / 4 - t * 5 + f * 3.4; i ? g.lineTo(x + Math.cos(th) * rr, y + Math.sin(th) * rr) : g.moveTo(x + Math.cos(th) * rr, y + Math.sin(th) * rr); } g.stroke();
  }
  for (let k = 0; k < 3; k++) { const p = 1 - ((t * 1.3 + k / 3) % 1); g.globalAlpha = op * (1 - p) * 0.5; g.strokeStyle = `rgb(${GJ_B})`; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, core + p * 260, 0, TAU); g.stroke(); }   // ondas que se cierran
  g.globalAlpha = op * 0.9; g.drawImage(rkGlowSpr(GJ_B), x - core * 4, y - core * 4, core * 8, core * 8);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = op; g.fillStyle = '#020617'; g.beginPath(); g.arc(x, y, core, 0, TAU); g.fill();   // centro negro
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#dbeafe'; g.lineWidth = 3; g.stroke(); g.strokeStyle = `rgb(${GJ_B})`; g.lineWidth = 7; g.globalAlpha = op * 0.6; g.stroke();   // horizonte brillante
  g.restore();
  if (OPT.fx !== 'bajo' && Math.random() < 0.7) { const a = Math.random() * TAU, d = rand(150, 260); rfx({ k: 'gjsuck', x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d, tx: z.x, ty: z.y, life: rand(0.35, 0.6), a }); }
  if (!z._gjEnd && t >= z.life - 0.08) { z._gjEnd = 1; rkGlow(z.x, z.y, 160, 0.3, GJ_B); rkRing(z.x, z.y, 10, 140, 0.4, 8, GJ_B, 0); rkRing(z.x, z.y, 10, 100, 0.3, 3, GJ_W, 0); rkSparks(z.x, z.y, 12, 380, '191,219,254'); }   // implosión
}

// ---------------------------------------------------------------- Infinito (barrera)
function gjBarrier(Q, x, y) {
  const R = Q.r + 34, f = Q.inf / (Q.infMax || 100), g = ctx, hit = Q.infHit > 0;
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = (hit ? 0.5 : 0.16) * (0.5 + f * 0.5); g.strokeStyle = '#bfdbfe'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke();
  for (let k = 0; k < 2; k++) { const a0 = game.t * (0.7 + k * 0.5) * (k ? -1 : 1) + k * 2; g.globalAlpha = (hit ? 0.7 : 0.3) * (0.4 + f * 0.6); g.lineWidth = 2; g.beginPath(); g.arc(x, y, R - 3 - k * 3, a0, a0 + 0.9); g.stroke(); }   // reflejos que recorren la esfera
  g.restore();
  const now = game.t;
  for (const e of enemies) {   // ondas donde los frena
    if (e.dead || (e._gjR || 0) > now) continue; const dx = e.x - Q.x, dy = e.y - Q.y, d = Math.hypot(dx, dy) || 1;
    if (d < R + e.r + 4) { e._gjR = now + 0.22; rfx({ k: 'gjrip', o: Q, a: Math.atan2(dy, dx), R, x: Q.x, y: Q.y, life: 0.45 }); }
  }
}

// ---------------------------------------------------------------- Vacío sin límites
function gjVoid(z, x, y) {
  const g = ctx, R = z.r, op = Math.min(1, z.t * 3, (z.life - z.t) * 2), t = game.t;
  if (R < 4) return;
  g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip();
  g.globalAlpha = 0.92 * op; g.save(); g.translate(x, y); g.rotate(t * 0.05 + z.seed); const S = Math.max(R, 340) * 2.3; g.drawImage(gjSpaceSpr(), -S / 2, -S / 2, S, S); g.restore();   // espacio infinito
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.7 * op; g.save(); g.translate(x, y); g.rotate(-t * 0.12 + z.seed); const S2 = Math.max(R, 340) * 1.6; g.drawImage(gjStarsSpr(), -S2 / 2, -S2 / 2, S2, S2); g.restore();   // estrellas cercanas, giran al revés
  if (z.sealed) {   // torrentes de información: líneas de luz que caen hacia los mobs atrapados
    let n = 0;
    for (const e of enemies) {
      if (e.dead || e.inShell !== z.sid || n++ > 24) continue; const ex = e.x - (z.x - x), ey = e.y - (z.y - y);
      for (let k = 0; k < 3; k++) { const a = e.x * 0.01 + k * 2.1 + Math.floor(t * 6 + k) * 1.7, L = 60, p = (t * 3 + k / 3) % 1, d0 = L * (1 - p);
        g.globalAlpha = op * 0.7 * Math.sin(p * Math.PI); g.strokeStyle = k % 2 ? '#e0f2fe' : '#fff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(ex + Math.cos(a) * (d0 + 20), ey + Math.sin(a) * (d0 + 20)); g.lineTo(ex + Math.cos(a) * (d0 + 4), ey + Math.sin(a) * (d0 + 4)); g.stroke(); }
      g.globalAlpha = op * (0.35 + 0.25 * Math.sin(t * 30 + e.x)); g.drawImage(rkGlowSpr(GJ_W), ex - e.r * 1.8, ey - e.r * 1.8, e.r * 3.6, e.r * 3.6);   // el mob se queda en blanco
    }
    for (let i = 0; i < 18; i++) { const a = z.seed + i * 0.35 + t * 0.3, p = (t * 0.7 + i * 0.13) % 1, rr = R * (1 - p); g.globalAlpha = op * 0.5 * Math.sin(p * Math.PI); g.strokeStyle = '#c7d2fe'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); g.lineTo(x + Math.cos(a) * (rr - 26), y + Math.sin(a) * (rr - 26)); g.stroke(); }   // el infinito cae hacia Gojo
  }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter';   // borde: luz que lo encierra todo
  g.globalAlpha = op * 0.55; g.strokeStyle = `rgb(${GJ_B})`; g.lineWidth = 14; g.beginPath(); g.arc(x, y, R - 4, 0, TAU); g.stroke();
  g.globalAlpha = op; g.strokeStyle = '#eff6ff'; g.lineWidth = 2.5; g.stroke();
  g.globalAlpha = op * 0.6; g.lineWidth = 1.5; g.setLineDash([3, 14]); g.lineDashOffset = -t * 60; g.beginPath(); g.arc(x, y, R + 6, 0, TAU); g.stroke(); g.setLineDash([]);
  g.restore();
  if (!z._gjT) { z._gjT = 1; rfx({ k: 'gjkanji', x: z.x, y: z.y, life: 2.2 }); }
  if (z.sealed && !z._gjS) { z._gjS = 1; rkGlow(z.x, z.y, z.R * 0.6, 0.35, GJ_W); }   // al cerrarse: destello blanco
  drawCracks(x, y, z, '#e0e7ff');
}

// ---------------------------------------------------------------- Púrpura hueco (evolución de la ulti)
function gjPurpleKill() {   // lógica (anfitrión): mata al instante todo lo que toca; a un jefe le quita una de sus 3 fases (una vez)
  for (const b of bullets) {
    if (b.style !== 'gjpurple' || b.dead) continue;
    const hit = b._gjHit || (b._gjHit = new Set());
    for (const e of enemies) {
      if (e.dead || hit.has(e) || d2(e.x, e.y, b.x, b.y) > (b.r + e.r) ** 2) continue;
      hit.add(e);
      if (e.type === 'jefe') { const ph = bossPhaseOf(e), to = ph === 1 ? e.maxHp * 0.66 : ph === 2 ? e.maxHp * 0.33 : 0; damageEnemy(e, Math.max(1, e.hp - to + 1), true); addText(e.x, e.y - e.r - 20, '¡FASE BORRADA!', '#f5d0fe', 18, true, 1.2); }
      else damageEnemy(e, e.hp + 1, true);
      rkGlow(e.x, e.y, e.r * 2.5, 0.25, GJ_V);
    }
  }
}
function gjPurpleStart(b) { const a = Math.atan2(b.vy, b.vx); for (const [s, c] of [[-1, GJ_R], [1, GJ_B]]) rkGlow(b.x + Math.cos(a + s * 1.4) * 40, b.y + Math.sin(a + s * 1.4) * 40, 50, 0.3, c); rkGlow(b.x, b.y, 160, 0.4, GJ_V); rfx({ k: 'gjtxt', x: b.x, y: b.y - 95, txt: '虚式「茈」', life: 1.4 }); }
function gjPurpleTrail(b) { if (Math.random() < 0.6) kfx({ k: 'gjscar', x: b.x, y: b.y, r: b.r * 0.9, life: 3, a: Math.atan2(b.vy, b.vx) }); }
function drawGjPurple(b, x, y, a) {
  const g = ctx, R = b.r, t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.9; g.drawImage(rkGlowSpr(GJ_V), x - R * 2.6, y - R * 2.6, R * 5.2, R * 5.2);
  for (const [s, c] of [[0, GJ_R], [Math.PI, GJ_B]]) { const th = t * 9 + s; g.globalAlpha = 0.85; g.drawImage(rkGlowSpr(c), x + Math.cos(th) * R * 0.45 - R * 0.6, y + Math.sin(th) * R * 0.45 - R * 0.6, R * 1.2, R * 1.2); }   // el rojo y el azul girando dentro
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.95; const sg = g.createRadialGradient(x - R * 0.2, y - R * 0.2, R * 0.05, x, y, R * 0.78); sg.addColorStop(0, '#fdf4ff'); sg.addColorStop(0.35, '#d8b4fe'); sg.addColorStop(0.8, '#7e22ce'); sg.addColorStop(1, '#3b0764'); g.fillStyle = sg; g.beginPath(); g.arc(x, y, R * 0.78, 0, TAU); g.fill();   // esfera de luz púrpura
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; g.strokeStyle = '#f5d0fe'; g.lineWidth = 2.5; g.stroke(); g.strokeStyle = `rgb(${GJ_V})`; g.lineWidth = 10; g.globalAlpha = 0.5; g.stroke();
  for (let k = 0; k < 6; k++) { const th = t * 3 + k * TAU / 6; g.globalAlpha = 0.6; g.strokeStyle = k % 2 ? `rgb(${GJ_R})` : `rgb(${GJ_B})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, R * (0.95 + 0.08 * Math.sin(t * 9 + k)), th, th + 0.7); g.stroke(); }   // chispas rojas y azules en el borde
  g.restore();
}

// ---------------------------------------------------------------- capas
function drawGojoGround(cx, cy) {
  gjShotsTick();
  const g = ctx;
  for (const o of KFX) { if (o.k !== 'gjscar') continue; const f = o.t / o.life, x = o.x - cx, y = o.y - cy; g.save(); g.globalAlpha = 0.55 * (1 - f); g.fillStyle = '#0b0420'; g.beginPath(); g.arc(x, y, o.r, 0, TAU); g.fill(); g.restore(); }   // surco de vacío del Púrpura
  for (const Q of players) {
    if (Q.c.id !== 'infinito') continue;
    const down = Q.infDown > 0;
    if (down && !Q._gjD) { for (let i = 0; i < 16; i++) { const a = i * TAU / 16, R = Q.r + 34; rfx({ k: 'gjglass', x: Q.x + Math.cos(a) * R, y: Q.y + Math.sin(a) * R, vx: Math.cos(a) * rand(120, 240), vy: Math.sin(a) * rand(120, 240), drag: 0.05, life: 0.6, rot: Math.random() * TAU, vr: rand(-12, 12), s: rand(3, 6) }); } rkRing(Q.x, Q.y, Q.r + 30, Q.r + 80, 0.35, 4, '191,219,254', 0); }
    if (!down && Q._gjD) rkRing(Q.x, Q.y, Q.r + 90, Q.r + 34, 0.4, 3, '191,219,254', 0);   // la barrera vuelve
    Q._gjD = down;
  }
}
function drawGojoAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 103 || o.k.charCodeAt(1) !== 106) continue;   // solo las 'gj…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'gjrip') {   // onda en la barrera donde frena algo
      const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy;
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#dbeafe'; g.lineCap = 'round';
      for (let k = 0; k < 2; k++) { const p = Math.min(1, f * 1.4 + k * 0.2); g.globalAlpha = (1 - p) * 0.9; g.lineWidth = 2.5 - k; g.beginPath(); g.arc(qx, qy, o.R + k * 3, o.a - 0.25 - p * 0.6, o.a + 0.25 + p * 0.6); g.stroke(); }
      g.globalAlpha = (1 - f) * 0.6; g.drawImage(rkGlowSpr(GJ_B), qx + Math.cos(o.a) * o.R - 12, qy + Math.sin(o.a) * o.R - 12, 24, 24); g.restore();
    } else if (o.k === 'gjsuck') {   // escombros y luz que caen hacia el azul
      const p = f * f, px = o.x + (o.tx - o.x) * p - cx, py = o.y + (o.ty - o.y) * p - cy, qx = o.x + (o.tx - o.x) * Math.max(0, p - 0.15) - cx, qy = o.y + (o.ty - o.y) * Math.max(0, p - 0.15) - cy;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(f * Math.PI) * 0.8; g.strokeStyle = '#bfdbfe'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(qx, qy); g.lineTo(px, py); g.stroke(); g.restore();
    } else if (o.k === 'gjglass') {   // trozos de la barrera rota
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.translate(x, y); g.rotate(o.rot); g.fillStyle = 'rgba(191,219,254,.8)'; g.beginPath(); g.moveTo(0, -o.s); g.lineTo(o.s * 0.7, o.s * 0.6); g.lineTo(-o.s * 0.6, o.s * 0.4); g.closePath(); g.fill(); g.restore();
    } else if (o.k === 'gjkanji' || o.k === 'gjtxt') {   // 無量空処 enorme y translúcido al abrir el dominio / nombre del Púrpura
      const big = o.k === 'gjkanji', al = Math.min(1, f * 6) * (f > 0.6 ? 1 - (f - 0.6) / 0.4 : 1), sc = 1 + f * 0.12;
      g.save(); g.translate(x, y - (big ? 0 : f * 14)); g.scale(sc, sc); g.globalAlpha = al * (big ? 0.55 : 1); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `900 ${big ? 64 : 20}px "Noto Serif JP", "Yu Mincho", serif`; g.lineWidth = big ? 3 : 5; g.strokeStyle = '#0b1026'; g.strokeText(big ? '無量空処' : o.txt, 0, 0); g.fillStyle = big ? '#e0f2fe' : '#f5d0fe'; g.fillText(big ? '無量空処' : o.txt, 0, 0); g.restore();
    }
  }
  g.globalAlpha = 1;
}
