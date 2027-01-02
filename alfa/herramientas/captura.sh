#!/bin/bash
# Captura al personaje en una partida de verdad, en los instantes que se pidan, en una sola imagen.
#   bash alfa/herramientas/captura.sh <id> <mapa> <acción> <segundos,segundos…> <salida.jpg> [ancho alto columnas]
# acción: ataque | hab | c | ulti | tigre | gorila | aguila | dragon (formas del Rey) o JavaScript propio.
# DIR=arriba|abajo|izquierda cambia hacia dónde apunta; BAJO=1 efectos en bajo; RAIZ=<carpeta alfa> captura otra copia.
# Los enemigos tardan 0,4 s en aparecer: para ver golpes, mirar a partir de ahí. Máximo dos a la vez.
A=$(cd "$(dirname "$0")" && pwd); export NODE_PATH=$(npm root -g); O=$(realpath -m "${5:-captura.jpg}")
case $DIR in arriba) M="mouse.x=VW/2;mouse.y=VH/2-220;";; abajo) M="mouse.x=VW/2;mouse.y=VH/2+220;";; izquierda) M="mouse.x=VW/2-220;mouse.y=VH/2;";; *) M="mouse.x=VW/2+200;mouse.y=VH/2;";; esac
F="[['zombi',95,0],['zombi',150,45],['tanque',215,-20],['zombi',-110,30],['zombi',150,-70]].forEach(a=>__asedio.spawn(...a));enemies.forEach(e=>{e.hp=e.maxHp=5000;e.speed=0;e.spd=0});P.evoSec=true;P.ult=0;game.banner=null;$M${BAJO:+OPT.fx='bajo';}"
forma() { echo "later(0.05,()=>asP(me,()=>{P.rbN=$1;P.abCd=0;P.secCd=0;useAbility()}));later(0.9,()=>{mouse.down=true})"; }
case $3 in ataque) J="later(0.1,()=>{mouse.down=true;mouse.strumTap=true;mouse.tapTime=game.t})";; hab) J="later(0.1,()=>asP(me,()=>{P.abCd=0;useAbility()}))";; c) J="later(0.1,()=>asP(me,()=>{P.secCd=0;useSecond()}))";; ulti) J="later(0.1,()=>asP(me,()=>{P.ult=100;useUlt()}))";;
 tigre) J=$(forma 1);; gorila) J=$(forma 2);; aguila) J=$(forma 3);; dragon) J=$(forma 4);; *) J="$3";; esac
timeout 110 node $A/fases.js "$O" $1 $2 "$F$J" "$4" ${6:-460} ${7:-400} ${8:-4} me ${RAIZ:+--raiz $RAIZ} 2>&1 | grep -v "^ms\|^abierto\|^partida\|^listo\|^hecho"; ls -la "$O"
