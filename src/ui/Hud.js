import { POTIONS } from '../config/potions.js';
import { MOBILITY_UNLOCK_LEVEL } from '../config/mobility.js';

// HUD da partida em HTML sobre o jogo (mesmo visual da árvore e do Status).
// Só os botões recebem toque; o resto deixa o dedo passar para o joystick e as habilidades.
const icon = (paths) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  status: icon('<circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 3.5-8 8-8s8 3 8 8"/>'),
  items: icon('<path d="M5 8h14l1 13H4z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
  passives: icon('<circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="3.5" r="2"/><circle cx="4.5" cy="19" r="2"/><circle cx="19.5" cy="19" r="2"/><path d="M12 5.5v4M10 14l-4 3.5M14 14l4 3.5"/>'),
  choose: icon('<path d="M4 5l7 7-7 7M12 5l7 7-7 7"/>'),
  roll: icon('<path d="M20 12a8 8 0 1 1-3-6.2M20 3v4h-4"/><circle cx="12" cy="12" r="2"/>'),
  teleport: icon('<path d="M13 2L5 13h6l-1 9 9-12h-6z"/>'),
  sprint: icon('<circle cx="14" cy="4.5" r="2"/><path d="M7 10l5-2 3 4 4 1M12 8l-2 6 4 3-1 5M10 14l-2 4H4"/>'),
  leave: icon('<path d="M3 11l9-8 9 8M6 9v11h12V9M10 20v-6h4v6"/>'),
  lock: icon('<path d="M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3"/>')
};

// Seringa: o êmbolo acompanha o líquido (cheia = pronta, esvazia ao usar, enche na recarga)
const FLUID = 42;
const SYRINGE = `
  <svg class="syringe" viewBox="0 0 118 34" aria-hidden="true">
    <path class="metal" d="M2 17h17"/>
    <path class="hub" d="M18 12h7v10h-7z"/>
    <rect class="glass" x="25" y="6" width="47" height="22" rx="2"/>
    <rect class="fluid" x="27" y="8" width="${FLUID}" height="18"/>
    <path class="shine" d="M29 11h38"/>
    <path class="marks" d="M36 28v-6M45 28v-6M54 28v-6M63 28v-6"/>
    <path class="metal thick" d="M73 3v28"/>
    <g class="plunger">
      <rect class="rubber" x="26" y="8" width="4" height="18"/>
      <path class="metal" d="M30 17h42"/>
      <path class="metal thick" d="M72 8v18"/>
    </g>
  </svg>`;

const show = (value) => (Math.floor(value * 10 + 1e-6) / 10).toLocaleString('pt-BR');
const setText = (element, text) => { if (element.textContent !== text) element.textContent = text; };

