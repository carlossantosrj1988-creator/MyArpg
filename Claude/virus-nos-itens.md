# Vírus nos itens

Pedido do Carlos (2027-01-01): o Vírus dos itens **segue a mesma lógica do da pedra** (ver `mods-das-pedras.md`). A diferença é que o item pode ganhar **mods nos implícitos**, de uma lista por tipo de item.

Isto substitui os 4 resultados de 25% de `decisoes/05`, quando o Carlos fechar. No código ainda valem os antigos.

## Resultados (chances [TESTE])

| Chance | Resultado |
|---:|---|
| 25% | um afixo desce 1 tier |
| 20% | um afixo sobe 1 tier |
| 20% | troca todos os afixos |
| 15% | **[DECIDIDO]** o bônus do afixo aumenta ou diminui 20%, podendo passar do T1 (30 de Força vira 36 ou 24) |
| 12% | ganha um implícito de vírus |
| 8% | ganha um afixo além do máximo (Raro com 5) |

**[DECIDIDO]** Os 20% caem em **um afixo só**, sorteado. **[TESTE]** Em número pequeno, sobe ou cai 1 ponto, nunca abaixo de 1.

Dobrar ou dividir por 2, da pedra, ficou de fora nos itens: um afixo de dano em dobro quebraria o jogo. No PoE 1 são 4 resultados de 25% (implícito, cor dos encaixes, item novo aleatório, nada).

## Implícitos por item (base PoE 2 1.0, [PENDENTE])

Fonte: cfnboost.com, guia de corrupção, lido em 2027-01-01. Entre parênteses, a adaptação.

| Item | Pode ganhar |
|---|---|
| Corpo | 15–25% da defesa da peça; +30–40 Vida; +1% no máximo das resistências elementais; 10–20% do dano levado volta como Vida ou Mana |
| Cabeça | +20–30 Espírito (Aura); +1 nível de lacaios; carga de poder (não temos) |
| Luvas | 10–15% de penetração de fogo, gelo ou raio; +1 nível de habilidades corpo a corpo; carga de frenesi e ouro (não temos) |
| Pernas | 3–5% de movimento; +20–25% de uma resistência elemental; 20–30% menos lentidão em você |
| Cinto | +30–40 Vida; +20–25% de uma resistência elemental; carga de resistência (não temos) |
| Amuleto | +1 nível de todas as habilidades; +1% no máximo das resistências elementais; 10–15% de raridade |
| Anel | 4–6% de velocidade de ataque e conjuração; 20–30% de dano; +13–19% de resistência a caos; 10–15% de raridade |
| Escudo | 10–15% de bloqueio; +3% no máximo de bloqueio; 20–25 Vida ou 10–15 Mana ao bloquear |
| Espada, faca, pistola, rifle | 15–25% de dano físico; 6–8% de velocidade de ataque; +1 projétil (pistola e rifle) |
| Varinha | +1 nível das magias de um elemento; 20–30% de dano de magia; 10–15% de conjuração |
| Cajado | +1 nível das magias de um elemento; 40–60% de dano de magia; 10–15% de conjuração |
| Cetro | 15–25% de Espírito (Aura); bônus para aliados por perto |

## Decididos, item por item

Regra: 3 ou 4 opções por item, de preferência o que nenhum afixo dá. Valores **[TESTE]**.

