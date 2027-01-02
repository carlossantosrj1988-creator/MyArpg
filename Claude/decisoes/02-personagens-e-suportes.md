# 2. Personagens, habilidades, suportes e árvore

## Personagens

- **[DECIDIDO]** Cada personagem é como uma ascendência do PoE 1 e já vem com características próprias.
- **[PENDENTE]** Como ele adquire essas características.
- **[DECIDIDO]** Diferente dos PoEs, as habilidades vêm do personagem: uma arvorezinha própria com **4 habilidades** (eram 5; o Carlos mudou em 01/01/2027).
- **[PENDENTE]** Se usa as 4 ao mesmo tempo ou escolhe algumas.
- **[DECIDIDO]** Os personagens quem cria é o **Carlos**: nome, jeito, arma e as 4 habilidades. O Claude só pergunta, organiza e monta.
- **[DECIDIDO]** Ao escolher o personagem, o **jogador dá um nome** a ele. **Não fazer ainda:** o Carlos avisa quando.
- **[DECIDIDO]** O primeiro personagem é o **Errante** (visual e pintura continuam), mas a classe dele passa a ser **Combatente**. As habilidades serão refeitas pelo Carlos; as de baixo eram só para preencher.
- **[DECIDIDO]** O **limitador principal da build são as habilidades** do personagem. A árvore é livre, mas as habilidades puxam para um trajeto de gameplay. O jogo não deve ser 100% livre como o PoE 1. Fugir do trajeto só com uma loucura, usando coisas que o Carlos pode dar no futuro (item, Keystone, suporte).
- **[DECIDIDO]** As habilidades do Combatente são de **alvo único**, tanto **corpo a corpo** quanto **projétil**. O que junta as 4 é o alvo único, e não a arma. **Todas** começam com alvo único; acertar mais gente vem depois, com suporte, árvore ou item. A Heavy Strike do PoE foi só exemplo de alvo único: o Combatente não terá.
- **[DECIDIDO]** O Combatente é o personagem da **quantidade de ataques**: rápido nos dois lados. No **Strike** ele bate **um pouco mais forte**; na **arma de fogo** ele bate **mais rápido**.
- **[DECIDIDO]** As habilidades de **projétil** do Combatente são tiros **retos**, como o tiro básico que já está no jogo: **pouco dano por tiro, mas muito rápidos**. O jeito Strike fica para as de corpo a corpo.
- **[PENDENTE]** Arma, habilidades e ascendência do Combatente.

### Habilidades do Combatente (na luta desde a 0.31)

Nomes **[DECIDIDO]** pelo Carlos: **Ataque Duplo**, **Ataque Elemental** e **Tiros Múltiplos**.

1. **Ataque Duplo** (ataque, corpo a corpo, Strike): **[DECIDIDO]** dois golpes rápidos no mesmo alvo, a cada uso. É a Double Strike do PoE. **Fechada.** **[DECIDIDO]** no nível 1, cada golpe dá **100%** do dano da arma (nerf do Carlos; era 144%). **[DECIDIDO]** cada nível soma **9,3** ao dano: 100% no 1, 183,7% no 10, e segue somando acima do 10. Soma pontos, não multiplica (confirmado). **[DECIDIDO]** custo de Mana de **1** no nível 1 a **6** no 10 (1, 1, 2, 2, 2, 4, 4, 4, 6, 6; baixado pelo Carlos na 0.69, era 4 a 7). Velocidade: 80% da arma, sem mudança do Carlos. **[DECIDIDO]** tem **25% de chance de sangrar**, mas a linha aparece **apagada** (cinza, como nas passivas) até o sangramento existir no jogo. No PoE, do 1 ao 20, o dano multiplica por 2,85. Original no nível 1: cada golpe dá 144% do dano da arma, com 80% da velocidade de ataque dela, 25% de chance de sangrar, e custa 7 de Mana.
2. **Ataque Elemental** (ataque, corpo a corpo, Strike, **projétil**, área, fogo, gelo, raio): **[DECIDIDO]** serve para os **dois lados**, como a Elemental Hit original: com espada ou faca é Strike; com pistola ou rifle é um **tiro reto** que, ao acertar, abre o mesmo círculo. **[DECIDIDO]** pedida pelo Carlos, é a Elemental Hit do PoE. **Fechada.** **[DECIDIDO]** ordem: **escolhe o elemento → converte o dano físico nele → bate**. O dano de **caos é anulado**. **[DECIDIDO]** o dano dos **outros elementos bate normalmente**, por fora: só físico (convertido) e caos (anulado) não batem. Ex.: 50 de físico e +10 de gelo, saiu fogo = 50 de fogo + 10 de gelo. **[DECIDIDO]** números do Carlos: **92%** do dano da arma no nível 1, **+8,6** por nível (169,4% no 10, somando), **120%** da velocidade da arma, Mana de **1,3 a 7,4** (1,3 / 2,6 / 5,2 / 7,4; 0.69). Motivo do dano menor: bate rápido e escala com os três elementos, o que é muito forte. Sem o dano fixo do PoE. **[DECIDIDO]** a área é um **círculo (360°) em volta do alvo**. Com mais de um alvo (Chamado dos Ancestrais), cada golpe abre o **seu** círculo e eles **se sobrepõem (overlap)**: quem está dentro de vários leva de todos. **[TESTE]** mesmo dano do golpe, 1,4 metro de raio; o círculo não bate no alvo que o abriu. Linhas **apagadas** até os efeitos existirem: 30% de chance de queimar, congelar e eletrificar; área 80% maior e 10% mais dano em alvo com efeito. **Raciocínio do Carlos sobre a escala:** na árvore, o % mais elemental, o aumento das pequenas, os 15% de dano extra e o dano de ataque valem para as três partes ao mesmo tempo, e o físico convertido leva os bônus por inteiro. **[TESTE]** leitura do Claude: o físico convertido recebe os bônus de físico **e** os do elemento sorteado, como no PoE. **[DECIDIDO]** os três 15% de dano extra (fogo, gelo e raio) são **globais**: valem para qualquer golpe. O Carlos lembrou que no PoE **todo mundo joga com ela e a Trinity**: pensar nas duas juntas ao criar essa Keystone. Original no nível 1: sorteia fogo, gelo ou raio a cada golpe, sem repetir o anterior; só causa dano do elemento sorteado (o físico da arma não conta); soma dano fixo (fogo 22 a 41, gelo 18 a 33, raio 3 a 67, para personagem de nível 12); ao acertar, dá dano em área de 1,4 metro em volta, 80% maior se o alvo já sofre daquele elemento; 10% mais dano por efeito elemental no alvo; 30% de chance de queimar, congelar ou eletrificar; 120% da velocidade da arma; 5 a 8 de Mana.
3. **Tiros Múltiplos** (ataque, projétil; pistola e rifle): **[DECIDIDO]** escolhida pelo Carlos, é a Split Arrow do PoE. **Fechada** (tiros e Mana confirmados). **[DECIDIDO]** cada tiro vai num **alvo diferente**; **5** tiros, +1 nos níveis 4, 7 e 10 (8 no 10); **117%** do dano da arma por tiro, **+8,1** por nível (189,9% no 10, somando); **110%** da velocidade da arma, a original (o Claude tinha sugerido 140%, e o Carlos estranhou); tiros voam 50% mais rápido; Mana de **1,5 a 8** (1,5 / 3 / 6 / 8 nos níveis 1-2, 3-5, 6-8 e 9-10; 0.69). Original: dispara vários tiros em **alvos diferentes**, 5 no nível 1 e 9 no 20; 120% do dano da arma por tiro no nível 1 e 142,8% no 20; 110% da velocidade da arma; tiros voam 50% mais rápido; Mana de 5 a 9.

**[DECIDIDO]** O Combatente tem só **3 habilidades**, e não 4, porque o Ataque Elemental vale para os dois lados: Ataque Duplo (corpo a corpo), Ataque Elemental (os dois) e a de tiro.

- **[DECIDIDO]** Haverá no futuro um personagem **mais brutal**. Fica guardada para ele uma habilidade no estilo da **Heavy Strike** do PoE. Em criação com o Carlos desde 01/01/2027: nada vai para o jogo até ele dizer que terminou.
- **[TESTE]** Só para preencher a tela até lá, o **Errante**, o encapuzado da tela inicial: espada e pistola de laser, perto e longe. O Carlos pediu para ver na tela antes de decidir; nomes e habilidades são sugestão do Claude:
  1. **Corte Largo** (ataque, corpo a corpo, área): um arco que pega todo mundo em volta.
  2. **Tiro Perdido** (ataque, projétil): quica de um monstro para o outro.
  3. **Espada Bumerangue** (ataque, projétil): atravessa todo mundo e volta.
  4. **Meteoro de Bolso** (magia, projétil, área): cai do céu e explode.
  5. **Rasgo** (magia, área): um buraco suga os monstros e estoura.
- **[TESTE]** Começar com uma arma simples, porque o começo do jogo quase não dropa.

### Piromante, o segundo personagem (na luta desde a 0.87)

