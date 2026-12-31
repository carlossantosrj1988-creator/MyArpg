# Fundação dos sistemas de progressão, experiência e drops

**Status:** regras de design organizadas em 30/12/2026.  
**Escopo:** documentação de design. Nada neste arquivo significa que os sistemas estejam implementados no jogo.  
**Regra de leitura:** separar sempre regras aprovadas, exemplos de referência e decisões pendentes. Não completar lacunas por suposição.

Este documento reúne a fundação definida para progressão das fases, níveis do personagem, XP dos monstros, geração universal de drops, raridade, Item Level e Pedras de Fase. Ele complementa `CONTEXT.md`; não o substitui.

> **Atualizado em 30/12/2026:** fases, pedras, grupos, drops e moedas mudaram. Vale o que está em [Claude/decisoes/](Claude/decisoes/00-LEIA-PRIMEIRO.md) onde houver diferença. A curva de XP daqui continua valendo.

---

## 1. Progressão das fases e dificuldade

### 1.1 Limite e dificuldade

- O jogo terá **50 fases**.
- O nível máximo absoluto dos monstros é **100**.
- Cada fase pode ser iniciada em Normal ou Difícil.
- A dificuldade é calculada por:

`D_normal = 2 × Fase − 1`  
`D_difícil = 2 × Fase`

| Fase | Normal | Difícil |
|---:|---:|---:|
| 1 | 1 | 2 |
| 2 | 3 | 4 |
| 3 | 5 | 6 |
| 10 | 19 | 20 |
| 20 | 39 | 40 |
| 30 | 59 | 60 |
| 40 | 79 | 80 |
| 50 | 99 | 100 |

A dificuldade selecionada define a base do nível dos monstros. Pedras de Fase somam seu tier a essa dificuldade, conforme a seção 6.

### 1.2 Desbloqueio

- As fases 1, 2 e 3 começam liberadas.
- Para liberar o próximo grupo de três fases, é necessário concluir a última fase do grupo atual no modo Difícil.
- Exemplos: concluir 3 Difícil libera 4–6; concluir 6 Difícil libera 7–9; concluir 9 Difícil libera 10–12.
- O padrão continua em grupos de três.
- A Fase 48 Difícil libera as fases finais 49 e 50.
- A progressão não obriga o jogador a concluir todas as fases anteriores em ordem: qualquer fase já liberada pode ser escolhida.
- Normal e Difícil são escolhas disponíveis; Difícil não exige desbloqueio próprio.

**Pendente:** confirmar se a conclusão exige explicitamente derrotar o boss e encerrar a fase; confirmar se o desbloqueio é por personagem ou por conta; confirmar como os desbloqueios se relacionam entre os três modos de jogo.

### 1.3 Modos de aventura

Há três modos, cada um com sua própria lista independente de fases:
1. Sobrevivência.
2. Completar a fase (percorrer a fase e derrotar o boss que a encerra).
3. Chefes únicos (encontros específicos contra bosses).

Não assumir que desbloqueios em um modo liberam fases nos outros: essa relação ainda precisa ser decidida.

---

## 2. Nível e experiência do personagem

### 2.1 Regras gerais

- Nível máximo do personagem: **100**.
- A XP necessária é definida para cada avanço individual, não como uma tabela de XP acumulada por nível.
- A curva começa com 100 XP e cresce por incrementos sucessivos.
- Increased multiplica **somente o novo incremento**; não recalcula nem multiplica a XP já exigida no avanço anterior.

### 2.2 Fórmula-base

Para o primeiro avanço:

`XP(1 → 2) = 100`

Para os avanços seguintes, sendo `L` o nível de origem:

`XP(L → L+1) = XP(L−1 → L) + 100 × (L−1) × (1 + Increased/100)`

Sem Increased, o incremento novo cresce em 100 XP por nível: +100, +200, +300, +400 etc.

Exemplo: no avanço 10→11, o valor anterior é 3.700 XP. O incremento-base é 900. Com 100% Increased, o incremento passa a 1.800; portanto, 3.700 + 1.800 = **5.500 XP**.

