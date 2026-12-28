import { MAP } from '../config/constants.js';
import { Player } from '../entities/Player.js';
import { createMap } from '../systems/MapSystem.js';
import { setupCamera } from '../systems/CameraSystem.js';
import { InputSystem } from '../systems/InputSystem.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create() {
    const walls = createMap(this);
    this.player = new Player(this, MAP.width / 2, MAP.height / 2);
    this.physics.add.collider(this.player, walls);
    setupCamera(this, this.player);
    this.inputSystem = new InputSystem(this);
    this.scene.launch('UI');
  }

  update() {
    this.player.move(this.inputSystem.getDirection());
  }
}
