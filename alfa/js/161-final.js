'use strict';
// =============================================================== La escena del final
// Franja de encima de los datos: el sitio exacto donde acabó la partida, el personaje (tendido, en pie sobre un sello de oro si hay récord, o de vuelta a casa si se sale) y, enfrente, quien lo derribó.
// Solo es dibujo sobre el lienzo #overLienzo; se mueve mientras el panel está a la vista. Prefijo: fe
const FE = { foto: false, o: null };
function feFondo() {   // el campo de batalla tal como quedó, sin marcador ni luces de cine
  const w = VW, h = VH, c = document.createElement('canvas'), k = Math.min(2, ctx.canvas.width / Math.max(1, VW)); c.width = Math.round(w * k); c.height = Math.round(h * k); FE.foto = true;
  try { render(); c.getContext('2d').drawImage(ctx.canvas, 0, 0, ctx.canvas.width, ctx.canvas.height, 0, 0, c.width, c.height); } catch (e) { } FE.foto = false; return { c, k };
}
function feMalo(k) {   // el que te derribó, sin su medalla, en una hoja grande
  const N = 420, m = document.createElement('canvas'); m.width = m.height = N; const q = m.getContext('2d'); q.scale(N / 72, N / 72); q.imageSmoothingQuality = 'high'; bestiaDibuja(k, q, Math.PI - 0.22); return m;   // mira a quien ha derribado
}
function feSilueta(c, col) { const s = document.createElement('canvas'); s.width = c.width; s.height = c.height; const g = s.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, s.width, s.height); return s; }
function feHeroe(modo) {   // tendido con su arma suelta al lado, o en pie
  if (modo === 'cae') { const viejo = P._caeS; P._caeS = null; const h = caeHoja(P); P._caeS = viejo; return { c: h.c, w: h.w, z: 2.2 }; }
  const N = 420, c = document.createElement('canvas'); c.width = c.height = N; withCtx(c.getContext('2d'), () => { ctx.save(); try { drawAvatar(P.c, N / 2, N / 2, 0, { t: 1.3, scale: 3.4, noShadow: true }); } catch (e) { } ctx.restore(); }); return { c, z: 3.4 };
}
function finEscena(quit, gk, record) {
  const cv = $('overLienzo'), modo = quit ? 'vuelve' : record ? 'record' : 'cae', F = feFondo(), o = FE.o = { t0: performance.now(), n: 0, modo, F, px: P.x - cam.x, py: P.y - cam.y, col: modo === 'record' ? '#ffc53d' : quit ? P.c.color : '#ff5a4a', heroe: feHeroe(modo), malo: gk && !quit ? feMalo(gk) : null, jefe: !!gk && gk.startsWith('jefe:'), gk, aura: gk && gk.startsWith('jefe:') ? BO_AURA[gk.slice(5)] || '255,120,90' : '255,90,70' };
  if (o.malo) o.silueta = feSilueta(o.malo, '#05060c'); $('overEsc').style.setProperty('--ec', o.col); $('overEsc').dataset.modo = modo;
  listaMas($('overList')); const paso = now => { if (FE.o !== o || state !== 'gameover' || !cv.isConnected) return; if ((o.n++ & 1) === 0) { const t = (now - o.t0) / 1000; if (o.malo && !o.re && t > 0.7) { o.re = 1; o.malo = feMalo(gk); o.silueta = feSilueta(o.malo, '#05060c'); } try { fePinta(cv, o, Math.max(0, t)); } catch (e) { } } requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
}
function fePortal(g, x, y, R, t, low) {   // al salirse: el portal de vuelta, con la base al otro lado
  if (R < 2) return; const n = NV.on ? 'ciudadela-nieve' : 'ciudadela', im = artGet(MOBILE ? n + '-m' : n) || artGet(n + '-s'); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7; g.drawImage(cdSoft('120,180,255'), x - R * 2, y - R * 2, R * 4, R * 4); g.restore();
  g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); g.fillStyle = '#16264a'; g.fillRect(x - R, y - R, R * 2, R * 2); if (im) { const k = im.naturalWidth / 3200, L = 760, sx = 1600 + Math.sin(t * 0.23) * 130, sy = 1150 + Math.cos(t * 0.19) * 90; g.drawImage(im, (sx - L / 2) * k, (sy - L / 2) * k, L * k, L * k, x - R, y - R, R * 2, R * 2); } const G = g.createRadialGradient(x, y, R * 0.55, x, y, R); G.addColorStop(0, 'rgba(150,200,255,0)'); G.addColorStop(1, 'rgba(120,175,255,.75)'); g.fillStyle = G; g.fillRect(x - R, y - R, R * 2, R * 2); g.restore();
  efMandala(g, x, y, R * 1.3, t * 0.35, 1, '150,200,255', 'corona');
}
function fePinta(cv, o, t) {
  const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return; const k = Math.min(2, window.devicePixelRatio || 1), g = cv.getContext('2d'), low = OPT.fx === 'bajo'; if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); } g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingQuality = 'high';
  const e = easeOut(clamp(t / 0.9, 0, 1)), alto = W < 560 && H > 200, HE = alto ? H - 114 : H, u = HE / (alto ? 150 : 168), hx = W * (alto ? (o.modo !== 'vuelve' && !o.malo ? 0.5 : o.modo === 'record' ? 0.33 : 0.27) : o.modo === 'vuelve' ? 0.17 : 0.15), hy = HE * (alto ? 0.6 : 0.56), z = 1.5 * u * (1.16 - 0.16 * e) * Math.max(1, W / (900 * u) * 0.9), F = o.F;
  // el suelo: ampliado y centrado en el personaje; las orillas que falten se rellenan estirando el propio cuadro
  let x0 = o.px - hx / z, y0 = o.py - hy / z; const vw = W / z, vh = H / z; x0 = clamp(x0, 0, Math.max(0, VW - vw)); y0 = clamp(y0, 0, Math.max(0, VH - vh)); g.drawImage(F.c, x0 * F.k, y0 * F.k, Math.min(vw, VW) * F.k, vh * F.k, 0, 0, W, H);
  const oro = o.modo === 'record', tin = oro ? '120,74,8' : o.modo === 'cae' ? '96,10,18' : '16,30,70'; g.fillStyle = `rgba(${tin},.3)`; g.fillRect(0, 0, W, H);
  let G; if (alto) { G = g.createLinearGradient(0, HE * 0.72, 0, H); G.addColorStop(0, 'rgba(5,6,14,0)'); G.addColorStop(0.42, 'rgba(5,6,14,.82)'); G.addColorStop(1, 'rgba(5,6,14,.92)'); g.fillStyle = G; g.fillRect(0, 0, W, H); }   // en vertical, la escena arriba y el texto debajo
  else { G = g.createLinearGradient(0, 0, W, 0); G.addColorStop(0, 'rgba(5,6,14,.34)'); G.addColorStop(0.16, 'rgba(5,6,14,.05)'); G.addColorStop(0.36, 'rgba(5,6,14,.74)'); G.addColorStop(0.64, 'rgba(5,6,14,.78)'); G.addColorStop(1, 'rgba(5,6,14,.42)'); g.fillStyle = G; g.fillRect(0, 0, W, H); }
  G = g.createLinearGradient(0, 0, 0, H); G.addColorStop(0, 'rgba(5,6,14,.45)'); G.addColorStop(0.3, 'rgba(5,6,14,0)'); G.addColorStop(0.72, 'rgba(5,6,14,0)'); G.addColorStop(1, 'rgba(5,6,14,.6)'); g.fillStyle = G; g.fillRect(0, 0, W, H);
  if (o.malo) {   // el que manda ahora: asoma por la derecha, respira y arde por detrás
    const s = (o.jefe ? (alto ? 196 : 252) : (alto ? 140 : 168)) * u * (oro ? 0.86 : 1) * (1 + 0.014 * Math.sin(t * 1.9)), mx = W * (alto ? 0.75 : 0.862) + (1 - easeOut(clamp((t - 0.15) / 0.6, 0, 1))) * W * 0.12, my = HE * (alto ? 0.56 : 0.52) + Math.sin(t * 1.9) * 1.5 * u, a = clamp((t - 0.1) / 0.35, 0, 1);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (oro ? 0.3 : 0.62) * (0.88 + 0.12 * Math.sin(t * 3.1)); g.drawImage(cdSoft(o.aura), mx - s * 0.85, my - s * 0.75, s * 1.7, s * 1.5); g.restore();
    g.globalAlpha = a * 0.55; g.drawImage(o.silueta, mx - s / 2 + 7 * u, my - s / 2 + 12 * u, s, s); g.globalAlpha = a; g.drawImage(o.malo, mx - s / 2, my - s / 2, s, s); if (oro) { g.globalAlpha = a * 0.5; g.drawImage(o.silueta, mx - s / 2, my - s / 2, s, s); } g.globalAlpha = 1;
  }
  else if (o.modo === 'vuelve') fePortal(g, W * (alto ? 0.74 : 0.845), HE * (alto ? 0.54 : 0.5), (alto ? 56 : 57) * u * easeOut(clamp((t - 0.1) / 0.7, 0, 1)), t, low);
  const h = o.heroe, r = (P.c.r || 16), esc = (oro ? (alto ? (o.malo ? 1.75 : 1.95) : 2.15) : o.modo === 'cae' ? 2 : 2.05) * u, S = h.c.width / h.z * esc, R = r * esc;
  g.globalAlpha = 0.6; g.drawImage(cdSoft('4,4,14'), hx - R * 1.9 + 3, hy - R * 1.4 + 8 * u, R * 3.8, R * 3.2); g.globalAlpha = 1;
  if (oro) { const n = easeOut(clamp(t / 0.6, 0, 1)); g.save(); g.translate(hx, hy); g.globalCompositeOperation = 'lighter'; efHaces(g, 150 * u * n, low ? 8 : 14, '255,190,60', '255,246,214', 0.62, t * 0.16); g.globalAlpha = 0.6; g.drawImage(cdSoft('255,190,70'), -96 * u, -96 * u, 192 * u, 192 * u); g.restore(); efMandala(g, hx, hy + 3, 62 * u * n, t * 0.5, 0.95, '255,200,80', 'estrella'); }
  else if (o.modo === 'vuelve') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.34; const c = cdSoft(efRGB(P.c.color)); g.drawImage(c, hx - 90 * u, hy - 90 * u, 180 * u, 180 * u); g.restore(); }
  if (h.w) { g.save(); g.translate(hx + R * 2, hy + R * (alto ? 0.5 : 0.3)); g.rotate(-0.28); g.globalAlpha = 0.5; g.drawImage(cdSoft('4,4,14'), -R * 0.6, -R * 0.4, R * 2.6, R * 1.1); g.globalAlpha = 1; g.drawImage(h.w, -S / 2, -S / 2, S, S); g.restore(); }
  g.save(); g.translate(hx, hy); if (o.modo === 'cae') g.rotate(-2.2); else g.scale(1 + 0.012 * Math.sin(t * 2.4), 1 + 0.012 * Math.sin(t * 2.4)); g.drawImage(h.c, -S / 2, -S / 2, S, S); g.restore();
  if (o.modo === 'cae') { g.save(); g.scale(u * 1.5, u * 1.5); withCtx(g, () => efAturde(g, hx / u / 1.5, (hy - R * 1.12) / u / 1.5)); g.restore(); }
  g.save(); g.globalCompositeOperation = 'lighter'; const c = cdSoft(oro ? '255,200,90' : o.modo === 'cae' ? '255,110,60' : efRGB(P.c.color)), w = cdSoft('255,250,235'); for (let i = 0; i < (low ? 10 : 30); i++) { const v = (t * (0.07 + 0.08 * srnd(i, 911)) + srnd(i, 912)) % 1, x = W * srnd(i, 913) + Math.sin(t * 0.9 + i * 2.1) * 9 * u, y = H * (1.08 - 1.16 * v), m = (1.3 + 2.4 * srnd(i, 914)) * u; g.globalAlpha = Math.sin(Math.PI * v) * 0.8; g.drawImage(c, x - m * 2.4, y - m * 2.4, m * 4.8, m * 4.8); g.drawImage(w, x - m * 0.7, y - m * 0.7, m * 1.4, m * 1.4); } g.restore();   // pavesas que suben
  if (oro) { const K = ['#ffd84a', '#ff5d7a', '#4cc9ff', '#7be06a', '#c58bff', '#ffffff']; for (let i = 0; i < (low ? 22 : 64); i++) { const v0 = srnd(i, 921) * 1.6, q = t - 0.15 - v0; if (q < 0) continue; const per = 3.4 + 2 * srnd(i, 922), v = (q % per) / per, x = W * srnd(i, 923) + Math.sin(q * 2 + i) * 12 * u, y = -10 + (H + 20) * v, a = q * (3 + 4 * srnd(i, 924)) + i, s = (3 + 3 * srnd(i, 925)) * u; g.save(); g.translate(x, y); g.rotate(a * 0.6); g.scale(1, Math.cos(a)); g.fillStyle = K[i % 6]; g.globalAlpha = 0.95; g.fillRect(-s, -s * 0.5, s * 2, s); g.fillStyle = 'rgba(0,0,0,.22)'; if (Math.cos(a) < 0) g.fillRect(-s, -s * 0.5, s * 2, s); g.restore(); } }   // papelillos
  if (t < 0.35) { g.globalAlpha = 1 - t / 0.35; g.fillStyle = oro ? '#fff3cf' : o.modo === 'cae' ? '#ffd9d2' : '#eef4ff'; g.fillRect(0, 0, W, H); } g.globalAlpha = 1;
}

function listaMas(el) {   // lista más larga que su hueco: el borde de abajo se desvanece con una flecha hasta que se llega al final
  const mira = () => { el.classList.toggle('mas', el.scrollHeight - el.clientHeight - el.scrollTop > 6); }; if (!el._mas) { el._mas = 1; el.addEventListener('scroll', mira, { passive: true }); window.addEventListener('resize', mira); } el.scrollTop = 0; requestAnimationFrame(mira); setTimeout(mira, 400);
}
