import { getPlace } from '../config/stages.js';
import { BEACH_PROPS, MONSTER_SKINS, getSkinFile } from '../config/monsterSkins.js';
import { isSolid, keepInside } from '../systems/walls.js';
import { generateBeach } from '../systems/beachMap.js';
import { BeachStage } from '../systems/BeachStage.js';
import { PLAYER } from '../config/constants.js';
import { Player } from '../entities/Player.js';
import { createMap } from '../systems/MapSystem.js';
import { setupCamera } from '../systems/CameraSystem.js';
import { InputSystem } from '../systems/InputSystem.js';
import { EnemySystem } from '../systems/EnemySystem.js';
import { EnemyMovementSystem } from '../systems/EnemyMovementSystem.js';
import { CharacterAnimationSystem } from '../systems/CharacterAnimationSystem.js';
import { CombatSystem } from '../systems/CombatSystem.js';
import { BEAM } from '../config/afflictions.js';
import { FlameSkills } from '../systems/FlameSkills.js';
import { FlameArt } from '../ui/FlameArt.js';
import { PlaneRenderer } from '../title/PlaneRenderer.js';
import { SkillSystem } from '../systems/SkillSystem.js';
import { FaithShieldSystem } from '../systems/FaithShieldSystem.js';
import { GhostShroudSystem } from '../systems/GhostShroudSystem.js';
import { GhostEffects } from '../ui/GhostEffects.js';
import { PlayerLifeSystem } from '../systems/PlayerLifeSystem.js';
import { EnergyShieldSystem, getShieldLimit } from '../systems/EnergyShieldSystem.js';
import { RegenerationSystem } from '../systems/RegenerationSystem.js';
import { PotionSystem } from '../systems/PotionSystem.js';
import { SpiritSystem } from '../systems/SpiritSystem.js';
import { MonsterModSystem } from '../systems/MonsterModSystem.js';
import { StageMods, StageDebuffs } from '../systems/StageMods.js';
import { MobilitySystem } from '../systems/MobilitySystem.js';
import { InventorySystem } from '../systems/InventorySystem.js';
import { EquipmentSystem } from '../systems/EquipmentSystem.js';
import { PhaseStoneSystem } from '../systems/PhaseStoneSystem.js';
import { CurrencySystem } from '../systems/CurrencySystem.js';
import { DropGenerator } from '../systems/DropGenerator.js';
import { GroundItemSystem } from '../systems/GroundItemSystem.js';
import { SupportSystem } from '../systems/SupportSystem.js';
import { TwinSystem } from '../systems/TwinSystem.js';
import { TwinFighter } from '../systems/TwinFighter.js';
import { SupportEffects } from '../systems/SupportEffects.js';
import { SupportArt } from '../ui/SupportArt.js';
import { AttackSystem } from '../systems/AttackSystem.js';
import { CombatEffects } from '../ui/CombatEffects.js';
import { ExperienceSystem } from '../systems/ExperienceSystem.js';
import { EXPERIENCE_CONFIG } from '../config/experience.js';
import { getMonsterExperience } from '../config/monsterExperience.js';
import { HeroBody } from '../systems/HeroBody.js';
import { MobilityEffects } from '../ui/MobilityEffects.js';
import { captureHero, restoreHero, restoreResources, giveStarter } from '../systems/heroState.js';
import { ExtraLives } from '../systems/ExtraLives.js';
import { ContinueScreen } from '../title/ContinueScreen.js';
import { GameOverScreen } from '../title/GameOverScreen.js';
import { showExperienceGain, showLevelUp } from '../ui/ExperienceEffects.js';

