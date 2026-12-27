'use strict';
// =============================================================== Omnichico (Ben 10): reloj alienígena, aliens y Alien X
// Estética: el destello verde del reloj (símbolo de reloj de arena dentro de un círculo), cada alien con su propia
// presencia (llamas, cristales, estelas de velocidad, sombra fantasma, chispas eléctricas…) y golpes con su carácter,
// y Alien X como un trozo de espacio con estrellas y constelaciones. La transformación y el fin del reloj se detectan
// por el cambio de `alien` (llega al invitado), así que todos ven el destello. Prefijo `om`.

const OM_G = '74,222,128', OM_GD = '22,163,74', OM_RED = '239,68,68', OM_W = '255,255,255';
const omH = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const OM_RGB = { llama: '249,115,22', diamante: '74,222,128', turbo: '96,165,250', cuatro: '248,113,113', espectro: '196,181,253', enredadera: '163,230,53', fiera: '251,146,60', circuito: '74,222,128', minusculo: '209,213,219', chispa: '147,197,253' };

// símbolo del reloj: círculo con dos triángulos que se tocan por la punta
const omEsfera = rgb => efEstHoja('omsym' + rgb, 300, (q, H) => {   // la esfera del reloj: aro metálico biselado, cristal oscuro y el reloj de arena encendido por dentro
  const R = H * 0.8, c = `rgb(${rgb})`, luz = `rgb(${rgb.split(',').map(v => Math.round(+v + (255 - v) * 0.72))})`, hondo = `rgb(${rgb.split(',').map(v => Math.round(v * 0.32))})`, negro = `rgb(${rgb.split(',').map(v => Math.round(v * 0.09 + 4))})`;
  const rad = (r, L) => { const G = q.createRadialGradient(-R * 0.1, -R * 0.12, 0, 0, 0, r); L.forEach(([p, k]) => G.addColorStop(p, k)); return G; }, disco = r => { q.beginPath(); q.arc(0, 0, r, 0, TAU); };
  q.shadowColor = c; q.shadowBlur = H * 0.17; q.fillStyle = hondo; disco(R); q.fill(); q.shadowBlur = 0;
  let G = q.createLinearGradient(-R * 0.7, -R * 0.7, R * 0.7, R * 0.7); [[0, '#f2f6f4'], [0.28, '#9aa8a2'], [0.5, '#39423e'], [0.72, '#7d8a85'], [1, '#1d2421']].forEach(([p, k]) => G.addColorStop(p, k)); q.fillStyle = G; disco(R); q.fill();   // aro de metal
  G = q.createLinearGradient(-R * 0.6, -R * 0.6, R * 0.6, R * 0.6); G.addColorStop(0, '#1b211e'); G.addColorStop(1, '#a9b6b0'); q.fillStyle = G; disco(R * 0.885); q.fill();
  q.fillStyle = c; disco(R * 0.86); q.fill(); q.fillStyle = rad(R * 0.8, [[0, hondo], [0.7, negro], [1, '#030504']]); disco(R * 0.8); q.fill();   // ranura de luz y cristal negro
  for (let i = 0; i < 24; i++) { q.save(); q.rotate(i * TAU / 24); q.fillStyle = i % 6 ? 'rgba(10,14,12,.75)' : luz; q.fillRect(R * 0.915, -R * (i % 6 ? 0.008 : 0.02), R * 0.05, R * (i % 6 ? 0.016 : 0.04)); q.restore(); }
  q.save(); disco(R * 0.775); q.clip();
  const reloj = k => { q.beginPath(); for (const s of [-1, 1]) { q.moveTo(-R * 0.6 * k, s * R * 0.9); q.lineTo(-R * 0.045 * k, s * R * 0.03); q.lineTo(R * 0.045 * k, s * R * 0.03); q.lineTo(R * 0.6 * k, s * R * 0.9); q.closePath(); } };
  q.shadowColor = c; q.shadowBlur = H * 0.14; q.fillStyle = c; reloj(1); q.fill(); q.fill(); q.shadowBlur = 0; q.fillStyle = rad(R * 0.8, [[0, '#ffffff'], [0.22, luz], [0.7, c], [1, c]]); q.fill();
  q.save(); reloj(1); q.clip(); q.lineWidth = R * 0.05; q.strokeStyle = 'rgba(0,0,0,.42)'; q.translate(-R * 0.012, -R * 0.02); reloj(1); q.stroke(); q.translate(R * 0.03, R * 0.045); q.lineWidth = R * 0.03; q.strokeStyle = luz; q.globalAlpha = 0.8; reloj(1); q.stroke(); q.globalAlpha = 0.2; q.strokeStyle = '#fff'; q.lineWidth = R * 0.012; for (let i = 1; i < 6; i++) { disco(R * 0.15 * i); q.stroke(); } q.restore();
  G = q.createLinearGradient(0, -R * 0.8, 0, R * 0.1); G.addColorStop(0, 'rgba(255,255,255,.34)'); G.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = G; q.beginPath(); q.ellipse(-R * 0.08, -R * 0.42, R * 0.6, R * 0.32, -0.16, 0, TAU); q.fill(); q.restore();   // brillo del cristal
});
function omSymbol(g, x, y, R, rgb, al, rot) {
  const s = omEsfera(rgb), K = R / 0.8; g.save(); g.translate(x, y); g.rotate(rot || 0); g.globalAlpha = al; g.globalCompositeOperation = 'source-over'; g.drawImage(s, -K, -K, K * 2, K * 2); g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- transformación y fin del reloj (detectados por cambio de estado)
function omWatch(Q) {
  const a = Q.alien, prev = Q._omA;
  if (prev === undefined) { Q._omA = a; Q._omX = Q.alienX; return; }
  if (Q.alienX && !Q._omX) omAlienXCast(Q);
  Q._omX = Q.alienX;
  if (a === prev) return; Q._omA = a;
  if (a >= 0) {   // ¡destello verde!
    rfx({ k: 'omflash', x: Q.x, y: Q.y, life: 0.55, rgb: OM_G, q: Q }); rfx({ k: 'omsym', x: Q.x, y: Q.y, life: 0.7, rgb: OM_G, r: 70 });
    rkRing(Q.x, Q.y, 14, 110, 0.4, 5, OM_G); rkGlow(Q.x, Q.y, 70, 0.25, OM_G);
    for (let i = 0; i < 18; i++) { const an = i * TAU / 18, v = rand(180, 320); rfx({ k: 'omray', x: Q.x, y: Q.y, a: an, life: rand(0.25, 0.4), v, rgb: i % 3 ? OM_G : OM_W }); }
    for (let i = 0; i < 2; i++) rfx({ k: 'omhelix', x: Q.x, y: Q.y, life: 0.6, ph: i * Math.PI, q: Q });
    const A = ALIENS[a], c = OM_RGB[A.id] || OM_G; for (let i = 0; i < 10; i++) { const an = Math.random() * TAU, v = rand(80, 200); rfx({ k: 'ommote', x: Q.x, y: Q.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, drag: 0.08, life: rand(0.4, 0.7), rgb: c }); }
  } else if (prev >= 0) {   // el reloj se apaga: destello rojo y pitidos
    rfx({ k: 'omflash', x: Q.x, y: Q.y, life: 0.4, rgb: OM_RED, q: Q }); rfx({ k: 'omsym', x: Q.x, y: Q.y, life: 0.9, rgb: OM_RED, r: 40, beep: 1 });
    for (let i = 0; i < 3; i++) rfx({ k: 'omring', x: Q.x, y: Q.y, life: 0.35, d: i * 0.18, r: 60, rgb: OM_RED });
  }
}

// ---------------------------------------------------------------- presencia de cada alien (capa de suelo y de aire)
function omAura(Q, cx, cy, layer) {
  const g = ctx, A = Q.alien >= 0 ? ALIENS[Q.alien] : null, x = Q.x - cx, y = Q.y - cy, t = game.t, r = Q.r * (A && A.sc ? A.sc : 1);
  if (Q.alienX) { omAlienXAura(Q, x, y, layer); return; }
  if (!A) { if (layer === 1 && Q.omniCd > 0 && Math.sin(t * 12) > 0.6) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(OM_RED), x - 12, y - 12, 24, 24); g.restore(); } return; }   // reloj en rojo mientras se recarga
  const id = A.id, rgb = OM_RGB[id];
  g.save(); g.globalCompositeOperation = 'lighter';
  if (layer === 0) {
    if (id === 'llama') { g.globalAlpha = 0.5 + 0.1 * Math.sin(t * 13); g.drawImage(rkGlowSpr(rgb), x - r * 3, y - r * 3, r * 6, r * 6); }
    else if (id === 'chispa' || id === 'circuito' || id === 'diamante') { g.globalAlpha = 0.3; g.drawImage(rkGlowSpr(rgb), x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8); }
    else if (id === 'espectro') { g.globalCompositeOperation = 'source-over'; for (let k = 3; k >= 1; k--) { const hx = Q._omPx ? Q._omPx[k] : null; if (!hx) continue; g.globalAlpha = 0.12 * (4 - k); g.fillStyle = '#ede9fe'; g.beginPath(); g.arc(hx[0] - cx, hx[1] - cy, r * (1 - k * 0.08), 0, TAU); g.fill(); } }
  } else {
    if (id === 'llama') {   // llamas que suben del cuerpo
      if (Math.random() < 0.7) rfx({ k: 'omflame', x: Q.x + rand(-r, r) * 0.7, y: Q.y + rand(-r, r) * 0.7, vx: rand(-15, 15), vy: rand(-70, -40), drag: 0.6, life: rand(0.3, 0.5), s: rand(5, 9) });
    } else if (id === 'chispa') { if (Math.random() < 0.25) { const a = Math.random() * TAU; rkBolt(Q.x + Math.cos(a) * r, Q.y + Math.sin(a) * r, Q.x + Math.cos(a + 0.5) * r * 2, Q.y + Math.sin(a + 0.5) * r * 2, 0.07, '191,219,254'); } }
    else if (id === 'diamante') { const k = (t * 0.7) % 1; if (k < 0.25) { const p = k / 0.25, a = -2.2 + p * 1.4; g.globalAlpha = Math.sin(p * Math.PI); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.9 - 5, y + Math.sin(a) * r * 0.9); g.lineTo(x + Math.cos(a) * r * 0.9 + 5, y + Math.sin(a) * r * 0.9); g.moveTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9 - 5); g.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9 + 5); g.stroke(); } }
    else if (id === 'turbo' && Q.moving) { if (Math.random() < 0.6) { const a = Q.angle + Math.PI + rand(-0.6, 0.6); rfx({ k: 'omstreak', x: Q.x + Math.cos(a) * r, y: Q.y + Math.sin(a) * r, a: Math.atan2(Q.y - (Q._omLy || Q.y), Q.x - (Q._omLx || Q.x)), life: 0.22, rgb }); } }
    else if (id === 'circuito') { const k = (t * 2) % 1; g.globalAlpha = 0.8 * (1 - k); g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 1.5; efCirc(g, x, y, r * (1 + k * 0.8)); }
  }
  g.restore(); g.globalAlpha = 1;
  if (layer === 1) {   // posiciones anteriores (para la estela del fantasma y de Turbo)
    Q._omLx = Q.x; Q._omLy = Q.y; const P0 = Q._omPx || (Q._omPx = []); if (!Q._omPt || t - Q._omPt > 0.05) { Q._omPt = t; P0.unshift([Q.x, Q.y]); if (P0.length > 4) P0.length = 4; }
  }
}