- **[DECIDIDO]** (02/01/2027) É **uma piromante**, mulher, e com ela entram coisas que estavam esperando. O Carlos cria; ele liberou a montagem em 02/01/2027.
- **O que já existe e serve para ela:** varinha e cajado (com nível de magias de fogo), velocidade de conjuração, dano de fogo nos afixos, VULCÃO na árvore e o ramo FOGO do Titã, a suporte Eco.
- **O que pode ligar junto (estava esperando):** a magia de verdade (hoje varinha e cajado soltam uma magia de teste); **queimar**; as passivas futuras Combustion, Burning Damage, Immolate, Ignite Proliferation, Elemental Proliferation e Deadly Ailments (`suportes-poe1.md`); as suportes que pedem **magia em área**; o chão em chamas e os mods 22 e 23 das pedras.
- **[DECIDIDO]** O jeito dela (Carlos): **não é Strike de fogo nem explosão de fogo**. Piromante não é quem explode, é quem **taca fogo**. O dano dela é chama e queimadura.
- **Nomes [TESTE]**, criados pelo Claude a pedido do Carlos: **PIRA** (a habilidade criada por ele), **FEIXE SOLAR** (a Scorching Ray; nome do Carlos, antes LÍNGUA DE FOGO) e **MANTO ARDENTE** (a Righteous Fire). São as 3 habilidades dela.
- **[DECIDIDO]** Habilidades até agora: **Scorching Ray** (raio que queima mais quanto mais tempo fica em cima; canalizada) e **Righteous Fire** (ela pega fogo, queima quem está perto e se queima também), do PoE, e **uma criação do Carlos** (ele ainda vai contar). Ficaram **fora**: Flame Wall (parede de fogo) e Incinerate (praticamente a mesma coisa que a Scorching Ray).
- **Habilidade criada pelo Carlos** (sem nome ainda): **[DECIDIDO]** de longe, **alvo único**, **ataque de varinha** (usa o dano da varinha). Faz aparecer **chamas embaixo do alvo**. **Não causa dano de golpe**: 100% do que seria o golpe vira **queimadura (ignite)**. Precisa acertar e **causar a queimadura**; sem queimadura, não há dano. Poucas tags, mas bem específica.
  - **[DECIDIDO]** A queimadura (ignite) usa a **base do PoE 2**, e não a do 1 (o Carlos comparou os dois e trocou): por segundo, **20% do dano final do golpe**. Os bônus de dano já estão dentro do golpe e não contam de novo na queimadura.
  - **[TESTE]** Dura **5 segundos** (poe2db; a wiki ainda diz 4), o que dá 100% do golpe no total.
  - **[DECIDIDO]** O dano do golpe **entra junto na queimadura**, e não no fim. Exemplo do Carlos: golpe de 100 + 20% do ignite = **120 por segundo**, por 5 segundos (600 no total).
  - **[DECIDIDO]** Golpe usa a lógica de golpe, queimadura usa a lógica de DoT, **como no PoE 2** (o Carlos mandou conferir lá). São duas contas **separadas**, que saem do mesmo número: o **dano final do golpe antes de o alvo reduzir** (já com crítico e bônus do personagem). O golpe desconta defesa e resistência; a queimadura desconta **só a resistência a fogo, uma vez**. A resistência nunca pesa duas vezes, e a **defesa não reduz DoT**.
  - Na habilidade do Carlos: golpe de 100 (com crítico e bônus) → não bate → 120 de queimadura por segundo → resistência a fogo do alvo. Com 50% = **60 por segundo**. Muita defesa não muda nada.
  - No PoE 2, **penetração não vale para DoT** (é só de golpe); baixar a resistência do alvo, como a Scorching Ray faz, vale. **[TESTE]** seguir igual. Vale para toda queimadura do jogo.
  - **[DECIDIDO]** **50% de chance de queimar**, igual em todos os níveis da habilidade. **[TESTE]** crítico não garante a queimadura, só a deixa mais forte (como no PoE 2).
  - **[TESTE]** Duas queimaduras no mesmo alvo não somam: só a mais forte causa dano (como no PoE).
  - **[DECIDIDO]** Números do Carlos: **90%** do dano da varinha no nível 1, **+7,6** por nível (158,4% no 10, somando); **90%** da velocidade de ataque da varinha.
  - **[DECIDIDO]** **100% dos modificadores de dano de magia também valem para os ataques** dela, **+5,6** por nível (150,4% no 10, somando). Assim a varinha de magia serve para ela. **[DECIDIDO]** **Só os de dano.** Crítico de magia e velocidade de conjuração não entram: o crítico vem da base da varinha, da árvore e dos outros itens.
  - **[DECIDIDO]** **Ideia da build** (Carlos): o máximo de **dano de ataque** com **crítico alto**, vindo da base da varinha, para sempre criticar e jogar um número grande na queimadura. Golpe de 1000 = **1200 por segundo** de DoT por 5 segundos, e não 200.
  - **[TESTE]** Mana de 1 / 2 / 4 / 6 nos níveis 1-2, 3-5, 6-8 e 9-10, igual ao Ataque Duplo. A primeira sugestão era 2 / 4 / 6 / 8, e no teste a Mana acabava no meio do primeiro bando.
  - **[TESTE]** Ela mira primeiro em quem **ainda não está queimando**, porque uma ignição não soma com a outra.
- **[DECIDIDO]** Terá **nódulos na parte de cima da árvore** com **chance de ignição**, **magnitude de ignição** e afins. Também precisam ser **ligados** os mods e os suportes que dão **dano com o tempo (degen)**. **[DECIDIDO]** A **magnitude mexe só nos 20%** do ignite: +10% de magnitude = 22%. É um nódulo bom, mas o forte da build é aumentar o **dano do golpe e o crítico**.
- **[DECIDIDO]** **Velocidade do dano com o tempo** (lógica de DoT): mais rápido = o **mesmo total em menos tempo**. O que daria em 5 segundos sai em 4; o dano por segundo sobe e o total não muda. Ex.: golpe de 1000 = 1200 por segundo, 6000 no total; saindo em 4 segundos = 1500 por segundo. É outra coisa, diferente da velocidade de ataque e da duração.
- **[DECIDIDO]** Nomes: **aflição** é o termo **global** (vale para todas); **ignição, sangramento e veneno** são **específicos**. O atributo acima se chama **velocidade de aflição**. O resto desse assunto fica para depois: primeiro terminar a Piromante.
- **[PENDENTE]** Mods de ataque na varinha: eram sugestão do Claude porque ela só tem mods de magia. Com os modificadores de magia valendo para o ataque, deixam de ser obrigatórios; rever se o Carlos quiser.
- **O que ligar com o dano com o tempo (levantamento do Claude):**
  - Fogo: Combustion, Burning Damage, Immolate, Ignite Proliferation, Elemental Proliferation.
  - Todo dano com o tempo: Swift Affliction, Efficacy, Cruelty, Deadly Ailments, Unbound Ailments.
  - Canalizar (servem para a Scorching Ray): Focused Channelling, Infused Channelling, Cast while Channelling.
  - Já na árvore, apagados: SERPENTE (veneno), TUBARÃO (sangramento), FERRÃO do ESCORPIÃO (os dois), e os 25% de sangrar do Ataque Duplo.
  - Pedras e monstros: veneno (13), sangramento (14), firmeza (22), efeitos elementais (23), chão em chamas (26); nos monstros, 16 e 17.
  - Caos: Chance to Poison, Vile Toxins, Withering Touch, Decay.
  - O jogo **não tem precisão** (descartada antes). Com ataque de varinha existindo, ligam as suportes Bolha Instável e Fogo-fátuo.
- **FEIXE SOLAR, refeito pelo Carlos depois de jogar (0.88). Vale isto; a ficha da Scorching Ray logo abaixo é a antiga (dela ficaram o dano por nível, a Mana, os 1,5 s e os 25% de resistência):**
  - **[DECIDIDO]** Começa pegando **1 inimigo**, sem atravessar. Ganha **1 carga a cada 3 segundos**. **A cada 2 cargas pega mais 1**: fica mais comprido e atravessa para pegar quem está atrás, até o novo limite. Motivo: pegando todos ficava muito forte.
  - **[DECIDIDO]** O dano é **degen, igual à regeneração ao contrário**: o dano daquele segundo escorre fracionado dentro dele, sem bater de uma vez. Vale para todo dano com o tempo.
  - **[DECIDIDO]** Visual: raio sempre em **cores de fogo**, com foguinho correndo pela borda. Quanto mais carga, **maior e mais largo**, a borda ondula e a animação fica mais maluca.
  - **[DECIDIDO]** (0.89) **Runas dentro do feixe:** conforme ele cresce, o meio vira brasa escura e faíscas escrevem runas de luz, que acendem e se desfazem. Mais carga, mais runas e maiores. **[TESTE]** aparecem a partir de 4 cargas; são 9 desenhos inventados para o jogo (`src/ui/fireRunes.js`), de nenhum alfabeto real.
  - **[DECIDIDO]** (0.90) **Mais limpo e mais estreito:** largo demais poluía a tela. Cresce bem menos na largura (de 6 a 20 px), brasa de uma cor só, poucas runas com espaço entre elas, chamas menores, sem labaredas soltas.
  - **[DECIDIDO]** (0.92) **Habilidades de movimento cortam o feixe:**
    - **Rolamento e teletransporte:** o feixe para, e volta sozinho quando a ação termina, **sem carga** (do começo). **[TESTE]** o teletransporte é instantâneo, então a pausa é de 0,25 s.
    - **Corrida:** desativa o feixe enquanto ela corre. Ele só volta quando a corrida é desligada, também sem carga. Se ela apanhar correndo e cair, volta depois de levantar.
    - **[TESTE]** O botão mostra PAUSA. Vale só para o feixe: Manto Ardente e Pira continuam.
  - **[DECIDIDO]** Ela **anda devagar** enquanto solta o feixe (antes era 100%). **[TESTE]** 50% da velocidade, só enquanto sai fogo.
  - **[TESTE]** Vai até 8 cargas (24 s): 5 alvos. **[DECIDIDO]** (0.91) cada carga soma **50%** do dano base (era 80%): com 8, 5 vezes; 5 por segundo no nível 1 e 75 no 10. **[DECIDIDO]** O dano base fica em 1 no nível 1: o Carlos jogou e achou que ela já estava muito forte no começo. Alcance de 200 px com 1 alvo, mais 35 px por alvo, até 340. A carga é do feixe e continua quando o alvo morre. Sem ninguém para queimar, cai 1 a cada 3 s; apagou, zera. Velocidade de conjuração faz ganhar mais rápido. Com 8 cargas, tira os 25% de resistência a fogo.
  - **Medido no nível 1** (parada, 3 bandos de 6 a 10): o primeiro morre em 3 a 7 s, o bando em 15 a 21 s, e ela toma de 150 a 200 de dano com 50 de Vida. (Medida com 80% por carga e ela parada. Jogando, o Carlos achou forte.)
