import { PIXEL_CHARS, GLYPH_WIDTH, eachPixel } from '../title/pixelFont.js';
import { getPixelSize } from '../title/PixelScreen.js';

const HEIGHT = 12; // 3 de acento, 7 da letra e a sombra
const ROW = 16;

// A mesma letra em pixel das telas, para textos soltos no mapa. Branca, com a sombra preta; a cor entra por cima.
function ensureFont(scene) {
  if (scene.cache.bitmapFont.has('pixel')) return;
  const texture = scene.textures.createCanvas('pixel-font', ROW * GLYPH_WIDTH, Math.ceil(PIXEL_CHARS.length / ROW) * HEIGHT);
  const c = texture.getContext();
  [...PIXEL_CHARS].forEach((char, i) => {
    const x = i % ROW * GLYPH_WIDTH;
    const y = Math.floor(i / ROW) * HEIGHT + 3;
    for (const [offset, color] of [[1, '#000000'], [0, '#ffffff']]) {
      c.fillStyle = color;
      eachPixel(char, (column, row) => c.fillRect(x + column + offset, y + row + offset, 1, 1));
    }
  });
  texture.refresh();
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  scene.cache.bitmapFont.add('pixel', Phaser.GameObjects.RetroFont.Parse(scene, {
    image: 'pixel-font', width: GLYPH_WIDTH, height: HEIGHT, chars: PIXEL_CHARS, charsPerRow: ROW
  }));
}

export function pixelText(scene, x, y, value, color, size = 1) {
  ensureFont(scene);
  const { width, height } = scene.scale;
  return scene.add.bitmapText(Math.round(x), Math.round(y), 'pixel', value.toUpperCase())
    .setOrigin(0.5).setScale(getPixelSize(width, height) * size).setTint(Number.parseInt(color.slice(1), 16));
}
