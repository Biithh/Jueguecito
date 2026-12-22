'use strict';
// =============================================================== animaciones de acción (habilidad, ulti y 2ª habilidad)
// Cada personaje hace un gesto al usar su habilidad o su ulti: una palmada, un martillazo, un pisotón, conjurar...
// [habilidad (clic derecho), ulti (Q), 2ª habilidad (C)]. null = sin gesto (lo hace con su arma o ya tiene su propia animación).
// 'gesto@0.7': segundos de preparación antes del golpe. Con '!' el gesto es solo visual (la habilidad ya tiene su propia preparación); sin '!', el efecto sale en el momento del golpe.
const ANIMS = {
  recluta: ['plant', null, 'throw'], escopetera: [null, null, null], mago: ['cast', 'call', 'cast'], kaiju: [null, 'power', 'spin'], rockera: ['notes', 'notes', 'plant'],
  mono: [null, 'throw', 'throw'], sombra: [null, 'power', 'throw'], tinta: [null, null, null], centella: [null, 'spin', null], caballerito: ['castp', 'spin', 'stomp'],
  espina: ['throw', 'call@0.4', null], chef: ['slam', 'plant', 'throw'], forjadora: [null, 'force', 'force'], titan: [null, null, null], jardinero: ['notes', 'notes', 'throw'],
  cazador: [null, 'roar', 'throw'], acechador: ['vanish', 'roar', 'lunge'], guerrero: [null, null, 'vanish'], prodigio: ['punch', null, 'force!'], boxeador: ['punch', 'power', 'punch'],
  explorador: ['spin', null, null], shinobi: ['cast', 'power', 'charge'], tronador: [null, 'call', null], armadura: [null, null, null], elastico: [null, null, null],
  motosierra: [null, 'roar', null], cadena: ['throw', null, null], escarcha: ['cast', 'power', 'slam!'], hechicero: ['cast', 'cast', 'cast'], mercenario: [null, null, null],
  velocista: [null, null, 'throw'], paladin: [null, 'slam', null], tahur: [null, null, 'throw'], pilota: [null, null, null], mancha: [null, null, 'throw'],
  tirano: ['throw', 'force', 'force'], lobo: ['roar', 'power', null], demonio: ['summon', 'power', 'call!'], topo: [null, 'slam@0.45', 'plant'], paragon: [null, null, null],
  aracnido: [null, 'force', 'force'], psiquico: ['cast', 'power', 'cast'], embaucador: ['roar', 'power', 'lunge'], cibernetico: ['buff', 'power', 'force'], visor: [null, null, null],
  triplet: [null, 'power', null], cientifico: [null, null, null], voltio: [null, null, null], giro: [null, 'power@0.35', 'throw'], saltarin: [null, 'power', null],
  gloton: [null, null, null], cazadora: [null, null, null], segador: ['spin', 'power', 'throw'], anima: [null, 'power', null], infinito: ['force', 'cast', 'force'],
  respiro: [null, 'power@0.5', null], capitan: [null, 'power', 'throw'], verdugo: [null, 'roar', null], huesos: ['force', 'force', 'force'], karateka: [null, 'charge', null],
  minero: [null, 'plant', null], taladro: [null, null, 'throw'], caos: ['vanish', 'power', 'force!'], come: [null, 'power', null], remolino: ['throw', 'buff@0.25', null],
  espartano: ['throw', 'roar', null], hermano: [null, 'power', null], cazaespectros: ['throw', null, 'call!'], coloso: ['stomp', 'power', null], conejo: [null, null, 'plant!'],
  aventurero: [null, null, null], perrito: [null, 'power', 'slam'], gema: ['buff', 'buff', null], arrendajo: [null, 'roar', 'force!'], mapache: [null, null, 'throw!'],
  omni: ['buff', 'power', null], garras: [null, 'roar', null], rayo: [null, null, null], esponja: [null, 'roar', null], verde: [null, 'clap', 'throw'],
  furia: [null, null, null], sonrisa: ['summon', 'power', null], aura: [null, 'power', null], tusk: ['force', 'force', null], gyro: ['throw', 'throw', null],
  blaster: [null, 'power', null], proyector: [null, null, 'throw'], impostor: ['vanish', null, null], isaac: ['plant', null, null], thanos: ['force', 'snap', null],
  angel: [null, 'power', null], medico: ['slash', null, null], ingeniero: ['plant', 'plant', 'throw'], ritmo: [null, 'stomp', null], escudera: [null, 'roar', null],
  bola: [null, 'plant', null], estrella: ['throw', 'roar', 'call!'], golem: ['stomp', 'power', 'power!'], mechakaiju: [null, null, null], glacial: [null, 'cast', null],
  subaru: [null, 'cast', 'force'], enten: ['buff', 'power', null], doraemon: [null, 'power', null], claude: [null, null, null], chatgpt: [null, null, null], grok: [null, null, null], gemini: [null, null, null], copilot: [null, null, null], perplexity: [null, null, null], metaai: [null, null, null], duo: ['roar', 'power', null],
  vegeta: ['force', null, null], mecamaru: [null, null, 'cast!'], broly: [null, 'power', 'roar'], balatro: ['throw', 'throw', null], madeline: [null, null, null],
  miku: ['spin', 'notes', 'notes'], peacemaker: ['roar', 'call@0.4', null], kai: ['slash', 'buff@0.25', 'throw'], cole: ['slam', 'buff@0.25', 'throw'], jay: [null, 'buff@0.25', null], zane: ['spin', 'buff@0.25', 'call!'],
  reyhielo: ['force', 'call', 'cast'], gunter: [null, 'power', null], lich: ['force', 'force', null], tron: [null, null, 'throw'], dio: ['throw', 'power', 'roar'], josuke: ['force', 'power', 'throw'], aang: ['force', 'power', null], frieren: ['cast', 'power', 'force'], gambito: ['force', 'power', 'throw'], gatobotas: ['throw','call','spin'], deepseek: ['cast', 'throw', 'force'], siri: ['notes', 'clap', 'call'], alexa: ['plant', 'snap', 'spin'], piccolo: ['power!', 'cast', 'throw'], bakugo: ['force', 'power', 'throw'], mrbeast: ['throw', 'call', 'throw'], doom: ['force', 'cast', 'throw'], joker: ['power!', 'power', 'throw'], genji: [null, 'power', null], shangchi: ['throw', 'power', 'spin'],
};
// duración del gesto y segundo exacto del golpe
const KIND = { castp: [0.55, 0.22], clap: [0.85, 0.5], slam: [0.85, 0.45], stomp: [0.7, 0.36], punch: [0.45, 0.12], throw: [0.45, 0.2], slash: [0.4, 0.14], force: [0.6, 0.2], cast: [0.7, 0.3], call: [0.8, 0.4],
  charge: [0.8, 0.6], roar: [0.75, 0.15], power: [1.0, 0.32], snap: [0.95, 0.57], spin: [0.55, 0], vanish: [0.5, 0.15], buff: [0.6, 0.12], plant: [0.5, 0.25], notes: [0.8, 0], lunge: [0.4, 0], summon: [0.85, 0.35], cruz: [1.0, 0.65] };
