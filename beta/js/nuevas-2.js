'use strict';
// Técnicas nuevas, 1.ª tanda (y 2): Jotaro, Todo, Ben 10, Rayo McQueen, Impostor, Jay (motor en nuevas.js)
(() => {
  const { V, J, S, C, zona, mob, estado, fin, anda, grande, vivos, da, cerca, delante, luego, veces, tiembla, arrastra, pose, devuelve, kit, lugar, luz, humo, sombra, trazo, cinta, curva, chispazo, vuelan, chispas, polvo, grietas, onda, letras, onoma, estrella, ficha, pocos, sat, sua, sal, sd, T, boom } = Nuevas;
  const { sin, cos, PI, min, max, abs, hypot, atan2, floor } = Math;
  const add = fn => { const g = ctx, m = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(g); g.globalCompositeOperation = m; };

  // ================================================================ Jotaro: Star Platinum y Star Finger
  // y hacia delante. m: 0 en guardia, 1 ráfaga, 2 puñetazo (f 0-1), 3 Star Finger
  function starPlatinum(t, m, f) {
    const g = ctx, { V: F, D, E, O, L, ball, limb, two, at } = kit('#9a7fe0', '#4b3399'); g.rotate(-PI / 2);
    const ond = i => sin(t * 5 + i) * 1.6;
    O(`M-9 2Q-15 -6 -13 -15Q${-14 + ond(0)} -25 -7 ${-27 + ond(1)}Q-6 -21 -3 -22Q${ond(2)} -33 4 ${-30 + ond(3)}Q4 -22 8 -24Q${14 + ond(4)} -20 13 -12Q14 -5 9 2Z`, '#171226', '#07050d', 1.8); L('M-7 -8Q-9 -16 -7 -22M0 -8Q1 -18 3 -25M7 -8Q9 -14 9 -19', '#6a4fc0', 1.4, .7);
    const puno = (x, y, k, r) => { ball(x, y, r || 5.4, '#2c2540', '#120d1f'); for (let i = -1; i <= 1; i++) D(x + i * 2.5, y + 3, 1, '#f2c94c', null); };
    const brazo = (x0, y0, x, y) => { limb([x0, y0, (x0 + x) / 2 + (x0 > 0 ? 2.5 : -2.5), (y0 + y) / 2, x, y - 2], 7.6, '#8a6fd6'); };
    if (m === 1) { const q = floor(t * 26); for (let i = 0; i < 7; i++) { const a = (sd(q + i * 3) - .5) * 1.3, d = 26 + 58 * sd(q * 2 + i), x = sin(a) * d + (i % 2 ? 8 : -8), y = cos(a) * d; g.globalAlpha *= 1; trazo([(i % 2 ? 11 : -11), 4, x, y - 5], 6, 'rgba(154,127,224,.35)'); puno(x, y, 1, 4.6 + 2 * sd(i + q)); trazo([x - 5, y - 9, x - 5, y - 22], 1.3, '#efe6ff', .7); trazo([x + 5, y - 9, x + 5, y - 19], 1.3, '#efe6ff', .7); } }
    else if (m === 2) { brazo(-13, 2, -13, 13); puno(-13, 14); const y = 13 + 26 * f; brazo(13, 2, 6, y); puno(5.5, y + 2, 1, 6.4); }
    else if (m === 3) { brazo(-13, 2, -11, 12); puno(-11, 13); brazo(12, 3, 4, 20); ball(3, 22, 5.4, '#2c2540', '#120d1f'); }
    else two(k => { limb([14, 2, 14.5, 8, 6, 12 + sin(t * 2.4 + k) * .8], 7.6, '#8a6fd6'); ball(5, 13 + sin(t * 2.4 + k) * .8, 5.2, '#2c2540', '#120d1f'); });
    F('M-17 1Q-18 -9 -9 -11Q0 -13 9 -11Q18 -9 17 1Q12 6 0 6Q-12 6 -17 1Z', '#9a7fe0', '#4b3399'); L('M-6 -8L-4 3M6 -8L4 3M-11 -6Q-9 0 -10 3M11 -6Q9 0 10 3', '#2f1d6e', 1.2, .8);
    two(() => { ball(15.5, -3, 7, '#ffd968', '#a86d10'); L('M15.5 -3m-3.6 0a3.6 3.6 0 1 1 3.6 3.6a2.2 2.2 0 1 1 -1.2 -3.6', '#6b430a', 1.3, .9); });
    ball(0, 2, 9, '#b59bf0', '#6a4fc0'); O('M-9 -1Q-9 -8 0 -8.4Q9 -8 9 -1L6 -3L3.4 0L0 -3L-3.4 0L-6 -3Z', '#171226', '#07050d', 1.2);
    O('M-8.6 .6L8.6 .6L8 3L-8 3Z', '#ffd968', '#7a4d08', 1); D(0, 1.8, 1.6, '#3fd6c0', '#0b3b34', .8); two(() => { O('M1.8 5.6L6.2 4.2L6 7Z', '#ffffff', '#1a1030', .9); L('M6.6 6L7.6 8.6', '#2f8f7a', 1.6, .9); }); L('M-2.6 9.2Q0 8.4 2.6 9.2', '#1a1030', 1.2, 1);
  }
  Nuevas.starPlatinum = (Q, cx, cy) => {
    const t = game.t, dedo = Q.nuK === 'dedo', att = Q.barrage || Q.recoil > .15 || dedo, a = Q.angle, k = att ? 1 : .86, d = att ? 36 : -21, l = att ? 0 : 13;
    const x = Q.x - cx + cos(a) * d - sin(a) * l, y = Q.y - cy + sin(a) * d + cos(a) * l + (att ? 0 : sin(t * 2.6) * 3); ctx.save(); ctx.translate(x, y); ctx.lineCap = ctx.lineJoin = 'round'; luz(0, 0, 44, '150,90,255', att ? .7 : .45); ctx.globalAlpha *= att ? .95 : .66; ctx.rotate(a); ctx.scale(k, k);
    starPlatinum(t, dedo ? 3 : Q.barrage ? 1 : att ? 2 : 0, sat((Q.recoil || 0) * 1.4)); ctx.restore();
  };
  C.anima = () => {
    const a = P.angle, L = rayClip(P.x, P.y, a, 470); estado('dedo', .5); P.recoil = 1; zona('dedos', P.x, P.y, 24, .62, { a, len: L }); addText(P.x + cos(a) * 60, P.y + sin(a) * 60 - 34, '¡STAR FINGER!', '#e9d5ff', 20, true, .8);
    sfx('sword'); luego(.07, () => { NV.lineHit(P.x, P.y, a, L, 24, 125, { kb: 24, stun: .5 }); sfx('claw'); sfx('hit'); tiembla(6); });
  };
  J.dedo = {};
  V.dedos = { a(z, t) {
    const g = ctx, x0 = 60, u = t < .08 ? sal(t / .08) : 1 - sua((t - .3) / .2), L = x0 + (z.len - x0) * u; g.rotate(z.a); if (L < x0 + 6) return;
    if (t < .3) { add(() => { const q = 1 - t / .3; trazo([x0, 0, L, 0], 34 * q, 'rgba(140,80,255,.3)'); trazo([x0, 0, L, 0], 20 * q, 'rgba(210,180,255,.4)'); }); for (let i = 0; i < 8; i++) { const y = (sd(i + z.seed) - .5) * 62, x = x0 + (L - x0) * sd(i * 3); trazo([x, y, min(L, x + 70), y * .7], 1.8, '#f3eaff', .75 * (1 - t / .3)); } }
    for (const s of [-1, 1]) {   // dos dedos estirados
      const p = [], n = 12; for (let i = 0; i <= n; i++) { const w = i / n; p.push(x0 + (L - x0) * w, s * (4.4 - 1.2 * w) + sin(w * 9 + t * 60) * .8 * (1 - sat(t * 6))); }
      cinta(p, w => 8.6 - 1.4 * w, '#a68cec', '#1d1142', 2.2); trazo(p.map((v, i) => i % 2 ? v - 1.8 : v), 1.7, '#e2d5ff', .8);
      for (let i = 1; i < 5; i++) { const x = x0 + (L - x0) * i / 5; trazo([x, s * 4 - 3, x + 1.5, s * 4, x, s * 4 + 3], 1.3, '#4b3399', .9); }
      g.beginPath(); g.moveTo(L - 5, s * 3.2 - 4); g.quadraticCurveTo(L + 9, s * 3 - 3, L + 15, s * 2.6); g.quadraticCurveTo(L + 8, s * 3 + 4, L - 5, s * 3.2 + 4); g.closePath(); g.fillStyle = '#efe6ff'; g.fill(); g.strokeStyle = '#1d1142'; g.lineWidth = 1.8; g.stroke();
    }
    if (t < .26) { const q = 1 - t / .26; lugar(L + 10, 0, z.seed, 1, () => { luz(0, 0, 60 * q + 14, '200,150,255', 1); estrella(34 * q + 6, 9 * q, 8, '#ffffff', 0, 0, 0); }); g.save(); g.translate(L * .7, 0); g.scale(.4, 1); onda(56, t / .3, '#cdb2ff', 9); g.restore(); }
  } };

  // ================================================================ Todo: Doble palmada
  C.hermano = () => {
    aoMarkClap(P, P.x, P.y); aoClapFx(P, P.x, P.y); sfx('bigclap'); estado('palmas', .5); luego(.2, () => {
      aoMarkClap(P, P.x, P.y); aoClapFx(P, P.x, P.y); sfx('bigclap'); game.flash = max(game.flash, .08);
      const L = cerca(10, 430), M = L.filter(e => !grande(e)), B = ebullets.filter(b => d2(b.x, b.y, P.x, P.y) < 460 * 460).sort((p, q) => d2(p.x, p.y, P.x, P.y) - d2(q.x, q.y, P.x, P.y)).slice(0, 10), dentro = new Set();
      const salta = (x0, y0, x1, y1, c) => zona('trueque', x0, y0, 14, .5, { a: atan2(y1 - y0, x1 - x0), len: hypot(x1 - x0, y1 - y0), v: c });
      M.forEach((e, i) => {   // cada bala por un mob: la bala sale desde donde estaba él contra otro
        const b = B[i]; if (!b) return; const x = e.x, y = e.y, o = aiNearest(x, y, 2, 500).find(q => q !== e); salta(x, y, b.x, b.y, 1); e.x = clamp(b.x, e.r, WORLD.w - e.r); e.y = clamp(b.y, e.r, WORLD.h - e.r); dentro.add(b); const a = o ? atan2(o.y - y, o.x - x) : atan2(y - P.y, x - P.x);
        bulletOut(x, y, a, 820, 45 * P.wDmg, { life: .9, hitsLeft: 2, r: 8, color: '#7dd3fc', knock: 20, style: 'nvorb' });
      });
      const R = M.slice(B.length); for (let i = 0; i + 1 < R.length; i += 2) { const p = R[i], q = R[i + 1], x = p.x, y = p.y; salta(p.x, p.y, q.x, q.y, 0); p.x = q.x; p.y = q.y; q.x = x; q.y = y; }
      ebullets = ebullets.filter(b => !dentro.has(b)); devuelve(P.x, P.y, 460, 30, { color: '#7dd3fc' }); for (const e of L) da(e, 40, { kb: 30, stun: .9 }); aoCursed(P.x, P.y, 10, 1.1); tiembla(8);
    });
  };
  J.palmas = { bajo(Q, t) { luz(0, 0, 70, '70,170,255', .55 * (1 - t / .5)); } };
  V.trueque = { a(z, t) {
    const f = t / z.life, g = ctx, u = sal(t / .16), L = z.len; g.rotate(z.a); g.globalAlpha = 1 - sua((t - .2) / .3);
    for (const s of [-1, 1]) { const p = curva(s > 0 ? 0 : L, 0, L / 2, s * (26 + L * .24), s > 0 ? L * u + 0 : L * (1 - u), 0, 12); add(() => trazo(p, 12 * (1 - f), 'rgba(40,130,255,.35)')); cinta(p, w => 1 + 6 * w, '#bfe8ff', '#1766d6', 1.4); }
    for (const x of [0, L]) lugar(x, 0, t * 8, 1, () => { luz(0, 0, 34 * (1 - f), '80,180,255', 1); estrella(20 * (1 - f), 5, 6, '#e8f7ff', '#2f8cff', 1.4, 0); }); if (z.v) lugar(L, -24 - 20 * f, -z.a, 1, () => letras('!?', 0, 0, 17, '#ffffff', '#0b3f99'));
  } };

  // ================================================================ Ben 10: una técnica por alienígena
  const ALN = ['Fuego', 'Diamante', 'XLR8', 'Cuatrobrazos', 'Fantasmático', 'Wildvine', 'Bestia', 'Ultra T', 'Materia Gris', 'Feedback'], TEC = ['Nova ígnea', 'Muralla de cristal', 'Ciclón', 'Palmada sísmica', 'Posesión', 'Semillas explosivas', 'Salto y rugido', 'Rayo óptico', 'Cacharro de emergencia', 'Absorber y devolver'];
  const di = (s, c) => addText(P.x, P.y - 66, s, c || '#86efac', 17, true, 1);
  const tec = {
    base() { di('Descarga del Omnitrix'); zona('omnibase', P.x, P.y, 150, .8); for (const e of vivos(P.x, P.y, 150)) da(e, 55, { kb: 150, stun: .6 }); sfx('magic'); sfx('zap'); },
    0() { const x = P.x, y = P.y; zona('nova10', x, y, 165, .9, { sigue: 1 }); luego(.18, () => { boom(P.x, P.y, 165, 85, 'llamas', '#f97316'); for (const e of vivos(P.x, P.y, 165)) da(e, 0, { burn: 14, bt: 3 }); }); sfx('flame'); },
    1() { const L = rayClip(P.x, P.y, P.angle, 330); zona('cristales', P.x, P.y, 34, 2.6, { a: P.angle, len: L, ch: new Set() }); sfx('hielo'); sfx('wall'); tiembla(6); },
    2() { zona('ciclon', P.x, P.y, 135, 1.5, { sigue: 1 }); estado('corre', 1.5); P.nuAlt = 1.5; sfx('whoosh'); },
    3() { zona('palmada4', P.x, P.y, 280, .6, { a: P.angle }); for (const e of delante(40, 280, 1.15)) da(e, 90, { kb: 260, stun: .7 }); pose('clap', .8, .1); tiembla(14); sfx('bigclap'); },
    4() { const e = NV.strong(P.x, P.y, 1, 360)[0]; if (!e) { P.secCd = 1; return; } zona('posesion', e.x, e.y, e.r, grande(e) ? 1.2 : 6, { a: atan2(P.y - e.y, P.x - e.x), len: hypot(P.x - e.x, P.y - e.y) }, e); if (grande(e)) da(e, 110, { stun: 1 }); else { da(e, 30, { kb: 0 }); e.charm = 6; e.charmO = P; e.charmTick = 0; } sfx('aleteo'); sfx('magic'); },
    5() { const p = H.aim(280); for (let k = 0; k < 5; k++) { const a = k * T / 5 + .3, d = k ? 66 : 0, x = p.x + cos(a) * d, y = p.y + sin(a) * d; zona('semilla', x, y, 72, 2.3, { a: atan2(P.y - y, P.x - x), len: hypot(P.x - x, P.y - y), ini: k * .07 }); } sfx('throw'); },
    6() { P.rush = { t: .36, total: .36, hitT: new Map(), dmg: 60, color: '#f97316', speed: 860 }; sfx('dash'); luego(.38, () => { zona('rugido10', P.x, P.y, 160, .7); for (const e of vivos(P.x, P.y, 160)) da(e, 30, { kb: 90, stun: 1 }); tiembla(9); sfx('roar'); }); },
    7() { const L = rayAncho(P.x, P.y, P.angle, 520, 20); zona('optico', P.x, P.y, 20, .5, { a: P.angle, len: L }); NV.lineRay(P.x, P.y, P.angle, L, 24, 90, { kb: 20 }); tiembla(5); sfx('beam', .4); },
    8() { const p = H.aim(220); zona('cacharro', p.x, p.y, 16, 5, { mv: 1, ac: .5 }); sfx('taladrillo'); },
    9() { let n = 0; ebullets = ebullets.filter(b => { if (d2(b.x, b.y, P.x, P.y) > 400 * 400) return true; if (n < 20) zona('chispa10', b.x, b.y, 5, .35, { a: atan2(P.y - b.y, P.x - b.x), len: hypot(P.x - b.x, P.y - b.y) }); n++; return false; }); if (n) heal(P.maxHp * min(.12, n * .012)); luego(.25, () => { const R = 190; zona('feedback', P.x, P.y, R, .6); for (const e of vivos(P.x, P.y, R)) da(e, 60 + min(60, n * 6), { kb: 70, stun: .5 }); tiembla(8); sfx('zap'); sfx('boom'); }); sfx('charge'); },
    x() { di('¡Moción aprobada!', '#e2e8f0'); zona('mocion', P.x, P.y, 430, 1.4); for (const e of vivos(P.x, P.y, 430)) da(e, 110, { kb: 0, stun: 2 }); sfx('magic'); sfx('boom'); tiembla(10); },
  };
  C.omni = () => { if (P.alienX) return tec.x(); if (!(P.alien >= 0)) return tec.base(); di(TEC[P.alien], ALIENS[P.alien].col === '#1e3a8a' ? '#60a5fa' : ALIENS[P.alien].col === '#0f172a' ? '#4ade80' : ALIENS[P.alien].col); tec[P.alien](); };
  function omnitrix(r, al) { const g = ctx; g.globalAlpha *= al; g.beginPath(); g.arc(0, 0, r, 0, T); g.fillStyle = 'rgba(8,16,12,.72)'; g.fill(); g.strokeStyle = '#3dff7a'; g.lineWidth = r * .07; g.stroke(); g.fillStyle = '#3dff7a'; for (const s of [-1, 1]) { g.beginPath(); g.arc(0, 0, r * .88, PI / 2 * s - .62, PI / 2 * s + .62); g.lineTo(r * .1, 0); g.lineTo(-r * .1, 0); g.closePath(); g.fill(); } }
  V.omnibase = { s(z, t, f) { ctx.save(); omnitrix(z.r * sal(f * 1.6), 1 - f); ctx.restore(); onda(z.r, t / .4, '#7dffa6', 12); } };
  V.nova10 = { s(z, t) { const f = sat(t / .5); for (let i = 0; i < 12; i++) { const a = i * T / 12 + t * 2, d = z.r * .85 * f; lugar(cos(a) * d, sin(a) * d, a, 1, () => { const h = 34 * (1 - sat((t - .35) / .5)); cinta([0, -9, h * .5, 3 * sin(t * 20 + i), h, 0], u => 16 * (1 - u) + 1, '#ff6a1a'); cinta([0, -5, h * .3, 2, h * .6, 0], u => 9 * (1 - u) + 1, '#ffd84a'); }); } } };
  V.cristales = {
    p(z) { const k = z.len * sat(z.t / .28); for (const e of vivos(z.x + cos(z.a) * k * .5, z.y + sin(z.a) * k * .5, k * .5 + 30)) { const dx = e.x - z.x, dy = e.y - z.y, u = dx * cos(z.a) + dy * sin(z.a), v = -dx * sin(z.a) + dy * cos(z.a); if (u < 20 || u > k + 14 || abs(v) > 34 + e.r) continue; if (!z.ch.has(e)) { z.ch.add(e); da(e, 80, { kb: 0, stun: .5 }); if (!grande(e)) { const s = v < 0 ? -1 : 1; e.x += -sin(z.a) * s * (40 + e.r - abs(v)); e.y += cos(z.a) * s * (40 + e.r - abs(v)); } } else e.slow = max(e.slow || 0, .3); } },
    a(z, t) {
      const g = ctx, n = max(3, floor(z.len / 26)), q = sat((z.life - t) / .35); g.rotate(z.a);
      for (let i = 0; i < n; i++) { const x = 34 + (z.len - 34) * i / (n - 1), k = sal((t - .28 * i / n) / .12) * q; if (k <= 0) continue; for (let j = 0; j < 3; j++) { const s = sd(z.seed + i * 5 + j), y = (j - 1) * 14 + 6 * (s - .5), l = (17 + 13 * s) * k, b = (j - 1) * .75 + (s - .5) * .7, w = 6 + 3.5 * s; lugar(x + 5 * (s - .5), y, b - .12, 1, () => {
        const c = [[0, -w], [l * .7, -w * .8], [l * 1.25, 0], [l * .7, w * .8], [0, w], [-l * .35, 0]]; g.beginPath(); for (const p of c) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = '#1fbf74'; g.fill(); g.strokeStyle = '#053d2a'; g.lineWidth = 1.8; g.stroke(); g.fillStyle = '#9dffd0'; g.beginPath(); g.moveTo(-l * .35, 0); g.lineTo(0, -w); g.lineTo(l * .7, -w * .8); g.lineTo(l * .45, 0); g.closePath(); g.fill(); g.fillStyle = '#4fe6a0'; g.beginPath(); g.moveTo(l * .45, 0); g.lineTo(l * .7, -w * .8); g.lineTo(l * 1.25, 0); g.lineTo(l * .7, w * .8); g.closePath(); g.fill(); trazo([l * .1, -w * .5, l * .55, -w * .45], 1.2, '#ffffff', .85); }); } }
    },
    s(z, t) { ctx.rotate(z.a); ctx.globalAlpha = sat((z.life - t) / .35); sombra(z.len * .55 + 6, 9, z.len * .5, 25, .3); }, fin(z) { sfx('glass'); for (let i = 1; i < 5; i++) rkSparks(z.x + cos(z.a) * z.len * i / 5, z.y + sin(z.a) * z.len * i / 5, 5, 200, '120,255,190'); },
  };
  J.corre = { cuerpo() { return true; } };
  V.ciclon = {
    p(z, dt) { z.ac = (z.ac || 0) - dt; for (const e of vivos(z.x, z.y, z.r + 70)) if (!grande(e)) { const a = atan2(e.y - z.y, e.x - z.x), d = hypot(e.x - z.x, e.y - z.y), v = 260 * dt; e.x += -sin(a) * v - cos(a) * v * (d > 60 ? .9 : -.3); e.y += cos(a) * v - sin(a) * v * (d > 60 ? .9 : -.3); } if (z.ac <= 0) { z.ac = .25; for (const e of vivos(z.x, z.y, z.r)) da(e, 16, { kb: 0 }); sfx('claw'); } },
    a(z, t) {
      const q = min(sat(t / .15), sat((z.life - t) / .25)), g = ctx; g.globalAlpha = q; for (let i = 0; i < 5; i++) { const b = t * -15 + i * 1.3, r = z.r * (.35 + .14 * i), p = []; for (let j = 0; j <= 12; j++) { const u = j / 12; p.push(cos(b + u * 2.5) * r, sin(b + u * 2.5) * r); } cinta(p, u => 1 + 9 * sin(u * PI), i % 2 ? 'rgba(96,165,250,.55)' : 'rgba(219,234,254,.5)'); }
      for (let i = 0; i < 4; i++) { const b = t * 15 - i * .32, r = z.r * .72; g.globalAlpha = q * (1 - i * .24); lugar(cos(b) * r, sin(b) * r, b + PI / 2, 1, () => { const { O, D, ball } = kit('#1e40af', '#0b1638'); O('M-26 -3L-6 -5L-6 5L-26 3L-34 0Z', '#0b0d14', '#000', 1.2); ball(0, 0, 11, '#2f5fe0', '#101f5c'); O('M2 -8L15 -2L15 2L2 8Q7 0 2 -8Z', '#0b0d14', '#000', 1.2); trazo([9, -3.5, 9, 3.5], 3, '#7cc4ff'); }); }
    }, s(z, t) { polvo(z.r * .9, floor(t * 6), t % .3, .4, '#cbd5e1'); },
  };
  V.palmada4 = { a(z, t, f) { const g = ctx; g.rotate(z.a); for (let i = 0; i < 3; i++) { const k = sat((t - i * .06) / .4); if (k <= 0 || k >= 1) continue; const r = 34 + (z.r - 34) * sal(k), p = []; for (let j = 0; j <= 14; j++) { const b = (j / 14 - .5) * 1.7; p.push(cos(b) * r, sin(b) * r); } g.globalAlpha = 1 - k; cinta(p, u => 2 + (30 - i * 8) * sin(u * PI) * (1 - k * .5), i ? '#fecaca' : '#ffffff', '#b91c1c', 2); } g.globalAlpha = 1 - f; luz(40, 0, 80 * (1 - f), '255,120,100', 1); }, s(z, t) { ctx.save(); ctx.translate(cos(z.a) * 110, sin(z.a) * 110); grietas(100, z.seed, 1 - t / z.life, '#ff8f7a'); ctx.restore(); } };
  V.posesion = { a(z, t) {
    const g = ctx; if (t < .35) { const f = sua(t / .35), x = cos(z.a) * z.len * (1 - f), y = sin(z.a) * z.len * (1 - f); lugar(x, y, z.a + PI, 1 - .3 * f, () => { const p = []; for (let i = 0; i <= 8; i++) p.push(14 - i * 8, sin(t * 30 + i) * i * 1.1); cinta(p, u => 24 * (1 - u) + 1, 'rgba(203,213,225,.85)', '#1e1b2e', 1.6); trazo([6, -6, -30, -3], 2, '#1e1b2e'); trazo([6, 6, -30, 3], 2, '#1e1b2e'); g.fillStyle = '#c084fc'; g.beginPath(); g.arc(9, 0, 4, 0, T); g.fill(); }); return; }
    const q = sat((z.life - t) / .3); g.globalAlpha = q; luz(0, 0, z.r * 1.9, '168,85,247', .4 + .15 * sin(t * 6)); lugar(0, -z.r - 14 + sin(t * 4) * 2, 0, 1, () => { g.beginPath(); g.ellipse(0, 0, 10, 6, 0, 0, T); g.fillStyle = '#f1f5f9'; g.fill(); g.strokeStyle = '#1e1b2e'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#a855f7'; g.beginPath(); g.arc(sin(t * 3) * 3, 0, 3.4, 0, T); g.fill(); });
    for (let i = 0; i < 5; i++) { const u = (t * .8 + i / 5) % 1, b = i * T / 5 + t; trazo([cos(b) * z.r, sin(b) * z.r - 10 * u, cos(b + .3) * z.r * 1.1, sin(b + .3) * z.r - 16 - 18 * u], 2.4 * (1 - u), '#c084fc', .8); }
  } };
  V.semilla = {
    p(z) { if (z.t > .42 + z.ini && !z.uno) { z.uno = 1; for (const e of vivos(z.x, z.y, z.r)) da(e, 40, { kb: 30, stun: .8 }, z.x, z.y); sfx('splat'); } if (z.uno) for (const e of vivos(z.x, z.y, z.r * .7)) e.slow = max(e.slow || 0, .3); },
    s(z, t) { const q = t - .42 - z.ini; if (q < 0) return; const k = sal(q / .22) * sat((z.life - t) / .4); for (let i = 0; i < 7; i++) { const b = i * T / 7 + z.seed, p = [], L = z.r * (.65 + .35 * sd(i + z.seed)) * k; if (L < 3) continue; for (let j = 0; j <= 8; j++) { const u = j / 8, c = b + sin(u * 5 + i) * .4; p.push(cos(c) * L * u, sin(c) * L * u); } cinta(p, u => 8 * (1 - u) + 1.4, '#4d8f1c', '#1f3d0a', 1.6); trazo(p, 1.3, '#b7e55c', .7); lugar(p[10], p[11], b + 1, k, () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(5, -6, 13, 0); ctx.quadraticCurveTo(5, 6, 0, 0); ctx.fillStyle = '#7fc832'; ctx.fill(); ctx.strokeStyle = '#1f3d0a'; ctx.lineWidth = 1.3; ctx.stroke(); }); } },
    a(z, t) { const T0 = .42 + z.ini, u = sat((t - z.ini) / .42), g = ctx; if (t < z.ini) return; if (t < T0) { const x = cos(z.a) * z.len * (1 - u), y = sin(z.a) * z.len * (1 - u) - 60 * sin(u * PI); lugar(x, y, t * 12, 1, () => { const { ball, L } = kit('#8fd13a', '#3b6b10'); ball(0, 0, 8); L('M-6 -3Q0 2 6 -3M-5 4Q0 6 5 4', '#1f3d0a', 1.3, .9); }); } else { const q = t - T0; luz(0, 0, z.r, '170,255,90', (1 - q / .22) * .9); onda(z.r, q / .3, '#d9ff9a', 9); vuelan(9, z.seed, q, .5, 260, (i, x, y, w) => { g.globalAlpha = 1 - w; g.fillStyle = i % 2 ? '#7fc832' : '#d9ff6b'; g.beginPath(); g.ellipse(x, y, 5, 2.6, i, 0, T); g.fill(); }); } },
  };
  V.rugido10 = { a(z, t, f) { for (let i = 0; i < 4; i++) { const k = sat((t - i * .08) / .42); if (k > 0 && k < 1) { ctx.globalAlpha = 1 - k; ctx.strokeStyle = i % 2 ? '#ffd9a8' : '#ff8a2b'; ctx.lineWidth = 9 * (1 - k) + 1; ctx.beginPath(); for (let j = 0; j <= 48; j++) { const b = j * T / 48, r = z.r * sal(k) * (1 + .05 * sin(b * 12 + i * 2)); ctx.lineTo(cos(b) * r, sin(b) * r); } ctx.closePath(); ctx.stroke(); } } } };
  V.optico = { rayo: 22, rcol: '#6dff9a', a(z, t, f) { const g = ctx, q = t < .06 ? t / .06 : 1 - sua((t - .2) / .3), L = z.len; g.rotate(z.a); add(() => { trazo([16, 0, L, 0], 34 * q + .1, 'rgba(34,197,94,.35)'); trazo([16, 0, L, 0], 19 * q + .1, 'rgba(74,222,128,.85)'); }); trazo([16, 0, L, 0], 8 * q + .1, '#eafff1'); for (let i = 0; i < 9; i++) { const x = 30 + (L - 40) * ((sd(i) + t * 3) % 1), s = i % 2 ? 1 : -1; trazo([x, s * 9 * q, x + 14, s * 9 * q, x + 20, s * 17 * q, x + 34, s * 17 * q], 1.6, '#86efac', q); } luz(L, 0, 46 * q, '120,255,160', 1); lugar(L, 0, t * 9, 1, () => estrella(24 * q, 7, 7, '#ffffff', 0)); } };
  V.cacharro = {
    p(z, dt) { z.ac -= dt; if (z.kick <= 0) z.len = 0; if (z.ac > 0) return; const e = cerca(1, 230, z.x, z.y)[0]; if (!e) return; z.ac = .42; z.kick = 1; z.a = atan2(e.y - z.y, e.x - z.x); z.len = hypot(e.x - z.x, e.y - z.y); da(e, 15, { kb: 0, slow: .8 }, z.x, z.y); sfx('zap'); },
    s() { sombra(3, 6, 15, 10, .4); },
    a(z, t) { const k = sal(t / .2) * sat((z.life - t) / .25); ctx.scale(k || .01, k || .01); const { O, D, ball, L } = kit('#94a3b8', '#334155'); O('M-12 -8L12 -8L14 8L-14 8Z', '#64748b', '#0b1220', 1.8); O('M-9 -5L-1 -5L-1 3L-9 3Z', '#0f172a', '#0b1220', 1); trazo([-8, 0, -6, -3, -4, 1, -2, -2], 1.2, '#4ade80'); D(6, -2, 3.4, '#facc15', '#0b1220', 1.4); trazo([6, -2, 6 + 3 * cos(t * 9), -2 + 3 * sin(t * 9)], 1.2, '#0b1220'); trazo([-14, 6, -20, 10], 2, '#ef4444'); trazo([13, 6, 19, 11], 2, '#3b82f6'); ball(0, -13, 5.4, '#bfdbfe', '#3b82f6'); trazo([-5, -8, 5, -9.5], 1.8, '#f59e0b'); if (z.kick > 0 && z.len > 0) { chispazo(0, -13, cos(z.a) * z.len, sin(z.a) * z.len, z.seed, 13, '#60a5fa', 2.4 * z.kick); luz(0, -13, 26, '120,190,255', z.kick); } },
  };
  V.chispa10 = { a(z, t, f) { const x = cos(z.a) * z.len, y = sin(z.a) * z.len, u = sua(f); ctx.globalAlpha = 1 - f * .5; chispazo(x * u, y * u, x * min(1, u + .35), y * min(1, u + .35), z.seed, 8, '#4ade80', 2.2); luz(x * u, y * u, 12, '120,255,160', 1); } };
  V.feedback = { a(z, t, f) { const q = 1 - f, n = pocos() ? 6 : 11; luz(0, 0, z.r * 1.1 * sal(f), '90,200,255', q * .7); for (let i = 0; i < n; i++) { const b = i * T / n + floor(t * 14) * .7, r = z.r * (.7 + .3 * sd(i + floor(t * 14))); ctx.globalAlpha = q; chispazo(cos(b) * 14, sin(b) * 14, cos(b) * r, sin(b) * r, i * 7, 16, i % 2 ? '#38bdf8' : '#4ade80', 2.6); } onda(z.r, f * 1.4, '#c7f5ff', 12); } };
  V.mocion = { s(z, t, f) { const g = ctx; g.save(); g.beginPath(); g.arc(0, 0, z.r * sal(f * 2.4), 0, T); g.globalAlpha = (1 - sua((t - .7) / .7)) * .82; g.fillStyle = '#05060d'; g.fill(); g.strokeStyle = '#e2e8f0'; g.lineWidth = 3; g.stroke(); g.clip(); for (let i = 0; i < 60; i++) { const a = sd(i) * T, d = z.r * Math.sqrt(sd(i * 7)); g.fillStyle = i % 6 ? '#ffffff' : '#86efac'; g.beginPath(); g.arc(cos(a) * d, sin(a) * d, 1 + 1.4 * sd(i * 3) * (1 + .4 * sin(t * 9 + i)), 0, T); g.fill(); } g.restore(); }, a(z, t) { onda(z.r, t / .5, '#ffffff', 18); } };

  // ================================================================ Rayo McQueen: Parada en boxes
  function rueda(r, t, gira) {   // rueda tumbada rodando: se ve la banda de rodadura girar
    const g = ctx; rrect(-r, -r * .56, r * 2, r * 1.12, r * .34); g.fillStyle = '#17181d'; g.fill(); g.strokeStyle = '#050608'; g.lineWidth = 1.8; g.stroke(); g.save(); g.clip(); for (let i = -4; i <= 4; i++) { const x = ((i * r * .5 + gira) % (r * 2.25)); const X = x < -r * 1.1 ? x + r * 2.25 : x; trazo([X, -r * .6, X + r * .16, 0, X, r * .6], 1.7, '#3f444f'); } g.restore(); trazo([-r * .7, -r * .32, r * .7, -r * .32], 1.6, '#7b8494', .6); trazo([-r * .8, r * .4, r * .8, r * .4], 1.8, '#d9202c');
  }
  AIB.nurueda = { draw(b, x, y, a) { const g = ctx; sombra(x + 3, y + 7, b.r * 1.1, b.r * .6, .35); lugar(x, y - 2, a, 1, () => rueda(b.r, b.t, -(b.x * cos(a) + b.y * sin(a)) * .9 % 1000)); }, hit(b, e) { rkSmoke(b.x, b.y, 3, 60); sfx('bounce'); } };
  C.rayo = () => { estado('boxes', .95); P.nuAlt = .95; P.nuA = P.angle; zona('boxes', P.x, P.y, 60, 1.5, { a: P.angle }); sfx('taladrillo'); sfx('bocina'); };
  J.boxes = { mueve() { P.angle = P.nuA; }, fin() {
    heal(P.maxHp * .1); P.bSpd = max(P.bSpd || 0, 1.5); sfx('dash'); const a = P.nuA; for (const [k, s] of [[-.32, -1], [.32, 1], [-1.05, -1], [1.05, 1]]) bulletOut(P.x + cos(a + s * 1.2) * 20, P.y + sin(a + s * 1.2) * 20, a + k, 520, 42 * P.wDmg, { life: 1.4, hitsLeft: 5, r: 11, color: '#1f2937', knock: 44, style: 'nurueda', bounce: true }); tiembla(5);
  }, bajo(Q, t) { sombra(0, 4, 36, 26, .22); } };
  function guido(t) { const { O, D, ball, L } = kit('#4aa3f0', '#1a4f9c'); O('M8 -5.4L21 -5.4L21 -3L8 -3ZM8 3L21 3L21 5.4L8 5.4Z', '#c9d3df', '#111827', 1.3); for (const [x, y] of [[-7, -8.4], [5, -8.4], [-7, 8.4], [5, 8.4]]) { rrect(x - 3.6, y - 2, 7.2, 4, 1.4); ctx.fillStyle = '#15171c'; ctx.fill(); } rrect(-12, -7.6, 21, 15.2, 5); ctx.fillStyle = '#4aa3f0'; ctx.fill(); ctx.strokeStyle = '#0d2347'; ctx.lineWidth = 1.7; ctx.stroke(); O('M-10 -5.6L-3 -5.6L-3 5.6L-10 5.6Z', '#2c79cc', null); O('M0 -6L4.6 -5.4L4.6 5.4L0 6Z', '#eaf6ff', '#0d2347', 1.1); for (const s of [-1, 1]) D(3.2, s * 2.5, 1.5, '#3a2a18', null); L('M-9 -2.4L-4 -2.4M-9 2.4L-4 2.4', '#ffffff', 1.2, .6); }
  V.boxes = {
    s(z, t) { const g = ctx, q = sat((z.life - t) / .35); g.rotate(z.a); g.globalAlpha = q; g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.setLineDash([12, 8]); rrect(-44, -34, 88, 68, 8); g.stroke(); g.setLineDash([]); for (const [x, y] of [[-34, -52], [-14, -56], [34, 54]]) { const k = sal(t / .15); lugar(x, y, 0, k, () => { sombra(3, 4, 13, 12, .35); for (const [r, c] of [[12, '#15171c'], [8.4, '#2c3038'], [5, '#0a0b0e']]) { g.beginPath(); g.arc(0, 0, r, 0, T); g.fillStyle = c; g.fill(); } g.strokeStyle = '#d9202c'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 10, 0, T); g.stroke(); }); } },
    a(z, t) {
      const E = [[17, -27], [17, 27], [-15, 27], [-15, -27]], u = t / .2, i = min(3, floor(u)), g = ctx, A = i ? E[i - 1] : [80, -70], B = E[i], f = sua((u - i) * 1.9), fuera = sat((t - .82) / .35); g.rotate(z.a); let x = A[0] + (B[0] - A[0]) * f, y = A[1] + (B[1] - A[1]) * f; if (i && abs(A[0] - B[0]) > 5) y += (B[1] > 0 ? 14 : -14) * sin(f * PI); else if (i && abs(A[1] - B[1]) > 5) x += 34 * sin(f * PI) * (B[0] > 0 ? 1 : -1); x += -150 * fuera * fuera; y -= 90 * fuera;
      const b = f < 1 && u < 4 ? atan2(B[1] - A[1], B[0] - A[0]) : fuera ? PI + .5 : atan2(-B[1], 0); if (fuera < 1) { g.save(); g.globalAlpha = 1 - fuera; sombra(x + 3, y + 5, 15, 9, .3); lugar(x, y, b, .95, () => guido(t)); g.restore(); }
      if (u < 4 && f >= 1) { const w = [B[0], B[1] * .5]; lugar(w[0], w[1], 0, 1, () => { luz(0, 0, 20, '255,200,90', .9); chispas(9, i * 7 + z.seed, (u - i - .53) * .2 * 2, .22, 230, '#ffd76a', B[1] > 0 ? PI / 2 : -PI / 2, 1.2); }); }
      g.rotate(-z.a); onoma('¡PIT STOP!', 0, -62, 22, '#ffffff', '#c1121f', t - .06, 1, -.06);
    },
  };

  // ================================================================ Impostor: Reunión de emergencia
  function tripulante(c, r) { const { O, E, D } = kit(c, '#000000'); const k = r / 9; ctx.save(); ctx.scale(k, k); O('M-7 -5L-10 -4Q-11.4 0 -10 4L-7 5Z', c, '#0b0d14', 1.5); O('M-7 -5Q-7 -9 0 -9Q7 -9 7 -3L7 4Q7 9 0 9Q-7 9 -7 4Z', c, '#0b0d14', 1.6); O('M1 -6L8 -6Q10.6 -2.6 8 .6L1 .6Q-1.6 -2.6 1 -6Z', '#9fdcf5', '#0b0d14', 1.3); trazo([3, -4, 6.6, -4], 1.5, '#ffffff'); ctx.restore(); }
  const COLS = ['#c51111', '#132ed1', '#117f2d', '#ed54ba', '#ef7d0d', '#f5f557', '#6b2fbb', '#38fedc'];
  C.impostor = () => {
    const p = H.aim(210), L = aiNearest(p.x, p.y, 8, 290).filter(e => !grande(e)), n = L.length, z = zona('mesa', p.x, p.y, 96, 2.5, { n }); sfx('alarma'); let votado = null; for (const e of L) if (!votado || e.hp > votado.hp) votado = e;
    const w = votado ? L.indexOf(votado) : 0; z.w = w; L.forEach((e, i) => { const a = i * T / n - PI / 2; e.stun = max(e.stun || 0, 2.1); da(e, 0, { stun: 2.1 }); const x0 = e.x, y0 = e.y, x = p.x + cos(a) * 82, y = p.y + sin(a) * 82; veces(9, .03, k => { if (!e.dead) { const f = sua((k + 1) / 9); e.x = x0 + (x - x0) * f; e.y = y0 + (y - y0) * f; } }); });
    for (const e of vivos(p.x, p.y, 290)) if (grande(e)) da(e, 60, { stun: .8 });
    if (votado) luego(1.75, () => { if (votado.dead) return; zona('expulsado', votado.x, votado.y, votado.r, 2.1, { tapa: 1, v: votado.type, cola: 1.9 }, votado); sfx('whoosh'); luego(.45, () => { if (!votado.dead) da(votado, 170, { kb: 0 }); }); });
  };
  V.mesa = {
    s(z, t) {
      const g = ctx, k = sal(t / .18) * sat((z.life - t) / .25), { D, E, O, ball } = kit('#6c7a96', '#2c3550'); g.scale(k || .01, k || .01); sombra(5, 9, 58, 56, .4); D(0, 0, 54, '#39435e', '#0b0f1c', 3); D(0, 0, 49, '#56627f', '#222b44', 1.6); g.save(); g.globalAlpha *= .25; g.strokeStyle = '#a9b8d8'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(cos(i * PI / 4) * 49, sin(i * PI / 4) * 49); g.lineTo(-cos(i * PI / 4) * 49, -sin(i * PI / 4) * 49); g.stroke(); } g.restore(); D(0, 0, 21, '#facc15', '#1a1408', 2); for (let i = 0; i < 10; i++) { g.save(); g.rotate(i * T / 10); O('M15 -2.4L20.4 -4.4L20.4 .6L15 2.4Z', '#1a1408', null); g.restore(); } D(0, 0, 14.6, '#3b4256', '#0b0f1c', 1.6); const h = t < .12 ? 1 : .78; ball(0, 0, 11.6 * h, '#ff4a4a', '#9b0f14'); g.globalAlpha *= .5; E(-4, -5, 4, 2, '#ffffff', null, 0, -.6); g.globalAlpha = 1; luz(0, 0, 48, '255,50,50', .35 + .35 * abs(sin(t * 9)));
      for (let i = 0; i < z.n; i++) { const a = i * T / z.n - PI / 2; lugar(cos(a) * 82, sin(a) * 82, a, 1, () => { D(0, 0, 19, '#28304a', '#0b0f1c', 2); D(0, 0, 14, '#3c4767', null); }); }
    },
    a(z, t) {
      const g = ctx, k = sat((z.life - t) / .25); if (t < 1.1) { const q = sat(t / .1) * sat((1.1 - t) / .15); g.globalAlpha = q; g.save(); g.translate(0, -118 + max(0, 150 - z.y + cam.y)); g.rotate(-.03); g.fillStyle = 'rgba(120,8,14,.88)'; g.fillRect(-142, -19, 284, 36); g.fillStyle = '#ff3b3b'; g.fillRect(-142, -21, 284, 3); g.fillRect(-142, 16, 284, 3); letras('REUNIÓN DE EMERGENCIA', 0, 0, 21, '#ffffff', '#2a0306'); g.restore(); g.globalAlpha = 1; }
      if (!z.n) return; const a = z.w * T / z.n - PI / 2, vx = cos(a) * 82, vy = sin(a) * 82 - 32, m = min(6, z.n + 1);   // los votos vuelan al señalado
      for (let i = 0; i < m; i++) { const u = sat((t - .55 - i * .15) / .25); if (u <= 0) continue; const b = ((z.w + i + 1) % z.n) * T / z.n - PI / 2, x0 = cos(b) * 60, y0 = sin(b) * 60, x = vx + (i - (m - 1) / 2) * 13, e = sua(u); g.globalAlpha = k; lugar(x0 + (x - x0) * e, y0 + (vy - y0) * e - 34 * sin(e * PI), 0, 1, () => tripulante(COLS[(i + z.seed) % 8], 7.4)); } g.globalAlpha = 1;
    },
  };
  V.expulsado = { a(z, t) {   // ventanilla al espacio: el votado cruza girando y sale el cartel
    const g = ctx, q = min(sat(t / .12), sat((z.life - t) / .25)), W = 292, A = 84, sx = z.x - cam.x, sy = z.y - cam.y - 78; g.translate(clamp(sx, 156, max(156, VW - 156)) - sx, -78 + max(0, 54 - sy)); g.globalAlpha = q; g.scale(1, .2 + .8 * sal(t / .14)); rrect(-W / 2, -A / 2, W, A, 10); g.fillStyle = '#030409'; g.fill(); g.strokeStyle = '#8b97b5'; g.lineWidth = 2.4; g.stroke(); g.save(); g.clip();
    for (let i = 0; i < 40; i++) { const v = 30 + 90 * sd(i * 3), x = ((sd(i) * W + t * v) % W) - W / 2; g.fillStyle = '#ffffff'; g.globalAlpha = q * (.3 + .7 * sd(i * 7)); g.fillRect(x, (sd(i * 5) - .5) * A, 1 + 1.4 * sd(i * 11), 1.4); } g.globalAlpha = q;
    const u = t / 1.9, x = -W / 2 - 24 + (W + 48) * u; if (ETYPES[z.v]) { const r = min(17, z.r), s = enemySprite(z.v, r, false, 0); lugar(x, -13, t * 5, 1, () => g.drawImage(s.cv, -s.S / 2, -s.S / 2, s.S, s.S)); }
    const nom = (ETYPES[z.v]?.name || 'Ese'), s = `${nom} no era el Impostor.`, n = floor(sat((t - .3) / .8) * s.length); g.font = '700 13px "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.fillText(s.slice(0, n), 0, 26); g.restore();
  } };

  // ================================================================ Jay: Caza Storm
  C.jay = () => { const a = P.angle, p = H.aim(330); zona('caza', p.x - cos(a) * 760, p.y - sin(a) * 760, 60, 1.5, { mv: 1, a, tocados: new Set(), ac: 0 }); pose('call', .8, .3); sfx('jet'); };
  V.caza = {
    p(z, dt) {
      const v = 1060; z.x += cos(z.a) * v * dt; z.y += sin(z.a) * v * dt; z.ac += v * dt; if (z.t < .28 || z.t > 1.22 || z.ac < 62) return; z.ac = 0; z.kick = 1; const l = (z.lado = -(z.lado || 1)) * 24, x = z.x - sin(z.a) * l, y = z.y + cos(z.a) * l; if (x < 0 || y < 0 || x > WORLD.w || y > WORLD.h) return;
      zona('descarga', x, y, 66, .6); for (const e of vivos(x, y, 66)) if (!z.tocados.has(e)) { z.tocados.add(e); da(e, 60, { kb: 26, stun: .45 }, x, y); } sfx('zap'); tiembla(4);
    },
    s(z, t) { ctx.translate(26, 74); ctx.rotate(z.a - PI / 2); ctx.globalAlpha = .3; ctx.fillStyle = '#05060c'; ctx.beginPath(); ctx.moveTo(0, 46); ctx.lineTo(10, 8); ctx.lineTo(52, -26); ctx.lineTo(12, -30); ctx.lineTo(0, -40); ctx.lineTo(-12, -30); ctx.lineTo(-52, -26); ctx.lineTo(-10, 8); ctx.closePath(); ctx.fill(); },
    a(z, t) {
      const g = ctx, { V: F, O, L, D, E, two } = kit('#2f7bff', '#103a94'); g.rotate(z.a); for (const s of [-1, 1]) { const l = 62 + 16 * sin(t * 50 + s); add(() => { cinta([-32, s * 7, -32 - l * .5, s * 7, -32 - l, s * 7], u => 13 * (1 - u) + .5, 'rgba(70,150,255,.8)'); }); cinta([-32, s * 7, -32 - l * .3, s * 7, -32 - l * .6, s * 7], u => 6 * (1 - u) + .4, '#f2f9ff'); trazo([-30, s * 50, -150, s * 50], 2, '#e4f1ff', .5); } g.rotate(-PI / 2); g.scale(1.12, 1.12);
      two(() => { O('M7 12L49 -22L50 -30L34 -26L9 -24Z', '#1f5fe0', '#07183f', 2); O('M20 -1L49 -22L50 -30L44 -28Z', '#dfe8f5', '#07183f', 1.4); O('M13 -6L30 -18L26 -21L12 -15Z', '#ffd23f', null); O('M31 -14L37 -19L34 -19L38 -25L29 -18.5L32.6 -18.6Z', '#fff7c4', '#07183f', .8); O('M46 -20L49 4L52 -20Z', '#dfe8f5', '#07183f', 1.3); O('M4 -24L15 -40L16 -32L8 -22Z', '#1748b8', '#07183f', 1.6); D(7, -29, 4.6, '#2b3446', '#07183f', 1.4); D(7, -30, 2.7, '#9fd4ff', null); });
      F('M0 48Q6 34 7.4 16L9 -12L6 -30L-6 -30L-9 -12L-7.4 16Q-6 34 0 48Z', '#3f8bff', '#1546ad', -3, 10, 34, 2); O('M0 27Q5 20 4.6 8L-4.6 8Q-5 20 0 27Z', '#0d1b38', '#07183f', 1.4); O('M-2.6 20Q-3.4 14 -3 10L-1 10Q-1.4 16 -1 21Z', '#a9dcff', null); L('M0 4L0 -26', '#ffd23f', 2.4, 1); L('M0 46L0 32', '#ffd23f', 2, 1); if (z.kick > 0) { g.scale(1 / 1.12, 1 / 1.12); luz(0, 0, 80, '120,190,255', z.kick * .8); }
    },
  };
  V.descarga = { s(z, t, f) { grietas(z.r * .8, z.seed, 1 - f, '#7cc0ff', 1 - f); onda(z.r, f * 1.5, '#cfe8ff', 9); }, a(z, t) { if (t < .26) { const q = 1 - t / .26, x = -26, y = -300; chispazo(x, y, 0, 0, z.seed, 26, '#4ba3ff', 4.2 * q + .6); if (!pocos()) chispazo(x * .4, y * .55, 24, 6, z.seed + 9, 16, '#4ba3ff', 2 * q); luz(0, 0, z.r * 1.1, '130,200,255', q); } chispas(9, z.seed, t, .5, 250, '#ffe45c'); } };
})();
