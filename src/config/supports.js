// Suportes: as 30 que o Carlos escolheu entre as 224 do PoE 1 (Claude/suportes-poe1.md), as 3 de feixe (2 do Torchlight Infinite e 1 dele), a de anel, dele, e a que espalha a ignição.
// O suporte muda como a habilidade funciona. tags: a habilidade precisa ter TODAS. Os nomes são provisórios; poe é o nome original.
// Pesos de teste: quanto mais forte, mais raro.
export const SUPPORT_RARITIES = Object.freeze({
  common: Object.freeze({ name: 'Comum', weight: 100 }),
  uncommon: Object.freeze({ name: 'Incomum', weight: 60 }),
  rare: Object.freeze({ name: 'Rara', weight: 30 }),
  epic: Object.freeze({ name: 'Muito rara', weight: 12 }),
  legendary: Object.freeze({ name: 'Lendária', weight: 5 })
});

export const SUPPORT_FIRST_PHASE = 5; // antes dela, nenhum suporte cai (Carlos)

export const SUPPORT_TAGS = Object.freeze({
  attack: 'Ataque', melee: 'Corpo a corpo', strike: 'Strike', projectile: 'Projétil', spell: 'Magia', sword: 'Espada', gun: 'Pistola ou rifle',
  slam: 'Pancada no chão', minion: 'Criatura', wandAttack: 'Ataque com varinha', areaSpell: 'Magia em área', cost: 'Gasta Mana ou Vida',
  beam: 'Feixe', channel: 'Canalizar', ring: 'Anel', ignite: 'Ignição'
});
// Nenhuma habilidade tem estes ainda: o suporte cai e pode ser guardado, mas espera.
export const FUTURE_TAGS = Object.freeze(['slam', 'minion', 'wandAttack', 'areaSpell']);

const gem = (id, poe, name, rarity, tags, text) =>
  Object.freeze({ id, poe, name, rarity, weight: SUPPORT_RARITIES[rarity].weight, tags: Object.freeze(tags), text, ready: !tags.some((tag) => FUTURE_TAGS.includes(tag)) });

