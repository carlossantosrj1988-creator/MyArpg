# 12. Cenários e visual

**[DECIDIDO]** Com as lógicas gerais funcionando, o trabalho agora segue por **cenários**, um de cada vez e já com o visual. Ordem: título e tela inicial primeiro.

## Nome do jogo

- **[DECIDIDO]** **Dimensões & Planos**. Ideia do Carlos: paródia de Dungeons & Dragons, com os vários planos da história.
- **[TESTE]** Subtítulo: "Muitas dimensões. Nenhum plano."
- **[TESTE]** Os viajantes se chamam **Errantes**: os que vagam e os que erram. No lugar de "planeswalker", que é do Magic.
- O logo é próprio: não copia o dragão, as letras nem as cores do Dungeons & Dragons.

## Abertura

- **[DECIDIDO]** Estilo arcade: ficha, "INSIRA A FICHA" e crédito (`01-jogo-e-telas.md`).
- **[DECIDIDO]** Tela limpa, com o logo pequeno. A primeira versão ficou poluída.
- **[DECIDIDO]** Logo em **escada**: "Dimensões" em cima à esquerda, "&" no meio, "Planos" embaixo à direita. **Sem espada no &**, porque entrega a piada.
- **[DECIDIDO]** Vários planos aparecem na tela, simbolizando as fases. O Carlos pediu um **cemitério eterno**, um no clima de **Star Wars** e um no clima de **GTA** (tudo com desenho nosso).
- **[TESTE]** Seis janelas inclinadas, lado a lado: reino medieval, cemitério eterno, guerra espacial, cidade do crime, vila do queijo (Orvalho) e cidade neon. Os planos vão trocando.
- **[TESTE]** "DIMENSÕES" em pedra e "PLANOS" em neon falhando. O herói, pequeno, olha para as janelas. Ao tocar, a ficha cai, uma janela racha e puxa o herói para dentro.
- **[TESTE]** Mais tarde: planos por onde o jogador já passou aparecem destruídos.
- **[DECIDIDO]** "Dimensões & Planos" todo em estilo **cyberpunk, colorido e animado** (antes seria metade pedra, metade neon).

## Direção de arte: pixel 3D

- **[DECIDIDO]** O Carlos pediu cenário, animação e tudo em pixel com sensação de 3D, sem mudar as ideias. A tela inicial é o teste do estilo. Ele viu e gostou muito, inclusive do som.
- **[DECIDIDO]** Tudo original, feito por código. Nada de modelo pronto nem de imagem gerada por prompt.
- **Cenários vivos:** Three.js em baixa resolução, com contorno, trama e **poucas cores escolhidas por plano** (`palette` em `src/title/planes.js`).
- **Personagens e monstros [TESTE]:** modelo no Blender (`tools/blender`) transformado em desenhos em pixel, em 8 direções. O retrato da seleção e o boneco saem do mesmo modelo.
- Texto de item e número pequeno continuam nítidos, sem pixel.

## No código

- `src/title/`: `TitleScreen.js` (tempo, logo, ficha), `PlaneRenderer.js` (o passo do pixel), `planes.js` (os seis planos e o Errante), `pixelFont.js`, `arcadeSound.js`. `src/vendor/three.js` é a biblioteca, só com o que usamos.
- 20 quadros por segundo de propósito. O que não se mexe é juntado numa malha só, para não pesar.
- A ficha leva direto à arena até existir a seleção de personagem. Sem WebGL, a tela funciona sem os planos.

## Tela e som

