// "behavior" escolhe o código em src/skills. Os números vêm da arma (config/attack.js).
export const SKILLS = {
  basic: { behavior: 'basicAttack', name: 'Ataque básico' }
};

export const EQUIPPED_SKILLS = ['basic'];

// Um toque só conta se for curto e quase parado
export const TAP = { maxTime: 250, maxMove: 20 };