### 2.3 Escala de Increased aprovada

- Avanços 1→2 até 9→10: 0%.
- 10→11 até 19→20: 100%.
- 20→21 até 29→30: 200%.
- 30→31 até 39→40: 300%.
- 40→41 até 49→50: 400%.
- 50→51 até 59→60: 500%.
- 60→61 até 69→70: 600%.
- 70→71 até 79→80: 700%.
- 80→81 até 89→90: 800%.
- **90→91: 1.000%**.
- 91→92: 1.100%; 92→93: 1.200%; 93→94: 1.300%; 94→95: 1.400%; 95→96: 1.500%; 96→97: 1.600%; 97→98: 1.700%; 98→99: 1.800%.
- **99→100: 2.000%**.

Os saltos de 800% para 1.000% em 90→91 e de 1.800% para 2.000% em 99→100 são intencionais e confirmados.

### 2.4 Tabela completa de XP por avanço

Os valores abaixo são XP necessária para aquele avanço, não XP acumulada.

| Avanço | Increased | XP necessária |
|---|---:|---:|
| 1 → 2 | 0% | 100 |
| 2 → 3 | 0% | 200 |
| 3 → 4 | 0% | 400 |
| 4 → 5 | 0% | 700 |
| 5 → 6 | 0% | 1.100 |
| 6 → 7 | 0% | 1.600 |
| 7 → 8 | 0% | 2.200 |
| 8 → 9 | 0% | 2.900 |
| 9 → 10 | 0% | 3.700 |
| 10 → 11 | 100% | 5.500 |
| 11 → 12 | 100% | 7.500 |
| 12 → 13 | 100% | 9.700 |
| 13 → 14 | 100% | 12.100 |
| 14 → 15 | 100% | 14.700 |
| 15 → 16 | 100% | 17.500 |
| 16 → 17 | 100% | 20.500 |
| 17 → 18 | 100% | 23.700 |
| 18 → 19 | 100% | 27.100 |
| 19 → 20 | 100% | 30.700 |
| 20 → 21 | 200% | 36.400 |
| 21 → 22 | 200% | 42.400 |
| 22 → 23 | 200% | 48.700 |
| 23 → 24 | 200% | 55.300 |
| 24 → 25 | 200% | 62.200 |
| 25 → 26 | 200% | 69.400 |
| 26 → 27 | 200% | 76.900 |
| 27 → 28 | 200% | 84.700 |
| 28 → 29 | 200% | 92.800 |
| 29 → 30 | 200% | 101.200 |
| 30 → 31 | 300% | 112.800 |
| 31 → 32 | 300% | 124.800 |
| 32 → 33 | 300% | 137.200 |
| 33 → 34 | 300% | 150.000 |
| 34 → 35 | 300% | 163.200 |
| 35 → 36 | 300% | 176.800 |
| 36 → 37 | 300% | 190.800 |
| 37 → 38 | 300% | 205.200 |
| 38 → 39 | 300% | 220.000 |
| 39 → 40 | 300% | 235.200 |
| 40 → 41 | 400% | 254.700 |
| 41 → 42 | 400% | 274.700 |
| 42 → 43 | 400% | 295.200 |
| 43 → 44 | 400% | 316.200 |
| 44 → 45 | 400% | 337.700 |
| 45 → 46 | 400% | 359.700 |
| 46 → 47 | 400% | 382.200 |
| 47 → 48 | 400% | 405.200 |
| 48 → 49 | 400% | 428.700 |
| 49 → 50 | 400% | 452.700 |
| 50 → 51 | 500% | 482.100 |
| 51 → 52 | 500% | 512.100 |
| 52 → 53 | 500% | 542.700 |
| 53 → 54 | 500% | 573.900 |
| 54 → 55 | 500% | 605.700 |
| 55 → 56 | 500% | 638.100 |
| 56 → 57 | 500% | 671.100 |
| 57 → 58 | 500% | 704.700 |
| 58 → 59 | 500% | 738.900 |
| 59 → 60 | 500% | 773.700 |
| 60 → 61 | 600% | 815.000 |
| 61 → 62 | 600% | 857.000 |
| 62 → 63 | 600% | 899.700 |
| 63 → 64 | 600% | 943.100 |
| 64 → 65 | 600% | 987.200 |
| 65 → 66 | 600% | 1.032.000 |
| 66 → 67 | 600% | 1.077.500 |
| 67 → 68 | 600% | 1.123.700 |
| 68 → 69 | 600% | 1.170.600 |
| 69 → 70 | 600% | 1.218.200 |
| 70 → 71 | 700% | 1.273.400 |
| 71 → 72 | 700% | 1.329.400 |
| 72 → 73 | 700% | 1.386.200 |
| 73 → 74 | 700% | 1.443.800 |
| 74 → 75 | 700% | 1.502.200 |
| 75 → 76 | 700% | 1.561.400 |
| 76 → 77 | 700% | 1.621.400 |
| 77 → 78 | 700% | 1.682.200 |
| 78 → 79 | 700% | 1.743.800 |
| 79 → 80 | 700% | 1.806.200 |
| 80 → 81 | 800% | 1.877.300 |
| 81 → 82 | 800% | 1.949.300 |
| 82 → 83 | 800% | 2.022.200 |
| 83 → 84 | 800% | 2.096.000 |
| 84 → 85 | 800% | 2.170.700 |
| 85 → 86 | 800% | 2.246.300 |
| 86 → 87 | 800% | 2.322.800 |
| 87 → 88 | 800% | 2.400.200 |
| 88 → 89 | 800% | 2.478.500 |
| 89 → 90 | 800% | 2.557.700 |
| 90 → 91 | 1000% | 2.655.600 |
| 91 → 92 | 1100% | 2.763.600 |
| 92 → 93 | 1200% | 2.881.900 |
| 93 → 94 | 1300% | 3.010.700 |
| 94 → 95 | 1400% | 3.150.200 |
| 95 → 96 | 1500% | 3.300.600 |
| 96 → 97 | 1600% | 3.462.100 |
| 97 → 98 | 1700% | 3.634.900 |
| 98 → 99 | 1800% | 3.819.200 |
| 99 → 100 | 2000% | 4.025.000 |

