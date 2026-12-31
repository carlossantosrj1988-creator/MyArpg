import { RotateNotice } from './ui/landscape.js';
import { createGameConfig } from './config/gameConfig.js';
import { MenuScene } from './scenes/MenuScene.js';
import { CampScene } from './scenes/CampScene.js';
import { GameScene } from './scenes/GameScene.js';
import { UIScene } from './scenes/UIScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';

const game = new Phaser.Game(createGameConfig([MenuScene, CampScene, GameScene, UIScene, GameOverScene]));
new RotateNotice(game);
window.jogo = game; // o aviso de versão nova confere se há luta
