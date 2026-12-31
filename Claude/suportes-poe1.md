# Suportes do PoE 1, base para as passivas

Pedido do Carlos (0.20): ver as suportes do PoE 1 **uma por uma**, começando pelas de **Força**, para decidir as passivas da árvore. Isto é só a memória: nada aqui está decidido até ir para `decisoes/`.

- Separadas pelo atributo que a gema **pede**, e não pela cor. Nome em inglês, como no jogo.
- Números da gema no nível 20. A descrição é um resumo do Claude, não o texto do jogo.
- Fonte dos dados: Path of Building Community 2.69.1 (`src/Data/Gems.lua` e `src/Data/Skills/sup_*.lua`).
- Coluna **Virou**: o que o Carlos decidiu (constelação, pequena, média, Keystone ou "fora").
- As versões **Awakened** são a mesma suporte mais forte, então ficam só listadas.

| Grupo | Suportes | Awakened | Situação |
|---|---|---|---|
| For | 46 | 7 | começar por aqui |
| Dex | 39 | 9 | depois |
| Int | 58 | 13 | depois |
| For e Dex | 11 | 1 | depois |
| For e Int | 30 | 3 | depois |
| Dex e Int | 40 | 5 | depois |

## 1. For

| Nº | Suporte | O que faz | Virou |
|---|---|---|---|
| 1 | Added Fire Damage | Ganha 39% do dano físico como fogo extra. | |
| 2 | Ancestral Call | O golpe acerta 2 alvos a mais ao mesmo tempo. | |
| 3 | Arrogance | Auras 19% mais fortes, mas reservam Vida no lugar de Mana. | |
| 4 | Behead | Mais alcance e 49% mais dano em inimigo com pouca Vida. Ao matar um raro, rouba um modificador dele por 20 s. | |
| 5 | Bloodlust | 39% mais dano físico corpo a corpo em quem sangra, mas o golpe não causa sangramento. | |
| 6 | Bloodthirst | 9% mais dano. Com pouca Vida, ganha dano físico igual a 2% da Vida máxima. | |
| 7 | Brutality | 39% mais dano físico, mas não causa dano elemental nem de caos. | |
| 8 | Chance to Bleed | 25% de chance de sangrar e sangramento 29% mais forte. | |
| 9 | Controlled Blaze | Chance de incendiar. Quanto mais você incendeia, mais forte a queimadura e mais fraco o golpe. | |
| 10 | Corrupting Cry | Gritos de guerra aplicam sangue corrompido, que dá dano com o tempo. O grito custa Vida. | |
| 11 | Damage on Full Life | 34% mais dano com a Vida cheia. | |
| 12 | Earthbreaker | Um totem ancestral dá a pancada no chão por você. | |
| 13 | Empower | Sobe o nível da habilidade ligada a ele. | |
| 14 | Endurance Charge on Melee Stun | Facilita atordoar. Atordoar dá uma carga de tolerância, e cada carga dá 4% mais dano. | |
| 15 | Eternal Blessing | A aura não reserva nada e fica mais forte, mas desliga as outras auras de Mana. | |
| 16 | Fire Penetration | O golpe ignora 34% da resistência a fogo. | |
| 17 | Fist of War | A cada 1,8 s, a próxima pancada no chão dá 98% mais dano numa área 59% maior. | |
| 18 | Fortify | Acertar corpo a corpo dá Fortificação (menos dano recebido) e 19% mais dano. | |
| 19 | Iron Grip | O bônus de dano da Força também vale para projéteis, e 38% de dano de projétil. | |
| 20 | Iron Will | O bônus de dano da Força também vale para magias, e 38% de dano de magia. | |
| 21 | Item Quantity | Inimigos mortos soltam 36% mais itens. | |
| 22 | Knockback | 44% de chance de empurrar o inimigo, 50% mais longe. | |
| 23 | Less Duration | A habilidade dura 49% menos e dá 19% mais dano. | |
| 24 | Life Gain on Hit | Cada alvo acertado devolve 44 de Vida. | |
| 25 | Life Leech | Rouba 3,9% do dano como Vida. | |
| 26 | Lifetap | A habilidade custa Vida. Depois de gastar bastante, dá 19% mais dano por 4 s. | |
| 27 | Maim | 30% de chance de mutilar: o alvo fica lento e recebe 10% mais dano físico. 19% mais dano físico. | |
| 28 | Melee Physical Damage | 49% mais dano físico corpo a corpo, com 10% menos velocidade de ataque. | |
| 29 | Melee Splash | O golpe se espalha em volta do alvo, com 40% menos dano nos vizinhos. | |
| 30 | More Duration | A habilidade dura 39% mais. | |
| 31 | Overexertion | Ataques fortalecidos por grito dão mais dano, e mais ainda com vários gritos juntos. | |
| 32 | Pulverise | 49% mais dano em área corpo a corpo e área 34% maior, com 15% menos velocidade de ataque. | |
| 33 | Rage | Acertar dá 3 de Fúria. Com 10 ou mais, 19% de velocidade de ataque. | |
| 34 | Ruthless | O terceiro golpe seguido dá 98% mais dano e atordoa por mais tempo. | |
| 35 | Shockwave | Acertar com maça ou cajado solta uma onda de choque em volta. | |
| 36 | Stun | Inimigos são atordoados bem mais fácil. | |
| 37 | Trauma | Cada golpe acumula Trauma: mais dano físico por pilha, mas você também se machuca. Só machado, maça e cajado. | |
| 38 | Urgent Orders | Gritos de guerra 69% mais rápidos. | |
| 39 | Volatility | O dano mínimo cai 69% e o máximo sobe 58%: tudo ou nada. | |
| 40 | Bonespire | O grito levanta espinhos de osso em volta. Acertar neles com uma pancada no chão faz explodir e sangrar. | |
| 41 | Crystalfall | A pancada no chão faz um cristal gigante cair em cima do alvo. | |
| 42 | Fissure | A pancada no chão abre várias fissuras que correm para fora causando dano. Só machado, maça e cajado. | |
| 43 | Greater Ancestral Call | O golpe acerta 3 alvos a mais, buscando mais longe. | |
| 44 | Overheat | Gasta a Fortificação para deixar queimadura, sangramento e outros efeitos mais fortes. | |
| 45 | Pyre | Acertar quem está queimando tem 50% de chance de levantar pilares de chama, que cobrem de cinzas. | |
| 46 | Void Shockwave | Onda de choque em que alguns dos atingidos soltam outra onda. Aceita machado também. | |

