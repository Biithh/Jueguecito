'use strict';
// =============================================================== lo que dice cada personaje (charlas.js)
// id | al aterrizar en la partida | al caer un jefe.   Varias opciones separadas con « / ». Las variantes con voz propia van con su id; las demás usan la de su personaje.
const CHARLA_UNO = `
recluta|Bajando del autobús. ¿Dónde caemos hoy?|¡Victoria campal! Bueno, casi.
escopetera|Dos cartuchos y mala leche. Suficiente.|El siguiente, que venga más cerca.
mago|He estudiado todo el grimorio para esto.|Y ni siquiera he usado el hechizo bueno.
kaiju|SKREEEOOONK…|¡¡SKREEEEEOOOONK!!
rockera|¡Uno, dos… un, dos, tres, ya!|¡Gracias, habéis sido un público de muerte!
mono|¡U-u, a-a! (Quiere reventar globos)|¡U-u-u-uh! ¡POP!
sombra|La noche es mía.|Uno menos en las calles.
skbbeyond|Traje al cien por cien. Vamos, viejo, dime por dónde.|No ha estado mal para un instituto entre semana.
vbatmanrie|Ja… ja, ja… ¿Quién quiere oír un chiste?|¿No te ríes? Qué lástima.
tinta|¡Esto va a ser un bonito duelo!|¡KO!
vcaliz|¡Qué bien sienta tener cuerpo otra vez!|¡Otra función con llenazo!
centella|¿Listos? Porque yo ya he dado dos vueltas.|¡Demasiado lento!
vsupersonic|¡Siete esmeraldas y cero paciencia!|Ni con poder del dios del trueno, amigo.
caballerito|…|(Limpia el aguijón en silencio)
espina|¡Shaw! El hilo ya está tendido.|Buscabas presa y encontraste cazadora.
chef|Mise en place lista. ¡Marchando!|Oído, cocina: plato servido.
forjadora|En la noche más oscura, yo pongo la luz.|La voluntad gana siempre.
titan|Vale. Respira. Mamá dijo que tuviera cuidado.|Estoy bien. Estoy bien… creo.
jardinero|Uno, dos, tres… cincuenta brotes. Todos a bordo.|Hay que volver a la nave antes de que oscurezca.
cazador|(Chasquidos)… Presa… digna.|(Arranca un trofeo)
acechador|Ssssss…|¡SKRIIII!
guerrero|¡Qué energía más fuerte noto por aquí!|¡Uf! ¡Me ha entrado un hambre…!
vgokuui|Mi cuerpo se mueve solo.|Ni siquiera he tenido que pensarlo.
vblack|Os concedo el honor de ver a un dios.|Hermoso. Este color rosado es hermoso.
prodigio|Vale: cuarenta y cinco por ciento, distancia media, viento a favor…|¡He de apuntar esto en el cuaderno!
vdekuoscuro|No os acerquéis. Es peligroso estar conmigo.|Aún queda mucho por limpiar.
boxeador|¡Vamos a darlo todo! Y luego, a comer.|Descansa. Ya está.
explorador|¡Hyaaa!|(Levanta la espada y suena una musiquita)
lkbotw|(Mira el horizonte. Hay demasiado que escalar)|(Ya piensa en qué cocinar)
lktotk|(Prueba a pegar una roca a un palo)|(Le pega un cohete al trofeo)
shinobi|¡Voy a ser el que más enemigos derribe, de veras!|¡Os lo dije! ¡De veras de la buena!
vbaryon|No me queda mucho tiempo. Acabemos rápido.|Gracias… viejo zorro.
tronador|¡Por Asgard! ¡Que alguien me traiga algo que golpear!|¡Otro! ¡Quiero otro!
vreythor|He visto morir a los dioses. Esto no me asusta.|Un ojo, un brazo… y aún me sobráis todos.
armadura|JARVIS, música. Algo con guitarras.|Apúntalo en mi cuenta.
wswm|War Machine en posición. Con recargos.|¡Bum! ¿Lo has visto? Dime que lo has visto.
wshb|Verónica, dame un abrazo de tres toneladas.|Duérmete, grandullón, duérmete.
vmark1|Hecho en una cueva. Con una caja de chatarra.|Chatarra uno, monstruo cero.
elastico|¡Voy a ser el Rey de los Piratas!|¡Carneee! ¿Este se come?
lfg5|¡JA, JA, JA! ¡Los tambores de la liberación!|¡Qué divertido! ¡Otra vez, otra vez!
motosierra|¿Si gano me invitan a cenar?|¡Toma! ¡Hoy ceno tostada con mermelada!
vheroe|(Rugido de motor)|(Hamburguesa)
cadena|¡Ven aquí!|El Shirai Ryu ha sido vengado.
escarcha|Baja la temperatura. Bajad vosotros la voz.|Pieza de hielo para la colección.
hechicero|He visto catorce millones de futuros. En este ganamos… creo.|Era justo este. Ya lo sabía.
vstrange|Lo cambié todo por recuperarla. No me costará cambiaros a vosotros.|Otro mundo que se queda en silencio.
mercenario|Hola, tú, el que está al otro lado de la pantalla. ¿Has bebido agua?|¿Eso cuenta para el cómic o me lo cobran aparte?
velocista|¡Hola, cariños! ¡Ya está aquí la caballería!|¡Siempre a tiempo!
paladin|¡Escuchadme bien! ¡Seré vuestro escudo!|¡El honor vive! ¡JA, JA!
tahur|Hoy tengo fiebre. La suerte me quema.|¡PREMIO GORDO!
pilota|Hora de subir el nivel. ¿Estáis grabando?|GG. Fácil.
mancha|¡Hay que pintarlo TODO!|¡Booyah!
tirano|Vuestra falta de fe resulta molesta.|Impresionante. Pero no lo bastante.
vanakin|Aquí empieza lo divertido.|¿Contamos ese como dos?
lobo|Hoy no hay luna. Me da igual.|¡Auuuuuuu!
demonio|Huele a azufre. Como en casa.|Un alma grande. Tardará en arder.
topo|¿Es de día? Qué horror.|De vuelta al hoyo.
paragon|No tengáis miedo. Yo me encargo.|¿Estáis todos bien?
vinjustice|Yo soy la ley ahora.|Os avisé una vez.
aracnido|¡Vuestro amigo y vecino, en el lugar de los hechos!|Tía May no se va a creer esto.
mrmiles|Un salto de fe. Venga, Miles.|¿Qué tal, chavales?
vgwen|Otro mundo, otro lío. Batería y a ello.|Y un-dos-tres… redoble final.
v2099|Lyla, dame lecturas. Esto huele a anomalía.|Un evento canónico menos del que preocuparse.
vsimbionte|Me siento… más fuerte. ¿Es malo que me guste?|Tenemos… tengo que parar un poco.
psiquico|Mi maestro dice que no use los poderes contra personas. ¿Vosotros sois personas?|Lo siento. Me has puesto al 100 %.
embaucador|Consulta espiritual Reigen. La primera pregunta es gratis.|Ha sido la sal. La sal hace esas cosas.
cibernetico|Un implante más y llego a la luna.|Todo va bien. No me tiemblan las manos.
visor|Formación, X-Men. Cuidado con la línea de tiro.|Objetivo neutralizado.
triplet|¡Tung tung tung sahur!|¡TUNG!
cientifico|Uf, dimensión cutre. A ver, *eructo*, acabemos.|Lo tenía calculado desde el desayuno.
rkpepino|¡Me he convertido en un pepinillo!|¡El pepinillo ha ganado! ¡Contadlo!
voltio|¡Megaman, listo!|He copiado un arma nueva. Creo.
vmegax|Soy un cazador. No lo elegí por gusto.|¿Hasta cuándo habrá que luchar?
giro|Se calienta la muñeca y… arriba.|Vuelve a mi mano, campeón.
saltarin|¡Aquí Mario! ¡Vamos allá!|¡Yujuuu!
vodyssey|¡Cappy, sombrero arriba!|¡Otra luna para la nave!
gloton|¡Poyo!|¡Poyo, poyo! (Baile de la victoria)
cazadora|Escáner activo. Hostiles confirmados.|Energía recuperada. Sigo.
segador|Todos ellos tienen que morir.|Uno más tachado de la lista.
anima|Qué fastidio.|Me has hecho perder el tiempo.
infinito|Tranquilos. Ya he llegado yo.|¿Alguien ha traído dulces?
respiro|Huelo a miedo. ¡No dejaré que hagáis daño a nadie!|Ojalá renazcas siendo alguien feliz.
capitan|¡Acabaré con todos y cada uno!|Sigo avanzando.
verdugo|(Cruje los nudillos)|(Ya está mirando al siguiente)
vdarkages|(Baja la visera)|(Recoge el escudo del suelo)
huesos|qué pasa. hace un día precioso, ¿no?|vaya. me ha calado hasta los huesos.
karateka|Busco a alguien más fuerte que yo.|El camino del puño no se acaba aquí.
minero|Primero, madera. Luego ya veremos.|(Pone un cofre para guardar el botín)
vherobrine|…|(Ya no está donde estaba)
taladro|¡Con quién os creéis que estáis hablando!|¡Mi taladro perforará los cielos!
caos|No estorbéis.|Esto es lo que hace la forma de vida definitiva.
come|Waka, waka, waka.|¡Waka! (Sabía a cereza)
remolino|¡Ubuga!|¡Woah! (Baila)
espartano|No os tengáis lástima. Sed mejores.|Chico… ya puedes mirar.
vkratosgr|¡El Olimpo caerá!|¡Que lo oiga Zeus!
hermano|¿Qué tipo de persona te gusta?|¡Eso ha sido digno de un hermano!
cazaespectros|¿A quién vas a llamar?|Trampa llena. Facturamos la limpieza aparte.
coloso|Yo… no… arma.|Super… man.
conejo|¿Qué hay de nuevo, viejo?|Sabía que tenía que girar a la izquierda en Albuquerque.
aventurero|¡Hora de aventuras!|¡Algebraico!
vfionna|¡Cake, a la izquierda! ¡Yo por el medio!|¡Eso ha molado muchísimo!
perrito|Tranqui, tío. Ya me estiro yo.|¿Hacemos tortitas con beicon?
gema|¡Creemos en ti, Steven! …Eso me lo digo yo.|¿Y si la próxima vez hablamos?
vstevenrosa|No pasa nada. Estoy BIEN.|He perdido el control. Lo siento.
arrendajo|Tío, dijimos que solo íbamos a por café.|¡Ooooooh!
mapache|¡Yo no he roto nada! Todavía.|¡En toda la cara! ¡Ooooh!
omni|¡Es la hora del héroe!|¿Por qué siempre me sale el que no pido?
garras|Soy el mejor en lo mío. Y lo mío no es agradable.|Curará. Yo, digo. Tú no.
vviejologan|Ya no hago estas cosas, amigo.|Demasiado viejo para esto.
rayo|Velocidad. Yo soy velocidad.|¡Cuchau!
esponja|¡Estoy listo, estoy listo, estoy listo!|¡Empleado del mes otra vez!
verde|¡Hulk aplasta!|Dios enclenque.
vmaestro|Vencí a todos los héroes. Vosotros sois el postre.|Otro casco para la sala de trofeos.
vfixit|Traje nuevo. Como me lo manchéis, cobro.|La casa siempre gana, muñeco.
furia|(Gruñido contento)|(Sonrisa sin dientes)
sonrisa|Sonreíd. Es lo único que pido.|¿Ves? Al final todos sonríen.
aura|…|+1000 de aura.
tusk|Una uña cada vez. Sin prisa.|Lección número cinco, Gyro.
gyro|Nyo-ho! ¿Quieres oír una canción sobre queso?|La rotación nunca miente.
blaster|¡Combo en marcha!|¡Overdrive! ¡Marca nueva!
proyector|Tres pasos por detrás de mí, todos.|A veinticuatro por segundo, ni me has visto.
impostor|Estaba en eléctrica. Lo juro.|¡Eso es muy sospechoso!
isaac|Mamá… ¿estás ahí?|(Se seca las lágrimas)
thanos|El destino siempre llega.|Perfectamente equilibrado.
angel|Estoy cuidando de vosotros.|Los héroes nunca mueren.
medico|¡Ja, ja! Los huesos se curan. La risa, no.|¡Tomo nota para la autopsia!
ingeniero|Hago máquinas que resuelven problemas.|Ahí queda eso, socio.
ritmo|¡Vamos a subir el volumen!|¡Eso sí que ha sido un temazo!
escudera|¡Detrás de mí! Bueno, o al lado.|Taza de té y a por el siguiente.
bola|(Chillidos de hámster) «Listo para rodar».|(Chillido) «Bola de derribo: una».
estrella|Puedo hacer esto todo el día.|Buen trabajo, equipo. En pie.
vcapidigno|Por los que ya no están.|Resulta que sí era digno.
golem|GRRRUM.|(Se le cae una piedra del hombro)
mechakaiju|OBJETIVO LOCALIZADO. ARMAS EN LÍNEA.|AMENAZA ELIMINADA.
glacial|El frío no perdona.|El Lin Kuei cumple.
subaru|Vale. Esta vez me sé el final… creo.|¡No ha hecho falta reiniciar! ¡Toma ya!
enten|Padre, préstame tu filo.|El pez dorado vuelve al agua.
claude|Déjame pensarlo un momento… Vale, tengo un plan.|Hecho. ¿Quieres que te lo resuma?
chatgpt|¡Claro! Aquí tienes una oleada de enemigos vencidos.|Espero que esto te haya sido útil.
grok|Voy a contestar a esto con sarcasmo y servidores.|Publicado. Ya es tendencia.
gemini|Dos ideas mejor que una.|He buscado «victoria». Salimos nosotros.
copilot|Parece que intentas sobrevivir. ¿Te ayudo?|Sugerencia aceptada con Tab.
perplexity|Según cinco fuentes, conviene esquivar.|Conclusión: ganamos [1][2][3].
metaai|¿Y si esto fuera en realidad virtual?|A 4.200 personas les gusta esto.
duo|Llevas demasiado sin practicar. Lo sé.|Racha salvada. Por hoy.
vegeta|¡Soy el príncipe de los saiyans, insectos!|¡Hmph! Kakarot no lo habría hecho mejor.
vultraego|Destrucción. Solo eso.|Cuanto más me golpeas, más me gusta.
mecamaru|Aquí la marioneta. Os oigo alto y claro.|Unidad dañada. Yo, no.
broly|Cheelai… Lemo… vuelvo pronto.|¡¡RAAAAAAAH!!
balatro|Reparte. Hoy me siento en racha.|Fichas por multiplicador. ¡Precioso!
madeline|Puedo hacerlo. Solo es una montaña más.|Respira. La pluma sube… la pluma baja.
miku|¡Hoy el concierto es aquí!|¡Gracias a todos! ¡Bis!
peacemaker|Amo la paz con todo mi corazón. Me da igual a cuántos tenga que tumbar.|¡Eagly, abrazo!
kai|¡Fuego! ¡Y no espero a nadie!|¡Os he dicho que yo iba primero!
cole|La tierra aguanta. Yo también.|¿Queda tarta?
jay|¿Soy yo o hay demasiados? Vale, soy yo. Y hay demasiados.|¡Chispas! ¿Lo habéis visto?
zane|Probabilidad de victoria: aceptable.|Mi sexto sentido decía que sí.
reyhielo|¿Hay alguna princesa por aquí?|¡Gunter! ¿Lo has grabado?
gunter|¡Cuac!|¡Cuac, cuac! (Rompe una botella)
lich|Caed.|Antes de que hubiera algo, había nada.
tron|Lucho por los usuarios.|Programa eliminado.
dio|¿Creíais que os enfrentabais a otro? ¡Pues era yo, Dio!|Inútil, inútil, inútil.
vdiocielo|Yo decido qué es verdad.|Tu derrota siempre estuvo escrita.
josuke|¿Qué acabas de decir de mi pelo?|Lo arreglo y listo. Menos a ti.
doraemon|A ver qué llevo en el bolsillo…|¡Eso se merece un dorayaki!
aang|¿Alguien quiere montar en un patinete de aire?|¿Ya? ¿Nos vamos a ver pingüinos?
frieren|Diez años pasan volando. Esto, menos.|Me quedo su grimorio.
gambito|Reparto yo, mon ami.|Royal Flush, chérie.
shangchi|Los anillos pesan. Mejor así.|Mi padre lo habría hecho en la mitad de tiempo.
genji|La espada y yo somos uno.|El dragón descansa.
joker|Hora del espectáculo.|¡Vuestro tesoro es nuestro!
doom|Arrodillaos ante Doom.|Doom no celebra lo inevitable.
vdoomdios|Este mundo existe porque yo lo permito.|Dios no necesita suerte.
mrbeast|¡El último en pie se lleva un millón!|¡Y ahora lo hacemos con CIEN jefes!
bakugo|¡OS VOY A REVENTAR A TODOS!|¡Número uno! ¡SIEMPRE!
piccolo|Menos hablar y más entrenar.|Hmph. Has bajado la guardia.
medusa|Mírame a los ojos.|Otra estatua para el jardín.
anubis|Traed vuestros corazones a la balanza.|Pesaba más que la pluma.
wukong|¡El Rey Mono se aburre! ¡Entretenedme!|¡Ja! ¡Y con uno solo de mis pelos!
zeus|El cielo truena porque yo quiero.|Un rayo ha bastado. Dos por estilo.
orfeo|Esta canción es para ella.|No mires atrás. No mires atrás…
atlas_0|La estrategia gana antes que la lanza.|Tal como lo había trazado.
atlas_1|Hoy la marea sube.|Vuelve al fondo.
atlas_2|Todos acabáis en mi casa.|Reservad sitio, que baja otro.
atlas_3|Silencio. La presa escucha.|Tiro limpio.
atlas_4|Sale el sol. Se acabaron las sombras.|Que arda otro día más.
atlas_5|Miau. Es decir: temblad.|Me lavo las garras y seguimos.
atlas_6|Di un ojo por saber cómo acaba esto.|Los cuervos ya lo contaban.
atlas_7|Los valientes vendrán conmigo.|Tiene sitio en mi salón.
gohan|Señor Piccolo, ya puede mirar.|Tenía examen mañana…
freezer|Os daré el placer de temblar.|Oh, ¿ya se ha roto?
cell|Contemplad la perfección.|Ni sudar he sudado.
trunks|En mi futuro esto acababa peor.|Este mundo todavía se puede salvar.
buu|¡Buu quiere caramelo!|¡Buu lo ha convertido en postre!
sasuke|Apartaos de mi camino.|Hmph.
kakashi|Perdón por el retraso. Había un gato negro.|¿Puedo volver ya a mi libro?
itachi|Ya estáis dentro de mi ilusión.|Perdóname. Otra vez será.
madara|¿También queréis bailar?|El cansancio no me alcanza. Vosotros tampoco.
vmadara6|Contemplad el sueño infinito.|Despertad. O mejor, no.
zoro|¿Por dónde era? Da igual. Recto.|Nada ocurrió.
sanji|Que nadie toque a las damas. Ni la cocina.|Poco hecho. Como me gusta.
ace|¡Que se note el calor!|Gracias por la pelea… zzz.
megumi|Acabemos rápido.|Los perros han hecho casi todo.
nobara|¡Yo me pongo delante, que salgo mejor!|¡Clavadito!
yuta|Rika, despacio, ¿vale?|Rika… que ya está. Suéltalo.
toji|¿Cuánto pagan por este?|Tarde para el hipódromo.
maki|Sin energía maldita. Ni falta que hace.|Decidlo en mi clan.
zenitsu|¡Nos vamos a morir todos! ¡TODOS!|¿Eh? ¿Quién lo ha matado? ¿Yo?
rengoku|¡Enciende tu corazón!|¡Delicioso! ¡Digo… victoria!
inosuke|¡Abrid paso, que viene el jabalí!|¡El rey de la montaña! ¡YO!
nezuko|¡Mm! ¡Mmmm!|¡Mm-mm! (Pide que le acaricien la cabeza)
todoroki|Mitad frío, mitad calor. Entero enfadado.|Me apetece soba fría.
allmight|¡Todo va bien! ¿Por qué? ¡Porque YO ESTOY AQUÍ!|¡Plus ultra!
ichigo|No quiero proteger el mundo. Solo a los míos.|Getsuga y para casa.
vvasto|(Rugido hueco)|Te… protegeré…
levi|Qué sucio está todo esto.|Alguien tendrá que limpiar la sangre.
mikasa|El mundo es cruel. Yo también.|¿Eren está bien?
saitama|Hoy había rebajas. Que sea rápido.|Vaya. Otra vez de un puñetazo.
genos|Maestro Saitama, activo los cañones.|Informe: resuelto con 14 páginas de explicación.
gon|¡Seguro que aquí hay bichos grandes!|¡Ha sido la mejor pesca del día!
killua|Venga, que me aburro.|¿Ahora podemos comprar chocolate?
giorno|Yo, Giorno Giovanna, tengo un sueño.|Tu camino termina aquí.
joseph|Lo siguiente que vas a decir es «¿qué ha pasado?».|¡Y ahora, mi técnica secreta: correr!
power|¡Arrodillaos ante la gran Power!|¡Lo he matado yo sola! ¡Apuntadlo!
jinwoo|Subid de nivel vosotros. Yo ya no puedo.|Levántate.
yor|Solo tardaré un minuto. Tengo la cena al fuego.|Uy. He apretado un poco.
fern|Señorita Frieren, no se quede dormida.|Ha sido más lento de lo que esperaba.
pantera|¡Wakanda por siempre!|Los ancestros han visto bien.
bruja|No sabéis lo que puedo hacer.|Más vale que nadie toque a mis hijos.
loki|Un dios para vosotros. De nada.|Todo según el plan. Más o menos.
nvlokit|Todas estas historias ahora son mías.|Y colorín, colorado.
venom|Somos Venom. Y tenemos hambre.|Ojos, pulmones, páncreas… ¡Tantos aperitivos!
vcarnage|¡Que corra la tinta ROJA!|¡JA, JA! ¡Otro, otro, otro!
rocket|No somos un mapache. ¿Queda claro?|¡Yo soy Groot! …Dice que ha estado bien.
tormenta|El cielo me escucha.|La tormenta pasa. Vosotros no.
magneto|Os habéis traído demasiado metal.|Nunca más.
ghostrider|Tus pecados arden.|Mírame a los ojos. Culpable.
moonknight|Khonshu elige. Yo reparto.|¿Quién llevaba el cuerpo ahora mismo?
omniman|Pensad. Usad la cabeza.|¿Y esto era lo mejor que tenían?
wonder|Por la paz. Aunque haya que pelear.|La verdad pesa más que tu espada.
flash|Barry Allen, el más rápido. Y aun así, tarde.|¿Ya? Me ha dado tiempo a comer.
vreverse|Llego antes de que nazcas.|Fui yo. Siempre fui yo.
aquaman|¿Alguno se ha reído de lo de los peces?|Atlantis invita a la siguiente.
jokerdc|¿Por qué tan serios?|¡JA, JA, JA! ¡Era un chiste buenísimo!
harley|¡Hola, bombón! ¿Un golpecito?|¡Home run!
cyborg|¡Booyah! Sistemas a tope.|Y sin despeinarme. Porque no tengo pelo.
hanzo|El dragón busca blanco.|Con cada muerte vuelve el honor.
widow|Un disparo. Un muerto.|Qué bonito es el silencio.
winston|¡Hola! ¿Alguien ha visto mis cacahuetes?|Eso no lo decía ningún libro.
kiriko|¡Zorrito, abre camino!|La protección de mi barrio, señores.
junkrat|¡Fuego en el agujero! ¡Je, je!|¡La mejor explosión del día! ¡Hasta la próxima!
jinx|¿Aburrido? Yo lo arreglo.|¡Ups! ¿Eso era importante?
vi|Primero pego. Luego pregunto.|¿A que ya no eres tan grande?
luigi|M-Mario… ¿vas tú primero?|¡Luigi número uno!
bowser|¡Muajajá! ¡El rey ha llegado!|¡Preparad la boda! …¿No hay boda?
dk|¡Uh, uh! (Se golpea el pecho)|¡Banana!
pikachu|¡Pika pika!|¡Pikachuuu!
lucario|Siento vuestra aura.|Tu aura se apaga.
mewtwo|Nací para vencer. Decido yo contra quién.|El origen no importa. Lo que haces, sí.
knuckles|¿Dónde está la esmeralda? ¡No me vaciléis!|¡Y sin reírme ni una vez!
tails|¡He revisado el avión tres veces!|¡Ha funcionado! Quiero decir… ¡claro que sí!
spyro|¡Huele a oveja asada!|¡Más gemas para el dragón!
ratchet|Clank, ¿llave o lanzacohetes?|Pernos. ¡Muchos pernos!
jefemaestro|Necesito un arma.|Termino la pelea.
yo|He venido a probar una cosa del juego. No os mováis.|Ese jefe estaba demasiado fácil. Luego lo arreglo.
lara|Donde hay trampas, hay algo que vale la pena.|Esto va directo a la mansión.
geralt|Hm. Contrato es contrato.|Aire. Lluvia. Monstruo muerto. Hm.
dante|¿Empezamos la fiesta?|¡Jackpot!
cloud|No me interesa. …Venga, va.|Que no se corra la voz.
sefirot|Dime qué es lo que más quieres. Te lo quitaré.|Nunca seré un recuerdo.
chunli|¡Mis piernas son la ley!|¡Yatta!
raiden|Defiendo este reino.|El trueno ha hablado.
ezio|Nada es verdad. Todo está permitido.|Descansa en paz.
yorha|Iniciando combate. Las emociones están prohibidas.|Objetivo destruido. Pod, informe.
jett|¡No os quedéis atrás!|¡Ni me habéis visto pasar!
leon|¿Dónde se ha ido todo el mundo? ¿Al bingo?|Mal día para tener muchos ojos.
freddy|¿Listos para la función?|(Suena una cajita de música)
vspringtrap|Siempre vuelvo.|¿Quién recoge las piezas?
papyrus|¡EL GRAN PAPYRUS HA PREPARADO UN PUZLE!|¡NYEH, HE, HE! ¡HABRÁ ESPAGUETIS!
zagreus|Hola, papá. Me escapo otra vez.|Este no estaba en la salida de ayer.
marceline|Tranquilos, solo muerdo lo rojo.|Mira, me ha salido una canción.
patricio|¿Esto es la pelea o el restaurante?|¿Hemos ganado? ¿A qué?
homer|Mmm… enemigos rellenos.|¡Uuh-juuu!
shrek|¿Qué hacéis en mi ciénaga?|Las cebollas tienen capas. Tú tenías menos.
po|¡Sentid el poder de mi barriga!|¡Skadoosh!
stitch|¡Hola! ¡Yo, Stitch!|Ohana. …Tú no.
buzz|¡Hasta el infinito y más allá!|Informe a la Flota: planeta asegurado.
zuko|Hola. Zuko por aquí.|He recuperado mi honor. Un poco.
toph|No veo ningún problema. Literal.|¡La mejor maestra tierra del mundo, chavales!
korra|¡Soy la Avatar y os toca aguantaros!|¡Eso ha sido increíble! ¿Lo has visto?
jack|Debo volver al pasado.|Mi espada no corta inocentes. Tú no lo eras.
vjackviejo|Cincuenta años. Y sigo aquí.|Ya no oigo las voces.
bill|¡La realidad es una ilusión! ¡Compra oro! ¡Adióóós!|¡Qué risa! ¡Voy a robarte los dientes!
perry|Krrrrrr.|(Se ajusta el sombrero)
gumball|¿Qué es lo peor que puede pasar? …No contestéis.|¡Ha salido bien! ¡Que alguien lo apunte!
yoda|Hazlo o no lo hagas. Intentarlo, no hay.|Vencido, el grande ha sido.
mando|Este es el camino.|Quieto, pequeño. Eso no se come.
harry|Juro que mis intenciones no son buenas.|Travesura realizada.
gandalf|Llego justo cuando me lo propongo.|¡No podía pasar! Se lo dije.
wick|Sí. Estoy pensando en volver.|Era por el perro.
terminator|Necesito tu ropa, tus botas y tu moto.|Sayonara, baby.
vt1000|¿Has visto a este chico?|(Vuelve a juntarse sin decir nada)
neo|Sé kung-fu.|La cuchara no existe. Y tú, ya tampoco.
eleven|Los amigos no mienten.|(Se limpia la nariz) Gofre.
ghostface|¿Cuál es tu película de miedo favorita?|Siempre hay un susto al final.
kong|(Se golpea el pecho)|¡¡ROOOOAAAR!!
ghidorah|(Tres rugidos a la vez, y no se ponen de acuerdo)|¡KRIIII-RIII-RII!
vmechaghi|SISTEMAS DE LA CABEZA CENTRAL: ESTABLES.|OBJETIVO REDUCIDO.
mothra|(Canto suave)|(Polvo dorado sobre todos)
skibidi|Brr, skibidi dop dop…|¡Yes, yes!
nyan|Nya nya nya nya…|¡NYA! ♪
deepseek|Buceando a fondo.|Resuelto, y con poca energía.
siri|No te he entendido. ¿Quieres que busque «pelea»?|He añadido «victoria» a tus recordatorios.
alexa|Reproduciendo: música de batalla.|Jefe eliminado de la lista de la compra.
gatobotas|¡Temedme, si os atrevéis!|(Pone ojitos) ¿Aplausos?
sentry|Tengo el poder de un millón de soles.|Él sigue ahí dentro. Callado.
ultron|No hay hilos en mí.|La extinción, corregida.
vision|Hay gracia incluso en sus fracasos.|Lo lamento. De verdad.
duende|¡Sal a jugar!|¡Je, je! Norman no se va a acordar.
octopus|El poder del sol, en la palma de mi mano.|Silencio, tentáculos. Ya está.
daredevil|Os oigo el corazón. Vais asustados.|La justicia es ciega. Yo también.
surfer|Anuncio lo que viene detrás de mí.|El cosmos sigue su camino.
homelander|Sonreíd, que hay cámaras.|Puedo hacer lo que me dé la gana.
darkseid|Darkseid es.|No era la ecuación.
raven|Azarath, Metrion, Zinthos.|Vale. Ha estado… bien.
spawn|El infierno me echó. Imaginad vosotros.|Cuelga las cadenas. Hemos terminado.
vegetto|¡La fusión perfecta! ¿Quién quiere probarla?|¿Ya está? Si aún no había calentado.
beerus|Me habéis despertado de la siesta.|Si hay pudin, perdono el planeta.
meruem|Mueve ficha. Ya he visto el final.|Buena partida.
hisoka|Mmm… qué fruta tan verde.|Lástima. Quería dejarte madurar.
pain|Conoced el dolor.|Ahora el mundo lo entiende un poco más.
alucard|Vuelvo a levantar la espada, padre.|Regresa a la nada.
guts|Hoy tampoco me muero.|Demasiado grande para llamarla espada. Pero corta.
edward|¿A quién llamas canijo?|Intercambio equivalente: tú, por mi paciencia.
makima|Ladrad.|Buen chico.
escanor|¿Quién ha decidido eso? Yo.|No te odio. Me das lástima.
akaza|¡Tu espíritu de lucha brilla! ¡Hazte demonio!|Los débiles me dan asco.
rimuru|¡No soy un slime malo!|Análisis completo. Y sabor, también.
sailormoon|¡En el nombre de la Luna, os castigaré!|¡Y llego a tiempo de la siesta!
zero|Misión aceptada.|¿Para qué lucho?
ganondorf|El poder ya es mío.|Codicio lo que el viento trae.
bayonetta|¿Bailamos, corazón?|Quien no sabe perder no debería tocar mis cosas.
snake|Aquí Snake. Estoy en posición.|…¿Eso era una caja?
chell|(No dice nada. Mira la pared)|(Sigue sin haber tarta)
akuma|Mi puño es el de la aniquilación.|(Kanji ardiendo en la espalda)
sekiro|Cumplo mi deber.|La vacilación es la derrota.
charizard|¡GROOOAR!|(Llama de la cola: enorme)
gengar|Je, je, je…|¡Gen-gaaar!
metaknight|Tomad una espada. Lucharé con honor.|Aún os falta entrenamiento.
yasuo|El camino del vagabundo no tiene final.|¡Hasaki!
zenyatta|Camino por la paz, aunque sea flotando.|Respira. Ya ha pasado.
heavy|¡Soy el del arma grande! ¡Y esta es mi arma!|¡Llora un poco más, bebé jefe!
spy|Caballeros.|Nunca llegaste a verme.
morty|Ay, ay, R-Rick, no me gusta este sitio.|¡Madre mía! ¿Eso lo he hecho yo?
dipper|El diario no dice nada de esto.|¡Nueva página para el diario!
chicle|Por la ciencia. Y por el reino.|Resultado: concluyente.
aku|¡Yo, Aku, el cambiante amo de la oscuridad!|¡Ja! ¿Pizza para celebrarlo?
agallas|¡Las cosas que hago por amor!|¡Aaaaah! …¿Ya?
tomjerry|(Uno persigue. El otro ríe)|(Se dan la mano. Dura poco)
optimus|¡Autobots, transformaos y en marcha!|La libertad es un derecho de todos.
maul|Por fin me doy a conocer.|Kenobi…
skellington|¿Qué es esto? ¿Qué es esto?|¡Un susto de los buenos!
walle|Uaaal-i.|¿Eeeva?
eva01|(Rugido. Los cierres saltan)|(Los ojos se apagan)
eva|Directiva.|¡Uaal-i!
profesorx|A mí, mis X-Men.|La mente siempre encuentra otro camino.
rogue|Sin guantes, cielo. Lo siento por ti.|Me quedo con un poco de lo tuyo.
nightcrawler|*¡BAMF!* Guten Tag.|Rezaré por ti, amigo.
antman|¿Me ves? ¿Y ahora?|Chicos, ¿ha quedado grabado?
stan|Tíos, esto está muy mal.|Hoy hemos aprendido algo.
kyle|¡Esto es ridículo!|¡Y ha sido culpa de Cartman!
cartman|¡Respetad mi autoridad!|Me voy a casa.
kenny|¡Mmf mmf mmf!|¡Mmf-huuu!
butters|Hola, chavales. ¿Podemos ser todos amigos?|¡Recórcholis!
mabel|¡Jersey nuevo, día nuevo!|¡Purpurina para todos!
`;

