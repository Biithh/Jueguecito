'use strict';
// Arnés común de las pruebas de la alfa. Sirve la carpeta, abre un perfil desechable y para el bucle real: el tiempo solo avanza con `tick`.
// Opciones comunes de línea de órdenes: --raiz CARPETA (otra copia del repositorio), --movil, --ver
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const RAIZ = path.resolve(arg('raiz', path.join(__dirname, '..', '..')));
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg' };
function sirve() {
  return new Promise(ok => { const s = http.createServer((q, r) => {
    const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(RAIZ)) { r.writeHead(403); return r.end(); }
    fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPO[path.extname(f)] || 'application/octet-stream' }); r.end(b); });
  }).listen(0, '127.0.0.1', () => ok(s)); });
}
async function abre(o = {}) {
  const srv = await sirve(), url = `http://127.0.0.1:${srv.address().port}/alfa/index.html`;
  const nav = await chromium.launch({ headless: !arg('ver', false), args: ['--mute-audio'] });
  const movil = o.movil || arg('movil', false);
  const ctx = await nav.newContext(movil ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: o.w || 1280, height: o.h || 720 } });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  const errores = [];
  async function pagina(ls) {
    const p = await ctx.newPage();
    p.on('pageerror', e => errores.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load/.test(m.text())) errores.push(m.text()); });
    await p.addInitScript(ls => { for (const k in ls) if (localStorage.getItem(k) === null) localStorage.setItem(k, ls[k]); },
      Object.assign({ asedio_ver: '3', asedio_tuto: '1', asedio_todos: '1' }, o.ls, ls));
    await p.goto(url); await p.waitForFunction(() => window.__asedio);
    return p;
  }
  const p = await pagina();
  return { p, pagina, ctx, nav, srv, url, errores, cierra: async () => { await nav.close(); srv.close(); } };
}
// empieza una partida tranquila: sin oleadas ni sucesos, con el bucle real parado (o.vivo lo deja en marcha)
async function partida(p, id, mapa, o = {}) {
  await p.evaluate(({ id, mapa, o }) => {
    const a = window.__asedio, i = a.chars.indexOf(id); if (i < 0) throw new Error('No existe ' + id);
    if (!o.vivo && !window._raf) { window._raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; }
    if (o.semilla) { let s = o.semilla; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    a.newGame(i, mapa); const g = a.game;
    if (!o.oleadas) { g.spawnT = 1e9; g.phaseT = 1e9; g.evT = 1e9; g.crackT = 1e9; g.geyT = 1e9; g.lspT = 1e9; a.P.regen = 0; }
    if (a.state !== 'playing' || a.biome !== mapa) throw new Error(`Se esperaba ${mapa}, hay ${a.biome} (${a.state})`);
  }, { id, mapa, o });
  await p.waitForTimeout(30);
}
// avanza con las teclas dadas y devuelve una muestra por paso
async function anda(p, teclas, seg, o = {}) {
  for (const t of teclas) await p.keyboard.down(t);
  const r = await p.evaluate(({ seg, render, limpia }) => {
    const a = window.__asedio, S = []; const n = Math.round(seg * 60), R = window.render;
    if (!render) window.render = () => {};
    try { for (let i = 0; i < n; i++) { const P = a.P, x = P.x, y = P.y, w = P.wet || 0; if (limpia) for (const e of a.enemies) e.dead = true;
      a.tick(1 / 60); S.push({ t: a.game.t, x: P.x, y: P.y, v: Math.hypot(P.x - x, P.y - y) * 60, wet0: w, wet: P.wet || 0, liq: (a.game.liquids || []).length, tierra: a.biome === 'namek' ? onIsland(P.x, P.y) : undefined, vm: a.withPlayer(P, () => moveSpeed()) }); } }
    finally { window.render = R; }
    return S;
  }, { seg, render: !!o.render, limpia: o.limpia !== false });
  if (!o.sigue) for (const t of teclas) await p.keyboard.up(t);
  return r;
}
const pon = (p, x, y) => p.evaluate(([x, y]) => { const P = window.__asedio.P; P.x = x; P.y = y; }, [x, y]);
let fallos = 0;
function comprueba(nombre, ok, dato) { if (!ok) fallos++; console.log(`${ok ? '  bien ' : '  FALLA'} ${nombre}${dato === undefined ? '' : ' · ' + dato}`); return ok; }
const acaba = async e => { if (e.errores.length) { fallos++; console.log('  errores de consola:', [...new Set(e.errores)].slice(0, 5)); } await e.cierra(); console.log(fallos ? `${fallos} fallos` : 'Todo bien'); process.exit(fallos ? 1 : 0); };
module.exports = { abre, partida, anda, pon, comprueba, acaba, arg, RAIZ };
