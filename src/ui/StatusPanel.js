// Painel de Status no visual da árvore de passivas.
// É HTML sobre o jogo: o texto usa a resolução real da tela e a rolagem é a do celular.
const ATTRIBUTES = [
  { key: 'strength', label: 'FORÇA', css: 'for' },
  { key: 'dexterity', label: 'DES', css: 'des' },
  { key: 'intelligence', label: 'INT', css: 'int' }
];
const TABS = [
  { key: 'summary', label: 'RESUMO' },
  { key: 'offense', label: 'OFENSIVA' },
  { key: 'defense', label: 'DEFENSIVA' }
];
const RESISTANCES = [
  ['Física', 'Physical', 'phys'], ['Fogo', 'Fire', 'fire'], ['Frio', 'Cold', 'cold'],
  ['Raio', 'Lightning', 'light'], ['Caos', 'Chaos', 'chaos']
];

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
    scene.events.once('shutdown', () => this.root.remove());
  }

  aura() {
    const maximum = this.game.player.stats.values.aura ?? 0;
    return this.game.spirit?.getSnapshot() ?? { maximum, spent: 0, available: maximum };
  }

  buildSummary() {
    const { life, mana, energyShield, values: v, level } = this.game.player.stats;
    const aura = this.aura();
    const xp = this.game.experience.snapshot();
    const next = xp.experience + xp.experienceToNextLevel;
    return card('RECURSOS',
      bar('Vida', life.hp, life.maxHp, 'life') +
      bar('Mana', mana.hp, mana.maxHp, 'mana') +
      bar('Escudo de Vida', energyShield.hp, energyShield.maxHp, 'shield') +
      bar('Aura', aura.available, aura.maximum, 'aura')) +
      card('PERSONAGEM',
        row('Nível', number(level, 0)) +
        (next > 0 ? bar('Experiência', xp.experience, next, 'xp') : row('Experiência', 'Nível máximo')) +
        row('Defesa', `${number(v.effectiveDefense)}%`) +
        row('Evasão', `${number(v.effectiveEvasion)}%`));
  }

  buildOffense() {
    const skills = this.game.skillSystem?.skills ?? [];
    if (!skills.length) return card('HABILIDADES', '<p>Nenhuma habilidade equipada.</p>');
    return skills.map((skill, index) => {
      const config = skill.config ?? skill;
      const name = config.name ?? config.label ?? `Habilidade ${index + 1}`;
      const dps = config.cooldown > 0 ? config.damage / (config.cooldown / 1000) : NaN;
      const optional = [['Alcance', config.range], ['Velocidade', config.speed], ['Raio', config.radius]]
        .filter(([, value]) => Number.isFinite(value))
        .map(([label, value]) => row(label, number(value, 0))).join('');
      return card(escape(name).toUpperCase(),
        row('Dano por acerto', number(config.damage)) +
        row('Intervalo', `${number(config.cooldown / 1000, 2)} s`) + optional) +
        card('DESEMPENHO', row('Dano por segundo', number(dps), 'big') +
          '<p>Dano ÷ intervalo, sem crítico nem modificadores.</p>');
    }).join('');
  }

  buildDefense() {
    const { life, mana, energyShield, values: v } = this.game.player.stats;
    const aura = this.aura();
    const limited = (calculated, effective, limit) =>
      `${number(effective)}% <small>calculada ${number(calculated)}% · limite ${number(limit)}%</small>`;
    return card('DEFESA E EVASÃO',
      row('Defesa', limited(v.defense, v.effectiveDefense, v.maxDefense), 'stack') +
      row('Evasão', limited(v.evasion, v.effectiveEvasion, v.maxEvasion), 'stack') +
      row('Contra corpo a corpo', `${number(v.totalEvasionMelee)}%`) +
      row('Contra projéteis', `${number(v.totalEvasionProjectile)}%`) +
      row('Contra área', `${number(v.totalEvasionArea)}%`)) +
      card('RESISTÊNCIAS', RESISTANCES.map(([label, key, css]) =>
        row(label, limited(v[`resist${key}`], v[`effectiveResist${key}`], v[`maxResist${key}`]),
          `stack ${css}`)).join('')) +
      card('VIDA E MANA',
        row('Vida máxima', number(life.maxHp)) +
        row('Regeneração de Vida', `${number(v.lifeRegeneration)} por pulso`) +
        row('Mana máxima', number(mana.maxHp)) +
        row('Regeneração de Mana', `${number(v.manaRegeneration)} por pulso`) +
        row('Intervalo do pulso', `${number(v.regenerationInterval / 1000, 3)} s`)) +
      card('ESCUDO E AURA',
        row('Escudo máximo', number(energyShield.maxHp)) +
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

  show() {
    if (this.visible) return;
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
