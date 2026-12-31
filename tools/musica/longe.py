"""Deixa uma música "longe": abafada, com eco de lugar grande, pronta para repetir sem emenda.
Uso: python3 longe.py entrada.raw saida.wav SEGUNDOS_DO_CICLO INICIO   (entrada: 16 bits, estéreo, 44100)"""
import sys, wave
import numpy as np
RATE, EDGE = 44100, 0.25  # EDGE: sobra dos dois lados, para o mp3 não estalar na volta
source, target, cycle, start = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
audio = np.fromfile(source, '<i2').reshape(-1, 2) / 32768
size = round(cycle * RATE)
first = round(start * RATE)
loop = audio[first:first + size].copy()
tail = audio[first + size:]
loop[:len(tail)] += tail[:size]
freq = np.fft.rfftfreq(size, 1 / RATE)
air = 1 / np.sqrt(1 + (freq / 900) ** 4) * (freq / 90) ** 2 / np.sqrt(1 + (freq / 90) ** 4)
rng = np.random.default_rng(7)
time = np.arange(int(RATE * 2.2)) / RATE
result = np.zeros_like(loop)
mono = loop.mean(1)
for side in (0, 1):
    room = np.zeros(size)
    room[:len(time)] = rng.standard_normal(len(time)) * np.exp(-time * 3.4) * np.minimum(1, time / 0.02)
    room /= np.sqrt((room ** 2).sum())
    direct = np.fft.rfft(mono * 0.7 + loop[:, side] * 0.3)
    # A conta é circular: o eco do fim já cai no começo
    result[:, side] = np.fft.irfft(direct * air * (0.62 + 0.6 * np.fft.rfft(room)), size)
result *= 0.8 / np.abs(result).max()
edge = round(EDGE * RATE)
result = np.concatenate([result[-edge:], result, result[:edge]])
with wave.open(target, 'wb') as file:
    file.setnchannels(2); file.setsampwidth(2); file.setframerate(RATE)
    file.writeframes((result * 32767).astype('<i2').tobytes())
