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
function gachaPool(r) { return CHARS.filter(c => PRICES[c.id] && !c.fijo && charRarity(c.id) === r).map(c => c.id); }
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
  let pity = getPity(); const out = [], seen = new Set(getUnlocked()), vistas = new Set();
  for (let k = 0; k < n; k++) {
    let rar = rollRarity();
    if (pity + 1 >= GACHA.pity) rar = 'legendario';   // legendario asegurado
    const last = k === n - 1;
    if (last && n === 10 && !out.some(o => RAR_ORDER.indexOf(o.rar) >= 2) && RAR_ORDER.indexOf(rar) < 2) rar = 'epico';   // la de 10 trae al menos un épico
    if (last && n === 5 && !out.some(o => RAR_ORDER.indexOf(o.rar) >= 1) && rar === 'comun') rar = 'raro';   // la de 5, al menos un raro
    pity = rar === 'legendario' ? 0 : pity + 1;
    const v = Armario.saca(rar, vistas); if (v) { vistas.add(v.k); const nueva = !Armario.tiene(v.de, v.id), f = nueva ? 0 : RARITY[rar].dup; if (nueva) Armario.da(v.de, v.id); else setFrags(getFrags() + f); out.push({ id: v.de, vr: v.k, rar, isNew: nueva, frags: f }); continue; }   // una variante
    const pool = gachaPool(rar), id = pool[Math.floor(Math.random() * pool.length)];
    const isNew = !seen.has(id) && store('asedio_todos') !== '1';
    if (isNew) { seen.add(id); unlockChar(id); out.push({ id, rar, isNew: true, frags: 0 }); }
    else { const f = RARITY[rar].dup; setFrags(getFrags() + f); out.push({ id, rar, isNew: false, frags: f }); }
  }
  store('asedio_pity', String(pity));
  return out;
}
function gachaRedeem(id) {   // canjear fragmentos por un personaje concreto
  const cost = RARITY[charRarity(id)].cost; if (charById(id).fijo || isUnlocked(id) || getFrags() < cost) return false;
  setFrags(getFrags() - cost); unlockChar(id); sfx('level'); return true;
}
// ---------- la máquina (se dibuja en la base y en el panel)
function gachaCuerpo(delante) {   // la máquina ya pintada (al triple), sin bolas ni manivela: 0 lo que va detrás de las bolas, 1 lo que va delante
  const k = 'c' + delante; if (GSPR[k]) return GSPR[k]; const c = GSPR[k] = document.createElement('canvas'); c.width = 480; c.height = 720; const g = c.getContext('2d'), O = '#160a18'; g.scale(3, 3); g.translate(80, 120); g.lineJoin = 'round';
  const caja = (x, y, w, h, r, f, l = 4) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (l) { g.lineWidth = l * 2; g.strokeStyle = O; g.stroke(); } g.fillStyle = f; g.fill(); };
  if (!delante) { g.beginPath(); g.arc(0, -40, 50, 0, TAU); g.fillStyle = '#1b2c57'; g.fill(); g.beginPath(); g.arc(10, -30, 40, 0, TAU); g.fillStyle = '#24407c'; g.fill(); return c; }
  g.beginPath(); g.arc(0, -40, 52, 0, TAU); g.lineWidth = 10; g.strokeStyle = O; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#a9e2ff'; g.stroke();   // cristal
  g.save(); g.beginPath(); g.arc(0, -40, 50, 0, TAU); g.clip(); g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(-52, -40); g.quadraticCurveTo(-46, -86, -8, -92); g.quadraticCurveTo(-36, -70, -40, -30); g.fill(); g.beginPath(); g.ellipse(30, -14, 5, 15, .6, 0, TAU); g.fill(); g.restore();
  caja(-30, -104, 60, 15, 7, '#ffc52e'); caja(-30, -104, 60, 6, 3, '#ffe48a', 0); caja(-9, -116, 18, 13, 6, '#ff4f6d');   // tapa
  caja(-46, 92, 26, 9, 3, '#7d1530'); caja(20, 92, 26, 9, 3, '#7d1530'); caja(-60, 8, 120, 86, 13, '#e0284f'); g.save(); g.beginPath(); g.roundRect(-60, 8, 120, 86, 13); g.clip(); g.fillStyle = '#ff5478'; g.fillRect(-60, 8, 14, 90); g.fillStyle = '#a81638'; g.fillRect(44, 8, 20, 90); g.fillRect(-60, 84, 120, 12); g.restore();
  caja(-66, 0, 132, 14, 7, '#ffc52e'); caja(-62, 1, 124, 5, 3, '#ffe48a', 0); caja(-42, 20, 84, 19, 6, '#2a1140', 3); g.fillStyle = '#ffe48a'; g.font = '900 14px Inter, "Segoe UI", sans-serif'; g.textAlign = 'center'; g.fillText('GACHA', 0, 34.5);
  caja(-47, 47, 42, 37, 9, '#160a18', 3); caja(-43, 51, 34, 29, 6, '#3a1a4e', 0); caja(-43, 72, 34, 8, 4, '#5e2f78', 0); g.beginPath(); g.arc(28, 62, 19, 0, TAU); g.lineWidth = 7; g.strokeStyle = O; g.stroke(); g.fillStyle = '#ffd25a'; g.fill(); g.beginPath(); g.arc(28, 62, 13, 0, TAU); g.fillStyle = '#e79a1c'; g.fill(); return c;
}
const GSPR = {};
function drawGachaMachine(x, y, s, crank, shake, t, balls) {
  ctx.save(); ctx.translate(x + (shake ? Math.sin(t * 60) * shake : 0), y); ctx.scale(s, s); ctx.rotate(shake ? Math.sin(t * 47) * .02 : 0);
  ctx.fillStyle = 'rgba(8,4,20,.5)'; ctx.beginPath(); ctx.ellipse(8, 100, 78, 12, 0, 0, TAU); ctx.fill(); ctx.drawImage(gachaCuerpo(0), -80, -120, 160, 240);
  ctx.save(); ctx.beginPath(); ctx.arc(0, -40, 50, 0, TAU); ctx.clip(); for (const B of balls || []) { ctx.save(); ctx.translate((B.x - x) / s, (B.y - y) / s); ctx.rotate(B.x * .06); ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.lineWidth = 3; ctx.strokeStyle = '#160a18'; ctx.stroke(); ctx.fillStyle = '#fff6ee'; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, TAU); ctx.fillStyle = B.col; ctx.fill(); ctx.fillStyle = '#160a18'; ctx.fillRect(-10, -1, 20, 2); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-4, -5, 2.6, 1.7, -.6, 0, TAU); ctx.fill(); ctx.restore(); } ctx.restore();
  ctx.drawImage(gachaCuerpo(1), -80, -120, 160, 240); ctx.save(); ctx.translate(28, 62); ctx.rotate(crank); hrect(-13, -4.5, 26, 9, '#fff6ee', '#160a18', 2.6, 4); hcirc(0, 0, 4, '#ff4f6d', '#160a18', 2); ctx.restore(); ctx.restore();
}
function drawCapsule(x, y, r, col, open, rot, irisada) {   // cápsula de dos mitades; open (0..1) separa las mitades
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(0, s * open * r * 0.9); ctx.beginPath(); ctx.arc(0, 0, r, s < 0 ? Math.PI : 0, s < 0 ? TAU : Math.PI); ctx.closePath(); ctx.fillStyle = irisada ? Armario.iris(ctx, r, performance.now() / 700 + s) : s < 0 ? col : '#f8fafc'; ctx.fill(); if (irisada && s < 0) { ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke(); } ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.45 - open * r * 0.9, r * 0.22, r * 0.12, -0.5, 0, TAU); ctx.fill();
  ctx.restore();
}
// ---------- panel con la animación
let gachaAnim = null, gachaRaf = 0;
function buildGachaPanel() {
  const coins = getCoins(), frags = getFrags(), pity = getPity();
  $('gachaInfo').innerHTML = `<span style="color:#ffd25a">${miles_(coins)} <small>monedas</small></span><span style="color:#cfa2ff">${miles_(frags)} <small>fragmentos</small></span>`; $('gachaAseg').innerHTML = `<b>Legendario seguro <em>en ${GACHA.pity - pity}</em></b><div class="pbarra"><i style="width:${pity / GACHA.pity * 100}%"></i></div>`;
  for (const n of [1, 5, 10]) { const b = $('gacha' + n); b.disabled = coins < GACHA.price[n] || !!(gachaAnim && gachaAnim.phase !== 'done'); b.innerHTML = `Tirar ×${n}<small>${miles_(GACHA.price[n])}${n > 1 ? `<br>${n === 5 ? '−10' : '−20'} %` : ''}</small>`; }
  $('gachaRates').innerHTML = RAR_ORDER.slice().reverse().map(k => `<span style="color:${RARITY[k].col}">${RARITY[k].name}</span><span>${Math.round(RARITY[k].p * 100)} %</span>`).join('') + `<p>×5 trae al menos un Raro y ×10, un Épico. Los repetidos dan fragmentos. <span class="girisa">Cápsula irisada</span>: variante de un personaje que ya tienes.</p>`;
  startGachaLoop();
}
function buildGachaShop() {   // canjear fragmentos por un personaje o una variante concretos
  const frags = getFrags(), orden = (a, b) => RAR_ORDER.indexOf(b.rar) - RAR_ORDER.indexOf(a.rar), T = Armario.todas(), box = $('gachaShop');
  const P1 = CHARS.filter(c => !isUnlocked(c.id) && !c.fijo).map(c => ({ c, rar: charRarity(c.id), name: c.name, col: c.color })).sort(orden), V = T.filter(v => isUnlocked(v.de) && !Armario.tiene(v.de, v.id)).map(v => ({ v, rar: v.rar, name: v.name, col: Armario.ficha(v).color, sub: CHARS.find(c => c.id === v.de).name })).sort(orden);
  const grupo = (tit, l, vacio) => { const h = document.createElement('h3'); h.className = 'gtit'; h.innerHTML = tit; box.append(h); if (!l.length) { const p = document.createElement('p'); p.className = 'gvacio'; p.textContent = vacio; box.append(p); return; }
    for (const q of l) { const R = RARITY[q.rar], b = document.createElement('button'); b.className = 'gtile' + (frags >= R.cost ? '' : ' no') + (q.v ? ' gvar' : ''); b.style.borderColor = R.col; b.innerHTML = `<canvas width="96" height="96"></canvas><b style="color:${q.col}">${q.name}</b>${q.sub ? `<small>${q.sub}</small>` : ''}<i style="color:${R.col}">${R.name}</i><span>${R.cost} 💎</span>`;
      const cv = b.querySelector('canvas'); if (q.v) cv.getContext('2d').drawImage(Armario.retrato(q.v, 96), 0, 0); else cv.getContext('2d').drawImage(Taller.icon(q.c, false, 96), 0, 0);
      b.addEventListener('click', () => { if (q.v ? Armario.canjea(q.v) : gachaRedeem(q.c.id)) { buildGachaPanel(); buildGachaShop(); buildMenu(); $('gachaMsg').textContent = `¡${q.name} desbloqueado con fragmentos!`; } }); box.append(b); } };
  box.innerHTML = ''; grupo('Personajes', P1, '¡Tienes todos los personajes!'); grupo(`Variantes <small>${T.filter(v => Armario.tiene(v.de, v.id)).length} de ${T.length} · solo de personajes que ya tienes</small>`, V, 'No te falta ninguna variante de tus personajes.');
}
function gachaTab(which) { $('gTabPull').classList.toggle('on', which === 'pull'); $('gTabShop').classList.toggle('on', which === 'shop'); $('gachaPullBox').style.display = which === 'pull' ? '' : 'none'; $('gachaShop').style.display = which === 'shop' ? '' : 'none'; if (which === 'shop') buildGachaShop(); }
function doGacha(n) {
  if (gachaAnim && gachaAnim.phase !== 'done') return;
  const res = gachaPull(n); if (!res) { $('gachaMsg').textContent = 'No tienes monedas suficientes.'; return; }
  $('gachaMsg').textContent = ''; sfx('pickup');
  gachaAnim = { t: 0, res, n, phase: 'shake', caps: [], spawned: 0 };
  buildGachaPanel(); buildMenu();
}
function startGachaLoop() { cancelAnimationFrame(gachaRaf); let last = performance.now(); const step = now => { const dt = Math.min(0.033, (now - last) / 1000); last = now; drawGachaStage(dt); if ($('gachaPanel').classList.contains('show')) gachaRaf = requestAnimationFrame(step); }; gachaRaf = requestAnimationFrame(step); }
const portraitCache = {};
function varPortrait(k) { return portraitCache[k] || (portraitCache[k] = Armario.retrato(Armario.de(k), 240)); }
function charPortrait(id) {   // retrato pequeño ya dibujado (no se vuelve a pintar cada fotograma)
  if (portraitCache[id]) return portraitCache[id];
  return portraitCache[id] = Taller.icon(CHARS.find(q => q.id === id), false, 240);
}
// ---------- física de las bolas: dentro de la cúpula y, al salir, por el suelo
const GM = { x: 170, y: 190, s: 1.5 };   // la máquina en el escenario
let gDome = null;
function domeBalls() { if (gDome) return gDome; const R = lmRnd(11); gDome = []; for (let k = 0; k < 15; k++) gDome.push({ x: GM.x + (R() - 0.5) * 100, y: GM.y - 60 - R() * 50, vx: 0, vy: 0, r: 14, hard: k % 3 === 0, col: ['#ef4444', '#3b82f6', '#a855f7', '#facc15', '#22c55e', '#f472b6'][k % 6] }); return gDome; }
function stepBalls(list, dt, inCircle, floorY, walls) {
  const g = 900;
  for (const b of list) { b.vy += g * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.rot !== undefined) b.rot += b.vx * dt / b.r;
    if (inCircle) { const dx = b.x - inCircle.x, dy = b.y - inCircle.y, d = Math.hypot(dx, dy), lim = inCircle.r - b.r; if (d > lim) { const nx = dx / d, ny = dy / d; b.x = inCircle.x + nx * lim; b.y = inCircle.y + ny * lim; const vn = b.vx * nx + b.vy * ny; if (vn > 0) { b.vx -= 1.7 * vn * nx; b.vy -= 1.7 * vn * ny; } } }
    if (floorY !== undefined && b.y > floorY - b.r) { b.y = floorY - b.r; if (b.vy > 0) b.vy *= -0.45; b.vx *= 0.985; if (Math.abs(b.vy) < 30) b.vy = 0; }
    if (walls) { if (b.x < walls[0] + b.r) { b.x = walls[0] + b.r; b.vx = Math.abs(b.vx) * 0.6; } if (b.x > walls[1] - b.r) { b.x = walls[1] - b.r; b.vx = -Math.abs(b.vx) * 0.6; } } }
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i], b = list[j]; if (inCircle && !(a.hard && b.hard)) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = a.r + b.r;
    if (d < m) { const nx = dx / d, ny = dy / d, o = (m - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const imp = -1.6 * rv / 2; a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny; } } }
}
function gachaSlots(n, W, H) { const cols = n === 1 ? 1 : 5, cw = n === 1 ? 200 : Math.min(132, (W - 40) / 5 - 8), ch = n === 1 ? 250 : 150, rows = Math.ceil(n / cols), x0 = W / 2 - (cols * (cw + 8) - 8) / 2, y0 = H / 2 - (rows * (ch + 8) - 8) / 2;
  return { cw, ch, at: k => ({ x: x0 + (k % cols) * (cw + 8), y: y0 + Math.floor(k / cols) * (ch + 8) }) }; }
