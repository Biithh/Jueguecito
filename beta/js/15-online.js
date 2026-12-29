'use strict';
// =============================================================== MODO ONLINE
// El anfitrión simula la partida entera, con los dos jugadores completos (habilidades, ulti, mejoras...).
// El invitado manda sus teclas y su ratón, y recibe 20 veces por segundo todo lo que pasa: jugadores, enemigos,
// balas, zonas, partículas, golpes y sonidos, para verlo y oírlo igual que el anfitrión.
// en el anfitrión, net.peers guarda a cada invitado (hasta 3): su conexión, su número de jugador y lo que ya se le ha mandado
const net = { role: null, peer: null, conn: null, peers: [], code: '', sendT: 0, sfxQ: [], sfxT: {}, myIdx: 1 };
const MAX_GUESTS = 3;
const playerName = Q => Q.bot ? 'La máquina' : Q.idx ? `Jugador ${Q.idx + 1}` : 'Anfitrión';
const grOf = Q => net.peers.find(g => g.idx === Q.idx);
const TYPES = Object.keys(ETYPES);
let enemyIdSeq = 0, entSeq = 0;
const PERSONAL_SFX = new Set(['ready', 'hurt', 'level', 'reload', 'gem', 'pickup']);   // sonidos que solo oye su dueño
function netOn() { return net.role === 'host' ? net.peers.some(g => g.conn.open) : !!(net.conn && net.conn.open); }
function netStatus(t) { const el = $('netStatus'); if (el) el.textContent = t; }
// la conexión no admite mensajes de más de ~16 KB: los grandes se mandan en trozos y se juntan al llegar
let chunkSeq = 0;
function sendRaw(conn, m) {
  try {
    if (!conn || !conn.open) return;
    const str = JSON.stringify(m);
    if (str.length < 7000) { conn.send(m); return; }
    const id = ++chunkSeq, CH = 6000, n = Math.ceil(str.length / CH);
    for (let i = 0; i < n; i++) conn.send({ k: 'ck', id, i, n, d: str.slice(i * CH, (i + 1) * CH) });
  } catch (e) { /* conexión cerrada */ }
}
// invitado: al anfitrión; anfitrión: a todos los invitados
function netSend(m) {
  if (net.role === 'host') { for (const g of net.peers) sendRaw(g.conn, m); }
  else sendRaw(net.conn, m);
}
function netSendTo(g, m) { if (g) sendRaw(g.conn, m); }
function netRecv(m, handler, buf) {
  if (m && m.k === 'ck') {
    const b = buf[m.id] || (buf[m.id] = { got: 0, parts: [] });
    if (b.parts[m.i] === undefined) { b.parts[m.i] = m.d; b.got++; }
    if (b.got === m.n) { delete buf[m.id]; try { handler(JSON.parse(b.parts.join(''))); } catch (e) { console.error(e); } }
    return;
  }
  handler(m);
}
const guestChunks = {};
// ---------- formato binario compacto: números pequeños en 1-3 bytes y cada texto (nombres, colores...) se manda una sola vez por mensaje
const BIN = (() => {
  const te = new TextEncoder(), td = new TextDecoder();
  function encode(v) {
    let buf = new Uint8Array(8192), dv = new DataView(buf.buffer), p = 0; const strs = new Map();
    const need = n => { if (p + n > buf.length) { const nb = new Uint8Array(Math.max(buf.length * 2, p + n + 1024)); nb.set(buf); buf = nb; dv = new DataView(buf.buffer); } };
    const u8 = x => { need(1); buf[p++] = x; };
    const vint = x => { need(5); while (x >= 128) { buf[p++] = (x & 127) | 128; x >>>= 7; } buf[p++] = x; };
    const str = x => { const i = strs.get(x); if (i !== undefined) { u8(0x11); vint(i); return; } strs.set(x, strs.size); const b = te.encode(x); u8(0x10); vint(b.length); need(b.length); buf.set(b, p); p += b.length; };
    const val = x => {
      if (x === null || x === undefined) { u8(0); return; }
      const t = typeof x;
      if (t === 'boolean') { u8(x ? 2 : 1); return; }
      if (t === 'number') {
        if (!Number.isFinite(x)) { u8(0); return; }
        if (Number.isInteger(x)) {
          if (x >= 0 && x < 128) { u8(0x80 | x); return; }
          if (x >= -32768 && x <= 32767) { u8(4); need(2); dv.setInt16(p, x); p += 2; return; }
          if (x >= -2147483648 && x <= 2147483647) { u8(5); need(4); dv.setInt32(p, x); p += 4; return; }
          u8(7); need(8); dv.setFloat64(p, x); p += 8; return;
        }
        const h = Math.round(x * 100);
        if (Math.abs(h - x * 100) < 1e-6) {
          if (h >= -32768 && h <= 32767) { u8(8); need(2); dv.setInt16(p, h); p += 2; return; }
          if (h >= -2147483648 && h <= 2147483647) { u8(9); need(4); dv.setInt32(p, h); p += 4; return; }
        }
        u8(6); need(4); dv.setFloat32(p, x); p += 4; return;
      }
      if (t === 'string') { str(x); return; }
      if (x instanceof Uint8Array) { u8(0x14); vint(x.length); need(x.length); buf.set(x, p); p += x.length; return; }
      if (Array.isArray(x)) { u8(0x12); vint(x.length); for (const y of x) val(y); return; }
      if (t === 'object') { const ks = []; for (const k in x) { const y = x[k]; if (y !== undefined && typeof y !== 'function') ks.push(k); } u8(0x13); vint(ks.length); for (const k of ks) { str(k); val(x[k]); } return; }
      u8(0);
    };
    val(v);
    return buf.slice(0, p).buffer;
  }
  function decode(ab) {
    const b = ab instanceof ArrayBuffer ? new Uint8Array(ab) : new Uint8Array(ab.buffer, ab.byteOffset, ab.byteLength), dv = new DataView(b.buffer, b.byteOffset, b.byteLength), strs = [];
    let p = 0;
    const vint = () => { let x = 0, sh = 0, c; do { c = b[p++]; x |= (c & 127) << sh; sh += 7; } while (c & 128); return x >>> 0; };
    const val = () => {
      const t = b[p++];
      if (t & 0x80) return t & 0x7f;
      switch (t) {
        case 0: return null; case 1: return false; case 2: return true;
        case 4: { const x = dv.getInt16(p); p += 2; return x; }
        case 5: { const x = dv.getInt32(p); p += 4; return x; }
        case 6: { const x = dv.getFloat32(p); p += 4; return x; }
        case 7: { const x = dv.getFloat64(p); p += 8; return x; }
        case 8: { const x = dv.getInt16(p); p += 2; return x / 100; }
        case 9: { const x = dv.getInt32(p); p += 4; return x / 100; }
        case 0x10: { const n = vint(), x = td.decode(b.subarray(p, p + n)); p += n; strs.push(x); return x; }
        case 0x11: return strs[vint()];
        case 0x12: { const n = vint(), a = new Array(n); for (let i = 0; i < n; i++) a[i] = val(); return a; }
        case 0x13: { const n = vint(), o = {}; for (let i = 0; i < n; i++) { const k = val(); o[k] = val(); } return o; }
        case 0x14: { const n = vint(), a = b.slice(p, p + n); p += n; return a; }
      }
      throw new Error('binario roto');
    };
    return val();
  }
  return { encode, decode };
})();
// canal rápido: no ordenado (un paquete que se retrasa no frena a los siguientes) y en binario. Lo usan las fotos, los controles y el ping
const FAST_MAX = 60000;
function sendFast(conn, m) {
  try { if (!conn || !conn.open) return false; const ab = BIN.encode(m); if (ab.byteLength > FAST_MAX) return false; conn.send(ab); return true; } catch (e) { return false; }
}
function fastData(d) { try { const m = BIN.decode(d); if (m && m.k === 's' && m.zz) expandSnap(m); return m; } catch (e) { console.error(e); return null; } }
// bloque de bytes: enemigos (id, posición relativa, vida y estado) y listas de cosas que siguen igual (solo su id)
function byteWriter() { let a = new Uint8Array(1024), p = 0; const need = n => { if (p + n > a.length) { const nb = new Uint8Array(a.length * 2 + n); nb.set(a); a = nb; } };
  return { vint(x) { need(5); while (x >= 128) { a[p++] = (x & 127) | 128; x >>>= 7; } a[p++] = x; }, i16(x) { need(2); x = clamp(Math.round(x), -32768, 32767) & 0xffff; a[p++] = x >> 8; a[p++] = x & 255; }, u8(x) { need(1); a[p++] = x; }, done() { return a.slice(0, p); } }; }
