'use strict';
// =============================================================== cartas de mejora: valores reales y estreno de la C (prefijo «ca»)
// El valor real se lee en la propia regla de la mejora («P.reachMult += 0.15») sin llegar a aplicarla. Lo que no se sabe leer se queda con «Nivel 1 → 2» o «Siempre activa».
const caPct = v => Math.round(v * 100) + ' %', caDec = v => (Math.round(v * 10) / 10).toString();
const CA_CAMPO = {
  wDmg: ['Daño', caPct, 1], dmgMult: ['Daño', caPct, 1], rateMult: ['Ritmo de ataque', caPct, 1], reachMult: ['Alcance', caPct, 1], rangeMult: ['Alcance', caPct, 1],
  critChance: ['Críticos', caPct, 0], critDmg: ['Daño crítico', caPct, 0], burnMult: ['Fuego', caPct, 1], chillMult: ['Frío', caPct, 1], freeze: ['Congelar', caPct, 0], lightning: ['Rayo', caPct, 0], flashChance: ['Destello', caPct, 0], ultMult: ['Carga de la ulti', caPct, 1],
  extraProj: ['Proyectiles extra', caDec, 0], pierce: ['Atraviesa', v => v + (v === 1 ? ' enemigo' : ' enemigos'), 0], extraPellets: ['Perdigones extra', caDec, 0], orbHits: ['Golpes por orbe', caDec, 1], orbCount: ['Orbes', caDec, 1], boomerCount: ['Bumeranes', caDec, 1], cloneExtra: ['Clones extra', caDec, 0], missileExtra: ['Misiles extra', caDec, 0],
  speed: ['Velocidad', v => Math.round(v).toString(), 0], maxHp: ['Vida', v => Math.round(v).toString(), 0], armor: ['Armadura', caDec, 0], regen: ['Vida por segundo', caDec, 0], magBonus: ['Balas', caDec, 0],
};
function caReal(p) {   // con P = quien elige. Devuelve 'Alcance 100 % → <b>115 %</b>' o ''
  const L = [], s = String(p.apply); if (/\bif\b|\?|=>\s*[a-z]\w*\(/.test(s.replace(/if \(!P\.reloading\)[^;]*;/, ''))) return '';
  for (const m of s.matchAll(/P\.(\w+) (\+=|-=|\*=) ([\d.]+)/g)) {
    const [, k, op, n0] = m, n = +n0;
    if (k === 'abCdMult' && op === '*=') { const a = abilityCd(); L.unshift(['Recarga', caDec(a) + ' s', caDec(a * n) + ' s']); continue; }
    const c = CA_CAMPO[k]; if (!c) continue; const a = P[k] === undefined ? c[2] : P[k], b = op === '+=' ? a + n : op === '-=' ? a - n : a * n; L.push([c[0], c[1](a), c[1](b)]);
  }
  return L.slice(0, 2).map(([n, a, b]) => `${n} ${a} → <b>${b}</b>`).join('<br>');
}
function caCambio(p, lv) {   // la línea de abajo de la carta: qué tienes que hacer tú con ella
  if (p.id === 'evo_sec') return MOBILE ? '<b class="up-acc">Acción nueva</b> botón propio' : '<b class="up-acc">Acción nueva</b> tecla <kbd>C</kbd>';
  if (p.id === 'evo_ab') return MOBILE ? 'Cambia tu <b>habilidad</b>' : 'Cambia tu <b>clic derecho</b>';
  if (p.id === 'evo_ult') return MOBILE ? 'Cambia tu <b>ulti</b>' : 'Cambia tu <b>ulti</b> (Q)';
  const r = esTxt(caReal(p)); return (r || (p.max > 1 ? `Nivel ${lv} → <b>${lv + 1}</b>` : '<b>Siempre activa</b>')) + (p.max > 1 ? `<small>${lv + 1} de ${p.max}</small>` : '');
}
// estreno de la C: un recordatorio junto a su barra hasta que se usa una vez (o pasan 25 s jugando)
const caNueva = () => { if (!P || P.secNew === undefined || P._secU) return 0; if (P.secCd > 0 || game.t - P.secNew > 25 || game.t < P.secNew) { P._secU = 1; return 0; } return Math.min(1, (game.t - P.secNew) / 0.3, (25 - game.t + P.secNew) / 0.5); };
function caHud(x, y) {
  const al = state === 'playing' || state === 'netguest' ? caNueva() : 0; if (al <= 0) return;
  const g = ctx, u = 0.5 + 0.5 * Math.sin(game.t * 5), t = 'Pulsa C para estrenarla'; g.save(); g.globalAlpha = al; g.font = 'bold 13px Segoe UI, sans-serif'; g.textAlign = 'left'; const w = g.measureText(t).width + 24, Y = y - 34 - u * 2;
  g.beginPath(); g.roundRect(x, Y, w, 26, 9); g.moveTo(x + 14, Y + 25); g.lineTo(x + 20, Y + 34); g.lineTo(x + 27, Y + 25); const q = g.createLinearGradient(0, Y, 0, Y + 30); q.addColorStop(0, '#7c3aed'); q.addColorStop(1, '#4c1d95'); g.fillStyle = q; g.fill();
  g.lineWidth = 1.5; g.strokeStyle = `rgba(233,213,255,${0.45 + 0.45 * u})`; g.beginPath(); g.roundRect(x, Y, w, 26, 9); g.stroke(); g.fillStyle = '#fff'; g.fillText(t, x + 12, Y + 18); g.restore();
}
// ---------------------------------------------------------------- final de partida: de dónde vino el daño y una pista sacada de lo que ha pasado
function caHerida(d) {   // con P = quien recibe el golpe, justo al restarle la vida
  if (!(d > 0) || game.lobby) return; const k = P.golpe ? P.golpe.k : 'otro', H = P._her || (P._her = {}), L = P._heL || (P._heL = []); H[k] = (H[k] || 0) + d; L.push([game.t, d]); while (L.length && (game.t - L[0][0] > 8 || game.t < L[0][0])) L.shift();
}
function caPista(Q) {   // una sola frase, la más útil; '' si no hay datos de los que fiarse
  if (Q.pendingUps > 1) return `Te quedaban ${Q.pendingUps} mejoras por elegir: ${MOBILE ? 'el botón «Mejoras»' : 'la V'} las abre cuando quieras.`;
  const L = Q._heL || [], fin = L.length ? L[L.length - 1][0] : 0; let s = 0, seg = 0; for (let i = L.length - 1; i >= 0 && s < Q.maxHp * 0.6; i--) { s += L[i][1]; seg = fin - L[i][0]; }
  if (Q.ult >= 1 && Q.c.ult) return `Has caído con «${ultNom(Q)}» cargada: suéltala en cuanto te rodeen.`;
  if (s >= Q.maxHp * 0.6 && seg < 3.2) return `Perdiste más de la mitad de la vida en ${Math.max(1, Math.round(seg))} s: guarda «${Q.c.ability.name}» para salir de esos corros.`;
  const T = Object.entries(Q._her || {}).filter(([k]) => BESTIARY[k]).sort((a, b) => b[1] - a[1])[0]; return T ? `${bestiaryName(T[0])}: ${BESTIARY[T[0]][1][0].toLowerCase()}${BESTIARY[T[0]][1].slice(1)}` : '';
}
const ultNom = Q => String(Q.c.ult.name || Q.c.ult).split(' / ')[0];
function caFinal(quit) {
  const el = $('overPista'); el.innerHTML = ''; el.style.display = 'none'; if (quit || !P._her) return; const E = Object.entries(P._her), tot = E.reduce((a, q) => a + q[1], 0); if (tot < 1) return;
  const L = E.filter(([k]) => BESTIARY[k]).sort((a, b) => b[1] - a[1]).slice(0, 3), pi = caPista(P); if (!L.length && !pi) return; el.style.display = '';
  el.innerHTML = (L.length ? `<div class="pq"><em>Lo que más te ha herido</em>${L.map(([k, v]) => `<span title="${bestiaryName(k)}"><canvas></canvas>${bestiaryName(k)} <b>${Math.max(1, Math.round(v / tot * 100))} %</b></span>`).join('')}</div>` : '') + (pi ? `<p><b>Para la próxima</b> ${pi}</p>` : '');
  [...el.querySelectorAll('canvas')].forEach((c, i) => bestiaryIcon(L[i][0], c, false));
}
// golpe de lejos: una garra de luz roja alrededor del personaje, por el lado del que ha venido
const caGarra = () => efEstHoja('carumbo', 160, (g, H) => { g.scale(H / 160, H / 160); g.translate(20, 80); const f = (r, w, c) => { g.beginPath(); for (let k = 0; k <= 24; k++) { const u = k / 24, a = -0.62 + 1.24 * u; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } for (let k = 24; k >= 0; k--) { const u = k / 24, a = -0.62 + 1.24 * u, q = r + w * Math.pow(Math.sin(Math.PI * u), 1.5); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = c; g.fill(); };
  g.shadowColor = 'rgba(255,40,30,.9)'; g.shadowBlur = 12; f(78, 22, 'rgba(60,4,8,.75)'); g.shadowBlur = 0; f(81, 16, '#dc2626'); f(83, 9, '#fb923c'); f(84, 4, '#fff1d6'); });
function caRumbo() {
  const G = P.golpe; if (!G || G.t === undefined || G.d < 95 || P.dead || game.lobby) return; const u = (game.t - G.t) / 0.7; if (u < 0 || u >= 1) return;
  const g = ctx, z = 1 - u, s = (120 + P.r * 1.6) * (0.86 + 0.14 * Math.min(1, u * 8)); g.save(); g.globalAlpha = Math.min(1, z * 1.8) * 0.92; g.translate(P.x - cam.x, P.y - cam.y); g.rotate(G.a); g.drawImage(caGarra(), P.r + 14 - s * 0.52 - (1 - Math.min(1, u * 9)) * -12, -s / 2, s, s); g.restore();
}
