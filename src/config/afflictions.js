// Aflições: o que continua doendo depois do golpe. Aflição é o nome de todas; ignição é a primeira que existe.
// Regra do Carlos, com a base do PoE 2: parte do dano final do golpe, por segundo. Passa pela resistência, e nunca pela Defesa.
export const IGNITE = Object.freeze({ share: 20, duration: 5000 }); // % do golpe por segundo. Magnitude mexe só nestes 20
export const AFFLICTION_PULSE = 100; // ms entre uma conta e outra

// Línguas e manto: números da Piromante
export const BEAM = Object.freeze({
  damage: Object.freeze([1, 1.4, 1.9, 2.6, 3.5, 4.7, 6.3, 8.5, 11.5, 15]), growth: 1.33, // por segundo no 1º estágio. Acima do nível 10, cresce growth por nível
  stages: 8, perStage: 80, step: 220, linger: 1500, range: 340, width: 15, turn: 7, // step: ms por estágio. turn: radianos por segundo
  exposure: 25, exposed: 4000
});
export const MANTLE = Object.freeze({ share: [8, 1.5], self: 10, stop: 20, radius: [1.8, 2.3] }); // % da Vida máxima por segundo; stop: % da Vida em que apaga

export const getBeamDamage = (level) => level <= 10 ? BEAM.damage[Math.max(1, Math.floor(level)) - 1] : BEAM.damage[9] * BEAM.growth ** (level - 10);
export const getBeamFactor = (stage) => 1 + (stage - 1) * BEAM.perStage / 100;
export const getMantleShare = (level) => MANTLE.share[0] + MANTLE.share[1] * (level - 1);
export const getMantleRadius = (level) => MANTLE.radius[0] + (MANTLE.radius[1] - MANTLE.radius[0]) * Math.min(1, (level - 1) / 9); // metros
