#!/bin/bash
# Instala no emulador, abre, toca e confere: não caiu, está deitado e a tela tem desenho. As fotos vão no registro.
set -ex
P=br.dimensoes.planos
foto() { adb exec-out screencap -p > $1.png; { set +x; } 2>/dev/null; echo "FOTO $1 $(base64 -w0 $1.png)"; set -x; }
[ -n "$SEM_ESPERA" ] || sleep 60 # o site publica junto
for i in $(seq 1 20); do # o Pages preencheu versao.json com este commit?
  curl -s "https://carlossantosrj1988-creator.github.io/MyArpg/versao.json?$RANDOM" > versao-no-ar.json; head -c 200 versao-no-ar.json
  grep -q "${GITHUB_SHA:-versao}" versao-no-ar.json && break; sleep 10
done
python3 -c "import json,os; d=json.load(open('versao-no-ar.json')); print('::notice::no ar', d['versao'], len(d['arquivos'])); assert d['versao']==os.environ['GITHUB_SHA'] and '/src/main.js' in d['arquivos']"
adb install app/dimensoes-e-planos.apk
adb logcat -c
adb shell am start -W -n $P/.Jogo
sleep 25
foto antes
adb shell input tap 320 160
sleep 25
foto tela
adb shell input keyevent 4; sleep 3 # voltar: vai para o fundo sem fechar
adb shell pidof $P
adb shell am start -W -n $P/.Jogo; sleep 5
foto volta
adb shell dumpsys window | grep mCurrentFocus | grep $P
adb logcat -d | grep -E "CONSOLE|AndroidRuntime" | cut -c1-300 | tail -30 || true
adb logcat -d | grep -q 'versão guardada'
! adb logcat -d | grep -q "FATAL EXCEPTION"
pip install -q pillow 2>/dev/null || pip install -q --break-system-packages pillow
set +x
python3 - <<'P'
from PIL import Image
for f in ('antes', 'tela', 'volta'):
    i = Image.open(f + '.png').convert('RGB'); n = len(i.getcolors(1 << 24))
    print(f, i.size, 'cores', n)
    assert i.width > i.height, 'não está deitado'
    assert f == 'antes' or n > 12, 'tela vazia'
P
