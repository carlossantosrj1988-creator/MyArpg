// Onde fica cada botão do HUD, em pixels do jogo. No canto do polegar, em fila:
//                    PEGAR
// VIDA  MANA  MOVIMENTO  ATAQUE
export const HUD_BUTTONS = Object.freeze({
  skills: { name: 'HABILIDADES', w: 44, h: 44 }, move: { name: 'MOVIMENTO', w: 38, h: 38 },
  life: { name: 'SERINGA DE VIDA', w: 42, h: 29 }, mana: { name: 'SERINGA DE MANA', w: 42, h: 29 },
  pick: { name: 'PEGAR', w: 78, h: 30 },
  items: { name: 'ITENS', w: 21, h: 20 }, status: { name: 'STATUS', w: 21, h: 20 },
  passives: { name: 'PASSIVAS', w: 21, h: 20 }, options: { name: 'OPÇÕES', w: 21, h: 20 }
});

// Habilidades de ligar (Piromante): em cima das seringas, do tamanho delas
export const FLAME_BUTTONS = Object.freeze({ flame1: Object.freeze({ name: 'HABILIDADE 2', w: 42, h: 29, over: 'mana' }), flame2: Object.freeze({ name: 'HABILIDADE 3', w: 42, h: 29, over: 'life' }) });

const ROWS = { hand: ['skills', 'move', 'mana', 'life'], icons: ['options', 'passives', 'status', 'items'] }; // da direita para a esquerda
const IDS = Object.keys(HUD_BUTTONS);
const EDGE = 8;
const GAP = 4;
const SMALLEST = { left: 0, top: 4, right: 355, bottom: 142 }; // celular pequeno, com as barras do navegador

// Quanto o meio de cada botão fica da direita, encostando um no outro. pick: a altura dele, acima do ataque.
// from: lugares que já valem; só se abre o que for preciso.
export function packButtons(sizeOf, from = {}) {
  const half = (id) => HUD_BUTTONS[id].w * sizeOf(id) / 200;
  const places = {};
  for (const row of Object.values(ROWS)) {
    let edge = 0; // onde o anterior termina
    row.forEach((id, i) => {
      const nearest = edge + (i ? GAP : 0) + half(id);
      places[id] = i ? Math.max(nearest, from[id] ?? 0) : nearest;
      edge = places[id] + half(id);
    });
  }
  const tall = (id) => HUD_BUTTONS[id].h * sizeOf(id) / 100;
  // PEGAR é largo e passa por cima do movimento também
  places.pick = Math.max(tall('skills'), tall('move'), from.pick ? from.pick - GAP : 0) + GAP;
  return places;
}

// area: { left, top, right, bottom } livre. sizeOf(id): tamanho em %. Sem places, ficam o mais juntos que dá.
export function layoutButtons({ left, top, right, bottom }, sizeOf, places = packButtons(sizeOf)) {
  const result = {};
  for (const id of IDS) {
    const scale = sizeOf(id) / 100;
    const w = HUD_BUTTONS[id].w * scale;
    const h = HUD_BUTTONS[id].h * scale;
    const x = id === 'pick' ? right - w : right - places[id] - w / 2;
    const y = ROWS.icons.includes(id) ? top : bottom - EDGE - h - (id === 'pick' ? places.pick : 0);
    result[id] = { scale, w, h, x, y };
  }
  for (const [id, { w, h, over }] of Object.entries(FLAME_BUTTONS)) {
    const spot = result[over];
    result[id] = { scale: spot.scale, w: w * spot.scale, h: h * spot.scale, x: spot.x, y: Math.min(spot.y, bottom - EDGE - spot.h) - GAP - h * spot.scale };
  }
  return { ...result, iconsLeft: Math.max(left, result.items.x) };
}

// Cabe até num celular pequeno, sem um botão em cima do outro?
export function buttonsFit(sizeOf, places) {
  const spots = layoutButtons(SMALLEST, sizeOf, places);
  const apart = (a, b) => a.x >= b.x + b.w || b.x >= a.x + a.w || a.y >= b.y + b.h || b.y >= a.y + a.h;
  return IDS.every((id, i) => spots[id].x >= 0 && spots[id].y >= 0 && IDS.slice(i + 1).every((other) => apart(spots[id], spots[other])));
}
