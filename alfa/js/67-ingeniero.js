'use strict';
// =============================================================== Ingeniero (estilo TF2): escopeta, edificios, llave inglesa y minitorretas
// Los edificios salen primero como plano azul holográfico y se despliegan con rebote y chispas; la torreta escupe
// fogonazo y casquillos, el dispensador echa rayos verdes de curación a los aliados, el teletransportador tiene su
// columna de chispas. Solo visual: sale de las zonas 'eng' (z.t, z.cd, z.lvl), que llegan también a los invitados.

const EN_ORANGE = '251,191,36', EN_BLUE = '125,211,252', EN_HEAL = '134,239,172', EN_BP = 0.35;   // EN_BP: lo que dura el plano
function enIsEng(z) { return z.type === 'eng' && !z.robot && !z.artifact; }
function enPop(z) { return z.t < EN_BP ? 0 : rkBack(Math.min(1, (z.t - EN_BP) / 0.3)); }

// ---------------------------------------------------------------- plano holográfico antes de desplegarse
function drawEnBlueprint(z, x, y, cx, cy) {
  const g = ctx, f = z.t / EN_BP, sc = z.mini ? 0.7 : 1, R = (z.kind === 'disp' ? 22 : z.kind === 'tele' ? 26 : 22) * sc;
  // caja de herramientas que se abre en el suelo: papel azul de plano con cuadrícula, doblado por las esquinas, que se despliega
  const ab = rkBack(Math.min(1, f * 2.2)), W = R * 1.55 * ab, H = R * 1.2, pl = [[x - W, y - H * 0.94], [x + W * 0.98, y - H], [x + W, y + H * 0.95], [x - W * 0.97, y + H]]; g.save(); g.globalAlpha = 0.28; g.fillStyle = '#000'; g.beginPath(); pl.forEach(q => g.lineTo(q[0] + 3, q[1] + 4)); g.fill();
  g.globalAlpha = 0.95; const pg = g.createLinearGradient(x - W, y - H, x + W, y + H); pg.addColorStop(0, '#2f6fb5'); pg.addColorStop(0.49, '#245a9b'); pg.addColorStop(0.51, '#1d4d88'); pg.addColorStop(1, '#2a64a8'); g.fillStyle = pg; g.beginPath(); pl.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); g.fill();
  g.strokeStyle = '#dcebff'; g.lineWidth = 0.6; g.globalAlpha = 0.28; g.beginPath(); for (let k = -4; k <= 4; k++) { g.moveTo(x + k * W / 4.6, y - H * 0.93); g.lineTo(x + k * W / 4.6, y + H * 0.93); if (Math.abs(k) < 4) { g.moveTo(x - W * 0.95, y + k * H / 3.7); g.lineTo(x + W * 0.95, y + k * H / 3.7); } } g.stroke();
  g.globalAlpha = 0.9; g.lineWidth = 1.2; g.strokeRect(x - W * 0.93, y - H * 0.9, W * 1.86, H * 1.8);
  g.globalAlpha = 0.95; g.strokeStyle = '#eef6ff'; g.lineWidth = 1.5; g.setLineDash([4, 3]);
  if (z.kind === 'disp') g.strokeRect(x - 16, y - 20, 32, 40); else if (z.kind === 'tele') { efCirc(g, x, y, 24); if (z.x2 !== undefined) { efCirc(g, z.x2 - cx, z.y2 - cy, 24); } }
  else { efCirc(g, x, y, 11 * sc); g.strokeRect(x - 8 * sc, y - 8 * sc, 30 * sc, 16 * sc); for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 20 * sc, y + Math.sin(a) * 20 * sc); g.stroke(); } }
  g.setLineDash([]);
  g.restore();
}

