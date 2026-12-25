// Actualizar el juego desde el propio juego. En el repositorio hay un beta/version.json con la lista de archivos y su huella;
// se bajan solo los que han cambiado, se comprueba la huella de cada uno y se monta una carpeta nueva en los datos del programa. La partida guardada no se toca.
const { app, net, shell } = require('electron'), path = require('path'), fs = require('fs'), F = fs.promises, crypto = require('crypto');
const REPO = 'Biithh/Jueguecito', PAGINA = `https://github.com/${REPO}/releases/tag/juego`, PR = !app.isPackaged && process.env.ASEDIO_PRUEBA;   // PR: servidor de mentira, solo al probar sin empaquetar
const LISTA = PR ? [PR + '/version.json'] : [`https://raw.githubusercontent.com/${REPO}/HEAD/beta/version.json`, 'https://biithh.github.io/Jueguecito/beta/version.json'];
const SITIOS = PR ? (v, r) => [`${PR}/a/${r}`, `${PR}/b/${r}`] : (v, r) => [`https://raw.githubusercontent.com/${REPO}/${v.commit}/beta/${r}`, `https://biithh.github.io/Jueguecito/beta/${r}`];
const casa = path.join(app.getPath('userData'), 'juego'), dentro = path.join(__dirname, 'juego'), apunte = path.join(casa, 'actual.json'), PROG = require('./package.json').programa;
const lee = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }, huella = b => crypto.createHash('sha256').update(b).digest('hex');
const buena = r => typeof r === 'string' && /^[\w][\w./ ()+-]*$/.test(r) && !r.split('/').some(p => p === '..' || p === '.' || !p);
const valida = v => v && Number.isInteger(v.n) && /^[0-9a-f]{40}$/.test(v.commit) && v.archivos && v.archivos['index.html'] && Object.entries(v.archivos).every(([r, a]) => buena(r) && /^[0-9a-f]{64}$/.test(a[0]) && Number.isInteger(a[1]));

let avisa = () => {}, nueva = null, puesta = null, ocupado = false; const E = { fase: 'nada', n: 0, fecha: '', programa: false, bytes: 0, hecho: 0, notas: [], msg: '' };
const cambia = o => { Object.assign(E, o); avisa({ ...E }); };

// qué carpeta se juega: la bajada si está entera y es más nueva que la que trae el programa
function carpeta() {
  const base = lee(path.join(dentro, 'version.json')), a = lee(apunte); puesta = { dir: dentro, v: valida(base) ? base : null };
  if (a && Number.isInteger(a.n)) { const d = path.join(casa, String(a.n)), v = lee(path.join(d, 'version.json')); if (valida(v) && v.n > (puesta.v ? puesta.v.n : 0) && Object.entries(v.archivos).every(([r, q]) => { try { return fs.statSync(path.join(d, r)).size === q[1]; } catch (e) { return false; } })) puesta = { dir: d, v }; }
  const v = puesta.v; Object.assign(E, { n: v ? v.n : 0, fecha: v ? v.fecha : '' }); return puesta.dir;
}
// las carpetas de versiones que ya no se usan
async function limpia() { try { for (const f of await F.readdir(casa)) { const d = path.join(casa, f); if (d !== apunte && d !== puesta.dir && !(nueva && f === nueva.n + '.tmp')) await F.rm(d, { recursive: true, force: true }); } } catch (e) {} }
// si la bajada no carga, se vuelve a la que trae el programa
function mala() { if (!puesta || puesta.dir === dentro) return null; try { fs.unlinkSync(apunte); } catch (e) {} return carpeta(); }

