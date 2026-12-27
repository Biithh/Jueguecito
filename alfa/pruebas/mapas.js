'use strict';
// Plano de cada mapa para radios 16, 24 y 26: por dónde cabe cada uno, bolsas donde el grande no entra, pasos justos y sitios con una sola salida.
// node alfa/pruebas/mapas.js [--mapa a,b] [--era egipto] [--semilla 7] [--foto carpeta]   (con --foto deja una imagen por mapa con lo encontrado)
// Colores de la foto: rojo = choca; naranja = solo cabe el pequeño; morado = bolsa cerrada para el grande; amarillo = pasillo de menos de 76 de ancho.
const fs = require('fs'), { abre, partida, acaba, comprueba, arg } = require('./base');
const dentro = () => {
  const T = window.T = {}; let C = 4;
  T.C = () => C; T.plano = () => {   // hueco libre (distancia a lo que choca) en cada casilla
    C = WORLD.w > 5000 ? 8 : 4; const W = Math.ceil(WORLD.w / C), H = Math.ceil(WORLD.h / C), D = new Float32Array(W * H).fill(120), M = 120;
    const marca = (x0, y0, x1, y1, f) => { for (let j = Math.max(0, Math.floor((y0 - M) / C)); j <= Math.min(H - 1, Math.ceil((y1 + M) / C)); j++) for (let i = Math.max(0, Math.floor((x0 - M) / C)); i <= Math.min(W - 1, Math.ceil((x1 + M) / C)); i++) { const d = f(i * C + C / 2, j * C + C / 2), k = j * W + i; if (d < D[k]) D[k] = d; } };
    for (const s of solids) marca(s.x - s.solid, s.y - s.solid, s.x + s.solid, s.y + s.solid, (x, y) => Math.hypot(x - s.x, y - s.y) - s.solid);
    for (const w of mapWalls) if (!w.nocol) marca(w.x, w.y, w.x + w.w, w.y + w.h, (x, y) => Math.hypot(x - clamp(x, w.x, w.x + w.w), y - clamp(y, w.y, w.y + w.h)));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i * C + C / 2, y = j * C + C / 2, k = j * W + i; D[k] = Math.min(D[k], x, y, WORLD.w - x, WORLD.h - y, onPlatform(x, y, 0) ? 999 : -1); }
    return { W, H, D };
  };
  T.zonas = (p, r) => { const { W, H, D } = p, Z = new Int32Array(W * H), tam = [0]; let n = 0; for (let k = 0; k < Z.length; k++) { if (D[k] < r || Z[k]) continue; n++; let c = 0; const q = [k]; Z[k] = n; while (q.length) { const a = q.pop(); c++; const i = a % W; for (const b of [i ? a - 1 : -1, i < W - 1 ? a + 1 : -1, a - W, a + W]) if (b >= 0 && b < Z.length && D[b] >= r && !Z[b]) { Z[b] = n; q.push(b); } } tam.push(c); } return { Z, tam, gr: tam.indexOf(Math.max(...tam)) }; };
  T.bolsas = (p, r, r0, min) => {   // trozos a los que llega el de radio r0 y el de radio r no (o están separados)
    const a = T.zonas(p, r0), b = T.zonas(p, r), o = {}; for (let k = 0; k < b.Z.length; k++) { const z = b.Z[k]; if (!z || z === b.gr) continue; const q = o[z] || (o[z] = { n: b.tam[z], x: 0, y: 0, suelta: a.Z[k] !== a.gr }); q.x += k % p.W; q.y += Math.floor(k / p.W); }
    return Object.entries(o).filter(e => e[1].n * C * C >= min).map(([z, q]) => ({ z: +z, area: q.n * C * C, x: Math.round(q.x / q.n * C + C / 2), y: Math.round(q.y / q.n * C + C / 2), suelta: q.suelta })).sort((u, v) => v.area - u.area); };
  T.foto = (p, L) => { const S = Math.min(1, 1600 / Math.max(WORLD.w, WORLD.h)), c = document.createElement('canvas'); c.width = WORLD.w * S; c.height = WORLD.h * S; const g = c.getContext('2d'); g.fillStyle = '#223'; g.fillRect(0, 0, c.width, c.height);
    const nom = ftOn(curBiome) ? ftNom(curBiome) : null, im = nom && T.im; if (im && im.width) { const cj = (FT_DATA[nom] || {}).caja; if (cj) g.drawImage(im, cj[0] * S, cj[1] * S, (cj[2] - cj[0]) * S, (cj[3] - cj[1]) * S); else g.drawImage(im, 0, 0, c.width, c.height); }
    const o = document.createElement('canvas'); o.width = p.W; o.height = p.H; const h = o.getContext('2d'), d = h.createImageData(p.W, p.H), z26 = T.zonas(p, 26), z38 = T.zonas(p, 38), z16 = T.zonas(p, 16);
    for (let k = 0; k < p.D.length; k++) { const v = p.D[k]; let q = null; if (v < 0) q = [255, 30, 30, 120]; else if (v >= 26 && z26.Z[k] !== z26.gr) q = [190, 60, 255, 190]; else if (v >= 16 && z16.Z[k] !== z16.gr) q = [190, 60, 255, 190]; else if (v >= 16 && v < 26) q = [255, 150, 0, 60]; if (q) d.data.set(q, k * 4); }
    h.putImageData(d, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(o, 0, 0, p.W * C * S, p.H * C * S); g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; for (const q of L) { g.lineWidth = 4; g.strokeStyle = '#000'; g.strokeText(`${q.x},${q.y}`, q.x * S, q.y * S - 12); g.fillStyle = '#fff'; g.fillText(`${q.x},${q.y}`, q.x * S, q.y * S - 12); }
    return c.toDataURL('image/jpeg', 0.86); };
};
(async () => {
  const e = await abre(), p = e.p; await p.evaluate(dentro); const carp = arg('foto', ''), lista = arg('mapa', '') ? arg('mapa').split(',') : await p.evaluate(() => MAP_KEYS), S = +arg('semilla', 7);
  for (const m of lista) { const [mapa, era] = m.split('@'); await partida(p, 'escopetera', mapa, { semilla: S }); await p.evaluate(k => { if (k) { curEra = k; genProps(); buildSolidGrid(); } if (mapDoors.length) { for (const d of mapDoors) d.open = true; rebuildWalls(); } }, era);
    const q = await p.evaluate(async ({ foto }) => { window.render = () => {}; if (foto && ftOn(curBiome)) { T.im = new Image(); T.im.src = 'img/arte/' + ftNom(curBiome) + '.webp'; await T.im.decode().catch(() => { T.im = null; }); } const p = T.plano(), a = T.zonas(p, 16), b = T.zonas(p, 26), B = T.bolsas(p, 26, 16, 2600), D38 = T.bolsas(p, 38, 26, 16000); let n16 = 0, n26 = 0; for (const v of p.D) { if (v >= 16) n16++; if (v >= 26) n26++; }
      const k0 = Math.floor(P.y / T.C()) * p.W + Math.floor(P.x / T.C()); return { w: WORLD.w, h: WORLD.h, sol: solids.length, mur: mapWalls.length, a16: a.tam[a.gr] / n16, a26: b.tam[b.gr] / n26, ini: b.Z[k0] === b.gr, B, C: D38, foto: foto ? T.foto(p, B) : '' }; }, { foto: !!carp });
    if (carp) fs.writeFileSync(`${carp}/${m}.jpg`, Buffer.from(q.foto.split(',')[1], 'base64'));
    console.log(`${m} ${q.w}×${q.h} · ${q.sol} círculos, ${q.mur} muros · unido: pequeño ${(q.a16 * 100).toFixed(1)} %, grande ${(q.a26 * 100).toFixed(1)} %`);
    comprueba(`${m}: se sale del inicio con cualquier tamaño`, q.ini, ''); const g = q.B.filter(b => !b.suelta && b.area >= 12000), rin = q.B.filter(b => !b.suelta && b.area < 12000);
    comprueba(`${m}: el grande llega a todas las zonas del pequeño`, !g.length, g.slice(0, 9).map(b => `${b.x},${b.y} (${b.area})`).join(' · ')); if (rin.length) console.log('   rincones donde el grande no entra: ' + rin.map(b => `${b.x},${b.y} (${b.area})`).join(' · ')); const s = q.B.filter(b => b.suelta); if (s.length) console.log('   cerradas para todos: ' + s.slice(0, 9).map(b => `${b.x},${b.y} (${b.area})`).join(' · ')); if (q.C.length) console.log('   tras paso de menos de 76: ' + q.C.slice(0, 9).map(b => `${b.x},${b.y} (${b.area})`).join(' · '));
  }
  await acaba(e);
})().catch(e => { console.error(e); process.exit(2); });