export class Hud {
  // actions: { status, items, passives, chooseMobility, useMobility, pickUp, leave }
  constructor(scene, game, passiveTree, actions) {
    this.stats = game.player.stats;
    this.experience = game.experience;
    this.passiveTree = passiveTree;
    this.potions = game.potions;
    this.mobility = game.mobility;
    this.ground = game.ground;
    this.inventory = game.inventory;
    this.root = document.createElement('div');
    this.root.className = 'hud';
    this.root.innerHTML = `
      <div class="hud-level"><small>NÍVEL</small><b></b></div>
      <div class="hud-bars">
        <div class="hud-shield"><i></i>
          <div class="hud-bar life"><em></em><i></i><b></b></div>
        </div>
        <div class="hud-bar mana"><i></i><b></b></div>
        <span class="hud-shield-text"></span>
      </div>
      <nav class="hud-menu">
        <button type="button" data-action="status">${ICONS.status}STATUS</button>
        <button type="button" data-action="items">${ICONS.items}ITENS<span class="hud-bag"></span></button>
        <button type="button" data-action="passives">${ICONS.passives}PASSIVAS<span class="hud-points" hidden></span></button>
        <button type="button" data-action="leave">${ICONS.leave}BASE</button>
      </nav>
      <div class="hud-levelup"></div>
      <button type="button" class="hud-move" data-action="move"><span class="hud-move-icon"></span><b></b></button>
      <button type="button" class="hud-pick" data-action="pick" hidden>PEGAR<b></b></button>
      <div class="hud-potions">
        <button type="button" class="life" data-action="life">${SYRINGE}<b></b></button>
        <button type="button" class="mana" data-action="mana">${SYRINGE}<b></b></button>
      </div>
      <div class="hud-xp"><i></i></div>`;
    const find = (selector) => this.root.querySelector(selector);
    this.pickButton = find('.hud-pick');
    this.pickLabel = find('.hud-pick b');
    this.bagLabel = find('.hud-bag');
    this.levelLabel = find('.hud-level b');
    this.xpFill = find('.hud-xp i');
    this.points = find('.hud-points');
    this.passivesButton = find('[data-action=passives]');
    this.levelUpLabel = find('.hud-levelup');
    this.moveButton = find('.hud-move');
    this.moveIcon = find('.hud-move-icon');
    this.moveLabel = find('.hud-move b');
    this.potionViews = Object.fromEntries(['life', 'mana'].map((type) => {
      const button = find(`.hud-potions .${type}`);
      return [type, { button, label: button.querySelector('b'),
        fluid: button.querySelector('.fluid'), plunger: button.querySelector('.plunger') }];
    }));

    // Poção age ao encostar o dedo; os menus, ao soltar
    this.bind(find('[data-action=life]'), 'pointerdown', () => this.potions.use('life'));
    this.bind(find('[data-action=mana]'), 'pointerdown', () => this.potions.use('mana'));
    this.bind(this.pickButton, 'pointerdown', actions.pickUp);
    this.bind(find('[data-action=status]'), 'pointerup', actions.status);
    this.bind(find('[data-action=passives]'), 'pointerup', actions.passives);
    this.bind(find('[data-action=items]'), 'pointerup', actions.items);
    this.bind(find('[data-action=leave]'), 'pointerup', actions.leave);
    // Usar é ao encostar (reação rápida); escolher é ao soltar, como os menus.
    // "pressed" evita que o toque que confirma a escolha já gaste o movimento.
    let pressed = false;
    this.bind(this.moveButton, 'pointerdown', () => {
      const { unlocked, selected } = this.mobility.getState();
      pressed = unlocked && !selected;
      if (selected) actions.useMobility();
    });
    this.moveButton.addEventListener('pointerup', () => {
      if (pressed) actions.chooseMobility();
      pressed = false;
    });

    const { life, mana, energyShield } = game.player.stats;
    const lifeBar = find('.hud-bar.life');
    const shieldText = find('.hud-shield-text');
    const drawBar = (bar) => {
      const fills = bar.querySelectorAll('i, em');
      let previous = 0;
      return (hp, maxHp) => {
        const ratio = maxHp > 0 ? Math.min(1, Math.max(0, hp / maxHp)) : 0;
        // O rastro claro mostra só o dano; ao curar ele acompanha a barra
        bar.classList.toggle('healing', ratio > previous);
        previous = ratio;
        for (const fill of fills) fill.style.transform = `scaleX(${ratio})`;
        bar.classList.toggle('low', ratio <= 0.3);
        setText(bar.querySelector('b'), `${show(hp)} / ${show(maxHp)}`);
      };
    };
    this.watch(scene, life, drawBar(lifeBar));
    this.watch(scene, mana, drawBar(find('.hud-bar.mana')));
    this.watch(scene, energyShield, (hp, maxHp) => {
      find('.hud-shield > i').style.transform = `scaleX(${maxHp > 0 ? hp / maxHp : 0})`;
      setText(shieldText, maxHp > 0 ? `ESCUDO ${Math.floor(hp)} / ${Math.floor(maxHp)}` : '');
    });

    this.update();
    document.getElementById('game').appendChild(this.root);
    const levelUp = (level) => this.showLevelUp(level);
    game.events.on('level-up', levelUp);
    scene.events.once('shutdown', () => game.events.off('level-up', levelUp));
    scene.events.on('pause', () => this.setVisible(false)); // Game Over
    scene.events.on('resume', () => this.setVisible(true));
    scene.events.once('shutdown', () => this.root.remove());
  }

