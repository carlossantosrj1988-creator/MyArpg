// A base de todo monstro, no nível 1 e comum, e o que ele ganha por nível. Do Carlos: Claude/fases.md.
// A fase só dá o nível: a mesma ficha serve em qualquer fase.
export const MONSTER_BASE = Object.freeze({ life: 20, damage: [3, 5], attacks: 0.8, speed: 100, defense: 0, evasion: 0 });
// life e damage: % da base por nível, somados. defense e evasion: pontos por nível. resist: +1% a cada tantos níveis
export const MONSTER_GROWTH = Object.freeze({ life: 30, damage: 15, defense: 1, evasion: 0, resistPhysical: 5, resistElemental: 10 });

// A base de um tipo num nível. O que a ficha dele não diz vem da base de todos.
export function getMonsterSheet(kind, level) {
  const base = { ...MONSTER_BASE, ...kind.base };
  const growth = { ...MONSTER_GROWTH, ...kind.growth };
  const steps = Math.min(101, Math.max(1, level)) - 1;
  const [low, high] = base.damage;
  const average = (low + high) / 2;
  return {
    hp: base.life * (1 + growth.life * steps / 100),
    damage: average * (1 + growth.damage * steps / 100), // a média; spread guarda o menor e o maior golpe
    spread: [low / average, high / average],
    attacks: base.attacks, speed: base.speed, run: base.run ?? base.speed,
    defense: base.defense + growth.defense * steps, evasion: base.evasion + growth.evasion * steps,
    resistPhysical: Math.floor((steps + 1) / growth.resistPhysical), resistElemental: Math.floor((steps + 1) / growth.resistElemental)
  };
}

// Crítico base por raridade, do Carlos. Os modificadores aumentam essa base em %. Começa em x2
export const MONSTER_CRITICAL = { chance: { common: 0.5, magic: 1, rare: 2, unique: 3 }, multiplier: 2 };

// O que a raridade multiplica. attacks: a velocidade de ataque. modifiers: quantos modificadores já conta para o XP.
export const MONSTER_RANKS = {
  common: { hp: 1, damage: 1, attacks: 1, modifiers: 0, scale: 1 },
  magic: { hp: 1.5, damage: 1.5, attacks: 1.5, modifiers: 1, scale: 1.12, tint: 0x9ac0ff },
  rare: { hp: 2, damage: 2, attacks: 2, modifiers: 2, scale: 1.3, tint: 0xffe08a },
  unique: { hp: 15, damage: 2, attacks: 1, modifiers: 0, scale: 1.5 }
};
export const RANK_ORDER = ['common', 'magic', 'rare', 'unique'];

// O segmento estreito à frente de quem bate: não é uma área circular ao redor dele.
const reachOf = (end, halfWidth = 8, activeProgress = [0.5, 0.75]) => Object.freeze({ activeProgress, offsetStart: 18, offsetEnd: end, halfWidth });

// Um monstro: a ficha (base e growth, só o que muda), o visual e como ataca.
// skins: folhas de animação sorteadas (src/config/monsterSkins.js). attack: define o raio de visão (config/vision.js).
// blow: a pose do golpe de perto. shot: o de longe. range: de onde começa a atirar. less: % a menos na velocidade do projétil.
// tags: a mesma língua das habilidades; decidem quais modificadores servem nele.
const CANNIBAL = { category: 'common', radius: 16, color: 0xc8ccbc, meleeStrikeRange: 38, attackHitbox: reachOf(38) };
export const ENEMY_TYPES = {
  clubber: {
    ...CANNIBAL, name: 'CANIBAL ARMADO', attack: 'melee', skins: ['clubber-a', 'clubber-b', 'clubber-c'],
    base: { run: 162 }, blow: 'strike', tags: ['ataque', 'corpo a corpo', 'físico']
  },
  thrower: {
    ...CANNIBAL, name: 'CANIBAL COM PEDRA', attack: 'ranged', skins: ['thrower-a', 'thrower-b', 'thrower-c'],
    base: { life: 15, damage: [2, 3], attacks: 1.2, run: 147 }, growth: { defense: 0.2, evasion: 0.5 },
    blow: 'strike', meleeStrikeRange: 30, attackHitbox: reachOf(32),
    shot: { range: 160, less: 20, radius: 6, at: 0.5, pose: 'throw' }, tags: ['ataque', 'projétil', 'corpo a corpo', 'físico']
  },
  // Só vem no grito do chefe: metade de tudo do canibal armado. Não dá XP nem item
  undead: {
    ...CANNIBAL, name: 'CANIBAL MORTO-VIVO', attack: 'melee', skins: ['undead-a'],
    base: { life: 10, damage: [1.5, 2.5], attacks: 0.4, speed: 50, run: 81 }, growth: { defense: 0.5 },
    blow: 'strike', tags: ['ataque', 'corpo a corpo', 'físico']
  },
  // O chefe da praia. Os golpes dele estão em src/config/bosses.js
  bloated: {
    category: 'unique', name: 'O INCHADO', attack: 'melee', skins: ['bloated'], radius: 34, color: 0x9ab08a,
    base: { life: 20, attacks: 0.5, run: 100 },
    meleeStrikeRange: 62, attackHitbox: reachOf(84, 24, [0.5, 0.68]), blow: 'slap', tags: ['ataque', 'corpo a corpo', 'área', 'físico']
  }
};
// A arena vazia, só para os testes. callDistance: os chamados pelo botão de teste nascem perto, já na visão deles
export const ENEMY_SPAWN = { types: ['clubber', 'clubber', 'thrower'], count: 8, distance: 420, callDistance: 280, respawnDelay: 2000 };
