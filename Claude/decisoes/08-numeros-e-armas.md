# 8. Números de referência, DPS e armas

## Base e extremo

**[DECIDIDO]** Métrica do Carlos. O extremo é uma **referência** para balancear, e não um limite que trava.

| Recurso | Começo | Extremo |
|---|---:|---:|
| Vida | 50 | 2.000 |
| Mana | 20 | 1.000 |
| Escudo de Vida | 0 | 3.000 |
| Aura | 0 | — |
| DPS | uns 25 (hoje no jogo) | 10.000 ("escala gigantesca") |
| Vida de boss | — | 100.000 |

- Conversões, regeneração e recarga continuam as do `CONTEXT.md`.
- **[DECIDIDO]** Defesa por Força: **+0,1 a cada 10 de FOR**, por causa da lógica da defesa. Já no jogo (antes era +0,2).
- **[DECIDIDO]** Por nível: **+1 de Vida e +0,5 de Mana**. Já no jogo. No nível 100 são +99 e +49,5.

**[DECIDIDO]** O **Power LV é baixo**. Os extremos são surreais, coisa de build lendária, e não a meta do fim do jogo. Cada ponto conta.

- **[PENDENTE]** Vida máxima de boss: a métrica diz 100.000, e depois o Carlos citou 10.000. Confirmar.
- **[TESTE]** Vida dos comuns precisa acompanhar as armas: de uns 6 no nível 1 a uns 300 no nível 100. Os valores de `04-monstros.md` (30 de vida, +5% por nível) ficaram altos demais. **Mudar no jogo só junto com as armas**, porque o tiro atual ainda bate 15.

## Conta do DPS

**[TESTE]** Lógica do PoE, mostrada ao Carlos:

1. **Dano base:** ataque sorteia entre o mínimo e o máximo da arma; magia usa a própria habilidade.
2. **+ Flat.**
3. **× Increased:** todos os "+%" somam entre si.
4. **× More:** cada um multiplica separado.
5. **Crítico:** ver abaixo.
6. **Dano dobrado:** chance de dobrar o resultado final.

`DPS = golpe × velocidade × acertos no mesmo alvo (overlap)`. Sem teto.

## Crítico

- **[DECIDIDO]** Todo crítico começa em **x2**.
- **[DECIDIDO]** Não existe "% de dano crítico". O que existe é **bônus de crítico +1**: x2 → x3 → x4.
- **[DECIDIDO]** A chance funciona como no PoE 1: base da arma × (1 + increased de chance).
- **[DECIDIDO]** Build média chega a **10%** de chance, e a top a **15%**. Difícil de acertar e muito recompensador. Investir em crítico não é para ser o caminho mais forte.
- **[TESTE]** Com 10% e x4, o ganho médio é +30%; com 15% e x4, +45%.

## Tipos de arma

- **[DECIDIDO]** São 6: **espada, faca (adaga), varinha, cajado, pistola e rifle**. Não tem machado, maça nem garra. (Antes: 8 tipos.)
- **[DECIDIDO]** Pistola e rifle são projéteis e ficam no lugar do arco.
- **[DECIDIDO]** Toda arma tem dano mínimo e máximo, como no PoE.
- **[DECIDIDO]** Varinha como no **PoE 1**, com dano de arma e % de dano de magia no implícito. No PoE 2 ela não tem dano, e o suporte que transforma magia em ataque não funcionaria.
- **[TESTE]** Cajado segue a mesma regra da varinha.
- Cada tipo tem 5 bases, com o nível para usar 1, 11, 31, 51 e 71.
- **[DECIDIDO]** Nome de item não leva "elétrico" nem "elétrica", porque lembra o elemento. Katana Elétrica virou **Katana de Neon**, Canhão Elétrico virou **Canhão de Trilho**, e a Pistola de Choque virou **Pistola Dupla** (nomes novos do Claude, **[TESTE]**).
- Não usar nome de brinquedo ou de quarto de criança, para não entregar o segredo da história.

### Espadas (1 mão)

Dano, crítico e velocidade **[DECIDIDO]** pelo Carlos. **[DECIDIDO]** Só a Cavaleiro e a Katana têm implícito. Atributos, frases e o valor da Vida são **[TESTE]**.

| Base | Dano | Crítico | Por seg. | FOR / DES | Implícito |
|---|---:|---:|---:|---:|---|
| Espada Enferrujada | 2–4 | 1% | 1,35 | — | — |
| Espada de Cavaleiro | 3–7 | 1% | 1,3 | 12 / 12 | +5 a 8 de Vida |
| Lâmina Serrilhada | 8–15 | 1% | 1,3 | 30 / 30 | — |
| Katana de Neon | 14–25 | 2,5% | 1,5 | 50 / 50 | +1 de bônus de crítico (x2 vira x3) |
| Sabre de Plasma | 24–40 | 2% | 1,4 | 75 / 75 | — |

