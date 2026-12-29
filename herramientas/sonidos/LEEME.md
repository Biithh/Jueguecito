# Taller de sonidos (beta)
El usuario escucha y elige en una página; solo entra en el juego lo que marca.
- `pagina/`: la página tal como está (segunda ronda). `g/<grupo>.json` lleva los clips ya hechos en mp3 (base64): `{ nombre2: [el de ahora, A, B, C…] }`. **Con esto basta para meter los que elija**, sin volver a bajar nada. `datos.js` = nombres y orden.
- Los votos se guardan en la base de datos de la página: `votos/<nombre>` `{v: [posiciones], no}`; los de la segunda ronda acaban en `2` (`slam2`); la nota, en `extra/nota2`.
- `elegidos.txt` + `mete.py`: escriben `beta/js/sonidos-datos.js` con lo elegido en la primera ronda (al añadir los de la segunda, conservar los de la primera).
- `recetas.txt` + `mezcla2.py`: mezclas por capas de la segunda ronda. `cuece2.py` las pasa a mp3 y monta los datos de la página. `elige.py`, `rasgos.py`, `cuece.py`: primera ronda.
- `ogap.sh <página>`: baja una página de OpenGameArt solo si es CC0. `files.txt` y `f2.txt`: los archivos usados.
- Los guiones esperan las carpetas de trabajo de la sesión en que se hicieron: revisar las rutas. Los originales bajados no están en el repositorio.
