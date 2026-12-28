// "behavior" escolhe o código em src/skills; o resto são os números da habilidade.
export const SKILLS = {
  bolt: {
    behavior: 'projectile',
    cooldown: 600,   // ms entre ataques
    range: 340,
    damage: 15,
    speed: 520,
    radius: 6,
    color: 0x66d9ff
  }
};

export const EQUIPPED_SKILLS = ['bolt'];

// Um toque só conta se for curto e quase parado
export const TAP = { maxTime: 250, maxMove: 20 };
