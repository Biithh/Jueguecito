'use strict';
// =============================================================== posturas al lanzar técnicas (beta)
// Quien dispara un rayo o hace un gesto mueve SUS manos (las de la ficha, siempre por debajo de la cabeza), abre la boca si le sale de la boca
// y el rayo nace en ese punto exacto: pupilas, visor, garganta, palmas, hacha, varita… Todo son datos de dibujo: no cambia daños ni tiempos.
// Unidades de la ficha: radio 16, x hacia su lado (s = 1 la izquierda del personaje, s = -1 la derecha), y hacia delante.
const Posturas = (() => {
  const { sin, cos, PI, min, max } = Math, sat = x => max(0, min(1, x)), sua = x => { x = sat(x); return x * x * (3 - 2 * x); };
  const mez = (a, b, k) => { const o = { ...a }; for (const p in b) o[p] = typeof b[p] === 'number' ? (a[p] ?? (p === 'k' ? 1 : 0)) + (b[p] - (a[p] ?? (p === 'k' ? 1 : 0))) * k : b[p]; return o; };
  const reloj = () => typeof game !== 'undefined' && game ? game.t : performance.now() / 1000;
  // Postura por receta de rayo: carga(p) mientras se prepara y tira(t) mientras sale. o: palma abierta, d: dos dedos, k: tamaño, f: brazo hecho fuego, v: más metal al rojo
  const D = 1, I = -1;   // D: lado izquierdo de la ficha (s = 1); I: derecho (s = -1)
  const palmas = { x: 6, y: 19, a: -.25, o: 1 }, cadera = s => s < 0 ? { x: 18.5, y: 1, a: .5, o: 1 } : { x: -17, y: -7, a: 2.5, o: 1 }, pecho = s => s > 0 ? { x: 18.5, y: 1, a: .5, o: 1 } : { x: -17, y: -7, a: 2.5, o: 1 };
  const una = (y, m) => s => s < 0 ? { x: 2.5, y, a: 0, ...m } : { x: 17.5, y: -1, a: .35 };
  const TIRA = {
    masenko: () => palmas, kame: () => palmas, kamecell: () => palmas, final: () => ({ ...palmas, x: 7 }), ssjazul: () => ({ ...palmas, x: 7 }), galick: () => palmas, auraesfera: () => palmas,
    incinera: () => ({ x: 9, y: 17.5, a: 0, k: 1.25, v: 1 }), amor: una(20, { o: 1 }), frio: una(20.5, { d: 1 }), agua: () => ({ x: 10, y: 17, a: -.2, o: 1 }), vaatu: () => ({ x: 17, y: 11, a: .5, o: 1 }), psique: una(19, { o: 1 }),
    serio: una(23, { k: 1.35 }), mazazo: una(23, { k: 1.3 }), nen: una(22, { k: 1.25 }), indra: s => s > 0 ? { x: 3, y: 20, a: 0 } : { x: 16, y: -4, a: .4 }, hiken: s => s < 0 ? { x: 2, y: 17, f: 1 } : { x: 17, y: -2, a: .4 },
    katon: () => ({ x: 15.5, y: 10, a: -.1 }), hueco: s => s > 0 ? { x: 8.5, y: 13.5, a: 0 } : { x: 1, y: 19, a: .2 }, hechizo: s => s > 0 ? { x: 9, y: 14, a: 0 } : null, unirrayo: () => ({ x: 17.5, y: 0, a: .7, o: 1 }),
    broly: () => ({ x: 20.5, y: 3, a: .55, k: 1.05 }), termica: () => ({ x: 17, y: 4, a: .3 }),
  };
  const CARGA = {
    masenko: () => ({ x: 5, y: 16.5, a: -.35, o: 1 }),    kame: cadera, kamecell: cadera, galick: pecho, auraesfera: cadera, final: (s, p) => mez({ x: 27, y: 1, a: .9, o: 1 }, { x: 8, y: 17, a: -.2, o: 1 }, sua(p * 1.5 - .5)), ssjazul: (s, p) => CARGA.final(s, p), incinera: (s, p) => mez({ x: 18, y: 2, a: .3, k: 1 }, { x: 9, y: 16, a: 0, k: 1.25, v: 1 }, sua(p)),
    katon: () => ({ x: 3.2, y: 16.5, a: -.15 }), hiken: s => s < 0 ? { x: 19, y: -8, a: .9, f: 1 } : { x: 12, y: 13, a: -.3 }, serio: s => s < 0 ? { x: 19, y: -7, a: .8, k: 1.15 } : { x: 9, y: 15, a: -.3 }, mazazo: s => s < 0 ? { x: 20, y: -8, a: .8, k: 1.2 } : null, nen: s => s < 0 ? { x: 19, y: -7, a: .8, k: 1.1 } : { x: 9, y: 15, a: -.3 },
    frio: (s, p) => ({ x: 14 - 8 * sin(p * PI), y: 8 + 8 * sin(p * PI * 2 + (s > 0 ? PI : 0)), a: 0, d: 1 }), indra: s => s > 0 ? { x: 4, y: 19, a: 0 } : { x: 8, y: 8, a: 0 }, broly: () => ({ x: 20.5, y: -1, a: .75, k: 1.05 }), hueco: (s, p) => s > 0 ? mez({ x: 16, y: 6, a: .3 }, { x: 17.5, y: -7, a: 1.5, k: 1.1 }, sua(p * 1.5)) : { x: 13, y: 12, a: -.3 }, unirrayo: () => ({ x: 18.5, y: -3, a: .9, o: 1 }), amor: s => s < 0 ? { x: 10, y: 12, a: -.2, o: 1 } : null,
  };
  // Gesto genérico (16-animaciones.js) hecho con las propias manos: q0 antes del golpe, q1 después
  const GESTO = {
    cast: (s, a, d, h) => mez({ x: 14, y: 8, a: 0, o: 1 }, { x: 8, y: 17.5, a: -.1, o: 1 }, h ? 1 - sua(d * 1.4 - .4) : sua(a * 1.6)), castp: (s, a, d, h) => GESTO.cast(s, a, d, h), summon: (s, a, d, h) => mez({ x: 15, y: 6, a: .2, o: 1 }, { x: 15, y: 15.5, a: -.2, o: 1 }, h ? 1 - sua(d * 1.4 - .4) : sua(a * 1.5)),
    charge: (s, a, d, h) => h ? mez(palmas, { x: 14.5, y: 9, a: 0 }, sua(d * 1.6 - .6)) : { x: 6.5, y: 15 + sin(a * 40) * .4, a: -.45, o: 1 },
    force: (s, a, d, h) => s > 0 ? null : mez({ x: 15, y: 8, a: 0, o: 1 }, { x: 6, y: 20, a: 0, o: 1 }, h ? 1 - sua(d * 1.6 - .6) : sua(a * 1.5)),
    call: (s, a, d, h) => mez({ x: 15.5, y: 8, a: 0, o: 1 }, { x: 18.5, y: -4, a: .7, o: 1, k: 1.2 }, h ? 1 - sua(d * 1.5 - .5) : sua(a * 1.6)),
    punch: (s, a, d, h) => s > 0 ? null : h ? mez({ x: 3, y: 23, a: 0, k: 1.4 }, { x: 15, y: 8, a: 0, k: 1 }, sua(d * 1.7 - .7)) : mez({ x: 15, y: 8, a: 0 }, { x: 18, y: -5, a: .5, k: 1.1 }, sua(a)),
    slam: (s, a, d, h) => h ? mez({ x: 5, y: 20, a: -.2, k: 1.35 }, { x: 15, y: 8, a: 0, k: 1 }, sua(d * 1.7 - .7)) : mez({ x: 15, y: 8, a: 0 }, { x: 15.5, y: -7, a: .6, k: 1.3 }, sua(a * 1.4)),
    clap: (s, a, d, h) => h ? mez({ x: 4, y: 19, a: 0, o: 1, k: 1.25 }, { x: 15, y: 9, a: 0, o: 1, k: 1 }, sua(d * 1.6 - .6)) : a < .85 ? mez({ x: 16, y: 8, a: 0, o: 1 }, { x: 27, y: 3, a: .9, o: 1, k: 1.2 }, sua(a / .85)) : mez({ x: 27, y: 3, a: .9, o: 1, k: 1.2 }, { x: 4, y: 19, a: 0, o: 1, k: 1.25 }, sat((a - .85) / .15) ** 2),
    plant: (s, a, d, h) => s > 0 ? null : mez({ x: 15, y: 8, a: 0, o: 1 }, { x: 7, y: 19, a: 0, o: 1 }, h ? 1 - sua(d * 1.4 - .4) : sua(a * 1.4)),
    snap: (s, a, d, h) => s < 0 ? null : mez({ x: 15.7, y: 10, a: 0 }, { x: 15.5, y: 14, a: .25, k: 1.35 }, h ? 1 - sua(d * 1.6 - .6) : sua(a * 1.6)),
    roar: (s, a, d, h) => mez({ x: 15.5, y: 8, a: 0 }, { x: 20, y: 1, a: .7, k: 1.1 }, h ? 1 - sua(d * 1.5 - .5) : sua(a)),
    power: (s, a, d, h) => h ? mez({ x: 20.5, y: 1, a: .8, k: 1.1 }, { x: 15.5, y: 8, a: 0, k: 1 }, sua(d * 1.5 - .5)) : mez({ x: 15.5, y: 8, a: 0 }, { x: 9, y: 13, a: -.7 }, sua(a * 1.3)),
    cruz: (s, a, d, h) => h ? mez({ x: 21, y: 4, a: .8, k: 1.2 }, { x: 15.5, y: 8, a: 0, k: 1 }, sua(d * 1.5 - .5)) : mez({ x: 15.5, y: 8, a: 0 }, { x: -7, y: 14 + s * 1.5, a: -.9, k: 1.1 }, sua(a * 1.8)),   // ¡Wakanda por siempre!: los brazos cruzados sobre el pecho y se abren
    buff: (s, a, d, h) => mez({ x: 15.5, y: 8, a: 0 }, { x: 11, y: 13, a: -.5 }, sin(PI * (h ? .5 + d / 2 : a / 2))),
  };

  // Rayo en marcha: { k receta, c true si aún carga, p 0-1 }. Los de los kits los apunta Rayos.zone al pintarse (local de cada jugador, no viaja por la red)
  function rayoDe(q) {
    if (!q) return null; const t = reloj(), id = q.c?.id, B = q.breath;
    if (q.kiCharge) return { k: 'kame', c: true, p: sat(q.kiCharge.t / 3) };
    if (B && !q.c.skin) { const k = Rayos.clase(id, B.pal); return k ? { k, c: B.phase === 'charge', p: sat(1 - B.t / B.total) } : null; }
    if (q._rayo && t - q._rayo.t < .06 && t >= q._rayo.t) return { k: q._rayo.k, c: false, p: 0 };
    const A = q.anim; if (A && A.n !== undefined && A.h > 0) { const p = (t - A.s) / A.d; if (p >= 0 && p < A.h + .06) { const k = Rayos.de(id, A.n); if (k) return { k, c: true, p: sat(p / A.h) }; } }
    return null;
  }
  function rayo(q, id, s) { const R = rayoDe(q); if (!R) return null; const f = R.c ? CARGA[R.k] || (() => null) : TIRA[R.k]; return f ? f(s, R.p) : null; }
  function gesto(q, id, s) {
    if (!q) return null; if (q.windup?.kind === 'sphere') return { x: 17.5, y: -5 + sin(reloj() * 5 + s) * .5, a: .8, o: 1, k: 1.25 };   // Genkidama: los dos brazos en alto
    const A = q.anim; if (!A || !GESTO[A.k]) return null; const p = (reloj() - A.s) / A.d; if (p < 0 || p >= 1) return null;
    return GESTO[A.k](s, p < A.h ? p / A.h : 1, p < A.h ? 0 : (p - A.h) / max(.01, 1 - A.h), p >= A.h);
  }
  // ------------------------------------------------------------------ puñetazos: el brazo de la ficha se estira hasta el golpe y vuelve (el otro se queda en guardia)
  // Lo apunta visto() al ver un tajo nuevo de tipo puñetazo en `slashes` (también en el invitado). No pegan con sus manos: los que pegan con su stand, el coche y las alas.
  const AJENO = new Set('anima josuke dio rayo arrendajo'.split(' ')), vistos = new WeakSet();
  const suyo = q => q && !Taller.original && !AJENO.has(q.c.id) && !q.titan && !(q.alien >= 0 && q.c.id === 'omni') && !(q.c.id === 'sukuna') && !Bocas.fixed.has(q.c.id);
  function visto() {
    if (typeof game === 'undefined' || !game) return;
    for (const s of slashes) { if (vistos.has(s)) continue; vistos.add(s); const q = s.o || P; if (!(s.style === 'punch' || Escena.isPunch(s) && s.style === 'nv') || !suyo(q)) continue; const t = reloj() - (s.t || 0), a = q._jab, gap = a ? t - a.t : 1; if (a && gap < .05) { s._jab = a; continue; } s._jab = q._jab = { t, f: s.flip === undefined ? -(a?.f || 1) : s.flip > 0 ? 1 : -1, r: s.range, fin: !!s.fin, d: max(.15, min(.32, gap * .96)) }; }
  }
  function fuerza(q) { const J = q && q._jab; if (!J) return 0; const u = (reloj() - J.t) / J.d; return u < 0 || u >= 1 ? 0 : u < .14 ? .45 + .55 * sat(u / .14) : u < .4 ? 1 : 1 - sua((u - .4) / .6); }
  const largoGolpe = q => max(11, min(25, q._jab.r * .62 / Bocas.scale(q) - 7));
  function golpe(q, id, s) { const e = fuerza(q); if (!e) return null; const J = q._jab, k = J.fin ? 1.5 : 1.28; return s === J.f ? mez({ x: 15, y: 8, a: 0, k: 1 }, { x: 4.5, y: 9 + largoGolpe(q), a: .04, k }, e) : mez({ x: 15.5, y: 8, a: 0 }, { x: 16.5, y: 2.5, a: .25 }, e); }
  const avance = q => fuerza(q) * (q._jab?.fin ? 12 : 8);   // el cuerpo acompaña
  // fichas originales (Superman, Naoya): los dos brazos vistos desde arriba, x hacia delante
  function cuerpo(q, c, H) { if (!fuerza(q) || !suyo(q)) return false; const k = c.r / 16; for (const s of [-1, 1]) { const m = golpe(q, c.id, s); animArm(-1, -s * c.r * .92, m.y * k - 3, -m.x * s * k, c.r * .44, H.suit, H.suit); drawFist(m.y * k + 1, -m.x * s * k, 0, c.r * .3 * (m.k || 1), H.fist || fistColor(c)); } return true; }
  // punta del puño en el mundo (para el aire que levanta)
  const punta = q => { const m = golpe(q, q.c.id, q._jab.f) || { x: 15, y: 8 }, p = Bocas.en(q, m.x * q._jab.f, m.y + 6), a = ang(q), d = avance(q); return { x: p.x + cos(a) * d, y: p.y + sin(a) * d }; };
  // brazo de las fichas del Elenco: del hombro (x0) a la mano cuando está lejos
  function brazo(m, x0, c, ancho) { if (!m) return; const dx = m.x - x0, dy = m.y - 1, L = Math.hypot(dx, dy); if (L < 13) return; const g = ctx, w = ancho ? 10 : 7.6; g.save(); g.lineCap = 'round'; for (const [v, col] of [[w + 2.6, '#111827'], [w, c]]) { g.strokeStyle = col; g.lineWidth = v; g.beginPath(); g.moveTo(x0 - 1, 1); g.quadraticCurveTo(x0 + 1, 1 + dy * .45, m.x, m.y - 4); g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0 + w * .16, 4); g.quadraticCurveTo(x0 + 1 + w * .2, 1 + dy * .45, m.x + w * .2, m.y - 6); g.stroke(); g.restore(); }
  // el aire del golpe: estelas pegadas al brazo y un frente curvo que sigue hasta el alcance real. Devuelve false si el puño no es de la ficha
  function aire(s, x, y, col) {
    const J = s._jab, q = s.o || P; if (!J || !q._jab || !suyo(q)) return false; const g = ctx, f = sat(s.t / s.life), p = punta(q), ox = p.x - q.x, oy = p.y - q.y, z = J.fin ? 1.35 : 1, w = max(7, q.c.r * .55) * z, L0 = ox * cos(s.ang) + oy * sin(s.ang), v0 = -ox * sin(s.ang) + oy * cos(s.ang), L = L0 + (max(L0 + 6, s.range * .92) - L0) * (1 - (1 - f) ** 2.6), o = 1 - f;
    g.save(); g.translate(x, y); g.rotate(s.ang); g.globalAlpha *= sat(o * 1.7); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); for (const j of [-1, 0, 1]) { const u = v0 + j * w * .85, a = L0 - (j ? 14 : 20) * z - 8 * f, b = L0 - 4 + 10 * f; g.moveTo(a, u); g.lineTo(b, u - 1.6 * o); g.lineTo(b, u + 1.6 * o); } g.fill();
    g.globalCompositeOperation = 'lighter'; const R = w * (1.5 + f * 1.5); for (const [m, c, k] of [[1, col, .75], [.55, '#ffffff', .9]]) { g.globalAlpha = sat(o * 1.5) * k; g.fillStyle = c; g.beginPath(); g.ellipse(L - R * .72, v0 * (1 - f), R, R * 1.02, 0, -1.1, 1.1); g.ellipse(L - R * (.72 + .34 * m * o + .05), v0 * (1 - f), R * (1 + .06 * m), R * 1.02, 0, 1.1, -1.1, true); g.fill(); }
    g.restore(); return true;
  }
  // en el aire: brazos arriba al subir y los dos puños por delante al caer
  function salto(q, s) { const J = q && q.jump; if (!J) return null; const f = 1 - J.t / J.total; return f < .62 ? mez({ x: 15, y: 8, a: 0, k: 1 }, { x: 18, y: -7, a: .7, k: 1.2 }, sua(f * 3)) : mez({ x: 18, y: -7, a: .7, k: 1.2 }, { x: 7, y: 19, a: -.15, k: 1.35 }, sua((f - .62) / .3)); }
  // quien tira ki con las manos: sale la palma que dispara y la otra se recoge (se turnan)
  function disparo(q, s) { if (!q || !q.nvSide || !(q.recoil > .04) || Bocas.fixed.has(q.c.id)) return null; const e = sua(q.recoil * 1.4); return s === -q.nvSide ? mez({ x: 15, y: 8, a: 0 }, { x: 5.5, y: 20.5, a: -.05, o: 1, k: 1.12 }, e) : mez({ x: 15.5, y: 8, a: 0 }, { x: 17.5, y: -2, a: .5 }, e); }
  function resorte(q, id, s) { const W = q?.windup; if (id !== 'prodigio' || !W) return null; const p = sua((1 - W.t / W.total) * 3), v = Math.sin(reloj() * 60) * .7 * p; return s < 0 ? mez({ x: 15, y: 8, a: 0, k: 1 }, { x: 18 + v, y: -9 + v, a: .5, k: 1.35 }, p) : mez({ x: 15, y: 8, a: 0, k: 1 }, { x: 9, y: 17, a: -.1, k: 1 }, p); }
  const mano = (q, id, s) => resorte(q, id, s) || rayo(q, id, s) || salto(q, s) || golpe(q, id, s) || gesto(q, id, s) || disparo(q, s);
  // ¿pone la ficha sus propias manos en los gestos?
  const propias = q => !Taller.original && !q?.titan && q?.c?.id !== 'chef';
  // Hacia dónde mira el dibujo: mientras dura un rayo mantenido, la cabeza sigue al rayo y no al ratón
  function ang(q) { const B = q.breath; return B && B.phase === 'fire' && Number.isFinite(B.ang) && (Rayos.drawn(q.c.id, B.pal) || q.c.id === 'kaiju' || q.c.id === 'mechakaiju') ? B.ang : q.angle; }

  // ------------------------------------------------------------------ manos
  function dedos(g, s, c, r) {   // palma abierta: cuatro dedos en abanico hacia fuera y el pulgar por dentro
    const tinta = '#111827'; g.lineCap = 'round';
    for (const [w, col] of [[r * .66 + 1.7, tinta], [r * .66, c]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i < 4; i++) { const a = PI / 2 - .95 + i * .36, l = r * (1.62 - .12 * Math.abs(i - 1.6)); g.moveTo(cos(a) * r * .5, sin(a) * r * .5); g.lineTo(cos(a) * l, sin(a) * l); } g.moveTo(-r * .4, 0); g.lineTo(-r * 1.15, r * .75); g.stroke(); }
    g.fillStyle = c; g.beginPath(); g.ellipse(0, .2, r * .92, r * .86, 0, 0, PI * 2); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, r * .55, PI * 1.05, PI * 1.6); g.stroke();
  }
  function dosDedos(g, c, r) { g.lineCap = 'round'; for (const [w, col] of [[r * .7 + 1.8, '#111827'], [r * .7, c]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (const j of [-1, 1]) { g.moveTo(j * r * .3, r * .4); g.lineTo(j * r * .24, r * 2.1); } g.stroke(); } }
  function llama(g, r) {   // Ace: el antebrazo ya no es carne, es fuego que sale hacia delante
    const t = reloj(); for (const [k, c] of [[1.5, '#c9300a'], [1.15, '#ff7a14'], [.75, '#ffd23e'], [.36, '#fff8d8']]) { g.fillStyle = c; g.beginPath(); g.moveTo(-r * k, -r * 1.4); for (let i = 0; i <= 6; i++) { const u = i / 6, a = PI - u * PI; g.lineTo(cos(a) * r * k * (1 + .16 * sin(t * 31 + i * 2.3)), sin(a) * r * k * (1.25 + .3 * sin(t * 27 + i * 1.7))); } g.lineTo(r * k, -r * 1.4); g.quadraticCurveTo(0, -r * 2.6, -r * k, -r * 1.4); g.fill(); }
  }
  // Sobre la mano ya dibujada de las fichas del Elenco: dedos, fuego o metal al rojo
  function remate(m, s, c, r) { if (!m) return; const g = ctx; if (m.f) llama(g, r * 1.15); else if (m.o) dedos(g, s, c, r * .86); else if (m.d) dosDedos(g, c, r * .8); if (m.v) { g.save(); g.globalCompositeOperation = 'lighter'; const k = .75 + .25 * sin(reloj() * 40); g.fillStyle = 'rgba(255,150,40,' + .55 * k + ')'; g.beginPath(); g.arc(0, 2.4, 6.4, 0, PI * 2); g.fill(); g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(0, 2.4, 2.9 * k + .4, 0, PI * 2); g.fill(); g.restore(); } }

  // ------------------------------------------------------------------ boca: [y, medio ancho, medio alto] en la cara y brillo de la garganta
  const BOCA = { broly: [12.9, 4.9, 4.2, '#4dff5e'], bowser: [18.4, 7.4, 4.2, '#ffb12e'], itachi: [12.6, 2.6, 2.4, '#ff9a2e'] };
  const CONBOCA = new Set(['broly', 'aliento', 'katon']);
  function abierta(q, id) { if (!BOCA[id]) return 0; const R = rayoDe(q); if (R && CONBOCA.has(R.k)) return R.c ? (R.k === 'katon' ? 0 : sua(R.p * 1.4 - .3)) : 1; const A = q.anim; if (A?.k === 'roar') return sin(PI * sat((reloj() - A.s) / A.d)); return 0; }
  function boca(q, id) {
    const k = abierta(q, id); if (k < .05) return; const [y, w, h, c] = BOCA[id], g = ctx, W = w * (.72 + .28 * k), H = h * k, t = reloj(); g.save(); { const z = id === 'kaiju' ? 1 : Estilo.testa(id); g.translate(0, (1 - z) * 13); g.scale(z, z); } g.translate(0, y);
    const forma = m => { g.beginPath(); g.moveTo(-W * m, -H * .45 * m); g.quadraticCurveTo(0, -H * 1.05 * m, W * m, -H * .45 * m); g.quadraticCurveTo(W * 1.02 * m, H * 1.05 * m, 0, H * 1.12 * m); g.quadraticCurveTo(-W * 1.02 * m, H * 1.05 * m, -W * m, -H * .45 * m); g.closePath(); };
    forma(1); g.fillStyle = '#3a0710'; g.fill(); g.save(); g.clip(); g.fillStyle = '#d2434f'; g.beginPath(); g.ellipse(0, H * .95, W * .62, H * .62, 0, 0, PI * 2); g.fill();
    g.fillStyle = '#fff8e4'; g.fillRect(-W, -H * 1.1, W * 2, H * .62); g.strokeStyle = 'rgba(60,20,30,.6)'; g.lineWidth = .5; g.beginPath(); for (let i = -2; i <= 2; i++) { g.moveTo(i * W * .34, -H); g.lineTo(i * W * .34, -H * .45); } g.stroke();
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75 + .2 * sin(t * 33); g.fillStyle = c; g.beginPath(); g.ellipse(0, H * .3, W * .85 * k, H * .8 * k, 0, 0, PI * 2); g.fill(); g.restore();
    forma(1); g.strokeStyle = '#1a0a12'; g.lineWidth = 1.35; g.lineJoin = 'round'; g.stroke(); g.restore();
  }
  return { mano, rayo, gesto, golpe, salto, visto, avance, brazo, aire, cuerpo, punta, propias, ang, boca, abierta, remate, dedos, dosDedos, llama, rayoDe, BOCA };
})();