function openCap(k) { const A = gachaAnim; if (!A || A.phase !== 'pick') return; const c = A.caps[k]; if (!c || c.opened) return; c.opened = true; c.openT = 0; const r = RAR_ORDER.indexOf(A.res[k].rar); sfx(r >= 3 ? 'jackpot' : r >= 2 ? 'ult' : 'level'); }
function revealAll() { const A = gachaAnim; if (!A) return; if (A.phase !== 'pick') skipGacha(); A.caps.forEach((c, k) => { if (!c.opened) setTimeout(() => openCap(k), 130 * k); }); }
function skipGacha() { const A = gachaAnim; if (!A || A.phase === 'pick' || A.phase === 'done') return; const S = gachaSlots(A.n, GW, GH);   // salta a las cápsulas colocadas
  for (let k = A.caps.length; k < A.n; k++) A.caps.push({ x: GM.x - 40, y: GM.y + 120, vx: 0, vy: 0, r: A.n === 1 ? 34 : 24, rot: 0, col: RARITY[A.res[k].rar].glow });
  A.caps.forEach((c, k) => { const p = S.at(k); c.x = p.x + S.cw / 2; c.y = p.y + S.ch / 2; }); A.phase = 'pick'; A.t = 0; $('gachaReveal').style.display = ''; }
