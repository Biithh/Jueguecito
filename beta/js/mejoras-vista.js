'use strict';
// =============================================================== mejoras: iconos modelados, aviso de las guardadas y pantalla de cartas
// Las guardadas son un montón de cartas en el marcador. Al pulsar V salen boca abajo de ahí, vuelan a su sitio y se giran con el
// brillo de su rareza; la elegida vuela a tu fila de mejoras y las otras caen. Solo aspecto: quién elige y qué sale está en 05-base.js.
const Mejoras = (() => {
  const { min, max, sin, cos, PI, hypot, random } = Math, TAU2 = PI * 2, sat = x => min(1, max(0, x)), S = x => { x = sat(x); return x * x * (3 - 2 * x); };
  const calma = matchMedia('(prefers-reduced-motion: reduce)'), poco = () => calma.matches || OPT.fx === 'bajo';
  const ORD = ['sword', 'burst', 'crosshair', 'fast', 'reload', 'ammo', 'boot', 'heart', 'heartplus', 'magnet', 'bolt', 'bomb', 'snow', 'drop', 'pierce', 'multi', 'shield', 'book', 'hourglass', 'flame', 'reach', 'clones', 'star', 'moneda'];
  const IMG = new Image(), idx = k => { const i = ORD.indexOf(k); return i < 0 ? 22 : i; }; let lista = false; const memo = new Map(); IMG.onload = () => { (Motor.on ? Motor.trae(IMG, IMG.src) : Promise.resolve()).then(() => { lista = true; }); }; IMG.src = 'img/arte/iconos.webp';
  const hex = c => { const m = /^#(..)(..)(..)/.exec(c || ''); return m ? [1, 2, 3].map(i => parseInt(m[i], 16)) : [148, 163, 184]; }, tono = (c, k) => `rgb(${hex(c).map(v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))})`;
  // ---------------------------------------------------------------- iconos
  // símbolos de las mejoras propias y de los logros: silueta clara con borde oscuro, teñida una vez por celda y color
  const SIM = new Image(), teñ = new Map(); let sim = false; SIM.onload = () => { sim = true; }; SIM.src = 'img/arte/simbolos.webp';
  function silueta(i, c1, c2, c3) {
    if (!sim) return null; const key = i + c1 + c2 + c3; let c = teñ.get(key); if (c) return c; const N = 112, S0 = 100, h = (col, f) => { const q = document.createElement('canvas'), g = q.getContext('2d'); q.width = q.height = N; g.drawImage(SIM, i % 24 * 80, (i / 24 | 0) * 80, 80, 80, 6, 6, S0, S0); g.globalCompositeOperation = 'source-in'; if (f) { const G = g.createLinearGradient(0, 14, 0, 98); G.addColorStop(0, col); G.addColorStop(.52, col); G.addColorStop(.53, f); G.addColorStop(1, f); g.fillStyle = G; } else g.fillStyle = col; g.fillRect(0, 0, N, N); return q; };
    c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), o = h(c3); for (let j = 0; j < 12; j++) g.drawImage(o, cos(j * PI / 6) * 3.6, sin(j * PI / 6) * 3.6 + 1.4); g.drawImage(h(c1, c2), 0, 0); teñ.set(key, c); return c;
  }
  const celda = k => k && k[0] === '~' ? parseInt(k.slice(1)) : -1;
  function pinta(g, k, x, y, s) { const n = celda(k); if (n >= 0) { const c = silueta(n, '#ffffff', '#d7dcf3', '#0a0d1a'); if (c) { s *= 1.12; g.drawImage(c, x - s / 2, y - s / 2, s, s); return; } k = k.split(':')[1]; } const i = idx(k); g.drawImage(IMG, i % 8 * 128, (i >> 3) * 128, 128, 128, x - s / 2, y - s / 2, s, s); }
  function ficha(k, col, gold) {   // cuadradito con volumen: el de la fila de abajo y el de las listas
    if (!lista || celda(k) >= 0 && !sim) return null; const key = k + col + (gold ? 'g' : ''); if (memo.has(key)) return memo.get(key);
    const c = document.createElement('canvas'), g = c.getContext('2d'), h = gold ? '#e0a010' : col; c.width = c.height = 96; const R = (x, y, w, q) => { g.beginPath(); g.roundRect(x, y, w, w, q); };
    g.fillStyle = 'rgba(0,0,0,.55)'; R(4, 7, 88, 21); g.fill(); const G = g.createRadialGradient(38, 26, 4, 48, 48, 66); G.addColorStop(0, tono(h, -.3)); G.addColorStop(.6, tono(h, -.68)); G.addColorStop(1, tono(h, -.86)); g.fillStyle = G; R(4, 3, 88, 21); g.fill();
    g.lineWidth = gold ? 5 : 3.5; const B = g.createLinearGradient(0, 3, 0, 91); B.addColorStop(0, tono(h, .45)); B.addColorStop(.5, tono(h, -.1)); B.addColorStop(1, tono(h, -.5)); g.strokeStyle = B; R(6, 5, 84, 19); g.stroke(); pinta(g, k, 48, 47, 74); memo.set(key, c); return c;
  }
  const html = (k, col, gold, cls = '') => { const n = celda(k); if (n >= 0) return `<i class="mico sil ${cls}${gold ? ' oro' : ''}" style="--ic:${gold ? '#e0a010' : col};--px:${n % 24 / 23 * 100}%;--py:${(n / 24 | 0) / (SIMB.filas - 1) * 100}%;--fl:${SIMB.filas}"></i>`; const i = idx(k); return `<i class="mico ${cls}${gold ? ' oro' : ''}" style="--ic:${gold ? '#e0a010' : col};--px:${i % 8 / 7 * 100}%;--py:${(i >> 3) / 2 * 100}%"></i>`; };
  // ---------------------------------------------------------------- dorso de las cartas (también el del marcador)
  let DOR = null;
  function dorso() {
    if (DOR) return DOR; const c = DOR = document.createElement('canvas'), W = c.width = 252, H = c.height = 340, g = c.getContext('2d'), R = (m, q) => { g.beginPath(); g.roundRect(m, m, W - m * 2, H - m * 2, q); };
    const G = g.createLinearGradient(0, 0, W, H); G.addColorStop(0, '#2b3a63'); G.addColorStop(.5, '#16203c'); G.addColorStop(1, '#0c1226'); g.fillStyle = G; R(0, 26); g.fill();
    g.save(); R(12, 18); g.clip(); g.strokeStyle = 'rgba(148,178,255,.13)'; g.lineWidth = 2; for (let i = -20; i < 40; i++) { g.beginPath(); g.moveTo(i * 22, 0); g.lineTo(i * 22 + H, H); g.moveTo(i * 22, 0); g.lineTo(i * 22 - H, H); g.stroke(); } const V = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 190); V.addColorStop(0, 'rgba(255,214,110,.34)'); V.addColorStop(.45, 'rgba(40,58,110,.2)'); V.addColorStop(1, 'rgba(4,7,18,.72)'); g.fillStyle = V; g.fillRect(0, 0, W, H); g.restore();
    const oro = g.createLinearGradient(0, 0, 0, H); oro.addColorStop(0, '#ffe9ac'); oro.addColorStop(.5, '#c98f2b'); oro.addColorStop(1, '#7c4f12'); g.strokeStyle = oro; g.lineWidth = 7; R(6, 22); g.stroke(); g.lineWidth = 2; R(18, 14); g.stroke();
    g.translate(W / 2, H / 2); g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 4; i++) g.lineTo(cos(i * PI / 2) * 74, sin(i * PI / 2) * 92); g.closePath(); g.fillStyle = 'rgba(9,13,30,.85)'; g.fill(); g.stroke();
    g.beginPath(); for (const [x, y] of [[0, -48], [38, -4], [17, -4], [17, 40], [-17, 40], [-17, -4], [-38, -4]]) g.lineTo(x, y); g.closePath(); g.fillStyle = oro; g.shadowColor = '#ffcf5a'; g.shadowBlur = 22; g.fill(); return c;
  }
  // ---------------------------------------------------------------- chispas por encima de la pantalla
  let CV = null, CAPA = null, PZ = [], corre = 0, ant = 0;
  function capa() { if (CAPA) return; CAPA = document.createElement('div'); CAPA.id = 'luCapa'; CV = document.createElement('canvas'); CAPA.append(CV); document.body.append(CAPA); }
  function chispas(x, y, col, n, v = 260, o = {}) { if (poco()) n = Math.ceil(n * .4); const c = hex(col).join(); for (let i = 0; i < n; i++) { const a = o.a === undefined ? random() * TAU2 : o.a + (random() - .5) * (o.ab || 1), k = v * (.25 + random() * .85); PZ.push({ x: x + (random() - .5) * (o.w || 0), y: y + (random() - .5) * (o.h || 0), vx: cos(a) * k, vy: sin(a) * k, t: 0, l: (o.l || .7) * (.6 + random() * .7), r: (o.r || 5) * (.5 + random()), c, k: i % 3, g: o.g === undefined ? 120 : o.g }); } anda(); }
  function onda(x, y, col, r, l = .5) { PZ.push({ x, y, vx: 0, vy: 0, t: 0, l, r, c: hex(col).join(), k: 9, g: 0 }); anda(); }
  function anda() { capa(); if (!corre) { ant = performance.now(); corre = requestAnimationFrame(cuadro); } }
  function cuadro(ah) {
    const dt = min(.05, max(0, ah - ant) / 1000), W = innerWidth, H = innerHeight, g = CV.getContext('2d'); ant = ah; if (CV.width !== W || CV.height !== H) { CV.width = W; CV.height = H; } g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    for (const p of PZ) { p.t += dt; const f = p.t / p.l; if (f >= 1) continue; p.x += p.vx * dt; p.y += p.vy * dt; const fr = Math.exp(-3 * dt); p.vx *= fr; p.vy = p.vy * fr + p.g * dt; const al = (1 - f) ** 1.3;
      if (p.k === 9) { const r = p.r * (.25 + .75 * (1 - (1 - f) ** 3)); g.globalAlpha = al * .8; g.strokeStyle = `rgb(${p.c})`; g.lineWidth = 1 + 9 * (1 - f); if (p.r > 140) { const w = 90 + r * .62, h = 130 + r * .72; g.beginPath(); g.roundRect(p.x - w, p.y - h, w * 2, h * 2, 26 + r * .3); g.stroke(); } g.globalAlpha = al * .75;   // el destello tiene la forma de la carta
      g.drawImage(cdSoft(p.c), p.x - r, p.y - r, r * 2, r * 2); continue; }
      g.globalAlpha = al; const q = p.r * (1 - f * .5) * 3; g.drawImage(cdSoft(p.c), p.x - q, p.y - q, q * 2, q * 2); if (p.k) { const v = hypot(p.vx, p.vy) || 1, l = min(16, v * .045) + 1.5; g.strokeStyle = '#fff'; g.lineWidth = p.r * .42 * (1 - f); g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx / v * l, p.y - p.vy / v * l); g.stroke(); } }
    PZ = PZ.filter(p => p.t < p.l); corre = PZ.length ? requestAnimationFrame(cuadro) : 0; if (!corre) g.clearRect(0, 0, W, H);
  }
  // ---------------------------------------------------------------- las cartas
  const GEMAS = { menor: 1, comun: 1, rara: 2, epica: 3, propia: 2, evo: 3, leg: 4 }, FUERTE = { epica: 1, evo: 1, leg: 2 };
  function escena(cv, cd) {   // la ilustración: el icono sobre un foco de luz y, en las tuyas, tu propio personaje
    const W = cv.width = 504, H = cv.height = 248, g = cv.getContext('2d'), c = cd.border.startsWith('#') ? cd.border : ({ comun: '#94a3b8', rara: '#3b82f6', epica: '#a855f7' })[cd.t] || '#94a3b8', mio = !!cd.mio && me, X = W / 2, Y = 122;
    const G = g.createRadialGradient(X, Y, 10, X, Y, 300); G.addColorStop(0, tono(c, -.18)); G.addColorStop(.45, tono(c, -.6)); G.addColorStop(1, tono(c, -.88)); g.fillStyle = G; g.fillRect(0, 0, W, H); g.save(); g.globalCompositeOperation = 'lighter'; g.translate(X, Y);
    for (let i = 0; i < 18; i++) { const a = i * TAU2 / 18 + .1, w = .05 + .05 * (i * 7 % 5) / 4, L = g.createLinearGradient(0, 0, cos(a) * 280, sin(a) * 280); L.addColorStop(0, `rgba(${hex(c)},.34)`); L.addColorStop(1, `rgba(${hex(c)},0)`); g.fillStyle = L; g.beginPath(); g.moveTo(0, 0); g.lineTo(cos(a - w) * 300, sin(a - w) * 300); g.lineTo(cos(a + w) * 300, sin(a + w) * 300); g.fill(); }
    g.globalAlpha = .55; g.drawImage(cdSoft(hex(tono2(c)).join()), -120, -120, 240, 240); g.globalAlpha = 1; g.strokeStyle = `rgba(${hex(c)},.5)`; g.lineWidth = 2; for (const [r, d] of [[98, []], [108, [3, 9]]]) { g.setLineDash(d); g.beginPath(); g.arc(0, 0, r, 0, TAU2); g.stroke(); } g.setLineDash([]); g.restore();
    const R = lmRnd(cd.name.length * 7 + 3); g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 26; i++) { g.globalAlpha = .15 + R() * .6; g.beginPath(); g.arc(R() * W, R() * H, .8 + R() * 2, 0, TAU2); g.fill(); } g.globalAlpha = 1;
    if (mio) { g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 14; g.shadowOffsetY = 8; const m = document.createElement('canvas'); m.width = m.height = 300; try { withCtx(m.getContext('2d'), () => drawAvatar(me.c, 150, 150, PI / 2, { t: 1.2, scale: 4.2 })); } catch (e) {} g.drawImage(m, X - 124, Y - 124, 248, 248); g.restore(); }
    if (lista) { g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 12; g.shadowOffsetY = 8; if (!mio) pinta(g, cd.ik, X, Y, 156); g.restore(); }
    const F = g.createLinearGradient(0, H - 70, 0, H); F.addColorStop(0, 'rgba(12,17,30,0)'); F.addColorStop(1, 'rgba(12,17,30,.96)'); g.fillStyle = F; g.fillRect(0, H - 70, W, 70);
  }
  const tono2 = c => '#' + hex(c).map(v => Math.round(v + (255 - v) * .5).toString(16).padStart(2, '0')).join('');
  function carta(cd, i) {
    const el = document.createElement('button'), rc = cd.border; el.className = `card mcarta t-${cd.t}`; el.style.setProperty('--rc', rc);
    const niv = cd.max > 1 ? `<span class="nivs">${Array.from({ length: cd.max }, (_, k) => `<u class="${k < cd.lv ? 'si' : k === cd.lv ? 'va' : ''}"></u>`).join('')}</span>` : '';
    el.innerHTML = `<span class="giro"><span class="dorso"></span><span class="cara"><span class="escena"><canvas></canvas>${cd.mio ? cd.tec === undefined ? html(cd.ik, cd.ic, cd.gold, 'med') : '<span class="emb"></span>' : ''}<span class="brillo"></span></span>
      <span class="cinta">${'<b></b>'.repeat(GEMAS[cd.t] || 1)}<em>${cd.label}</em></span><span class="up-name">${cd.name}</span><span class="up-desc">${dedos(cd.desc)}</span><span class="up-change">${cd.change}${niv}</span><span class="key">${i + 1}</span></span></span>`;
    if (cd.tec !== undefined && me) el.querySelector('.emb')?.append(Emblemas.lienzo(me, cd.tec, 60));
    el.querySelector('.dorso').append(copia(dorso())); escena(el.querySelector('.escena canvas'), cd);
    const G = el.querySelector('.giro'); el.addEventListener('pointermove', e => { if (calma.matches || e.pointerType === 'touch') return; const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; G.style.setProperty('--ry', (x * 16).toFixed(1) + 'deg'); G.style.setProperty('--rx', (-y * 12).toFixed(1) + 'deg'); G.style.setProperty('--lx', (x * 100 + 50).toFixed(0) + '%'); G.style.setProperty('--ly', (y * 100 + 50).toFixed(0) + '%'); });
    el.addEventListener('pointerleave', () => { G.style.setProperty('--ry', '0deg'); G.style.setProperty('--rx', '0deg'); }); return el;
  }
  function copia(c) { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); return d; }
  // sitio del montón del marcador en la página (en móvil, el botón)
  function monton() { const b = $('tbLvl'); if (MOBILE && b) { const r = b.getBoundingClientRect(); if (r.width) return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } const r = ctx.canvas.getBoundingClientRect(); return { x: r.left + r.width / 2 - 62 * r.width / VW, y: r.top + 96 * r.height / VH }; }
  let vivas = false, ultima = '';
  function mias() {   // lo que ya llevas, abajo
    const E = Object.entries(me.upgrades || {}), d = $('luMias'); d.innerHTML = E.length ? `<small>TUS MEJORAS</small><div>${E.map(([n, u]) => `<span title="${n}" class="${n === ultima ? 'nueva' : ''}">${html(u.icon || 'star', u.ic || '#facc15', u.gold)}${u.n > 1 ? `<b>${u.n}</b>` : ''}</span>`).join('')}</div>` : ''; ultima = '';
  }
  function cabecera(t, n) { $('luTitle').textContent = t; const s = $('luSub'); s.innerHTML = n > 1 ? `<span class="pila">${'<i></i>'.repeat(min(6, n - 1))}</span>${n - 1 === 1 ? 'Te queda 1 más' : `Te quedan ${n - 1} más`}` : 'Elige una'; $('luPie').innerHTML = MOBILE ? '' : `<kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> o clic para elegir${players.length < 2 ? ' <kbd>Esc</kbd> guardarlas para luego' : ''}`; }
  function cartas(data, pick) {
    const abierta = $('levelup').classList.contains('show') && !$('levelup').classList.contains('espera'), n = me ? me.pendingUps || 0 : 0, W = $('upCards'); W.innerHTML = ''; $('levelup').classList.remove('espera'); cabecera(data.title, n);
    const L = data.cards.map((cd, i) => { const el = carta(cd, i); el.addEventListener('click', () => elige(i)); W.append(el); return el; }); mias(); showOverlay('levelup');
    vivas = true; const elige = i => { if (!vivas || performance.now() < cardsReadyAt || !L[i]) return; vivas = false; suelta(L, i, data.cards[i], () => pick(i)); }; levelUpPick = elige;
    if (calma.matches) { cardsReadyAt = performance.now() + 250; return; }
    cardsReadyAt = performance.now() + (abierta ? 430 : 560); const M = abierta ? centro($('luSub')) : monton(); sfx(abierta ? 'mjreparte' : 'mjabre'); if (!abierta) { onda(M.x, M.y, '#ffd25a', 90, .45); chispas(M.x, M.y, '#ffd25a', 22, 300); }
    L.forEach((el, i) => {
      const r = el.getBoundingClientRect(), dx = M.x - r.left - r.width / 2, dy = M.y - r.top - r.height / 2, ini = i * 55, vuela = abierta ? 270 : 360, k = abierta ? .12 : .16, cd = data.cards[i], f = FUERTE[cd.t] || 0;
      el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${k}) rotate(${(i - 1) * -24}deg)`, opacity: abierta ? 0 : 1 }, { transform: `translate(${dx * .32 + (i - 1) * 26}px,${dy * .16 + 26}px) scale(${.86}) rotate(${(i - 1) * 7}deg)`, opacity: 1, offset: .62, easing: 'cubic-bezier(.3,0,.4,1)' }, { transform: 'none', opacity: 1 }], { duration: vuela, delay: ini, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'backwards' });
      const g0 = ini + vuela * .55; el.querySelector('.giro').animate([{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(90deg) scale(1.06)', offset: .45, easing: 'ease-out' }, { transform: 'rotateY(-9deg) scale(1.03)', offset: .8 }, { transform: 'none' }], { duration: 330, delay: g0, easing: 'ease-in', fill: 'backwards' });
      setTimeout(() => { if (!el.isConnected) return; const c = centro(el), q = el.getBoundingClientRect(); sfx('mjgira', f); chispas(c.x, c.y, colDe(cd), 9 + f * 13, 220 + f * 120, { w: q.width, h: q.height, r: 4 + f }); if (f) { onda(c.x, c.y, colDe(cd), 150 + f * 50, .5); el.classList.add('fuerte'); } }, g0 + 150);
    });
  }
  const colDe = cd => cd.border.startsWith('#') ? cd.border : { comun: '#b8c6da', rara: '#4f97ff', epica: '#c070ff' }[cd.t] || '#ffffff';
  const centro = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  function aCapa(L) { const R = L.map(el => el.getBoundingClientRect()); L.forEach((el, i) => { const r = R[i]; el.classList.add('suelta'); Object.assign(el.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); CAPA.append(el); }); return R; }
  function suelta(L, k, cd, pick) {   // la elegida vuela a tu fila; las demás caen
    if (calma.matches) { pick(); return; } capa(); const R = aCapa(L), col = colDe(cd), rc = ctx.canvas.getBoundingClientRect(); ultima = cd.name; sfx('mjcoge', FUERTE[cd.t] || 0); pick();
    const su = $('levelup').classList.contains('show') && $('luMias').querySelector('.nueva'), D = su ? centro(su) : { x: rc.left + rc.width / 2, y: rc.bottom - 34 }, X = D.x, Y = D.y;   // a su hueco de la fila o, si ya se cierra, a la fila del marcador
    L.forEach((el, i) => { const r = R[i], A = i !== k ? el.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${70 + 20 * i}px) rotate(${(i < k ? -1 : 1) * 9}deg) scale(.86)`, opacity: 0 }], { duration: 250, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' })
        : el.animate([{ transform: 'none', filter: 'brightness(1)' }, { transform: 'scale(1.09)', filter: 'brightness(1.9)', offset: .28, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: `translate(${X - r.left - r.width / 2}px,${Y - r.top - r.height / 2}px) scale(.1) rotate(${(X - r.left - r.width / 2) * .05}deg)`, filter: 'brightness(2.2)', opacity: .9 }], { duration: 430, easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'forwards' });
      A.onfinish = () => { el.remove(); if (i === k) { chispas(X, Y, col, 20, 240, { a: -PI / 2, ab: 2.4 }); onda(X, Y, col, 60, .35); } }; });
    const c = { x: R[k].left + R[k].width / 2, y: R[k].top + R[k].height / 2 }; onda(c.x, c.y, col, 210, .45); chispas(c.x, c.y, col, 30, 460, { w: R[k].width, h: R[k].height }); for (let i = 1; i < 7; i++) setTimeout(() => { const f = (i / 7) ** 2; chispas(c.x + (X - c.x) * f, c.y + (Y - c.y) * f, col, 5, 90, { r: 5, l: .5 }); }, 150 + i * 38);
  }
  function guarda() {   // Esc: las cartas vuelven boca abajo al montón
    const L = [...$('upCards').children]; vivas = false; levelUpPick = null; if (calma.matches || !L.length) return; capa(); sfx('mjguarda'); const M = monton(), R = aCapa(L); L.forEach((el, i) => { const r = R[i]; el.querySelector('.giro').animate([{ transform: 'none' }, { transform: 'rotateY(180deg)' }], { duration: 190, fill: 'forwards' });
      el.animate([{ transform: 'none' }, { transform: `translate(${M.x - r.left - r.width / 2}px,${M.y - r.top - r.height / 2}px) scale(.13) rotate(${(1 - i) * 20}deg)` }], { duration: 300, delay: i * 35, easing: 'cubic-bezier(.5,0,.7,.4)', fill: 'forwards' }).onfinish = () => { el.remove(); if (i === L.length - 1) chispas(M.x, M.y, '#ffd25a', 12, 180); }; });
  }
  function espera(t) { $('levelup').classList.add('espera'); $('luTitle').textContent = 'Esperando…'; $('luSub').textContent = t; $('upCards').innerHTML = $('luMias').innerHTML = $('luPie').innerHTML = ''; levelUpPick = null; vivas = false; showOverlay('levelup'); }
  // ---------------------------------------------------------------- en el mapa: el montón del marcador y la carta que se suma
  let nA = 0, salto = -9, vuela = [], quien = null;
  function aviso(cx, cy) {
    const n = me && !game.lobby ? me.pendingUps || 0 : 0, t = performance.now() / 1000; if (quien !== game) { quien = game; nA = n; vuela = []; }
    if (n > nA && state !== 'levelup') { vuela.push(t); if (!poco()) for (let i = 0; i < 10; i++) { const a = random() * TAU; particles.push({ x: me.x, y: me.y, vx: cos(a) * 130, vy: sin(a) * 130, life: .5, max: .5, r: 3, color: '#ffd76a' }); } } nA = n; if (!n || state === 'levelup') return;
    const g = ctx, chico = VW < 620, x = VW / 2, y = 96, jx = me.x - cx, jy = me.y - cy; vuela = vuela.filter(v => t - v < .62 || (salto = t, false)); const llegan = vuela.length, m = n - llegan, bo = S(1 - (t - salto) / .3), X = x - 62;
    if (m > 0 && !MOBILE) {
      const tx = `${m} mejora${m > 1 ? 's' : ''}`, w = 172; g.save(); g.fillStyle = 'rgba(10,15,28,.9)'; g.strokeStyle = `rgba(255,206,92,${.55 + .35 * sin(t * 3.4)})`; g.lineWidth = 2; rrect(x - w / 2, y - 20, w, 40, 12); g.fill(); g.stroke();
      g.globalAlpha = .4 + .2 * sin(t * 3.4) + .4 * bo; g.drawImage(cdSoft('255,205,90'), X - 44, y - 44, 88, 88); g.globalAlpha = 1; const k = min(3, m); for (let i = 0; i < k; i++) { g.save(); g.translate(X, y - 1 + sin(t * 3.4) * 1.6); g.rotate((i - (k - 1) / 2) * .22 + sin(t * 2.2 + i) * .03); g.translate((i - (k - 1) / 2) * 5, 0); g.scale(1 + .3 * bo, 1 + .3 * bo); g.drawImage(dorso(), -14, -20, 28, 38); g.restore(); }
      g.textAlign = 'left'; g.fillStyle = '#ffe9ad'; g.font = '800 15px Inter, Segoe UI, sans-serif'; g.fillText(tx, x - 32, y - 1); g.font = '600 11.5px Inter, Segoe UI, sans-serif'; g.fillStyle = '#a9b6cc'; g.fillText('Pulsa', x - 32, y + 13); const q = x - 32 + g.measureText('Pulsa ').width; g.fillStyle = '#e8edf6'; rrect(q, y + 3, 15, 13, 3); g.fill(); g.fillStyle = '#121a2c'; g.font = '800 10px Inter, Segoe UI, sans-serif'; g.textAlign = 'center'; g.fillText('V', q + 7.5, y + 13); g.restore();
    }
    const D = MOBILE ? (() => { const p = monton(), r = ctx.canvas.getBoundingClientRect(); return [(p.x - r.left) * VW / r.width, (p.y - r.top) * VH / r.height]; })() : [X, y];
    for (const v of vuela) { const f = (t - v) / .62, e = f < .35 ? 0 : S((f - .35) / .65), sube = S(f / .35), px = jx + (D[0] - jx) * e, py = jy - 58 * sube * (1 - e) + (D[1] - jy) * e; g.save(); g.translate(px, py); g.globalAlpha = .9; g.drawImage(cdSoft('255,205,90'), -46, -46, 92, 92); g.globalAlpha = 1; g.scale(cos(sube * TAU) * (1.5 - .8 * e) * (.4 + .6 * sube), (1.5 - .8 * e) * (.4 + .6 * sube)); g.drawImage(dorso(), -14, -19, 28, 38); g.restore(); }
  }
  function luce(Q, col) {   // la mejora entra en el personaje
    rings.push({ x: Q.x, y: Q.y, r: 8, max: 74, t: 0, life: .45, color: col }); burst(Q.x, Q.y, col, 14, 190, 3.5);
  }
  Object.assign(SFX_EXTRA, {
    mjabre: a => { noiseBurst(a, .28, .05, 'bandpass', 1900); [523, 659, 784, 1047].forEach((f, i) => tone(a, 'triangle', f, f, .28, .035, .03 + i * .05)); tone(a, 'sine', 180, 520, .3, .05); },
    mjreparte: a => { for (let i = 0; i < 3; i++) noiseBurst(a, .07, .06, 'bandpass', 2300 + i * 300, i * .055); },
    mjgira: (a, f) => { noiseBurst(a, .05, .07, 'highpass', 2600); if (f) { const B = f > 1 ? [659, 988, 1319, 1976] : [587, 880, 1175]; B.forEach((q, i) => tone(a, 'sine', q, q * 1.005, .6, .035, i * .05)); tone(a, 'triangle', 110, 70, .35, .08); } },
    mjcoge: (a, f) => { tone(a, 'sine', 420, 1260, .22, .07); noiseBurst(a, .3, .035, 'highpass', 3800, .05); [784, 1175, f ? 1568 : 0].forEach((q, i) => q && tone(a, 'triangle', q, q, .4, .04, .3 + i * .06)); tone(a, 'sine', 150, 60, .22, .11, .34); },
    mjguarda: a => { noiseBurst(a, .16, .06, 'bandpass', 1700); tone(a, 'sine', 620, 240, .24, .045); },
  });
  return { silueta, ficha, html, cartas, espera, guarda, aviso, luce, pinta, hex, get lista() { return lista; } };
})();
