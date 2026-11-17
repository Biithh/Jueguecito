#!/usr/bin/env node
'use strict';
// =============================================================================================================
// Herramienta común de grabación y medición de Asedio.
//
//   node herramientas/grabar.js <guion.js> [opciones] [--clave valor ...para el guion]
//
// Sirve la carpeta del juego con un servidor propio, abre Chromium (Playwright) con el reloj controlado y
// ejecuta el guion: module.exports = async (g) => { ... }   (g = objeto de ayuda, ver LEEME.md)
//
// Opciones:
//   --salida DIR          carpeta de salida (por defecto progreso/pruebas/rondas/<nombre del guion>)
//   --movil               ventana de móvil apaisado (844x390, táctil)
//   --ancho N --alto N    tamaño de ventana (por defecto 1280x720)
//   --dpr N               densidad de píxeles (por defecto 1)
//   --dev                 activa el modo developer (asedio_dev = '1')
//   --fx bajo|alto        ajuste de efectos (asedio_opciones.fx)
//   --semilla N           semilla de Math.random (por defecto 1; 0 = aleatorio de verdad)
//   --permitir-errores    no falla si hay errores en la consola
//   --con-carteles        deja salir «Nuevo en el bestiario» y «¡Logro conseguido!» (por defecto se dan por vistos)
//   --ver                 muestra el navegador (necesita pantalla)
// =============================================================================================================
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const RAIZ = path.resolve(__dirname, '..');
const MONTAR = path.join(__dirname, 'montar.py');
const T0 = new Date('2026-01-01T12:00:00Z').getTime();

// ------------------------------------------------------------------------------------------- argumentos
function leerArgs(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2), v = argv[i + 1];
      if (v === undefined || v.startsWith('--')) o[k] = true; else { o[k] = v; i++; }
    } else o._.push(a);
  }
  return o;
}

