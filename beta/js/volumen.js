'use strict';
// =============================================================== volumen: humo, fuego y líquido con bulto para las explosiones (beta)
// Las hojas (volumen-datos.js, hechas con herramientas/volumen.py) guardan en gris la luz, el calor y la opacidad de una nube en 3D vista desde arriba.
// Aquí se pintan en pocos tonos, como las fichas: ni nube de dibujos animados con borde negro ni humo realista.
//   · Volumen.pon(hoja, tono, f, x, y, R, giro, o)   dibuja el instante f (0-1) con radio de explosión R. Hojas: bola, polvo, energia, liquido, llamas.
//   · tono = { s: [sombra, medio, luz], h: [brasa, medio, claro, blanco] }  (s: humo o líquido; h: calor)
const Volumen = (() => {
  const C = 176, COLS = 5, FILAS = 4, N = 20, MED = 1.36, { floor, min, max, round } = Math, hojas = {}, hechos = new Map(), rgb = new Map(), SE_VA = { bola: .42, polvo: .36, energia: .7, liquido: .7, llamas: .7 };   // desde qué instante se deshace: el humo no debe tapar a los mobs
  const col = c => { let v = rgb.get(c); if (!v) { v = (Pulido.mix(c, c, 0).match(/\d+/g) || [255, 255, 255]).map(Number); if (rgb.size > 300) rgb.clear(); rgb.set(c, v); } return v; };
  for (const n in VOL_DATOS) { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, v = new Uint8Array(d.length / 4); for (let k = 0; k < v.length; k++) v[k] = d[k * 4]; hojas[n] = { v, w: i.width }; }; i.src = VOL_DATOS[n]; }
  // escalones con el borde suave: devuelve la tabla de 256 colores de una escalera de tonos
  function escalera(cs, pasos, suave) { const t = new Uint8ClampedArray(768); for (let i = 0; i < 256; i++) { const v = i / 255; let c = cs[0]; for (let k = 0; k < pasos.length; k++) { const q = min(1, max(0, (v - pasos[k]) / suave + .5)); if (q > 0) c = [0, 1, 2].map(j => c[j] + (cs[k + 1][j] - c[j]) * q); } t.set(c, i * 3); } return t; }
  function pinta(h, o, i) {   // una celda, la primera vez que hace falta (menos de un milisegundo)
    const s = hojas[h], im = o.g.createImageData(C, C), d = im.data, x0 = i % COLS * C, y0 = floor(i / COLS) * C, W = C * COLS, { S, H } = o, esp = h === 'liquido';
    for (let y = 0; y < C; y++) for (let x = 0, a = (y0 + y) * s.w + x0, k = y * C * 4; x < C; x++, a++, k += 4) {
      const A = s.v[a + W * 2]; if (A < 40) continue; const l = s.v[a] * 3, q = s.v[a + W], e = min(1, (A - 40) / 70), b = A < 150 && !esp ? .72 : 1;   // el canto, un tono más oscuro: hace de contorno
      let r, g, z; if (esp) { const m = q > 120 ? 1 : 0; r = m ? H[765] : S[l]; g = m ? H[766] : S[l + 1]; z = m ? H[767] : S[l + 2]; } else { const m = min(1, max(0, (q - 26) / 16)), j = q * 3; r = S[l] * (1 - m) + H[j] * m; g = S[l + 1] * (1 - m) + H[j + 1] * m; z = S[l + 2] * (1 - m) + H[j + 2] * m; }
      d[k] = r * b; d[k + 1] = g * b; d[k + 2] = z * b; d[k + 3] = 255 * e * (3 - 2 * e) * e;
    }
    o.g.putImageData(im, x0, y0); o.hay[i] = 1;
  }
  function prepara(h, v, id) { let k = 0; Fogon.cola('vol' + id, () => { while (k < N && v.hay[k]) k++; if (k >= N || v.muerta) return; pinta(h, v, k); return false; }); }   // los demás instantes, por delante de la explosión
  function pon(h, tono, f, x, y, R, giro, o) {
    if (!hojas[h] || f < 0 || f >= 1 || o <= .01) return; const id = h + tono.s + tono.h; let v = hechos.get(id), c;
    if (!v) { if (hechos.size > (MOBILE ? 9 : 24)) { const q = hechos.keys().next().value, u = hechos.get(q); hechos.delete(q); u.muerta = 1; c = u.c; c.getContext('2d').clearRect(0, 0, c.width, c.height); if (Motor.on) Motor.trozos(c); } else { c = document.createElement('canvas'); c.width = C * COLS; c.height = C * FILAS; if (Motor.on) Motor.trozos(c); } v = { c, g: c.getContext('2d', { willReadFrequently: false }), hay: [], S: escalera(tono.s.map(col), [.4, .7], .12), H: escalera(tono.h.map(col), [.3, .55, .8], .09) }; prepara(h, v, id); } else hechos.delete(id); hechos.set(id, v);
    let i = min(N - 1, floor(f * N)); if (!v.hay[i]) { if (Fogon.cabe()) Fogon.mide(() => pinta(h, v, i)); else { let k = 1; while (k < N && !v.hay[i - k] && !v.hay[i + k]) k++; if (k === N) return; i = v.hay[i - k] ? i - k : i + k; } } const L = R * MED;   // si este fotograma ya va cargado, el instante más parecido que haya
    ctx.globalAlpha = min(1, o === undefined ? 1 : o) * (f > SE_VA[h] ? (1 - (f - SE_VA[h]) / (1 - SE_VA[h])) ** 1.2 : 1); if (giro) { ctx.save(); ctx.translate(x, y); ctx.rotate(giro); ctx.drawImage(v.c, i % COLS * C, floor(i / COLS) * C, C, C, -L, -L, L * 2, L * 2); ctx.restore(); } else ctx.drawImage(v.c, i % COLS * C, floor(i / COLS) * C, C, C, x - L, y - L, L * 2, L * 2);
  }
  // tonos ya pensados a partir del color de quien explota
  const T = new Map(), guarda = (k, fn) => { let v = T.get(k); if (!v) { if (T.size > 200) T.clear(); T.set(k, v = fn()); } return v; };
  const fuego = r => guarda('f' + r.mid, () => ({ s: [Pulido.mix('#2c2530', r.mid, .1), Pulido.mix('#5d5462', r.mid, .12), Pulido.mix('#978c98', r.mid, .14)], h: [r.deep, r.mid, r.light, r.hot] }));
  const humo = (a, b, c, r) => guarda('h' + a + b + c + (r ? r.mid : ''), () => ({ s: [a, b, c], h: r ? [r.deep, r.mid, r.light, r.hot] : [a, b, c, c] }));
  const liquido = r => guarda('l' + r.mid, () => ({ s: [r.deep, r.mid, Pulido.mix(r.mid, r.light, .55)], h: [r.mid, r.light, r.light, '#ffffff'] }));
  return { pon, fuego, humo, liquido };
})();
