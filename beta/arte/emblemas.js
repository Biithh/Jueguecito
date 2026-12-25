// node emblemas.js : siluetas de datos-emblemas.json -> ../img/arte/emblemas.webp (celdas de 80, 28 por fila) y ../js/emblemas-datos.js
// Siluetas: game-icons.net (Lorc, Delapouite y colaboradores), licencia CC BY 3.0; las que empiezan por @ son propias.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), { execFileSync } = require('child_process');
(async () => {
  const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos-emblemas.json'))), K = Object.keys(D.formas).sort(), S = 80, C = 28, H = Math.ceil(K.length / C) * S;
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: S * C, height: H } });
  await p.setContent('<body style="margin:0;color:#fff;line-height:0;font-size:0">' + K.map(k => `<svg viewBox="-30 -30 572 572" width="${S}" height="${S}">${D.formas[k]}</svg>`).join(''));
  const png = path.join(require('os').tmpdir(), 'emblemas.png'); await p.screenshot({ path: png, omitBackground: true }); await b.close();
  execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).save(sys.argv[2],quality=60,method=6,alpha_quality=80)', png, path.join(__dirname, '../img/arte/emblemas.webp')]); fs.unlinkSync(png);
  const I = Object.fromEntries(K.map((k, i) => [k, i])), T = Object.entries(D.mapa).map(([id, r]) => id + ':' + r.map(n => n ? I[n] : '').join(',')).join(' ');
  fs.writeFileSync(path.join(__dirname, '../js/emblemas-datos.js'), `// Emblema de cada técnica: [habilidad, C, ulti] -> celda de img/arte/emblemas.webp (28 por fila). Lo escribe arte/emblemas.js: cambiar arte/datos-emblemas.json.\n// Siluetas de game-icons.net (Lorc, Delapouite y colaboradores), licencia CC BY 3.0.\nconst EMB = {}; for (const q of ('${T}').split(' ')) { const [k, v] = q.split(':'); EMB[k] = v.split(',').map(n => n === '' ? undefined : +n); }\n`);
  console.log(K.length, 'siluetas', Object.keys(D.mapa).length, 'fichas');
})();
