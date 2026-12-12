'use strict';
// =============================================================== Rótulos de ulti y habilidad («cut-ins»). Prefijo `ro`.
// Cuando un personaje lanza la ulti (o una habilidad con rótulo) ya no sale el texto plano de antes: sale un rótulo con el
// estilo de su mundo, con su ficha dentro, que entra, aguanta y sale con su animación.
//  · anime:   corte de anime / juego de lucha (franja inclinada, líneas de velocidad, ficha con zoom, nombre de fondo).
//  · comic:   viñeta de cómic (puntos de trama, estrella de impacto, letras en 3D, cartelas amarillas).
//  · tech:    ventana de terminal (barra de título, texto que se escribe, cursor, líneas de barrido, fallos de imagen).
//  · retro:   cuadro de diálogo pixelado de consola antigua (se dibuja a baja resolución y se amplía sin suavizar).
//  · toon:    cinta de dibujos animados (letras que botan una a una, destellos, la cinta se desenrolla).
//  · arcane:  círculo mágico con runas que gira, letras que brillan y motas de luz que suben.
//  · cine:    título de película (letras espaciadas que se juntan, destello anamórfico, motas de polvo).
//  · persona: Joker (Persona 5): franjas rojas y negras con las letras recortadas de `pzRansom`.
// `cutin(texto, sub)` se llama con P = quien lo lanza. `banner()` sigue siendo el de los avisos del juego (oleadas, jefes…)
// y deja `game.bannerWho` vacío. Online: `game.bannerWho` (id) y `game.bannerPi` (idx del jugador) van en la instantánea.
const RO_LEN = 2.1;   // lo que dura el rótulo (s)
const RO_STYLE = {};
// Solo los legendarios y los personajes a los que les queda bien un rótulo de su serie (pedido el 12-12-2026).
// El resto usa el aviso normal de banner(). Joker no está: su Ataque total ya trae el suyo.
(() => {
  const S = {
    dominio: 'infinito proyector tahur boxeador',          // tarjeta de expansión de dominio de Jujutsu Kaisen
    jojo: 'dio tusk anima josuke gyro',                    // «ゴゴゴゴ» y letras de manga de JoJo
    logro: 'minero',                                       // aviso de logro de Minecraft
    balatro: 'balatro',                                    // mano jugada de Balatro: fichas × multi
    hk: 'caballerito espina',                              // título de jefe de Hollow Knight
    manga: 'taladro',                                      // rótulo gigante de Gurren Lagann con líneas de concentración
    toho: 'kaiju mechakaiju',                              // título de película de la Toho
    // legendarios con el estilo de su mundo
    comic: 'verde thanos estrella doom',
    anime: 'blaster enten vegeta mecamaru broly aang',
    toon: 'omni doraemon',
    arcane: 'lich',
    cine: 'coloso',
    tech: 'bola',
  };
  for (const k in S) for (const id of S[k].split(' ')) RO_STYLE[id] = k;
})();
const RO_LENS = { dominio: 1.7, logro: 2.8, hk: 2.5, manga: 1.9 };   // duración propia de algunos estilos (el resto, RO_LEN)
const RO_ONLY = { boxeador: /DOMINIO/ };   // Itadori: solo el dominio de Sukuna; su Forma maldita sale con el aviso normal
// datos de los rótulos a medida
const RO_DOM = {   // [kanji, lectura, nombre]
  infinito: ['無量空処', 'MURYŌKŪSHO', 'Vacío sin límites'],
  proyector: ['時胞月宮殿', 'JIHŌ GEKKYŪDEN', 'Palacio de los fotogramas'],
  tahur: ['坐殺博徒', 'ZASATSU BAKUTO', 'Idle Death Gamble'],
  boxeador: ['伏魔御廚子', 'FUKUMA MIZUSHI', 'Santuario malévolo'],
};
const RO_KANA = { dio: 'ザ・ワールド', tusk: 'タスク', anima: 'スタープラチナ', josuke: 'クレイジー・ダイヤモンド', gyro: 'ジャイロ・ツェペリ' };
function roStyle(id) { return RO_STYLE[id] || ''; }
function roLen(st) { return RO_LENS[st] || RO_LEN; }

function cutin(text, sub) {
  if (!game) return;
  const Q = P, pi = Q ? Q.idx || 0 : 0, id = Q && Q.c ? Q.c.id : '', st = roStyle(id);
  if (!st || (RO_ONLY[id] && !RO_ONLY[id].test(text))) { banner(text, sub); return; }   // sin rótulo propio: el aviso de siempre
  const L = roLen(st), again = game.bannerWho === id && game.bannerPi === pi && game.banner > L - 0.5;   // el mismo golpe cambia el texto: no se reinicia
  game.bannerText = text; game.bannerSub = sub || ''; game.bannerWho = id; game.bannerPi = pi;
  if (!again) game.banner = L;
}

