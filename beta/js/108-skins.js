'use strict';
// =============================================================== Skins: variantes completas de un personaje (como los estilos de Godzilla)
// Cada skin cambia la ficha, el ataque, la habilidad, la ulti, la C, las mejoras y la legendaria. Se elige en el vestuario
// y se guarda por personaje en `asedio_skin_<id>`. Mantiene el daño por segundo y los tiempos de espera del personaje
// base (no toca el equilibrio).
//  · SKINS[charId] → [{ id: '', name, desc } (la normal), { id, name, desc, ... }]
//  · SKD[skinId]  → la definición: { c: {campos de CHARS que cambian, ability, ult}, hero (HEROES), shoot(), melee(),
//    ab(), ult(), tick(dt), ground(Q,cx,cy), air(Q,cx,cy,dt), bar(), beam(Q,b,cx,cy,w,fade), perks, evo: {sec, ab, ult},
//    leg, anims: [hab, ulti, C], init(Q) }
// El jugador lleva `Q.skin` (se manda al invitado); `Q.c` es una copia del personaje con los cambios de la skin.
const SKINS = {}, SKD = {}, SKZ = {};   // SKZ[fx]: dibujo de zonas 'evoz' propias de una skin
function skBase(charId, name, desc) { SKINS[charId] = [{ id: '', name, desc }]; }
function skAdd(charId, def) { def.char = charId; (SKINS[charId] || (SKINS[charId] = [])).push(def); SKD[def.id] = def; }   // si no hay skBase, la primera es la normal
function skChosen(charId) { const L = SKINS[charId], s = store('asedio_skin_' + charId) || ''; return !L ? '' : L.some(q => q.id === s) ? s : L[0].id; }
function skOf(Q) { return Q && Q.c && Q.c.skin ? SKD[Q.c.skin] || null : null; }
function skMake(base, id) {   // copia del personaje con los cambios de la skin
  const d = SKD[id]; if (!d) return base;
  if (d.pers) return d.pers;   // variante con id propio (variantes.js)
  const o = d.c || {};
  return Object.assign({}, base, o, { skin: id, ability: Object.assign({}, base.ability, o.ability || {}), ult: Object.assign({}, base.ult, o.ult || {}) });
}
function skView(c) { return SKINS[c.id] ? skMake(c, skChosen(c.id)) : c; }   // lo que se ve en el vestuario
function skPerks(base, d) {
  const L = (d.perks || []).map(q => Object.assign({ tier: 2 }, q)), c = skMake(base, d.id), E = d.evo || {};
  if (E.ab) L.push({ id: 'evo_ab', tier: 2, max: 1, kind: 'Habilidad', name: E.ab[0], desc: `Mejora «${c.ability.name}»: ${E.ab[1]}`, apply: () => { P.evoAb = true; } });
  if (E.sec) L.push({ id: 'evo_sec', tier: 2, max: 1, kind: 'Nueva habilidad', name: E.sec[0], desc: `Nueva habilidad con la tecla <b>C</b> (cada ${E.sec[1]} s): ${E.sec[2]}`, apply: () => { P.evoSec = true; P.secCd = 0; } });
  if (E.ult) L.push({ id: 'evo_ult', tier: 4, max: 1, kind: 'Ulti', name: E.ult[0], desc: `Mejora la ulti «${c.ult.name}»: ${E.ult[1]}`, apply: () => { P.evoUlt = true; } });
  if (d.leg) L.push(Object.assign({ tier: 3, max: 1 }, d.leg));
  return L;
}
function skApply(Q, id) {
  const base = CHARS.find(c => c.id === (Q.c.de || Q.c.id)); if (!base || !SKINS[base.id]) return;
  if (!SKD[id] || SKD[id].char !== base.id) id = SKINS[base.id][0].id;
  Q.skin = id; Q.c = skMake(base, id);
  const d = SKD[id];
  if (d && d.pers) { const c = d.pers; Q.hp = Q.maxHp = c.hp; Q.speed = c.speed; Q.r = c.r; Q.perks = PERKS[c.id]; return; }
  Q.perks = d ? skPerks(base, d) : PERKS[base.id];
  if (d && d.init) d.init(Q);
}
// al crear al jugador: el local usa lo que eligió; el del anfitrión para un invitado, lo que mandó el invitado
function skInit(Q) {
  if (!Q || !Q.c || !SKINS[Q.c.de || Q.c.id]) return;
  skApply(Q, Q === me ? skChosen(Q.c.de || Q.c.id) : (Q.skinReq || Q.skin || ''));
}
// el invitado recibe `skin` en las fotos: si cambia, rehace su copia del personaje
function skSync() { for (const Q of players) if (Q && Q.c && SKINS[Q.c.de || Q.c.id] && (Q.c.de ? Q.c.id : Q.c.skin || '') !== (Q.skin || '')) { const base = CHARS.find(c => c.id === (Q.c.de || Q.c.id)); Q.c = skMake(base, SKD[Q.skin] ? Q.skin : SKINS[base.id][0].id); } }
// lo que manda el invitado al unirse (la skin del personaje que lleva; en Kaiju, su estilo de Godzilla)
function skJoinTag(idx) { const c = CHARS[idx]; if (!c) return ''; if (c.id === 'kaiju') return gzStyle(); return skChosen(c.id); }

