'use strict';
// =============================================================== que no haya tirones: los dibujos se preparan a ratos (26-12-2026, beta)
// Muchos efectos calculan su dibujo la primera vez que se ven. Si coinciden varios en el mismo fotograma, el juego se para un instante.
//   Fogon.cabe()            ¿queda sitio en este fotograma para calcular algo más? Si no, quien pregunta pone un sustituto y lo deja en la cola
//   Fogon.mide(fn)          hace un cálculo y lo descuenta del fotograma
//   Fogon.cola(clave, fn)   para cuando haya un hueco. fn(hasta) devuelve false si no ha terminado y quiere seguir en el siguiente
//   Fogon.luego(clave, fn)  lo mismo, pero solo si no hay nada en la cola de verdad
//   Fogon.todos()           cuánto queda en las dos colas (la pantalla de carga, precarga.js)
//   Fogon.paso(ms)          al acabar cada fotograma (frame, 15-online.js): trabaja en la cola como mucho esos milisegundos
const Fogon = (() => {
  const L = [], B = [], en = new Set(), TOPE = MOBILE ? 2.5 : 3.5, ya = () => performance.now(); let gasto = 0, vez = 0;
  const cabe = () => gasto < TOPE, mide = fn => { const t = ya(), r = fn(); gasto += ya() - t; return r; };
  const cola = (k, fn, antes) => { if (en.has(k)) return; en.add(k); if (antes) L.unshift([k, fn]); else L.push([k, fn]); }, luego = (k, fn) => { if (en.has(k)) return; en.add(k); B.push([k, fn]); };   // luego: solo cuando no queda nada más urgente
  // al entrar alguien en la partida, lo gordo de su ulti se va preparando desde el principio
  let de = null, vistos = new Set(); function gente() { if (de !== game) { de = game; vistos.clear(); } for (const Q of players) { const k = Q.c.id + (Q.skin || ''); if (vistos.has(k)) continue; vistos.add(k); if (Q.c.id === 'kaiju') Alientos.calienta(gzOf(Q)); const a = AIX[Q.c.id]; if (a && a.prepara) a.prepara(Q); } }
  function paso(ms) { if (game && game !== de || de && players.length !== vistos.size) try { gente(); } catch (e) { console.error(e); } const t = ya(), lim = t + Math.max(.6, ms - gasto); gasto = 0; vez++; while ((L.length || B.length && (ms > 2 || vez % 3 === 0)) && ya() < lim) { const D = L.length ? L : B, q = D.shift(); let fin = true; try { fin = q[1](lim) !== false; } catch (e) { console.error(e); } if (fin) en.delete(q[0]); else { D.unshift(q); if (D === L) break; } } gasto = 0; }
  return { cabe, mide, gasta: t => { gasto += t; }, cola, luego, paso, quedan: () => L.length, todos: () => L.length + B.length };
})();
