import { CONVERSIONS } from '../config/attributes.js';
import { CHARACTERS } from '../config/characters.js';
import { padControl } from '../systems/PadControl.js';
import { DomPad } from './padHandlers.js';
import { HeroFigure } from './HeroFigure.js';
import { StatusArt } from './StatusArt.js';
import { PlaneRenderer } from '../title/PlaneRenderer.js';
import { getBlock } from '../systems/DefenseSystem.js';
import { getShieldLimit } from '../systems/EnergyShieldSystem.js';
import { getItemName } from '../items/itemStats.js';
import { getItemBase } from '../items/generateItem.js';

// A ficha do personagem, no espírito da do PoE 2: retrato, atributos e recursos de um lado, números do outro.
// Tudo cabe sem rolar: fit() escolhe o maior tamanho de letra em que isso acontece. Visual em css/status.css.
const ATTRIBUTES = [
  { key: 'strength', label: 'FOR', name: 'Força', css: 'for' },
  { key: 'dexterity', label: 'DES', name: 'Destreza', css: 'des' },
  { key: 'intelligence', label: 'INT', name: 'Inteligência', css: 'int' }
];
// O que cada atributo rende: [nome, é em %?]
const GAINS = {
  life: ['de Vida'], defense: ['de Defesa'], maxDefense: ['no limite da Defesa', true],
  evasion: ['de Evasão'], maxEvasion: ['no limite da Evasão', true],
  mana: ['de Mana'], energyShield: ['de Escudo de Vida', true], aura: ['de Aura', true]
};
const TABS = [
  { key: 'summary', label: 'TUDO' },
  { key: 'offense', label: 'OFENSIVA' },
  { key: 'defense', label: 'DEFENSIVA' }
];
const RESISTANCES = [
  ['Física', 'Physical', 'phys'], ['Fogo', 'Fire', 'fire'], ['Gelo', 'Cold', 'cold'],
  ['Raio', 'Lightning', 'light'], ['Caos', 'Chaos', 'chaos']
];
const DAMAGE_NAMES = { physical: 'físico', fire: 'de fogo', cold: 'de gelo', lightning: 'de raio', chaos: 'de caos' };
const DAMAGE_CSS = { physical: 'phys', fire: 'fire', cold: 'cold', lightning: 'light', chaos: 'chaos' };
const LETTER = { most: 16, least: 9.5, step: 0.5 };

const number = (value, digits = 1) =>
  Number.isFinite(value) ? Number(value.toFixed(digits)).toLocaleString('pt-BR') : '—';
