'use strict';
// =============================================================== dibujo del modo versus (reglas en versus.js)
//   splash()  presentación a pantalla completa: una franja inclinada por jugador, que se abre para enseñar la caída de las cápsulas
//   hud()     barras de vida de juego de lucha, con el daño que se vacía detrás, las rondas ganadas y el reloj
//   suelo()   el aro bajo cada rival y el cuerpo del que ha caído · aire() aturdido, congelado, quemado · encima() rótulos y tarjeta final
const VersusVista = (() => {
  const { sin, cos, PI, max, min, hypot, atan2, floor, ceil, round, abs } = Math, TA_ = PI * 2, sat = v => max(0, min(1, v)), sal = v => 1 - (1 - sat(v)) ** 3, S = v => { v = sat(v); return v * v * (3 - 2 * v); }, mez = (a, b, f) => a + (b - a) * f;
  const bota = v => { v = sat(v); const c = 1.9; return 1 + (c + 1) * (v - 1) ** 3 + c * (v - 1) ** 2; }, F = 'Segoe UI, system-ui, sans-serif', V = () => game.vs, orden = () => [me, ...players.filter(q => q !== me)], nom = Q => Q === me ? 'Tú' : playerName(Q);
  const col = Q => hudClaro_(Q.c.color); function hudClaro_(c) { const n = rgbDe(c), l = (n[0] * .3 + n[1] * .59 + n[2] * .11) / 255; return l < .34 ? `rgb(${n.map(v => round(v + (255 - v) * .42)).join(',')})` : c; }
  const memo = new Map(); function rgbDe(c) { let r = memo.get(c); if (!r) { const g = document.createElement('canvas').getContext('2d'); g.fillStyle = c; const h = g.fillStyle; r = /^#/.test(h) ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : (h.match(/\d+/g) || [150, 150, 150]).slice(0, 3).map(Number); memo.set(c, r); } return r; }
  const osc = (c, k) => `rgb(${rgbDe(c).map(v => round(v * k)).join(',')})`;
  function letra(s, x, y, px, o = {}) {   // rótulo de juego de lucha: cursiva gruesa, borde oscuro, relleno con brillo
    ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, -.14, 1, 0, 0); if (o.k) ctx.scale(o.k, o.k); ctx.globalAlpha *= o.al ?? 1; ctx.font = `900 ${px}px ${F}`; ctx.textAlign = o.al2 || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    if (o.w) { const m = ctx.measureText(s).width; if (m > o.w) ctx.scale(o.w / m, o.w / m); }
    ctx.lineWidth = px * .2; ctx.strokeStyle = o.b || '#0b0d18'; ctx.strokeText(s, 0, px * .05); const g = ctx.createLinearGradient(0, -px * .45, 0, px * .45); const c = o.c || ['#ffffff', '#ffe08a', '#ff9d1f']; g.addColorStop(0, c[0]); g.addColorStop(.52, c[1]); g.addColorStop(.54, c[2]); g.addColorStop(1, c[1]); ctx.fillStyle = g; ctx.fillText(s, 0, 0); ctx.restore();
  }
  const LARGO = new Set(['kaiju', 'mechakaiju']);   // vistos de frente son mucho más largos que anchos
  const figura = (Q, x, y, R, a, t) => { if (LARGO.has(Q.c.id)) { y -= R * .55; R *= .62; } drawAvatar(Q.c, x, y, a, { t, scale: R / Q.c.r / max(.8, min(1.7, Estilo.esc(Q.c) || 1)), noShadow: true, frontal: true, pl: undefined }); };
  // ---------------------------------------------------------------- presentación
  let gr = null; const trama = () => gr || (gr = rkSpr('vstrama', 256, g => { g.fillStyle = '#fff'; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const r = 1.2 + 4.6 * (j / 15); g.beginPath(); g.arc(i * 16 + (j % 2) * 8, j * 16 + 8, r, 0, TA_); g.fill(); } }));
  function splash() {
    const v = V(), t = v.t, L = orden(), n = L.length, W = VW, H = VH, ab = S((t - 2.75) / .6), inc = min(120, W * .1), ch = min(1, H / 520, W / 760);
    ctx.save(); if (ab <= 0) { ctx.fillStyle = '#07080f'; ctx.fillRect(0, 0, W, H); }
    L.forEach((Q, i) => {
      const f = sal((t - .08 - i * .12) / .42), lado = i % 2 ? 1 : -1, w = W / n, x0 = w * i, x1 = w * (i + 1), dy = lado * ((1 - f) * (H + 60) + ab * (H + 80)), k0 = i ? inc / 2 : -inc, k1 = i < n - 1 ? inc / 2 : -inc; if (f <= 0) return; const c = Q.c.color;
      ctx.save(); ctx.translate(0, dy); ctx.beginPath(); ctx.moveTo(x0 + (i ? k0 : -5), 0); ctx.lineTo(x1 + (i < n - 1 ? k1 : 5), 0); ctx.lineTo(x1 - (i < n - 1 ? k1 : -5), H); ctx.lineTo(x0 - (i ? k0 : 5), H); ctx.closePath(); ctx.clip();
      const xc = (x0 + x1) / 2, yc = H * .44, g = ctx.createRadialGradient(xc, yc, 20, xc, yc, max(w, H) * .8); g.addColorStop(0, osc(c, .95)); g.addColorStop(.5, osc(c, .42)); g.addColorStop(1, osc(c, .13)); ctx.fillStyle = g; ctx.fillRect(x0 - inc, 0, w + inc * 2, H);
      ctx.globalAlpha = .1; ctx.drawImage(trama(), x0 - inc, H * .35, w + inc * 2, H * .65); ctx.globalAlpha = 1;   // trama de cómic y haces que corren hacia el rival
      ctx.fillStyle = 'rgba(255,255,255,.07)'; for (let k = 0; k < 9; k++) { const y = (srnd(k, 7 + i) * H + t * 30 * (k % 3 + 1)) % H, u = ((t * (.5 + srnd(k, 9)) + srnd(k, 8)) % 1), l = w * (.3 + .4 * srnd(k, 11)), xx = lado < 0 ? x0 - l + (w + l) * u : x1 - (w + l) * u; ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx + l, y - 3); ctx.lineTo(xx + l, y + 3); ctx.closePath(); ctx.fill(); }
      const R = min(H * .19, w * .27), e = sal((t - .3 - i * .12) / .5), x = xc + lado * -1 * (1 - e) * w * .5 * (i % 2 ? -1 : 1), y = yc + sin(t * 2.2 + i) * 4;
      ctx.save(); ctx.globalAlpha = .55 * e; ctx.drawImage(cdSoft('0,0,0'), x - R * 1.6, y - R * 1.1 + R * .5, R * 3.2, R * 2.6); ctx.restore(); ctx.save(); ctx.globalAlpha = e; figura(Q, x, y, R, PI / 2, t); ctx.restore();
      const z = bota((t - .62 - i * .12) / .36); if (z > 0) { letra(Q.c.name.toUpperCase(), xc, H * .44 + R + 52 * ch, 46 * ch, { k: z, w: w - inc * .9 - 20 }); ctx.save(); ctx.globalAlpha = sat(z); ctx.fillStyle = 'rgba(7,8,16,.72)'; const s = nom(Q).toUpperCase() + (Q.bot ? ' · ' + (Versus.DIF[v.bot - 1] || Versus.DIF[1]).n.toUpperCase() : ''); ctx.font = `800 ${round(15 * max(.8, ch))}px ${F}`; const m = ctx.measureText(s).width + 26; rrect(xc - m / 2, H * .44 + R + 84 * ch, m, 26, 8); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, xc, H * .44 + R + 84 * ch + 14); ctx.restore(); }
      ctx.restore();
    });
    if (t > .5 && ab < 1) for (let i = 1; i < n; i++) {   // el filo de luz entre franjas
      const x = W / n * i, a = sat((t - .5) / .2) * (1 - ab), fl = sat(1 - (t - .5) / .5); ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; for (const [w, al] of [[34 + 90 * fl, .16], [14 + 30 * fl, .4], [5, 1]]) { ctx.globalAlpha = a * al; ctx.fillStyle = w < 6 ? '#fffbe8' : '#ffc85a'; ctx.beginPath(); ctx.moveTo(x + inc / 2 - w / 2, 0); ctx.lineTo(x + inc / 2 + w / 2, 0); ctx.lineTo(x - inc / 2 + w / 2, H); ctx.lineTo(x - inc / 2 - w / 2, H); ctx.fill(); } ctx.restore();
    }
    const q = sat((t - .95) / .22); if (q > 0 && ab < 1) { const k = mez(3.4, 1, q * q) * (1 + .03 * sin(t * 5)) * (1 + ab * 1.2); for (let i = 1; i < n; i++) letra('VS', W / n * i, H * .44, min(150, H * .26, W * .16) * (n > 2 ? .6 : 1), { k, al: q * (1 - ab), c: ['#ffffff', '#ffd23f', '#f2541b'] }); }
    if (t > 1.17 && t < 1.42) { ctx.globalAlpha = .75 * (1 - (t - 1.17) / .25); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    const b = S((t - 1.35) / .35) * (1 - ab); if (b > 0) { ctx.globalAlpha = b; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const s = `${BIOMES[curBiome].name}  ·  Al mejor de tres`; ctx.font = `800 17px ${F}`; const m = ctx.measureText(s).width + 44; ctx.fillStyle = 'rgba(6,8,16,.82)'; rrect(W / 2 - m / 2, H - 56, m, 34, 10); ctx.fill(); ctx.fillStyle = '#ffe6a8'; ctx.fillText(s, W / 2, H - 38); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  // ---------------------------------------------------------------- marcador
  const lenta = new Map();   // la vida que se vacía detrás
  function barraVida(Q, x, y, w, h, dcha) {   // la vida que queda está pegada al reloj, como en los juegos de lucha
    const mh = Q.mechOn && Q.mechMax > 0, f = Q.dead ? 0 : sat((mh ? Q.mechHp : Q.hp) / (mh ? Q.mechMax : Q.maxHp)); let l = lenta.get(Q); const now = performance.now() / 1000; if (!l) lenta.set(Q, l = { v: f, t: now, u: f, c: now }); const dt = min(.05, now - l.t); l.t = now; if (f < l.u - .001) l.c = now; if (f > l.v) l.v = f; else if (now - l.c > .45) l.v = max(f, l.v - dt * .55); l.u = f;
    const s = 12, forma = (a, b) => { const p = dcha ? x + w * a : x + w * (1 - b), q = dcha ? x + w * b : x + w * (1 - a); ctx.beginPath(); ctx.moveTo(p + (dcha ? 0 : s), y); ctx.lineTo(q + (dcha ? 0 : s), y); ctx.lineTo(q + (dcha ? s : 0), y + h); ctx.lineTo(p + (dcha ? s : 0), y + h); ctx.closePath(); }, poca = f < .28;
    ctx.save(); ctx.lineJoin = 'round'; forma(0, 1); ctx.lineWidth = 6; ctx.strokeStyle = '#05070d'; ctx.stroke(); ctx.fillStyle = '#2a1016'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,236,190,.75)'; ctx.stroke(); forma(0, 1); ctx.clip();
    if (l.v > f) { ctx.fillStyle = '#ff5b3a'; forma(0, l.v); ctx.fill(); } if (f > 0) { const g = ctx.createLinearGradient(0, y, 0, y + h); poca ? (g.addColorStop(0, '#ffb3a0'), g.addColorStop(.45, '#f0432f'), g.addColorStop(1, '#a3170f')) : mh ? (g.addColorStop(0, '#fff'), g.addColorStop(.45, '#ff8ac6'), g.addColorStop(1, '#c23a86')) : (g.addColorStop(0, '#fff6b8'), g.addColorStop(.45, '#ffc928'), g.addColorStop(1, '#e88a10')); ctx.fillStyle = g; forma(0, f); ctx.fill(); if (poca) { ctx.globalAlpha = .3 + .3 * sin(now * 9); ctx.fillStyle = '#fff'; ctx.fill(); ctx.globalAlpha = 1; } }
    if (Q.extraHp > 0) { ctx.fillStyle = 'rgba(163,255,120,.9)'; const k = sat(Q.extraHp / Q.maxHp); ctx.fillRect(dcha ? x : x + w * (1 - k), y, w * k + s, 5); } ctx.restore();
  }
  function lado(Q, x, y, w, h, dcha, chica) {
    const v = V(), c = col(Q), R = chica ? 0 : h + 13, fx = dcha ? x + w + R * .55 + 8 : x - R * .55 + 4; barraVida(Q, x, y, w, h, dcha);
    ctx.save(); const uy = y + h + 5, uh = chica ? 4 : 6, uw = w * .62, ux = dcha ? x + 12 : x + w - uw; ctx.fillStyle = '#05070d'; ctx.fillRect(ux - 1.5, uy - 1.5, uw + 3, uh + 3); ctx.fillStyle = Q.ult >= 1 ? (sin(performance.now() / 90) > 0 ? '#fff' : c) : c; const k = uw * sat(Q.ult); ctx.fillRect(dcha ? ux : ux + uw - k, uy, k, uh);   // la ulti
    for (let i = 0; i < 2; i++) { const px = dcha ? x + uw + 28 + i * 17 : x + w - uw - 16 - i * 17, py = uy + 5, si = (v['w' + Q.idx] || 0) > i; ctx.beginPath(); ctx.moveTo(px, py - 6.5); ctx.lineTo(px + 6.5, py); ctx.lineTo(px, py + 6.5); ctx.lineTo(px - 6.5, py); ctx.closePath(); ctx.fillStyle = si ? '#ffd23f' : 'rgba(5,7,13,.85)'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = si ? '#fff4c2' : 'rgba(255,236,190,.6)'; ctx.stroke(); }
    ctx.textBaseline = 'middle'; ctx.textAlign = dcha ? 'left' : 'right'; ctx.font = `800 ${chica ? 12 : 14}px ${F}`; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(4,6,12,.9)'; ctx.fillStyle = '#fff'; const s = `${nom(Q)} · ${Q.c.name}`, tx = dcha ? x + 14 : x + w - 2, ty = uy + uh + (chica ? 9 : 12), mx = w * .98; ctx.strokeText(s, tx, ty, mx); ctx.fillText(s, tx, ty, mx);
    if (R) { ctx.beginPath(); ctx.arc(fx, y + h / 2 + 5, R, 0, TA_); ctx.fillStyle = osc(Q.c.color, .3); ctx.fill(); ctx.save(); ctx.clip(); if (Q.dead) ctx.filter = 'grayscale(1) brightness(.6)'; figura(Q, fx, y + h / 2 + 7, R * .62, PI / 2, game.t); ctx.restore(); ctx.lineWidth = 5; ctx.strokeStyle = '#05070d'; ctx.beginPath(); ctx.arc(fx, y + h / 2 + 5, R, 0, TA_); ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = c; ctx.stroke(); }
    ctx.restore();
  }
  function hud() {
    const v = V(), ent = v.f === 2 ? sal(1 - (v.fin - v.t - 1.2) / .6) : 1; if (ent <= 0) return; const L = orden(), pe = VW < 900 || VH < 480, h = pe ? 15 : 22, y = (pe ? 12 : 20) - (1 - ent) * 110, m = pe ? 30 : 46, w = min(420, VW / 2 - m - (pe ? 72 : 92)), n = L.length;
    ctx.save(); lado(L[0], VW / 2 - m - w - 12, y, w, h, false); if (n < 3) { if (L[1]) lado(L[1], VW / 2 + m, y, w, h, true); } else L.slice(1).forEach((Q, i) => lado(Q, VW / 2 + m, y + i * (pe ? 36 : 42), w, pe ? 10 : 13, true, true));
    const s = max(0, ceil(v.tl)), ap = v.f === 3 && s <= 10, k = ap ? 1 + .16 * (1 - (v.tl % 1)) ** 2 : 1; ctx.beginPath(); ctx.arc(VW / 2, y + h / 2 + 6, m - 9, 0, TA_); ctx.fillStyle = 'rgba(6,8,16,.92)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = v.ms ? '#ff5b3a' : '#ffd98a'; ctx.stroke(); letra(String(s), VW / 2 + 1, y + h / 2 + 7, pe ? 22 : 32, { k, c: v.ms ? ['#fff', '#ff9a84', '#f0432f'] : ['#fff', '#fff1c4', '#ffd23f'] });
    if (v.ms && v.f === 3) { ctx.font = `800 13px ${F}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(4,6,12,.9)'; ctx.fillStyle = '#ffb4a2'; const q = 'Muerte súbita · sin curas'; ctx.strokeText(q, VW / 2, y + h + m + 6); ctx.fillText(q, VW / 2, y + h + m + 6); }
    if (v.f === 3) flecha(); ctx.restore();
  }
  function flecha() {   // dónde está el rival cuando no se ve
    for (const Q of players) { if (Q === me || Q.dead || Q.stealth > 0 || Q.burrow || Q.submerged) continue; const x = Q.x - cam.x, y = Q.y - cam.y; if (x > 10 && y > 10 && x < VW - 10 && y < VH - 10) continue; const a = atan2(y - VH / 2, x - VW / 2), k = min((VW / 2 - 54) / max(.001, abs(cos(a))), (VH / 2 - 84) / max(.001, abs(sin(a)))), X = VW / 2 + cos(a) * k, Y = VH / 2 + sin(a) * k + 20; ctx.save(); ctx.translate(X, Y); ctx.beginPath(); ctx.arc(0, 0, 21, 0, TA_); ctx.fillStyle = osc(Q.c.color, .3); ctx.fill(); ctx.save(); ctx.clip(); figura(Q, 0, 1, 13, PI / 2, game.t); ctx.restore(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#ff5b4a'; ctx.stroke(); ctx.rotate(a); ctx.fillStyle = '#ff5b4a'; ctx.strokeStyle = '#1a0608'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(37, 0); ctx.lineTo(24, -10); ctx.lineTo(28, 0); ctx.lineTo(24, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }
  // ---------------------------------------------------------------- en el mapa
  const aroR = () => rkSpr('vsaro', 160, g => { g.translate(80, 80); const L = [[56, 17, 'rgba(255,70,60,.16)'], [56, 9, 'rgba(255,82,70,.4)'], [56, 3.4, '#ff7a6a']]; for (const [r, w, c] of L) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TA_); g.stroke(); } g.fillStyle = '#ff7a6a'; for (let i = 0; i < 4; i++) { g.rotate(PI / 2); g.beginPath(); g.moveTo(66, -8); g.lineTo(77, 0); g.lineTo(66, 8); g.closePath(); g.fill(); } });
  function suelo(cx, cy) {
    const v = V(); if (!v) return; const t = game.t;
    if (v.f > 1) for (const Q of players) if (Q !== me && !Q.dead && !(Q.stealth > 0) && !Q.burrow && !Q.submerged && !Q.tunnel && !(Q.cae > 0)) { const k = (Q.r + 13) / 56 * 80, x = Q.x - cx, y = Q.y - cy + 3; ctx.save(); ctx.translate(x, y); ctx.rotate(t * .7); ctx.globalAlpha = .85; ctx.drawImage(aroR(), -k, -k, k * 2, k * 2); ctx.restore(); }
    if (v.ki >= 0) { const Q = players.find(q => q.idx === v.ki); if (Q && Q.dead) cuerpo(Q, v, cx, cy); }
  }
  function cuerpo(Q, v, cx, cy) {   // sale despedido girando, cae y se queda tendido
    const u = v.f === 4 ? sat(v.t * (v.t < .85 ? .5 : .5) / 1.05) : v.f === 5 ? 1 : sat((game.t - (Q._vsCa ?? (Q._vsCa = game.t))) / .7), d = sal(u) * 105, h = sin(PI * min(1, u * 1.15)) * 34 * (u < .87 ? 1 : 0), x = v.kx + cos(v.ka) * d - cx, y = v.ky + sin(v.ka) * d - cy, a = v.ka + PI + sal(u) * 7.6;
    ctx.save(); ctx.globalAlpha = .5; ctx.drawImage(cdSoft('0,0,0'), x - Q.c.r * 1.8, y - Q.c.r * 1.3 + 6, Q.c.r * 3.6, Q.c.r * 2.8); ctx.globalAlpha = 1; if (u >= 1) ctx.filter = 'grayscale(.75) brightness(.62)'; drawAvatar(Q.c, x, y - h, a, { t: 0, noShadow: true, scale: 1.1, moving: false }); ctx.restore();
  }
  const estre = () => rkSpr('vsestre', 32, g => { g.translate(16, 16); g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, r = i % 2 ? 5.5 : 13; g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = '#6b3a05'; g.stroke(); g.fillStyle = '#ffd84a'; g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(-2, -4, 3.4, 0, TA_); g.fill(); });
  const cubo = () => rkSpr('vscubo', 128, g => { g.translate(64, 64); g.beginPath(); [[-40, -34], [-12, -50], [28, -44], [48, -14], [42, 30], [12, 50], [-30, 44], [-50, 8]].forEach(p => g.lineTo(...p)); g.closePath(); const q = g.createLinearGradient(-40, -50, 40, 50); q.addColorStop(0, 'rgba(240,252,255,.8)'); q.addColorStop(.45, 'rgba(140,210,250,.42)'); q.addColorStop(1, 'rgba(60,130,210,.6)'); g.fillStyle = q; g.fill(); g.lineWidth = 3; g.strokeStyle = '#dff6ff'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-32, -26); g.lineTo(-10, -40); g.lineTo(-20, 4); g.lineTo(-38, 10); g.closePath(); g.fill(); });
  function aire(cx, cy) {
    if (!V()) return; const t = game.t; for (const Q of players) { if (Q.dead || (Q !== me && Q.stealth > 0)) continue; const x = Q.x - cx, y = Q.y - cy;
      if (Q.vsSt > 0) { ctx.save(); if (Q.vsFr) { const k = Q.r * 2.1 * bota(1 - sat((Q.vsSt - .68) / .12) * .5); ctx.drawImage(cubo(), x - k, y - k, k * 2, k * 2); } else for (let i = 0; i < 3; i++) { const a = t * 5 + i * TA_ / 3, s = 9 + 3 * sin(a); ctx.drawImage(estre(), x + cos(a) * (Q.r + 4) - s, y - Q.r - 12 + sin(a) * 7 - s, s * 2, s * 2); } ctx.restore(); }
      else if (Q.vsSl > 0) { ctx.save(); ctx.globalAlpha = .45 * sat(Q.vsSl * 3); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(cdSoft('90,170,255'), x - Q.r * 1.8, y - Q.r * 1.8, Q.r * 3.6, Q.r * 3.6); ctx.restore(); }
      if (Q.vsDo && Math.random() < .35 && particles.length < 500) particles.push({ x: Q.x + rand(-12, 12), y: Q.y + rand(-12, 12), vx: rand(-15, 15), vy: rand(-70, -25), t: 0, life: .45, color: Q.vsDo, size: rand(3, 6) }); }
  }
  // ---------------------------------------------------------------- rótulos
  function franja(y, h, al, c) { ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = 'rgba(5,6,13,.8)'; ctx.beginPath(); ctx.moveTo(-10, y - h / 2 + 14); ctx.lineTo(VW + 10, y - h / 2 - 14); ctx.lineTo(VW + 10, y + h / 2 - 14); ctx.lineTo(-10, y + h / 2 + 14); ctx.fill(); ctx.fillStyle = c; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-10, y + s * h / 2 + 14); ctx.lineTo(VW + 10, y + s * h / 2 - 14); ctx.lineTo(VW + 10, y + s * h / 2 - 10); ctx.lineTo(-10, y + s * h / 2 + 19); ctx.fill(); } ctx.restore(); }
  function encima() {
    const v = V(); if (!v) return; if (v.f === 1) { splash(); return; } const Y = VH * (v.f === 4 ? .25 : .4), px = min(110, VH * .17, VW * .12); ctx.save();
    if (v.f === 2) {
      const q = v.fin - v.t; if (v.r > 1 && v.t < .5) cortina(1 - S(v.t / .5)); const e = 2.1 - q; if (e > 0) { const k = mez(2.6, 1, sal(e / .22)), out = S((e - 1.5) / .3); franja(Y, px * 1.5, sal(e / .2) * (1 - out), '#ffd23f'); const ult = players.some(p => (v['w' + p.idx] || 0) === 1) && v.r > 2; letra(ult ? 'RONDA FINAL' : 'RONDA ' + v.r, VW / 2 + out * VW * .5, Y, px, { k, al: sat(e / .12) * (1 - out), w: VW * .8 }); }
    } else if (v.f === 3 && v.t < .95) { const k = mez(.4, 1.15, bota(v.t / .25)) + max(0, v.t - .55) * 1.6; letra('¡PELEA!', VW / 2, Y, px * 1.2, { k, al: 1 - S((v.t - .55) / .35), c: ['#fff', '#ffb03a', '#f0432f'], w: VW * .7 }); }
    else if (v.f === 3 && v.ms) { const e = Versus.RONDA - 70 - v.tl; if (e < 1.8) { const o = S((e - 1.3) / .4); franja(Y, px, sal(e / .2) * (1 - o), '#ff5b3a'); letra('MUERTE SÚBITA', VW / 2, Y, px * .68, { k: mez(2, 1, sal(e / .22)), al: 1 - o, c: ['#fff', '#ff9a84', '#f0432f'], w: VW * .8 }); } }
    else if (v.f === 4) {
      const G = players.find(p => p.idx === v.g), e = v.t; if (e < .16) { ctx.globalAlpha = .8 * (1 - e / .16); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
      const o = S((e - 1.7) / .25); if (o < 1) letra(v.g < 0 ? 'EMPATE' : v.tl <= 0 ? 'TIEMPO' : 'K.O.', VW / 2, Y, px * 1.75, { k: mez(3, 1, sal(e / .2)) * (1 + .04 * e), al: 1 - o, c: ['#fff', '#ff8a4a', '#d91e1e'], w: VW * .8 });
      if (e > 1.85) { const u = e - 1.85, s = sal(u / .25), c = G ? col(G) : '#cbd5e1'; franja(Y, px * 1.55, s, c); letra(!G ? 'Nadie puntúa' : G === me ? '¡RONDA TUYA!' : `RONDA PARA ${G.c.name.toUpperCase()}`, VW / 2 - (1 - s) * VW * .4, Y - (v.pf ? px * .2 : 0), px * .62, { al: s, w: VW * .8 }); if (v.pf) letra('¡PERFECTO!', VW / 2, Y + px * .42, px * .34, { al: sal((u - .25) / .2), c: ['#fff', '#a7f3d0', '#34d399'] }); }
      if (e > 3.1) cortina(S((e - 3.1) / .4));
    } else if (v.f === 5) finalV(v);
    ctx.restore();
  }
  function cortina(f) { if (f <= 0) return; ctx.save(); ctx.fillStyle = '#07080f'; const W = VW + 160, n = 9, h = VH / n; for (let i = 0; i < n; i++) { const k = sat(f * 1.6 - i / n * .6) * W; ctx.beginPath(); const y = i * h; ctx.moveTo(-10, y); ctx.lineTo(k - 10, y); ctx.lineTo(k - 40, y + h + 1); ctx.lineTo(-10, y + h + 1); ctx.fill(); } ctx.restore(); }
  let conf = null;
  function finalV(v) {
    const G = players.find(p => p.idx === v.g) || me, e = v.t, si = G === me, c = G.c.color, a = S(e / .5), W = VW, H = VH, k = min(1, H / 600, W / 800); ctx.globalAlpha = a; const g = ctx.createRadialGradient(W / 2, H * .38, 30, W / 2, H * .38, max(W, H) * .75); g.addColorStop(0, si ? osc(c, .8) : osc(c, .45)); g.addColorStop(.45, osc(c, .26)); g.addColorStop(1, '#06070d'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = .08 * a; ctx.drawImage(trama(), 0, H * .4, W, H * .6); ctx.globalAlpha = a;
    ctx.save(); ctx.translate(W / 2, H * .4); ctx.rotate(e * .12); ctx.fillStyle = 'rgba(255,240,200,.06)'; for (let i = 0; i < 12; i++) { ctx.rotate(TA_ / 12); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(max(W, H), -70); ctx.lineTo(max(W, H), 70); ctx.fill(); } ctx.restore();
    if (si && e > .3) { if (!conf || conf.id !== game) { conf = { id: game, l: [] }; const C = ['#ffd23f', '#ff5b4a', '#4ade80', '#60a5fa', '#f472b6', '#fff']; for (let i = 0; i < 90; i++) conf.l.push([srnd(i, 1), srnd(i, 2), srnd(i, 3), C[i % 6]]); } for (const [p, q, r, cl] of conf.l) { const y = ((e - .3) * (.16 + .16 * q) + r) % 1.1 - .05; if ((e - .3) * (.16 + .16 * q) + r < 1 && r > .0 && y > (e - .3) * .5) continue; ctx.save(); ctx.translate((p + .02 * sin(e * 2 + q * 9)) * W, y * H); ctx.rotate(e * (2 + 4 * q) + p * 6); ctx.scale(1, cos(e * 6 + r * 8)); ctx.fillStyle = cl; ctx.fillRect(-5, -3.5, 10, 7); ctx.restore(); } }
    const baja = H < 430, R = min(120, H * (baja ? .145 : .17)), z = bota((e - .2) / .4), y0 = H * (baja ? .345 : .37); if (z > 0) { ctx.save(); ctx.globalAlpha = .6 * a; ctx.drawImage(cdSoft('0,0,0'), W / 2 - R * 1.7, y0 - R * .8, R * 3.4, R * 2.8); ctx.globalAlpha = a; figura(G, W / 2, y0 + sin(e * 2.4) * 5, R * z, PI / 2, e); ctx.restore(); }
    const s = v.solo ? 'SE HAN IDO' : si ? '¡VICTORIA!' : 'DERROTA'; letra(s, W / 2, H * .115 + 8, 78 * k, { k: mez(2.4, 1, sal((e - .1) / .25)), al: sat(e / .2), w: W * .8, c: si ? undefined : ['#fff', '#c3cbdc', '#8b96ad'] });
    const u = sal((e - .55) / .3); if (u > 0) { letra(v.solo ? 'Tu rival ha dejado el duelo' : `${G.c.name.toUpperCase()} GANA EL DUELO`, W / 2, y0 + R + (baja ? 20 : 44 * k + 14), 32 * k, { al: u, w: W * .8 });
      ctx.globalAlpha = u; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const L = [...players].sort((p, q) => p.idx - q.idx), yy = y0 + R + (baja ? 46 : 96 * k + 12); ctx.font = `900 ${round(26 * k)}px ${F}`; ctx.fillStyle = '#fff'; if (!v.solo) ctx.fillText(L.map(p => v['w' + p.idx] || 0).join('  –  '), W / 2, yy); ctx.font = `700 ${round(max(13, 16 * k))}px ${F}`; ctx.fillStyle = '#d5deee'; if (!v.solo) ctx.fillText(L.map(p => `${nom(p)}: ${p.c.name}`).join('   ·   '), W / 2, yy + (baja ? 19 : 28 * k), W * .9); if (v._oro) { ctx.fillStyle = '#ffd23f'; ctx.fillText(`+${v._oro} monedas`, W / 2, yy + (baja ? 36 : 56 * k)); }
      if (net.role === 'guest') { ctx.fillStyle = '#aab6cc'; ctx.fillText('Tu amigo elige si hay revancha…', W / 2, H - 40); } }
    ctx.globalAlpha = 1;
  }
  const cine = () => !!(game && game.vs && (game.vs.f === 1 || game.vs.f === 5 || (game.vs.f === 4 && game.vs.t < 1.7) || (game.vs.f === 2 && game.vs.fin - game.vs.t > 1.8)));
  const zoom = () => { const v = game && game.vs; return v && v.f === 4 && v.ki >= 0 && v.tl > 0 ? 1 + .42 * sal(v.t / .3) * (1 - S((v.t - 1.5) / .5)) : 1; };
  function camara(dt) { const v = game && game.vs; if (!v || v.f !== 4 || v.ki < 0 || !(v.tl > 0) || !me) return; const k = sal(v.t / .25) * (1 - S((v.t - 1.5) / .6)); cam.x += (clamp(v.kx + cos(v.ka) * 40 - VW / 2, 0, max(0, WORLD.w - VW)) - cam.x) * k * .3; cam.y += (clamp(v.ky + sin(v.ka) * 40 - VH / 2, 0, max(0, WORLD.h - VH)) - cam.y) * k * .3; }
  // ---------------------------------------------------------------- sonidos
  const X = SFX_EXTRA;
  X.vspres = a => { noiseBurst(a, .5, .16, 'bandpass', 700); tone(a, 'sawtooth', 70, 190, .5, .1, 0, 900); for (const [f, w] of [[98, .92], [147, .92], [196, .92], [294, .94]]) tone(a, 'sawtooth', f, f * .985, .9, .055, w, 2400); noiseBurst(a, .4, .3, 'lowpass', 900, .92); tone(a, 'sine', 120, 38, .6, .3, .92); };
  X.vsronda = a => { for (const [f, w] of [[294, 0], [294, .13], [440, .26]]) { tone(a, 'square', f, f, w > .2 ? .42 : .1, .05, w, 2600); tone(a, 'sawtooth', f / 2, f / 2, w > .2 ? .42 : .1, .05, w, 1500); } noiseBurst(a, .12, .14, 'highpass', 3000); };
  X.vspelea = a => { tone(a, 'sine', 170, 42, .5, .34); noiseBurst(a, .3, .3, 'lowpass', 1500); for (const f of [220, 330, 440, 554]) tone(a, 'sawtooth', f, f * 1.01, .55, .045, .02, 3200); tone(a, 'triangle', 1760, 1700, .5, .05, .02); };
  X.vsko = a => { tone(a, 'sine', 210, 30, 1.1, .42); noiseBurst(a, .9, .34, 'lowpass', 750); noiseBurst(a, .16, .3, 'highpass', 1800); for (const f of [110, 131, 165]) tone(a, 'sawtooth', f, f * .7, 1.3, .06, .05, 1100); };
  X.vssubita = a => { for (const w of [0, .22, .44]) { tone(a, 'square', 620, 610, .14, .06, w, 2200); tone(a, 'sawtooth', 155, 150, .14, .07, w, 1200); } };
  X.vsgana = a => { [[392, 0], [523, .12], [659, .24], [784, .36], [659, .5], [784, .6]].forEach(([f, w], i) => { tone(a, 'square', f, f, i > 4 ? .8 : .12, .05, w, 3000); tone(a, 'triangle', f / 2, f / 2, i > 4 ? .8 : .12, .08, w); }); noiseBurst(a, .6, .08, 'highpass', 5000, .6); };
  X.vspierde = a => { [[330, 0], [311, .2], [294, .4], [220, .62]].forEach(([f, w], i) => { tone(a, 'triangle', f, f * .99, i > 2 ? .9 : .2, .09, w); tone(a, 'sawtooth', f / 2, f / 2, i > 2 ? .9 : .2, .035, w, 900); }); };
  return { hud, suelo, aire, encima, cine, zoom, camara };
})();
