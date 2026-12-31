import test from 'node:test';
import assert from 'node:assert/strict';
import { buildExperienceCurve, getExperienceRequired, getTotalExperienceToLevel } from '../src/config/progression.js';
import { getMonsterExperience } from '../src/config/monsterExperience.js';
import { getPhaseBaseDropRange, calculateDropRange, getEquipmentRarityUpgradeChance, getGuaranteedLevelPromotions } from '../src/config/dropRules.js';
import { getPhaseStoneCombinedTier, getPhaseStoneTierWeights, getPhaseStoneStartLevel, getPhaseMonsterLevel } from '../src/config/phaseStones.js';
import { ExperienceSystem } from '../src/systems/ExperienceSystem.js';
import { DropGenerationPipeline } from '../src/systems/DropGenerationPipeline.js';

test('curva de XP contém os marcos aprovados e total correto', () => {
  const curve = buildExperienceCurve();
  assert.equal(curve.length, 99);
  assert.equal(getExperienceRequired(1), 100);
  assert.equal(getExperienceRequired(10), 5500);
  assert.equal(getExperienceRequired(90), 2655600);
  assert.equal(getExperienceRequired(99), 4025000);
  assert.equal(getTotalExperienceToLevel(100), 92616700);
});

test('XP dos monstros usa modificadores individuais', () => {
  assert.equal(getMonsterExperience({ phaseBaseExperience: 100, category: 'common' }), 100);
  assert.equal(getMonsterExperience({ phaseBaseExperience: 100, category: 'magic', individualModifiers: 3 }), 400);
  assert.equal(getMonsterExperience({ phaseBaseExperience: 100, category: 'rare', individualModifiers: 5 }), 1000);
  assert.equal(getMonsterExperience({ phaseBaseExperience: 100, category: 'unique', specialModifiers: 3 }), 1300);
});

test('ExperienceSystem começa desligado e só progride quando ativado', () => {
  const xp = new ExperienceSystem();
  assert.equal(xp.addExperience(100).disabled, true);
  assert.equal(xp.level, 1);
  xp.setEnabled(true);
  const result = xp.addExperience(100);
  assert.equal(result.level, 2);
  assert.equal(result.experience, 0);
});

test('quantidade-base progride nas fases definidas', () => {
  assert.deepEqual(getPhaseBaseDropRange(1), { minimum: 0, maximum: 5 });
  assert.deepEqual(getPhaseBaseDropRange(40), { minimum: 1, maximum: 9 });
  assert.deepEqual(getPhaseBaseDropRange(50), { minimum: 1, maximum: 10 });
});

test('faixa de drop preserva máximo e aplica quantidade/raridade aos limites corretos', () => {
  const range = calculateDropRange({ minimum: 2, maximum: 10, quantityPercent: 10, rarityPercent: 50 });
  assert.equal(range.minimum, 3.3000000000000003);
  assert.equal(range.maximum, 11);
  assert.equal(range.distributionDefined, false);
});

test('promoções parciais não inventam encadeamento', () => {
  assert.equal(getEquipmentRarityUpgradeChance(100), 5);
  assert.deepEqual(getGuaranteedLevelPromotions(110), {
    guaranteed: 1, residualChance: 10, sequentialPromotionResolved: false
  });
});

test('Pedras de Fase preservam combinação garantida e pendências de teto', () => {
  assert.equal(getPhaseStoneCombinedTier([3, 3, 3]), 4);
  assert.deepEqual([1, 5, 10, 15, 19, 20].map(getPhaseStoneStartLevel), [5, 21, 41, 61, 77, 81]);
  assert.deepEqual(getPhaseStoneTierWeights(4), {});
  assert.deepEqual(getPhaseStoneTierWeights(17), { 1: 15, 2: 9, 3: 6, 4: 70 });
  assert.equal(getPhaseStoneTierWeights(100)[20], 70);
  assert.deepEqual(getPhaseMonsterLevel(99, 3), {
    requestedLevel: 102, cappedLevel: 100, exceedsCap: true, overCapPolicyConfirmed: false
  });
});

test('pipeline de drops não concede itens enquanto estiver desligado', async () => {
  const pipeline = new DropGenerationPipeline();
  const result = await pipeline.generate();
  assert.deepEqual(result, { generated: false, disabled: true, items: [] });
});

test('XP, mochila e equipamento estão ligados; os demais módulos seguem desligados e sem listas repetidas', async () => {
  const { SYSTEM_FEATURES } = await import('../src/config/features.js');
  const { SYSTEM_DEPENDENCIES } = await import('../src/systems/SystemRegistry.js');
  const rules = await import('../src/config/dropRules.js');
  const generator = await import('../src/systems/DropGenerator.js');
  const { PHASE_STONE_CONFIG } = await import('../src/config/phaseStones.js');
  const { DROP_CONFIG } = await import('../src/config/drops.js');
  const { EXPERIENCE_CONFIG, getPassivePoints } = await import('../src/config/experience.js');

  assert.deepEqual(Object.keys(SYSTEM_FEATURES).sort(), Object.keys(SYSTEM_DEPENDENCIES).sort());
  for (const name of Object.keys(SYSTEM_FEATURES)) {
    assert.equal(SYSTEM_FEATURES[name], ['ExperienceSystem', 'InventorySystem', 'EquipmentSystem'].includes(name), name);
    const module = await import(`../src/systems/${name}.js`);
    assert.equal(new module[name]().enabled, false, name);
  }
  assert.equal(generator.DropGenerator, DropGenerationPipeline);
  assert.equal(generator.DROP_GENERATION_STAGES, rules.DROP_GENERATION_STAGES);
  assert.equal(PHASE_STONE_CONFIG.enabled || DROP_CONFIG.enabled, false);
  assert.equal(EXPERIENCE_CONFIG.enabled, true);
  assert.deepEqual([1, 2, 100].map(getPassivePoints), [0, 1, 99]);
  assert.equal(EXPERIENCE_CONFIG.maxLevel, 100);
});
