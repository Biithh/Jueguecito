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
function gachaPool(r) { return CHARS.filter(c => PRICES[c.id] && !Secreto.es(c.id) && charRarity(c.id) === r).map(c => c.id); }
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
  const cost = RARITY[charRarity(id)].cost; if (Secreto.es(id) || isUnlocked(id) || getFrags() < cost) return false;
  setFrags(getFrags() - cost); unlockChar(id); sfx('level'); return true;
}
// ---------- la máquina (se dibuja en la base y en el panel)
function drawGachaMachine(x, y, s, crank, shake, t, balls) {
  ctx.save(); ctx.translate(x + (shake ? Math.sin(t * 60) * shake : 0), y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(6, 96, 70, 16, 0, 0, TAU); ctx.fill();
  hrect(-58, 10, 116, 86, '#dc2626', '#450a0a', 3, 12); hrect(-58, 10, 116, 14, '#ef4444', null, 0, 6);   // cuerpo
  hrect(-46, 48, 40, 34, '#1f2937', '#030712', 2.5, 8); hrect(-40, 72, 28, 8, '#111827');   // hueco de salida
  hcirc(30, 54, 18, '#fde68a', '#78350f', 2.5); ctx.save(); ctx.translate(30, 54); ctx.rotate(crank); hrect(-3, -26, 6, 26, '#e5e7eb', '#374151', 1.5, 2); hcirc(0, -26, 7, '#f8fafc', '#374151', 2); ctx.restore(); hcirc(30, 54, 5, '#a16207');   // manivela
  ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 11px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('GACHA', 0, 40);
  hrect(-52, -2, 104, 14, '#b91c1c', '#450a0a', 2.5, 4);   // aro
  ctx.save(); ctx.beginPath(); ctx.arc(0, -40, 50, 0, TAU); ctx.clip();   // cúpula de cristal llena de cápsulas
  ctx.fillStyle = 'rgba(186,230,253,.25)'; ctx.fillRect(-60, -100, 120, 120);
  const R = lmRnd(5); for (let k = 0; k < (balls ? balls.length : 22); k++) { const B = balls && balls[k], bx = B ? (B.x - x) / s : -40 + R() * 80, by = B ? (B.y - y) / s : -10 - R() * 70, col = B ? B.col : ['#ef4444', '#3b82f6', '#a855f7', '#facc15', '#22c55e', '#f472b6'][k % 6];
    ctx.save(); ctx.beginPath(); ctx.arc(bx, by, 10, 0, TAU); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(bx - 11, by - 11, 22, 11); ctx.fillStyle = '#f8fafc'; ctx.fillRect(bx - 11, by, 22, 11); ctx.restore(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.2; circle(bx, by, 10); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 3; circle(0, -40, 50); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(-22, -62, 10, 18, -0.6, 0, TAU); ctx.fill();   // brillo
  hcirc(0, -92, 8, '#facc15', '#a16207', 2);
  ctx.restore();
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
  $('gachaInfo').innerHTML = `<b>🪙 ${coins}</b> monedas · <b style="color:#c084fc">💎 ${frags}</b> fragmentos · legendario asegurado en <b style="color:#facc15">${GACHA.pity - pity}</b> tiradas`;
  for (const n of [1, 5, 10]) { const b = $('gacha' + n); b.disabled = coins < GACHA.price[n] || !!(gachaAnim && gachaAnim.phase !== 'done'); b.innerHTML = `Tirar ×${n}<small>${GACHA.price[n]} monedas${n === 5 ? ' · -10 %' : n === 10 ? ' · -20 %' : ''}</small>`; }
  $('gachaRates').innerHTML = RAR_ORDER.slice().reverse().map(k => `<span style="color:${RARITY[k].col}">${RARITY[k].name} ${Math.round(RARITY[k].p * 100)} %</span>`).join(' · ') + ` · ×5: al menos un Raro · ×10: al menos un Épico · repetido = fragmentos<br><span class="girisa">Cápsula irisada</span>: variante de un personaje que ya tienes (hasta ${Math.round(Armario.TOCA * 100)} % de las cápsulas, nunca repetida)`;
  startGachaLoop();
}
function buildGachaShop() {   // canjear fragmentos por un personaje o una variante concretos
  const frags = getFrags(), orden = (a, b) => RAR_ORDER.indexOf(b.rar) - RAR_ORDER.indexOf(a.rar), T = Armario.todas(), box = $('gachaShop');
  const P1 = CHARS.filter(c => !isUnlocked(c.id) && !Secreto.es(c.id)).map(c => ({ c, rar: charRarity(c.id), name: c.name, col: c.color })).sort(orden), V = T.filter(v => isUnlocked(v.de) && !Armario.tiene(v.de, v.id)).map(v => ({ v, rar: v.rar, name: v.name, col: Armario.ficha(v).color, sub: CHARS.find(c => c.id === v.de).name })).sort(orden);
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
function skipGacha() { const A = gachaAnim; if (!A || A.phase === 'pick' || A.phase === 'done') return; const cv = $('gachaCv'), S = gachaSlots(A.n, cv.width, cv.height);   // salta a las cápsulas colocadas
  for (let k = A.caps.length; k < A.n; k++) A.caps.push({ x: GM.x - 40, y: GM.y + 120, vx: 0, vy: 0, r: A.n === 1 ? 34 : 24, rot: 0, col: RARITY[A.res[k].rar].glow });
  A.caps.forEach((c, k) => { const p = S.at(k); c.x = p.x + S.cw / 2; c.y = p.y + S.ch / 2; }); A.phase = 'pick'; A.t = 0; $('gachaReveal').style.display = ''; }
function gachaClick(ev) {
  const cv = $('gachaCv'), rc = cv.getBoundingClientRect(), x = (ev.clientX - rc.left) * cv.width / rc.width, y = (ev.clientY - rc.top) * cv.height / rc.height, A = gachaAnim;
  if (!A || A.phase === 'done') return;
  if (A.phase !== 'pick') { skipGacha(); return; }
  A.caps.forEach((c, k) => { if (!c.opened && Math.hypot(x - c.x, y - c.y) < c.r + 14) openCap(k); });
}
function drawResultCard(k, x, y, cw, ch, f, t) {   // la carta del personaje que ha salido
  const A = gachaAnim, r = A.res[k], R = RARITY[r.rar], c = CHARS.find(q => q.id === r.id), n = A.n, sc = 0.6 + 0.4 * easeOut(f);
  ctx.save(); ctx.translate(x + cw / 2, y + ch / 2); ctx.scale(sc, sc); ctx.globalAlpha = Math.min(1, f * 1.5);
  if (RAR_ORDER.indexOf(r.rar) >= 2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.rotate(t * 0.8); for (let j = 0; j < 10; j++) { ctx.rotate(TAU / 10); ctx.fillStyle = R.glow + '44'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-10, -ch * 0.75); ctx.lineTo(10, -ch * 0.75); ctx.closePath(); ctx.fill(); } ctx.restore(); }
  const cg = ctx.createLinearGradient(0, -ch / 2, 0, ch / 2); cg.addColorStop(0, '#1e1b2e'); cg.addColorStop(1, R.glow + '66'); ctx.fillStyle = cg; rrect(-cw / 2, -ch / 2, cw, ch, 12); ctx.fill(); ctx.strokeStyle = R.col; ctx.lineWidth = 3; ctx.stroke();
  const vr = r.vr && Armario.de(r.vr); if (vr) { ctx.strokeStyle = Armario.iris(ctx, 0, t * 1.2); ctx.lineWidth = 5; rrect(-cw / 2, -ch / 2, cw, ch, 12); ctx.stroke(); }
  const pr = vr ? varPortrait(r.vr) : charPortrait(r.id), ps = Math.min(cw, ch - 50) * 0.95; ctx.drawImage(pr, -ps / 2, -ch / 2 + 4, ps, ps);
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = `bold ${n === 1 ? 18 : 13}px Segoe UI, sans-serif`; hudCabe(vr ? vr.name : c.name, 0, ch / 2 - 36, cw - 14, n === 1 ? 18 : 13, 'bold ');
  ctx.fillStyle = R.col; ctx.font = `bold ${n === 1 ? 14 : 11}px Segoe UI, sans-serif`; hudCabe(vr ? 'Variante de ' + c.name : R.name, 0, ch / 2 - 21, cw - 14, n === 1 ? 14 : 11, 'bold ');
  ctx.fillStyle = r.isNew ? '#4ade80' : '#c084fc'; ctx.fillText(r.isNew ? '¡NUEVO!' : `+${r.frags} 💎`, 0, ch / 2 - 8);
  ctx.restore();
}
function drawGachaStage(dt) {
  const cv = $('gachaCv'), W = cv.width, H = cv.height, A = gachaAnim, t = performance.now() / 1000, floor = H - 26;
  withCtx(cv.getContext('2d'), () => {
    const bg = ctx.createRadialGradient(W / 2, H * 0.4, 20, W / 2, H / 2, W * 0.7); bg.addColorStop(0, '#2a1d4a'); bg.addColorStop(1, '#0b0d18'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    for (let k = 0; k < 40; k++) { ctx.fillStyle = `rgba(255,255,255,${0.2 + 0.2 * Math.sin(t * 2 + k)})`; ctx.fillRect((k * 97) % W, (k * 53) % H, 2, 2); }
    ctx.fillStyle = 'rgba(244,114,182,.12)'; ctx.fillRect(0, floor, W, H - floor); ctx.fillStyle = 'rgba(244,114,182,.5)'; ctx.fillRect(0, floor, W, 2);   // suelo del escenario
    const dome = { x: GM.x, y: GM.y - 40 * GM.s, r: 50 * GM.s }, balls = domeBalls();
    const phase = A ? A.phase : 'idle'; if (A) A.t += dt;
    // bolas de la cúpula: botan siempre un poco y se agitan como locas al tirar
    if (phase === 'shake' || phase === 'drop') { for (const b of balls) { b.vx += (Math.random() - 0.5) * 9000 * dt; b.vy += ((Math.random() - 0.5) * 9000 - 1400) * dt; const v = Math.hypot(b.vx, b.vy); if (v < 380) { const a = Math.random() * TAU; b.vx += Math.cos(a) * 300; b.vy += Math.sin(a) * 300; } if (v > 900) { b.vx *= 900 / v; b.vy *= 900 / v; } } }   // se mueven todas muy rápido
    else if (Math.random() < 0.02) { const b = balls[Math.floor(Math.random() * balls.length)]; b.vy -= 300; }
    for (let k = 0; k < 2; k++) stepBalls(balls, dt / 2, dome);
    const machAlpha = phase === 'pick' || phase === 'done' ? 0 : phase === 'arrange' ? Math.max(0, 1 - A.t / 0.4) : 1;
    if (machAlpha > 0) { ctx.save(); ctx.globalAlpha = machAlpha; drawGachaMachine(GM.x, GM.y, GM.s, phase === 'shake' ? A.t * 14 : Math.sin(t) * 0.2, phase === 'shake' ? 3 : 0, t, balls); ctx.restore(); }
    if (!A) { ctx.fillStyle = '#e9d5ff'; ctx.font = 'bold 18px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Elige una tirada', W * 0.62, H / 2); return; }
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
        if (c.openT < 0.5) { drawCapsule(c.x, c.y - c.openT * 30, c.r, c.col, Math.min(1, c.openT / 0.25), 0, A.res[k].vr); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin(Math.min(1, c.openT / 0.5) * Math.PI); const gl = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, c.r * 4); gl.addColorStop(0, '#fff'); gl.addColorStop(0.3, c.col); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; circle(c.x, c.y, c.r * 4); ctx.fill(); ctx.restore(); }
        if (f > 0) drawResultCard(k, p.x, p.y, S.cw, S.ch, f, t); return; }
      const bob = phase === 'pick' ? Math.sin(t * 3 + k) * 4 : 0; drawCapsule(c.x, c.y + bob, c.r, c.col, 0, c.rot || 0, A.res[k].vr);
      if (phase === 'pick') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 5 + k); ctx.strokeStyle = c.col; ctx.lineWidth = 3; circle(c.x, c.y + bob, c.r + 6); ctx.stroke(); ctx.restore(); }
    });
    if (phase === 'pick') { ctx.fillStyle = '#fbcfe8'; ctx.font = 'bold 14px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Toca las cápsulas para abrirlas', W / 2, 20);
      if (A.caps.every(c => c.opened && c.openT > 0.6)) { A.phase = 'done'; $('gachaReveal').style.display = 'none'; buildGachaPanel(); } }
  });
}
