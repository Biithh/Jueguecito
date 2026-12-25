'use strict';
// =============================================================== variantes, tanda 1 (beta)
// Ultron (personaje nuevo) · Maestro (Hulk) · Viejo Logan (Lobezno) · Carnage (Venom) · Kratos de Grecia · Goku Ultra Instinto · forma de monstruo de Marceline
// Fichas y objetos: fichas-tanda1.js (del usuario). Motor: variantes.js. Todo sale de z.t, z.seed y game.t: el invitado lo ve igual.
(() => {
  const { V, J, zona, estado, vivos, da, cerca, luego, tiembla, arrastra, luz, humo, sombra, cinta, trazo, curva, vuelan, chispas, polvo, grietas, onda, estrella, letras, onoma, boom, lugar, pocos, sat, sua, sal, sd, T } = Nuevas;
  const { def, punto, ritmo, alcance, golpea, primeros, una, luna, frente, mancha, barre, zigzag, clava, hoja, pinta, add, cosa, pulso, plena, cubre, camina, quieto } = Variantes;
  const { heal, aimAt, form, inF } = KT, { sin, cos, PI, min, max, hypot, atan2, floor } = Math, N = '#120a14', grande = e => e.type === 'jefe' || e.type === 'pieza';
  const sinDaño = s => { P.hurtCd = max(P.hurtCd || 0, s); };
  const suena = (k, fn) => { SFX_EXTRA[k] = fn; };

  // ============================================================== ULTRON
  // rayo de las palmas: aguja roja que se afila, con hexágono de luz en la palma
  function ulTira(x, y, a, d, n, L, fx) { const [l, len] = primeros(x, y, a, L, 9, n); for (const e of l) da(e, d, fx || { kb: 8 }); zona('ulrayo', x, y, 8, .2, { a, len, v: l.length }); return l; }
  V.ulrayo = {
    s(z, t, f) { ctx.rotate(z.a); luz(z.len, 0, 50, '255,46,46', .8 * (1 - f)); },
    a(z, t, f) {
      const g = ctx, k = 1 - sua(f), L = z.len; g.save(); g.rotate(z.a); const p = [0, 0, L * .12, 0, L * .5, 0, L, 0], w = (m, e) => u => (m * (.35 + .65 * sua(u * 5)) * (1 - .45 * u) + e) * k;
      cinta(p, w(9, 4), '#4d0510'); add(() => { cinta(p, w(17, 2), 'rgba(255,40,50,.34)'); }); cinta(p, w(8, 1), '#ff2a37'); cinta(p, w(3.2, .5), '#ffe6dc');
      g.strokeStyle = '#ff5a55'; g.lineWidth = 2.2 * k; for (const [x, r] of [[2, 9], [13, 6]]) { g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(x + cos(T * i / 6) * r * .42 * (1 + f), sin(T * i / 6) * r * (1 + f)); g.stroke(); }
      g.restore(); if (z.v) { g.translate(cos(z.a) * L, sin(z.a) * L); clava(0, 0, 17, f, '#ff3a3a', z.seed); chispas(6, z.seed, t, .2, 190, '#ff7a5c', z.a + PI, 1); }
    }
  };
  // dron: copia de Ultron que flota, dispara y guarda sus datos
  const dron = (x, y, a, e, o) => cosa('ultron_dron', x, y, a - PI / 2, e, o);
  V.uldron = {
    p(z, dt) {
      const e = cerca(1, 430, z.x, z.y)[0]; z.cd = (z.cd ?? .6) - dt; if (e) z.a += angDiff(atan2(e.y - z.y, e.x - z.x), z.a) * min(1, dt * 9);
      if (e && z.cd <= 0) { z.cd = .72 / (P.ulLeg ? 2 : 1); z.a = atan2(e.y - z.y, e.x - z.x); ulTira(z.x + cos(z.a) * 18, z.y + sin(z.a) * 18, z.a, 14, 1, 460); z.kick = 1; sfx('ulpalma'); }
      if (d2(z.x, z.y, P.x, P.y) > 330 * 330) { const a = atan2(P.y - z.y, P.x - z.x); z.x += cos(a) * 240 * dt; z.y += sin(a) * 240 * dt; }
    },
    s(z, t) { const e = min(sua(t / .4), sua((z.life - t) / .3)); sombra(7, 15, 19 * e, 12 * e, .34); const g = ctx; g.strokeStyle = '#ff4646'; g.globalAlpha = .5 * e; g.lineWidth = 1.6; g.setLineDash([7, 6]); g.lineDashOffset = -t * 26; g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(cos(T * i / 6 + t * .3) * 33, sin(T * i / 6 + t * .3) * 33); g.stroke(); g.setLineDash([]); },
    a(z, t) {
      const e = sua(t / .4), s = z.life - t, k = (z.kick || 0) * 5, h = -9 - 3 * sin(t * 3 + z.seed) - 120 * (1 - e); if (s < 1.4 && floor(s * 9) % 2) ctx.globalAlpha = .55;
      luz(-cos(z.a) * 15, h - sin(z.a) * 15, 20, '255,90,40', .5); dron(-cos(z.a) * k, h - sin(z.a) * k, z.a, .98 * min(1, .4 + e) * sua(s / .25));
    }
  };
  // volver a la vida: los hexágonos se cierran sobre el cuerpo nuevo
  V.ulrev = {
    a(z, t, f) {
      const g = ctx, k = 1 - f; luz(0, 0, 95, '255,60,50', .8 * k); g.lineWidth = 2;
      for (let i = 0; i < 18; i++) { const an = i * 2.4, d = 14 + 8 * Math.sqrt(i) + 80 * (1 - sua((t - i * .012) / .35)), al = min(1, t * 6) * sat((z.life - t) * 3), s = 7 * (.7 + .3 * sd(i)); g.globalAlpha = al * .9; g.beginPath(); for (let j = 0; j <= 6; j++) g.lineTo(cos(an) * d + cos(T * j / 6) * s, sin(an) * d + sin(T * j / 6) * s); g.fillStyle = i % 3 ? 'rgba(120,14,24,.7)' : '#ff4a42'; g.fill(); g.strokeStyle = '#ffb3a4'; g.stroke(); }
      g.globalAlpha = 1; onda(z.r, f, '#ff4a4a', 9);
    }
  };
  // chatarra del suelo
  const chat = i => hoja('ulch' + i % 6, 44, 44, g => {
    const c = ['#8f97a6', '#7a5b48', '#9aa3b0', '#5f6b7e', '#a7764f', '#7d8796'][i % 6]; g.translate(22, 22); g.fillStyle = c; g.strokeStyle = '#1b1a24'; g.lineWidth = 2.2; g.beginPath();
    if (i % 6 === 0) { for (let j = 0; j < 16; j++) { const a = T * j / 16, r = j % 4 < 2 ? 14 : 10; g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2b2d3a'; g.beginPath(); g.arc(0, 0, 4.4, 0, T); g.fill(); g.stroke(); }
    else if (i % 6 === 1) { g.moveTo(-15, -7); g.lineTo(4, -12); g.lineTo(15, -3); g.lineTo(9, 10); g.lineTo(-6, 6); g.lineTo(-12, 12); g.closePath(); g.fill(); g.stroke(); trazo([-8, -4, 5, -6], 2, '#c08f6c'); for (const x of [-7, 6]) { g.fillStyle = '#2b1d18'; g.beginPath(); g.arc(x, 3, 1.6, 0, T); g.fill(); } }
    else if (i % 6 === 2) { g.rotate(.5); g.roundRect(-17, -4.5, 34, 9, 3); g.fill(); g.stroke(); g.fillStyle = '#5a6373'; g.beginPath(); g.roundRect(-17, -7, 7, 14, 2); g.roundRect(10, -7, 7, 14, 2); g.fill(); g.stroke(); trazo([-8, -2, 8, -2], 1.8, '#dfe5ee'); }
    else if (i % 6 === 3) { g.roundRect(-13, -13, 26, 26, 3); g.fill(); g.stroke(); g.fillStyle = '#38404f'; g.beginPath(); g.moveTo(-9, -9); g.lineTo(8, -10); g.lineTo(5, 1); g.lineTo(-8, 3); g.closePath(); g.fill(); g.stroke(); trazo([-6, 8, 6, 8], 2.4, '#c33a3a'); }
    else if (i % 6 === 4) { for (let j = 0; j < 9; j++) { const a = T * j / 9, r = 8 + 7 * sd(j * 3 + 2); g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); g.fill(); g.stroke(); trazo([-5, -3, 3, -6, 7, 1], 2, '#e2a677'); }
    else { g.arc(0, 0, 13, 0, T); g.fill(); g.stroke(); g.fillStyle = '#3a4152'; g.beginPath(); g.arc(0, 0, 8.5, 0, T); g.fill(); g.stroke(); for (let j = 0; j < 5; j++) trazo([0, 0, cos(T * j / 5) * 8, sin(T * j / 5) * 8], 2, '#aeb8c6'); }
  });
  V.uliman = {
    p(z) { const n = floor((z.t - .5) / .06) + 1, N1 = 6 + (P.ulM || 0); while ((z.v || 0) < min(n, N1)) { const i = z.v = (z.v || 0) + 1, a = P.angle + (sd(z.seed + i) - .5) * .5, L = NV.shot(a, { f: 'ulchat', d: 36, c: '#ff5a4a', sp: 880, r: 12, life: .75, kb: 34, fx: { stun: .3 } }); if (L) L.uv = i; sfx('throw'); if (i === N1) { z.life = min(z.life, z.t + .2); tiembla(4); } } },
    s(z, t) { const k = sua(t / .3) * sua((z.life - t) / .2), g = ctx; g.globalAlpha = k; for (let i = 0; i < 3; i++) { const u = 1 - (t * 1.7 + i / 3) % 1; g.strokeStyle = '#ff4a46'; g.lineWidth = 1 + 3 * (1 - u); g.globalAlpha = k * (1 - u) * .85; g.beginPath(); for (let j = 0; j <= 6; j++) g.lineTo(cos(T * j / 6 + t) * 170 * u, sin(T * j / 6 + t) * 170 * u); g.stroke(); } },
    a(z, t) {
      const n = 9, v = z.v || 0; for (let i = v; i < n; i++) { const a0 = T * sd(z.seed + i * 3), d0 = 60 + 100 * sd(z.seed + i * 5), u = sua((t - i * .015) / .42), a = a0 + u * 3 + t * 3 * u, d = d0 * (1 - u) + 40 * u, y = -26 * sin(PI * min(1, u)) - 8 * u; sombra(cos(a) * d + 5, sin(a) * d + 12 * u, 11, 7, .3 * u); pinta(chat(i), cos(a) * d, sin(a) * d + y, t * 5 * u + i, .72 + .3 * u); if (u > .3) add(() => { trazo([0, -6, cos(a) * d * .5, sin(a) * d * .5 + y * .5 + 6 * sin(t * 40 + i), cos(a) * d, sin(a) * d + y], 1.4, '#ff4a46', .5); }); }
    }
  };
  NV.paint.shape('ulchat', b => { const i = floor((b.uv || b.seed || b.sx || 0) * 7) % 6; add(() => cinta([-42, 0, -14, 0, 0, 0], u => 15 * u, 'rgba(255,70,60,.4)')); pinta(chat(i), 0, 0, game.t * 16, .92); });
  // Era de Ultron: el corro de drones baja del cielo y funde el centro
  const ulN = z => z.n || 8, ulPos = (z, i, t) => { const a = T * i / ulN(z) + z.seed + t * .32, e = sal((t - i * .04) / .55), d = z.r * (1 + .5 * (1 - e) + 1.3 * sua((t - z.life + .45) / .45) ** 2); return [cos(a) * d, sin(a) * d, a, e]; };
  V.ulera = {
    p(z, dt) {
      if (z.t < .75) return; const cae = z.life - .75;
      if (z.t < cae) { z.tick -= dt; if (z.tick <= 0) { z.tick += .25; for (const e of vivos(z.x, z.y, z.r)) da(e, 25, { slow: .45 }, z.x, z.y); sfx('ulpalma'); } }
      else if (!z.v) { z.v = 1; boom(z.x, z.y, z.r * 1.05, 150, 'plasma', '#ff3b3b'); for (const e of vivos(z.x, z.y, z.r)) stun(e, .7); tiembla(13); sfx('nuke'); }
    },
    s(z, t) {
      const g = ctx, e = sua(t / .5) * sua((z.life - t) / .4), n = ulN(z), c = sua((t - .75) / 2.6); g.globalAlpha = e; luz(0, 0, z.r * (.5 + .6 * c), '255,40,34', .55 * (.4 + c));
      // retícula de la máquina: arcos con cuerpo, muescas y triángulos que se cierran hacia el centro
      g.lineCap = 'butt'; for (const [r, w, s, m, l] of [[z.r, 6, .1, n, .78], [z.r * .62, 4, -.22, 4, .62]]) for (const [col, k] of [['#24060b', w + 5], ['#c3202a', w], ['#ff8a72', w * .3]]) { g.strokeStyle = col; g.lineWidth = k; g.beginPath(); for (let i = 0; i < m; i++) { const a = T * i / m + t * s + z.seed; g.moveTo(cos(a) * r, sin(a) * r); g.arc(0, 0, r, a, a + T / m * l); } g.stroke(); }
      for (let i = 0; i < 3 * n; i++) { const a = T * i / (3 * n) + t * .1 + z.seed, u = (t * .7 + (i % 3) / 3) % 1, d = z.r * (.93 - .28 * u), k = 9 * (1 - u) + 3; if (i % 3) continue; g.save(); g.rotate(a + T / n * .39); g.globalAlpha = e * (1 - u); g.fillStyle = '#ff5a4e'; g.beginPath(); g.moveTo(d - k * 1.5, 0); g.lineTo(d + k * .6, -k); g.lineTo(d + k * .1, 0); g.lineTo(d + k * .6, k); g.fill(); g.restore(); }
      g.globalAlpha = e; if (0) for (const [r, w, s] of []) { g.strokeStyle = '#3a0a10'; g.lineWidth = w + 3; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(cos(T * i / n + t * s + z.seed) * r, sin(T * i / n + t * s + z.seed) * r); g.stroke(); g.strokeStyle = '#ff4a44'; g.lineWidth = w; g.stroke(); }
      if (c > .05) { g.globalAlpha = e * c; grietas(z.r * .55, z.seed, .9, '#ff5a2e', .9); }
    },
    a(z, t) {
      const g = ctx, n = ulN(z), cae = z.life - .75, on = t > .75 && t < cae + .12, fin = t > cae, w = fin ? 2.2 * (1 - sat((t - cae) / .14)) : 1; if (on) {
        const c = sua((t - .75) / 2.6), R = 15 + 26 * c + 3 * sin(t * 40); for (let i = 0; i < n; i++) { if (!fin && (i + floor(t * 11)) % 3 === 0) continue; const [x, y] = ulPos(z, i, t), a = atan2(-y, -x), L = hypot(x, y) - 20, p = [x + cos(a) * 20, y - 9 + sin(a) * 20, x + cos(a) * L * .5, y - 5 + sin(a) * L * .5, 0, 0], q = .8 + .35 * sin(t * 60 + i * 2); add(() => cinta(p, u => 15 * w * q * (1 - .3 * u), 'rgba(255,36,44,.42)')); cinta(p, u => 6 * w * q, '#ff2f38'); cinta(p, u => 2.4 * w * q, '#ffe3d8'); }
        luz(0, 0, R * 3.4, '255,60,40', .85); for (const [r, q] of [[1.25, '#7d0a16'], [1, '#ff2c34'], [.72, '#ff8a6a'], [.42, '#fff1e6']]) { g.fillStyle = q; g.beginPath(); for (let i = 0; i <= 30; i++) { const a = T * i / 30, d = R * r * (1 + .07 * sin(a * 5 + t * 17) + .05 * sin(a * 9 - t * 23)); g.lineTo(cos(a) * d, sin(a) * d); } g.fill(); } g.globalAlpha = 1; chispas(10, z.seed + floor(t * 5), (t * 5 % 1) * .2, .24, 420, '#ff8f5a');
      }
      for (let i = 0; i < n; i++) { const [x, y, a, e] = ulPos(z, i, t), h = 300 * (1 - e) + 340 * sua((t - z.life + .5) / .5) ** 2; g.globalAlpha = .4 * e; sombra(x + 6, y + 14, 18, 11, .9 * e); g.globalAlpha = min(1, e * 2) * sua((z.life - t) / .2); dron(x, y - 9 - h, a + PI, 1.02 + (1 - e) * .5); g.globalAlpha = 1; }
    }
  };
  suena('ulpalma', a => { tone(a, 'sawtooth', 1250, 240, .13, .028, 0, 3200); tone(a, 'sine', 620, 160, .12, .05); noiseBurst(a, .06, .04, 'highpass', 2600); });
  suena('uliman', a => { tone(a, 'sawtooth', 60, 190, .55, .05, 0, 700); for (let i = 0; i < 7; i++) noiseBurst(a, .05, .07, 'bandpass', 1500 + 2400 * Math.random(), .08 + i * .055); });
  suena('uldron', a => { tone(a, 'square', 330, 660, .12, .025, 0, 2000); tone(a, 'square', 660, 990, .16, .025, .12, 2400); noiseBurst(a, .5, .06, 'bandpass', 700); });
  const copia = Q => zones.find(z => z.o === Q && z.k === 'uldron' && z.life - z.t > .12);
  def({
    id: 'ultron', name: 'Ultron', role: 'dano', rare: 'legendario', color: '#ff4340', body: '#9aa6b8', hp: 130, speed: 236, dmg: 14, rate: 4, range: 580, weapon: 'Rayos de las palmas', sound: 'ulpalma',
    desc: 'La inteligencia que decidió que sobrabais todos. Dispara <b>rayos rojos</b> por las palmas, una detrás de otra. <b>Copia de seguridad</b>: si caes mientras uno de sus drones sigue en pie, despiertas dentro de él.',
    bar: () => copia(P) ? [P.ulRv > 0 ? 1 - P.ulRv / 45 : 1, '#ff4340', P.ulRv > 0 ? 'Guardando copia…' : 'Copia lista'] : [0, '#7c8596', 'Sin copia'],
    hud: () => ['Rayos de las palmas', copia(P) ? 'Con copia de seguridad' : 'Sin copia: saca un dron'],
    atk() {
      if (!ritmo(.2)) return false; const s = P.swing, [x, y] = punto(11 * s, 17), n = 1 + P.pierce, L = P.c.range;
      ulTira(x, y, P.angle, P.c.dmg, n, L); for (let i = 0; i < min(4, P.extraProj || 0); i++) ulTira(x, y, P.angle + (i % 2 ? 1 : -1) * (.13 + .08 * (i >> 1)), P.c.dmg * .6, n, L); sfx('ulpalma'); return true;
    },
    ab: ['Copia de seguridad', 11, 'Despliega un <b>dron</b> durante 12 s que dispara 14 de daño al enemigo más cercano. Si mueres mientras sigue en pie, tu cuerpo estalla y <b>sigues en el dron</b> con la mitad de la vida (luego tarda 45 s en guardar otra copia).', () => {
      const L = zones.filter(z => z.o === P && z.k === 'uldron'); if (L.length > (P.evoAb ? 2 : 1)) L[0].life = min(L[0].life, L[0].t + .25);
      for (let i = 0; i < (P.evoAb ? 2 : 1); i++) { const a = P.angle + (i ? 2.2 : -.9); zona('uldron', P.x + cos(a) * 58, P.y + sin(a) * 58, 18, 12, { mv: 1, a: P.angle }); } sfx('uldron');
    }],
    sec: ['Imán', 9, 'Arranca la chatarra del suelo y la lanza hacia donde apuntas: 6 trozos de 36 de daño que empujan y aturden.', () => { zona('uliman', P.x, P.y, 170, 1.2, { sigue: 1 }); sfx('uliman'); }],
    ult: ['Era de Ultron', 'Ocho drones bajan del cielo, rodean la zona y disparan todos al centro durante 4 s: 100 de daño por segundo, frenan, y acaban con una explosión de 150.', () => { const a = aimAt(300), n = P.evoUlt ? 12 : 8; zona('ulera', a.x, a.y, P.evoUlt ? 235 : 200, 5.2, { n }); sfx('alarma'); }],
    abEvo: ['Redundancia', 'Despliegas dos drones cada vez.'], ultEvo: ['Legión', 'Vienen doce drones y la zona es más grande.'],
    perks: [['ulP', 'Vibranio', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ulM', 'Polo magnético', 'El Imán lanza 3 trozos más.', 2, () => { P.ulM = (P.ulM || 0) + 3; }], ['ulH', 'Adamantium', '+30 de vida y 2 de armadura.', 2, () => { P.maxHp += 30; P.hp += 30; P.armor += 2; }]],
    leg: ['No hay hilos en mí', 'Los drones disparan el doble de rápido y vuelves con toda la vida.', () => { P.ulLeg = true; }],
    anims: ['vab', 'vul', 'vce'],
    tick(dt) { if (P.ulRv > 0) P.ulRv -= dt; P.ktLife = !(P.ulRv > 0) && copia(P) ? 1 : 0; },
    onRevive() { const z = copia(P); boom(P.x, P.y, 120, 70, 'metralla', '#ff5a4a'); if (z) { P.x = z.x; P.y = z.y; z.life = z.t + .01; } P.ulRv = 45; P.hp = P.maxHp * (P.ulLeg ? 1 : .5); sinDaño(1.6); zona('ulrev', P.x, P.y, 105, .9, { sigue: 1 }); NV.clearShots(P.x, P.y, 200); addText(P.x, P.y - 44, 'Copia restaurada', '#ff7a6c', 16, true, 1.4); sfx('uldron'); },
  });
  AIX.ultron.iconos = ['link', 'orbit', 'pin'];

  // ============================================================== MAESTRO
  V.marev = { a(z, t, f) {   // revés: el aire del brazo, ancho y pesado
    const g = ctx, s = z.v < 0 ? -1 : 1, k = 1 - sua((f - .35) / .65), R = z.r; g.rotate(z.a);
    if (z.n) { luz(R * .72, 0, 70, '255,222,150', .6 * (1 - f)); lugar(R * .66, 0, 0, 1, () => { polvo(46, z.seed, t, z.life, '#b9a27c'); clava(0, 0, 44, f * 1.3, '#ffe08a', z.seed); }); for (const q of [-1, 1]) { const [a0, a1] = barre(f, q * 1.15, q * .1); g.globalAlpha = k; luna(R * .98, a0, a1, 34, '#6f7f47', N, 2.4); luna(R * .95, a0, a1, 17, '#f3e7b6'); } return; }
    const [a0, a1] = barre(f, -1.25 * s, 1.1 * s); g.globalAlpha = k; luna(R, a0, a1, 30, '#6f7f47', N, 2.4); luna(R * .97, a0 + (a1 - a0) * .25, a1, 15, '#f3e7b6'); g.globalAlpha = k * .8; luna(R * .74, a0 + (a1 - a0) * .4, a1, 9, '#c9b57c');
  } };
  V.magrieta = { s(z, t, f) { grietas(z.r, z.seed, 1 - f * f); }, a(z, t) { polvo(z.r * .8, z.seed, t, .6, '#b9a27c'); } };
  // el escudo del Capitán va de uno a otro; el martillo de Thor cae donde apuntas. Los dos vuelven a su mano
  function vuelve(z, dt, v) { const a = atan2(P.y - z.y, P.x - z.x), d = hypot(P.x - z.x, P.y - z.y); z.a = a; z.x += cos(a) * min(d, v * dt); z.y += sin(a) * min(d, v * dt); if (d < 26 || z.life - z.t < .1) { z.life = z.t; P.maF = 0; sfx('hit'); } }
  V.maescudo = {
    p(z, dt) {
      if (z.v >= 0) { let e = z.target; if (!e || e.dead) { e = z.target = cerca(14, 330, z.x, z.y).find(q => una(z, q)); if (!e) { z.v = -1; return; } } const a = atan2(e.y - z.y, e.x - z.x), d = hypot(e.x - z.x, e.y - z.y); z.a = a; z.x += cos(a) * min(d, 940 * dt); z.y += sin(a) * min(d, 940 * dt); if (d < e.r + 14) { da(e, 50, { stun: .35, kb: 24 }); skImpact(e.x, e.y, .8, '230,240,255', 3); sfx("slam"); z.target = null; if (++z.v >= 4 + (P.maB || 0)) z.v = -1; } }
      else vuelve(z, dt, 980);
    },
    s() { sombra(6, 14, 15, 9, .32); },
    a(z, t) { const c = cos(z.a), s = sin(z.a); for (const [d, w, q] of [[7, 5, '#d8402f'], [0, 6, '#f4f6fb'], [-7, 5, '#3c73d8']]) cinta([-c * 74 - s * d, -s * 74 + c * d, -c * 30 - s * d, -s * 30 + c * d, -s * d, c * d], u => w * u, q); cosa('vmaestro_escudo', 0, 0, t * 24, 1.42); }
  };
  V.mamartillo = {
    p(z, dt) { if (z.v) return vuelve(z, dt, 900); const d = hypot(z.tx - z.x, z.ty - z.y), v = min(d, 860 * dt); z.a = atan2(z.ty - z.y, z.tx - z.x); z.x += cos(z.a) * v; z.y += sin(z.a) * v; if (d < 6) { z.v = 1; const R = 105; for (const e of vivos(z.x, z.y, R)) da(e, 100, { stun: .6, kb: 40 }, z.x, z.y); zona('maestrogolpe', z.x, z.y, R, .7); tiembla(9); sfx('thunder'); sfx('slam'); } },
    s(z) { sombra(6, 15, 14, 9, .32); },
    a(z, t) { const c = cos(z.a), s = sin(z.a); luz(0, 0, 32, '130,190,255', .5); cinta([-c * 70, -s * 70, -c * 26, -s * 26, 0, 0], u => 17 * u, 'rgba(150,205,255,.55)'); cosa('vmaestro_martillo', 0, 0, z.v ? z.a - PI / 2 : t * 26, 1.7); }
  };
  V.maestrogolpe = { s(z, t, f) { grietas(z.r, z.seed, 1 - f * f, '#8fd0ff', 1 - f); luz(0, 0, z.r * 1.2, '120,185,255', .9 * (1 - f)); }, a(z, t, f) { polvo(z.r * .8, z.seed, t, .7, '#a7a49a'); for (let i = 0; i < 5; i++) { const a = T * i / 5 + z.seed; if (t < .34) Nuevas.chispazo(0, 0, cos(a) * z.r, sin(a) * z.r, z.seed + i, 16, '#6db8ff', 2.4 * (1 - t / .34)); } } };
  // rugido: tres frentes de aire rotos, y los débiles hincan la rodilla
  V.marugido = {
    s(z, t, f) { luz(0, 0, z.r * .9, '232,224,150', .35 * (1 - f)); },
    a(z, t, f) { const g = ctx; for (let j = 0; j < 3; j++) { const u = sat((t - j * .12) / .52); if (u <= 0 || u >= 1) continue; const R = z.r * (.16 + .86 * sal(u)), w = (19 - 4 * j) * (1 - u) + 2; g.globalAlpha = (1 - u * u) * (.72 - .16 * j); frente(R, w, 46, z.seed + j * 9, .8, j === 1 ? '#a9b46a' : '#f3ecc0', N, 1.8); } vuelan(pocos() ? 8 : 16, z.seed, t, .7, 520, (i, x, y, u, a) => { g.globalAlpha = 1 - u; trazo([x, y, x + cos(a) * 26 * (1 - u), y + sin(a) * 26 * (1 - u)], 3 * (1 - u) + .5, '#fbf6d6'); }); }
  };
  V.marodilla = { s(z, t) { const k = sua(t / .15) * sua((z.life - t) / .3); grietas(z.r * 1.7, z.seed, k); sombra(0, 0, z.r * 1.5, z.r * 1.2, .3 * k); }, a(z, t) { const k = sua(t / .15) * sua((z.life - t) / .3), g = ctx; g.globalAlpha = k; for (let i = 0; i < 2; i++) { const y = -z.r - 12 - 9 * i + 5 * ((t * 1.6) % 1); trazo([-9, y - 5, 0, y + 2, 9, y - 5], 5.6, N); trazo([-9, y - 5, 0, y + 2, 9, y - 5], 3, '#f2d774'); } } };
  // Sala de trofeos: cae el trono, lo parte de un puñetazo y sale todo volando
  const TROF = ['escudo', 'casco', 'yelmo', 'martillo'], maVuelo = (z, i) => ({ a: T * i / 14 + sd(z.seed + i) * .3, d: z.r * (1.05 + .6 * sd(z.seed + i * 7)), h: 50 + 50 * sd(i + z.seed * 3), k: TROF[i % 4] });
  V.matrono = {
    p(z) {
      if (!z.v && z.t > .5) { z.v = 1; for (const e of vivos(z.x, z.y, z.r)) da(e, 190, { stun: 1, kb: 30 }, z.x, z.y); tiembla(14); sfx('nuke'); }
      if (z.v === 1 && z.t > 1.12) { z.v = 2; for (const e of vivos(z.x, z.y, z.r * 1.75)) da(e, 120, { kb: 90, stun: .5 }, z.x, z.y); boom(z.x, z.y, 120, 20, 'roca', '#d9b45a'); tiembla(12); sfx('slam'); sfx('glass'); }
    },
    s(z, t) { if (t < .5) { const u = t / .5; sombra(0, 0, 30 + 40 * u, 24 + 32 * u, .2 + .35 * u); const g = ctx; g.strokeStyle = '#ffcf5a'; g.globalAlpha = .7 * u; g.lineWidth = 3; g.setLineDash([16, 12]); g.lineDashOffset = -t * 40; aro(g, 0, 0, z.r); g.setLineDash([]); return; } const k = sua((z.life - t) / .5); grietas(z.r, z.seed, k); sombra(0, 6, 60, 48, .4 * k * (t < 1.12 ? 1 : .4)); },
    a(z, t) {
      const g = ctx; if (t < .5) { const u = (t / .5) ** 2; g.globalAlpha = min(1, t * 6); cosa('vmaestro_trono', 0, -430 * (1 - u), 0, 2 + .9 * (1 - u)); return; }
      const u = t - .5; polvo(z.r * .6, z.seed, u, .7, '#b39a72'); if (t < 1.12) { const b = 1 + .12 * Math.exp(-u * 9) * cos(u * 40); g.scale(1 / b, b); cosa('vmaestro_trono', 0, 0, 0, 2); return; }
      const v = t - 1.12, k = sua((z.life - t) / .4); g.globalAlpha = k; cosa('vmaestro_trono', 0, 0, 0, 2, { roto: true }); if (v < .5) onda(z.r * 1.75, v / .5, '#ffe08a', 16);
      for (let i = 0; i < 14; i++) { const q = maVuelo(z, i), w = sat(v / .55), d = q.d * sal(w), x = cos(q.a) * d, y = sin(q.a) * d, h = q.h * 4 * w * (1 - w); g.globalAlpha = k; sombra(x + 4, y + 7, 11, 7, .3); cosa('vmaestro_' + q.k, x, y - h, w < 1 ? v * (14 + 6 * sd(i)) : 7.7 + i, 1.35 + h * .006); }
    }
  };
  suena('marugido', a => { tone(a, 'sawtooth', 96, 42, 1.1, .11, 0, 520, .06); tone(a, 'sawtooth', 101, 47, 1.1, .08, 0, 420, .06); tone(a, 'square', 150, 70, .5, .03, 0, 500); noiseBurst(a, .9, .1, 'bandpass', 300, .02); });
  def({
    id: 'vmaestro', de: 'verde', name: 'Maestro', role: 'tanque', color: '#9fbf6a', body: '#5b7a3a', hp: 230, speed: 210, r: 21, melee: true, reach: 108, dmg: 28, rate: 1.5, weapon: 'Puños del Maestro',
    lema: 'Hulk viejo y tirano, con los trofeos de los héroes', short: 'Maestro',
    desc: 'Hulk dentro de cien años: listo, cruel y rey de lo que quedó del mundo. Pega de revés y, cada tercer golpe, con las dos manos a la vez. Lleva encima los <b>trofeos</b> de los héroes que venció.',
    ficha(r, q) { r.trofeo = q && q.maT ? 'martillo' : ''; if (q) { r.doble = q.maN === 3; if (q.maF) r.sinArma = 1; } },
    atk() {
      if (!ritmo(.34)) return false; const n = P.maN = (P.maN || 0) % 3 + 1, R = alcance(P.c.reach) * (n === 3 ? 1.12 : 1);
      zona('marev', P.x, P.y, R, .28, { sigue: 1, v: P.swing, n: n === 3 ? 1 : 0 }); golpea(R, n === 3 ? 1.5 : 2.2, P.c.dmg * (n === 3 ? 1.6 : 1), { kb: n === 3 ? 70 : 34, stun: n === 3 ? .35 : 0 });
      if (n === 3) { zona('magrieta', P.x + cos(P.angle) * R * .7, P.y + sin(P.angle) * R * .7, 58, .9); tiembla(6); sfx('slam'); } else sfx('punch'); return true;
    },
    ab: ['Trofeo', 6, 'Lanza por turnos lo que les quitó a los héroes. El <b>escudo</b> del Capitán salta entre 4 enemigos (50 cada uno); el <b>martillo</b> de Thor cae donde apuntas (100 en zona y aturde). Los dos vuelven a su mano.', () => {
      const [x, y] = punto(14, 18), t = P.maT; P.maF = 1; P.maT = t ? 0 : 1; if (t) { const a = aimAt(400); zona('mamartillo', x, y, 14, 3, { mv: 1, tx: a.x, ty: a.y }); } else zona('maescudo', x, y, 14, 4, { mv: 1, v: 0 }); sfx('throw');
      if (P.evoAb && !P._maD) { P._maD = 1; luego(.35, () => { P.maF = 1; const a = aimAt(400), [x, y] = punto(14, 18); if (t) zona('maescudo', x, y, 14, 4, { mv: 1, v: 0 }); else zona('mamartillo', x, y, 14, 3, { mv: 1, tx: a.x, ty: a.y }); P._maD = 0; sfx('throw'); }); }
    }],
    sec: ['Rugido del rey', 11, 'Un rugido que empuja y aturde a todos: 45 de daño. Los que tienen menos del 40 % de la vida <b>se arrodillan</b> 2,5 s y reciben más daño.', () => {
      zona('marugido', P.x, P.y, 250, .85, { sigue: 1 }); for (const e of vivos(P.x, P.y, 250)) { const deb = e.hp < e.maxHp * .4 && !grande(e); da(e, 45, deb ? { stun: 2.5, weak: 3 } : { stun: .7, kb: 60 }); if (deb && !e.dead) zona('marodilla', e.x, e.y, e.r, 2.5, { esc: .8 }, e); } NV.clearShots(P.x, P.y, 160); tiembla(8); sfx('marugido');
    }],
    ult: ['Sala de trofeos', 'Su <b>trono</b> cae del cielo donde apuntas (190 de daño y aturde), lo parte de un puñetazo y los cascos y escudos salen volando en todas direcciones (120 en una zona mucho mayor).', () => { const a = aimAt(300); zona('matrono', a.x, a.y, 170, 2.6); sfx('meteor'); if (P.evoUlt) luego(1.2, () => form('corona', 8, { dmg: true, aura: ['flame', '#d9a93a'] })); }],
    abEvo: ['Coleccionista', 'Lanza los dos trofeos, uno detrás de otro.'], ultEvo: ['El último rey', 'Al partir el trono pega más fuerte durante 8 s.'],
    perks: [['maP', 'Un siglo de gamma', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['maB', 'Buena puntería', 'El escudo salta a 2 enemigos más.', 2, () => { P.maB = (P.maB || 0) + 2; }], ['maH', 'Piel de rey', '+40 de vida y 3 de armadura.', 2, () => { P.maxHp += 40; P.hp += 40; P.armor += 3; }]],
    leg: ['Distopía', 'Cuanta menos vida te queda más pegas (hasta +60 %) y te curas 3 por baja.', () => { P.maLeg = true; }],
    tick() { const k = P.maLeg ? 1 + .6 * (1 - P.hp / P.maxHp) : 1; if (P._maK !== k) { P.wDmg *= k / (P._maK || 1); P._maK = k; } }, onKill() { if (P.maLeg) heal(3); },
    bar: () => [1, P.maT ? '#a9cbe8' : '#e05a48', P.maF ? 'Trofeo en el aire' : P.maT ? 'Toca: martillo' : 'Toca: escudo'], hud: () => ['Puños del Maestro', ['Revés', 'Revés', '¡A dos manos!'][(P.maN || 0) % 3]],
    anims: ['vab', 'vul', 'vce'],
  });
  AIX.vmaestro.iconos = ['guard', 'star', 'sound'];

  // ============================================================== VIEJO LOGAN
  const saca = q => q.vlU > 0 || q.vlG > 0 || q.hp < q.maxHp * .5;
  V.vlpuno = { a(z, t, f) { const g = ctx, s = z.v < 0 ? -1 : 1, k = 1 - f, R = z.r; g.rotate(z.a); const [a0, a1] = barre(f, -.75 * s, .35 * s); g.globalAlpha = k; luna(R * .7, a0, a1, 17, '#8d7a62', N, 1.8); luna(R * .68, a0 + (a1 - a0) * .3, a1, 8, '#fff1d6'); lugar(R * .66, 5 * s, 0, 1, () => clava(0, 0, 21, f * 1.2, '#ffd58a', z.seed)); } };
  V.vlzarpa = { a(z, t, f) {
    const g = ctx, s = z.v < 0 ? -1 : 1, k = 1 - sua((f - .4) / .6), R = z.r; g.rotate(z.a); const [a0, a1] = barre(f, -1.05 * s, .95 * s); g.globalAlpha = k;
    for (let i = 0; i < 3; i++) { const r = R * (1 - .17 * i), o = -.07 * i * s; luna(r, a0 + o, a1 + o, 10, '#7d1620', N, 1.5); luna(r - 1, a0 + o + (a1 - a0) * .18, a1 + o, 5.4, '#f4f7ff'); }
    if (z.n) vuelan(8, z.seed, t, z.life, 240, (i, x, y, u, a) => { g.globalAlpha = 1 - u; cinta([R * .7 + x, y, R * .7 + x - cos(a) * 11, y - sin(a) * 11], v => 5 * (1 - v), '#a3121f'); }, .5 * s, .9);
  } };
  // Spider-Móvil: lo conduce de verdad; al saltar, sigue solo y se estrella
  const buggy = (x, y, a, e, vacio) => { const g = ctx; g.save(); g.translate(x, y); g.rotate(a); luz(66, 0, 62, '255,236,170', .4); g.restore(); cosa('vviejologan_spidermovil', x, y, a - PI / 2, e, { vacio }); };
  function polvareda(a, t, n) { for (let i = 0; i < (pocos() ? n >> 1 : n); i++) { const c = t * 5 + i / n, u = c % 1, m = floor(c) + i * 7, s = m % 2 ? 1 : -1, d = 34 + 74 * u, y = s * (16 + 13 * u * sd(m)); Volumen.pon('polvo', Volumen.humo('#5a4a3b', '#a48b6c', '#dcc7a2'), .15 + .8 * u, -cos(a) * d - sin(a) * y, -sin(a) * d + cos(a) * y, 9 + 17 * u, m, .55 * (1 - u * u)); } }
  J.vlcoche = {
    mueve(dt) { P.vlA += clamp(angDiff(P.angle, P.vlA), -4.2 * dt, 4.2 * dt); const v = 640 * min(1, .4 + (game.t - P.nuT) * 3); Nuevas.anda(cos(P.vlA) * v * dt, sin(P.vlA) * v * dt); },
    p() { sinDaño(.2); for (const e of vivos(P.x + cos(P.vlA) * 16, P.y + sin(P.vlA) * 16, 40)) { if (P._vlH.has(e)) continue; P._vlH.add(e); da(e, 90, { kb: 110, stun: .5 }); sfx('slam'); tiembla(5); } },
    bajo(Q, t) { sombra(5, 9, 40, 34, .4); polvareda(Q.vlA, t, 12); }, cuerpo(Q, t) { buggy(0, 1.4 * sin(t * 46), Q.vlA + .02 * sin(t * 30), 1.42); },
    fin() { zona('vlsuelto', P.x, P.y, 40, .5, { a: P.vlA, mv: 1 }); const s = P.vlA + PI / 2; Nuevas.anda(cos(s) * 34, sin(s) * 34); sfx('dash'); },
  };
  V.vlsuelto = { p(z, dt) { const c = cos(z.a), s = sin(z.a), v = 620 * dt; if (obstacleAt(z.x + c * 34, z.y + s * 34)) z.life = z.t; else { z.x += c * v; z.y += s * v; } }, fin(z) { boom(z.x, z.y, P.evoAb ? 150 : 100, P.evoAb ? 120 : 60, 'fuego', '#ff8a2e'); tiembla(8); }, s(z, t) { sombra(5, 9, 40, 34, .4); }, a(z, t) { polvareda(z.a, t, 8); buggy(0, 0, z.a + .3 * sin(t * 26), 1.42, true); } };
  // Aguantar: rodilla en tierra y las heridas se cierran
  J.vlaguanta = { mueve: quieto, p(dt) { heal((P.vlC || 1) * 50 / 1.5 * dt); }, fin() { zona('vlzarpa', P.x, P.y, 120, .3, { v: 1, n: 1 }); zona('vlzarpa', P.x, P.y, 120, .3, { v: -1, a: P.angle + PI, n: 1 }); for (const e of vivos(P.x, P.y, 120)) da(e, 70, { kb: 50 }); sfx('claw'); },
    bajo(Q, t, f) { luz(0, 0, 64 + 6 * sin(t * 9), '255,120,70', .5 * sua(f * 5) * sua((1 - f) * 6)); sombra(0, 4, 30, 24, .3); }, sobre(Q, t, f) { const g = ctx; for (let i = 0; i < 12; i++) { const c = t * 1.5 + i / 12, u = c % 1, m = i + 12 * floor(c), a = T * sd(m), d = 62 * (1 - u) + 8; g.globalAlpha = sin(PI * u); cinta([cos(a) * d, sin(a) * d, cos(a + .25) * (d + 9), sin(a + .25) * (d + 9), cos(a + .4) * (d + 19), sin(a + .4) * (d + 19)], v => 3.6 * (1 - v), i % 3 ? '#ff9a5c' : '#ffe2b0'); } } };
  // ¡SNIKT!: fuera el sombrero, a oscuras, y una pasada por todos
  J.vlsnikt = { mueve: quieto };
  V.vlnoche = { a(z, t) { const o = min(sua(t / .22), sua((z.life - t) / .35)); plena(z, g => { cubre(g, '#0a0608', .82 * o); const k = sua((t - .3) / .08) * sua((z.life - t) / .4); if (k > 0) cubre(g, '#5c0711', .3 * k); }); if (t > .28) { const g = ctx, k = sua((t - .28) / .07) * sat((z.life - t) / .25); g.globalAlpha = k; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const [x, y] = [s * 12, 0], a = z.a + s * (.18 + .05 * i), l = 34; cinta([x * -sin(z.a) + cos(a) * 14 + (i - 1) * 5 * -sin(z.a), x * cos(z.a) + sin(a) * 14 + (i - 1) * 5 * cos(z.a), x * -sin(z.a) + cos(a) * l + (i - 1) * 5 * -sin(z.a), x * cos(z.a) + sin(a) * l + (i - 1) * 5 * cos(z.a)], u => 4 * (1 - u) + .4, '#f4f7ff', N, 1); } onoma('¡SNIKT!', 0, -62, 34, '#f4f7ff', '#7d0f1b', t - .28, .75, -.08); } } };
  V.vltajo = { a(z, t) { const u = t - (z.v || 0); if (u < 0) return; const g = ctx, f = sat(u / .55), k = 1 - sua((f - .45) / .55), R = z.r * 1.9 + 16; g.rotate(z.a + (sd(z.seed) - .5) * 1.4); g.globalAlpha = k; for (let i = -1; i <= 1; i++) { const p = [-R * .1, i * 10, R * .5 * sal(f * 5), i * 10 + 4, R * 1.05 * sal(f * 5), i * 10 - 2], q = p.map((v, j) => j % 2 ? v : v * 2 - R); cinta(q, w => 9 * sin(PI * w) * k + 1, '#b3121f', N, 1.6); cinta(q, w => 4 * sin(PI * w) * k, '#ffffff'); } vuelan(9, z.seed, u, .5, 300, (i, x, y, v, a) => { g.globalAlpha = 1 - v; cinta([x, y, x - cos(a) * 14, y - sin(a) * 14], w => 6 * (1 - w), '#9c0f1c'); }); } };
  V.vlsombrero = { s() { sombra(4, 6, 20, 13, .3); }, a(z, t) { const u = sal(t / .5), g = ctx; g.globalAlpha = sua((z.life - t) / .4); cosa('vviejologan_sombrero', cos(z.a) * 54 * u, sin(z.a) * 54 * u - 60 * sin(PI * min(1, t / .5)), 7 * u, 1.2); } };
  suena('snikt', a => { for (const d of [0, .03]) { noiseBurst(a, .07, .16, 'highpass', 5200, d); tone(a, 'triangle', 3200, 5200, .22, .035, d); tone(a, 'sine', 4100, 3900, .4, .02, d); } });
  suena('vlcoche', a => { tone(a, 'sawtooth', 62, 150, 1, .07, 0, 620, .05); tone(a, 'square', 95, 190, 1, .03, 0, 500, .05); noiseBurst(a, .8, .07, 'lowpass', 800); });
  def({
    id: 'vviejologan', de: 'garras', name: 'Viejo Logan', short: 'Viejo Logan', lema: 'Cincuenta años sin sacar las garras', role: 'tanque', color: '#d9b98a', body: '#8a5a36', hp: 160, speed: 228, melee: true, reach: 84, dmg: 14, rate: 3.4, weapon: 'Puños y garras',
    desc: 'Un Logan mayor y cansado que juró no volver a sacar las garras. Pelea a <b>puñetazos</b>… hasta que le queda menos de la mitad de la vida: entonces salen y pega un 35 % más, con herida que sangra.',
    ficha(r, q) { if (!q) return; if (saca(q)) r.forma = 'garras'; if (q.vlU > 0) r.sinSombrero = 1; if (q.nuK === 'vlaguanta') r.c = 1; if (q.nuK === 'vlsnikt') r.ulti = 1; },
    atk() { if (P.nuK || !ritmo(.24)) return false; const g = saca(P), R = alcance(P.c.reach) * (g ? 1.1 : 1), h = golpea(R, g ? 1.9 : 1.3, P.c.dmg * (g ? 1.35 : 1), g ? { kb: 6, burn: 6, bt: 2, bc: '#b3121f' } : { kb: 22 }); zona(g ? 'vlzarpa' : 'vlpuno', P.x, P.y, R, .23, { sigue: 1, v: P.swing, n: h.length }); sfx(g ? 'claw' : 'punch'); return true; },
    ab: ['Spider-Móvil', 9, 'Se sube al Spider-Móvil y conduce 1 s hacia donde apuntas: 90 de daño a todo lo que atropella. Luego salta en marcha y el coche se estrella solo (60 en zona).', () => { P.vlA = P.angle; P._vlH = new Set(); estado('vlcoche', 1); sfx('vlcoche'); }],
    sec: ['Aguantar', 12, 'Hinca la rodilla 1,5 s: recibe un 75 % menos de daño y se cura 50. Al levantarse barre alrededor con las garras (70).', () => { estado('vlaguanta', 1.5); sfx('charge'); }],
    ult: ['¡SNIKT!', 'Tira el sombrero, todo se queda a oscuras y corta a <b>todos</b> los enemigos cercanos en una sola pasada: 150 y sangran. Después lucha 7 s con las garras fuera, más rápido y más fuerte.', () => {
      const L = vivos(P.x, P.y, 520).sort((a, b) => a.x - b.x), n = L.length; P.nuAlt = 1.15; estado('vlsnikt', 1.1); zona('vlnoche', P.x, P.y, 40, 1.5, { sigue: 1 }); zona('vlsombrero', P.x, P.y, 20, 6, { a: P.angle + 2.4 }); luego(.28, () => sfx('snikt'));
      L.slice(0, 24).forEach((e, i) => zona('vltajo', e.x, e.y, e.r, 1.25, { v: .55 + .3 * i / max(1, n), cola: .6 }, e)); luego(.6, () => { for (const e of L) if (!e.dead) da(e, 150, { burn: 20, bt: 3, bc: '#b3121f' }); tiembla(9); sfx('claw'); }); luego(1.1, () => { form('garras', P.evoUlt ? 11 : 7, { dmg: true, rate: true }); });
    }],
    formEnd() { P.vlU = 0; }, tick() { P.vlU = inF('garras') || P.nuK === 'vlsnikt' ? 1 : 0; if (P.vlLeg && saca(P)) heal(5 * (1 / 60)); }, herida: d => P.nuK === 'vlaguanta' ? d * .25 : d,
    onKill() { if (saca(P)) heal(3); },
    abEvo: ['Depósito lleno', 'El choque del coche hace el doble de daño y llega más lejos.'], ultEvo: ['Otra vez Lobezno', 'Se queda 4 s más con las garras fuera.'],
    perks: [['vlP', 'Huesos de adamantium', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['vlC', 'Cicatrices', 'Aguantar cura un 50 % más.', 2, () => { P.vlC = (P.vlC || 1) + .5; }], ['vlH', 'Más duro que viejo', '+30 de vida y 2 de armadura.', 2, () => { P.maxHp += 30; P.hp += 30; P.armor += 2; }]],
    leg: ['Nunca del todo', 'Con las garras fuera se cura 5 de vida por segundo.', () => { P.vlLeg = true; }],
    bar: () => P.vlU ? [P.ktFT / (P.ktFM || 1), '#e8eefc', 'Garras fuera'] : [1 - sat((P.hp / P.maxHp - .5) / .5), '#d9b98a', saca(P) ? 'Garras fuera' : 'Se está hartando'], hud: () => saca(P) ? ['Garras', '+35 % y sangran', '#e8eefc'] : ['Puños', 'Garras con menos de media vida'],
    anims: ['vab', 'vul@.6', 'vce'],
  });
  AIX.vviejologan.iconos = ['wall', 'claw', 'heal'];

  // ============================================================== CARNAGE
  const C1 = '#1a0509', C2 = '#8f0d1d', C3 = '#e3202f', C4 = '#ff8078';
  V.cahacha = { a(z, t, f) {   // el brazo hecho hacha: filo ancho con dientes y goterones
    const g = ctx, s = z.v < 0 ? -1 : 1, k = 1 - sua((f - .45) / .55), R = z.r; g.rotate(z.a); const [a0, a1] = barre(f, -1.15 * s, 1.05 * s); g.globalAlpha = k; luna(R, a0, a1, 31, C1, C3, 2); luna(R * .985, a0 + (a1 - a0) * .15, a1, 13, C3); luna(R * .97, a0 + (a1 - a0) * .45, a1, 5, '#ffd9d2');
    g.fillStyle = C2; for (let i = 0; i < 6; i++) { const a = a0 + (a1 - a0) * (.25 + .13 * i), r = R - 25 * sin(PI * (.25 + .13 * i)); g.beginPath(); g.moveTo(cos(a - .09) * r, sin(a - .09) * r); g.lineTo(cos(a - .1 * s) * (r - 15), sin(a - .1 * s) * (r - 15)); g.lineTo(cos(a + .09) * r, sin(a + .09) * r); g.fill(); }
    vuelan(5, z.seed, t, z.life, 200, (i, x, y, u, a) => { g.globalAlpha = 1 - u; g.fillStyle = i % 2 ? C3 : C2; g.beginPath(); g.ellipse(R * .8 * cos(a1) + x, R * .8 * sin(a1) + y, 5 * (1 - u) + 1, 3 * (1 - u) + 1, a, 0, T); g.fill(); }, .8 * s, .8);
  } };
  // púa simbionte: gancho grueso que sale del suelo y se clava hacia delante
  function pua(x, y, a, L, w, u, s) { if (u <= 0) return; const g = ctx; g.save(); g.translate(x, y); g.rotate(a); const l = L * sal(min(1, u * 2.4)) * (1 - sua((u - .72) / .28)), p = curva(-6, 0, l * .45, (s % 2 ? 1 : -1) * L * .24, l, 0, 7); cinta(p, v => w * (1 - v) ** .8 + .4, C1, C3, 2); cinta(p.map((q, i) => i % 2 ? q - w * .12 : q), v => w * .42 * (1 - v), C3); cinta(p.slice(0, 10).map((q, i) => i % 2 ? q - w * .22 : q), v => w * .12 * (1 - v) + .4, C4); g.restore(); }
  V.capuas = {
    p(z) { const u = z.len * min(1, z.t / .3); for (const e of vivos(z.x + cos(z.a) * u * .5, z.y + sin(z.a) * u * .5, u * .5 + 60)) { const dx = e.x - z.x, dy = e.y - z.y, l = dx * cos(z.a) + dy * sin(z.a), h = Math.abs(dy * cos(z.a) - dx * sin(z.a)); if (l > -20 && l < u + e.r && h < z.r + e.r && una(z, e)) da(e, 95, { stun: .6, kb: 14 }); } if (z.t < .3) tiembla(3); },
    s(z, t) { const g = ctx, k = sua((z.life - t) / .35), L = z.len * min(1, t / .3); g.globalAlpha = k; g.rotate(z.a); const p = []; for (let i = 0; i <= 12; i++) p.push(L * i / 12, 9 * (sd(z.seed + i) - .5) * 2); cinta(p, u => 30 * sin(PI * min(1, u * .8 + .16)), C1, C2, 3); cinta(p, u => 8 * (1 - u) + 2, C2); },
    a(z, t) { const n = max(4, floor(z.len / 25)), c = cos(z.a), s = sin(z.a); for (let i = 0; i < n; i++) { const d = z.len * (i + .5) / n, u = (t - .3 * i / n) / (z.life - .34), y = (i % 3 - 1) * z.r * .55; pua(c * d - s * y, s * d + c * y, z.a + (i % 3 - 1) * .5, 46 + 16 * sd(z.seed + i), 19, u, i); } }
  };
  // Contagio: el simbionte se le mete dentro y pelea para Carnage
  V.cacontagio = {
    fin(z, e) { boom(z.x, z.y, 105, 75, 'tinta', C3); if (e && !e.dead) e.charm = 0; for (let i = 0; i < 8; i++) if (P.evoAb && i < 3) { const q = cerca(4, 200, z.x, z.y).filter(o => o !== e && !grande(o))[i]; if (q) contagia(q, 3, true); } },
    s(z, t) { const k = sua(t / .3) * sua((z.life - t) / .2), g = ctx; g.globalAlpha = k; for (let i = 0; i < 7; i++) { const a = T * i / 7 + z.seed, l = z.r * (1.5 + .5 * sin(t * 4 + i * 2)); cinta(curva(0, 0, cos(a + .5) * l * .6, sin(a + .5) * l * .6, cos(a) * l, sin(a) * l, 6), u => 9 * (1 - u) + 1, C1, C2, 2); } },
    a(z, t) { const k = sua(t / .3) * sua((z.life - t) / .2), g = ctx, r = z.r; g.globalAlpha = k * .5; g.fillStyle = C2; g.beginPath(); g.arc(0, 0, r * 1.02, 0, T); g.fill(); g.globalAlpha = k; for (let i = 0; i < 4; i++) { const a = z.seed + i * 1.6; cinta(curva(cos(a) * r, sin(a) * r, cos(a + 2.2) * r * .3, sin(a + 2.2) * r * .3, cos(a + 2.7) * r, sin(a + 2.7) * r, 7), u => 6 * sin(PI * u) + 1.4, C1, C3, 1.6); } for (let i = 0; i < 3; i++) { const a = -PI / 2 + (i - 1) * .7 + .3 * sin(t * 5 + i * 2), l = r + 12 + 6 * sin(t * 7 + i); cinta(curva(cos(a) * r * .7, sin(a) * r * .7, cos(a + .4) * l * .9, sin(a + .4) * l * .9, cos(a) * l, sin(a) * l, 5), u => 6 * (1 - u) + .5, C3, C1, 1.6); } }
  };
  function contagia(e, s, hijo) { zona('cacontagio', e.x, e.y, e.r, s, { cola: .02, n: hijo ? 1 : 0 }, e); if (!grande(e)) { e.charm = max(e.charm || 0, s); e.charmO = P; e.charmTick = 0; } sfx('spit'); }
  // Matanza máxima: se deshace en un charco del que salen cuchillas
  J.cacharco = {
    mueve(dt, mx, my) { camina(dt, mx, my, 1.25); }, cuerpo() { },
    p(dt) { P._caT = (P._caT || 0) - dt; if (P._caT > 0 || game.t - P.nuT < .3) return; P._caT = .2; const L = vivos(P.x, P.y, 215); for (const e of L) { da(e, 30, { slow: .3, leech: .05 }); } if (L.length) sfx('claw'); for (let i = 0; i < min(4, max(2, L.length)); i++) { const e = L[floor(Math.random() * L.length)], a = Math.random() * T, d = 60 + 140 * Math.random(), x = e && i < L.length ? e.x : P.x + cos(a) * d, y = e && i < L.length ? e.y : P.y + sin(a) * d; zona('cacuchilla', x, y, 44, .42, { a: Math.random() * T }); } },
    bajo(Q, t, f) { const e = sua(t / .35) * sua((Q.nuL - t) / .2), k = (215 / 74) * e, g = ctx; g.save(); g.scale(k, k); g.globalAlpha = .93; Cosas.vcarnage_charco(g, game.t, { r: 70 }); g.restore(); },
    sobre(Q, t) { const g = ctx, a = Q.angle, e = sua(t / .3); for (const s of [-1, 1]) { g.save(); g.rotate(a - PI / 2); g.translate(s * 11, 8); g.rotate(-s * .5); g.scale(e, e); g.fillStyle = '#fff3ea'; g.strokeStyle = C1; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-9, -3); g.quadraticCurveTo(0, -9, 10, -5); g.quadraticCurveTo(6, 6, -4, 5); g.closePath(); g.fill(); g.stroke(); g.restore(); } },
    fin() { const R = 230; for (const e of vivos(P.x, P.y, R)) da(e, 130, { kb: 80, stun: .6 }); zona('caestalla', P.x, P.y, R, .6); tiembla(12); sinDaño(.5); sfx('slam'); sfx('splat'); if (P.evoUlt) form('sed', 7, { dmg: true, rate: true, aura: ['flame', C3] }); },
  };
  V.cacuchilla = { a(z, t, f) { pua(0, 0, z.a, 62, 24, f, z.seed); vuelan(5, z.seed, t, .34, 210, (i, x, y, u, a) => { ctx.globalAlpha = 1 - u; ctx.fillStyle = C3; ctx.beginPath(); ctx.arc(x, y, 3.6 * (1 - u) + .6, 0, T); ctx.fill(); }); } };
  V.caestalla = { s(z, t, f) { grietas(z.r * .8, z.seed, 1 - f, C3, 1 - f); }, a(z, t, f) { const n = pocos() ? 10 : 18; for (let i = 0; i < n; i++) { const a = T * i / n + z.seed; pua(cos(a) * z.r * .22, sin(a) * z.r * .22, a, z.r * (.5 + .34 * sd(z.seed + i)), 25, f, i); } } };
  suena('cahacha', a => { noiseBurst(a, .13, .1, 'bandpass', 1500); noiseBurst(a, .1, .09, 'lowpass', 600, .04); tone(a, 'sawtooth', 260, 80, .14, .035, 0, 900); });
  def({
    id: 'vcarnage', de: 'venom', name: 'Carnage', short: 'Carnage', lema: 'El hijo rojo del simbionte', role: 'tanque', color: C3, body: C2, hp: 175, speed: 252, melee: true, reach: 96, dmg: 17, rate: 2.6, weapon: 'Brazos de hacha', sound: 'cahacha',
    desc: 'Cletus Kasady y un simbionte que disfruta con esto. Sus brazos son <b>hachas</b> y cada golpe le devuelve un poco de vida.',
    ficha(r, q) { if (q && q.nuK === 'cacharco') r.ulti = 1; },
    atk() { if (P.nuK || !ritmo(.26)) return false; const R = alcance(P.c.reach); zona('cahacha', P.x, P.y, R, .27, { sigue: 1, v: P.swing }); golpea(R, 2, P.c.dmg, { kb: 12, leech: .05 }); sfx('cahacha'); return true; },
    ab: ['Púas', 6, 'Hunde los brazos en el suelo y sale una fila de púas hacia donde apuntas: 95 de daño y aturde.', () => { const [x, y] = [P.x + cos(P.angle) * 26, P.y + sin(P.angle) * 26]; zona('capuas', x, y, 34 * (P.caA || 1), .95, { len: rayAncho(x, y, P.angle, 430, 14) }); tiembla(6); sfx('slam'); sfx('splat'); }],
    sec: ['Contagio', 10, 'Le mete un trozo de simbionte al enemigo al que apuntas: 6 s peleando de tu parte y luego revienta (75 en zona). Los jefes no obedecen: reciben 140 de golpe.', () => { const a = aimAt(420), e = cerca(1, 260, a.x, a.y)[0] || cerca(1, 420)[0]; if (!e) { P.secCd = 1; return; } if (grande(e)) { da(e, 140, { weak: 4 }); zona('cacontagio', e.x, e.y, e.r, 1.4, {}, e); } else contagia(e, 6); }],
    ult: ['Matanza máxima', 'Se deshace en un <b>charco</b> durante 3 s: corre más, no le pueden tocar y del charco salen cuchillas que hacen 150 por segundo a todo lo que pisa y le curan. Al salir revienta en púas (130).', () => { P.nuAlt = 3.1; P._caT = 0; estado('cacharco', 3); sfx('splat'); sfx('marugido'); }],
    abEvo: ['Brote', 'El Contagio pasa a otros 3 enemigos cuando revienta, y las púas salen también hacia los lados.', () => { for (const s of [-.6, .6]) { const a = P.angle + s, x = P.x + cos(a) * 26, y = P.y + sin(a) * 26; zona('capuas', x, y, 26, .9, { a, len: rayAncho(x, y, a, 280, 12) }); } }], ultEvo: ['Sin freno', 'Después de la matanza pega más fuerte y más rápido 7 s.'],
    perks: [['caP', 'Sed de sangre', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['caA', 'Púas gordas', 'Las púas abarcan un 35 % más de ancho.', 2, () => { P.caA = (P.caA || 1) + .35; }], ['caH', 'Regeneración', '+35 de vida.', 2, () => { P.maxHp += 35; P.hp += 35; }]],
    leg: ['Yo soy la matanza', 'Cada baja te cura 6 y acelera la recarga de las púas.', () => { P.caLeg = true; }], onKill() { if (P.caLeg) { heal(6); P.abCd = max(0, P.abCd - .5); } },
    hud: () => ['Brazos de hacha', 'Cada golpe cura un poco'], anims: ['vab', 'vul', 'vce'],
  });
  AIX.vcarnage.iconos = ['blade', 'claw', 'heart'];

  // ============================================================== KRATOS DE GRECIA
  const F1 = '#7a1508', F2 = '#e2410f', F3 = '#ffb02e', F4 = '#fff2b8', H1 = '#23104a', H2 = '#7a3cf0', H3 = '#c9a3ff';
  function cadena(p, w, c, c2) { trazo(p, w + 2.4, N); const g = ctx; trazo(p, w, c); g.setLineDash([4, 5]); trazo(p, w * .5, c2); g.setLineDash([]); }
  // Espadas del Caos: la hoja barre al final de la cadena y deja una cinta de fuego
  V.kghoja = { a(z, t, f) {
    const g = ctx, R = z.r, dos = z.n; g.rotate(z.a); for (const s of dos ? [1, -1] : [z.v < 0 ? -1 : 1]) {
      const A0 = dos ? -PI * .5 : -1.35, A1 = dos ? PI * 1.6 : 1.25, u = sal(f * 1.35), a = (A0 + (A1 - A0) * u) * s, cola = (A0 + (A1 - A0) * sua((f - .22) / .78)) * s, d = R * (.72 + .28 * sin(PI * min(1, f * 1.2))), k = 1 - sua((f - .6) / .4), x = cos(a) * d, y = sin(a) * d; g.globalAlpha = k;
      luna(d + 5, cola, a, 38, F1); luna(d + 4, cola, a, 28, F2); luna(d + 2, cola + (a - cola) * .25, a, 17, F3); luna(d, cola + (a - cola) * .5, a, 8, F4); luz(x, y, 34, '255,140,40', .7 * k);
      cadena(curva(4, 10 * s, cos(a - .35 * s) * d * .5, sin(a - .35 * s) * d * .5, x, y, 9), 2.6, '#6d6a72', '#c9c4bd'); cosa('vkratosgr_espada', x, y, a - PI / 2 + .55 * s, 1.35);
      vuelan(pocos() ? 3 : 7, z.seed + s, t, z.life + .1, 150, (i, X, Y, v) => { g.globalAlpha = k * (1 - v); g.fillStyle = i % 2 ? F3 : F2; g.fillRect(x + X, y + Y, 3.4 * (1 - v) + 1, 3.4 * (1 - v) + 1); });
    }
  } };
  // Garras de Hades: dos zarpas moradas enganchan y arrastran; salen almas
  const kgL = (z, t) => z.len * (t < .22 ? sal(t / .22) : 1 - .86 * sua((t - .3) / .32));
  V.kghades = {
    p(z, dt) { const L = kgL(z, z.t); if (z.t > .1 && z.t < .34) for (const e of skInCone(z.x, z.y, z.a, z.len + 20, .95)) if (!e.dead && una(z, e)) { da(e, 65, { stun: .7 }); zona('kgalma', e.x, e.y, e.r, .75, { tx: P.x, ty: P.y }); heal(4 + (P.kgA || 0)); } if (z.t > .3) for (const e of skInCone(z.x, z.y, z.a, z.len + 40, 1.3)) { const d = hypot(e.x - z.x, e.y - z.y); if (!e.dead && d > 62) arrastra(e, z.x + (e.x - z.x) / d * 58, z.y + (e.y - z.y) / d * 58, min(1, dt * 11)); } },
    a(z, t) { const g = ctx, L = kgL(z, t), k = sua((z.life - t) / .12); g.rotate(z.a); g.globalAlpha = k; luz(L * .5, 0, L * .5 + 30, '130,70,255', .35); for (const s of [-1, 1]) { const y = s * (22 + 34 * sin(PI * min(1, t / .4))), p = []; for (let i = 0; i <= 12; i++) { const u = i / 12; p.push(6 + L * u, s * 10 * (1 - u) + y * u + 8 * sin(u * 9 - t * 22 + s) * u * (1 - u) * 3); } cinta(p, u => 19 * u + 3, 'rgba(100,50,220,.35)'); cadena(p, 3, H2, H3); cosa('vkratosgr_garra', p[24], p[25], -PI / 2 + s * .12, 1.7); } }
  };
  V.kgalma = { a(z, t, f) { const g = ctx, u = f * f, x = (z.tx - z.x) * u, y = (z.ty - z.y) * u - 34 * sin(PI * f), a = atan2(z.ty - z.y, z.tx - z.x); g.globalAlpha = sua((1 - f) * 5); luz(x, y, 24, '150,90,255', .6); cinta(curva(x, y, x - cos(a) * 16, y - sin(a) * 16 + 9 * sin(t * 16), x - cos(a) * 34, y - sin(a) * 34, 6), v => 15 * (1 - v), H2, H1, 1.4); g.fillStyle = '#eadcff'; g.beginPath(); g.ellipse(x, y, 7, 7.6, 0, 0, T); g.fill(); g.fillStyle = H1; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 2.7, y - .6, 1.7, 2.3, 0, 0, T); g.fill(); } } };
  // Cabeza de Medusa: la mirada verde convierte en piedra
  V.kgmedusa = {
    a(z, t, f) {
      const g = ctx, k = sua(t / .08) * (1 - sua((f - .5) / .5)), R = z.r, w = z.v; g.rotate(z.a); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k * .5; const q = g.createRadialGradient(0, 0, 10, 0, 0, R); q.addColorStop(0, 'rgba(214,255,120,.95)'); q.addColorStop(.6, 'rgba(120,220,70,.4)'); q.addColorStop(1, 'rgba(80,190,60,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(14, 0); g.arc(0, 0, R, -w, w); g.closePath(); g.fill(); g.restore();
      for (let i = 0; i < 9; i++) { const a = -w * .92 + 1.84 * w * i / 8, l = R * (.7 + .3 * sd(z.seed + i)) * sal(t / .16), p = []; for (let j = 0; j <= 9; j++) { const u = j / 9; p.push(cos(a) * (22 + (l - 22) * u) - sin(a) * 7 * sin(u * 9 - t * 15 + i), sin(a) * (22 + (l - 22) * u) + cos(a) * 7 * sin(u * 9 - t * 15 + i)); } g.globalAlpha = k * .9; cinta(p, u => 6 * (1 - u) + 1.4, i % 2 ? '#d9ff7a' : '#6fb53e'); }
      g.globalAlpha = k; luz(26, 0, 40, '220,255,130', .9);
    }
  };
  // Ira de los Titanes: lava bajo los pies
  V.kglava = {
    s(z, t, f) { const k = 1 - sua((f - .6) / .4), g = ctx, n = z.n || 7; g.globalAlpha = k; luz(0, 0, z.r * 1.15, '255,110,20', .5); grietas(z.r, z.seed, 1, F3, 1); for (let i = 0; i < n; i++) { const [x, y, u] = foco(z, t, i); if (u > 0) mancha(x, y, z.r * (z.r > 140 ? .13 : .22) * sal(u * 3) * (1 - .55 * f), z.seed + i, t, .25 * (1 - f), ['#3a0a06', F1, F2, F3]); } },
    a(z, t) {   // revientan desde dentro: corona de lenguas y goterones que caen lejos
      if (t > .8) return; const n = z.n || 7, g = ctx, S = z.r > 140 ? .95 : .85; for (let i = 0; i < n; i++) { const [x, y, u] = foco(z, t, i), v = u * 1.9; if (u <= 0 || v >= 1) continue; g.globalAlpha = 1 - sua((v - .6) / .4); luz(x, y, 70 * S, '255,130,40', .9 * (1 - v)); Volumen.pon('bola', Remates.tono([F1, F2, F3, F4]), .04 + .8 * v, x, y - 10 * v, 40 * S * (.8 + .4 * sd(i)), z.seed + i * 2, 1); for (const [w, C] of [[1.1, [F1, F1, F2, F2]], [.75, [F2, F3, F3, F4]]]) for (let j = 0; j < 3; j++) Remates.llama(C, z.seed + i * 9 + j, .08 + .85 * v, x + (j - 1) * 13 * S, y - (14 + 34 * sal(v)) * S * (j === 1 ? 1.25 : .9), 22 * S * w, -PI / 2 + (j - 1) * .45, 1, 1.6); g.globalAlpha = 1;
        for (let j = 0; j < 5; j++) { const a = T * j / 5 + sd(z.seed + i * 5 + j) * 2, d = (24 + 58 * sd(i * 7 + j)) * S * sal(v), r = 5.6 * (1 - v) + .6, h = 26 * sin(PI * v); g.fillStyle = F1; g.beginPath(); g.arc(x + cos(a) * d, y + sin(a) * d - h, r + 1.6, 0, T); g.fill(); g.fillStyle = j % 2 ? F3 : F2; g.beginPath(); g.arc(x + cos(a) * d, y + sin(a) * d - h, r, 0, T); g.fill(); } }
      polvo(z.r * .6, z.seed, t, .55, '#6b4a3c');
    }
  };
  function foco(z, t, i) { const n = z.n || 7, a = T * i / n + z.seed, d = z.r * (.2 + .66 * sd(z.seed + i)); return [cos(a) * d, sin(a) * d, sat(t - .035 * i)]; }
  const erupcion = (x, y, r, d, fx) => { for (const e of vivos(x, y, r)) da(e, d, fx || { burn: 12, bt: 2 }, x, y); zona('kglava', x, y, r, 1.6, { n: r > 140 ? 14 : 7 }); };
  suena('kgcadena', a => { for (let i = 0; i < 5; i++) noiseBurst(a, .03, .05, 'bandpass', 3000 + 1800 * Math.random(), i * .025); noiseBurst(a, .22, .09, 'bandpass', 800); tone(a, 'sawtooth', 190, 90, .18, .03, 0, 700); });
  suena('kghades', a => { tone(a, 'sine', 180, 90, .7, .06); tone(a, 'triangle', 520, 300, .6, .03, .05); for (let i = 0; i < 9; i++) noiseBurst(a, .035, .06, 'bandpass', 2300 + 2000 * Math.random(), i * .03); });
  def({
    id: 'vkratosgr', de: 'espartano', name: 'Kratos de Grecia', short: 'Fantasma de Esparta', lema: 'Espadas del Caos y toda la ira del Olimpo', role: 'tanque', color: '#ff7a2e', body: '#d8cfc6', hp: 150, speed: 218, r: 17, melee: true, reach: 158, dmg: 18.5, rate: 2.05, weapon: 'Espadas del Caos', sound: 'kgcadena',
    desc: 'El Fantasma de Esparta, antes de Midgard. Las <b>Espadas del Caos</b> van encadenadas a sus brazos: barren muy lejos y queman, y cada tercer golpe gira con las dos.',
    ficha(r, q) { if (!q) return; if (game.t - (q.vaT ?? -9) < .27 || (q.kgF || 0) > game.t) r.sinArma = 1; if (q.ktF === 'ira' && q.ktFT > 0) r.ulti = max(r.ulti, .9); },
    atk() { if (!ritmo(.3)) return false; const n = (P.kgN = (P.kgN || 0) % 3 + 1) === 3, R = alcance(P.c.reach); zona('kghoja', P.x, P.y, R, n ? .4 : .3, { sigue: 1, v: P.swing, n: n ? 1 : 0 }); golpea(R, n ? 6.3 : 2.3, P.c.dmg * (n ? 1.35 : 1), { kb: 8, burn: 5, bt: 1.6 }); if (n) tiembla(2); sfx('kgcadena'); return true; },
    ab: ['Garras de Hades', 7, 'Lanza las garras del dios de los muertos: 65 de daño a todos los de delante, los <b>arrastra</b> hasta él y les saca el alma, que le cura 4 por cada uno.', () => { P.kgF = game.t + .75; zona('kghades', P.x, P.y, 60, .75, { sigue: 1, len: 360 }); sfx('kghades'); }],
    sec: ['Cabeza de Medusa', 12, 'Saca la cabeza cortada de Medusa: 40 de daño y <b>convierte en piedra</b> 2,4 s a los que tiene delante.', () => {
      P.kgF = game.t + .6; zona('kgmedusa', P.x, P.y, 310, .8, { sigue: 1, v: .62 }); for (const e of skInCone(P.x, P.y, P.angle, 310, 1.24)) { if (e.dead) continue; const s = grande(e) ? .65 : 2.4; da(e, 40); if (e.dead) continue; e.frozen = max(e.frozen || 0, s); e.stoneF = true; e.stoneT = game.t + s + .2; stun(e, s); } sfx('magic'); sfx('kghades');
    }],
    ult: ['Ira de los Titanes', 'Magma en las venas durante 8 s: pega más fuerte y más rápido. Empieza con un pisotón (130 de daño) y cada segundo revienta la lava bajo los enemigos cercanos (55).', () => { form('ira', P.evoUlt ? 11 : 8, { dmg: true, rate: true }); P._kgT = 1.1; erupcion(P.x, P.y, 200, 130, { stun: .6, kb: 60, burn: 14, bt: 2 }); tiembla(13); sinDaño(.5); sfx('nuke'); sfx('marugido'); }],
    tick(dt) { if (!inF('ira')) return; P._kgT -= dt; if (P._kgT <= 0) { P._kgT = 1; const e = cerca(6, 260)[floor(Math.random() * min(3, max(1, cerca(6, 260).length)))]; if (e) { erupcion(e.x, e.y, 95, 55); sfx('boom'); tiembla(4); } if (P.kgLeg) heal(8); } },
    ground(Q, cx, cy) { if (!(Q.ktF === 'ira' && Q.ktFT > 0)) return; const g = ctx, k = sua((Q.ktFM - Q.ktFT) / .3) * sua(Q.ktFT / .4); g.save(); g.translate(Q.x - cx, Q.y - cy); g.globalAlpha = k; luz(0, 0, 66 + 5 * sin(game.t * 12), '255,110,30', .7); grietas(48, 7, .9, F3, .9); for (let i = 0; i < 9; i++) { const c = game.t * 1.4 + i / 9, u = c % 1, a = sd(i + 9 * floor(c)) * T, d = 20 + 26 * u; g.globalAlpha = k * (1 - u); g.fillStyle = i % 2 ? F3 : F2; g.beginPath(); g.arc(cos(a) * d, sin(a) * d - 26 * u, 3.4 * (1 - u) + .6, 0, T); g.fill(); } g.restore(); },
    abEvo: ['Rey del Inframundo', 'Las almas arrancadas estallan contra los demás: 60 de daño alrededor de ti.', () => luego(.62, () => { for (const e of vivos(P.x, P.y, 130)) da(e, 60); zona('seonda', P.x, P.y, 130, .5, { v: 1 }); })], ultEvo: ['Matar a un titán', 'La Ira dura 3 s más.'],
    perks: [['kgP', 'Orbes rojos', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['kgA', 'Orbes verdes', 'Cada alma cura 3 más.', 2, () => { P.kgA = (P.kgA || 0) + 3; }], ['kgR', 'Cadenas largas', '+12 % de alcance.', 2, () => { P.reachMult = (P.reachMult || 1) * 1.12; }]],
    leg: ['Dios de la guerra', 'Durante la Ira te curas 8 por segundo.', () => { P.kgLeg = true; }],
    formBar: ['Ira de los Titanes', '#ff6a1e', 'Ira contenida'], hud: () => ['Espadas del Caos', ['Izquierda', 'Derecha', '¡Giro doble!'][(P.kgN || 0) % 3]], anims: ['vab', 'vul', 'vce'],
  });
  AIX.vkratosgr.iconos = ['claw', 'fire', 'eye'];

  // ============================================================== GOKU ULTRA INSTINTO
  const sil = (x, y, a, al, e) => { const g = ctx; g.save(); g.globalAlpha *= al; cosa('vgokuui_silueta', x, y, a - PI / 2, e || 1.2); g.restore(); };
  // golpe sin gesto: solo se ve el sitio donde ha pegado, y tres líneas finas
  V.uigolpe = { a(z, t, f) { const g = ctx, k = 1 - f, R = z.r, s = z.v < 0 ? -1 : 1; sil(-cos(z.a) * 10 * f - sin(z.a) * 9 * s, -sin(z.a) * 10 * f + cos(z.a) * 9 * s, z.a, .5 * k); g.rotate(z.a); for (let i = 0; i < 3; i++) { const y = (i - 1) * 15 + s * 5, l = R * (.75 + .25 * sd(z.seed + i)), u = sal(f * 2.2); g.globalAlpha = k; cinta([18 + l * .5 * u, y, l * .85 * u + 12, y * .8, l * u + 14, y * .7], v => 8 * k * sin(PI * v) + .5, '#8fb4e8', '#33456e', 1.2); cinta([22 + l * .55 * u, y, l * u + 12, y * .7], v => 3.4 * k * v, '#ffffff'); } lugar(R * .92, s * 4, 0, 1, () => clava(0, 0, 22, f * 1.1, '#bcd6ff', z.seed)); } };
  V.uiesq = { a(z, t, f) { for (let i = 0; i < 3; i++) sil(cos(z.a) * z.len * i / 3, sin(z.a) * z.len * i / 3, z.v, (1 - f) * (.75 - .17 * i)); } };
  V.uitramo = { a(z, t) { const u = t - (z.v || 0); if (u < 0) return; const f = sat(u / .5), g = ctx, k = 1 - f; const c = cos(z.a), s = sin(z.a); cinta([0, 0, c * z.len * .5, s * z.len * .5, c * z.len, s * z.len], v => 22 * k * sin(PI * v), 'rgba(170,205,255,.6)'); cinta([0, 0, c * z.len * .5, s * z.len * .5, c * z.len, s * z.len], v => 7 * k * sin(PI * v), '#ffffff'); sil(0, 0, z.a, .8 * k); g.translate(c * z.len, s * z.len); clava(0, 0, 40, f, '#a9c8ff', z.seed); } };
  // Kamehameha deslizante
  J.uikame = {
    mueve(dt, mx, my) { const m = hypot(mx, my) > .1 ? [mx, my] : [cos(P.uiD), sin(P.uiD)]; camina(dt, m[0], m[1], 1.35); }, p(dt) { const t = game.t - P.nuT; sinDaño(.15); if (t > .38 && !P._uiR) { P._uiR = 1; zona('uihame', P.x, P.y, 27 * (P.uiK || 1), .95, { a: P.angle, len: 100, mv: 1 }); sfx('beam'); } P._uiS = (P._uiS || 0) - dt; if (P._uiS <= 0) { P._uiS = .09; zona('uisil', P.x, P.y, 10, .34, { a: P.angle }); } },
    fin() { P._uiR = 0; },
  };
  V.uisil = { s(z, t, f) { sil(0, 0, z.a, .6 * (1 - f)); } };
  V.uihame = { rayo: z => z.r, rcol: '#cfe2ff',
    p(z, dt) { if (P.dead) { z.life = z.t; return; } z.a = P.angle; [z.x, z.y] = punto(0, 24); z.len = rayAncho(z.x, z.y, z.a, 680 * min(1, z.t / .16 + .15), z.r); z.tick -= dt; if (z.tick <= 0 && z.life - z.t > .12) { z.tick += .15; NV.lineRay(z.x, z.y, z.a, z.len, z.r, 38, { kb: 14 }); tiembla(3); } },
    a(z, t) { ctx.rotate(z.a); Rayos.pinta('kame', z.len, z.r * .72, t, min(1, t * 9, (z.life - t) * 9), { c: ['#5a6fb8', '#a9c4ff', '#e6f0ff'] }); } };
  // Puño del instinto: silencio, un toque… y la onda llega después
  J.uiinst = { mueve: quieto };
  V.uiblanco = { a(z, t) { const o = min(sua(t / .25), sua((1.5 - t) / .2)); plena(z, g => { cubre(g, '#808080', o, 'saturation'); cubre(g, '#dfe7f5', .3 * o); const b = t > 1.02 ? Math.exp(-(t - 1.02) * 7) : 0; cubre(g, '#ffffff', b); }); if (t < 1.02) { const u = sua((t - .3) / .7), g = ctx; g.globalAlpha = u; for (let i = 0; i < 9; i++) { const a = T * i / 9 + .3, d = 130 * (1 - u) + 24; cinta([cos(a) * d, sin(a) * d, cos(a) * (d + 30), sin(a) * (d + 30)], v => 3 * (1 - v), '#ffffff'); } } } };
  V.uionda = {
    s(z, t, f) { const k = 1 - f; grietas(z.r * .75, z.seed, k, '#c7dcff', k); luz(0, 0, z.r * .8, '180,205,255', .8 * k); },
    a(z, t, f) { const g = ctx; for (let j = 0; j < 3; j++) { const u = sat((t - j * .07) / .55); if (u <= 0 || u >= 1) continue; const R = z.r * sal(u), w = (44 - 10 * j) * (1 - u); g.globalAlpha = (1 - u) * .9; frente(R, w * .62, 60, z.seed + j * 7, .4, j === 1 ? '#8fb4ff' : '#f4f8ff', '#3b4c7c', 1.4); } polvo(z.r * .55, z.seed, t, .7, '#aab3c6'); chispas(16, z.seed, t, .6, 620, '#bcd4ff'); }
  };
  suena('uigolpe', a => { noiseBurst(a, .05, .1, 'bandpass', 2600); tone(a, 'sine', 240, 90, .09, .09); });
  suena('uiesq', a => { noiseBurst(a, .14, .05, 'bandpass', 3400); tone(a, 'sine', 1500, 2300, .12, .02); });
  suena('uisil', a => { tone(a, 'sine', 1760, 1760, 1.1, .02); tone(a, 'sine', 55, 40, 1, .12); });
  const esquiva = (gratis) => { const s = Math.random() < .5 ? -1 : 1, a = P.angle + s * PI / 2, x = P.x, y = P.y; Nuevas.anda(cos(a) * 34, sin(a) * 34); zona('uiesq', x, y, 20, .4, { a, len: 34, v: P.angle }); sinDaño(gratis ? .35 : .55); const e = cerca(1, 150)[0]; if (e) { da(e, 34 * (P.uiQ || 1), { kb: 30, stun: .3 }); zona('uigolpe', P.x, P.y, 80, .2, { a: atan2(e.y - P.y, e.x - P.x), v: s }); } sfx('uiesq'); };
  def({
    id: 'vgokuui', de: 'guerrero', name: 'Goku Ultra Instinto', short: 'Ultra Instinto', lema: 'El cuerpo se mueve antes que la cabeza', role: 'dano', color: '#cfe0ff', body: '#e8762c', hp: 110, speed: 258, melee: true, reach: 112, dmg: 13, rate: 3.4, weapon: 'Golpes del instinto', sound: 'uigolpe',
    desc: 'El cuerpo de Goku se mueve solo. <b>Esquiva</b> por su cuenta un golpe cada 3 s y lo contesta (34 de daño). Pega sin que se le vea mover el brazo.',
    ficha(r, q, t) { if (!q) return; r.golpe *= .25; if (q.nuK === 'uikame') r.carga = 1; if (q.nuK === 'uiinst') r.ulti = 1; if (inInst(q)) r.ulti = max(r.ulti, .8); },
    herida(d) { if (P.nuK === 'uiinst') return 0; if (inInst(P)) { esquiva(true); return 0; } if ((P.uiE ?? 1) >= 1) { P.uiE = 0; esquiva(); return 0; } return d; },
    tick(dt) { P.uiE = min(1, (P.uiE ?? 1) + dt / (P.uiLeg ? 1.8 : 3)); },
    bar: () => inInst(P) ? [P.ktFT / P.ktFM, '#ffffff', 'Instinto total'] : [P.uiE ?? 1, '#cfe0ff', (P.uiE ?? 1) >= 1 ? 'Esquiva lista' : 'Instinto…'], hud: () => ['Golpes del instinto', (P.uiE ?? 1) >= 1 || inInst(P) ? 'Esquiva sola' : 'Recuperando…'],
    atk() { if (P.nuK || !ritmo(.12)) return false; const R = alcance(P.c.reach); zona('uigolpe', P.x, P.y, R, .2, { v: P.swing }); golpea(R, 1.7, P.c.dmg, { kb: 12 }); sfx('uigolpe'); return true; },
    ab: ['Kamehameha deslizante', 10, 'Carga y dispara <b>sin dejar de moverse</b>: 1 s de Kamehameha plateado que sigue al ratón (250 de daño por segundo) mientras se desliza dejando su silueta atrás.', () => { P.uiD = P.angle + PI / 2 * (Math.random() < .5 ? -1 : 1); P._uiR = 0; estado('uikame', 1.35); sfx('charge'); }],
    sec: ['Paso divino', 7, 'Desaparece y pasa por hasta 5 enemigos cercanos, 75 de daño a cada uno. No le pueden tocar.', () => {
      const L = [], v = new Set(); let x = P.x, y = P.y; for (let i = 0; i < 5; i++) { const e = cerca(9, 300, x, y).find(q => !v.has(q)); if (!e) break; v.add(e); L.push(e); x = e.x; y = e.y; } if (!L.length) { H.tele(260, '#cfe0ff'); sfx('uiesq'); return; } P.nuAlt = .35 + .06 * L.length; x = P.x; y = P.y; L.forEach((e, i) => { zona('uitramo', x, y, 20, .5 + .06 * i, { a: atan2(e.y - y, e.x - x), len: hypot(e.x - x, e.y - y), v: .06 * i }); x = e.x; y = e.y; luego(.06 * i, () => { if (!e.dead) da(e, 75, { stun: .5 }); sfx('uigolpe'); }); }); const s = junto(L[L.length - 1], 40); if (s) { P.x = s[0]; P.y = s[1]; }
    }],
    ult: ['Puño del instinto', 'Silencio. Todos se quedan quietos, aparece delante del más fuerte y lo toca una vez: 420 de daño. Un instante después llega la onda: 260 a todos los de alrededor. Luego esquiva <b>todo</b> durante 5 s.', () => {
      const e = NV.strong(P.x, P.y, 1, 460)[0], a = P.angle; P.nuAlt = 1.6; estado('uiinst', 1.45); for (const q of vivos(P.x, P.y, 560)) stun(q, grande(q) ? 1.1 : 1.6); NV.clearShots(P.x, P.y, 700); zona('uiblanco', P.x, P.y, 40, 1.6, { sigue: 1 }); sfx('uisil');
      luego(.45, () => { if (e && !e.dead) { const x = P.x, y = P.y, s = junto(e, e.r + 24); if (s) { P.x = s[0]; P.y = s[1]; P.angle = atan2(e.y - P.y, e.x - P.x); zona('uitramo', x, y, 20, .6, { a: atan2(P.y - y, P.x - x), len: hypot(P.x - x, P.y - y), v: 0 }); } } });
      luego(1.02, () => { if (e && !e.dead) da(e, 420, { stun: 1 }); sfx('uigolpe'); }); luego(1.32, () => { const x = e ? e.x : P.x + cos(a) * 60, y = e ? e.y : P.y + sin(a) * 60; for (const q of vivos(x, y, 330)) da(q, 260, { kb: 120, stun: .6 }, x, y); zona('uionda', x, y, 330, .9, { a: P.angle }); tiembla(18); sfx('nuke'); }); luego(1.45, () => form('instinto', P.evoUlt ? 9 : 5, { spd: true }));
    }],
    abEvo: ['Ki de los dioses', 'El Kamehameha acaba en una explosión de 90 donde apuntas.', () => luego(1.3, () => { const a = aimAt(520); boom(a.x, a.y, 130, 90, 'ki', '#bcd4ff'); })], ultEvo: ['Instinto dominado', 'Esquiva todo durante 9 s.'],
    perks: [['uiP', 'Entrenar con Whis', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['uiQ', 'Contragolpe', 'El golpe de la esquiva hace un 60 % más.', 2, () => { P.uiQ = (P.uiQ || 1) + .6; }], ['uiK', 'Manos anchas', 'El Kamehameha es un 25 % más ancho.', 2, () => { P.uiK = (P.uiK || 1) + .25; }]],
    leg: ['Mente en blanco', 'Vuelve a esquivar cada 1,8 s.', () => { P.uiLeg = true; }],
    ground(Q, cx, cy) {   // aura plateada que sube como humo fino
      const g = ctx, t = game.t, n = pocos() ? 6 : 12, F = inInst(Q) ? 1.5 : 1; g.save(); g.translate(Q.x - cx, Q.y - cy); luz(0, 0, 46 * F, '170,195,255', .42 * F); for (let i = 0; i < n; i++) { const c = t * 1.15 + i / n, u = c % 1, m = i + n * floor(c), a = T * sd(m), d = 15 + 24 * u * F, w = .5 * sin(t * 3 + i); g.globalAlpha = .75 * sin(PI * u); cinta(curva(cos(a) * d, sin(a) * d, cos(a + .3 * w) * (d + 12), sin(a + .3 * w) * (d + 12) - 5, cos(a + w) * (d + 24 * F), sin(a + w) * (d + 24 * F) - 10, 6), v => 6.5 * (1 - v) * sin(PI * min(1, v + .3)), i % 3 ? '#dfeaff' : '#9db9f5'); } g.restore();
    }, anims: ['vca@.5', 'vul@.4', 'vgo'],
  });
  function inInst(q) { return q.ktF === 'instinto' && q.ktFT > 0; }
  AIX.vgokuui.iconos = ['ray', 'fist', 'speed'];
})();
// =============================================================== Marceline: forma de monstruo (dibujo del usuario)
const Monstruos = {
  marceline(q, x, y, a) {
    const { sua } = Nuevas, t = game.t, p = Math.min(sua((q.ktFM - q.ktFT) / .55), sua(q.ktFT / .35)), g = ctx; g.save(); g.translate(x, y);
    Nuevas.sombra(8, 26, 70 * p + 14, 44 * p + 10, .4); g.rotate(a - Math.PI / 2); g.scale(.8, .8);
    Cosas.marceline_monstruo(g, t, { transformacion: p, golpe: Variantes.pulso((t - (q.batSwing ?? -9)) / .31), lado: q.swing < 0 ? -1 : 1, grito: Variantes.pulso((t - (q.formCast ?? -9)) / .7), sinOndas: true }); g.restore();
  },
};
