# Mapa das passivas médias

Distribuição 1, feita pelo Claude a pedido do Carlos (0.21), estudando a árvore do PoE 1. Tudo **[TESTE]**: ele vai olhar e trocar. Fonte no código: `src/config/mediumPassives.js`. Este arquivo foi gerado dele.

- 42 funcionam por inteiro, 8 em parte e 24 ainda não funcionam, porque a regra não existe no jogo.
- Toda região tem 3 ramos com Vida, e cada uma tem a defesa dela. Resistência vem junto com Vida só em alguns (Carlos).
- Evasão secundária: corpo a corpo, projéteis e área.
- Pouca Vida = metade ou menos. "% mais" multiplica; "% de" soma.

## Para as pequenas (depois)

O Carlos pediu para não esquecer nenhum atributo que já existe no jogo. Estes ainda não estão em nenhuma média e ficam para as pequenas: FOR, DES e INT; Vida, Mana, Escudo, Defesa e Evasão; dano físico, de caos, de magia, corpo a corpo e global; chance e bônus de crítico de magia; dano dobrado em magias; Vida e Mana ao matar; Mana ao acertar; velocidade de regeneração de Vida e de Mana; cada resistência elemental sozinha; área de presença; dano, Vida, velocidade e resistência das criaturas.

## FOR

| Constelação | Passiva | O que faz |
|---|---|---|
| MACHADO | CARRASCO | Ataques corpo a corpo dão 25% mais dano em inimigos com metade da vida ou menos. Ao matar um raro, rouba um modificador dele por 20 s *(falta ligar)* |
| TOURO | SANGUE DE TOURO | 10% de vida máxima. Regenera 1% da vida por segundo |
| COROA | REI INTOCADO | Ataques dão 20% mais dano com a vida cheia |
| BIGORNA | ESMAGADOR | Ataques corpo a corpo em área dão 35% mais dano, com área 25% maior *(falta ligar)*. Você ataca 15% mais devagar *(falta ligar)* |
| MARTELO | MÃO PESADA | Ataques corpo a corpo dão 30% mais dano físico. Você ataca 10% mais devagar |
| TORRE | MURALHA | 30% de defesa. 5% de vida máxima. +1% no máximo das resistências elementais |
| ESCUDO | GUARDA ALTA | 8% de vida máxima. +6% de bloqueio. +5% de resistência física |
| JAVALI | FÚRIA FERIDA | Com metade da vida ou menos, ataques ganham dano físico igual a 2% da vida máxima |
| VULCÃO | LÂMINA EM BRASA | Ataques corpo a corpo ganham 15% do dano como fogo extra |
| URSO | BRUTO | 20% mais dano físico. Você não causa dano elemental nem de caos |

## FOR + DES

| Constelação | Passiva | O que faz |
|---|---|---|
| ESPADA | CARA A CARA | Ataques com espada dão até 25% mais dano quanto mais perto o inimigo estiver *(falta ligar)* |
| ESPADA | GOLPES EM SÉRIE | Ataques corpo a corpo se repetem mais 2 vezes *(falta ligar)*. Ataca 35% mais rápido, com 30% menos dano *(falta ligar)*. As repetições dão 22% e 44% mais dano *(falta ligar)* |
| LEÃO | TERCEIRO RUGIDO | A cada três ataques corpo a corpo, o terceiro dá 70% mais dano *(falta ligar)* |
| TUBARÃO | SANGUE NA ÁGUA | Ataques têm 25% de chance de causar sangramento *(falta ligar)*. Seu sangramento dá 10% mais dano *(falta ligar)* |
| GARRA | MUTILAR | Ataques dão 10% mais dano físico. Ataques têm 30% de chance de mutilar *(falta ligar)* |
| ELMO | SENTINELA | 20% de defesa e evasão. 5% de vida máxima. +5% de evasão contra corpo a corpo |
| LANÇA | SEDE DE BATALHA | Ataques recuperam 3 de vida por inimigo acertado |
| FOICE | CEIFAR | Inimigos com menos de 10% da vida após seu golpe morrem na hora |
| CAVALO | FÔLEGO DE CAVALO | 10% de vida máxima. 20% de efeito das poções |
| CAVALO | CAVALARIA | 8% de vida máxima. +4% de bloqueio. Regenera 0,5% da vida por segundo |
| FALCÃO | OLHO DO CAÇADOR | Suas balistas só atiram com você, 25% mais rápido, e aparecem 40% mais depressa *(falta ligar)* |

