'use strict';
// =============================================================== actualizar el juego desde dentro (25-12-2026). Solo en el programa de escritorio y en la aplicación de Android: en la web no existe AsedioPC y esto no hace nada.
// El trabajo lo hacen herramientas/exe/app/actualiza.js y herramientas/apk/src/asedio/juego/Juego.java; aquí están el botón del menú principal y el apartado «Versión» de los ajustes. E.fase: mirando, dia, hay, bajando, lista, fallo, error
const Actualiza = (() => {
  if (!window.AsedioPC) return null; const el = (n, c, h) => { const e = document.createElement(n); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; }, mb = b => b < 1e6 ? Math.max(1, Math.round(b / 1e3)) + ' kB' : (b / 1e6).toFixed(b < 1e7 ? 1 : 0).replace('.', ',') + ' MB';
  let E = { fase: 'nada' }, quiere = false; const libre = () => !net.role && (Menu.on || !game || game.lobby);
  // el botón del menú: solo sale cuando hay algo que actualizar
  const bm = el('button', '', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2h6v9h5l-8 8.500L4 11h5zM3 20h18v3H3z"/></svg><span></span><i></i>'); bm.id = 'mpNueva'; bm.type = 'button'; bm.hidden = true; document.querySelector('#mp nav').append(bm); Menu.suma(bm, () => pulsa());
  // el apartado de los ajustes
  const g = el('div', 'ogrupo overs', '<h3>Versión del juego</h3><div class="opt"><span></span><button class="btn" type="button"></button></div><div class="pbarra"><i></i></div><ul></ul>'), tx = g.querySelector('span'), bo = g.querySelector('button'), ba = g.querySelector('.pbarra'), ul = g.querySelector('ul'); document.querySelector('#options .creditos').before(g); bo.onclick = () => pulsa();
  const bp = el('button', 'btn', AsedioPC.apk ? 'Actualizar la aplicación' : 'Descargar el programa nuevo'); bp.type = 'button'; bp.hidden = true; bp.onclick = () => AsedioPC.pagina(); g.append(bp);
  function pulsa() { sfx('pickup'); if (E.fase === 'hay' || E.fase === 'fallo') { quiere = true; AsedioPC.baja(); } else if (E.fase === 'lista') aplica(); else if (appNueva()) AsedioPC.pagina(); else if (E.fase !== 'bajando' && E.fase !== 'mirando') AsedioPC.mira(); }
  const appNueva = () => AsedioPC.apk && E.programa && E.fase === 'dia';   // en Android, la propia aplicación también se cambia con el botón
  function aplica() { if (libre()) { document.body.classList.add('recarga'); setTimeout(() => AsedioPC.usa(), 260); } }
  function pinta() {
    const f = E.fase, p = E.bytes ? Math.min(1, E.hecho / E.bytes) : 0, pc = Math.floor(p * 100) + ' %', li = libre(), sub = (t, s) => { tx.textContent = t; const m = el('small'); m.textContent = s; tx.append(m); };
    bm.hidden = !['hay', 'bajando', 'lista', 'fallo'].includes(f) && !appNueva(); bm.style.setProperty('--v', f === 'bajando' ? p : 0); bm.querySelector('span').textContent = f === 'bajando' ? 'Bajando' : f === 'lista' ? 'Reiniciar' : f === 'fallo' ? 'Reintentar' : 'Actualizar'; bm.querySelector('i').textContent = f === 'bajando' ? pc : f === 'hay' ? mb(E.bytes) : '';
    const mia = E.fecha ? 'Tienes la del ' + E.fecha + '.' : '';
    if (f === 'hay') sub('Hay una versión nueva', `Del ${E.nfecha}. Se bajan ${mb(E.bytes)}; tu partida guardada no cambia.`); else if (f === 'bajando') sub('Bajando la versión nueva', `${mb(E.hecho)} de ${mb(E.bytes)}. Puedes seguir jugando.`); else if (f === 'lista') sub('Versión nueva lista', li ? 'Se abre al reiniciar el juego.' : 'Se abre al volver a la base y reiniciar, o la próxima vez que entres.'); else if (f === 'fallo' || f === 'error') sub(f === 'fallo' ? 'No se ha podido actualizar' : 'Versión del juego', E.msg + (f === 'error' ? ' ' + mia : '')); else sub(f === 'dia' ? 'Tienes la última versión' : 'Versión del juego', mia);
    bo.textContent = { mirando: 'Buscando…', hay: 'Actualizar', bajando: pc, lista: 'Reiniciar', fallo: 'Reintentar' }[f] || 'Buscar'; bo.disabled = f === 'mirando' || f === 'bajando' || f === 'lista' && !li; bo.classList.toggle('primary', f === 'hay' || f === 'lista'); ba.hidden = f !== 'bajando'; ba.firstChild.style.width = p * 100 + '%';
    ul.innerHTML = ''; if (f === 'hay') for (const n of E.notas || []) { const l = el('li'); l.textContent = n; ul.append(l); } ul.hidden = !ul.children.length; bp.hidden = !E.programa;
  }
  AsedioPC.avisa(o => { const a = E.fase; E = o; pinta(); if (o.fase === 'lista' && a === 'bajando' && quiere) { if (Menu.on && !lobbyPanel) aplica(); else avisaLista(); } });
  const avisaLista = () => Marcador.avisa({ col: '#7fd66a', sub: 'ACTUALIZACIÓN', tit: 'Versión nueva lista: reinicia en Ajustes', L: 5 });
  new MutationObserver(() => { if (document.getElementById('options').classList.contains('show')) pinta(); }).observe(document.getElementById('options'), { attributes: true, attributeFilter: ['class'] });
  AsedioPC.estado().then(o => { E = o; pinta(); setTimeout(() => AsedioPC.mira(), 1200); }); return { get E() { return E; }, pulsa };
})();
