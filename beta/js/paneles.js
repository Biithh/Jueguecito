'use strict';
// =============================================================== paneles: opciones, pausa, vestuario, logros, gachapón y teletransportador (aspecto en css/paneles.css)
// Los controles de siempre siguen ahí (mismos id); aquí se colocan en tarjetas y los desplegables del navegador pasan a ser botones.
const Paneles = (() => {
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
  const fav = c => store('asedio_fav_' + c.id) === '1', xp = c => Number(store('asedio_mx_' + c.id)) || 0;
  // ------------------------------------------------------------------ tarjeta común: título a la izquierda y equis a la derecha
  function caja(id, cierra) {
    const p = $(id), b = el('div', 'pcaja'), cab = el('div', 'pcab'); b.append(...p.childNodes); const h = b.querySelector('h2'); h.removeAttribute('style'); cab.append(h); b.prepend(cab); p.append(b); if (cierra) equis($(cierra), b); return b;
  }
  function equis(x, donde) { x.className = 'pequis'; x.setAttribute('aria-label', 'Cerrar'); x.title = 'Cerrar (Esc)'; donde.append(x); }
  // ------------------------------------------------------------------ botones en lugar de un desplegable; el <select> se queda oculto y es quien guarda el valor
  function segmento(sel, cortos, siNo) {
    const pon = v => { if (sel.value === v) return; sel.value = v; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); sfx(OPT.snd === 'clasico' ? 'pickup' : 'uielige'); sinc(); };
    if (siNo) { const b = el('button', 'inter'); b.type = 'button'; b.setAttribute('role', 'switch'); b.onclick = () => pon(sel.value === siNo[0] ? siNo[1] : siNo[0]); const sinc_ = () => { const on = sel.value === siNo[0]; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }; lista.push(sinc_); return b; }
    const d = el('div', 'seg'), B = [...sel.options].map((o, i) => { const b = el('button', '', cortos[i]); b.type = 'button'; b.title = o.textContent; b.onclick = () => pon(o.value); d.append(b); return [b, o.value]; }); lista.push(() => B.forEach(([b, v]) => b.classList.toggle('on', sel.value === v))); return d;
  }
  const lista = [], sinc = () => lista.forEach(f => f());
  function opciones() {
    const b = caja('options', 'btnOptBack'), G = el('div', 'ogrupos'), fila = (id, tit, sub, hazlo) => { const s = $(id), f = el('div', 'opt', `<span>${tit}${sub ? `<small>${sub}</small>` : ''}</span>`), c = hazlo(s); s.setAttribute('aria-label', tit); f.append(c); if (c !== s && !c.contains(s)) f.append(s); return f; };
    const desl = s => { const d = el('div', 'desl'), n = el('b'); d.append(s, n); const p = () => { n.textContent = s.value; s.style.setProperty('--v', s.value + '%'); }; s.addEventListener('input', p); lista.push(p); return d; }, seg = (...c) => s => segmento(s, c), si = (a, z) => s => segmento(s, 0, [a, z]);
    const grupo = (t, ...f) => { const g = el('div', 'ogrupo', `<h3>${t}</h3>`); g.append(...f); G.append(g); return g; };
    grupo('Sonido', fila('optVol', 'Volumen', '', desl), fila('optAmb', 'Ambiente', '', desl), fila('optSnd', 'Estilo de sonido', '', seg('Nuevo', 'Clásico')), fila('optRep', 'Sonidos que se repiten', 'Golpes, bajas y gemas', seg('Vivos', 'Medidos', 'Discretos')), fila('optVoices', 'Voces de los personajes', '', si('1', '0')));
    grupo('Imagen', fila('optFx', 'Efectos', 'Con menos, va más fluido', seg('Todos', 'Menos')), fila('optRes', 'Nitidez', 'Automática: se ajusta a tu equipo', seg('Auto', 'Máxima', 'Alta', 'Media', 'Baja')), fila('optDark', 'Oscuridad del mapa', '', seg('Normal', 'Suave', 'Nada')), fila('optNums', 'Números de daño', '', seg('Todos', 'Críticos', 'No')), fila('optNumj', 'Juntar los números', 'Uno por enemigo que va sumando', si('si', 'no')), fila('optShake', 'Temblor de pantalla', '', si('1', '0')));
    grupo('Fluidez', fila('optMotor', 'Motor gráfico', 'Al cambiarlo se recarga el juego', seg('Automático', 'Propio', 'Navegador')), fila('optMed', 'Medidor en pantalla', MOBILE ? '' : 'También con la tecla F3', seg('No', 'FPS', 'Completo')), el('p', 'inf', 'Juega un rato y copia el informe: dice cómo te ha ido y en qué se va el tiempo.'), (() => { const d = el('div', 'obtn'), x = $('btnInforme'); x.textContent = 'Copiar informe'; x.onclick = async () => { const ok = await Rendimiento.copia(); x.textContent = ok ? 'Copiado: ya puedes pegarlo' : 'No se ha podido copiar'; setTimeout(() => { x.textContent = 'Copiar informe'; }, 2600); }; d.append(x); return d; })());
    grupo('La base', fila('optBase', 'Estilo de la base', 'Solo cambia los adornos. Automático va con la fecha', seg('Automático', 'Navidad', 'Halloween', 'Primavera', 'Verano', 'Nada')));
    grupo('Partida', fila('optDiff', 'Dificultad', 'Fácil da ×0,7 monedas y Difícil ×1,5', seg('Fácil', 'Normal', 'Difícil')), (() => { const d = el('div', 'obtn'); $('btnTuto').textContent = 'Repetir tutorial'; $('btnAMenu').textContent = 'Menú principal'; d.append($('btnTuto'), $('btnAMenu')); return d; })());
    const m = $('saveMsg'); m.textContent = 'Guarda monedas, personajes y logros en un archivo para llevarlos a otro equipo.'; const d = el('div', 'obtn'); $('btnExport').textContent = 'Exportar'; $('btnImport').textContent = 'Importar'; d.append($('btnExport'), $('btnImport')); grupo('Tu partida guardada', m, d, $('fileImport')); G.append(b.querySelector('.creditos'));
    b.querySelectorAll('.opts,.btns').forEach(q => q.remove()); b.append(G);
    $('optBase').closest('.opt').classList.add('entera');
  }
  // ------------------------------------------------------------------ pausa: quién eres, cómo va la partida y tus mejoras
  function pausa(Q, pie) {
    const c = Q.c, L = $('pauseList'), t = el('div', 'pzq', `<div><b>${c.name}</b><span>${c.weapon} · nivel ${Q.level}</span></div>`); t.prepend(Taller.icon(c, false, 192));
    if (!pie) t.append(el('div', 'pzd', [['Oleada', game.wave], ['Tiempo', fmtTime(game.t)], ['Bajas', miles_(stats.kills)]].map(([n, v]) => `<div><b>${v}</b><small>${n}</small></div>`).join('')));
    L.innerHTML = ''; L.append(t); if (pie) { L.append(el('p', 'pzv', pie)); return; } const n = Object.keys(Q.upgrades).length; L.append(el(n ? 'div' : 'p', n ? 'pzm' : 'pzv', n ? upgradesHtml().replace('Mejoras: ', '') : 'Aún no tienes mejoras: sube de nivel para elegir la primera.'));
  }
  // ------------------------------------------------------------------ vestuario
  const mira = 'IntersectionObserver' in window ? new IntersectionObserver(L => { for (const q of L) if (q.isIntersecting) { mira.unobserve(q.target); cara(q.target); } }, { root: $('tiles'), rootMargin: '260px' }) : null;
  function cara(e) { e.querySelector('canvas').replaceWith(Taller.icon(skView(CHARS[+e.dataset.i]), false, 176)); }
  function tarjeta(c, i) {
    const lock = !isUnlocked(c.id), e = el('button', 'tile' + (lock ? ' locked' : '') + (c.mito ? ' fresh' : ''), `<span class="key">${i < 9 ? i + 1 : i === 9 ? 0 : ''}</span><canvas width="2" height="2"></canvas><span class="tn">${c.name}</span>${lock ? '<span class="cand"></span>' : fav(c) ? '<span class="fv">★</span>' : ''}`);
    e.type = 'button'; e.dataset.i = i; e.title = `${c.name} · ${RARITY[charRarity(c.id)].name}`; e.style.setProperty('--tone', c.color); e.style.setProperty('--rar', RARITY[charRarity(c.id)].col); e.onclick = () => showDetail(i); mira ? mira.observe(e) : cara(e); return e;
  }
  const seg_ = s => s > 0 ? String(Math.round(s * 10) / 10).replace('.', ',') + ' s' : '';
  function laC(c) { const s = SKD[c.skin]?.evo?.sec || EVO[c.id]?.sec; return s ? [s[0], s[2], s[1]] : null; }
  function ficha(c, i) {
    const D = $('detail'), rar = RARITY[charRarity(c.de || c.id)], rol = ROLES.find(q => q[0] === roleOf(c.de || c.id)), mio = isUnlocked(c.id), x = xp(CHARS[i]), nv = 1 + Math.floor(x / 100), T = MOBILE ? ['HABILIDAD', 'C', 'ULTI'] : ['CLIC DER.', 'C', 'Q'], C = laC(c);
    D.style.setProperty('--tone', '#' + Emblemas.tono(c).map(v => Math.round(v).toString(16).padStart(2, '0')).join('')); D.innerHTML = '';
    const cab = el('div', 'dcab', `<div><h3>${c.name}</h3><p>${c.weapon} · ${rol[1].replace(/^\S+\s/, '')}${c.atlas != null ? ' · ' + Atlas.source(c.atlas) : ''}</p><div class="dchips"><b style="color:${rar.col}">${rar.name}</b><button class="df"></button>${!net.role && game.lobby ? '<button class="dp">Probar</button>' : ''}<button class="dv">Ver técnicas</button></div></div>`);
    cab.prepend(Taller.icon(c, false, 256)); const f = cab.querySelector('.df'), pf = () => { const s = fav(CHARS[i]); f.textContent = s ? '★ Favorito' : '☆ Favorito'; f.classList.toggle('si', s); }; pf(); f.onclick = () => { store('asedio_fav_' + CHARS[i].id, fav(CHARS[i]) ? '0' : '1'); pf(); const t = $('tiles').querySelector(`[data-i="${i}"]`); if (t) { t.querySelector('.fv')?.remove(); if (fav(CHARS[i]) && mio) t.append(el('span', 'fv', '★')); } nexo.filter(); };
    const pr = cab.querySelector('.dp'); if (pr) pr.onclick = () => nexo.prueba(i); cab.querySelector('.dv').onclick = () => verPulso(i); D.append(cab, el('div', 'dd', dedos(c.desc)));
    D.append(el('div', 'dstat', c.bars.map((b, k) => `<div>${['Vida', 'Velocidad', 'Potencia', 'Alcance'][k]}<i style="--c:${['#ff6b6b', '#57b8ff', '#ffcf3a', '#9be15d'][k]};--v:${Math.round(clamp(b, .05, 1) * 100)}%"></i></div>`).join('')));
    const tec = (k, n, d, cd) => { const t = el('div', 'dtec', `<b><kbd>${T[k]}</kbd>${n}<em>${cd || ''}</em></b><p>${d}</p>`); t.prepend(Emblemas.lienzo({ c }, k, 54)); return t; };
    D.append(tec(0, c.ability.name, dedos(c.ability.desc), seg_(c.ability.cd))); if (C) D.append(tec(1, C[0], dedos(C[1]) + ' <span style="color:var(--pg)">Se consigue con una evolución.</span>', seg_(C[2]))); D.append(tec(2, c.ult.name, dedos(c.ult.desc))); if (c.passive) D.append(el('div', 'dtec pas', `<b><kbd>PASIVA</kbd>${c.passive.name}</b><p>${c.passive.desc}</p>`));
    const v = c.id === 'kaiju' ? gzStyleHtml() : SKINS[c.de || c.id] && c.atlas == null ? skStyleHtml(c.de || c.id) : ''; if (v) { const h = el('div', '', v); D.insertBefore(h.firstElementChild, D.children[1]); }
    const m = el('div', 'dmae', `<b>Maestría ${nv}<small>${x % 100} de 100 para la siguiente</small></b><div class="pbarra"><i style="width:${x % 100}%"></i></div>`), a = el('div', 'seg'); Laureles.list.forEach((s, k) => { const b = el('button', Laureles.read(CHARS[i].id) === k ? 'on' : '', s.split(' · ')[0] + (nv < Laureles.levels[k] ? ` (nv. ${Laureles.levels[k]})` : '')); b.type = 'button'; b.disabled = nv < Laureles.levels[k]; b.title = 'Aura que llevas a los pies'; b.onclick = () => { Laureles.pon(CHARS[i].id, k); a.querySelectorAll('button').forEach((q, j) => q.classList.toggle('on', j === k)); sfx('pickup'); }; a.append(b); }); m.append(a); D.append(m);
    const pie = el('div', 'dpie', Armario.boton(c) || (mio ? `<button class="btn primary play" id="btnPlay">Elegir a ${c.name}</button>` : `<button class="btn play" id="btnPlay" disabled>Sale en el gachapón, o por ${rar.cost} fragmentos</button>`)); D.append(pie); D.scrollTop = 0;
  }
  // ------------------------------------------------------------------ logros: medalla de bronce, plata u oro según lo que dan
  const MED = [['#e2905a', '#8a4a26', '#ffd0a8'], ['#c8d3e6', '#6b7a96', '#ffffff'], ['#ffcf3a', '#a86a00', '#fff3b8']];
  function medalla(cv, a, ok) {
    const g = cv.getContext('2d'), [A, B, L] = ok ? MED[a.c >= 200 ? 2 : a.c >= 80 ? 1 : 0] : ['#3a3560', '#262147', '#4a4478']; cv.width = cv.height = 104; g.translate(52, 52); const f = (n, r, q, c) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const R = i % 2 ? r * q : r, w = Math.PI * i / n; g.lineTo(Math.cos(w) * R, Math.sin(w) * R); } g.closePath(); g.fillStyle = c; g.fill(); };
    g.lineJoin = 'round'; f(12, 50, .9, '#0b0818'); f(12, 45, .9, B); g.beginPath(); g.arc(0, -2, 37, 0, TAU); g.fillStyle = A; g.fill(); g.beginPath(); g.arc(0, -2, 37, Math.PI * 1.05, Math.PI * 1.6); g.lineWidth = 4; g.lineCap = 'round'; g.strokeStyle = L; g.stroke(); g.beginPath(); g.arc(0, -2, 28, 0, TAU); g.fillStyle = B; g.fill();
  }
  // lo que se cuenta entre partidas: cuánto llevas
  function hecho(a) { const t = achTotals(), q = { tot5k: [t.kills, 5000], tot25k: [t.kills, 25000], jefe25: [t.bosses, 25], partidas10: [t.games, 10], partidas100: [t.games, 100], pjs10: [t.chars.length, 10], pjs30: [t.chars.length, 30], rico: [getCoins(), 10000] }[a.id]; return q && q[0] > 0 ? q : null; }
  function logros() {
    const got = achGot(), n = achCount(), L = $('achList'), O = ACH.slice().sort((a, b) => !!got[b.id] - !!got[a.id]); $('achSub').innerHTML = `<b style="color:#fff">${n} de ${ACH.length}</b> conseguidos · cada uno da monedas<div class="pbarra" style="margin-top:7px"><i style="width:${n / ACH.length * 100}%"></i></div>`; L.innerHTML = '';
    for (const a of O) { const ok = !!got[a.id], e = el('div', 'ach logro' + (ok ? ' ok' : ' no'), `<canvas></canvas><b>${a.name}</b><span>${a.desc}</span><i>${ok ? 'Conseguido' : '+' + a.c + ' monedas'}</i>`), cv = e.firstChild; medalla(cv, a, ok); const pinta = () => { const m = ok ? a.c >= 200 ? 2 : a.c >= 80 ? 1 : 0 : -1, c = Mejoras.silueta(SIMB.logros[a.id], ...(m < 0 ? ['#6a6396', '#575080', '#1a1634'] : [['#fff0e0', '#ffc79a', '#4a2008'], ['#ffffff', '#cfdaf0', '#2c374f'], ['#fffbe0', '#ffd95a', '#5a3500']][m])); if (!c) return setTimeout(pinta, 200); cv.getContext('2d').drawImage(c, -27, -29, 54, 54); }; pinta(); const h = hecho(a); if (!ok && h) { const p = document.createElement('div'); p.className = 'pbarra lpro'; p.innerHTML = `<i style="width:${Math.min(1, h[0] / h[1]) * 100}%"></i>`; e.lastElementChild.innerHTML = `+${a.c}<u>${h[0].toLocaleString('es-ES')} / ${h[1].toLocaleString('es-ES')}</u>`; e.insertBefore(p, e.lastElementChild); } L.append(e); }
  }
  // ------------------------------------------------------------------ montaje
  opciones(); caja('pause'); { const b = el('button', 'btn', 'Opciones'); b.id = 'btnPausaOpt'; b.onclick = () => { openOptions(true); }; $('btnResume').textContent = 'Continuar'; $('btnResume').after(b); }
  caja('achPanel', 'btnAchClose').querySelector('.pcab').append($('tabAch').parentNode); $('tabAch').textContent = 'Logros'; $('tabBest').textContent = 'Bestiario'; caja('synPanel', 'btnSynClose'); caja('perkPanel', 'btnPerkClose').append($('btnPerkReset')); caja('forge');
  { const b = caja('gachaPanel', 'btnGachaClose'), a = el('div', 'gaseg'); a.id = 'gachaAseg'; b.querySelector('.pcab').append($('gTabPull').parentNode); $('gTabPull').textContent = 'Tirar'; $('gTabShop').textContent = 'Canjear fragmentos'; $('gachaCv').after(a); $('gachaInfo').className = 'gdatos'; }
  { const b = caja('netPanel', 'btnNetClose'), d = el('div', 'ndos'); $('netHostBox').before(d); d.append($('netHostBox'), $('netJoinBox'), $('netLeaveBox')); $('netHostBox').querySelector('b').after($('netCodeBig')); $('btnHost').classList.add('primary'); }
  equis($('btnMenuClose'), $('menu').querySelector('.menubar')); $('menuTitle').textContent = 'Vestuario';
  new MutationObserver(() => { if ($('options').classList.contains('show')) sinc(); }).observe($('options'), { attributes: true, attributeFilter: ['class'] });
  return { ficha, tarjeta, pausa, logros, sinc, medalla };
})();