  // O toque no botão não chega ao jogo nem gera um clique extra no que abrir por cima
  bind(button, type, action) {
    for (const event of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchmove']) {
      button.addEventListener(event, (e) => e.stopPropagation(), { passive: true });
    }
    button.addEventListener('touchend', (e) => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); });
    if (action) button.addEventListener(type, () => action());
  }

  watch(scene, health, draw) {
    draw(health.hp, health.maxHp);
    health.on('change', draw);
    scene.events.once('shutdown', () => health.off('change', draw));
  }

  setVisible(visible) {
    if (this.root.hidden === visible) this.root.hidden = !visible;
  }

  showLevelUp(level) {
    setText(this.levelUpLabel, `NÍVEL ${level}`);
    this.levelUpLabel.classList.remove('show');
    void this.levelUpLabel.offsetWidth; // reinicia a animação se subir dois níveis seguidos
    this.levelUpLabel.classList.add('show');
  }

  updateExperience() {
    const { level, experience, experienceToNextLevel } = this.experience.snapshot();
    const total = experience + experienceToNextLevel;
    const ratio = total > 0 ? experience / total : 1;
    if (this.xpRatio !== ratio) {
      this.xpRatio = ratio;
      this.xpFill.style.transform = `scaleX(${ratio})`;
    }
    setText(this.levelLabel, String(level));
    const free = this.passiveTree.freePoints();
    setText(this.points, String(free));
    this.points.hidden = free <= 0;
    this.passivesButton.classList.toggle('has-points', free > 0);
  }

  update() {
    this.updateExperience();
    for (const [type, view] of Object.entries(this.potionViews)) {
      const { charges, cooldown, remaining, active } = this.potions.getState(type);
      const refill = POTIONS.rechargeTime - POTIONS.duration;
      const level = active ? remaining / POTIONS.duration
        : charges > 0 ? 1 : Math.max(0, 1 - cooldown / refill);
      const width = Math.round(FLUID * level * 4) / 4;
      if (view.width !== width) {
        view.width = width;
        view.fluid.setAttribute('width', width);
        view.plunger.setAttribute('transform', `translate(${width})`);
      }
      const ready = charges > 0 && !active;
      view.button.classList.toggle('ready', ready);
      view.button.classList.toggle('active', active);
      setText(view.label, active ? 'INJETANDO' : ready
        ? (type === 'life' ? 'VIDA' : 'MANA') : `${Math.ceil(cooldown / 1000)}s`);
    }

    this.updateMobility();
    this.updateGround();
  }

  updateGround() {
    const { nearest } = this.ground;
    this.pickButton.hidden = !nearest;
    if (nearest) {
      setText(this.pickLabel, nearest.name);
      this.pickButton.style.setProperty('--tone', nearest.color);
    }
    setText(this.bagLabel, `${this.inventory.items.length}/${this.inventory.capacity}`);
    this.bagLabel.classList.toggle('full', this.inventory.free <= 0);
  }

  updateMobility() {
    const { unlocked, selected, option, cooldownRemaining, sprinting, stunned } = this.mobility.getState();
    const key = !unlocked ? 'lock' : selected ?? 'choose';
    if (this.moveIconKey !== key) {
      this.moveIconKey = key;
      this.moveIcon.innerHTML = ICONS[key];
      this.moveButton.classList.toggle('choose', key === 'choose');
    }
    const waiting = cooldownRemaining > 0;
    this.moveButton.classList.toggle('ready', unlocked && !waiting && !stunned);
    this.moveButton.classList.toggle('active', sprinting);
    const progress = waiting ? Math.round((1 - cooldownRemaining / option.cooldown) * 100) : 0;
    if (this.moveProgress !== progress) {
      this.moveProgress = progress;
      this.moveButton.style.setProperty('--progress', `${progress}%`);
    }
    setText(this.moveLabel, !unlocked ? `NÍVEL ${MOBILITY_UNLOCK_LEVEL}` : !selected ? 'ESCOLHER'
      : stunned ? 'CAÍDO' : sprinting ? 'PARAR'
      : waiting ? `${Math.ceil(cooldownRemaining / 1000)}s` : option.short);
  }
}