const AUTOSAVE = 5000;

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  preload() {
    this.load.spritesheet('beach-props', getSkinFile('props'), { frameWidth: BEACH_PROPS.cell, frameHeight: BEACH_PROPS.cell });
    for (const [skin, { cell }] of Object.entries(MONSTER_SKINS)) this.load.spritesheet(skin, getSkinFile(skin), { frameWidth: cell, frameHeight: cell });
  }

  create() {
    // Toda fase usa a praia, até as outras existirem. Sem fase escolhida, é a arena vazia dos testes
    const stage = this.registry.get('stage');
    this.stageMap = stage ? generateBeach({ level: stage.level, seed: stage.seed }) : null;
    this.beach = null;
    this.rebooting = false;
    this.place = 'beach'; // o cenário atrás das telas. Por enquanto, todo mapa é a praia
    const walls = createMap(this, this.stageMap);
    const start = this.stageMap?.start ?? { x: 1200, y: 1200 };
    this.player = new Player(this, start.x, start.y);
    this.mobilityEffects = new MobilityEffects(this, this.player);
    this.mobility = new MobilitySystem(this.player, {
      isSolid: (x, y, r) => isSolid(walls, x, y, r),
      protect: (ms) => this.playerLife.protect(ms),
      onEffect: (type, data) => {
        this.mobilityEffects.show(type, data);
        if (type === 'teleport') this.flames?.interrupt(BEAM.blink);
      }
    });
    this.physics.add.collider(this.player, walls);

    const params = new URLSearchParams(location.search);
    for (const [name, stat] of [['ev', 'energyShield'], ['regen', 'lifeRegeneration']]) {
      const value = Number(params.get(name));
      if (value > 0) this.player.stats.addModifier({ stat, kind: 'flat', value });
    }
    this.experience = new ExperienceSystem({ level: this.player.stats.level });
    this.experience.setEnabled(EXPERIENCE_CONFIG.enabled);
    // Só para teste: ?xp=10 multiplica o XP recebido sem mudar a tabela
    this.experienceMultiplier = Math.min(Math.max(Number(params.get('xp')) || 1, 1), 1000);

    this.inventory = new InventorySystem(this);
    this.equipment = new EquipmentSystem({ inventory: this.inventory, stats: this.player.stats });
    this.currency = new CurrencySystem(this);
    this.stones = new PhaseStoneSystem(this);
    this.supports = new SupportSystem({ currency: this.currency });
    this.lives = new ExtraLives();
    this.twin = new TwinSystem(this);
    this.stageMods = new StageMods(this.registry.get('stage')?.stone);
    for (const stats of [this.player.stats, this.twin.stats]) stats.setModifiers('stage', this.stageMods.getPlayerModifiers());
    this.debuffs = new StageDebuffs(this.player.stats);
    this.fighter = null;
    this.walls = walls;
    this.dropGenerator = new DropGenerator(this);
    this.dropMultiplier = stage ? 3 : 50; // teste: na regra real (1) o comum quase não solta
    this.ground = new GroundItemSystem(this, this.player, walls, (drop) => this.collect(drop));
    this.save = this.registry.get('save');
    this.slot = this.save?.slots[this.registry.get('slot')] ?? null;
    this.loaded = false; // só grava depois de ler tudo, árvore inclusive
    this.sinceSave = 0;
    if (this.slot?.hero) restoreHero(this, this.slot.hero);
    else giveStarter(this, this.slot?.character);
    PlaneRenderer.who = this.slot?.character ?? 'errante';
    this.attacks = new AttackSystem({ stats: this.player.stats, equipment: this.equipment, supports: this.supports });
    this.combatEffects = new CombatEffects(this);

    setupCamera(this, this.player);
    this.inputSystem = new InputSystem(this);

    this.characterAnimations = new CharacterAnimationSystem(this);
    this.characterAnimations.registerSkins();
    this.enemyMovement = new EnemyMovementSystem(walls);
    this.enemySystem = new EnemySystem(
      this, this.player, walls, this.characterAnimations, this.enemyMovement,
      (enemy) => this.onEnemyKilled(enemy)
    );
    this.enemySystem.afflictions.onSpread = (enemy) => this.combatEffects.pyre(enemy, true, false); // a Queimada pulou
    this.monsterMods = this.enemySystem.monsterMods = new MonsterModSystem(this);
    if (stage) {
      this.enemySystem.setStage(stage.level, this.stageMods, this.stageMap);
      this.beach = new BeachStage(this, this.stageMap, () => this.backToCamp());
      this.save?.update(this.registry.get('slot'), { place: getPlace(stage.phase, stage.hard).name });
    }

    this.combatSystem = new CombatSystem(this, this.enemySystem, walls, {
      owner: this.player, effects: this.combatEffects, onHit: () => {
        this.recover('OnHit');
        this.mobility.recharge(this.player.stats.sum('hitRecharge') * 1000); // ascendência Combate Técnico
      }
    });
    this.supportEffects = new SupportEffects({
      player: this.player, enemySystem: this.enemySystem, combatSystem: this.combatSystem, attacks: this.attacks,
      art: new SupportArt(this), hurtPlayer: (amount) => this.playerLife.takeDamage(amount, { self: true })
    });
    this.combatSystem.supportEffects = this.supportEffects;
    this.skillSystem = new SkillSystem({
      player: this.player, enemySystem: this.enemySystem, combatSystem: this.combatSystem, attacks: this.attacks,
      effects: this.supportEffects, lock: (duration) => this.mobility.lock(duration)
    });
    this.flames = new FlameSkills({
      player: this.player, enemySystem: this.enemySystem, attacks: this.attacks, walls, onSelfBurn: (amount) => this.selfBurn(amount),
      onOff: (id, kind) => this.combatEffects.text(this.player.x, this.player.y - 44, kind === 'beam' ? 'SEM MANA' : 'POUCA VIDA', '#ffb040', 1.2)
    });
    this.flameArt = this.slot?.character === 'piromante' ? new FlameArt(this, this.combatEffects.fx) : null;
    this.energyShield = new EnergyShieldSystem(this.player.stats);
    this.faith = new FaithShieldSystem(this.player.stats);
    this.shrouds = new GhostShroudSystem(this.player.stats);
    this.ghostEffects = new GhostEffects(this);
    this.regeneration = new RegenerationSystem(this.player.stats);
    this.potions = new PotionSystem(this.player.stats);
    this.spirit = new SpiritSystem(this.player.stats);
    this.playerLife = new PlayerLifeSystem(
      this.player, this.enemySystem, () => this.gameOver(), (outcome, hit) => {
        const { held, self } = outcome;
        this.debuffs.onHit(outcome, hit);
        this.energyShield.interrupt();
        this.faith.add(held);
        if (self) return; // o golpe em si mesmo (Trauma) não derruba nem gasta mortalha
        this.shrouds.onHit();
        this.mobility.onDamage();
      }, (result) => {
        this.combatEffects.defended(this.player, result);
        if (result === 'blocked') this.recoverOnBlock();
      }
    );
    this.playerLife.onCritical = () => this.combatEffects.text(this.player.x, this.player.y - 48, 'CRÍTICO!', '#ff5a6a', 1.3);
    this.scene.launch('UI');
    this.watchSave();
  }

  // Chamado pela UIScene, onde mora a árvore
  finishLoading(treePanel) {
    this.treePanel = treePanel;
    if (this.slot?.hero) {
      treePanel.load(this.slot.hero.tree, this.slot.hero.ascendancy, this.slot.hero.ascendancyPoints);
      restoreResources(this, this.slot.hero);
    }
    this.heroBody = new HeroBody(this, this.player, this.equipment);
    this.twin.refresh();
    this.twin.rest();
    this.callTwin();
    this.loaded = true;
    this.saveNow();
    this.entry = JSON.parse(JSON.stringify(captureHero(this, treePanel.tree))); // como entrou na fase
  }

  // Grava de tempos em tempos, ao abrir e fechar painel e ao sair do navegador
  watchSave() {
    const save = () => this.saveNow();
    const hidden = () => { if (document.hidden) save(); };
    this.events.on('pause', save);
    this.events.on('resume', save);
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', save);
    this.events.once('shutdown', () => {
      this.events.off('pause', save);
      this.events.off('resume', save);
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', save);
      this.loaded = false;
    });
  }

  saveNow() {
    if (!this.loaded || !this.slot) return;
    this.sinceSave = 0;
    const hero = captureHero(this, this.treePanel.tree);
    this.save.update(this.registry.get('slot'), { hero, level: hero.level });
  }

  update(time, delta) {
    this.mobility.update(delta);
    const direction = this.inputSystem.getDirection();
    this.mobility.move(direction);
    keepInside(this.walls, this.player, PLAYER.radius);
    this.attacks.moving = !this.mobility.isCasting && (this.mobility.isRolling || Math.hypot(direction.x, direction.y) > 0);
    this.enemySystem.update(delta);
    this.monsterMods.update(delta);
    this.beach?.update(delta);
    this.playerLife.update(delta);
    if (this.playerLife.health.isDead) return;
    this.debuffs.update(delta);
    this.energyShield.update(delta);
    this.faith.update(delta);
    this.shrouds.update(delta);
    this.ghostEffects.update(delta, this.player, this.shrouds.count);
    this.regeneration.update(delta);
    this.potions.update(delta);
    if (!this.mobility.isStunned) { // caído não ataca
      if (!this.attacks.resting) this.skillSystem.update(delta);
      this.flames.update(delta, this.mobility.isRolling || this.mobility.sprinting);
    } else this.flames.beam = this.flames.mantle = null;
    this.player.burden = this.flames.beam ? BEAM.walk / 100 : 1; // soltando o feixe, anda devagar
    this.fighter?.update(delta, this.skillSystem.enabled);
    this.supportEffects.update(delta);
    this.combatSystem.update(delta);
    this.flameArt?.update(delta, this.flames, this.enemySystem.afflictions);
    this.ground.update(delta);
    this.player.animate(delta);
    if (this.slot) this.slot.playedMs += delta;
    if ((this.sinceSave += delta) >= AUTOSAVE) this.saveNow();
  }

  // Os botões de habilidade: o ataque primeiro, e as de ligar depois. Quem só tem uma de ligar usa o botão grande nela
  getSkillButtons() {
    const flames = this.supports.toggles.map((id) => ({ id, flame: true, on: this.flames.isOn(id), charges: id === 'lingua' ? this.flames.charges : 0, held: id === 'lingua' && this.flames.held }));
    return this.attacks.resting ? flames : [{ id: this.supports.using, on: this.skillSystem.enabled }, ...flames];
  }
  useSkill(index = 0) {
    const button = this.getSkillButtons()[index];
    if (button?.flame) this.flames.toggle(button.id); else if (button) this.skillSystem.toggle();
  }

  // Manto Ardente: o fogo que ela leva passa pela resistência a fogo, come o Escudo antes da Vida e nunca mata
  selfBurn(amount) {
    const { stats } = this.player;
    const taken = amount * Math.max(0, 1 - stats.values.effectiveResistFire / 100);
    const absorbed = Math.min(stats.energyShield.hp, taken);
    if (absorbed > 0) stats.energyShield.set(stats.energyShield.hp - absorbed);
    stats.life.set(Math.max(1, stats.life.hp - (taken - absorbed)));
    this.energyShield.interrupt();
  }

  onEnemyKilled(enemy) {
    const { x, y, type } = enemy;
    const bonus = this.stageMods.getDropBonus();
    this.ground.spawn(x, y, this.dropGenerator.generate({
      level: type.level, category: type.category, modifiers: type.modifiers, quantityPercent: bonus.quantityPercent,
      rarityPercent: this.player.stats.sum('itemRarity') + bonus.rarityPercent, chanceMultiplier: this.dropMultiplier
    }));
    if (this.slot) this.slot.kills++;
    this.gainExperience(enemy);
    if (type.boss?.main && !this.enemySystem.group.getChildren().some((other) => other.type.boss?.main)) this.beach?.win();
  }

  // Equipamento vai para a mochila; pedra, para as 20 do personagem; moeda e suporte, para a bolsa
  collect(drop) {
    if (drop.kind === 'equipment') {
      if (this.inventory.add(drop.item)) return true;
      this.combatEffects.text(this.player.x, this.player.y - 40, 'MOCHILA CHEIA', '#ff7a8b');
      return false;
    }
    if (drop.kind === 'stone') {
      if (this.stones.add(drop)) return true;
      this.combatEffects.text(this.player.x, this.player.y - 40, 'JÁ TEM 20 PEDRAS', '#ff7a8b');
      return false;
    }
    this.currency.add(drop);
    return true;
  }

  // Vida e Mana ao acertar ou ao matar, por monstro
  recover(moment) {
    const { stats } = this.player;
    if (stats.life.isDead || (moment === 'OnHit' && stats.sum('noHitRecovery'))) return;
    for (const name of ['life', 'mana']) {
      const amount = stats.sum(`${name}${moment}`) * (name === 'life' ? stats.product('moreRecovery') : 1);
      if (amount) stats[name].set(stats[name].hp + amount);
    }
  }

  // Implícitos de Vírus do escudo
  recoverOnBlock() {
    const { stats } = this.player;
    for (const [resource, stat] of [['life', 'lifeOnBlock'], ['energyShield', 'shieldOnBlock']]) {
      const part = stats.sum(stat) * stats.product('moreRecovery') / 100;
      if (part) stats[resource].set(stats[resource].hp + stats[resource].maxHp * part);
    }
  }

  gainExperience({ x, y, type }) {
    this.recover('OnKill');
    const amount = getMonsterExperience({
      phaseBaseExperience: type.level, category: type.category, individualModifiers: type.modifiers ?? 0
    }) * this.experienceMultiplier;
    const result = this.experience.addExperience(amount);
    if (result.disabled) return;
    showExperienceGain(this, x, y, amount);
    if (!result.levelsGained) return;
    this.player.stats.setLevel(result.level);
    this.equipment.refresh();
    this.twin.refresh();
    this.mobility.setLevel(result.level);
    this.restoreOnLevelUp();
    showLevelUp(this, this.player);
    this.events.emit('level-up', result.level);
  }

  // Subiu de nível: Vida, Mana e Escudo de Vida cheios (o Escudo, até onde ele pode voltar)
  restoreOnLevelUp() {
    const { stats } = this.player;
    if (stats.life.isDead) return;
    stats.life.refill();
    stats.mana.refill();
    stats.energyShield.set(Math.max(stats.energyShield.hp, getShieldLimit(stats)));
  }

  // Irmãos de Combate: a duplicata entra, ou sai se a passiva foi tirada
  callTwin() {
    const here = this.fighter?.active;
    const wanted = this.twin.enabled && !this.twin.dead;
    if (wanted && !here) this.fighter = new TwinFighter(this, this.twin, { walls: this.walls, onDeath: () => this.saveNow() });
    if (!wanted && here) { this.fighter.remove(); this.fighter = null; }
  }

  // O fim da fase, ou sair antes pelo menu
  backToCamp() {
    this.saveNow();
    this.scene.stop('UI');
    this.scene.start('Camp');
  }

  // Caiu. Com vida extra, ela vai sozinha; sem nenhuma, a tela CONTINUE?
  gameOver() {
    if (this.rebooting) return;
    const life = this.lives.take();
    if (life === 'backup') {
      this.playerLife.revive();
      this.combatEffects.fx.rebirth(this.player);
      this.combatEffects.text(this.player.x, this.player.y - 60, 'BACKUP!', '#6fd8ff', 2);
      this.saveNow();
      return;
    }
    if (life === 'reboot') {
      this.rebooting = true;
      this.player.body.setVelocity(0, 0);
      this.player.fall(true);
      this.combatEffects.text(this.player.x, this.player.y - 50, 'REBOOT!', '#5affb0', 2);
      this.cameras.main.fadeOut(1100, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => { this.dropLoot(); this.scene.stop('UI'); this.scene.restart(); });
      return;
    }
    this.player.body.setVelocity(0, 0);
    this.scene.get('UI').joystick?.reset();
    this.scene.pause('UI');
    this.scene.pause();
    this.player.fall(true);
    const loses = Boolean(this.slot && this.registry.get('stage')); // na arena de teste, morrer não apaga o personagem
    this.death = new ContinueScreen({
      loses,
      amount: this.currency.get({ kind: 'currency', id: 'continue' }),
      onUse: () => this.useContinue(),
      onEnd: () => { if (loses) this.endGame(); else this.backToCamp(); }
    });
  }

  // Acabou: o personagem e o que ele carregava se vão na hora, antes da cena. O baú fica
  endGame() {
    this.loaded = false; // nada mais grava por cima
    this.save.bury(this.registry.get('slot'));
    this.death = new GameOverScreen({ onDone: () => { this.scene.stop('UI'); this.scene.start('Menu', { skipTitle: true }); } });
  }

  useContinue() {
    this.currency.spend({ kind: 'currency', id: 'continue' });
    this.dropLoot();
    this.scene.stop('UI');
    this.scene.start('Camp');
  }

  // Reboot e Continue: o que foi pego na fase fica para trás. Nível e pontos ficam
  dropLoot() {
    if (!this.slot || !this.entry) return;
    const hero = captureHero(this, this.treePanel.tree);
    const now = new Map(hero.currency);
    hero.backpack = this.entry.backpack;
    hero.equipped = this.entry.equipped;
    hero.currency = this.entry.currency.map(([key, amount]) => [key, Math.min(amount, now.get(key) ?? 0)]).filter(([, amount]) => amount > 0);
    const left = hero.stones.map((stone) => JSON.stringify(stone));
    hero.stones = this.entry.stones.filter((stone) => { const at = left.indexOf(JSON.stringify(stone)); if (at >= 0) left.splice(at, 1); return at >= 0; });
    this.loaded = false; // nada mais grava por cima
    this.save.update(this.registry.get('slot'), { hero, level: hero.level });
  }
}
