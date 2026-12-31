// Nome de cada tier de afixo, do mais fraco ao melhor (o último é sempre o T1).
// Parte é séria e parte é engraçada de propósito: ver "Itens fora de contexto"
// em Claude/decisoes/07-historia.md. Nenhum nome pode explicar a história.
const HITS = {
  Physical: ['do Tapa', 'do Soco', 'da Martelada', 'do Punho de Ferro', 'do Terremoto'],
  Fire: ['da Faísca', 'da Fogueira', 'da Pimenta', 'da Fornalha', 'do Vulcão'],
  Cold: ['do Sereno', 'da Geada', 'do Picolé', 'da Nevasca', 'da Era do Gelo'],
  Lightning: ['da Estática', 'do Dedo na Tomada', 'do Relâmpago', 'da Tempestade', 'do Trovão'],
  Chaos: ['do Mofo', 'do Leite Vencido', 'do Veneno', 'da Peste', 'do Fim dos Tempos']
};
const hits = (prefix) => Object.fromEntries(Object.entries(HITS).map(([type, names]) => [`${prefix}${type}Damage`, names]));

export const AFFIX_NAMES = Object.freeze({
  // ---- Prefixos ----
  life: ['da Fortitude', 'do Vigor', 'da Sopa da Vó', 'do Touro', 'do Coração de Gigante'],
  mana: ['da Gota', 'do Riacho', 'do Suco de Uva', 'do Lago', 'do Oceano'],
  shield: ['da Bolha de Sabão', 'do Véu', 'da Redoma', 'do Campo de Força', 'da Aurora'],
  defense: ['da Casca', 'do Couro Duro', 'da Muralha', 'do Forte de Almofadas', 'da Fortaleza'],
  evasion: ['do Desvio', 'do Gato', 'do Pega-Pega', 'da Sombra', 'do Fantasma'],
  localDefencesPercent: ['do Remendo', 'do Reforço', 'da Fita Adesiva', 'do Mestre Ferreiro', 'do Inquebrável'],
  defensePercent: ['do Escudeiro', 'do Guardião', 'do Portão Trancado', 'do Colosso'],
  evasionPercent: ['do Malandro', 'do Equilibrista', 'do Café com Leite', 'do Intocável'],
  shieldPercent: ['do Aprendiz', 'do Vidente', 'da Luz do Corredor', 'do Arcanjo'],
  ...hits('local'), ...hits('attack'), ...hits('spell'), ...hits('minion'),
  localPhysicalDamagePercent: ['da Pedra de Amolar', 'do Açougueiro', 'do Valentão', 'do Carrasco', 'do Tirano'],
  attackElementalDamage: ['do Prisma', 'do Arco-Íris', 'da Feira de Ciências', 'dos Elementos', 'do Cataclismo'],
  spellDamage: ['do Truque', 'do Encanto', 'do Coelho da Cartola', 'do Arquimago', 'do Impossível'],
  meleeDamage: ['da Briga', 'do Duelo', 'da Guerra de Travesseiros', 'do Gladiador', 'do Campeão'],
  projectileDamage: ['da Pontaria', 'do Estilingue', 'da Bolinha de Papel', 'do Atirador de Elite', 'do Olho de Águia'],
  physicalDamagePercent: ['do Peso', 'do Impacto', 'do Joelho Ralado', 'do Esmagador', 'da Avalanche'],
  fireDamagePercent: ['da Brasa', 'da Labareda', 'da Vela de Aniversário', 'do Dragão', 'do Sol'],
  coldDamagePercent: ['do Orvalho', 'do Inverno', 'da Geladeira Aberta', 'da Geleira', 'do Zero Absoluto'],
  lightningDamagePercent: ['da Pilha', 'da Bobina', 'do Garfo na Tomada', 'do Para-Raios', 'da Fúria do Céu'],
  chaosDamagePercent: ['da Ferrugem', 'da Praga', 'do Quarto Bagunçado', 'da Ruína', 'do Abismo'],
  localBlockPercent: ['do Anteparo', 'da Barricada', 'da Porta Fechada', 'do Baluarte'],
  aura: ['do Sussurro', 'da Presença', 'do Amigo Invisível', 'da Alma Antiga'],
  localAuraPercent: ['do Eco', 'do Chamado', 'do Coral da Escola', 'da Realeza'],
  minionDamage: ['da Matilha', 'do Bando', 'dos Soldadinhos', 'da Legião', 'do Exército'],
  minionLife: ['do Pastor', 'do Tratador', 'do Bicho de Pelúcia', 'do Domador', 'do Criador'],
  physicalSpellLevel: ['da Pedra', 'da Rocha', 'da Montanha', 'da Gravidade', 'do Meteoro'],
  fireSpellLevel: ['do Fósforo', 'da Tocha', 'do Incêndio', 'do Inferno', 'da Supernova'],
  coldSpellLevel: ['do Floco', 'do Granizo', 'do Iceberg', 'do Cristal Eterno', 'do Inverno sem Fim'],
  lightningSpellLevel: ['do Choquinho', 'da Corrente', 'do Raio', 'do Olho da Tormenta', 'da Ira dos Céus'],
  chaosSpellLevel: ['da Mancha', 'da Podridão', 'do Bicho-Papão', 'do Vazio', 'do Nada'],

  // ---- Sufixos ----
  strength: ['do Bezerro', 'do Urso', 'do Pote que Não Abria', 'do Titã', 'do Mais Forte da Rua'],
  dexterity: ['do Esquilo', 'da Raposa', 'da Amarelinha', 'da Pantera', 'do Vento'],
  intelligence: ['do Aluno', 'do Estudioso', 'da Lição de Casa', 'do Gênio', 'do Sabe-Tudo'],
  fireResistance: ['da Salamandra', 'da Luva de Forno', 'do Bombeiro', 'da Fênix', 'da Lava'],
  coldResistance: ['da Meia de Lã', 'do Pinguim', 'do Chocolate Quente', 'do Urso-Polar', 'do Cobertor'],
  lightningResistance: ['da Borracha', 'do Chinelo de Dedo', 'do Isolante', 'da Enguia', 'da Nuvem Negra'],
  chaosResistance: ['do Remédio Amargo', 'do Antídoto', 'da Pureza', 'do Exorcista'],
  physicalResistance: ['do Curativo', 'do Capacete de Bicicleta', 'do Rochedo', 'do Diamante'],
  elementalResistance: ['da Capa de Chuva', 'do Abrigo', 'do Arco Celeste'],
  physicalChaosResistance: ['do Beijo que Sara', 'do Sobrevivente', 'do Imortal'],
  lifeRegeneration: ['do Descanso', 'da Soneca', 'do Bolinho de Chuva', 'da Salamandra Eterna', 'da Fonte da Vida'],
  lifeRegenerationPercent: ['do Domingo', 'da Canja', 'da Eterna Juventude'],
  manaRegeneration: ['do Gole', 'da Nascente', 'do Copo d’Água na Cabeceira', 'da Cachoeira', 'da Maré Cheia'],
  lifeRegenerationSpeed: ['do Pulso', 'da Casquinha de Ferida', 'do Coração Acelerado'],
  manaRegenerationSpeed: ['do Fluxo', 'do Canudinho', 'da Correnteza'],
  shieldRecharge: ['do Fôlego', 'do “Não Valeu”', 'do Renascer'],
  shieldRecovery: ['do Conserto', 'do Carregador Emprestado', 'da Restauração'],
  meleeEvasion: ['do Passo Atrás', 'do “Não Encostou”', 'do Esgrimista', 'da Dança das Lâminas'],
  projectileEvasion: ['da Cabeça Baixa', 'da Queimada', 'do Zigue-Zague', 'do Tempo Parado'],
  areaEvasion: ['do Pulo', 'do Chão que é Lava', 'da Rota de Fuga', 'do Sexto Sentido'],
  itemRarity: ['do Trocado', 'da Meia Perdida', 'do Mapa do Tesouro', 'do Pote de Ouro'],
  movementSpeed: ['da Caminhada', 'do Atrasado', 'do Último é a Mulher do Padre', 'do Guepardo', 'da Luz'],
  attackSpeed: ['da Pressa', 'da Agilidade', 'do Açúcar', 'do Frenesi', 'do Beija-Flor'],
  castSpeed: ['do Murmúrio', 'da Rima', 'do Trava-Línguas', 'da Língua de Prata', 'do Verbo'],
  criticalChance: ['da Precisão', 'do Ponto Fraco', 'do Chute na Canela', 'do Assassino', 'da Morte Certa'],
  criticalBonus: ['do Beliscão', 'da Crueldade', 'da Pancada no Dedinho', 'do Massacre'],
  lifeOnHit: ['da Mordida', 'do Mosquito', 'do Vampiro'],
  manaOnHit: ['do Gatuno', 'do Lanche Roubado', 'do Devorador de Magia'],
  lifeOnKill: ['do Caçador', 'da Hora do Recreio', 'do Ceifador', 'do Banquete'],
  manaOnKill: ['do Coletor', 'do Doce de Festa', 'do Ladrão de Almas', 'do Eclipse'],
  meleeSkillLevel: ['do Lutador', 'do Faixa-Preta', 'do Herói do Bairro', 'do Mestre das Armas'],
  projectileSkillLevel: ['do Recruta', 'do Artilheiro', 'do Tiro ao Alvo', 'do Franco-Atirador', 'do Fora da Lei'],
  spellSkillLevel: ['do Feiticeiro', 'do Bruxo', 'da Palavrinha Mágica', 'do Mago Supremo'],
  minionSkillLevel: ['do Treinador', 'do Líder', 'do Dono da Bola', 'do Senhor das Feras'],
  additionalProjectiles: ['do “Só Mais Um”', 'da Chuva de Balas'],
  projectileSpeed: ['do Aviãozinho de Papel', 'da Flecha', 'do Foguete', 'do Cometa'],
  presenceArea: ['da Vizinhança', 'do Alto-Falante', 'do Grito de Guerra', 'do Horizonte'],
  minionAttackSpeed: ['do Latido', 'da Ninhada', 'dos Brinquedos de Corda', 'do Enxame', 'do Estouro da Boiada'],
  minionElementalResistance: ['da Toca', 'da Carapaça', 'da Casinha de Cachorro', 'do Dragão de Estimação', 'da Horda Imortal']
});

// Estes dão o mesmo bônus com outro alcance, então dividem as palavras.
const SAME_AS = {
  localDefense: 'defense', localEvasion: 'evasion', localShield: 'shield',
  localAttackSpeed: 'attackSpeed', localCriticalChance: 'criticalChance', spellCriticalChance: 'criticalChance',
  localCriticalBonus: 'criticalBonus', spellCriticalBonus: 'criticalBonus'
};

export function getAffixName(stat, tier) {
  const names = AFFIX_NAMES[stat] ?? AFFIX_NAMES[SAME_AS[stat]];
  return names?.[names.length - tier] ?? null;
}
