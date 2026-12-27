'use strict';
// =============================================================== Taladro (Gurren Lagann): taladro metálico, poder espiral y Giga Drill Break
// Estética: robot rojo con la cara de Gurren en el pecho y las gafas puntiagudas de Kamina, Lagann (azul) como cabeza.
// El poder espiral es verde y gira en espiral. Solo visual (motor RFX); todo sale de campos sincronizados del jugador
// (Q.drillSpin, Q.rush.drill, Q.giga, Q.spiral) y del estilo de bala 'missile' con b.tlDrill. Prefijo `tl`.
const TL_G = '74,222,128', TL_G2 = '187,247,208', TL_OR = '251,146,60';

// ---------------------------------------------------------------- dibujo de un taladro metálico (eje +x, base en x0)
// L: largo, W: ancho de la base, spin: giro (desplaza las estrías), glow 0-1: energía espiral verde alrededor
function tlDrill(g, x0, L, W, spin, glow) {
  const hw = W / 2, im = artGet('fx-taladro');
  g.save();
  if (im) {   // cono de acero modelado (arte/enseres.py taladro): seis fotogramas de media vuelta que casan
    const K = im.naturalWidth / 900, i = Math.floor((((spin * 0.36) % 1) + 1) % 1 * 6), sx = L / 400, sy = hw / 84; if (hw > 20) { const q = g.createLinearGradient(0, -hw * 0.72, 0, hw * 0.72); q.addColorStop(0, '#8b97a8'); q.addColorStop(0.3, '#566173'); q.addColorStop(0.7, '#2a3140'); q.addColorStop(1, '#12161f'); g.fillStyle = q; g.beginPath(); g.moveTo(x0, -hw * 0.7); g.lineTo(x0 + L * 0.97, 0); g.lineTo(x0, hw * 0.7); g.fill(); } g.drawImage(im, (2 + (i % 2) * 450) * K, (i >> 1) * 220 * K, 440 * K, 220 * K, x0 - 33 * sx, -110 * sy, 440 * sx, 220 * sy);
  } else {
  g.beginPath(); g.moveTo(x0, -hw); g.lineTo(x0 + L, 0); g.lineTo(x0, hw); g.closePath();
  const gr = g.createLinearGradient(0, -hw, 0, hw); gr.addColorStop(0, '#f8fafc'); gr.addColorStop(0.28, '#cbd5e1'); gr.addColorStop(0.62, '#64748b'); gr.addColorStop(1, '#1e293b');
  g.fillStyle = gr; g.fill();
  g.save(); g.clip();   // estrías en hélice que corren hacia la punta
  const step = Math.max(7, W * 0.55), off = ((spin * step) % step + step) % step;
  g.lineWidth = Math.max(2, W * 0.16);
  for (let k = x0 - W - step; k < x0 + L + step; k += step) {
    g.strokeStyle = 'rgba(15,23,42,.55)'; g.beginPath(); g.moveTo(k + off, -hw); g.lineTo(k + off + W * 0.55, hw); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = Math.max(1, W * 0.06); g.beginPath(); g.moveTo(k + off + W * 0.12, -hw); g.lineTo(k + off + W * 0.67, hw); g.stroke(); g.lineWidth = Math.max(2, W * 0.16);
  }
  g.restore();
  g.strokeStyle = '#0f172a'; g.lineWidth = Math.max(1.2, W * 0.05); g.beginPath(); g.moveTo(x0, -hw); g.lineTo(x0 + L, 0); g.lineTo(x0, hw); g.stroke();
  g.fillStyle = '#7f1d1d'; g.strokeStyle = '#1c0606'; g.lineWidth = Math.max(1, W * 0.04); g.beginPath(); g.ellipse(x0, 0, Math.max(2, W * 0.12), hw * 1.05, 0, 0, TAU); g.fill(); g.stroke();   // collar rojo
  g.fillStyle = '#fbbf24'; g.beginPath(); g.ellipse(x0, 0, Math.max(1, W * 0.05), hw * 0.6, 0, 0, TAU); g.fill(); }
  if (glow > 0) {   // dos hebras de energía espiral que envuelven el taladro
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const ph of [0, Math.PI]) for (const [lw, col, al] of [[Math.max(3, W * 0.14), `rgb(${TL_G})`, 0.45], [Math.max(1, W * 0.045), '#f0fdf4', 0.9]]) {
      g.strokeStyle = col; g.globalAlpha = al * glow; g.lineWidth = lw; g.beginPath();
      if (im) { g.globalAlpha *= 0.6; g.lineWidth *= 0.62; let on = false; for (let i = 0; i <= 60; i++) { const u = i / 60, q = u * 11 - spin * 1.3 + ph, y = Math.sin(q) * hw * (1 - u) * 1.12; if (Math.cos(q) < -0.15) { on = false; continue; } on ? g.lineTo(x0 + u * L, y) : g.moveTo(x0 + u * L, y); on = true; } }   // solo la mitad que pasa por delante
      else for (let i = 0; i <= 26; i++) { const u = i / 26, y = Math.sin(u * 7 - spin * 1.3 + ph) * hw * (1 - u) * 1.15; g.lineTo(x0 + u * L, y); }
      g.stroke();
    }
  }
  g.restore();
}

