'use strict';
// =============================================================== información que ayuda (29-12-2026)
//   · cartas: qué cambia de verdad («Alcance 100 % → 115 %») o qué botón gana una acción nueva
//   · estreno de la C: un globo sobre su emblema hasta que se usa una vez
//   · golpe de lejos: una marca alrededor del personaje por el lado del que ha venido
//   · final: quién te ha hecho más daño y una sola pista sacada de lo que ha pasado
// El valor de una mejora se lee en su propia regla («P.reachMult += 0.15») sin aplicarla; lo que no se sabe leer se queda en «Nivel 2 de 3» o «Siempre activa».
const Pistas = (() => {
  const { min, max, round, sin, cos, PI, atan2, hypot } = Math, pct = v => round(v * 100) + ' %', dec = v => String(round(v * 10) / 10).replace('.', ','), ent = v => String(round(v));
  const CAMPO = {   // campo: [nombre, cómo se escribe, valor de partida]
    wDmg: ['Daño', pct, 1], dmgMult: ['Daño', pct, 1], rateMult: ['Ritmo de ataque', pct, 1], reachMult: ['Alcance', pct, 1], rangeMult: ['Alcance', pct, 1],
    critChance: ['Críticos', pct, 0], critDmg: ['Daño crítico', pct, 0], burnMult: ['Fuego', pct, 1], chillMult: ['Frío', pct, 1], freeze: ['Congelar', pct, 0], lightning: ['Rayo', pct, 0], flashChance: ['Destello', pct, 0], ultMult: ['Carga de la ulti', pct, 1],
    extraProj: ['Proyectiles extra', dec, 0], pierce: ['Atraviesa', v => v + (v === 1 ? ' enemigo' : ' enemigos'), 0], extraPellets: ['Perdigones extra', dec, 0], orbHits: ['Golpes por orbe', dec, 1], orbCount: ['Orbes', dec, 1], boomerCount: ['Bumeranes', dec, 1], cloneExtra: ['Clones extra', dec, 0], missileExtra: ['Misiles extra', dec, 0],
    speed: ['Velocidad', ent, 0], maxHp: ['Vida', ent, 0], armor: ['Armadura', dec, 0], regen: ['Vida por segundo', dec, 0], magBonus: ['Balas', dec, 0],
  };
  function real(p) {   // con P = quien elige
    const s = String(p.apply).replace(/if \(!P\.reloading\)[^;]*;/, ''), L = []; if (/\bif\b|\?|=>\s*[a-z]\w*\(/.test(s)) return '';
    for (const [, k, op, n0] of s.matchAll(/P\.(\w+) (\+=|-=|\*=) ([\d.]+)/g)) {
      const n = +n0; if (k === 'abCdMult' && op === '*=') { const a = abilityCd(); L.unshift(['Recarga', dec(a) + ' s', dec(a * n) + ' s']); continue; }
      const c = CAMPO[k]; if (!c) continue; const a = P[k] === undefined ? c[2] : P[k], b = op === '+=' ? a + n : op === '-=' ? a - n : a * n; if (n < 90) L.push([c[0], c[1](a), c[1](b)]);
    }
    return L.slice(0, 2).map(([n, a, b]) => `${n} ${a} → <b>${b}</b>`).join('<br>');
  }
  function cambio(p, lv) {   // la línea de abajo de la carta
    const k = (/^(?:x|evo)_(ab|sec|ult)$/.exec(p.id) || [])[1];
    if (k === 'sec') return `<span><i class="acc">Nueva</i>${MOBILE ? 'botón propio' : 'tecla <b>C</b>'}</span>`;
    if (k) return `<span>Cambia tu <b>${k === 'ult' ? 'ulti' : MOBILE ? 'habilidad' : 'clic derecho'}</b></span>`;
    return `<span>${real(p) || (p.max > 1 ? `Nivel ${lv + 1} <b>de ${p.max}</b>` : '<b>Siempre activa</b>')}</span>`;
  }
  // ------------------------------------------------------------------ estreno de la C
  function nueva(Q) {   // 0 a 1: cuánto se ve el aviso
    if (!Q || Q.secNew === undefined || Q._secU === Q.secNew) return 0; const t = game.t - Q.secNew; if (Q.secCd > 0 || t > 25 || t < 0) { Q._secU = Q.secNew; return 0; } return min(1, t / .3, (25 - t) / .5);
  }
  function globo(x, y) {   // pico hacia abajo, en (x, y)
    const al = state === 'playing' || state === 'netguest' ? nueva(P) : 0; if (al <= 0) return; const g = ctx, t = '¡Nueva! Pulsa C', Y = y - 32 - 3 * Math.abs(sin(game.t * 4)); g.save(); g.globalAlpha = al; g.font = '800 13px "Segoe UI", system-ui, sans-serif'; const w = g.measureText(t).width + 24, X = x - 24;
    g.beginPath(); g.moveTo(X + 9, Y); g.lineTo(X + w - 9, Y); g.quadraticCurveTo(X + w, Y, X + w, Y + 9); g.lineTo(X + w, Y + 15); g.quadraticCurveTo(X + w, Y + 24, X + w - 9, Y + 24); g.lineTo(x + 7, Y + 24); g.lineTo(x, Y + 33); g.lineTo(x - 7, Y + 24); g.lineTo(X + 9, Y + 24); g.quadraticCurveTo(X, Y + 24, X, Y + 15); g.lineTo(X, Y + 9); g.quadraticCurveTo(X, Y, X + 9, Y); g.closePath();
    g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#120a26'; g.stroke(); g.fillStyle = '#ffd84a'; g.fill(); g.fillStyle = '#2a1500'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(t, X + 12, Y + 17); g.restore();
  }
  // ------------------------------------------------------------------ quién te hiere
  const clave = e => e.type === 'jefe' ? 'jefe:' + (e.kind || 'guardian') : e.type;
  function golpe() {   // con P = quien recibe; se apunta quién ha sido y desde dónde
    let e = curAttacker; if ((!e || !e.type) && game.phase === 'boss' && game.boss && !game.boss.dead) e = game.boss; if (!e || !e.type || e.vsQ || game.lobby) return;
    const k = clave(e); P.golpe = { k, n: bestiaryName(k), t: round(game.t * 100) / 100, a: round(atan2(e.y - P.y, e.x - P.x) * 100) / 100, d: round(hypot(e.x - P.x, e.y - P.y)) };
  }
  function herida(d) {   // al restar la vida
    if (!(d > 0) || game.lobby || game.vs) return; const k = P.golpe && game.t - P.golpe.t < .05 ? P.golpe.k : 'otro', H = P._her || (P._her = {}), L = P._heL || (P._heL = []);
    H[k] = (H[k] || 0) + d; L.push([game.t, d]); while (L.length && (game.t - L[0][0] > 8 || game.t < L[0][0])) L.shift();
  }
  let GA = null; function garra() {   // media luna de punta fina, de tres tonos planos
    if (GA) return GA; const c = GA = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'); g.translate(20, 100); g.lineJoin = 'round';
    const f = (r, w, m) => { g.beginPath(); for (let k = 0; k <= 24; k++) { const a = -m + 2 * m * k / 24; g.lineTo(cos(a) * r, sin(a) * r); } for (let k = 24; k >= 0; k--) { const u = k / 24, a = -m + 2 * m * u, q = r + w * Math.pow(sin(PI * u), 1.4); g.lineTo(cos(a) * q, sin(a) * q); } g.closePath(); };
    f(98, 26, .6); g.lineWidth = 5; g.strokeStyle = '#3a0610'; g.stroke(); g.fillStyle = '#e0302c'; g.fill(); f(101, 15, .5); g.fillStyle = '#ff8a4c'; g.fill(); f(103, 6, .36); g.fillStyle = '#ffe9c4'; g.fill(); return c;
  }
  function rumbo() {   // de dónde ha venido un golpe de lejos (coordenadas de pantalla)
    const G = P && P.golpe; if (!G || G.a === undefined || G.d < 95 || P.dead || !game || game.lobby || game.vs || game.cj) return; const u = (game.t - G.t) / .7; if (u < 0 || u >= 1) return;
    const g = ctx, e = min(1, u * 9), s = (150 + P.r * 1.6) * (.82 + .18 * e); g.save(); g.globalAlpha = min(1, (1 - u) * 1.9); g.translate(P.x - cam.x, P.y - cam.y); g.rotate(G.a); g.drawImage(garra(), P.r + 10 - s * .5 + (1 - e) * 14, -s / 2, s, s); g.restore();
  }
  // ------------------------------------------------------------------ final de partida
  const baja = s => s[0].toLowerCase() + s.slice(1), ulti = Q => String(Q.c.ult.name || '').split(' / ')[0];
  function consejo(Q) {   // una sola frase, la más útil; '' si no hay datos de los que fiarse
    if (Q.pendingUps > 1) return `Te quedaban ${Q.pendingUps} mejoras por elegir: ${MOBILE ? 'el botón «Mejoras»' : 'la V'} las abre cuando quieras.`;
    if (Q.ult >= 1 && ulti(Q)) return `Has caído con «${ulti(Q)}» cargada: suéltala en cuanto te rodeen.`;
    const L = Q._heL || [], fin = L.length ? L[L.length - 1][0] : 0; let s = 0, seg = 0; for (let i = L.length - 1; i >= 0 && s < Q.maxHp * .6; i--) { s += L[i][1]; seg = fin - L[i][0]; }
    if (s >= Q.maxHp * .6 && seg < 3.2) return `Perdiste más de media vida en ${max(1, round(seg))} s: guarda «${Q.c.ability.name}» para salir de esos corros.`;
    const T = Object.entries(Q._her || {}).filter(([k]) => BESTIARY[k]).sort((a, b) => b[1] - a[1])[0]; return T ? `${bestiaryName(T[0])}: ${baja(BESTIARY[T[0]][1])}` : '';
  }
  function final(Q) {   // elemento para el panel, o null
    if (!Q._her) return null; const E = Object.entries(Q._her), tot = E.reduce((a, q) => a + q[1], 0), L = E.filter(([k]) => BESTIARY[k]).sort((a, b) => b[1] - a[1]).slice(0, 3), co = consejo(Q); if (tot < 1 || (!L.length && !co)) return null;
    const el = document.createElement('div'); el.className = 'finp'; if (L.length) { const f = document.createElement('div'); f.className = 'finh'; f.innerHTML = '<em>Lo que más te ha herido</em>'; for (const [k, v] of L) { const s = document.createElement('span'), i = bestiaryIcon(k, true); i.title = bestiaryName(k); s.append(i); s.insertAdjacentHTML('beforeend', `${bestiaryName(k)} <b>${max(1, round(v / tot * 100))} %</b>`); f.append(s); } el.append(f); }
    if (co) el.insertAdjacentHTML('beforeend', `<p><b>Para la próxima</b> ${dedos(co)}</p>`); return el;
  }
  return { cambio, real, nueva, globo, golpe, herida, rumbo, final, consejo };
})();
