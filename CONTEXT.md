# CONTEXT.md — PROJECT ARPG

Documento central de contexto e continuidade do projeto.

- Versão: 1.23 (29/12/2026)
- Status: desenvolvimento inicial
- Tipo: Action RPG Roguelite 2D
- Engine: Phaser 4 (4.3.0 via CDN) · JavaScript em módulos, sem build
- Plataforma de desenvolvimento e testes: Android / navegador mobile
- Repositório: https://github.com/carlossantosrj1988-creator/MyArpg
- Origem: consolida o `claude.txt` (versão 1.0). Histórico em `Claude/contexto.md`.

> **Decisões mais novas (30/12/2026):** leia primeiro [Claude/decisoes/00-LEIA-PRIMEIRO.md](Claude/decisoes/00-LEIA-PRIMEIRO.md). Onde este arquivo disser algo diferente (50 fases, 3 modos, 1 habilidade por personagem etc.), vale o que está lá.

Seções: 1 Projeto · 2 Regras aprovadas · 3 Implementado · 4 Não implementado · 5 Valores de referência · 6 Decisões pendentes · 7 Arquitetura · 8 Regras para o Claude

Documento complementar de design: [GDD_SYSTEMS_FOUNDATION.md](GDD_SYSTEMS_FOUNDATION.md) — fundação de progressão das fases, XP do personagem e monstros, geração de drops, raridade, Item Level, Pedras de Fase e decisões pendentes. O documento descreve regras de design; não significa que os sistemas estejam implementados.

---

## 1. Projeto

### Objetivo

Criar um Action RPG Roguelite que combine:

- A profundidade de progressão e construção de personagens de Path of Exile 1.
- O ritmo de combate e as partidas curtas de Vampire Survivors e Brotato.
- Liberdade de criação de builds.
- Habilidades com transformações mecânicas profundas.
- Risco real de morte e perda de progresso durante as jornadas.

Projeto pessoal, sem objetivo de distribuição comercial. A prioridade é um jogo funcional, com sistemas bem organizados e possibilidade de expansão. Evitar complexidade técnica desnecessária.

### Identidade

- Não transformar em um Vampire Survivors convencional.
- Não transformar em um Action RPG tradicional de habilidades manuais.
- Combinar: combate automático, movimentação e posicionamento, progressão profunda, builds complexas, habilidades exclusivas, suportes que transformam habilidades, partidas curtas e risco real de morte.
- A profundidade está na construção da build, não na quantidade de botões.

### Prioridade atual

Construir a estrutura definitiva dos sistemas fundamentais **antes de criar personagens**. Base modular, simples de manter e expandir.

---

## 2. Regras definidas e aprovadas

"Aprovado" é decisão de design. Não significa implementado (ver seções 3 e 4).

### Desenvolvimento

1. Construir e testar um sistema antes de adicionar outro.
2. Preservar o que já funciona, principalmente movimentação, joystick, câmera, combate e colisões.
3. Não recriar o projeto quando uma alteração localizada bastar.
4. Não concentrar as mecânicas em um único arquivo.
5. Manter sistemas independentes e reutilizáveis.
6. Funcionamento antes de apresentação visual.
7. Não implementar sistemas futuros antecipadamente sem necessidade.
8. Não substituir mecânicas aprovadas sem autorização.
9. Evitar dependências externas desnecessárias.
10. Manter compatibilidade com navegador Android.
11. Apresentar um plano antes de implementar mecânicas.

Alterar direto no GitHub sempre que possível. Se precisar entregar código manualmente, fornecer arquivos completos com os caminhos.

### Mapas e jornada

- Mapas compactos, duração desejada de cerca de 10 minutos.
- Objetivos: derrotar o chefe do mapa; sobreviver 10 minutos; eliminar todos os monstros raros; enfrentar chefes técnicos com mecânicas próprias.
- Itens do mapa só são consolidados após concluí-lo.
- Na morte definitiva, equipamentos e currencies carregados são perdidos.
- Itens no baú permanecem entre jornadas.

### Controles e movimentação

- Movimento em oito direções, joystick virtual analógico como controle principal.
- Velocidade variável: perto do centro anda devagar, na extremidade anda rápido. A inclinação define direção e intensidade. Não transformar em controle digital.
- A câmera acompanha o personagem. O jogo funciona em telas de celular.

### Habilidades

- Funcionam automaticamente, como em Vampire Survivors: sem botão por ataque e sem mira manual.
- Cada habilidade tem suas próprias regras.
- Começam desativadas quando o mapa inicia.
- Um toque na tela ativa todas as equipadas; outro desativa todas. Sem botão dedicado.
- Toques usados no joystick não contam.
- A movimentação continua normal durante o combate.

### Atributos e recursos

- Força, Destreza e Inteligência começam em 0. O jogo terá um nível de power spike pequeno, para ser simples.
- **Por nível (30/12/2026): +1 Vida e +0,5 Mana**, escalados pelos aumentos em %. No jogo.
- Vida máxima 50, Mana máxima 20; Escudo de Vida, Aura, Armadura (Defesa) e Evasão começam em 0.
- Flats virão de equipamentos e outras fontes no futuro; os bônus em % escalam esses valores (ideia próxima do PoE1).

| Atributo | A cada | Bônus |
|---|---|---|
| Força | 5 / 10 / 100 | +1 Vida / +0,1 Defesa / +1% limite máximo de Defesa |
| Destreza | 10 / 100 | +0,1% Evasão / +1 ponto no limite máximo de Evasão |
| Inteligência | 5 / 10 / 100 | +1 Mana / +1% Escudo de Vida / +1% Aura (aumenta a Aura máxima) |

### Defesa

> **Mudou em 31/12/2026, já no jogo:** Defesa e Evasão são um número que gera a % (`valor ÷ (valor + 10 × nível + 30)`), e 10 de FOR ou DES dão +1. As linhas abaixo que falam em % por atributo e em perda por nível não valem mais. A ordem das defesas está ligada ao combate, com o Bloqueio entre a Evasão e a Defesa (`systems/DefenseSystem.js`).

- Em %. Começa em 0; +0,1 a cada 10 de Força (100 de Força = 1%), igual à Evasão com Destreza.
- Limite máximo inicial de 20%; +1% a cada 100 de Força, e modificadores futuros podem aumentar.
- Cada nível acima do 1 reduz 1 ponto percentual (nível 1 não sofre redução), sem ficar abaixo de 0%.
- Conceito: menos dano de **todo hit** (como o Fortify do PoE1); é a **primeira** camada de mitigação. Ainda não ligada ao combate.
- A redução vem **antes** do limite: efetiva = `min(max(calculada − redução, 0), limite)`.

### Ordem de resolução das defesas (oficial)

1. **Evasão:** se evitar o ataque, nenhum dano.
2. **Defesa:** redução percentual do hit.
3. **Resistências:** a do tipo de dano.
4. **Escudo de Vida:** absorve o restante antes da Vida.
5. **Vida:** recebe o que passar do Escudo.

A sequência ainda **não** está implementada.

### Evasão geral

- Em %. Começa em 0; +0,1 a cada 10 de Destreza.
- Limite inicial de 20%; +1 ponto a cada 100 de Destreza; modificadores futuros podem aumentar. **Teto absoluto de 50%.**
- Cada nível acima do 1 reduz 1 ponto, antes do limite, sem ficar abaixo de 0%.

