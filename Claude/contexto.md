# Contexto do projeto (mantido pelo Claude)

Registro do que foi feito. Novas atualizações entram no fim do arquivo.

**Conversa nova? Comece por `Claude/retomada.md`.**

## Visão geral

ARPG para celular em Phaser 4.3.0 (CDN), JavaScript em módulos, sem build.

- `src/config/`: números do jogo (mapa, jogador, inimigos, habilidades, vida)
- `src/entities/`: Player, Enemy, Projectile, Health
- `src/systems/`: mapa, câmera, entrada, inimigos, habilidades, combate, vida do jogador
- `src/skills/`: comportamento de cada tipo de habilidade
- `src/ui/`: joystick, toque de habilidades, barra de vida
- `src/scenes/`: Menu, Game, UI, GameOver

## Regras a preservar

- **Toda publicação sobe o número em `src/config/version.js`** (0.1, 0.2 ... 0.9, 0.10). Vale para quem publicar, Claude ou GPT. O Carlos usa esse número para saber que chegou versão nova.
- Não recriar o projeto nem mudar a estrutura existente.
- Joystick analógico com velocidade variável e câmera atual.
- Habilidades começam desligadas; um toque liga todas, outro desliga. Sem botão. Toque do joystick não conta.
- Implementação atual do toque: só toque curto na metade direita (a esquerda é do joystick).

## Atualização 1: base existente (antes do Claude)

Movimento em 8 direções, joystick flutuante, câmera que segue o jogador, mapa 2400x2400 com paredes.

## Atualização 2: inimigo e combate (28/12/2026, commit 2598abe)

- Inimigo que persegue, com HP e barra de vida; renasce após 2 s.
- Habilidade de projétil automática no inimigo mais próximo dentro do alcance.
- Ativação das habilidades por toque.
- Novo inimigo: entrada em `config/enemies.js`. Nova habilidade: `config/skills.js` e, se for outro tipo, um arquivo em `src/skills/` registrado no `SkillSystem`.

## Atualização 3: vida e morte (28/12/2026, commit 8b09366)

- 100 HP com barra na interface; dano de contato 10; 0,8 s de invulnerabilidade com efeito visual.
- Game Over com botão Reiniciar.
- Preparado para vidas extras (`extraLives`) e Continue (`revive()`).

## Pendências

- Inimigo anda em linha reta e pode ficar preso em paredes.
- Perda definitiva de personagem, equipamentos e itens: só quando houver baú e progressão roguelite.
- Inventário, equipamentos e árvore passiva ainda não implementados.

## Testes

Testado em navegador com toque simulado (dano, morte, três reinícios, joystick e toque), não em celular real pelo Claude.

## Atualização 4: CONTEXT.md (28/12/2026)

- Criado `CONTEXT.md` na raiz a partir do `claude.txt`, separando regras, implementado, não implementado, valores e pendências, com análise da arquitetura.
- Nenhum código do jogo alterado. A referência principal passa a ser o `CONTEXT.md`.

## Atualização 5: atributos e recursos (28/12/2026)

- Novos: `src/config/attributes.js`, `src/entities/PlayerStats.js`. Alterados: `Player.js`, `PlayerLifeSystem.js`, `config/health.js`.
- Vida do jogador passou de 100 para 50. Detalhes no `CONTEXT.md`.

## Atualização 6: barra de mana (28/12/2026)

- Barra azul abaixo da vida, sem uso por enquanto. Alterados: `ui/HealthBar.js`, `scenes/UIScene.js`; o aviso de habilidades desceu um pouco.

## Atualização 7: estrutura de Defesa (28/12/2026)

- Calculada, limite (20%) e efetiva em `PlayerStats`, com redução por nível. Sem ligação com o combate.

## Atualização 8: Força e Defesa (28/12/2026)

- Cada 10 de Força passa a dar +0,2 de Defesa (antes 0,1).

## Atualização 9: estrutura de Evasão geral (28/12/2026)

- Calculada, limite (20%, teto 50%) e efetiva. Sem ligação com o combate.
- Removido `s.png`, captura de teste enviada por engano na atualização 5.

## Atualização 10: categorias de Evasão (28/12/2026)

- Corpo a corpo, projéteis e área somadas à geral. Sem esquiva no combate.

## Atualização 11: nerf da Evasão específica (28/12/2026)

- Limite das categorias: 75% para 60%. Total (geral + categoria) com teto básico de 80%, até 100% com efeitos especiais.

## Atualização 12: Resistências (28/12/2026)

- Cinco resistências com calculada, limite (60%, absoluto 90%) e efetiva. Sem ligação com o combate.

## Atualização 13: cálculo do Escudo de Vida (28/12/2026)

- Flat, % aumentado e máximo separados. Sem recarga nem absorção.

## Atualização 14: recarga do Escudo de Vida (28/12/2026)

- Espera de 5 s e recuperação contínua de 10%/s. Novos: `config/energyShield.js`, `systems/EnergyShieldSystem.js`.