export const SUPPORT_GEMS = Object.freeze([
  gem('beam-spread', 'Scattershot Beam', 'Feixe Espalhado', 'rare', ['beam'], 'Saem mais 2 feixes, abertos em leque. Quem está em dois feixes queima uma vez só'),
  gem('prism', 'Refracted Prism', 'Prisma', 'uncommon', ['beam'], 'Da ponta do feixe nascem mais 2, cada um em um inimigo perto que nenhum feixe pegou'),
  gem('lighthouse', 'do Carlos', 'Farol', 'epic', ['beam'], 'Seus feixes ficam sempre acesos e giram em volta de você, mas ficam 20% mais curtos e pegam metade dos alvos'),
  gem('far-ring', 'do Carlos', 'Anel Distante', 'rare', ['ring'], 'O anel sai de você e fica em volta do inimigo mais perto que você enxerga. O preço da habilidade continua em você'),
  gem('wildfire', 'Ignite Proliferation', 'Queimada', 'rare', ['ignite'], 'A ignição que você causa passa para os inimigos perto de quem queima, e deles para os próximos. O fogo que passa dura só o tempo que faltava'),
  gem('splash', 'Melee Splash', 'Respingo', 'common', ['attack', 'melee', 'strike'], 'O golpe se espalha em volta do alvo. Os vizinhos levam 25% menos dano'),
  gem('ancestral', 'Ancestral Call', 'Chamado dos Ancestrais', 'common', ['attack', 'melee', 'strike'], 'O golpe acerta 2 alvos a mais ao mesmo tempo, com 19% menos dano neles'),
  gem('trauma', 'Trauma', 'Trauma', 'uncommon', ['attack', 'melee', 'strike', 'sword'], 'Cada golpe dá uma pilha de Trauma por 5 segundos. Cada pilha soma 2 a 3 de dano físico e faz você se machucar ao golpear'),
  gem('shockwave', 'Shockwave', 'Onda de Choque', 'epic', ['attack', 'melee', 'sword'], 'Ao acertar com espada, solta uma onda de choque que dá dano em volta. Uma por segundo'),
  gem('fork', 'Fork', 'Bifurcação', 'common', ['projectile'], 'O projétil se divide em dois ao acertar o primeiro inimigo, com 10% menos dano'),
  gem('chain', 'Chain', 'Ricochete', 'uncommon', ['projectile'], 'O projétil pula para mais 2 inimigos, com 30% menos dano'),
  gem('returning', 'Returning Projectiles', 'Bumerangue', 'rare', ['projectile'], 'O projétil volta para você, atravessando todos no caminho. Na volta, dá 60% menos dano'),
  gem('nova', 'Arrow Nova', 'Chuva em Estrela', 'rare', ['attack', 'projectile', 'gun'], 'O tiro sobe, cai no alvo e solta os projéteis em círculo. Mais 4 projéteis, com 30% menos dano'),
  gem('barrage', 'Barrage Support', 'Rajada', 'rare', ['attack', 'projectile', 'gun'], 'Os projéteis saem em rajada, um atrás do outro. Mais 4 projéteis, com 30% menos dano. O ataque demora 10% a mais por projétil'),
  gem('mirage', 'Mirage Archer', 'Miragem', 'epic', ['attack', 'projectile', 'gun'], 'Ao acertar, surge por 4 segundos uma miragem que anda com você e usa a mesma habilidade, 60% mais devagar. A habilidade dá 40% menos dano'),
  gem('ballista', 'Ballista Totem', 'Balista', 'uncommon', ['attack', 'projectile', 'gun'], 'Uma balista usa o ataque por você durante 8 segundos, com 36% menos dano e metade da velocidade. Você pode ter mais 2 balistas'),
  gem('windburst', 'Windburst', 'Redemoinho', 'uncommon', ['attack'], 'A cada 10 metros andados, seu próximo ataque que acertar solta redemoinhos que vagam, atravessam inimigos e explodem'),
  gem('elemental', 'Elemental Damage with Attacks', 'Arma Elemental', 'common', ['attack'], 'Ataques dão 20% mais dano elemental'),
  gem('prismatic', 'Prismatic Burst', 'Explosão Prismática', 'uncommon', ['attack'], 'Ao acertar com um ataque, solta uma explosão de um elemento sorteado. Mais FOR puxa fogo, mais DES puxa gelo, mais INT puxa raio'),
  gem('spark', 'Living Lightning', 'Raio Vivo', 'rare', [], 'Ao acertar com dano de raio, surge um raio vivo que ataca os inimigos com choques em cadeia e some. Inimigos não o atacam'),
  gem('phantasm', 'Summon Phantasm', 'Fantasma', 'rare', [], 'Ao matar, 50% de chance de surgir um fantasma que atira e atravessa inimigos por 15 segundos. Máximo de 5. Contra raros e chefes, 20% de chance ao acertar'),
  gem('unleash', 'Unleash', 'Magia Represada', 'epic', ['spell'], 'Enquanto não é usada, a magia guarda um selo a cada 0,9 segundo, até 3. Ao conjurar, ela se repete uma vez por selo, com 45% menos dano nas cópias'),
  gem('spell-totem', 'Spell Totem', 'Totem de Magia', 'uncommon', ['spell'], 'Um totem conjura a magia por você durante 8 segundos, com 55% menos dano e 40% mais devagar'),
  gem('gluttony', 'Gluttony', 'Gula', 'legendary', ['spell', 'projectile'], 'A cada 10 magias de projétil, por 4 segundos elas soltam mais 5 projéteis em círculo'),

  gem('lifetap', 'Lifetap', 'Pacto de Sangue', 'common', ['cost'], 'A habilidade custa Vida no lugar de Mana'),
  gem('inspiration', 'Inspiration', 'Inspiração', 'common', ['cost'], 'A habilidade custa 25% menos Mana'),
  gem('fist', 'Fist of War', 'Punho de Guerra', 'uncommon', ['attack', 'melee', 'slam'], 'A cada 2,5 segundos, sua próxima pancada no chão dá 20% mais dano e tem área 80% maior'),
  gem('earthbreaker', 'Earthbreaker', 'Totem Ancestral', 'rare', ['attack', 'melee', 'slam'], 'Um totem ancestral dá a pancada no chão por você'),
  gem('fissure', 'Fissure', 'Rachadura', 'legendary', ['attack', 'melee', 'slam'], 'A pancada no chão abre 3 rachaduras que correm para fora causando dano. 60% do dano físico delas vira fogo'),
  gem('cascade', 'Spell Cascade', 'Cascata', 'epic', ['areaSpell'], 'A magia de área também cai na frente e atrás do alvo. 40% menos dano. Área 25% menor'),
  gem('kinetic', 'Kinetic Instability', 'Bolha Instável', 'rare', ['wandAttack'], 'Ao matar com um ataque de varinha, deixa uma bolha de energia que explode quando um inimigo chega perto'),
  gem('wisps', 'Sacred Wisps', 'Fogo-fátuo', 'epic', ['wandAttack'], 'Ao acertar, surgem fogos-fátuos em volta de você. Eles usam a mesma habilidade quando você a usa, com 60% menos dano'),
  gem('shield-pets', 'Meat Shield', 'Guarda-costas', 'uncommon', ['minion'], 'As criaturas ficam perto de você. Recebem 15% menos dano, dão 20% mais dano em inimigos perto de você e têm 20% de chance de provocar'),
  gem('frenzy', 'Feeding Frenzy', 'Frenesi da Matilha', 'rare', ['minion'], 'As criaturas caçam inimigos sozinhas. Ao acertar, 25% de chance de todas entrarem em frenesi por 4 segundos, batendo mais forte e mais rápido'),
  gem('legion', 'Infernal Legion', 'Legião em Chamas', 'uncommon', ['minion'], 'As criaturas pegam fogo: causam dano de fogo em volta e perdem Vida aos poucos')
]);

