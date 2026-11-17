// Caso exigente: 2 jugadores + 80 mobs + las dos ultis a la vez. Mide el rendimiento (mediana de 21 render()).
//
//   node herramientas/grabar.js herramientas/ejemplos/exigente.js --pj reyhielo --pj2 guerrero --salida progreso/X/rondas/exigente
//   (añade --movil y/o --fx bajo para los otros casos; --grabar para guardar además la secuencia y su GIF)
//
// El 2.º jugador se simula en local como lo simula el anfitrión del online (makePlayer + entrada propia), sin red:
// el online de verdad (PeerJS) necesita internet y en el entorno de pruebas no hay salida a 0.peerjs.com ni unpkg.com.
module.exports = async (g) => {
  const pj = g.args.pj || 'reyhielo', pj2 = g.args.pj2 || 'guerrero';
  const momentos = String(g.args.momentos || '1000,2500,4000,5500,7000').split(',').map(Number);   // ms tras las ultis
  const n = +(g.args.mobs || 80);

  await g.empezar(pj, { mapa: g.args.mapa || 'ciudad' });
  const j2 = await g.jugador2(pj2, { dx: 90, dy: 30 });
  await g.inmortal(true, 0); await g.inmortal(true, j2);
  await g.anillo('zombi', Math.round(n * 0.375), 170, { irregular: true, vida: 1e5 });
  await g.anillo('zombi', n - Math.round(n * 0.375), 330, { irregular: true, vida: 1e5 });
  await g.apuntarMob('cercano', 0); await g.apuntarMob('cercano', j2);
  await g.esperar(400);
  const base = await g.medir(`${n} mobs, 2 jugadores, sin ultis`);

  const ultis = async () => { await g.ulti({ j: 0 }); await g.ulti({ j: j2 }); await g.disparar(true, 0); await g.disparar(true, j2); };
  let pico = null;
  const medirPico = async (m) => { const r = await g.medir(`${n} mobs, 2 ultis a ${m / 1000} s`); if (!pico || r.mediana > pico.mediana) pico = r; };
  if (g.args.grabar) {
    const acciones = { 0: ultis };
    const dir = await g.grabar('exigente', { cada: 150, durante: Math.max(...momentos) + 1000, acciones, medirEn: momentos });
    for (const m of g.informe.medidas.filter(x => x.nombre.startsWith('exigente @'))) if (!pico || m.mediana > pico.mediana) pico = m;
    await g.gif(dir);
    await g.hoja(dir);
  } else {
    await ultis();
    let t = 0;
    for (const m of momentos) { await g.esperar(m - t); t = m; await medirPico(m); }
    await g.foto('exigente-pico');
  }
  const info = await g.info();
  g.informe.exigente = { pj, pj2, mobs: n, jugadores: info.jugadores, base: base.mediana, pico: pico && pico.mediana, subida: pico && +(pico.mediana - base.mediana).toFixed(1) };
  g.log(`exigente: base ${base.mediana} ms → pico ${pico && pico.mediana} ms (+${g.informe.exigente.subida} ms)`);
};
