'use strict';
// =============================================================== personajes que se hablan: bocadillos cortos (solo texto)
// Los textos están en charlas-textos.js. Decide el anfitrión; al invitado le llega la última frase en la instantánea (`hb`).
//   · al aterrizar · la primera vez que se encuentran dos que se conocen · al caer un jefe · cuando rescatas a un aliado
// Charlas.di(quien, texto): quien = jugador o aliado rescatado (al.res)
const Charlas = (() => {
  const { min, max, sin, cos, PI, hypot, ceil } = Math, sat = v => max(0, min(1, v));
  const UNO = new Map(), DOS = new Map(), CONOCE = new Map();
  for (const l of CHARLA_UNO.trim().split('\n')) { const [id, a, b] = l.split('|'); UNO.set(id, [a, b].map(s => (s || '').split(' / '))); }
  for (const l of CHARLA_DOS.trim().split('\n')) { const [k, ...f] = l.split('|'), [a, b] = k.trim().split(' '); DOS.set(a + ' ' + b, { a, b, f }); }
  // cómo es el bocadillo de cada uno: g = a gritos (de picos), r = máquina (esquinas cortadas), s = sombra (oscuro)
  const FORMA = {}; const pon = (f, ids) => ids.split(' ').forEach(i => FORMA[i] = f);
  pon('g', 'kaiju kong ghidorah verde broly bakugo prodigio zenitsu inosuke elastico lfg5 hermano taladro allmight papyrus acechador golem capitan rengoku power bowser vkratosgr paladin charizard eva01 junkrat escanor triplet');
  pon('r', 'mechakaiju vmechaghi coloso claude chatgpt grok gemini copilot perplexity metaai siri alexa deepseek tron mecamaru ultron vision terminator vt1000 optimus walle eva yorha cazadora voltio vmegax zero genos cyborg zane chell bola wswm wshb vmark1');
  pon('s', 'sombra vbatmanrie tirano maul lich segador thanos darkseid ghostrider spawn venom vcarnage vsimbionte demonio ghostface vspringtrap freddy raven sonrisa itachi madara vmadara6 pain sefirot atlas_2 anubis aku vherobrine moonknight ganondorf akuma vvasto doom vdoomdios vblack');
  const clave = Q => Q.c.skin || Q.c.id, base = Q => Q.c.de || Q.c.id;
  const linea = (Q, n) => { const L = UNO.get(clave(Q)) || UNO.get(Q.c.id) || UNO.get(base(Q)); const o = L && L[n]; return o && o[0] ? o[Math.random() * o.length | 0] : ''; };
  const forma = Q => FORMA[clave(Q)] || FORMA[base(Q)] || '';
  const amigos = () => allies.filter(al => al.res && !al.dead);
  const apagado = () => OPT.habla === false || OPT.habla === 'no';

  // ------------------------------------------------------------------ quién habla y cuándo
  let G = null;   // guion de esta partida: { game, cola: [{en, q, s}], hechos: Set, jefe, ini }
  const B = [];   // bocadillos en pantalla: { q, w, id, s, t, L, lin, an }
  const dura = s => 1.5 + min(2.6, s.length * .048);
  const quien = (w, id) => w < 90 ? players[w] : amigos().find(al => al.c.id === id);
  function saca(w, id, s) {
    const q = quien(w, id); if (!q || apagado()) return; for (let i = B.length; i--;) if (B[i].w === w && B[i].id === id) B.splice(i, 1);
    B.push({ w, id, q, s, t: 0, L: dura(s), lin: null, f: forma(q), c: q.c.color || '#fff' }); if (B.length > 3) B.shift();
  }
  function di(q, s) { if (!s || !q) return; const w = q.res ? 90 : max(0, players.indexOf(q)), id = q.res ? q.c.id : ''; game.hb = [((game.hb && game.hb[0]) | 0) + 1, w, id, s]; game.hbT = game.t; saca(w, id, s); }
  const cola = (en, q, s) => { if (s) G.cola.push({ en, q, s }); };
  function encuentro(a, b) {   // la primera vez que se ven; devuelve cuánto dura la charla
    const A = base(a), C = base(b); let d = DOS.get(A + ' ' + C), x = a, y = b; if (!d) { d = DOS.get(C + ' ' + A); x = b; y = a; } if (!d) return 0;
    const k = d.a + ' ' + d.b; if (G.hechos.has(k)) return 0; G.hechos.add(k); let t = 0; d.f.forEach((s, i) => { cola(t, i % 2 ? y : x, s); t += dura(s) * .74 + .15; }); return t;
  }
  function paso(dt) {   // solo el anfitrión
    if (!game || game.lobby || game.mode === 'hielo') return; if (!G || G.game !== game) { G = { game, cola: [], hechos: new Set(), ini: 0, jefe: 0, mira: 0, libre: 0, vistos: new Set() }; B.length = 0; }
    if (game.cj || players.some(q => q.cae > 0 || q.vi || q.baja)) return;
    G.libre = max(0, G.libre - dt);
    if (G.ini < 1.1) { if (!(game.banner > .2)) G.ini += dt; if (G.ini >= 1.1) empieza(); }
    if (G.jefe > 0) { G.jefe -= dt; if (G.jefe <= 0) { const L = players.filter(q => !q.dead).concat(amigos()).filter(q => linea(q, 1)); if (L.length) { const q = L[Math.random() * L.length | 0]; G.cola.length = 0; cola(0, q, linea(q, 1)); G.libre = 3; } } }
    if ((G.mira -= dt) <= 0) { G.mira = .4; if (G.ini >= 1.1 && !G.cola.length && !G.libre && game.phase !== 'boss') mira(); }
    for (const l of G.cola) l.en -= dt; const i = G.cola.findIndex(l => l.en <= 0); if (i >= 0) { const l = G.cola.splice(i, 1)[0]; if (!l.q.dead) di(l.q, l.s); else G.cola.length = 0; }
  }
  function empieza() {
    const L = players.filter(q => !q.dead); if (game.mode === 'lab' && !L.length) return;
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (encuentro(L[i], L[j])) { G.libre = 4; return; }
    let t = 0; L.slice(0, 2).forEach(q => { const s = linea(q, 0); cola(t, q, s); t += s ? dura(s) * .8 : 0; }); G.libre = t + 1.5;
  }
  function mira() {
    const T = players.filter(q => !q.dead), A = amigos();
    for (const al of A) if (!G.vistos.has(al)) { G.vistos.add(al); for (const q of T) { const t = encuentro(al, q); if (t) { G.libre = t + 2; return; } } const s = linea(al, 0); if (s) { cola(.2, al, s); G.libre = 4; return; } }
    const L = T.concat(A); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (hypot(L[i].x - L[j].x, L[i].y - L[j].y) < 300) { const t = encuentro(L[i], L[j]); if (t) { G.libre = t + 2; return; } }
  }
  const jefe = () => { if (G && G.game === game) G.jefe = .9; };   // ha caído un jefe (jefes.js): habla alguien cuando acaba la escena

  // ------------------------------------------------------------------ dibujo
  const PX = 12, LH = 15, ANCHO = 168, FU = `700 ${PX}px "Segoe UI", system-ui, sans-serif`;
  function parte(b) {   // reparte el texto en líneas parecidas entre sí
    ctx.save(); ctx.font = FU; const pal = b.s.split(' '), W = s => ctx.measureText(s).width, total = W(b.s), n = max(1, ceil(total / ANCHO)), obj = n > 1 ? min(ANCHO, total / n + 26) : 1e4, L = []; let l = '';
    for (const p of pal) { const q = l ? l + ' ' + p : p; if (W(q) > obj && l) { L.push(l); l = p; } else l = q; } if (l) L.push(l); b.lin = L; b.an = max(34, ...L.map(W)); ctx.restore();
  }
  function contorno(b, w, h, px, abajo) {   // caja centrada en 0,0 con el pico hacia (px, ±)
    const g = ctx, f = b.f, x = w / 2, y = h / 2, s = abajo ? -1 : 1, p = max(-x + 16, min(x - 16, px)), punta = () => { g.lineTo(p + 7 * s, y * s); g.lineTo(px * .9, (y + 13) * s); g.lineTo(p - 7 * s, y * s); };
    g.beginPath();
    if (f === 'g') {   // a gritos: borde de picos
      const n = 2 * Math.round((w + h) / 15), R = i => { const a = i / n * PI * 2, c = cos(a), q = sin(a), k = (i % 2 ? 1 : 1.17 + .05 * sin(i * 7.3)); const e = 3.2, m = Math.pow(Math.pow(Math.abs(c), e) + Math.pow(Math.abs(q), e), -1 / e); return [c * m * (x + 1) * (1 + (k - 1) * 34 / max(34, x)), q * m * (y + 1) * k]; };
      const L = []; let ya = false; for (let i = 0; i < n; i++) { const [a, c] = R(i), lado = c * s > y * .5; if (lado && !ya && (a - p) * s < 9) { ya = true; L.push([p + 8 * s, (y + 1) * s], [px * .9, (y + 15) * s], [p - 8 * s, (y + 1) * s]); } if (lado && Math.abs(a - p) < 12) continue; L.push([a, c]); }   // el pico forma parte del borde
      L.forEach(([a, c], i) => i ? g.lineTo(a, c) : g.moveTo(a, c)); g.closePath(); return;
    }
    const r = f === 'r' ? 7 : min(12, y); const C = (ax, ay, bx, by) => f === 'r' ? g.lineTo(bx, by) : g.quadraticCurveTo(ax, ay, bx, by);
    g.moveTo(-x + r, -y); if (abajo) punta(); g.lineTo(x - r, -y); C(x, -y, x, -y + r); g.lineTo(x, y - r); C(x, y, x - r, y); if (!abajo) punta(); g.lineTo(-x + r, y); C(-x, y, -x, y - r); g.lineTo(-x, -y + r); C(-x, -y, -x + r, -y);
    g.closePath();
  }
  const TEMA = { '': ['#fffdf4', '#1a1626', '#1a1626'], g: ['#fff6d6', '#1a1626', '#1a1626'], r: ['#10202e', '#d6f3ff', '#0a1018'], s: ['#1b1524', '#f1e8ff', '#08060c'] };
  function pinta(cx, cy, dt) {
    if (!B.length || !game || game.lobby) return; const g = ctx, ocup = [];
    for (let i = B.length; i--;) { const b = B[i]; b.t += dt; if (b.t > b.L || !b.q || b.q.dead) { B.splice(i, 1); continue; } }
    if (game.cj) return;
    for (const b of B) {
      if (b.w >= 90 && allies.indexOf(b.q) < 0) b.q = quien(b.w, b.id) || b.q; if (!b.lin) parte(b); const q = b.q, t = b.t, X = q.x - cx, Y = q.y - cy; if (X < -120 || Y < -120 || X > VW + 120 || Y > VH + 120) continue;
      const w = b.an + 22, h = b.lin.length * LH + 13, m = min(1, (VW - 12) / w), alto = (q.r || 16) + (players.length > 1 || q.res ? 46 : 24), arriba = hudAlto(); let bx = max(w / 2 * m + 6, min(VW - w / 2 * m - 6, X + (X > VW * .62 ? -22 : 22))), by = Y - alto - h / 2 - 10, abajo = false;
      if (by - h / 2 < arriba) { by = Y + alto + h / 2 + 4; abajo = true; } for (const o of ocup) if (Math.abs(o[0] - bx) < (o[2] + w) / 2 && Math.abs(o[1] - by) < (o[3] + h) / 2 + 4) by = abajo ? o[1] + (o[3] + h) / 2 + 16 : o[1] - (o[3] + h) / 2 - 16; ocup.push([bx, by, w, h]);
      const lio = hayGente(q, bx + cx, by + cy, w * m / 2 + 14, h * m / 2 + 14); b.vela = (b.vela ?? 1) + ((lio ? .3 : 1) - (b.vela ?? 1)) * .12; const e = sat(t / .2), pop = e < 1 ? 1 + 1.9 * Math.pow(e - 1, 3) + .9 * (e - 1) * (e - 1) : 1, sale = sat((b.L - t) / .22) * b.vela, tm = TEMA[b.f], grita = b.f === 'g' ? 1 - sat(t / .55) : 0;
      g.save(); g.translate(bx + grita * 2.4 * sin(t * 71), by + (1 - sale) * -6 + (abajo ? 0 : sin(t * 2.2) * .8)); g.scale(pop * m, pop * m); g.globalAlpha = sale; const px = max(-w / 2 + 10, min(w / 2 - 10, X - bx));
      g.save(); g.translate(1.5, 3); contorno(b, w, h, px, abajo); g.fillStyle = 'rgba(8,5,16,.34)'; g.fill(); g.restore();
      contorno(b, w, h, px, abajo); g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = tm[2]; g.stroke(); g.fillStyle = tm[0]; g.fill(); g.save(); g.clip(); g.lineWidth = 3; g.globalAlpha = sale * .9; g.strokeStyle = b.c; g.stroke(); g.restore();
      g.font = FU; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = tm[1]; let falta = ((t - .1) * 46) | 0;   // se va escribiendo
      b.lin.forEach((l, i) => { if (falta <= 0) return; const s = falta >= l.length ? l : l.slice(0, falta); falta -= l.length + 1; if (b['a' + i] === undefined) b['a' + i] = g.measureText(l).width; g.fillText(s, -b['a' + i] / 2, (i - (b.lin.length - 1) / 2) * LH + .5); });
      g.restore();
    }
  }
  const hayGente = (q, x, y, w, h) => enemies.some(e => !e.dead && !e.dummy && Math.abs(e.x - x) < w + e.r && Math.abs(e.y - y) < h + e.r) || players.some(o => o !== q && !o.dead && Math.abs(o.x - x) < w && Math.abs(o.y - y) < h);   // con enemigos debajo, el bocadillo se transparenta
  const hudAlto = () => game.du ? 96 : VW < 700 ? 98 : 66;
  let last = 0; function aire(cx, cy) { const t = game.t, dt = t > last && t - last < .5 ? t - last : 0; last = t; pinta(cx, cy, dt); }
  let visto = 0, deJuego = null; function red(hb) { if (!hb) return; if (deJuego !== game) { deJuego = game; if (B.length) B.length = 0; visto = 0; } if (hb[0] === visto) return; const viejo = visto; visto = hb[0]; if (viejo || hb[0] < 3) saca(hb[1], hb[2], hb[3]); }   // invitado
  return { di, paso, jefe, aire, red, UNO, DOS, B, linea, encuentro };
})();
