# Afixos

Item raro tem até 2 prefixos e 2 sufixos (`05-drops-itens-e-moedas.md`). O bônus da base (implícito) **não conta** no limite, e desde a 0.79 a tela separa: "DA BASE" e "MODS 3 DE 4". Só o Vírus passa do limite. **[DECIDIDO]** Cada mod leva um pequeno **P** ou **S** com o tier (P6, S6): prefixo ou sufixo (0.81). Primeiro fechamos quais existem em cada item, depois os números.

## Regras gerais

- **[DECIDIDO]** Não existe leech (roubo de vida em % do dano). No lugar dele há **Vida ao acertar** e **Mana ao acertar**, com valor fixo. São afixos **raros**.
- **[DECIDIDO]** Não há afixo de poção (`09-acessorios.md`).
- **[DECIDIDO]** Existe afixo de + Aura fixo em itens: peitoral, amuleto e cajado (**[TESTE]**). O cetro dá pelo implícito.
- **[DECIDIDO]** + dano crítico flat como afixo está na **faca** e no **cajado**. Nas outras armas fica só nos implícitos.

## Espada

**[DECIDIDO]** Lista revisada pelo Carlos. Valores e pesos no fim deste arquivo.

| Prefixos | Sufixos |
|---|---|
| + dano físico | % de velocidade de ataque |
| % de dano físico | % de chance de crítico |
| + dano de fogo | Vida ao acertar (raro) |
| + dano de gelo | Mana ao acertar (raro) |
| + dano de raio | Vida ao matar |
| + dano de caos | + nível de habilidades corpo a corpo |
| % de dano elemental em ataques | |

O Carlos tirou FOR e DES da espada.

**[TESTE]** "Ao acertar" conta por monstro acertado, com valor 1 a 3 (mostrado ao Carlos, sem objeção). Já no jogo.

## Outras armas

**[TESTE]** Proposta do Claude, a partir da espada.

- **Faca [DECIDIDO]:** igual à espada, mas **sem** nível de habilidades corpo a corpo e **com + dano crítico** flat no sufixo. O valor segue a regra de crítico do Carlos: bônus de **+1** (x2 vira x3), nunca em %. Valores na tabela de dano crítico, no fim deste arquivo.
- **Pistola e rifle:** igual à espada, trocando "nível de habilidades corpo a corpo" por **nível de habilidades de projétil**, e com **% de velocidade de projétil** como sufixo a mais. **[DECIDIDO]** Também têm **projétil adicional**, muito raro: a pistola dá **+1**, e o rifle dá **+1 até +2**, porque a pistola pode vir uma em cada mão.
- **Varinha [DECIDIDO]:** sem Aura, porque ela pode ser usada junto com o cetro.

| Prefixos | Sufixos |
|---|---|
| % de dano de magia | % de velocidade de conjuração |
| + dano físico em magias | % de chance de crítico de magia |
| + dano de fogo em magias | % de regeneração de Mana |
| + dano de gelo em magias | Mana ao matar |
| + dano de raio em magias | |
| + dano de caos em magias | |
| + Mana | |
| + nível de magias (ver abaixo) | |

- **Cetro:** flat para as criaturas e área de presença são **[DECIDIDO]**; o resto é **[TESTE]**.

| Prefixos | Sufixos |
|---|---|
| % de Aura do próprio cetro | + nível de habilidades de invocação |
| + dano físico, fogo, gelo, raio ou caos das criaturas (5 afixos) | % de velocidade de ataque das criaturas |
| % de dano das criaturas | % de resistência elemental das criaturas |
| % de Vida das criaturas | % de área de presença |
| + Mana | % de regeneração de Mana |

### Nível de magias na varinha

**[DECIDIDO]** É **prefixo**, e a varinha só pode ter **um** desta lista:

| Afixo | Máximo |
|---|---:|
| + nível de todas as magias | +3 |
| + nível de magias físicas | +4 |
| + nível de magias de fogo | +4 |
| + nível de magias de gelo | +4 |
| + nível de magias de raio | +4 |
| + nível de magias de caos | +4 |

## Cajado