## Atualização 15: barra do Escudo de Vida (28/12/2026)

- Faixa azul em volta da vida. Parâmetro de teste `?ev=100`. Ainda sem absorção de dano.

## Atualização 16: regeneração de Vida e Mana (28/12/2026)

- Pulsos com velocidade. Novos: `config/regeneration.js`, `systems/RegenerationSystem.js`.

## Atualização 17: correções de interface (29/12/2026)

- Quebras de linha, botões do topo em tela estreita e rolagem no Status. Arquivos: `scenes/UIScene.js`, `ui/StatusPanel.js`, `ui/PassiveTreePanel.js`. Detalhes no `CONTEXT.md`.

## Atualização 18: árvore de passivas de teste aprovada (30/12/2026)

- Árvore com 481 nós, aceita pelo Carlos, em `teste-arvore/` (**não integrada ao jogo**). Regras em `teste-arvore/LEIA.md`, que valem sobre o `CONTEXT.md`.
- Atributos: centro, 6 caminhos e 3 anéis hexagonais. Galhos distribuídos por setor e faixa; até a média são 2, 3, 4 ou 5 pequenas, de dentro para fora.
- 6 trilhas ligam hexágonos vizinhos, sem atalho de preço.
- Página de teste `teste-arvore/index.html`: zoom, arrastar, ativar nós ligados, remover, escolher atributo, soma e neon por atributo.
- Arquivos: `gerar_dados.py`, `ramos.py`, `render.py`, `modelo.html`, `pagina.py`.
- Pendente: bônus das passivas pequenas e médias, pontos por nível e integração ao jogo.

## Atualização 19: junção da fundação de XP/drops (30/12/2026)

- Conflito do pull request nº 4 resolvido: cálculos do PR + módulos preparados da `main`. Tudo desligado, sem efeito no jogo. Detalhes no `CONTEXT.md`, seção 19.

## Atualização 20: decisões da conversa de 30/12/2026

- Criada a pasta `Claude/decisoes/`, com as decisões do Carlos separadas por assunto, o plano em etapas e as pendências. Aviso no topo do `CONTEXT.md` e do `GDD_SYSTEMS_FOUNDATION.md`.
- Só texto: nenhum arquivo do jogo mudou.

## Atualização 21: tela de Status refeita (30/12/2026)

- Pedido do Carlos: Status parecido com a árvore de passivas, porque estava ruim de ler.
- `src/ui/StatusPanel.js` agora é HTML sobre o jogo, dentro de `#game` (funciona em tela cheia). Motivo: o canvas usa a resolução em pixels de CSS e o celular estica, deixando texto pequeno borrado. Estilos no fim de `css/style.css`.
- Mesmas cores da árvore, letra de 13 a 17 px (antes 11 e 12), rolagem com o dedo e três abas: Resumo, Ofensiva e Defensiva. Todos os dados anteriores continuam.
- Só visual: nenhuma conta ou regra mudou.
- Testado no Chrome com toque simulado (800x360 e 360x740): abrir, abas, rolagem, fechar sem ligar habilidades e reiniciar a partida. Falta validar no celular do Carlos.

## Atualização 22: HUD da partida refeito (30/12/2026)

- Pedido do Carlos: melhorar barras, Escudo, poções, botão de movimento e menus, com poções em forma de seringa.
- Novo `src/ui/Hud.js` (HTML sobre o jogo, como o Status; estilos em `css/style.css`). Substitui `HealthBar.js`, `ShieldBar.js` e `PotionButtons.js`, que foram removidos, e os botões que ficavam em `UIScene.js`.
- Seringas em SVG: cheia = pronta, o êmbolo desce enquanto cura e o líquido volta na recarga. O Escudo continua como faixa azul em volta da Vida.
- O HUD some quando a árvore, a escolha de mobilidade ou o Game Over abrem, porque esses são desenhados no canvas.
- Só visual: regras de poção, escudo e mobilidade não mudaram. ITENS continua desativado, e o botão de movimento ainda não executa o movimento.
- Testado no Chrome com toque simulado (800x360 e 360x740), inclusive poção com o joystick pressionado. Falta validar no celular do Carlos.

## Atualização 23: história registrada (30/12/2026)

- Nova `Claude/decisoes/07-historia.md`, com a história contada pelo Carlos e Orvalho como modelo de tom. Contém o segredo do Game Over: nada no jogo pode entregar antes.
- Só texto: nenhum arquivo do jogo mudou.

## Atualização 24: etapa 1, parte 1 — XP ligado (30/12/2026)