function byteReader(a) { let p = 0; return { vint() { let x = 0, sh = 0, c; do { c = a[p++]; x |= (c & 127) << sh; sh += 7; } while (c & 128); return x >>> 0; }, i16() { const x = (a[p] << 8) | a[p + 1]; p += 2; return x & 0x8000 ? x - 65536 : x; }, u8() { return a[p++]; }, end() { return p >= a.length; } }; }
function packIds(list) {   // separa los números (cosas que siguen igual) y los manda como diferencias de id
  const ids = [], rest = []; for (const q of list) (typeof q === 'number' ? ids : rest).push(q);
  ids.sort((x, y) => x - y); const w = byteWriter(); let prev = 0; for (const id of ids) { w.vint(id - prev); prev = id; }
  return [rest, w.done()];
}
function unpackIds(rest, bytes) { const r = byteReader(bytes), out = rest.slice(); let prev = 0; while (!r.end()) { prev += r.vint(); out.push(prev); } return out; }
function compactSnap(sn, ox, oy) {
  const c = Object.assign({}, sn, { zz: 1, eo: [ox, oy] });
  const simple = [], restE = [];
  for (const q of sn.en) { if (Array.isArray(q) && q.length === 5) simple.push(q); else restE.push(q); }
  simple.sort((x, y) => x[0] - y[0]);
  const w = byteWriter(); let prev = 0;
  for (const q of simple) { w.vint(q[0] - prev); prev = q[0]; w.i16(q[1] - ox); w.i16(q[2] - oy); w.u8(Math.min(250, Math.round(q[3] / 4))); w.vint(q[4]); }
  c.en = restE; c.ep = w.done();
  for (const k of ['bu', 'zo', 'eb']) { const [rest, ids] = packIds(sn[k]); c[k] = rest; c[k + 'i'] = ids; }
  return c;
}
function expandSnap(m) {
  const [ox, oy] = m.eo, r = byteReader(m.ep); let prev = 0;
  while (!r.end()) { prev += r.vint(); const x = r.i16() + ox, y = r.i16() + oy, hp = r.u8() * 4, f = r.vint(); m.en.push([prev, x, y, hp, f]); }
  for (const k of ['bu', 'zo', 'eb']) m[k] = unpackIds(m[k], m[k + 'i']);
}
function loadPeer(cb) {
  if (window.Peer) return cb();
  netStatus('Cargando la conexión…');
  const pon = (src, mal) => { const sc = document.createElement('script'); sc.src = src; sc.onload = cb; sc.onerror = mal; document.head.appendChild(sc); };   // la librería va con el juego (PeerJS, licencia MIT); si falta, se baja
  pon('js/lib/peerjs-1.5.4.min.js', () => pon('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js', () => { net.joinErr = 'No se pudo cargar la conexión online. ¿Tienes internet?'; netStatus(net.joinErr); }));
}
function netHost() {
  loadPeer(() => {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    net.code = Array.from({ length: 4 }, () => abc[Math.floor(Math.random() * abc.length)]).join('');
    try { if (net.peer) net.peer.destroy(); } catch (e) {}
    net.role = 'host'; net.peers = [];
    net.peer = new Peer('asedio-juego-' + net.code.toLowerCase());
    netStatus('Creando partida…');
    const mio = net.peer; Enlace.apunta(mio);
    net.peer.on('open', () => { if (net.peer === mio) hostStatus(); });
    net.peer.on('connection', conn => {
      if (conn.metadata && conn.metadata.fast) {   // segundo canal (rápido) de un invitado que ya está conectado
        let n = 0; const attach = () => {
          const g = net.peers.find(q => q.conn.peer === conn.peer);
          if (!g) { if (n++ < 25) setTimeout(attach, 200); else conn.close(); return; }
          g.fast = conn; g.vioF = performance.now();
          conn.on('data', d => { Enlace.toca(g, 1); const m = fastData(d); if (m) netHostData(m, g); });
          conn.on('close', () => { if (g.fast === conn) g.fast = null; });
        };
        attach();
        return;
      }
      const used = net.peers.map(g => g.idx);
      const idx = [1, 2, 3].find(i => !used.includes(i));
      if (!idx) {   // ya hay 4 jugadores
        conn.on('open', () => { sendRaw(conn, { k: 'full' }); setTimeout(() => { try { conn.close(); } catch (e) {} }, 500); });
        return;
      }
      const g = { conn, idx, char: null, gview: { w: 1280, h: 720 }, sent: {}, first: {}, last: {}, ch: {}, snapN: 0, ping: 0, chunks: {} };
      net.peers.push(g);
      conn.on('open', () => { sendRaw(conn, { k: 'hello', idx, v: Enlace.version }); Enlace.toca(g); hostStatus(); });
      conn.on('data', m => { Enlace.toca(g); netRecv(m, mm => netHostData(mm, g), g.chunks); });
      conn.on('close', () => Enlace.quita(g));
      setTimeout(() => { if (!conn.open) Enlace.quita(g, 'Un amigo ha intentado entrar, pero su conexión no ha llegado.'); }, 25000);   // se quedó a medias: deja libre el sitio
    });
    net.peer.on('error', err => {
      if (net.peer !== mio) return;
      if (err.type === 'unavailable-id' && !mio.open && !net.peers.length && !mio.disconnected) { netHost(); return; }   // ese código ya lo usa otra partida: se saca otro
      if (err.type === 'network' || err.type === 'server-error' || err.type === 'socket-error' || err.type === 'socket-closed' || err.type === 'unavailable-id') netStatus(net.peers.length ? 'Se ha cortado el servidor de códigos: seguís jugando igual, pero de momento no puede entrar nadie más. Reintentando…' : 'No se llega al servidor de códigos. ¿Tienes internet? Reintentando…');
      else if (err.type !== 'peer-unavailable') netStatus('Error de conexión: ' + (err.type || err) + '. Prueba a crear otra partida.');
    });
  });
}
function hostStatus(extra) {
  const n = net.peers.length;
  if ($('netCodeBig')) $('netCodeBig').textContent = net.code || '';
  netStatus(`${extra ? extra + ' ' : ''}Tu código es ${net.code}. Jugadores conectados: ${n + 1} de 4.` + (n ? ' Elegid personaje y empezad.' : ' Pásale el código a tus amigos (hasta 3).'));
}
function netJoin() {
  const code = ($('joinCode').value || '').trim().toUpperCase();
  if (code.length !== 4) { netStatus('Escribe el código de 4 letras que te ha dado tu amigo.'); return; }
  loadPeer(() => {
    Enlace.suelta(); net.peers = []; net.code = '';
    net.role = 'guest'; net.joinErr = null;
    const mio = net.peer = new Peer();
    netStatus('Conectando…');
    net.peer.on('open', () => {
      if (net.peer !== mio || net.conn) return;
      const conn = net.peer.connect('asedio-juego-' + code.toLowerCase(), { serialization: 'json', reliable: true });
      net.conn = conn;
      conn.on('open', () => {
        if (net.conn !== conn) return; Enlace.toca();
        netStatus('¡Conectado! Elige tu personaje y pulsa Jugar.');
        try {   // segundo canal, rápido y no ordenado
          const fast = net.peer.connect('asedio-juego-' + code.toLowerCase(), { serialization: 'raw', reliable: false, metadata: { fast: 1 } });
          fast.on('open', () => { if (net.conn !== conn) return; net.vioF = performance.now(); net.fast = fast; });
          fast.on('data', d => { if (net.conn !== conn) return; Enlace.toca(null, 1); const m = fastData(d); if (m) netGuestData(m); });
          fast.on('close', () => { if (net.fast === fast) net.fast = null; });
        } catch (e) { /* sin canal rápido: todo va por el normal */ }
      });
      conn.on('data', m => { if (net.conn !== conn) return; Enlace.toca(); netRecv(m, netGuestData, guestChunks); });
      conn.on('close', () => { if (net.conn === conn) Enlace.fuera('Se ha cerrado la conexión con tu amigo.'); });
    });
    net.peer.on('error', err => {
      if (net.peer !== mio || (net.conn && net.conn.open)) return;   // ya dentro, el servidor de códigos no hace falta
      const q = err.type; Enlace.fuera('No se pudo conectar: ' + (q === 'peer-unavailable' ? 'ese código no existe o tu amigo aún no ha generado el código.' : q === 'network' || q === 'server-error' || q === 'socket-error' ? 'no se llega al servidor de códigos. ¿Tienes internet?' : (q || err)));
    });
  });
}
$('btnHost').addEventListener('click', netHost);
$('btnJoin').addEventListener('click', startJoinAnim);

// ---------- empaquetar objetos para mandarlos (solo números, textos y objetos sencillos)
const NET_SKIP = new Set(['hx', 'charmO', 'o', 'c', 'perks', 'perkLv', 'hist', 'inp', 'view', 'hit', 'hitT', 'target', 'to', 'choices', 'upgrades', 'hitP', '_s', 'stormLast', 'pLockE']);
const PACK_LISTA = new Set(['pts', 'beamTs', 'hand', 'stones', 'toolCd', 'syn']);   // film de Naoya, rayos de Mercy y el Médico, cartas de Jimbo, gemas de Thanos, herramientas de Hornet y sinergias
function pack(obj, nested, skip) {
  const out = {};
  for (const k in obj) {
    if (NET_SKIP.has(k) || (skip && skip.has(k))) continue;
    const v = obj[k];
    if (v === null) { out[k] = null; continue; }
    const ty = typeof v;
    if (ty === 'number') out[k] = Number.isFinite(v) ? Math.round(v * 100) / 100 : 1e9;
    else if (ty === 'string' || ty === 'boolean') out[k] = v;
    else if (ty === 'object' && !nested && k[0] !== '_' && Object.getPrototypeOf(v) === Object.prototype) out[k] = pack(v, true);   // los objetos «_…» son estado del dibujo de cada pantalla: si viajan, llegan sin sus listas y rompen al invitado
    else if (PACK_LISTA.has(k) && (Array.isArray(v) || v instanceof Set)) out[k] = [...v].slice(0, 60).map(q => typeof q === 'object' && q ? pack(q, true) : typeof q === 'number' ? Math.round(q * 10) / 10 : q);   // las pocas listas que hacen falta para dibujar
  }
  return out;
}
const r1 = v => Math.round(v);

