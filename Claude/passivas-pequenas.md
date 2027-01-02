# Passivas pequenas: decisões do Carlos

Uma constelação por vez, em sentido horário, do INT até FOR + INT. **Tudo aplicado na 0.40.** Mandar sempre **uma média de cada vez**, curtinho.
Valor **por pequena**. Sem número dito por ele: o do PoE 1, como [TESTE].

**Valores padrão [DECIDIDO]:** quando ele disser só o atributo, usar o número já definido antes: conjuração 6%, Escudo 4%, Vida 4%, regeneração de Mana 10%, dano de magia 10%, dano elemental 10%, dano de um elemento 10% (**12% só no Titã**, no topo), dano de caos 10%, dano de ataque 10%, velocidade de ataque 6%, chance de crítico 5%, Evasão 5%, dano de projétil 10% (todo dano aumentado é 10%), dano em área 10 a 12%, área de efeito 5%, duração 10%.

**Área [DECIDIDO]:** em passiva pequena, só "área" quer dizer **área de efeito** (5%). Dano em área ele fala "dano em área".

**Mana [DECIDIDO]:** em passiva pequena, "mana" quer dizer sempre **regeneração de Mana**. Nenhuma pequena dá Mana máxima aumentada.

**Médias a mudar junto (ao aplicar):** velocidade que veio de gema é **MAIS** (multiplica) [DECIDIDO]. Mão Veloz (Adaga, Faster Attacks): 25% **mais** velocidade de ataque. Tempo Curto (Ampulheta, Faster Casting): 25% **mais** velocidade de conjuração, pela mesma regra. Hoje as duas somam (`attackSpeed`/`castSpeed`); passam para `moreAttackSpeed`/`moreCastSpeed`. Oito Patas (Aranha) não é de gema e continua somando.

**Médias [DECIDIDO]:** já foram revistas junto com as pequenas; o que tinha que mudar, o Carlos mudou ali. Não refazer uma por uma. Ele vai olhar no jogo. (Cervo e Libélula ainda têm +8% nas três resistências, que ele achou forte.)

**Conta (0.40):** pequena soma (aumentado), média multiplica. O elemento ganho como extra recebe o aumentado do elemento e o do dano original, somados, como no PoE. Dano em área e área de efeito só mexem na parte em área do golpe. Esperam regra no jogo: duração, veneno, sangramento, penetração e lacaios.

## INT

- **CHAVE** [DECIDIDO]: as 2 pequenas do tronco (g308 e g309) **saem**, porque os lados são opostos. Ela se divide logo na entrada: ABREVIAR com 2 pequenas de **10% de duração de habilidade reduzida**, PROLONGAR com 2 de **10% de duração de habilidade aumentada**. Reduzida e aumentada somam entre si; o mais/menos da média multiplica. (Duração ainda não existe no jogo; mudar o desenho ao aplicar.)
- **AMPULHETA** [DECIDIDO]: 6% de velocidade de conjuração em cada uma das 3.
- **CAJADO** [DECIDIDO]: tronco (1) com 10% de dano em área aumentado; lado CONCENTRAR (2) com 12% de dano em área aumentado em cada; lado EXPANDIR (2) com 5% de área de efeito aumentada em cada. O tronco fica.
- **MAGO** [DECIDIDO]: vira **um caminho só**, com 6% de velocidade de conjuração em cada pequena. [TESTE] fica o caminho curto: 4 pequenas (saem g237, g238 e g239), 24% ao todo.
- **CRISTAL** [DECIDIDO]: 4% de Escudo de Vida aumentado em cada uma das 4.
- **CORUJA** [DECIDIDO]: ficam os dois caminhos. Curto (2): 10% de regeneração de Mana aumentada em cada. Longo (3): 4% de Vida máxima aumentada em cada. [TESTE] tronco (1), que ele não falou: 10% de regeneração de Mana aumentada.
- **OLHO** [DECIDIDO]: vira **um caminho só**, com 10% de regeneração de Mana aumentada em cada. Ficam 5 pequenas (saem g6 e g7), 50% ao todo.
- **LUA** [DECIDIDO]: 4% de Escudo de Vida aumentado em cada uma das 2.
- **LIVRO** [DECIDIDO]: 10% de dano de magia aumentado em cada uma das 5.

INT fechado. O Carlos quis fazer o Titã logo em seguida, antes de DES + INT (parado na Libélula).

- **LENTE** [DECIDIDO] (0.102): 10% de dano elemental em cada uma das 4.
- **TITÃ** [DECIDIDO]: tronco (3) com 10% de dano elemental aumentado em cada. Lado do fogo (6) com 12% de dano de fogo aumentado em cada, lado do gelo (6) com 12% de gelo, lado do raio (6) com 12% de raio, braços e chifres inclusos. Na 0.101, as 2 do caminho da Combustão viraram 10% de magnitude da ignição.

## DES + INT