export const getSupport = (id) => SUPPORT_GEMS.find((entry) => entry.id === id);

// Números de cada efeito. Os que vêm do PoE ou do Carlos estão em Claude/suportes-poe1.md.
// Teste (o PoE mede em metros, e os pendentes ainda não têm número): METER, raios, ritmos, alcance e quantidade de raios vivos.
export const METER = 40; // px
export const SUPPORT_RULES = Object.freeze({
  lessDamage: Object.freeze({ fork: 10, chain: 30, nova: 30, barrage: 30, mirage: 40, ballista: 36, 'spell-totem': 55 }),
  splash: { radius: 90, less: 25 },
  ancestral: { targets: 2, less: 19, minimum: 62, range: 220 }, // só aparece para quem está além da mínima (Carlos)
  trauma: { duration: 5000, damage: [2, 3], self: 1 },
  shockwave: { damage: 231, cooldown: 1000, radius: 2.4 * METER },
  chain: { jumps: 2, range: 280 },
  fork: { angle: Math.PI / 3 },
  returning: { less: 60 },
  nova: { projectiles: 4, rise: 320 },
  barrage: { projectiles: 4, slower: 10, gap: 70 },
  mirage: { duration: 4000, speed: 40 },
  ballista: { duration: 8000, speed: 50, limit: 3, reach: 420 },
  spellTotem: { duration: 8000, speed: 60, limit: 1, reach: 420 },
  totemPlacing: 600,
  windburst: { distance: 10 * METER, count: 3, damage: 118, explosion: 140, duration: 4000, radius: 1.5 * METER, speed: 150 },
  elemental: 20,
  inspiration: 25,
  prismatic: { cooldown: 800, radius: 2 * METER },
  spark: { limit: 3, hits: 3, pace: 500, chains: 2, range: 220, speed: 210 },
  phantasm: { kill: 50, strong: 20, limit: 5, duration: 15000, pace: 1000, range: 330 },
  unleash: { seal: 900, limit: 3, less: 45, gap: 90 },
  beamSpread: { beams: 2, angle: Math.PI / 9 }, // 20 graus entre um e outro
  prism: { beams: 2, range: 170 },
  lighthouse: { lap: 4000, strikes: 3, shorter: 20, targets: 0.5 }, // ms por volta; impactos que aparecem enquanto o feixe varre alguém (só desenho); % a menos no alcance; parte dos alvos, arredondada para cima (Carlos)
  farRing: { range: 340, speed: 750 }, // px, e px por segundo para ir de um alvo ao outro
  wildfire: { radius: 90, pace: 250 }, // px entre os corpos; ms entre um pulo e outro
  gluttony: { casts: 10, duration: 4000, projectiles: 5 }
});