**Categorias específicas** (corpo a corpo, projéteis, área):

- Cada uma começa em 0%, com limite próprio de 60%; modificadores futuros podem aumentar até 100%.
- Total = Evasão geral efetiva + categoria (já limitada ao seu teto). A soma não é presa aos 60%, mas tem **teto básico de 80%**; só efeitos especiais (difíceis de obter) sobem esse teto até 100% (imunidade).
- Exemplo: 20% geral + 10% contra projéteis = 30% contra projéteis.
- As categorias **não** têm penalidade por nível; ela vale só para a geral.

### Resistências

- Cinco: Física, Fogo, Frio, Raio e Caos, independentes entre si.
- Começam em 0%, podem ficar negativas.
- Limite inicial de 60%; modificadores futuros podem aumentar até o absoluto de 90%.
- Exemplo: 75% de Fogo calculada com limite 60% = 60% efetiva; com limite 70% = 70%.
- Sem penalidade por nível. **Futuro (não implementado):** monstros poderão ter modificadores de redução, penetração e afins.

### Escudo de Vida (EV)

- Começa em 0. Máximo = Flat × (1 + % aumentado / 100); ex.: 1.000 com 50% = 1.500.
- +1% aumentado a cada 10 de Inteligência. Percentual sem Flat não gera EV.
- O EV atual é preservado e nunca passa do máximo. Aumentar o máximo não aumenta o atual; ele só sobe pela recuperação.
- Após dano, são 5 s sem novo dano para começar a recuperar. Dano na espera ou na recuperação reinicia a contagem.
- **Recarga do EV** (encurta a espera): sempre dividindo, um bônus de cada vez, do maior para o menor: `5 ÷ (1 + b1) ÷ (1 + b2)`. Ex.: 30% e 20% = 3,21 s.
- **Recuperação do EV:** 10% do máximo por segundo; aumentos somam sobre a base (+10% = 11%).
- A recuperação é **contínua, como regeneração**, a partir do fim da espera (substitui a ideia inicial de pulsos de 1 s).

### Regeneração de Vida e Mana

- Em pulsos, a cada 1 s inicialmente; não passa do máximo.
- **Vida:** começa em 0. Por pulso = Flat + % da Vida máxima.
- **Mana:** por pulso = Mana máxima × (0,5% + Flat de %) × (1 + Increased).
- **Velocidade de Regeneração:** só encurta o intervalo, do maior para o menor bônus: `T novo = T atual ÷ (1 + bônus)`. Ex.: 30% e 20% = 0,641 s. Não muda a quantidade por pulso.
- **Poções (aprovadas e implementadas no protótipo):** uma poção de Vida e uma de Mana, independentes, cada uma com 1 carga inicial e capacidade máxima de 1. Ativação manual por dois botões touch no centro inferior da tela. Cada uso consome a carga e inicia recarga de 20 s; a carga retorna ao fim da recarga. O efeito recupera continuamente durante 3 s: 10% do recurso máximo por segundo no nível 1, +1 ponto percentual por segundo a cada 10 níveis completos (níveis 1/10/20/30/40/50 = 10/11/12/13/14/15% por segundo; total em 3 s = 30/33/36/39/42/45%). Não substitui nem altera a regeneração natural. Preparação para futuros modificadores de cargas, duração e velocidade de recarga fica reservada exclusivamente à árvore passiva; não criar mods de poção em equipamentos nem passivas agora.

### Personagens

- Cada um tem identidade própria e uma habilidade principal exclusiva.
- Funcionam como ascendências de RPG, não como classes com acesso livre a todas as habilidades.
- Serão desenvolvidos futuramente.

### Suportes

- Cada habilidade tem somente **dois** espaços de suporte.
- São encontrados como drops.
- Modificam significativamente o funcionamento; não queremos suportes predominantemente numéricos.
- Exemplos: concentrar projéteis; alterar comportamento e alcance; fazer projéteis retornarem; alterar Chain; concentrar explosões e áreas; criar efeitos em cascata.
- Transformação já definida: uma habilidade de projétil pode virar de curto alcance, quase um ataque próximo, **continuando classificada como projétil** (mantém interações com modificadores de projétil e cria overlap).
- Os dois suportes funcionam juntos, e a combinação pode gerar interações que não existem com cada um sozinho.

### Árvore passiva

- Inspirada principalmente em Path of Exile 1.
- Todos começam no centro e podem seguir em qualquer direção; sem regiões iniciais de classe.
- Nodos pequenos, médios e Keystones.
- Alguns efeitos de suporte podem existir como nodos; também haverá efeitos próprios do jogo.

### Equipamentos e modificadores

- Inspirados em Path of Exile 1: bases, raridades, prefixos e sufixos, requisitos de nível e atributos, currency, crafting.
- Equipamentos compartilháveis entre personagens.
- Itens raros: limite de 2 prefixos e 2 sufixos.

### Morte e vidas extras

- HP é independente das vidas extras.
- Vida extra fraca: ao morrer, reinicia o mapa do começo.
- Vida extra forte: ao morrer, ressuscita no local com 2 s de invulnerabilidade.
- Equipamentos podem conceder vidas extras, com modificadores exclusivos do peitoral.
- A árvore passiva também pode conceder.
- Limite planejado: 7 vidas extras vindas de equipamentos e árvore.
- Currency especial **Continue** permite continuar após o Game Over (mecânica definitiva a implementar).

### Progressão roguelite

Na morte definitiva: o personagem é perdido; um novo começa no nível 1; equipamentos e currencies carregados são perdidos; o baú (patrimônio persistente) permanece intacto.

---

## 3. Sistemas implementados

Verificado em 28/12/2026 (commit a3a2ee9) em Chromium com tela de celular 800×360 e toque simulado, sem erros no console. **Não validado pelo desenvolvedor em aparelho real neste registro.**

| Sistema | Estado | Arquivos |
|---|---|---|
| Menu inicial (tela cheia no mobile) | Implementado, testado | `scenes/MenuScene.js` |
| Joystick flutuante (metade esquerda) e velocidade variável | Implementado, testado | `ui/VirtualJoystick.js` |
| Movimento em 8 direções | Implementado, testado | `entities/Player.js`, `systems/InputSystem.js` |
| Teclado (WASD/setas) para testes no PC | Implementado | `systems/InputSystem.js` |
| Câmera com seguimento suave | Implementado, testado | `systems/CameraSystem.js` |
| Mapa 2400×2400 com 5 paredes | Implementado | `systems/MapSystem.js` |
| Colisão com paredes e bordas | Implementado (não testado de novo) | `GameScene`, `EnemySystem`, `CombatSystem` |
| Toque liga/desliga habilidades | Implementado, testado (**só metade direita**) | `ui/TapToggle.js`, `systems/SkillSystem.js` |
| Habilidade de projétil no inimigo mais próximo | Implementado, testado | `skills/projectileSkill.js`, `systems/CombatSystem.js` |
| Inimigo que persegue, com HP, barra e renascimento | Implementado, testado | `entities/Enemy.js`, `systems/EnemySystem.js` |
| Vida do jogador, dano por contato, invulnerabilidade, efeito | Implementado, testado | `systems/PlayerLifeSystem.js`, `entities/Health.js`, `ui/HealthBar.js` |
| Game Over e reinício | Implementado, testado | `scenes/GameOverScene.js` |
| Atributos e recursos (só estrutura): base, modificadores e calculados | Implementado, testado | `config/attributes.js`, `entities/PlayerStats.js` |
| Vidas extras e Continue | **Apenas preparado** (`extraLives`, `revive()`) | `systems/PlayerLifeSystem.js` |
| Poções de Vida e Mana | Implementado no código; teste em navegador pendente | `config/potions.js`, `systems/PotionSystem.js`, `ui/PotionButtons.js`, `scenes/GameScene.js`, `scenes/UIScene.js` || HUD com acessos Status / Itens / Passivas | Status implementado; Itens e Passivas reservados | `scenes/UIScene.js`, `ui/StatusPanel.js` |
| Aura (capacidade e reservas) | Estrutura implementada, desligada por configuração | `config/spirit.js`, `systems/SpiritSystem.js`, `entities/PlayerStats.js` |