**XP acumulada do nível 1 ao 100:** 92.616.700 XP.

---

## 3. Experiência concedida pelos monstros

### 3.1 XP-base da fase

A XP-base corresponde ao nível final da fase, calculado pela dificuldade escolhida mais o tier da Pedra de Fase utilizada.

Exemplos sem pedra:
- Fase 1 Normal: 1 XP-base.
- Fase 1 Difícil: 2 XP-base.
- Fase 2 Normal: 3 XP-base.
- Fase 2 Difícil: 4 XP-base.
- Fase 10 Difícil: 20 XP-base.
- Fase 50 Normal: 99 XP-base.
- Fase 50 Difícil: 100 XP-base.

O tier da pedra soma à dificuldade e aumenta a XP-base. A XP-base não é um valor fixo universal: muda conforme o nível final da fase.

### 3.2 Multiplicadores por categoria

| Categoria | Modificadores individuais | Multiplicador | Fórmula |
|---|---:|---:|---|
| Comum | — | 1× | XP-base |
| Mágico | 1 | 2× | (M + 1) × XP-base |
| Mágico | 2 | 3× | (M + 1) × XP-base |
| Mágico | 3 | 4× | (M + 1) × XP-base |
| Raro | 2 | 4× | 2M × XP-base |
| Raro | 3 | 6× | 2M × XP-base |
| Raro | 4 | 8× | 2M × XP-base |
| Raro | 5 | 10× | 2M × XP-base |
| Único | 0 especiais | 10× | (10 + especiais) × XP-base |
| Único | 3 especiais | 13× | (10 + especiais) × XP-base |