## DES

| Constelação | Passiva | O que faz |
|---|---|---|
| LOBO | ALCATEIA | 8% de vida máxima. +10% de evasão contra corpo a corpo. 5% de velocidade de movimento |
| ADAGA | MÃO VELOZ | 25% de velocidade de ataque |
| FLECHA | TIRO VELOZ | Projéteis voam 50% mais rápido. Projéteis dão 20% mais dano |
| CORVO | VOO PESADO | Projéteis voam 20% mais devagar. Projéteis dão 10% mais dano |
| BOTA | PÉ LIGEIRO | 30% de evasão. 5% de vida máxima. Sua movimentação recarrega 30% mais rápido |
| CERVO | SOBREVIVENTE | 20% de evasão. 8% de vida máxima. +8% nas três resistências elementais. +10% de evasão contra projéteis |
| ESCORPIÃO | FERRÃO | Ataques de projétil dão 25% mais dano físico. Você ataca 10% mais devagar. O veneno e o sangramento deles são 25% mais fortes *(falta ligar)* |
| ARCO | LEQUE | Mais 2 projéteis. Projéteis dão 15% menos dano |
| ARCO | PERFURAR | Projéteis atravessam 2 inimigos |
| ARCO | FLECHA ADICIONAL | Mais 1 projétil |

## DES + INT

| Constelação | Passiva | O que faz |
|---|---|---|
| SERPENTE | PEÇONHA | Seus golpes têm 40% de chance de envenenar *(falta ligar)* |
| BORBOLETA | EFEITO BORBOLETA | Ataques têm 50% menos dano mínimo. Ataques têm 30% mais dano máximo |
| GATO | SETE VIDAS | 10% de vida máxima. +15% de resistência a caos. Regenera 0,5% da vida por segundo |
| MÁSCARA | ROSTO DO VAZIO | 20% mais dano de caos. Você não causa dano elemental |
| LIBÉLULA | ASA DE VIDRO | 20% de evasão. 12% de escudo de vida. 5% de vida máxima. +10% de evasão contra área |
| LIBÉLULA | CORPO E ALMA | 8% de vida máxima. 12% de mana máxima. 15% de regeneração de mana. +8% nas três resistências elementais |
| PENA | PENA GELADA | Projéteis ganham 15% do dano como gelo extra |
| RAPOSA | GOLPE CERTEIRO | +1 de bônus de crítico: o x2 vira x3 |
| RAPOSA | OLHO VIVO | 100% de chance de crítico: dobra a chance da arma |
| POLVO | TRÊS MARÉS | Ignora 10% das resistências a fogo, gelo e raio *(falta ligar)* |
| ARANHA | OITO PATAS | 8% de velocidade de ataque. 6% de velocidade de conjuração. 5% de velocidade de movimento |

## INT

