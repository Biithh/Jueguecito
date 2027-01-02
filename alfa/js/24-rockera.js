'use strict';
// =============================================================== Rockera: rasgueo, solo, amplificador y «Concierto final»
// Estética: rockera punk en un escenario. Rosa neón y violeta eléctrico, notas de los colores de los trastes (FRETS),
// altavoces que bombean al pulso, focos y pirotecnia. Todo es SOLO VISUAL y se lanza al dibujar a partir del estado
// que ya existe (slashes, balas 'note', zonas con fx 'amp', P.solo y ultBuff 'concert'), así que se ve igual en los
// invitados del online.

const RK_PINK = '255,47,168', RK_VIO = '168,85,247', RK_GOLD = '250,204,21';
const RKS = {};   // sprites pre-dibujados
function rkSpr(key, size, paint) { if (RKS[key]) return RKS[key]; const c = document.createElement('canvas'); c.width = c.height = size; paint(c.getContext('2d'), size); return RKS[key] = c; }
function rkGlowSpr(rgb) {   // destello suave de un color (para luz aditiva)
  return rkSpr('g' + rgb, 128, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.22, `rgba(${rgb},.85)`); gr.addColorStop(0.55, `rgba(${rgb},.25)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, S, S); });
}
function rkGlowBig(rgb) {   // el de los fogonazos grandes: más hueco en el centro, para que se siga viendo a quien lo lanza, y con el color en la corona
  return rkSpr('gg' + rgb, 128, (g, S) => { const c = S / 2, w = rgb.split(',').map(v => Math.round(+v + (255 - v) * 0.45)).join(','), q = g.createRadialGradient(c, c, 0, c, c, c); for (const [f, a, k] of [[0, 0.42, w], [0.14, 0.5, w], [0.3, 0.62, w], [0.45, 0.42, rgb], [0.7, 0.14, rgb], [1, 0, rgb]]) q.addColorStop(f, `rgba(${k},${a})`); g.fillStyle = q; g.fillRect(0, 0, S, S); });
}
function rkSmokeSpr() { return rkSpr('smoke', 96, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(60,52,72,.75)'); gr.addColorStop(0.6, 'rgba(40,34,52,.35)'); gr.addColorStop(1, 'rgba(30,26,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); }); }
function rkPoolSpr() { return rkSpr('pool', 256, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); }); }
const rkHex = h => { const n = parseInt(h.slice(1), 16); return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`; };
const RK_FRET_RGB = FRETS.map(rkHex);
const RK_TRI = ['255,64,170', '150,84,255', '255,196,40'], rkTri = i => RK_TRI[((i | 0) % 3 + 3) % 3];   // sus tres colores: rosa, violeta y oro. Con los cinco de los trastes, rodeada, la pantalla era confeti
const rkOut = p => 1 - Math.pow(1 - clamp(p, 0, 1), 3);
function rkBack(p) { p = clamp(p, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); }

// ---------------------------------------------------------------- partículas propias (con altura z y sombra)
const RFX = []; let rfxLast = -1;
function rfx(o) { if (RFX.length >= (OPT.fx === 'bajo' ? 140 : 320)) RFX.shift(); o.t = 0; t3Nace(o); RFX.push(o); netFx(o, 0); return o; }
function t3Nace(o) { if (typeof T3_FX !== 'undefined' && T3.on && !T3.no && T3_FX[o.k]) { if (o.k === 'spark' || o.k === 'mddrop' || o.k === 'ring') { if (!t3Mio(P)) return; o.p3 = 1; } o._f3 = T3.f; } }   // si nace mientras se pinta, este fotograma no sale en su versión plana: el siguiente ya va en 3D
function rfxTick() {
  const now = game.t; if (rfxLast < 0 || now < rfxLast - 0.5) { rfxLast = now; if (now < 0.1) RFX.length = 0; return; }
  const dt = Math.min(0.05, now - rfxLast); rfxLast = now; if (dt <= 0) return;
  for (let i = RFX.length - 1; i >= 0; i--) {
    const o = RFX[i]; o.t += dt;
    if (o.t >= o.life) { RFX[i] = RFX[RFX.length - 1]; RFX.pop(); continue; }
    if (o.vx !== undefined) { o.x += o.vx * dt; o.y += o.vy * dt; const d = Math.pow(o.drag || 1, dt); o.vx *= d; o.vy *= d; }
    if (o.vz !== undefined) { o.vz -= (o.g || 0) * dt; o.z = Math.max(0, o.z + o.vz * dt); if (o.z === 0 && o.g) { o.vx *= 0.7; o.vy *= 0.7; o.vz = Math.abs(o.vz) > 80 ? -o.vz * 0.3 : 0; } }
    if (o.rot !== undefined) o.rot += (o.vr || 0) * dt;
  }
}
function rkGlow(x, y, r, life, rgb) {   // los fogonazos grandes que nacen en el mismo sitio se reparten la luz: sumados quemaban la pantalla a blanco
  let n = 0; if (r > 60) for (const o of RFX) if (o.k === 'glow' && o.r > 60 && o.t < o.life * 0.6 && Math.abs(o.x - x) < 70 && Math.abs(o.y - y) < 70) n++; return rfx({ k: 'glow', x, y, r, life, rgb, al: (r > 60 ? 0.85 / (1 + n * 0.8) : 1) * (r > 60 && rkPalido(rgb) ? 0.42 : 1) });
}
const rkHexM = new Map(), rkTono = c => { let h = rkHexM.get(c); if (!h) { h = c[0] === '#' ? c : '#' + c.split(',').slice(0, 3).map(v => Math.max(0, Math.min(255, Math.round(+v / 24) * 24)).toString(16).padStart(2, '0')).join(''); if (rkHexM.size > 300) rkHexM.clear(); h = efTono(h); rkHexM.set(c, h); } return h; };   // «r,g,b» → «#rrggbb», redondeado para compartir hojas teñidas
const rkHD = new Map(), rkAmbar = new Set();   // rkAmbar: los amarillos; sobre nieve o arena no llevan cuerpo (mezclados con el azul de la nieve salen marrones): ahí solo son luz
function rkHondo(rgb) {   // el mismo tono, más saturado y algo más oscuro («r,g,b»); null si es casi blanco o gris
  let h = rkHD.get(rgb); if (h !== undefined) return h && rkAmbar.has(rgb) && efClaro() ? null : h; const v = String(rgb).split(',').slice(0, 3).map(Number), M = Math.max(...v), m = Math.min(...v), s = M ? (M - m) / M : 0;
  if (s < 0.16 || M < 60) h = null; else { const s2 = Math.min(1, s * 1.5 + 0.2), M2 = M * 0.88; let w = v.map(q => Math.round(M2 * (1 - s2 * (M - q) / (M - m)))); if (w[2] < w[0] * 0.6 && w[1] > w[0] * 0.62 && w[0] > w[1] * 0.8) { w = [252, Math.round(150 + 24 * clamp(w[1] / w[0] - 0.62, 0, 0.4) / 0.4), 22]; rkAmbar.add(rgb); }   // el amarillo oscurecido es mostaza: su tono hondo es el ámbar
    h = w.join(','); } rkHD.set(rgb, h); return h && rkAmbar.has(rgb) && efClaro() ? null : h;
}
function rkCuerpo(rgb) { return rkSpr('gc' + rgb, 128, (g, S) => { const c = S / 2, q = g.createRadialGradient(c, c, 0, c, c, c); for (const [f, a] of [[0, 0.8], [0.25, 0.86], [0.45, 0.62], [0.68, 0.26], [0.86, 0.07], [1, 0]]) q.addColorStop(f, `rgba(${rgb},${a})`); g.fillStyle = q; g.fillRect(0, 0, S, S); }); }
const rkPalido = rgb => Math.min(...String(rgb).split(',').slice(0, 3).map(Number)) > 195;   // casi blanco: en grande y sumando luz quema la imagen
const rkRing = (x, y, r0, r1, life, w, rgb, wav) => { let n = 0; if (r1 > 70) for (const o of RFX) if (o.k === 'ring' && o.r1 > 70 && o.t < o.life * 0.5 && Math.abs(o.x - x) < 40 && Math.abs(o.y - y) < 40) n++; return rfx({ k: 'ring', x, y, r0, r1, life, w, rgb, wav: wav || 0, ph: Math.random() * TAU, al: (r1 > 70 && rkPalido(rgb) ? 0.5 : 1) / (1 + n * 0.45) }); };
const rkSpV = []; function rkCupo(x, y, n) {   // chispas que caben en ese sitio: con la horda encima, cientos a la vez tapaban a quien juega
  while (rkSpV.length && (game.t - rkSpV[0][2] > 0.3 || game.t < rkSpV[0][2])) rkSpV.shift(); let q = 0; for (const s of rkSpV) if ((s[0] - x) ** 2 + (s[1] - y) ** 2 < 6400) q += s[3]; const c = Math.min(n, Math.max(q < 26 ? 1 : 0, 20 - q)); if (c > 0) rkSpV.push([x, y, game.t, c]); return c;
}
function rkSparks(x, y, n, sp, rgb, a0, spread) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); n = rkCupo(x, y, n); for (let i = 0; i < n; i++) { const a = a0 === undefined ? Math.random() * TAU : a0 + rand(-spread, spread), v = sp * rand(0.5, 1.2); rfx({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.02, life: rand(0.25, 0.5), rgb, len: rand(6, 12) }); } }
function rkNote(x, y, a, sp, rgb, z) { rfx({ k: 'note', x, y, z: z || 10, vz: rand(30, 70), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.15, life: rand(0.7, 1.1), rgb, rot: rand(-0.4, 0.4), vr: rand(-2, 2), two: Math.random() < 0.4, s: rand(1.15, 1.45) }); }
function rkSmoke(x, y, r, life, vz) { rfx({ k: 'smoke', x, y, r, life, z: 0, vz: vz || 20, vx: rand(-15, 15), vy: rand(-15, 15), drag: 0.5 }); }
function rkChunk(x, y, a, sp, col) { rfx({ k: 'chunk', x, y, z: 6, vz: rand(160, 340), g: 900, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.4, life: rand(0.9, 1.4), col, rot: Math.random() * TAU, vr: rand(-12, 12), w: rand(4, 8), h: rand(3, 6) }); }
function rkConfetti(x, y, n) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rand(60, 220); rfx({ k: 'conf', x, y, z: 30, vz: rand(220, 420), g: 520, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.3, life: rand(1.1, 1.8), col: FRETS[i % 5], rot: Math.random() * TAU, vr: rand(-14, 14) }); } }
function rkBolt(x0, y0, x1, y1, life, rgb) {   // chispazo eléctrico (forma fija al crearlo)
  const pts = efRayoPts(x0, y0, x1, y1, Math.random() * 90, Math.hypot(x1 - x0, y1 - y0) * 0.3, 8);
  rfx({ k: 'bolt', pts, life, rgb });
}

