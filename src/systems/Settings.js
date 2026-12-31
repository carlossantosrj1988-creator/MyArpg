// Opções do aparelho, iguais para todos os registros. Volumes de 0 a 10.
const KEY = 'dimensoes-e-planos-opcoes';
export const NORMAL_VOLUME = 8; // neste volume o som sai como foi feito
const DEFAULTS = Object.freeze({ music: NORMAL_VOLUME, effects: NORMAL_VOLUME, numbers: true });
const listeners = new Set();

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
    const volume = (value, fallback) => (Number.isFinite(value) ? Math.min(10, Math.max(0, Math.round(value))) : fallback);
    return { music: volume(saved.music, DEFAULTS.music), effects: volume(saved.effects, DEFAULTS.effects), numbers: saved.numbers !== false };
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
export const volumeOf = (name) => settings[name] / NORMAL_VOLUME;
