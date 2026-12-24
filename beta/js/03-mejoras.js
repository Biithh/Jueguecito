'use strict';
// =============================================================== mejoras propias de cada personaje
const PERKS = {
  recluta: [
    { id: 'muro', name: 'Muro reforzado', max: 2, desc: 'La barricada es un 60 % más larga y dura 3 s más.', apply: () => { P.wallLen += 0.6; P.wallLife += 3; } },
    { id: 'calibre', name: 'Alto calibre', max: 2, desc: '+25 % de daño del fusil y las balas atraviesan 1 enemigo más.', apply: () => { P.wDmg += 0.25; P.pierce += 1; } },
    { id: 'tambor', name: 'Cargador de tambor', max: 2, desc: '+15 balas por cargador.', apply: () => { P.magBonus += 15; if (!P.reloading) P.ammo += 15; } },
    { id: 'constr', name: 'Constructor veloz', max: 3, desc: '−25 % de tiempo de espera de la barricada.', apply: () => { P.abCdMult *= 0.75; } },
  ],
  escopetera: [
    { id: 'perdigones', name: 'Más perdigones', max: 3, desc: '+2 perdigones por disparo.', apply: () => { P.extraPellets += 2; } },
    { id: 'expl', name: 'Embestida explosiva', max: 1, desc: 'Al acabar la embestida, explotas y dañas todo alrededor.', apply: () => { P.dashExplode = true; } },
    { id: 'piernas', name: 'Piernas de acero', max: 3, desc: '−25 % de tiempo de espera de la embestida.', apply: () => { P.abCdMult *= 0.75; } },
    { id: 'tactica', name: 'Recarga táctica', max: 1, desc: 'La embestida recarga la escopeta al instante.', apply: () => { P.tacticalReload = true; } },
    { id: 'bocajarro', name: 'A bocajarro', max: 2, desc: '+40 % de daño a enemigos que estén muy cerca.', apply: () => { P.pointBlank += 0.4; } },
  ],
  mago: [
    { id: 'persistente', name: 'Orbe persistente', max: 4, desc: 'Cada orbe golpea a 1 enemigo más (máximo 8).', apply: () => { P.orbHits += 1; } },
    { id: 'doble', name: 'Orbe doble', max: 2, desc: 'Lanzas 1 orbe más cada vez.', apply: () => { P.orbCount += 1; } },
    { id: 'veloces', name: 'Orbes veloces', max: 2, desc: '+30 % de velocidad de los orbes y giran mejor.', apply: () => { P.orbSpeed += 0.3; } },
    { id: 'gigante', name: 'Orbe gigante', max: 2, desc: 'Orbes un 40 % más grandes y +25 % de daño.', apply: () => { P.orbSize += 0.4; P.wDmg += 0.25; } },
    { id: 'tormentamayor', name: 'Tormenta mayor', max: 3, desc: 'La Tormenta arcana lanza 4 rayos más.', apply: () => { P.stormExtra += 4; } },
  ],
  kaiju: [
    { id: 'aliento', name: 'Aliento prolongado', max: 3, desc: 'El rayo atómico dura 1 s más.', apply: () => { P.beamExtra += 1; } },
    { id: 'nucleo', name: 'Núcleo inestable', max: 3, desc: '−20 % de tiempo de espera del rayo atómico.', apply: () => { P.abCdMult *= 0.8; } },
    { id: 'devastador', name: 'Rayo devastador', max: 2, desc: 'Rayo un 40 % más ancho y +30 % de daño.', apply: () => { P.beamWidth += 0.4; P.beamDmg += 0.3; } },
    { id: 'garras', name: 'Garras largas', max: 2, desc: '+25 % de alcance y amplitud del zarpazo.', apply: () => { P.reachMult += 0.25; } },
    { id: 'piel', name: 'Piel radiactiva', max: 3, desc: 'Los enemigos que te tocan reciben 20 de daño por segundo.', apply: () => { P.aura += 20; } },
  ],
  rockera: [
    { id: 'amp', name: 'Amplificador', max: 3, desc: '+25 % de alcance del rasgueo.', apply: () => { P.reachMult += 0.25; } },
    { id: 'acorde', name: 'Acorde de poder', max: 1, desc: 'El rasgueo golpea en un círculo completo a tu alrededor.', apply: () => { P.strumFull = true; } },
    { id: 'virtuosa', name: 'Virtuosa', max: 1, desc: 'El combo puede llegar a +100 % de daño (antes +50 %).', apply: () => { P.comboCap = 1; } },
    { id: 'eterno', name: 'Solo eterno', max: 2, desc: 'El solo de guitarra dura 2 s más.', apply: () => { P.soloExtra += 2; } },
    { id: 'tempo', name: 'Tempo frenético', max: 3, desc: '+12 pulsos por minuto: la música va más rápida y atacas más a menudo.', apply: () => { P.bpmBonus += 12; } },
    { id: 'oido', name: 'Oído absoluto', max: 1, desc: 'Es más fácil acertar los «¡Perfecto!».', apply: () => { P.perfectWin = 0.12; } },
  ],
  mono: [
    { id: 'rapida', name: 'Brazo rápido', max: 3, desc: '+20 % de velocidad de disparo.', apply: () => { P.rateMult += 0.2; } },
    { id: 'triplelargo', name: 'Triple dardo largo', max: 3, desc: 'El Triple dardo dura 2 s más.', apply: () => { P.tripleExtra += 2; } },
    { id: 'pinchos', name: 'Pinchos gigantes', max: 2, desc: 'Las bolas de pinchos son más grandes, hacen +40 % de daño y la ulti dura 2 s más.', apply: () => { P.spikeMult += 0.4; } },
    { id: 'punteria', name: 'Puntería simia', max: 2, desc: '+6 % de prob. de crítico y +20 % de daño crítico.', apply: () => { P.critChance += 0.06; P.critDmg += 0.2; } },
  ],
  sombra: [
    { id: 'doble', name: 'Bumerán doble', max: 2, desc: 'Lanzas 1 bumerán más cada vez.', apply: () => { P.boomerCount += 1; } },
    { id: 'afilado', name: 'Bumerán afilado', max: 3, desc: '+30 % de daño del bumerán.', apply: () => { P.wDmg += 0.3; } },
    { id: 'humo', name: 'Humo denso', max: 2, desc: 'La bomba de humo es un 50 % más grande y dura más.', apply: () => { P.smokeMult += 0.5; } },
    { id: 'acecho', name: 'Acecho', max: 2, desc: '+5 % de prob. de crítico y +30 % de daño crítico.', apply: () => { P.critChance += 0.05; P.critDmg += 0.3; } },
  ],
  tinta: [
    { id: 'abanico', name: 'Salpicadura', max: 1, desc: 'Disparas 3 gotas de tinta a la vez.', apply: () => { P.extraProj += 2; } },
    { id: 'pegajosa', name: 'Tinta pegajosa', max: 1, desc: 'Cada gota frena al enemigo durante 1 s.', apply: () => { P.inkSlow = true; } },
    { id: 'tintero', name: 'Tintero lleno', max: 2, desc: 'La ulti se carga un 30 % más rápido.', apply: () => { P.ultMult += 0.3; } },
    { id: 'gotas', name: 'Tinta espesa', max: 3, desc: '+30 % de daño de las gotas.', apply: () => { P.wDmg += 0.3; } },
  ],
  centella: [
    { id: 'cadena', name: 'Giro encadenado', max: 1, desc: 'Si eliminas a alguien al girar, puedes volver a girar al instante.', apply: () => { P.chainDash = true; } },
    { id: 'rastro', name: 'Rastro de fuego', max: 1, desc: 'Al correr dejas un rastro de fuego que quema a los enemigos.', apply: () => { P.trail = true; } },
    { id: 'pies', name: 'Pies ligeros', max: 2, desc: '+12 % de velocidad y giros más largos.', apply: () => { P.speed *= 1.12; P.dashRange += 0.2; } },
    { id: 'carga', name: 'Carga rápida', max: 2, desc: 'La embestida cargada se carga el doble de rápido.', apply: () => { P.chargeRate += 1; } },
    { id: 'sonico', name: 'Onda expansiva', max: 1, desc: 'Cada giro acaba con una onda que daña alrededor.', apply: () => { P.sonic = true; } },
  ],
  caballerito: [
    { id: 'aguijon', name: 'Hoja larga', max: 2, desc: '+25 % de alcance del tajo.', apply: () => { P.reachMult += 0.25; } },
    { id: 'alma', name: 'Alma poderosa', max: 2, desc: 'El Alma vengativa es más grande y hace +50 % de daño.', apply: () => { P.soulMult += 0.5; } },
    { id: 'corte', name: 'Tajo veloz', max: 3, desc: '+20 % de velocidad de ataque.', apply: () => { P.rateMult += 0.2; } },
    { id: 'escudo', name: 'Escudo de alma', max: 1, desc: 'Al lanzar el Alma vengativa eres invencible 1,5 s.', apply: () => { P.soulShield = true; } },
  ],
  espina: [
    { id: 'doble', name: 'Lanza doble', max: 2, desc: 'Lanzas 1 lanza más cada vez.', apply: () => { P.boomerCount += 1; } },
    { id: 'pinchos', name: 'Trampa mayor', max: 2, desc: 'La trampa es un 40 % más grande y hace más daño.', apply: () => { P.trapMult += 0.4; } },
    { id: 'veloz', name: 'Brazo veloz', max: 2, desc: '+25 % de velocidad de lanzamiento.', apply: () => { P.rateMult += 0.25; } },
    { id: 'veneno', name: 'Punta envenenada', max: 1, desc: 'La lanza envenena: 12 de daño por segundo durante 4 s.', apply: () => { P.poison = true; } },
  ],
  chef: [
    { id: 'cuchillos', name: 'Cuchillos dobles', max: 2, desc: 'Lanzas 1 cuchillo más cada vez.', apply: () => { P.extraProj += 1; } },
    { id: 'sarten', name: 'Sartén de hierro', max: 2, desc: 'El sartenazo hace +50 % de daño y aturde 1 s más.', apply: () => { P.panMult += 0.5; P.panStun += 1; } },
    { id: 'provecho', name: 'Buen provecho', max: 2, desc: 'Los enemigos tienen un 6 % de prob. de soltar comida que cura.', apply: () => { P.foodChance += 0.06; } },
    { id: 'picante', name: 'Salsa picante', max: 1, desc: 'Los cuchillos queman: 10 de daño por segundo durante 3 s.', apply: () => { P.burnKnives = true; } },
  ],
  forjadora: [
    { id: 'puños', name: 'Puños dobles', max: 2, desc: 'Lanzas 1 puño de luz más.', apply: () => { P.extraProj += 1; } },
    { id: 'duraderas', name: 'Construcciones duraderas', max: 3, desc: 'Tus objetos duran un 40 % más y hacen +25 % de daño.', apply: () => { P.forgeLong += 0.4; P.wDmg += 0.25; } },
    { id: 'muro', name: 'Muro gigante', max: 2, desc: 'El muro de luz es un 60 % más largo y dura 3 s más.', apply: () => { P.wallLen += 0.6; P.wallLife += 3; } },
    { id: 'voluntad', name: 'Voluntad de hierro', max: 3, desc: '+25 % de daño de los puños.', apply: () => { P.wDmg += 0.25; } },
  ],
  titan: [
    { id: 'fuerza', name: 'Fuerza titánica', max: 3, desc: '+25 % de daño de los puñetazos.', apply: () => { P.wDmg += 0.25; } },
    { id: 'onda', name: 'Impacto sónico', max: 1, desc: 'Cada ataque acaba con una onda que daña alrededor.', apply: () => { P.sonic = true; } },
    { id: 'aire', name: 'Supervuelo', max: 2, desc: '+12 % de velocidad y ataques más largos.', apply: () => { P.speed *= 1.12; P.dashRange += 0.2; } },
  ],
  jardinero: [
    { id: 'mas', name: 'Más brotes', max: 2, desc: 'Lanzas 1 brote más cada vez.', apply: () => { P.extraProj += 1; } },
    { id: 'fuertes', name: 'Brotes fuertes', max: 3, desc: 'Los brotes hacen +40 % de daño.', apply: () => { P.wDmg += 0.4; } },
    { id: 'silbato', name: 'Silbato potente', max: 2, desc: 'El silbato lanza 6 brotes más.', apply: () => { P.fanExtra += 6; } },
  ],
  cazador: [
    { id: 'hombro', name: 'Cañón de hombro', max: 1, desc: 'El cañón del hombro fija al enemigo más cercano y le dispara solo cada poco.', apply: () => { P.shoulder = 1; } },
    { id: 'hombro2', name: 'Cañón mejorado', max: 2, desc: 'El cañón del hombro dispara más rápido y más fuerte.', ok: () => P.shoulder > 0, apply: () => { P.shoulder += 0.5; } },
    { id: 'cuchillas', name: 'Cuchillas largas', max: 2, desc: '+25 % de alcance de las cuchillas.', apply: () => { P.reachMult += 0.25; } },
  ],
  acechador: [
    { id: 'sigilo', name: 'Sombra eterna', max: 2, desc: 'El sigilo dura 2 s más.', apply: () => { P.stealthExtra += 2; } },
    { id: 'intocable', name: 'Intocable', max: 1, desc: 'Durante el sigilo los enemigos no te hacen daño al tocarte.', apply: () => { P.untouchable = true; } },
    { id: 'sangre', name: 'Sangre corrosiva', max: 2, desc: 'Cuando te golpean, los enemigos cercanos reciben daño de ácido.', apply: () => { P.acidBlood += 1; } },
    { id: 'acido', name: 'Garras ácidas', max: 1, desc: 'Los golpes queman con ácido: 12 de daño por segundo.', apply: () => { P.poison = true; } },
    { id: 'cola', name: 'Cola punzante', max: 2, desc: '+25 % de alcance y amplitud del ataque.', apply: () => { P.reachMult += 0.25; } },
  ],
  guerrero: [
    { id: 'rafaga', name: 'Ráfaga ki', max: 2, desc: 'Lanzas 1 bola de energía más.', apply: () => { P.extraProj += 1; } },
    { id: 'onda', name: 'Kamehameha largo', max: 2, desc: 'El Kamehameha dura 1 s más y hace +30 % de daño.', apply: () => { P.beamExtra += 1; P.beamDmg += 0.3; } },
    { id: 'ki', name: 'Ki concentrado', max: 3, desc: '+25 % de daño de las bolas de energía.', apply: () => { P.wDmg += 0.25; } },
  ],
  prodigio: [
    { id: 'aire', name: 'Golpe de aire', max: 2, desc: 'Las ondas llegan un 40 % más lejos.', apply: () => { P.rangeMult += 0.4; } },
    { id: 'control', name: 'Control total', max: 1, desc: 'El Golpe al 100 % ya no te quita vida.', apply: () => { P.noSelfDmg = true; } },
    { id: 'potencia', name: 'Más potencia', max: 3, desc: '+25 % de daño de los golpes.', apply: () => { P.wDmg += 0.25; } },
  ],
  boxeador: [
    { id: 'destello', name: 'Ritmo oscuro', max: 3, desc: '+6 % de probabilidad de Destello oscuro.', apply: () => { P.flashChance += 0.06; } },
    { id: 'puños', name: 'Puños de acero', max: 3, desc: '+25 % de daño de los puñetazos.', apply: () => { P.wDmg += 0.25; } },
    { id: 'cadena', name: 'En racha', max: 1, desc: 'Tras un Destello oscuro, atacas el doble de rápido 2 s.', apply: () => { P.flashRush = true; } },
  ],
};

