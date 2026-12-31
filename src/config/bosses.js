// Chefes e a barra de vida de cada um. Regras em Claude/decisoes/04-monstros.md.
// main: 'phase' (fim de fase) e 'uber' têm a barra grande; sem main, o chefe usa a barra dos monstros.
// frame: borda animada (src/ui/bossFrames.js). shieldStyle: como o Escudo dele se mexe.
// layers: só Uber. Quantas barras de vida, uma cor por barra. hp e damage: vezes a de um comum.
export const BOSS_INTRO = 1000; // ms invencível, enquanto a barra se forma

export const BOSSES = Object.freeze({
  foreman: { name: 'CAPATAZ CINZENTO', hp: 15, damage: 2, shield: 0.4, scale: 1.5, tint: 0xffb070 },
  gravedigger: {
    name: 'O COVEIRO', main: 'phase', frame: 'lantern', shieldStyle: 'mist', color: '#7dffc8',
    hp: 40, damage: 2.2, shield: 0.5, scale: 1.9, tint: 0x9affd8
  },
  sunset: {
    name: 'SENHOR DO OCASO', main: 'uber', frame: 'flame', shieldStyle: 'ember', color: '#ff9a4a', layers: 6,
    hp: 120, damage: 3, shield: 0.3, scale: 2.2, tint: 0xff9a5a
  }
});