**[DECIDIDO]** Quase igual à varinha, com estas diferenças: tem **Aura** no prefixo, **não** tem chance de crítico e tem **+ dano crítico** flat no sufixo.

| Prefixos | Sufixos |
|---|---|
| % de dano de magia | % de velocidade de conjuração |
| + dano físico, fogo, gelo, raio ou caos em magias (5 afixos) | + dano crítico |
| + Mana | % de regeneração de Mana |
| + Aura | Mana ao matar |
| + nível de todas as magias, até **+4** | + nível de um tipo de magia (físico, fogo, gelo, raio ou caos), até **+5** |

- Como um é prefixo e o outro é sufixo, os dois podem vir juntos: até **+9** em um tipo de magia, só no cajado.

## Armaduras

Proposta do Claude revisada pelo Carlos. O que ele pediu está marcado com **[DECIDIDO]**; o resto é **[TESTE]**.

**Em todas (peitoral, cabeça, luvas e pernas):**

| Prefixos | Sufixos |
|---|---|
| + Vida | resistência a fogo, gelo, raio, caos ou física (5 afixos) **[DECIDIDO]** |
| + Mana **[DECIDIDO]** | regeneração de Vida, de Mana e do Escudo (lista abaixo) **[DECIDIDO]** |
| + Defesa, Evasão ou Escudo, conforme a família | + FOR, DES ou INT |
| % de Defesa, Evasão ou Escudo da própria peça | evasão corpo a corpo, projétil ou área, **só em peça com base de Evasão** (DES e misturas com DES) **[DECIDIDO]** |

**Afixos de regeneração (sufixos):** as regras já existem no `CONTEXT.md`.

| Recurso | Afixos |
|---|---|
| Vida | + fixo por pulso; + % da Vida máxima por pulso; % de velocidade |
| Mana | % de regeneração (increased); % de velocidade |
| Escudo, só em peça com base de Escudo | recarga (encurta a espera de 5 s); recuperação (+ % do máximo por segundo) |

**[DECIDIDO]** O % de regeneração de Mana é increased comum: +100% leva o 1% para 2%. **[DECIDIDO]** a base é **1% da Mana máxima por segundo** desde a 0.72 (era 0,5%).

**[DECIDIDO]** O flat na base da Mana (ex.: +0,1, que leva o 1% para 1,1%) **não** existe em item comum. Só em item **único** e talvez na árvore.

A velocidade de regeneração é **separada** para Vida e para Mana. Hoje o código usa um intervalo só para as duas (`RegenerationSystem.js`, `regenerationSpeed`): separar na etapa dos itens.

As evasões secundárias funcionam como as resistências da Evasão.

**Só de cada peça:**

| Peça | Prefixo a mais | Sufixo a mais |
|---|---|---|
| Peitoral | + Aura | |
| Cabeça | | % de raridade; % de área de presença |
| Luvas | + dano físico, fogo, gelo ou raio em ataques; **% de dano do tipo da luva [DECIDIDO]** | % de velocidade de ataque; % de chance de crítico; Vida ao acertar (raro) |
| Pernas | % de velocidade de movimento | |

**% de dano na luva [DECIDIDO]:** FOR dá corpo a corpo, DES dá projétil e INT dá magia. **[TESTE]** A luva mista pode sortear qualquer um dos seus dois tipos, mas só um por vez.

## Anéis, amuletos, cintos e escudos

**[TESTE]** Proposta do Claude.

**[DECIDIDO]** No anel, % de dano de magia e % de dano de um tipo podem vir **juntos**, como magia + fogo. São increased e somam.

**Nos quatro:** + Vida e + Mana (prefixos); as 5 resistências, + FOR, DES ou INT, e regeneração de Vida e de Mana (sufixos).

