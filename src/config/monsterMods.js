// Modificadores dos mágicos e raros. Fonte: Claude/modificadores-dos-monstros.md.
// stats: [nome, tipo, valor] na ficha do monstro, que é a mesma do personagem.
// inherits: o bando do raro leva metade. needs: só sai em quem atira ou bate em área. waits: a regra ainda não existe no jogo.
export const METER = 40; // px. Teste
export const INHERITED = 0.5;
export const AURA = 4 * METER; // 4 metros, do Carlos
export const NEAR = Math.round(3.6 * METER); // alcance do que atrapalha quem chega perto. Teste

// Grupos de chance, de teste: nível em que aparece e peso
const TIERS = { common: { ilv: 1, weight: 100 }, medium: { ilv: 20, weight: 45 }, terror: { ilv: 45, weight: 20 } };
const mod = (id, name, tier, { stats = [], ranks = ['magic', 'rare'], inherits = false, share = 1, ...rest } = {}) =>
  Object.freeze({ id, name, tier, ilv: TIERS[tier].ilv, weight: TIERS[tier].weight * share, stats, ranks, inherits, ...rest });
const simple = (id, name, stats, rest = {}) => mod(id, name, 'common', { stats, inherits: true, ...rest });
const up = (stat, value) => [stat, 'increased', value];
const flat = (stat, value) => [stat, 'flat', value];
const rare = (id, name, tier, rest = {}) => mod(id, name, tier, { ranks: ['rare'], ...rest }); // o bando não herda
const KINDS = [['Fire', 'FOGO'], ['Cold', 'GELO'], ['Lightning', 'RAIO'], ['Chaos', 'CAOS'], ['Physical', 'FÍSICO']];

export const MONSTER_MODS = Object.freeze([
  ...KINDS.map(([kind, word]) => simple(`extra${kind}`, `${word} EXTRA`, [flat(`extra${kind}`, 20)], { share: 0.4 })),
  simple('fast', 'VELOZ', [up('speed', 25)]),
  simple('deadly', 'CERTEIRO', [up('criticalChance', 300)]),
  simple('tough', 'RESISTENTE', [up('life', 30)], { size: 1.15 }),
  ...KINDS.map(([kind, word]) => simple(`resist${kind}`, `RES. ${word}`, [flat(`resist${kind}`, 30)], { share: 0.4 })),
  simple('armoured', 'BLINDADO', [up('defense', 100)]),
  simple('evasive', 'EVASIVO', [up('evasion', 100)]),
  simple('shielded', 'ESCUDO', [flat('shieldFromLife', 20)]),
  simple('criticalGuard', 'CONTRA CRÍTICO', [flat('criticalGuard', 1)]),
  simple('regenerating', 'REGENERA', [flat('regeneration', 2)]),
  simple('projectiles', 'PROJÉTEIS', [flat('extraProjectiles', 2)], { needs: 'projectile' }),
  simple('chain', 'RICOCHETE', [flat('chains', 2), flat('wallChain', 50)], { needs: 'projectile' }),
  simple('giant', 'GIGANTE', [up('area', 100)], { needs: 'area' }),
  simple('farShot', 'TIRO LONGO', [flat('farShot', 30)], { needs: 'projectile' }),
  simple('armourBreak', 'QUEBRA DEFESA', [flat('armourBreak', 30)]),
  simple('free', 'LIVRE', [flat('slowGuard', 50)], { waits: true }),
  mod('berserker', 'BERSERKER', 'medium', { inherits: true, stats: [flat('berserk', 30), flat('berserkGuard', 15)] }),
  mod('executioner', 'EXECUTOR', 'medium', { inherits: true, stats: [flat('executioner', 5)] }),
  mod('vampire', 'VAMPIRO', 'medium', { inherits: true, stats: [flat('leech', 100)] }),
  mod('sentinel', 'SENTINELA', 'medium', { inherits: true, stats: [flat('block', 30)] }),
  // Do bando. aura: quem está perto recebe o valor inteiro, de qualquer grupo, e perde na hora em que o raro morre
  rare('auraSpeed', 'AURA VELOZ', 'medium', { aura: [up('speed', 15)], share: 0.6 }),
  rare('auraDamage', 'AURA DE DANO', 'medium', { aura: [up('damage', 20)], share: 0.6 }),
  rare('auraShield', 'AURA DE ESCUDO', 'medium', { aura: [flat('shieldFromLife', 15)], share: 0.6 }),
  rare('auraResist', 'AURA DE RES.', 'medium', { aura: ['Fire', 'Cold', 'Lightning'].map((kind) => flat(`resist${kind}`, 20)), share: 0.6 }),
  rare('protector', 'PROTETOR', 'medium'),
  rare('healer', 'CURANDEIRO', 'medium'),
  rare('necromancer', 'NECROMANTE', 'terror'),
  rare('soulEater', 'DEVORA-ALMAS', 'medium'),
  rare('coward', 'COVARDE', 'medium'),
  rare('champion', 'CAMPEÃO', 'medium', { stats: [up('life', 40), up('damage', 20)], size: 1.2 }),
  mod('union', 'UNIÃO', 'medium', { ranks: ['magic'] })
]);
export const MONSTER_MOD_BY_ID = new Map(MONSTER_MODS.map((entry) => [entry.id, entry]));

// Números dos que agem durante a luta. Tempos em ms
export const MOD_RULES = Object.freeze({
  protector: { every: 12000, time: 3000 },
  healer: { every: 8000, heal: 15, less: 30, time: 4000 },
  necromancer: { every: 5000 },
  soulEater: { most: 20, range: AURA }, // +1% de velocidade e 1% menos dano sofrido por morte
  coward: { share: 50 },
  union: { life: 20, grow: 0.08 }
});

// Quantos o raro tem, pelo nível: [quantidade, peso]. Teste
export const RARE_COUNTS = Object.freeze([
  { level: 80, weights: [[2, 45], [3, 35], [4, 20]] },
  { level: 60, weights: [[2, 60], [3, 30], [4, 10]] },
  { level: 30, weights: [[2, 75], [3, 25]] },
  { level: 1, weights: [[2, 100]] }
]);

// Os bandos da arena de teste. De que nível em diante, e quantos vêm
export const PACKS = Object.freeze({
  magic: { level: 2, size: [3, 5] },
  rare: { level: 5, size: [5, 8] }, // os comuns em volta dele
  respawn: 10000
});
