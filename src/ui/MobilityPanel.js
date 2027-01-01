import { padControl } from '../systems/PadControl.js';
import { DomPad } from './padHandlers.js';
import { MOBILITY_OPTIONS } from '../config/mobility.js';

// Escolha permanente da mobilidade. Tocar no cartão só seleciona; o botão de baixo confirma.
export class MobilityPanel {
  constructor(scene, mobility, onClose) {
    this.mobility = mobility;
    this.onClose = onClose;
    this.visible = false;
    this.root = document.createElement('div');
    this.root.className = 'status-panel mobility-panel';
    this.root.hidden = true;
    this.root.innerHTML = `
      <header>
        <h2>ESCOLHA SUA MOBILIDADE</h2>
        <button type="button" class="st-close" aria-label="Fechar">✕</button>
      </header>
      <main>${Object.entries(MOBILITY_OPTIONS).map(([id, option]) => `
        <button type="button" class="st-card" data-option="${id}">
          <h3>${option.label}</h3><p>${option.description}</p>
          <small>Recarga: ${option.cooldown / 1000} s</small>
        </button>`).join('')}</main>
      <footer><button type="button" class="mobility-confirm"></button></footer>`;
    this.cards = [...this.root.querySelectorAll('[data-option]')];
    this.confirm = this.root.querySelector('.mobility-confirm');

    for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel',
      'mousedown', 'mousemove', 'mouseup', 'pointerdown', 'pointerup']) {
      this.root.addEventListener(type, (event) => event.stopPropagation(), { passive: true });
    }
    this.root.querySelector('.st-close').addEventListener('click', () => this.hide());
    for (const card of this.cards) {
      card.addEventListener('click', () => this.select(card.dataset.option));
    }
    this.confirm.addEventListener('click', () => {
      if (this.mobility.choose(this.option)) this.hide();
    });
    document.getElementById('game').appendChild(this.root);
    padControl.add(this.root, new DomPad(this.root, { cancel: () => this.hide() }));
    scene.events.once('shutdown', () => this.root.remove());
  }

  select(id) {
    this.option = id;
    for (const card of this.cards) card.classList.toggle('on', card.dataset.option === id);
    this.confirm.disabled = !id;
    this.confirm.textContent = id
      ? `FICAR COM ${MOBILITY_OPTIONS[id].label} PARA SEMPRE` : 'TOQUE EM UMA PARA ESCOLHER';
  }

  show() {
    this.visible = true;
    this.root.hidden = false;
    this.select(null);
  }

  hide() {
    if (!this.visible) return;
    this.visible = false;
    this.root.hidden = true;
    this.onClose?.();
  }
}
