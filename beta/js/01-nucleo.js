'use strict';

// =============================================================== utilidades
const ctxPropio = Motor.crea(document.getElementById('c')), cv = document.getElementById('c');
const mainCtx = ctxPropio || cv.getContext('2d', { alpha: false });   // el lienzo no es transparente: el navegador lo junta con la página más deprisa
let ctx = mainCtx;
let VW = 0, VH = 0, DPR = 1, ZOOM = 1;
let sueloParte = 0;   // qué mitad del suelo se está pintando (suelos.js): 0 todo, 1 solo lo fijo, 2 solo lo que se mueve
// móvil: pantalla táctil sin ratón → joystick, apuntado y disparo automáticos, y la cámara un poco más alejada
let MOBILE = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
// En el móvil no hay ratón ni teclas: las descripciones nombran los botones de la pantalla.
const DEDOS = [[/con la tecla (?:<b>)?C(?:<\/b>)?/g, 'con su propio botón'], [/\(R, la rueda del ratón o del 1 al \d\)/g, '(botón de cambiar)'], [/\bdel clic derecho/g, 'de la habilidad'], [/\(?tecla (C|Q|R|V)\)?/g, 'botón $1'], [/(?:el |con el |con )?clic derecho mantenido/gi, 'mantén el botón de habilidad'], [/ ?\(?(?:o|\/) ?Espacio\)?/g, ''], [/Mantén (?:el )?clic derecho/g, 'Mantén el botón de habilidad'], [/\b[Cc]on (?:el )?clic derecho/g, 'con la habilidad'], [/(el )?\b[Cc]lic derecho/g, 'el botón de habilidad'], [/Mantén el clic/g, 'Mantén el botón de ataque'], [/Haz clic/g, 'Toca el ataque'], [/haz clic/g, 'toca el ataque'], [/(el )?\bclic( izquierdo)?/g, 'el botón de ataque'], [/\b(la|con|otra) Q\b/g, '$1 ulti'], [/\(Q\)/g, '(ulti)'], [/\bQ:/g, 'Ulti:'], [/\bcon (?:la )?C\b/g, 'con la segunda técnica'], [/\bEspacio\b/g, 'la habilidad'], [/([Mm])ueve el ratón/g, '$1ueve el dedo'], [/([Pp])ulsa Q\b/g, '$1ulsa la ulti'], [/\bcon el ratón/g, 'con el dedo'], [/(siguiendo|sigue|siguen) el ratón/g, '$1 tu dedo'], [/\b[Cc]lic sobre/g, 'toca'], [/\bal ratón/g, 'a donde apuntas'], [/hacia el ratón/g, 'hacia donde apuntas']];
const dedos = s => { if (MOBILE && typeof s === 'string') for (const [a, b] of DEDOS) s = s.replace(a, b); return s; };
let NITIDEZ = 1;   // parte de los píxeles de la pantalla que se dibujan: baja sola si el equipo no llega (nitidezAuto, 15-online.js) o la fija el ajuste «Nitidez»
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2) * NITIDEZ;
  ZOOM = MOBILE ? Math.max(0.5, Math.min(1, Math.min(window.innerWidth, window.innerHeight) / 620)) : 1;
  VW = window.innerWidth / ZOOM; VH = window.innerHeight / ZOOM;
  if (typeof dhPanelW === 'function') VW -= dhPanelW() / ZOOM;   // Reino Helado: la tienda ocupa la derecha (glaciar.js)
  cv.width = Math.floor(window.innerWidth * DPR); cv.height = Math.floor(window.innerHeight * DPR);
}
window.addEventListener('resize', resize);
resize();

const WORLD = { w: 3200, h: 3200 };
const FIGHT_LEN = 25, REST_LEN = 7, BOSS_EVERY = 5, MAX_ENEMIES = 400;
const ULT_KILLS = 70;      // enemigos que hay que eliminar para cargar la ulti
const TAU = Math.PI * 2;
// imágenes de img/ (dibujos hechos fuera del código): devuelve la imagen cuando ya ha cargado, si no null (y no se dibuja nada)
const IMG_FILES = [];   // solo se piden las que estén aquí (como sonidos/lista.js): una que falte daría un error 404
const IMGS = {};
function imgGet(name) { if (!IMG_FILES.includes(name)) return null; let im = IMGS[name]; if (!im) { im = IMGS[name] = new Image(); im.onerror = () => { im.bad = true; }; im.src = 'img/' + name + '.png'; } return im.complete && !im.bad && im.naturalWidth ? im : null; }
// Un archivo del juego como Blob, para abrir la imagen fuera del hilo principal. Desde el disco (file://) solo puede el programa de escritorio; si no se puede, null
const PUEDE_BLOB = !!(window.createImageBitmap && window.fetch && (location.protocol.startsWith('http') || window.ASEDIO_PC));
function bajaBlob(url) { if (location.protocol.startsWith('http')) return fetch(url).then(r => { if (!r.ok) throw Error(r.status); return r.blob(); }); return new Promise((si, no) => { const x = new XMLHttpRequest(); x.open('GET', url); x.responseType = 'blob'; x.onload = () => x.response && x.response.size ? si(x.response) : no(Error('vacío')); x.onerror = () => no(Error('no se puede leer')); x.send(); }); }
const FRETS = ['#22c55e', '#ef4444', '#facc15', '#3b82f6', '#f97316'];
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const d2 = (ax, ay, bx, by) => { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; };
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const fmtTime = s => { s = Math.floor(s); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const pct = v => (Math.round(v * 1000) / 10) + '%';
const $ = id => document.getElementById(id);
let ensayando = false;   // true mientras la pantalla de carga ensaya una partida de mentira (precarga.js): ni se guarda ni suena nada
function store(key, val) {
  if (ensayando && val !== undefined) return null;
  try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) { return null; }
  return null;
}
// reinicio del progreso: al cambiar la versión de guardado se borran monedas, personajes, logros y récords (los ajustes se quedan)
const SAVE_VER = '3';
(function resetProgress() {
  try {
    if (localStorage.getItem('asedio_ver') === SAVE_VER) return;
    const keep = new Set(['asedio_opciones', 'asedio_mute', 'asedio_auto', 'asedio_modo']);
    const del = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('asedio_') && !keep.has(k)) del.push(k); }
    for (const k of del) localStorage.removeItem(k);
    localStorage.setItem('asedio_ver', SAVE_VER);
  } catch (e) {}
})();
function withCtx(c2, fn) { const old = ctx; ctx = c2; try { fn(); } finally { ctx = old; } }