// ---------- anfitrión
function netHostData(m, g) {
  const G = players.find(q => q.idx === g.idx);
  if (m.k === 'join') {
    if (m.v !== Enlace.version) { Enlace.otraCopia(g); return; }   // lleva otra copia del juego: puede pedir un personaje que aquí no existe
    Eco.abre(m.eco); { const i = CHARS.findIndex(c => c.id === m.ci); if (i >= 0) m.c = i; } if (!CHARS[m.c]) return; g.char = m.c; g.skin = typeof m.sk === 'string' ? m.sk : ''; if (m.vw) g.gview = { w: m.vw, h: m.vh };
    if (P && game && me && state !== 'menu' && state !== 'gameover' && state !== 'dead') spawnGuest(g);
    else netSendTo(g, { k: 'espera' });   // está en la pantalla del final: entrará cuando salga de ella, y mientras tanto se le dice
  } else if (m.k === 'leave') { if (m.ver) { Enlace.otraCopia(g); return; } removeGuest(g.idx); g.char = null; }
  else if (m.k === 'pi') { if (!(g.fast && sendFast(g.fast, { k: 'po', t: m.t }))) netSendTo(g, { k: 'po', t: m.t }); }
  else if (m.k === 'rs') { g.first = {}; g.sent = {}; g.last = {}; g.ch = {}; }   // al invitado le falta algo: la próxima foto va completa
  else if (!G) return;
  else if (m.k === 'in') {
    if (m.sq && G.inp.seq && m.sq < G.inp.seq) return;   // llega tarde (el canal rápido no va en orden): ya hay uno más nuevo
    const ks = G.inp.keys; ks.clear();
    if (m.kk & 1) ks.add('KeyW'); if (m.kk & 2) ks.add('KeyA'); if (m.kk & 4) ks.add('KeyS'); if (m.kk & 8) ks.add('KeyD');
    G.inp.mouse.down = !!m.d; G.inp.aimX = m.ax; G.inp.aimY = m.ay;
    if (m.sq) { G.inp.seq = m.sq; G.inp.ackX = G.x; G.inp.ackY = G.y; }
    if (m.pg) g.ping = m.pg;
    if (m.vw) { G.view.w = m.vw; G.view.h = m.vh; g.gview = { w: m.vw, h: m.vh }; }
    if (m.lc !== undefined) G.lagComp = clamp(m.lc / 1000, 0, 0.25);
  } else if (m.k === 'ev') {
    if (m.ax !== undefined) { G.inp.aimX = m.ax; G.inp.aimY = m.ay; }
    withPlayer(G, () => {
      P.angle = Math.atan2(P.inp.aimY - P.y, P.inp.aimX - P.x);
      if (m.e === 'tap') { mouse.tap = 0.25; if (P.c.kind === 'strum') { mouse.strumTap = true; mouse.tapTime = m.tt || game.t; } }
      else if (m.e === 'ab') useAbility();
      else if (m.e === 'abUp') releaseAbility();
      else if (m.e === 'ult') useUlt();
      else if (m.e === 'ultsw') ultSwitch();
      else if (m.e === 'sec') useSecond();
      else if (m.e === 'tsel') { P.toolSelI = clamp(m.i | 0, 0, SILK_TOOLS.length - 1); addText(P.x, P.y - 44, 'Herramienta: ' + SILK_TOOLS[P.toolSelI].n, '#fecaca', 15, true, 0.9); }
      else if (m.e === 'door') toggleDoorNear();
      else if (m.e === 'lobult') { if (game.lobby) giveLobbyUlt(P); }
      else if (m.e === 'rl') startReload(m.n);
      else if (m.e === 'fuse') tryFuse();
      else if (m.e === 'lvl') { if (P.pendingUps > 0) game.wantLevel = true; }
      else if (m.e === 'mk') Compa.pon(P, +m.x, +m.y);
      else if (m.e === 'emo') { P.emote = { i: clamp(m.i | 0, 0, EMOTES.length - 1), t: 2.6 }; sfx('pickup'); }
    });
  } else if (m.k === 'pick') { if (state === 'levelup') applyChoice(G, m.i); }
  else if (m.k === 'fsel') { G.forgeSel = clamp(m.i | 0, 0, forgeLista(G).length - 1); asP(G, () => addText(P.x, P.y - 40, 'Objeto: ' + forgeLista(G)[G.forgeSel].name, '#4ade80', 16, true)); }
}
// crea (o cambia) a un invitado dentro de la partida del anfitrión
function spawnGuest(g) { try { entraInvitado(g); } catch (e) { console.error(e); Enlace.quita(g, 'Tu amigo no ha podido entrar: que lo intente otra vez.'); } }   // si algo falla, se le devuelve a su base; nunca se le deja esperando
function entraInvitado(g) {
  if (!g.conn.open || g.char == null || !me) return;
  removeGuest(g.idx, true);
  const c = CHARS[g.char], a = g.idx * TAU / 4;
  const G = makePlayer(c, clamp(me.x + Math.cos(a) * 70, 30, WORLD.w - 30), clamp(me.y + Math.sin(a) * 70, 30, WORLD.h - 30));
  G.idx = g.idx; G.skinReq = g.skin || ''; if (game.vs) Versus.sinBot();
  initPlayerExtras(G);
  G.inp = { keys: new Set(), tapped: new Set(), mouse: { x: 0, y: 0, rx: 0, ry: 0, down: false, tap: 0, strumTap: false, tapTime: 0 }, aimX: G.x + 100, aimY: G.y };
  G.view = { x: G.x - g.gview.w / 2, y: G.y - g.gview.h / 2, w: g.gview.w, h: g.gview.h };
  // si entra a mitad de partida, se pone al nivel del anfitrión y elige sus mejoras
  G.level = me.level; G.xpNext = xpFor(G.level); G.pendingUps = me.level - 1;
  G.hurtCd = 2;
  players = players.concat([G]).sort((x, y) => x.idx - y.idx);
  g.last = {}; g.sent = {}; g.first = {}; g.ch = {}; g.snapN = 0; g.gen = (g.gen || 0) + 1;   // «gen»: las fotos de antes de cambiar de personaje ya no valen
  if (!game.lobby && game.t > 1) Capsula.cae(G);   // quien llega a mitad de partida cae en su cápsula
  netSendTo(g, propsMsg(false));
  sendPlayerList();
  if (game.vs) { Versus.monta(); return; }   // llega alguien: el duelo empieza de nuevo, con él dentro
  if (state === 'levelup' && G.pendingUps > 0) offerChoices(G);   // llega mientras los demás eligen: también le toca
  if (!Rescate.on) addText(G.x, G.y - 40, `¡${playerName(G)} se une!`, c.color, 18, true, 1.6);
}
function sendPlayerList() {   // todos los invitados saben quién está en la partida
  const eco = players.map(q => Eco.para(q.c)).filter(Boolean).join() || undefined;
  for (const g of net.peers) if (players.some(q => q.idx === g.idx)) netSendTo(g, { k: 'start', you: g.idx, gen: g.gen, eco, pl: players.map(q => ({ i: q.idx, ch: q.c.de || q.c.id })) });
}
function removeGuest(idx, quiet) {
  const G = players.find(q => q.idx === idx && q !== me);
  if (!G) return;
  players = players.filter(q => q !== G);
  const keep = x => x.o !== G;
  bullets = bullets.filter(keep); zones = zones.filter(keep); slashes = slashes.filter(keep); allies = allies.filter(keep);
  minions = minions.filter(keep); markers = markers.filter(keep); ghosts = ghosts.filter(keep); timers = timers.filter(keep);
  if (state === 'levelup' && !players.some(q => q.pendingUps > 0)) { showOverlay(null); state = 'playing'; netSend({ k: 'lud' }); }
  if (!quiet) sendPlayerList();
}
// un "trozo" de una lista: los que el invitado ya tiene solo mandan lo que cambia
// (cada cosa nueva se manda completa en las 4 primeras fotos: si se pierde o se retrasa una, llega en la siguiente)
const REDUN = 4;
function syncOut(list, key, near, full, dyn, g) {
  const first = g.first[key] || (g.first[key] = new Map()), cur = new Set(), out = [];
  for (const o of list) {
    if (o.dead || !near(o)) continue;
    if (o._id === undefined) o._id = ++entSeq;
    cur.add(o._id);
    let f0 = first.get(o._id); if (f0 === undefined) { f0 = g.snapN; first.set(o._id, f0); }
    out.push(g.snapN - f0 >= REDUN && dyn ? dyn(o) : full(o));
  }
  for (const id of first.keys()) if (!cur.has(id)) first.delete(id);
  return out;
}
// efectos que solo se mandan una vez (partículas, golpes, textos...): se recogen una vez por envío para todos los invitados
function freshOf(list) { const out = []; for (const o of list) { if (o._s) continue; o._s = 1; out.push(o); } return out; }
function newOnly(list, near, fn) { const out = []; for (const o of list) if (near(o)) out.push(fn(o)); return out; }
const ENEMY_SKIP = new Set(['t', 'carry']);
function playerDelta(Q, full, g) {
  const pk = pack(Q), last = g.last[Q.idx] || (g.last[Q.idx] = {}), ch = g.ch[Q.idx] || (g.ch[Q.idx] = {}), d = {};
  delete pk.x; delete pk.y;   // la posición va aparte en cada foto
  for (const k in pk) if (k.charCodeAt(0) === 95) delete pk[k];   // los campos «_…» son estado local de los efectos (cada cliente lleva el suyo para lanzarlos al verlos cambiar)
  pk.upgJson = JSON.stringify(Q.upgrades);
  for (const k in pk) {
    const v = pk[k], sv = v !== null && typeof v === 'object' ? JSON.stringify(v) : v;
    if (last[k] !== sv) { last[k] = sv; ch[k] = g.snapN; }
    if (full || g.snapN - (ch[k] === undefined ? -99 : ch[k]) < REDUN) d[k] = v;   // lo que ha cambiado se repite unas fotos
  }
  return d;
}
const EN_FULL = ['id','par','lion','raptor','griever','ivc','cap','salt','ivx','ivy','pk','pn','pc','gfCall','ktTS','kvVisto','kvOjo','nvWet','nvWeak','kvScan','ktMk','ktMkT','ktMkO','type', 'x', 'y', 'r', 'hp', 'maxHp', 'elite', 'golden', 'seed', 'dummy', 'chill'];
const BU_FULL = ['dmg', 'frost', 'gbub', 'gold', 'hitsLeft', 'homing', 'kind', 'life', 'sd', 'seed', 'side', 'sprout', 'tlDrill', 'tusk', 'uv', 'curve', 'hot', 'ard', 'blEraser', 'mk', 'za',   // los que solo cambian el dibujo: sin ellos el invitado ve la bala equivocada
  'bas', 'srcX','srcY','leRocket','kvAzul','kv','sz','c2','x', 'y', 'vx', 'vy', 'r', 'color', 'style', 'rot', 'ace', 'suit', 'big', 'boomer', 'ret', 'ox', 'oy', 'sp'];
