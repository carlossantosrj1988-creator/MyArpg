// Desenha a folha de um monstro: pose por pose e direção por direção. Roda no navegador, chamado por montar.mjs.
import { PlaneRenderer } from '../../src/title/PlaneRenderer.js';
import { BEACH_PROPS, MONSTER_SKINS, SKIN_FRAMES, SKIN_LINE } from '../../src/config/monsterSkins.js';
import { MODELS, PROP_MODELS } from './modelos.js';

const ANGLES = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => i * Math.PI / 4); // e, se, s, sw, w, nw, n, ne
window.drawSheet = async (skin) => {
  const three = await import('../../src/vendor/three.js');
  const { cell, states } = MONSTER_SKINS[skin];
  const view = MODELS[skin](three);
  const painter = new PlaneRenderer(three, { planes: [], hero: view, heroCell: { width: cell, height: cell } });
  painter.resize(1, 1, 0);
  const sheet = document.createElement('canvas');
  Object.assign(sheet, { width: cell * SKIN_LINE, height: cell * states.length * 8 * SKIN_FRAMES / SKIN_LINE });
  const context = sheet.getContext('2d');
  states.forEach((state, row) => ANGLES.forEach((angle, column) => {
    view.body.rotation.y = Math.PI / 2 - angle;
    for (let i = 0; i < SKIN_FRAMES; i++) {
      painter.render(state === 'walk' ? i / SKIN_FRAMES : i / (SKIN_FRAMES - 1), state);
      const at = (row * 8 + column) * SKIN_FRAMES + i;
      painter.copy(context, 0, at % SKIN_LINE * cell, Math.floor(at / SKIN_LINE) * cell);
    }
  }));
  painter.dispose();
  return sheet.toDataURL('image/png');
};
window.ready = true;

// O que fica em pé na praia, um do lado do outro, na ordem de BEACH_PROPS
window.drawProps = async () => {
  const three = await import('../../src/vendor/three.js');
  const { cell, names } = BEACH_PROPS;
  const sheet = document.createElement('canvas');
  Object.assign(sheet, { width: cell * names.length, height: cell });
  for (const [i, name] of names.entries()) {
    const painter = new PlaneRenderer(three, { planes: [], hero: PROP_MODELS[name](three), heroCell: { width: cell, height: cell } });
    painter.resize(1, 1, 0); painter.render(0);
    painter.copy(sheet.getContext('2d'), 0, i * cell, 0);
    painter.dispose();
  }
  return sheet.toDataURL('image/png');
};
