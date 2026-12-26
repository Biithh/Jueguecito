// node simbolos.js [icons.json de @iconify-json/game-icons] : lee simbolos.json -> ../img/arte/simbolos.webp (celdas de 80, 24 por fila) y ../js/simbolos-datos.js
// logros: símbolo de cada logro · reglas: [palabras, símbolo] para las mejoras de personaje (manda la primera que aparezca en el nombre; si no, en la descripción) · tipo: el de reserva
// Siluetas: game-icons.net (Lorc, Delapouite y colaboradores), licencia CC BY 3.0. Las formas quedan guardadas en simbolos-formas.json.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), { execFileSync } = require('child_process');
(async () => {
  const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'simbolos.json'))), FF = path.join(__dirname, 'simbolos-formas.json'), F = fs.existsSync(FF) ? JSON.parse(fs.readFileSync(FF)) : {}, G = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2])).icons : {}, S = 80, C = 24;
  const cual = s => { for (const q of s.split('|')) if (F[q] || G[q]) { F[q] = F[q] || G[q].body; return q; } throw Error('falta ' + s); };
  const L = Object.entries(D.logros).map(([k, v]) => [k, cual(v)]), R = D.reglas.map(([re, v]) => [re, cual(v)]), T = Object.entries(D.tipo).map(([k, v]) => [k, cual(v)]), K = [...new Set([...L, ...R, ...T].map(q => q[1]))].sort(), I = Object.fromEntries(K.map((k, i) => [k, i])), H = Math.ceil(K.length / C) * S;
  fs.writeFileSync(FF, JSON.stringify(Object.fromEntries(K.map(k => [k, F[k]]))));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: S * C, height: H } }); await p.setContent('<body style="margin:0;color:#fff;line-height:0;font-size:0">' + K.map(k => `<svg viewBox="-40 -40 592 592" width="${S}" height="${S}">${F[k]}</svg>`).join(''));
  const png = path.join(require('os').tmpdir(), 'simbolos.png'); await p.screenshot({ path: png, omitBackground: true }); await b.close();
  execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).save(sys.argv[2],quality=60,method=6,alpha_quality=80)', png, path.join(__dirname, '../img/arte/simbolos.webp')]); fs.unlinkSync(png);
  fs.writeFileSync(path.join(__dirname, '../js/simbolos-datos.js'), `'use strict';\n// Símbolos de los logros y de las mejoras de personaje: celda de img/arte/simbolos.webp (24 por fila). Lo escribe arte/simbolos.js: cambiar arte/simbolos.json.\n// Siluetas de game-icons.net (Lorc, Delapouite y colaboradores), licencia CC BY 3.0.\nconst SIMB = { filas: ${H / S}, logros: ${JSON.stringify(Object.fromEntries(L.map(([k, v]) => [k, I[v]])))}, tipo: ${JSON.stringify(Object.fromEntries(T.map(([k, v]) => [k, I[v]])))},\n  reglas: ${JSON.stringify(R.map(([a, v]) => [a, I[v]]))} };\n`);
  console.log(K.length, 'símbolos', H / S, 'filas');
})();
