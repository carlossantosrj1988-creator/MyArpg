# 5. Drops, itens e moedas

**[DECIDIDO]** Os itens e o funcionamento vêm praticamente todos do PoE. O Carlos ajusta os valores depois, e os nomes ficam em português.

## Quantos itens cada monstro solta

**[DECIDIDO]** Cada modificador do monstro soma +1 no mínimo e +1 no máximo:

| Monstro | Modificadores | Itens |
|---|---:|---:|
| Normal | 0 | 0 a 3 |
| Mágico | 1 | 1 a 4 |
| Raro | 2 | 2 a 5 |
| Raro | 3 | 3 a 6 |
| Raro | 4 | 4 a 7 |
| Único | — | drops exclusivos, definir depois |

**[DECIDIDO]** A faixa base é **0 a 3 em todas as fases** (0.83). Antes subia com a fase, de 0–5 até 1–9.

**[DECIDIDO]** O começo é **seco**, como o início do PoE 1. Cada quantidade tem um peso, e o peso muda com a fase.

**[TESTE]**
- Comum na fase 1: só 1% solta alguma coisa.
- Mágico e raro: peso puxando para o mínimo da faixa.
- Boss: sempre solta, de 1 a 3.

**[TESTE]** No código desde 31/12/2026 (`config/dropRules.js`): o comum tem de 1% (nível 1) a 8% (nível 100) de chance de soltar algo, e solta 1 (90%), 2 (8%) ou 3 (2%). Mágico e raro: cada item a mais tem um **quarto** do peso do anterior (era metade), então o mínimo sai em 75% das vezes.

**[DECIDIDO]** (0.84) A faixa é o teto, e o peso puxa **sempre para o mais baixo possível**: o jogo vai ser entupido de monstros, e até 0 a 3 no comum pode ser muito. Os pesos acima são **[TESTE]**.

**Ideia guardada, não fazer agora (o Carlos pediu para deixar como está):** hoje a quantidade de itens não muda nada no monstro comum. Ela poderia aumentar a **chance** de ele soltar (100% de quantidade, o dobro das vezes).

**[TESTE]** No chão: equipamento é pego pelo botão PEGAR, que leva o mais perto; moeda e pedra vêm sozinhas de perto e vão para uma bolsa à parte, sem ocupar a mochila. Raro tem um raio de luz. No máximo 60 no chão: some primeiro o que vale menos.

## Quantidade e raridade

A raridade vem dos implícitos da pedra e de itens como o Anel de Ouro. **[DECIDIDO]** A quantidade vem **só da pedra** (ver `../mods-das-pedras.md`). Não mexem no XP.

**Quantidade** **[DECIDIDO]**
- Aumenta o mínimo e o máximo da faixa.
- Número quebrado **sempre arredonda para baixo**: 2,2 é 2, e 2,9 também é 2.
- Exemplo: 0–5 com +20% vira 0–6; com +50%, 0–7; com +100%, 0–10.
- **[PENDENTE]** Se também aumenta a chance de o comum soltar algo. Sem isso, quase não se sente nos comuns.

**Raridade** **[DECIDIDO]**
- Sobe só o mínimo da faixa, e favorece números altos. Mínimo 0 continua 0.
- Sobe o nível do item, o tier da pedra e o nível da moeda: cada 100% garante +1, e o resto é chance. 110% = +1 certo e 10% de outro. Nunca passa do nível do monstro nem do tier da fase.
- Sobe a cor: cada 10% dá 0,5% de chance. Normal → Mágico → Raro → Único, um degrau por vez. Único não sobe.

## O que cai

**[DECIDIDO]**

| Categoria | Chance |
|---|---:|
| Equipamento | 40% |
| Moeda | 25% |
| Suporte | 20% |
| Pedra | 15% |

**[DECIDIDO]** Suporte só começa a cair na **fase 5**.

Dentro de cada categoria a chance é igual, a não ser quando houver peso definido.

## Ordem do sorteio

1. quantos caem
2. categoria
3. tipo
4. nível do item
5. promoção do nível
6. base
7. raridade
8. promoção da raridade
9. afixos

**[TESTE]** O registro original punha os afixos antes da promoção da raridade. Foi invertido, porque um item promovido ficaria sem afixos.