- **Scorching Ray, ficha montada pelo Claude e vista pelo Carlos, que só mudou a Mana (o resto é [TESTE]):**
  - Magia, fogo, canalizada, dano com o tempo. Liga e sai um raio reto de 340 px (o alcance dos tiros). Pega **todo mundo na linha**, como no PoE. Não é golpe: sem crítico, e a defesa não conta.
  - Não usa o dano da arma. Dano de fogo por segundo no 1º estágio, do nível 1 ao 10: 1 / 1,4 / 1,9 / 2,6 / 3,5 / 4,7 / 6,3 / 8,5 / 11,5 / 15.
  - A cada 0,22 s no raio, mais um estágio, até 8; cada um soma 80% (no 8º, 6,6 vezes): 6,6 / 9,2 / 12,5 / 17,2 / 23,1 / 31,0 / 41,6 / 56,1 / 75,9 / 99,0. Velocidade de conjuração faz os estágios subirem mais rápido.
  - Saiu do raio, continua queimando por 1,5 s. No 8º estágio, o alvo fica com 25% a menos de resistência a fogo por 4 s.
  - **[DECIDIDO]** Mana: **0,8 por segundo** no nível 1 (Carlos), subindo até o 10. **[TESTE]** 0,8 / 1,6 / 3,2 / 4,5 nos níveis 1-2, 3-5, 6-8 e 9-10, na mesma proporção das do Combatente.
  - **[DECIDIDO]** **Não precisa ficar apertando:** um toque liga, outro desliga. Ligado, ela **anda com 100% da velocidade**. **[TESTE]** o raio mira sozinho no alvo, como as outras, e apaga se a Mana acabar.
- **Righteous Fire, ficha montada pelo Claude a pedido do Carlos (tudo [TESTE], esperando ele ver):**
  - Fogo, área, anel, dano com o tempo (sem o tipo Magia desde a 0.100). **Liga e desliga** com um toque; ligada, ela anda e usa as outras normalmente. Não gasta Mana: o preço é a Vida.
  - **Ela se queima:** 10% da Vida máxima (e do Escudo) por segundo, em todos os níveis; a resistência a fogo dela desconta (30% = 7; 60%, o teto, = 4). Uma poção (10% por segundo) paga a queima inteira. No PoE são 90% da Vida e 70% do Escudo; aqui a Vida base é 50, o teto de resistência é 60 e não há regeneração de Vida de base.
  - **Queima em volta:** % da Vida máxima (+ Escudo) por segundo, como fogo: **[DECIDIDO]** (0.99) **7% no nível 1**, para dar **3,5 por segundo** com 50 de Vida (era 8%, 4 por segundo). **[TESTE]** +1,3 por nível, a mesma progressão diminuída junto: 18,7% no 10 (era 21,5%).
  - Raio de 1,8 m no nível 1 a 2,3 m no 10 (igual ao PoE).
  - **[DECIDIDO]** **Não dá dano de magia nem nenhum buff** (Carlos): no PoE muita gente ligava a Righteous Fire só pelo buff. Aqui ela serve para queimar quem está em volta.
  - **[TESTE]** Apaga sozinha com 20% da Vida, por causa da morte permanente (no PoE é com 1 de Vida). Sugestão do Claude, sem objeção.
- **Números do PoE 1 (referência, nada decidido):** Scorching Ray: 13,7 de fogo por segundo no nível 1, até 8 estágios, cada um a mais soma 80%, no máximo tira 25% da resistência a fogo, Mana 2 a 5, queima por 1,5 s depois de sair. Righteous Fire: por segundo ela perde 90% da Vida máxima e 70% do Escudo, e causa 70% da Vida e 70% do Escudo em volta; raio de 1,8 a 2,3 m; 20% a 39% mais dano de magia; acaba quando ela chega a 1 de Vida.
- **Visual:** o Carlos citou a Chandra, de Magic, pelo **espírito** (piromante esquentada, cheia de atitude). Ela é personagem de outra empresa, então a nossa é **original**, sem copiar o desenho. **[DECIDIDO]** aprovado pelo Carlos (proposta do Claude): trança preta comprida; casaco de carvão rachado, com brasa acesa nas rachaduras, que acendem mais quando ela ataca; fios de neon na barra do casaco; varinha que parece um fósforo gigante aceso; um lampião na cintura; pegadas de brasa que apagam no chão.
- **Feito (0.87):**
  - PIRA no botão grande. FEIXE SOLAR e MANTO ARDENTE têm botão próprio, em cima das seringas, que aparece quando a habilidade é liberada; quem só tem uma de ligar usa o botão grande nela. No controle: setinha para cima e para a direita (dá para trocar).
  - **[TESTE]** O Feixe só sai, e só gasta Mana, com inimigo no alcance. Para na primeira parede.
  - **[TESTE]** Ignição, Feixe e Manto somam entre si no mesmo alvo; ignição com ignição, não. No Status, o dano por segundo soma as três acesas.
  - **[TESTE]** O dano de magia fixo dos itens (+X a Y) também vale para a Pira, junto com o aumentado e o "mais".
  - **[TESTE]** O fogo do Manto come o Escudo antes da Vida, impede a recarga dele e nunca mata.
  - Começa com o **Graveto**. Corpo, rosto, retrato, fogueira, seleção, registros e a cena do CONTINUE são os dela.
  - O motor da ignição é `src/systems/Afflictions.js`, pronto para sangramento e veneno. Os atributos `igniteChance` e `igniteMagnitude` já funcionam: falta pôr na árvore e nos itens.
- **Ascendência, encaixe pronto (0.87):** retrato provisório em pixel (`assets/ascendencia/piromante.png`; o Carlos pode mandar a pintura, como fez com o Combatente) e 4 medalhões, **apagados e sem efeito**. **[PENDENTE]** as 4 passivas são do Carlos. As de agora são só **propostas do Claude**: Fogo Pega (quem morre queimando passa a ignição para os vizinhos), Das Cinzas (volta da morte com 50% da Vida, a cada 2 minutos), Lenha na Fogueira (2 ignições doem ao mesmo tempo) e Filha do Fogo (o Manto não queima mais ela).
- **Falta (segunda parte):** nódulos de chance e magnitude de ignição na árvore, os suportes e mods de dano com o tempo, velocidade de aflição, e os suportes de varinha (Bolha Instável e Fogo-fátuo).

## Regra universal das canalizadas (channel)

**[DECIDIDO]** (02/01/2027, Carlos) Vale para **toda habilidade canalizada, de qualquer personagem**, a não ser que a própria habilidade diga diferente:

- **Rolamento e teletransporte** cortam a canalização. Ela volta sozinha quando a ação termina, **na carga 1** (o começo: sem bônus nenhum de carga).
- **Corrida** desativa a canalização. Ela só volta quando a corrida é desligada, também na carga 1.
- **[PENDENTE]** se andar devagar canalizando (50% no Feixe Solar) também é universal.

Hoje a única canalizada é o **Feixe Solar**. No código: `FlameSkills.interrupt` e `held`. Ao criar outra, usar a mesma regra, e escrever na ficha dela se for exceção.

## Tipo Anel e o Anel Distante (0.100, conversa por voz)

- **[DECIDIDO]** Tipo novo: **Anel**. É a habilidade que acontece **em volta da própria personagem**. Referência do Carlos: o Ring of Ice do Torchlight Infinite. A primeira é o Manto Ardente.
- **[DECIDIDO]** O **Manto Ardente** perde o tipo Magia (como fez o PoE, para não escalar demais) e fica com **Fogo, Área e Anel**. Dano de fogo e de área aumentam; **nível de magia de fogo vale**, por ser de fogo. Dano de magia e nível de magia em geral **não** valem mais.
- **[DECIDIDO]** Suporte novo, do Carlos, para o tipo Anel: o anel **sai dela e fica em volta de um inimigo**, como habilidade de distância sem ser projétil. **Ela continua perdendo Vida** normalmente. **[TESTE]** nome Anel Distante, raro (30); vai no mais perto que ela enxerga, até 340 px e sem parede no meio; fica nele até morrer ou sair do alcance; sem ninguém, volta para ela.
- **[DECIDIDO]** A **Cascata** continua só com **Área**. Em cada habilidade de área a gente decide se ela funciona. **No Manto, não.** Quando funcionar numa habilidade em volta da personagem, seria um na frente (para onde ela anda) e um atrás.