`M` representa a quantidade total de modificadores individuais na ficha do monstro. Os modificadores naturais e os adicionais são contados juntos.

- Mágicos começam com 1 modificador natural e multiplicador 2×; cada modificador individual adicional acrescenta +1×.
- Raros começam com 2 modificadores naturais e multiplicador 4×; cada modificador individual adicional acrescenta +2×.
- Únicos começam em 10×; cada modificador especial acrescenta +1×.
- **Somente modificadores individuais da ficha do monstro contam para XP.**
- Modificadores globais da Pedra de Fase não aumentam a XP do monstro.
- XP é independente da rolagem de drops.

### 3.3 Exemplo de referência: Fase 50 Difícil

XP-base = 100.

| Monstro | XP por morte |
|---|---:|
| Comum | 100 |
| Mágico (1 mod) | 200 |
| Mágico (2 mods) | 300 |
| Mágico (3 mods) | 400 |
| Raro (2 mods) | 400 |
| Raro (3 mods) | 600 |
| Raro (4 mods) | 800 |
| Raro (5 mods) | 1.000 |
| Único (0 especiais) | 1.000 |
| Único (3 especiais) | 1.300 |

### 3.4 Teste de referência: avanço 99→100

XP necessária: **4.025.000**.

| Tipo de monstro | XP por morte | Mortes para alcançar o avanço |
|---|---:|---:|
| Comum | 100 | 40.250 |
| Mágico (1 mod) | 200 | 20.125 |
| Mágico (2 mods) | 300 | 13.417 |
| Mágico (3 mods) | 400 | 10.063 |
| Raro (2 mods) | 400 | 10.063 |
| Raro (3 mods) | 600 | 6.709 |
| Raro (4 mods) | 800 | 5.032 |
| Raro (5 mods) | 1.000 | 4.025 |
| Único (0 especiais) | 1.000 | 4.025 |
| Único (3 especiais) | 1.300 | 3.097 |

Mortes arredondadas para cima. É uma comparação isolada: não representa a composição real de uma fase.

### 3.5 Filosofia de balanceamento da XP

Os números de XP-base e multiplicadores formam uma **base de teste**, não uma promessa de balanceamento definitivo. Monstros poderão ter mais modificadores individuais do que os exemplos usados nas tabelas. Primeiro serão testadas a população, a composição dos grupos e a quantidade de modificadores. Se a progressão estiver lenta ou rápida demais, os valores de Increased da curva de XP do personagem poderão ser ajustados.

Não inventar uma média de XP por fase sem definir antes quantos monstros de cada categoria aparecem e quantos modificadores possuem.

**Pendente:** XP dos bosses e composição média real dos grupos.

---

## 4. Geração universal de drops

A sequência abaixo é universal: aplica-se à geração de qualquer drop do jogo. As sub-rolagens específicas de itens que não sejam equipamentos ainda precisam ser definidas.

### 4.1 Sequência obrigatória

1. **Quantidade:** rolar quantos itens o monstro tentará gerar. Exemplo-base de um monstro comum na Fase 1: sorteio entre 0 e 5 itens.
2. **Categoria geral:** para cada item gerado, sortear a categoria (arma, armadura, acessório, moeda, Pedra de Fase etc.).
3. **Tipo específico:** se for equipamento, sortear o tipo dentro da categoria (por exemplo, arma → espada, varinha, arco; armadura → elmo, peitoral, luvas etc.).
4. **Item Level (ilvl):** definir o ilvl respeitando o nível do monstro. O ilvl nunca pode superar o nível do monstro; um monstro nível 1 nunca gera ilvl 2 ou superior.
5. **Retirada dos ilvls antigos:** aplicar a progressão que remove níveis baixos da tabela de drops (detalhada em 4.2).
6. **Base específica:** sortear a base correspondente ao tipo e ao ilvl disponível (por exemplo, arma → arco → uma base de arco compatível com o ilvl).
7. **Raridade inicial:** sortear Normal, Mágico, Raro ou Único.
8. **Identificação e geração de propriedades:** depois que o item cai, se não for comum, precisa ser identificado e passa por rolagens de peso para determinar quais afixos/propriedades recebe e os valores. Comum não recebe afixos; Mágico e Raro recebem afixos conforme regras e pesos; Único recebe propriedades especiais próprias.

