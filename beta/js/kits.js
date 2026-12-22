'use strict';
// =============================================================== Kits del Elenco (16-12-2026)
// Mecánicas propias de los 112 personajes del Elenco (kits-anime.js, kits-heroes.js, kits-juegos.js, kits-dibujos.js).
// Va encima de NV (elenco.js): KT.def añade a NV.def
//   · meter: { max, c, name, regen }  → barra propia en el HUD (P.ktM), gain/spend/has
//   · formas: KT.form(nombre, s, {dmg, spd, rate, aura:[tipo, color]})  → P.ktF / P.ktFT, d.formEnd(nombre) al acabar
//   · marcas sobre los mobs: KT.mark(e, n, max) / KT.marks(e) / KT.unmark(e)
//   · d.onKill(e): al matar (cualquier jugador con ese personaje a menos de 900)
//   · d.onHurt(dmg): al recibir daño
// Todo lo que se guarda en P (ktM, ktF, ktFT…) llega al invitado; los campos «_…» no.
const KT = (() => {
  const ONK = Object.create(null), ONH = Object.create(null);
  const gain = (n, max) => { P.ktM = clamp((P.ktM || 0) + n * (n > 0 ? (P.ktGain || 1) : 1), 0, max || P.ktMax || 100); };
  const has = n => (P.ktM || 0) >= n;
  const spend = n => { if (!has(n)) return false; P.ktM -= n; return true; };
  function form(name, t, o) {
    P.ktF = name; P.ktFT = t * (P.ktFormMul || 1); P.ktFM = P.ktFT; o = o || {};
    if (o.dmg || o.spd || o.rate) NV.buff(P.ktFT, o.dmg, o.spd, o.rate);
    if(Escena.mode(P)){P.formReady=0;P.formCast=-10;sfx('cambio')}
    else if (o.aura) NV.aura(P.ktFT, o.aura[0], o.aura[1]);
  }
  const inF = n => P.ktFT > 0 && (!n || P.ktF === n);
  function mark(e, n, max) {
    if (e.dead) return 0;
    const cur = e.ktMkO === P.idx && e.ktMkT > game.t ? e.ktMk || 0 : 0;
    e.ktMk = Math.min(max || 9, cur + (n || 1)); e.ktMkO = P.idx; e.ktMkT = game.t + 7; e.nvMark = game.t + 7;
    return e.ktMk;
  }
  const marks = e => (e.ktMkO === P.idx && e.ktMkT > game.t ? e.ktMk || 0 : 0);
  const unmark = e => { const n = marks(e); e.ktMk = 0; e.nvMark = 0; return n; };
  // para el tiempo de los mobs de alrededor (se ven grises con un aro)
  function timeStop(t, r, c) {
    for (const e of NV.foes(P.x, P.y, r || 900)) { stun(e, t * (e.type === 'jefe' ? 0.4 : 1)); e.ktTS = game.t + t; }
    NV.zone('field', P.x, P.y, r || 900, t, { col: c || '#cbd5e1', follow: true });
  }
  // atrapa a un mob y lo trae delante del jugador
  function grab(e, dist, st) {
    if (!e || e.dead || NV.big(e)) return;
    const a = P.angle, d = dist || 40;
    e.x = P.x + Math.cos(a) * d; e.y = P.y + Math.sin(a) * d; if (st) stun(e, st);
  }
  // salta junto a un mob
  function hop(e, back) {
    const s = junto(e, back || 30); if (s) { P.x = s[0]; P.y = s[1]; }
    P.angle = Math.atan2(e.y - P.y, e.x - P.x); P.hurtCd = Math.max(P.hurtCd || 0, 0.3);
    if (NV.fxOn()) { burst(P.x, P.y, P.c.color, 8, 160, 3); }
  }
  // salto de verdad: despega, se ve por el aire y todo pasa al caer. adonde: distancia máxima hacia el ratón, o un enemigo; o: {t segundos, h altura, sep}
  function leap(adonde, fn, o) {
    o = o || {}; const e = typeof adonde === 'object' ? adonde : null; let x = P.x, y = P.y;
    if (e) { const s = junto(e, o.sep || 30); if (s) [x, y] = s; }
    else { const p = aimAt(adonde); for (let k = 1; k > 0; k -= 0.08) { const X = P.x + (p.x - P.x) * k, Y = P.y + (p.y - P.y) * k; if (sitioLibre(X, Y, P.r) && pfReachable(X, Y)) { x = X; y = Y; break; } } }
    const D = Math.hypot(x - P.x, y - P.y), t = o.t || Math.max(0.3, Math.min(0.5, 0.26 + D / 1500));
    if (D > 4) P.angle = Math.atan2(y - P.y, x - P.x);
    P.hurtCd = Math.max(P.hurtCd || 0, t + 0.25); burst(P.x, P.y, '#cdbfa6', 9, 190, 4);
    P._leap = KitVistas.diferir(() => { if (e && !e.dead && d2(e.x, e.y, P.x, P.y) < 220 * 220) hop(e, o.sep); fn(); });
    P.jump = { t, total: t, sx: P.x, sy: P.y, tx: x, ty: y, h: o.h || 55 + D * 0.12, g: 1 };
    return t;
  }
  // mascotas: n criaturas que muerden (art de elenco-caras.js)
  function pet(art, n, life, o) {
    o = o || {}; const out = [];
    for (let k = 0; k < n; k++) {
      const a = P.angle + (k - (n - 1) / 2) * 0.9;
      out.push(NV.zone('pet', P.x + Math.cos(a) * 40, P.y + Math.sin(a) * 40, o.r || 14, life, Object.assign({ art, seek: 250, bite: 26, bev: 0.5, a: P.angle }, o)));
    }
    return out;
  }
  const aimAt = d => H.aim(d);
  const angTo = e => Math.atan2(e.y - P.y, e.x - P.x);
  const hpf = () => P.hp / P.maxHp;
  // las curas pequeñas (por segundo) se juntan y solo se enseñan al pasar de 6
  const heal = n => { if (!(n > 0)) return; const h = Math.min(P.maxHp - P.hp, n); P.hp += h; P._ktHA = (P._ktHA || 0) + h; if (P._ktHA >= 6 || n >= 6) { if (P._ktHA >= 1) addText(P.x, P.y - 30, '+' + Math.round(P._ktHA), '#4ade80', 13, false, 0.6); P._ktHA = 0; } };
  // rayo del cielo solo de aspecto (lightningAt hace daño y saca un «0»)
  function bolt(x, y) {
    const pts = [], px = x + rand(-60, 60), py = y - 340;
    for (let i = 0; i <= 8; i++) { const f = i / 8; pts.push({ x: i === 8 ? x : px + (x - px) * f + rand(-20, 20), y: py + (y - py) * f }); }
    bolts.push({ w: P?.c?.id, pts, gold:P.c.id==='ghidorah',t:0,life:.22 }); rings.push({x,y,r:0,max:90,t:0,life:.25,color:P.c.id==='ghidorah'?'#ffcd17':'#93c5fd'}); sfx('zap');
  }
  // contador de combo: golpes seguidos sin parar más de win segundos
  function combo(win) { P.ktCo = game.t - (P.ktCoT || -9) < (win || 1.2) ? (P.ktCo || 0) + 1 : 1; P.ktCoT = game.t; return P.ktCo; }

  // la mejora de habilidad y la de ulti se lanzan justo después de la habilidad o la ulti (NV solo pone P.evoAb / P.evoUlt)
  function wrapEvo(d) {
    if (d.abEvo && d.abEvo[2] && d.ab) { const f = d.ab[3], g = d.abEvo[2]; d.ab = d.ab.slice(); d.ab[3] = () => { f(); if (P.evoAb) g(); }; d.abEvo = [d.abEvo[0], d.abEvo[1], () => {}]; }
    if (d.ultEvo && d.ultEvo[2] && d.ult) { const f = d.ult[2], g = d.ultEvo[2]; d.ult = d.ult.slice(); d.ult[2] = () => { f(); if (P.evoUlt) g(); }; d.ultEvo = [d.ultEvo[0], d.ultEvo[1]]; }
  }
  function def(d) {
    if (d.meter && !d.bar) { const m = d.meter; d.bar = () => [(P.ktM || 0) / m.max, m.c, m.name + ' ' + Math.floor(P.ktM || 0) + (m.max !== 100 ? '/' + m.max : '')]; }
    if (d.formBar && !d.bar) { const fb = d.formBar; d.bar = () => P.ktFT > 0 ? [P.ktFT / P.ktFM, fb[1], fb[0] + ' ' + P.ktFT.toFixed(1) + ' s'] : [0, fb[1], fb[2] || '']; }
    const t0 = d.tick;
    d.tick = dt => {
      if (d.meter) { P.ktMax = d.meter.max; if (d.meter.regen) gain(d.meter.regen * dt); }
      if (P.ktFT > 0) { P.ktFT -= dt; if (P.ktFT <= 0) { const f = P.ktF; P.ktF = null; P.ktFT = 0; if (d.formEnd) d.formEnd(f); } }
      if (P.ktRev) { P.ktRev = 0; if (d.onRevive) d.onRevive(); }
      if (d.onHurt) { if (P._ktHp !== undefined && P.hp < P._ktHp) d.onHurt(P._ktHp - P.hp); P._ktHp = P.hp; }
      if (t0) t0(dt);
    };
    wrapEvo(d); if (d.skins) for (const v of d.skins) wrapEvo(v);
    if (d.onKill) ONK[d.id] = d.onKill;
    if (d.skins) for (const v of d.skins) if (v.onKill) ONK[v.id] = v.onKill;
    return NV.def(d);
  }
  function onKill(e) {
    if (typeof players === 'undefined' || game.lobby) return;
    for (const Q of players) {
      if (Q.dead || !Q.c) continue;
      const f = ONK[Q.skin && ONK[Q.skin] ? Q.skin : Q.c.id];
      if (f && d2(Q.x, Q.y, e.x, e.y) < 900 * 900) asP(Q, () => f(e));
    }
  }
  return { def, gain, has, spend, form, inF, mark, marks, unmark, timeStop, grab, hop, leap, pet, aimAt, angTo, hpf, heal, combo, onKill, ONK, bolt };
})();