const pick = (o, keys) => { const out = {}; for (const k of keys) { const v = o[k]; if (v === undefined || v === null || typeof v === 'object' || v === false || v === 0 && k !== 'x' && k !== 'y') continue; out[k] = typeof v === 'number' ? Math.round(v * 100) / 100 : v; } return out; };
function enemyDyn(e) {
  const f = (e.flash > 0 ? 1 : 0) | (e.stun > 0 ? 2 : 0) | (e.slow > 0 ? 4 : 0) | (e.frozen > 0 ? 8 : 0) | (e.ghostly ? 16 : 0) | (e.shootT < 0.35 ? 32 : 0) | (e.charm > 0 ? 64 : 0)
    | (e.fuse !== undefined ? 128 : 0) | (e.dot ? 256 : 0) | (e.frost > 0 ? 512 : 0) | (e.scared > 0 ? 1024 : 0) | (e.fcold > 0 ? 2048 : 0) | (e.stoneT && Propios.isStone(e) ? 4096 : 0) | (Fauna.es[e.type] ? 8192 : 0) | (e.guard > 0 ? 16384 : 0);
  const q = [e._id, r1(e.x), r1(e.y), Math.max(0, Math.round(e.hp / e.maxHp * 1000)), f];
  if (f & 256) q.push(e.dot.color); if (f & 128) q.push(+e.fuse.toFixed(2)); if (f & 512) q.push(e.frost); if (f & 2048) q.push(+e.fcold.toFixed(1)); if (f & 8192) q.push(e.fm || 0, e.fa === undefined ? null : +e.fa.toFixed(2), Math.round(e.fv || 0), e.hundido ? 1 : 0);
  if(e.gfCall>game.t||e.ktTS>game.t)q.push(e.ktMk||0,e.ktMkO||0,e.ktMkT||0,e.nvWet||0,e.kvScan||0,e.nvWeak||0,e.kvVisto||0,e.kvOjo||0,e.gfCall||0,e.ktTS||0);
  else if(e.kvVisto>game.t)q.push(e.ktMk||0,e.ktMkO||0,e.ktMkT||0,e.nvWet||0,e.kvScan||0,e.nvWeak||0,e.kvVisto,e.kvOjo);
  else if(e.nvWet>game.t||e.kvScan>game.t)q.push(e.ktMk||0,e.ktMkO||0,e.ktMkT||0,e.nvWet||0,e.kvScan||0,e.nvWeak||0);
  else if(e.ktMk && e.ktMkT>game.t)q.push(e.ktMk,e.ktMkO,e.ktMkT);
  return q;
}
function netSnapshot(g, F) {
  const G = players.find(q => q.idx === g.idx), full = ++g.snapN % 60 === 1;
  const vx = G ? G.x : me.x, vy = G ? G.y : me.y, hw = g.gview.w / 2 + 160, hh = g.gview.h / 2 + 160;
  const near = (o, m) => Math.abs(o.x - vx) < hw + (m || 0) && Math.abs(o.y - vy) < hh + (m || 0);
  const oi = o => o.o ? o.o.idx : 0;
  // partículas nuevas (con un límite para no saturar la conexión)
  let pa = newOnly(F.pa, o => near(o), q => [r1(q.x), r1(q.y), r1(q.vx), r1(q.vy), +q.life.toFixed(2), q.color, Math.round(q.size)]);
  if (pa.length > 50) pa = pa.filter((_, i) => i % Math.ceil(pa.length / 50) === 0);
  let bs = newOnly(F.bs, o => near({ x: o[0], y: o[1] }), q => q);   // explosiones de partículas: el invitado las crea él mismo
  if (bs.length > 40) bs = bs.slice(-40);
  let tx = newOnly(F.tx, o => near(o), q => [r1(q.x), r1(q.y), q.txt, q.color, q.size, q.bold ? 1 : 0, +q.life.toFixed(2)]);
  if (tx.length > 30) tx = tx.slice(-30);
  const sf = g.sfx || []; g.sfx = [];
  // los enemigos más cercanos al invitado (como mucho 220)
  let ens = enemies.filter(e => !e.vsQ && !e.dead && near(e, 100));
  if (ens.length > 220) ens = ens.sort((a, b2) => d2(a.x, a.y, vx, vy) - d2(b2.x, b2.y, vx, vy)).slice(0, 220);
  const moving = z => z.dragonSpeed || z.nvAnchor || z.follow || z.vx || z.type === 'tornado' || z.type === 'wormbite';
  function zonaDelta(z) {
    const guiada=z.fx==='nn' ? z.mv : z.fx==='nv' && (z.seek || z.orbit || z.follow2 || z.vy || z.k==='pet');
    if(!guiada && !moving(z) && !z.shell && !z.block)return z._id;
    const a=[z._id,r1(z.x),r1(z.y),r1(z.r),+z.t.toFixed(2),+z.life.toFixed(2),r1(z.hp||0)];
    if(guiada)a.push(+(z.a||0).toFixed(3),r1(z.len||0),+(z.kick||0).toFixed(2),z.hitT===undefined?-1:+z.hitT.toFixed(2));
    return a
  }
  return {
    k: 's', n: g.snapN, gn: g.gen, lb: game.lobby ? 1 : 0, ps: state === 'paused' ? 1 : 0, md: game.mode, sm: game.stoneMap || null, lm: OPT.map, es: game.lobby ? Temporada.k : undefined, vc: [r1(vx), r1(vy)], t: +game.t.toFixed(3), w: game.wave, ph: game.phase, pt: +game.phaseT.toFixed(1), st: { kills: stats.kills, bosses: stats.bosses, goldBonus: stats.goldBonus || 0 },
    bn: game.banner > 0 ? [game.bannerText, game.bannerSub, +game.banner.toFixed(2), game.bannerWho || '', game.bannerPi || 0] : null,
    ar: game.arena ? [r1(game.arena.x), r1(game.arena.y), r1(game.arena.r)] : null,
    mev: { pw: game.power, ng: +(game.night || 0).toFixed(2), ec: +(game.ecl || 0).toFixed(2), gf: +(game.gateF || 0).toFixed(2), tr: game.trex ? [r1(game.trex.x), r1(game.trex.y), +game.trex.ang.toFixed(2), +game.trex.step.toFixed(2), +(game.trex.bite || 0).toFixed(2), +(game.trex.roar || 0).toFixed(2), game.trex.tgt && players.includes(game.trex.tgt) ? game.trex.tgt.idx : -1] : null,
      jr: game.jr ? [r1(game.jr.x), game.jr.dir, +game.jr.warn.toFixed(2)] : null, ct: game.ctraps ? game.ctraps.map(q => q.st) : null, ca: game.carts ? game.carts.map(c => [r1(c.x), r1(c.y), +c.a.toFixed(2)]) : null, ch: +(game.cheer || 0).toFixed(1) },
    bo: game.boss && !game.boss.dead ? [game.boss.name, r1(game.boss.hp), r1(game.boss.maxHp)] : null,
    vs: game.vs ? pack(game.vs) : null, cj: game.cj ? pack(game.cj) : null, iv: game.inv ? Object.assign(pack(game.inv), { mu: game.inv.to, co: game.inv.c }) : null, re: game.res ? pack(game.res) : null, ol: Oleadas.pack(), hb: game.hb && game.t - (game.hbT || 0) < 2.5 ? game.hb : null, du: game.du ? [game.du.i, +game.du.t.toFixed(2)] : null, mcs: Compa.manda(), rt: Terreno.manda(),
    fx: [+game.shake.toFixed(1), +game.flash.toFixed(2), +game.beatFlash.toFixed(2)],
    po: game.portal ? [r1(game.portal.x), r1(game.portal.y), +game.portal.t.toFixed(1), game.portal.life, game.portal.to, game.portal.tva ? 1 : 0, game.portal.era || ''] : null,
    pl: players.map(q => ({ i: q.idx, ch: q.c.id, p: [Math.round(q.x * 10) / 10, Math.round(q.y * 10) / 10], ak: q.inp ? q.inp.seq || 0 : 0, ap: q.inp && q.inp.ackX !== undefined ? [Math.round(q.inp.ackX * 10) / 10, Math.round(q.inp.ackY * 10) / 10] : null, d: playerDelta(q, full, g) })),
    pg: net.peers.map(q => [q.idx, q.ping]),
    en: syncOut(ens, 'en', () => true, e => Object.assign(e.type === 'jefe' ? pack(e, false, ENEMY_SKIP) : pick(e, EN_FULL), { _id: e._id }),
      e => e.type === 'jefe' ? Object.assign(pack(e, false, ENEMY_SKIP), { _id: e._id }) : enemyDyn(e), g),
    // las balas que van en línea recta no hace falta repetirlas: el invitado las mueve solo
    bu: syncOut(bullets, 'bu', o => near(o, 60), b => Object.assign(pick(b, BU_FULL), { _id: b._id, oi: oi(b) }),
      b => b.homing || b.boomer || b.bounce ? [b._id, r1(b.x), r1(b.y), r1(b.vx), r1(b.vy), b.ret ? 1 : 0] : b._id, g),
    zo: syncOut(zones, 'zo', o => near(o, KitVistas.margen(o) + 40), z => Object.assign(pack(z), { _id: z._id, oi: oi(z) }), zonaDelta, g),
    eb: syncOut(ebullets, 'eb', o => near(o), b => ({ _id: b._id, q: [r1(b.x), r1(b.y), r1(b.vx), r1(b.vy), b.color, b.r, b.arrow ? 1 : 0] }), b => b.home ? [b._id, r1(b.x), r1(b.y), r1(b.vx), r1(b.vy)] : b._id, g),
    ge: gems.filter(g => near(g)).slice(0, 150).map(g => [r1(g.x), r1(g.y), g.v]),
    it: items.map(i => [i.key, r1(i.x), r1(i.y)]), ws: worldStones.filter(q => !q.taken).map(q => [q.k, r1(q.x), r1(q.y)]),
    wa: walls.map(w => Object.assign(pack(w), { oi: oi(w) })),
    al: allies.map(al => Object.assign(pack(al), { cid: al.c.id, oi: oi(al) })),
    mn: minions.filter(m => near(m)).map(m => [r1(m.x), r1(m.y), m.color, +m.bob.toFixed(1), m.kind || 0, m.nid || (m.nid = net.nid = (net.nid || 0) + 1), m.t < 20 ? +m.t.toFixed(1) : 99]),
    hz: hazards.filter(h => near(h, 400)).map(h => pack(h)),
    pa, bs,
    ri: newOnly(F.ri, o => near(o, o.max || 300), q => [r1(q.x), r1(q.y), r1(q.max), q.color, +q.life.toFixed(2), +q.t.toFixed(2), +q.boom || 0]),
    bl: newOnly(F.bl, o => near(o.pts[o.pts.length - 1]), q => ({ pts: q.pts.map(p => [r1(p.x), r1(p.y)]), life: q.life, dark: q.dark ? 1 : 0, needle: q.needle ? 1 : 0, red: q.red ? 1 : 0, gold: q.gold ? 1 : 0, w: q.w || '' })),
    tx, nu: newOnly(F.nu, o => near({ x: o[1], y: o[2] }), q => [q[0], q[1], q[2], Math.max(1, Math.round(q[3])), q[4]]),
    sl: newOnly(F.sl, o => near(o, 200), q => Object.assign(pack(q), { oi: oi(q) })),
    de: newOnly(F.de, o => near(o), q => [r1(q.x), r1(q.y), r1(q.r), q.color, +q.rot.toFixed(2)]),
    mk: newOnly(F.mk, o => near(o, (o.r || 0) + 400), q => Object.assign(pack(q), { oi: oi(q), tid: q.target ? q.target._id || 0 : 0 })),
    gh: newOnly(F.gh, o => near(o, 300), q => Object.assign(pack(q), { oi: oi(q) })),
    sf,
  };
}
function netHostTick(dt) {
  if (net.role !== 'host' || !game || !netOn() || players.length < 2) return;
  net.sendT -= dt;
  if (net.sendT > 0) return;
  net.sendT = net.peers.length >= 3 ? 0.05 : 1 / 30;
  const F = { pa: freshOf(particles), tx: freshOf(texts), ri: freshOf(rings), bl: freshOf(bolts), sl: freshOf(slashes), de: freshOf(decals), mk: freshOf(markers), gh: freshOf(ghosts), bs: net.bursts || [], nu: net.nu ? [...net.nu.values()] : [] };
  net.bursts = []; net.nu = null;
  for (const g of net.peers) {
    if (!g.conn.open || !players.some(q => q.idx === g.idx)) continue;
    const ch = g.fast && g.fast.open ? g.fast : g.conn, dc = ch.dataChannel;
    if (dc && dc.bufferedAmount > 150000) continue;   // su conexión va atascada: mejor saltarse esta foto que acumular retraso
    const sn = netSnapshot(g, F);
    if (!(g.fast && sendFast(g.fast, compactSnap(sn, sn.vc[0], sn.vc[1])))) netSendTo(g, sn);   // si es enorme o no hay canal rápido, por el normal
  }
  netFxManda();
}
// ---------- efectos de dibujo (rfx y kfx): los que nacen en la simulación solo existen en el anfitrión, así que se los manda a cada invitado que los
// tenga cerca. Los que crea cada pantalla al dibujar (net.pinta) no viajan: el invitado ya hace los suyos (sistema de la alfa)
function netFx(o, sitio) { if (net.role !== 'host' || net.pinta || players.length < 2 || !netOn()) return; const q = net.fxq || (net.fxq = []); if (q.length < 260) q.push([sitio, Object.assign({}, o)]); }
function fxCifra(v, n) {   // número, texto, lista corta u objeto simple; los jugadores y los enemigos van por su número. undefined = eso no se puede mandar
  const ty = typeof v; if (ty === 'number') return Number.isFinite(v) ? Math.round(v * 100) / 100 : 1e9; if (ty === 'boolean' || v === null) return v; if (ty === 'string') return v.length < 240 ? v : undefined; if (ty !== 'object') return undefined;
  if (players.includes(v)) return { $p: v.idx }; if (v.maxHp && enemies.includes(v)) { if (v._id === undefined) v._id = ++entSeq; return { $e: v._id }; }
  if (n > 2) return undefined;
  if (Array.isArray(v)) { if (v.length > 70) return undefined; const L = []; for (const q of v) { const c = fxCifra(q, n + 1); if (c === undefined) return undefined; L.push(c); } return L; }
  if (Object.getPrototypeOf(v) !== Object.prototype) return undefined; const out = {};
  for (const k in v) { if (k[0] === '_' || v[k] === undefined || k === 't' && !v[k]) continue; const c = fxCifra(v[k], n + 1); if (c === undefined) return undefined; out[k] = c; } return out;
}
function fxLee(v) {   // al revés; undefined si el enemigo ya no está
  if (!v || typeof v !== 'object') return v; if (Array.isArray(v)) { const L = v.map(fxLee); return L.includes(undefined) ? undefined : L; }
  if ('$p' in v) return players.find(q => q.idx === v.$p); if ('$e' in v) return enemies.find(e => e._id === v.$e);
  for (const k in v) { const c = fxLee(v[k]); if (c === undefined) return undefined; v[k] = c; } return v;
}
function netFxManda() {
  const q = net.fxq; if (!q || !q.length) return; net.fxq = [];
  const mota = o => o.vx !== undefined && o.w === undefined && o.txt === undefined && o.n === undefined, L = [];   // chispas y polvo: van las que quepan; lo demás, antes
  let g = 0, m = 0; const nm = Math.ceil(q.reduce((s, e) => s + (mota(e[1]) ? 1 : 0), 0) / 14);
  for (const [s, o] of q) { if (mota(o) ? m++ % nm : ++g > 36) continue; const c = fxCifra(o, 0); if (c) L.push([s, c]); }
  if (!L.length) return;
  for (const G of net.peers) {
    if (!G.conn.open) continue; const Q = players.find(p => p.idx === G.idx); if (!Q) continue;
    const hw = G.gview.w / 2 + 420, hh = G.gview.h / 2 + 420, l = L.filter(([, c]) => { const x = c.x ?? c.x1, y = c.y ?? c.y1; return x === undefined || Math.abs(x - Q.x) < hw && Math.abs(y - Q.y) < hh; }); if (!l.length) continue;
    const ch = G.fast && G.fast.open ? G.fast : G.conn, dc = ch.dataChannel; if (dc && dc.bufferedAmount > 90000) continue;
    const msg = { k: 'fx', l }; if (!(G.fast && sendFast(G.fast, msg))) netSendTo(G, msg);
  }
}
function guestFx(l) {
  if (state !== 'netguest' || !game || game.waiting || document.hidden) return; const few = OPT.fx === 'bajo' || autoFew;
  l.forEach(([s, c], i) => { if (few && c.vx !== undefined && i % 2) return; const o = fxLee(c); if (!o) return; const t = o.t || 0; (s ? kfx : rfx)(o); if (t) o.t = t; });
}
// guarda los sonidos para el invitado
function netRecordSfx(type, arg) {
  if (net.role !== 'host' || !netOn() || players.length < 2) return;
  const now = performance.now(), k = type + '·' + (P ? P.idx : 0);   // la cuenta es de cada jugador: el disparo de uno no se come el aviso del otro
  if (net.sfxT[k] && now - net.sfxT[k] < 45) return;
  net.sfxT[k] = now;
  const ev = [type, arg === undefined ? null : arg, P ? P.idx : 0];
  for (const g of net.peers) { const q = g.sfx || (g.sfx = []); if (q.length < 60) q.push(ev); }
}