- Enferrujada: "Já foi de alguém. Esse alguém também achou que ia dar certo."
- Cavaleiro: "Jurou proteger os inocentes. Não especificou quais."
- Serrilhada: "O dentado é de fábrica. O resto é mordida."
- Katana: "Não lavar. Já avisamos o último dono."
- Sabre: "Corta aço, pedra e qualquer chance de conversa."

### Facas (1 mão)

**[DECIDIDO]** Revisadas uma a uma e aceitas pelo Carlos.

| Base | Dano | Crítico | Por seg. | Implícito |
|---|---:|---:|---:|---|
| Faca de Cozinha | 1–4 | 1,5% | 1,5 | — |
| Punhal | 1–7 | 1,5% | 1,5 | +30% de chance de crítico |
| Faca Tática | 4–15 | 2% | 1,5 | — |
| Bisturi a Laser | 8–28 | 3% | 1,5 (com o implícito, **1,65**) | +10% de velocidade de ataque |
| Lâmina Fantasma | 12–44 | 2,5% | 1,5 | — |

### Como o item mostra os valores

**[DECIDIDO]** Quando um implícito ou afixo muda a própria arma (dano, crítico ou velocidade), o cartão mostra o **valor final em azul**, como no PoE. Exemplo: o Bisturi mostra 1,65 em azul. Valor sem mudança fica em branco.

### Varinhas (1 mão)

**[DECIDIDO]** pelo Carlos: crítico, velocidade e o tipo de implícito. A 1, a 3 e a 5 dão **dano flat de um elemento para magias**; a 2 e a 4 dão **% de dano de magia**. Dano da arma, elemento e valores do implícito são **[TESTE]**.

| Base | Dano | Crítico | Por seg. | Implícito |
|---|---:|---:|---:|---|
| Graveto | 1–3 | 5,5% | 1 | +1 a 2 de fogo em magias |
| Varinha de Osso | 2–6 | 5,5% | 1 | +12 a 16% de dano de magia |
| Antena | 6–12 | 6% | 1 | +3 a 6 de raio em magias |
| Caneta Laser | 10–20 | 6,5% | 1 | +24 a 28% de dano de magia |
| Varinha Quântica | 18–32 | 6,5% | 1 | +8 a 14 de caos em magias |

- O flat vale para magias de qualquer elemento: uma magia de gelo com a Antena também bate raio.
- **[DECIDIDO]** Magia **não** usa o crítico da varinha, a não ser que algo no futuro faça isso. O crítico da varinha vale quando ela ataca.
- **[TESTE]** O suporte que transforma magia em ataque é um desses casos: a magia passa a usar a arma, inclusive o crítico.
- **[PENDENTE]** Crítico próprio de cada magia, como no PoE.

### Cajados (2 mãos)

**[DECIDIDO]** A base é fraquinha de propósito, porque o cajado vai ter **afixos brutais**. Implícitos **[DECIDIDO]** pelo Carlos: bloqueio na 1, na 3 e na 5; +2 de bônus de crítico na 2; 5% de dano dobrado na 4. Dano, crítico, velocidade e valores do bloqueio são **[TESTE]**.

| Base | Dano | Crítico | Por seg. | Implícito |
|---|---:|---:|---:|---|
| Cabo de Vassoura | 2–4 | 2% | 1 | 10% de chance de bloqueio |
| Cajado de Druida | 3–7 | 2% | 1 | +2 de bônus de crítico em magias (x2 vira x4) |
| Poste de Luz | 8–14 | 2% | 1 | 15% de chance de bloqueio |
| Bobina de Tesla | 14–24 | 3% | 1 | 5% de chance de dano dobrado **em magias** |
| Cajado de Antimatéria | 22–36 | 3% | 1 | 20% de chance de bloqueio |

- O cajado não tem mais % de dano de magia no implícito. Isso vem dos afixos.
- **[DECIDIDO]** O dano dobrado multiplica o **dano final**, por último, inclusive depois do crítico: um crítico x5 que dobra vira x10.
- **[TESTE]** Bloqueio, uma defesa nova: anula o golpe inteiro, vem depois da Evasão e tem teto de 50%. Sugestão do Claude, sem resposta.
- **[DECIDIDO]** **Cajados são de magia.** Os implícitos (inclusive o +2 do Druida) e os mods deles valem para magias.
- **[TESTE]** Afixos de cajado valem de 2 a 2,5 vezes os de uma mão. Como ele ocupa dois espaços e tem só 2 prefixos e 2 sufixos, o dobro apenas empata com duas armas de uma mão.

