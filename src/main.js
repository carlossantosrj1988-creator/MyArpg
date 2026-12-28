import { createGameConfig } from './config/gameConfig.js';
import { MenuScene } from './scenes/MenuScene.js';
import { GameScene } from './scenes/GameScene.js';
import { UIScene } from './scenes/UIScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';

new Phaser.Game(createGameConfig([MenuScene, GameScene, UIScene, GameOverScene]));
