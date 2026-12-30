import test from 'node:test';
import assert from 'node:assert/strict';
import { buildExperienceCurve, getExperienceRequired, getTotalExperienceToLevel } from '../src/config/progression.js';
import { getMonsterExperience } from '../src/config/monsterExperience.js';
import { getPhaseBaseDropRange, calculateDropRange, getEquipmentRarityUpgradeChance, getGuaranteedLevelPromotions } from '../src/config/dropRules.js';
import { getPhaseStoneCombinedTier, getPhaseStoneTierAvailability, getPhaseMonsterLevel } from '../src/config/phaseStones.js';
import { ExperienceSystem } from '../src/systems/ExperienceSystem.js';
import { DropGenerationPipeline } from '../src/systems/DropGenerationPipeline.js';

test('curva de XP contém os marcos aprovados e total correto', () => {
  const curve = buildExperienceCurve();
  assert.equal(curve.length, 99);
  assert.equal(getExperienceRequired(1), 100);
  assert.equal(getExperienceRequired(10), 5500);
  assert.equal(getExperienceRequired(90), 2655600);
  assert.equal(getExperienceRequired(99), 4025000);
  assert.equal(getTotalExperienceToLevel(100), 111693900);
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
  assert.equal(range.minimum, 3.6300000000000003);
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
  assert.deepEqual(getPhaseStoneTierAvailability(13).availableTiers, [2, 3, 4, 5]);
  assert.deepEqual(getPhaseMonsterLevel(99, 3), {
    requestedLevel: 102, cappedLevel: 100, exceedsCap: true, overCapPolicyConfirmed: false
  });
});

test('pipeline de drops não concede itens enquanto estiver desligado', async () => {
  const pipeline = new DropGenerationPipeline();
  const result = await pipeline.generate();
  assert.deepEqual(result, { generated: false, disabled: true, items: [] });
});