// ---------- invitado
function guestJoin(idx, dentro) {   // dentro: ya había pedido sitio (viene de la pantalla final)
  const c = CHARS[idx];
  P = me = makePlayer(c, WORLD.w / 2, WORLD.h / 2);
  me.idx = net.myIdx || 1; me.autoAim = autoAimOn; initPlayerExtras(me);
  players = [me];
  enemies = []; bullets = new OA(); ebullets = []; gems = []; items = []; particles = []; texts = []; bolts = []; rings = []; hazards = [];
  slashes = new OA(); timers = new OA(); zones = new OA(); walls = new OA(); markers = new OA(); allies = new OA(); decals = []; minions = new OA(); motes = []; ghosts = new OA();
  stats = { kills: 0, damage: 0, crits: 0, bolts: 0, items: 0, shots: 0, maxHit: 0, reloads: 0, bosses: 0, abilities: 0, ults: 0, perfects: 0 };
  game = { t: 0, wave: 1, phase: 'fight', phaseT: FIGHT_LEN, banner: 0, bannerText: '', bannerSub: '', shake: 0, flash: 0, arena: null, boss: null, beatFlash: 0, stamp: performance.now(), waiting: true };
  keys.clear(); mouse.down = false;
  updateCam();
  showOverlay(null);
  state = 'netguest';
  net.finG = 0; net.cJoin = idx; net.espera = 0; net.tJoin = net.tPide = performance.now(); if (!dentro) netSend({ k: 'join', c: idx, ci: c.id, v: Enlace.version, vw: VW, vh: VH, sk: skJoinTag(idx), eco: Eco.para(c) });
  netStatus('Esperando a que el anfitrión empiece la partida…');
}
// el invitado también ve llegar la nave: mientras le engancha, lo que mande el anfitrión de la partida nueva se guarda y se aplica a mitad de vuelo
const COLA_G = new Set(['props', 'start', 's', 'doors', 'walls', 'qb', 'fx', 'lu', 'luw', 'lud', 'ach', 'forge']);
function guestLlega() { const q = net.colaG || []; net.finG = 0; net.colaG = null; guestJoin(net.cJoin, true); for (const m of q) netGuestData(m); }
function netGuestData(m) {
  if (net.finG) {
    if (m.k === 'nave') { net.finG = 2; showOverlay(null); Rescate.va(guestLlega); return; }
    if (COLA_G.has(m.k)) { const q = net.colaG || (net.colaG = []); q.push(m); if (q.length > 400) { const i = q.findIndex(o => o.k === 's'); q.splice(i < 0 ? 0 : i, 1); } if (m.k === 'start' && !Rescate.on) guestLlega(); return; }
    if (m.k === 'espera') return;
  }
  if (m.k === 'hello') { if (m.v !== Enlace.version) { netSend({ k: 'leave', ver: 1 }); net.myIdx = 0; setTimeout(() => Enlace.fuera(Enlace.OTRA), 250); return; } net.myIdx = m.idx; net.hola = true; return; }
  if (m.k === 'adios') { Enlace.fuera('Tu amigo ha cerrado el juego.'); return; }
  if (m.k === 'full') { Enlace.fuera('Esa partida ya está llena (4 jugadores).'); return; }
  if (m.k === 'espera') { net.espera = 1; if (/^Entrando/.test(net.waitMsg || '')) net.waitMsg = 'Tu amigo está en la pantalla del final de una partida. Entrarás en cuanto vuelva a la base o empiece otra. ' + (MOBILE ? 'Toca la pantalla para volver a tu base.' : 'Pulsa Esc para volver a tu base.'); return; }
  if (m.k === 'fx') { guestFx(m.l); return; }
  if (m.k === 'po') { const rtt = performance.now() - m.t; net.ping = net.ping ? net.ping * 0.7 + rtt * 0.3 : rtt; return; }
  if (m.k === 'props') { chqGen++; if (m.travel && me) { motes = []; Umbral.llega(); } if (m.b) curBiome = m.b; props = m.p.map(q => ({ kind: q[0], x: q[1], y: q[2], v: q[3], s: q[4], solid: q[5] || 0, rot: q[6] || 0, low: q[0] === 'lbplaza' && (q[3] === 2 || q[3] === 4) })); solids = props.filter(o => o.solid); buildSolidGrid(); mapWalls = (m.w || []).map(q => Object.assign({ x: q[0], y: q[1], w: q[2], h: q[3], ice: !!q[4] }, q[5] || {})); if (m.isl) NAMEK_ISL = m.isl; baseWalls = mapWalls.slice(); mapDoors = (m.dr || []).map(q => ({ x: q[0], y: q[1], w: q[2], h: q[3], open: !!q[4], hp: 1, max: 1, door: true })); rebuildWalls(); mapRooms = m.rm || null; if (m.er) curEra = m.er; if (m.ws) { WORLD.w = m.ws; WORLD.h = m.wh || m.ws; } if (m.ft && ftOn()) genProps(); }   // los mapas fotografiados se generan igual en todos
  if (m.k === 'doors') { m.d.forEach((v, i) => { if (mapDoors[i]) mapDoors[i].open = !!v; }); rebuildWalls(); }
  if (m.k === 'qb') { if (props[m.i]) props[m.i].v = m.v; }
  else if (m.k === 'walls') mapWalls = m.w.map(q => Object.assign({ x: q[0], y: q[1], w: q[2], h: q[3], ice: !!q[4] }, q[5] || {}));
  else if (m.k === 'start') {
    if (state !== 'netguest' || !me) return; Eco.abre(m.eco);
    { const y = m.pl.find(q => q.i === m.you); if (y && y.ch !== (me.c.de || me.c.id)) return; }   // aún es la partida con tu personaje de antes: espera a la nueva
    net.gen = m.gen;
    if (m.you !== undefined) { net.myIdx = m.you; me.idx = m.you; }
    const old = players;
    players = m.pl.map(q => {
      if (q.i === me.idx) return me;
      const prev = old.find(o => o.idx === q.i && (o.c.de || o.c.id) === q.ch);
      if (prev) return prev;
      const o = makePlayer(CHARS.find(c => c.id === q.ch) || CHARS[0], WORLD.w / 2, WORLD.h / 2); o.idx = q.i; initPlayerExtras(o); return o;
    });
    if (game.waiting) net.tDentro = performance.now(); game.waiting = false; if ($('over').classList.contains('show')) showOverlay(null); net.lastN = undefined; net.known = {};
  }
  else if (m.k === 's') {
    if (state !== 'netguest' || game.waiting || m.gn !== net.gen) return;
    if (m.n !== undefined) { if (net.lastN !== undefined && m.n <= net.lastN && net.lastN - m.n < 500) return; net.lastN = m.n; }   // foto vieja que llega tarde: fuera
    netApply(m);
  }
  else if (m.k === 'lu') { if (state === 'netguest') { mouse.down = false; showCards(m.d, i => { netSend({ k: 'pick', i }); showWaiting('Esperando…'); }); } }
  else if (m.k === 'luw') { if (state === 'netguest') showWaiting('Tu compañero está eligiendo su mejora. La partida sigue cuando termine.'); }
  else if (m.k === 'lud') { if (state === 'netguest') showOverlay(null); }
  else if (m.k === 'forge') { if (state === 'netguest') { mouse.down = false; buildForgeCards(m.sel, i => { netSend({ k: 'fsel', i }); showOverlay(null); }); } }
  else if (m.k === 'ach') { const a = ACH.find(q => q.id === m.id); if (a) achUnlock(a); }
  else if (m.k === 'over') { if (state === 'netguest') { achGuestEnd(m); const mia = dfPaga(), H = DIFF[m.df], got = Math.floor(((m.kl || 0) * 0.8 + m.w * 15 + m.t / 3) * (H && H.coins < mia.coins ? H : mia).coins);   /* los enemigos son los del anfitrión: nadie cobra por encima de su dificultad */ setCoins(getCoins() + got); const S = stats, N = me.level; showOverlay(null); if (game.vs || game.lobby || game.waiting) { guestJoin(lastCharIdx); Enlace.final(m, got, S, N); } else Enlace.fin(m, got); } }
}
// recibe una lista: los nuevos llegan completos y los que ya estaban solo con lo que cambia
// el invitado recuerda unos segundos todo lo que ha visto, por si una foto llega desordenada
function syncIn(oldList, arr, make, upd, key) {
  const map = new Map(); for (const o of oldList) map.set(o._id, o);
  const kn = key ? ((net.known || (net.known = {}))[key] || (net.known[key] = new Map())) : null, now = nowS();
  const find = id => { let o = map.get(id); if (!o && kn) { const c = kn.get(id); if (c) o = c.o; } return o; };
  const out = [];
  let miss = 0;
  for (const q of arr) {
    if (typeof q === 'number') { const o = find(q); if (o) out.push(o); else miss++; }   // sigue igual
    else if (Array.isArray(q)) { const o = find(q[0]); if (o) { upd(o, q); out.push(o); } else miss++; }
    else { const old = find(q._id); out.push(make(q, old)); }
  }
  if (kn) {
    for (const o of out) kn.set(o._id, { o, t: now });
    if (Math.random() < 0.05) for (const [id, c] of kn) if (now - c.t > 3) kn.delete(id);
  }
  if (miss) { net.miss = (net.miss || 0) + miss; if (net.miss > 20 && !(net.rsT > now)) { net.rsT = now + 2; net.miss = 0; netSend({ k: 'rs' }); } }
  return out;
}
const ownerOf = q => players.find(p => p.idx === q.oi) || players[0];
// a los demás se les dibuja un poco en el pasado (unas 2 fotos), entre dos fotos, para que se muevan suaves
let INTERP = 0.1;
const nowS = () => performance.now() / 1000;
function addSample(o, t, x, y) { const s2 = o._smp || (o._smp = []); s2.push([t, x, y]); if (s2.length > 6) s2.shift(); }
function sampleAt(o, T) {
  const s2 = o._smp; if (!s2 || !s2.length) return null;
  if (T <= s2[0][0]) return s2[0];
  for (let i = s2.length - 1; i > 0; i--) {
    const a2 = s2[i - 1], b2 = s2[i];
    if (T >= a2[0] && T <= b2[0]) { const f = (T - a2[0]) / Math.max(0.0001, b2[0] - a2[0]); return [T, a2[1] + (b2[1] - a2[1]) * f, a2[2] + (b2[2] - a2[2]) * f]; }
  }
  const l = s2[s2.length - 1], pv = s2.length > 1 ? s2[s2.length - 2] : l, dtS = Math.max(0.0001, l[0] - pv[0]), ex = Math.min(0.12, T - l[0]);
  return [T, l[1] + (l[1] - pv[1]) / dtS * ex, l[2] + (l[2] - pv[2]) / dtS * ex];   // sin foto nueva: sigue un poquito en la misma dirección
}
function netApply(sn) {
  // reloj del anfitrión: la última foto marca la hora (su reloj se para al elegir mejora y va más lento si está muy cargado)
  const arr = nowS();
  if (net.lastArr !== undefined) { const gap = Math.min(0.3, arr - net.lastArr); net.gap = net.gap === undefined ? gap : net.gap * 0.95 + gap * 0.05; INTERP = clamp(net.gap * 2.2 + 0.02, 0.08, 0.13); }
  net.lastArr = arr;
  const est = sn.t - nowS();
  if (net.clk === undefined || est > net.clk) net.clk = est;   // la foto que llega más rápido marca la hora
  else if (net.clk - est > 0.2) net.clk = est;                 // el anfitrión se ha parado o va lento: se corrige ya
  else net.clk += (est - net.clk) * 0.2;
  game.lobby = !!sn.lb; net.pausa = !!sn.ps; game.mode = sn.md; game.stoneMap = sn.sm || undefined; net.hostMap = sn.lm; if (sn.lb) net.hostEs = sn.es; game.t = sn.t; game.wave = sn.w; game.phase = sn.ph; game.phaseT = sn.pt; Object.assign(stats, sn.st);
  if (sn.bn) { game.bannerText = sn.bn[0]; game.bannerSub = sn.bn[1]; game.banner = sn.bn[2]; game.bannerWho = sn.bn[3] || ''; game.bannerPi = sn.bn[4] || 0; } else game.banner = 0;
  game.arena = sn.ar ? { x: sn.ar[0], y: sn.ar[1], r: sn.ar[2], target: sn.ar[2] } : null;
  if (sn.mev) { const M = sn.mev; game.power = M.pw; game.cheer = M.ch; game.night = M.ng || 0; game.ecl = M.ec || 0; game.gateF = M.gf || 0;
    game.trex = M.tr ? { x: M.tr[0], y: M.tr[1], ang: M.tr[2], step: M.tr[3], bite: M.tr[4], roar: M.tr[5], tgt: M.tr[6] >= 0 ? players.find(q => q.idx === M.tr[6]) : null } : null;
    game.jr = M.jr ? { x: M.jr[0], dir: M.jr[1], warn: M.jr[2] } : null;
    if (M.ct) { if (!game.ctraps || game.ctraps.length !== M.ct.length) { game.ctraps = []; for (let k = 0; k < M.ct.length; k++) { const a = k * TAU / 10 + 0.3, rr = k % 2 ? 520 : 900; game.ctraps.push({ x: COLI.x + Math.cos(a) * rr, y: COLI.y + Math.sin(a) * rr, st: 0 }); } } M.ct.forEach((v, i) => game.ctraps[i].st = v); } else game.ctraps = null;
    game.carts = M.ca ? M.ca.map(c => ({ x: c[0], y: c[1], a: c[2] })) : null; }
  game.boss = sn.bo ? { name: sn.bo[0], hp: sn.bo[1], maxHp: sn.bo[2], dead: false } : null;
  game.portal = sn.po ? { x: sn.po[0], y: sn.po[1], t: sn.po[2], life: sn.po[3], to: sn.po[4], tva: sn.po[5], era: sn.po[6] } : null;
  if (sn.iv) { sn.iv.to = sn.iv.mu; sn.iv.c = sn.iv.co; }   // pack() no manda «to» ni «c»
  for (const [k, v] of [['inv', sn.iv], ['res', sn.re]]) { const o = game[k]; if (v && o && o.x === v.x && o.f === v.f) { if (Math.abs(o.t - v.t) < .3) v.t = o.t + (v.t - o.t) * .2; v._t = o._t; } game[k] = v || null; }
  Versus.red(sn.vs); Charlas.red(sn.hb); Oleadas.red(sn.ol); Compa.red(sn.mcs); Terreno.red(sn.rt);
  game.du = sn.du ? { i: sn.du[0], t: sn.du[1] } : null;   // ulti combinada
  if (sn.cj) { const j = game.cj; if (j && j.f === sn.cj.f && j.k === sn.cj.k && Math.abs(j.t - sn.cj.t) < .3) sn.cj.t = j.t + (sn.cj.t - j.t) * .2; game.cj = sn.cj; } else if (game.cj && game.cj.f === 1) game.cj = null;   // jefe que entra o que cae
  game.shake = Math.max(game.shake * 0.5, sn.fx[0]); game.flash = sn.fx[1]; game.beatFlash = sn.fx[2];
  for (const q of sn.pl) {
    const Q = players.find(p2 => p2.idx === q.i); if (!Q) continue;
    const d = q.d;
    if (Q === me) { delete d.angle; delete d.aimX; delete d.aimY; delete d.autoAim; }
    if ('upgJson' in d) { try { Q.upgrades = JSON.parse(d.upgJson); } catch (err) {} delete d.upgJson; }
    if (Array.isArray(d.syn)) d.syn = new Set(d.syn);
    Object.assign(Q, d);
    if (Q === me) guestReconcile(q.p[0], q.p[1], q.ak, q.ap);
    else { addSample(Q, sn.t, q.p[0], q.p[1]); if (Q._snap === undefined) { Q.x = q.p[0]; Q.y = q.p[1]; Q._snap = 1; } }
  }
  enemies = syncIn(enemies, sn.en, (q, old) => {
    const e = old || { wob: Math.random() * 6, flash: 0 };
    if (q.type === 'jefe' || !old) Object.assign(e, q);
    e.t = ETYPES[e.type]; addSample(e, sn.t, q.x, q.y);
    if (!old) { e.x = q.x; e.y = q.y; }
    return e;
  }, (e, q) => {
    addSample(e, sn.t, q[1], q[2]);
    const f = q[4]; let i = 5;
    e.hp = e.maxHp * q[3] / 1000; e.flash = f & 1 ? 0.05 : 0; e.stun = f & 2 ? 1 : 0; e.slow = f & 4 ? 1 : 0; e.frozen = f & 8 ? 1 : 0; e.ghostly = !!(f & 16); e.shootT = f & 32 ? 0.1 : 1; e.charm = f & 64 ? 1 : 0;
    e.scared = f & 1024 ? 1 : 0; if (f & 4096) { e.stoneF = false; e.stoneT = game.t + (e._st ? .4 : 3); } else if (e.stoneT) e.stoneT = 1e-9; e.dot = f & 256 ? { color: q[i++] } : null; if (f & 128) e.fuse = q[i++]; else delete e.fuse; e.frost = f & 512 ? q[i++] : 0; e.fcold = f & 2048 ? q[i++] : 0; e.guard = f & 16384 ? 1 : 0; if (f & 8192) { e.fm = q[i++]; const a = q[i++]; e.fa = a === null ? undefined : a; e.fv = q[i++]; e.hundido = !!q[i++]; if (e.type === 'devorador' && e.fv) e.r = e.fv; }
    e.ktMk=q[i++]||0;e.ktMkO=q[i++];e.ktMkT=q[i++]||0;e.nvWet=q[i++]||0;e.kvScan=q[i++]||0;e.nvWeak=q[i++]||0;e.kvVisto=q[i++]||0;e.kvOjo=q[i++]||0;e.gfCall=q[i++]||0;e.ktTS=q[i]||0;
  }, 'en');
  Versus.redBlancos();
  const setB = (b, q) => { b.x0 = q[1]; b.y0 = q[2]; b.vx = q[3]; b.vy = q[4]; b.t0 = sn.t; if (q.length > 5) b.ret = !!q[5]; };
  bullets = syncIn(bullets, sn.bu, (q, old) => old && old.x0 !== undefined ? old : Object.assign(q, { o: ownerOf(q), hit: [], vx: q.vx ?? 0, vy: q.vy ?? 0, x0: q.x, y0: q.y, t0: sn.t }), setB, 'bu');
  zones = syncIn(zones, sn.zo, (q, old) => old ? Object.assign(old, q, { o: ownerOf(q) }) : Object.assign(q, { o: ownerOf(q) }), (z, q) => { z.x = q[1]; z.y = q[2]; z.r = q[3]; z.t = q[4]; z.life = q[5]; if (q.length > 6) z.hp = q[6]; if(q.length>10){z.a=q[7];z.len=q[8];z.kick=q[9];if(q[10]>=0)z.hitT=q[10]} }, 'zo');
  ebullets = syncIn(ebullets, sn.eb, (q, old) => old || ({ _id: q._id, x: q.q[0], y: q.q[1], x0: q.q[0], y0: q.q[1], t0: sn.t, vx: q.q[2], vy: q.q[3], color: q.q[4], r: q.q[5], arrow: !!q.q[6] }), setB, 'eb');
  worldStones = (sn.ws || []).map(q => ({ k: q[0], x: q[1], y: q[2] }));   // gemas de Thanos repartidas por el mapa
  gems = sn.ge.map(g => ({ x: g[0], y: g[1], v: g[2] }));
  items = sn.it.map(i => ({ key: i[0], x: i[1], y: i[2], t: game.t, life: 1e9, bob: 0 }));
  walls = sn.wa.map(w => Object.assign(w, { o: ownerOf(w) }));
  allies = sn.al.map(al => Object.assign(al, { c: charById(al.cid), o: ownerOf(al) }));
  { const V = new Map(minions.map(m => [m.nid, m])); minions = sn.mn.map(m => Object.assign(V.get(m[5]) || {}, { x: m[0], y: m[1], color: m[2], bob: m[3], kind: m[4] || undefined, nid: m[5], t: m[6] })); }   // el mismo brote sigue siendo el mismo: si no, «nacía» otra vez en cada foto
  hazards = sn.hz;
  const fewFx = OPT.fx === 'bajo' || autoFew;
  sn.pa.forEach((q, i) => { if (!fewFx || i % 2 === 0) particles.push({ x: q[0], y: q[1], vx: q[2], vy: q[3], t: 0, life: q[4], color: q[5], size: q[6] }); });
  if (particles.length > 1200) particles.splice(0, particles.length - 1200);
  if (sn.bs) for (const q of sn.bs) burstLocal(q[0], q[1], q[2], q[3], q[4], q[5]);
  for (const q of sn.ri) rings.push({ x: q[0], y: q[1], r: 0, max: q[2], color: q[3], life: q[4], t: q[5], boom: q[6] });
  for (const q of sn.bl) bolts.push({ pts: q.pts.map(p2 => ({ x: p2[0], y: p2[1] })), t: 0, life: q.life, dark: !!q.dark, needle: !!q.needle, red: !!q.red, gold: !!q.gold, w: q.w });
  for (const q of sn.tx) addText(q[0], q[1], q[2], q[3], q[4], !!q[5], q[6]);
  if (sn.nu) for (const q of sn.nu) { const M = net.numE || (net.numE = new Map()); let e = enemies.find(e => e._id === q[0]); if (e) M.set(q[0], e); else e = M.get(q[0]) || { x: q[1], y: q[2], r: 0 }; if (M.size > 300) M.clear(); if (OPT.nums === 'all' || (OPT.nums === 'crit' && q[4])) Pulido.num(e, q[3], !!q[4]); }
  for (const q of sn.sl) slashes.push(Object.assign(q, { o: ownerOf(q) }));
  for (const q of sn.de) { if (decals.length > 220) decals.shift(); decals.push({ x: q[0], y: q[1], r: q[2], color: q[3], t: 0, rot: q[4] }); }
  for (const q of sn.mk) { q.o = ownerOf(q); if (q.tid) q.target = enemies.find(e => e._id === q.tid); markers.push(q); }
  for (const q of sn.gh) ghosts.push(Object.assign(q, { o: ownerOf(q) }));
  if (document.hidden) { particles.length = rings.length = bolts.length = texts.length = 0; slashes.length = ghosts.length = 0; return; }   // en otra pestaña no se pinta: que no se amontonen los efectos
  for (const q of sn.sf) if (!(PERSONAL_SFX.has(q[0]) && q[2] !== me.idx)) asP(players[q[2]] || me, () => sfx(q[0], q[1] === null ? undefined : q[1]));
}
// ---------- predicción: tu personaje se mueve en tu pantalla al instante; el anfitrión manda dónde está de verdad
// y si no coincide se corrige poco a poco (o de golpe si la diferencia es muy grande, por ejemplo al cruzar un portal)
function canPredict() {
  return !Rescate.para() && !Jefes.quieto() && !me.dead && !(me.cae > 0) && !(me.vi > 0) && !(me.fusIn > 0) && !(me.baja > 0) && !me.dash && !me.rush && !me.flight && !me.web && !(me.svx && Math.hypot(me.svx, me.svy) > 1) && !(me.boost > 0 && esForja(me))
    && !me.mechDrop && !Nuevas.lleva(me) && !me.jump && !(me.duoB > 0) && !me.zip && !me.projRun && !(me.sgFly > 0) && !(me.bkUlt > 0) && !(me.c.id === 'rayo' && me.drive > 0) && !$('levelup').classList.contains('show');
}
function guestReconcile(sx, sy, ak, ap) {
  net.srvX = sx; net.srvY = sy;
  if (ap) { sx = ap[0]; sy = ap[1]; }   // dónde estaba cuando le llegó esa tecla al anfitrión
  if (me._snap === undefined) { me.x = sx; me.y = sy; me._snap = 1; net.hist = []; return; }
  if (!canPredict()) { net.hist = []; net.corr = null; net.saltoT = game.t; return; }
  const h = (net.hist || []).find(q => q.n === ak);
  net.hist = (net.hist || []).filter(q => q.n > ak);
  if (!h) return;
  const ex = sx - h.x, ey = sy - h.y;
  if (Math.hypot(ex, ey) > 160) { me.x += ex; me.y += ey; for (const q of net.hist) { q.x += ex; q.y += ey; } net.corr = null; return; }
  net.corr = { x: ex, y: ey };
}
function guestPredict(dt) {
  if (!canPredict()) {   // en movimientos especiales (embestidas, vuelos...) manda el anfitrión
    if (net.srvX !== undefined) { const k = Math.min(1, dt * 18); if (Math.hypot(net.srvX - me.x, net.srvY - me.y) > 300) { me.x = net.srvX; me.y = net.srvY; } else { me.x += (net.srvX - me.x) * k; me.y += (net.srvY - me.y) * k; } }
    return;
  }
  let mx = 0, my = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
  const len = Math.hypot(mx, my); if (len) { mx /= len; my /= len; }
  me.moving = len > 0; me._mdx = mx; me._mdy = my;
  const sp = moveSpeed();
  me.x = clamp(me.x + mx * sp * dt, me.r, WORLD.w - me.r); me.y = clamp(me.y + my * sp * dt, me.r, WORLD.h - me.r);
  if (game.arena) keepInArena(me, game.arena);
  pushOutSolids(me); Choque.yo(dt); pushOutSolids(me);
  if (net.corr) {   // corrección suave
    const k = Math.min(1, dt * (game.t - net.saltoT < .7 && game.t >= net.saltoT ? 16 : 6)), cx2 = net.corr.x * k, cy2 = net.corr.y * k;
    me.x += cx2; me.y += cy2; net.corr.x -= cx2; net.corr.y -= cy2;
    for (const q of net.hist || []) { q.x += cx2; q.y += cy2; }
    if (Math.abs(net.corr.x) + Math.abs(net.corr.y) < 0.5) net.corr = null;
  }
}
// el invitado mueve las cosas entre un paquete y el siguiente para que todo se vea suave
function guestUpdate(dt) {
  if (game.waiting) { updateCam(dt); return; }
  dfUsa(); dt *= Versus.ritmo(); game.t += dt; Versus.redPaso(dt / Versus.ritmo()); Capsula.red(dt); Umbral.red(dt); Jefes.red(dt); Capsula.tick(); Umbral.tick();
  // hora del anfitrión ahora mismo (como mucho 0,1 s después de la última foto) y hora a la que se dibuja a los demás
  const hostNow = nowS() + (net.clk || 0), T = hostNow - INTERP;
  guestPredict(dt);
  for (const Q of players) { if (Q === me) continue; const sm = sampleAt(Q, T); if (sm) { Q.x = sm[1]; Q.y = sm[2]; } }
  for (const e of enemies) { const sm = sampleAt(e, T); if (sm) { e.x = sm[1]; e.y = sm[2]; } e.wob += dt * 8; e.flash -= dt; }
  for (const b of bullets) {   // las balas propias se ven sin retraso; las demás, al mismo tiempo que los enemigos
    const tb = (b.o === me ? hostNow : T) - b.t0;
    b.x = b.x0 + b.vx * tb; b.y = b.y0 + b.vy * tb; if (b.life !== undefined) b.life = Math.max(.01, b.life - dt);
    b.rot = (b.rot || 0) + dt * (b.style === 'boomerang' ? 20 : b.style === 'knife' ? 14 : b.style === 'card' ? 16 : b.style === 'spike' ? 9 : b.style === 'saberthrow' ? 22 : 0);
  }
  for (const b of ebullets) { const tb = T - b.t0; b.x = b.x0 + b.vx * tb; b.y = b.y0 + b.vy * tb; }
  for (const z of zones) z.t += dt;
  blockList = zones.filter(z => z.type === 'block' && z.hp > 0);
  for (const m of markers) m.t += dt;
  markers = markers.filter(m => m.t < m.life);
  for (const gh of ghosts) gh.t += dt;
  ghosts = ghosts.filter(gh => gh.t < gh.life);
  for (const h of hazards) { h.t += dt; if (h.kind === 'quake') h.r = h.max * Math.min(1, h.t / h.life); }
  for (const mn of minions) mn.bob += dt * 12;
  if (game.banner > 0) game.banner -= dt;
  if (game.portal) game.portal.t += dt; Eventos.red(dt); Duos.red(dt);
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 30);
  if (game.flash > 0) game.flash -= dt;
  if (game.beatFlash > 0) game.beatFlash -= dt;
  updateEffects(dt);
  updateCam(dt); VersusVista.camara(dt);
  // apunta con el ratón (o solo, con el autoapuntado)
  let ax = mouse.rx + cam.x, ay = mouse.ry + cam.y;
  if (me.autoAim) { const tg = autoTarget(); if (tg) { ax = tg.x; ay = tg.y; } }
  else { ax = mouse.x + cam.x; ay = mouse.y + cam.y; }
  me.aimX = ax; me.aimY = ay;
  me.angle = Math.atan2(ay - me.y, ax - me.x);
}
function guestEv(e, extra) { if (me) netSend(Object.assign({ k: 'ev', e, ax: Math.round(me.aimX), ay: Math.round(me.aimY) }, extra || {})); }
function guestKeyUpQ(e) { if (e.code === 'KeyQ' && me && me.qHeld) { const held = performance.now() - me.qHeld; me.qHeld = 0; guestEv(held > 350 ? 'ultsw' : 'ult'); } }
function guestKey(e) {
  keys.add(e.code);
  const num = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 }[e.code];
  if ($('levelup').classList.contains('show')) { if (num !== undefined && !e.repeat && levelUpPick && performance.now() >= cardsReadyAt) levelUpPick(num); return; }
  if ($('forge').classList.contains('show')) { if (e.code === 'Escape') showOverlay(null); return; }
  if (e.repeat) return;
  if ($('pause').classList.contains('show')) { if (e.code === 'Escape' || e.code === 'Enter') showOverlay(null); return; }
  if ($('over').classList.contains('show')) { if (e.code === 'Enter') Enlace.espera(); return; }
  if (e.code === 'Space') guestEv('ab');
  else if (e.code === 'KeyQ') { if (game && game.lobby && Eco.m?.q()) return; if (hasAltUlt(me)) me.qHeld = performance.now(); else guestEv('ult'); }
  else if (e.code === 'KeyC') { if (me && me.c.id === 'espina') toolWheel = { x: VW / 2, y: VH / 2, t0: performance.now() }; else guestEv('sec'); }
  else if (e.code === 'KeyR') guestEv('rl');
  else if (num !== undefined && me && AIX[me.c.id]?.recarga) guestEv('rl', { n: num });
  else if (e.code === 'KeyV') guestEv('lvl');
  else if (e.code === 'KeyG') guestEv('fuse');
  else if (e.code === 'KeyE') { if (game.lobby) lobbyInteract(); else guestEv('door'); }
  else if (e.code === 'KeyP') toggleAutoAim();
  else if (e.code === 'KeyL' && me && me.autoAim) { mouse.down = true; guestEv('tap', { tt: game.t }); }
  else if (e.code === 'Escape') Enlace.pausa();
}
function guestKeyUp(e) {
  if (e.code === 'Space') guestEv('abUp');
  if (e.code === 'KeyL' && me && me.autoAim) mouse.down = false;
}
function guestMouse(e, down) {
  if ($('levelup').classList.contains('show') || $('forge').classList.contains('show')) return;
  if (e.button === 0 && down) { mouse.down = true; guestEv('tap', { tt: game.t }); }
  else if (e.button === 2) guestEv(down ? 'ab' : 'abUp');
}
setInterval(() => {
  if (net.role !== 'guest' || state !== 'netguest' || !netOn() || !me || game.waiting || Rescate.para()) return;
  const h = c => keys.has(c);
  const kk = (h('KeyW') || h('ArrowUp') ? 1 : 0) | (h('KeyA') || h('ArrowLeft') ? 2 : 0) | (h('KeyS') || h('ArrowDown') ? 4 : 0) | (h('KeyD') || h('ArrowRight') ? 8 : 0);
  net.seq = (net.seq || 0) + 1;
  (net.hist || (net.hist = [])).push({ n: net.seq, x: me.x, y: me.y });
  if (net.hist.length > 60) net.hist.shift();
  const im = { k: 'in', sq: net.seq, kk, ax: Math.round(me.aimX), ay: Math.round(me.aimY), d: mouse.down ? 1 : 0, vw: VW, vh: VH, pg: Math.round(net.ping || 0), lc: Math.round(INTERP * 1000) };
  if (!(net.fast && sendFast(net.fast, im))) netSend(im);
}, 40);
// ping: el invitado pregunta cada segundo cuánto tarda la respuesta
setInterval(() => { if (net.role === 'guest' && netOn()) { const m = { k: 'pi', t: performance.now() }; if (!(net.fast && sendFast(net.fast, m))) netSend(m); } }, 1000);

