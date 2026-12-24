// node emblemas.js carpeta : pasa a máscara de 384 px cada silueta de datos-emblemas.json (carpeta/NNN.png, en orden alfabético)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
(async () => {
  const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos-emblemas.json'))).formas, K = Object.keys(D).sort(), out = process.argv[2], T = 60, C = 10, s = 384; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: s * C, height: s * T / C } });
  for (let i = 0; i < K.length; i += T) {
    await p.setContent('<body style="margin:0;background:#000;color:#fff;line-height:0;font-size:0">' + K.slice(i, i + T).map(k => `<svg viewBox="-34 -34 580 580" width="${s}" height="${s}">${D[k]}</svg>`).join(''));
    await p.screenshot({ path: path.join(out, 'hoja' + String(i / T).padStart(2, '0') + '.png') });
  }
  await b.close();
})();