Não pular etapas nem antecipar rolagens. A promoção de nível e a promoção de raridade são aplicadas nas etapas apropriadas, conforme as seções 5.2 e 5.3.

### 4.2 Retirada progressiva dos Item Levels baixos

A cada novo nível de monstro, o ilvl mais baixo seguinte é retirado da tabela de drops. Exemplos confirmados:
- Monstro nível 11: deixa de dropar ilvl 1.
- Nível 12: deixa de dropar ilvl 1 e 2.
- Nível 13: deixa de dropar ilvl 1, 2 e 3.

O ilvl máximo continua limitado ao nível do monstro. A regra de retirada é independente da promoção posterior por raridade.

---

## 5. Quantidade, raridade e promoção de níveis

### 5.1 Quantidade e raridade na faixa de quantidade

A quantidade e a raridade atuam de maneiras diferentes:

- **Quantidade:** aumenta proporcionalmente os limites mínimo e máximo da faixa.
- **Raridade:** aumenta o limite mínimo, sem aumentar o máximo, e favorece resultados mais altos dentro da faixa. Não é apenas uma simples troca do piso: a distribuição deve dar maior tendência a resultados próximos do teto.
- Se o mínimo inicial for 0, a raridade não transforma esse zero em um mínimo positivo por multiplicação. Portanto, ainda é possível não obter drop.
- O mínimo de quantidade da fase continua podendo ser 0.

Exemplo conceitual com faixa inicial 2–10:
- +10% de quantidade: 2,2–11.
- Depois, +50% de raridade: mínimo 3,3; máximo permanece 11.
- A rolagem deve favorecer valores mais altos conforme a raridade, mas a função matemática exata da distribuição ainda não foi definida.

**Pendente:** definir a distribuição probabilística, precisão decimal e arredondamento da quantidade final.

### 5.2 Promoção de Item Level, tier de pedra e nível de moeda

A raridade também pode promover o nível/tier do resultado, depois de definido o nível inicial:

- Cada 100% de bônus de raridade garante uma promoção de um nível.
- O percentual excedente é uma chance proporcional de uma promoção adicional.
- Exemplos começando no ilvl 1:
  - 0%: permanece ilvl 1.
  - 10%: 10% de chance de ilvl 2.
  - 100%: ilvl 2 garantido.
  - 110%: ilvl 2 garantido e 10% de chance de ilvl 3.
- Um item que começa no ilvl 2 já tem vantagem para chegar ao ilvl 3 em relação a um item que começa no ilvl 1.

A mesma lógica se aplica a:
- Item Level de equipamentos;
- Tier das Pedras de Fase;
- Nível das moedas que possuírem categorias por nível.

As promoções respeitam os limites aplicáveis de ilvl, tier ou nível.

**Pendente:** definir como resolver mais de uma promoção adicional quando houver múltiplos blocos completos de 100% ou sucessos em sequência. Não presumir tentativas ilimitadas.

### 5.3 Promoção da raridade do equipamento

Depois da raridade inicial, existe uma chance adicional de subir uma categoria:

- Cada 10% de bônus de raridade concede 0,5 ponto percentual de chance de promoção.
- Normal → Mágico.
- Mágico → Raro.
- Raro → Único.
- Promoção de Único não está definida.

| Bônus de raridade | Chance de subir uma categoria |
|---:|---:|
| 10% | 0,5% |
| 100% | 5% |
| 200% | 10% |
| 500% | 25% |

Exemplo: com 100% de bônus, se a raridade inicial for Normal, há 5% de chance de virar Mágico; se for Mágico, 5% de chance de virar Raro.

Esta promoção é diferente da promoção de ilvl/tier: não existe promoção garantida a cada 100% nessa regra.