Da 40 em diante são as **excepcionais**, raras no PoE. A 13 (Empower) também é.

Awakened: Added Fire Damage, Ancestral Call, Brutality, Empower, Fire Penetration, Melee Physical Damage, Melee Splash.

## 2. Dex

O que cada uma faz entra quando chegar a vez do grupo.

| Nº | Suporte | Virou |
|---|---|---|
| 1 | Added Cold Damage | |
| 2 | Advanced Traps | |
| 3 | Arrow Nova | |
| 4 | Barrage Support | |
| 5 | Blind | |
| 6 | Chain | |
| 7 | Chance to Poison | |
| 8 | Cold Penetration | |
| 9 | Critical Strike Affliction | |
| 10 | Cull the Weak | |
| 11 | Culling Strike | |
| 12 | Enhance | |
| 13 | Faster Attacks | |
| 14 | Faster Projectiles | |
| 15 | Focused Ballista | |
| 16 | Fork | |
| 17 | Greater Chain | |
| 18 | Greater Fork | |
| 19 | Greater Multiple Projectiles | |
| 20 | Greater Volley | |
| 21 | Hypothermia | |
| 22 | Ice Bite | |
| 23 | Lethal Dose | |
| 24 | Mana Leech | |
| 25 | Mark On Hit | |
| 26 | Mirage Archer | |
| 27 | Multiple Projectiles | |
| 28 | Pacifism | |
| 29 | Pierce | |
| 30 | Point Blank | |
| 31 | Returning Projectiles | |
| 32 | Slower Projectiles | |
| 33 | Swift Affliction | |
| 34 | Vicious Projectiles | |
| 35 | Vile Toxins | |
| 36 | Voidstorm | |
| 37 | Volley | |
| 38 | Windburst | |
| 39 | Withering Touch | |

Awakened: Added Cold Damage, Arrow Nova, Chain, Cold Penetration, Enhance, Fork, Greater Multiple Projectiles, Swift Affliction, Vicious Projectiles.

## 3. Int

O que cada uma faz entra quando chegar a vez do grupo.

| Nº | Suporte | Virou |
|---|---|---|
| 1 | Added Chaos Damage | |
| 2 | Added Lightning Damage | |
| 3 | Arcane Surge | |
| 4 | Archmage | |
| 5 | Blasphemy | |
| 6 | Communion | |
| 7 | Concentrated Effect | |
| 8 | Congregation | |
| 9 | Controlled Destruction | |
| 10 | Coursing Current | |
| 11 | Cursed Ground | |
| 12 | Efficacy | |
| 13 | Eldritch Blasphemy | |
| 14 | Elemental Focus | |
| 15 | Elemental Penetration | |
| 16 | Elemental Proliferation | |
| 17 | Energy Leech | |
| 18 | Enlighten | |
| 19 | Faster Casting | |
| 20 | Feeding Frenzy | |
| 21 | Fresh Meat | |
| 22 | Frigid Bond | |
| 23 | Frostmage | |
| 24 | Greater Kinetic Instability | |
| 25 | Greater Spell Cascade | |
| 26 | Greater Spell Echo | |
| 27 | Greater Unleash | |
| 28 | Hex Bloom | |
| 29 | Hexpass | |
| 30 | Hextoad | |
| 31 | Hextouch | |
| 32 | Hiveborn | |
| 33 | Impending Doom | |
| 34 | Increased Area of Effect | |
| 35 | Increased Critical Damage | |
| 36 | Increased Critical Strikes | |
| 37 | Innervate | |
| 38 | Intensify | |
| 39 | Invert the Rules | |
| 40 | Item Rarity | |
| 41 | Kinetic Instability | |
| 42 | Lightning Penetration | |
| 43 | Living Lightning | |
| 44 | Meat Shield | |
| 45 | Minion Damage | |
| 46 | Minion Life | |
| 47 | Minion Speed | |
| 48 | Overcharge | |
| 49 | Overloaded Intensity | |
| 50 | Power Charge On Critical | |
| 51 | Predator | |
| 52 | Sacred Wisps | |
| 53 | Sacrifice | |
| 54 | Spell Cascade | |
| 55 | Spell Echo | |
| 56 | Summon Phantasm | |
| 57 | Swiftbrand | |
| 58 | Unleash | |

