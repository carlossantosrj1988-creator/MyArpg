// Aflições: o que continua doendo depois do golpe. Aflição é o nome de todas; ignição é a primeira que existe.
// Regra do Carlos, com a base do PoE 2: parte do dano final do golpe, por segundo. Passa pela resistência, e nunca pela Defesa.
export const EQUILIBRIUM_TIME = 5000; // passiva Equilíbrio
export const IGNITE = Object.freeze({ share: 20, duration: 5000 }); // % do golpe por segundo. Magnitude mexe só nestes 20

// Feixe Solar e Manto Ardente: números da Piromante
export const BEAM = Object.freeze({
  damage: Object.freeze([1, 1.4, 1.9, 2.6, 3.5, 4.7, 6.3, 8.5, 11.5, 15]), growth: 1.33, // por segundo, sem carga. Acima do nível 10, cresce growth por nível
  charges: 8, perCharge: 50, step: 3000, // % a mais por carga, e ms para ganhar uma (Carlos)
  targetEvery: 2, // cargas para pegar mais um (Carlos)
  range: 200, rangePerTarget: 35, // px. Com os 5 alvos chega a 340, o alcance dos tiros
  blink: 250, // ms parado depois do teletransporte, que é instantâneo
  walk: 50, // % da velocidade dela enquanto o feixe sai
  linger: 1500, width: 15, turn: 7, // turn: radianos por segundo
  exposure: 25, exposed: 4000
});
export const MANTLE = Object.freeze({ share: [7, 1.3], self: 10, stop: 20, radius: [1.8, 2.3] }); // % da Vida máxima por segundo; stop: % da Vida em que apaga

export const getBeamDamage = (level) => level <= 10 ? BEAM.damage[Math.max(1, Math.floor(level)) - 1] : BEAM.damage[9] * BEAM.growth ** (level - 10);
export const getBeamFactor = (charges) => 1 + charges * BEAM.perCharge / 100;
export const getBeamTargets = (charges) => 1 + Math.floor(charges / BEAM.targetEvery);
export const getBeamRange = (charges) => BEAM.range + (getBeamTargets(charges) - 1) * BEAM.rangePerTarget;
export const getMantleShare = (level) => MANTLE.share[0] + MANTLE.share[1] * (level - 1);
export const getMantleRadius = (level) => MANTLE.radius[0] + (MANTLE.radius[1] - MANTLE.radius[0]) * Math.min(1, (level - 1) / 9); // metros