### Como funcionam os atributos

- `player.stats.base` (valores-base) + `modifiers` (`{ stat, kind: 'flat'|'increased', value }`, via `addModifier`) → `values` (calculados: `(base + flat) × (1 + increased/100)`). O atributo interno `aura` representa a capacidade máxima de Aura; bônus `aura` flat/increased alteram esse máximo.
- Conversões dão bônus a cada bloco completo de pontos; estão em `CONVERSIONS`.
- Vida, Mana e Escudo têm atual (`hp`) e máximo (`maxHp`) em `stats.life`, `stats.mana`, `stats.energyShield`. Ao recalcular, o atual é mantido e limitado ao máximo.
- A Vida afeta o jogo e a Mana já pode ser recuperada pela poção; ainda não é consumida por habilidades. A Mana aparece na tela (barra azul abaixo da vida, `ui/HealthBar.js`). Escudo, Aura/Aura, Defesa e Evasão ainda não têm efeito no combate. Aura já tem estrutura de capacidade/reserva, mas permanece desligado. Tudo recomeça ao reiniciar.

- Defesa: `values.defense` (calculada), `values.maxDefense` (limite), `values.effectiveDefense` (efetiva). `stats.level` começa em 1 e muda com `setLevel` (não há experiência ainda). Não está ligada ao combate; aparece no painel Status.

- Evasão: `values.evasion` (calculada), `values.maxEvasion` (limite, até 50), `values.effectiveEvasion` (efetiva). Sem esquiva no combate; valores gerais, categorias e limites aparecem no painel Status.
- Categorias (`Melee`, `Projectile`, `Area`): `values.evasionX` (própria), `values.maxEvasionX` (limite), `values.maxTotalEvasionX` (teto do total, 80), `values.totalEvasionX` (final).

- Resistências (`Physical`, `Fire`, `Cold`, `Lightning`, `Chaos`): `values.resistX` (calculada), `values.maxResistX` (limite), `values.effectiveResistX` (efetiva). Sem efeito no combate; apresentadas no painel Status.

- EV: `values.energyShieldFlat`, `values.energyShieldIncreased`, `values.energyShield` (máximo); atual em `stats.energyShield.hp`. Sem absorção ainda.
- Barra (`ui/ShieldBar.js`): faixa azul em volta da vida, com o número ao lado; some quando não há EV máximo.
- Teste: abrir o jogo com `?ev=100` (Flat de EV) e/ou `?regen=2` (Vida por pulso) no fim do endereço.
- Recarga (`systems/EnergyShieldSystem.js`, `config/energyShield.js`): modificadores `energyShieldRecharge` e `energyShieldRecovery` (`kind: 'increased'`). A contagem também começa no início do mapa.

- Aura (`config/spirit.js`, `systems/SpiritSystem.js`): estrutura de capacidade e reservas implementada, mas `SPIRIT.enabled` começa em `false`. O máximo vem do atributo interno `aura` (inicialmente 0; Inteligência concede +1% de Aura a cada 100 pontos). Reservas futuras são identificadas por ID e só podem ser feitas quando o sistema estiver habilitado; o sistema controla máximo, gasto/reservado e disponível. Não há habilidade/efeito reservanda Aura ainda, então permanece tudo em 0 e não altera o jogo.
- Interface mobile (29/12/2026): barras de Vida/Mana e EV maiores, textos com mais contraste, botões superiores mais altos, poções maiores e painel Status com tipografia ampliada e abas mais fáceis de tocar. Ajuste visual responsivo; mecânicas e valores de jogo não foram alterados.
- Painel Status (29/12/2026): cabeçalho destacado; faixa superior de atributos FOR/DES/INT com valores calculados; resumo de Vida, Mana, EV, Aura, Defesa e Evasão; abas e áreas de conteúdo com contraste, tipografia e agrupamento aprimorados. A aba Defensiva mantém categorias de Evasão, cinco resistências, regeneração, EV e Aura. Alteração exclusivamente visual.
- Painel Status (`ui/StatusPanel.js`): aberto pelo botão superior direito; pausa a cena Game e mantém a UI ativa. Tem um resumo fixo superior com Vida, Mana, EV, Aura, Defesa e Evasão; abaixo, duas abas: **Ofensiva** (dados das habilidades equipadas, dano por acerto, intervalo, alcance/velocidade quando disponíveis e DPS teórico calculado por dano ÷ intervalo) e **Defensiva** (Defesa, Evasão geral e por categoria, todas as resistências, Vida/Mana e regeneração, EV e Aura máxima/gasto/disponível). Atualiza os valores enquanto aberto; fechar retoma a partida. Os botões Itens e Passivas seguem como acessos reservados, ainda sem ação.
- Regeneração (`systems/RegenerationSystem.js`, `config/regeneration.js`), ligada ao jogo. Modificadores: `lifeRegeneration` (flat), `lifeRegenerationPercent` (flat), `manaRegenerationPercent` (flat), `manaRegeneration` (increased), `regenerationSpeed` (increased). As barras mostram até uma casa decimal.
- Poções (`systems/PotionSystem.js`, `config/potions.js`): dois recursos independentes; recarga individual de 20 s após o uso; recuperação contínua por 3 s. O sistema lê `stats.level` no momento da ativação e não injeta modificadores na regeneração natural. `ui/PotionButtons.js` mostra carga, recarga e estado ativo. Os botões são excluídos da captura do joystick e do toque geral que liga/desliga habilidades.

- XP e nível (30/12/2026, ligado ao jogo): matar dá XP (`config/monsterExperience.js`), `systems/ExperienceSystem.js` guarda nível e XP, e `GameScene.gainExperience` repassa o nível ao `PlayerStats`. Cada nível dá 1 ponto da árvore (`getPassivePoints` em `config/experience.js`). Enquanto não há escolha de fase, tudo vale como nível 1. Teste: `?xp=10` no endereço multiplica o XP recebido.

### Limitações conhecidas

- O inimigo anda em linha reta e pode ficar preso atrás de paredes.
- A mira escolhe o inimigo mais próximo mesmo com parede no meio; o projétil bate na parede.
- Inimigos não colidem entre si (hoje há só um).
- `revive()` ressuscita no local com 0,8 s; a regra aprovada da vida forte pede 2 s. A vida fraca não existe.

---

### ⚠️ Ainda NÃO conectado ao combate

Defesa, Evasão (geral e categorias), Resistências e absorção do EV: só os cálculos existem. Hoje o golpe do inimigo vai direto na Vida. Conectar quando o Carlos pedir.

