import { cleanFilter } from '../items/itemFilter.js';
import { cleanPad } from './Gamepad.js';
import { cleanPadMap } from '../config/padActions.js';

// Opções do aparelho, iguais para todos os registros. Volumes de 0 a 10.
const KEY = 'dimensoes-e-planos-opcoes';
export const NORMAL_VOLUME = 8; // neste volume o som sai como foi feito
export const SIZE_LIMITS = Object.freeze({ minimum: 50, maximum: 160, step: 10 }); // tamanho dos botões, em %
const DEFAULTS = Object.freeze({ music: NORMAL_VOLUME, effects: NORMAL_VOLUME, numbers: true, criticals: true, hidden: Object.freeze([]), pad: null, padMap: cleanPadMap(null), sizes: Object.freeze({}) });
const listeners = new Set();

export const limitSize = (value) => Math.min(SIZE_LIMITS.maximum, Math.max(SIZE_LIMITS.minimum, Math.round(value)));

function readSizes(saved) {
  return Object.fromEntries(Object.entries(saved ?? {}).filter(([, value]) => Number.isFinite(value)).map(([id, value]) => [id, limitSize(value)]));
}

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
    const volume = (value, fallback) => (Number.isFinite(value) ? Math.min(10, Math.max(0, Math.round(value))) : fallback);
    return { music: volume(saved.music, DEFAULTS.music), effects: volume(saved.effects, DEFAULTS.effects), numbers: saved.numbers !== false, criticals: saved.criticals !== false, hidden: cleanFilter(saved.hidden), pad: cleanPad(saved.pad), padMap: cleanPadMap(saved.padMap), sizes: readSizes(saved.sizes) };
  } catch { return { ...DEFAULTS }; }
}

export const settings = read();
export function changeSetting(name, value) {
  settings[name] = value;
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* vale até fechar */ }
  for (const listener of listeners) listener(settings);
}
// Devolve a função que para de avisar
export function onSettings(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
// Botão sem ajuste fica em 100%
export const sizeOf = (id) => settings.sizes[id] ?? 100;
export const volumeOf = (name) => settings[name] / NORMAL_VOLUME;
