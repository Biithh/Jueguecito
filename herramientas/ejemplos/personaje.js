// Graba por separado el ataque normal, la habilidad, la 2.ª habilidad (C) y la ulti de un personaje.
// Cada parte sale en su carpeta de fotogramas, su GIF y su hoja de contacto.
//
//   node herramientas/grabar.js herramientas/ejemplos/personaje.js --pj guerrero --salida progreso/guerrero/rondas/r1
//
// Opciones del guion:
//   --pj ID              id del personaje (columna «id» de la tabla de CLAUDE.md). Por defecto recluta
//   --mapa CLAVE         mapa (por defecto ciudad, como la referencia)
//   --partes a,b         cuáles grabar: ataque,habilidad,segunda,ulti (por defecto todas)
//   --ulti-ms N          duración de la grabación de la ulti (por defecto 7000)
//   --mantener N         ms que se mantiene la habilidad si es de cargar (por defecto 1200)
//   --hab-ms N           duración de la grabación de la habilidad (por defecto 3000)
//   --recorte N          ancho del recorte del mundo alrededor del jugador (por defecto 640; 0 = pantalla entera)
//   --comparar           además, la ulti al lado de la referencia del Rey Hielo
//   --medir              mide el rendimiento antes y en el pico de la ulti
//   --skin ID            skin del personaje (o estilo de Godzilla en Kaiju)
//   --ulti-disparo       mantiene el disparo durante la ulti (para ultis que cambian el ataque, como el Mono)
module.exports = async (g) => {
  const id = g.args.pj || 'recluta';
  const mapa = g.args.mapa || 'ciudad';
  const partes = String(g.args.partes || 'ataque,habilidad,segunda,ulti').split(',');
  const ancho = g.args.recorte === undefined ? 640 : +g.args.recorte;
  const recorte = ancho ? { ancho, alto: Math.round(ancho * 0.857) } : null;
  const resumen = {};
  if (g.args.skin) await g.eval(([id, sk]) => { if (id === 'kaiju') store('asedio_kaiju_estilo', sk); else store('asedio_skin_' + id, sk); }, [id, String(g.args.skin)]);   // --skin: estilo o skin del personaje

  const empezar = async () => {
    const r = await g.empezar(id, { mapa });
    await g.inmortal();
    return r;
  };
  const datos = await g.eval(id => { const c0 = CHARS.find(q => q.id === id), c = c0 && typeof skView === 'function' ? skView(c0) : c0; return c && { nombre: c.name, kind: c.kind, reach: c.reach || 70, hab: c.ability.name, ulti: c.ult.name, sec: EVO[id] && EVO[id].sec ? EVO[id].sec[0] : null }; }, id);
  if (!datos) throw new Error('No existe el personaje ' + id);
  g.log(`${datos.nombre} (${id}) · ataque ${datos.kind} · habilidad «${datos.hab}» · C «${datos.sec}» · ulti «${datos.ulti}»`);
  const cuerpo = datos.kind === 'melee' || datos.kind === 'spin';
  const dist = cuerpo ? Math.round(datos.reach * 0.8 + 18) : 210;   // a tiro de su arma

  // corro de mobs delante: los de cerca reciben el golpe, el resto da contexto
  const grupo = async (n, vida) => {
    await g.mob('tanque', dist, 0, { vida, quieto: true });
    await g.mob('zombi', dist + 30, -50, { vida, quieto: true });
    await g.mob('zombi', dist + 30, 50, { vida, quieto: true });
    if (n) await g.anillo('zombi', n, 260, { vida, quieto: true, angulo: 0.4 });
    await g.quietos(true);    // anclados: se ven los empujones y vuelven a su sitio
    await g.apuntarMob(0);
  };
  const montar = async (dir, nombre) => {
    const gif = await g.gif(dir); const hoja = await g.hoja(dir);
    resumen[nombre] = Object.assign(resumen[nombre] || {}, { gif, hoja });
  };

  if (partes.includes('ataque')) {
    await empezar(); await grupo(0, 1e5); await g.esperar(200);
    const c0 = await g.contadores();
    const dir = await g.grabar('ataque', { cada: 100, durante: 2400, recorte, acciones: { 100: () => g.disparar(true), 2100: () => g.disparar(false) } });
    const c1 = await g.contadores();
    resumen.ataque = { danio: c1.danio - c0.danio };
    if (c1.danio <= c0.danio) g.aviso('El ataque normal no ha hecho daño a los mobs (¿fuera de alcance?)');
    await montar(dir, 'ataque');
  }
  if (partes.includes('habilidad')) {
    await empezar(); await grupo(6, 1e4); await g.esperar(200);
    const c0 = await g.contadores();
    const dir = await g.grabar('habilidad', { cada: 100, durante: +(g.args['hab-ms'] || 3000), recorte, acciones: { 100: () => g.habilidad({ mantener: +(g.args.mantener || 1200) }) } });
    const c1 = await g.contadores();
    resumen.habilidad = { lanzada: c1.habilidades > c0.habilidades || c1.abCd > 0, danio: c1.danio - c0.danio };
    if (!resumen.habilidad.lanzada) g.aviso('La habilidad no se ha lanzado');
    await montar(dir, 'habilidad');
  }
  if (partes.includes('segunda')) {
    await empezar();
    const tiene = await g.eval(() => __grab.tieneSegunda(0));
    if (!tiene) g.aviso(`${id} no tiene 2.ª habilidad (C)`);
    else {
      await g.evolucionar(['sec']);   // la C se consigue con una evolución: aquí se fuerza
      await grupo(6, 1e4); await g.esperar(200);
      const c0 = await g.contadores();
      let r = null;
      const dir = await g.grabar('segunda', { cada: 100, durante: 3000, recorte, acciones: { 100: async () => { r = await g.segunda(); } } });
      const c1 = await g.contadores();
      resumen.segunda = { nombre: r && r.nombre, lanzada: !!(r && r.lanzada), danio: c1.danio - c0.danio };
      await montar(dir, 'segunda');
    }
  }
  if (partes.includes('ulti')) {
    await empezar();
    await g.anillo('zombi', 16, 200, { irregular: true, vida: 3000 });   // como la referencia
    await g.apuntarMob();
    await g.esperar(300);
    if (g.args.medir) await g.medir(`${id}: 16 mobs, sin ulti`);
    const ms = +(g.args['ulti-ms'] || 7000);
    const dir = await g.grabar('ulti', { cada: 150, durante: ms, recorte, acciones: Object.assign({ 0: () => g.ulti() }, g.args['ulti-disparo'] ? { 400: () => g.disparar(true) } : {}),
      medirEn: g.args.medir ? [1500, 3000, 4500].filter(t => t < ms) : [] });
    const c = await g.contadores();
    resumen.ulti = { lanzada: c.ultis > 0 };
    await montar(dir, 'ulti');
    if (g.args.comparar) resumen.ulti.comparativa = await g.comparar(dir);
  }
  g.informe.personaje = { id, ...datos, resumen };
  g.log('resumen: ' + JSON.stringify(resumen));
};