## 4. Sistemas não implementados

- Arquitetura definitiva de habilidades e primeira habilidade definitiva
- Suportes (2 espaços) e combinações
- Personagens
- Efeito de mana, escudo, aura, defesa e evasão no jogo
- Drops e itens (regras de design documentadas em `GDD_SYSTEMS_FOUNDATION.md`; sistema ainda não implementado)
- Inventário e equipamentos, modificadores, raridades (geração de drops e regras-base documentadas; sistema ainda não implementado)
- Currency e crafting (categorias e promoção de nível de moeda previstas; tabelas e crafting ainda pendentes)
- Sistema de pontos, compra, reembolso e aplicação de passivas
- Objetivos de mapa, raros e chefes
- Vidas extras fraca e forte, Continue
- Baú, salvamento e progressão roguelite
- Navegação dos inimigos ao redor de obstáculos

Enquanto não houver autorização: não implementar inventário, equipamentos nem árvore passiva.

---

## 5. Valores de referência para balanceamento

### Do design (aprovados)

| Item | Valor |
|---|---|
| Duração desejada do mapa | ~10 min |
| Espaços de suporte por habilidade | 2 |
| Prefixos / sufixos em item raro | 2 / 2 |
| Vidas extras (equipamentos + árvore) | até 7 |
| Invulnerabilidade da vida extra forte | 2 s |

### Do protótipo (provisórios, em `src/config/`)

| Item | Valor |
|---|---|
| Jogador: velocidade / raio | 220 / 18 |
| Invulnerabilidade após golpe | 800 ms |
| Inimigo `grunt`: HP / velocidade / dano / raio | 60 / 110 / 10 / 16 |
| Nascimento: distância / renascimento | 420 / 2000 ms |
| Projétil `bolt`: dano / intervalo / alcance | 15 / 600 ms / 340 |
| Projétil `bolt`: velocidade / raio | 520 / 6 |
| Joystick: raio / zona morta | 60 / 0,15 |
| Toque: duração máx. / movimento máx. | 250 ms / 20 px |

---

## 6. Decisões pendentes

1. Área do toque: a regra diz "toque na tela"; o código aceita só a metade direita.
2. Mecânica definitiva do Continue e das vidas extras.
3. Definição dos personagens (depois da base).
4. Quando corrigir o desvio de obstáculos dos inimigos.
5. Ligar Evasão, Defesa, Resistências e Escudo ao combate (seguindo a ordem oficial).
6. O que acontece com o valor atual quando um máximo aumenta (hoje não sobe).

### Ordem geral prevista (ajustável)

1. Validar combate e morte. 2. Corrigir movimentação dos inimigos. 3. Melhorar a estrutura do combate. 4. Primeira habilidade definitiva. 5. Arquitetura de habilidades. 6. Suportes. 7. Primeiras combinações. 8. Equipamentos e modificadores. 9. Árvore passiva. 10. Mapas e objetivos. 11. Morte definitiva e progressão roguelite. 12. Personagens, inimigos e chefes.

---

## 7. Arquitetura atual

```
index.html, css/style.css
src/main.js
src/config/    constants, gameConfig, skills, enemies, health, attributes, energyShield, regeneration, potions, spirit
src/scenes/    Menu, Game, UI (sobreposta), GameOver
src/systems/   Input, Camera, Map, Enemy, Combat, Skill, PlayerLife, EnergyShield, Regeneration, Potion, Spirit
src/entities/  Player, PlayerStats, Enemy, Projectile, Health
src/skills/    projectileSkill
src/ui/        VirtualJoystick, TapToggle, Hud, StatusPanel, PassiveTreePanel
```

Ciclo (`GameScene.update`): movimento → inimigos → vida do jogador → EV → regeneração natural → poções → habilidades → projéteis.

Pontos fortes: números separados em `config/`; um sistema por responsabilidade; novo inimigo é uma entrada de dados; novo tipo de habilidade é um arquivo registrado no `SkillSystem`.

O que precisa evoluir antes dos sistemas aprovados (análise, **não aprovado**):

- **Atributos:** já há estrutura; velocidade e dano ainda são lidos direto de constantes.
- **Habilidades:** `SkillSystem` entrega o objeto de `SKILLS` sem cópia; suportes precisam de uma versão calculada por habilidade, sem alterar a base.
- **Projétil:** só voa reto e some ao acertar; retorno, Chain e explosão pedem comportamentos encaixáveis e marcadores (ex.: `projétil`).
- **Dano:** cada lado aplica o seu; falta um caminho único para modificadores.
- **Mapa:** paredes, nascimento e renascimento são fixos; objetivos precisam de definição de mapa.
- **Persistência:** não há separação entre carregado, baú e personagem.

---

## 8. Regras para o Claude

Ao iniciar uma conversa: ler este arquivo; analisar o repositório; não presumir que o descrito continua funcionando sem verificar; identificar os arquivos afetados; fazer alterações localizadas; não inventar arquivos, sistemas ou regras; testar ou explicar como testar; informar arquivos criados, modificados e removidos.

Em cada entrega, avisar o Carlos se o que foi feito **já tem efeito no jogo** ou é só estrutura.

Ao terminar cada tarefa de desenvolvimento, atualizar este arquivo no GitHub com: o que foi implementado; arquivos criados e modificados; como cada sistema funciona; decisões técnicas; problemas encontrados e corrigidos; o que falta; como testar.

Manter decisões anteriores válidas, sem apagar informação só para encurtar. Não marcar como concluído o que foi só planejado ou está parcial. Diferenciar: **Planejado, Implementado, Testado, Validado pelo desenvolvedor, Pendente**.


## 8. Oficina de assets 3D → 2D (29/12/2026)

- Criada a estrutura de geração procedural de assets com Blender em modo headless via GitHub Actions.
- Script: `tools/blender/create_first_monster.py`.
- Workflow: `.github/workflows/render-monster-assets.yml` (manual via Actions e automático quando scripts da oficina mudam).
- Documentação: `tools/blender/README.md`.
- Primeiro protótipo: Ashen Brute, criatura low-poly procedural, com câmera fixa em perspectiva isométrica de três quartos e PNG transparente.
- **Produção dividida em etapas:** (1) modelo estático e refinamento visual; (2) oito direções; (3) caminhada; (4) ataque; (5) reações de impacto e morte; (6) spritesheets e integração de teste.
- Etapa 1 inicial: primeiro render estático de 128×160, usado apenas para validar Blender/GitHub Actions. O visual foi considerado um protótipo muito rudimentar.
- **Etapa 1B em produção:** script `tools/blender/create_first_monster.py` reconstruído com geometria procedural low-poly mais elaborada, silhueta assimétrica e pesada, placas de armadura, chifres, maul e detalhes incandescentes. Preview estático em 384×512. Ainda precisa ser visualmente conferido antes de avançar.
- Saída: `public/assets/monsters/ashen_brute/ashen_brute_idle_preview.png` e `sprite-metadata.json`.
- O workflow executa automaticamente quando os scripts da oficina mudam e salva os arquivos gerados no repositório.
- Esta oficina não substitui o inimigo atual nem altera perseguição, combate, colisões ou dano. A integração será inicialmente como inimigo de teste, somente depois de validar os assets e a lógica de animação.
- Regra: não produzir várias direções/animações de um modelo que ainda não foi aprovado visualmente.


## 9. Primeiro inimigo visual e combate básico (29/12/2026)

