# 1. O jogo e as telas

## Inspiração e tema

- **[DECIDIDO]** Base no PoE 1 e no PoE 2: frenético como o 1, mais simples em algumas coisas como o 2.
- **[DECIDIDO]** Futurista, cyberpunk e bem animado, em vez de sombrio. Ação no estilo Vampire Survivors e The Duel.
- **[DECIDIDO]** Nomes e textos do jogo em português.
- **[DECIDIDO]** O jogo é "meio uma heist" (um assalto): entrou na fase, só sai quando termina. Se perder, já era. Vida extra e Continue ajudam.
- História e cenário: ver `07-historia.md`.

## Caminho das telas

1. **Ficha.** **[DECIDIDO]** Abertura de fliperama clássico (Street Fighter 2, Final Fight), como se a pessoa colocasse uma ficha para jogar.
2. **Tela de save.** **[DECIDIDO]** Vem depois da ficha e antes da seleção de personagem.
   - Homenagem declarada à tela de save / new game do **Chrono Trigger**: espaços de save um embaixo do outro e um de NOVO JOGO. A arte e os textos são nossos.
   - **[DECIDIDO]** É a única tela **sem música** e a única **menos colorida**, com traços cinzas. O contraste com o resto do jogo é de propósito.
   - **[DECIDIDO]** O Carlos quer as ideias daquela tela: NOVO JOGO em cima, espaços numerados com o nome do lugar no meio, e os detalhes do espaço escolhido embaixo.
   - Homenagem na organização e no clima, sem copiar o desenho: moldura, letra, textura e cursor são nossos (o Carlos pode publicar o jogo).
   - **[DECIDIDO]** Sem NOVO JOGO + (o Carlos viu e tirou). Só NOVO JOGO, que cria um personagem no nível 1. O baú é **um só para todos os registros**, como na primeira ideia dele.
   - Espaço com personagem mostra o bonequinho dele e o registro. Tocar nele entra no jogo com ele.
   - NOVO JOGO leva à seleção de personagem.
   - O progresso fica gravado dentro do jogo, como o baú, que continua lá quando vem uma conta nova. Esta tela é a porta de entrada.
   - **[TESTE]** Três registros. O primeiro toque escolhe e o segundo entra. APAGAR pede confirmação, e o baú fica.
   - **[TESTE]** Na arena, que é um teste, morrer não apaga o personagem. A regra de perder tudo entra com as fases.
   - **[PENDENTE]** Botão de copiar o save: ele fica só no navegador do celular, e limpar os dados apaga tudo.
   - No código: `src/title/SaveScreen.js`, `src/systems/SaveSystem.js` (registros e baús) e `src/systems/heroState.js` (o personagem).
3. **Seleção de personagem.** **[DECIDIDO]**
   - Estilo Final Fight. Em cima: imagem do personagem, tipo, o que ele faz, habilidades e descrições.
   - Embaixo: o personagem andando, animado, às vezes mostrando uma habilidade.
   - Trocar de personagem é como trocar de carro no Need for Speed: um por vez, e a cena toda muda.
   - **[DECIDIDO]** O Carlos aprovou a tela ("ficou muito bom"). O personagem que aparece nela é provisório.
   - No código: `src/title/CharacterScreen.js`, `src/title/skillDemo.js` (o palco) e `src/config/characters.js` (textos). Um plano por personagem; os quatro sem dono são sombras com "???" e EM BREVE.
   - **[TESTE]** NOVO JOGO abre esta tela, e o registro só é criado ao tocar em JOGAR. Parado, o personagem mostra uma habilidade por vez.
   - **[DECIDIDO]** Ao escolher o personagem, aparece a caixa para o jogador dar o **nome** dele. **Feito (0.39):** até 12 letras, obrigatório; aparece na tela de save e no Status. Registros antigos ficam sem nome.
   - As habilidades aqui são só animação: na arena ele ainda usa o ataque básico. Esta tela ainda não tem música.
   - **[TESTE]** Tocar numa habilidade faz o personagem usá-la embaixo. Descrição curta, por causa do tamanho da tela.
