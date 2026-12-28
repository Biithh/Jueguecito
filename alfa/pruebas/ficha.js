// Los personajes en grande, como en el vestuario: node pruebas/ficha.js --id escopetera,mago [--t 0,0.4,0.8] [--lado 300] --salida x.png
const { abre, acaba, arg } = require('./base.js');
(async () => {
  const L = +arg('lado', 300), T = String(arg('t', '0,0.5,1,1.5')).split(',').map(Number), ids = arg('id', 'escopetera,mago').split(','), a = await abre({ w: Math.max(1200, L * T.length), h: 800 }); const p = a.p || a.page || a;
  const u = await p.evaluate(async ({ ids, T, L }) => {
    const c = document.createElement('canvas'); c.width = L * T.length; c.height = L * ids.length; const g = c.getContext('2d'); g.fillStyle = '#6f8f5c'; g.fillRect(0, 0, c.width, c.height);
    const pinta = () => ids.forEach((id, j) => T.forEach((t, i) => { const k = CHARS.findIndex(q => q.id === id), av = AV_CAJA[id] || [0, 0, 30]; const old = ctx; g.save(); g.beginPath(); g.rect(i * L, j * L, L, L); g.clip(); g.fillStyle = '#6f8f5c'; g.fillRect(i * L, j * L, L, L); g.translate(i * L + L / 2, j * L + L / 2); const s = L * 0.46 / av[2]; g.scale(s, s); g.translate(-av[0], -av[1]); ctx = g; try { drawAvatar(CHARS[k], 0, 0, 0, { preview: true, t, big: true, scale: 1 }); } catch (e) { console.error(e.message); } ctx = old; g.restore(); }));
    pinta(); await new Promise(r => setTimeout(r, 2500)); pinta(); return c.toDataURL('image/png');
  }, { ids, T, L });
  require('fs').writeFileSync(arg('salida', 'ficha.png'), Buffer.from(u.split(',')[1], 'base64')); await acaba(a);
})();
