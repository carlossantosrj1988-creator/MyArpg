import { MAP } from '../config/constants.js';
import { Player } from '../entities/Player.js';
import { createMap } from '../systems/MapSystem.js';
import { setupCamera } from '../systems/CameraSystem.js';
import { InputSystem } from '../systems/InputSystem.js';
import { EnemySystem } from '../systems/EnemySystem.js';
import { CombatSystem } from '../systems/CombatSystem.js';
import { SkillSystem } from '../systems/SkillSystem.js';
import { PlayerLifeSystem } from '../systems/PlayerLifeSystem.js';
import { EnergyShieldSystem } from '../systems/EnergyShieldSystem.js';
import { RegenerationSystem } from '../systems/RegenerationSystem.js';
import { PotionSystem } from '../systems/PotionSystem.js';
import { SpiritSystem } from '../systems/SpiritSystem.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  preload() {
    this.load.image('ashen-brute', 'assets/monsters/ashen_brute/ashen_brute_idle_preview.png');
  }

  create() {
    const walls = createMap(this);
    this.player = new Player(this, MAP.width / 2, MAP.height / 2);
    this.physics.add.collider(this.player, walls);
    // Só para testes, pelo endereço: ?ev=100 (Flat de EV) e ?regen=2 (Vida por pulso)
    const params = new URLSearchParams(location.search);
    for (const [name, stat] of [['ev', 'energyShield'], ['regen', 'lifeRegeneration']]) {
      const value = Number(params.get(name));
      if (value > 0) this.player.stats.addModifier({ stat, kind: 'flat', value });
    }
    setupCamera(this, this.player);
    this.inputSystem = new InputSystem(this);
    this.enemySystem = new EnemySystem(this, this.player, walls);
    this.combatSystem = new CombatSystem(this, this.enemySystem, walls);
    this.skillSystem = new SkillSystem({
      player: this.player,
      enemySystem: this.enemySystem,
      combatSystem: this.combatSystem
    });
    this.energyShield = new EnergyShieldSystem(this.player.stats);
    this.regeneration = new RegenerationSystem(this.player.stats);
    this.potions = new PotionSystem(this.player.stats);
    this.spirit = new SpiritSystem(this.player.stats);
    this.playerLife = new PlayerLifeSystem(this.player, this.enemySystem,
      () => this.gameOver(), () => this.energyShield.interrupt());
    this.scene.launch('UI');
  }

  update(time, delta) {
    this.player.move(this.inputSystem.getDirection());
    this.enemySystem.update(delta);
    this.playerLife.update(delta);
    if (this.playerLife.health.isDead) return;
    this.energyShield.update(delta);
    this.regeneration.update(delta);
    this.potions.update(delta);
    this.skillSystem.update(delta);
    this.combatSystem.update();
  }

  gameOver() {
    this.player.body.setVelocity(0, 0);
    this.scene.get('UI').joystick?.reset();
    this.scene.pause('UI');
    this.scene.pause();
    this.scene.launch('GameOver');
  }
}
