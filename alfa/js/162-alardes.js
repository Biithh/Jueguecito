'use strict';
// =============================================================== Alardes: escenas propias de técnicas que se quedaban cortas. Solo aspecto.
// Tron «Desresolución»: el cuerpo se deshace en cubos de cristal, la corriente cruza un carril de datos y se vuelve a montar al otro lado.
// Capitán América «Grito de guerra»: levanta el escudo sobre la cabeza, su dibujo queda estampado con luz en el suelo y cada compañero se lleva su estrella.

// ---------------------------------------------------------------- Tron
function tzCubo() {   // cubo de cristal negro visto desde arriba: canto encendido, cara de arriba con brillo y un punto de luz dentro
  return efEstHoja('tzcubo', 64, (q, h) => {
    const s = h * 0.56; q.shadowColor = 'rgba(60,225,255,.95)'; q.shadowBlur = 10; q.fillStyle = '#19bfe0'; q.fillRect(-s, -s, s * 2, s * 2); q.shadowBlur = 0;
    q.fillStyle = '#06141d'; q.fillRect(-s * 0.84, -s * 0.84, s * 1.68, s * 1.68); const G = q.createLinearGradient(-s, -s, s, s); G.addColorStop(0, '#c9fbff'); G.addColorStop(0.3, '#2aa9c8'); G.addColorStop(1, '#08212e'); q.fillStyle = G; q.fillRect(-s * 0.62, -s * 0.62, s * 1.24, s * 1.24);
    q.fillStyle = 'rgba(255,255,255,.75)'; q.beginPath(); q.moveTo(-s * 0.62, -s * 0.62); q.lineTo(s * 0.1, -s * 0.62); q.lineTo(-s * 0.62, s * 0.1); q.closePath(); q.fill();
  });
}
function tzLosa() { return efEstHoja('tzlosa', 48, (q, h) => { const s = h * 0.8, G = q.createRadialGradient(0, 0, 1, 0, 0, s * 1.3); G.addColorStop(0, 'rgba(5,30,42,.9)'); G.addColorStop(0.6, 'rgba(8,70,92,.9)'); G.addColorStop(1, 'rgba(40,215,245,1)'); q.fillStyle = G; q.fillRect(-s, -s, s * 2, s * 2); q.strokeStyle = '#dffcff'; q.lineWidth = 2; q.strokeRect(-s, -s, s * 2, s * 2); }); }
const tzFotos = new Map(); function tzFoto(c) {   // la ficha guardada una vez, para poder trocearla
  const id = c.id + '|' + (c.skin || ''); let k = tzFotos.get(id); if (k) return k; k = document.createElement('canvas'); k.width = k.height = 168; const q = k.getContext('2d'); q.scale(2, 2);
  withCtx(q, () => drawAvatar(c, 42, 42, 0, { t: game.t, scale: VIS_SCALE, noShadow: true })); tzFotos.set(id, k); return k;
}
function tzPon(g, im, x, y, s, a, al) { if (al <= 0.01 || s < 0.4) return; g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = al; g.drawImage(im, -s, -s, s * 2, s * 2); g.restore(); }
function tzSalto(x0, y0) {   // tras H.dash: del sitio de antes al de ahora
  const x1 = P.x, y1 = P.y, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 20) return; const a = Math.atan2(dy, dx);
  kfx({ k: 'tzcarril', x: x0, y: y0, a, L, life: 0.95 }); rfx({ k: 'tzdes', x: x0, y: y0, a, L, q: P, life: 0.72 }); let n = 0;
  for (const e of enemies) { if (n > 7) break; const f = clamp(((e.x - x0) * dx + (e.y - y0) * dy) / (L * L), 0, 1); if (d2(e.x, e.y, x0 + dx * f, y0 + dy * f) < (40 + e.r) ** 2) { rfx({ k: 'tzcorte', x: e.x, y: e.y, a, s: e.r, life: 0.55 }); n++; } }
}
const tzSale = (X, h) => 0.13 * (1 - (X + 25) / 50) + 0.05 * h, tzVuela = h => 0.26 + 0.14 * h;   // cuándo se suelta cada trozo del cuerpo y cuánto tarda en llegar
function tzCuerpo(cx, cy) {   // mientras los cubos van de camino no hay nadie al otro lado; al llegar, el cuerpo aparece trozo a trozo. true = ya está pintado
  const o = P._tz ? null : RFX.find(q => q.k === 'tzdes' && q.q === P); if (!o) return false; const f = o.t / o.life, N = OPT.fx === 'bajo' ? 6 : 9, W = 84 / N, x = P.x - cx, y = P.y - cy; if (f >= 0.6) return false;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.a); ctx.beginPath(); let n = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const X = (i + 0.5 - N / 2) * W, h = srnd(i * 11 + j, 6111); if (f >= tzSale(X, h) + tzVuela(h) * 0.94) { ctx.rect(X - W / 2 - 0.3, (j - N / 2) * W - 0.3, W + 0.6, W + 0.6); n++; } } ctx.rotate(-o.a); ctx.translate(-x, -y);
  if (n) { ctx.clip(); P._tz = 1; drawPlayer(cx, cy); P._tz = 0; } ctx.restore(); return true;
}
aiReg('tz', {
  ground(o, f, x, y, g) {   // carril de datos: losas de luz que se encienden una tras otra y se apagan en el mismo orden
    const low = OPT.fx === 'bajo', p = 17, n = Math.ceil(o.L / p), im = tzLosa(); g.save(); g.translate(x, y); g.rotate(o.a);
    const G = cdSoft('30,190,230'), v = clamp(f * 3.2, 0, 1), k = Math.max(0, 1 - f); g.globalAlpha = 0.62 * k; g.drawImage(G, -34, -46, o.L * v + 68, 92);
    for (let i = 0; i < n; i++) for (let j = -1; j <= 1; j++) { const h = srnd(i * 3 + j + 7, 6101); if (j && h < 0.34) continue; if (low && j && i % 2) continue; const t0 = i / n * 0.22 + h * 0.05, u = (f - t0) / (0.6 + 0.3 * h); if (u <= 0 || u >= 1) continue; const s = 8.4 * Math.min(1, u * 9) * (j ? 0.8 : 1); tzPon(g, im, (i + 0.5) * p, j * p, s, 0, (1 - u * u) * (j ? 0.7 : 0.95)); }
    g.restore();
  },
  air(o, f, x, y, g) {
    const cu = tzCubo(), low = OPT.fx === 'bajo'; g.save();
    if (o.k === 'tzdes') {
      const C = Math.cos(o.a), Z = Math.sin(o.a), im = o.q && o.q.c ? tzFoto(o.q.c) : null, N = low ? 6 : 9, w = 168 / N, W = w / 2;
      if (im) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const X = (i + 0.5 - N / 2) * W, Y = (j + 0.5 - N / 2) * W, d = Math.hypot(X, Y); if (d > 25) continue;
        const h = srnd(i * 11 + j, 6111), h2 = srnd(i * 11 + j, 6112), t0 = tzSale(X, h), px = x + X * C - Y * Z, py = y + X * Z + Y * C;   // empieza por la espalda y corre hacia delante
        if (f < t0) { g.save(); g.translate(px, py); g.rotate(o.a); g.globalAlpha = 1; g.drawImage(im, i * w, j * w, w, w, -W / 2, -W / 2, W, W); g.restore(); continue; }
        const u = (f - t0) / tzVuela(h); if (u >= 1) continue; const e = u * u * (3 - 2 * u), sg = (h2 - 0.5) * 2, al = 1, qx = o.q ? (o.q.x - o.x - o.L * C) * e : 0, qy = o.q ? (o.q.y - o.y - o.L * Z) * e : 0;   // vuela por el carril y se abre a los lados a mitad de camino
        const l = o.L * e, s2 = Y + sg * 26 * Math.sin(u * Math.PI), z = 1 + 0.5 * Math.sin(u * Math.PI); tzPon(g, cu, x + (X + l) * C - s2 * Z + qx, y + (X + l) * Z + s2 * C + qy, W * (1.12 - 0.5 * u * u) * z, o.a + sg * Math.sin(u * Math.PI) * 2.4, al); }
      const b = Math.max(0, 1 - f * 4); if (b) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = b * 0.8; g.drawImage(cdSoft('90,235,255'), x - 46, y - 46, 92, 92); }
      const m = (f - 0.5) / 0.45; if (m > 0 && m < 1) { g.globalCompositeOperation = 'lighter'; const q = o.q || o, ex = x + o.L * C, ey = y + o.L * Z, r = 26 + 26 * rkOut(m); g.globalAlpha = (1 - m) * 0.9; g.drawImage(cdSoft('70,225,255'), ex - r * 1.2, ey - r * 1.2, r * 2.4, r * 2.4); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + 0.2, d = r * (1.15 - 0.2 * srnd(i, 6113)); tzPon(g, tzLosa(), ex + Math.cos(a) * d, ey + Math.sin(a) * d, 4.6 * (1 - m), a, 1 - m); } }
    } else if (o.k === 'tzcorte') {   // al enemigo que atraviesa se le saltan unos cubos y le queda el corte encendido
      const n = low ? 5 : 10, v = rkOut(f); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 1 - f * 2.2); g.strokeStyle = '#c8fbff'; g.lineWidth = 7 * (1 - f); const l = o.s * 1.7; efPua(g, x - Math.cos(o.a) * l, y - Math.sin(o.a) * l, x + Math.cos(o.a) * l, y + Math.sin(o.a) * l); g.restore();
      for (let i = 0; i < n; i++) { const h = srnd(i, 6121 + Math.round(o.x) % 50), a = o.a + (h - 0.5) * 2.6, d = o.s * 0.4 + (20 + 44 * srnd(i, 6122)) * v; tzPon(g, cu, x + Math.cos(a) * d, y + Math.sin(a) * d, (5 + 6 * srnd(i, 6123)) * (1 - f * 0.7), a + f * 7 * (h - 0.5), f > 0.6 ? (1 - f) / 0.4 : 1); }
    }
    g.restore();
  },
});