## PIRA com o tipo Projétil e o fogo na árvore (0.101, conversa por voz)

- **[DECIDIDO]** A **PIRA** ganha o tipo **Projétil**, mesmo nascendo do chão (referência: Power Siphon). Recebe os bônus de projétil da árvore e dos itens, além de fogo e elemental. **Ricochete e Bifurcação não funcionam** (nem Bumerangue: nada voa). **Cada projétil a mais é outra pira, sempre em um inimigo diferente**; nunca duas no mesmo. Com um inimigo só, sai uma só.
- **[DECIDIDO]** **Titã**: só muda o caminho da média que ignorava 15% da resistência a fogo. Ela vira a **Combustion**, e as 2 pequenas antes dela dão **10% de magnitude da ignição** cada. O resto fica igual. **[TESTE]** nome COMBUSTÃO, +10% de chance de ignição, e quem está em ignição perde 19% de resistência a fogo (o 19 é do PoE). Soma com a exposição do Feixe Solar.
- **[DECIDIDO]** **Burning Damage** vira média numa ramificação nova na Força, à esquerda do Martelo, descendo perto do Javali. Entrada com 10% de magnitude; um caminho de 2 com **5% de chance de ignição** cada, outro de 2 com **10% de magnitude** cada; os dois chegam na mesma média. **[TESTE]** desenho TOCHA, média FOGO VIVO, 25% mais dano em todas as queimaduras dela (ignição, Feixe Solar e Manto Ardente).
- **[DECIDIDO]** O **Javali** subiu, para o desenho não encostar no nó de atributo.
- **[DECIDIDO]** **Ignite Proliferation** é suporte, não passiva: a ideia é uma **corrente de ignição**. **[TESTE]** nome Queimada, raro (30), tipo novo **Ignição** (só a PIRA tem); passa para quem está a 90 px, um pulo a cada 0,25 s; quem recebe passa adiante, sempre com o tempo que faltava na primeira.
- **[PENDENTE]** Immolate e Elemental Proliferation: ainda sem lugar.
- **[DECIDIDO]** (0.102) O **Coração do Titã** barrava a ignição (era a Elemental Focus). Virou **EQUILÍBRIO**, a parte boa da Elemental Equilibrium: quem você acerta com um elemento perde **10% de resistência aos outros dois**. É a resistência do inimigo que cai, **não é penetração**: vale para dano com o tempo e pode ficar negativa. **[TESTE]** dura 5 segundos (como no PoE); vale a partir do golpe seguinte.
- **[DECIDIDO]** (0.102) A **Elemental Focus** foi para uma ramificação própria, três casas à esquerda do Titã, subindo em curva para o lado dele, com **4 pequenas de 10% de dano elemental**. **[TESTE]** desenho LENTE, nome FOCO ELEMENTAL; mantém 20% mais dano elemental. A parte que proíbe ficou ligada: com ela, a PIRA não causa ignição. Feixe Solar e Manto Ardente continuam, porque não são ignição.
- **[DECIDIDO]** Médias do caminho do Titã não têm lado negativo.
- **[DECIDIDO]** (0.103) Tipo novo, **Aflição** (ailment): habilidade que causa ignição, sangramento ou veneno. Só a PIRA tem, por enquanto. Magnitude de aflição e Aflições Mortais só valem para habilidade com esse tipo.
- **[DECIDIDO]** (0.103) **Deadly Ailments** = média **AFLIÇÕES MORTAIS** (nome aceito pelo Carlos), numa ramificação nova entre INT e DES, que sai do nó abaixo da Pena, para a direita e para cima, sem encostar na Raposa nem na Valsa dos Mortos. **2 pequenas de 10% de magnitude de aflição** (global: soma com a da ignição). A média dá **20% mais** dano de aflição e **50% reduzido** no golpe: reduzido, soma com os aumentos, não multiplica. Aqui a parte ruim fica, é uma troca. **[TESTE]** desenho GOTA.
  - Conta na PIRA, como ele explicou ("os dois tetos"): o golpe é um teto, a aflição é o outro. Os 20% viram 24% com as pequenas e 28,8% com a média; o golpe perde 50% aumentado. **Na PIRA sai perdendo.**
  - **[PENDENTE]** perguntado a ele: o 20% mais vale só nos 20% da ignição (como está) ou na queimadura inteira da PIRA?
- **[DECIDIDO]** (0.103) A **Pena** foi para a esquerda e o **Gato** subiu, para não encostar nos nós de atributo.

## Suportes de Feixe e Canalizar (candidatos, o Carlos vai escolher)

Levantado no tlidb (Torchlight Infinite) e na nossa lista do PoE:

| Origem | Nome lá | O que faz lá |
|---|---|---|
| TLI, Feixe | Scattershot Beam | +2 feixes, abertos em leque; +3,9% de dano |
| TLI, Feixe | Focused Beam | feixe 15% mais comprido; +25% de dano |
| TLI, Feixe | Refracted Prism | +2 refrações: da ponta do feixe sai outro para um inimigo que ele não pegou; +22% de dano; 10% mais curto |
| TLI, Canalizar | Channeled Depths | +2 no máximo de cargas; +5% de dano |
| TLI, Canalizar | Channel Preparation | +2 no mínimo de cargas (começa com mais); +11,6% de dano |
| TLI, Canalizar | Guard | barreira a cada 5 usos, a cada 6 s no mínimo; +25% de dano |
| PoE 1 | Focused Channelling | dano cresce 9% por segundo, até 60%, e fica mais cara |
| PoE 1 | Infused Channelling | 20% mais dano e 12% menos dano recebido canalizando |
| PoE 1 | Cast while Channelling | canalizando, solta outra magia de tempos em tempos |

**Respostas do Carlos:**

- **[DECIDIDO]** **Feixe Espalhado** (Scattershot Beam): entra, e **não aumenta dano**. Só os 2 feixes a mais.
- **[DECIDIDO]** **Feixe Focado** (Focused Beam): **fora**, específico demais.
- **[DECIDIDO]** **Prisma** (Refracted Prism): entra, **abrindo da ponta** do feixe, e não pulando como o Chain.
- **[DECIDIDO]** **Farol** (nome do Claude, **[TESTE]**; a ideia é do Carlos): os feixes ficam **ativos** e **giram em volta do jogador**, ficam **20% mais curtos** e pegam **metade dos alvos** (0.96). A ideia é um **dano constante, só que de perto**.
- **Feito (0.94), os três com o tipo Feixe. Tudo abaixo é [TESTE]:**
  - **Espalhado:** 3 feixes, 20 graus entre eles. Cada um tem o limite de alvos das cargas. Os feixes extras dão o dano normal, mas **quem está em dois feixes queima uma vez só**.
  - **Prisma:** de cada feixe que pegou alguém nascem 2, do último alvo dele, até 170 px, um inimigo por feixe, só em quem nenhum outro pegou. Não passa parede. Mesmo dano. Sem o bônus de dano e sem o encurtamento do TLI.
  - **Farol:** **[DECIDIDO]** (0.98) gira **devagar, mas não lento**, o bastante para parecer que o inimigo tomou uns **3 golpes** enquanto o feixe passa. **[TESTE]** uma volta a cada 4 s (era 2,4), e os 3 impactos são desenho: o dano continua escorrendo. Fica sempre aceso (gasta Mana e deixa ela lenta mesmo sem inimigo). Alvos pela metade, arredondando para cima: 1, 1, 2, 2 e 3 com 0, 2, 4, 6 e 8 cargas. O alcance vai de 160 a 272 px (sem ele, de 200 a 340). As cargas sobem enquanto o fogo que ele deixou arde, e só começam a cair depois de uma volta inteira sem ninguém.
  - Juntos: Farol + Espalhado = 3 feixes divididos na volta; Espalhado + Prisma = até 9 feixes.
  - Raridades: Prisma incomum (60), Espalhado rara (30), Farol muito rara (12). Com isso são 33 suportes.
- **[PENDENTE]** Os de canalizar.

Os números mudam com o nível do suporte lá; são só referência. Empowered Channeling (TLI) existe, mas a página não mostrou o efeito. Os suportes de repetir (Multistrike e parecidos) não servem em canalizada no TLI.

## Tipos (tags)

