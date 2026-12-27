'use strict';
// =============================================================== jefes nuevos, fases de los jefes y bestiario
// ---------- fases: todos los jefes tienen 3 (al 66 % y al 33 % de vida). Al cambiar: escudo un momento, onda que te aparta y refuerzos
const BOSS_PHASE_TXT = ['', '', 'Se enfada: ataca más a menudo', '¡Furia final! Todo va más rápido'];
function bossPhaseOf(e) { return e.hp > e.maxHp * 0.66 ? 1 : e.hp > e.maxHp * 0.33 ? 2 : 3; }
function bossPhaseTick(e, dt) {
  if (e.inv > 0) e.inv -= dt;
  const ph = bossPhaseOf(e);
  if (ph > (e.ph || 1)) {
    e.ph = ph; e.inv = 1.4;
    banner(`${e.name}: ¡FASE ${ph}!`, BOSS_PHASE_TXT[ph]);
    rings.push({ x: e.x, y: e.y, r: 0, max: 420, t: 0, life: 0.7, color: ph === 3 ? '#ef4444' : '#f59e0b' }, { x: e.x, y: e.y, r: 0, max: 300, t: 0, life: 0.5, color: '#ffffff' });
    for (const Q of players) { if (Q.dead) continue; const dx = Q.x - e.x, dy = Q.y - e.y, d = Math.hypot(dx, dy) || 1; if (d < 360) { for (let k = 0; k < 8; k++) { const nx = Q.x + dx / d * 20, ny = Q.y + dy / d * 20; if (obstacleAt(nx, ny)) break; Q.x = nx; Q.y = ny; } } }
    for (let k = 0; k < (ph === 3 ? 5 : 3); k++) { const a = k * TAU / (ph === 3 ? 5 : 3); spawnEnemy(['zombi', 'corredor', 'arana', 'murcielago'][k % 4], { x: e.x + Math.cos(a) * 110, y: e.y + Math.sin(a) * 110 }); }
    game.shake = Math.max(game.shake, 22); game.flash = 0.25; sfx('boom');
  }
  return ph;
}
function drawBossPhaseFx(e, x, y) { if (e._foto) return;   // escudo al cambiar de fase y aura roja en la fase final
  const t = game.t;
  if ((e.ph || 1) === 3) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + 0.12 * Math.sin(t * 9); ctx.fillStyle = '#ef4444'; ctx.beginPath(); for (let k = 0; k < 20; k++) { const a = k * TAU / 20, rr = e.r + (k % 2 ? 10 : 26 + Math.sin(t * 14 + k) * 6); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  if (e.inv > 0) efBurbuja(ctx, x, y, e.r * 1.38 + 16 + Math.sin(t * 6) * 1.5, '#8fd0ff', Math.min(1, e.inv * 2), t * 1.6);   // cúpula mientras cambia de fase
}
// ---------- jefes nuevos
const NEW_BOSSES = [
  { kind: 'dragon', name: 'El Dragón de Lava', r: 56, hp: 1.2, sub: 'Escupe fuego de frente y hace llover meteoritos: ponte a su lado' },
  { kind: 'rey', name: 'El Rey de los Huesos', r: 46, hp: 1, sub: 'Se teletransporta e invoca muertos: pégale justo cuando aparece' },
  { kind: 'gusano', name: 'El Gran Gusano', r: 52, hp: 1.15, sub: 'Viaja bajo tierra y sale debajo de ti: aléjate de la sombra' },
  { kind: 'glaciar', name: 'El Gólem de Hielo', r: 60, hp: 1.3, sub: 'Fragmentos de hielo y terremotos: mantén la distancia' },
];
BOSS_KINDS.push(...NEW_BOSSES);
Object.assign(BOSS_AI, {
  dragon(e, dt, p2) {
    const toP = Math.atan2(P.y - e.y, P.x - e.x), d = Math.hypot(P.x - e.x, P.y - e.y); e.look = toP;
    const want = d > 280 ? 1 : d < 200 ? -1 : 0; e.x += (Math.cos(toP) * want + Math.cos(toP + Math.PI / 2) * 0.6) * 80 * dt; e.y += (Math.sin(toP) * want + Math.sin(toP + Math.PI / 2) * 0.6) * 80 * dt;   // vuela a tu alrededor
    e.shotT -= dt; e.mortT -= dt; e.globT -= dt;
    if (e.shotT <= 0) { e.shotT = p2 ? 2.1 : 2.9; e.breath = 0.9; e.bAng = toP; sfx('fire'); }
    if (e.breath > 0) { e.breath -= dt; e.bT = (e.bT || 0) - dt; if (e.bT <= 0) { e.bT = 0.07; for (let k = -1; k <= 1; k++) enemyShot(e.x + Math.cos(e.bAng) * 50, e.y + Math.sin(e.bAng) * 50, e.bAng + k * 0.18 + rand(-0.08, 0.08), 280, 7 * e.dmgScale, 9, '#fb923c'); } }   // aliento de fuego en cono
    if (p2 && e.mortT <= 0) { e.mortT = 3.6; for (const Q of alivePlayers()) for (let k = 0; k < 4; k++) { const a = Math.random() * TAU, r = k ? rand(60, 170) : 0; hazards.push({ kind: 'mortar', x: clamp(Q.x + Math.cos(a) * r, 30, WORLD.w - 30), y: clamp(Q.y + Math.sin(a) * r, 30, WORLD.h - 30), r: 70, t: 0, life: 1.2 + k * 0.12, dmg: 16 * e.dmgScale }); } sfx('meteor'); }   // lluvia de meteoritos
    if (e.globT <= 0) { e.globT = p2 ? 5 : 7; const n = p2 ? 22 : 16; for (let i = 0; i < n; i++) enemyShot(e.x, e.y, i * TAU / n, 170, 8 * e.dmgScale, 9, '#f97316'); hazards.push({ kind: 'fire', x: e.x, y: e.y, r: 70, t: 0, life: 4, dmg: 7 * e.dmgScale, tick: 0 }); }
  },
  rey(e, dt, p2) {
    const toP = Math.atan2(P.y - e.y, P.x - e.x); e.look = toP;
    e.tpT -= dt; e.shotT -= dt; e.sumT -= dt; e.ringT -= dt;
    if (e.appear > 0) e.appear -= dt;
    if (e.tpT <= 0) { e.tpT = p2 ? 3.6 : 5; rings.push({ x: e.x, y: e.y, r: 0, max: 120, t: 0, life: 0.4, color: '#a78bfa' }); const a = Math.random() * TAU; e.x = clamp(P.x + Math.cos(a) * 270, 80, WORLD.w - 80); e.y = clamp(P.y + Math.sin(a) * 270, 80, WORLD.h - 80); if (game.arena) keepInArena(e, game.arena); e.appear = 1.2; rings.push({ x: e.x, y: e.y, r: 0, max: 140, t: 0, life: 0.5, color: '#c4b5fd' }); sfx('magic'); }   // se teletransporta
    if (e.shotT <= 0) { e.shotT = p2 ? 1.2 : 1.7; for (let k = -2; k <= 2; k++) enemyShot(e.x, e.y, toP + k * 0.2, 210, 8 * e.dmgScale, 8, '#c4b5fd'); sfx('bossShot'); }   // abanico de calaveras
    if (e.sumT <= 0) { e.sumT = p2 ? 6 : 8.5; for (let i = 0; i < (p2 ? 5 : 3); i++) { const a = i * TAU / (p2 ? 5 : 3); spawnEnemy(i % 2 ? 'arana' : 'zombi', { x: e.x + Math.cos(a) * 100, y: e.y + Math.sin(a) * 100 }); } }   // levanta muertos
    if (p2 && e.ringT <= 0) { e.ringT = 4.5; const gap = Math.random() * TAU; for (let i = 0; i < 28; i++) { const a = i * TAU / 28; if (Math.abs(angDiff(a, gap)) < 0.45) continue; enemyShot(e.x, e.y, a, 130, 9 * e.dmgScale, 10, '#e9d5ff'); } }   // anillo de huesos con un hueco
  },
  gusano(e, dt, p2) {
    e.stT -= dt; e.look = Math.atan2(P.y - e.y, P.x - e.x);
    if (!e.wst) { e.wst = 'under'; e.stT = 2; }
    if (e.wst === 'under') {   // bajo tierra: va a por ti sin que puedas darle
      e.ghostly = true; const toP = e.look; e.x += Math.cos(toP) * 230 * dt; e.y += Math.sin(toP) * 230 * dt;
      if (Math.random() < 0.5) particles.push({ x: e.x + rand(-20, 20), y: e.y + rand(-20, 20), vx: rand(-40, 40), vy: rand(-60, -10), t: 0, life: 0.5, color: '#92400e', size: 5 });
      if (e.stT <= 0) { e.wst = 'warn'; e.stT = 0.9; e.tx = P.x; e.ty = P.y; hazards.push({ kind: 'shadow', x: P.x, y: P.y, r: 150, t: 0, life: 0.9 }); sfx('meteor'); }
    } else if (e.wst === 'warn') { e.x += (e.tx - e.x) * Math.min(1, dt * 8); e.y += (e.ty - e.y) * Math.min(1, dt * 8);
      if (e.stT <= 0) { e.wst = 'up'; e.stT = p2 ? 2.2 : 3; e.ghostly = false; e.x = e.tx; e.y = e.ty; hurtPlayers(Q => d2(Q.x, Q.y, e.x, e.y) < (150 + Q.r) ** 2, 28 * e.dmgScale); const n = p2 ? 20 : 14; for (let i = 0; i < n; i++) enemyShot(e.x, e.y, i * TAU / n, 190, 8 * e.dmgScale, 9, '#d97706'); burst(e.x, e.y, '#92400e', 40, 360, 6); game.shake = Math.max(game.shake, 18); sfx('punch');
        if (p2) hazards.push({ kind: 'acid', x: e.x, y: e.y, r: 80, t: 0, life: 6, dmg: 6, tick: 0 }); } }
    else {   // fuera: escupe y vuelve a meterse
      e.shotT -= dt; if (e.shotT <= 0) { e.shotT = 0.8; hazards.push({ kind: 'glob', x: clamp(P.x + rand(-60, 60), 30, WORLD.w - 30), y: clamp(P.y + rand(-60, 60), 30, WORLD.h - 30), r: 60, t: 0, life: 1, dmg: 12 * e.dmgScale }); sfx('spit'); }
      if (e.stT <= 0) { e.wst = 'under'; e.stT = p2 ? 1.4 : 2.2; burst(e.x, e.y, '#92400e', 20, 200, 4); }
    }
  },
  glaciar(e, dt, p2) {
    const toP = Math.atan2(P.y - e.y, P.x - e.x); e.look = toP;
    e.x += Math.cos(toP) * 38 * dt; e.y += Math.sin(toP) * 38 * dt;
    e.shotT -= dt; e.jumpT -= dt; e.mortT -= dt;
    if (e.shotT <= 0) { e.shotT = p2 ? 1.5 : 2.1; const n = p2 ? 9 : 7; for (let k = 0; k < n; k++) enemyShot(e.x, e.y, toP + (k - (n - 1) / 2) * 0.15, 230, 8 * e.dmgScale, 9, '#7dd3fc'); sfx('frost'); }   // abanico de fragmentos de hielo
    if (e.jumpT <= 0) { e.jumpT = p2 ? 4.2 : 6; hazards.push({ kind: 'quake', x: e.x, y: e.y, r: 0, max: 460, t: 0, life: 1, dmg: 14 * e.dmgScale, hitP: [] }); for (const Q of alivePlayers()) if (d2(Q.x, Q.y, e.x, e.y) < 460 * 460) Q.wet = Math.max(Q.wet || 0, 0.5); game.shake = Math.max(game.shake, 16); sfx('punch'); }   // pisotón que congela el suelo
    if (p2 && e.mortT <= 0) { e.mortT = 3.4; for (const Q of alivePlayers()) for (let k = 0; k < 5; k++) { const a = k * TAU / 5, r = 110; hazards.push({ kind: 'mortar', x: clamp(Q.x + Math.cos(a) * r, 30, WORLD.w - 30), y: clamp(Q.y + Math.sin(a) * r, 30, WORLD.h - 30), r: 60, t: 0, life: 1.1, hielo: 1, dmg: 14 * e.dmgScale }); } }   // estacas de hielo alrededor
  },
});
// ---------- aspecto de los jefes nuevos
const NEW_BOSS_DRAW = {
  dragon(e, x, y) { const t = game.t, r = e.r, a = e.look || 0, fl = e.flash > 0, flap = Math.sin(t * 7);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    for (const s of [-1, 1]) { ctx.fillStyle = fl ? '#fff' : '#7f1d1d'; ctx.strokeStyle = '#2a0a05'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-r * 0.2, s * r * 0.4); ctx.lineTo(-r * 0.9, s * r * (1.9 + flap * 0.3)); ctx.lineTo(-r * 0.2, s * r * (1.5 + flap * 0.25)); ctx.lineTo(r * 0.3, s * r * (1.9 + flap * 0.3)); ctx.lineTo(r * 0.35, s * r * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 1.5; for (const k of [-0.5, 0, 0.3]) { ctx.beginPath(); ctx.moveTo(0, s * r * 0.45); ctx.lineTo(r * k, s * r * (1.7 + flap * 0.27)); ctx.stroke(); } }   // alas
    ctx.strokeStyle = fl ? '#fff' : '#b91c1c'; ctx.lineWidth = r * 0.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.5, 0); ctx.quadraticCurveTo(-r * 1.5, Math.sin(t * 3) * r * 0.5, -r * 2.1, Math.sin(t * 3 + 1) * r * 0.3); ctx.stroke();   // cola
    hell(0, 0, r * 0.85, r * 0.62, 0, fl ? '#fff' : '#dc2626', '#450a0a', 3); for (let k = 0; k < 5; k++) hpoly([[-r * 0.6 + k * r * 0.28, -r * 0.08], [-r * 0.5 + k * r * 0.28, -r * 0.32], [-r * 0.4 + k * r * 0.28, -r * 0.08]], '#fbbf24');   // cuerpo y crestas
    hell(r * 0.95, 0, r * 0.5, r * 0.38, 0, fl ? '#fff' : '#ef4444', '#450a0a', 3); for (const s of [-1, 1]) { hpoly([[r * 0.75, s * r * 0.25], [r * 0.45, s * r * 0.6], [r * 0.9, s * r * 0.32]], '#fde68a', '#78350f', 1.5); hcirc(r * 1.1, s * r * 0.15, r * 0.07, '#fde047'); }   // cabeza, cuernos y ojos
    if (e.breath > 0) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(r * 1.5, 0, 2, r * 1.5, 0, r); g.addColorStop(0, '#fef08a'); g.addColorStop(1, 'rgba(249,115,22,0)'); ctx.fillStyle = g; circle(r * 1.5, 0, r); ctx.fill(); }
    ctx.restore(); },
  rey(e, x, y) { const t = game.t, r = e.r, fl = e.flash > 0, ap = e.appear > 0 ? e.appear / 1.2 : 0;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 6; k++) { const a = t * 1.5 + k * TAU / 6, d = r * 1.35; const g = ctx.createRadialGradient(x + Math.cos(a) * d, y + Math.sin(a) * d, 0, x + Math.cos(a) * d, y + Math.sin(a) * d, 14); g.addColorStop(0, '#e9d5ff'); g.addColorStop(0.4, '#a855f7'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; circle(x + Math.cos(a) * d, y + Math.sin(a) * d, 14); ctx.fill(); } ctx.restore();   // llamas que orbitan
    if (ap > 0) { ctx.save(); ctx.globalAlpha = ap; ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = 4; efCirc(ctx, x, y, r * (1.6 - ap * 0.4)); ctx.restore(); }
    ctx.beginPath(); for (let k = 0; k < 14; k++) { const a = k * TAU / 14, rr = r * (k % 2 ? 0.95 : 1.12) + Math.sin(t * 4 + k) * 2; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = fl ? '#fff' : '#3b0764'; ctx.fill(); ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 2.5; ctx.stroke();   // capa
    hcirc(x, y - r * 0.05, r * 0.55, fl ? '#fff' : '#f1f5f9', '#64748b', 2.5); for (const s of [-1, 1]) hell(x + s * r * 0.2, y - r * 0.1, r * 0.13, r * 0.16, 0, '#0b0d10'); for (const s of [-1, 1]) hcirc(x + s * r * 0.2, y - r * 0.1, r * 0.05, '#c084fc');   // calavera
    hpoly([[x - r * 0.08, y + r * 0.12], [x, y + r * 0.02], [x + r * 0.08, y + r * 0.12]], '#0b0d10'); ctx.strokeStyle = '#0b0d10'; ctx.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * r * 0.08, y + r * 0.22); ctx.lineTo(x + k * r * 0.08, y + r * 0.34); ctx.stroke(); }
    hpoly([[x - r * 0.45, y - r * 0.45], [x - r * 0.35, y - r * 0.85], [x - r * 0.15, y - r * 0.6], [x, y - r * 0.95], [x + r * 0.15, y - r * 0.6], [x + r * 0.35, y - r * 0.85], [x + r * 0.45, y - r * 0.45]], '#eab308', '#713f12', 2); hcirc(x, y - r * 0.62, r * 0.07, '#a855f7'); },
  gusano(e, x, y) { const t = game.t, r = e.r, fl = e.flash > 0;
    if (e.wst === 'under' || e.wst === 'warn') { for (let k = 0; k < 9; k++) { const a = k * TAU / 9 + t, rr = r * 0.6 + Math.sin(t * 9 + k) * 4; hcirc(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7, r * 0.35, k % 2 ? '#78350f' : '#92400e'); } hcirc(x, y, r * 0.5, '#a16207'); return; }   // montículo de tierra
    for (let k = 5; k >= 1; k--) { const a = (e.look || 0) + Math.PI, sx = x + Math.cos(a) * r * 0.8 * k + Math.sin(t * 4 + k) * 6, sy = y + Math.sin(a) * r * 0.8 * k; hcirc(sx, sy, r * (1 - k * 0.1), fl ? '#fff' : (k % 2 ? '#c2843f' : '#a86a2c'), '#4a2a10', 2.5); ctx.strokeStyle = 'rgba(74,42,16,.5)'; ctx.lineWidth = 2; efCirc(ctx, sx, sy, r * (0.75 - k * 0.08)); }   // anillos del cuerpo
    hcirc(x, y, r, fl ? '#fff' : '#d4964a', '#4a2a10', 3); hcirc(x, y, r * 0.68, '#3b0d0d'); ctx.fillStyle = '#fef3c7'; for (let ring = 0; ring < 2; ring++) for (let k = 0; k < 14; k++) { const a = k * TAU / 14 + ring * 0.2 + t * (ring ? -0.5 : 0.5), r0 = r * (0.68 - ring * 0.22); ctx.beginPath(); ctx.moveTo(x + Math.cos(a - 0.12) * r0, y + Math.sin(a - 0.12) * r0); ctx.lineTo(x + Math.cos(a) * (r0 - r * 0.18), y + Math.sin(a) * (r0 - r * 0.18)); ctx.lineTo(x + Math.cos(a + 0.12) * r0, y + Math.sin(a + 0.12) * r0); ctx.closePath(); ctx.fill(); }   // boca redonda llena de dientes
    hcirc(x, y, r * 0.18, '#0b0d10'); },
  glaciar(e, x, y) { const t = game.t, r = e.r, a = e.look || 0, fl = e.flash > 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    for (const s of [-1, 1]) { hpoly([[r * 0.2, s * r * 0.7], [r * 0.9, s * r * 1.15], [r * 1.25, s * r * 0.85], [r * 0.6, s * r * 0.45]], fl ? '#fff' : '#7dd3fc', '#0c4a6e', 2.5); hpoly([[r * 1.0, s * r * 1.05], [r * 1.45, s * r * 1.0], [r * 1.25, s * r * 0.8]], '#e0f2fe', '#0c4a6e', 1.5); }   // brazos de hielo
    ctx.beginPath(); for (let k = 0; k < 8; k++) { const aa = k * TAU / 8 + 0.4, rr = r * (k % 2 ? 0.85 : 1.05); ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } ctx.closePath(); ctx.fillStyle = fl ? '#fff' : '#bae6fd'; ctx.fill(); ctx.strokeStyle = '#0c4a6e'; ctx.lineWidth = 3; ctx.stroke();   // cuerpo de cristal
    for (let k = 0; k < 6; k++) { const aa = k * TAU / 6; hpoly([[Math.cos(aa) * r * 0.85, Math.sin(aa) * r * 0.85], [Math.cos(aa + 0.15) * r * 1.35, Math.sin(aa + 0.15) * r * 1.35], [Math.cos(aa + 0.3) * r * 0.85, Math.sin(aa + 0.3) * r * 0.85]], '#e0f2fe', '#38bdf8', 1.5); }   // pinchos
    ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 0.6); g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, `rgba(34,211,238,${0.7 + 0.3 * Math.sin(t * 4)})`); g.addColorStop(1, 'rgba(34,211,238,0)'); ctx.fillStyle = g; circle(0, 0, r * 0.6); ctx.fill();   // núcleo
    ctx.globalCompositeOperation = 'source-over'; for (const s of [-1, 1]) hcirc(r * 0.45, s * r * 0.22, r * 0.1, '#0369a1');
    ctx.restore(); },
};
// ---------- bestiario: lo que has eliminado, con una breve descripción y su debilidad
const BESTIARY = {
  zombi: ['Lento y torpe, pero siempre viene en grupo.', 'Cualquier ataque en área.'],
  corredor: ['Muy rápido y frágil: intenta rodearte.', 'Ralentizar y daño continuo.'],
  tanque: ['Mucha vida y golpes fuertes, pero es lento.', 'Mantener la distancia y no dejar de disparar.'],
  escupidor: ['Te escupe ácido desde lejos.', 'Acercarse rápido: de cerca casi no dispara.'],
  murcielago: ['Vuela muy deprisa en zigzag.', 'Ataques que persiguen o en área.'],
  babosa: ['Al morir se parte en babositas.', 'Explosiones que pillen a todos los trozos.'],
  babosita: ['El trozo pequeño de una babosa.', 'Cualquier golpe la mata.'],
  kamikaze: ['Corre hacia ti y explota.', 'Matarlo de lejos: su explosión daña a los enemigos de al lado.'],
  golem: ['Enorme y muy resistente.', 'Mucho daño concentrado y golpes críticos.'],
  fantasma: ['A ratos se vuelve intangible y le atraviesan los golpes.', 'Atacarlo cuando es sólido.'],
  chaman: ['Cura a los enemigos que tiene cerca.', 'Ir a por él el primero.'],
  arquero: ['Dispara flechas desde lejos.', 'Esquivar de lado y acercarse.'],
  arana: ['Se agacha y se lanza hacia ti de golpe.', 'Apartarse cuando se agacha.'],
  blindado: ['Levanta un escudo y no recibe daño mientras lo tiene.', 'Atacar cuando baja el escudo.'],
  saltador: ['Salta y aplasta donde estés.', 'Salir del círculo antes de que caiga.'],
  nigromante: ['Invoca esqueletos sin parar mientras vive.', 'Matarlo pronto para cortar la invocación.'],
  mortero: ['Lanza bombas justo donde estás.', 'No quedarse quieto.'],
  tambor: ['Acelera a los enemigos de alrededor con su ritmo.', 'Matarlo el primero.'],
  'jefe:guardian': ['Lanza anillos de disparos y llama refuerzos.', 'Moverse entre los huecos de los anillos.'],
  'jefe:bestia': ['Marca una línea roja y embiste.', 'Apartarse de la marca y golpearla cuando se para.'],
  'jefe:ojo': ['Barre la arena con un láser enorme.', 'Ir siempre por detrás del láser.'],
  'jefe:reina': ['Llama a su enjambre y escupe charcos de ácido.', 'Ataques en área para el enjambre.'],
  'jefe:coloso': ['Salta sobre ti y hace temblar el suelo.', 'Salir de su sombra y atacar al aterrizar.'],
  'jefe:torre': ['No se mueve: espirales de disparos y bombardeos.', 'Moverse con la espiral, nunca contra ella.'],
  'jefe:dragon': ['Escupe fuego en cono y hace llover meteoritos.', 'Ponerse a su lado: el fuego sale de frente.'],
  'jefe:rey': ['Se teletransporta, dispara calaveras e invoca muertos.', 'Mucho daño de golpe justo cuando aparece.'],
  'jefe:gusano': ['Viaja bajo tierra y sale debajo de ti.', 'Alejarse de la sombra y atacar mientras está fuera.'],
  'jefe:glaciar': ['Lanza fragmentos de hielo y congela el suelo con sus pisotones.', 'Fuego y mantener la distancia.'],
};
const BEST_OLA = { zombi: 1, corredor: 2, murcielago: 2, escupidor: 2, babosa: 3, arana: 3, tanque: 3, saltador: 3, kamikaze: 4, arquero: 4, blindado: 4, mortero: 5, tambor: 5, fantasma: 6, chaman: 6, golem: 7, nigromante: 7 };   // desde qué oleada sale cada uno (los pesos están en spawnEnemy, 10-enemigos.js)
function bestiaryPista(k) {   // dónde encontrar a quien aún no has derrotado
  if (k === 'babosita') return 'Sale de lo que queda de otra criatura.'; if (k.startsWith('jefe:')) { const i = BOSS_KINDS.findIndex(q => q.kind === k.slice(5)); return `Te espera en la oleada\u00a0${(i + 1) * 5}.`; }
  return BEST_OLA[k] === 1 ? 'Está en todas las partidas, desde el principio.' : `Ronda desde la oleada\u00a0${BEST_OLA[k]}.`;
}
function bestiaryGet() { try { return JSON.parse(store('asedio_bestia') || '{}') || {}; } catch (e) { return {}; } }
function bestiaryAdd(e) {
  if (game.lobby || e.dummy || e.minion || e.ally) return;
  const k = e.type === 'jefe' ? 'jefe:' + (e.kind || 'guardian') : e.type; if (!BESTIARY[k]) return;
  const B = bestiaryGet(); B[k] = (B[k] || 0) + 1; store('asedio_bestia', JSON.stringify(B));
  if (B[k] === 1) { const cv = document.createElement('canvas'); bestiaryIcon(k, cv); achToasts.push({ best: bestiaryName(k), t: 3.2, cv }); }
}
function bestiaryName(k) { if (k.startsWith('jefe:')) { const b = BOSS_KINDS.find(q => q.kind === k.slice(5)); return b ? b.name : 'Jefe'; } return (ETYPES[k] && ETYPES[k].name) || k; }
function bestiaDibuja(k, q, mira) {   // el enemigo o el jefe en un cuadro de 72×72, sin fondo
  const boss = k.startsWith('jefe:');
  try { withCtx(q, () => { const type = boss ? 'jefe' : k, T = ETYPES[type], e = { type, t: T, x: 36, y: 36, r: boss ? 31 / ({ dragon: 2.15, gusano: 2.75, rey: 1.75, guardian: 1.75, ojo: 1.85, coloso: 1.62, torre: 1.45, bestia: 1.75, reina: 1.9 }[k.slice(5)] || 1.65) : ({ tanque: 17, golem: 17, babosa: 17, babosita: 15, murcielago: 14.5 }[type] || clamp(T.r * 1.1, 17.5, 19.5)), hp: 1, maxHp: 1, wob: 0, seed: 1, look: mira === undefined ? 0.4 : mira, kind: boss ? k.slice(5) : undefined, ph: 1, st: 'walk', wst: 'up', shotT: 1, spin: 0, _foto: true };
    if (boss) drawBoss(e, 36 + ({ coloso: -2, reina: 4, gusano: 15 }[e.kind] || 0), 36 + ({ coloso: -1, gusano: 8 }[e.kind] || 0), T.color); else drawEnemyRaw(e, 0, 0); }); } catch (err) { q.fillStyle = '#64748b'; q.beginPath(); q.arc(36, 36, 20, 0, TAU); q.fill(); }
}
function bestiaryIcon(k, cv, oculto) {   // retrato del enemigo o del jefe en su lienzo (nada de toDataURL: con las hojas modeladas falla si el juego se abre desde un archivo); sin descubrir, solo la silueta
  const N = cv.width = cv.height = 176, g = cv.getContext('2d'), m = document.createElement('canvas'); m.width = m.height = N; const q = m.getContext('2d'), boss = k.startsWith('jefe:'); q.scale(N / 72, N / 72);
  bestiaDibuja(k, q);
  const col = boss ? '#e0a020' : '#5f86a8', G = g.createRadialGradient(N / 2, N * 0.42, 4, N / 2, N / 2, N * 0.7); G.addColorStop(0, oculto ? '#3a4358' : shade(col, -0.05)); G.addColorStop(1, '#0a0d16'); g.fillStyle = G; g.fillRect(0, 0, N, N); if (!oculto) g.drawImage(cdSoft('0,0,6'), N * 0.14, N * 0.24, N * 0.76, N * 0.72);
  if (oculto) { q.globalCompositeOperation = 'source-in'; q.fillStyle = '#05070d'; q.fillRect(0, 0, 72, 72); } g.drawImage(m, 0, 0);
  const f = boss ? [BO_3D[k.slice(5)] && 'jefe-' + k.slice(5), 'jefe-piezas'] : ['mob-' + k], falta = f.some(n => n && ARTS[n] && !ARTS[n].ok && !ARTS[n].bad); if (falta && (cv._rep = (cv._rep || 0) + 1) < 40) setTimeout(() => bestiaryIcon(k, cv, oculto), 150);   // la hoja del modelo aún se está cargando: se repinta al llegar
}
function buildBestiary() {
  const B = bestiaryGet(), keys = Object.keys(BESTIARY), seen = keys.filter(k => B[k]).length;
  $('achSub').textContent = `${seen} de ${keys.length} enemigos y jefes descubiertos`;
  $('achList').innerHTML = keys.map((k, i) => { const head = i === 0 ? '<h3 class="perkhead bh">Enemigos</h3>' : k === 'jefe:guardian' ? '<h3 class="perkhead bh" style="color:#ffc95a">Jefes</h3>' : '', got = B[k], boss = k.startsWith('jefe:'), [desc, weak] = BESTIARY[k];
    return head + `<div class="ach best${got ? ' ok' : ''}${boss ? ' jefe' : ''}"><canvas data-b="${k}"></canvas><div><b>${got ? bestiaryName(k) : boss ? 'Jefe sin descubrir' : 'Sin descubrir'}</b><span>${got ? desc : bestiaryPista(k)}</span>${got ? `<span class="weak">Debilidad: ${weak}</span><i>Eliminados: ${got}</i>` : ''}</div></div>`; }).join('');
  for (const c of $('achList').querySelectorAll('canvas')) bestiaryIcon(c.dataset.b, c, !B[c.dataset.b]);
}
function achTab(which) {
  $('tabAch').classList.toggle('on', which === 'ach'); $('tabBest').classList.toggle('on', which === 'best'); $('achList').classList.toggle('bestgrid', which === 'best');
  $('achTit').textContent = which === 'best' ? 'Bestiario' : 'Vitrina de logros'; if (which === 'best') buildBestiary(); else buildAchPanel(); $('achList').scrollTop = 0; conMas($('achList'));
}
// ---------- monumentos: medio transparentes si estás detrás (las torres, la copa del árbol...)
const LM_FADE = { castle: [-220, 220, -520, -140], fort: [-245, 245, -690, -130], fire: [-185, 185, -380, -120], marceline: [-130, 130, -330, -120] };
function landmarkAlpha(w) {
  const F = LM_FADE[w.lm]; let target = 1;
  if (F) { const cx = w.x + w.w / 2, B = w.y + w.h; for (const Q of players) if (!Q.dead && Q.x > cx + F[0] && Q.x < cx + F[1] && Q.y > B + F[2] && Q.y < B + F[3]) { target = 0.4; break; } }
  w.fa = (w.fa === undefined ? 1 : w.fa) + (target - (w.fa === undefined ? 1 : w.fa)) * 0.18;
  return w.fa;
}