1. **Corpo [DECIDIDO]:** +15 a 25% da Defesa, Evasão ou Escudo da peça; +5 a 8% de Vida máxima; +1% no máximo das resistências elementais. O "5% menos dano recebido" o Carlos tirou: forte demais aqui. Guardado: parte do dano levado volta como Vida (precisa de regra nova).
2. **Cabeça [DECIDIDO]:** +10 a 15 de Aura; +4 a 7% de Mana máxima; +10 a 15% de chance de crítico (aumentada). Desligado até existir lacaio: +1 nível dos lacaios.
3. **Luvas [DECIDIDO]:** 3 a 5% de penetração elemental (fogo, gelo e raio juntos, um mod só); +1 nível das habilidades corpo a corpo; +1 nível das habilidades de projétil (mods **separados**, vem um ou outro); +3 a 5% de velocidade de ataque e conjuração. **[TESTE]** Os de +1 nível são os mais raros.
4. **Pernas [DECIDIDO]:** 3 a 5% de velocidade de movimento, passando do teto de 35% das pernas; recarga do movimento 5 a 8% mais rápida; 6 a 10% de resistência a um elemento (fogo, gelo ou raio). Desligado até existir lentidão: 15 a 20% menos lentidão em você.
5. **Cinto [DECIDIDO]:** +3 a 5% de Vida máxima; 4 a 7% de resistência física ou a caos (sorteia uma); recarga das poções 5 a 8% mais rápida; recuperação do Escudo de Vida +8 a 12%.
6. **Amuleto [DECIDIDO]:** +1 nível de todas as habilidades (o mais raro); +6 a 10 de FOR, DES e INT juntos; 5 a 8% de raridade; +1% no máximo da resistência física e a caos.
7. **Anel [DECIDIDO]:** 2 a 3% de velocidade de ataque e conjuração; 8 a 12% de dano de qualquer tipo (aumentado); 4 a 7% de resistência a caos; 3 a 5% de raridade.
8. **Escudo [DECIDIDO]:** 8 a 12% a mais no bloqueio da própria peça; +2% no máximo de bloqueio (o mais raro); 1 a 2% da Vida ao bloquear; 1 a 2% do Escudo de Vida ao bloquear (o Carlos baixou: há builds tanque só disso).
9. **Espada, faca, pistola e rifle [DECIDIDO]:** 12 a 18% de dano físico **da arma** (local); 4 a 6% de velocidade de ataque **da arma** (local); 5 a 8% do dano físico como extra de um elemento. Só espada e faca: 8 a 12% de alcance do golpe. Só pistola e rifle: +1 projétil (o mais raro).

### Local e global (regra do PoE 1, **[DECIDIDO]**)

- **Da arma (local):** dano fixo, % de dano físico, velocidade, chance e bônus de crítico que vêm **na própria arma** mudam a base dela. O % físico da arma pega a base e o fixo físico **da arma**, e mais nada.
- **De fora (global):** dano fixo de anel, luva ou passiva soma depois, e não recebe o % físico da arma. "% de dano elemental em ataques" também é de fora, mesmo quando vem na arma.
- **Ordem:** (base da arma com os locais + fixo de fora) × (1 + todos os aumentados) × cada "mais". Velocidade: base da arma com o local × (1 + aumentados) × cada "mais".
- Conferido em 2027-01-01: `getLocalStats` (itemStats.js) e `AttackSystem.build` já fazem assim. Os implícitos do Vírus em arma devem usar os mesmos stats `local...`.
- **[DECIDIDO]** +1 projétil que vem numa arma (afixo ou Vírus) vale **só nos tiros daquela arma**. No código de hoje ele é global e soma nas duas mãos: mudar ao montar o Vírus.

10. **Varinha [DECIDIDO]:** 12 a 18% de dano de magia; 4 a 6% de velocidade de conjuração; +1 nível das magias de um tipo (o mais raro); 3 a 5% de penetração elemental, só em magias. Tudo global: magia não tem base de arma.
11. **Cajado [DECIDIDO]:** 24 a 36% de dano de magia; 4 a 6% de velocidade de conjuração; +1 nível das magias de um tipo (o mais raro); 6 a 10% de penetração elemental, só em magias.
12. **Cetro [DECIDIDO]:** 12 a 18% a mais na Aura do próprio cetro (local); 10 a 15% de dano dos aliados por perto; 3 a 5% de velocidade de ataque e conjuração deles; área de presença 10 a 15% maior. Desligado até existir lacaio: +1 nível das habilidades de invocação.

**Fechado em 2027-01-01.** Falta montar no jogo, junto com os mods e as moedas das pedras.
