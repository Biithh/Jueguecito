'use strict';
// =============================================================== disposición de los mapas con sentido
// cada mapa se monta con "escenas": oficinas en filas, campamentos alrededor de hogueras, cementerios vallados...
const SOLIDISH = { tree: 13, pine: 13, deadtree: 13, cactus: 15, boulder: 44, crystal: 20, wreck: 22, runestone: 13, car: 22, pillar: 16 };
function layoutKit() {
  const W = WORLD.w, H = WORLD.h, cxw = W / 2, cyw = H / 2;
  const K = {
    W, H, rand, pick: a => a[Math.floor(Math.random() * a.length)], safe: 250,
    ok(x, y, m) { m = m === undefined ? 40 : m; return x > m && y > m && x < W - m && y < H - m && !(mapWalls.length && wallHit(x, y, 26)); },
    free(x, y, r) { for (const o of props) { const rr = r + (PROP_SOLID[o.kind] || SOLIDISH[o.kind] || 0) * (o.s || 1); if ((x - o.x) ** 2 + (y - o.y) ** 2 < rr * rr) return false; } return true; },
    put(kind, x, y, op) {
      op = op || {};
      if (!K.ok(x, y, op.m)) return null;
      const sr = (PROP_SOLID[kind] || SOLIDISH[kind] || 0) * (op.s || 1);
      if (sr && (!K.free(x, y, sr * 0.9) || (mapWalls.length && wallHit(x, y, sr)))) return null;   // nada encima de otra cosa ni metido en la pared
      if (!op.center && Math.hypot(x - cxw, y - cyw) < (op.safe === undefined ? K.safe : op.safe)) return null;
      if (op.sep && !K.free(x, y, op.sep)) return null;
      const p = { kind, x, y, v: op.v === undefined ? Math.floor(Math.random() * 4) : op.v, s: op.s === undefined ? rand(0.9, 1.1) : op.s, rot: op.rot || 0 };
      props.push(p); return p;
    },
    ring(kind, x, y, R, n, op) { const a0 = Math.random() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n; K.put(kind, x + Math.cos(a) * R, y + Math.sin(a) * R, Object.assign({}, op, op && op.face ? { rot: a + Math.PI / 2 + (op.face === 'in' ? Math.PI : 0) } : {})); } },
    row(kind, x1, y1, x2, y2, n, op) { for (let i = 0; i < n; i++) { const f = n > 1 ? i / (n - 1) : 0.5; K.put(kind, x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, op); } },
    blob(kind, x, y, R, n, op) { let made = 0; for (let t = 0; t < n * 6 && made < n; t++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * R; if (K.put(kind, x + Math.cos(a) * r, y + Math.sin(a) * r, Object.assign({ sep: 26 }, op))) made++; } },
    sites(minD, m, avoid) {   // puntos repartidos sin amontonarse
      const out = []; m = m || 200;
      for (let t = 0; t < 3000; t++) {
        const x = rand(m, W - m), y = rand(m, H - m);
        if (Math.hypot(x - cxw, y - cyw) < (avoid || 420)) continue;
        if (out.some(q => (q.x - x) ** 2 + (q.y - y) ** 2 < minD * minD)) continue;
        out.push({ x, y });
      }
      return out;
    },
    clearAround(x, y, r) { for (let i = props.length - 1; i >= 0; i--) if (Math.hypot(props[i].x - x, props[i].y - y) < r) props.splice(i, 1); },
  };
  return K;
}
// plaza central y bordes de cada época (para que el centro no quede vacío)
const ERA_EXTRA = {
  oficina(K) { K.ring('plant', 800, 800, 240, 6, { safe: 0, s: 1.1 }); for (const y of [560, 1040]) { K.put('cooler', 560, y, { safe: 0 }); K.put('cabinet', 1040, y, { safe: 0 }); K.put('cabinet', 1064, y, { safe: 0 }); } },
  prehistoria(K) { K.ring('fern', 800, 800, 280, 8, { safe: 0 }); K.put('bones', 1000, 620, { safe: 0 }); K.put('rock', 600, 980, { safe: 0 }); K.put('tree', 1050, 1050, { safe: 0 }); K.put('tree', 560, 560, { safe: 0 }); },
  vikinga(K) { K.ring('vshield', 800, 800, 260, 8, { safe: 0, face: 'out' }); K.put('barrelfire', 560, 800, { safe: 0 }); K.put('barrelfire', 1040, 800, { safe: 0 }); for (const [x, y] of [[150, 800], [1450, 800], [150, 1500], [1450, 1500]]) K.blob('pine', x, y, 120, 3, { safe: 0, sep: 60 }); },
  medieval(K) { K.ring('banner', 800, 800, 270, 6, { safe: 0 }); K.put('hay', 560, 560, { safe: 0 }); K.put('hay', 590, 540, { safe: 0 }); K.put('crate', 1040, 1040, { safe: 0 }); K.put('crate', 1066, 1040, { safe: 0 }); K.put('crate', 1052, 1014, { safe: 0 }); },
  futuro(K) { K.ring('lamp', 800, 800, 240, 8, { safe: 0 }); K.ring('console', 800, 800, 330, 4, { safe: 0, face: 'in' }); },
  oeste(K) { K.put('well', 800, 520, { safe: 0 }); K.row('fence', 560, 1080, 1040, 1080, 6, { safe: 0 }); K.put('cart', 600, 960, { safe: 0, v: 1 }); K.put('hay', 680, 1000, { safe: 0 }); K.put('barrel', 1000, 600, { safe: 0 }); K.put('barrel', 1024, 612, { safe: 0 }); for (const [x, y] of [[700, 120], [1500, 1500], [100, 1500]]) K.blob('cactus', x, y, 90, 2, { safe: 0, sep: 40 }); },
  egipto(K) { K.ring('pillar', 800, 800, 300, 6, { safe: 0 }); K.put('obelisk', 800, 1480, { safe: 0 }); K.blob('rock', 300, 300, 120, 3, { safe: 0 }); K.blob('rock', 1300, 1400, 120, 3, { safe: 0 }); },
  hielo(K) { K.ring('crystal', 800, 800, 300, 5, { safe: 0, s: 0.7 }); K.blob('rock', 400, 1250, 120, 3, { safe: 0 }); K.blob('pine', 1300, 1350, 150, 4, { safe: 0, sep: 60 }); },
  destruccion(K) { K.ring('rubble', 800, 800, 260, 7, { safe: 0 }); K.put('wreck', 560, 1000, { safe: 0, rot: 0.6 }); K.put('barrelfire', 1050, 560, { safe: 0 }); K.put('crater', 1000, 1050, { safe: 0 }); },
};
const LAYOUTS = {
  ooo(K) {   // de arriba abajo: Reino Helado, Dulce Reino, praderas, cementerio y Reino de Fuego (la lava se pinta en el suelo)
    for (const st of K.sites(230, 120, 300)) { const z = oooZone(st.y), r = Math.random();
      if (z === 'hielo') { if (r < 0.5) K.put('crystal', st.x, st.y); else if (r < 0.8) K.put('pine', st.x, st.y); }
      else if (z === 'dulce') { if (r < 0.75) K.put('candytree', st.x, st.y); }
      else if (z === 'prado') { if (r < 0.4) K.blob('tree', st.x, st.y, 120, 2, { sep: 70 }); else if (r < 0.7) K.blob('flowers', st.x, st.y, 90, 4, { sep: 20 }); else if (r < 0.8) K.put('bush', st.x, st.y); }
      else if (z === 'tumba') { if (r < 0.6) K.blob('grave', st.x, st.y, 100, 3, { sep: 46 }); else if (r < 0.8) K.put('deadtree', st.x, st.y); }
      else { if (r < 0.45) K.put('rock', st.x, st.y); } }
  },
  sanctum(K) { for (const st of K.sites(300, 140, 560)) { const r = Math.random(); if (r < 0.4) K.blob('tree', st.x, st.y, 130, 3, { sep: 70 }); else if (r < 0.6) K.put('hut', st.x, st.y); else if (r < 0.85) K.blob('flowers', st.x, st.y, 90, 5, { sep: 20 }); } },
  claro(K) { const c = K.W / 2; K.put('firepit', c, c + 120, { safe: 0 }); K.ring('hut', c, c, 360, 5, { safe: 0 }); K.ring('tent', c, c, 250, 4, { safe: 0 }); K.blob('tree', c - 380, c - 380, 120, 4, { safe: 0, sep: 70 }); K.put('crate', c + 300, c - 200, { safe: 0 }); K.put('crate', c + 330, c - 200, { safe: 0 }); },
  camping(K) {   // cabañas, tiendas y hogueras alrededor del lago
    K.ring('firepit', K.W / 2, K.H / 2, 300, 3, { safe: 0 }); K.ring('tent', K.W / 2, K.H / 2, 420, 6, { safe: 0 });
    for (const st of K.sites(340, 150, 560)) { const r = Math.random(); if (r < 0.5) K.blob('tree', st.x, st.y, 170, 3 + Math.floor(Math.random() * 3), { sep: 70 }); else if (r < 0.62) { K.put('firepit', st.x, st.y); K.ring('tent', st.x, st.y, 110, 3); } else if (r < 0.72) K.put('hut', st.x, st.y); else if (r < 0.9) K.blob('bush', st.x, st.y, 120, 4, { sep: 30 }); else K.put('rock', st.x, st.y); }
  },
  jurasico(K) {
    for (const st of K.sites(330, 140, 520)) { const inPen = [JP.rex, JP.rap].some(p => st.x > p.x && st.x < p.x + p.w && st.y > p.y && st.y < p.y + p.h), r = Math.random();
      if (r < 0.45) K.blob('tree', st.x, st.y, 160, 3 + Math.floor(Math.random() * 3), { sep: 70 }); else if (r < 0.75) K.blob('fern', st.x, st.y, 140, 4, { sep: 25 }); else if (r < 0.85 && !inPen) K.put('scar', st.x, st.y, { rot: Math.random() * TAU, v: 3 }); else if (inPen) K.put('bones', st.x, st.y); }
  },
  coliseo(K) { for (let k = 0; k < 16; k++) { const a = k * TAU / 16; K.put('column', COLI.x + Math.cos(a) * 1120, COLI.y + Math.sin(a) * 1120, { safe: 0 }); } K.ring('barrel', COLI.x, COLI.y, 360, 6, { safe: 0 }); },
  shibuya(K) { for (const st of K.sites(260, 140, 600)) { const r = Math.random(); if (r < 0.35) K.put('slamp', st.x, st.y); else if (r < 0.6) K.put('scar', st.x, st.y, { rot: Math.random() < 0.5 ? 0 : Math.PI / 2 }); else if (r < 0.75) K.put('plant', st.x, st.y); }
    K.put('metro', 500, 1600, { safe: 0 }); K.put('metro', 2700, 1600, { safe: 0 }); },
  super(K) { for (let x = 300; x < 3000; x += 330) for (const y of [1500, 1600, 1700]) if (Math.random() < 0.3) K.put('crate', x + 175, y, { safe: 0 }); },
  namek(K) { for (const q of NAMEK_ISL) { const nT = Math.round(q.r / 80); for (let k = 0; k < nT; k++) { const a = Math.random() * TAU, rr = Math.random() * (q.r - 70); K.put('ajisa', q.x + Math.cos(a) * rr, q.y + Math.sin(a) * rr, { sep: 60, safe: 110 }); } if (q.r > 220 && q !== NAMEK_ISL[0]) K.put('nhouse', q.x + rand(-60, 60), q.y + rand(-60, 60), { safe: 0 }); } },
  // ---------- Tren en marcha: cajas, barriles y carbón encima de los vagones
  tren(K) {   // asientos azules en filas con pasillo, cafetería, equipaje y la cabina
    const x0 = TRAIN.x0, x1 = TRAIN.x1, cx2 = (x0 + x1) / 2;
    for (const w of TRAIN_W) {
      if (w.k === 'loco') { K.put('cabdesk', cx2, w.y0 + 180, { safe: 0 }); for (const sx of [-1, 1]) K.put('tseat', cx2 + sx * 120, w.y0 + 260, { safe: 0, rot: Math.PI }); continue; }
      if (w.k === 'cafeteria') { for (let y = w.y0 + 50; y < w.y1 - 40; y += 64) K.put('counter', x0 + 50, y, { safe: 0 }); for (const [dx, dy] of [[150, 80], [150, 190], [-0, 130]]) K.put('ctable', x1 - 120 - dx * 0.6, w.y0 + dy, { safe: 0 }); continue; }
      if (w.k === 'equipaje') { for (let y = w.y0 + 50; y < w.y1 - 40; y += 70) { K.put('luggage', x0 + 60, y, { safe: 0, v: Math.floor(Math.random() * 4) }); K.put('luggage', x1 - 60, y + 20, { safe: 0, v: Math.floor(Math.random() * 4) }); } continue; }
      for (let y = w.y0 + 45; y < w.y1 - 30; y += 62) for (const x of [x0 + 45, x0 + 105, x1 - 105, x1 - 45]) K.put('tseat', x, y, { safe: 0 });   // pasaje y cola
    }
  },


  // ---------- Barco en la tormenta: mástiles, cañones en las bordas, timón en la popa
  barco(K) {
    const S2 = SHIP;
    for (const dy of [-760, 320, 880]) { K.put('mast', S2.x, S2.y + dy, { s: 1.1, safe: 0 }); K.put('ropecoil', S2.x + 70, S2.y + dy + 70, { safe: 0 }); }
    K.put('helm', S2.x, S2.y + 1080, { safe: 0 });
    for (let dy = -980; dy <= 900; dy += 220) {
      const h = S2.a * Math.sqrt(Math.max(0, 1 - (dy / S2.b) ** 2)) - 60; if (h < 140) continue;
      K.put('cannon', S2.x - h, S2.y + dy, { rot: Math.PI, safe: 0 }); K.put('cannon', S2.x + h, S2.y + dy, { rot: 0, safe: 0 });
    }
    for (const [dx, dy] of [[-260, -420], [250, -380], [-280, 620], [270, 600], [-200, -980], [190, 1000]]) { K.blob('barrel', S2.x + dx, S2.y + dy, 60, 3); K.blob('crate', S2.x + dx, S2.y + dy + 70, 50, 2); }
  },

  // ---------- Colegio de magia: gran comedor en el centro, bibliotecas, estandartes y cuadros en las paredes
  hogwarts(K) {
    const cx2 = K.W / 2, cy2 = K.H / 2;
    for (const dx of [-280, -100, 100, 280]) for (let k = -1.5; k <= 1.5; k++) K.put('ltable', cx2 + dx, cy2 + k * 110, { rot: Math.PI / 2, s: 1, safe: 0, v: 0 });
    K.ring('pillar', cx2, cy2, 400, 8, { safe: 0 });
    for (const st of K.sites(330, 160, 520)) { const r = Math.random(); if (r < 0.45) K.row('bookshelf', st.x - 70, st.y, st.x + 70, st.y, 3, { v: 0 }); else if (r < 0.6) K.put('pillar', st.x, st.y); }
    for (const w of mapWalls) {   // cuadros y estandartes colgados en la cara de delante de los muros horizontales
      if (!w.stone || w.w < 150 || w.w < w.h) continue;
      for (let x = w.x + 50; x < w.x + w.w - 40; x += 90) {
        if (Math.random() < 0.55) continue;
        const y = w.y + w.h + 13; if (y > K.H - 20) continue;
        props.push({ kind: Math.random() < 0.6 ? 'painting' : 'hbanner', x, y, v: Math.floor(Math.random() * 4), s: 1, onWall: true });
      }
    }
  },
  // ---------- Bosque perdido: arboledas con claros, setas en corro, estanques y un templo en ruinas con la espada
  bosque(K) {
    const sx = K.W * 0.72, sy = K.H * 0.3;
    K.put('swordped', sx, sy, { s: 1.3 });
    K.ring('ruin', sx, sy, 190, 8, { v: 1 });
    K.ring('flowers', sx, sy, 110, 6, { s: 0.8 });
    for (const st of K.sites(470)) {
      if (Math.hypot(st.x - sx, st.y - sy) < 420) continue;
      const r = Math.random();
      if (r < 0.62) {   // arboleda
        K.blob('tree', st.x, st.y, 200, 5 + Math.floor(Math.random() * 5), { sep: 70 });
        K.blob('bush', st.x, st.y, 260, 4, { sep: 30, s: rand(0.8, 1.1) });
        K.blob('fern', st.x, st.y, 230, 3, { sep: 20 });
        if (Math.random() < 0.35) K.ring('mushroom', st.x + rand(-150, 150), st.y + rand(-150, 150), 46, 7, { s: 0.8, v: 1, sep: 0 });   // corro de setas
        if (Math.random() < 0.4) K.put('bigmush', st.x + rand(-120, 120), st.y + rand(-120, 120), { v: 1, sep: 20 });
      } else if (r < 0.75) {   // estanque con juncos
        K.put('puddle', st.x, st.y, { s: 1.6, sep: 40 });
        K.ring('reeds', st.x, st.y, 66, 6, { s: 0.9 });
        K.put('lily', st.x + 10, st.y - 4, { s: 0.8 });
        K.put('log', st.x + 110, st.y + 50, {});
      } else if (r < 0.88) {   // pradera de flores
        K.blob('flowers', st.x, st.y, 150, 7, { sep: 30 });
        K.blob('bigmush', st.x, st.y, 140, 2, { v: 1, sep: 30 });
      } else {   // ruinas viejas
        K.row('ruin', st.x - 120, st.y, st.x + 120, st.y, 4, { v: 2 });
        K.blob('rock', st.x, st.y, 120, 3, { sep: 20 });
        K.put('boulder', st.x + rand(-60, 60), st.y + 120, { s: rand(0.8, 1.1), sep: 40 });
      }
    }
  },
  // ---------- Planeta de arena: mesetas de roca, cosechadoras en los campos de especia y esqueletos de gusano
  desierto(K) {
    for (const st of K.sites(560)) {
      const r = Math.random();
      if (r < 0.45) {   // meseta rocosa
        K.blob('boulder', st.x, st.y, 130, 2 + Math.floor(Math.random() * 2), { sep: 70, s: rand(0.9, 1.3) });
        K.blob('rock', st.x, st.y, 200, 5, { sep: 20 });
      } else if (r < 0.75) {   // campo de especia con su cosechadora
        K.put('harvester', st.x, st.y, { sep: 60 });
        K.ring('spice', st.x, st.y, 150, 7, {}); K.ring('spice', st.x, st.y, 230, 9, { s: 1.2 });
      } else {   // esqueleto de gusano
        K.put('wormbones', st.x, st.y, { sep: 60 });
        K.blob('bones', st.x, st.y, 200, 4, { sep: 20 }); K.blob('rock', st.x, st.y, 220, 2, { sep: 20 });
      }
    }
  },
  // ---------- El Muro: atalayas a lo largo del muro, campamentos alrededor de hogueras y bosques de pinos al sur
  nieve(K) {
    for (let x = 300; x < K.W - 200; x += 560) {
      K.put('tower', x, 540, { safe: 0 });
      const fx = x + 280, fy = 640;
      if (fx > K.W - 150) continue;
      K.put('firepit', fx, fy, { safe: 0 });
      K.ring('tent', fx, fy, 120, 3 + Math.floor(Math.random() * 2), { face: 'in', safe: 0, sep: 40 });
      K.put('barrel', fx + 70, fy - 70, { safe: 0 });
    }
    for (const st of K.sites(520, 200)) {
      if (st.y < 900) continue;
      if (Math.random() < 0.75) { K.blob('pine', st.x, st.y, 230, 6 + Math.floor(Math.random() * 6), { sep: 60 }); K.blob('rock', st.x, st.y, 260, 2, { sep: 20 }); }
      else { K.put('boulder', st.x, st.y, { s: rand(0.9, 1.2), sep: 50 }); K.blob('rock', st.x, st.y, 140, 3, { sep: 20 }); }
    }
  },
  // ---------- Pueblo de Halloween: calle con casas torcidas, cementerio vallado, huerto de calabazas y la colina en espiral
  cementerio(K) {
    const W = K.W, H = K.H, sy = H * 0.62;
    for (let x = 140; x < W - 100; x += 56) K.put('cobble', x, sy + rand(-6, 6), { safe: 0, s: 1.1 });   // calle
    for (let x = 360; x < W - 250; x += 420) for (const side of [-1, 1]) {   // casas a ambos lados, mirando a la calle
      const hx = x + (side > 0 ? 200 : 0), hy = sy + side * 230;
      if (!K.put('crookhouse', hx, hy, { v: Math.floor(Math.random() * 3), sep: 60 })) continue;
      K.put('pumpkin', hx - 40, sy + side * 110, { v: 0, s: 0.9 }); K.put('pumpkin', hx + 40, sy + side * 110, { v: 0, s: 0.8 });
      for (let k = -2; k <= 2; k++) K.put('cobble', hx + k * 4, sy + side * (60 + Math.abs(k) * 2 + 30), { safe: 0, s: 0.7 });
    }
    // cementerio vallado con tumbas en filas
    const gx = W * 0.72, gy = H * 0.24, gw = 640, gh = 460;
    for (let x = gx - gw / 2 + 44; x < gx + gw / 2; x += 88) { K.put('fence', x, gy - gh / 2, { safe: 0 }); if (Math.abs(x - gx) > 70) K.put('fence', x, gy + gh / 2, { safe: 0 }); }   // con puerta abajo
    for (let y = gy - gh / 2 + 44; y < gy + gh / 2; y += 88) { K.put('fence', gx - gw / 2, y, { rot: Math.PI / 2, safe: 0 }); K.put('fence', gx + gw / 2, y, { rot: Math.PI / 2, safe: 0 }); }
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) K.put('grave', gx - gw / 2 + 90 + c * 92, gy - gh / 2 + 80 + r * 95, { safe: 0, v: (r + c) % 4 });
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.put('deadtree', gx + dx * (gw / 2 + 70), gy + dy * (gh / 2 + 40), { safe: 0 });
    // huerto de calabazas con espantapájaros
    const px = W * 0.3, py = H * 0.85;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) K.put('pumpkin', px - 280 + c * 80 + (r % 2) * 40, py - 120 + r * 75, { v: (r * 3 + c) % 4 === 0 ? 0 : 1, s: rand(0.8, 1.05) });
    K.put('scarecrow', px - 60, py - 30, { safe: 0 }); K.put('scarecrow', px + 180, py + 40, { safe: 0 });
    // colina en espiral rodeada de árboles secos
    const hx = W * 0.22, hy = H * 0.22; K.put('spiralhill', hx, hy, { safe: 0, s: 1 });
    K.ring('deadtree', hx, hy + 20, 260, 7, { sep: 40 });
    for (const st of K.sites(600)) { if (Math.abs(st.y - sy) < 360 || Math.hypot(st.x - gx, st.y - gy) < 520 || Math.hypot(st.x - px, st.y - py) < 420 || Math.hypot(st.x - hx, st.y - hy) < 420) continue; K.blob('deadtree', st.x, st.y, 160, 3, { sep: 60 }); K.blob('grave', st.x, st.y, 120, 2, { sep: 20 }); }
  },
  // ---------- Nave de carga: cada sala tiene su uso (carga, criogenia, control, nido alienígena, máquinas)
  nave(K) {
    const C = 560, off = 270;
    for (let i = -1; off + i * C < K.W; i++) for (let j = -1; off + j * C < K.H; j++) {
      const x0 = off + i * C, y0 = off + j * C, cx = x0 + C / 2, cy = y0 + C / 2;
      if (Math.hypot(cx - K.W / 2, cy - K.H / 2) < 300) continue;
      const kind = K.pick(['carga', 'carga', 'cryo', 'control', 'nido', 'maquinas']);
      if (kind === 'carga') {   // pilas de cajas en las esquinas
        for (const [dx, dy] of [[-1, -1], [1, 1]]) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) K.put('shipcrate', cx + dx * (150 + a * 46), cy + dy * (150 + b * 46), { safe: 0, v: a + b, s: 1 });
        K.put('stripe', cx, cy, { safe: 0 });
      } else if (kind === 'cryo') {   // fila de cápsulas y su consola
        for (let k = 0; k < 4; k++) K.put('cryo', cx - 150 + k * 100, cy - 120, { safe: 0, v: 0, rot: Math.PI / 2, s: 1 });
        K.put('console', cx, cy + 150, { safe: 0 }); K.put('console', cx - 60, cy + 150, { safe: 0 });
      } else if (kind === 'control') {   // consolas en semicírculo
        for (let k = 0; k < 5; k++) { const a = Math.PI + k * Math.PI / 4; K.put('console', cx + Math.cos(a) * 150, cy + Math.sin(a) * 150, { safe: 0, rot: a + Math.PI / 2 }); }
        K.put('mtable', cx, cy, { safe: 0, s: 0.8 });
      } else if (kind === 'nido') {   // nido de huevos con baba
        K.put('goo', cx, cy, { safe: 0, s: 2.2 }); K.put('goo', cx + 90, cy + 60, { safe: 0, s: 1.3 });
        K.blob('egg', cx, cy, 140, 7, { safe: 0, sep: 28 });
      } else {   // sala de máquinas: tuberías por las paredes
        K.put('pipes', cx, y0 + 50, { safe: 0 }); K.put('pipes', cx, y0 + C - 50, { safe: 0 });
        K.put('pipes', x0 + 50, cy, { safe: 0, rot: Math.PI / 2 }); K.put('vent', cx - 80, cy, { safe: 0 }); K.put('vent', cx + 80, cy, { safe: 0 });
      }
      if (Math.random() < 0.5) K.put('vent', x0 + 60, y0 + 60, { safe: 0 });
    }
  },
  // ---------- Reino Champiñón: filas de bloques, tuberías por parejas, aldea de casas champiñón y castillo con bandera
  reino(K) {
    const cxs = K.W * 0.78, cys = K.H * 0.76;
    K.put('castle', cxs, cys, { safe: 0, s: 1 }); K.put('flagpole', cxs - 300, cys + 40, { safe: 0, s: 1.2 });
    for (let x = cxs - 520; x < cxs - 120; x += 40) K.put('brick', x, cys + 170, { safe: 0, s: 1.1 });
    const vx = K.W * 0.22, vy = K.H * 0.72;   // aldea
    K.ring('mushhouse', vx, vy, 230, 5, { sep: 60 }); K.ring('flowers', vx, vy, 110, 6, {}); K.put('qblock', vx, vy, { safe: 0 });
    let pipes = 0;
    for (const st of K.sites(340)) {
      if (Math.hypot(st.x - cxs, st.y - cys) < 450 || Math.hypot(st.x - vx, st.y - vy) < 420) continue;
      const r = Math.random();
      if (r < 0.4) {   // fila clásica de ladrillos y bloques ?
        const n = 5; for (let k = 0; k < n; k++) K.put(k % 2 ? 'qblock' : 'brick', st.x + (k - 2) * 40, st.y, { safe: 0, s: 1.1, v: 0 });
        if (Math.random() < 0.5) K.put('qblock', st.x, st.y - 120, { safe: 0, s: 1.1, v: 0 });
      } else if (r < 0.62 && pipes < 14) { if (K.put('pipe', st.x, st.y, { sep: 40, s: 1 })) pipes++; K.put('bush', st.x + 60, st.y + 30, {}); }
      else if (r < 0.85) { K.put('hill', st.x, st.y, { sep: 40 }); K.blob('bush', st.x, st.y + 60, 120, 2, {}); }
      else K.blob('flowers', st.x, st.y, 120, 4, { sep: 30 });
    }
  },
  // ---------- Estación de combate: hangares con cazas en fila, salas de control y torretas junto a la zanja
  estrella(K) {
    for (let y = 222; y < K.H; y += 512) for (let x = 200; x < K.W; x += 420) K.put('turret', x, y, { safe: 0, v: 1 });   // borde de la zanja
    for (let i = 0; i < K.W / 256; i++) for (let j = 0; j < K.H / 256; j++) if (Math.random() < 0.18) K.put('vent', 128 + i * 256, 128 + j * 256, { s: 1 });
    for (const st of K.sites(700)) {
      const by = Math.floor(st.y / 512) * 512 + 400;   // entre zanjas
      if (Math.random() < 0.5) {   // hangar
        for (let k = 0; k < 3; k++) { K.put('fighter', st.x - 150 + k * 150, by, { sep: 20, s: 0.9 }); K.put('stripe', st.x - 150 + k * 150, by - 70, { safe: 0, s: 0.6 }); }
        K.put('shipcrate', st.x + 260, by - 30, {}); K.put('shipcrate', st.x + 260, by + 16, {}); K.put('shipcrate', st.x + 306, by - 30, {});
      } else {   // sala de control
        for (let k = 0; k < 5; k++) { const a = -Math.PI * 0.9 + k * Math.PI * 0.45; K.put('console', st.x + Math.cos(a) * 110, by + Math.sin(a) * 60, { rot: a + Math.PI / 2 }); }
        K.put('holo', st.x, by + 10, { safe: 0 });
      }
    }
  },
  // ---------- Mundo de cubos: todo en la rejilla de bloques: bosques, lagos con orilla de piedra y prados
  cubos(K) {
    const snap = v => Math.floor(v / 40) * 40 + 20;
    for (const st of K.sites(480)) {
      const x = snap(st.x), y = snap(st.y), r = Math.random();
      if (r < 0.5) { for (let k = 0; k < 6 + Math.floor(Math.random() * 5); k++) K.put('cubetree', snap(x + rand(-200, 200)), snap(y + rand(-200, 200)), { sep: 60, s: 1 }); K.blob('cubeflower', x, y, 200, 3, { sep: 20, s: 1 }); }
      else if (r < 0.7) { K.put('water', x, y, { s: 1, sep: 30 }); K.ring('cubestone', x, y, 130, 3, { s: 0.8, sep: 40 }); }
      else if (r < 0.8) { K.put('lavapool', x, y, { s: 1, sep: 30 }); K.ring('cubestone', x, y, 100, 4, { s: 0.9, sep: 30 }); }
      else if (r < 0.9) K.blob('cubestone', x, y, 140, 3, { sep: 50, s: rand(0.9, 1.2) });
      else K.blob('cubeflower', x, y, 160, 6, { sep: 25, s: 1 });
    }
  },
  pantano(K) {
    for (const st of K.sites(420)) {
      if (Math.random() < 0.55) { K.put('puddle', st.x, st.y, { s: rand(1.2, 1.7), sep: 40 }); K.ring('reeds', st.x, st.y, 70, 5, {}); K.put('lily', st.x - 8, st.y + 4, { s: 0.8 }); if (Math.random() < 0.5) K.put('log', st.x + 100, st.y - 40, {}); }
      else { K.blob('deadtree', st.x, st.y, 170, 3, { sep: 60 }); K.put('log', st.x + 60, st.y + 60, {}); K.blob('mushroom', st.x + 60, st.y + 60, 50, 2, { sep: 10 }); K.blob('reeds', st.x, st.y, 200, 2, {}); }
    }
  },
  cristal(K) {
    for (const st of K.sites(400)) { if (Math.random() < 0.7) { K.put('crystal', st.x, st.y, { sep: 40 }); K.ring('shard', st.x, st.y, 70, 4 + Math.floor(Math.random() * 3), { v: Math.floor(Math.random() * 3) }); } else { K.put('boulder', st.x, st.y, { s: rand(0.8, 1.2), sep: 50 }); K.blob('rock', st.x, st.y, 120, 3, {}); K.blob('shard', st.x, st.y, 150, 2, {}); } }
  },
  // ---------- épocas de la Agencia (mapa pequeño de 1600)
  era_oficina(K) {   // filas de puestos enfrentados, archivadores en las paredes, fuente de agua, plantas y sala de reuniones
    K.safe = 170;
    for (const by of [260, 1340]) for (let x = 200; x <= 1400; x += 240) { K.put('desk', x, by, { safe: 0, rot: by < 800 ? Math.PI : 0, v: Math.floor(x / 240) % 4 }); K.put('desk', x, by + (by < 800 ? 66 : -66), { safe: 0, rot: by < 800 ? 0 : Math.PI, v: (Math.floor(x / 240) + 1) % 4 }); }
    for (let x = 120; x <= 1480; x += 60) { if (Math.abs(x - 800) < 100) continue; K.put('cabinet', x, 70, { safe: 0, s: 1 }); }
    K.put('mtable', 330, 800, { safe: 0 }); K.put('mtable', 1270, 800, { safe: 0 });
    for (const [x, y] of [[90, 640], [90, 960], [1510, 640], [1510, 960]]) K.put('plant', x, y, { safe: 0, s: 1.2 });
    K.put('cooler', 1510, 800, { safe: 0 }); K.put('cooler', 90, 800, { safe: 0 });
    for (let x = 420; x <= 1180; x += 190) K.put('plant', x, 1530, { safe: 0 });
  },
  era_prehistoria(K) {
    K.put('firepit', 560, 1050, { safe: 0 }); K.ring('hut', 560, 1050, 200, 3, { safe: 0, sep: 50 }); K.blob('bones', 560, 1050, 120, 3, { safe: 0, sep: 20 });
    for (const [x, y] of [[250, 250], [1350, 300], [1300, 1300], [250, 1450]]) { K.blob('tree', x, y, 180, 5, { safe: 0, sep: 70 }); K.blob('fern', x, y, 220, 5, { safe: 0, sep: 25 }); }
    K.blob('rock', 1150, 700, 150, 5, { sep: 20 }); K.put('boulder', 1150, 700, { safe: 0 });
  },
  era_vikinga(K) {
    K.put('longhouse', 800, 260, { safe: 0 }); K.row('vshield', 640, 360, 960, 360, 6, { safe: 0, s: 0.9 });
    K.put('firepit', 800, 1150, { safe: 0 }); K.ring('runestone', 800, 1150, 170, 6, { safe: 0 });
    for (const [x, y] of [[300, 520], [1300, 520]]) { K.put('barrel', x, y, { safe: 0 }); K.put('barrel', x + 26, y + 10, { safe: 0 }); K.put('barrel', x + 6, y + 30, { safe: 0 }); }
    K.put('cart', 300, 1250, { safe: 0, v: 1 }); K.put('hay', 380, 1300, { safe: 0 }); K.put('hay', 400, 1260, { safe: 0 });
    K.put('cart', 1300, 1250, { safe: 0 }); K.put('crate', 1360, 1300, { safe: 0 }); K.put('crate', 1380, 1270, { safe: 0 });
  },
  era_medieval(K) {   // patio del castillo: pozo, camino con estandartes, carretas y columnas en las esquinas
    K.put('well', 800, 1180, { safe: 0 });
    for (let y = 200; y <= 1400; y += 200) { if (Math.abs(y - 800) < 150) continue; K.put('banner', 680, y, { safe: 0, v: 0 }); K.put('banner', 920, y, { safe: 0, v: 1 }); }
    for (const [x, y] of [[160, 160], [1440, 160], [160, 1440], [1440, 1440]]) K.put('pillar', x, y, { safe: 0 });
    K.put('cart', 330, 600, { safe: 0, v: 1 }); K.put('hay', 330, 690, { safe: 0 }); K.put('crate', 250, 610, { safe: 0 }); K.put('crate', 250, 580, { safe: 0 });
    K.put('cart', 1270, 1000, { safe: 0, rot: Math.PI }); K.put('barrel', 1340, 1060, { safe: 0 }); K.put('barrel', 1310, 1080, { safe: 0 });
    K.put('barrelfire', 330, 1150, { safe: 0 }); K.put('barrelfire', 1270, 450, { safe: 0 });
  },
  era_futuro(K) {   // rejilla de pilares holográficos, farolas en las calles y consolas alrededor del núcleo
    for (let x = 200; x <= 1400; x += 400) for (let y = 200; y <= 1400; y += 400) { if (Math.hypot(x - 800, y - 800) < 200) continue; K.put('holo', x, y, { safe: 0 }); K.ring('console', x, y, 90, 3, { safe: 0, face: 'in' }); }
    for (let k = 100; k <= 1500; k += 200) { K.put('lamp', k, 400 + 200, { safe: 0 }); K.put('lamp', k, 1000, { safe: 0 }); }
  },
  era_oeste(K) {   // calle principal con edificios a los lados
    for (let y = 230; y <= 1400; y += 330) { if (Math.abs(y - 800) < 120) continue; K.put('saloon', 260, y, { safe: 0, rot: Math.PI / 2, v: Math.floor(y / 330) }); K.put('saloon', 1340, y, { safe: 0, rot: -Math.PI / 2, v: Math.floor(y / 330) + 1 }); }
    for (let y = 230; y <= 1400; y += 330) { K.put('barrel', 430, y - 50, { safe: 0 }); K.put('crate', 1170, y + 40, { safe: 0 }); }
    K.put('cart', 800, 1350, { safe: 0, v: 1, rot: Math.PI / 2 }); K.put('bones', 700, 300, { safe: 0 }); K.put('cactus', 900, 260, { safe: 0 }); K.put('cactus', 640, 1460, { safe: 0 });
  },
  era_egipto(K) {   // avenida de columnas que lleva a dos obeliscos
    for (let y = 300; y <= 1400; y += 160) { if (Math.abs(y - 800) < 150) continue; K.put('pillar', 600, y, { safe: 0 }); K.put('pillar', 1000, y, { safe: 0 }); }
    K.put('obelisk', 680, 160, { safe: 0 }); K.put('obelisk', 920, 160, { safe: 0 });
    K.row('runestone', 220, 400, 220, 1200, 4, { safe: 0 }); K.row('runestone', 1380, 400, 1380, 1200, 4, { safe: 0 });
    K.blob('bones', 300, 1450, 100, 3, { safe: 0 });
  },
  era_hielo(K) {
    K.put('firepit', 800, 1150, { safe: 0 }); K.ring('igloo', 800, 1150, 230, 3, { safe: 0, sep: 60 });
    for (const [x, y] of [[250, 250], [1350, 250], [250, 700]]) K.blob('pine', x, y, 200, 6, { safe: 0, sep: 60 });
    K.blob('crystal', 1300, 750, 140, 3, { safe: 0, sep: 50 }); K.blob('rock', 1300, 750, 200, 3, { safe: 0 });
  },
  era_destruccion(K) {   // carretera con coches quemados en sus carriles, cráteres con escombros y bidones ardiendo
    for (let x = 150; x <= 1450; x += 260) { if (Math.abs(x - 800) < 160) continue; K.put('wreck', x, 720 + (x % 520 ? -40 : 40), { safe: 0, rot: 0 }); K.put('barrelfire', x + 60, 640, { safe: 0 }); }
    for (const [x, y] of [[350, 300], [1200, 350], [400, 1250], [1250, 1200]]) { K.put('crater', x, y, { safe: 0, s: rand(1, 1.4) }); K.ring('rubble', x, y, 90, 4, { safe: 0 }); }
  },
};
LAYOUTS.base = K => {   // decorado de la base
  K.safe = 0;
  for (const [x, y] of [[90, 90], [1510, 90], [90, 1510], [1510, 1510], [90, 800], [2210, 90], [2210, 1510]]) K.put('plant', x, y, { s: 1.3 });
  for (let x = 160; x < 2160; x += 180) { if (Math.abs(x - 800) < 200) continue; K.put('lamp', x, 70, {}); K.put('lamp', x, 1530, {}); }
  for (const [x, y] of [[130, 300], [160, 330], [130, 360], [1600, 1450], [1630, 1480]]) K.put('shipcrate', x, y, { s: 0.9 });
  K.put('cabinet', 520, 430, {}); K.put('cabinet', 546, 430, {}); K.put('cooler', 140, 1300, {});
  K.put('banner', 640, 160, { v: 0 }); K.put('banner', 960, 160, { v: 1 });
  K.put('mtable', 330, 1130, { s: 0.9 });
  for (const [x, y] of [[1032, 334], [1062, 334], [1032, 364], [1538, 334], [1508, 334], [1538, 364]]) props.push({ kind: 'crate', x: x + AR_DX, y: y + AR_DY, v: 0, s: 1.15, rot: 0 });   // montones de cajas de la arena
};
// salas de distintas épocas separadas por paredes con puertas
function genRooms() {
  mapWalls = []; mapRooms = [];
  const R = 800, off = 400, T = 30, D = 380, keys = Object.keys(ERAS);
  for (let gx = -1; gx < 4; gx++) for (let gy = -1; gy < 4; gy++) {
    const x = off + gx * R, y = off + gy * R;
    const center = x <= WORLD.w / 2 && x + R > WORLD.w / 2 && y <= WORLD.h / 2 && y + R > WORLD.h / 2;
    mapRooms.push({ x, y, w: R, h: R, era: center ? 'oficina' : keys[1 + Math.floor(Math.random() * (keys.length - 1))] });
  }
  for (let k = 0; k < 4; k++) {
    const p = off + k * R;
    for (let j = -1; j < 4; j++) {
      const a = off + j * R;
      if (Math.random() < 0.45) continue;   // muchas paredes no están: las salas quedan abiertas
      for (const [s0, s1] of [[a, a + (R - D) / 2], [a + (R + D) / 2, a + R]]) {
        const v = { x: p - T / 2, y: Math.max(0, s0), w: T, h: Math.min(WORLD.h, s1) - Math.max(0, s0) };
        const h = { x: Math.max(0, s0), y: p - T / 2, w: Math.min(WORLD.w, s1) - Math.max(0, s0), h: T };
        if (v.h > 0) mapWalls.push(v); if (h.w > 0) mapWalls.push(h);
      }
    }
  }
}
function roomAt(x, y) { if (!mapRooms) return null; for (const r of mapRooms) if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return r; return null; }
// empuja algo fuera de los obstáculos sólidos (rocas grandes y troncos)
function pushOutSolids(o) {
  if (mapWalls.length) pushOutWalls(o);
  if (o.c && blockList.length) for (const b of blockList) {   // los jugadores chocan con los bloques del mundo
    if (!b.world) continue;
    const ox = o.x - b.x, oy = o.y - b.y, lim = 20 + o.r;
    if (Math.abs(ox) >= lim || Math.abs(oy) >= lim) continue;
    if (lim - Math.abs(ox) < lim - Math.abs(oy)) o.x = b.x + Math.sign(ox || 1) * lim; else o.y = b.y + Math.sign(oy || 1) * lim;
  }
  for (const s of solids) {
    const dx = o.x - s.x, dy = o.y - s.y, min = s.solid + o.r, dd = dx * dx + dy * dy;
    if (dd < min * min) { const d = Math.sqrt(dd) || 1; o.x = s.x + dx / d * min; o.y = s.y + dy / d * min; }
  }
}
function genProps() {
  setWorldSize();
  props = []; mapWalls = []; mapRooms = null; mapDoors = []; baseWalls = [];
  const BB = BIOMES[curBiome] || BIOMES.bosque;
  if (BB.maze) genMaze();
  if (BB.ship) genShip();
  if (BB.castle) genCastle();
  if (BB.train) genTrain();
  if (BB.shibuya) genShibuya();
  if (BB.market) genMarket();
  if (BB.namek) genNamek();
  if (BB.jurassic) genJurassic();
  if (BB.ooo) genOoo();
  if (BB.sanctum) genSanctum();
  if (BB.claro) genClaro();
  if (BB.icewall) mapWalls.push({ x: 0, y: 0, w: WORLD.w, h: 420, ice: true });
  if (curBiome === 'base') {   // muros de la arena de pruebas (la entrada es todo el lado de abajo)
    const T = 18, A = ARENA; mapWalls.push({ x: A.x, y: A.y, w: A.w, h: T, arena: true }, { x: A.x + A.w - T, y: A.y, w: T, h: A.h, arena: true }, { x: A.x, y: A.y + A.h - T, w: A.w, h: T, arena: true });   // abierta por la izquierda
  }
  if (BB.tva) mapRooms = [{ x: 0, y: 0, w: WORLD.w, h: WORLD.h, era: curEra }];   // agencia: un solo espacio pequeño de la época actual
  const laid = LAYOUTS[BB.tva ? 'era_' + curEra : curBiome];
  if (laid) { const K = layoutKit(); laid(K); if (BB.tva && ERA_EXTRA[curEra]) ERA_EXTRA[curEra](K); }
  if (BB.rooms) {
    genRooms();
    for (const rm of mapRooms) { const E = ERAS[rm.era]; for (const k in E.props) for (let i = 0; i < E.props[k]; i++) {
      const x = rm.x + rand(70, rm.w - 70), y = rm.y + rand(70, rm.h - 70);
      if (x < 40 || y < 40 || x > WORLD.w - 40 || y > WORLD.h - 40 || Math.hypot(x - WORLD.w / 2, y - WORLD.h / 2) < 200) continue;
      props.push({ kind: k, x, y, v: Math.floor(Math.random() * 4), s: rand(0.85, 1.2) });
    } }
  }
  const add = (kind, n, vmax) => {
    for (let i = 0; i < n; i++) {
      const x = rand(40, WORLD.w - 40), y = rand(40, WORLD.h - 40);
      if ((kind === 'tree' || kind === 'pine' || kind === 'deadtree' || kind === 'cactus' || kind === 'building' || kind === 'car' || kind === 'crystal' || kind === 'lamp') && Math.hypot(x - WORLD.w / 2, y - WORLD.h / 2) < (kind === 'building' ? 380 : 260)) continue;
      if (kind === 'building' && props.some(o => o.kind === 'building' && Math.hypot(o.x - x, o.y - y) < 420)) { i--; if (Math.random() < 0.02) break; continue; }
      props.push({ kind, x, y, v: Math.floor(Math.random() * vmax), s: rand(0.85, 1.25) });
    }
  };
  const PB = (BIOMES[curBiome] || BIOMES.bosque).props;
  const scale = (WORLD.w * WORLD.h) / (3200 * 3200);
  if (!laid) for (const k in PB) add(k, Math.round(PB[k] * scale), 4);
  // rocas grandes: obstáculos sólidos contra los que te chocas
  let tries = 0, made = 0;
  while (made < ((BIOMES[curBiome] || {}).noBoulders || laid ? 0 : 24) && tries++ < 400) {
    const x = rand(120, WORLD.w - 120), y = rand(120, WORLD.h - 120), s = rand(0.8, 1.35);
    if (Math.hypot(x - WORLD.w / 2, y - WORLD.h / 2) < 320) continue;
    if (props.some(o => o.kind === 'boulder' && Math.hypot(o.x - x, o.y - y) < 260)) continue;
    props.push({ kind: 'boulder', x, y, v: Math.floor(Math.random() * 3), s, solid: 44 * s });
    made++;
  }
  props = props.filter(o => o.kind === 'crate' && curBiome === 'base' || o.onWall || !wallHit(o.x, o.y, 30));
  if (curBiome === 'reino') { const pipes = props.filter(o => o.kind === 'pipe'); pipes.forEach((o, i) => { o.pair = pipes[(i % 2 ? i - 1 : i + 1) % pipes.length]; }); }
  for (const o of props) if (o.kind === 'tree' || o.kind === 'pine' || o.kind === 'deadtree') o.solid = 13 * o.s; else if (o.kind === 'cactus') o.solid = 15 * o.s;   // troncos y cactus también chocan
    else if (PROP_SOLID[o.kind]) o.solid = PROP_SOLID[o.kind] * o.s;
    else if (o.kind === 'boulder') o.solid = 44 * o.s;
    else if (o.kind === 'building') o.solid = 62 * o.s; else if (o.kind === 'car' || o.kind === 'wreck') o.solid = 22 * o.s;  else if (o.kind === 'runestone') o.solid = 13; else if (o.kind === 'crystal') o.solid = 20 * o.s; else if (o.kind === 'lamp') o.solid = 6;
  { const lms = mapWalls.filter(w => w.lm); if (lms.length) props = props.filter(o => !lms.some(w => o.x > w.x - 250 && o.x < w.x + w.w + 250 && o.y > w.y - 460 && o.y < w.y + w.h + 100)); }
  if (curBiome === 'ooo') { const C = OOO_CAVE; props = props.filter(o => !(o.x > C.x - 20 && o.x < C.x + C.w + 20 && o.y > C.y - 20 && o.y < C.y + C.h + 20) && !mapWalls.some(w => w.inv && o.x > w.x - 30 && o.x < w.x + w.w + 30 && o.y > w.y - 30 && o.y < w.y + w.h + 30)); }   // nada de adornos encima de los monumentos
  solids = props.filter(o => o.solid);
  buildSolidGrid();
}
const PROP_SOLID = { crate: 12, desk: 22, cabinet: 14, cooler: 10, plant: 10, mtable: 34, firepit: 18, obelisk: 22, well: 24, cart: 24, hay: 16, longhouse: 72, saloon: 80, barrel: 11, igloo: 44, hut: 28, castle: 110, swordped: 18, ruin: 16, harvester: 46, wormbones: 0, tent: 26, tower: 38, crookhouse: 58, scarecrow: 8, pipe: 26, qblock: 17, brick: 17, mushhouse: 44, flagpole: 8,
  console: 15, egg: 12, cryo: 22, shipcrate: 21, fighter: 40, turret: 26, cubetree: 14, cubestone: 32, mast: 24, cannon: 16, helm: 16, coal: 22, bookshelf: 20, ltable: 22, acunit: 26, container: 40, chimney: 14, tseat: 18, counter: 22, ctable: 22, luggage: 18, cabdesk: 30, candytree: 12, ajisa: 14, nhouse: 46, column: 22, scar: 28, slamp: 6 };
const BIG_S = { desk: 96, cabinet: 64, cooler: 64, plant: 64, mtable: 128, firepit: 96, fence: 96, obelisk: 96, well: 96, cart: 96, hay: 64, longhouse: 224, saloon: 224, barrel: 64, crater: 128, igloo: 128, hut: 96, goo: 96, stripe: 160, castle: 288, cobble: 64, swordped: 128, ruin: 96, bigmush: 64, harvester: 128, wormbones: 192, spice: 64, tent: 96, tower: 128, pumpkin: 64, crookhouse: 160, spiralhill: 400, scarecrow: 64,
  pipe: 96, qblock: 64, brick: 64, hill: 192, mushhouse: 128, flagpole: 160, console: 64, egg: 64, cryo: 96, shipcrate: 64, pipes: 96, fighter: 128, turret: 96, vent: 64,
  cubetree: 160, cubecanopy: 160, cubestone: 96, water: 160, lavapool: 96, cubeflower: 64, mast: 128, cannon: 96, helm: 64, coal: 96, bookshelf: 96, ltable: 128, painting: 64, hbanner: 64, ropecoil: 64, acunit: 96, container: 160, chimney: 64, hatch: 64, pantograph: 160, tseat: 64, counter: 64, ctable: 96, luggage: 64, cabdesk: 160, candytree: 128, ajisa: 128, nhouse: 128, metro: 128, scar: 128 };
// decorados de los mapas nuevos (devuelve true si sabe dibujar ese tipo)
function drawProp2(kind, v, g, o, rnd, shadow) {
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const C = (x, y, r, c, l, lw) => { g.beginPath(); g.arc(x, y, r, 0, TAU); if (c) { g.fillStyle = c; g.fill(); } if (l) { g.strokeStyle = l; g.lineWidth = lw || 1.5; g.stroke(); } };
  const E = (x, y, rx, ry, rot, c, l, lw) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU); if (c) { g.fillStyle = c; g.fill(); } if (l) { g.strokeStyle = l; g.lineWidth = lw || 1.5; g.stroke(); } };
  const PL = (pts, c, l, lw) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(o + p[0], o + p[1]) : g.moveTo(o + p[0], o + p[1])); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (l) { g.strokeStyle = l; g.lineWidth = lw || 1.5; g.stroke(); } };
  switch (kind) {
    case 'grave': {   // lápida de pie con su tumba de tierra delante
      shadow(18, 22, 4, 8, 0.4);
      // tierra de la tumba (montículo) con borde de hierba
      g.beginPath(); if (g.roundRect) g.roundRect(o - 12, o - 6, 24, 34, 10); else g.rect(o - 12, o - 6, 24, 34);
      const mg = g.createLinearGradient(o - 12, 0, o + 12, 0); mg.addColorStop(0, '#2f2118'); mg.addColorStop(0.45, v === 3 ? '#5a3d2b' : '#4a3426'); mg.addColorStop(1, '#2a1d15');
      g.fillStyle = mg; g.fill(); g.strokeStyle = 'rgba(52,78,52,.85)'; g.lineWidth = 2.5; g.stroke();
      g.fillStyle = 'rgba(0,0,0,.2)'; for (let k = 0; k < 6; k++) g.fillRect(o - 8 + rnd() * 14, o + rnd() * 24, 2, 2);
      if (v !== 3) { g.strokeStyle = 'rgba(74,110,60,.7)'; g.lineWidth = 1.2; for (let k = 0; k < 8; k++) { const x = o - 11 + rnd() * 22, y = o - 4 + rnd() * 30; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 2 - 1, y - 3); g.stroke(); } }
      if (v === 1) { for (let k = 0; k < 3; k++) { const x = o - 5 + k * 5, y = o + 20 + rnd() * 3; g.strokeStyle = '#3f6212'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x, y); g.stroke(); C(x, y, 1.8, ['#f8fafc', '#fde047', '#f472b6'][k]); } }
      // lápida de piedra (cara superior clara + frente)
      const sx = o - 11, sy = o - 26;
      g.beginPath(); g.moveTo(sx, sy + 20); g.lineTo(sx, sy + 7); g.quadraticCurveTo(sx, sy, sx + 11, sy); g.quadraticCurveTo(sx + 22, sy, sx + 22, sy + 7); g.lineTo(sx + 22, sy + 20); g.closePath();
      const sg2 = g.createLinearGradient(sx, sy, sx + 22, sy + 20); sg2.addColorStop(0, '#a8a29e'); sg2.addColorStop(1, '#57534e'); g.fillStyle = sg2; g.fill(); g.strokeStyle = '#292524'; g.lineWidth = 1.5; g.stroke();
      R(sx, sy + 18, 22, 4, '#44403c');
      g.strokeStyle = 'rgba(28,25,23,.75)'; g.lineWidth = 1.4;
      if (v % 2 === 0) { g.beginPath(); g.moveTo(o, sy + 4); g.lineTo(o, sy + 15); g.moveTo(o - 4, sy + 8); g.lineTo(o + 4, sy + 8); g.stroke(); }
      else { g.fillStyle = 'rgba(28,25,23,.75)'; g.font = 'bold 6px serif'; g.textAlign = 'center'; g.fillText('R.I.P', o, sy + 11); g.fillRect(o - 6, sy + 13, 12, 1); }
      g.fillStyle = 'rgba(101,163,13,.45)'; E(sx + 4, sy + 17, 4, 2, 0, 'rgba(101,163,13,.45)');
      return true;
    }
    case 'vshield': {   // escudo vikingo de madera apoyado: tablas, borde de hierro con remaches y bollón central
      shadow(18, 10, 6, 7, 0.45);
      g.save(); g.translate(o, o); g.scale(1, 0.82);
      g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.save(); g.clip();
      const cols = [['#b91c1c', '#f5f5f4'], ['#1e3a8a', '#fde68a'], ['#14532d', '#e7e5e4'], ['#7c2d12', '#facc15']][v % 4];
      g.fillStyle = cols[0]; g.fillRect(-16, -16, 32, 32);
      if (v % 4 === 0) { g.fillStyle = cols[1]; g.fillRect(0, -16, 16, 32); }                       // mitad y mitad
      else if (v % 4 === 1) { g.fillStyle = cols[1]; g.fillRect(-3, -16, 6, 32); g.fillRect(-16, -3, 32, 6); }   // cruz
      else if (v % 4 === 2) { g.strokeStyle = cols[1]; g.lineWidth = 3; g.beginPath(); for (let a = 0; a < 9; a += 0.2) g.lineTo(Math.cos(a) * a * 1.6, Math.sin(a) * a * 1.6); g.stroke(); }   // espiral
      else { g.fillStyle = cols[1]; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 16, k * TAU / 3, k * TAU / 3 + 0.5); g.closePath(); g.fill(); } }
      g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1; for (let x = -12; x <= 12; x += 5) { g.beginPath(); g.moveTo(x, -16); g.lineTo(x, 16); g.stroke(); }   // tablas
      g.fillStyle = 'rgba(0,0,0,.15)'; for (let k = 0; k < 6; k++) g.fillRect(-12 + rnd() * 22, -12 + rnd() * 22, 3, 1);   // arañazos
      g.restore();
      g.strokeStyle = '#57534e'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.stroke();
      g.fillStyle = '#d6d3d1'; for (let k = 0; k < 10; k++) { const a = k * TAU / 10; g.beginPath(); g.arc(Math.cos(a) * 16, Math.sin(a) * 16, 0.9, 0, TAU); g.fill(); }
      const bg = g.createRadialGradient(-1.5, -1.5, 0.5, 0, 0, 5); bg.addColorStop(0, '#f5f5f4'); bg.addColorStop(1, '#57534e'); g.fillStyle = bg; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill(); g.strokeStyle = '#292524'; g.lineWidth = 1; g.stroke();
      g.restore();
      return true;
    }
    case 'desk': {   // mesa de oficina de madera: monitor con peana, teclado, ratón, lámpara, papeles y silla giratoria (mira hacia +y)
      shadow(36, 24, 5, 8, 0.4);
      // silla giratoria: base de 5 patas, asiento, respaldo y reposabrazos
      g.save(); g.translate(o, o + 30);
      g.strokeStyle = '#111827'; g.lineWidth = 2.5; for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + 0.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); g.stroke(); C(Math.cos(a) * 13, Math.sin(a) * 13, 1.8, '#0b0d10'); }
      g.beginPath(); if (g.roundRect) g.roundRect(-10, -9, 20, 17, 5); else g.rect(-10, -9, 20, 17); g.fillStyle = '#334155'; g.fill(); g.strokeStyle = '#0f172a'; g.lineWidth = 1.5; g.stroke();
      R(-12, -6, 3, 11, '#1e293b'); R(9, -6, 3, 11, '#1e293b');
      g.beginPath(); g.ellipse(0, 9, 11, 4, 0, 0, Math.PI); g.fillStyle = '#1e293b'; g.fill();
      g.restore();
      // tablero con vetas
      g.beginPath(); if (g.roundRect) g.roundRect(o - 32, o - 20, 64, 34, 3); else g.rect(o - 32, o - 20, 64, 34);
      const dg = g.createLinearGradient(0, o - 20, 0, o + 14); dg.addColorStop(0, '#c08457'); dg.addColorStop(1, '#8a5a32'); g.fillStyle = dg; g.fill(); g.strokeStyle = '#4a2f1a'; g.lineWidth = 2; g.stroke();
      g.strokeStyle = 'rgba(74,47,26,.25)'; g.lineWidth = 1; for (let k = 0; k < 5; k++) { const y = o - 16 + k * 7; g.beginPath(); g.moveTo(o - 30, y); g.bezierCurveTo(o - 10, y + 2, o + 10, y - 2, o + 30, y + 1); g.stroke(); }
      R(o - 32, o + 12, 64, 3, 'rgba(0,0,0,.3)');
      // monitor: peana, pantalla fina vista desde arriba
      R(o - 5, o - 14, 10, 6, '#1f2937'); R(o - 16, o - 19, 32, 5, '#0f172a'); R(o - 14, o - 18, 28, 2, ['#38bdf8', '#a3e635', '#f472b6', '#fde047'][v % 4]);
      // teclado con teclas y ratón
      R(o - 13, o - 5, 26, 8, '#1f2937'); g.fillStyle = '#4b5563'; for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) g.fillRect(o - 12 + c * 2.8, o - 4 + r * 2.4, 2, 1.6);
      E(o + 19, o - 1, 2.6, 3.6, 0, '#e5e7eb', '#6b7280', 0.8);
      if (v % 2) { C(o - 24, o - 9, 4, '#f8fafc', '#94a3b8', 1); C(o - 24, o - 9, 2.6, '#6b3a1e'); }      // taza de café
      else { g.save(); g.translate(o + 22, o - 13); g.rotate(0.2); R(-5, -6, 10, 13, '#f8fafc'); R(-3, -4, 6, 1, '#9ca3af'); R(-3, -1, 6, 1, '#9ca3af'); g.restore(); }   // papeles
      if (v === 2) { C(o - 25, o + 6, 4, '#facc15', '#a16207', 1); }   // lámpara
      return true;
    }
    case 'cabinet': {   // archivador metálico de 3 cajones
      shadow(18, 12, 5, 7, 0.4);
      const cg = g.createLinearGradient(o - 12, 0, o + 12, 0); cg.addColorStop(0, '#9ca3af'); cg.addColorStop(1, '#6b7280');
      g.fillStyle = cg; g.fillRect(o - 12, o - 15, 24, 30); g.strokeStyle = '#374151'; g.lineWidth = 2; g.strokeRect(o - 12, o - 15, 24, 30);
      for (let k = 0; k < 3; k++) { R(o - 10, o - 13 + k * 10, 20, 8, '#d1d5db'); R(o - 10, o - 6 + k * 10, 20, 1, 'rgba(0,0,0,.3)'); R(o - 4, o - 11 + k * 10, 8, 2.5, '#4b5563'); R(o - 2, o - 8.5 + k * 10, 4, 1.5, '#f8fafc'); }
      return true;
    }
    case 'tent': {   // tienda de lona con la cumbrera, costuras, cuerdas y estacas
      shadow(40, 26, 8, 10, 0.45);
      g.strokeStyle = '#a8a29e'; g.lineWidth = 1; for (const [x, y] of [[-40, -30], [40, -30], [-40, 30], [40, 30]]) { g.beginPath(); g.moveTo(o + x * 0.75, o + y * 0.75); g.lineTo(o + x, o + y); g.stroke(); R(o + x - 1.5, o + y - 1.5, 3, 3, '#57340f'); }
      const tg1 = g.createLinearGradient(0, o - 26, 0, o); tg1.addColorStop(0, '#8b7d6b'); tg1.addColorStop(1, '#b8a88f');
      const tg2 = g.createLinearGradient(0, o, 0, o + 26); tg2.addColorStop(0, '#7c6f5c'); tg2.addColorStop(1, '#5e5345');
      PL([[-30, -26], [30, -26], [32, 0], [-32, 0]], tg1, '#3f3a32', 1.5); PL([[-32, 0], [32, 0], [30, 26], [-30, 26]], tg2, '#3f3a32', 1.5);
      g.strokeStyle = 'rgba(63,58,50,.5)'; g.lineWidth = 1; for (let x = -20; x <= 20; x += 10) { g.beginPath(); g.moveTo(o + x, o - 25); g.lineTo(o + x, o + 25); g.stroke(); }
      R(o - 33, o - 1.5, 66, 3, '#3f2a14');
      PL([[24, -14], [33, 0], [24, 14]], '#2a2520');   // entrada abierta
      g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(o - 28, o - 22, 50, 2);   // nieve encima
      return true;
    }
    case 'barrel': {   // barril de duelas con aros de hierro
      shadow(14, 9, 3, 5, 0.4);
      const bg2 = g.createRadialGradient(o - 3, o - 3, 1, o, o, 12); bg2.addColorStop(0, '#b06a35'); bg2.addColorStop(1, '#6b3a1e');
      C(o, o, 11.5, bg2, '#3b1f0e', 1.5);
      g.strokeStyle = 'rgba(59,31,14,.6)'; g.lineWidth = 1; for (let k = 0; k < 10; k++) { const a = k * TAU / 10; g.beginPath(); g.moveTo(o + Math.cos(a) * 8, o + Math.sin(a) * 8); g.lineTo(o + Math.cos(a) * 11.5, o + Math.sin(a) * 11.5); g.stroke(); }
      C(o, o, 11.5, null, '#57534e', 2); C(o, o, 8, '#8a5a32', '#57534e', 1.5);
      for (let x = -6; x <= 6; x += 3) R(o + x, o - 7, 0.8, 14, 'rgba(59,31,14,.5)');
      C(o + 3, o - 2, 1.2, '#1c1917');
      return true;
    }
    case 'crate': {   // caja de madera con tablas, refuerzos y clavos
      shadow(17, 11, 4, 6, 0.4);
      g.fillStyle = '#b07a3e'; g.fillRect(o - 12, o - 12, 24, 24);
      g.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 4; k++) g.fillRect(o - 12, o - 12 + k * 6, 24, 1);
      g.fillStyle = '#7c4f23'; g.fillRect(o - 12, o - 12, 24, 3.5); g.fillRect(o - 12, o + 8.5, 24, 3.5); g.fillRect(o - 12, o - 12, 3.5, 24); g.fillRect(o + 8.5, o - 12, 3.5, 24);
      g.save(); g.translate(o, o); g.rotate(Math.PI / 4); g.fillRect(-15, -1.8, 30, 3.6); g.restore();
      g.fillStyle = '#d6d3d1'; for (const [x, y] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) { g.beginPath(); g.arc(o + x, o + y, 0.9, 0, TAU); g.fill(); }
      g.strokeStyle = '#3b2410'; g.lineWidth = 1.5; g.strokeRect(o - 12, o - 12, 24, 24);
      return true;
    }
    case 'runestone': {   // piedra rúnica vista desde arriba: la cara de arriba con las runas talladas
      shadow(22, 18, 5, 7, 0.45);
      g.beginPath(); g.moveTo(o - 14, o - 10); g.quadraticCurveTo(o - 4, o - 17, o + 10, o - 13); g.quadraticCurveTo(o + 17, o - 2, o + 12, o + 11); g.quadraticCurveTo(o, o + 17, o - 12, o + 12); g.quadraticCurveTo(o - 18, o, o - 14, o - 10); g.closePath();
      const rg = g.createRadialGradient(o - 4, o - 5, 2, o, o, 18); rg.addColorStop(0, '#b7b2ad'); rg.addColorStop(1, '#57534e'); g.fillStyle = rg; g.fill(); g.strokeStyle = '#292524'; g.lineWidth = 2; g.stroke();
      g.strokeStyle = 'rgba(185,28,28,.85)'; g.lineWidth = 1.5; g.beginPath(); g.arc(o, o, 8, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(28,25,23,.85)'; g.lineWidth = 1.3; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.beginPath(); g.moveTo(o + Math.cos(a) * 3, o + Math.sin(a) * 3); g.lineTo(o + Math.cos(a) * 7, o + Math.sin(a) * 7); g.stroke(); }
      E(o - 8, o + 7, 4, 2.5, 0.3, 'rgba(132,204,22,.45)'); E(o + 7, o - 8, 3, 2, 0, 'rgba(234,179,8,.4)');
      return true;
    }
    case 'banner': {   // estandarte: mástil con tela que cae en pliegues y escudo de armas
      shadow(12, 7, 6, 8, 0.4);
      C(o, o, 3.5, '#3f2a14'); R(o - 1.5, o - 22, 3, 22, '#5b3a1e'); C(o, o - 22, 2.5, '#facc15');
      const col = ['#991b1b', '#1e3a8a', '#14532d'][v % 3];
      g.beginPath(); g.moveTo(o + 1.5, o - 21); g.lineTo(o + 20, o - 21); g.lineTo(o + 20, o + 4); g.lineTo(o + 10.5, o - 1); g.lineTo(o + 1.5, o + 4); g.closePath();
      const fg = g.createLinearGradient(o, 0, o + 20, 0); fg.addColorStop(0, col); fg.addColorStop(0.5, '#00000000'); fg.addColorStop(1, col); g.fillStyle = col; g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(o + 7, o - 21, 3, 22); g.fillRect(o + 14, o - 21, 3, 22);
      g.beginPath(); g.moveTo(o + 7, o - 15); g.lineTo(o + 15, o - 15); g.lineTo(o + 15, o - 9); g.quadraticCurveTo(o + 11, o - 4, o + 7, o - 9); g.closePath(); g.fillStyle = '#facc15'; g.fill();
      return true;
    }
    case 'cooler': { shadow(12, 8, 3, 5); R(o - 9, o - 9, 18, 18, '#e5e7eb'); g.strokeStyle = '#9ca3af'; g.lineWidth = 1.5; g.strokeRect(o - 9, o - 9, 18, 18); C(o, o, 7, 'rgba(96,165,250,.85)', '#1d4ed8', 1.2); C(o - 2, o - 2, 2, 'rgba(255,255,255,.7)'); return true; }
    case 'plant': { shadow(14, 9, 3, 5); C(o, o, 9, '#9a3412', '#431407', 1.5); for (let k = 0; k < 7; k++) { const a = k * TAU / 7 + rnd() * 0.3; E(o + Math.cos(a) * 9, o + Math.sin(a) * 9, 9, 4, a, k % 2 ? '#15803d' : '#22c55e'); } C(o, o, 4, '#166534'); return true; }
    case 'mtable': {   // mesa de reuniones redonda con sillas
      shadow(48, 32, 6, 10);
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6; C(o + Math.cos(a) * 44, o + Math.sin(a) * 44, 9, '#1f2937', '#0b0d10', 1.2); }
      C(o, o, 32, '#78350f', '#451a03', 2.5); C(o, o, 28, '#92400e'); for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.4; R(o + Math.cos(a) * 18 - 5, o + Math.sin(a) * 18 - 4, 10, 8, '#f8fafc'); } C(o, o, 5, '#1f2937');
      return true;
    }
    case 'firepit': {   // hoguera con piedras y troncos
      shadow(24, 14, 3, 5, 0.3);
      for (let k = 0; k < 10; k++) { const a = k * TAU / 10; C(o + Math.cos(a) * 18, o + Math.sin(a) * 18, 5.5, ['#78716c', '#57534e', '#a8a29e'][k % 3], '#292524', 1); }
      for (let k = 0; k < 3; k++) { g.save(); g.translate(o, o); g.rotate(k * 1.05); R(-12, -3, 24, 6, '#57340f'); g.restore(); }
      const gr = g.createRadialGradient(o, o, 1, o, o, 13); gr.addColorStop(0, '#fef08a'); gr.addColorStop(0.5, 'rgba(249,115,22,.95)'); gr.addColorStop(1, 'rgba(239,68,68,0)'); C(o, o, 13, gr);
      return true;
    }
    case 'fence': {   // valla de hierro (horizontal; se gira con rot)
      g.strokeStyle = '#7c7397'; g.lineWidth = 3; g.beginPath(); g.moveTo(o - 44, o - 3); g.lineTo(o + 44, o - 3); g.moveTo(o - 44, o + 3); g.lineTo(o + 44, o + 3); g.stroke();
      for (let x = -42; x <= 42; x += 10) { C(o + x, o, 2.6, '#a59cc4', '#3f3a56', 1); } C(o - 44, o, 5, '#6b6585', '#0b0712', 1); C(o + 44, o, 5, '#6b6585', '#0b0712', 1);
      return true;
    }
    case 'obelisk': { shadow(30, 16, 10, 12); R(o - 16, o - 16, 32, 32, '#d6b37a'); g.strokeStyle = '#92400e'; g.lineWidth = 2; g.strokeRect(o - 16, o - 16, 32, 32); PL([[-16, -16], [16, -16], [0, 0]], '#e8c98f'); PL([[16, -16], [16, 16], [0, 0]], '#c9a35a'); PL([[-16, 16], [16, 16], [0, 0]], '#b08a46'); PL([[-16, -16], [-16, 16], [0, 0]], '#d6b37a'); C(o, o, 3, '#facc15'); return true; }
    case 'well': { shadow(30, 18, 5, 8); C(o, o, 24, '#78716c', '#44403c', 2.5); for (let k = 0; k < 12; k++) { const a = k * TAU / 12; g.strokeStyle = 'rgba(41,37,36,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(o + Math.cos(a) * 15, o + Math.sin(a) * 15); g.lineTo(o + Math.cos(a) * 24, o + Math.sin(a) * 24); g.stroke(); } C(o, o, 15, '#0c1a2a'); C(o - 3, o - 3, 4, 'rgba(96,165,250,.35)'); R(o - 28, o - 2, 56, 4, '#57340f'); return true; }
    case 'cart': { shadow(36, 20, 5, 8); R(o - 30, o - 16, 52, 32, '#92400e'); g.strokeStyle = '#451a03'; g.lineWidth = 2; g.strokeRect(o - 30, o - 16, 52, 32); for (let k = -24; k < 22; k += 9) R(o + k, o - 16, 2, 32, 'rgba(0,0,0,.25)'); R(o - 26, o - 22, 12, 6, '#1c1917'); R(o - 26, o + 16, 12, 6, '#1c1917'); R(o + 22, o - 2, 18, 4, '#57340f'); if (v % 2) { E(o - 6, o, 18, 12, 0, '#eab308'); } return true; }
    case 'hay': { shadow(18, 12, 4, 6); R(o - 14, o - 11, 28, 22, '#eab308'); g.strokeStyle = '#a16207'; g.lineWidth = 1; for (let k = -10; k < 12; k += 4) { g.beginPath(); g.moveTo(o - 14, o + k); g.lineTo(o + 14, o + k + 1); g.stroke(); } R(o - 4, o - 11, 2, 22, '#78350f'); R(o + 4, o - 11, 2, 22, '#78350f'); return true; }
    case 'longhouse': {   // casa larga vikinga (tejado de paja)
      shadow(104, 60, 14, 18, 0.5);
      g.beginPath(); g.moveTo(o - 100, o - 46); g.quadraticCurveTo(o, o - 60, o + 100, o - 46); g.lineTo(o + 100, o + 46); g.quadraticCurveTo(o, o + 60, o - 100, o + 46); g.closePath(); g.fillStyle = '#a16207'; g.fill(); g.strokeStyle = '#57340f'; g.lineWidth = 4; g.stroke();
      R(o - 100, o - 3, 200, 6, '#78350f'); g.strokeStyle = 'rgba(87,52,15,.45)'; g.lineWidth = 2; for (let x = -92; x < 100; x += 12) { g.beginPath(); g.moveTo(o + x, o - 44); g.lineTo(o + x + 4, o - 6); g.moveTo(o + x, o + 44); g.lineTo(o + x + 4, o + 6); g.stroke(); }
      for (const sx of [-1, 1]) { g.save(); g.translate(o + sx * 104, o); g.scale(sx, 1); PL([[0, -4], [16, -16], [12, 0], [16, 16], [0, 4]].map(p => [p[0] - o + o, p[1]]), '#78350f'); g.restore(); }
      C(o + 30, o - 30, 6, 'rgba(120,113,108,.6)');
      return true;
    }
    case 'saloon': {   // edificio del oeste con porche y cartel
      shadow(104, 70, 14, 18, 0.5);
      R(o - 96, o - 70, 192, 120, '#7c4a1e'); g.strokeStyle = '#3f2a14'; g.lineWidth = 4; g.strokeRect(o - 96, o - 70, 192, 120);
      for (let y = -64; y < 50; y += 12) R(o - 96, o + y, 192, 2, 'rgba(0,0,0,.25)');
      R(o - 96, o + 50, 192, 30, '#a16207'); for (let x = -90; x < 96; x += 14) R(o + x, o + 50, 2, 30, 'rgba(0,0,0,.3)');
      R(o - 60, o + 76, 4, 10, '#3f2a14'); R(o + 56, o + 76, 4, 10, '#3f2a14');
      R(o - 50, o - 20, 100, 26, '#451a03'); g.fillStyle = '#fde68a'; g.font = 'bold 18px serif'; g.textAlign = 'center'; g.fillText(['SALOON', 'HOTEL', 'BANCO', 'SHERIFF'][v % 4], o, o - 1);
      return true;
    }
    case 'crater': { const gr = g.createRadialGradient(o, o, 4, o, o, 56); gr.addColorStop(0, 'rgba(10,8,6,.85)'); gr.addColorStop(0.6, 'rgba(40,30,25,.6)'); gr.addColorStop(1, 'rgba(40,30,25,0)'); C(o, o, 56, gr); g.strokeStyle = 'rgba(120,53,15,.5)'; g.lineWidth = 2; for (let k = 0; k < 7; k++) { const a = rnd() * TAU; g.beginPath(); g.moveTo(o + Math.cos(a) * 20, o + Math.sin(a) * 20); g.lineTo(o + Math.cos(a) * 52, o + Math.sin(a) * 52); g.stroke(); } return true; }
    case 'igloo': { shadow(52, 34, 8, 10); C(o, o, 44, '#f1f5f9', '#94a3b8', 2.5); g.strokeStyle = 'rgba(148,163,184,.7)'; g.lineWidth = 1.5; for (const r of [16, 30]) C(o, o, r, null, 'rgba(148,163,184,.7)', 1.5); for (let k = 0; k < 10; k++) { const a = k * TAU / 10; g.beginPath(); g.moveTo(o + Math.cos(a) * 16, o + Math.sin(a) * 16); g.lineTo(o + Math.cos(a) * 44, o + Math.sin(a) * 44); g.stroke(); } R(o - 10, o + 38, 20, 18, '#e2e8f0'); R(o - 6, o + 44, 12, 12, '#1e293b'); return true; }
    case 'hut': { shadow(34, 22, 6, 8); C(o, o, 30, '#78350f', '#3f2a14', 2.5); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; g.strokeStyle = '#3f2a14'; g.lineWidth = 2; g.beginPath(); g.moveTo(o, o); g.lineTo(o + Math.cos(a) * 30, o + Math.sin(a) * 30); g.stroke(); } C(o, o, 12, '#a16207'); C(o, o, 5, '#1c1917'); return true; }
    case 'goo': { g.fillStyle = 'rgba(101,163,13,.4)'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = 26 + rnd() * 16; g.lineTo(o + Math.cos(a) * r, o + Math.sin(a) * r * 0.7); } g.closePath(); g.fill(); C(o - 8, o - 4, 5, 'rgba(190,242,100,.3)'); return true; }
    case 'stripe': { R(o - 76, o - 4, 152, 8, 'rgba(250,204,21,.55)'); for (let x = -76; x < 76; x += 24) R(o + x, o - 4, 10, 8, 'rgba(17,24,39,.5)'); return true; }
    case 'cobble': { for (let k = 0; k < 6; k++) { const x = o - 22 + (k % 3) * 22 + rnd() * 4, y = o - 10 + Math.floor(k / 3) * 20 + rnd() * 4; E(x, y, 10, 8, rnd(), ['#4b4560', '#3f3a52', '#57506e'][k % 3], 'rgba(0,0,0,.35)', 1); } return true; }
    case 'castle': {   // castillo de piedra con torres
      shadow(140, 90, 16, 20, 0.5);
      R(o - 110, o - 90, 220, 180, '#9ca3af'); g.strokeStyle = '#4b5563'; g.lineWidth = 4; g.strokeRect(o - 110, o - 90, 220, 180);
      for (let x = -110; x < 110; x += 20) { R(o + x, o - 96, 12, 8, '#9ca3af'); R(o + x, o + 88, 12, 8, '#9ca3af'); }
      for (let y = -86; y < 90; y += 14) R(o - 110, o + y, 220, 1.5, 'rgba(75,85,99,.4)');
      for (const [x, y] of [[-110, -90], [110, -90], [-110, 90], [110, 90]]) { C(o + x, o + y, 28, '#d1d5db', '#4b5563', 3); C(o + x, o + y, 14, '#b91c1c'); }
      R(o - 40, o - 40, 80, 80, '#d1d5db'); g.strokeRect(o - 40, o - 40, 80, 80); C(o, o, 22, '#b91c1c', '#7f1d1d', 2); R(o - 20, o + 82, 40, 14, '#3f2a14');
      return true;
    }
    case 'swordped': {   // espada clavada en un pedestal de piedra
      const gl = g.createRadialGradient(o, o, 4, o, o, 62); gl.addColorStop(0, 'rgba(191,219,254,.55)'); gl.addColorStop(1, 'rgba(191,219,254,0)'); g.fillStyle = gl; g.fillRect(0, 0, o * 2, o * 2);
      shadow(34, 20, 6, 8);
      g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.39; g.lineTo(o + Math.cos(a) * 30, o + Math.sin(a) * 30); } g.closePath(); g.fillStyle = '#78716c'; g.fill(); g.strokeStyle = '#44403c'; g.lineWidth = 2; g.stroke();
      C(o, o, 22, '#a8a29e', '#57534e', 1.5); g.strokeStyle = 'rgba(59,130,246,.6)'; g.lineWidth = 1.5; C(o, o, 16, null, 'rgba(96,165,250,.7)', 1.2);
      for (let k = 0; k < 3; k++) { const a = k * TAU / 3 - Math.PI / 2; PL([[Math.cos(a) * 12, Math.sin(a) * 12], [Math.cos(a + 0.5) * 18, Math.sin(a + 0.5) * 18], [Math.cos(a - 0.5) * 18, Math.sin(a - 0.5) * 18]], 'rgba(96,165,250,.5)'); }
      g.save(); g.translate(o, o); g.rotate(-0.7);
      g.fillStyle = '#e2e8f0'; g.beginPath(); g.moveTo(-3, 0); g.lineTo(3, 0); g.lineTo(2.5, 36); g.lineTo(0, 42); g.lineTo(-2.5, 36); g.closePath(); g.fill(); g.strokeStyle = '#94a3b8'; g.lineWidth = 1; g.stroke();
      g.fillStyle = '#6d28d9'; g.beginPath(); g.moveTo(-14, -2); g.quadraticCurveTo(-8, -9, 0, -3); g.quadraticCurveTo(8, -9, 14, -2); g.lineTo(0, 3); g.closePath(); g.fill();
      R(-2.5, -16, 5, 13, '#4338ca'); C(0, -18, 3.5, '#facc15'); C(0, -1, 2, '#facc15');
      g.restore();
      return true;
    }
    case 'ruin': {
      shadow(30, 18, 6, 8);
      for (let k = 0; k < 4; k++) { const x = o - 24 + rnd() * 48, y = o - 20 + rnd() * 40, w = 10 + rnd() * 16, h = 8 + rnd() * 10; g.save(); g.translate(x, y); g.rotate(rnd() - 0.5); R(-w / 2, -h / 2, w, h, k % 2 ? '#78716c' : '#a8a29e'); g.strokeStyle = '#44403c'; g.lineWidth = 1.2; g.strokeRect(-w / 2, -h / 2, w, h); g.restore(); }
      C(o, o, 15, '#a8a29e', '#44403c', 2); g.strokeStyle = 'rgba(68,64,60,.6)'; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; g.beginPath(); g.moveTo(o + Math.cos(a) * 7, o + Math.sin(a) * 7); g.lineTo(o + Math.cos(a) * 14, o + Math.sin(a) * 14); g.stroke(); }
      E(o - 6, o - 8, 9, 5, -0.4, 'rgba(101,163,13,.6)');
      return true;
    }
    case 'bigmush': {
      shadow(22, 13, 5, 7);
      const blue = v % 2, cap = blue ? '#3b82f6' : '#dc2626';
      if (blue) { const gl = g.createRadialGradient(o, o, 2, o, o, 30); gl.addColorStop(0, 'rgba(147,197,253,.5)'); gl.addColorStop(1, 'rgba(147,197,253,0)'); g.fillStyle = gl; C(o, o, 30, gl); }
      C(o, o, 16, cap, '#1f2937', 1.5); for (let k = 0; k < 5; k++) { const a = rnd() * TAU, r = rnd() * 10; C(o + Math.cos(a) * r, o + Math.sin(a) * r, 2.5 + rnd() * 2, '#f8fafc'); }
      return true;
    }
    case 'harvester': {   // cosechadora oxidada
      shadow(60, 40, 10, 12);
      g.save(); g.translate(o, o); g.rotate(v * 0.8);
      R(-52, -30, 104, 60, '#78350f'); R(-48, -26, 96, 52, '#92400e'); R(-52, -36, 104, 8, '#292524'); R(-52, 28, 104, 8, '#292524');
      for (let k = -48; k < 50; k += 10) { R(k, -36, 4, 8, '#57534e'); R(k, 28, 4, 8, '#57534e'); }
      R(-20, -16, 40, 32, '#a16207'); C(30, 0, 10, '#57534e', '#1c1917', 2); R(-44, -10, 14, 20, '#1c1917');
      g.fillStyle = 'rgba(214,179,122,.65)'; g.beginPath(); g.ellipse(-30, 20, 40, 18, 0.2, 0, TAU); g.fill();
      g.restore();
      return true;
    }
    case 'wormbones': {   // costillas gigantes
      shadow(80, 30, 8, 10, 0.3);
      g.save(); g.translate(o, o); g.rotate(v * 1.3);
      g.strokeStyle = '#e7e5e4'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-80, 0); g.lineTo(80, 0); g.stroke();
      for (let k = -70; k <= 70; k += 20) { g.lineWidth = 5; g.beginPath(); g.moveTo(k, 0); g.quadraticCurveTo(k + 8, -30, k - 4, -52); g.stroke(); g.beginPath(); g.moveTo(k, 0); g.quadraticCurveTo(k + 8, 30, k - 4, 52); g.stroke(); }
      g.restore();
      return true;
    }
    case 'spice': {
      g.fillStyle = 'rgba(234,88,12,.35)'; E(o, o, 26, 16, rnd(), 'rgba(234,88,12,.3)');
      for (let k = 0; k < 18; k++) { const a = rnd() * TAU, r = rnd() * 22; C(o + Math.cos(a) * r, o + Math.sin(a) * r * 0.7, 1 + rnd() * 1.6, k % 3 ? '#fb923c' : '#fde68a'); }
      return true;
    }
    case 'tower': {   // atalaya de madera
      shadow(56, 40, 12, 14);
      for (const [x, y] of [[-40, -40], [40, -40], [-40, 40], [40, 40]]) C(o + x, o + y, 6, '#3f2a14');
      R(o - 44, o - 44, 88, 88, '#78350f'); for (let k = -40; k < 44; k += 11) R(o - 44, o + k, 88, 2, 'rgba(0,0,0,.3)');
      g.strokeStyle = '#3f2a14'; g.lineWidth = 3; g.strokeRect(o - 44, o - 44, 88, 88);
      R(o - 14, o - 14, 28, 28, '#1c1917'); C(o, o, 6, '#f97316');
      return true;
    }
    case 'pumpkin': {
      shadow(18, 10, 4, 6);
      const gl = g.createRadialGradient(o, o, 4, o, o, 30); gl.addColorStop(0, 'rgba(251,146,60,.45)'); gl.addColorStop(1, 'rgba(251,146,60,0)'); C(o, o, 30, gl);
      for (const dx of [-8, 8, 0]) E(o + dx, o, 10, 13, 0, dx ? '#ea580c' : '#f97316', '#7c2d12', 1.2);
      R(o - 2, o - 15, 4, 5, '#365314');
      if (v % 2 === 0) { PL([[-7, -4], [-3, -4], [-5, -8]], '#fde047'); PL([[3, -4], [7, -4], [5, -8]], '#fde047'); PL([[-7, 3], [7, 3], [4, 7], [0, 5], [-4, 7]], '#fde047'); }
      return true;
    }
    case 'crookhouse': {   // casa torcida
      shadow(70, 56, 14, 16, 0.55);
      g.save(); g.translate(o, o); g.rotate(-0.15 + v * 0.1);
      g.beginPath(); g.moveTo(-58, -48); g.lineTo(52, -58); g.lineTo(60, 50); g.lineTo(-54, 56); g.closePath(); g.fillStyle = '#2e1065'; g.fill(); g.strokeStyle = '#0f0a1a'; g.lineWidth = 4; g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; for (let k = -44; k < 50; k += 12) { g.beginPath(); g.moveTo(-56, k); g.lineTo(58, k - 6); g.stroke(); }
      g.beginPath(); g.moveTo(-56, 0); g.quadraticCurveTo(0, -10, 58, -4); g.strokeStyle = '#4c1d95'; g.lineWidth = 5; g.stroke();
      g.save(); g.translate(30, -36); g.rotate(0.4); R(-8, -16, 16, 24, '#3f3f46'); g.restore();
      for (const [x, y] of [[-30, 20], [10, 28], [-12, -28]]) { R(x, y, 12, 12, '#fde047'); R(x + 5, y, 2, 12, '#1c1917'); R(x, y + 5, 12, 2, '#1c1917'); }
      g.restore();
      return true;
    }
    case 'spiralhill': {   // la colina en espiral
      shadow(170, 110, 10, 20, 0.5);
      E(o, o + 20, 150, 110, 0, '#1f2937', '#0b0f17', 3);
      E(o, o + 30, 130, 90, 0, '#273449');
      g.strokeStyle = '#111827'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(o - 150, o + 60); g.quadraticCurveTo(o - 40, o + 40, o + 10, o - 30);
      for (let i = 0; i <= 60; i++) { const a = -Math.PI / 2 + i * 0.13, r = 70 - i * 1.05; g.lineTo(o + 30 + Math.cos(a) * r, o - 110 + 70 + Math.sin(a) * r); }
      g.stroke();
      g.strokeStyle = '#475569'; g.lineWidth = 3; g.stroke();
      C(o + 70, o - 40, 8, '#f8fafc'); C(o + 50, o - 80, 30, 'rgba(248,250,252,.12)');
      return true;
    }
    case 'scarecrow': {   // espantapájaros desde arriba: cruz de palos con paja y el sombrero de bruja visto desde encima
      shadow(22, 12, 4, 6);
      R(o - 22, o - 2, 44, 4, '#78350f'); R(o - 2, o - 14, 4, 28, '#78350f');
      for (const sx of [-22, 22]) for (let k = 0; k < 4; k++) R(o + sx - 2 + rnd() * 4, o - 4 + k * 2.5, 4, 1.5, '#fde047');
      C(o, o, 13, '#1c1917', '#000', 1.2); C(o, o, 7, '#292524'); C(o, o, 2.5, '#44403c'); g.strokeStyle = '#f97316'; g.lineWidth = 1.5; g.beginPath(); g.arc(o, o, 9, 0, TAU); g.stroke();   // ala, copa y cinta
      return true;
    }
    case 'pipe': {   // tubería verde
      shadow(36, 24, 8, 10);
      C(o, o, 30, '#16a34a', '#14532d', 3); C(o, o, 25, '#22c55e'); C(o, o, 17, '#052e16'); C(o, o, 17, null, '#15803d', 2);
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(o, o, 27, -2.6, -1.6); g.lineTo(o, o); g.closePath(); g.fill();
      return true;
    }
    case 'qblock': {
      shadow(22, 14, 5, 7);
      const used = v === 9;
      R(o - 18, o - 18, 36, 36, used ? '#92400e' : '#f59e0b'); g.strokeStyle = used ? '#451a03' : '#78350f'; g.lineWidth = 2.5; g.strokeRect(o - 18, o - 18, 36, 36);
      for (const [x, y] of [[-14, -14], [12, -14], [-14, 12], [12, 12]]) R(o + x, o + y, 3, 3, used ? '#451a03' : '#78350f');
      if (!used) { g.fillStyle = '#fff7ed'; g.font = 'bold 24px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', o, o + 1); g.strokeStyle = '#78350f'; g.lineWidth = 1; g.strokeText('?', o, o + 1); }
      return true;
    }
    case 'brick': {
      shadow(22, 14, 5, 7);
      R(o - 18, o - 18, 36, 36, '#b45309'); g.strokeStyle = '#451a03'; g.lineWidth = 1.5;
      for (let r = 0; r < 4; r++) { g.beginPath(); g.moveTo(o - 18, o - 18 + r * 9); g.lineTo(o + 18, o - 18 + r * 9); g.stroke(); for (let c = (r % 2) * 9; c < 36; c += 18) { g.beginPath(); g.moveTo(o - 18 + c, o - 18 + r * 9); g.lineTo(o - 18 + c, o - 9 + r * 9); g.stroke(); } }
      g.strokeRect(o - 18, o - 18, 36, 36);
      return true;
    }
    case 'hill': {
      E(o, o + 10, 86, 60, 0, '#15803d', '#14532d', 3); E(o - 10, o, 70, 44, 0, '#22c55e');
      for (let k = 0; k < 4; k++) E(o - 40 + k * 25, o - 4 + (k % 2) * 16, 6, 10, 0, '#15803d');
      return true;
    }
    case 'mushhouse': {
      shadow(50, 34, 10, 12);
      C(o, o, 48, '#dc2626', '#7f1d1d', 3); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.3, r = k ? 28 : 0; C(o + Math.cos(a) * r, o + Math.sin(a) * r, k ? 9 : 12, '#fef2f2'); }
      return true;
    }
    case 'flagpole': {
      shadow(30, 18, 6, 8);
      R(o - 16, o - 16, 32, 32, '#78716c'); g.strokeStyle = '#44403c'; g.lineWidth = 2; g.strokeRect(o - 16, o - 16, 32, 32);
      C(o, o, 6, '#d1d5db', '#6b7280', 2);
      PL([[4, -2], [60, -24], [60, 20]], '#16a34a', '#14532d', 2); C(o + 40, o - 2, 8, '#f8fafc');
      return true;
    }
    case 'column': {   // columna de mármol vista desde arriba (capitel)
      shadow(26, 22, 6, 10); R(o - 22, o - 22, 44, 44, '#d6d3d1'); g.strokeStyle = '#a8a29e'; g.lineWidth = 2; g.strokeRect(o - 22, o - 22, 44, 44);
      C(o, o, 17, '#f5f5f4', '#a8a29e', 2); for (let k = 0; k < 12; k++) { const a = k * TAU / 12; g.beginPath(); g.moveTo(o + Math.cos(a) * 9, o + Math.sin(a) * 9); g.lineTo(o + Math.cos(a) * 16, o + Math.sin(a) * 16); g.stroke(); } C(o - 4, o - 4, 6, 'rgba(255,255,255,.6)');
      return true;
    }
    case 'slamp': {   // farola: base y la luz encendida
      C(o, o, 18, 'rgba(253,224,71,.18)'); C(o, o, 6, '#374151', '#111827', 1.5); C(o, o, 3, '#fde68a');
      return true;
    }
    case 'scar': {   // coche aparcado visto desde arriba
      shadow(30, 18, 6, 8); const col = ['#ef4444', '#f8fafc', '#1d4ed8', '#facc15'][v % 4];
      g.beginPath(); if (g.roundRect) g.roundRect(o - 46, o - 22, 92, 44, 12); else g.rect(o - 46, o - 22, 92, 44); g.fillStyle = col; g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.stroke();
      R(o - 18, o - 17, 40, 34, 'rgba(15,23,42,.85)'); R(o - 12, o - 15, 28, 30, col); R(o + 36, o - 18, 6, 9, '#fef9c3'); R(o + 36, o + 9, 6, 9, '#fef9c3'); R(o - 45, o - 18, 4, 9, '#b91c1c'); R(o - 45, o + 9, 4, 9, '#b91c1c');
      return true;
    }
    case 'candytree': {   // árbol de algodón de azúcar rosa con tronco a rayas
      shadow(34, 30, 10, 14); R(o - 4, o - 4, 8, 26, '#f8fafc'); for (let k = 0; k < 4; k++) R(o - 4, o - 2 + k * 6, 8, 3, '#ef4444');
      for (const [dx, dy, r] of [[-16, 6, 22], [16, 8, 20], [0, -14, 26]]) C(o + dx, o + dy - 10, r, ['#f9a8d4', '#fbcfe8', '#a5f3fc', '#fde68a'][v % 4], '#be185d', 2); C(o - 8, o - 28, 8, 'rgba(255,255,255,.5)');
      return true;
    }
    case 'ajisa': {   // árbol de Namek: tronco fino y copa redonda azulada
      shadow(34, 30, 10, 14); C(o, o, 6, '#5b4636'); C(o, o, 40, '#3b82f6', '#1e3a8a', 2); C(o - 10, o - 10, 22, '#60a5fa'); C(o - 16, o - 16, 8, 'rgba(255,255,255,.35)');
      return true;
    }
    case 'nhouse': {   // casa namekiana: cúpula blanca con ventanas redondas
      shadow(52, 44, 8, 12); C(o, o, 48, '#e2e8f0', '#94a3b8', 3); C(o - 12, o - 12, 26, '#f8fafc'); for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + 0.3; C(o + Math.cos(a) * 34, o + Math.sin(a) * 34, 6, '#0f172a', '#64748b', 1.5); } C(o, o, 10, '#cbd5e1', '#94a3b8', 1.5);
      return true;
    }
    case 'metro': {   // entrada al metro: escaleras que bajan
      shadow(54, 34, 6, 10); R(o - 52, o - 34, 104, 68, '#475569'); g.strokeStyle = '#1e293b'; g.lineWidth = 3; g.strokeRect(o - 52, o - 34, 104, 68);
      for (let k = 0; k < 6; k++) R(o - 44, o - 26 + k * 10, 88, 6, k % 2 ? '#334155' : '#1f2937'); R(o - 52, o - 44, 104, 12, '#16a34a'); g.fillStyle = '#fff'; g.font = 'bold 10px sans-serif'; g.textAlign = 'center'; g.fillText('METRO', o, o - 35);
      return true;
    }
    case 'tseat': {   // asiento del tren visto desde arriba: asiento azul con respaldo y reposacabezas blanco
      shadow(22, 22, 3, 5); R(o - 20, o - 18, 40, 36, '#1d4ed8'); g.strokeStyle = '#1e3a8a'; g.lineWidth = 2; g.strokeRect(o - 20, o - 18, 40, 36);
      R(o - 20, o - 18, 40, 10, '#1e40af'); R(o - 10, o - 18, 20, 6, '#e2e8f0'); R(o - 22, o - 12, 4, 26, '#334155'); R(o + 18, o - 12, 4, 26, '#334155');   // respaldo, reposacabezas y brazos
      R(o - 16, o - 4, 32, 2, 'rgba(255,255,255,.15)');
      return true;
    }
    case 'counter': { shadow(24, 32, 4, 6); R(o - 18, o - 30, 36, 60, '#78350f'); R(o - 18, o - 30, 36, 6, '#a16207'); g.strokeStyle = '#3f2a14'; g.lineWidth = 2; g.strokeRect(o - 18, o - 30, 36, 60); C(o, o - 12, 5, '#e5e7eb', '#9ca3af', 1); C(o + 2, o + 12, 4, '#fde68a', '#a16207', 1); return true; }   // barra de la cafetería
    case 'ctable': { shadow(30, 30, 4, 6); for (const sx of [-1, 1]) C(o + sx * 30, o, 10, '#1d4ed8', '#1e3a8a', 1.5); C(o, o, 20, '#e7e5e4', '#78716c', 2); C(o - 5, o - 4, 5, '#fef3c7', '#a16207', 1); C(o + 7, o + 5, 3, '#7c2d12'); return true; }   // mesa con dos taburetes
    case 'luggage': { const col = ['#7c2d12', '#1e3a8a', '#365314', '#581c87'][v % 4]; shadow(22, 20, 4, 6); R(o - 20, o - 16, 40, 32, col); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.strokeRect(o - 20, o - 16, 40, 32); R(o - 6, o - 20, 12, 5, '#111827'); R(o - 20, o - 2, 40, 3, 'rgba(255,255,255,.2)'); R(o + 8, o - 14, 8, 6, '#facc15'); return true; }   // maleta
    case 'cabdesk': {   // cuadro de mandos del maquinista
      shadow(62, 26, 4, 8); g.fillStyle = '#334155'; g.beginPath(); g.moveTo(o - 66, o + 20); g.lineTo(o - 56, o - 20); g.lineTo(o + 56, o - 20); g.lineTo(o + 66, o + 20); g.closePath(); g.fill(); g.strokeStyle = '#0f172a'; g.lineWidth = 2; g.stroke();
      R(o - 40, o - 14, 30, 18, '#0f172a'); R(o + 10, o - 14, 30, 18, '#0f172a'); g.fillStyle = 'rgba(56,189,248,.8)'; R(o - 37, o - 11, 24, 3, '#38bdf8'); R(o + 13, o - 6, 18, 3, '#4ade80');
      for (let k = 0; k < 6; k++) C(o - 25 + k * 10, o + 12, 2.5, ['#ef4444', '#facc15', '#22c55e'][k % 3]); R(o - 3, o - 2, 6, 16, '#94a3b8');
      return true;
    }
    case 'acunit': {   // aparato de aire acondicionado del techo
      shadow(36, 24, 6, 10); R(o - 34, o - 22, 68, 44, '#94a3b8'); g.strokeStyle = '#475569'; g.lineWidth = 2; g.strokeRect(o - 34, o - 22, 68, 44);
      for (const sx of [-16, 16]) { C(o + sx, o, 14, '#334155', '#1e293b', 1.5); g.strokeStyle = '#64748b'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; g.beginPath(); g.moveTo(o + sx, o); g.lineTo(o + sx + Math.cos(a) * 12, o + Math.sin(a) * 12); g.stroke(); } C(o + sx, o, 3, '#94a3b8'); }
      return true;
    }
    case 'container': {   // contenedor de carga (desde arriba: el techo ondulado)
      const col = ['#b91c1c', '#1d4ed8', '#15803d', '#c2410c'][v % 4];
      shadow(64, 40, 8, 12); R(o - 60, o - 36, 120, 72, col); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.strokeRect(o - 60, o - 36, 120, 72);
      g.fillStyle = 'rgba(0,0,0,.18)'; for (let k = -56; k < 60; k += 8) g.fillRect(o + k, o - 34, 3, 68);
      for (const [cx3, cy3] of [[-58, -34], [54, -34], [-58, 30], [54, 30]]) R(o + cx3, o + cy3, 4, 4, '#111827');
      return true;
    }
    case 'chimney': { shadow(16, 16, 4, 6); C(o, o, 14, '#44403c', '#1c1917', 2); C(o, o, 9, '#1c1917'); return true; }   // chimenea de la cocina
    case 'hatch': { R(o - 18, o - 18, 36, 36, '#cbd5e1'); g.strokeStyle = '#64748b'; g.lineWidth = 2; g.strokeRect(o - 18, o - 18, 36, 36); g.beginPath(); g.moveTo(o - 18, o - 18); g.lineTo(o + 18, o + 18); g.moveTo(o + 18, o - 18); g.lineTo(o - 18, o + 18); g.stroke(); C(o + 10, o, 3, '#475569'); return true; }   // trampilla del techo
    case 'pantograph': {   // pantógrafo: brazos en rombo que tocan el cable
      shadow(30, 50, 4, 6); R(o - 30, o - 8, 60, 16, '#475569');
      g.strokeStyle = '#1f2937'; g.lineWidth = 3; g.beginPath(); g.moveTo(o - 24, o); g.lineTo(o, o - 46); g.lineTo(o + 24, o); g.lineTo(o, o + 46); g.closePath(); g.stroke();
      R(o - 34, o - 50, 68, 6, '#111827');
      return true;
    }
    case 'mast': {   // mástil con la vela recogida y cuerdas
      shadow(30, 30, 8, 10);
      g.strokeStyle = 'rgba(214,211,209,.6)'; g.lineWidth = 1.2; for (let k = 0; k < 6; k++) { const a = k * TAU / 6; g.beginPath(); g.moveTo(o, o); g.lineTo(o + Math.cos(a) * 58, o + Math.sin(a) * 58); g.stroke(); }
      R(o - 50, o - 6, 100, 12, '#5b3a1a'); E(o, o, 46, 9, 0, '#e7e5e4', '#a8a29e', 1.5);   // verga con la vela recogida
      C(o, o, 18, '#7c4a2d', '#3f2a14', 3); C(o, o, 10, '#8b5a2b'); C(o - 3, o - 3, 4, 'rgba(255,255,255,.15)');
      return true;
    }
    case 'cannon': {   // cañón mirando al mar
      shadow(22, 14, 4, 6);
      R(o - 18, o - 12, 26, 24, '#5b3a1a'); C(o - 14, o - 12, 5, '#3f2a14'); C(o - 14, o + 12, 5, '#3f2a14');
      g.fillStyle = '#1f2937'; g.beginPath(); g.moveTo(o - 16, o - 8); g.lineTo(o + 26, o - 6); g.lineTo(o + 26, o + 6); g.lineTo(o - 16, o + 8); g.closePath(); g.fill(); C(o + 26, o, 6, '#111827', '#374151', 1.5); C(o + 26, o, 3, '#000');
      return true;
    }
    case 'helm': {   // timón
      shadow(18, 18, 4, 6); g.strokeStyle = '#5b3a1a'; g.lineWidth = 3; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; g.beginPath(); g.moveTo(o, o); g.lineTo(o + Math.cos(a) * 20, o + Math.sin(a) * 20); g.stroke(); C(o + Math.cos(a) * 21, o + Math.sin(a) * 21, 2.5, '#7c4a2d'); }
      C(o, o, 14, null, '#7c4a2d', 4); C(o, o, 5, '#a16207', '#3f2a14', 1.5);
      return true;
    }
    case 'ropecoil': { shadow(14, 14, 3, 4); for (let r2 = 12; r2 > 2; r2 -= 3) C(o, o, r2, null, '#d6b98c', 2.5); C(o, o, 2, '#a68a64'); return true; }
    case 'coal': {   // montón de carbón en un vagón abierto
      shadow(36, 26, 6, 8); R(o - 36, o - 26, 72, 52, '#3f3f46'); g.strokeStyle = '#18181b'; g.lineWidth = 3; g.strokeRect(o - 36, o - 26, 72, 52);
      for (let k = 0; k < 40; k++) C(o - 30 + rnd() * 60, o - 20 + rnd() * 40, 3 + rnd() * 4, k % 3 ? '#18181b' : '#27272a');
      return true;
    }
    case 'bookshelf': {   // estantería vista desde arriba y un poco de frente: tabla de arriba y, delante, los lomos de los libros
      shadow(32, 12, 4, 14);
      R(o - 31, o - 16, 62, 10, '#7c4a2d'); g.strokeStyle = '#3f2a14'; g.lineWidth = 1.5; g.strokeRect(o - 31, o - 16, 62, 10); R(o - 31, o - 16, 62, 2, 'rgba(255,255,255,.15)');   // tabla de arriba
      R(o - 31, o - 6, 62, 24, '#3f2a14');   // frente
      const bc = ['#7f1d1d', '#1e3a8a', '#14532d', '#a16207', '#581c87', '#0f766e'];
      for (const yy of [o - 4, o + 7]) { for (let x = o - 29; x < o + 28;) { const w = 3 + rnd() * 3, h = 8 + rnd() * 2.5; R(x, yy + 10 - h, w, h, bc[Math.floor(rnd() * bc.length)]); R(x, yy + 10 - h + 2, w, 1, 'rgba(250,204,21,.6)'); x += w + 0.5; } R(o - 31, yy + 10, 62, 1.5, '#5b3a1a'); }
      g.strokeRect(o - 31, o - 6, 62, 24);
      return true;
    }
    case 'ltable': {   // tramo de mesa larga del comedor con platos y velas
      shadow(56, 18, 4, 8); R(o - 56, o - 16, 112, 32, '#6b4423'); g.strokeStyle = '#3f2a14'; g.lineWidth = 2; g.strokeRect(o - 56, o - 16, 112, 32);
      R(o - 56, o - 3, 112, 6, '#8b5a2b');
      for (let k = 0; k < 4; k++) { C(o - 42 + k * 28, o - 9, 5, '#e7e5e4', '#a8a29e', 1); C(o - 42 + k * 28, o + 9, 5, '#e7e5e4', '#a8a29e', 1); }
      C(o - 14, o, 2.5, '#fef9c3'); C(o + 14, o, 2.5, '#fef9c3');
      return true;
    }
    case 'painting': {   // cuadro encantado con marco dorado (sus ojos siguen a la gente)
      R(o - 18, o - 14, 36, 28, '#a16207'); g.strokeStyle = '#713f12'; g.lineWidth = 2; g.strokeRect(o - 18, o - 14, 36, 28);
      R(o - 14, o - 10, 28, 20, ['#1e3a5f', '#3f2a14', '#14532d', '#4c1d95'][v % 4]);
      C(o, o - 1, 6, '#e7c3a0'); R(o - 7, o + 5, 14, 5, ['#7f1d1d', '#1e3a8a', '#365314', '#a16207'][v % 4]); C(o - 2, o - 2, 1, '#111'); C(o + 2, o - 2, 1, '#111');
      return true;
    }
    case 'hbanner': {   // estandarte de una casa colgando
      const col = ['#991b1b', '#166534', '#1e40af', '#a16207'][v % 4], em = ['#fbbf24', '#d1d5db', '#cd7f32', '#111827'][v % 4];
      shadow(14, 6, 3, 4); R(o - 14, o - 4, 28, 6, '#78350f'); g.fillStyle = col; g.beginPath(); g.moveTo(o - 12, o); g.lineTo(o + 12, o); g.lineTo(o + 12, o + 26); g.lineTo(o, o + 20); g.lineTo(o - 12, o + 26); g.closePath(); g.fill();
      C(o, o + 10, 5, em);
      return true;
    }
    case 'console': {
      shadow(22, 14, 5, 7);
      R(o - 18, o - 13, 36, 26, '#374151'); g.strokeStyle = '#111827'; g.lineWidth = 2; g.strokeRect(o - 18, o - 13, 36, 26);
      R(o - 14, o - 9, 18, 12, '#0f172a'); g.fillStyle = 'rgba(74,222,128,.7)'; for (let k = 0; k < 3; k++) R(o - 12, o - 7 + k * 4, 6 + rnd() * 8, 1.5, 'rgba(74,222,128,.8)');
      for (let k = 0; k < 6; k++) C(o + 8 + (k % 2) * 6, o - 6 + Math.floor(k / 2) * 6, 1.8, ['#ef4444', '#facc15', '#22c55e'][k % 3]);
      return true;
    }
    case 'egg': {   // huevo alienígena
      shadow(16, 10, 4, 6);
      E(o, o, 13, 15, 0, '#57534e', '#292524', 1.5); E(o - 3, o - 4, 6, 7, 0, 'rgba(255,255,255,.08)');
      g.strokeStyle = '#1c1917'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.4; g.beginPath(); g.moveTo(o, o); g.lineTo(o + Math.cos(a) * 8, o + Math.sin(a) * 9); g.stroke(); }
      C(o, o, 3, '#3f6212');
      g.strokeStyle = 'rgba(132,204,22,.25)'; g.lineWidth = 1; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(o - 13 + rnd() * 4, o + 6); g.quadraticCurveTo(o - 22, o + 14, o - 26 + rnd() * 6, o + 22); g.stroke(); }
      return true;
    }
    case 'cryo': {   // cápsula de sueño
      shadow(34, 20, 6, 8);
      g.save(); g.translate(o, o); g.rotate(v * 0.8);
      E(0, 0, 34, 16, 0, '#e5e7eb', '#6b7280', 2); E(0, 0, 26, 10, 0, 'rgba(147,197,253,.55)', '#93c5fd', 1);
      for (let k = -20; k <= 20; k += 10) R(k, -16, 2, 4, '#9ca3af');
      g.restore();
      return true;
    }
    case 'shipcrate': {
      shadow(24, 15, 6, 8);
      g.save(); g.translate(o, o); g.rotate(v * 0.2);
      R(-20, -20, 40, 40, '#57534e'); R(-18, -18, 36, 36, '#78716c'); g.strokeStyle = '#292524'; g.lineWidth = 2; g.strokeRect(-20, -20, 40, 40);
      g.fillStyle = '#facc15'; for (let k = -18; k < 18; k += 8) { g.beginPath(); g.moveTo(k, -18); g.lineTo(k + 4, -18); g.lineTo(k + 8, -12); g.lineTo(k + 4, -12); g.closePath(); g.fill(); }
      R(-10, -2, 20, 10, '#1f2937'); g.fillStyle = '#e5e7eb'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillText('N-' + (180 + v * 7), 0, 5);
      g.restore();
      return true;
    }
    case 'pipes': {
      g.strokeStyle = '#4b5563'; g.lineWidth = 7; g.lineCap = 'round';
      const y0 = o - 12 + rnd() * 8; for (let k = 0; k < 3; k++) { g.strokeStyle = ['#4b5563', '#6b7280', '#374151'][k]; g.beginPath(); g.moveTo(o - 44, y0 + k * 9); g.lineTo(o + 44, y0 + k * 9); g.stroke(); }
      for (const x of [-30, 10]) R(o + x, y0 - 6, 6, 30, '#1f2937');
      return true;
    }
    case 'vent': {
      R(o - 18, o - 18, 36, 36, '#1f2937'); for (let k = -14; k < 16; k += 5) R(o - 15, o + k, 30, 2.5, '#4b5563');
      g.strokeStyle = '#111827'; g.lineWidth = 2; g.strokeRect(o - 18, o - 18, 36, 36);
      return true;
    }
    case 'fighter': {   // caza de alas en X visto desde arriba (el morro hacia arriba)
      shadow(48, 50, 8, 10);
      for (const sx of [-1, 1]) for (const dy of [-3, 3]) {   // las dos alas de cada lado, una un poco por encima de la otra
        g.fillStyle = dy < 0 ? '#d1d5db' : '#9ca3af'; g.beginPath(); g.moveTo(o + sx * 6, o + 6 + dy); g.lineTo(o + sx * 50, o + 12 + dy); g.lineTo(o + sx * 50, o + 22 + dy); g.lineTo(o + sx * 6, o + 22 + dy); g.closePath(); g.fill(); g.strokeStyle = '#4b5563'; g.lineWidth = 1; g.stroke();
        R(o + sx * 50 - 1.5, o - 18 + dy, 3, 34, '#6b7280'); C(o + sx * 50, o - 18 + dy, 1.8, '#ef4444');   // cañón láser en la punta del ala
        R(o + sx * 22 - (sx > 0 ? 0 : 10), o + 14 + dy, 10, 3, '#b91c1c');   // franja roja
      }
      for (const sx of [-1, 1]) for (const dy of [-1, 1]) C(o + sx * 9, o + 26 + dy * 4, 4, '#374151', '#111827', 1);   // motores
      g.fillStyle = '#e5e7eb'; g.beginPath(); g.moveTo(o, o - 46); g.lineTo(o + 6, o - 10); g.lineTo(o + 8, o + 30); g.lineTo(o - 8, o + 30); g.lineTo(o - 6, o - 10); g.closePath(); g.fill(); g.strokeStyle = '#6b7280'; g.lineWidth = 1.5; g.stroke();   // fuselaje
      R(o - 1, o - 40, 2, 20, '#b91c1c'); E(o, o + 2, 4, 9, 0, '#1e293b', '#475569', 1); E(o - 1, o, 1.5, 4, 0, 'rgba(255,255,255,.4)');   // cabina
      C(o, o + 16, 3.5, '#3b82f6', '#1e3a8a', 1);   // el droide
      return true;
    }
    case 'turret': {
      shadow(36, 22, 6, 8);
      C(o, o, 28, '#4b5563', '#1f2937', 3); C(o, o, 18, '#6b7280');
      g.save(); g.translate(o, o); g.rotate(v * 1.4); R(8, -9, 34, 6, '#374151'); R(8, 3, 34, 6, '#374151'); R(-10, -12, 20, 24, '#9ca3af'); g.restore();
      return true;
    }
    case 'cubetree': {   // tronco cuadrado
      shadow(56, 36, 14, 18, 0.4);
      R(o - 12, o - 12, 24, 24, '#6b4423'); R(o - 12, o - 12, 8, 24, '#5a381c'); g.strokeStyle = '#3f2a14'; g.lineWidth = 2; g.strokeRect(o - 12, o - 12, 24, 24);
      return true;
    }
    case 'cubecanopy': {
      const greens = ['#3f7a2a', '#4a8a32', '#356a22', '#55963a'];
      for (let x = -48; x < 48; x += 12) for (let y = -48; y < 48; y += 12) { if (Math.abs(x + 6) + Math.abs(y + 6) > 78) continue; R(o + x, o + y, 12, 12, greens[Math.floor(rnd() * 4)]); }
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.strokeRect(o - 48, o - 48, 96, 96);
      return true;
    }
    case 'cubestone': {
      shadow(44, 28, 10, 12);
      for (const [x, y] of [[-32, -32], [0, -32], [-32, 0], [0, 0]]) { if (v % 4 === 3 && x === 0 && y === -32) continue; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) R(o + x + i * 8, o + y + j * 8, 8, 8, ['#808080', '#737373', '#8c8c8c', '#6b6b6b'][Math.floor(rnd() * 4)]); g.strokeStyle = '#404040'; g.lineWidth = 1.5; g.strokeRect(o + x, o + y, 32, 32);
        if (rnd() < 0.3) { R(o + x + 8, o + y + 12, 6, 5, v % 2 ? '#1c1917' : '#67e8f9'); R(o + x + 18, o + y + 20, 5, 5, v % 2 ? '#1c1917' : '#67e8f9'); } }
      return true;
    }
    case 'water': case 'lavapool': {
      const lava = kind === 'lavapool', cols = lava ? ['#f97316', '#ea580c', '#fbbf24'] : ['#2563eb', '#1d4ed8', '#3b82f6'];
      const N = lava ? 4 : 7;
      for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) { if (i * i + j * j > N * N - rnd() * 6) continue; R(o + i * 10, o + j * 10, 10, 10, cols[Math.floor(rnd() * 3)]); }
      return true;
    }
    case 'cubeflower': {
      for (let k = 0; k < 5; k++) { const x = o - 20 + rnd() * 40, y = o - 16 + rnd() * 32; R(x, y + 4, 2, 6, '#166534'); R(x - 2, y, 6, 6, rnd() < 0.5 ? '#ef4444' : '#facc15'); }
      return true;
    }
  }
  return false;
}
const PROP_SPR = {};
function propSprite(kind, v) {
  const key = curBiome + kind + v;
  if (PROP_SPR[key]) return PROP_SPR[key];
  const S = BIG_S[kind] || (kind === 'canopy' || kind === 'tree' || kind === 'pine' || kind === 'pinecanopy' || kind === 'deadtree' || kind === 'building' ? 160 : kind === 'boulder' ? 128 : kind === 'pillar' || kind === 'lava' || kind === 'car' || kind === 'crystal' || kind === 'puddle' || kind === 'log' || kind === 'wreck' ? 96 : 64);
  const c = document.createElement('canvas'); c.width = c.height = S * 2;
  const g = c.getContext('2d'); g.scale(2, 2); const o = S / 2;
  let seed = v * 977 + kind.length * 131 + 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const shadow = (rx, ry, ox, oy, a) => { const gr = g.createRadialGradient(o + ox, o + oy, 0, o + ox, o + oy, rx); gr.addColorStop(0, `rgba(0,0,0,${a || 0.45})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.save(); g.translate(o + ox, o + oy); g.scale(1, ry / rx); g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); };
  if (drawProp2(kind, v, g, o, rnd, shadow)) { /* decorados de los mapas nuevos */ }
  else if (kind === 'rock') {
    shadow(20, 12, 6, 7);
    const base = (BIOMES[curBiome] || BIOMES.bosque).rock[v % 3];
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = 11 + rnd() * 6; g.lineTo(o + Math.cos(a) * r, o + Math.sin(a) * r * 0.85); } g.closePath();
    g.fillStyle = bodyGrad(g, o, o, 15, base); g.fill(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.5; g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(o - 5, o - 6); g.lineTo(o + 1, o + 1); g.lineTo(o - 2, o + 6); g.stroke();
    if (rnd() < 0.5) { g.fillStyle = 'rgba(101,163,13,.55)'; g.beginPath(); g.ellipse(o - 4, o - 8, 6, 3, -0.3, 0, TAU); g.fill(); }
  } else if (kind === 'bush') {
    shadow(24, 14, 5, 8);
    const greens = [['#166534', '#15803d', '#22c55e'], ['#14532d', '#166534', '#4ade80'], ['#3f6212', '#4d7c0f', '#84cc16']][v % 3];
    for (let i = 0; i < 7; i++) { const a = rnd() * TAU, d = rnd() * 9, r = 8 + rnd() * 5; g.fillStyle = bodyGrad(g, o + Math.cos(a) * d, o + Math.sin(a) * d, r, greens[i % 2]); g.beginPath(); g.arc(o + Math.cos(a) * d, o + Math.sin(a) * d, r, 0, TAU); g.fill(); }
    g.fillStyle = greens[2]; for (let i = 0; i < 6; i++) { g.globalAlpha = 0.5; g.beginPath(); g.arc(o - 6 + rnd() * 10, o - 8 + rnd() * 8, 2, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
    if (v === 1) { g.fillStyle = '#ef4444'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(o - 10 + rnd() * 20, o - 8 + rnd() * 16, 1.8, 0, TAU); g.fill(); } }
  } else if (kind === 'flowers') {
    const cols = [['#f472b6', '#fde047'], ['#a78bfa', '#f5f5f4'], ['#fb923c', '#facc15']][v % 3];
    for (let i = 0; i < 9; i++) {
      const fx = o - 18 + rnd() * 36, fy = o - 14 + rnd() * 28;
      g.strokeStyle = '#3f6212'; g.lineWidth = 1; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + 1, fy + 5); g.stroke();
      g.fillStyle = cols[0]; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; g.beginPath(); g.arc(fx + Math.cos(a) * 2.2, fy + Math.sin(a) * 2.2, 1.6, 0, TAU); g.fill(); }
      g.fillStyle = cols[1]; g.beginPath(); g.arc(fx, fy, 1.2, 0, TAU); g.fill();
    }
  } else if (kind === 'stump') {
    shadow(18, 11, 4, 6);
    g.fillStyle = '#57340f'; g.beginPath(); g.arc(o, o, 13, 0, TAU); g.fill();
    g.fillStyle = '#a16207'; g.beginPath(); g.arc(o, o, 10, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(87,52,15,.7)'; g.lineWidth = 1; for (const r of [7, 4.5, 2]) { g.beginPath(); g.arc(o + 0.5, o, r, 0, TAU); g.stroke(); }
  } else if (kind === 'grave') {
    shadow(16, 10, 5, 7);
    g.fillStyle = bodyGrad(g, o, o, 14, '#6b7280'); g.strokeStyle = '#27272a'; g.lineWidth = 1.5;
    g.beginPath(); if (g.roundRect) g.roundRect(o - 9, o - 13, 18, 24, [8, 8, 2, 2]); else g.rect(o - 9, o - 13, 18, 24); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(o, o - 8); g.lineTo(o, o + 4); g.moveTo(o - 4, o - 4); g.lineTo(o + 4, o - 4); g.stroke();
    g.fillStyle = 'rgba(101,163,13,.5)'; g.beginPath(); g.ellipse(o + 3, o + 9, 7, 3, 0, 0, TAU); g.fill();
  } else if (kind === 'pillar') {
    shadow(30, 18, 7, 9);
    g.fillStyle = '#44403c'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(o - 22 + rnd() * 44, o - 18 + rnd() * 36, 2 + rnd() * 3, 0, TAU); g.fill(); }
    g.fillStyle = bodyGrad(g, o, o, 18, '#a8a29e'); g.strokeStyle = '#44403c'; g.lineWidth = 2;
    g.beginPath(); g.arc(o, o, 17, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(68,64,60,.6)'; g.lineWidth = 1.2; for (let i = 0; i < 10; i++) { const a = i * TAU / 10; g.beginPath(); g.moveTo(o + Math.cos(a) * 9, o + Math.sin(a) * 9); g.lineTo(o + Math.cos(a) * 16, o + Math.sin(a) * 16); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.moveTo(o + 4, o - 17); g.lineTo(o + 15, o - 6); g.lineTo(o + 8, o - 2); g.closePath(); g.fill();
  } else if (kind === 'cactus') {
    shadow(22, 12, 8, 10);
    const gC = '#4d7c0f'; g.fillStyle = bodyGrad(g, o, o, 14, gC); g.strokeStyle = '#1a2e05'; g.lineWidth = 2;
    g.beginPath(); g.arc(o, o, 12, 0, TAU); g.fill(); g.stroke();
    for (const [ax, ay] of [[-13, -4], [12, 5]]) { g.fillStyle = bodyGrad(g, o + ax, o + ay, 7, gC); g.beginPath(); g.arc(o + ax, o + ay, 6.5, 0, TAU); g.fill(); g.stroke(); }
    g.fillStyle = '#fef9c3'; for (let i = 0; i < 10; i++) { const a = rnd() * TAU, r = rnd() * 10; g.fillRect(o + Math.cos(a) * r, o + Math.sin(a) * r, 1.4, 1.4); }
    if (v % 2) { g.fillStyle = '#f472b6'; g.beginPath(); g.arc(o + 2, o - 4, 3, 0, TAU); g.fill(); }
  } else if (kind === 'bones') {
    g.fillStyle = '#e7e5e4'; g.strokeStyle = '#78716c'; g.lineWidth = 1;
    g.beginPath(); g.arc(o, o - 3, 7, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#292524'; g.beginPath(); g.arc(o - 2.5, o - 4, 1.8, 0, TAU); g.arc(o + 2.5, o - 4, 1.8, 0, TAU); g.fill();
    g.strokeStyle = '#e7e5e4'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(o - 14, o + 8); g.lineTo(o + 12, o + 12); g.moveTo(o - 10, o + 14); g.lineTo(o + 14, o + 5); g.stroke();
  } else if (kind === 'lava') {   // charco de lava (decorado, brilla)
    const gr = g.createRadialGradient(o, o, 4, o, o, 40); gr.addColorStop(0, '#fde047'); gr.addColorStop(0.45, '#f97316'); gr.addColorStop(0.85, '#7c2d12'); gr.addColorStop(1, 'rgba(28,18,16,0)');
    g.fillStyle = 'rgba(12,8,6,.85)'; g.beginPath(); g.ellipse(o, o, 44, 33, 0, 0, TAU); g.fill();
    const ph = [rnd() * TAU, rnd() * TAU]; g.fillStyle = gr; g.beginPath();
    for (let i = 0; i <= 36; i++) { const a = i * TAU / 36, r = 36 + Math.sin(a * 3 + ph[0]) * 4 + Math.sin(a * 5 + ph[1]) * 2.5; g.lineTo(o + Math.cos(a) * r, o + Math.sin(a) * r * 0.75); }
    g.closePath(); g.fill();
    g.fillStyle = 'rgba(254,240,138,.7)'; for (let i = 0; i < 5; i++) { const a = rnd() * TAU, r = rnd() * 16; g.beginPath(); g.arc(o + Math.cos(a) * r, o + Math.sin(a) * r * 0.75, 2 + rnd() * 3, 0, TAU); g.fill(); }
  } else if (kind === 'deadtree') {   // árbol seco: ramas sin hojas
    shadow(40, 24, 12, 14, 0.4);
    g.strokeStyle = '#3f2a14'; g.lineCap = 'round';
    const branch = (x, y, a, len, w, d) => { if (d > 3) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); branch(x2, y2, a - 0.5, len * 0.7, w * 0.65, d + 1); branch(x2, y2, a + 0.45, len * 0.65, w * 0.65, d + 1); };
    for (let k = 0; k < 4; k++) branch(o, o, k * TAU / 4 + 0.3 + rnd() * 0.4, 22, 5, 0);
    g.fillStyle = '#57340f'; g.beginPath(); g.arc(o, o, 9, 0, TAU); g.fill();
  } else if (kind === 'pine') {   // pino nevado (en el suelo: sombra y tronco)
    shadow(52, 32, 14, 18, 0.4);
    g.fillStyle = '#3f2a14'; g.beginPath(); g.arc(o, o, 8, 0, TAU); g.fill();
  } else if (kind === 'pinecanopy') {
    for (let k = 0; k < 4; k++) {
      const r = 48 - k * 11;
      g.fillStyle = bodyGrad(g, o, o, r, k % 2 ? '#14532d' : '#166534');
      g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, rr = i % 2 ? r * 0.78 : r; g.lineTo(o + Math.cos(a) * rr, o + Math.sin(a) * rr); } g.closePath(); g.fill();
    }
    g.fillStyle = 'rgba(241,245,249,.85)'; for (let i = 0; i < 18; i++) { const a = rnd() * TAU, r = rnd() * 40; g.beginPath(); g.ellipse(o + Math.cos(a) * r, o + Math.sin(a) * r, 5 + rnd() * 4, 3, a, 0, TAU); g.fill(); }
  } else if (kind === 'boulder') {   // roca grande
    shadow(58, 34, 14, 16, 0.55);
    const base = (BIOMES[curBiome] || BIOMES.bosque).rock[v % 3];
    g.beginPath(); for (let i = 0; i < 11; i++) { const a = i * TAU / 11, r = 40 + rnd() * 9; g.lineTo(o + Math.cos(a) * r, o + Math.sin(a) * r * 0.9); } g.closePath();
    g.fillStyle = bodyGrad(g, o, o, 48, base); g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.ellipse(o - 12, o - 16, 18, 9, -0.5, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(o - 20, o - 10); g.lineTo(o - 6, o + 2); g.lineTo(o - 12, o + 18); g.moveTo(o + 10, o - 24); g.lineTo(o + 16, o - 6); g.lineTo(o + 30, o); g.stroke();
    g.fillStyle = 'rgba(101,163,13,.5)'; g.beginPath(); g.ellipse(o - 16, o - 28, 14, 6, -0.3, 0, TAU); g.fill(); g.beginPath(); g.ellipse(o + 22, o - 18, 8, 4, 0.4, 0, TAU); g.fill();
  } else if (kind === 'building') {   // tejado de un edificio visto desde arriba
    shadow(78, 70, 16, 18, 0.6);
    const roof = ['#57534e', '#475569', '#7c2d12', '#3f3f46'][v % 4];
    g.fillStyle = roof; g.fillRect(o - 64, o - 64, 128, 128);
    g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 4; g.strokeRect(o - 64, o - 64, 128, 128);
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 6; g.strokeRect(o - 58, o - 58, 116, 116);
    for (let i = 0; i < 2 + v % 2; i++) { const ax = o - 40 + rnd() * 60, ay = o - 40 + rnd() * 60; g.fillStyle = '#9ca3af'; g.fillRect(ax, ay, 22, 16); g.fillStyle = '#4b5563'; g.beginPath(); g.arc(ax + 11, ay + 8, 5, 0, TAU); g.fill(); }
    g.fillStyle = '#1f2937'; g.fillRect(o + 30, o + 28, 14, 14); g.fillStyle = 'rgba(250,204,21,.6)'; g.fillRect(o + 33, o + 31, 8, 8);
    if (v % 2) { g.fillStyle = 'rgba(34,197,94,.35)'; g.beginPath(); g.arc(o - 30, o + 30, 12, 0, TAU); g.fill(); }
  } else if (kind === 'car') {   // coche aparcado
    shadow(36, 18, 6, 8);
    const col = ['#dc2626', '#2563eb', '#f8fafc', '#facc15', '#16a34a'][v % 5];
    g.save(); g.translate(o, o); g.rotate(v % 2 ? 0 : Math.PI / 2);
    g.fillStyle = '#111'; for (const [wx, wy] of [[-20, -15], [14, -15], [-20, 11], [14, 11]]) g.fillRect(wx, wy, 8, 4);
    g.fillStyle = col; g.beginPath(); if (g.roundRect) g.roundRect(-28, -14, 56, 28, 8); else g.rect(-28, -14, 56, 28); g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = 'rgba(147,197,253,.75)'; g.fillRect(6, -11, 10, 22); g.fillRect(-20, -10, 7, 20);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-12, -11, 17, 22);
    g.fillStyle = '#fde68a'; g.fillRect(25, -11, 3, 5); g.fillRect(25, 6, 3, 5); g.fillStyle = '#ef4444'; g.fillRect(-28, -11, 2, 5); g.fillRect(-28, 6, 2, 5);
    g.restore();
  } else if (kind === 'lamp') {   // farola con su luz
    const gr = g.createRadialGradient(o, o, 2, o, o, 30); gr.addColorStop(0, 'rgba(253,230,138,.5)'); gr.addColorStop(1, 'rgba(253,230,138,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(o, o, 30, 0, TAU); g.fill();
    g.fillStyle = '#374151'; g.beginPath(); g.arc(o, o, 5, 0, TAU); g.fill(); g.fillStyle = '#fef3c7'; g.beginPath(); g.arc(o, o, 3, 0, TAU); g.fill();
  } else if (kind === 'bin') {
    shadow(12, 8, 3, 4); g.fillStyle = bodyGrad(g, o, o, 9, '#166534'); g.beginPath(); g.arc(o, o, 8, 0, TAU); g.fill(); g.strokeStyle = '#052e16'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#14532d'; g.fillRect(o - 3, o - 1, 6, 2);
  } else if (kind === 'hydrant') {
    shadow(10, 6, 3, 4); g.fillStyle = bodyGrad(g, o, o, 7, '#dc2626'); g.beginPath(); g.arc(o, o, 6, 0, TAU); g.fill(); g.fillStyle = '#991b1b'; g.fillRect(o - 9, o - 2, 18, 4); g.fillStyle = '#fca5a5'; g.beginPath(); g.arc(o - 1.5, o - 1.5, 1.5, 0, TAU); g.fill();
  } else if (kind === 'crate') {
    shadow(16, 10, 4, 6); g.fillStyle = '#a16207'; g.fillRect(o - 11, o - 11, 22, 22); g.strokeStyle = '#713f12'; g.lineWidth = 2; g.strokeRect(o - 11, o - 11, 22, 22); g.beginPath(); g.moveTo(o - 11, o - 11); g.lineTo(o + 11, o + 11); g.moveTo(o + 11, o - 11); g.lineTo(o - 11, o + 11); g.stroke();
  } else if (kind === 'puddle') {   // charca del pantano
    g.fillStyle = 'rgba(10,30,24,.85)'; g.beginPath(); for (let i = 0; i < 14; i++) { const a = i * TAU / 14, r = 30 + rnd() * 12; g.lineTo(o + Math.cos(a) * r, o + Math.sin(a) * r * 0.7); } g.closePath(); g.fill();
    g.strokeStyle = 'rgba(132,204,22,.25)'; g.lineWidth = 2; g.stroke();
    g.fillStyle = 'rgba(167,243,208,.12)'; g.beginPath(); g.ellipse(o - 10, o - 6, 14, 4, -0.2, 0, TAU); g.fill();
    if (v % 2) { g.fillStyle = '#4d7c0f'; g.beginPath(); g.arc(o + 12, o + 4, 6, 0.4, TAU - 0.2); g.lineTo(o + 12, o + 4); g.fill(); }
  } else if (kind === 'reeds') {
    g.strokeStyle = '#4d7c0f'; g.lineWidth = 2; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const x = o - 12 + rnd() * 24, y = o + 8; const a = -Math.PI / 2 + (rnd() - 0.5) * 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20); g.stroke(); if (i % 3 === 0) { g.fillStyle = '#78350f'; g.beginPath(); g.ellipse(x + Math.cos(a) * 18, y + Math.sin(a) * 18, 2, 5, a + Math.PI / 2, 0, TAU); g.fill(); } }
  } else if (kind === 'lily') {
    g.fillStyle = 'rgba(10,30,24,.7)'; g.beginPath(); g.ellipse(o, o, 20, 14, 0, 0, TAU); g.fill();
    g.fillStyle = '#16a34a'; g.beginPath(); g.arc(o - 4, o, 8, 0.3, TAU - 0.1); g.lineTo(o - 4, o); g.fill(); g.fillStyle = '#f9a8d4'; g.beginPath(); g.arc(o + 7, o - 3, 3.5, 0, TAU); g.fill();
  } else if (kind === 'mushroom') {
    shadow(14, 8, 3, 5);
    for (let i = 0; i < 3; i++) { const x = o - 8 + i * 8 + rnd() * 3, y = o - 4 + rnd() * 8, r = 4 + rnd() * 4; g.fillStyle = v % 2 ? '#dc2626' : '#a855f7'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#fef3c7'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.25, 0, TAU); g.arc(x + r * 0.35, y + r * 0.1, r * 0.2, 0, TAU); g.fill(); }
  } else if (kind === 'log') {
    shadow(40, 14, 4, 6);
    g.save(); g.translate(o, o); g.rotate(rnd() * TAU); g.fillStyle = '#57340f'; g.fillRect(-36, -8, 72, 16); g.fillStyle = '#a16207'; g.beginPath(); g.ellipse(36, 0, 4, 8, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(101,163,13,.5)'; g.fillRect(-20, -8, 18, 5); g.restore();
  } else if (kind === 'crystal' || kind === 'shard') {   // cristales que brillan
    const big = kind === 'crystal', cols = [['#c084fc', '#f5d0fe'], ['#22d3ee', '#cffafe'], ['#f472b6', '#fce7f3']][v % 3];
    const gr = g.createRadialGradient(o, o, 2, o, o, big ? 46 : 22); gr.addColorStop(0, cols[0] + '88'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(o, o, big ? 46 : 22, 0, TAU); g.fill();
    for (let i = 0; i < (big ? 6 : 3); i++) {
      const a = rnd() * TAU, d = rnd() * (big ? 12 : 5), L = (big ? 22 : 9) + rnd() * (big ? 14 : 6), w = big ? 7 : 3, x = o + Math.cos(a) * d, y = o + Math.sin(a) * d;
      g.save(); g.translate(x, y); g.rotate(a);
      g.fillStyle = cols[0]; g.beginPath(); g.moveTo(0, -w); g.lineTo(L, 0); g.lineTo(0, w); g.lineTo(-w * 0.6, 0); g.closePath(); g.fill();
      g.fillStyle = cols[1]; g.beginPath(); g.moveTo(0, -w * 0.4); g.lineTo(L * 0.8, 0); g.lineTo(0, 0); g.closePath(); g.fill();
      g.restore();
    }
  } else if (kind === 'desk') {   // mesa de oficina con papeles
    shadow(26, 14, 5, 7); g.fillStyle = '#92400e'; g.fillRect(o - 24, o - 14, 48, 28); g.strokeStyle = '#451a03'; g.lineWidth = 2; g.strokeRect(o - 24, o - 14, 48, 28);
    g.fillStyle = '#f5f5f4'; g.fillRect(o - 16, o - 8, 12, 9); g.fillRect(o - 2, o - 10, 10, 8); g.fillStyle = '#1f2937'; g.fillRect(o + 8, o - 2, 12, 9); g.fillStyle = '#22d3ee'; g.fillRect(o + 9, o - 1, 10, 6);
  } else if (kind === 'fern') {
    g.strokeStyle = '#3f6212'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + rnd() * 0.4; g.beginPath(); g.moveTo(o, o); g.quadraticCurveTo(o + Math.cos(a) * 12, o + Math.sin(a) * 12 - 4, o + Math.cos(a) * 22, o + Math.sin(a) * 22); g.stroke(); g.fillStyle = '#4d7c0f'; for (let k = 1; k < 4; k++) { g.beginPath(); g.arc(o + Math.cos(a) * k * 6, o + Math.sin(a) * k * 6, 2.5, 0, TAU); g.fill(); } }
  } else if (kind === 'vshield') {   // escudo redondo vikingo clavado
    shadow(16, 9, 3, 5); const cols = [['#b91c1c', '#facc15'], ['#1d4ed8', '#f8fafc'], ['#15803d', '#fde68a']][v % 3];
    g.fillStyle = cols[0]; g.beginPath(); g.arc(o, o, 15, 0, TAU); g.fill(); g.strokeStyle = '#57534e'; g.lineWidth = 3; g.stroke();
    g.fillStyle = cols[1]; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(o, o); g.arc(o, o, 13, i * Math.PI / 2, i * Math.PI / 2 + Math.PI / 4); g.fill(); }
    g.fillStyle = '#a8a29e'; g.beginPath(); g.arc(o, o, 4, 0, TAU); g.fill();
  } else if (kind === 'runestone') {   // piedra con runas
    shadow(18, 10, 4, 6); g.fillStyle = bodyGrad(g, o, o, 16, '#78716c'); g.beginPath(); g.ellipse(o, o, 13, 17, 0, 0, TAU); g.fill(); g.strokeStyle = '#44403c'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = '#22d3ee'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const y = o - 10 + i * 6; g.beginPath(); g.moveTo(o - 4, y); g.lineTo(o + 2, y + 3); g.lineTo(o - 2, y + 5); g.stroke(); }
  } else if (kind === 'barrelfire') {   // barril con fuego
    shadow(14, 8, 3, 5); g.fillStyle = '#57534e'; g.beginPath(); g.arc(o, o, 11, 0, TAU); g.fill(); g.strokeStyle = '#292524'; g.lineWidth = 2; g.stroke();
    const gr = g.createRadialGradient(o, o, 1, o, o, 22); gr.addColorStop(0, '#fef08a'); gr.addColorStop(0.4, 'rgba(249,115,22,.9)'); gr.addColorStop(1, 'rgba(239,68,68,0)'); g.fillStyle = gr; g.beginPath(); g.arc(o, o, 22, 0, TAU); g.fill();
  } else if (kind === 'banner') {   // estandarte medieval
    shadow(10, 6, 3, 5); g.fillStyle = '#3f2a14'; g.fillRect(o - 2, o - 20, 4, 40); const col = ['#b91c1c', '#1d4ed8', '#a16207'][v % 3];
    g.fillStyle = col; g.beginPath(); g.moveTo(o + 2, o - 18); g.lineTo(o + 20, o - 18); g.lineTo(o + 20, o + 2); g.lineTo(o + 11, o - 4); g.lineTo(o + 2, o + 2); g.closePath(); g.fill(); g.fillStyle = '#fde68a'; g.beginPath(); g.arc(o + 11, o - 11, 3, 0, TAU); g.fill();
  } else if (kind === 'holo') {   // pilar con holograma
    const gr = g.createRadialGradient(o, o, 2, o, o, 30); gr.addColorStop(0, 'rgba(34,211,238,.6)'); gr.addColorStop(1, 'rgba(34,211,238,0)'); g.fillStyle = gr; g.beginPath(); g.arc(o, o, 30, 0, TAU); g.fill();
    g.fillStyle = '#1e293b'; g.beginPath(); g.arc(o, o, 9, 0, TAU); g.fill(); g.strokeStyle = '#22d3ee'; g.lineWidth = 2; g.stroke(); g.strokeStyle = 'rgba(103,232,249,.8)'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(o, o, 14 + i * 5, i, i + 2); g.stroke(); }
  } else if (kind === 'wreck') {   // coche quemado
    shadow(36, 18, 6, 8); g.save(); g.translate(o, o); g.rotate(rnd() * TAU);
    g.fillStyle = '#292524'; g.beginPath(); if (g.roundRect) g.roundRect(-28, -14, 56, 28, 6); else g.rect(-28, -14, 56, 28); g.fill(); g.fillStyle = '#7c2d12'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-20 + rnd() * 40, -10 + rnd() * 20, 3 + rnd() * 4, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(15,23,42,.8)'; g.fillRect(4, -10, 10, 20); g.restore();
  } else if (kind === 'rubble') {   // escombros
    for (let i = 0; i < 7; i++) { const x = o - 18 + rnd() * 36, y = o - 14 + rnd() * 28, w = 5 + rnd() * 9; g.fillStyle = ['#52525b', '#71717a', '#3f3f46'][i % 3]; g.save(); g.translate(x, y); g.rotate(rnd() * 3); g.fillRect(-w / 2, -w / 3, w, w * 0.7); g.restore(); }
    g.strokeStyle = '#78350f'; g.lineWidth = 2; g.beginPath(); g.moveTo(o - 16, o + 8); g.lineTo(o + 12, o - 6); g.stroke();
  } else if (kind === 'tree') {   // en el suelo: sombra grande y tronco
    shadow(62, 40, 18, 22, 0.5);
    g.fillStyle = '#3f2a14'; g.beginPath(); g.arc(o, o, 10, 0, TAU); g.fill();
    g.strokeStyle = '#57340f'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4; g.beginPath(); g.moveTo(o + Math.cos(a) * 8, o + Math.sin(a) * 8); g.lineTo(o + Math.cos(a) * 18, o + Math.sin(a) * 18); g.stroke(); }
  } else if (kind === 'canopy') {  // copa del árbol (se dibuja encima de todo)
    const greens = [['#14532d', '#166534', '#15803d'], ['#1a2e05', '#365314', '#4d7c0f'], ['#064e3b', '#065f46', '#047857']][v % 3];
    for (let i = 0; i < 11; i++) {
      const a = rnd() * TAU, d = rnd() * 26, r = 22 + rnd() * 14, x = o + Math.cos(a) * d, y = o + Math.sin(a) * d;
      g.fillStyle = bodyGrad(g, x, y, r, greens[i % 3]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
    g.fillStyle = 'rgba(190,242,100,.10)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(o - 25 + rnd() * 40, o - 30 + rnd() * 40, 3 + rnd() * 4, 0, TAU); g.fill(); }
  }
  PROP_SPR[key] = { cv: c, S };
  return PROP_SPR[key];
}
function drawMapWalls(cx, cy) {
  if (!mapWalls.length) return;
  const maze = curBiome === 'laberinto', ship = curBiome === 'nave';
  for (const w of mapWalls) {
    const x = w.x - cx, y = w.y - cy, mg = w.lm ? 440 : 0;   // los monumentos se dibujan más altos que su base
    if (x > VW + mg || y > VH + mg || x + w.w < -mg || y + w.h < -(w.lm ? 120 : 0)) continue;
    if (w.inv) continue;   // colisión invisible (lo que se ve ya lo pinta el monumento)
    if (w.cave) { drawCaveWall(w, x, y); continue; }
    if (w.door) continue;
    if (w.arena) {   // muro de piedra clara de la arena
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 5, y + 7, w.w, w.h);
      ctx.fillStyle = '#d6d3d1'; ctx.fillRect(x, y, w.w, w.h);
      ctx.fillStyle = '#a8a29e'; if (w.w > w.h) for (let k = (Math.floor(w.x / 36) % 2) * 18; k < w.w; k += 36) ctx.fillRect(x + k, y, 2, w.h); else for (let k = 0; k < w.h; k += 36) ctx.fillRect(x, y + k, w.w, 2);
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x, y, w.w, 3);
      ctx.strokeStyle = '#78716c'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w.w, w.h);
      continue;
    }
    if (w.ice) {   // el Muro de hielo
      const g2 = ctx.createLinearGradient(0, y, 0, y + w.h); g2.addColorStop(0, '#e0f2fe'); g2.addColorStop(0.85, '#bae6fd'); g2.addColorStop(1, '#7dd3fc');
      ctx.fillStyle = g2; ctx.fillRect(x, y, w.w, w.h);
      ctx.strokeStyle = 'rgba(14,116,144,.35)'; ctx.lineWidth = 2;
      for (let row = 0; row * 60 < w.h; row++) { const yy = y + row * 60; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w.w, yy); ctx.stroke(); for (let bx = (row % 2) * 70 - ((cx % 140) + 140) % 140; bx < VW + 140; bx += 140) { ctx.beginPath(); ctx.moveTo(bx, yy); ctx.lineTo(bx, yy + 60); ctx.stroke(); } }
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x, y + w.h - 10, w.w, 4);
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x, y + w.h, w.w, 16);
      continue;
    }
    if (w.lm) { const fa = landmarkAlpha(w); ctx.save(); ctx.globalAlpha *= fa; drawLandmark(w, x, y); ctx.restore(); continue; }   // medio transparente si estás detrás
    if (w.stone) {   // muro de piedra enorme del laberinto, con hiedra; las puertas suben y bajan
      const gf = w.gate ? game.gateF || 0 : 1; if (w.gate && gf <= 0.02) continue; ctx.save(); if (w.gate) { ctx.globalAlpha = Math.min(1, gf * 1.5); }
      ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x + 12, y + 16, w.w, w.h); const sg = ctx.createLinearGradient(x, y, x + w.w, y + w.h); sg.addColorStop(0, w.gate ? '#57534e' : '#8a8f8b'); sg.addColorStop(1, w.gate ? '#292524' : '#555a57'); ctx.fillStyle = sg; ctx.fillRect(x, y, w.w, w.h);
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.5; const horiz = w.w > w.h; for (let k = 60; k < (horiz ? w.w : w.h); k += 60) { ctx.beginPath(); if (horiz) { ctx.moveTo(x + k, y); ctx.lineTo(x + k, y + w.h); } else { ctx.moveTo(x, y + k); ctx.lineTo(x + w.w, y + k); } ctx.stroke(); }
      if (!w.gate) { ctx.fillStyle = 'rgba(60,120,60,.55)'; for (let k = 20; k < (horiz ? w.w : w.h); k += 90) { const ix = horiz ? x + k : x + (k % 2 ? 4 : w.w - 14), iy = horiz ? y + ((k / 90 | 0) % 2 ? 2 : w.h - 12) : y + k; ctx.beginPath(); ctx.ellipse(ix, iy, 16, 9, 0.4, 0, TAU); ctx.fill(); } }
      ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w.w, w.h); ctx.restore(); continue;
    }
    if (w.fence) {   // valla eléctrica: postes y cables (con chispas si hay corriente)
      const on = game.power !== 0, horiz = w.w > w.h, L = horiz ? w.w : w.h;
      ctx.strokeStyle = on ? 'rgba(253,224,71,.25)' : 'rgba(0,0,0,0)'; ctx.lineWidth = 14; if (on) { ctx.beginPath(); if (horiz) { ctx.moveTo(x, y + w.h / 2); ctx.lineTo(x + w.w, y + w.h / 2); } else { ctx.moveTo(x + w.w / 2, y); ctx.lineTo(x + w.w / 2, y + w.h); } ctx.stroke(); }
      ctx.strokeStyle = on ? '#e5e7eb' : '#6b7280'; ctx.lineWidth = 1.5; for (const o of [3, 8, 13]) { ctx.beginPath(); if (horiz) { ctx.moveTo(x, y + o); ctx.lineTo(x + w.w, y + o); } else { ctx.moveTo(x + o, y); ctx.lineTo(x + o, y + w.h); } ctx.stroke(); }
      for (let k = 0; k <= L; k += 80) { const px = horiz ? x + k : x + w.w / 2, py = horiz ? y + w.h / 2 : y + k; hrect(px - 7, py - 7, 14, 14, '#4b5563', '#111827', 1.5, 2); if (on && Math.random() < 0.05) { ctx.fillStyle = '#fde047'; circle(px + rand(-6, 6), py + rand(-6, 6), 2.5); ctx.fill(); } }
      continue;
    }
    if (w.visitor) {   // centro de visitantes: tejado de paja con el letrero
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 12, y + 16, w.w, w.h); ctx.fillStyle = '#a16207'; ctx.fillRect(x, y, w.w, w.h); ctx.fillStyle = '#ca8a04'; for (let k = 0; k < w.w; k += 30) ctx.fillRect(x + k, y, 14, w.h);
      ctx.fillStyle = '#78350f'; ctx.fillRect(x, y + w.h / 2 - 6, w.w, 12); hrect(x + w.w / 2 - 130, y + w.h + 6, 260, 40, '#111827', '#facc15', 3, 6);
      ctx.fillStyle = '#facc15'; ctx.font = 'bold 18px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('PARQUE JURÁSICO', x + w.w / 2, y + w.h + 32); continue;
    }
    if (w.bld) {   // edificio de Shibuya visto desde arriba: azotea con neones de colores
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x + 10, y + 14, w.w, w.h);
      ctx.fillStyle = '#1f2937'; ctx.fillRect(x, y, w.w, w.h); ctx.fillStyle = '#273244'; ctx.fillRect(x + 12, y + 12, w.w - 24, w.h - 24);
      let sd = w.seed || 1; const rn = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
      for (let k = 0; k < 5; k++) { const bx = x + 30 + rn() * (w.w - 120), by = y + 30 + rn() * (w.h - 100); ctx.fillStyle = '#334155'; ctx.fillRect(bx, by, 60 + rn() * 40, 40 + rn() * 30); }   // máquinas de la azotea
      const neon = ['#f472b6', '#22d3ee', '#a3e635', '#facc15', '#c084fc'];
      for (let k = 0; k < 3; k++) { const col = neon[Math.floor(rn() * neon.length)], nx = x + 20 + rn() * (w.w - 160), ny = k % 2 ? y + w.h - 22 : y + 6; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col; ctx.globalAlpha = 0.35 + 0.25 * Math.sin(game.t * 4 + k + w.seed); ctx.fillRect(nx - 6, ny - 6, 140, 28); ctx.globalAlpha = 1; ctx.fillRect(nx, ny, 128, 14); ctx.restore(); }   // carteles de neón
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w.w, w.h);
      continue;
    }
    if (w.shelf) {   // estantería del súper: productos de colores desde arriba
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x + 6, y + 8, w.w, w.h); ctx.fillStyle = '#9ca3af'; ctx.fillRect(x, y, w.w, w.h);
      let sd = w.seed || 1; const rn = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; const cols = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#f8fafc', '#facc15', '#ec4899'];
      for (let yy = y + 6; yy < y + w.h - 10; yy += 18) { for (const side of [0, 1]) { const col = cols[Math.floor(rn() * cols.length)]; ctx.fillStyle = col; ctx.fillRect(x + 5 + side * (w.w / 2), yy, w.w / 2 - 10, 14); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + 5 + side * (w.w / 2), yy, w.w / 2 - 10, 3); } }
      ctx.strokeStyle = '#4b5563'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w.w, w.h); continue;
    }
    if (w.freezer) { ctx.fillStyle = '#e0f2fe'; ctx.fillRect(x, y, w.w, w.h); ctx.fillStyle = 'rgba(56,189,248,.4)'; for (let k = x; k < x + w.w; k += 120) ctx.fillRect(k + 4, y + 6, 112, w.h - 12); ctx.strokeStyle = '#0369a1'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w.w, w.h); continue; }   // congeladores
    if (w.checkout) { ctx.fillStyle = '#374151'; ctx.fillRect(x, y, w.w, w.h); for (let k = x + 40; k < x + w.w; k += 150) { ctx.fillStyle = '#111827'; ctx.fillRect(k, y + 8, 90, w.h - 16); ctx.fillStyle = '#22c55e'; ctx.fillRect(k + 70, y + 12, 12, 10); } continue; }   // cajas
    if (w.train) {   // carrocería del tren bala: azul con franja blanca; los costados tienen ventanas por las que se ve pasar el paisaje
      ctx.fillStyle = '#1d4ed8'; ctx.fillRect(x, y, w.w, w.h);
      if (w.train === 'side') {
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(x + w.w / 2 - 2, y, 4, w.h);
        for (let wy = y + 30; wy < y + w.h - 30; wy += 70) { ctx.fillStyle = 'rgba(186,230,253,.55)'; ctx.fillRect(x - 3, wy, w.w + 6, 46); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(x - 3, wy + 4, w.w + 6, 3); }
      } else if (w.train === 'gap') { ctx.fillStyle = '#1e3a8a'; ctx.fillRect(x, y + 4, w.w, w.h - 8); ctx.fillStyle = '#f8fafc'; ctx.fillRect(x, y + w.h / 2 - 2, w.w, 4); }
      ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w.w, w.h);
      continue;
    }
    if (w.stone) {   // muros de piedra del castillo
      ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x + 6, y + 9, w.w, w.h);
      ctx.fillStyle = '#6b6560'; ctx.fillRect(x, y, w.w, w.h);
      ctx.fillStyle = '#57524d'; const horiz = w.w > w.h;
      if (horiz) for (let r2 = 0; r2 < 2; r2++) for (let k = (r2 * 24) - ((w.x % 48) + 48) % 48; k < w.w; k += 48) ctx.fillRect(x + Math.max(0, k), y + r2 * w.h / 2, 2, w.h / 2);
      else for (let r2 = 0; r2 < 2; r2++) for (let k = (r2 * 24) - ((w.y % 48) + 48) % 48; k < w.h; k += 48) ctx.fillRect(x + r2 * w.w / 2, y + Math.max(0, k), w.w / 2, 2);
      ctx.fillStyle = 'rgba(0,0,0,.25)'; if (horiz) ctx.fillRect(x, y + w.h / 2 - 1, w.w, 2); else ctx.fillRect(x + w.w / 2 - 1, y, 2, w.h);
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x, y, w.w, 3);
      ctx.strokeStyle = '#2f2b27'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w.w, w.h);
      // cara de delante del muro (se ve un poco de frente): ahí cuelgan los cuadros y estandartes
      const FH = 26; ctx.fillStyle = '#4a4540'; ctx.fillRect(x, y + w.h, w.w, FH);
      ctx.fillStyle = '#3d3934'; for (let r2 = 0; r2 < 2; r2++) { ctx.fillRect(x, y + w.h + r2 * 13 + 12, w.w, 1.5); for (let k = (r2 * 20) - ((w.x % 40) + 40) % 40; k < w.w; k += 40) if (k >= 0) ctx.fillRect(x + k, y + w.h + r2 * 13, 1.5, 13); }
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x, y + w.h + FH - 4, w.w, 4);
      continue;
    }
    if (ship) {   // mamparos de la nave
      ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x + 6, y + 8, w.w, w.h);
      ctx.fillStyle = '#4b5563'; ctx.fillRect(x, y, w.w, w.h);
      ctx.fillStyle = '#6b7280'; ctx.fillRect(x + 3, y + 3, w.w - 6, w.h - 6);
      ctx.fillStyle = 'rgba(0,0,0,.3)'; if (w.w > w.h) for (let k = 10; k < w.w; k += 40) ctx.fillRect(x + k, y + 4, 3, w.h - 8); else for (let k = 10; k < w.h; k += 40) ctx.fillRect(x + 4, y + k, w.w - 8, 3);
      ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w.w, w.h);
      continue;
    }
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 8, y + 10, w.w, w.h);
    ctx.fillStyle = maze ? '#cdb862' : '#6b4a2a'; ctx.fillRect(x, y, w.w, w.h);
    ctx.fillStyle = maze ? 'rgba(150,130,60,.5)' : 'rgba(251,146,60,.35)';
    if (maze) { if (w.w > w.h) for (let k = 6; k < w.w; k += 14) ctx.fillRect(x + k, y + 3, 3, w.h - 6); else for (let k = 6; k < w.h; k += 14) ctx.fillRect(x + 3, y + k, w.w - 6, 3); }
    else { ctx.fillRect(x, y, w.w, 4); ctx.fillRect(x, y, 4, w.h); }
    ctx.strokeStyle = maze ? '#8c7b3a' : '#3b2814'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w.w, w.h);
  }
  if (curBiome === 'hogwarts') for (const o of props) {   // cuadros y estandartes colgados en la cara de los muros
    if (!o.onWall) continue; const x = o.x - cx, y = o.y - cy; if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40) continue;
    if (o.kind === 'painting') {
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x - 15, y - 9, 32, 22);
      ctx.fillStyle = '#ca8a04'; ctx.fillRect(x - 17, y - 11, 34, 22); ctx.strokeStyle = '#713f12'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 17, y - 11, 34, 22);
      ctx.fillStyle = ['#1e3a5f', '#3f2a14', '#14532d', '#4c1d95'][o.v % 4]; ctx.fillRect(x - 13, y - 7, 26, 14);
      ctx.fillStyle = '#e7c3a0'; circle(x, y - 1, 4); ctx.fill(); ctx.fillStyle = ['#7f1d1d', '#1e3a8a', '#365314', '#a16207'][o.v % 4]; ctx.fillRect(x - 6, y + 3, 12, 4);
      const tg = me && !me.dead ? Math.atan2(me.y - o.y, me.x - o.x) : 0; ctx.fillStyle = '#111'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s2 * 1.6 + Math.cos(tg) * 0.6, y - 2 + Math.sin(tg) * 0.6, 0.9, 0, TAU); ctx.fill(); }   // los ojos te siguen
      if (o.cd !== undefined && o.cd < 0.6) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(192,132,252,${0.6 - o.cd})`; ctx.fillRect(x - 17, y - 11, 34, 22); ctx.restore(); }   // brilla antes de disparar
    } else if (o.kind === 'hbanner') {
      const col = ['#991b1b', '#166534', '#1e40af', '#a16207'][o.v % 4], em = ['#fbbf24', '#d1d5db', '#cd7f32', '#111827'][o.v % 4];
      ctx.fillStyle = '#78350f'; ctx.fillRect(x - 12, y - 13, 24, 3); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 10, y - 10); ctx.lineTo(x + 10, y - 10); ctx.lineTo(x + 10, y + 14); ctx.lineTo(x, y + 9); ctx.lineTo(x - 10, y + 14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = em; circle(x, y, 4); ctx.fill();
    }
  }
  for (const d of mapDoors) {   // puertas de la nave
    const x = d.x - cx, y = d.y - cy;
    if (x > VW || y > VH || x + d.w < 0 || y + d.h < 0) continue;
    const horiz = d.w > d.h;
    if (curBiome === 'hogwarts') {   // escaleras mágicas: abiertas se ven los peldaños; cerradas, un muro de piedra que se ha movido
      if (d.open) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x, y, d.w, d.h); ctx.fillStyle = '#8b7d6b'; if (horiz) for (let k = 0; k < d.w; k += 16) ctx.fillRect(x + k, y + 2, 10, d.h - 4); else for (let k = 0; k < d.h; k += 16) ctx.fillRect(x + 2, y + k, d.w - 4, 10); }
      else { ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x + 6, y + 8, d.w, d.h); ctx.fillStyle = '#7a736b'; ctx.fillRect(x, y, d.w, d.h); ctx.strokeStyle = '#c084fc'; ctx.globalAlpha = 0.5 + 0.3 * Math.sin(game.t * 4); ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, d.w - 4, d.h - 4); ctx.globalAlpha = 1; ctx.strokeStyle = '#2f2b27'; ctx.strokeRect(x, y, d.w, d.h); }
      continue;
    }
    if (d.open) {
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x, y, d.w, d.h);
      ctx.fillStyle = '#facc15'; if (horiz) { ctx.fillRect(x, y, 6, d.h); ctx.fillRect(x + d.w - 6, y, 6, d.h); } else { ctx.fillRect(x, y, d.w, 6); ctx.fillRect(x, y + d.h - 6, d.w, 6); }
    } else {
      const f = d.hp / d.max;
      ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x + 6, y + 8, d.w, d.h);
      ctx.fillStyle = f < 0.4 ? '#7f1d1d' : '#9ca3af'; ctx.fillRect(x, y, d.w, d.h);
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, d.w, d.h); ctx.clip();
      ctx.fillStyle = '#facc15'; for (let k = -40; k < Math.max(d.w, d.h) + 40; k += 22) { ctx.beginPath(); if (horiz) { ctx.moveTo(x + k, y); ctx.lineTo(x + k + 11, y); ctx.lineTo(x + k + 11 + d.h, y + d.h); ctx.lineTo(x + k + d.h, y + d.h); } else { ctx.moveTo(x, y + k); ctx.lineTo(x, y + k + 11); ctx.lineTo(x + d.w, y + k + 11 + d.w); ctx.lineTo(x + d.w, y + k + d.w); } ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = 'rgba(17,24,39,.85)'; if (horiz) ctx.fillRect(x + d.w / 2 - 2, y, 4, d.h); else ctx.fillRect(x, y + d.h / 2 - 2, d.w, 4);
      ctx.strokeStyle = '#111827'; ctx.lineWidth = 2; ctx.strokeRect(x, y, d.w, d.h);
    }
    if (P && !P.dead && d2(P.x, P.y, d.x + d.w / 2, d.y + d.h / 2) < 110 * 110 && P === me) {
      ctx.font = 'bold 13px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.8)';
      const t2 = d.open ? 'E: cerrar la puerta' : 'E: abrir la puerta'; ctx.strokeText(t2, x + d.w / 2, y - 12); ctx.fillStyle = '#fde68a'; ctx.fillText(t2, x + d.w / 2, y - 12);
    }
  }
  if (mapRooms) {   // nombre de la época en cada sala
    ctx.font = 'bold 16px Segoe UI, sans-serif'; ctx.textAlign = 'center';
    for (const rm of mapRooms) {
      const x = rm.x + rm.w / 2 - cx, y = rm.y + 60 - cy;
      if (x < -200 || y < -50 || x > VW + 200 || y > VH + 50) continue;
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x - 90, y - 18, 180, 26);
      ctx.fillStyle = '#fdba74'; ctx.fillText(ERAS[rm.era].name, x, y + 1);
    }
  }
}
function drawProps(cx, cy) {
  for (const p of props) {
    if (p.onWall) continue;   // cuadros y estandartes colgados: se dibujan en la cara del muro
    const sp = propSprite(p.kind, p.v), S = sp.S * p.s, x = p.x - cx, y = p.y - cy;
    if (x < -S || y < -S || x > VW + S || y > VH + S) continue;
    if (p.rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ctx.drawImage(sp.cv, -S / 2, -S / 2, S, S); ctx.restore(); }
    else ctx.drawImage(sp.cv, x - S / 2, y - S / 2, S, S);
    if (PROP_ANIM[p.kind]) propAnim(p, x, y, S);
  }
}
function drawCanopies(cx, cy) {
  for (const p of props) {
    if (p.kind !== 'tree' && p.kind !== 'pine' && p.kind !== 'cubetree') continue;
    const sp = propSprite(p.kind === 'pine' ? 'pinecanopy' : p.kind === 'cubetree' ? 'cubecanopy' : 'canopy', p.v), S = sp.S * p.s, x = p.x - cx, y = p.y - cy - 12;
    if (x < -S || y < -S || x > VW + S || y > VH + S) continue;
    const near = d2(P.x, P.y, p.x, p.y - 12) < (S * 0.42) ** 2;   // si estás debajo, se vuelve transparente
    ctx.globalAlpha = near ? 0.3 : 0.94;
    ctx.drawImage(sp.cv, x - S / 2, y - S / 2, S, S);
  }
  ctx.globalAlpha = 1;
}
// ---------- iluminación: oscuridad suave con luz alrededor del jugador, disparos y explosiones
const LIGHT = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
})();
let lightCv = null, lctx = null;
const GLOWY = { orb: 1, ki: 1, plasma: 1, fire: 1, missile: 1, firearrow: 1, soul: 1, note: 1, fist: 1, cut: 1, tracer: 0.5 };
function drawLighting(cx, cy) {
  const W = Math.ceil(VW / 2), H = Math.ceil(VH / 2);
  if (!lightCv || lightCv.width !== W || lightCv.height !== H) { lightCv = document.createElement('canvas'); lightCv.width = W; lightCv.height = H; lctx = lightCv.getContext('2d'); }
  lctx.globalCompositeOperation = 'source-over'; lctx.globalAlpha = 1;
  lctx.clearRect(0, 0, W, H);
  lctx.fillStyle = `rgba(8,12,28,${(BIOMES[curBiome] || BIOMES.bosque).dark * OPT.dark})`; lctx.fillRect(0, 0, W, H);
  lctx.globalCompositeOperation = 'destination-out';
  const L = (x, y, r, a) => { const sx = (x - cx) / 2, sy = (y - cy) / 2, rr = r / 2; if (sx < -rr || sy < -rr || sx > W + rr || sy > H + rr) return; lctx.globalAlpha = a === undefined ? 1 : a; lctx.drawImage(LIGHT, sx - rr, sy - rr, rr * 2, rr * 2); };
  L(P.x, P.y, 420, 1);
  let n = 0;
  for (const b of bullets) { const k = GLOWY[b.style]; if (k && n++ < 90) L(b.x, b.y, 90, 0.55 * k); }
  n = 0; for (const b of ebullets) if (n++ < 60) L(b.x, b.y, 60, 0.45);
  for (const r of rings) L(r.x, r.y, r.r * 1.8 + 60, Math.max(0, 1 - r.t / r.life));
  for (const b of bolts) { const q = b.pts[b.pts.length - 1]; L(q.x, q.y, 260, Math.max(0, 1 - b.t / b.life)); }
  for (const it of items) L(it.x, it.y, 110, 0.6);
  for (const z of zones) if (z.type === 'rad' || z.type === 'trail' || z.type === 'spikes') L(z.x, z.y, z.r * 2.2, 0.5);
  for (const al of allies) L(al.x, al.y, 200, 0.7);
  if (P.saw) L(P.saw.x, P.saw.y, 200, 0.8);
  for (const bm of [P.breath && P.breath.phase === 'fire' ? P.breath : null, P.inkBeam]) {
    if (!bm) continue;
    for (let d = 0; d < bm.len; d += 110) L(P.x + Math.cos(bm.ang) * d, P.y + Math.sin(bm.ang) * d, 240, 0.9);
  }
  if (game.boss && !game.boss.dead) L(game.boss.x, game.boss.y, 260, 0.6);
  for (const Q of players) if (Q !== P && !Q.dead) L(Q.x, Q.y, 320, 0.8);
  const glows = [];
  for (const p of props) {   // decorados que dan luz (fuego, calabazas, consolas...)
    const lp = PROP_LIGHT[p.kind]; if (!lp || (p.kind === 'bigmush' && p.v % 2 === 0)) continue;
    const sx = p.x - cx, sy = p.y - cy; if (sx < -lp[0] || sy < -lp[0] || sx > VW + lp[0] || sy > VH + lp[0]) continue;
    const fl = 1 - lp[2] * (0.5 + 0.5 * Math.sin(game.t * 9 + p.x * 0.13) * Math.sin(game.t * 5.3 + p.y * 0.07));
    L(p.x, p.y, lp[0] * 2 * fl, 0.9); glows.push([sx, sy, lp[0] * fl, lp[1]]);
  }
  lctx.globalAlpha = 1; lctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(lightCv, 0, 0, VW, VH);
  if (glows.length) {   // halo de color de esas luces
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, r, col] of glows) { const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},.32)`); gr.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
    ctx.restore();
  }
  const grade = (BIOMES[curBiome] || {}).grade;   // tono de color del mapa
  if (grade && OPT.fx !== 'bajo' && !autoFew) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = grade; ctx.fillRect(0, 0, VW, VH); ctx.restore(); }
}
// =============================================================== ambiente vivo de los mapas
// todo se calcula a partir de la posición y del tiempo, así se ve igual en todos los equipos sin enviar nada
function cellRnd(i, j, k) { let h = ((i * 73856093) ^ (j * 19349663) ^ (k * 83492791)) >>> 0; return () => { h = (Math.imul(h, 1103515245) + 12345) >>> 0; return (h >>> 8) / 16777216; }; }
const BIOME_SEED = k => { let h = 7; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) | 0; return h; };
function forCells(cx, cy, C, pad, fn) {
  const i0 = Math.floor((cx - pad) / C), i1 = Math.floor((cx + VW + pad) / C), j0 = Math.floor((cy - pad) / C), j1 = Math.floor((cy + VH + pad) / C), bs = BIOME_SEED(curBiome + (curBiome === 'agencia' ? curEra : ''));
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { if (i < 0 || j < 0 || i * C > WORLD.w || j * C > WORLD.h) continue; fn(i * C, j * C, cellRnd(i, j, bs)); }
}
// manchas grandes en el suelo para que no se note la repetición
function groundBlobs(cx, cy) {
  const B = BIOMES[curBiome] || BIOMES.bosque; if (!B.patches || curBiome === 'agencia' || OPT.fx === 'bajo') return;
  forCells(cx, cy, 700, 500, (x, y, r) => {
    for (let k = 0; k < 2; k++) {
      const px = x + r() * 700, py = y + r() * 700, rr = 220 + r() * 300, col = r() < 0.5 ? B.patches[0] : B.patches[1], al = 0.18 + r() * 0.2;
      const g = ctx.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2);
    }
    if (curBiome === 'bosque' && r() < 0.5) {   // senderos de tierra
      ctx.strokeStyle = 'rgba(92,64,38,.28)'; ctx.lineWidth = 34; ctx.lineCap = 'round';
      let px = x + r() * 700, py = y + r() * 700, a = r() * TAU; ctx.beginPath(); ctx.moveTo(px, py);
      for (let s2 = 0; s2 < 8; s2++) { a += (r() - 0.5) * 0.8; px += Math.cos(a) * 90; py += Math.sin(a) * 90; ctx.lineTo(px, py); } ctx.stroke();
    }
    if (curBiome === 'reino' && r() < 0.6) {   // caminos de baldosas
      ctx.fillStyle = 'rgba(234,179,8,.35)'; let px = x + r() * 600, py = y + r() * 600; const hz = r() < 0.5;
      for (let s2 = 0; s2 < 10; s2++) { ctx.fillRect(px, py, 36, 36); ctx.strokeStyle = 'rgba(120,80,10,.4)'; ctx.lineWidth = 2; ctx.strokeRect(px, py, 36, 36); if (hz) px += 40; else py += 40; }
    }
    if (curBiome === 'cementerio' && r() < 0.5) {   // caminos de piedra
      ctx.fillStyle = 'rgba(80,70,100,.45)'; let px = x + r() * 600, py = y + r() * 600, a = r() * TAU;
      for (let s2 = 0; s2 < 12; s2++) { ctx.beginPath(); ctx.ellipse(px, py, 16, 11, a, 0, TAU); ctx.fill(); a += (r() - 0.5) * 0.5; px += Math.cos(a) * 34; py += Math.sin(a) * 34; }
    }
    if (curBiome === 'estrella' && r() < 0.7) {   // líneas de luz del suelo
      const px = x + r() * 700, py = y + r() * 700, hz = r() < 0.5, L = 200 + r() * 300, pulse = 0.25 + 0.2 * Math.sin(game.t * 3 + px);
      ctx.fillStyle = `rgba(96,165,250,${pulse})`; if (hz) ctx.fillRect(px, py, L, 4); else ctx.fillRect(px, py, 4, L);
    }
    if (curBiome === 'nave' && r() < 0.6) {   // franjas de peligro y charcos
      const px = x + r() * 700, py = y + r() * 700;
      ctx.save(); ctx.translate(px, py); ctx.fillStyle = 'rgba(250,204,21,.22)'; for (let k = 0; k < 8; k++) ctx.fillRect(k * 22, 0, 11, 14); ctx.restore();
      if (r() < 0.5) { ctx.fillStyle = 'rgba(132,204,22,.12)'; ctx.beginPath(); ctx.ellipse(px + 200, py + 120, 50, 26, r(), 0, TAU); ctx.fill(); }
    }
  });
}
// cosas pegadas al suelo: niebla, sombras de nubes
function drawAmbientGround(cx, cy) {
  const t = game.t;
  ctx.save(); ctx.translate(-cx, -cy);
  if (curBiome === 'reino' || curBiome === 'cubos' || curBiome === 'bosque') {   // sombras de nubes que pasan
    forCells(cx - t * 30, cy - t * 12, 900, 400, (x, y, r) => {
      if (r() < 0.35) return;
      const px = x + r() * 900 + t * 30, py = y + r() * 900 + t * 12, w = 160 + r() * 160;
      ctx.fillStyle = curBiome === 'bosque' ? 'rgba(0,0,0,.08)' : 'rgba(0,0,0,.1)';
      if (curBiome === 'cubos') { ctx.fillRect(px - w, py - w * 0.4, w * 2, w * 0.8); ctx.fillRect(px - w * 0.6, py - w * 0.7, w * 1.2, w * 0.4); }
      else { for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(px + (k - 1.5) * w * 0.45, py + Math.sin(k * 2) * 20, w * 0.45, w * 0.3, 0, 0, TAU); ctx.fill(); } }
    });
  }
  if (curBiome === 'cementerio' || curBiome === 'pantano') {   // niebla baja que se mueve
    forCells(cx - t * 20, cy, 600, 300, (x, y, r) => {
      for (let k = 0; k < 2; k++) {
        const px = x + r() * 600 + t * 20, py = y + r() * 600 + Math.sin(t * 0.4 + x) * 20, rr = 140 + r() * 120;
        const g = ctx.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, curBiome === 'pantano' ? 'rgba(170,200,160,.16)' : 'rgba(180,160,220,.18)'); g.addColorStop(1, 'rgba(180,160,220,0)');
        ctx.fillStyle = g; ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2);
      }
    });
  }
  if (curBiome === 'nave' && mapWalls.length) {   // lucecitas en los mamparos
    for (const w of mapWalls) {
      if (w.door || w.x > cx + VW || w.y > cy + VH || w.x + w.w < cx || w.y + w.h < cy) continue;
      const hz = w.w > w.h, L = hz ? w.w : w.h;
      for (let d = 30; d < L; d += 120) { const on = Math.sin(t * 3 + d * 0.1 + w.x) > 0.3; ctx.fillStyle = on ? ((d / 120 | 0) % 3 ? '#4ade80' : '#ef4444') : '#1f2937'; const lx = hz ? w.x + d : w.x + w.w / 2, ly = hz ? w.y + w.h / 2 : w.y + d; ctx.beginPath(); ctx.arc(lx, ly, 3, 0, TAU); ctx.fill(); }
    }
  }
  ctx.restore();
}
// cosas que vuelan: mariposas, murciélagos, hojas, monedas, remolinos de arena...
function drawAmbientAir(cx, cy) {
  const t = game.t, B = curBiome;
  if (OPT.fx === 'bajo') return;
  ctx.save(); ctx.translate(-cx, -cy);
  forCells(cx, cy, 500, 120, (x, y, r) => {
    if (B === 'bosque') {
      for (let k = 0; k < 2; k++) {   // mariposas
        const ax = x + r() * 500, ay = y + r() * 500, ph = r() * 9, col = ['#f9a8d4', '#fde047', '#93c5fd', '#fdba74'][Math.floor(r() * 4)];
        const px = ax + Math.sin(t * 0.7 + ph) * 60, py = ay + Math.sin(t * 1.1 + ph * 2) * 40, fl = Math.abs(Math.sin(t * 16 + ph)) * 5 + 1;
        ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(px - 3, py, fl, 4, 0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(px + 3, py, fl, 4, -0.4, 0, TAU); ctx.fill();
      }
      for (let k = 0; k < 3; k++) {   // hojas cayendo
        const ax = x + r() * 500, ph = r() * 20, py = y + ((t * 30 + ph * 40) % 500), px = ax + Math.sin(t + ph) * 30;
        ctx.save(); ctx.translate(px, py); ctx.rotate(t * 2 + ph); ctx.fillStyle = r() < 0.5 ? '#65a30d' : '#ca8a04'; ctx.beginPath(); ctx.ellipse(0, 0, 4, 2, 0, 0, TAU); ctx.fill(); ctx.restore();
      }
      if (r() < 0.35) {   // rayos de luz entre los árboles
        const px = x + r() * 500, py = y + r() * 500, al = 0.06 + 0.04 * Math.sin(t * 0.8 + px);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(px, py); ctx.rotate(-0.6);
        const g = ctx.createLinearGradient(0, -160, 0, 160); g.addColorStop(0, 'rgba(254,249,195,0)'); g.addColorStop(0.5, `rgba(254,249,195,${al})`); g.addColorStop(1, 'rgba(254,249,195,0)');
        ctx.fillStyle = g; ctx.fillRect(-30, -160, 60, 320); ctx.restore();
      }
    } else if (B === 'cementerio') {
      if (r() < 0.7) {   // murciélagos
        const ax = x + r() * 500, ay = y + r() * 500, ph = r() * 9, R = 50 + r() * 70;
        const px = ax + Math.cos(t * 1.4 + ph) * R, py = ay + Math.sin(t * 2.1 + ph) * R * 0.6, fl = Math.sin(t * 18 + ph);
        ctx.fillStyle = '#0b0712'; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px - 8, py - 6 - fl * 5, px - 15, py - fl * 3); ctx.quadraticCurveTo(px - 8, py + 1, px, py + 3); ctx.quadraticCurveTo(px + 8, py + 1, px + 15, py - fl * 3); ctx.quadraticCurveTo(px + 8, py - 6 - fl * 5, px, py); ctx.fill();
        ctx.fillStyle = '#f97316'; ctx.fillRect(px - 2, py - 1, 1.5, 1.5); ctx.fillRect(px + 1, py - 1, 1.5, 1.5);
      }
      if (r() < 0.4) {   // fantasmitas
        const px = x + r() * 500 + Math.sin(t * 0.5 + x) * 40, py = y + r() * 500 + Math.sin(t * 0.9 + y) * 20, al = 0.25 + 0.2 * Math.sin(t * 2 + x);
        ctx.fillStyle = `rgba(226,232,240,${al})`; ctx.beginPath(); ctx.arc(px, py, 9, Math.PI, 0); ctx.lineTo(px + 9, py + 10); for (let k = 0; k < 3; k++) ctx.lineTo(px + 6 - k * 6, py + 7 + (k % 2) * 3); ctx.lineTo(px - 9, py + 10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = `rgba(17,24,39,${al * 2})`; ctx.fillRect(px - 4, py - 2, 2, 3); ctx.fillRect(px + 2, py - 2, 2, 3);
      }
    } else if (B === 'desierto') {
      if (r() < 0.3) {   // remolino de arena
        const px = x + r() * 500 + Math.sin(t * 0.3 + x) * 80, py = y + r() * 500 + Math.cos(t * 0.25 + y) * 60;
        for (let k = 0; k < 16; k++) { const a = t * 6 + k * 0.7, rr = 4 + k * 2.2; ctx.fillStyle = `rgba(214,179,122,${0.5 - k * 0.025})`; ctx.fillRect(px + Math.cos(a) * rr, py + Math.sin(a) * rr * 0.6 - k * 2, 3, 3); }
      }
      if (r() < 0.25) {   // sombra de un pájaro que planea
        const ax = x + r() * 500, ay = y + r() * 500, a = t * 0.6 + r() * 6, px = ax + Math.cos(a) * 120, py = ay + Math.sin(a) * 80;
        ctx.save(); ctx.translate(px, py); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = 'rgba(60,40,20,.25)'; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(0, -8, 22, 0); ctx.quadraticCurveTo(0, -2, -22, 0); ctx.fill(); ctx.restore();
      }
    } else if (B === 'nieve') {
      if (r() < 0.5) { const px = x + r() * 500, py = y + r() * 500, tw = Math.max(0, Math.sin(t * 3 + px * 0.1)); if (tw > 0.8) { ctx.fillStyle = `rgba(255,255,255,${(tw - 0.8) * 4})`; ctx.fillRect(px - 1, py - 4, 2, 8); ctx.fillRect(px - 4, py - 1, 8, 2); } }
    } else if (B === 'reino') {
      if (r() < 0.6) {   // monedas que giran flotando
        const px = x + r() * 500, py = y + r() * 500 + Math.sin(t * 2 + x) * 5, w = Math.abs(Math.cos(t * 4 + px)) * 7 + 1;
        ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(px, py + 16, 6, 2.5, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#a16207'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(px, py, w, 9, 0, 0, TAU); ctx.fill(); ctx.stroke();
      }
      if (r() < 0.5) { const ax = x + r() * 500, ay = y + r() * 500, ph = r() * 9, px = ax + Math.sin(t * 0.7 + ph) * 60, py = ay + Math.sin(t * 1.1 + ph * 2) * 40, fl = Math.abs(Math.sin(t * 16 + ph)) * 5 + 1; ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(px - 3, py, fl, 4, 0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(px + 3, py, fl, 4, -0.4, 0, TAU); ctx.fill(); }
    } else if (B === 'cubos') {
      if (r() < 0.5) {   // abejas cuadradas
        const ax = x + r() * 500, ay = y + r() * 500, ph = r() * 9, px = ax + Math.sin(t * 1.3 + ph) * 50, py = ay + Math.cos(t * 1.7 + ph) * 30;
        ctx.fillStyle = '#facc15'; ctx.fillRect(px - 5, py - 4, 10, 8); ctx.fillStyle = '#1c1917'; ctx.fillRect(px - 1, py - 4, 2, 8); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(px - 3, py - 8 - Math.abs(Math.sin(t * 30)) * 2, 6, 3);
      }
    } else if (B === 'estrella' || B === 'nave') {
      if (r() < 0.25) {   // drones de vigilancia con luz que barre
        const ax = x + r() * 500, ay = y + r() * 500, a = t * 0.5 + r() * 6, px = ax + Math.cos(a) * 90, py = ay + Math.sin(a) * 90;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = B === 'nave' ? 'rgba(250,204,21,.08)' : 'rgba(239,68,68,.08)'; ctx.beginPath(); ctx.moveTo(px, py); ctx.arc(px, py, 130, a + 1.2, a + 2); ctx.closePath(); ctx.fill(); ctx.restore();
        ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(px, py, 8, 0, TAU); ctx.fill(); ctx.fillStyle = Math.sin(t * 8) > 0 ? '#ef4444' : '#7f1d1d'; ctx.beginPath(); ctx.arc(px, py, 3, 0, TAU); ctx.fill();
      }
    } else if (B === 'agencia') {
      if (r() < 0.6) {   // partículas de tiempo y relojes que flotan
        const px = x + r() * 500 + Math.sin(t * 0.6 + x) * 20, py = y + r() * 500 - ((t * 15 + r() * 300) % 60);
        ctx.strokeStyle = 'rgba(251,146,60,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(px, py, 8, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(t * 2 + x) * 6, py + Math.sin(t * 2 + x) * 6); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(t * 0.2) * 4, py + Math.sin(t * 0.2) * 4); ctx.stroke();
      }
    } else if (B === 'cristal') {
      if (r() < 0.6) { const px = x + r() * 500, py = y + r() * 500, tw = Math.max(0, Math.sin(t * 2.5 + px)); if (tw > 0.7) { ctx.fillStyle = `rgba(233,213,255,${(tw - 0.7) * 3})`; ctx.fillRect(px - 1, py - 5, 2, 10); ctx.fillRect(px - 5, py - 1, 10, 2); } }
    }
  });
  if (B === 'nieve' && cy < 900) {   // aurora sobre el Muro
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      ctx.beginPath(); ctx.moveTo(cx - 50, 380);
      for (let px = cx - 50; px <= cx + VW + 50; px += 40) ctx.lineTo(px, 330 + k * 30 + Math.sin(px * 0.004 + t * 0.6 + k) * 40);
      ctx.lineTo(cx + VW + 50, 60); ctx.lineTo(cx - 50, 60); ctx.closePath();
      ctx.fillStyle = ['rgba(74,222,128,.07)', 'rgba(56,189,248,.06)', 'rgba(192,132,252,.06)'][k]; ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}
// animaciones de algunos decorados
const PROP_ANIM = { firepit: 1, barrelfire: 1, pumpkin: 1, vent: 1, console: 1, water: 1, lavapool: 1, lava: 1, egg: 1, spice: 1, swordped: 1, qblock: 1, holo: 1, turret: 1, crystal: 1, bigmush: 1, flagpole: 1 };
function propAnim(p, x, y, S) {
  const t = game.t + p.x * 0.01, k = p.kind;
  if (k === 'barrelfire' || k === 'firepit') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const fy = ((t * 60 + i * 9) % 26); ctx.fillStyle = `rgba(${255},${140 + i * 25},40,${0.7 - fy / 40})`; ctx.beginPath(); ctx.arc(x + Math.sin(t * 7 + i) * 4, y - 6 - fy, 6 - fy / 6, 0, TAU); ctx.fill(); } ctx.restore(); }
  else if (k === 'pumpkin' && p.v % 2 === 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(253,224,71,${0.25 + 0.2 * Math.sin(t * 11) * Math.sin(t * 4)})`; ctx.beginPath(); ctx.arc(x, y, 9 * p.s, 0, TAU); ctx.fill(); ctx.restore(); }
  else if (k === 'vent') { for (let i = 0; i < 3; i++) { const f = ((t * 0.7 + i / 3) % 1); ctx.fillStyle = `rgba(203,213,225,${0.25 * (1 - f)})`; ctx.beginPath(); ctx.arc(x + Math.sin(t + i) * 6, y - f * 50, 8 + f * 18, 0, TAU); ctx.fill(); } }
  else if (k === 'console') { for (let i = 0; i < 6; i++) { const on = Math.sin(t * (3 + i) + i * 2) > 0; if (!on) continue; ctx.fillStyle = ['#ef4444', '#facc15', '#22c55e'][i % 3]; ctx.beginPath(); ctx.arc(x + (8 + (i % 2) * 6) * p.s, y + (-6 + Math.floor(i / 2) * 6) * p.s, 2.2, 0, TAU); ctx.fill(); } }
  else if (k === 'water' || k === 'lavapool' || k === 'lava') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const px = x + Math.sin(t * 0.8 + i * 2) * S * 0.2, py = y + Math.cos(t * 0.6 + i * 3) * S * 0.15; ctx.fillStyle = k === 'water' ? 'rgba(191,219,254,.25)' : 'rgba(254,240,138,.35)'; if (k === 'water') ctx.fillRect(px - 6, py - 2, 12, 3); else { ctx.beginPath(); ctx.arc(px, py, 2 + Math.abs(Math.sin(t * 3 + i)) * 4, 0, TAU); ctx.fill(); } } ctx.restore(); }
  else if (k === 'egg') { const pu = 0.5 + 0.5 * Math.sin(t * 2); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(132,204,22,${0.12 * pu})`; ctx.beginPath(); ctx.arc(x, y, 18 * (1 + pu * 0.1), 0, TAU); ctx.fill(); ctx.restore(); }
  else if (k === 'spice' || k === 'crystal') { const tw = Math.max(0, Math.sin(t * 4)); if (tw > 0.6) { ctx.fillStyle = k === 'spice' ? `rgba(255,237,213,${(tw - 0.6) * 2})` : `rgba(243,232,255,${(tw - 0.6) * 2})`; ctx.fillRect(x - 1, y - 7, 2, 14); ctx.fillRect(x - 7, y - 1, 14, 2); } }
  else if (k === 'swordped') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const f = ((t * 0.5 + i / 3) % 1); ctx.fillStyle = `rgba(191,219,254,${0.6 * (1 - f)})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.4) * 24, y - f * 60, 2, 0, TAU); ctx.fill(); } const g = ctx.createLinearGradient(0, y - 220, 0, y); g.addColorStop(0, 'rgba(254,249,195,0)'); g.addColorStop(1, 'rgba(254,249,195,.14)'); ctx.fillStyle = g; ctx.fillRect(x - 40, y - 220, 80, 220); ctx.restore(); }
  else if (k === 'qblock' && p.v !== 9) { const sh = (t * 0.8) % 2; if (sh < 0.3) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x - 18 * p.s + sh * 100 * p.s, y - 18 * p.s, 6, 36 * p.s); ctx.restore(); } }
  else if (k === 'holo') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(103,232,249,${0.3 + 0.2 * Math.sin(t * 5)})`; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x, y, 8 + i * 6 + Math.sin(t * 3) * 2, t + i, t + i + 2); ctx.stroke(); } ctx.restore(); }
  else if (k === 'turret') { ctx.fillStyle = Math.sin(t * 6) > 0 ? '#ef4444' : '#450a0a'; ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); }
  else if (k === 'bigmush' && p.v % 2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(147,197,253,${0.15 + 0.1 * Math.sin(t * 2)})`; ctx.beginPath(); ctx.arc(x, y, 18 * p.s, 0, TAU); ctx.fill(); ctx.restore(); }
  else if (k === 'flagpole') { ctx.save(); ctx.translate(x, y); const w = Math.sin(t * 4) * 6; ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.moveTo(5, -2); ctx.quadraticCurveTo(40, -24 + w, 72, -26 + w); ctx.lineTo(72, 22 + w); ctx.quadraticCurveTo(40, 20 + w, 5, 2); ctx.fill(); ctx.restore(); }
}
// luz de algunos decorados: [radio, color, parpadeo]
const PROP_LIGHT = { firepit: [190, '255,120,30', 0.35], pumpkin: [90, '255,140,40', 0.5], barrelfire: [170, '255,120,30', 0.35], lamp: [190, '255,230,150', 0], console: [80, '80,220,140', 0.15], bigmush: [110, '110,170,255', 0.1],
  lava: [160, '255,110,30', 0.25], lavapool: [140, '255,110,30', 0.25], crystal: [130, '200,150,255', 0.1], swordped: [210, '150,190,255', 0.1], egg: [60, '130,220,60', 0.4], holo: [110, '80,200,255', 0.2],
  crookhouse: [110, '250,210,80', 0.1], cryo: [90, '120,190,255', 0], turret: [50, '255,60,60', 0.6], tower: [90, '255,140,40', 0.3], spice: [50, '255,150,60', 0.2], mushroom: [70, '190,242,100', 0.2] };
// ---------- luciérnagas y motas de ambiente
let motes = [];
function updateMotes(dt) {
  while (motes.length < 45) motes.push({ x: cam.x + rand(0, VW), y: cam.y + rand(0, VH), vx: rand(-12, 12), vy: rand(-12, 12), ph: Math.random() * TAU });
  for (const m of motes) {
    m.ph += dt * 2; m.x += m.vx * dt + Math.cos(m.ph) * 8 * dt; m.y += m.vy * dt + Math.sin(m.ph * 0.7) * 8 * dt;
    if (m.x < cam.x - 50 || m.x > cam.x + VW + 50 || m.y < cam.y - 50 || m.y > cam.y + VH + 50) { m.x = cam.x + rand(0, VW); m.y = cam.y + rand(0, VH); }
  }
}
function drawMotes(cx, cy) {
  const kind = (BIOMES[curBiome] || BIOMES.bosque).mote;
  const col = { firefly: '#d9f99d', sand: '#fde68a', snow: '#ffffff', wisp: curBiome === 'cristal' ? '#e9d5ff' : curBiome === 'cementerio' ? '#fdba74' : '#86efac', ember: '#fb923c', rain: '#93c5fd', dust: '#cbd5e1' }[kind];
  if (kind === 'none') return;
  if (kind === 'rain') {   // lluvia en la ciudad
    ctx.save(); ctx.strokeStyle = 'rgba(147,197,253,.35)'; ctx.lineWidth = 1.2;
    for (const m of motes) { const x = ((m.x - cx - game.t * 60) % (VW + 40) + VW + 40) % (VW + 40) - 20, y = ((m.y - cy + game.t * 520) % (VH + 40) + VH + 40) % (VH + 40) - 20; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14); ctx.stroke(); }
    ctx.restore(); return;
  }
  ctx.save(); ctx.globalCompositeOperation = kind === 'snow' || kind === 'sand' ? 'source-over' : 'lighter';
  for (const m of motes) {
    let x = m.x - cx, y = m.y - cy;
    if (kind === 'snow') { y = ((m.y + game.t * 40 - cy) % (VH + 40) + VH + 40) % (VH + 40) - 20; x += Math.sin(m.ph) * 10; }
    else if (kind === 'ember') { y = ((m.y - game.t * 50 - cy) % (VH + 40) + VH + 40) % (VH + 40) - 20; }
    else if (kind === 'sand') { x = ((m.x + game.t * 70 - cx) % (VW + 40) + VW + 40) % (VW + 40) - 20; }
    const a = 0.35 + 0.35 * Math.sin(m.ph * 2.3);
    ctx.globalAlpha = (kind === 'snow' ? 0.8 : a) * 0.25; ctx.fillStyle = col; circle(x, y, kind === 'snow' ? 4 : 6); ctx.fill();
    ctx.globalAlpha = kind === 'snow' ? 0.85 : a; circle(x, y, kind === 'snow' ? 2.2 : 1.6); ctx.fill();
  }
  ctx.restore();
}

function drawGround(cx, cy) {
  if (!groundPatterns[curBiome]) makeGround();
  const groundPattern = groundPatterns[curBiome];
  ctx.fillStyle = '#07090c';
  ctx.fillRect(0, 0, VW, VH);
  ctx.save();
  ctx.translate(-cx, -cy);
  ctx.fillStyle = groundPattern;
  const x0 = Math.max(0, cx), y0 = Math.max(0, cy);
  ctx.fillRect(x0, y0, Math.min(WORLD.w, cx + VW) - x0, Math.min(WORLD.h, cy + VH) - y0);
  groundBlobs(cx, cy);
  if (mapRooms) for (const rm of mapRooms) {   // suelo de cada sala según su época
    if (rm.x > cx + VW || rm.y > cy + VH || rm.x + rm.w < cx || rm.y + rm.h < cy) continue;
    const E = ERAS[rm.era], x1 = Math.max(0, rm.x), y1 = Math.max(0, rm.y), x2 = Math.min(WORLD.w, rm.x + rm.w), y2 = Math.min(WORLD.h, rm.y + rm.h);
    ctx.fillStyle = E.floor; ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
    ctx.fillStyle = E.tile; ctx.globalAlpha = rm.era === 'futuro' ? 0.6 : 0.35;
    const ts = rm.era === 'futuro' ? 80 : rm.era === 'medieval' || rm.era === 'egipto' ? 60 : 40;
    for (let tx = Math.max(x1, Math.floor(cx / ts) * ts); tx < Math.min(x2, cx + VW); tx += ts) for (let ty = Math.max(y1, Math.floor(cy / ts) * ts); ty < Math.min(y2, cy + VH); ty += ts) {
      if (rm.era === 'futuro') { ctx.fillRect(tx, ty, ts, 1.5); ctx.fillRect(tx, ty, 1.5, ts); }
      else if (rm.era === 'oeste' || rm.era === 'oficina') { if (((tx / ts) + (ty / ts)) % 2 === 0) ctx.fillRect(tx, ty, ts, ts / 2); }
      else if ((Math.floor(tx / ts) + Math.floor(ty / ts)) % 2 === 0) ctx.fillRect(tx + 1, ty + 1, ts - 2, ts - 2);
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  // manchas de los enemigos caídos
  for (const d of decals) {
    const x = d.x - cx, y = d.y - cy;
    if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40) continue;
    ctx.globalAlpha = 0.45 * (1 - d.t / 30);
    ctx.fillStyle = d.color;
    ctx.beginPath(); ctx.ellipse(x, y, d.r, d.r * 0.65, d.rot, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x + Math.cos(d.rot) * d.r * 1.2, y + Math.sin(d.rot) * d.r * 0.9, d.r * 0.25, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,255,255,.025)'; ctx.lineWidth = 1;
  ctx.beginPath();
  const gs = 80;
  for (let x = Math.ceil(Math.max(0, cx) / gs) * gs; x <= Math.min(WORLD.w, cx + VW); x += gs) { ctx.moveTo(x - cx + 0.5, Math.max(0, -cy)); ctx.lineTo(x - cx + 0.5, Math.min(VH, WORLD.h - cy)); }
  for (let y = Math.ceil(Math.max(0, cy) / gs) * gs; y <= Math.min(WORLD.h, cy + VH); y += gs) { ctx.moveTo(Math.max(0, -cx), y - cy + 0.5); ctx.lineTo(Math.min(VW, WORLD.w - cx), y - cy + 0.5); }
  ctx.stroke();
  ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4; ctx.globalAlpha = 0.55;
  ctx.strokeRect(-cx, -cy, WORLD.w, WORLD.h);
  ctx.globalAlpha = 1;
}
function drawArena(cx, cy) {
  const a = game.arena; if (!a) return;
  const x = a.x - cx, y = a.y - cy;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.5)';
  ctx.beginPath(); ctx.rect(0, 0, VW, VH); ctx.arc(x, y, a.r, 0, TAU, true); ctx.fill();
  ctx.strokeStyle = 'rgba(167,139,250,.35)'; ctx.lineWidth = 18; circle(x, y, a.r); ctx.stroke();
  ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = 3; ctx.setLineDash([22, 14]); ctx.lineDashOffset = -game.t * 40;
  circle(x, y, a.r); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawZone(z, cx, cy) {
  const x = z.x - cx, y = z.y - cy, f = z.t / z.life, fade = Math.min(1, (z.life - z.t) * 2);
  if (x < -z.r - 40 || y < -z.r - 40 || x > VW + z.r + 40 || y > VH + z.r + 40) return;
  if (z.type === 'dekuSmash') { drawDekuSmash(z, x, y); return; }
  if (z.type === 'chaosSpin') { drawChaosSpin(z, x, y); return; }
  ctx.save();
  if (z.type === 'smoke') {
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 + z.t * 0.4, rr = z.r * (0.45 + 0.25 * Math.sin(i * 2.1 + z.t));
      ctx.globalAlpha = 0.33 * fade; ctx.fillStyle = i % 2 ? '#6b7280' : '#9ca3af';
      circle(x + Math.cos(a) * rr, y + Math.sin(a) * rr, z.r * 0.45); ctx.fill();
    }
  } else if (z.type === 'spikes') {   // púas blancas de seda clavadas en el suelo, unidas por hilos
    ctx.globalAlpha = 0.18 * fade; ctx.fillStyle = '#e2e8f0'; circle(x, y, z.r); ctx.fill();
    ctx.globalAlpha = 0.5 * fade; ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 0.8; ctx.beginPath(); for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = z.r * (0.2 + (i % 5) * 0.17); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.stroke();
    ctx.globalAlpha = 0.95 * fade; ctx.fillStyle = '#f8fafc';
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4, rr = z.r * (0.2 + (i % 5) * 0.17), sx = x + Math.cos(a) * rr, sy = y + Math.sin(a) * rr;
      ctx.beginPath(); ctx.moveTo(sx - 5, sy + 4); ctx.lineTo(sx, sy - 9); ctx.lineTo(sx + 5, sy + 4); ctx.closePath(); ctx.fill();
    }
  } else if (z.type === 'portal') {
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade;
    ctx.fillStyle = 'rgba(232,121,249,.25)'; circle(x, y, z.r); ctx.fill();
    ctx.strokeStyle = '#f0abfc'; ctx.lineWidth = 3; circle(x, y, z.r); ctx.stroke();
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2; for (let k = 0; k < 8; k++) { const aa = k * TAU / 8 + z.t * 5; ctx.beginPath(); ctx.arc(x, y, z.r + 5, aa, aa + 0.3); ctx.stroke(); }
  } else if (z.type === 'ice') {
    ctx.globalAlpha = 0.35 * fade; ctx.fillStyle = '#a5f3fc'; circle(x, y, z.r); ctx.fill();
    ctx.globalAlpha = 0.9 * fade; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2;
    for (let k = 0; k < 6; k++) { const aa = k * TAU / 6; ctx.beginPath(); ctx.moveTo(x + Math.cos(aa) * z.r * 0.2, y + Math.sin(aa) * z.r * 0.2); ctx.lineTo(x + Math.cos(aa) * z.r * 0.9, y + Math.sin(aa) * z.r * 0.9); ctx.stroke(); }
    circle(x, y, z.r); ctx.stroke();
  } else if (z.type === 'domain') {
    const shrine = z.kind === 'shrine', op = Math.min(1, z.t * 3, (z.life - z.t) * 2);
    ctx.globalAlpha = 0.55 * op; ctx.fillStyle = shrine ? '#2a0a0a' : z.kind === 'frames' ? '#0b0a24' : '#0b1026'; circle(x, y, z.r); ctx.fill();
    if (z.kind === 'frames') {   // dentro: tiras de película de cristal
      ctx.globalAlpha = 0.5 * op; ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 1.5;
      for (let k = 0; k < 10; k++) { const a = z.seed + k * 0.63 + z.t * 0.2, rr = z.r * (0.25 + (k % 4) * 0.18); ctx.save(); ctx.translate(x + Math.cos(a) * rr, y + Math.sin(a) * rr); ctx.rotate(a); ctx.fillStyle = 'rgba(186,230,253,.15)'; ctx.fillRect(-18, -24, 36, 48); ctx.strokeRect(-18, -24, 36, 48); ctx.restore(); }
    }
    ctx.globalCompositeOperation = 'lighter';
    if (shrine) { ctx.globalAlpha = 0.5 * op; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1.5; for (let i = 0; i < 14; i++) { const a = z.seed + i * 1.7 + z.t * 0.3, r0 = z.r * (0.2 + (i % 5) * 0.15); ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a + 0.4) * (r0 + 40), y + Math.sin(a + 0.4) * (r0 + 40)); ctx.stroke(); } }
    else { for (let i = 0; i < 40; i++) { const a = z.seed + i * 2.4, r0 = z.r * ((i * 0.618) % 1); ctx.globalAlpha = op * (0.4 + 0.4 * Math.sin(game.t * 3 + i)); ctx.fillStyle = i % 3 ? '#e0e7ff' : '#93c5fd'; circle(x + Math.cos(a + z.t * 0.1) * r0, y + Math.sin(a + z.t * 0.1) * r0, 1.5 + (i % 3)); ctx.fill(); } }
    ctx.globalAlpha = op; ctx.strokeStyle = shrine ? '#f87171' : '#93c5fd'; ctx.lineWidth = 5; circle(x, y, z.r); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.setLineDash([12, 8]); ctx.lineDashOffset = -game.t * 40; circle(x, y, z.r - 10); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalCompositeOperation = 'source-over';
    drawCracks(x, y, z, shrine ? '#fecaca' : '#e0e7ff');
  } else if (z.type === 'block') {
    const cols = [['#8b5a2b', '#6b4423', '#4ade80'], ['#9ca3af', '#6b7280'], ['#e5e7eb', '#9ca3af'], ['#1e1b4b', '#4c1d95'], ['#3f3f46', '#18181b']][z.mat] || ['#9ca3af', '#6b7280'];
    const h = 20, pop = Math.min(1, z.t * 8);
    ctx.translate(x, y); ctx.scale(pop, pop);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-h + 4, -h + 5, h * 2, h * 2);
    // vista desde arriba: la cara de arriba (hierba en la tierra) y una franja de la cara de delante para que tenga volumen
    const top = z.mat === 0 ? ['#4f9a2f', '#3f7f24', '#62b33c'] : [cols[0], cols[1], shade(cols[0], 0.15)];
    const fh = 7;
    ctx.fillStyle = z.mat === 0 ? '#6b4423' : shade(cols[0], -0.35); ctx.fillRect(-h, h - fh, h * 2, fh);   // cara de delante
    if (z.mat === 0) { ctx.fillStyle = '#4ade80'; for (let i = 0; i < 8; i++) if ((i * 7 + (z.seed || 0) * 10) % 3 < 1.5) ctx.fillRect(-h + i * 5, h - fh, 5, 2); }
    ctx.fillStyle = top[0]; ctx.fillRect(-h, -h, h * 2, h * 2 - fh);
    let sd = (z.seed || 1) * 1000;
    const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
    for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? top[1] : top[2]; ctx.fillRect(-h + Math.floor(rnd() * 8) * 5, -h + Math.floor(rnd() * 6) * 5, 5, 5); }
    if (z.mat === 3) { ctx.fillStyle = 'rgba(168,85,247,.5)'; for (let i = 0; i < 3; i++) ctx.fillRect(-h + Math.floor(rnd() * 7) * 5, -h + Math.floor(rnd() * 7) * 5, 5, 5); }
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 2; ctx.strokeRect(-h + 1, -h + 1, h * 2 - 2, h * 2 - 2);
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(-h, -h, h * 2, 3); ctx.fillRect(-h, -h, 3, h * 2);
    const dmg = 1 - Math.max(0, z.hp) / z.maxHp;
    if (dmg > 0.1) { ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.lineWidth = 2; const n = Math.ceil(dmg * 5); for (let i = 0; i < n; i++) { const a0 = (z.seed || 0) + i * 2.3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * 9, Math.sin(a0) * 9); ctx.lineTo(Math.cos(a0 + 0.5) * 16, Math.sin(a0 + 0.5) * 16); ctx.stroke(); } }
  } else if (z.type === 'wormbite') {   // círculo rojo de aviso; luego la boca del gusano sale de la arena, muerde y se esconde
    const tt = z.t - z.delay; if (tt < 0) { ctx.restore(); return; }
    if (!z.bit) {
      const f2 = tt / z.warn, pul = 0.5 + 0.5 * Math.sin(z.t * (6 + f2 * 14));
      ctx.fillStyle = `rgba(220,38,38,${0.1 + f2 * 0.2})`; circle(x, y, z.r); ctx.fill();
      ctx.strokeStyle = `rgba(239,68,68,${0.6 + pul * 0.4})`; ctx.lineWidth = 4; circle(x, y, z.r); ctx.stroke();
      ctx.lineWidth = 2; circle(x, y, z.r * f2); ctx.stroke();
      ctx.strokeStyle = 'rgba(120,80,30,.5)'; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { const a = k + z.t * 2; ctx.beginPath(); ctx.arc(x, y, z.r * (0.3 + 0.1 * k), a, a + 1); ctx.stroke(); }   // la arena se agrieta
    } else {
      const up = tt - z.warn, s2 = up < 0.25 ? up / 0.25 : up < 0.9 ? 1 : Math.max(0, 1 - (up - 0.9) / 0.5), R = z.r * 1.05 * s2;
      ctx.fillStyle = 'rgba(80,50,20,.6)'; circle(x, y, z.r * 0.9); ctx.fill();   // el agujero
      if (R > 2) {
        ctx.fillStyle = '#8b6a43'; circle(x, y, R); ctx.fill(); ctx.strokeStyle = '#5b4228'; ctx.lineWidth = 6; ctx.stroke();   // cuerpo del gusano
        for (let k = 0; k < 3; k++) { ctx.strokeStyle = 'rgba(60,40,20,.45)'; ctx.lineWidth = 3; circle(x, y, R * (0.92 - k * 0.05)); ctx.stroke(); }
        const open = up < 0.45 ? 1 : Math.max(0.15, 1 - (up - 0.45) * 2.2);   // la boca se abre y se cierra al morder
        for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + z.seed2; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = '#a07a50'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R * 0.95, -0.95 * open - 0.1, 0.95 * open + 0.1 - 2.1 + 2.1); ctx.closePath(); ctx.restore(); }
        ctx.fillStyle = '#3b0d0d'; circle(x, y, R * 0.72 * open); ctx.fill(); ctx.fillStyle = '#7f1d1d'; circle(x, y, R * 0.45 * open); ctx.fill();   // garganta
        ctx.fillStyle = '#f5f5f4'; for (let ring = 0; ring < 3; ring++) { const rr = R * (0.72 - ring * 0.14) * open, n = 18 - ring * 4; for (let k = 0; k < n; k++) { const a = k * TAU / n + ring * 0.3; ctx.beginPath(); ctx.moveTo(x + Math.cos(a - 0.08) * rr, y + Math.sin(a - 0.08) * rr); ctx.lineTo(x + Math.cos(a) * (rr - 12 + ring * 2), y + Math.sin(a) * (rr - 12 + ring * 2)); ctx.lineTo(x + Math.cos(a + 0.08) * rr, y + Math.sin(a + 0.08) * rr); ctx.closePath(); ctx.fill(); } }   // anillos de dientes
      }
    }
  } else if (z.type === 'worm' || z.type === 'laser') {
    ctx.restore(); ctx.save();
    const cs = Math.cos(z.ang), sn = Math.sin(z.ang), sx = z.x - cx, sy = z.y - cy;
    if (z.t < z.warn) {   // aviso
      const f2 = z.t / z.warn;
      ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(z.t * (z.type === 'laser' ? 10 : 6)));
      ctx.strokeStyle = z.type === 'laser' ? '#ef4444' : '#a16207'; ctx.lineWidth = z.type === 'laser' ? 4 : 150 * f2 + 20;
      ctx.setLineDash(z.type === 'laser' ? [24, 14] : []); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + cs * z.len, sy + sn * z.len); ctx.stroke(); ctx.setLineDash([]);
      if (z.type === 'worm') { ctx.globalAlpha = 0.5; ctx.fillStyle = '#d6b37a'; for (let k = 0; k < 30; k++) { const d = Math.random() * z.len; circle(sx + cs * d + rand(-60, 60) * -sn, sy + sn * d + rand(-60, 60) * cs, rand(2, 5)); ctx.fill(); } }
    } else if (z.type === 'laser') {
      const fade2 = Math.min(1, (z.life - z.t) * 3);
      drawBeam(sx, sy, z.ang, z.len, 70, fade2, 'green');
    } else {   // gusano gigante
      const hd = Math.min(z.len, (z.t - z.warn) * 900), segs = 18;
      for (let k = segs; k >= 0; k--) {
        const d = hd - k * 40; if (d < 0) continue;
        const px2 = sx + cs * d, py2 = sy + sn * d, rr = 70 + Math.sin(k * 0.6) * 6 - k * 0.8;
        ctx.fillStyle = k % 2 ? '#8b6a3e' : '#9c7a4a'; circle(px2, py2, rr); ctx.fill();
        ctx.strokeStyle = 'rgba(60,40,20,.6)'; ctx.lineWidth = 3; circle(px2, py2, rr); ctx.stroke();
      }
      const hx = sx + cs * hd, hy = sy + sn * hd;
      ctx.fillStyle = '#3b0d0d'; circle(hx, hy, 58); ctx.fill();
      ctx.fillStyle = '#f5f5f4'; for (let k = 0; k < 24; k++) { const a = k * TAU / 24 + z.t; ctx.beginPath(); ctx.moveTo(hx + Math.cos(a) * 58, hy + Math.sin(a) * 58); ctx.lineTo(hx + Math.cos(a + 0.12) * 40, hy + Math.sin(a + 0.12) * 40); ctx.lineTo(hx + Math.cos(a + 0.24) * 58, hy + Math.sin(a + 0.24) * 58); ctx.fill(); }
      ctx.fillStyle = 'rgba(214,179,122,.6)'; for (let k = 0; k < 6; k++) { circle(hx + rand(-80, 80), hy + rand(-80, 80), rand(4, 10)); ctx.fill(); }
    }
  } else if (z.type === 'blizzard') {
    ctx.restore(); ctx.save();
    const a2 = Math.min(1, z.t, (z.life - z.t)) * 0.45;
    ctx.fillStyle = `rgba(226,232,240,${a2})`; ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let k = 0; k < 80; k++) { const px2 = ((k * 137 + game.t * 600) % (VW + 50)) - 25, py2 = ((k * 251 + game.t * 220 + k * k) % (VH + 50)) - 25; ctx.fillRect(px2, py2, 3, 3); }
  } else if (z.type === 'ibomb') {   // bomba de Isaac
    const bl = Math.floor(z.t * (z.t > 0.8 ? 16 : 6)) % 2;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 10, 14, 6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = bl ? '#7f1d1d' : '#1f2937'; circle(x, y, 13); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.3)'; circle(x - 4, y - 4, 4); ctx.fill();
    ctx.strokeStyle = '#a16207'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 6, y - 10); ctx.quadraticCurveTo(x + 12, y - 18, x + 8, y - 22); ctx.stroke(); ctx.fillStyle = '#fde047'; circle(x + 8, y - 23, 2.5 + Math.random() * 2); ctx.fill();
  } else if (z.type === 'mfoot') {   // el tacón de mamá: una pierna con zapato rojo de tacón que baja de lo alto y aplasta
    const tt = z.t - z.delay; if (tt < 0) { ctx.restore(); return; }
    const down = Math.min(1, tt / 0.6), up = z.hit ? Math.min(1, (tt - 0.6) / 0.6) : 0, lift = (1 - down) * 520 + up * 520;
    ctx.globalAlpha = 0.2 + down * 0.4 * (1 - up); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, y + 10, z.r * (0.4 + 0.6 * down), z.r * 0.35 * (0.4 + 0.6 * down), 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1; ctx.translate(x, y - lift); const sc = z.r / 120; ctx.scale(sc, sc);
    // pierna gordita que viene desde arriba de la pantalla (vista de lado, como en el juego)
    ctx.fillStyle = '#f2c9a8'; ctx.strokeStyle = '#a16207'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-60, -900); ctx.lineTo(-62, -150); ctx.quadraticCurveTo(-66, -60, -40, -40); ctx.lineTo(40, -40); ctx.quadraticCurveTo(62, -70, 56, -150); ctx.lineTo(60, -900); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(161,98,7,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, -300); ctx.quadraticCurveTo(0, -280, 30, -300); ctx.stroke();
    // zapato rojo de tacón de aguja
    ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-48, -50); ctx.lineTo(48, -50); ctx.quadraticCurveTo(110, -30, 120, 0); ctx.lineTo(-20, 0); ctx.quadraticCurveTo(-45, -15, -48, -50); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#991b1b'; ctx.beginPath(); ctx.moveTo(-48, -40); ctx.lineTo(-30, -40); ctx.lineTo(-40, 6); ctx.lineTo(-48, 6); ctx.closePath(); ctx.fill(); ctx.stroke();   // tacón
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(40, -34, 30, 6, 0.2, 0, TAU); ctx.fill();
  } else if (z.type === 'vent') {   // rejilla del impostor
    ctx.globalAlpha = Math.min(1, (z.life - z.t) * 2); ctx.fillStyle = '#374151'; ctx.fillRect(x - 22, y - 16, 44, 32); ctx.strokeStyle = '#111827'; ctx.lineWidth = 2; ctx.strokeRect(x - 22, y - 16, 44, 32);
    ctx.fillStyle = '#111827'; for (let k = 0; k < 5; k++) ctx.fillRect(x - 18, y - 12 + k * 6, 36, 3);
  } else if (z.type === 'mallow') {   // el hombre de malvavisco cae del cielo, aplasta y deja el suelo cubierto de nube pegajosa
    const fall = Math.min(1, z.t / 0.9), y2 = y - (1 - fall * fall) * 700, sq = z.hit ? Math.max(0.2, 1 - (z.t - 0.9) * 2.5) : 1, sc = 2.2;
    ctx.fillStyle = `rgba(0,0,0,${0.15 + fall * 0.35})`; ctx.beginPath(); ctx.ellipse(x, y + 10, 60 * fall + 20, 24 * fall + 8, 0, 0, TAU); ctx.fill();
    if (z.hit) { ctx.globalAlpha = Math.max(0, 1 - (z.t - 0.9) / 1.3); ctx.fillStyle = '#f8fafc'; for (let k = 0; k < 9; k++) { const a = k * 0.7; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 60, y + Math.sin(a) * 40, 34, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
    if (sq > 0.2) { ctx.save(); ctx.translate(x, y2); ctx.scale(sc * (2 - sq), sc * sq);
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, -10, 26, 22, 0, 0, TAU); ctx.fill(); ctx.stroke();   // cuerpo
      ctx.beginPath(); ctx.ellipse(0, -36, 14, 12, 0, 0, TAU); ctx.fill(); ctx.stroke();   // cabeza
      for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s2 * 28, -14, 8, 12, s2 * 0.3, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(s2 * 12, 12, 9, 8, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#1e3a8a'; ctx.fillRect(-12, -50, 24, 6); ctx.fillRect(-7, -58, 14, 8);   // gorro de marinero
      ctx.fillStyle = '#dc2626'; ctx.fillRect(-6, -26, 12, 4);   // pañuelo
      ctx.fillStyle = '#111'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.arc(s2 * 5, -38, 1.6, 0, TAU); ctx.fill(); } ctx.strokeStyle = '#111'; ctx.beginPath(); ctx.arc(0, -35, 4, 0.3, Math.PI - 0.3); ctx.stroke();
      ctx.restore(); }
  } else if (z.type === 'eng') {   // edificios del ingeniero
    ctx.globalAlpha = Math.min(1, fade * 2);
    if (z.kind === 'sentry' && z.robot) {   // robot de Mechamaru
      ctx.translate(x, y); ctx.rotate(z.ang || 0); hrect(-12, -14, 22, 28, '#64748b', '#1e293b', 2, 4); hcirc(-4, 0, 9, '#94a3b8', '#1e293b', 1.5); hrect(2, -2.5, 6, 5, '#ef4444'); for (const s2 of [-1, 1]) { hrect(4, s2 * 14 - 3, 18, 6, '#475569', '#1e293b', 1, 2); hcirc(22, s2 * 14, 3, '#7dd3fc'); }
    } else if (z.kind === 'sentry' && z.artifact) {   // artefacto de Claude: panelito naranja que dispara
      ctx.translate(x, y); ctx.rotate(z.t * 2); hrect(-13, -13, 26, 26, '#f5f0e8', '#d97757', 2, 5); ctx.rotate(-z.t * 2); ctx.strokeStyle = '#d97757'; ctx.lineWidth = 2.5; for (let k = 0; k < 6; k++) { const aa = k * Math.PI / 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(aa) * 8, Math.sin(aa) * 8); ctx.stroke(); }
    } else if (z.kind === 'sentry') {
      const sc = z.mini ? 0.7 : 1; ctx.translate(x, y); ctx.scale(sc, sc);
      ctx.strokeStyle = '#44403c'; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { const aa = k * TAU / 3 + 0.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(aa) * 20, Math.sin(aa) * 20); ctx.stroke(); }
      hcirc(0, 0, 11, '#b45309', '#451a03', 2); ctx.rotate(z.ang || 0); hrect(-8, -8, 18, 16, z.lvl >= 2 ? '#d97706' : '#f59e0b', '#451a03', 1.5, 3);
      if (z.lvl >= 2) { hrect(8, -7, 16, 4, '#57534e'); hrect(8, 3, 16, 4, '#57534e'); } else hrect(8, -2.5, 16, 5, '#57534e');
      if (z.lvl >= 3) { hrect(-6, -16, 12, 7, '#7f1d1d', '#451a03', 1, 2); hrect(-6, 9, 12, 7, '#7f1d1d', '#451a03', 1, 2); }
      hcirc(2, 0, 3, '#ef4444');
      if (!z.mini) { ctx.rotate(-(z.ang || 0)); ctx.fillStyle = '#fde68a'; ctx.font = 'bold 10px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Nv ' + z.lvl, 0, -24); }
    } else if (z.kind === 'disp') {
      ctx.fillStyle = 'rgba(74,222,128,.08)'; circle(x, y, z.r); ctx.fill(); ctx.strokeStyle = 'rgba(74,222,128,.35)'; ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -z.t * 20; circle(x, y, z.r); ctx.stroke(); ctx.setLineDash([]);
      hrect(x - 16, y - 20, 32, 40, '#b45309', '#451a03', 2, 3); hrect(x - 11, y - 14, 22, 12, '#fef3c7'); hrect(x - 2, y - 13, 4, 10, '#ef4444'); hrect(x - 7, y - 10, 14, 4, '#ef4444'); hrect(x - 11, y + 4, 22, 10, '#57534e');
      for (let k = 0; k < 3; k++) { const ph = (z.t * 0.8 + k / 3) % 1; ctx.globalAlpha = (1 - ph) * fade; ctx.fillStyle = '#4ade80'; ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('+', x + (k - 1) * 12, y - 24 - ph * 24); }
    } else if (z.kind === 'tele') {
      for (const [px, py, on] of [[x, y, 1], [z.x2 - cx, z.y2 - cy, 0]]) { hcirc(px, py, 24, '#44403c', '#1c1917', 2); hcirc(px, py, 17, '#78716c'); ctx.save(); ctx.translate(px, py); ctx.rotate(z.t * (on ? 6 : -6)); ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(0, 0, 12, k * TAU / 3, k * TAU / 3 + 1.2); ctx.stroke(); } ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3 + 0.2 * Math.sin(z.t * 6); hcirc(px, py, 15, '#fbbf24'); ctx.restore(); ctx.fillStyle = '#fde68a'; ctx.font = 'bold 9px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(on ? 'ENTRADA' : 'SALIDA', px, py - 28); }
    }
  } else if (z.type === 'mine') {   // mina de la bola demoledora
    hcirc(x, y, 11, '#374151', '#111827', 2); for (let k = 0; k < 6; k++) { const aa = k * TAU / 6; hcirc(x + Math.cos(aa) * 11, y + Math.sin(aa) * 11, 2.5, '#6b7280'); } hcirc(x, y, 4, z.armed && Math.sin(z.t * 8) > 0 ? '#ef4444' : '#7f1d1d');
  } else if (z.type === 'shell') {   // bomba del mortero en el aire
    const px = z.sx + (z.tx - z.sx) * f - cx, py = z.sy + (z.ty - z.sy) * f - cy - Math.sin(f * Math.PI) * 120; hcirc(px, py, 7 + Math.sin(f * Math.PI) * 5, '#1c1917', '#f97316', 2); hcirc(px - 2, py - 2, 2, '#fdba74');
  } else if (z.type === 'egg') {   // huevo de Gunter que tiembla y se abre
    const sh = Math.sin(z.t * 40) * 2 * f; hell(x + sh, y, 9, 12, 0, '#fef9c3', '#a16207', 1.5); if (f > 0.6) { ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x - 3, y - 4); ctx.lineTo(x + 2, y + 2); ctx.lineTo(x + 8, y - 3); ctx.stroke(); }
  } else if (z.type === 'tthrow') {   // enemigo lanzado por el titán, en el aire
    const px = z.sx + (z.tx - z.sx) * f - cx, py = z.sy + (z.ty - z.sy) * f - cy - Math.sin(f * Math.PI) * 110; hcirc(px, py, z.r * (1 + Math.sin(f * Math.PI) * 0.4), '#7f1d1d', '#111', 2); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - (z.tx - z.sx) * 0.12, py - (z.ty - z.sy) * 0.12); ctx.stroke();
  } else if (z.type === 'zawave') {   // la esfera que para el tiempo: se expande invirtiendo los colores
    const R = Math.max(VW, VH) * 1.2 * f; ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = `rgba(255,255,255,${0.9 * (1 - f)})`; circle(x, y, R); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = `rgba(250,204,21,${1 - f})`; ctx.lineWidth = 6; circle(x, y, R); ctx.stroke();
  } else if (z.type === 'stardust') {   // esfera arcoíris de Gogeta volando
    const px = z.sx + (z.tx - z.sx) * f - cx, py = z.sy + (z.ty - z.sy) * f - cy; ctx.globalCompositeOperation = 'lighter'; ['#f87171', '#fde047', '#4ade80', '#60a5fa', '#c084fc'].forEach((c2, k) => { ctx.fillStyle = c2; ctx.globalAlpha = 0.5; circle(px + Math.cos(z.t * 20 + k) * 8, py + Math.sin(z.t * 20 + k) * 8, 26 - k * 3); ctx.fill(); }); ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; circle(px, py, 10); ctx.fill();
  } else if (z.type === 'geyser') {   // columna de fuego
    ctx.globalCompositeOperation = 'lighter'; const al = 1 - f; for (const [k, col] of [[1, 'rgba(220,38,38,'], [0.7, 'rgba(249,115,22,'], [0.4, 'rgba(253,224,71,']]) { ctx.fillStyle = col + (0.5 * al) + ')'; circle(x, y - f * 20, z.r * k * (0.6 + f * 0.5)); ctx.fill(); }
  } else if (z.type === 'lumpy') {   // portal morado del Espacio Bultos
    const al = Math.min(1, f * 4, (1 - f) * 3); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(z.t * 3); for (let k = 0; k < 4; k++) { ctx.strokeStyle = k % 2 ? '#e9d5ff' : '#a855f7'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 50 - k * 11, k, k + 4.4); ctx.stroke(); } hcirc(0, 0, 12, '#3b0764');
  } else if (z.type === 'ltrail') {   // pared de luz de la moto: un tramo recto que une con el anterior
    const al = Math.min(1, (z.life - z.t) * 1.5), x0 = (z.px === undefined ? z.x : z.px) - cx, y0 = (z.py === undefined ? z.y : z.py) - cy;
    ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y);
    ctx.strokeStyle = `rgba(8,47,73,${0.55 * al})`; ctx.lineWidth = 12; ctx.stroke();   // base de la pared
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(34,211,238,${0.22 * al})`; ctx.lineWidth = 16; ctx.stroke();
    ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = `rgba(103,232,249,${0.95 * al})`; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = `rgba(240,253,255,${al})`; ctx.lineWidth = 2; ctx.stroke();
  } else if (z.type === 'icecloud') {   // nube de tormenta del Rey Hielo (flota por encima; su sombra va en el suelo)
    const al = Math.min(1, z.t * 3, (z.life - z.t) * 2), cyl = y - 70 + Math.sin(z.t * 2 + z.k) * 4;
    ctx.globalAlpha = 0.3 * al; ctx.fillStyle = '#0c1a2e'; ctx.beginPath(); ctx.ellipse(x, y + 6, 58, 20, 0, 0, TAU); ctx.fill();   // sombra
    ctx.globalAlpha = al;
    for (let k = 0; k < 7; k++) { const fx = x + ((k * 37 + z.k * 11) % 70) - 35, fy = cyl + 18 + ((z.t * 60 + k * 19) % 60); ctx.fillStyle = 'rgba(224,242,254,.85)'; circle(fx, fy, 2); ctx.fill(); }   // copos cayendo
    const P5 = [[-36, 8, 22], [-14, -6, 29], [14, -8, 27], [36, 6, 21], [0, 10, 26], [-24, 14, 18], [24, 14, 18]];
    ctx.fillStyle = '#0f172a'; for (const [dx, dy, r] of P5) { circle(x + dx, cyl + dy, r + 3); ctx.fill(); }   // contorno
    for (const [dx, dy, r] of P5) { const g = ctx.createRadialGradient(x + dx - r * 0.3, cyl + dy - r * 0.4, 2, x + dx, cyl + dy, r); g.addColorStop(0, '#94a3b8'); g.addColorStop(0.6, '#475569'); g.addColorStop(1, '#334155'); ctx.fillStyle = g; circle(x + dx, cyl + dy, r); ctx.fill(); }
    ctx.fillStyle = 'rgba(186,230,253,.35)'; ctx.beginPath(); ctx.ellipse(x, cyl + 22, 44, 7, 0, 0, TAU); ctx.fill();   // panza helada
    if (z.flash > 0) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, cyl, 4, x, cyl, 60); g.addColorStop(0, `rgba(255,255,255,${z.flash * 3})`); g.addColorStop(1, 'rgba(147,197,253,0)'); ctx.fillStyle = g; circle(x, cyl, 60); ctx.fill(); }
  } else if (z.type === 'spinjitzu') {   // tornado elemental del Spinjitzu
    const [c1, c2] = SPIN_EL[z.el] || ['#fff', '#fff']; ctx.globalAlpha = fade;
    for (let k = 0; k < 4; k++) { const rr = z.r * (1 - k * 0.2), a0 = z.t * (14 - k * 2) + k; ctx.strokeStyle = k % 2 ? c2 : c1; ctx.lineWidth = 7 - k; ctx.beginPath(); ctx.arc(x, y, rr, a0, a0 + 4.2); ctx.stroke(); }
    ctx.globalAlpha = 0.18 * fade; ctx.fillStyle = c1; circle(x, y, z.r); ctx.fill();
    ctx.globalAlpha = fade; for (let k = 0; k < 8; k++) { const aa = z.t * 12 + k * TAU / 8, rr = z.r * (0.5 + 0.4 * ((k * 0.37) % 1)); ctx.fillStyle = k % 2 ? c2 : c1; circle(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr, z.el === 'cole' ? 6 : 3.5); ctx.fill(); }
  } else if (z.type === 'eagly') {   // el águila de Peacemaker
    ctx.translate(x, y); const fl = Math.sin(z.t * 16) * 0.4; ctx.rotate(Math.atan2(z.ty - z.y, z.tx - z.x) || 0);
    for (const s2 of [-1, 1]) hpoly([[0, 0], [-6, s2 * (20 + fl * 6)], [-16, s2 * (18 + fl * 6)], [-10, 0]], '#44403c', '#1c1917', 1);
    hell(0, 0, 13, 6, 0, '#57534e', '#1c1917', 1); hcirc(12, 0, 5, '#f8fafc', '#a8a29e', 1); hpoly([[16, -1.5], [21, 0], [16, 1.5]], '#facc15'); hpoly([[-12, -4], [-20, 0], [-12, 4]], '#f8fafc');
  } else if (z.type === 'concert') {   // escenario del concierto de Miku
    const beat = (z.t % 0.5) / 0.5; ctx.globalAlpha = 0.12 * fade; ctx.fillStyle = '#2dd4bf'; circle(x, y, z.r); ctx.fill(); ctx.globalAlpha = (1 - beat) * 0.6 * fade; ctx.strokeStyle = '#5eead4'; ctx.lineWidth = 4; circle(x, y, z.r * (0.4 + beat * 0.6)); ctx.stroke();
    ctx.globalAlpha = 0.5 * fade; ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 2; ctx.setLineDash([12, 8]); ctx.lineDashOffset = -z.t * 40; circle(x, y, z.r); ctx.stroke(); ctx.setLineDash([]);
    for (let k = 0; k < 8; k++) { const aa = k * TAU / 8 + z.t, rr = z.r * 0.75; ctx.globalAlpha = 0.8 * fade; ctx.fillStyle = k % 2 ? '#2dd4bf' : '#f472b6'; ctx.font = 'bold 18px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(k % 2 ? '♪' : '♫', x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); }
  } else if (z.type === 'leekspin') {   // puerro girando
    ctx.translate(x, y); ctx.rotate(z.t * 30); ctx.globalAlpha = 1 - f; hrect(8, -3, z.r * 0.7, 6, '#f0fdf4', '#a3e635', 1, 3); hpoly([[z.r * 0.7, -3], [z.r * 0.95, -8], [z.r * 0.95, 8], [z.r * 0.7, 3]], '#22c55e');
    ctx.strokeStyle = 'rgba(74,222,128,.5)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, z.r * 0.8, 0, 2); ctx.stroke();
  } else if (z.type === 'shamak') {   // niebla negra de Subaru
    for (let k = 0; k < 14; k++) { const aa = k * TAU / 14 + z.t * 0.3, rr = z.r * (0.35 + 0.3 * Math.sin(k * 1.9 + z.t)); ctx.globalAlpha = 0.32 * fade; ctx.fillStyle = k % 2 ? '#0b0614' : '#2e1065'; circle(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr, z.r * 0.42); ctx.fill(); }
    ctx.globalAlpha = 0.5 * fade; ctx.strokeStyle = '#6d28d9'; ctx.lineWidth = 2; ctx.setLineDash([6, 10]); ctx.lineDashOffset = z.t * 30; circle(x, y, z.r); ctx.stroke(); ctx.setLineDash([]);
  } else if (z.type === 'rbdfx') {   // regreso por muerte: reloj y manos de sombra que se cierran
    const al = 1 - f; ctx.globalAlpha = al; ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 4; circle(x, y, 60 + f * 120); ctx.stroke();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(-z.t * 12) * 50, y + Math.sin(-z.t * 12) * 50); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(-z.t * 3) * 34, y + Math.sin(-z.t * 3) * 34); ctx.stroke();
    ctx.fillStyle = `rgba(17,0,34,${0.5 * al})`; for (let k = 0; k < 8; k++) { const aa = k * TAU / 8, rr = 160 * (1 - f) + 30; ctx.beginPath(); ctx.ellipse(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr, 26, 10, aa, 0, TAU); ctx.fill(); }
  } else if (z.type === 'mirrorfx') {   // tajo rojo que devuelve el daño
    ctx.globalAlpha = 1 - f; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(z.tx - cx, z.ty - cy); ctx.stroke(); ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2; ctx.stroke(); circle(z.tx - cx, z.ty - cy, 14 + f * 20); ctx.stroke();
  } else if (z.type === 'iceclone') {   // estatua de hielo de Bajo Cero
    ctx.globalAlpha = Math.min(1, (z.life - z.t) * 3); ctx.translate(x, y); ctx.rotate(z.ang || 0);
    hcirc(0, 0, 21, 'rgba(186,230,253,.75)', '#e0f2fe', 2.5); hcirc(0, 0, 14, 'rgba(56,189,248,.55)'); hrect(4, -10, 6, 20, 'rgba(255,255,255,.6)', null, 0, 2); for (const s2 of [-1, 1]) hcirc(10, s2 * 14, 5, 'rgba(224,242,254,.85)', '#7dd3fc', 1);
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(-2, 2); ctx.lineTo(-8, 10); ctx.stroke();
  } else if (z.type === 'icespike') {   // pincho de hielo que sale del suelo
    const g2 = Math.min(1, f * 5), al = 1 - Math.max(0, (f - 0.6) / 0.4); ctx.globalAlpha = al;
    for (let k = 0; k < 5; k++) { const aa = k * TAU / 5 + z.x, L = (18 + (k % 2) * 10) * g2; ctx.fillStyle = k % 2 ? '#e0f2fe' : '#7dd3fc'; ctx.beginPath(); ctx.moveTo(x + Math.cos(aa + 0.35) * 8, y + Math.sin(aa + 0.35) * 8); ctx.lineTo(x + Math.cos(aa) * L, y + Math.sin(aa) * L); ctx.lineTo(x + Math.cos(aa - 0.35) * 8, y + Math.sin(aa - 0.35) * 8); ctx.closePath(); ctx.fill(); }
    hcirc(x, y, 9 * g2, '#f0f9ff');
  } else if (z.type === 'healpulse') {   // destello amarillo suave en el área que cura Brigitte
    const R = z.r * (0.35 + 0.65 * Math.min(1, f * 2.2)), al = (1 - f);
    ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(253,224,71,${0.22 * al})`); gr.addColorStop(0.7, `rgba(250,204,21,${0.1 * al})`); gr.addColorStop(1, 'rgba(250,204,21,0)');
    ctx.fillStyle = gr; circle(x, y, R); ctx.fill(); ctx.strokeStyle = `rgba(253,224,71,${0.35 * al})`; ctx.lineWidth = 2; circle(x, y, R); ctx.stroke();
    for (let k = 0; k < 6; k++) { const aa = k * TAU / 6 + z.x, rr = R * 0.6; ctx.fillStyle = `rgba(254,240,138,${0.6 * al})`; ctx.font = 'bold 13px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('+', x + Math.cos(aa) * rr, y + Math.sin(aa) * rr - f * 18); }
  } else if (z.type === 'plate') {   // plato de comida volando hacia el compañero
    const px = z.sx + (z.tx - z.sx) * f - cx, py = z.sy + (z.ty - z.sy) * f - cy - Math.sin(f * Math.PI) * 60;
    ctx.translate(px, py); ctx.rotate(z.t * 12); ctx.fillStyle = '#f8fafc'; circle(0, 0, 11); ctx.fill(); ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#b45309'; circle(-2, -1, 5); ctx.fill(); ctx.fillStyle = '#16a34a'; circle(4, 3, 3); ctx.fill();
  } else if (z.type === 'banquet') {   // mesa del banquete que cura alrededor
    ctx.globalAlpha = fade; ctx.fillStyle = 'rgba(74,222,128,.12)'; circle(x, y, z.r); ctx.fill(); ctx.strokeStyle = 'rgba(74,222,128,.5)'; ctx.setLineDash([8, 8]); ctx.lineWidth = 2; circle(x, y, z.r); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#7c2d12'; ctx.fillRect(x - 46, y - 22, 92, 44); ctx.fillStyle = '#fef2f2'; ctx.fillRect(x - 42, y - 18, 84, 36); ctx.fillStyle = 'rgba(220,38,38,.35)'; for (let k = -42; k < 42; k += 12) ctx.fillRect(x + k, y - 18, 6, 36);
    for (const [dx, dy, c] of [[-26, -6, '#b45309'], [0, 2, '#f59e0b'], [24, -4, '#16a34a']]) { ctx.fillStyle = '#fff'; circle(x + dx, y + dy, 9); ctx.fill(); ctx.fillStyle = c; circle(x + dx, y + dy, 5); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 3; k++) { const sy2 = ((z.t * 30 + k * 12) % 36); circle(x - 20 + k * 20 + Math.sin(z.t * 3 + k) * 3, y - 24 - sy2, 3); ctx.fill(); }
  } else if (z.type === 'silkfx') {   // hilos de seda blancos que salen de Espina
    const al = 1 - f; ctx.strokeStyle = `rgba(248,250,252,${al})`; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 6;
    for (const q of z.pts || []) { const ox = q[0] ? q[0] - cx : x, oy = q[0] ? q[1] - cy : y, tx = q[2] - cx, ty = q[3] - cy;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo((x + tx) / 2 + Math.sin(z.t * 30 + tx) * 10 * al, (y + ty) / 2 + Math.cos(z.t * 30) * 10 * al, tx, ty); ctx.stroke();
      if (q[0]) { ctx.save(); ctx.setLineDash([4, 6]); ctx.strokeStyle = `rgba(239,68,68,${al * 0.8})`; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(tx, ty); ctx.stroke(); ctx.restore(); }
      ctx.fillStyle = `rgba(248,250,252,${al})`; ctx.beginPath(); for (let k = 0; k < 4; k++) { const aa = k * Math.PI / 2 + z.t * 6; ctx.moveTo(tx, ty); ctx.lineTo(tx + Math.cos(aa) * 9, ty + Math.sin(aa) * 9); } ctx.stroke(); }
  } else if (z.type === 'silktrap') {   // telaraña blanca en el suelo
    ctx.globalAlpha = fade * (0.85 + 0.15 * Math.sin(z.t * 4)); ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 1.6; const R = z.r * Math.min(1, z.t * 6);
    for (let k = 0; k < 10; k++) { const aa = k * TAU / 10; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(aa) * R, y + Math.sin(aa) * R); ctx.stroke(); }
    for (let rr = R * 0.2; rr <= R; rr += R * 0.2) { ctx.beginPath(); for (let k = 0; k <= 10; k++) { const aa = k * TAU / 10, m2 = k % 2 ? 0.92 : 1; ctx.lineTo(x + Math.cos(aa) * rr * m2, y + Math.sin(aa) * rr * m2); } ctx.stroke(); }
    ctx.fillStyle = 'rgba(248,250,252,.08)'; circle(x, y, R); ctx.fill();
  } else if (z.type === 'sporeb') {   // bomba de esporas volando
    ctx.translate(x, y); ctx.rotate(z.t * 10); ctx.fillStyle = '#65a30d'; circle(0, 0, 10); ctx.fill(); ctx.strokeStyle = '#1a2e05'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#d9f99d'; for (let k = 0; k < 5; k++) { const aa = k * TAU / 5; circle(Math.cos(aa) * 6, Math.sin(aa) * 6, 2); ctx.fill(); }
  } else if (z.type === 'spore') {   // nube de esporas
    for (let k = 0; k < 10; k++) { const aa = k * TAU / 10 + z.t * 0.5, rr = z.r * (0.4 + 0.25 * Math.sin(k * 1.7 + z.t * 1.3)); ctx.globalAlpha = 0.28 * fade; ctx.fillStyle = k % 2 ? '#84cc16' : '#a78bfa'; circle(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr, z.r * 0.45); ctx.fill(); }
    ctx.globalAlpha = 0.8 * fade; ctx.fillStyle = '#ecfccb'; for (let k = 0; k < 14; k++) { const aa = k * 2.4 + z.t * 0.8, rr = z.r * ((k * 0.37 + z.t * 0.2) % 1); circle(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr - (z.t * 10 % 20), 2); ctx.fill(); }
  } else if (z.type === 'songring') {   // onda del canto
    for (let k = 0; k < 3; k++) { const rr = z.r - k * 24; if (rr <= 0) continue; ctx.globalAlpha = (1 - f) * (1 - k * 0.3); ctx.strokeStyle = k === 1 ? '#ef4444' : '#f8fafc'; ctx.lineWidth = 5 - k; circle(x, y, rr); ctx.stroke(); }
  } else if (z.type === 'rosary') {   // cuentas del rosario girando
    const R = 44 * (1 - f * 0.6); for (let k = 0; k < 14; k++) { const aa = k * TAU / 14 + z.t * 5; ctx.fillStyle = k === 0 ? '#ef4444' : '#f5f5f4'; ctx.globalAlpha = 1 - f * 0.5; circle(x + Math.cos(aa) * R, y + Math.sin(aa) * R, k === 0 ? 5 : 3.5); ctx.fill(); }
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4 * (1 - f); ctx.fillStyle = '#bbf7d0'; circle(x, y, 30); ctx.fill();
  } else if (z.type === 'ncrack') {   // grieta de lava de Namek
    const grow = Math.min(1, z.t / 0.8); ctx.translate(x, y); ctx.rotate(z.ang || 0);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(0, 0, 4, 0, 0, z.r * grow); gl.addColorStop(0, 'rgba(249,115,22,.55)'); gl.addColorStop(1, 'rgba(249,115,22,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, z.r * grow, 0, TAU); ctx.fill(); ctx.restore();
    ctx.lineCap = 'round'; for (let k = 0; k < 5; k++) { const a = k * 1.3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * z.r * 0.5 * grow, Math.sin(a) * z.r * 0.5 * grow); ctx.lineTo(Math.cos(a + 0.3) * z.r * grow, Math.sin(a + 0.3) * z.r * grow);
      ctx.strokeStyle = '#431407'; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = `rgba(249,115,22,${0.85 + 0.15 * Math.sin(game.t * 6)})`; ctx.lineWidth = 5; ctx.stroke(); }
  } else if (z.type === 'cracks') {   // grietas que deja un martillazo en el suelo
    ctx.globalAlpha = Math.min(1, (z.life - z.t) / 1.5); ctx.translate(x, y); ctx.rotate(z.ang || 0);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, 0, 46, 38, 0, 0, TAU); ctx.fill();
    let sd = z.seed || 1; const rn = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    ctx.strokeStyle = '#1c1917'; ctx.lineCap = 'round';
    for (let k = 0; k < 9; k++) { const a0 = -1.1 + k * 0.28 + rn() * 0.1; let px = Math.cos(a0) * 20, py = Math.sin(a0) * 20; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px, py); const L = 90 + rn() * (z.r - 90); for (let d = 30; d < L; d += 30) { px += Math.cos(a0 + rn() * 0.6 - 0.3) * 30; py += Math.sin(a0 + rn() * 0.6 - 0.3) * 30; ctx.lineTo(px, py); ctx.lineWidth = Math.max(1.5, 5 - d / 50); } ctx.stroke(); }
    ctx.strokeStyle = 'rgba(251,191,36,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.stroke();
  } else if (z.type === 'pframe') {   // fotograma de cristal azul claro, con brillo; se rompe al pasar
    const al = z.plan ? Math.min(1, z.t * 6) : Math.max(0, 1 - f), w = z.r * 2.3, h = z.r * 2.8;
    ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate((z.a || 0) + Math.PI / 2);
    if (z.shat) { ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.5; for (let k = 0; k < 6; k++) { const a2 = k * 1.05; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a2) * w * (0.5 + f), Math.sin(a2) * h * (0.5 + f)); ctx.stroke(); } }
    const g2 = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g2.addColorStop(0, 'rgba(224,242,254,.45)'); g2.addColorStop(0.5, 'rgba(125,211,252,.18)'); g2.addColorStop(1, 'rgba(186,230,253,.4)');
    ctx.fillStyle = g2; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-w * 0.35, h * 0.3); ctx.lineTo(w * 0.1, -h * 0.35); ctx.moveTo(-w * 0.1, h * 0.38); ctx.lineTo(w * 0.3, -h * 0.15); ctx.stroke();   // reflejos
    if (z.plan) { ctx.fillStyle = 'rgba(30,27,75,.55)'; ctx.beginPath(); ctx.arc(0, 0, z.r * 0.55, 0, TAU); ctx.fill(); }   // la silueta que ocupará
  } else if (z.type === 'fdom') {   // dominio: oscuro con una tira de película girando en el borde
    ctx.globalAlpha = 0.28 * fade; ctx.fillStyle = '#1e1b4b'; circle(x, y, z.r); ctx.fill();
    ctx.globalAlpha = 0.85 * fade; ctx.strokeStyle = '#111'; ctx.lineWidth = 26; circle(x, y, z.r); ctx.stroke();
    ctx.fillStyle = '#fde68a'; const n = 40; for (let k = 0; k < n; k++) { const a = k * TAU / n + z.t * 0.4; for (const rr of [z.r - 8, z.r + 8]) { ctx.save(); ctx.translate(x + Math.cos(a) * rr, y + Math.sin(a) * rr); ctx.rotate(a); ctx.fillRect(-2.5, -3, 5, 6); ctx.restore(); } }
    ctx.globalAlpha = 0.25 * fade; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1; for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + z.t * 0.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * z.r, y + Math.sin(a) * z.r); ctx.stroke(); }
  } else if (z.type === 'evoz' && z.fx === 'greenfire') {   // suelo ardiendo en llamas verdes (Lich)
    const al = Math.min(1, z.t * 4) * fade, R = z.r, t = z.t;
    ctx.globalAlpha = al; const g = ctx.createRadialGradient(x, y, R * 0.1, x, y, R); g.addColorStop(0, 'rgba(5,46,22,.75)'); g.addColorStop(0.75, 'rgba(20,83,45,.45)'); g.addColorStop(1, 'rgba(20,83,45,0)'); ctx.fillStyle = g; circle(x, y, R); ctx.fill();   // suelo chamuscado
    ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(x, y, 0, x, y, R); gl.addColorStop(0, 'rgba(74,222,128,.28)'); gl.addColorStop(1, 'rgba(34,197,94,0)'); ctx.fillStyle = gl; circle(x, y, R); ctx.fill();
    const n = Math.round(R / 5), fl0 = [];
    for (let k = 0; k < n; k++) { const a = k * 2.39996, rr = R * Math.sqrt((k + 0.5) / n) * 0.9; fl0.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.9, k]); }
    fl0.sort((a, b) => a[1] - b[1]);   // de atrás hacia delante
    for (const [px, py, k] of fl0) {   // lenguas de fuego que se retuercen
      const fl = Math.sin(t * 9 + k * 1.7) * 0.5 + 0.5, h = (26 + 20 * fl) * (0.75 + 0.5 * ((k * 0.37) % 1)), w = 9 + 4 * fl, sway = Math.sin(t * 6 + k * 2.3) * 6;
      for (const [sc, col] of [[1, 'rgba(21,128,61,.6)'], [0.75, 'rgba(34,197,94,.75)'], [0.5, 'rgba(134,239,172,.85)'], [0.25, 'rgba(240,253,244,.9)']]) {
        const ww = w * sc, hh = h * sc, tipX = px + sway * sc;
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(px - ww, py);
        ctx.bezierCurveTo(px - ww * 1.1, py - hh * 0.45, tipX - ww * 0.5, py - hh * 0.7, tipX, py - hh);
        ctx.bezierCurveTo(tipX + ww * 0.3, py - hh * 0.65, px + ww * 1.2, py - hh * 0.4, px + ww, py);
        ctx.arc(px, py, ww, 0, Math.PI); ctx.fill(); }
    }
    for (let k = 0; k < 14; k++) { const a = k * 1.9, rr = R * ((k * 0.43) % 1), u = (t * 0.9 + k * 0.137) % 1; ctx.fillStyle = `rgba(187,247,208,${0.9 * (1 - u)})`; circle(x + Math.cos(a) * rr + Math.sin(t * 3 + k) * 4, y + Math.sin(a) * rr * 0.9 - u * 50, 1.8); ctx.fill(); }   // chispas que suben
  } else if (z.type === 'evoz') {
    ctx.globalAlpha = 0.22 * fade; ctx.fillStyle = z.col; circle(x, y, z.r); ctx.fill();
    ctx.globalAlpha = 0.6 * fade; ctx.strokeStyle = z.col; ctx.lineWidth = 2; ctx.setLineDash([8, 8]); ctx.lineDashOffset = -z.t * 30; circle(x, y, z.r); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = z.col; for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + z.t * 1.5, rr = z.r * (0.3 + 0.5 * ((k * 0.37 + z.t * 0.5) % 1)); ctx.globalAlpha = 0.5 * fade; circle(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 3); ctx.fill(); }
  } else if (z.type === 'thole') {   // agujero negro con borde de estrellas rosas que gira
    ctx.globalAlpha = fade; ctx.translate(x, y); ctx.rotate(z.t * 9);
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, z.r); g.addColorStop(0, '#000'); g.addColorStop(0.7, '#1e1b4b'); g.addColorStop(1, 'rgba(244,114,182,.0)'); ctx.fillStyle = g; circle(0, 0, z.r * 1.15); ctx.fill();
    ctx.strokeStyle = z.act >= 4 ? '#fde047' : '#f472b6'; ctx.lineWidth = 2; ctx.beginPath(); for (let a = 0; a < 9; a += 0.25) { const rr = a / 9 * z.r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.stroke();
    ctx.fillStyle = '#fbcfe8'; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; ctx.save(); ctx.translate(Math.cos(a) * z.r, Math.sin(a) * z.r); ctx.beginPath(); for (let j = 0; j < 10; j++) { const aa = j * Math.PI / 5, rr = j % 2 ? 1.5 : 3.6; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  } else if (z.type === 'pball') {
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 2, x, y, 32); g.addColorStop(0, '#f0fdf4'); g.addColorStop(0.35, 'rgba(74,222,128,.95)'); g.addColorStop(1, 'rgba(22,163,74,0)'); ctx.fillStyle = g; circle(x, y, 32); ctx.fill();
    ctx.strokeStyle = 'rgba(187,247,208,.7)'; ctx.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const aa = z.t * 12 + k * 1.57; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(aa) * 26, y + Math.sin(aa) * 26); ctx.stroke(); }
    if (z.cap) { ctx.strokeStyle = 'rgba(134,239,172,.85)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x, y, 26 + k * 6, z.t * 8 + k, z.t * 8 + k + 3); ctx.stroke(); } }
    ctx.globalCompositeOperation = 'source-over';
  } else if (z.type === 'anvil') {   // yunque que cae del cielo
    const f = Math.max(0, Math.min(1, z.t / 0.55)), fall = (1 - f) * 260, fade2 = Math.min(1, (z.life - z.t) * 3);
    ctx.globalAlpha = fade2;
    ctx.fillStyle = `rgba(0,0,0,${0.15 + 0.35 * f})`; ctx.beginPath(); ctx.ellipse(x, y + 6, 18 + 10 * f, 7 + 3 * f, 0, 0, TAU); ctx.fill();
    if (z.t > 0) { const yy = y - fall - 6, sq = z.t > 0.55 && z.t < 0.7 ? 1.25 : 1;
      ctx.save(); ctx.translate(x, yy); ctx.scale(sq, 1 / sq);
      ctx.fillStyle = '#374151'; ctx.beginPath(); ctx.moveTo(-26, -12); ctx.lineTo(18, -12); ctx.quadraticCurveTo(30, -12, 30, -4); ctx.lineTo(10, -4); ctx.lineTo(10, 4); ctx.lineTo(16, 12); ctx.lineTo(-16, 12); ctx.lineTo(-10, 4); ctx.lineTo(-10, -4); ctx.lineTo(-26, -4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-24, -12, 40, 3); ctx.strokeStyle = '#111827'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#e5e7eb'; ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('100 kg', -2, 10); ctx.restore();
      if (z.t > 0.55 && z.t < 0.9) { ctx.fillStyle = '#facc15'; for (let k = 0; k < 4; k++) { const a = z.t * 10 + k * 1.57; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 22, y - 30 + Math.sin(a) * 6, 3, 0, TAU); ctx.fill(); } }
    }
  } else if (z.type === 'gtrap') {   // trampa de fantasmas: caja con dos tapas y luz que sube
    const open = Math.min(1, Math.max(0, (z.t - 0.4) / 0.3)), fade2 = Math.min(1, (z.life - z.t) * 3);
    if (open > 0) {
      ctx.globalAlpha = fade2 * 0.35; ctx.strokeStyle = '#a5f3fc'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]); circle(x, y, z.r); ctx.stroke(); ctx.setLineDash([]);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade2;
      const g = ctx.createLinearGradient(0, y, 0, y - 120); g.addColorStop(0, 'rgba(165,243,252,.75)'); g.addColorStop(1, 'rgba(165,243,252,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(x - 50, y - 120); ctx.lineTo(x + 50, y - 120); ctx.lineTo(x + 16, y); ctx.closePath(); ctx.fill();
      for (let k = 0; k < 3; k++) { const a = z.t * 6 + k * 2.1, rr = z.r * (0.3 + ((z.t * 0.8 + k * 0.33) % 1) * 0.7); ctx.strokeStyle = 'rgba(240,171,252,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, rr, a, a + 1.5); ctx.stroke(); }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = fade2;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 8, 22, 7, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4b5563'; ctx.fillRect(x - 18, y - 6, 36, 14); ctx.strokeStyle = '#111827'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 18, y - 6, 36, 14);
    ctx.fillStyle = '#facc15'; for (let k = -15; k < 16; k += 6) ctx.fillRect(x + k, y + 4, 3, 3);
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(x + sd * 18, y - 6); ctx.rotate(-sd * open * 1.2); ctx.fillStyle = '#6b7280'; ctx.fillRect(sd > 0 ? -18 : 0, -3, 18, 4); ctx.restore(); }
    ctx.fillStyle = z.t % 0.4 < 0.2 ? '#ef4444' : '#7f1d1d'; circle(x + 14, y + 1, 2); ctx.fill();
  } else if (z.type === 'dot') {
    ctx.fillStyle = '#fde68a'; circle(x, y, 5); ctx.fill(); ctx.globalAlpha = 0.3; circle(x, y, 9); ctx.fill();
  } else if (z.type === 'cherry') {
    ctx.strokeStyle = '#15803d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 6, y + 2); ctx.quadraticCurveTo(x, y - 16, x + 4, y - 14); ctx.moveTo(x + 6, y + 4); ctx.quadraticCurveTo(x + 5, y - 8, x + 4, y - 14); ctx.stroke();
    for (const [ox, oy] of [[-6, 4], [6, 6]]) { ctx.fillStyle = '#dc2626'; circle(x + ox, y + oy, 6); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.6)'; circle(x + ox - 2, y + oy - 2, 1.6); ctx.fill(); }
  } else if (z.type === 'tnt') {
    const h = 16, fl = Math.floor(z.t * (z.t > z.life - 0.6 ? 14 : 5)) % 2;
    ctx.translate(x, y);
    ctx.fillStyle = fl ? '#fecaca' : '#dc2626'; ctx.fillRect(-h, -h, h * 2, h * 2);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(-h, -5, h * 2, 10);
    ctx.fillStyle = '#111'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TNT', 0, 0.5);
    ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 2; ctx.strokeRect(-h, -h, h * 2, h * 2);
    if (Math.random() < 0.5) { ctx.fillStyle = '#fde047'; ctx.fillRect(-2 + rand(-3, 3), -h - 6 + rand(-3, 0), 4, 4); }
    if (z.count) { ctx.font = 'bold 16px Segoe UI, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; const n = String(Math.max(1, Math.ceil(z.life - z.t))); ctx.strokeText(n, 0, -h - 12); ctx.fillStyle = '#fde047'; ctx.fillText(n, 0, -h - 12); }
  } else if (z.type === 'bones') {   // huesos que salen del suelo
    const up = Math.min(1, z.t * 10) * Math.min(1, (z.life - z.t) * 5);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 22, 9, 0, 0, TAU); ctx.fill();
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 11, hgt = (k ? 26 : 38) * up, w = 6;
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1;
      ctx.fillRect(bx - w / 2, y - hgt, w, hgt); ctx.strokeRect(bx - w / 2, y - hgt, w, hgt);
      for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.arc(bx + s2 * 3, y - hgt, 3.5, 0, TAU); ctx.fill(); ctx.stroke(); }
    }
  } else if (z.type === 'blaster') {   // calavera con rayo
    const firing = z.t >= z.charge, fade2 = Math.min(1, z.t * 5, (z.life - z.t) * 4);
    if (firing) drawBeam(x + Math.cos(z.ang) * 22, y + Math.sin(z.ang) * 22, z.ang, 1000, 64 * Math.min(1, (z.t - z.charge) * 8), fade2, 'blue');
    ctx.globalAlpha = fade2; ctx.translate(x, y); ctx.rotate(z.ang);
    const open = firing ? 0.5 : Math.min(0.2, z.t * 0.3);
    ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-26, -22); ctx.quadraticCurveTo(10, -30, 22, -10 - open * 14); ctx.lineTo(-4, -4); ctx.lineTo(-4, 4); ctx.lineTo(22, 10 + open * 14); ctx.quadraticCurveTo(10, 30, -26, 22); ctx.quadraticCurveTo(-36, 0, -26, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-10, s2 * 11, 6, 5, 0, 0, TAU); ctx.fill(); }
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = firing ? '#93c5fd' : '#60a5fa'; circle(-10, -11, 2.5 + (firing ? 1.5 : 0)); ctx.fill();
  } else if (z.type === 'blue') {
    const op = Math.min(1, z.t * 4, (z.life - z.t) * 3); ctx.globalAlpha = op; ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 2, x, y, 70); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#60a5fa'); g.addColorStop(1, 'rgba(30,64,175,0)'); ctx.fillStyle = g; circle(x, y, 70); ctx.fill();
    ctx.strokeStyle = 'rgba(147,197,253,.6)'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { const rr = 280 * (1 - ((z.t * 0.8 + k * 0.25) % 1)); circle(x, y, rr); ctx.stroke(); }
  } else if (z.type === 'bubble' && z.hex) {   // escudo de hexágonos del Mecha-Kaiju
    ctx.globalAlpha = fade; ctx.fillStyle = 'rgba(56,189,248,.12)'; circle(x, y, z.r); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.arc(x, y, z.r, 0, TAU); ctx.clip();
    const hs = 16; ctx.strokeStyle = `rgba(125,211,252,${0.35 + 0.2 * Math.sin(z.t * 5)})`; ctx.lineWidth = 1.5;
    for (let row = -8; row <= 8; row++) for (let col = -8; col <= 8; col++) { const hx = x + col * hs * 1.5, hy = y + row * hs * 1.73 + (col % 2 ? hs * 0.87 : 0); ctx.beginPath(); for (let k = 0; k < 6; k++) { const aa = k * Math.PI / 3; ctx.lineTo(hx + Math.cos(aa) * hs, hy + Math.sin(aa) * hs); } ctx.closePath(); ctx.stroke(); }
    ctx.restore(); ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3; circle(x, y, z.r); ctx.stroke(); if (z.maxHp) drawCracks(x, y, z, '#e0f2fe');
  } else if (z.type === 'bubble') {
    const pulse = 1 + Math.sin(z.t * 4) * 0.015;
    const g = ctx.createRadialGradient(x - z.r * 0.3, y - z.r * 0.35, z.r * 0.1, x, y, z.r * pulse);
    if (z.pink) { g.addColorStop(0, 'rgba(253,242,248,.25)'); g.addColorStop(0.7, 'rgba(244,114,182,.12)'); g.addColorStop(1, 'rgba(236,72,153,.4)'); } else { g.addColorStop(0, 'rgba(220,252,231,.22)'); g.addColorStop(0.7, 'rgba(74,222,128,.10)'); g.addColorStop(1, 'rgba(74,222,128,.35)'); }
    ctx.globalAlpha = fade; ctx.fillStyle = g; circle(x, y, z.r * pulse); ctx.fill();
    ctx.strokeStyle = z.pink ? '#f9a8d4' : '#86efac'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(x - z.r * 0.4, y - z.r * 0.5, z.r * 0.22, z.r * 0.09, -0.6, 0, TAU); ctx.fill();
    if (z.maxHp) drawCracks(x, y, z, '#f0fdf4');
  } else if (z.type === 'puddle') {
    ctx.globalAlpha = 0.5 * fade; ctx.fillStyle = '#7e22ce'; ctx.beginPath(); ctx.ellipse(x, y, z.r, z.r * 0.7, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.6 * fade; ctx.fillStyle = '#d8b4fe'; circle(x + Math.sin(z.t * 3) * 12, y, 4); ctx.fill(); circle(x - 15, y + Math.cos(z.t * 2) * 6, 3); ctx.fill();
  } else if (z.type === 'net') {
    ctx.globalAlpha = 0.85 * fade; ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y, z.r, 0, TAU); ctx.stroke(); ctx.save(); ctx.clip();
    ctx.beginPath();
    for (let k = -z.r; k <= z.r; k += 18) { ctx.moveTo(x + k - z.r, y - z.r); ctx.lineTo(x + k + z.r, y + z.r); ctx.moveTo(x + k + z.r, y - z.r); ctx.lineTo(x + k - z.r, y + z.r); }
    ctx.stroke(); ctx.restore();
  } else if (z.type === 'rad') {
    ctx.globalAlpha = (0.14 + 0.06 * Math.sin(z.t * 6)) * fade; ctx.fillStyle = z.fire ? '#f97316' : '#a3e635'; circle(x, y, z.r); ctx.fill();
    if (z.fire) { ctx.globalAlpha = 0.6 * fade; for (let k = 0; k < 10; k++) { const aa = k * TAU / 10 + z.t * 2; ctx.fillStyle = k % 2 ? '#fde047' : '#ef4444'; circle(x + Math.cos(aa) * z.r * 0.9, y + Math.sin(aa) * z.r * 0.9, 6 + Math.sin(z.t * 9 + k) * 3); ctx.fill(); } ctx.restore(); return; }
    ctx.globalAlpha = 0.7 * fade; ctx.strokeStyle = '#d9f99d'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.lineDashOffset = z.t * 30;
    circle(x, y, z.r); ctx.stroke(); ctx.setLineDash([]);
    // símbolo de radiación (o burbujas si es ácido)
    ctx.globalAlpha = 0.18 * fade; ctx.fillStyle = '#ecfccb';
    if (z.acid) { for (let i = 0; i < 8; i++) { const a = i * 2.3 + z.t, rr = z.r * (0.2 + (i % 4) * 0.18); circle(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 5 + (i % 3) * 3); ctx.fill(); } }
    else for (let i = 0; i < 3; i++) { const a = z.t * 0.6 + i * TAU / 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, z.r * 0.5, a, a + 0.75); ctx.closePath(); ctx.fill(); }
  } else if (z.type === 'tornado') {
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const rr = z.r * (0.3 + i * 0.13), a = z.t * (7 - i) + i;
      ctx.globalAlpha = (0.6 - i * 0.07) * fade; ctx.strokeStyle = i % 2 ? '#e5e7eb' : '#fde68a';
      ctx.beginPath(); ctx.arc(x, y, rr, a, a + 2.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, rr, a + Math.PI, a + Math.PI + 2.2); ctx.stroke();
    }
  } else if (z.type === 'ink') {
    ctx.globalAlpha = 0.92 * fade; ctx.fillStyle = '#0a0a0a';
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7 + z.seed, rr = z.r * 0.55;
      circle(x + Math.cos(a + z.t * 2) * rr * 0.5, y + Math.sin(a + z.t * 2) * rr * 0.5, z.r * (0.45 + 0.08 * Math.sin(z.t * 9 + i))); ctx.fill();
    }
    ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.8 * fade;
    circle(x - z.r * 0.25, y - z.r * 0.3, z.r * 0.12); ctx.fill();
  } else if (z.type === 'rift') {   // portal verde
    const op = Math.min(1, z.t * 4, (z.life - z.t) * 2);
    ctx.globalAlpha = op; ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 2, x, y, z.r * 1.2); g.addColorStop(0, '#f7fee7'); g.addColorStop(0.4, '#84cc16'); g.addColorStop(1, 'rgba(22,101,52,0)');
    ctx.fillStyle = g; circle(x, y, z.r * 1.2); ctx.fill();
    ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { const a0 = z.t * (4 + k) + k; ctx.strokeStyle = k % 2 ? '#bef264' : '#4d7c0f'; ctx.beginPath(); ctx.arc(x, y, z.r * (0.4 + k * 0.17), a0, a0 + 3.4); ctx.stroke(); }
  } else if (z.type === 'hellgate') {   // círculo infernal: anillos rojos con una estrella que gira
    const op = Math.min(1, z.t * 3, (z.life - z.t) * 2);
    ctx.globalAlpha = 0.35 * op; ctx.fillStyle = '#450a0a'; circle(x, y, z.r); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = op;
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; circle(x, y, z.r); ctx.stroke(); ctx.lineWidth = 1.5; circle(x, y, z.r * 0.82); ctx.stroke();
    ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let i = 0; i <= 5; i++) { const a = z.t * 1.2 + i * TAU * 2 / 5 - Math.PI / 2; ctx.lineTo(x + Math.cos(a) * z.r * 0.8, y + Math.sin(a) * z.r * 0.8); }
    ctx.stroke();
    ctx.fillStyle = 'rgba(239,68,68,.25)'; circle(x, y, z.r * (0.3 + 0.1 * Math.sin(z.t * 8))); ctx.fill();
  } else if (z.type === 'paint') {   // mancha de pintura irregular en el suelo
    const fa = Math.min(1, (z.life - z.t) * 1.2, z.t * 8);
    ctx.globalAlpha = 0.62 * fa; ctx.fillStyle = z.color || '#22d3ee';
    ctx.beginPath(); circle(x, y, z.r * 0.78); ctx.fill();
    for (let i = 0; i < 6; i++) { const aa = z.seed + i * 1.13, rr = z.r * (0.55 + 0.12 * Math.sin(z.seed * 3 + i)); circle(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr * 0.85, z.r * (0.22 + 0.1 * Math.cos(z.seed + i * 2))); ctx.fill(); }
    ctx.globalAlpha = 0.25 * fa; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x - z.r * 0.25, y - z.r * 0.3, z.r * 0.25, z.r * 0.1, -0.5, 0, TAU); ctx.fill();
  } else if (z.type === 'scorch') {  // suelo quemado: negro con grietas que brillan y se van apagando
    const heat = Math.max(0, 1 - z.t / z.life), fa = Math.min(1, (z.life - z.t) * 0.8);
    const g = ctx.createRadialGradient(x, y, z.r * 0.1, x, y, z.r);
    g.addColorStop(0, 'rgba(12,8,6,.85)'); g.addColorStop(0.65, 'rgba(28,20,16,.6)'); g.addColorStop(1, 'rgba(28,20,16,0)');
    ctx.globalAlpha = fa; ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, z.r, z.r * 0.8, 0, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a0 = z.seed + i * TAU / 9, l = z.r * (0.45 + 0.4 * Math.abs(Math.sin(z.seed * 7 + i)));
      ctx.strokeStyle = `rgba(249,115,22,${(0.25 + 0.55 * heat) * (0.7 + 0.3 * Math.sin(game.t * 5 + i))})`; ctx.lineWidth = 2 + heat * 2.5;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a0) * 8, y + Math.sin(a0) * 6);
      ctx.lineTo(x + Math.cos(a0 + 0.25) * l * 0.55, y + Math.sin(a0 + 0.25) * l * 0.45); ctx.lineTo(x + Math.cos(a0 - 0.1) * l, y + Math.sin(a0 - 0.1) * l * 0.8); ctx.stroke();
    }
    ctx.globalAlpha = 0.35 * heat; ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.ellipse(x, y, z.r * 0.3, z.r * 0.22, 0, 0, TAU); ctx.fill();
  } else if (z.type === 'trail') {
    ctx.globalAlpha = 0.55 * (1 - f); ctx.fillStyle = f < 0.4 ? '#fde047' : '#f97316'; circle(x, y, z.r * (1 - f * 0.4)); ctx.fill();
  }
  ctx.restore();
}

// grietas que aparecen según pierde vida (burbujas y dominios)
function drawCracks(x, y, z, col) {
  const dmg = z.maxHp ? 1 - Math.max(0, z.hp) / z.maxHp : 0, n = Math.floor(dmg * 12);
  if (!n) return;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.globalAlpha = 0.9;
  for (let i = 0; i < n; i++) {
    let a = (z.seed || 0) + i * 2.399, px = x + Math.cos(a) * z.r, py = y + Math.sin(a) * z.r;
    ctx.beginPath(); ctx.moveTo(px, py);
    for (let k = 0; k < 4; k++) { a += Math.sin(i * 7 + k * 3) * 0.5; const len = z.r * 0.09 * (1 + dmg); px -= Math.cos(a) * len; py -= Math.sin(a) * len; ctx.lineTo(px, py); }
    ctx.stroke();
  }
  ctx.restore();
}
function drawWall(w, cx, cy) {
  const fade = Math.min(1, (w.life - w.t) * 2);
  ctx.save(); ctx.globalAlpha = fade;
  ctx.lineCap = 'butt';
  if (w.energy) {   // muro de energía ámbar
    ctx.lineCap = 'round';
    for (const [lw, col] of [[22, 'rgba(251,191,36,.25)'], [12, 'rgba(251,191,36,.7)'], [4, '#fef3c7']]) {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(w.x1 - cx, w.y1 - cy); ctx.lineTo(w.x2 - cx, w.y2 - cy); ctx.stroke();
    }
    ctx.restore(); return;
  }
  ctx.strokeStyle = '#3f2a14'; ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(w.x1 - cx, w.y1 - cy); ctx.lineTo(w.x2 - cx, w.y2 - cy); ctx.stroke();
  ctx.strokeStyle = '#a16207'; ctx.lineWidth = 13; ctx.stroke();
  // tablones
  const n = Math.max(3, Math.round(Math.hypot(w.x2 - w.x1, w.y2 - w.y1) / 24));
  ctx.strokeStyle = '#713f12'; ctx.lineWidth = 2;
  const px = -(w.y2 - w.y1), py = (w.x2 - w.x1), pl = Math.hypot(px, py);
  for (let i = 1; i < n; i++) {
    const f = i / n, x = w.x1 + (w.x2 - w.x1) * f - cx, y = w.y1 + (w.y2 - w.y1) * f - cy;
    ctx.beginPath(); ctx.moveTo(x - px / pl * 6, y - py / pl * 6); ctx.lineTo(x + px / pl * 6, y + py / pl * 6); ctx.stroke();
  }
  ctx.restore();
}

// ---------- utilidades de color y sprites en caché
function shadeColor(hex, amt) {
  if (hex[0] !== '#') return hex;
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (amt > 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; } else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
function bodyGrad(g, x, y, r, col) {
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.15);
  gr.addColorStop(0, shadeColor(col, 0.4)); gr.addColorStop(0.6, col); gr.addColorStop(1, shadeColor(col, -0.5));
  return gr;
}
const SHADOW = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.6, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
})();
function shadeBall(x, y, r) {   // volumen: brillo arriba a la izquierda y sombra abajo a la derecha
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,.38)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.38)');
  ctx.fillStyle = g; circle(x, y, r); ctx.fill();
}
const spriteCache = new Map();
function enemySprite(type, r, flash) {
  const key = type + '|' + r + '|' + (flash ? 1 : 0);
  let sp = spriteCache.get(key);
  if (sp) return sp;
  const t = ETYPES[type], S = Math.ceil(r * 3.4 + 10), c = document.createElement('canvas');
  c.width = c.height = S * 2;
  const g = c.getContext('2d'); g.scale(2, 2);
  paintEnemy(g, type, S / 2, S / 2, r, flash ? '#ffffff' : (t.body || t.color), flash ? '#e5e7eb' : t.dark, flash);
  sp = { cv: c, S }; spriteCache.set(key, sp);
  return sp;
}
// dibuja el cuerpo del enemigo mirando a la derecha, con volumen
function paintEnemy(g, type, x, y, r, col, dark, flash) {
  g.lineWidth = Math.max(2, r * 0.14); g.strokeStyle = dark; g.fillStyle = bodyGrad(g, x, y, r, col); g.lineJoin = 'round';
  const fillStroke = () => { g.fill(); g.stroke(); };
  if (type === 'zombi') {
    g.fillStyle = bodyGrad(g, x + r * 0.8, y, r * 0.5, shadeColor(col, -0.15));
    for (const sgn of [-1, 1]) { g.beginPath(); g.ellipse(x + r * 0.75, y + sgn * r * 0.55, r * 0.5, r * 0.22, 0, 0, TAU); fillStroke(); }
    g.fillStyle = bodyGrad(g, x, y, r, col); g.beginPath(); g.arc(x, y, r, 0, TAU); fillStroke();
    g.strokeStyle = shadeColor(col, -0.6); g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x - r * 0.6, y - r * 0.2); g.lineTo(x - r * 0.1, y - r * 0.55);
    for (let k = 0; k < 3; k++) { const px = x - r * 0.5 + k * r * 0.17, py = y - r * 0.27 - k * r * 0.12; g.moveTo(px - 3, py - 3); g.lineTo(px + 3, py + 3); }
    g.stroke();
  } else if (type === 'corredor') {
    g.beginPath(); g.moveTo(x + r * 1.35, y); g.lineTo(x - r * 0.8, y - r * 0.95); g.lineTo(x - r * 0.45, y); g.lineTo(x - r * 0.8, y + r * 0.95); g.closePath(); fillStroke();
  } else if (type === 'tanque') {
    const q = r * 0.92;
    g.beginPath(); if (g.roundRect) g.roundRect(x - q, y - q, q * 2, q * 2, r * 0.3); else g.rect(x - q, y - q, q * 2, q * 2); fillStroke();
    g.fillStyle = shadeColor(col, -0.25); g.fillRect(x - q * 0.55, y - q * 0.55, q * 1.1, q * 1.1);
    g.fillStyle = '#d6d3d1'; for (const [ax, ay] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.arc(x + ax * q * 0.72, y + ay * q * 0.72, r * 0.08, 0, TAU); g.fill(); }
  } else if (type === 'escupidor') {
    const q = r * 1.25;
    g.beginPath(); g.moveTo(x + q, y); g.lineTo(x, y - q); g.lineTo(x - q, y); g.lineTo(x, y + q); g.closePath(); fillStroke();
    g.fillStyle = '#0b0d10'; g.beginPath(); g.ellipse(x + r * 0.62, y, r * 0.24, r * 0.32, 0, 0, TAU); g.fill();
  } else if (type === 'murcielago') {
    g.beginPath(); g.arc(x, y, r * 0.85, 0, TAU); fillStroke();
    g.fillStyle = shadeColor(col, -0.2);
    for (const sgn of [-1, 1]) { g.beginPath(); g.moveTo(x + r * 0.3, y + sgn * r * 0.35); g.lineTo(x + r * 1.05, y + sgn * r * 0.7); g.lineTo(x + r * 0.1, y + sgn * r * 0.75); g.closePath(); g.fill(); }
  } else if (type === 'babosa' || type === 'babosita') {
    g.globalAlpha = flash ? 1 : 0.88;
    g.beginPath(); g.ellipse(x, y, r * 1.12, r * 0.92, 0, 0, TAU); fillStroke();
    g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.55)';
    g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.4, r * 0.32, r * 0.18, -0.5, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)'; for (const [bx, by, br] of [[0.3, 0.3, 0.14], [-0.2, 0.35, 0.09], [0.45, -0.1, 0.07]]) { g.beginPath(); g.arc(x + bx * r, y + by * r, br * r, 0, TAU); g.fill(); }
  } else if (type === 'kamikaze') {
    g.beginPath(); g.arc(x, y, r, 0, TAU); fillStroke();
    g.strokeStyle = flash ? '#fff' : '#f97316'; g.lineWidth = r * 0.22; g.beginPath(); g.arc(x, y, r * 0.62, -0.6, 0.6); g.stroke(); g.beginPath(); g.arc(x, y, r * 0.62, Math.PI - 0.6, Math.PI + 0.6); g.stroke();
    g.strokeStyle = '#a8a29e'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - r * 0.8, y); g.quadraticCurveTo(x - r * 1.3, y - r * 0.4, x - r * 1.45, y - r * 0.1); g.stroke();
  } else if (type === 'golem') {
    g.beginPath();
    const pts = [1, 0.85, 1.05, 0.9, 1, 0.8, 1.08, 0.92, 0.97];
    pts.forEach((k, i) => { const a = i * TAU / pts.length; g.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); });
    g.closePath(); fillStroke();
    g.strokeStyle = shadeColor(col, -0.55); g.lineWidth = 2;
    g.beginPath(); g.moveTo(x - r * 0.5, y - r * 0.6); g.lineTo(x - r * 0.15, y - r * 0.1); g.lineTo(x - r * 0.4, y + r * 0.4); g.moveTo(x + r * 0.2, y + r * 0.7); g.lineTo(x + r * 0.35, y + r * 0.25); g.stroke();
    const core = g.createRadialGradient(x, y, 0, x, y, r * 0.35); core.addColorStop(0, flash ? '#fff' : '#fde68a'); core.addColorStop(1, 'rgba(249,115,22,0)');
    g.fillStyle = core; g.beginPath(); g.arc(x, y, r * 0.35, 0, TAU); g.fill();
  } else if (type === 'fantasma') {
    g.globalAlpha = 0.9;
    g.beginPath(); g.arc(x, y - r * 0.15, r, Math.PI, 0);
    for (let i = 0; i <= 6; i++) g.lineTo(x + r - i * r * 2 / 6, y + r * 0.85 + (i % 2 ? -r * 0.3 : 0));
    g.closePath(); fillStroke(); g.globalAlpha = 1;
  } else if (type === 'chaman') {
    g.strokeStyle = '#78350f'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - r * 0.4, y + r * 1.1); g.lineTo(x + r * 1.1, y + r * 0.6); g.stroke();
    g.fillStyle = '#86efac'; g.beginPath(); g.arc(x + r * 1.15, y + r * 0.58, r * 0.22, 0, TAU); g.fill();
    g.strokeStyle = dark; g.lineWidth = Math.max(2, r * 0.14); g.fillStyle = bodyGrad(g, x, y, r, col);
    g.beginPath(); g.arc(x, y, r, 0, TAU); fillStroke();
    g.fillStyle = '#f5f5f4'; g.beginPath(); g.ellipse(x + r * 0.35, y, r * 0.45, r * 0.6, 0, 0, TAU); g.fill();
    g.fillStyle = '#1c1917'; for (const sgn of [-1, 1]) { g.beginPath(); g.arc(x + r * 0.45, y + sgn * r * 0.22, r * 0.11, 0, TAU); g.fill(); }
  } else if (type === 'arquero') {
    g.beginPath(); g.arc(x, y, r, 0, TAU); fillStroke();
    g.fillStyle = shadeColor(col, -0.45); g.beginPath(); g.arc(x - r * 0.15, y, r * 0.75, Math.PI * 0.5, Math.PI * 1.5); g.fill();
    g.strokeStyle = '#d6d3d1'; g.lineWidth = 2.5; g.beginPath(); g.arc(x + r * 0.55, y, r * 0.95, -1.1, 1.1); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + r * 0.55 + Math.cos(-1.1) * r * 0.95, y + Math.sin(-1.1) * r * 0.95); g.lineTo(x + r * 0.55 + Math.cos(1.1) * r * 0.95, y + Math.sin(1.1) * r * 0.95); g.stroke();
  } else if (type === 'arana') {
    g.beginPath(); g.arc(x - r * 0.45, y, r * 0.8, 0, TAU); fillStroke();
    g.fillStyle = bodyGrad(g, x + r * 0.5, y, r * 0.5, col); g.beginPath(); g.arc(x + r * 0.5, y, r * 0.5, 0, TAU); fillStroke();
    g.fillStyle = flash ? '#fff' : '#dc2626'; g.beginPath(); g.moveTo(x - r * 0.45, y - r * 0.4); g.lineTo(x - r * 0.25, y); g.lineTo(x - r * 0.45, y + r * 0.4); g.lineTo(x - r * 0.65, y); g.closePath(); g.fill();
  } else {
    g.beginPath(); g.arc(x, y, r, 0, TAU); fillStroke();
  }
}
const EYES = { zombi: 'normal', corredor: 'normal', tanque: 'normal', babosa: 'normal', babosita: 'normal', kamikaze: 'angry', escupidor: 'small',
               arquero: 'glow', chaman: 'none', golem: 'glow', fantasma: 'ghost', arana: 'spider', murcielago: 'bat' };

function drawEnemy(e, cx, cy) {
  drawEnemyRaw(e, cx, cy);
  if (e.dummy || e.type === 'jefe' || e.type === 'fantasma' || e.frozen > 0) return;
  const x = e.x - cx, y = e.y - cy; if (x < -60 || y < -60 || x > VW + 60 || y > VH + 60) return;
  volume(x, y, e.r * 0.98, false);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = e.flash > 0 ? '#ffffff' : '#fb7185'; ctx.globalAlpha = e.flash > 0 ? 0.9 : 0.35; ctx.lineWidth = e.flash > 0 ? 3 : 1.6; ctx.beginPath(); ctx.arc(x, y, e.r * 0.98, 0.25, 1.75); ctx.stroke(); ctx.restore();   // luz de contorno rojiza (enemigo); blanca al recibir un golpe
  const r = e.r, ty = e.type;
  if (e.haste > 0) { ctx.strokeStyle = 'rgba(244,114,182,.7)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x - r - 4 - k * 5, y - r * 0.5 + k * r * 0.5); ctx.lineTo(x - r - 12 - k * 5, y - r * 0.5 + k * r * 0.5); ctx.stroke(); } }
  if (e.skeleton) { ctx.fillStyle = '#f1f5f9'; circle(x, y, r * 0.62); ctx.fill(); ctx.fillStyle = '#0f172a'; for (const s2 of [-1, 1]) { circle(x + s2 * r * 0.25, y - r * 0.1, r * 0.16); ctx.fill(); } ctx.fillRect(x - r * 0.25, y + r * 0.25, r * 0.5, 2); }
  if (ty === 'blindado') { hrect(x - r * 0.7, y - r * 0.2, r * 1.4, r * 0.4, '#0f172a', null, 0, 2); ctx.fillStyle = '#f87171'; ctx.fillRect(x - r * 0.5, y - r * 0.08, r, r * 0.16);
    if (e.guard > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(148,163,184,.25)'; circle(x, y, r + 9); ctx.fill(); ctx.restore(); ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3; ctx.setLineDash([10, 5]); ctx.lineDashOffset = game.t * 30; circle(x, y, r + 9); ctx.stroke(); ctx.setLineDash([]); } }
  else if (ty === 'saltador') { for (const s2 of [-1, 1]) { hell(x - r * 0.5, y + s2 * r * 0.9, r * 0.55, r * 0.25, s2 * 0.5, '#15803d', '#052e16', 1.5); hcirc(x + r * 0.45, y + s2 * r * 0.4, r * 0.28, '#fef9c3', '#052e16', 1); hcirc(x + r * 0.5, y + s2 * r * 0.4, r * 0.12, '#111'); } }
  else if (ty === 'nigromante') { hpoly([[x - r, y + r * 0.7], [x, y - r * 1.35], [x + r, y + r * 0.7]], 'rgba(46,16,101,.9)', '#a78bfa', 1.5); for (const s2 of [-1, 1]) hcirc(x + s2 * r * 0.3, y, 2.5, '#a3e635'); if (e.cast > 0) { ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 3; circle(x, y, r + 6 + (0.5 - e.cast) * 40); ctx.stroke(); } }
  else if (ty === 'mortero') { hcirc(x, y, r * 0.6, '#1c1917', '#57534e', 2.5); hcirc(x, y, r * 0.3, e.sT < 0.5 ? '#f97316' : '#000'); for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 0.5; hrect(x + Math.cos(a) * r - 3, y + Math.sin(a) * r - 3, 6, 6, '#57534e'); } }
  else if (ty === 'tambor') { hcirc(x, y, r * 0.75, '#fce7f3', '#831843', 2.5); const b = e.beat > 0 ? e.beat / 0.3 : 0; hcirc(x, y, r * 0.3 + b * 4, '#db2777'); if (b > 0) { ctx.strokeStyle = `rgba(244,114,182,${b})`; ctx.lineWidth = 3; circle(x, y, r + (1 - b) * 200); ctx.stroke(); } }
}
function drawEnemyRaw(e, cx, cy) {
  const x = e.x - cx, y = e.y - cy;
  if (x < -100 || y < -100 || x > VW + 100 || y > VH + 100) return;
  const r = e.r;
  ctx.drawImage(SHADOW, x - r * 1.05 + r * 0.3, y + r * 0.35, r * 2.2, r * 1.0);
  if (e.dummy) { drawDummy(e, x, y); return; }
  if (e.type !== 'fantasma' && e.type !== 'jefe') { ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.beginPath(); ctx.arc(x, y, r + 2.4, 0, TAU); ctx.fill(); }   // halo oscuro: separa al enemigo del suelo
  if (e.type === 'jefe') {
    drawBoss(e, x, y, e.flash > 0 ? '#ffffff' : e.t.color);
    if (e.stun > 0) drawStars(x, y - e.r - 8);
    return;
  }
  const T = nearestPlayer(e.x, e.y) || P, ang = T.stealth > 0 || T.burrow ? e.wob * 0.2 : Math.atan2(T.y - e.y, T.x - e.x);
  if (e.type === 'fantasma') ctx.globalAlpha = e.ghostly ? 0.22 : 0.9;
  if (e.elite) {    // aura dorada de élite
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.25 + 0.12 * Math.sin(game.t * 6); ctx.fillStyle = '#facc15'; circle(x, y, r + 9); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.lineDashOffset = -game.t * 30; circle(x, y, r + 7); ctx.stroke(); ctx.setLineDash([]);
  }
  if (e.charm > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(game.t * 8); ctx.fillStyle = '#a855f7'; circle(x, y, r + 8); ctx.fill(); ctx.restore(); ctx.fillStyle = '#e9d5ff'; ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('♥', x, y - r - 12); }
  if (e.dot) { ctx.globalAlpha *= 0.4 + 0.15 * Math.sin(game.t * 10); ctx.fillStyle = e.dot.color; circle(x, y, r + 6); ctx.fill(); ctx.globalAlpha = e.type === 'fantasma' ? (e.ghostly ? 0.22 : 0.9) : 1; }
  if (e.type === 'escupidor' && e.shootT < 0.35 && !(e.stun > 0)) { ctx.fillStyle = 'rgba(190,242,100,.35)'; circle(x, y, r + 9); ctx.fill(); }
  if (e.type === 'kamikaze' && e.fuse !== undefined && Math.floor(e.fuse * 20) % 2) { ctx.fillStyle = 'rgba(239,68,68,.5)'; circle(x, y, r + 10); ctx.fill(); }
  // alas y patas animadas
  if (e.type === 'murcielago') {
    const flap = Math.sin(e.wob * 3);
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = e.flash > 0 ? '#fff' : '#4c1d95'; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 1.5;
    for (const sgn of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(r * 0.2, sgn * r * 0.4);
      ctx.quadraticCurveTo(-r * 0.2, sgn * r * (2.2 + flap * 0.5), -r * 0.9, sgn * r * (1.7 + flap * 0.6));
      ctx.quadraticCurveTo(-r * 0.6, sgn * r * 1.1, -r * 0.3, sgn * r * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  } else if (e.type === 'arana') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) for (const sgn of [-1, 1]) {
      const ph = Math.sin(e.wob * 2.5 + k * 1.3 + (sgn > 0 ? 0 : Math.PI)) * 0.25, bx = r * (0.3 - k * 0.35);
      ctx.beginPath(); ctx.moveTo(bx, sgn * r * 0.3); ctx.lineTo(bx + r * 0.2 + ph * r, sgn * r * 1.1); ctx.lineTo(bx - r * 0.1 + ph * r, sgn * r * 1.55); ctx.stroke();
    }
    ctx.restore();
  }
  // cuerpo (sprite con volumen) con un poco de rebote al andar
  const squash = e.type === 'babosa' || e.type === 'babosita' ? 0.1 : 0.04;
  ctx.save(); ctx.translate(x, y);
  if (e.type !== 'fantasma') ctx.rotate(ang);
  ctx.scale(1 + Math.sin(e.wob) * squash, 1 - Math.sin(e.wob) * squash);
  const sp = enemySprite(e.type, r, e.flash > 0);
  if (e.golden) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.fillStyle = '#facc15'; circle(0, 0, r); ctx.fill(); ctx.restore(); }
  ctx.drawImage(sp.cv, -sp.S / 2, -sp.S / 2, sp.S, sp.S);
  ctx.restore();
  if (e.slow > 0) { ctx.strokeStyle = 'rgba(125,211,252,.8)'; ctx.lineWidth = 2; circle(x, y, r + 3); ctx.stroke(); }
  if (e.griever) { ctx.save(); ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + Math.sin(game.t * 8 + k) * 0.2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); ctx.lineTo(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5); ctx.lineTo(x + Math.cos(a + 0.4) * r * 1.9, y + Math.sin(a + 0.4) * r * 1.9); ctx.stroke(); } ctx.fillStyle = '#b45309'; circle(x, y, r * 0.5); ctx.fill(); ctx.restore(); }   // lacerador: patas metálicas
  if (e.raptor) { ctx.save(); ctx.strokeStyle = '#3f3f1d'; ctx.lineWidth = 2.5; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x - r * 0.7, y + k * r * 0.4); ctx.lineTo(x + r * 0.5, y + k * r * 0.35); ctx.stroke(); } ctx.fillStyle = '#a16207'; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r * 2.1, y + Math.sin(game.t * 10) * 4); ctx.lineTo(x - r, y + 4); ctx.fill(); ctx.restore(); }   // raptor: rayas y cola
  if (e.lion) { ctx.save(); ctx.fillStyle = '#b45309'; for (let k = 0; k < 12; k++) { const a = k * TAU / 12 + game.t; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05, r * 0.42, 0, TAU); ctx.fill(); } ctx.restore(); }   // melena del león
  if (e.frameT > 0) {   // congelado dentro de un fotograma
    ctx.save(); const w = r * 2.6, h = r * 3, g2 = ctx.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2); g2.addColorStop(0, 'rgba(224,242,254,.55)'); g2.addColorStop(0.5, 'rgba(125,211,252,.22)'); g2.addColorStop(1, 'rgba(186,230,253,.5)');
    ctx.fillStyle = g2; ctx.fillRect(x - w / 2, y - h / 2, w, h); ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2.5; ctx.strokeRect(x - w / 2, y - h / 2, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - w * 0.35, y + h * 0.3); ctx.lineTo(x + w * 0.1, y - h * 0.35); ctx.moveTo(x - w * 0.1, y + h * 0.38); ctx.lineTo(x + w * 0.3, y - h * 0.15); ctx.stroke(); ctx.restore();   // atrapado en un cristal
  }
  if (e.scared > 0) {   // asustado: se vuelve azul y tiembla
    ctx.save(); ctx.globalAlpha = 0.8; ctx.fillStyle = Math.floor(game.t * 6) % 2 && e.scared < 2 ? '#f8fafc' : '#1d4ed8'; circle(x, y, r + 1); ctx.fill();
    ctx.fillStyle = '#fde68a'; for (const s2 of [-1, 1]) { ctx.fillRect(x + s2 * r * 0.35 - 2, y - r * 0.25, 4, 4); }
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let k = 0; k <= 6; k++) ctx.lineTo(x - r * 0.6 + k * r * 0.2, y + r * 0.35 + (k % 2 ? -3 : 0)); ctx.stroke(); ctx.restore();
  }
  if (e.chill > 0 && !(e.frozen > 0)) {   // se va poniendo azul según lo frío que esté
    const k = e.chill / 100; ctx.save(); ctx.globalAlpha = 0.15 + 0.5 * k; ctx.fillStyle = '#7dd3fc'; circle(x, y, r + 1); ctx.fill(); ctx.globalAlpha = 0.6 * k; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2; circle(x, y, r + 2); ctx.stroke(); ctx.restore();
  }
  if (e.frost > 0 && !(e.frozen > 0)) { ctx.fillStyle = '#a5f3fc'; for (let k = 0; k < e.frost; k++) { circle(x - 8 + k * 4, y + r + 6, 1.8); ctx.fill(); } }
  if (e.frozen > 0) {    // bloque de hielo
    ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#bae6fd'; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - r - 5, y - r - 5, (r + 5) * 2, (r + 5) * 2, 5); else ctx.rect(x - r - 5, y - r - 5, (r + 5) * 2, (r + 5) * 2); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 0.8; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - r, y - r + 4); ctx.lineTo(x - r + 8, y - r - 2); ctx.stroke(); ctx.restore();
  }
  // ojos
  const style = EYES[e.type] || 'normal';
  if (e.flash <= 0 && style !== 'none') {
    const cs = Math.cos(ang), sn = Math.sin(ang), px = -sn, py = cs;
    if (style === 'glow') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = e.type === 'golem' ? '#fb923c' : '#fde047';
      for (const sgn of [-1, 1]) { circle(x + cs * r * 0.45 + px * sgn * r * 0.28, y + sn * r * 0.45 + py * sgn * r * 0.28, Math.max(2, r * 0.13)); ctx.fill(); }
      ctx.restore();
    } else if (style === 'ghost') {
      ctx.fillStyle = '#1e1b4b';
      for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sgn * r * 0.33, y - r * 0.3, r * 0.15, r * 0.25, 0, 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.15, r * 0.18, r * 0.14, 0, 0, TAU); ctx.fill();
    } else if (style === 'spider' || style === 'bat') {
      ctx.fillStyle = '#ef4444';
      const pts = style === 'spider' ? [[0.75, -0.18], [0.75, 0.18], [0.62, -0.32], [0.62, 0.32]] : [[0.45, -0.3], [0.45, 0.3]];
      for (const [f, l] of pts) { circle(x + cs * r * f + px * r * l, y + sn * r * f + py * r * l, Math.max(1.5, r * 0.1)); ctx.fill(); }
    } else {
      const eo = r * 0.38, er = Math.max(2.5, r * (style === 'small' ? 0.15 : 0.2)), fwd = style === 'small' ? 0.2 : 1;
      for (const sgn of [-1, 1]) {
        const ex = x + cs * eo * fwd + px * eo * 0.8 * sgn, ey = y + sn * eo * fwd + py * eo * 0.8 * sgn;
        ctx.fillStyle = '#fff'; circle(ex, ey, er); ctx.fill();
        ctx.fillStyle = '#111'; circle(ex + cs * er * 0.4, ey + sn * er * 0.4, er * 0.5); ctx.fill();
        if (style === 'angry') { ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ex - px * er * 1.2 * sgn - cs * er, ey - py * er * 1.2 * sgn - sn * er); ctx.lineTo(ex + px * er * 0.8 * sgn - cs * er * 0.2, ey + py * er * 0.8 * sgn - sn * er * 0.2); ctx.stroke(); }
      }
    }
  }
  if (e.type === 'kamikaze') {   // chispa de la mecha
    const fx = x - Math.cos(ang) * r * 1.45, fy = y - Math.sin(ang) * r * 1.45;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = Math.floor(game.t * 14) % 2 ? '#fde047' : '#f97316'; circle(fx, fy, 3 + Math.random() * 2); ctx.fill(); ctx.restore();
  }
  ctx.globalAlpha = 1;
  if (e.stun > 0) drawStars(x, y - r - 6);
  if (e.hp < e.maxHp) {
    const w = Math.max(20, r * 2), by = y - r - 10;
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x - w / 2 - 1, by - 1, w + 2, 6);
    ctx.fillStyle = e.elite ? '#facc15' : '#ef4444'; ctx.fillRect(x - w / 2, by, w * Math.max(0, e.hp / e.maxHp), 4);
  }
}
function drawStars(x, y) {
  ctx.fillStyle = '#fde047';
  for (let i = 0; i < 3; i++) { const a = game.t * 5 + i * TAU / 3; circle(x + Math.cos(a) * 10, y + Math.sin(a) * 3, 2.5); ctx.fill(); }
}
function drawBoss(e, x, y, fill) {
  drawBossPhaseFx(e, x, y);
  if (NEW_BOSS_DRAW[e.kind]) { NEW_BOSS_DRAW[e.kind](e, x, y); return; }
  if (e.kind && e.kind !== 'guardian') { drawBossKind(e, x, y); return; }
  const t = game.t, phase2 = e.hp < e.maxHp * 0.5;
  ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 4);
  ctx.fillStyle = phase2 ? '#f43f5e' : '#a78bfa'; circle(x, y, e.r + 16); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = e.flash > 0 ? '#fff' : '#4c1d95';
  ctx.beginPath();
  const spikes = 12;
  for (let i = 0; i < spikes * 2; i++) {
    const a = i * Math.PI / spikes + t * (phase2 ? 0.9 : 0.4), rr = i % 2 ? e.r * 0.85 : e.r * 1.15;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = fill; circle(x, y, e.r * 0.78); ctx.fill();
  ctx.strokeStyle = '#2e1065'; ctx.lineWidth = 4; ctx.stroke();
  const look = e.look || 0;
  ctx.fillStyle = '#fef3c7'; circle(x, y, e.r * 0.42); ctx.fill();
  ctx.fillStyle = phase2 ? '#dc2626' : '#7c2d12';
  circle(x + Math.cos(look) * e.r * 0.18, y + Math.sin(look) * e.r * 0.18, e.r * 0.2); ctx.fill();
  ctx.fillStyle = '#000'; circle(x + Math.cos(look) * e.r * 0.22, y + Math.sin(look) * e.r * 0.22, e.r * 0.09); ctx.fill();
  if (e.dot) { ctx.globalAlpha = 0.3; ctx.strokeStyle = e.dot.color; ctx.lineWidth = 6; circle(x, y, e.r + 10); ctx.stroke(); ctx.globalAlpha = 1; }
}

// aspecto de cada jefe
function drawBossKind(e, x, y) {
  const t = game.t, p2 = e.hp < e.maxHp * 0.5, r = e.r, look = e.look || 0, fl = e.flash > 0;
  const cs = Math.cos(look), sn = Math.sin(look), px = -sn, py = cs;
  ctx.save();
  if (e.kind === 'bestia') {
    if (e.st === 'aim') {   // marca roja por donde va a embestir
      const f = 0.4 + 0.3 * Math.sin(t * 20);
      ctx.save(); ctx.translate(x, y); ctx.rotate(e.aim);
      ctx.fillStyle = `rgba(239,68,68,${0.18 * f + 0.1})`; ctx.fillRect(0, -r, 950, r * 2);
      ctx.strokeStyle = `rgba(248,113,113,${0.5 + 0.4 * f})`; ctx.lineWidth = 3; ctx.setLineDash([20, 12]); ctx.lineDashOffset = -t * 120;
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(950, -r); ctx.moveTo(0, r); ctx.lineTo(950, r); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    }
    ctx.globalAlpha = 0.22; ctx.fillStyle = p2 ? '#ef4444' : '#f97316'; circle(x, y, r + 14); ctx.fill(); ctx.globalAlpha = 1;
    // cuernos
    for (const sg of [-1, 1]) {
      ctx.fillStyle = '#f5f5f4'; ctx.strokeStyle = '#44403c'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + cs * r * 0.4 + px * sg * r * 0.5, y + sn * r * 0.4 + py * sg * r * 0.5);
      ctx.quadraticCurveTo(x + cs * r * 1.3 + px * sg * r * 1.1, y + sn * r * 1.3 + py * sg * r * 1.1, x + cs * r * 1.5 + px * sg * r * 0.5, y + sn * r * 1.5 + py * sg * r * 0.5);
      ctx.lineTo(x + cs * r * 0.6 + px * sg * r * 0.25, y + sn * r * 0.6 + py * sg * r * 0.25); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = fl ? '#fff' : '#7c2d12'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.05, r * 0.9, look, 0, TAU); ctx.fill();
    shadeBall(x, y, r * 0.95);
    ctx.strokeStyle = '#431407'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#9a3412'; for (let i = 0; i < 5; i++) { const a = look + Math.PI + (i - 2) * 0.35; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * 0.22, r * 0.12, a, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#d6d3d1'; ctx.beginPath(); ctx.ellipse(x + cs * r * 0.75, y + sn * r * 0.75, r * 0.3, r * 0.4, look, 0, TAU); ctx.fill();   // hocico
    ctx.fillStyle = '#111'; for (const sg of [-1, 1]) { circle(x + cs * r * 0.9 + px * sg * r * 0.12, y + sn * r * 0.9 + py * sg * r * 0.12, 3.5); ctx.fill(); }
    ctx.fillStyle = e.st === 'aim' || e.st === 'charge' || p2 ? '#ef4444' : '#fde047';
    for (const sg of [-1, 1]) { circle(x + cs * r * 0.45 + px * sg * r * 0.35, y + sn * r * 0.45 + py * sg * r * 0.35, r * 0.11); ctx.fill(); }
  } else if (e.kind === 'ojo') {
    if (e.lz) {   // láser: aviso fino y luego un rayo enorme
      const z = e.lz, beams = z.two ? [z.ang, z.ang + Math.PI] : [z.ang];
      for (const ba of beams) {
        const ex = x + Math.cos(ba) * 950, ey = y + Math.sin(ba) * 950;
        if (z.phase === 'warn') { ctx.strokeStyle = `rgba(248,113,113,${0.4 + 0.4 * Math.sin(t * 30)})`; ctx.lineWidth = 2; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]); }
        else { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; for (const [w, col] of [[54, 'rgba(225,29,72,.25)'], [32, 'rgba(244,63,94,.55)'], [16, 'rgba(254,205,211,.95)'], [6, '#fff']]) { ctx.strokeStyle = col; ctx.lineWidth = w * (1 + 0.08 * Math.sin(t * 40)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke(); } ctx.restore(); }
      }
    }
    const bob = Math.sin(t * 2) * 5;
    ctx.globalAlpha = 0.25; ctx.fillStyle = p2 ? '#f43f5e' : '#fb7185'; circle(x, y + bob, r + 18); ctx.fill(); ctx.globalAlpha = 1;
    // tentáculos
    ctx.strokeStyle = '#881337'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 0.3; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.8, y + bob + Math.sin(a) * r * 0.8); ctx.quadraticCurveTo(x + Math.cos(a + 0.4) * r * 1.4, y + bob + Math.sin(a + 0.4) * r * 1.4, x + Math.cos(a + Math.sin(t * 3 + i) * 0.5) * r * 1.7, y + bob + Math.sin(a + Math.sin(t * 3 + i) * 0.5) * r * 1.7); ctx.stroke(); }
    ctx.lineCap = 'butt';
    ctx.fillStyle = fl ? '#fff' : '#fff1f2'; circle(x, y + bob, r); ctx.fill();
    ctx.strokeStyle = '#be123c'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r, y + bob + Math.sin(a) * r); ctx.lineTo(x + Math.cos(a + 0.15) * r * 0.65, y + bob + Math.sin(a + 0.15) * r * 0.65); ctx.stroke(); }
    ctx.strokeStyle = '#4c0519'; ctx.lineWidth = 4; circle(x, y + bob, r); ctx.stroke();
    const ix = x + cs * r * 0.35, iy = y + bob + sn * r * 0.35;
    ctx.fillStyle = p2 ? '#dc2626' : '#e11d48'; circle(ix, iy, r * 0.42); ctx.fill();
    ctx.fillStyle = '#000'; circle(ix + cs * r * 0.06, iy + sn * r * 0.06, r * (e.lz && e.lz.phase === 'fire' ? 0.08 : 0.2)); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.8)'; circle(ix - r * 0.12, iy - r * 0.14, r * 0.08); ctx.fill();
  } else if (e.kind === 'reina') {
    const flap = Math.sin(t * 26) * 0.35;
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#a3e635'; circle(x, y, r + 16); ctx.fill(); ctx.globalAlpha = 1;
    for (const sg of [-1, 1]) {   // alas
      ctx.save(); ctx.translate(x - cs * r * 0.2, y - sn * r * 0.2); ctx.rotate(look + Math.PI + sg * (0.9 + flap));
      ctx.globalAlpha = 0.6; ctx.fillStyle = '#d9f99d'; ctx.strokeStyle = '#3f6212'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(r * 0.9, 0, r * 0.95, r * 0.38, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = fl ? '#fff' : '#365314'; ctx.beginPath(); ctx.ellipse(x - cs * r * 0.6, y - sn * r * 0.6, r * 0.85, r * 0.6, look, 0, TAU); ctx.fill();   // abdomen
    ctx.fillStyle = '#facc15'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(x - cs * r * (0.3 + k * 0.32), y - sn * r * (0.3 + k * 0.32), r * 0.12, r * 0.55, look, 0, TAU); ctx.fill(); }
    ctx.fillStyle = fl ? '#fff' : '#4d7c0f'; circle(x + cs * r * 0.25, y + sn * r * 0.25, r * 0.6); ctx.fill(); shadeBall(x + cs * r * 0.25, y + sn * r * 0.25, r * 0.6);
    ctx.strokeStyle = '#1a2e05'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#facc15';   // corona
    ctx.beginPath(); for (let i = 0; i <= 4; i++) { const a = look + Math.PI / 2 + (i / 4) * Math.PI, rr = i % 2 ? r * 0.45 : r * 0.7; ctx.lineTo(x + cs * r * 0.1 + Math.cos(a) * rr * 0.6, y + sn * r * 0.1 + Math.sin(a) * rr * 0.6); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ef4444'; for (const sg of [-1, 1]) { circle(x + cs * r * 0.6 + px * sg * r * 0.22, y + sn * r * 0.6 + py * sg * r * 0.22, r * 0.12); ctx.fill(); }
  } else if (e.kind === 'coloso') {
    const air = e.air || 0, lift = air * 140;
    if (air > 0.05) { ctx.fillStyle = `rgba(0,0,0,${0.25 + 0.25 * (1 - air)})`; ctx.beginPath(); ctx.ellipse(x, y + 10, r * (1 - air * 0.3), r * 0.5 * (1 - air * 0.3), 0, 0, TAU); ctx.fill(); }
    const by = y - lift, sc = 1 + air * 0.35;
    ctx.translate(x, by); ctx.scale(sc, sc);
    ctx.globalAlpha = 0.2; ctx.fillStyle = p2 ? '#f97316' : '#a8a29e'; circle(0, 0, r + 14); ctx.fill(); ctx.globalAlpha = 1;
    for (const sg of [-1, 1]) { ctx.fillStyle = fl ? '#fff' : '#57534e'; circle(px * sg * r * 0.95, py * sg * r * 0.95, r * 0.45); ctx.fill(); ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 3; ctx.stroke(); }   // hombros
    ctx.fillStyle = fl ? '#fff' : '#78716c'; ctx.beginPath();
    for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.2, rr = r * (0.88 + 0.12 * Math.sin(i * 3.1)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#292524'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = p2 ? '#f97316' : '#57534e'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.5; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2); ctx.lineTo(Math.cos(a + 0.3) * r * 0.55, Math.sin(a + 0.3) * r * 0.55); ctx.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); ctx.stroke(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = p2 ? '#fb923c' : '#fde047';
    for (const sg of [-1, 1]) { circle(cs * r * 0.45 + px * sg * r * 0.25, sn * r * 0.45 + py * sg * r * 0.25, r * 0.1); ctx.fill(); }
    ctx.restore();
  } else if (e.kind === 'torre') {
    ctx.globalAlpha = 0.22; ctx.fillStyle = p2 ? '#a855f7' : '#818cf8'; circle(x, y, r + 16); ctx.fill(); ctx.globalAlpha = 1;
    // base de piedra en anillos
    for (let k = 3; k >= 0; k--) { const rr = r * (0.5 + k * 0.17); ctx.fillStyle = fl ? '#fff' : k % 2 ? '#57534e' : '#78716c'; circle(x, y, rr); ctx.fill(); ctx.strokeStyle = '#292524'; ctx.lineWidth = 2.5; ctx.stroke(); }
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + 0.1; ctx.fillStyle = '#44403c'; ctx.fillRect(x + Math.cos(a) * r * 0.95 - 5, y + Math.sin(a) * r * 0.95 - 5, 10, 10); }   // almenas
    // torreta que gira
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.spin || 0);
    const arms = p2 ? 4 : 3;
    for (let k = 0; k < arms; k++) { ctx.rotate(TAU / arms); ctx.fillStyle = '#312e81'; ctx.fillRect(r * 0.2, -6, r * 0.55, 12); ctx.fillStyle = '#c4b5fd'; ctx.fillRect(r * 0.68, -4, 6, 8); }
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = p2 ? '#e879f9' : '#a5b4fc'; circle(x, y, r * 0.25 + Math.sin(t * 8) * 3); ctx.fill();
    ctx.fillStyle = '#fff'; circle(x + cs * 4, y + sn * 4, r * 0.1); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  if (e.dot) { ctx.globalAlpha = 0.3; ctx.strokeStyle = e.dot.color; ctx.lineWidth = 6; circle(x, y, e.r + 10); ctx.stroke(); ctx.globalAlpha = 1; }
}
function drawItemIcon(key, x, y, s) {
  const def = ITEMS[key];
  ctx.save(); ctx.translate(x, y);
  if (key === 'botiquin') {
    ctx.fillStyle = '#fff'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-s, -s, s * 2, s * 2, 4); else ctx.rect(-s, -s, s * 2, s * 2); ctx.fill();
    ctx.fillStyle = def.color; ctx.fillRect(-s * 0.25, -s * 0.7, s * 0.5, s * 1.4); ctx.fillRect(-s * 0.7, -s * 0.25, s * 1.4, s * 0.5);
  } else if (key === 'iman') {
    ctx.lineWidth = s * 0.55; ctx.strokeStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(0, -s * 0.1, s * 0.62, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.62, -s * 0.1); ctx.lineTo(-s * 0.62, s * 0.55); ctx.moveTo(s * 0.62, -s * 0.1); ctx.lineTo(s * 0.62, s * 0.55); ctx.stroke();
    ctx.fillStyle = '#e5e7eb'; ctx.fillRect(-s * 0.9, s * 0.5, s * 0.56, s * 0.4); ctx.fillRect(s * 0.34, s * 0.5, s * 0.56, s * 0.4);
  } else if (key === 'bomba') {
    ctx.fillStyle = '#1f2937'; circle(0, s * 0.15, s * 0.8); ctx.fill();
    ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#d6d3d1'; ctx.beginPath(); ctx.moveTo(s * 0.3, -s * 0.5); ctx.quadraticCurveTo(s * 0.6, -s, s * 0.9, -s * 0.8); ctx.stroke();
    ctx.fillStyle = (performance.now() / 120 | 0) % 2 ? '#facc15' : '#f97316'; circle(s * 0.9, -s * 0.85, s * 0.22); ctx.fill();
  } else if (key === 'furia') {
    ctx.fillStyle = def.color; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.45 : s; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#a16207'; ctx.lineWidth = 2; ctx.stroke();
  } else if (key === 'escudo') {
    ctx.fillStyle = def.color; ctx.beginPath();
    ctx.moveTo(0, -s); ctx.lineTo(s * 0.85, -s * 0.6); ctx.lineTo(s * 0.7, s * 0.3); ctx.lineTo(0, s); ctx.lineTo(-s * 0.7, s * 0.3); ctx.lineTo(-s * 0.85, -s * 0.6); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#dbeafe'; ctx.fillRect(-s * 0.1, -s * 0.6, s * 0.2, s * 1.2);
  } else if (key === 'cofre') {
    ctx.fillStyle = '#92400e'; ctx.fillRect(-s, -s * 0.6, s * 2, s * 1.4);
    ctx.fillStyle = '#b45309'; ctx.fillRect(-s, -s * 0.6, s * 2, s * 0.5);
    ctx.fillStyle = '#facc15'; ctx.fillRect(-s, -s * 0.15, s * 2, s * 0.16); ctx.fillRect(-s * 0.18, -s * 0.3, s * 0.36, s * 0.45);
    ctx.strokeStyle = '#451a03'; ctx.lineWidth = 2; ctx.strokeRect(-s, -s * 0.6, s * 2, s * 1.4);
  } else if (key === 'comida') {
    ctx.fillStyle = '#b45309'; ctx.beginPath(); ctx.ellipse(-s * 0.15, s * 0.1, s * 0.7, s * 0.55, -0.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f5f5f4'; ctx.fillRect(s * 0.2, -s * 0.6, s * 0.25, s * 0.7); circle(s * 0.32, -s * 0.7, s * 0.2); ctx.fill();
  }
  ctx.restore();
}
function drawItem(it, cx, cy) {
  const x = it.x - cx, y = it.y - cy + Math.sin(it.t * 3 + it.bob) * 3;
  if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40) return;
  const left = it.life - it.t;
  if (left < 5 && Math.floor(left * 6) % 2 === 0) return;
  const def = ITEMS[it.key];
  const pulse = 0.5 + 0.5 * Math.sin(it.t * 4);
  ctx.globalAlpha = 0.25 + pulse * 0.2;
  ctx.fillStyle = def.color; circle(x, y, 22 + pulse * 4); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(10,12,16,.85)'; circle(x, y, 17); ctx.fill();
  ctx.strokeStyle = def.color; ctx.lineWidth = 2; ctx.stroke();
  drawItemIcon(it.key, x, y, 10);
}

// ---------- personajes (sirven para el juego y para los retratos del menú)
function drawGuitar(x, y, a, recoil) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a + 0.35 - recoil * 0.3);
  ctx.fillStyle = '#a16207'; ctx.fillRect(10, -3, 30, 6);
  ctx.fillStyle = '#1f2937'; ctx.fillRect(38, -5, 9, 10);
  FRETS.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(14 + i * 5, -2.5, 3.5, 5); });
  ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(6, 0, 11, 9, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-4, 0, 9, 11, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fillRect(-2, -1.5, 9, 3);
  ctx.restore();
}
function drawKaiju(c, x, y, a, o) {
  const pink = o.pink, red = o.red || pink;   // modo rosa: forma evolucionada
  const lit = o.lit || 0;              // de 0 a 1: placas iluminadas desde la cola hasta la cabeza
  const glowCol = pink ? '#f472b6' : red ? (pink ? '#f472b6' : '#f87171') : '#60a5fa';
  const tail = kaijuTail(x, y, a, o.t, o.tailAim);
  // cola (ondulada, más fina hacia la punta)
  ctx.lineCap = 'round';
  for (let i = 0; i < tail.length - 1; i++) {
    ctx.strokeStyle = red ? (pink ? '#831843' : '#7f1d1d') : c.body; ctx.lineWidth = 9 - i * 0.75;
    ctx.beginPath(); ctx.moveTo(tail[i].x, tail[i].y); ctx.lineTo(tail[i + 1].x, tail[i + 1].y); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  // placas dorsales: de la punta de la cola hacia la cabeza
  const plates = [];
  for (let i = tail.length - 2; i >= 1; i--) plates.push({ x: tail[i].x, y: tail[i].y, s: 2 + (tail.length - i) * 0.35, ang: Math.atan2(tail[i].y - tail[i + 1].y, tail[i].x - tail[i + 1].x) });
  for (let k = 0; k < 3; k++) { const d = 7 - k * 4; plates.push({ x: x + Math.cos(a + Math.PI) * d, y: y + Math.sin(a + Math.PI) * d, s: 6 - k * 0.6, ang: a }); }
  const n = plates.length;
  plates.forEach((p, i) => {
    const on = lit > 0 && i < lit * n;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
    if (on || red) { ctx.shadowColor = glowCol; ctx.shadowBlur = on ? 12 : 6; }
    ctx.fillStyle = on ? (red ? (pink ? '#fce7f3' : '#fecaca') : '#dbeafe') : red ? (pink ? '#f472b6' : '#f87171') : '#cbd5e1';
    ctx.beginPath(); ctx.moveTo(p.s * 1.3, 0); ctx.lineTo(0, -p.s); ctx.lineTo(-p.s * 0.9, 0); ctx.lineTo(0, p.s); ctx.closePath(); ctx.fill();
    ctx.restore();
  });
  // cuerpo
  ctx.fillStyle = o.hurtFlash > 0 ? '#fca5a5' : red ? (pink ? '#9d174d' : '#991b1b') : c.body;
  circle(x, y, c.r); ctx.fill();
  shadeBall(x, y, c.r);
  ctx.lineWidth = 3; ctx.strokeStyle = red ? (pink ? '#f472b6' : '#f87171') : c.color; ctx.stroke();
  // repintar placas del lomo encima del cuerpo
  for (let i = n - 3; i < n; i++) {
    const p = plates[i], on = lit > 0 && i < lit * n;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
    if (on || red) { ctx.shadowColor = glowCol; ctx.shadowBlur = on ? 14 : 6; }
    ctx.fillStyle = on ? (red ? (pink ? '#fce7f3' : '#fecaca') : '#dbeafe') : red ? (pink ? '#f472b6' : '#f87171') : '#cbd5e1';
    ctx.beginPath(); ctx.moveTo(p.s * 1.3, 0); ctx.lineTo(0, -p.s); ctx.lineTo(-p.s * 0.9, 0); ctx.lineTo(0, p.s); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // morro y ojos
  ctx.fillStyle = red ? (pink ? '#831843' : '#7f1d1d') : '#334155';
  ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7, 5.5, a, 0, TAU); ctx.fill();
  for (const s of [-1, 1]) {
    ctx.fillStyle = red ? '#fde047' : '#fde047';
    circle(x + Math.cos(a) * 5 + Math.cos(a + Math.PI / 2) * 5 * s, y + Math.sin(a) * 5 + Math.sin(a + Math.PI / 2) * 5 * s, 2.2); ctx.fill();
  }
  // garras
  ctx.fillStyle = '#e2e8f0';
  for (const s of [-1, 1]) { circle(x + Math.cos(a + s * 0.9) * (c.r + 2), y + Math.sin(a + s * 0.9) * (c.r + 2), 3.5); ctx.fill(); }
  // energía en la boca
  if (o.mouth > 0) {
    const mx = x + Math.cos(a) * (c.r + 3), my = y + Math.sin(a) * (c.r + 3);
    ctx.save(); ctx.shadowColor = glowCol; ctx.shadowBlur = 20;
    ctx.fillStyle = red ? (pink ? '#fce7f3' : '#fecaca') : '#e0f2fe'; circle(mx, my, 2 + o.mouth * 9); ctx.fill();
    ctx.restore();
  }
}
