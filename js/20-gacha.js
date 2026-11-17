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
function drawGachaMachine(x, y, s, crank, shake, t) {
  ctx.save(); ctx.translate(x + (shake ? Math.sin(t * 60) * shake : 0), y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(6, 96, 70, 16, 0, 0, TAU); ctx.fill();
  hrect(-58, 10, 116, 86, '#dc2626', '#450a0a', 3, 12); hrect(-58, 10, 116, 14, '#ef4444', null, 0, 6);   // cuerpo
  hrect(-46, 48, 40, 34, '#1f2937', '#030712', 2.5, 8); hrect(-40, 72, 28, 8, '#111827');   // hueco de salida
  hcirc(30, 54, 18, '#fde68a', '#78350f', 2.5); ctx.save(); ctx.translate(30, 54); ctx.rotate(crank); hrect(-3, -26, 6, 26, '#e5e7eb', '#374151', 1.5, 2); hcirc(0, -26, 7, '#f8fafc', '#374151', 2); ctx.restore(); hcirc(30, 54, 5, '#a16207');   // manivela
  ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 11px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('GACHA', 0, 40);
  hrect(-52, -2, 104, 14, '#b91c1c', '#450a0a', 2.5, 4);   // aro
  ctx.save(); ctx.beginPath(); ctx.arc(0, -40, 50, 0, TAU); ctx.clip();   // cúpula de cristal llena de cápsulas
  ctx.fillStyle = 'rgba(186,230,253,.25)'; ctx.fillRect(-60, -100, 120, 120);
  const R = lmRnd(5); for (let k = 0; k < 22; k++) { const bx = -40 + R() * 80, by = -10 - R() * 70 + (shake ? Math.sin(t * 40 + k) * 3 : 0), col = ['#ef4444', '#3b82f6', '#a855f7', '#facc15', '#22c55e', '#f472b6'][k % 6];
    ctx.save(); ctx.beginPath(); ctx.arc(bx, by, 10, 0, TAU); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(bx - 11, by - 11, 22, 11); ctx.fillStyle = '#f8fafc'; ctx.fillRect(bx - 11, by, 22, 11); ctx.restore(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.2; circle(bx, by, 10); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 3; circle(0, -40, 50); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(-22, -62, 10, 18, -0.6, 0, TAU); ctx.fill();   // brillo
  hcirc(0, -92, 8, '#facc15', '#a16207', 2);
  ctx.restore();
}
function drawCapsule(x, y, r, col, open, rot) {   // cápsula de dos mitades; open (0..1) separa las mitades
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(0, s * open * r * 0.9); ctx.beginPath(); ctx.arc(0, 0, r, s < 0 ? Math.PI : 0, s < 0 ? TAU : Math.PI); ctx.closePath(); ctx.fillStyle = s < 0 ? col : '#f8fafc'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.45 - open * r * 0.9, r * 0.22, r * 0.12, -0.5, 0, TAU); ctx.fill();
  ctx.restore();
}
// ---------- panel con la animación
let gachaAnim = null, gachaRaf = 0;
function buildGachaPanel() {
  const coins = getCoins(), frags = getFrags(), pity = getPity();
  $('gachaInfo').innerHTML = `<b>🪙 ${coins}</b> monedas · <b style="color:#c084fc">💎 ${frags}</b> fragmentos · legendario asegurado en <b style="color:#facc15">${GACHA.pity - pity}</b> tiradas`;
  for (const n of [1, 5, 10]) { const b = $('gacha' + n); b.disabled = coins < GACHA.price[n] || !!(gachaAnim && !gachaAnim.done); b.innerHTML = `Tirar ×${n}<small>${GACHA.price[n]} monedas${n === 5 ? ' · -10 %' : n === 10 ? ' · -20 %' : ''}</small>`; }
  $('gachaRates').innerHTML = RAR_ORDER.slice().reverse().map(k => `<span style="color:${RARITY[k].col}">${RARITY[k].name} ${Math.round(RARITY[k].p * 100)} %</span>`).join(' · ') + ' · ×5: al menos un Raro · ×10: al menos un Épico · repetido = fragmentos';
  startGachaLoop();
}
function buildGachaShop() {   // canjear fragmentos por un personaje concreto
  const frags = getFrags(), locked = CHARS.filter(c => !isUnlocked(c.id)).sort((a, b) => RAR_ORDER.indexOf(charRarity(b.id)) - RAR_ORDER.indexOf(charRarity(a.id)));
  $('gachaShop').innerHTML = locked.length ? locked.map(c => { const R = RARITY[charRarity(c.id)], ok = frags >= R.cost; return `<button class="gtile${ok ? '' : ' no'}" data-id="${c.id}" style="border-color:${R.col}"><canvas width="96" height="96"></canvas><b style="color:${c.color}">${c.name}</b><i style="color:${R.col}">${R.name}</i><span>💎 ${R.cost}</span></button>`; }).join('') : '<div class="subtitle">¡Ya tienes a todos los personajes!</div>';
  $('gachaShop').querySelectorAll('.gtile').forEach(el => { const c = CHARS.find(q => q.id === el.dataset.id); const g = el.querySelector('canvas').getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); withCtx(g, () => drawAvatar(c, 24, 26, 0.5, { t: 1.3, scale: 0.85 }));
    el.addEventListener('click', () => { if (gachaRedeem(c.id)) { buildGachaPanel(); buildGachaShop(); buildMenu(); $('gachaMsg').textContent = `¡${c.name} desbloqueado con fragmentos!`; } }); });
}
function gachaTab(which) { $('gTabPull').classList.toggle('on', which === 'pull'); $('gTabShop').classList.toggle('on', which === 'shop'); $('gachaPullBox').style.display = which === 'pull' ? '' : 'none'; $('gachaShop').style.display = which === 'shop' ? '' : 'none'; if (which === 'shop') buildGachaShop(); }
function doGacha(n) {
  if (gachaAnim && !gachaAnim.done) return;
  const res = gachaPull(n); if (!res) { $('gachaMsg').textContent = 'No tienes monedas suficientes.'; return; }
  $('gachaMsg').textContent = ''; sfx('pickup');
  gachaAnim = { t: 0, res, n, revealed: 0 };
  buildGachaPanel(); buildMenu();
}
function startGachaLoop() { cancelAnimationFrame(gachaRaf); let last = performance.now(); const step = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; drawGachaStage(dt); if ($('gachaPanel').classList.contains('show')) gachaRaf = requestAnimationFrame(step); }; gachaRaf = requestAnimationFrame(step); }
const portraitCache = {};
function charPortrait(id) {   // retrato pequeño ya dibujado (no se vuelve a pintar cada fotograma)
  if (portraitCache[id]) return portraitCache[id];
  const cv = document.createElement('canvas'); cv.width = cv.height = 120; const g = cv.getContext('2d'), c = CHARS.find(q => q.id === id);
  withCtx(g, () => drawAvatar(c, 60, 64, 0.35, { t: 1.3, scale: 2.3 })); return portraitCache[id] = cv;
}
function drawGachaStage(dt) {
  const cv = $('gachaCv'), g = cv.getContext('2d'), W = cv.width, H = cv.height, A = gachaAnim, t = performance.now() / 1000;
  withCtx(g, () => {
    const bg = ctx.createRadialGradient(W / 2, H * 0.4, 20, W / 2, H / 2, W * 0.7); bg.addColorStop(0, '#2a1d4a'); bg.addColorStop(1, '#0b0d18'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    for (let k = 0; k < 40; k++) { ctx.fillStyle = `rgba(255,255,255,${0.2 + 0.2 * Math.sin(t * 2 + k)})`; ctx.fillRect((k * 97) % W, (k * 53) % H, 2, 2); }
    if (!A) { drawGachaMachine(W / 2, H / 2 - 10, 1.6, Math.sin(t) * 0.2, 0, t); ctx.fillStyle = '#e9d5ff'; ctx.font = 'bold 16px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Elige una tirada', W / 2, H - 22); return; }
    if (!A.done) A.t += dt; const n = A.res.length, best = A.res.reduce((m, r) => Math.max(m, RAR_ORDER.indexOf(r.rar)), 0), bestCol = RARITY[RAR_ORDER[best]].glow;
    const T1 = 0.9, T2 = T1 + 0.25 + n * 0.12, T3 = T2 + 0.5;   // manivela → caen las cápsulas → destello → salen los personajes
    if (A.t < T2 + 0.2) {   // la máquina trabaja
      const mx = W * 0.3, my = H / 2 - 10; drawGachaMachine(mx, my, 1.5, A.t < T1 ? A.t / T1 * TAU * 2 : TAU * 2, A.t < T1 ? 3 : 1, t);
      for (let k = 0; k < n; k++) { const tk = T1 + k * 0.12, f = clamp((A.t - tk) / 0.45, 0, 1); if (A.t < tk) continue;   // cada cápsula sale y rueda a su sitio
        const tx = W * 0.52 + (k % 5) * 62, ty = H * 0.38 + Math.floor(k / 5) * 74, sx = mx - 40, sy = my + 95, x = sx + (tx - sx) * f, y = sy + (ty - sy) * f - Math.sin(f * Math.PI) * 60;
        drawCapsule(x, y, 22, RARITY[A.res[k].rar].glow, 0, f * 8); }
    }
    if (A.t >= T2 && A.t < T3) { const f = (A.t - T2) / (T3 - T2); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin(f * Math.PI); const gl = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.6); gl.addColorStop(0, '#ffffff'); gl.addColorStop(0.3, bestCol); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H); ctx.restore(); if (!A.flashed) { A.flashed = true; sfx(best >= 3 ? 'jackpot' : 'level'); } }
    if (A.t >= T3) {   // los personajes van saliendo en lista
      const cols = n === 1 ? 1 : 5, cw = n === 1 ? 200 : Math.min(130, (W - 40) / 5 - 8), ch = n === 1 ? 250 : 150, rows = Math.ceil(n / cols), x0 = W / 2 - (cols * (cw + 8) - 8) / 2, y0 = H / 2 - (rows * (ch + 8) - 8) / 2;
      for (let k = 0; k < n; k++) { const tk = T3 + k * 0.28, f = clamp((A.t - tk) / 0.35, 0, 1); if (f <= 0) continue;
        if (f >= 1 && A.revealed <= k) { A.revealed = k + 1; if (RAR_ORDER.indexOf(A.res[k].rar) >= 2) sfx('ult'); }
        const r = A.res[k], R = RARITY[r.rar], c = CHARS.find(q => q.id === r.id), x = x0 + (k % cols) * (cw + 8), y = y0 + Math.floor(k / cols) * (ch + 8), sc = 0.6 + 0.4 * easeOut(f);
        ctx.save(); ctx.translate(x + cw / 2, y + ch / 2); ctx.scale(sc, sc); ctx.globalAlpha = f;
        if (RAR_ORDER.indexOf(r.rar) >= 2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.rotate(t * 0.8); for (let j = 0; j < 10; j++) { ctx.rotate(TAU / 10); ctx.fillStyle = R.glow + '44'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-10, -ch * 0.75); ctx.lineTo(10, -ch * 0.75); ctx.closePath(); ctx.fill(); } ctx.restore(); }   // rayos para épicos y legendarios
        const cg = ctx.createLinearGradient(0, -ch / 2, 0, ch / 2); cg.addColorStop(0, '#1e1b2e'); cg.addColorStop(1, R.glow + '66'); ctx.fillStyle = cg; rrect(-cw / 2, -ch / 2, cw, ch, 12); ctx.fill(); ctx.strokeStyle = R.col; ctx.lineWidth = 3; ctx.stroke();
        const pr = charPortrait(r.id), ps = Math.min(cw, ch - 50) * 0.95; ctx.drawImage(pr, -ps / 2, -ch / 2 + 4, ps, ps);
        ctx.textAlign = 'center'; ctx.fillStyle = c.color; ctx.font = `bold ${n === 1 ? 18 : 13}px Segoe UI, sans-serif`; ctx.fillText(c.name, 0, ch / 2 - 32);
        ctx.fillStyle = R.col; ctx.font = `bold ${n === 1 ? 14 : 11}px Segoe UI, sans-serif`; ctx.fillText(R.name, 0, ch / 2 - 18);
        ctx.fillStyle = r.isNew ? '#4ade80' : '#c084fc'; ctx.fillText(r.isNew ? '¡NUEVO!' : `+${r.frags} 💎`, 0, ch / 2 - 5);
        ctx.restore(); }
      if (A.t > T3 + n * 0.28 + 0.4 && !A.done) { A.done = true; buildGachaPanel(); }   // terminada: los resultados se quedan a la vista
    }
  });
}
function skipGacha() { if (gachaAnim && !gachaAnim.done) gachaAnim.t = Math.max(gachaAnim.t, 30); }