- **[DECIDIDO]** Uma habilidade pode ter vários tipos. Bola de fogo = magia, projétil e área.
- **[DECIDIDO]** Corpo a corpo é diferente de ataque. Bônus de ataque não vale para magia corpo a corpo.
- Tipos citados até agora: ataque, magia, projétil, corpo a corpo e área.
- **[DECIDIDO]** Tipo novo: **Strike** (golpe direto). Diz que a habilidade corpo a corpo acerta **um alvo só**. Um Strike **com área** ainda bate num alvo único, e é desse golpe que o efeito **ressoa** na área em volta: sem acertar alguém, não há área. Exemplo do Carlos, **só para explicar o tipo** (não é habilidade do jogo): a Molten Strike do PoE 1. O golpe acerta o alvo, e só então saem dele os projéteis que dão dano em área.
- **[DECIDIDO]** Strike é só uma **característica** (acerta direto, um alvo). **Não quer dizer golpe pesado.** Golpe pesado é outro tipo: **Slam** (pancada no chão), como a Earthshaker do PoE.
- **[DECIDIDO]** Haverá o atributo **alcance do golpe (strike range)**, dado por **passivas pequenas**. Ele afeta onde os ancestrais batem e, por isso, o **overlap**. Hoje o jogo não tem esse atributo: o golpe alcança 62 px e os ancestrais, 220 px fixos. **[DECIDIDO]** como age nos ancestrais (explicação do Carlos): o ancestral só aparece para inimigo a uma **distância mínima** de você. Com mais alcance do golpe você bate de longe, os inimigos ficam além da mínima e os ancestrais **aparecem**: é isso que traz o overlap. **[TESTE]** mínima fixa de 62 px (o alcance do golpe sem bônus) e máxima de 220 px. **[DECIDIDO]** o Respingo segue a mesma regra de overlap. Entra no jogo junto com o golpe Strike do Combatente.
- **Feito (0.31):** Ancestral Call, Melee Splash e Trauma pedem Strike, como no PoE. Todo golpe corpo a corpo, inclusive o básico, agora é Strike: acerta um alvo só.
- **[DECIDIDO]** **Mana fica apertada**: quer usar mais a habilidade, invista em Mana. Sem Mana, sai um **ataque básico corpo a corpo fraquinho, com qualquer arma** (o Carlos tem um plano para ele mais à frente). **Feito (0.39).** **[TESTE]** metade do dano da arma, sem suportes e sem repetir; com arma que não serve na habilidade vale o mesmo. Cajado e varinha batem como punho.
- **[TESTE]** A repetição (Golpes em Série) não gasta Mana de novo. Nível de habilidade dos itens soma no nível da habilidade.
- **[DECIDIDO]** Custos de Mana novos, na 0.69, por nível da habilidade (1-2, 3-5, 6-8, 9-10): Ataque Duplo 1 / 2 / 4 / 6; Ataque Elemental 1,3 / 2,6 / 5,2 / 7,4; Tiros Múltiplos 1,5 / 3 / 6 / 8. Com 20 de Mana no nível 1, dura uns 20, 10 e 8 segundos. Desde a 0.74 a Mana inicial é 30: uns 42, 18 e 14 segundos, já com a regeneração de 1%.
- O tipo vale para suportes, árvore e itens: cada bônus precisa dizer para qual tipo serve.
- **[DECIDIDO]** (02/01/2027) Tipos novos: **Canalizar** e **Feixe** (beam). O Feixe Solar tem os dois. Motivo: quase nenhum suporte servia nele; no Torchlight Infinite existe o tipo Beam, com suportes próprios.
- **[DECIDIDO]** (0.97) O Feixe Solar também tem o tipo **Área**. Nele, o **tamanho de área aumenta o comprimento** do feixe, como a velocidade de projétil aumenta a distância do tiro. **[TESTE]** na mesma porcentagem: +20% de área = 20% mais comprido; vale também para os feixes do Prisma. Pelo tipo, o **dano de área** também passa a valer.

## Suportes

- **[DECIDIDO]** Cada habilidade aceita **2 suportes**. Os 2 espaços já vêm abertos: basta ter o suporte.
- **[DECIDIDO]** O suporte precisa **cair** antes de ser usado. Cada um tem o seu peso, e os fortes são difíceis de conseguir. Suporte pode ser "roubado": o equilíbrio vem da raridade e do limite de 2 espaços, e não de penalidade.
- **[DECIDIDO]** Não existe suporte de número simples (mais dano, mais velocidade). O suporte **muda como a habilidade funciona**.
- **[DECIDIDO]** A única regra é o tipo: se o suporte tem tipo, a habilidade precisa ter o mesmo.
- **[DECIDIDO]** Qualquer combinação é válida. O jogo resolve numa ordem de processos.
- **[DECIDIDO]** Suporte pode dar um tipo novo à habilidade, sem tirar os que ela já tinha.
- **[DECIDIDO]** São encontrados como drop.
- **Feito (0.26):** as 30 suportes caem com peso, e 19 já funcionam no ataque básico. Lista, pesos e números em `Claude/suportes-no-jogo.md`.

### Exemplos do Carlos

**Projétil vira corpo a corpo.** A bola de fogo ganha o tipo corpo a corpo e fica presa ao strike range. As áreas explodem perto e se sobrepõem (overlap) no mesmo alvo. Passa a pegar bônus de dano corpo a corpo, mas a maioria das coisas de corpo a corpo é inútil para magia.

**Magia vira ataque.** Passa a usar a arma: dano flat e o resto da arma valem na habilidade. Continua sendo magia, e fica com velocidade de conjuração e de ataque. As duas **somam**. O jogador resolve isso nos itens.

**Ideias anteriores que continuam:** concentrar projéteis, mudar o ângulo (shotgun), projétil que volta, mudar Chain, concentrar áreas e efeito em cascata.

### Para ver na hora de fazer

- **[PENDENTE]** Ordem dos processos: fixa do jogo ou pela ordem dos espaços.
- **[TESTE]** Limite de vezes por efeito e de projéteis na tela, para não travar o celular.
- **[TESTE]** Cada habilidade aproveita uma porcentagem do dano flat, porque ele entra em cada explosão.
- **[TESTE]** Se tirar o suporte que dava o tipo, o outro que dependia dele fica desligado.

## Árvore de passivas

- **[DECIDIDO]** Inspirada no PoE 2. Todos começam no centro e podem ir para qualquer lado.
- **[DECIDIDO]** Flexível: num nível põe ponto em INT, ao norte; no outro, em FOR+DES, ao sul. Já funciona assim no jogo.
- **[DECIDIDO]** Suportes básicos do PoE (os de número) podem virar nós médios.
- **[DECIDIDO]** Algumas passivas vêm do PoE 1 e do PoE 2, escolhidas pelo Carlos.
- **[DECIDIDO]** Visual: **universo animado com constelações**, na linha da tela de devoção do Grim Dawn, no nosso pixel. Nebulosa em movimento, estrelas em profundidade, galáxia girando no centro.
- **[TESTE]** Cada um dos 54 galhos é uma constelação com figura própria no tema da região (FOR: machado, touro...; DES: lobo, arco...; INT: olho, coruja...). A figura clareia a cada estrela acesa e brilha inteira quando completa. Nomes e figuras são provisórios (`src/config/constellations.js`).
- **[DECIDIDO]** Próxima etapa da árvore: definir as passivas. Junto com elas, **pegar a passiva média acende a constelação inteira** e ilumina aquele espaço do céu, como as médias do PoE 2, com a descrição da passiva. A figura passa a combinar com o que a passiva faz. O tema é sempre o universo: planetas e constelações.
- **[DECIDIDO]** O centro é um **círculo com a ascendência do personagem**, como no PoE 2: passivas únicas dele por cima de um retrato. O retrato é imagem parada, ao fundo, com ele num cenário de guerra medieval. As passivas têm animação própria.
- **[DECIDIDO]** O retrato será uma **pintura bem feita, com rosto**, de propósito diferente do resto em pixel: a graça é o contraste. **Feito:** o Carlos mandou a pintura do Errante (`assets/ascendencia/errante.jpg`). Cada personagem novo ganha a dele, no mesmo estilo.
- **[DECIDIDO]** Regras da ascendência, do Carlos (mudaram em 01/01/2027; antes eram 4 pontos e 6 passivas em sequência):
  - **2 pontos** por personagem, separados dos pontos da árvore;
  - no **mínimo 4 passivas** para escolher, **sem ligação** entre elas: nenhuma exige outra;
  - são **nodos únicos**: um pouco maiores, com destaque e imagem caprichada;
  - **apagadas ficam em cinza**. Ao escolher, tem um **efeito de conquista**, e o nodo fica bonito e animado.