function gachaClick(ev) {
  const cv = $('gachaCv'), rc = cv.getBoundingClientRect(), x = (ev.clientX - rc.left) * GW / rc.width, y = (ev.clientY - rc.top) * GH / rc.height, A = gachaAnim;
  if (!A || A.phase === 'done') return;
  if (A.phase !== 'pick') { skipGacha(); return; }
  A.caps.forEach((c, k) => { if (!c.opened && Math.hypot(x - c.x, y - c.y) < c.r + 14) openCap(k); });
}
function drawResultCard(k, x, y, cw, ch, f, t) {   // la carta del personaje que ha salido
  const A = gachaAnim, r = A.res[k], R = RARITY[r.rar], c = CHARS.find(q => q.id === r.id), n = A.n, sc = 0.6 + 0.4 * easeOut(f);
  ctx.save(); ctx.translate(x + cw / 2, y + ch / 2); ctx.scale(sc, sc); ctx.globalAlpha = Math.min(1, f * 1.5);
  if (RAR_ORDER.indexOf(r.rar) >= 2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.rotate(t * 0.8); for (let j = 0; j < 10; j++) { ctx.rotate(TAU / 10); ctx.fillStyle = R.glow + '44'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-10, -ch * 0.75); ctx.lineTo(10, -ch * 0.75); ctx.closePath(); ctx.fill(); } ctx.restore(); }
  const cg = ctx.createLinearGradient(0, -ch / 2, 0, ch / 2); cg.addColorStop(0, '#1e1b2e'); cg.addColorStop(1, R.glow + '66'); rrect(-cw / 2, -ch / 2, cw, ch, 12); ctx.fillStyle = '#15122a'; ctx.fill(); ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = R.col; ctx.lineWidth = 3; ctx.stroke();
  const vr = r.vr && Armario.de(r.vr); if (vr) { ctx.strokeStyle = Armario.iris(ctx, 0, t * 1.2); ctx.lineWidth = 5; rrect(-cw / 2, -ch / 2, cw, ch, 12); ctx.stroke(); }
  const pr = vr ? varPortrait(r.vr) : charPortrait(r.id), ps = Math.min(cw, ch - 50) * 0.95; ctx.drawImage(pr, -ps / 2, -ch / 2 + 4, ps, ps);
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = `bold ${n === 1 ? 18 : 13}px Segoe UI, sans-serif`; hudCabe(vr ? vr.name : c.name, 0, ch / 2 - 36, cw - 14, n === 1 ? 18 : 13, 'bold ');
  ctx.fillStyle = R.col; ctx.font = `bold ${n === 1 ? 14 : 11}px Segoe UI, sans-serif`; hudCabe(vr ? 'Variante de ' + c.name : R.name, 0, ch / 2 - 21, cw - 14, n === 1 ? 14 : 11, 'bold ');
  ctx.fillStyle = r.isNew ? '#4ade80' : '#c084fc'; ctx.fillText(r.isNew ? '¡NUEVO!' : `+${r.frags} 💎`, 0, ch / 2 - 8);
  ctx.restore();
}
const GW = 760, GH = 380;   // medidas del escenario (el lienzo va al doble)
function gachaSala() {   // la sala recreativa, pintada una sola vez
  if (GSPR.sala) return GSPR.sala; const c = GSPR.sala = document.createElement('canvas'); c.width = GW * 2; c.height = GH * 2; const g = c.getContext('2d'), O = '#120a26', R = lmRnd(23), P = p => new Path2D(p), Y = 268; g.scale(2, 2); g.lineJoin = g.lineCap = 'round';
  const caja = (x, y, w, h, r, f, l = 3) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (l) { g.lineWidth = l * 2; g.strokeStyle = O; g.stroke(); } g.fillStyle = f; g.fill(); };
  g.fillStyle = '#33246b'; g.fillRect(0, 0, GW, Y); for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? '#38297a' : '#2f2063'; g.fillRect(i * 40, 0, 40, Y); }   // pared a rayas
  g.fillStyle = '#231650'; g.fillRect(0, 0, GW, 26); g.fillStyle = '#ff7ab8'; g.fillRect(0, 26, GW, 4); g.fillStyle = '#231650'; g.fillRect(0, Y - 30, GW, 30); g.fillStyle = '#5b46b0'; g.fillRect(0, Y - 33, GW, 4);
  // suelo de damero en perspectiva
  const V = [GW / 2, 60], H0 = Y, filas = [0, .09, .2, .34, .52, .74, 1.02]; for (let f = 0; f < 6; f++) for (let k = -12; k < 12; k++) { const y0 = H0 + (GH - H0) * filas[f], y1 = H0 + (GH - H0) * filas[f + 1], X = (q, y) => V[0] + q * 74 * (y - V[1]) / (GH - V[1]); g.beginPath(); g.moveTo(X(k, y0), y0); g.lineTo(X(k + 1, y0), y0); g.lineTo(X(k + 1, y1), y1); g.lineTo(X(k, y1), y1); g.fillStyle = (f + k) & 1 ? '#5a3f9e' : '#472f86'; g.fill(); } g.fillStyle = 'rgba(18,10,38,.45)'; g.fillRect(0, Y, GW, 8);
  // máquinas recreativas del fondo
  for (const [x, a, b, cz] of [[24, '#1fa6c9', '#0f6f94', '#ffd25a'], [282, '#7bc950', '#478a2c', '#ff7ab8']]) { g.fillStyle = 'rgba(12,6,28,.45)'; g.beginPath(); g.ellipse(x + 34, Y + 14, 46, 8, 0, 0, TAU); g.fill(); g.lineWidth = 6; g.strokeStyle = O; const q = P(`M${x} ${Y + 12}V150Q${x} 138 ${x + 10} 138H${x + 58}Q${x + 68} 138 ${x + 68} 150V${Y + 12}Z`); g.stroke(q); g.fillStyle = a; g.fill(q); g.fillStyle = b; g.fillRect(x + 54, 150, 14, Y - 138); caja(x + 8, 144, 52, 13, 4, cz, 2); caja(x + 9, 164, 50, 38, 5, '#101c3c', 2); g.fillStyle = '#5ef0d0'; for (let i = 0; i < 5; i++) g.fillRect(x + 15 + i * 8, 172 + (i * 5) % 9, 5, 5); g.fillStyle = '#ffd25a'; g.fillRect(x + 31, 192, 7, 5); caja(x + 4, 208, 60, 12, 4, b, 2); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + 34 + i * 10, 214, 3, 0, TAU); g.fillStyle = ['#ff4f6d', '#ffd25a', '#fff'][i]; g.fill(); } g.lineWidth = 3; g.strokeStyle = O; g.beginPath(); g.moveTo(x + 17, 214); g.lineTo(x + 15, 203); g.stroke(); g.beginPath(); g.arc(x + 15, 202, 4, 0, TAU); g.fillStyle = '#ff4f6d'; g.fill(); }
  // vitrina de la derecha: tres huecos con foco
  caja(392, 58, 340, 184, 16, '#1a1140', 4); caja(400, 66, 324, 168, 11, '#251a57', 0); for (let i = 0; i < 3; i++) { const x = 412 + i * 104; caja(x, 76, 92, 148, 10, '#3b2c86', 2); g.fillStyle = 'rgba(255,240,200,.13)'; g.fill(P(`M${x + 30} 76H${x + 62}L${x + 90} 206H${x + 2}Z`)); caja(x + 8, 206, 76, 12, 5, '#ffc52e', 2); }
  // guirnalda de banderines
  g.lineWidth = 3; g.strokeStyle = O; const cy = x => 34 + 16 * Math.sin(Math.PI * ((x % 190) / 190)); g.beginPath(); for (let x = 0; x <= GW; x += 5) g.lineTo(x, cy(x)); g.stroke(); for (let x = 14, i = 0; x < GW; x += 27, i++) { const y = cy(x); g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.lineTo(x, y + 17); g.closePath(); g.lineWidth = 3; g.stroke(); g.fillStyle = ['#ff5478', '#ffc52e', '#5ef0d0', '#7aa8ff'][i % 4]; g.fill(); }
  // tarima redonda bajo la máquina
  g.beginPath(); g.ellipse(GM.x, 340, 138, 27, 0, 0, TAU); g.lineWidth = 7; g.strokeStyle = O; g.stroke(); g.fillStyle = '#c8447f'; g.fill(); g.beginPath(); g.ellipse(GM.x, 334, 138, 25, 0, 0, TAU); g.fillStyle = '#ff7ab8'; g.fill(); g.beginPath(); g.ellipse(GM.x, 334, 116, 19, 0, 0, TAU); g.fillStyle = '#ffa6cf'; g.fill(); return c;
}
let gMues = null;   // los tres de la vitrina: van cambiando
function gachaVitrina(t, al) {
  if (al <= 0) return; const v = Math.floor(t / 4.5); if (!gMues || gMues.v !== v) { const L = ['epico', 'legendario', 'raro'].map(r => { const l = gachaPool(r), f = l.filter(id => !isUnlocked(id)), q = f.length ? f : l; return [q[Math.floor(Math.random() * q.length)], r]; }); gMues = { v, L }; }
  const u = t / 4.5 - v; gMues.L.forEach(([id, r], i) => { const e = easeOut(clamp((u - i * .04) * 6, 0, 1)) * (1 - easeIn_(clamp((u - .93) * 14, 0, 1))), x = 458 + i * 104, R = RARITY[r]; ctx.save(); ctx.globalAlpha = al * e; ctx.translate(x, 150 + (1 - e) * 26 + Math.sin(t * 2 + i) * 2.5); ctx.drawImage(charPortrait(id), -47, -47, 94, 94); ctx.restore(); ctx.save(); ctx.globalAlpha = al * e; ctx.fillStyle = R.col; ctx.font = '900 11px Inter, "Segoe UI", sans-serif'; ctx.textAlign = 'center'; hudCabe(charById(id).name, x, 92, 84, 11, '900 '); ctx.restore(); });
}
const easeIn_ = v => v * v;
function drawGachaStage(dt) {
  const cv = $('gachaCv'), W = GW, H = GH, A = gachaAnim, t = performance.now() / 1000, floor = H - 26; if (cv.width !== GW * 2) { cv.width = GW * 2; cv.height = GH * 2; }
  withCtx(cv.getContext('2d'), () => {
    ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(gachaSala(), 0, 0, W, H); const fuera = !A ? 0 : A.phase === 'shake' ? 0 : A.phase === 'drop' ? Math.min(.35, A.t) : A.phase === 'arrange' ? .35 + .4 * Math.min(1, A.t / .5) : .75;
    for (let k = 0; k < 28; k++) { const on = A && A.phase === 'shake' ? Math.floor(t * 14 + k) % 3 === 0 : Math.floor(t * 2.4 + k) % 3 === 0, x = 398 + (k % 14) * 25.2, y = k < 14 ? 62 : 238; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, TAU); ctx.fillStyle = on ? '#fff3b0' : '#a8662a'; ctx.fill(); }   // bombillas de la vitrina
    gachaVitrina(t, 1 - fuera / .75); if (fuera > 0) { ctx.fillStyle = `rgba(14,8,34,${fuera})`; ctx.fillRect(0, 0, W, H); }
    const dome = { x: GM.x, y: GM.y - 40 * GM.s, r: 50 * GM.s }, balls = domeBalls();
    const phase = A ? A.phase : 'idle'; if (A) A.t += dt;
    // bolas de la cúpula: botan siempre un poco y se agitan como locas al tirar
    if (phase === 'shake' || phase === 'drop') { for (const b of balls) { b.vx += (Math.random() - 0.5) * 9000 * dt; b.vy += ((Math.random() - 0.5) * 9000 - 1400) * dt; const v = Math.hypot(b.vx, b.vy); if (v < 380) { const a = Math.random() * TAU; b.vx += Math.cos(a) * 300; b.vy += Math.sin(a) * 300; } if (v > 900) { b.vx *= 900 / v; b.vy *= 900 / v; } } }   // se mueven todas muy rápido
    else if (Math.random() < 0.02) { const b = balls[Math.floor(Math.random() * balls.length)]; b.vy -= 300; }
    for (let k = 0; k < 2; k++) stepBalls(balls, dt / 2, dome);
    const machAlpha = phase === 'pick' || phase === 'done' ? 0 : phase === 'arrange' ? Math.max(0, 1 - A.t / 0.4) : 1;
    if (machAlpha > 0) { ctx.save(); ctx.globalAlpha = machAlpha; drawGachaMachine(GM.x, GM.y, GM.s, phase === 'shake' ? A.t * 14 : Math.sin(t) * 0.2, phase === 'shake' ? 3 : 0, t, balls); ctx.restore(); }
    if (!A) return;
    const n = A.n, S = gachaSlots(n, W, H), capR = n === 1 ? 34 : 24;
    if (phase === 'shake' && A.t > 0.9) { A.phase = 'drop'; A.t = 0; }
    if (phase === 'drop') {   // las cápsulas salen por la rampa y botan por el suelo
      while (A.spawned < n && A.t > A.spawned * 0.16) { A.caps.push({ x: GM.x - 39, y: GM.y + 100, vx: 200 + Math.random() * 420, vy: -200 - Math.random() * 200, r: capR, rot: 0, col: RARITY[A.res[A.spawned].rar].glow }); A.spawned++; sfx('hat'); }
      for (let k = 0; k < 3; k++) stepBalls(A.caps, dt / 3, null, floor, [0, W]);
      if (A.spawned >= n && A.t > n * 0.16 + 1.1) { A.phase = 'arrange'; A.t = 0; A.from = A.caps.map(c => ({ x: c.x, y: c.y })); }
    }
    if (phase === 'arrange') { const f = easeOut(Math.min(1, A.t / 0.55)); A.caps.forEach((c, k) => { const p = S.at(k), tx = p.x + S.cw / 2, ty = p.y + S.ch / 2; c.x = A.from[k].x + (tx - A.from[k].x) * f; c.y = A.from[k].y + (ty - A.from[k].y) * f - Math.sin(f * Math.PI) * 40; }); if (A.t > 0.6) { A.phase = 'pick'; A.t = 0; $('gachaReveal').style.display = ''; } }
    if (phase === 'arrange' || phase === 'pick' || phase === 'done') for (let k = 0; k < n; k++) { const p = S.at(k); ctx.fillStyle = 'rgba(80,62,170,.35)'; rrect(p.x, p.y, S.cw, S.ch, 12); ctx.fill(); ctx.strokeStyle = 'rgba(160,140,255,.3)'; ctx.lineWidth = 2; ctx.stroke(); }   // huecos de las cartas
    // cápsulas y cartas
    A.caps.forEach((c, k) => {
      if (c.opened) { c.openT += dt; const p = S.at(k), f = clamp((c.openT - 0.25) / 0.35, 0, 1);
        if (c.openT < 0.5) { drawCapsule(c.x, c.y - c.openT * 30, c.r, c.col, Math.min(1, c.openT / 0.25), 0, A.res[k].vr); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin(Math.min(1, c.openT / 0.5) * Math.PI); const gl = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, c.r * 4); gl.addColorStop(0, '#fff'); gl.addColorStop(0.3, c.col); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; circle(c.x, c.y, c.r * 4); ctx.fill(); ctx.restore(); }
        if (f > 0) drawResultCard(k, p.x, p.y, S.cw, S.ch, f, t); return; }
      const bob = phase === 'pick' ? Math.sin(t * 3 + k) * 4 : 0; drawCapsule(c.x, c.y + bob, c.r, c.col, 0, c.rot || 0, A.res[k].vr);
      if (phase === 'pick') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 5 + k); ctx.strokeStyle = c.col; ctx.lineWidth = 3; circle(c.x, c.y + bob, c.r + 6); ctx.stroke(); ctx.restore(); }
    });
    if (phase === 'pick') { ctx.fillStyle = '#fbcfe8'; ctx.font = 'bold 14px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Toca las cápsulas para abrirlas', W / 2, 20);
      if (A.caps.every(c => c.opened && c.openT > 0.6)) { A.phase = 'done'; $('gachaReveal').style.display = 'none'; buildGachaPanel(); } }
  });
}