| Constelação | Passiva | O que faz |
|---|---|---|
| OLHO | SURTO ARCANO | Ao gastar mana com magias, por 4 s: 14% mais dano de magia, 20% de conjuração e 30% de regeneração de mana *(falta ligar)* |
| LIVRO | MAGIA CALCULADA | Magias dão 25% mais dano. 80% menos chance de crítico |
| LUA | MARÉ DA LUA | 8% de vida máxima. 12% de escudo de vida. 20% de recarga do escudo de vida |
| CORUJA | NOITE EM CLARO | 20% de mana máxima. 20% de regeneração de mana. 5% de vida máxima |
| CAJADO | CONCENTRAR | 25% mais dano em área *(falta ligar)*. Área 30% menor *(falta ligar)* |
| CAJADO | EXPANDIR | Área 30% maior *(falta ligar)* |
| AMPULHETA | TEMPO CURTO | 25% de velocidade de conjuração |
| CRISTAL | BARREIRA DE CRISTAL | 20% de escudo de vida. 5% de vida máxima. 10% de recuperação do escudo |
| MAGO | ECO | Suas magias se repetem mais 1 vez *(falta ligar)*. Você conjura 40% mais rápido *(falta ligar)* |
| CHAVE | ABREVIAR | Habilidades duram 40% menos e dão 10% mais dano *(falta ligar)* |
| CHAVE | PROLONGAR | Habilidades duram 30% mais *(falta ligar)* |

## FOR + INT

| Constelação | Passiva | O que faz |
|---|---|---|
| CAVEIRA | COMUNHÃO | Magias ganham dano físico para cada criatura permanente sua *(falta ligar)* |
| DRAGÃO | FILHOTES FEROZES | Criaturas dão 25% mais dano e têm 25% menos vida *(falta ligar)* |
| DRAGÃO | BANDO VELOZ | Criaturas andam, atacam e conjuram 25% mais rápido *(falta ligar)* |
| FÊNIX | RENASCIDOS | Criaturas têm 30% mais vida *(falta ligar)* |
| CÁLICE | CÁLICE CHEIO | 10% de vida máxima. Regenera 0,5% da vida por segundo. Poções voltam 15% mais rápido |
| SINO | BÊNÇÃO ETERNA | 10% de aura máxima. Você só pode ter uma aura ativa. ela não reserva aura *(falta ligar)* |
| BALANÇA | FÉ E AÇO | 15% de defesa. 10% de escudo de vida. 5% de vida máxima. +8% nas três resistências elementais |
| BALANÇA | CORPO E MENTE | 8% de vida máxima. 12% de mana máxima. 15% de regeneração de mana |
| MÃO | MAIS TOTENS | Você pode ter mais 2 totens *(falta ligar)*. Totens dão 40% menos dano *(falta ligar)* |
| CHAMA | EXÉRCITO ELEMENTAL | Criaturas têm 19% de resistência elemental e dão 10% mais dano elemental *(falta ligar)*. Elas reduzem a resistência de quem acertam *(falta ligar)* |
| SOL | PELE DE DIAMANTE | +15% nas três resistências elementais |

## Titã

| Constelação | Passiva | O que faz |
|---|---|---|
| TITÃ | CORAÇÃO DO TITÃ | 20% mais dano elemental. Seus golpes não queimam, não congelam e não eletrificam *(falta ligar)* |
| TITÃ | CORAÇÃO DE FOGO | 30% mais dano de fogo. Ignora 6% da resistência a fogo *(falta ligar)* |
| TITÃ | CORAÇÃO DE GELO | 30% mais dano de gelo. Ignora 6% da resistência a gelo *(falta ligar)* |
| TITÃ | CORAÇÃO DE RAIO | 30% mais dano de raio. Ignora 6% da resistência a raio *(falta ligar)* |
| TITÃ | DERRETER | Ignora 15% da resistência a fogo *(falta ligar)* |
| TITÃ | ANDAR NA BRASA | 25% mais dano de fogo. +15% de resistência a fogo |
| TITÃ | RACHAR | Ignora 15% da resistência a gelo *(falta ligar)* |
| TITÃ | HIPOTERMIA | 20% mais dano em inimigos resfriados *(falta ligar)*. 20% de chance de congelar inimigos resfriados *(falta ligar)* |
| TITÃ | CONDUZIR | Ignora 15% da resistência a raio *(falta ligar)* |
| TITÃ | PALAVRA ELÉTRICA | Magias ganham 15% do dano como raio extra |
