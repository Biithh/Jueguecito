'use strict';
// =============================================================== animaciones de acción (habilidad, ulti y 2ª habilidad)
// Cada personaje hace un gesto al usar su habilidad o su ulti: una palmada, un martillazo, un pisotón, conjurar...
// [habilidad (clic derecho), ulti (Q), 2ª habilidad (C)]. null = sin gesto (lo hace con su arma o ya tiene su propia animación).
// Con '!' el gesto es solo visual (la habilidad ya tiene su propia preparación); sin '!', el efecto sale en el momento del golpe.
const ANIMS = {
  recluta: ['plant', null, 'throw'], escopetera: [null, 'racion', 'culata'], mago: ['toca', 'mete', 'lanzaf'], kaiju: [null, 'power', 'spin'], rockera: ['punteo', 'concierto', 'molino'],
  mono: [null, 'throw', 'throw'], sombra: [null, 'power', 'throw'], tinta: [null, null, null], centella: [null, 'spin', null], caballerito: ['castp', 'spin', 'stomp'],
  espina: ['throw', null, null], chef: ['sarten', 'sirve', 'tarta'], forjadora: [null, 'force', 'force'], titan: [null, null, 'punch'], jardinero: ['notes', 'notes', 'throw'],
  cazador: [null, 'roar', 'throw'], acechador: ['vanish', 'roar', 'lunge'], guerrero: [null, null, 'vanish'], prodigio: ['punch', null, 'punch'], boxeador: ['punch', 'power', 'punch'],
  explorador: ['spin', null, 'throw'], shinobi: ['cast', 'charge', 'charge'], tronador: [null, 'call', 'call'], armadura: [null, null, null], elastico: [null, null, null],
  motosierra: [null, 'roar', 'throw'], cadena: ['throw', null, null], escarcha: ['cast', 'power', 'cast'], hechicero: ['cast', 'cast', 'cast'], mercenario: [null, null, 'throw'],
  velocista: [null, null, 'throw'], paladin: [null, 'slam', null], tahur: [null, null, 'throw'], pilota: [null, null, null], mancha: [null, null, 'throw'],
  tirano: ['throw', 'force', 'force'], lobo: ['roar', 'power', 'lunge'], demonio: ['summon', 'power', 'throw'], topo: [null, null, 'plant'], paragon: [null, null, null],
  aracnido: [null, 'force', 'force'], psiquico: ['cast', 'power', 'cast'], embaucador: ['roar', 'power', 'lunge'], cibernetico: ['buff', 'power', 'force'], visor: [null, null, null],
  triplet: [null, 'power', null], cientifico: [null, null, null], voltio: [null, null, null], giro: [null, null, 'throw'], saltarin: [null, 'power', null],
  gloton: [null, null, null], cazadora: [null, null, null], segador: ['spin', 'power', 'throw'], anima: [null, 'power', null], infinito: ['force', 'cast', 'force'],
  respiro: [null, null, null], capitan: [null, 'power', 'throw'], verdugo: [null, null, null], huesos: ['force', 'force', 'force'], karateka: [null, 'charge', 'punch'],
  minero: [null, 'plant', null], taladro: [null, null, 'throw'], caos: ['vanish', 'power', 'call'], come: [null, 'power', null], remolino: ['throw', null, 'throw'],
  espartano: ['throw', 'roar', null], hermano: [null, 'power', null], cazaespectros: ['throw', null, 'throw'], coloso: ['stomp', 'power', null], conejo: [null, null, null],
  aventurero: [null, null, null], perrito: [null, 'power', 'slam'], gema: ['buff', 'buff', null], arrendajo: [null, 'roar', 'throw'], mapache: [null, null, null],
  omni: ['buff', 'power', null], garras: [null, 'roar', null], rayo: [null, null, null], esponja: [null, 'roar', 'roar'], verde: [null, 'clap', 'throw'],
  furia: [null, null, null], sonrisa: ['summon', 'power', null], aura: [null, 'power', null], tusk: ['force', 'force', 'force'], gyro: ['throw', 'throw', null],
  blaster: [null, 'power', null], proyector: [null, null, 'throw'], impostor: ['vanish', null, null], isaac: ['plant', null, null], thanos: ['force', 'snap', null],
  angel: [null, 'power', null], medico: ['serrucho', 'uber', 'gorda'], ingeniero: ['plant', 'plant', 'throw'], ritmo: [null, 'stomp', null], escudera: [null, 'roar', null],
  bola: [null, 'plant', null], estrella: ['throw', 'roar', 'roar'], golem: ['pisa', 'estalla', 'arranca'], mechakaiju: [null, null, null], glacial: [null, 'cast', 'throw'],
  subaru: [null, 'cast', 'force'], enten: ['buff', 'power', null], doraemon: [null, 'power', 'buff'], claude: [null, null, null], chatgpt: [null, null, null], grok: [null, null, null], gemini: [null, null, null], copilot: [null, null, null], perplexity: [null, null, null], metaai: [null, null, null], duo: ['roar', 'power', null],
  vegeta: ['force', null, null], mecamaru: [null, null, null], broly: [null, 'power', 'roar'], balatro: ['throw', 'throw', null], madeline: [null, null, null],
  miku: ['spin', 'notes', 'notes'], peacemaker: ['roar', null, null], kai: ['slash', null, 'throw'], cole: ['slam', null, 'throw'], jay: [null, null, null], zane: ['spin', null, 'throw'],
  umbrarca: [null, 'eclip', 'orden'], reybestias: [null, 'clava', 'sopla'], reyhielo: ['force', 'call', 'cast'], gunter: [null, 'power', null], lich: ['force', 'force', null], tron: [null, null, 'throw'], dio: ['throw', 'power', 'roar'], josuke: ['force', 'power', 'throw'], aang: ['force', 'power', null], frieren: ['cast', 'power', 'force'], gambito: ['force', 'power', 'throw'], piccolo: ['power!', 'cast', 'throw'], bakugo: ['force', 'power', 'throw'], mrbeast: ['throw', 'call', 'throw'], doom: ['force', 'cast', 'throw'], joker: ['power!', 'power', 'throw'], genji: [null, 'power', null], shangchi: ['throw', 'power', 'spin'],
};
// duración del gesto y segundo exacto del golpe
const KIND = { castp: [0.55, 0.22], clap: [0.85, 0.5], slam: [0.85, 0.45], stomp: [0.7, 0.36], punch: [0.45, 0.12], throw: [0.45, 0.2], slash: [0.4, 0.14], force: [0.6, 0.2], cast: [0.7, 0.3], call: [0.8, 0.4],
  charge: [0.8, 0.6], roar: [0.75, 0.15], power: [1.0, 0.32], snap: [0.95, 0.57], spin: [0.55, 0], vanish: [0.5, 0.15], buff: [0.6, 0.12], plant: [0.5, 0.25], punteo: [0.8, 0], concierto: [0.8, 0], molino: [0.5, 0.25], serrucho: [0.4, 0.14], uber: [0.8, 0], gorda: [0.6, 0], notes: [0.8, 0], lunge: [0.4, 0], summon: [0.85, 0.35], eclip: [1.05, 0.52], orden: [0.5, 0.16], culata: [0.62, 0], racion: [0.75, 0.3], toca: [0.7, 0.3], lanzaf: [0.7, 0.3], mete: [0.8, 0.4], clava: [1.0, 0.5], sopla: [0.55, 0.3], sarten: [0.62, 0.2], tarta: [0.45, 0.2], sirve: [0.5, 0.25], pisa: [0.7, 0.36], arranca: [0.62, 0.3], estalla: [1.0, 0.32] };