### Pistolas (1 mão, projétil)

**[DECIDIDO]** Números e implícitos aprovados pelo Carlos.

| Base | Dano | Crítico | Por seg. | Implícito |
|---|---:|---:|---:|---|
| Garrucha | 1–3 | 1,5% | 1,6 | — |
| Revólver | 2–5 | 1,5% | 1,6 | +1 de bônus de crítico |
| Pistola de Pregos | 6–10 | 1,5% | 1,6 | — |
| Pistola Dupla | 12–19 | 2% | 1,6 | +1 projétil |
| Pistola a Laser | 19–29 | 2% | 1,6 | — |

### Rifles (2 mãos, projétil)

**[DECIDIDO]** Números e implícitos do Carlos. "Rifle de Assalto" virou "Rifle de Precisão", porque atira devagar.

| Base | Dano | Crítico | Por seg. | Implícito |
|---|---:|---:|---:|---|
| Espingarda | 4–10 | 2% | 0,8 | — |
| Rifle de Caça | 6–15 | 2% | 0,8 | +10% de dano global |
| Rifle de Precisão | 14–36 | 2% | 0,8 | — |
| Canhão de Trilho | 28–67 | 2,5% | 0,8 | perfura 1 inimigo |
| Rifle a Laser | 42–103 | 2,5% | 0,8 | — |

## Famílias de armadura

FOR (Defesa), DES (Evasão), INT (Escudo), FOR+DES, FOR+INT e DES+INT. Tabelas no fim deste arquivo.

## Nova ordem do plano

**[DECIDIDO]** Itens → defesas no combate → modo Fase junto com a história de cada lugar.

## Armaduras: família FOR (Defesa)

**[DECIDIDO]** Toda armadura tem valor mínimo e máximo, sorteado quando o item cai e fixo depois. Nomes e números são **[TESTE]**.

| Nível | Linha | Peitoral | Cabeça (Elmo) | Luvas (Manoplas) | Pernas (Grevas) | Conjunto |
|---:|---|---:|---:|---:|---:|---:|
| 1 | Remendado | 2–4 | 1–3 | 1–2 | 1–3 | 5–12 |
| 11 | de Cavaleiro | 8–12 | 4–6 | 3–5 | 5–7 | 20–30 |
| 31 | de Tanque | 15–21 | 8–10 | 6–8 | 9–13 | 38–52 |
| 51 | de Exoesqueleto | 22–30 | 11–15 | 8–12 | 13–19 | 54–76 |
| 71 | de Plasma | 30–40 | 14–20 | 11–15 | 19–25 | 74–100 |

- **[DECIDIDO]** A perda de 1 ponto por nível fica para **testar**: no nível 100 o personagem tem −99, e o increased compensa. O increased multiplica antes da perda. Com o conjunto médio de Plasma (87), +14% sai do zero e +37% chega no teto de 20%.
- Se a subida ficar brusca demais no teste, a alternativa é perder 0,5 por nível.

## Armaduras: família DES (Evasão)

**[DECIDIDO]** Mesma lógica da Defesa (mínimo e máximo, perda de 1 por nível, teto), mas dá **menos** que ela, porque a Evasão é mais forte: evita o golpe inteiro. Linhas e peças aprovadas; os números são **[TESTE]**.

| Nível | Linha | Jaqueta | Capuz | Luvas | Calça | Conjunto |
|---:|---|---:|---:|---:|---:|---:|
| 1 | de Trapo | 1–3 | 1 | 1 | 1–2 | 4–7 |
| 11 | de Ladino | 6–9 | 3–5 | 2–4 | 4–6 | 15–24 |
| 31 | de Motoqueiro | 13–19 | 7–9 | 5–7 | 8–12 | 33–47 |
| 51 | de Camuflagem | 20–28 | 10–14 | 8–11 | 12–18 | 50–71 |
| 71 | de Holograma | 28–37 | 13–19 | 10–14 | 18–24 | 69–94 |

- No nível em que a peça é liberada, o conjunto médio dá de 9 a 12% de Evasão efetiva a partir do nível 11 (a Defesa dá de 14 a 17%).
- No nível 100, o conjunto de Holograma médio precisa de +21% de increased para sair do zero e de +46% para o teto.

## Armaduras: família INT (Escudo)

