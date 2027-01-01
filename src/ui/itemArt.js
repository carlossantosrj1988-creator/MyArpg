// Desenhos originais em SVG: um ícone por tipo de item e o personagem da tela Itens.
import { getSupport } from '../config/supports.js';

const svg = (body) => `<svg viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;

const ICONS = {
  sword: '<path class="f" d="M40 5l3 0 0 3L20 32l-5-5z"/><path d="M11 25l12 12M16 32l-8 8"/><circle cx="7" cy="41" r="2.5"/>',
  knife: '<path class="f" d="M41 8c-2 10-9 17-19 21l-5-5C24 16 32 10 41 8z"/><path d="M14 21l13 13M19 28L8 40"/>',
  pistol: '<path class="f" d="M5 13h37v9H24l-2 5h-6l-3 14H6l3-16-4-3z"/><path d="M12 17h16M17 27c2 3 5 3 6-1"/>',
  rifle: '<path class="f" d="M2 25l9-6h20v7H20l-3 4-7 1-4 5-4-2z"/><path d="M31 21h15M18 15h11M22 26l2 9h5l-1-9M38 21v5"/>',
  wand: '<path d="M8 41L29 18" stroke-width="4"/><path class="f" d="M34 5l2.5 6.5L43 14l-6.500 2.500L34 23l-2.500-6.500L25 14l6.500-2.500z"/><path d="M42 24v5M39.500 26.500h5M20 8v4M18 10h4"/>',
  staff: '<path d="M10 45L30 17" stroke-width="3.500"/><circle class="f" cx="33" cy="12" r="6"/><path d="M25 16c-4-7 1-14 9-13M41 9c3 8-3 14-10 12"/>',
  sceptre: '<path d="M10 43l15-18" stroke-width="4"/><path class="f" d="M22 12l5 5 3-9 4 8 8-4-3 9 4 4-9 1-4 6-9-9z"/><path d="M20 26l5 5"/>',
  chest: '<path class="f" d="M15 6l9 5 9-5 10 7-4 10-4-2v21H13V21l-4 2-4-10z"/><path d="M24 11v31M15 26h18M16 34h16"/>',
  head: '<path class="f" d="M8 28C8 14 15 6 24 6s16 8 16 22v8l-8 6V28H16v14l-8-6z"/><path d="M24 6v22M8 22h32"/>',
  gloves: '<path class="f" d="M14 44V30L7 21l4-4 6 6V9h4v11h2V6h4v14h2V8h4v13h2v-9h4v18l-4 14z"/><path d="M14 37h21"/>',
  legs: '<path class="f" d="M12 5h24l3 38H27l-3-24-3 24H9z"/><path d="M12 12h24M11 30h10M27 30h10"/>',
  shield: '<path class="f" d="M24 4l17 6v13c0 10-7 17-17 21C14 40 7 33 7 23V10z"/><path d="M24 10v28M12 21h24"/>',
  ring: '<circle cx="24" cy="30" r="13" stroke-width="4"/><path class="f" d="M17 9l4-5h6l4 5-7 9z"/><path d="M17 9h14"/>',
  amulet: '<path d="M9 5c1 13 7 20 15 21 8-1 14-8 15-21"/><path class="f" d="M24 24l8 8-8 12-8-12z"/><path d="M16 32h16"/>',
  belt: '<path class="f" d="M3 17h42v14H3z"/><path d="M17 13h14v22H17zM24 24h9"/><path d="M8 24h2M38 24h2"/>'
};

// Moeda: um chip com um símbolo. Pedra: um cristal com o número do tier.
const CHIP = '<path class="f" d="M12 7h24l5 5v24l-5 5H12l-5-5V12z"/><path d="M15 7V3M24 7V3M33 7V3M15 45v-4M24 45v-4M33 45v-4M7 15H3M7 24H3M7 33H3M45 15h-4M45 24h-4M45 33h-4"/>';
const SYMBOLS = {
  spark: '<path d="M24 14v20M14 24h20M18 18l12 12M30 18L18 30"/>',
  restart: '<path d="M32 19a10 10 0 1 0 2 8M33 13v7h-7"/>',
  'extra-module': '<path d="M24 15v18M15 24h18"/>',
  upgrade: '<path d="M15 26l9-10 9 10M15 34l9-10 9 10"/>',
  overload: '<path d="M27 13l-10 13h7l-3 10 10-13h-7z"/>',
  format: '<circle cx="24" cy="24" r="10"/><path d="M17 31l14-14"/>',
  undo: '<path d="M20 15l-6 6 6 6M14 21h13a6 6 0 0 1 0 12h-7"/>',
  'short-circuit': '<path d="M13 24h5l3-8 6 16 3-8h5"/>',
  virus: '<circle cx="24" cy="24" r="6"/><path d="M24 18v-5M24 35v-5M18 24h-5M35 24h-5M20 20l-4-4M28 28l4 4M28 20l4-4M20 28l-4 4"/>',
  'pure-core': '<path d="M24 13l10 11-10 11-10-11z"/><circle cx="24" cy="24" r="2.5"/>',
  eraser: '<path d="M16 16l16 16M32 16L16 32"/>',
  reboot: '<path d="M31 17a10 10 0 1 1-14 0M24 11v12"/>',
  backup: '<path d="M14 14h17l3 3v17H14zM19 14v7h9v-7M19 34v-8h10v8"/>',
  continue: '<path d="M24 36c-7 0-10-5-9-10 1-4 4-5 4-10 5 2 6 5 6 8 2-1 2-3 2-4 4 3 6 6 6 9 0 4-3 7-9 7z"/>',
  calibrator: '<circle cx="24" cy="24" r="9"/><path d="M24 12v7M24 29v7M12 24h7M29 24h7"/>'
};
// Suporte: um cartucho. O desenho diz com o que ele combina: corpo a corpo, tiro, magia, criatura ou qualquer um
const CARTRIDGE = '<path class="f" d="M9 6h30v31l-4 6H13l-4-6z"/><path d="M15 43v-5M21 43v-5M27 43v-5M33 43v-5M14 6v4h20V6"/>';
const MARKS = {
  melee: '<path d="M31 15L19 29M16 25l7 7M19 29l-4 4"/>', projectile: '<path d="M14 24h17M25 17l7 7-7 7"/>',
  spell: '<path d="M24 14l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>', minion: '<circle cx="24" cy="21" r="6"/><path d="M15 33c2-5 16-5 18 0"/>',
  any: '<circle cx="24" cy="24" r="8"/><path d="M24 20v8M20 24h8"/>'
};
const getMark = ({ tags }) => MARKS[tags.includes('melee') ? 'melee' : tags.includes('minion') ? 'minion' : tags.includes('spell') || tags.includes('areaSpell') ? 'spell'
  : tags.includes('projectile') || tags.includes('wandAttack') ? 'projectile' : 'any'];
export const currencyIcon = ({ kind, id, tier }) => svg(kind === 'currency' ? CHIP + SYMBOLS[id] : kind === 'support' ? CARTRIDGE + getMark(getSupport(id))
  : `<path class="f" d="M24 4l14 12-4 22-10 7-10-7-4-22z"/><path d="M10 16l14 5 14-5M24 21v24"/><text x="24" y="19" text-anchor="middle">${tier}</text>`);

export const itemIcon = (item) => svg(ICONS[item] ?? '');
export const slotIcon = (slot) => itemIcon({ hand1: 'knife', hand2: 'shield', ring1: 'ring', ring2: 'ring' }[slot] ?? slot);

// Cada parte acende na cor do item vestido (data-part = espaço).
const WEAPON_SHAPES = {
  sword: '<path d="M37 132l6-4L22 22l-7-9-1 11z"/><path d="M28 134l20-5"/>',
  knife: '<path d="M37 130l6-2-7-40-7 8z"/>',
  pistol: '<path d="M44 140l-6-14H14v-9h32l3 20z"/>',
  rifle: '<path d="M50 140l-9-8L6 92l5-5 12 10 6-3 26 32z"/>',
  wand: '<path d="M38 132l4-2-14-46-4 1z"/><circle cx="25" cy="79" r="6"/>',
  staff: '<path d="M40 214l4 0-10-178-4 0z"/><circle cx="31" cy="27" r="10"/>',
  sceptre: '<path d="M37 134l5-2-9-44-5 1z"/><path d="M20 86l4-15 6 6 7-9 3 17z"/>',
  shield: '<path d="M22 104l24-8 0 34c-2 14-10 22-22 28-8-10-10-34-2-54z"/>'
};
const mirror = (shape) => `<g transform="translate(200 0) scale(-1 1)">${shape}</g>`;

export function heroArt(hand1, hand2) {
  return `<svg class="hero" viewBox="0 0 200 250" aria-hidden="true">
    <ellipse class="disc" cx="100" cy="228" rx="92" ry="18"/><ellipse class="disc in" cx="100" cy="228" rx="66" ry="12"/>
    <g class="body">
      <path class="cape" d="M72 62c-22 40-28 96-24 146l22-14 10 16 20-14 20 14 10-16 22 14c4-50-2-106-24-146z"/>
      <path data-part="legs" d="M76 134h48l8 84h-22l-10-62-10 62H68z"/>
      <path data-part="chest" d="M66 62l22-10h24l22 10-6 40 2 30H70l2-30z"/>
      <path class="line" d="M100 56v72M76 84c14 8 34 8 48 0"/>
      <path data-part="belt" d="M70 128h60v11H70z"/>
      <path class="arm" d="M66 62c-14 4-20 18-22 36l-4 22 12 3 8-26 10-16zM134 62c14 4 20 18 22 36l4 22-12 3-8-26-10-16z"/>
      <path data-part="gloves" d="M42 114l13 3-3 22-13-2zM158 114l-13 3 3 22 13-2z"/>
      <path data-part="amulet" d="M100 58l6 7-6 9-6-9z"/>
      <path data-part="head" d="M78 48c-4-26 6-42 22-44 16 2 26 18 22 44l-10 8H88z"/>
      <path class="face" d="M86 30c8-5 20-5 28 0v10c-4 8-24 8-28 0z"/><path class="eyes" d="M90 34l7 2M110 34l-7 2"/>
      <circle data-part="ring1" cx="45" cy="132" r="3.500"/><circle data-part="ring2" cx="155" cy="132" r="3.500"/>
      <g data-part="hand1">${WEAPON_SHAPES[hand1] ?? ''}</g>
      <g data-part="hand2">${WEAPON_SHAPES[hand2] ? mirror(WEAPON_SHAPES[hand2]) : ''}</g>
    </g>
  </svg>`;
}