// ------------------------------------------------------------------------------------------- servidor estático
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.gif': 'image/gif', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };
function servir(raiz) {
  return new Promise(res => {
    const srv = http.createServer((req, resp) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(raiz, path.normalize(p));
      if (!f.startsWith(raiz)) { resp.writeHead(403); resp.end(); return; }
      fs.readFile(f, (err, data) => {
        if (err) { resp.writeHead(404); resp.end('no existe'); return; }
        resp.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        resp.end(data);
      });
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

// ------------------------------------------------------------------------------------------- ayudante dentro de la página
// Se inyecta como <script> clásico al final, así ve todas las variables globales del juego (P, me, mouse, cam...).
// Todo va dentro de window.__grab para no chocar con nombres del juego.
const AYUDANTE_PAGINA = String.raw`
window.__grab = (() => {
  const CTL = new WeakMap();
  const ctl = Q => { let c = CTL.get(Q); if (!c) { c = { aim: null, fire: false, god: false, nocd: false, tapT: 0 }; CTL.set(Q, c); } return c; };
  const H = { avisos: [] };
  const pl = j => (j && typeof j === 'object') ? j : (players[j || 0] || me);
  const vivo = e => e && !e.dead && enemies.includes(e);
  function punto(c) {
    const a = c.aim; if (!a) return null;
    if (a.mob) {
      if (!vivo(a.mob)) { let b = null, bd = Infinity; for (const e of enemies) { if (e.dead) continue; const d = (e.x - a.lx) ** 2 + (e.y - a.ly) ** 2; if (d < bd) { bd = d; b = e; } } if (b) a.mob = b; else return { x: a.lx, y: a.ly }; }
      a.lx = a.mob.x; a.ly = a.mob.y; return { x: a.mob.x, y: a.mob.y };
    }
    if (a.rel) return { x: a.Q.x + a.dx, y: a.Q.y + a.dy };
    return { x: a.x, y: a.y };
  }
  // antes de cada update(): apuntado fijo, disparo, inmortal, sin esperas
  function antes() {
    for (const Q of players) {
      const c = CTL.get(Q); if (!c) continue;
      const m = Q.inp ? Q.inp.mouse : mouse;
      const pt = punto(c);
      if (pt) {
        Q.autoAim = false;
        if (Q.inp) { Q.inp.aimX = pt.x; Q.inp.aimY = pt.y; }
        else { mouse.x = mouse.rx = pt.x - cam.x; mouse.y = mouse.ry = pt.y - cam.y; }
      }
      if (c.fire) {
        m.down = true;
        if (game.t >= c.tapT) { c.tapT = game.t + 0.3; m.tap = 0.25; if (Q.c.kind === 'strum') { m.strumTap = true; m.tapTime = game.t; } }
      } else { m.down = false; m.tap = 0; m.strumTap = false; }   // en el móvil el juego dispara solo: así solo se ataca cuando lo pide el guion
      if (c.god) { if (Q.hp < Q.maxHp) Q.hp = Q.maxHp; Q.dead = false; }
      if (c.nocd) { Q.abCd = 0; Q.secCd = 0; if (Q.evoAbCd) Q.evoAbCd = 0; }
      if (c.soltarEn !== undefined && game.t >= c.soltarEn) { c.soltarEn = undefined; conJ(Q, () => releaseAbility()); }   // habilidad mantenida
    }
  }
  const updateOriginal = update;
  update = function (dt) { try { antes(); } catch (err) { console.error(err); } return updateOriginal(dt); };
  // si aparece la pantalla de mejoras, se cierra sola (si no, el juego se queda parado)
  const frameOriginal = frame;
  frame = function (now, manual) {
    if (state === 'levelup' && H.sinMejoras !== false) { for (const Q of players) Q.choices = null; showOverlay(null); state = 'playing'; H.avisos.push('Se cerró una pantalla de subir de nivel'); }
    return frameOriginal(now, manual);
  };

  // sin experiencia: matar mobs no sube de nivel (si no, salen avisos de mejoras y la pantalla de elegir)
  H.sinXp = true;
  const gainXpOriginal = gainXp;
  gainXp = function (v) { if (H.sinXp) return; return gainXpOriginal(v); };
  H.subirNivel = n => { for (let k = 0; k < (n || 1); k++) gainXpOriginal(P.xpNext - P.xp + 0.01); };
  // sin carteles de «Nuevo en el bestiario» ni «¡Logro conseguido!» (se dan por vistos en este navegador de pruebas)
  H.sinCarteles = () => {
    const B = {}; for (const k of Object.keys(BESTIARY)) B[k] = 1; store('asedio_bestia', JSON.stringify(B));
    const L = {}; for (const a of ACH) L[a.id] = 1; store('asedio_logros', JSON.stringify(L));
  };

  H.charIdx = id => { const i = CHARS.findIndex(c => c.id === id); if (i < 0) throw new Error('No existe el personaje "' + id + '". Ids: ' + CHARS.map(c => c.id).join(', ')); return i; };
  H.empezar = (id, o) => {
    o = o || {};
    const i = H.charIdx(id);
    curMode = o.modo || 'lab';
    const mapaAntes = OPT.map; if (o.mapa) OPT.map = o.mapa;
    if (o.mapa && !BIOMES[o.mapa]) throw new Error('No existe el mapa "' + o.mapa + '". Mapas: ' + Object.keys(BIOMES).filter(k => k !== 'base').join(', '));
    newGame(i);
    OPT.map = mapaAntes;
    if (state !== 'playing') throw new Error('No se pudo empezar la partida (¿personaje bloqueado? usa asedio_todos)');
    if (o.limpio !== false) { game.banner = 0; enemies = []; ebullets = []; }
    if (curMode === 'lab') { LAB.god = false; LAB.hold = false; LAB.nocd = false; const lp = document.getElementById('labPanel'); if (lp) lp.style.display = 'none'; }
    return { id, idx: i, x: P.x, y: P.y, mapa: curBiome, modo: game.mode, movil: MOBILE, VW, VH, ZOOM, DPR };
  };
  H.jugador2 = (id, o) => {
    o = o || {};
    const c = CHARS[H.charIdx(id)];
    const G2 = makePlayer(c, clamp(me.x + (o.dx ?? 90), 30, WORLD.w - 30), clamp(me.y + (o.dy ?? 0), 30, WORLD.h - 30));
    G2.idx = players.length; initPlayerExtras(G2);
    G2.inp = { keys: new Set(), tapped: new Set(), mouse: { x: 0, y: 0, rx: 0, ry: 0, down: false, tap: 0, strumTap: false, tapTime: 0 }, aimX: G2.x + 100, aimY: G2.y };
    G2.view = { x: G2.x - VW / 2, y: G2.y - VH / 2, w: VW, h: VH };
    G2.level = me.level; G2.xpNext = xpFor(G2.level); G2.hurtCd = 2;
    players = players.concat([G2]);
    return players.length - 1;
  };
  H.inmortal = (j, on) => { const Q = pl(j); ctl(Q).god = on !== false; if (game.mode === 'lab') LAB.god = on !== false; Q.hp = Q.maxHp; };
  H.sinEsperas = (j, on) => { ctl(pl(j)).nocd = on !== false; };
  H.mob = (tipo, dx, dy, o) => {
    o = o || {};
    if (!ETYPES[tipo]) throw new Error('No existe el mob "' + tipo + '". Tipos: ' + Object.keys(ETYPES).join(', '));
    const Q = pl(o.j);
    const e = spawnEnemy(tipo, { x: clamp(Q.x + dx, 40, WORLD.w - 40), y: clamp(Q.y + dy, 40, WORLD.h - 40) });
    if (!e) return -1;
    if (o.xp !== true) { e.xp = 0; e.coin = 0; }
    if (o.vida) { e.hp = e.maxHp = o.vida; }
    if (o.quieto) { e.labSp = e.speed; e.speed = 0; }
    return enemies.indexOf(e);
  };
  H.anillo = (tipo, n, radio, o) => {
    o = o || {}; const out = [], a0 = o.angulo || 0;
    for (let k = 0; k < n; k++) { const a = a0 + k * Math.PI * 2 / n, r = radio * (o.irregular ? 0.75 + 0.5 * Math.random() : 1); out.push(H.mob(tipo, Math.cos(a) * r, Math.sin(a) * r, o)); }
    return out;
  };
  H.quietos = on => { if (typeof labHold === 'function' && game.mode === 'lab') labHold(on !== false); else for (const e of enemies) { if (on !== false) { if (e.labSp === undefined) { e.labSp = e.speed; e.speed = 0; } } else if (e.labSp !== undefined) { e.speed = e.labSp; delete e.labSp; } } };
  H.borrarMobs = () => { enemies = []; ebullets = []; game.boss = null; };
  H.apuntar = (j, x, y) => { const Q = pl(j); ctl(Q).aim = { x, y }; Q.autoAim = false; antes(); };
  H.apuntarRel = (j, dx, dy) => { const Q = pl(j); ctl(Q).aim = { rel: true, Q, dx, dy }; Q.autoAim = false; antes(); };
  H.apuntarMob = (j, i) => {
    const Q = pl(j); let e = null;
    if (i === undefined || i === 'cercano') { let bd = Infinity; for (const m of enemies) { if (m.dead) continue; const d = (m.x - Q.x) ** 2 + (m.y - Q.y) ** 2; if (d < bd) { bd = d; e = m; } } }
    else e = enemies[i];
    if (!e) throw new Error('No hay mob al que apuntar');
    ctl(Q).aim = { mob: e, lx: e.x, ly: e.y }; Q.autoAim = false; antes();
    return enemies.indexOf(e);
  };
  H.soltarApuntado = j => { ctl(pl(j)).aim = null; };
  H.disparar = (j, on) => { const Q = pl(j), c = ctl(Q); c.fire = on !== false; c.tapT = 0; if (on === false) { const m = Q.inp ? Q.inp.mouse : mouse; m.down = false; } };
  const conJ = (Q, fn) => (Q === me && !Q.inp) ? asP(Q, fn) : withPlayer(Q, fn);
  const aimAng = Q => { const pt = punto(ctl(Q)); if (pt && !Q.autoAim) Q.angle = Math.atan2(pt.y - Q.y, pt.x - Q.x); };
  const HOLD = Q => !!(Q.kiCharge || Q.spinCharge || Q.forgeHold || Q.diveHold || Q.web || Q.inhale || Q.building || Q.projPlan);
  // se pulsa la habilidad; si es de mantener (carga, aspirar, construir...) se suelta sola a los «mantener» ms
  H.habilidad = (j, mantener) => {
    const Q = pl(j), antesAb = stats.abilities, cd0 = Q.abCd || 0; aimAng(Q);
    conJ(Q, () => useAbility());
    const hold = HOLD(Q);
    if (hold || mantener) ctl(Q).soltarEn = game.t + (mantener || 1200) / 1000; else conJ(Q, () => releaseAbility());
    return { mantener: hold, lanzada: stats.abilities > antesAb || (Q.abCd || 0) > cd0, abCd: Q.abCd || 0 };
  };
  H.contadores = j => { const Q = pl(j); return { habilidades: stats.abilities, ultis: stats.ults, danio: Math.round(stats.damage || 0), disparos: stats.shots, abCd: Q.abCd || 0, secCd: Q.secCd || 0, ult: Q.ult }; };
  H.soltar = j => { const Q = pl(j); conJ(Q, () => releaseAbility()); return { abCd: Q.abCd || 0 }; };
  H.evolucionar = (j, cuales) => {
    const Q = pl(j), hechas = [];
    for (const k of cuales) {
      const id = k === 'leg' ? null : 'evo_' + k;
      const p = (Q.perks || []).find(q => id ? q.id === id : q.tier === 3);
      if (!p) { H.avisos.push(Q.c.id + ' no tiene la evolución ' + k); continue; }
      if ((Q.perkLv[p.id] || 0) >= p.max) continue;
      conJ(Q, () => p.apply()); Q.perkLv[p.id] = (Q.perkLv[p.id] || 0) + 1; hechas.push(p.name);
    }
    return hechas;
  };
  H.tieneSegunda = j => { const Q = pl(j); return !!(Q.fusKind || ['espina', 'paragon', 'thanos'].includes(Q.c.id) || (EVO[Q.c.id] && EVO[Q.c.id].sec)); };
  H.segunda = j => {
    const Q = pl(j); aimAng(Q);
    if (EVO[Q.c.id] && EVO[Q.c.id].sec && !Q.evoSec) H.evolucionar(Q, ['sec']);
    Q.secCd = 0; const t0 = Q.secCd;
    conJ(Q, () => useSecond());
    return { lanzada: (Q.secCd || 0) > t0, nombre: EVO[Q.c.id] && EVO[Q.c.id].sec ? EVO[Q.c.id].sec[0] : null };
  };
  H.ulti = j => {
    const Q = pl(j), u0 = stats.ults; aimAng(Q); Q.ult = 1;
    conJ(Q, () => useUlt());
    return { lanzada: Q.ult < 1, gesto: Q.animLock || 0, nombre: Q.c.ult.name, ults: stats.ults - u0 };
  };
  H.info = () => ({ state, t: game && game.t, x: P && P.x, y: P && P.y, hp: P && P.hp, mobs: enemies.filter(e => !e.dead).length, zonas: zones.length, particulas: particles.length, jugadores: players.length, cam: { x: cam.x, y: cam.y }, VW, VH, ZOOM, DPR, MOBILE, fx: OPT.fx });
  // rectángulo del mundo -> rectángulo en píxeles del lienzo
  function rectLienzo(r) {
    if (!r) return null;
    let cx, cy;
    if (r.x !== undefined && r.cx === undefined) { cx = r.x + r.ancho / 2; cy = r.y + r.alto / 2; }
    else if (r.cx !== undefined) { cx = r.cx; cy = r.cy; }
    else { const Q = pl(r.j); cx = Q.x + (r.dx || 0); cy = Q.y + (r.dy || 0); }
    const w = r.ancho || (r.radio ? r.radio * 2 : 600), h = r.alto || (r.radio ? r.radio * 2 : 600), k = DPR * ZOOM;
    return { sx: Math.round((cx - w / 2 - cam.x) * k), sy: Math.round((cy - h / 2 - cam.y) * k), sw: Math.round(w * k), sh: Math.round(h * k) };
  }
  let tmp = null;
  H.captura = recorte => {
    const cv = document.getElementById('c');
    const R = rectLienzo(recorte);
    if (!R) return cv.toDataURL('image/png');
    if (!tmp) tmp = document.createElement('canvas');
    tmp.width = R.sw; tmp.height = R.sh;
    const g = tmp.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, R.sw, R.sh);
    g.drawImage(cv, R.sx, R.sy, R.sw, R.sh, 0, 0, R.sw, R.sh);
    return tmp.toDataURL('image/png');
  };
  // método de NOTAS-REY-HIELO.md punto 4: render() + getImageData, mediana de n (con reloj real)
  H.medir = n => {
    n = n || 21;
    const c = document.getElementById('c').getContext('2d'), v = [], now = window.__relojReal;
    for (let k = 0; k < n; k++) { const s = now(); render(); c.getImageData(0, 0, 1, 1); v.push(now() - s); }
    v.sort((a, b) => a - b);
    return { mediana: v[Math.floor(n / 2)], min: v[0], max: v[n - 1], n, mobs: enemies.filter(e => !e.dead).length, zonas: zones.length, particulas: particles.length };
  };
  return H;
})();
`;

// ------------------------------------------------------------------------------------------- ayuda de Python
function montar(args) {
  try { return execFileSync('python3', [MONTAR, ...args.map(String)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
  catch (err) { throw new Error('montar.py falló: ' + (err.stderr || err.message)); }
}
function opcionesPy(o) {
  const out = [];
  for (const [k, v] of Object.entries(o || {})) { if (v === undefined || v === null || v === false) continue; out.push('--' + k); if (v !== true) out.push(Array.isArray(v) ? v.join(',') : v); }
  return out;
}

// ------------------------------------------------------------------------------------------- principal
async function main() {
  const A = leerArgs(process.argv.slice(2));
  const guionRuta = A._[0];
  if (!guionRuta || A.ayuda || A.help) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(2, 22).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(guionRuta ? 0 : 1); }
  const guion = require(path.resolve(guionRuta));
  const nombreGuion = path.basename(guionRuta, '.js');
  const salida = path.resolve(A.salida || path.join(RAIZ, 'progreso', 'pruebas', 'rondas', nombreGuion));
  fs.mkdirSync(salida, { recursive: true });

  const movil = !!A.movil;
  const ancho = +(A.ancho || (movil ? 844 : 1280)), alto = +(A.alto || (movil ? 390 : 720));
  const semilla = A.semilla === undefined ? 1 : +A.semilla;
  const srv = await servir(RAIZ);
  const url = `http://127.0.0.1:${srv.address().port}/index.html`;

  const navegador = await chromium.launch({ headless: !A.ver, args: ['--autoplay-policy=no-user-gesture-required'] });
  const contexto = await navegador.newContext({ viewport: { width: ancho, height: alto }, deviceScaleFactor: +(A.dpr || 1), isMobile: movil, hasTouch: movil });
  const page = await contexto.newPage();
  const errores = [], avisosConsola = [];
  page.on('console', m => { if (m.type() === 'error') errores.push('consola: ' + m.text()); else if (m.type() === 'warning') avisosConsola.push(m.text()); });
  page.on('pageerror', e => errores.push('página: ' + (e.stack || e.message)));
  page.on('requestfailed', r => errores.push('petición fallida: ' + r.url() + ' (' + (r.failure() || {}).errorText + ')'));
  page.on('response', r => { if (r.status() >= 400) errores.push('HTTP ' + r.status() + ': ' + r.url()); });

  const opciones = { fx: A.fx === 'bajo' ? 'bajo' : 'alto' };
  await page.addInitScript(({ dev, opciones, semilla }) => {
    window.__relojReal = performance.now.bind(performance);   // antes de que se instale el reloj falso
    try {
      localStorage.setItem('asedio_ver', '3'); localStorage.setItem('asedio_tuto', '1'); localStorage.setItem('asedio_todos', '1');
      if (dev) localStorage.setItem('asedio_dev', '1'); else localStorage.removeItem('asedio_dev');
      let o = {}; try { o = JSON.parse(localStorage.getItem('asedio_opciones') || '{}'); } catch (e) { o = {}; }
      localStorage.setItem('asedio_opciones', JSON.stringify(Object.assign(o, opciones)));
    } catch (e) { /* sin localStorage */ }
    if (semilla) {   // Math.random repetible: misma semilla = misma escena en cada ronda
      let s = semilla >>> 0;
      Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    }
  }, { dev: !!A.dev, opciones, semilla });
  await page.clock.install({ time: T0 });
  await page.clock.pauseAt(T0 + 1000);   // el tiempo solo avanza con g.esperar()
  await page.goto(url, { waitUntil: 'load' });
  await page.clock.runFor(300);
  await page.addScriptTag({ content: AYUDANTE_PAGINA });
  if (!A['con-carteles']) await page.evaluate(() => __grab.sinCarteles());

  const informe = { guion: guionRuta, fecha: new Date().toISOString(), ventana: { ancho, alto, movil, dpr: +(A.dpr || 1) }, fx: opciones.fx, dev: !!A.dev, semilla, medidas: [], archivos: [], avisos: [], errores };
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const ruta = (...p) => path.join(salida, ...p);
  const guardarPng = (dataUrl, f) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(dataUrl.split(',')[1], 'base64')); return f; };
  let tiempo = 0;   // ms de juego desde el principio del guion

  const g = {
    args: A, salida, page, clock: page.clock, informe, ruta, movil,
    log: (...m) => console.log('  ·', ...m),
    aviso: m => { informe.avisos.push(m); console.log('  ⚠', m); },
    // --- partida
    empezar: async (id, o) => { const r = await ev(([id, o]) => __grab.empezar(id, o), [id, o || {}]); await page.clock.runFor(50); return r; },
    jugador2: async (id, o) => ev(([id, o]) => __grab.jugador2(id, o), [id, o || {}]),
    inmortal: async (on, j) => ev(([j, on]) => __grab.inmortal(j, on), [j || 0, on !== false]),
    sinEsperas: async (on, j) => ev(([j, on]) => __grab.sinEsperas(j, on), [j || 0, on !== false]),
    evolucionar: async (cuales, j) => ev(([j, c]) => __grab.evolucionar(j, c), [j || 0, cuales || ['ab', 'sec', 'ult']]),
    subirNivel: async (n) => { await ev(n => __grab.subirNivel(n), n || 1); await page.clock.runFor(20); },
    conXp: async (on) => ev(on => { __grab.sinXp = !on; }, on !== false),
    // --- mobs
    mob: async (tipo, dx, dy, o) => ev(([t, dx, dy, o]) => __grab.mob(t, dx, dy, o), [tipo, dx, dy, o || {}]),
    anillo: async (tipo, n, radio, o) => ev(([t, n, r, o]) => __grab.anillo(t, n, r, o), [tipo, n, radio, o || {}]),
    quietos: async (on) => ev(on => __grab.quietos(on), on !== false),
    borrarMobs: async () => ev(() => __grab.borrarMobs()),
    // --- apuntar y actuar (j = 0 jugador local, 1 = segundo jugador)
    apuntar: async (x, y, j) => ev(([j, x, y]) => __grab.apuntar(j, x, y), [j || 0, x, y]),
    apuntarRel: async (dx, dy, j) => ev(([j, dx, dy]) => __grab.apuntarRel(j, dx, dy), [j || 0, dx, dy]),
    apuntarMob: async (i, j) => ev(([j, i]) => __grab.apuntarMob(j, i), [j || 0, i === undefined ? 'cercano' : i]),
    disparar: async (on, j) => ev(([j, on]) => __grab.disparar(j, on), [j || 0, on !== false]),
    atacar: async (ms, j) => { await g.disparar(true, j); await g.esperar(ms || 1500); await g.disparar(false, j); },
    // no bloquea: si la habilidad es de mantener, se suelta sola a los `mantener` ms (por defecto 1200)
    habilidad: async (o) => {
      o = o || {};
      const r = await ev(([j, m]) => __grab.habilidad(j, m), [o.j || 0, o.mantener || 0]);
      if (!r.lanzada && !r.mantener && !o.callado) g.aviso('La habilidad no parece haberse lanzado (abCd = 0)');
      return r;
    },
    contadores: async (j) => ev(j => __grab.contadores(j), j || 0),
    segunda: async (o) => { o = o || {}; const r = await ev(j => __grab.segunda(j), o.j || 0); if (!r.lanzada && !o.callado) g.aviso('La 2.ª habilidad (C) no parece haberse lanzado'); return r; },
    ulti: async (o) => { o = o || {}; const r = await ev(j => __grab.ulti(j), o.j || 0); if (!r.lanzada && !o.callado) g.aviso('La ulti no parece haberse lanzado'); return r; },
    // --- tiempo
    esperar: async (ms) => { await page.clock.runFor(Math.max(1, Math.round(ms))); tiempo += ms; },
    tiempo: () => tiempo,
    // --- capturas
    foto: async (nombre, o) => {
      o = o || {};
      const f = nombre.endsWith('.png') ? (path.isAbsolute(nombre) ? nombre : ruta(nombre)) : ruta(nombre + '.png');
      if (o.pantalla) { fs.mkdirSync(path.dirname(f), { recursive: true }); await page.screenshot({ path: f }); }
      else guardarPng(await ev(r => __grab.captura(r), o.recorte || null), f);
      informe.archivos.push(f); return f;
    },
    // graba una secuencia: un PNG cada `cada` ms durante `durante` ms. `acciones` = { ms: async () => {...} }
    grabar: async (nombre, o) => {
      o = o || {};
      const cada = o.cada || 150, durante = o.durante || 3000, dir = path.isAbsolute(nombre) ? nombre : ruta(nombre);
      fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
      const acc = Object.entries(o.acciones || {}).map(([t, fn]) => [+t, fn]).sort((a, b) => a[0] - b[0]);
      const n = Math.floor(durante / cada) + 1, t0 = Date.now();
      for (let i = 0; i < n; i++) {
        const tt = i * cada;
        while (acc.length && acc[0][0] <= tt) await acc.shift()[1]();
        guardarPng(await ev(r => __grab.captura(r), o.recorte || null), path.join(dir, 'f' + String(i).padStart(3, '0') + '.png'));
        if (o.medirEn && o.medirEn.includes(tt)) await g.medir(`${path.basename(dir)} @ ${tt} ms`);
        if (i < n - 1) await g.esperar(cada);
      }
      fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ cada, durante, fotogramas: n, recorte: o.recorte || null }, null, 1));
      g.log(`grabado ${dir} (${n} fotogramas, ${((Date.now() - t0) / 1000).toFixed(1)} s reales)`);
      return dir;
    },
    // --- rendimiento (NOTAS-REY-HIELO.md punto 4)
    medir: async (nombre, n) => {
      const r = await ev(n => __grab.medir(n), n || 21);
      r.nombre = nombre || 'medida'; r.mediana = +r.mediana.toFixed(2); r.min = +r.min.toFixed(2); r.max = +r.max.toFixed(2);
      informe.medidas.push(r); g.log(`rendimiento «${r.nombre}»: mediana ${r.mediana} ms (min ${r.min}, max ${r.max}; ${r.mobs} mobs, ${r.particulas} partículas)`);
      return r;
    },
    info: async () => ev(() => __grab.info()),
    eval: async (fn, arg) => ev(fn, arg),
    // --- montaje con Python (montar.py)
    gif: async (dir, o) => { o = o || {}; const out = o.salida || dir.replace(/\/$/, '') + '.gif'; const r = montar(['gif', dir, '--salida', out, ...opcionesPy({ ...o, salida: undefined })]); g.log(r); informe.archivos.push(out); return out; },
    hoja: async (dir, o) => { o = o || {}; const out = o.salida || dir.replace(/\/$/, '') + '-hoja.png'; const r = montar(['hoja', dir, '--salida', out, ...opcionesPy({ ...o, salida: undefined })]); g.log(r); informe.archivos.push(out); return out; },
    comparar: async (dir, o) => { o = o || {}; const out = o.salida || dir.replace(/\/$/, '') + '-vs-referencia.gif'; const r = montar(['comparar', dir, '--salida', out, ...opcionesPy({ ...o, salida: undefined })]); g.log(r); informe.archivos.push(out); return out; },
    zoom: async (entrada, rect, o) => { o = o || {}; const out = o.salida || entrada.replace(/\/$/, '').replace(/\.png$/, '') + '-zoom' + (entrada.endsWith('.png') ? '.png' : '.gif'); const r = montar(['zoom', entrada, '--rect', rect.join(','), '--salida', out, ...opcionesPy({ ...o, salida: undefined })]); g.log(r); informe.archivos.push(out); return out; },
  };

  let fallo = null;
  const t0 = Date.now();
  console.log(`▶ ${nombreGuion} · ${ancho}x${alto}${movil ? ' móvil' : ''} · efectos ${opciones.fx}${A.dev ? ' · dev' : ''} · semilla ${semilla} → ${path.relative(RAIZ, salida) || salida}`);
  try { await guion(g); }
  catch (err) { fallo = err; console.error('✖ El guion falló:', err.stack || err.message); }
  try { const av = await ev(() => window.__grab ? window.__grab.avisos : []); for (const a of av) informe.avisos.push('juego: ' + a); } catch (e) { /* página cerrada */ }
  await navegador.close(); srv.close();

  informe.segundos = +((Date.now() - t0) / 1000).toFixed(1);
  informe.fallo = fallo ? String(fallo.message || fallo) : null;
  fs.writeFileSync(path.join(salida, 'informe.json'), JSON.stringify(informe, null, 1));

  console.log('\n=== Informe ===');
  if (informe.medidas.length) { console.log('Rendimiento (mediana de 21, render() + getImageData):'); for (const m of informe.medidas) console.log(`  ${m.nombre.padEnd(40)} ${String(m.mediana).padStart(7)} ms   (${m.mobs} mobs)`); }
  if (informe.avisos.length) { console.log('Avisos:'); for (const a of informe.avisos) console.log('  ⚠ ' + a); }
  const unicos = [...new Set(errores)];
  if (unicos.length) { console.log(`Errores (${errores.length}):`); for (const e of unicos.slice(0, 20)) console.log('  ✖ ' + e.split('\n').slice(0, 4).join('\n    ')); }
  else console.log('Sin errores en la consola.');
  console.log(`Informe: ${path.join(salida, 'informe.json')} · ${informe.segundos} s`);
  if (fallo || (unicos.length && !A['permitir-errores'])) process.exit(1);
}

main().catch(err => { console.error(err); process.exit(1); });