| Item | Prefixo a mais | Sufixo a mais |
|---|---|---|
| Anel (revisado pelo Carlos) | + Escudo; + dano físico, fogo, gelo, raio ou caos em ataques; **% de dano elemental em ataques**; **% de dano de magia**; **% de dano de um tipo** (físico, fogo, gelo, raio ou caos) | % de velocidade de ataque; % de velocidade de conjuração; **% de chance de crítico**; **evasão corpo a corpo, projétil ou área**; **% nas 3 resistências elementais juntas** (o anel não tem a dupla física e caos) **[DECIDIDO]**; % de raridade; Vida ou Mana ao acertar (raro) |
| Amuleto | + Escudo; + Aura; % de Defesa, Evasão ou Escudo total; % de dano corpo a corpo, projétil ou magia | **% nas 3 resistências elementais juntas [DECIDIDO]**; **% de resistência física e a caos juntas, raro [DECIDIDO]**; + nível de habilidades de um tipo (muito raro); % de chance de crítico; % de raridade |
| Cinto (aprovado pelo Carlos: útil e tanque) | + Escudo; + Defesa; + Evasão | recarga do Escudo |
| Escudo | % de bloqueio da própria peça; % de dano de magia (só tipos com INT) | evasão corpo a corpo, projétil ou área (só tipos com DES); recuperação do Escudo de Vida (só tipos com INT); **[DECIDIDO]** nos mistos: FOR + INT tem % nas 3 resistências elementais juntas; FOR + DES tem % de resistência física e a caos juntas; DES + INT tem % de velocidade de movimento |

## Ideias para itens únicos

- + fixo na base da regeneração de Mana (1% para 1,1%). **[DECIDIDO]** que é só de único, e talvez da árvore.
- A Vida tem os dois em item comum: + fixo e + % da Vida máxima **[DECIDIDO]**. Não é ideia de único.

## Tiers e valores

**[DECIDIDO]** 5 tiers por afixo, liberados pelo nível do item: T5 no 1, T4 no 11, T3 no 31, T2 no 51 e T1 no 71. T1 é o melhor. O nível do item só libera: um item de nível alto ainda pode vir com T5.

### Peso e nível mínimo

**[DECIDIDO]** Cada afixo tem peso e exige um nível do item (ilv) para aparecer, como no PoE. Os números abaixo são **[TESTE]**.

O sorteio tem dois passos: primeiro **qual afixo**, pelo peso dele, e depois **qual tier**, entre os liberados.

| Tier | Nível do item | Peso | Chance com todos liberados |
|---|---:|---:|---:|
| T5 | 1 | 100 | 37,7% |
| T4 | 11 | 80 | 30,2% |
| T3 | 31 | 50 | 18,9% |
| T2 | 51 | 25 | 9,4% |
| T1 | 71 | 10 | 3,8% |

O peso é de **cada** afixo. Revisão do Claude depois de conferir item por item: com 5 tipos de dano em peso 100, eles tomavam o lugar da Vida no anel.

| Grupo | Peso | Afixos | Aparece a partir do ilv |
|---|---:|---|---:|
| Comum | 100 | Vida, Mana, Escudo, Defesa, Evasão, FOR/DES/INT (cada), resistência a fogo/gelo/raio (cada), + dano físico na arma de ataque | 1 |
| Comum | 100 | % da defesa da peça, % de bloqueio, % de Aura do cetro | 11 |
| Comum | 60 | + fogo, + gelo, + raio na arma (cada); + físico em magias; % de dano de magia na arma; % de dano do tipo da luva e do amuleto; + dano das criaturas (cada) | 1 |
| Incomum | 50 | % de dano físico e % elemental na arma, velocidade de ataque e de conjuração, chance de crítico, velocidade de movimento, afixos das criaturas, + físico em anel e luvas | 1 |
| Incomum | 50 | evasões secundárias (cada), raridade, área de presença, velocidade de projétil, Vida e Mana ao matar, % de Defesa, Evasão ou Escudo total no amuleto | 11 |
| Incomum | 40 | regeneração fixa de Vida, % de regeneração de Mana, % elemental e % de magia no anel e no escudo | 1 |
| Incomum | 30 | + caos na arma; + fogo, + gelo, + raio em anel e luvas (cada) | 1 |
| Raro | 20 | % da Vida por pulso, velocidades de regeneração, recarga e recuperação do Escudo | 31 |
| Raro | 20 | Aura, resistência a caos, resistência física | 11 |
| Raro | 20 | tripla elemental | 31 |
| Raro | 20 | dano crítico, nível de habilidades em espada, pistola, rifle, cetro e cajado (todas as magias) | ver as tabelas no fim |
| Raro | 15 | % de dano de um tipo no anel (cada), + caos no anel | 1 |
| Raro | 10 | Vida e Mana ao acertar, dupla física + caos | 31 |
| Raro | 10 | nível de todas as magias na varinha | ver as tabelas no fim |
| Muito raro | 6 e 4 | nível de um tipo de magia: varinha 6 e cajado 4 (cada um dos 5) | ver as tabelas no fim |
| Muito raro | 3 | projétil adicional (ilv 51), nível de habilidades no amuleto (cada um dos 3: 1) | 51 |

