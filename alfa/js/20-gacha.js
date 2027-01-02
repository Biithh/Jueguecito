'use strict';
// =============================================================== gachapón de personajes: tiradas de 1, 5 y 10, rarezas, fragmentos y legendario asegurado
const GACHA = { price: { 1: 600, 5: 2700, 10: 4800 }, pity: 60 };
const RARITY = {   // probabilidad, fragmentos si sale repetido, fragmentos para canjearlo
  comun: { name: 'Común', col: '#cbd5e1', glow: '#94a3b8', p: 0.55, dup: 10, cost: 60 },
  raro: { name: 'Raro', col: '#38bdf8', glow: '#0ea5e9', p: 0.30, dup: 25, cost: 150 },
  epico: { name: 'Épico', col: '#c084fc', glow: '#a855f7', p: 0.12, dup: 60, cost: 350 },
  legendario: { name: 'Legendario', col: '#facc15', glow: '#f59e0b', p: 0.03, dup: 150, cost: 900 },
};
const RAR_ORDER = ['comun', 'raro', 'epico', 'legendario'];
function charRarity(id) { const p = PRICES[id] || 0; return p <= 4500 ? 'comun' : p <= 5700 ? 'raro' : p <= 6600 ? 'epico' : 'legendario'; }
function gachaPool(r) { return CHARS.filter(c => PRICES[c.id] && charRarity(c.id) === r).map(c => c.id); }
function getFrags() { return parseInt(store('asedio_frag') || '0', 10) || 0; }
function setFrags(v) { store('asedio_frag', String(Math.max(0, Math.floor(v)))); }
function getPity() { return parseInt(store('asedio_pity') || '0', 10) || 0; }
function unlockChar(id) { const u = getUnlocked(); if (!u.includes(id)) { u.push(id); store('asedio_desbloqueados', JSON.stringify(u)); } }
function rollRarity(min) {
  let r = Math.random(), rar = 'comun';
  for (const k of ['legendario', 'epico', 'raro']) { if (r < RARITY[k].p) { rar = k; break; } r -= RARITY[k].p; }
  if (min && RAR_ORDER.indexOf(rar) < RAR_ORDER.indexOf(min)) rar = min;
  return rar;
}
// hace la tirada: cobra, decide los personajes y los guarda; devuelve lo que ha salido
function gachaPull(n) {
  const price = GACHA.price[n]; if (getCoins() < price) return null;
  setCoins(getCoins() - price);
  let pity = getPity(); const out = [], seen = new Set(getUnlocked());
  for (let k = 0; k < n; k++) {
    let rar = rollRarity();
    if (pity + 1 >= GACHA.pity) rar = 'legendario';   // legendario asegurado
    const last = k === n - 1;
    if (last && n === 10 && !out.some(o => RAR_ORDER.indexOf(o.rar) >= 2) && RAR_ORDER.indexOf(rar) < 2) rar = 'epico';   // la de 10 trae al menos un épico
    if (last && n === 5 && !out.some(o => RAR_ORDER.indexOf(o.rar) >= 1) && rar === 'comun') rar = 'raro';   // la de 5, al menos un raro
    pity = rar === 'legendario' ? 0 : pity + 1;
    const pool = gachaPool(rar), id = pool[Math.floor(Math.random() * pool.length)];
    const isNew = !seen.has(id) && store('asedio_todos') !== '1';
    if (isNew) { seen.add(id); unlockChar(id); out.push({ id, rar, isNew: true, frags: 0 }); }
    else { const f = RARITY[rar].dup; setFrags(getFrags() + f); out.push({ id, rar, isNew: false, frags: f }); }
  }
  store('asedio_pity', String(pity));
  return out;
}
function gachaRedeem(id) {   // canjear fragmentos por un personaje concreto
  const cost = RARITY[charRarity(id)].cost; if (isUnlocked(id) || getFrags() < cost) return false;
  setFrags(getFrags() - cost); unlockChar(id); sfx('level'); return true;
}
// ---------- la máquina (se dibuja en la base y en el panel)
// Sala, máquina y cápsulas modeladas en Blender (arte/enseres.py, hojas «sala» y «maquina» → gacha-sala.webp y gacha-maquina.webp, a doble tamaño)
const gcHojas = {};
function gcCapsula(col, m) {   // media cápsula: la de arriba (m = -1) se tiñe del color; la de abajo es blanca
  const im = artGet('gacha-maquina'); if (!im) return null; const k = m < 0 ? col : 'b'; if (gcHojas[k]) return gcHojas[k]; const N = 224, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), z = im.naturalWidth / 360, dib = () => g.drawImage(im, 234 * z, (m < 0 ? 144 : 254) * z, 112 * z, 112 * z * (m < 0 ? 0.545 : 1), 0, 0, N, N * (m < 0 ? 0.545 : 1)); dib();
  if (m < 0) { g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'destination-in'; dib(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.28; dib(); }
  return gcHojas[k] = c;
}
function drawCapsule(x, y, r, col, open, rot) {   // cápsula de dos mitades; open (0..1) separa las mitades
  const a = gcCapsula(col, -1), b = gcCapsula(col, 1), s = r * 112 / 104; if (!a) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.imageSmoothingQuality = 'high';
  ctx.save(); ctx.translate(0, open * r * 0.9); ctx.rotate(open * 0.3); ctx.drawImage(b, -s, -s, s * 2, s * 2); ctx.restore(); ctx.save(); ctx.translate(0, -open * r * 1.3); ctx.rotate(-open * 0.7); ctx.drawImage(a, -s, -s, s * 2, s * 2); ctx.restore(); ctx.restore();
}
function drawGachaMachine(x, y, crank, shake, t, balls) {
  const im = artGet('gacha-maquina'); if (!im) return; const z = im.naturalWidth / 360, sx = shake ? Math.sin(t * 60) * shake : 0;
  ctx.save(); ctx.translate(x + sx, y); ctx.rotate(shake ? Math.sin(t * 47) * 0.006 : 0); ctx.imageSmoothingQuality = 'high'; const G0 = 116; ctx.globalAlpha *= 0.75; ctx.drawImage(cdSoft('6,2,20'), -G0, 118, G0 * 2, 72); ctx.globalAlpha /= 0.75;
  ctx.drawImage(im, 0, 0, 220 * z, 380 * z, -110, -190, 220, 380);
  ctx.save(); ctx.beginPath(); ctx.arc(0, -60, 71, 0, TAU); ctx.clip(); for (const B of balls) drawCapsule(B.x - x, B.y - y, B.r + 0.5, B.col, 0, B.rot || 0);
  const g = ctx.createRadialGradient(-18, -86, 12, 0, -60, 73); g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(0.72, 'rgba(160,205,255,.05)'); g.addColorStop(0.93, 'rgba(40,40,110,.42)'); g.addColorStop(1, 'rgba(10,6,40,.75)'); ctx.fillStyle = g; ctx.fillRect(-76, -136, 152, 152);   // cristal: canto oscuro, reflejo de ventana y brillo de abajo
  ctx.lineCap = 'round'; for (const [r0, a0, a1, w, o] of [[59, 3.55, 4.35, 9, 0.5], [59, 4.52, 4.66, 9, 0.42], [64, 0.35, 1.2, 4, 0.28]]) { ctx.strokeStyle = `rgba(255,255,255,${o})`; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, -60, r0, a0, a1); ctx.stroke(); } ctx.restore();
  ctx.save(); ctx.translate(45, 90); ctx.rotate(crank); ctx.drawImage(im, 250 * z, 14 * z, 40 * z, 70 * z, -20, -56, 40, 70); ctx.restore();
  ctx.globalCompositeOperation = 'lighter'; for (let s = -1; s < 2; s += 2) for (let k = 0; k < 4; k++) { const on = shake ? (Math.floor(t * 12) + k) % 2 : 0.5 + 0.5 * Math.sin(t * 2.4 - k * 1.2); ctx.globalAlpha = 0.65 * on; ctx.drawImage(cdSoft('255,220,140'), s * (80 + k * 2.9) - 13, 25 + k * 26, 26, 26); }   // bombillas del marco
  ctx.restore();
}
function gcEstrecha(im, W, H) {   // de pie: el mismo decorado más estrecho. La cortina de la derecha es la de la izquierda reflejada y recortada por su borde, para que el acolchado siga entero por detrás
  const z = im.naturalWidth / 760, V = [[78, 0], [78, 130], [73, 160], [62, 190], [49, 220], [41.5, 240], [41.5, 250], [44, 264], [58, 292], [71, 320], [77, 350]], dib = () => ctx.drawImage(im, 0, 0, W * z, im.naturalHeight, 0, 0, W, H); dib();
  ctx.save(); const s = ctx.createLinearGradient(W - 104, 0, W - 60, 0); s.addColorStop(0, 'rgba(12,6,34,0)'); s.addColorStop(1, 'rgba(12,6,34,.6)'); ctx.fillStyle = s; ctx.fillRect(W - 104, 0, 104, 350);
  ctx.translate(W, 0); ctx.scale(-1, 1); ctx.beginPath(); ctx.moveTo(-2, 0); for (const [x, y] of V) ctx.lineTo(x, y); ctx.lineTo(-2, 350); ctx.clip(); dib(); ctx.drawImage(im, 0, 30 * z, 80 * z, 30 * z, 0, 0, 80, 30); ctx.restore();
  ctx.save(); ctx.beginPath(); for (let c = 0; c < W + 60; c += 95) { ctx.moveTo(c - 46, -1); ctx.quadraticCurveTo(c - 22, 27.5, c, 27.5); ctx.quadraticCurveTo(c + 22, 27.5, c + 46, -1); } ctx.clip(); dib(); ctx.restore();   // el festón, por delante de la cortina
}
function gcSala(W, H, t, vela) {   // el decorado, con las bombillas de la tarima en carrera, polvo en el haz y un velo cuando salen las cartas
  const im = artGet('gacha-sala'); ctx.fillStyle = '#160d2c'; ctx.fillRect(0, 0, W, H); if (im) { ctx.imageSmoothingQuality = 'high'; if (W > 700) ctx.drawImage(im, 0, 0, W, H); else gcEstrecha(im, W, H); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,226,170,.26)'); g.addColorStop(1, 'rgba(255,200,140,.03)'); for (const [a, b, k] of [[170, 170, 0], [470, 430, 1]]) { ctx.globalAlpha = 0.75 + 0.1 * Math.sin(t * 0.9 + k * 2); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a - 26, -4); ctx.lineTo(a + 26, -4); ctx.lineTo(b + 130, H - 26); ctx.lineTo(b - 130, H - 26); ctx.fill(); }
  for (let k = 0; k < 26; k++) { ctx.globalAlpha = 0.5 * (1 + Math.sin(k * 2.1)) * (0.5 + 0.5 * Math.abs(Math.sin(t * 0.7 + k))); if (k % 1 === 0) { const X = 15 + k * 30; ctx.globalAlpha = (Math.floor(t * 3) + k) % 3 ? 0.18 : 0.7; ctx.drawImage(cdSoft('255,214,130'), X - 16, 352, 32, 32); } }
  ctx.fillStyle = '#ffe9c0'; for (let k = 0; k < 22; k++) { const u = (t * 0.03 * (1 + srnd(k, 71)) + srnd(k, 72)) % 1, X = 90 + srnd(k, 73) * 480 + Math.sin(t * 0.5 + k) * 12; ctx.globalAlpha = 0.5 * Math.sin(u * Math.PI); circle(X, H - 30 - u * (H - 60), 0.8 + srnd(k, 74)); ctx.fill(); } ctx.restore();
  if (vela > 0) { ctx.save(); ctx.globalAlpha = 0.72 * vela; ctx.fillStyle = '#0a0618'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
// ---------- panel con la animación
let gachaAnim = null, gachaRaf = 0, gcK = 2;   // gcK: puntos del lienzo por unidad
function gcMide() {   // con el móvil de pie el escenario crece a lo alto y las cartas van en cuatro columnas: a cinco no se leían
  const cv = $('gachaCv'), pie = innerWidth <= 760 && innerHeight > innerWidth, an = Math.min(560, innerWidth * 0.94), al = clamp(innerHeight - (innerHeight < 720 ? 430 : 482), an / 2, an * 1.1), W = pie ? Math.round(380 * an / al) : 760, k = pie ? 3 : 2;
  if (cv.width === W * k && gcK === k) return; gcK = k; cv.width = W * k; cv.height = 380 * k; cv.style.aspectRatio = W + '/380'; const A = gachaAnim; if (A && (A.phase === 'pick' || A.phase === 'done')) { const S = gachaSlots(A.n, W, 380); A.caps.forEach((c, i) => { const p = S.at(i); c.x = p.x + S.cw / 2; c.y = p.y + S.ch / 2; }); }
}
function buildGachaPanel() {
  const coins = getCoins(), frags = getFrags(), pity = getPity();
  $('gachaInfo').innerHTML = `<span>${iconHtml('moneda', '#facc15')}<b>${miles(coins)}</b> monedas</span><span>${iconHtml('gem', '#c084fc')}<b style="color:#c084fc">${miles(frags)}</b> fragmentos</span><span>Legendario asegurado en <b style="color:#facc15">${GACHA.pity - pity}</b> tiradas</span>`;
  for (const n of [1, 5, 10]) { const b = $('gacha' + n); b.disabled = coins < GACHA.price[n] || !!(gachaAnim && gachaAnim.phase !== 'done'); b.innerHTML = `Tirar ×${n}<small>${iconHtml('moneda', '#facc15')}${miles(GACHA.price[n])}</small>${n > 1 ? `<u>−${n === 5 ? 10 : 20}\u00a0%</u>` : ''}`; }
  $('gachaRates').innerHTML = RAR_ORDER.slice().reverse().map(k => `<span style="--c:${RARITY[k].col}">${RARITY[k].name} <b>${Math.round(RARITY[k].p * 100)}\u00a0%</b></span>`).join('') + '<p><i>×5 asegura un Raro</i><i>×10 asegura un Épico</i><i>Los repetidos dan fragmentos</i></p>';
  startGachaLoop();
}
function buildGachaShop() {   // canjear fragmentos por un personaje concreto
  const frags = getFrags(), locked = CHARS.filter(c => !isUnlocked(c.id)).sort((a, b) => (RARITY[charRarity(b.id)].cost <= frags) - (RARITY[charRarity(a.id)].cost <= frags) || (RARITY[charRarity(a.id)].cost <= frags ? 1 : -1) * (RAR_ORDER.indexOf(charRarity(b.id)) - RAR_ORDER.indexOf(charRarity(a.id)))), cerca = Math.min(...locked.map(c => RARITY[charRarity(c.id)].cost).filter(q => q > frags));   // primero los que te alcanzan (del mejor al más común) y luego los que tienes más a mano
  $('gachaShop').innerHTML = locked.length ? locked.map(c => { const R = RARITY[charRarity(c.id)], ok = frags >= R.cost; return `<button class="gtile${ok ? '' : R.cost === cerca ? ' no cerca' : ' no'}" data-id="${c.id}" style="--r:${R.col};--c:${R.glow}"><canvas width="144" height="144"></canvas><b>${c.name}</b><i style="color:${R.col}">${R.name}</i><span>${iconHtml('gem', ok ? '#c084fc' : '#f87171')}${miles(R.cost)}</span>${ok ? '' : `<small><u style="width:${Math.min(100, frags / R.cost * 100).toFixed(1)}%"></u>Te faltan ${miles(R.cost - frags)}</small>`}</button>`; }).join('') : `<div class="gvacia"><canvas width="320" height="300"></canvas><b>Máquina vacía</b><span>Ya tienes a los ${CHARS.length} personajes. ¡Colección completa!</span></div>`;
  const vac = $('gachaShop').querySelector('.gvacia canvas'); if (vac) { const pinta = () => { if (!vac.isConnected) return; const g = vac.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 320, 300); g.setTransform(0.76, 0, 0, 0.76, 160, 150); withCtx(g, () => drawGachaMachine(0, 0, 0, 0, 0, [])); }; artGet('gacha-maquina') ? pinta() : [300, 1200].forEach(q => setTimeout(pinta, q)); }   // la máquina, sin una sola cápsula
  $('gachaShop').querySelectorAll('.gtile').forEach(el => { const c = CHARS.find(q => q.id === el.dataset.id); const g = el.querySelector('canvas').getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); avCabe(g, c, 36, 36, 66);
    el.addEventListener('click', () => {
      const R = RARITY[charRarity(c.id)], S = $('gachaShop'); if (!gachaRedeem(c.id)) { sfx('uicierra'); $('gachaMsg').textContent = `Te faltan ${miles(R.cost - getFrags())} fragmentos para ${c.name}`; el.classList.remove('niega'); void el.offsetWidth; el.classList.add('niega'); return; }
      const i = [...S.children].indexOf(el), y = S.scrollTop; buildGachaPanel(); buildGachaShop(); buildMenu(); S.scrollTop = y; const q = S.children[Math.min(i, S.children.length - 1)]; if (q && q.focus) q.focus({ preventScroll: true });   // la lista se rehace sin perder el sitio ni el foco
      $('gachaMsg').textContent = `¡${c.name} desbloqueado con fragmentos!`; }); });
}
function gachaTab(which) { $('gTabPull').classList.toggle('on', which === 'pull'); $('gTabShop').classList.toggle('on', which === 'shop'); $('gachaPullBox').style.display = which === 'pull' ? '' : 'none'; $('gachaShop').style.display = which === 'shop' ? '' : 'none'; if (which === 'shop') { buildGachaShop(); $('gachaShop').scrollTop = $('gachaPanel').scrollTop = 0; conMas($('gachaShop')); } }
function doGacha(n) {
  if (gachaAnim && gachaAnim.phase !== 'done') return;
  const res = gachaPull(n); if (!res) { $('gachaMsg').textContent = 'No tienes monedas suficientes.'; return; }
  $('gachaMsg').textContent = ''; sfx('pickup');
  gachaAnim = { t: 0, res, n, phase: 'shake', caps: [], spawned: 0 };
  buildGachaPanel(); buildMenu();
}
function startGachaLoop() { cancelAnimationFrame(gachaRaf); let last = performance.now(); const step = now => { const dt = Math.min(0.033, (now - last) / 1000); last = now; drawGachaStage(dt); if ($('gachaPanel').classList.contains('show')) gachaRaf = requestAnimationFrame(step); }; gachaRaf = requestAnimationFrame(step); }
const portraitCache = {};
function charPortrait(id) {   // retrato ya dibujado y encuadrado (no se vuelve a pintar cada fotograma)
  if (portraitCache[id]) return portraitCache[id];
  const cv = document.createElement('canvas'); cv.width = cv.height = 360; const g = cv.getContext('2d'); avCabe(g, CHARS.find(q => q.id === id), 180, 180, 310); return portraitCache[id] = cv;
}
// ---------- física de las bolas: dentro de la cúpula y, al salir, por el suelo
const GM = { x: 170, y: 190, s: 1.5 };   // la máquina en el escenario
let gDome = null;
function domeBalls() { if (gDome) return gDome; const R = lmRnd(11); gDome = []; for (let k = 0; k < 15; k++) gDome.push({ x: GM.x + (R() - 0.5) * 100, y: GM.y - 60 - R() * 50, vx: 0, vy: 0, r: 14, hard: k % 3 === 0, rot: R() * TAU, col: ['#ef4444', '#3b82f6', '#a855f7', '#facc15', '#22c55e', '#f472b6'][k % 6] }); return gDome; }
function stepBalls(list, dt, inCircle, floorY, walls) {
  const g = 900;
  for (const b of list) { b.vy += g * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.rot !== undefined) b.rot += b.vx * dt / b.r;
    if (inCircle) { const dx = b.x - inCircle.x, dy = b.y - inCircle.y, d = Math.hypot(dx, dy), lim = inCircle.r - b.r; if (d > lim) { const nx = dx / d, ny = dy / d; b.x = inCircle.x + nx * lim; b.y = inCircle.y + ny * lim; const vn = b.vx * nx + b.vy * ny; if (vn > 0) { b.vx -= 1.7 * vn * nx; b.vy -= 1.7 * vn * ny; } } }
    if (floorY !== undefined && b.y > floorY - b.r) { b.y = floorY - b.r; if (b.vy > 0) b.vy *= -0.45; b.vx *= 0.985; if (Math.abs(b.vy) < 30) b.vy = 0; }
    if (walls) { if (b.x < walls[0] + b.r) { b.x = walls[0] + b.r; b.vx = Math.abs(b.vx) * 0.6; } if (b.x > walls[1] - b.r) { b.x = walls[1] - b.r; b.vx = -Math.abs(b.vx) * 0.6; } } }
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i], b = list[j]; if (inCircle && !(a.hard && b.hard)) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = a.r + b.r;
    if (d < m) { const nx = dx / d, ny = dy / d, o = (m - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const imp = -1.6 * rv / 2; a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny; } } }
}
function gachaSlots(n, W, H) { const es = W < 560, cols = n === 1 ? 1 : !es ? 5 : n === 5 ? 3 : 4, rows = Math.ceil(n / cols), cw = n === 1 ? 200 : Math.min(132, (W - (es ? 16 : 40)) / cols - 8), ch = n === 1 ? 250 : Math.min(150, (H - 38) / rows - 8), y0 = H / 2 - (rows * (ch + 8) - 8) / 2 + (es && rows > 2 ? 10 : 0);
  return { cw, ch, at: k => ({ x: W / 2 - (Math.min(cols, n - Math.floor(k / cols) * cols) * (cw + 8) - 8) / 2 + (k % cols) * (cw + 8), y: y0 + Math.floor(k / cols) * (ch + 8) }) }; }