4. **Base.** **[DECIDIDO]** Tela de gerenciamento como a do Darkest Dungeon: imagem parada, e cada ponto tocado abre uma coisa.
   - Pontos: baú, personagem (equipamentos e inventário), habilidades e suportes, árvore de passivas, oficina (craft e combinar pedras) e saída para as fases.
   - **[DECIDIDO]** O Carlos pediu quatro coisas ali: craftar, ver o DPS com as contas, equipar e escolher a fase. O personagem da cena é o Errante, por enquanto.
   - **[DECIDIDO]** Não é uma vila: é uma ilha com uma fogueira e o personagem ao lado dela. Só imagens para tocar, sem nomes escritos, no estilo do Darkest Dungeon.
   - **[DECIDIDO]** A base é **séria**. No começo nada pode entregar a história, então nada engraçado ali (a primeira versão, colorida e com boneco de palha, foi recusada).
   - **[DECIDIDO]** Tocar no DPS leva a um cenário onde se vê o dano saindo de verdade, com botão de voltar.
   - **[TESTE]** Arco em ruínas = fases, árvore seca = passivas (brilha quando há ponto), forja = oficina, armadura no suporte = equipar, baú = baú, tronco de treino = DPS. O objeto acende e o nome aparece só no instante do toque. Tocar no vazio mostra onde dá para tocar.
   - **[TESTE]** No treino ele usa a arma equipada, com os mesmos golpes e crítico da partida; mostra o DPS medido ao lado do DPS da conta. CONTAS abre o passo a passo.
   - **[TESTE]** O **estandarte com a espada** abre as habilidades (0.29). Na base a vida e a mana enchem.
   - **[DECIDIDO]** Sem botão de identificar nem de equipar (0.80): **dois toques** no item identificam; no identificado, equipam. Também equipa quem escolhe o item e **toca no espaço dele**.
   - **[DECIDIDO]** Tocar no **próprio personagem**, sentado na fogueira, abre a tela de **Status** (0.71). É a mesma tela da partida e do treino, com Resumo, Ofensiva e Defensiva.
   - **[DECIDIDO]** Tela de Status nova (0.75), no espírito da ficha do **PoE 2**: abas **TUDO**, **OFENSIVA** e **DEFENSIVA**, e **nada rola**: a tela escolhe a maior letra em que tudo cabe (`fit()` em `src/ui/StatusPanel.js`).
   - **[DECIDIDO]** Visual que mistura **medieval e cyberpunk**: o fundo é uma floresta com pedras que vai virando fiação e máquina da esquerda para a direita (`buildTwoWorlds` em `planes.js`, `src/ui/StatusArt.js`, `css/status.css`). As molduras acompanham: pedra e dourado à esquerda, neon à direita.
   - **[DECIDIDO]** O que FOR, DES e INT dão **não** fica escrito na tela: aparece num balão ao tocar ou passar por cima (mouse ou controle).
   - A regra "identificar, equipar e craftar só na base" está valendo. Para testar, a partida tem um botão BASE que sai na hora.
   - O baú guarda equipamentos. **[DECIDIDO]** Pedras também vão para o baú, numa aba por tier (ver `03-modos-fases-e-pedras.md`). **[PENDENTE]** Se as moedas também vão, porque quem morre perde o que carregava.
   - No código: `src/scenes/CampScene.js`, `src/title/CampScreen.js`, `src/title/TrainingScreen.js`, `src/systems/DamageMeter.js`, `src/systems/StashSystem.js`.