- **[DECIDIDO]** O sufixo **% de raridade** existe em **todos os itens, menos os das mãos** (armas e escudos), a partir do ilv 51. **[TESTE]** Anel, amuleto e cabeça continuam a ter desde o ilv 11, com peso 50; nos outros o peso é 20.
- Um afixo que começa mais tarde não tem os tiers de baixo. Exemplo: a tripla elemental só tem T3, T2 e T1.

### Defesa e recursos

+ Vida é **[DECIDIDO]**. O resto é **[TESTE]**, proposta do Claude.

| Afixo | T5 | T4 | T3 | T2 | T1 |
|---|---:|---:|---:|---:|---:|
| + Vida | 3–6 | 8–14 | 16–24 | 26–36 | 38–50 |
| + Mana | 2–3 | 4–7 | 8–12 | 13–18 | 19–25 |
| + Escudo de Vida | 4–8 | 10–16 | 20–30 | 32–44 | 46–60 |
| + Defesa | 1–2 | 3–4 | 5–7 | 8–10 | 11–14 |
| + Evasão | 1 | 2–3 | 4–5 | 6–7 | 8–10 |
| % da defesa da peça | 10–15 | 16–25 | 26–40 | 41–55 | 56–75 |
| + FOR, DES ou INT | 2–4 | 5–7 | 8–11 | 12–15 | 16–20 |
| % resistência a fogo, gelo ou raio | 4–6 | 7–9 | 10–13 | 14–17 | 18–22 |
| % resistência a caos | 3–5 | 6–8 | 9–11 | 12–14 | 15–18 |
| % resistência física | 2–3 | 4–5 | 6–7 | 8–9 | 10–12 |
| % tripla elemental | 2–3 | 4–5 | 6–7 | 8–9 | 10–12 |
| % dupla física + caos | 2 | 3–4 | 5–6 | 7–8 | 9–10 |
| % de raridade | — | 4–6 | 7–10 | 11–14 | 15–20 |

### Dano das armas de 1 mão

**[TESTE]** Proposta do Claude. Cada + dano tem um mínimo e um máximo sorteados: "8–10 a 15–19" quer dizer de 8 a 10 no mínimo e de 15 a 19 no máximo.

| + dano | T5 | T4 | T3 | T2 | T1 |
|---|---|---|---|---|---|
| Físico | 1 a 2 | 1–2 a 3–4 | 3–4 a 6–8 | 5–7 a 10–13 | 8–10 a 15–19 |
| Fogo | 1 a 2–3 | 2–3 a 4–5 | 4–5 a 8–10 | 7–9 a 13–17 | 11–13 a 20–25 |
| Gelo | 1 a 2 | 2–3 a 4–5 | 4–5 a 7–9 | 6–8 a 12–15 | 10–12 a 18–23 |
| Raio | 1 a 3–4 | 1 a 6–8 | 1–2 a 12–15 | 1–3 a 20–26 | 2–4 a 30–38 |
| Caos | 1 a 2 | 1–2 a 3–4 | 3–4 a 6–7 | 5–6 a 9–12 | 7–9 a 14–17 |