function openCap(k) { const A = gachaAnim; if (!A || A.phase !== 'pick') return; const c = A.caps[k]; if (!c || c.opened) return; c.opened = true; c.openT = 0; const r = RAR_ORDER.indexOf(A.res[k].rar); sfx(r >= 3 ? 'jackpot' : 'capsula' + Math.max(0, r)); }
function revealAll() { const A = gachaAnim; if (!A) return; if (A.phase !== 'pick') skipGacha(); A.caps.forEach((c, k) => { if (!c.opened) setTimeout(() => openCap(k), 130 * k); }); }
function skipGacha() { const A = gachaAnim; if (!A || A.phase === 'pick' || A.phase === 'done') return; const cv = $('gachaCv'), S = gachaSlots(A.n, cv.width / gcK, cv.height / gcK);   // salta a las cápsulas colocadas
  for (let k = A.caps.length; k < A.n; k++) A.caps.push({ x: GM.x - 40, y: GM.y + 120, vx: 0, vy: 0, r: A.n === 1 ? 34 : 24, rot: 0, col: RARITY[A.res[k].rar].glow });
  A.caps.forEach((c, k) => { const p = S.at(k); c.x = p.x + S.cw / 2; c.y = p.y + S.ch / 2; }); A.phase = 'pick'; A.t = 0; $('gachaReveal').style.display = ''; }
