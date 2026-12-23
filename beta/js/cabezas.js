'use strict';
// Piezas para las cabezas de los personajes de las tandas (fichas-tanda*.js), miradas de frente:
// una bola entera (el cráneo no se aplasta), el pelo o el casco por encima y la cara en la mitad de
// delante, con la barbilla en el borde. Ojos en y ≈ 7,5, boca en y ≈ 13 y barbilla en y ≈ 16.
// Cada tanda le pasa sus propios pinceles: `const {craneo,orejas,ojosF}=Cabezas.piezas({P,T,oval,dot,pair,at,K,W})`.
const Cabezas = {
  piezas({ P, T, oval, dot, pair, at, K, W }) {
    return {
      craneo(c, osc = '#130d2557', luz) {
        P('M-16.2 -.6A16.2 16.2 0 0 1 16.2 -.6Q16.2 8.4 10.6 13Q6 16.4 0 16.4Q-6 16.4 -10.6 13Q-16.2 8.4 -16.2 -.6Z', c, K, 1.4);
        P('M13 -9Q17.2 4.6 8.6 13.4Q4.6 15.9 1 15.7Q9.4 11.4 11.2 3.4Q12.2 -3 10.6 -9Z', osc, null);
        if (luz) T('M-12.6 -5Q-10.4 -11.8 -3.4 -13.4', luz, 1.9);
      },
      orejas(c, osc, y = 5) { pair(() => at(16, y, 1, 0, () => { oval(0, 0, 2.7, 4, c, K, 1.1); T('M-.4 -1.8Q1.2 0 -.4 1.8', osc, 1); })); },
      // f = 1 ceño, 0 mirada tranquila
      ojosF(iris, ceja = K, f = 1, dy = 0) {
        at(0, dy, 1, 0, () => pair(() => {
          P(f ? 'M1.5 8.7L11.3 4.6Q11.9 9.4 8.8 10.7L4.4 10.9Q2.3 10.5 1.5 8.7Z' : 'M1.7 8Q5.6 3.6 11 6.2Q11.7 10.3 7.4 11.1Q2.7 11.3 1.7 8Z', W, K, .8);
          oval(6.1, 8, 1.95, 2.55, iris, K, .5); dot(6.1, 8.3, 1.05, K, null); dot(5.3, 7, .72, W, null);
          if (f) T('M.9 7.5L11.9 3.1', ceja, 2);
          else { T('M1.5 7.4Q5.6 2.9 11.5 5.7', K, 1.3); T('M2.6 3.2Q6 .9 11 2.4', ceja, 1.6); }
        }));
      },
    };
  },
};
