#!/bin/bash
# Monta app/dimensoes-e-planos.apk. Só precisa rodar se o app em si mudar: o jogo vem do site.
# apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java default-jdk-headless
# A chave (CHAVE, SENHA) fica FORA do repositório: sem a mesma chave, o Android recusa atualizar por cima.
set -e
cd "$(dirname "$0")"; : "${CHAVE:?}" "${SENHA:?}"; export SENHA
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar; T=$(mktemp -d); mkdir -p $T/c $T/s/android/webkit
echo 'package android.webkit; public abstract class RenderProcessGoneDetail {}' > $T/s/android/webkit/RenderProcessGoneDetail.java
javac -nowarn -source 8 -target 8 -bootclasspath $JAR -sourcepath $T/s -d $T/c src/br/dimensoes/planos/Jogo.java
rm -rf $T/c/android
dalvik-exchange --dex --min-sdk-version=26 --output=$T/classes.dex $T/c
aapt package -f -0 arsc -M AndroidManifest.xml -S res -I $JAR --min-sdk-version 26 --target-sdk-version 35 --version-code "${VERSAO:-1}" --version-name "1.${VERSAO:-1}" -F $T/a.apk
(cd $T && aapt add a.apk classes.dex >/dev/null); zipalign -f 4 $T/a.apk $T/b.apk
apksigner sign --ks "$CHAVE" --ks-pass env:SENHA --out ../../app/dimensoes-e-planos.apk $T/b.apk
rm -f ../../app/*.idsig; rm -rf $T