const SLAM_W = { paladin: 'hammer', chef: 'pan', cole: 'fist', perrito: 'fist' };
const HAND_OV = { thanos: '#d4a017' };   // la mano del guantelete
// arranca el gesto y devuelve los segundos que faltan para el golpe (0 = el efecto va ya)
function startAnim(spec) {
  if (!P || !spec) return 0;
  const vis = spec.endsWith('!'), [k, hs] = (vis ? spec.slice(0, -1) : spec).split('@'); let K = KIND[k]; if (!K) return 0;
  if (hs) K = [+hs + Math.max(0.25, K[0] - K[1]), +hs];   // 'power@0.7': el mismo gesto con su preparación medida
  P.anim = { k, s: game.t, d: K[0], h: K[1] / K[0] };
  return vis ? 0 : K[1];
}
function animSpec(id, slot) { if (P && P.c && P.c.skin) { const d = SKD[P.c.skin]; return d && d.anims ? d.anims[slot] : null; } if (id === 'boxeador' && slot === 0 && P && P.curse > 0) return null; const a = ANIMS[id]; return a ? a[slot] : null; }
// usa el gesto y lanza el efecto en el momento del golpe
function withAnim(slot, fn) {
  const w = startAnim(animSpec(P.c.id, slot)); if (P.anim) P.anim.n = slot;
  if (w < 0.05) { fn(); return; }
  P.animLock = Math.max(P.animLock || 0, w); const Q = P;
  later(w, () => { if (Q.dead || state !== 'playing') return; fn(); });
}
function animTick(dt) {
  if (P.extraHp > 0) { P.extraHp = Math.max(0, P.extraHp - (P.extraMax || 100) * 0.06 * dt); if (P.extraHp <= 0) P.extraMax = 0; }   // la salud adicional se va desvaneciendo
  if (P.thermal > 0) P.thermal -= dt;
  if (P.animLock > 0) P.animLock -= dt;
  if (P.anim && (game.t - P.anim.s > P.anim.d || game.t < P.anim.s - 1)) P.anim = null;
}
const easeOut = p => 1 - (1 - p) * (1 - p), easeIn = p => p * p;
function animP(Q) { const A = Q.anim; return A ? clamp((game.t - A.s) / A.d, 0, 1) : 0; }
// fase respecto al golpe: antes (0..1 hasta el golpe) y después (0..1 desde el golpe)
function animPh(p, h) { return p < h ? { pre: h > 0 ? p / h : 1, post: 0, hit: false } : { pre: 1, post: h < 1 ? (p - h) / (1 - h) : 1, hit: true }; }
// cómo se mueve el cuerpo: dx (hacia delante), lift (hacia arriba), sc (tamaño), rot (giro), alpha
function animBody(Q) {
  if (Q.jump) { const h = Math.sin((1 - Q.jump.t / Q.jump.total) * Math.PI) * (Q.jump.h || 90); return { dx: 0, lift: h, sc: 1 + h / 230, rot: 0, alpha: 1 }; }   // salto
  const g = Posturas.avance(Q), R = animBodyA(Q); if (!g) return R;
  if (R) { R.dx += g; return R; } return { dx: g, lift: 0, sc: 1, rot: 0, alpha: 1 };
}
function animBodyA(Q) {
  const A = Q.anim; if (!A) return null;
  const p = animP(Q), h = A.h, F = animPh(p, h), R = { dx: 0, lift: 0, sc: 1, rot: 0, alpha: 1 }, back = 1 - F.post;
  switch (A.k) {
    case 'clap': R.dx = F.hit ? 10 * back * back : -8 * F.pre; R.sc = F.hit ? 1 + 0.08 * back : 1 + 0.08 * F.pre; R.rot = !F.hit && F.pre > 0.3 ? Math.sin(game.t * 70) * 0.03 : 0; break;
    case 'slam': R.lift = F.hit ? 14 * Math.max(0, 1 - F.post * 6) : Math.sin(F.pre * Math.PI * 0.5) * 14; R.sc = F.hit ? 1 - 0.08 * Math.max(0, 1 - F.post * 4) : 1 + 0.1 * F.pre; R.dx = F.hit ? 10 * back : -5 * F.pre; break;
    case 'stomp': R.lift = F.hit ? 0 : Math.sin(F.pre * Math.PI * 0.85) * 28 * (F.pre < 0.85 ? 1 : (1 - F.pre) / 0.15 + 0.2); R.sc = F.hit ? 1 - 0.1 * Math.max(0, 1 - F.post * 5) : 1 + 0.14 * Math.sin(F.pre * Math.PI * 0.85); break;
    case 'cast': case 'castp': case 'summon': R.lift = Math.sin(p * Math.PI) * 5; break;
    case 'call': R.lift = Math.sin(p * Math.PI) * 8; R.sc = 1 + Math.sin(p * Math.PI) * 0.05; break;
    case 'charge': R.dx = F.hit ? -10 * back : -3 * F.pre; break;
    case 'force': R.dx = F.hit ? 5 * back : -3 * F.pre; break;
    case 'roar': R.dx = F.hit ? 8 * back : -6 * F.pre; R.sc = F.hit ? 1 + 0.08 * back : 1; R.rot = F.hit && F.post < 0.6 ? Math.sin(game.t * 60) * 0.05 : 0; break;
    case 'throw': R.rot = F.hit ? 0.4 * back : -0.5 * F.pre; break;
    case 'punch': R.dx = F.hit ? 16 * back : -6 * F.pre; break;
    case 'lunge': R.dx = 14 * Math.sin(p * Math.PI); R.sc = 1 - 0.06 * Math.sin(p * Math.PI); break;
    case 'spin': R.rot = easeOut(p) * TAU; break;
    case 'power': R.sc = F.hit ? 1.14 - 0.14 * F.post : 1 - 0.12 * F.pre; R.lift = F.hit ? 6 * Math.sin(F.post * Math.PI) : 0; break;
    case 'snap': R.lift = Math.sin(p * Math.PI) * 4; break;
    case 'buff': R.sc = 1 + 0.12 * Math.sin(Math.min(1, p * 2) * Math.PI); break;
    case 'plant': R.sc = 1 - 0.08 * Math.sin(p * Math.PI); R.dx = 6 * Math.sin(p * Math.PI); break;
    case 'slash': R.rot = -0.5 + p; R.dx = 6 * Math.sin(p * Math.PI); break;
    case 'vanish': R.alpha = 1 - 0.75 * Math.sin(p * Math.PI); R.sc = 1 - 0.15 * Math.sin(p * Math.PI); break;
    case 'notes': R.lift = Math.abs(Math.sin(p * Math.PI * 3)) * 5; break;
  }
  return R;
}
// ---------- colores de brazos y manos: los mismos que lleva el personaje (guantes, traje, piel...)
const HAND_C = {};
function animSkin(c) {
  if (HAND_C[c.id]) return HAND_C[c.id];
  let col = HAND_OV[c.id] || null; const H = HEROES[c.id];
  if (!col && H && H.weapon) { const mm = /hhand\([^,]+,[^,]+,\s*([^,)]+)/.exec(H.weapon.toString()); if (mm) try { col = Function('SKIN', 'return ' + mm[1])(SKIN); } catch (e) { col = null; } }
  if (typeof col !== 'string' || col[0] !== '#') col = (H && H.fist) || fistColor(c) || '#fcd34d';
  return HAND_C[c.id] = col;
}
function animSuit(c) { const H = HEROES[c.id]; return (H && H.suit) || c.body || c.color; }
function drawPalm(x,y,ang,sz,col){Escena.fist(x,y,ang,sz*.92,col)}
function animArm(x0, y0, x1, y1, w, suit, skin) {   // brazo: manga del traje y antebrazo
  ctx.lineCap = 'round'; const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = w + 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = suit; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(mx, my); ctx.stroke();
  ctx.strokeStyle = skin; ctx.lineWidth = w * 0.82; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = w * 0.25; ctx.beginPath(); ctx.moveTo(x0, y0 - w * 0.2); ctx.lineTo(x1, y1 - w * 0.2); ctx.stroke();
}
function impactBurst(x, y, R, a, col, n) {   // estrella de impacto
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
// ---------- efectos de cada gesto: 'under' se pinta debajo del personaje y 'over' encima. Todo gira alrededor del momento del golpe (h).
// Antes de una ulti con preparación larga el suelo se nota: luz de su color que crece, piedrecitas que se levantan y chispas que suben
function impulso(Q, x, y, layer) {
  const A = Q.anim, B = Q.breath, br = B && B.phase === 'charge' && Q.c.id === 'armadura'; if (!br && !(A && A.n === 1 && A.h * A.d >= 0.33 && A.k !== 'vanish')) return;
  const u = br ? 1 - B.t / B.total : (game.t - A.s) / (A.h * A.d); if (u < 0 || u > 1.18) return;
  const g = ctx, p = Math.min(1, u), out = u > 1 ? 1 - (u - 1) / 0.18 : 1, r = Q.c.r * VIS_SCALE, col = Q.c.color, t = game.t, few = OPT.fx === 'bajo';
  g.save(); g.translate(x, y + r * 0.35);
  if (layer === 'under') { g.scale(1, 0.66); glowDot(0, 0, r * (1.5 + 2.6 * p), col, (0.25 + 0.5 * p) * out); glowDot(0, 0, r * (0.9 + 1.2 * p), '#ffffff', 0.32 * p * out); }
  const n = few ? 6 : 12;
  for (let i = 0; i < n; i++) {
    const a = i * 2.399 + 0.5, back = Math.sin(a) < 0; if (back !== (layer === 'under')) continue;
    const d = r * (1.25 + 1.15 * ((i * 0.618) % 1)), z = Math.max(0, p * 1.35 - 0.12 * (i % 4)), h = z * z * r * (0.7 + 0.8 * ((i * 0.37) % 1)) * out + Math.sin(t * 34 + i) * p * 0.9, X = Math.cos(a) * d, Y = Math.sin(a) * d * 0.66, s = 1.7 + 1.9 * ((i * 0.73) % 1);
    if (z > 0) { g.globalAlpha = 0.35 * out; g.fillStyle = '#05040a'; g.beginPath(); g.ellipse(X, Y, s * 1.2, s * 0.6, 0, 0, TAU); g.fill(); g.globalAlpha = Math.min(1, z * 4) * out; g.fillStyle = '#6d6672'; g.strokeStyle = '#1a1620'; g.lineWidth = 1; g.beginPath(); for (let k = 0; k < 5; k++) { const b = k * TAU / 5 + i + t * 2 * p, R = s * (k % 2 ? 1 : 0.72); g.lineTo(X + Math.cos(b) * R, Y - h + Math.sin(b) * R); } g.closePath(); g.fill(); g.stroke(); }
    const v = (t * 1.5 + i * 0.381) % 1, L = r * (0.35 + 0.5 * p); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(v * Math.PI) * p * 0.9 * out; g.strokeStyle = i % 3 ? col : '#ffffff'; g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(X * 0.8, Y * 0.8 - v * r * 2.2); g.lineTo(X * 0.8, Y * 0.8 - v * r * 2.2 - L); g.stroke(); g.globalCompositeOperation = 'source-over';
  }
  g.restore(); g.globalAlpha = 1;
}
function drawAnimFx(Q, x, y, layer) {
  impulso(Q, x, y, layer); if (layer === 'over' && Q.breath && Q.breath.phase === 'charge' && Q.c.id === 'armadura' && !Q.c.skin) Rayos.carga(Q, x, y);
  if(['visor','leon','cazadora','tirano','gon','magneto','megumi','piccolo','freezer','marceline','tronador','infinito','shangchi','madeline','buzz','allmight','ghidorah','hanzo'].includes(Q.c.id)||Q.anim?.k==='throw')return;
  const A = Q.anim; if (!A) return;
  if (A.n !== undefined && Rayos.de(Q.c.id, A.n)) { if (layer === 'over') Rayos.carga(Q, x, y); return; }   // si lo que viene es un rayo, la energía se junta donde va a salir
  if((A.k==='force'||A.k==='punch'||A.k==='call')&&Q.kvHasta>=game.t)return;
  const c = Q.c, p = animP(Q), h = A.h, F = animPh(p, h), a = Q.angle, r = c.r * VIS_SCALE * (Q.titan > 0 ? 2.1 : Q.lssj > 0 ? 1.4 : 1), col = c.color, skin = animSkin(c), suit = animSuit(c), t = game.t;
  const pre = F.pre, post = F.post, hit = F.hit;
  // Las manos de cast, force, charge… son las de la propia ficha (posturas.js), siempre por debajo de la cabeza: aquí solo van los efectos.
  const propias = Posturas.propias(Q), nada = () => {}, brazo = propias ? nada : animArm, palma = propias ? nada : drawPalm, puno = propias ? nada : drawFist;
  ctx.save();
  if (layer === 'under') {
    switch (A.k) {
      case 'cast': case 'summon': runeCircle(x, y + 4, r * (A.k === 'summon' ? 2.6 : 1.9) * easeOut(Math.min(1, p * 3)), col, t * 2, Math.sin(p * Math.PI)); break;
      case 'power': if (hit) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col; ctx.globalAlpha = 1 - post; ctx.lineWidth = 6 * (1 - post) + 1; ctx.beginPath(); ctx.ellipse(x, y + 6, r * (1.2 + post * 4), r * (0.7 + post * 2.3), 0, 0, TAU); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; dustRing(x, y + 8, r * (1.2 + post * 2.4), (1 - post) * 0.8); } break;
      case 'stomp': case 'slam': if (hit) { const fx = A.k === 'slam' ? x + Math.cos(a) * r * 2.6 : x, fy = A.k === 'slam' ? y + Math.sin(a) * r * 2.6 : y + 6;
          dustRing(fx, fy, r * (1 + post * 3), (1 - post) * 0.9); ctx.strokeStyle = 'rgba(40,30,20,.7)'; ctx.lineWidth = 3; ctx.globalAlpha = 1 - post * 0.6;
          for (let j = 0; j < 7; j++) { const aa = j * TAU / 7 + 0.4 + (A.k === 'slam' ? a : 0), L = r * (1.2 + 1.8 * easeOut(Math.min(1, post * 3))); ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(aa) * L * 0.5 + Math.sin(j * 9) * 6, fy + Math.sin(aa) * L * 0.3); ctx.lineTo(fx + Math.cos(aa) * L, fy + Math.sin(aa) * L * 0.6); ctx.stroke(); } }
        else if (A.k === 'stomp') { const up = Math.sin(pre * Math.PI * 0.85); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y + 8, r * (1.1 - up * 0.35), r * (0.5 - up * 0.15), 0, 0, TAU); ctx.fill(); }
        break;
      case 'vanish': for (let k = 0; k < 9; k++) { const aa = k * TAU / 9 + k, rr = r * (0.6 + p * 1.6); ctx.globalAlpha = (1 - p) * 0.8; ctx.fillStyle = k % 2 ? '#6b7280' : '#9ca3af'; circle(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr * 0.7, r * (0.55 + p * 0.5)); ctx.fill(); } break;
      case 'plant': if (hit) dustRing(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6, r * (0.5 + post * 1.2), (1 - post)); break;
    }
    ctx.restore(); return;
  }
  ctx.translate(x, y); ctx.rotate(a);
  const sh = r * 0.85;   // los hombros
  switch (A.k) {
    case 'clap': {   // saca los brazos bien abiertos temblando de fuerza → palmada rapidísima → onda brutal
      let hx, hy; const big = r * 0.72;
      if (!hit) { if (pre < 0.85) { const k = easeOut(pre / 0.85); hx = r * (0.9 - 0.7 * k); hy = r * (1.0 + 1.9 * k); } else { const k = easeIn((pre - 0.85) / 0.15); hx = r * (0.2 + 1.2 * k); hy = r * (2.9 - 2.65 * k); } }
      else { hx = r * 1.4; hy = r * 0.25; }
      const tr = !hit && pre > 0.4 && pre < 0.85 ? Math.sin(t * 80) * 2.2 : 0, shake = hit && post < 0.25 ? Math.sin(t * 90) * 3 : 0;
      if (!hit && pre > 0.85) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = r * 0.5; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.3, s * r * 2.9); ctx.quadraticCurveTo(hx - r * 0.2, s * (hy + r * 0.9), hx, s * hy); ctx.stroke(); } }   // estela del golpe
      for (const s of [-1, 1]) { brazo(0, s * sh, hx + shake, s * (hy + tr), r * 0.55, suit, skin); palma(hx + shake, s * (hy + tr), hit ? s * -0.1 : s * (1.3 * (1 - pre)), big, skin); }
      if (hit) { const k = post; impactBurst(r * 1.9, 0, r * (1.2 + k * 2.4), 1 - k * 1.1, '#fef9c3', 16); ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(r * 1.8, 0, r * (2 + k * 3), '#ffffff', (1 - k) * 0.8); ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; for (let j = 0; j < 4; j++) { ctx.lineWidth = (6 - j) * (1 - k) + 1; const R = r * (2 + k * 9 + j * 1.6); ctx.beginPath(); ctx.arc(0, 0, R, -0.8, 0.8); ctx.stroke(); }
        ctx.lineWidth = 2.5; for (let j = -4; j <= 4; j++) { ctx.beginPath(); ctx.moveTo(r * 2.4 + k * r * 4, j * r * 0.3); ctx.lineTo(r * 3.6 + k * r * 7, j * r * 0.6); ctx.stroke(); } }
      break; }
    case 'slam': {   // arma levantada por encima de la cabeza (más cerca de la cámara, más grande) → cae delante en el golpe → impacto
      const W = SLAM_W[c.id] || 'fist'; let u;
      if (!hit) { if (pre < 0.7) u = 0.3 - 1.0 * easeOut(pre / 0.7); else u = -0.7 + 1.7 * easeIn((pre - 0.7) / 0.3); } else u = 1;
      const L = r * 2.4, up = 1 - Math.min(1, Math.abs(u)), big = 1 + 0.7 * up + (u < 0 ? 0.25 : 0), tip = L * u, hy = r * 0.3;
      ctx.save(); ctx.globalAlpha *= 0.28; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(tip * 0.9 + 14 * up, hy + 22 * up, r * 0.7 * big, r * 0.45 * big, 0, 0, TAU); ctx.fill(); ctx.restore();
      if (!hit && pre > 0.75) { ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = r * 0.9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-L * 0.5, hy); ctx.lineTo(tip, hy); ctx.stroke(); }
      const dir = tip >= 0 ? 1 : -1, len = Math.max(6, Math.abs(tip));
      ctx.save(); ctx.translate(0, hy); if (dir < 0) ctx.scale(-1, 1);
      if (W === 'hammer') { hrect(0, -3.5, len, 7, '#78350f', '#451a03', 1.2, 2); ctx.save(); ctx.translate(len, 0); ctx.scale(big, big); const hd = r * 0.7; hrect(-hd * 0.45, -hd * 0.8, hd * 0.9, hd * 1.6, '#9ca3af', '#1f2937', 2.2, 4); hrect(-hd * 0.4, -hd * 0.8, hd * 0.22, hd * 1.6, '#fbbf24'); hrect(hd * 0.25, -hd * 0.65, hd * 0.15, hd * 1.3, 'rgba(255,255,255,.4)'); ctx.restore(); puno(r * 0.25, 0, 0, r * 0.32, skin); }
      else if (W === 'pan') { ctx.save(); ctx.translate(len * .75 + r * .6 * big, 0); ctx.scale(big, big); Propios.pan(r * .72); ctx.restore(); puno(r * .25, 0, 0, r * .3, skin); }
      else { puno(len * 0.9, 0, 0, r * 0.6 * big, skin); }
      ctx.restore();
      if (hit) impactBurst(L + r * 0.4, hy, r * (1 + post * 1.8), 1 - post * 1.2, '#fde68a', 14);
      break; }
    case 'stomp': if (hit) { ctx.rotate(-a); ctx.strokeStyle = `rgba(255,255,255,${1 - post})`; ctx.lineWidth = 5 * (1 - post) + 1; ctx.beginPath(); ctx.ellipse(0, 6, r * (1.2 + post * 4), r * (0.7 + post * 2.4), 0, 0, TAU); ctx.stroke();
      for (let j = 0; j < 10; j++) { const aa = j * TAU / 10, d = r * (1 + post * 2.5); ctx.fillStyle = j % 2 ? '#a8a29e' : '#78716c'; circle(Math.cos(aa) * d, Math.sin(aa) * d * 0.6 - Math.sin(post * Math.PI) * r * 1.2, 3.5 * (1 - post) + 1); ctx.fill(); } } break;
    case 'cast': {   // manos delante; brillan al máximo justo en el golpe
      const k = hit ? 1 - post : pre;
      for (const s of [-1, 1]) { const hx = r * (0.9 + 0.4 * easeOut(Math.min(1, p * 3))), hy = s * r * 0.5; brazo(0, s * sh, hx, hy, r * 0.42, suit, skin); palma(hx, hy, -s * 0.3, r * 0.45, skin); glowDot(hx + r * 0.3, hy, r * 0.9 * k, col, k); }
      if (!hit) for (let j = 0; j < 10; j++) { const aa = j * TAU / 10 + t * 4, d = r * (2.6 - pre * 2.2); ctx.fillStyle = col; circle(r * 1.3 + Math.cos(aa) * d, Math.sin(aa) * d, 2.2); ctx.fill(); }
      else { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col; ctx.globalAlpha = 1 - post; ctx.lineWidth = 3; circle(r * 1.4, 0, r * (0.5 + post * 2)); ctx.stroke(); }
      break; }
    case 'castp': {   // solo los brazos hacia delante, sin efectos
      const k = hit ? 1 - post * 0.6 : easeOut(pre);
      for (const s of [-1, 1]) { const hx = r * (0.7 + 0.6 * k), hy = s * r * 0.45; brazo(0, s * sh, hx, hy, r * 0.42, suit, skin); palma(hx, hy, -s * 0.3, r * 0.45, skin); }
      break; }
    case 'summon': {   // manos hacia el suelo y el círculo se enciende en el golpe
      for (const s of [-1, 1]) { const hx = r * 1.1, hy = s * r * 0.75; brazo(0, s * sh, hx, hy, r * 0.42, suit, skin); palma(hx, hy, s * 0.5, r * 0.45, skin); }
      if (hit) { ctx.rotate(-a); for (let j = 0; j < 6; j++) { const aa = j * TAU / 6 + t, d = r * 2.4; glowDot(Math.cos(aa) * d, Math.sin(aa) * d * 0.62, r * 0.6, col, 1 - post); } }
      break; }
    case 'call': {   // brazos arriba, las manos se encienden y suelta la energía en el golpe
      const up = easeOut(Math.min(1, pre)), k = hit ? 1 - post : pre;
      for (const s of [-1, 1]) { const hx = r * 0.25, hy = s * r * (1.2 - 0.6 * up); brazo(0, s * sh, hx, hy, r * 0.42, suit, skin); palma(hx, hy, 0, r * (0.4 + 0.14 * up), skin); glowDot(hx, hy, r * 0.8 * k, col, k); }
      if (hit) { ctx.rotate(-a); for (let j = 0; j < 10; j++) { const aa = j * TAU / 10, d = r * (0.6 + post * 2.2); ctx.fillStyle = col; ctx.globalAlpha = 1 - post; circle(Math.cos(aa) * d, Math.sin(aa) * d * 0.6 - post * r * 2, 2.5); ctx.fill(); } }
      break; }
    case 'charge': {   // manos juntas delante, la bola crece y en el golpe se suelta
      const R = r * (0.25 + 0.75 * easeOut(pre)) * (hit ? 1 - post : 1), hx = hit ? r * (1.0 + 0.5 * Math.min(1, post * 4)) : r * 1.0;
      for (const s of [-1, 1]) { brazo(0, s * sh, hx, s * r * 0.45, r * 0.42, suit, skin); palma(hx, s * r * 0.45, -s * 0.9, r * 0.42, skin); }
      if (R > 1) { glowDot(hx + r * 0.5, 0, R * 1.8, col, 0.9); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#fff'; circle(hx + r * 0.5, 0, R * 0.45); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
      if (!hit) for (let j = 0; j < 12; j++) { const aa = j * TAU / 12 + t * 3, d = r * (3 - ((t * 2.5 + j * 0.083) % 1) * 2.6); ctx.fillStyle = col; circle(hx + r * 0.5 + Math.cos(aa) * d, Math.sin(aa) * d, 2); ctx.fill(); }
      break; }
    case 'force': {   // un brazo estirado con la mano abierta; en el golpe sale una onda de la palma
      const ext = easeOut(Math.min(1, pre * 1.2)), hx = r * (0.8 + 0.8 * ext), hy = r * 0.35;
      brazo(0, sh, hx, hy, r * 0.45, suit, skin); palma(hx, hy, 0, r * 0.48, skin);
      if (hit) { ctx.strokeStyle = col; for (let j = 0; j < 3; j++) { const kk = post * 1.4 - j * 0.2; if (kk <= 0 || kk >= 1) continue; ctx.globalAlpha = 1 - kk; ctx.lineWidth = 4 * (1 - kk) + 1; ctx.beginPath(); ctx.arc(hx, hy, r * (0.6 + kk * 2.4), -0.8, 0.8); ctx.stroke(); } }
      break; }
    case 'roar': if (hit) { ctx.strokeStyle = col; ctx.lineCap = 'round';   // ondas de sonido desde el golpe
      for (let j = 0; j < 4; j++) { const kk = post * 1.6 - j * 0.22; if (kk <= 0 || kk >= 1) continue; ctx.globalAlpha = 1 - kk; ctx.lineWidth = 6 * (1 - kk) + 2; ctx.beginPath(); ctx.arc(r * 0.6, 0, r * (1 + kk * 6), -0.65, 0.65); ctx.stroke(); }
      ctx.globalAlpha = 1 - post; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(r * 1.3, j * r * 0.3); ctx.lineTo(r * (2 + post * 3), j * r * 0.6); ctx.stroke(); } } break;
    case 'throw': {   // el brazo va hacia atrás y suelta justo en el golpe
      const th = hit ? 2.4 * Math.max(0, 1 - post * 4) - 0.2 * Math.min(1, post * 4) : 2.4 * easeOut(pre), L = r * 1.7;
      const hx = Math.cos(th) * L * 0.9, hy = r * 0.5 + Math.sin(th) * L * 0.55;
      brazo(0, sh, hx, hy, r * 0.45, suit, skin); puno(hx, hy, -th * 0.5, r * 0.42, skin);
      if (hit && post < 0.5) { ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - post * 2)})`; ctx.lineWidth = r * 0.5; ctx.beginPath(); ctx.ellipse(0, r * 0.5, L * 0.9, L * 0.55, 0, Math.max(0, th), 2.4); ctx.stroke(); }
      break; }
    case 'punch': {   // puño atrás y, en el golpe, estirado del todo
      const k = hit ? 1 - Math.max(0, post - 0.4) / 0.6 : -0.3 * pre, L = r * (0.9 + 1.4 * Math.max(0, k));
      puno(L + r * 0.2, r * 0.15, 0, r * 0.62, skin);
      if (hit) { impactBurst(L + r * 0.9, r * 0.15, r * (0.7 + post), 1 - post * 1.3, '#fef3c7'); ctx.strokeStyle = 'rgba(255,255,255,' + (1 - post) + ')'; ctx.lineWidth = 2; for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(-r * 0.5, j * r * 0.35); ctx.lineTo(-r * 2, j * r * 0.45); ctx.stroke(); } }
      break; }
    case 'lunge': ctx.strokeStyle = `rgba(255,255,255,${0.7 * Math.sin(p * Math.PI)})`; ctx.lineWidth = 2.5; for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(-r * 1.1, j * r * 0.4); ctx.lineTo(-r * 2.6, j * r * 0.4); ctx.stroke(); } break;
    case 'spin': ctx.rotate(-a); ctx.strokeStyle = col; ctx.lineCap = 'round'; for (let j = 0; j < 3; j++) { ctx.globalAlpha = (1 - p) * (0.8 - j * 0.2); ctx.lineWidth = 7 - j * 2; ctx.beginPath(); ctx.arc(0, 0, r * (1.6 + j * 0.35), a + p * TAU * 1.2 - 1.8 + j * 2, a + p * TAU * 1.2 + j * 2); ctx.stroke(); } break;
    case 'power': {   // se encoge cogiendo fuerza y estalla justo en el golpe
      ctx.rotate(-a);
      if (!hit) for (let j = 0; j < 14; j++) { const aa = j * TAU / 14 + t * 2, d = r * (3.2 - pre * 2); ctx.fillStyle = col; circle(Math.cos(aa) * d, Math.sin(aa) * d, 2.5); ctx.fill(); }
      else { const k = 1 - post; ctx.globalCompositeOperation = 'lighter'; for (let j = 0; j < 12; j++) { const aa = j * TAU / 12 + 0.2, L = r * (2 + 4 * post); ctx.globalAlpha = k * 0.7; const g = ctx.createLinearGradient(0, 0, Math.cos(aa) * L, Math.sin(aa) * L); g.addColorStop(0, '#fff'); g.addColorStop(0.3, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(aa - 0.09) * L, Math.sin(aa - 0.09) * L); ctx.lineTo(Math.cos(aa + 0.09) * L, Math.sin(aa + 0.09) * L); ctx.closePath(); ctx.fill(); }
        glowDot(0, 0, r * 2.4, col, k); }
      break; }
    case 'snap': {   // guantelete levantado, las gemas se encienden → chasquido en el golpe → destello
      const hx = propias ? r * 0.88 : r * 0.5, hy = propias ? -r * 0.97 : r * 1.05, sz = r * (0.55 + 0.15 * pre);
      brazo(0, sh, hx, hy, r * 0.45, suit, skin); puno(hx, hy, -0.6, sz, skin);
      ctx.fillStyle = skin; ctx.strokeStyle = shadeColor(skin, -0.45); ctx.lineWidth = 1.5; const fx = hx + sz * 0.9, fy = hy - sz * (hit ? 0.1 : 0.6); if (!propias) { ctx.beginPath(); ctx.ellipse(fx, fy, sz * 0.38, sz * 0.18, hit ? 0.2 : -0.8, 0, TAU); ctx.fill(); ctx.stroke(); }
      if (hit) { impactBurst(fx + 4, fy, r * (0.5 + post * 1.4), 1 - post, '#fde047', 8); ctx.rotate(-a); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(253,224,71,${1 - post})`; ctx.lineWidth = 3; circle(0, 0, r * (1 + post * 12)); ctx.stroke(); }
      else { ctx.globalCompositeOperation = 'lighter'; for (let j = 0; j < 6; j++) glowDot(hx + Math.cos(j + t * 3) * sz, hy + Math.sin(j + t * 3) * sz, r * 0.25 * pre, ['#a855f7', '#3b82f6', '#ef4444', '#f97316', '#22c55e', '#fde047'][j], pre); }
      break; }
    case 'buff': { ctx.rotate(-a); const k = Math.sin(p * Math.PI); ctx.strokeStyle = col; ctx.globalAlpha = k; ctx.lineWidth = 3; circle(0, 0, r * (1.2 + p * 0.8)); ctx.stroke();
      for (let j = 0; j < 8; j++) { const aa = j * TAU / 8, d = r * 1.3; ctx.fillStyle = j % 2 ? '#fff' : col; ctx.save(); ctx.translate(Math.cos(aa) * d, Math.sin(aa) * d * 0.7 - p * r * 2.2); ctx.rotate(t * 3); ctx.fillRect(-3, -3, 6, 6); ctx.restore(); } break; }
    case 'plant': { const k = hit ? 1 - post : easeOut(pre); brazo(0, sh, r * (0.8 + 0.6 * k), r * 0.4, r * 0.45, suit, skin); palma(r * (0.9 + 0.7 * k), r * 0.4, 0, r * 0.42, skin); break; }
    case 'slash': { const th = hit ? -1.6 + 3.2 * Math.min(1, 0.45 + post) : -1.6 + 1.45 * pre, L = r * 2.4; ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 0, r, 0, 0, L); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.8, `rgba(255,255,255,${0.7 * (1 - post)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, L, -1.6, th); ctx.arc(0, 0, r * 1.1, th, -1.6, true); ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; ctx.save(); ctx.rotate(th); hrect(r * 0.7, -3, L - r * 0.7, 6, '#e5e7eb', '#374151', 1.2, 2); ctx.restore(); break; }
    case 'notes': ctx.rotate(-a); for (let j = 0; j < 7; j++) { const ph = (p * 1.4 + j * 0.15) % 1, aa = j * 0.9 - 1.2; musicNote(Math.cos(aa) * r * (1.2 + ph * 2), -r * 0.6 - ph * r * 2.5 + Math.sin(aa) * r, 6 + (j % 3) * 2, j % 2 ? col : '#fff', Math.sin(ph * Math.PI)); } break;
  }
  ctx.restore();
}

// =============================================================== manos que sostienen el rayo hasta que acaba
// Los brazos los pone la ficha (posturas.js); aquí, la bola de energía entre las manos.
const BEAM_HANDS = { guerrero: 'kame', vegeta: 'flash' };
function drawBeamHands(Q, x, y) {
  const kind = BEAM_HANDS[Q.c.id]; if (!kind || (!Q.breath && !Q.kiCharge)) return;
  const B = Q.breath, K = Q.kiCharge; if (B && B.phase !== 'charge') return;
  const cx = Q.x - x, cy = Q.y - y, k = K ? Math.min(1, K.t / 3) : 1 - B.t / B.total, t = game.t, r = Q.c.r * VIS_SCALE;
  const col = kind === 'kame' ? '#38bdf8' : B && B.pal === 'purple' ? '#c084fc' : B && B.pal === 'blue' ? '#38bdf8' : '#fde047';
  const bola = (p, R) => { const X = p.x - cx, Y = p.y - cy; glowDot(X, Y, R * (2 + 0.12 * Math.sin(t * 37)), col, 0.95); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#fff'; circle(X, Y, R * 0.55); ctx.fill();
    ctx.strokeStyle = col; ctx.lineCap = 'round'; for (let j = 0; j < 5; j++) { const u = (t * 2.2 + j * 0.2) % 1, aa = j * 2.4 + t * 2, d = R * (3.4 - 2.6 * u); ctx.globalAlpha = Math.sin(u * Math.PI); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(X + Math.cos(aa) * d, Y + Math.sin(aa) * d); ctx.lineTo(X + Math.cos(aa) * d * 0.72, Y + Math.sin(aa) * d * 0.72); ctx.stroke(); } ctx.restore(); };
  if (kind === 'kame' || (B && B.pal === 'purple')) bola(Bocas.en(Q, kind === 'kame' ? -21 : 21, -4), r * (0.22 + k * 0.42));   // junto a la cadera, entre las dos palmas
  else for (const s of [-1, 1]) { const m = Posturas.rayo(Q, Q.c.id, s); if (m) bola(Bocas.en(Q, m.x * s, m.y + 4), r * (0.2 + k * 0.3)); }
}
// =============================================================== Sonic hecho bola
function drawSpinBall(x, y, t) {
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 10, 18, 8, 0, 0, TAU); ctx.fill();
  ctx.translate(x, y); ctx.rotate(t * 40);
  ctx.beginPath(); for (let k = 0; k < 16; k++) { const a = k * TAU / 16, rr = k % 2 ? 13 : 18; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath();
  const g = ctx.createRadialGradient(-4, -4, 2, 0, 0, 18); g.addColorStop(0, '#93c5fd'); g.addColorStop(0.6, '#2563eb'); g.addColorStop(1, '#1e3a8a'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#172554'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(0, 0, 8 + k * 3, k, k + 1.4); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(147,197,253,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 22, t * 30, t * 30 + 2.5); ctx.stroke(); ctx.restore();
}
// =============================================================== Espadas del Caos (Kratos)
function drawChaosBlade(L, w) {   // hoja curva con gancho, apuntando a +x desde el mango
  hrect(-w * 2.2, -w * 0.45, w * 2.4, w * 0.9, '#3f2a14', '#1c1917', 1.2, 2); hrect(-w * 0.25, -w * 1.1, w * 0.5, w * 2.2, '#57534e', '#1c1917', 1.2, 1);
  ctx.beginPath(); ctx.moveTo(0, -w * 0.7); ctx.quadraticCurveTo(L * 0.55, -w * 2.6, L, -w * 1.6); ctx.lineTo(L * 0.86, -w * 0.4); ctx.quadraticCurveTo(L * 0.5, -w * 0.2, 0, w * 0.7); ctx.closePath();
  const g = ctx.createLinearGradient(0, -w * 2, 0, w); g.addColorStop(0, '#fde68a'); g.addColorStop(0.35, '#d6d3d1'); g.addColorStop(1, '#78716c'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#292524'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.shadowColor = '#f97316'; ctx.shadowBlur = 12; ctx.strokeStyle = 'rgba(251,146,60,.95)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(w * 0.3, -w * 0.9); ctx.quadraticCurveTo(L * 0.55, -w * 2.6, L, -w * 1.6); ctx.stroke(); ctx.restore();
}
function drawChain(x0, y0, x1, y1, sag, t) {   // cadena de eslabones al rojo
  const n = Math.max(4, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 7)), mx = (x0 + x1) / 2 - (y1 - y0) * sag, my = (y0 + y1) / 2 + (x1 - x0) * sag;
  for (let k = 0; k <= n; k++) { const f = k / n, px = (1 - f) * (1 - f) * x0 + 2 * f * (1 - f) * mx + f * f * x1, py = (1 - f) * (1 - f) * y0 + 2 * f * (1 - f) * my + f * f * y1;
    ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(y1 - y0, x1 - x0) + (k % 2 ? Math.PI / 2 : 0)); ctx.strokeStyle = '#292524'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.ellipse(0, 0, 3.4, 2, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = `rgba(251,146,60,${0.75 + 0.25 * Math.sin(t * 9 + k)})`; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore(); }
}
function drawChaosSwing(s, x, y, f) {   // barrido: la espada vuela atada a la cadena dejando una estela de fuego
  const ease = 1 - (1 - Math.min(1, f * 1.6)) ** 2, a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2, cur = s.flip > 0 ? a0 + (a1 - a0) * ease : a1 - (a1 - a0) * ease, start = s.flip > 0 ? a0 : a1, R = s.range * 0.85, fade = 1 - Math.max(0, f - 0.6) / 0.4;
  ctx.save(); ctx.globalAlpha *= fade; ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { ctx.strokeStyle = ['rgba(127,29,29,.55)', 'rgba(249,115,22,.6)', 'rgba(254,240,138,.7)'][k]; ctx.lineWidth = [26, 15, 5][k]; ctx.beginPath(); ctx.arc(x, y, R, Math.min(start, cur), Math.max(start, cur)); ctx.stroke(); }
  ctx.restore();
  const hx = x + Math.cos(s.ang + (s.flip > 0 ? 0.6 : -0.6)) * 14, hy = y + Math.sin(s.ang + (s.flip > 0 ? 0.6 : -0.6)) * 14, bx = x + Math.cos(cur) * R, by = y + Math.sin(cur) * R;
  ctx.save(); ctx.globalAlpha *= fade; drawChain(hx, hy, bx - Math.cos(cur) * 12, by - Math.sin(cur) * 12, 0.12 * (s.flip || 1), game.t);
  ctx.translate(bx, by); ctx.rotate(cur + (s.flip > 0 ? 0.4 : -0.4)); ctx.scale(1, s.flip > 0 ? 1 : -1); drawChaosBlade(34, 5); ctx.restore();
}
function drawChaosSpin(z, x, y) {   // las dos espadas girando alrededor con las cadenas
  const R = z.r * 0.85, a = z.t * 9, fade = Math.min(1, (z.life - z.t) * 3);
  ctx.save(); ctx.globalAlpha *= fade; ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const o of [0, Math.PI]) for (let k = 0; k < 3; k++) { ctx.strokeStyle = ['rgba(127,29,29,.5)', 'rgba(249,115,22,.55)', 'rgba(254,240,138,.7)'][k]; ctx.lineWidth = [24, 14, 5][k]; ctx.beginPath(); ctx.arc(x, y, R, a + o - 1.6, a + o); ctx.stroke(); }
  ctx.restore();
  for (const o of [0, Math.PI]) { const bx = x + Math.cos(a + o) * R, by = y + Math.sin(a + o) * R; ctx.save(); ctx.globalAlpha *= fade; drawChain(x, y, bx, by, 0.08, game.t); ctx.translate(bx, by); ctx.rotate(a + o + Math.PI / 2); drawChaosBlade(36, 5.5); ctx.restore(); }
}
// =============================================================== Puñetazo definitivo de Deku
function drawDekuSmash(z, x, y) {
  const f = z.t / z.life, R = z.range, a = z.ang, t = game.t;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, 0, R, 0); g.addColorStop(0, `rgba(253,224,71,${0.9 * (1 - f)})`); g.addColorStop(0.4, `rgba(74,222,128,${0.7 * (1 - f)})`); g.addColorStop(1, 'rgba(34,197,94,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R * (0.4 + f * 0.6), -z.arc / 2, z.arc / 2); ctx.closePath(); ctx.fill();   // onda de viento en cono
  ctx.strokeStyle = `rgba(255,255,255,${1 - f})`; ctx.lineWidth = 3; for (let k = 0; k < 14; k++) { const aa = (k / 13 - 0.5) * z.arc, d0 = R * (0.15 + f * 0.6 + (k % 3) * 0.06); ctx.beginPath(); ctx.moveTo(Math.cos(aa) * d0, Math.sin(aa) * d0); ctx.lineTo(Math.cos(aa) * (d0 + R * 0.25), Math.sin(aa) * (d0 + R * 0.25)); ctx.stroke(); }
  for (let k = 0; k < 7; k++) { ctx.strokeStyle = k % 2 ? `rgba(74,222,128,${1 - f})` : `rgba(253,224,71,${1 - f})`; ctx.lineWidth = 3; ctx.beginPath(); let px = 0, py = (k - 3) * 6; ctx.moveTo(px, py); for (let s = 0; s < 8; s++) { px += R * 0.09; py += Math.sin(t * 60 + k * 3 + s * 2) * 18; ctx.lineTo(px, py); } ctx.stroke(); }   // rayos verdes de One For All
  for (let k = 0; k < 3; k++) { ctx.strokeStyle = [`rgba(239,68,68,${0.8 * (1 - f)})`, `rgba(250,204,21,${1 - f})`, `rgba(74,222,128,${1 - f})`][k]; ctx.lineWidth = 8 - k * 2; ctx.beginPath(); ctx.arc(0, 0, R * (0.2 + f * (0.9 - k * 0.15)), -z.arc / 2 - 0.2, z.arc / 2 + 0.2); ctx.stroke(); }
  ctx.globalCompositeOperation = 'source-over';
  const fx = Math.min(1, f * 4) * R * 0.35, sz = 26 + 40 * Math.min(1, f * 4); ctx.globalAlpha = 1 - Math.max(0, f - 0.5) * 2; drawFist(fx, 0, 0, sz, '#f0c9a0');   // el puño gigante
  ctx.restore();
}

// =============================================================== visión térmica del Predator: todo frío y azul, los enemigos brillan de calor
function drawThermal(cx, cy) {
  const k = Math.min(1, P.thermal * 2, (12 - P.thermal) * 4);
  ctx.save(); ctx.globalAlpha = 0.55 * k; ctx.fillStyle = '#0b1e5c'; ctx.globalCompositeOperation = 'multiply'; ctx.fillRect(0, 0, VW, VH);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.18 * k; ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 0, VW, VH);
  ctx.globalCompositeOperation = 'lighter';
  for (const e of enemies) { if (e.dead) continue; const x = e.x - cx, y = e.y - cy; if (x < -60 || y < -60 || x > VW + 60 || y > VH + 60) continue; const R = e.r * 1.9;
    const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(255,255,220,.95)'); g.addColorStop(0.3, 'rgba(250,204,21,.85)'); g.addColorStop(0.6, 'rgba(239,68,68,.7)'); g.addColorStop(1, 'rgba(124,58,237,0)'); ctx.globalAlpha = k; ctx.fillStyle = g; circle(x, y, R); ctx.fill(); }
  for (const q of players) { if (q.dead || q === P) continue; const x = q.x - cx, y = q.y - cy, g = ctx.createRadialGradient(x, y, 0, x, y, 30); g.addColorStop(0, 'rgba(250,204,21,.8)'); g.addColorStop(1, 'rgba(239,68,68,0)'); ctx.fillStyle = g; circle(x, y, 30); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.5 * k; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; const mx = VW / 2, my = VH / 2;   // visor del casco: anillo con cuatro muescas
  for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + game.t * 0.8; ctx.beginPath(); ctx.arc(mx, my, 30, a + 0.25, a + Math.PI / 2 - 0.25); ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx + Math.cos(a) * 24, my + Math.sin(a) * 24); ctx.lineTo(mx + Math.cos(a) * 36, my + Math.sin(a) * 36); ctx.stroke(); }
  ctx.restore();
}

// =============================================================== el arma que llevas en la mano es la que golpea
// personajes con arma cuerpo a cuerpo y el color de la estela de su arma
const HELD_W = { caballerito: '#e5e7eb', cazador: '#e5e7eb', explorador: '#bfdbfe', motosierra: '#fb923c', paladin: '#fbbf24', tirano: '#ef4444', triplet: '#fde68a', segador: '#c4b5fd',
  respiro: '#38bdf8', capitan: '#e5e7eb', taladro: '#fde047', espartano: '#7dd3fc', aventurero: '#fde047', garras: '#e5e7eb', impostor: '#e5e7eb', escudera: '#fbbf24', enten: '#fb7185',
  kai: '#f97316', jay: '#60a5fa', mercenario: '#e5e7eb', remolino: '#fb923c' };
const HELD_STY = new Set(['blade', 'sword', 'claw', 'saber', 'saw', 'spear']);
function swingCur(s) { const f = s.t / s.life, prog = Math.min(1, f * 2.2), ease = 1 - (1 - prog) * (1 - prog), a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2; return s.flip > 0 ? a0 + (a1 - a0) * ease : a1 - (a1 - a0) * ease; }
function heldSlash(Q) { if (!Q || !HELD_W[Q.c.id] || (Q.c.id === 'mercenario' && Q.mode !== 'katanas')) return null; for (const s of slashes) if (s.follow && s.o === Q && HELD_STY.has(s.style)) return s; return null; }
// cuánto gira el arma de la mano en este momento del barrido
function heldSwingRot(Q) { const s = heldSlash(Q); if (!s) return null; const f = s.t / s.life; return { rot: swingCur(s) - s.ang, sc: 1.18 + 0.12 * Math.sin(Math.min(1, f * 2.2) * Math.PI) }; }
// la estela que deja el arma (sin dibujar otra arma distinta)
function drawHeldTrail(s, x, y, f) {
  const own = s.o || P, col = s.tc || HELD_W[own.c.id] || '#fff', cur = swingCur(s), a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2, from = s.flip > 0 ? a0 : cur, to = s.flip > 0 ? cur : a1;
  const R1 = s.range * 0.9, R0 = Math.max(own.r * 1.3, s.range * 0.35), fade = Math.min(1, (1 - f) * 1.8);
  if (to - from < 0.02) return;
  ctx.save(); ctx.globalAlpha = fade;
  const g = ctx.createRadialGradient(x, y, R0, x, y, R1); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.7, col + '55'); g.addColorStop(1, col + 'cc');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R1, from, to); ctx.arc(x, y, R0, to, from, true); ctx.closePath(); ctx.fill();   // barrido del arma
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, R1, Math.max(from, to - 0.9), to); ctx.stroke();   // filo brillante
  if (f < 0.5) { const tx = x + Math.cos(cur) * R1, ty = y + Math.sin(cur) * R1; glowDot(tx, ty, 10, col, 1 - f * 2); }
  ctx.restore();
}
