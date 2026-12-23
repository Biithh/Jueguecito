'use strict';
// =============================================================== hombros y antebrazos de las fichas de antes (beta)
// Como en las tandas nuevas, cada personaje lleva SU ropa y su equipo en el hombro y en el antebrazo, con planos de luz y sombra.
//   DE[id] = 'hombro[:color[:color2]] antebrazo[:color[:color2]]'  (colores sin #; A y B = los de su diseño; - = nada)
//   Estilo.brazo() los dibuja entre el hombro (0,0) y la mano (0,L); la luz viene de arriba a la izquierda.
const Equipo = (() => {
  const K = Estilo.K, W = '#fcfcff', ORO = '#ffd263', guard = new Map(), PI = Math.PI;
  const T = d => { let p = guard.get(d); if (!p) guard.set(d, p = new Path2D(d)); return p; };
  const P = (d, c, b = K, w = 1.16) => { const g = ctx, p = T(d); if (c) { g.fillStyle = c; g.fill(p); } if (b) { g.strokeStyle = b; g.lineWidth = w; g.stroke(p); } };
  const L = (d, c, w = 1) => P(d, null, c, w);
  const E = (x, y, u, v, c, b = K, w = 1.1, a = 0) => { const g = ctx; g.beginPath(); g.ellipse(x, y, u, v, a, 0, 7); if (c) { g.fillStyle = c; g.fill(); } if (b) { g.strokeStyle = b; g.lineWidth = w; g.stroke(); } };
  // bola del hombro con sus tres tonos
  const bola = ([m, b, h], r = 8.3) => { E(0, 0, r, r * .96, m, K, 1.3); P('M-3 7.2Q6.5 7.6 7.6 -1.6L4.4 .8L3 4.8Z', b, null); L('M-6.2 1Q-6 -4.8 -.6 -6.2', h, 1.35); };
  // ------------------------------------------------------------------ hombros. a, b: tonos [medio, sombra, luz] de sus dos colores; f: piel
  const H = {
    piel(a, b, f) { bola(f); L('M-1.4 -5.4Q4.6 -2.4 2.6 4.8M-4.6 5.6Q0 3.2 3.4 5.4', f[1], 1.1); },
    gi(a, b, f) { bola(f); P('M-8.6 5.6L-9.6 -4L-4 -9.4L6.6 -8.2L10 -1.6L6.6 -2.6L6 1L2 -.6L.8 3.4L-2.6 1.8L-4 6.6Z', a[0]); P('M6.6 -8.2L10 -1.6L6.6 -2.6L6 1L2 -.6L4.4 -4.4Z', a[1], null); L('M-7.4 1.4L-7.2 -3.4L-3.4 -7', a[2], 1.2); },
    tirante(a, b, f) { bola(f); P('M-8.4 4.6L-8.8 -4L-4.8 -8.2L-1.6 -7.8L-3.4 -1.4L-4 6.6Z', a[0]); L('M-7 1L-6.6 -4', a[2], 1.1); L('M2 -5Q5 -1.6 3 4.6', f[1], 1); },
    manga(a) { bola(a); L('M-5 3.6Q0 1 5.6 2.6M-3.4 6.2Q1 3.8 5 5.6M1 -6.4L2.4 -2.6', a[1], 1.15); },
    corta(a, b, f) { E(0, 1.4, 7.4, 7.4, f[0], K, 1.2); bola(a); P('M-8 2.8Q0 8 8 2.4L7 6.2Q0 10.6 -7 6.4Z', b[0]); L('M-6 5.2Q-2 7.4 1 7.4', b[2], .95); },
    chaqueta(a, b) { bola(a, 8.6); P('M1.4 -8.2Q8.8 -4.6 6.4 6.4L3.4 7Q5.4 -2.4 -.8 -7.4Z', b[0], K, .9); L('M-5 4.4Q-1.6 2 2.4 3.4', a[1], 1.15); },
    capucha(a, b) { bola(a, 8.6); L('M-7.4 2.6Q-3 6.4 4 5.4', b[0], 1.9); L('M-4.4 -2.6Q0 -1 4.8 -3.6', a[1], 1.1); },
    placa(a, b) {   // hombrera de tres láminas con canto
      P('M-8.4 6.4L-9.2 -3.2L-3.6 -9.4L5.2 -8.4L9.6 -1.6L7.8 6.4L0 8.8Z', a[0], K, 1.35); P('M5.2 -8.4L9.6 -1.6L7.8 6.4L1.4 8.3L4 -.6Z', a[1], null); P('M-7.6 -2.6L-3.2 -7.8L1.6 -7.3L-2.4 -4L-4.6 .6L-7.4 2.6Z', a[2], null);
      L('M-8 2.8L-.4 4.8L8.2 1.8', K, 2.7); L('M-8 2.8L-.4 4.8L8.2 1.8', b[0], 1.3); },
    laminas(a, b) { for (let i = 2; i >= 0; i--) { const y = i * 4.4 - 5; P(`M-8.6 ${y - 2}L0 ${y - 4.4}L8.8 ${y - 1.6}L8.4 ${y + 3.6}L0 ${y + 5.4}L-8.2 ${y + 3.2}Z`, i % 2 ? a[0] : a[0], K, 1.1); P(`M3 ${y - 3.4}L8.8 ${y - 1.6}L8.4 ${y + 3.6}L2.6 ${y + 4.7}Z`, a[1], null); L(`M-7.2 ${y + 1.8}L0 ${y + 3.8}L7 ${y + 2}`, b[0], 1.05); } },
    esfera(a, b) { E(.6, 0, 9.2, 8.8, a[0], K, 1.35); P('M-3 8Q8 8.2 9.2 -2L5 .8L3.4 5.4Z', a[1], null); P('M-7 .6Q-7.4 -6.6 .6 -7.4L-2.6 -4.2L-4.6 .4Z', a[2], null); L('M-7.4 4.2Q0 9.4 8.4 3.6', b[0], 1.7); },
    pua(a, b) { P('M-2 -6L4 -17L6.4 -6ZM4 -4L15.4 -8.6L9 2Z', b[0], K, 1.1); P('M4 -17L6.4 -6L2.8 -6ZM15.4 -8.6L9 2L7.4 -1.6Z', b[1], null); H.placa(a, b); },
    pelo(a, b) { bola(b, 7.6); P('M-10 4.6L-8.6 1L-11 -2.4L-7.8 -4.4L-8 -9L-3.6 -7.8L-1 -11L1.8 -7.8L6.4 -9.4L6.4 -5L10.4 -3L7.6 .2L9.4 4L5 3.4L2.2 6L-.8 2.8L-4.4 6.2L-6 3Z', a[0], K, 1.2); P('M7.6 .2L9.4 4L5 3.4L2.2 6L-.8 2.8L2.4 .4L6.4 -5L10.4 -3Z', a[1], null); L('M-7 -.6L-5.4 -4.4M-2.4 -4L-1 -7.4M2 -2L4 -5.4', a[2], 1.1); },
    capa(a, b) { P('M-9 8L-10.4 -4L-5 -10.4L6.6 -9L9.8 -1.4L7.4 6.6L1.4 4.4L-3.4 8.6Z', a[0], K, 1.3); P('M6.6 -9L9.8 -1.4L7.4 6.6L3.6 5.2L4.6 -2.2Z', a[1], null); L('M-7.4 3.6L-7.2 -3.6L-3.6 -7.6M-1 5.4L.6 -1.4', a[2], 1.2); E(-3.2, -5.6, 2.8, 2.8, b[0], K, 1); E(-3.8, -6.2, 1.1, 1.1, W, null); },
    kimono(a, b) { P('M-9.6 7.4L-9 -5L-2.6 -9.8L6.4 -7.6L10.6 5.6L2 9.8Z', a[0], K, 1.3); P('M6.4 -7.6L10.6 5.6L2 9.8L3.6 .4Z', a[1], null); L('M-7 3.6L-6.4 -4L-2.4 -7', a[2], 1.25); L('M-8.8 5.2L1.8 7.4L9.8 3.6', K, 3.1); L('M-8.8 5.2L1.8 7.4L9.8 3.6', b[0], 1.7); },
    robot(a, b) { P('M-8.6 5L-8.8 -5L-3 -9L6 -8.4L9.4 -3L8.6 5.6L2.6 8.6L-4 8Z', a[0], K, 1.35); P('M6 -8.4L9.4 -3L8.6 5.6L2.6 8.6L4.6 -1Z', a[1], null); P('M-7.4 -4.4L-2.6 -7.6L2 -7.2L-3.4 -3L-6.8 1.6Z', a[2], null); L('M-7.6 3.4L-1.2 1L4 2.4', a[1], 1); E(3.2, -2.4, 2.4, 2.4, K, null); E(3.2, -2.4, 1.6, 1.6, b[0], null); E(2.7, -2.9, .6, .6, W, null); },
    estrella(a, b) { bola(a, 8.6); P('M-.6 -6L1 -1.8L5.4 -1.6L2 1.2L3.2 5.6L-.6 3L-4.4 5.6L-3.2 1.2L-6.6 -1.6L-2.2 -1.8Z', b[0], K, .75); },
    escamas(a) { bola(a, 8.6); for (const [x, y] of [[-4, -3], [1, -4.6], [5, -1.4], [-1.6, 1], [3, 3], [-5, 3.4], [0, 6]]) L(`M${x - 2} ${y - 1}Q${x} ${y + 2.6} ${x + 2} ${y - 1}`, a[1], 1); },
    pluma(a, b) { for (let i = 2; i >= 0; i--) { const y = i * 4.6 - 6; P(`M-9 ${y}L-3 ${y - 4}L6 ${y - 3}L10 ${y + 2}L6.4 ${y + 4.4}L4 ${y + 8}L1 ${y + 4.6}L-2 ${y + 8}L-4.4 ${y + 4.4}L-8 ${y + 6}Z`, i === 1 ? b[0] : a[0], K, 1); } L('M-6 -5L-2 -7.6', a[2], 1.2); },
    hueso(a, b) { P('M-8.6 4L-9.4 -4.6L-3 -8.8L6.6 -7.4L9.2 0L5.4 5.6L2.8 2.6L.4 7.4L-2.4 3.4L-5.4 7Z', a[0], K, 1.25); P('M6.6 -7.4L9.2 0L5.4 5.6L2.8 2.6L4.4 -2.4Z', a[1], null); E(-2.6, -2.6, 1.9, 2.2, b[0], null); E(3.4, -2.2, 1.7, 2, b[0], null); },
    nube(a, b) { H.manga(a); P('M-6.4 2.4Q-8 -.8 -4.6 -1.6Q-3.8 -5.6 -.2 -4Q3.4 -5.6 4 -1.6Q7.4 -.6 5.4 2.4Q1.6 1.2 -.4 3Q-3.2 1 -6.4 2.4Z', b[0], W, .95); },
    rayas(a, b) { bola(a, 8.4); P('M-8 -1.4Q0 2.6 8.2 -2.2L8 .8Q0 5.2 -7.8 1.6Z', b[0], null); L('M-7.4 -4.6Q0 -1.6 6.6 -5.4', b[0], 1.5); },
    llama(a, b) { H.manga(a); P('M-7.4 5.6L-6.8 -1L-4.6 1.4L-3 -4.6L-.4 .4L2.4 -6L3.6 0L6.4 -2.4L7 4.4Q0 9 -7.4 5.6Z', b[0], K, .8); L('M-4.4 4.6L-2.8 .6M1 4.8L2 -.6', b[2], 1.1); },
    dragon(a, b) { H.placa(a, b); L('M-6 -.4Q-3 -6 1 -3.4Q5 -1 1.4 1.2Q-1.6 2 -1 -.6', b[0], 1.25); },
  };
  // ------------------------------------------------------------------ antebrazos: la muñeca está en (0,0) y el codo hacia arriba (-Y)
  const A = {
    puño(a) { P('M-6.2 -1.4L-6.8 -5.6L6.6 -5.2L5.8 -1.2Z', a[0], K, 1.05); P('M2.6 -5.3L6.6 -5.2L5.8 -1.2L2.4 -1.3Z', a[1], null); L('M-5.2 -4L-.4 -3.9', a[2], 1.1); },
    guante(a, b) { P('M-5.8 .4L-7.4 -9.4L-2.4 -8L2 -11L7.2 -9L5.8 .4Z', a[0], K, 1.2); P('M2 -11L7.2 -9L5.8 .4L1.8 .4Z', a[1], null); L('M-5.4 -7.2L-4.6 -1.6', a[2], 1.3); L('M-6.4 -8L-2.4 -6.4L2 -9.2L6.4 -7.6', b[0], 1.35); },
    vendas(a, b) { P('M-5.6 0L-6 -9.4L5.8 -9.4L5.6 0Z', a[0], K, 1.1); P('M2.2 -9.4H5.8L5.6 0H2.4Z', a[1], null); L('M-5.8 -7.4L5.6 -5M-5.7 -4.4L5.6 -2', b[0], 1.05); L('M-5 -8L1 -6.8M-5 -5L1 -3.8', a[2], .85); },
    brazal(a, b) { P('M-5.8 -1L-7.2 -9.4L0 -11.6L7 -9.4L5.8 -1L0 .6Z', a[0], K, 1.25); P('M0 -11.6L7 -9.4L5.8 -1L0 .6L2 -5Z', a[1], null); L('M-5.6 -8L-4.6 -2.6', a[2], 1.4); L('M-6.8 -8.4L0 -10.4L6.6 -8.4M-5.6 -1.8L0 -.4L5.6 -1.8', b[0], 1.2); P('M0 -8L2.2 -5.2L0 -2.4L-2.2 -5.2Z', b[0], K, .7); },
    placas(a, b) { for (const y of [-6.4, -1.8]) { P(`M-6.6 ${y - 3.6}L0 ${y - 5}L6.8 ${y - 3.6}L6 ${y + 1.6}L0 ${y + 3}L-5.8 ${y + 1.6}Z`, a[0], K, 1.1); P(`M1 ${y - 4.8}L6.8 ${y - 3.6}L6 ${y + 1.6}L1 ${y + 2.8}Z`, a[1], null); L(`M-5 ${y - 2.4}L-1 ${y - 3.4}`, a[2], 1.15); } L('M-6 -10L0 -11.4L6.2 -10', b[0], 1.3); },
    muñequera(a, b) { P('M-5.8 -1.4L-6.2 -7L6 -7L5.6 -1.4Z', a[0], K, 1.1); P('M2.6 -7H6L5.6 -1.4H2.6Z', a[1], null); L('M-5.8 -4.2H5.6', b[0], 1.35); L('M-5 -5.8H-.6', a[2], 1); },
    pulsera(a) { L('M-5.6 -3.4Q0 -1.6 5.6 -3.4', K, 4); L('M-5.6 -3.4Q0 -1.6 5.6 -3.4', a[0], 2.1); L('M-4.8 -3.6Q-2.6 -2.9 -1 -2.8', a[2], 1); },
    pulseras(a, b) { for (const [y, c] of [[-6.6, b], [-3, a]]) { L(`M-5.6 ${y}Q0 ${y + 1.8} 5.6 ${y}`, K, 3.7); L(`M-5.6 ${y}Q0 ${y + 1.8} 5.6 ${y}`, c[0], 1.9); } },
    manga(a, b) { P('M-7.8 -.6L-6.6 -9.6L6.4 -9.6L8 -.6Q0 3 -7.8 -.6Z', a[0], K, 1.2); P('M2.6 -9.6H6.4L8 -.6Q5 1 2.8 1.2Z', a[1], null); L('M-5.8 -7.6L-6.2 -2.8', a[2], 1.25); L('M-7.4 -1.6Q0 1.8 7.6 -1.6', b[0], 1.7); },
    ancha(a, b) { P('M-9.6 1L-7 -10L6.6 -10L10 1Q0 6 -9.6 1Z', a[0], K, 1.25); P('M2.4 -10H6.6L10 1Q6 3.4 3 3.7Z', a[1], null); L('M-6.4 -8L-7.6 -1.2', a[2], 1.3); L('M-9 .2Q0 4.6 9.4 .2', b[0], 1.8); },
    reloj(a, b) { L('M-5.6 -4Q0 -2.2 5.6 -4', K, 4.6); L('M-5.6 -4Q0 -2.2 5.6 -4', a[0], 2.7); E(0, -3.4, 3.2, 3.2, b[0], K, 1); E(-.8, -4.2, 1, 1, W, null); },
    tubo(a, b) { P('M-5.8 0L-6 -10L6 -10L5.8 0Z', a[0], K, 1.2); P('M2.4 -10H6L5.8 0H2.6Z', a[1], null); L('M-5.8 -7.4H5.8M-5.8 -4.8H5.8M-5.8 -2.2H5.8', a[1], 1); L('M-4.2 -9V-1', a[2], 1.1); L('M-6 -9.6H6', b[0], 1.5); },
    granada(a, b) { P('M-7.8 1L-9 -8.4L-4 -12.4L5 -12L9 -7.8L7.6 1.4Z', a[0], K, 1.3); P('M5 -12L9 -7.8L7.6 1.4L2.4 1.2L4 -6Z', a[1], null); L('M-7 -7L-5.8 -1M-8.4 -6L8.4 -5.4M-8 -1.6L8 -1.2M0 -12V1', a[1], .95); L('M-6.8 -8.2L-3.4 -11', a[2], 1.3); P('M-3 -13.4H3.4V-10.6H-3Z', b[0], K, .9); },
    tatuaje(a) { L('M-4 -9L-2.4 -6L-4 -3.4M1 -9.4L2.6 -6.4L.8 -3', a[0], 1.5); },
    codera(a, b) { P('M-5.6 -12L0 -14L5.8 -12L4.8 -7L0 -5.4L-4.8 -7Z', a[0], K, 1.05); L('M-3.4 -11.2L0 -12.2', a[2], 1.1); L('M-5.6 -3Q0 -1.4 5.6 -3', K, 3.6); L('M-5.6 -3Q0 -1.4 5.6 -3', b[0], 1.9); },
  };
  // ------------------------------------------------------------------ quién lleva qué
  const DE = {}, pon = t => { for (const l of t.trim().split('\n')) { const i = l.indexOf(' '); if (i > 0) for (const id of l.slice(0, i).split(',')) DE[id] = l.slice(i + 1).trim(); } };
  // por tipo de ropa, para quien no tenga el suyo apuntado
  const ROPA = { vest: 'corta:A:B guante:A:B', robe: 'kimono:A:B ancha:A:B', coat: 'chaqueta:A:B puño:A', short: 'corta:A:B -', runner: 'chaqueta:A:B guante:A:B', cloak: 'capa:A:B guante:A:B', suit: 'manga:A guante:A:B', pack: 'corta:A:B -', plate: 'placa:A:B brazal:A:B', gi: 'gi:A:B muñequera:B:A', tunic: 'manga:A brazal:B:A', scarf: 'manga:A vendas:e8e0d0:a09888', cape: 'capa:A:B brazal:B:A', metal: 'robot:A:B tubo:A:B', ninja: 'laminas:A:B guante:A:B', mech: 'robot:A:B tubo:A:B', wing: 'pluma:A:B -', school: 'manga:A puño:A', check: 'kimono:A:B manga:A:B', show: 'chaqueta:A:B puño:fcfcff', hat: 'chaqueta:A:B puño:A', idol: 'manga:A guante:A:B', dress: 'tirante:A guante:A:B' };
  pon(`
recluta corta:7b8792:4a5a2a muñequera:2b3038:c5ee63
escopetera chaqueta:793b28:ffac5c guante:3a2a26:ffac5c
prodigio chaqueta:117e71:0b3f3a guante:f4f1e6:cf2a3c
mercenario chaqueta:b62142:20192b guante:20192b:b62142
espartano hueso:c9a34e:7a2b22 vendas:8a4f2c:4a2a1a
ingeniero corta:b0521e:8a3e14 guante:3a3330:d8a23a
peacemaker corta:c02634:e8e8ee brazal:c9ccd6:f8dc47
bakugo tirante:1d2426:ff6c29 granada:3f5a48:ff6c29
kakashi placa:3f5a2c:8fb05a brazal:2a3040:b8c4d6
levi capucha:3c5a3a:c9b48a muñequera:8a5a32:e5e7eb
harley corta:f1f1f5:dc2640 pulseras:1e3a8a:e23a52
jinx tirante:4a2c6a tatuaje:4aa8ff
vi hueso:7f8aa0:c0392b -
ratchet capucha:8a5a2a:ffc34a guante:6a4526:c9ccd6
lara tirante:1d8a86 guante:3a2a26:8a6a4a
shrek corta:e9dcb6:7a5a34 muñequera:6a4526:a8884a
korra piel brazal:2f62b0:dfe9ff
eleven corta:f5b5c8:ffffff reloj:20242c:ff5a5a
mago kimono:6a35b8:ffd263 ancha:602ba3:ffd263
proyector kimono:2f2d40:eedb7e ancha:3b3850:eedb7e
reyhielo kimono:1d55b8:fce15b ancha:164da3:fce15b
aang kimono:ef7e2b:ffd146 vendas:f6c04a:a85a1c
frieren capa:f4efe4:d59928 ancha:ede8dc:d59928
medusa escamas:23816a brazal:e0b43c:89ffd7
anubis placa:2b2a52:fdd359 brazal:fdd359:3aa0c8
zeus capa:faf7e4:ffd347 brazal:ffd347:3fa0ff
orfeo capa:5c3a86:f2cb4d pulsera:f2cb4d
atlas_1 escamas:1c8a9c brazal:e0b43c:71ffff
atlas_4 placa:e0a92c:2f6ad0 brazal:eec544:2f6ad0
sasuke kimono:e8eaf0:6d28d9 brazal:3a3f52:8b7bd8
zenitsu kimono:facc15:ffffff ancha:facc15:ffffff
rengoku llama:f8fafc:f0522a ancha:f8fafc:f0522a
nezuko kimono:f3a0c4:7c2d12 ancha:4d302c:f9a8d4
ichigo kimono:171a26:ffffff ancha:171a26:ffffff
fern capa:23202f:7e22ce ancha:e9e6f2:7e22ce
kiriko kimono:f8fafc:dc3c4e muñequera:dc3c4e:ffffff
raiden kimono:f4f6fb:2f5fd8 brazal:2f5fd8:ffd263
ezio capa:f8fafc:dc2626 brazal:6a4326:c9ccd6
yorha manga:1a1d28 guante:1a1d28:e9e6dc
marceline tirante:c0273a pulseras:3a3f52:8a90a4
yoda kimono:a98a5a:6a4a26 ancha:c9ad7c:6a4a26
gandalf kimono:9aa5b5:e5e7eb ancha:9aa5b5:e5e7eb
rockera chaqueta:2a203c:ff408e pulseras:c9ccd6:ff408e
chef manga:f6f2e8 puño:f0e8d8
boxeador manga:1e2548 muñequera:e9314a:ffffff
cientifico manga:f4f6f4 puño:f4f6f4
huesos capucha:4990ff:e7ffff puño:4990ff
medico manga:f3efe2 guante:d8453c:ffffff
enten kimono:1f2330:f34b38 ancha:1f2330:f34b38
dio chaqueta:f3be25:53ee96 pulsera:53ee96
gambito capa:8a4a34:f760c7 guante:2a2030:f760c7
trunks chaqueta:274a9c:ffe08a puño:274a9c
jinwoo capa:151b2c:8b5cf6 guante:151b2c:8b5cf6
ghostrider pua:1d2230:c9ccd6 guante:1d2230:f97316
geralt laminas:3a3f4c:b0b8c8 brazal:4a3a2c:b0b8c8
dante capa:c42230:e8c46a guante:2a2430:c9ccd6
sefirot placa:9aa5bb:e8ecf6 guante:141822:c9ccd6
leon pelo:e7d3b0:7a4320 guante:2a2430:8a90a4
terminator chaqueta:1d2028:8a90a4 guante:1d2028:c9ccd6
neo capa:15181f:22c55e manga:15181f:22c55e
tinta corta:1b1a26:df362d guante:fcfcff:c9c9d8
elastico tirante:d82831 -
giro rayas:1e4bb9:f4f6fb muñequera:f4f6fb:1e4bb9
saltarin manga:e23440 puño:e23440
gema corta:e24a78:ffea55 -
omni corta:23252f:6aea58 reloj:23252f:6aea58
ace piel codera:f0862a:3fa0e8
inosuke piel vendas:e8e0d0:8a90a4
gon chaqueta:2fae5c:f0862a muñequera:1f7a3e:f0862a
killua corta:e8ecf6:6d4bd8 muñequera:3a2a6a:ffffff
junkrat tirante:7a4a22 codera:c0782a:f0b03a
po piel vendas:c98a4a:7a4a22
velocista chaqueta:8a5a32:f58020 brazal:e9ecf4:84f4fd
cibernetico chaqueta:f0d83c:3fd8d8 tubo:9aa5bb:7fffd5
ritmo tirante:2fae5c guante:2fae5c:cefa43
subaru chaqueta:2b3650:f98824 puño:f98824
mrbeast capucha:2f62d0:f966ae puño:2f62d0
segador pua:302b44:e8e2d4 brazal:3b3654:b676eb
lich capa:35594a:97ff73 brazal:c9a34e:97ff73
joker capa:26203a:f52a42 guante:e0283c:ff8a94
atlas_2 pua:582978:b883ff brazal:3b2a5a:b883ff
atlas_3 capa:1c7a50:e8c46a vendas:8a5a32:cbffd9
itachi nube:171a26:dc2626 ancha:171a26:dc2626
ghostface capa:15171f:3a3f52 ancha:15171f:3a3f52
forjadora chaqueta:0a8a52:86ffb8 guante:f4f6fb:86ffb8
titan chaqueta:f0d23a:1d6ac0 guante:1d6ac0:f0d23a
aracnido escamas:d8283c guante:d8283c:7a1424
visor chaqueta:2450c0:fdca30 guante:fdca30:c98a1a
garras pua:f4ca2b:2f55b8 guante:2f55b8:f4ca2b
estrella estrella:1d55b0:ffffff guante:d8323f:ffffff
tron chaqueta:15203a:3df5fe placas:15203a:3df5fe
atlas_5 pelo:3a3666:282645 brazal:3a3666:57ffdd
sanji manga:1f2536 puño:3b6ad8
toji piel pulsera:3a3f52
todoroki chaqueta:2a4a9c:c9ccd6 brazal:c9ccd6:2a4a9c
allmight chaqueta:2450c0:f4f6fb guante:f4f6fb:e0283c
giorno manga:e884b8 puño:facc15
power manga:f4f6fb puño:f4f6fb
pantera placa:1b1d2a:a78bfa brazal:1b1d2a:c9ccd6
venom escamas:1a1d2c guante:1a1d2c:8a94b4
flash chaqueta:d8283c:facc15 guante:f0b81e:fff0a0
jokerdc chaqueta:7e2ec8:22c55e guante:5a2a9a:c084fc
widow manga:5a2a9a brazal:3a2a5a:ff5a8a
cloud pua:9aa5bb:c9ccd6 guante:3a2f4a:c9ccd6
jett corta:3a6ab8:bae6fd vendas:f4f6fb:8ab4d8
homer corta:f6f8fc:ffffff -
wick manga:15181f puño:fcfcff
jardinero corta:c9503c:ff4858 guante:e8c89a:a8743a
mancha corta:23364e:ff832d -
cazaespectros corta:a8865a:e8b04a guante:3a3330:69e1ff
aventurero corta:22a4e8:179cd5 -
impostor esfera:d72639:94eafa guante:d72639:8a1424
madeline chaqueta:527fc3:ef3863 puño:3a5a98
verdugo pua:5f7a38:c9ccd6 brazal:4a5a30:ff8334
blaster placa:1d52b8:f92639 guante:f92639:ffd263
thanos dragon:4a3690:f4cb52 brazal:f4cb52:c0862a
escudera placa:c9ccd6:f8cd51 brazal:a8522a:f8cd51
vegeta manga:1b3fcd guante:fcfcff:c9d4ea
genji robot:9aa5b5:7ffd3c tubo:808c93:7ffd3c
madara laminas:a81f28:f0c4a0 guante:23202f:a81f28
wonder piel brazal:c9d4ea:facc15
aquaman escamas:f08a28 brazal:1f8a4a:facc15
papyrus hueso:f8fafc:3a3040 guante:e0283c:ff8a94
zuko dragon:a02430:f0c04a brazal:7a1c24:f0c04a
guerrero corta:f0661e:155ddf muñequera:155ddf:4a8aff
karateka gi:fbf8e7:c42d3b guante:c42d3b:7a1424
hermano piel muñequera:f0b03a:7a4a22
verde piel -
broly piel brazal:3b3a4a:8bfa43
shangchi dragon:a81c2c:f0c04a brazal:3fb8f0:dff4ff
wukong dragon:b92c26:f6c334 brazal:f6c334:b92c26
gohan piel muñequera:d8283c:ff8a94
zoro gi:f4f1e8:16a34a vendas:2f7a4a:1c4a2a
hanzo dragon:475569:60a5fa brazal:8a6a3a:60a5fa
luigi manga:2fae4a puño:2fae4a
chunli kimono:2f62d0:facc15 pua:8a90a4
zagreus hueso:e8c46a:a02430 brazal:a02430:e8c46a
toph manga:e8dcb0 muñequera:2fae5c:facc15
jack kimono:f8fafc:c9d4ea ancha:f8fafc:c9d4ea
explorador manga:62a024 guante:8a5a32:ffdd61
shinobi chaqueta:ff7822:1c2036 puño:ff7822
mikasa chaqueta:a8743a:f4f1e6 puño:a8743a
joseph tirante:2f7ad0 guante:e8b04a:8a5a22
tronador capa:b02838:d8dce8 brazal:9aa5bb:ffd263
hechicero capa:a81c3a:ffb849 vendas:3a4a78:ffb849
capitan capucha:3a6a44:c9b48a muñequera:8a5a32:eae5d8
paragon manga:2b62c0 puño:2b62c0
doom capa:0f7a48:e8c46a placas:9aa5b5:c8d6e5
piccolo capa:f8f4e6:974bd5 muñequera:c0453c:ff9a8a
atlas_0 placa:e0b43c:b62837 brazal:e0b43c:b62837
atlas_6 pelo:c9d4ea:2e465d brazal:5a708a:c9e8ff
saitama manga:facc15 guante:e0283c:ff8a94
bruja capa:a81c2c:ff5a6a guante:7f1d2a:ff5a6a
loki capa:1c7a40:facc15 brazal:facc15:1c7a40
tormenta capa:1b1f2e:e8c46a brazal:e8c46a:e0f2fe
magneto placa:c0283c:8a4ad0 guante:7a3ac0:c9a0ff
moonknight capa:f8fafc:c9d4ea vendas:f4f6fb:a8b4c8
omniman capa:e0283c:f4f6fb guante:e0283c:ff8a94
gatobotas capa:2a6a82:ffb952 guante:8a5a32:ffb952
armadura robot:c41e34:7ff0ff placas:c41e34:ffd04d
genos chaqueta:3a4252:fb923c tubo:4a5262:fb923c
cyborg robot:b0bccf:ef4444 tubo:9aa5bb:3fa0ff
cadena laminas:e0951e:20192b brazal:20192b:ffd543
glacial laminas:1c4a9a:85faff brazal:8ad8ff:ffffff
escarcha laminas:0a78c0:85edff brazal:bff4ff:0a78c0
kai placa:c52123:ff982b vendas:2a2430:ff982b
cole placa:2a3048:ffbb42 vendas:3a3f52:ffbb42
jay placa:2149ad:93f2ff vendas:2a3a78:93f2ff
zane placa:eaeffa:86dafa vendas:9ab4d0:ffffff
buzz esfera:f4f6fb:8a4ad0 tubo:f4f6fb:5fd84a
demonio pua:8c172c:ff8234 brazal:3a1420:ff8234
angel pluma:f6ecdf:ffd64d guante:f0a83a:ffffff
atlas_7 pluma:e0963a:ffd576 brazal:ffd576:3fd8c8
cell escamas:7ab81e brazal:2a3a28:b8f05a
psiquico manga:1d1f36 puño:1d1f36
embaucador manga:7a8494 puño:f4f6fb
anima capa:1f2148:ffd453 puño:1f2148
infinito capucha:23264e:85e5ff puño:23264e
josuke chaqueta:262a66:f5ce42 puño:262a66
megumi manga:232f48 puño:232f48
nobara manga:232f48 puño:232f48
yuta manga:f4f6fb puño:f4f6fb
maki corta:232f48:4a5a80 vendas:3a4252:8a94a8
harry capa:171a28:dc2640 ancha:171a28:dc2640
respiro kimono:1ca070:0b2a26 ancha:1ca070:0b2a26
sonrisa chaqueta:faf7ee:f6bb35 puño:faf7ee
balatro chaqueta:3088e4:fa3352 puño:fa3352
tusk estrella:c4d8f8:f883b9 puño:c4d8f8
gyro chaqueta:4a2a68:77ed6b guante:3a2050:77ed6b
miku tirante:9fb0c0 guante:1b2436:42efdc
yor tirante:171a26 guante:171a26:facc15
minero manga:16b8b8 -
freddy esfera:8a5630:c9a06a tubo:8a5630:5a3418
cazadora esfera:f58d19:51e790 tubo:f58d19:51e790
duende -
`);
  pon('chunli kimono:2f62d0:facc15 brazal:f4f6fb:8a90a4\nstitch - -');
  let yo = null, cA = '#888888', cB = '#ffffff', tinte = null; const leidos = new Map();
  function lee(t) { let r = leidos.get(t); if (!r) { r = t.split(' ').map(q => q.split(':')); leidos.set(t, r); } return r; }
  const col = c => c === undefined ? [W, '#aea8bd', W] : Estilo.tonos(c === 'A' ? cA : c === 'B' ? cB : '#' + c);
  // Figuras.draw lo llama antes de dibujar a alguien (y con null al acabar)
  function quien(id, tipo, a, b, piel) { if (!id) { yo = null; return; } const t = DE[id] || ROPA[tipo]; yo = t ? lee(t) : null; cA = a; cB = b; tinte = piel; }
  const tiene = () => !!yo;
  function dibuja(L0, w) {   // dentro de la matriz del brazo: hombro en (0,0), mano en (0,L0)
    if (!yo) return; const g = ctx, k = w / 9.4; g.save(); g.lineCap = g.lineJoin = 'round';
    const a = yo[1]; if (a && A[a[0]] && L0 > 8) { g.save(); g.translate(0, L0 - 1); g.scale(k, k); A[a[0]](col(a[1]), col(a[2] ?? a[1])); g.restore(); }
    const h = yo[0]; if (h && H[h[0]]) { g.scale(k * 1.04, k * 1.04); H[h[0]](col(h[1]), col(h[2] ?? h[1]), Estilo.tonos(tinte || '#ffca9b')); }
    g.restore();
  }
  return { H, A, DE, pon, quien, tiene, dibuja, ROPA };
})();
