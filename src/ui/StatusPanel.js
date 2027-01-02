import { CONVERSIONS } from '../config/attributes.js';
import { padControl } from '../systems/PadControl.js';
import { DomPad } from './padHandlers.js';
import { getBlock } from '../systems/DefenseSystem.js';
import { getShieldLimit } from '../systems/EnergyShieldSystem.js';
import { getItemName } from '../items/itemStats.js';

// Painel de Status no visual da árvore de passivas.
// É HTML sobre o jogo: o texto usa a resolução real da tela e a rolagem é a do celular.
const ATTRIBUTES = [
  { key: 'strength', label: 'FORÇA', css: 'for' },
  { key: 'dexterity', label: 'DES', css: 'des' },
  { key: 'intelligence', label: 'INT', css: 'int' }
];
// O que cada atributo rende: [nome, é em %?]
const GAINS = {
  life: ['de Vida'], defense: ['de Defesa'], maxDefense: ['no limite da Defesa', true],
  evasion: ['de Evasão'], maxEvasion: ['no limite da Evasão', true],
  mana: ['de Mana'], energyShield: ['de Escudo de Vida', true], aura: ['de Aura', true]
};
const TABS = [
  { key: 'summary', label: 'RESUMO' },
  { key: 'offense', label: 'OFENSIVA' },
  { key: 'defense', label: 'DEFENSIVA' }
];
const RESISTANCES = [
  ['Física', 'Physical', 'phys'], ['Fogo', 'Fire', 'fire'], ['Frio', 'Cold', 'cold'],
  ['Raio', 'Lightning', 'light'], ['Caos', 'Chaos', 'chaos']
];

const DAMAGE_NAMES = { physical: 'físico', fire: 'de fogo', cold: 'de gelo', lightning: 'de raio', chaos: 'de caos' };
const DAMAGE_CSS = { physical: '', fire: 'fire', cold: 'cold', lightning: 'light', chaos: 'chaos' };

const number = (value, digits = 1) =>
  Number.isFinite(value) ? Number(value.toFixed(digits)).toLocaleString('pt-BR') : '—';
