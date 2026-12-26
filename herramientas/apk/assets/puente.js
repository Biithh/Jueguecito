// Lo único de la aplicación que ve el juego. Va lo primero de index.html (lo mete Principal.java) y ofrece lo mismo que el programa de Windows (AsedioPC), más lo propio del móvil.
(() => {
  const N = window.AsedioNativo; if (!N) return; const L = [], est = () => JSON.parse(N.estado()); window.ASEDIO_APK = 1;
  window.__act = o => { for (const f of L) f(o); };
  window.AsedioPC = { apk: 1, estado: async () => est(), mira: async () => { N.mira(); return est(); }, baja: async () => { N.baja(); return est(); }, usa: async () => N.usa(), pagina: async () => N.instala(), gpu: async () => N.aparato(), avisa: f => { L.push(f); }, guarda: (nombre, texto) => N.guarda(nombre, texto) };
  // botón atrás del móvil: hace de Esc; en el menú principal, sin nada abierto, deja el juego en segundo plano (contesta 'sale')
  window.__atras = () => {
    try { if (typeof Menu !== 'undefined' && Menu.on && !document.querySelector('.overlay.show')) return 'sale'; } catch (e) {}
    const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) a.blur();
    for (const t of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(t, { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true })); return '';
  };
})();
