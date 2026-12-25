'use strict';
// =============================================================== Destaca: que tu personaje no se pierda dentro de una horda
// Cuando te rodean (o te cae encima un jefe) tu ficha se despega del montón: borde fino con tu color, casi blanco, y el suelo de debajo un poco más oscuro.
// Solo lo ve quien juega con ese personaje y sale de lo que hay alrededor: nada viaja por la red.
const Destaca = (() => {
  let k = 0, antes = -1; const L = 150, sinFicha = new Set(), T = {};
  const tono = h => T[h] || (T[h] = /^#[0-9a-f]{6}$/i.test(h) ? `rgb(${[1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16); return Math.round(v + (255 - v) * .72); })})` : '#fffbe9');   // el color de cada uno, casi blanco
  function mide() {   // 0: se te ve de sobra · 1: rodeado del todo
    if (antes === game.t) return k; const dt = clamp(game.t - antes, 0, .1); antes = game.t; if (game.lobby || me.dead || game.vs || me.stealth > 0) return k = 0;
    let n = 0; for (const e of enemies) if (!e.dead && Math.abs(e.x - me.x) < 170 && Math.abs(e.y - me.y) < 170) { const d = Math.hypot(e.x - me.x, e.y - me.y) - e.r - me.r; if (d < 34) n += e.r > 30 ? 3 : 1; else if (d < 70) n += .4; }
    const q = clamp((n - 2.4) / 3, 0, 1); return k += (q - k) * (1 - Math.exp(-dt * (q > k ? 8 : 2.5)));
  }
  function borde(c, x, y, a, o) {   // lo llama drawAvatar justo antes de pintar la ficha
    if (o.pl !== me || !o.big || mide() < .03 || Estilo.esc(c) > 1.3 || c.id === 'kaiju' || sinFicha.has(c.id)) return;
    const q = Math.min(2, DPR * ZOOM || 1), N = Math.ceil(L * q), g = capaAbre('yo', N, N); g.setTransform(q, 0, 0, q, 0, 0); let ok = false;
    withCtx(g, () => { ctx.save(); ok = Figuras.draw(c, L / 2, L / 2, a, { ...o, noShadow: true }); ctx.restore(); });
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.fillStyle = tono(c.color); g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'source-over'; const im = capaCierra('yo');
    if (!ok) { sinFicha.add(c.id); return; }
    ctx.save(); const al = ctx.globalAlpha; ctx.globalAlpha = al * k * .5; ctx.drawImage(cdSoft('6,8,18'), x - 44, y - 42, 88, 88); ctx.globalAlpha = al * Math.min(1, k * 1.1) * .86; for (let i = 0; i < 8; i++) ctx.drawImage(im, x - L / 2 + Math.cos(i * TAU / 8) * 1.8, y - L / 2 + Math.sin(i * TAU / 8) * 1.8, L, L); ctx.restore();
  }
  return { mide, borde };
})();