// ---------------------------------------------------------------- ficha: Gurren Lagann visto desde arriba
function tlHeroBack(g) {   // hombreras con pinchos amarillos
  const r = g.r;
  for (const s of [-1, 1]) { hpoly([[-r * 0.05, s * r * 0.82], [-r * 0.95, s * r * 1.55], [-r * 0.45, s * r * 0.75]], '#facc15', '#713f12', 1.2); hpoly([[-r * 0.25, s * r * 0.9], [-r * 0.75, s * r * 1.3], [-r * 0.45, s * r * 0.82]], '#fde68a'); }
}
function tlHeroWeapon(g) {
  const o = g.o, rush = o.rush && o.rush.drill, sp = (o.spiral || 0), L = Math.min(170, 46 + sp * 0.21) * (rush ? 1.35 : 1), W = 17 + Math.min(8, sp * 0.02);
  const spin = (o.drillSpin || 0) * 0.9 + g.t * (rush ? 30 : 7);
  tlDrill(ctx, 6, L, W, spin, Math.min(1, sp / 250) * 0.8 + (rush ? 0.6 : 0));
  hhand(4, -g.r * 0.8, '#b91c1c', '#450a0a', 5);
}
function tlHeroTop(g) {   // Lagann: la cabecita azul que pilota, encima del cuerpo
  const r = g.r;
  hell(-r * 0.3, 0, r * 0.42, r * 0.46, 0, '#1d4ed8', '#0b1e5b', 1.2);
  hell(-r * 0.4, -r * 0.14, r * 0.16, r * 0.12, -0.5, 'rgba(255,255,255,.45)');
  for (const s of [-1, 1]) hpoly([[-r * 0.08, s * r * 0.08], [-r * 0.02, s * r * 0.3], [-r * 0.16, s * r * 0.24]], '#fde047');   // ojillos de Lagann
  hpoly([[-r * 0.72, -r * 0.1], [-r * 1.0, 0], [-r * 0.72, r * 0.1]], '#94a3b8', '#334155', 1);   // taladro del núcleo en la nuca
}
function tlHeroFace(g) {   // cara de Gurren: gafas de Kamina puntiagudas y dientes
  const r = g.r;
  hpoly([[r * 0.42, 0], [r * 0.62, -r * 0.18], [r * 0.5, -r * 0.62], [r * 0.08, -r * 1.02], [r * 0.24, -r * 0.5]], '#f97316', '#431407', 1.1);
  hpoly([[r * 0.42, 0], [r * 0.62, r * 0.18], [r * 0.5, r * 0.62], [r * 0.08, r * 1.02], [r * 0.24, r * 0.5]], '#f97316', '#431407', 1.1);
  ctx.strokeStyle = 'rgba(255,237,213,.85)'; ctx.lineWidth = 1.2;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.5, s * r * 0.22); ctx.lineTo(r * 0.3, s * r * 0.62); ctx.stroke(); }
  ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#1c0606'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(r * 0.72, -r * 0.42);   // sonrisa de dientes
  for (let i = 0; i <= 6; i++) { const y = -r * 0.42 + i * r * 0.14; ctx.lineTo(i % 2 ? r * 0.95 : r * 0.8, y); }
  ctx.lineTo(r * 0.72, r * 0.42); ctx.closePath(); ctx.fill(); ctx.stroke();
}

