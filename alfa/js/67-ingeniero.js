'use strict';
// =============================================================== Ingeniero (estilo TF2): escopeta, edificios, llave inglesa y minitorretas
// Los edificios salen primero como plano azul holográfico y se despliegan con rebote y chispas; la torreta escupe
// fogonazo y casquillos, el dispensador echa rayos verdes de curación a los aliados, el teletransportador tiene su
// columna de chispas. Solo visual: sale de las zonas 'eng' (z.t, z.cd, z.lvl), que llegan también a los invitados.

const EN_ORANGE = '251,191,36', EN_BLUE = '125,211,252', EN_HEAL = '134,239,172', EN_BP = 0.35, EN_MINI = 1.08, EN_TOR = 1.25;   // EN_BP: lo que dura el plano
function enIsEng(z) { return z.type === 'eng' && !z.robot && !z.artifact; }
let enGr = null; function enRueda() {   // rueda dentada de latón, con bisel, agujeros y remaches; se dibuja una vez
  if (enGr) return enGr; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.translate(N / 2, N / 2);
  const diente = (R, h) => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, w = TAU / 16; for (const [u, d] of [[-0.3, 0], [-0.17, h], [0.17, h], [0.3, 0]]) g.lineTo(Math.cos(a + u * w) * (R + d), Math.sin(a + u * w) * (R + d)); } g.closePath(); };
  const agujero = r => { g.moveTo(r, 0); g.arc(0, 0, r, 0, TAU, true); }, G = (a, b, d) => { const q = g.createLinearGradient(-90, -100, 90, 100); q.addColorStop(0, a); q.addColorStop(0.5, b); q.addColorStop(1, d); return q; };
  g.fillStyle = '#4a2206'; diente(106, 18); agujero(66); g.fill('evenodd'); g.fillStyle = G('#fff0b0', '#e9a326', '#9a5208'); diente(102, 17); agujero(70); g.fill('evenodd');
  g.fillStyle = G('#c9821a', '#e8b03a', '#ffdf86'); g.beginPath(); g.arc(0, 0, 97, 0, TAU); agujero(76); g.fill('evenodd'); g.strokeStyle = 'rgba(70,30,4,.6)'; g.lineWidth = 2; for (const r of [97, 76]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2, x = Math.cos(a) * 86.5, y = Math.sin(a) * 86.5; g.fillStyle = '#5a2a06'; g.beginPath(); g.arc(x + 1, y + 1.4, 5.4, 0, TAU); g.fill(); g.fillStyle = '#ffeebb'; g.beginPath(); g.arc(x, y, 4.2, 0, TAU); g.fill(); g.fillStyle = '#c07a18'; g.beginPath(); g.arc(x + 0.9, y + 1, 3.1, 0, TAU); g.fill(); }
  return enGr = c;
}
function enEngrane(g, x, y, R, a, al) { const s = R * 256 / 246; g.save(); g.globalAlpha = al * 0.3; g.drawImage(cdSoft('0,0,0'), x - s * 1.05 + 4, y - s + 8, s * 2.1, s * 2.1); g.globalAlpha = al; g.translate(x, y); g.rotate(a); g.drawImage(enRueda(), -s, -s, s * 2, s * 2); g.restore(); }
function enPop(z) { return z.t < EN_BP ? 0 : rkBack(Math.min(1, (z.t - EN_BP) / 0.3)); }