- **LIBÉLULA** [DECIDIDO]: tronco (1) e lado CORPO E ALMA (2) com 10% de regeneração de Mana aumentada em cada; lado ASA DE VIDRO (2) com 4% de Escudo de Vida aumentado em cada.
- **POLVO** [DECIDIDO]: tronco (2) com 10% de dano elemental aumentado em cada; depois **3 ramificações**, todas chegando na mesma média: fogo, gelo e raio, com **2 pequenas em cada**, e **5% de penetração** do seu tipo em cada pequena (8 no total, 10% por lado). Confirmado por ele. Redesenhar ao aplicar; penetração ainda não existe no jogo.
- **MÁSCARA** [DECIDIDO]: 10% de dano de caos aumentado em cada uma das 3.
- **ARANHA** [DECIDIDO]: lado da Máscara (g316 a g319) com 6% de velocidade de ataque em cada; lado do Polvo (g279 a g282) com 6% de velocidade de conjuração em cada.
- **RAPOSA** [DECIDIDO]: 5% de chance de crítico aumentada em cada uma das 6 (tronco e os dois lados). Aumentada, nunca na base: confirmado por ele.
- **SERPENTE** [DECIDIDO]: tronco (3) com 10% de dano de caos aumentado em cada; um lado (2) com 10% de dano de caos aumentado em cada; o outro lado (2) com 5% de chance de envenenar em cada. (Veneno ainda não existe no jogo.)
- **GATO** [DECIDIDO]: saem as 3 pequenas do lado do centro, perto do hexágono do personagem (g116, g117, g118): deixa de ser ponte. Ficam as 3 do lado de fora (g320 a g322, entrada m-F), com 4% de Vida máxima aumentada em cada.
- **BORBOLETA** [DECIDIDO]: ganha **mais uma pequena** num dos lados, ficando 3 de um e 2 do outro (8 no total). Tronco (3) com 10% de dano de ataque aumentado em cada; lado de 3 com 6% de velocidade de ataque em cada; lado de 2 com 10% de dano de ataque aumentado em cada.
- **PENA** [DECIDIDO]: 10% de dano de gelo aumentado em cada uma das 3.

DES + INT fechado.

## DES

- **ADAGA** [DECIDIDO]: 6% de velocidade de ataque em cada uma das 2.
- **BOTA** [DECIDIDO]: tronco (1) e um caminho (2) com 5% de Evasão aumentada em cada; o outro caminho (2) com 4% de Vida máxima aumentada em cada.
- **ESCORPIÃO** [DECIDIDO]: 10% de dano de projétil aumentado em cada uma das 4.
- **ARCO** [DECIDIDO]: tronco (2) com 10% de dano com armas de fogo aumentado em cada; caminho do LEQUE (2) com 6% de velocidade de ataque em cada; caminho do PERFURAR (2) com 10% de dano com armas de fogo em cada; no terceiro caminho a média **FLECHA ADICIONAL sai** e vira **+1 de bônus de crítico**, com 5% de chance de crítico aumentada em cada uma das 2 pequenas. Nome da média nova [DECIDIDO]: **HEADSHOT**, em inglês mesmo. ("Dano com armas de fogo", pistola e rifle, é atributo novo.)
- **CERVO** [DECIDIDO]: sai o caminho de 2 (g219 e g220); ficam 4 do lado do centro e 4 do lado do Lobo, todas com 5% de Evasão aumentada. Nenhuma pequena dá resistência. A média fica como está por enquanto.
- **CORVO** [DECIDIDO]: 10% de dano de projétil aumentado em cada uma das 3.
- **LOBO** [DECIDIDO]: saem 2 pequenas (de 5 para 3), com 5% de Evasão aumentada em cada. A **média Alcateia perde os 8% de Vida máxima**: fica +10% de evasão contra corpo a corpo e 5% de velocidade de movimento.
- **FLECHA** [DECIDIDO]: 10% de dano de projétil aumentado em cada uma das 2.

DES fechado.

## FOR + DES

- **LEÃO** [DECIDIDO]: 10% de dano de ataque aumentado em cada uma das 5.
- **FALCÃO** [DECIDIDO]: tronco (2) e um caminho (2) com 10% de dano de ataque aumentado em cada; o outro caminho (2) com 6% de velocidade de ataque em cada.
- **ELMO** [DECIDIDO]: tronco (1) com 4% de Vida máxima aumentada; um caminho (2) com Defesa aumentada, o outro (2) com 5% de Evasão aumentada em cada. [TESTE] Defesa em 5%, igual à Evasão.
- **CAVALO** [DECIDIDO]: tronco (2) com 4% de Vida máxima aumentada em cada; lado FÔLEGO (2) com 3% de efeito das poções em cada; lado CAVALARIA (2) com +1% de bloqueio em cada. Teto do bloqueio: 50%, já é assim no jogo.
- **GARRA** [DECIDIDO]: 10% de dano de ataque aumentado em cada uma das 3.
- **FOICE** [DECIDIDO]: 10% de dano de ataque aumentado em cada uma das 4. A **média Ceifar cai de 10% para 5%** da vida: nerf do Carlos, forte demais.
- **LANÇA** [DECIDIDO]: 4% de Vida máxima aumentada em cada uma das 3.
- **ESPADA** [DECIDIDO]: tronco (2) e lado CARA A CARA (3) com 10% de dano de ataque aumentado em cada; lado GOLPES EM SÉRIE (3) com 6% de velocidade de ataque em cada.
- **TUBARÃO** [DECIDIDO]: saem as 3 que ligam perto do Martelo (g327 a g329): deixa de ser ponte. Caminho de 2 com 10% de dano de ataque aumentado em cada; caminho de 3 com **efeito de sangramento** em cada. [TESTE] tronco (1), que ele não falou: dano de ataque; efeito de sangramento em 10%. (Sangramento ainda não existe no jogo.)

