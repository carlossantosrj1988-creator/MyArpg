# 4. Monstros (modo Completar a fase)

## Tipos de grupo

| Grupo | Quem vem |
|---|---|
| Normal | só comuns |
| Mágico | **só mágicos**, com o mesmo modificador |
| Raro | 1 raro + comuns |

- **[DECIDIDO]** Os comuns do raro herdam **parte de tudo** que ele tem, inclusive o defensivo. Continuam comuns: vida, XP e drop de comum.
- **[DECIDIDO]** O perigo do raro é o bando acertar junto, e não o bando aguentar.
- **[DECIDIDO]** A posição é aleatória: mágico, raro e comum podem cair na mesma área.
- **[DECIDIDO]** Sai a proteção de 0,8 s depois de levar dano, quando as defesas estiverem ligadas no combate. **Feito na 0.14.** Cada ataque de cada inimigo conta.
- **[PENDENTE]** Conferir o dano dos monstros sem a proteção. Medido na fase 1, parado com 8 comuns em volta: 9 golpes de 6 por segundo, uns 55 de dano por segundo (antes, no máximo 7,5).
- **[PENDENTE]** Grupo só de raros (gangue de 3, no máximo 1 por mapa) como evento.

## O perigo aparece aos poucos

**[DECIDIDO]** Referência no começo do PoE 1: primeiro só comuns, e o raro aparece mais para a frente. O Difícil também serve de degrau.

**[TESTE]** Sempre 20 grupos no total:

| Nível | Fase | Mágicos | Raros | Itens no mapa |
|---:|---|---:|---:|---:|
| 1 | 1 Normal | 0 | 0 | uns 4 |
| 2 | 1 Difícil | 1 | 0 | uns 9 |
| 3 | 2 Normal | 1 | 0 | uns 9 |
| 4 | 2 Difícil | 2 | 0 | uns 14 |
| 5 | 3 Normal | 2 | 1 | uns 16 |
| 6 | 3 Difícil | 2 | 2 | uns 19 |

O sorteio é como um baralho: a quantidade de cada tipo é certa, e só o lugar é sorteado.

## Quantos por grupo

**[TESTE]**

| Nível | Grupos | Normal | Mágico | Raro |
|---:|---:|---:|---:|---|
| 1 a 6 | 20 | 6 a 10 | 3 a 5 | 1 + 5 a 8 |
| 20 | 24 | 7 a 11 | 4 a 6 | 1 + 6 a 9 |
| 40 | 28 | 8 a 12 | 5 a 7 | 1 + 7 a 10 |
| 60 | 32 | 9 a 13 | 6 a 8 | 1 + 8 a 11 |
| 80 | 36 | 10 a 14 | 7 a 9 | 1 + 9 a 12 |
| 100 | 40 | 11 a 15 | 8 a 10 | 1 + 10 a 13 |

- Níveis altos: acertar jogando. Com muitos mágicos, passa de 100 itens por mapa.
- O grupo só acorda quando o jogador chega perto. No máximo uns 60 ativos, por causa do celular.

## Força

**[TESTE]**

| Tipo | Vida | Dano |
|---|---:|---:|
| Comum | 1x | 1x |
| Mágico | 2,5x | 1,2x |
| Raro | 6x | 1,5x |
| Único | 15x | 2x |

- Comum com 30 de vida no nível 1 (morre em 2 tiros; hoje tem 60 e morre em 4).
- Por nível: vida +5% e dano +4%, um em cima do outro.

## XP

- Continua a regra que já está no código: `src/config/progression.js` e `monsterExperience.js`.
- **[DECIDIDO]** Serve para teste. Depois o Carlos ajusta até um número de mortes satisfatório, de preferência pelo Increased.

## Barras de vida

- **[DECIDIDO]** Todo monstro tem a barra verde em cima da cabeça.
- **[DECIDIDO]** Quem está na mira aparece no alto da tela com nome e vida, como no PoE, mostrando se é comum, incomum ou raro. Único leva a etiqueta BOSS. **[TESTE]** A mira é o último que levou golpe, por 3 s, e um raro não perde a vez para o comum do lado.
- **[DECIDIDO]** Há dois tipos de chefe:
  - **Chefe adicional**, que aparece no meio da fase: barra igual à dos monstros.
  - **Chefe principal (da fase) e Uber**: barra grande, como no PoE 2, com borda colorida e animada. Cada chefe pode ter a borda que o identifica.