**Pendente:** confirmar se uma promoção de raridade pode continuar para mais de uma categoria na mesma geração.

---

## 6. Pedras de Fase

As Pedras de Fase são inspiradas nas Waystones/mapas de Path of Exile, mas obedecem às regras próprias deste jogo.

### 6.1 Acesso às fases

- Pedras não são necessárias para abrir ou iniciar uma fase.
- Todas as fases já desbloqueadas podem ser iniciadas sem possuir pedra.
- Pedras são drops das fases e funcionam como modificadores opcionais de dificuldade/recompensa.
- O desbloqueio de fases continua seguindo a regra de grupos e conclusão em Difícil; não depende de possuir pedras.

### 6.2 Tier e início dos drops

- As pedras começam a dropar a partir do nível 5.
- A cada dois níveis começa a faixa do tier seguinte.

| Tier | Começa a dropar no nível |
|---:|---:|
| T1 | 5 |
| T2 | 7 |
| T3 | 9 |
| T4 | 11 |
| T5 | 13 |
| T6 | 15 |

Regra de retirada já confirmada:
- Quando T5 começa a dropar (nível 13), T1 deixa de dropar.
- Quando T6 começa a dropar (nível 15), T2 deixa de dropar.

A progressão além desses exemplos deve seguir a regra geral definida pelo usuário, mas não inventar detalhes adicionais sem validar a tabela completa.

**Pendente:** confirmar se o nível que controla a tabela é o nível do monstro, o nível da área/fase ou outro valor. Não confundir com nível do personagem.

### 6.3 Relação de tiers inferiores

Usar uma pedra de tier superior melhora um pouco a chance de dropar pedras dos tiers inferiores que ainda continuam disponíveis.

| Pedra utilizada | Tiers inferiores beneficiados |
|---:|---|
| T1 | Nenhum |
| T2 | T1 |
| T3 | T1 e T2 |
| T4 | T1, T2 e T3 |
| T5 | T2, T3 e T4 |
| T6 | T3, T4 e T5 |

A melhoria é pequena; percentuais ainda não foram definidos. A raridade natural de drop aumenta com o tier. O avanço do jogo também oferece mais oportunidades de drop por haver mais monstros, compensando parcialmente a raridade individual.

### 6.4 Combinação

- 3 pedras do mesmo tier são combinadas para gerar 1 pedra do tier imediatamente superior.
- A combinação é garantida, sem chance de falha.
- Exemplo: 3×T1 = 1×T2; 3×T2 = 1×T3.

### 6.5 Efeito na dificuldade

- O tier da pedra é somado à dificuldade selecionada da fase.
- Exemplo: dificuldade 1 + Pedra T20 = nível 21 para os monstros.
- A dificuldade absoluta dos monstros tem teto 100.

**Pendente:** definir o comportamento quando dificuldade da fase + tier da pedra ultrapassar 100: impedir o uso da pedra, limitar o nível final a 100 ou outra regra. Não escolher uma solução sem aprovação.

### 6.6 Implícitos e afixos

- Pedras têm implícitos e afixos.
- Limite: até 2 prefixos e 2 sufixos (4 afixos).
- Prefixos e sufixos fortalecem os monstros.
- Implícitos representam raridade e quantidade de drops.
- O tier da pedra não aumenta diretamente os implícitos de raridade/quantidade.
- Uma pedra sem prefixos/sufixos ainda aumenta o nível/dificuldade dos monstros, a XP-base e melhora o drop pelo aumento de dificuldade.
- Não há bônus adicional separado além dos implícitos, afixos e efeito do nível/dificuldade.

Exemplo conceitual de correlação entre força e recompensa: +10% de vida dos monstros poderia corresponder a +1% de raridade; +50% de vida poderia corresponder a +5%. Isso é apenas exemplo de proporcionalidade, não uma fórmula geral aprovada.

Afixos podem adicionar monstros a grupos já existentes, sem criar grupos novos. Exemplo: “Adiciona 1 monstro raro ao grupo aleatório do mapa”; um grupo com 10 passaria a 11.