FOR + DES fechado.

## FOR

- **TOURO** [DECIDIDO]: 4% de Vida máxima aumentada em cada uma das 5.
- **VULCÃO** [DECIDIDO]: 10% de dano de fogo aumentado em cada uma das 4.
- **COROA** [DECIDIDO]: 10% de dano de ataque aumentado em cada uma das 2.
- **MARTELO** [DECIDIDO]: vira **um caminho só**, com 10% de dano corpo a corpo aumentado em cada. [TESTE] fica o caminho curto: 3 pequenas (saem g159, g160 e g161).
- **JAVALI** [DECIDIDO]: 4% de Vida máxima aumentada em cada uma das 4.
- **GOTA** (DES + INT) [DECIDIDO] (0.103): 10% de magnitude de aflição em cada uma das 2.
- **TOCHA** [DECIDIDO] (0.101): entrada com 10% de magnitude da ignição; um caminho (2) com 5% de chance de ignição em cada, outro (2) com 10% de magnitude em cada.
- **ESCUDO** [DECIDIDO]: +1% de bloqueio em cada uma das 4.
- **BIGORNA** [DECIDIDO]: 5% de área de efeito aumentada em cada uma das 3.
- **MACHADO** [DECIDIDO]: 10% de dano de ataque aumentado em cada uma das 5. A **média Carrasco perde o roubo de modificador**: forte demais, guardado para um item único ou para o futuro. Fica só os 25% mais dano contra metade da vida ou menos.
- **TORRE** [DECIDIDO]: Defesa aumentada em cada uma das 3. [TESTE] 5%, como no Elmo.
- **URSO** [DECIDIDO]: sai a bifurcação (g304 e g305), fica 4 de um lado e 4 do outro, continua ponte. 10% de dano físico aumentado em cada uma das 8.

FOR fechado.

## FOR + INT

- **DRAGÃO** [DECIDIDO]: tronco (2) e lado FILHOTES FEROZES (3) com 10% de dano de lacaio aumentado em cada; lado BANDO VELOZ (3) com velocidade de lacaio em cada. [TESTE] 6% de ataque, conjuração e movimento. (Ele chama as criaturas de **lacaios**. Ainda não existem no jogo.)
- **CÁLICE** [DECIDIDO]: 3% de efeito das poções em cada uma das 2.
- **MÃO** [DECIDIDO]: 10% de dano de totem aumentado em cada uma das 3.
- **CHAMA** [DECIDIDO]: tronco (2) e caminho de 3 com 10% de Vida de lacaio aumentada em cada; caminho de 2 com 10% de dano de lacaio aumentado em cada.
- **CAVEIRA** [DECIDIDO]: 10% de dano de magia aumentado em cada uma das 5.
- **SOL** [DECIDIDO]: a **média Pele de Diamante cai de +15% para +5%** nas três resistências elementais. Pequenas em Defesa aumentada (5% [TESTE]), e **entra uma bifurcação igual** com 4% de Escudo de Vida aumentado em cada, chegando na mesma média. [TESTE] 4 de cada lado (8 no total), dividindo logo na entrada.
- **BALANÇA** [DECIDIDO]: a passiva inicial (1) e o lado FÉ E AÇO (2) com Defesa aumentada (5% [TESTE]) em cada; lado CORPO E MENTE (2) com 10% de regeneração de Mana aumentada em cada. Saem as 3 que ligam com a parte de baixo (g334 a g336): deixa de ser ponte. **Média CORPO E MENTE:** a regeneração de Mana vira **15% de velocidade de regeneração de Mana** (`manaRegenerationSpeed`, o intervalo entre pulsos); Vida e Mana ficam. **Média FÉ E AÇO:** os +8% nas três resistências viram **+3% de resistência a fogo**; o resto fica (leitura do Claude, ele não contestou).
- **FÊNIX** [DECIDIDO]: vira **um caminho só**: ficam 5 pequenas (saem g86 e g87), com 10% de Vida de lacaio aumentada em cada.
- **SINO** [DECIDIDO]: as 4 pequenas com 1% de Aura máxima aumentada em cada; os dois caminhos ficam. Média Bênção Eterna: **10% MAIS Aura máxima** (multiplica), e **sai** a regra de uma aura só. Essa regra vai para uma **Keystone que dá uma aura grátis**.

**Todas as pequenas definidas em 2027-01-01.** Ao aplicar, gerar o mapa.
