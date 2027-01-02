import { padControl } from '../systems/PadControl.js';
import { DomPad } from './padHandlers.js';
import { EQUIPMENT_SLOTS, ITEM_TYPE_NAMES, ATTRIBUTE_NAMES } from '../config/items/slots.js';
import { generateItem, getItemBase, getBaseTier } from '../items/generateItem.js';
import { canCraft, craft, isCraftingCurrency } from '../items/crafting.js';
import { AFFIX_LIMITS } from '../config/items/dropWeights.js';
import { CURRENCY_TYPES } from '../config/currency.js';
import { getItemName, getLocalStats, describeMod, getModTag, formatNumber, RARITY_NAMES } from '../items/itemStats.js';
import { CHARACTER_SKILLS } from '../config/skills.js';
import { SUPPORT_GEMS, SUPPORT_RARITIES, SUPPORT_TAGS, getSupport } from '../config/supports.js';
import { describeDrop } from '../systems/CurrencySystem.js';
import { describeStoneMod, getStonePay, hasStoneMods, rollStone } from '../items/stoneMods.js';
import { PHASE_STONE_MAX_TIER, STONE_TOP_TIER, STONE_TYPES } from '../config/phaseStones.js';
import { STONES_PER_TIER, STONES_TO_COMBINE, makeStone } from '../systems/PhaseStoneSystem.js';
import { currencyIcon, itemPicture } from './icons/index.js';
import { slotIcon } from './itemArt.js';
import { HeroFigure } from './HeroFigure.js';
import { PlaceArt } from './PlaceArt.js';
import { ExtraLives } from '../systems/ExtraLives.js';
import { MONSTER_MODS } from '../config/monsterMods.js';
import { compareItems, getItemLines } from './itemCompare.js';
import { previewEquip, getSheet, diffSheets } from '../systems/equipPreview.js';

// Tela Itens: mochila de um lado, personagem no meio e equipamento do outro.
// Tocar num item troca o personagem pela descrição dele.
// Teste: chama um inimigo de cada tipo, um por toque
const CALLS = [
  ['Incomum', { category: 'magic' }], ['Raro', { category: 'rare' }], ['Boss extra', { bossId: 'foreman' }],
  ['Boss da fase', { bossId: 'bloated', stageBoss: true }], ['Uber', { bossId: 'sunset' }]
];
const TITLES = { equip: 'EQUIPAR', craft: 'OFICINA', chest: 'BAÚ', stage: 'ITENS' };
// Os espaços, um lado e o outro do personagem. Como no PoE: uma arma de cada lado, em cima, e um anel de cada lado, embaixo
const DOLL = [['hand1', 'head', 'chest', 'gloves', 'ring1'], ['hand2', 'amulet', 'belt', 'legs', 'ring2']];
const PLACES = { craft: 'forge', chest: 'vault' }; // o cenário de cada tela. Nas outras, o lugar em que ele está
const BAG_COLUMNS = 4;
const TWICE = 600; // ms entre os dois toques que identificam ou equipam
const DETAILS = ['range', 'evasionMelee', 'evasionProjectile', 'evasionArea']; // com o resto dos OUTROS, ficam para a tela de Status
const TEST_MODS = MONSTER_MODS.filter(({ waits, needs }) => !waits && needs !== 'area').sort((a, b) => a.name.localeCompare(b.name));
const TEST_DROPS = [1, 3, 10, 50];
const DAMAGE_NAMES = { physical: 'físico', fire: 'de fogo', cold: 'de gelo', lightning: 'de raio', chaos: 'de caos' };
const DEFENCE_NAMES = { defense: 'Defesa', evasion: 'Evasão', shield: 'Escudo' };
const SLOT_NAMES = Object.fromEntries(EQUIPMENT_SLOTS.map(({ id, name }) => [id, name]));

// "MODS 3 DE 4": o bônus da base fica fora da conta. Só o Vírus passa do limite
const countMods = ({ rarity, affixes }) => {
  const most = Object.values(AFFIX_LIMITS[rarity] ?? {}).reduce((total, value) => total + value, 0);
  return most ? `MODS ${affixes.length} DE ${most}${affixes.length > most ? ', UM DO VÍRUS' : ''}` : '';
};

const line = (label, value, changed) => `<li><span>${label}</span><b class="${changed ? 'changed' : ''}">${value}</b></li>`;

function statLines(item) {
  const { stats, changed } = getLocalStats(item);
  const lines = [];
  if (stats.damage) {
    lines.push(line('Dano por segundo', formatNumber(stats.dps), false));
    for (const [type, [min, max]] of Object.entries(stats.damage)) {
      lines.push(line(`Dano ${DAMAGE_NAMES[type]}`, `${min}–${max}`, type !== 'physical' || changed.damage));
    }
    lines.push(line('Ataques por segundo', formatNumber(stats.attacksPerSecond), changed.attacksPerSecond));
    lines.push(line('Chance de crítico', `${formatNumber(stats.criticalChance)}%`, changed.criticalChance));
    lines.push(line('Dano crítico', `x${stats.criticalMultiplier}`, changed.criticalMultiplier));
  }
  for (const [stat, label] of Object.entries(DEFENCE_NAMES)) {
    if (stats[stat] !== undefined) lines.push(line(label, stats[stat], changed[stat]));
  }
  if (stats.block) lines.push(line('Bloqueio', `${stats.block}%`, changed.block));
  if (stats.aura) lines.push(line('Aura', stats.aura, changed.aura));
  return lines.join('');
}

