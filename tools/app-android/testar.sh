#!/bin/bash
# Instala no emulador, abre, toca e confere: não caiu, está deitado e a tela tem desenho. As fotos vão no registro.
set -ex
P=br.dimensoes.planos
[ -n "$SEM_ESPERA" ] || sleep 60 # o site publica junto
adb install app/dimensoes-e-planos.apk
adb logcat -c
adb shell am start -W -n $P/.Jogo
sleep 25
adb exec-out screencap -p > antes.png
adb shell input tap 320 160
sleep 25
adb exec-out screencap -p > tela.png
adb shell input keyevent 4; sleep 3 # voltar: vai para o fundo sem fechar
adb shell pidof $P
adb shell am start -W -n $P/.Jogo; sleep 5
adb exec-out screencap -p > volta.png
adb shell dumpsys window | grep mCurrentFocus | grep $P
adb logcat -d | grep -E "CONSOLE|AndroidRuntime" | cut -c1-300 | tail -30 || true
! adb logcat -d | grep -q "FATAL EXCEPTION"
pip install -q pillow 2>/dev/null || pip install -q --break-system-packages pillow
set +x
python3 - <<'P'
import base64
from PIL import Image
for f in ('antes', 'tela', 'volta'):
    i = Image.open(f + '.png').convert('RGB'); n = len(i.getcolors(1 << 24))
    print('FOTO', f, i.size, n, base64.b64encode(open(f + '.png', 'rb').read()).decode())
    assert i.width > i.height, 'não está deitado'
    assert f == 'antes' or n > 12, 'tela vazia'
P