// ---------- mejoras menores (para el principio) y legendarias (cambian la partida, desde el nivel 8)
const LEGENDARY = {
  reyhielo:    { id: 'leg', name: 'Simon', desc: 'Recuerdas quién eras: las cargas de frío se acumulan el doble de rápido, la prisión de hielo dura el doble y te curas un 2 % cada vez que congelas a alguien.', apply: () => { P.chillMult = (P.chillMult || 1) + 1; P.prisonLong = 2; P.freezeHeal = true; } },
  gunter:      { id: 'leg', name: 'Señor del mal', desc: 'ORGALORG dura 8 s más y, al transformarte, todos los enemigos de la pantalla quedan aturdidos 3 s.', apply: () => { P.orgaLong = 8; P.orgaStun = true; } },
  lich:        { id: 'leg', name: 'El fin de toda vida', desc: 'Cada enemigo que muere cerca de ti te cura 3 de vida y la Bomba del Champiñón quita la mitad de la vida.', apply: () => { P.lichFeed = true; P.fallHalf = true; } },
  tron:        { id: 'leg', name: 'Usuario', desc: 'La pared de luz de la moto dura el triple y tu disco rebota entre 4 enemigos.', apply: () => { P.trailLong = 3; P.discBounce = true; } },
  josuke:      { id: 'leg', name: 'Diamante irrompible', desc: '+40 % de daño y la ráfaga de puñetazos dura el doble.', apply: () => { P.wDmg += 0.4; P.doraLong = (P.doraLong || 1) + 1; } },
  dio:         { id: 'leg', name: 'El Mundo: réquiem', desc: 'El tiempo parado dura 3 s más y, mientras está parado, haces el triple de daño.', apply: () => { P.zaLong = 3; P.zaPow = true; } },
  doraemon:    { id: 'leg', name: 'Bolsillo sin fondo', desc: 'El bolsillo mágico dura 4 s más y saca inventos el doble de rápido.', apply: () => { P.pocketLong = 4; P.pocketFast = 2; } },
  claude:      { id: 'leg', name: 'Constitución', desc: 'Las herramientas se recargan el doble de rápido y cada herramienta que usas también cura al equipo un 10 %.', apply: () => { P.abCdMult *= 0.5; P.toolHeal = true; } },
  chatgpt:     { id: 'leg', name: 'Modelo de razonamiento', desc: 'Piensa antes de responder: las ráfagas hacen +40 % de daño y atraviesan a 2 enemigos, y las alucinaciones son 4.', apply: () => { P.wDmg += 0.4; P.pierce += 2; P.moreHallu = true; } },
  grok:        { id: 'leg', name: 'Grok Heavy', desc: 'Colossus monta 6 torres en vez de 4 y dura 4 s más.', apply: () => { P.gkLeg = true; } },
  gemini:      { id: 'leg', name: 'Gemini Ultra', desc: 'La constelación tiene 12 estrellas y sus líneas hacen un 50 % más de daño.', apply: () => { P.gnLeg = true; } },
  copilot:     { id: 'leg', name: 'Copilot Pro', desc: 'En la ulti cruzan dos aviones y Clippy se queda el doble de tiempo.', apply: () => { P.cpLeg = true; } },
  perplexity:  { id: 'leg', name: 'Perplexity Pro', desc: 'La ulti tiene 9 tarjetas de fuentes y el informe es un 50 % más grande.', apply: () => { P.pxLeg = true; } },
  aang:        { id: 'leg', name: 'Equilibrio de los cuatro elementos', desc: '+30 % de daño y el Estado Avatar llega un 30 % más lejos.', apply: () => { P.wDmg += 0.3; P.aaLeg = true; } },
  shangchi:    { id: 'leg', name: 'Maestro de los Diez Anillos', desc: '+30 % de daño y lanzas dos anillos a la vez.', apply: () => { P.wDmg += 0.3; P.boomerCount = Math.max(P.boomerCount || 1, 2); } },
  genji: { id: 'leg', name: 'Ninja cibernético', desc: '+30 % de daño y cada ráfaga lanza 2 shurikens más en abanico.', apply: () => { P.wDmg += 0.3; P.geLeg = true; } },
  joker: { id: 'leg', name: 'El Bufón salvaje', desc: '+30 % de daño y Eiha quema a los enemigos.', apply: () => { P.wDmg += 0.3; P.pzEvo = true; } },
  doom: { id: 'leg', name: 'Monarca de Latveria', desc: '+30 % de daño y los rayos místicos atraviesan a un enemigo más.', apply: () => { P.wDmg += 0.3; P.ddLeg = true; } },
  mrbeast: { id: 'leg', name: 'El youtuber más visto', desc: '+30 % de daño, los fajos atraviesan a un enemigo más y Feastables cura un 30 % más.', apply: () => { P.wDmg += 0.3; P.mbLeg = true; } },
  bakugo: { id: 'leg', name: 'Dynamight', desc: '+30 % de daño y el AP Shot deja la línea en llamas.', apply: () => { P.wDmg += 0.3; P.bkLeg = true; } },
  gatobotas: {id:'leg',name:'Marqués de Carabás',desc:'Atrapa cuatro enemigos con el saco para recuperar 3 s de recarga y obtener 1 s de protección.',apply(){P.qbTitulo=true}},
  deepseek: {id:'leg',name:'Fosa de las Marianas',desc:'+25 % de daño y +25 de vida máxima.',apply(){P.wDmg+=.25;P.maxHp+=25;P.hp+=25}},
  siri: {id:'leg',name:'Oído absoluto',desc:'+20 % de daño y +2 de curación por pulso.',apply(){P.wDmg+=.2;P.siHeal=(P.siHeal||0)+2}},
  alexa: {id:'leg',name:'Fortaleza conectada',desc:'+40 de vida máxima y +15 % de daño.',apply(){P.maxHp+=40;P.hp+=40;P.wDmg+=.15}},
  piccolo: { id: 'leg', name: 'Piccolo definitivo', desc: '+30 % de daño y +30 de vida máxima.', apply: () => { P.wDmg += 0.3; P.maxHp += 30; P.hp += 30; } },
  gambito:     { id: 'leg', name: 'El príncipe de los ladrones', desc: '+30 % de daño y las cartas estallan en un radio un 50 % mayor.', apply: () => { P.wDmg += 0.3; P.rlBoom = (P.rlBoom || 1) * 1.5; } },
  frieren:     { id: 'leg', name: 'La gran maga', desc: '+30 % de daño y el Campo de flores es un 30 % más grande.', apply: () => { P.wDmg += 0.3; P.frLeg = true; } },
  metaai:      { id: 'leg', name: 'Llama', desc: 'El metaverso dura 4 s más y es un 30 % más grande.', apply: () => { P.mtLeg = true; } },
  duo:         { id: 'leg', name: 'Racha de 365 días', desc: 'La racha ya no se pierde cuando te golpean (solo baja a la mitad) y da hasta +100 % de daño.', apply: () => { P.streakKeep = true; } },
  vegeta:      { id: 'leg', name: 'Súper saiyan azul', desc: 'Pelo azul para siempre: +35 % de daño, el Big Bang es el doble de grande y el Final Flash es azul y mucho más ancho.', apply: () => { P.ssjBlue = true; P.wDmg += 0.35; } },
  mecamaru:    { id: 'leg', name: 'Ultra-cañón', desc: 'Puedes tener 3 robots a la vez, duran el doble y el modo absoluto dura 4 s más.', apply: () => { P.robotMax = 3; P.robotLong = 2; P.megaLong = 4; } },
  broly:       { id: 'leg', name: 'Ira incontrolable', desc: 'La furia llega al doble (+100 % de daño) y ya no baja nunca.', apply: () => { P.rageMax = 200; P.rageKeep = true; } },
  balatro:     { id: 'leg', name: 'Comodín plano', desc: 'Todas tus jugadas puntúan el doble y la mano se juega sola al llenarse.', apply: () => { P.balDouble = true; P.autoPlay = true; } },
  madeline:    { id: 'leg', name: 'Corazón de cristal', desc: 'Tienes 2 impulsos y cada impulso deja una explosión de cristal al final.', apply: () => { P.dash2 = true; P.dashBoom = true; } },
  miku:        { id: 'leg', name: 'World is Mine', desc: 'El concierto dura el doble y además da +50 % de daño a todo el equipo.', apply: () => { P.mikuLeg = true; } },
  peacemaker:  { id: 'leg', name: 'Paz a cualquier precio', desc: 'Las balas atraviesan a 3 enemigos y Eagly dura el doble y pega el doble.', apply: () => { P.pierce += 3; P.eaglyLeg = true; } },
  kai:         { id: 'leg', name: 'Maestro del fuego', desc: 'Cada tajo lanza una ola de fuego y las quemaduras hacen el triple de daño.', apply: () => { P.kaiWave = true; P.burnMult += 2; } },
  cole:        { id: 'leg', name: 'Maestro de la tierra', desc: 'Recibes un 35 % menos de daño y cada golpe tuyo levanta rocas que dañan alrededor.', apply: () => { P.coleLeg = true; } },
  jay:         { id: 'leg', name: 'Maestro del rayo', desc: 'El 60 % de tus golpes sueltan un rayo y vas un 20 % más rápido siempre.', apply: () => { P.lightning = Math.max(P.lightning, 0.6); P.speed *= 1.2; } },
  zane:        { id: 'leg', name: 'Titanio', desc: 'Enfrías el triple de rápido y los congelados reciben el doble de daño.', apply: () => { P.chillMult = (P.chillMult || 1) + 2; P.frozenDmg = 2; } },
  subaru:      { id: 'leg', name: 'Bendición de la bruja', desc: 'Ganas una pasiva: cada 75 s, el siguiente golpe mortal te hace regresar de la muerte automáticamente, sin tener que usar la habilidad.', apply: () => { P.autoRbd = true; P.rbdCd = 0; } },
  enten:       { id: 'leg', name: 'Enten despertado', desc: 'Los tajos de energía son el doble de grandes, atraviesan todo y el Pez dorado se activa solo durante 3 s cada vez que matas a 10 enemigos.', apply: () => { P.entenWake = true; } },
  angel:       { id: 'leg', name: 'Valquiria eterna', desc: 'Tu rayo se une SIEMPRE a todos los compañeros cercanos a la vez y cura un 50 % más. Si estás sola, también te da +50 % de daño.', apply: () => { P.angelAll = true; P.beamPow = (P.beamPow || 1) + 0.5; } },
  medico:      { id: 'leg', name: 'Kritzkrieg', desc: 'La Supercarga se carga el doble de rápido y, además de la invencibilidad, da críticos garantizados (+100 % de daño) a ti y a tu compañero.', apply: () => { P.uberFast = (P.uberFast || 1) + 1; P.kritzUber = true; P.kritz = true; } },
  ingeniero:   { id: 'leg', name: 'Centinela de combate', desc: 'Puedes tener 2 torretas a la vez, empiezan ya en nivel 3 y disparan un 50 % más rápido.', apply: () => { P.twoSentries = true; P.fastBuild = 3; P.sentryPow = (P.sentryPow || 1) + 0.5; } },
  ritmo:       { id: 'leg', name: 'Remix', desc: 'Suenan las dos canciones a la vez: curas Y aceleras a todo el equipo, y la canción llega un 30 % más lejos.', apply: () => { P.remix = true; P.songR = (P.songR || 1) + 0.3; } },
  escudera:    { id: 'leg', name: 'Escudo barrera', desc: 'Llevas el escudo siempre delante: bloquea y devuelve los disparos que te llegan de frente, y el golpe de escudo cura a los de alrededor.', apply: () => { P.brigShield = true; P.bashHealAll = true; } },
  bola:        { id: 'leg', name: 'Bola imparable', desc: 'Rodar dura el doble, mientras ruedas sigues disparando y vas soltando una mina cada segundo.', apply: () => { P.rollLong = (P.rollLong || 0) + 6; P.rollShoot = true; P.rollMines = true; } },
  estrella:    { id: 'leg', name: 'Escudo de vibranio', desc: 'El escudo bloquea disparos desde cualquier lado, hace el doble de daño lanzado y rebota persiguiendo a los enemigos.', apply: () => { P.allBlock = true; P.shieldPow = (P.shieldPow || 1) + 1; P.shieldSeek = true; } },
  golem:       { id: 'leg', name: 'Corazón de montaña', desc: 'Recibes un 40 % menos de daño y cada golpe tuyo que acierta suelta un pequeño pisotón alrededor del enemigo.', apply: () => { P.golemLeg = true; } },
  mechakaiju:  { id: 'leg', name: 'Modo Kiryu', desc: 'Todos tus misiles explotan, la ulti se carga un 60 % más rápido y el rayo de plasma dura 2 s más.', apply: () => { P.explode = 1; P.ultMult *= 1.6; P.beamExtra += 2; } },
  glacial:     { id: 'leg', name: 'Cero absoluto', desc: 'Enfrías el doble de rápido, tus manos ya no se entumecen nunca y los enemigos congelados que mueren estallan en esquirlas.', apply: () => { P.chillMult = (P.chillMult || 1) + 1; P.heatCap = 999; P.shardBurst = Math.max(P.shardBurst || 0, 2); } },
  recluta:     { id: 'leg', name: 'Minigun', desc: 'Cambias el fusil por una minigun: munición infinita y dispara casi el triple de rápido.', apply: () => { P.minigun = true; P.wDmg -= 0.2; P.reloading = false; P.ammo = magSize(); } },
  escopetera:  { id: 'leg', name: 'Aliento eterno', desc: 'Tu escopeta queda en modo dragón para siempre: perdigones de fuego, sin recargar y el doble de rápida.', apply: () => { P.permDragon = true; } },
  mago:        { id: 'leg', name: 'Archimago', desc: 'Lanzas 2 orbes más y cada golpe de orbe explota en área.', apply: () => { P.orbCount += 2; P.orbBoom = true; } },
  kaiju:       { id: 'leg', name: 'Forma evolucionada', desc: 'Evolucionas al modo rosa para siempre: +45 % de daño, el rayo atómico se vuelve rosa, es un 30 % más ancho y se recarga el doble de rápido.', apply: () => { P.pinkMode = true; P.beamWidth += 0.3; P.abCdMult *= 0.5; } },
  rockera:     { id: 'leg', name: 'Leyenda del rock', desc: 'Todos tus rasgueos cuentan como «¡Perfecto!», aunque mantengas el clic.', apply: () => { P.autoPerfect = true; } },
  mono:        { id: 'leg', name: 'Triple eterno', desc: 'El triple dardo dura para siempre y los dardos atraviesan a 1 enemigo más.', apply: () => { P.tripleT = 1e9; P.pierce += 1; } },
  sombra:      { id: 'leg', name: 'Arsenal nocturno', desc: 'Lanzas 3 bumeranes más a la vez.', apply: () => { P.boomerCount += 3; } },
  tinta:       { id: 'leg', name: 'Tintero sin fondo', desc: 'Disparas 2 gotas más y todas atraviesan a 2 enemigos más.', apply: () => { P.extraProj += 2; P.inkPierce = true; } },
  centella:    { id: 'leg', name: 'Velocidad límite', desc: 'La embestida sale cargada al máximo al instante y se recarga el doble de rápido.', apply: () => { P.instantCharge = true; P.abCdMult *= 0.5; } },
  caballerito: { id: 'leg', name: 'Alma desatada', desc: 'Cada tajo lanza también un pequeño espíritu que atraviesa enemigos.', apply: () => { P.slashSoul = true; } },
  espina:      { id: 'leg', name: 'Tejedora', desc: 'Donde tu lanza da la vuelta deja una trampa de pinchos.', apply: () => { P.spearTraps = true; } },
  chef:        { id: 'leg', name: 'Chef estrella', desc: 'Tus cuchillos queman y explotan al impactar.', apply: () => { P.knifeBoom = true; P.burnKnives = true; } },
  forjadora:   { id: 'leg', name: 'Voluntad infinita', desc: 'Puedes crear objetos 2,5 veces más a menudo.', apply: () => { P.abCdMult *= 0.4; } },
  titan:       { id: 'leg', name: 'Fuerza imparable', desc: 'Tus puñetazos llegan mucho más lejos y hacen +50 % de daño.', apply: () => { P.reachMult += 0.8; P.wDmg += 0.5; } },
  jardinero:   { id: 'leg', name: 'Ejército fiel', desc: 'Siempre te acompañan hasta 8 brotes que luchan solos (salen nuevos cada poco).', apply: () => { P.permMinions = true; } },
  cazador:     { id: 'leg', name: 'Cañón triple', desc: 'El cañón de hombro dispara muchísimo más rápido y más fuerte.', apply: () => { P.shoulder = Math.max(P.shoulder, 1) + 2; } },
  acechador:   { id: 'leg', name: 'Depredador perfecto', desc: 'El sigilo dura 10 s más, se recarga el doble de rápido y no te tocan mientras estás invisible.', apply: () => { P.stealthExtra += 10; P.abCdMult *= 0.5; P.untouchable = true; } },
  guerrero:    { id: 'leg', name: 'Forma definitiva', desc: 'Te quedas transformado para siempre: +40 % de daño y más velocidad.', apply: () => { P.transform = 1e9; } },
  prodigio:    { id: 'leg', name: 'Cien por cien', desc: 'El Golpe al 100 % se recarga 3 veces más rápido, ya no te quita vida y lanzas 2 ondas más.', apply: () => { P.abCdMult *= 0.33; P.noSelfDmg = true; P.extraProj += 2; } },
  boxeador:    { id: 'leg', name: 'Destello perpetuo', desc: 'Todos tus golpes que aciertan son Destellos oscuros.', apply: () => { P.flashChance = 1; } },
};
Object.assign(PERKS, {
  explorador: [
    { id: 'hoja', name: 'Hoja maestra', max: 3, desc: '+25 % de daño de la espada.', apply: () => { P.wDmg += 0.25; } },
    { id: 'arquero', name: 'Arquero experto', max: 2, desc: 'El Golpe de la Trifuerza da 3 tajos más.', apply: () => { P.arrowExtra += 8; } },
  ],
  shinobi: [
    { id: 'mas', name: 'Más cuchillos', max: 2, desc: 'Lanzas 1 cuchillo más.', apply: () => { P.extraProj += 1; } },
    { id: 'clon', name: 'Clon extra', max: 2, desc: 'Creas 1 clon más.', apply: () => { P.cloneExtra += 1; } },
    { id: 'entrenados', name: 'Clones entrenados', max: 3, desc: 'Tus clones hacen +50 % de daño y atacan más rápido.', apply: () => { P.cloneMult += 0.5; } },
  ],
  tronador: [
    { id: 'pesado', name: 'Martillo pesado', max: 3, desc: '+30 % de daño del martillo.', apply: () => { P.wDmg += 0.3; } },
    { id: 'conductor', name: 'Conductor', max: 2, desc: '+10 % de prob. de rayo al impactar.', apply: () => { P.lightning += 0.1; } },
  ],
  armadura: [
    { id: 'repulsores', name: 'Repulsores', max: 3, desc: '+20 % de cadencia.', apply: () => { P.rateMult += 0.2; } },
    { id: 'misiles', name: 'Más misiles', max: 2, desc: '+3 micromisiles.', apply: () => { P.missileExtra += 3; } },
  ],
  elastico: [
    { id: 'brazos', name: 'Brazos largos', max: 2, desc: '+30 % de alcance.', apply: () => { P.reachMult += 0.3; } },
    { id: 'hierro', name: 'Puño de hierro', max: 3, desc: '+30 % de daño.', apply: () => { P.wDmg += 0.3; } },
  ],
  motosierra: [
    { id: 'dientes', name: 'Dientes afilados', max: 3, desc: '+30 % de daño.', apply: () => { P.wDmg += 0.3; } },
    { id: 'sangre', name: 'Sed de sangre', max: 2, desc: 'Te curas más con cada golpe.', apply: () => { P.sawHeal += 0.5; } },
    { id: 'larga', name: 'Motosierra larga', max: 5, desc: 'Alargas la motosierra: +20 % de alcance (también la peonza).', apply: () => { P.reachMult += 0.2; P.sawLen = (P.sawLen || 0) + 1; } },
  ],
  cadena: [
    { id: 'fuego', name: 'Fuego interno', max: 2, desc: 'Tus golpes queman más.', apply: () => { P.burnMult += 0.6; } },
    { id: 'filo', name: 'Filo ardiente', max: 3, desc: '+25 % de daño.', apply: () => { P.wDmg += 0.25; } },
  ],
  escarcha: [
    { id: 'afilado', name: 'Hielo afilado', max: 3, desc: '+30 % de daño.', apply: () => { P.wDmg += 0.3; } },
    { id: 'congela', name: 'Congelación', max: 2, desc: '+15 % de prob. de congelar al impactar.', apply: () => { P.freeze += 0.15; } },
  ],
  hechicero: [
    { id: 'runas', name: 'Runas múltiples', max: 2, desc: 'Lanzas 1 runa más.', apply: () => { P.extraProj += 1; } },
    { id: 'portal', name: 'Portal explosivo', max: 1, desc: 'El portal explota al salir.', apply: () => { P.portalBoom = true; } },
  ],
  mercenario: [
    { id: 'recarga', name: 'Gatillo loco', max: 3, desc: '+25 % de velocidad de ataque.', apply: () => { P.rateMult += 0.25; } },
    { id: 'filo', name: 'Filo doble', max: 3, desc: '+30 % de daño.', apply: () => { P.wDmg += 0.3; } },
  ],
  espadachin: [
    { id: 'magia', name: 'Magia mayor', max: 2, desc: 'La bola de fuego hace +50 % de daño y explota más grande.', apply: () => { P.fireMult += 0.5; } },
    { id: 'combo', name: 'Combo estelar', max: 3, desc: '+20 % de velocidad de ataque.', apply: () => { P.rateMult += 0.2; } },
  ],
  velocista: [
    { id: 'dobles', name: 'Cargadores dobles', max: 2, desc: '1 bala más por disparo.', apply: () => { P.extraProj += 1; } },
    { id: 'pies', name: 'Pies rápidos', max: 2, desc: '+12 % de velocidad.', apply: () => { P.speed *= 1.12; } },
  ],
  paladin: [
    { id: 'barrera', name: 'Barrera reforzada', max: 2, desc: 'El escudo aguanta +200 de daño.', apply: () => { P.barrierExtra += 200; P.barrierHp += 200; } },
    { id: 'martillo', name: 'Martillo pesado', max: 3, desc: '+25 % de daño.', apply: () => { P.wDmg += 0.25; } },
  ],
});
Object.assign(LEGENDARY, {
  explorador: { id: 'leg', name: 'Espada de luz', desc: 'Cada tajo lanza también un haz de luz que atraviesa enemigos.', apply: () => { P.swordBeam = true; } },
  shinobi:    { id: 'leg', name: 'Ejército de sombras', desc: 'Creas 2 clones más, duran 14 s y pegan como tú.', apply: () => { P.cloneExtra += 2; P.cloneLong = true; P.cloneMult += 1.5; } },
  tronador:   { id: 'leg', name: 'Dios del trueno', desc: '+50 % de prob. de rayo en cada impacto.', apply: () => { P.lightning = Math.min(1, P.lightning + 0.5); } },
  armadura:   { id: 'leg', name: 'Armadura definitiva', desc: '+2 disparos a la vez y un cañón de hombro automático.', apply: () => { P.extraProj += 2; P.shoulder = Math.max(P.shoulder, 1.5); } },
  elastico:   { id: 'leg', name: 'Marcha máxima', desc: 'La ráfaga elástica dura para siempre.', apply: () => { P.gatling = 1e9; } },
  motosierra: { id: 'leg', name: 'Demonio de la motosierra', desc: 'El frenesí dura para siempre.', apply: () => { P.sawFrenzy = true; } },
  cadena:     { id: 'leg', name: 'Señor del infierno', desc: 'Siempre te rodea un aro de fuego que quema a los enemigos.', apply: () => { zones.push({ type: 'rad', fire: true, x: P.x, y: P.y, r: 110, t: 0, life: 1e9, tick: 0, dps: 40, follow: true }); } },
  escarcha:   { id: 'leg', name: 'Corazón de hielo', desc: 'Congelas a los enemigos con la mitad de impactos.', apply: () => { P.frostFast = true; } },
  hechicero:  { id: 'leg', name: 'Maestro de las artes', desc: 'Tus runas explotan al impactar.', apply: () => { P.runeBoom = true; } },
  mercenario: { id: 'leg', name: 'Inmortal', desc: 'Regeneras 3 de vida por segundo.', apply: () => { P.regen += 3; } },
  espadachin: { id: 'leg', name: 'Espada celestial', desc: 'Cada tajo lanza una onda de estrellas.', apply: () => { P.swordBeam = true; } },
  velocista:  { id: 'leg', name: 'Bomba de pulso', desc: 'Al teletransportarte dejas una bomba que explota donde estabas.', apply: () => { P.blinkBomb = true; } },
  paladin:    { id: 'leg', name: 'Martillo de fuego', desc: 'Cada golpe lanza una onda de fuego hacia delante.', apply: () => { P.swordBeam = true; } },
  tahur:      { id: 'leg', name: 'La casa siempre gana', desc: 'El pachinko ya nunca sale vacío y el jackpot es 4 veces más probable.', apply: () => { P.houseWins = true; } },
  pilota:     { id: 'leg', name: 'Núcleo de fusión', desc: 'El blindaje del mecha se regenera solo (8 por segundo) y la autodestrucción es un 50 % más grande.', apply: () => { P.mechRegen = 8; P.mechBoom = 1.5; } },
  mancha:     { id: 'leg', name: 'Marea', desc: 'Tus disparos dejan un rastro continuo de pintura y buceando te curas 6 de vida por segundo.', apply: () => { P.paintTrail = true; P.diveHeal = 6; } },
});
Object.assign(LEGENDARY, {
  tirano: { id: 'leg', name: 'Lado oscuro', desc: 'Lanzas 2 espadas a la vez y cada tajo suelta una onda de plasma roja que atraviesa enemigos.', apply: () => { P.saberCount = 2; P.swordBeam = true; } },
  lobo:   { id: 'leg', name: 'Rey de la manada', desc: 'El aullido hechiza al doble de enemigos, dura 4 s más y sus explosiones son el doble de fuertes.', apply: () => { P.packKing = true; } },
});
Object.assign(LEGENDARY, {
  demonio: { id: 'leg', name: 'Señor del averno', desc: 'Tu fuego es azul para siempre (+40 % de daño) y al sobrecalentarte explotas dañando todo alrededor.', apply: () => { P.blueFire = true; } },
});
Object.assign(LEGENDARY, {
  infinito:  { id: 'leg', name: 'Seis ojos', desc: 'La barrera gasta la mitad de energía y se recarga el doble de rápido, y el dominio aguanta el doble.', apply: () => { P.sixEyes = true; } },
  anima:     { id: 'leg', name: 'Espíritu supremo', desc: 'El tiempo parado dura el doble y la ráfaga te cura con cada golpe.', apply: () => { P.stopLong = 2; P.rushHeal = true; } },
  giro:      { id: 'leg', name: 'Rotación dorada', desc: 'Los yoyós golpean el doble de fuerte y la órbita dura para siempre.', apply: () => { P.wDmg += 0.6; P.orbitYo = { t: 1e9, ang: 0, tick: 0 }; } },
  saltarin:  { id: 'leg', name: 'Seta gigante', desc: 'Te vuelves grande: +50 de vida, +40 % de daño y el salto aplasta en un área enorme.', apply: () => { P.maxHp += 50; heal(50); P.wDmg += 0.4; P.bigJump = true; } },
  gloton:    { id: 'leg', name: 'Estómago sin fondo', desc: 'Aspiras el doble de lejos, también puedes tragarte a los élites y cada bocado te cura el triple.', apply: () => { P.bigSuck = true; } },
  cazadora:  { id: 'leg', name: 'Traje mejorado', desc: 'Tus disparos se convierten en ondas que atraviesan y congelan, y la esfera dura el doble.', apply: () => { P.pierce += 3; P.iceStun = true; P.ballLong = 2; } },
  segador:   { id: 'leg', name: 'Señor de las almas', desc: 'Las almas dan el doble de daño y sin límite.', apply: () => { P.soulLord = true; } },
  paragon:     { id: 'leg', name: 'Hijo de las estrellas', desc: 'Regeneras 4 de vida por segundo y la visión térmica dura el doble.', apply: () => { P.regen += 4; P.eyeLong = 2; } },
  aracnido:    { id: 'leg', name: 'Sentido arácnido', desc: 'Mientras te balanceas rápido no te hacen daño y tus telarañas atraviesan a 2 enemigos.', apply: () => { P.spiderSense = true; P.pierce += 2; } },
  psiquico:    { id: 'leg', name: 'Sin límites', desc: 'La emoción sube el triple de rápido y el estallido es el doble de grande.', apply: () => { P.emoFast = 3; P.emoBig = 2; } },
  embaucador:  { id: 'leg', name: 'Gran maestro', desc: 'Lanzas el doble de sal y la confusión dura el doble.', apply: () => { P.extraPellets += 6; P.confuseLong = 2; } },
  cibernetico: { id: 'leg', name: 'Ciberpsicosis', desc: 'El implante dura el doble y se recarga el doble de rápido.', apply: () => { P.sandeLong = 2; P.abCdMult *= 0.5; } },
  visor:       { id: 'leg', name: 'Visor roto', desc: 'Mientras mantienes el clic, del visor sale un rayo rojo continuo que lo atraviesa todo.', apply: () => { P.visorBeam = true; P.wDmg += 0.3; } },
  triplet:     { id: 'leg', name: 'Tun eterno', desc: 'Todos tus golpes son ¡TUN!.', apply: () => { P.allTun = true; } },
  cientifico:  { id: 'leg', name: 'El más listo del universo', desc: 'Tus portales son el doble de grandes y duran el doble.', apply: () => { P.portalBig = 2; } },
  voltio:      { id: 'leg', name: 'Supercañón', desc: 'Los cañonazos cargados se cargan el doble de rápido y explotan.', apply: () => { P.busterFast = 2; P.busterBoom = true; } },
  topo: { id: 'leg', name: 'Rey del subsuelo', desc: 'Bajo tierra haces temblar el suelo: dañas a los enemigos que pisas por encima.', apply: () => { P.underAura = true; } },
});
Object.assign(LEGENDARY, {
  respiro:  { id: 'leg', name: 'Danza del dios del fuego', desc: 'Tu respiración pasa a ser de fuego: +30 % de daño, todos los tajos lanzan una ola de fuego y queman.', apply: () => { P.sunBreath = true; P.wDmg += 0.3; } },
  capitan:  { id: 'leg', name: 'El soldado más fuerte', desc: 'El giro cortante hace el doble de daño y mientras te balanceas no te dañan.', apply: () => { P.strongest = true; P.spiderSense = true; } },
  verdugo:  { id: 'leg', name: 'Rasgar y desgarrar', desc: 'Puedes ejecutar a los enemigos con menos del 40 % de vida y cada ejecución te cura el doble.', apply: () => { P.ripTear = true; } },
  huesos:   { id: 'leg', name: 'Ojo que brilla', desc: 'Esquivas el 70 % de los golpes y cada vez que esquivas lanzas huesos a tu alrededor.', apply: () => { P.badTime = true; } },
  karateka: { id: 'leg', name: 'Instinto oscuro', desc: 'La bola de energía es de fuego oscuro: más grande, atraviesa a todos y quema. Las técnicas se recargan antes.', apply: () => { P.darkChi = true; P.abCdMult *= 0.6; } },
  minero:   { id: 'leg', name: 'Pico encantado', desc: 'Cada enemigo te da 3 bloques, +40 % de daño y los bloques pinchan a quien los golpea.', apply: () => { P.enchanted = true; P.wDmg += 0.4; } },
});
Object.assign(LEGENDARY, {
  taladro:   { id: 'leg', name: 'Poder espiral infinito', desc: 'El poder espiral crece el doble de rápido y no tiene límite.', apply: () => { P.spiralInf = true; } },
  caos:      { id: 'leg', name: 'Forma suprema', desc: 'Lanzas 3 lanzas a la vez y el control del caos se recarga el doble de rápido.', apply: () => { P.extraProj += 2; P.abCdMult *= 0.5; } },
  come:      { id: 'leg', name: 'Pastilla eterna', desc: 'La superpastilla dura el doble y aparecen el doble de puntos.', apply: () => { P.pillLong = 2; } },
  remolino:  { id: 'leg', name: 'Máscara legendaria', desc: 'Consigues máscaras el doble de rápido y la invencibilidad dura el doble.', apply: () => { P.maskFast = 2; } },
  espartano: { id: 'leg', name: 'Fantasma de Esparta', desc: 'El hacha congela en área al clavarse y la furia dura el doble.', apply: () => { P.ghostSparta = true; } },
});
Object.assign(LEGENDARY, {
  hermano: { id: 'leg', name: 'Ritmo perfecto', desc: 'La palmada se recarga el doble de rápido y al aparecer suelta un destello oscuro a tu alrededor.', apply: () => { P.abCdMult *= 0.5; P.clapFlash = true; } },
});
Object.assign(LEGENDARY, {
  cazaespectros: { id: 'leg', name: 'Mochila sin seguro', desc: 'El rayo es el doble de ancho, llega más lejos y paraliza un momento a lo que toca.', apply: () => { P.protonWide = 2; P.rangeMult += 0.25; } },
});
Object.assign(LEGENDARY, {
  coloso:     { id: 'leg', name: 'Superhombre', desc: 'La máquina de guerra dura el doble y la ulti se carga un 50 % más rápido.', apply: () => { P.warLong = 2; P.ultMult *= 1.5; } },
  conejo:     { id: 'leg', name: 'Qué listo soy', desc: 'Las zanahorias explotan y caen el doble de yunques.', apply: () => { P.carrotBoom = true; P.anvilMore = 2; } },
  aventurero: { id: 'leg', name: 'Espada de demonio', desc: 'Tu espada pasa a ser roja: +40 % de daño y cada espadazo lanza una onda que quema.', apply: () => { P.wDmg += 0.4; P.demonSword = true; } },
  perrito:    { id: 'leg', name: 'Perro de todos los tamaños', desc: 'Siempre eres un poco más grande: +60 de vida y tus puños llegan un 30 % más lejos.', apply: () => { P.maxHp += 60; heal(60); P.reachMult += 0.3; } },
  gema:       { id: 'leg', name: 'Lágrimas que curan', desc: 'Te curas 3 de vida por segundo y tu escudo cura a tus compañeros al tocarlos.', apply: () => { P.regen += 3; P.healShield = true; } },
  arrendajo:  { id: 'leg', name: 'Choca esos cinco', desc: 'El carrito dura el doble y el grito hace el doble de daño.', apply: () => { P.cartLong = 2; P.shoutPow = 2; } },
  mapache:    { id: 'leg', name: 'Campeón del puñetazo', desc: 'El puñetazo de la muerte se carga al instante y El Poder dura el doble.', apply: () => { P.fastDeath = true; P.brawlLong = 2; } },
});
Object.assign(LEGENDARY, {
  omni:    { id: 'leg', name: 'Reloj definitivo', desc: 'Las transformaciones duran el doble y el reloj se recarga al instante.', apply: () => { P.omniLong = 2; P.omniFast = true; } },
  garras:  { id: 'leg', name: 'Factor curativo', desc: 'Te curas 12 por segundo y vuelves a levantarte una vez si caes.', apply: () => { P.regen += 6; P.secondLife = true; } },
  rayo:    { id: 'leg', name: 'Campeón de la copa', desc: 'Vas siempre dejando fuego y arrollar hace el doble de daño.', apply: () => { P.alwaysFire = true; P.ramPow = 2; } },
  esponja: { id: 'leg', name: 'Estoy listo', desc: 'Lanzas tres pompas a la vez y todas atrapan un momento a quien tocan.', apply: () => { P.extraProj += 2; P.bubbleTrap = true; } },
  verde:   { id: 'leg', name: 'El más fuerte', desc: 'Empiezas siempre medio enfadado y tu enfado da el doble de fuerza.', apply: () => { P.iraBase = 50; P.iraPow = 2; } },
  sonrisa: { id: 'leg', name: 'Señor de la humanidad', desc: 'Llamas 2 súbditos más, duran el doble y tu sonrisa crece el doble de rápido.', apply: () => { P.subExtra = 2; P.subLong = 2; P.grinFast = 2; } },
  aura:    { id: 'leg', name: 'Aura eterna', desc: 'Empiezas con 50 de aura, nunca la pierdes y el aura da el doble de daño.', apply: () => { P.auraBase = 50; P.aura = Math.max(P.aura || 0, 50); P.auraPow = 2; } },
  tusk:    { id: 'leg', name: 'Rotación infinita', desc: 'Saltas directamente al acto 2 y los agujeros duran el doble.', apply: () => { P.tuskKills = Math.max(P.tuskKills || 0, 80); P.holeLong = 2; } },
  gyro:    { id: 'leg', name: 'Escaneo', desc: 'Lanzas 2 bolas a la vez y aturden el doble de tiempo.', apply: () => { P.boomerCount += 1; P.spinStun = 2; } },
  blaster: { id: 'leg', name: 'Combo infinito', desc: 'El combo no se pierde nunca y da el doble de daño.', apply: () => { P.comboKeep = true; P.comboPow = 2; } },
  proyector: { id: 'leg', name: '24 fotogramas por segundo', desc: 'Los enemigos se congelan al segundo golpe y empiezas ya acelerado.', apply: () => { P.frameHits = 2; P.accelBase = 2; } },
  impostor: { id: 'leg', name: 'Impostor perfecto', desc: 'Las rejillas se recargan el doble de rápido y la invisibilidad dura el doble.', apply: () => { P.abCdMult *= 0.5; P.ventLong = 2; } },
  isaac:   { id: 'leg', name: 'Santo', desc: 'Las lágrimas atraviesan a todos y cada sala (oleada) empiezas con un escudo de 1 golpe.', apply: () => { P.pierce += 99; P.holyMantle = true; P.mantle = 1; } },
  thanos:  { id: 'leg', name: 'Inevitable', desc: 'Consigues al instante la gema del Poder y el chasquido elimina también a los élites.', apply: () => { if (!P.stones) P.stones = []; if (!P.stones.includes('poder')) P.stones.push('poder'); for (const st of worldStones) if (st.k === 'poder') st.taken = true; P.snapElite = true; } },
  furia:   { id: 'leg', name: 'Alfa', desc: 'Escupes 3 bolas de plasma a la vez y el vuelo dura el doble.', apply: () => { P.extraProj += 2; P.flyLongF = 2; } },
});
Object.assign(PERKS, {
  omni: [
    { id: 'adn', name: 'ADN alienígena', max: 3, desc: '+25 % de daño de todos los alienígenas.', apply: () => { P.wDmg += 0.25; } },
    { id: 'tiempo', name: 'Batería extra', max: 2, desc: 'Las transformaciones duran 6 s más.', apply: () => { P.omniExtra = (P.omniExtra || 0) + 6; } },
    { id: 'recarga', name: 'Recarga rápida', max: 2, desc: 'El reloj se recarga el doble de rápido.', apply: () => { P.omniRe = (P.omniRe || 1) * 2; } },
  ],
  garras: [
    { id: 'adamantio', name: 'Garras afiladas', max: 3, desc: '+25 % de daño de las garras.', apply: () => { P.wDmg += 0.25; } },
    { id: 'cura', name: 'Cura rápida', max: 2, desc: 'Te curas 3 por segundo más.', apply: () => { P.regen += 3; } },
    { id: 'salto', name: 'Embestida rápida', max: 2, desc: 'La embestida se recarga un 25 % antes.', apply: () => { P.abCdMult *= 0.75; } },
  ],
  rayo: [
    { id: 'motor', name: 'Motor trucado', max: 2, desc: '+10 % de velocidad.', apply: () => { P.speed *= 1.1; } },
    { id: 'choque', name: 'Parachoques', max: 3, desc: 'Arrollar hace un 40 % más de daño.', apply: () => { P.ramPow = (P.ramPow || 1) + 0.4; } },
    { id: 'turbo', name: 'Nitro', max: 2, desc: 'El turbo se recarga un 25 % antes.', apply: () => { P.abCdMult *= 0.75; } },
  ],
  esponja: [
    { id: 'jabon', name: 'Jabón fuerte', max: 3, desc: '+25 % de daño de las pompas.', apply: () => { P.wDmg += 0.25; } },
    { id: 'karate', name: 'Cinturón negro', max: 2, desc: 'El kárate se recarga un 25 % antes.', apply: () => { P.abCdMult *= 0.75; } },
    { id: 'pompa', name: 'Pompas grandes', max: 2, desc: 'Las pompas son más grandes y explotan más fuerte.', apply: () => { P.bubBig = (P.bubBig || 1) + 0.35; } },
  ],
  verde: [
    { id: 'puño', name: 'Puños gigantes', max: 3, desc: '+25 % de daño de los puñetazos.', apply: () => { P.wDmg += 0.25; } },
    { id: 'ira', name: 'Mal genio', max: 2, desc: 'Te enfadas un 50 % más rápido.', apply: () => { P.iraFast = (P.iraFast || 1) + 0.5; } },
    { id: 'piel', name: 'Piel dura', max: 2, desc: 'Recibes 4 de daño menos por golpe.', apply: () => { P.armor += 4; } },
  ],
  sonrisa: [
    { id: 'sonr', name: 'Sonrisa de oreja a oreja', max: 3, desc: '+25 % de daño de las sonrisas.', apply: () => { P.wDmg += 0.25; } },
    { id: 'sub', name: 'Más humanos', max: 2, desc: 'Llamas 1 súbdito más y pegan un 25 % más.', apply: () => { P.subExtra = (P.subExtra || 0) + 1; P.subMult = (P.subMult || 1) + 0.25; } },
    { id: 'calma', name: 'Paciencia', max: 2, desc: 'La sonrisa crece un 50 % más rápido.', apply: () => { P.grinFast = (P.grinFast || 1) + 0.5; } },
  ],
  aura: [
    { id: 'casco', name: 'Cascos de hierro', max: 3, desc: '+25 % de daño de los golpes.', apply: () => { P.wDmg += 0.25; } },
    { id: 'farm', name: 'Farmeo intensivo', max: 2, desc: 'Ganas aura un 50 % más rápido.', apply: () => { P.auraFast = (P.auraFast || 1) + 0.5; } },
    { id: 'pose', name: 'Pose ensayada', max: 2, desc: 'La pose épica se recarga un 25 % antes y su onda llega más lejos.', apply: () => { P.abCdMult *= 0.75; P.poseBig = (P.poseBig || 1) + 0.3; } },
  ],
  tusk: [
    { id: 'uña', name: 'Uñas afiladas', max: 3, desc: '+25 % de daño de las uñas.', apply: () => { P.wDmg += 0.25; } },
    { id: 'giro', name: 'Más rotación', max: 2, desc: 'Evolucionas al siguiente acto un 15 % antes.', apply: () => { P.actFast = (P.actFast || 1) * 1.15; } },
    { id: 'aguj', name: 'Agujeros hambrientos', max: 2, desc: 'Los agujeros son un 30 % más rápidos y hacen más daño.', apply: () => { P.holeMult = (P.holeMult || 1) + 0.3; } },
  ],
  gyro: [
    { id: 'bola', name: 'Acero pulido', max: 3, desc: '+25 % de daño de las bolas.', apply: () => { P.wDmg += 0.25; } },
    { id: 'doble', name: 'Dos bolas', max: 1, desc: 'Lanzas 1 bola más cada vez.', apply: () => { P.boomerCount += 1; } },
    { id: 'med', name: 'Medicina de la rotación', max: 2, desc: 'Las ondas de rotación curan el doble.', apply: () => { P.spinHeal = (P.spinHeal || 1) + 1; } },
  ],
  blaster: [
    { id: 'ritmo', name: 'Ritmo', max: 2, desc: 'El combo tarda un 50 % más en perderse.', apply: () => { P.comboTime = (P.comboTime || 1.2) * 1.5; } },
    { id: 'eco', name: 'Imágenes residuales', max: 2, desc: 'Las imágenes residuales aparecen 5 de combo antes y golpean más fuerte.', apply: () => { P.echoAt = (P.echoAt || 20) - 5; P.echoMult = (P.echoMult || 1) + 0.5; } },
    { id: 'blitz', name: 'Blitz largo', max: 2, desc: 'El Blitz salta a 2 enemigos más.', apply: () => { P.blitzN = (P.blitzN || 6) + 2; } },
  ],
  proyector: [
    { id: 'accel', name: 'Aceleración', max: 2, desc: 'Puedes acumular 2 niveles más de velocidad.', apply: () => { P.accelMax = (P.accelMax || 5) + 2; } },
    { id: 'romper', name: 'Fotograma frágil', max: 3, desc: 'Romper un fotograma hace un 50 % más de daño.', apply: () => { P.shatterMult = (P.shatterMult || 1) + 0.5; } },
    { id: 'saltos', name: 'Más fotogramas', max: 1, desc: 'La proyección hace 4 saltos en vez de 3.', apply: () => { P.projSteps = 4; } },
  ],
  impostor: [
    { id: 'venta', name: 'Ventaja', max: 2, desc: 'El golpe por sorpresa hace x4 en vez de x3.', apply: () => { P.ambush = (P.ambush || 3) + 0.5; } },
    { id: 'apagon', name: 'Apagón largo', max: 2, desc: 'El sabotaje dura 3 s más.', apply: () => { P.sabLong = (P.sabLong || 0) + 3; } },
    { id: 'tareas', name: 'Fingir tareas', max: 1, desc: 'Quedarte quieto 2 s te vuelve invisible.', apply: () => { P.fakeTask = true; } },
  ],
  isaac: [
    { id: 'cebolla', name: 'La cebolla triste', max: 1, desc: 'Lloras más rápido: +40 % de cadencia.', apply: () => { P.rateMult += 0.4; } },
    { id: 'polifemo', name: 'Polifemo', max: 1, desc: 'Lágrimas enormes que hacen el doble y medio de daño, pero más lentas.', apply: () => { P.ipoly = true; } },
    { id: 'brim', name: 'Azufre', max: 1, desc: 'Ya no lloras lágrimas: mantén el clic para cargar y suelta un rayo de sangre que lo atraviesa todo.', apply: () => { P.ibrim = true; } },
    { id: 'cuchara', name: 'Cuchara doblada', max: 1, desc: 'Las lágrimas persiguen a los enemigos.', apply: () => { P.ihome = true; } },
    { id: 'veinte', name: '20/20', max: 1, desc: 'Disparas dos lágrimas a la vez.', apply: () => { P.i2020 = true; } },
    { id: 'feto', name: 'Doctor Feto', max: 1, desc: 'En vez de lágrimas lanzas bombas pequeñas que explotan.', apply: () => { P.ifetus = true; } },
    { id: 'arana', name: 'Araña mutante', max: 1, desc: 'Cuatro lágrimas en abanico, un poco más lentas.', apply: () => { P.imut = true; } },
    { id: 'ipecac', name: 'Ipecacuana', max: 1, desc: 'Lágrimas verdes venenosas que explotan al tocar.', apply: () => { P.ipec = true; } },
  ],
  ingeniero: [
    { id: 'llave', name: 'Llave de oro', max: 2, desc: 'La torreta dispara un 30 % más rápido y hace +30 % de daño.', apply: () => { P.sentryPow = (P.sentryPow || 1) + 0.3; } },
    { id: 'disp', name: 'Dispensador mejorado', max: 2, desc: 'El dispensador cura un 50 % más y llega más lejos.', apply: () => { P.dispPow = (P.dispPow || 1) + 0.5; } },
    { id: 'rapido', name: 'Construcción rápida', max: 1, desc: 'La torreta empieza ya en nivel 2.', apply: () => { P.fastBuild = true; } },
  ],
  ritmo: [
    { id: 'volumen', name: 'Volumen alto', max: 2, desc: 'La canción llega un 30 % más lejos.', apply: () => { P.songR = (P.songR || 1) + 0.3; } },
    { id: 'curacion', name: 'Ritmo curativo', max: 2, desc: 'La canción de curar cura un 40 % más.', apply: () => { P.songHeal = (P.songHeal || 1) + 0.4; } },
    { id: 'pared', name: 'Patinar rápido', max: 1, desc: 'Vas un 15 % más rápido siempre.', apply: () => { P.skate = 1.15; } },
  ],
  escudera: [
    { id: 'inspira', name: 'Inspiración', max: 2, desc: 'Tus golpes curan un 50 % más.', apply: () => { P.inspPow = (P.inspPow || 1) + 0.5; } },
    { id: 'escudo', name: 'Escudo pesado', max: 2, desc: 'El golpe de escudo aturde 1 s más.', apply: () => { P.bashStun = (P.bashStun || 1.2) + 1; } },
    { id: 'kit', name: 'Botiquín', max: 1, desc: 'Al usar el golpe de escudo te curas un 15 %.', apply: () => { P.bashHeal = true; } },
  ],
  bola: [
    { id: 'pinchos', name: 'Bola con pinchos', max: 2, desc: 'Atropellar hace +50 % de daño.', apply: () => { P.rollPow = (P.rollPow || 1) + 0.5; } },
    { id: 'minas', name: 'Más minas', max: 2, desc: 'El campo de minas suelta 6 minas más.', apply: () => { P.moreMines = (P.moreMines || 0) + 6; } },
    { id: 'rueda', name: 'Rodar más', max: 1, desc: 'La bola dura 4 s más.', apply: () => { P.rollLong = 4; } },
  ],
  estrella: [
    { id: 'rebote', name: 'Rebote perfecto', max: 2, desc: 'El escudo lanzado hace +40 % de daño y llega más lejos.', apply: () => { P.shieldPow = (P.shieldPow || 1) + 0.4; } },
    { id: 'bloqueo', name: 'Bloqueo amplio', max: 1, desc: 'El escudo bloquea disparos desde más ángulos.', apply: () => { P.wideBlock = true; } },
    { id: 'lider', name: 'Líder nato', max: 1, desc: 'La ulti dura 4 s más.', apply: () => { P.capLong = 4; } },
  ],
  golem: [
    { id: 'roca', name: 'Roca maciza', max: 3, desc: '+60 de vida máxima.', apply: () => { P.maxHp += 60; P.hp += 60; } },
    { id: 'pisa', name: 'Pisotón gigante', max: 2, desc: 'El pisotón es un 35 % más grande.', apply: () => { P.stompR = (P.stompR || 1) + 0.35; } },
    { id: 'golemitas', name: 'Más golemitas', max: 1, desc: 'Salen 3 golemitas en vez de 2.', apply: () => { P.moreGolems = 1; } },
  ],
  josuke: [
    { id: 'dora', name: 'DORA DORA', max: 2, desc: '+20 % de velocidad de ataque.', apply: () => { P.rateMult += 0.2; } },
    { id: 'rafaga', name: 'Ráfaga larga', max: 2, desc: 'La ráfaga de puñetazos dura un 50 % más.', apply: () => { P.doraLong = (P.doraLong || 1) + 0.5; } },
    { id: 'arreglo', name: 'Arreglo a fondo', max: 2, desc: 'Las curas de Crazy Diamond curan un 50 % más.', apply: () => { P.fixPow = (P.fixPow || 1) + 0.5; } },
  ],
  doraemon: [
    { id: 'canon', name: 'Cañón potente', max: 3, desc: '+25 % de daño del cañón de aire.', apply: () => { P.wDmg += 0.25; } },
    { id: 'puerta', name: 'Puerta rápida', max: 2, desc: 'La puerta mágica se recarga un 30 % antes.', apply: () => { P.abCdMult *= 0.7; } },
    { id: 'dorayaki', name: 'Más dorayakis', max: 2, desc: 'Los dorayakis del bolsillo curan un 50 % más.', apply: () => { P.dorayakiPow = (P.dorayakiPow || 1) + 0.5; } },
  ],
  claude: [
    { id: 'contexto', name: 'Contexto largo', max: 2, desc: 'El pensamiento extendido dura 3 s más.', apply: () => { P.thinkLong = (P.thinkLong || 0) + 3; } },
    { id: 'busqueda', name: 'Búsqueda profunda', max: 2, desc: 'La búsqueda web lanza 4 chispas más.', apply: () => { P.searchMore = (P.searchMore || 0) + 4; } },
    { id: 'artefacto', name: 'Artefactos útiles', max: 2, desc: 'La torreta del artefacto dura 8 s más.', apply: () => { P.artLong = (P.artLong || 0) + 8; } },
  ],
  chatgpt: [
    { id: 'tokens', name: 'Más tokens', max: 2, desc: 'Cada ráfaga suelta 1 disparo más.', apply: () => { P.extraProj += 1; } },
    { id: 'voz', name: 'Voz alta', max: 2, desc: 'Las ondas del modo voz son un 30 % más grandes.', apply: () => { P.voiceBig = (P.voiceBig || 1) + 0.3; } },
    { id: 'memoria', name: 'Memoria', max: 1, desc: 'Las alucinaciones duran 6 s más.', apply: () => { P.halluLong = 6; } },
  ],
  grok: [
    { id: 'tendencia', name: 'Tendencia', max: 2, desc: 'La publicación viral salta 2 veces más.', apply: () => { P.gkHops = (P.gkHops || 0) + 2; } },
    { id: 'gpu', name: 'Más GPU', max: 2, desc: 'Las torres de Colossus disparan un 20 % más rápido.', apply: () => { P.gkGpu = (P.gkGpu || 1) * 0.8; } },
    { id: 'tiemporeal', name: 'Tiempo real', max: 2, desc: 'Tus equis atraviesan a 1 enemigo más.', apply: () => { P.pierce += 1; } },
  ],
  gemini: [
    { id: 'contexto', name: 'Contexto de un millón', max: 2, desc: 'Tus chispas llegan un 25 % más lejos.', apply: () => { P.rangeMult *= 1.25; } },
    { id: 'multimodal', name: 'Multimodal', max: 2, desc: 'Los destellos son un 30 % más grandes.', apply: () => { P.gnBig = (P.gnBig || 1) + 0.3; } },
    { id: 'flash', name: 'Flash', max: 2, desc: 'Disparas un 15 % más rápido.', apply: () => { P.rateMult *= 1.15; } },
  ],
  copilot: [
    { id: 'atajos', name: 'Atajos de teclado', max: 2, desc: 'La línea de autocompletar es un 30 % más larga.', apply: () => { P.cpLong = (P.cpLong || 1) + 0.3; } },
    { id: 'revision', name: 'Revisión de código', max: 2, desc: 'Autocompletar cura un 5 % más.', apply: () => { P.cpHeal = (P.cpHeal || 0) + 0.05; } },
    { id: 'clippy', name: 'Clippy incansable', max: 2, desc: 'Clippy se queda 4 s más.', apply: () => { P.cpClipLong = (P.cpClipLong || 0) + 4; } },
  ],
  perplexity: [
    { id: 'fiables', name: 'Fuentes fiables', max: 2, desc: '+20 % de daño.', apply: () => { P.wDmg += 0.2; } },
    { id: 'citas', name: 'Más citas', max: 2, desc: 'Cada disparo suelta 1 cita más.', apply: () => { P.extraProj += 1; } },
    { id: 'rapida', name: 'Respuesta rápida', max: 2, desc: 'Disparas un 15 % más rápido.', apply: () => { P.rateMult *= 1.15; } },
  ],
  aang: [
    { id: 'monje', name: 'Monje del aire', max: 2, desc: 'Tus ráfagas de aire empujan un 30 % más y atraviesan a 1 enemigo más.', apply: () => { P.aaAir = (P.aaAir || 1) + 0.3; P.aaPierce = (P.aaPierce || 0) + 1; } },
    { id: 'sanacion', name: 'Sanación con agua', max: 2, desc: 'La onda de agua cura un 5 % más y tus disparos de agua curan más.', apply: () => { P.aaHeal = (P.aaHeal || 0) + 0.05; } },
    { id: 'meditacion', name: 'Meditación', max: 2, desc: 'Cambiar de elemento se recarga un 15 % antes.', apply: () => { P.abCdMult *= 0.85; } },
  ],
  shangchi: [
    { id: 'kungfu', name: 'Kung-fu de Ta Lo', max: 2, desc: '+20 % de daño.', apply: () => { P.wDmg += 0.2; } },
    { id: 'rapidez', name: 'Puños rápidos', max: 2, desc: 'Lanzas los anillos un 15 % más rápido.', apply: () => { P.rateMult *= 1.15; } },
    { id: 'cadena', name: 'Cadena ágil', max: 2, desc: 'El látigo de anillos se recarga un 15 % antes.', apply: () => { P.abCdMult *= 0.85; } },
  ],
  genji: [
    { id: 'shimada', name: 'Sangre Shimada', max: 2, desc: '+20 % de daño.', apply: () => { P.wDmg += 0.2; } },
    { id: 'rapidez', name: 'Shurikens rápidos', max: 2, desc: 'Lanzas las ráfagas un 15 % más rápido.', apply: () => { P.rateMult *= 1.15; } },
    { id: 'reflejos', name: 'Reflejos', max: 2, desc: 'Desviar se recarga un 15 % antes.', apply: () => { P.abCdMult *= 0.85; } },
  ],
  joker: [
    { id: 'ladron', name: 'Ladrón fantasma', max: 2, desc: '+20 % de daño.', apply: () => { P.wDmg += 0.2; } },
    { id: 'agil', name: 'Manos ágiles', max: 2, desc: 'Atacas un 15 % más rápido.', apply: () => { P.rateMult *= 1.15; } },
    { id: 'arsene', name: 'Vínculo con Arsène', max: 2, desc: '¡Persona! se recarga un 15 % antes.', apply: () => { P.abCdMult *= 0.85; } },
  ],
  doom: [
    { id: 'ciencia', name: 'Ciencia de Latveria', max: 2, desc: '+20 % de daño.', apply: () => { P.wDmg += 0.2; } },
    { id: 'armadura', name: 'Armadura reforzada', max: 2, desc: '+25 de vida máxima.', apply: () => { P.maxHp += 25; P.hp += 25; } },
    { id: 'hechiceria', name: 'Hechicería', max: 2, desc: 'El Campo de fuerza se recarga un 15 % antes.', apply: () => { P.abCdMult *= 0.85; } },
  ],
  mrbeast: [
    { id: 'patrocinio', name: 'Patrocinio', max: 2, desc: '+20 % de daño.', apply: () => { P.wDmg += 0.2; } },
    { id: 'viral', name: 'Vídeo viral', max: 2, desc: 'Lanzas un 15 % más rápido.', apply: () => { P.rateMult *= 1.15; } },
    { id: 'reto', name: 'Reto diario', max: 2, desc: 'Último en salir del círculo se recarga un 15 % antes.', apply: () => { P.abCdMult *= 0.85; } },
  ],
  bakugo: [
    { id: 'nitro', name: 'Más nitroglicerina', max: 2, desc: '+20 % de daño.', apply: () => { P.wDmg += 0.2; } },
    { id: 'sudor', name: 'Sudor a chorros', max: 2, desc: 'Explotas un 15 % más rápido.', apply: () => { P.rateMult *= 1.15; } },
    { id: 'apuntar', name: 'Mira fija', max: 2, desc: 'El AP Shot se recarga un 15 % antes.', apply: () => { P.abCdMult *= 0.85; } },
  ],
  gatobotas: [
   {id:'qbPunta',name:'Aguja de plata',desc:'Las estocadas llegan 14 unidades más lejos.',max:2,apply(){P.qbPunta=(P.qbPunta||0)+14}},
   {id:'qbFinta',name:'Tercer compás',desc:'El tercer golpe inflige 9 más de daño.',max:2,apply(){P.qbFinta=(P.qbFinta||0)+9}},
   {id:'qbBoca',name:'Saco de molino',desc:'El radio del saco aumenta 18 unidades.',max:2,apply(){P.qbBoca=(P.qbBoca||0)+18}},
   {id:'qbExtra',name:'Plumaje real',desc:'La reverencia lanza dos plumas más.',max:2,apply(){P.qbExtra=(P.qbExtra||0)+2}}
  ],
  deepseek: [
    {id:'ds0',name:'Termoclina',desc:'El sonar atraviesa un enemigo más.',max:2,apply(){P.dsPierce=(P.dsPierce||0)+1}},
    {id:'ds1',name:'Plataforma continental',desc:'+18 de radio para Batimetría.',max:2,apply(){P.dsRange=(P.dsRange||0)+18}},
    {id:'ds2',name:'Hidrófono',desc:'+12 % de cadencia.',max:2,apply(){P.rateMult*=1.12}},
  ],
  siri: [
    {id:'si0',name:'Sílaba tónica',desc:'El tercer disparo inflige 5 más de daño.',max:2,apply(){P.siAccent=(P.siAccent||0)+5}},
    {id:'si1',name:'Afinación',desc:'Cada pulso de curación restaura 1 más.',max:2,apply(){P.siHeal=(P.siHeal||0)+1}},
    {id:'si2',name:'Dictado',desc:'Rebobinar tarda un 12 % menos.',max:2,apply(){P.abCdMult*=0.88}},
  ],
  alexa: [
    {id:'ae0',name:'Llave maestra',desc:'Cada llave atraviesa un enemigo más.',max:2,apply(){P.aeThrough=(P.aeThrough||0)+1}},
    {id:'ae1',name:'Cobertura',desc:'+20 de radio de absorción.',max:2,apply(){P.aeSize=(P.aeSize||0)+20}},
    {id:'ae2',name:'Automatización',desc:'Perímetro tarda un 12 % menos.',max:2,apply(){P.abCdMult*=0.88}},
  ],
  piccolo: [
    { id: 'namek', name: 'Sangre de Namek', max: 2, desc: '+20 % de daño.', apply: () => { P.wDmg += 0.2; } },
    { id: 'pesas', name: 'Sin la capa pesada', max: 2, desc: 'Disparas un 15 % más rápido.', apply: () => { P.rateMult *= 1.15; } },
    { id: 'meditar', name: 'Meditación', max: 2, desc: 'El Makankosappo se recarga un 15 % antes.', apply: () => { P.abCdMult *= 0.85; } },
  ],
  gambito: [
    { id: 'cajun', name: 'Tahúr cajún', max: 2, desc: '+20 % de daño.', apply: () => { P.wDmg += 0.2; } },
    { id: 'carga', name: 'Más carga cinética', max: 2, desc: 'Las cartas estallan en un radio un 25 % mayor.', apply: () => { P.rlBoom = (P.rlBoom || 1) * 1.25; } },
    { id: 'baston', name: 'Bastón largo', max: 1, desc: 'El bastón cinético llega un 30 % más lejos.', apply: () => { P.rlStaffR = 1.3; } },
  ],
  frieren: [
    { id: 'milanos', name: 'Mil años de magia', max: 2, desc: '+20 % de daño.', apply: () => { P.wDmg += 0.2; } },
    { id: 'zoltraak', name: 'Zoltraak perfeccionado', max: 2, desc: 'Zoltraak atraviesa a 1 enemigo más.', apply: () => { P.frPierce = (P.frPierce || 0) + 1; } },
    { id: 'amplia', name: 'Defensa amplia', max: 1, desc: 'La magia defensiva es un 30 % más grande.', apply: () => { P.frBig = true; } },
  ],
  metaai: [
    { id: 'reacciones', name: 'Más reacciones', max: 2, desc: 'La lluvia de «me gusta» suelta 4 reacciones más.', apply: () => { P.mtMore = (P.mtMore || 0) + 4; } },
    { id: 'comunidad', name: 'Comunidad', max: 2, desc: 'La lluvia de «me gusta» cura un 5 % más.', apply: () => { P.mtHeal = (P.mtHeal || 0) + 0.05; } },
    { id: 'alcance', name: 'Alcance', max: 2, desc: 'Tus anillos llegan un 20 % más lejos.', apply: () => { P.rangeMult *= 1.2; } },
  ],
  duo: [
    { id: 'diaria', name: 'Meta diaria', max: 2, desc: 'La racha da un 50 % más de daño.', apply: () => { P.streakPow = (P.streakPow || 1) + 0.5; } },
    { id: 'congelar', name: 'Protector de racha', max: 2, desc: 'Puedes recibir un golpe más sin perder la racha.', apply: () => { P.streakFreeze = (P.streakFreeze || 0) + 1; P.streakFreezeMax = (P.streakFreezeMax || 0) + 1; } },
    { id: 'grito', name: 'Recordatorio insistente', max: 2, desc: 'El grito llega más lejos y paraliza 1 s más.', apply: () => { P.yellPow = (P.yellPow || 1) + 0.5; } },
  ],
  vegeta: [
    { id: 'orgullo', name: 'Orgullo saiyan', max: 2, desc: 'Con poca vida pegas un 25 % más (además del 35 % normal).', apply: () => { P.pride = (P.pride || 0) + 0.25; } },
    { id: 'galick', name: 'Galick Ho', max: 2, desc: 'Las ráfagas de ki atraviesan a 1 enemigo más.', apply: () => { P.pierce += 1; } },
    { id: 'flash', name: 'Final Flash total', max: 1, desc: 'El Final Flash dura 1,5 s más.', apply: () => { P.beamExtra += 1.5; } },
  ],
  mecamaru: [
    { id: 'blindaje', name: 'Blindaje', max: 2, desc: '+50 de vida máxima y 1 de armadura.', apply: () => { P.maxHp += 50; heal(50); P.armor += 1; } },
    { id: 'robots', name: 'Robots mejores', max: 2, desc: 'Los robots disparan un 40 % más rápido.', apply: () => { P.sentryPow = (P.sentryPow || 1) + 0.4; } },
    { id: 'misiles', name: 'Misiles extra', max: 2, desc: 'En el modo absoluto lanzas 2 misiles más cada vez.', apply: () => { P.megaMissiles = (P.megaMissiles || 0) + 2; } },
  ],
  broly: [
    { id: 'furia', name: 'Sangre caliente', max: 2, desc: 'La furia sube el doble de rápido.', apply: () => { P.rageFast = (P.rageFast || 1) + 1; } },
    { id: 'eraser', name: 'Cañón borrador', max: 2, desc: 'Las bolas verdes de la ulti son más grandes y salen más a menudo.', apply: () => { P.eraserPow = (P.eraserPow || 1) + 0.5; } },
    { id: 'embiste', name: 'Embestida brutal', max: 2, desc: 'La embestida llega más lejos y aturde 1 s más.', apply: () => { P.chargePow = (P.chargePow || 1) + 0.4; } },
    { id: 'boca', name: 'Grito saiyan', max: 1, desc: 'Al terminar la embestida abres la boca y lanzas un rayo verde enorme.', apply: () => { P.brolyBeam = true; } },
  ],
  balatro: [
    { id: 'fichas', name: 'Fichas extra', max: 3, desc: '+30 fichas en cada jugada.', apply: () => { P.extraChips = (P.extraChips || 0) + 30; } },
    { id: 'multi', name: 'Multi +', max: 3, desc: '+2 de multi en cada jugada.', apply: () => { P.extraMult = (P.extraMult || 0) + 2; } },
    { id: 'baraja', name: 'Baraja trucada', max: 1, desc: 'Es más fácil sacar parejas y colores.', apply: () => { P.rigged = true; } },
  ],
  madeline: [
    { id: 'fresa', name: 'Fresas', max: 3, desc: 'Cada enemigo eliminado tiene un 4 % de soltar una fresa que cura.', apply: () => { P.foodChance += 0.04; } },
    { id: 'impulso', name: 'Impulso largo', max: 2, desc: 'El impulso llega un 30 % más lejos y hace más daño.', apply: () => { P.dashPow = (P.dashPow || 1) + 0.3; } },
    { id: 'reflejo', name: 'Hacer las paces', max: 1, desc: 'Badeline dura 10 s más.', apply: () => { P.badeLong = 10; } },
  ],
  miku: [
    { id: 'coro', name: 'Coro', max: 2, desc: 'Cantar cura un 50 % más.', apply: () => { P.singPow = (P.singPow || 1) + 0.5; } },
    { id: 'puerro', name: 'Puerro gigante', max: 2, desc: 'El puerro giratorio es un 30 % más grande y hace más daño.', apply: () => { P.leekPow = (P.leekPow || 1) + 0.3; } },
    { id: 'bis', name: 'Bis', max: 1, desc: 'El concierto dura 4 s más.', apply: () => { P.concertLong = 4; } },
  ],
  peacemaker: [
    { id: 'casco', name: 'Casco mejorado', max: 2, desc: 'El estruendo sónico llega más lejos y aturde 1 s.', apply: () => { P.helmetPow = (P.helmetPow || 1) + 0.4; } },
    { id: 'eagly', name: 'Eagly feroz', max: 2, desc: 'Eagly baja en picado más a menudo.', apply: () => { P.eaglyFast = (P.eaglyFast || 1) + 0.4; } },
    { id: 'cargador', name: 'Cargador largo', max: 2, desc: '+6 balas por cargador.', apply: () => { P.magBonus += 6; if (!P.reloading) P.ammo += 6; } },
  ],
  kai: [
    { id: 'llamas', name: 'Llamas vivas', max: 2, desc: 'Las quemaduras duran más y hacen el doble.', apply: () => { P.burnMult += 1; } },
    { id: 'estela', name: 'Estela larga', max: 2, desc: 'La estela de fuego llega más lejos.', apply: () => { P.trailPow = (P.trailPow || 1) + 0.4; } },
    { id: 'giro', name: 'Spinjitzu largo', max: 2, desc: 'El Spinjitzu dura 2 s más.', apply: () => { P.spinLong = (P.spinLong || 0) + 2; } },
  ],
  cole: [
    { id: 'roca', name: 'Piel de roca', max: 2, desc: '+50 de vida máxima y 1 de armadura.', apply: () => { P.maxHp += 50; heal(50); P.armor += 1; } },
    { id: 'temblor', name: 'Gran terremoto', max: 2, desc: 'El terremoto es un 35 % más grande.', apply: () => { P.quakePow = (P.quakePow || 1) + 0.35; } },
    { id: 'giro', name: 'Spinjitzu largo', max: 2, desc: 'El Spinjitzu dura 2 s más.', apply: () => { P.spinLong = (P.spinLong || 0) + 2; } },
  ],
  jay: [
    { id: 'chispa', name: 'Más chispa', max: 2, desc: 'Los nunchakus lanzan rayos a 3 enemigos más.', apply: () => { P.jayMore = (P.jayMore || 0) + 3; } },
    { id: 'rapido', name: 'Rápido como el rayo', max: 2, desc: '+15 % de velocidad de movimiento y de ataque.', apply: () => { P.speed *= 1.15; P.rateMult += 0.15; } },
    { id: 'giro', name: 'Spinjitzu largo', max: 2, desc: 'El Spinjitzu dura 2 s más.', apply: () => { P.spinLong = (P.spinLong || 0) + 2; } },
  ],
  zane: [
    { id: 'frio', name: 'Frío nindroide', max: 2, desc: 'Enfrías un 40 % más rápido.', apply: () => { P.chillMult = (P.chillMult || 1) + 0.4; } },
    { id: 'shuriken', name: 'Más shurikens', max: 2, desc: 'Lanzas 1 shuriken más cada vez.', apply: () => { P.extraProj += 1; } },
    { id: 'giro', name: 'Spinjitzu largo', max: 2, desc: 'El Spinjitzu dura 2 s más.', apply: () => { P.spinLong = (P.spinLong || 0) + 2; } },
  ],
  reyhielo: [
    { id: 'barba', name: 'Barba voladora', max: 2, desc: '+12 % de velocidad de movimiento.', apply: () => { P.speed *= 1.12; } },
    { id: 'corona', name: 'Poder de la corona', max: 2, desc: 'Las cargas de frío se acumulan un 40 % más rápido.', apply: () => { P.chillMult = (P.chillMult || 1) + 0.4; } },
    { id: 'nieve', name: 'Más rabia', max: 2, desc: 'La tormenta lanza 4 rayos de hielo más.', apply: () => { P.stormLong = (P.stormLong || 0) + 3; } },
  ],
  gunter: [
    { id: 'botella', name: 'Romper botellas', max: 2, desc: 'Tus botellas tienen un 20 % de aturdir medio segundo.', apply: () => { P.bottle = (P.bottle || 0) + 0.2; } },
    { id: 'wenk', name: 'Nidada', max: 2, desc: 'Del huevo salen 2 gatitos más fuertes y se recarga antes.', apply: () => { P.kittens = (P.kittens || 1) + 1; P.abCdMult *= 0.85; } },
    { id: 'tentaculos', name: 'Brazos cósmicos', max: 2, desc: 'Los brazos de ORGALORG llegan un 30 % más lejos.', apply: () => { P.orgaR = (P.orgaR || 1) + 0.3; } },
  ],
  lich: [
    { id: 'verde', name: 'Llama eterna', max: 2, desc: 'El fuego verde quema el doble.', apply: () => { P.burnMult += 1; } },
    { id: 'pozo', name: 'Pozo profundo', max: 2, desc: 'El pozo de poder es un 30 % más grande y dura 3 s más.', apply: () => { P.wellPow = (P.wellPow || 1) + 0.3; } },
    { id: 'cuernos', name: 'Muerte en vida', max: 2, desc: '+50 de vida máxima.', apply: () => { P.maxHp += 50; heal(50); } },
  ],
  tron: [
    { id: 'disco', name: 'Disco afilado', max: 2, desc: 'El disco llega un 25 % más lejos y es más grande.', apply: () => { P.rangeMult += 0.25; P.projScale = (P.projScale || 1) + 0.15; } },
    { id: 'red', name: 'La Red', max: 2, desc: 'La moto de luz dura 3 s más.', apply: () => { P.cycleLong = (P.cycleLong || 0) + 3; } },
    { id: 'luz', name: 'Circuitos', max: 2, desc: '+10 % de velocidad y de velocidad de ataque.', apply: () => { P.speed *= 1.1; P.rateMult += 0.1; } },
  ],
  dio: [
    { id: 'muda', name: 'MUDA MUDA', max: 2, desc: '+20 % de velocidad de ataque.', apply: () => { P.rateMult += 0.2; } },
    { id: 'sangre', name: 'Vampiro', max: 2, desc: 'Te curas el doble con cada golpe.', apply: () => { P.dioSteal = (P.dioSteal || 1) + 1; } },
    { id: 'cuchillos', name: 'Más cuchillos', max: 2, desc: 'Lanzas 4 cuchillos más.', apply: () => { P.knivesMore = (P.knivesMore || 0) + 4; } },
  ],
  subaru: [
    { id: 'determ', name: 'Determinación', max: 2, desc: 'Cada regreso por muerte te da +10 % más de vida y de daño.', apply: () => { P.rbdGain = (P.rbdGain || 0.15) + 0.1; } },
    { id: 'ventana', name: 'Instinto', max: 2, desc: 'La ventana para regresar dura 0,4 s más.', apply: () => { P.parryLong = (P.parryLong || 0) + 0.4; } },
    { id: 'niebla', name: 'Shamak denso', max: 2, desc: 'La niebla es un 30 % más grande y dura 2 s más.', apply: () => { P.shamakPow = (P.shamakPow || 1) + 0.3; } },
    { id: 'olor', name: 'Olor de la bruja', max: 1, desc: 'Después de regresar, los enemigos cercanos huyen asustados 4 s.', apply: () => { P.witchScent = true; } },
  ],
  enten: [
    { id: 'tajos', name: 'Tajos dobles', max: 2, desc: 'Cada tajo suelta 1 tajo de energía más, en abanico.', apply: () => { P.entenExtra = (P.entenExtra || 0) + 1; } },
    { id: 'lejos', name: 'Corte lejano', max: 2, desc: 'Los tajos de energía llegan un 40 % más lejos.', apply: () => { P.entenRange = (P.entenRange || 1) + 0.4; } },
    { id: 'pez', name: 'Banco de peces', max: 2, desc: 'El Pez dorado dura 2 s más.', apply: () => { P.entenLong = (P.entenLong || 0) + 2; } },
    { id: 'espejo', name: 'Espejo afilado', max: 1, desc: 'El daño devuelto en la ulti es el doble.', apply: () => { P.mirrorPow = 2; } },
  ],
  glacial: [
    { id: 'frio', name: 'Frío intenso', max: 3, desc: 'Los enemigos se enfrían un 30 % más rápido.', apply: () => { P.chillMult = (P.chillMult || 1) + 0.3; } },
    { id: 'manos', name: 'Manos de hielo', max: 2, desc: 'Aguantas un 35 % más lanzando hielo antes de entumecerte.', apply: () => { P.heatCap = (P.heatCap || 1) + 0.35; } },
    { id: 'esquirlas', name: 'Esquirlas', max: 2, desc: 'Al congelarse, el enemigo suelta esquirlas que dañan a los de al lado.', apply: () => { P.shardBurst = (P.shardBurst || 0) + 1; } },
    { id: 'alcance', name: 'Chorro largo', max: 2, desc: '+20 % de alcance del hielo.', apply: () => { P.rangeMult += 0.2; } },
  ],
  mechakaiju: [
    { id: 'misiles', name: 'Misiles explosivos', max: 2, desc: '+20 % de probabilidad de que los misiles exploten.', apply: () => { P.explode += 0.2; } },
    { id: 'hex', name: 'Hexágonos reforzados', max: 2, desc: 'El escudo dura 2 s más y aguanta el doble.', apply: () => { P.hexPow = (P.hexPow || 1) + 1; } },
    { id: 'plasma', name: 'Plasma máximo', max: 1, desc: 'El rayo de plasma es más ancho y dura 1,5 s más.', apply: () => { P.beamWidth += 0.4; P.beamExtra += 1.5; } },
  ],
  angel: [
    { id: 'cadu', name: 'Báculo potente', max: 3, desc: 'El rayo cura un 30 % más.', apply: () => { P.beamPow = (P.beamPow || 1) + 0.3; } },
    { id: 'alas', name: 'Alas rápidas', max: 2, desc: 'Ángel de la guarda se recarga un 30 % antes y te da 1 s de escudo.', apply: () => { P.abCdMult *= 0.7; P.gaShield = true; } },
    { id: 'heroes', name: 'Los héroes nunca mueren', max: 1, desc: 'La Valquiria dura 4 s más.', apply: () => { P.valkLong = 4; } },
  ],
  medico: [
    { id: 'kritz', name: 'Kritzkrieg', max: 1, desc: 'Si tu compañero ya está sano, el rayo le da +50 % de daño.', apply: () => { P.kritz = true; } },
    { id: 'jering', name: 'Jeringas blúticas', max: 2, desc: 'Las jeringas te curan el doble y hacen +25 % de daño.', apply: () => { P.syrHeal = (P.syrHeal || 1) + 1; P.wDmg += 0.25; } },
    { id: 'uber', name: 'Supercarga rápida', max: 2, desc: 'Curar carga la Supercarga un 40 % más rápido.', apply: () => { P.uberFast = (P.uberFast || 1) + 0.4; } },
  ],
  thanos: [
    { id: 'titan', name: 'Fuerza de titán', max: 2, desc: 'Los puñetazos llegan más lejos y empujan más.', apply: () => { P.reachMult += 0.2; } },
    { id: 'radar', name: 'Sentir las gemas', max: 1, desc: 'Las gemas aparecen más cerca de ti.', apply: () => { P.stoneNear = true; } },
    { id: 'g_poder', name: 'Gema del Poder', max: 1, desc: 'Consigues la Gema del Poder: explosión morada donde apuntas y pegas un 25 % más.', apply: () => thanosGive('poder') },
    { id: 'g_espacio', name: 'Gema del Espacio', max: 1, desc: 'Consigues la Gema del Espacio: te teletransportas y golpeas al llegar.', apply: () => thanosGive('espacio') },
    { id: 'g_realidad', name: 'Gema de la Realidad', max: 1, desc: 'Consigues la Gema de la Realidad: convierte en burbujas a los enemigos de la zona.', apply: () => thanosGive('realidad') },
    { id: 'g_mente', name: 'Gema de la Mente', max: 1, desc: 'Consigues la Gema de la Mente: los enemigos cercanos luchan para ti 6 s.', apply: () => thanosGive('mente') },
    { id: 'g_tiempo', name: 'Gema del Tiempo', max: 1, desc: 'Consigues la Gema del Tiempo: congelas a los enemigos cercanos 3 s y te curas.', apply: () => thanosGive('tiempo') },
    { id: 'g_alma', name: 'Gema del Alma', max: 1, desc: 'Consigues la Gema del Alma: dañas a los de alrededor y te curas por cada uno.', apply: () => thanosGive('alma') },
  ],
  furia: [
    { id: 'plasma', name: 'Plasma caliente', max: 3, desc: '+25 % de daño del plasma.', apply: () => { P.wDmg += 0.25; } },
    { id: 'alas', name: 'Alas fuertes', max: 2, desc: 'El vuelo se recarga un 25 % antes.', apply: () => { P.abCdMult *= 0.75; } },
    { id: 'disparo', name: 'Disparo rápido', max: 2, desc: '+20 % de cadencia.', apply: () => { P.rateMult += 0.2; } },
  ],
  coloso: [
    { id: 'hierro', name: 'Hierro forjado', max: 3, desc: '+25 % de daño.', apply: () => { P.wDmg += 0.25; } },
    { id: 'blindaje', name: 'Blindaje', max: 2, desc: 'Recibes 4 de daño menos por golpe.', apply: () => { P.armor += 4; } },
    { id: 'pisoton', name: 'Pisotón', max: 2, desc: 'El pisotón llega un 30 % más lejos.', apply: () => { P.stompBig = (P.stompBig || 1) + 0.3; } },
  ],
  conejo: [
    { id: 'zanahoria', name: 'Zanahoria dura', max: 3, desc: '+25 % de daño de las zanahorias.', apply: () => { P.wDmg += 0.25; } },
    { id: 'tunel', name: 'Excavador', max: 2, desc: 'El túnel se recarga un 25 % antes.', apply: () => { P.abCdMult *= 0.75; } },
    { id: 'doble', name: 'Dos zanahorias', max: 2, desc: 'Lanzas una zanahoria más.', apply: () => { P.extraProj += 1; } },
  ],
  aventurero: [
    { id: 'filo', name: 'Filo dorado', max: 3, desc: '+25 % de daño de la espada.', apply: () => { P.wDmg += 0.25; } },
    { id: 'salto', name: 'Piernas fuertes', max: 2, desc: 'El salto se recarga un 25 % antes.', apply: () => { P.abCdMult *= 0.75; } },
    { id: 'alcance', name: 'Espada larga', max: 2, desc: '+20 % de alcance.', apply: () => { P.reachMult += 0.2; } },
  ],
  perrito: [
    { id: 'puño', name: 'Puño gordo', max: 3, desc: '+25 % de daño de los puñetazos.', apply: () => { P.wDmg += 0.25; } },
    { id: 'estirar', name: 'Más elástico', max: 2, desc: '+20 % de alcance.', apply: () => { P.reachMult += 0.2; } },
    { id: 'tiron', name: 'Buen tirón', max: 2, desc: 'El brazo largo se recarga un 25 % antes.', apply: () => { P.abCdMult *= 0.75; } },
  ],
  gema: [
    { id: 'escudo', name: 'Escudo fuerte', max: 3, desc: '+25 % de daño del escudo.', apply: () => { P.wDmg += 0.25; } },
    { id: 'burbuja', name: 'Burbuja larga', max: 2, desc: 'Tu burbuja dura 1,5 s más.', apply: () => { P.bubLong = (P.bubLong || 0) + 1.5; } },
    { id: 'rosa', name: 'Poder rosa', max: 2, desc: 'La burbuja gigante aguanta el doble.', apply: () => { P.bigBub = (P.bigBub || 1) + 1; } },
  ],
  arrendajo: [
    { id: 'puño', name: 'Brazos largos', max: 3, desc: '+25 % de daño de los puñetazos.', apply: () => { P.wDmg += 0.25; } },
    { id: 'carrito', name: 'Carrito trucado', max: 2, desc: 'El carrito se recarga un 25 % antes.', apply: () => { P.abCdMult *= 0.75; } },
    { id: 'grito', name: 'Pulmones', max: 2, desc: 'El grito llega un 25 % más lejos.', apply: () => { P.shoutBig = (P.shoutBig || 1) + 0.25; } },
  ],
  mapache: [
    { id: 'puño', name: 'Puños rápidos', max: 3, desc: '+15 % de velocidad de golpe.', apply: () => { P.rateMult += 0.15; } },
    { id: 'muerte', name: 'Muerte segura', max: 2, desc: 'El puñetazo de la muerte hace un 40 % más de daño.', apply: () => { P.deathPow = (P.deathPow || 1) + 0.4; } },
    { id: 'pequeño', name: 'Escurridizo', max: 2, desc: '+8 % de velocidad.', apply: () => { P.speed *= 1.08; } },
  ],
  cazaespectros: [
    { id: 'flujo', name: 'Flujo de protones', max: 3, desc: '+25 % de daño del rayo.', apply: () => { P.wDmg += 0.25; } },
    { id: 'trampa', name: 'Trampa grande', max: 2, desc: 'La trampa atrae desde más lejos y dura 1 s más.', apply: () => { P.trapBig = (P.trapBig || 1) + 0.35; } },
    { id: 'alcance', name: 'Varita larga', max: 2, desc: 'El rayo llega un 20 % más lejos.', apply: () => { P.rangeMult += 0.2; } },
  ],
  hermano: [
    { id: 'puño', name: 'Puños de acero', max: 3, desc: '+25 % de daño de los puñetazos.', apply: () => { P.wDmg += 0.25; } },
    { id: 'palmada', name: 'Palmada rápida', max: 2, desc: 'La palmada se recarga un 25 % antes y llega más lejos.', apply: () => { P.abCdMult *= 0.75; P.clapRange = (P.clapRange || 1) + 0.3; } },
    { id: 'destello', name: 'Chispa negra', max: 3, desc: '+8 % de probabilidad de destello oscuro.', apply: () => { P.flashChance = (P.flashChance || 0.12) + 0.08; } },
  ],
  taladro: [
    { id: 'broca', name: 'Broca dura', max: 3, desc: '+25 % de daño del taladro.', apply: () => { P.wDmg += 0.25; } },
    { id: 'espiral', name: 'Espíritu luchador', max: 2, desc: 'El poder espiral crece un 50 % más rápido.', apply: () => { P.spiralRate = (P.spiralRate || 1) + 0.5; } },
    { id: 'turbo', name: 'Turbo', max: 2, desc: 'La perforación se recarga un 25 % antes.', apply: () => { P.abCdMult *= 0.75; } },
  ],
  caos: [
    { id: 'lanza', name: 'Lanza afilada', max: 3, desc: '+25 % de daño de las lanzas.', apply: () => { P.wDmg += 0.25; } },
    { id: 'patines', name: 'Patines a reacción', max: 2, desc: '+10 % de velocidad.', apply: () => { P.speed *= 1.1; } },
    { id: 'tiempo', name: 'Tiempo roto', max: 2, desc: 'El control del caos ralentiza 1 s más.', apply: () => { P.chaosLong = (P.chaosLong || 0) + 1; } },
  ],
  come: [
    { id: 'mordisco', name: 'Mordisco', max: 3, desc: '+25 % de daño de los mordiscos.', apply: () => { P.wDmg += 0.25; } },
    { id: 'hambre', name: 'Hambre', max: 2, desc: 'Cada punto te cura 1 más.', apply: () => { P.dotHeal = (P.dotHeal || 1) + 1; } },
    { id: 'cereza', name: 'Frutas', max: 1, desc: 'Cada 25 puntos aparece una fruta que cura 25 y da +30 % de daño 8 s.', apply: () => { P.cherry = true; } },
  ],
  remolino: [
    { id: 'giro', name: 'Giro fuerte', max: 3, desc: '+25 % de daño del giro.', apply: () => { P.wDmg += 0.25; } },
    { id: 'frutas', name: 'Frutero', max: 2, desc: 'Necesitas 8 frutas menos por máscara.', apply: () => { P.fruitNeed = (P.fruitNeed || 30) - 8; } },
    { id: 'tnt', name: 'Más TNT', max: 2, desc: 'La TNT explota más fuerte y en un área mayor.', apply: () => { P.tntPow = (P.tntPow || 1) + 0.4; } },
  ],
  espartano: [
    { id: 'hacha', name: 'Hacha afilada', max: 3, desc: '+25 % de daño del hacha.', apply: () => { P.wDmg += 0.25; } },
    { id: 'frio', name: 'Frío eterno', max: 2, desc: 'El hacha congela 0,6 s más y hace más daño al volver.', apply: () => { P.axeCold = (P.axeCold || 0) + 0.6; } },
    { id: 'escudo', name: 'Escudo de guardián', max: 2, desc: 'Recibes 3 de daño menos por golpe.', apply: () => { P.armor += 3; } },
  ],
  respiro: [
    { id: 'filo', name: 'Filo de agua', max: 3, desc: '+25 % de daño de la katana.', apply: () => { P.wDmg += 0.25; } },
    { id: 'olas', name: 'Olas seguidas', max: 1, desc: 'Lanzas una ola cada 2 tajos en vez de cada 3.', apply: () => { P.waveEvery = 2; } },
    { id: 'danza', name: 'Danza fluida', max: 2, desc: 'La danza del agua se recarga un 25 % antes.', apply: () => { P.abCdMult *= 0.75; } },
  ],
  capitan: [
    { id: 'hojas', name: 'Hojas nuevas', max: 3, desc: '+25 % de daño de las hojas.', apply: () => { P.wDmg += 0.25; } },
    { id: 'gas', name: 'Más gas', max: 2, desc: 'Coges velocidad un 25 % más rápido al balancearte.', apply: () => { P.swingPow = (P.swingPow || 1) + 0.25; } },
    { id: 'giro', name: 'Giro amplio', max: 2, desc: 'El giro al llegar alcanza un 25 % más lejos.', apply: () => { P.spinBig = (P.spinBig || 1) + 0.25; } },
  ],
  verdugo: [
    { id: 'cartucho', name: 'Cartuchos pesados', max: 3, desc: '+25 % de daño de la escopeta.', apply: () => { P.wDmg += 0.25; } },
    { id: 'carga', name: 'Recarga rápida', max: 2, desc: 'Recargas un 30 % más rápido.', apply: () => { P.reloadMult += 0.3; } },
    { id: 'sierra', name: 'Gasolina', max: 2, desc: 'La motosierra se recarga un 25 % antes.', apply: () => { P.abCdMult *= 0.75; } },
  ],
  huesos: [
    { id: 'hueso', name: 'Huesos duros', max: 3, desc: '+25 % de daño de los huesos.', apply: () => { P.wDmg += 0.25; } },
    { id: 'karma', name: 'Karma', max: 2, desc: 'El karma hace un 60 % más de daño.', apply: () => { P.karma = (P.karma || 1) + 0.6; } },
    { id: 'vago', name: 'Atajo', max: 2, desc: 'Los huesos del suelo se recargan un 25 % antes.', apply: () => { P.abCdMult *= 0.75; } },
  ],
  karateka: [
    { id: 'puño', name: 'Puño de hierro', max: 3, desc: '+25 % de daño de los puñetazos y técnicas.', apply: () => { P.wDmg += 0.25; } },
    { id: 'chi', name: 'Energía concentrada', max: 2, desc: 'La bola de energía y la onda son un 30 % más grandes y fuertes.', apply: () => { P.chiBig = (P.chiBig || 1) + 0.3; } },
    { id: 'tecnica', name: 'Entrenamiento', max: 2, desc: 'Las técnicas se recargan un 20 % antes.', apply: () => { P.abCdMult *= 0.8; } },
  ],
  minero: [
    { id: 'filo', name: 'Filo', max: 3, desc: '+25 % de daño del pico.', apply: () => { P.wDmg += 0.25; } },
    { id: 'mochila', name: 'Mochila grande', max: 2, desc: 'Llevas 32 bloques más y te dan 16 ahora.', apply: () => { P.blockMax = (P.blockMax || 64) + 32; P.blocks = (P.blocks || 0) + 16; } },
    { id: 'obsidiana', name: 'Bloques duros', max: 2, desc: 'Tus bloques aguantan un 35 % más.', apply: () => { P.blockHp = (P.blockHp || 1) + 0.35; } },
  ],
  infinito: [
    { id: 'rojo', name: 'Rojo potente', max: 3, desc: '+25 % de daño de las esferas rojas.', apply: () => { P.wDmg += 0.25; } },
    { id: 'barrera', name: 'Barrera estable', max: 2, desc: '+50 de energía máxima de la barrera.', apply: () => { P.infMax = (P.infMax || 100) + 50; } },
    { id: 'azul', name: 'Azul intenso', max: 2, desc: 'El azul se recarga un 25 % antes.', apply: () => { P.abCdMult *= 0.75; } },
  ],
  anima: [
    { id: 'fuerza', name: 'Espíritu fuerte', max: 3, desc: '+25 % de daño de los puñetazos.', apply: () => { P.wDmg += 0.25; } },
    { id: 'alcance', name: 'Espíritu lejano', max: 2, desc: '+20 % de alcance del espíritu.', apply: () => { P.reachMult += 0.2; } },
    { id: 'rafaga', name: 'Ráfaga larga', max: 2, desc: 'La ráfaga dura 1 s más.', apply: () => { P.rushExtra = (P.rushExtra || 0) + 1; } },
  ],
  giro: [
    { id: 'hilo', name: 'Hilo largo', max: 3, desc: '+20 % de alcance de los yoyós.', apply: () => { P.reachMult += 0.2; } },
    { id: 'acero', name: 'Acero pesado', max: 3, desc: '+25 % de daño de los yoyós.', apply: () => { P.wDmg += 0.25; } },
    { id: 'rapido', name: 'Muñeca rápida', max: 3, desc: '+15 % de velocidad de lanzamiento.', apply: () => { P.rateMult += 0.15; } },
  ],
  saltarin: [
    { id: 'fuego', name: 'Flor de fuego', max: 3, desc: '+25 % de daño de las bolas de fuego.', apply: () => { P.wDmg += 0.25; } },
    { id: 'muelle', name: 'Muelles', max: 3, desc: 'El salto se recarga un 25 % antes.', apply: () => { P.abCdMult *= 0.75; } },
    { id: 'doble', name: 'Doble bola', max: 2, desc: 'Lanzas 1 bola de fuego más.', apply: () => { P.extraProj += 1; } },
  ],
  gloton: [
    { id: 'pulmones', name: 'Pulmones grandes', max: 2, desc: 'Aspiras un 30 % más lejos y más fuerte.', apply: () => { P.suckPow = (P.suckPow || 1) + 0.3; } },
    { id: 'poder', name: 'Poder copiado', max: 3, desc: '+30 % de daño de los poderes copiados.', apply: () => { P.copyDmg = (P.copyDmg || 1) + 0.3; } },
    { id: 'bocanada', name: 'Bocanada fuerte', max: 2, desc: '+30 % de daño de las bocanadas.', apply: () => { P.wDmg += 0.3; } },
  ],
  cazadora: [
    { id: 'plasma', name: 'Rayo de plasma', max: 3, desc: '+25 % de daño del cañón.', apply: () => { P.wDmg += 0.25; } },
    { id: 'bombas', name: 'Bombas potentes', max: 2, desc: 'Las bombas de la esfera hacen +50 % de daño y son más grandes.', apply: () => { P.bombPow = (P.bombPow || 1) + 0.5; } },
    { id: 'misiles', name: 'Más misiles', max: 2, desc: 'La lluvia de misiles lanza 8 misiles más.', apply: () => { P.missileExtra += 8; } },
  ],
  segador: [
    { id: 'filo', name: 'Filo maldito', max: 3, desc: '+25 % de daño de la guadaña.', apply: () => { P.wDmg += 0.25; } },
    { id: 'hoja', name: 'Hoja larga', max: 2, desc: '+20 % de alcance de la guadaña.', apply: () => { P.reachMult += 0.2; } },
    { id: 'robo', name: 'Robavidas', max: 2, desc: 'La siega te cura el doble.', apply: () => { P.reapHeal = (P.reapHeal || 1) + 1; } },
  ],
  paragon: [
    { id: 'ojos', name: 'Ojos ardientes', max: 3, desc: '+35 % de daño de la visión térmica.', apply: () => { P.eyeDmg = (P.eyeDmg || 1) + 0.35; } },
    { id: 'puños', name: 'Puños de acero', max: 3, desc: '+25 % de daño de los puñetazos.', apply: () => { P.wDmg += 0.25; } },
    { id: 'vuelo', name: 'Vuelo largo', max: 2, desc: 'El vuelo supersónico dura 1,5 s más.', apply: () => { P.flyLong = (P.flyLong || 0) + 1.5; } },
  ],
  aracnido: [
    { id: 'red', name: 'Telaraña pegajosa', max: 2, desc: 'Las telarañas frenan más y hacen +30 % de daño.', apply: () => { P.wDmg += 0.3; P.inkSlow = true; } },
    { id: 'impulso', name: 'Impulso', max: 3, desc: 'Coges velocidad un 25 % más rápido al balancearte.', apply: () => { P.swingPow = (P.swingPow || 1) + 0.25; } },
    { id: 'golpe', name: 'Patada voladora', max: 3, desc: 'Arrollar a alguien balanceándote hace +40 % de daño.', apply: () => { P.swingDmg = (P.swingDmg || 1) + 0.4; } },
  ],
  psiquico: [
    { id: 'mente', name: 'Mente fuerte', max: 3, desc: '+25 % de daño de tus disparos mentales.', apply: () => { P.wDmg += 0.25; } },
    { id: 'emo', name: 'A flor de piel', max: 2, desc: 'La emoción sube un 50 % más rápido.', apply: () => { P.emoFast = (P.emoFast || 1) + 0.5; } },
    { id: 'tk', name: 'Telequinesis mayor', max: 2, desc: 'La telequinesis alcanza un 30 % más lejos y hace más daño.', apply: () => { P.tkBig = (P.tkBig || 1) + 0.3; } },
  ],
  embaucador: [
    { id: 'sal', name: 'Sal gorda', max: 3, desc: '+25 % de daño de la sal.', apply: () => { P.wDmg += 0.25; } },
    { id: 'puñado', name: 'Puñado grande', max: 2, desc: '+2 granos de sal por lanzamiento.', apply: () => { P.extraPellets += 2; } },
    { id: 'charla', name: 'Charla interminable', max: 2, desc: 'La labia se recarga un 25 % antes.', apply: () => { P.abCdMult *= 0.75; } },
  ],
  cibernetico: [
    { id: 'cargador', name: 'Cargador doble', max: 2, desc: '+16 balas por cargador.', apply: () => { P.magBonus += 16; if (!P.reloading) P.ammo += 16; } },
    { id: 'reflejos', name: 'Reflejos', max: 2, desc: 'El implante dura 1,5 s más.', apply: () => { P.sandeExtra = (P.sandeExtra || 0) + 1.5; } },
    { id: 'cromo', name: 'Cromo', max: 3, desc: '+15 de vida máxima y +1 de armadura.', apply: () => { P.maxHp += 15; heal(15); P.armor += 1; } },
  ],
  visor: [
    { id: 'potencia', name: 'Más potencia', max: 3, desc: '+25 % de daño de los rayos.', apply: () => { P.wDmg += 0.25; } },
    { id: 'rebotes', name: 'Más rebotes', max: 2, desc: 'El rebote óptico salta 4 veces más.', apply: () => { P.bounceExtra = (P.bounceExtra || 0) + 4; } },
    { id: 'cadencia', name: 'Parpadeo rápido', max: 3, desc: '+15 % de velocidad de disparo.', apply: () => { P.rateMult += 0.15; } },
  ],
  triplet: [
    { id: 'bate', name: 'Bate de roble', max: 3, desc: '+25 % de daño del bate.', apply: () => { P.wDmg += 0.25; } },
    { id: 'ritmo', name: 'Más ritmo', max: 1, desc: 'El ¡TUN! sale cada 2 golpes en vez de cada 3.', apply: () => { P.tunEvery = 2; } },
    { id: 'tambor', name: 'Tambor grande', max: 2, desc: 'Las ondas del tambor son un 35 % más grandes.', apply: () => { P.drumBig = (P.drumBig || 1) + 0.35; } },
  ],
  cientifico: [
    { id: 'baba', name: 'Baba ácida', max: 2, desc: 'Las babas queman a los enemigos.', apply: () => { P.burnKnives = true; } },
    { id: 'pistola', name: 'Pistola mejorada', max: 3, desc: '+20 % de daño y velocidad de disparo.', apply: () => { P.wDmg += 0.2; P.rateMult += 0.1; } },
    { id: 'portal', name: 'Portal rápido', max: 2, desc: 'El portal se recarga un 30 % antes.', apply: () => { P.abCdMult *= 0.7; } },
  ],
  voltio: [
    { id: 'carga', name: 'Carga rápida', max: 2, desc: 'Cargas el cañón un 40 % más rápido.', apply: () => { P.busterFast = (P.busterFast || 1) + 0.4; } },
    { id: 'hojas', name: 'Más hojas', max: 2, desc: 'Lanzas 2 sierras más.', apply: () => { P.bladeExtra = (P.bladeExtra || 0) + 2; } },
    { id: 'blindaje', name: 'Blindaje', max: 3, desc: '+20 de vida máxima.', apply: () => { P.maxHp += 20; heal(20); } },
  ],
  topo: [
    { id: 'garras', name: 'Garras de acero', max: 3, desc: '+25 % de daño de los zarpazos.', apply: () => { P.wDmg += 0.25; } },
    { id: 'excavador', name: 'Excavador', max: 2, desc: '+25 % de velocidad bajo tierra.', apply: () => { P.digSpeed = (P.digSpeed || 1.15) + 0.25; } },
    { id: 'zarpas', name: 'Zarpas largas', max: 2, desc: '+20 % de alcance y amplitud de los zarpazos.', apply: () => { P.reachMult += 0.2; } },
    { id: 'madriguera', name: 'Madriguera', max: 2, desc: 'Bajo tierra recuperas 3 de vida por segundo.', apply: () => { P.digHeal = (P.digHeal || 0) + 3; } },
    { id: 'frenesi', name: 'Frenesí', max: 3, desc: '+15 % de velocidad de ataque en la superficie.', apply: () => { P.rateMult += 0.15; } },
  ],
  demonio: [
    { id: 'pulmones', name: 'Pulmones de azufre', max: 3, desc: 'Aguantas un 30 % más echando fuego antes de sobrecalentarte.', apply: () => { P.heatCap = (P.heatCap || 1) + 0.3; } },
    { id: 'frio', name: 'Sangre fría', max: 3, desc: 'Te enfrías un 35 % más rápido.', apply: () => { P.coolMult = (P.coolMult || 1) + 0.35; } },
    { id: 'brasas', name: 'Brasas', max: 2, desc: 'Las quemaduras hacen el doble de daño.', apply: () => { P.burnMult += 1; } },
    { id: 'chorro', name: 'Chorro largo', max: 2, desc: '+20 % de alcance del fuego.', apply: () => { P.rangeMult += 0.2; } },
    { id: 'legion', name: 'Legión', max: 2, desc: 'Del círculo infernal salen 2 diablillos más.', apply: () => { P.impExtra = (P.impExtra || 0) + 2; } },
    { id: 'pacto', name: 'Pacto', max: 3, desc: '−20 % de tiempo de espera del círculo infernal y los diablillos pegan un 25 % más.', apply: () => { P.abCdMult *= 0.8; P.impMult = (P.impMult || 1) + 0.25; } },
  ],
  tirano: [
    { id: 'filo', name: 'Filo inestable', max: 3, desc: '+20 % de daño de la espada.', apply: () => { P.wDmg += 0.2; } },
    { id: 'giro', name: 'Giro veloz', max: 3, desc: '−25 % de tiempo de espera de la espada giratoria.', apply: () => { P.abCdMult *= 0.75; } },
    { id: 'alcance', name: 'Hoja larga', max: 2, desc: '+20 % de alcance de los tajos.', apply: () => { P.reachMult += 0.2; } },
    { id: 'presa', name: 'Presa firme', max: 2, desc: 'El agarre oscuro abarca una zona un 30 % más grande.', apply: () => { P.chokeR = (P.chokeR || 1) + 0.3; } },
  ],
  lobo: [
    { id: 'colmillos', name: 'Colmillos afilados', max: 3, desc: '+30 % de daño del mordisco.', apply: () => { P.biteMult = (P.biteMult || 1) + 0.3; } },
    { id: 'garras', name: 'Garras largas', max: 2, desc: '+20 % de alcance y amplitud del zarpazo.', apply: () => { P.reachMult += 0.2; } },
    { id: 'sed', name: 'Sed de sangre', max: 2, desc: 'Los mordiscos curan el doble.', apply: () => { P.biteHeal = (P.biteHeal || 1) + 1; } },
    { id: 'manada', name: 'Manada', max: 2, desc: 'El aullido hechiza a 4 enemigos más y se recarga un 20 % antes.', apply: () => { P.charmExtra = (P.charmExtra || 0) + 4; P.abCdMult *= 0.8; } },
  ],
  tahur: [
    { id: 'trucada', name: 'Máquina trucada', max: 2, desc: 'El jackpot sale el doble de a menudo.', apply: () => { P.luck = (P.luck || 1) * 2; } },
    { id: 'baraja', name: 'Más bolas', max: 2, desc: 'Lanzas 1 bola más en cada tirada.', apply: () => { P.extraPellets += 1; } },
    { id: 'manga', name: 'Bolas de oro', max: 2, desc: '+7 % de probabilidad de que una bola sea de oro.', apply: () => { P.aceChance = (P.aceChance || 0) + 0.07; } },
    { id: 'racha', name: 'Racha', max: 2, desc: 'Los premios del pachinko duran un 50 % más.', apply: () => { P.prizeMult = (P.prizeMult || 1) + 0.5; } },
    { id: 'crupier', name: 'Jugador empedernido', max: 3, desc: '−25 % de tiempo de espera del pachinko.', apply: () => { P.abCdMult *= 0.75; } },
  ],
  pilota: [
    { id: 'blindaje', name: 'Blindaje reforzado', max: 3, desc: '+60 de blindaje máximo del mecha (y lo repara).', apply: () => { P.mechMax += 60; if (P.mechOn) P.mechHp = Math.min(P.mechMax, P.mechHp + 60); } },
    { id: 'plasma', name: 'Cañones de fusión', max: 3, desc: '+20 % de daño de los cañones de fusión del MEKA.', apply: () => { P.mechDmg = (P.mechDmg || 1) + 0.2; } },
    { id: 'retro', name: 'Retropropulsores', max: 3, desc: '−25 % de tiempo de espera de los propulsores.', apply: () => { P.abCdMult *= 0.75; } },
    { id: 'eyeccion', name: 'Expulsión de emergencia', max: 1, desc: 'Cuando el mecha se rompe, explota y te da 3 s de escudo.', apply: () => { P.ejectBoom = true; } },
    { id: 'llamada', name: 'Llamada rápida', max: 2, desc: 'Fuera del mecha, la ulti se carga un 40 % más rápido.', apply: () => { P.mechCallFast = (P.mechCallFast || 1) + 0.4; } },
  ],
  mancha: [
    { id: 'tanque', name: 'Tanque grande', max: 2, desc: '+40 % de pintura y se recarga más rápido.', apply: () => { P.paintMax = (P.paintMax || 100) * 1.4; } },
    { id: 'espesa', name: 'Pintura espesa', max: 2, desc: 'La pintura dura 4 s más en el suelo.', apply: () => { P.paintLife = (P.paintLife || 0) + 4; } },
    { id: 'corrosiva', name: 'Pintura corrosiva', max: 2, desc: 'Los enemigos que pisan tu pintura reciben 15 de daño por segundo.', apply: () => { P.paintDps = (P.paintDps || 0) + 15; } },
    { id: 'buceador', name: 'Buceador', max: 2, desc: '+30 % de velocidad buceando.', apply: () => { P.diveSpeed = (P.diveSpeed || 1.9) + 0.3; } },
    { id: 'salpicadura', name: 'Salpicadura', max: 3, desc: '+25 % de daño del lanzapintura.', apply: () => { P.wDmg += 0.25; } },
  ],
});
for (const c of CHARS) {
  const list = PERKS[c.id] || (PERKS[c.id] = []);
  list.forEach(pk => { if (!pk.tier) pk.tier = 2; });
  // las mejoras que solo suben el daño son genéricas (ya está «Potencia» para todos): fuera de la lista del personaje
  for (let i = list.length - 1; i >= 0; i--) if (/^\(\) => \{ P\.wDmg \+= [\d.]+; \}$/.test(String(list[i].apply).trim())) list.splice(i, 1);
  if (c.id === 'recluta') list.push({ id: 'm_carg', tier: 1, name: 'Cargador un poco mayor', max: 4, desc: '+4 balas por cargador.', ok: () => !P.minigun, apply: () => { P.magBonus += 4; if (!P.reloading) P.ammo += 4; } });
  if (LEGENDARY[c.id]) list.push(Object.assign({ tier: 3, max: 1 }, LEGENDARY[c.id]));
}