function alRato(g, x, y, r, k, col, al, low) {   // cuánto le queda a una mejora: corona de cuentas talladas que se apagan una a una, con la que toca encendida
  if (k <= 0 || al <= 0) return; const N = 28, S = 48, cu = efEstHoja('cuenta' + col, S, (q, H) => {   // rombo con cuatro facetas y halo
    const a = H * 0.74, b = H * 0.4, F = (P, c) => { q.fillStyle = c; q.beginPath(); for (const p of P) q.lineTo(p[0], p[1]); q.closePath(); q.fill(); }; q.shadowColor = col; q.shadowBlur = H * 0.42; F([[a * 1.12, 0], [0, b * 1.25], [-a * 1.12, 0], [0, -b * 1.25]], shade(col, -0.62)); q.shadowBlur = 0;
    F([[-a, 0], [0, -b], [0, 0]], shade(col, 0.62)); F([[0, -b], [a, 0], [0, 0]], shade(col, 0.22)); F([[a, 0], [0, b], [0, 0]], shade(col, -0.3)); F([[0, b], [-a, 0], [0, 0]], col); F([[-a * 0.5, -b * 0.1], [-a * 0.1, -b * 0.62], [a * 0.06, -b * 0.5], [-a * 0.2, -b * 0.06]], 'rgba(255,255,255,.85)'); });
  const v = k * N, n = Math.ceil(v); g.save(); g.translate(x, y);
  for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + (i + 0.5) * TAU / N, gr = i % 7 === 3 ? 1.3 : 1, viva = i < n, ult = i === n - 1, u = ult ? v - (n - 1) : 1, z = r * 0.155 * gr * (viva ? 0.55 + 0.45 * u : 0.4) * (ult ? 1 + 0.25 * Math.sin(game.t * 16) : 1); g.save(); g.rotate(a); g.translate(r + (ult ? (1 - u) * 5 : 0), 0); g.rotate(Math.PI / 2);
    if (viva) { g.globalAlpha = al * (ult ? 0.4 + 0.6 * u : 1); g.drawImage(cu, -z, -z, z * 2, z * 2); if (ult && !low) { g.globalCompositeOperation = 'lighter'; g.drawImage(cdSoft('255,255,255'), -z * 1.1, -z * 1.1, z * 2.2, z * 2.2); } }
    else { g.globalAlpha = al * 0.4; g.fillStyle = '#060a18'; g.beginPath(); g.ellipse(0, 0, z * 0.7, z * 0.38, 0, 0, TAU); g.fill(); } g.restore(); }
  g.restore();
}
// ---------------------------------------------------------------- Capitán América
function cgSello() {   // el escudo hecho de luz: aros cepillados y la estrella con sus facetas
  return efEstHoja('cgsello', 512, (q, h) => {
    const R = h * 0.94, B = [[1, '#ff5a5a', '#c21f2c'], [0.78, '#ffffff', '#c9d8ee'], [0.56, '#ff5a5a', '#c21f2c'], [0.36, '#5aa2ff', '#1d4fc4']];
    for (const [k, a, b] of B) { const G = q.createRadialGradient(0, 0, R * k * 0.55, 0, 0, R * k); G.addColorStop(0, b); G.addColorStop(0.75, a); G.addColorStop(1, b); q.fillStyle = G; q.beginPath(); q.arc(0, 0, R * k, 0, TAU); q.fill(); }
    q.globalCompositeOperation = 'overlay'; for (let i = 0; i < 300; i++) { const a = srnd(i, 6201) * TAU, r = R * (0.37 + 0.62 * srnd(i, 6202)); q.strokeStyle = srnd(i, 6203) < 0.5 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,20,.2)'; q.lineWidth = 1 + 2 * srnd(i, 6204); q.beginPath(); q.arc(0, 0, r, a, a + 0.15 + 0.5 * srnd(i, 6205)); q.stroke(); }   // metal cepillado
    for (let i = 0; i < 4; i++) { q.save(); q.rotate(i * TAU / 4 + 0.7); const G = q.createLinearGradient(0, -R * 0.3, 0, R * 0.3); G.addColorStop(0, 'rgba(255,255,255,0)'); G.addColorStop(0.5, 'rgba(255,255,255,.5)'); G.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = G; q.beginPath(); q.moveTo(0, 0); q.arc(0, 0, R, -0.24, 0.24); q.fill(); q.restore(); }
    q.globalCompositeOperation = 'source-over'; for (const k of [1, 0.78, 0.56, 0.36]) { q.strokeStyle = 'rgba(10,18,50,.42)'; q.lineWidth = 4; q.beginPath(); q.arc(0, 0, R * k, 0, TAU); q.stroke(); }
    for (let i = 0; i < 10; i++) { const p = j => { const a = -Math.PI / 2 + j * Math.PI / 5, r = R * (j % 2 ? 0.135 : 0.335); return [Math.cos(a) * r, Math.sin(a) * r]; }, A = p(i), C = p(i + 1); q.fillStyle = i % 2 ? '#ffffff' : '#cfdcf2'; q.beginPath(); q.moveTo(0, 0); q.lineTo(...A); q.lineTo(...C); q.closePath(); q.fill(); }
  });
}
function cgPunta() {   // una de las cinco puntas de la estrella del escudo, tallada en dos planos: apunta hacia arriba y nace en el centro
  return efEstHoja('cgpunta', 256, (q, h) => { const R = h * 0.94, p = (d, k) => [Math.sin(d) * R * k, -Math.cos(d) * R * k], A = p(-Math.PI / 5, 0.42), B = p(0, 1), D = p(Math.PI / 5, 0.42), cara = (P1, c0, c1) => { const l = q.createLinearGradient(0, 0, 0, -R); l.addColorStop(0.1, c0); l.addColorStop(1, c1); q.fillStyle = l; q.beginPath(); q.moveTo(0, 0); q.lineTo(...P1); q.lineTo(...B); q.closePath(); q.fill(); };
    q.lineJoin = 'round'; q.lineCap = 'round'; q.save(); q.shadowColor = 'rgba(70,140,255,1)'; q.shadowBlur = 16; q.strokeStyle = '#2f6fe0'; q.lineWidth = 12; q.beginPath(); q.moveTo(...A); q.lineTo(...B); q.lineTo(...D); q.stroke(); q.restore(); cara(A, '#163a96', '#5b9bff'); cara(D, '#0c2468', '#2a5fd0');
    const k = 0.84, a = A.map(v => v * k), b = B.map(v => v * k), d = D.map(v => v * k); q.strokeStyle = 'rgba(190,220,255,.55)'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(...a); q.lineTo(...b); q.lineTo(...d); q.stroke(); q.strokeStyle = 'rgba(210,232,255,.7)'; q.lineWidth = 1.4; q.beginPath(); q.moveTo(0, 0); q.lineTo(...B); q.stroke();
    q.strokeStyle = '#ffffff'; q.lineWidth = 6; q.beginPath(); q.moveTo(...A); q.lineTo(...B); q.lineTo(...D); q.stroke(); q.strokeStyle = '#ff4658'; q.lineWidth = 2; q.stroke(); });
}
function cgEstrella(g, R, al, abre = 0, viva = 5) {   // las cinco puntas juntas; abre: se separan hacia fuera; viva: cuántas siguen encendidas (la que toca se va apagando)
  const im = cgPunta(), s = R / 0.94; for (let i = 0; i < 5; i++) { const v = clamp(viva - i, 0, 1); g.save(); g.rotate(i * TAU / 5); g.translate(0, -abre * (1 + 0.3 * (i % 2))); g.globalAlpha = al * (0.16 + 0.84 * v); g.drawImage(im, -s, -s, s * 2, s * 2); g.restore(); }
}
function cgGrito(Q, R) {
  kfx({ k: 'cgsello', x: Q.x, y: Q.y, R, life: 1.25 }); rfx({ k: 'cgalza', x: Q.x, y: Q.y, q: Q, R, life: 0.95 });
  for (const T of players) if (!T.dead && d2(T.x, T.y, Q.x, Q.y) < 400 * 400) kfx({ k: 'cgaliado', x: T.x, y: T.y, q: T, life: 5 });
  game.shake = Math.max(game.shake, 4);
}
aiReg('cg', {
  ground(o, f, x, y, g) {
    const low = OPT.fx === 'bajo'; g.save();
    if (o.k === 'cgsello') {   // se planta de golpe, late y al irse se abre hacia fuera como un eco
      const p = clamp(f * 5.5, 0, 1), R = o.R * 0.46 * rkBack(p), al = Math.min(1, (1 - f) * 1.7);   // la estrella del escudo hecha de luz: azul y blanca, para que nadie la tome por un aviso de peligro
      g.globalAlpha = 0.6 * al; g.drawImage(cdSoft('36,92,220'), x - R * 1.5, y - R * 1.5, R * 3, R * 3); g.save(); g.translate(x, y); g.rotate(0.9 * (1 - rkOut(p)) + f * 0.12); cgEstrella(g, R, al * 0.8, 46 * Math.max(0, (f - 0.5) / 0.5) ** 2); g.restore();
      const b = 1 - Math.abs(f - 0.14) / 0.14; if (b > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = b * 0.75; g.drawImage(cdSoft('205,225,255'), x - R * 1.25, y - R * 1.25, R * 2.5, R * 2.5); }
      g.globalCompositeOperation = 'source-over'; for (let i = 0; i < (low ? 2 : 3); i++) { const u = (f - 0.08 - i * 0.1) / 0.42; if (u > 0 && u < 1) efOnda(g, x, y, 400 * (0.24 + 0.76 * rkOut(u)), u, ['#3b7ff0', '#dfe9ff', '#4d92ff'][i], (1 - u) * 0.95, low); }
    } else if (o.k === 'cgaliado') {   // estrella de luz bajo los pies de quien ha recibido el grito, mientras le dura
      const T = o.q; if (!T || T.dead) { g.restore(); return; } const tt = o.t, al = Math.min(1, tt * 4, (o.life - tt) * 1.6), X = x + (T.x - o.x), Y = y + (T.y - o.y), R = 38 * rkBack(Math.min(1, tt * 3.4)) * (1 + 0.04 * Math.sin(tt * 6));
      g.globalAlpha = 0.55 * al; g.drawImage(cdSoft('24,66,190'), X - R * 1.35, Y - R * 1.35, R * 2.7, R * 2.7); g.save(); g.translate(X, Y); g.rotate(tt * 0.5); cgEstrella(g, R * 1.3, al * (tt > o.life - 1 ? 0.7 + 0.3 * Math.cos(tt * 14) : 1), 0, 5 * (1 - tt / o.life)); g.restore();   // cada punta dura un segundo: se ve de un vistazo cuánto queda
      if (!low) for (let i = 0; i < 3; i++) { const u = (tt * 0.8 + i / 3) % 1, a = i * 2.4 + Math.floor(tt * 0.8 + i / 3) * 1.7; g.globalAlpha = al * Math.sin(u * Math.PI); efEstrella5(g, X + Math.cos(a) * (26 + 6 * u), Y + Math.sin(a) * 26 - 24 * u, 4.2, a + tt, al * Math.sin(u * Math.PI)); }
    }
    g.restore();
  },
  air(o, f, x, y, g) {   // el escudo en alto, más grande por estar más cerca de la cámara, y el grito en ráfagas de aire
    const Q = o.q, X = Q ? x + (Q.x - o.x) : x, Y = Q ? y + (Q.y - o.y) : y, sube = f < 0.16 ? rkBack(f / 0.16) : f > 0.72 ? 1 - (f - 0.72) / 0.28 : 1, R = 15 + 13 * sube, low = OPT.fx === 'bajo'; if (sube <= 0) return; g.save();
    if (f < 0.6) { g.save(); g.translate(X, Y); efHaces(g, 118, low ? 8 : 16, '255,255,255', '90,150,255', 0.75 * (1 - f / 0.6), f * 1.2); g.restore(); }
    g.globalAlpha = 0.34 * sube; g.drawImage(cdSoft('0,0,10'), X + 9 - R * 1.3, Y + 13 - R * 1.3, R * 2.6, R * 2.6);
    g.globalAlpha = Math.min(1, sube * 1.4); g.drawImage(cgSello(), X - R, Y - R, R * 2, R * 2); g.strokeStyle = '#0d1840'; g.lineWidth = 1.6; g.beginPath(); g.arc(X, Y, R * 0.95, 0, TAU); g.stroke();
    const b = clamp((f - 0.12) / 0.3, 0, 1); if (b > 0 && b < 1) { g.save(); g.beginPath(); g.arc(X, Y, R * 0.94, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9; const c = X - R * 1.6 + b * R * 3.2; g.drawImage(cdSoft('255,255,255'), c - 9, Y - R * 1.4, 18, R * 2.8); g.restore(); }
    for (let i = 0, n = low ? 5 : 10; i < n; i++) { const a = i * TAU / n + 0.3, d = 34 + 120 * rkOut(f) * (0.7 + 0.5 * srnd(i, 6221)); efEstrella5(g, X + Math.cos(a) * d, Y + Math.sin(a) * d, (5 + 4 * srnd(i, 6222)) * (1 - f * 0.4), a + f * 5, (1 - f) * Math.min(1, f * 8)); }
    g.restore();
  },
});

// ---------------------------------------------------------------- Mario: el champiñón sale de un bloque y al comérselo crece a tirones; sigue grande mientras pega más
function maCrece(Q) {   // cuánto se agranda su dibujo (el cuerpo que choca no cambia). Sale de champT, que viaja al invitado
  if (!Q.champT) return 1; const t = game.t - Q.champT; if (t < 0.62 || t > 5.3) return 1; const G = 1.52;
  if (t < 1.1) return [1.2, 1, 1.34, 1.1, G, 1.2, G][Math.min(6, Math.floor((t - 0.62) / 0.069))]; if (t > 4.8) return Math.floor((t - 4.8) / 0.085) % 2 ? 1 : 1.36; return G + 0.015 * Math.sin(t * 9);
}
function maBloque() {   // bloque dorado con remaches y canto en sombra
  return efEstHoja('mabloque', 128, (q, h) => {
    const s = h * 0.78, caja = (k, r) => { q.beginPath(); q.moveTo(-k + r, -k); q.arcTo(k, -k, k, k, r); q.arcTo(k, k, -k, k, r); q.arcTo(-k, k, -k, -k, r); q.arcTo(-k, -k, k, -k, r); q.closePath(); }; q.fillStyle = '#4a2206'; caja(s, 13); q.fill();
    let G = q.createLinearGradient(-s, -s, s, s); G.addColorStop(0, '#fff0a0'); G.addColorStop(0.35, '#ffc22e'); G.addColorStop(1, '#c86a08'); q.fillStyle = G; caja(s * 0.92, 11); q.fill();
    G = q.createLinearGradient(-s, -s, s, s); G.addColorStop(0, '#f7a81c'); G.addColorStop(1, '#ffcf4c'); q.fillStyle = G; caja(s * 0.76, 8); q.fill();
    for (const a of [-1, 1]) for (const b of [-1, 1]) { q.fillStyle = '#7a3a08'; q.beginPath(); q.arc(a * s * 0.62 + 1.5, b * s * 0.62 + 1.5, 5, 0, TAU); q.fill(); q.fillStyle = '#ffe58a'; q.beginPath(); q.arc(a * s * 0.62, b * s * 0.62, 4, 0, TAU); q.fill(); }
    q.font = `900 ${Math.round(s * 1.28)}px Inter, Segoe UI, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.fillStyle = '#7a3a08'; q.fillText('?', 4, 9); q.fillStyle = '#fffbe6'; q.fillText('?', 0, 5);
    q.globalAlpha = 0.4; q.fillStyle = '#fff'; q.beginPath(); q.moveTo(-s * 0.8, -s * 0.8); q.lineTo(s * 0.2, -s * 0.8); q.lineTo(-s * 0.8, s * 0.2); q.closePath(); q.fill();
  });
}
aiReg('mh', { ground(o, f, x, y, g) {   // mientras sigue grande: calor rojo y dorado bajo los pies, chispas que suben y el arco de lo que le queda
  const Q = o.q; if (!Q || Q.dead || !Q.champT || o.t < 0.62) return; const t = o.t, X = Q.x - o.x + x, Y = Q.y - o.y + y, low = OPT.fx === 'bajo', fin = t > o.life - 1.1, al = Math.min(1, (t - 0.62) * 4, (o.life - t) * 3) * (fin ? 0.5 + 0.5 * Math.cos(t * 18) : 1), R = 60 + 3 * Math.sin(t * 7); if (al <= 0) return; g.save();
  g.globalAlpha = 0.55 * al; g.drawImage(cdSoft('190,30,16'), X - R * 1.25, Y - R * 1.25, R * 2.5, R * 2.5); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * al; g.drawImage(cdSoft('255,170,60'), X - R, Y - R, R * 2, R * 2); g.globalCompositeOperation = 'source-over';
  for (let i = 0, n = low ? 3 : 7; i < n; i++) { const v = (t * 0.9 + i / n) % 1, k = Math.floor(t * 0.9 + i / n), a = i * 2.4 + k * 1.7, d = 40 + 16 * srnd(i, k + 640); efEstrella5(g, X + Math.cos(a) * d, Y + Math.sin(a) * d - 26 * v, 6.5 * Math.sin(v * Math.PI), a + t * 2, al); }
  alRato(g, X, Y, 52, 1 - (t - 0.62) / (o.life - 0.62), '#ffb52e', al, low); g.restore();
}, air(o, f, x, y, g) {
  const Q = o.q || o, X = Q.x - o.x + x, Y = Q.y - o.y + y, t = f * o.life, low = OPT.fx === 'bajo'; g.save();
  const na = rkBack(clamp(t / 0.14, 0, 1)), va = clamp((t - 0.5) / 0.22, 0, 1), bote = t > 0.16 && t < 0.34 ? Math.sin((t - 0.16) / 0.18 * Math.PI) * 11 : 0, bx = X - 74, by = Y + 4 - bote, s = 26 * na * (1 + 0.25 * va);
  if (va < 1) { g.globalAlpha = 0.3 * (1 - va); g.drawImage(cdSoft('0,0,10'), bx - s * 1.2 + 8, Y + 4 - s * 1.2 + 12, s * 2.4, s * 2.4); g.globalAlpha = 1 - va; g.drawImage(maBloque(), bx - s, by - s, s * 2, s * 2); }
  if (t > 0.18 && t < 0.66) { const u = (t - 0.18) / 0.48, k = u < 0.45 ? u / 0.45 : 1, w = clamp((u - 0.45) / 0.55, 0, 1), mx = bx + 30 * k + (X - bx - 30) * w * w, my = Y + 2 - 34 * Math.sin(k * Math.PI / 2) * (1 - w * w), z = 42 * rkBack(Math.min(1, u * 3)) * (1 - 0.72 * Math.max(0, w - 0.55) / 0.45); g.globalAlpha = 1; efPieza(g, 2, mx, my, z, Math.sin(t * 22) * 0.22, 1, 0.6); }
  if (t > 0.6) { const v = clamp((t - 0.6) / 0.6, 0, 1); if (v < 1) { efOnda(g, X, Y, 30 + 66 * rkOut(v), v, '#ffcf5a', 0.95 * (1 - v), low); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7 * (1 - v); g.drawImage(cdSoft('255,96,70'), X - 62, Y - 62, 124, 124); g.globalCompositeOperation = 'source-over'; } }
  for (let i = 0, n = low ? 6 : 14; i < n; i++) { const w = clamp((t - 0.16 - (i % 2 ? 0.44 : 0) - 0.02 * i) / 0.5, 0, 1); if (w <= 0 || w >= 1) continue; const b = i * 2.4, d = (i % 2 ? 24 : 16) + 46 * rkOut(w), px = (i % 2 ? X : bx) + Math.cos(b) * d, py = (i % 2 ? Y : by) + Math.sin(b) * d; efEstrella5(g, px, py, 7 * Math.sin(Math.PI * w), b + w * 4, 1); }
  g.restore();
} });

// ---------------------------------------------------------------- piezas comunes: la cola curva de algo que gira y el filo recto de una estocada
function alCola(g, x, y, r, a, barre, w, col, al) {   // media luna muy fina: punta deshecha atrás y cuerpo junto a lo que se mueve; cuerpo oscuro, color y nervio claro
  const n = Math.max(10, Math.ceil(barre * 13)), cap = (k, c, q) => { const A = [], B = []; for (let i = 0; i <= n; i++) { const u = i / n, b = a - barre * (1 - u), h = w * k * u * u * (u > 0.93 ? (1 - u) / 0.07 : 1); A.push([x + Math.cos(b) * (r + h), y + Math.sin(b) * (r + h)]); B.push([x + Math.cos(b) * (r - h), y + Math.sin(b) * (r - h)]); } g.globalAlpha = al * q; g.fillStyle = c; g.beginPath(); for (const p of A) g.lineTo(p[0], p[1]); for (const p of B.reverse()) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); };
  g.save(); g.globalCompositeOperation = 'source-over'; cap(1.5, shade(col, -0.6), 0.4); cap(1, col, 0.8); cap(0.36, '#ffffff', 0.9); g.restore();
}
function alYoyos(g, x, y, R, t, al) {   // Rotación infinita: cinco yoyós de acero en dos coronas; el hilo tenso va hasta el centro y el rastro sigue la curva
  const low = OPT.fx === 'bajo', na = rkBack(Math.min(1, t / 0.35)); for (const [r, n, v, s, d0] of [[0.9, 3, 7.2, 21, 0], [0.52, 2, 9.4, 17, 1]]) for (let i = 0; i < n; i++) { const a = t * v + i * TAU / n + d0, d = R * r * na; alCola(g, x, y, d, a - 0.06, low ? 0.7 : 1.25, s * 0.5, '#5b9bff', al * 0.9); efYoyo(g, x + Math.cos(a) * d, y + Math.sin(a) * d, s, t * 2 + i, x, y, al); }
}
function alFilo(g, x0, y0, x1, y1, w, col, u, sem) {   // tajo recto de lado a lado: entra de golpe, se afina y al final se parte en astillas de luz
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, a = Math.atan2(y1 - y0, x1 - x0), en = Math.min(1, u * 7), al = Math.min(1, (1 - u) * 1.8), k = w * (1 - 0.75 * u) * en, n = 18;
  g.save(); g.translate(x0, y0); g.rotate(a);
  const hoja = (h, d, q, c, i0, i1) => { g.globalAlpha = al * q; g.fillStyle = c; g.beginPath(); for (let i = 0; i <= n; i++) { const v = i / n; g.lineTo(L * (i0 + (i1 - i0) * v), d - h * Math.pow(Math.sin(Math.PI * v), 0.7) * (0.55 + 0.45 * v) * (0.86 + 0.14 * srnd(i, sem))); } for (let i = n; i >= 0; i--) { const v = i / n; g.lineTo(L * (i0 + (i1 - i0) * v), d + h * 0.8 * Math.pow(Math.sin(Math.PI * v), 0.7) * (0.55 + 0.45 * v)); } g.closePath(); g.fill(); };
  hoja(k * 1.45, 1.5, 0.45, shade(col, -0.65), -0.04, 1.06); hoja(k, 0, 0.95, col, 0, 1.03); hoja(k * 0.42, 0, 1, '#ffffff', 0.05, 1);
  for (let i = 0; i < (OPT.fx === 'bajo' ? 4 : 9); i++) { const v = srnd(i, sem + 1), s = srnd(i, sem + 2) < 0.5 ? -1 : 1, d = s * (w * 0.8 + 30 * rkOut(u) * srnd(i, sem + 3)), l = (14 + 34 * srnd(i, sem + 4)) * (1 - u); g.globalAlpha = al; g.strokeStyle = i % 3 ? col : '#ffffff'; g.lineWidth = 3.2 * (1 - u); efPua(g, L * v + 40 * u + l, d, L * v + 40 * u - l, d * 0.8); }
  g.restore();
}

// ---------------------------------------------------------------- vuelta entera con el arma: la hoja grande barre el círculo y tres filos finos se cierran detrás de ella
const AL_ARMA = { segador: 0, explorador: 1 };   // qué pieza de fx-lanza usa cada uno
function alGrande(Q, s) { return !!(s && s.arc > 5.5 && AL_ARMA[Q.c.id] !== undefined && !Q.c.skin && artGet('fx-lanza')); }
function alGiro(g, Q, x, y, R, cur, barrido, dir, f, col, al) {
  const i = AL_ARMA[Q.c.id], L = R - 16, sale = Math.min(1, 0.55 + f * 5) * (f > 0.72 ? 1 - (f - 0.72) * 1.6 : 1), low = OPT.fx === 'bajo', b = Math.min(barrido, 3.6) * (f < 0.45 ? 1 : Math.max(0, 1 - (f - 0.45) / 0.5)); g.save();
  efTajo(g, x, y, R, cur, Math.min(barrido, 2.2), dir, Math.min(0.95, 0.2 + f), col, al * 0.6);
  if (b > 0.1) for (const [r, w, k] of low ? [[1, 11, 1]] : [[1, 11, 1], [0.8, 6, 0.72], [0.6, 4, 0.5]]) if (dir > 0) alCola(g, x, y, R * r - w * 0.4, cur, b * k, w, col, al); else { g.save(); g.translate(x, y); g.scale(1, -1); alCola(g, 0, 0, R * r - w * 0.4, -cur, b * k, w, col, al); g.restore(); }
  const pon = (a, q, s) => { g.save(); if (dir * (i ? 1 : -1) < 0) { g.translate(x, y); g.scale(1, -1); g.translate(-x, -y); a = -a; } efPieza(g, i, x + Math.cos(a) * (L * sale * 0.5 + 10), y + Math.sin(a) * (L * sale * 0.5 + 10), L * sale, a, q, s); g.restore(); }, v = Math.min(1, (1 - f) * 3.2);
  if (!low && f < 0.45) for (let k = 3; k > 0; k--) pon(cur - dir * k * 0.16, 0.17 * v, 0); pon(cur, v, 1); g.restore();
}

// ---------------------------------------------------------------- Mechamaru: el robot cae del cielo visto desde arriba (grande y lejos de su sombra al principio, a su tamaño al tocar suelo)
function mmBaja(g, x, y, f, t) {
  const e = f * f, z = 1 - e, low = OPT.fx === 'bajo', px = x - 40 * z, py = y - 92 * z, s = 62 * (1 + 1.15 * z);
  g.save(); g.globalAlpha = 0.18 + 0.42 * e; const w = 34 + 34 * z; g.drawImage(cdSoft('6,10,20'), x - w, y - w * 0.92, w * 2, w * 1.84);   // sombra que se recoge
  if (f > 0.3) for (let i = 0; i < (low ? 5 : 10); i++) { const u = (t * 2.6 + srnd(i, 8401)) % 1, a = i * 2.4, d = 22 + 74 * u; efBocanada(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 46, 0.25 + u * 0.7, null, (f - 0.3) * 0.62 * (1 - u), i); }   // el chorro levanta polvo
  g.globalCompositeOperation = 'lighter'; const q = 46 + 60 * e; g.globalAlpha = 0.55 * e; g.drawImage(cdSoft(MM_BLUE), x - q, y - q, q * 2, q * 2); g.restore();
  const M = efEstHoja('mmpista', 220, (q, H) => { const R = H * 0.8; q.lineCap = 'round'; q.lineJoin = 'round'; for (const [w, c] of [[17, 'rgba(4,14,34,.75)'], [10, '#1c84f0'], [4, '#d6f1ff']]) { q.strokeStyle = c; q.lineWidth = w; for (let i = 0; i < 4; i++) { q.save(); q.rotate(i * TAU / 4); q.beginPath(); q.moveTo(R * 0.72, -R * 0.42); q.lineTo(R * 0.72, -R * 0.72); q.lineTo(R * 0.42, -R * 0.72); q.moveTo(R * 0.44, -R * 0.12); q.lineTo(R * 0.32, 0); q.lineTo(R * 0.44, R * 0.12); q.stroke(); q.restore(); } } }), m = 118 - 62 * rkOut(Math.min(1, f * 1.4));   // pista de aterrizaje: cuatro escuadras y flechas que se cierran sobre el punto exacto
  g.save(); g.translate(x, y); g.rotate((1 - f) * 0.8); g.globalAlpha = Math.min(1, f * 8); g.drawImage(M, -m, -m, m * 2, m * 2); g.restore();
  for (const [a, b] of [[2.2, 1], [-2.2, 1], [0.9, 0.8], [-0.9, 0.8]]) efLengua(g, 'azul', px + Math.cos(a) * s * 0.3, py + Math.sin(a) * s * 0.3, s * (0.42 + 0.1 * Math.sin(t * 46 + a * 5)) * b, a, t + a, 0.95 * Math.min(1, z * 3 + 0.25));
  return efEnser(g, 'robot', px, py, s, -1.57 + z * 1.6);
}

// ---------------------------------------------------------------- Ryu: Hadouken con cuerpo, llamas que se quedan atrás y hebras que giran a su alrededor
function ryHadou(g, b, x, y, a) {
  const osc = b.color === '#a855f7', col = osc ? '#a24bff' : '#3f8bff', tono = osc ? 'morado' : 'azul', r = b.r * 1.55, t = game.t, low = OPT.fx === 'bajo', n = low ? 3 : 5;
  g.save(); for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2, d = a + Math.PI + k * 0.34; efLengua(g, tono, x + Math.cos(a + 1.57) * k * r * 0.42, y + Math.sin(a + 1.57) * k * r * 0.42, r * (3 - Math.abs(k) * 0.55 + 0.35 * Math.sin(t * 30 + i * 2)), d - k * 0.3, t * 1.3 + i * 0.21, 0.92, i % 2 === 1); }
  g.globalAlpha = 0.6; g.drawImage(cdSoft(osc ? '60,8,120' : '8,40,140'), x - r * 1.7, y - r * 1.7, r * 3.4, r * 3.4); efBola(g, x, y, r * 1.12, col, 1, t * 9, b.seed || 3);
  g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#eaf6ff'; g.lineCap = 'round'; for (let i = 0; i < (low ? 2 : 4); i++) { const p = t * (13 + i * 2) + i * 1.7; g.save(); g.rotate(i * 0.8); g.scale(1, 0.42 + 0.14 * i); g.globalAlpha = 0.85; g.lineWidth = Math.max(1.6, r * 0.13); efCurvo(g, 0, 0, r * (1.18 + i * 0.1), p, p + 2.1); g.restore(); }
  g.globalAlpha = 1; g.drawImage(cdSoft('255,255,255'), r * 0.1 - r * 0.62, -r * 0.62, r * 1.24, r * 1.24); g.restore();
}

// ---------------------------------------------------------------- Shadow: Control del tiempo. Siete esmeraldas salen de él, un reloj enorme frena en seco y todo lo parado queda bajo cristal
const SH_GEMA = ['#3fd66b', '#ffd23f', '#4aa8ff', '#ff4d4d', '#b46bff', '#eef4ff', '#3fe0d8'];
function shGema(g, x, y, r, col, rot, al) {   // esmeralda del Caos: talla redonda con mesa y ocho facetas, luz de arriba a la izquierda
  g.save(); g.translate(x, y); g.globalAlpha *= al; g.drawImage(cdSoft(efRGB(col)), -r * 2.1, -r * 2.1, r * 4.2, r * 4.2); g.rotate(rot);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8, b = a + TAU / 8, m = a + TAU / 16 + rot, l = -Math.cos(m - 0.785) * 0.42 + 0.02; g.fillStyle = shade(col, l); g.strokeStyle = shade(col, -0.6); g.lineWidth = 0.7; g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(b) * r, Math.sin(b) * r); g.lineTo(Math.cos(b) * r * 0.55, Math.sin(b) * r * 0.55); g.lineTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = shade(col, 0.42); g.beginPath(); for (let i = 0; i < 8; i++) g.lineTo(Math.cos(i * TAU / 8) * r * 0.56, Math.sin(i * TAU / 8) * r * 0.56); g.closePath(); g.fill(); g.rotate(-rot); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-r * 0.2, -r * 0.24, r * 0.26, r * 0.12, -0.7, 0, TAU); g.fill(); g.restore();
}
function shReloj(g, o, x, y) {   // suelo: el reloj nace, las agujas frenan a tirones hasta pararse y al final corren y se borra
  const t = o.t, L = o.life, R = 190 * rkOut(Math.min(1, t / 0.32)), al = Math.min(1, t * 6, (L - t) * 3.2), para = Math.min(1, t / 0.62), g0 = 1 - (1 - para) ** 3, sal = Math.max(0, t - (L - 0.32)) / 0.32, tic = g0 * 5.4 + sal * sal * 9;
  if (al <= 0) return; g.save(); g.globalAlpha = 0.5 * al; g.drawImage(cdSoft('34,26,4'), x - R * 1.35, y - R * 1.35, R * 2.7, R * 2.7); g.restore();
  efMandala(g, x, y, R, 0.06 * tic, al, '240,190,40', 'esfera'); efAguja(g, x, y, R * 0.5, 9, tic * 0.32 - 1.9, '255,214,90', al); efAguja(g, x, y, R * 0.76, 7, tic * 2.1 - 0.6, '255,232,150', al);
}
function shParado(g, e, x, y, k, i, al) {   // bloque de cristal ámbar sobre cada enemigo parado: facetas irregulares, canto claro y polvo suspendido
  const r = (e.r + 11) * k, n = 7, P = []; for (let j = 0; j < n; j++) { const a = j * TAU / n + srnd(i, 8411) * 3, d = r * (0.94 + 0.24 * srnd(j + i * 7, 8412)); P.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
  g.save(); const cx = x - r * 0.12, cy = y - r * 0.16; for (let j = 0; j < n; j++) { const A = P[j], B = P[(j + 1) % n], m = Math.atan2((A[1] + B[1]) / 2 - y, (A[0] + B[0]) / 2 - x), l = -Math.cos(m - 0.785); g.globalAlpha = al * (0.3 + 0.16 * Math.abs(l)); g.fillStyle = l > 0 ? '#fff0b0' : '#b87a10'; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(cx, cy); g.closePath(); g.fill(); }
  g.globalAlpha = al; g.lineJoin = 'round'; g.beginPath(); for (const p of P) g.lineTo(p[0], p[1]); g.closePath(); g.strokeStyle = 'rgba(74,44,4,.8)'; g.lineWidth = 3.4; g.stroke(); g.strokeStyle = '#ffe9a0'; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; efPua(g, x - r * 0.62, y - r * 0.12, x - r * 0.1, y - r * 0.64); g.restore();
}
aiReg('sh', {
  ground(o, f, x, y, g) { if (o.k === 'shreloj') shReloj(g, o, x, y); },
  air(o, f, x, y, g) {
    if (o.k !== 'shtiempo') return; const t = o.t, L = o.life, low = OPT.fx === 'bajo', cx = o.x - x, cy = o.y - y; let i = 0;
    const al = Math.min(1, (L - t) * 5); for (const e of enemies) if (!e.dead && e.stun > 0 && d2(e.x, e.y, o.x, o.y) < 540 * 540) { const d = Math.hypot(e.x - o.x, e.y - o.y), w = clamp((t - 0.08 - d / 1500) / 0.16, 0, 1); i++; if (w > 0 && cdSee(e.x, e.y, 60)) shParado(g, e, e.x - cx, e.y - cy, 0.7 + 0.3 * rkBack(w), i, w * al); }
    if (t < 0.55) { const u = t / 0.55; efOnda(g, x, y, 500 * rkOut(u), u, '#ffd23f', 0.8 * (1 - u)); }
    g.save(); if (!low) for (let j = 0; j < 26; j++) { const a = j * 2.4, d = 50 + 330 * srnd(j, 8421), w = clamp(t * 4 - d / 400, 0, 1), s = (2 + 2.6 * srnd(j, 8422)) * w; g.globalAlpha = 0.85 * al * w; g.fillStyle = j % 3 ? '#ffe9a0' : '#ffffff'; g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.rotate(srnd(j, 8423) * 3); g.fillRect(-s, -s * 0.5, s * 2, s); g.restore(); }   // polvo colgado en el aire
    g.restore(); g.globalAlpha = 1; for (let j = 0; j < 7; j++) { const w = rkOut(clamp(t * 2.6 - j * 0.05, 0, 1)), z = Math.max(0, t - (L - 0.36)) / 0.36, d = 74 * w * (1 - z * z), a = j * TAU / 7 - 1.57 + Math.min(t, 0.62) * 3.4 * (1 - Math.min(t, 0.62) * 0.8) + z * z * 2.6; if (d > 6) shGema(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 11 * Math.min(1, w * 1.3) * (1 - z * 0.5), SH_GEMA[j], a, 1); }
  }
});
function alHilos(g, x, y, R0, R1, cur, barrido, dir, f, col, al) {   // tajo corriente: filos finos desde el arma hasta el borde del golpe, que se recogen hacia la hoja
  const b = Math.min(barrido, 2.4) * (f < 0.4 ? 1 : Math.max(0, 1 - ((f - 0.4) / 0.6) ** 1.4)); if (b < 0.08) return; const L = OPT.fx === 'bajo' ? [[1, 5, 1]] : [[1, 5.5, 1], [0.66, 3.4, 0.8], [0.34, 2.4, 0.62], [0.06, 1.7, 0.45]];
  g.save(); if (dir < 0) { g.translate(x, y); g.scale(1, -1); x = y = 0; cur = -cur; } for (const [q, w, k] of L) alCola(g, x, y, R0 + (R1 - R0) * q - w * 0.5, cur, b * k, w, col, al * (0.6 + 0.4 * q)); g.restore();
}

// ---------------------------------------------------------------- Tung Tung «Tun tun tun»: aporrea el suelo y el suelo suena como un tronco hueco. Cada golpe deja ver los anillos de la madera y manda una onda de sonido con su «TUN» encima, cada vez mayor
function tbTronco() {   // corte de un tronco: anillos algo torcidos, grietas del centro y corteza
  return efEstHoja('tbtronco', 256, (q, h) => {
    const an = (r, i) => { q.beginPath(); for (let k = 0; k <= 72; k++) { const a = k * TAU / 72, d = r * (1 + 0.035 * Math.sin(a * 3 + i * 0.35) + 0.022 * Math.sin(a * 7 + i * 0.8)); q.lineTo(Math.cos(a) * d, Math.sin(a) * d); } q.closePath(); };
    an(h * 0.93, 0); q.fillStyle = '#4a240c'; q.fill(); for (let i = 0; i < 40; i++) { const a = i * TAU / 40 + srnd(i, 881) * 0.1; q.strokeStyle = i % 2 ? '#6e3a16' : '#2c1406'; q.lineWidth = 2 + srnd(i, 882) * 3; q.beginPath(); q.moveTo(Math.cos(a) * h * 0.83, Math.sin(a) * h * 0.83); q.lineTo(Math.cos(a) * h * 0.92, Math.sin(a) * h * 0.92); q.stroke(); }
    an(h * 0.82, 1); const G = q.createRadialGradient(0, 0, 4, 0, 0, h * 0.82); G.addColorStop(0, '#8a4e1f'); G.addColorStop(0.35, '#d9964a'); G.addColorStop(0.8, '#f0bd72'); G.addColorStop(1, '#c98540'); q.fillStyle = G; q.fill();
    for (let i = 1; i < 13; i++) { an(h * 0.82 * i / 13, i); q.strokeStyle = i % 3 ? 'rgba(120,62,20,.55)' : 'rgba(84,38,10,.75)'; q.lineWidth = 1.4 + (i % 3 ? 0 : 1.2); q.stroke(); }
    q.strokeStyle = 'rgba(58,24,6,.8)'; q.lineCap = 'round'; for (const [a, l] of [[0.4, 0.5], [2.3, 0.36], [4.1, 0.56], [5.3, 0.3]]) { q.lineWidth = 3; q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(Math.cos(a + 0.2) * h * l * 0.5, Math.sin(a + 0.2) * h * l * 0.5, Math.cos(a) * h * l, Math.sin(a) * h * l); q.stroke(); }
  });
}
function tbLetra(c) {   // letra de bulto, ámbar con canto oscuro
  return efEstHoja('tbl' + c, 96, (q, h) => {
    q.font = '900 66px Inter, "Segoe UI", system-ui, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.strokeStyle = '#3a1806'; q.lineWidth = 15; q.strokeText(c, 0, 4); q.fillStyle = '#8f4a12'; q.fillText(c, 0, 8);
    const G = q.createLinearGradient(0, -h * 0.5, 0, h * 0.5); G.addColorStop(0, '#fff3c0'); G.addColorStop(0.45, '#ffd04a'); G.addColorStop(1, '#f08a1c'); q.fillStyle = G; q.fillText(c, 0, 3);
  });
}
function tbGolpe(k, R) {
  kfx({ k: 'tbtambor', x: P.x, y: P.y, n: k, life: 0.75 }); rfx({ k: 'tbonda', x: P.x, y: P.y, n: k, R, a: 0.5 + k * 0.7, life: 0.62 + k * 0.08 }); P.swing = -(P.swing || 1); if (OPT.fx !== 'bajo') for (let i = 0; i < 7 + k * 2; i++) { const b = i * TAU / (7 + k * 2) + k; kjDust(P.x + Math.cos(b) * 70, P.y + Math.sin(b) * 70, 13 + k * 3, 0.5, Math.cos(b) * 90, Math.sin(b) * 90, '#c9a878'); }
}
aiReg('tb', {
  ground(o, f, x, y, g) {
    if (o.k !== 'tbtambor') return; const low = OPT.fx === 'bajo', gol = Math.exp(-f * 7), r = (58 + o.n * 9) * (1 + 0.10 * gol * Math.sin(f * 46)), al = f < 0.12 ? 1 : 1 - (f - 0.12) / 0.88, im = tbTronco();
    if (o.n === 2) { g.save(); efGrieta(g, x, y, 112, 0.85 * al, 0.6, Math.min(1, f * 6)); g.restore(); g.globalAlpha = 1; }
    g.save(); g.translate(x, y); g.globalAlpha = 0.85 * al; g.drawImage(im, -r, -r, r * 2, r * 2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75 * gol; g.drawImage(cdSoft('255,170,60'), -r * 1.5, -r * 1.5, r * 3, r * 3);
    if (!low) { g.lineWidth = 2; for (let i = 0; i < 3; i++) { const u = (f * 3 + i / 3) % 1; g.globalAlpha = 0.5 * al * (1 - u); g.strokeStyle = '#ffe9a8'; g.beginPath(); for (let k = 0; k <= 48; k++) { const a = k * TAU / 48, d = r * 0.8 * u + 3 * Math.sin(a * 8 + f * 40); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.stroke(); } }   // la madera vibra
    g.restore();
  },
  air(o, f, x, y, g) {
    if (o.k !== 'tbonda') return; const low = OPT.fx === 'bajo', u = 1 - (1 - f) ** 2.2, R0 = 34 + (o.R - 34) * u, al = f < 0.7 ? 1 : (1 - f) / 0.3, L = 16 + o.n * 2; g.save(); g.translate(x, y); g.lineJoin = 'round';
    for (let j = 0; j < (low ? 1 : 3); j++) {   // onda de sonido: aro que tiembla, con dos ecos por detrás
      const R = R0 - j * (13 + 5 * u); if (R < 18) continue; const A = (7 + o.n * 2) * (1 - f) * (1 - j * 0.22), C = new Path2D(); for (let k = 0; k <= 96; k++) { const a = k * TAU / 96, d = R + A * Math.sin(a * L + (j % 2 ? -1 : 1) * f * 30); C.lineTo(Math.cos(a) * d, Math.sin(a) * d); } C.closePath();
      g.globalAlpha = al * (0.5 - j * 0.13); g.strokeStyle = '#4a240c'; g.lineWidth = 7 - j * 2; g.stroke(C); g.globalAlpha = al * (0.95 - j * 0.26); g.strokeStyle = j ? '#f0a63c' : '#ffd97a'; g.lineWidth = 3.4 - j; g.stroke(C);
    }
    const s = (15 + o.n * 5) * (0.55 + 0.45 * Math.min(1, f * 5)) * (1 + 0.12 * Math.sin(f * 50) * (1 - f)), d = R0 * 0.8 + 6, W = s * 1.18 / d;   // «TUN» tres veces, montado en la onda
    for (let k = 0; k < 3; k++) { const c = o.a + k * TAU / 3, inv = Math.sin(c) > 0.12; for (let i = 0; i < 3; i++) { const a = c + (i - 1) * W * (inv ? -1 : 1); g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a + (inv ? -1 : 1) * TAU / 4); g.globalAlpha = al; g.drawImage(tbLetra('TUN'[i]), -s, -s, s * 2, s * 2); g.restore(); } }
    g.restore();
  },
});

// ---------------------------------------------------------------- Deadpool: sus dos katanas. Hoja curva con la línea del temple, guarda de hierro y empuñadura trenzada en rojo; al sacarlas, vienen de la espalda hasta las manos
function alKatana(clave, C) {   // cualquier katana del juego. La mano está en el centro, la guarda a 3,2 y la punta hacia +x a 47 (50 unidades = medio lado). C: lomo, medio, filo, temple, borde, guarda, brillo de la guarda, mango y trenza
  return efEstHoja('kat' + clave, 288, (q, h) => {
    q.scale(h / 50, h / 50); q.lineJoin = 'round'; q.lineCap = 'round';
    const hoja = new Path2D('M5 -1.9 Q26 -1.2 47 -6.4 Q43.6 -1.4 39 0.3 Q22 3.6 5 2.1 Z'); q.strokeStyle = C.borde; q.lineWidth = 2; q.stroke(hoja);
    const G = q.createLinearGradient(0, -3.4, 0, 3); G.addColorStop(0, C.lomo); G.addColorStop(0.38, C.medio); G.addColorStop(0.55, C.filo); G.addColorStop(1, C.temple); q.fillStyle = G; q.fill(hoja);
    q.save(); q.clip(hoja); q.strokeStyle = C.temple; q.globalAlpha = 0.95; q.lineWidth = 1.5; q.beginPath(); for (let x = 5; x <= 46; x += 0.8) { const m = 2.1 - 0.0012 * (x - 20) ** 2 - (x > 34 ? (x - 34) ** 2 * 0.045 : 0); q.lineTo(x, m - 0.6 + 0.32 * Math.sin(x * 1.5)); } q.stroke();
    q.globalAlpha = 0.55; q.strokeStyle = C.borde; q.lineWidth = 0.6; q.beginPath(); q.moveTo(7, -0.8); q.quadraticCurveTo(26, -0.1, 38, -2.9); q.stroke(); q.restore();
    q.fillStyle = '#c9a24a'; q.fillRect(3.9, -2, 1.7, 4.2); q.fillStyle = C.guarda; q.strokeStyle = '#0a0b0f'; q.lineWidth = 0.8; q.beginPath(); q.ellipse(3.2, 0, 1.35, 4.5, 0, 0, TAU); q.fill(); q.stroke(); q.strokeStyle = C.brillo; q.lineWidth = 0.5; q.beginPath(); q.ellipse(2.95, 0, 0.7, 3.4, 0, 2, 4.4); q.stroke();
    q.fillStyle = C.mango; q.strokeStyle = '#050507'; q.lineWidth = 0.8; q.beginPath(); q.roundRect(-13, -1.9, 15, 3.8, 1.2); q.fill(); q.stroke(); q.fillStyle = C.trenza; for (let i = 0; i < 5; i++) { const x = -11 + i * 2.7; q.beginPath(); q.moveTo(x - 1, 0); q.lineTo(x, -1.45); q.lineTo(x + 1, 0); q.lineTo(x, 1.45); q.closePath(); q.fill(); } q.fillStyle = '#8b93a2'; q.fillRect(-13.6, -1.9, 1.3, 3.8);
  });
}
const AL_ACERO = { lomo: '#59616f', medio: '#9aa4b3', filo: '#e4eaf1', temple: '#ffffff', borde: '#1b1e26' };
function dpKatana() { return alKatana('dp', { ...AL_ACERO, guarda: '#2a2d36', brillo: '#7d8696', mango: '#17181e', trenza: '#c0222c' }); }
function alCuter() {   // hoja de recambio de los exploradores: recta, a segmentos que se parten, con gatillo en la empuñadura
  return efEstHoja('alcuter', 288, (q, h) => {
    q.scale(h / 50, h / 50); q.lineJoin = 'round'; const hoja = new Path2D('M6 -3 L44.5 -3 L48.5 3 L6 3 Z'); q.strokeStyle = '#1f2937'; q.lineWidth = 2; q.stroke(hoja); const G = q.createLinearGradient(0, -2.7, 0, 2.9); G.addColorStop(0, '#7b8798'); G.addColorStop(0.3, '#b9c4d2'); G.addColorStop(0.66, '#d9e2ec'); G.addColorStop(0.72, '#ffffff'); G.addColorStop(1, '#f4f8fc'); q.fillStyle = G; q.fill(hoja);
    q.save(); q.clip(hoja); q.fillStyle = 'rgba(70,86,110,.28)'; q.fillRect(0, -3, 50, 2.2); q.strokeStyle = 'rgba(51,65,85,.5)'; q.lineWidth = 0.45; for (let x = 14; x < 44; x += 7.4) { q.beginPath(); q.moveTo(x, -3); q.lineTo(x + 1.6, 3); q.stroke(); } q.restore();
    q.fillStyle = '#5b6675'; q.strokeStyle = '#10151d'; q.lineWidth = 0.9; q.beginPath(); q.roundRect(1.6, -3.9, 5.4, 7.8, 1.2); q.fill(); q.stroke(); q.fillStyle = '#c3ccd8'; q.fillRect(2.4, -3.2, 3.8, 1); q.fillStyle = '#2b313c'; q.beginPath(); q.roundRect(-12, -2.5, 14, 5, 1.8); q.fill(); q.stroke(); q.strokeStyle = '#596475'; q.lineWidth = 0.7; for (let i = 0; i < 5; i++) { q.beginPath(); q.moveTo(-10 + i * 2.2, -1.9); q.lineTo(-10 + i * 2.2, 1.9); q.stroke(); }
    q.strokeStyle = '#8c97a6'; q.lineWidth = 1.1; q.beginPath(); q.arc(-3, 2.6, 2.7, 0.1, Math.PI - 0.1); q.stroke(); q.strokeStyle = '#10151d'; q.lineWidth = 0.4; q.stroke();
  });
}
function dpArmas(g) {
  const o = RFX.find(q => q.k === 'gesto' && q.g === 'katanas' && q.q === g.o), u = o ? Math.min(1, o.t / o.life / 0.62) : 1, e = 1 - (1 - u) ** 3, im = dpKatana(), T = 52;
  for (const s of [-1, 1]) { const a = s * (0.42 + 2.1 * (1 - e)), d = 13 + 4 * Math.sin(Math.PI * e), x = d * Math.cos(a), y = d * Math.sin(a) + s * 2; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, s); ctx.drawImage(im, -T, -T, T * 2, T * 2); ctx.restore(); hhand(x, y, '#111827'); }
}

// ---------------------------------------------------------------- BFG de Doom Slayer: bola de plasma que late, suelta latigazos a lo que tiene cerca y revienta en una cúpula de energía hueca (se sigue viendo a quien dispara), sin humo
const BF_C = '90,255,120', BF_VERDE = { id: 'v', rayo: BF_C, a: '60,240,110', b: '205,255,205', c: '40,200,90', hondo: '6,60,24', gota: ['rgba(24,150,70,.45)', '#a8ffbe'] }, BF_AZUL = { id: 'a', rayo: '110,205,255', a: '60,170,255', b: '215,243,255', c: '30,120,225', hondo: '6,34,72', gota: ['rgba(20,90,180,.45)', '#a9e2ff'], reloj: 1 };
function bfCupula(C) {   // cúpula de plasma: casi vacía por dentro, piel encendida y filamentos que la recorren
  return efEstHoja('bfcupula' + C.id, 512, (q, h) => {
    const G = q.createRadialGradient(0, 0, h * 0.2, 0, 0, h * 0.98); G.addColorStop(0, `rgba(${C.a},0)`); G.addColorStop(0.55, `rgba(${C.c},.10)`); G.addColorStop(0.82, `rgba(${C.a},.42)`); G.addColorStop(0.93, `rgba(${C.b},.95)`); G.addColorStop(0.965, `rgba(${C.a},.5)`); G.addColorStop(1, `rgba(${C.c},0)`); q.fillStyle = G; q.beginPath(); q.arc(0, 0, h, 0, TAU); q.fill();
    q.lineCap = q.lineJoin = 'round'; for (let i = 0; i < 34; i++) { let b = i * TAU / 34 + srnd(i, 8811) * 0.15, d = h * 0.935, m = 0; const n = 7 + Math.floor(srnd(i, 8812) * 9); for (let k = 0; k < n; k++) { const f = 1 - k / n, b0 = b, d0 = d; m = m * 0.6 + (srnd(i * 17 + k, 8813) - 0.5) * 0.16; b += m; d -= h * (0.02 + 0.03 * srnd(i * 17 + k, 8814)); for (const [w, c] of [[9 * f + 1, `rgba(${C.a},${0.2 * f})`], [2.4 * f + 0.4, `rgba(${C.b},${0.75 * f})`]]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.moveTo(Math.cos(b0) * d0, Math.sin(b0) * d0); q.lineTo(Math.cos(b) * d, Math.sin(b) * d); q.stroke(); } } }   // venas que nacen en la piel y se afinan hacia dentro
  });
}
function bfBola(g, b, x, y, a) {
  const t = game.t, low = OPT.fx === 'bajo', id = Math.round((b.r || 24) * 3), r = b.r * (1.18 + 0.07 * Math.sin(t * 23)), q = Math.floor(t * 16); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(cdSoft(BF_C), x - r * 4, y - r * 4, r * 8, r * 8); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (!low) for (let i = 1; i < 6; i++) { const d = r * (0.6 + i * 0.62), s = r * (0.75 - i * 0.1), w = Math.sin(t * 14 - i * 1.1) * r * 0.22; g.globalAlpha = 0.42 - i * 0.065; g.drawImage(cdSoft('70,240,110'), x - Math.cos(a) * d - Math.sin(a) * w - s * 1.6, y - Math.sin(a) * d + Math.cos(a) * w - s * 1.6, s * 3.2, s * 3.2); }
  g.globalAlpha = 1; let n = 0; const wx = x + cam.x, wy = y + cam.y; for (const e of enemies) { if (n >= (low ? 2 : 4)) break; if (e.dead) continue; const D = Math.hypot(e.x - wx, e.y - wy); if (D < 175 && D > r + 6) { const c = Math.atan2(e.y - wy, e.x - wx); efRelamp(g, x + Math.cos(c) * r * 0.8, y + Math.sin(c) * r * 0.8, e.x - cam.x, e.y - cam.y, BF_C, q + n * 13, 0.95, 3.6, undefined, 2); n++; } }   // latigazos a los que tiene cerca (el estallido llega hasta ahí)
  for (let i = n; i < (low ? 2 : 5); i++) { const c = srnd(q >> 1, 8820 + i) * TAU, l = r * (1.8 + 1.5 * srnd(q >> 1, 8830 + i)); efRelamp(g, x + Math.cos(c) * r * 0.8, y + Math.sin(c) * r * 0.8, x + Math.cos(c) * l, y + Math.sin(c) * l, BF_C, q + i * 7, 0.7, 2.2, undefined, 1); }
  efBola(g, x, y, r * 1.2, '#35d565', 1, t * 5, id); g.globalCompositeOperation = 'lighter'; const k = r * (0.95 + 0.12 * Math.sin(t * 31)); g.globalAlpha = 0.95; g.drawImage(cdSoft('235,255,225'), x - k, y - k, k * 2, k * 2); g.restore(); g.globalAlpha = 1;
}
function bfBoom(g, E, x, y, u, K) {
  const low = OPT.fx === 'bajo', o = 1 - (1 - u) ** 3.2, R = E.R * (0.22 + 0.86 * o) * (E.seg ? 0.86 : 1), al = u < 0.35 ? 1 : (1 - (u - 0.35) / 0.65) ** 1.5, q = Math.floor(game.t * 18), im = bfCupula(K); g.save();
  g.globalAlpha = 0.34 * al; g.drawImage(cdSoft(K.hondo), x - R * 1.35, y - R * 1.35, R * 2.7, R * 2.7); g.translate(x, y); g.save(); g.rotate(E.k * 6 + u * 0.7); g.globalAlpha = al; g.drawImage(im, -R, -R, R * 2, R * 2); g.restore(); if (!low) { g.save(); g.rotate(E.k * 9 - u * 1.1); g.globalAlpha = al * 0.6; const z = R * 0.72; g.drawImage(im, -z, -z, z * 2, z * 2); g.restore(); }
  if (u < 0.8) for (let i = 0; i < (low ? 3 : 7); i++) { const a = srnd(q, 8840 + i) * TAU, b = a + (i % 2 ? 1 : -1) * (0.5 + 0.6 * srnd(q, 8850 + i)), d = R * 0.93; if (i < 4) { const T = new Path2D(), N = 16; for (let j = 0; j <= N; j++) { const f = j / N, c = a + (b - a) * f, z = d * (1.02 + 0.075 * (srnd(j + i * 19, q) - 0.5) * Math.sin(Math.PI * f) * 2); T.lineTo(Math.cos(c) * z, Math.sin(c) * z); } g.lineCap = g.lineJoin = 'round'; for (const [w, c, k] of [[7, `rgb(${K.a})`, 0.3], [3, `rgb(${K.b})`, 0.7], [1.3, '#ffffff', 1]]) { g.globalAlpha = al * k; g.strokeStyle = c; g.lineWidth = w; g.stroke(T); } } else if (u < 0.4) efRelamp(g, 0, 0, Math.cos(a) * d, Math.sin(a) * d, K.rayo, q + i * 9 + E.k * 30, 1 - u * 2.2, 4.2, undefined, 2); }   // arcos que corren por la piel y, al nacer, del centro al borde
  if (K.reloj) {   // pulso de Tracer: esfera de reloj que se dispara hacia atrás mientras se abre
    const r = R * 0.74, n = low ? 12 : 60; g.save(); g.rotate(-7 * o); g.lineCap = 'butt'; for (const [w, c] of [[2.6, `rgba(${K.hondo},.8)`], [0, '#ffffff']]) { g.strokeStyle = c; for (let i = 0; i < n; i++) { const gr = i % (n / 12) === 0, a = i * TAU / n, d = r * (gr ? 0.8 : 0.92); g.lineWidth = (gr ? 3.6 : 1.3) + w; g.globalAlpha = al * (gr ? 0.95 : 0.6); g.beginPath(); g.moveTo(Math.cos(a) * d, Math.sin(a) * d); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); } } g.restore();
    for (const [m, L, w] of [[-26, 0.68, 3], [-5, 0.44, 5]]) { g.save(); g.rotate(m * o + E.k * 6); g.globalAlpha = al; g.fillStyle = `rgba(${K.hondo},.8)`; g.beginPath(); g.moveTo(-r * 0.12, 0); g.lineTo(0, -w - 1.6); g.lineTo(r * L + 4, 0); g.lineTo(0, w + 1.6); g.fill(); g.fillStyle = '#f2fbff'; g.beginPath(); g.moveTo(-r * 0.1, 0); g.lineTo(0, -w); g.lineTo(r * L, 0); g.lineTo(0, w); g.fill(); g.restore(); }
  }
  g.globalCompositeOperation = 'lighter'; const c = Math.max(0, 1 - u * 3.4); if (c > 0) { const s = E.R * (0.5 + 0.5 * o); g.globalAlpha = c; g.drawImage(cdSoft(K.a), -s * 1.5, -s * 1.5, s * 3, s * 3); g.globalAlpha = c * c; g.drawImage(cdSoft('255,255,255'), -s * 0.7, -s * 0.7, s * 1.4, s * 1.4); }
  g.globalCompositeOperation = 'source-over'; for (let i = 0; i < (low ? 7 : 20); i++) { const a = i * 2.39996 + E.k * 8, v = 0.55 + 0.6 * srnd(i, 8861), d = E.R * v * (0.25 + 0.95 * o), s = (0.9 + 1.5 * srnd(i, 8862)) * (1 - u), X = Math.cos(a) * d, Y = Math.sin(a) * d - 26 * Math.sin(Math.PI * Math.min(1, u * 1.2)) * srnd(i, 8863), L = s * (2 + 7 * (1 - o)); g.save(); g.translate(X, Y); g.rotate(a); g.globalAlpha = al; for (const [z, c] of [[1.9, K.gota[0]], [1, i % 3 ? K.gota[1] : '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(-L * 2.2 * z, 0); g.quadraticCurveTo(0, -s * 1.3 * z, s * z, -s * 0.5 * z); g.quadraticCurveTo(s * 1.6 * z, 0, s * z, s * 0.5 * z); g.quadraticCurveTo(0, s * 1.3 * z, -L * 2.2 * z, 0); g.fill(); } g.restore(); }   // gotas de plasma
  g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- Grok «Respuesta sarcástica»: tres carcajadas en onda, cada una con sus «JA» de bulto montados encima, más grandes cuanto más lejos
function gkJa() {
  return efEstHoja('gkja', 192, (q, h) => {
    q.font = 'italic 900 92px Inter, "Segoe UI", system-ui, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.fillStyle = q.strokeStyle = '#05070c'; q.lineWidth = 20; for (let i = 7; i >= 0; i--) q.strokeText('JA', i * 0.9, i * 1.3);
    for (let i = 7; i > 0; i--) { q.fillStyle = i > 5 ? '#27304a' : '#46557d'; q.fillText('JA', i * 0.9, i * 1.3); } const G = q.createLinearGradient(0, -h * 0.36, 0, h * 0.36); G.addColorStop(0, '#ffffff'); G.addColorStop(0.55, '#f1f5fb'); G.addColorStop(1, '#b5c4e2'); q.fillStyle = G; q.fillText('JA', 0, 0);
  });
}
function gkRisa(g, x, y, o, ja) {   // con «ja» solo las letras: las pinta efTextos (150-efectos.js), por encima de las copas
  const low = OPT.fx === 'bajo', im = gkJa(), A = 0.7; g.save(); g.translate(x, y); g.rotate(o.a); g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const u = clamp((o.t - i * 0.14) / 0.68, 0, 1); if (u <= 0 || u >= 1) continue; const R = 34 + 262 * (1 - (1 - u) ** 2), al = Math.min(1, (1 - u) * 3.2, u * 12);
    if (!ja) for (let j = 0; j < (low ? 1 : 3); j++) { const r = R - j * 11; if (r < 20) continue; const T = new Path2D(), N = 40; for (let k = 0; k <= N; k++) { const c = -A + 2 * A * k / N, d = r + (6 - j) * (1 - u) * Math.sin(k * 1.15 + i * 2 + o.t * 34); T.lineTo(Math.cos(c) * d, Math.sin(c) * d); }
      g.globalAlpha = al * (0.55 - j * 0.15); g.strokeStyle = '#0b1220'; g.lineWidth = 7 - j * 2; g.stroke(T); g.globalAlpha = al * (0.95 - j * 0.28); g.strokeStyle = j ? '#a9bbdd' : '#ffffff'; g.lineWidth = 3.4 - j; g.stroke(T); }
    if (!ja) continue; const n = 2, s = (19 + 27 * u) * (1 + 0.13 * Math.sin(o.t * 30 + i * 2) * (1 - u)); for (let k = 0; k < n; k++) { const c = (k - 0.5) * [0.72, 1.12, 0.86][i], d = R - 16 - 6 * u; g.save(); g.translate(Math.cos(c) * d, Math.sin(c) * d); g.rotate(-o.a + (srnd(i * 5 + k, 973) - 0.5) * 0.5 + 0.12 * Math.sin(o.t * 26 + k * 2)); g.globalAlpha = al; g.drawImage(im, -s, -s, s * 2, s * 2); g.restore(); }
  }
  g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- Lobo «Aullido»: tres crestas de sonido salen del hocico y a la llamada acude la manada, lobos de luz de luna que corren hacia los hechizados (hoja fx-manada, arte/manada.py)
function lbLobo(g, im, fr, x, y, a, s, al) { const w = im.naturalWidth / 6, h = im.naturalHeight; g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = al; g.drawImage(im, fr * w, 0, w, h, -s * 0.58, -s * h / w / 2, s, s * h / w); g.restore(); }
aiReg('lb', {
  air(o, f, x, y, g) {
    if (o.k !== 'lbmanada') return; const low = OPT.fx === 'bajo', im = artGet('fx-manada'), t = o.t; g.save(); g.lineCap = g.lineJoin = 'round';
    if (!o._w) {   // cada lobo tiene su hechizado; los que sobran se reparten por donde no va nadie
      const N = low ? 5 : 8, W = []; for (const e of enemies.filter(e => !e.dead && e.charm > 0 && d2(e.x, e.y, o.x, o.y) < 360 * 360).slice(0, N)) W.push([Math.atan2(e.y - o.y, e.x - o.x), Math.max(150, Math.hypot(e.x - o.x, e.y - o.y) + 40)]);
      while (W.length < N) { let m = -1, b = 0; for (let i = 0; i < 24; i++) { const a = o.a + i * TAU / 24, d = Math.min(9, ...W.map(w => Math.abs(angDiff(w[0], a)))); if (d > m + 0.001) { m = d; b = a; } } W.push([b, 300]); } o._w = W;
    }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * Math.max(0, 1 - t * 1.6); g.drawImage(cdSoft('150,130,255'), x - 120, y - 120, 240, 240); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 3; i++) {   // el aullido: crestas que tiemblan y se abren desde el hocico
      const u = (t - i * 0.13) / 0.62; if (u <= 0 || u >= 1) continue; const R = 26 + 190 * (1 - (1 - u) ** 2), T = new Path2D(), n = low ? 24 : 48, A = 0.62 + 0.25 * u; for (let k = 0; k <= n; k++) { const q = k / n * 2 - 1, b = o.a + q * A, d = R + (3 + 6 * u) * Math.sin(q * 17 + t * 34 + i) * (1 - Math.abs(q)); T.lineTo(x + Math.cos(b) * d, y + Math.sin(b) * d); }
      const al = Math.min(1, (1 - u) * 2.4) * Math.min(1, u * 9); g.globalAlpha = al * 0.5; g.strokeStyle = '#2b2060'; g.lineWidth = 8 * (1 - u) + 3; g.stroke(T); g.globalAlpha = al; g.strokeStyle = i % 2 ? '#c3b3ff' : '#ffffff'; g.lineWidth = 4 * (1 - u) + 1.2; g.stroke(T);
    }
    if (im) for (const [i, [a, L]] of o._w.entries()) {
      const u = clamp((t - 0.16 - (i % 4) * 0.055) / 1.02, 0, 1); if (!u || u >= 1) continue; const lado = i % 2 ? 1 : -1, pos = v => { const d = 16 + (L - 16) * (v * (1.7 - 0.7 * v)), b = a + lado * 0.24 * (1 - v) ** 2; return [x + Math.cos(b) * d, y + Math.sin(b) * d]; }, p = pos(u), q = pos(Math.min(1, u + 0.02)), r = Math.atan2(q[1] - p[1], q[0] - p[0]), s = 124 * (0.62 + 0.38 * Math.min(1, u * 3)), al = Math.min(1, u * 7, (1 - u) * 3.4), fr = Math.floor(t * 15 + i * 1.7) % 6;
      g.globalAlpha = al * 0.4; g.drawImage(cdSoft('10,6,34'), p[0] - s * 0.5 + 7, p[1] - s * 0.27 + 12, s, s * 0.6);   // va por el aire: su sombra queda abajo
      if (!low) for (let k = 5; k > 0; k--) { const z = pos(Math.max(0, u - k * 0.035)), h = s * (0.34 - 0.03 * k); g.globalAlpha = al * (0.34 - 0.045 * k); g.drawImage(cdSoft('168,150,255'), z[0] - h, z[1] - h, h * 2, h * 2); }   // jirones de luna que deja detrás
      if (!low) { const z = pos(Math.max(0, u - 0.07)); lbLobo(g, im, (fr + 5) % 6, z[0], z[1], r, s * 0.96, al * 0.26); }
      lbLobo(g, im, fr, p[0], p[1], r, s, al * 0.92); g.globalCompositeOperation = 'lighter'; lbLobo(g, im, fr, p[0], p[1], r, s, al * 0.28); g.globalCompositeOperation = 'source-over';
    }
    g.restore();
  },
});

function cyCopias(g, Q, cx, cy) {   // debajo de él: tres copias por lado que se abren y vuelven a su sitio
  const o = Q._cyD, t = game.t - o.t; if (t < 0 || t > 0.56 || Q.dead) return; const C = o.ult ? ['255,70,190', '255,96,72', '190,90,255'] : ['40,226,255', '255,70,190', '255,214,40'], ab = Math.sin(Math.PI * t / 0.56) ** 0.7, a = Q.angle, co = Math.cos(a), si = Math.sin(a);
  for (let k = OPT.fx === 'bajo' ? 2 : 3; k > 0; k--) for (const s of [-1, 1]) { const d = k * 37 * ab * s, e = k * 9 * ab; bzGhost(g, Q.x - cx - si * d - co * e, Q.y - cy + co * d - si * e, a, 1, (1 - k * 0.2) * Math.min(1, t * 14), C[k - 1], Q.c); }
}
// ---------------------------------------------------------------- David «Implante»: el tiempo se para. Se desdobla en copias de color que se abren a los lados y vuelven a él, y la onda es una señal digital rota a tramos
function cyDesdoble(g, Q, cx, cy) {
  const o = Q._cyD, t = game.t - o.t, low = OPT.fx === 'bajo'; if (t < 0 || t > 0.75 || Q.dead) { Q._cyD = null; return; } const x = o.x - cx, y = o.y - cy, C = o.ult ? ['255,70,190', '255,96,72', '190,90,255'] : ['40,226,255', '255,70,190', '255,214,40'], u = t / 0.75;
  const R = 30 + 250 * (1 - (1 - u) ** 2.4), al = Math.min(1, (1 - u) * 1.8), q = Math.floor(game.t * 20), n = low ? 40 : 84, T = [0, 0, 0].map(() => new Path2D()); g.save(); g.lineCap = 'butt'; g.lineJoin = 'miter';   // onda digital: un aro con bloques desplazados, visto tres veces con los colores sin casar
  T.forEach((K, m) => { for (let i = 0; i <= n; i++) { const b = Math.floor(i % n / 3), sal = srnd(q * 30 + b, 8911), d = R + (sal > 0.66 ? (sal - 0.8) * 110 : 0), a0 = i * TAU / n, X = (m - 1) * 5; K.lineTo(x + X + Math.cos(a0) * d, y + Math.sin(a0) * d); if (i < n) K.lineTo(x + X + Math.cos(a0 + TAU / n) * d, y + Math.sin(a0 + TAU / n) * d); } });
  g.globalAlpha = al * 0.4; g.strokeStyle = '#070918'; g.lineWidth = 13 * (1 - u) + 3; g.stroke(T[1]); g.globalCompositeOperation = 'lighter'; T.forEach((K, m) => { g.globalAlpha = al * 0.85; g.strokeStyle = `rgb(${C[m]})`; g.lineWidth = 6 * (1 - u) + 1.4; g.stroke(K); }); g.globalCompositeOperation = 'source-over'; g.globalAlpha = al; g.strokeStyle = '#ffffff'; g.lineWidth = 2 * (1 - u) + 0.5; g.stroke(T[1]);
  if (t < 0.4) for (let i = 0; i < (low ? 4 : 9); i++) { const c = C[i % 3], w = 26 + 60 * srnd(q * 9 + i, 8914), X = Q.x - cx + (srnd(q * 9 + i, 8915) - 0.5) * 120, Y = Q.y - cy + (srnd(q * 9 + i, 8916) - 0.5) * 84; g.globalAlpha = 0.85 * (1 - t / 0.4); g.fillStyle = `rgb(${c})`; g.fillRect(X - w / 2, Y, w, 2 + 2 * srnd(i, 8917)); }   // cortes de imagen
  g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- Mob «Telequinesis»: aura de varios colores que le arde alrededor, onda ondulada del mismo arcoíris y losas y cascotes que se arrancan del suelo, flotan y salen lanzados hacia donde apunta junto con los enemigos
const PK_C = ['86,150,255', '176,96,255', '255,92,190', '255,206,92'];
function pkArco(g, x, y, giro) { const G = g.createConicGradient(giro, x, y); for (let i = 0; i <= 8; i++) G.addColorStop(i / 8, `rgb(${PK_C[i % 4]})`); return G; }
function pkOnda(g, x, y, R, t, al, w, amp, low) {   // onda psíquica: canto que se estremece, oscuro por fuera y con los cuatro colores girando
  const T = new Path2D(), n = low ? 48 : 96; for (let k = 0; k <= n; k++) { const a = k * TAU / n, d = R + amp * Math.sin(a * 9 + t * 12) * Math.sin(a * 4 - t * 7); T.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } T.closePath();
  g.lineJoin = 'round'; g.globalAlpha = al * 0.4; g.strokeStyle = '#160c34'; g.lineWidth = w + 4; g.stroke(T); g.globalAlpha = al; g.strokeStyle = pkArco(g, x, y, t * 2); g.lineWidth = w; g.stroke(T); g.globalAlpha = al * 0.8; g.strokeStyle = '#ffffff'; g.lineWidth = w * 0.28; g.stroke(T);
}
aiReg('pk', {
  ground(o, f, x, y, g) {   // el aura arde por debajo de él, en dos coronas, y el color pasa de uno a otro alrededor
    if (o.k !== 'pkaura' || o.q && o.q.dead) return; const Z = o.cien ? 1.45 : 1, low = OPT.fx === 'bajo', t = o.t, Q = o.q, ar = Math.min(1, t * 9) * clamp((o.life - t) * 3, 0, 1), L = ['azul', 'morado', 'rosa', 'oro']; if (Q && Q.x !== undefined) { x += Q.x - o.x; y += Q.y - o.y; }
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + t * 2; g.globalAlpha = 0.55 * ar; g.drawImage(cdSoft(PK_C[i]), x + Math.cos(a) * 26 - 62 * Z, y + Math.sin(a) * 26 - 62 * Z, 124 * Z, 124 * Z); } g.globalCompositeOperation = 'source-over';
    for (let v = 0; v < 2; v++) { const n = low ? 9 : 20; for (let i = 0; i < n; i++) { const b = (i + v * 0.5) / n, a = b * TAU + t * (v ? -1.6 : 1.2), m = Math.floor(b * 4) % 4; efLengua(g, L[(m + v) % 4], x + Math.cos(a) * 5, y + Math.sin(a) * 5, (v ? 50 : 68) * Z * (0.82 + 0.3 * srnd(i, 9107 + v) + 0.1 * Math.sin(t * 17 + i * 3)) * (0.55 + 0.45 * ar), a + 0.3 * Math.sin(t * 8 + i), t * 1.3 + i * 0.17, ar * (o.cien ? 0.72 : 0.9), i & 1); } }
    if (o.cien) { g.globalCompositeOperation = 'screen'; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + t * 2; g.globalAlpha = 0.6 * ar; g.drawImage(cdSoft(PK_C[i]), x + Math.cos(a) * 20 - 58, y + Math.sin(a) * 20 - 58, 116, 116); } }
    g.restore();
  },
  air(o, f, x, y, g) {
    if (o.k !== 'pkteleq') return; const low = OPT.fx === 'bajo', t = o.t; g.save(); g.lineCap = g.lineJoin = 'round';
    if (!o._e) o._e = enemies.filter(e => !e.dead && e.type !== 'jefe' && d2(e.x, e.y, o.x, o.y) < (o.R + 60) ** 2).slice(0, low ? 8 : 24);
    const G = pkArco(g, x, y, t * 3 + o.a), u = Math.min(1, t / 0.5);
    if (u < 1) for (let j = 0; j < (low ? 1 : 3); j++) {   // onda de distorsión: se estremece mientras se abre
      const R = Math.max(12, (30 + (o.R - 30) * (1 - (1 - u) ** 2.2)) - j * 16), T = new Path2D(), n = low ? 48 : 96; for (let k = 0; k <= n; k++) { const a = k * TAU / n, d = R + (4 + 9 * u) * Math.sin(a * 9 + t * 22 + j) * Math.sin(a * 4 - t * 13); T.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } T.closePath();
      const al = Math.min(1, (1 - u) * 2.2) * (1 - j * 0.28); g.globalAlpha = al * 0.45; g.strokeStyle = '#160c34'; g.lineWidth = 12 * (1 - u) + 4 - j * 2; g.stroke(T); g.globalAlpha = al; g.strokeStyle = G; g.lineWidth = 7 * (1 - u) + 2 - j; g.stroke(T); if (!j) { g.globalAlpha = al * 0.9; g.strokeStyle = '#ffffff'; g.lineWidth = 2 * (1 - u) + 0.6; g.stroke(T); }
    }
    const N = low ? 9 : 20, tir = clamp((t - 0.3) / 0.6, 0, 1), v = tir * tir * (3 - 2 * tir), ca = Math.cos(o.a), sa = Math.sin(o.a), fin = Math.min(1, (o.life - t) * 5);
    for (let i = 0; i < N; i++) {   // cascotes: temblor, subida y lanzamiento; la sombra se queda en el suelo
      const a = i * 2.39996 + o.a, d = o.R * (0.2 + 0.72 * Math.sqrt(srnd(i, 9101))), s = 7 + 10 * srnd(i, 9102), sub = clamp((t - 0.05 - 0.1 * srnd(i, 9103)) / 0.25, 0, 1), L = v * (300 + 160 * srnd(i, 9104)), z = (26 + 30 * srnd(i, 9105)) * Math.sin(Math.PI / 2 * sub) * (1 - 0.5 * v) + 2 * Math.sin(t * 40 + i) * (1 - v), X = x + Math.cos(a) * d + ca * L, Y = y + Math.sin(a) * d + sa * L; if (!sub) continue;
      g.globalAlpha = 0.6 * fin * (1 - v); g.drawImage(cdSoft('26,16,20'), x + Math.cos(a) * d - s * 1.5, y + Math.sin(a) * d - s, s * 3, s * 2.2);   // el hueco que deja
      g.globalAlpha = 0.34 * fin; g.drawImage(cdSoft('0,0,0'), X - s * 1.2 + z * 0.3, Y - s * 0.8 + z * 0.25, s * 2.4, s * 1.7);
      const C = PK_C[i % 4], h = s * 2.1; if (v > 0.02 && !low) { g.globalAlpha = 0.8 * fin * (1 - v * 0.5); g.strokeStyle = `rgb(${C})`; g.lineWidth = s * 0.5; g.beginPath(); g.moveTo(X, Y - z); g.lineTo(X - ca * 70 * v, Y - z - sa * 70 * v); g.stroke(); }
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.95 * fin; g.drawImage(cdSoft(C), X - h, Y - z - h, h * 2, h * 2); g.globalCompositeOperation = 'source-over'; const im = artGet('fx-cantos'); if (im) { g.save(); g.globalAlpha = fin; g.translate(X, Y - z); g.rotate(i + t * (2 + 5 * v) * (i % 2 ? 1 : -1)); g.drawImage(im, (i & 7) * 96, 0, 96, 96, -s * 1.1, -s * 1.1, s * 2.2, s * 2.2); g.restore(); }
    }
    for (const [i, e] of o._e.entries()) {   // cada enemigo, agarrado por un contorno que ondula
      if (e.dead) continue; const X = e.x - o.x + x, Y = e.y - o.y + y, al = Math.min(1, t * 9) * clamp((0.75 - t) * 5, 0, 1); if (al <= 0) continue; const T = new Path2D(); for (let k = 0; k <= 30; k++) { const a = k * TAU / 30, d = e.r * 1.25 + 5 + 4 * Math.sin(a * 5 + t * 24 + i) + 2 * Math.sin(a * 3 - t * 17); T.lineTo(X + Math.cos(a) * d, Y + Math.sin(a) * d); } T.closePath();
      g.globalAlpha = al * 0.35; g.fillStyle = `rgb(${PK_C[i % 4]})`; g.fill(T); g.globalAlpha = al * 0.5; g.strokeStyle = '#160c34'; g.lineWidth = 5; g.stroke(T); g.globalAlpha = al; g.strokeStyle = `rgb(${PK_C[(i + 1) % 4]})`; g.lineWidth = 3; g.stroke(T);
    }
    g.restore();
  },
});

// ---------------------------------------------------------------- Luffy «Ráfaga elástica»: mientras dura, cada golpe arrastra un muro de puños que van y vienen dentro del abanico real del golpe
function alRafaga(s, Q, x, y, sz, col) {
  for (let i = slashes.length - 1; i >= 0; i--) { const q = slashes[i]; if (q.style === 'stretch' && (q.o || P) === Q && !q.big) { if (q !== s) return; break; } }   // solo con el golpe más reciente
  const g = ctx, low = OPT.fx === 'bajo', n = low ? 5 : 11, L = [], k = Math.min(1, Q.gatling * 3);
  for (let i = 0; i < n; i++) { const v = game.t * 6.5 + i / n, id = Math.floor(v) * n + i, f = v % 1, e = f < 0.45 ? easeOut(f / 0.45) : 1 - ((f - 0.45) / 0.55) ** 2; L.push([e, s.ang + (srnd(id, 9301) - 0.5) * Math.max(0.5, s.arc || 0.6), (0.7 + 0.3 * srnd(id, 9302)) * s.range, f, i]); }
  L.sort((a, b) => a[0] - b[0]); g.save(); g.lineCap = 'round';
  for (const [e, a, R, f, i] of L) {
    const d = Q.r + (R - Q.r) * e, m = i % 2 ? 1 : -1, hx = x - Math.sin(s.ang) * m * Q.r * 0.7, hy = y + Math.cos(s.ang) * m * Q.r * 0.7, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, al = k * (0.35 + 0.5 * e); if (d < Q.r * 1.7) continue;
    g.globalAlpha = al * 0.5; g.strokeStyle = '#3a1418'; g.lineWidth = sz * 0.62; g.beginPath(); g.moveTo(hx, hy); g.lineTo(px, py); g.stroke(); g.globalAlpha = al * 0.75; g.strokeStyle = col; g.lineWidth = sz * 0.42; g.stroke();
    if (f < 0.45) { g.globalAlpha = al * 0.7; g.strokeStyle = '#ffffff'; g.lineWidth = sz * 0.7; efPua(g, px, py, px - Math.cos(a) * sz * 4, py - Math.sin(a) * sz * 4); }
    g.globalAlpha = al; drawFist(px, py, a, sz * (0.72 + 0.2 * e), col);
    if (f > 0.36 && f < 0.6) { g.globalAlpha = 1; impactStar(px + Math.cos(a) * sz, py + Math.sin(a) * sz, sz * 1.25, 1 - (f - 0.36) / 0.24, a); }
  }
  g.restore();
}

// ---------------------------------------------------------------- Pac-Man «Ñam ñam»: la hilera de puntos se enciende delante de él y se la va comiendo; la gorda del final late
aiReg('nm', {
  ground(o, f, x, y, g) {
    if (o.k !== 'nmpuntos') return; const Q = o.q, ca = Math.cos(o.a), sa = Math.sin(o.a), L = 332, n = 12, av = Q && Q.x !== undefined ? (Q.x - o.x) * ca + (Q.y - o.y) * sa : L * Math.min(1, o.t / 0.35), t = o.t, sal = clamp((o.life - t) * 5, 0, 1); o._c = o._c || [];
    g.save(); for (let i = 1; i <= n; i++) {
      const d = i * L / n, big = i === n, r = big ? 11 + 1.6 * Math.sin(t * 26) : 5, X = x + ca * d, Y = y + sa * d, nace = rkBack(clamp(t * 14 - i * 0.12, 0, 1)); if (av > d - 14 && !o._c[i]) o._c[i] = t || 0.001;
      if (o._c[i]) { const u = (t - o._c[i]) / 0.28; if (u < 1) { g.globalCompositeOperation = 'source-over'; for (let k = 0; k < (big ? 9 : 5); k++) { const b = k * 2.4 + i, D = (big ? 34 : 17) * easeOut(u), s = (big ? 4 : 2.6) * (1 - u); g.globalAlpha = 1 - u; g.fillStyle = k % 2 ? '#fff3c4' : '#ffb99a'; g.strokeStyle = '#4a2408'; g.lineWidth = 1; circleEn(g, X + Math.cos(b) * D, Y + Math.sin(b) * D, s); g.fill(); g.stroke(); } } continue; }
      if (nace <= 0) continue; g.globalAlpha = 0.35 * sal; g.globalCompositeOperation = 'source-over'; g.drawImage(cdSoft('0,0,0'), X - r * 1.3 + 3, Y - r + 5, r * 2.8, r * 2.4); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7 * sal; g.drawImage(cdSoft('255,214,120'), X - r * 2.6, Y - r * 2.6, r * 5.2, r * 5.2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = sal;
      const R = Math.max(0.1, r * nace), G = g.createRadialGradient(X - R * 0.35, Y - R * 0.4, R * 0.1, X, Y, R); G.addColorStop(0, '#fffdf0'); G.addColorStop(0.55, '#ffd9b0'); G.addColorStop(1, '#e8935a'); g.fillStyle = G; g.strokeStyle = '#5a2c0c'; g.lineWidth = big ? 2.2 : 1.6; circleEn(g, X, Y, R); g.fill(); g.stroke();
    }
    g.restore();
  },
});

// ===== Gran banquete de Kirby: el torbellino que se traga la pantalla =====
aiReg('kz', {
  ground(o, f, x, y, g) {
    const Q = o.q, t = o.t, low = OPT.fx === 'bajo'; if (Q && Q.dead) return; if (Q && Q.x !== undefined) { x += Q.x - o.x; y += Q.y - o.y; }
    const al = Math.min(1, t * 6) * clamp((o.life - t) * 4, 0, 1), R = 330 * (0.55 + 0.45 * Math.min(1, t * 4)) * (0.4 + 0.6 * clamp((o.life - t) * 3, 0, 1)); if (al <= 0) return;
    efCiclon(g, x, y, R, t * 1.15, 0.8 * al, '226,92,158', '255,222,240', -1, false);
    const n = low ? 6 : 20; for (let i = 0; i < n; i++) {   // piedras, hojas y estrellas que caen dentro
      const q = t * (0.85 + 0.5 * srnd(i, 9211)) + srnd(i, 9212), u = q % 1, k = i * 31 + Math.floor(q) * 7, a = srnd(k, 9213) * TAU + u * u * 5, d = R * 1.02 * (1 - u) ** 0.8, s = (i % 3 ? 8 + 6 * srnd(k, 9214) : 13) * (0.45 + 0.55 * (1 - u)), A = al * Math.min(1, u * 6, (1 - u) * 7), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d;
      if (i % 3) { efPiedra(g, X, Y, s, k, t * 7 + i, A); } else efEstrella5(g, X, Y, s, t * 6 + i, A);
      g.globalAlpha = 1;
    }
  },
  air(o, f, x, y, g) {   // cartucho de dragón: llamarada en abanico, perdigones al rojo que dejan raya y humo que se queda
    if (o.k !== 'kzdrag' || (o._f3 && o._f3 === T3.f)) return; const t = o.t, low = OPT.fx === 'bajo', n = low ? 9 : 26, k0 = Math.floor(o.x * 3 + o.y) % 97; g.save();
    for (let i = 0; i < n; i++) {
      const r1 = srnd(i + k0, 9301), r2 = srnd(i + k0, 9302), t0 = 0.05 * r1, u = clamp((t - t0) / (0.34 + 0.3 * r2), 0, 1); if (u <= 0 || u >= 1) continue;
      const a = o.a + (srnd(i + k0, 9303) - 0.5) * 0.98, d = (90 + 210 * r1) * (1 - (1 - u) ** 2.6), R = (16 + 34 * r2) * (0.45 + 1.05 * u); efFuego(g, x + Math.cos(a) * d, y + Math.sin(a) * d, R, 0.08 + 0.92 * u, i, Math.min(1, (1 - u) * 1.8));
    }
    g.globalCompositeOperation = 'lighter'; const q = clamp(1 - t / 0.16, 0, 1); if (q) { g.globalAlpha = q; g.drawImage(cdSoft('255,226,150'), x - 70, y - 70, 140, 140); g.save(); g.translate(x, y); g.rotate(o.a); g.globalAlpha = 0.9 * q; g.drawImage(cdSoft('255,150,40'), -10, -58, 230, 116); g.restore(); }
    g.lineCap = 'round'; for (let i = 0; i < (low ? 9 : 28); i++) {
      const v = 520 + 620 * srnd(i + k0, 9311), T = 0.3 + 0.5 * srnd(i + k0, 9312), u = t / T; if (u >= 1) continue; const a = o.a + (srnd(i + k0, 9313) - 0.5) * 1.1, d = v * T * 0.5 * (1 - (1 - u) ** 2), L = 34 * (1 - u) ** 1.4 + 3, ca = Math.cos(a), sa = Math.sin(a), X = x + ca * d, Y = y + sa * d + 26 * u * u;
      for (const [w, c, o2] of [[5, '#ff6a12', 0.45], [2, '#ffe9b0', 1]]) { g.globalAlpha = o2 * Math.min(1, (1 - u) * 2.4); g.strokeStyle = c; g.lineWidth = w * (1 - 0.5 * u); g.beginPath(); g.moveTo(X - ca * L, Y - sa * L); g.lineTo(X, Y); g.stroke(); }
    }
    g.restore();
  },
});

// =============================================================== Gyro: bolas de acero con peso
// Esfera de metal con la luz quieta y el grabado girando debajo; alrededor, brazos de la espiral áurea que se abren.
// La del Ball Breaker es de oro viejo, con la espiral grabada y una calavera en relieve que mira hacia donde va.
function gyGrabado(q, H, oro) {   // surcos: canto oscuro por dentro y brillo por fuera
  const R = H * 0.9, os = oro ? '#5c3208' : '#063d2a', cl = oro ? '#fff0b0' : '#c9ffe4', V = (fn, w) => { q.lineCap = 'round'; for (const [c, z, o] of [[cl, w, 1.6], [os, w, 0]]) { q.save(); q.translate(o, o); q.strokeStyle = c; q.lineWidth = z; q.beginPath(); fn(); q.stroke(); q.restore(); } };
  for (let k = 0; k < 4; k++) V(() => { for (let i = 0; i <= 26; i++) { const u = i / 26, b = k * Math.PI / 2 + u * 2.5, d = R * 0.2 * Math.exp(u * 1.42); q[i ? 'lineTo' : 'moveTo'](Math.cos(b) * d, Math.sin(b) * d); } }, R * 0.06);
  V(() => q.arc(0, 0, R * 0.9, 0, TAU), R * 0.035); for (let i = 0; i < 16; i++) { const b = i * TAU / 16; q.fillStyle = os; q.beginPath(); q.arc(Math.cos(b) * R * 0.82, Math.sin(b) * R * 0.82, R * 0.022, 0, TAU); q.fill(); }
}
function gyCalavera(q, H) {   // frente a la derecha
  const s = H * 0.0105, P = () => { q.beginPath(); q.moveTo(-34 * s, 0); q.bezierCurveTo(-36 * s, -34 * s, 8 * s, -42 * s, 24 * s, -24 * s); q.bezierCurveTo(30 * s, -19 * s, 30 * s, -15 * s, 36 * s, -15 * s); q.lineTo(50 * s, -13 * s); q.quadraticCurveTo(56 * s, 0, 50 * s, 13 * s); q.lineTo(36 * s, 15 * s); q.bezierCurveTo(30 * s, 15 * s, 30 * s, 19 * s, 24 * s, 24 * s); q.bezierCurveTo(8 * s, 42 * s, -36 * s, 34 * s, -34 * s, 0); q.closePath(); };
  q.save(); q.translate(-6 * s, 0); q.lineJoin = 'round'; q.save(); q.translate(3, 4); P(); q.fillStyle = 'rgba(60,28,4,.55)'; q.fill(); q.restore();
  P(); const G = q.createRadialGradient(-14 * s, -18 * s, 2, 0, 0, 52 * s); G.addColorStop(0, '#fffbe6'); G.addColorStop(0.55, '#f0dca6'); G.addColorStop(1, '#b98a3c'); q.fillStyle = G; q.fill(); q.strokeStyle = '#4a2607'; q.lineWidth = 3.4 * s; q.stroke();
  for (const z of [-1, 1]) { q.fillStyle = '#2a1204'; q.beginPath(); q.ellipse(13 * s, z * 13 * s, 9.5 * s, 8.5 * s, z * 0.35, 0, TAU); q.fill(); q.fillStyle = '#ffd34a'; q.beginPath(); q.ellipse(15 * s, z * 12 * s, 3 * s, 2.6 * s, 0, 0, TAU); q.fill(); q.fillStyle = '#2a1204'; q.beginPath(); q.moveTo(33 * s, z * 1.2 * s); q.lineTo(26 * s, z * 5 * s); q.lineTo(26 * s, z * 1.2 * s); q.fill(); }
  q.strokeStyle = '#4a2607'; q.lineWidth = 2 * s; q.beginPath(); for (let i = -2; i <= 2; i++) { q.moveTo(38 * s, i * 5 * s); q.lineTo(52 * s, i * 4.6 * s); } q.moveTo(44.5 * s, -12 * s); q.lineTo(44.5 * s, 12 * s); q.stroke();
  q.lineWidth = 1.6 * s; q.beginPath(); q.moveTo(-30 * s, 8 * s); q.lineTo(-18 * s, 5 * s); q.lineTo(-12 * s, 11 * s); q.lineTo(-3 * s, 8 * s); q.stroke(); q.restore();
}
function gyBola(g, x, y, R, a, oro) {
  const N = oro ? 260 : 96, n = oro ? 'gyoro' : 'gyacero', low = OPT.fx === 'bajo', t = game.t, sp = t * (oro ? 5 : 20);
  const base = efEstHoja(n + 'b', N, (q, H) => { const r = H * 0.94, G = q.createRadialGradient(-r * 0.34, -r * 0.38, r * 0.04, 0, 0, r); (oro ? [[0, '#fff6cf'], [0.3, '#f6c93d'], [0.68, '#c98412'], [0.9, '#7a4207'], [1, '#a8690f']] : [[0, '#f4fffa'], [0.3, '#7fe0b4'], [0.68, '#1f9a66'], [0.9, '#0b4d35'], [1, '#22825c']]).forEach(c => G.addColorStop(...c)); q.fillStyle = G; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill(); });
  const gra = efEstHoja(n + 'g', N, (q, H) => gyGrabado(q, H, oro));
  const luz = efEstHoja(n + 'l', N, (q, H) => { const r = H * 0.94, G = q.createRadialGradient(-r * 0.3, -r * 0.34, r * 0.3, 0, 0, r); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(0.72, 'rgba(20,8,0,.22)'); G.addColorStop(1, 'rgba(20,8,0,.62)'); q.fillStyle = G; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill(); q.strokeStyle = oro ? '#3a1d04' : '#04271b'; q.lineWidth = H * 0.045; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.stroke();
    q.lineCap = 'round'; q.strokeStyle = oro ? 'rgba(255,214,120,.8)' : 'rgba(150,255,210,.75)'; q.lineWidth = H * 0.03; q.beginPath(); q.arc(0, 0, r * 0.93, 0.25, 1.35); q.stroke(); q.save(); q.rotate(-0.84); q.fillStyle = 'rgba(255,255,255,.92)'; q.beginPath(); q.ellipse(0, -r * 0.62, r * 0.27, r * 0.11, 0, 0, TAU); q.fill(); q.restore(); });
  g.save(); g.translate(x, y); g.globalAlpha = 0.36; g.drawImage(cdSoft('0,0,0'), -R * 1.1 + R * 0.24, -R * 1.1 + R * 0.34, R * 2.2, R * 2.2); g.globalAlpha = 1;
  const m = low ? 2 : oro ? 5 : 3; for (let k = 0; k < m; k++) {   // brazos de la espiral áurea: se abren girando y se afilan
    const u = (t * (oro ? 1.1 : 2.2) + k / m) % 1, o = Math.sin(u * Math.PI), b0 = sp * 0.35 + k * TAU / m; if (o < 0.05) continue; const Pu = [], Pd = [];
    for (let i = 0; i <= 14; i++) { const v = i / 14, b = b0 + v * 2.1, d = R * (1.06 + u * 0.35) * Math.exp(v * 0.62), w = R * 0.075 * Math.sin(Math.PI * Math.min(1, v * 1.05)) ** 0.8; Pu.push([Math.cos(b) * (d + w), Math.sin(b) * (d + w)]); Pd.unshift([Math.cos(b) * (d - w), Math.sin(b) * (d - w)]); }
    g.beginPath(); for (const p of Pu.concat(Pd)) g.lineTo(p[0], p[1]); g.closePath(); g.globalAlpha = 0.85 * o; g.lineJoin = 'round'; g.strokeStyle = oro ? '#a4660c' : '#0d7a50'; g.lineWidth = Math.max(1, R * 0.05); g.stroke(); g.fillStyle = oro ? '#ffe27a' : '#9dffd2'; g.fill();
  }
  g.globalAlpha = 1; g.drawImage(base, -R, -R, R * 2, R * 2); g.save(); g.rotate(sp); if (!oro) for (let i = low ? 0 : 1; i > 0; i--) { g.globalAlpha = 0.4; g.rotate(-0.4); g.drawImage(gra, -R, -R, R * 2, R * 2); g.rotate(0.4); g.globalAlpha = 1; } g.drawImage(gra, -R, -R, R * 2, R * 2); g.restore();
  if (oro) { g.save(); g.rotate(a); const c = efEstHoja('gycala', 220, gyCalavera), z = R * 0.8; g.drawImage(c, -z, -z, z * 2, z * 2); g.restore(); }
  g.drawImage(luz, -R, -R, R * 2, R * 2); g.restore(); g.globalAlpha = 1; return true;
}
// ---------------------------------------------------------------- Tracer: Rebobinar. Se la ve desandar, a toda velocidad y de espaldas, el camino que hizo de verdad en los últimos tres segundos
function rwViaje(h) {   // antes de moverla: guarda el camino (del presente al pasado) para dibujarlo
  const L = P.hist, n = L.length, pts = [Math.round(P.x - h.x), Math.round(P.y - h.y)]; for (let i = n - 1; i >= 0; i -= 2) pts.push(Math.round(L[i].x - h.x), Math.round(L[i].y - h.y)); pts.push(0, 0);
  rfx({ k: 'rwcamino', x: h.x, y: h.y, pts, q: P, life: 1.15 });
}
function rwCurva(o) {   // el camino, repartido por igual, con el rumbo de cada punto
  if (o._C) return o._C; const p = o.pts, S = [[p[0], p[1]]]; for (let i = 2; i < p.length; i += 2) if (Math.hypot(p[i] - S[S.length - 1][0], p[i + 1] - S[S.length - 1][1]) > 9) S.push([p[i], p[i + 1]]);
  const C = [], N = S.length; let D = 0; if (N < 2) return o._C = { C, D };
  for (let i = 0; i < N - 1; i++) { const a = S[Math.max(0, i - 1)], b = S[i], c = S[i + 1], d = S[Math.min(N - 1, i + 2)], m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 9)); for (let k = 0; k < m; k++) { const t = k / m, q = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); C.push([q(0), q(1), 0, 0]); } }
  C.push([S[N - 1][0], S[N - 1][1], 0, 0]); for (let i = 0; i < C.length; i++) { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)]; C[i][2] = Math.atan2(b[1] - a[1], b[0] - a[0]); if (i) D += Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]); C[i][3] = D; } return o._C = { C, D };
}
function rwCinta(g, C, i0, i1, w, col, al) {   // pincelada de luz por el camino: se afila hacia el pasado y hacia la cola
  if (i1 - i0 < 2) return; const A = [], B = []; for (let i = i0; i <= i1; i++) { const s = (i - i0) / (i1 - i0), k = w * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * s)), 0.8) * (0.8 + 0.35 * srnd(i, 6401)), n = C[i][2] + Math.PI / 2; A.push([C[i][0] + Math.cos(n) * k, C[i][1] + Math.sin(n) * k]); B.push([C[i][0] - Math.cos(n) * k, C[i][1] - Math.sin(n) * k]); }
  g.globalAlpha = al; g.fillStyle = col; g.beginPath(); for (const q of A) g.lineTo(q[0], q[1]); for (let i = B.length - 1; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.fill();
}
aiReg('rw', {
  air(o, f, x, y, g) {
    const { C, D } = rwCurva(o), low = OPT.fx === 'bajo', id = o.q && o.q.c || 'velocista'; g.save(); g.translate(x, y);
    const T = 0.42, u = Math.min(1, o.t / T), ce = easeOut(u), fin = clamp((o.t - T) / (o.life - T), 0, 1), n = C.length - 1;
    if (D > 30) {
      const i1 = Math.round(ce * n), i0 = Math.round(Math.max(0, (o.t - 0.12) / 0.75) * n * 0.98), v = 1 - fin * fin;
      rwCinta(g, C, i0, i1, 15, 'rgb(20,120,215)', 0.3 * v); rwCinta(g, C, i0, i1, 8, 'rgb(74,196,255)', 0.62 * v); rwCinta(g, C, i0, i1, 2.6, '#f2fcff', 0.95 * v);
      const paso = 40, m = Math.floor(D / paso); g.strokeStyle = '#d9f6ff'; g.lineCap = 'round'; g.lineJoin = 'round';   // las dos flechas de «rebobinar», sembradas por el camino
      for (let k = 1; k <= m; k++) { const i = C.findIndex(q => q[3] >= k * paso - 12); if (i < i0 || i > i1) continue; const q = C[i], b = clamp((i1 - i) / n * 5, 0, 1) * v * clamp((i - i0) / n * 8, 0, 1); g.save(); g.translate(q[0], q[1]); g.rotate(q[2]); g.globalAlpha = 0.9 * b; g.lineWidth = 2.6; for (const e of [-4, 4]) { g.beginPath(); g.moveTo(e - 4, -9); g.quadraticCurveTo(e + 2, -3.5, e + 3.4, 0); g.quadraticCurveTo(e + 2, 3.5, e - 4, 9); g.stroke(); } g.restore(); }
      const G = low ? 3 : 6; for (let k = G; k >= 0; k--) { const i = Math.round(clamp(easeOut(clamp((o.t - k * 0.055) / T, 0, 1)), 0, 1) * n); if (u >= 1 && i >= n) continue; const q = C[i]; bzGhost(g, q[0], q[1], q[2] + Math.PI, 1, (k ? 0.5 * (1 - k / (G + 1)) : 0.95) * v, '96,205,255', id); }   // de espaldas a su marcha: vuelve hacia atrás
    } else for (let k = 0; k < 3; k++) { const a = -o.t * 9 + k * TAU / 3, r = 34 * (1 - u) + 2; if (u < 1) bzGhost(g, Math.cos(a) * r, Math.sin(a) * r, a, 1, 0.7 * (1 - u * 0.5), '96,205,255', id); }
    if (u > 0.75) {   // al llegar, el tiempo se cierra sobre ella: las chispas entran en vez de salir
      const w = clamp((o.t - T * 0.75) / 0.6, 0, 1), k = Math.sin(w * Math.PI); g.globalAlpha = 0.8 * k; g.drawImage(cdSoft('120,215,255'), -58, -58, 116, 116); g.fillStyle = '#eafaff';
      for (let i = 0; i < (low ? 8 : 20); i++) { const a = i * TAU / (low ? 8 : 20) + srnd(i, 6402) * 0.5 - w * 1.4, d = 14 + (1 - w) * (40 + 46 * srnd(i, 6403)), l = 9 + 20 * (1 - w); g.save(); g.rotate(a); g.globalAlpha = 0.95 * k; g.beginPath(); g.moveTo(d, 0); g.quadraticCurveTo(d + 3, 2, d + l, 0.3); g.quadraticCurveTo(d + 3, -2, d, 0); g.fill(); g.restore(); }
    }
    g.restore();
  }
});
// ---- Ball Breaker de Gyro: el rectángulo áureo se traza en el suelo, cuadrado a cuadrado, y la bola deja un surco sembrado de espirales
const ZG_FI = (1 + Math.sqrt(5)) / 2, zgAurea = n => { const Q = []; let x = 0, y = 0, w = ZG_FI, h = 1; for (let i = 0; i < n; i++) { const s = Math.min(w, h), d = i % 4; let cx, cy, a; if (d === 0) { Q.push([x, y, s, cx = x + s, cy = y + s, a = Math.PI]); x += s; w -= s; } else if (d === 1) { Q.push([x, y, s, cx = x, cy = y + s, a = -Math.PI / 2]); y += s; h -= s; } else if (d === 2) { Q.push([x + w - s, y, s, cx = x + w - s, cy = y, a = 0]); w -= s; } else { Q.push([x, y + h - s, s, cx = x + s, cy = y + h - s, a = Math.PI / 2]); h -= s; } } return Q; }, ZG_Q = zgAurea(9);
const zgEspiral = () => rkSpr('zgespiral', 256, (k, s) => { k.translate(s / 2, s / 2); for (const [w, c, al] of [[1.5, '#3a2206', 0.75], [1, '#f2b41f', 1], [0.36, '#fff6cc', 1]]) { const A = [], B = []; for (let i = 0; i <= 120; i++) { const f = i / 120, a = f * TAU * 2.6, r = s * 0.46 * Math.exp(-0.17 * a), h = w * (1.4 + r * 0.07) * Math.sin(Math.PI / 2 * Math.min(1, 0.03 + f * 6)); A.push([Math.cos(a) * (r + h), Math.sin(a) * (r + h)]); B.push([Math.cos(a) * (r - h), Math.sin(a) * (r - h)]); } k.globalAlpha = al; k.fillStyle = c; k.beginPath(); for (const p of A) k.lineTo(p[0], p[1]); for (const p of B.reverse()) k.lineTo(p[0], p[1]); k.fill(); } });
aiReg('zg', {
  ground(o, f, x, y, g) {
    const low = OPT.fx === 'bajo', t = o.t, c = Math.cos(o.a), s = Math.sin(o.a), b = bullets.find(q => q.style === 'bbreak' && Math.abs((q.x - o.x) * s - (q.y - o.y) * c) < 40 && (q.x - o.x) * c + (q.y - o.y) * s > -20); if (b) o._L = (b.x - o.x) * c + (b.y - o.y) * s;
    const L = Math.max(0, o._L || 0), v = clamp((o.life - t) / 1.1, 0, 1); g.save(); g.translate(x, y); g.rotate(o.a);
    if (L > 6) {   // surco: hondo en medio, con la tierra apartada a los lados
      const G = g.createLinearGradient(0, -30, 0, 30); G.addColorStop(0, 'rgba(255,226,150,0)'); G.addColorStop(0.16, 'rgba(255,226,150,.3)'); G.addColorStop(0.27, 'rgba(40,22,6,.42)'); G.addColorStop(0.5, 'rgba(22,12,4,.6)'); G.addColorStop(0.73, 'rgba(40,22,6,.42)'); G.addColorStop(0.84, 'rgba(255,226,150,.3)'); G.addColorStop(1, 'rgba(255,226,150,0)'); g.globalAlpha = 0.85 * v; g.fillStyle = G; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -30, 44, -30); g.lineTo(Math.max(44, L - 26), -30); g.quadraticCurveTo(L + 6, -28, L + 6, 0); g.quadraticCurveTo(L + 6, 28, Math.max(44, L - 26), 30); g.lineTo(44, 30); g.quadraticCurveTo(14, 30, 0, 0); g.fill();
      const im = zgEspiral(); for (let i = 0, d = 62; d < L; i++, d += 78) { const e = clamp((L - d) / 90, 0, 1), k = 1 - (1 - e) ** 3, z = i % 2 ? 1 : -1, S = (74 + 34 * srnd(i, 6501)) * (0.35 + 0.65 * k), al = v * clamp(1.15 - (L - d) / 620, 0, 1); if (al < 0.02) continue; g.save(); g.translate(d, z * (30 + 12 * srnd(i, 6502))); g.rotate(-z * (1 - k) * 3.4 + srnd(i, 6503) * TAU); g.scale(1, z); g.globalAlpha = al; g.drawImage(im, -S / 2, -S / 2, S, S); g.restore(); }
    }
    if (t < 2.4) {   // el rectángulo áureo: cada cuadrado se dibuja dentro del anterior y la espiral los recorre
      const H = 236, k = 1 - clamp((t - 1.6) / 0.8, 0, 1), N = low ? 6 : 9; g.translate(-H * 0.62, -H * 0.5); g.lineCap = 'round'; g.lineJoin = 'round';
      for (let i = 0; i < N; i++) { const [a, e, w, cx, cy, A] = ZG_Q[i], u = clamp((t - i * 0.05) / 0.22, 0, 1); if (u <= 0) break; const W = w * H; g.globalAlpha = 0.16 * k * u; g.fillStyle = i % 2 ? '#ffe9a6' : '#f5b52a'; g.fillRect(a * H, e * H, W, W);
        for (const [lw, co, al] of [[5.4, '#4a2c06', 0.7], [2.8, '#ffd65c', 1]]) { g.lineWidth = lw * Math.max(0.35, 1 - i * 0.09); g.strokeStyle = co; g.globalAlpha = al * k * 0.8; g.setLineDash([W * 4 * u, W * 4]); g.strokeRect(a * H, e * H, W, W); g.setLineDash([]); }
        const q = clamp((t - 0.1 - i * 0.06) / 0.09, 0, 1); if (q > 0) for (const [lw, co, al] of [[12, '#4a2c06', 0.65], [8, '#ffbf2e', 1], [3, '#fffbe6', 1]]) { g.lineWidth = lw * Math.max(0.25, 1 - i * 0.1); g.strokeStyle = co; g.globalAlpha = al * k; g.beginPath(); g.arc(cx * H, cy * H, W, A, A + Math.PI / 2 * q); g.stroke(); } }
    }
    g.restore();
  }
});
// ---- Superpastilla de Pac-Man: el suelo se enciende como un laberinto de recreativa que se abre desde él, con sus puntos
const ZP_M = [[[0, 5], [0, 3.7]], [[1.25, 5], [2.5, 5]], [[3.8, 5], [5, 5], [5, 3.8]], [[0, 2.45], [1.2, 2.45]], [[1.25, 3.75], [2.5, 3.75]], [[2.45, 2.5], [2.45, 1.25]], [[3.75, 3.75], [3.75, 2.5]], [[5, 2.5], [5, 1.25]], [[3.75, 1.25], [3.75, 0]], [[2.45, 0], [3.75, 0]], [[5, 0], [6.2, 0]], [[3.75, 2.5], [2.45, 2.5]]];
const zpLaberinto = () => rkSpr('zplaberinto', 720, (k, S) => {
  const U = S / 12.4, H = S / 2, R = k.createRadialGradient(H, H, 0, H, H, H); R.addColorStop(0, 'rgba(5,8,44,.62)'); R.addColorStop(0.72, 'rgba(5,8,44,.5)'); R.addColorStop(1, 'rgba(5,8,44,0)');
  const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = S; const seg = []; for (const L of ZP_M) for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const l = L.map(p => [p[0] * a, p[1] * b]); for (let i = 1; i < l.length; i++) seg.push([l[i - 1], l[i]]); }
  const traza = (w, col, op) => { q.globalCompositeOperation = op; q.lineCap = 'round'; q.lineJoin = 'round'; q.lineWidth = w; q.strokeStyle = col; q.beginPath(); for (const [a, b] of seg) { q.moveTo(H + a[0] * U, H + a[1] * U); q.lineTo(H + b[0] * U, H + b[1] * U); } q.stroke(); };
  traza(U * 0.66, '#2f55ff', 'source-over'); traza(U * 0.54, '#000', 'destination-out'); traza(U * 0.36, '#7fa2ff', 'source-over'); traza(U * 0.29, '#000', 'destination-out');
  q.globalCompositeOperation = 'source-over'; const D = (x, y) => Math.min(...seg.map(([a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); }));
  for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const x = i * 0.625, y = j * 0.625; if ((i % 2 === 0 && j % 2 === 0) || Math.hypot(x, y) < 0.9 || D(x, y) < 0.56) continue; q.fillStyle = '#ffe9b0'; q.beginPath(); q.arc(H + x * U, H + y * U, U * 0.062, 0, TAU); q.fill(); }
  k.fillStyle = R; k.fillRect(0, 0, S, S); k.shadowColor = '#3a62ff'; k.shadowBlur = 16; k.drawImage(c, 0, 0); k.shadowBlur = 0; k.drawImage(c, 0, 0);
  k.globalCompositeOperation = 'destination-in'; const F = k.createRadialGradient(H, H, 0, H, H, H); F.addColorStop(0, '#000'); F.addColorStop(0.74, '#000'); F.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = F; k.fillRect(0, 0, S, S);
});
aiReg('zp', {
  ground(o, f, x, y, g) {
    const u = clamp(o.t / 0.55, 0, 1), e = 1 - (1 - u) ** 2.4, v = clamp((2.6 - o.t) / 0.7, 0, 1), R = 372, r = R * e;
    { const Q = o.q, X = Q && Q.x !== undefined ? Q.x - cam.x : x, Y = Q && Q.x !== undefined ? Q.y - cam.y : y, n = 16, k = (o.life - o.t) / o.life * n, fin = o.life - o.t < 2, R1 = 44, a1 = clamp((o.t - 0.5) / 0.5, 0, 1);   // lo que le queda: un corro de puntos que se va comiendo; al final parpadea en blanco, como los fantasmas
      if (Q && !Q.dead) for (let i = 0; i < n; i++) { const w = clamp(k - i, 0, 1) * a1; if (w <= 0) continue; const a = -Math.PI / 2 - (i + 0.5) * TAU / n, px = X + Math.cos(a) * R1, py = Y + Math.sin(a) * R1, z = (i % 4 ? 2.6 : 4.4) * (0.4 + 0.6 * w); g.globalAlpha = 0.85 * a1; g.fillStyle = '#10204f'; g.beginPath(); g.arc(px, py + 0.8, z + 1.5, 0, TAU); g.fill(); g.globalAlpha = a1; g.fillStyle = fin && Math.floor(o.t * 6) % 2 ? '#ffffff' : '#ffd98a'; g.beginPath(); g.arc(px, py, z, 0, TAU); g.fill(); } g.globalAlpha = 1; }
    if (v <= 0) return; g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, Math.max(1, r), 0, TAU); g.clip(); g.globalAlpha = v * (o.t > 1 ? 0.86 + 0.14 * Math.sin(o.t * 9) : 1); g.drawImage(zpLaberinto(), -R, -R, R * 2, R * 2); g.restore();
    if (u < 1) { g.save(); g.translate(x, y); g.globalAlpha = 1 - u * u; for (const [w, c] of [[9, 'rgba(47,85,255,.55)'], [3, '#cfdcff']]) { g.lineWidth = w; g.strokeStyle = c; g.setLineDash([26, 10]); g.beginPath(); g.arc(0, 0, r, o.t * 1.4, o.t * 1.4 + TAU); g.stroke(); } g.restore(); }
  }
});
// ---- Ulti de Deadpool: revienta como en una viñeta, con su estallido a tinta y su trama de puntos, y las dos katanas se abren en aspa
const zdPuntas = (R, r, sd) => { const p = new Path2D(); for (let i = 0; i < 26; i++) { const a = (i + 0.35 * (srnd(i, sd) - 0.5)) * TAU / 26, d = i % 2 ? r * (0.9 + 0.2 * srnd(i, sd + 1)) : R * (0.7 + 0.3 * srnd(i, sd + 2)); p.lineTo(Math.cos(a) * d, Math.sin(a) * d); } p.closePath(); return p; };
const zdVineta = () => rkSpr('zdvineta', 640, (k, S) => {
  k.translate(S / 2, S / 2); k.scale(S / 200, S / 200); k.lineJoin = 'round';
  const A = zdPuntas(97, 60, 6601), B = zdPuntas(80, 47, 6611); k.fillStyle = '#0c0b10'; k.fill(A);
  k.save(); k.scale(0.93, 0.93); const G = k.createRadialGradient(0, 0, 10, 0, 0, 95); G.addColorStop(0, '#e8313a'); G.addColorStop(0.6, '#c4161f'); G.addColorStop(1, '#8d0c14'); k.fillStyle = G; k.fill(A); k.clip(A);
  k.fillStyle = 'rgba(20,4,8,.62)'; for (let i = -24; i <= 24; i++) for (let j = -24; j <= 24; j++) { const x = (i + (j & 1) / 2) * 4.6, y = j * 4, d = Math.hypot(x, y), r = clamp((d - 42) / 46, 0, 1) * 2.35; if (r > 0.25) { k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); } } k.restore();   // la trama engorda hacia las puntas
  k.save(); k.rotate(0.2); k.fillStyle = '#0c0b10'; k.fill(B); k.scale(0.92, 0.92); k.fillStyle = '#fff4d6'; k.fill(B); k.clip(B); k.fillStyle = 'rgba(245,170,50,.75)'; for (let i = -22; i <= 22; i++) for (let j = -24; j <= 24; j++) { const x = (i + (j & 1) / 2) * 4.2, y = j * 3.6, r = clamp((Math.hypot(x, y) - 24) / 40, 0, 1) * 2; if (r > 0.25) { k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); } } k.restore();
});
aiReg('zd', {
  ground(o, f, x, y, g) {
    const u = clamp(o.t / 0.2, 0, 1), v = clamp((o.life - o.t) / 0.45, 0, 1), z = u < 1 ? 1.12 * (1 - (1 - u) ** 3) : 1 + 0.12 * Math.exp(-(o.t - 0.2) * 9) * Math.cos((o.t - 0.2) * 26), R = 172 * z; g.save(); g.translate(x, y); g.rotate(o.a); g.globalAlpha = v; g.drawImage(zdVineta(), -R, -R, R * 2, R * 2); g.restore();
  },
  air(o, f, x, y, g) {
    const t = o.t, im = dpKatana(), e = easeOut(clamp(t / 0.26, 0, 1)), v = clamp((o.life - t) / 0.3, 0, 1), Q = o.q, q = Q && Q.x !== undefined ? [Q.x - cam.x, Q.y - cam.y] : [x, y]; g.save(); g.translate(q[0], q[1]);
    for (const s of [-1, 1]) { const a = -Math.PI / 2 + s * (0.72 + 2.5 * (1 - e)), T = 88; g.globalAlpha = v; g.save(); g.rotate(a); g.translate(30, 0); g.scale(1, s); g.drawImage(im, -T, -T, T * 2, T * 2); g.restore(); if (e < 1 || t < 0.42) efTajo(g, 0, 0, 112, a, 1.9, -s, clamp(t / 0.42, 0, 1), '#e4eaf1', 0.9 * v); }
    g.restore();
  }
});
// ---- las bolas gigantes de las ultis que topan con un tronco o una pared: se aplastan y se deshacen en lenguas que rebotan (sin daño: eso no cambia)
function zrRompe(b) { const a = Math.atan2(b.vy, b.vx); rfx({ k: 'zrrompe', x: b.x + Math.cos(a) * b.r * 0.3, y: b.y + Math.sin(a) * b.r * 0.3, a, R: Math.max(b.r, 20), col: b.color, life: 0.75 }); game.shake = Math.max(game.shake, 6); }
aiReg('zr', {
  air(o, f, x, y, g) {   // se aplasta contra el obstáculo, le deja la marca al rojo y revienta hacia atrás en un abanico de hebras con esquirlas que saltan
    const u = clamp(o.t / o.life, 0, 1), R = o.R, low = OPT.fx === 'bajo', N = efNovaTen(o.col), px = x + Math.cos(o.a) * R * 0.45, py = y + Math.sin(o.a) * R * 0.45; g.save();
    if (R > 12) efMarca(g, px, py, R * 0.95, Math.min(0.99, 0.05 + 0.95 * u), efRGB(o.col), R, 0);
    g.save(); g.translate(x, y);
    if (u < 0.35) { const q = u / 0.35; g.save(); g.rotate(o.a); g.translate(R * 0.25 * q, 0); g.scale(1 - 0.75 * q, 1 + 0.6 * q); efBola(g, 0, 0, R * (1 - 0.3 * q), o.col, 1 - q * q, o.t * 9, 3); g.restore(); }
    if (N) { const z = R * (low ? 2.3 : 2.9); g.save(); g.rotate(o.a); g.beginPath(); g.rect(-z * 1.4, -z * 1.4, z * 1.4 + R * 0.75, z * 2.8); g.clip(); g.translate(-R * 0.15, 0); g.scale(0.82, 1); efNova(g, N, 0, 0, z, 0.04 + 0.95 * u, 1 + R % 3, 1); g.restore(); }
    g.restore();
    if (u < 0.8) efArco(g, x, y, R * (0.8 + 2.3 * easeOut(u)), u, o.col, 0.95, o.a + Math.PI, 2.5);
    const n = low ? 5 : 10; for (let i = 0; i < n; i++) { const q = srnd(i, 6701), a = o.a + Math.PI + ((i + 0.5) / n * 2 - 1 + 0.2 * (q - 0.5)) * 1.35, d = R * (0.3 + (1.6 + 1.5 * srnd(i, 6702)) * easeOut(u)), h = Math.sin(Math.PI * u) * 22 * (0.5 + q); efPiedra(g, x + Math.cos(a) * d, y + Math.sin(a) * d - h, 2.5 + 4.5 * srnd(i, 6703), i, a + u * 9, 1 - u ** 3); }
    g.restore();
  }
});

// ---------------------------------------------------------------- Naruto: ¡PUF!, la nube de los clones de sombra al aparecer y al deshacerse
function zcPuf(x, y) { rfx({ k: 'zcpuf', x, y, life: 0.9, s: Math.floor(Math.abs(x * 7 + y * 3)) % 97 }); }
aiReg('zc', {
  air(o, f, x, y, g) {   // estalla apretada, se abre por el centro (para que se vea quién sale) y se va en volutas
    const low = OPT.fx === 'bajo', n = low ? 5 : 8, e = 1 - (1 - f) ** 3, al = f < 0.22 ? 1 : (1 - (f - 0.22) / 0.78) ** 1.5; g.save();
    if (f < 0.25) { g.globalAlpha = 0.8 * (1 - f / 0.25); g.drawImage(cdSoft('255,255,255'), x - 62, y - 62, 124, 124); }
    g.globalAlpha = 0.24 * al; g.drawImage(cdSoft('20,24,48'), x - 58, y - 46, 124, 112);   // sombra en el suelo
    if (f < 0.3) efBocanada(g, x, y, 44 + 40 * f, 0.1 + f, '#ffffff', 1 - f / 0.3, o.s);
    for (let i = 0; i < n; i++) { const r1 = srnd(o.s + i, 811), a = i * TAU / n + r1 * 0.7 + f * 0.5, d = 8 + (44 + 20 * srnd(o.s + i, 812)) * e, r = (24 + 14 * srnd(o.s + i, 813)) * (0.7 + 0.75 * e); efBocanada(g, x + Math.cos(a) * d, y + Math.sin(a) * d, r, clamp(0.12 + f * (0.8 + 0.25 * r1), 0, 0.98), i % 3 ? '#ffffff' : '#e3e8fb', al * 0.92, o.s + i * 3.1); }
    if (!low) for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + srnd(o.s + i, 815), d = 26 + 74 * e; g.globalAlpha = Math.max(0, 0.9 - f * 1.8); g.fillStyle = '#fff'; efPuaR(g, x + Math.cos(a) * d, y + Math.sin(a) * d, x + Math.cos(a) * (d + 15 * (1 - f)), y + Math.sin(a) * (d + 15 * (1 - f)), 3); }
    g.restore();
  }
});
aiReg('em', { air(o, f, x, y, g) { if (o.k === 'empuje') { g.strokeStyle = 'rgba(235,225,220,.5)'; g.lineWidth = 3; efEmpujeAire(g, o, x, y); } else if (o.k === 'emlente' && OPT.fx !== 'bajo') {   // onda de presión que dobla el aire: entera o en abanico (a, arc)
  const R = o.R * (1 - (1 - f) ** 2.4), v = (1 - f) ** 0.8; g.save(); if (o.arc) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, o.R + 10, o.a - o.arc / 2, o.a + o.arc / 2); g.clip(); } efLente(g, x, y, R, Math.min(R * 0.5, o.w || 46), 0.12 * v); g.restore(); } } });   // Empuje de la Fuerza (Vader), aplauso de Hulk, Sonic Boom de Peacemaker y rugido de Broly
// ---------------------------------------------------------------- Proyectiles gigantes: la pompa de Bob Esponja y el shuriken de Zane. Prefijo `zh`
function zhPompas(b, x, y, R) {   // pompitas que giran dentro de la grande y otras que se le escapan por detrás
  const t = game.t, low = OPT.fx === 'bajo', im = rkSpr('zhpompa', 256, (g, S) => { const H = S / 2, d = g.createRadialGradient(H, H, H * 0.3, H, H, H - 4); d.addColorStop(0, 'rgba(96,176,236,.10)'); d.addColorStop(0.62, 'rgba(84,164,232,.20)'); d.addColorStop(0.88, 'rgba(96,120,226,.42)'); d.addColorStop(0.97, 'rgba(210,96,196,.62)'); d.addColorStop(1, 'rgba(40,70,150,.75)'); g.fillStyle = d; g.beginPath(); g.arc(H, H, H - 4, 0, TAU); g.fill(); });   // tinte azulado con el canto oscuro: sin él, en la nieve no se veía
  ctx.drawImage(im, x - R * 1.1, y - R * 1.1, R * 2.2, R * 2.2);
  for (let i = 0; i < (low ? 2 : 5); i++) { const a = t * (1.1 + 0.5 * srnd(i, 6801)) * (i % 2 ? 1 : -1) + i * 2.4, d = R * (0.25 + 0.42 * srnd(i, 6802)); efPompa(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85, R * (0.1 + 0.13 * srnd(i, 6803)), 0.9, i); }
  if (!low && t - (b._zh || 0) > 0.07) { b._zh = t; const a = Math.atan2(b.vy, b.vx) + Math.PI + rand(-0.9, 0.9); rfx({ k: 'pompa', x: b.x + Math.cos(a) * R * 0.9, y: b.y + Math.sin(a) * R * 0.9, vx: Math.cos(a) * 26, vy: Math.sin(a) * 26 - 8, drag: 0.5, life: rand(0.6, 1.1), s: rand(4, 10), sd: Math.random() * 6 }); }
}
function zhGota(g, x, y, l, a, k = 1.6) { g.fillStyle = '#3f86c4'; g.beginPath(); g.ellipse(x, y, l * k + 0.8, l + 0.8, a, 0, TAU); g.fill(); g.fillStyle = '#d8f1ff'; g.beginPath(); g.ellipse(x, y, l * k, l * 0.85, a, 0, TAU); g.fill(); }
function zhEscarcha(b) {   // por donde pasa brotan carámbanos a los dos lados, inclinados hacia delante
  if (b._zx !== undefined && Math.hypot(b.x - b._zx, b.y - b._zy) < (OPT.fx === 'bajo' ? 64 : 34)) return; b._zx = b.x; b._zy = b.y; b._zn2 = (b._zn2 || 0) + 1;
  kfx({ k: 'zhhielo', x: b.x, y: b.y, a: Math.atan2(b.vy, b.vx), sd: b._zn2, life: 1.7 });
}
aiReg('zh', {
  ground(o, f, x, y, g) {
    if (o.k === 'zhcharco') { g.save(); efSinMuros(g, x, y, o.R * 1.6); efSalpicon(g, x, y, o.R * 0.95 * rkOut(Math.min(1, o.t / 0.22)) * (1 - 0.12 * f), '#6fb4e8', 0.72 * Math.min(1, (1 - f) * 2.5), o.sd); g.restore(); return; }
    if (o.k !== 'zhhielo') return; const e = rkBack(Math.min(1, o.t / 0.22)), al = Math.min(1, (1 - f) * 2.6), low = OPT.fx === 'bajo'; g.save(); efSinMuros(g, x, y, 60); g.translate(x, y); g.rotate(o.a);
    g.globalAlpha = al * 0.5; g.drawImage(cdSoft('196,232,255'), -34, -24, 68, 48);
    for (const s of [1, -1]) for (let i = 0; i < (low ? 1 : 2); i++) { const n = o.sd * 4 + i * 2 + (s > 0 ? 1 : 0), L = (24 + 26 * srnd(n, 6811)) * e, a = s * (0.75 + 0.5 * srnd(n, 6812)), px = (srnd(n, 6813) - 0.5) * 30, py = s * (9 + 7 * i); g.globalAlpha = al * 0.3; g.drawImage(cdSoft('12,30,66'), px - 2, py - 7 + 3, L * 0.8, 14); efEstacaHielo(g, px + Math.cos(a) * L * 0.4, py + Math.sin(a) * L * 0.4, L, a, al); }
    g.restore();
  },
  air(o, f, x, y, g) {
    const u = clamp(f, 0, 1), e = easeOut(u), low = OPT.fx === 'bajo'; g.save();
    if (o.k === 'zhpompa') {   // la película se abre por un punto y se recoge; quedan gotas de jabón y pompas sueltas
      const R = o.R * 2, w = 1 - Math.min(1, u * 2.6); if (w > 0) { g.save(); g.beginPath(); g.moveTo(x, y); g.arc(x, y, R * 1.6, o.a + Math.PI * (1 - w), o.a + Math.PI * (1 + w)); g.clip(); efPompa(g, x, y, R * (1 + 0.14 * u), 1, 0.4); g.restore(); }
      for (let i = 0; i < (low ? 9 : 20); i++) { const a = i * TAU / (low ? 9 : 20) + 0.3 * srnd(i + o.sd, 6821), d = R * (0.86 + (0.35 + 0.75 * srnd(i + o.sd, 6822)) * e), l = 3.4 * (0.5 + srnd(i, 6823)) * (1 - u); g.globalAlpha = Math.min(1, (1 - u) * 1.8); zhGota(g, x + Math.cos(a) * d, y + Math.sin(a) * d, l, a); }   // gotas de jabón
      for (let i = 0; i < (low ? 3 : 7); i++) { const a = i * 2.4 + o.sd, d = R * (0.2 + 0.75 * e * (0.5 + 0.6 * srnd(i + o.sd, 6824))), v = 0.55 + 0.45 * srnd(i, 6825); if (u < v) efPompa(g, x + Math.cos(a) * d, y + Math.sin(a) * d - 16 * e, R * (0.13 + 0.14 * srnd(i, 6826)), 1, i); }
    } else if (o.k === 'zhsombra') {   // hondura: la sombra del pozo cae sobre los que están dentro
      const R = o.R * 0.98; g.globalAlpha = 0.5 * Math.min(1, o.t * 5) * Math.min(1, (o.life - o.t) * 3); g.drawImage(cdSoft('18,9,4'), x - R, y - R, R * 2, R * 2);
    } else if (o.k === 'zhlagrima') {   // la lágrima se estampa: corona de agua hacia delante y lagrimitas que saltan
      const R = o.R, N = low ? 9 : 18, v = 1 - u * u; efOnda(g, x, y, R * (0.7 + 2 * e), Math.min(0.96, u), '#8fd0ff', 0.9 * v, low);
      for (let i = 0; i < N; i++) { const a = o.a + (srnd(i + o.sd, 6841) - 0.5) * (i % 3 ? 2.2 : TAU), d = R * (0.5 + (1 + 2.4 * srnd(i + o.sd, 6842)) * e), h = R * 1.3 * srnd(i, 6843) * Math.sin(Math.PI * Math.min(1, u * 1.15)); g.globalAlpha = Math.min(1, (1 - u) * 2.4); zhGota(g, x + Math.cos(a) * d, y + Math.sin(a) * d - h, (2.2 + 4.2 * srnd(i, 6844)) * (1 - 0.5 * u), a, 1.9 - 0.8 * u); }
    } else if (o.k === 'zhestrella') {   // el shuriken estalla en esquirlas de hielo que salen despedidas
      const R = o.R * 2, al = Math.min(1, (1 - u) * 2.2), N = low ? 8 : 14; if (u < 0.3) { g.globalAlpha = 1 - u / 0.3; g.drawImage(cdSoft('225,244,255'), x - R * 1.7, y - R * 1.7, R * 3.4, R * 3.4); }
      for (let i = 0; i < N; i++) { const a = i * TAU / N + 0.4 * srnd(i + o.sd, 6831), d = R * (0.3 + (1.1 + 1.2 * srnd(i + o.sd, 6832)) * e), L = R * (0.55 + 0.6 * srnd(i, 6833)) * (1 - 0.5 * u); efEstacaHielo(g, x + Math.cos(a) * d, y + Math.sin(a) * d + 14 * u * u, L, a + (srnd(i, 6834) - 0.5) * 3 * u, al); }
      if (!low) for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + o.sd; efBocanada(g, x + Math.cos(a) * R * 0.8 * e, y + Math.sin(a) * R * 0.8 * e, R * 0.7, Math.min(0.98, u), '#e6f5ff', 0.55 * (1 - u), i + o.sd); }
    }
    g.restore();
  }
});
// Trampa de túnel del Topo: la tierra se hunde y queda un pozo con galerías (arte/madriguera.py); los de dentro quedan en sombra
SKZ.zhpozo = function (z, x, y, fade) {
  const g = ctx, im = artGet('fx-madriguera'), sd = (z.x * 3 + z.y * 5) & 1023, u = Math.min(1, z.t / 0.34), fin = Math.min(1, Math.max(0, (z.life - z.t) / 0.5)), low = OPT.fx === 'bajo';
  if (!im) { efAura(g, x, y, z.r, z.col, fade, z.t, z.x * 0.01); return; }
  const k = (0.12 + 0.88 * rkBack(u)) * (0.2 + 0.8 * rkOut(fin)), W = z.r / 92 * 300 * k, t = u < 1 ? 2.5 * (1 - u) : 0;
  g.save(); efSinMuros(g, x, y, z.r * 1.7); g.globalAlpha = Math.min(1, u * 9) * Math.min(1, fin * 4); g.translate(x + Math.sin(z.t * 90) * t, y + Math.cos(z.t * 77) * t); g.rotate(sd); g.drawImage(im, -W / 2, -W / 2, W, W); g.restore();
  if (!z._zh) { z._zh = 1; rfx({ k: 'zhsombra', x: z.x, y: z.y, R: z.r, life: Math.max(0.3, z.life - z.t) }); if (!low) for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + srnd(i + sd, 6901); rkChunk(z.x + Math.cos(a) * z.r * 0.6, z.y + Math.sin(a) * z.r * 0.6, a, 120 + 190 * srnd(i + sd, 6902), i % 2 ? '#7a4e2c' : '#5a3820'); } kjDust(z.x, z.y, z.r * 0.8, 0.7); }
};
