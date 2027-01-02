# Fases e planos (do zero, 01/01/2027)

- **[DECIDIDO]** As fases são **homenagens** a jogos: pegam o clima e a ideia, sem copiar. Cada uma segue o conceito do seu plano.
- **[DECIDIDO]** Os cenários, lugares, monstros e chefes antigos (Vale dos Túmulos, O Coveiro, etc.), que eram teste do Claude, saem. Os novos entram na imagem (tela inicial e escolha da fase) e dentro da fase.
- **[DECIDIDO]** Com o primeiro monstro nasce a base de dados dos monstros: uma ficha por monstro, em % sobre a base comum.
- **[DECIDIDO]** Clima, neblina e mar são só do **cenário**: o jeito de animar do jogo não muda.
- A fase 1 está no jogo desde a **0.67** (ver "No jogo").

## Fase 1

- **[DECIDIDO]** Referência principal: **Ilha da Maré**, Ato 1 do PoE 1. Cenário de praiazinha no estilo do PoE 1.
- **[DECIDIDO]** É a **primeira fase do sonho**. Clima: praia toda **neblinada, de tempo ruim**, como a do PoE 1. **[TESTE]** Céu cinza, areia molhada, mar escuro e agitado, neblina passando e chuvisco; cor quase apagada, e o sangue e os avisos do chefe são o que mais chama atenção.
- **[DECIDIDO]** Caminho bem linear, com pequenas diferenças a cada vez. Pode seguir o mapa Praia do PoE 1: corredor largo, às vezes com água rasa de um lado, e a arena do chefe no fim.
- **[DECIDIDO]** Mapa procedural **horizontal**: nada de quatro direções nem labirinto. Vai para a frente até achar o chefe. A faixa de areia sobe e desce, mas a **água fica sempre embaixo e a areia sempre em cima**. **[PENDENTE]** O que fecha o lado de cima (sugestão do Claude: barranco de pedra e mato).
- **[DECIDIDO]** Monstros: **só canibais** (o Andarilho da Maré saiu desta fase; fica guardado para outra).
  - Dois tipos de combate: **Canibal armado** (clava; ataque, corpo a corpo, físico) e **Canibal com pedra** (**[TESTE]** arremessa: ataque, projétil, físico).
  - Uns **3 visuais diferentes**, só para não ficar tudo igual. **[TESTE]** O visual não muda os números.
- **[DECIDIDO]** No fim, uma área destruída como a do PoE 2 antes da primeira vila (Margem do Rio). O chefe fica **sempre** ali.
- **[DECIDIDO]** Chefe: referência ao que vem antes da primeira vila no PoE 2 (The Bloated Miller): grandalhão lento, golpe pesado, onda em linha reta no chão, investida e grito que invoca bichos.
- **[DECIDIDO]** Sem portal nem tela de transição: o mapa vai direto até o chefe. Ao encontrar, valem os 3 segundos de invencibilidade (a barra se formando) e a luta começa.
- **[DECIDIDO]** O mapa é **longo**. Matando pelo menos **metade** dos bandos, o personagem ganha pelo menos 1 nível (1 para 2). Matando todos, talvez chegue ao 3.
  - Conta com o XP atual: 1 para 2 pede 100 e 2 para 3 pede 200. Comum de nível 1 dá 1, mágico 2, raro 4, único 10. No nível 1 só vêm comuns (`decisoes/04-monstros.md`, decidido antes), então o mapa de 300 XP são uns 290 comuns e o chefe, em cerca de 36 bandos de 8.
  - **[DECIDIDO]** XP como está e muito monstro (o Carlos aprovou com uns 250 em 30 bandos; a conta só com comuns dá uns 290 em 36).