**Implementado no código; aguardando confirmação visual dentro do jogo.**

- O protótipo Ashen Brute foi ligado ao inimigo único atual (grunt), substituindo o círculo vermelho por sua imagem estática existente. Se a textura não carregar, o círculo antigo permanece como fallback.
- GameScene.preload() carrega public/assets/monsters/ashen_brute/ashen_brute_idle_preview.png.
- Movimento: o inimigo continua perseguindo o jogador com a velocidade já configurada; o sprite recebe uma oscilação simples durante a caminhada e vira horizontalmente conforme a direção.
- Ataque melee básico em estados: aproximação, preparação (windup), golpe (strike) e recuperação (recover). O inimigo avança durante o golpe.
- Dano ao jogador agora ocorre somente durante a janela de impacto do golpe, em vez de dano contínuo por encostar.
- Valores provisórios em src/config/enemies.js: alcance 38, preparação 520 ms, impacto 180 ms, recuperação 720 ms. HP, dano e velocidade anteriores foram preservados.
- Arquivos modificados: src/entities/Enemy.js, src/systems/EnemySystem.js, src/systems/PlayerLifeSystem.js, src/scenes/GameScene.js, src/config/enemies.js.
- Limitação intencional desta primeira integração: a imagem é um único quadro estático; a sensação de caminhada e golpe é simulada por movimento/rotação do sprite. Ainda não há animação articulada real, oito direções ou spritesheet.
- Próximo passo: validar no jogo o tamanho, posição no chão, leitura do golpe, colisão e carregamento do PNG; corrigir antes de produzir quadros animados.

### Correções após o primeiro teste no celular (29/12/2026)

- Corrigido o caminho do PNG do Ashen Brute: o arquivo está em `public/assets/...`, então o carregamento agora aponta para `public/assets/monsters/ashen_brute/ashen_brute_idle_preview.png`.
- Corrigido o efeito de dano do inimigo de fallback: círculos Phaser usam `setFillStyle`, não `setTint`. O uso incorreto podia lançar erro quando o projétil acertava o ponto vermelho e interromper a partida.
- Não foram alterados dano, vida, velocidade, alcance ou tempos do ataque.
- Aguardando nova validação no navegador mobile após publicação.


---

## 10. Arquitetura universal de animação e movimentação dos mobs (29/12/2026)

### Camada universal
- `src/systems/CharacterAnimationSystem.js`: orientação em oito direções e reprodução padronizada de estados direcionais. Recebe estado, ângulo e velocidade; não contém regras particulares de cada criatura.
- `src/systems/EnemyMovementSystem.js`: navegação básica compartilhada. Tenta rotas alternativas quando uma parede bloqueia a linha direta e aplica separação suave entre mobs.
- `src/systems/EnemySystem.js`: mantém colisões físicas com paredes e adiciona colisão entre criaturas.
- O movimento visual/animação permanece separado do corpo físico Arcade. Trocar quadro, pose ou direção não altera a hitbox.

### Ashen Brute — primeiro mob usando a arquitetura
- `tools/blender/create_ashen_brute_sprites.py` reutiliza o modelo procedural existente e cria pivôs articulados para pernas, braços, cabeça e corpo.
- O Blender gera spritesheets independentes para caminhada e ataque, cada uma com oito direções reais (não apenas flip horizontal), oito quadros por direção e 12 FPS.
- `GameScene.js` carrega as spritesheets e registra as animações no sistema universal.
- `Enemy.js` usa caminhada direcional e um ataque básico com preparação, animação de golpe e recuperação.
- O ataque não avança o corpo nem modifica a hitbox. A janela de impacto está sincronizada com o quadro de golpe; o sistema de vida só aplica dano se o inimigo estiver dentro da distância física de contato definida.
- Parâmetros do ataque básico do grunt: preparação 520 ms; golpe 660 ms; janela de impacto entre 300 e 440 ms após o início do golpe (timer restante 360 a 220 ms); recuperação 720 ms.

### IA e colisões — escopo atual
- Perseguição tenta contornar paredes por desvio em direções candidatas.
- Mobs possuem colisão física entre si e uma força de separação suave para evitar empilhamento.
- Colisão com paredes e limites do mapa permanece no Arcade Physics; a navegação apenas escolhe a velocidade desejada.
- Esta é uma navegação local básica, não pathfinding global. Labirintos, rotas longas e comportamentos especiais ainda exigirão evolução futura.
- Não foram adicionadas diferenças de IA específicas além do ataque melee básico do Ashen Brute.

### Validação
- A alteração de código e os scripts foram enviados para `main`.
- O workflow Blender precisa concluir para publicar as 16 spritesheets direcionais.
- A checagem de sintaxe JavaScript é separada da validação real de animação e colisões no navegador. Não considerar o comportamento visual aprovado até o jogo ser aberto e observado.


### Correção da orientação direcional (29/12/2026)

- O teste no navegador confirmou que a animação e a colisão funcionam, mas o Ashen Brute caminhava e atacava com o dorso voltado ao jogador.
- Corrigido o mapeamento universal de direção com uma meia-volta (180°) entre o ângulo de movimento/olhar e a orientação dos sprites renderizados no Blender.
- A correção vale para caminhada, idle e ataque, sem alterar velocidade, hitbox, colisões, alcance, dano ou temporização do golpe.
- Quando o mob fica parado por bloqueio/separação, continua orientado para o alvo.
- Aguardando publicação e confirmação visual no navegador.


### Hitbox ofensiva vinculada aos quadros da animação (29/12/2026)

- O colisor corporal do inimigo permanece exclusivamente físico: movimentação, paredes e contato entre criaturas. Encostar no corpo do monstro não causa dano.
- Cada tipo de inimigo pode definir `attackHitbox`: quadros ativos da animação, deslocamento da hitbox em cada quadro e raio próprio. O sensor é posicionado no mundo à frente do inimigo, seguindo a direção travada no início do golpe.
- No Ashen Brute, os quadros 4 e 5 da animação de ataque ativam o sensor do malho, com offsets de 38 e 44 px e raio 16 px. A área do jogador continua sendo seu raio corporal (18 px).
- O dano só ocorre quando o sensor ofensivo sobrepõe a área do jogador. Cada golpe só pode acertar uma vez; se os corpos encostarem fora dessa área ou fora dos quadros ativos, não há dano.
- A hitbox é uma geometria de gameplay associada aos quadros da animação, não uma leitura pixel a pixel da mão/arma renderizada. A posição por quadro pode ser refinada conforme a animação visual for validada.
- Arquivos: `src/entities/Enemy.js`, `src/systems/EnemySystem.js`, `src/config/enemies.js`, `src/systems/PlayerLifeSystem.js` (a lógica existente de aplicação de dano permanece), `CONTEXT.md`.
- Implementado no código; depende da publicação e validação no navegador. A colisão física do corpo não foi alterada.


## 11. Combate orientado pela animação, Strike e APS (29/12/2026)

**Implementado no código; publicação e validação visual/funcional no navegador ainda pendentes.**