// ---------------------------------------------------------------- utilidades
const RO_RGB = {};
function roRgb(c) {
  if (RO_RGB[c]) return RO_RGB[c];
  let r = 200, g = 200, b = 200;
  if (c && c[0] === '#') { let h = c.slice(1); if (h.length === 3) h = h.split('').map(x => x + x).join(''); r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16); }
  else { const m = /(\d+)\D+(\d+)\D+(\d+)/.exec(c || ''); if (m) { r = +m[1]; g = +m[2]; b = +m[3]; } }
  return (RO_RGB[c] = `${r},${g},${b}`);
}
function roMix(rgb, k, to) {   // mezcla con blanco (to = 255) o con negro (to = 0)
  const t = to === undefined ? 255 : to;
  return rgb.split(',').map(v => Math.round(+v + (t - v) * k)).join(',');
}
const roIn = p => { p = clamp(p, 0, 1); return p * p * p; };
const roC = p => clamp(p, 0, 1);
function roHash(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function roFit(txt, font, size, maxW) {   // tamaño de letra para que quepa en maxW
  ctx.font = font.replace('#', size); const w = ctx.measureText(txt).width;
  return w > maxW ? Math.max(10, size * maxW / w) : size;
}
function roAvatar(R, x, y, sc, ang) {
  ctx.save();
  try { asP(R.Q, () => drawAvatar(R.c, x, y, ang || 0, { pl: R.Q, t: game.t, scale: sc, noShadow: true })); } catch (e) { /* una ficha rara no rompe el HUD */ }
  ctx.restore();
}
function roStar4(x, y, r, col) {   // destello de 4 puntas
  ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.28 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}
let roDotPat = null, roDotCnv = null;
function roDots() {   // trama de puntos de cómic
  if (!roDotCnv) { roDotCnv = document.createElement('canvas'); roDotCnv.width = roDotCnv.height = 8; const g = roDotCnv.getContext('2d'); g.fillStyle = '#000'; g.beginPath(); g.arc(2, 2, 1.6, 0, TAU); g.arc(6, 6, 1.6, 0, TAU); g.fill(); }
  if (!roDotPat) roDotPat = ctx.createPattern(roDotCnv, 'repeat');
  return roDotPat;
}
// letras sueltas: devuelve [x de cada letra (centro), ancho total]
function roLetters(txt, spacing) {
  const xs = []; let w = 0;
  for (const ch of txt) { const cw = ctx.measureText(ch).width; xs.push(w + cw / 2); w += cw + spacing; }
  w -= spacing; return [xs.map(x => x - w / 2), w];
}

// ---------------------------------------------------------------- estilos
const RO_DRAW = {
  // ------------------------------------------------------------ corte de anime / juego de lucha
  anime(R) {
    const { s, rgb, el, fout } = R, H = 96 * s, sk = 12 * s, lt = roMix(rgb, 0.55);
    const shut = roIn(fout), slide = 1 - rkOut(roC(el / 0.2));
    ctx.save(); ctx.translate(0, R.cy); ctx.scale(1, Math.max(0.02, 1 - shut));
    const band = (h, dx) => { ctx.beginPath(); ctx.moveTo(dx - 60, -h / 2 + sk); ctx.lineTo(dx + VW + 60, -h / 2 - sk); ctx.lineTo(dx + VW + 60, h / 2 - sk); ctx.lineTo(dx - 60, h / 2 + sk); ctx.closePath(); };
    const bx = -slide * VW * 1.15;
    band(H + 18 * s, bx); ctx.fillStyle = `rgba(${rgb},.95)`; ctx.fill();
    band(H + 6 * s, bx); ctx.fillStyle = '#fff'; ctx.fill();
    band(H, bx); ctx.fillStyle = 'rgba(7,7,12,.94)'; ctx.fill();
    ctx.save(); band(H, bx); ctx.clip();
    // nombre gigante de fondo que se desliza
    ctx.font = `italic 900 ${Math.round(H * 1.05)}px Impact, "Arial Black", sans-serif`; ctx.textAlign = 'left'; ctx.fillStyle = `rgba(${rgb},.13)`;
    const nm = (R.name + '  ').toUpperCase(), nw = ctx.measureText(nm).width || 100;
    for (let x = -((el * 90 * s) % nw) - nw; x < VW; x += nw) ctx.fillText(nm, bx + x, H * 0.06);
    // líneas de velocidad
    ctx.lineCap = 'round';
    for (let i = 0; i < 30; i++) {
      const y = (roHash(i) - 0.5) * H * 0.95, len = (50 + roHash(i + 40) * 160) * s, sp = (1400 + roHash(i + 80) * 1600) * s;
      const x = VW + 200 - ((roHash(i + 120) * (VW + 400) + el * sp) % (VW + 400));
      ctx.strokeStyle = i % 4 ? `rgba(${lt},.22)` : 'rgba(255,255,255,.45)'; ctx.lineWidth = (i % 3 + 1) * s;
      ctx.beginPath(); ctx.moveTo(bx + x, y); ctx.lineTo(bx + x + len, y); ctx.stroke();
    }
    ctx.restore();
    // reparto: ficha + texto
    const FT = 'italic 900 #px Impact, "Arial Black", "Segoe UI", sans-serif';
    const B = H * 1.3, gap = 18 * s, fs = roFit(R.text, FT, 50 * s, Math.min(VW - 40 * s, 760 * s) - B - gap);
    ctx.font = FT.replace('#', fs); const tw = ctx.measureText(R.text).width, x0 = VW / 2 - (B + gap + tw) / 2;
    // ventana de la ficha con rayos que giran
    const pin = roC((el - 0.05) / 0.3), pdx = (1 - rkOut(pin)) * -VW * 0.5;
    ctx.save(); ctx.translate(x0 + B / 2 + pdx, 0);
    ctx.beginPath(); ctx.moveTo(-B / 2 + sk, -H / 2); ctx.lineTo(B / 2 + sk, -H / 2); ctx.lineTo(B / 2 - sk, H / 2); ctx.lineTo(-B / 2 - sk, H / 2); ctx.closePath();
    ctx.fillStyle = `rgba(${roMix(rgb, 0.55, 0)},1)`; ctx.fill(); ctx.save(); ctx.clip();
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + el * 0.8; ctx.fillStyle = i % 2 ? `rgba(${rgb},.55)` : `rgba(${lt},.25)`; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, B, a, a + TAU / 32); ctx.closePath(); ctx.fill(); }
    const zs = (H * 0.25 / (R.c.r || 14)) * (1 + 0.5 * (1 - rkOut(roC(el / 0.35))));
    roAvatar(R, -sk * 0.3, 0, zs, -0.25);
    ctx.restore();
    ctx.lineWidth = 3 * s; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.restore();
    // texto que entra desde la derecha, con sombra de color y brillo que lo recorre
    const tin = roC((el - 0.08) / 0.22), tdx = (1 - rkOut(tin)) * VW * 0.7, tx = x0 + B + gap + tdx, ty = -4 * s;
    ctx.textAlign = 'left'; ctx.font = FT.replace('#', fs); ctx.lineJoin = 'round';
    ctx.fillStyle = `rgba(${rgb},1)`; ctx.fillText(R.text, tx + 5 * s, ty + 5 * s);
    ctx.lineWidth = 8 * s; ctx.strokeStyle = '#000'; ctx.strokeText(R.text, tx, ty);
    const sh = (el - 0.3) / 0.6, gr = ctx.createLinearGradient(tx, 0, tx + tw, 0);
    gr.addColorStop(0, '#fff'); gr.addColorStop(clamp(sh - 0.12, 0, 1), '#fff'); gr.addColorStop(clamp(sh, 0, 1), `rgb(${lt})`); gr.addColorStop(clamp(sh + 0.12, 0, 1), '#fff'); gr.addColorStop(1, '#fff');
    ctx.fillStyle = gr; ctx.fillText(R.text, tx, ty);
    // cartela del nombre y subtítulo
    ctx.font = `italic 900 ${Math.round(13 * s)}px "Segoe UI", sans-serif`;
    const tag = R.name.toUpperCase(), tgw = ctx.measureText(tag).width + 16 * s, ty0 = -H / 2 - 2 * s;
    ctx.fillStyle = `rgb(${rgb})`; ctx.beginPath(); ctx.moveTo(tx + 6 * s, ty0 - 9 * s); ctx.lineTo(tx + tgw + 10 * s, ty0 - 9 * s); ctx.lineTo(tx + tgw + 4 * s, ty0 + 9 * s); ctx.lineTo(tx, ty0 + 9 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#000'; ctx.fillText(tag, tx + 10 * s, ty0 + 0.5 * s);
    if (R.sub) { ctx.font = `italic 700 ${Math.round(15 * s)}px "Segoe UI", sans-serif`; ctx.fillStyle = `rgba(255,255,255,${0.9 * roC((el - 0.25) / 0.2)})`; ctx.fillText(R.sub, tx + 4 * s, ty + fs * 0.62); }
    // destellos de entrada y salida
    if (el < 0.12) { band(H + 18 * s, bx); ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - el / 0.12)})`; ctx.fill(); }
    ctx.restore();
    if (fout > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.sin(fout * Math.PI) * 0.9})`; ctx.fillRect(0, R.cy - 1.5 * s, VW, 3 * s); }
  },

  // ------------------------------------------------------------ viñeta de cómic
  comic(R) {
    const { s, rgb, el, fout } = R, H = 112 * s, FT = 'italic 900 #px Impact, "Arial Black", sans-serif';
    const P0 = H * 0.86, gap = 14 * s, fs = roFit(R.text, FT, 52 * s, Math.min(VW - 50 * s, 700 * s) - P0 - gap - 40 * s);
    ctx.font = FT.replace('#', fs); const tw = ctx.measureText(R.text).width, W = P0 + gap + tw + 56 * s;
    const pop = rkBack(roC(el / 0.26)), ox = roIn(fout) * VW * 1.2;
    ctx.save(); ctx.translate(VW / 2 + ox, R.cy); ctx.rotate(-0.035 + roIn(fout) * 0.25); ctx.scale(pop, pop);
    // sombra, fondo con trama y borde
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(-W / 2 + 7 * s, -H / 2 + 7 * s, W, H);
    ctx.fillStyle = `rgb(${rgb})`; ctx.fillRect(-W / 2, -H / 2, W, H);
    ctx.save(); ctx.beginPath(); ctx.rect(-W / 2, -H / 2, W, H); ctx.clip();
    const lg = ctx.createLinearGradient(0, -H / 2, 0, H / 2); lg.addColorStop(0, `rgba(${roMix(rgb, 0.45)},1)`); lg.addColorStop(1, `rgba(${roMix(rgb, 0.35, 0)},1)`);
    ctx.fillStyle = lg; ctx.fillRect(-W / 2, -H / 2, W, H);
    ctx.globalAlpha = 0.2; ctx.fillStyle = roDots(); ctx.fillRect(-W / 2, -H / 2, W, H); ctx.globalAlpha = 1;
    const pcx = -W / 2 + P0 / 2 + 10 * s;
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.6 * s;   // líneas de acción desde la ficha
    for (let i = 0; i < 26; i++) { const a = i * TAU / 26 + roHash(i) * 0.2, r0 = H * (0.5 + roHash(i + 9) * 0.2); ctx.beginPath(); ctx.moveTo(pcx + Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(pcx + Math.cos(a) * W, Math.sin(a) * W); ctx.stroke(); }
    // estrella de impacto detrás del texto
    const tcx = -W / 2 + P0 + gap + 20 * s + tw / 2, rx = tw / 2 + 26 * s, ry = H * 0.5, pul = 1 + 0.04 * Math.sin(el * 18);
    ctx.save(); ctx.translate(tcx, 0); ctx.rotate(Math.sin(el * 2) * 0.03); ctx.scale(pul, pul);
    ctx.beginPath(); for (let i = 0; i < 28; i++) { const a = i * TAU / 28, k = i % 2 ? 0.74 : 1 + roHash(i) * 0.12; ctx.lineTo(Math.cos(a) * rx * k, Math.sin(a) * ry * k); } ctx.closePath();
    ctx.fillStyle = '#fef08a'; ctx.fill(); ctx.lineWidth = 3 * s; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.restore();
    ctx.restore();
    ctx.lineWidth = 5 * s; ctx.strokeStyle = '#000'; ctx.strokeRect(-W / 2, -H / 2, W, H);
    // viñeta redonda con la ficha
    ctx.save(); ctx.beginPath(); ctx.arc(pcx, 0, P0 / 2, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip();
    ctx.globalAlpha = 0.25; ctx.fillStyle = roDots(); ctx.fillRect(pcx - P0, -P0, P0 * 2, P0 * 2); ctx.globalAlpha = 1;
    roAvatar(R, pcx, 0, (P0 * 0.33 / (R.c.r || 14)) * (1 + 0.35 * (1 - rkOut(roC(el / 0.3)))), -0.3);
    ctx.restore();
    ctx.lineWidth = 4 * s; ctx.strokeStyle = '#000'; ctx.beginPath(); ctx.arc(pcx, 0, P0 / 2, 0, TAU); ctx.stroke();
    // letras en 3D: extrusión negra, contorno y degradado amarillo-naranja
    const tin = rkBack(roC((el - 0.08) / 0.22)), tx = tcx, ty = 2 * s;
    ctx.save(); ctx.translate(tx, ty); ctx.scale(tin, tin); ctx.rotate(-0.04); ctx.textAlign = 'center'; ctx.font = FT.replace('#', fs); ctx.lineJoin = 'round';
    for (let k = 6; k >= 1; k--) { ctx.fillStyle = k > 3 ? '#000' : '#7c2d12'; ctx.fillText(R.text, k * 0.9 * s, k * 0.9 * s); }
    ctx.lineWidth = 6 * s; ctx.strokeStyle = '#000'; ctx.strokeText(R.text, 0, 0);
    const tg = ctx.createLinearGradient(0, -fs / 2, 0, fs / 2); tg.addColorStop(0, '#fffbeb'); tg.addColorStop(0.45, '#fde047'); tg.addColorStop(1, '#f97316');
    ctx.fillStyle = tg; ctx.fillText(R.text, 0, 0);
    ctx.restore();
    // cartelas amarillas
    const cap = (txt, x, y, al) => { ctx.font = `700 ${Math.round(12 * s)}px "Comic Sans MS", "Segoe UI", sans-serif`; const w = ctx.measureText(txt).width + 14 * s, h = 20 * s, x0 = al === 'r' ? x - w : x;
      ctx.fillStyle = '#fde68a'; ctx.fillRect(x0, y, w, h); ctx.lineWidth = 2.5 * s; ctx.strokeStyle = '#000'; ctx.strokeRect(x0, y, w, h); ctx.fillStyle = '#000'; ctx.textAlign = 'left'; ctx.fillText(txt, x0 + 7 * s, y + h / 2 + 0.5 * s); };
    cap(R.name.toUpperCase(), -W / 2 - 8 * s, -H / 2 - 10 * s);
    if (R.sub && el > 0.25) cap(R.sub, W / 2 + 8 * s, H / 2 - 10 * s, 'r');
    ctx.restore();
  },

  // ------------------------------------------------------------ ventana de terminal
  tech(R) {
    const { s, rgb, el, fout } = R, lt = roMix(rgb, 0.5), MONO = '"Cascadia Code", Consolas, "DejaVu Sans Mono", "Courier New", monospace';
    const FT = `700 #px ${MONO}`, fs = roFit('> ' + R.text, FT, 30 * s, Math.min(VW - 40 * s, 620 * s) - 120 * s);
    ctx.font = FT.replace('#', fs); const tw = ctx.measureText('> ' + R.text).width;
    const H = 104 * s, AV = H - 40 * s, W = Math.min(VW - 24 * s, Math.max(420 * s, AV + 44 * s + tw + 30 * s));
    // abrir: una raya que se ensancha; cerrar: apagado de pantalla vieja (se aplasta y luego se encoge a un punto)
    let sx = 1, sy = 1;
    if (el < 0.07) { sx = el / 0.07; sy = 0.03; } else if (el < 0.24) sy = 0.03 + 0.97 * rkOut((el - 0.07) / 0.17);
    if (fout > 0) { if (fout < 0.55) sy = Math.max(0.03, 1 - rkOut(fout / 0.55)); else { sy = 0.03; sx = 1 - (fout - 0.55) / 0.45; } }
    const gl = el < 0.3 || fout > 0 || (Math.floor(game.t * 7) % 9 === 0);   // fallo de imagen de vez en cuando
    const jit = gl ? (roHash(Math.floor(game.t * 40)) - 0.5) * 10 * s : 0;
    ctx.save(); ctx.translate(VW / 2 + jit, R.cy); ctx.scale(Math.max(0.01, sx), sy);
    // ventana con resplandor
    ctx.shadowColor = `rgba(${rgb},.75)`; ctx.shadowBlur = 22 * s;
    ctx.fillStyle = 'rgba(8,10,18,.93)'; ctx.beginPath(); ctx.roundRect(-W / 2, -H / 2, W, H, 8 * s); ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = 1.6 * s; ctx.strokeStyle = `rgba(${rgb},.95)`; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(-W / 2, -H / 2, W, H, 8 * s); ctx.clip();
    // barra de título
    ctx.fillStyle = `rgba(${rgb},.22)`; ctx.fillRect(-W / 2, -H / 2, W, 20 * s);
    ['#f87171', '#fbbf24', '#4ade80'].forEach((c2, i) => { ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(-W / 2 + (12 + i * 13) * s, -H / 2 + 10 * s, 4 * s, 0, TAU); ctx.fill(); });
    ctx.font = `600 ${Math.round(11 * s)}px ${MONO}`; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.fillText(`${R.name.toLowerCase().replace(/\s+/g, '_')} — ejecutando`, -W / 2 + 56 * s, -H / 2 + 10.5 * s);
    // retrato con corchetes y raya de escaneo
    const ax = -W / 2 + 12 * s, ay = -H / 2 + 28 * s;
    ctx.fillStyle = `rgba(${rgb},.12)`; ctx.fillRect(ax, ay, AV, AV);
    ctx.save(); ctx.beginPath(); ctx.rect(ax, ay, AV, AV); ctx.clip(); roAvatar(R, ax + AV / 2, ay + AV / 2, AV * 0.3 / (R.c.r || 14), -Math.PI / 2);
    const scy = ay + ((el * 1.4) % 1) * AV; ctx.fillStyle = `rgba(${lt},.5)`; ctx.fillRect(ax, scy, AV, 2 * s); ctx.fillStyle = `rgba(${rgb},.15)`; ctx.fillRect(ax, scy - 12 * s, AV, 12 * s);
    ctx.restore();
    ctx.strokeStyle = `rgb(${lt})`; ctx.lineWidth = 2 * s; const cl = 9 * s;
    for (const [cx2, cy2, dx, dy] of [[ax, ay, 1, 1], [ax + AV, ay, -1, 1], [ax, ay + AV, 1, -1], [ax + AV, ay + AV, -1, -1]]) { ctx.beginPath(); ctx.moveTo(cx2 + dx * cl, cy2); ctx.lineTo(cx2, cy2); ctx.lineTo(cx2, cy2 + dy * cl); ctx.stroke(); }
    // texto que se escribe
    const tx = ax + AV + 18 * s, ty = ay + AV * 0.36, full = R.text, n = Math.floor(roC((el - 0.2) / 0.45) * full.length + 0.001);
    const shown = full.slice(0, n);
    ctx.font = FT.replace('#', fs);
    const drawT = (dx, col) => { ctx.fillStyle = `rgb(${rgb})`; ctx.fillText('>', tx + dx, ty); ctx.fillStyle = col; ctx.fillText(shown, tx + ctx.measureText('> ').width + dx, ty); };
    if (gl) { ctx.globalCompositeOperation = 'lighter'; drawT(-3 * s, 'rgba(255,40,80,.7)'); drawT(3 * s, 'rgba(40,220,255,.7)'); ctx.globalCompositeOperation = 'source-over'; }
    drawT(0, '#f8fafc');
    const cx3 = tx + ctx.measureText('> ' + shown).width + 2 * s;
    if (n < full.length || Math.floor(game.t * 3) % 2 === 0) { ctx.fillStyle = `rgb(${lt})`; ctx.fillRect(cx3, ty - fs * 0.42, fs * 0.5, fs * 0.84); }
    // segunda línea: el subtítulo como comentario, o una barra de progreso
    const ly = ay + AV * 0.8; ctx.font = `600 ${Math.round(13 * s)}px ${MONO}`;
    if (R.sub) { const sub2 = '// ' + R.sub, m = Math.floor(roC((el - 0.6) / 0.35) * sub2.length); ctx.fillStyle = `rgba(${lt},.9)`; ctx.fillText(sub2.slice(0, m), tx, ly); }
    else {
      const bw = Math.min(W - (tx + W / 2) - 70 * s, 260 * s), p = roC((el - 0.3) / 0.6), seg = 20;
      for (let i = 0; i < seg; i++) { ctx.fillStyle = i / seg < p ? `rgba(${lt},.95)` : 'rgba(255,255,255,.1)'; ctx.fillRect(tx + i * bw / seg, ly - 5 * s, bw / seg - 2 * s, 10 * s); }
      ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillText(p >= 1 ? 'OK' : Math.round(p * 100) + ' %', tx + bw + 8 * s, ly);
    }
    // líneas de barrido y bandas de fallo
    ctx.fillStyle = 'rgba(255,255,255,.035)'; for (let y = -H / 2; y < H / 2; y += 3 * s) ctx.fillRect(-W / 2, y, W, 1);
    if (gl) for (let i = 0; i < 3; i++) { const hh = roHash(Math.floor(game.t * 30) + i * 7); ctx.fillStyle = `rgba(${rgb},.35)`; ctx.fillRect(-W / 2 + hh * W * 0.3, -H / 2 + hh * H, W * (0.2 + hh * 0.5), 3 * s); }
    ctx.restore();
    ctx.restore();
    if (fout > 0.55) { ctx.fillStyle = `rgba(${lt},${1 - fout})`; ctx.beginPath(); ctx.arc(VW / 2, R.cy, 3 * s, 0, TAU); ctx.fill(); }
  },

  // ------------------------------------------------------------ cuadro de diálogo pixelado
  retro(R) {
    const { s, rgb, el, fout } = R, px = Math.max(2, Math.round(3.2 * s));
    const H = Math.floor(100 * s / px), Wmax = Math.floor((VW - 24 * s) / px), Wt = (H - 10) + 13 + Math.ceil(R.text.length * 13 * 0.62) + 14;
    const W = Math.max(Math.floor(260 * s / px), Math.min(Wmax, Wt));
    if (!RO_LOW) { RO_LOW = document.createElement('canvas'); }
    if (RO_LOW.width !== W || RO_LOW.height !== H) { RO_LOW.width = W; RO_LOW.height = H; }
    const g = RO_LOW.getContext('2d'); g.clearRect(0, 0, W, H);
    // se abre y se cierra a saltos, como en una consola antigua
    let op = Math.floor(rkOut(roC(el / 0.22)) * 6) / 6; if (fout > 0) op = Math.min(op, Math.ceil((1 - fout) * 6) / 6);
    const bw = Math.max(4, Math.round(W * op)), bx = Math.round((W - bw) / 2);
    g.fillStyle = '#000'; g.fillRect(bx + 1, 1, bw - 2, H - 2);
    g.fillStyle = '#fff'; g.fillRect(bx + 1, 0, bw - 2, 1); g.fillRect(bx + 1, H - 1, bw - 2, 1); g.fillRect(bx, 1, 1, H - 2); g.fillRect(bx + bw - 1, 1, 1, H - 2);
    g.fillStyle = `rgb(${rgb})`; g.fillRect(bx + 2, 2, bw - 4, 1); g.fillRect(bx + 2, H - 3, bw - 4, 1); g.fillRect(bx + 2, 2, 1, H - 4); g.fillRect(bx + bw - 3, 2, 1, H - 4);
    if (op >= 1) {
      // retrato pixelado dentro de su marco
      const A = H - 10, axx = 6, ayy = 5;
      g.fillStyle = `rgb(${roMix(rgb, 0.7, 0)})`; g.fillRect(axx, ayy, A, A);
      g.fillStyle = '#fff'; g.fillRect(axx - 1, ayy - 1, A + 2, 1); g.fillRect(axx - 1, ayy + A, A + 2, 1); g.fillRect(axx - 1, ayy, 1, A); g.fillRect(axx + A, ayy, 1, A);
      g.save(); g.beginPath(); g.rect(axx, ayy, A, A); g.clip();
      const bob = Math.floor(game.t * 4) % 2;
      withCtx(g, () => roAvatar(R, axx + A / 2, ayy + A / 2 + bob, A * 0.3 / (R.c.r || 14), -Math.PI / 2));
      g.restore();
      // texto letra a letra
      const tx = axx + A + 7, FT = 'bold #px "Courier New", "DejaVu Sans Mono", monospace';
      const fz = Math.max(7, Math.min(13, Math.floor((W - tx - 6) / Math.max(4, R.text.length) / 0.62)));
      g.font = FT.replace('#', fz); g.textBaseline = 'middle'; g.textAlign = 'left';
      const n = Math.floor(roC((el - 0.22) / 0.5) * R.text.length + 0.001), shown = R.text.slice(0, n), ty = Math.round(H * 0.42);
      g.fillStyle = `rgb(${roMix(rgb, 0.4, 0)})`; g.fillText(shown, tx + 1, ty + 1);
      g.fillStyle = '#fff'; g.fillText(shown, tx, ty);
      g.font = 'bold 7px "Courier New", monospace'; g.fillStyle = `rgb(${roMix(rgb, 0.3)})`;
      g.fillText((R.sub || R.name).toUpperCase().slice(0, Math.floor((W - tx - 14) / 4.3)), tx, Math.round(H * 0.76));
      if (n >= R.text.length && Math.floor(game.t * 3) % 2 === 0) { g.fillStyle = '#fff'; const ax2 = W - 9, ay2 = H - 8; g.fillRect(ax2, ay2, 5, 1); g.fillRect(ax2 + 1, ay2 + 1, 3, 1); g.fillRect(ax2 + 2, ay2 + 2, 1, 1); }
    }
    ctx.save(); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(Math.round(VW / 2 - W * px / 2 + bx * px + px * 2), Math.round(R.cy - H * px / 2 + px * 2), bw * px, H * px);
    ctx.drawImage(RO_LOW, Math.round(VW / 2 - W * px / 2), Math.round(R.cy - H * px / 2), W * px, H * px);
    // brillitos pixelados alrededor
    if (op >= 1) for (let i = 0; i < 6; i++) {
      const ph = (game.t * 2.2 + roHash(i) * 4) % 2; if (ph > 1) continue;
      const sx = Math.round((VW / 2 + (roHash(i + 3) - 0.5) * W * px * 1.05) / px) * px, sy = Math.round((R.cy + (i % 2 ? -1 : 1) * (H * px / 2 + 8 * s + roHash(i + 7) * 10 * s)) / px) * px, k = ph < 0.5 ? 1 : 2;
      ctx.fillStyle = i % 2 ? '#fff' : `rgb(${roMix(rgb, 0.3)})`; ctx.fillRect(sx - px * k, sy, px * (2 * k + 1), px); ctx.fillRect(sx, sy - px * k, px, px * (2 * k + 1));
    }
    ctx.restore();
  },

  // ------------------------------------------------------------ cinta de dibujos animados
  toon(R) {
    const { s, rgb, el, fout } = R, FT = '900 #px "Arial Rounded MT Bold", "Trebuchet MS", "Segoe UI", sans-serif', ink = '#1b1530';
    const fs = roFit(R.text, FT, 46 * s, Math.min(VW - 60 * s, 680 * s) - 110 * s);
    ctx.font = FT.replace('#', fs); const [xs, tw] = roLetters(R.text, 1.5 * s);
    const H = 74 * s, BW = tw + 124 * s, open = rkBack(roC(el / 0.3)), sq = 1 - roIn(fout);
    ctx.save(); ctx.translate(VW / 2, R.cy); ctx.scale(1, Math.max(0.02, sq));
    // colas de la cinta (detrás)
    const tail = (d) => { const x0 = d * BW * open / 2; ctx.beginPath(); ctx.moveTo(x0 - d * 10 * s, -H * 0.32 + 12 * s); ctx.lineTo(x0 + d * 46 * s, -H * 0.32 + 12 * s); ctx.lineTo(x0 + d * 30 * s, H * 0.18 + 12 * s); ctx.lineTo(x0 + d * 46 * s, H * 0.68 + 12 * s); ctx.lineTo(x0 - d * 10 * s, H * 0.68 + 12 * s); ctx.closePath();
      ctx.fillStyle = `rgb(${roMix(rgb, 0.35, 0)})`; ctx.fill(); ctx.lineWidth = 4 * s; ctx.strokeStyle = ink; ctx.lineJoin = 'round'; ctx.stroke(); };
    if (open > 0.6) { tail(-1); tail(1); }
    // cuerpo de la cinta con bordes ondulados
    const w2 = BW * open / 2, wav = (x) => Math.sin(x / (40 * s) + el * 6) * 3 * s;
    const body = () => { ctx.beginPath(); for (let x = -w2; x <= w2; x += 8 * s) ctx.lineTo(x, -H / 2 + wav(x)); for (let x = w2; x >= -w2; x -= 8 * s) ctx.lineTo(x, H / 2 + wav(x + 30 * s)); ctx.closePath(); };
    body(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.save(); ctx.translate(0, 6 * s); ctx.fill(); ctx.restore();
    body(); ctx.fillStyle = `rgb(${rgb})`; ctx.fill();
    ctx.save(); body(); ctx.clip(); ctx.fillStyle = `rgba(${roMix(rgb, 0.45)},.9)`; ctx.fillRect(-w2, -H / 2 - 4 * s, w2 * 2, H * 0.3);   // brillo de arriba
    ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 9; i++) { const x = -w2 + ((i * 97 + el * 60 * s) % (w2 * 2 + 1)); ctx.beginPath(); ctx.arc(x, H * 0.2, 3 * s, 0, TAU); ctx.fill(); }
    ctx.restore();
    body(); ctx.lineWidth = 4.5 * s; ctx.strokeStyle = ink; ctx.stroke();
    // medallón con la ficha que bota
    const mx = -w2 - 6 * s, mr = H * 0.62, bounce = Math.abs(Math.sin(el * 7)) * 4 * s * (1 - roC(el / 1.2)) + Math.sin(game.t * 4) * 1.5 * s;
    if (open > 0.3) {
      const ms = rkBack(roC((el - 0.08) / 0.3));
      ctx.save(); ctx.translate(mx, -bounce); ctx.scale(ms * (1 + 0.08 * Math.sin(el * 14) * (1 - roC(el / 0.6))), ms);
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(3 * s, 5 * s, mr, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, mr, 0, TAU); ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = `rgba(${roMix(rgb, 0.65)},1)`; ctx.beginPath(); ctx.arc(0, mr * 0.55, mr * 1.1, 0, TAU); ctx.fill();
      roAvatar(R, 0, 0, mr * 0.55 / (R.c.r || 14), -Math.PI / 2); ctx.restore();
      ctx.lineWidth = 4.5 * s; ctx.strokeStyle = ink; ctx.beginPath(); ctx.arc(0, 0, mr, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    // letras que saltan una a una y luego botan
    ctx.font = FT.replace('#', fs); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const chs = [...R.text], ox = 20 * s;
    for (let i = 0; i < chs.length; i++) {
      const t0 = 0.16 + i * Math.min(0.035, 0.55 / chs.length), p = roC((el - t0) / 0.22); if (p <= 0) continue;
      const fall = fout > 0 ? roIn(roC(fout * 1.6 - i * 0.03)) * 160 * s : 0;
      const y = -Math.abs(Math.sin(game.t * 7 + i * 0.55)) * 4 * s + fall - 2 * s, sc = rkBack(p), rot = (i % 2 ? 0.06 : -0.06) + fall * 0.004 * (i % 2 ? 1 : -1);
      ctx.save(); ctx.translate(ox + xs[i], y); ctx.rotate(rot); ctx.scale(sc, sc);
      ctx.fillStyle = ink; ctx.fillText(chs[i], 0, 4 * s);
      ctx.lineWidth = 8 * s; ctx.strokeStyle = ink; ctx.strokeText(chs[i], 0, 0);
      ctx.fillStyle = '#fff'; ctx.fillText(chs[i], 0, 0);
      ctx.restore();
    }
    // subtítulo en una nubecita
    const st = R.sub || R.name;
    if (el > 0.4) {
      ctx.font = `800 ${Math.round(13 * s)}px "Trebuchet MS", "Segoe UI", sans-serif`; const sw = ctx.measureText(st).width + 18 * s, sy = H / 2 + 14 * s, sp = rkBack(roC((el - 0.4) / 0.25));
      ctx.save(); ctx.translate(ox, sy); ctx.scale(sp, sp); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-sw / 2, -11 * s, sw, 22 * s, 11 * s); ctx.fill(); ctx.lineWidth = 3 * s; ctx.strokeStyle = ink; ctx.stroke();
      ctx.fillStyle = ink; ctx.fillText(st, 0, 0.5 * s); ctx.restore();
    }
    // destellos
    for (let i = 0; i < 7; i++) {
      const ph = (game.t * 1.6 + roHash(i) * 3) % 1.5; if (ph > 1 || el < 0.3) continue;
      const x = (roHash(i + 5) - 0.5) * (BW + 60 * s), y = (i % 2 ? -1 : 1) * (H / 2 + 10 * s + roHash(i + 2) * 14 * s), r = Math.sin(ph * Math.PI) * 9 * s;
      roStar4(x, y, r, i % 3 ? '#fff' : `rgb(${roMix(rgb, 0.4)})`);
    }
    ctx.restore();
  },

  // ------------------------------------------------------------ círculo mágico
  arcane(R) {
    const { s, rgb, el, fout } = R, lt = roMix(rgb, 0.6), FT = 'italic 700 #px Georgia, "Times New Roman", serif';
    const sr = 30 * s, gap = 34 * s, fs = roFit(R.text, FT, 44 * s, Math.min(VW - 60 * s, 760 * s) - sr * 2 - gap);
    ctx.font = FT.replace('#', fs); const [xs, tw] = roLetters(R.text, 2 * s), chs = [...R.text];
    const al = 1 - roC(fout * 1.4), H = 124 * s, cy = R.cy, sx = VW / 2 - (sr * 2 + gap + tw) / 2 + sr, tcx = sx + sr + gap + tw / 2;
    ctx.save(); ctx.globalAlpha = al;
    // banda oscura suave para que se lea
    const bg = ctx.createLinearGradient(0, cy - H / 2, 0, cy + H / 2); bg.addColorStop(0, 'rgba(6,3,18,0)'); bg.addColorStop(0.5, `rgba(6,3,18,${0.75 * roC(el / 0.25)})`); bg.addColorStop(1, 'rgba(6,3,18,0)');
    ctx.fillStyle = bg; ctx.fillRect(0, cy - H / 2, VW, H);
    // círculo mágico alrededor del sello: crece, gira y al final se abre y se desvanece
    const cr = 54 * s * (0.3 + 0.7 * rkOut(roC(el / 0.4))) * (1 + roC(fout) * 0.6);
    ctx.save(); ctx.translate(sx, cy); ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = al * 0.55; ctx.drawImage(rkGlowSpr(rgb), -cr * 1.7, -cr * 1.7, cr * 3.4, cr * 3.4);
    ctx.globalAlpha = al * 0.9 * roC(el / 0.3);
    ctx.strokeStyle = `rgb(${lt})`; ctx.lineWidth = 2 * s;
    ctx.save(); ctx.rotate(el * 0.7);
    ctx.beginPath(); ctx.arc(0, 0, cr, 0, TAU); ctx.stroke(); ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.arc(0, 0, cr * 0.8, 0, TAU); ctx.stroke();
    for (let i = 0; i < 20; i++) {   // runas entre los dos aros
      const a = i * TAU / 20; ctx.save(); ctx.rotate(a); ctx.translate(cr * 0.9, 0); ctx.rotate(Math.PI / 2); ctx.beginPath();
      const h1 = roHash(i), h2 = roHash(i + 50), u = 3.2 * s;
      ctx.moveTo(-u * 0.6, -u); ctx.lineTo(-u * 0.6, u); if (h1 > 0.5) { ctx.moveTo(-u * 0.6, -u); ctx.lineTo(u * 0.6, -u * 0.2); } else { ctx.moveTo(u * 0.6, -u); ctx.lineTo(u * 0.6, u); }
      if (h2 > 0.4) { ctx.moveTo(-u * 0.6, u * 0.2); ctx.lineTo(u * 0.6, u * (h2 > 0.7 ? 1 : 0.2)); }
      ctx.stroke(); ctx.restore();
    }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx.beginPath(); ctx.arc(Math.cos(a) * cr * 1.18, Math.sin(a) * cr * 1.18, 4 * s, 0, TAU); ctx.stroke(); }   // satélites
    ctx.restore();
    ctx.save(); ctx.rotate(-el * 1.1); ctx.lineWidth = 1.4 * s; ctx.beginPath();   // estrella de seis puntas
    for (const o of [0, Math.PI / 3]) { for (let i = 0; i <= 3; i++) { const a = o + i * TAU / 3; const x = Math.cos(a) * cr * 0.78, y = Math.sin(a) * cr * 0.78; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } }
    ctx.stroke(); ctx.restore();
    ctx.restore();
    // hilo de luz del sello hacia el texto
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lp = rkOut(roC((el - 0.1) / 0.35));
    ctx.globalAlpha = al * 0.8; ctx.drawImage(rkGlowSpr(lt), sx + sr, cy + fs * 0.55 - 3 * s, (tw + gap) * lp, 6 * s);
    ctx.fillStyle = `rgba(${lt},.9)`; ctx.fillRect(sx + sr + 6 * s, cy + fs * 0.55 - 0.5 * s, (tw + gap - 6 * s) * lp, 1 * s);
    // motas de luz que suben
    for (let i = 0; i < 24; i++) {
      const life = 1.3, ph = ((el + roHash(i) * life) % life) / life, x = tcx + (roHash(i + 30) - 0.5) * (tw + gap * 3), y = cy + H * 0.42 - ph * H * 1.0, r = (3 + roHash(i + 60) * 6) * s;
      ctx.globalAlpha = al * Math.sin(ph * Math.PI) * 0.75 * roC(el / 0.3); ctx.drawImage(rkGlowSpr(i % 3 ? rgb : lt), x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
    // sello con la ficha
    ctx.globalAlpha = al * roC((el - 0.05) / 0.2);
    ctx.save(); ctx.beginPath(); ctx.arc(sx, cy, sr, 0, TAU); ctx.fillStyle = `rgba(${roMix(rgb, 0.75, 0)},.95)`; ctx.fill(); ctx.clip(); roAvatar(R, sx, cy, sr * 0.62 / (R.c.r || 14), -Math.PI / 2); ctx.restore();
    ctx.strokeStyle = `rgb(${lt})`; ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.arc(sx, cy, sr, 0, TAU); ctx.stroke();
    // nombre arriba, espaciado
    ctx.textAlign = 'center'; ctx.font = `700 ${Math.round(12 * s)}px Georgia, serif`; ctx.fillStyle = `rgba(${lt},${0.85 * roC((el - 0.1) / 0.3)})`;
    ctx.globalAlpha = al; ctx.fillText(R.name.toUpperCase().split('').join(' '), tcx, cy - fs * 0.85);
    // letras que aparecen de izquierda a derecha con brillo y se van hacia arriba al final
    ctx.font = FT.replace('#', fs); ctx.shadowColor = `rgba(${rgb},1)`; ctx.shadowBlur = 16 * s;
    for (let i = 0; i < chs.length; i++) {
      const p = roC((el - 0.15 - i * Math.min(0.03, 0.5 / chs.length)) / 0.25); if (p <= 0) continue;
      const up = roC(fout * 1.5 - i / chs.length * 0.5);
      ctx.globalAlpha = al * p * (1 - up); ctx.fillStyle = p < 1 ? '#fff' : `rgb(${roMix(rgb, 0.78)})`;
      ctx.fillText(chs[i], tcx + xs[i], cy - 2 * s + (1 - rkOut(p)) * 10 * s - up * 30 * s);
    }
    ctx.shadowBlur = 0;
    if (R.sub) { ctx.globalAlpha = al * roC((el - 0.5) / 0.3); ctx.font = `italic ${Math.round(14 * s)}px Georgia, serif`; ctx.fillStyle = `rgb(${lt})`; ctx.fillText(R.sub, tcx, cy + fs * 0.95); }
    ctx.restore();
  },

  // ------------------------------------------------------------ título de película
  cine(R) {
    const { s, rgb, el, fout } = R, lt = roMix(rgb, 0.55), H = 118 * s, cy = R.cy, al = roC(el / 0.25) * (1 - roC(fout));
    const txt = R.text.toUpperCase(), FT = '700 #px "Trajan Pro", "Cinzel", Georgia, "Times New Roman", serif';
    const spc = (0.62 - 0.3 * rkOut(roC(el / 1.6))) , zoom = 1 + el * 0.025;
    let fs = 40 * s; ctx.font = FT.replace('#', fs); let [xs, tw] = roLetters(txt, fs * spc);
    const maxW = VW - 50 * s; if (tw > maxW) { fs *= maxW / tw; ctx.font = FT.replace('#', fs); [xs, tw] = roLetters(txt, fs * spc); }
    ctx.save(); ctx.globalAlpha = al;
    const bg = ctx.createLinearGradient(0, cy - H / 2, 0, cy + H / 2); bg.addColorStop(0, 'rgba(0,0,0,0)'); bg.addColorStop(0.5, 'rgba(0,0,0,.82)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg; ctx.fillRect(0, cy - H / 2, VW, H);
    // filetes que se abren desde el centro
    const lw = Math.min(VW * 0.45, (tw / 2 + 60 * s)) * rkOut(roC(el / 0.6));
    ctx.fillStyle = `rgba(${lt},.8)`; ctx.fillRect(VW / 2 - lw, cy - fs * 0.95, lw * 2, 1.2 * s); ctx.fillRect(VW / 2 - lw, cy + fs * 0.95, lw * 2, 1.2 * s);
    // título metálico
    ctx.save(); ctx.translate(VW / 2, cy); ctx.scale(zoom, zoom); ctx.textAlign = 'center';
    const mg = ctx.createLinearGradient(0, -fs / 2, 0, fs / 2); mg.addColorStop(0, '#ffffff'); mg.addColorStop(0.45, `rgb(${lt})`); mg.addColorStop(0.55, '#6b7280'); mg.addColorStop(1, '#f3f4f6');
    const chs = [...txt];
    for (let i = 0; i < chs.length; i++) {
      const p = roC((el - 0.1 - Math.abs(i - chs.length / 2) * 0.025) / 0.4); if (p <= 0) continue;
      ctx.globalAlpha = al * p; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillText(chs[i], xs[i] + 2 * s, 3 * s);
      ctx.fillStyle = mg; ctx.fillText(chs[i], xs[i], 0);
    }
    ctx.restore();
    // destello anamórfico que cruza el título
    const fx = VW / 2 + (rkOut(roC((el - 0.2) / 1.1)) - 0.5) * tw * 1.3;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * 0.9 * Math.sin(roC((el - 0.2) / 1.1) * Math.PI);
    ctx.drawImage(rkGlowSpr(lt), fx - 320 * s, cy - 7 * s, 640 * s, 14 * s);
    ctx.drawImage(rkGlowSpr('255,255,255'), fx - 120 * s, cy - 2.5 * s, 240 * s, 5 * s);
    ctx.drawImage(rkGlowSpr('255,255,255'), fx - 22 * s, cy - 22 * s, 44 * s, 44 * s);
    ctx.restore();
    // nombre y subtítulo
    ctx.textAlign = 'center'; ctx.font = `600 ${Math.round(11 * s)}px Georgia, serif`; ctx.fillStyle = 'rgba(229,231,235,.75)';
    ctx.globalAlpha = al * roC((el - 0.35) / 0.3);
    ctx.fillText(R.name.toUpperCase().split('').join(' '), VW / 2, cy - fs * 0.95 - 12 * s);
    if (R.sub) { ctx.font = `italic ${Math.round(14 * s)}px Georgia, serif`; ctx.fillStyle = `rgb(${lt})`; ctx.fillText(R.sub, VW / 2, cy + fs * 0.95 + 14 * s); }
    // motas de polvo
    ctx.globalAlpha = al * 0.6; ctx.fillStyle = '#e5e7eb';
    for (let i = 0; i < 24; i++) { const x = (roHash(i) * VW + el * (10 + roHash(i + 4) * 30) * s) % VW, y = cy + (roHash(i + 8) - 0.5) * H * 0.8; ctx.fillRect(x, y, 1.5 * s, 1.5 * s); }
    ctx.restore();
  },

  // ------------------------------------------------------------ Persona 5 (Joker)
  persona(R) {
    const { s, el, fout } = R, cy = R.cy, PR = '230,0,18';
    const wipe = rkOut(roC(el / 0.18)), out = roIn(fout);
    ctx.save();
    // franjas: roja ancha, negra encima y una blanca fina, entran desde la derecha y se van a la izquierda
    const strip = (h, off, col, delay, rot) => {
      const p = rkOut(roC((el - delay) / 0.2)), dx = (1 - p) * VW * 1.3 - out * VW * 1.4;
      ctx.save(); ctx.translate(VW / 2 + dx, cy + off); ctx.rotate(rot); ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(-VW, -h / 2); ctx.lineTo(VW, -h / 2 - 10 * s); ctx.lineTo(VW, h / 2 + 4 * s); ctx.lineTo(-VW, h / 2 + 12 * s); ctx.closePath(); ctx.fill(); ctx.restore();
    };
    strip(112 * s, 0, `rgba(${PR},.95)`, 0, -0.05);
    strip(78 * s, 4 * s, 'rgba(0,0,0,.96)', 0.05, -0.03);
    strip(4 * s, -44 * s, 'rgba(255,255,255,.95)', 0.1, -0.06);
    // estrellas negras en la franja roja
    if (el > 0.15 && out < 1) for (let i = 0; i < 5; i++) {
      const x = VW / 2 + (i - 2) * 150 * s + Math.sin(el * 2 + i) * 6 * s - out * VW * 1.4, y = cy + (i % 2 ? -46 : 46) * s, r = (9 + (i % 3) * 3) * s;
      ctx.save(); ctx.translate(x, y); ctx.rotate(el * (i % 2 ? 1 : -1)); ctx.fillStyle = '#000'; ctx.beginPath();
      for (let k = 0; k < 10; k++) { const a = k * TAU / 10 - Math.PI / 2, rr = k % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore();
    }
    // ficha a la izquierda con un estallido rojo
    const fsz = Math.min(44 * s, VW / Math.max(8, R.text.length * 0.9));
    const tx = VW / 2 + 30 * s - out * VW * 1.4, px = tx - (R.text.length * fsz * 0.42) - 50 * s;
    if (wipe > 0.5) {
      ctx.save(); ctx.translate(px, cy); ctx.rotate(-0.1);
      ctx.fillStyle = '#fff'; ctx.beginPath(); for (let k = 0; k < 16; k++) { const a = k * TAU / 16, rr = k % 2 ? 26 * s : 44 * s; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgb(${PR})`; ctx.beginPath(); for (let k = 0; k < 16; k++) { const a = k * TAU / 16 + 0.2, rr = k % 2 ? 21 * s : 37 * s; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
      ctx.restore();
      roAvatar(R, px, cy, 1.9 * s * (1 + 0.4 * (1 - rkOut(roC((el - 0.1) / 0.3)))), -0.4);
    }
    // letras recortadas que caen con un pequeño rebote
    if (el > 0.1 && typeof pzRansom === 'function') {
      const p = rkBack(roC((el - 0.1) / 0.25));
      ctx.save(); ctx.translate(tx, cy + 2 * s); ctx.rotate(-0.04); ctx.scale(p, p); pzRansom(ctx, R.text, 0, 0, fsz, 3); ctx.restore();
    }
    // cartela blanca inclinada con el subtítulo o el nombre
    if (el > 0.35) {
      const st = (R.sub || R.name).toUpperCase(); ctx.font = `italic 900 ${Math.round(13 * s)}px "Segoe UI", sans-serif`; const w = ctx.measureText(st).width + 22 * s;
      ctx.save(); ctx.translate(tx + 40 * s, cy + 46 * s); ctx.rotate(-0.05); ctx.transform(1, 0, -0.3, 1, 0, 0);
      ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2, -11 * s, w, 22 * s); ctx.fillStyle = '#000'; ctx.textAlign = 'center'; ctx.fillText(st, 0, 0.5 * s); ctx.restore();
    }
    ctx.restore();
  },
};
let RO_LOW = null;

// ---------------------------------------------------------------- dibujo (lo llama el HUD de 14-aspecto.js)
function roDraw() {
  const st = roStyle(game.bannerWho); if (!st || !RO_DRAW[st]) return;
  const L = roLen(st), el = L - game.banner; if (el < 0) return;
  const Q = players.find(q => q.idx === game.bannerPi && q.c && q.c.id === game.bannerWho) || players.find(q => q.c && q.c.id === game.bannerWho) || null;
  const c = Q ? Q.c : CHARS.find(q => q.id === game.bannerWho); if (!c) return;
  const s = clamp(Math.min(VW / 980, VH / 620), 0.5, 1.15);
  const R = { el, len: L, Q: Q || P, c, s, rgb: roRgb(c.color), text: game.bannerText || '', sub: game.bannerSub || '', name: c.name || '', cy: Math.max(VH * 0.27, 92 + 62 * s), fout: roC((el - (L - 0.32)) / 0.32) };
  ctx.save(); ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.globalAlpha = 1;
  try { RO_DRAW[st](R); } catch (e) { if (!roDraw.err) { roDraw.err = 1; console.warn('rótulo', e); } }
  ctx.restore();
}

// ================================================================ rótulos a medida (12-12-2026)
const RO_JP = '"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP","MS Mincho","IPAMincho","IPAGothic","WenQuanYi Zen Hei",serif';
const RO_JPG = '"Yu Gothic","Hiragino Sans","Noto Sans JP","Meiryo","IPAGothic","WenQuanYi Zen Hei",sans-serif';
const RO_MONO = '"Minecraft","Cascadia Code",Consolas,"DejaVu Sans Mono","Courier New",monospace';
function roNice(R) {   // el nombre con sus mayúsculas normales si el texto es el de la ulti
  const u = R.c.ult && R.c.ult.name;
  if (u && R.text.replace(/[¡!]/g, '').trim() === u.toUpperCase()) return u;
  const t = R.text.replace(/[¡!]/g, '').trim().toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1);
}
function roOutline(txt, x, y, fill, st, lw) { ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = st; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y); }
let roTntSpr = null;
function roTnt() {   // icono de la TNT pixelado
  if (roTntSpr) return roTntSpr;
  const T = ['RRRRRRRRRRRRRRRR', 'RrRRrRRRRrRRrRRR', 'RRRRRRRRRRRRRRRR', 'WWWWWWWWWWWWWWWW', 'WKKKWKWWKWKKKWWW', 'WWKWWKKWKWWKWWWW', 'WWKWWKWKKWWKWWWW', 'WWKWWKWWKWWKWWWW', 'WWWWWWWWWWWWWWWW', 'RRRRRRRRRRRRRRRR', 'RRrRRRRrRRRRRrRR', 'RRRRRRRRRRRRRRRR'];
  const col = { R: '#db2d1f', r: '#9d1c12', W: '#e6e6e6', K: '#222' };
  roTntSpr = document.createElement('canvas'); roTntSpr.width = 16; roTntSpr.height = 16; const g = roTntSpr.getContext('2d');
  g.fillStyle = '#5b0f08'; g.fillRect(0, 1, 16, 14);
  T.forEach((row, j) => [...row].forEach((ch, i) => { g.fillStyle = col[ch]; g.fillRect(i, j + 2, 1, 1); }));
  return roTntSpr;
}

Object.assign(RO_DRAW, {
  // ------------------------------------------------------------ Jujutsu Kaisen: tarjeta de expansión de dominio
  dominio(R) {
    const { s, rgb, el, len } = R, d = RO_DOM[R.c.id] || [R.text, '', R.sub];
    const k = Math.min(roC(el / 0.12), 1 - roC((el - (len - 0.38)) / 0.38)); if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(0,0,0,.84)'; ctx.fillRect(0, 0, VW, VH);
    const v = ctx.createRadialGradient(VW / 2, VH / 2, 40, VW / 2, VH / 2, Math.max(VW, VH) * 0.6); v.addColorStop(0, `rgba(${rgb},.16)`); v.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH);
    const cy = VH * 0.46, n = [...d[0]].length, fs = Math.min(112 * s, VW * 0.72 / n);
    // nombre del dominio: entra grande y se asienta, con un brillo del color del personaje
    const pin = rkOut(roC((el - 0.05) / 0.3)), zs = 1.25 - 0.25 * pin;
    ctx.save(); ctx.translate(VW / 2, cy); ctx.scale(zs, zs); ctx.globalAlpha = k * pin;
    ctx.font = `900 ${Math.round(fs)}px ${RO_JP}`; ctx.shadowColor = `rgba(${roMix(rgb, 0.5)},.95)`; ctx.shadowBlur = 28 * s; ctx.fillStyle = '#fff'; ctx.fillText(d[0], 0, 0);
    ctx.shadowBlur = 0; ctx.restore();
    const bw = ctx.measureText ? (ctx.font = `900 ${Math.round(fs)}px ${RO_JP}`, ctx.measureText(d[0]).width) : fs * n;
    // «領域展開» en vertical a la derecha, letra a letra, con su raya
    const vx = Math.min(VW - 34 * s, VW / 2 + bw / 2 + 64 * s), vf = Math.round(Math.min(44 * s, fs * 0.45));
    ctx.font = `900 ${vf}px ${RO_JP}`; ctx.fillStyle = '#fff';
    [...'領域展開'].forEach((ch, i) => { const p = roC((el - 0.02 - i * 0.05) / 0.12); if (!p) return; ctx.globalAlpha = k * p; ctx.fillText(ch, vx, cy - vf * 1.6 + i * vf * 1.15 - (1 - p) * 8 * s); });
    ctx.globalAlpha = k; ctx.fillRect(vx - vf * 0.85, cy - vf * 2.2, 1.6 * s, vf * 4.6 * roC(el / 0.3));
    // lectura y nombre en español, con una raya que se abre
    const lp = rkOut(roC((el - 0.2) / 0.35)), ly = cy + fs * 0.66;
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(VW / 2 - bw * 0.55 * lp, ly - 10 * s, bw * 1.1 * lp, 1);
    ctx.globalAlpha = k * roC((el - 0.3) / 0.25); ctx.font = `600 ${Math.round(14 * s)}px Georgia, serif`; ctx.fillStyle = 'rgba(225,232,255,.92)';
    ctx.fillText(`${d[1].split('').join(' ')}   ·   ${d[2].toUpperCase().split('').join(' ')}`, VW / 2, ly + 8 * s);
    ctx.restore();
  },

  // ------------------------------------------------------------ JoJo: «ゴゴゴゴ» y letras de manga
  jojo(R) {
    const { s, el, len } = R, out = roC((el - (len - 0.35)) / 0.35), k = 1 - out;
    ctx.save();
    ctx.globalAlpha = 0.16 * roC(el / 0.15) * k; ctx.fillStyle = 'rgb(88,0,110)'; ctx.fillRect(0, 0, VW, VH);   // aire amenazante
    // pilas de «ゴ» que tiemblan, en tres rincones de la pantalla
    const piles = [[VW * 0.2, VH * 0.12, 56, -0.3], [VW * 0.72, VH * 0.08, 48, 0.15], [VW * 0.8, VH * 0.42, 40, 0.3]];
    piles.forEach(([x, y, z, r], pi) => {
      for (let i = 0; i < 4; i++) {
        const p = rkBack(roC((el - 0.05 - pi * 0.06 - i * 0.05) / 0.16)); if (!p) continue;
        const sz = z * s * (1 - i * 0.08), jx = Math.sin(game.t * 38 + i * 3 + pi) * 1.6 * s, jy = Math.cos(game.t * 31 + i) * 1.6 * s;
        ctx.save(); ctx.globalAlpha = k; ctx.translate(x + i * sz * 0.55 + jx, y + i * sz * 0.78 + jy); ctx.rotate(r + (i % 2 ? 0.12 : -0.08)); ctx.scale(p, p);
        ctx.font = `900 ${Math.round(sz)}px ${RO_JPG}`; ctx.fillStyle = 'rgba(20,0,30,.8)'; ctx.fillText('ゴ', 4 * s, 5 * s);
        ctx.lineJoin = 'round'; ctx.lineWidth = 8 * s; ctx.strokeStyle = '#1a0024'; ctx.strokeText('ゴ', 0, 0); ctx.lineWidth = 2.5 * s; ctx.strokeStyle = '#f5d0fe'; ctx.strokeText('ゴ', 0, 0);
        ctx.fillStyle = i % 2 ? '#c026d3' : '#9333ea'; ctx.fillText('ゴ', 0, 0); ctx.restore();
      }
    });
    // el nombre del golpe, que cae de golpe con letras de manga inclinadas
    const FT = 'italic 900 #px Impact, "Arial Black", "DejaVu Sans", sans-serif', fs = roFit(R.text, FT, 74 * s, VW * 0.86);
    const p = roC((el - 0.12) / 0.16), sc = p < 1 ? 2.2 - 1.2 * rkOut(p) : 1 + Math.max(0, 0.06 - (el - 0.28)) ;
    if (p > 0) {
      const ty = VH * 0.3;
      ctx.save(); ctx.globalAlpha = k * roC(p * 3); ctx.translate(VW / 2 - out * VW * 0.3, ty); ctx.rotate(-0.08); ctx.transform(1, 0, -0.25, 1, 0, 0); ctx.scale(sc, sc);
      ctx.font = FT.replace('#', fs); ctx.fillStyle = '#000'; ctx.fillText(R.text, 6 * s, 6 * s);
      ctx.lineJoin = 'round'; ctx.lineWidth = 15 * s; ctx.strokeStyle = '#fff'; ctx.strokeText(R.text, 0, 0);
      const gr = ctx.createLinearGradient(0, -fs / 2, 0, fs / 2); gr.addColorStop(0, '#fef08a'); gr.addColorStop(0.5, '#facc15'); gr.addColorStop(1, '#ea580c');
      roOutline(R.text, 0, 0, gr, '#2e1065', 7 * s);
      ctx.restore();
      const kana = RO_KANA[R.c.id];
      if (kana && el > 0.35) { ctx.globalAlpha = k * roC((el - 0.35) / 0.15); ctx.font = `900 ${Math.round(22 * s)}px ${RO_JPG}`; roOutline(kana, VW / 2 + Math.min(VW * 0.3, fs * 3), ty - fs * 0.62, '#fde047', '#2e1065', 5 * s); }
      if (R.sub && el > 0.4) { ctx.globalAlpha = k * roC((el - 0.4) / 0.2); ctx.font = `italic 800 ${Math.round(15 * s)}px "Segoe UI", sans-serif`; roOutline(R.sub, VW / 2, ty + fs * 0.7, '#fff', '#2e1065', 4 * s); }
    }
    ctx.restore();
  },

  // ------------------------------------------------------------ Minecraft: aviso de logro
  logro(R) {
    const { s, el, len } = R, w = Math.round(330 * s), h = Math.round(64 * s);
    const inn = rkOut(roC(el / 0.28)), out = roIn(roC((el - (len - 0.35)) / 0.35));
    const x = Math.round(VW - w - 16 * s + (1 - inn) * (w + 30 * s) + out * (w + 30 * s)), y = Math.round(Math.max(84, 80 * s));
    ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillStyle = '#000'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = '#212121'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#5a5a5a'; ctx.fillRect(x, y, w, 2); ctx.fillRect(x, y, 2, h); ctx.fillStyle = '#0e0e0e'; ctx.fillRect(x, y + h - 2, w, 2); ctx.fillRect(x + w - 2, y, 2, h);
    const ic = Math.round(44 * s); ctx.imageSmoothingEnabled = false; ctx.drawImage(roTnt(), x + Math.round(12 * s), y + Math.round((h - ic) / 2), ic, ic); ctx.imageSmoothingEnabled = true;
    ctx.font = `bold ${Math.round(17 * s)}px ${RO_MONO}`; const tx = x + Math.round(68 * s);
    ctx.fillStyle = '#3f3f15'; ctx.fillText('¡Logro conseguido!', tx + 2, y + 11 * s + 2); ctx.fillStyle = '#ffff55'; ctx.fillText('¡Logro conseguido!', tx, y + 11 * s);
    const nm = roNice(R), n = Math.floor(roC((el - 0.3) / 0.4) * nm.length + 0.001);
    ctx.fillStyle = '#3a3a3a'; ctx.fillText(nm.slice(0, n), tx + 2, y + 35 * s + 2); ctx.fillStyle = '#fff'; ctx.fillText(nm.slice(0, n), tx, y + 35 * s);
    ctx.restore();
  },

  // ------------------------------------------------------------ Balatro: la mano jugada con fichas × multi
  balatro(R) {
    const { s, el, len } = R, w = 300 * s, h = 116 * s, MF = `"m6x11","Cascadia Code",Consolas,"DejaVu Sans Mono",monospace`;
    const pop = rkBack(roC(el / 0.22)) * (1 - roIn(roC((el - (len - 0.3)) / 0.3))); if (pop <= 0.01) return;
    const cx = VW / 2, cy = R.cy + 12 * s, Q = R.Q || {}, C0 = 105 + (Q.extraChips || 0), M0 = (40 + (Q.extraMult || 0)) * (Q.balDouble ? 2 : 1);   // las mismas cuentas que la Escalera real (09-evoluciones)
    ctx.save(); ctx.translate(cx, cy); ctx.scale(pop, pop); ctx.rotate(Math.sin(game.t * 2.2) * 0.015);
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 4 * s, -h / 2 + 6 * s, w, h, 12 * s); ctx.fill();
    ctx.fillStyle = '#2a3a44'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 12 * s); ctx.fill(); ctx.strokeStyle = '#4b6572'; ctx.lineWidth = 2 * s; ctx.stroke();
    // nombre de la mano, con las letras que se mecen como en el juego
    const nm = roNice(R); ctx.font = `900 ${Math.round(Math.min(28 * s, (w - 20 * s) / Math.max(6, nm.length) / 0.62))}px ${MF}`;
    const [xs] = roLetters(nm, 0);
    [...nm].forEach((ch, i) => { const yy = -h / 2 + 28 * s + Math.sin(game.t * 5 + i * 0.6) * 1.6 * s; ctx.fillStyle = '#000'; ctx.fillText(ch, xs[i] + 2 * s, yy + 3 * s); ctx.fillStyle = '#fff'; ctx.fillText(ch, xs[i], yy); });
    ctx.font = `bold ${Math.round(12 * s)}px ${MF}`; ctx.fillStyle = '#9fb3bf'; ctx.fillText('nv. ' + (Q.level || 1), 0, -h / 2 + 50 * s);
    // fichas y multi que cuentan hacia arriba
    const cp = roC((el - 0.2) / 0.35), mp = roC((el - 0.45) / 0.3), chips = Math.round(C0 * cp), mult = Math.round(M0 * mp);
    if (mp >= 1) for (let i = 0; i < 9; i++) {   // llamas sobre la multi cuando el total es grande
      const fx = 74 * s + (i - 4) * 9 * s, fh = (16 + roHash(i) * 20 + Math.sin(game.t * 12 + i) * 5) * s;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.85; ctx.drawImage(rkGlowSpr(i % 2 ? '255,120,40' : '255,200,60'), fx - 7 * s, -h / 2 + 64 * s - fh, 14 * s, fh * 1.3); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    const box = (bx, col, t, bump) => { const bs = 1 + bump * 0.18; ctx.save(); ctx.translate(bx, 14 * s); ctx.scale(bs, bs); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(-55 * s + 2 * s, -21 * s + 4 * s, 110 * s, 42 * s, 8 * s); ctx.fill();
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-55 * s, -21 * s, 110 * s, 42 * s, 8 * s); ctx.fill(); ctx.font = `900 ${Math.round(30 * s)}px ${MF}`; ctx.fillStyle = '#000'; ctx.fillText(t, 2 * s, 2 * s); ctx.fillStyle = '#fff'; ctx.fillText(t, 0, 0); ctx.restore(); };
    box(-79 * s, '#0093ff', String(chips), cp > 0 && cp < 1 ? 0.5 : 0); box(79 * s, '#fe5f55', String(mult), mp > 0 && mp < 1 ? 0.5 : 0);
    ctx.font = `900 ${Math.round(28 * s)}px ${MF}`; ctx.fillStyle = '#fe5f55'; ctx.fillText('×', 0, 14 * s);
    ctx.restore();
    if (el > 0.8) {   // total
      const tp = rkBack(roC((el - 0.8) / 0.2)); ctx.save(); ctx.translate(cx, cy + h / 2 * pop + 22 * s); ctx.scale(tp * pop, tp * pop);
      ctx.font = `900 ${Math.round(24 * s)}px ${MF}`; const tot = String(C0 * M0); ctx.fillStyle = '#000'; ctx.fillText(tot, 2 * s, 3 * s); ctx.fillStyle = '#fff'; ctx.fillText(tot, 0, 0); ctx.restore();
    }
  },

  // ------------------------------------------------------------ Hollow Knight: título de jefe con su adorno
  hk(R) {
    const { s, el, len } = R, k = Math.min(rkOut(roC(el / 0.45)), 1 - roC((el - (len - 0.55)) / 0.55)); if (k <= 0) return;
    const cy = R.cy, big = roNice(R).toUpperCase().split('').join(' '), FT = '600 #px "Trajan Pro", Cinzel, Georgia, "DejaVu Serif", serif';
    const fs = roFit(big, FT, 44 * s, VW - 60 * s);
    ctx.save(); ctx.globalAlpha = k;
    const v = ctx.createLinearGradient(0, cy - 90 * s, 0, cy + 80 * s); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.5, 'rgba(0,0,0,.6)'); v.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = v; ctx.fillRect(0, cy - 90 * s, VW, 170 * s);
    ctx.font = `italic ${Math.round(18 * s)}px Georgia, "DejaVu Serif", serif`; ctx.fillStyle = 'rgba(235,240,248,.85)'; ctx.fillText(R.name, VW / 2, cy - fs * 1.05);
    ctx.font = FT.replace('#', fs); ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 12 * s; ctx.fillStyle = '#f5f7fb'; ctx.fillText(big, VW / 2, cy - 4 * s + (1 - k) * 6 * s); ctx.shadowBlur = 0;
    // adorno: la raya crece desde el centro, con remolinos en las puntas y el rombo
    const L = Math.min(VW * 0.32, 240 * s) * rkOut(roC((el - 0.15) / 0.6)), ay = cy + fs * 0.85, X = VW / 2;
    ctx.strokeStyle = 'rgba(240,244,250,.92)'; ctx.fillStyle = 'rgba(240,244,250,.92)'; ctx.lineWidth = 1.6 * s;
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(X + d * 14 * s, ay); ctx.lineTo(X + d * L, ay); ctx.stroke();
      if (L > 60 * s) { ctx.beginPath(); ctx.moveTo(X + d * 60 * s, ay); ctx.quadraticCurveTo(X + d * 90 * s, ay + 12 * s, X + d * Math.min(L, 120 * s), ay); ctx.stroke(); }
      if (L > 200 * s) { const ex = X + d * L; ctx.beginPath(); ctx.moveTo(ex, ay); ctx.bezierCurveTo(ex + d * 25 * s, ay, ex + d * 32 * s, ay - 14 * s, ex + d * 20 * s, ay - 18 * s); ctx.bezierCurveTo(ex + d * 10 * s, ay - 21 * s, ex + d * 6 * s, ay - 10 * s, ex + d * 15 * s, ay - 8 * s); ctx.stroke(); }
    }
    ctx.beginPath(); ctx.moveTo(X, ay - 9 * s); ctx.lineTo(X + 9 * s, ay); ctx.lineTo(X, ay + 9 * s); ctx.lineTo(X - 9 * s, ay); ctx.closePath(); ctx.fill();
    if (R.sub) { ctx.font = `italic ${Math.round(14 * s)}px Georgia, serif`; ctx.fillStyle = 'rgba(220,226,236,.8)'; ctx.fillText(R.sub, VW / 2, ay + 22 * s); }
    ctx.restore();
  },

  // ------------------------------------------------------------ Gurren Lagann: rótulo de manga gigante
  manga(R) {
    const { s, el, len } = R, k = 1 - roC((el - (len - 0.3)) / 0.3), cx = VW / 2, cy = VH / 2, r0 = Math.min(VW, VH) * 0.3;
    ctx.save();
    // líneas de concentración (dejan libre el centro, donde está el personaje)
    ctx.globalAlpha = 0.8 * k * roC(el / 0.1);
    for (let i = 0; i < 90; i++) { const a = i * TAU / 90 + roHash(i) * 0.05, rr = r0 * (1 + roHash(i + Math.floor(game.t * 20)) * 0.5); ctx.strokeStyle = i % 3 ? 'rgba(0,0,0,.9)' : 'rgba(110,255,120,.9)'; ctx.lineWidth = (1 + roHash(i + 9) * 4) * s; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); ctx.lineTo(cx + Math.cos(a) * VW, cy + Math.sin(a) * VW); ctx.stroke(); }
    ctx.globalAlpha = k;
    // texto en dos líneas que entran de golpe
    const t = R.text.replace(/[¡!]/g, '').trim(), sp = t.lastIndexOf(' '), l1 = sp > 0 ? t.slice(0, sp) : t, l2 = sp > 0 ? t.slice(sp + 1) + '!!' : '';
    const FT = 'italic 900 #px Impact, "Arial Black", "DejaVu Sans", sans-serif', fs = roFit(l1, FT, 84 * s, VW * 0.8);
    const gr = ctx.createLinearGradient(0, -fs / 2, 0, fs / 2); gr.addColorStop(0, '#fff7ae'); gr.addColorStop(0.45, '#ff4d2e'); gr.addColorStop(1, '#8b0000');
    const line = (txt, dx, dy, delay, size) => { const p = roC((el - delay) / 0.14); if (!p) return; const sc = 2.4 - 1.4 * rkOut(p);
      ctx.save(); ctx.translate(cx + dx, VH * 0.22 + dy); ctx.rotate(-0.12); ctx.scale(sc, sc); ctx.font = FT.replace('#', size); ctx.fillStyle = '#000'; ctx.fillText(txt, 7 * s, 7 * s);
      ctx.lineJoin = 'round'; ctx.lineWidth = 13 * s; ctx.strokeStyle = '#fff'; ctx.strokeText(txt, 0, 0); roOutline(txt, 0, 0, gr, '#000', 6 * s); ctx.restore(); };
    line(l1, -20 * s, 0, 0.04, fs); if (l2) line(l2, 50 * s, fs * 0.92, 0.18, fs * 1.12);
    if (R.c.id === 'taladro' && el > 0.25) { ctx.font = `900 ${Math.round(26 * s)}px ${RO_JPG}`; [...'ギガドリルブレイク'].forEach((ch, i) => { const p = roC((el - 0.25 - i * 0.03) / 0.1); if (p) { ctx.globalAlpha = k * p; roOutline(ch, VW - 34 * s, VH * 0.3 + i * 30 * s, '#7dff8a', '#000', 5 * s); } }); }
    ctx.globalAlpha = k * roC((el - 0.5) / 0.2); ctx.font = `italic 700 ${Math.round(17 * s)}px Georgia, serif`;
    roOutline(R.sub || '«¿Quién demonios te crees que soy?»', cx, VH * 0.9, '#fff', '#000', 5 * s);
    ctx.restore();
  },

  // ------------------------------------------------------------ Toho: título de película de Godzilla
  toho(R) {
    const { s, el, len } = R, k = Math.min(roC(el / 0.2), 1 - roC((el - (len - 0.4)) / 0.4)); if (k <= 0) return;
    const cy = R.cy + 6 * s, kana = R.c.id === 'mechakaiju' ? 'メカゴジラ' : 'ゴジラ', H = 150 * s;
    const flick = 0.85 + 0.15 * roHash(Math.floor(game.t * 24));   // parpadeo de proyector antiguo
    ctx.save(); ctx.globalAlpha = k;
    const bg = ctx.createLinearGradient(0, cy - H / 2, 0, cy + H / 2); bg.addColorStop(0, 'rgba(0,0,0,0)'); bg.addColorStop(0.2, 'rgba(0,0,0,.85)'); bg.addColorStop(0.8, 'rgba(0,0,0,.85)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg; ctx.fillRect(0, cy - H / 2, VW, H);
    // katakana enorme que se acerca despacio
    const fs = Math.min(86 * s, VW * 0.8 / kana.length), z = 1.08 - 0.08 * rkOut(roC(el / 1.2));
    ctx.save(); ctx.translate(VW / 2, cy - 14 * s); ctx.scale(z, z); ctx.globalAlpha = k * flick;
    ctx.font = `900 ${Math.round(fs)}px ${RO_JPG}`; ctx.lineJoin = 'round';
    ctx.lineWidth = 10 * s; ctx.strokeStyle = '#fff'; ctx.strokeText(kana, 0, 0);
    const gr = ctx.createLinearGradient(0, -fs / 2, 0, fs / 2); gr.addColorStop(0, '#ff6a3d'); gr.addColorStop(1, '#a50f0f'); ctx.fillStyle = gr; ctx.fillText(kana, 0, 0);
    ctx.restore();
    // la ulti en letras espaciadas
    ctx.globalAlpha = k * roC((el - 0.35) / 0.3); ctx.font = `700 ${Math.round(15 * s)}px Georgia, "DejaVu Serif", serif`; ctx.fillStyle = '#f3f4f6';
    ctx.fillText(roNice(R).toUpperCase().split('').join(' '), VW / 2, cy + fs * 0.55);
    // grano y rayas de película
    ctx.globalAlpha = k * 0.35; ctx.fillStyle = '#fff';
    for (let i = 0; i < 40; i++) { const hh = roHash(i + Math.floor(game.t * 24) * 7); ctx.fillRect(hh * VW, cy - H / 2 + roHash(i * 3 + Math.floor(game.t * 24)) * H, 1.5, 1.5); }
    const sx = roHash(Math.floor(game.t * 12)) * VW; ctx.globalAlpha = k * 0.25; ctx.fillRect(sx, cy - H / 2, 1, H);
    ctx.restore();
  },
});