// ---------------------------------------------------------------- vigilancia (anfitrión e invitado): golpes, perforación, ulti, poder espiral
function tlTip(Q, d) { return [Q.x + Math.cos(Q.angle) * d, Q.y + Math.sin(Q.angle) * d]; }
function tlGigaSize(Q) { return [380 + Math.min(Q.spiralInf ? 600 : 300, (Q.spiral || 0) * 0.6), 110 + Math.min(120, (Q.spiral || 0) * 0.15)]; }
function tlWatch(Q, dt) {
  const st = Q._tl || (Q._tl = { ds: Q.drillSpin || 0, sp: Math.floor((Q.spiral || 0) / 50) });
  const sp = Q.spiral || 0, glow = Math.min(1, sp / 250);
  if ((Q.drillSpin || 0) !== st.ds) {   // cada golpe del taladro: chispas de metal en la punta (y verdes con poder espiral)
    st.ds = Q.drillSpin || 0; const L = Math.min(170, 46 + sp * 0.21), [x, y] = tlTip(Q, L + 2);
    rkSparks(x, y, 3, 260, TL_OR, Q.angle + Math.PI, 1.1);
    if (glow > 0.2) rkSparks(x, y, 2, 200, TL_G, Q.angle, 1.4);
    if (st.ds % 3 === 0) rfx({ k: 'tlswirl', x, y, life: 0.3, r: 10 + glow * 8, a0: Q.angle, gl: glow });
  }
  const lv = Math.floor(sp / 50);
  if (lv > st.sp) {   // ¡más poder espiral!: espiral verde que se abre y motas que suben
    st.sp = lv; rkRing(Q.x, Q.y, Q.r, 80, 0.5, 4, TL_G, 6); rfx({ k: 'tlswirl', x: Q.x, y: Q.y, life: 0.6, r: 46, a0: Q.angle, gl: 1, big: 1 });
    for (let i = 0; i < 6; i++) rfx({ k: 'tlmote', x: Q.x + rand(-16, 16), y: Q.y + rand(-16, 16), vx: rand(-20, 20), vy: rand(-90, -50), drag: 0.5, life: rand(0.6, 1) });
  } else if (lv < st.sp) st.sp = lv;
  const rush = Q.rush && Q.rush.drill;
  if (rush && !st.rush) {   // Perforación: arranque con onda espiral y polvo
    st.rush = 1; rkRing(Q.x, Q.y, Q.r, 70, 0.35, 5, TL_G, 0); for (let i = 0; i < 5; i++) kjDust(Q.x - Math.cos(Q.angle) * 10, Q.y - Math.sin(Q.angle) * 10, rand(14, 24), rand(0.5, 0.8), -Math.cos(Q.angle) * rand(60, 140) + rand(-40, 40), -Math.sin(Q.angle) * rand(60, 140) + rand(-40, 40));
    game.shake = Math.max(game.shake, 3);
  }
  if (rush) {   // surcos en el suelo, escombros a los lados y chispas en la punta
    st.rg = (st.rg || 0) - dt;
    if (st.rg <= 0) { st.rg = 0.025; const L = Math.min(170, 46 + sp * 0.21) * 1.35, [x, y] = tlTip(Q, L * 0.8);
      rfx({ k: 'tlgroove', x: Q.x, y: Q.y, a: Q.angle, life: 1.6, w: 7, len: 26 });
      const s = Math.random() < 0.5 ? -1 : 1; rkChunk(x, y, Q.angle + s * rand(1.2, 1.9), rand(120, 240), Math.random() < 0.5 ? '#57534e' : '#78716c');
      rkSparks(x, y, 1, 280, Math.random() < 0.5 ? TL_OR : TL_G, Q.angle + s * 1.6, 0.6);
    }
  }
  if (!rush && st.rush) {   // final: estallido espiral en la punta
    st.rush = 0; const [x, y] = tlTip(Q, 60); rfx({ k: 'tlswirl', x, y, life: 0.45, r: 40, a0: Q.angle, gl: 1, big: 1 }); rkRing(x, y, 10, 70, 0.35, 4, TL_G, 0); rkGlow(x, y, 50, 0.25, TL_G);
  }
  if (Q.giga && !st.giga) {   // Giga Drill Break: arranque
    st.giga = 1; st.gT0 = game.t; rkGlow(Q.x, Q.y, 150, 0.5, TL_G); for (let k = 0; k < 3; k++) rkRing(Q.x, Q.y, 20, 140 + k * 50, 0.45 + k * 0.1, 6 - k, k === 1 ? TL_G2 : TL_G, 6);
    rfx({ k: 'tlswirl', x: Q.x, y: Q.y, life: 0.7, r: 110, a0: Q.angle, gl: 1, big: 1 }); rfx({ k: 'tllines', x: Q.x, y: Q.y, life: 0.9, pl: Q });
  }
  if (Q.giga) {   // contacto: escombros por los lados del taladro, surcos en el suelo bajo la punta, chispas y polvo
    const [L, W] = tlGigaSize(Q), el = game.t - (st.gT0 || game.t), grow = rkBack(Math.min(1, el / 0.3)), Ld = L * grow;
    st.gg = (st.gg || 0) - dt;
    if (st.gg <= 0) { st.gg = OPT.fx === 'bajo' ? 0.07 : 0.035;
      const u = rand(0.25, 0.95), d = Ld * u, hw = W / 2 * (1 - u), s = Math.random() < 0.5 ? -1 : 1, px = -Math.sin(Q.angle) * s, py = Math.cos(Q.angle) * s;
      const ex = Q.x + Math.cos(Q.angle) * d + px * hw, ey = Q.y + Math.sin(Q.angle) * d + py * hw;
      rkChunk(ex, ey, Math.atan2(py, px) + rand(-0.4, 0.4), rand(160, 320), Math.random() < 0.5 ? '#57534e' : '#a8a29e');
      rkSparks(ex, ey, 2, 320, Math.random() < 0.6 ? TL_OR : TL_G, Math.atan2(py, px), 0.7);
      const [tx, ty] = tlTip(Q, Ld * 0.92); if (!st.gh || st.gh.t > st.gh.life - 0.5 || d2(st.gh.x, st.gh.y, tx, ty) > 60 * 60) st.gh = rfx({ k: 'tlhoyo', x: tx, y: ty, a: Q.angle, life: 2.6, R: 58 + W * 0.25 });
      if (Math.random() < 0.4) kjDust(tx, ty, rand(18, 30), rand(0.5, 0.9), rand(-60, 60), rand(-60, 60));
    }
  }
  if (!Q.giga && st.giga) {   // final: el taladro revienta en la punta en una espiral verde gigante
    st.giga = 0; const [L] = tlGigaSize(Q), [x, y] = tlTip(Q, L);
    rfx({ k: 'tlswirl', x, y, life: 0.8, r: 170, a0: Q.angle, gl: 1, big: 1 }); rkGlow(x, y, 160, 0.45, TL_G);
    for (let k = 0; k < 3; k++) rkRing(x, y, 20, 120 + k * 60, 0.5 + k * 0.12, 7 - k * 2, k ? TL_G : TL_G2, 8);
    for (let i = 0; i < 14; i++) { const a = rand(0, TAU); rfx({ k: 'tlshard', x, y, vx: Math.cos(a) * rand(200, 420), vy: Math.sin(a) * rand(200, 420), drag: 0.9, life: rand(0.6, 1.1), rot: a, vr: rand(-10, 10), s: rand(5, 10) }); }
    for (let i = 0; i < 10; i++) rkChunk(x, y, rand(0, TAU), rand(150, 360), '#78716c');
  }
}

