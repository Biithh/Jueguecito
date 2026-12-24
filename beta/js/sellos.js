'use strict';
// =============================================================== el sello de cada personaje en sus explosiones (beta)
// estallidos.js pone la materia (fuego, tinta, ki…) y el color; aquí va lo que hace única la de cada uno: qué salta de ella, cómo salta y qué onda la abre.
//   Personaje nuevo → apuntarlo en DE con pon('pieza', 'id+forma:colorA:colorB …').  forma: s salta y bota · g sale en espiral · u sube flotando · c corona que se abre · r recto y rápido · l llueve
//   Sin colores usa los de la propia explosión. Piezas: P (trazos en una rejilla de -13 a 13; a y b los dos colores, w blanco, k tinta, s raya de tinta, l raya gruesa del color a) o 't字' (una letra o un signo).
//   El número de personaje va dentro de rings[].boom (1 + materia + 40 × quién), así llega también al invitado.
const Sellos = (() => {
  const { sin, cos, PI, min, max, floor, abs } = Math, T = PI * 2, INK = '#17121d';
  const sat = n => n < 0 ? 0 : n > 1 ? 1 : n, sd = n => { const v = sin(n * 127.1 + 311.7) * 43758.5453; return v - floor(v); }, sale = x => 1 - (1 - sat(x)) ** 3;
  const n1 = v => Math.round(v * 10) / 10, o = (x, y, r, r2) => `M${x - r} ${y}A${r} ${r2 || r} 0 1 1 ${x + r} ${y}A${r} ${r2 || r} 0 1 1 ${x - r} ${y}Z`;
  const est = (n, R, r, g) => { let s = ''; for (let i = 0; i < n * 2; i++) { const a = (g || 0) - PI / 2 + i * PI / n, d = i % 2 ? r : R; s += (i ? 'L' : 'M') + n1(cos(a) * d) + ' ' + n1(sin(a) * d); } return s + 'Z'; };
  const pol = (n, R, g) => { let s = ''; for (let i = 0; i < n; i++) { const a = (g || 0) - PI / 2 + i * T / n; s += (i ? 'L' : 'M') + n1(cos(a) * R) + ' ' + n1(sin(a) * R); } return s + 'Z'; };
  const flor = (n, d, r) => { let s = ''; for (let i = 0; i < n; i++) { const a = i * T / n - PI / 2; s += o(n1(cos(a) * d), n1(sin(a) * d), r); } return s; };
  const copo = (() => { let s = ''; for (let i = 0; i < 6; i++) { const a = i * T / 6, p = (d, b) => n1(cos(a + b) * d) + ' ' + n1(sin(a + b) * d); s += `M0 0L${p(11, 0)}M${p(6, 0)}L${p(10, .42)}M${p(6, 0)}L${p(10, -.42)}`; } return s; })();
  const P = {
    estrella: 'a' + est(5, 12, 5.4) + '|b' + est(5, 6, 2.8), destello: 'a' + est(4, 13, 3.4) + '|w' + est(4, 6.5, 1.7), puas: 'a' + est(8, 12, 5) + '|b' + est(8, 6, 2.6), sol: 'a' + est(12, 13, 8.4) + '|b' + o(0, 0, 6),
    corazon: 'aM0 11C-15 0 -11 -12 -4.5 -10Q-1 -9 0 -5Q1 -9 4.5 -10C11 -12 15 0 0 11Z|wM-7 -3Q-7 -7 -3.6 -7.4Q-5.6 -5 -5.4 -1Z', luna: 'aM5 -11A11.5 11.5 0 1 0 5 11A9.6 9.6 0 1 1 5 -11Z|wM-5 -7Q-9 -2 -7 4Q-7.4 -2 -5 -7Z',
    murcielago: 'aM0 -3L2 -7L3 -3Q8 -8 14 -5Q9.5 -3 9.6 3Q6.5 0 4.4 4Q2 1.4 0 7Q-2 1.4 -4.4 4Q-6.5 0 -9.6 3Q-9.5 -3 -14 -5Q-8 -8 -3 -3L-2 -7Z|b' + o(-1.2, -1.6, .8) + o(1.2, -1.6, .8),
    calavera: 'aM-9 -1A9 9.4 0 1 1 9 -1Q9 3 5.4 4.4V10H-5.4V4.4Q-9 3 -9 -1Z|k' + o(-3.6, -1, 2.5, 2.9) + o(3.6, -1, 2.5, 2.9) + 'M-1.4 4L0 1.6L1.4 4Z|sM-2.6 6V10M0 6V10M2.6 6V10',
    hueso: 'aM-7 -2.3H7Q6 -6.4 9.6 -6Q12.6 -5 11 -1.6Q13.6 0 12 3.4Q9.6 6.4 7 2.3H-7Q-6 6.4 -9.6 6Q-12.6 5 -11 1.6Q-13.6 0 -12 -3.4Q-9.6 -6.4 -7 -2.3Z',
    moneda: 'a' + o(0, 0, 11) + '|b' + o(0, 0, 7.6) + '|aM-1.7 -4.6H1.7V4.6H-1.7Z', billete: 'aM-13 -7H13V7H-13Z|bM-11 -5H11V5H-11Z|a' + o(0, 0, 3.4), naipe: 'wM-7.6 -11H7.6V11H-7.6Z|aM0 -6.6L4.6 0L0 6.6L-4.6 0Z', corazones: 'wM-7.6 -11H7.6V11H-7.6Z|aM0 5C-8 0 -5 -6 -2 -5Q-.4 -4.4 0 -2.4Q.4 -4.4 2 -5C5 -6 8 0 0 5Z',
    nota: 'aM-2 -12L9.6 -9V-3.4L1.4 -5.6V6.4A5 4 0 1 1 -2 3Z', corchea: 'aM-6 -11L9 -13V5A4 3.4 0 1 1 6 2V-6L-3 -4.4V8A4 3.4 0 1 1 -6 5Z', disco: 'a' + o(0, 0, 12) + '|b' + o(0, 0, 4.4) + '|k' + o(0, 0, 1.4) + '|sM-8 -4A9 9 0 0 1 -3 -8.4M8 4A9 9 0 0 1 3 8.4',
    hoja: 'aM-12 0Q-4 -10 12 0Q-4 10 -12 0Z|sM-9 0H8M-3 0L1 -3.4M1 0L4 2.6', petalo: 'aM-11 0Q-4 -9 6 -6L11 -1.4L8 0L11 2L6 6Q-4 9 -11 0Z|bM-8 0Q-3 -4 3 -2.4Q-2 0 -8 0Z', flor: 'a' + flor(5, 6.4, 5) + '|b' + o(0, 0, 4), rosa: 'a' + o(0, 0, 10) + '|b' + o(1, -1, 6.6) + '|a' + o(0, 0, 3.8) + '|sM-6 -4Q0 -9 6 -3',
    pluma: 'aM-11 8Q-10 -7 11 -10Q9 5 -6 6.4L-10 12Z|sM-9 9L6 -6M-3.4 4L1 4M0 0L5 0', copo: 'l' + copo, cristal: 'aM0 -13L5.4 -4L3.4 12H-3.4L-5.4 -4Z|bM0 -13L-5.4 -4L-1 -2Z|wM0 -13L5.4 -4L1 -3Z', gota: 'aM0 -13Q9 0 8 5A8 7.6 0 0 1 -8 5Q-9 0 0 -13Z|wM-5 5Q-5 0 -2.6 -4Q-2.6 2 -1.4 7Q-4 8 -5 5Z', burbuja: 'l' + o(0, 0, 10) + '|wM-6 -4Q-4 -8 0 -8Q-3 -5 -4.4 -2Z',
    llama: 'aM0 -14Q1 -8 6 -4.4Q11 1 8 8Q3 13 -3.4 11Q-10 8.4 -8.6 1Q-7 -3 -4 -4.4Q-4 0 -2 0Q-3 -8 0 -14Z|bM0 -4Q4.6 1 4.4 5.4Q2 9.6 -2 8.6Q-5.6 6.6 -4.4 3Q-2 4.4 -1 3Q-1 -1 0 -4Z', rayo: 'aM4 -14L-8 1.4H-1L-4.4 14L9 -3H1.4Z|wM1 -7L-4 0H.6Z',
    engranaje: 'a' + (() => { let s = ''; for (let i = 0; i < 32; i++) { const a = i * T / 32, d = i % 4 < 2 ? 12 : 8.8; s += (i ? 'L' : 'M') + n1(cos(a) * d) + ' ' + n1(sin(a) * d); } return s + 'Z'; })() + '|k' + o(0, 0, 4) + '|b' + o(0, 0, 2.2), tuerca: 'a' + pol(6, 11) + '|k' + o(0, 0, 5) + '|sM-6 -5L0 -8.6', tornillo: 'aM-13 -5.6H-7V-2.6H10L13.6 0L10 2.6H-7V5.6H-13Z|sM-3 -2.6L-1 2.6M1 -2.6L3 2.6M5 -2.6L7 2.6', casquillo: 'aM-11 -4.4H6Q11 -4 13 0Q11 4 6 4.4H-11Z|bM-11 -4.4H-6.6V4.4H-11Z|wM-5 -3H5V-1.4H-5Z',
    cuchillo: 'aM-2 -3.6H9L14 0Q10 3.4 5 3.4H-2Z|bM-13 -2.8H-2V3H-13Z', shuriken: 'a' + est(4, 13, 4) + '|k' + o(0, 0, 2.2), kunai: 'aM14 0L2 -5.6L-2.4 0L2 5.6Z|bM-9 -1.8H-2V1.8H-9Z|l' + o(-11, 0, 2), aguja: 'aM15 0L-9 -2.8L-13 0L-9 2.8Z|k' + o(-9, 0, 1), flecha: 'bM-11 -1.3H6V1.3H-11Z|aM14 0L5 -5V5Z|aM-13 -5L-7 -1V1L-13 5L-10 0Z', espada: 'aM14 0L10 -2.8H-4V2.8H10Z|bM-6 -6H-3.6V6H-6Z|bM-13 -1.8H-6V1.8H-13Z|wM-3 -1.6H9V-.4H-3Z', katana: 'aM14 -4Q4 1 -5 1.4L-5 4Q6 4 14 -4Z|bM-6.6 -.6H-4V6H-6.6Z|kM-13 1.4H-6V4.4H-13Z', hacha: 'bM-13 -1.6H8V1.6H-13Z|aM2 -1Q0 -10 8 -12Q14 -5 12 3Q7 0 2 -1Z', martillo: 'bM-13 -1.6H4V1.6H-13Z|aM2 -8H12V8H2Z|wM4 -6H10V-4H4Z',
    garra: 'aM-11 -9Q3 -9 12 1Q1 -4 -11 -9ZM-12 -1Q1 -1 10 8Q0 3.4 -12 -1ZM-10 7Q-2 7 5 12.6Q-3 11 -10 7Z', colmillo: 'aM-6.4 -10H6.4Q5.4 4 0 14Q-5.4 4 -6.4 -10Z|bM-6.4 -10H6.4L6 -6H-6Z', ojo: 'wM-13 0Q0 -12 13 0Q0 12 -13 0Z|a' + o(0, 0, 5.4) + '|k' + o(0, 0, 2.6), equis: 'aM-10 -6L-6 -10L0 -4L6 -10L10 -6L4 0L10 6L6 10L0 4L-6 10L-10 6L-4 0Z', cruz: 'aM-4 -11H4V-4H11V4H4V11H-4V4H-11V-4H-4Z',
    pixel: 'aM-8 -8H8V8H-8Z|bM-8 -8H8V-4H-4V8H-8Z', cubo: 'aM-9 -9H9V9H-9Z|bM-9 -9H9V-4H-9Z|sM-3 -9V-4M4 -9V-4M-9 2H-2M3 5H9', ladrillo: 'aM-12 -7H12V7H-12Z|sM-12 0H12M-3 -7V0M4 0V7M-8 0V7', roca: 'aM-11 2L-7 -8L3 -11L11 -3L9 8L-3 10Z|bM-7 -8L3 -11L1 -3L-6 0Z', gema: 'aM-11 -3L-6 -10H6L11 -3L0 12Z|bM-6 -10H6L3.4 -3H-3.4Z|wM-11 -3L-6 -10L-3.4 -3Z', esmeralda: 'aM0 -13L8 -5V5L0 13L-8 5V-5Z|bM0 -13L-8 -5V5L-3 2V-3Z|wM0 -13L8 -5L3 -3L-3 -3Z', triangulo: 'a' + pol(3, 12) + '|b' + pol(3, 5.4), hexagono: 'l' + pol(6, 10.5) + '|b' + pol(6, 4.4), rombo: 'aM0 -12L7 0L0 12L-7 0Z|bM0 -12L-7 0L0 2Z', escama: 'aM-9 -7Q0 -11 9 -7Q9 5 0 13Q-9 5 -9 -7Z|bM-6 -5Q0 -7.6 3 -5.6Q0 2 -2 6Q-6 1 -6 -5Z',
    huella: 'a' + o(0, 4, 6.4, 5.4) + o(-8, -3, 2.8, 3.6) + o(-3, -8, 2.8, 3.6) + o(3, -8, 2.8, 3.6) + o(8, -3, 2.8, 3.6), pez: 'aM13 0Q4 -9 -5 -1L-13 -7V7L-5 1Q4 9 13 0Z|k' + o(8, -1.6, 1.3) + '|sM3 -4Q1 0 3 4', platano: 'aM-10 -6Q-4 6 11 2.4Q9 9.6 0 9.6Q-11 8 -13.4 -5Z|kM-13.4 -5L-10 -6L-11 -9L-13 -8Z', seta: 'aM-12 0Q-11 -12 0 -12Q11 -12 12 0Z|wM-6 0H6V8Q0 11 -6 8Z|w' + o(-6, -4, 2.4) + o(5, -6, 2.8), huevo: 'a' + o(0, 1, 9, 11.6) + '|bM-9 1L-5 -3L-1 2L3 -3L9 1L8 6L4 3L0 7L-5 3L-8 6Z', calabaza: 'a' + o(-5, 1, 7, 9) + o(5, 1, 7, 9) + o(0, 1, 6, 9.6) + '|kM-7 -3L-3 0H-7ZM7 -3L3 0H7ZM-8 4L-4 3L0 5L4 3L8 4Q0 10 -8 4Z|bM-1.6 -8H1.6L3 -12H0Z', zanahoria: 'aM14 0Q2 -8 -6 -5.6V5.6Q2 8 14 0Z|bM-6 -4L-13 -7L-10 -1L-14 1L-10 3L-12 7L-6 4Z|sM0 -5V-2M4 4V1', rosquilla: 'a' + o(0, 0, 11.4) + '|k' + o(0, 0, 3.8) + '|bM-7 -6L-4 -8L-3.4 -6.6ZM5 -7L8 -4L6.6 -3.4ZM7 5L4 8L3.4 6.6ZM-8 2L-6 6L-7.4 6.4Z',
    anillo: 'l' + o(0, 0, 9.6) + '|wM-7.4 -7L-4.4 -9.4L-3.6 -8.2L-6.4 -6Z', escudo: 'aM-10 -10H10V0Q9 8 0 13Q-9 8 -10 0Z|bM-6.4 -6.4H6.4V0Q6 5 0 8.4Q-6 5 -6.4 0Z', pildora: 'aM0 -5.4H7A5.4 5.4 0 1 1 7 5.4H0Z|bM0 -5.4H-7A5.4 5.4 0 1 0 -7 5.4H0Z|wM-8 -3.4H6V-1.8H-8Z', jeringa: 'aM-8 -4H6V4H-8Z|bM-4 -2.4H4V2.4H-4Z|kM6 -1.2H14V1.2H6ZM-13 -1.4H-8V1.4H-13ZM-14 -4H-12V4H-14Z', fantasma: 'aM-9 10V-2A9 10 0 0 1 9 -2V10L6 7L3 10L0 7L-3 10L-6 7Z|k' + o(-3.4, -2, 2, 2.8) + o(3.4, -2, 2, 2.8), arana: 'k' + o(0, 2, 4.4, 5.6) + o(0, -5, 3) + '|lM-4 0L-10 -5L-12 1M4 0L10 -5L12 1M-4 3L-10 5L-10 11M4 3L10 5L10 11', tela: 'lM0 -12V12M-10.4 -6L10.4 6M-10.4 6L10.4 -6M0 -7L-6 -3.6V3.6L0 7L6 3.6V-3.6Z', mariposa: 'aM0 0Q-4 -12 -12 -9Q-14 0 -4 2Q-12 6 -7 11Q-1 11 0 2Q1 11 7 11Q12 6 4 2Q14 0 12 -9Q4 -12 0 0Z|b' + o(-8, -4.6, 2.2) + o(8, -4.6, 2.2) + '|kM-1 -5H1V8H-1Z',
    pagina: 'wM-8.4 -11H8.4V11H-8.4Z|sM-5 -6H5M-5 -2H5M-5 2H5M-5 6H1', pelicula: 'kM-13 -8H13V8H-13Z|wM-11 -7H-8V-5H-11ZM-5 -7H-2V-5H-5ZM2 -7H5V-5H2ZM8 -7H11V-5H8ZM-11 5H-8V7H-11ZM-5 5H-2V7H-5ZM2 5H5V7H2ZM8 5H11V7H8Z|aM-11 -3.4H-1V3.4H-11ZM1 -3.4H11V3.4H1Z', lazo: 'aM0 0L-12 -8Q-14 0 -12 8ZM0 0L12 -8Q14 0 12 8Z|b' + o(0, 0, 3.6), gafas: 'kM-13 -4H13V-1Q11 5 6 4.4Q2 4 1 -.6H-1Q-2 4 -6 4.4Q-11 5 -13 -1Z|aM-10 -2.4H-3L-5 2H-8ZM3 -2.4H10L8 2H5Z', arco: 'aM-13 5Q0 -13 13 5Q0 -4 -13 5Z|wM-8 0Q0 -8.4 8 0Q0 -5.4 -8 0Z', esfera: 'a' + o(0, 0, 10.5) + '|b' + o(-2, -2, 6.4) + '|w' + o(-4, -4.4, 2.4), dragon: 'a' + o(0, 0, 11) + '|b' + est(5, 5.4, 2.4) + '|wM-8 -4Q-6 -8 -2 -8.6Q-5 -6 -6 -2Z', bomba: 'k' + o(0, 2, 10) + '|aM3 -10L8 -13L11 -10L7 -9L5 -6Z|wM-6 -2Q-5 -5 -2 -5.6Q-4 -3 -4.4 0Z', cohete: 'aM14 0Q8 -6 -6 -5V5Q8 6 14 0Z|bM-6 -5L-12 -9V9L-6 5Z|w' + o(4, 0, 2.4), corona: 'aM-12 8L-13 -7L-6 0L0 -11L6 0L13 -7L12 8Z|bM-12 4H12V8H-12Z', ancla: 'lM0 -6V10M-10 3Q-9 11 0 11Q9 11 10 3M-5 -3H5|l' + o(0, -9, 2.6), campana: 'aM-10 7Q-7 4 -7 -2A7 8 0 0 1 7 -2Q7 4 10 7Z|b' + o(0, 9, 2.8), tecla: 'aM-10 -10H10V10H-10Z|bM-7 -8H7V5H-7Z', rueda: 'k' + o(0, 0, 12) + '|a' + o(0, 0, 6.4) + '|k' + o(0, 0, 2.2), circulo: 'a' + o(0, 0, 9) + '|b' + o(0, 0, 4.6), punto: 'a' + o(0, 0, 6), espiral: 'lM0 0Q4 -4 6 1Q5 8 -2 7Q-10 4 -8 -4Q-4 -12 4 -11Q12 -8 12 1', ala: 'aM-12 6Q-9 -9 12 -11Q9 -5 4 -4Q8 -3 7 0Q3 1 0 1Q3 3 1 5Q-5 6 -12 6Z|sM-8 3Q-4 -4 4 -7', cuerno: 'aM-6 10Q-11 -6 9 -13Q2 -2 6 10Z|sM-6 3Q0 1 4 3M-5 -3Q0 -5 3 -4', pastilla: 'aM-11 -3H11V3H-11Z|b' + o(0, 0, 2), reloj: 'a' + o(0, 0, 11) + '|w' + o(0, 0, 8) + '|sM0 -6V0L4 3', caja: 'aM-10 -10H10V10H-10Z|bM-10 -3H10V3H-10Z|sM-10 -10L10 10', taza: 'aM-9 -8H6V5Q5 9 -1.6 9Q-8 9 -9 5Z|lM6 -4Q12 -4 11 1Q10 4 6 4', galleta: 'a' + o(0, 0, 11) + '|k' + o(-4, -4, 1.8) + o(4, -2, 2) + o(-2, 5, 1.8) + o(5, 5, 1.5), hamburguesa: 'aM-12 -2Q-11 -11 0 -11Q11 -11 12 -2Z|bM-12 -1H12V3H-12Z|aM-12 4H12Q11 10 0 10Q-11 10 -12 4Z', chapa: 'a' + est(14, 12, 10) + '|b' + o(0, 0, 7), tentaculo: 'aM-12 6Q-4 10 2 2Q8 -8 13 -10Q12 2 4 9Q-3 14 -12 10Z|b' + o(-4, 9, 1.4) + o(1, 6.4, 1.4) + o(5, 2, 1.4), pico: 'bM-11 12L-13 10L4 -7L7 -4Z|aM-2 -12Q9 -12 12 2Q6 -6 -2 -12Z', mano: 'aM-6 11L-9 1L-6 0L-4 3V-8H-1V-11H2V-9H5V-6H8V5L5 11Z', lengua: 'aM-6 -11H6V4A6 7 0 0 1 -6 4Z|sM0 -9V3', diana: 'a' + o(0, 0, 11) + '|w' + o(0, 0, 7.6) + '|a' + o(0, 0, 4), chicle: 'a' + o(0, 0, 10) + '|b' + o(3, 3, 5) + '|w' + o(-4, -4, 2.6),
  };
  const DE = {};
  const pon = (p, l) => { for (const e of l.split(' ')) { const [i, A, B] = e.split(':'), m = i.match(/^(.*)\+([sgucrl])$/) || [0, i, 's']; DE[m[1]] = { p, f: m[2], A: A && '#' + A, B: B && '#' + B }; } };
  // ---------------------------------------------------------------- lo que salta de cada uno
  pon('casquillo', 'recluta+s:e0a83a:a86a1c escopetera+r:d8342a:e8b84a verdugo+s:5f7a3a:c9d48a leon+s:c9a24a:7a5a1c wick+r:e8c44a:1a1a1e mercenario+g:e02a2a:1c1c20 heavy+l:e8b030:8a5a10');
  pon('estrella', 'mago+g:b06bff:ffe27a saltarin+s:ffd23e:fff3a0 gloton+u:ff9ac8:fff0a0 estrella+c:e8ecf4:d8342a sailormoon+g:ffd23e:ff8ab8 patricio+s:ff8a7a:ffd0b0 angel+u:ffe27a:ffffff vstevenrosa+c:ff8ac8:ffe0f0 vcapidigno+r:4a8ae0:ffffff loki+g:3aa04a:ffd23e homelander+r:e8c030:fff nvlokit+c:ffd23e:9aff7a dipper+u:ffd23e:3a8ae0 butters+c:7ae0ff:fff');
  pon('escama', 'kaiju+s:3a5a78:7fd0ff vmechaghi+r:d8b040:e8f0f8 charizard+s:ff8a2a:ffd27a acechador+l:2a3a2a:9cff5a furia+u:2a2a3a:7a8aff ghidorah+c:e8b830:fff0a0 bowser+s:ffb02a:3aa04a spyro+g:8a4ad8:ffd23e medusa_forma2+g:d8a030:fff0b0 kaijumv+s:3a5a78:7fd0ff kaijum1+c:5a6a7a:bfe8ff');
  pon('disco', 'rockera+s:1a1a22:ff4d9a ritmo+g:4ade80:ffd23e');
  pon('nota', 'miku+u:38e0d0:ff5aa0 orfeo+u:ffe27a:fff orfeo_forma2+c:ff8ac0:fff');
  pon('corchea', 'marceline+u:e0344a:ffb0c0 alexa+u:38c0f0:fff mapache+g:ff8a2a:fff orfeo_forma1+g:8ac0ff:fff');
  pon('punto', 'come+c:ffe23e:fff mono+s:e0342a:fff antman+r:e0342a');
  pon('murcielago', 'sombra+g:1c1c26:ffe23e alucard+u:7a1020:ff4a5a vbatmanrie+r:4a0a14:ff2a3a skbbeyond+r:c01a2a:1a1a1e');
  pon('gota', 'tinta+s:1a1a22:fff mancha+s:ff832d:fff3e0 aquaman+c:2a9ad8:d8f4ff deepseek+u:4a6aff:fff vsimbionte+g:14141c:8a8aa8 venom+s:101018:c8c8d8 rimuru+s:5ac8f0:e0f8ff respiro+g:4ab0f0:fff isaac+s:6ac0f0:fff atlas_1+c:2ac0d8:fff shrek+s:8ab03a:d8f07a vcarnage+r:c01a24:ff6a6a vt1000+r:c8d4e0:fff');
  pon('anillo', 'centella+g:ffd23e tails+s:ffd23e knuckles+r:ffd23e shangchi+c:ff9a2a vsupersonic+c:fff07a');
  pon('esmeralda', 'caos+c:4aff8a:e0ffe8');
  pon('luna', 'lobo+u:e8ecff caballerito+s:e8ecf4 moonknight+r:f4f0e0 ichigo+r:1a1a22:ff3a3a');
  pon('aguja', 'espina+r:e8ecf4 nezuko+r:ff8ab8 yor+r:e8c44a killua+r:cfe6ff');
  pon('cuchillo', 'chef+g:dfe8f0:7a4a2a dio+c:e8ecf4:e0b030 ghostface+s:dfe6ee:1c1c20 spy+s:cfd8e0:7a2430 vdiocielo+u:ffe27a:fff0c0');
  pon('hexagono', 'forjadora+c:3aff7a:d0ffe0 vision+c:ffc42e:fff0a0 pilota+g:ff7ac0:fff surfer+r:cfe0f0:fff chatgpt+g:3ac0a0:d0fff0 mando+s:c8d0d8:7a8a9a mzmv+r:ff3a2a:ffc0b0 eva01+c:b05aff:7aff5a kaijuult+u:ff3a5a:ffb0c0');
  pon('equis', 'titan+r:ffd23e impostor+s:e0342a grok+r:e8ecf4 power+l:c01a24');
  pon('hoja', 'jardinero+u:6ac84a shinobi+g:5ab04a aventurero+s:6ac84a:fff kiriko+g:ff8a4a aang+g:ffb04a:fff atlas_5+u:9ae0a0 kong+l:5a9a4a:c8e0a0 lktotk+c:9affb0 walle+u:6ac84a eva+c:6ad84a wukong_forma2+r:ff9a5a:ffe0a0');
  pon('triangulo', 'cazador+r:3ae0ff:ff3a3a explorador+c:ffd23e:fff0a0 bill+g:ffe23e:1a1a1e jefemaestro+r:6aa04a:ffd23e ganondorf+g:b03ae0:ffd23e mz74+c:c8d0dc:ffd23e');
  pon('esfera', 'guerrero+c:ffb02e:fff0b0 infinito+g:b05aff:e8c8ff vegeta+r:4a7aff:ffe27a vegetto+g:4ac0ff:fff beerus+u:b04ad8:ffb0ff cell+r:7aff5a:e0ffb0 buu+s:ff8ac0:ffe0f0 lucario+c:4a9aff:d8f0ff vultraego+u:8a2ad8:ff7af0 vblack+g:ff5ab0:ffd0f0 stitch+r:7affa0:fff zenyatta+c:ffd23e:b0f0ff vmegax+r:4a9aff:fff voltio+c:ffe23e:fff morty+s:ffe23e:fff');
  pon('dragon', 'gohan+g:ff9a2a:e0342a piccolo+c:ff9a2a:e0342a trunks+r:ff9a2a:e0342a');
  pon('rayo', 'tronador+c:7ac8ff jay+g:4a8aff harry+r:ffe27a zeus+c:ffe27a pikachu+s:ffe23e zenitsu+r:ffe23e flash+r:ffd23e vreverse+r:ff2a2a:ffe23e tormenta+g:d8ecff raiden+c:8a9aff vreythor+c:6ae0ff vdekuoscuro+s:3affa0 zeus_forma2+u:c08aff');
  pon('chapa', 'blaster+r:ffe23e:3ac0ff perry+s:e08a2a:3ac0b0');
  pon('hueso', 'huesos+s:f4f4ec papyrus+c:f4f4ec:ff8a3a skellington+u:f4f0e4');
  pon('roca', 'verde+s:7a8a5a:b0c08a paladin+c:8a7a6a:c8b8a0 topo+s:7a5a3a:b08a5a golem+s:6a6a7a:3ae0d0 cole+c:5a4a3a:e0a050 toph+c:8a9a5a:d0d8a8 vmaestro+l:5a6a4a:a0b080 pain+u:6a5a52:ff9a4a broly+u:7aff5a:e0ffb0 kaijuearth+c:4a5a4a:9ab08a');
  pon('llama', 'cadena+g:ffb02a:fff0a0 kai+s:ff5a2a:ffd27a rengoku+c:ff5a2a:ffe23e ace+r:ff8a2a:ffe27a zuko+g:ff6a2a:ffe0a0 vbaryon+u:ff4a3a:ffb02a genos+r:ff9a2a:fff0c0 escanor+u:ffb02a:fff4c0 vkratosgr+s:ff6a1a:ffd27a atlas_4+s:ff7a2a:ffe0a0');
  pon('puas', 'demonio+g:ff3a2a:ffb02a claude+c:e8744a:ffd0b0 boxeador+r:e0202a:1a1a22 nightcrawler+u:5a4ae0:b0a0ff');
  pon('copo', 'escarcha+c:9ae0ff glacial+r:7ad0ff reyhielo+u:bfeaff akaza+c:4ac0ff stan+s:fff kyle+u:9ae0a0');
  pon('shuriken', 'zane+r:cfe6f4 mqnin+g:c8d0d8');
  pon('cristal', 'todoroki+c:a0e0ff:fff madeline+g:5aff9a:d0ffe0 kaijusg+c:c8f0ff:ff5a5a mewtwo+u:c08aff:f0d8ff freezer+r:d8a0ff:fff');
  pon('engranaje', 'armadura+r:e0b030:e0342a cyborg+g:9aa8b8:3ac8ff ratchet+s:e8b030:c07a1c ingeniero+s:e07a2a:ffd27a edward+s:9aa0b0:ffd23e vfixit+g:a86a3a:ffd23e optimus+c:e0342a:4a8ae0');
  pon('tuerca', 'mechakaiju+s:c8d0dc bola+s:e8a030 mecamaru+u:8a98a8 junkrat+l:c08a4a magneto+g:b03a5a');
  pon('tornillo', 'motosierra+s:c8ccd4 vmark1+s:9a8a7a terminator+s:cfd8e0 rocket+g:e0a040 wshb+l:e0a030 ultron+c:c8d0dc coloso+l:9ab0c0');
  pon('circulo', 'elastico+r:e0342a:ffd23e triplet+s:c08a5a:6a4428 vi+r:ff6ab0:3ae0ff siri+g:ff5ac0:5ac8ff chell+c:3aa0ff:ff9a2a');
  pon('mariposa', 'fern+u:b08aff:fff giorno+u:ffd23e:3aa04a vstrange+g:ff5a8a:ffb0c8 hechicero+c:ffb02a:ff6a2a');
  pon('t?', 'perplexity+u:3ac8c0');
  pon('reloj', 'velocista+g:ff9a2a omni+c:4ae04a:fff');
  pon('escudo', 'escudera+c:e8b030:3aa0a0');
  pon('naipe', 'gambito+g:ff4aa0 balatro+l:e0344a hisoka+g:e0344a');
  pon('martillo', 'harley+g:e85a8a:3a8ad8 nobara+s:9aa0a8:7a5a3a');
  pon('moneda', 'tahur+l:ffd23e:fff0a0 vodyssey+s:ffd23e:fff3a0');
  pon('billete', 'mrbeast+l:5ab04a:c8f0b0 embaucador+u:f4f0e0:c8a0ff');
  pon('tela', 'aracnido+c:e8ecf4 vgwen+g:ff7ac0 v2099+r:ff2a4a mrmiles+s:ff2a3a');
  pon('ojo', 'psiquico+u:4ac0ff sasuke+g:e0202a itachi+u:d01a24 madara+c:b01a2a vmadara6+u:b08aff profesorx+c:4a9aff');
  pon('hacha', 'espartano+g:9ad8f0:8a5a3a');
  pon('pixel', 'cibernetico+r:ffe23e:3affe0 nyan+g:ff8ac0:ffd0a0');
  pon('cubo', 'minero+s:8a5a3a:6ac84a vherobrine+u:3a3a42:e8f0ff');
  pon('rombo', 'visor+r:ff2a3a:ffb0a0 zagreus+g:ff4a3a:ffd23e lara+s:3ac0a0:d0fff0 atlas_2+c atlas_3+g atlas_6+r tirano+r:e0202a:ffb0b0 paragon+c:e0342a:ffd23e');
  pon('mano', 'hermano+g:4a9aff anima+r:b08aff');
  pon('espiral', 'cientifico+g:4aff5a giro+g:ff9a2a remolino+g:ff8a2a gyro+g:4ade80 rkpepino+s:6ac84a tusk+c:ffb0d8 korra+g:4ac0ff wukong+u:ffd23e lfg5+u:fff taladro+r:4aff8a wukong_forma1+c:ff5a3a');
  pon('seta', 'luigi+s:3aa04a lich+u:7aff5a');
  pon('cohete', 'cazadora+r:ff9a2a:3ac0a0 jinx+g:ff5aa0:3ae0e0 wswm+r:8a94a0:e0342a');
  pon('pluma', 'segador+u:2a2a34:e0342a arrendajo+s:4a8ae0 ezio+r:e8ecf4 raven+g:3a2a5a');
  pon('t✓', 'duo+s:6ad83a');
  pon('fantasma', 'cazaespectros+u:b0ffd0');
  pon('colmillo', 'capitan+s:f0e8d8:c08a6a gengar+u:e8e0ff:8a5ada inosuke+s:e8e4d8:7a8a9a kaijushin+r:c08aff:7a1a2a');
  pon('t拳', 'karateka+r:ffd23e');
  pon('t滅', 'akuma+u:b05aff');
  pon('zanahoria', 'conejo+s:ff8a2a:5ab04a');
  pon('huella', 'perrito+s:e8b04a vspringtrap+s:a8a04a agallas+s:c070c0');
  pon('rosa', 'gema+g:ff7ab0:ffd0e4 bayonetta+u:c02a4a:ff8aa0');
  pon('rosquilla', 'homer+s:ff8ac0:fff');
  pon('garra', 'garras+r:e8b030 vviejologan+r:cfd8e0 pantera+r:b08aff');
  pon('rueda', 'rayo+s:e0342a');
  pon('burbuja', 'esponja+u:ffe23e joseph+s:ffe27a');
  pon('sol', 'sonrisa+u:ffd23e:fff3a0 atlas_0+c:ffb02a:fff0a0 sentry+c:ffd23e:fff mqsup+r:ff5a3a:ffd23e');
  pon('corona', 'aura+u:b05aff:ffd23e');
  pon('pelicula', 'proyector+g:c08aff');
  pon('gema', 'thanos+c:b05aff:ffe0ff');
  pon('jeringa', 'medico+s:e0342a:ffb0b0');
  pon('t0', 'neo+l:3aff6a');
  pon('t死', 'subaru+u:b05aff');
  pon('pez', 'enten+g:1c1c22:e0342a gunter+s:8ac0e0 gumball+s:4ac0f0');
  pon('destello', 'gemini+g:6a8aff frieren+u:8ac0ff metaknight+r:ffe23e atlas_7+c:ffe0a0 gandalf+c:fff4d0 vgokuui+c:d8ecff');
  pon('tecla', 'copilot+s:b05aff:ffd0ff');
  pon('corazon', 'metaai+u:ff4a8a josuke+c:ff8ac0 bruja+g:e0203a');
  pon('ala', 'peacemaker+s:e8ecf4 sefirot+u:2a2a34 mothra+g:ffb04a');
  pon('caja', 'tron+r:3ae0ff:fff dk+s:c08a4a:ffe23e yorha+g:e8e0c8:8a8272 snake+s:c09a5a:e0c08a vanakin+r:4a9aff:fff tomjerry+s:ffd23e:8a9ab0');
  pon('campana', 'doraemon+s:ffd23e:e0342a');
  pon('katana', 'genji+g:e8fff0:3ae06a zoro+c:dfe8e0:3aa04a yasuo+g:cfe0f0:5a7aa0 sekiro+r:e8e0d0:e07a2a jack+r:f4f4f4:2a2a30 vjackviejo+g:e8ecf4:e0342a hanzo+s:cfe0f0:e0a030 levi+r:dfe8f0:5a7a5a mikasa+g:dfe8f0:c02a3a');
  pon('t!', 'joker+r:e0202a');
  pon('calavera', 'doom+u:5ab04a ghostrider+u:ffd8a0 vdoomdios+c:e8ecf4 spawn+g:9aff6a vdarkages+s:c8c0b0 kenny+s:ff9a3a');
  pon('bomba', 'bakugo+r:ff9a2a lkbotw+c:3ac0ff');
  pon('calabaza', 'duende+s:ff8a2a:6ac84a');
  pon('tentaculo', 'medusa+g:3aa06a:c8ffb0 octopus+g:8a94a8:ff4169 medusa_forma1+u:7a5ab0:e0c8ff');
  pon('t☥', 'anubis+u:ffd23e anubis_forma1+g:4ac0ff');
  pon('t領', 'yuta+u:ff8ab8 megumi+u:3a3a4a');
  pon('espada', 'toji+r:cfd8e0:7a5a8a maki+r:c8d0c8:3a6a4a cloud+g:cfe0f0:e0b030 dante+c:e8ecf4:c01a2a geralt+s:dfe6ee:8a6a3a guts+l:8a929c:3a2a2a vheroe+r:9ad8ff:ffd23e wonder+c:ffd23e:e0342a jinwoo+u:6a4ae0:b0a0ff gatobotas+g:ffe27a:e0342a vfionna+s:ffb0d8:fff');
  pon('kunai', 'kakashi+r:9aa8b8:4a6a9a');
  pon('flecha', 'gon+c:9aff5a:ffd23e');
  pon('arco', 'sanji+g:ff8a2a allmight+r:ffd23e saitama+r:ffe0a0 prodigio+c:3aff9a chunli+g:4a9aff jett+g:c8f0ff omniman+r:e0342a zero+r:4aff8a vinjustice+c:e0202a mqbum+g:ffb04a');
  pon('tHA', 'jokerdc+g:6aff5a');
  pon('diana', 'widow+c:c04ae0 mqsni+r:e0342a');
  pon('platano', 'winston+s:ffe23e');
  pon('pastilla', 'freddy+s:c07a3a:ffd23e');
  pon('t竜', 'po+c:ffd23e');
  pon('t∞', 'buzz+c:b08aff');
  pon('t気', 'yoda+u:9aff7a');
  pon('t11', 'eleven+u:ff5a7a');
  pon('taza', 'skibidi+s:f4f4f8 vcaliz+u:ffd23e');
  pon('cuerno', 'daredevil+s:c01a24 makima+c:e0342a vvasto+u:1a1a22 zeus_forma1+c anubis_forma2+u maul+g:e0202a');
  pon('tΩ', 'darkseid+u:ff3a2a');
  pon('t王', 'meruem+c:9ae04a');
  pon('t2', 'lfg2+r:ff8ac0');
  pon('t3', 'lfg3+s:e0342a');
  pon('t猿', 'lfg4+c:e0342a');
  pon('chicle', 'chicle+s:ff8ac0:ffd0e8');
  pon('t魔', 'aku+u:1a1a22');
  pon('corazones', 'rogue+u:3aa04a');
  pon('hamburguesa', 'cartman+s:e8a040:e0342a');
  const IDS = Object.keys(DE), NUM = new Map(IDS.map((k, i) => [k, i + 1]));
  const quien = () => { const i = P_(); return i ? NUM.get(i) || 0 : 0; };
  const P_ = () => { const Q = globalJugador(); if (!Q || !Q.c) return ''; const id = Q.c.id, k = id === 'kaiju' ? 'kaiju' + (Q.gz || '') : id === 'mechakaiju' && !Q.skin ? 'mz74' : Q.skin; return k && DE[k] ? k : id; };
  // ---------------------------------------------------------------- piezas ya dibujadas
  const hechas = new Map();
  function pieza(p, A, B) {
    const k = p + A + B; let c = hechas.get(k); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(32, 32); g.scale(1.9, 1.9); g.lineJoin = g.lineCap = 'round';
    if (p[0] === 't' && !P[p]) { const s = p.slice(1); g.font = `900 ${s.length > 1 ? 15 : 22}px system-ui, "Noto Sans CJK JP", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = INK; g.lineWidth = 5; g.strokeText(s, 0, 1); g.fillStyle = A; g.fillText(s, 0, 1); }
    else for (const vuelta of [0, 1]) for (const t of (P[p] || P.destello).split('|')) { const r = t[0], q = new Path2D(t.slice(1)); if (!vuelta) { if (r === 's') continue; g.strokeStyle = INK; g.lineWidth = r === 'l' ? 5.4 : 3; g.stroke(q); continue; } if (r === 's') { g.strokeStyle = INK; g.lineWidth = 1.3; g.stroke(q); } else if (r === 'l') { g.strokeStyle = A; g.lineWidth = 2.8; g.stroke(q); } else { g.fillStyle = { a: A, b: B, w: '#ffffff', k: INK }[r]; g.fill(q); } }
    if (hechas.size > 220) hechas.delete(hechas.keys().next().value); hechas.set(k, c); return c;
  }
  // la onda con la que se abre: una de doce, según el personaje
  function onda(n, r, w, a, S) {
    const g = ctx, L = (m, fn) => { g.beginPath(); for (let i = 0; i <= m; i++) { const t = i * T / m, d = fn(t, i); g.lineTo(cos(t + S) * d, sin(t + S) * d); } g.closePath(); }, giro = a * .9;
    g.save(); g.rotate(giro);
    if (n === 0) { L(48, () => r); g.stroke(); L(48, () => r * .84); g.lineWidth *= .5; g.stroke(); }
    else if (n === 1) { L(48, (t, i) => r * (i % 2 ? .88 : 1)); g.stroke(); }
    else if (n === 2) { L(6, () => r); g.stroke(); }
    else if (n === 3) { g.beginPath(); for (let i = 0; i < 12; i++) { const t = i * T / 12; g.moveTo(cos(t) * r, sin(t) * r); g.arc(0, 0, r, t, t + .3); } g.stroke(); }
    else if (n === 4) { g.beginPath(); for (let i = 0; i < 16; i++) { const t = i * T / 16, m = .11, R1 = r * 1.05, R2 = r * .9; g.moveTo(cos(t - m) * R2, sin(t - m) * R2); g.quadraticCurveTo(cos(t) * R1, sin(t) * R1, cos(t + m) * R2, sin(t + m) * R2); } g.stroke(); }
    else if (n === 5) { L(60, t => r * (.9 + .1 * abs(sin(t * 5)))); g.stroke(); }
    else if (n === 6) { g.beginPath(); for (let i = 0; i < 14; i++) { const t = i * T / 14, d = r * .12 + 4; g.moveTo(cos(t - .09) * r, sin(t - .09) * r); g.lineTo(cos(t) * (r + d), sin(t) * (r + d)); g.lineTo(cos(t + .09) * r, sin(t + .09) * r); } g.stroke(); }
    else if (n === 7) { L(72, t => r * (.95 + .05 * sin(t * 9))); g.stroke(); }
    else if (n === 8) { for (const z of [0, PI / 4]) { g.beginPath(); for (let i = 0; i < 4; i++) g.lineTo(cos(z + i * PI / 2) * r, sin(z + i * PI / 2) * r); g.closePath(); g.stroke(); } }
    else if (n === 9) { g.beginPath(); for (let i = 0; i < 18; i++) { const t = i * T / 18, d = i % 2 ? .8 : .66; g.moveTo(cos(t) * r * d, sin(t) * r * d); g.lineTo(cos(t) * r, sin(t) * r); } g.stroke(); }
    else if (n === 10) { g.beginPath(); for (let i = 0; i < 6; i++) { const t = i * T / 6; g.moveTo(cos(t) * r * .62, sin(t) * r * .62); g.quadraticCurveTo(cos(t + .3) * r * .9, sin(t + .3) * r * .9, cos(t + .85) * r, sin(t + .85) * r); } g.stroke(); }
    else { L(5, () => r); g.stroke(); L(5, () => r * .8); g.lineWidth *= .6; g.stroke(); }
    g.restore();
  }
  // f: 0-1 de la explosión · R radio · C paleta de la explosión · S semilla
  function dibuja(who, f, R, S, C, pocos, sinOnda) {
    const id = IDS[who - 1], d = DE[id]; if (!d) return; const g = ctx, A = d.A || C.mid, B = d.B || C.light;
    const e = sat(f / .55), ro = R * (.35 + .72 * sale(e)); if (e < 1 && !sinOnda) { g.lineJoin = g.lineCap = 'round'; const w = max(1.4, R * .032) * (1 - e * .7), en = sat(f * 14); const q = (1 - e) ** .8 * en, v = who * 7 % 12; g.strokeStyle = A;   // el frente es nítido y por detrás se deshace: no es una raya
      for (const [x, z, k] of pocos ? [[.95, 3, .3], [1, 1, .9]] : [[.86, 5.4, .13], [.92, 3.8, .22], [.965, 2.2, .4], [1, .8, .9]]) { g.globalAlpha = k * q; g.lineWidth = w * z; onda(v, ro * x, w, e, S); } }
    const n = pocos ? 5 : 8 + who % 3, t = max(10, min(23, R * .17)), img = pieza(d.p, A, B), al = 1 - sat((f - .74) / .26); if (al <= 0) return;
    for (let i = 0; i < n; i++) {
      const s = sd(S + i * 7.3), s2 = sd(S + i * 3.1 + 9), b = i * T / n + (d.f === 'c' || d.f === 'r' ? S % 7 : (s - .5) * .9 + S); let a = b, r, z = 0, gi, k = 1;
      if (d.f === 'r') { r = R * (.25 + .95 * sale(f * 1.7) * (.8 + .3 * s)); gi = a + PI / 2; k = 1.05; }
      else if (d.f === 'c') { r = R * (.2 + .72 * sale(f * 1.5)); a += f * .9; gi = a + PI / 2; k = .7 + .5 * sin(PI * min(1, f * 1.4)); }
      else if (d.f === 'g') { r = R * (.12 + 1.05 * sale(f * 1.1)) * (.75 + .3 * s); a += 2.3 * f; gi = a * 2 + f * 9; }
      else if (d.f === 'u') { r = R * (.2 + .6 * sale(f * 2)) * (.5 + .6 * s); z = R * .75 * f * f * (.5 + .8 * s2); gi = .5 * sin(f * 9 + i); k = 1.05 - .35 * f; }
      else if (d.f === 'l') { r = R * .95 * Math.sqrt(s2) * sale(f * 3); z = R * 1.1 * max(0, 1 - f * 1.5 - .25 * s) * sale(f * 6); gi = s * 9 + f * 8 * (z > 0 ? 1 : 0); }
      else { r = R * (.2 + (1 - Math.exp(-3 * f)) * (.62 + .5 * s)); z = abs(sin(PI * min(1, f * 1.5) * (f > .66 ? 2 : 1))) * R * (f > .66 ? .1 : .42) * (.5 + s2); gi = s * 9 + f * 9 * (i % 2 ? 1 : -1); }
      const x = cos(a) * r, y = sin(a) * r, m = t * k * (.8 + .4 * s) * sat(f * 9);
      if (z > 3) { g.globalAlpha = .22 * al; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y + 3, m * .7, m * .36, 0, 0, T); g.fill(); }
      g.globalAlpha = al; g.save(); g.translate(x, y - z); g.rotate(d.f === 'u' || d.p[0] === 't' && !P[d.p] ? gi * .3 % .6 : gi); g.drawImage(img, -m, -m, m * 2, m * 2); g.restore();
    }
    g.globalAlpha = 1;
  }
  return { DE, IDS, P, quien, dibuja, pieza };
})();
const globalJugador = () => P;
