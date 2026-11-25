// Graba un tanque entero: ataque contra un corro, habilidad, C, ulti con 18 mobs y medida de rendimiento.
// Opciones: --habmover 1 (se mueve durante la habilidad) --ultiataca 1 (ataca durante la ulti)  --pj id  --hab-ms 1800  --habmobs 'zombi'  --ulti-ms 2400  --cada-ulti 60  --mover 1 (se mueve durante la ulti)
module.exports = async (g) => {
  const A = g.args, R = { ancho: 640, alto: 520 }, pj = A.pj;
  await g.empezar(pj, { mapa: A.mapa || 'ciudad' }); await g.inmortal(); await g.sinEsperas();
  await g.anillo('zombi', 5, 85, { vida: 99999, quieto: true, angulo: -0.8 }); await g.mob('tanque', 95, 0, { vida: 99999, quieto: true }); await g.quietos(true); await g.apuntarMob(5);
  let d = await g.grabar('ataque', { cada: 50, durante: 1400, recorte: R, acciones: { 0: () => g.disparar(true), 1300: () => g.disparar(false) } }); await g.hoja(d);
  await g.borrarMobs(); await g.anillo(A.habmobs || 'zombi', 8, 200, { vida: 99999, quieto: !A.habmueven, angulo: A.habang !== undefined ? +A.habang : 0.2 }); await g.apuntarRel(220, 0);
  d = await g.grabar('habilidad', { cada: 60, durante: +(A['hab-ms'] || 1800), recorte: { ancho: 800, alto: 600 }, acciones: Object.assign({ 0: () => g.habilidad({ mantener: +(A.mantener || 1200) }) }, A.habmover ? { 100: () => g.eval(() => keys.add('KeyD')), 900: () => g.eval(() => { keys.delete('KeyD'); keys.add('KeyS'); }), 1500: () => g.eval(() => { keys.delete('KeyS'); keys.add('KeyA'); }), 2300: () => g.eval(() => keys.clear()) } : {}) }); await g.hoja(d);
  await g.borrarMobs(); await g.anillo('zombi', 8, 240, { vida: 99999, quieto: true }); await g.apuntarMob(0);
  d = await g.grabar('segunda', { cada: 60, durante: +(A['c-ms'] || 1500), recorte: { ancho: 800, alto: 600 }, acciones: { 0: () => g.segunda() } }); await g.hoja(d);
  await g.borrarMobs(); await g.quietos(false); await g.anillo('zombi', 18, 260, { vida: 99999, irregular: true }); await g.apuntarRel(300, 0); await g.medir('sin');
  const um = +(A['ulti-ms'] || 2400);
  d = await g.grabar('ulti', { cada: +(A['cada-ulti'] || 60), durante: um, recorte: { ancho: 1000, alto: 760 }, acciones: Object.assign({ 0: () => g.ulti() }, A.ultiataca ? { 500: () => g.disparar(true) } : {}), medirEn: [Math.round(um * 0.4)] }); await g.hoja(d);
};
