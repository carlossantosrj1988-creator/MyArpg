// Letras 5×7 desenhadas à mão. Cada linha é um número de 5 bits; o acento entra em duas linhas acima.
const GLYPHS = {
  A: [14, 17, 17, 31, 17, 17, 17], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15], Q: [14, 17, 17, 17, 21, 18, 13], U: [17, 17, 17, 17, 17, 17, 14], H: [17, 17, 17, 31, 17, 17, 17], I: [31, 4, 4, 4, 4, 4, 31], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 25, 21, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
  R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], '&': [12, 18, 20, 8, 21, 18, 13],
  0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], ' ': [0, 0, 0, 0, 0, 0, 0]
};
const ACCENTS = { 'Õ': ['O', 13, 18], 'É': ['E', 2, 4] };

export const GLYPH_WIDTH = 6; // 5 e um de espaço
export const textWidth = (text) => text.length * GLYPH_WIDTH - 1;

// Chama draw(coluna, linha, índice da letra) para cada ponto aceso. O acento usa linhas -3 e -2.
export function eachPixel(text, draw) {
  [...text].forEach((char, index) => {
    const [base, ...accent] = ACCENTS[char] ?? [char];
    const rows = [...accent.map((bits, i) => [i - 3, bits]), ...GLYPHS[base].map((bits, i) => [i, bits])];
    for (const [row, bits] of rows) {
      for (let bit = 0; bit < 5; bit++) if (bits & (16 >> bit)) draw(index * GLYPH_WIDTH + bit, row, index);
    }
  });
}