// =============================================================== bucle principal
let lastT = performance.now(), frameAvg = 1 / 60, autoFew = false;
// ---------- controles táctiles
const joy = { id: null, on: false, ox: 0, oy: 0, x: 0, y: 0 };
function joyKeys() {   // el joystick pulsa W/A/S/D (así funciona igual en el anfitrión y en el invitado)
  for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) keys.delete(k);
  if (!joy.on) return;
  const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy); if (d < 12) return;
  const a = Math.atan2(dy, dx), s8 = Math.round(a / (Math.PI / 4));
  const dirs = { 0: ['KeyD'], 1: ['KeyD', 'KeyS'], 2: ['KeyS'], 3: ['KeyA', 'KeyS'], 4: ['KeyA'], '-4': ['KeyA'], '-3': ['KeyA', 'KeyW'], '-2': ['KeyW'], '-1': ['KeyD', 'KeyW'] };
  for (const k of dirs[s8] || []) keys.add(k);
}
function joyVec() { if (!joy.on) return null; const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy); return d < 12 ? null : { x: dx / d, y: dy / d }; }
function enableMobile() {
  if (!MOBILE) { MOBILE = true; resize(); }
  if (!autoAimOn) { autoAimOn = true; if (me) me.autoAim = true; }
}
cv.addEventListener('touchstart', e => {
  enableMobile(); e.preventDefault();
  for (const t of e.changedTouches) if (joy.id === null && t.clientX < window.innerWidth * 0.55) { joy.id = t.identifier; joy.on = true; joy.ox = joy.x = t.clientX / ZOOM; joy.oy = joy.y = t.clientY / ZOOM; }
  joyKeys();
}, { passive: false });
cv.addEventListener('touchmove', e => {
  e.preventDefault();
  for (const t of e.changedTouches) if (t.identifier === joy.id) { joy.x = t.clientX / ZOOM; joy.y = t.clientY / ZOOM; const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy), M = 70; if (d > M) { joy.ox = joy.x - dx / d * M; joy.oy = joy.y - dy / d * M; } }
  joyKeys();
}, { passive: false });
const joyEnd = e => { for (const t of e.changedTouches) if (t.identifier === joy.id) { joy.id = null; joy.on = false; } joyKeys(); };
cv.addEventListener('touchend', joyEnd); cv.addEventListener('touchcancel', joyEnd);
for (const el of document.querySelectorAll('#touchUI .tb')) {   // los botones mandan la tecla correspondiente
  const code = el.dataset.k;
  el.addEventListener('touchstart', e => { e.preventDefault(); enableMobile(); el.classList.add('down'); window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code })); }, { passive: false });
  const up = e => { e.preventDefault(); el.classList.remove('down'); window.dispatchEvent(new KeyboardEvent('keyup', { code, key: code })); };
  el.addEventListener('touchend', up, { passive: false }); el.addEventListener('touchcancel', up, { passive: false });
}
function mobileTick() {   // dispara solo cuando hay un enemigo a tiro
  const ui = $('touchUI'), playing = state === 'playing' || state === 'netguest';
  const anyOverlay = document.querySelector('.overlay.show');
  ui.classList.toggle('on', MOBILE && playing && !anyOverlay && !lobbyPanel);
  if (!MOBILE || !playing || !me) return;
  $('tbLvl').classList.toggle('off', !(me.pendingUps > 0) || !!game.lobby);
  $('tbSec').classList.toggle('estrena', Pistas.nueva(me) > 0);   // recién conseguida: late hasta que se usa
  $('tbSec').classList.toggle('off', !(me.fusKind || me.c.id === 'espina' || me.c.id === 'paragon' || (me.evoSec && EVO[me.c.id] && EVO[me.c.id].sec) || (me.c.id === 'thanos' && (me.stones || []).length > 1)));
  $('tbArma').classList.toggle('off', !AIX[me.c.id]?.recarga); { const n = AIX[me.c.id]?.cambio || 'Arma'; if ($('tbArma').textContent !== n) $('tbArma').textContent = n; } Compa.movil();
  if (!me.autoAim) me.autoAim = true;
  const Q = me; let tg = null;
  if (P === Q) tg = autoTarget();
  if (game.mode === 'hielo') { mouse.down = !!DHX.atk; if (DHX.atk) { mouse.tap = 0.25; if (Q.c.kind === 'strum') { mouse.strumTap = true; mouse.tapTime = game.t; } } return; }   // Reino Helado: solo ataca si mantienes el botón ⚔ (glaciar.js)
  const c = Q.c, reach = AIX[c.id]?.alcance ? AIX[c.id].alcance(Q) : c.kind === 'melee' || c.kind === 'spin' ? (c.reach || 70) * (Q.reachMult || 1) + 80 : c.kind === 'strum' ? 260 : Math.min(c.range || 620, 650);
  const inRange = tg && Math.hypot(tg.x - Q.x, tg.y - Q.y) < reach + (tg.r || 0);
  if (inRange) { mouse.down = true; mouse.tap = 0.25; if (c.kind === 'strum') { mouse.strumTap = true; mouse.tapTime = game.t; } } else mouse.down = false;
}
function drawJoystick() {
  if (!MOBILE || !joy.on) return;
  ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; aro(ctx, joy.ox, joy.oy, 70);
  ctx.fillStyle = 'rgba(255,255,255,.12)'; circle(joy.ox, joy.oy, 70); ctx.fill();
  ctx.globalAlpha = 0.8; ctx.fillStyle = '#e2e8f0'; circle(joy.x, joy.y, 28); ctx.fill(); ctx.restore();
}
let panelN = 0;
// Si el equipo no llega, lo primero es dibujar menos partículas: la imagen sigue igual de nítida. Solo si va mal de verdad (menos de 36 o de 29 fotogramas por segundo
// durante un rato) se dibujan menos píxeles, y poco, porque se nota borroso. Cuando sobra tiempo vuelve todo a lo de siempre.
const NZ_MAX = 1.5, NZ_PC = !!window.ASEDIO_PC;   // «Máxima»: se dibuja con más píxeles de los que tiene la pantalla y se reduce. En el programa de escritorio se sube ahí sola si va sobrado
const NZ = { i: 0, m: 1 / 60, espera: 2, bien: 0, tarda: 15, sube: -99, antes: 0, ultimo: 0, mal: 0, t: 0 }, NZ_NIVEL = [[1, 0], [1, 1], [.9, 1], [.8, 1]], NZ_TOPE = [.0215, .0275, .0345, 9], NZ_FIJA = { maxima: NZ_MAX, alta: 1, media: .7, baja: .55 }, NZ_VUELVE = [0, 0, 1, 2];
if (MOBILE) {   // en una pantalla pequeña unos píxeles menos apenas se notan y un tirón sí: baja antes y más
  NZ_NIVEL.splice(0, 9, [1, 0], [1, 1], [.85, 1], [.7, 1], [.55, 1]); NZ_TOPE.splice(0, 9, .0205, .022, .024, .028, 9); NZ_VUELVE.splice(0, 9, 0, 0, 1, 2, 3); }
