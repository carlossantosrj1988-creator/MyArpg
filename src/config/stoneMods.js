// Mods da Pedra de Fase. Fonte: Claude/mods-das-pedras.md. Prefixo paga raridade, sufixo paga quantidade.
// Cada mod: nome curto (telas em pixel), texto, e os valores do T5 ao T1. "_" = não existe nesse tier.
import { AFFIX_TIERS } from './items/affixes.js';

const _ = null;
export const PAY_BY_TIER = Object.freeze({ 5: 2, 4: 4, 3: 6, 2: 8, 1: 10 });

const mod = (kind) => (id, short, text, values) => {
  const tiers = AFFIX_TIERS.flatMap(({ tier, ilv, weight }, i) => values[i] === _ ? []
    : [Object.freeze({ tier, ilv, weight, ranges: Array.isArray(values[i]?.[0]) ? values[i] : values[i] === true ? [] : [values[i]] })]);
  return Object.freeze({ id, kind, short, text, tiers });
};
const [pre, suf] = [mod('prefix'), mod('suffix')];
const same = (...list) => list.map((value) => [value, value]);
const only = (tier) => AFFIX_TIERS.map((entry) => (entry.tier === tier ? true : _));
const EXTRA = [[5, 8], [9, 12], [13, 16], [17, 20], [21, 24]];
const RESIST = [[20, 23], [24, 27], [28, 31], [32, 35], [36, 40]];
const DODGE = [[10, 13], [14, 17], [18, 21], [22, 25], [26, 30]];