- **Feito (0.32):** 4 medalhões no Combatente (`src/ui/tree/medallions.js`), com moldura de ferro que vira ouro.
- **[DECIDIDO]** O que é uma ascendência, para **todo personagem**: **utilidade passiva muito forte**. Pode ser defesa, e **pode aumentar o DPS desde que pegue a temática do personagem**, mas DPS puro não é o objetivo. Precisa ser útil e trazer **qualidade de vida** para a gameplay. No **Combatente**, o tema é **combate**.
- **[DECIDIDO]** Primeiro se criam as 4 passivas; **depois as imagens são refeitas conforme a habilidade de cada uma**. As da 0.32 o Carlos achou **sem cara de combate**: as novas precisam ter (arma, golpe, sangue, guerra), e não símbolo mágico.
- Ascendência do **Combatente**, criada pelo Carlos (nada no jogo até ele dizer que terminou):
  1. **Ajuste de Armamento**: **[DECIDIDO]** armas de 2 mãos aceitam uma **arma de 1 mão na mão secundária**. **50% dos efeitos da arma secundária são somados à arma primária**. Só a **primária ataca**. Na mão 2 entram só **pistolas e facas**. Vale também para **arma de fogo de 2 mãos** (rifle). São 50% do **item completo**: dano base, chance de crítico, velocidade de ataque, dano crítico, implícitos e afixos. Conta do Claude no nível alto, sem afixos: sabre + pistola vai de 53,9 para 111 de DPS (2,1x), e rifle + pistola de 58 para 135 (2,3x), quase tudo pela velocidade. **[DECIDIDO]** fica tudo em 50%, velocidade inclusive: **"é pra impactar"**. Vale como medida para as outras: ascendência tem que ser muito forte. **[TESTE]** dano crítico: metade do que passa de x1 (x2 dá +0,5).
  2. **Combate Técnico**: **[DECIDIDO]** cada **hit** reduz em **1 segundo** a recarga da habilidade de movimentação. **Sem limite mínimo**: o Carlos lembrou que quem se move bate menos (as repetições só saem parado), então quem rola sem parar perde hits. A recarga normal é de 10 s. **Medido (0.33), rolando o máximo possível:** no começo, 12% do tempo intocável com o Ataque Duplo e 38% com Tiros Múltiplos; com +300% de velocidade de ataque, 31% e **98%** (imortal). **[DECIDIDO]** fica assim por enquanto, porque serve de teste; mexer depois. Observar no teste o **tiro**, que não perde nada andando, junto com o rolamento (0,3 s intocável).
  3. **Projéteis Colisores**: **[DECIDIDO]** o projétil sem alvo fixo, ao chegar na distância máxima, **colide com o terreno** em vez de sumir. **50% less velocidade de projétil**, o que **encurta o alcance pela metade**. **[DECIDIDO]** lógica com o Ricochete (chain), explicada pelo Carlos: o tiro **perfura** o alvo, segue e **bate no chão**; aí o alvo antigo **deixa de ser da flecha**, e o chain **trava de novo no alvo mais perto**, que pode ser o mesmo. Cada pulo do chão gasta 1 chain. Assim, em alvo único: acerta, chão, acerta, chão, acerta. Precisa chegar no chão: perfurando ou sem ter acertado ninguém. A colisão não tem explosão própria: ela conta como impacto e ativa o que já existe (círculo do Ataque Elemental, Ricochete, Bifurcação, Bumerangue).
  4. **Irmãos de Combate**: **[DECIDIDO]** cria uma **duplicata** do personagem.
     - Tem **metade de tudo** que você tem, e as **suas passivas** valem nela **pela metade**.
     - Ela tem **equipamento próprio**: você a veste como veste o seu personagem, e os itens dela valem **metade**.
     - Usa a **habilidade que você escolher** para ela, se ela cumprir os requisitos, com só **1 suporte**.
     - Pode ter **auras**, com **metade do efeito** e **sem as árvores** das auras. Auras iguais às suas **não somam**.
     - **Não é lacaio** (criatura): conta como **personagem**. Bônus de criatura não valem para ela.
     - Se **morrer**, precisa gastar **1 continue** para reviver.
     - **Não recebe** o efeito do **outro ponto** de ascendência.
     - **[DECIDIDO]** O jeito dela depende da habilidade: **corpo a corpo** é **na loucura**, vai para cima; **à distância** é **mais defensivo**, mantém distância e recua. **Sempre seguindo** o jogador. No Ataque Elemental, quem decide é a arma dela.
     - **[TESTE]** Anda, ataca e usa a movimentação sozinha, e os monstros também a atacam. A base dela (Vida, Mana, atributos) é metade da sua **sem contar os seus itens**; por cima entram os dela pela metade.
     - **Feito (0.34):** luta, veste e escolhe sozinha. Na base, a tela de itens tem o botão VER IRMÃO e a de habilidades o botão IRMÃO.
     - **[TESTE]** leitura do Claude: a base dela (vida, mana, atributos) é metade da sua **sem os seus itens**; os itens dela entram pela metade, e o requisito deles também é metade. Ela usa uma habilidade que você já liberou, no seu nível.
     - **[TESTE]** de perto ela caça inimigos a até 400 px de você (o teto, 0.36); de longe fica atrás de você e recua se alguém chega a 130 px. Bateu no teto, volta até a metade dele. Usa a mesma movimentação que você escolheu, menos a Corrida.
     - **[TESTE]** os monstros atacam quem estiver mais perto, você ou ela. Só dá para reviver na base. Sem a passiva, o que ela vestia vai para o baú.
     - **[PENDENTE]** auras dela (as auras ainda não existem).
- **[DECIDIDO]** **Velocidade de projétil muda o alcance**, como no PoE 1: mais rápido vai mais longe, mais devagar cai antes. **Feito (0.33)** para todos os projéteis: 340 px na velocidade normal.
- **Feito (0.33 a 0.35):** as 4 do Combatente funcionam, e as imagens foram refeitas com cara de combate: espada e pistola cruzadas; soldado que investe deixando vultos; bala cravando no chão; dois soldados de costas, um deles feito de luz. **[TESTE]** arte do Claude.
- **[DECIDIDO]** Os 2 pontos começam **fechados**. **[PENDENTE]** Como se ganham: o Carlos já tem a ideia. Até lá, o cartão da passiva tem o botão **GANHAR PONTO (TESTE)** (0.39). Remover custa 1 Desfazer.
- **[DECIDIDO]** Passivas médias **menores** (0.9), a pedido do Carlos, para dar contraste com os planetas. A disposição da árvore fica como está.
- **[DECIDIDO]** A árvore precisa ter **espaço livre** em volta das médias para essa iluminação caber.
- **[PENDENTE]** Bônus das passivas pequenas e médias. São 64 médias em 54 galhos: 8 galhos têm duas e o Arco tem três, então precisam de uma segunda figura de constelação.
- **[DECIDIDO]** **Planetas ficam reservados para as Keystones**, no futuro. Não usar planeta em passiva média. O nome da Keystone **não aparece no céu**, só no cartão, ao tocar.
- **[DECIDIDO]** **Árvore 1.0 pronta**, decretada pelo Carlos em 2027-01-01 (jogo na 0.44): desenho, pequenas, médias, Keystones, ascendência e busca. O que está em cinza acende quando a regra existir no jogo; mudar a árvore, só se ele pedir.
- **[DECIDIDO]** As regras que faltam (sangramento, veneno, queimadura, congelamento, choque, duração, penetração, lacaios, auras) entram **conforme aparecer o personagem que usa cada uma**, e não antes. O Combatente tem chance de sangrar, mas esse não é o foco dele: fica apagada.
- **[DECIDIDO]** Cada mecânica nova entra como um **pacote**: a regra na luta, as **passivas** (algumas pequenas trocam de bônus; exemplo dele: com a ignição, parte das pequenas de fogo do **Titã** vira **chance de ignição**), os **itens** (afixos daquela característica) e os suportes que dependem dela. O Carlos escolhe quais nodos trocam e os números.
- **[DECIDIDO]** (0.42) A árvore tem **busca**, como no PoE 1: **nada se apaga e o mapa não se mexe**; o que foi achado só ganha um **brilho** que pulsa, quantos forem (0.43; apagar o resto foi testado na 0.42 e saiu). Acha pela figura (coruja), pelo nome da passiva e por qualquer palavra da descrição, com palavras próximas (block, crit, pistola, frio) e letra trocada. Vale para pequenas, médias, Keystones, ascendência e atributos. Regras em `src/ui/tree/search.js`.
- **[DECIDIDO]** (0.41) A escolha de atributo (+5 FOR, DES, INT ou +2 em todos) **só aparece no cartão do nó de atributo**. Nas outras passivas o cartão tem só ACENDER; se o caminho passa por atributo à escolha, a pergunta vem depois do toque (**[TESTE]**).
- **[DECIDIDO]** (0.20) O nome das constelações também **só aparece ao tocar**, mesmo com estrela acesa. **[TESTE]** Os letreiros INT, DES e FOR ficam só no mapa de longe (VER TUDO).
- Resumo: **o suporte transforma a habilidade, e a árvore deixa ela forte.**

## Mobilidade

Regra antiga que continua: no nível 10 o personagem escolhe uma para sempre (rolamento, teletransporte ou corrida). Funcionando desde 30/12/2026.

## Nível das habilidades

- **[DECIDIDO]** (mudou em 01/01/2027) No **nível 1** o jogador **escolhe 1 habilidade inicial**. Antes, todas vinham liberadas. Feito na 0.30.
- **[TESTE]** As outras ficam trancadas: o primeiro ponto numa habilidade a libera, e os outros sobem o nível. Então são 1 ponto no nível 1 e mais 1 a cada 5 níveis (21 no nível 100). Tirar 1 ponto custa 1 Desfazer. Se a arma da mão não serve na primeira escolhida, ele ganha uma simples que serve.
- **[DECIDIDO]** A cada 5 níveis do personagem, ganha 1 ponto de habilidade. São 20 pontos no nível 100.
- **[DECIDIDO]** Cada habilidade vai até o nível 10.
- Conta: levar uma habilidade do 1 ao 10 custa 9 pontos. Com 20, dá para ter duas no 10 e sobram 2. As 4 no 10 custariam 36.
- Existe o afixo "+ nível de habilidades corpo a corpo" na espada (`10-afixos.md`).
- **[DECIDIDO]** Níveis dados por item **passam do 10**, como no PoE. O 10 é o máximo só com pontos (no lugar do 21 do PoE).
- **[PENDENTE]** O que cada nível aumenta.
- O Carlos espera que a build normal use uma habilidade principal e gaste o resto dos pontos em **auras**.

## Auras