async function trae(u, max) {
  const c = new AbortController(); let t = setTimeout(() => c.abort(), 30000);
  try { const r = await net.fetch(u, { signal: c.signal, cache: 'no-store' }); if (!r.ok) throw Object.assign(Error('HTTP ' + r.status), { http: r.status }); const L = []; let n = 0; for await (const b of r.body) { clearTimeout(t); t = setTimeout(() => c.abort(), 30000); n += b.length; if (n > max) throw Error('demasiado grande'); L.push(Buffer.from(b)); } return Buffer.concat(L); } finally { clearTimeout(t); }
}
async function mira() {
  if (ocupado || E.fase === 'lista') return { ...E }; ocupado = true; cambia({ fase: 'mirando', msg: '' });
  try {
    let b, er; for (const u of LISTA) try { b = await trae(u, 8e6); break; } catch (e) { er = e; } if (!b) throw er; const v = JSON.parse(b.toString('utf8')); if (!valida(v)) throw Error('lista rota'); const programa = (v.programa | 0) > PROG;
    if (v.n <= E.n) { nueva = null; cambia({ fase: 'dia', programa }); } else { const mios = puesta.v ? puesta.v.archivos : {}; let bytes = 0; for (const [r, a] of Object.entries(v.archivos)) if (!mios[r] || mios[r][0] !== a[0]) bytes += a[1]; nueva = v; cambia({ fase: 'hay', programa, bytes, hecho: 0, nfecha: v.fecha, notas: (Array.isArray(v.notas) ? v.notas : []).slice(0, 12).map(q => String(q).slice(0, 240)) }); }
  } catch (e) { cambia({ fase: 'error', msg: e.http === 404 ? 'Todavía no hay ninguna versión publicada.' : 'No se ha podido comprobar. ¿Tienes internet?' }); }
  ocupado = false; return { ...E };
}
async function baja() {
  if (ocupado || !nueva || E.fase !== 'hay' && E.fase !== 'fallo') return { ...E }; ocupado = true; const v = nueva, tmp = path.join(casa, v.n + '.tmp'), fin = path.join(casa, String(v.n)), mios = puesta.v ? puesta.v.archivos : {}; let hecho = 0, ult = 0; cambia({ fase: 'bajando', hecho: 0, msg: '' });
  const uno = async ([r, a]) => {
    const d = path.join(tmp, r), o = path.join(puesta.dir, r), igual = mios[r] && mios[r][0] === a[0]; await F.mkdir(path.dirname(d), { recursive: true });
    const esta = async f => { try { return (await F.stat(f)).size === a[1] && huella(await F.readFile(f)) === a[0]; } catch (e) { return false; } }, suma = () => { if (!igual) { hecho += a[1]; if (Date.now() - ult > 120) { ult = Date.now(); cambia({ hecho }); } } };
    if (await esta(d)) return suma();   // de un intento anterior a medias
    if (await esta(o)) { await F.rm(d, { force: true }); if (puesta.dir === dentro) await F.copyFile(o, d); else await F.link(o, d).catch(() => F.copyFile(o, d)); return suma(); }
    let err; for (let i = 0; i < 6; i++) { try { const b = await trae(SITIOS(v, encodeURI(r))[i % 2], a[1] + 1); if (b.length !== a[1] || huella(b) !== a[0]) throw Error('huella distinta: ' + r); await F.rm(d, { force: true }); await F.writeFile(d, b); return suma(); } catch (e) { err = e; if (e.code === 'ENOSPC') throw e; await new Promise(f => setTimeout(f, (PR ? 30 : 500) * 2 ** (i >> 1))); } } throw err;
  };
  try {
    const cola = Object.entries(v.archivos); let mal = null; await Promise.all(Array.from({ length: 8 }, async () => { while (cola.length && !mal) try { await uno(cola.shift()); } catch (e) { mal = e; } })); if (mal) throw mal;
    await F.writeFile(path.join(tmp, 'version.json'), JSON.stringify(v)); await F.rm(fin, { recursive: true, force: true }); await F.rename(tmp, fin); await F.writeFile(apunte + '.t', JSON.stringify({ n: v.n })); await F.rename(apunte + '.t', apunte); cambia({ fase: 'lista', hecho: E.bytes });
  } catch (e) { cambia({ fase: 'fallo', msg: e.code === 'ENOSPC' ? 'No queda sitio en el disco.' : 'Se ha cortado la descarga. Al volver a intentarlo sigue por donde iba.' }); }
  ocupado = false; return { ...E };
}
module.exports = { carpeta, limpia, mala, mira, baja, estado: () => ({ ...E }), pagina: () => shell.openExternal(PAGINA), usa: () => { const d = carpeta(); nueva = null; cambia({ fase: 'dia' }); return d; }, set avisa(f) { avisa = f; } };