### Princípios universais aprovados
- Colisor corporal é exclusivamente físico: movimentação, bloqueio por paredes e separação entre corpos. Contato corporal não causa dano.
- Uma habilidade ofensiva é uma animação/linha do tempo com uma ou mais hitboxes lógicas associadas. A hitbox não é o corpo físico do personagem nem precisa de um Arcade Body.
- Strike é um ataque direcionado, com `Melee Strike Range` para aquisição/decisão da IA. Não recebe a tag Área automaticamente. Habilidades com área de efeito terão classificação/tag Área e geometria próprias.
- A aquisição do alvo apenas autoriza iniciar a execução; não garante acerto. O alvo pode sair do caminho e também pode entrar na trajetória durante a janela ativa. O dano depende da sobreposição real da hitbox ofensiva com o colisor do alvo no momento ativo.
- Animação, tempo do impacto e hitbox devem compartilhar a mesma linha do tempo. Cancelar/interromper antes da janela de impacto significa não causar dano. Depois de terminar a janela ofensiva, a IA pode abandonar a recuperação restante e voltar a perseguir.
- A mesma arquitetura será reutilizada futuramente por ataques do jogador, projéteis, áreas e habilidades especiais. Cada comportamento fornece sua própria trajetória, janela ativa e geometria; o núcleo não presume que todo ataque seja um Strike.

### APS e duração da animação
- O Ashen Brute usa duração-base de animação de ataque de 1000 ms, equivalente a 1,0 APS.
- Fórmula de velocidade: `APS = baseAPS × (1 + increasedAttackSpeed/100) × produto(1 + cada moreAttackSpeed/100)`. Os valores permanecem fracionários; não arredondar APS nem o intervalo.
- Duração efetiva do ciclo/animação: `1000 / APS` ms quando a duração-base é 1000 ms. O tempo de animação é escalado pelo APS real, sem teto arbitrário de 1,6.
- Os oito quadros do ataque do Ashen Brute são registrados a 8 FPS-base, totalizando 1000 ms. A janela ofensiva ocupa o progresso 0,50–0,75 da animação; o offset da hitbox percorre 38–44 px e seu raio é 16 px.
- Após a janela ofensiva, o Ashen Brute encerra o ataque atual e pode voltar a perseguir, sem ficar preso a uma recuperação artificial. Se acertar, o golpe só registra dano uma vez.

### Sistema compartilhado de hitboxes
- Novo `src/systems/AttackSpeedSystem.js`: fórmula compartilhada de APS e duração efetiva, reutilizável por jogador, monstros e habilidades.
- Novo `src/systems/AnimationHitboxSystem.js`: fornece geometria circular derivada do progresso normalizado da animação e verificações de sobreposição contra círculos e retângulos. Não cria corpos físicos.
- `src/entities/Enemy.js`: usa Strike direcionado, APS calculado por configuração, duração de animação escalada, hitbox ativa em uma janela temporal e cancelamento após a janela.
- `src/config/enemies.js`: Ashen Brute/grunt configurado com Strike Range 38, APS-base 1, duração-base 1000 ms e hitbox por progresso da animação.
- `src/systems/EnemySystem.js`: confirma o dano apenas por sobreposição entre hitbox ofensiva ativa e colisor corporal do jogador.
- `src/systems/CharacterAnimationSystem.js`: aceita FPS-base diferente por estado e escalonamento de animação fracionário/alto sem limite máximo artificial.
- `src/scenes/GameScene.js`: registra caminhada a 12 FPS e ataque a 8 FPS; encaminha delta real ao CombatSystem.

### Projéteis como animação visual + hitbox lógica
- `src/entities/Projectile.js`: o projétil visual não recebe Arcade Body. Mantém velocidade, posição, alcance e uma hitbox lógica circular independente.
- `src/systems/CombatSystem.js`: atualiza a trajetória visual e verifica a hitbox contra inimigos e paredes por geometria, sem depender de colisão física do objeto visual.
- O círculo atual do projétil é apenas um visual provisório em movimento; ainda não é uma spritesheet/efeito animado final. A arquitetura já separa visual e hitbox para substituir o círculo por animação depois.
- A física de personagens e paredes continua independente das animações e hitboxes ofensivas.

### Arquivos alterados
- Criados: `src/systems/AnimationHitboxSystem.js`, `src/systems/AttackSpeedSystem.js`.
- Modificados: `src/config/enemies.js`, `src/entities/Enemy.js`, `src/systems/EnemySystem.js`, `src/systems/CharacterAnimationSystem.js`, `src/entities/Projectile.js`, `src/systems/CombatSystem.js`, `src/scenes/GameScene.js`, `CONTEXT.md`.

### Validação e pendências
- Código enviado para `main`; verificar workflow de sintaxe após os commits.
- Ainda precisa validar no navegador: duração percebida do golpe, sincronização dos quadros ativos, aquisição do Strike Range, cancelamento após a janela e dano real.
- O valor de APS do jogador e ataques melee do jogador ainda não foram ligados porque o personagem ainda não possui uma habilidade melee executável. O sistema foi preparado para reutilização.
- Geometria atual do Ashen Brute é um círculo ofensivo aproximado por progresso, não leitura de pixels nem rig tracking do malho. Ajustar offsets após validação visual.
- Colisão dos projéteis passou a ser geométrica/manual; verificar especialmente colisão com paredes e inimigos em movimento no navegador.

- APS alto: a janela ativa é amostrada mesmo quando um delta de atualização atravessa toda a janela; usa-se um ponto representativo do intervalo temporal atravessado.


### Correção do ciclo e direção do ataque melee (29/12/2026)
- `CharacterAnimationSystem.play` reinicia a animação quando a chave é a mesma, mas a reprodução anterior já terminou. Isso corrige o ataque que tocava uma única vez e depois ficava estático.
- O Ashen mantém a direção travada durante cada golpe, como um ataque físico comprometido: ele não gira a hitbox para perseguir o jogador no meio do impacto.
- Ao terminar ou errar o golpe, volta a perseguir e adquire novamente a posição atual do jogador; o próximo ataque usa a nova direção.
- A hitbox melee deixou de ser um círculo largo. Agora é um segmento/cápsula estreito orientado para a frente do golpe, com largura própria, ativo somente na janela temporal da animação.
- A colisão física do corpo permanece separada e não causa dano. O dano só ocorre quando o colisor do jogador cruza o segmento ofensivo ativo.
- Ainda é necessária validação visual/funcional no navegador, principalmente para conferir se a orientação das oito animações corresponde ao lado para o qual o Ashen está virado e calibrar o alcance visual do golpe.

### Ajuste do mapeamento das direções horizontais e cardeais (29/12/2026)
- Corrigida a conversão de ângulo para índice das spritesheets em `src/systems/CharacterAnimationSystem.js`: o vetor de movimento/olhar agora é convertido diretamente, sem a meia-volta de 180°.
- O gerador Blender já orienta o modelo para cada direção nomeada (por exemplo, a folha `e` encara +X e `w` encara −X). A compensação de 180° invertia essas correspondências; ao mover para a direita, selecionava a folha `w`, que mostra o dorso em vez da frente.
- O ajuste vale para caminhada, idle e ataque, preservando os nomes e a ordem das oito folhas. Não altera movimento físico, colisões, Strike Range, hitbox, dano ou velocidade de ataque.
- Implementado no código. A checagem de sintaxe e a publicação precisam ser confirmadas; a leitura visual final depende do navegador.


## 12. Especialização de mobilidade (29/12/2026)

