'use strict';
// Graba la mezcla real del juego (a tiempo real, sin dibujar) y cuenta por familia lo pedido, lo que suena, lo descartado y las repeticiones seguidas.
// node pruebas/sonido.js --escena aire,acierto --id escopetera --salida CARPETA [--raiz OTRA_COPIA] [--seg 6] [--estilo clasico]
// Las medidas (niveles, bandas) ayudan a comparar; no dicen si algo suena bien: para eso están los WAV.
const fs = require('fs'), path = require('path'); const { abre, partida, arg } = require('./base');
const dentro = () => {
  const LG = window.LG = { on: 0, ped: {}, son: {}, des: {}, rep: 0, var: {}, tonos: 0, ruidos: 0, cu: {} }, mas = (o, k) => { if (LG.on) o[k] = (o[k] || 0) + 1; };
  const s0 = window.sfx; window.sfx = (t, a) => { mas(LG.ped, t); LG.cu = t; const n = LG.son.__ || 0; LG.dentro = 0; s0(t, a); if (!LG.dentro) mas(LG.des, t); LG.cu = ''; };
  const t0 = window.tone, n0 = window.noiseBurst; window.tone = (...a) => { LG.dentro = 1; if (LG.on) LG.tonos++; return t0(...a); }; window.noiseBurst = (...a) => { LG.dentro = 1; if (LG.on) LG.ruidos++; return n0(...a); };
  const B = AudioBufferSourceNode.prototype, st = B.start; B.start = function (...a) { if (this.buffer && this.buffer.duration < 8) { LG.dentro = 1; for (const n in AU_BUF) { const i = AU_BUF[n].indexOf(this.buffer); if (i >= 0) { mas(LG.son, n); if (LG.on && AU_BUF[n].length > 1 && LG.var[n] === i) LG.rep++; LG.var[n] = i; break; } } } return st.apply(this, a); };
  window.graba = async seg => {   // engancha un grabador a la salida del compresor
    const a = SFX.ctx, d = AudioNode.prototype.connect, sp = a.createScriptProcessor(4096, 2, 2), L = []; window._mez.connect(sp); sp.connect(a.destination); LG.on = 1; sp.onaudioprocess = e => { L.push(new Float32Array(e.inputBuffer.getChannelData(0)), new Float32Array(e.inputBuffer.getChannelData(1))); };
    const t = a.currentTime; while (a.currentTime - t < seg) await new Promise(r => setTimeout(r, 40)); LG.on = 0; sp.disconnect(); const n = L.length / 2 * 4096, o = new Int16Array(n * 2); let k = 0; for (let i = 0; i < L.length; i += 2) for (let j = 0; j < 4096; j++) { o[k++] = Math.max(-1, Math.min(1, L[i][j])) * 32767; o[k++] = Math.max(-1, Math.min(1, L[i + 1][j])) * 32767; }
    let b = ''; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 32768) b += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(b);
  };
  const co = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...r) { if (this instanceof DynamicsCompressorNode && d === this.context.destination) window._mez = this; return co.call(this, d, ...r); };
};
const ESC = {   // prepara la escena; después corre a 60 por segundo
  silencio: () => {}, aire: () => { mouse.down = true; },
  acierto: () => { P.autoAim = true; mouse.down = true; window._cada = () => { P.hp = P.maxHp; while (enemies.length < 9) { const a = Math.random() * 6.28; spawnEnemy('zombi', { x: P.x + Math.cos(a) * 150, y: P.y + Math.sin(a) * 150 }); } }; },
  bajas: () => { let n = 0; window._cada = i => { if (i % 5 === 0) { const e = spawnEnemy('zombi', { x: P.x + 180, y: P.y + (n++ % 5) * 30 - 60 }); damageEnemy(e, 9999); } }; },
  gemas: () => { window._cada = i => { if (i % 4 === 0) gems.push({ x: P.x + 60, y: P.y + 20, v: 1, pull: true }); }; },
  ulti: () => { P.autoAim = true; mouse.down = true; P.ult = 1; __asedio.useUlt(); ESCENAS.acierto(); },
  habilidad: () => { P.autoAim = true; const f = i => { if (i % 90 === 0) { P.abCd = 0; __asedio.useAbility(); } }; ESCENAS.acierto(); mouse.down = false; const c = window._cada; window._cada = i => { c(i); f(i); }; },
  segunda: () => { P.evoSec = true; P.autoAim = true; ESCENAS.acierto(); mouse.down = false; const c = window._cada; window._cada = i => { c(i); if (i % 120 === 0) { P.secCd = 0; useSecond(); } }; },
  jefe: () => { ESCENAS.acierto(); __asedio.startBoss(); window._cada = () => { P.hp = P.maxHp; game.boss.hp = game.boss.maxHp; }; },
  todo: () => { ESCENAS.acierto(); const c = window._cada; window._cada = i => { c(i); if (i % 200 === 40) { P.abCd = 0; __asedio.useAbility(); } if (i === 150) { P.ult = 1; __asedio.useUlt(); } if (i % 4 === 0) gems.push({ x: P.x + 60, y: P.y + 20, v: 1, pull: true }); if (i % 240 === 100) hurt(3); }; },
};
(async () => {
  const e = await abre(), p = e.p, dir = String(arg('salida', '/tmp')), seg = +arg('seg', 6), est = arg('estilo', ''); fs.mkdirSync(dir, { recursive: true }); await p.evaluate(dentro);
  await p.evaluate(E => { window.ESCENAS = {}; for (const k in E) ESCENAS[k] = eval('(' + E[k] + ')'); }, Object.fromEntries(Object.entries(ESC).map(([k, f]) => [k, String(f)])));
  for (const id of String(arg('id', 'escopetera')).split(',')) for (const esc of String(arg('escena', 'aire,acierto')).split(',')) {
    await partida(p, id, String(arg('mapa', 'bosque')), { semilla: 5 }); await p.evaluate(est => { if (est) OPT.snd = est; window._cada = null; mouse.down = false; audio(); auSalida(SFX.ctx); }, est);
    if (!arg('frio', false)) await p.evaluate(async () => { const T = auNombres().R; for (const n of [...new Set([P.c.sound, AU_PROPIO[P.c.id], AU_MAT[P.c.id], 'punch', 'hit', 'kill', 'hurt', 'boom', 'pickup', 'gem', 'coin', 'magic', 'dash', 'zap', 'level', ...Object.keys(T)])].filter(Boolean).slice(0, 400)) for (let k = 0; k < 3; k++) { auPide(n); if (k) await new Promise(r => setTimeout(r, 1)); } const t = performance.now(); while (AU_PIDE.size && performance.now() - t < 25000) await new Promise(r => setTimeout(r, 100)); });
    const b = await p.evaluate(async ([esc, seg]) => { Object.assign(LG, { ped: {}, son: {}, des: {}, rep: 0, var: {}, tonos: 0, ruidos: 0 }); window.render = () => {}; ESCENAS[esc](); let i = 0, t0 = performance.now(), n = 0; const h = setInterval(() => { const m = Math.floor((performance.now() - t0) / 1000 * 60); while (n < m && n < 1e5) { if (window._cada) window._cada(i++); __asedio.tick(1 / 60); n++; } }, 8); const b = await graba(seg); clearInterval(h); const L = Object.assign({}, LG); delete L.cu; return [b, L, SFX.ctx.sampleRate]; }, [esc, seg]);
    const pcm = Buffer.from(b[0], 'base64'), H = Buffer.alloc(44); H.write('RIFF', 0); H.writeUInt32LE(36 + pcm.length, 4); H.write('WAVEfmt ', 8); H.writeUInt32LE(16, 16); H.writeUInt16LE(1, 20); H.writeUInt16LE(2, 22); H.writeUInt32LE(b[2], 24); H.writeUInt32LE(b[2] * 4, 28); H.writeUInt16LE(4, 32); H.writeUInt16LE(16, 34); H.write('data', 36); H.writeUInt32LE(pcm.length, 40);
    fs.writeFileSync(path.join(dir, `${id}-${esc}.wav`), Buffer.concat([H, pcm])); const L = b[1], f = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 9).map(q => q.join(' ')).join(', '), s = o => Object.values(o).reduce((a, c) => a + c, 0);
    console.log(`${id} · ${esc}: pedidos ${s(L.ped)} (${f(L.ped)}) · suenan ${s(L.son)} (${f(L.son)}) · descartados ${s(L.des)} (${f(L.des)}) · misma variante seguida ${L.rep} · tonos sueltos ${L.tonos}, ruidos sueltos ${L.ruidos}`);
  }
  if (e.errores.length) console.log('ERRORES', e.errores.slice(0, 5)); await e.cierra(); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