// ---------------------------------------------------------------- efectos encima de los edificios
function drawIngenieroAir(cx, cy) {
  const g = ctx;
  for (const z of zones) {
    if (!enIsEng(z)) continue;
    const x = z.x - cx, y = z.y - cy;
    if (z.t >= EN_BP && !z._en) { z._en = 1; rkSparks(z.x, z.y, 8, 240, EN_ORANGE); for (let k = 0; k < 7; k++) kjDust(z.x + Math.cos(k * 0.9) * 14, z.y + Math.sin(k * 0.9) * 12, rand(9, 14), rand(0.45, 0.7), Math.cos(k * 0.9) * 90, Math.sin(k * 0.9) * 80); rfx({ k: 'enclank', x: z.x, y: z.y - 26, life: 0.5 }); if (z.kind === 'tele') rkSparks(z.x2, z.y2, 6, 200, EN_ORANGE); }
    if (z.t < EN_BP) continue;
    if (z.kind === 'sentry') {
      if (z._lv !== undefined && z.lvl > z._lv) { rkSparks(z.x, z.y, 12, 260, EN_ORANGE); rkRing(z.x, z.y, 8, 60, 0.4, 4, EN_ORANGE, 0); rfx({ k: 'enlvl', x: z.x, y: z.y - 30, n: z.lvl, life: 0.9 }); }
      z._lv = z.lvl;
      if (z._cd !== undefined && z.cd > z._cd + 0.05) {   // acaba de disparar: fogonazo y casquillo
        const a = z.ang || 0, mx = z.x + Math.cos(a) * 26 * (z.mini ? 0.7 : 1), my = z.y + Math.sin(a) * 26 * (z.mini ? 0.7 : 1);
        rfx({ k: 'enflash', x: mx, y: my, a, life: 0.06, s: z.mini ? 0.7 : 1 }); if (Math.random() < 0.6) rfx({ k: 'enshell', x: z.x, y: z.y, z: 8, vz: rand(80, 140), g: 600, vx: Math.cos(a + Math.PI / 2) * rand(60, 120), vy: Math.sin(a + Math.PI / 2) * rand(60, 120), drag: 0.3, life: 0.6, rot: Math.random() * TAU, vr: rand(-20, 20) });
      }
      z._cd = z.cd;
    } else if (z.kind === 'disp') {   // rayos verdes del dispensador hacia los aliados de dentro
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (const Q of players) { if (Q.dead || d2(Q.x, Q.y, z.x, z.y) > z.r * z.r) continue; const tx = Q.x - cx, ty = Q.y - cy;
        for (const [w, a] of [[8, 0.18], [3, 0.5], [1.2, 0.95]]) { g.strokeStyle = w < 2 ? '#f0fdf4' : `rgb(${EN_HEAL})`; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.moveTo(x, y - 14); g.quadraticCurveTo((x + tx) / 2, (y + ty) / 2 - 30, tx, ty); g.stroke(); }
        const q = (game.t * 1.5) % 1, px = (1 - q) * (1 - q) * x + 2 * (1 - q) * q * (x + tx) / 2 + q * q * tx, py = (1 - q) * (1 - q) * (y - 14) + 2 * (1 - q) * q * ((y + ty) / 2 - 30) + q * q * ty; g.globalAlpha = 0.9; g.drawImage(rkGlowSpr(EN_HEAL), px - 7, py - 7, 14, 14); }
      g.globalAlpha = 0.35 + 0.15 * Math.sin(game.t * 6); g.drawImage(rkGlowSpr(EN_HEAL), x - 20, y - 26, 40, 40); g.restore();
    } else if (z.kind === 'tele') {   // columna de chispas giratoria en las dos plataformas
      for (const [px, py, s] of [[x, y, 1], [z.x2 - cx, z.y2 - cy, -1]]) { g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 6; i++) { const u = (game.t * 0.9 + i / 6) % 1, a = s * game.t * 5 + i * TAU / 6; g.globalAlpha = 0.8 * (1 - u); g.fillStyle = `rgb(${EN_ORANGE})`; g.beginPath(); g.arc(px + Math.cos(a) * 14, py + Math.sin(a) * 6 - u * 40, 2, 0, TAU); g.fill(); }
        g.globalAlpha = 0.2; g.drawImage(rkGlowSpr(EN_ORANGE), px - 26, py - 50, 52, 60); g.restore(); }
    }
  }
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 101 || o.k.charCodeAt(1) !== 110) continue;   // solo las 'en…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'enflash') { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(o.a); g.scale(o.s, o.s); g.fillStyle = '#fef9c3'; g.beginPath(); g.moveTo(0, -5); g.lineTo(18, 0); g.lineTo(0, 5); g.closePath(); g.fill(); g.globalAlpha = 0.7; g.drawImage(rkGlowSpr(EN_ORANGE), -12, -12, 24, 24); g.restore(); }
    else if (o.k === 'enshell') { g.save(); g.globalAlpha = Math.min(1, (1 - f) * 3); g.translate(x, y - o.z); g.rotate(o.rot); g.fillStyle = '#d97706'; g.fillRect(-2.5, -1, 5, 2); g.restore(); }
    else if (o.k === 'enclank' || o.k === 'enlvl') { const sc = f < 0.2 ? rkBack(f / 0.2) : 1, al = f > 0.6 ? 1 - (f - 0.6) / 0.4 : 1, txt = o.k === 'enlvl' ? '¡Nv ' + o.n + '!' : '¡CLANK!'; g.save(); g.translate(x, y - f * 12); g.scale(sc, sc); g.rotate(-0.1); g.globalAlpha = al; g.font = '900 13px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#451a03'; g.strokeText(txt, 0, 0); g.fillStyle = '#fde68a'; g.fillText(txt, 0, 0); g.restore(); }
    else if (o.k === 'enwrench') {   // llave inglesa que golpea el edificio
      const sw = f < 0.4 ? -1.2 + (f / 0.4) * 2 : 0.8, al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1; g.save(); g.globalAlpha = al; g.translate(x + 14, y - 22); g.rotate(sw); g.fillStyle = '#9ca3af'; g.strokeStyle = '#374151'; g.lineWidth = 1.5; g.beginPath(); g.rect(-2, 0, 4, 18); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 6, 0.5, TAU - 0.5); g.lineTo(0, 0); g.closePath(); g.fill(); g.stroke(); g.restore();
      if (f > 0.4 && !o.hit) { o.hit = 1; rkSparks(o.x, o.y - 6, 7, 220, EN_ORANGE); rkRing(o.x, o.y, 6, 44, 0.3, 3, EN_HEAL, 0); }
    }
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- escopeta, llave (C) y minitorretas (ulti)
function enMuzzle() { const a = P.angle, x = P.x + Math.cos(a) * 26, y = P.y + Math.sin(a) * 26; rfx({ k: 'enflash', x, y, a, life: 0.07, s: 1.4 }); rkGlow(x, y, 26, 0.1, EN_ORANGE); rfx({ k: 'enshell', x: P.x, y: P.y, z: 10, vz: 120, g: 600, vx: Math.cos(a + Math.PI / 2) * 90, vy: Math.sin(a + Math.PI / 2) * 90, drag: 0.3, life: 0.7, rot: 0, vr: 18 }); }
function enRepairFx() { for (const z of zones) if (z.o === P && enIsEng(z)) { rfx({ k: 'enwrench', x: z.x, y: z.y, life: 0.6 }); rfx({ k: 'enclank', x: z.x, y: z.y - 30, life: 0.5 }); } }
function enUltFx() { rkGlow(P.x, P.y, 160, 0.3, EN_ORANGE); rkRing(P.x, P.y, 10, 130, 0.45, 5, EN_ORANGE, 0); rkSparks(P.x, P.y, 14, 300, EN_ORANGE); game.shake = Math.max(game.shake, 6); }