- **Já tem efeito no jogo.** Matar dá XP, o personagem sobe de nível e cada nível dá 1 ponto da árvore. Antes a árvore era de graça.
- HUD: nível ao lado da Vida, barra de XP embaixo, aviso de nível e número de pontos no botão PASSIVAS. Status mostra a experiência.
- Novo: `src/ui/ExperienceEffects.js`. Alterados: `GameScene`, `EnemySystem`, `Hud`, `PassiveTreePanel`, `StatusPanel`, `config/experience.js`, `config/features.js` (só `ExperienceSystem` ligado) e o teste.
- Valores de teste em `config/enemies.js`: 8 inimigos vivos (antes 1) e 30 de vida (antes 60).
- ZERAR devolve os pontos. Morrer volta ao nível 1, porque ainda não há salvamento.
- Falta: os três movimentos do nível 10. Até lá, o botão mostra EM BREVE e a escolha fica travada, por ser permanente.
- Testado no Chrome com toque simulado: subir lutando, gastar, limite de pontos, zerar, nível 100 e morte. Parado, o jogador morre em uns 5 s; correndo, passou de 45 s.

## Atualização 25: aviso de habilidades retirado (30/12/2026)

- O Carlos aprovou a parte 1 do XP e pediu para tirar o aviso "HABILIDADES LIGADAS/DESLIGADAS" da tela. O toque continua ligando e desligando. A explicação vai entrar na primeira fase.

## Atualização 26: etapa 1, parte 2 — mobilidade do nível 10 (30/12/2026)

- **Já tem efeito no jogo.** Rolamento, teletransporte e corrida funcionam. Detalhes na seção 12 do `CONTEXT.md`.
- Novos: `config/mobility.js`, `ui/MobilityPanel.js`, `ui/MobilityEffects.js`, `tests/mobility.test.js`. Alterados: `MobilitySystem`, `Player`, `PlayerLifeSystem`, `GameScene`, `UIScene`, `Hud`.
- Testado no Chrome com toque simulado (800x360 e 360x740) e com testes unitários. Falta o Carlos testar no celular.

## Atualização 27: Vida e Mana por nível (30/12/2026)

- **Já tem efeito no jogo.** +1 de Vida e +0,5 de Mana por nível (`STATS_PER_LEVEL` em `config/attributes.js`). O valor atual não sobe junto com o máximo, como já era a regra.
- Testes em `tests/player-stats.test.js`. Régua de base e extremo em `Claude/decisoes/08-numeros-e-armas.md`.

## Atualização 28: Defesa por Força volta a 0,1 (30/12/2026)

- **Já tem efeito no Status.** Cada 10 de FOR dá +0,1 de Defesa (era 0,2), por decisão do Carlos. A Defesa ainda não está ligada ao combate.

## 31/12/2026: dados dos itens no código

- Todas as bases (35 armas, 120 armaduras, 30 escudos, 13 anéis, 13 amuletos, 5 cintos), afixos, tiers, pesos, moedas e tipos de pedra viraram tabelas em `src/config/`. Fonte: `Claude/decisoes/`.
- Nada muda na tela: os sistemas de item e de drop seguem desligados.
- `phaseStones.js` passou a usar T1 a T20 com a regra 70/30; a tabela antiga, de 6 tiers, saiu.
- Próximo: gerador de itens; depois, a tela Itens.

## 31/12/2026: gerador de itens (parte 1)

- `src/items/generateItem.js`: recebe nível e tipo do monstro e % de raridade, e devolve o item completo. `force` fixa base, cor ou nível, para testes e para o botão que dá itens.
- `src/items/itemStats.js`: valores finais da peça (dano, velocidade, crítico, defesa, bloqueio, Aura), quais mudaram (azul no cartão) e o texto de cada afixo.
- `tests/item-generator.test.js`: mais de 400 mil itens sorteados com semente fixa; chances conferem com as combinadas.
- **[TESTE]** Nível para usar: o maior entre o da base e 80% do ilv do melhor afixo (T1 pede 56).
- Único ainda não existe: a promoção para em Raro.
- Ainda não ligado ao jogo. Próximo: tela Itens com 10 espaços, mochila e botão de teste.

## 31/12/2026: tela Itens (parte 2)

- `src/ui/ItemsPanel.js`, `src/ui/itemArt.js` (ícones e personagem em SVG, originais), `css/items.css`; botão ITENS do HUD ligado.
- `InventorySystem` (20 espaços) e `EquipmentSystem` (10 espaços, requisitos, troca sem perder item) funcionando, com `tests/inventory.test.js`.
- Botões TESTE: escolhem o nível do monstro e dão itens. Saem quando os monstros soltarem itens.
- **Os bônus do equipamento ainda não chegam ao personagem**: é a parte 3. Itens somem ao morrer ou recarregar, porque não há salvamento.
- Testado no Chrome com toque simulado, 800x360 e 360x740, sem erros. Falta o celular do Carlos.

## 31/12/2026: árvore de passivas refeita

- Pedido do Carlos: refazer a tela feita pelo GPT, com zoom de dois dedos. Dados da árvore (`passiveTreeData.js`) não mudaram.
- `src/systems/PassiveTree.js`: regras sem desenho (caminho mais curto, ativar, trocar, remover, somar), com `tests/passive-tree.test.js`.
- `src/ui/PassiveTreePanel.js` e `css/tree.css`: canvas próprio e botões em HTML, na resolução do celular. Pinça, arrasto com deslize, limite para não se perder, cartão do nó.
- Tocar num nó longe mostra o caminho e o custo, e ativa tudo de uma vez.
- O desenho parado é agrupado e só refeito quando a árvore muda.
- As passivas pequenas e médias ainda não têm bônus: o cartão avisa. ZERAR é grátis até a moeda Desfazer entrar.
- Testado no Chrome com toque simulado (800x360 e 360x740), sem erros. Falta o celular do Carlos.