- **[DECIDIDO]** **Frenético desde o início**: mapa longo e amplo, com bicho em todo lugar e porrada até o chefe.
  - **[DECIDIDO]** O começo é mais calmo e vai crescendo. O jogo sorteia os bandos com um limite de bandos **juntos no mesmo lugar**, pelo nível: no máximo 2 no nível 1, até 5 ou 6 mais para a frente. **[TESTE]** Níveis 1, 20, 40, 60 e 80: 2, 3, 4, 5 e 6.
  - **[DECIDIDO]** A ideia principal é **agrar**: o jogador pode puxar vários bandos e lutar com todos. Mas eles não acompanham para sempre: têm o limite da tela e desistem. **[TESTE]** Quem desiste volta para o lugar dele.
- **[DECIDIDO]** Por enquanto só matar monstros. Depois entram baús e coisas para interagir (exemplos do Carlos, tipo as ligas do PoE), então o mapa precisa ter espaço para isso. **[TESTE]** O sorteio já separa clareiras, que por enquanto levam bandos.
- **[PENDENTE]** Nomes; números; visual de cada um.

## Como o mapa é sorteado

- **[DECIDIDO]** Segue a lógica do PoE, para nunca sair igual: o sorteio do terreno e a divisão dos bandos.
- Referência: a GGG explica que, ao ar livre, o mapa nasce da entrada e da saída, com pedaços feitos à mão sorteados e o terreno preenchido entre eles (fórum 1998012 e palestra da ExileCon 2019). Bando do PoE: comum, mágico, ou raro (1 raro com comuns em volta).
- **[TESTE]** O nosso, em ordem:
  1. Entrada na esquerda e chefe na direita.
  2. Sorteia pedaços prontos entre os dois, sem repetir o mesmo em seguida: praia aberta, passagem apertada, água rasa, pedras, barco quebrado, clareira e acampamento de canibais. O tamanho de cada um também varia.
  3. Liga tudo com uma linha de água que sobe e desce. Água embaixo, areia em cima.
  4. Divide os bandos pelo espaço onde dá para pisar: pedaço maior leva mais. Respeita o limite de bandos juntos do nível e deixa um respiro entre um grupo e outro.
  5. Sorteia o tipo e a raridade de cada bando. A soma fecha a conta do XP.
- Cada mapa tem um número (semente). Com ele dá para repetir o mesmo mapa e achar um erro.
- O limite de perseguição já existe: o monstro comum vai até 1,5 tela e volta (`src/config/vision.js`).

## Base de dados dos monstros

- **[DECIDIDO]** Todo monstro tem uma ficha básica, igual em qualquer lugar. Quem melhora ele é a **fase**, que soma os adicionais por cima. Assim um monstro criado para uma fase pode aparecer em outras, e o elenco vai crescendo.
- Conferido: o PoE 1 é assim. Há uma tabela única de vida e dano por nível, a área dá o nível, e cada monstro só tem multiplicadores (Andarilho da Maré: vida 1,08 e dano 1,13).
- No código já existe a base por nível (`src/config/enemies.js`) e a porcentagem por tipo (`traits`). Falta cada fase dizer quais monstros usa.
- **[DECIDIDO]** Segunda parte da ficha: o **ataque**. Não é criar uma habilidade: o Carlos descreve como o bicho ataca, e disso saem as **tags**. Quanto mais complexo o ataque, mais tags. Exemplo dele: canibal com **clava** = ataque, corpo a corpo, dano físico.
- **[TESTE]** Uma ficha pode ter mais de um ataque, cada um com suas tags. Andarilho: golpe (ataque, corpo a corpo, gelo) e bola de água (projétil, área, gelo). As tags decidem quais modificadores servem no bicho.

### Status da base, um por um (nível 1, comum)

