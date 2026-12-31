#!/bin/bash
# Instala no emulador, abre e confere: não caiu, está deitado e a tela tem desenho.
set -ex
P=br.dimensoes.planos
sleep 90 # o site publica junto
adb install app/dimensoes-e-planos.apk
adb logcat -c
adb shell am start -W -n $P/.Jogo
sleep 45
adb exec-out screencap -p > tela.png
adb shell pidof $P
adb logcat -d | grep -E "chromium.*CONSOLE|AndroidRuntime|Renderer" | tail -30 || true
! adb logcat -d | grep -q "FATAL EXCEPTION"
adb shell dumpsys window | grep mCurrentFocus | grep $P
pip install -q pillow 2>/dev/null || pip install -q --break-system-packages pillow
python3 - <<'P'
from PIL import Image
i = Image.open('tela.png').convert('RGB'); n = len(i.getcolors(1 << 24))
print('::notice::tela', i.size, 'cores', n)
assert i.width > i.height, 'não está deitado'
assert n > 12, 'tela vazia'
P
