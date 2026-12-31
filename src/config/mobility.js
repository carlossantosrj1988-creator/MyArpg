// Mobilidade do nível 10. Distâncias em pixels (o corpo do jogador tem 36).
export const MOBILITY_UNLOCK_LEVEL = 10;
export const MOBILITY_OPTIONS = Object.freeze({
  roll: {
    label: 'ROLAMENTO', short: 'ROLAR', cooldown: 10000,
    distance: 108, duration: 300, // intocável enquanto rola
    description: 'Rola uns 3 passos e passa por dentro dos monstros. Nada te acerta enquanto rola.'
  },
  teleport: {
    label: 'TELETRANSPORTE', short: 'TELEPORTE', cooldown: 10000, distance: 240,
    description: 'Aparece mais à frente na hora. Atravessa monstros e paredes.'
  },
  sprint: {
    label: 'CORRIDA', short: 'CORRER', cooldown: 10000, speedMultiplier: 2, stunOnDamage: 3000,
    description: 'Liga e desliga: 2x mais rápido. Se apanhar correndo, cai por 3 segundos.'
  }
});