// ---------------------------------------------------------------- Giga Drill Break: el taladro gigante (debajo de los mobs)
function tlGigaDraw(Q, x, y) {
  const g = ctx, [L, W] = tlGigaSize(Q), st = Q._tl || {}, el = game.t - (st.gT0 || game.t), grow = rkBack(Math.min(1, el / 0.3)), Ld = L * grow, Wd = W * Math.min(1, el / 0.2 + 0.2);
  const spin = game.t * 14;
  g.save(); g.translate(x, y); g.rotate(Q.angle);
  const som = artGet('fx-taladro') && efHoja('fx-taladro', '#05070c', 900, 660);   // sombra con la silueta de la broca, siempre hacia abajo a la derecha
  if (som) { const K = som.width / 900, i = Math.floor((((spin * 0.36) % 1) + 1) % 1 * 6), sx = Ld / 400, sy = Wd / 168, ca = Math.cos(Q.angle), sa = Math.sin(Q.angle), ox = 9, oy = 15; g.globalAlpha = 0.34; g.drawImage(som, (2 + (i % 2) * 450) * K, (i >> 1) * 220 * K, 440 * K, 220 * K, 10 - 33 * sx + ox * ca + oy * sa, -110 * sy - ox * sa + oy * ca, 440 * sx, 220 * sy); g.globalAlpha = 1; }
  const low = OPT.fx === 'bajo', t = game.t, luz = (rgb, al, x0, x1, h, modo) => { g.globalCompositeOperation = modo; g.globalAlpha = al; g.drawImage(cdSoft(rgb), x0, -h, x1 - x0, h * 2); };
  luz('4,38,22', 0.5, -Wd * 0.4, Ld + Wd * 0.7, Wd * 1.15, 'source-over'); luz('24,200,96', EF_CLAROS.has(curBiome === 'agencia' ? curEra : curBiome) ? 0.75 : 0.35, -Wd * 0.4, Ld + Wd * 0.8, Wd * 1.05, 'source-over'); luz('60,255,130', 0.85, -Wd * 0.5, Ld + Wd * 0.6, Wd * 1.25, 'lighter'); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // cintas de energía espiral que envuelven el taladro: la mitad de atrás se pinta antes que el acero y la de delante, después
  const cinta = del => { for (let c = 0; c < 2; c++) { const ph = c * TAU / 2, P = [new Path2D(), new Path2D()]; let R = []; const N = low ? 40 : 96;
    const echa = () => { if (R.length > 1) [1, 0.42].forEach((z, k) => { R.forEach(([a, b, h], i) => i ? P[k].lineTo(a - h * z, b - h * z * 0.5) : P[k].moveTo(a - h * z, b - h * z * 0.5)); for (let i = R.length - 1; i >= 0; i--) P[k].lineTo(R[i][0] + R[i][2] * z, R[i][1] + R[i][2] * z * 0.5); P[k].closePath(); }); R = []; };
    for (let i = 0; i <= N; i++) { const u = i / N, q = u * 13 - t * 17 + ph, A = (Wd * 0.5 * (1 - u) + 15) * (1.12 + 0.05 * Math.sin(u * 9 + t * 13)), p = [10 + Ld * u * 1.04, Math.sin(q) * A, (1.5 + Wd * 0.05 * Math.abs(Math.cos(q))) * (1 - u * 0.55)]; if ((Math.cos(q) > 0) === del) R.push(p); else { if (R.length) R.push(p); echa(); } } echa();
    g.globalAlpha = del ? 0.92 : 0.7; g.fillStyle = del ? '#35e07c' : '#0f8a48'; g.fill(P[0]); if (del) { g.fillStyle = '#eafff0'; g.fill(P[1]); } } g.globalAlpha = 1; };
  cinta(false); if (som) { const K = som.width / 900, i = Math.floor((((spin * 0.36) % 1) + 1) % 1 * 6), sx = Ld / 400, sy = Wd / 168; for (const [dx, dy] of [[-3, -3], [3, -3], [-3, 3], [4, 3], [0, -4.5], [0, 4.5]]) g.drawImage(som, (2 + (i % 2) * 450) * K, (i >> 1) * 220 * K, 440 * K, 220 * K, 10 - 33 * sx + dx, -110 * sy + dy, 440 * sx, 220 * sy); }   // contorno oscuro: sobre la nieve el acero se confundía con el suelo
  tlDrill(g, 10, Ld, Wd, spin, 0);
  { const im = artGet('fx-taladro'); if (im) { const K = im.naturalWidth / 900, i = Math.floor((((spin * 0.36) % 1) + 1) % 1 * 6), sx = Ld / 400, sy = Wd / 168; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.22 + 0.1 * Math.sin(t * 31); g.drawImage(im, (2 + (i % 2) * 450) * K, (i >> 1) * 220 * K, 440 * K, 220 * K, 10 - 33 * sx, -110 * sy, 440 * sx, 220 * sy); g.globalCompositeOperation = 'source-over'; } }   // el acero, encendido
  cinta(true);
  // la punta: remolino que muerde, onda en cono hacia atrás y estrella
  const tx = Ld + 10, fl = 0.8 + 0.2 * Math.sin(t * 40); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.95; g.drawImage(cdSoft('120,255,170'), tx - 74 * fl, -74 * fl, 148 * fl, 148 * fl); g.globalAlpha = 1; g.drawImage(cdSoft('255,255,255'), tx - 26 * fl, -26 * fl, 52 * fl, 52 * fl);
  g.save(); g.translate(tx, 0); g.rotate(t * 15); g.globalAlpha = 0.85; g.drawImage(efEspiral(TL_G2, 3), -58, -58, 116, 116); g.restore(); efEstrella(g, tx, 0, 52 * fl, t * 7, TL_G2, 0.9);
  g.globalCompositeOperation = 'source-over'; for (let k = 0; k < (low ? 2 : 4); k++) { const v = (t * 2.6 + k / 4) % 1; g.save(); g.translate(tx - v * Ld * 0.55, 0); g.scale(0.42, 1); efOnda(g, 0, 0, 22 + (Wd * 0.5 + 34) * v, 0.2 + v * 0.75, '#c9ffdc', 0.75 * (1 - v), low); g.restore(); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.restore();
}

// ---------------------------------------------------------------- bala del taladro lanzado (C)
function tlDrawShot(b, x, y, a) {
  const g = ctx; g.save(); g.translate(x, y); g.rotate(a);
  const cl = efClaro(), low = OPT.fx === 'bajo', ox = b._tx0 ?? (b._tx0 = b.x), oy = b._ty0 ?? (b._ty0 = b.y), L = Math.min(230, Math.hypot(b.x - ox, b.y - oy) + 26), t = game.t;   // la estela nunca sale de detrás de quien lo lanzó
  g.globalAlpha = 0.28; g.drawImage(cdSoft('6,14,10'), -34, -8, 80, 34); g.globalCompositeOperation = cl ? 'source-over' : 'lighter';
  g.globalAlpha = cl ? 0.55 : 0.8; g.drawImage(cdSoft(TL_G), -44, -30, 96, 60);
  for (let h = 0; h < (low ? 2 : 5); h++) {   // hebras de poder espiral que se abren detrás y se deshacen
    const fa = h * TAU / (low ? 2 : 5), M = low ? 14 : 26, W = u => (4 + 20 * Math.pow(u, 0.7)) * (1 - 0.35 * u), Y = u => Math.sin(fa + u * L / 26 - t * 34) * W(u), an = u => (h % 2 ? 1.5 : 2.6) * Math.sin(Math.PI * Math.min(1, 0.12 + 0.88 * u));
    g.globalAlpha = (cl ? 0.95 : 0.8) * (h % 2 ? 1 : 0.85); g.fillStyle = h % 2 ? '#eafff1' : cl ? '#16a34a' : '#4ade80'; g.beginPath();
    for (let i = 0; i <= M; i++) { const u = i / M; g.lineTo(-8 - u * L, Y(u) - an(u)); } for (let i = M; i >= 0; i--) { const u = i / M; g.lineTo(-8 - u * L, Y(u) + an(u) * (1 - u)); } g.closePath(); g.fill();
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  tlDrill(g, -20, 60, 30, t * 30, 0.8);
  g.restore();
  const hl = b.hitsLeft || 0; if (b._tlh !== undefined && hl < b._tlh) { rkSparks(b.x, b.y, 4, 260, TL_OR, a + Math.PI, 1.2); rfx({ k: 'tlswirl', x: b.x, y: b.y, life: 0.34, r: 30, a0: a, gl: 1 }); } b._tlh = hl;
}

// ---------------------------------------------------------------- capas
function drawTlGround(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.k === 'tlhoyo') { const f = o.t / o.life, al = Math.min(1, (1 - f) * 2.4); efGrietaDe({ c: { id: 'taladro' } }, g, o.x - cx, o.y - cy, o.R * 1.35, al, o.a, rkOut(Math.min(1, o.t / 0.3))); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7 * al * (1 - f); g.drawImage(cdSoft(TL_G), o.x - cx - o.R, o.y - cy - o.R, o.R * 2, o.R * 2); g.restore(); g.globalAlpha = 1; continue; }   // hoyo que abre la punta
    if (o.k !== 'tlgroove') continue;   // surco del taladro en el suelo, con el borde verde que se apaga
    const f = o.t / o.life; g.save(); g.translate(o.x - cx, o.y - cy); g.rotate(o.a);
    if (!o._z) { o._z = []; for (let i = 0; i <= 6; i++) o._z.push([(i / 6 - 0.5) * o.len * 1.9, (srnd(Math.round(o.x + o.y) + i, 3131) - 0.5) * o.w * 0.8]); }
    efFisura(g, o._z, o.w * 1.9, Math.min(1, (1 - f) * 2) * 0.9, Math.round(o.x), TL_G, 0.75 * (1 - f) * (1 - f));   // zanja abierta con la energía verde apagándose dentro
    g.restore();
  }
  for (const Q of players) {   // aura del poder espiral bajo los pies (crece con el poder)
    if (Q.dead || !Q.c || Q.c.id !== 'taladro') continue;
    const sp = Q.spiral || 0, k = Math.min(1, sp / 525); if (k < 0.08 && !Q.giga) continue;
    const x = Q.x - cx, y = Q.y - cy, R = Q.r * (1.5 + k * 1.3) + (Q.giga ? 16 : 0);
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(game.t * 3);
    g.globalAlpha = 0.25 + k * 0.35 + (Q.giga ? 0.3 : 0); g.drawImage(rkGlowSpr(TL_G), -R, -R, R * 2, R * 2);
    g.strokeStyle = `rgb(${TL_G})`; g.lineWidth = 2; g.lineCap = 'round';
    g.globalAlpha = Math.min(1, 0.45 + k * 0.5 + (Q.giga ? 0.3 : 0)); g.drawImage(efEspiral(TL_G, 3), -R * 1.2, -R * 1.2, R * 2.4, R * 2.4); g.rotate(game.t * 2.4); g.drawImage(efEspiral('240,253,244', 3), -R * 0.8, -R * 0.8, R * 1.6, R * 1.6);
    g.restore();
  }
}
function drawTlAir(cx, cy) {
  const g = ctx, dt = Math.min(0.05, Math.max(0, game.t - (drawTlAir.t || game.t))); drawTlAir.t = game.t;
  for (const Q of players) if (Q.c && Q.c.id === 'taladro' && !Q.dead) tlWatch(Q, dt);
  for (const o of RFX) {
    const k = o.k; if (k.charCodeAt(0) !== 116 || k.charCodeAt(1) !== 108) continue;   // 'tl'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (k === 'tlswirl') {   // espiral de tres brazos que se abre girando
      const R = o.r * (0.4 + rkOut(f) * 0.8);
      g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(o.a0 + f * (o.big ? 5 : 8)); g.lineCap = 'round';
      if (o.big) { g.globalAlpha = 0.5 * (1 - f); g.drawImage(rkGlowSpr(TL_G), -R, -R, R * 2, R * 2); }
      for (const [c, m, gi] of [[TL_G, 1.05, 0], ['240,253,244', 0.86, 2 * f]]) { g.save(); g.rotate(gi); g.globalAlpha = 1 - f; g.drawImage(efEspiral(c, 3), -R * m, -R * m, R * m * 2, R * m * 2); if (o.big) g.drawImage(efEspiral(c, 3), -R * m, -R * m, R * m * 2, R * m * 2); g.restore(); }
      g.restore();
    } else if (k === 'tlmote') {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, (1 - f) * 2); g.drawImage(rkGlowSpr(TL_G), x - 7, y - 7, 14, 14); g.fillStyle = '#f0fdf4'; g.fillRect(x - 1, y - 1, 2, 2); g.restore();
    } else if (k === 'tlshard') {   // trozos del taladro gigante que salen despedidos
      g.save(); g.translate(x, y); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 2.5);
      g.fillStyle = '#cbd5e1'; g.strokeStyle = '#334155'; g.lineWidth = 1; g.beginPath(); g.moveTo(-o.s, -o.s * 0.4); g.lineTo(o.s, 0); g.lineTo(-o.s, o.s * 0.4); g.closePath(); g.fill(); g.stroke();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.6; g.drawImage(rkGlowSpr(TL_G), -o.s * 1.6, -o.s * 1.6, o.s * 3.2, o.s * 3.2);
      g.restore();
    } else if (k === 'tllines') {   // líneas de impacto de manga hacia el jugador, en los bordes de la pantalla
      const Q = o.pl, px = (Q ? Q.x : o.x) - cx, py = (Q ? Q.y : o.y) - cy, al = f < 0.15 ? f / 0.15 : 1 - (f - 0.15) / 0.85;
      g.save(); g.globalAlpha = 0.55 * al; g.fillStyle = '#f0fdf4';
      const R0 = Math.hypot(VW, VH) * 0.42, R1 = Math.hypot(VW, VH);
      for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + Math.sin(i * 12.9898) * 0.05, w = 0.006 + ((i * 7) % 5) * 0.003, r0 = R0 * (0.85 + ((i * 13) % 7) * 0.05);
        g.beginPath(); g.moveTo(px + Math.cos(a) * r0, py + Math.sin(a) * r0); g.lineTo(px + Math.cos(a - w) * R1, py + Math.sin(a - w) * R1); g.lineTo(px + Math.cos(a + w) * R1, py + Math.sin(a + w) * R1); g.closePath(); g.fill(); }
      g.restore();
    } else if (k === 'tlword') {   // «GIGA DRILL BREAK!!» con contorno grueso, que entra de golpe y tiembla
      const s = f < 0.12 ? 1.8 - rkOut(f / 0.12) * 0.8 : 1, sh = f < 0.4 ? (1 - f / 0.4) * 3 : 0;
      g.save(); g.translate(x + rand(-sh, sh), y - f * 14 + rand(-sh, sh)); g.scale(s, s); g.rotate(-0.06); g.globalAlpha = Math.min(1, (1 - f) * 3);
      g.font = 'italic 900 26px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.lineWidth = 9; g.strokeStyle = '#052e16'; g.strokeText(o.w, 0, 0); g.lineWidth = 4; g.strokeStyle = `rgb(${TL_G})`; g.strokeText(o.w, 0, 0);
      const gr = g.createLinearGradient(0, -12, 0, 12); gr.addColorStop(0, '#fefce8'); gr.addColorStop(1, '#facc15'); g.fillStyle = gr; g.fillText(o.w, 0, 0);
      g.restore();
    }
  }
}
