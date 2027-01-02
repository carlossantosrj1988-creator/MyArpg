import { PLAYER, COLORS } from '../config/constants.js';
import { PlayerStats } from './PlayerStats.js';

const STEP = Math.PI / 4; // 45 graus = 8 direções
const SCALE = 2;      // pontos da tela por pixel do desenho, como os monstros
const FOOT = 19 / 64; // onde o pé fica no quadro, de baixo para cima
const STRIDE = 78;    // px andados em um passo completo
const HURT = 0xff6a6a;

export class Player extends Phaser.GameObjects.Container {
  constructor(scene, x, y, { stats = new PlayerStats(), color = COLORS.player } = {}) {
    super(scene, x, y);
    this.stats = stats;
    this.color = color;
    this.facing = 0; // ângulo para onde está virado

    this.shape = scene.add.circle(0, 0, PLAYER.radius, color);
    this.pointer = scene.add.circle(PLAYER.radius, 0, 6, COLORS.facing);
    this.add([this.shape, this.pointer]);

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setSize(PLAYER.radius * 2, PLAYER.radius * 2);
    this.body.setCircle(PLAYER.radius);
    this.body.setCollideWorldBounds(true);
    this.setDepth(10);
  }

  // O corpo ficou pronto (src/systems/HeroBody.js): sai o círculo, e fica um anel no chão para não se perder no meio do bando
  dress(look) {
    this.look = look;
    if (this.sprite) { this.sprite.setTexture(look.texture, 0); return; }
    this.shape.setVisible(false);
    this.pointer.setVisible(false);
    const ring = this.scene.add.graphics();
    for (let i = 0; i < 28; i++) ring.fillStyle(this.color, i % 7 ? 0.9 : 0.35).fillRect(Math.round(Math.cos(i / 28 * Math.PI * 2) * 22 / 2) * 2 - 1, Math.round(Math.sin(i / 28 * Math.PI * 2) * 11 / 2) * 2 + PLAYER.radius - 4, 3, 3);
    ring.fillStyle(0x000000, 0.28).fillEllipse(0, PLAYER.radius - 2, 36, 16);
    this.sprite = this.scene.add.sprite(0, PLAYER.radius, look.texture, 0).setOrigin(0.5, 1 - FOOT).setScale(SCALE);
    this.addAt(ring, 0);
    this.add(this.sprite);
  }

  // kind: 'strike', 'back' ou 'shoot'. Vira para o alvo enquanto dura
  act(kind, angle, duration) { this.action = { kind, angle, duration, time: 0 }; }

  animate(delta) {
    const { sprite, look, action, body } = this;
    if (!sprite) return;
    const speed = this.fallen ? 0 : Math.hypot(body.velocity.x, body.velocity.y);
    let pose = 'stand', part = 0, angle = this.facing;
    if (action && (action.time += delta) < action.duration) { pose = action.kind; part = action.time / action.duration; angle = action.angle; }
    else {
      this.action = null;
      if (speed > 12) { pose = 'walk'; this.walked = ((this.walked ?? 0) + speed * delta / 1000 / STRIDE) % 1; part = this.walked; }
    }
    const way = ((Math.round(angle / STEP) % 8) + 8) % 8;
    const [first, count] = look.columns[pose];
    sprite.setFrame(way * look.across + first + Math.min(count - 1, Math.floor(part * count)));
  }

  // Amassa o desenho por um instante. Serve para o círculo e para o corpo
  squash(x, y = x) { if (this.sprite) this.sprite.setScale(SCALE * x, SCALE * y); else this.shape.setScale(x, y); }

  // Caiu: deitado no chão até levantar
  fall(down) {
    this.fallen = down;
    if (this.sprite) this.sprite.setAngle(down ? 90 : 0).setPosition(down ? -22 : 0, PLAYER.radius - (down ? 12 : 0));
    else { this.shape.setScale(down ? 1.3 : 1, down ? 0.6 : 1); this.pointer.setVisible(!down); }
  }

  // Vermelho no momento do golpe e piscando enquanto está invulnerável
  showDamage(remaining, total) {
    const hurt = remaining > total - 150;
    if (!this.sprite) this.shape.setFillStyle(hurt ? 0xff4d4d : this.color);
    else if (hurt) this.sprite.setTint(HURT); else this.sprite.clearTint();
    this.setAlpha(Math.floor(remaining / 100) % 2 ? 0.35 : 1);
  }

  // direction: { x, y }, com comprimento entre 0 e 1
  move({ x, y }, multiplier = 1) {
    const strength = Math.min(Math.hypot(x, y), 1);
    if (strength === 0) {
      this.body.setVelocity(0, 0);
      return;
    }
    const angle = Math.round(Math.atan2(y, x) / STEP) * STEP;
    const speed = PLAYER.speed * strength * multiplier * (this.burden ?? 1) * (1 + this.stats.sum('movementSpeed') / 100) * this.stats.product('moreMovement');
    this.facing = angle;
    this.body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    this.pointer.setPosition(Math.cos(angle) * PLAYER.radius, Math.sin(angle) * PLAYER.radius);
  }
}
