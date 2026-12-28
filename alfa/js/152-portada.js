'use strict';
// =============================================================== Portada
// Lo primero que se ve: el rótulo (arte/enseres.py, hoja «logo» → logo.webp) sobre un vuelo lento por los mapas, con «Jugar» y «Opciones».
// Mientras está puesta, el juego de debajo espera (frame() de 15-online.js mira `portadaOn`). En las pruebas automáticas no sale, salvo que la dirección acabe en #portada.
let portadaOn = !navigator.webdriver || location.hash === '#portada';
const PT_VUELO = ['sanctum', 'jurasico', 'shibuya', 'reino', 'desierto', 'ooo', 'cementerio', 'camping', 'nieve', 'cristal', 'hogwarts', 'namek'], PT_0 = Math.floor(Date.now() / 60000) % PT_VUELO.length;   // cada vez se empieza por uno
const ptFoto = n => artGet('portada-' + PT_VUELO[(n + PT_0) % PT_VUELO.length] + (MOBILE || OPT.fx === 'bajo' ? '-m' : ''));   // fotos hechas dentro del juego, con copas, luces y vida (arte/portada.js)
function ptPinta(g, W, H, t) {   // vuelo: cada mapa se cruza despacio y se funde con el siguiente; encima, nubes que dan sombra, motas y un velo para que se lea el rótulo
  const D = 9, i = Math.floor(t / D), u = t / D - i, foto = (n, v, al) => { const im = ptFoto(n); if (!im) return false; const N = im.naturalWidth, M = im.naturalHeight, z = Math.max(W / N, H / M) * (1.13 + 0.09 * v), a = srnd(n, 901) * TAU;
    g.save(); g.globalAlpha = al; g.translate(W / 2 + Math.cos(a) * W * 0.035 * (v - 0.5) * 2, H / 2 + Math.sin(a) * H * 0.035 * (v - 0.5) * 2); g.rotate((srnd(n, 902) - 0.5) * 0.03 + (v - 0.5) * 0.03); g.scale(z, z); g.drawImage(im, -N / 2, -M / 2); g.restore(); return true; };
  g.fillStyle = '#0a0e18'; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; foto(i, (u * D + 1.6) / (D + 1.6), 1); if (u > 1 - 1.6 / D) foto(i + 1, (u - 1 + 1.6 / D) * D / (D + 1.6), easeOut((u - 1 + 1.6 / D) * D / 1.6)); else if (u > 0.4) ptFoto(i + 1);
  for (let k = 0; k < 6; k++) { const v = (t * 0.018 * (0.7 + srnd(k, 911) * 0.6) + srnd(k, 912)) % 1, s = H * (0.5 + 0.5 * srnd(k, 913)), x = -s + v * (W + s * 2), y = H * (0.05 + 0.9 * srnd(k, 914)); g.globalAlpha = 0.2; g.drawImage(cdSoft('6,10,26'), x - s, y - s * 0.55, s * 2, s * 1.1); } g.globalAlpha = 1;
  let G = g.createRadialGradient(W / 2, H * 0.42, H * 0.1, W / 2, H * 0.5, Math.hypot(W, H) * 0.56); G.addColorStop(0, 'rgba(10,8,30,.34)'); G.addColorStop(0.5, 'rgba(10,8,30,.14)'); G.addColorStop(1, 'rgba(5,4,16,.64)'); g.fillStyle = G; g.fillRect(0, 0, W, H); G = g.createLinearGradient(0, H * 0.55, 0, H); G.addColorStop(0, 'rgba(6,5,18,0)'); G.addColorStop(1, 'rgba(6,5,18,.62)'); g.fillStyle = G; g.fillRect(0, 0, W, H);
  g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 46; k++) { const v = (t * (0.03 + 0.05 * srnd(k, 921)) + srnd(k, 922)) % 1, x = W * srnd(k, 923) + Math.sin(t * 0.6 + k) * 22, y = H * (1.05 - v * 1.1), r = (2 + 5 * srnd(k, 924)) * H / 720; g.globalAlpha = 0.7 * Math.sin(v * Math.PI) * (0.6 + 0.4 * Math.sin(t * 5 + k * 2)); g.drawImage(cdSoft(k % 3 ? '255,186,90' : '255,120,70'), x - r, y - r, r * 2, r * 2); } g.restore();
}
let ptSorda = 0;
function ptFuera(el) {   // se levanta la portada y se entra en la base
  if (!portadaOn) return; portadaOn = false; ptSorda = performance.now() + 450; if (me) { el.style.setProperty('--px', (me.x - cam.x) / VW * 100 + '%'); el.style.setProperty('--py', (me.y - cam.y) / VH * 100 + '%'); } el.inert = true; document.activeElement.blur(); el.classList.add('fuera'); sfx('uientra'); keys.clear(); mouse.down = false; setTimeout(() => el.remove(), 640);
}
if (portadaOn) {
  const el = document.createElement('div'); el.id = 'portada'; el.innerHTML = `<canvas></canvas><div class="ptc"><img src="img/arte/logo.webp" alt="Asedio" draggable="false">${location.protocol === 'file:' ? '' : '<i></i>'}</div><div class="ptb"><button class="ptj">Jugar</button><button class="pto">Opciones</button></div>`; document.body.appendChild(el);
  const cv2 = el.querySelector('canvas'), g = cv2.getContext('2d'), t0 = performance.now(); let last = 0; for (const k of ['mousedown', 'pointerdown', 'touchstart']) el.addEventListener(k, e => e.stopPropagation());
  const paso = now => { if (!el.isConnected) return; requestAnimationFrame(paso); if (now - last < 15) return; last = now; const K = Math.min(1.5, devicePixelRatio || 1) * (OPT.fx === 'bajo' ? 0.7 : 1), W = Math.round(innerWidth * K), H = Math.round(innerHeight * K); if (cv2.width !== W || cv2.height !== H) { cv2.width = W; cv2.height = H; } ptPinta(g, W, H, (now - t0) / 1000); }; requestAnimationFrame(paso);
  el.querySelector('.ptj').addEventListener('click', () => ptFuera(el)); el.querySelector('.pto').addEventListener('click', () => openOptions());
  addEventListener('keydown', e => { if (!portadaOn || $('options').classList.contains('show')) return; e.stopImmediatePropagation(); if (!e.repeat && (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') && !document.activeElement.classList.contains('pto')) { e.preventDefault(); ptFuera(el); } }, true);
}
