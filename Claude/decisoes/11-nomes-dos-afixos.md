# Nomes dos afixos

- **[DECIDIDO]** Ideia do Carlos: cada tier de cada afixo tem uma palavra ligada ao que ele dá, como no PoE, e o item ganha o nome no final ("adaga do punho de ferro").
- **[DECIDIDO]** Vida: T5 é Fortitude e T4 é Vigor.
- **[DECIDIDO]** Parte das palavras é engraçada ou irônica. É mais um lugar que aponta para a ideia do sonho, sem nunca explicar (`07-historia.md`).
- **[TESTE]** As outras palavras são do Claude (324 no total). No item com vários afixos, o nome usa o melhor prefixo e o melhor sufixo: "Faca Tática do Punho de Ferro e do Açúcar". Sem identificar, mostra só a base.
- O mesmo bônus usa a mesma palavra em qualquer item (ex.: + fogo na arma, no anel ou em magias).
- No código: `src/config/items/affixNames.js`.

| Afixo | T5 | T4 | T3 | T2 | T1 |
|---|---|---|---|---|---|
| +X de Vida | da Fortitude | do Vigor | da Sopa da Vó | do Touro | do Coração de Gigante |
| +X de Mana | da Gota | do Riacho | do Suco de Uva | do Lago | do Oceano |
| +X de Escudo | da Bolha de Sabão | do Véu | da Redoma | do Campo de Força | da Aurora |
| +X de Defesa | da Casca | do Couro Duro | da Muralha | do Forte de Almofadas | da Fortaleza |
| +X de Evasão | do Desvio | do Gato | do Pega-Pega | da Sombra | do Fantasma |
| +X% de defesas desta peça | do Remendo | do Reforço | da Fita Adesiva | do Mestre Ferreiro | do Inquebrável |
| +X% de Defesa total | — | do Escudeiro | do Guardião | do Portão Trancado | do Colosso |
| +X% de Evasão total | — | do Malandro | do Equilibrista | do Café com Leite | do Intocável |
| +X% de Escudo total | — | do Aprendiz | do Vidente | da Luz do Corredor | do Arcanjo |
| Adiciona X a Y de dano físico | do Tapa | do Soco | da Martelada | do Punho de Ferro | do Terremoto |
| Adiciona X a Y de dano de fogo | da Faísca | da Fogueira | da Pimenta | da Fornalha | do Vulcão |
| Adiciona X a Y de dano de gelo | do Sereno | da Geada | do Picolé | da Nevasca | da Era do Gelo |
| Adiciona X a Y de dano de raio | da Estática | do Dedo na Tomada | do Relâmpago | da Tempestade | do Trovão |
| Adiciona X a Y de dano de caos | do Mofo | do Leite Vencido | do Veneno | da Peste | do Fim dos Tempos |
| +X% de dano físico desta arma | da Pedra de Amolar | do Açougueiro | do Valentão | do Carrasco | do Tirano |
| +X% de dano elemental em ataques | do Prisma | do Arco-Íris | da Feira de Ciências | dos Elementos | do Cataclismo |
| +X% de dano de magia | do Truque | do Encanto | do Coelho da Cartola | do Arquimago | do Impossível |
| +X% de dano corpo a corpo | da Briga | do Duelo | da Guerra de Travesseiros | do Gladiador | do Campeão |
| +X% de dano de projétil | da Pontaria | do Estilingue | da Bolinha de Papel | do Atirador de Elite | do Olho de Águia |
| +X% de dano físico | do Peso | do Impacto | do Joelho Ralado | do Esmagador | da Avalanche |
| +X% de dano de fogo | da Brasa | da Labareda | da Vela de Aniversário | do Dragão | do Sol |
| +X% de dano de gelo | do Orvalho | do Inverno | da Geladeira Aberta | da Geleira | do Zero Absoluto |
| +X% de dano de raio | da Pilha | da Bobina | do Garfo na Tomada | do Para-Raios | da Fúria do Céu |
| +X% de dano de caos | da Ferrugem | da Praga | do Quarto Bagunçado | da Ruína | do Abismo |
| +X% de bloqueio desta peça | — | do Anteparo | da Barricada | da Porta Fechada | do Baluarte |
| +X de Aura | — | do Sussurro | da Presença | do Amigo Invisível | da Alma Antiga |
| +X% de Aura deste cetro | — | do Eco | do Chamado | do Coral da Escola | da Realeza |
| +X% de dano das criaturas | da Matilha | do Bando | dos Soldadinhos | da Legião | do Exército |
| +X% de Vida das criaturas | do Pastor | do Tratador | do Bicho de Pelúcia | do Domador | do Criador |
| +X no nível de magias físicas | da Pedra | da Rocha | da Montanha | da Gravidade | do Meteoro |
| +X no nível de magias de fogo | do Fósforo | da Tocha | do Incêndio | do Inferno | da Supernova |
| +X no nível de magias de gelo | do Floco | do Granizo | do Iceberg | do Cristal Eterno | do Inverno sem Fim |
| +X no nível de magias de raio | do Choquinho | da Corrente | do Raio | do Olho da Tormenta | da Ira dos Céus |
| +X no nível de magias de caos | da Mancha | da Podridão | do Bicho-Papão | do Vazio | do Nada |
| +X de Força | do Bezerro | do Urso | do Pote que Não Abria | do Titã | do Mais Forte da Rua |
| +X de Destreza | do Esquilo | da Raposa | da Amarelinha | da Pantera | do Vento |
| +X de Inteligência | do Aluno | do Estudioso | da Lição de Casa | do Gênio | do Sabe-Tudo |
| +X% de resistência a fogo | da Salamandra | da Luva de Forno | do Bombeiro | da Fênix | da Lava |
| +X% de resistência a gelo | da Meia de Lã | do Pinguim | do Chocolate Quente | do Urso-Polar | do Cobertor |
| +X% de resistência a raio | da Borracha | do Chinelo de Dedo | do Isolante | da Enguia | da Nuvem Negra |
| +X% de resistência a caos | — | do Remédio Amargo | do Antídoto | da Pureza | do Exorcista |
| +X% de resistência física | — | do Curativo | do Capacete de Bicicleta | do Rochedo | do Diamante |
| +X% de resistência a fogo, gelo e raio | — | — | da Capa de Chuva | do Abrigo | do Arco Celeste |
| +X% de resistência física e a caos | — | — | do Beijo que Sara | do Sobrevivente | do Imortal |
| +X de Vida regenerada por pulso | do Descanso | da Soneca | do Bolinho de Chuva | da Salamandra Eterna | da Fonte da Vida |
| +X% da Vida máxima regenerada por pulso | — | — | do Domingo | da Canja | da Eterna Juventude |
| +X% de regeneração de Mana | do Gole | da Nascente | do Copo d’Água na Cabeceira | da Cachoeira | da Maré Cheia |
| +X% de velocidade de regeneração de Vida | — | — | do Pulso | da Casquinha de Ferida | do Coração Acelerado |
| +X% de velocidade de regeneração de Mana | — | — | do Fluxo | do Canudinho | da Correnteza |
| +X% de recarga do Escudo | — | — | do Fôlego | do “Não Valeu” | do Renascer |
| +X% de recuperação do Escudo | — | — | do Conserto | do Carregador Emprestado | da Restauração |
| +X% de evasão corpo a corpo | — | do Passo Atrás | do “Não Encostou” | do Esgrimista | da Dança das Lâminas |
| +X% de evasão de projétil | — | da Cabeça Baixa | da Queimada | do Zigue-Zague | do Tempo Parado |
| +X% de evasão de área | — | do Pulo | do Chão que é Lava | da Rota de Fuga | do Sexto Sentido |
| +X% de raridade de itens | — | do Trocado | da Meia Perdida | do Mapa do Tesouro | do Pote de Ouro |
| +X% de velocidade de movimento | da Caminhada | do Atrasado | do Último é a Mulher do Padre | do Guepardo | da Luz |
| +X% de velocidade de ataque | da Pressa | da Agilidade | do Açúcar | do Frenesi | do Beija-Flor |
| +X% de velocidade de conjuração | do Murmúrio | da Rima | do Trava-Línguas | da Língua de Prata | do Verbo |
| +X% de chance de crítico | da Precisão | do Ponto Fraco | do Chute na Canela | do Assassino | da Morte Certa |
| +X de bônus de crítico | — | do Beliscão | da Crueldade | da Pancada no Dedinho | do Massacre |
| +X de Vida ao acertar | — | — | da Mordida | do Mosquito | do Vampiro |
| +X de Mana ao acertar | — | — | do Gatuno | do Lanche Roubado | do Devorador de Magia |
| +X de Vida ao matar | — | do Caçador | da Hora do Recreio | do Ceifador | do Banquete |
| +X de Mana ao matar | — | do Coletor | do Doce de Festa | do Ladrão de Almas | do Eclipse |
| +X no nível de habilidades corpo a corpo | — | do Lutador | do Faixa-Preta | do Herói do Bairro | do Mestre das Armas |
| +X no nível de habilidades de projétil | do Recruta | do Artilheiro | do Tiro ao Alvo | do Franco-Atirador | do Fora da Lei |
| +X no nível de todas as magias | — | do Feiticeiro | do Bruxo | da Palavrinha Mágica | do Mago Supremo |
| +X no nível de habilidades de invocação | — | do Treinador | do Líder | do Dono da Bola | do Senhor das Feras |
| +X projétil adicional | — | — | — | do “Só Mais Um” | da Chuva de Balas |
| +X% de velocidade de projétil | — | do Aviãozinho de Papel | da Flecha | do Foguete | do Cometa |
| +X% de área de presença | — | da Vizinhança | do Alto-Falante | do Grito de Guerra | do Horizonte |
| +X% de velocidade de ataque das criaturas | do Latido | da Ninhada | dos Brinquedos de Corda | do Enxame | do Estouro da Boiada |
| +X% de resistência elemental das criaturas | da Toca | da Carapaça | da Casinha de Cachorro | do Dragão de Estimação | da Horda Imortal |