- **[DECIDIDO]** Chefe principal e Uber chegam **invencíveis**, e a barra mostra isso: ela se forma na tela, e enquanto se forma ele não leva dano. São **3 segundos** (antes 1; o Carlos achou rápido demais).
- **[DECIDIDO]** O **Escudo de Vida não fica na borda**: enche por cima da vida, como uma segunda barra, no estilo dos jogos de briga de rua. É **azul para todos**, chefe principal e Uber inclusive, para representar o escudo de energia (o Carlos viu as versões coloridas e preferiu igual ao nosso). Só aparece em quem tem Escudo; quando acaba, volta a barra de vida normal. **[DECIDIDO]** Recarrega como o nosso: 5 s sem apanhar e volta a encher, 10% por segundo. **[TESTE]** Vale também para monstro com Escudo.
- **[DECIDIDO]** **Uber** tem a vida em camadas, como em Cadillacs and Dinosaurs: a cada tanto de vida, uma cor. A última é sempre a **amarela**, e quando ela cai aparece o **vermelho**. **[TESTE]** Nenhuma camada é azul, para não confundir com o Escudo.
- **[TESTE]** Chefes de exemplo em `src/config/bosses.js`: Capataz Cinzento (adicional), O Coveiro (fase; lanternas e fogo-fátuo) e Senhor do Ocaso (Uber de 6 camadas; labaredas e chifres). Todos ainda usam o corpo do Bruto Cinzento.
- No código: `src/ui/bossFrames.js` (bordas e escudos), `src/ui/lifeLayers.js` (camadas), `src/ui/Hud.js`. Para testar: Itens, CHAMAR INIMIGO.

## Bloqueio dos monstros

- **[DECIDIDO]** Monstros podem ter **bloqueio**. Ele vem dos **afixos das pedras** e dos **modificadores de monstros**. **[PENDENTE]** Números e como mostrar na tela.

## Ataques de acerto garantido

- **[DECIDIDO]** Chefes terão alguns ataques de **acerto garantido**: ignoram toda a Evasão, inclusive os 100% da Keystone Intocável. Os outros ataques deles podem ser evadidos normalmente.
- **[PENDENTE]** Quais ataques, em quais chefes, como o jogador reconhece um deles e se o Bloqueio ainda segura. Decidir ao criar cada chefe.
- No código, entra como uma marca no golpe, lida em `DefenseSystem.receiveHit`. Ainda não existe.

## Raio de visão (atributo da IA)

- **[DECIDIDO]** Existe o atributo **raio de visão**: a área em que a IA percebe um inimigo. Vale para os **monstros** e também para as **nossas criaturas**.
- **[DECIDIDO]** Os suportes de comportamento das criaturas mexem nele: **Guarda-costas** (Meat Shield) diminui, e elas ficam perto de você; **Frenesi da Matilha** (Feeding Frenzy) aumenta, e elas rodam tudo caçando.
- **[DECIDIDO]** **Corpo a corpo e à distância** têm raio de visão diferente.
- **[DECIDIDO]** **Alerta:** se o monstro leva um hit e não está vendo quem bateu, o raio dele **dobra**; em alguns monstros, **triplica**.
- **[DECIDIDO]** **Teto do raio**, já com o alerta: **chefes**, a tela de visão do jogo; **outros monstros**, a tela **mais metade** (1,5 tela).
- **[DECIDIDO]** O teto é **geral**, e vale também para as **nossas criaturas**: a tela do jogo. O **Frenesi da Matilha** põe o teto **um pouco além** da tela, e elas passam a sair da nossa visão.
- **[DECIDIDO]** Criatura nossa que **bate no teto larga a briga e volta a seguir** o jogador. Nunca fica parada lá batendo.
- **[DECIDIDO]** Consequência desejada: um hit vindo de além do teto acerta o grupo e ele **não sabe o que está acontecendo**. Levar dano não acorda sempre; só aumenta a área.
- **[TESTE]** O tamanho da tela seria um número fixo, igual em todos os celulares, para a dificuldade não mudar com o aparelho.
- **[DECIDIDO]** Quem bate no teto volta **até a metade do teto** antes de brigar de novo, para não ficar sendo puxado toda hora.
- **[DECIDIDO]** Criatura nossa que bateu no teto e em **5 segundos** não conseguiu voltar até a metade (presa numa parede, lenta demais) **reaparece perto do jogador**. **Feito (0.37)** no Irmão de Combate; as criaturas usam o mesmo `RETURN_LIMIT`.
- **[TESTE]** O monstro usa a mesma regra: você passou do teto, ele desiste e volta para o lugar dele. No caminho, só te percebe de novo dentro de metade do teto.
- **Feito (0.36)** nos monstros e no Irmão de Combate.
- **[DECIDIDO]** O raio é **todo escondido**, como no PoE: nenhum aviso na tela de que o monstro viu, entrou em alerta ou desistiu. (Os sinais ! e ? da 0.36 saíram na 0.38.)
- **[TESTE]** Números em `src/config/vision.js`: tela 400 px; corpo a corpo 200, à distância 300, chefe 300; alerta dura 5 s, dobra, e **triplica nos raros**.
- **[PENDENTE]** Quem acorda chama os colados nele? No modo de ondas todos vêm direto? (sugestões do Claude)
- No código: `src/systems/Vision.js`, lido em `Enemy.updateAI`. As criaturas usam `VISION_CAP.creature` quando existirem.