## 31/12/2026: o item vale de verdade (parte 3)

- `src/items/itemModifiers.js` traduz os mods do item para o personagem; `EquipmentSystem.refresh()` aplica, e desliga o item que perdeu o requisito.
- `AttackSystem.js`: conta do dano (base + flat, increased, more, crítico, dobrado), duas armas alternando, projéteis e perfurar. `DefenseSystem.js`: ordem oficial das defesas, agora com Bloqueio.
- Ataque básico no lugar do tiro fixo (`config/attack.js`): espada e faca cortam em arco, pistola e rifle atiram, varinha e cajado lançam uma magia de teste. Começa com uma Garrucha.
- Regeneração de Vida e de Mana com relógios separados; efeito de poção, velocidade de movimento e ganhos ao acertar e ao matar funcionando.
- **[TESTE]** Magia de teste: dano próprio que cresce com o nível do personagem, 5% de crítico. Cada nível de habilidade dado por item: 10% a mais.
- Botão TESTE "Arena nv": muda o nível dos monstros e dos itens dados.
- Continua a proteção de 0,8 s depois de levar dano. Não têm efeito ainda: raridade (nada cai), Aura, presença e bônus das criaturas.
- `tests/equipment-stats.test.js`. Testado no Chrome, sem erros.

## 31/12/2026: monstro solta item

- `DropGenerator.js` (quantos, categoria, o quê), `GroundItemSystem.js` (chão), `CurrencySystem.js` (bolsa de moedas e pedras), botão PEGAR no HUD e aba MOEDAS na tela Itens. Saiu o `DropGenerationPipeline.js`, que era só estrutura.
- Suporte cai com peso desde a 0.26 (`src/config/supports.js`).
- Botões TESTE na tela Itens: nível da arena, Drop x1/x10/x50 (começa em x10; o x1 é a regra real) e +5 itens.
- Moedas ainda não podem ser usadas: é a próxima etapa.
- `tests/drops.test.js`. Testado no Chrome, nas duas posições, sem erros.

## 31/12/2026: usar as moedas

- `src/items/crafting.js`: as 11 moedas de equipamento. Na tela Itens: tocar num item, MOEDAS, escolher e USAR. Precisa estar identificado.
- Desfazer é usada na árvore: remover um ponto ou trocar a escolha dele custa 1. O ZERAR grátis ficou só como teste.
- **[TESTE]** Vírus no item, 1/4 cada: nada; vira Raro com tudo novo; ganha um implícito tirado dos afixos daquele item; números entre 80% e 120%, podendo passar do limite. Depois trava.
- Ainda falta o Vírus em habilidade e aura, que não existem no jogo.
- TESTE: "+5 de tudo" dá 5 itens e 5 de cada moeda. O drop de teste começa em x50, porque com x10 o Carlos não viu nada cair.
- `tests/crafting.test.js`. Testado no Chrome, nas duas posições, sem erros.

## 31/12/2026: tela inicial em pixel 3D

- Título "Dimensões & Planos", seis planos vivos, o Errante e a ficha, com sons feitos por código. Ver `Claude/decisoes/12-cenarios-e-visual.md`.
- Testado no Chrome com toque simulado (800x360 e 360x740), sem erros. Falta ver o desempenho no celular do Carlos.


## 31/12/2026: música na tela inicial

- Tema do título tocando de longe, com repetição sem emenda, e a tela "TOQUE PARA LIGAR". Testado no Chrome nas duas posições, sem erros. Falta o Carlos ouvir no celular e aprovar volume e distância.

## 31/12/2026: tela de save e salvamento

- Depois da ficha vem a tela de save, cinza e muda. O Errante aparece andando, de frente (`PlaneRenderer.walkSheet`).
- O jogo agora salva sozinho: nível, XP, mochila, equipamento, moedas, árvore, mobilidade, vida, mana, tempo e abates. Grava a cada 5 s, ao abrir e fechar painel e ao sair do navegador. Inimigos e itens no chão não são salvos.
- O baú já existe no save (`chest`, um só para todos), mas ainda não tem tela.
- `tests/save.test.js`. Testado no Chrome nas duas posições: criar, recarregar, morrer, apagar, sem erros.

## 31/12/2026: seleção de personagem

- Tela pronta para o Carlos avaliar. `src/title/PixelScreen.js` virou a base comum das telas em pixel (save e seleção). O herói é desenhado uma vez por pose com `PlaneRenderer.heroSheet`.
- Testado no Chrome nas duas posições: as 5 habilidades, trocar de personagem, sombra que não entra e JOGAR, sem erros. Falta ver o desempenho no celular dele.