// dibuja la cabeza de una nota (o dos unidas) en (0,0), ya trasladado
function rkNoteShape(s, two, rgb, alpha) {
  const g = ctx; if (efHoja('fx-nota', `rgb(${rgb})`, 256, 128)) { g.globalAlpha = alpha; efNota(g, two ? 2 * s : 3 * s, -7 * s, 11.5 * s, `rgb(${rgb})`, two); return; }   // la nota modelada; debajo, el respaldo mientras carga
  g.lineCap = 'round';
  const head = (hx) => { g.save(); g.translate(hx, 0); g.rotate(-0.45); g.beginPath(); g.ellipse(0, 0, 5.2 * s, 3.8 * s, 0, 0, TAU); g.restore(); };
  g.globalAlpha = alpha; g.fillStyle = `rgb(${rgb})`; g.strokeStyle = '#0b0614'; g.lineWidth = 2.2;
  if (two) {
    head(-5 * s); g.fill(); g.stroke(); head(6 * s); g.fill(); g.stroke();
    g.lineWidth = 2.6; g.strokeStyle = '#0b0614'; g.beginPath(); g.moveTo(-1 * s, -1 * s); g.lineTo(-1 * s, -15 * s); g.lineTo(10 * s, -17 * s); g.lineTo(10 * s, -2 * s); g.stroke();
    g.lineWidth = 1.4; g.strokeStyle = `rgb(${rgb})`; g.beginPath(); g.moveTo(-1 * s, -1 * s); g.lineTo(-1 * s, -15 * s); g.lineTo(10 * s, -17 * s); g.lineTo(10 * s, -2 * s); g.stroke();
  } else {
    head(0); g.fill(); g.stroke();
    g.lineWidth = 2.6; g.strokeStyle = '#0b0614'; g.beginPath(); g.moveTo(4.4 * s, -1.5 * s); g.lineTo(4.4 * s, -16 * s); g.quadraticCurveTo(10 * s, -11 * s, 9 * s, -6 * s); g.stroke();
    g.lineWidth = 1.4; g.strokeStyle = `rgb(${rgb})`; g.beginPath(); g.moveTo(4.4 * s, -1.5 * s); g.lineTo(4.4 * s, -16 * s); g.quadraticCurveTo(10 * s, -11 * s, 9 * s, -6 * s); g.stroke();
  }
  g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse((two ? -6 : -1.4) * s, -1.4 * s, 1.6 * s, 1 * s, -0.45, 0, TAU); g.fill();
}

