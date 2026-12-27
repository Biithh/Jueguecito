'use strict';
// =============================================================== Arrendajo (Mordecai): puñetazo, carrito de golf, pelotazo y «¡Ooooh!»
// Estética de Historias Corrientes: dibujo animado del parque, azul arrendajo, plumas, carrito de golf blanco y
// gritos con letras gigantes. Solo visual (motor RFX y marcas KFX).

const AR_BLUE = '96,165,250', AR_SKY = '191,219,254';
function arFeathers(x, y, n, a0, spread) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = a0 === undefined ? Math.random() * TAU : a0 + rand(-spread, spread), v = rand(60, 170); rfx({ k: 'arfeather', x, y, z: rand(6, 16), vz: rand(60, 150), g: 160, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.6, life: rand(0.8, 1.3), rot: Math.random() * TAU, vr: rand(-5, 5), s: rand(5, 8), ph: Math.random() * TAU }); } }
function arDizzy(e, life) { rfx({ k: 'ardizzy', x: e.x, y: e.y, life, e }); }

// ---------------------------------------------------------------- 1) PUÑETAZO
function arPunchFx(s) {
  if (s._ar) return; s._ar = true; const R = s.range + 10;
  for (const e of enemies) { if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (R + e.r) ** 2) continue; let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > (s.arc || 1) / 2 + 0.3) continue;
    jkPow(e.x, e.y, 20, 0.2); rkGlow(e.x, e.y, 36, 0.15, AR_SKY); arFeathers(e.x, e.y, 2, s.ang, 0.9); break; }
}

// ---------------------------------------------------------------- 2) CARRITO DE GOLF (embestida P.rush con cart)
function drawGolfCart(Q, cx, cy) {
  const r = Q.rush, st = Q._ar || (Q._ar = {}), g = ctx, x = Q.x - cx, y = Q.y - cy;
  const a = r ? (Math.hypot(Q.vx || 0, Q.vy || 0) > 20 ? Math.atan2(Q.vy, Q.vx) : Q.angle) : st.ca;
  if (r && !st.cart) { st.cart = { t0: game.t, last: null }; jkCloud(Q.x, Q.y, 30, 0.35); rkRing(Q.x, Q.y, 10, 60, 0.3, 4, AR_SKY, 0); }
  if (!r && st.cart) { st.cart = null; st.endT = game.t; for (let i = 0; i < 5; i++) kjDust(Q.x - Math.cos(st.ca) * 20 + rand(-10, 10), Q.y - Math.sin(st.ca) * 20 + rand(-10, 10), 20, 0.6); }
  const fadeOut = !r && st.endT ? 1 - (game.t - st.endT) / 0.25 : 1; if (!r && fadeOut <= 0) return; if (!r && !st.endT) return;
  if (r) {
    st.ca = a; const c = st.cart;
    if (c.last && game.t - c.lt > 0.03) for (const k of [-1, 1]) kfx({ k: 'artrack', x1: c.last[0] - Math.sin(a) * k * 12, y1: c.last[1] + Math.cos(a) * k * 12, x2: Q.x - Math.sin(a) * k * 12, y2: Q.y + Math.cos(a) * k * 12, life: 1.6 });
    if (!c.last || game.t - c.lt > 0.03) { c.last = [Q.x, Q.y]; c.lt = game.t; }
    if (Math.random() < 0.5) kjDust(Q.x - Math.cos(a) * 26 + rand(-8, 8), Q.y - Math.sin(a) * 26 + rand(-8, 8), 12, 0.5, -Math.cos(a) * 60, -Math.sin(a) * 60);
    for (const e of enemies) { if (e.dead || e._arC === c.t0) continue; if ((e.x - Q.x) ** 2 + (e.y - Q.y) ** 2 < (34 + e.r) ** 2) { e._arC = c.t0; jkPow(e.x, e.y, 26, 0.22); arFeathers(e.x, e.y, 2); avStars(e.x, e.y, 3, 140); game.shake = Math.max(game.shake, 3); } }
  }
  // el carrito visto desde arriba: sombra, ruedas, carrocería blanca, asientos, techo verde claro
  g.save(); g.translate(x, y); g.rotate(a); g.scale(1.55, 1.55); g.globalAlpha = fadeOut;
  { const tb = r ? 0.35 * Math.sin(game.t * 47) : 0; if (efVehSombra(g, 1, 2, 4, 36, 0, 0.4) && efVehiculo(g, 1, tb, tb * 0.6, 36, 0.012 * Math.sin(game.t * 31))) { g.restore(); g.globalAlpha = 1; return; } }
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-26, -15, 56, 34);
  g.fillStyle = '#111827'; for (const [wx, wy] of [[-16, -15], [16, -15], [-16, 15], [16, 15]]) { g.fillRect(wx - 6, wy - 3, 12, 6); }
  const rr = (x0, y0, w, h, ra) => { g.beginPath(); if (g.roundRect) g.roundRect(x0, y0, w, h, ra); else g.rect(x0, y0, w, h); };
  g.fillStyle = '#f8fafc'; g.strokeStyle = '#334155'; g.lineWidth = 1.8; rr(-24, -14, 50, 28, 7); g.fill(); g.stroke();
  g.fillStyle = '#e2e8f0'; rr(14, -11, 10, 22, 4); g.fill();   // morro
  g.fillStyle = '#1e3a8a'; rr(-12, -11, 10, 22, 3); g.fill(); rr(2, -11, 8, 22, 3); g.fill();   // asientos
  g.globalAlpha = 0.55 * fadeOut; g.fillStyle = '#86efac'; rr(-20, -13, 30, 26, 4); g.fill(); g.globalAlpha = fadeOut; g.strokeStyle = '#166534'; g.lineWidth = 1.2; g.stroke();   // techo
  g.fillStyle = '#fde68a'; g.fillRect(24, -10, 3, 5); g.fillRect(24, 5, 3, 5);   // faros
  g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 3) PELOTAZO