**[DECIDIDO]** O melhor conjunto chega a **250** de Escudo na base. Os outros números foram ajustados para acompanhar, **[TESTE]**. O Escudo não perde por nível e não tem teto.

| Nível | Linha | Manto | Chapéu | Luvas | Calça | Conjunto |
|---:|---|---:|---:|---:|---:|---:|
| 1 | de Aprendiz | 3–5 | 1–2 | 1–2 | 1–3 | 6–12 |
| 11 | de Druida | 11–16 | 6–8 | 4–6 | 7–10 | 28–40 |
| 31 | de Cientista | 27–37 | 14–18 | 10–14 | 17–23 | 68–92 |
| 51 | de Fibra Óptica | 48–64 | 24–32 | 18–24 | 30–40 | 120–160 |
| 71 | Quântico | 74–100 | 37–50 | 28–38 | 46–62 | 185–250 |

## Armaduras: famílias misturadas

**[DECIDIDO]** Cada lado de Defesa ou de Evasão vale **80%** da família pura, e o de Escudo vale **50%**. Nomes das linhas e das peças são **[TESTE]**.

### FOR + DES (Defesa / Evasão)

Peças: Colete, Capacete, Luvas e Calça.

| Nível | Linha | Corpo | Cabeça | Luvas | Pernas | Conjunto |
|---:|---|---:|---:|---:|---:|---:|
| 1 | de Recruta | 2–3 / 1–2 | 1–2 / 1 | 1–2 / 1 | 1–2 / 1–2 | 5–9 / 4–6 |
| 11 | de Gladiador | 6–10 / 5–7 | 3–5 / 2–4 | 2–4 / 2–3 | 4–6 / 3–5 | 15–25 / 12–19 |
| 31 | de Piloto | 12–17 / 10–15 | 6–8 / 6–7 | 5–6 / 4–6 | 7–10 / 6–10 | 30–41 / 26–38 |
| 51 | de Mercenário | 18–24 / 16–22 | 9–12 / 8–11 | 6–10 / 6–9 | 10–15 / 10–14 | 43–61 / 40–56 |
| 71 | de Ciborgue | 24–32 / 22–30 | 11–16 / 10–15 | 9–12 / 8–11 | 15–20 / 14–19 | 59–80 / 54–75 |

### FOR + INT (Defesa / Escudo)

Peças: Couraça, Capacete, Luvas e Calça.

| Nível | Linha | Corpo | Cabeça | Luvas | Pernas | Conjunto |
|---:|---|---:|---:|---:|---:|---:|
| 1 | de Coroinha | 2–3 / 2–3 | 1–2 / 1 | 1–2 / 1 | 1–2 / 1–2 | 5–9 / 5–7 |
| 11 | de Templário | 6–10 / 6–8 | 3–5 / 3–4 | 2–4 / 2–3 | 4–6 / 4–5 | 15–25 / 15–20 |
| 31 | de Bombeiro | 12–17 / 14–19 | 6–8 / 7–9 | 5–6 / 5–7 | 7–10 / 9–12 | 30–41 / 35–47 |
| 51 | de Astronauta | 18–24 / 24–32 | 9–12 / 12–16 | 6–10 / 9–12 | 10–15 / 15–20 | 43–61 / 60–80 |
| 71 | de Androide | 24–32 / 37–50 | 11–16 / 19–25 | 9–12 / 14–19 | 15–20 / 23–31 | 59–80 / 93–125 |

### DES + INT (Evasão / Escudo)

Peças: Casaco, Capuz, Luvas e Calça.

| Nível | Linha | Corpo | Cabeça | Luvas | Pernas | Conjunto |
|---:|---|---:|---:|---:|---:|---:|
| 1 | de Andarilho | 1–2 / 2–3 | 1 / 1 | 1 / 1 | 1–2 / 1–2 | 4–6 / 5–7 |
| 11 | de Bruxo | 5–7 / 6–8 | 2–4 / 3–4 | 2–3 / 2–3 | 3–5 / 4–5 | 12–19 / 15–20 |
| 31 | de Detetive | 10–15 / 14–19 | 6–7 / 7–9 | 4–6 / 5–7 | 6–10 / 9–12 | 26–38 / 35–47 |
| 51 | de Hacker | 16–22 / 24–32 | 8–11 / 12–16 | 6–9 / 9–12 | 10–14 / 15–20 | 40–56 / 60–80 |
| 71 | de Espectro | 22–30 / 37–50 | 10–15 / 19–25 | 8–11 / 14–19 | 14–19 / 23–31 | 54–75 / 93–125 |