const escape = (value) => String(value).replace(/[&<>"]/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const row = (label, value, css = '') =>
  `<div class="ss-row ${css}"><span>${/phys|fire|cold|light|chaos/.test(css) ? '<i></i>' : ''}${label}</span><b>${value}</b></div>`;
// look: de 0 (pedra) a 3 (neon)
const card = (title, body, look) => `<section class="ss-card w${look}"><h3>${title}</h3>${body}</section>`;
const bar = (label, current, maximum, css) => {
  const percent = maximum > 0 ? Math.min(100, Math.max(0, current / maximum * 100)) : 0;
  return `<div class="ss-bar ${css}">${row(label, `${number(current)} / ${number(maximum)}`)}` +
    `<div class="ss-track"><i style="width:${percent.toFixed(1)}%"></i></div></div>`;
};
const perSecond = (amount, interval) => `${number(amount * 1000 / interval, 2)} por s`;
// Como no PoE 2: entre parênteses, o que passou do limite
const capped = (effective, full, limit) => `${number(effective)}%${full > effective ? ` <small>(${number(full)}%)</small>` : ''} <small>/ ${number(limit)}%</small>`;

export class StatusPanel {
  constructor(scene, game, onClose) {
    this.game = game;
    this.onClose = onClose;
    this.visible = false;
    this.activeTab = 'summary';
    this.art = new StatusArt();
    this.figure = new HeroFigure();

    this.root = document.createElement('div');
    this.root.className = 'status-sheet';
    this.root.hidden = true;
    this.root.innerHTML = `
      <div class="ss-top">
        ${TABS.map(({ key, label }) => `<button type="button" data-tab="${key}">${label}</button>`).join('')}
        <div class="ss-dps"><span>Dano por segundo</span><b></b></div>
        <button type="button" class="st-close" aria-label="Fechar">✕</button>
      </div>
      <div class="ss-body">
        <aside class="ss-card ss-hero w0">
          <div class="ss-id"><div class="ss-frame"></div><div class="ss-who"></div></div>
          <div class="ss-attrs">${ATTRIBUTES.map(({ key, label, css }) =>
            `<button type="button" class="${css}" data-attribute="${key}">${label}<b></b></button>`).join('')}</div>
          <div class="ss-bars"></div>
        </aside>
        <main class="ss-main"></main>
      </div>
      <div class="ss-tip" hidden></div>`;
    this.root.prepend(this.art.canvas);
    const find = (selector) => this.root.querySelector(selector);
    find('.ss-frame').append(this.figure.canvas);
    Object.assign(this, { body: find('.ss-main'), side: find('.ss-hero'), who: find('.ss-who'), bars: find('.ss-bars'), dps: find('.ss-dps'), tip: find('.ss-tip') });
    this.badges = [...this.root.querySelectorAll('[data-attribute]')];
    this.tabButtons = [...this.root.querySelectorAll('[data-tab]')];

    // O toque no painel não pode chegar ao jogo e ligar/desligar as habilidades
    for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel',
      'mousedown', 'mousemove', 'mouseup', 'pointerdown', 'pointerup']) {
      this.root.addEventListener(type, (event) => event.stopPropagation(), { passive: true });
    }
    // Tocar no atributo abre o balão; tocar de novo ou em outro lugar fecha. Com mouse ou controle, basta passar por cima
    this.root.addEventListener('click', (event) => {
      const key = event.target.closest('[data-attribute]')?.dataset.attribute ?? null;
      const over = padControl.mode === 'pad' || this.hovering;
      this.explain(key === this.explained && !over ? null : key);
    });
    for (const badge of this.badges) {
      badge.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') { this.hovering = true; this.explain(badge.dataset.attribute); } });
      badge.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse') { this.hovering = false; this.explain(null); } });
    }
    find('.st-close').addEventListener('click', () => this.hide());
    for (const button of this.tabButtons) button.addEventListener('click', () => this.setTab(button.dataset.tab));
    this.onResize = () => { if (this.visible) { this.fit(); this.art.stop(); this.art.start(); } };
    window.addEventListener('resize', this.onResize);

    // Dentro de #game para continuar visível em tela cheia
    document.getElementById('game').appendChild(this.root);
    const pad = new DomPad(this.root, {
      cancel: () => this.hide(), turn: (side, delta) => this.figure.turnBy(side, delta),
      side: (step) => this.setTab(TABS[(TABS.findIndex(({ key }) => key === this.activeTab) + step + TABS.length) % TABS.length].key)
    });
    const go = pad.go.bind(pad);
    pad.go = (box) => { go(box); this.explain(box.element.dataset.attribute ?? null); };
    padControl.add(this.root, pad);
    scene.events.once('shutdown', () => {
      this.art.stop();
      this.figure.stop();
      window.removeEventListener('resize', this.onResize);
      this.root.remove();
    });
  }

  aura() {
    const maximum = this.game.player.stats.values.aura ?? 0;
    return this.game.spirit?.getSnapshot() ?? { maximum, spent: 0, available: maximum };
  }

  // O balão de um atributo. Lido da mesma tabela que o jogo usa na conta: mudou lá, muda aqui
  explain(key) {
    this.explained = key;
    this.badges.forEach((badge) => badge.classList.toggle('on', badge.dataset.attribute === key));
    this.tip.hidden = !key;
    if (!key) return;
    const { css, name } = ATTRIBUTES.find((attribute) => attribute.key === key);
    const { values, attributeGains } = this.game.player.stats;
    this.tip.className = `ss-tip ${css}`;
    this.tip.innerHTML = `<strong>${name} ${number(values[key], 0)}</strong>` + CONVERSIONS.map((gain, index) => {
      if (gain.from !== key) return '';
      const [what, percent] = GAINS[gain.stat];
      const amount = (value) => `+${number(value)}${percent ? '%' : ''}`;
      return `<div><span>A cada ${gain.every}: ${amount(gain.value)} ${what}</span><b>${amount(attributeGains[index])}</b></div>`;
    }).join('');
    const badge = this.badges.find(({ dataset }) => dataset.attribute === key).getBoundingClientRect();
    const home = this.root.getBoundingClientRect();
    this.tip.style.left = `${Math.max(8, badge.left - home.left)}px`;
    this.tip.style.top = `${Math.min(badge.bottom - home.top + 6, home.height - this.tip.offsetHeight - 6)}px`;
  }

  buildSide() {
    const { life, mana, energyShield, level, values } = this.game.player.stats;
    const aura = this.aura();
    const xp = this.game.experience.snapshot();
    const next = xp.experience + xp.experienceToNextLevel;
    const { slot } = this.game;
    const kind = CHARACTERS.find(({ id }) => id === slot?.character)?.name ?? CHARACTERS[0].name;
    this.write(this.who, `<h2>${escape(slot?.name || kind)}</h2><p>${slot?.name ? `${kind[0]}${kind.slice(1).toLowerCase()} Nv` : 'Nível'} ${number(level, 0)}</p>` +
      (next > 0 ? bar('', xp.experience, next, 'xp') : '<p>Nível máximo</p>'));
    this.write(this.bars, bar('Vida', life.hp, life.maxHp, 'life') + bar('Escudo de Vida', energyShield.hp, energyShield.maxHp, 'shield') +
      bar('Mana', mana.hp, mana.maxHp, 'mana') + bar('Aura', aura.available, aura.maximum, 'aura'));
    this.badges.forEach((badge) => this.write(badge.querySelector('b'), number(values[badge.dataset.attribute] ?? 0, 0)));
  }

  buildSummary() {
    const { stats } = this.game.player;
    const { values: v } = stats;
    const attacks = this.game.attacks.getAttacks();
    // Duas armas: um número de cada, na ordem das mãos
    const each = (read) => { const all = attacks.map(read); return all.every((text) => text === all[0]) ? all[0] : all.join(' e '); };
    const [first] = attacks;
    return card('OFENSIVA',
      row('Dano por segundo', number(this.game.attacks.getDps()), 'big') +
      (first.pyre ? row('Ignição por segundo', each((attack) => number(attack.average * attack.pyre)), 'fire') + row('Chance de ignição', `${number(first.igniteChance)}%`)
        : row('Dano por golpe', each((attack) => number(attack.average)))) +
      this.buildFlames() +
      row(attacks[0].spell ? 'Magias por segundo' : 'Golpes por segundo', each((attack) => number(attack.rate, 2))) +
      row('Chance de crítico', each((attack) => `${number(attack.criticalChance, 2)}%`)) +
      row('Dano crítico', each((attack) => `x${number(attack.criticalMultiplier, 2)}`)) +
      row('Projéteis', each((attack) => attack.mode === 'melee' || attack.pyre ? '—' : number(attack.projectiles, 0))) +
      row(attacks[0].gems.has('lifetap') ? 'Custo de Vida' : 'Custo de Mana', each((attack) => number(attack.cost ?? 0))) +
      '<div class="ss-sub">GERAL</div>' +
      row('Movimento', `+${number(stats.sum('movementSpeed'))}%`) +
      row('Raridade de itens', `+${number(stats.sum('itemRarity'))}%`) +
      row('Vidas extras', number(Object.values(this.game.lives?.amounts ?? {}).reduce((total, amount) => total + amount, 0), 0)), 1) +
      card('DEFENSIVA',
        row('Defesa', capped(v.effectiveDefense, v.effectiveDefense, v.maxDefense)) +
        row('Evasão', capped(v.effectiveEvasion, v.effectiveEvasion, v.maxEvasion)) +
        row('Bloqueio', `${number(getBlock(stats))}%`) +
        row('Volta de Vida', perSecond(v.lifeRegeneration, v.lifeRegenerationInterval)) +
        row('Volta de Mana', perSecond(v.manaRegeneration, v.manaRegenerationInterval)) +
        '<div class="ss-sub">RESISTÊNCIAS</div>' + this.buildResistances(), 3);
  }

  // Habilidades de ligar: o máximo que cada uma queima
  buildFlames() {
    const { attacks } = this.game;
    return (attacks.supports?.toggles ?? []).map((id) => { const { skill, most } = attacks.getFlame(id); return row(`${skill.name[0]}${skill.name.slice(1).toLowerCase()} por s`, number(most), 'fire'); }).join('');
  }

  buildResistances() {
    const { values: v } = this.game.player.stats;
    return RESISTANCES.map(([label, key, css]) => row(label, capped(v[`effectiveResist${key}`], v[`resist${key}`], v[`maxResist${key}`]), css)).join('');
  }

  buildOffense() {
    const attacks = this.game.attacks.getAttacks();
    return attacks.map((attack, hand) => card(escape(attack.item ? getItemName(attack.item) : 'Punhos').toUpperCase(),
      Object.entries(attack.damage).map(([type, [min, max]]) =>
        row(`Dano ${DAMAGE_NAMES[type]}`, `${number(min)} a ${number(max)}`, DAMAGE_CSS[type])).join('') +
      row(attack.spell ? 'Magias por s' : 'Golpes por s', number(attack.rate, 2)) +
      row('Chance de crítico', `${number(attack.criticalChance, 2)}%`) +
      row('Dano crítico', `x${number(attack.criticalMultiplier, 2)}`) +
      (attack.doubleChance ? row('Chance de dobrar', `${number(attack.doubleChance)}%`) : '') +
      (attack.mode === 'melee' || attack.pyre ? '' : row('Projéteis', attack.projectiles)) +
      (attack.cost ? row(attack.gems.has('lifetap') ? 'Custo de Vida' : 'Custo de Mana', number(attack.cost)) : '') +
      (attack.spell ? row('Magia de teste', 'dano próprio') : ''), attacks.length > 1 ? hand * 2 : 0) +
      this.buildSteps(attack, attacks.length > 1 ? hand * 2 + 1 : 3)).join('');
  }

  // A mesma conta do jogo, passo a passo
  buildSteps(attack, look) {
    const { base, flat, increased, level, critical, double, sequence, support, hits } = attack.steps;
    const times = (value) => `× ${number(value, 2)}`;
    return card('A CONTA DO DANO',
      row(attack.spell ? 'Média da magia' : 'Média da arma', number(base)) +
      row('Fixo dos itens', `+ ${number(flat)}`) +
      row('Aumentos em %', times(increased)) +
      row(attack.skill ? `Habilidade Nv ${attack.skillLevel}` : 'Sem habilidade', times(level)) +
      (hits > 1 ? row('Golpes por uso', times(hits)) : '') +
      row('Crítico', times(critical)) +
      row('Dano dobrado', times(double)) +
      (Math.abs(support - 1) > 1e-9 ? row('Suportes', times(support)) : '') +
      (sequence !== 1 ? row('Sequência de golpes', times(sequence)) : '') +
      row(hits > 1 ? 'Dano por uso' : 'Dano por golpe', `= ${number(attack.average)}`, 'big') +
      (attack.pyre ? row('Vira ignição', times(attack.pyre)) + row('Queima por segundo', `= ${number(attack.average * attack.pyre)}`, 'big')
        : row(attack.spell ? 'Magias por s' : 'Golpes por s', times(attack.rate)) + row('Dano por segundo', `= ${number(attack.average * attack.rate)}`, 'big')), look);
  }

  buildDefense() {
    const { stats } = this.game.player;
    const { life, mana, energyShield, values: v } = stats;
    const aura = this.aura();
    return card('DEFESA',
      row('Defesa', capped(v.effectiveDefense, v.effectiveDefense, v.maxDefense)) +
      row('Valor da Defesa', number(v.defense)) +
      row('Evasão', capped(v.effectiveEvasion, v.effectiveEvasion, v.maxEvasion)) +
      row('Valor da Evasão', number(v.evasion)) +
      '<div class="ss-sub">EVASÃO CONTRA</div>' +
      row('Corpo a corpo', `${number(v.totalEvasionMelee)}%`) +
      row('Projéteis', `${number(v.totalEvasionProjectile)}%`) +
      row('Área', `${number(v.totalEvasionArea)}%`) +
      row('Bloqueio', `${number(getBlock(stats))}%`), 0) +
      card('RESISTÊNCIAS', this.buildResistances(), 1) +
      card('VIDA E MANA',
        row('Vida máxima', number(life.maxHp)) +
        row('Volta de Vida', perSecond(v.lifeRegeneration, v.lifeRegenerationInterval)) +
        row('Uma vez a cada', `${number(v.lifeRegenerationInterval / 1000, 2)} s`) +
        row('Mana máxima', number(mana.maxHp)) +
        row('Volta de Mana', perSecond(v.manaRegeneration, v.manaRegenerationInterval)) +
        row('Uma vez a cada', `${number(v.manaRegenerationInterval / 1000, 2)} s`) +
        (stats.sum('damageFromMana') ? row('Dano que sai da Mana', `${number(stats.sum('damageFromMana'))}%`) : ''), 2) +
      card('ESCUDO E AURA',
        row('Escudo máximo', number(energyShield.maxHp)) +
        (stats.sum('shieldLimitedByDefense') || stats.sum('shieldLimitedByEvasion') ? row('Recupera só até', number(getShieldLimit(stats))) : '') +
        (this.game.shrouds?.percent ? row('Espíritos', `${this.game.shrouds.count} de 3`) : '') +
        (this.game.faith?.percent ? row(`Escudo da Fé (${this.game.faith.stacks.length})`, `${number(this.game.faith.rate)} por s`) : '') +
        row('Espera da recarga', `${number(v.energyShieldDelay / 1000, 2)} s`) +
        row('Recuperação', `${number(v.energyShieldRecovery)}% por s`) +
        row('Aura máxima', number(aura.maximum, 0)) +
        row('Aura reservada', number(aura.spent, 0)) +
        row('Aura disponível', number(aura.available, 0)), 3);
  }

  setTab(tab) {
    if (!TABS.some(({ key }) => key === tab)) return;
    this.activeTab = tab;
    this.explain(null);
    this.body.scrollTop = 0;
    this.refresh();
  }

  // Só mexe na página quando o texto muda
  write(element, html) {
    if (element.drawn === html) return;
    element.drawn = html;
    element.innerHTML = html;
    this.changed = true;
  }

  // A maior letra em que nada precisa rolar
  fit() {
    const tall = [this.side, this.body];
    for (let size = LETTER.most; size >= LETTER.least; size -= LETTER.step) {
      this.root.style.setProperty('--fs', `${size}px`);
      const wide = [...this.root.querySelectorAll('.ss-row')].some((line) => line.scrollWidth > line.clientWidth + 1);
      if (!wide && tall.every((element) => element.scrollHeight <= element.clientHeight + 1)) break;
    }
  }

  refresh() {
    if (!this.visible) return;
    const summary = this.activeTab === 'summary';
    for (const button of this.tabButtons) button.classList.toggle('on', button.dataset.tab === this.activeTab);
    if (this.side.hidden === summary) { this.side.hidden = !summary; this.side.style.display = summary ? '' : 'none'; this.changed = true; }
    this.body.classList.toggle('full', summary);
    this.dps.style.visibility = this.activeTab === 'offense' ? '' : 'hidden'; // com duas armas, o total não é o de nenhuma delas
    this.write(this.dps.lastElementChild, number(this.game.attacks.getDps()));
    this.buildSide();
    this.write(this.body, this.activeTab === 'offense' ? this.buildOffense() : this.activeTab === 'defense' ? this.buildDefense() : this.buildSummary());
    if (this.changed) this.fit();
    this.changed = false;
  }

  show(tab = 'summary') {
    if (this.visible) return;
    this.activeTab = tab;
    this.visible = true;
    this.root.hidden = false;
    this.explain(null);
    this.changed = true;
    this.refresh();
    const { equipment } = this.game;
    const { hand1, hand2 } = equipment.slots;
    const base = (item) => item && getItemBase(item);
    this.figure.hold(base(hand1), base(hand2), Boolean(hand1) && equipment.getHands(hand1) === 2);
    this.figure.start();
    this.art.start();
    this.showPlace();
  }

  // Atrás do retrato, o lugar em que ele está
  async showPlace() {
    const frame = this.root.querySelector('.ss-frame');
    const size = [frame.clientWidth, frame.clientHeight].map((side) => Math.ceil(side / 2));
    const key = `${this.game.place}${size}`;
    if (key === this.placeKey || !size[0]) return;
    this.placeKey = key;
    try {
      const image = await PlaneRenderer.still(this.game.place ?? 'camp', ...size);
      if (key !== this.placeKey) return;
      image.className = 'ss-place';
      frame.querySelector('.ss-place')?.remove();
      frame.prepend(image);
    } catch (error) { console.warn('Sem o cenário do retrato:', error); }
  }

  hide() {
    if (!this.visible) return;
    this.visible = false;
    this.art.stop();
    this.figure.stop();
    this.root.hidden = true;
    this.onClose?.();
  }

  update() {
    this.refresh();
  }
}