// =============================================================== enemigos
const ETYPES = {
  zombi:     { name: 'Zombi',     r: 15, hp: 20,  speed: 78,  dmg: 10, xp: 1, color: '#dc2626', dark: '#7f1d1d' },
  corredor:  { name: 'Corredor',  r: 11, hp: 10,  speed: 145, dmg: 7,  xp: 1, color: '#eab308', dark: '#713f12' },
  tanque:    { name: 'Tanque',    r: 27, hp: 95,  speed: 52,  dmg: 20, xp: 4, color: '#b45309', dark: '#451a03' },
  escupidor: { name: 'Escupidor', r: 13, hp: 16,  speed: 85,  dmg: 8,  xp: 2, color: '#2dd4bf', dark: '#134e4a',
               ranged: { far: 380, near: 270, cd: 2.4, speed: 230, dmg: 9 } },
  murcielago:{ name: 'Murciélago', r: 10, hp: 8,  speed: 170, dmg: 6,  xp: 1, color: '#7c3aed', dark: '#2e1065' },
  babosa:    { name: 'Babosa',    r: 17, hp: 28,  speed: 55,  dmg: 9,  xp: 2, color: '#84cc16', dark: '#365314' },
  babosita:  { name: 'Babosita',  r: 9,  hp: 8,   speed: 95,  dmg: 5,  xp: 1, color: '#a3e635', dark: '#3f6212' },
  kamikaze:  { name: 'Kamikaze',  r: 13, hp: 12,  speed: 125, dmg: 0,  xp: 2, color: '#f97316', dark: '#111827', body: '#374151', boomDmg: 18 },
  golem:     { name: 'Gólem',     r: 32, hp: 240, speed: 40,  dmg: 26, xp: 9, color: '#78716c', dark: '#292524' },
  fantasma:  { name: 'Espectro',  r: 14, hp: 22,  speed: 95,  dmg: 10, xp: 2, color: '#e0e7ff', dark: '#6366f1' },
  chaman:    { name: 'Chamán',    r: 15, hp: 35,  speed: 60,  dmg: 8,  xp: 4, color: '#15803d', dark: '#052e16', ranged: { far: 420, near: 300, cd: 3, heal: true } },
  arquero:   { name: 'Arquero',   r: 13, hp: 18,  speed: 80,  dmg: 6,  xp: 2, color: '#a16207', dark: '#422006', ranged: { far: 460, near: 330, cd: 1.9, speed: 400, dmg: 8, arrow: true } },
  arana:     { name: 'Araña',     r: 12, hp: 14,  speed: 115, dmg: 8,  xp: 1, color: '#44403c', dark: '#0c0a09' },
  blindado:  { name: 'Blindado',  r: 17, hp: 45,  speed: 70,  dmg: 12, xp: 3, color: '#64748b', dark: '#1e293b' },   // levanta un escudo a ratos: mientras lo tiene no recibe daño
  saltador:  { name: 'Saltador',  r: 14, hp: 26,  speed: 60,  dmg: 14, xp: 3, color: '#16a34a', dark: '#14532d' },   // salta sobre ti: sal del círculo
  nigromante:{ name: 'Nigromante', r: 15, hp: 40, speed: 45,  dmg: 8,  xp: 5, color: '#6d28d9', dark: '#1e1b4b' },   // invoca esqueletos mientras viva
  mortero:   { name: 'Mortero',   r: 16, hp: 34,  speed: 40,  dmg: 8,  xp: 4, color: '#92400e', dark: '#292524' },   // lanza bombas donde estás
  tambor:    { name: 'Tambor',    r: 16, hp: 50,  speed: 62,  dmg: 9,  xp: 4, color: '#db2777', dark: '#500724' },   // acelera a los enemigos de alrededor
  // los que solo salen en algunos mapas (fauna.js)
  falange:   { name: 'Falange',    r: 18, hp: 50,  speed: 64,  dmg: 14, xp: 4, color: '#d8a24c', dark: '#6b3420' },   // escudo enorme: hay que rodearlo
  matasanos: { name: 'Matasanos',  r: 14, hp: 38,  speed: 76,  dmg: 7,  xp: 5, color: '#5fcf8a', dark: '#1a1628' },   // cura con un hilo al más herido
  escarbador:{ name: 'Escarbador', r: 16, hp: 40,  speed: 66,  dmg: 13, xp: 3, color: '#d9a55e', dark: '#6d3f28' },   // va bajo tierra y sale debajo de ti
  ratero:    { name: 'Ratero',     r: 13, hp: 34,  speed: 158, dmg: 0,  xp: 3, color: '#8b9ac6', dark: '#2a2f4d' },   // roba monedas y huye
  globo:     { name: 'Pez globo',  r: 15, hp: 26,  speed: 72,  dmg: 9,  xp: 3, color: '#ffb84a', dark: '#b4502a' },   // se hincha y suelta púas
  carnero:   { name: 'Carnero',    r: 18, hp: 55,  speed: 74,  dmg: 15, xp: 4, color: '#e9dcc6', dark: '#8d6f62' },   // embiste en línea recta
  gemelo:    { name: 'Gemelo',     r: 14, hp: 34,  speed: 84,  dmg: 11, xp: 3, color: '#7fe3f2', dark: '#235a86' },   // van de dos en dos con un rayo entre ellos
  arponero:  { name: 'Arponero',   r: 16, hp: 42,  speed: 66,  dmg: 10, xp: 4, color: '#3f8f8a', dark: '#173a4a' },   // te engancha y tira de ti
  zapador:   { name: 'Zapador',    r: 13, hp: 30,  speed: 108, dmg: 10, xp: 4, color: '#f0b23c', dark: '#6e4320' },   // siembra minas
  devorador: { name: 'Devorador',  r: 20, hp: 85,  speed: 58,  dmg: 13, xp: 6, color: '#b25a8e', dark: '#45184a' },   // se come a los pequeños y crece
  jefe:      { name: 'Jefe',      r: 54, hp: 950, speed: 0,   dmg: 25, xp: 0, color: '#7c3aed', dark: '#2e1065' },
};
// jefes: cada uno pelea de una forma distinta
const BOSS_KINDS = [
  { kind: 'guardian', name: 'El Guardián', r: 54, hp: 1, sub: 'Rompe sus placas para dejarlo indefenso' },
  { kind: 'bestia', name: 'La Bestia', r: 50, hp: 1.1, sub: 'Embiste sin parar: que se clave en el borde y pégale' },
  { kind: 'ojo', name: 'El Ojo del Asedio', r: 48, hp: 0.95, sub: 'Sus ojos tejen una red de rayos: revienta uno y abre paso' },
  { kind: 'reina', name: 'La Reina del Enjambre', r: 46, hp: 0.9, sub: 'Rompe los huevos antes de que nazcan sus crías' },
  { kind: 'coloso', name: 'El Coloso', r: 62, hp: 1.3, sub: 'Abre la tierra a su alrededor: ponte entre las grietas' },
  { kind: 'torre', name: 'La Torre Viviente', r: 58, hp: 1.15, sub: 'Cierra una muralla de luz: cruza por los huecos' },
];

