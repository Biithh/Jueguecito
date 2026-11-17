// Graba la ulti del Rey Hielo con 16 mobs (como la referencia) y genera GIF + hoja de contacto + comparativa.
// Después mide el rendimiento con 16 y con 80 mobs, sin ulti y en varios momentos de la ulti.
//
//   node herramientas/grabar.js herramientas/ejemplos/reyhielo-ulti.js --salida progreso/reyhielo/rondas/r1
//   (opciones del guion: --sin-medir para saltarse las medidas de 80 mobs)
module.exports = async (g) => {
  const recorte = { ancho: 700, alto: 600 };            // zona del mundo alrededor del jugador (como la referencia)
  const momentos = [1500, 3000, 4500, 6000, 7500];        // ms desde que se pulsa Q

  // ---------- 16 mobs: grabación
  await g.empezar('reyhielo', { mapa: 'ciudad' });
  await g.inmortal();
  await g.anillo('zombi', 16, 200, { irregular: true, vida: 3000 });   // con mucha vida para que sigan vivos toda la ulti
  await g.apuntarMob();
  await g.esperar(300);
  await g.medir('16 mobs, sin ulti');
  const dir = await g.grabar('ulti', {
    cada: 150, durante: 11550, recorte,                    // 78 fotogramas, igual que la referencia
    acciones: { 0: () => g.ulti() },             // Q justo al empezar, como la referencia
    medirEn: momentos,
  });
  await g.gif(dir);                                        // ulti.gif (480 px de ancho)
  await g.hoja(dir);                                       // ulti-hoja.png (12 momentos)
  await g.comparar(dir);                                   // ulti-vs-referencia.gif

  if (g.args['sin-medir']) return;
  // ---------- 80 mobs: solo medidas (sin grabar, va más rápido)
  await g.empezar('reyhielo', { mapa: 'ciudad' });
  await g.inmortal();
  await g.anillo('zombi', 30, 170, { irregular: true, vida: 1e5 });
  await g.anillo('zombi', 50, 330, { irregular: true, vida: 1e5 });
  await g.apuntarMob();
  await g.esperar(300);
  await g.medir('80 mobs, sin ulti');
  await g.ulti();
  let t = 0;
  for (const m of momentos) { await g.esperar(m - t); t = m; await g.medir(`80 mobs, ulti a ${m / 1000} s`); }
  await g.foto('80-mobs-pico', { recorte });
};