## Equipamentos

**[DECIDIDO]** 10 espaços: mão 1, mão 2, cabeça, corpo, luvas, pernas, anel 1, anel 2, cinto e amuleto.

- **Armas:** 7 tipos (com o cetro) × 5 bases = 35. Ver `08-numeros-e-armas.md`.
- **Escudos:** 6 famílias × 5 bases = 30.
- **Armaduras:** 4 espaços × 6 famílias × 5 bases = 120.
- **Cada base tem:** nível mínimo, dano, velocidade, crítico ou defesa (quando se aplica) e um implícito próprio.
- **Raro:** até 2 prefixos e 2 sufixos.
- O nível para usar é diferente do nível do item. O nível do item decide **quais afixos** podem vir. Um afixo pode aumentar o nível exigido.
- Mágico ou acima cai sem identificar.

### Mochila e tela Itens

- **[DECIDIDO]** Mochila de **20 espaços**. Todo item ocupa 1 espaço.
- **[DECIDIDO]** Tela diferente do habitual, no estilo Marvel Avengers Alliance: mochila rolando de um lado, personagem no meio, equipamento do outro. Tocar num item mostra a descrição.
- **[TESTE]** As partes do personagem acendem na cor do item vestido. Arma de 2 mãos ocupa as duas mãos; escudo tira a arma de 2 mãos; só um cetro por personagem.
- Por enquanto dá para identificar e equipar na arena, para testar. A regra de identificar e equipar só na base entra quando a base existir.

### Requisito de atributo

**[DECIDIDO]** Todo item pede o atributo dele. Os números são **[TESTE]**.

| Base | 1ª | 2ª | 3ª | 4ª | 5ª |
|---|---:|---:|---:|---:|---:|
| Um atributo | 0 | 12 | 30 | 50 | 75 |
| Dois atributos (armadura e escudo mistos), cada um | 0 | 8 | 20 | 33 | 50 |
| Espada (FOR e DES), cada um | 0 | 12 | 30 | 50 | 75 |

- Faca, pistola e rifle pedem DES; varinha, cajado e cetro pedem INT.
- Anel, amuleto e cinto pedem só o nível, como no PoE.

### Pesos do equipamento

**[TESTE]** Proposta do Claude. Os pesos dos afixos e dos tiers estão em `10-afixos.md`.

| Tipo | Chance |
|---|---:|
| Armadura (peitoral, cabeça, luvas, pernas) | 40% |
| Arma (7 tipos iguais) | 25% |
| Anel | 12% |
| Escudo | 8% |
| Cinto | 8% |
| Amuleto | 7% |

**[DECIDIDO]** (0.82) O começo não dá equipamento raro: o peso do raro é **0 na fase 1**, sobe um pouquinho igual a cada fase e volta ao valor da tabela na **fase 30**. Segura também a promoção de mágico para raro. Vale para todo monstro, inclusive o chefe. Raro no início, só craftando. A pedra de fase não entra nessa regra.

**[TESTE]** o multiplicador de teste da chance do comum caiu de 10 para 3: uns 12 itens por mapa no nível 1, em vez de 38.

| Cor inicial, por monstro | Normal | Mágico | Raro |
|---|---:|---:|---:|
| Comum | 75% | 22% | 3% |
| Mágico | 55% | 38% | 7% |
| Raro | 30% | 50% | 20% |

| Quantidade de afixos | Chance |
|---|---|
| Mágico | 1 (60%) ou 2 (40%, um prefixo e um sufixo) |
| Raro | 2 (20%), 3 (50%) ou 4 (30%) |

**Qual peça de armadura:** cabeça 28%, luvas 28%, pernas 24% e peitoral 20%.

**Qual família (armadura e escudo):** FOR, DES e INT puros têm peso 100 (20,8% cada); FOR+DES, FOR+INT e DES+INT têm peso 60 (12,5% cada). O drop não olha o personagem.

**Qual arma:** espada, faca, pistola, rifle, varinha, cajado e cetro, 1/7 cada.

**Qual base (arma, armadura e escudo):** a base nova **chega rara**, com peso 30, enquanto a anterior ainda cai com 100. Quando a anterior sai, ela vira a comum.

