'use strict';
// =============================================================== ChatGPT: respuestas a toda velocidad, alucinaciones, imagen generada y Modo voz
// Estética de la app: verde azulado (#10a37f), negro y blanco, el cursor «▍» que parpadea mientras escribe y la
// esfera azul y blanca del modo de voz. Las ráfagas son «tokens» (trocitos de palabra) que salen en chorro; las
// alucinaciones fallan como una imagen corrupta (franjas desplazadas y colores separados) y llevan el aviso de que
// pueden cometer errores. Solo visual (motor RFX).

const GT_T = '16,163,127', GT_M = '110,231,183', GT_B = '96,165,250', GT_W = '240,249,255';
const GT_SAY = ['¡Hola! ¿En qué te ayudo?', 'Buena pregunta.', 'Déjame pensar…', '¡Claro que sí!', 'Aquí tienes:', 'Mmm, interesante.', '¿Algo más?'];
const GT_TOK = ['la', 'de', 'que', 'en', '¡Claro!', 'y', 'por', 'es', 'un', 'sin', 'más', '…', 'Aquí', 'tiene'];
let gtTokN = 0;

// ---------------------------------------------------------------- ráfagas de tokens (básico)
function drawGptTok(b, x, y, a) {
  const g = ctx; if (b._gt === undefined) b._gt = GT_TOK[gtTokN++ % GT_TOK.length];
  g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7; g.drawImage(rkGlowSpr(GT_T), -40, -8, 48, 16);
  g.globalAlpha = 0.55; g.strokeStyle = `rgb(${GT_M})`; g.lineWidth = 2; g.beginPath(); g.moveTo(-34, 0); g.lineTo(-8, 0); g.stroke(); g.globalCompositeOperation = 'source-over'; g.restore();   // estela
  g.globalAlpha = 1; g.font = '800 10px Consolas, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(b._gt).width + 8;
  g.fillStyle = 'rgba(15,23,42,.92)'; dyRR(g, x - w / 2, y - 7, w, 14, 5); g.fill(); g.strokeStyle = `rgb(${GT_M})`; g.lineWidth = 1.3; g.stroke();
  g.fillStyle = '#f8fafc'; g.fillText(b._gt, x, y + 0.5); g.textBaseline = 'alphabetic';
}
function gtHit(b, e) {   // el token se rompe en letras sueltas y deja el cursor parpadeando
  const a = Math.atan2(b.vy, b.vx); rkGlow(e.x, e.y, 26, 0.1, GT_M); rkSparks(e.x, e.y, 3, 200, GT_M, a, 0.9); rfx({ k: 'gtcur', x: e.x + rand(-6, 6), y: e.y - e.r - 2, life: 0.3 }); rkRing(e.x, e.y, 3, e.r + 12, 0.18, 2.5, GT_M, 0);
  const w = b._gt || 'a'; for (let i = 0; i < Math.min(3, w.length); i++) { const c = a + rand(-1.1, 1.1), v = rand(70, 150); rfx({ k: 'gtch', x: e.x, y: e.y, vx: Math.cos(c) * v, vy: Math.sin(c) * v, drag: 0.08, life: rand(0.35, 0.55), s: w[i], vr: rand(-6, 6) }); }
}