// ---------------------------------------------------------------- plano holográfico antes de desplegarse
function drawEnBlueprint(z, x, y, cx, cy) {
  const g = ctx, f = z.t / EN_BP, sc = z.mini ? EN_MINI : z.kind === 'sentry' ? EN_TOR : 1, R = (z.kind === 'disp' ? 22 : z.kind === 'tele' ? 26 : 22) * sc;
  // caja de herramientas que se abre en el suelo: papel azul de plano con cuadrícula, doblado por las esquinas, que se despliega
  const ab = rkBack(Math.min(1, f * 2.2)), W = R * 1.55 * ab, H = R * 1.2, pl = [[x - W, y - H * 0.94], [x + W * 0.98, y - H], [x + W, y + H * 0.95], [x - W * 0.97, y + H]]; g.save(); g.globalAlpha = 0.28; g.fillStyle = '#000'; g.beginPath(); pl.forEach(q => g.lineTo(q[0] + 3, q[1] + 4)); g.fill();
  g.globalAlpha = 0.95; const pg = g.createLinearGradient(x - W, y - H, x + W, y + H); pg.addColorStop(0, 'rgba(70,160,235,.82)'); pg.addColorStop(0.49, 'rgba(44,120,200,.74)'); pg.addColorStop(0.51, 'rgba(34,100,180,.74)'); pg.addColorStop(1, 'rgba(60,140,220,.82)'); g.fillStyle = pg; g.beginPath(); pl.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); g.fill();
  g.strokeStyle = '#dcebff'; g.lineWidth = 0.6; g.globalAlpha = 0.28; g.beginPath(); for (let k = -4; k <= 4; k++) { g.moveTo(x + k * W / 4.6, y - H * 0.93); g.lineTo(x + k * W / 4.6, y + H * 0.93); if (Math.abs(k) < 4) { g.moveTo(x - W * 0.95, y + k * H / 3.7); g.lineTo(x + W * 0.95, y + k * H / 3.7); } } g.stroke();
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {   // las puntas del papel se enroscan
    const X = x + sx * W, Y = y + sy * H * 0.96, q = 9 * ab; g.globalAlpha = 1; g.fillStyle = 'rgba(8,30,66,.5)'; g.beginPath(); g.moveTo(X - sx * q * 1.5, Y); g.lineTo(X, Y - sy * q * 1.5); g.lineTo(X - sx * q * 1.3, Y - sy * q * 1.3); g.fill(); g.fillStyle = '#e6f2ff'; g.beginPath(); g.moveTo(X - sx * q * 1.3, Y); g.lineTo(X, Y - sy * q * 1.3); g.quadraticCurveTo(X - sx * q * 0.5, Y - sy * q * 0.5, X - sx * q * 1.05, Y - sy * q * 1.05); g.closePath(); g.fill();
  }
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
        const a = z.ang || 0, mx = z.x + Math.cos(a) * 30 * (z.mini ? EN_MINI : EN_TOR), my = z.y + Math.sin(a) * 30 * (z.mini ? EN_MINI : EN_TOR);
        rfx({ k: 'enflash', x: mx, y: my, a, life: 0.06, s: z.mini ? 1 : 1.2 }); if (Math.random() < 0.6) rfx({ k: 'enshell', x: z.x, y: z.y, z: 8, vz: rand(80, 140), g: 600, vx: Math.cos(a + Math.PI / 2) * rand(60, 120), vy: Math.sin(a + Math.PI / 2) * rand(60, 120), drag: 0.3, life: 0.6, rot: Math.random() * TAU, vr: rand(-20, 20) });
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
    else if (o.k === 'enwrench') {   // la llave inglesa cae sobre el edificio, da el golpe y una rueda dentada aprieta un cuarto de vuelta
      const h = f < 0.34 ? (f / 0.34) ** 2 : 1, sw = -2.1 + 1.75 * h + (f > 0.34 ? 0.12 * Math.sin((f - 0.34) * 40) * (1 - f) : 0), al = Math.min(1, f * 8) * (f > 0.72 ? 1 - (f - 0.72) / 0.28 : 1), q = Math.max(0, (f - 0.3) / 0.7);
      if (q > 0) enEngrane(g, x, y, 34 * rkBack(Math.min(1, q * 3)), Math.PI / 2 * easeOut(Math.min(1, q * 1.4)), al * 0.85);
      g.save(); g.globalAlpha = al; g.translate(x + 34, y + 20); g.rotate(sw - 0.75); hArma('llave', 24, 0, 66); g.restore();
      if (f > 0.34 && !o.hit) { o.hit = 1; rkSparks(o.x, o.y - 6, 12, 280, EN_ORANGE); rkRing(o.x, o.y, 6, 54, 0.32, 3, EN_HEAL, 0); }
    } else if (o.k === 'enllave') {   // la C: engranajes que giran encajados a tu alrededor y la llave grande que da la vuelta apretándolos
      const n = 4, paso = Math.min(n, f * 1.35 * n), k = Math.floor(paso), u = easeOut(Math.min(1, (paso - k) * 1.7)), gi = (k + u) * TAU / 16, pop = rkBack(Math.min(1, f * 5)), al = f > 0.78 ? 1 - (f - 0.78) / 0.22 : 1, Q = o.q && !o.q.dead ? o.q : o, X = Q.x - cx, Y = Q.y - cy, R = 58 * pop;
      for (let i = 0; i < 3; i++) { const a = o.a + Math.PI / 3 + i * TAU / 3, d = R * 1.41 * pop; enEngrane(g, X + Math.cos(a) * d, Y + Math.sin(a) * d, R * 0.5, -gi * 2 + a, al); }
      enEngrane(g, X, Y, R, gi, al); const w = o.a - 1.3 + TAU * 1.02 * Math.min(1, (k + u) / n);
      if (OPT.fx !== 'bajo' && f < 0.76) efTajo(g, X, Y, 88, w, 1.1, 1, 0.3, '#ffd873', 0.55 * al);
      g.save(); g.globalAlpha = al; g.translate(X, Y); g.rotate(w); hArma('llave', 66, 0, 84); g.restore();
      if (k > (o.n || 0)) { o.n = k; rkSparks(Q.x + Math.cos(w) * 92, Q.y + Math.sin(w) * 92, 7, 220, EN_ORANGE); }
    }
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- escopeta, llave (C) y minitorretas (ulti)
function enMuzzle() { const a = P.angle, x = P.x + Math.cos(a) * 26, y = P.y + Math.sin(a) * 26; rfx({ k: 'enflash', x, y, a, life: 0.07, s: 1.4 }); rkGlow(x, y, 26, 0.1, EN_ORANGE); rfx({ k: 'enshell', x: P.x, y: P.y, z: 10, vz: 120, g: 600, vx: Math.cos(a + Math.PI / 2) * 90, vy: Math.sin(a + Math.PI / 2) * 90, drag: 0.3, life: 0.7, rot: 0, vr: 18 }); }
function enRepairFx() { rfx({ k: 'enllave', x: P.x, y: P.y, q: P, a: P.angle || 0, life: 0.85 }); for (const z of zones) if (z.o === P && enIsEng(z)) { rfx({ k: 'enwrench', x: z.x, y: z.y, life: 0.6 }); rfx({ k: 'enclank', x: z.x, y: z.y - 30, life: 0.5 }); } }
function enUltFx() { rkGlow(P.x, P.y, 160, 0.3, EN_ORANGE); rkRing(P.x, P.y, 10, 130, 0.45, 5, EN_ORANGE, 0); rkSparks(P.x, P.y, 14, 300, EN_ORANGE); game.shake = Math.max(game.shake, 6); }
