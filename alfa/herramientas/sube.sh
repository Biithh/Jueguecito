#!/bin/bash
# Guarda y sube a la rama común: CUENTA=B bash alfa/herramientas/sube.sh "mensaje" <rutas…>
# Se para si el turno de alfa/RELEVO.md lo tiene la otra cuenta. Nunca fuerza: si hay commits nuevos (la beta), los integra.
# ATRIB = líneas de atribución de la sesión (Co-Authored-By… y Claude-Session…), las que indique tu sistema.
cd "$(git rev-parse --show-toplevel)" || exit 1; R=claude/nifty-keller-q02mxz; m="$1"; shift
case "$CUENTA" in A) OTRA=B;; B) OTRA=A;; *) echo "pon CUENTA=A o CUENTA=B"; exit 1;; esac
git fetch -q origin $R || exit 1
t=$(git show origin/$R:alfa/RELEVO.md | grep '| Turno'); case "$t" in *"cuenta $OTRA"*) case "$t" in *libre*) ;; *) echo "TURNO DE LA OTRA CUENTA: $t"; exit 1;; esac;; esac
git add -A -- "$@" && { git diff --cached --quiet || git commit -q -m "$m${ATRIB:+

$ATRIB}"; }
for i in 1 2 3 4; do git fetch -q origin $R
 git merge-base --is-ancestor origin/$R HEAD || { echo "integro:"; git log --format='%h %s' HEAD..origin/$R; git merge -q --no-edit origin/$R || { echo "CONFLICTO: leer los dos lados antes de resolver"; exit 1; }; }
 git push -q origin HEAD:$R && { git log --oneline -1; exit 0; }; sleep $((2**i)); done; exit 1
