import { PlayerStats } from '../entities/PlayerStats.js';
import { ExperienceSystem } from '../systems/ExperienceSystem.js';
import { EXPERIENCE_CONFIG } from '../config/experience.js';
import { InventorySystem } from '../systems/InventorySystem.js';
import { EquipmentSystem } from '../systems/EquipmentSystem.js';
import { PhaseStoneSystem, StoneStash } from '../systems/PhaseStoneSystem.js';
import { CurrencySystem } from '../systems/CurrencySystem.js';
import { ExtraLives } from '../systems/ExtraLives.js';
import { MobilitySystem } from '../systems/MobilitySystem.js';
import { SupportSystem } from '../systems/SupportSystem.js';
import { AttackSystem } from '../systems/AttackSystem.js';
import { StashSystem } from '../systems/StashSystem.js';
import { captureHero, restoreHero, restoreResources, giveStarter } from '../systems/heroState.js';
import { StatusPanel } from '../ui/StatusPanel.js';
import { ItemsPanel } from '../ui/ItemsPanel.js';
import { PassiveTreePanel } from '../ui/PassiveTreePanel.js';
import { PlaneRenderer } from '../title/PlaneRenderer.js';
import { CampScreen } from '../title/CampScreen.js';
import { OptionsScreen } from '../title/OptionsScreen.js';
import { TrainingScreen } from '../title/TrainingScreen.js';
import { TwinSystem } from '../systems/TwinSystem.js';
import { SkillScreen } from '../title/SkillScreen.js';
import { getItemBase, generateItem } from '../items/generateItem.js';
import { ITEM_BASES } from '../config/items/bases.js';
import { StageScreen } from '../title/StageScreen.js';

// A base. Monta o personagem sem luta nenhuma e usa os mesmos painéis da partida.
export class CampScene extends Phaser.Scene {
  constructor() { super('Camp'); }

  create() {
    this.save = this.registry.get('save');
    this.index = this.registry.get('slot');
    this.slot = this.save.slots[this.index];

    PlaneRenderer.who = this.slot.character ?? 'errante';

    const player = { stats: new PlayerStats() };
    const inventory = new InventorySystem(this);
    const equipment = new EquipmentSystem({ inventory, stats: player.stats });
    const currency = new CurrencySystem(this);
    const stones = new PhaseStoneSystem(this);
    const supports = new SupportSystem({ currency });
    this.hero = {
      place: 'camp', // o cenário atrás das telas
      player, inventory, equipment,
      experience: new ExperienceSystem({ level: 1 }), currency, stones, supports, lives: new ExtraLives(),
      mobility: new MobilitySystem(player), attacks: new AttackSystem({ stats: player.stats, equipment, supports })
    };
    this.hero.twin = new TwinSystem(this.hero);
    this.hero.experience.setEnabled(EXPERIENCE_CONFIG.enabled);

    const closed = () => { this.saveNow(); this.camp.busy = false; };
    this.tree = new PassiveTreePanel(this, closed, player, this.slot.character);
    this.tree.currency = this.hero.currency;
    this.tree.onChange = () => { equipment.refresh(); this.refreshTwin(); };
    if (this.slot.hero) {
      restoreHero(this.hero, this.slot.hero);
      this.tree.load(this.slot.hero.tree, this.slot.hero.ascendancy, this.slot.hero.ascendancyPoints);
    } else giveStarter(this.hero, this.slot.character);
    equipment.refresh();
    this.hero.twin.refresh();
    restoreResources(this.hero, {}); // na base ele descansa: vida e mana cheias

    this.stash = new StashSystem({ items: this.save.data.chest, inventory });
    this.refreshTwin();
    this.status = new StatusPanel(this, this.hero, () => { this.statusFrom.busy = false; });
    this.items = new ItemsPanel(this, this.hero, closed, { stash: this.stash, stoneStash: new StoneStash({ items: this.save.data.stones, bag: stones }) });

    this.camp = new CampScreen({
      hasPoints: () => this.tree.freePoints() > 0,
      hasSkillPoints: () => this.hasSkillPoints(),
      onOpen: (spot) => this.open(spot),
      onOptions: () => new OptionsScreen({ onClose: () => { this.camp.busy = false; } }),
      onExit: () => { this.saveNow(); this.scene.start('Menu', { skipTitle: true }); }
    });
    const save = () => this.saveNow();
    const hidden = () => { if (document.hidden) save(); };
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', save);
    this.events.once('shutdown', () => {
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', save);
      this.camp.close();
    });
    this.save.update(this.index, { place: 'BASE' });
    this.saveNow();
    if (!supports.skill) this.open('banner'); // ainda sem habilidade: a primeira escolha é agora
  }

  open(spot) {
    this.camp.busy = true;
    if (spot === 'portal') this.openStages();
    if (spot === 'tree') this.tree.show();
    if (spot === 'post') this.openTraining();
    if (spot === 'banner') this.openSkills();
    if (spot === 'hero') { this.statusFrom = this.camp; this.status.show('summary'); } // quem abriu é quem volta
    const mode = { forge: 'craft', rack: 'equip', chest: 'chest' }[spot];
    if (mode) this.items.show(mode);
  }

  // Sem a passiva, o que o irmão vestia vai para o baú
  refreshTwin() {
    const { twin } = this.hero;
    if (!twin.enabled) twin.strip((item) => this.stash?.items.push(item));
    twin.refresh();
  }

  hasSkillPoints() { return this.hero.supports.freePoints(this.hero.experience.level) > 0; }

  openSkills() {
    this.skills = new SkillScreen({
      character: this.slot.character, twin: this.hero.twin.enabled ? { ...this.hero.twin.getView(), weaponType: (item) => getItemBase(item).item } : null,
      hero: { ...this.hero, weaponType: (item) => getItemBase(item).item, giveWeapon: (type) => this.giveWeapon(type) },
      onBack: () => { this.hero.twin.refresh(); this.saveNow(); this.camp.busy = false; }
    });
  }

  // Com a primeira habilidade vem uma arma simples que serve nela
  giveWeapon(type) {
    const { inventory, equipment } = this.hero;
    const base = ITEM_BASES.find(({ item }) => item === type);
    const weapon = generateItem({ monsterLevel: 1, force: { baseId: base.id, rarity: 'normal' } });
    if (inventory.add(weapon)) equipment.equip(weapon);
  }

  openTraining() {
    this.training = new TrainingScreen({
      attacks: this.hero.attacks,
      onDetails: () => { this.statusFrom = this.training; this.status.show('offense'); },
      onBack: () => { this.camp.busy = false; }
    });
  }

  openStages() {
    this.stages = new StageScreen({
      last: this.registry.get('stage') ?? null, stones: this.hero.stones,
      onBack: () => { this.camp.busy = false; },
      onEnter: (stage) => {
        if (stage.stone) this.hero.stones.remove(stage.stone); // gasta ao usar
        this.saveNow();
        this.registry.set('stage', stage);
        this.scene.start('Game');
      }
    });
  }

  saveNow() {
    const hero = captureHero(this.hero, this.tree.tree);
    this.save.update(this.index, { hero, level: hero.level });
  }

  update() {
    this.status.update();
    this.tree.update();
  }
}