// =============================================================== mejoras generales
const RARITIES = [
  { name: 'Común', mult: 1,   color: 'var(--comun)', w: 70 },
  { name: 'Rara',  mult: 1.5, color: 'var(--rara)',  w: 25 },
  { name: 'Épica', mult: 2,   color: 'var(--epica)', w: 5 },
];
const kind = () => P.c.kind;
const hasMag = () => P.c.kind === 'gun' && P.c.mag > 0;
// personajes que disparan rayos o tienen su propio disparo: no tiene sentido darles más proyectiles
// Quién aprovecha «Multidisparo» y «Perforación». A los que disparan con su propio código se las pone bulletOut (MULTI_AUTO: cuánto pega cada proyectil de más);
// a los que atacan sin proyectiles (rayos, golpes, zonas) no se les ofrecen.
const MULTI_AUTO = { aang: .75, frieren: .75, genji: .6, doom: .75, mrbeast: .75, bakugo: .75, piccolo: .75, skbbeyond: .75, medusa: .6, sentry: .75, mqbum: .75 };
const SIN_MULTI = new Set(['zeus', 'nvlokit', 'luigi', 'dipper', 'mabel', 'orfeo', 'atlas_5', 'buzz', 'vmechaghi', 'mqsni', 'bruja', 'wukong']);
const SIN_PERFORA = new Set(['zeus', 'nvlokit', 'luigi', 'orfeo', 'atlas_5', 'buzz', 'vmechaghi', 'mqbum', 'bruja', 'wukong', 'duende', 'vodyssey', 'vision', 'profesorx', 'bakugo']);
const SIN_BALA = new Set(['zeus', 'nvlokit', 'luigi', 'duende', 'dipper', 'vodyssey', 'orfeo', 'atlas_5', 'buzz', 'vmechaghi', 'ultron', 'makima', 'mqsni', 'wukong', 'bruja', 'vision', 'daredevil', 'aku', 'walle', 'profesorx', 'mabel']), conBala = c => !SIN_BALA.has(c.id) && !SIN_BALA.has(c.skin);   // sin proyectiles de los de bulletOut: ni «Rebote» ni «Munición gruesa»
const multiOk = c => c.kind === 'gun' && !NO_MULTI.has(c.id) && !SIN_MULTI.has(c.id) && !SIN_MULTI.has(c.skin), perforaOk = c => c.kind === 'gun' && !NO_MULTI.has(c.id) && !SIN_PERFORA.has(c.id) && !SIN_PERFORA.has(c.skin);
function multiAuto(b, x, y, a, speed, dmg, opts) {
  const k = MULTI_AUTO[P.c.skin] || MULTI_AUTO[P.c.id]; if (!k) return;
  if (P.pierce && b.hitsLeft < 90 && perforaOk(P.c)) b.hitsLeft += P.pierce; if (!P.extraProj) return;
  P._multi = true; try { for (let i = 0; i < P.extraProj; i++) { const e = bulletOut(x, y, a + (i % 2 ? -1 : 1) * (.13 + .11 * (i >> 1)), speed, dmg * k, opts); if (b.hitsLeft < 90) e.hitsLeft = b.hitsLeft; } } finally { P._multi = false; }
}
const NO_MULTI = new Set(['miku', 'cazaespectros', 'visor', 'pilota', 'demonio', 'glacial', 'voltio', 'gloton', 'gema', 'tusk']);
const shooter = () => (P.c.kind === 'gun' || P.c.kind === 'orb' || P.c.kind === 'boomer') && !NO_MULTI.has(P.c.id) && conBala(P.c);
const UPGRADES = [
  { name: 'Subidón', base: 1, int: true, ok: () => !P.ultRush, desc: () => 'Después de usar la ulti tienes 6 s de +50 % de daño y más velocidad', show: () => ['No', 'Sí'], apply: () => { P.ultRush = true; } },
  { name: 'Segundo aire', base: 1, int: true, ok: () => (P.abRevive || 0) < 2, desc: () => 'Al usar tu habilidad te curas un 6 % y quedas protegido medio segundo', show: () => [(P.abRevive || 0) * 6 + ' %', ((P.abRevive || 0) + 1) * 6 + ' %'], apply: () => { P.abRevive = (P.abRevive || 0) + 1; } },
  { name: 'Última resistencia', base: 1, int: true, ok: () => !P.lastStand, desc: () => 'Con menos del 30 % de vida vas y atacas un 35 % más rápido', show: () => ['No', 'Sí'], apply: () => { P.lastStand = true; } },
  { name: 'Espíritu de equipo', base: 1, int: true, ok: () => (P.teamRegen || 0) < 2, desc: () => 'Tú y los compañeros que estén a tu lado recuperáis 2 de vida por segundo', show: () => [(P.teamRegen || 0) * 2 + '/s', ((P.teamRegen || 0) + 1) * 2 + '/s'], apply: () => { P.teamRegen = (P.teamRegen || 0) + 1; } },
  { name: 'Ojo certero', base: 0.04, desc: v => `+${pct(v)} de probabilidad de crítico`,
    show: v => [pct(P.critChance), pct(Math.min(1, P.critChance + v))], ok: () => P.critChance < 1, apply: v => P.critChance = Math.min(1, P.critChance + v) },
  { name: 'Golpe brutal', base: 0.10, desc: v => `+${pct(v)} de daño crítico`, show: v => [pct(P.critDmg), pct(P.critDmg + v)], apply: v => P.critDmg += v },
  { name: 'Potencia', base: 0.10, desc: v => `+${pct(v)} de daño`, show: v => [pct(P.dmgMult), pct(P.dmgMult + v)], apply: v => P.dmgMult += v },
  { name: 'Gatillo rápido', base: 0.10, ok: () => kind() !== 'strum',
    desc: v => `+${pct(v)} de velocidad de ataque`, show: v => [pct(P.rateMult), pct(P.rateMult + v)], apply: v => P.rateMult += v },
  { name: 'Manos rápidas', base: 0.15, ok: hasMag, desc: v => `+${pct(v)} de velocidad de recarga`,
    show: v => [reloadTime().toFixed(2) + ' s', (P.c.reload / (P.reloadMult + v)).toFixed(2) + ' s'], apply: v => P.reloadMult += v },
  { name: 'Cargador ampliado', base: 0.20, ok: hasMag, desc: v => `+${pct(v)} de balas por cargador`,
    show: v => [magSize() + ' balas', (Math.max(1, Math.round(P.c.mag * (P.magMult + v))) + P.magBonus) + ' balas'],
    apply: v => { const before = magSize(); P.magMult += v; if (!P.reloading) P.ammo += magSize() - before; } },
  { name: 'Botas ligeras', base: 0.08, desc: v => `+${pct(v)} de velocidad de movimiento`,
    show: v => [Math.round(P.speed), Math.round(P.speed * (1 + v))], apply: v => P.speed *= (1 + v) },
  { name: 'Corazón fuerte', base: 20, int: true, desc: v => `+${v} de vida máxima (y te cura ${v})`,
    show: v => [P.maxHp, P.maxHp + v], apply: v => { P.maxHp += v; heal(v); } },
  { name: 'Regeneración', base: 0.5, desc: v => `Recuperas +${+v.toFixed(2)} de vida por segundo`,
    show: v => [P.regen.toFixed(2) + '/s', (P.regen + v).toFixed(2) + '/s'], apply: v => P.regen += v },
  { name: 'Imán', base: 0.25, desc: v => `+${pct(v)} de radio para recoger experiencia`,
    show: v => [Math.round(P.magnet), Math.round(P.magnet * (1 + v))], apply: v => P.magnet *= (1 + v) },
  { name: 'Tormenta', base: 0.06, desc: v => `+${pct(v)} de probabilidad de que caiga un rayo al impactar, dañando a los enemigos cercanos`,
    show: v => [pct(P.lightning), pct(Math.min(1, P.lightning + v))], ok: () => P.lightning < 1, apply: v => P.lightning = Math.min(1, P.lightning + v) },
  { name: 'Pólvora', base: 0.05, desc: v => `+${pct(v)} de probabilidad de explosión en área al impactar`,
    show: v => [pct(P.explode), pct(Math.min(1, P.explode + v))], ok: () => P.explode < 1, apply: v => P.explode = Math.min(1, P.explode + v) },
  { name: 'Escarcha', base: 0.08, desc: v => `+${pct(v)} de probabilidad de congelar (ralentiza al enemigo 2 s)`,
    show: v => [pct(P.freeze), pct(Math.min(1, P.freeze + v))], ok: () => P.freeze < 1, apply: v => P.freeze = Math.min(1, P.freeze + v) },
  { name: 'Vampirismo', base: 0.03, desc: v => `+${pct(v)} de probabilidad de curarte 2 de vida al impactar`,
    show: v => [pct(P.lifesteal), pct(Math.min(1, P.lifesteal + v))], ok: () => P.lifesteal < 1, apply: v => P.lifesteal = Math.min(1, P.lifesteal + v) },
  { name: 'Perforación', base: 1, int: true, ok: () => perforaOk(P.c),
    desc: v => `Los proyectiles atraviesan +${v} enemigo${v > 1 ? 's' : ''} más`, show: v => [P.pierce, P.pierce + v], apply: v => P.pierce += v },
  { name: 'Multidisparo', base: 1, int: true, ok: () => multiOk(P.c) && P.extraProj < 4,
    desc: v => `+${v} proyectil${v > 1 ? 'es' : ''} por disparo`, show: v => [P.extraProj, P.extraProj + v], apply: v => P.extraProj += v },
  { name: 'Armadura', base: 1, int: true, ok: () => P.armor < 8,
    desc: v => `Recibes ${v} punto${v > 1 ? 's' : ''} menos de daño por golpe`, show: v => [P.armor, P.armor + v], apply: v => P.armor += v },
  { name: 'Sabiduría', base: 0.10, desc: v => `+${pct(v)} de experiencia ganada`, show: v => [pct(P.xpMult), pct(P.xpMult + v)], apply: v => P.xpMult += v },
  { name: 'Concentración', base: 0.10, ok: () => P.cdMult > 0.4, desc: v => `La habilidad especial se recarga un ${pct(v)} más rápido`,
    show: v => [abilityCd().toFixed(1) + ' s', (abilityCd() * (1 - v)).toFixed(1) + ' s'], apply: v => { P.cdMult *= (1 - v); } },
  { name: 'Brazos largos', base: 0.10, ok: () => kind() === 'melee' && P.reachMult < 2, desc: v => `+${pct(v)} de alcance de los golpes`,
    show: v => [pct(P.reachMult), pct(P.reachMult + v)], apply: v => { P.reachMult += v; } },
  { name: 'Munición gruesa', base: 0.15, ok: () => shooter() && (P.projScale || 1) < 2, desc: v => `Proyectiles un ${pct(v)} más grandes (aciertan más fácil)`,
    show: v => [pct(P.projScale || 1), pct((P.projScale || 1) + v)], apply: v => { P.projScale = (P.projScale || 1) + v; } },
  { name: 'Rebote', base: 1, int: true, ok: () => kind() === 'gun' && !NO_MULTI.has(P.c.id) && conBala(P.c) && (P.ricochet || 0) < 3, desc: v => `Los proyectiles rebotan hacia otro enemigo +${v} vez`,
    show: v => [P.ricochet || 0, (P.ricochet || 0) + v], apply: v => { P.ricochet = (P.ricochet || 0) + v; } },
  { name: 'Espinas', base: 8, int: true, ok: () => (P.thorns || 0) < 40, desc: v => `Cuando te golpean, haces ${v} de daño a los enemigos que tienes pegados`,
    show: v => [P.thorns || 0, (P.thorns || 0) + v], apply: v => { P.thorns = (P.thorns || 0) + v; } },
  { name: 'Ejecutor', base: 0.04, ok: () => (P.execute || 0) < 0.2, desc: v => `Los enemigos normales con menos del ${pct((P.execute || 0) + v)} de vida mueren de un golpe`,
    show: v => [pct(P.execute || 0), pct((P.execute || 0) + v)], apply: v => { P.execute = Math.min(0.2, (P.execute || 0) + v); } },
  { name: 'Adrenalina', base: 0.20, ok: () => (P.adren || 0) < 0.8, desc: v => `Con menos del 40 % de vida: +${pct(v)} de daño y algo más de velocidad`,
    show: v => [pct(P.adren || 0), pct((P.adren || 0) + v)], apply: v => { P.adren = (P.adren || 0) + v; } },
  { name: 'Segunda oportunidad', base: 1, int: true, ok: () => !P.revive && !P.reviveUsed, desc: () => 'Una vez por partida, al morir te levantas con la mitad de la vida',
    show: () => ['No', 'Sí'], apply: () => { P.revive = true; } },
  { name: 'Furia acumulada', base: 0.15, ok: () => P.ultMult < 2.5, desc: v => `La ulti se carga un ${pct(v)} más rápido`,
    show: v => [pct(P.ultMult), pct(P.ultMult + v)], apply: v => { P.ultMult += v; } },
];