- Sem FOR, INT, DES nem mana. O que não for preciso, o Carlos avisa.
- **[DECIDIDO]** Esta base é a do **comum**. Mágico tem **50% a mais** e raro **100% a mais** (antes: mágico 2,5x de vida e 1,2x de dano; raro 6x e 1,5x). Vale para vida, dano e velocidade de ataque. O crítico por raridade continua o de antes.
- **[DECIDIDO]** Crítico: 0,5% (de antes).
- **[DECIDIDO]** Vida: **20** (era 4, teste do Claude). **[PENDENTE]** Quanto cresce por nível: hoje chega a 300 no nível 100.
- **[DECIDIDO]** Dano: **3 a 5**, sorteado a cada golpe como nas armas (era 6 fixo, teste do Claude). **[PENDENTE]** Quanto cresce por nível.
- **[DECIDIDO]** Velocidade de ataque: **0,8** por segundo (era 1, teste do Claude).
- **[DECIDIDO]** Velocidade de andar: **100**. O canibal **corre a 162** quando vem para cima de você. **[TESTE]** Anda a 100 antes de ver o jogador e ao voltar para o lugar dele.
- **[DECIDIDO]** A nossa velocidade base passa de 220 para **200**. Aplicar junto com a fase.
- **[DECIDIDO]** Todo atributo defensivo da base é **0**: defesa, evasão, resistências (físico, fogo, gelo, raio e caos), bloqueio e Escudo.
- **[PENDENTE]** Blindado e Evasivo dão +100% sobre a base. Com base 0 não fazem nada: dar valor fixo, ou só sair em quem tem defesa ou evasão na ficha.
- Para comparar, DPS no nível 1 com Ataque Duplo: espada do começo 7,5, mágica boa 13,6, rara perfeita 18,4.

### Crescimento por nível

- **[DECIDIDO]** A cada nível o monstro precisa ganhar atributos, com o PoE 1 de referência.
- Conferido no PoE 1: uma tabela por nível faz crescer **vida, dano, armadura, evasão e precisão**. Resistência **não** está na tabela: vem do tipo do monstro. Do nível 1 ao 100, a vida vai de 22 a 41.817 e o dano de 5 a 1.758. Mágico tem +50% de vida no nível 1 (+75% no 68) e raro +33% (+100% no 69), fora bônus escondidos.
- **[DECIDIDO]** Números do Carlos, por nível, sobre a base do nível 1:
  - Vida **+30%** e dano **+15%**. Lido como soma sobre a base (+6 de vida por nível), e não um em cima do outro, que daria bilhões no nível 100. Comum no 100: 614 de vida e 48 a 79 de dano.
  - Velocidade de ataque: fixa pelo monstro, não cresce com o nível. Ganha os **50% do mágico e 100% do raro** (0,8 / 1,2 / 1,6).
  - Defesa: **+1** por nível. Evasão: **não ganha**. Nenhuma evasão secundária.
  - Resistência física: **+1 a cada 5 níveis** (20 no 100). Elementais (fogo, gelo, raio): **+1 a cada 10 níveis** (10 no 100). **[TESTE]** Caos fica em 0.
- **[TESTE]** Evasivo só sai em monstro que tenha evasão na própria ficha, porque dobrar 0 não faz nada. Blindado funciona do nível 2 em diante.
- **[DECIDIDO]** Teto de vida: **100.000**, de um chefe no fim do jogo. **[PENDENTE]** Com 15x o comum, o chefe de nível 100 teria 9.210: o chefe precisa de conta própria.

### Fichas

**Canibal armado** **[DECIDIDO]**: a base do comum sem mudar nada, só corre a 162. Ataque: paulada com a clava (ataque, corpo a corpo, físico). Sem habilidade, bem básico. Crítico pela lista universal por raridade. O jogo se move muito pela animação, então é ela que dá vida ao golpe.

**Canibal com pedra** **[DECIDIDO]**:

| | Nível 1 | Por nível |
|---|---|---|
| Vida | 15 | +30% |
| Dano | 2 a 3 | +15% |
| Ataques por segundo | 1,2 | fixo (mágico e raro ganham 50% e 100%) |
| Andar / correr | 100 / 147 | |
| Defesa | 0 | +0,2 |
| Evasão | 0 | +0,5 |
| Resistências | 0 | igual à base |