// ---------------------------------------------------------------- golpes cuerpo a cuerpo de cada alien
function omPuno(g, x0, y0, x1, y1, w, piel, manga, bor) {   // brazo que golpea: manga con volumen, puño de tela y los cuatro nudillos cerrados
  const a = Math.atan2(y1 - y0, x1 - x0), LT = Math.hypot(x1 - x0, y1 - y0), c0 = Math.max(0, LT - w * 3.6), L = LT - c0; g.save(); g.translate(x0, y0); g.rotate(a);
  if (c0 > 4) { const e = g.createLinearGradient(0, 0, c0 + w, 0); e.addColorStop(0, 'rgba(255,255,255,0)'); e.addColorStop(1, 'rgba(255,255,255,.5)'); g.fillStyle = e; for (const [v, h] of [[-0.42, 0.1], [0.05, 0.16], [0.4, 0.08]]) g.fillRect(c0 * 0.15, (v - h / 2) * w, c0 * 0.85 + w, h * w); } g.translate(c0, 0);   // el puño sale disparado: detrás queda aire, no un brazo de goma
  const m = (c, k, w0, w1, oy) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, oy - w0); g.quadraticCurveTo(L * 0.45, oy - w0 * 1.15, L * k, oy - w1); g.lineTo(L * k, oy + w1); g.quadraticCurveTo(L * 0.45, oy + w0 * 1.15, 0, oy + w0); g.closePath(); g.fill(); };
  m(bor, 1, w * 0.62, w * 0.56, 0); m(manga, 0.98, w * 0.46, w * 0.42, 0); g.globalAlpha *= 0.35; m('#ffffff', 0.96, w * 0.13, w * 0.1, -w * 0.2); g.globalAlpha /= 0.35;
  const h = w * 0.86; g.fillStyle = bor; g.fillRect(L - w * 0.34, -w * 0.6, w * 0.34, w * 1.2); g.fillStyle = manga; g.fillRect(L - w * 0.26, -w * 0.5, w * 0.2, w);
  g.fillStyle = bor; g.beginPath(); g.ellipse(L + h * 0.62, 0, h * 0.98, h * 0.9, 0, 0, TAU); g.fill(); const q = g.createLinearGradient(0, -h, 0, h); q.addColorStop(0, piel[0]); q.addColorStop(1, piel[1]); g.fillStyle = q; g.beginPath(); g.ellipse(L + h * 0.6, 0, h * 0.8, h * 0.72, 0, 0, TAU); g.fill();
  for (let i = 0; i < 4; i++) { const v = (i - 1.5) * h * 0.38; g.fillStyle = bor; g.beginPath(); g.ellipse(L + h * 1.22, v, h * 0.36, h * 0.24, 0, 0, TAU); g.fill(); g.fillStyle = q; g.beginPath(); g.ellipse(L + h * 1.2, v, h * 0.27, h * 0.16, 0, 0, TAU); g.fill(); }
  g.fillStyle = bor; g.beginPath(); g.ellipse(L + h * 0.62, h * 0.52, h * 0.5, h * 0.25, -0.25, 0, TAU); g.fill(); g.fillStyle = piel[1]; g.beginPath(); g.ellipse(L + h * 0.6, h * 0.5, h * 0.4, h * 0.15, -0.25, 0, TAU); g.fill(); g.restore();
}
function omSlashFx(s, x, y, f) {
  const g = ctx, fx = s.fx, R = s.range, fl = s.flip || 1, a = s.ang, ca = Math.cos(a), sa = Math.sin(a);
  if (!s._om) { s._om = 1; const hx = s.x + ca * R * 0.85, hy = s.y + sa * R * 0.85;   // al empezar: polvo, chispas o cascotes según el alien
    if (fx === 'quad') { for (let i = 0; i < 6; i++) rkChunk(hx, hy, a + rand(-1, 1), rand(90, 200), ['#57534e', '#78716c'][i % 2]); kjDust(hx, hy, 30, 0.7, ca * 60, sa * 60); }
    else if (fx === 'fierce') { for (let i = 0; i < 6; i++) { const aa = a + rand(-0.8, 0.8), v = rand(120, 260); rfx({ k: 'ommote', x: hx, y: hy, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.05, life: 0.25, rgb: '251,146,60' }); } }
    else if (fx === 'speed') { for (let i = 0; i < 4; i++) rfx({ k: 'omstreak', x: s.x + ca * R * rand(0.3, 1), y: s.y + sa * R * rand(0.3, 1) + rand(-20, 20), a: a + rand(-0.4, 0.4), life: 0.18, rgb: '191,219,254' }); }
    else if (fx === 'vine') { for (let i = 0; i < 4; i++) rfx({ k: 'omleaf', x: s.x + ca * R, y: s.y + sa * R, vx: rand(-90, 90), vy: rand(-90, 90), drag: 0.2, life: rand(0.5, 0.8), rot: Math.random() * TAU, vr: rand(-8, 8) }); }
    else if (fx === 'ghost') { for (let i = 0; i < 3; i++) rfx({ k: 'omwisp', x: hx + rand(-15, 15), y: hy + rand(-15, 15), vx: rand(-20, 20), vy: rand(-40, -15), drag: 0.5, life: 0.7, s: rand(10, 16) }); }
  }
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (fx === 'speed') {   // Turbo: cortes de aire rapidísimos, siluetas azules y líneas de velocidad
    g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) { const p = Math.min(1, f * 3 - k * 0.3); if (p <= 0) continue; const al = (1 - f) * (1 - k * 0.25); g.globalAlpha = al * 0.45; g.fillStyle = '#1e3a8a'; g.beginPath(); g.arc(R * 0.35 * p, (k - 1) * 12 * fl, 13, 0, TAU); g.fill(); g.globalAlpha = al; g.strokeStyle = '#60a5fa'; g.lineWidth = 2; g.stroke(); }
    for (let k = 0; k < 5; k++) { const o = (k - 2) * 0.22 * fl, p = Math.min(1, f * 4); efZarpa(g, 0, 0, R * (0.55 + k * 0.09), o - 0.55 * p, o + 0.55 * p, k % 2 ? 5 : 9, k % 2 ? '#d6efff' : '#3b82f6', (1 - f) * 0.95); }
  } else if (fx === 'quad') {   // Cuatrobrazos: cuatro puños rojos con guantes y onda que levanta el suelo
    g.translate(x, y); g.rotate(a); const ext = f < 0.3 ? rkOut(f / 0.3) : 1 - (f - 0.3) / 0.7;
    for (const [oy, d] of [[-24, 0.82], [-8, 1], [8, 1], [24, 0.82]]) { const L = R * 0.8 * d * ext + 12;
      omPuno(g, 6, oy * 0.55, L, oy, 13, ['#f87171', '#b91c1c'], '#dc2626', '#3f0a0a'); }
    if (f > 0.22) { const q = (f - 0.22) / 0.78; efZarpa(g, R * 0.6, 0, 18 + q * R * 0.6, -1.05, 1.05, 11 * (1 - q) + 2, '#ffd36b', (1 - q) * 0.9); efZarpa(g, R * 0.6, 0, 8 + q * R * 0.42, -1.2, 1.2, 7 * (1 - q) + 1.5, '#ff5a4a', (1 - q) * 0.9); g.globalCompositeOperation = 'lighter';
      if (q < 0.35) { g.globalAlpha = 1 - q / 0.35; g.drawImage(rkGlowSpr('254,240,138'), R * 0.85 - 28, -28, 56, 56); } }
  } else if (fx === 'ghost') {   // Espectro: zarcillos de sombra con el borde lila y un ojo que se abre
    const p = Math.min(1, f * 3);
    for (let k = 0; k < 4; k++) { const aa = a + (k - 1.5) * s.arc / 4; g.beginPath(); for (let q = 0; q <= 1.001; q += 0.08) { const r = R * q * p, w = Math.sin(q * 9 + f * 12 + k) * 9 * q; g.lineTo(x + Math.cos(aa) * r - Math.sin(aa) * w, y + Math.sin(aa) * r + Math.cos(aa) * w); }
      g.globalAlpha = (1 - f) * 0.8; g.strokeStyle = '#1e1b4b'; g.lineWidth = 7; g.stroke(); g.globalAlpha = (1 - f); g.strokeStyle = '#c4b5fd'; g.lineWidth = 2.5; g.stroke(); }
    const ex = x + ca * R * 0.7, ey = y + sa * R * 0.7, op = Math.sin(Math.min(1, f * 2) * Math.PI); g.globalAlpha = 1 - f; g.fillStyle = '#0f0a1e'; g.beginPath(); g.ellipse(ex, ey, 11, 6 * op + 0.5, a + Math.PI / 2, 0, TAU); g.fill(); g.fillStyle = '#a78bfa'; g.beginPath(); g.arc(ex, ey, 3.5 * op, 0, TAU); g.fill();
  } else if (fx === 'vine') {   // Enredadera: liana con espinas y hojas que restalla con un chasquido en la punta
    const ext = f < 0.35 ? rkOut(f / 0.35) : 1, L = R * ext, wob = (1 - f) * 20 * fl;
    g.translate(x, y); g.rotate(a); g.globalAlpha = Math.min(1, (1 - f) * 2.2);
    g.strokeStyle = '#1a2e05'; g.lineWidth = 8; g.beginPath(); g.moveTo(10, 0); g.bezierCurveTo(L * 0.35, -wob, L * 0.7, wob, L, 0); g.stroke(); g.strokeStyle = '#4d7c0f'; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#a3e635'; g.lineWidth = 1.5; g.stroke();
    for (let k = 1; k < 9; k++) { const q = k / 9, lx = L * q, ly = (q < 0.5 ? -wob : wob) * Math.sin(q * Math.PI) * 0.75, sd = k % 2 ? -1 : 1; g.fillStyle = '#fef9c3'; g.beginPath(); g.moveTo(lx - 3, ly + sd * 2); g.lineTo(lx, ly + sd * 7); g.lineTo(lx + 3, ly + sd * 2); g.fill(); if (k % 3 === 0) hell(lx, ly - sd * 7, 6, 2.6, sd * 0.6, '#84cc16', '#365314', 0.8); }
    if (f > 0.3 && f < 0.6) { const q = (f - 0.3) / 0.3; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - q; g.strokeStyle = '#ecfccb'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { const aa = k * TAU / 6; efPua(g, L + Math.cos(aa) * 4, Math.sin(aa) * 4, L + Math.cos(aa) * (8 + q * 14), Math.sin(aa) * (8 + q * 14)); } }
  } else if (fx === 'fierce') {   // Fiera: tres zarpazos anchos, rojos por fuera y blancos en el centro
    g.translate(x, y); g.rotate(a); const sw = Math.min(1, f * 4), al = f < 0.5 ? 1 : 1 - (f - 0.5) / 0.5;
    for (let k = -1; k <= 1; k++) { const ox = R * 0.3, oy = -R * 0.5 * fl + k * 11, ex = R * 0.95, ey = R * 0.45 * fl + k * 11, px = ox + (ex - ox) * sw, py = oy + (ey - oy) * sw;
      g.globalAlpha = al; g.strokeStyle = '#7c2d12'; g.lineWidth = 7; g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo((ox + px) / 2 + 6, (oy + py) / 2, px, py); g.stroke(); g.strokeStyle = '#fb923c'; g.lineWidth = 4.5; g.stroke(); g.strokeStyle = '#fff7ed'; g.lineWidth = 1.5; g.stroke(); }
  } else {   // Minúsculo o el chico: puñetazo rápido con estrella pequeña
    g.translate(x, y); g.rotate(a); const ext = f < 0.35 ? f / 0.35 : 1 - (f - 0.35) / 0.65, L = R * 0.8 * ext + 8, oy = 6 * fl, tiny = fx === undefined && (s.o || P).alien === 8;
    const skin = tiny ? '#d1d5db' : SKIN.claro; omPuno(g, 5, oy, L, oy * 0.4, tiny ? 7 : 11, [skin, tiny ? '#8b939f' : '#d99a72'], tiny ? '#6b7280' : '#1f9d4c', '#10231a');
    if (f > 0.25 && f < 0.6) { const q = (f - 0.25) / 0.35; impactStar(R * 0.85, oy * 0.4, (tiny ? 8 : 12) * (0.6 + q * 0.6), 1 - q); }
  }
  g.restore();
  return true;
}