export class ItemsPanel {
  // stash: só na base. Sem ele (dentro da fase), dá para olhar e jogar fora, e mais nada.
  constructor(scene, game, onClose, { stash = null, stoneStash = null } = {}) {
    this.game = game;
    this.main = game;
    this.stash = stash;
    this.stones = game.stones;
    this.stoneStash = stoneStash;
    this.tier = 1; // tier aberto no baú de pedras
    this.mode = stash ? 'equip' : 'stage';
    this.inventory = game.inventory;
    this.equipment = game.equipment;
    this.onClose = onClose;
    this.visible = false;
    this.selected = null;
    this.message = '';
    this.target = null; // espaço com que o item escolhido está sendo comparado
    this.figure = new HeroFigure();
    this.place = new PlaceArt();
    this.crafting = null; // id da moeda escolhida, ou '' com a bancada aberta e nada escolhido

    this.root = document.createElement('div');
    this.root.className = 'items-panel';
    this.root.hidden = true;
    this.root.innerHTML = `
      <header><h2>ITENS</h2><p></p><button type="button" class="it-who" data-do="who" hidden></button><button type="button" class="st-close" data-do="close" aria-label="Fechar">✕</button></header>
      <section class="it-side it-bag"><div class="it-tabs"><button type="button" data-do="tab" data-slot="items">MOCHILA <b></b></button><button type="button" data-do="tab" data-slot="stones">PEDRAS <b></b></button><button type="button" data-do="tab" data-slot="currency">MOEDAS</button><button type="button" data-do="tab" data-slot="supports">SUPORTES</button></div><div class="it-scroll"></div></section>
      <section class="it-stage"></section>
      <section class="it-side it-gear"><h3></h3><div class="it-scroll"></div></section>`;
    this.root.prepend(this.place.canvas);
    const find = (selector) => this.root.querySelector(selector);
    this.title = find('header h2');
    this.sideTitle = find('.it-gear h3');
    this.note = find('header p');
    this.who = find('.it-who');
    [this.count, this.stoneCount] = this.root.querySelectorAll('.it-tabs b');
    this.tabs = [...this.root.querySelectorAll('.it-tabs button')];
    this.tab = 'items';
    this.bag = find('.it-bag .it-scroll');
    this.gear = find('.it-gear .it-scroll');
    this.stage = find('.it-stage');

    for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel',
      'mousedown', 'mousemove', 'mouseup', 'pointerdown', 'pointerup']) {
      this.root.addEventListener(type, (event) => event.stopPropagation(), { passive: true });
    }
    this.root.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (button && !button.disabled) this.press(button.dataset);
    });
    document.getElementById('game').appendChild(this.root);
    padControl.add(this.root, new DomPad(this.root, { turn: (side, delta) => this.figure.turnBy(side, delta), cancel: () => { if (this.selected) this.press({ do: 'back' }); else this.hide(); }, side: (step) => this.tabs[(this.tabs.findIndex((tab) => tab.dataset.slot === this.tab) + step + this.tabs.length) % this.tabs.length].click() }));
    scene.events.once('shutdown', () => { this.figure.stop(); this.place.stop(); this.root.remove(); });
  }

  press({ do: action, index, slot }) {
    const item = this.selected;
    const wasConfirming = this.confirming;
    this.confirming = false;
    this.message = '';
    if (action === 'close') return this.hide();
    if (action === 'who') this.look(!this.game.twin?.getView || this.game === this.main);
    if (action === 'revive' && !this.game.twin.revive()) this.message = 'Você não tem um Continue.';
    if (action === 'bag') this.tap(this.inventory.items[index]);
    if (action === 'gear') { if (this.fits.includes(slot)) { if (this.stash) this.wear(item, slot); else this.target = slot; } else if (this.equipment.slots[slot]) this.select(this.equipment.slots[slot]); }
    if (action === 'stash') this.tap(this.stash.items[index]);
    if (action === 'stone') this.select(this.stones.items[index]);
    if (action === 'tier') { this.tier = Number(index); this.select(null); }
    if (action === 'kept') this.select(this.stoneStash.getTier(this.tier)[index]);
    if (action === 'keep') { if (this.stoneStash.store(item)) this.select(null); else this.message = `O T${item.tier} do baú está cheio.`; }
    if (action === 'keep-all') { const left = this.stoneStash.storeAll(); this.select(null); this.message = left ? `${left} não couberam: o tier delas está cheio.` : ''; }
    if (action === 'bring') { if (this.stoneStash.take(item)) this.select(null); else this.message = 'Você já carrega 20 pedras.'; }
    if (action === 'combine') { const made = this.stones.combine(item); if (made) { this.select(made); this.flash = true; this.message = `Virou ${describeDrop(made).name}.`; } }
    if (action === 'store') { this.stash.store(item); this.select(null); }
    if (action === 'take') { if (this.stash.take(item)) this.select(null); else this.message = 'Mochila cheia.'; }
    if (action === 'back') this.select(null);
    if (action === 'tab') { this.tab = slot; this.select(null); this.bag.scrollTop = 0; }
    if (action === 'currency') this.select(this.shown[index]);
    if (action === 'socket') this.select({ kind: 'support', id: this.game.supports.slots[index], slot: Number(index) });
    if (action === 'put') { const done = this.game.supports.equip(item.id, Number(index)); this.report(done); if (done.ok) { this.select({ kind: 'support', id: item.id, slot: Number(index) }); this.bag.scrollTop = 0; } }
    if (action === 'pull') { this.game.supports.unequip(item.slot); this.select(null); }
    if (action === 'unequip') this.report(this.equipment.unequip(this.equipment.getSlotOf(item)));
    if (action === 'craft') this.crafting = this.crafting === null ? '' : null;
    if (action === 'coin') this.crafting = slot;
    if (action === 'use') this.useCoin(item);
    if (action === 'discard') {
      if (wasConfirming) { if (item.kind === 'stone') this.stones.remove(item); else this.inventory.remove(item); this.select(null); } else this.confirming = true;
    }
    if (action === 'life') {
      if (!this.main.lives.use(item.id, this.main.currency)) this.message = 'Você não tem essa moeda.';
      else { this.message = `Vida extra: ${describeDrop(item).name}.`; if (!this.main.currency.get(item)) this.select(null); }
    }
    if (action === 'drops') this.game.dropMultiplier = TEST_DROPS[(TEST_DROPS.indexOf(this.game.dropMultiplier) + 1) % TEST_DROPS.length];
    if (action === 'call') {
      const [name, options] = CALLS[index];
      this.testMod = this.root.querySelector('.it-mod')?.value ?? '';
      this.game.enemySystem.call({ ...options, first: this.testMod ? [this.testMod] : [] });
      this.message = `${name} chegou.`;
    }
    if (action === 'give') this.give(Number(index));
    this.render();
  }

  // Um toque escolhe. O segundo, na base: o que não foi identificado se revela, e o identificado vai para o corpo
  tap(item) {
    const now = performance.now();
    const again = item && item === this.selected;
    const quick = item === this.tapped?.item && now - this.tapped.at < TWICE;
    this.tapped = { item, at: now };
    if (again && this.stash && !item.identified) { item.identified = true; this.tapped = null; this.selected = null; this.select(item); this.flash = true; return; }
    if (again && quick && this.stash && this.mode === 'equip' && this.target) { this.wear(item, this.target); return; }
    this.select(item);
  }

  // Veste e fecha a descrição; se não der, diz por quê
  wear(item, slot) {
    if (!item.identified) { this.message = 'Toque duas vezes nele para identificar.'; return; }
    const done = this.equipment.equip(item, slot);
    this.report(done);
    if (done.ok) { this.select(null); this.tapped = null; }
  }

  // Você ou o irmão (ascendência Irmãos de Combate): troca quem a tela mostra e veste
  look(atTwin) {
    const { twin } = this.main;
    twin?.refresh();
    this.game = atTwin && twin?.enabled ? { ...this.main.twin.getView(), enemySystem: this.main.enemySystem } : this.main;
    this.equipment = this.game.equipment;
    this.select(null);
  }

  // Personagem no meio com os espaços em volta: na base, ao equipar, e dentro da fase
  get doll() { return this.mode === 'equip' || this.mode === 'stage'; }

  // Os espaços em que o item escolhido pode entrar
  get fits() {
    const { selected } = this;
    return this.doll && selected && !selected.kind && !this.equipment.getSlotOf(selected) ? this.equipment.getSlotsFor(selected) : [];
  }

  // Tocar de novo no mesmo item fecha a descrição.
  select(item) {
    this.selected = item === this.selected ? null : item ?? null;
    if (this.mode === 'chest' && this.selected?.kind === 'stone') this.tier = this.selected.tier; // mostra onde ela vai ficar
    this.target = this.fits.find((slot) => !this.equipment.slots[slot] && !this.equipment.isBlocked(slot)) ?? this.fits[0] ?? null;
    // Na oficina, tocar no item já abre as moedas
    const bench = this.mode === 'craft' && this.selected && !this.selected.kind && this.selected.identified;
    this.crafting = bench ? this.crafting ?? '' : this.selected ? this.crafting : null;
    if (this.selected?.kind || (this.selected && !this.selected.identified)) this.crafting = null;
    if (this.mode === 'craft' && this.selected?.kind === 'stone' && hasStoneMods(this.selected)) this.crafting = ''; // a pedra também recebe moeda
    this.stage.scrollTop = 0;
  }

  report({ ok, reason }) { if (!ok) this.message = reason; }

  // Só para teste: os itens dados seguem o nível da fase
  getTestLevel() { return this.game.enemySystem.level; }

  useCoin(item) {
    const coin = { kind: 'currency', id: this.crafting };
    if (!this.game.currency.get(coin) || !canCraft(item, coin.id)) return;
    this.game.currency.spend(coin);
    this.message = craft(item, coin.id);
    this.flash = true;
    this.equipment.refresh(); // o item pode estar vestido
  }

  give(amount) {
    for (const { id } of CURRENCY_TYPES) this.game.currency.add({ kind: 'currency', id }, amount);
    for (const { id } of SUPPORT_GEMS) if (!this.game.currency.get({ kind: 'support', id })) this.game.currency.add({ kind: 'support', id });
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const same = { id: 'phase', tier: 1 + Math.floor(Math.random() * 19) }; // 3 iguais, para testar a oficina
    const loose = Array.from({ length: 2 }, () => ({ id: pick(STONE_TYPES).id, tier: 1 + Math.floor(Math.random() * PHASE_STONE_MAX_TIER) }));
    for (const stone of [same, same, same, ...loose].map(makeStone)) this.stones.add(hasStoneMods(stone) ? rollStone(stone, pick(['normal', 'magic', 'rare'])) : stone);
    for (let i = 0; i < amount; i++) {
      const item = generateItem({ monsterLevel: this.getTestLevel(), monsterCategory: 'rare' });
      if (!this.inventory.add(item)) { this.message = 'Mochila cheia.'; break; }
    }
  }

  tile(item, attributes, label = '') {
    const base = getItemBase(item);
    const usable = this.equipment.getSlotOf(item) ? this.equipment.isActive(item) : !this.equipment.getMissing(item).length;
    return `<button type="button" class="it-tile ${item.rarity} ${item === this.selected ? 'on' : ''} ${usable ? '' : 'locked'}" ${attributes}>` +
      `<i>${itemPicture(base)}${item.identified ? '' : '<em>?</em>'}</i>${label}</button>`;
  }

  buildBag() {
    const { items, capacity } = this.inventory;
    return Array.from({ length: capacity }, (_, index) => items[index]
      ? this.tile(items[index], `data-do="bag" data-index="${index}" aria-label="${getItemName(items[index])}"`)
      : '<span class="it-tile empty"></span>').join('');
  }

  stoneTile(stone, attributes) {
    return `<button type="button" class="it-tile stone ${stone.rarity} ${stone === this.selected ? 'on' : ''}" ${attributes} aria-label="${describeDrop(stone).name}"><i>${currencyIcon(stone)}</i><b>T${stone.tier}</b></button>`;
  }

  // Um espaço por pedra
  stoneGrid(stones, capacity, action) {
    return Array.from({ length: Math.max(capacity, stones.length) }, (_, index) => stones[index]
      ? this.stoneTile(stones[index], `data-do="${action}" data-index="${index}"`) : '<span class="it-tile empty"></span>').join('');
  }

  // Baú de pedras: todos os tiers em cima, e o que tem no tier aberto ao lado
  buildTiers() {
    const cells = Array.from({ length: STONE_TOP_TIER }, (_, i) => {
      const amount = this.stoneStash.getTier(i + 1).length;
      const state = [i + 1 === this.tier ? 'on' : '', amount ? '' : 'none', amount >= STONES_PER_TIER ? 'full' : ''].join(' ');
      return `<button type="button" class="it-tier ${state}" data-do="tier" data-index="${i + 1}" aria-label="Tier ${i + 1}: ${amount} de ${STONES_PER_TIER}">${currencyIcon({ kind: 'stone', id: 'phase', tier: i + 1 })}<b>T${i + 1}</b><small>${amount}</small></button>`;
    }).join('');
    return `<div class="it-tiers">${cells}</div><div class="it-actions"><button type="button" class="main" data-do="keep-all" ${this.stones.items.length ? '' : 'disabled'}>GUARDAR TODAS</button></div>`;
  }

  buildStoneCard(stone) {
    const kept = this.stoneStash?.has(stone);
    const discard = `<button type="button" class="danger" data-do="discard">${this.confirming ? 'CONFIRMA?' : 'JOGAR FORA'}</button>`;
    const flash = this.flash ? 'flash' : '';
    this.flash = false;
    const actions = kept ? '<button type="button" class="main" data-do="bring">PEGAR</button>'
      : this.mode === 'chest' ? `<button type="button" class="main" data-do="keep">GUARDAR</button>${discard}`
        : this.mode === 'craft' ? this.crafting !== null ? this.buildBench(stone, true) : '' : discard;
    const pay = getStonePay(stone);
    const paid = [['raridade', pay.rarity], ['quantidade', pay.quantity]].filter(([, value]) => value)
      .map(([name, value]) => `+${formatNumber(value)}% ${name}`).join(' · ');
    const mods = stone.affixes.map((mod) => `<li><small>${getModTag(mod)}</small>${describeStoneMod(mod)}</li>`).join('');
    return `<article class="it-card coin stone ${stone.rarity} ${stone.corrupted ? 'corrupted' : ''} ${flash}">
        <button type="button" class="it-back" data-do="back" aria-label="Voltar">‹</button>
        <div class="it-stone">${currencyIcon(stone)}<div><h4>${describeDrop(stone).name}</h4>
        <p class="type">${{ normal: 'Normal', magic: 'Mágica', rare: 'Rara' }[stone.rarity]} · ${hasStoneMods(stone) ? `nível dos monstros +${stone.tier}` : 'usada no modo dela'}</p></div></div>
        ${paid ? `<ul class="implicits"><li>${paid}</li></ul>` : ''}${mods ? `<ul class="mods">${mods}</ul>` : ''}
        ${stone.corrupted ? '<p class="infected">INFECTADA: não aceita mais moedas</p>' : ''}</article>${actions ? `<div class="it-actions ${this.mode === 'craft' ? 'bench tight' : ''}">${actions}</div>` : ''}`;
  }

  // Oficina: 3 iguais viram 1 do tier seguinte. Só vale o que o personagem carrega
  buildCombine(stone) {
    if (!stone) {
      const ready = this.stones.listCombinable();
      return ready.length ? `<h4 class="it-label">DÁ PARA COMBINAR</h4>${ready.map((one) =>
        `<button type="button" class="it-coin stone" data-do="stone" data-index="${this.stones.items.indexOf(one)}">${currencyIcon(one)}<span>${describeDrop(one).name}</span><b>${this.stones.getEqual(one).length}</b></button>`).join('')}`
        : `<p class="it-none">${this.stones.items.length ? `Junte ${STONES_TO_COMBINE} pedras iguais para fazer 1 do tier seguinte.` : 'Você não está carregando pedras. Pegue no baú as que quer trabalhar.'}</p>`;
    }
    const last = stone.tier >= PHASE_STONE_MAX_TIER;
    const equal = this.stones.getEqual(stone);
    const inputs = Array.from({ length: STONES_TO_COMBINE }, (_, i) => `<span class="${equal[i] ? '' : 'lack'}">${currencyIcon(stone)}</span>`).join('');
    const next = { kind: 'stone', id: stone.id, tier: stone.tier + 1 };
    return last ? '<p class="it-none">Daqui não sobe combinando. A T21 só nasce do Vírus.</p>' : `<div class="it-merge"><div>${inputs}<em>▸</em><span class="out">${currencyIcon(next)}</span></div>
        <h4>${describeDrop(next).name}</h4><p>Você tem ${equal.length} de ${STONES_TO_COMBINE}</p></div>
      <div class="it-actions"><button type="button" class="main" data-do="combine" ${this.stones.canCombine(stone) ? '' : 'disabled'}>COMBINAR</button></div>`;
  }

  // Empilha: uma linha por moeda
  buildCurrency() {
    const before = this.selected?.kind && `${this.selected.kind}${this.selected.id}${this.selected.tier}`;
    this.shown = this.game.currency.list();
    if (!this.shown.length) return '<p class="it-none">Nenhuma moeda ainda.</p>';
    return this.shown.map((entry, index) => {
      const on = `${entry.kind}${entry.id}${entry.tier}` === before;
      return `<button type="button" class="it-coin ${entry.kind} ${on ? 'on' : ''}" data-do="currency" data-index="${index}">` +
        `${currencyIcon(entry)}<span>${describeDrop(entry).name}</span><b>${entry.amount}</b></button>`;
    }).join('');
  }

  // Em cima, os 2 espaços da habilidade; embaixo, os soltos
  buildSupports() {
    const { supports, currency, attacks } = this.game;
    this.shown = currency.listSupports();
    const now = attacks.getAttacks();
    const { selected } = this;
    const on = (entry) => selected?.kind === 'support' && selected.id === entry.id && selected.slot === entry.slot ? 'on' : '';
    const row = (entry, action, index, note, amount = '') => {
      const gem = getSupport(entry.id);
      return `<button type="button" class="it-coin support ${gem.rarity} ${on(entry)}" data-do="${action}" data-index="${index}">` +
        `${currencyIcon(entry)}<span>${gem.name}${note ? `<small>${note}</small>` : ''}</span>${amount ? `<b>${amount}</b>` : ''}</button>`;
    };
    const sockets = supports.slots.map((id, slot) => id
      ? row({ kind: 'support', id, slot }, 'socket', slot, supports.getMissing(id, now) ? 'NÃO ESTÁ VALENDO' : 'VALENDO')
      : `<div class="it-coin support none"><span>Espaço ${slot + 1}<small>VAZIO</small></span></div>`).join('');
    const loose = this.shown.map((entry, index) => row(entry, 'currency', index, getSupport(entry.id).ready ? '' : 'AINDA SEM EFEITO', entry.amount)).join('');
    return `<h4 class="it-label">${CHARACTER_SKILLS[supports.skill]?.name ?? 'NENHUMA HABILIDADE'}</h4>${sockets}<h4 class="it-label">GUARDADOS</h4>${loose || '<p class="it-none">Nenhum ainda. Eles caem dos monstros.</p>'}`;
  }

  buildSupportCard(entry) {
    const gem = getSupport(entry.id);
    const { supports, currency, attacks } = this.game;
    const missing = supports.getMissing(gem.id, attacks.getAttacks());
    const inside = entry.slot !== undefined;
    const actions = !this.stash ? '<small>Só dá para trocar na base</small>'
      : inside ? '<button type="button" data-do="pull">TIRAR</button>'
        : supports.slots.map((id, slot) => `<button type="button" class="main" data-do="put" data-index="${slot}">${id ? 'TROCAR' : 'ESPAÇO'} ${slot + 1}</button>`).join('');
    return `<article class="it-card coin support ${gem.rarity}">
        <button type="button" class="it-back" data-do="back" aria-label="Voltar ao personagem">‹</button>
        <div class="it-big">${currencyIcon(entry)}</div><h4>${gem.name}</h4>
        <p class="type">Suporte · ${SUPPORT_RARITIES[gem.rarity].name} · ${inside ? `espaço ${entry.slot + 1}` : `você tem ${currency.get(entry)}`}</p>
        <p class="what">${gem.text}.</p>
        ${missing ? `<p class="unknown">${missing}</p>` : ''}
        <p class="type">${gem.tags.length ? gem.tags.map((tag) => SUPPORT_TAGS[tag]).join(' · ') : 'Qualquer habilidade'}</p>
        <p class="type">No PoE: ${gem.poe}</p></article>
      <div class="it-actions">${actions}</div>`;
  }

  buildCoinCard(entry) {
    if (entry.kind === 'support') return this.buildSupportCard(entry);
    if (entry.kind === 'stone') return this.buildStoneCard(entry);
    const { name, description } = describeDrop(entry);
    const life = entry.kind === 'currency' && ExtraLives.isLife(entry.id);
    const use = life ? `<div class="it-actions"><button type="button" class="main" data-do="life">USAR: +1 VIDA</button></div>` : '';
    return `<article class="it-card coin ${entry.kind}">
      <button type="button" class="it-back" data-do="back" aria-label="Voltar ao personagem">‹</button>
      <div class="it-big">${currencyIcon(entry)}</div><h4>${name}</h4>
      <p class="type">Você tem ${entry.kind === 'currency' ? this.game.currency.get(entry) : entry.amount}${life ? ` · no personagem: ${this.main.lives.amounts[entry.id]}` : ''}</p><p class="what">${description}.</p>
      ${entry.kind === 'currency' ? `<p class="type">${life ? 'Usada, vira um rostinho do lado da barra de vida.' : isCraftingCurrency(entry.id) ? 'Para usar: toque num item e depois em MOEDAS.' : entry.id === 'undo' ? 'Usada ao tirar ou trocar um ponto de passiva ou de habilidade.' : 'Aparece para usar na hora em que você cai.'}</p>` : ''}</article>${use}`;
  }

  buildGear() {
    return EQUIPMENT_SLOTS.map(({ id, name }) => {
      const item = this.equipment.slots[id];
      if (item) return this.tile(item, `data-do="gear" data-slot="${id}"`, `<span><small>${name}</small>${getItemName(item)}</span>`);
      const text = this.equipment.isBlocked(id) ? 'Arma de 2 mãos' : 'Vazio';
      return `<div class="it-tile empty"><i>${slotIcon(id)}</i><span><small>${name}</small>${text}</span></div>`;
    }).join('');
  }

  buildStash() {
    if (!this.stash.items.length) return '<p class="it-none">Vazio. Toque num item da mochila e em GUARDAR.</p>';
    return this.stash.items.map((item, index) =>
      this.tile(item, `data-do="stash" data-index="${index}"`, `<span><small>${ITEM_TYPE_NAMES[getItemBase(item).item]}</small>${getItemName(item)}</span>`)).join('');
  }

  // Os mods da pedra usada nesta fase
  buildStageMods() {
    const { stone, pay } = this.main.stageMods ?? {};
    if (!stone?.affixes.length) return '';
    return `<h4 class="it-label">PEDRA T${stone.tier} DESTA FASE</h4><ul class="it-sheet stage"><li><span>Raridade e quantidade</span><b>+${formatNumber(pay.rarity)}% · +${formatNumber(pay.quantity)}%</b></li>${stone.affixes.map((mod) => `<li><span>${describeStoneMod(mod)}</span></li>`).join('')}</ul>`;
  }

  // O que os testes da arena fazem
  buildTests() {
    if (this.stash || this.game !== this.main) return '';
    return `<div class="it-actions test"><small>TESTE</small>
        <button type="button" data-do="drops">Drop x${this.game.dropMultiplier}</button>
        <button type="button" data-do="give" data-index="5">+5 de tudo</button>
        <small class="row">CHAMAR INIMIGO</small>
        <select class="it-mod" aria-label="Modificador que vem com certeza"><option value="">Modificador sorteado</option>${TEST_MODS.map(({ id, name }) => `<option value="${id}"${id === this.testMod ? ' selected' : ''}>${name}</option>`).join('')}</select>
        ${CALLS.map(([name], index) => `<button type="button" data-do="call" data-index="${index}">${name}</button>`).join('')}
      </div>`;
  }

  // Oficina e baú: só o personagem e os números principais
  buildHero() {
    const { stats } = this.game.player;
    const show = (value) => formatNumber(Math.round(value * 10) / 10);
    const numbers = [['VIDA', show(stats.life.maxHp)], ['DANO/S', show(this.game.attacks.getDps())],
      ['DEFESA', `${show(stats.values.effectiveDefense)}%`], ['EVASÃO', `${show(stats.values.effectiveEvasion)}%`]];
    return `<div class="it-hero"><div class="it-body"></div><p>NÍVEL <b>${stats.level}</b></p>
        <dl>${numbers.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl></div>`;
  }

  // O personagem com os 10 espaços em volta. preview: como ele ficaria com o item escolhido
  buildDoll(preview) {
    const { fits, equipment } = this;
    const cell = (id) => {
      const item = equipment.slots[id];
      const fit = fits.includes(id);
      const state = [fit ? 'fits' : '', id === this.target ? 'target' : '', item && !equipment.isActive(item) ? 'broken' : '',
        item && preview?.broken.includes(item) ? 'will-break' : '', item && preview?.out.includes(item) && id !== this.target ? 'leaves' : ''].join(' ');
      const attributes = `data-do="gear" data-slot="${id}" aria-label="${SLOT_NAMES[id]}${item ? `: ${getItemName(item)}` : ''}"`;
      const body = item ? this.tile(item, attributes) : `<button type="button" class="it-tile empty" ${attributes}><i>${slotIcon(id)}</i></button>`;
      return body.replace('class="it-tile', `class="${state} it-tile`);
    };
    const { stats } = this.game.player;
    const down = this.game !== this.main && this.game.twin.dead;
    return `<div class="it-doll ${this.game === this.main ? '' : 'twin'}"><div class="it-body"></div><p>NÍVEL <b>${stats.level}</b></p>
        ${DOLL.map((ids) => `<div class="it-column">${ids.map(cell).join('')}</div>`).join('')}</div>
      ${down ? `<div class="it-actions"><small>CAÍDO</small>${this.stash ? '<button type="button" class="main" data-do="revive">REVIVER: 1 CONTINUE</button>' : '<small>Só dá para reviver na base</small>'}</div>` : ''}`;
  }

  // A ficha inteira. changes: o que mudaria; aparece primeiro, piscando
  // short: só o principal, para caber sem rolar
  buildSheet(changes = null, short = false) {
    const sheet = getSheet(this.game).filter(([title]) => !short || title !== 'OUTROS').map(([title, rows]) => [title, short ? rows.filter(({ key }) => !DETAILS.includes(key)) : rows]);
    const show = (one, value) => `${one.prefix ?? ''}${Number(value.toFixed(one.digits)).toLocaleString('pt-BR')}${one.unit}`;
    const row = (one) => {
      const change = changes?.get(one.key);
      return `<li class="${change ? change.way > 0 ? 'gain' : 'loss' : ''}"><span>${one.label}</span>${change ? `<small>${show(one, change.from)}</small><b>${show(one, change.to)}</b>` : `<b>${show(one, one.value)}</b>`}</li>`;
    };
    const all = sheet.flatMap(([, rows]) => rows);
    const moved = all.filter(({ key }) => changes?.has(key));
    const top = !changes ? '' : `<h4 class="it-label">VAI MUDAR</h4><ul class="it-sheet">${moved.map(row).join('') || '<li><span>Nada muda</span></li>'}</ul>`;
    return top + sheet.map(([title, rows]) => {
      const rest = rows.filter(({ key }) => !changes?.has(key));
      return rest.length ? `<h4 class="it-label">${title}</h4><ul class="it-sheet">${rest.map(row).join('')}</ul>` : '';
    }).join('');
  }

  // Um item, compacto. lines: [{ text, way }]
  buildSmallCard(item, title, lines) {
    const base = getItemBase(item);
    const { stats } = this.game.player;
    const need = [[`nível ${item.requiredLevel}`, stats.level >= item.requiredLevel],
      ...Object.entries(this.equipment.getRequirements(item)).map(([key, value]) => [`${value} ${ATTRIBUTE_NAMES[key]}`, (stats.values[key] ?? 0) >= value])];
    const hands = base.hands ? ` · ${this.equipment.getHands(item) === 2 ? '2 mãos' : '1 mão'}` : '';
    return `<article class="it-small ${item.rarity} ${item.corrupted ? 'corrupted' : ''}"><small class="it-tag">${title}</small>
        <h4>${getItemName(item)}</h4>
        <p class="type">${ITEM_TYPE_NAMES[base.item]} T${getBaseTier(base)}${hands}</p>
        ${['stat', 'base', 'mod'].map((part) => { const own = lines.filter((one) => one.part === part); const title = { base: 'DA BASE', mod: countMods(item) }[part]; return own.length ? `${title ? `<small class="it-part">${title}</small>` : ''}<ul>${own.map(({ text, way, tag }) => `<li class="${way > 0 ? 'gain' : way < 0 ? 'loss' : ''}">${text}${tag ? `<small class="it-tier-tag">${tag}</small>` : ''}</li>`).join('')}</ul>` : ''; }).join('')}
        ${item.identified ? '' : '<p class="unknown">Não identificado</p>'}
        <p class="need">Requer ${need.map(([text, met]) => `<b class="${met ? '' : 'miss'}">${text}</b>`).join(', ')}</p></article>`;
  }

  buildChoice(item, preview) {
    const slot = this.equipment.getSlotOf(item);
    const plain = (one) => getItemLines(one).map(({ text, part, tag }) => ({ text, part, tag, way: 0 }));
    const discard = `<button type="button" class="danger" data-do="discard">${this.confirming ? 'CONFIRMA?' : 'JOGAR FORA'}</button>`;
    const bench = this.stash && item.identified ? '<button type="button" data-do="craft">MOEDAS</button>' : '';
    const missing = slot ? [] : this.equipment.getMissing(item);
    let cards;
    let actions;
    if (slot) {
      const broken = !this.equipment.isActive(item);
      cards = this.buildSmallCard(item, broken ? 'EQUIPADO, SEM VALER' : 'EQUIPADO', plain(item)) + (broken ? `<p class="unknown">Falta ${this.equipment.getMissing(item).join(' e ')}</p>` : '');
      actions = this.stash ? `<button type="button" data-do="unequip">TIRAR</button>${bench}` : '<small>Só dá para trocar na base</small>';
    } else {
      const current = this.equipment.slots[this.target];
      const lines = item.identified ? compareItems(item, current) : { next: plain(item), current: current ? plain(current) : [] };
      cards = this.buildSmallCard(item, 'NOVO', lines.next) + (current ? this.buildSmallCard(current, `AGORA · ${SLOT_NAMES[this.target].toUpperCase()}`, lines.current) : `<article class="it-small none"><small class="it-tag">AGORA · ${SLOT_NAMES[this.target].toUpperCase()}</small><p class="type">Vazio</p></article>`);
      const how = item.identified ? missing.length ? '' : '<small class="it-how">2 toques no item, ou 1 no espaço verde: equipa</small>' : '<small class="it-how">2 toques no item: identifica</small>';
      actions = this.stash ? `${how}${bench}${discard}` : `<small>Equipar, só na base</small>${discard}`;
    }
    const changes = preview && diffSheets(getSheet(this.game), getSheet(preview));
    const broke = preview?.broken.length ? `<p class="it-warn">Vai parar de valer: ${preview.broken.map((one) => getItemName(one)).join(', ')}</p>` : '';
    const also = (preview?.out ?? []).filter((one) => one !== this.equipment.slots[this.target]);
    const leave = also.length ? `<p class="it-warn soft">Sai também: ${also.map((one) => getItemName(one)).join(', ')}</p>` : '';
    const lack = missing.length ? `<p class="it-warn">Falta ${missing.join(' e ')}</p>` : '';
    return `<div class="it-choice"><div class="it-cards ${slot ? 'single' : ''}">${cards}</div><div class="it-stats">${lack}${broke}${leave}${this.buildSheet(changes)}</div></div><div class="it-actions">${actions}</div>`;
  }

  buildCard(item) {
    const base = getItemBase(item);
    const slot = this.equipment.getSlotOf(item);
    const sleeping = slot && !this.equipment.isActive(item);
    const { stats } = this.game.player;
    const hands = base.hands ? ` · ${this.equipment.getHands(item) === 2 ? '2 mãos' : '1 mão'}` : '';
    const need = [[`Nível ${item.requiredLevel}`, stats.level >= item.requiredLevel],
      ...Object.entries(this.equipment.getRequirements(item)).map(([key, value]) => [`${value} ${ATTRIBUTE_NAMES[key]}`, (stats.values[key] ?? 0) >= value])];
    const affixes = [...item.affixes].sort((a, b) => a.kind.localeCompare(b.kind));
    const mods = !item.identified ? '<p class="unknown">Não identificado</p>'
      : affixes.length ? `<small class="it-part">${countMods(item)}</small><ul class="mods">${affixes.map((affix) => `<li><small>${getModTag(affix)}</small>${describeMod(affix)}</li>`).join('')}</ul>` : '';

    const bench = item.identified ? '<button type="button" data-do="craft">MOEDAS</button>' : '';
    let actions = `<button type="button" data-do="unequip">TIRAR</button>${bench}`;
    if (!slot) {
      const how = item.identified ? '' : '<small class="it-how">2 toques no item: identifica</small>';
      actions = `${how}${bench}<button type="button" class="danger" data-do="discard">${this.confirming ? 'CONFIRMA?' : 'JOGAR FORA'}</button>`;
    }
    const discard = `<button type="button" class="danger" data-do="discard">${this.confirming ? 'CONFIRMA?' : 'JOGAR FORA'}</button>`;
    if (!this.stash) actions = slot ? '<small>Só dá para trocar na base</small>' : `<small>Identificar e equipar, só na base</small>${discard}`;
    else if (this.stash.has(item)) actions = '<button type="button" class="main" data-do="take">PEGAR</button>';
    else if (this.mode === 'chest' && !slot) actions = `<button type="button" class="main" data-do="store">GUARDAR</button>${discard}`;
    if (this.crafting !== null) actions = this.buildBench(item);
    const flash = this.flash ? 'flash' : '';
    this.flash = false;
    return `<article class="it-card ${item.rarity} ${item.corrupted ? 'corrupted' : ''} ${flash}">
        <button type="button" class="it-back" data-do="back" aria-label="Voltar ao personagem">‹</button>
        <div class="it-face">${itemPicture(base)}<h4>${getItemName(item)}</h4></div>
        <p class="type">${ITEM_TYPE_NAMES[base.item]} T${getBaseTier(base)}${hands} · ${RARITY_NAMES[item.rarity]} · nível do item ${item.itemLevel}</p>
        <ul class="stats">${statLines(item)}</ul>
        ${item.implicits.length ? `<small class="it-part">DA BASE</small><ul class="implicits">${item.implicits.map((mod) => `<li class="${mod.virus ? 'virus' : ''}">${describeMod(mod)}</li>`).join('')}</ul>` : ''}
        ${mods}
        ${item.corrupted ? '<p class="infected">INFECTADO: não aceita mais moedas</p>' : ''}
        ${sleeping ? '<p class="unknown">Sem o requisito: não está valendo</p>' : ''}
        <p class="need">Requer ${need.map(([text, met]) => `<b class="${met ? '' : 'miss'}">${text}</b>`).join(', ')}</p>
      </article>
      <div class="it-actions ${this.crafting !== null ? 'bench' : ''}">${actions}</div>`;
  }

  // Bancada: moedas embaixo do item; escolhe uma, lê o que faz e usa quantas vezes quiser
  buildBench(item, fixed = false) { // fixed: a bancada não fecha
    const { currency } = this.game;
    const amount = (id) => currency.get({ kind: 'currency', id });
    const coins = CURRENCY_TYPES.filter(({ id }) => isCraftingCurrency(id));
    const chosen = coins.find(({ id }) => id === this.crafting);
    const usable = chosen && amount(chosen.id) > 0 && canCraft(item, chosen.id);
    const hint = !chosen ? 'Escolha uma moeda' : `<b>${chosen.name}</b> ${chosen.description}`;
    return `<div class="it-coins">${coins.map(({ id, name }) =>
      `<button type="button" class="${id === this.crafting ? 'on' : ''} ${amount(id) && canCraft(item, id) ? '' : 'off'}" data-do="coin" data-slot="${id}" aria-label="${name}">` +
      `${currencyIcon({ kind: 'currency', id })}<b>${amount(id)}</b></button>`).join('')}</div>
      <p class="it-hint">${hint}</p>
      ${fixed ? '' : '<button type="button" data-do="craft">VOLTAR</button>'}
      <button type="button" class="main ${this.crafting === 'virus' ? 'risk' : ''}" data-do="use" ${usable ? '' : 'disabled'}>USAR</button>`;
  }

  render() {
    const { items, capacity } = this.inventory;
    this.root.classList.toggle('crafting', this.crafting !== null);
    this.count.textContent = `${items.length}/${capacity}`;
    this.stoneCount.textContent = `${this.stones.items.length}/${this.stones.capacity}`;
    this.note.textContent = this.message;
    for (const tab of this.tabs) tab.classList.toggle('on', tab.dataset.slot === this.tab);
    this.bag.classList.toggle('coins', this.tab === 'currency' || this.tab === 'supports');
    this.bag.innerHTML = this.tab === 'currency' ? this.buildCurrency() : this.tab === 'supports' ? this.buildSupports() : this.tab === 'stones' ? this.stoneGrid(this.stones.items, this.stones.capacity, 'stone') : this.buildBag();
    this.title.textContent = this.game === this.main ? TITLES[this.mode] : 'IRMÃO';
    this.who.hidden = !this.main.twin?.enabled || this.mode === 'chest' || this.mode === 'craft';
    this.who.textContent = this.game === this.main ? 'VER IRMÃO' : 'VER VOCÊ';
    const { selected, doll } = this;
    this.root.classList.toggle('with-doll', doll);
    this.bag.classList.toggle('grid', this.tab === 'items' || this.tab === 'stones');
    this.bag.style.setProperty('--rows', Math.ceil((this.tab === 'stones' ? this.stones.capacity : capacity) / BAG_COLUMNS));
    this.root.classList.toggle('resting', doll && !selected && Boolean(this.stash)); // ficha em duas colunas, sem rolar
    this.root.classList.toggle('choosing', Boolean(doll && selected && !selected.kind));
    const keep = (box) => [...box.querySelectorAll('.it-coins, .it-card, .it-cards, .it-stats')].map((one) => [one.className.split(' ')[0], one.scrollLeft, one.scrollTop]);
    const before = selected === this.drawn ? [...keep(this.stage), ...keep(this.gear)] : [];
    const card = selected && (selected.kind ? this.buildCoinCard(selected) : this.crafting !== null || !doll ? this.buildCard(selected) : null);
    const ready = doll && this.target && selected.identified && !this.equipment.getMissing(selected).length;
    const preview = ready ? previewEquip(this.game, selected, this.target) : null;
    if (doll) {
      this.sideTitle.textContent = !selected ? 'STATUS' : selected.kind ? 'DETALHES' : preview || this.target ? 'COMPARAR' : 'ITEM';
      this.stage.innerHTML = this.buildDoll(preview);
      this.gear.innerHTML = card ?? (selected ? this.buildChoice(selected, preview) : `<div class="it-stats">${this.buildStageMods()}${this.buildSheet(null, Boolean(this.stash))}${this.buildTests()}</div>`);
    } else if (this.tab === 'stones' && this.mode === 'chest') {
      const kept = this.stoneStash.getTier(this.tier);
      this.sideTitle.textContent = `T${this.tier}  ${kept.length}/${STONES_PER_TIER}`;
      this.stage.innerHTML = this.buildTiers();
      this.gear.innerHTML = card ?? `<div class="it-kept">${this.stoneGrid(kept, STONES_PER_TIER, 'kept')}</div>`;
    } else if (this.tab === 'stones' && this.mode === 'craft') {
      this.sideTitle.textContent = 'COMBINAR';
      this.stage.innerHTML = card ?? this.buildHero();
      this.gear.innerHTML = this.buildCombine(selected);
    } else {
      this.sideTitle.textContent = this.mode === 'chest' ? `BAÚ  ${this.stash.items.length}` : 'EQUIPADO';
      this.gear.innerHTML = this.mode === 'chest' ? this.buildStash() : this.buildGear();
      this.stage.innerHTML = card ?? this.buildHero();
    }
    for (const [name, left, top] of before) { const box = this.root.querySelector(`.${name}`); if (box) { box.scrollLeft = left; box.scrollTop = top; } }
    this.drawn = selected;
    // O personagem segura o que tem, ou o item escolhido
    const { hand1, hand2 } = (preview ?? this.game).equipment.slots;
    const base = (item) => item && getItemBase(item);
    this.figure.hold(base(hand1), base(hand2), Boolean(hand1) && (preview ?? this.game).equipment.getHands(hand1) === 2, this.game !== this.main);
    this.root.querySelector('.it-body')?.append(this.figure.canvas);
  }

  show(mode) {
    if (mode) this.mode = mode;
    this.tab = 'items';
    this.visible = true;
    this.root.hidden = false;
    this.selected = null;
    this.crafting = null;
    this.message = '';
    this.confirming = false;
    this.look(false);
    this.equipment.refresh();
    this.render();
    this.figure.start();
    this.place.start(PLACES[this.mode] ?? this.main.place ?? 'camp');
  }

  hide() {
    if (!this.visible) return;
    this.figure.stop();
    this.place.stop();
    this.visible = false;
    this.root.hidden = true;
    this.onClose?.();
  }
}
