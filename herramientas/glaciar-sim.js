// Juega sola a «Rompe el glaciar» (beta) con las cuentas de beta/js/glaciar-datos.js para ver el ritmo: node herramientas/glaciar-sim.js [minutos] [eras]
const G = require('../beta/js/glaciar-datos.js'), { lv, le } = G, [MIN = 60, ERAS = 4] = process.argv.slice(2).map(Number);
const { pow, min, max } = Math; let S = G.nueva(); S.col = {};
// daño por segundo de todo junto (con el jugador atacando el 70 % del tiempo y dando a 1,6 trozos por golpe)
function dps(S) {
  const f = G.BASE * G.fuerza(S), cr = lv(S, 'critico') * .03, vel = 1 + .06 * lv(S, 'rapidez');
  const yo = f * .7 * 1.6 * vel * (1 + cr * (2 + .75 * lv(S, 'dcrit'))) * (1 + 4 * .08 * lv(S, 'onda')) * (1 + (lv(S, 'titan') ? (4 + lv(S, 'titan')) * 3 / 12 : 0)) * (1 + .3 * lv(S, 'furia')) * (1 + .02 * lv(S, 'recarga') + .02 * lv(S, 'ulti')) * (1 + .12 * le(S, 'furor')) / (1 - .05 * lv(S, 'remate') * .8);
  const ing = f * G.ingenio(S) * (lv(S, 'picos') * G.pico(S) * .8 + lv(S, 'bola') * G.pBola + lv(S, 'dron') * G.pDron + (G.pLente(S) / 9) * 3 + (lv(S, 'tormenta') ? G.pTor(S) * (3 + 2 * lv(S, 'tormenta')) * .4 : 0));
  const met = lv(S, 'meteoro') ? f * G.pMet(S) * 6 / (16 - .7 * lv(S, 'meteoro')) : 0;
  let ay = 0; for (let i = 0; i < 8; i++) ay += G.ayuda(S, i) * .8; ay += G.amigo(S) * (S.col.hero || 0) * .8;
  const nuc = 1 + min(1.5, G.pNuc(S) * 9 * (1 + .16 * lv(S, 'radio')) * min(3, G.polvora(S) / 2) * (1 + .15 * lv(S, 'metralla')));
  return { yo: yo * nuc, ing, met, ay, t: (yo + ing) * nuc + met + ay };
}
const ingreso = S => dps(S).t * G.gotas(S) * (1 + G.pOro(S) * G.oro(S)) * (1.25 + .1 * lv(S, 'combote') + .03 * lv(S, 'combo')) / 10 * (1 + .06 * lv(S, 'derrumbe'));
function compra(S) { let n = 0; for (;;) { const base = Math.log(ingreso(S)) , ops = []; for (const k in G.N) { if (lv(S, k) >= G.N[k][6] || !G.abierta(S, k)) continue; const c = G.precio(S, k); S.n[k] = lv(S, k) + 1; let d = Math.log(ingreso(S)) - base; S.n[k]--; if (d < .004) d = .004; ops.push([c / d, c, k]); } ops.sort((a, b) => a[0] - b[0]); const o = ops[0]; if (!o || o[1] > S.g) { const p = ops.find(q => q[1] < S.g * .08); if (!p) return n; S.g -= p[1]; S.n[p[2]] = lv(S, p[2]) + 1; n++; continue; } S.g -= o[1]; S.n[o[2]] = lv(S, o[2]) + 1; n++; } }
let total = 0;
for (let era = 0; era < ERAS; era++) {
  let t = 0, last = 0, out = []; S.d = 1 + 3 * le(S, 'ascensor'); if (S.d > S.mej - 4) S.d = max(1, S.mej - 4); S.max = S.d; for (const k of ['fuerza', 'rapidez', 'caudal']) S.n[k] = min(G.N[k][6], 3 * le(S, 'mochila'));
  while (t < MIN * 60) {
    const hp = G.vida(S.d) * 1.45 * G.trozos(S.d) * G.derrumbe(S), D = dps(S).t; let left = hp + (G.esJefe(S.d) ? G.vidaJefe(S.d) : 0), t0 = t, com = 0; while (left > 0) { const d = min(dps(S).t, G.vida(S.d) * 14 * 2); left -= d * 1; S.g += min(d, left + d) * ingreso(S) / dps(S).t; com += compra(S); t += 1; if (t - t0 > 900) break; }
    t += 5; if (t - t0 > 900) { out.push(`MURO en ${S.d}`); break; }
    const L = S.d; if (L % 10 <= 6 && [2, 5, 6].includes(L % 10) && L > (S.mej || 0)) S.col.gem = (S.col.gem || 0) + 1; if (L % 10 === 0 && L > S.mej) S.col.tro = min(5, (S.col.tro || 0) + 1); if ([3, 7].includes(L % 10) && L > S.mej && L < 50) S.col.hero = (S.col.hero || 0) + 1;
    if (S.d <= 12 || S.d % 5 === 0) { const q = dps(S); out.push(`${S.d}:${Math.round(t - t0)}s(${Math.round(t / 60)}m c${com} yo${Math.round(q.yo / q.t * 100)} in${Math.round((q.ing + q.met) / q.t * 100)} ay${Math.round(q.ay / q.t * 100)})`); }
    S.d++; S.max = max(S.max, S.d); S.mej = max(S.mej, S.d); if (t - t0 > 260 && S.d > 11) { out.push('reinicia'); break; }
  }
  total += t; const c = G.copos(S); console.log(`ERA ${era}: capa ${S.max} en ${Math.round(t / 60)} min · copos ${c}\n   ` + out.join('  ')); console.log('   ', Object.entries(S.n).filter(q => q[1]).map(q => q.join('')).join(' '));
  S.c += c; S.n = {}; S.g = 0; for (;;) { const o = Object.keys(G.E).filter(k => le(S, k) < G.E[k][5] && G.abiertaE(S, k)).map(k => [G.precioE(S, k) / ({ ef: 3, eg: 2.4, ei: 2, ea: 2, ascensor: 1.2, mochila: 1.5 }[k] || .8), k]).sort((a, b) => a[0] - b[0])[0]; if (!o || G.precioE(S, o[1]) > S.c) break; S.c -= G.precioE(S, o[1]); S.e[o[1]] = le(S, o[1]) + 1; } console.log('    copos →', JSON.stringify(S.e), 'total', Math.round(total / 60), 'min');
}