function drawArBall(b, x, y) {
  const g = ctx, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp, r = (b.r || 10) * 1.1;
  if (!b._ar) b._ar = { vx: b.vx, vy: b.vy };
  if (Math.sign(b._ar.vx) !== Math.sign(b.vx) || Math.sign(b._ar.vy) !== Math.sign(b.vy)) { jkPow(b.x, b.y, 18, 0.18); avStars(b.x, b.y, 2, 100); b._ar.vx = b.vx; b._ar.vy = b.vy; }   // rebote
  { g.save(); g.translate(x, y); g.rotate(Math.atan2(uy, ux)); const L = r * 5, G = g.createLinearGradient(0, 0, -L, 0); G.addColorStop(0, 'rgba(240,249,255,.75)'); G.addColorStop(1, 'rgba(186,230,253,0)'); g.fillStyle = G; g.beginPath(); g.moveTo(0, -r * 0.95); g.quadraticCurveTo(-L * 0.45, -r * 0.7, -L, 0); g.quadraticCurveTo(-L * 0.45, r * 0.7, 0, r * 0.95); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.2; for (const s of [-0.55, 0.1, 0.6]) { g.beginPath(); g.moveTo(-r * 1.2, s * r); g.lineTo(-r * (2.6 + Math.abs(s)), s * r * 0.6); g.stroke(); } g.restore(); }
  g.globalAlpha = 0.3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 3, y + r + 3, r, r * 0.4, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  g.save(); g.translate(x, y); g.rotate(game.t * 18);
  const bg = g.createRadialGradient(-r * 0.4, -r * 0.4, 1, 0, 0, r); bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#cbd5e1'); g.fillStyle = bg; g.strokeStyle = '#334155'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke();
  g.strokeStyle = '#dc2626'; g.lineWidth = 1.4; for (const k of [-1, 1]) { g.beginPath(); g.arc(k * r * 1.25, 0, r * 0.85, (k > 0 ? Math.PI : 0) - 0.8, (k > 0 ? Math.PI : 0) + 0.8); g.stroke(); for (let i = -2; i <= 2; i++) { const q = (k > 0 ? Math.PI : 0) + i * 0.32, c = Math.cos(q), s = Math.sin(q), R0 = r * 0.72, R1 = r * 0.99; g.beginPath(); g.moveTo(k * r * 1.25 + c * R0, s * R0); g.lineTo(k * r * 1.25 + c * R1, s * R1 - r * 0.08); g.stroke(); } }   // costuras de béisbol
  g.restore();
}