// ---------------------------------------------------------------- alucinaciones (habilidad)
function gtHalluFx(Q) {   // al inventárselas: destello, «?» y franjas de interferencia en cada copia
  rkGlow(Q.x, Q.y, 80, 0.25, GT_M); for (const a of allies) if (a.hallu && a.c === Q.c && !a._gt) { a._gt = 1; rfx({ k: 'gtglitch', x: a.x, y: a.y, life: 0.5, r: a.r * 2 }); rkRing(a.x, a.y, 4, 40, 0.3, 3, GT_M, 0); for (let i = 0; i < 3; i++) rfx({ k: 'gtq', x: a.x + rand(-14, 14), y: a.y - 10, life: 0.9, vx: rand(-20, 20) }); }
}
function gtHalluDraw(cx, cy) {   // sobre cada alucinación: fallos de imagen y el aviso «Puede cometer errores»
  const g = ctx, t = game.t;
  for (const a of allies) {
    if (!a.hallu || a.dead) continue; const x = a.x - cx, y = a.y - cy, r = a.r || 15, seed = Math.floor(t * 12) + (a.x | 0);
    const rnd = i => { const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.fillStyle = 'rgb(255,0,80)'; g.beginPath(); g.arc(x - 2, y, r, 0, TAU); g.fill(); g.fillStyle = 'rgb(0,200,255)'; g.beginPath(); g.arc(x + 2, y, r, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';   // colores separados
    if (rnd(1) < 0.45) for (let i = 0; i < 3; i++) { const yy = y - r + rnd(i + 2) * r * 2, h = 2 + rnd(i + 5) * 4, off = (rnd(i + 8) - 0.5) * 14; g.globalAlpha = 0.8; g.fillStyle = i % 2 ? `rgb(${GT_M})` : '#0f172a'; g.fillRect(x - r + off, yy, r * 2, h); }   // franjas desplazadas
    g.globalAlpha = 0.75; g.font = '600 7px Segoe UI, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#94a3b8'; g.fillText('Puede cometer errores', x, y + r + 12);
    if (a.t < 0.5 && !a._gtEnd) { a._gtEnd = 1; rfx({ k: 'gtglitch', x: a.x, y: a.y, life: 0.5, r: r * 2.2 }); for (let i = 0; i < 8; i++) rfx({ k: 'gtpix', x: a.x + rand(-r, r), y: a.y + rand(-r, r), vx: rand(-60, 60), vy: rand(-80, -20), life: rand(0.4, 0.8), c: Math.random() < 0.5 ? GT_M : '15,23,42' }); }
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- generar imagen (C)
function gtImageFx(p) {   // un lienzo «generándose» (se va revelando de arriba abajo) que estalla en teselas
  rfx({ k: 'gtimg', x: p.x, y: p.y, life: 0.5 });
}
function gtImageBoom(x, y) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const px = x - 54 + i * 36, py = y - 54 + j * 36, a = Math.atan2(py + 18 - y, px + 18 - x); rfx({ k: 'gttile', x: px + 18, y: py + 18, vx: Math.cos(a) * rand(180, 320), vy: Math.sin(a) * rand(180, 320), life: rand(0.5, 0.8), rot: 0, vr: rand(-8, 8), i, j }); } rkGlow(x, y, 160, 0.35, GT_M); game.shake = Math.max(game.shake, 7); }

// ---------------------------------------------------------------- Modo voz (ulti): la esfera azul que respira y ondas de sonido
const GT_ARO = [[0.6, 72, '#1d4fd8', '#8ec5ff', 5], [0.93, 118, '#2f7df2', '#e6f3ff', 5.4]];
function gtEspectro(g, x, y, R, k, kick, t) {   // la voz se ve: dos espectros de audio enrollados; las barras respiran a compases y cada palabra las estira en una ola que da la vuelta
  g.save(); g.translate(x, y); g.lineCap = 'round'; g.globalAlpha = 0.34 * k; g.drawImage(cdSoft('58,132,246'), -R * 1.12, -R * 1.12, R * 2.24, R * 2.24);
  for (let j = 0; j < 2; j++) {
    const [b, n0, c1, c2, w] = GT_ARO[j], n = OPT.fx === 'bajo' ? n0 >> 1 : n0, e = Math.max(0, Math.min(1, kick * 1.25 - j * 0.2)), dir = j ? -1 : 1, r0 = R * b * (0.5 + 0.5 * rkOut(k)), H = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, m = 0.5 + 0.5 * Math.sin(a * 4 - t * 2.1 * dir + j), q = 0.5 + 0.5 * Math.sin(a * 11 + t * 5.3 * dir), z = 0.55 + 0.45 * Math.sin(i * 2.4 + t * 11); H.push((1 + (13 + 13 * e) * m * m * (0.35 + 0.65 * q) * z + 3 * e) * k); }
    for (const [col, gr, al, f] of efClaro() ? [[j ? '#1747cf' : '#0d2f9e', w, 0.92, 1], [j ? '#4a9bff' : '#2f74ee', w * 0.36, 1, 0.8]] : [[c1, w, 0.8, 1], [c2, w * 0.42, 0.95, 0.82]]) { g.strokeStyle = col; g.lineWidth = gr; g.globalAlpha = al * k; g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 0.12 * dir, c = Math.cos(a), s = Math.sin(a), h = H[i] * f; g.moveTo(c * (r0 - h * 0.7), s * (r0 - h * 0.7)); g.lineTo(c * (r0 + h), s * (r0 + h)); } g.stroke(); }
  }
  g.restore();
}
function gtVoiceFx(Q, cx, cy) {
  const st = Q._gt || (Q._gt = {}), on = Q.voice > 0, g = ctx, t = game.t, x = Q.x - cx, y = Q.y - cy;
  if (on && !st.on) { st.on = t; st.say = 0; st.sayT = t - 1; rkGlow(Q.x, Q.y, 200, 0.5, GT_B); rkRing(Q.x, Q.y, 10, 260, 0.6, 8, GT_W, 0); game.shake = Math.max(game.shake, 5); }
  if (!on) { if (st.on) { st.on = 0; rkGlow(Q.x, Q.y, 100, 0.3, GT_W); } return; }
  if ((Q.voiceT || 0) > (st.vt || 0) + 0.2) { const R = 200 * (Q.voiceBig || 1); rfx({ k: 'gtwave', x: Q.x, y: Q.y, o: Q, life: 0.55, R }); st.kick = t; }   // cada golpe de voz
  st.vt = Q.voiceT || 0;
  if (t - st.sayT > 1.5) { st.sayT = t; rfx({ k: 'gtsub', x: Q.x, y: Q.y, o: Q, life: 1.4, s: GT_SAY[st.say++ % GT_SAY.length] }); }
  const k = Math.min(1, (t - st.on) / 0.4) * Math.min(1, Q.voice / 0.5), kick = Math.max(0, 1 - (t - (st.kick || 0)) / 0.3), R = 200 * (Q.voiceBig || 1);
  gtEspectro(g, x, y, R, k, kick, t);
  // barras del ecualizador alrededor (la voz)
  const N = 40; g.lineCap = 'round';
  for (let i = 0; i < N; i++) { const a = i / N * TAU, h = (6 + 18 * Math.abs(Math.sin(t * 7 + i * 1.7) * Math.sin(t * 3.1 + i * 0.6)) + kick * 16) * k, r0 = Q.r + 22; g.strokeStyle = i % 2 ? `rgba(${GT_W},${0.75 * k})` : `rgba(${GT_B},${0.8 * k})`; g.lineWidth = 3; efPua(g, x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * (r0 + h), y + Math.sin(a) * (r0 + h)); }
  g.globalAlpha = 0.25 * k; g.strokeStyle = `rgb(${GT_B})`; g.lineWidth = 2; efAlcance(g, x, y, R); g.globalAlpha = 1;   // alcance
}
const gtNube = (V, n, j) => efEstHoja('gtnube' + j, 160, (q, H) => {   // voluta blanca con la panza azulada
  q.drawImage(V, (1 + j) * n, 0, n, n, -H, -H, H * 2, H * 2); q.globalCompositeOperation = 'source-atop'; const G = q.createLinearGradient(0, -H, 0, H); G.addColorStop(0, '#ffffff'); G.addColorStop(0.55, '#f2f8ff'); G.addColorStop(1, '#9cc4f7'); q.globalAlpha = 0.82; q.fillStyle = G; q.fillRect(-H, -H, H * 2, H * 2); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
});
function gtVoiceAir(Q, cx, cy) {   // la esfera: nubes azules y blancas que giran por dentro y respiran
  if (!(Q.voice > 0)) return; const st = Q._gt || {}, g = ctx, t = game.t, x = Q.x - cx, y = Q.y - cy - 6, k = Math.min(1, (t - (st.on || t)) / 0.4 + 0.01) * Math.min(1, Q.voice / 0.5), kick = Math.max(0, 1 - (t - (st.kick || 0)) / 0.3);
  const R = (Q.r + 17) * (1 + 0.08 * Math.sin(t * 5) + kick * 0.18);
  const ef = rkSpr('gtesfera', 200, (q, Z) => {   // cristal: cielo por dentro, canto que se oscurece, luz que se cuela por abajo y reflejo curvo de una ventana
    const H = Z / 2, r = H - 3; let G = q.createRadialGradient(H, H, 0, H, H, r); G.addColorStop(0, 'rgba(226,240,255,.10)'); G.addColorStop(0.62, 'rgba(120,175,255,.16)'); G.addColorStop(0.86, 'rgba(40,92,220,.62)'); G.addColorStop(0.97, 'rgba(18,48,150,.9)'); G.addColorStop(1, 'rgba(18,48,150,0)'); q.fillStyle = G; q.fillRect(0, 0, Z, Z);
    q.beginPath(); q.arc(H, H, r * 0.97, 0, TAU); q.clip(); G = q.createRadialGradient(H * 1.22, H * 1.5, 0, H * 1.22, H * 1.5, r * 0.75); G.addColorStop(0, 'rgba(190,226,255,.75)'); G.addColorStop(1, 'rgba(150,205,255,0)'); q.fillStyle = G; q.fillRect(0, 0, Z, Z);
    q.filter = 'blur(2.5px)'; q.fillStyle = 'rgba(255,255,255,.95)'; q.beginPath(); q.ellipse(H * 0.66, H * 0.56, r * 0.34, r * 0.19, -0.72, 0, TAU); q.fill(); q.beginPath(); q.ellipse(H * 0.44, H * 0.98, r * 0.09, r * 0.05, -1.3, 0, TAU); q.fill(); q.filter = 'none'; });
  g.save(); g.globalAlpha = 0.5 * k; g.drawImage(cdSoft('70,140,255'), x - R * 1.9, y - R * 1.9, R * 3.8, R * 3.8); g.globalAlpha = 0.32 * k; g.drawImage(cdSoft('0,0,0'), x - R * 1.15 + 5, y - R * 1.05 + 10, R * 2.4, R * 2.4); g.globalAlpha = 0.85 * k; g.beginPath(); g.arc(x, y, R * 0.96, 0, TAU); g.clip();
  const cielo = g.createLinearGradient(x - R * 0.5, y - R, x + R * 0.4, y + R); cielo.addColorStop(0, '#1746c9'); cielo.addColorStop(0.5, '#2f7df2'); cielo.addColorStop(1, '#a8dcff'); g.fillStyle = cielo; g.fillRect(x - R, y - R, R * 2, R * 2); const V = artGet('fx-humo'), n = V ? V.naturalHeight / 2 : 0;
  for (let i = 0; i < 6; i++) {   // nubes de verdad que cruzan el cielo a distinta altura, con hueco entre ellas para que se vea el azul
    const v = (t * (0.16 + 0.05 * (i % 3)) + i * 0.37) % 1, s = R * (0.62 + 0.3 * srnd(i, 5501)), px = x + (v * 2 - 1) * R * 1.5, py = y + (srnd(i + Math.floor(t * (0.16 + 0.05 * (i % 3)) + i * 0.37) * 7, 5502) * 2 - 1) * R * 0.75 + 4 * Math.sin(t * 1.7 + i); if (!V) { g.globalAlpha = 0.7 * k; g.drawImage(cdSoft('255,255,255'), px - s, py - s * 0.6, s * 2, s * 1.2); continue; }
    g.save(); g.translate(px, py); g.scale(1, 0.62); g.globalAlpha = 0.95 * k * Math.min(1, Math.sin(v * Math.PI) * 2.2); g.drawImage(gtNube(V, n, i % 3), -s, -s, s * 2, s * 2); g.restore();
  }
  g.restore(); g.globalAlpha = k; g.drawImage(ef, x - R, y - R, R * 2, R * 2);
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- capas
function drawGptGround(cx, cy) { for (const Q of players) if (!Q.dead && Q.c.id === 'chatgpt') gtVoiceFx(Q, cx, cy); }
function drawGptAir(cx, cy) {
  const g = ctx;
  gtHalluDraw(cx, cy);
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 103 || o.k.charCodeAt(1) !== 116) continue;   // solo las 'gt…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'gtcur') { if (Math.floor(o.t * 20) % 2 === 0) { g.globalAlpha = 1 - f; g.fillStyle = '#f8fafc'; g.fillRect(x - 1.5, y - 6 - f * 6, 3, 9); } }
    else if (o.k === 'gtq') { g.globalAlpha = 1 - f; g.font = '900 13px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#0f172a'; g.strokeText('?', x + o.vx * o.t, y - f * 30); g.fillStyle = `rgb(${GT_M})`; g.fillText('?', x + o.vx * o.t, y - f * 30); }
    else if (o.k === 'gtglitch') { g.globalAlpha = 1 - f; for (let i = 0; i < 6; i++) { const yy = y - o.r + ((i * 37 + Math.floor(o.t * 30) * 13) % 100) / 100 * o.r * 2; g.fillStyle = i % 3 === 0 ? 'rgba(255,0,80,.6)' : i % 3 === 1 ? 'rgba(0,200,255,.6)' : `rgba(${GT_M},.7)`; g.fillRect(x - o.r + ((i * 53) % 9 - 4) * 3, yy, o.r * 2, 3); } }
    else if (o.k === 'gtch') { g.save(); g.translate(x, y); g.rotate(o.vr * o.t); g.globalAlpha = 1 - f; g.font = '800 10px Consolas, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = `rgb(${GT_M})`; g.fillText(o.s, 0, 0); g.restore(); g.textBaseline = 'alphabetic'; }
    else if (o.k === 'gtsub') {   // subtítulo del Modo voz: la frase se escribe y se va
      if (o.t < 0.09) continue;   // hasta que no hay letras no hay bocadillo
      const Q = o.o, sx = (Q ? Q.x : o.x) - cx, sy = (Q ? Q.y : o.y) - cy - (Q ? Q.r : 15) - 44 - f * 6, n = Math.min(o.s.length, Math.ceil(o.t * 40)), al = Math.min(1, (1 - f) * 4);
      g.font = '700 11px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const txt = o.s.slice(0, n), w = Math.max(26, g.measureText(txt).width + 16);   // el bocadillo crece con lo que va diciendo
      g.globalAlpha = al * 0.85; g.fillStyle = '#0f172a'; dyRR(g, sx - w / 2, sy - 10, w, 20, 10); g.fill(); g.strokeStyle = `rgba(${GT_B},.8)`; g.lineWidth = 1.2; g.stroke();
      g.globalAlpha = al; g.fillStyle = '#f8fafc'; g.textAlign = 'left'; g.fillText(txt, sx - w / 2 + 8, sy + 0.5); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    }
    else if (o.k === 'gtpix') { g.globalAlpha = 1 - f; g.fillStyle = `rgb(${o.c})`; g.fillRect(x - 2, y - 2, 4, 4); }
    else if (o.k === 'gtwave') {   // onda de voz: anillo con forma de onda de sonido
      const R = o.R * rkOut(f), al = (1 - f) * Math.min(1, f * 8), low = OPT.fx === 'bajo'; g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.globalAlpha = 0.35 * al; g.drawImage(cdSoft(GT_B), x - R * 1.15, y - R * 1.15, R * 2.3, R * 2.3);
      for (let k = 0; k < (low ? 2 : 4); k++) { const r0 = R * (1 - k * 0.075), A = (9 - k * 1.6) * al * Math.min(1, r0 / 90), n = Math.max(72, Math.min(240, Math.round(r0 * 1.3))); g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, v = r0 + A * Math.sin(a * 12 + o.t * 14 - k * 0.9) * (0.55 + 0.45 * Math.sin(a * 5 - o.t * 6 + k)); g.lineTo(x + Math.cos(a) * v, y + Math.sin(a) * v); } g.closePath(); g.globalAlpha = al * (0.75 - k * 0.15); g.strokeStyle = `rgb(${k % 2 ? GT_W : GT_B})`; g.lineWidth = (k ? 2.2 - k * 0.4 : 3.4) * (0.4 + 0.6 * al); g.stroke(); }   // voz: varias ondas finas, curvas y desfasadas, no un aro quebrado
      g.restore();
    }
    else if (o.k === 'gtimg') {   // lienzo de imagen que se genera de arriba abajo con su barra de progreso
      const S = 108 * rkBack(Math.min(1, f * 5)), p = Math.min(1, f * 1.6), al = f > 0.85 ? 1 - (f - 0.85) / 0.15 : 1;
      g.globalAlpha = al; g.fillStyle = '#0f172a'; g.fillRect(x - S / 2 - 4, y - S / 2 - 4, S + 8, S + 8);
      g.save(); g.beginPath(); g.rect(x - S / 2, y - S / 2, S, S * p); g.clip(); g.globalAlpha = al; g.drawImage(rkGlowSpr(GT_M), x - S / 2 - S * 0.2, y - S / 2 - S * 0.2, S * 1.2, S * 1.2); g.drawImage(rkGlowSpr(GT_B), x - S * 0.1, y - S * 0.1, S * 0.9, S * 0.9); g.drawImage(rkGlowSpr('251,191,36'), x - S * 0.45, y + S * 0.05, S * 0.5, S * 0.5); g.restore();
      g.fillStyle = 'rgba(148,163,184,.25)'; g.fillRect(x - S / 2, y - S / 2 + S * p, S, S * (1 - p));   // lo que falta aún borroso
      g.strokeStyle = `rgb(${GT_T})`; g.lineWidth = 2; g.strokeRect(x - S / 2, y - S / 2, S, S);
      g.fillStyle = `rgb(${GT_T})`; g.fillRect(x - S / 2, y + S / 2 + 6, S * p, 4); g.font = '700 9px Segoe UI, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#e2e8f0'; g.fillText(p < 1 ? 'Creando imagen…' : '¡Imagen creada!', x, y - S / 2 - 9);
      if (f > 0.9 && !o.done) { o.done = true; gtImageBoom(o.x, o.y); }
    }
    else if (o.k === 'gttile') { g.save(); g.translate(x, y); g.rotate(o.vr * o.t); g.globalAlpha = 1 - f; const s = 16 * (1 - f * 0.4); efTesela(g, s, (o.i + o.j) % 3 === 0 ? `rgb(${GT_M})` : (o.i + o.j) % 3 === 1 ? `rgb(${GT_B})` : '#fbbf24'); g.restore(); }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  for (const Q of players) if (!Q.dead && Q.c.id === 'chatgpt') gtVoiceAir(Q, cx, cy);
}
