'use strict';
// =============================================================== el suelo de los mapas, guardado por baldosas (23-12-2026)
// El suelo de un mapa apenas cambia: antes se volvía a pintar entero (de 15 a 25 pantallas de manchas, losas y hierba) en cada fotograma.
// Ahora lo que no se mueve se pinta UNA vez en baldosas y solo se copia lo que se ve; lo que sí se mueve (hierba, velas, luciérnagas,
// charcos, luces) se dibuja vivo encima. Las funciones de siempre siguen mandando: `sueloParte` les dice qué mitad pintar.
//   0 = todo (miniaturas) · 1 = solo lo fijo (al hornear una baldosa) · 2 = solo lo que se mueve
const Suelo = (() => {
  const T = 400, B = 1;   // lado de la baldosa en unidades del mundo, y borde de más (px) para que no se vean las juntas
  // mapas cuyo suelo propio (drawMapFloor / drawNewMapFloor) lo tapa todo: pintar debajo el común era trabajo perdido
  const TAPADO = new Set(['tren', 'barco', 'coliseo', 'shibuya', 'super', 'namek']);
  // mapas cuya capa artística va encima de ese suelo propio: sus baldosas son transparentes
  const ENCIMA = new Set(['coliseo', 'shibuya']);
  // el tono de color del mapa se hornea con el suelo, salvo donde otro suelo lo tapa (ahí se pone a toda la pantalla, como siempre)
  const MEDIO = new Set(['ooo', 'claro', 'sanctum', 'jurasico', 'base', 'helado']), tono = b => ftOn(b) ? !FT[b].bajo && !!BIOMES[b].grade : !TAPADO.has(b) && !MEDIO.has(b) && !!(BIOMES[b] && BIOMES[b].grade);
  let hojas = new Map(), libres = [], quien = '', salas = null, pat = null, cual = 0, hecho = false;
  const soltar = () => { for (const h of hojas.values()) h.c.width = 0; for (const c of libres) c.width = 0; hojas = new Map(); libres = []; quien = ''; };
  // pinta en el lienzo c el trozo de suelo que empieza en (x, y), a s píxeles por unidad
  function retrato(c, x, y, s, lado) {
    const g = c.getContext('2d'), vw = VW, vh = VH, v = lado / s;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, lado, lado); g.setTransform(s, 0, 0, s, 0, 0); g.save();
    VW = VH = v; sueloParte = 1;
    try {
      withCtx(g, () => {
        if (ftOn()) ftFoto(ctx, x, y, v, v);   // mapa fotografiado: el trozo de foto que toca, ya al tamaño de la pantalla
        else {
        if (!TAPADO.has(curBiome)) { drawGround(x, y); drawBiomeDecor(x, y); }
        Entornos.floor(x, y, v, v); Mitos.floor(x, y); }
        if (tono(curBiome)) { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = BIOMES[curBiome].grade; ctx.fillRect(0, 0, v, v); }
        Terreno.hornea(ctx, x, y, v);   // cráteres, árboles caídos… (terreno.js)
      });
    } finally { VW = vw; VH = vh; sueloParte = 0; g.restore(); }
  }
  // suelo de un cuadro suelto del mapa (lo que se ve por los portales de Doctor Strange)
  function trozo(x, y, v, s) { const c = document.createElement('canvas'); c.width = c.height = Math.ceil(v * s); if (!ftOn() && !groundPatterns[curBiome]) makeGround(); retrato(c, x, y, s, c.width); return c; }
  function hornea(k, i, j, s) {
    const lado = Math.ceil(T * s) + B, h = hojas.get(k) || { c: libres.pop() || document.createElement('canvas') }, c = h.c;
    if (c.width !== lado || c.height !== lado) { c.width = lado; c.height = lado; }
    retrato(c, i * T, j * T, s, lado);
    h.s = s; h.i = i; h.j = j; h.q = ftOn() ? ftNitida(i * T, j * T, T, T) : 0; h.u = cual; hojas.set(k, h); return h;
  }
  function graba(x, y, r, fn) { for (const h of hojas.values()) { if (x + r < h.i * T || x - r > (h.i + 1) * T || y + r < h.j * T || y - r > (h.j + 1) * T) continue; const g = h.c.getContext('2d'); g.save(); g.setTransform(h.s, 0, 0, h.s, -h.i * T * h.s, -h.j * T * h.s); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (ftOn() && FT[curBiome].bajo) g.globalCompositeOperation = 'source-atop'; fn(g); g.restore(); } }   // algo que se queda para siempre, sin rehacer la baldosa
  function pinta(cx, cy) {
    const m = ctx.getTransform(), s = m.a, s0 = cineZ > 1 ? DPR * ZOOM : s, ft = ftOn(), f = curBiome + (curBiome === 'agencia' ? curEra : '') + WORLD.w + (Taller.original ? 'o' : '');
    if (f !== quien || salas !== mapRooms || pat !== groundPatterns[curBiome]) { for (const h of hojas.values()) libres.push(h.c); hojas.clear(); if (!ft && !groundPatterns[curBiome]) makeGround(); quien = f; salas = mapRooms; pat = groundPatterns[curBiome]; }
    cual++; hecho = true; const foto = ft && !FT[curBiome].sinfoto;   // mientras llega la foto se pinta con la miniatura, y las baldosas se van cambiando de una en una
    const n = Math.ceil(WORLD.w / T), q = Math.ceil(WORLD.h / T), i0 = Math.floor(cx / T), i1 = Math.floor((cx + VW) / T), j0 = Math.floor(cy / T), j1 = Math.floor((cy + VH) / T);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    if (!(ft ? FT[curBiome].bajo : ENCIMA.has(curBiome)) && (i0 < 0 || j0 < 0 || i1 >= n || j1 >= q)) { ctx.fillStyle = ft ? FT[curBiome].bg || BIOMES[curBiome].base : '#07090c'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); }
    let rehechas = 0;
    for (let i = Math.max(0, i0); i <= Math.min(n - 1, i1); i++) for (let j = Math.max(0, j0); j <= Math.min(q - 1, j1); j++) {
      const k = i * 1000 + j; let h = hojas.get(k);
      if (!h || ((h.s !== s0 || (foto && h.q < 2 && ftNitida(i * T, j * T, T, T) > h.q)) && rehechas++ < (Baldosas.tapado || Rescate.para() ? 4 : 1))) h = hornea(k, i, j, s0); if (foto && h.q < 2) hecho = false;   // si solo ha cambiado la nitidez, la vieja vale estirada hasta que le toque
      h.u = cual; const x = Math.round((i * T - cx) * s + m.e), y = Math.round((j * T - cy) * s + m.f);
      if (h.s === s) ctx.drawImage(h.c, x, y); else ctx.drawImage(h.c, x, y, h.c.width * s / h.s, h.c.height * s / h.s);
    }
    ctx.restore();
    // una de las de alrededor por adelantado (cada dos fotogramas), para que al andar no haya que pintar una fila entera de golpe
    if (cual % 2) { let mejor = null, md = 1e9; const px = cx + VW / 2, py = cy + VH / 2;
      for (let i = Math.max(0, i0 - 1); i <= Math.min(n - 1, i1 + 1); i++) for (let j = Math.max(0, j0 - 1); j <= Math.min(q - 1, j1 + 1); j++) { const h = hojas.get(i * 1000 + j); if (h) { h.u = Math.max(h.u, cual - 1); continue; } const d = Math.max(Math.abs((i + .5) * T - px) - VW / 2, Math.abs((j + .5) * T - py) - VH / 2); if (d < 330 && d < md) { md = d; mejor = [i, j]; } }
      if (mejor && !(foto && ftNitida(mejor[0] * T, mejor[1] * T, T, T) < 2)) hornea(mejor[0] * 1000 + mejor[1], mejor[0], mejor[1], s); }
    const tope = (i1 - i0 + 3) * (j1 - j0 + 3) + 4;
    if (hojas.size > tope) for (const [k, h] of [...hojas].sort((a, b) => a[1].u - b[1].u).slice(0, hojas.size - tope)) { libres.push(h.c); hojas.delete(k); }
    while (libres.length > 4) libres.pop().width = 0;
  }
  // ---- lo que se mueve
  // posiciones de las cosas vivas de cada celda, calculadas una vez (la misma tirada de azar que usa el dibujo fijo)
  let sitios = new Map(), deQue = '';
  const celda = (k, fn) => { const f = curBiome + WORLD.w; if (deQue !== f) { sitios.clear(); deQue = f; } let v = sitios.get(k); if (!v) sitios.set(k, v = fn()); return v; };
  const V = {
    estrella(cx, cy, t) {   // líneas de luz del suelo que laten
      forCells(cx, cy, 700, 500, (x, y, r) => { const [ok, px, py, hz, L] = celda(x + ',' + y, () => { for (let k = 0; k < 10; k++) r(); return [r() < .7, x + r() * 700, y + r() * 700, r() < .5, 200 + r() * 300]; }); if (!ok) return;
        ctx.fillStyle = `rgba(96,165,250,${.25 + .2 * Math.sin(t * 3 + px)})`; if (hz) ctx.fillRect(px, py, L, 4); else ctx.fillRect(px, py, 4, L); });
    },
    bosque(cx, cy, t) {   // la hierba se mece; toda la de un color va en un solo trazo
      ctx.lineWidth = 2; ctx.lineCap = 'round';
      const G = 130, i0 = Math.floor(cx / G) - 1, j0 = Math.floor(cy / G) - 1, i1 = Math.ceil((cx + VW) / G), j1 = Math.ceil((cy + VH) / G);
      for (const c of [0, 1]) { ctx.strokeStyle = c ? '#2f6b2a' : '#3f8a35'; ctx.beginPath();
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const [gx, gy, cc] of celda(i + ':' + j, () => { const x = i * G + ooH(i, j, 1) * G, y = j * G + ooH(i, j, 2) * G; return [0, 1, 2].map(k => [x + ooH(i, j, 10 + k) * 90 - 45, y + ooH(i, j, 20 + k) * 90 - 45, k % 2]); })) {
          if (cc !== c || gx < cx - 12 || gx > cx + VW + 12 || gy < cy - 4 || gy > cy + VH + 14 || gx < 0 || gy < 0 || gx > WORLD.w || gy > WORLD.h) continue; const w = Math.sin(t * 1.5 + gx) * 1.2;
          for (const d of [-.6, 0, .6]) { ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + d * 4, gy - 6, gx + d * 9 + w, gy - 11); }
        } ctx.stroke(); }
      if (OPT.fx !== 'bajo') luciernagas(cx, cy, t);
    },
    pantano(cx, cy, t) {   // juncos
      const G = 130, i0 = Math.floor(cx / G) - 1, j0 = Math.floor(cy / G) - 1, i1 = Math.ceil((cx + VW) / G), j1 = Math.ceil((cy + VH) / G); ctx.lineCap = 'round'; ctx.strokeStyle = '#4d6b2f'; ctx.lineWidth = 2.2; ctx.beginPath(); const tapas = [];
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const r = ooH(i, j, 3); if (r < .28 || r >= .5) continue; const x = i * G + ooH(i, j, 1) * G, y = j * G + ooH(i, j, 2) * G; tapas.push([x, y]); for (let k = 0; k < 6; k++) { const bx = x + k * 4 - 10; ctx.moveTo(bx, y + 8); ctx.quadraticCurveTo(bx + Math.sin(t + k) * 2, y - 8, bx + (k - 2.5) * 2, y - 18 - (k % 3) * 5); } }
      ctx.stroke(); for (const [x, y] of tapas) hrect(x + 4, y - 22, 4, 9, '#6b3f1d', null, 0, 2);
    },
    cementerio(cx, cy, t) {   // llamas de las velas y círculo de invocación
      if (Taller.original) return; const L = [];
      malla(cx, cy, 276, (x, y, r) => { for (const v of celda('v' + x + ',' + y, () => { const xx = x + r() * 185, yy = y + r() * 185; return [0, 1, 2].map(j => [xx + Math.sin(j * 2.7) * 24, yy + Math.cos(j * 2.7) * 22, x]); })) if (v[0] > cx - 9 && v[0] < cx + VW + 9 && v[1] > cy - 9 && v[1] < cy + VH + 32) L.push(v); });
      ctx.fillStyle = '#ff9100'; ctx.beginPath(); for (const [x, y, s] of L) { ctx.moveTo(x + 5, y - 12); ctx.ellipse(x, y - 12, 5, 9 + Math.sin(t * 7 + s), .24, 0, TAU); } ctx.fill();
      ctx.fillStyle = '#fffbbe'; ctx.beginPath(); for (const [x, y] of L) { ctx.moveTo(x + 2, y - 9); ctx.ellipse(x, y - 9, 2, 5, 0, 0, TAU); } ctx.fill();
      if (1880 < cx || 1320 > cx + VW || 1880 < cy || 1320 > cy + VH) return;
      ctx.translate(1600, 1600); ctx.rotate(t * .025); ctx.lineWidth = 2; ctx.strokeStyle = '#d49aff88'; ctx.beginPath(); for (const R of [233, 242, 276]) { ctx.moveTo(R, 0); ctx.arc(0, 0, R, 0, TAU); } ctx.stroke();
      const estrella = new Path2D(), puntas = new Path2D(), bolas = new Path2D();
      for (let j = 0; j < 12; j++) { const a = j * TAU / 12, c = Math.cos(a), n = Math.sin(a), p = (x, y) => [x * c - y * n, x * n + y * c]; estrella.moveTo(...p(-95, 210)); estrella.lineTo(...p(0, 126)); estrella.lineTo(...p(95, 210)); const o = p(0, 258); bolas.moveTo(o[0] + 4, o[1]); bolas.arc(o[0], o[1], 4, 0, TAU); puntas.moveTo(...p(-10, 258)); for (const q of [[0, 247], [10, 258], [0, 269], [-10, 258]]) puntas.lineTo(...p(...q)); }
      ctx.strokeStyle = '#af5fff77'; ctx.stroke(estrella); ctx.fillStyle = '#db85ff'; ctx.fill(bolas); ctx.strokeStyle = '#dd9bff99'; ctx.lineWidth = 1.5; ctx.stroke(puntas);
    },
    cristal(cx, cy, t) {   // vetas que respiran y motas que titilan
      const G = 130, i0 = Math.floor(cx / G) - 1, j0 = Math.floor(cy / G) - 1, i1 = Math.ceil((cx + VW) / G), j1 = Math.ceil((cy + VH) / G);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const r = ooH(i, j, 3); if (r < .3 || r >= .7) continue; const x = i * G + ooH(i, j, 1) * G, y = j * G + ooH(i, j, 2) * G;
        if (r < .5) { ctx.strokeStyle = `rgba(192,132,252,${.25 + .15 * Math.sin(t * 2 + i)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 40, y); ctx.lineTo(x - 12, y - 8); ctx.lineTo(x + 10, y + 6); ctx.lineTo(x + 40, y - 4); ctx.moveTo(x + 10, y + 6); ctx.lineTo(x + 18, y + 26); ctx.stroke(); }
        else { ctx.fillStyle = `rgba(165,243,252,${.4 + .4 * Math.sin(t * 3 + j * 2)})`; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, TAU); ctx.moveTo(x + 15.2, y + 6); ctx.arc(x + 14, y + 6, 1.2, 0, TAU); ctx.fill(); } }
    },
    nieve(cx, cy, t) {   // brillos de la nieve
      const G = 130, i0 = Math.floor(cx / G) - 1, j0 = Math.floor(cy / G) - 1, i1 = Math.ceil((cx + VW) / G), j1 = Math.ceil((cy + VH) / G); ctx.globalCompositeOperation = 'lighter';
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { if (ooH(i, j, 5) <= .85) continue; const al = Math.sin(t * 2 + i * 3 + j); if (al <= 0) continue; ctx.fillStyle = `rgba(255,255,255,${al})`; ctx.beginPath(); ctx.arc(i * G + ooH(i, j, 1) * G - 20, j * G + ooH(i, j, 2) * G + 10, 1.6, 0, TAU); ctx.fill(); }
      ctx.globalCompositeOperation = 'source-over';
    },
    shibuya(cx, cy, t) {   // gotas que caen en los charcos
      if (Taller.original || OPT.fx === 'bajo') return; ctx.strokeStyle = '#8fdeff55'; ctx.lineWidth = 1; ctx.beginPath();
      malla(cx, cy, 205, (x, y, r) => { const [px, py, f] = celda(x + ',' + y, () => { r(); const a = x + r() * 170, b = y + r() * 150; for (let i = 0; i < 18; i++) r(); return [a, b, r()]; }), a = ((t * 1.4 + f) % 1) * 21; ctx.moveTo(px + a, py); ctx.ellipse(px, py, a, a * .4, 0, 0, TAU); }); ctx.stroke();
    },
  };
  function malla(cx, cy, d, fn) { for (let i = Math.floor(cx / d) - 1; i <= (cx + VW) / d + 1; i++) for (let j = Math.floor(cy / d) - 1; j <= (cy + VH) / d + 1; j++) fn(i * d, j * d, cellRnd(i, j, 109)); }
  function luciernagas(cx, cy, t) {
    if (Taller.original) return; const L = [];
    malla(cx, cy, 276, (x, y, r) => { for (const [a, b, f] of celda('l' + x + ',' + y, () => { const xx = x + r() * 185, yy = y + r() * 185, ph = r() * TAU, o = []; for (let j = 0; j < 16; j++) r(); for (let j = 0; j < 14; j++) o.push([xx + r() * 150, yy + r() * 140, ph + j]); return o; })) { const q = b + Math.cos(t + f) * 8; if (a > cx - 4 && a < cx + VW + 4 && q > cy - 4 && q < cy + VH + 4) L.push(a, q); } });
    for (const [c, R] of [['#fcff9566', 4], ['#fffebe', 1.5]]) { ctx.fillStyle = c; ctx.beginPath(); for (let k = 0; k < L.length; k += 2) { ctx.moveTo(L[k] + R, L[k + 1]); ctx.arc(L[k], L[k + 1], R, 0, TAU); } ctx.fill(); }
  }
  function vivo(cx, cy) { const f = V[curBiome]; if (!f) return; ctx.save(); ctx.translate(-cx, -cy); ctx.beginPath(); ctx.rect(0, 0, WORLD.w, WORLD.h); ctx.clip(); f(cx, cy, game.t); ctx.restore(); }
  return { pinta, graba, get hecho() { return hecho; }, trozo, vivo, tono, soltar, TAPADO, ENCIMA, get n() { return hojas.size; } };
})();