## 31/12/2026: base e escolha de fase

- O caminho do jogo agora é: título, save, personagem, base, fase, base. Morrer na arena oferece voltar à base ou tentar de novo.
- O painel de Status mostra a conta do DPS passo a passo (`attack.steps`), com teste que confere o resultado.
- Sumiu o botão "Arena nv" da tela Itens: o nível vem da fase escolhida.
- Testado no Chrome nas duas posições: todos os pontos, guardar e pegar do baú, oficina, entrar na fase, voltar e girar o celular, sem erros.

- Base refeita a pedido do Carlos: noite, luz só da fogueira, sem placas. Novo cenário de treino para o DPS.

- Seleção de personagem sem queijos: castelo e espectros. Orvalho foi para a fase 21 e a frase do Errante ficou séria.

- `sw.js`: o navegador agora confere se cada arquivo mudou, porque o Carlos via a versão antiga por até 10 minutos.

- Escolha de fase refeita: imagem viva, um lugar por vez, nos modos FASE, TEMPO e CHEFE. Cenários novos em `planes.js`: mata queimada e cripta com o Coveiro. Para criar um lugar: a cena em `buildStages` e o texto em `src/config/stages.js`.

- Corrigido: a imagem da fase e da seleção sumia quando o 3D ficava pronto antes do primeiro quadro (`PixelScreen.time` agora começa com valor). O corvo e o fantasma do cemitério ficaram sérios.

## 31/12/2026: HUD em pixel e barras de chefe

- HUD refeito em pixel, barra de quem está na mira, barra grande de chefe que se forma em 1 s (invencível) e vida em camadas para Uber.
- Corrigido: matar mágico, raro ou único quebrava o jogo (faltava a conta de modificadores no XP e o drop de chefe, 1 a 3).
- Testado no Chrome nas duas posições, sem erros.

- Jogo só deitado, HUD arrumado para os dois polegares, botão de habilidades, ícones e tela de Opções com volume. `TapToggle.js` saiu.

- Tela de tamanho dos botões nas Opções. Cada botão do HUD tem o próprio canvas para poder mudar de tamanho.

- Direcional sempre na velocidade cheia; botões do HUD com lugar fixo, cada um cresce sozinho.

- HUD: fila vida, mana, movimento e ataque no canto direito, PEGAR em cima. Telas ajustadas para altura baixa (barra do navegador aberta, uns 285 px). Corrigido o risco ao lado dos nomes no chão.

- Escudo azul em todos os chefes, com recarga igual à do jogador (`getShieldRecovery`). Chegada do chefe em 3 s.

- Tela cheia e deitada automáticas no celular, pausa ao virar em pé (sensor) e jogo instalável na tela inicial.

- App Android: `app/dimensoes-e-planos.apk` (fonte e `montar.sh` em `tools/app-android/`). É uma janela para o site: publicar no site atualiza o jogo; só refazer o APK se o app em si mudar, sempre com a mesma chave (fora do repositório, com o Carlos).

- Atualização dentro do jogo (`src/update/`, `sw.js`, `versao.json`): ao abrir, a cada 3 min e ao voltar para o app, procura versão nova. Só fora da luta aparece NOVA VERSÃO com BAIXAR E REINICIAR ou DEPOIS. Baixa só o que mudou, confere pelo sha do git e troca tudo de uma vez; o save não é tocado. **Publicar = push na `main`, nada mais.** Mudança só em documentos não avisa. Pasta nova usada pelo jogo precisa entrar em `isGameFile`. **Não criar `.nojekyll`**: quem preenche `versao.json` é o Jekyll do Pages.

- 0.1: começa a numeração. Aparece no canto de cima da tela inicial e no aviso de versão nova.

- 0.2: tela de Passivas refeita como mapa do céu em pixel. `src/ui/PassiveTreePanel.js` (toque, câmera, cartão), `src/ui/tree/sky.js` (fundo), `src/ui/tree/Raster.js` (pintura ponto a ponto), `src/config/constellations.js` (54 figuras). Os dados e as regras da árvore não mudaram.

- 0.3: centro da árvore vira o círculo da ascendência. `src/config/passiveTreeLayout.js` empurra os anéis 215 para fora sem mudar os dados; `src/config/ascendancies.js` tem o retrato e os 8 lugares. O retrato é um `<img>` atrás do canvas, visto por uma janela transparente (`Raster.open`). `node tools/arte/gravar.mjs` refaz os PNGs.

- 0.4: pintura do Carlos no círculo da ascendência. Os PNGs em pixel saíram do jogo; `tools/arte/gravar.mjs` refaz se precisar.

- 0.5: ascendência funcionando: `src/systems/Ascendancy.js` (regras, dentro de `tree.ascendancy`), salva em `hero.ascendancy`. Ainda sem efeito nos atributos. Para definir uma passiva: `name` e `text` em `src/config/ascendancies.js`.