- **[DECIDIDO]** De longe: joga uma pedra num alvo só, **sem área**. Os **4 m** são o raio em que ele começa a atirar. **20% less** de velocidade de projétil. Tags: ataque, projétil, físico.
- **[DECIDIDO]** De perto: se o alvo encosta, ele **bate com a mão**. Tags: ataque, corpo a corpo, físico.
- **[TESTE]** A mão bate o mesmo dano da pedra, a até 1 m. Ele não foge.
- Servem nele: Evasivo, Projéteis, Ricochete e Tiro longo. Gigante não.

## Velocidade de projétil

- **[DECIDIDO]** Todo projétil do jogo parte da **mesma velocidade**, nosso ou de monstro. O que muda é só a porcentagem (increased, less) de cada ataque.
- **[DECIDIDO]** Se a habilidade ou o ataque muda essa velocidade, a mudança aparece na **descrição** dele (ex.: "20% less velocidade de projétil"). Sem nada escrito, é a base.
- **[TESTE]** O número é 620 px/s (15,5 m por segundo), o do nosso tiro hoje. A pedra do canibal, com 20% less, fica em 496. A nossa magia hoje usa 460 e passa para a mesma base. Aplicar junto com a fase.

### Chefe da praia

- **[DECIDIDO]** É o chefe do começo do **PoE 2** (The Bloated Miller), com a ficha de lá transposta para a nossa base.
- Conferido no PoE 2: 457 de vida no nível 1, cerca de 30x um monstro comum de lá (uns 15); dano 1,9x; um ataque a cada 1,995 s; 0% em todas as resistências; só dano físico; não faz crítico na ficha.
- **[DECIDIDO]** Vida: **metade do PoE**, porque na fase não dá para equipar nada e o jogador chega com a arma básica. São os 457 de lá divididos por dois: **228** (11,4x o nosso comum). Uns 30 s de luta com a espada do começo.
- **[DECIDIDO]** O resto como lá: dano **6 a 10** (1,9x), **0,5** ataque por segundo, resistências 0. Crítico 3%, o nosso de único.
- Ataques, todos físicos:
  1. Tapa com a mão esquerda: ataque, corpo a corpo.
  2. Golpe de tora: ataque, corpo a corpo, empurra.
  3. Onda no chão: avisa em vermelho, bate a tora e a onda sai em linha reta. Ataque, área. Não dá para bloquear, só sair.
  4. (trocada na 0.79, ver no fim) Investida: corre 69% mais rápido e bate até 50% more conforme a distância. Ataque, corpo a corpo, movimento. Não dá para bloquear.
  5. Grito: chama **canibais mortos-vivos**.
- **[DECIDIDO]** **Canibal morto-vivo**: a fase só tem canibais, então quem vem é a versão morta deles (nada de afogado). Tem a **metade de tudo** do canibal comum: vida 10, dano 1,5 a 2,5, 0,4 ataque por segundo, anda a 50 e corre a 81.
- **[TESTE]** Sai da areia, 4 por grito, com o chefe em 2/3 e em 1/3 da vida. Não dá XP nem item, como todo revivido.

## No jogo (0.67)