5. **Escolha da fase:** modo, fase, dificuldade e pedra (ver parte 3).
   - **[DECIDIDO]** Nada de grade de números. Cada fase é uma **imagem viva grande**, como na tela inicial, com a descrição do lugar e a mensagenzinha da história. Escolhe passando uma por uma, como no Need for Speed.
   - **[DECIDIDO]** Sobrevivência usa a mesma tela. Chefe também, mostrando o cenário dele **com o chefe lá dentro**. Chefes não têm fase nem tier fixos; a dificuldade dos Ubers fica para depois.
   - **[DECIDIDO]** O Infinito não tem escolha por imagem: entra direto no jogo, num mapa infinito como o do PoE (Delve), com caminhos de labirinto, e a pessoa escolhe a direção lá dentro.
   - **[TESTE]** Lugares, nomes e textos do Claude: 1 Vale dos Túmulos, 2 Fortaleza do Ocaso, 3 Mata Queimada; chefe 1, O Coveiro. Os que ainda não existem mostram névoa. Setas, arrastar o dedo ou a régua embaixo trocam de lugar.
   - Abertas: fases 1 a 3 (o botão TESTE abre todas). Só o modo FASE entra, e ainda na arena, mudando o nível. TEMPO, CHEFE e INFINITO dizem EM BREVE.
   - **[DECIDIDO]** Os queijinhos são uma piada nossa para os **níveis altos**, e não para o começo. **[TESTE]** Por isso a Vila de Orvalho foi da fase 1 para a 21, onde a história começa a ficar cômica. No código: `src/title/StageScreen.js` e `src/config/stages.js`.
   - **[DECIDIDO]** Seleção de personagem também séria: saíram os queijos e a vila; entraram o castelo e uns espectros de armadura **[TESTE]**.
6. **Partida**, e volta para a base com o que conseguiu.

## O que se faz em cada lugar

| Ação | Na base | Na partida |
|---|---|---|
| Equipar e trocar itens | sim | não |
| Craftar | sim | não |
| Identificar (mágico ou acima) | sim | só no modo Sobrevivência |
| Abrir a mochila e jogar item fora | sim | sim |
| Pôr ponto na árvore | sim | sim, ao ganhar nível |

Tudo **[DECIDIDO]**. O motivo da árvore na partida: um ponto na hora certa pode salvar o jogador.

- **[TESTE]** Suportes também só trocam na base.
- **[PENDENTE]** Se na partida dá para devolver pontos da árvore ou só colocar novos (sugestão do Claude: só colocar).

## Morte e salvamento

- **[DECIDIDO]** Terminou a fase: leva tudo para a base.
- **[DECIDIDO]** Morreu de vez: perde o personagem e o que carregava. O baú da base fica. **Feito (0.85):** vale em toda fase; só a arena de teste não apaga. `SaveSystem.bury` guarda uma cópia escondida do último que caiu (`fallen`), para o caso de um engano.
- **[DECIDIDO]** (0.85) Caiu: tela **CONTINUE?** como nos jogos antigos, com ele no chão e **10 segundos**. Quem tem a moeda Continue escolhe se usa (Backup e Reboot viraram vidas extras e vão sozinhas, ver `05`); quem não tem aperta o botão para a contagem andar mais rápido até o GAME OVER. Chegou a zero, acabou. (`src/title/ContinueScreen.js`)
- **[DECIDIDO]** Se o jogo fechar no meio da fase, volta de onde parou.
- **[TESTE]** Salvar o tempo todo, com vida e inimigos como estavam, para ninguém fechar o jogo fugindo da morte.

## Tela de habilidades

- **[DECIDIDO]** Ideia do Carlos, feita na 0.29: o jogador **seleciona a habilidade**, vê a **descrição completa** e os **encaixes**, e **embaixo o bonequinho** usa a habilidade **no vento**, com os efeitos de quem acertou alguém.
- **[DECIDIDO]** Vale para **todos os personagens**, e **cada um tem o seu tema de fundo**. O do **Combatente** é um cenário de guerra: Primeira Guerra Mundial misturada com a Idade Média.
- **[PENDENTE]** Nome novo para as gemas/suportes: o Carlos vai mudar. Por enquanto a tela diz **ENCAIXE**.
- **[TESTE]** A habilidade selecionada é a que está em uso. Cada uma guarda os seus 2 encaixes, e só aparece para escolher o que serve nela.
- Código: `src/title/SkillScreen.js`, `skillDemo.js` (demonstrações), `warfront` em `planes.js` (fundo), `src/config/skills.js` (fichas).
