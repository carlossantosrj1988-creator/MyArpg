export function createGameConfig(scenes) {
  return {
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#10151c',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: '100%',
      height: '100%',
      fullscreenTarget: 'game'
    },
    physics: {
      default: 'arcade',
      arcade: { debug: false }
    },
    input: { activePointers: 3 },
    scene: scenes
  };
}