- 0.6: primeira Keystone, Duas Espadas. Para criar outra: uma entrada em `KEYSTONES` (nó de origem, ângulo, distância, efeitos em texto e modificadores) e um desenho em `planets.js`. Mãos e requisitos ficam em `EquipmentSystem` (`getHands`, `canPair`, `getRequirements`).

- 0.7: Keystone Espada e Escudo (`shieldWithSword`). `planets.js` agora escolhe o desenho por `art`: `swords` ou `shield`.

- 0.8: Keystone Mente Sobre o Corpo (`damageFromMana`, em `DefenseSystem`). Keystone pode ter posição direta (`x`, `y`) e `opens`, que empurra galhos vizinhos.

- 0.11: Keystone Bateria Arcana (`shieldToMana`, em `PlayerStats.calculate`).

- 0.14: Keystone Escudo da Fé (`FaithShieldSystem`, `getShieldLimit`) e fim da proteção de 0,8 s depois de levar dano (`PlayerLifeSystem`).

- 0.15: Keystone Valsa dos Mortos (`GhostShroudSystem`, `GhostEffects`). Mudanças na forma da árvore ficam em `src/config/passiveTreeEdits.js`; `passiveTreeData.js` continua sendo o original. O Arco mudou de lugar e cresceu.

- 0.16: o Arco foi para a quina do DES (c2-9), à direita do Lobo. O Corvo voltou ao lugar original.