| ilv | Bases no sorteio |
|---|---|
| 1–10 | 1ª |
| 11–20 | 1ª (76,9%) e 2ª (23,1%) |
| 21–30 | 2ª |
| 31–40 | 2ª (76,9%) e 3ª (23,1%) |
| 41–50 | 3ª |
| 51–60 | 3ª (76,9%) e 4ª (23,1%) |
| 61–70 | 4ª |
| 71–80 | 4ª (76,9%) e 5ª (23,1%) |
| 81–100 | 5ª |

Pesos das bases de anel, amuleto e cinto: `09-acessorios.md`.

### Nível do item (ilv) no drop

**[DECIDIDO]** Regra do Carlos, que já estava no `GDD_SYSTEMS_FOUNDATION.md` (4.1 e 4.2):

- O ilv nunca passa do nível do monstro.
- A cada nível de monstro, o ilv mais baixo sai do sorteio. Na prática é uma **janela de 10 níveis**: monstro 11 solta ilv 2–11, monstro 71 solta 62–71, monstro 100 solta 91–100.
- **[TESTE]** Dentro da janela, todos têm a mesma chance. A raridade empurra para cima.

### Faixas até o nível 100

O Carlos pediu para esticar até o 100. **[TESTE]** O Claude dobrou os números originais:

| Base | Nível para usar | Nível do item |
|---|---:|---:|
| 1 | 1 | 1–20 |
| 2 | 11 | 11–40 |
| 3 | 31 | 31–60 |
| 4 | 51 | 51–80 |
| 5 | 71 | 71–100 |

- **Armas e armaduras:** bases antigas perdem peso e podem sair.
- **Anéis, amuletos e cintos:** bases antigas **nunca saem**, porque o implícito continua valendo.

### Anéis

| Base | Implícito |
|---|---|
| Iron Ring | dano físico em ataques |
| Coral Ring | Vida máxima |
| Paua Ring | Mana máxima |
| Sapphire Ring | resistência a frio |
| Topaz Ring | resistência a raio |
| Ruby Ring | resistência a fogo |
| Two-Stone Ring | duas resistências elementais |
| Prismatic Ring | todas as resistências elementais |
| Amethyst Ring | resistência a caos |
| Diamond Ring | chance de crítico |
| Moonstone Ring | velocidade de conjuração (confirmar) |
| Gold Ring | raridade de itens |
| **Organic Ring** | **resistência física** (criado pelo Carlos) |

- **[PENDENTE]** Moonstone: no PoE 1, pelo que o Claude sabe, dá Escudo. Hoje nenhum anel dá Escudo.

### Amuletos e cintos

- Mesma lógica dos anéis. Amuleto também pode ter resistência física.
- **[DECIDIDO]** Fora da lista: Jet Amulet e Pearlescent Amulet.
- **[PENDENTE]** Lista de amuletos e de cintos.

## Moedas

**[DECIDIDO]** São as básicas do PoE com outros nomes. A ordem de peso é do Carlos: Vírus é intermediária, e Núcleo Puro fica logo abaixo. A Ficha da Sorte (Orb of Chance) foi retirada.

Vai ter mais moedas depois: com peso, a chance das outras cai sozinha.

| Moeda | No PoE | O que faz | Peso | Chance |
|---|---|---|---:|---:|
| Faísca | Transmutation | Normal vira Mágico | 100 | 23,5% |
| Reinício | Alteration | troca os afixos do Mágico | 80 | 18,8% |
| Módulo Extra | Augmentation | +1 afixo no Mágico | 55,5 | 13,1% |
| Upgrade | Regal | Mágico vira Raro, +1 afixo | 34,3 | 8,1% |
| Sobrecarga | Alchemy | Normal vira Raro | 28 | 6,6% |
| Formatação | Scouring | volta a Normal | 26 | 6,1% |
| Desfazer | Regret | remove 1 ponto de habilidade, aura ou passiva | 26 | 6,1% |
| Curto-Circuito | Chaos | troca os afixos do Raro | 24 | 5,6% |
| Vírus | Vaal | muda de forma imprevisível e trava o item | 21 | 4,9% |
| Núcleo Puro | Exalted | +1 afixo no Raro | 18,1 | 4,3% |
| Apagador | Annulment | tira 1 afixo ao acaso | 8 | 1,9% |
| Calibrador | Divine | sorteia de novo os valores | 4 | 0,9% |