- **[DECIDIDO]** O jogo é **só deitado**. No celular, **sempre em tela cheia**: o primeiro toque deita, enche a tela e liga o jogo (o navegador não deixa sem toque), e qualquer toque refaz se sair. Virou o celular em pé, a luta **pausa** e aparece o aviso; deitou, volta sozinha. **[TESTE]** Com a tela travada, quem percebe é o sensor; tocar no aviso continua assim mesmo, para quem joga de lado na cama. Instalado na tela inicial, já abre deitado e cheio (`manifest.webmanifest`, `src/ui/landscape.js`).
- **[DECIDIDO]** Música 8-bit, feita por código e composta para o jogo. Som **100% fritado** e **frenético**, no estilo de Vampire Survivors, só que **mais rápido**, com **contrastes**.
- **[DECIDIDO]** Cada lugar tem o **próprio estilo** de música.
- **[DECIDIDO]** Mesmo a música calma precisa dar a sensação de **batimento cardíaco pulsando**.
- **[TESTE]** O pulso é o fio que liga todas as músicas: acelera com o perigo e com a Vida baixa, e some um instante antes do boss.
- **[DECIDIDO]** Tela inicial: mistura da abertura de Star Wars com a orquestra da tela inicial de Path of Exile e, por baixo, a fritação de Vampire Survivors e rave. Melodia nossa, original.
- **[TESTE]** Primeira versão do tema: 172 bpm, 53 s, em `tools/musica/tema-titulo.js` (a versão de perto não está no jogo). Coração e coro, fanfarra com orquestra, um instante de silêncio, rave com a mesma melodia, e o coração sozinho no fim. Falta o Carlos ouvir e aprovar.
- **[DECIDIDO]** Na tela inicial a música toca baixinha e abafada, como se viesse de longe.
- **[DECIDIDO]** O Carlos ouviu no jogo e aprovou ("ficou top"). Pediu só um tiquinho a mais de volume: foi de 0,6 para 0,72.
- **[DECIDIDO]** Já no jogo: `src/title/TitleMusic.js` (volume em `VOLUME`) toca `assets/audio/titulo-longe.mp3`, feito com `tools/musica/longe.py`. A tela começa preta com "TOQUE PARA LIGAR"; o segundo toque é a ficha. A música some ao entrar no jogo.
- **[PENDENTE]** O Carlos vai mandar mais exemplos e referências.
- **[TESTE]** Cada plano com a sua música, que cresce com a quantidade de monstros e muda no boss. Tela preta com "TOQUE PARA LIGAR" antes da abertura, porque o navegador só libera som depois do primeiro toque.


## HUD em pixel

- **[DECIDIDO]** Vida e mana nossas pequenas. Itens, Status e Passivas são **ícones**, e há um ícone de **Opções** com volume.
- **[DECIDIDO]** Um **botão liga e desliga as habilidades**. **[TESTE]** Ele substitui o toque na tela, que saiu para não ligar sem querer.
- **[DECIDIDO]** Nas Opções dá para regular o **tamanho de cada botão**, porque cada mão é de um jeito. **[TESTE]** De 50% a 160%, um por um ou todos juntos, vendo os botões no lugar deles; **[DECIDIDO]** mudar um não mexe nos outros; eles só abrem espaço se ele encostar, e ao sair da tela tudo se junta (`src/title/ButtonsScreen.js`, `src/ui/hudLayout.js`).
- **[DECIDIDO]** O direcional só dá a **direção**: encostou, anda na velocidade cheia, esteja o dedo perto ou longe do centro. Saiu o andar devagar.
- **[TESTE]** Arrumação: polegar esquerdo anda, direito luta. **[DECIDIDO]** No canto direito, em fila: vida, mana, movimento e ataque, com PEGAR em cima do ataque. O alvo e o chefe ficam no alto, entre a vida e os ícones.
- **[TESTE]** Opções (`src/title/OptionsScreen.js`, `src/systems/Settings.js`): música, efeitos, avisos de combate, tela cheia e VOLTAR À BASE. Na base há a mesma engrenagem. A partida ainda não tem som nem música.

- **[DECIDIDO]** A partida usa a mesma arquitetura de pixel das telas: barras, botões e textos.
- **[TESTE]** Feito: vida, mana, nível, XP, menus, poções, movimento, pegar, joystick, nomes no chão e avisos de combate. O desenho é um canvas só (`src/ui/Hud.js`, sobre `src/title/PixelPen.js`), com botões invisíveis por cima. Textos soltos no mapa usam `src/ui/pixelText.js`.
- **[PENDENTE]** Ainda no visual antigo: painéis de Status, Itens e Movimento, e o Game Over. O Carlos já pediu Status e equipamentos; as Passivas vieram primeiro e estão prontas.

## Imagens gerais

O Carlos está explicando por partes (2027-01-01). **Nada no jogo até ele dizer que terminou.**