export const STONE_MODS = Object.freeze([
  pre('life', 'VIDA +{a}%', 'Monstros com {a}% a mais de Vida', [[10, 13], [14, 17], [18, 21], [22, 25], [26, 30]]),
  pre('damage', 'DANO +{a}%', 'Monstros causam {a}% a mais de dano', [[5, 8], [9, 12], [13, 16], [17, 20], [21, 24]]),
  pre('extraFire', 'FOGO EXTRA {a}%', 'Monstros causam {a}% do dano como fogo extra', EXTRA),
  pre('extraCold', 'GELO EXTRA {a}%', 'Monstros causam {a}% do dano como gelo extra', EXTRA),
  pre('extraLightning', 'RAIO EXTRA {a}%', 'Monstros causam {a}% do dano como raio extra', EXTRA),
  pre('extraChaos', 'CAOS EXTRA {a}%', 'Monstros causam {a}% do dano como caos extra', EXTRA),
  pre('extraPhysical', 'FÍSICO EXTRA {a}%', 'Monstros causam {a}% do dano como físico extra', EXTRA),
  pre('penetration', 'PENETRAÇÃO {a}%', 'O dano dos monstros ignora {a}% das suas resistências elementais', [[6, 7], [8, 9], [10, 11], [12, 13], [14, 16]]),
  pre('projectiles', 'PROJÉTEIS +{a}', 'Monstros atiram +{a} de projétil', [_, _, ...same(1, 2, 3)]),
  pre('armourBreak', 'QUEBRA {a}%', 'O dano físico dos monstros quebra a sua Defesa em {a}% do golpe', [[15, 20], [21, 26], [27, 32], [33, 38], [39, 45]]),
  pre('evasive', 'EVASIVOS {a}%', 'Monstros escapam de {a}% dos seus golpes', [_, _, [12, 14], [15, 17], [18, 20]]),
  pre('twoBosses', 'DOIS CHEFES', 'A fase tem dois chefes', only(3)),
  pre('furiousBoss', 'CHEFE +{a}% DANO', 'O chefe causa {a}% a mais de dano e é {b}% mais rápido',
    [[[15, 16], [20, 21]], [[17, 18], [22, 23]], [[19, 20], [24, 25]], [[21, 22], [26, 27]], [[23, 25], [28, 30]]]),
  pre('chain', 'RICOCHETE +{a}', 'Os projéteis dos monstros pulam mais {a}x', [_, _, ...same(1, 2, 3)]),
  pre('unstoppable', 'IMPARÁVEIS', 'Nada deixa os monstros mais lentos', only(3)),

  suf('critical', 'CRÍTICO +{a}%', 'Monstros com {a}% a mais de chance de crítico e +{b} de bônus de crítico',
    [[[80, 120], [1, 1]], [[121, 165], [2, 2]], [[166, 210], [3, 3]], [[211, 255], [4, 4]], [[256, 300], [5, 5]]]),
  suf('speed', 'VELOCIDADE +{a}%', 'Monstros {a}% mais rápidos em ataque, conjuração e movimento', [[5, 6], [7, 8], [9, 10], [11, 12], [13, 15]]),
  suf('area', 'ÁREA +{a}%', 'Golpes em área dos monstros {a}% maiores', [[10, 17], [18, 25], [26, 33], [34, 41], [42, 50]]),
  suf('resistElemental', 'RES. ELEMENTAL {a}%', 'Monstros com +{a}% de resistência a fogo, gelo e raio', RESIST),
  suf('resistPhysicalChaos', 'RES. FÍS. E CAOS {a}%', 'Monstros com +{a}% de resistência física e a caos', RESIST),
  suf('shield', 'ESCUDO {a}%', 'Monstros ganham {a}% da Vida como Escudo de Vida', [[12, 14], [15, 17], [18, 20], [21, 22], [23, 25]]),
  suf('criticalGuard', 'SEU CRÍTICO -{a}', 'O seu crítico contra os monstros perde {a} do multiplicador', same(0.5, 1, 1.5, 2, 2.5)),
  suf('maxResist', 'SEU TETO DE RES. -{a}', 'O máximo das suas resistências cai {a} pontos', same(3, 5, 6, 8, 10)),
  suf('potions', 'POÇÕES -{a}%', 'As suas poções recarregam {a}% mais devagar', [[20, 22], [23, 25], [26, 28], [29, 31], [32, 35]]),
  suf('recovery', 'SUA CURA -{a}%', 'Você recupera {a}% menos Vida e Escudo', [[20, 23], [24, 27], [28, 31], [32, 35], [36, 40]]),
  suf('cooldown', 'SUA RECARGA -{a}%', 'As suas recargas são {a}% mais lentas', [[15, 17], [18, 20], [21, 23], [24, 26], [27, 30]]),
  suf('noRegeneration', 'SEM REGENERAÇÃO', 'Você não regenera Vida, Mana nem Escudo de Vida', only(2)),
  suf('noHitRecovery', 'SANGUE SECO', 'Você não ganha Vida nem Mana ao acertar', only(2)),
  suf('playerArea', 'SUA ÁREA -{a}%', 'A sua área fica {a}% menor', [[15, 16], [17, 18], [19, 20], [21, 22], [23, 25]]),
  suf('playerBlock', 'SEU BLOQUEIO -{a}%', 'Você bloqueia {a}% menos', [[10, 15], [16, 20], [21, 25], [26, 30], [31, 40]]),
  suf('maim', 'MANCAR {a}%', 'O golpe dos monstros tem {a}% de chance de deixar você 20% mais lento por 3 segundos', [[10, 13], [14, 17], [18, 21], [22, 25], [26, 30]]),
  suf('dodgeMelee', 'EVASÃO PERTO {a}%', 'Monstros escapam de {a}% dos golpes corpo a corpo', DODGE),
  suf('dodgeProjectile', 'EVASÃO TIRO {a}%', 'Monstros escapam de {a}% dos projéteis', DODGE),
  suf('dodgeArea', 'EVASÃO ÁREA {a}%', 'Monstros escapam de {a}% dos golpes em área', DODGE),
  suf('modifierMagic', '+1 MOD. NOS MÁGICOS', 'Monstros mágicos têm +1 de modificador', only(2)),
  suf('modifierRare', '+{a} MOD. NOS RAROS', 'Monstros raros têm +{a} de modificador', [_, _, _, ...same(1, 2)])
]);

// Vírus na pedra, do mais comum ao mais raro. Pesos de teste, aceitos pelo Carlos
export const STONE_VIRUS_WEIGHTS = Object.freeze({ lower: 30, raise: 25, rewrite: 20, extra: 15, pay: 10 });
