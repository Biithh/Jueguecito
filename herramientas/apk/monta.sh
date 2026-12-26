#!/bin/bash
# monta.sh [salida.apk]: monta y firma la aplicación de Android sin Gradle. Hace falta Java 17 o más y el SDK de Android (ANDROID_HOME, con build-tools y platforms).
# La llave de firma NO está en el repositorio: ASEDIO_LLAVE = archivo .p12 y ASEDIO_CLAVE = archivo con su contraseña. Sin esa misma llave, Android no deja actualizar la aplicación instalada.
# Solo hay que volver a montarla si cambia algo de esta carpeta (y entonces subir «numero»): el juego va aparte y se actualiza solo.
set -euo pipefail; cd "$(dirname "$0")"; SAL=$(realpath -m "${1:-../../Asedio.apk}"); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1); PL=$(ls -d "$ANDROID_HOME"/platforms/android-* | sort -V | tail -1)/android.jar; N=${NUMERO:-$(cat numero)}
M=AndroidManifest.xml; if [ -n "${DEPURA:-}" ]; then sed 's/usesCleartextTraffic="false"/usesCleartextTraffic="true"/' $M > "$T/AndroidManifest.xml"; M="$T/AndroidManifest.xml"; fi
"$BT/aapt2" compile --dir res -o "$T/res.zip"
"$BT/aapt2" link -o "$T/a.apk" -I "$PL" --manifest $M -A assets --min-sdk-version 26 --target-sdk-version 35 --version-code "$N" --version-name "1.$N" ${DEPURA:+--debug-mode} "$T/res.zip"
mkdir "$T/c"; javac -nowarn --release 11 -encoding UTF-8 -cp "$PL" -d "$T/c" src/asedio/juego/*.java
"$BT/d8" --release --min-api 26 --lib "$PL" --output "$T" $(find "$T/c" -name '*.class'); (cd "$T" && zip -q -X a.apk classes.dex)
"$BT/zipalign" -f -p 4 "$T/a.apk" "$T/b.apk"
"$BT/apksigner" sign --ks "$ASEDIO_LLAVE" --ks-type PKCS12 --ks-pass "file:$ASEDIO_CLAVE" --ks-key-alias asedio --v4-signing-enabled false --out "$SAL" "$T/b.apk"
"$BT/apksigner" verify --verbose "$SAL" | head -5; ls -la "$SAL"