- **[DECIDIDO]** Cada item tem a **sua própria imagem**, conforme o que ele é. Exemplo dele: o cobertor tem a imagem de um cobertor. Hoje há um ícone por tipo; são 216 bases (`src/config/items/bases.js`).
- **[DECIDIDO]** As **moedas (currency)** também: cada uma com a **sua imagem**, conforme o que ela é. Hoje são um chip igual com um símbolo diferente.
- **[DECIDIDO]** **Pedras de fase:** são pedras mesmo, sem imitar nenhuma espécie (nada de ametista). A cada **tier** a pedra fica **diferente, mais bonita e mais brilhosa**, mostrando que é mais poderosa.
- **[DECIDIDO]** **Suportes:** cada um é um **livro**, com um desenho na capa que mostra o tipo do suporte. Cada suporte tem o **seu tipo de livro**: pode ser em holograma, rasgado etc.
- **[DECIDIDO]** **Nenhum item aparece no corpo** do personagem: o desenho dele fica intocado. A exceção são as **armas**.
- **[DECIDIDO]** A arma na mão aparece com o **desenho daquela arma**, não um genérico, e a **pose** segue o jeito de empunhar: espada de duas mãos tem pose de duas mãos; com duas facas aparecem as duas, uma em cada mão, e ele mexe cada mão com a sua.
- **[DECIDIDO]** Cada jeito de empunhar tem a **sua animação** (parado, andando, golpe), e cada **habilidade** também.
- **[DECIDIDO]** Referência: as **animações** do **Path of Exile 2**, mais limpas e atuais. O desenho é nosso.
- **[DECIDIDO]** **O acerto sai da animação, e quem manda na colisão é a habilidade.** Exemplo dele: no Ataque Duplo, a **arma tem que encostar no colisor do monstro** para contar o acerto; só aí saem o dano e o efeito. Por isso existem as regras de Strike. Projétil: a bala encosta; área: a área encosta.
  - **[DECIDIDO]** Se o monstro sair antes do contato, **o golpe erra**, como na maioria dos jogos e no PoE 2.
  - Hoje o golpe corpo a corpo acerta na hora em que começa, pela distância (62 px). Os monstros já batem pelo contato (`attackHitbox`).
  - **[DECIDIDO]** Strike acerta **só o alvo**, mesmo que a arma passe por dois: é para isso que existem Respingo, Ancestrais e o que mais acerta monstros próximos. A **velocidade de ataque** acelera a animação inteira, e o contato chega antes. O **alcance do golpe** faz a arma alcançar mais longe. Quem saiu do alcance do Strike antes do contato não leva.
- **[DECIDIDO]** O **escudo** aparece na mão.
- **[PENDENTE]** Arma de duas mãos com a de apoio (Ajuste de Armamento). Sugestão do Claude: a de apoio fica na cintura ou nas costas, porque só a primária ataca.
- **[PENDENTE]** Como a imagem se comporta em relação ao cenário: ele vai explicar.
- **[DECIDIDO]** Estilo **aprovado** pelo Carlos. Amostra mostrada ao Carlos (2027-01-01), fora do jogo: 15 moedas, 20 tiers de pedra e 6 livros, em pixel de 32 × 32 feito por código (`tools/arte-icones`). Ordem: moedas, pedras e livros no jogo; depois os 216 itens.
- **Feito (0.45 e 0.46):** 15 moedas, 80 pedras (20 tiers × 4 tipos, com plaquinha do tipo), 30 livros e os **216 itens**, todos com desenho próprio, na mochila, no baú, no equipado e no cartão. Roupas: 30 temas × 4 peças (`src/ui/icons/armour.js`). A arma na mão do personagem entrou na 0.47, só nas telas de itens; na luta é **[PENDENTE]**.
- **[DECIDIDO]** No **chão** o drop continua como está (losango e nome), sem o desenho do item.
- **[DECIDIDO]** **Tela de equipar:** sai o boneco genérico do meio e entra a **imagem do personagem**. Ali só muda **o que ele tem na mão**, para mostrar como ele fica usando aquele item. Ainda não fazer: o Carlos tem mais coisas para essa tela.
- **[DECIDIDO]** **Como se equipa** (ainda não fazer):
  1. Ao selecionar um item, a tela **mostra em quais espaços** ele pode entrar.
  2. A tela de equipar tem os **status completos** do personagem. Com o item selecionado, os atributos que mudariam ficam **piscando** com o valor novo.
  3. Se o espaço já tem item, aparece **o que cada um dá**, lado a lado.
  4. Cor do atributo: **verde** se ganha, **vermelho** se perde, **sem mudar de cor** se fica igual.
  - **[DECIDIDO]** Mostra **tudo** que vai mudar: a conta é do personagem inteiro, e não só do item.
  - **[DECIDIDO]** Como no PoE, **deixa equipar** mesmo que a troca tire o atributo que outro item pede. O outro item continua vestido, para de valer e fica **em vermelho**. (A regra de parar de valer já existe em `EquipmentSystem.isActive`; o vermelho entrou na 0.47.)
  - **[TESTE]** Com dois espaços possíveis (anel, faca), compara com o espaço tocado.
- **[DECIDIDO]** A arma de fogo é segurada apontada para a frente, pronta para atirar: essa pose é a base da animação de ataque. A pose da espada ficou aprovada. O personagem gira na tela de equipar arrastando o dedo (0.48).
- **[DECIDIDO]** O personagem tem rosto dentro do capuz, condizente com a imagem da ascendência dele; não fica mais o preto com olhos acesos (0.49).
- **[DECIDIDO]** Rosto do Combatente: fica no fundo do capuz e quase não aparece, tem uma cicatriz, e passa imponência. É um cara comum, mas que você olha e respeita (0.50).