// ---------------------------------------------------------------- proyectiles: bola de fuego de Llamarada y láseres de Circuito / Alien X
function drawOmFire(b, x, y, a) {
  const g = ctx, r = b.r, c = Math.cos(a), s = Math.sin(a), t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 1; k <= 5; k++) { const R = r * (2.2 - k * 0.25), j = Math.sin(t * 40 + k * 2 + b.x) * 2; g.globalAlpha = 0.5 - k * 0.07; g.drawImage(rkGlowSpr(k < 3 ? '251,146,60' : '220,38,38'), x - c * k * r * 0.9 - R - s * j, y - s * k * r * 0.9 - R + c * j, R * 2, R * 2); }
  g.globalAlpha = 1; g.fillStyle = '#fb923c'; g.beginPath(); for (let i = 0; i < 10; i++) { const aa = a + i * TAU / 10, rr = r * (1 + 0.25 * Math.sin(t * 30 + i * 2.1)); g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } g.closePath(); g.fill();
  g.fillStyle = '#fef08a'; g.beginPath(); g.arc(x + c * r * 0.2, y + s * r * 0.2, r * 0.55, 0, TAU); g.fill();
  g.restore();
  if (Math.random() < 0.4) rfx({ k: 'omflame', x: b.x, y: b.y, vx: rand(-20, 20), vy: rand(-40, -10), drag: 0.5, life: 0.3, s: r * 0.8 });
}
function drawOmLaser(b, x, y, a, cosmic) {
  const g = ctx, c = Math.cos(a), s = Math.sin(a), L = cosmic ? 70 : 34, rgb = cosmic ? '224,231,255' : OM_G, r = b.r;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  g.globalAlpha = 0.45; g.strokeStyle = `rgb(${cosmic ? '134,239,172' : OM_GD})`; g.lineWidth = r * 3.2; g.beginPath(); g.moveTo(x - c * L, y - s * L); g.lineTo(x, y); g.stroke();
  g.globalAlpha = 1; g.strokeStyle = `rgb(${rgb})`; g.lineWidth = r * 1.3; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, r * 0.5); g.beginPath(); g.moveTo(x - c * L * 0.6, y - s * L * 0.6); g.lineTo(x, y); g.stroke();
  g.drawImage(rkGlowSpr(rgb), x - r * 3, y - r * 3, r * 6, r * 6);
  if (cosmic) { g.fillStyle = '#fff'; for (let k = 0; k < 3; k++) { const d = ((game.t * 900 + k * 23 + b.x) % L), o = Math.sin(k * 7 + b.y) * r; g.fillRect(x - c * d - s * o - 1, y - s * d + c * o - 1, 2, 2); } }
  g.restore();
}
function omBulletHit(b, e) {
  const Q = P, id = Q.alienX ? 'x' : Q.alien >= 0 ? ALIENS[Q.alien].id : '';
  if (id === 'llama') { rkGlow(b.x, b.y, 40, 0.18, '251,146,60'); for (let i = 0; i < 5; i++) rfx({ k: 'omflame', x: b.x + rand(-8, 8), y: b.y + rand(-8, 8), vx: rand(-60, 60), vy: rand(-90, -20), drag: 0.5, life: rand(0.3, 0.5), s: rand(6, 10) }); }
  else if (id === 'circuito') { rkGlow(b.x, b.y, 20, 0.1, OM_G); rfx({ k: 'ommote', x: b.x, y: b.y, vx: rand(-80, 80), vy: rand(-80, 80), drag: 0.1, life: 0.2, rgb: OM_G }); }
  else if (id === 'diamante') { for (let i = 0; i < 3; i++) { const aa = Math.random() * TAU; rfx({ k: 'omshard', x: b.x, y: b.y, vx: Math.cos(aa) * rand(60, 160), vy: Math.sin(aa) * rand(60, 160), drag: 0.1, life: rand(0.3, 0.5), rot: Math.random() * TAU, vr: rand(-12, 12) }); } }
  else if (id === 'x') { rkGlow(b.x, b.y, 30, 0.12, '224,231,255'); }
}
function omChispaFx(x0, y0, x1, y1) {   // cada salto del rayo de Chispa: chispazo azul con brillo en el mob
  rkBolt(x0, y0, x1, y1, 0.09, '191,219,254'); rfx({ k: 'omzap', x: x1, y: y1, life: 0.12 });
}