// =============================================================== objetos del suelo
const ITEMS = {
  botiquin: { name: 'Botiquín', color: '#ef4444', text: '+30 vida', w: 3, apply: () => heal(30) },
  iman:     { name: 'Imán', color: '#38bdf8', text: '¡Toda la experiencia hacia ti!', w: 2, apply: () => { for (const g of gems) g.pull = true; } },
  bomba:    { name: 'Bomba', color: '#f97316', text: '¡BOOM!', w: 2, apply: () => bomb() },
  furia:    { name: 'Furia', color: '#facc15', text: 'Doble daño 8 s', w: 2, apply: () => { P.fury = 8; } },
  escudo:   { name: 'Escudo', color: '#60a5fa', text: 'Invencible 6 s', w: 2, apply: () => { P.shield = 6; } },
  cofre:    { name: 'Cofre', color: '#d97706', text: '¡Mejora gratis!', w: 1, apply: () => { P.pendingUps++; P.freeUps++; } },
  comida:   { name: 'Comida', color: '#f59e0b', text: '+12 vida', w: 0, apply: () => heal(12) },
};
function pickWeighted(list) {
  let total = 0; for (const it of list) total += it.w;
  let r = Math.random() * total;
  for (const it of list) { if (it.w <= 0) continue; r -= it.w; if (r <= 0) return it; }
  return list.filter(i => i.w > 0).pop() || list[0];
}