if (NZ_PC) { NZ_NIVEL.unshift([NZ_MAX, 0]); NZ_TOPE.unshift(.0195); NZ_VUELVE.splice(0, 4, 0, 0, 1, 2, 3); NZ.i = 1; }
function nitidezPon(v, fx) { const D = Math.min(window.devicePixelRatio || 1, 2); fxAuto = fx ? 'normal' : null; v = Math.min(Math.max(v, Math.min(1, .7 / D)), Math.max(1, 2 / D)); if (v !== NITIDEZ) { NITIDEZ = v; resize(); } }
function nitidezNivel(i) { NZ.ultimo = NZ.m; NZ.i = i; NZ.espera = 1.2; NZ.prueba = i > 1 + NZ_PC ? 1.5 : 0; NZ.bien = 0; nitidezPon(...NZ_NIVEL[i]); }
function nitidezAuto(s) {   // s: segundos de verdad desde el fotograma anterior
  if (OPT.res && OPT.res !== 'auto') { NZ.i = 0; NZ.fija = 1; nitidezPon(NZ_FIJA[OPT.res] || 1, 0); return; }
  if (NZ.fija) { NZ.fija = 0; nitidezNivel(NZ_PC ? 1 : 0); }
  if (s > .25 || !(game && (state === 'playing' || state === 'netguest')) || (game.lobby && lobbyPanel)) return;
  NZ.t += s; NZ.m += (s - NZ.m) * Math.min(.3, s * 3.2); NZ.espera -= s;
  if (NZ.espera > 0) return;
  if (NZ.prueba > 0 && (NZ.prueba -= s) <= 0 && NZ.m > NZ.ultimo * .96) { nitidezNivel(1 + NZ_PC); NZ.espera = 120; return; }   // el freno no son los píxeles: vuelve la imagen nítida
  if (NZ.m > NZ_TOPE[NZ.i]) {
    NZ.bien = 0; if ((NZ.mal += s) < 1.4) return;   // un tirón suelto no cuenta
    NZ.mal = 0; if (NZ.t - NZ.sube < 8) NZ.tarda = Math.min(240, NZ.tarda * 2.5); nitidezNivel(NZ.i + 1);
  } else if ((NZ.mal = 0, NZ.m < .0178) && NZ.i > 0) { NZ.bien += s; if (NZ.bien > NZ.tarda) { NZ.sube = NZ.t; nitidezNivel(NZ_VUELVE[NZ.i]); } } else NZ.bien = 0;
}
let antesT = 0;
function frame(now, manual) {
  const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000)), enMenu = !manual && typeof Menu !== 'undefined' && Menu.on;
  if (enMenu) { let solo = true; try { solo = Menu.cuadro(dt); } catch (err) { console.error(err); Menu.on = false; document.body.classList.remove('enmenu'); $('mp').hidden = true; } Precarga.menu(dt); Fogon.paso(Precarga.base ? 4 : 9); if (solo) { lastT = now; requestAnimationFrame(frame); return; } }   // menú principal: el juego de debajo espera
  if (Precarga.on) { let ya = true; try { ya = Precarga.cuadro(dt); } catch (err) { console.error(err); } lastT = now; if (!ya) { if (!manual) requestAnimationFrame(frame); return; } }   // pantalla de carga (precarga.js)
  if (!manual && !enMenu) nitidezAuto((now - lastT) / 1000);
  lastT = now;
  // si el ordenador va justo un buen rato, se dibujan menos partículas (y se vuelve a lo normal cuando va bien)
  if (!manual && (state === 'playing' || state === 'netguest')) { frameAvg = frameAvg * 0.97 + dt * 0.03; if (frameAvg > 0.026) autoFew = true; else if (frameAvg < 0.019) autoFew = false; }
  const r0 = performance.now(), hace = (now - antesT) / 1000; antesT = now; let r1 = r0;
  try {
    if (!manual) mobileTick();
    Baldosas.tic(dt); Rescate.paso(dt); if (state === 'playing') { if (!Rescate.para()) update(dt); }
    else if (state === 'netguest') guestUpdate(dt);
    else if (state === 'dead') {
      updateEffects(dt); Caida.paso(dt);
      game.deathT -= dt;
      if (game.deathT <= 0) showGameOver();
    }
    if (net.role === 'host' && game && state !== 'menu' && state !== 'gameover') netHostTick(dt);
    r1 = performance.now(); if (P) { if (manual || !(game && game.lobby && lobbyPanel) || (lobbyPanel !== 'mjPanel' && !(panelN++ % 4))) { net.pinta = true; try { render(); } finally { net.pinta = false; } drawJoystick(); } } else renderMenuBg(dt);   // con un panel delante, la base se repinta a un cuarto de velocidad
  } catch (err) {
    console.error(err);
  }
  Fogon.paso(manual || dt < .02 ? 3 : 1.5);   // dibujos que se preparan a ratos (fogon.js)
  if (!manual) { Rendimiento.cuadro(hace, r1 - r0, performance.now() - r1); requestAnimationFrame(frame); }
}