- No nível 10, o personagem poderá escolher permanentemente uma única mobilidade: Rolamento, Teletransporte ou Corrida. Não existe troca para aquele personagem.
- Todas têm recarga-base individual de 10 segundos. A árvore passiva poderá reduzir recargas e conceder melhorias específicas.
- Rolamento: deslocamento máximo de 1 metro, ignora colisões durante o movimento e concede 1 frame de invencibilidade. A referência a Strike define somente o limite geométrico/distância; não causa dano.
- Teletransporte: deslocamento instantâneo, inspirado na Feiticeira de Diablo II, podendo atravessar paredes quando houver destino válido.
- Corrida: ativada/desativada por clique, multiplica a velocidade de movimento atual por 2. Receber dano enquanto corre encerra a corrida e aplica queda/stun de 3 segundos. A recarga começa ao desativar manualmente ou sofrer a queda.
- Criado `src/systems/MobilitySystem.js` com catálogo das opções, escolha permanente por instância de personagem, recarga e estado de corrida/stun.
- Adicionado botão de mobilidade à direita da HUD. Abaixo do nível 10, exibe “MOVIMENTO / NV. 10” e permanece bloqueado.
- Limitação atual: o jogo ainda não possui experiência/subida de nível; o personagem permanece no nível 1. A execução física do rolamento/teletransporte/corrida, a tela de escolha interativa e a integração da queda com física/animação ainda precisam ser conectadas ao controlador de movimento. A conversão de metro para pixels também precisa ser definida antes de executar o rolamento. Portanto, esta etapa implementa a fundação e o botão bloqueado, não as três ações físicas completas.


### Atualização: movimentos funcionando (30/12/2026)

- Os três movimentos estão ligados ao jogo. Números em `src/config/mobility.js`.
- Rolamento: "1 metro" virou 108 px (3 corpos) em 0,3 s, sem receber dano durante a rolagem inteira (o 1 frame original era curto demais). Passa pelos monstros; paredes bloqueiam.
- Teletransporte: até 240 px. Procura o ponto livre mais distante, atravessa paredes, e sem destino não gasta a recarga. A distância é valor de teste.
- Corrida: 2x. Apanhar correndo derruba por 3 s: não anda nem ataca, mas ainda usa poção.
- A escolha pausa o jogo (`src/ui/MobilityPanel.js`). Tocar no cartão seleciona; o botão de baixo confirma.
- Testes em `tests/mobility.test.js`.

## 13. Referência visual da árvore de passivas (29/12/2026)

- Criado `PASSIVE_TREE_REFERENCE.md` como página de consulta contínua para a árvore de passivas.
- A página incorpora uma imagem de visão geral da árvore do PoE2, com crédito à publicação Onlyfarms e referência ao planner oficial.
- A imagem é uma referência de composição e estrutura: núcleo central, distribuição radial, seis regiões, ramificações, agrupamentos, bifurcações e reconexões. Não copiar literalmente a arte ou os conteúdos.
- A adaptação aprovada para MyArpg está descrita no arquivo: retrato substituível no centro, ascendência no núcleo, seis saídas comuns a todos, um caminho inicial por direção, seis nós genéricos por caminho e expansão por ramificações alternativas.
- A progressão das ramificações terá profundidade inicial, intermediária e avançada; não haverá uma camada profunda adicional na primeira versão.
- As rotas podem chegar ao mesmo nó médio com custos diferentes: rota mais curta com bônus pequenos mais fracos ou rota mais longa com bônus melhores.
- **Limitação técnica:** a integração GitHub usada nesta etapa permite criar arquivos de texto, mas não anexar diretamente bytes binários. Portanto, a imagem é exibida por embed a partir da URL original, não armazenada como arquivo local no repositório. Se a origem externa mudar, o embed poderá deixar de funcionar.
- Nenhuma mecânica da árvore foi implementada no jogo nesta etapa.


## 14. Primeira estrutura visual da árvore de passivas (29/12/2026)

- Criado `src/ui/PassiveTreePanel.js` e conectado ao botão **PASSIVAS** da HUD em `src/scenes/UIScene.js`.
- O painel abre sobre a partida, pausa a cena Game e retoma ao fechar.
- A composição inicial é radial e responsiva: núcleo central com espaço reservado para retrato/ascendência, seis saídas na ordem INT, INT+DES, DES, FOR+DES, FOR e INT+FOR, e seis nós genéricos em cada caminho principal.
- Foram desenhados agrupamentos intermediários após o terceiro nó e avançados após o sexto. Cada agrupamento apresenta duas rotas alternativas com quantidades diferentes de nós pequenos convergindo para o mesmo nó médio: 2/3 na profundidade intermediária e 3/4 na avançada.
- Os nós são tocáveis para inspeção e exibem sua categoria. A interface deixa explícito que ainda não há pontos, custos ou bônus aplicados.
- Esta etapa é somente visual/interativa para leitura da estrutura. Não altera atributos, não compra nós, não salva escolhas e não cria economia de pontos.
- A referência visual permanece em `PASSIVE_TREE_REFERENCE.md`; consultar a imagem ao evoluir a composição e ornamentação.
- Validação pendente: checagem automática de sintaxe e abertura no navegador mobile. A estrutura foi enviada ao GitHub, mas ainda não foi confirmada visualmente no jogo.


## 15. Direção visual animada da árvore de passivas (29/12/2026)

- Referência artística aprovada: fantasia sci-fi/cyberpunk colorida e psicodélica, com acabamento ilustrado e cenários com personalidade, inspirando-se na composição ambiental de Marvel Avengers Alliance sem copiar seus elementos.
- A tela da árvore deve ter identidade própria, mas compartilhar materiais, iluminação, cores neon e acabamento com o restante do jogo.
- O fundo da árvore deve parecer vivo: nebulosas coloridas difusas, partículas luminosas flutuantes, pulsação de brilho e anéis orbitais discretos. A animação deve ficar atrás dos nós e preservar legibilidade/interação.
- A ambientação aprovada deve ser uma composição ilustrada de ficção científica psicodélica, com identidade própria, mas coerente com o universo visual do jogo; a referência de cenários é Marvel Avengers Alliance, sem cópia direta.
- O cenário deve ter nebulosas, portais/estruturas cósmicas, cristais tecnológicos, plataformas e iluminação neon. O fundo recebe partículas e pulsos animados por código, mantendo a árvore legível.
- A tela não inclui orbes de Vida/Mana, frascos nem HUD de combate. Não altera o cenário principal nem a tela Status.


## 16. Cenário ilustrado e rede conectada da árvore (29/12/2026)

- Criado o asset vetorial original `public/assets/ui/passive_tree_cosmos.svg`, um cenário cósmico/cyberpunk em tela cheia, com nebulosas, portais energéticos, cristais, estruturas futuristas e plataforma luminosa. É ambientação, não contém nós ou texto dinâmico.
- `src/ui/PassiveTreePanel.js` carrega o cenário como textura e desenha a árvore funcional por cima. A tela usa toda a área do jogo, sem moldura de popup central.
- O fundo recebe partículas móveis e pulsação de brilho. Os nós e as conexões permanecem interativos e em camada superior.
- A topologia agora conecta as seis direções por anéis em níveis compartilhados e reconecta também os nós médios e avançados, além das rotas alternativas de cada especialização. Isso forma uma rede radial integrada em vez de seis trilhas isoladas.
- Mantida a seleção apenas informativa: não há compra de pontos, aplicação de atributos, bônus ou persistência de escolhas.
- Esta alteração é exclusiva da tela PASSIVAS. Não modifica o cenário principal, a tela Status, HUD de combate, inimigos ou regras de gameplay.
- A arte foi criada como SVG vetorial dentro do repositório. A imagem raster gerada como estudo visual não foi anexada ao repositório; o asset usado pelo jogo é o SVG original.
- Validação automática de sintaxe e renderização no navegador mobile ainda precisam ser confirmadas após o commit.

