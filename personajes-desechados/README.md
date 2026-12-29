# Personajes desechados (por ahora)

Aquí están los **72 personajes** que se retiraron de Asedio el 29-12-2026 para centrarse en los demás. **No están borrados**: su dibujo, sus técnicas, sus sonidos y sus variantes siguen guardados y pueden volver cuando se quiera.

## Cómo devolver uno

1. Abrir [`beta/js/retirados.js`](../beta/js/retirados.js) y quitar su id de la lista.
2. Publicar una versión nueva, como siempre.

Con eso vuelve al vestuario, al gachapón, a las sinergias y al resto del juego. Quien ya lo tuviera lo conserva, con sus variantes. Si el juego ha cambiado mientras tanto, conviene probar su ataque, sus tres técnicas y su retrato.

## Por qué su código no está en esta carpeta

Cada personaje comparte archivos con otros que siguen en el juego (por ejemplo, Zenitsu está junto a Tanjiro). Si se sacaran de ahí se irían quedando viejos y al volver no funcionarían. En la última columna están los archivos principales de cada uno, dentro de `beta/js/`.

## Quiénes son

Las técnicas van en este orden: habilidad (clic derecho), ulti (Q) y segunda habilidad (C).

| | Nombre | Id | Papel y rareza | Técnicas | Archivos |
|---|---|---|---|---|---|
| <img src="fotos/escarcha.webp" width="72"> | **Escarcha** | `escarcha` | Daño · Común | Zona helada · Era glacial · Muro de hielo | `02-personajes.js`, `14-aspecto.js`, `figuras.js` |
| <img src="fotos/lobo.webp" width="72"> | **Lobo** | `lobo` | Daño · Raro | Aullido · Luna llena · Rastro de sangre | `02-personajes.js`, `tanda-6a.js`, `14-aspecto.js`, `figuras.js`, `propios.js` |
| <img src="fotos/topo.webp" width="72"> | **Topo** | `topo` | Daño · Raro | Excavar · Terremoto · Trampa de túnel | `02-personajes.js`, `14-aspecto.js`, `figuras.js`, `propios.js` |
| <img src="fotos/giro.webp" width="72"> | **Giro** | `giro` | Daño · Raro | Órbita · Rotación infinita · Yoyó bomba | `02-personajes.js`, `14-aspecto.js`, `figuras.js`, `propios.js` |
| <img src="fotos/mecamaru.webp" width="72"> | **Mechamaru** | `mecamaru` | Apoyo · Legendario | Llamar robot · Modo absoluto · Dominio simple | `02-personajes.js`, `68-mecamaru.js`, `14-aspecto.js`, `figuras.js` |
| <img src="fotos/medusa.webp" width="72"> | **Medusa**<br>Variantes: Jade imperial, Coral maldito | `medusa` | Daño · — | Mirada de piedra · Jardín de estatuas · Muda | `mitos.js`, `fichas-tanda1.js`, `figuras.js` |
| <img src="fotos/anubis.webp" width="72"> | **Anubis**<br>Variantes: Faraón solar, Obsidiana | `anubis` | Tanque · — | Pesar el corazón · Juicio de Osiris · Vendas | `dioses-1.js`, `mitos.js`, `figuras.js` |
| <img src="fotos/orfeo.webp" width="72"> | **Orfeo**<br>Variantes: Constelación, Inframundo | `orfeo` | Apoyo · — | Canción de cuna · Descenso al Hades · No mires atrás | `dioses-1.js`, `mitos.js`, `figuras.js` |
| <img src="fotos/atlas_0.webp" width="72"> | **Atenea** | `atlas_0` | Tanque · — | Lechuza · Falange · Égida | `atlas.js`, `dioses-2.js` |
| <img src="fotos/atlas_1.webp" width="72"> | **Poseidón** | `atlas_1` | Tanque · — | Golpe sísmico · Maremoto · Hipocampos | `atlas.js`, `dioses-2.js` |
| <img src="fotos/atlas_2.webp" width="72"> | **Hades** | `atlas_2` | Daño · — | Cerbero · Puertas del Érebo · Yelmo de las sombras | `atlas.js`, `dioses-2.js` |
| <img src="fotos/atlas_3.webp" width="72"> | **Artemisa** | `atlas_3` | Daño · — | Jauría · Orión · Cierva sagrada | `atlas.js`, `dioses-2.js` |
| <img src="fotos/atlas_4.webp" width="72"> | **Ra** | `atlas_4` | Daño · — | Ojo de Ra · Apofis · Barca solar | `atlas.js`, `dioses-3.js` |
| <img src="fotos/atlas_5.webp" width="72"> | **Bastet** | `atlas_5` | Daño · — | Paso de gata · Sejmet · Sistro | `atlas.js`, `dioses-3.js` |
| <img src="fotos/atlas_6.webp" width="72"> | **Odín** | `atlas_6` | Apoyo · — | Huginn y Muninn · Valhalla · Sleipnir | `atlas.js`, `dioses-3.js` |
| <img src="fotos/atlas_7.webp" width="72"> | **Freyja** | `atlas_7` | Apoyo · — | Brísingamen · Valquirias · Carro de gatos | `atlas.js`, `dioses-3.js` |
| <img src="fotos/madara.webp" width="72"> | **Madara**<br>Variantes: Seis Caminos | `madara` | Tanque · Legendario | Katon: Gōka Mekkyaku · Tengai Shinsei · Susanoo | `kits-anime.js`, `elenco-caras.js` |
| <img src="fotos/sanji.webp" width="72"> | **Sanji** | `sanji` | Daño · Épico | Collier Shoot · Ifrit Jambe · Sky Walk | `kits-anime.js`, `elenco-caras.js` |
| <img src="fotos/zenitsu.webp" width="72"> | **Zenitsu** | `zenitsu` | Daño · Legendario | Hekireki Issen · Llama del dios del trueno · ¡Tengo miedo! | `kits-anime.js`, `elenco-caras.js` |
| <img src="fotos/rengoku.webp" width="72"> | **Rengoku** | `rengoku` | Tanque · Legendario | Primera forma: Sol naciente · Novena forma: Purgatorio · Cuarta forma: Ola de llamas | `kits-anime.js`, `elenco-caras.js` |
| <img src="fotos/inosuke.webp" width="72"> | **Inosuke** | `inosuke` | Daño · Épico | Segundo colmillo: Rasgar · Décimo colmillo: Colmillos giratorios · Pelaje espacial | `kits-anime.js`, `elenco-caras.js` |
| <img src="fotos/levi.webp" width="72"> | **Levi** | `levi` | Daño · Legendario | Gancho · El soldado más fuerte de la humanidad · Corte giratorio | `kits-anime.js`, `14-aspecto.js`, `elenco-caras.js` |
| <img src="fotos/genos.webp" width="72"> | **Genos** | `genos` | Daño · Épico | Cañón incendiario · Puñetazos de ametralladora · Propulsores | `kits-anime.js`, `elenco-caras.js` |
| <img src="fotos/gon.webp" width="72"> | **Gon** | `gon` | Daño · Épico | ¡Jajanken! · Gon adulto · Caña de pescar | `kits-anime.js`, `elenco-caras.js` |
| <img src="fotos/jinwoo.webp" width="72"> | **Sung Jin-Woo** | `jinwoo` | Daño · Legendario | ¡Levántate! · Ejército de las sombras · Autoridad del Gobernante | `kits-anime.js`, `elenco-caras.js` |
| <img src="fotos/yor.webp" width="72"> | **Yor** | `yor` | Daño · Épico | Patada de la espina · Asesinato nocturno · Baile de rosas | `kits-anime.js`, `elenco-caras.js` |
| <img src="fotos/lucario.webp" width="72"> | **Lucario** | `lucario` | Daño · Épico | Esfera aural · Megaevolución · Contraataque | `kits-juegos.js`, `elenco-caras.js` |
| <img src="fotos/tails.webp" width="72"> | **Tails** | `tails` | Apoyo · Épico | Bomba de energía · El Tornado · Ataque de colas | `kits-juegos.js`, `elenco-caras.js` |
| <img src="fotos/ratchet.webp" width="72"> | **Ratchet y Clank** | `ratchet` | Daño · Épico | Usar arma · R.Y.N.O. · Cambiar de arma | `kits-juegos.js`, `elenco-caras.js` |
| <img src="fotos/lara.webp" width="72"> | **Lara Croft** | `lara` | Daño · Épico | Flecha de fuego · Tumba saqueada · Piolet | `kits-juegos.js`, `elenco-caras.js` |
| <img src="fotos/geralt.webp" width="72"> | **Geralt de Rivia** | `geralt` | Daño · Legendario | Señal · Danza del brujo · Esquiva y contraataque | `kits-juegos.js`, `elenco-caras.js` |
| <img src="fotos/dante.webp" width="72"> | **Dante** | `dante` | Daño · Legendario | Stinger · Devil Trigger · Ebony e Ivory | `kits-juegos.js`, `elenco-caras.js` |
| <img src="fotos/sefirot.webp" width="72"> | **Sefirot** | `sefirot` | Daño · Legendario | Octacorte · Supernova · Llamarada sombría | `kits-juegos.js`, `elenco-caras.js` |
| <img src="fotos/ezio.webp" width="72"> | **Ezio** | `ezio` | Daño · Épico | Bomba de humo · La Hermandad · Salto de fe | `kits-juegos.js`, `elenco-caras.js` |
| <img src="fotos/yorha.webp" width="72"> | **2B** | `yorha` | Daño · Legendario | Programa del Pod: Láser · Gloria a la humanidad · Esquiva perfecta | `kits-juegos.js`, `elenco-caras.js` |
| <img src="fotos/jett.webp" width="72"> | **Jett** | `jett` | Daño · Épico | Viento de cola · Tormenta de cuchillas · Ráfaga de nubes | `kits-juegos.js`, `elenco-caras.js` |
| <img src="fotos/leon.webp" width="72"> | **Leon Kennedy** | `leon` | Daño · Épico | Patada giratoria · Lanzacohetes · Parada con cuchillo | `kits-juegos.js`, `elenco-caras.js` |
| <img src="fotos/zagreus.webp" width="72"> | **Zagreus** | `zagreus` | Daño · Legendario | Lanzar gema de sangre · Llamada de los dioses · Embestida | `kits-juegos.js`, `elenco-caras.js` |
| <img src="fotos/patricio.webp" width="72"> | **Patricio** | `patricio` | Tanque · Raro | Rodar · ¡Wumbo! · Debajo de la roca | `kits-dibujos.js`, `elenco-caras.js` |
| <img src="fotos/stitch.webp" width="72"> | **Stitch** | `stitch` | Daño · Épico | Cuatro brazos · ¡Ohana! · Bola rodante | `kits-dibujos.js`, `elenco-caras.js` |
| <img src="fotos/zuko.webp" width="72"> | **Zuko** | `zuko` | Daño · Épico | Patada de fuego · Agni Kai · Redirigir el rayo | `kits-dibujos.js`, `elenco-caras.js` |
| <img src="fotos/toph.webp" width="72"> | **Toph** | `toph` | Tanque · Épico | Pilares de tierra · Metal control · Armadura de tierra | `kits-dibujos.js`, `elenco-caras.js` |
| <img src="fotos/gumball.webp" width="72"> | **Gumball** | `gumball` | Apoyo · Raro | Plan genial · ¡Mamá está enfadada! · ¡Darwin! | `kits-dibujos.js`, `elenco-caras.js` |
| <img src="fotos/harry.webp" width="72"> | **Harry Potter** | `harry` | Daño · Épico | ¡Expelliarmus! · ¡Expecto Patronum! · ¡Accio! | `kits-dibujos.js`, `elenco-caras.js` |
| <img src="fotos/gandalf.webp" width="72"> | **Gandalf** | `gandalf` | Apoyo · Legendario | Luz del bastón · ¡No puedes pasar! · Glamdring | `kits-dibujos.js`, `elenco-caras.js` |
| <img src="fotos/neo.webp" width="72"> | **Neo** | `neo` | Daño · Legendario | Tiempo bala · El Elegido · Vuelo | `kits-dibujos.js`, `elenco-caras.js` |
| <img src="fotos/ghostface.webp" width="72"> | **Ghostface** | `ghostface` | Daño · Épico | ¿Diga? · Scream · Acechar | `kits-dibujos.js`, `elenco-caras.js` |
| <img src="fotos/deepseek.webp" width="72"> | **DeepSeek** | `deepseek` | Daño · Épico | Batimetría · Migración abisal · Descompresión | `02-personajes.js`, `figuras.js` |
| <img src="fotos/gatobotas.webp" width="72"> | **Gato con Botas** | `gatobotas` | Daño · Raro | Saco de caza · El engaño del ogro · Reverencia | `02-personajes.js`, `figuras.js` |
| <img src="fotos/duende.webp" width="72"> | **Duende Verde** | `duende` | Daño · Legendario | Pasada con el deslizador · Hora de las calabazas · Murciélagos cuchilla | `tanda-5a.js`, `fichas-tanda5.js` |
| <img src="fotos/octopus.webp" width="72"> | **Doctor Octopus** | `octopus` | Daño · Legendario | Agarrar y lanzar · El sol en la palma de mi mano · Molino de brazos | `tanda-5a.js`, `fichas-tanda5.js` |
| <img src="fotos/vegetto.webp" width="72"> | **Vegetto** | `vegetto` | Daño · Legendario | Final Kamehameha · Espada espiritual · Rayo de caramelo | `tanda-6a.js`, `fichas-tanda6.js` |
| <img src="fotos/meruem.webp" width="72"> | **Meruem** | `meruem` | Daño · Legendario | Comer nen · Rey hormiga · Gungi | `tanda-6a.js`, `fichas-tanda6.js` |
| <img src="fotos/hisoka.webp" width="72"> | **Hisoka** | `hisoka` | Daño · Épico | Bungee Gum · ¡La función! · Textura engañosa | `tanda-6a.js`, `fichas-tanda6.js` |
| <img src="fotos/pain.webp" width="72"> | **Pain** | `pain` | Daño · Legendario | Bansho Ten'in · Shinra Tensei · Camino Asura | `tanda-6a.js`, `fichas-tanda6.js` |
| <img src="fotos/alucard.webp" width="72"> | **Alucard** | `alucard` | Daño · Épico | Forma de lobo · Robo de almas · Forma de niebla | `tanda-6a.js`, `fichas-tanda6.js` |
| <img src="fotos/edward.webp" width="72"> | **Edward Elric** | `edward` | Daño · Épico | Palmada · La Puerta de la Verdad · Muro con gárgolas | `tanda-6b.js`, `fichas-tanda6.js` |
| <img src="fotos/escanor.webp" width="72"> | **Escanor** | `escanor` | Tanque · Legendario | Sol cruel · El Único · ¿Y quién ha decidido eso? | `tanda-6b.js`, `fichas-tanda6.js` |
| <img src="fotos/akaza.webp" width="72"> | **Akaza** | `akaza` | Daño · Épico | Brújula destructiva · Resplandor caótico azul plateado · Regenerarse | `tanda-6b.js`, `fichas-tanda6.js` |
| <img src="fotos/rimuru.webp" width="72"> | **Rimuru** | `rimuru` | Daño · Legendario | Depredador · Megiddo · Forma slime | `tanda-6b.js`, `fichas-tanda6.js` |
| <img src="fotos/zero.webp" width="72"> | **Zero** | `zero` | Daño · Legendario | Tajo ascendente · Messenio · Doble carga | `tanda-7a.js`, `fichas-tanda7.js` |
| <img src="fotos/bayonetta.webp" width="72"> | **Bayonetta** | `bayonetta` | Daño · Legendario | Tiempo brujo · Gomorra · Tortura | `tanda-7a.js`, `fichas-tanda7.js` |
| <img src="fotos/snake.webp" width="72"> | **Solid Snake** | `snake` | Daño · Épico | Caja de cartón · Metal Gear REX · C4 | `tanda-7a.js`, `fichas-tanda7.js` |
| <img src="fotos/sekiro.webp" width="72"> | **Sekiro** | `sekiro` | Daño · Legendario | Desvío · Golpe mortal · Brazo prótesis | `tanda-7a.js`, `fichas-tanda7.js` |
| <img src="fotos/charizard.webp" width="72"> | **Charizard** | `charizard` | Daño · Legendario | Lanzallamas · Megaevolución · Vuelo | `tanda-7b.js`, `fichas-tanda7.js` |
| <img src="fotos/gengar.webp" width="72"> | **Gengar** | `gengar` | Daño · Épico | Dentro de tu sombra · Gigamax · Hipnosis y Comesueños | `tanda-7b.js` |
| <img src="fotos/metaknight.webp" width="72"> | **Meta Knight** | `metaknight` | Daño · Épico | Tornado · Oscuridad Galaxia · Capa dimensional | `tanda-7b.js` |
| <img src="fotos/yasuo.webp" width="72"> | **Yasuo** | `yasuo` | Daño · Legendario | Tempestad de acero · Último aliento · Muro de viento | `tanda-7b.js`, `fichas-tanda7.js` |
| <img src="fotos/maul.webp" width="72"> | **Darth Maul** | `maul` | Daño · Legendario | Salto con giro · Duelo entre rejas · Empujón | `tanda-8b.js`, `fichas-tanda8.js`, `figuras.js` |
| <img src="fotos/skellington.webp" width="72"> | **Jack Skellington** | `skellington` | Daño · Épico | Farolillo · El tren de medianoche · ¡Bu! | `tanda-8b.js`, `fichas-tanda8.js` |
| <img src="fotos/walle.webp" width="72"> | **WALL-E** | `walle` | Apoyo · Épico | Cubo de chatarra · Vuelve a crecer · Extintor | `tanda-8b.js` |
| <img src="fotos/eva.webp" width="72"> | **EVA** | `eva` | Daño · Legendario | Vuelo rasante · Danza de luces · Escáner | `tanda-10a.js` |
