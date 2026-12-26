'use strict';
// =============================================================== medidor de fluidez (25-12-2026): Ajustes → «Medidor de fluidez» o la tecla F3
// Tres posiciones: apagado, solo los fotogramas por segundo, o completo (gráfica de los últimos segundos y en qué se va el tiempo).
// «Copiar informe» deja en el portapapeles un texto con el equipo, las medias de la partida y los peores tirones, para mandarlo tal cual.
//   Rendimiento.cuadro(s, logica, dibujo)   lo llama frame() (15-online.js) en cada fotograma: segundos reales desde el anterior y milisegundos de cada parte
const Rendimiento = (() => {
  const N = 150, T = new Float32Array(N), J = new Float32Array(N), cuenta = new Uint32Array(400), $n = v => String(v).replace('.', ',');   // cuenta[ms]: cuántos fotogramas han durado eso en esta partida
  let i = 0, de = null, tot = 0, seg = 0, lo = 0, di = 0, malos = [], caja = null, lz = null, tx = null, rato = 0, grafica = null, ultima = null;
  const modo = () => OPT.med || 'no', nueva = () => { cuenta.fill(0); tot = seg = lo = di = 0; malos = []; };
  function equipo() {   // qué tarjeta gráfica está usando de verdad
    if (grafica) return grafica; grafica = 'no se sabe'; try { const c = document.createElement('canvas'), g = c.getContext('webgl') || c.getContext('webgl2'); if (!g) grafica = 'NINGUNA (todo lo hace el procesador)'; else { const e = g.getExtension('WEBGL_debug_renderer_info'), s = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)), m = /ANGLE \([^,]*,\s*([^,]*?)(?: Direct3D.*| \(0x.*)?,/.exec(s); grafica = (m ? m[1] : s).slice(0, 70); if (/swiftshader|basic render|llvmpipe|software/i.test(s)) grafica = 'NINGUNA (' + grafica + ': lo hace el procesador)'; const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } } catch (e) { } return grafica;
  }
  const jugando = () => !!(game && (state === 'playing' || state === 'netguest') && !document.hidden);
  function cuadro(s, a, b) {
    const ms = s * 1000; if (ms > 0 && ms < 3000) { T[i] = ms; J[i] = a + b; i = (i + 1) % N; }
    if (game !== de) { if (de && !de.lobby && tot > 300) ultima = resumen(de); de = game; nueva(); }
    if (jugando() && ms > 0 && ms < 3000 && game.t > .5) { cuenta[Math.min(399, Math.round(ms))]++; tot++; seg += s; lo += a; di += b;
      if (ms > 45) { malos.push({ ms, a, b, t: game.t, n: enemies.length }); if (malos.length > 60) { malos.sort((p, q) => q.ms - p.ms); malos.length = 30; } } }
    if (modo() === 'no') { if (caja) caja.hidden = true; return; } if (!caja) monta(); caja.hidden = false; if ((rato += s) > .25) { rato = 0; pinta(); }
  }
  function reciente() { let n = 0, s = 0, j = 0, p = 0; for (let k = 0; k < N; k++) if (T[k]) { n++; s += T[k]; j += J[k]; if (T[k] > p) p = T[k]; } return n ? { fps: 1000 * n / s, ms: s / n, js: j / n, peor: p } : { fps: 0, ms: 0, js: 0, peor: 0 }; }
  function centil(f) { let q = tot * f; for (let k = 399; k >= 0; k--) { q -= cuenta[k]; if (q <= 0) return k; } return 0; }   // lo que tardan, como poco, los peores fotogramas (f = parte del total)
  // ------------------------------------------------------------------ en pantalla
  function monta() { caja = document.createElement('div'); caja.id = 'medidor'; tx = document.createElement('div'); lz = document.createElement('canvas'); lz.width = 300; lz.height = 72; caja.append(tx, lz); document.body.append(caja); }
  function pinta() {
    const r = reciente(), f = Math.round(r.fps), col = f >= 55 ? '#7fe08a' : f >= 38 ? '#ffd34d' : '#ff7a6b', todo = modo() === 'todo'; caja.className = todo ? 'todo' : ''; caja.style.setProperty('--c', col); lz.hidden = !todo;
    if (!todo) { tx.innerHTML = `<b>${f}</b> FPS`; return; }
    tx.innerHTML = `<b>${f}</b> FPS<i>peor ${Math.round(r.peor)} ms</i><p>Juego ${$n(r.js.toFixed(1))} ms · espera ${$n(Math.max(0, r.ms - r.js).toFixed(1))} ms</p><p>${cv.width}×${cv.height}${OPT.fx === 'bajo' || fxAuto ? ' · menos efectos' : ''} · ${enemies.length} enemigos</p><p>${equipo()} · motor ${Motor.on ? 'propio' : 'del navegador'}</p>`;
    const g = lz.getContext('2d'), h = lz.height; g.clearRect(0, 0, 300, h); g.fillStyle = 'rgba(255,255,255,.16)'; for (const m of [16.7, 33.3]) g.fillRect(0, h - m * 1.4, 300, 1); for (let k = 0; k < N; k++) { const v = T[(i + k) % N], y = Math.min(h, v * 1.4); g.fillStyle = v < 20 ? '#7fe08a' : v < 36 ? '#ffd34d' : '#ff7a6b'; g.fillRect(k * 2, h - y, 1.6, y); }
  }
  { const s = $('optMotor'); if (s) { s.value = store('asedio_motor') || 'auto'; s.addEventListener('input', () => { if (s.value === (store('asedio_motor') || 'auto')) return; store('asedio_motor', s.value); if (typeof net === 'object' && net.role) return; setTimeout(() => location.reload(), 250); }); } }
  // ¿dibuja el navegador con la tarjeta o con el procesador? Se cronometran 60 imágenes grandes: con tarjeta, un par de milisegundos; sin ella, más de 40
  let navega = ''; function navegador() { if (navega) return navega; try { const c = document.createElement('canvas'), s = document.createElement('canvas'), g = c.getContext('2d'), l = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); c.width = c.height = s.width = s.height = 1024; const q = s.getContext('2d'); q.fillStyle = 'rgba(80,120,200,.5)'; q.beginPath(); q.arc(512, 512, 500, 0, TAU); q.fill(); const mide = n => { const t = performance.now(); for (let i = 0; i < n; i++) g.drawImage(s, 0, 0, 1020 + i % 3, 1024); l.drawImage(c, 0, 0, 1, 1, 0, 0, 1, 1); l.getImageData(0, 0, 1, 1); return performance.now() - t; }; mide(4); const ms = mide(60); navega = `${ms < 25 ? 'con la tarjeta gráfica' : 'con el procesador'} (${$n(ms.toFixed(0))} ms)`; } catch (e) { navega = 'no se sabe'; } return navega; }
  function cambia() { OPT.med = { no: 'fps', fps: 'todo', todo: 'no' }[modo()] || 'fps'; saveOpt(); rato = 9; const s = $('optMed'); if (s) { s.value = OPT.med; s.dispatchEvent(new Event('input', { bubbles: true })); } }
  addEventListener('keydown', e => { if (e.key === 'F3') { e.preventDefault(); if (!e.repeat) cambia(); } });
  // ------------------------------------------------------------------ informe para mandar
  function resumen(g) {
    const p = Q => Q && Q.c ? Q.c.fijo ? '—' : Q.c.name : '—', m = Math.round(seg); let s = `${g.lobby ? 'La base' : (BIOMES[curBiomeDe(g)] || {}).name || 'Mapa'} · ${p(me)} · ${m} s medidos\n  media ${Math.round(tot / Math.max(.1, seg))} FPS · el 1 % peor baja a ${Math.round(1000 / Math.max(1, centil(.01)))} FPS\n  por fotograma: lógica ${$n((lo / tot).toFixed(1))} ms, dibujo ${$n((di / tot).toFixed(1))} ms, total ${$n((seg * 1000 / tot).toFixed(1))} ms`;
    const L = malos.slice().sort((a, b) => b.ms - a.ms); let n = 0; for (let k = 45; k < 400; k++) n += cuenta[k]; s += `\n  tirones de más de 45 ms: ${n}`; if (L.length) s += ' (' + L.slice(0, 6).map(q => `${Math.round(q.ms)} ms en ${fmtTime(q.t)}: lógica ${Math.round(q.a)}, dibujo ${Math.round(q.b)}, ${q.n} enemigos`).join(' | ') + ')'; return s;
  }
  let sitio = ''; const curBiomeDe = g => g === game ? (sitio = curBiome) : sitio;
  function informe() {
    const D = window.devicePixelRatio || 1; return ['ASEDIO · informe de fluidez', `Juego: ${window.ASEDIO_PC ? 'programa de Windows' : window.ASEDIO_APK ? 'aplicación de Android' : MOBILE ? 'móvil' : 'navegador'} · motor ${(/(Chrome|Firefox|Version)\/([\d]+)/.exec(navigator.userAgent) || ['?'])[0]}`, `Tarjeta gráfica: ${equipo()}`, `Motor gráfico: ${Motor.on ? 'propio' : 'navegador' + (Motor.fallo ? ' (el propio no ha podido: ' + Motor.fallo + ')' : '')} · el lienzo del navegador dibuja ${navegador()}`, `Procesador: ${navigator.hardwareConcurrency || '?'} hilos · memoria: ${navigator.deviceMemory ? navigator.deviceMemory + ' GB o más' : 'no se sabe'}`,
      `Pantalla: ${innerWidth}×${innerHeight} (×${$n(+D.toFixed(2))}) · se dibuja a ${cv.width}×${cv.height}`, `Ajustes: nitidez ${OPT.res || 'auto'} (${$n(NITIDEZ)}), efectos ${fxReal}${fxAuto ? ' (bajados solos)' : ''}`, tot > 60 ? 'Ahora: ' + resumen(game) : '', ultima ? 'Partida anterior: ' + ultima : ''].filter(Boolean).join('\n');
  }
  async function copia() { let s = informe(); if (window.AsedioPC && AsedioPC.gpu) try { const q = await AsedioPC.gpu(); if (q) s += '\nPrograma: ' + q; } catch (e) {} try { await navigator.clipboard.writeText(s); return true; } catch (e) { const t = document.createElement('textarea'); t.value = s; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { } t.remove(); return ok; } }
  setInterval(() => { if (game && !game.lobby) sitio = curBiome; }, 2000);
  return { cuadro, informe, copia, cambia, reciente };
})();