## Crítico e efeitos de combate

- **[DECIDIDO]** (2027-01-01) **Os números de dano não aparecem na luta**, nem no crítico. **Feito (0.59).** A sala de treino continua mostrando.
- **[DECIDIDO]** No crítico, **a própria habilidade fica com uma animação melhor**, diferente para cada habilidade, e acontece algo animado mostrando que deu crítico. Estilo de cassino, pinball e Vampire Survivors.
- **[DECIDIDO]** Essas animações podem ser **desligadas nas opções**. Desligadas, aparece a animação normal da habilidade com um **sinal discreto** de crítico.
- **[DECIDIDO]** Por mais espalhafatosas que sejam, **não afetam o combate**: são só desenho.
- **[TESTE]** (Claude) O que isso quer dizer no código: não mudam área, dano nem tempo do golpe; não param nem aceleram o jogo; não piscam nem tremem a tela inteira; ficam por baixo das marcas de perigo; e, se tiver muito crítico junto, o excesso cai para o sinal discreto, para não travar o celular.
- **[DECIDIDO]** As animações de crítico são ligadas **ao personagem e às habilidades dele**. **Sem** letreiro de sequência, "jackpot" ou outro enfeite solto na tela (sugestão do Claude, recusada).
- **[DECIDIDO]** O personagem **não faz gesto diferente** no crítico. A habilidade é a mesma, com o mesmo movimento e o mesmo número de golpes: o que muda é o **desenho dela**, que fica mais extravagante, **sem mudar muito, para não confundir o jogo**.
  - Exemplo do Carlos: uma habilidade de dois cortes continua com os dois cortes; no crítico, o corte faz **jorrar sangue** do monstro atingido. A mesma ideia nas outras, sempre algo mais extravagante.
- **[DECIDIDO]** O corte pode ter **mais brilho e sair colorido**.
- Exemplos para as outras habilidades (**[TESTE]**, sugestão do Claude): pancada solta lascas e poeira; tiro espirra sangue pelas costas; fogo solta labareda; gelo estilhaça; raio salta pelo corpo do monstro. Quem não sangra solta outra coisa (caveira, osso; robô, parafuso).
- **No jogo desde a 0.59** (`src/ui/CriticalArt.js`), com a opção **CRÍTICO ANIMADO** em Opções. O golpe comum ganhou um respingo pequeno.

## Controle de videogame (ideia do Carlos, 2027-01-01)

- **[DECIDIDO]** O jogo vai aceitar controle Bluetooth, pareado com o celular, para jogar com a imagem na TV. O dele é no formato do PS4 (DualShock 4).
- **[DECIDIDO]** Em **Opções** dá para **trocar os botões** do controle.
- Os botões são pela **posição**, e não pela letra, porque cada controle dá um nome.
- **[DECIDIDO]** Botões (o Carlos aprovou a lista e mudou o ataque):

| Botão (PS4) | Na luta | Nos menus |
|---|---|---|
| Analógico esquerdo | andar | |
| X | pegar item | **aciona** o que está marcado |
| Bolinha | rolar, teleportar ou correr | **cancela** ou volta |
| **Quadrado** | **liga e desliga a habilidade** | |
| Triângulo | Itens | |
| L1 / R1 | poção de Vida / de Mana | |
| Options / Share | Opções / Status | |
| Touchpad (apertar) | Árvore de passivas | |
| Setinhas | | andam pelos botões |
| L2, R2, analógico direito | livres, para as habilidades que ainda vêm | |

- **[DECIDIDO]** Na **árvore de passivas**, quem anda pelos nós é a **setinha** (o cursor), e não o analógico.
  - **[DECIDIDO]** (0.85) O Carlos pediu mais flexível: ia para um lugar e caía em outro. A setinha agora respeita a direção, tem **diagonal**, e voltar leva ao nó de onde veio. **[TESTE]** O **analógico esquerdo** ganhou uma mira solta que gruda no nó mais perto.
