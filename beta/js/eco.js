'use strict';
// =============================================================== eco (beta): un bloque cifrado
// eco-datos.js está cifrado a propósito y aquí no se cuenta qué lleva. La llave no está escrita en el juego: sale de jugar.
//   Eco.mira()    prueba lo que se haya conseguido hasta ahora, en un hilo aparte (sin prisa y sin parar el juego)
//   Eco.abre(k)   con la llave buena, descifra y pone en marcha el bloque. true = abierto
//   Eco.para(c)   llave que hay que mandar en línea para que el otro vea bien al personaje c (nada en casi todos los casos)
//   Eco.m         lo que el bloque deja enganchado en la base (o null): junto(o), suelo(g, t), aire(g, t), cine(), q()
const Eco = (() => {
  // SHA-256 y lo que se hace con él. Va entera en una función porque también se manda como texto al hilo
  function cuentas() {
    const K = new Int32Array(64), W = new Int32Array(64), I0 = new Int32Array(8);
    { let n = 2, i = 0; const f = x => ((x - Math.floor(x)) * 4294967296) | 0; while (i < 64) { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; } if (p) { if (i < 8) I0[i] = f(Math.sqrt(n)); K[i++] = f(Math.cbrt(n)); } n++; } }
    function bloque(H) {   // un paso con W[0..15] ya puesto
      for (let i = 16; i < 64; i++) { const a = W[i - 15], b = W[i - 2]; W[i] = (W[i - 16] + W[i - 7] + ((a >>> 7 | a << 25) ^ (a >>> 18 | a << 14) ^ a >>> 3) + ((b >>> 17 | b << 15) ^ (b >>> 19 | b << 13) ^ b >>> 10)) | 0; }
      let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (let i = 0; i < 64; i++) {
        const t = (h + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (g ^ e & (f ^ g)) + K[i] + W[i]) | 0, u = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b | c & (a | b))) | 0;
        h = g; g = f; f = e; e = (d + t) | 0; d = c; c = b; b = a; a = (t + u) | 0;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    // de 8 palabras (+ una de más, n) a otras 8
    function mezcla(s, n) { const H = Int32Array.from(I0); for (let i = 0; i < 8; i++) W[i] = s[i]; W[8] = n | 0; W[9] = -2147483648; for (let i = 10; i < 15; i++) W[i] = 0; W[15] = 288; bloque(H); return H; }
    function siembra(txt) { let s = new Int32Array(8); for (let i = 0; i < txt.length; i++) s = mezcla(s, txt.charCodeAt(i) + 1); return s; }
    function vueltas(s, n) { for (let i = 0; i < n; i++) s = mezcla(s, i); return s; }
    const hex = s => [...s].map(v => (v >>> 0).toString(16).padStart(8, '0')).join(''), dehex = t => Int32Array.from({ length: 8 }, (_, i) => parseInt(t.slice(i * 8, i * 8 + 8), 16) | 0);
    const sello = s => hex(mezcla(s, -7)).slice(0, 24);
    function cifra(b, s) { for (let i = 0, n = 0; i < b.length; n++) { const q = mezcla(s, n); for (let j = 0; j < 8 && i < b.length; j++) for (let k = 24; k >= 0 && i < b.length; k -= 8) b[i++] ^= q[j] >>> k & 255; } return b; }   // cifrar y descifrar es lo mismo
    // una cadena por cada cosa conseguida: cada escalón sale del anterior
    function sube(txt, hasta, n, bueno) { let s = siembra(txt); for (let k = 1; k <= hasta; k++) { s = vueltas(s, n); if (sello(s) === bueno) return hex(s); } return ''; }
    return { hex, dehex, sello, cifra, sube };
  }
  const VUELTAS = 400000, ESC = 10000, C = cuentas(), D = typeof ECO_DATOS === 'undefined' ? null : ECO_DATOS;
  let llave = '', hilo = null; const cola = [];
  function abre(k) {
    if (llave) return true; if (!D || typeof k !== 'string' || !/^[0-9a-f]{64}$/.test(k) || C.sello(C.dehex(k)) !== D.sello) return false;
    llave = k; const b = Uint8Array.from(atob(D.b), c => c.charCodeAt(0));
    for (const t of JSON.parse(new TextDecoder().decode(C.cifra(b, C.dehex(k))))) { const s = document.createElement('script'); s.textContent = t; document.head.append(s); s.remove(); }
    return true;
  }
  const visto = () => { try { const v = JSON.parse(store('asedio_ecos') || '{}'); return v.s === D.sello ? v : { s: D.sello }; } catch (e) { return { s: D.sello }; } };
  function mira() {
    if (llave || !D) return; const v = visto();
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!k.startsWith('asedio_mj_')) continue; const n = Math.min(40, Math.floor((+localStorage.getItem(k) - 1) / ESC)), id = k.slice(10); if (n > 0 && n > (v[id] || 0) && !cola.some(q => q.id === id && q.n >= n)) cola.push({ id, n }); } } catch (e) { return; }
    sigue();
  }
  function sigue() {
    if (hilo || llave || !cola.length) return; const q = cola[0];
    try {
      const u = URL.createObjectURL(new Blob([`const C=(${cuentas})();onmessage=e=>postMessage(C.sube(...e.data))`], { type: 'text/javascript' })); hilo = new Worker(u); URL.revokeObjectURL(u);
      hilo.onmessage = e => { hilo.terminate(); hilo = null; cola.shift(); if (e.data) { if (abre(e.data)) { store('asedio_eco', e.data); if (typeof buildMenu === 'function') buildMenu(); } } else { const v = visto(); v[q.id] = q.n; store('asedio_ecos', JSON.stringify(v)); } sigue(); };
      hilo.onerror = () => { hilo = null; cola.length = 0; }; hilo.postMessage([q.id, q.n, VUELTAS, D.sello]);
    } catch (e) { hilo = null; }
  }
  setTimeout(mira, 2500);
  return { m: null, abre, mira, cuentas, VUELTAS, get abierto() { return !!llave; }, para: c => c && c.fijo && llave ? llave : undefined };
})();
Eco.abre(store('asedio_eco'));