function drawRfx(cx, cy, layer) {   // layer 0 = suelo (sombras, ondas), 1 = aire
  const g = ctx;
  for (const o of RFX) { if (o._f3 && o._f3 === T3.f) continue;
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (x < -120 || y < -160 || x > VW + 120 || y > VH + 120) continue;
    if (layer === 0) {
      if (o.k === 'ring') {
        const r = o.r0 + (o.r1 - o.r0) * rkOut(f); g.globalCompositeOperation = 'lighter';
        if (r > 14 && typeof efOnda === 'function' && efOnda(g, x, y, r, 0.12 + f * 0.88, rkTono(o.rgb), Math.min(1, (1 - f) * (0.45 + o.w * 0.09)) * (o.al || 1), true, efDe(o))) { g.globalCompositeOperation = 'source-over'; continue; }   // frente de energía con flecos, no un aro liso
        for (let pass = 0; pass < 2; pass++) {
          g.globalAlpha = (1 - f) * (pass ? 0.95 : 0.35); g.strokeStyle = pass ? `rgba(255,255,255,.9)` : `rgb(${o.rgb})`; g.lineWidth = (pass ? 0.35 : 1) * o.w * (1 - f * 0.6);
          g.beginPath();
          if (o.wav) { for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, rr = r + Math.sin(a * 9 + o.ph + f * 12) * o.wav * (1 - f); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }
          else g.arc(x, y, r, 0, TAU);
          if (pass === 0) g.strokeStyle = `rgb(${o.rgb})`; g.stroke();
        }
        g.globalCompositeOperation = 'source-over';
      } else if (o.k === 'jet') {
        g.globalAlpha = 0.5 * (1 - f); g.fillStyle = '#1a0a04'; g.beginPath(); g.ellipse(x, y, 22, 11, 0, 0, TAU); g.fill();
      } else if ((o.k === 'chunk' || o.k === 'conf' || o.k === 'note') && o.z > 2) {
        const s = Math.max(0.3, 1 - o.z / 220); g.globalAlpha = 0.28 * s * (1 - f); g.fillStyle = '#05030a';
        g.beginPath(); g.ellipse(x, y, (o.k === 'note' ? 6 : 4) * s, (o.k === 'note' ? 3 : 2) * s, 0, 0, TAU); g.fill();
      }
      continue;
    }
    if (o.k === 'jet') {   // columna de fuego: sube rápido, se mantiene un instante y se apaga (altura falsa con su base en el suelo)
      const hh = o.h * Math.sin(Math.PI * Math.min(1, f * 1.15)) * (f < 0.2 ? rkBack(f / 0.2) : 1), N = 9;
      g.globalCompositeOperation = 'lighter';
      for (let i = N; i >= 0; i--) {
        const q = i / N, r = (24 - q * 15) * (0.8 + 0.2 * Math.sin(o.t * 40 + i)), py = y - hh * q, rgb = o.lc ? (q > 0.5 ? '34,197,94' : q > 0.2 ? '74,222,128' : '220,252,231') : q > 0.65 ? '255,90,30' : q > 0.3 ? '255,160,40' : '255,230,120';
        g.globalAlpha = (1 - f * 0.7) * (0.85 - q * 0.35); g.drawImage(rkGlowSpr(rgb), x - r * 1.6 + Math.sin(o.t * 30 + i) * 3 * q, py - r * 1.6, r * 3.2, r * 3.2);
      }
      g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(o.lc ? '220,252,231' : '255,255,220'), x - 18, y - 18, 36, 36);
      g.globalCompositeOperation = 'source-over'; continue;
    }
    if (o.k === 'glow') {
      const r = o.r * (0.6 + 0.4 * rkOut(f * 2)), H = o.r > 44 && rkHondo(o.rgb), ap = Math.pow(1 - f, 1.6) * (o.al || 1);
      if (H) { g.globalAlpha = Math.min(1, Math.pow(1 - f, 1.2) * (o.al || 1) * 0.66); g.drawImage(rkCuerpo(H), x - r * 0.92, y - r * 0.92, r * 1.84, r * 1.84); }   // cuerpo de color por debajo: solo con luz, sobre arena clara se iba a crema
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = ap * (H ? 0.72 : 1);
      g.drawImage((o.r > 60 ? rkGlowBig : rkGlowSpr)(o.rgb), x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over';
    } else if (o.k === 'spark') {
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 2.4 * (1 - f) + 0.6; g.lineCap = 'round';
      const L = Math.hypot(o.vx, o.vy) || 1; efPua(g, x, y, x - o.vx / L * o.len, y - o.vy / L * o.len); g.globalCompositeOperation = 'source-over';
    } else if (o.k === 'note') {
      const a = f < 0.15 ? f / 0.15 : 1 - Math.max(0, (f - 0.6) / 0.4);
      g.save(); g.translate(x, y - o.z); g.rotate(o.rot + Math.sin(o.t * 9) * 0.15);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.6; g.drawImage(rkGlowSpr(o.rgb), -16 * o.s, -20 * o.s, 32 * o.s, 32 * o.s); g.globalCompositeOperation = 'source-over';
      rkNoteShape(o.s * (0.85 + 0.25 * rkBack(f * 4)), o.two, o.rgb, a); g.restore();
    } else if (o.k === 'rkgolpe') { rkGolpe(g, o, x, y, f);
    } else if (o.k === 'rksolo') { if (o._f3 && o._f3 === T3.f) continue;   // arranca el solo: un acorde redondo que se abre, cuerda a cuerda
      for (let k = 0; k < 3; k++) { const u = clamp(f * 1.35 - k * 0.16, 0, 1); if (u <= 0 || u >= 1) continue; const r = 26 + 124 * rkOut(u), P = [], N = 90; for (let i = 0; i <= N; i++) { const a = i / N * TAU, d = r + Math.sin(a * (9 + k * 3)) * Math.cos(o.t * 44 + k) * 9 * (1 - u); P.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); } g.lineJoin = 'round'; for (const [w, c, al] of [[2.1, '#3a0830', 0.45], [1.1, k % 2 ? '#a463ff' : '#ff3fa8', 1], [0.35, '#ffe3f4', 1]]) { g.globalAlpha = al * Math.min(1, (1 - u) * 2); g.strokeStyle = c; g.lineWidth = w * [6, 4.5, 3][k] * (1 - 0.6 * u); g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.stroke(); } }
    } else if (o.k === 'smoke') {
      efBocanada(g, x, y - o.z, o.r * (0.5 + f * 0.75), f, '#7d7688', 0.85, o._bs === undefined ? (o._bs = Math.random() * 6) : o._bs);
    } else if (o.k === 'chunk') {
      if (efCasco(g, x, y - o.z, (o.w + o.h) * 0.62, o, Math.min(1, (1 - f) * 3))) continue;   // 150-efectos.js: piedra o metal con volumen
      g.save(); g.translate(x, y - o.z); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = o.col; g.strokeStyle = '#05030a'; g.lineWidth = 1.2;
      g.fillRect(-o.w / 2, -o.h / 2, o.w, o.h); g.strokeRect(-o.w / 2, -o.h / 2, o.w, o.h); g.restore();
    } else if (o.k === 'conf') {
      g.save(); g.translate(x, y - o.z); g.rotate(o.rot); g.scale(1, Math.abs(Math.cos(o.rot * 1.7)) + 0.15); g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = o.col; g.fillRect(-3.5, -2, 7, 4); g.restore();
    } else if (o.k === 'bolt') {
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round'; const al = (1 - f) * (Math.sin(o.t * 70) > -0.3 ? 1 : 0.35);
      if (OPT.fx !== 'bajo') {   // rayo que se afila hacia la punta y cambia de forma mientras dura
        const L = Math.hypot(o.pts[0][0] - o.pts[o.pts.length - 1][0], o.pts[0][1] - o.pts[o.pts.length - 1][1]), sd = Math.floor(o.t * 26) + Math.round(o.pts[0][0]), P = efQuiebra(efQuiebra(o.pts.map(p => [p[0] - cx, p[1] - cy]), sd, 0.28), sd + 7, 0.28), w = clamp(L * 0.06, 3, 9);
        g.fillStyle = `rgb(${o.rgb})`; g.globalAlpha = al * 0.22; g.fill(efTrazo(P, w * 2.6, sd)); g.globalAlpha = al * 0.8; g.fill(efTrazo(P, w, sd)); g.fillStyle = '#fff'; g.globalAlpha = al; g.fill(efTrazo(P, w * 0.42, sd));
        if (L > 60) { const i = 4 + sd % 9, p = P[i], q = P[i + 3], a = Math.atan2(q[1] - p[1], q[0] - p[0]) + (sd % 2 ? 0.8 : -0.8), l = L * 0.24; g.fillStyle = `rgb(${o.rgb})`; g.globalAlpha = al * 0.8; g.fill(efTrazo(efQuiebra([p, [p[0] + Math.cos(a) * l * 0.5, p[1] + Math.sin(a) * l * 0.5], [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l]], sd, 0.3), w * 0.55, sd)); }
      } else
      for (const [w, c, aa] of [[9, `rgb(${o.rgb})`, 0.35], [3.5, `rgb(${o.rgb})`, 0.9], [1.4, '#fff', 1]]) {
        g.globalAlpha = al * aa; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); o.pts.forEach((p, i) => i ? g.lineTo(p[0] - cx, p[1] - cy) : g.moveTo(p[0] - cx, p[1] - cy)); g.stroke();
      }
      g.globalCompositeOperation = 'source-over';
    }
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 1) RASGUEO: cono de presión sonora con ondas que vibran
function rkHitEnemiesInCone(s) {   // impacto en cada mob alcanzado (se lanza una vez por rasgueo)
  const R = s.range, half = s.arc / 2, perf = s.perfect; let n = 0;
  for (const e of enemies) {
    if (e.dead || n > 14) continue;
    const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy); if (d > R + e.r) continue;
    let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (s.arc < TAU - 0.01 && Math.abs(da) > half + 0.15) continue;
    n++;
    const a = Math.atan2(dy, dx), hx = e.x - Math.cos(a) * e.r * 0.4, hy = e.y - Math.sin(a) * e.r * 0.4;
    rfx({ k: 'rkgolpe', x: hx, y: hy, a, r: e.r, pf: perf ? 1 : 0, life: perf ? 0.3 : 0.24 }).t = -d / (R * 14);   // le da cuando el frente llega hasta él
    if (perf && n < 4) rkNote(e.x, e.y, a + rand(-0.6, 0.6), rand(40, 80), RK_GOLD, 18);
  }
}
function drawStrumFx(s, x, y, f) {
  const g = ctx, perf = s.perfect, mal = !!s.fallo, R = s.range, full = s.arc >= TAU - 0.01, a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2;
  if (!s._fxd) {   // primer fotograma: impactos, notas que salen del mástil y chispa de la púa
    s._fxd = true; s._seed = Math.floor(Math.random() * 5); rkHitEnemiesInCone(s);
    const Q = players.find(o => o.c.id === 'rockera' && Math.abs(o.x - s.x) + Math.abs(o.y - s.y) < 40), S = Q && salidaDe(Q), hx = S ? S.x : s.x + Math.cos(s.ang) * 18, hy = S ? S.y : s.y + Math.sin(s.ang) * 18; s._hx = hx - s.x; s._hy = hy - s.y;   // de las cuerdas de su guitarra
    if (mal) for (let i = 0; i < 2; i++) rfx({ k: 'note', x: hx, y: hy, z: 12, vz: 30, g: 260, vx: Math.cos(s.ang + i - 0.5) * 70, vy: Math.sin(s.ang + i - 0.5) * 70, drag: 0.05, life: 0.7, rgb: '148,150,170', rot: 1.2, vr: 5, two: false, s: 1.1 });   // fuera de ritmo: notas apagadas que se caen
    if (perf) { for (let i = 0; i < 2; i++) rkNote(hx, hy, s.ang + (i - 0.5) * s.arc * 0.5, rand(280, 380), RK_GOLD); rkSparks(hx, hy, 10, 380, RK_GOLD, s.ang, s.arc * 0.5); }
  }
  if (s._f3 && s._f3 === T3.f) return;   // las paredes de sonido van en 3D (178-tresd-golpes.js)
  const col = perf ? RK_GOLD : mal ? '150,146,176' : RK_PINK, col2 = perf ? '255,255,255' : mal ? '110,106,140' : RK_VIO, fz = mal ? 0.5 : 1;
  // 1. presión del aire: el cono se tiñe y se vacía hacia fuera, detrás del frente
  const pf = rkOut(f * 1.9), rr = R * (0.18 + 0.82 * pf), gs = cdSoft(perf ? '255,176,20' : mal ? '110,106,140' : '236,40,150'), ng = Math.max(3, Math.round(s.arc * 3.2)), sg = R * 0.36 * (0.55 + 0.45 * pf);
  for (let i = 0; i <= ng; i++) { const u = i / ng, a = a0 + (a1 - a0) * (0.1 + 0.8 * u), d = rr * 0.72, z = sg * (0.85 + 0.25 * Math.sin(i * 1.7 + s._seed * 2)); g.globalAlpha = 0.36 * fz * (1 - f) ** 1.4 * (0.55 + 0.45 * Math.sin(Math.PI * u)); g.drawImage(gs, x + Math.cos(a) * d - z, y + Math.sin(a) * d - z, z * 2, z * 2); }
  // 2. el acorde: las cuerdas salen disparadas una tras otra (la grave, gorda; la aguda, fina), tensas de lado a lado del cono y vibrando
  const waves = perf ? 4 : mal ? 1 : 3, low = OPT.fx === 'bajo';
  for (let k = waves - 1; k >= 0; k--) {
    const ff = clamp((f - k * 0.1) / (1 - (waves - 1) * 0.1), 0, 1); if (ff <= 0 || ff >= 1) continue;
    const q0 = 1 - (1 - ff) ** 2.2, r = R * (0.16 + 0.82 * q0), amp = (perf ? 15 : 10) * (1 - ff) ** 0.7 * (k === 0 ? 1 : 0.75), al = Math.min(1, (1 - ff) * 2.4) * fz, W = [7.5, 5.2, 3.6, 2.8][k] * (perf ? 1.25 : 1) * (1 - 0.45 * ff);
    const span = full ? TAU : s.arc * (0.86 + 0.14 * ff), b0 = full ? 0 : s.ang - span / 2, N = Math.max(26, Math.round(span * r / (low ? 7 : 4))), nv = full ? 16 : 5 + k * 2;   // vientres de la onda: más cuanto más aguda
    const cinta = w => { const A = [], B = []; for (let i = 0; i <= N; i++) { const u = i / N, a = b0 + span * u, q = full ? 1 : Math.sin(Math.PI * u) ** 0.55, d = r + Math.sin(u * nv * Math.PI) * Math.cos(f * 46 + k * 1.9) * amp * q - (full ? 0 : (1 - q) * 10), h = w * q * (mal && Math.sin(u * 23 + k) < -0.2 ? 0.1 : 1) / 2, c = Math.cos(a), z = Math.sin(a); A.push([x + c * (d + h), y + z * (d + h)]); B.push([x + c * (d - h), y + z * (d - h)]); } g.beginPath(); for (const p of A) g.lineTo(p[0], p[1]); for (let i = B.length - 1; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.fill(); };
    g.globalAlpha = al * 0.5; g.fillStyle = perf ? '#4a2203' : '#3a0830'; cinta(W * 1.75 + 2); g.globalAlpha = al; g.fillStyle = perf ? k % 2 ? '#ff5cb8' : '#ffc526' : mal ? '#a5a0bf' : k === 1 ? '#a463ff' : '#ff3fa8'; cinta(W); if (!mal) { g.fillStyle = perf ? '#fffbe0' : '#ffe3f4'; cinta(W * 0.36); }
  }
  // 3. la púa: chispazo en las cuerdas, justo donde ha rasgado
  if (f < 0.4 && !mal) { const fl = 1 - f / 0.4, X = x + (s._hx || 0), Y = y + (s._hy || 0), z = (perf ? 30 : 21) * (0.6 + 0.4 * fl); g.globalCompositeOperation = 'lighter'; g.globalAlpha = fl * 0.9; g.drawImage(rkGlowSpr(col), X - z, Y - z, z * 2, z * 2); g.globalCompositeOperation = 'source-over'; g.strokeStyle = perf ? '#fff3b0' : '#ffd9ef'; for (let i = 0; i < 6; i++) { const a = s.ang + (i - 2.5) * 0.5 + 0.2 * srnd(i, 77 + s._seed), l0 = 9 + 14 * (1 - fl), l1 = l0 + (12 + 13 * srnd(i, 78 + s._seed)) * (perf ? 1.4 : 1) * fl; g.lineWidth = 3.4 * fl; g.globalAlpha = fl; efPua(g, X + Math.cos(a) * l0, Y + Math.sin(a) * l0, X + Math.cos(a) * l1, Y + Math.sin(a) * l1); } }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function rkPulso(g, Q, x, y, u) {   // el pulso le sale de la guitarra como de un altavoz: dos arcos cortos a cada lado. Un aro entero en cada compás cansaba y, rodeada, la tapaba
  g.save(); g.translate(x, y); g.rotate(Q.angle || 0); for (const e of [-1, 1]) for (let i = 0; i < 2; i++) { const v = clamp(u * 1.35 - i * 0.3, 0, 1); if (v <= 0 && i) continue; const r = Q.r + 13 + i * 7 + 13 * v, h = 0.5 - 0.08 * i, m = e * Math.PI / 2; for (const [w, c, al] of [[6, '#3a0830', 0.45], [3.6, '#ff4db0', 1]]) { g.globalAlpha = al * (1 - v) ** 0.7; g.strokeStyle = c; g.lineWidth = w * (1 - 0.4 * v); efCurvo(g, 0, 0, r, m - h, m + h); } } g.restore(); g.globalAlpha = 1;
}
function rkGolpe(g, o, x, y, f) {   // el sonido le da de lleno: estrella partida en el punto del golpe y dos arcos que se le salen por detrás
  if (o.t < 0) return; const k = 1 - f, pf = o.pf, c0 = pf ? '#5a2c02' : '#3f0a34', c1 = pf ? '#ffc526' : '#ff4db0', R = (pf ? 21 : 15) * (0.55 + 0.45 * rkOut(f * 2.2)); g.save(); g.translate(x, y); g.rotate(o.a);
  g.save(); g.rotate(o.x % 1.2); for (const [z, c, al] of [[1.24, c0, 0.7], [1, c1, 1], [0.5, '#ffffff', 1]]) { g.globalAlpha = al * Math.min(1, k * 1.7); g.fillStyle = c; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = R * z * (i % 2 ? 0.36 + 0.3 * f : 0.72 + 0.5 * srnd(i + (o.y | 0), 91)); i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(r, 0); } g.closePath(); g.fill(); } g.restore();
  for (let i = 0; i < (OPT.fx === 'bajo' ? 1 : 2); i++) { const u = clamp(f * 1.5 - i * 0.22, 0, 1), r = o.r * 0.9 + 8 + (22 + i * 4) * u; if (u <= 0 || u >= 1) continue; g.globalAlpha = 0.55 * (1 - u); g.strokeStyle = c0; g.lineWidth = 7 * (1 - u) + 1; efCurvo(g, o.r * 0.4, 0, r, -0.72, 0.72); g.globalAlpha = 1 - u; g.strokeStyle = c1; g.lineWidth = 4.4 * (1 - u) + 0.6; efCurvo(g, o.r * 0.4, 0, r, -0.68, 0.68); } g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 2) SOLO: notas de verdad con estela + pentagrama que gira
function drawNoteFx(b, x, y) {
  const g = ctx, fr = FRETS.indexOf(b.color), rgb = fr >= 0 ? rkTri(fr) : rkHex(b.color || '#f472b6'), sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp;
  if (!b._ph) b._ph = Math.random() * TAU;
  const t = game.t, wob = Math.sin(t * 18 + b._ph) * 4, px = -uy * wob, py = ux * wob;
  g.globalCompositeOperation = 'lighter';
  g.globalCompositeOperation = 'source-over'; { const X = x + cam.x, Y = y + cam.y; if (b._rx === undefined) { b._rx = X; b._ry = Y; } const L = Math.min(58, Math.hypot(X - b._rx, Y - b._ry)), n = OPT.fx === 'bajo' ? 1 : 3; if (L > 8) for (let j = 0; j < n; j++) { const P = [], o = (j - (n - 1) / 2) * 5.2; for (let i = 0; i <= 10; i++) { const u = i / 10, w = Math.sin(u * 9 - t * 30 + j * 1.3) * 2.6 * u, d = o * (1 - 0.35 * u) + w; P.push([x + px - ux * L * u - uy * d, y + py - uy * L * u + ux * d]); } g.globalAlpha = 0.4; g.fillStyle = '#2a0826'; g.fill(efTrazo(P, 4.6, j)); g.globalAlpha = 0.95; g.fillStyle = `rgb(${rgb})`; g.fill(efTrazo(P, 2.7, j)); } }   // tres líneas de pentagrama que arrastra detrás
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(rkGlowSpr(rgb), x + px - 21, y + py - 21, 42, 42); g.globalCompositeOperation = 'source-over';
  g.save(); g.translate(x + px, y + py + 4); g.rotate(Math.sin(t * 10 + b._ph) * 0.25); const k = 0.5 + 0.5 * Math.min(1, (b._na = (b._na || 0) + 1) / 7), dos = (b._ph * 10 | 0) % 3 === 0; g.save(); g.scale(k, k); for (let i = 0; i < 4; i++) { g.save(); g.translate([2.4, -2.4, 0, 0][i], [0, 0, 2.4, -2.4][i]); rkNoteShape(2.35, dos, '30,6,40', 1); g.restore(); } rkNoteShape(2.35, dos, rgb, 1); g.restore(); g.restore();
  if (Math.random() < 0.12) rfx({ k: 'spark', x: b.x - ux * 8, y: b.y - uy * 8, vx: -ux * 60 + rand(-40, 40), vy: -uy * 60 + rand(-40, 40), drag: 0.05, life: 0.3, rgb, len: 5 });
}
function drawSoloAura(Q, cx, cy, lay) { if (!lay && t3Mio(Q)) return;   // alrededor de la rockera mientras dura el solo (y 0,4 s de salida)
  const g = ctx, st = Q._rkSolo; if (!st) return;
  const on = !!Q.solo, k = on ? Math.min(1, (game.t - st.t0) / 0.3) : Math.max(0, 1 - (game.t - st.t1) / 0.4); if (k <= 0) return;
  const x = Q.x - cx, y = Q.y - cy, t = game.t, bl = 60 / ((Q.c.bpm || 120) + (Q.bpmBonus || 0)), beat = 1 - ((t % bl) / bl);
  if (lay === 0) {   // foco de escenario sobre ella y, dentro, un pentagrama que da la vuelta y vibra con el compás. Un solo color: las notas que lanza son lo que hay que ver
    const na = rkBack(Math.min(1, (game.t - st.t0) / 0.3)), R = 62 * (on ? na : 1 + 0.25 * (1 - k)) + beat * 4, rot = t * 1.5, low = OPT.fx === 'bajo'; g.save();
    { const Z = R * 1.5; g.globalAlpha = 0.42 * k; g.drawImage(cdSoft('70,8,66'), x - Z, y - Z, Z * 2, Z * 2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.32 + 0.3 * beat ** 3) * k; g.drawImage(cdSoft('255,60,170'), x - Z, y - Z, Z * 2, Z * 2); g.globalCompositeOperation = 'source-over'; }
    const n = low ? 40 : 76, tramo = (de, L, sd) => { for (let i = 0; i < 5; i++) { const am = low ? 0 : 0.4 + beat * 2.6, P = []; for (let j = 0; j <= n; j++) { const u = j / n, a2 = de + L * u, r = R + (i - 2) * 4.6 + Math.sin(u * 30 + t * 26 + i * 1.9) * am * Math.sin(u * Math.PI); P.push([x + Math.cos(a2) * r, y + Math.sin(a2) * r]); } g.globalAlpha = 0.5 * k; g.fillStyle = '#33082c'; g.fill(efTrazo(P, 4.2, i + sd)); g.globalAlpha = 0.95 * k; g.fillStyle = i === 2 ? '#ffd9f0' : '#ff52b2'; g.fill(efTrazo(P, 2.2, i + sd)); } };
    for (let j = 0; j < 2; j++) tramo(rot + j * Math.PI, 2.35 * k, j * 7);   // dos trozos enfrentados: se le ve por los huecos
    g.restore();
  } else if (on && Math.random() < 0.25) rkSparks(Q.x + Math.cos(Q.angle) * 30, Q.y + Math.sin(Q.angle) * 30, 1, 120, rkTri(t * 8));
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 3) AMPLIFICADOR: pantalla 4×12 que cae, bombea y revienta
function drawAmpZone(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, t = z.t, life = z.life, R = z.r;
  if (z.ax === undefined) { const Q = z.o || P, a = Q ? Q.angle + Math.PI : 0; z.ax = Math.cos(a) * 46; z.ay = Math.sin(a) * 46; }
  const own = z.o || P, J = z._ta && t3HeDe(z._ta), bl = own && own.c ? 60 / ((own.c.bpm || 120) + (own.bpmBonus || 0)) : 0.5;
  const drop = 0.17, landed = t >= drop, endT = life - t, dying = endT < 0.55;
  const beatPh = (game.t % bl) / bl, pump = landed && !dying ? Math.pow(1 - beatPh, 3) : 0, beatN = Math.floor(game.t / bl);
  // sucesos (una vez): aterrizaje, cada pulso, avería y explosión final
  if (!z._rk) z._rk = { land: false, beat: beatN, boom: false, spark: 0 };
  const st = z._rk;
  if (landed && !st.land) { st.land = true; rkRing(z.x, z.y, 18, R * 0.75, 0.45, 9, RK_PINK, 0); rkGlow(z.x + z.ax, z.y + z.ay, 54, 0.16, RK_PINK); for (let i = 0; i < 9; i++) { const v = i * TAU / 9, sx = z.x + z.ax + Math.cos(v) * 56, sy = z.y + z.ay + Math.sin(v) * 54; if (Math.hypot(sx - z.x, sy - z.y) > 36) rkSmoke(sx, sy, rand(13, 19), rand(0.5, 0.75), 10); } rkSparks(z.x, z.y, 10, 320, RK_VIO); if (game.shake !== undefined) game.shake = Math.max(game.shake, 5); }
  if (landed) {   // hasta dónde llega: un surco ondulado, oscuro por fuera y rosa por dentro, que salta con cada golpe (se lee en suelo claro y oscuro)
    const H = rkSpr('ampcerco', 640, k => { k.translate(320, 320); k.lineJoin = 'round'; for (const [w, c] of [[15, 'rgba(38,6,34,.72)'], [7.5, '#ff5fc0'], [2.6, '#ffe0f4']]) { k.strokeStyle = c; k.lineWidth = w; k.beginPath(); for (let i = 0; i <= 720; i++) { const a = i / 720 * TAU, m = Math.sin(a * 6), d = 304 + 7 * Math.sin(a * 72) * m * m; k.lineTo(Math.cos(a) * d, Math.sin(a) * d); } k.closePath(); k.stroke(); } });
    const na = acSuave(t, drop, drop + 0.16), q = R / 304 * (0.6 + 0.4 * na) * (1 - 0.018 * (1 - pump)); g.save(); g.translate(x, y); g.rotate(t * 0.25); g.scale(q, q); g.globalAlpha = na * (0.72 + 0.28 * pump) * (dying ? endT / 0.55 : 1); g.drawImage(H, -320, -320, 640, 640); g.restore();
  }
  if (landed && !dying && beatN !== st.beat) { st.beat = beatN; if (!J) rkRing(z.x, z.y, 36, R, 0.5, 6, beatN % 2 ? RK_VIO : RK_PINK, 4); let m = 0; for (const e of enemies) { if (e.dead || m > 12 || (e.x - z.x) ** 2 + (e.y - z.y) ** 2 > (R + e.r) ** 2) continue; m++; const a = Math.atan2(e.y - z.y, e.x - z.x); rkRing(e.x, e.y, e.r * 0.5, e.r + 12, 0.25, 3, RK_PINK, 2); rkSparks(e.x - Math.cos(a) * e.r, e.y - Math.sin(a) * e.r, 2, 160, RK_PINK, a, 0.5); } if (Math.random() < 0.7) rkNote(z.x + rand(-20, 20), z.y + rand(-20, 20), Math.random() * TAU, rand(40, 90), RK_FRET_RGB[beatN % 5], 24); }
  if (dying && Math.random() < 0.18) { const ax = z.x + z.ax, ay = z.y + z.ay, a = Math.random() * TAU; rkBolt(ax, ay, ax + Math.cos(a) * rand(30, 60), ay + Math.sin(a) * rand(30, 60), 0.15, Math.random() < 0.5 ? RK_VIO : '255,255,255'); }
  if (dying && !J && Math.random() < 0.3) { rkSparks(z.x + z.ax + rand(-22, 22), z.y + z.ay + rand(-22, 22), 2, 200, RK_GOLD); rkSmoke(z.x + z.ax + rand(-15, 15), z.y + z.ay + rand(-15, 15), 14, 0.7, 40); }
  if (J && endT < 0.12 && !st.boom) { st.boom = true; rfx({ k: 'rkrompe', x: z.x + z.ax, y: z.y + z.ay, r: R, life: 0.95 }); if (game.shake !== undefined) game.shake = Math.max(game.shake, 6); }
  if (endT < 0.12 && !st.boom) { st.boom = true; rkGlow(z.x + z.ax, z.y + z.ay, 210, 0.4, RK_PINK); rkGlow(z.x + z.ax, z.y + z.ay, 90, 0.25, '255,255,255'); if (game.shake !== undefined) game.shake = Math.max(game.shake, 6); for (let i = 0; i < 4; i++) rfx({ k: 'jet', x: z.x + z.ax + rand(-14, 14), y: z.y + z.ay + rand(-14, 14), life: 0.45, h: rand(50, 80) }); rkRing(z.x, z.y, 20, R * 1.1, 0.5, 10, RK_GOLD, 6); for (let i = 0; i < 14; i++) rkChunk(z.x, z.y, Math.random() * TAU, rand(80, 260), i % 3 ? '#1f1a24' : '#b8860b'); for (let i = 0; i < 6; i++) rkSmoke(z.x + rand(-25, 25), z.y + rand(-25, 25), rand(26, 40), rand(0.8, 1.2), 30); rkSparks(z.x, z.y, 14, 380, RK_GOLD); }
  const vis = endT < 0.1 ? 0 : 1, fadeIn = Math.min(1, t / 0.25), fadeOut = Math.min(1, endT / 0.4);
  // suelo: zona que vibra (dónde hace daño), con borde de ecualizador
  g.globalCompositeOperation = 'lighter';
  const ga = 0.13 * fadeIn * fadeOut * (0.8 + pump * 0.6);
  const gr = g.createRadialGradient(x, y, R * 0.15, x, y, R); gr.addColorStop(0, `rgba(${RK_PINK},${ga * 0.3})`); gr.addColorStop(0.8, `rgba(${RK_VIO},${ga * 0.6})`); gr.addColorStop(1, `rgba(${RK_PINK},${ga})`);
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
  const NB = OPT.fx === 'bajo' ? 32 : 48;
  for (let i = 0; i < NB && !J; i++) {
    const a = i / NB * TAU, h = (4 + 13 * Math.abs(Math.sin(i * 1.9 + beatN * 2.3)) * (0.35 + pump * 0.9)) * fadeIn * fadeOut;
    g.globalAlpha = 0.85; g.strokeStyle = `rgb(${RK_FRET_RGB[(i >> 2) % 5]})`; g.fillStyle = g.strokeStyle; efPuaR(g, x + Math.cos(a) * (R - 4 - h * 2.6), y + Math.sin(a) * (R - 4 - h * 2.6), x + Math.cos(a) * (R - 3), y + Math.sin(a) * (R - 3), 2.6);
  }
  g.globalAlpha = 0.7 * fadeIn * fadeOut; g.strokeStyle = `rgb(${RK_PINK})`; efAlcance(g, x, y, R * (1 + 0.012 * pump), 0.25);
  g.globalCompositeOperation = 'source-over';
  if (!vis) { g.globalAlpha = 1; return; }
  // el amplificador: cae del cielo con su sombra, se aplasta al aterrizar y bombea con el pulso
  const zf = landed ? 0 : Math.pow(1 - t / drop, 2) * 260, sq = landed ? 1 + 0.18 * Math.max(0, 1 - (t - drop) / 0.18) * Math.sin((t - drop) * 40) : 1;
  const shake = dying ? rand(-2.5, 2.5) : 0, S = 35 * (1 + pump * 0.05), bx = x + z.ax + shake, by = y + z.ay - zf + shake;
  g.globalAlpha = 0.45 * (1 - zf / 300); g.fillStyle = '#05030a'; g.beginPath(); g.ellipse(x + z.ax + 6, y + z.ay + 8, S * 1.25 * (1 - zf / 500), S * 0.8 * (1 - zf / 500), 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  {   // el cable: va del pedal que ella pisa al altavoz; el chispazo lo recorre y, al llegar, suena
    const own2 = z.o || P, a = z.ca === undefined ? (z.ca = own2 ? own2.angle : 0) : z.ca, r0 = 24, c = Math.cos(a), s = Math.sin(a), px = x + (c * 1.18 + s * 0.72) * r0, py = y + (s * 1.18 - c * 0.72) * r0, qx = x + z.ax, qy = y + z.ay, k1 = Math.min(1, t / 0.14), mx = x + s * 62 - c * 6, my = y - c * 62 - s * 6, pt = q => { const u = 1 - q; return [u * u * px + 2 * u * q * mx + q * q * qx, u * u * py + 2 * u * q * my + q * q * qy]; };
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = fadeOut; for (const [w, col] of [[5, 'rgba(6,3,12,.75)'], [2.6, '#2b2433'], [0.9, 'rgba(255,150,215,.75)']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 14; i++) { const p = pt(i / 14 * k1); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); }
    const v = landed ? beatPh * 2.2 : (t - 0.1) / (drop - 0.1); if (v > 0 && v < 1) { const p = pt(v); g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr(RK_PINK), p[0] - 15, p[1] - 15, 30, 30); g.drawImage(rkGlowSpr('255,255,255'), p[0] - 6, p[1] - 6, 12, 12); } g.restore();
  }
  if (J) { g.globalAlpha = 1; t3Copia(g, J, x + z.ax, y + z.ay + J.pies); return; }
  if (landed) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.5 + pump * 0.4) * fadeOut; g.drawImage(rkGlowSpr(RK_PINK), bx - S * 2.5, by - S * 2.5, S * 5, S * 5); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }   // luz por debajo: el mueble es negro y en los mapas oscuros no se veía
  g.save(); g.translate(bx, by); g.scale(sq, 2 - sq);
  const alta = artGet('fx-altavoz'); if (alta) { const q = alta.naturalHeight, d = S * 2.72; g.drawImage(alta, 0, 0, q, q, -d / 2, -d / 2, d, d); rkConos(g, [[-21, -25], [21, -25], [-21, 13], [21, 13]], 18, d / 130, pump); } else {
  const rr = (x0, y0, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x0, y0, w, h, r); else g.rect(x0, y0, w, h); };
  g.fillStyle = '#0b0910'; rr(-S - 3, -S - 3, S * 2 + 6, S * 2 + 6, 7); g.fill();
  const cab = g.createLinearGradient(-S, -S, S, S); cab.addColorStop(0, '#3a3242'); cab.addColorStop(0.5, '#221d29'); cab.addColorStop(1, '#141118'); g.fillStyle = cab; rr(-S, -S, S * 2, S * 2, 5); g.fill();
  g.strokeStyle = '#b8860b'; g.lineWidth = 1.6; rr(-S + 2.5, -S + 2.5, S * 2 - 5, S * 2 - 5, 4); g.stroke();
  for (let i = 0; i < 4; i++) {   // 4 conos de altavoz vistos desde arriba
    const sx = (i % 2 ? 1 : -1) * S * 0.48, sy = (i < 2 ? -1 : 1) * S * 0.48, r = S * 0.4 * (1 + pump * 0.14);
    const cg = g.createRadialGradient(sx - r * 0.3, sy - r * 0.3, r * 0.1, sx, sy, r); cg.addColorStop(0, '#4b4356'); cg.addColorStop(0.7, '#17131c'); cg.addColorStop(1, '#0a080d'); g.fillStyle = cg; g.beginPath(); g.arc(sx, sy, r, 0, TAU); g.fill();
    g.strokeStyle = '#2c2634'; g.lineWidth = 1; g.beginPath(); g.arc(sx, sy, r * 0.68, 0, TAU); g.stroke();
    g.fillStyle = pump > 0.5 ? `rgb(${RK_PINK})` : '#5b5166'; g.beginPath(); g.arc(sx, sy, r * 0.28, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(sx - r * 0.1, sy - r * 0.12, r * 0.1, 0, TAU); g.fill();
  }
  g.fillStyle = '#e9d5ff'; g.font = '900 8px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ROCK', 0, 0.5); }
  g.restore();
  { g.save(); g.translate(bx, by); g.scale(sq, 2 - sq); const q = S * 0.9, tubo = () => { g.beginPath(); g.moveTo(-q * 0.72, -q); g.lineTo(q * 0.72, -q); g.moveTo(-q * 0.72, q); g.lineTo(q * 0.72, q); g.stroke(); }; g.lineCap = 'round'; g.globalAlpha = (0.35 + 0.65 * pump) * fadeIn; g.strokeStyle = `rgba(${RK_PINK},.45)`; g.lineWidth = 6; tubo(); g.strokeStyle = '#ffd3ea'; g.lineWidth = 1.8; tubo(); g.restore(); }   // tubo de neón en el canto
  if (pump > 0.05) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = pump * 0.55 * fadeOut; g.drawImage(rkGlowSpr(RK_PINK), bx - 60, by - 60, 120, 120); g.globalCompositeOperation = 'source-over'; }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 4) ULTI «Concierto final»: escenario, focos, láseres, pirotecnia