| Afixo | T5 | T4 | T3 | T2 | T1 |
|---|---:|---:|---:|---:|---:|
| % de dano físico (da própria arma) | 10–15 | 16–25 | 26–38 | 39–52 | 53–70 |
| % elemental em ataques | 5–8 | 9–14 | 15–21 | 22–29 | 30–38 |
| % de dano de magia | 8–12 | 13–20 | 21–30 | 31–42 | 43–55 |
| % de velocidade de ataque ou conjuração, na arma **[DECIDIDO]** nível do PoE 1 | 5–7 | 8–12 | 13–17 | 18–22 | 23–27 |
| % de velocidade de ataque ou conjuração, em luvas e anel | 3–4 | 5–6 | 7–9 | 10–12 | 13–16 |
| % de chance de crítico | 8–12 | 13–18 | 19–26 | 27–35 | 36–45 |

- Armas de 2 mãos (rifle e cajado): o dobro no + dano e no % de magia.
- Anel e luvas: uns 40% do + dano da arma.
- Conferência: Sabre de Plasma puro (29–48) = 53,9 de DPS. Com + físico, % físico e velocidade T1 perfeitos = uns 160 (3 vezes), antes de árvore e suportes.
- **[TESTE]** A espada é de 2 mãos, mas usa a tabela de 1 mão, porque o ganho dela é na base e porque dá para usar duas com a Keystone.
- **[DECIDIDO]** O jogo é frenético: a velocidade fica alta. Se o DPS passar do ponto, reduzimos o **dano**, e não a velocidade.

### Dano crítico (sufixo da faca e do cajado)

Valores **[DECIDIDO]** pelo Carlos. Os níveis são **[TESTE]**.

| Arma | T4 (ilv 11) | T3 (ilv 31) | T2 (ilv 51) | T1 (ilv 71) |
|---|---:|---:|---:|---:|
| Faca | — | +1 | +2 | +3 |
| Cajado | +2 | +3 | +4 | +5 |

- Soma no x2 inicial. Duas facas com +3 = x8 só se o bônus de uma mão valer para a outra (**[PENDENTE]**); se cada mão usar o seu, é x5. Cajado com +5 = x7, ou x9 no do Druida (+2 no implícito).
- Com 15% de chance: x7 = +90% de dano médio, x8 = +105%, x9 = +120%.

### Nível de habilidades

Máximos **[DECIDIDO]** pelo Carlos, com um nível por tier. O ilv de cada tier é **[TESTE]**.

| Item | Habilidades | ilv 1 | ilv 11 | ilv 31 | ilv 51 | ilv 71 |
|---|---|---:|---:|---:|---:|---:|
| Espada | corpo a corpo | — | +1 | +2 | +3 | +4 |
| Pistola | projétil | — | — | — | +1 | +2 |
| Rifle | projétil | +1 | +2 | +3 | +4 | +5 |
| Varinha | todas as magias | — | — | +1 | +2 | +3 |
| Varinha | um tipo de magia | — | +1 | +2 | +3 | +4 |
| Cajado (prefixo) | todas as magias | — | +1 | +2 | +3 | +4 |
| Cajado (sufixo) | um tipo de magia | +1 | +2 | +3 | +4 | +5 |
| Amuleto | corpo a corpo, projétil ou magia | — | — | +1 | +2 | +3, **ultra raro** |
| Cetro | invocação | — | +1 | +2 | +3 | +4 |

**[DECIDIDO]** O +3 do amuleto é ultra raro **pelo peso**. **[TESTE]** Pesos dos tiers no amuleto: +1 = 50, +2 = 25, +3 = 1. Com o afixo já em peso 3, dá cerca de 1 em cada 12 mil amuletos raros de ilv 71 ou mais.

### Cetro e Aura

**[TESTE]** Proposta do Claude.