- **[TESTE]** (Claude) A setinha pula de um nó para o vizinho; o analógico direito arrasta o mapa; L2 e R2 afastam e aproximam.
- **Feito (0.61): só o teste**, em Opções, CONTROLE. A tela pede um botão por vez, mostra o resultado e guarda em `settings.pad`. O botão **COPIAR** (ideia do Carlos) junta tudo em texto para ele colar na conversa. `src/title/GamepadScreen.js` e `src/systems/Gamepad.js`.
- O jogo dele é o **app** (WebView), e não o Chrome. Cuidado: a bolinha pode valer como "voltar" do Android, e `Jogo.java` manda o app para o fundo.
- O **touchpad não serve** de botão: no celular o Android faz dele um mouse (visto pelo Carlos no teste). Saiu do teste na 0.62. A Árvore foi para o L2.
- **Resultado do teste (2027-01-01), Moto G34, Android 15, no app:** controle `054c:09cc`, mapa `standard`, 17 botões, **treme: sim**. Os 14 botões e setinhas vieram **todos na ordem padrão**, e a **bolinha não tirou o jogo da tela**: não precisa refazer o APK.
  - Os eixos do analógico saíram trocados no texto por **falha do teste**, e não do controle: ele avançava com a volta do analógico ao centro (E0 -1 e logo E0 +0,81; E1 +1 e logo E1 -1). Os valores batem com o padrão (E0 e E1 no esquerdo, E2 e E3 no direito).
  - No código: com `mapping === 'standard'`, usar `STANDARD_PAD` e **ignorar os eixos salvos** em `settings.pad`. E o teste precisa esperar o analógico parar no meio.
- **Feito (0.63): o controle no jogo inteiro**, sem tremer (**[DECIDIDO]**: o Carlos não curte).
  - Luta: a tabela acima, com a Árvore no **L2** (sugestão do Claude). Em Opções, CONTROLE, dá para trocar os botões; quem já usava o botão fica com o antigo.
  - Menus: setinha ou analógico esquerdo andam, X aciona, bolinha volta, L1 e R1 trocam a aba ou a fase, analógico direito rola. O marcado tem um contorno piscando. Na base, a bolinha não sai, para ninguém sair sem querer.
  - Árvore: setinha anda pelos nós, X abre os botões do cartão e X de novo acende, analógico direito arrasta, L2 e R2 dão zoom, triângulo vai para VER TUDO, ZERAR e BUSCAR.
  - **[DECIDIDO]** (0.64) A **ascendência é um alvo só**: marca ela inteira, X entra, a setinha anda só entre as passivas dela, e a bolinha sai dela de volta para a árvore.
  - **[DECIDIDO]** (0.65) Na tela de itens, o **analógico direito** para os lados **gira o personagem**; para cima e para baixo, rola a lista.
  - **[DECIDIDO]** (0.66) Na **base (fogueira)**, o marcado não é uma caixa: o objeto ganha o **contorno no formato dele**, acende, e o **nome** aparece em cima. No toque, igual, no instante em que toca. `PlaneRenderer.outline()` e `shapes` em `planes.js`.
  - Usando o controle, os botões de menu somem e os outros diminuem, com o sinal do botão no canto. Tocou na tela, volta tudo. Se ele desligar no meio da luta, o jogo pausa com aviso.
  - Sem teclado, o nome do personagem novo sai ERRANTE. Digitar o nome e buscar na árvore ainda pedem o toque.
  - No código: `src/systems/PadControl.js` (leitura e quem recebe), `src/ui/padHandlers.js` (como anda em cada tipo de tela), `src/config/padActions.js`. Tela em pixel nova precisa de `getPadSpots()`.
- O Carlos pensou os layouts **como se jogasse num SNES**, com controle: manter telas em grade, com botões que se alcançam pela setinha.

## Cenário atrás de cada tela (0.78)

- **[DECIDIDO]** As telas de itens ganharam o mesmo tratamento do Status, com o PoE de referência. O **boneco fica em pé no lugar em que ele está**: na fogueira, o fundo é a fogueira; na praia, é a praia. O retrato do Status também mostra o lugar.
- **[DECIDIDO]** Cada tela tem o seu cenário, levemente animado nos detalhes. Os que o Carlos deixou para a imaginação do Claude são **[TESTE]**: **oficina** (forja acesa e bigorna de um lado, braço que solda do outro), **baú** (sala de tesouro e cofre redondo) e **opções** (engrenagens antigas que viram engrenagens de luz).
- Regra dos cenários: antigo à esquerda, máquina à direita, e **sérios**: nada neles entrega a história.
- Onde está: `src/title/places.js` (os lugares), `src/ui/PlaceArt.js` (liga e desliga atrás da tela), `css/items.css`. Cada cena diz o seu lugar em `place` (`GameScene` e `CampScene`). **Fase nova: criar o lugar dela em `places.js`.**
- Equipar no feitio do PoE: uma arma de cada lado, em cima e maiores, e um anel de cada lado, embaixo. A mochila inteira cabe sem rolar.
