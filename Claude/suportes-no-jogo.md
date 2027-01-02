# Os suportes no jogo (30 na 0.26, 35 na 0.101)

Lista em `src/config/supports.js`. Nomes em português são provisórios, do Claude. Pesos **[TESTE]**, do Claude: quanto mais forte, mais raro. A chance é dentro dos suportes, que são 20% de tudo que cai (**[DECIDIDO]**).

- São 2 espaços (**[DECIDIDO]**), hoje no Ataque básico, e a troca é só na base (**[TESTE]**). Os soltos empilham na bolsa e não ocupam a mochila.
- O suporte só vale se a arma der todos os tipos pedidos. **[DECIDIDO]** Começam a cair na **fase 5** (monstro de nível 9); antes, a parte deles vai para as outras categorias.
- **Esperam** uma parte que o jogo não tem: pancada no chão, criaturas, ataque com varinha e magia em área.

| Nome | No PoE | Raridade | Peso | Chance | Funciona | Precisa de |
|---|---|---|---:|---:|---|---|
| Queimada | Ignite Proliferation | Rara | 30 | | sim | Ignição |
| Anel Distante | do Carlos | Rara | 30 | | sim | Anel |
| Feixe Espalhado | Scattershot Beam (TLI) | Rara | 30 | | sim | Feixe |
| Prisma | Refracted Prism (TLI) | Incomum | 60 | | sim | Feixe |
| Farol | do Carlos | Muito rara | 12 | | sim | Feixe |
| Respingo | Melee Splash | Comum | 100 | 6,9% | sim | Ataque, Corpo a corpo |
| Chamado dos Ancestrais | Ancestral Call | Comum | 100 | 6,9% | sim | Ataque, Corpo a corpo |
| Bifurcação | Fork | Comum | 100 | 6,9% | sim | Projétil |
| Arma Elemental | Elemental Damage with Attacks | Comum | 100 | 6,9% | sim | Ataque |
| Pacto de Sangue | Lifetap | Comum | 100 | 6,9% | sim | Gasta Mana ou Vida |
| Inspiração | Inspiration | Comum | 100 | 6,9% | sim | Gasta Mana ou Vida |
| Trauma | Trauma | Incomum | 60 | 4,1% | sim | Ataque, Corpo a corpo, Espada |
| Ricochete | Chain | Incomum | 60 | 4,1% | sim | Projétil |
| Balista | Ballista Totem | Incomum | 60 | 4,1% | sim | Ataque, Projétil, Pistola ou rifle |
| Redemoinho | Windburst | Incomum | 60 | 4,1% | sim | Ataque |
| Explosão Prismática | Prismatic Burst | Incomum | 60 | 4,1% | sim | Ataque |
| Totem de Magia | Spell Totem | Incomum | 60 | 4,1% | sim | Magia |
| Punho de Guerra | Fist of War | Incomum | 60 | 4,1% | espera | Ataque, Corpo a corpo, Pancada no chão |
| Guarda-costas | Meat Shield | Incomum | 60 | 4,1% | espera | Criatura |
| Legião em Chamas | Infernal Legion | Incomum | 60 | 4,1% | espera | Criatura |
| Bumerangue | Returning Projectiles | Rara | 30 | 2,1% | sim | Projétil |
| Chuva em Estrela | Arrow Nova | Rara | 30 | 2,1% | sim | Ataque, Projétil, Pistola ou rifle |
| Rajada | Barrage Support | Rara | 30 | 2,1% | sim | Ataque, Projétil, Pistola ou rifle |
| Raio Vivo | Living Lightning | Rara | 30 | 2,1% | sim | qualquer |
| Fantasma | Summon Phantasm | Rara | 30 | 2,1% | sim | qualquer |
| Totem Ancestral | Earthbreaker | Rara | 30 | 2,1% | espera | Ataque, Corpo a corpo, Pancada no chão |
| Bolha Instável | Kinetic Instability | Rara | 30 | 2,1% | espera | Ataque com varinha |
| Frenesi da Matilha | Feeding Frenzy | Rara | 30 | 2,1% | espera | Criatura |
| Onda de Choque | Shockwave | Muito rara | 12 | 0,8% | sim | Ataque, Corpo a corpo, Espada |
| Miragem | Mirage Archer | Muito rara | 12 | 0,8% | sim | Ataque, Projétil, Pistola ou rifle |
| Magia Represada | Unleash | Muito rara | 12 | 0,8% | sim | Magia |
| Cascata | Spell Cascade | Muito rara | 12 | 0,8% | espera | Magia em área |
| Fogo-fátuo | Sacred Wisps | Muito rara | 12 | 0,8% | espera | Ataque com varinha |
| Gula | Gluttony | Lendária | 5 | 0,3% | sim | Magia, Projétil |
| Rachadura | Fissure | Lendária | 5 | 0,3% | espera | Ataque, Corpo a corpo, Pancada no chão |

## Números de teste, que o Carlos ainda não viu

- **10 metros** do Redemoinho = 400 px. Saem 3 redemoinhos por 4 segundos, com 118% do golpe, e a explosão dá 40% a mais (original do PoE).
- **Onda de Choque:** 231% do golpe, uma por segundo (original do PoE, nível 1).
- **Trauma:** você se machuca em 1 por pilha que já tinha. Esse dano não pode ser evadido nem bloqueado.
- **Explosão Prismática:** dano de magia do nível, no máximo uma a cada 0,8 segundo (recarga do PoE).
- **Raio Vivo:** no máximo 3, com 3 choques cada, em até 3 inimigos. **Fantasma:** um tiro por segundo. Os dois usam o dano de magia do nível, sem os seus bônus.
- **Bumerangue:** sem perfurar, ele volta de dentro do alvo e acerta de novo.
- **Chuva em Estrela:** o alvo do meio leva só o tiro que cai.
- **Balista:** até 3 juntas. **Totem de Magia:** 1. Com eles o personagem coloca o totem no lugar de atacar.
- **Magia Represada + Eco:** com 3 selos saem 8 magias.
- Ordem do projétil: atravessa, divide, pula e volta (a do PoE).
- O DANO/S das telas conta um alvo e um projétil: não soma o que os suportes soltam à parte.

Falta a **Golpe Gêmeo** (decidida em `decisoes/02`): as duas armas batendo juntas.
