// Personajes retirados: están apartados, no borrados. Su dibujo, sus técnicas y sus sonidos siguen en el juego, pero no salen en ninguna parte.
// Para que vuelva uno, se quita su id de esta lista y ya está (sinergias, menú, vestuario y gachapón lo recogen solos). Más en personajes-desechados/README.md
// Este archivo va detrás de todos los que añaden personajes.
const RETIRADOS = `escarcha lobo topo giro mecamaru medusa anubis orfeo atlas_0 atlas_1 atlas_2 atlas_3 atlas_4 atlas_5 atlas_6 atlas_7
madara sanji zenitsu rengoku inosuke levi genos gon jinwoo yor lucario tails ratchet lara geralt dante sefirot ezio yorha jett leon zagreus
patricio stitch zuko toph gumball harry gandalf neo ghostface deepseek gatobotas duende octopus vegetto meruem hisoka pain alucard edward escanor
akaza rimuru zero bayonetta snake sekiro charizard gengar metaknight yasuo maul skellington walle eva`.split(/\s+/);
const GUARDADOS = new Map();   // sus fichas, para lo que las sigue usando sin ser ese personaje (la fusión Vegito lleva la de Vegetto)
(() => {
  const fuera = new Set(RETIRADOS), todos = CHARS.map(c => c.id);
  // El personaje con el que se jugó la última vez se guarda por su puesto en la lista: si la lista cambia, hay que buscarle el nuevo.
  // Lo que tenga cada jugador (personajes y variantes conseguidos) no se toca: si vuelve uno, quien lo tenía lo sigue teniendo.
  const ahora = RETIRADOS.join(), antes = store('asedio_ret') || '';
  if (antes !== ahora) {
    const viejos = new Set(antes.split(',')), lista = todos.filter(id => !viejos.has(id)), nueva = todos.filter(id => !fuera.has(id)), n = parseInt(store('asedio_pj') || '0', 10) || 0;
    store('asedio_pj', String(n < lista.length ? Math.max(0, nueva.indexOf(lista[n])) : n - lista.length + nueva.length)); store('asedio_ret', ahora);
  }
  const quita = (L, sobra) => { for (let i = L.length - 1; i >= 0; i--) if (sobra(L[i])) L.splice(i, 1); };
  for (const c of CHARS) if (fuera.has(c.id)) GUARDADOS.set(c.id, c);
  quita(CHARS, c => fuera.has(c.id));
  quita(SYNERGIES, s => (s.chars || []).some(id => fuera.has(id))); quita(MAP_SYN, s => fuera.has(s.char)); for (const s of SYNERGIES) if (s.group) quita(s.group, id => fuera.has(id));
})();