// =============================================================== sonido (sintetizado, sin archivos)
const SFX = { ctx: null, muted: store('asedio_mute') === '1', last: {}, noise: null };
function audio() {
  if (SFX.muted || ensayando) return null;
  try {
    if (!SFX.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      SFX.ctx = new AC();
      const len = SFX.ctx.sampleRate;
      SFX.noise = SFX.ctx.createBuffer(1, len, SFX.ctx.sampleRate);
      const d = SFX.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (SFX.ctx.state === 'suspended') SFX.ctx.resume();
    return SFX.ctx;
  } catch (e) { return null; }
}
function T0() {}
function unlockAudio() { const a = audio(); if (a && a.state !== 'running') { try { a.resume(); } catch (e) {} } }
for (const ev of ['pointerdown', 'keydown', 'touchstart']) window.addEventListener(ev, unlockAudio, { capture: true });
function tone(a, type, f0, f1, dur, vol, when, filterHz, attack=0) {
  const t = a.currentTime + (when || 0);
  const o = a.createOscillator(), g = a.createGain(), j = SFX.jit || 1; f0 *= j; f1 *= j; if (j !== 1 && !filterHz && (type === 'square' || type === 'sawtooth')) filterHz = 4200;   // cada vez un pelo distinto y sin zumbido agrio
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const peak=Math.max(0.00011, vol * OPT.vol / 70);
  if(attack>0){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+Math.min(dur*.7,attack))}
  else g.gain.setValueAtTime(peak,t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let last = o;
  if (filterHz) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filterHz; o.connect(f); last = f; }
  last.connect(g); g.connect(SFX.out || a.destination);
  o.start(t); o.stop(t + dur + 0.03);
  if (SFX.gordo && dur > .035) tonoCuerpo(a, type, f0, f1, dur, peak, t, last, attack);
}
// segunda capa de un sonido suelto (156-sonido.js la enciende): otra voz un pelo desafinada, una octava abajo en los graves y brillo de campana en los agudos
function tonoCuerpo(a, type, f0, f1, dur, peak, t, last, attack) {
  const voz = (tp, k, v, d, det) => { const o = a.createOscillator(), g = a.createGain(), at = attack > 0 ? Math.min(d * .7, attack) : .003; o.type = tp; o.detune.value = det; o.frequency.setValueAtTime(f0 * k, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1 * k), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(Math.max(.00011, peak * v), t + at); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); if (tp === 'sawtooth' || tp === 'square') { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(Math.min(5200, f0 * 7 + 500), t); f.frequency.exponentialRampToValueAtTime(Math.max(240, f1 * 2.4), t + d); g.connect(f); f.connect(SFX.out || a.destination); } else g.connect(SFX.out || a.destination); o.start(t); o.stop(t + d + .03); };
  if (type === 'sine' || type === 'triangle') { if (f0 > 420) voz('sine', 2.76, .22, dur * .45, 0); voz(type, 1, .5, dur, 9); if (f0 < 260) voz('sine', .5, .7, dur * 1.15, 0); }
  else { voz(type, 1, .55, dur, 11); voz('triangle', .5, .6, dur * 1.1, -6); }
}
function noiseBurst(a, dur, vol, type, freq, when, attack=0) {
  const t = a.currentTime + (when || 0);
  const s = a.createBufferSource(); s.buffer = SFX.noise; s.loop = true;
  const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq;
  if (SFX.gordo && dur > .05) { const k = type === 'highpass' ? .75 : 1.55; f.frequency.setValueAtTime(Math.min(15000, freq * k), t); f.frequency.exponentialRampToValueAtTime(Math.max(60, freq * (type === 'highpass' ? 1.25 : .55)), t + dur); if (type === 'bandpass' && f.Q.value === 1) f.Q.value = .8; s.playbackRate.value = .85 + Math.random() * .3; }   // el aire se mueve, no es un siseo quieto
  const g = a.createGain();
  const peak=Math.max(0.00011, vol * OPT.vol / 70);
  if(attack>0){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+Math.min(dur*.7,attack))}
  else g.gain.setValueAtTime(peak,t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(SFX.out || a.destination);
  s.start(t); s.stop(t + dur + 0.03);
}
const SOUNDS = {
  rifle:  ['square',   360, 140, 0.06, 0.03],
  shotgun:['sawtooth', 220,  50, 0.14, 0.05],
  magic:  ['sine',     700, 900, 0.18, 0.035],
  dart:   ['triangle', 1200, 700, 0.05, 0.02],
  ink:    ['sine',     260, 520, 0.06, 0.03],
  knife:  ['triangle', 900, 1500, 0.05, 0.015],
  boomer: ['triangle', 300, 500, 0.12, 0.025],
  sword:  ['sawtooth', 700, 200, 0.06, 0.025],
  spin:   ['sine',     300, 900, 0.12, 0.03],
  hit:    ['triangle', 320, 140, 0.04, 0.02],
  kill:   ['triangle', 520,  90, 0.09, 0.03],
  hurt:   ['sawtooth', 170,  60, 0.20, 0.07],
  pickup: ['sine',     660,1320, 0.10, 0.05],
  gem:    ['sine',     900,1300, 0.04, 0.015],
  level:  ['sine',     440,1100, 0.40, 0.07],
  reload: ['square',   200, 300, 0.07, 0.025],
  zap:    ['sawtooth',1400, 180, 0.14, 0.035],
  boom:   ['sawtooth', 130,  30, 0.35, 0.07],
  claw:   ['sawtooth', 380,  90, 0.09, 0.035],
  spit:   ['sine',     520, 260, 0.10, 0.02],
  bossShot:['square',  240, 120, 0.12, 0.02],
  throw:  ['triangle', 260, 520, 0.12, 0.03],
  kick:   ['sine',     150,  45, 0.14, 0.13],
  ready:  ['sine',     660, 990, 0.15, 0.04],
  wall:   ['square',   110,  70, 0.15, 0.05],
  pan:    ['square',   500, 480, 0.18, 0.04],
  card:   ['triangle', 1400, 2200, 0.05, 0.018],
  mech:   ['square',   180,  70, 0.07, 0.035],
  paint:  ['sine',     240, 120, 0.09, 0.04],
  coin:   ['square',   988, 1319, 0.12, 0.03],
  bite:   ['sawtooth', 260,  70, 0.08, 0.045],
  flame:  ['sawtooth', 90,  60, 0.1, 0.012],
};
let curAttacker = null, curEnemyStep = null;   // quién está atacando ahora mismo (para devolver el daño)
// campanita al matar: sube de tono con la racha (escala pentatónica), muy suave
function killChime(n) {
  const a = audio(); if (!a) return; const now = a.currentTime; if (SFX.lastChime && now - SFX.lastChime < 0.05) return; SFX.lastChime = now;
  const sc = [0, 2, 4, 7, 9], f = 523 * Math.pow(2, (sc[(n - 1) % 5] + 12 * Math.floor((n - 1) / 5)) / 12);
  try { tone(a, 'sine', f, f * 1.01, 0.12, 0.022); tone(a, 'triangle', f * 2, f * 2, 0.07, 0.008); } catch (e) { }
}
function sndHash(id) { let h = 7; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 100003; return (h % 1000) / 1000; }
// voces de los rayos (frecuencias, forma de onda, filtro, vibrato...)
const BEAM_VOICE = {
  kaiju: { fr: [45, 68, 90], wave: 'sawtooth', cut: 900, lfo: 7, lfoAmt: 6, vol: 0.11 },                          // rugido atómico grave
  mechakaiju: { fr: [110, 220, 333], wave: 'square', cut: 2600, flt: 'bandpass', q: 3, lfo: 18, lfoAmt: 10, noise: 0.4 },   // metálico y chirriante
  miku: { fr: [262, 330, 392], wave: 'triangle', cut: 2200, lfo: 6, lfoAmt: 12, noise: 0.05, vol: 0.05 },   // acorde suave
  visor: { fr: [98, 147, 196], wave: 'sawtooth', cut: 1100, lfo: 9, lfoAmt: 5, noise: 0.35, vol: 0.08 },                 // zumbido óptico grave (antes era muy agudo)
  paragon: { fr: [130, 195], wave: 'square', cut: 900, flt: 'bandpass', q: 2, lfo: 14, lfoAmt: 6, noise: 0.2, vol: 0.06 }, // visión térmica: chisporroteo grave
  broly: { fr: [55, 82, 110], wave: 'sawtooth', cut: 800, lfo: 5, lfoAmt: 8, noise: 0.8, vol: 0.11 },                     // rugido verde
  vegeta: { fr: [110, 165, 220], wave: 'sawtooth', cut: 1600, rise: 1.5, noise: 0.5 },                                     // Final Flash que sube
  coloso: { fr: [73, 110], wave: 'square', cut: 700, lfo: 3, lfoAmt: 4, noise: 0.3 },                                       // rayo del gigante de hierro
  mecamaru: { fr: [82, 123, 164], wave: 'square', cut: 1300, flt: 'bandpass', q: 1.5, lfo: 11, lfoAmt: 6, noise: 0.25 },   // cañón de concentración
  peacemaker: { fr: [123, 185], wave: 'triangle', cut: 1500, lfo: 16, lfoAmt: 10, noise: 0.3 },
  cazaespectros: { fr: [65, 98], wave: 'sawtooth', cut: 1200, lfo: 20, lfoAmt: 12, crackle: true, noise: 0.6 },            // lanzaprotones
  infinito: { fr: [61, 92, 122], wave: 'sine', cut: 900, lfo: 2, lfoAmt: 10, noise: 0.4, vol: 0.1 },
  guerrero: { fr: [150, 225], wave: 'triangle', cut: 2200, rise: 3, noise: 0.6 },                                   // onda de energía que sube
  tronador: { fr: [80, 120], wave: 'sawtooth', cut: 3500, flt: 'highpass', crackle: true, noise: 1 },               // electricidad
  taladro: { fr: [55, 110, 165], wave: 'sawtooth', cut: 1200, lfo: 25, lfoAmt: 20 },                                // taladro gigante
  tinta: { fr: [90, 135], wave: 'sine', cut: 700, lfo: 4, lfoAmt: 15, noise: 1.2 },                                 // chorro líquido
  isaac: { fr: [70, 105], wave: 'sawtooth', cut: 1000, lfo: 9, lfoAmt: 8 },
};
const BEAM_VOICES = [
  { fr: [62, 93, 124], wave: 'sawtooth', cut: 1400 },
  { fr: [147, 220], wave: 'triangle', cut: 1800, lfo: 12, lfoAmt: 8, noise: 0.5 },
  { fr: [110, 165, 220], wave: 'square', cut: 1300, noise: 0.3 },
  { fr: [165, 247], wave: 'sine', cut: 1800, lfo: 8, lfoAmt: 10, noise: 0.6 },
  { fr: [49, 73], wave: 'sawtooth', cut: 700, lfo: 4, lfoAmt: 5, noise: 0.9, vol: 0.11 },
  { fr: [98, 196], wave: 'square', cut: 1000, flt: 'bandpass', q: 2, crackle: true, noise: 0.4 },
  { fr: [131, 156, 196], wave: 'triangle', cut: 1500, rise: 1.3, noise: 0.3 },
  { fr: [82, 87], wave: 'sawtooth', cut: 1200, lfo: 25, lfoAmt: 3, noise: 0.5 },
];
// sonido del kamehameha mientras se carga (sube de tono y se corta al soltar)
function kiChargeSound(on) {
  const a = audio(); if (!a) return;
  if (SFX.ki) { try { const t = a.currentTime; SFX.ki.g.gain.cancelScheduledValues(t); SFX.ki.g.gain.setValueAtTime(SFX.ki.g.gain.value, t); SFX.ki.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); for (const o of SFX.ki.os) o.stop(t + 0.15); } catch (e) { } SFX.ki = null; }
  if (!on) return;
  try {
    const t = a.currentTime, g = a.createGain(), f = a.createBiquadFilter(), os = [];
    f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(3500, t + 3);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05 * OPT.vol / 70 + 0.0002, t + 0.3); g.gain.exponentialRampToValueAtTime(0.09 * OPT.vol / 70 + 0.0002, t + 3);
    for (const [ty, f0, f1] of [['sawtooth', 90, 340], ['triangle', 180, 680], ['sine', 45, 170]]) { const o = a.createOscillator(); o.type = ty; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + 3); const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 7; lg.gain.value = f0 * 0.04; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + 8); o.connect(f); o.start(t); o.stop(t + 8); os.push(o, lfo); }
    const n = a.createBufferSource(), ng = a.createGain(); n.buffer = SFX.noise; n.loop = true; ng.gain.value = 0.5; n.connect(ng); ng.connect(f); n.start(t); n.stop(t + 8); os.push(n);
    f.connect(g); g.connect(SFX.out || a.destination); SFX.ki = { g, os };
  } catch (e) { }
}
function sfx(type, arg) {
  if (ensayando) { if (SFX.ctx && !SFX.muted && type !== 'voice') try { auSfx(type, arg); } catch (e) { } return; }   // solo lo deja calculado
  if (net.role === 'host' && game) netRecordSfx(type, arg);
  if (P && me && P !== me && PERSONAL_SFX.has(type)) return;   // los avisos personales del otro jugador no suenan aquí
  if (type === 'voice') { sayLine(arg); return; }   // frase mítica con voz sintetizada
  const a = audio(); if (!a) return;
  SFX.jit = OPT.snd === 'clasico' ? 1 : 0.965 + Math.random() * 0.07;
  if (typeof auSfx === 'function' && auSfx(type, arg)) return;   // sonido por capas (156-sonido.js)
  if (typeof Escena!=='undefined' && Escena.sound(type,a,arg)) return;
  if (SFX_EXTRA[type]) { SFX.gordo = OPT.snd !== 'clasico'; const mz = Mezcla.pide(type), v0 = OPT.vol; if (!mz) return; if (SFX.gordo && typeof AU_NIVEL !== 'undefined' && AU_NIVEL[type]) OPT.vol = v0 * AU_NIVEL[type]; OPT.vol *= mz.v; try { SFX_EXTRA[type](a); } catch (e) { } OPT.vol = v0; SFX.gordo = false; return; }
  try {
    const now = a.currentTime;
    if (SFX.last[type] && now - SFX.last[type] < 0.045) return;
    SFX.last[type] = now;
    if (type === 'hat') { noiseBurst(a, 0.05, 0.03, 'highpass', 7000); return; }
    if (type === 'dash') { noiseBurst(a, 0.25, 0.08, 'bandpass', 900); return; }
    if (type === 'smoke') { noiseBurst(a, 0.6, 0.08, 'lowpass', 700); return; }
    if (type === 'strum') {
      const base = arg === 'perfect' ? 164.8 : arg === 'miss' ? 73.4 : 82.4;
      [1, 1.5, 2].forEach(m => tone(a, 'sawtooth', base * m, base * m * 0.99, 0.38, 0.03, 0, arg === 'perfect' ? 3200 : 1700));
      noiseBurst(a, 0.06, 0.04, 'highpass', 3000);
      return;
    }
    if (type === 'bass') { const prog = [82.4, 82.4, 98, 110, 82.4, 82.4, 123.5, 110]; const f = prog[arg % 8]; tone(a, 'triangle', f, f, 0.32, 0.07); tone(a, 'sawtooth', f * 2, f * 2, 0.12, 0.012, 0, 900); return; }
    if (type === 'saw') { tone(a, 'sawtooth', 95, 110, 0.12, 0.03, 0, 1800); noiseBurst(a, 0.1, 0.03, 'bandpass', 1400); return; }
    if (type === 'saber') { tone(a, 'sawtooth', 110, 160, 0.22, 0.05, 0, 900); tone(a, 'sine', 220, 330, 0.18, 0.04); noiseBurst(a, 0.12, 0.03, 'bandpass', 1500); return; }
    if (type === 'dig') { noiseBurst(a, 0.25, 0.09, 'lowpass', 450); tone(a, 'sine', 90, 50, 0.2, 0.05); return; }
    if (type === 'flame') { noiseBurst(a, 0.12, 0.05, 'lowpass', 900); return; }
    if (type === 'frost') { noiseBurst(a, 0.1, 0.04, 'highpass', 4500); tone(a, 'sine', 2600 + Math.random() * 600, 3200, 0.05, 0.008); return; }
    if (type === 'howl') { tone(a, 'sine', 300, 620, 0.5, 0.06); tone(a, 'sine', 620, 420, 0.9, 0.06, 0.5); tone(a, 'triangle', 310, 640, 0.5, 0.025, 0.02); return; }
    if (type === 'slot') { for (let i = 0; i < 9; i++) tone(a, 'square', 600 + (i % 3) * 120, 600 + (i % 3) * 120, 0.04, 0.025, i * 0.1, 2400); return; }
    if (type === 'jackpot') { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(a, 'square', f, f, 0.16, 0.035, i * 0.09, 3200)); for (let i = 0; i < 12; i++) tone(a, 'triangle', 1800 + Math.random() * 900, 2400, 0.05, 0.02, 0.6 + i * 0.05); return; }
    if (type === 'pillar') { noiseBurst(a, 1.3, 0.16, 'lowpass', 900); tone(a, 'sawtooth', 70, 160, 1.1, 0.07, 0, 700); noiseBurst(a, 0.8, 0.06, 'highpass', 2500, 0.15); return; }
    if (type === 'whistle') { tone(a, 'sine', 2100, 2300, 0.18, 0.04); tone(a, 'sine', 2300, 2000, 0.22, 0.04, 0.2); return; }
    if (type === 'note') { const sc = [330, 392, 440, 494, 587]; tone(a, 'triangle', sc[arg % 5], sc[arg % 5], 0.16, 0.04); return; }
    if (type === 'ult') {
      const T = (ty, f0, f1, d, v, w, flt) => tone(a, ty, f0, f1, d, v, w || 0, flt), N = (d, v, ty, f, w) => noiseBurst(a, d, v, ty, f, w || 0);
      switch (arg) {
        case 'recluta': N(1.2, 0.08, 'bandpass', 600); T('sine', 200, 900, 1.0, 0.05); T('sine', 300, 1350, 1.0, 0.03, 0.1); break;          // portal
        case 'escopetera': N(1.0, 0.1, 'lowpass', 500); T('sawtooth', 180, 60, 1.0, 0.07, 0, 800); break;                                   // rugido de dragón
        case 'mago': T('sine', 1500, 200, 1.1, 0.05); N(0.6, 0.08, 'lowpass', 400, 1.0); break;                                             // meteorito
        case 'kaiju': N(2.2, 0.25, 'lowpass', 500); T('sawtooth', 80, 25, 2.0, 0.12, 0, 600); break;                                         // explosión atómica
        case 'rockera': [82, 98, 110].forEach((f, i) => [1, 1.5, 2].forEach(m => T('sawtooth', f * m, f * m, 0.45, 0.03, i * 0.25, 2200))); break; // riff
        case 'mono': for (let i = 0; i < 6; i++) T('square', 900 + i * 80, 1400, 0.08, 0.03, i * 0.07, 3000); break;                         // chillidos
        case 'sombra': T('sine', 55, 50, 1.5, 0.1); T('triangle', 880, 880, 1.2, 0.03, 0.3); break;                                         // campana oscura
        case 'tinta': T('sine', 300, 1200, 0.35, 0.05); T('sine', 1200, 250, 0.4, 0.05, 0.35); break;                                        // silbato de dibujo animado
        case 'centella': N(1.0, 0.1, 'bandpass', 1500); T('sine', 200, 1600, 0.8, 0.04); break;                                             // remolino
        case 'caballerito': N(0.3, 0.06, 'highpass', 4000); [523, 659, 784].forEach((f, i) => T('triangle', f, f, 1.0, 0.025, i * 0.08)); break; // acero y coro
        case 'espina': for (let i = 0; i < 8; i++) N(0.06, 0.05, 'highpass', 5000, i * 0.05); T('sine', 1800, 600, 0.4, 0.03); break;          // agujas
        case 'chef': T('sine', 1568, 1568, 0.9, 0.06); T('sine', 1568, 1568, 0.9, 0.06, 0.35); break;                                       // campanita de cocina
        case 'forjadora': T('sawtooth', 100, 400, 1.0, 0.04, 0, 1500); T('sine', 400, 800, 0.9, 0.04, 0.1); break;                           // energía creciente
        case 'titan': N(1.2, 0.1, 'bandpass', 800); T('sine', 150, 900, 1.0, 0.05); break;                                                  // despegue
        case 'jardinero': for (let i = 0; i < 10; i++) T('sine', 1800 + Math.random() * 900, 2400, 0.07, 0.025, i * 0.06); T('sine', 2100, 2300, 0.3, 0.04); break; // muchos brotes
        case 'cazador': for (let i = 0; i < 10; i++) T('square', 2400, 2400, 0.02, 0.03, i * 0.06); T('sawtooth', 90, 60, 0.8, 0.05, 0.6, 500); break;   // chasquidos y gruñido
        case 'acechador': N(1.0, 0.09, 'highpass', 3500); T('sawtooth', 1300, 600, 0.6, 0.03, 0.3, 4000); break;                            // siseo y chillido
        case 'guerrero': T('sine', 150, 900, 2.5, 0.05); T('triangle', 300, 1800, 2.5, 0.02); break;                                        // energía que crece
        case 'prodigio': T('sawtooth', 80, 300, 0.9, 0.04, 0, 900); break;                                                                  // tensión antes del golpe
        case 'boxeador': [0, 0.16, 0.32, 0.48, 0.64].forEach((w, i) => { T('sawtooth', 210 - i * 18, 160 - i * 18, 0.12, 0.05, w, 1100); N(0.05, 0.03, 'bandpass', 900, w); }); break; // risa grave
        case 'topo': N(1.6, 0.18, 'lowpass', 300); T('sine', 60, 35, 1.5, 0.12); break;   // retumbar de la tierra
        case 'demonio': N(1.4, 0.14, 'lowpass', 700); T('sawtooth', 70, 140, 1.2, 0.07, 0, 600); T('sine', 900, 300, 0.8, 0.03, 0.2); break;   // rugido de fuego
        case 'tirano': T('sawtooth', 60, 50, 1.6, 0.08, 0, 500); N(1.5, 0.08, 'bandpass', 400); T('sine', 120, 70, 1.4, 0.06, 0.6); break;   // zumbido oscuro
        case 'lobo': T('sine', 280, 640, 0.6, 0.07); T('sine', 640, 380, 1.1, 0.07, 0.6); T('triangle', 285, 650, 0.6, 0.03, 0.03); break;           // aullido
        case 'tahur': [392, 494, 587, 784].forEach((f, i) => T('square', f, f, 0.18, 0.03, i * 0.08, 3000)); N(0.5, 0.05, 'highpass', 4000, 0.3); break;    // musiquilla de casino
        case 'pilota': T('sawtooth', 90, 300, 0.9, 0.06, 0, 900); T('square', 880, 880, 0.08, 0.03, 0.2); T('square', 880, 880, 0.08, 0.03, 0.45); break; // alarma y motores
        case 'mancha': for (let i = 0; i < 8; i++) N(0.12, 0.06, 'lowpass', 500 + i * 80, i * 0.08); T('sine', 300, 700, 0.5, 0.04); break;              // chapoteos
        case 'claude': [392, 494, 587, 784].forEach((f, i) => T('sine', f, f * 1.01, 0.5, 0.04, i * 0.1)); N(0.6, 0.04, 'highpass', 5000, 0.2); break;   // idea
        case 'chatgpt': for (let i = 0; i < 10; i++) T('square', 600 + (i % 3) * 200, 600 + (i % 3) * 200, 0.05, 0.02, i * 0.07, 3000); break;   // tecleo
        case 'doraemon': [523, 659, 784, 1047].forEach((f, i) => T('triangle', f, f, 0.16, 0.05, i * 0.09)); break;   // ¡tachán! del bolsillo
        case 'grok': T('sawtooth', 55, 110, 1.4, 0.05, 0, 500); for (let i = 0; i < 8; i++) T('square', 1200 + (i % 4) * 300, 1200 + (i % 4) * 300, 0.04, 0.025, 0.3 + i * 0.08, 4000); N(0.5, 0.06, 'lowpass', 400, 0.45); break;   // arranque de servidores y golpe al caer
        case 'gemini': [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => T('sine', f, f, 0.5, 0.035, i * 0.11)); T('triangle', 2093, 2093, 1.2, 0.03, 0.75); N(0.4, 0.05, 'highpass', 6000, 1.8); break;   // estrellas que se encienden y estallido
        case 'copilot': T('sine', 880, 660, 0.25, 0.05); T('sine', 660, 880, 0.25, 0.05, 0.3); N(1.6, 0.08, 'bandpass', 500, 0.5); T('sawtooth', 70, 140, 1.4, 0.04, 0.5, 600); break;   // aviso de cabina y avión que pasa
        case 'perplexity': for (let i = 0; i < 12; i++) T('square', 1400 + (i % 5) * 180, 1400 + (i % 5) * 180, 0.03, 0.02, i * 0.09, 5000); T('sine', 300, 80, 0.6, 0.08, 1.2); N(0.4, 0.1, 'lowpass', 500, 1.2); break;   // búsqueda y el informe que cae
        case 'metaai': T('sine', 220, 880, 0.8, 0.05); T('triangle', 330, 1320, 0.8, 0.03, 0.1); [659, 784, 988].forEach((f, i) => T('sine', f, f, 0.6, 0.03, 0.8 + i * 0.12)); break;   // entrada al metaverso
        case 'duo': T('square', 880, 660, 0.15, 0.05); T('square', 990, 1320, 0.25, 0.05, 0.18); break;   // ¡ding!
        case 'vegeta': T('sawtooth', 120, 600, 1.0, 0.05, 0, 1500); N(1.0, 0.1, 'bandpass', 1200, 0.2); break;
        case 'mecamaru': T('square', 110, 220, 1.2, 0.06, 0, 900); for (let i = 0; i < 4; i++) N(0.1, 0.06, 'lowpass', 600, 0.3 + i * 0.2); break;
        case 'broly': N(1.6, 0.18, 'lowpass', 400); T('sawtooth', 60, 180, 1.5, 0.1, 0, 700); T('sawtooth', 90, 270, 1.5, 0.05, 0.1, 900); break;   // rugido
        case 'balatro': [523, 659, 784, 1047, 1319].forEach((f, i) => T('triangle', f, f, 0.2, 0.04, i * 0.08)); N(0.3, 0.05, 'highpass', 3000, 0.4); break;   // fichas
        case 'madeline': [440, 554, 659, 880].forEach((f, i) => T('sine', f, f, 0.4, 0.04, i * 0.12)); break;
        case 'miku': [659, 784, 880, 988, 1175, 988, 880].forEach((f, i) => T('triangle', f, f, 0.16, 0.05, i * 0.12)); break;   // melodía
        case 'peacemaker': T('sawtooth', 300, 900, 0.3, 0.05); T('sine', 1200, 1600, 0.4, 0.04, 0.3); break;   // chillido de águila
        case 'kai': case 'cole': case 'jay': case 'zane': N(1.0, 0.1, 'bandpass', 900); T('sine', 200, 1200, 0.9, 0.05); break;   // Spinjitzu
        case 'embaucador': T('sine', 300, 1500, 1.4, 0.05); T('triangle', 600, 3000, 1.4, 0.02); N(0.8, 0.06, 'highpass', 4000, 0.5); break;   // poder al 100 %
        case 'reyhielo': N(1.6, 0.1, 'highpass', 3000); T('sine', 1400, 500, 1.2, 0.04); break;
        case 'gunter': T('square', 900, 700, 0.12, 0.05); T('sawtooth', 60, 30, 1.8, 0.12, 0.2, 500); N(1.5, 0.12, 'lowpass', 300, 0.2); break;   // wenk… y algo enorme
        case 'lich': T('sawtooth', 55, 40, 2.0, 0.1, 0, 400); T('sine', 220, 110, 1.8, 0.04, 0.2); break;
        case 'tron': T('sawtooth', 110, 880, 0.7, 0.05, 0, 2500); T('square', 220, 1760, 0.7, 0.02, 0.05, 3000); break;
        case 'dio': T('sine', 1200, 100, 0.9, 0.06); for (let i = 0; i < 5; i++) T('square', 1000, 1000, 0.03, 0.03, 1 + i * 0.25, 3000); break;   // el tiempo se para: tic… tic…
        case 'capitan': N(1.2, 0.2, 'lowpass', 500); T('sawtooth', 80, 200, 1.0, 0.1, 0, 800); break;
        case 'subaru': for (let i = 0; i < 6; i++) T('sine', 880, 880, 0.12, 0.05, i * 0.18); T('sine', 110, 55, 1.4, 0.08, 1.1); break;   // tic tac y campana
        case 'enten': N(0.2, 0.08, 'highpass', 4000); T('sawtooth', 600, 120, 0.6, 0.04, 0.1, 2500); T('sine', 1320, 1320, 0.8, 0.03, 0.25); break;   // filo
        case 'glacial': N(2.0, 0.12, 'highpass', 2500); T('sine', 1200, 300, 1.6, 0.04); for (let i = 0; i < 6; i++) T('triangle', 2000 + i * 300, 2600, 0.08, 0.02, 0.2 + i * 0.15); break;   // viento helado
        case 'angel': [523, 659, 784, 1047].forEach((f, i) => { T('sine', f, f, 1.4, 0.035, i * 0.12); T('triangle', f * 2, f * 2, 1.0, 0.01, i * 0.12 + 0.02); }); break;   // coro celestial
        case 'medico': T('sawtooth', 110, 440, 1.2, 0.04, 0, 1200); T('sine', 880, 880, 1.5, 0.03, 0.4); N(0.4, 0.05, 'highpass', 3000, 0.4); break;   // zumbido de supercarga
        case 'ingeniero': for (let i = 0; i < 6; i++) { T('square', 1200 - i * 60, 900, 0.05, 0.03, i * 0.12, 3500); N(0.05, 0.05, 'bandpass', 2500, i * 0.12); } T('sawtooth', 200, 400, 0.4, 0.03, 0.75, 1500); break;   // llave inglesa
        case 'ritmo': [0, 0.25, 0.5, 0.75].forEach(w => { T('sine', 120, 45, 0.2, 0.12, w); N(0.04, 0.04, 'highpass', 7000, w + 0.125); }); T('sawtooth', 220, 880, 1.0, 0.03, 0, 2500); break;   // el ritmo cae
        case 'escudera': T('sawtooth', 196, 196, 0.5, 0.04, 0, 1400); T('sawtooth', 262, 262, 0.7, 0.04, 0.3, 1400); T('sawtooth', 330, 330, 0.9, 0.04, 0.6, 1600); break;   // cuerno de guerra
        case 'bola': for (let i = 0; i < 12; i++) T('square', 1600, 1600, 0.03, 0.025, i * 0.06, 4000); T('sine', 300, 600, 0.3, 0.04, 0.75); break;   // minas armándose
        case 'estrella': T('triangle', 392, 392, 0.3, 0.05); T('triangle', 523, 523, 0.3, 0.05, 0.25); T('triangle', 659, 659, 0.6, 0.05, 0.5); T('sine', 1800, 1700, 0.8, 0.02, 0.1); break;   // fanfarria
        case 'golem': N(1.8, 0.2, 'lowpass', 250); T('sine', 50, 30, 1.6, 0.14); for (let i = 0; i < 5; i++) N(0.12, 0.08, 'bandpass', 300 + i * 100, 0.2 + i * 0.15); break;   // rocas
        case 'mechakaiju': T('square', 70, 140, 1.2, 0.07, 0, 700); T('sawtooth', 400, 1800, 1.0, 0.03, 0.2, 3000); N(1.0, 0.08, 'bandpass', 900); break;   // rugido metálico
        case 'visor': T('sine', 300, 1600, 1.5, 0.05); T('square', 150, 800, 1.5, 0.02, 0, 1200); break;   // visor abriéndose
        case 'thanos': N(0.06, 0.25, 'highpass', 2500); T('sine', 220, 110, 1.6, 0.06, 0.1); T('sine', 330, 165, 1.6, 0.04, 0.1); break;   // chasquido
        case 'impostor': T('sawtooth', 110, 110, 0.6, 0.05, 0, 600); T('sawtooth', 104, 104, 0.6, 0.05, 0.5, 600); N(0.3, 0.06, 'lowpass', 400, 1.0); break;   // apagón
        case 'isaac': T('sine', 600, 200, 0.4, 0.05); T('sine', 500, 150, 0.6, 0.05, 0.35); break;   // sollozo
        default: {   // melodía propia para cada uno según su nombre
          const h = sndHash(arg || ''), sc = [[261, 329, 392, 523], [220, 277, 330, 440], [196, 247, 294, 392], [294, 349, 440, 587], [247, 311, 370, 494]][Math.floor(h * 5)];
          const wv = ['square', 'triangle', 'sawtooth'][Math.floor(h * 31) % 3], kind = Math.floor(h * 97) % 4, k = 0.85 + h * 0.4;
          if (kind === 0) sc.forEach((f, i) => T(wv, f * k, f * k, 0.5, 0.025, i * 0.06, 2500));
          else if (kind === 1) { sc.slice().reverse().forEach((f, i) => T(wv, f * k * 2, f * k * 2, 0.25, 0.025, i * 0.09, 3000)); N(0.5, 0.06, 'bandpass', 1200 * k, 0.3); }
          else if (kind === 2) { T('sawtooth', 90 * k, 600 * k, 0.8, 0.04, 0, 1500); sc.forEach(f => T(wv, f * k, f * k, 0.6, 0.015, 0.8, 2500)); }
          else { N(0.9, 0.1, 'lowpass', 600); T('sine', sc[0] * k / 2, sc[0] * k / 4, 1.0, 0.08); T(wv, sc[3] * k, sc[3] * k, 0.4, 0.02, 0.3, 2500); }
        }
      }
      return;
    }
    if (type === 'punch') { T0(a); tone(a, 'sine', 140, 35, 0.5, 0.2); noiseBurst(a, 0.35, 0.18, 'lowpass', 1200); tone(a, 'square', 300, 60, 0.25, 0.05, 0, 1600); return; }
    if (type === 'nuke') {
      noiseBurst(a, 2.2, 0.25, 'lowpass', 500);
      tone(a, 'sawtooth', 80, 25, 2.0, 0.12, 0, 600);
      return;
    }
    if (type === 'meteor') { tone(a, 'sine', 1400, 200, 1.0, 0.04); return; }
    if (type === 'charge') {
      const dur = arg, t = a.currentTime;
      const o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain();
      o.type = 'sawtooth'; o2.type = 'square';
      o.frequency.setValueAtTime(45, t); o.frequency.exponentialRampToValueAtTime(380, t + dur);
      o2.frequency.setValueAtTime(90, t); o2.frequency.exponentialRampToValueAtTime(760, t + dur);
      g.gain.setValueAtTime(0.005, t); g.gain.exponentialRampToValueAtTime(0.06, t + dur);
      const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(4000, t + dur);
      o.connect(f); o2.connect(f); f.connect(g); g.connect(SFX.out || a.destination);
      o.start(t); o2.start(t); o.stop(t + dur); o2.stop(t + dur);
      for (let i = 0; i < 9; i++) noiseBurst(a, 0.05, 0.02 + i * 0.006, 'highpass', 2500 + i * 300, dur * i / 9);
      return;
    }
    if (type === 'beam') {   // cada rayo con su voz: grave y rugiente, metálico, óptico, eléctrico…
      const dur = arg, t = a.currentTime, id = P && P.c ? P.c.id : '';
      const V = BEAM_VOICE[id] || BEAM_VOICES[Math.floor(sndHash(id) * BEAM_VOICES.length)];
      const g = a.createGain(), vol = V.vol || 0.09;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (V.att || 0.08));
      g.gain.setValueAtTime(vol, t + Math.max(0.1, dur - 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const f = a.createBiquadFilter(); f.type = V.flt || 'lowpass'; f.frequency.value = V.cut || 1400; if (V.q) f.Q.value = V.q;
      const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = V.lfo || 0.01; lg.gain.value = V.lfoAmt || 0; lfo.connect(lg); lfo.start(t); lfo.stop(t + dur);
      for (const fr of V.fr) { const o = a.createOscillator(); o.type = V.wave || 'sawtooth'; o.frequency.setValueAtTime(fr, t); if (V.rise) o.frequency.exponentialRampToValueAtTime(fr * V.rise, t + Math.min(dur, 1.2)); lg.connect(o.frequency); o.connect(f); o.start(t); o.stop(t + dur); }
      if (V.noise !== 0) { const s = a.createBufferSource(), ng = a.createGain(); ng.gain.value = V.noise === undefined ? 1 : V.noise; s.buffer = SFX.noise; s.loop = true; s.connect(ng); ng.connect(f); s.start(t); s.stop(t + dur); }
      if (V.crackle) for (let i = 0; i < dur * 12; i++) noiseBurst(a, 0.03, 0.05, 'highpass', 3000 + Math.random() * 3000, Math.random() * dur);
      f.connect(g); g.connect(SFX.out || a.destination);
      return;
    }
    const s = SOUNDS[type]; if (!s) return;
    const pm = P && P.c && P.c.sound === type ? 0.78 + sndHash(P.c.id) * 0.5 : 1;   // el mismo tipo de arma suena distinto en cada personaje
    tone(a, s[0], s[1] * pm, s[2] * pm, s[3], s[4]);
  } catch (e) { /* sin sonido, no pasa nada */ }
}

// =============================================================== opciones guardadas
const OPT = Object.assign({ vol: 70, shake: 1, nums: 'all', diff: 'normal', dark: 1, map: 'bosque', fx: 'alto', res: 'auto' }, (() => { try { return JSON.parse(store('asedio_opciones') || '{}'); } catch (e) { return {}; } })());
// los efectos pueden bajar solos un rato si el equipo no llega (nitidezAuto): OPT.fx dice lo que se dibuja ahora y fxReal lo que eligió el jugador, que es lo que se guarda
let fxAuto = null, fxReal = OPT.fx;
Object.defineProperty(OPT, 'fx', { enumerable: true, get: () => fxReal === 'bajo' ? fxReal : fxAuto || fxReal, set: v => { fxReal = v; } });
Object.defineProperty(OPT, 'toJSON', { value: () => ({ ...OPT, fx: fxReal }) });
function saveOpt() { store('asedio_opciones', JSON.stringify(OPT)); }
const DIFF = { facil: { name: 'Fácil', hp: 0.75, dmg: 0.7, coins: 0.7 }, normal: { name: 'Normal', hp: 1, dmg: 1, coins: 1 }, dificil: { name: 'Difícil', hp: 1.35, dmg: 1.3, coins: 1.5 } };