## Ideias de monstros e modificadores

**[TESTE]** Ideias do Claude, ainda sem resposta do Carlos. Os monstros seriam a segurança do lugar assaltado:

- **Monstros:** Enxame (drones), Guarda, Atirador, Brutamontes (o Ashen Brute atual), Kamikaze e Suporte.
- **Modificadores:** Veloz, Blindado, Explosivo, Incendiário, Congelante, Elétrico, Líder e Vampiro.
- **Boss:** uma mulher pegando fogo, lembrada pelo Carlos do começo do PoE 1 como referência de boss que solta 1 a 3 itens. Criar uma versão própria.
- **[DECIDIDO]** Cada monstro tem o crítico dele, definido na criação, seguindo a regra de crítico do jogo (`08-numeros-e-armas.md`): chance mínima e recompensa alta, começando em x2. **[PENDENTE]** O Carlos vai explicar como monta a base de cada monstro quando chegar essa parte.
- **[DECIDIDO]** (2027-01-01) **Chance de crítico base dos monstros**, por raridade: Comum **0,5%**, Mágico **1%**, Raro **2%**, Único **3%**.
- **[DECIDIDO]** **Ordem da conta:** base da raridade × o **tipo do monstro** (um aumento em %, definido quando ele é criado) = base daquele monstro. Os aumentos (increased) dos modificadores e da pedra somam entre si e vêm **depois**, em cima dessa base.
  - Exemplo do Carlos: um tipo de monstro com +20% de crítico. O comum dele é 0,5% + 20% = **0,6%**; o raro é 2% + 20% = **2,4%**. Com um modificador de +300%, o raro vai a 9,6%.
  - Assim o mesmo tipo de monstro serve para todas as raridades.
  - **No jogo (0.56)**: `MONSTER_CRITICAL` em `src/config/enemies.js`, e o tipo do monstro em `traits`.
- **[DECIDIDO]** **Monstro tem Defesa e Evasão em valor (flat), igual ao personagem.** Os modificadores e o tipo do monstro aumentam esse valor em %. Exemplo: +100% de Defesa dobra o valor de Defesa dele. **No jogo (0.56)**, com valor base de teste. **[PENDENTE]** O valor base por nível e raridade.
- **[DECIDIDO]** **O monstro usa literalmente os mesmos status do personagem**: Defesa, Evasão geral, as três evasões secundárias (corpo a corpo, projétil e área), as cinco resistências (com a física), Escudo, crítico e o resto, com as mesmas contas. Entendimento do Claude: os tetos também são os mesmos (Defesa e Evasão 20%, secundárias 60%, total 80%, resistências 60%), e um tipo de monstro pode nascer com teto maior, como o personagem consegue por passiva.
  - No código: usar o mesmo cálculo do `PlayerStats` nos monstros, em vez de um separado. Os mods da pedra passam a entrar como modificadores desses status.

## Corpos dos monstros

- **[DECIDIDO]** (2027-01-01) **O corpo do monstro morto não some do mapa**, e **perde o colisor**: ninguém esbarra nele, nem tiro. É dele que o Necromante revive.
- **[DECIDIDO]** Monstro revivido **não dá XP nem item**.

## Modificadores

- **[DECIDIDO]** (2027-01-01) As listas do PoE 2 e do PoE 1 foram vistas uma por uma: **49 entram**, 4 guardados e 3 fora. Tudo em `Claude/modificadores-dos-monstros.md`. **No jogo desde a 0.56 a 0.59** (44 deles).
- **[DECIDIDO]** **Nenhuma combinação é proibida.** Um raro pode ser pior que um chefe, como no PoE.

## Ordem das próximas atualizações

- **[DECIDIDO]** (2027-01-01) Primeiro a atualização dos **modificadores** (com os números de teste da base). A **base dos monstros** (Vida, dano, Defesa, velocidade, quem atira) é bem provável que seja a atualização seguinte.
- O monstro de teste (Bruto Cinzento) bate com a cauda em vez da garra. **Não precisa arrumar**: ele é só de teste.
