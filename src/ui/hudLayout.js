// Onde fica cada botão do HUD, em pixels do jogo. O lugar de cada um é fixo:
// mudar o tamanho de um não mexe em nenhum outro.
export const HUD_BUTTONS = Object.freeze({
  skills: { name: 'HABILIDADES', w: 44, h: 44 }, move: { name: 'MOVIMENTO', w: 38, h: 38 },
  life: { name: 'SERINGA DE VIDA', w: 42, h: 29 }, mana: { name: 'SERINGA DE MANA', w: 42, h: 29 },
  pick: { name: 'PEGAR', w: 78, h: 30 },
  items: { name: 'ITENS', w: 21, h: 20 }, status: { name: 'STATUS', w: 21, h: 20 },
  passives: { name: 'PASSIVAS', w: 21, h: 20 }, options: { name: 'OPÇÕES', w: 21, h: 20 }
});

// Quanto o ponto de apoio fica da direita (x) e de baixo ou de cima (y). grow: para que lado cresce a partir dele
// (1 = para a esquerda ou para cima, 0,5 = para os dois lados, 0 = para baixo).
const SPOTS = {
  skills: { x: 0, y: 8, growX: 1, growY: 1 }, move: { x: 75, y: 8, growX: 0.5, growY: 1 },
  life: { x: 0, y: 79, growX: 1, growY: 0.5 }, mana: { x: 75, y: 73, growX: 0.5, growY: 0.5 },
  pick: { x: 108, y: 8, growX: 1, growY: 1 },
  options: { x: 0, top: 0, growX: 1, growY: 0 }, passives: { x: 38, top: 0, growX: 0.5, growY: 0 },
  status: { x: 66, top: 0, growX: 0.5, growY: 0 }, items: { x: 94, top: 0, growX: 0.5, growY: 0 }
};

// area: { left, top, right, bottom } livre. sizeOf(id): tamanho em %
export function layoutButtons({ left, top, right, bottom }, sizeOf) {
  const result = {};
  for (const [id, spot] of Object.entries(SPOTS)) {
    const scale = sizeOf(id) / 100;
    const w = HUD_BUTTONS[id].w * scale;
    const h = HUD_BUTTONS[id].h * scale;
    const y = spot.top === undefined ? bottom - spot.y : top + spot.top;
    result[id] = { scale, w, h, x: right - spot.x - w * spot.growX, y: y - h * spot.growY };
  }
  return { ...result, iconsLeft: Math.max(left, result.items.x) };
}

const touching = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

// O botão cabe nesse tamanho sem encostar em outro?
export function buttonFits(id, sizeOf) {
  const spots = layoutButtons({ left: 0, top: 4, right: 395, bottom: 156 }, sizeOf); // a menor tela que atendemos
  const spot = spots[id];
  return spot.y >= 0 && Object.keys(SPOTS).every((other) => other === id || !touching(spot, spots[other]));
}
