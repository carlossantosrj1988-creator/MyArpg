// Efeitos no mapa ao ganhar XP e subir de nível.
export function showExperienceGain(scene, x, y, amount) {
  const text = scene.add.text(x, y - 40, `+${amount.toLocaleString('pt-BR')} XP`, {
    fontFamily: 'system-ui, sans-serif', fontSize: '16px', fontStyle: 'bold',
    color: '#e0b8ff', stroke: '#1a0b33', strokeThickness: 4
  }).setOrigin(0.5).setDepth(30);
  scene.tweens.add({
    targets: text, y: y - 82, alpha: { from: 1, to: 0 }, duration: 850, ease: 'Quad.easeIn',
    onComplete: () => text.destroy()
  });
}

export function showLevelUp(scene, player) {
  [0, 140].forEach((delay) => {
    const ring = scene.add.circle(player.x, player.y, 26).setStrokeStyle(5, 0xb45cff, 1).setDepth(12);
    scene.tweens.add({
      targets: ring, scale: 5, alpha: 0, delay, duration: 650, ease: 'Cubic.easeOut',
      onUpdate: () => ring.setPosition(player.x, player.y),
      onComplete: () => ring.destroy()
    });
  });
}