function rkConos(g, P, r, k, pump, col) {   // los conos empujan aire: la tapa se enciende y sale un halo con cada golpe
  if (pump < 0.04) return; g.save(); g.globalCompositeOperation = 'lighter';
  for (const [i, [x, y]] of P.entries()) { const R = r * k * (0.5 + pump * 0.75); const im = col ? cdSoft(rkRgb(col(i))) : rkGlowSpr(RK_PINK); g.save(); g.globalAlpha *= Math.min(1, pump * 1.1); g.drawImage(im, x * k - R, y * k - R, R * 2, R * 2); g.restore(); }
  g.restore();
}
const rkRgb = h => h[0] === '#' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',') : h;
function rkConcertState(Q) {   // devuelve el estado visual del concierto de un jugador (se crea al detectar que empieza)
  const on = Q.ultBuff && Q.ultBuff.id === 'concert';
  if (on && !Q._rkCon) {
    Q._rkCon = { t0: game.t, beat: -1, end: 0 };
    // acorde de arranque: destello, onda doble, rayos desde la guitarra y confeti
    const d3 = t3Mio(Q); rkGlow(Q.x, Q.y, 220, 0.3, RK_PINK); if (!d3) {   // en 3D las ondas, los focos y las chispas los pone 179
    rkRing(Q.x, Q.y, 24, 330, 0.7, 14, RK_PINK, 8); rkRing(Q.x, Q.y, 10, 230, 0.5, 6, RK_GOLD, 0);
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + rand(-0.2, 0.2), L = rand(90, 170); rkBolt(Q.x, Q.y, Q.x + Math.cos(a) * L, Q.y + Math.sin(a) * L, rand(0.25, 0.4), i % 2 ? RK_VIO : RK_PINK); } rkSparks(Q.x, Q.y, 18, 420, RK_GOLD); }
    rkConfetti(Q.x, Q.y, d3 ? 24 : 40);
    if (game.shake !== undefined) game.shake = Math.max(game.shake, 8);
  }
  if (!on && Q._rkCon && !Q._rkCon.end) Q._rkCon.end = game.t;
  if (Q._rkCon && Q._rkCon.end && game.t - Q._rkCon.end > 0.8) Q._rkCon = null;
  return Q._rkCon;
}
function rkConcertK(st) { const a = Math.min(1, (game.t - st.t0) / 0.5); return st.end ? a * Math.max(0, 1 - (game.t - st.end) / 0.8) : a; }
function rkStackPos(Q, side) { return [Q.x + side * 175, Q.y - 40]; }
function drawConcertGround(Q, cx, cy) {
  const st = rkConcertState(Q); if (!st) return;
  const d3 = t3Mio(Q), g = ctx, k = rkConcertK(st), t = game.t, bl = 60 / ((Q.c.bpm || 120) + (Q.bpmBonus || 0)), beatN = Math.floor(t / bl), pump = Math.pow(1 - (t % bl) / bl, 3) * (st.end ? 0 : 1);
  // cada pulso: onda ondulada hasta el borde de la pantalla (el daño es a todo lo que está en pantalla), columnas de fuego y golpes en los mobs
  if (!st.end && beatN !== st.beat) {
    const first = st.beat < 0; st.beat = beatN;
    if (!first) {
      const rgb = RK_FRET_RGB[beatN % 5]; if (!d3) {
      rkRing(Q.x, Q.y, 40, Math.max(VW, VH) * 0.75, 0.55, 12, rgb, 9); rkRing(Q.x, Q.y, 20, Math.max(VW, VH) * 0.5, 0.4, 5, '255,255,255', 0);
      const n = OPT.fx === 'bajo' ? 3 : 6, a0 = beatN * 0.7;
      for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, px = Q.x + Math.cos(a) * 230, py = Q.y + Math.sin(a) * 230; rfx({ k: 'jet', x: px, y: py, life: 0.6, h: rand(110, 150) }); for (let j = 0; j < 5; j++) rfx({ k: 'chunk', x: px, y: py, z: 4, vz: rand(380, 560), g: 900, vx: rand(-40, 40), vy: rand(-40, 40), drag: 0.6, life: rand(0.6, 0.9), col: j % 2 ? '#fde047' : '#fb923c', rot: 0, vr: 0, w: 4, h: 4 }); rkSmoke(px, py, 20, 0.8, 50); } }
      let m = 0; for (const e of enemies) { if (e.dead || m >= 30) continue; const ex = e.x - cx, ey = e.y - cy; if (ex < -20 || ey < -20 || ex > VW + 20 || ey > VH + 20) continue; m++; rkGlow(e.x, e.y, 30, 0.2, rgb); if (m % 3 === 0) rkNote(e.x, e.y, Math.random() * TAU, 40, rgb, 20); }
      if (beatN % 4 === 0) rkConfetti(Q.x, Q.y, 18);
    }
  }
  // escenario: tarima de luz bajo ella, cables al suelo y las dos torres de altavoces
  const x = Q.x - cx, y = Q.y - cy;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.35 + pump * 0.3) * k; g.drawImage(rkGlowSpr(RK_PINK), x - 140, y - 140, 280, 280); g.globalCompositeOperation = 'source-over';
  for (const side of [-1, 1]) {
    const [wx, wy] = rkStackPos(Q, side), sx = wx - cx, sy = wy - cy, appear = Math.min(1, (t - st.t0) / 0.35), zf = (1 - appear) * 220;
    g.globalAlpha = 0.5 * k * appear; g.fillStyle = '#05030a'; g.beginPath(); g.ellipse(sx + 8, sy + 10, 34, 46, 0, 0, TAU); g.fill();
    g.globalAlpha = k; g.strokeStyle = '#1a1520'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + sx) / 2, y + 40, sx, sy - zf + 30); g.stroke();
    const J = (side < 0 ? Q._taL : Q._taR) && t3HeDe(side < 0 ? Q._taL : Q._taR); if (J) { g.globalAlpha = Math.min(1, (t - st.t0) / 0.06); t3Copia(g, J, sx, sy + J.pies); } g.save(); g.translate(sx, sy - zf); const sc = J ? 0 : 1 + pump * 0.06; g.scale(sc, sc);
    const alta = artGet('fx-altavoz'); if (alta) { const q = alta.naturalHeight, d = 104; g.drawImage(alta, q, 0, q, q, -d / 2, -d / 2, d, d); rkConos(g, [[-17, -29], [17, -29], [-17, 2], [17, 2], [-17, 33], [17, 33]], 15, d / 130, pump, i => FRETS[(beatN + i) % 5]); } else {
    g.fillStyle = '#0b0910'; g.fillRect(-30, -42, 60, 84); const cab = g.createLinearGradient(-28, -40, 28, 40); cab.addColorStop(0, '#3a3242'); cab.addColorStop(1, '#141118'); g.fillStyle = cab; g.fillRect(-27, -39, 54, 78);
    g.strokeStyle = '#b8860b'; g.lineWidth = 1.4; g.strokeRect(-25, -37, 50, 74);
    for (let i = 0; i < 6; i++) { const ox = (i % 2 ? 12 : -12), oy = -24 + Math.floor(i / 2) * 24, r = 10 * (1 + pump * 0.18); g.fillStyle = '#17131c'; g.beginPath(); g.arc(ox, oy, r, 0, TAU); g.fill(); g.fillStyle = pump > 0.4 ? FRETS[(beatN + i) % 5] : '#4b4356'; g.beginPath(); g.arc(ox, oy, r * 0.35, 0, TAU); g.fill(); } }
    g.restore();
    if (appear >= 1 && !st['l' + side] && !d3) { st['l' + side] = true; rkRing(wx, wy, 20, 120, 0.4, 7, RK_VIO, 0); for (let i = 0; i < 4; i++) rkSmoke(wx + (i % 2 ? 44 : -44) + rand(-8, 8), wy + rand(-30, 48), 15, 0.55, 15); }
    if (!d3 && pump > 0.6 && Math.random() < 0.5) rkRing(wx, wy, 30, 70, 0.3, 3, RK_PINK, 2);
  }
  g.globalAlpha = 1;
}
function drawConcertSky(cx, cy) {   // en pantalla: oscuridad de escenario, focos que barren y láseres (sustituye al tinte plano)
  const g = ctx;
  for (const Q of players) {
    const st = Q._rkCon; if (!st || Q.dead) continue;
    const k = rkConcertK(st), t = game.t, bl = 60 / ((Q.c.bpm || 120) + (Q.bpmBonus || 0)), pump = Math.pow(1 - (t % bl) / bl, 3) * (st.end ? 0 : 1), beatN = Math.floor(t / bl);
    const x = Q.x - cx, y = Q.y - cy;
    // oscuridad de sala con el centro despejado (no tapa a los mobs cercanos)
    const vg = g.createRadialGradient(x, y, 120, x, y, Math.max(VW, VH) * 0.8); vg.addColorStop(0, 'rgba(8,3,16,0)'); vg.addColorStop(1, `rgba(8,3,16,${0.55 * k})`);
    g.fillStyle = vg; g.fillRect(0, 0, VW, VH);
    g.globalCompositeOperation = 'lighter';
    // 4 focos desde las esquinas que barren alrededor de ella
    const rigs = [[0, -20], [VW, -20], [-20, VH], [VW + 20, VH]];
    rigs.forEach(([ox, oy], i) => {
      const tx = x + Math.sin(t * (0.9 + i * 0.23) + i * 1.7) * 220, ty = y + Math.cos(t * (1.1 + i * 0.17) + i) * 150, rgb = RK_FRET_RGB[(i + beatN) % 5];
      efFoco(g, ox, oy, tx, ty, 88, rgb, (0.62 + pump * 0.3) * k); g.globalAlpha = 1;
    });
    // láseres finos desde la tarima, que giran y parpadean con el pulso
    const nl = OPT.fx === 'bajo' ? 3 : 6; g.lineCap = 'round';
    for (let i = 0; i < nl; i++) {
      const a = t * (i % 2 ? 0.8 : -0.6) + i / nl * TAU, L = Math.max(VW, VH), rgb = RK_FRET_RGB[i % 5], al = (0.16 + pump * 0.42) * k;
      efFoco(g, x + Math.cos(a) * 30, y + Math.sin(a) * 30, x + Math.cos(a) * L * 0.55, y + Math.sin(a) * L * 0.55, 10, rgb, al * 1.3);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
}

// ---------------------------------------------------------------- capas (las llama render)
function drawRockGround(cx, cy) {
  rfxTick();
  for (const Q of players) {
    if (Q.dead) continue;
    if (Q.solo && !(Q._rkSolo && !Q._rkSolo.t1)) { Q._rkSolo = { t0: game.t, t1: 0 }; rfx({ k: 'rksolo', x: Q.x, y: Q.y, life: 0.5 }); }
    if (!Q.solo && Q._rkSolo && !Q._rkSolo.t1) { Q._rkSolo.t1 = game.t; if (t3Mio(Q) && !Q.dead) later(0.36, () => rfx({ k: 'rksolofin', x: Q.x, y: Q.y, life: 0.6 })); }
    if (Q._rkSolo && Q._rkSolo.t1 && game.t - Q._rkSolo.t1 > 0.5) Q._rkSolo = null;
    drawSoloAura(Q, cx, cy, 0);
    if (Q.ultBuff && Q.ultBuff.id === 'concert' || Q._rkCon) drawConcertGround(Q, cx, cy);
  }
  drawRfx(cx, cy, 0);
}
function drawRockAir(cx, cy) {
  for (const Q of players) if (!Q.dead) drawSoloAura(Q, cx, cy, 1);
  drawRfx(cx, cy, 1);
}