- **[DECIDIDO]** Têm uma **tela própria**, parecida com a árvore de passivas, com as auras em círculo. São mais livres que as habilidades.
- **[DECIDIDO]** Liberar uma aura custa 1 ponto. Ela sobe até o nível 10.
- **[DECIDIDO]** Cada aura tem passivas próprias em volta, a 1 ponto cada. A passiva muda bastante o funcionamento da aura.
- **[DECIDIDO]** **Aura não tem encaixe de suporte.** O que muda aura é passiva, item ou Keystone.
- **[DECIDIDO]** Quanto maior o nível, mais Aura (o recurso) ela custa para ficar ativa.
- Entendimento do Claude: usa os mesmos pontos das habilidades (20 no nível 100), e liberar já dá o nível 1. Uma aura no 10 custa 10 pontos.
- **[DECIDIDO]** A Aura máxima vem de **afixos fixos (+ Aura) nos itens**. A base do personagem é 0, e a Inteligência aumenta em % o que os itens dão.
- **[PENDENTE]** Quais itens podem ter + Aura, e quanto cada aura reserva por nível.
- **[TESTE]** Poder ligar a aura num nível menor que o comprado, para caber na reserva.
- **[PENDENTE]** Lista de auras e as passivas de cada uma.

## Invocador

- **[DECIDIDO]** Haverá um personagem invocador. As criaturas dele **reservam Aura**, como o Espírito do PoE 2, e disputam o mesmo total com as auras.

## Remover pontos

- **[DECIDIDO]** Pontos de habilidade, de aura e de passiva podem ser removidos usando uma **moeda própria**, a mesma para todos.
- **[DECIDIDO]** Nome **Desfazer** (Orb of Regret no PoE): 1 moeda remove 1 ponto. Peso 26 no drop.

## Vírus na habilidade e na aura

**[DECIDIDO]** Ideia do Carlos: o jogador pode usar a moeda **Vírus** (Vaal) nele mesmo, em uma habilidade ou em uma aura.

| Resultado | Chance |
|---|---:|
| +1 nível (ex.: do 10 para o 11) | 1/3 |
| fica igual | 1/3 |
| -1 nível (ex.: do 10 para o 9) | 1/3 |

- Depois disso, ela fica **travada para sempre**: não dá para colocar nem tirar pontos, nem com Desfazer.
- **[DECIDIDO]** Os **suportes ficam livres** para trocar.
- Intenção do Carlos: travar o personagem naquela habilidade. É a hora em que o jogador decide se fica com aquele personagem, e errar dói mais ainda.
- **[DECIDIDO]** Se der errado, o jogador pode guardar os equipamentos no baú da base, apagar o personagem (ou morrer) e começar outro do nível 1 com os itens guardados. É uma saída prevista, e não um defeito.
- **[PENDENTE]** As passivas da aura travada ainda podem ser compradas ou removidas?

## Área de presença

- **[DECIDIDO]** O jogo tem **área de presença**, como no PoE 2: um círculo em volta do personagem. É importante, e o cetro pode aumentar.
- **[DECIDIDO]** O círculo **não fica desenhado** o tempo todo, mas o jogador precisa ter um jeito claro de ver a área dele. O PoE 1 não tem, e o PoE 2 faz mal.
- **[DECIDIDO]** Como mostrar: segurar o dedo no personagem mostra o círculo; ele pisca por 2 s ao ligar uma aura ou quando a área muda; a criatura dentro da área tem um brilho nos pés, que apaga quando ela sai.
- **[PENDENTE]** Tamanho inicial, e o que depende dela (sugestão do Claude: auras só valem para criaturas e inimigos dentro do círculo).

## Titã, a ramificação elemental

**Feita na 0.19.** Criada pelo Carlos por partes (**[DECIDIDO]**). É a maior constelação do céu: 21 pequenas e 10 médias, fora do hexágono, em cima da ponta do INT.

- **Tronco:** sai da ponta do INT, sobe 3 pequenas e chega na média do peito. É o **elemental**.
- **Esquerda, fogo:** 2 pequenas e 1 média (ombro). Do ombro saem dois braços, um para cima e um para baixo, cada um com 2 pequenas e 1 média.
- **Direita, raio:** igual à esquerda.
- **Cima, gelo:** 2 pequenas e 1 média (cabeça). Da cabeça sai um chifre para cada lado, com 2 pequenas e 1 média.
- Os lados e o topo ficam **separados**, sem se juntar nas pontas.
- É aqui que ficam os **danos elementais**. **[PENDENTE]** O que cada passiva dá.
- Figura do Titã sugerida pelo Claude e aceita. Cada elemento acende por conta própria, com contagem própria no cartão.
- No código: `src/config/titan.js`. A árvore tem `bounds`: o céu cresce sozinho para onde ela crescer.

## Dano na árvore

- **[DECIDIDO]** O dano das passivas **médias** é sempre **more**: multiplica, e cada uma por conta própria. O motivo: as suportes não têm dano, então é a árvore que faz esse papel.
- **[DECIDIDO]** Velocidade de média que veio de **gema** é **mais** (Adaga e Ampulheta; aplicar junto com as pequenas). **[TESTE]** As outras velocidades e a chance de crítico continuam somando com os itens. O dano somado (increased) fica para as pequenas.

## Defesas na árvore

- **[DECIDIDO]** A árvore precisa de **mais defesa geral**. **Toda região tem 3 ramos de Vida.**
- **[DECIDIDO]** A defesa se divide pela região. O Carlos deu duas, e as outras seguem a mesma lógica (**[TESTE]**, sugestão do Claude):

| Região | Principal | Um pouco de |
|---|---|---|
| FOR **[DECIDIDO]** | Defesa pura e Vida | bloqueio |
| FOR + INT **[DECIDIDO]** | Escudo de Vida com Defesa | Vida e Mana |
| INT | Escudo de Vida puro | Vida e Mana |
| DES + INT | Evasão com Escudo de Vida | Vida e Mana |
| DES | Evasão pura e Vida | movimento |
| FOR + DES | Defesa com Evasão e Vida | bloqueio |

- **[TESTE]** Os 3 ramos de Vida de cada região já levam a defesa dela junto. São 18 estrelas médias.

## Ramificações pedidas pelo Carlos, ainda sem lugar

- **Crítico [DECIDIDO]:** uma ramificação que **se divide em duas pontas**. Uma dá **+1 de bônus de crítico** (x2 vira x3), a outra dá **100% de chance de crítico** (dobra a base da arma). **[PENDENTE]** Lugar e as pequenas do caminho. **[TESTE]** Dá para pegar as duas pontas.
- **Criatura [DECIDIDO]:** uma ramificação só do invocador, com um caminho para **dano** (Minion Damage), um para **Vida** (Minion Life) e um para **velocidade** (Minion Speed). A **Communion** também é passiva de criatura.
- **Área [DECIDIDO]:** uma ramificação com **Concentrated Effect** (25% mais dano, área 30% menor) e **Increased Area** (área 30% maior).

## Keystone Mente Sobre o Corpo

- **Feito (0.8):** o Mind Over Matter do **PoE 1**, e não o do PoE 2 (**[DECIDIDO]** pelo Carlos). **40% do dano que iria para a Vida sai antes da Mana.** Sem penalidade.
- Ordem do dano: Evasão → Bloqueio → Defesa → Resistência → Escudo de Vida → Mana (40%) e Vida. Acabou a Mana, o resto volta para a Vida.
- Fica **entre a Balança e a Ampulheta**, a 6 pontos do centro. As duas constelações andaram um pouco para abrir espaço; o Carlos liberou criar espaço quando precisar, mantendo a árvore como está.
- Nome escolhido pelo Claude, a pedido, parecido com o do PoE **[TESTE]**.

## Keystone Escudo da Fé

**Feita na 0.14.** Regra explicada em `src/systems/FaithShieldSystem.js`.

Conversada em 31/12/2026. Base: Divine Shield do **PoE 1**. Nome provisório do Claude.

- **[DECIDIDO]** De cada golpe, **3% do que a Defesa segurou** volta como **Escudo de Vida por segundo, durante 4 segundos**.
- **[DECIDIDO]** Só a **Defesa** conta, porque aqui ela é a mitigação. Resistência, evasão e bloqueio não entram.
- **[DECIDIDO]** Vale para **qualquer golpe**, de qualquer tipo de dano. No PoE é só físico.
- **[DECIDIDO]** Cada golpe cria a própria pilha, sem limite, e elas somam. É uma recuperação separada, exclusiva da Keystone: não depende da recarga normal nem é parada por ela, e funciona apanhando.
- **[DECIDIDO]** O preço: o Escudo de Vida **não se recupera acima do valor da Defesa** (200 de Defesa, 200 de Escudo). Obriga a investir em Defesa junto.
- Conta: golpe de 100 com 20% de Defesa segura 20, e dá 0,6 por segundo; 5 golpes dão 3 por segundo, 12 no total.
- **[TESTE]** O número de 3%: ver jogando se precisa subir.
- Referência do Carlos: a build de **Boneshatter** do PoE 1, que se bate para acumular pilhas de regeneração.
  - Então o dano que o próprio personagem se causa precisa contar como golpe, passar pela Defesa e criar pilha (entendimento do Claude).
  - A proteção de 0,8 s depois de levar dano saiu na 0.14, porque limitava a umas 5 pilhas.
  - Bater mais rápido aumenta as pilhas e o dano recebido na mesma proporção. Quem decide se a build se sustenta é a mitigação e o número da Keystone: conferir quando existir uma habilidade dessas.
- **[DECIDIDO]** Lugar: sai do **mesmo nó de atributo do Dragão**, inclinada para baixo. 14 pontos do centro.
- **[DECIDIDO]** O texto do cartão é **curto, no estilo do PoE**. A explicação completa fica no código. Vale para as próximas Keystones.

## Keystone Valsa dos Mortos

