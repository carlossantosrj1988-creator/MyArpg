// A primeira fase: a praia. Regras do Carlos em Claude/fases.md; os números sem dono são teste.
export const BEACH = Object.freeze({
  height: 1500, // px. A largura sai dos pedaços sorteados
  entry: 620, arena: 1150, // da chegada e da área destruída do chefe
  middle: [560, 940], // até onde o meio da areia sobe e desce
  slope: 0.34, // inclinação máxima da beirada
  first: 480, // distância do primeiro bando: uns 2 segundos andando
  xp: 290, // comuns no mapa de nível 1, com o chefe dá 300 de XP
  size: [6, 10], calm: 3, calmSize: [5, 6], // os primeiros lugares vêm com um bando só, menor
  gap: 430, // entre um lugar e outro: dá para lutar com um sem acordar o outro
  boss: { id: 'bloated', range: 330 }
});

// Os pedaços prontos. half: meia largura da areia. length: tamanho. places: quantos lugares de bando cabem
export const PIECES = Object.freeze({
  open: { half: [205, 250], length: [850, 1150], weight: 30 },
  narrow: { half: [120, 145], length: [420, 620], weight: 14 },
  shallow: { half: [200, 240], length: [800, 1050], weight: 18 }, // água rasa, dá para pisar
  rocks: { half: [205, 245], length: [750, 1000], weight: 16 },
  wreck: { half: [215, 255], length: [800, 1000], weight: 12 }, // pedaços de barco
  clearing: { half: [245, 275], length: [800, 950], weight: 12 }, // espaço guardado para baús e interações
  camp: { half: [235, 265], length: [800, 1000], weight: 14 } // fogueira, tendas e totens dos canibais
});

// Quantos bandos podem ficar juntos no mesmo lugar, pelo nível. O 2 e o 6 são do Carlos
export const getTogether = (level) => (level >= 80 ? 6 : level >= 60 ? 5 : level >= 40 ? 4 : level >= 20 ? 3 : 2);
export const getPackCount = (level) => 36 + Math.floor(level / 4);
// Mágicos e raros entram aos poucos. Até o 6, a tabela de decisoes/04-monstros.md
const EARLY = [[0, 0], [1, 0], [1, 0], [2, 0], [2, 1], [2, 2]];
export const getRankCounts = (level) => {
  const [magic, rare] = EARLY[level - 1] ?? [Math.min(14, 2 + Math.round(level / 7)), Math.min(9, 2 + Math.round(level / 12))];
  return { magic, rare };
};