// ---------------------------------------------------------------- Alien X: el espacio hecho criatura
function omAlienXCast(Q) {
  markers.push({ x: Q.x, y: Q.y, t: 0, life: 1.6, r: 900, color: '#e0e7ff', omCos: true, seed: Math.floor(Math.random() * 1000) });
}
function omBang(x, y, r) {   // cada Big Bang de Alien X (marca sincronizada)
  markers.push({ x, y, t: 0, life: 1.1, r, color: '#e0e7ff', omBang: true, seed: Math.floor(Math.random() * 1000) });
  for (let i = 0; i < 10; i++) { const a = Math.random() * TAU, v = rand(150, 380); rfx({ k: 'omstar', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.08, life: rand(0.5, 0.9), rgb: i % 3 ? OM_W : OM_G }); }
  game.shake = Math.max(game.shake, 7);
}
function omPop(x, y, r) { rkGlow(x, y, r, 0.2, '199,210,254'); for (let i = 0; i < 5; i++) { const a = Math.random() * TAU, v = rand(80, 200); rfx({ k: 'omstar', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.08, life: rand(0.3, 0.6), rgb: i % 2 ? OM_W : OM_G }); } }
function omStar(g, x, y, s, rgb) { g.fillStyle = `rgb(${rgb})`; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 0.25, y - s * 0.25); g.lineTo(x + s, y); g.lineTo(x + s * 0.25, y + s * 0.25); g.lineTo(x, y + s); g.lineTo(x - s * 0.25, y + s * 0.25); g.lineTo(x - s, y); g.lineTo(x - s * 0.25, y - s * 0.25); g.closePath(); g.fill(); }
function omAlienXAura(Q, x, y, layer) {
  const g = ctx, t = game.t, R = Q.r * 1.5;
  if (layer === 0) {   // charco de espacio bajo los pies, con estrellas y constelaciones que giran despacio
    g.save(); lgVacio(g, x, y, R * 3.5, 0.9, t * 0.06);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45; g.drawImage(rkGlowSpr('99,102,241'), x - R * 3.4, y - R * 3.4, R * 6.8, R * 6.8);
    const pts = [];
    for (let i = 0; i < 26; i++) { const a = omH(i, 1) * TAU + t * 0.15 * (i % 2 ? 1 : -0.6), d = R * (1.2 + 1.9 * omH(i, 2)), tw = 0.5 + 0.5 * Math.sin(t * 3 + i); const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (i < 6) pts.push([px, py]); g.globalAlpha = 0.4 + 0.6 * tw; omStar(g, px, py, 1.5 + 2.5 * omH(i, 3) * tw, i % 5 ? OM_W : OM_G); }
    g.globalAlpha = 0.35; g.strokeStyle = '#c7d2fe'; g.lineWidth = 1; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    g.restore(); g.globalAlpha = 1;
  } else if (Math.random() < 0.4) { const a = Math.random() * TAU, d = R * rand(1, 2.4); rfx({ k: 'omstar', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, vx: 0, vy: -25, drag: 1, life: 0.8, rgb: Math.random() < 0.7 ? OM_W : OM_G }); }
}
function omCosmicAir(m, cx, cy) {   // al llegar Alien X: una onda de espacio estrellado que lo cruza todo
  const g = ctx, f = m.t / m.life, x = m.x - cx, y = m.y - cy, p = Math.pow(f, 1.25), r = 30 + (m.r - 30) * p, al = 1 - f * f;
  g.save();
  { const a = Math.max(0, r - 150), G = g.createRadialGradient(x, y, a, x, y, r + 6); G.addColorStop(0, 'rgba(16,10,48,0)'); G.addColorStop(0.55, 'rgba(30,20,84,.5)'); G.addColorStop(0.9, 'rgba(12,8,38,.82)'); G.addColorStop(1, 'rgba(40,30,110,0)'); g.globalAlpha = al; g.fillStyle = G; g.beginPath(); g.arc(x, y, r + 6, 0, TAU); g.arc(x, y, a, 0, TAU, true); g.fill(); }   // el cielo de noche que arrastra la onda
  efOnda(g, x, y, r, Math.min(0.72, f * 0.8), '#9aa6ff', al, r > 640); g.globalAlpha = 1;
  { const N = f < 0.55 && efNovaTen('#7c6cf0'); if (N) efNova(g, N, x, y, 270, 0.05 + f / 0.58, m.seed, 1); }
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 70; i++) { const a = omH(i, m.seed) * TAU, d = r - 6 - 80 * omH(i, m.seed + 1); g.globalAlpha = al * (0.5 + 0.5 * omH(i, m.seed + 2)); omStar(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + 3 * omH(i, m.seed + 3), i % 4 ? OM_W : OM_G); }
  if (f < 0.3) { const q = f / 0.3; g.globalAlpha = 1 - q; g.drawImage(rkGlowSpr(OM_W), x - 120, y - 120, 240, 240); }
  g.restore(); g.globalAlpha = 1;
}
function omBangAir(m, cx, cy) {   // supernova: núcleo blanco, anillos de estrellas, rayos y constelación que se rompe
  const g = ctx, f = m.t / m.life, x = m.x - cx, y = m.y - cy, R = m.r, p = rkOut(Math.min(1, f * 3));
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalCompositeOperation = 'source-over'; lgVacio(g, x, y, R * (0.35 + 0.65 * p), 0.8 * (1 - f), m.t * 0.3); g.globalCompositeOperation = 'lighter';   // un trozo de espacio se abre
  for (let i = 0; i < 18; i++) { const a = omH(i, m.seed + 5) * TAU, d = R * (0.3 + 0.55 * p) * omH(i, m.seed + 6); g.globalAlpha = (1 - f) * (0.5 + 0.5 * Math.sin(m.t * 9 + i)); omStar(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 1.5 + 2 * omH(i, m.seed + 7), i % 4 ? OM_W : OM_G); }
  if (f < 0.5) { const q = f / 0.5; g.globalAlpha = 1 - q; g.drawImage(rkGlowSpr(OM_W), x - R * 0.6 * (1 - q * 0.5), y - R * 0.6 * (1 - q * 0.5), R * 1.2 * (1 - q * 0.5), R * 1.2 * (1 - q * 0.5)); g.globalAlpha = (1 - q) * 0.8; g.drawImage(rkGlowSpr('129,140,248'), x - R * 1.2, y - R * 1.2, R * 2.4, R * 2.4); }
  { const N = efNovaTen('#7c6cf0'); if (N) efNova(g, N, x, y, R * 1.05, 0.04 + 0.95 * f, m.seed, 1); g.globalCompositeOperation = 'lighter'; }
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + omH(i, m.seed) * 0.4, d0 = R * 0.15 * p, d1 = R * (0.5 + 0.5 * omH(i, m.seed + 1)) * p; g.globalAlpha = (1 - f) * 0.8; g.strokeStyle = i % 3 ? '#fff' : `rgb(${OM_G})`; g.lineWidth = 2; efPua(g, x + Math.cos(a) * d0, y + Math.sin(a) * d0, x + Math.cos(a) * d1, y + Math.sin(a) * d1); omStar(g, x + Math.cos(a) * d1, y + Math.sin(a) * d1, 4 * (1 - f) + 1.5, OM_W); }
  g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- capas