// ---------------------------------------------------------------- evoluciones: las de la skin sustituyen a las del personaje
function skHookEvo(charId) {
  const ev = EVO[charId] || (EVO[charId] = {}), base = { sec: ev.sec, ab: ev.ab, ult: ev.ult };
  const pick = k => () => { const d = skOf(P); return d && d.char === charId && d.evo ? d.evo[k] : base[k]; };
  Object.defineProperties(ev, { sec: { get: pick('sec'), configurable: true, enumerable: true }, ab: { get: pick('ab'), configurable: true, enumerable: true }, ult: { get: pick('ult'), configurable: true, enumerable: true } });
}

// ---------------------------------------------------------------- vestuario: botones con la ficha de cada skin
function skStyleHtml(charId) {
  const L = SKINS[charId], cur = skChosen(charId), d = L.find(q => q.id === cur);
  return `<div class="ab"><b style="color:#fde68a">Skin</b><div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0">${L.map(q => `<button class="btn${q.id === cur ? ' primary' : ''}" data-sk="${q.id}" style="padding:3px 9px 3px 4px;display:flex;align-items:center;gap:5px"><canvas width="64" height="64" style="width:32px;height:32px" data-skc="${q.id}"></canvas>${q.name}</button>`).join('')}</div>${d.desc}</div>`;
}
function skStyleBind(charId) {
  const base = CHARS.find(c => c.id === charId);
  document.querySelectorAll('[data-sk]').forEach(b => b.addEventListener('click', () => { store('asedio_skin_' + charId, b.dataset.sk); buildMenu(); }));
  document.querySelectorAll('[data-skc]').forEach(cv => { const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); try { withCtx(g, () => drawAvatar(skMake(base, cv.dataset.skc), 16, 17, 0.5, { t: 1.3, scale: 0.55 })); } catch (e) { } });
}

// ---------------------------------------------------------------- ganchos de dibujo y de juego (los llama el núcleo)
function skGround(cx, cy) { skSync(); for (const Q of players) { if (Q.dead) continue; const d = skOf(Q); if (d && d.ground) d.ground(Q, cx, cy); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
function skAir(cx, cy) {
  const dt = Math.min(0.05, Math.max(0, game.t - (skAir.t || game.t))); skAir.t = game.t;
  for (const Q of players) { if (Q.dead) continue; const d = skOf(Q); if (d && d.air) d.air(Q, cx, cy, dt); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
}
function skDrawRaw(c, x, y, a, o) { const d = SKD[c.skin]; if (!d || !d.draw) return false; d.draw(c, x, y, a, o); return true; }

// ---------------------------------------------------------------- utilidades comunes de las skins
const SKS = {};   // sprites pre-dibujados
function skSpr(key, size, paint) { if (SKS[key]) return SKS[key]; const c = document.createElement('canvas'); c.width = c.height = size; paint(c.getContext('2d'), size); return SKS[key] = c; }
function skHash(i, s) { const h = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return h - Math.floor(h); }
function skPoly(g, pts, fill, line, lw) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw || 1; g.stroke(); } }
function skAdd2(g) { g.globalCompositeOperation = 'lighter'; }
// golpe con fuerza: destello, anillo, chispas y temblor
function skImpact(x, y, s, rgb, shake) {
  rkGlow(x, y, 26 * s, 0.14, rgb); rkRing(x, y, 6 * s, 42 * s, 0.22, 3 * s, rgb, 0);
  if (OPT.fx !== 'bajo') rkSparks(x, y, Math.round(5 * s), 260 * s, rgb);
  if (shake) game.shake = Math.max(game.shake || 0, shake);
}
// cuántos enemigos hay en un cono hacia a (para efectos)
function skInCone(x, y, a, R, arc) { const out = []; for (const e of enemies) { if (e.dead) continue; const dx = e.x - x, dy = e.y - y, d = Math.hypot(dx, dy); if (d > R + e.r) continue; let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) <= arc / 2 + e.r / Math.max(d, 1)) out.push(e); } return out; }
// línea instantánea (francotirador, láser): daña a los primeros n que toca y devuelve el punto final
function skHitLine(x, y, a, L, w, dmg, n, knock) {
  L = rayClip(x, y, a, L); const ux = Math.cos(a), uy = Math.sin(a), hit = [];
  for (const e of enemies) { if (e.dead) continue; const dx = e.x - x, dy = e.y - y, t = dx * ux + dy * uy; if (t < 0 || t > L + e.r) continue; const px = dx - ux * t, py = dy - uy * t; if (px * px + py * py < (e.r + w) ** 2) hit.push([t, e]); }
  hit.sort((p, q) => p[0] - q[0]); const out = [];
  for (const [t, e] of hit.slice(0, n)) { onHit(e, dmg, ux, uy, knock || 0); out.push(e); if (out.length >= n) L = Math.min(L, t); }
  return { L, hits: out };
}
