# 3. Modos, fases e pedras

## Fases e nível

- **[DECIDIDO]** São **40 fases** (antes 50).
- Cada fase vale 2 níveis: Normal = `2 × fase − 1` e Difícil = `2 × fase`. A fase 40 Difícil é nível 80.
- **[DECIDIDO]** A pedra soma o tier dela: 80 + T20 = **100**, o nível máximo dos monstros.
- As fases abrem de 3 em 3, terminando a última do grupo no Difícil. As fases 1, 2 e 3 já vêm abertas. A 40 fica sozinha no final, aberta pela 39.
- **Nível final** = dificuldade da fase + tier da pedra. **[DECIDIDO]** A pedra sobe o nível: a fase 1 com T1 vira nível 2. **[TESTE]** Tudo segue esse número: força, XP, grupos, nível do item, moedas e pedras que caem.
- **[PENDENTE]** Se abrir fase num modo abre nos outros.

## Os 4 modos

### Completar a fase
- **[DECIDIDO]** Como os mapas do PoE: explorar, limpar os grupos e matar o boss, que encerra a fase.
- **[DECIDIDO]** Só sai terminando. Não identifica nem equipa lá dentro.
- **[TESTE]** O desenho do mapa muda a cada entrada.

### Sobrevivência
- **[DECIDIDO]** Aguentar até o tempo acabar. Quanto mais tempo, mais recompensa.
- **[DECIDIDO]** O mapa tem que ter cara de infinito.
- **[DECIDIDO]** Aqui dá para identificar o item tocando nele, para decidir se fica ou joga fora.
- **[DECIDIDO]** A duração sobe **2 min e 30 s** nas fases 3, 5, 7, 9 e assim por diante. Começo em 10 minutos.

| Fase | Duração |
|---|---:|
| 1 e 2 | 10:00 |
| 3 e 4 | 12:30 |
| 5 e 6 | 15:00 |
| 9 e 10 | 20:00 |
| 19 e 20 | 32:30 |
| 29 e 30 | 45:00 |
| 39 e 40 | 57:30 |

### Chefes únicos
- **[DECIDIDO]** 40 lutas estilo Uber, inventadas na hora de fazer cada uma.
- **[TESTE]** Criar uns 10 chefes bem diferentes e repetir em versões mais difíceis.

### O Infinito
- **[DECIDIDO]** O nome do modo é **"O Infinito"**, em português como todo o resto. Combina com a história (`07-historia.md`).
- **[DECIDIDO]** Ideia da Delve: um mapa sem fim, e o jogador escolhe por onde passa. Pode ficar até o nível 100.
- **[DECIDIDO]** Terminou um lugar, pode sair livremente.
- **[DECIDIDO]** Tem um **baú de lá**, infinito, só para liberar espaço. Não identifica nada ali.
- **[DECIDIDO]** O que está nele só vai para o baú de verdade num **ponto de transporte** encontrado no mapa (ideia do fundo do mar do PoE 1, liga Curse of the Allflame).
- **[DECIDIDO]** Pode voltar para a base e melhorar, mas o saque fica lá.
- **[DECIDIDO]** Morreu de vez: perde também o baú de lá.
- **[DECIDIDO]** Quanto mais itens guardados sem achar transporte, mais louco fica.
- **[TESTE]** Entregar no transporte baixa o perigo. No ponto de transporte, segurar ondas de inimigos.

## Pedras

**[DECIDIDO]** São 4, uma por modo:

| Pedra | Uso |
|---|---|
| Fase | gasta ao usar **[TESTE]** |
| Sobrevivência | espaço reservado, regras depois |
| Chefe | espaço reservado, regras depois |
| Infinito | como os tablets do PoE 2: **10 usos** |

- **[TESTE]** No Infinito, cada lugar em que ele entra gasta 1 uso.

**Peso de cada pedra** **[TESTE]**, proposta do Claude, dentro dos 15% que são pedra:

| Pedra | Peso | Chance | Cai a partir do monstro |
|---|---:|---:|---:|
| Fase | 60 | 60% | 5 |
| Sobrevivência | 20 | 20% | 5 |
| Infinito | 12 | 12% | 20 |
| Chefe | 8 | 8% | 30 |

- Antes do nível 5 nenhuma cai, e a parte das pedras vai para as outras categorias.
- A cor (Normal, Mágica, Rara) usa a mesma tabela do equipamento.

### Onde as pedras ficam (0.51)

- **[DECIDIDO]** O personagem tem uma tela só para as pedras, junto dos equipamentos, e carrega **no máximo 20**.
- **[DECIDIDO]** No baú, uma aba como a de mapas do PoE 2: dividida por **tier**, com **20 pedras em cada tier**.
- **[TESTE]** As 20 do tier são somando os 4 tipos (Fase, Sobrevivência, Chefe e Infinito).
- **[DECIDIDO]** Na oficina só aparecem as pedras que **estão com o personagem**; as do baú não.
- **[TESTE]** Com 20 pedras, a que cair fica no chão. Cada pedra é uma peça e não empilha, porque cada uma vai ter os mods dela.
- **[TESTE]** Combinar usa 3 pedras do mesmo tipo e do mesmo tier. T20 não sobe.
- **[DECIDIDO]** Na oficina também dá para **craftar a pedra com as moedas**, como um item, além de combinar. Ainda não montado: o Carlos pediu para esperar.
- **[DECIDIDO]** A tela de fases tem um **encaixe de pedra em cada modo**, e eles são **diferentes**: cada modo só aceita a pedra dele. Tocar no encaixe abre as pedras que o personagem carrega (0.52).
- **[TESTE]** Formatos: Fase hexágono verde, Sobrevivência círculo vermelho, Chefe escudo claro, Infinito octógono azul. Só a Pedra de Fase funciona por enquanto: soma o tier ao nível e é gasta ao entrar. As outras encaixam, mas os modos ainda estão em breve.
- **Em andamento:** mods da Pedra de Fase, um por um, a partir dos do PoE 2: ver `Claude/mods-das-pedras.md`.
- **[PENDENTE]** Parte 2: mods das pedras e quais moedas servem nelas. Por enquanto toda pedra é Normal.

### Pedra de Fase

- **[DECIDIDO]** Do T1 ao **T20**. Começa no nível 5, e sai um tier novo **a cada 4 níveis**: `nível = 5 + 4 × (tier − 1)`.

| T1 | T5 | T10 | T15 | T19 | T20 |
|---:|---:|---:|---:|---:|---:|
| 5 | 21 | 41 | 61 | 77 | 81 |

- Como a fase sozinha para no 80, o T20 só cai para quem já usa pedra.
- **[DECIDIDO]** 3 pedras iguais viram 1 do tier seguinte.
- **[DECIDIDO]** Chance: 70% do tier atual e 30% dos de baixo. Dentro dos 30%, da mais fraca para a mais forte: 50%, 30% e 20%. No T4: T1 15%, T2 9%, T3 6%, T4 70%.
- **[DECIDIDO]** A promoção por raridade nunca passa do tier da fase.
- **[DECIDIDO]** Mod que põe mais monstros em **um grupo que já existe**, em número fixo. Não existe "pack size" no jogo.
- **[DECIDIDO]** Mod que dá +1 modificador aos monstros normais, e outro aos raros. Risco e recompensa.
- **[PENDENTE]** Confirmar se é "normal" mesmo: todo comum passaria a soltar pelo menos 1 item, uns 150 no mapa.
- **[TESTE]** Divisão dos 30% com menos de 3 tiers abaixo: T2 = 30% T1 e 70% T2; T3 = 19% T1, 11% T2 e 70% T3.
- **[PENDENTE]** Lista de afixos das pedras, com pesos e valores.
