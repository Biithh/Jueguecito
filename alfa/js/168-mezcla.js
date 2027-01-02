// ==========================================================================
// MEZCLA DEL SONIDO (prefijo mx): qué se oye primero, qué se aparta y qué se cansa. Las recetas siguen en 156-sonido.js; aquí se decide cuándo y cómo salen.
// - Lo que se repite se va apartando: cada familia lleva la cuenta de lo reciente y baja de fuerza y de brillo; al callarse, vuelve a salir entera.
// - Peligro, daño propio y avisos van por su propio camino y abren hueco al resto durante un instante.
// - Lo que hace un compañero suena más bajo, desde su lado, y nunca tapa ni descarta un sonido tuyo.
// Con el estilo «Clásico» nada de esto actúa.
// ==========================================================================
const MX = { e: {}, ult: {}, vivos: [], de: 0, cad: 0, cadT: 0, on: true };
// familia: cuánto se aparta al repetirse, segundos que tarda en olvidarlo, separación mínima, prioridad (0 fondo … 3 peligro) y cuánto varía de tono
const MX_FAM = {
  amenaza: { k: 0.08, tau: 1.2, sep: 0.09, p: 2, j: 0.05 }, peligro: { k: 0.05, tau: 1, sep: 0.09, p: 3, j: 0.05 }, aviso: { k: 0.25, tau: 1.6, sep: 0.12, p: 2, j: 0 }, menu: { k: 0.12, tau: 0.7, sep: 0.05, p: 1, j: 0 }, musica: { k: 0, tau: 1, sep: 0.03, p: 1, j: 0 },
  acierto: { k: 0.2, tau: 0.8, sep: 0.055, p: 0, j: 0.09 }, baja: { k: 0.26, tau: 1.1, sep: 0.06, p: 0, j: 0.09 }, recoge: { k: 0.3, tau: 1.2, sep: 0.075, p: 0, j: 0 }, moneda: { k: 0.3, tau: 1.2, sep: 0.09, p: 1, j: 0.02 },
  carga: { k: 0.15, tau: 1, sep: 0.14, p: 1, j: 0.03 }, paso: { k: 0, tau: 1, sep: 0.1, p: 0, j: 0.08 }, cae: { k: 0.1, tau: 1, sep: 0.12, p: 1, j: 0.06 },
  ulti: { k: 0, tau: 1, sep: 0.12, p: 2, j: 0.02 }, estalla: { k: 0.22, tau: 1, sep: 0.07, p: 1, j: 0.08 }, basico: { k: 0.055, tau: 1.5, sep: 0.045, p: 0, j: 0.06 }, resto: { k: 0.1, tau: 0.8, sep: 0.045, p: 0, j: 0.05 },
};
const MX_DE = {}; for (const [f, l] of Object.entries({ amenaza: 'bossShot', peligro: 'hurt latido', aviso: 'ready level jackpot capsula0 capsula1 capsula2', menu: 'ui uiabre uicierra uielige uicartas uientra uiparte uicompra uino card', musica: 'strum strumperfect strummiss bajo0 bajo1 bajo2 bajo3 nota0 nota1 nota2 nota3 nota4 nota5 ondac ampgo', acierto: 'hit golemita', baja: 'kill killb', cae: 'killg killm', carga: 'charge beam', recoge: 'gem', moneda: 'coin pickup', estalla: 'boom meteor metralla estalla' })) for (const n of l.split(' ')) MX_DE[n] = f;
const MX_ESC = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 5 / 3, 3 / 2, 5 / 4, 9 / 8];   // las gemas en cadena suben y vuelven a bajar por una escala, no trinan siempre en lo más agudo
const MX_ULTI = /^(ul(?!medtic|medpulso)[a-z]|umecl|umaplasta|rbquilin)/;   // la definitiva manda: nada la tapa ni la acorta
function mxPide(n, propio) {   // decide si suena ahora y cómo: null = se junta con el anterior
  const b = n.split('_')[0], fam = MX_DE[b] || (MX_ULTI.test(n) ? 'ulti' : ''), F = MX_FAM[fam || (propio ? 'basico' : 'resto')], otro = MX.de || (P && me && P !== me && !game.lobby) ? 1 : 0, clave = (fam || n) + (otro ? '·2' : ''), t = SFX.ctx.currentTime, E = MX.e[clave] || (MX.e[clave] = { v: 0, t }), sep = F.sep * (F.p > 1 ? 1 : 1 + Math.min(1.4, 0.16 * E.v));
  const uno = n + (otro ? '·2' : ''), ya = MX.ult[uno];   // la separación es de cada sonido y el cansancio, de la familia entera
  if (ya !== undefined && t - ya < sep && t >= ya) return null; MX.ult[uno] = t; E.v = E.v * Math.exp(-Math.max(0, t - E.t) / F.tau) + 1; E.t = t; const K = OPT.rep || 1, x = Math.max(0, E.v - 1), o = { v: Math.max(K > 2 ? 0.2 : 0.36, 1 / (1 + F.k * K * x)), r: 1 + (Math.random() * 2 - 1) * F.j, p: F.p, lp: F.p < 1 && x > 1.5 ? Math.max(2600, 15000 / (1 + 0.22 * K * x)) : 0, pan: 0 };
  if (n === 'gem') { MX.cad = t - MX.cadT < 0.7 ? MX.cad + 1 : 0; MX.cadT = t; o.r = MX_ESC[MX.cad % MX_ESC.length]; }
  if (otro) { const q = MX.de ? players.find(q => q.idx === MX.de - 1) : P; o.p = 0; o.v *= 0.5; if (q && me) { const dx = q.x - me.x; o.pan = clamp(dx / 520, -0.65, 0.65); o.v *= clamp(1.25 - Math.hypot(dx, q.y - me.y) / 1300, 0.25, 1); } }
  return o;
}
function mxSuena(n, L, vol, ritmo, dest, o) {   // pone en marcha una versión distinta de la última y, si hay demasiadas voces, despide a la más vieja de menos prioridad
  const a = SFX.ctx, s = a.createBufferSource(), g = a.createGain(), t = a.currentTime, p = o ? o.p : 0; let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === MX.ult['#' + n]) i = (i + 1 + Math.floor(Math.random() * (L.length - 1))) % L.length; MX.ult['#' + n] = i;
  s.buffer = L[i]; s.playbackRate.value = (ritmo || 1) * (o ? o.r : 0.96 + Math.random() * 0.08); g.gain.value = vol * (o ? o.v : 1); let f = s; if (o && o.lp) { const q = a.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = o.lp; q.Q.value = 0.4; f.connect(q); f = q; } f.connect(g); f = g;
  if (o && o.pan && a.createStereoPanner) { const q = a.createStereoPanner(); q.pan.value = o.pan; f.connect(q); f = q; } auSalida(a); f.connect(dest || (p >= 2 ? SFX.pri : SFX.out)); if (p >= 2) mxHueco(p, n);
  const V = MX.vivos, z = { n, g, s, p, t }; V.push(z); s.onended = () => { const k = V.indexOf(z); if (k >= 0) V.splice(k, 1); }; s.start(); const tope = MOBILE ? 18 : 28; let igual = 0; for (const q of V) if (q.n === n) igual++;
  if (igual > 5 || V.length > tope) { let v = null; for (const q of V) if (q !== z && (igual > 5 ? q.n === n : !v || q.p < v.p)) { v = q; if (igual > 5) break; } if (v) { v.g.gain.setTargetAtTime(0, t, 0.018); try { v.s.stop(t + 0.09); } catch (e) { } const k = V.indexOf(v); if (k >= 0) V.splice(k, 1); } }
}
function mxHueco(p, n) { const G = SFX.out.gain, t = SFX.ctx.currentTime, U = MX_ULTI.test(n); if (!U && p < 3 && t < (MX.hasta || 0)) return; if (U) MX.hasta = t + 0.6; const h = U ? 0.6 : n === 'bossShot' ? 0.6 : p > 2 ? 0.42 : 0.7; G.cancelScheduledValues(t); G.setTargetAtTime(h, t, 0.014); G.setTargetAtTime(1, t + (U ? 0.6 : p > 2 ? 0.17 : 0.24), 0.13); }   // el resto se aparta un instante para que se oiga lo importante
function mxRacha(n) {   // racha de bajas: marca el arranque y cada quinta; antes añadía dos pitidos a cada baja
  if (n < 3 || (n > 4 && n % 5)) return; const a = audio(); if (!a) return; if (a.currentTime - (MX.raT || -9) < 0.45) return; MX.raT = a.currentTime; const v = OPT.vol / 70 * AU_VOL; if (v > 0) auToca('racha', v * (n > 4 ? 1 : 0.6), MX_ESC[Math.min(5, n < 5 ? n - 3 : 1 + Math.floor(n / 5))], null, { v: 1, r: 1, p: 1, lp: 0, pan: 0 });
}
// ---------------------------------------------------------------- menús: una familia corta de madera y campana grave, distinta de los premios del combate
addEventListener('click', e => {   // botones que no tienen sonido propio
  if (OPT.snd === 'clasico' || !e.isTrusted) return; const b = e.target.closest && e.target.closest('button, .char, .maprow, [data-p]'); if (!b || b.disabled || b.closest('#touchUI') || MX.suena > performance.now() - 60) return; sfx('ui');
});
// ---------------------------------------------------------------- bajas: según lo que cae y cuántos caen a la vez
const MX_PATAS = new Set(['murcielago', 'arana', 'corredor', 'fantasma']);
function mxBaja(e) {   // la llama killEnemy
  const B = MX.baja || (MX.baja = { n: 0, t: -9, g: null }); if (B.g !== game) { B.g = game; B.n = 0; B.t = -9; } B.n = game.t - B.t < 0.13 ? B.n + 1 : 1; if (B.n === 1) B.t = game.t;
  sfx(!AU_HAY.killg ? 'kill' : e.r >= 24 || e.elite ? 'killg' : B.n === 3 ? 'killm' : MX_PATAS.has(e.type) ? 'killb' : 'kill');
}
// ---------------------------------------------------------------- pasos del jugador: muy bajos, al compás de lo que anda y con el suelo que pisa
const MX_SUELO = { barco: 'madera', tren: 'madera', hogwarts: 'piedra', sanctum: 'madera', nave: 'metal', estrella: 'metal', nieve: 'nieve', helado: 'nieve', laberinto: 'tierra', desierto: 'tierra', coliseo: 'tierra', volcan: 'tierra' }; for (const k of 'base bosque claro camping ooo jurasico pantano cementerio namek cubos reino'.split(' ')) MX_SUELO[k] = 'hierba';
const MX_FLOTA = new Set(['umbrarca', 'angel', 'hechicero', 'infinito', 'fantasma', 'paragon', 'psiquico', 'rayo', 'furia', 'bola', 'centella']);
function mxPisa() {   // una vez por fotograma, desde render()
  const Q = me; if (!Q || !Q.c || Q.dead || !SFX.ctx || SFX.muted || OPT.snd === 'clasico' || !AU_HAY.paso_piedra) return; const M = MX.pie || (MX.pie = { x: Q.x, y: Q.y, d: 0, g: null }), d = Math.hypot(Q.x - M.x, Q.y - M.y); M.x = Q.x; M.y = Q.y;
  if (M.g !== game) { M.g = game; return; } if (d > 40 || d < 0.05 || !Q.moving || MX_FLOTA.has(Q.c.id) || Q.fly > 0 || Q.dash > 0 || Q.roll > 0) return; const pesa = Q.c.id === 'golem'; M.d += d; if (M.d < (pesa ? 74 : 62)) return; M.d = 0;
  const n = pesa ? 'paso_golem' : 'paso_' + (MX_SUELO[game.lobby ? 'base' : curBiome] || 'piedra'), v = OPT.vol / 70 * AU_VOL * (pesa ? 0.5 : 0.3); if (v > 0) auToca(n, v, 1, null, { v: 1, r: 0.94 + Math.random() * 0.12, p: 0, lp: 0, pan: 0 });
}