- Mapa: `src/config/beach.js` (números), `src/systems/beachMap.js` (sorteio, sem desenho), `src/ui/BeachArt.js` (chão, mar, neblina, chuva), `src/systems/BeachStage.js` (portão e saída), `src/systems/walls.js` (o que é sólido).
- Monstros: `src/config/enemies.js` (base, crescimento e fichas), `src/systems/MonsterShots.js` (pedra), `src/systems/BloatedBrain.js` e `GroundWaves.js` (chefe), números do chefe em `src/config/bosses.js`.
- Folhas de animação: `src/config/monsterSkins.js` e `tools/monstros/` (modelos em 3D que viram imagem).
- Os bandos nascem quando o personagem chega perto, e quem fica para trás dorme. Conferido com 109 no mapa e 6 bandos juntos.
- Tudo **[TESTE]**, do Claude: nomes (Praia dos Náufragos, O Inchado) e textos da fase; visual dos três canibais, do morto-vivo e do chefe; dois armados para cada um de pedra; chefe anda a 100, onda a cada 7 s (1,5x o dano, aviso de 0,9 s), investida a cada 9 s; a tora empurra; primeiros três lugares com um bando só de 5 ou 6; multiplicador de drop 10 na fase; quantos mágicos e raros acima do nível 6.
- As outras fases ainda não existem. Pelo botão TESTE, todas abrem a praia no nível delas.
- Medido com um robô parado trocando golpe no nível 1, sem poção: uns 20 canibais por minuto com a espada do começo (o mapa inteiro levaria uns 15 minutos) e morte a cada 8 s mais ou menos. **[PENDENTE]** O Carlos sente e ajusta.

## Combatente e minimapa (0.68)

- **[DECIDIDO]** O personagem de verdade aparece na luta, no lugar do círculo. É o mesmo corpo do menu, com a arma que ele tem na mão (`src/systems/HeroBody.js`, `PlaneRenderer.battleSheet`, poses `fight-*` em `planes.js`). O irmão também, na cor dele. **[TESTE]** Anel dourado no chão, para não se perder no meio do bando.
- **[DECIDIDO]** Minimapa no canto direito. Abre o grande encostando o dedo nele, ou com **R2** (dá para trocar em Opções, CONTROLE). `src/ui/MiniMap.js`.
- **[TESTE]** Com o mapa aberto a luta não para. Ele só mostra por onde o personagem já passou, com fogueiras, portão e o chefe quando descoberto. Canibais não aparecem, como no PoE.

## Vida pela metade (0.70)

- **[DECIDIDO]** Depois de jogar, o Carlos baixou a **vida inicial de todos os monstros pela metade**, arredondando para cima. Só isso; dano, velocidade e o resto ficam. Vale por cima dos números de antes neste arquivo:
  - Canibal armado **10** (era 20), com pedra **8** (era 15), morto-vivo **5** (era 10), O Inchado **114** (era 228).
  - O crescimento continua +30% da vida inicial por nível, então a vida em todo nível também cai pela metade (armado no 100: 307).

## O Inchado mais esperto e a praia viva (0.79)

- **[DECIDIDO]** O Carlos achou o chefe a parte mais fácil da fase. Duas mudanças dele:
  - As pancadas **demoram menos**: é preciso ficar ligado no vermelho. **[TESTE]** os números: a onda avisa 0,5 s (era 0,9) e corre mais rápido; tapa e tora a 0,8 ataque por segundo (era 0,5).
  - A investida correndo virou **avanço**: um círculo vermelho de **2 m de raio** avisa por **0,8 s**, ele salta e **bate no chão** ali. Quem saiu do círculo não leva. **[TESTE]** 1,5x o dano, a cada 9 s, alcança até 11,5 m, e a parede segura o salto.
- **[DECIDIDO]** Habilidades intensas, no espírito do **Vampire Survivors**: **cada golpe que acerta mostra alguma coisa**. No Ataque Elemental: **fogo** explode, **raio** cai do céu, **gelo** rasga de dentro do corpo e vira fragmentos. Sem tremer nem piscar a tela (ele já recusou).
- **[TESTE]** Tiros Múltiplos: cada tiro de uma cor (ouro, ciano, violeta e verde), com rabo de luz e clarão no cano. O vermelho continua só do perigo.
- Onde está: `src/ui/fxSheets.js` (os desenhos, pintados uma vez), `src/ui/SkillFx.js` (quem toca), `src/ui/BeachLife.js` (capim, caranguejo, gaivota, respingo, pegada, areia no vento, fagulha e o que boia no mar).