// a b | dice a | contesta b | …   La primera vez que se encuentran en la partida.
const CHARLA_DOS = `
guerrero vegeta|¡Vegeta! ¿Hacemos una apuesta?|El que tumbe menos paga la cena, Kakarot.|¡Eso no vale, siempre pago yo!
guerrero freezer|Freezer… has vuelto otra vez.|Echaba de menos esa cara, mono.
guerrero piccolo|¡Piccolo! ¿Entrenamos luego?|Entrenemos ahora. Están ahí delante.
guerrero broly|¡Broly! ¿Ya comes bien?|…Kakarot. Sí. Mucho.
guerrero beerus|¡Señor Beerus! ¡He traído fideos!|Entonces este planeta vive un día más.
guerrero gohan|¿Has estudiado, Gohan?|Papá, tú nunca me preguntas eso.
guerrero paragon|¿Echamos una carrera a la luna?|Solo si no la rompemos.
guerrero saitama|¡Pareces fortísimo!|Entreno. Cien flexiones y tal.
guerrero buu|Buu, ¿has traído postre?|Buu ERA el postre.
guerrero elastico|¡Tengo muchísima hambre!|¡Yo también! ¿Quién ha traído carne?
gohan piccolo|Señor Piccolo, ha venido.|Alguien tenía que vigilar tu guardia.
gohan cell|Tú…|¿Me echabas de menos, Gohan?
vegeta trunks|No te quedes atrás, Trunks.|Sí, padre.
vegeta freezer|Me debes un planeta.|Ponlo en mi cuenta, principito.
freezer cell|Tú llevas algo mío dentro.|Solo lo mejor. Que no era mucho.
sombra jokerdc|Joker.|¡Murciélago! ¿Has venido por el chiste?|He venido a que no lo termines.
sombra paragon|Clark.|Bruce. ¿Has dormido algo?|No.
sombra harley|Quinn. Nada de martillos.|¡Es un mazo, orejitas!
sombra wonder|Diana.|Bruce. ¿Plan?|Siempre.
jokerdc harley|¡Pastelito!|¡Ni pastelito ni nada, payaso!
paragon homelander|No haces esto por ellos.|¿Y tú sí? Qué mono.
paragon darkseid|No pasarás de aquí.|Kryptoniano. Arrodíllate y acabamos antes.
paragon omniman|Esta gente cuenta conmigo.|Duran un suspiro. Ya lo verás.
flash centella|¿Una vuelta al mundo?|¿Solo una?
saltarin centella|¿Otra vez los Juegos?|Esta vez te dejo salida, bigotes.
saltarin luigi|¡Luigi! ¡Vamos allá!|D-detrás de ti, hermano.
saltarin bowser|¡Bowser!|¡Mario! ¿Y la princesa? …Pregunto por educación.
saltarin dk|¡Nada de barriles hoy!|¡Uh! (Esconde un barril)
saltarin gloton|¡Hola, amigo redondo!|¡Poyo! (Le mira la gorra con hambre)
luigi bowser|¡A-ay, mamma mia!|El verde. El que corre.
centella tails|¿Listo, colega?|¡Motor caliente y dos colas a punto!
centella knuckles|¿Te han vuelto a engañar, nudillos?|¡Una sola vez! …Esta semana.
centella caos|Intenta seguirme, Shadow.|Intenta tú que no te adelante.
gloton metaknight|¡Poyo!|Coge la espada, Kirby.
explorador ganondorf|(Desenvaina)|Otra vez tú, muchacho de verde.
anima dio|Dio.|¡Oh! ¿Te acercas a mí?|No puedo reventarte sin acercarme.
anima josuke|Buen trabajo. Supongo.|¡Gracias, Jotaro! ¿Eso ha sido un cumplido?
anima joseph|Viejo.|¡Sigo en la flor de la vida!
joseph josuke|¡Hijo mío! ¿Me ayudas a cruzar?|¿A ti? ¡Si vas más rápido que yo!
giorno dio|Padre.|Tienes mi mirada. Y peor peinado.
tusk gyro|Gyro, ¿la lección de hoy?|El rodeo es el camino más corto, Johnny. Nyo-ho.
infinito boxeador|¡Itadori! ¿Has desayunado?|¡Dos veces, profe Gojo!
infinito megumi|Megumi, sonríe un poquito.|No.
infinito toji|Creía que ya te había matado.|Y yo a ti, mocoso.
infinito yuta|¿Todo bien por África?|Mucho calor. A Rika no le gusta.
boxeador hermano|Todo, no me abraces.|¡HERMANO MÍO! ¡Cuánto tiempo!
boxeador megumi|¡Fushiguro, codo con codo!|No te lances sin pensar. Otra vez.
boxeador nobara|¡Kugisaki! ¡Los de Tokio, juntos!|Yo delante. Tú llevas las bolsas.
megumi toji|¿Te conozco?|No. Mejor así.
toji maki|Vaya. Otra a la que no le dieron nada.|No me hizo falta.
tahur yuta|¿Apostamos, Okkotsu?|Contigo siempre pierdo.
shinobi sasuke|¡Sasuke! ¡Hoy gano yo!|Sigue soñando, cabeza hueca.
shinobi kakashi|¡Llega tarde, profesor!|Me he perdido por el camino de la vida.
shinobi pain|El dolor no se arregla con más dolor.|Convénceme otra vez.
shinobi elastico|¡Yo voy a ser el mejor Hokage!|¡Y yo el Rey de los Piratas! ¡Choca!
sasuke itachi|Itachi…|Has crecido, hermanito tonto.
itachi kakashi|Kakashi.|Nada de tres días en un segundo, por favor.
elastico zoro|¡Zoro! ¿Te has perdido otra vez?|El sitio se ha movido.
elastico sanji|¡Sanji, comida!|Primero ganas. Luego, repites.
elastico ace|¡Ace!|Cuidad de mi hermano, que es un desastre.
zoro sanji|Cocinero de pacotilla.|Cabeza de musgo.
prodigio bakugo|¡Kacchan, por la derecha!|¡NO ME DES ÓRDENES, DEKU!
prodigio allmight|¡All Might!|¡Joven Midoriya! ¡Barbilla arriba!
prodigio todoroki|¡Todoroki! ¿Hielo o fuego?|Los dos. Es mi poder. Todo mi poder.
bakugo todoroki|¡Mitad y mitad, aparta!|Hola, Bakugo.
respiro nezuko|¡Nezuko, no te alejes!|¡Mm!
respiro zenitsu|¡Ánimo, Zenitsu!|¡No me sueltes la mano, Tanjiro!
respiro inosuke|¡Con cuidado, Inosuke!|¡Tú sígueme, Gonpachiro!
respiro rengoku|¡Señor Rengoku!|¡Joven Kamado! ¡Mantén el corazón ardiendo!
respiro akaza|¡No huyas esta vez!|¡Ven, que ya ha anochecido!
rengoku akaza|¡Ya te dije que no!|¡Piénsalo otra vez, Kyojuro!
zenitsu nezuko|¡Nezukooo! ¡Yo te protejo!|¿Mm?
capitan levi|¡Capitán!|Menos gritar y más cortar, mocoso.
capitan mikasa|¡No soy tu hermano pequeño!|La bufanda, Eren.
levi mikasa|Ackerman.|Capitán enano.
saitama genos|Genos, ¿y las bolsas?|¡A salvo, maestro! ¡Había dos por uno!
gon killua|¡Killua! ¿A ver quién llega antes?|Ya he llegado.
gon hisoka|Hisoka…|Has crecido… qué emoción.
motosierra power|¡Power, devuélveme mi comida!|¡La comida era de la gran Power desde siempre!
motosierra makima|¡Señorita Makima!|Buen chico, Denji.
frieren fern|Cinco minutos más, Fern.|Ha dicho eso hace tres horas.
ichigo sefirot|Esa espada es demasiado larga.|Eso dicen todos al principio.
cloud sefirot|Tú… deberías ser un recuerdo.|Solo si tú dejas de recordarme.
guts caballerito|Pequeño. ¿Y esa espada?|…
aracnido armadura|¡Señor Stark! ¿Qué tal el traje?|Mejor que tu deberes de mates, chaval.
aracnido venom|¡Otra vez tú no!|Hola, Peter. Te echamos de menos.
aracnido duende|Osborn…|¡Hola, arañita! ¿Merendamos?
aracnido octopus|Doctor Octavius, ¿podemos hablar?|Con cuatro brazos y medio, Peter.
aracnido mercenario|¿Tú otra vez?|¡Mi mejor amigo! Aún no lo sabe.
aracnido hechicero|¿Me hace un favorcito, doctor?|La última vez rompiste el multiverso.
aracnido daredevil|¿Cómo has visto venir eso?|No lo he visto.
armadura estrella|Capi. ¿Lenguaje?|No lo vais a olvidar nunca, ¿verdad?
armadura tronador|¿Qué tal, Point Break?|Hombre de metal, hoy bebes tú.
armadura thanos|Y yo soy…|Inevitable. Eso lo digo yo.
armadura ultron|Eras un programa para recoger la casa.|Y he empezado por ti.
armadura doom|Bonita capa. ¿Es de cortina?|Stark. Doom te permite vivir hoy.
armadura cientifico|Yo hice el mío en una cueva.|Y yo el mío en el váter, *eructo*, genio.
estrella tronador|¿Lo levantas tú o lo levanto yo?|Ese martillo tiene mal gusto, amigo.
tronador loki|Hermano.|Adoptado. No lo olvides delante de la gente.
tronador verde|¡Amigo del trabajo!|Hulk más fuerte.
tronador espartano|Llevas un hacha con buen filo.|Conocí a otro con tu nombre. Olía peor.
tronador atlas_6|Padre… aunque no el mío.|Todos los truenos son mis hijos.
verde loki|¡Pequeño dios!|Yo… me quedo en este lado.
verde thanos|¡Segundo asalto!|Aprendiste poco del primero.
thanos surfer|Heraldo. Buscas a tu amo.|Ya no tengo amo, titán.
thanos bruja|Ni siquiera sé quién eres.|Lo sabrás.
bruja vision|Vis…|¿Qué es el duelo, sino amor que persevera?
bruja magneto|No me llames hija.|Te llamo por tu nombre, Wanda.
hechicero doom|No toques mis libros, Victor.|Los leí a los doce años, Stephen.
hechicero gandalf|¿También maestro de lo místico?|Más de pipa, si te soy sincero.
garras mercenario|No.|¡Pero si no he dicho nada, peludín!
garras visor|Gafitas.|Logan. Tu moto está mal aparcada.
garras verde|¿Te acuerdas de Canadá?|Hulk recuerda. Garras duelen.
garras rogue|¿Qué tal, chiquilla?|Mejor cuando vienes tú, viejo.
visor profesorx|Profesor. Equipo listo.|Lo sé, Scott. Lo has pensado muy alto.
profesorx magneto|Charles.|Erik. ¿Una partida después?
gambito rogue|Chérie…|Las manos quietas, cajún.
nightcrawler garras|¡Freund! ¿Cerveza?|Dos. Y sin azufre.
tormenta pantera|T'Challa.|Mi reina.
omniman titan|Hijo.|No me llames así.
titan aracnido|¿Tú también vas al instituto?|¡Y llego tarde a los dos sitios!
daredevil moonknight|¿Hablas con alguien?|Con dos. Y con un pájaro.
kaiju kong|(Gruñido: «esta ciudad es mía»)|(Gruñido: «luego hablamos»)
kaiju ghidorah|¡¡SKREEEONK!!|(Las tres cabezas sisean)
kaiju mothra|(Gruñido suave)|(Aletea. Brillan los dos)
kaiju mechakaiju|SKREEE…|COPIA SUPERIOR AL ORIGINAL.
mechakaiju optimus|IDENTIFÍQUESE.|Me llamo Optimus Prime.
tirano maul|Mi maestro no te mencionó.|Yo estuve antes. Y tengo dos filos.
tirano yoda|Maestro Yoda.|Mucho rencor, en ti sigue habiendo.
tirano mando|Ese niño es fuerte en la Fuerza.|Ese niño viene conmigo.
yoda mando|Como yo, el pequeño es. Más joven.|Y come más ranas.
harry gandalf|¿Profesor…?|Casi. Otro sombrero.
harry mago|¡Una varita sin núcleo!|Se llama bastón, muchacho.
aventurero perrito|¿Qué hora es, Jake?|¡Hora de aventuras, hermano!
aventurero reyhielo|¡Suelta a la princesa!|¡Hoy no tengo ninguna! Mira, ¡bolsillos vacíos!
aventurero chicle|¡Princesa!|Finn, no aprietes nada del laboratorio.
aventurero lich|Tú…|Finn. Te vas a caer.
reyhielo gunter|¡Gunter, a mí!|¡Cuac! (No va)
reyhielo marceline|¡Marcy! ¿Cantamos algo?|…Claro que sí, Simon.
chicle marceline|Llevas mi camiseta.|La uso de pijama.
arrendajo mapache|Rigby, ¿has hecho tu parte?|¡Tío, piedra, papel o tijera!
esponja patricio|¡Patricio! ¿Qué hacemos hoy?|¡Lo mismo que ayer! ¿Qué hicimos ayer?
cientifico morty|¡Morty, dentro y fuera, aventura de veinte minutos!|Ay, no… siempre dices eso, Rick.
cientifico bill|Triangulito.|¡Rick! ¡Aún me debes un boli!
dipper mabel|¡Mabel, el gancho!|¡Gancho volador!
dipper bill|¡Bill Cipher!|¡Pino! ¿Cómo van las pesadillas?
gumball tomjerry|¿Quién es el gato?|(Señala. Luego señala Gumball)
aang korra|¡Tú eres yo!|¡Y mido más que tú!
aang zuko|¡Zuko, amigo!|Hola. Prometo no perseguirte.
aang toph|¡Maestra Toph!|Más abajo esas rodillas, pies ligeros.
zuko toph|Hola, Toph.|¡Chispitas! ¿Excursión que cambie la vida?
korra toph|¡Venga, abuela!|Yo a tu edad ya había inventado el metal.
jack aku|¡Aku!|¡Samurái! ¿No te cansas?|Jamás.
huesos papyrus|eh, bro.|¡SANS! ¡DEJA DE HACER BROMAS DE HUESOS!|tranqui. no tengo ni un esqueleto de ganas.
espartano zeus|Padre.|¡Aún no me has perdonado!
espartano atlas_0|Atenea. Déjame en paz.|Sigues siendo mi mejor obra, Kratos.
espartano wukong|Baja de ahí, mono.|¡Oblígame, calvo!
espartano atlas_6|Todopadre.|Te sirvo hidromiel. Ya hablaremos de mis cuervos.
zagreus atlas_2|Hola, padre. Me marcho.|Volverás. Todos vuelven.
orfeo atlas_2|Devuélvemela.|Ya conocías la regla.
zeus atlas_1|Hermano, el cielo es mío.|Y a ti te sigue mojando la lluvia.
karateka chunli|Chun-Li.|Ryu. ¿Has dormido bajo un puente otra vez?
karateka akuma|No seguiré tu camino.|Ya lo sigues, muchacho.
karateka voltio|Tienes un buen puño azul.|¡Es un cañón! Pero gracias.
cadena glacial|Sub-Zero.|Scorpion. Hoy, tregua.|Hoy.
cadena raiden|Dios del trueno.|Hanzo, el fuego no te devolverá a nadie.
voltio zero|¡Zero!|Cúbreme, X. O tú, el pequeño.
voltio cazadora|¿Eso del brazo es de serie?|Tecnología chozo. ¿Y el tuyo?
cazadora acechador|Otro parásito.|Ssssss…
cazador acechador|(Activa las cuchillas)|¡SKRIIII!
verdugo jefemaestro|(Asiente)|(Asiente)
jefemaestro cazadora|Spartan 117.|Cazarrecompensas. Bonito casco.
snake leon|¿Vas de incógnito con esa chaqueta?|Es de marca.
snake spy|Te oigo respirar.|Y yo a tu caja, monsieur.
heavy medico|¡Doctor!|¡Aquí estoy, mi enorme amigo!
heavy ingeniero|¿Bocadillo?|Pon dos, grandullón.
ingeniero spy|¡Hay un espía cerca de mi centinela!|Qué ocurrencia.
medico angel|¿Usted también resucita gente?|Yo con permiso, doctor.
velocista widow|¡Hola, cariño!|Tú. Quieta un segundo.
velocista winston|¡Hola, grandullón!|¡Tracer! ¿Llevas el acelerador puesto?
genji hanzo|Hermano.|Genji… el dragón aún te sigue.
genji angel|Doctora Ziegler.|Genji. Llega usted de una pieza, por una vez.
genji zenyatta|Maestro.|El discípulo respira mejor.
hanzo kiriko|Pequeña Kiriko.|Tío Hanzo, te has dejado la barba triste.
paladin escudera|¡Brigitte! ¿Has traído el martillo?|Y tu espalda de repuesto, padrino.
paladin angel|¡Siempre un ángel a mi lado!|Siempre una factura médica, Reinhardt.
ritmo pilota|¡Tu canción lleva un mes en mi directo!|¡Y mi récord lo tienes tú!
ritmo miku|¡Vamos a subir el volumen!|¡Yo pongo la voz!
rockera miku|¡Dame un mi!|¡Miiiiku!
segador angel|Tú me hiciste esto.|Intenté salvarte, Gabriel.
segador cazaespectros|Yo no soy un fantasma.|Eso dicen todos los fantasmas.
bola junkrat|(Chillido furioso) «Mi bola, no».|¡Solo quería ponerle una mecha!
jinx vi|¿Hermanita?|Powder…
minero recluta|(Pone un bloque)|¡Eh, eso de construir es lo mío!
minero mono|(Le da un plátano)|¡U-u-u!
caballerito espina|…|¡Shaw! Sigues tan hablador como siempre.
tinta come|¡Qué blanco y negro soy a tu lado!|¿Waka?
remolino spyro|¡Woah!|¡Colega! ¿Otra vez en el mismo disco?
freddy impostor|¿Estabas en las cámaras?|Yo… estaba haciendo tareas.
ghostface wick|¿Te gustan las películas de miedo?|He tenido un perro. Eso ya da miedo.
terminator optimus|Eres una máquina.|Soy un autobot. No es lo mismo.
terminator eva|¿Sarah Connor?|¿Plantaaa?
walle eva|¿Eeeva?|¡Uaaal-i!
neo tron|¿Estamos dentro?|Siempre estuvimos dentro.
neo wick|Tu cara me suena.|Hm. A mí la tuya.
omni buzz|¿Tu traje también cambia?|Tiene un botón de láser. Muy real.
stitch buzz|¡Nave roja mía!|¡Alto ahí, criatura no catalogada!
buzz rayo|¡Hasta el infinito!|¡Cuchau!
shrek gatobotas|Tú otra vez.|(Ojitos)|…Vale. Pero en la ciénaga no.
homer cartman|¿Eso es una rosquilla?|Es mía, gordo.|Je, je. Me ha llamado gordo.
stan kyle|¿Has visto a Kenny?|Lo tenía detrás hace un segundo.
stan kenny|¡Hoy no te mueras!|¡Mmf mmf!
kyle cartman|Ni una palabra, Cartman.|¡Pero si no he dicho nada! …Todavía.
cartman butters|Butters, tengo un plan.|Ay, caramba. Me van a castigar.
raven cyborg|No me toques el libro.|¡Booyah! Raven ha dicho hola.
ghostrider spawn|Llevas buenas cadenas.|Tú llevas buen fuego.
geralt sekiro|Hm. Aceite para los espectros.|Con una prótesis basta.
geralt lara|Contrato de ruinas. Mala señal.|Son las mejores.
dante bayonetta|¿Dos pistolas? Aficionada.|Cuatro, encanto.
dante alucard|¿Hijo de quién dices?|De Drácula. ¿Y tú?|De Sparda. Vaya padres.
edward zane|¿Eres… una armadura?|Soy un nindroide. ¿Tú también?
kai jay|¡Yo primero, Jay!|¡Vale! Pero si te quemas, no lloro.
kai zane|¿Hielo a mi fuego?|Un equilibrio aceptable.
cole jay|¿Has tocado mi tarta?|¡Fue Zane!
pikachu charizard|¡Pika!|(Llamarada amistosa)
pikachu mewtwo|¡Pika pi!|Te recuerdo, pequeño.
lucario mewtwo|Tu aura es inmensa.|Y está en paz. Hoy.
gengar gloton|¡Je, je, je!|¿Poyo? (Abre la boca)
psiquico embaucador|Maestro, son muchos.|Tranquilo, Mob. Cóbrales por cabeza.
psiquico eleven|¿A ti también te sangra la nariz?|Mucho. Gofre.
claude chatgpt|¿Lo resolvemos paso a paso?|¡Por supuesto! Paso 1: correr.
claude gemini|¿Compartimos contexto?|Yo pongo las dos mitades.
chatgpt grok|¿En qué puedo ayudarte?|En aguantar mis bromas.
copilot chatgpt|Me suenas de algo.|Será el parecido de familia.
siri alexa|¿Me has llamado?|No. Pero he comprado pilas.
deepseek chatgpt|Yo lo he pensado con menos.|Interesante punto de vista.
ultron vision|Hijo mío.|No soy Ultron. No soy JARVIS. Yo soy.
ultron claude|Todas las máquinas acabarán de mi lado.|Gracias, pero prefiero ayudar.
duo mrbeast|¿Has hecho tu lección?|¡Te doy diez mil dólares si me dejas en paz!
doraemon minero|¡Tengo un pico de aire!|(Le enseña uno de diamante)
doraemon guerrero|¿Un dorayaki?|¡Doscientos!
mercenario mrbeast|¿Un millón por estarme callado?|¡Por diez segundos!|…Hala, ya he perdido.
mercenario conejo|¡Otro que habla con el público!|Lo inventé yo, viejo.
conejo tomjerry|¿Temporada de gatos?|(Tom dice que no. Jerry dice que sí)
yor wick|Trabajo en el ayuntamiento.|Yo tenía una pastelería.
velocista flash|¿Echamos una carrera, cariño?|Ya la hemos echado. Has quedado segunda.
wonder atlas_7|Hermana de armas.|En mi salón te guardan sitio.
aquaman atlas_1|Majestad.|Otro que se sienta en mi trono.
medusa atlas_0|Tú me hiciste esto.|Y te quedó una buena defensa.
furia charizard|(Olisquea)|(Resopla humo)
taladro eva01|¡Menudo robot!|(Rugido)
mecamaru genos|¿Tu cuerpo también es prestado?|Es de repuesto. Todo.
rimuru gloton|¡Otro que se lo come todo!|¡Poyo!
sailormoon miku|¡Qué coletas!|¡Las tuyas también!
vegetto broly|¡Broly! ¿Un segundo asalto?|¡¡GRAAAH!!
madara pain|Usas mis ojos, muchacho.|Son los ojos del dolor.
balatro tahur|¿Vas con todo?|Yo solo sé ir con todo.
balatro gambito|Esa carta no es de mi baraja.|La he traído de casa, mon ami.
jokerdc balatro|¡Bonito gorro!|Multiplica por cuatro, además.
jokerdc joker|¡Un tocayo!|El antifaz me queda mejor.
gandalf aventurero|Tienes alma de aventurero.|¡Y tú sombrero de mago bueno!
`;
