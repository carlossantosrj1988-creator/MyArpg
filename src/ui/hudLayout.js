// Onde fica cada botão do HUD, em pixels do jogo. Mudou o tamanho de um, os vizinhos se ajeitam em volta.
export const HUD_BUTTONS = Object.freeze({
  skills: { name: 'HABILIDADES', w: 44, h: 44 }, move: { name: 'MOVIMENTO', w: 38, h: 38 },
  life: { name: 'SERINGA DE VIDA', w: 42, h: 29 }, mana: { name: 'SERINGA DE MANA', w: 42, h: 29 },
  pick: { name: 'PEGAR', w: 78, h: 30 },
  items: { name: 'ITENS', w: 21, h: 20 }, status: { name: 'STATUS', w: 21, h: 20 },
  passives: { name: 'PASSIVAS', w: 21, h: 20 }, options: { name: 'OPÇÕES', w: 21, h: 20 }
});
const GAP = 4;

// area: { left, top, right, bottom } livre. sizeOf(id): tamanho em %
export function layoutButtons({ left, top, right, bottom }, sizeOf) {
  const box = (id) => {
    const scale = sizeOf(id) / 100;
    return { scale, w: HUD_BUTTONS[id].w * scale, h: HUD_BUTTONS[id].h * scale };
  };
  const [skills, move, life, mana, pick] = ['skills', 'move', 'life', 'mana', 'pick'].map(box);
  const floor = bottom - 8;
  // Duas colunas no canto direito: cada uma tem a largura do maior dela
  const outer = Math.max(skills.w, life.w);
  const inner = Math.max(move.w, mana.w);
  const outerX = right - outer / 2;
  const innerX = right - outer - GAP - inner / 2;
  const put = (one, x, y) => Object.assign(one, { x: x - one.w / 2, y });
  put(skills, outerX, floor - skills.h);
  put(life, outerX, skills.y - GAP - life.h);
  put(move, innerX, floor - move.h);
  put(mana, innerX, move.y - GAP - mana.h);
  Object.assign(pick, { x: innerX - inner / 2 - GAP * 2 - pick.w, y: floor - pick.h });
  const result = { skills, move, life, mana, pick };
  let x = right;
  for (const id of ['options', 'passives', 'status', 'items']) {
    const one = box(id);
    x -= one.w;
    result[id] = Object.assign(one, { x, y: top });
    x -= 1;
  }
  return { ...result, iconsLeft: Math.max(left, x) };
}
