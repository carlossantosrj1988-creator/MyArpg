// Gera Claude/mapa-passivas.md a partir do código. Rodar na raiz: node --experimental-default-type=module tools/mapa-passivas.mjs
import fs from 'node:fs';
import { MEDIUMS } from '../src/config/mediumPassives.js';
import { SMALLS } from '../src/config/smallPassives.js';
import { buildConstellations } from '../src/config/constellations.js';

const REGIONS = { '#4d8dff': 'INT', '#28d6bf': 'DES + INT', '#1fff3c': 'DES', '#d8c533': 'FOR + DES', '#ff4058': 'FOR', '#d05bd0': 'FOR + INT' };
const say = ([text, modifiers]) => text[0] + text.slice(1).toLowerCase() + (modifiers ? '' : ' *(falta ligar)*');
const regions = {};
const off = new Set();
for (const { name, color, ids } of buildConstellations()) {
  const small = new Map();
  for (const id of ids) if (SMALLS.has(id)) { const { line } = SMALLS.get(id); small.set(line, (small.get(line) ?? 0) + 1); if (!line[1]) off.add(id); }
  const medium = ids.filter((id) => MEDIUMS.has(id)).map((id) => `**${MEDIUMS.get(id).name}**: ${MEDIUMS.get(id).lines.map(say).join('. ')}`);
  (regions[REGIONS[color] ?? 'Titã'] ??= []).push(`| ${name} | ${[...small].map(([line, count]) => `${count}× ${say(line)}`).join('<br>')} | ${medium.join('<br>')} |`);
}
const total = [...SMALLS].length;
fs.writeFileSync('Claude/mapa-passivas.md', `# Mapa da árvore

Gerado por \`tools/mapa-passivas.mjs\`. Não editar à mão. As decisões estão em \`passivas-pequenas.md\`.

- ${total} pequenas: ${total - off.size} funcionam e ${off.size} esperam uma regra que o jogo ainda não tem.
- Pequenas somam (aumentado). O "mais" das médias multiplica.
${Object.keys(regions).sort((a, b) => [...Object.values(REGIONS), 'Titã'].indexOf(a) - [...Object.values(REGIONS), 'Titã'].indexOf(b)).map((region) => `\n## ${region}\n\n| Constelação | Pequenas | Médias |\n|---|---|---|\n${regions[region].join('\n')}\n`).join('')}`);
console.log(total - off.size, 'funcionam;', off.size, 'esperam');