const SLAM_W = { paladin: 'hammer', chef: 'pan', cole: 'fist', perrito: 'fist' };
const HAND_OV = { kaiju: '#475569', topo: '#e8a79a', come: '#f97316', esponja: '#fde047', thanos: '#d4a017', forjadora: '#111827', giro: '#e8b88a', verdugo: '#4d7c0f', escarcha: '#e0f2fe', espartano: '#dcd3cb', ritmo: '#8d5524', lobo: '#465162', motosierra: '#f8fafc', remolino: '#ffffff', triplet: '#c08140', cazador: '#4d4a30' };   // la mano del guantelete
// arranca el gesto y devuelve los segundos que faltan para el golpe (0 = el efecto va ya)
function startAnim(spec) {
  if (!P || !spec) return 0;
  const vis = spec.endsWith('!'), k = vis ? spec.slice(0, -1) : spec, K = KIND[k]; if (!K) return 0;
  P.anim = { k, s: game.t, d: K[0], h: K[1] / K[0] };
  return vis ? 0 : K[1];
}
function animSpec(id, slot) { if (P && P.c && P.c.skin) { const d = SKD[P.c.skin]; return d && d.anims ? d.anims[slot] : null; } if (id === 'boxeador' && slot === 0 && P && P.curse > 0) return null; const a = ANIMS[id]; return a ? a[slot] : null; }
// usa el gesto y lanza el efecto en el momento del golpe
function withAnim(slot, fn) {
  const w = startAnim(animSpec(P.c.id, slot)); if (slot === 2) efLanzar(w);
  if (w < 0.05) { fn(); return; }
  const pr = slot === 2 ? 'prec' : slot === 0 ? 'prep' : ''; if (pr && !P.skin && AU_HAY[pr + '_' + P.c.id]) sfx(pr);   // se oye que va a salir algo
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
  const k = c.hero || c.id;   // cada aspecto tiene su mano
  if (HAND_C[k]) return HAND_C[k];
  let col = HAND_OV[k] || null; const H = HEROES[k];
  if (!col && H && typeof H.fist === 'string') col = H.fist;   // el color de la mano que se dibuja en la ficha manda
  if (!col && H && H.weapon) { const mm = /hhand\([^,]+,[^,]+,\s*([^,)]+)/.exec(H.weapon.toString()); if (mm) try { col = Function('SKIN', 'return ' + mm[1])(SKIN); } catch (e) { col = null; } }
  if (typeof col !== 'string' || col[0] !== '#') col = (H && H.fist) || fistColor(c) || '#fcd34d';
  return HAND_C[k] = col;
}
function animSuit(c) { const H = HEROES[c.hero || c.id]; return (H && H.suit) || c.body || c.color; }
function drawPalm(x, y, ang, sz, col) {   // mano abierta vista desde arriba
  if (col === '#78716d') return drawFist(x, y, ang, sz * 0.9, col);
  { const T = efHoja('fx-palma', efPiel(col), 208, 208); if (T) { const s = sz * 1.32; ctx.save(); ctx.translate(x, y); if (OPT.fx !== 'bajo') { const N = efHoja('fx-palma', '#0c0810', 208, 208), a0 = ctx.globalAlpha; ctx.save(); ctx.translate(sz * 0.14, sz * 0.28); ctx.rotate(ang); ctx.globalAlpha = a0 * 0.3; ctx.drawImage(N, -s, -s, s * 2, s * 2); ctx.restore(); ctx.rotate(ang); ctx.globalAlpha = a0 * 0.7; const e = s + Math.max(0.8, sz * 0.07); ctx.drawImage(N, -e, -e, e * 2, e * 2); ctx.globalAlpha = a0; } else ctx.rotate(ang); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(T, -s, -s, s * 2, s * 2); ctx.restore(); return; } }   // mano modelada (arte/enseres.py palma)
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
  { const M = efHoja('fx-brazo', efPiel(suit), 256, 128), B = efHoja('fx-brazo', efPiel(skin), 256, 128), N = efHoja('fx-brazo', '#0c0810', 256, 128), L = Math.hypot(x1 - x0, y1 - y0); if (M && B) {   // manga y antebrazo modelados (arte/enseres.py brazo)
    const h = w * 1.36, a0 = ctx.globalAlpha, pon = (T, f, a, b, e) => ctx.drawImage(T, 0, f * 64, 256, 64, a - e, -h / 2 - e, b - a + e * 2, h + e * 2), m = L * 0.56; ctx.save(); ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0)); if (OPT.fx !== 'bajo') { ctx.globalAlpha = a0 * 0.28; ctx.save(); ctx.translate(w * 0.1, w * 0.4); pon(N, 1, -w * 0.3, L + w * 0.2, 0); ctx.restore(); }
    ctx.globalAlpha = a0 * 0.75; pon(N, 1, L * 0.36, L + w * 0.25, 1.3); pon(N, 0, -w * 0.35, m, 1.3); ctx.globalAlpha = a0; ctx.imageSmoothingQuality = 'high'; pon(B, 1, L * 0.36, L + w * 0.25, 0); pon(M, 0, -w * 0.35, m, 0); ctx.restore(); return; } }
  ctx.lineCap = 'round'; const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = w + 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = suit; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(mx, my); ctx.stroke();
  ctx.strokeStyle = skin; ctx.lineWidth = w * 0.82; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = w * 0.25; ctx.beginPath(); ctx.moveTo(x0, y0 - w * 0.2); ctx.lineTo(x1, y1 - w * 0.2); ctx.stroke();
}
function impactBurst(x, y, R, a, col, n) {   // estallido del golpe, con lenguas y chispas (arte/efectos.py impacto)
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, a); if (!efImpacto(ctx, x - R * 0.35, y, 0, col || '#fde68a', clamp(1 - a, 0, 0.98), R * 1.5, n | 0)) { ctx.fillStyle = col || '#fff'; circle(x, y, R * 0.5); ctx.fill(); } ctx.restore();
}
function dustRing(x, y, R, a, col) {   // corro de polvo del suelo que sale rodando
  if (a <= 0) return; ctx.save(); const n = OPT.fx === 'bajo' ? 7 : 13; for (let k = 0; k < n; k++) { const aa = k * TAU / n + srnd(k, 4101) * 0.35, rr = R * (0.8 + 0.35 * srnd(k, 4102)); efBocanada(ctx, x + Math.cos(aa) * rr, y + Math.sin(aa) * rr, 11 + R * 0.13 * (0.7 + 0.6 * srnd(k, 4103)), clamp(1 - a, 0.05, 0.98), col || null, Math.min(1, a * 1.1), k); } ctx.restore();
}
function glowDot(x, y, R, col, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= a == null ? 1 : a; const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; circle(x, y, R); ctx.fill(); ctx.restore(); }
const AN_MAGO = new Set('mago hechicero doom frieren reyhielo lich segador demonio thanos subaru duo isaac'.split(' '));   // solo ellos conjuran con círculos de runas
function runeCircle(x, y, R, col, rot, a) {   // sello que se graba en el suelo mientras conjura
  if (a <= 0 || R < 4) return; const c = efRGB(col); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 * a; ctx.drawImage(cdSoft(c), x - R * 1.35, y - R * 1.35, R * 2.7, R * 2.7); ctx.restore(); ctx.save(); efMandala(ctx, x, y, R * 1.12, rot * 0.35, Math.min(1, a * 1.25), c, 'estrella', 1); ctx.restore();
}
function animRayas(x, L, w, al) {   // rayas de velocidad afiladas detrás del cuerpo
  if (al <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, al); ctx.fillStyle = '#ffffff'; for (let j = -2; j <= 2; j++) { const l = L * (0.6 + 0.5 * srnd(j + 5, 4161)), y = j * w; ctx.beginPath(); ctx.moveTo(x, y - 1.5); ctx.quadraticCurveTo(x - l * 0.4, y - 0.8, x - l, y); ctx.quadraticCurveTo(x - l * 0.4, y + 0.8, x, y + 1.5); ctx.fill(); } ctx.restore();
}
function drawHammer(len, head, col) {   // martillo apuntando a +x (el mango sale del origen)
  hrect(0, -3, len, 6, '#78350f', '#451a03', 1.2, 2);
  hrect(len - head * 0.35, -head * 0.75, head * 0.9, head * 1.5, col || '#9ca3af', '#1f2937', 2.2, 4);
  hrect(len - head * 0.3, -head * 0.75, head * 0.25, head * 1.5, '#fbbf24'); hrect(len + head * 0.25, -head * 0.6, head * 0.18, head * 1.2, 'rgba(255,255,255,.35)');
}
function drawPan(len, head) { hrect(0, -3, len, 6, '#1f2937', '#000', 1, 2); hcirc(len + head * 0.7, 0, head, '#374151', '#111827', 2.5); hcirc(len + head * 0.7, 0, head * 0.75, '#4b5563'); hcirc(len + head * 0.5, -head * 0.3, head * 0.2, 'rgba(255,255,255,.3)'); }
function musicNote(x, y, s, col, a) { ctx.save(); ctx.globalAlpha *= Math.max(0, a); if (efHoja('fx-nota', col === '#fff' ? '#f3f4fa' : col, 256, 128)) { efNota(ctx, x, y, s * 1.5, col === '#fff' ? '#f3f4fa' : col, s % 4 > 1, Math.sin(game.t * 3 + s) * 0.25); ctx.restore(); return; } ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, s * 0.55, s * 0.4, -0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + s * 0.5, y); ctx.lineTo(x + s * 0.5, y - s * 1.6); ctx.quadraticCurveTo(x + s * 1.1, y - s * 1.2, x + s * 1.0, y - s * 0.7); ctx.stroke(); ctx.restore(); }
// ---------- efectos de cada gesto: 'under' se pinta debajo del personaje y 'over' encima. Todo gira alrededor del momento del golpe (h).
function drawAnimFx(Q, x, y, layer) {
  const A = Q.anim; if (!A) return;
  const c = Q.c, p = animP(Q), h = A.h, F = animPh(p, h), a = Q.angle, r = c.r * VIS_SCALE * (Q.titan > 0 ? 2.1 : Q.lssj > 0 ? 1.4 : 1), col = c.color, skin = animSkin(c), suit = animSuit(c), t = game.t;
  const pre = F.pre, post = F.post, hit = F.hit;
  ctx.save();
  if (layer === 'under') {
    switch (A.k) {
      case 'toca': case 'lanzaf': case 'mete': if (!t3Mio(Q)) runeCircle(x, y + 4, r * (A.k === 'mete' ? 2.3 : 1.8) * easeOut(Math.min(1, p * 3)), A.k === 'toca' ? col : '#fb923c', t * 2, Math.sin(p * Math.PI)); break;   // Mago (169-piezas.js)
      case 'cast': case 'summon': if (AN_MAGO.has(c.id)) runeCircle(x, y + 4, r * (A.k === 'summon' ? 2.6 : 1.9) * easeOut(Math.min(1, p * 3)), c.id === 'hechicero' ? '#fb923c' : col, t * 2, Math.sin(p * Math.PI)); else if (c.id !== 'shinobi') { const k = Math.sin(p * Math.PI), R = r * (4.4 - 2.6 * easeOut(p)); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4 * k; ctx.drawImage(cdSoft(efRGB(col)), x - r * 3, y - r * 3, r * 6, r * 6); ctx.globalCompositeOperation = 'source-over'; efOnda(ctx, x, y + 4, R, 0.2 + p * 0.45, col, k * 0.75, true, c.id); ctx.globalAlpha = 1; } break;   // quien no es mago no dibuja runas: su poder se recoge hacia él
      case 'power': if (hit) { dustRing(x, y, r * (1.2 + post * 2.4), (1 - post) * 0.8); efOnda(ctx, x, y, r * (1.2 + easeOut(post) * 4), post * 0.95, col, (1 - post) * 0.95, true, c.id); ctx.globalAlpha = 1; } break;
      case 'stomp': case 'slam': if (hit) { const fx = A.k === 'slam' ? x + Math.cos(a) * r * 2.6 : x, fy = A.k === 'slam' ? y + Math.sin(a) * r * 2.6 : y + 6;
          efGrietaDe(P, ctx, fx, fy, r * 2.7, Math.min(1, (1 - post) * 2.6), a, Math.min(1, post * 5)); dustRing(fx, fy, r * (1 + post * 2.6), (1 - post) * 0.9); }
        else if (A.k === 'stomp') { const up = Math.sin(pre * Math.PI * 0.85); ctx.globalAlpha = 0.5 - up * 0.12; const s = r * (1.25 + up * 0.35); ctx.drawImage(cdSoft('0,0,0'), x + up * 10 - s, y + 4 + up * 16 - s, s * 2, s * 2); ctx.globalAlpha = 1; }
        break;
      case 'vanish': for (let k = 0; k < 9; k++) { const aa = k * TAU / 9 + k, rr = r * (0.6 + p * 1.6); ctx.globalAlpha = (1 - p) * 0.8; efBocanada(ctx, x + Math.cos(aa) * rr, y + Math.sin(aa) * rr, r * (0.65 + p * 0.6), p, k % 2 ? '#7d8698' : '#a3abba', (1 - p) * 0.95, k); } break;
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
      for (const s of [-1, 1]) { animArm(0, s * sh, hx + shake, s * (hy + tr), r * 0.55, suit, skin); drawPalm(hx + shake, s * (hy + tr), hit ? s * -0.1 : s * (1.3 * (1 - pre)), big, skin); }
      if (hit) { const k = post; impactBurst(r * 1.9, 0, r * (1.2 + k * 2.4), 1 - k * 1.1, '#fef9c3', 16); ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(r * 1.8, 0, r * (2 + k * 3), '#ffffff', (1 - k) * 0.8); ctx.restore();
        for (let j = 0; j < 3; j++) { const kk = k * 1.25 - j * 0.12; if (kk > 0 && kk < 1) efArco(ctx, 0, 0, r * (2 + kk * 10), kk, '#e8f0ff', (1 - kk) * 0.9, 0, 1.7); } }
      break; }
    case 'slam': {   // arma levantada por encima de la cabeza (más cerca de la cámara, más grande) → cae delante en el golpe → impacto
      const W = SLAM_W[c.id] || 'fist'; let u;
      if (!hit) { if (pre < 0.7) u = 0.3 - 1.0 * easeOut(pre / 0.7); else u = -0.7 + 1.7 * easeIn((pre - 0.7) / 0.3); } else u = 1;
      const L = r * 2.4, up = 1 - Math.min(1, Math.abs(u)), big = 1 + 0.7 * up + (u < 0 ? 0.25 : 0), tip = L * u, hy = r * 0.3;
      ctx.save(); ctx.globalAlpha *= 0.28; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(tip * 0.9 + 14 * up, hy + 22 * up, r * 0.7 * big, r * 0.45 * big, 0, 0, TAU); ctx.fill(); ctx.restore();
      if (!hit && pre > 0.75) { const V = ctx.createLinearGradient(-L * 0.6, 0, tip, 0); V.addColorStop(0, 'rgba(255,255,255,0)'); V.addColorStop(1, 'rgba(255,255,255,.4)'); ctx.fillStyle = V; ctx.beginPath(); ctx.moveTo(-L * 0.6, hy); ctx.quadraticCurveTo(tip * 0.3, hy - r * 0.5, tip, hy - r * 0.5); ctx.lineTo(tip, hy + r * 0.5); ctx.quadraticCurveTo(tip * 0.3, hy + r * 0.5, -L * 0.6, hy); ctx.fill(); }
      const dir = tip >= 0 ? 1 : -1, len = Math.max(6, Math.abs(tip));
      ctx.save(); ctx.translate(0, hy); if (dir < 0) ctx.scale(-1, 1);
      if (W === 'hammer') { if (!efMazo(ctx, 0, len, r * 1.3, big)) { hrect(0, -3.5, len, 7, '#78350f', '#451a03', 1.2, 2); ctx.save(); ctx.translate(len, 0); ctx.scale(big, big); const hd = r * 0.7; hrect(-hd * 0.45, -hd * 0.8, hd * 0.9, hd * 1.6, '#9ca3af', '#1f2937', 2.2, 4); hrect(-hd * 0.4, -hd * 0.8, hd * 0.22, hd * 1.6, '#fbbf24'); hrect(hd * 0.25, -hd * 0.65, hd * 0.15, hd * 1.3, 'rgba(255,255,255,.4)'); ctx.restore(); } drawFist(r * 0.25, 0, 0, r * 0.32, skin); }
      else if (W === 'pan') { if (!efMazo(ctx, 1, len, r * 1.3, big)) { hrect(0, -3, len * 0.75, 6, '#1f2937', '#000', 1, 2); ctx.save(); ctx.translate(len * 0.75 + r * 0.5 * big, 0); ctx.scale(big, big); hcirc(0, 0, r * 0.6, '#374151', '#111827', 2.5); hcirc(0, 0, r * 0.45, '#4b5563'); hcirc(-r * 0.15, -r * 0.2, r * 0.12, 'rgba(255,255,255,.3)'); ctx.restore(); } drawFist(r * 0.25, 0, 0, r * 0.3, skin); }
      else { animArm(0, 0, len * 0.85, 0, r * 0.55 * Math.min(big, 1.3), suit, skin); drawFist(len * 0.9, 0, 0, r * 0.6 * big, skin); }
      ctx.restore();
      if (hit) impactBurst(L + r * 0.4, hy, r * (1 + post * 1.8), 1 - post * 1.2, '#fde68a', 14);
      break; }
    case 'stomp': if (hit) { ctx.rotate(-a); efOnda(ctx, 0, 0, r * (1.2 + easeOut(post) * 4), post * 0.95, '#d8c7a6', (1 - post) * 0.8, true, 'topo'); ctx.globalAlpha = 1;
      for (let j = 0; j < 9; j++) { const aa = j * TAU / 9 + srnd(j, 4111), d = r * (1 + post * (1.8 + 1.4 * srnd(j, 4112))), z = Math.sin(post * Math.PI) * r * 0.8; efPiedra(ctx, Math.cos(aa) * d, Math.sin(aa) * d - z, (3 + 3 * srnd(j, 4113)) * (1 + z * 0.02) * Math.min(1, (1 - post) * 3), j, aa + post * 6, Math.min(1, (1 - post) * 3)); } } break;
    case 'cast': {   // manos delante; brillan al máximo justo en el golpe
      const k = hit ? 1 - post : pre;
      for (const s of [-1, 1]) { const hx = r * (0.9 + 0.4 * easeOut(Math.min(1, p * 3))), hy = s * r * 0.5; animArm(0, s * sh, hx, hy, r * 0.42, suit, skin); drawPalm(hx, hy, -s * 0.3, r * 0.45, skin); glowDot(hx + r * 0.3, hy, r * 0.9 * k, col, k); }
      if (!hit) for (let j = 0; j < 10; j++) { const aa = j * TAU / 10 + t * 4, d = r * (2.6 - pre * 2.2); const q = 4 + 5 * srnd(j, 4121); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, pre * 3); ctx.drawImage(cdSoft(efRGB(col)), r * 1.3 + Math.cos(aa) * d - q, Math.sin(aa) * d - q, q * 2, q * 2); }
      else { ctx.globalCompositeOperation = 'lighter'; efOnda(ctx, r * 1.4, 0, r * (0.5 + easeOut(post) * 2.2), post * 0.95, col, 1 - post, true); ctx.globalAlpha = 1; }
      break; }
    case 'castp': {   // solo los brazos hacia delante, sin efectos
      const k = hit ? 1 - post * 0.6 : easeOut(pre);
      for (const s of [-1, 1]) { const hx = r * (0.7 + 0.6 * k), hy = s * r * 0.45; animArm(0, s * sh, hx, hy, r * 0.42, suit, skin); drawPalm(hx, hy, -s * 0.3, r * 0.45, skin); }
      break; }
    case 'summon': {   // manos hacia el suelo y el círculo se enciende en el golpe
      for (const s of [-1, 1]) { const hx = r * 1.1, hy = s * r * 0.75; animArm(0, s * sh, hx, hy, r * 0.42, suit, skin); drawPalm(hx, hy, s * 0.5, r * 0.45, skin); }
      if (hit) { ctx.rotate(-a); for (let j = 0; j < 6; j++) { const aa = j * TAU / 6 + t, d = r * 2.4; glowDot(Math.cos(aa) * d, Math.sin(aa) * d * 0.62, r * 0.6, col, 1 - post); } }
      break; }
    case 'call': {   // brazos arriba, las manos se encienden y suelta la energía en el golpe
      const up = easeOut(Math.min(1, pre)), k = hit ? 1 - post : pre;
      for (const s of [-1, 1]) { const hx = r * 0.25, hy = s * r * (1.2 - 0.6 * up); animArm(0, s * sh, hx, hy, r * 0.42, suit, skin); drawPalm(hx, hy, 0, r * (0.4 + 0.14 * up), skin); glowDot(hx, hy, r * 0.8 * k, col, k); }
      if (hit) { ctx.rotate(-a); for (let j = 0; j < 10; j++) { const aa = j * TAU / 10, d = r * (0.6 + post * 2.2); const q = 5 + 5 * srnd(j, 4131); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - post; ctx.drawImage(cdSoft(efRGB(col)), Math.cos(aa) * d - q, Math.sin(aa) * d - post * r * 1.4 - q, q * 2, q * 2); } }
      break; }
    case 'charge': {   // manos juntas delante, la bola crece y en el golpe se suelta
      const R = r * (0.25 + 0.75 * easeOut(pre)) * (hit ? 1 - post : 1), hx = hit ? r * (1.0 + 0.5 * Math.min(1, post * 4)) : r * 1.0;
      for (const s of [-1, 1]) { animArm(0, s * sh, hx, s * r * 0.45, r * 0.42, suit, skin); drawPalm(hx, s * r * 0.45, -s * 0.9, r * 0.42, skin); }
      if (R > 1 && !efBola(ctx, hx + r * 0.5, 0, R * 0.85, col, 1, t * 2)) { glowDot(hx + r * 0.5, 0, R * 1.8, col, 0.9); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#fff'; circle(hx + r * 0.5, 0, R * 0.45); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
      if (!hit) for (let j = 0; j < 12; j++) { const aa = j * TAU / 12 + t * 3, d = r * (3 - ((t * 2.5 + j * 0.083) % 1) * 2.6); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, (3 * r - d) / r); ctx.drawImage(cdSoft(efRGB(col)), hx + r * 0.5 + Math.cos(aa) * d - 7, Math.sin(aa) * d - 7, 14, 14); }
      break; }
    case 'force': {   // un brazo estirado con la mano abierta; en el golpe sale una onda de la palma
      const ext = easeOut(Math.min(1, pre * 1.2)), hx = r * (0.8 + 0.8 * ext), hy = r * 0.35;
      animArm(0, sh, hx, hy, r * 0.45, suit, skin); drawPalm(hx, hy, 0, r * 0.48, skin);
      if (hit) { ctx.strokeStyle = col; for (let j = 0; j < 3; j++) { const kk = post * 1.4 - j * 0.2; if (kk <= 0 || kk >= 1) continue; efArco(ctx, hx, hy, r * (0.6 + kk * 2.8), kk, col, 1 - kk, 0, 1.6); } ctx.globalAlpha = 1; }
      break; }
    case 'roar': if (hit) { ctx.strokeStyle = col; ctx.lineCap = 'round';   // ondas de sonido desde el golpe
      for (let j = 0; j < 4; j++) { const kk = post * 1.6 - j * 0.22; if (kk <= 0 || kk >= 1) continue; efArco(ctx, r * 0.6, 0, r * (1 + kk * 6.4), kk, col, (1 - kk) * 0.95, 0, 1.3); } ctx.globalAlpha = 1; } break;
    case 'throw': {   // el brazo va hacia atrás y suelta justo en el golpe
      const th = hit ? 2.4 * Math.max(0, 1 - post * 4) - 0.2 * Math.min(1, post * 4) : 2.4 * easeOut(pre), L = r * 1.7;
      const hx = Math.cos(th) * L * 0.9, hy = r * 0.5 + Math.sin(th) * L * 0.55;
      animArm(0, sh, hx, hy, r * 0.45, suit, skin); drawFist(hx, hy, -th * 0.5, r * 0.42, skin);
      if (hit && post < 0.5) { ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - post * 2)})`; ctx.lineWidth = r * 0.5; ctx.beginPath(); ctx.ellipse(0, r * 0.5, L * 0.9, L * 0.55, 0, Math.max(0, th), 2.4); ctx.stroke(); }
      break; }
    case 'punch': {   // puño atrás y, en el golpe, estirado del todo
      const k = hit ? 1 - Math.max(0, post - 0.4) / 0.6 : -0.3 * pre, L = r * (0.9 + 1.4 * Math.max(0, k));
      animArm(0, r * 0.5, L, r * 0.15, r * 0.55, suit, skin); drawFist(L + r * 0.2, r * 0.15, 0, r * 0.62, skin);
      if (hit) { impactBurst(L + r * 0.9, r * 0.15, r * (0.7 + post), 1 - post * 1.3, '#fef3c7'); animRayas(-r * 0.5, r * 1.7, r * 0.38, (1 - post) * 0.8); }
      break; }
    case 'lunge': animRayas(-r * 1.0, r * 2, r * 0.42, 0.85 * Math.sin(p * Math.PI)); break;
    case 'spin': ctx.rotate(-a); for (let j = 0; j < 3; j++) efTajo(ctx, 0, 0, r * (2.5 - j * 0.45), a + p * TAU * 1.2 + j * 2.1, 2, 1, p * 0.9, col, (1 - p) * (0.95 - j * 0.2)); break;
    case 'power': {   // se encoge cogiendo fuerza y estalla justo en el golpe
      ctx.rotate(-a);
      if (!hit) for (let j = 0; j < 14; j++) { const aa = j * TAU / 14 + t * 2, d = r * (3.2 - pre * 2); const q = 5 + 5 * srnd(j, 4141); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, pre * 3); ctx.drawImage(cdSoft(efRGB(col)), Math.cos(aa) * d - q, Math.sin(aa) * d - q, q * 2, q * 2); }
      else { const k = 1 - post; ctx.globalCompositeOperation = 'lighter'; for (let j = 0; j < 12; j++) { const aa = j * TAU / 12 + srnd(j, 4142) * 0.5, L = r * (1.4 + 4 * post) * (0.6 + 0.7 * srnd(j, 4143)); ctx.globalAlpha = k * 0.7; const g = ctx.createLinearGradient(0, 0, Math.cos(aa) * L, Math.sin(aa) * L); g.addColorStop(0, '#fff'); g.addColorStop(0.3, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(aa - 0.09) * L, Math.sin(aa - 0.09) * L); ctx.lineTo(Math.cos(aa + 0.09) * L, Math.sin(aa + 0.09) * L); ctx.closePath(); ctx.fill(); }
        glowDot(0, 0, r * 2.4, col, k); }
      break; }
    case 'snap': {   // guantelete levantado, las gemas se encienden → chasquido en el golpe → destello
      const hx = r * 0.5, hy = r * 1.05, sz = r * (0.55 + 0.15 * pre);
      animArm(0, sh, hx, hy, r * 0.45, suit, skin); drawFist(hx, hy, -0.6, sz, skin);
      ctx.fillStyle = skin; ctx.strokeStyle = shadeColor(skin, -0.45); ctx.lineWidth = 1.5; const fx = hx + sz * 0.9, fy = hy - sz * (hit ? 0.1 : 0.6); ctx.beginPath(); ctx.ellipse(fx, fy, sz * 0.38, sz * 0.18, hit ? 0.2 : -0.8, 0, TAU); ctx.fill(); ctx.stroke();
      if (hit) { impactBurst(fx + 4, fy, r * (0.5 + post * 1.4), 1 - post, '#fde047', 8); ctx.rotate(-a); ctx.globalCompositeOperation = 'lighter'; efOnda(ctx, 0, 0, r * (1 + easeOut(post) * 12), post * 0.95, '#fde047', 1 - post, true); }
      else { ctx.globalCompositeOperation = 'lighter'; for (let j = 0; j < 6; j++) glowDot(hx + Math.cos(j + t * 3) * sz, hy + Math.sin(j + t * 3) * sz, r * 0.25 * pre, ['#a855f7', '#3b82f6', '#ef4444', '#f97316', '#22c55e', '#fde047'][j], pre); }
      break; }
    case 'buff': { if (Q.c.id === 'cibernetico') break; ctx.rotate(-a); const k = Math.sin(p * Math.PI); efAura(ctx, 0, 0, r * (1.5 + p * 0.6), col, k, t);
      ctx.globalCompositeOperation = 'lighter'; for (let j = 0; j < 9; j++) { const aa = j * TAU / 9 + srnd(j, 4151), d = r * (1 + 0.5 * srnd(j, 4152)), u = (p * 1.3 + srnd(j, 4153) * 0.5) % 1, q = 6 + 5 * srnd(j, 4154); ctx.globalAlpha = k * Math.sin(Math.PI * u); ctx.drawImage(cdSoft(efRGB(col)), Math.cos(aa) * d - q, Math.sin(aa) * d - u * r * 1.8 - q, q * 2, q * 2); if (Q.c.id === 'gema') { ctx.fillStyle = '#fff'; avStar(ctx, Math.cos(aa) * d, Math.sin(aa) * d - u * r * 1.8, q * 0.6, 0.2); ctx.fill(); } } break; }   // las estrellas, solo Steven
    case 'plant': { const k = hit ? 1 - post : easeOut(pre); animArm(0, sh, r * (0.8 + 0.6 * k), r * 0.4, r * 0.45, suit, skin); drawPalm(r * (0.9 + 0.7 * k), r * 0.4, 0, r * 0.42, skin); break; }
    case 'slash': {   // la sierra del Médico (con la zurda) o la katana dorada de Kai (a dos manos): brazo atrás, barrido de lado a lado y recogida
      const kai = Q.c.id === 'kai', e = hit ? 1 - (1 - Math.min(1, post * 2.3)) ** 2 : 0, th = hit ? -1.75 + 3.35 * e : -1.75 * easeOut(Math.min(1, pre * 1.3)), al = Math.min(1, (1 - post) * 5), D = r * (kai ? 0.72 : 0.95 + 0.25 * Math.sin(e * Math.PI)), hx = Math.cos(th) * D, hy = Math.sin(th) * D;
      if (hit) efTajo(ctx, 0, 0, r * (kai ? 4.4 : 4.1), th, Math.max(0.15, 3.35 * e * (1 - post * 0.5)), 1, Math.min(0.95, post * 1.1), kai ? '#ff8a2a' : '#dbe9f6', 0.9 * (1 - post));
      if (kai && artGet('fx-filos')) { const t0 = game.t; for (let k = 0; k < (OPT.fx === 'bajo' ? 2 : 4); k++) { const d = r * (1.9 + k * 0.6); ctx.globalAlpha = 1; efLengua(ctx, k % 3 ? 'fuego' : 'oro', Math.cos(th) * d, Math.sin(th) * d, r * (1.35 - k * 0.1), th - 1.95, t0 + k * 0.31, al * 0.9, k % 2); } }
      if (!efFilo(ctx, kai ? 1 : 0, hx, hy, r * (kai ? 5.6 : 5.4), th, al)) { ctx.save(); ctx.rotate(th); hrect(r * 0.7, -3, r * 1.7, 6, '#e5e7eb', '#374151', 1.2, 2); ctx.restore(); }
      ctx.globalAlpha = 1; if (kai) animArm(0, sh, hx + Math.cos(th) * r * 0.25, hy + Math.sin(th) * r * 0.25, r * 0.42, suit, suit); animArm(0, -sh, hx, hy, r * 0.44, suit, suit); for (const q of kai ? [0, 0.42] : [0.05]) drawFist(hx + Math.cos(th) * r * q, hy + Math.sin(th) * r * q, th, r * (kai ? 0.36 : 0.3), kai ? '#8a1015' : '#1b2230');
      break; }
    case 'notes': ctx.rotate(-a); for (let j = 0; j < 7; j++) { const ph = (p * 1.4 + j * 0.15) % 1, aa = j * 0.9 - 1.2; musicNote(Math.cos(aa) * r * (1.2 + ph * 2), -r * 0.6 - ph * r * 2.5 + Math.sin(aa) * r, 6 + (j % 3) * 2, j % 2 ? col : '#fff', Math.sin(ph * Math.PI)); } break;
  }
  ctx.restore();
}

// =============================================================== manos que sostienen el rayo hasta que acaba
const BEAM_HANDS = { guerrero: 'kame', vegeta: 'flash' };
function drawBeamHands(Q, x, y) {
  const kind = BEAM_HANDS[Q.c.id]; if (!kind) return;
  const c = Q.c, r = c.r * VIS_SCALE * (Q.lssj > 0 ? 1.4 : 1), skin = animSkin(c), suit = animSuit(c), t = game.t, sh = r * 0.85, col = c.color;
  const W = Q.windup && Q.windup.kind === 'sphere' ? Q.windup : null, B = Q.breath, K = Q.kiCharge;
  if (!W && !B && !K) return;
  ctx.save(); ctx.translate(x, y);
  if (W) {   // Genkidama: los dos brazos arriba sujetando la esfera
    ctx.rotate(Q.angle); for (const s of [-1, 1]) { animArm(0, s * sh, r * 0.2, s * r * 0.55, r * 0.42, suit, skin); drawPalm(r * 0.2, s * r * 0.55, 0, r * 0.5, skin); }
    ctx.restore(); return;
  }
  const charging = K || (B && B.phase === 'charge'), ang = B ? B.ang : Q.angle; ctx.rotate(ang);
  if (charging) {
    if (kind === 'kame') {   // manos juntas a un lado de la cadera con la bola creciendo
      const k = K ? Math.min(1, K.t / 3) : 1 - B.t / B.total, hx = r * 0.62, hy = r * 1.02;   // el brazo contrario pasa por delante de la cara, no por encima del pelo
      for (const s of [-1, 1]) { const ex = s < 0 ? r * 1.75 : -r * 0.1, ey = s < 0 ? -r * 0.75 : r * 1.35, tx = hx + r * 0.1; ctx.lineCap = 'round'; for (const [w, col, q] of [[r * 0.46, 'rgba(0,0,0,.55)', 1], [r * 0.34, skin, 1], [r * 0.38, suit, 0.45]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let j = 0; j <= 8; j++) { const u = q * j / 8, v = 1 - u; ctx.lineTo(v * v * r * 0.1 + 2 * u * v * ex + u * u * tx, v * v * s * sh + 2 * u * v * ey + u * u * hy); } ctx.stroke(); } ctx.lineCap = 'butt'; }
      drawPalm(hx - r * 0.18, hy, Math.PI * 0.5, r * 0.45, skin); drawPalm(hx + r * 0.18, hy, -Math.PI * 0.5, r * 0.45, skin);
      glowDot(hx, hy, r * (0.5 + k * 0.9), '#38bdf8', 0.95); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#e0f2fe'; circle(hx, hy, r * (0.15 + k * 0.3)); ctx.fill();
    } else {   // Final Flash: brazos abiertos cargando y se juntan delante
      const k = B ? 1 - B.t / B.total : 0.5;
      for (const s of [-1, 1]) { const hx = r * (0.2 + 1.1 * k), hy = s * r * (2.0 - 1.75 * k); animArm(0, s * sh, hx, hy, r * 0.45, suit, skin); drawPalm(hx, hy, 0, r * 0.48, skin); glowDot(hx + r * 0.2, hy, r * (0.6 + k * 0.6), B && B.pal === 'purple' ? '#c084fc' : B && B.pal === 'blue' ? '#38bdf8' : '#fde047', 0.9); }
    }
  } else {   // disparando: brazos estirados y palmas hacia delante hasta que acaba el rayo
    const hx = r * 1.45, sp = kind === 'kame' ? r * 0.2 : r * 0.28;
    for (const s of [-1, 1]) { animArm(0, s * sh, hx, s * sp, r * 0.45, suit, skin); drawPalm(hx, s * sp, s * 0.15, r * 0.5, skin); }
    glowDot(hx + r * 0.5, 0, r * (1.2 + 0.15 * Math.sin(t * 40)), kind === 'kame' ? '#38bdf8' : B && B.pal === 'purple' ? '#c084fc' : B && B.pal === 'blue' ? '#38bdf8' : '#fde047', 0.9);
  }
  ctx.restore();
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
function drawChaosBlade(L, w) {   // hoja ancha y ganchuda con runas al rojo, apuntando a +x desde el mango
  const g = ctx, low = OPT.fx === 'bajo'; g.lineJoin = 'round';
  g.fillStyle = '#17100c'; g.beginPath(); g.moveTo(-w * 2.9, -w * 0.55); g.lineTo(w * 0.2, -w * 0.62); g.lineTo(w * 0.2, w * 0.62); g.lineTo(-w * 2.9, w * 0.55); g.fill(); g.fillStyle = '#6b3f1f'; g.fillRect(-w * 2.6, -w * 0.32, w * 2.6, w * 0.64); g.fillStyle = '#e0a052'; for (let k = 0; k < 4; k++) g.fillRect(-w * (2.35 - k * 0.6), -w * 0.32, w * 0.2, w * 0.64);   // empuñadura con tiras de cuero
  const T = new Path2D(); T.moveTo(0, -w * 0.95); T.quadraticCurveTo(L * 0.2, -w * 0.75, L * 0.36, -w * 1.25); T.quadraticCurveTo(L * 0.62, -w * 2.15, L, -w * 1.05); T.quadraticCurveTo(L * 0.86, -w * 0.7, L * 0.78, -w * 0.05); T.lineTo(L * 0.74, w * 0.95); T.quadraticCurveTo(L * 0.62, w * 0.35, L * 0.46, w * 0.5); T.lineTo(L * 0.38, w * 1.25); T.quadraticCurveTo(L * 0.26, w * 0.6, 0, w * 0.85); T.closePath();
  g.strokeStyle = '#17100c'; g.lineWidth = Math.max(2, w * 0.42); g.stroke(T); const G = g.createLinearGradient(0, -w * 1.9, 0, w * 1.1); G.addColorStop(0, '#fff3d6'); G.addColorStop(0.2, '#d9d2ca'); G.addColorStop(0.45, '#8f8781'); G.addColorStop(1, '#4b423d'); g.fillStyle = G; g.fill(T);
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const al = g.globalAlpha; for (const [q, c, a] of low ? [[1, '#ffb45a', 0.9]] : [[3.2, '#ff5a10', 0.3], [1, '#ffc46e', 0.95]]) { g.globalAlpha = al * a; g.strokeStyle = c; g.lineWidth = w * 0.17 * q; g.beginPath(); g.moveTo(L * 0.1, 0); g.lineTo(L * 0.2, -w * 0.4); g.lineTo(L * 0.28, w * 0.2); g.lineTo(L * 0.38, -w * 0.62); g.lineTo(L * 0.46, -w * 0.05); g.lineTo(L * 0.58, -w * 0.95); g.lineTo(L * 0.68, -w * 0.5); g.stroke(); } g.restore();
}
function drawChain(x0, y0, x1, y1, sag, t) {   // cadena de eslabones al rojo: siguen la curva, uno de plano y otro de canto, y se encienden hacia la hoja
  const n = Math.max(4, Math.floor(Math.hypot(x1 - x0, y1 - y0) * (1 + sag * sag) / 6.4)), mx = (x0 + x1) / 2 - (y1 - y0) * sag, my = (y0 + y1) / 2 + (x1 - x0) * sag, al = ctx.globalAlpha;
  for (let k = 0; k <= n; k++) { const f = k / n, px = (1 - f) * (1 - f) * x0 + 2 * f * (1 - f) * mx + f * f * x1, py = (1 - f) * (1 - f) * y0 + 2 * f * (1 - f) * my + f * f * y1, an = Math.atan2((1 - f) * (my - y0) + f * (y1 - my), (1 - f) * (mx - x0) + f * (x1 - mx)), pl = k % 2 ? 1 : 2.5;
    ctx.save(); ctx.translate(px, py); ctx.rotate(an); ctx.strokeStyle = '#1b110c'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.ellipse(0, 0, 4.1, pl, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = k % 2 ? '#a8693a' : '#c98a52'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.globalAlpha = al * f * (0.65 + 0.35 * Math.sin(t * 9 + k)); ctx.strokeStyle = '#ffb04a'; ctx.stroke(); ctx.restore(); }
}
function chaosCola(x, y, R, a, barre, dir, al) {   // estela de la hoja: media luna de fuego con lenguas que se quedan atrás
  const g = ctx, low = OPT.fx === 'bajo'; g.save(); g.translate(x, y); if (dir < 0) { g.scale(1, -1); a = -a; }
  for (const [r, w, b, c, o] of low ? [[1, 13, 1, '#f97316', 0.9]] : [[1.02, 17, 1, '#c2330a', 0.75], [0.99, 10, 0.8, '#ff8a1f', 0.95], [0.97, 4, 0.55, '#fff0bd', 1]]) alCola(g, 0, 0, R * r, a, barre * b, w, c, al * o);
  if (!low) for (let i = 0; i < 6; i++) { const u = (i + 0.4) / 6, q = a - barre * u; efLengua(g, i % 3 ? 'fuego' : 'oro', Math.cos(q) * R, Math.sin(q) * R, 30 * (1 - 0.55 * u), q - Math.PI / 2 - 0.35, game.t * 1.3 + i * 0.37, al * (1 - u * 0.75), i & 1); }
  g.restore();
}
function drawChaosSwing(s, x, y, f) {   // barrido: la espada vuela atada a la cadena dejando una estela de fuego
  const ease = 1 - (1 - Math.min(1, f * 1.6)) ** 2, a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2, cur = s.flip > 0 ? a0 + (a1 - a0) * ease : a1 - (a1 - a0) * ease, start = s.flip > 0 ? a0 : a1, R = s.range * 0.85, fade = 1 - Math.max(0, f - 0.6) / 0.4, dir = s.flip > 0 ? 1 : -1;
  if (Math.abs(cur - start) > 0.06) chaosCola(x, y, R, cur, Math.abs(cur - start), dir, fade);
  const hx = x + Math.cos(s.ang + dir * 0.6) * 14, hy = y + Math.sin(s.ang + dir * 0.6) * 14, bx = x + Math.cos(cur) * R, by = y + Math.sin(cur) * R;
  ctx.save(); ctx.globalAlpha *= fade; drawChain(hx, hy, bx - Math.cos(cur) * 12, by - Math.sin(cur) * 12, 0.2 * dir, game.t);
  ctx.translate(bx, by); ctx.rotate(cur + 0.4 * dir); ctx.scale(1, dir); drawChaosBlade(40, 6.5); ctx.restore();
}
function drawChaosSpin(z, x, y) {   // las dos espadas girando alrededor: la cadena se comba por la velocidad y la hoja va por delante
  const na = rkBack(Math.min(1, z.t / 0.22)), R = z.r * 0.85 * na, a = z.t * 9, fade = Math.min(1, (z.life - z.t) * 3);
  for (const o of [0, Math.PI]) chaosCola(x, y, R, a + o, Math.min(2.3, z.t * 9), 1, fade);
  for (const o of [0, Math.PI]) { const q = a + o, bx = x + Math.cos(q) * R, by = y + Math.sin(q) * R, e = q + 0.85; ctx.save(); ctx.globalAlpha *= fade; drawChain(x + Math.cos(q - 0.7) * 16, y + Math.sin(q - 0.7) * 16, bx - Math.cos(e) * 24, by - Math.sin(e) * 24, 0.2, game.t); ctx.translate(bx, by); ctx.rotate(e); ctx.scale(1, -1); drawChaosBlade(56, 9); ctx.restore(); }
}
// =============================================================== Puñetazo definitivo de Deku
function drawDekuSmash(z, x, y) {   // el puño de luz abre camino, la onda barre el suelo y los rayos del One For All corren por dentro
  const f = z.t / z.life, R = z.range, a = z.ang, al = Math.min(1, (1 - f) * 2), e = 1 - (1 - f) ** 3, n = Math.floor(game.t * 18), low = OPT.fx === 'bajo'; ctx.save();
  efCanonazo(ctx, x, y, a, R, z.arc, f, '#2fdc84', '#e9fff2'); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < (low ? 3 : 6); k++) { const b = a + (srnd(k + (n >> 1), 5431) - 0.5) * z.arc * 0.85, d = R * (0.35 + 0.6 * e) * (0.7 + 0.3 * srnd(k, 5432)); ctx.globalAlpha = al * 0.95; efRayito(ctx, x + Math.cos(b) * 24, y + Math.sin(b) * 24, x + Math.cos(b) * d, y + Math.sin(b) * d, k % 3 === 2 ? '255,236,120' : '120,255,196', game.t + k * 3); }
  ctx.globalCompositeOperation = 'source-over'; const d = 26 + Math.min(1, f * 3.2) * R * 0.36, sz = P.r * (1.6 + 1.7 * Math.min(1, f * 4)), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, q = sz * 2.6; ctx.globalAlpha = 1 - Math.max(0, f - 0.45) / 0.55; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(cdSoft('90,255,180'), X - q, Y - q, q * 2, q * 2); ctx.restore(); drawFist(X, Y, a, sz, '#f0c9a0');
  ctx.restore();
}

// =============================================================== visión térmica del Predator: todo frío y azul, los enemigos brillan de calor
function drawThermal(cx, cy) {
  const k = Math.min(1, P.thermal * 2, (12 - P.thermal) * 4);
  ctx.save(); ctx.globalAlpha = 0.55 * k; ctx.fillStyle = '#0b1e5c'; ctx.globalCompositeOperation = 'multiply'; ctx.fillRect(0, 0, VW, VH);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.18 * k; ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 0, VW, VH);
  // cada enemigo, por su calor: aureola y su propia silueta (136-mobs.js); los que no tienen modelo, mancha de calor
  for (const e of enemies) { if (e.dead) continue; const x = e.x - cx, y = e.y - cy; if (x < -60 || y < -60 || x > VW + 60 || y > VH + 60) continue; const R = e.r * 2.1; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (0.55 + 0.1 * Math.sin(game.t * 5 + e.r)) * k; ctx.drawImage(cdSoft('236,52,96'), x - R, y - R, R * 2, R * 2); ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = k; foVeCalor = 1; const ok = !e.boss && foeDraw(e, x, y, e._fa === undefined ? Math.atan2(P.y - e.y, P.x - e.x) : e._fa); foVeCalor = 0; if (!ok) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.75 * k; ctx.drawImage(cdSoft('255,120,30'), x - R * 0.8, y - R * 0.8, R * 1.6, R * 1.6); ctx.globalAlpha = 0.6 * k; ctx.drawImage(cdSoft('255,240,170'), x - R * 0.4, y - R * 0.4, R * 0.8, R * 0.8); ctx.globalCompositeOperation = 'source-over'; } }
  ctx.globalCompositeOperation = 'lighter'; for (const q of players) { if (q.dead) continue; const x = q.x - cx, y = q.y - cy, R = q === P ? 46 : 34; ctx.globalAlpha = (q === P ? 0.5 : 0.8) * k; ctx.drawImage(cdSoft(q === P ? '70,190,255' : '250,204,21'), x - R, y - R, R * 2, R * 2); if (q === P) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.62 * k; drawAvatar(q.c, x, y, q.angle, { t: game.t, noShadow: true }); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 * k; ctx.drawImage(cdSoft('90,200,255'), x - 30, y - 30, 60, 60); } }
  ctx.globalCompositeOperation = 'source-over';
  if (OPT.fx !== 'bajo') { ctx.globalAlpha = 0.07 * k; ctx.fillStyle = '#9fc4ff'; const o = (game.t * 24) % 6; for (let y = o - 6; y < VH; y += 6) ctx.fillRect(0, y, VW, 1.5); ctx.globalAlpha = 0.16 * k; const b = (game.t * 170) % (VH + 160) - 160; ctx.drawImage(cdSoft('90,150,255'), -VW * 0.5, b, VW * 2, 160); }   // barrido del visor
  ctx.globalAlpha = 1; if (P === me) ytFija(P, P.x - cx, P.y - cy);
  ctx.restore();
}

// =============================================================== el arma que llevas en la mano es la que golpea
// personajes con arma cuerpo a cuerpo y el color de la estela de su arma
const HELD_W = { caballerito: '#e5e7eb', cazador: '#e5e7eb', explorador: '#bfdbfe', motosierra: '#fb923c', paladin: '#fbbf24', tirano: '#ef4444', triplet: '#fde68a', segador: '#c4b5fd',
  respiro: '#38bdf8', capitan: '#e5e7eb', taladro: '#fde047', espartano: '#7dd3fc', aventurero: '#fde047', garras: '#e5e7eb', impostor: '#e5e7eb', escudera: '#fbbf24', enten: '#fb7185',
  kai: '#f97316', jay: '#60a5fa', mercenario: '#e5e7eb', remolino: '#fb923c' };
const HELD_GIRO = { caballerito: 0.6, triplet: 0.55, paladin: -0.9 };   // lo que su ficha ya gira el arma por su cuenta: se descuenta para que siga a la estela
const HELD_STY = new Set(['blade', 'sword', 'claw', 'saber', 'saw', 'spear']);
function swingCur(s) { const f = s.t / s.life, prog = Math.min(1, f * 2.2), ease = 1 - (1 - prog) * (1 - prog), a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2; return s.flip > 0 ? a0 + (a1 - a0) * ease : a1 - (a1 - a0) * ease; }
function heldSlash(Q) { if (!Q || !HELD_W[Q.c.id] || (Q.c.id === 'mercenario' && Q.mode !== 'katanas')) return null; for (const s of slashes) if (s.follow && s.o === Q && HELD_STY.has(s.style)) return s; return null; }
// cuánto gira el arma de la mano en este momento del barrido
function heldSwingRot(Q) {   // av: el brazo se estira con el tajo. Al acabar, el arma se recoge hasta su postura; si llega otro golpe antes, sale de donde estuviera
  const s = heldSlash(Q), giro = (HELD_GIRO[Q.c.id] || 0) * (Q.swing || 1), t = game.t;
  if (s) { const f = s.t / s.life; if (Q._hs !== s) { Q._hs = s; Q._h0 = Q._hr !== undefined && t - Q._ht < 0.3 ? Q._hr : null; }
    const q = Math.min(1, f * 5), fin = swingCur(s) - s.ang - giro, rot = Q._h0 === null ? fin : Q._h0 + (fin - Q._h0) * q; Q._hr = rot; Q._ht = t;
    return { rot, no: alGrande(Q, s), sc: 1.18 + 0.16 * Math.sin(Math.min(1, f * 1.3) * Math.PI), av: Math.min(15, s.range * 0.14) * Math.sin(Math.min(1, 0.28 + f * 0.72) * Math.PI) }; }
  if (Q._ht === undefined || t < Q._ht || t - Q._ht > 0.3 || !HELD_W[Q.c.id]) { Q._hr = undefined; return null; }
  if (Q._hu !== Q._hs) { Q._hu = Q._hs; Q._hf = Q._hr; Q._h1 = Q._ht; }   // recogida: aguanta un instante al final del tajo y vuelve con suavidad
  const u = clamp((t - Q._h1 - 0.03) / 0.21, 0, 1), k = 1 - u * u * (3 - 2 * u); if (k <= 0) { Q._hr = undefined; Q._ht = undefined; return null; }
  return Q._hr = Q._hf * k, { rot: Q._hr, no: false, sc: 1 + 0.18 * k, av: 0 };
}
// la estela que deja el arma (sin dibujar otra arma distinta)
function drawHeldTrail(s, x, y, f) {
  const own = s.o || P, col = s.tc || HELD_W[own.c.id] || '#fff', cur = swingCur(s), a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2, from = s.flip > 0 ? a0 : cur, to = s.flip > 0 ? cur : a1;
  const R1 = s.range * 0.9, R0 = Math.max(own.r * 1.3, s.range * 0.35), fade = Math.min(1, (1 - f) * 1.8);
  if (to - from < 0.02) return;
  if (alGrande(own, s)) { alGiro(ctx, own, x, y, R1 * 1.04, cur, to - from, s.flip > 0 ? 1 : -1, f, own.c.id === 'segador' ? '#9a6bff' : '#6fb4ff', fade); return; }   // 162-alardes.js
  if (efTajo(ctx, x, y, R1 * 1.04, cur, to - from, s.flip > 0 ? 1 : -1, f, col === '#fff' || col === '#ffffff' ? '#a9cdf0' : col === '#e5e7eb' ? '#9dbbe0' : col, fade * 0.8)) { alHilos(ctx, x, y, R0, R1, cur, to - from, s.flip > 0 ? 1 : -1, f, col === '#fff' || col === '#ffffff' ? '#a9cdf0' : col === '#e5e7eb' ? '#9dbbe0' : col, fade); if (f < 0.5) glowDot(x + Math.cos(cur) * R1, y + Math.sin(cur) * R1, 10, col, 1 - f * 2); return; }
  ctx.save(); ctx.globalAlpha = fade;
  const g = ctx.createRadialGradient(x, y, R0, x, y, R1); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.7, col + '55'); g.addColorStop(1, col + 'cc');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R1, from, to); ctx.arc(x, y, R0, to, from, true); ctx.closePath(); ctx.fill();   // barrido del arma
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, R1, Math.max(from, to - 0.9), to); ctx.stroke();   // filo brillante
  if (f < 0.5) { const tx = x + Math.cos(cur) * R1, ty = y + Math.sin(cur) * R1; glowDot(tx, ty, 10, col, 1 - f * 2); }
  ctx.restore();
}