Awakened: Added Chaos Damage, Added Lightning Damage, Blasphemy, Controlled Destruction, Elemental Focus, Enlighten, Hextouch, Increased Area of Effect, Lightning Penetration, Minion Damage, Spell Cascade, Spell Echo, Unleash.

## 4. For e Dex

O que cada uma faz entra quando chegar a vez do grupo.

| Nº | Suporte | Virou |
|---|---|---|
| 1 | Additional Accuracy | |
| 2 | Ballista Totem | |
| 3 | Bloodsoaked Banner | |
| 4 | Close Combat | |
| 5 | Expert Retaliation | |
| 6 | Greater Multistrike | |
| 7 | Impale | |
| 8 | Momentum | |
| 9 | Multistrike | |
| 10 | Rupture | |
| 11 | Sadism | |

Awakened: Multistrike.

## 5. For e Int

O que cada uma faz entra quando chegar a vez do grupo.

| Nº | Suporte | Virou |
|---|---|---|
| 1 | Annihilation | |
| 2 | Blessed Call | |
| 3 | Burning Damage | |
| 4 | Cast on Melee Kill | |
| 5 | Cast when Damage Taken | |
| 6 | Cold to Fire | |
| 7 | Combustion | |
| 8 | Cruelty | |
| 9 | Divine Blessing | |
| 10 | Divine Sentinel | |
| 11 | Elemental Army | |
| 12 | Elemental Damage with Attacks | |
| 13 | Excommunicate | |
| 14 | Exemplar | |
| 15 | Flamewood | |
| 16 | Generosity | |
| 17 | Guardian's Blessing | |
| 18 | Hallow | |
| 19 | Ignite Proliferation | |
| 20 | Immolate | |
| 21 | Infernal Legion | |
| 22 | Inspiration | |
| 23 | Multiple Totems | |
| 24 | Physical to Lightning | |
| 25 | Scornful Herald | |
| 26 | Spell Totem | |
| 27 | Spellblade | |
| 28 | Transfusion | |
| 29 | Vaal Sacrifice | |
| 30 | Vaal Temptation | |

Awakened: Burning Damage, Elemental Damage with Attacks, Generosity.

## 6. Dex e Int

O que cada uma faz entra quando chegar a vez do grupo.

| Nº | Suporte | Virou |
|---|---|---|
| 1 | Blastchain Mine | |
| 2 | Block Chance Reduction | |
| 3 | Bonechill | |
| 4 | Cast On Critical Strike | |
| 5 | Cast on Death | |
| 6 | Cast on Ward Break | |
| 7 | Cast when Stunned | |
| 8 | Cast while Channelling | |
| 9 | Chance to Flee | |
| 10 | Charged Mines | |
| 11 | Charged Traps | |
| 12 | Cluster Traps | |
| 13 | Companionship | |
| 14 | Cooldown Recovery | |
| 15 | Deadly Ailments | |
| 16 | Decay | |
| 17 | Devour | |
| 18 | Focused Channelling | |
| 19 | Foulgrasp | |
| 20 | Gluttony | |
| 21 | Greater Devour | |
| 22 | High-Impact Mine | |
| 23 | Infused Channelling | |
| 24 | Invention | |
| 25 | Locus Mine | |
| 26 | Machinations | |
| 27 | Manaforged Arrows | |
| 28 | Minefield | |
| 29 | Multiple Traps | |
| 30 | Nightblade | |
| 31 | Pinpoint | |
| 32 | Prismatic Burst | |
| 33 | Second Wind | |
| 34 | Swift Assembly | |
| 35 | Trap | |
| 36 | Trap and Mine Damage | |
| 37 | Trinity | |
| 38 | Unbound Ailments | |
| 39 | Unholy Trinity | |
| 40 | Void Manipulation | |

Awakened: Cast On Critical Strike, Cast While Channelling, Deadly Ailments, Unbound Ailments, Void Manipulation.

## Fora dos seis grupos

- **Eclipse** pede os três atributos.
- Sem atributo nenhum: Constriction, Destitution, Diminishment, Disempower, Encumbrance, Impotence, Lethargy, Mediocrity, Nullification, Penance, Poverty, Taxation.