- 0.17: Keystone Corpo de Aço (`evasionToDefense`, em `PlayerStats.calculate`).
- 0.18: Keystone Intocável, a primeira com escolha (`options` em `keystones.js`, `isWaiting` em `PassiveTree.js`).
- 0.19: Titã, ramificação elemental em cima do INT (`src/config/titan.js`, `src/ui/tree/elements.js`). O céu agora cresce com a árvore (`TREE_LAYOUT.bounds`).
- 0.20: nomes das constelações só ao tocar; letreiros das regiões só de longe.
- Começou a etapa das passivas: o Carlos olha as suportes do PoE 1 uma por uma, de Força primeiro (`Claude/suportes-poe1.md`).
- Terminada a triagem das 224 suportes do PoE 1. O que ficou está em `Claude/passivas-e-suportes-escolhidas.md`. Próximo: lugar e números de cada passiva na árvore.
- 0.21: as 74 passivas médias distribuídas (`src/config/mediumPassives.js`, mapa em `Claude/mapa-passivas.md`). `PlayerStats.product` faz os "% mais". Verde no cartão funciona, cinza ainda não.
- 0.22: dano em passiva média é sempre "% mais" (more).
- 0.23: ligadas 7 médias que só faltavam código: Golpes em Série, Terceiro Rugido, Cara a Cara, Eco, Esmagador, Concentrar e Expandir. Sequência de golpes em `AttackSystem.getBeat`. Hoje só o golpe corpo a corpo conta como área.
- 0.24 [DECIDIDO, Carlos]: Multistrike e Echo têm lógicas diferentes. Golpes em Série: andando só ataca mais rápido; as repetições só saem PARADO, e os 30% a menos valem só nelas. Eco: trava o personagem até a repetição da magia sair.
- 0.25 [DECIDIDO, Carlos]: os 30% a menos de Golpes em Série valem em todos os golpes, andando ou parado, como no PoE (substitui a regra da 0.24). Parado dá uns 15% a mais de dano por segundo; andando, 5% a menos.
- 0.26: as 30 suportes no jogo, com peso, 2 espaços e aba SUPORTES. 19 funcionam. `SupportSystem` (espaços), `AttackSystem.applySupports` (parte parada), `SupportEffects` (o que acontece na luta), `SupportArt` (desenho provisório). Detalhes em `Claude/suportes-no-jogo.md`.
- 0.27 [DECIDIDO, Carlos]: suportes só caem a partir da fase 5.
- 0.28 [DECIDIDO, Carlos]: Lâmina em Brasa, Pena Gelada e Palavra Elétrica (15% de dano extra) viraram globais. Ele pensa nos mods como globais. Combatente em criação: 2 das 4 habilidades fechadas em `decisoes/02`, nada no jogo ainda.
- 0.29: tela de habilidades na base (estandarte), com o cenário de guerra do Combatente; seleção de personagem com a classe e as 3 habilidades novas. As habilidades são ficha e demonstração: **na luta ainda vale o ataque básico**, usando os encaixes da habilidade selecionada. Próximo: pôr as 3 para funcionar na luta (Strike, conversão, alvos diferentes, Mana).
- 0.30: escolha da habilidade inicial no nível 1, pontos de habilidade e níveis (`SupportSystem.learn/forget`). Estandarte brilha quando há ponto.
- 0.31: as 3 habilidades do Combatente funcionam na luta. `AttackSystem.getSkill/applySkill/pay`, `SupportEffects.openRing/split`, golpe de alvo único em `CombatSystem.swing`. 21 suportes valendo (Pacto de Sangue e Inspiração entraram com o custo de Mana). `strikeRange` já é lido, falta a passiva pequena.
- 0.32: ascendência com 2 pontos e 4 medalhões soltos, em cinza até a conquista. Desenhos em `src/ui/tree/medallions.js` (whirl, flame, eye, quake). Efeitos no jogo ainda pendentes.
- 0.33: ascendência do Combatente na luta (`armamentFit` em EquipmentSystem/AttackSystem, `hitRecharge` em MobilitySystem.recharge, `terrainCollision` em CombatSystem.land); moedas Reboot, Backup e Continue com `src/title/DeathScreen.js` (GameOverScene saiu).
- 0.34: Irmãos de Combate (`comrade`): `src/systems/TwinSystem.js` (dados, sem desenho: atributos pela metade, itens, habilidade, salvar, reviver) e `src/systems/TwinFighter.js` (corpo na luta, com ataque, vida e efeitos próprios; `chooseMove` é a cabeça). `EnemySystem.allies`/`getTarget` diz quem o monstro ataca.
- 0.35: desenhos novos dos medalhões em `medallions.js` (arms, dash, shell, twins), feitos de traços grossos (`shape`/`body`). O cinza é calculado uma vez por tamanho.
- 0.36: raio de visão (`config/vision.js`, `systems/Vision.js`): monstros dormem, acordam, entram em alerta com hit e desistem no teto.
- 0.39: ataque básico fraco (`BASIC_SHARE`, `AttackSystem.isBasic`), pontos de ascendência ganhos (`Ascendancy.points/max/grant`, salvo em `ascendancyPoints`), nome do personagem (`src/title/NameBox.js`, `slot.name`). A ficha do Combatente está pronta; o Carlos vai mexer no corpo dele depois.
- 0.40: as 279 passivas pequenas (`src/config/smallPassives.js`), 244 valendo. Desenho da árvore mudado em `passiveTreeEdits.js` (`remove`, `together`). Atributos novos em AttackSystem: `attackDamage`, `gunDamage`, `elementalDamage`, `areaDamage`, `areaSize`, `totemDamage`; em PlayerStats, `moreAura`. Mapa gerado por `tools/mapa-passivas.mjs`.
- 0.42: busca na árvore (`src/ui/tree/search.js`, `PassiveTreePanel.openSearch/runSearch/drawFound`). Passiva nova entra na busca sozinha, pela descrição.
- **Árvore 1.0 pronta** (decretada pelo Carlos, jogo na 0.44).
- 0.45: ícones em pixel de 32 × 32 feitos por código em `src/ui/icons` (`paint.js` o pincel, `coins.js`, `books.js`, `stones.js`, `index.js`). `tools/arte-icones/folha.mjs` monta a folha para conferir.
- 0.46: desenho dos 216 itens: `weapons.js`, `shields.js`, `jewels.js` (por nome) e `armour.js` (por tema; `theme` na base). Item novo precisa de desenho, e o teste `tests/icons.test.js` cobra.
- 0.47: tela de equipar nova. `src/systems/equipPreview.js` (`previewEquip` simula a troca sem mexer em nada; `getSheet` é a ficha completa; `diffSheets` diz o que ganha ou perde), `src/ui/itemCompare.js` (linhas de um item contra o outro), `src/ui/HeroFigure.js` (personagem 3D vivo) e `src/title/heroGrip.js` (desenho do item vira objeto com volume; pose por tipo de arma em `POSES`). O irmão troca só o vermelho por azul (`tint` em `planes.js`). Arma nova já aparece na mão pelo desenho dela.
- 0.48: arma de fogo apontada para a frente (rifle na altura do ombro com as duas mãos, pistola com o braço à frente) e giro do personagem arrastando o dedo (`HeroFigure`, `PlaneRenderer.face`). `view` em `heroGrip.js` é o lado em que cada arma aparece melhor; trocar de arma volta para ele.
- 0.49: rosto do Combatente no capuz, tirado da arte da ascendência (`src/title/heroFace.js`: um desenho de letras, cada letra um cubinho). Vale em todas as telas que usam o boneco. Personagem novo: outro desenho.
- 0.50: capuz aberto em arco (`buildHood` em `heroFace.js`) com o rosto no fundo, na sombra, e cicatriz cortando o olho (letra `X`).
- 0.51: pedras, parte 1. Cada pedra é uma peça (`makeStone`, com `rarity` e `affixes` já reservados), não empilha mais. `PhaseStoneSystem` (20 no personagem, combinar) e `StoneStash` (baú por tier, `save.data.stones`) em `src/systems/PhaseStoneSystem.js`; aba PEDRAS em `ItemsPanel` (equipar, baú, oficina, fase). Pedra antiga da bolsa é convertida ao carregar.
- 0.52: encaixe de pedra na escolha de fase. `src/title/StoneSocket.js` (desenho, lista e toque) e `STONE_SOCKETS` em `phaseStones.js` (pedra, cor e formato por modo). A pedra sai do personagem ao entrar (`CampScene.openStages`), e o nível vai em `stage.level`; `stage.stone` guarda a pedra para os mods.
- 0.53: mods da Pedra de Fase (`src/config/stoneMods.js` = tabela; `src/items/stoneMods.js` = sorteio, textos, pagamento, moedas e Vírus; `craft`/`canCraft` desviam para lá quando `kind` é `stone`). Pedra cai Normal, Mágica ou Rara. T21 só pelo Vírus (`STONE_TOP_TIER`), nível até 101. No chão, equipamento mostra categoria e tier da base (`getBaseTier`, T1 é a melhor).
- 0.54: a fase obedece a pedra. `src/systems/StageMods.js`: `StageMods` (monstro em `applyToMonster`, personagem em `getPlayerModifiers`, drop em `getDropBonus`), `rollMonsterHit` (golpe em partes por tipo, com crítico) e `StageDebuffs` (Defesa quebrada, mancar). `receiveHit` aceita `parts` e `penetration`; `rollHit` recebe o monstro (resistência, proteção contra crítico). Vírus novo dos itens em `src/items/crafting.js`, com `src/config/items/virusImplicits.js`. +1 projétil de arma virou local (`getWeaponStat`). Sem efeito até existirem: Projéteis, Ricochete e Área (nenhum monstro atira ou bate em área), Imparáveis (não há lentidão). Testes: `tests/stage-mods.test.js`.
- 0.56 a 0.59: modificadores dos monstros e crítico novo. Ver "No jogo" em `Claude/modificadores-dos-monstros.md`. O monstro usa a ficha do personagem (`PlayerStats` dentro de `StageMods.applyToMonster`), e `Enemy.refresh` troca a ficha no meio da luta. `Health.ceiling` limita a cura; `pace` em poção, movimento e habilidade muda a velocidade da recarga. Crítico em `src/ui/CriticalArt.js`, sem número de dano, com `settings.criticals`.
- 0.60: filtro de itens do chão (`src/config/itemFilter.js` = fileiras; `src/items/itemFilter.js`; `src/title/FilterScreen.js`), guardado em `settings.hidden`.
- 0.61: teste do controle de videogame (`src/systems/Gamepad.js`, `src/title/GamepadScreen.js`, `settings.pad`).
- 0.63: controle de videogame no jogo inteiro (`src/systems/PadControl.js`, `src/ui/padHandlers.js`, `src/config/padActions.js`, `src/title/PadMapScreen.js`). Tela em pixel nova precisa de `getPadSpots()`; painel de HTML usa `DomPad`.
- **0.67, a primeira fase:** praia sorteada de ponta a ponta, canibal armado e com pedra, chefe O Inchado, portão e saída. Base nova de monstros (ficha + crescimento por nível). Saíram o cemitério, a mata, a cripta e O Coveiro. O Bruto Cinzento não é mais carregado (as imagens continuam na pasta). Detalhes em `Claude/fases.md`.
- **0.68:** Combatente de corpo inteiro na luta e minimapa (toque ou R2). O Carlos jogou a 0.67 do zero: "Espetacular", e achou difícil sem saber montar build. Detalhes em `Claude/fases.md`.
- 0.87: **Piromante**. Regras em `src/config/afflictions.js` e `src/config/skills.js` (pyre, toggle, rows), luta em `Afflictions.js`, `FlameSkills.js` e `CombatSystem.ignite`, desenho em `src/ui/FlameArt.js` e `src/title/pyroBody.js`. `PlaneRenderer.who` diz qual personagem as telas desenham; a base e a partida põem o do registro. `SupportSystem.using` é a habilidade de ataque, `toggles` são as de ligar. Ascendência por personagem: `PassiveTree(data, personagem)`. Testes em `tests/piromante.test.js`.
- 0.88: a Língua de Fogo virou **FEIXE SOLAR** (o id continua `lingua`, por causa dos registros): cargas em `FlameSkills.charges`, regras em `BEAM`. Dano com o tempo fracionado a cada quadro (`soften(..., flow)`).
- 0.89 a 0.99: o Feixe Solar ganhou alcance por área, 50% de dano por carga e os suportes Feixe Espalhado, Prisma e Farol; o Manto Ardente começa em 7% da Vida.
- 0.100: tipo Anel e Anel Distante (`FlameSkills.placeRing`). O Manto não tem mais o tipo Magia (`AttackSystem.getFlame`).
- 0.101: PIRA com projéteis (`getPyreTargets` em `basicAttack.js`), ignição com `melt` (Combustão) e `spreads` (Queimada) em `Afflictions.js`. Constelação nova entra **por último** em `passiveTreeEdits.add`: é a ordem que dá o nome. Depois, rodar `tools/mapa-passivas.mjs`.
- 0.102: Equilíbrio (`Afflictions.unbalance`, `getWeakened`) e Foco Elemental (`noAilments`).
- 02/01/2027: **troca de conversa**, a pedido do Carlos. Resumo em `Claude/retomada.md`; ferramentas de teste guardadas em `tools/testes/`.