**Pendente:** definir os pesos e valores dos afixos e se monstros adicionados por afixos respeitam os limites de composição ou podem ultrapassá-los.

---

## 7. Geração e composição dos grupos de monstros

Categorias definidas:
- Comuns.
- Mágicos.
- Raros.
- Únicos.
- Bosses são encontros/categoria especial da fase e não devem ser misturados às categorias comuns sem decisão específica.

Princípios aprovados:
- O jogo deve ter combate frenético.
- Cada fase define a geração normal de grupos e limites de composição: quantidade/proporção de comuns, mágicos, raros, únicos e boss.
- A composição usa aleatoriedade controlada, com limites para evitar resultados extremos (por exemplo, grupos compostos somente por raros ou mágicos).
- Afixos das Pedras de Fase podem adicionar monstros a grupos existentes, não criar novos grupos.

A geração de monstros deve considerar separadamente quantidade de grupos, tamanho de cada grupo e composição de cada grupo.

**Pendente:** quantidades e proporções por fase, tamanhos de grupos, pesos de sorteio e limites exatos. Não inventar números nem presumir que cada tier de pedra adiciona um grupo ou aumenta o tamanho de todos os grupos.

---

## 8. Progressão da quantidade-base de drops por fase

A quantidade-base de itens que um monstro pode tentar gerar progride conforme a fase:

- Base inicial: mínimo 0, máximo 5.
- A cada 10 fases, +1 no máximo.
- A cada 40 fases, +1 no mínimo.
- Dentro do limite atual de 50 fases, o mínimo aumenta somente na Fase 40; não aumenta novamente na Fase 50.

| Fase | Mínimo | Máximo |
|---:|---:|---:|
| 1 | 0 | 5 |
| 10 | 0 | 6 |
| 20 | 0 | 7 |
| 30 | 0 | 8 |
| 40 | 1 | 9 |
| 50 | 1 | 10 |

A quantidade efetiva ainda é afetada pelos modificadores de quantidade/raridade e pela rolagem definida na seção 5.1.

---

## 9. Decisões pendentes consolidadas

Esta lista é deliberadamente explícita para impedir que a implementação preencha lacunas por conta própria:

1. Fórmula exata da distribuição de quantidade/raridade e arredondamento decimal.
2. Pesos e valores concretos dos afixos de equipamentos, monstros e pedras.
3. Como resolver múltiplas promoções de ilvl/tier/nível de moeda e promoções sucessivas de raridade.
4. Qual nível controla o início e a retirada dos tiers de Pedras de Fase.
5. O que fazer quando a dificuldade somada ao tier da pedra excede o teto 100.
6. XP dos bosses.
7. Quantidade, tamanho e composição dos grupos por fase.
8. Se monstros adicionados por afixos respeitam os limites de composição.
9. Como as categorias de drop não relacionadas a equipamento usam as etapas específicas após o sorteio da categoria.
10. Relação dos desbloqueios entre os três modos de aventura e se a progressão é por personagem ou conta.
11. Critério exato de conclusão de fase para desbloqueio (incluindo encerramento após o boss).

---

## 10. Orientações para implementação futura

- Este documento descreve design; não autoriza implementação automática.
- Não alterar os valores aprovados sem confirmação.
- Não inventar pesos, probabilidades, quantidades de monstros, XP de bosses ou comportamento de limite.
- Manter XP dos monstros independente dos drops.
- Manter modificadores globais das Pedras de Fase fora do cálculo de XP individual.
- Preservar a sequência universal de geração de drops.
- Distinguir valores aprovados, exemplos ilustrativos e decisões pendentes.
- Quando os testes mostrarem necessidade de ajuste, considerar Increased como ferramenta de balanceamento da curva do personagem, sem assumir que isso muda a XP concedida pelos monstros.
- Antes de implementar qualquer sistema, apresentar o plano e os arquivos que serão afetados. Não começar a programar apenas por este documento.
