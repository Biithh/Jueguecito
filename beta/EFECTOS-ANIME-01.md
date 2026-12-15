# Asedio · Efectos de anime 01

Descomprime el ZIP completo y abre beta/index.html. Los cambios de código se concentran en js/elenco.js y js/elenco-anime.js. La base es Asedio-Beta-Elenco-112.zip, con el encargo de efectos adjuntado por separado. Los 156 personajes anteriores al Elenco conservan sus archivos y sus kits.

## Técnicas revisadas

| Personaje y hueco | Antes | Ahora | Motivo |
|---|---|---|---|
| Gohan Bestia · C | Estallido de ki | Onda explosiva | Descarga defensiva de ki con relámpagos rojos. Conserva 60 de daño, empuje, aturdimiento de 0,6 s y recarga de 8 s. |
| Gohan Bestia · Q | Modo Bestia | Makankosappo de la Bestia | Hace visible el remate contra Cell Max. La carga converge antes del disparo helicoidal de 220 a los 7,6 s. Mantiene los 8 s de mejoras. |
| Trunks del futuro · C | Tajo veloz | Espada brillante | El cruce reproduce la sucesión de cortes contra Freezer. Los cortes representan un solo golpe de 90, con 7 s de recarga. |
| Majin Buu · Q | ¡Buu enfadado! | Explosión de ira | El vapor anticipa la expansión de ki. Conserva seis pulsos de 45 y curación del 20 %. |

Los demás huecos conservan sus técnicas. Se corrigieron descripciones para reflejar el daño directo y de área de Trunks, la absorción de proyectiles de Cell, la transformación de Buu, las llamas de Sasuke, el despeje de balas de Madara y el daño del habla maldita de Yuta.

## Guía visual

| Personaje | Ataque | Clic derecho | C | Q |
|---|---|---|---|---|
| Gohan Bestia | Ki blanco de cola roja | Masenko solar | Descarga radial | Carga y hélice carmesí |
| Freezer | Aguja fucsia | Disco de retorno | Rocas en suspensión | Esfera fracturada |
| Cell | Esporas triples | Cola segmentada | Cúpula de celdas | Cinco Juniors con motas orbitales |
| Trunks | Filo de luz doble | Ki en rombo | Cortes encadenados | Espada gigante y onda |
| Majin Buu | Goma elástica | Rayo y tableta de chocolate | Rebotes rosados | Vapor en seis pulsos |
| Sasuke | Kusanagi eléctrica | Chidori ramificado | Fuego negro | Costillas de Susanoo y flecha |
| Kakashi | Kunai con cinta | Raikiri diagonal | Tierra al invocar a la jauría | Espiral de Kamui |
| Itachi | Shuriken de centro rojo | Katon rotatorio | Cuervos en vuelo | Luna roja de tres aspas |
| Madara | Abanico lacado | Frente de llamas | Gunbai en barrido | Meteoritos agrietados |
| Zoro | Tres filos | Cruce de tres hojas | Tornado cortante | Seis ráfagas de Asura |
| Sanji | Patada curva | Talón incandescente | Huellas en el aire | Tres hélices de fuego |
| Ace | Balas de fuego | Puño con nudillos | Luciérnagas | Sol de corona giratoria |
| Megumi | Tinta de sombra | Perros con sellos opuestos | Nue y descargas | Charcos con púas rítmicas |
| Nobara | Clavos de acero | Chispas de resonancia | Carga de clavos | Muñeca atravesada |
| Yuta | Katana violeta | Rika y zarpas | Ondas de voz en cono | Anillo y haz trenzado |

## Comprobaciones

Pruebas locales en Node con Canvas y DOM simulado. Carga de los 157 scripts del índice, 268 personajes registrados, 60 acciones de combate y 480 dibujos en dos calidades. Comparación de valores de combate con la beta anterior mediante un escenario controlado. Las zonas también se dibujaron tras pasar por pack. Quedan sin verificar la partida en navegador y la conexión real entre dos equipos.

Siguiente personaje por orden de registro en elenco-anime.js — Toji.