// acceso para pruebas desde la consola
window.__asedio = {
  get state() { return state; }, get P() { return P; }, get game() { return game; }, get stats() { return stats; },
  get enemies() { return enemies; }, get items() { return items; }, get gems() { return gems; }, get ebullets() { return ebullets; },
  get bullets() { return bullets; }, get slashes() { return slashes; }, get bolts() { return bolts; }, get worldStones() { return worldStones; }, propSprite: (k, v) => propSprite(k, v), setBiome: b => { curBiome = b; }, get zones() { return zones; }, get walls() { return walls; }, get allies() { return allies; },
  get players() { return players; }, dbg: () => ({ CHARS, PERKS, LEGENDARY, EVO, UPGRADES }), get me() { return me; }, get hazards() { return hazards; }, get markers() { return markers; }, newGame: (i, map) => { if (map) { const o = OPT.map; OPT.map = map; newGame(i); OPT.map = o; } else newGame(i); }, net, setState: v => { state = v; },
  release: () => releaseAbility(), withPlayer: (q, f) => withPlayer(q, f),
  spawnItem: k => spawnItemNear(k, P.x + 60, P.y), kill: e => killEnemy(e), giveXp: v => gainXp(v), startBoss: () => { game.wave = Math.max(game.wave, BOSS_EVERY - 1); nextWave(); },
  spawn: (type, dx, dy) => spawnEnemy(type, { x: P.x + dx, y: P.y + dy }), useAbility: () => useAbility(), useUlt: () => useUlt(),
  bin: BIN, compact: (sn) => compactSnap(sn, sn.vc[0], sn.vc[1]), snapOf: g => netSnapshot(g, { pa: [], tx: [], ri: [], bl: [], sl: [], de: [], mk: [], gh: [], bs: [], nu: [] }),
  get chars() { return CHARS.map(c => c.id); }, avatar: (cv2, id, x, y, a, o) => { withCtx(cv2.getContext('2d'), () => drawAvatar(charById(id), x, y, a, Object.assign({ t: 1.3 }, o || {}))); },
  portal: () => { spawnPortal(); return game.portal; }, get biome() { return curBiome; }, travel: to => travelTo(to), setEra: e => { curEra = e; }, get props() { return props; }, get doors() { return mapDoors; }, toggleDoor: () => toggleDoorNear(), get era() { return curEra; }, get world() { return WORLD; }, get walls2() { return mapWalls; },
  gallery: (cv2, ang, sc) => { const g = cv2.getContext('2d'); g.fillStyle = '#3f4a3a'; g.fillRect(0, 0, cv2.width, cv2.height); withCtx(g, () => CHARS.forEach((c, i) => { const x = 70 + (i % 9) * 120, y = 70 + Math.floor(i / 9) * 130; drawAvatar(c, x, y, ang, { t: 1.3, scale: sc }); g.fillStyle = '#fff'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText(c.name, x, y + 58); })); },
  dh: { get S() { return DHS; }, X: DHX, open: () => dhOpen(), close: () => dhLeave(), set: o => Object.assign(DHS, o), get C() { return DH_C; }, get SEC() { return DH_SEC; }, prog: () => dhProg(), boss: () => dhBossStart(), reveal: k => dhReveal(k) },
  tick: sec => { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) frame(lastT + 1000 / 60, true); return state; },
};

buildMenu();
{ const saved = parseInt(store('asedio_pj') || '0', 10); newGame(saved >= 0 && saved < CHARS.length && isUnlocked(CHARS[saved].id) ? saved : 0, true); }
requestAnimationFrame(frame);