function drawOmGround(cx, cy) {
  for (const Q of players) if (!Q.dead && Q.c && Q.c.id === 'omni') omAura(Q, cx, cy, 0);
}
function drawOmAir(cx, cy) {
  const g = ctx;
  for (const m of markers) { if (m.omCos) omCosmicAir(m, cx, cy); else if (m.omBang) omBangAir(m, cx, cy); }
  for (const Q of players) if (Q.c && Q.c.id === 'omni') { omWatch(Q); if (!Q.dead) omAura(Q, cx, cy, 1); }
  for (const o of RFX) {
    if (o.k.charCodeAt(0) !== 111 || o.k.charCodeAt(1) !== 109) continue;   // solo las «om…»
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    g.globalCompositeOperation = 'lighter';
    if (o.k === 'omflash') { const Q = o.q, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, R = 22 + 40 * rkOut(f); g.globalAlpha = (1 - f) * 0.6; g.drawImage(rkGlowSpr(o.rgb), qx - R * 1.4, qy - R * 1.4, R * 2.8, R * 2.8); g.globalAlpha = Math.max(0, 0.8 - f * 3); g.strokeStyle = '#f0fdf4'; g.lineWidth = 3; efCirc(g, qx, qy, 18 + 10 * f); }   // el cuerpo se enciende y se apaga
    else if (o.k === 'omsym') { const p = rkOut(Math.min(1, f * 2)), R = o.r * (o.beep ? 1 : 0.4 + 0.6 * p), al = o.beep ? (Math.sin(o.t * 30) > 0 ? 0.9 : 0.25) * (1 - f) : (1 - f) * 0.9; g.globalCompositeOperation = 'source-over'; omSymbol(g, x, y, R, o.rgb, al, 0); }
    else if (o.k === 'omray') { const d0 = o.v * f * 0.3, d1 = o.v * Math.min(0.4, f * 0.6) + 20; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 3 * (1 - f) + 1; g.lineCap = 'round'; efPua(g, x + Math.cos(o.a) * (14 + d0), y + Math.sin(o.a) * (14 + d0), x + Math.cos(o.a) * (14 + d1 + 40), y + Math.sin(o.a) * (14 + d1 + 40)); }
    else if (o.k === 'omhelix') { const Q = o.q, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, rr = 60 * (1 - rkOut(f)) + 8; g.globalAlpha = (1 - f); g.strokeStyle = `rgb(${OM_G})`; g.lineWidth = 2.5; g.beginPath(); for (let k = 0; k <= 30; k++) { const q = k / 30, a = o.ph + q * TAU * 1.5 + o.t * 14, d = rr * (0.3 + 0.7 * q); k ? g.lineTo(qx + Math.cos(a) * d, qy + Math.sin(a) * d) : g.moveTo(qx + Math.cos(a) * d, qy + Math.sin(a) * d); } g.stroke(); }
    else if (o.k === 'omring') { if (o.t < o.d) continue; const q = (o.t - o.d) / (o.life - o.d); g.globalAlpha = 1 - q; g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 2.5; efCirc(g, x, y, 14 + o.r * q); }
    else if (o.k === 'ommote') { g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(o.rgb), x - 6, y - 6, 12, 12); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, 2, 2); }
    else if (o.k === 'omflame') { const s = o.s * (1 - f * 0.6); g.globalAlpha = (1 - f) * 0.9; g.drawImage(rkGlowSpr(f < 0.3 ? '253,224,71' : f < 0.6 ? '249,115,22' : '220,38,38'), x - s, y - s, s * 2, s * 2); }
    else if (o.k === 'omstreak') { g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 2; g.lineCap = 'round'; const L = 26 * (1 - f * 0.5); efPua(g, x, y, x - Math.cos(o.a) * L, y - Math.sin(o.a) * L); }
    else if (o.k === 'omzap') { g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr('147,197,253'), x - 20, y - 20, 40, 40); g.drawImage(rkGlowSpr(OM_W), x - 7, y - 7, 14, 14); }
    else if (o.k === 'omstar') { g.globalAlpha = 1 - f; omStar(g, x, y, 3.5 * (1 - f * 0.5), o.rgb); }
    else { g.globalCompositeOperation = 'source-over';
      if (o.k === 'omleaf') { g.save(); g.translate(x, y); g.rotate(o.rot); g.globalAlpha = 1 - f; hell(0, 0, 5, 2.4, 0, '#84cc16', '#365314', 0.8); g.restore(); }
      else if (o.k === 'omwisp') { const r = o.s * (0.6 + f); g.globalAlpha = 0.5 * (1 - f); g.fillStyle = '#1e1b4b'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(196,181,253,.7)'; g.lineWidth = 1.2; g.stroke(); }
      else if (o.k === 'omshard') { g.save(); g.translate(x, y); g.rotate(o.rot); g.globalAlpha = 1 - f; g.fillStyle = '#86efac'; g.strokeStyle = '#14532d'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(5, 0); g.lineTo(0, -2.5); g.lineTo(-4, 0); g.lineTo(0, 2.5); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    }
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
