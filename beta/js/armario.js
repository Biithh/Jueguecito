'use strict';
// =============================================================== variantes en el gachapón (24-12-2026, beta)
// Una variante es una skin de 108-skins.js, una de variantes.js o un estilo de Godzilla. Se guarda en `asedio_skins` como «personaje:variante».
// Solo salen las de personajes que ya tienes y que aún no son tuyas: nunca se repiten. En el vestuario se pueden ver y probar antes de conseguirlas.
const Armario = (() => {
  const TOCA = 0.25;   // de cada cuatro cápsulas, una trae una variante (si queda alguna de esa rareza)
  let L = null, vista = null, prueba = null;   // vista: la que se mira en el vestuario · prueba: la que se prueba en la arena
  const base = de => de === 'kaiju' ? 'mv' : SKINS[de] ? SKINS[de][0].id : '', char = de => CHARS.find(c => c.id === de);
  const dios = c => !PRICES[c.id];
  function rareza(de) { const c = char(de), r = dios(c) ? 'epico' : charRarity(de); return r === 'comun' ? 'raro' : r; }   // la de su personaje; como poco, rara
  function todas() {
    if (L) return L; L = []; for (const c of CHARS) { const S = c.id === 'kaiju' ? GZ_STYLES.map(([id, name, desc]) => ({ id, name, desc })) : SKINS[c.id] || []; for (const s of S) if (s.id !== base(c.id)) L.push({ k: c.id + ':' + s.id, de: c.id, id: s.id, name: s.name, rar: rareza(c.id) }); }
    return L;
  }
  const lee = () => { try { return JSON.parse(store('asedio_skins') || '[]'); } catch (e) { return []; } };
  const libre = () => store('asedio_todos') === '1';
  const tiene = (de, id) => id === base(de) || libre() || lee().includes(de + ':' + id);
  function da(de, id) { const l = lee(), k = de + ':' + id; if (!l.includes(k)) { l.push(k); store('asedio_skins', JSON.stringify(l)); } }
  // la primera vez: a quien ya llevaba una variante puesta se le queda
  function estrena() { if (store('asedio_skins')) return; const l = []; for (const v of todas()) if ((v.de === 'kaiju' ? store('asedio_kaiju_estilo') : store('asedio_skin_' + v.de)) === v.id) l.push(v.k); store('asedio_skins', JSON.stringify(l)); }
  const elegida = (de, guardada) => prueba && prueba.de === de ? prueba.id : tiene(de, guardada) ? guardada : base(de);
  const mira = de => vista && vista.de === de ? vista.id : null;
  const bolsa = rar => todas().filter(v => (!rar || v.rar === rar) && isUnlocked(v.de) && (libre() || !tiene(v.de, v.id)));
  function saca(rar, ya) { if (Math.random() >= TOCA) return null; const l = bolsa(rar).filter(v => !ya.has(v.k)); return l.length ? l[Math.floor(Math.random() * l.length)] : null; }
  function canjea(v) { const c = RARITY[v.rar].cost; if (tiene(v.de, v.id) || getFrags() < c) return false; setFrags(getFrags() - c); da(v.de, v.id); sfx('level'); return true; }
  const de = k => todas().find(v => v.k === k);
  const ficha = v => v.de === 'kaiju' ? char('kaiju') : skMake(char(v.de), v.id);
  const retrato = (v, px) => Taller.icon(ficha(v), false, px, Math.PI / 2, v.de === 'kaiju' ? { gzView: v.id, gzPhase: 3 } : {});
  // ---------------------------------------------------------------- vestuario: botones de las variantes, con candado las que faltan
  function botones(q, lista, sel, pie) {
    const tengo = lista.filter(s => tiene(q, s.id)).length, r = RARITY[rareza(q)];
    return `<div class="ab variantes"><b style="color:#fde68a">Variantes <small>${tengo} de ${lista.length}</small></b><div class="vfila">${lista.map(s => { const ok = tiene(q, s.id); return `<button class="btn vbtn${s.id === sel ? ' primary' : ''}${ok ? '' : ' falta'}" data-var="${s.id}"${ok ? '' : ` style="--rar:${r.col}" title="${r.name}"`}><canvas width="80" height="80"></canvas><span>${s.name}</span></button>`; }).join('')}</div>${pie}</div>`;
  }
  function enlaza(q, guarda) {
    document.querySelectorAll('#detail [data-var]').forEach(b => {
      const id = b.dataset.var, cv = b.querySelector('canvas'); try { cv.replaceWith(retrato({ de: q, id }, 80)); } catch (e) { }
      b.addEventListener('click', () => { if (tiene(q, id)) { vista = null; guarda(id); buildMenu(); } else { vista = { de: q, id }; sfx('pickup'); showDetail(menuSel); } });
    });
  }
  // el botón grande cuando se está mirando una que no es tuya
  function boton(c) {
    if (!vista || vista.de !== (c.de || c.id) || !isUnlocked(vista.de)) return ''; const v = de(vista.de + ':' + vista.id), r = RARITY[v.rar], ok = getFrags() >= r.cost;
    return `<button class="btn play${ok ? ' primary' : ''}" id="btnPlay" ${ok ? '' : 'disabled style="opacity:.8;cursor:default;border-color:' + r.col + '"'}>${ok ? `Canjear «${v.name}» por ${r.cost} fragmentos` : `«${v.name}» sale en el gachapón · <span style="color:${r.col}">${r.name}</span> (o ${r.cost} 💎)`}</button>`;
  }
  function pulsa(c) { if (!vista || vista.de !== (c.de || c.id)) return false; const v = de(vista.de + ':' + vista.id); if (!isUnlocked(vista.de) || !v || tiene(v.de, v.id)) return false; if (canjea(v)) { store(v.de === 'kaiju' ? 'asedio_kaiju_estilo' : 'asedio_skin_' + v.de, v.id); vista = null; buildMenu(); } return true; }
  // ---------------------------------------------------------------- cápsula y carta: cáscara irisada para que se note antes de abrirla
  const IR = ['#ff7ab8', '#ffd166', '#8affc1', '#6ec8ff', '#c79bff', '#ff7ab8'];
  function iris(g, R, t) { const G = g.createConicGradient(t, 0, 0); IR.forEach((c, i) => G.addColorStop(i / (IR.length - 1), c)); return G; }
  return { todas, tiene, da, estrena, elegida, mira, saca, canjea, bolsa, de, ficha, retrato, botones, enlaza, boton, pulsa, iris, rareza, TOCA, cierra() { vista = null; }, get vista() { return vista; }, get prueba() { return prueba; }, set prueba(v) { prueba = v; } };
})();
Armario.estrena();
