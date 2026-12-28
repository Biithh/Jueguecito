'use strict';
// Tiras de fotogramas de cada gesto de un personaje, en el juego de verdad, para mirar poses, agarre y de dónde nacen los efectos.
// node pruebas/gesto.js --id escopetera --que quieto,anda,giro,basico,habilidad,segunda,ulti,recarga,dano [--n 8] [--paso 3] [--desde 1] [--celda 200] [--ang 0.4] [--mapa nieve] [--sinfx] [--marca] --salida CARPETA
// --paso = fotogramas de 1/60 entre celda y celda; --sinfx quita partículas, balas, zonas y destellos; --marca dibuja mano, punta y salida del primer proyectil.
const fs = require('fs'), path = require('path'); const { abre, partida, arg } = require('./base');
(async () => {
  const e = await abre({ dpr: 2 }), p = e.p, dir = String(arg('salida', '/tmp')), n = +arg('n', 8), paso = +arg('paso', 3), ang = +arg('ang', 0.4), L = +arg('lado', 190), sinfx = !!arg('sinfx', false), marca = !!arg('marca', false); fs.mkdirSync(dir, { recursive: true });
  for (const id of String(arg('id', 'escopetera')).split(',')) {
    await partida(p, id, String(arg('mapa', 'nieve')), { semilla: 5 }); await p.evaluate(() => { me.evoSec = true; me.hp = me.maxHp = 9999; for (let i = 0; i < 110; i++) { __asedio.tick(1 / 60); if (i % 10 === 0) render(); } render(); }); await p.waitForTimeout(900);
    const filas = [];
    for (const que of String(arg('que', 'quieto,anda,giro,basico,habilidad,segunda,ulti')).split(',')) {
      const u = await p.evaluate(({ que, n, paso, ang, L, sinfx, marca, W, desde }) => {
        const A = __asedio, o = Object.assign(document.createElement('canvas'), { width: W * n, height: W + 18 }), g = o.getContext('2d'), cv = document.querySelector('canvas'), x0 = window._x0 || (window._x0 = P.x), y0 = window._y0 || (window._y0 = P.y); g.fillStyle = '#0b1020'; g.fillRect(0, 0, o.width, o.height);
        for (const q of enemies) q.dead = true; enemies.length = bullets.length = zones.length = particles.length = rings.length = slashes.length = 0; Object.assign(me, { x: x0, y: y0, vx: 0, vy: 0, abCd: 0, secCd: 0, ultBuff: null, ammo: me.magSize || me.ammo, reloadT: 0, anim: null, ultLockT: 0, ult: 0, hurtFlash: 0 }); keys.clear(); mouse.down = false; me.autoAim = false;
        let an = ang; const mira = () => { mouse.x = me.x - cam.x + Math.cos(an) * 170; mouse.y = me.y - cam.y + Math.sin(an) * 170; }; const R = window.render, nada = () => {}, avanza = k => { for (let i = 0; i < k; i++) { mira(); window.render = nada; A.tick(1 / 60); window.render = R; me.hp = me.maxHp; } };
        for (let i = 0; i < (que === 'anda' || que === 'quieto' || que === 'giro' ? 0 : 3); i++) { const a = an + (i - 1) * 0.5, q = A.spawn('zombi', Math.cos(a) * 170, Math.sin(a) * 170); if (q) { q.hp = q.maxHp = 9e6; q.stun = 99; q.speed = 0; if (que === 'habilidad' || que === 'segunda') { q.x += Math.cos(an) * 90; q.y += Math.sin(an) * 90; } } }
        avanza(30); if (que === 'anda') { keys.add('KeyD'); avanza(20); } if (que === 'basico') mouse.down = true; if (que === 'habilidad') { mira(); me.abCd = 0; A.useAbility(); } if (que === 'segunda') { mira(); me.secCd = 0; useSecond(); } if (que === 'ulti') { me.ult = 1; mouse.down = true; mira(); A.useUlt(); } if (que === 'dano') hurt(5); if (que === 'recarga') { me.ammo = 1; startReload(); }
        const nota = [];
        for (let i = 0; i < n; i++) {
          if (que === 'giro' && i === 1) an += Math.PI; avanza(i ? paso : desde); if (sinfx) { particles.length = rings.length = slashes.length = bullets.length = zones.length = 0; if (window.RFX && RFX.length) RFX.length = 0; } A.tick(1 / 6000); render(); const k = cv.width / VW, x = (me.x - cam.x) * k, y = (me.y - cam.y) * k; g.drawImage(cv, x - L / 2 * k, y - L / 2 * k, L * k, L * k, i * W, 18, W, W);
          if (marca) { const z = W / L, pon = (X, Y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(i * W + W / 2 + (X - me.x) * z, 18 + W / 2 + (Y - me.y) * z, r, 0, 7); g.fill(); }; const S = window.salidaDe && salidaDe(me); if (S) pon(S.x, S.y, '#00e5ff', 3); const b = bullets.find(b => b.owner === me || b.o === me || !b.enemy); if (b) { pon(b.x, b.y, '#ff00c8', 2.5); nota.push([Math.round(b.x - me.x), Math.round(b.y - me.y)]); } }
          g.fillStyle = '#94a3b8'; g.font = '12px sans-serif'; g.fillText(`${i ? '' : me.c.name + ' · ' + que + ' '}${Math.round((i * paso + 1) / 60 * 1000)} ms`, i * W + 4, 13);
        }
        mouse.down = false; keys.clear(); avanza(que === 'ulti' ? 60 : 5); me.ultBuff = null; return [o.toDataURL('image/png').slice(22), nota];
      }, { que, n, paso, ang, L, sinfx, marca, W: +arg('celda', 200), desde: +arg('desde', 1) });
      const f = path.join(dir, `${id}-${que}${sinfx ? '-sinfx' : ''}.png`); fs.writeFileSync(f, Buffer.from(u[0], 'base64')); filas.push(que); if (marca) console.log(id, que, JSON.stringify(u[1]));
    }
    console.log(id, filas.join(' '));
  }
  if (e.errores.length) console.log('ERRORES', e.errores.slice(0, 4)); await e.cierra(); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