const escape = (value) => String(value).replace(/[&<>"]/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const row = (label, value, css = '') =>
  `<div class="st-row ${css}"><span>${label}</span><b>${value}</b></div>`;
const card = (title, body, css = '') =>
  `<section class="st-card ${css}"><h3>${title}</h3>${body}</section>`;
const bar = (label, current, maximum, css) => {
  const percent = maximum > 0 ? Math.min(100, Math.max(0, current / maximum * 100)) : 0;
  return `<div class="st-bar ${css}"><div class="st-row"><span>${label}</span>` +
    `<b>${number(current)} / ${number(maximum)}</b></div>` +
    `<div class="st-track"><i style="width:${percent.toFixed(1)}%"></i></div></div>`;
};

export class StatusPanel {
  constructor(scene, game, onClose) {
    this.game = game;
    this.onClose = onClose;
    this.visible = false;
    this.activeTab = 'summary';

    this.root = document.createElement('div');
    this.root.className = 'status-panel';
    this.root.hidden = true;
    this.root.innerHTML = `
      <header>
        <h2>STATUS DO PERSONAGEM</h2>
        <div class="st-badges">${ATTRIBUTES.map(({ key, css }) =>
          `<div class="st-badge ${css}" data-attribute="${key}"></div>`).join('')}</div>
        <button type="button" class="st-close" aria-label="Fechar">✕</button>
      </header>
      <main></main>
      <footer>${TABS.map(({ key, label }) =>
        `<button type="button" data-tab="${key}">${label}</button>`).join('')}</footer>`;
    const { slot } = game;
    if (slot?.name) this.root.querySelector('h2').textContent = slot.name;
    this.body = this.root.querySelector('main');
    this.badges = [...this.root.querySelectorAll('[data-attribute]')];
    this.tabButtons = [...this.root.querySelectorAll('[data-tab]')];

    // O toque no painel não pode chegar ao jogo e ligar/desligar as habilidades
    for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel',
      'mousedown', 'mousemove', 'mouseup', 'pointerdown', 'pointerup']) {
      this.root.addEventListener(type, (event) => event.stopPropagation(), { passive: true });
    }
    this.root.querySelector('.st-close').addEventListener('click', () => this.hide());
    for (const button of this.tabButtons) {
      button.addEventListener('click', () => this.setTab(button.dataset.tab));
    }

    // Dentro de #game para continuar visível em tela cheia
    document.getElementById('game').appendChild(this.root);
    padControl.add(this.root, new DomPad(this.root, { cancel: () => this.hide(), side: (step) => { const tabs = [...this.root.querySelectorAll('[data-tab]')]; tabs[(tabs.findIndex((tab) => tab.dataset.tab === this.activeTab) + step + tabs.length) % tabs.length].click(); } }));
    scene.events.once('shutdown', () => this.root.remove());
  }

  aura() {
    const maximum = this.game.player.stats.values.aura ?? 0;
    return this.game.spirit?.getSnapshot() ?? { maximum, spent: 0, available: maximum };
  }

  // Lido da mesma tabela que o jogo usa na conta: mudou lá, muda aqui
  buildAttributes() {
    const { values, attributeGains } = this.game.player.stats;
    return card('O QUE CADA ATRIBUTO DÁ', `<div class="st-gains">${ATTRIBUTES.map(({ key, label, css }) =>
      `<div class="${css}"><h4>${label} ${number(values[key], 0)}</h4>${CONVERSIONS.map((gain, index) => {
        if (gain.from !== key) return '';
        const [name, percent] = GAINS[gain.stat];
        const amount = (value) => `+${number(value)}${percent ? '%' : ''}`;
        return row(`A cada ${gain.every}: ${amount(gain.value)} ${name}`, amount(attributeGains[index]));
      }).join('')}</div>`).join('')}</div><p>À direita, quanto você já ganha agora.</p>`, 'wide');
  }

  buildSummary() {
    const { life, mana, energyShield, values: v, level } = this.game.player.stats;
    const aura = this.aura();
    const xp = this.game.experience.snapshot();
    const next = xp.experience + xp.experienceToNextLevel;
    return this.buildAttributes() + card('RECURSOS',
      bar('Vida', life.hp, life.maxHp, 'life') +
      bar('Mana', mana.hp, mana.maxHp, 'mana') +
      bar('Escudo de Vida', energyShield.hp, energyShield.maxHp, 'shield') +
      bar('Aura', aura.available, aura.maximum, 'aura')) +
      card('PERSONAGEM',
        row('Nível', number(level, 0)) +
        (next > 0 ? bar('Experiência', xp.experience, next, 'xp') : row('Experiência', 'Nível máximo')) +
        row('Defesa', `${number(v.effectiveDefense)}%`) +
        row('Evasão', `${number(v.effectiveEvasion)}%`) +
        row('Bloqueio', `${number(getBlock(this.game.player.stats))}%`) +
        row('Velocidade de movimento', `+${number(this.game.player.stats.sum('movementSpeed'))}%`) +
        row('Raridade de itens', `+${number(this.game.player.stats.sum('itemRarity'))}%`));
  }

  buildOffense() {
    const attacks = this.game.attacks.getAttacks();
    return card('DANO POR SEGUNDO', row('Num alvo só', number(this.game.attacks.getDps()), 'big') +
      '<p>Já com crítico, itens e árvore. Com duas armas, os golpes alternam.</p>') +
      attacks.map((attack) => card(escape(attack.item ? getItemName(attack.item) : 'Punhos').toUpperCase(),
        Object.entries(attack.damage).map(([type, [min, max]]) =>
          row(`Dano ${DAMAGE_NAMES[type]}`, `${number(min)} a ${number(max)}`, DAMAGE_CSS[type])).join('') +
        row(attack.spell ? 'Magias por segundo' : 'Golpes por segundo', number(attack.rate, 2)) +
        row('Chance de crítico', `${number(attack.criticalChance, 2)}%`) +
        row('Dano crítico', `x${attack.criticalMultiplier}`) +
        (attack.doubleChance ? row('Chance de dano dobrado', `${attack.doubleChance}%`) : '') +
        (attack.mode === 'melee' ? '' : row('Projéteis', attack.projectiles)) +
        (attack.cost ? row(attack.gems.has('lifetap') ? 'Custo de Vida' : 'Custo de Mana', number(attack.cost)) : '') +
        (attack.spell ? '<p>Magia de teste: usa o próprio dano, e não o da arma.</p>' : '')) + this.buildSteps(attack)).join('');
  }

  // A mesma conta do jogo, passo a passo
  buildSteps(attack) {
    const { base, flat, increased, level, critical, double, sequence, support, hits } = attack.steps;
    const times = (value) => `× ${number(value, 2)}`;
    return card('COMO A CONTA É FEITA',
      row(attack.spell ? 'Dano da magia (média)' : 'Dano da arma (média)', number(base)) +
      row('Dano fixo dos itens', `+ ${number(flat)}`) +
      row('Aumentos em %', times(increased)) +
      row(attack.skill ? `${attack.skill.name}, nível ${attack.skillLevel}` : 'Nível da habilidade', times(level)) +
      (hits > 1 ? row('Golpes por uso', times(hits)) : '') +
      row('Crítico', times(critical)) +
      row('Dano dobrado', times(double)) +
      (Math.abs(support - 1) > 1e-9 ? row('Suportes', times(support)) : '') +
      (sequence !== 1 ? row('Sequência de golpes', times(sequence)) : '') +
      row(hits > 1 ? 'Dano por uso' : 'Dano por golpe', `= ${number(attack.average)}`, 'big') +
      row(attack.spell ? 'Magias por segundo' : 'Golpes por segundo', times(attack.rate)) +
      row('Dano por segundo', `= ${number(attack.average * attack.rate)}`, 'big'));
  }

  buildDefense() {
    const { life, mana, energyShield, values: v } = this.game.player.stats;
    const aura = this.aura();
    const limited = (calculated, effective, limit) =>
      `${number(effective)}% <small>calculada ${number(calculated)}% · limite ${number(limit)}%</small>`;
    const rated = (value, effective, limit) =>
      `${number(effective)}% <small>valor ${number(value)} · limite ${number(limit)}%</small>`;
    return card('DEFESA E EVASÃO',
      row('Defesa', rated(v.defense, v.effectiveDefense, v.maxDefense), 'stack') +
      row('Evasão', rated(v.evasion, v.effectiveEvasion, v.maxEvasion), 'stack') +
      (this.game.player.stats.sum('damageFromMana') ? row('Dano que sai da Mana', `${number(this.game.player.stats.sum('damageFromMana'))}%`) : '') +
      row('Contra corpo a corpo', `${number(v.totalEvasionMelee)}%`) +
      row('Contra projéteis', `${number(v.totalEvasionProjectile)}%`) +
      row('Contra área', `${number(v.totalEvasionArea)}%`)) +
      card('RESISTÊNCIAS', RESISTANCES.map(([label, key, css]) =>
        row(label, limited(v[`resist${key}`], v[`effectiveResist${key}`], v[`maxResist${key}`]),
          `stack ${css}`)).join('')) +
      card('VIDA E MANA',
        row('Vida máxima', number(life.maxHp)) +
        row('Regeneração de Vida', `${number(v.lifeRegeneration)} por pulso`) +
        row('Intervalo da Vida', `${number(v.lifeRegenerationInterval / 1000, 2)} s`) +
        row('Mana máxima', number(mana.maxHp)) +
        row('Regeneração de Mana', `${number(v.manaRegeneration)} por pulso`) +
        row('Intervalo da Mana', `${number(v.manaRegenerationInterval / 1000, 2)} s`)) +
      card('ESCUDO E AURA',
        row('Escudo máximo', number(energyShield.maxHp)) +
        (this.game.player.stats.sum('shieldLimitedByDefense') || this.game.player.stats.sum('shieldLimitedByEvasion') ? row('Recupera só até', number(getShieldLimit(this.game.player.stats))) : '') +
        (this.game.shrouds?.percent ? row('Espíritos', `${this.game.shrouds.count} de 3`) : '') +
        (this.game.faith?.percent ? row(`Escudo da Fé (${this.game.faith.stacks.length} pilhas)`, `${number(this.game.faith.rate)} por s`) : '') +
        row('Espera da recarga', `${number(v.energyShieldDelay / 1000, 2)} s`) +
        row('Recuperação', `${number(v.energyShieldRecovery)}% por s`) +
        row('Aura máxima', number(aura.maximum, 0)) +
        row('Aura reservada', number(aura.spent, 0)) +
        row('Aura disponível', number(aura.available, 0)));
  }

  setTab(tab) {
    if (!TABS.some(({ key }) => key === tab)) return;
    this.activeTab = tab;
    this.body.scrollTop = 0;
    this.refresh();
  }

  refresh() {
    if (!this.visible) return;
    const values = this.game.player.stats.values;
    ATTRIBUTES.forEach(({ key, label }, index) => {
      const text = `${label}  ${number(values[key] ?? 0, 0)}`;
      if (this.badges[index].textContent !== text) this.badges[index].textContent = text;
    });
    for (const button of this.tabButtons) {
      button.classList.toggle('on', button.dataset.tab === this.activeTab);
    }
    const html = this.activeTab === 'offense' ? this.buildOffense()
      : this.activeTab === 'defense' ? this.buildDefense() : this.buildSummary();
    if (html === this.drawn) return; // só redesenha quando algum valor muda
    this.drawn = html;
    this.body.innerHTML = html;
  }

  show(tab) {
    if (this.visible) return;
    if (tab) this.activeTab = tab;
    this.visible = true;
    this.root.hidden = false;
    this.body.scrollTop = 0;
    this.refresh();
  }

  hide() {
    if (!this.visible) return;
    this.visible = false;
    this.root.hidden = true;
    this.onClose?.();
  }

  update() {
    this.refresh();
  }
}
