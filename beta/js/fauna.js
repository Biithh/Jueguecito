'use strict';
// =============================================================== enemigos propios de cada mapa (24-12-2026, beta): reglas. El dibujo de cada uno está en fauna-vista.js
//   Cada enemigo lleva e.fm (qué está haciendo), e.ft (cuánto le queda), e.fa (hacia dónde mira) y e.fv (un número suelto); los cuatro primeros viajan al invitado (enemyDyn).
//   falange      0 con escudo, 1 sin él          escarbador  0 fuera, 1 se hunde, 2 bajo tierra, 3 va a salir     matasanos  fv = id del que está curando
//   ratero       0 a por ti, 1 huye con el saco  carnero     0 anda, 1 apunta, 2 embiste, 3 mareado, 4 descansa   gemelo     0 apagado, 1 avisa, 2 rayo, 3 solo y furioso
//   globo        0 nada, 1 se hincha, 2 vacío    arponero    0 anda, 1 apunta, 2 lanza (fv = largo), 3 recoge     devorador  fv = su tamaño, fm 1 = bocado
const Fauna = (() => {
  const { sin, cos, atan2, hypot, min, max, abs, floor, random, PI } = Math, T = TAU, sat = v => clamp(v, 0, 1);
  const NOTAS = {
    falange: ['Lleva un escudo enorme: por delante no le entra nada.', 'Rodearlo: gira despacio. Si le pegas mucho al escudo, se rompe.'],
    matasanos: ['Ata un hilo de humo verde al enemigo más herido y lo va curando sin parar.', 'Ir a por él: si muere o se aturde, el hilo se corta.'],
    escarbador: ['Se entierra, viaja bajo tierra y sale justo debajo de ti.', 'Apartarse del círculo de tierra: al salir se queda un rato al descubierto.'],
    ratero: ['No hace daño: te roba monedas y huye con el saco.', 'Cazarlo antes de que se escape: devuelve lo robado y algo más.'],
    globo: ['Si te acercas se hincha y suelta púas en todas direcciones.', 'Reventarlo mientras se hincha: las púas se las llevan los demás.'],
    carnero: ['Marca una línea y embiste, llevándose por delante a quien pille.', 'Que se estrelle contra algo: se queda mareado y recibe más daño.'],
    gemelo: ['Van de dos en dos, unidos por un rayo que corta.', 'Matar a uno apaga el rayo. No quedarse entre los dos.'],
    arponero: ['Te apunta con el arpón y te arrastra hasta él.', 'Salir de la línea cuando se pone roja, o ponerse detrás de algo.'],
    zapador: ['Corretea a tu alrededor sembrando minas.', 'Mirar al suelo y llevar a los enemigos hacia las minas: también les explotan.'],
    devorador: ['Se come a los enemigos pequeños: crece, se cura y pega más.', 'Matarlo pronto o dejarlo sin comida.'],
  };
  const es = {}; for (const k in NOTAS) { es[k] = 1; BESTIARY[k] = NOTAS[k]; }
  // en qué mapas sale cada uno: [oleada a partir de la que aparece, cuánto sale, cuántos a la vez como mucho, mapas]
  const DONDE = {
    ratero: [2, 1, 2, 'ciudad shibuya super tren laberinto maravillas hogwarts agencia camping oz'], carnero: [3, 1.3, 5, 'bosque nieve camping coliseo reino oz jurasico claro namek olimpo'], globo: [3, 1.4, 6, 'barco atlantida nautilus pantano ooo maravillas'],
    falange: [4, 1.3, 5, 'coliseo olimpo reino sanctum claro hogwarts bifrost laberinto'], escarbador: [3, 1.4, 5, 'desierto duat jurasico namek cubos bosque nieve cementerio'], zapador: [4, 1, 3, 'ciudad super estrella nave agencia tren shibuya cubos'],
    arponero: [4, 1, 4, 'barco atlantida nautilus tren pantano desierto'], matasanos: [4, .8, 3, 'ciudad cementerio shibuya agencia duat hogwarts super claro sanctum'], gemelo: [5, .8, 4, 'nave estrella cristal bifrost nautilus sanctum atlantida olimpo'], devorador: [5, .7, 2, 'pantano cementerio namek duat ooo cristal cubos maravillas'],
  };
  const lista = w => { const k = game.mode === 'caos' ? null : curBiome, o = []; for (const [t, [w0, p, tope, m]] of Object.entries(DONDE)) if (w >= w0 && (!k || m.includes(k)) && (!k || m.split(' ').includes(k))) { let n = 0; for (const e of enemies) if (e.type === t && !e.dead) n++; if (n < tope) o.push([t, p * (w - w0 < 2 ? 1.5 : 1)]); } return o; };
  const cambia = (e, m, t) => { e.fm = m; e.ft = t; }, dice = (e, s, c, z) => addText(e.x, e.y - e.r - 16, s, c || '#ffd45a', z || 14, true, .9), gira = (a, b, v) => a === undefined ? b : a + clamp(angDiff(b, a), -v, v);
  function hacia(e, x, y, v) { const dx = x - e.x, dy = y - e.y, d = hypot(dx, dy) || 1, k = min(d, v); e.x += dx / d * k; e.y += dy / d * k; return d; }
  // se aleja (o rodea) buscando el hueco más despejado
  function escapa(e, a0, v, dt) { e.fcT = (e.fcT || 0) - dt; if (e.fcT <= 0 || e.fc === undefined) { e.fcT = .25; let b = a0, n = -1e9; for (let i = 0; i < 12; i++) { const a = a0 + (i % 2 ? 1 : -1) * ((i + 1) >> 1) * T / 12, l = rayClip(e.x, e.y, a, 150), q = l - abs(angDiff(a, a0)) * 34 - (e.fc !== undefined ? abs(angDiff(a, e.fc)) * 12 : 0), x = e.x + cos(a) * l, y = e.y + sin(a) * l; if (q > n && x > 30 && y > 30 && x < WORLD.w - 30 && y < WORLD.h - 30) { n = q; b = a; } } e.fc = b; } e.x += cos(e.fc) * v; e.y += sin(e.fc) * v; }
  const pega = (e, dmg) => { if (P.hurtCd <= 0 && !invulnerable()) { curAttacker = e; hurt(dmg); curAttacker = null; return true; } return false; };

  function nace(e) {   // desde spawnEnemy
    if (!es[e.type]) return; e.fm = 0; e.ft = rand(.6, 1.6); e.fv = 0; e.fa = atan2(P.y - e.y, P.x - e.x);
    if (e.type === 'falange') e.esH = e.maxHp * 1.6; if (e.type === 'devorador') { e.fv = e.r; e.com = 0; }
    if (e.type === 'gemelo' && !e.sinPar) { sinPar = true; const o = spawnEnemy('gemelo', { x: clamp(e.x + 40, 20, WORLD.w - 20), y: e.y }); sinPar = false; o.par = e.id; e.par = o.id; }
  }
  let sinPar = false; const nuevo = e => { if (e.type === 'gemelo' && sinPar) e.sinPar = 1; nace(e); };

  const IA = {
    falange(e, dt, d, v) { e.fa = gira(e.fa, atan2(P.y - e.y, P.x - e.x), (e.fm ? 6 : 1.45) * dt); const pw = pfSteer(e, d); if (pw) hacia(e, pw[0], pw[1], v * .9); else { const b = abs(angDiff(e.fa, atan2(P.y - e.y, P.x - e.x))); hacia(e, P.x, P.y, v * (e.fm ? 1.5 : b > .8 ? .3 : 1)); } return true; },
    matasanos(e, dt, d, v) {
      e.ft -= dt; let o = e._o; if (o && (o.dead || o.hp >= o.maxHp || hypot(o.x - e.x, o.y - e.y) > 330)) o = e._o = null;
      if (!o && e.ft <= 0) { let b = .97; for (const q of enemies) { if (q === e || q.dead || q.type === 'jefe' || q.type === 'pieza' || q.type === 'matasanos' || q.dummy || q.charm > 0) continue; const h = q.hp / q.maxHp; if (h < b && d2(q.x, q.y, e.x, e.y) < 280 * 280) { b = h; o = q; } } e.ft = .3; if (o) { e._o = o; sfx('bubble'); } }
      e.fv = o ? o.id : 0; if (o) { o.hp = min(o.maxHp, o.hp + o.maxHp * .13 * dt); e.fa = gira(e.fa, atan2(o.y - e.y, o.x - e.x), 5 * dt); const l = hypot(o.x - e.x, o.y - e.y); if (l > 150) hacia(e, o.x, o.y, v * 1.1); else if (d < 210) escapa(e, atan2(e.y - P.y, e.x - P.x), v, dt); return true; }
      e.fa = gira(e.fa, atan2(P.y - e.y, P.x - e.x), 5 * dt); if (d < 260) escapa(e, atan2(e.y - P.y, e.x - P.x), v, dt); else if (d < 380) { e.x += cos(e.fa + 1.57 * e.strafe) * v * .5; e.y += sin(e.fa + 1.57 * e.strafe) * v * .5; } else return false; return true;
    },
    escarbador(e, dt, d, v) {
      e.ft -= dt; if (e.fm === 0) { e.fa = undefined; if (e.ft <= 0 && d < 520 && d > 80) { cambia(e, 1, .55); sfx('dig'); return true; } return false; }
      if (e.fm === 1) { if (e.ft <= .25) e.hundido = e.ghostly = true; if (e.ft <= 0) cambia(e, 2, 5); return true; }
      if (e.fm === 2) { const pw = pfSteer(e, d); hacia(e, pw ? pw[0] : P.x, pw ? pw[1] : P.y, 205 * dt); if (d < 26 || e.ft <= 0) { cambia(e, 3, .75); sfx('dig'); } return true; }
      if (e.ft <= 0) { e.hundido = e.ghostly = false; cambia(e, 0, rand(3.4, 4.6)); hurtPlayers(Q => d2(Q.x, Q.y, e.x, e.y) < (66 + Q.r * .5) ** 2, floor(e.dmg * 1.3)); for (const Q of alivePlayers()) if (d2(Q.x, Q.y, e.x, e.y) < 80 * 80 && !Choque.pasa(Q)) { const a = atan2(Q.y - e.y, Q.x - e.x); Choque.empuja(Q, cos(a) * 420, sin(a) * 420, .16); } tierra(e.x, e.y, 66); e.stun = max(e.stun || 0, .8); } return true;
    },
    ratero(e, dt, d, v) {
      if (e.fm === 0) { e.fa = undefined; if (d < e.r + P.r + 8 && !P.dead && !(invulnerable() && !(game.mode === 'lab'))) { roba(e); return true; } return false; }
      e.ft -= dt; escapa(e, atan2(e.y - P.y, e.x - P.x), v * (d < 180 ? 1.02 : .8), dt); e.fa = gira(e.fa, e.fc, 9 * dt);
      if (e.ft <= 0) { e.dead = true; burst(e.x, e.y, '#94a3b8', 14, 140, 5); rings.push({ x: e.x, y: e.y, r: 0, max: 46, t: 0, life: .35, color: '#94a3b8' }); if (e.fv) dice(e, `¡Se escapa con ${e.fv} monedas!`, '#fca5a5', 15); sfx('warp'); } return true;
    },
    globo(e, dt, d, v) {
      e.ft -= dt; if (e.fm === 0) { e.fa = undefined; if (d < 165 && e.ft <= 0) { cambia(e, 1, .95); sfx('bubble'); return true; } return false; }
      if (e.fm === 1) { if (e.ft <= 0) { puas(e, false); cambia(e, 2, 2.3); e.vul = 1; } return true; }
      escapa(e, atan2(e.y - P.y, e.x - P.x), v * .5, dt); if (e.ft <= 0) { e.vul = 0; cambia(e, 0, .8); } return true;
    },
    carnero(e, dt, d, v) {
      e.ft -= dt; if (e.fm === 0) { e.fa = undefined; if (e.ft <= 0 && d < 330 && d > 70 && !losBlocked(e.x, e.y, P.x, P.y)) { cambia(e, 1, .85); e.fa = atan2(P.y - e.y, P.x - e.x); sfx('stomp'); return true; } return false; }
      if (e.fm === 1) { if (e.ft > .3) e.fa = gira(e.fa, atan2(P.y - e.y, P.x - e.x), 4 * dt); if (e.ft <= 0) { cambia(e, 2, .85); e._g = []; e.fpx = e.x; e.fpy = e.y; sfx('galope'); } return true; }
      if (e.fm === 2) {   // lo que avanza de verdad dice si se ha estrellado
        const av = hypot(e.x - e.fpx, e.y - e.fpy); if (e.ft < .78 && av < 560 * dt * .35) { cambia(e, 3, 2.1); e.vul = 1; game.shake = max(game.shake, 7); burst(e.x + cos(e.fa) * e.r, e.y + sin(e.fa) * e.r, '#e7d3b0', 12, 220, 4); dice(e, '¡Mareado!', '#fde047'); sfx('martillo'); return true; }
        e.fpx = e.x; e.fpy = e.y; e.x += cos(e.fa) * 560 * dt; e.y += sin(e.fa) * 560 * dt;
        for (const Q of alivePlayers()) if (!e._g.includes(Q) && d2(Q.x, Q.y, e.x, e.y) < (e.r + Q.r + 6) ** 2) { e._g.push(Q); withPlayer(Q, () => { if (invulnerable() || Choque.pasa(P)) return; pega(e, floor(e.dmg * 1.35)); Choque.empuja(P, cos(e.fa) * 620, sin(e.fa) * 620, .2); }); }
        for (const o of enemies) if (o !== e && !o.dead && o.type !== 'jefe' && !e._g.includes(o) && d2(o.x, o.y, e.x, e.y) < (e.r + o.r + 4) ** 2) { e._g.push(o); const s = sin(atan2(o.y - e.y, o.x - e.x) - e.fa) < 0 ? -1 : 1; o.x += cos(e.fa + s * 1.1) * 26; o.y += sin(e.fa + s * 1.1) * 26; o.stun = max(o.stun || 0, .35); }
        if (e.ft <= 0) cambia(e, 4, .7); return true;
      }
      if (e.ft <= 0) { e.vul = 0; cambia(e, 0, rand(1.4, 2.4)); } return true;
    },
    gemelo(e, dt, d, v) {
      const o = e.par && enemies.find(q => q.id === e.par && !q.dead); if (!o) { if (e.fm !== 3) { cambia(e, 3, 0); e.speed *= 1.7; if (e.par) dice(e, '¡Furioso!', '#7fe3f2'); } e.fa = undefined; return false; }
      const guia = e.id < o.id; if (guia) { e.ft -= dt; if (e.ft <= 0) { const m = e.fm === 0 ? 1 : e.fm === 1 ? 2 : 0; cambia(e, m, [2, .75, 2.4][m]); o.fm = m; if (m === 2) sfx('laser'); }
        if (e.fm === 2 && hypot(o.x - e.x, o.y - e.y) < 460 && !losBlocked(e.x, e.y, o.x, o.y)) hurtPlayers(Q => segDist(Q.x, Q.y, { x1: e.x, y1: e.y, x2: o.x, y2: o.y }).d < Q.r * .7 + 6, e.dmg); }
      e.fa = atan2(o.y - e.y, o.x - e.x); const w = (guia ? 0 : PI) + game.t * .35 + (guia ? e.id : o.id), pw = pfSteer(e, d), x = P.x + cos(w) * 165, y = P.y + sin(w) * 165; if (pw && d > 230) hacia(e, pw[0], pw[1], v); else hacia(e, x, y, v * (e.fm === 2 ? .8 : 1.15)); return true;
    },
    arponero(e, dt, d, v) {
      e.ft -= dt; if (e.fm === 0) { e.fa = gira(e.fa, atan2(P.y - e.y, P.x - e.x), 6 * dt); if (e.ft <= 0 && d < 430 && !losBlocked(e.x, e.y, P.x, P.y)) { cambia(e, 1, .95); sfx('trap'); return true; } if (d > 340 || losBlocked(e.x, e.y, P.x, P.y)) return false; if (d < 200) escapa(e, atan2(e.y - P.y, e.x - P.x), v, dt); else { e.x += cos(e.fa + 1.57 * e.strafe) * v * .5; e.y += sin(e.fa + 1.57 * e.strafe) * v * .5; } return true; }
      if (e.fm === 1) { if (e.ft > .32) e.fa = gira(e.fa, atan2(P.y - e.y, P.x - e.x), 5 * dt); if (e.ft <= 0) { cambia(e, 2, .5); e.fv = 0; e.flm = rayClip(e.x, e.y, e.fa, 470); sfx('whip'); } return true; }
      if (e.fm === 2) { e.fv = min(e.flm, e.fv + 1250 * dt); const x = e.x + cos(e.fa) * e.fv, y = e.y + sin(e.fa) * e.fv;
        for (const Q of alivePlayers()) if (d2(Q.x, Q.y, x, y) < (Q.r + 15) ** 2 && !Choque.pasa(Q)) { let ok = false; withPlayer(Q, () => { ok = pega(e, e.dmg); }); if (ok) { const l = max(0, hypot(Q.x - e.x, Q.y - e.y) - e.r - Q.r - 14); Choque.empuja(Q, -cos(e.fa) * l / .34, -sin(e.fa) * l / .34, .34); dice(e, '¡Te tengo!', '#7fe3d2'); sfx('cadenas'); e.ft = 0; break; } }
        if (e.fv >= e.flm || e.ft <= 0) cambia(e, 3, .36); return true; }
      e.fv = max(0, e.fv - 1300 * dt); if (e.ft <= 0) { e.fv = 0; cambia(e, 0, rand(2, 3)); } return true;
    },
    zapador(e, dt, d, v) {
      e.ft -= dt; e.fa = undefined; const n = hazards.reduce((s, h) => s + (h.kind === 'mina' ? 1 : 0), 0); if (e.ft <= 0 && d < 420) { e.ft = rand(2.1, 2.9); if (n < 22) { hazards.push({ kind: 'mina', x: e.x, y: e.y, r: 74, t: 0, life: 15, dmg: floor(e.dmg * 1.5), z: 0 }); sfx('trap'); } }
      if (d > 330) return false; const a = atan2(P.y - e.y, P.x - e.x); if (d < 170) escapa(e, a + PI, v, dt); else escapa(e, a + 1.45 * e.strafe, v, dt); return true;
    },
    devorador(e, dt, d, v) {
      e.ft -= dt; e.fa = undefined; if (e.fm === 1) { const o = e._o; if (o && !o.dead) { o.stun = max(o.stun || 0, .2); hacia(o, e.x, e.y, 260 * dt); e.fa = atan2(o.y - e.y, o.x - e.x); } if (e.ft <= 0) { if (o && !o.dead) traga(e, o); e._o = null; cambia(e, 0, 2.8); } return true; }
      if (e.ft > 0 || e.fv >= 46) return false; let b = null, m = 210 * 210; for (const o of enemies) { if (o === e || o.dead || o.elite || o.dummy || o.type === 'jefe' || o.type === 'pieza' || o.type === 'devorador' || o.r > 17 || o.charm > 0 || o.salt > game.t || o.ghostly) continue; const q = d2(o.x, o.y, e.x, e.y); if (q < m) { m = q; b = o; } }
      if (!b) { e.ft = .5; return false; } e.fa = atan2(b.y - e.y, b.x - e.x); if (hacia(e, b.x, b.y, v * 1.5) < e.r + b.r + 16) { e._o = b; cambia(e, 1, .42); sfx('bite'); } return true;
    },
  };
  // ---------------------------------------------------------------- lo que hacen
  function tierra(x, y, r) { rings.push({ x, y, r: 0, max: r * 1.25, t: 0, life: .4, color: '#c89a5e', boom: 1 + Estallidos.LISTA.indexOf('roca') }); burst(x, y, '#b98a52', 16, 260, 5); game.shake = max(game.shake, 6); sfx('crush'); }
  function roba(e) {
    const hay = max(0, runCoins() - (stats.spent || 0)), n = min(hay, 8 + game.wave * 3); e.fv = n; cambia(e, 1, 11); e.fc = undefined; e.fcT = 0; if (n > 0) { stats.spent = (stats.spent || 0) + n; addText(P.x, P.y - 40, `−${n} monedas`, '#fca5a5', 17, true, 1.1); } else pega(e, 5); dice(e, '¡Al ladrón!', '#fde047', 16); burst(P.x, P.y, '#fde047', 10, 200, 4); sfx('coin');
  }
  function puas(e, rota) {   // rota: la han reventado a medio hinchar y las púas se las llevan los demás
    rings.push({ x: e.x, y: e.y, r: 0, max: 58, t: 0, life: .3, color: '#ffb84a', boom: 1 + Estallidos.LISTA.indexOf('comic') }); sfx(rota ? 'glass' : 'splat'); if (rota) { for (let i = 0; i < 12; i++) bulletOut(e.x, e.y, i * T / 12, 420, 22 + game.wave * 3, { life: .45, hitsLeft: 2, r: 6, color: '#fff3dc', knock: 14, style: 'tracer' }); dice(e, '¡Pinchado!', '#ffd45a'); return; }
    const a0 = random() * T; for (let i = 0; i < 12; i++) enemyShot(e.x, e.y, a0 + i * T / 12, 215, max(4, floor(e.dmg * .8)), 6, '#fff3dc');
  }
  function traga(e, o) { o.dead = true; e.com++; const h = o.maxHp * 1.4; e.maxHp += h; e.hp = min(e.maxHp, e.hp + h * 1.5); e.fv = e.r = min(46, e.r + 2.6); e.dmg = floor(e.dmg + 2); burst(o.x, o.y, o.t.color, 10, 160, 4); addText(e.x, e.y - e.r - 12, '¡Ñam!', '#ff9fc4', 15, true, .7); sfx('bite'); }
  function muere(e) {   // desde killEnemy
    if (e.type === 'ratero' && e.fm === 1) { const n = e.fv; stats.spent = (stats.spent || 0) - n; const m = 6 + floor(n / 2); stats.goldBonus = (stats.goldBonus || 0) + m; addText(e.x, e.y - 34, `+${n + m} monedas`, '#fde047', 17, true, 1.2); burst(e.x, e.y, '#fde047', 20, 260, 5); sfx('coin'); }
    else if (e.type === 'globo' && e.fm === 1) puas(e, true); else if (e.type === 'devorador' && e.com) for (let k = 0; k < min(8, e.com); k++) gems.push({ x: e.x + rand(-34, 34), y: e.y + rand(-34, 34), v: 2, pull: false });
  }
  // ¿le para el golpe? (hx, hy) = hacia dónde iba el golpe; sin dato se mira desde el jugador
  function para(e, d) {
    if (e.hundido) return true; if (e.type !== 'falange' || e.fm || e.stun > 0 || e.frozen > 0) return false;
    const a = e._hT === game.t ? atan2(-e._hy, -e._hx) : atan2(P.y - e.y, P.x - e.x); if (abs(angDiff(a, e.fa)) > 1.12) return false;
    e.esH -= d; if (!((e.blkT || 0) > game.t)) { e.blkT = game.t + .16; const x = e.x + cos(a) * (e.r + 5), y = e.y + sin(a) * (e.r + 5); burst(x, y, '#ffe9a8', 4, 170, 2.5); e._cl = game.t; sfx('clang'); }
    if (e.esH <= 0) { cambia(e, 1, 0); e.stun = max(e.stun || 0, 1.3); dice(e, '¡Escudo roto!', '#ffd45a', 16); burst(e.x + cos(e.fa) * e.r, e.y + sin(e.fa) * e.r, '#e0a04a', 18, 260, 5); game.shake = max(game.shake, 5); sfx('martillo'); } return true;
  }
  function pasoMina(h, dt) {   // hazards «mina»: tarda en armarse, pita al acercarte y revienta también a los enemigos
    if (h.z > 0) { h.z -= dt; if (h.z <= 0) { h.life = h.t; hurtPlayers(Q => d2(Q.x, Q.y, h.x, h.y) < (h.r + Q.r * .5) ** 2, h.dmg); explosionAt(h.x, h.y, 40 + game.wave * 5, h.r, '#f97316', true, 0); } return; }
    if (h.t > .8) for (const Q of alivePlayers()) if (d2(Q.x, Q.y, h.x, h.y) < 44 * 44 && !Choque.pasa(Q)) { h.z = .5; sfx('alarma'); break; } if (h.life - h.t < .05) h.life = h.t;
  }
  const paso = (e, dt, d, v) => es[e.type] ? IA[e.type](e, dt, d, v * dt) : false;

  // ================================================================== dibujo en el mundo
  const visto = (x, y, m) => x > -m && y > -m && x < VW + m && y < VH + m, desde = e => { if (e._fm !== e.fm) { e._fm = e.fm; e._f0 = game.t; } return game.t - (e._f0 || 0); };
  const cual = e => e.type === 'falange' && e.fm === 1 ? 'falange:1' : e.type === 'ratero' && e.fm === 1 ? 'ratero:1' : e.type === 'arponero' && e.fm >= 2 ? 'arponero:1' : e.type === 'globo' && e.fm === 1 ? 'globo:1' : e.type;
  // carril rojo que se llena antes de un golpe recto
  function carril(x, y, a, L, w, f, ya) {
    const g = ctx; g.save(); g.translate(x, y); g.rotate(a); const q = g.createLinearGradient(0, 0, L, 0); q.addColorStop(0, `rgba(255,70,60,${ya ? .5 : .16})`); q.addColorStop(.85, `rgba(255,70,60,${ya ? .3 : .1})`); q.addColorStop(1, 'rgba(255,70,60,0)'); g.fillStyle = q; g.fillRect(0, -w, L, w * 2); g.fillStyle = 'rgba(255,90,70,.34)'; g.beginPath(); g.moveTo(0, -w); g.lineTo(L * f, -w); g.lineTo(L * f + w * .9, 0); g.lineTo(L * f, w); g.lineTo(0, w); g.fill();
    g.fillStyle = `rgba(255,214,170,${ya ? .9 : .5})`; for (let i = 0; i < L / 46; i++) { const u = (i * 46 + game.t * 150) % L, k = min(1, (L - u) / 80, u / 40); g.globalAlpha = k; g.beginPath(); g.moveTo(u, -w * .5); g.lineTo(u + 11, 0); g.lineTo(u, w * .5); g.lineTo(u + 4.5, 0); g.fill(); } g.globalAlpha = 1; g.fillStyle = 'rgba(255,120,90,.8)'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, s * w - .4); g.lineTo(L * .5, s * w - 1.3); g.lineTo(L, s * w); g.lineTo(L * .5, s * w + 1.3); g.fill(); } g.restore();
  }
  // tierra removida: montones con luz arriba a la izquierda
  function terron(x, y, r, al) { const g = ctx; g.globalAlpha = al; g.fillStyle = '#4b3122'; g.beginPath(); g.ellipse(x + 1.5, y + 2, r * 1.12, r, 0, 0, T); g.fill(); g.fillStyle = '#94683f'; circle(x, y, r); g.fill(); g.fillStyle = '#c99a62'; circle(x - r * .28, y - r * .3, r * .56); g.fill(); }
  function suelo(cx, cy) {
    const g = ctx, t = game.t; for (const h of hazards) if (h.kind === 'mina' && visto(h.x - cx, h.y - cy, 90)) mina(h, h.x - cx, h.y - cy, t);
    for (const e of enemies) {
      if (!es[e.type] || e.dead) continue; const x = e.x - cx, y = e.y - cy; if (!visto(x, y, 500)) continue; const u = desde(e); g.save();
      if (e.type === 'carnero' && e.fm === 1) carril(x + cos(e.fa) * e.r, y + sin(e.fa) * e.r, e.fa, 430, e.r * .95, sat(u / .85), u > .55); else if (e.type === 'arponero' && e.fm === 1) carril(x + cos(e.fa) * e.r, y + sin(e.fa) * e.r, e.fa, rayClip(e.x, e.y, e.fa, 470) - e.r, 9, sat(u / .95), u > .6);
      else if (e.type === 'globo' && e.fm === 1) { const f = sat(u / .95); g.fillStyle = 'rgba(255,120,60,.13)'; circle(x, y, 92); g.fill(); g.fillStyle = 'rgba(255,120,60,.2)'; circle(x, y, 92 * f); g.fill(); for (let i = 0; i < 12; i++) { const a = i * T / 12 + t * .6; g.fillStyle = 'rgba(255,196,120,.8)'; g.beginPath(); g.moveTo(x + cos(a) * 98, y + sin(a) * 98); g.lineTo(x + cos(a + .07) * 84, y + sin(a + .07) * 84); g.lineTo(x + cos(a - .07) * 84, y + sin(a - .07) * 84); g.fill(); } }
      else if (e.type === 'escarbador' && e.fm) {
        const R = e._ra || (e._ra = []); if (e.fm === 2 && (!R.length || hypot(R[R.length - 1][0] - e.x, R[R.length - 1][1] - e.y) > 15)) R.push([e.x, e.y, t, srnd(floor(t * 60), 7)]); while (R.length && t - R[0][2] > 1.5) R.shift();
        for (const q of R) { const k = 1 - (t - q[2]) / 1.5, s = q[3] - .5; terron(q[0] - cx + s * 9, q[1] - cy + s * 5, 7 + q[3] * 5, k * .95); }
        if (e.fm === 3) { const f = sat(u / .75); g.globalAlpha = 1; g.fillStyle = 'rgba(255,90,60,.12)'; circle(x, y, 66); g.fill(); g.fillStyle = 'rgba(255,110,70,.22)'; circle(x, y, 66 * f); g.fill(); for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 9 + srnd(i, 3) * 52, s = sin(t * 38 + i * 2); terron(x + cos(a) * d + s, y + sin(a) * d - abs(s) * 4 * f, 4 + srnd(i, 5) * 7 * f, .55 + .45 * f); } g.strokeStyle = '#2c1a12'; g.lineWidth = 2.4; g.globalAlpha = f; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.05 + .4; g.moveTo(x, y); g.lineTo(x + cos(a) * 26 * f, y + sin(a) * 26 * f); g.lineTo(x + cos(a + .2) * 56 * f, y + sin(a + .2) * 56 * f); } g.stroke(); }
        else for (let i = 0; i < 7; i++) { const a = i * .9, s = sin(t * 26 + i * 1.7); terron(x + cos(a) * (9 + i % 3 * 3), y + sin(a) * (9 + i % 3 * 3) - abs(s) * 2, 6 + (i % 3) * 1.8, e.fm === 1 ? sat(u / .3) : 1); }
      } else if (R0(e)) ; g.restore();
    }
  }
  const R0 = e => { if (e._ra) e._ra = null; return false; };
  function mina(h, x, y, t) {
    const g = ctx, f = sat(h.t / .8), ya = h.z > 0, bl = ya ? floor(t * 18) % 2 : sin(t * 5 + h.x) > .4 && f >= 1; g.save(); g.globalAlpha = min(1, h.t * 5); if (f >= 1) { g.fillStyle = ya ? 'rgba(255,60,40,.26)' : 'rgba(255,80,50,.06)'; circle(x, y, ya ? h.r : 44); g.fill(); if (ya) { g.fillStyle = 'rgba(255,120,70,.3)'; circle(x, y, h.r * (1 - h.z / .5)); g.fill(); } }
    g.fillStyle = 'rgba(10,6,14,.5)'; g.beginPath(); g.ellipse(x + 2, y + 3, 14, 12, 0, 0, T); g.fill(); for (let i = 0; i < 6; i++) { const a = i * T / 6 + .3; g.fillStyle = '#c9ced8'; g.strokeStyle = '#150d20'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + cos(a - .2) * 8, y + sin(a - .2) * 8); g.lineTo(x + cos(a) * 15, y + sin(a) * 15); g.lineTo(x + cos(a + .2) * 8, y + sin(a + .2) * 8); g.fill(); g.stroke(); }
    const q = g.createRadialGradient(x - 3, y - 4, 1, x, y, 11); q.addColorStop(0, '#a3abc2'); q.addColorStop(.6, '#565d78'); q.addColorStop(1, '#262a3c'); g.fillStyle = q; g.strokeStyle = '#150d20'; g.lineWidth = 1.6; circle(x, y, 10); g.fill(); g.stroke(); g.fillStyle = bl ? '#ff5a4a' : '#6e1c26'; circle(x, y, 3.8); g.fill(); g.stroke(); if (bl) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,70,50,.4)'; circle(x, y, 13); g.fill(); } g.restore();
  }
  // cinta que ondula entre dos puntos, más fina en las puntas
  function hilo(x0, y0, x1, y1, w, amp, t, col, al) { const g = ctx, dx = x1 - x0, dy = y1 - y0, l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, n = max(6, floor(l / 14)), A = [], B = []; for (let i = 0; i <= n; i++) { const u = i / n, k = sin(u * PI), o = (sin(u * 9 - t * 9) + .5 * sin(u * 17 + t * 6)) * amp * k, h = w * (.35 + .65 * k); A.push([x0 + dx * u + nx * (o + h), y0 + dy * u + ny * (o + h)]); B.push([x0 + dx * u + nx * (o - h), y0 + dy * u + ny * (o - h)]); } g.globalAlpha = al; g.fillStyle = col; g.beginPath(); A.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); for (let i = B.length; i--;) g.lineTo(B[i][0], B[i][1]); g.fill(); }
  function aire(cx, cy) {   // hilos, rayos y cadenas, por encima de los enemigos
    const g = ctx, t = game.t; for (const e of enemies) {
      if (!es[e.type] || e.dead) continue; const x = e.x - cx, y = e.y - cy; if (!visto(x, y, 480)) continue; g.save();
      if (e.type === 'matasanos' && e.fv) { const o = enemies.find(q => q.id === e.fv && !q.dead); if (o) { const a = (e.fa ?? 0) - .85, X = x + cos(a) * e.r, Y = y + sin(a) * e.r, ox = o.x - cx, oy = o.y - cy; hilo(X, Y, ox, oy, 5.5, 5, t, '#1f8f5c', .5); hilo(X, Y, ox, oy, 3, 5, t, '#6dff9e', .85); hilo(X, Y, ox, oy, 1.1, 5, t, '#eaffef', .95); for (let i = 0; i < 5; i++) { const u = (t * .9 + i / 5) % 1, px = X + (ox - X) * u, py = Y + (oy - Y) * u + sin(u * 9 - t * 9) * 4; g.globalAlpha = sin(u * PI); g.fillStyle = '#d8ffe4'; g.fillRect(px - 1.3, py - 4, 2.6, 8); g.fillRect(px - 4, py - 1.3, 8, 2.6); } } }
      else if (e.type === 'gemelo' && (e.fm === 1 || e.fm === 2) && e.par > e.id) { const o = enemies.find(q => q.id === e.par && !q.dead); if (o && hypot(o.x - e.x, o.y - e.y) < 460 && !losBlocked(e.x, e.y, o.x, o.y)) { const ox = o.x - cx, oy = o.y - cy, a = atan2(oy - y, ox - x), x0 = x + cos(a) * e.r, y0 = y + sin(a) * e.r, x1 = ox - cos(a) * o.r, y1 = oy - sin(a) * o.r, u = desde(e);
        if (e.fm === 1) { hilo(x0, y0, x1, y1, 1.4, 1, t, '#8fe9ff', .35 + .4 * (floor(t * 12) % 2)); const f = sat(u / .75); for (const [p, q, s] of [[x0, y0, 1], [x1, y1, -1]]) { g.globalAlpha = .9; g.fillStyle = '#c9f6ff'; circle(p + (x1 - x0) * s * .5 * f, q + (y1 - y0) * s * .5 * f, 3); g.fill(); } } else { const k = min(1, u * 8), p = .86 + .14 * sin(t * 40); hilo(x0, y0, x1, y1, 13 * k * p, 1.4, t * 2, '#1e7fd0', .35); hilo(x0, y0, x1, y1, 7 * k * p, 1.4, t * 2, '#58d8ff', .8); hilo(x0, y0, x1, y1, 3 * k, 1.4, t * 2, '#f2fdff', 1); g.globalAlpha = .9; g.fillStyle = '#e9fbff'; for (const [p2, q2] of [[x0, y0], [x1, y1]]) { circle(p2, q2, 6 * p); g.fill(); } } } }
      else if (e.type === 'arponero' && e.fm >= 2 && e.fv > 6) { const a = e.fa, X = x + cos(a) * e.r - sin(a) * e.r * -.66, Y = y + sin(a) * e.r + cos(a) * e.r * -.66, L = e.fv, tx = x + cos(a) * L, ty = y + sin(a) * L, l = hypot(tx - X, ty - Y), b = atan2(ty - Y, tx - X); g.translate(X, Y); g.rotate(b); for (let u = 4; u < l - 12; u += 9) { g.fillStyle = floor(u / 9) % 2 ? '#d9b27a' : '#8f5f36'; g.strokeStyle = '#150d20'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(u, sin(u * .06 + t * 20) * 2.2 * (e.fm === 3 ? 1.6 : .7), 5.4, 2.7, 0, 0, T); g.fill(); g.stroke(); } g.translate(l, 0); g.fillStyle = '#f4f8ff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(16, 0); g.lineTo(-3, -9); g.lineTo(1, -3); g.lineTo(-15, -2.2); g.lineTo(-15, 2.2); g.lineTo(1, 3); g.lineTo(-3, 9); g.closePath(); g.fill(); g.stroke(); }
      g.restore();
    }
  }
  // cómo se coloca el dibujo: hundido, hinchado, temblando… lo usa drawEnemyRaw. null = no se ve
  function postura(e) {
    const u = desde(e); if (e.type === 'escarbador') { if (e.fm === 2 || e.fm === 3) return null; if (e.fm === 1) return u > .5 ? null : 1 - u * 1.5; return u < .25 && e._sal ? .55 + u * 1.8 : (e._sal = 1, 1); }
    if (e.type === 'globo') return e.fm === 1 ? 1 + .55 * sat(u / .7) + .05 * sin(game.t * 40) * sat(u) : e.fm === 2 ? .82 + .06 * sin(game.t * 9) : 1; if (e.type === 'devorador' && e.fm === 1) return 1 + .16 * sin(sat(u / .42) * PI); return 1;
  }
  return { DONDE, es, NOTAS, DONDE, lista, nuevo, paso, muere, para, pasoMina, suelo, aire, cual, postura };
})();