// ---------------------------------------------------------------- 4) «¡OOOOH!»: tres oleadas con letras O gigantes
function arShoutFx(Q, cx, cy) {
  const dt = game.t - Q.ardShout; if (!(dt >= 0 && dt < 1.6)) return;
  const st = Q._ar || (Q._ar = {}), a = Q.ardA, R = 380 * (Q.shoutBig || 1), g = ctx, x = Q.x - cx, y = Q.y - cy;
  for (let w = 0; w < 3; w++) {
    const t0 = w * 0.35, p = (dt - t0) / 0.7; if (p < 0 || p > 1) continue;
    if (!st['sh' + w] || st['sh' + w] !== Q.ardShout) {   // al salir cada oleada: Os que vuelan, golpes y mareo
      st['sh' + w] = Q.ardShout; game.shake = Math.max(game.shake, 4);
      for (const e of enemies) { if (e.dead) continue; const dx = e.x - Q.x, dy = e.y - Q.y; if (dx * dx + dy * dy > R * R) continue; let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > 0.75) continue; rkGlow(e.x, e.y, 30, 0.15, AR_SKY); if (w === 0) arDizzy(e, 1.5); }
    }
    const r = R * rkOut(p), al = 1 - p;
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const d = r * (1 - i * 0.17); if (d > 24) efArco(g, x, y, d, 0.2 + 0.5 * p, i % 2 ? '#8fc4ff' : '#3d8cff', Math.min(1, al * 1.7) * (1 - i * 0.17), a, 1.4); }   // el grito: frentes de aire uno detrás de otro
    g.globalCompositeOperation = 'source-over';
    // «OOOOOH!» gigante curvado sobre el frente de cada oleada
    if (p > 0.06 && p < 0.9) { const word = 'OOOOOOH!', n = word.length, fs = Math.round(16 + r * 0.045), tx = -Math.sin(a), flip = Math.abs(tx) > 0.3 ? tx < 0 : Math.cos(a) < 0;   // letras siempre derechas, y se lee de izquierda a derecha o de arriba abajo
      g.font = `900 ${fs}px Segoe UI, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      for (let i = 0; i < n; i++) { const b = a + (i - (n - 1) / 2) * Math.min(0.16, 33 / Math.max(60, r)), wob = Math.sin(game.t * 30 + i) * 2; g.save(); g.translate(x + Math.cos(b) * (r - fs * 0.6) , y + Math.sin(b) * (r - fs * 0.6) + wob); g.rotate(Math.sin(i * 2.1 + game.t * 14) * 0.13); g.globalAlpha = Math.min(1, (1 - p) * 2.2); const LT = efLetra(word[flip ? n - 1 - i : i], w === 1 ? '#ffc93c' : '#5fb2ff'), kz = (flip ? n - 1 - i : i) / (n - 1), ez = fs / 48 * (0.52 + 0.5 * Math.sin(Math.PI * (0.12 + 0.76 * kz)) + 0.1 * Math.sin(game.t * 22 - i * 0.9));   // el grito nace flojo, crece y se apaga
        g.scale(ez, ez); g.drawImage(LT.c, -LT.c.width / 2, -LT.c.height / 2); g.restore(); } }
  }
  // Rigby aparece a su lado y grita con él (siempre lo hacen juntos)
  arRigbyCameo(g, Q, x, y, a, dt);
  g.globalAlpha = 1;
}
function arRigbyCameo(g, Q, x, y, a, dt) {
  const al = Math.min(1, dt / 0.12, (1.6 - dt) / 0.3); if (al <= 0) return;
  const s = rkBack(Math.min(1, dt / 0.25)), sd = a - 1.75, rx = x + Math.cos(sd) * 44, ry = y + Math.sin(sd) * 44, r = 15, shout = 0.75 + 0.25 * Math.sin(dt * 40);
  g.save(); g.translate(rx + 2 * Math.sin(dt * 60), ry); g.scale(s, s); g.globalAlpha = al; drawAvatar(CHARS.find(q => q.id === 'mapache'), 0, 0, a, { t: game.t, big: true });
  g.rotate(a); g.fillStyle = '#4a0d10'; g.strokeStyle = '#20060a'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(r * 0.98, 0, r * 0.2 * shout, r * 0.3 * shout, 0, 0, TAU); g.fill(); g.stroke();   // la boca, abierta de par en par
  g.restore();
}

// ---------------------------------------------------------------- capas
function drawArrGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) if (o.k === 'artrack') { const f = o.t / o.life; g.globalAlpha = 0.4 * (1 - f); g.strokeStyle = '#0c0a09'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(o.x1 - cx, o.y1 - cy); g.lineTo(o.x2 - cx, o.y2 - cy); g.stroke(); }
  g.globalAlpha = 1;
  for (const Q of players) { if (Q.dead || Q.c.id !== 'arrendajo') continue; if (Q.rush && Q.rush.cart || (Q._ar && (Q._ar.cart || Q._ar.endT))) drawGolfCart(Q, cx, cy); }
}
function drawArrAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.k === 'arfeather') { const f = o.t / o.life, x = o.x - cx + Math.sin(o.t * 5 + o.ph) * 6, y = o.y - cy - o.z; g.save(); g.translate(x, y); g.rotate(o.rot + Math.sin(o.t * 4 + o.ph) * 0.6); g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = '#3b82f6'; g.beginPath(); g.ellipse(0, 0, o.s, o.s * 0.32, 0, 0, TAU); g.fill(); g.strokeStyle = '#1e3a8a'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-o.s, 0); g.lineTo(o.s, 0); g.stroke(); g.restore(); }
    else if (o.k === 'aro') {   // letra O enorme que sale volando del pico
      const f = o.t / o.life, p = rkOut(f), x = o.x - cx + Math.cos(o.a) * o.d * p, y = o.y - cy + Math.sin(o.a) * o.d * p, s = o.s * (0.5 + 0.8 * rkBack(Math.min(1, f * 3)));
      g.globalAlpha = 1 - Math.max(0, (f - 0.6) / 0.4); g.font = `900 ${Math.round(s * 2)}px Segoe UI, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = '#1e3a8a'; g.strokeText('O', x, y); g.fillStyle = '#e0f2fe'; g.fillText('O', x, y);
    } else if (o.k === 'ardizzy' && o.e && !o.e.dead) {   // estrellitas de mareo dando vueltas sobre el mob aturdido
      const e = o.e, f = o.t / o.life, al = Math.min(1, o.t / 0.15, (o.life - o.t) / 0.3);
      for (let i = 0; i < 3; i++) { const a = game.t * 6 + i * TAU / 3, sx = e.x - cx + Math.cos(a) * (e.r + 4), sy = e.y - cy - e.r - 6 + Math.sin(a) * 4; g.globalAlpha = al; g.fillStyle = '#fde047'; avStar(g, sx, sy, 4, game.t * 5); g.fill(); g.strokeStyle = '#a16207'; g.lineWidth = 0.8; g.stroke(); }
    }
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'arrendajo' && Q.ardShout !== undefined) arShoutFx(Q, cx, cy);
}
