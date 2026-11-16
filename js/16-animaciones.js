'use strict';
// =============================================================== animaciones de acción (habilidad, ulti y 2ª habilidad)
// Cada personaje hace un gesto al usar su habilidad o su ulti: una palmada, un martillazo, un pisotón, conjurar...
// [habilidad, ulti, segundos de preparación de la ulti (el efecto sale cuando el golpe llega)]
const ANIMS = {
  recluta: ['plant', 'summon'], escopetera: ['lunge', 'power'], mago: ['cast', 'call', 0.45], kaiju: ['roar', 'roar', 0.4], rockera: ['notes', 'notes'],
  mono: ['buff', 'throw'], sombra: ['vanish', 'cast'], tinta: ['buff', 'cast'], centella: [null, 'spin'], caballerito: ['cast', 'spin'],
  espina: ['throw', 'call', 0.35], chef: ['slam', 'summon'], forjadora: [null, 'call', 0.4], titan: [null, null], jardinero: ['notes', 'summon'],
  cazador: ['throw', 'roar'], acechador: ['vanish', 'roar', 0.35], guerrero: [null, null], prodigio: ['punch', null], boxeador: ['punch', 'power', 0.4],
  explorador: ['spin', 'shoot'], shinobi: ['cast', 'charge', 0.45], tronador: ['call', 'call', 0.4], armadura: ['shoot', 'charge'], elastico: ['buff', null],
  motosierra: [null, 'roar'], cadena: ['throw', 'roar'], escarcha: ['cast', 'call', 0.4], hechicero: ['cast', 'cast', 0.35], mercenario: [null, 'power'],
  velocista: ['vanish', 'vanish'], paladin: [null, 'slam', 0.42], tahur: [null, null], pilota: [null, null], mancha: [null, 'call'],
  tirano: ['throw', 'cast', 0.35], lobo: ['roar', 'power', 0.45], demonio: ['summon', 'power'], topo: [null, 'stomp'], paragon: [null, null],
  aracnido: [null, 'throw', 0.3], psiquico: ['cast', 'power', 0.4], embaucador: ['roar', 'power'], cibernetico: ['buff', 'power'], visor: ['shoot', 'charge'],
  triplet: ['stomp', 'power', 0.4], cientifico: ['shoot', 'cast', 0.35], voltio: ['throw', 'power'], giro: ['spin', 'spin'], saltarin: [null, 'power'],
  gloton: [null, null], cazadora: [null, 'shoot'], segador: ['spin', 'summon', 0.4], anima: ['punch', 'power', 0.35], infinito: ['cast', 'cast', 0.4],
  respiro: [null, 'power'], capitan: [null, 'power', 0.4], verdugo: [null, 'roar'], huesos: ['plant', 'summon', 0.4], karateka: [null, 'charge'],
  minero: [null, 'plant'], taladro: [null, 'charge'], caos: ['vanish', 'power', 0.4], come: [null, 'power'], remolino: ['throw', null],
  espartano: ['throw', 'roar', 0.35], hermano: ['clap', 'clap'], cazaespectros: ['throw', 'buff'], coloso: ['stomp', 'power', 0.4], conejo: [null, 'call', 0.35],
  aventurero: [null, 'call'], perrito: [null, 'power', 0.4], gema: ['buff', 'cast'], arrendajo: [null, 'roar', 0.35], mapache: [null, 'power'],
  omni: ['buff', 'power', 0.4], garras: [null, 'roar'], rayo: [null, 'power'], esponja: ['punch', 'roar'], verde: [null, 'clap', 0.42],
  furia: [null, null], sonrisa: ['summon', 'power', 0.45], aura: [null, 'power', 0.4], tusk: ['shoot', 'shoot'], gyro: ['throw', 'throw', 0.35],
  blaster: [null, 'power'], proyector: [null, 'cast', 0.35], impostor: ['vanish', 'plant'], isaac: ['plant', 'call', 0.35], thanos: ['cast', 'snap', 0.6],
  angel: [null, 'power'], medico: ['slash', 'power'], ingeniero: ['plant', 'plant'], ritmo: ['notes', 'stomp', 0.42], escudera: [null, 'roar'],
  bola: [null, 'plant'], estrella: ['throw', 'roar', 0.3], golem: ['stomp', 'power', 0.4], mechakaiju: ['buff', 'charge'], glacial: ['cast', 'call'],
  subaru: ['buff', 'cast'], enten: ['buff', 'power'], claude: ['cast', 'power'], chatgpt: ['cast', 'roar'], duo: ['roar', 'power', 0.4],
  vegeta: ['charge', null], mecamaru: ['call', 'power'], broly: [null, 'power', 0.5], balatro: ['throw', 'cast', 0.35], madeline: [null, 'summon'],
  miku: ['spin', 'notes'], peacemaker: ['roar', 'call'], kai: ['slash', null], cole: ['slam', null], jay: ['cast', null], zane: ['throw', null],
  reyhielo: ['cast', 'call', 0.4], gunter: ['plant', 'power', 0.4], lich: ['cast', 'call', 0.45], tron: [null, null], dio: ['throw', 'power', 0.35],
};
const ANIM_D = { summon: 0.85, clap: 0.75, slam: 0.8, stomp: 0.7, cast: 0.75, call: 0.9, charge: 0.85, roar: 0.75, throw: 0.45, punch: 0.45, spin: 0.55, power: 1.0, snap: 0.95, shoot: 0.5, buff: 0.6, plant: 0.5, slash: 0.45, vanish: 0.5, notes: 0.8, lunge: 0.4 };
const SLAM_W = { paladin: 'hammer', chef: 'pan', cole: 'fist', forjadora: 'hammer' };
function startAnim(k, wind) {
  if (!P || !k || !ANIM_D[k]) return;
  const d = Math.max(ANIM_D[k], (wind || 0) + 0.35);
  P.anim = { k, s: game.t, d, h: wind ? wind / d : 0.4 };   // h: momento del golpe (fracción)
}
function secAnimKind(name) {
  const n = (name || '').toLowerCase();
  if (/salt|desliz|embest|impulso|carrera|dash|vuelo|carga/.test(n)) return 'lunge';
  if (/grit|rugid|aull|voz/.test(n)) return 'roar';
  if (/golpe|puñ|patad|pisot/.test(n)) return 'punch';
  if (/lanz|tir|cuchill|bomba|red\b/.test(n)) return 'throw';
  if (/escudo|barrera|burbuja|cura|forma|modo/.test(n)) return 'buff';
  return 'cast';
}
function animTick(dt) {
  if (P.animLock > 0) P.animLock -= dt;
  if (P.anim && (game.t - P.anim.s > P.anim.d || game.t < P.anim.s - 1)) P.anim = null;
}
const easeOut = p => 1 - (1 - p) * (1 - p), easeIn = p => p * p;
function animP(Q) { const A = Q.anim; return A ? clamp((game.t - A.s) / A.d, 0, 1) : 0; }
// cómo se mueve el cuerpo: dx (hacia delante), lift (hacia arriba), sc (tamaño), rot (giro), alpha
function animBody(Q) {
  const A = Q.anim; if (!A) return null;
  const p = animP(Q), h = A.h, R = { dx: 0, lift: 0, sc: 1, rot: 0, alpha: 1 };
  switch (A.k) {
    case 'clap': R.dx = p < h ? -6 * (p / h) : -6 + 14 * Math.min(1, (p - h) * 8) * (1 - (p - h) / (1 - h)); R.sc = p < h ? 1 + 0.06 * (p / h) : 1.06 - 0.06 * ((p - h) / (1 - h)); break;
    case 'slam': R.lift = p < h ? Math.sin(p / h * Math.PI * 0.5) * 14 : 14 * Math.max(0, 1 - (p - h) * 12); R.sc = p < h ? 1 + 0.1 * (p / h) : 1.1 - 0.16 * Math.max(0, 1 - (p - h) * 5); R.dx = p < h ? -5 : 10 * (1 - (p - h) / (1 - h)); break;
    case 'stomp': { const hh = h || 0.45; R.lift = p < hh ? Math.sin(p / hh * Math.PI * 0.5) * 26 : 0; R.sc = p < hh ? 1 + 0.14 * (p / hh) : 1 - 0.1 * Math.max(0, 1 - (p - hh) * 6); break; }
    case 'cast': case 'summon': R.lift = Math.sin(p * Math.PI) * 6; break;
    case 'call': R.lift = Math.sin(p * Math.PI) * 10; R.sc = 1 + Math.sin(p * Math.PI) * 0.06; break;
    case 'charge': R.dx = -4 * Math.sin(p * Math.PI); break;
    case 'roar': R.dx = p < 0.25 ? -6 * p / 0.25 : 8 * Math.max(0, 1 - (p - 0.25) * 2); R.sc = 1 + (p > 0.25 ? 0.08 * Math.max(0, 1 - (p - 0.25) * 2) : 0); R.rot = p > 0.25 && p < 0.7 ? Math.sin(game.t * 60) * 0.06 : 0; break;
    case 'throw': R.rot = p < 0.45 ? -0.5 * p / 0.45 : 0.4 * (1 - (p - 0.45) / 0.55); break;
    case 'punch': R.dx = p < 0.25 ? -6 * p / 0.25 : 16 * Math.max(0, 1 - (p - 0.25) * 1.6); break;
    case 'lunge': R.dx = 14 * Math.sin(p * Math.PI); R.sc = 1 - 0.06 * Math.sin(p * Math.PI); break;
    case 'spin': R.rot = easeOut(p) * TAU; break;
    case 'power': R.sc = p < 0.3 ? 1 - 0.12 * (p / 0.3) : 1.14 - 0.14 * Math.min(1, (p - 0.3) / 0.7); R.lift = p > 0.3 ? 6 * Math.sin((p - 0.3) / 0.7 * Math.PI) : 0; break;
    case 'snap': R.lift = Math.sin(p * Math.PI) * 4; break;
    case 'shoot': R.dx = p < 0.15 ? 0 : -10 * Math.max(0, 1 - (p - 0.15) * 3); break;
    case 'buff': R.sc = 1 + 0.12 * Math.sin(Math.min(1, p * 2) * Math.PI); break;
    case 'plant': R.sc = 1 - 0.08 * Math.sin(p * Math.PI); R.dx = 6 * Math.sin(p * Math.PI); break;
    case 'slash': R.rot = -0.5 + p; R.dx = 6 * Math.sin(p * Math.PI); break;
    case 'vanish': R.alpha = 1 - 0.75 * Math.sin(p * Math.PI); R.sc = 1 - 0.15 * Math.sin(p * Math.PI); break;
    case 'notes': R.lift = Math.abs(Math.sin(p * Math.PI * 3)) * 5; break;
  }
  return R;
}
// ---------- piezas de dibujo
function animSkin(c) { return fistColor(c) || '#fcd34d'; }
function animSuit(c) { const H = HEROES[c.id]; return (H && H.suit) || c.body || c.color; }
function drawPalm(x, y, ang, sz, col) {   // mano abierta vista desde arriba
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const dk = shadeColor(col, -0.45);
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(3, 4, sz * 1.1, sz * 0.95, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = col; ctx.strokeStyle = dk; ctx.lineWidth = Math.max(1.4, sz * 0.12); ctx.lineJoin = 'round';
  for (let k = 0; k < 4; k++) { const fy = -sz * 0.55 + k * sz * 0.37; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(sz * 0.2, fy - sz * 0.15, sz * (0.95 - Math.abs(k - 1.5) * 0.12), sz * 0.3, sz * 0.15); else ctx.rect(sz * 0.2, fy - sz * 0.15, sz * 0.9, sz * 0.3); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(-sz * 0.05, 0, sz * 0.62, sz * 0.7, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(sz * 0.1, sz * 0.75, sz * 0.42, sz * 0.18, 0.7, 0, TAU); ctx.fill(); ctx.stroke();   // pulgar
  ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.ellipse(-sz * 0.2, -sz * 0.25, sz * 0.3, sz * 0.18, -0.4, 0, TAU); ctx.fill();
  ctx.restore();
}
function animArm(x0, y0, x1, y1, w, suit, skin) {   // brazo: manga del traje y antebrazo
  ctx.lineCap = 'round'; const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = w + 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = suit; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(mx, my); ctx.stroke();
  ctx.strokeStyle = skin; ctx.lineWidth = w * 0.82; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = w * 0.25; ctx.beginPath(); ctx.moveTo(x0, y0 - w * 0.2); ctx.lineTo(x1, y1 - w * 0.2); ctx.stroke();
}
function burst(x, y, R, a, col, n) {   // estrella de impacto
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, a);
  ctx.fillStyle = col || '#fff'; ctx.beginPath(); n = n || 12;
  for (let k = 0; k < n * 2; k++) { const aa = k * Math.PI / n, rr = k % 2 ? R * 0.42 : R * (0.85 + 0.15 * Math.sin(k * 7.3)); ctx.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); }
  ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; circle(x, y, R * 0.35); ctx.fill(); ctx.restore();
}
function dustRing(x, y, R, a, col) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  for (let k = 0; k < 14; k++) { const aa = k * TAU / 14 + R * 0.01, rr = R * (0.85 + 0.15 * Math.sin(k * 5.1)); ctx.fillStyle = k % 2 ? (col || '#d6d3d1') : shadeColor(col || '#d6d3d1', -0.2); circle(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr * 0.55, 6 + R * 0.06 * (1 + Math.sin(k * 3.7) * 0.4)); ctx.fill(); }
  ctx.restore();
}
function glowDot(x, y, R, col, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= a == null ? 1 : a; const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; circle(x, y, R); ctx.fill(); ctx.restore(); }
function runeCircle(x, y, R, col, rot, a) {   // círculo mágico en el suelo
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(1, 0.62); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = col; ctx.lineWidth = 3; circle(0, 0, R); ctx.stroke(); ctx.lineWidth = 1.5; circle(0, 0, R * 0.8); ctx.stroke();
  ctx.rotate(rot); ctx.beginPath(); for (let k = 0; k <= 6; k++) { const aa = k * TAU / 6 * 2; ctx.lineTo(Math.cos(aa) * R * 0.8, Math.sin(aa) * R * 0.8); } ctx.stroke();
  ctx.fillStyle = col; for (let k = 0; k < 12; k++) { const aa = k * TAU / 12; ctx.save(); ctx.translate(Math.cos(aa) * R * 0.9, Math.sin(aa) * R * 0.9); ctx.rotate(aa); ctx.fillRect(-3, -1.5, 6, 3); ctx.restore(); }
  ctx.restore();
}
function drawHammer(len, head, col) {   // martillo apuntando a +x (el mango sale del origen)
  hrect(0, -3, len, 6, '#78350f', '#451a03', 1.2, 2);
  hrect(len - head * 0.35, -head * 0.75, head * 0.9, head * 1.5, col || '#9ca3af', '#1f2937', 2.2, 4);
  hrect(len - head * 0.3, -head * 0.75, head * 0.25, head * 1.5, '#fbbf24'); hrect(len + head * 0.25, -head * 0.6, head * 0.18, head * 1.2, 'rgba(255,255,255,.35)');
}
function drawPan(len, head) { hrect(0, -3, len, 6, '#1f2937', '#000', 1, 2); hcirc(len + head * 0.7, 0, head, '#374151', '#111827', 2.5); hcirc(len + head * 0.7, 0, head * 0.75, '#4b5563'); hcirc(len + head * 0.5, -head * 0.3, head * 0.2, 'rgba(255,255,255,.3)'); }
function musicNote(x, y, s, col, a) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, s * 0.55, s * 0.4, -0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + s * 0.5, y); ctx.lineTo(x + s * 0.5, y - s * 1.6); ctx.quadraticCurveTo(x + s * 1.1, y - s * 1.2, x + s * 1.0, y - s * 0.7); ctx.stroke(); ctx.restore(); }
// ---------- efectos de cada gesto: 'under' se pinta debajo del personaje y 'over' encima
function drawAnimFx(Q, x, y, layer) {
  const A = Q.anim; if (!A) return;
  const c = Q.c, p = animP(Q), h = A.h, a = Q.angle, r = c.r * VIS_SCALE * (Q.titan > 0 ? 2.1 : Q.lssj > 0 ? 1.3 : 1), col = c.color, skin = animSkin(c), suit = animSuit(c), t = game.t;
  const under = layer === 'under';
  ctx.save();
  if (under) {
    switch (A.k) {
      case 'cast': case 'summon': runeCircle(x, y + 4, r * (A.k === 'summon' ? 2.6 : 1.9) * easeOut(Math.min(1, p * 3)), col, t * 2, Math.sin(p * Math.PI)); break;
      case 'call': runeCircle(x, y + 4, r * 2.2 * easeOut(Math.min(1, p * 2.5)), col, -t * 3, Math.sin(p * Math.PI)); break;
      case 'power': { const k = p < 0.3 ? 0 : (p - 0.3) / 0.7; if (k > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col; ctx.globalAlpha = 1 - k; ctx.lineWidth = 6 * (1 - k) + 1; ctx.beginPath(); ctx.ellipse(x, y + 6, r * (1.2 + k * 4), r * (0.7 + k * 2.3), 0, 0, TAU); ctx.stroke(); } dustRing(x, y + 8, r * (1.2 + Math.max(0, k) * 2.4), p > 0.3 ? (1 - k) * 0.8 : 0); break; }
      case 'stomp': case 'slam': { const hh = A.k === 'stomp' ? (A.h || 0.45) : h; if (p > hh) { const k = (p - hh) / (1 - hh); const fx = A.k === 'slam' ? x + Math.cos(a) * r * 2.6 : x, fy = A.k === 'slam' ? y + Math.sin(a) * r * 2.6 : y + 6;
        dustRing(fx, fy, r * (1 + k * 3), (1 - k) * 0.9); ctx.strokeStyle = 'rgba(40,30,20,.7)'; ctx.lineWidth = 3; ctx.globalAlpha = 1 - k * 0.6;
        for (let j = 0; j < 7; j++) { const aa = j * TAU / 7 + 0.4 + (A.k === 'slam' ? a : 0), L = r * (1.2 + 1.8 * easeOut(Math.min(1, k * 3))); ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(aa) * L * 0.5 + Math.sin(j * 9) * 6, fy + Math.sin(aa) * L * 0.5 * 0.6); ctx.lineTo(fx + Math.cos(aa) * L, fy + Math.sin(aa) * L * 0.6); ctx.stroke(); } }
        else if (A.k === 'stomp') { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y + 8, r * (1.1 - p), r * (0.5 - p * 0.3), 0, 0, TAU); ctx.fill(); }
        break; }
      case 'vanish': for (let k = 0; k < 9; k++) { const aa = k * TAU / 9 + k, rr = r * (0.6 + p * 1.6); ctx.globalAlpha = (1 - p) * 0.8; ctx.fillStyle = k % 2 ? '#6b7280' : '#9ca3af'; circle(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr * 0.7, r * (0.55 + p * 0.5)); ctx.fill(); } break;
      case 'plant': if (p > 0.45) dustRing(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5, r * (0.5 + (p - 0.45) * 2.4), (1 - p) * 1.6); break;
    }
    ctx.restore(); return;
  }
  ctx.translate(x, y); ctx.rotate(a);
  const sh = r * 0.85;   // los hombros
  switch (A.k) {
    case 'clap': {   // brazos abiertos atrás → palmada delante → onda
      let hx, hy; if (p < h) { const k = easeIn(p / h); hx = -r * 0.2 + r * 1.55 * k; hy = r * (2.1 - 1.85 * k); } else { hx = r * 1.35; hy = r * 0.24; }
      const sz = r * 0.62, shake = p > h && p < h + 0.15 ? Math.sin(t * 90) * 2 : 0;
      for (const s of [-1, 1]) { animArm(0, s * sh, hx + shake, s * hy, r * 0.5, suit, skin); drawPalm(hx + shake, s * hy, s * (p < h ? 0.9 * (1 - p / h) : 0) + (p < h ? 0 : 0), sz, skin); }
      if (p >= h) { const k = (p - h) / (1 - h); burst(r * 1.75, 0, r * (0.8 + k * 1.6), 1 - k, '#fef9c3'); ctx.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; ctx.lineWidth = 4 * (1 - k) + 1;
        for (let j = 0; j < 3; j++) { const R = r * (1.8 + k * 6 + j * 1.2); ctx.beginPath(); ctx.arc(0, 0, R, -0.7, 0.7); ctx.stroke(); }
        ctx.lineWidth = 2; for (let j = -3; j <= 3; j++) { ctx.beginPath(); ctx.moveTo(r * 2.2 + k * r * 3, j * r * 0.35); ctx.lineTo(r * 3.2 + k * r * 5, j * r * 0.55); ctx.stroke(); } }
      else for (let j = 0; j < 3; j++) { ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx - r * 0.6 - j * 6, s * (hy + r * 0.3 + j * 4)); ctx.lineTo(hx - r * 1.2 - j * 6, s * (hy + r * 0.6 + j * 4)); ctx.stroke(); } }
      break; }
    case 'slam': {   // arma levantada por encima de la cabeza (más cerca de la cámara, más grande) → cae delante → impacto
      const W = SLAM_W[c.id] || 'fist'; let u;
      if (p < h * 0.7) u = 0.3 - 1.0 * easeOut(p / (h * 0.7)); else if (p < h) u = -0.7 + 1.7 * easeIn((p - h * 0.7) / (h * 0.3)); else u = 1;
      const L = r * 2.4, up = 1 - Math.min(1, Math.abs(u)), big = 1 + 0.7 * up + (u < 0 ? 0.25 : 0), tip = L * u, hy = r * 0.3;
      ctx.save(); ctx.globalAlpha *= 0.28; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(tip * 0.9 + 14 * up, hy + 22 * up, r * 0.7 * big, r * 0.45 * big, 0, 0, TAU); ctx.fill(); ctx.restore();   // sombra del arma en el suelo
      if (p > h * 0.75 && p < h) { ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = r * 0.9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-L * 0.5, hy); ctx.lineTo(tip, hy); ctx.stroke(); }
      const dir = tip >= 0 ? 1 : -1, len = Math.max(6, Math.abs(tip));
      ctx.save(); ctx.translate(0, hy); if (dir < 0) ctx.scale(-1, 1);
      if (W === 'hammer') { hrect(0, -3.5, len, 7, '#78350f', '#451a03', 1.2, 2); ctx.save(); ctx.translate(len, 0); ctx.scale(big, big); const hd = r * 0.7; hrect(-hd * 0.45, -hd * 0.8, hd * 0.9, hd * 1.6, c.id === 'forjadora' ? '#4ade80' : '#9ca3af', '#1f2937', 2.2, 4); hrect(-hd * 0.4, -hd * 0.8, hd * 0.22, hd * 1.6, '#fbbf24'); hrect(hd * 0.25, -hd * 0.65, hd * 0.15, hd * 1.3, 'rgba(255,255,255,.4)'); ctx.restore(); drawFist(r * 0.25, 0, 0, r * 0.32, skin); }
      else if (W === 'pan') { hrect(0, -3, len * 0.75, 6, '#1f2937', '#000', 1, 2); ctx.save(); ctx.translate(len * 0.75 + r * 0.5 * big, 0); ctx.scale(big, big); hcirc(0, 0, r * 0.6, '#374151', '#111827', 2.5); hcirc(0, 0, r * 0.45, '#4b5563'); hcirc(-r * 0.15, -r * 0.2, r * 0.12, 'rgba(255,255,255,.3)'); ctx.restore(); drawFist(r * 0.25, 0, 0, r * 0.3, skin); }
      else { animArm(0, 0, len * 0.85, 0, r * 0.55 * Math.min(big, 1.3), suit, skin); drawFist(len * 0.9, 0, 0, r * 0.6 * big, skin); }
      ctx.restore();
      if (p >= h) { const k = (p - h) / (1 - h); burst(L + r * 0.4, hy, r * (1 + k * 1.8), 1 - k * 1.2, '#fde68a', 14); }
      break; }
    case 'stomp': { const hh = A.h || 0.45; if (p > hh) { const k = (p - hh) / (1 - hh); ctx.rotate(-a); ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 5 * (1 - k) + 1; ctx.beginPath(); ctx.ellipse(0, 6, r * (1.2 + k * 4), r * (0.7 + k * 2.4), 0, 0, TAU); ctx.stroke();
      for (let j = 0; j < 10; j++) { const aa = j * TAU / 10, d = r * (1 + k * 2.5); ctx.fillStyle = j % 2 ? '#a8a29e' : '#78716c'; circle(Math.cos(aa) * d, Math.sin(aa) * d * 0.6 - Math.sin(k * Math.PI) * r * 1.2, 3.5 * (1 - k) + 1); ctx.fill(); } } break; }
    case 'cast': {   // manos delante que brillan y chispas que se juntan
      const k = Math.sin(p * Math.PI);
      for (const s of [-1, 1]) { const hx = r * (0.9 + 0.4 * easeOut(Math.min(1, p * 3))), hy = s * r * 0.5; animArm(0, s * sh, hx, hy, r * 0.42, suit, skin); drawPalm(hx, hy, -s * 0.3, r * 0.45, skin); glowDot(hx + r * 0.3, hy, r * 0.9 * k, col, k); }
      for (let j = 0; j < 10; j++) { const aa = j * TAU / 10 + t * 4, d = r * (2.6 - ((t * 2 + j * 0.1) % 1) * 2.2); ctx.fillStyle = col; ctx.globalAlpha = k; circle(r * 1.3 + Math.cos(aa) * d, Math.sin(aa) * d, 2.2); ctx.fill(); }
      ctx.globalAlpha = 1; break; }
    case 'summon': case 'call': {   // brazos arriba: las manos sobre la cabeza y una columna de luz hacia el cielo
      const k = Math.sin(p * Math.PI), up = easeOut(Math.min(1, p * 2.5));
      for (const s of [-1, 1]) { const hx = r * 0.25, hy = s * r * (1.2 - 0.6 * up); animArm(0, s * sh, hx, hy, r * 0.42, suit, skin); drawPalm(hx, hy, 0, r * (0.4 + 0.14 * up), skin); glowDot(hx, hy, r * 0.8 * k, col, k); }
      ctx.rotate(-a);
      if (A.k === 'call') { ctx.globalCompositeOperation = 'lighter'; const bw = r * 1.1 * k, g = ctx.createLinearGradient(0, 0, 0, -900); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = 0.55 * k; ctx.fillStyle = g; ctx.fillRect(-bw / 2, -900, bw, 900); ctx.globalAlpha = 0.8 * k; ctx.fillStyle = '#fff'; ctx.fillRect(-bw * 0.15, -900, bw * 0.3, 900); }
      else for (let j = 0; j < 6; j++) { const aa = j * TAU / 6 + t, d = r * 2.4; ctx.globalAlpha = k; glowDot(Math.cos(aa) * d, Math.sin(aa) * d * 0.62 - r * 0.3, r * 0.5, col, k); ctx.fillStyle = col; ctx.globalAlpha = 0.35 * k; ctx.fillRect(Math.cos(aa) * d - 3, Math.sin(aa) * d * 0.62 - r * 3 * k, 6, r * 3 * k); }
      break; }
    case 'charge': {   // manos juntas delante y una bola de energía que crece entre ellas
      const k = Math.min(1, p / 0.8), R = r * (0.25 + 0.75 * easeOut(k));
      for (const s of [-1, 1]) { animArm(0, s * sh, r * 1.0, s * r * 0.45, r * 0.42, suit, skin); drawPalm(r * 1.0, s * r * 0.45, -s * 0.9, r * 0.42, skin); }
      glowDot(r * 1.5, 0, R * 1.8, col, 0.9); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#fff'; circle(r * 1.5, 0, R * 0.45); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 1.5; for (let j = 0; j < 4; j++) { ctx.beginPath(); let px = r * 1.5, py = 0; ctx.moveTo(px, py); for (let s2 = 0; s2 < 4; s2++) { px += Math.cos(j * 1.6 + s2 + t * 30) * R * 0.5; py += Math.sin(j * 1.6 + s2 * 2 + t * 25) * R * 0.5; ctx.lineTo(px, py); } ctx.stroke(); }
      for (let j = 0; j < 12; j++) { const aa = j * TAU / 12 + t * 3, d = r * (3 - ((t * 2.5 + j * 0.083) % 1) * 2.6); ctx.fillStyle = col; circle(r * 1.5 + Math.cos(aa) * d, Math.sin(aa) * d, 2); ctx.fill(); }
      break; }
    case 'roar': {   // ondas de sonido delante
      const k = clamp((p - 0.2) / 0.8, 0, 1); if (k > 0) { ctx.strokeStyle = col; ctx.lineCap = 'round';
        for (let j = 0; j < 4; j++) { const kk = (k * 1.6 - j * 0.22); if (kk <= 0 || kk >= 1) continue; ctx.globalAlpha = 1 - kk; ctx.lineWidth = 6 * (1 - kk) + 2; ctx.beginPath(); ctx.arc(r * 0.6, 0, r * (1 + kk * 6), -0.65, 0.65); ctx.stroke(); }
        ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(r * 1.3, j * r * 0.3); ctx.lineTo(r * (2 + k * 3), j * r * 0.6); ctx.stroke(); } }
      break; }
    case 'throw': {   // un brazo de atrás hacia delante con estela
      const k = p < 0.45 ? 0 : easeOut(Math.min(1, (p - 0.45) / 0.25)), th = p < 0.45 ? 2.4 * (p / 0.45) : 2.4 * (1 - k) - 0.2 * k, L = r * 1.7;
      const hx = Math.cos(th) * L * 0.9, hy = r * 0.5 + Math.sin(th) * L * 0.55;
      animArm(0, sh, hx, hy, r * 0.45, suit, skin); drawFist(hx, hy, -th * 0.5, r * 0.42, skin);
      if (k > 0 && k < 1) { ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; ctx.lineWidth = r * 0.5; ctx.beginPath(); ctx.ellipse(0, r * 0.5, L * 0.9, L * 0.55, 0, th, 2.4); ctx.stroke(); }
      break; }
    case 'punch': {   // puño enorme hacia delante
      const k = p < 0.25 ? -0.3 * (p / 0.25) : easeOut(Math.min(1, (p - 0.25) / 0.15)) * (1 - Math.max(0, p - 0.6) / 0.4), L = r * (0.9 + 1.4 * Math.max(0, k));
      animArm(0, r * 0.5, L, r * 0.15, r * 0.55, suit, skin); drawFist(L + r * 0.2, r * 0.15, 0, r * 0.62, skin);
      if (p > 0.3) { const kk = (p - 0.3) / 0.7; burst(L + r * 0.9, r * 0.15, r * (0.7 + kk), 1 - kk * 1.3, '#fef3c7'); ctx.strokeStyle = 'rgba(255,255,255,' + (1 - kk) + ')'; ctx.lineWidth = 2; for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(-r * 0.5, j * r * 0.35); ctx.lineTo(-r * 2, j * r * 0.45); ctx.stroke(); } }
      break; }
    case 'lunge': ctx.strokeStyle = `rgba(255,255,255,${0.7 * Math.sin(p * Math.PI)})`; ctx.lineWidth = 2.5; for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(-r * 1.1, j * r * 0.4); ctx.lineTo(-r * 2.6, j * r * 0.4); ctx.stroke(); } break;
    case 'spin': ctx.rotate(-a); ctx.strokeStyle = col; ctx.lineCap = 'round'; for (let j = 0; j < 3; j++) { ctx.globalAlpha = (1 - p) * (0.8 - j * 0.2); ctx.lineWidth = 7 - j * 2; ctx.beginPath(); ctx.arc(0, 0, r * (1.6 + j * 0.35), a + p * TAU * 1.2 - 1.8 + j * 2, a + p * TAU * 1.2 + j * 2); ctx.stroke(); } break;
    case 'power': {   // se encoge cogiendo fuerza y estalla con rayos de luz
      ctx.rotate(-a); const k = p < 0.3 ? p / 0.3 : 1 - (p - 0.3) / 0.7;
      if (p < 0.3) for (let j = 0; j < 14; j++) { const aa = j * TAU / 14 + t * 2, d = r * (3.2 - k * 2); ctx.fillStyle = col; circle(Math.cos(aa) * d, Math.sin(aa) * d, 2.5); ctx.fill(); }
      else { ctx.globalCompositeOperation = 'lighter'; for (let j = 0; j < 12; j++) { const aa = j * TAU / 12 + 0.2, L = r * (2 + 4 * (1 - k)); ctx.globalAlpha = k * 0.7; const g = ctx.createLinearGradient(0, 0, Math.cos(aa) * L, Math.sin(aa) * L); g.addColorStop(0, '#fff'); g.addColorStop(0.3, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(aa - 0.09) * L, Math.sin(aa - 0.09) * L); ctx.lineTo(Math.cos(aa + 0.09) * L, Math.sin(aa + 0.09) * L); ctx.closePath(); ctx.fill(); }
        glowDot(0, 0, r * 2.4, col, k); }
      break; }
    case 'snap': {   // mano levantada → chasquido → destello
      const hx = r * 0.5, hy = r * 1.05, sz = r * (0.55 + 0.15 * Math.min(1, p / h));
      animArm(0, sh, hx, hy, r * 0.45, suit, skin); drawFist(hx, hy, -0.6, sz, skin);
      ctx.fillStyle = skin; ctx.strokeStyle = shadeColor(skin, -0.45); ctx.lineWidth = 1.5; const fx = hx + sz * 0.9, fy = hy - sz * (p < h ? 0.6 : 0.1); ctx.beginPath(); ctx.ellipse(fx, fy, sz * 0.38, sz * 0.18, p < h ? -0.8 : 0.2, 0, TAU); ctx.fill(); ctx.stroke();   // dedo que chasquea
      if (p >= h) { const k = (p - h) / (1 - h); burst(fx + 4, fy, r * (0.5 + k * 1.4), 1 - k, '#fde047', 8); ctx.rotate(-a); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(253,224,71,${1 - k})`; ctx.lineWidth = 3; circle(0, 0, r * (1 + k * 12)); ctx.stroke(); }
      else { const k = p / h; ctx.globalCompositeOperation = 'lighter'; for (let j = 0; j < 6; j++) glowDot(hx + Math.cos(j + t * 3) * sz, hy + Math.sin(j + t * 3) * sz, r * 0.25 * k, ['#a855f7', '#3b82f6', '#ef4444', '#f97316', '#22c55e', '#fde047'][j], k); }
      break; }
    case 'shoot': { const k = p < 0.15 ? p / 0.15 : Math.max(0, 1 - (p - 0.15) / 0.5); burst(r * 2.3, 0, r * 1.1 * k, k, '#fef08a', 9); glowDot(r * 2.3, 0, r * 1.8 * k, col, k);
      for (let j = 0; j < 4; j++) { const kk = p; ctx.fillStyle = `rgba(160,160,160,${0.4 * (1 - kk)})`; circle(r * (2 + kk * 1.5 + j * 0.3), Math.sin(j * 2) * r * 0.6 * kk, r * (0.3 + kk * 0.5)); ctx.fill(); } break; }
    case 'buff': { ctx.rotate(-a); const k = Math.sin(p * Math.PI); ctx.strokeStyle = col; ctx.globalAlpha = k; ctx.lineWidth = 3; circle(0, 0, r * (1.2 + p * 0.8)); ctx.stroke();
      for (let j = 0; j < 8; j++) { const aa = j * TAU / 8, d = r * 1.3; ctx.fillStyle = j % 2 ? '#fff' : col; ctx.save(); ctx.translate(Math.cos(aa) * d, Math.sin(aa) * d * 0.7 - p * r * 2.2); ctx.rotate(t * 3); ctx.fillRect(-3, -3, 6, 6); ctx.restore(); } break; }
    case 'plant': { const k = Math.sin(p * Math.PI); animArm(0, sh, r * (0.8 + 0.6 * k), r * 0.4, r * 0.45, suit, skin); drawPalm(r * (0.9 + 0.7 * k), r * 0.4, 0, r * 0.42, skin); break; }
    case 'slash': { const th = -1.6 + p * 3.2, L = r * 2.4; ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 0, r, 0, 0, L); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.8, `rgba(255,255,255,${0.7 * (1 - p)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, L, -1.6, th); ctx.arc(0, 0, r * 1.1, th, -1.6, true); ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; ctx.save(); ctx.rotate(th); hrect(r * 0.7, -3, L - r * 0.7, 6, '#e5e7eb', '#374151', 1.2, 2); ctx.restore(); break; }
    case 'notes': ctx.rotate(-a); for (let j = 0; j < 7; j++) { const ph = (p * 1.4 + j * 0.15) % 1, aa = j * 0.9 - 1.2; musicNote(Math.cos(aa) * r * (1.2 + ph * 2), -r * 0.6 - ph * r * 2.5 + Math.sin(aa) * r, 6 + (j % 3) * 2, j % 2 ? col : '#fff', Math.sin(ph * Math.PI)); } break;
  }
  ctx.restore();
}