- Os pesos 100, 55,5, 34,3 e 18,1 são do Carlos. Os outros são **[TESTE]**.
- Nível do monstro em que começa a cair **[TESTE]**: Faísca 1, Reinício 5, Módulo Extra 10, Desfazer 10, Formatação 15, Sobrecarga 20, Curto-Circuito 30, Upgrade 40, Vírus 50, Núcleo Puro 60, Apagador 65, Calibrador 70. As % da tabela valem com todas liberadas.
- Resultados do Vírus nos itens e nas pedras: ver `../virus-nos-itens.md` e `../mods-das-pedras.md` (0.54).
- **[PENDENTE]** O bônus extra do Vírus terá uma **lista própria de implícitos de vírus**: em andamento em `../virus-nos-itens.md`. Até lá, ele é tirado dos afixos comuns do item.
- **[DECIDIDO]** Dentro das fases não dá para fazer nada com os itens: nem identificar, nem equipar, nem usar moeda. Na arena de hoje pode, porque é um teste. (No modo Sobrevivência dá para identificar, ver `03-modos-fases-e-pedras.md`.)
- **[DECIDIDO]** Três moedas salvam da morte (Carlos, 01/01/2027):
  - **Reboot** (vida extra fraca): encerra a fase e volta do **início da mesma fase**. **Zera** o que foi pego nela, porque a fase foi literalmente reiniciada.
  - **Backup** (vida extra forte): levanta **de onde caiu**, com **3 segundos de invencibilidade**.
  - **Continue:** evita o **game over**, e o personagem volta para a **fogueira** (a base). Também revive a duplicata dos **Irmãos de Combate**.
  - O nome **Continue** é do Carlos e fica. **Reboot** e **Backup** são do Claude, a pedido dele, no estilo das outras moedas.
  - **Feito (0.33):** tela VOCÊ CAIU, em que o jogador escolhe a moeda. **[TESTE]** pesos 10, 3 e 2; caem a partir do monstro de nível 5, 15 e 10; nível, experiência e pontos ganhos na fase ficam. Na arena de teste, FIM volta à base sem apagar o personagem.
  - **[DECIDIDO]** (0.86) **Backup e Reboot são itens de usar**: cada um põe **uma vida extra** no personagem, e aparece um **rostinho** dele do lado da barra de vida, um boneco diferente para cada tipo. Ao cair, a vida vai **sozinha**, sem tela. **Backup tem prioridade**, porque levanta na hora; depois o Reboot. Só sem nenhuma das duas aparece a tela CONTINUE? (10 s), que agora só aceita a moeda Continue.
  - **[TESTE]** Dá para usar na base e dentro da fase; a vida fica no personagem entre as fases; sem limite de quantas. Rostinho azul: Backup. Verde: Reboot. (`src/systems/ExtraLives.js`)
  - **[TESTE]** O Continue também perde o que foi pego na fase: ele saiu sem terminar. Só o Backup salva.

## Filtro de itens (ideia do Carlos, 2027-01-01)

- **[DECIDIDO]** O item no chão mostra a **categoria e o tier** dele; a cor é a raridade (0.53).
- **[DECIDIDO]** Filtro simples, só para **esconder**: botões de liga e desliga para o **tier**, a **raridade** (com o **Único**, que ainda não existe) e o **tipo** do equipamento. **Feito (0.60)**, em Opções, FILTRO.
  - Basta **um** botão apagado para o item sumir. O escondido não mostra nome nem raio, e o botão PEGAR pula ele. Continua no chão: acendeu de novo, volta.
  - Moeda, suporte e pedra aparecem sempre.
  - **[DECIDIDO]** Isto é só o básico. O Carlos tem mais ideias para o filtro; ele ainda vai contar.
  - **[TESTE]** (Claude) Botão MOSTRAR TUDO. Vale para todos os personagens do aparelho. Com o chão cheio (60), o escondido some primeiro.
  - No código: fileira nova entra em `src/config/itemFilter.js`. A conta está em `src/items/itemFilter.js`, e a tela em `src/title/FilterScreen.js`.
- **[TESTE]** O tier é o da base: são 5 bases por tipo, e a melhor é T1, como nos afixos.