function gachaClick(ev) {
  const cv = $('gachaCv'), rc = cv.getBoundingClientRect(), x = (ev.clientX - rc.left) * cv.width / gcK / rc.width, y = (ev.clientY - rc.top) * cv.height / gcK / rc.height, A = gachaAnim;
  if (!A || A.phase === 'done') return;
  if (A.phase !== 'pick') { skipGacha(); return; }
  A.caps.forEach((c, k) => { if (!c.opened && Math.hypot(x - c.x, y - c.y) < c.r + 14) openCap(k); });
}
function drawResultCard(k, x, y, cw, ch, f, t) {   // la carta del personaje que ha salido
  const A = gachaAnim, r = A.res[k], R = RARITY[r.rar], c = CHARS.find(q => q.id === r.id), n = A.n, sc = 0.6 + 0.4 * easeOut(f);
  const rk = RAR_ORDER.indexOf(r.rar), gr = n === 1; ctx.save(); ctx.translate(x + cw / 2, y + ch / 2); ctx.scale(sc * Math.max(0.04, Math.abs(Math.cos((1 - f) * Math.PI * 1.5))), sc); ctx.globalAlpha = Math.min(1, f * 1.5);   // gira al salir, como una carta
  if (rk >= 2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.rotate(t * 0.35); const L = ch * (rk > 2 ? 0.95 : 0.78), g = ctx.createRadialGradient(0, 0, 10, 0, 0, L); g.addColorStop(0, R.glow + 'aa'); g.addColorStop(1, R.glow + '00'); ctx.fillStyle = g; for (let j = 0; j < 12; j++) { ctx.rotate(TAU / 12); const w = (j % 2 ? 0.1 : 0.17) * L; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-w, -L); ctx.lineTo(w, -L); ctx.fill(); } ctx.restore(); }
  ctx.shadowColor = rk ? R.glow : 'rgba(0,0,0,.7)'; ctx.shadowBlur = rk ? 14 + rk * 8 : 10; const cg = ctx.createLinearGradient(0, -ch / 2, 0, ch / 2); cg.addColorStop(0, shade(R.glow, -0.55)); cg.addColorStop(0.62, '#141626'); cg.addColorStop(1, '#0b0d18'); ctx.fillStyle = cg; rrect(-cw / 2, -ch / 2, cw, ch, 13); ctx.fill(); ctx.shadowBlur = 0;
  ctx.save(); rrect(-cw / 2, -ch / 2, cw, ch, 13); ctx.clip(); const pie = gr ? 74 : 52, cy = -pie / 2 + 2, ps = Math.min(cw * 1.02, ch - pie - 2); ctx.globalAlpha *= 0.32; ctx.fillStyle = R.glow; for (let j = 0; j < 14; j++) { const a = j * TAU / 14 + t * 0.12; ctx.beginPath(); ctx.moveTo(0, cy); ctx.arc(0, cy, ch, a, a + 0.2); ctx.fill(); } ctx.globalAlpha = Math.min(1, f * 1.5); const hl = ctx.createRadialGradient(0, cy, 4, 0, cy, ps * 0.6); hl.addColorStop(0, R.glow + 'cc'); hl.addColorStop(1, R.glow + '00'); ctx.fillStyle = hl; ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
  ctx.imageSmoothingQuality = 'high'; const pop = 1 + 0.16 * Math.sin(Math.PI * f); ctx.drawImage(cdSoft('0,0,0'), -ps * 0.42, cy + ps * 0.08, ps * 0.84, ps * 0.46); ctx.drawImage(charPortrait(r.id), -ps * pop / 2, cy - ps * pop / 2, ps * pop, ps * pop);
  ctx.fillStyle = 'rgba(6,8,16,.82)'; ctx.fillRect(-cw / 2, ch / 2 - pie, cw, pie); ctx.fillStyle = R.glow; ctx.fillRect(-cw / 2, ch / 2 - pie, cw, 1.6); const br = (t * 0.45 + k * 0.13) % 2.4; if (rk && br < 1) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * Math.sin(br * Math.PI); ctx.fillStyle = '#fff'; const X = -cw + br * cw * 2; ctx.beginPath(); ctx.moveTo(X, -ch / 2); ctx.lineTo(X + 18, -ch / 2); ctx.lineTo(X - 26, ch / 2); ctx.lineTo(X - 44, ch / 2); ctx.fill(); } ctx.restore();
  ctx.strokeStyle = shade(R.glow, 0.25); ctx.lineWidth = 2.6; rrect(-cw / 2, -ch / 2, cw, ch, 13); ctx.stroke(); ctx.textAlign = 'center'; const y0 = ch / 2 - pie; ctx.fillStyle = '#fff'; const nf = q => { ctx.font = `900 ${q}px "Segoe UI", system-ui, sans-serif`; return ctx.measureText(c.name).width; }, n0 = gr ? 20 : 13.5, nw = nf(n0); if (nw > cw - 10) nf(Math.max(9.5, n0 * (cw - 10) / nw)); ctx.fillText(c.name, 0, y0 + (gr ? 25 : 17), cw - 8);   // el nombre largo encoge entero; no se aplasta
  ctx.fillStyle = R.col; ctx.font = `800 ${gr ? 14 : 11}px "Segoe UI", system-ui, sans-serif`; ctx.fillText(R.name, 0, y0 + (gr ? 44 : 30)); ctx.fillStyle = r.isNew ? '#86efac' : '#d8b4fe'; const rep = gr ? `Repetido: +${r.frags}` : `+${r.frags}`; if (!gr) ctx.font = '900 13px "Segoe UI", system-ui, sans-serif'; ctx.fillText(r.isNew ? '¡Nuevo!' : rep, r.isNew ? 0 : -8, y0 + (gr ? 63 : 44));
  if (!r.isNew) { const w = ctx.measureText(rep).width, s = gr ? 20 : 14; ctx.drawImage(iconCanvas('gem', '#c084fc'), w / 2 - 6, y0 + (gr ? 48 : 32.5), s, s); }
  ctx.restore();
}
function drawGachaStage(dt) {
  gcMide(); const cv = $('gachaCv'), W = cv.width / gcK, H = cv.height / gcK, A = gachaAnim, t = performance.now() / 1000, floor = H - 26, g2 = cv.getContext('2d'); g2.setTransform(gcK, 0, 0, gcK, 0, 0);   // lienzo al doble para que se vea nítido
  withCtx(g2, () => {
    gcSala(W, H, t, !A || A.phase === 'shake' || A.phase === 'drop' ? 0 : A.phase === 'arrange' ? Math.min(1, A.t / 0.5) : 1);
    const dome = { x: GM.x, y: GM.y - 40 * GM.s, r: 47.5 * GM.s }, balls = domeBalls();
    const phase = A ? A.phase : 'idle'; if (A) A.t += dt;
    // bolas de la cúpula: botan siempre un poco y se agitan como locas al tirar
    if (phase === 'shake' || phase === 'drop') { for (const b of balls) { b.vx += (Math.random() - 0.5) * 9000 * dt; b.vy += ((Math.random() - 0.5) * 9000 - 1400) * dt; const v = Math.hypot(b.vx, b.vy); if (v < 380) { const a = Math.random() * TAU; b.vx += Math.cos(a) * 300; b.vy += Math.sin(a) * 300; } if (v > 900) { b.vx *= 900 / v; b.vy *= 900 / v; } } }   // se mueven todas muy rápido
    else if (Math.random() < 0.02) { const b = balls[Math.floor(Math.random() * balls.length)]; b.vy -= 300; }
    for (let k = 0; k < 2; k++) stepBalls(balls, dt / 2, dome);
    const machAlpha = phase === 'pick' || phase === 'done' ? 0 : phase === 'arrange' ? Math.max(0, 1 - A.t / 0.4) : 1;
    if (machAlpha > 0) { ctx.save(); ctx.globalAlpha = machAlpha; drawGachaMachine(GM.x, GM.y, phase === 'shake' ? A.t * 14 : Math.sin(t) * 0.2, phase === 'shake' ? 3 : 0, t, balls); ctx.restore(); }
    if (!A) { return; }
    const n = A.n, S = gachaSlots(n, W, H), capR = n === 1 ? 34 : 24;
    if (phase === 'shake' && A.t > 0.9) { A.phase = 'drop'; A.t = 0; }
    if (phase === 'drop') {   // las cápsulas salen por la rampa y botan por el suelo
      while (A.spawned < n && A.t > A.spawned * 0.16) { A.caps.push({ x: GM.x - 39, y: GM.y + 100, vx: 200 + Math.random() * 420, vy: -200 - Math.random() * 200, r: capR, rot: 0, col: RARITY[A.res[A.spawned].rar].glow }); A.spawned++; sfx('hat'); }
      for (let k = 0; k < 3; k++) stepBalls(A.caps, dt / 3, null, floor, [0, W]);
      if (A.spawned >= n && A.t > n * 0.16 + 1.1) { A.phase = 'arrange'; A.t = 0; A.from = A.caps.map(c => ({ x: c.x, y: c.y })); }
    }
    if (phase === 'arrange') { const f = easeOut(Math.min(1, A.t / 0.55)); A.caps.forEach((c, k) => { const p = S.at(k), tx = p.x + S.cw / 2, ty = p.y + S.ch / 2; c.x = A.from[k].x + (tx - A.from[k].x) * f; c.y = A.from[k].y + (ty - A.from[k].y) * f - Math.sin(f * Math.PI) * 40; }); if (A.t > 0.6) { A.phase = 'pick'; A.t = 0; $('gachaReveal').style.display = ''; } }
    if (phase === 'arrange' || phase === 'pick' || phase === 'done') for (let k = 0; k < n; k++) { const p = S.at(k); ctx.fillStyle = 'rgba(255,255,255,.05)'; rrect(p.x, p.y, S.cw, S.ch, 12); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 2; ctx.stroke(); }   // huecos de las cartas
    // cápsulas y cartas
    A.caps.forEach((c, k) => {
      if (c.opened) { c.openT += dt; const p = S.at(k), f = clamp((c.openT - 0.25) / 0.35, 0, 1);
        if (c.openT < 0.5) { drawCapsule(c.x, c.y - c.openT * 30, c.r, c.col, Math.min(1, c.openT / 0.25), 0); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin(Math.min(1, c.openT / 0.5) * Math.PI); const gl = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, c.r * 4); gl.addColorStop(0, '#fff'); gl.addColorStop(0.3, c.col); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; circle(c.x, c.y, c.r * 4); ctx.fill(); ctx.restore(); }
        if (f > 0) drawResultCard(k, p.x, p.y, S.cw, S.ch, f, t); return; }
      const bob = phase === 'pick' ? Math.sin(t * 3 + k) * 4 : 0; if (phase === 'pick') { const Q = c.r * (2.3 + 0.25 * Math.sin(t * 5 + k)); ctx.save(); ctx.globalAlpha = 0.85; ctx.drawImage(cdSoft(efRGB(c.col)), c.x - Q, c.y + bob - Q, Q * 2, Q * 2); ctx.restore(); } drawCapsule(c.x, c.y + bob, c.r, c.col, 0, c.rot || 0);
    });
    if (phase === 'pick') { ctx.fillStyle = '#fff'; ctx.font = `800 ${W < 560 ? 13 : 15}px "Segoe UI", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.fillText('Toca las cápsulas para abrirlas', W / 2, 24);
      if (A.caps.every(c => c.opened && c.openT > 0.6)) { A.phase = 'done'; $('gachaReveal').style.display = 'none'; buildGachaPanel(); } }
  });
}