**Feita na 0.15.** O Ghost Dance do **PoE 1**, igual ao de lá. Regra explicada em `src/systems/GhostShroudSystem.js`. É o espelho do Escudo da Fé, na posição e no desenho (**[DECIDIDO]** pelo Carlos).

- A cada 2 s nasce um espírito, até 3. Cada golpe gasta um e recupera **3% do valor da Evasão** em Escudo de Vida, na hora.
- O Escudo de Vida **não se recupera acima da Evasão**. Com as duas Keystones, vale o menor limite.
- Golpe evitado ou bloqueado não gasta espírito. Os espíritos guardados aparecem dançando em volta do personagem.
- **[DECIDIDO]** Lugar: para dentro do hexágono, onde ficava o **Arco**, a 14 pontos do centro.
- **[DECIDIDO]** O **Arco** foi para a **quina do DES** (a ponta do hexágono), à direita do Lobo, e ganhou mais 2 caminhos e 2 médias: agora são 3 caminhos e 3 médias, cada caminho com 4 pequenas e 1 média contando o começo em comum (`src/config/passiveTreeEdits.js`). Na 0.15 ele ficou no quinto nó por engano do Claude.
- Nome escolhido pelo Claude **[TESTE]**.

## Keystone Corpo de Aço

**Feita na 0.17.** O Iron Reflexes do PoE. Texto do Carlos: **converte toda a Evasão em Defesa; não pode evadir** (**[DECIDIDO]**).

- Vale para **toda** a Evasão em número, inclusive a que vem da DES (no PoE 1 essa parte não converte).
- **[TESTE]** O valor convertido aproveita o % de Evasão e o % de Defesa somados, como no PoE.
- As evasões por tipo de golpe (corpo a corpo, projétil e área) são % e não convertem: só param de funcionar.
- O teto de 20% da Defesa continua. Passando dele, a Defesa extra só ajuda no limite do **Escudo da Fé**.
- Não combina com a **Valsa dos Mortos**: sem Evasão, o Escudo dela fica travado em 0.
- **[DECIDIDO]** Lugar: ao lado da **Espada**, na ponta do FOR + DES. 10 pontos do centro.
- Nome escolhido pelo Claude **[TESTE]**.

## Keystone Intocável

**Feita na 0.18.** A **primeira original do Carlos**. Texto dele (**[DECIDIDO]**): **você não tem Evasão base; escolha 1 das 3: 100% de evasão contra corpo a corpo, projéteis ou área.**

- 100% é 100% mesmo: passa do teto de 80% do total e nunca falha.
- **[TESTE]** "Evasão base" é a Evasão geral em número (itens, DES e %). As evasões por tipo de golpe dos itens continuam nos outros dois tipos.
- **[TESTE]** Escolha: a primeira é de graça; trocar custa 1 Desfazer. Enquanto não escolhe, a Keystone não faz nada, nem cobra o preço.
- Com o **Corpo de Aço**, não evade nada. Com a **Valsa dos Mortos**, o limite do Escudo vira 0.
- **[PENDENTE]** Hoje todos os monstros só batem corpo a corpo: essa opção deixa imortal até existirem projéteis e áreas.
- **[DECIDIDO]** Os 100% **valem contra chefe também**. O que fura são os **ataques de acerto garantido** dos chefes (ver 04).
- **[DECIDIDO]** Lugar: o mesmo atributo do **Arco**, na quina do DES. 10 pontos do centro.
- Nome escolhido pelo Claude **[TESTE]**.
- No código, `options` em `keystones.js` serve para qualquer Keystone com escolha.

## Keystone Bateria Arcana

- **Feito (0.11):** o Eldritch Battery do **PoE 2** (**[DECIDIDO]** pelo Carlos). Todo o Escudo de Vida **fixo** (flat) vira Mana, e só o fixo. O % de Escudo não entra na conta; o % de Mana vale sobre o total. O personagem fica sem Escudo de Vida.
- O "+ Escudo %" que é da própria peça já está dentro do valor fixo dela, como no PoE.
- Fica **no campo do Cristal**, no vazio à direita dele (**[DECIDIDO]** pelo Carlos). O caminho sai do **nó do hexágono ao lado do Olho** e entra para o lado de dentro, a 12 pontos do centro. Combina com Mente Sobre o Corpo.
- **[PENDENTE]** No PoE 2 ela também **dobra o custo de Mana** das habilidades. As nossas ainda não gastam Mana: perguntar ao Carlos quando gastarem.
- Nome escolhido pelo Claude **[TESTE]**.

## O que é uma Keystone

- **[DECIDIDO]** A ideia da Keystone é **mudar a gameplay em si**, e não incentivar a juntar várias. Não criar bônus por quantidade de Keystones.

## Keystones guardadas

O Carlos separou para fazer depois. Falta o lugar e o número de cada uma.

- **Movimentação melhorada** (original do Carlos) **[DECIDIDO]**: uma Keystone que **melhora a movimentação** do personagem. Cada uma das três ganha algo diferente, do Carlos:
  - **Rolamento:** a distância aumenta em **metade do seu bônus de velocidade de movimento**. Com +30% de movimento, rola 15% mais longe.
  - **Teletransporte:** guarda **2 usos**.
  - **Corrida:** apanhar correndo **não derruba mais** (hoje cai por 3 s), mas **ainda interrompe a corrida** (entendimento do Claude, confirmar).
  - **[PENDENTE]** Nome, lugar e se tem algum preço.
  - **[DECIDIDO]** A movimentação **não muda**: a escolhida no nível 10 fica para sempre. A Keystone melhora a que o personagem já tem, sozinha, sem pedir escolha.
- **Iron Grip** (PoE 1): Força aumenta o dano de **projétil**.
- **Iron Will** (PoE 1): Força aumenta o dano de **magia**.
- **Archmage** (PoE 1): magias ganham dano de raio igual a 8% da Mana máxima e custam 5% da Mana a mais. Combina com a **Bateria Arcana** e a **Mente Sobre o Corpo**.
- **Invert the Rules** (PoE 1): golpes elementais têm 35% de chance de contar a resistência do inimigo ao contrário (50% vira -50%).
- **Sacrifice** (PoE 1): cada magia gasta 20% da Vida atual e ganha dano de caos igual a 35% do que gastou.
- **Spellblade** (PoE 1): magias ganham **50%** do dano da arma corpo a corpo de uma mão (Carlos; no PoE são 40%). Com a Duas Espadas, a espada também vale.
- **Second Wind** (PoE 1): habilidades com recarga guardam mais 1 uso, mas recarregam 24% mais devagar. Vale também para a Corrida e o Rolar **[TESTE]**.
- **Trinity** (PoE 1): para a build que bate com **os 3 elementos** (Carlos). Cada golpe enche a barra do elemento mais forte dele; com as três cheias, até 30% mais dano elemental e ignora 7% das resistências elementais. Sugestão do Claude: no peito do Titã **[TESTE]**.
- **[PENDENTE]** No PoE a Força já dá dano corpo a corpo, e elas estendem isso. No nosso jogo ela não dá dano. Sugestão do Claude: 1% a cada 10 de Força.

## Keystones de espada

- **Feito (0.6):** Duas Espadas, depois da **ponta do FOR** (**[DECIDIDO]** pelo Carlos), custa 10 pontos vindo do centro. Regra em `src/config/keystones.js`, planeta em `src/ui/tree/planets.js`: morto quando apagado; aceso, vira um mundo em brasa atravessado por duas espadas.
- **[TESTE]** Com ela a espada conta como arma de 1 mão, então também dá para usar **espada + faca, pistola ou varinha**. O triplo de atributo vale para **todas** as armas, e não para armadura nem para o nível.
- Sem a Keystone, a espada da mão 2 continua vestida, mas para de valer.
- **Feito (0.7):** Espada e Escudo, no vão **entre o começo do FOR e do FOR + DES**, ao lado da Coroa (**[DECIDIDO]** pelo Carlos). Custa 5 pontos vindo do centro. Planeta azul no brasão de um escudo de energia. As duas Keystones funcionam juntas. O Carlos confirmou: não há espada de 1 mão no jogo, e esta serve só para o jogador passar a usar espada com escudo.

- **[DECIDIDO]** **Espada + escudo:** permite usar escudo com a espada. **Sem penalidade.**
- **[DECIDIDO]** **Duas espadas:** permite uma espada em cada mão, com a penalidade do PoE 2 (Giant's Blood): requisito de atributo das armas **x3**, e a Vida que vem da Força cai pela **metade**.
- Exemplo: o Sabre de Plasma pede 75 / 75 e passaria a pedir 225 / 225.
- **[DECIDIDO]** Com duas armas (espadas, facas ou pistolas), os golpes **alternam** entre as mãos, como no PoE. Cada golpe usa o dano, o crítico e a velocidade da arma daquela mão.
- **[DECIDIDO]** Haverá um **suporte** que muda isso: as duas armas **batem juntas**, no mesmo golpe, **somando os valores**. Nome provisório: "Golpe Gêmeo". **[DECIDIDO]** Sem penalidade: o preço dele é ser difícil de achar e ocupar 1 dos 2 espaços.
- **[TESTE]** Sem o suporte, cada mão usa o próprio dano crítico; com ele, os bônus somam (duas facas com +3 = x8). O nível de habilidade soma as duas mãos sempre.
- Ideia citada pelo Carlos: existe também mecânica de bater com **uma mão só**. Detalhar depois.