## Correções de interface (29/12/2026, Claude)

- Textos com `\n` aparecendo na tela (mobilidade e nós da árvore) corrigidos.
- Em telas com menos de 600 px de largura, STATUS/ITENS/PASSIVAS ficam abaixo das barras.
- Status: com altura menor que 500 px o cabeçalho é compacto e FECHAR vai para o topo; o texto que não cabe rola arrastando o dedo.
- Fechar Status e Passivas age ao soltar o toque, para não ligar/desligar as habilidades.
- Testado em navegador com toque simulado (800x360 e 360x740); não testado em celular real.

## 17. Escopo aprovado para a próxima etapa de arquitetura (30/12/2026)

O usuário definiu que a próxima etapa deve ficar limitada **exclusivamente** aos dez blocos abaixo. Não acrescentar outros sistemas ao escopo sem nova autorização.

1. Arquitetura de itens e equipamentos.
2. Gerador universal de drops.
3. Currency e crafting.
4. Pedras de Fase.
5. Suportes.
6. Inventário e stash.
7. Progressão e XP.
8. Fases e modos de jogo.
9. Salvamento e regras roguelite.
10. Integração entre esses sistemas.

### Objetivo desta etapa

Preparar a arquitetura de código desses sistemas para desenvolvimento posterior, respeitando a estrutura e os sistemas que já existem no repositório. A arquitetura deve ser modular, simples de manter e expandir, sem duplicar funcionalidades existentes.

### Restrições obrigatórias

- Esta etapa é de arquitetura/preparação, não de implementação completa das mecânicas.
- Os novos módulos devem permanecer desligados/inativos e não alterar o gameplay atual.
- Não criar telas, HUD, interfaces ou conteúdo visual para esses sistemas nesta etapa.
- Não preencher cadastros com conteúdo inventado ou valores provisórios; usar estruturas vazias/desligadas quando os dados ainda não estiverem definidos.
- Preservar os sistemas existentes e integrar por conexões claras, sem reescrever partes funcionais desnecessariamente.
- Não incluir cenários/ambientes nesta etapa.
- Não incluir movimentação, câmera, mapas, controles, animações, áudio, efeitos visuais ou outros sistemas fora dos dez blocos aprovados.
- Não começar a alterar arquivos antes de apresentar ao usuário uma proposta concreta da estrutura de arquivos, responsabilidades dos módulos e conexões previstas, e receber aprovação.

### Sequência de trabalho acordada

1. Consultar novamente a estrutura e os arquivos atuais do repositório/branch principal.
2. Mapear o que já existe e o que precisa ser criado ou conectado, evitando duplicações.
3. Apresentar a proposta de arquitetura e a lista de arquivos novos/alterados para aprovação.
4. Somente após aprovação, implementar a estrutura preparada e desligada.
5. Validar que a preparação não ativou funcionalidades nem prejudicou o jogo existente.

Este registro descreve o escopo e o plano aprovados; não significa que os dez sistemas já estejam implementados.

## 18. Fundação técnica de XP e drops — preparação isolada (30/12/2026)

**Código criado na branch `feature/xp-drops-foundation`; ainda não integrado ao gameplay.**

- `src/config/progression.js`: curva de XP aprovada, níveis 1–100, Increased por avanço e funções para consultar XP por avanço e XP acumulada.
- `src/systems/ExperienceSystem.js`: estado isolado de nível/XP com limite 100. Começa desligado (`enabled = false`) e não é conectado ao PlayerStats nem ao combate.
- `src/config/monsterExperience.js`: fórmulas de XP para comuns, mágicos, raros e únicos, contando modificadores individuais. Não consulta afixos globais das Pedras de Fase.
- `src/config/dropRules.js`: quantidade-base por fase, ordem universal das etapas, cálculo dos limites de quantidade/raridade e helpers das promoções já definidas. Não implementa distribuição probabilística ainda indefinida.
- `src/config/phaseStones.js`: tiers e inícios de drop T1–T6, retiradas explicitamente confirmadas, bônus a tiers inferiores, combinação garantida de três pedras e cálculo de nível solicitado/teto. Não escolhe qual nível controla a tabela; isso continua pendente.
- `src/systems/DropGenerationPipeline.js`: orquestrador de etapas com handlers injetáveis. Começa desligado e não gera/concede itens; interrompe com erro explícito se faltar uma etapa.
- `tests/game-foundation.test.js`: testes unitários para curva, XP de monstros, estado desligado, faixa de drops, promoção, combinação e teto.
- `.github/workflows/validate-game.yml`: passa a executar os testes unitários junto com a checagem de sintaxe.

### Correção matemática importante

Ao converter a curva em função executável e somar os 99 avanços individualmente, a XP acumulada correta do nível 1 ao 100 é **92.616.700 XP**, não 111.693.900 XP como constava no primeiro documento. Os valores individuais da tabela de avanços permanecem iguais; foi corrigido somente o total acumulado e o teste correspondente.

### Estado e limites desta etapa

- Estruturas de cálculo criadas; gameplay atual não usa esses sistemas.
- XP do personagem e geração de drops permanecem desligados.
- Não foi criada probabilidade para categorias de itens, distribuição final de quantidade, pesos de afixos ou rolagem de grupos.
- Não foi criada XP de boss.
- O comportamento de promoção sucessiva permanece pendente.
- O nível de referência que determina drops de Pedras de Fase permanece pendente.
- A política para pedras que ultrapassam nível 100 permanece pendente; o helper informa o valor solicitado e o valor limitado, mas não decide se o uso deve ser bloqueado.
- Nenhuma alteração foi feita no combate, inimigos existentes, movimentação, animações, interface ou salvamento.
- Validar a execução completa pelo GitHub Actions antes de integrar ou ativar qualquer sistema.

## 19. Junção da fundação de XP/drops com os módulos preparados (30/12/2026, Claude)

**Só estrutura: nada disto tem efeito no jogo.** A seção 18 (cálculos) e os 26 arquivos preparados da `main` foram unidos, resolvendo o conflito do pull request nº 4.

- `src/systems/ExperienceSystem.js` e `src/config/phaseStones.js`: ficou a versão com cálculos. `PHASE_STONE_CONFIG` foi mantido e lê os dados desse mesmo arquivo.
- `src/systems/DropGenerator.js`: aponta para `DropGenerationPipeline.js`. Havia duas listas de etapas de drop com nomes diferentes; vale só a de `config/dropRules.js`.
- `src/config/experience.js` e `src/config/drops.js`: leem o nível máximo e o estado ligado/desligado de `progression.js` e `dropRules.js`, sem repetir valores.
- `tests/game-foundation.test.js`: novo teste confere que todos os sistemas seguem desligados e que não há listas repetidas.
- Testado: sintaxe e testes unitários. Não testado em celular; o jogo não importa estes arquivos.
- Pendente: ligar `ExperienceSystem` ao `PlayerStats` (hoje a fonte do nível é `PlayerStats.level`) e as decisões abertas da seção 18.
