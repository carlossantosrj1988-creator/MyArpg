// Raio de visão da IA, em px. Regras do Carlos em Claude/decisoes/04-monstros.md. Números de teste do Claude.
// SCREEN: do personagem até a borda do lado, num celular deitado. Fixo, para a dificuldade não mudar com o aparelho.
export const SCREEN = 400;
export const VISION = { melee: 200, ranged: 300, boss: 300 };
export const VISION_CAP = { monster: SCREEN * 1.5, boss: SCREEN, creature: SCREEN };
export const ALERT = { times: 2, rare: 3, duration: 5000 }; // hit de quem ele não vê: a área cresce por um tempo
export const RETURN_LIMIT = 5000; // ms. Das nossas: não conseguiu voltar nesse tempo, reaparece perto do personagem
export const RETURN_SHARE = 0.5; // quem bate no teto volta até esta parte dele antes de brigar de novo