| Afixo | T5 | T4 | T3 | T2 | T1 |
|---|---:|---:|---:|---:|---:|
| % de Aura do próprio cetro | 10–15 | 16–22 | 23–30 | 31–40 | 41–50 |
| + dano físico, fogo ou gelo das criaturas | 1 | 1 a 2 | 1 a 3 | 2 a 3 | 2 a 4 |
| + dano de raio das criaturas | 1 | 1 a 2 | 1 a 4 | 1 a 5 | 1 a 7 |
| + dano de caos das criaturas | 1 | 1 a 2 | 1 a 2 | 1 a 3 | 2 a 3 |
| % de dano das criaturas | 8–12 | 13–20 | 21–30 | 31–42 | 43–55 |
| % de Vida das criaturas | 8–12 | 13–18 | 19–25 | 26–33 | 34–42 |
| % de velocidade de ataque das criaturas | 3–4 | 5–6 | 7–9 | 10–12 | 13–16 |
| % de resistência elemental das criaturas | 6–9 | 10–14 | 15–19 | 20–25 | 26–32 |
| % de área de presença | — | 10–14 | 15–20 | 21–28 | 29–38 |
| + Aura no peitoral | — | 8–11 | 12–15 | 16–20 | 21–26 |
| + Aura no amuleto | — | 5–7 | 8–10 | 11–14 | 15–18 |
| + Aura no cajado | — | 10–14 | 15–20 | 21–28 | 29–36 |

- Máximo com cetro: 40 × 1,5 = 60, + 26 do peitoral, + 18 do amuleto = 104.
- Máximo com cajado: 36 + 26 + 18 = 80.
- **[DECIDIDO]** O + dano das criaturas é **muito menor** que o da arma, porque cada criatura ganha o valor inteiro: com 10 criaturas, conta 10 vezes.

### Regeneração, movimento e utilidade

**[TESTE]** Proposta do Claude. Os % serão regulados depois, jogando (**[DECIDIDO]** pelo Carlos).

| Afixo | T5 | T4 | T3 | T2 | T1 |
|---|---:|---:|---:|---:|---:|
| + Vida por pulso | 0,2–0,5 | 0,6–1 | 1,1–2 | 2,1–3,2 | 3,3–5 |
| + % da Vida máxima por pulso | — | — | 0,1–0,2 | 0,2–0,3 | 0,3–0,5 |
| % de regeneração de Mana | 8–12 | 13–20 | 21–30 | 31–42 | 43–55 |
| % de velocidade de regeneração (Vida ou Mana) | — | — | 8–12 | 13–18 | 19–25 |
| % de **recarga** do Escudo (encurta a espera de 5 s) | — | — | 10–15 | 16–22 | 23–30 |
| % de **recuperação** do Escudo (enche mais rápido que 10% por segundo) | — | — | 10–15 | 16–22 | 23–30 |
| % de velocidade de movimento nas pernas (teto de 35 **[DECIDIDO]**) | 5–9 | 10–15 | 16–22 | 23–29 | 30–35 |
| % de velocidade de movimento no escudo DES + INT (teto de 10 **[DECIDIDO]**) | 1–2 | 3–4 | 5–6 | 7–8 | 9–10 |
| % de evasão corpo a corpo, projétil ou área | — | 3–4 | 5–6 | 7–9 | 10–12 |
| % de bloqueio da própria peça | — | 10–15 | 16–22 | 23–30 | 31–40 |
| % de velocidade de projétil | — | 8–12 | 13–18 | 19–25 | 26–34 |
| Vida ao acertar | — | — | 1 | 2 | 3 |
| Mana ao acertar | — | — | 1 | 1 | 2 |
| Vida ao matar | — | 1–2 | 3–4 | 5–7 | 8–10 |
| Mana ao matar | — | 1 | 2 | 3 | 4–5 |
| % de dano em luvas, anel, amuleto e escudo | 5–8 | 9–14 | 15–21 | 22–29 | 30–38 |
| Projétil adicional na pistola | — | — | — | +1 | +1 |
| Projétil adicional no rifle | — | — | — | +1 | +2 |
| % de Defesa, Evasão ou Escudo total no amuleto | — | 5–8 | 9–13 | 14–19 | 20–26 |

## No código

Os dados estão em `src/config/items/` (`bases.js`, `armourRows.js`, `affixes.js`, `dropWeights.js`, `statLabels.js`), em `currency.js` e em `phaseStones.js`, conferidos por `tests/item-data.test.js`. **Ainda nada gera item no jogo.** Ajustes feitos ao passar para o código, todos **[TESTE]**:

- Armadura mista: + Defesa, + Evasão e + Escudo têm peso 50 cada, para os dois juntos valerem um.
- Afixos que começam no ilv 11 perderam o T5 da tabela (ex.: resistência a caos e % da defesa da peça).
