// Os corpos dos monstros ficam no mapa e não têm colisor: são só desenho. O Necromante e o Detonador usam.
const MOST = 150; // trava para não pesar no celular: passou disso, o mais velho some. Teste

export class Corpses {
  constructor(scene) { this.scene = scene; this.list = []; }

  // who: o que é preciso para ele voltar à vida
  add(enemy, who) {
    const { sprite } = enemy;
    if (!sprite) return;
    const side = Math.random() < 0.5 ? -1 : 1;
    const view = this.scene.add.image(enemy.x, enemy.y + 8, sprite.texture.key, sprite.frame.name)
      .setOrigin(0.5, 0.75).setScale(sprite.scaleX, sprite.scaleY).setTint(0x8a8a96).setDepth(6);
    this.scene.tweens.add({ targets: view, rotation: side * Math.PI / 2, alpha: 0.75, duration: 260, ease: 'Quad.easeIn' });
    this.list.push({ x: enemy.x, y: enemy.y, view, ...who });
    if (this.list.length > MOST) this.remove(this.list[0]);
  }

  remove(corpse) {
    const at = this.list.indexOf(corpse);
    if (at < 0) return;
    this.list.splice(at, 1);
    corpse.view.destroy();
  }

  clear() { for (const { view } of this.list) view.destroy(); this.list = []; }
}
