import { N } from './paint.js';
import { COINS } from './coins.js';
import { BOOKS } from './books.js';
import { stone } from './stones.js';
import { WEAPONS } from './weapons.js';
import { SHIELDS } from './shields.js';
import { JEWELS } from './jewels.js';
import { armour } from './armour.js';

// Desenhos em pixel dos itens, feitos por código. Cada um é pintado uma vez, na primeira vez que aparece.
const pictures = new Map();
function toCanvas(key, make) {
  if (!pictures.has(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = N;
    const context = canvas.getContext('2d');
    const image = context.createImageData(N, N);
    make().render(image.data, N, 0, 0);
    context.putImageData(image, 0, 0);
    pictures.set(key, canvas);
  }
  return pictures.get(key);
}
const urls = new Map();
function toUrl(key, make) {
  if (!urls.has(key)) urls.set(key, toCanvas(key, make).toDataURL());
  return urls.get(key);
}
const img = (key, make) => `<img class="px" src="${toUrl(key, make)}" alt="" draggable="false">`;

const pixels = new Map();
// Os pontos do corpo do desenho, sem contorno nem brilho: para a arma na mão
export function getPixels(base) {
  if (!pixels.has(base.id)) pixels.set(base.id, getPainter(base)().px);
  return pixels.get(base.id);
}

// O desenho de uma base de item (config/items/bases.js)
export const getPainter = ({ name, category, theme, family, item }) => (category === 'armour' ? () => armour(theme, family, item) : WEAPONS[name] ?? SHIELDS[name] ?? JEWELS[name]);
export const itemPicture = (base) => img(`item:${base.id}`, getPainter(base));

// A pedra como imagem de 32 x 32, para as telas em pixel
export const stoneCanvas = ({ id, tier }) => toCanvas(`stone:${id}:${tier}`, () => stone(id, tier));

// entry: { kind, id, tier } da bolsa
export function currencyIcon({ kind, id, tier }) {
  if (kind === 'stone') return img(`stone:${id}:${tier}`, () => stone(id, tier));
  return kind === 'support' ? img(`support:${id}`, BOOKS[id]) : img(`currency:${id}`, COINS[id]);
}
