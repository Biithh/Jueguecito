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
  // deltoides en planos: luz arriba a la izquierda, canto en sombra
  const bola = ([m, b, h]) => {
    P('M-8.8 5.6Q-10.6 -3.4 -5.6 -8.4L1.4 -9.8Q8.8 -8.2 9 .4L6.6 7.4Q-1 9.8 -8.8 5.6Z', m, K, 1.35);
    P('M4 -8.8Q8.6 -6.4 8.4 .4L6.2 6.9Q1.4 8.6 -3 7.4L4.2 3L5.4 -2.6Z', b, null); P('M-7.6 2.2Q-8 -3.4 -4.6 -7L.4 -8.2Q-3.8 -4.2 -4.6 1.6Z', h, null);
  };
  // ------------------------------------------------------------------ hombros. a, b: tonos [medio, sombra, luz] de sus dos colores; f: piel
  // Limpios: la forma de su ropa, un plano de sombra, un brillo y como mucho un ribete. Nada de dibujitos encima.
  const canto = (d, c, w = 1.5) => { L(d, K, w + 1.5); L(d, c, w); };
  let nAros = 5;   // anillos que le quedan a Shang-Chi en ese brazo
  const H = {
    // brazo desnudo: deltoides en tres haces, con su canto en sombra
    piel(a, b, [m, s, h]) {
      P('M-7.8 6.2L-9.7 -.8Q-9.4 -5.4 -5.8 -8.2L-1 -9.8Q4.4 -10 7.2 -6.6Q9.8 -3 9 1.2L6.8 6L.6 8.8Z', m, K, 1.35); P('M4 -8.8Q9.8 -5.4 8.4 1L6.4 5.6L.6 8.2L-2.4 7.2L4.2 3.4L5.6 -2.4Z', s, null);
      P('M-8.4 -1.4L-5.8 -6.6L-.6 -8.2L-3.8 -3.6L-5 3.2Z', h, null); L('M-.2 -7.4Q-2.4 -1.6 -.2 4.2M-6.8 4.6L-3.4 5.6L-.2 4.2L4.4 4.6', s, 1.25);
    },
    gi(a, b, f) { bola(f); P('M-9 4.4Q-10.4 -6.6 -1.6 -9.6Q7.4 -9.4 9 -2.2Q3.4 -5 -1 -1.4Q-3.8 1.4 -3.6 6.2Q-7 7 -9 4.4Z', a[0]); L('M-7.2 1.6Q-7.6 -5 -1.8 -7.4', a[2], 1.25); },
    tirante(a, b, f) { bola(f); P('M-8.6 4.8Q-10 -4.4 -3.2 -8.6L-.8 -7.8Q-4.6 -2 -4 6.4Z', a[0]); L('M-7.2 1.4Q-7.2 -3.6 -4.2 -6.4', a[2], 1.1); },
    manga(a) { bola(a); L('M-4.4 5.6Q.6 3.4 4.8 5.2', a[1], 1.15); },
    corta(a, b, f) { E(0, 1.4, 7.4, 7.4, f[0], K, 1.2); bola(a); canto('M-7.6 4Q0 8.8 7.6 3.6', b[0], 1.6); },
    chaqueta(a, b) { bola(a, 8.6); L('M4.6 -6.6Q8 -1.6 5.6 5.8', b[0], 1.55); L('M-4.6 5.4Q0 3.2 3.6 5', a[1], 1.1); },
    capucha(a, b) { bola(a, 8.6); L('M-7 3.8Q-1 7.4 6 4.6', b[0], 1.6); },
    placa(a, b) {
      P('M-9.2 6.2L-10.4 -2.4Q-9.8 -6.8 -6 -9.4L1 -10.8Q6 -10.2 8.4 -7.4Q10.8 -4 10.2 .4L8.6 6.8L0 9.4Z', a[0], K, 1.35); P('M4 -9.8Q10.4 -6.4 9.6 .4L8 6.4L0 8.8L-2.6 8L5 4L6.4 -3Z', a[1], null);
      P('M-8.8 -2.4L-5.6 -7.6L.2 -9L-3.6 -5L-5.4 1.6Z', a[2], null); canto('M-9.4 3.4L-.2 6.4L9.4 3.2', b[0], 1.5);
    },
    laminas(a, b) { for (const y of [3.2, -2.6]) { P(`M-8.8 ${y + 2.6}Q-9.6 ${y - 5} 0 ${y - 6}Q9.4 ${y - 5} 8.8 ${y + 2.6}Q0 ${y + 6.4} -8.8 ${y + 2.6}Z`, a[0], K, 1.2); P(`M5 ${y - 4.8}Q9.4 ${y - 2.6} 8.6 ${y + 2.4}Q6 ${y + 3.8} 3 ${y + 4.2}Q6.4 ${y} 5 ${y - 4.8}Z`, a[1], null); L(`M-7.2 ${y + 1.6}Q0 ${y + 4.6} 7 ${y + 1.6}`, b[0], 1.15); } L('M-6 -3.4Q-4.6 -6.6 -.6 -7', a[2], 1.3); },
    esfera(a, b) { P('M-7.4 6.6L-9.4 -.6L-6.6 -7L.4 -9.4L7.6 -7L10 0L7.8 6.8L.6 9.2Z', a[0], K, 1.35); P('M7.6 -7L10 0L7.8 6.8L.6 9.2L-2.2 8.2L4.8 3.8L6 -2.4L4.4 -8Z', a[1], null); P('M-7.8 -.4L-5.4 -5.8L-.4 -7.8L-3.6 -3.4L-4.6 1.8Z', a[2], null); canto('M-8.4 3.6L.4 6.8L8.8 3.6', b[0], 1.4); },
    pua(a, b) { P('M-2.6 -6.6L2.6 -17L6 -6ZM4.4 -4.4L15 -8L9 2Z', b[0], K, 1.1); P('M2.6 -17L6 -6L2.2 -6ZM15 -8L9 2L7.4 -1.6Z', b[1], null); H.placa(a, b); },
    pelo(a, b) { ctx.scale(.86, .86); bola(b); P('M-10 4.6L-8.6 1L-11 -2.4L-7.8 -4.4L-8 -9L-3.6 -7.8L-1 -11L1.8 -7.8L6.4 -9.4L6.4 -5L10.4 -3L7.6 .2L9.4 4L5 3.4L2.2 6L-.8 2.8L-4.4 6.2L-6 3Z', a[0], K, 1.2); P('M7.6 .2L9.4 4L5 3.4L2.2 6L-.8 2.8L2.4 .4L6.4 -5L10.4 -3Z', a[1], null); L('M-7 -.6L-5.4 -4.4M-2.4 -4L-1 -7.4M2 -2L4 -5.4', a[2], 1.1); },
    capa(a) {
      P('M-9.6 7.6L-11 -2.6L-6.4 -9.2L1.2 -10.6L8.4 -7L10 0L8.4 7.8L3.6 5.2L-1.6 7.4L-5 6.2Z', a[0], K, 1.35); P('M8.4 -7L10 0L8.4 7.8L3.6 5.2L6 -1L4.6 -8.8Z', a[1], null); P('M-9.2 -1.8L-5.6 -7.4L-.2 -8.8L-4 -3.8L-5.8 3Z', a[2], null);
      L('M-1.6 6.4L.2 .4L-.4 -5.4', a[1], 1.3);
    },
    kimono(a) { P('M-9.4 8.8L-10 -2L-6 -8.6L1.4 -10L7.8 -6.4L9.8 8.8Z', a[0], K, 1.35); P('M7.8 -6.4L9.8 8.8H3.2L5.4 -.6L4 -8.6Z', a[1], null); P('M-8.4 -1.4L-5.2 -7L-.4 -8.2L-4 -3.4L-5 4Z', a[2], null); },
    barriga(a) { bola(a, 8.3); }, desnudo(a, b) { bola(b, 8.3); },
    robot(a, b) { H.esfera(a, b); E(2.8, -1.6, 2.2, 2.2, b[0], K, .9); },
    estrella(a, b) { bola(a, 8.6); P('M-.6 -6L1 -1.8L5.4 -1.6L2 1.2L3.2 5.6L-.6 3L-4.4 5.6L-3.2 1.2L-6.6 -1.6L-2.2 -1.8Z', b[0], K, .75); },
    escamas(a) { bola(a, 8.6); L('M-5.4 3.4Q-3.4 6.4 -1 4Q1 6.6 3.4 3.6', a[1], 1.1); },
    pluma(a, b) { for (let i = 2; i >= 0; i--) { const y = i * 4.6 - 6; P(`M-9 ${y}L-3 ${y - 4}L6 ${y - 3}L10 ${y + 2}L6.4 ${y + 4.4}L4 ${y + 8}L1 ${y + 4.6}L-2 ${y + 8}L-4.4 ${y + 4.4}L-8 ${y + 6}Z`, i === 1 ? b[0] : a[0], K, 1); } L('M-6 -5L-2 -7.6', a[2], 1.2); },
    hueso(a, b) { P('M-8.6 4L-9.4 -4.6L-3 -8.8L6.6 -7.4L9.2 0L5.4 5.6L2.8 2.6L.4 7.4L-2.4 3.4L-5.4 7Z', a[0], K, 1.25); P('M6.6 -7.4L9.2 0L5.4 5.6L2.8 2.6L4.4 -2.4Z', a[1], null); E(-2.6, -2.6, 1.9, 2.2, b[0], null); E(3.4, -2.2, 1.7, 2, b[0], null); },
    nube(a, b) { H.kimono(a); P('M-6.4 2.4Q-8 -.8 -4.6 -1.6Q-3.8 -5.6 -.2 -4Q3.4 -5.6 4 -1.6Q7.4 -.6 5.4 2.4Q1.6 1.2 -.4 3Q-3.2 1 -6.4 2.4Z', b[0], W, .95); },
    rayas(a, b) { bola(a, 8.4); P('M-8 -1.4Q0 2.6 8.2 -2.2L8 .8Q0 5.2 -7.8 1.6Z', b[0], null); L('M-7.4 -4.6Q0 -1.6 6.6 -5.4', b[0], 1.5); },
    llama(a) { H.kimono(a); },
  };
  // ------------------------------------------------------------------ pecho: asoma por debajo de la barbilla (y de 11 a 20) y a los lados de la cara
  const TRONCO = 'M-15.6 -6L-17 4L-13.4 13.4L-6.4 19.4H6.4L13.4 13.4L17 4L15.6 -6Q8 -13 0 -13Q-8 -13 -15.6 -6Z', LADO = 'M12.4 -4L16.4 4L13 13L6.2 18.8H0L8.4 12.6L12 4Z';
  const base = ([m, b]) => { P(TRONCO, m, K, 1.4); P(LADO, b, null); }, dos = fn => { const g = ctx; fn(); g.save(); g.scale(-1, 1); fn(); g.restore(); };
  const C = {
    piel(a, b, f) { base(f); dos(() => L('M.4 14.8Q6.4 17.6 12.6 11.4', f[1], 1.5)); L('M0 13V19', f[1], 1.4); L('M-11.6 9.6Q-7.4 14 -2.6 13.6', f[2], 1.3); dos(() => L('M9 .4L13.6 -4', f[1], 1.3)); if (a[0] !== cA) { P('M-9.4 17.2Q0 19.6 9.4 17.2L6.4 20.4H-6.4Z', a[0], K, 1.1); L('M-7.4 18.5Q-3.6 19.4 0 19.4', a[2], .9); } },
    gi(a, b, f) { base(a); P('M-7.6 8L0 19.4L7.6 8Z', f[0], K, 1); P('M2 16.4L7.6 8L3.6 8L-1 15Z', f[1], null); dos(() => P('M12.6 6.6L7.6 5.4L-1.4 18.2L1.4 19.6Z', b[0], K, 1)); },
    tirante(a, b, f) { base(f); P('M-11 5.4H-7L-4.6 12.6Q0 15.6 4.6 12.6L7 5.4H11L13 13.4L6.4 19.4H-6.4L-13 13.4Z', a[0], K, 1.1); P('M9 5.4H11L13 13.4L6.4 19.4H1L8.6 13.6Z', a[1], null); L('M-10.4 11.6L-6.6 16.2', a[2], 1.3); },
    manga(a, b) { base(a); canto('M-9.4 9.4Q0 17.6 9.4 9.4', b[0], 1.7); L('M0 15.6V19', a[1], 1.1); },
    chaqueta(a, b) { base(a); P('M-6.6 8L-3 19.4H3L6.6 8Z', '#e9ecf4', K, 1); P('M0 12L3 19.4H.4Z', '#b4b9cb', null); dos(() => P('M12.6 6L6.8 7L1.8 19.4H6.4L11 13.4Z', a[0], K, 1.05)); L('M-10.6 9.4L-6.4 15.6', b[0], 1.5); L('M10.6 9.4L6.4 15.6', b[0], 1.5); },
    capucha(a, b) { base(a); P('M-12.6 6.4Q-9 15.6 0 16.2Q9 15.6 12.6 6.4L9 4Q0 12 -9 4Z', a[0], K, 1.1); L('M-10.6 8.8Q-6.6 13.4 -1.4 14.2', a[2], 1.2); dos(() => { L('M3.4 14.6L4 19', b[0], 1.5); }); },
    placa(a, b) { base(b); P('M-15.6 3L-7.6 9.4L0 12L7.6 9.4L15.6 3L13.2 13.2L6.4 18.6L0 19.8L-6.4 18.6L-13.2 13.2Z', a[0], K, 1.2); P('M15.6 3L13.2 13.2L6.4 18.6L0 19.8V12L7.6 9.4Z', a[1], null); L('M-13.4 7L-11.2 12.4L-6.8 15.6', a[2], 1.5); L('M0 12.6V19', K, 1.1); },
    laminas(a, b) { base(a); L('M-12.6 8L4.6 19M12.6 8L-4.6 19', K, 4); L('M-12.6 8L4.6 19M12.6 8L-4.6 19', b[0], 2.2); },
    esfera(a, b) { base(a); P('M-7.6 9.6H7.6L5.2 18H-5.2Z', a[1], K, 1.1); E(0, 14.8, 2.5, 2.5, b[0], K, .9); L('M-11.6 9L-9 13.6', a[2], 1.5); },
    pua(a, b) { C.placa(a, b); L('M-12 9.6L-7 14.2L0 16.4L7 14.2L12 9.6', b[0], 1.4); },
    pelo(a) { base(a); P('M-12.6 7L-10.6 13L-8 11.6L-6.4 17L-3 14.6L0 20L3 14.6L6.4 17L8 11.6L10.6 13L12.6 7Q0 14 -12.6 7Z', a[2], K, 1); },
    capa(a, b) { base(Estilo.tonos(Estilo.mix(a[0], '#0b0920', .42))); dos(() => { P('M15.6 -2L17 4L13.4 13.4L8.6 17.2L6.6 10.6L10.6 4Z', a[0], K, 1.15); L('M10.4 14L12.6 6', a[1], 1.2); }); L('M-8.8 11.6Q0 18.6 8.8 11.6', K, 3.2); L('M-8.8 11.6Q0 18.6 8.8 11.6', b[0], 1.7); E(0, 15, 2.3, 2.3, b[0], K, .9); E(-.7, 14.3, .7, .7, W, null); },
    kimono(a, b, f) { base(a); P('M-6.4 8L0 16.8L6.4 8Z', f[0], K, 1); dos(() => P('M12 5L6.8 6L-1.6 17.6L1.6 19.8Z', b[0], K, 1)); P('M-9.6 16.4H9.6L6.4 19.8H-6.4Z', b[1], K, 1); },
    estrella(a, b) { C.manga(a, b); }, escamas(a, b) { base(a); dos(() => L('M1 14.6Q3.4 17.6 5.8 14Q8.2 15.4 10.6 10.6', a[1], 1.2)); canto('M-10 8.6Q0 16 10 8.6', b[0], 1.6); },
    pluma(a, b) { C.manga(a, b); }, hueso(a, b, f) { C.piel(a, b, f); }, nube(a, b) { C.capa(a, b); }, llama(a, b, f) { C.gi(a, b, f); },
    barriga(a, b) { base(a); P('M-9 8Q-9.6 17.4 0 18.6Q9.6 17.4 9 8Z', b[0], K, 1); P('M9 8Q9.6 17.4 0 18.6Q5.6 14.6 5.6 8Z', b[1], null); }, desnudo(a, b) { C.barriga(a, b); },
    rayas(a, b) { base(a); L('M-13.6 9.6Q0 19 13.6 9.6', b[0], 1.9); L('M-10 14.8Q0 21 10 14.8', b[0], 1.7); },
  };
  C.corta = C.manga; C.robot = C.esfera;
  // ------------------------------------------------------------------ antebrazos: la muñeca está en (0,0) y el codo hacia arriba (-Y)
  const A = {
    puño(a) { P('M-6.2 -.8Q-7 -3.4 -6.6 -5.6Q0 -4 6.6 -5.6Q7 -3.4 6.2 -.8Q0 .8 -6.2 -.8Z', a[0], K, 1.05); L('M-5.2 -3.8Q-3 -3 -.6 -2.9', a[2], 1.05); },
    guante(a, b) { P('M-5.8 .6Q-6.4 -5 -7.6 -9.4Q0 -7 7.6 -9.4Q6.4 -5 5.8 .6Z', a[0], K, 1.2); P('M2.6 -8.2Q5.4 -8.6 7.6 -9.4Q6.4 -5 5.8 .6H2.2Q3.4 -4 2.6 -8.2Z', a[1], null); L('M-5.6 -6.8Q-5 -4 -4.6 -1.4', a[2], 1.25); L('M-6.8 -8Q0 -5.8 6.8 -8', b[0], 1.5); },
    vendas(a, b) { P('M-5.6 0L-6 -9.4L5.8 -9.4L5.6 0Z', a[0], K, 1.1); P('M2.2 -9.4H5.8L5.6 0H2.4Z', a[1], null); L('M-5.8 -7L5.6 -5.2M-5.7 -3.6L5.6 -1.8', b[0], 1.05); },
    brazal(a, b) { P('M-5.8 .4Q-6.2 -5 -6.8 -9.8Q0 -8 6.8 -9.8Q6.2 -5 5.8 .4Q0 1.8 -5.8 .4Z', a[0], K, 1.2); P('M2.8 -8.8Q5 -9.2 6.8 -9.8Q6.2 -5 5.8 .4Q4.4 .9 2.6 1Q3.6 -4 2.8 -8.8Z', a[1], null); L('M-5 -7Q-4.6 -4 -4.4 -2', a[2], 1.35); L('M-6.2 -8.4Q0 -6.6 6.2 -8.4M-5.4 -1.2Q0 .2 5.4 -1.2', b[0], 1.15); },
    placas(a, b) { for (const y of [-6.4, -1.8]) { P(`M-6.4 ${y - 3.4}Q0 ${y - 2} 6.4 ${y - 3.4}L5.8 ${y + 1.8}Q0 ${y + 3.4} -5.8 ${y + 1.8}Z`, a[0], K, 1.1); P(`M2.4 ${y - 2.8}Q4.6 ${y - 3} 6.4 ${y - 3.4}L5.8 ${y + 1.8}Q4 ${y + 2.5} 2 ${y + 2.6}Z`, a[1], null); L(`M-5 ${y - 1.4}L-4.7 ${y + .6}`, a[2], 1.2); } L('M-6 -9.4Q0 -8 6 -9.4', b[0], 1.35); },
    muñequera(a, b) { P('M-5.8 -1Q-6.4 -4 -6.2 -7Q0 -5.4 6.2 -7Q6.4 -4 5.8 -1Q0 .6 -5.8 -1Z', a[0], K, 1.1); L('M-5.8 -3.8Q0 -2.2 5.8 -3.8', b[0], 1.25); },
    pulsera(a) { L('M-5.6 -3.4Q0 -1.6 5.6 -3.4', K, 4); L('M-5.6 -3.4Q0 -1.6 5.6 -3.4', a[0], 2.1); L('M-4.8 -3.6Q-2.6 -2.9 -1 -2.8', a[2], 1); },
    pulseras(a, b) { for (const [y, c] of [[-6.6, b], [-3, a]]) { L(`M-5.6 ${y}Q0 ${y + 1.8} 5.6 ${y}`, K, 3.7); L(`M-5.6 ${y}Q0 ${y + 1.8} 5.6 ${y}`, c[0], 1.9); } },
    manga(a, b) { P('M-7.4 -.4L-6.4 -9.6Q0 -8.4 6.4 -9.6L7.4 -.4Q0 2.4 -7.4 -.4Z', a[0], K, 1.2); P('M3 -9Q4.8 -9.2 6.4 -9.6L7.4 -.4Q5.4 .6 2.8 1Q3.8 -4 3 -9Z', a[1], null); L('M-5.8 -7Q-6 -4.6 -6.1 -3', a[2], 1.2); L('M-7 -1.4Q0 1.2 7 -1.4', b[0], 1.5); },
    ancha(a, b) { P('M-9.4 1L-6.8 -12Q0 -11 6.8 -12L9.4 1Q0 4.6 -9.4 1Z', a[0], K, 1.25); P('M3.2 -11.5Q5.2 -11.6 6.8 -12L9.4 1Q6.8 2.2 3.6 2.6Q5 -5 3.2 -11.5Z', a[1], null); L('M-6.2 -9Q-7 -5.4 -7.4 -2.4', a[2], 1.25); L('M-8.9 -.2Q0 3.2 8.9 -.2', b[0], 1.7); },
    aros(a) { for (let i = 0; i < nAros; i++) { const y = -1.4 - i * 2.75; L(`M-6 ${y}Q0 ${y + 2} 6 ${y}`, K, 3.5); L(`M-6 ${y}Q0 ${y + 2} 6 ${y}`, a[0], 2); L(`M-5 ${y - .1}Q-3 ${y + .7} -1.2 ${y + .9}`, a[2], .8); } },
    reloj(a, b) { L('M-5.6 -4Q0 -2.2 5.6 -4', K, 4.6); L('M-5.6 -4Q0 -2.2 5.6 -4', a[0], 2.7); E(0, -3.4, 3.2, 3.2, b[0], K, 1); E(-.8, -4.2, 1, 1, W, null); },
    tubo(a, b) { P('M-5.8 .4L-6.2 -10Q0 -8.6 6.2 -10L5.8 .4Q0 1.8 -5.8 .4Z', a[0], K, 1.2); P('M2.8 -9.2Q4.6 -9.5 6.2 -10L5.8 .4Q4.4 .9 2.6 1Z', a[1], null); L('M-4.6 -7.4L-4.4 -2', a[2], 1.15); L('M-5.8 -8.6Q0 -7.2 5.8 -8.6', b[0], 1.5); L('M-5.7 -3Q0 -1.6 5.7 -3', a[1], 1.05); },
    granada(a, b) { P('M-7.8 1L-9 -8.4L-4 -12.4L5 -12L9 -7.8L7.6 1.4Z', a[0], K, 1.3); P('M5 -12L9 -7.8L7.6 1.4L2.4 1.2L4 -6Z', a[1], null); L('M-7 -7L-5.8 -1M-8.4 -6L8.4 -5.4M-8 -1.6L8 -1.2M0 -12V1', a[1], .95); L('M-6.8 -8.2L-3.4 -11', a[2], 1.3); P('M-3 -13.4H3.4V-10.6H-3Z', b[0], K, .9); },
    carne([m, b, h]) { P('M-5.2 .8Q-8.6 -4.4 -7 -10.4L-1.6 -13.2L5 -11.6Q8.6 -6.6 5.4 .8Z', m, K, 1.2); P('M3.6 -11.8L5 -11.6Q8.6 -6.6 5.4 .8H.4L4.2 -5Z', b, null); P('M-5.6 -3Q-6.8 -7.2 -5.4 -10L-1.8 -11.8Q-4 -7.6 -3.4 -2.6Z', h, null); },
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
korra tirante:4a8ac8 brazal:2f62b0:dfe9ff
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
ace piel:1f2937 codera:f0862a:3fa0e8
inosuke piel:c8d4e6 vendas:e8e0d0:8a90a4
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
aracnido manga:d8283c guante:d8283c:7a1424
visor chaqueta:2450c0:fdca30 guante:fdca30:c98a1a
garras pua:f4ca2b:2f55b8 guante:2f55b8:f4ca2b
estrella manga:1d55b0 guante:d8323f:ffffff
tron chaqueta:15203a:3df5fe placas:15203a:3df5fe
atlas_5 pelo:3a3666:282645 brazal:3a3666:57ffdd
sanji manga:1f2536 puño:3b6ad8
toji piel pulsera:3a3f52
todoroki chaqueta:2a4a9c:c9ccd6 brazal:c9ccd6:2a4a9c
allmight chaqueta:2450c0:f4f6fb guante:f4f6fb:e0283c
giorno manga:e884b8 puño:facc15
winston placa:dfe5ee:58d8ff tubo:59667c:58d8ff
dk pelo:7a4020:5a2c16 -
centella desnudo:1c5df0:ffcf9c -
caos barriga:1d1b26:fcfcff -
power manga:f4f6fb puño:f4f6fb
pantera placa:1b1d2a:a78bfa brazal:1b1d2a:c9ccd6
venom manga:1a1d2c guante:1a1d2c:8a94b4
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
thanos placa:4a3690:f4cb52 brazal:f4cb52:c0862a
escudera placa:c9ccd6:f8cd51 brazal:a8522a:f8cd51
vegeta manga:1b3fcd guante:fcfcff:c9d4ea
genji robot:9aa5b5:7ffd3c tubo:808c93:7ffd3c
madara laminas:a81f28:f0c4a0 guante:23202f:a81f28
wonder escamas:c8283c:facc15 brazal:c9d4ea:facc15
aquaman escamas:f08a28 brazal:1f8a4a:facc15
papyrus hueso:f8fafc:3a3040 guante:e0283c:ff8a94
zuko placa:a02430:f0c04a brazal:7a1c24:f0c04a
guerrero corta:f0661e:155ddf muñequera:155ddf:4a8aff
karateka gi:fbf8e7:c42d3b guante:c42d3b:7a1424
hermano piel:2f3d58 muñequera:f0b03a:7a4a22
verde piel:6d3fa8 -
broly piel:c8303c:f0d060 brazal:3b3a4a:8bfa43
shangchi chaqueta:a81c2c:f0c04a aros:f0b93a:fff0b0
wukong placa:b92c26:f6c334 brazal:f6c334:b92c26
gohan gi:4c1d95:d8283c muñequera:d8283c:ff8a94
zoro gi:f4f1e8:16a34a vendas:2f7a4a:1c4a2a
hanzo gi:475569:60a5fa brazal:8a6a3a:60a5fa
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
cell manga:7ab81e brazal:2a3a28:b8f05a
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
  let ey = '', yo = null, cA = '#888888', cB = '#ffffff', tinte = null; const leidos = new Map();
  function lee(t) { let r = leidos.get(t); if (!r) { r = t.split(' ').map(q => q.split(':')); leidos.set(t, r); } return r; }
  const col = c => c === undefined ? [W, '#aea8bd', W] : Estilo.tonos(c === 'A' ? cA : c === 'B' ? cB : '#' + c);
  // Figuras.draw lo llama antes de dibujar a alguien (y con null al acabar)
  function quien(id, tipo, a, b, piel) { if (!id) { yo = null; return; } ey = id; const t = DE[id] || ROPA[tipo]; yo = t ? lee(t) : null; cA = a; cB = b; tinte = piel; }
  const tiene = () => !!yo;
  function dibuja(L0, w) {   // dentro de la matriz del brazo: hombro en (0,0), mano en (0,L0)
    if (!yo) return; const g = ctx, k = w / 9.4; g.save(); g.lineCap = g.lineJoin = 'round';
    const a = yo[1], ante = () => { if (a && A[a[0]] && L0 > 8) { g.save(); g.translate(0, L0 - 1); g.scale(k, k); A[a[0]](col(a[1]), col(a[2] ?? a[1])); g.restore(); } }, h = yo[0], aros = a && a[0] === 'aros';
    if (h && h[0] === 'piel' && L0 > 8) { g.save(); g.translate(0, L0 - 1); g.scale(k, k); A.carne(Estilo.tonos(tinte || '#ffca9b')); g.restore(); }
    if (!aros) ante();
    if (h && H[h[0]]) { g.save(); g.scale(k * 1.04, k * 1.04); H[h[0]](col(h[1]), col(h[2] ?? h[1]), Estilo.tonos(tinte || '#ffca9b')); g.restore(); }
    if (aros) ante();   // los anillos de Shang-Chi, por encima de la manga
    g.restore();
  }
  // lo que lleva en el pecho quien lo lleva de verdad (sitio: x -8…8, y 12…19)
  const EMBLEMA = {
    paragon() { P('M-6.8 13.4L-4.6 11.6H4.6L6.8 13.4L0 20Z', '#f4c22f', K, 1); P('M-4.8 13.6L-3.6 12.8H3.6L4.8 13.6L0 18.2Z', '#d8232f', null); L('M2 13.8Q-2 13 -1.4 14.8Q1.8 15.4 .8 16.6L-.8 16.6', '#f4c22f', .9); },
    armadura() { E(0, 15.2, 3.3, 3.3, '#ffd04d', K, 1); E(0, 15.2, 2.1, 2.1, '#d8fbff', '#58d8ff', .8); },
    aracnido() { E(0, 15.4, 1.3, 2, K, null); dos(() => L('M.6 14.6L3 12.8L4.6 13.4M.8 15.4L4.4 15.6M.8 16.2L3 18', K, .8)); },
    estrella() { P('M0 11.4L1.4 14.4L4.7 14.7L2.2 16.8L3 19.6L0 18L-3 19.6L-2.2 16.8L-4.7 14.7L-1.4 14.4Z', W, K, .8); },
    sombra() { P('M0 13.6L.8 12.6L1.4 14L6.6 13.4Q5.8 17.6 2.6 16.6L0 19L-2.6 16.6Q-5.8 17.6 -6.6 13.4L-1.4 14L-.8 12.6Z', K, '#8a90a4', .7); },
    flash() { E(0, 15.4, 3.5, 3.5, '#fcfcff', K, .9); P('M1.4 11.8L-2.2 16H-.2L-1.4 19L2.4 14.8H.4Z', '#facc15', K, .6); },
    boxeador() { E(5.4, 13.6, 1.3, 1.3, '#ffd263', K, .7); }, infinito() { L('M-7 11.4Q0 15.8 7 11.4', '#8fa4ff', .9); },
    ghostrider() { L('M-9 9L8.4 17.6', K, 3.6); L('M-9 9L8.4 17.6', '#c9ccd6', 1.7); },
    thanos() { P('M-3 12.6H3L0 18Z', '#f4cb52', K, .9); },
    tronador() { dos(() => { E(5, 13.4, 1.9, 1.9, '#d8dce8', K, .9); }); E(0, 16.6, 1.9, 1.9, '#d8dce8', K, .9); },
    genos() { E(0, 15.2, 2.7, 2.7, '#fb923c', K, 1); E(0, 15.2, 1.3, 1.3, '#fff3c4', null); }, cyborg() { E(0, 15.2, 2.9, 2.9, '#ef4444', K, 1); E(-.6, 14.6, .9, .9, W, null); },
    magneto() { L('M-7 12Q0 18.4 7 12', '#f0b0ff', 1.2); }, wonder() { P('M-8.4 11.4L-3.4 14.6L0 13L3.4 14.6L8.4 11.4L5.6 17L2 16L0 18L-2 16L-5.6 17Z', '#facc15', K, .9); },
    omniman() { P('M-9 9.4L0 17.4L9 9.4L6 19.8H-6Z', '#f4f6fb', K, 1); }, titan() { P('M-3.4 11.6L0 19.6L3.4 11.6Z', '#1d6ac0', K, .9); },
    allmight() { P('M-6 11L0 19.6L6 11L2.4 11.6L0 14.6L-2.4 11.6Z', '#e0283c', K, .9); }, shangchi() { P('M-1.4 12H1.4V19.6H-1.4Z', '#f0c04a', K, .8); },
    elastico() { P('M-7 8L-4 19.4H4L7 8Z', '#ffca9b', K, 1); L('M-2.6 15.6L2.6 19M2.6 15.6L-2.6 19', '#b04a3c', 1.1); }, vegeta() { P('M-12.6 9L-6 13H6L12.6 9L10.6 15.6L5 19.6H-5L-10.6 15.6Z', '#f6fbff', K, 1); L('M-9 14.4H9M-7.4 17H7.4', '#e8c04a', 1.1); },
    guerrero(f) { P('M-7 8L0 16.6L7 8Z', f[0], K, 1); P('M-7.4 12.4L-1 17.4L1.4 15.6', null, '#1d4fc0', 1.4); L('M-9.6 9.8L0 18L9.6 9.8', '#1d4fc0', 2); },
  };
  // pecho del que se está dibujando; false si no tiene ropa apuntada
  function torax() { if (!yo) return false; const h = yo[0], fn = C[h[0]] || C.manga; fn(col(h[1] ?? 'A'), col(h[2] ?? 'B'), Estilo.tonos(tinte || '#ffca9b')); if (EMBLEMA[ey]) EMBLEMA[ey](Estilo.tonos(tinte || '#ffca9b')); return true; }
  return { C, torax, H, A, DE, pon, quien, tiene, dibuja, ROPA, aros: n => { nAros = n; } };
})();
