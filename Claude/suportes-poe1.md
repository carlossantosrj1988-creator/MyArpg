# Suportes do PoE 1, base para as passivas

Pedido do Carlos (0.20): ver as suportes do PoE 1 **uma por uma**, começando pelas de **Força**, para decidir as passivas da árvore. Isto é só a memória: nada aqui está decidido até ir para `decisoes/`.

- Separadas pelo atributo que a gema **pede**, e não pela cor. Nome em inglês, como no jogo.
- **Números da gema no nível 1** (pedido do Carlos: com os de nível 20 as passivas ficariam fortes demais). A descrição é um resumo do Claude, não o texto do jogo.
- Fonte dos dados: Path of Building Community 2.69.1 (`src/Data/Gems.lua` e `src/Data/Skills/sup_*.lua`).
- Coluna **Virou**: cada uma vai para uma de três caixas: **passiva**, **suporte** ou **descartada**. Algumas viram **Keystone** e ficam guardadas. **Futuro** quer dizer que volta à conversa depois. Na ordem da lista. Nesta etapa só se separa e já se ajusta o número (nerf ou buff). **Quem fala nerf ou buff é o Carlos:** se ele não falar de número, fica o original. Constelação e divisão entre pequenas e médias ficam para depois.
- As de Força são para **corpo a corpo** no nosso jogo, mesmo que no PoE sirvam para outros golpes. Não vão para o Titã.
- Coluna **Tags**: as do PoE, traduzidas. Servem para saber em qual habilidade a **suporte** encaixa. Se virar **passiva**, a tag não manda: vale o que a descrição da passiva disser.
- **[TESTE]** Passivas de "ganha X% do dano como extra" contam sobre o dano original do golpe. O extra de uma não alimenta a outra: com fogo e gelo, um golpe de 100 dá 100 + 15 + 15.
- **Sem versões "Greater"** (Carlos): são só a mesma suporte melhorada. A exceção é a Greater Multiple Projectiles, que é uma gema normal e será vista na vez dela.
- As versões **Awakened** são a mesma suporte mais forte, então ficam só listadas.

| Grupo | Suportes | Awakened | Situação |
|---|---|---|---|
| For | 46 | 7 | **pronto**: 16 passivas, 8 suportes, 2 Keystones, 20 fora |
| Dex | 39 | 9 | **pronto**: 12 passivas, 7 suportes, 3 para o futuro, 17 fora |
| Int | 58 | 13 | **pronto**: 16 passivas, 8 suportes, 3 Keystones, 6 para o futuro, 25 fora |
| For e Dex | 11 | 1 | **pronto**: 2 passivas, 1 suporte, 8 fora |
| For e Int | 30 | 3 | **pronto**: 2 passivas, 4 suportes, 1 Keystone, 9 para o futuro, 14 fora |
| Dex e Int | 40 | 5 | **pronto**: 1 passiva, 2 suportes, 2 Keystones, 9 para o futuro, 26 fora |

## 1. For

| Nº | Suporte | Tags | O que faz | Virou |
|---|---|---|---|---|
| 1 | Added Fire Damage | Fogo, Físico | Ganha 25% do dano físico como fogo extra. | **Passiva**, com **15% do dano** (nerf do Carlos). Descrição: *Ataques corpo a corpo ganham 15% do dano como dano de fogo extra*. Vale sobre todo o dano, não só o físico (mudança dele) |
| 2 | Ancestral Call | Corpo a corpo, Ataque, Golpe direto | O golpe acerta 2 alvos a mais ao mesmo tempo, com 19% menos dano neles. | **Suporte**, sem mudar número |
| 3 | Arrogance | Aura | Auras 10% mais fortes, mas reservam Vida no lugar de Mana. | **Descartada** |
| 4 | Behead | Corpo a corpo, Ataque, Golpe direto | Mais alcance e 30% mais dano em inimigo com pouca Vida. Ao matar um raro, rouba um modificador dele por 20 s. | **Passiva**, com **25%** (nerf do Carlos). Descrição: *Ataques corpo a corpo dão 25% mais dano em inimigos com pouca Vida. Ao matar um monstro raro, você rouba um modificador dele por 20 segundos*. O roubo fica (Carlos); o alcance extra saiu |
| 5 | Bloodlust | Ataque, Físico, Corpo a corpo | 25% mais dano físico corpo a corpo em quem sangra, mas o golpe não causa sangramento. | **Descartada** |
| 6 | Bloodthirst | Ataque, Físico | Com pouca Vida, ganha dano físico igual a 2% da Vida máxima. | **Passiva**, 2%. Descrição: *Com pouca Vida, seus ataques ganham dano físico igual a 2% da sua Vida máxima* |
| 7 | Brutality | Físico | 25% mais dano físico, mas não causa dano elemental nem de caos. | **Passiva** comum, com **20%** (nerf do Carlos). Descrição: *20% mais dano físico. Você não causa dano elemental nem de caos* |
| 8 | Chance to Bleed | Ataque, Físico | 25% de chance de sangrar e sangramento 10% mais forte. | **Passiva**. Descrição: *Ataques têm 25% de chance de causar sangramento. Seu sangramento dá 10% mais dano*. **Falta criar** o sangramento (dano com o tempo) no jogo |
| 9 | Controlled Blaze | Fogo, Corpo a corpo, Ataque | 10% de chance de incendiar. Quanto mais você incendeia, mais forte a queimadura e mais fraco o golpe. | **Descartada** |
| 10 | Corrupting Cry | Área, Físico, Grito, Duração | Gritos de guerra aplicam sangue corrompido, que dá dano com o tempo. O grito custa Vida. | **Descartada**, mas o **sangue corrompido** vai existir no jogo (Carlos) |
| 11 | Damage on Full Life | Ataque | 20% mais dano com a Vida cheia. | **Passiva**, 20%, sem nerf: a condição já é chata (Carlos). Descrição: *Ataques dão 20% mais dano enquanto sua Vida estiver cheia*. O Escudo de Vida apanha primeiro e mantém o bônus |
| 12 | Earthbreaker | Ataque, Corpo a corpo, Pancada no chão, Área, Totem | Um totem ancestral dá a pancada no chão por você. | **Suporte**, original (só pancada no chão). Totem dura 12 s. **Falta criar** totem e pancada no chão no jogo |
| 13 | Empower | Excepcional | Sobe o nível da habilidade ligada a ele. No nível 1 ainda não faz nada. | **Descartada** |
| 14 | Endurance Charge on Melee Stun | Corpo a corpo, Ataque | Atordoar dá uma carga de tolerância, e cada carga dá 4% mais dano. | **Descartada** |
| 15 | Eternal Blessing | Aura, Bênção | A aura não reserva nada, mas desliga as outras auras de Mana. | **Passiva**. Descrição: *Você só pode ter uma aura ativa. Ela não reserva Aura*. Invocações também reservam Aura: **[PENDENTE]** se são afetadas |
| 16 | Fire Penetration | Fogo | O golpe ignora 20% da resistência a fogo. | **Passiva**, com **15%** (nerf do Carlos). Descrição: *Seus golpes ignoram 15% da resistência a fogo dos inimigos*. Serve para qualquer dano de fogo |
| 17 | Fist of War | Pancada no chão, Ataque, Corpo a corpo, Área | A cada 2,5 s, a próxima pancada no chão dá 70% mais dano numa área 40% maior. | **Suporte**, com **20% mais dano e área 80% maior** (Carlos; era 70% e 40%). Descrição: *A cada 2,5 segundos, sua próxima pancada no chão dá 20% mais dano e tem área 80% maior* |
| 18 | Fortify | Ataque, Corpo a corpo | Acertar corpo a corpo dá Fortificação (menos dano recebido) e 10% mais dano. | **Descartada** |
| 19 | Iron Grip | Projétil, Físico | O bônus de dano da Força também vale para projéteis. | **Keystone**, guardada para depois (Carlos). No nosso jogo Força não dá dano: a regra precisa ser adaptada para dano de projétil **[PENDENTE]** |
| 20 | Iron Will | Magia | O bônus de dano da Força também vale para magias. | **Keystone**, guardada para depois (Carlos). No nosso jogo Força não dá dano: a regra precisa ser adaptada para dano de magia **[PENDENTE]** |
| 21 | Item Quantity | nenhuma | Inimigos mortos soltam 17% mais itens. | **Descartada** |
| 22 | Knockback | nenhuma | 25% de chance de empurrar o inimigo, 50% mais longe. | **Descartada**: empurrão só num futuro distante (Carlos) |
| 23 | Less Duration | Duração | A habilidade dura 40% menos e dá 10% mais dano. | **Passiva**, sem mudar número. Descrição: *Suas habilidades duram 40% menos e dão 10% mais dano*. Vale para habilidade com duração |
| 24 | Life Gain on Hit | Ataque | Cada alvo acertado devolve 6 de Vida. | **Passiva**, com **3 de Vida** (nerf do Carlos; era 6). Descrição: *Seus ataques recuperam 3 de Vida por inimigo acertado* |
| 25 | Life Leech | nenhuma | Rouba 2% do dano como Vida. | **Descartada**: não existe roubo de Vida em % (decisão antiga, mantida) |
| 26 | Lifetap | Duração | A habilidade custa Vida. Depois de gastar um pouco, dá 10% mais dano por 4 s. | **Suporte**, **sem o bônus de dano** (Carlos). Descrição: *A habilidade custa Vida no lugar de Mana*. Começa a valer quando as habilidades gastarem Mana |
| 27 | Maim | Ataque, Físico | 30% de chance de mutilar: o alvo fica lento e recebe 10% mais dano físico. 10% mais dano físico. | **Passiva**, sem mudar número. Descrição: *Ataques dão 10% mais dano físico e têm 30% de chance de mutilar. Mutilado: anda mais devagar e recebe 10% mais dano físico*. **Falta criar** mutilar no jogo |
| 28 | Melee Physical Damage | Corpo a corpo, Físico, Ataque | 30% mais dano físico corpo a corpo, com 10% menos velocidade de ataque. | **Passiva**, sem mudar número. Descrição: *Ataques corpo a corpo dão 30% mais dano físico. Você ataca 10% mais devagar* |
| 29 | Melee Splash | Corpo a corpo, Ataque, Golpe direto, Área | O golpe se espalha em volta do alvo, com 40% menos dano nos vizinhos. | **Suporte**, vizinhos com **25% menos dano** (buff do Carlos; era 40%). Descrição: *O golpe se espalha em volta do alvo. Os vizinhos levam 25% menos dano* |
| 30 | More Duration | Duração | A habilidade dura 30% mais. | **Passiva**, sem mudar número. Descrição: *Suas habilidades duram 30% mais* |
| 31 | Overexertion | Grito, Corpo a corpo, Ataque | Ataques fortalecidos por grito dão 10% mais dano, e mais ainda com vários gritos juntos. | **Descartada**: depende de grito de guerra. Rever se um dia houver gritos |
| 32 | Pulverise | Área, Corpo a corpo, Ataque | 35% mais dano em área corpo a corpo e área 25% maior, com 15% menos velocidade de ataque. | **Passiva**, sem mudar número. Descrição: *Ataques corpo a corpo em área dão 35% mais dano e têm área 25% maior. Você ataca 15% mais devagar* |
| 33 | Rage | Corpo a corpo, Ataque | Acertar dá 3 de Fúria. Com 10 ou mais, 10% de velocidade de ataque. | **Descartada** da árvore. A Fúria fica guardada: talvez vire um **personagem próprio** (Carlos) |
| 34 | Ruthless | Pancada no chão, Corpo a corpo, Ataque, Golpe direto | O terceiro golpe seguido dá 70% mais dano e atordoa por mais tempo. | **Passiva**, sem mudar número. Descrição: *A cada três ataques corpo a corpo, o terceiro dá 70% mais dano*. Sem a parte de atordoar |
| 35 | Shockwave | Corpo a corpo, Ataque, Área | Acertar com maça ou cajado solta uma onda de choque em volta. | **Suporte**, só para **espadas** (Carlos; no PoE é maça e cajado). Descrição: *Ao acertar com espada, solta uma onda de choque que dá dano em volta*. Ideia dele: um **hit de graça** (não é um hit fraco), para combinar com golpes em área |
| 36 | Stun | nenhuma | Inimigos são atordoados 30% mais fácil. | **Descartada**: sem atordoamento no jogo por enquanto (Carlos) |
| 37 | Trauma | Físico, Corpo a corpo, Ataque, Golpe direto, Duração | Cada golpe acumula Trauma: mais dano físico por pilha, mas você também se machuca. Só machado, maça e cajado. | **Suporte**, sem mudar número, para **espadas**. Descrição: *Cada golpe dá uma pilha de Trauma por 5 segundos. Cada pilha soma 2 a 3 de dano físico e faz você se machucar ao golpear* |
| 38 | Urgent Orders | Grito | Gritos de guerra 50% mais rápidos. | **Descartada**: depende de grito de guerra. Rever se um dia houver gritos |
| 39 | Volatility | Ataque | O dano mínimo cai 50% e o máximo sobe 30%: tudo ou nada. | **Passiva**, sem mudar número. Descrição: *Ataques têm 50% menos dano mínimo e 30% mais dano máximo* |
| 40 | Bonespire | Excepcional, Grito, Ataque, Área, Físico, Gatilho, Corpo a corpo | O grito levanta espinhos de osso em volta. Acertar neles com uma pancada no chão faz explodir e sangrar. | **Descartada**: depende de grito de guerra. Rever se um dia houver gritos |
| 41 | Crystalfall | Excepcional, Ataque, Pancada no chão, Área, Corpo a corpo | A pancada no chão faz um cristal gigante cair em cima do alvo. | **Descartada** |
| 42 | Fissure | Excepcional, Ataque, Área, Corpo a corpo, Pancada no chão, Fogo, Gatilho | A pancada no chão abre várias fissuras que correm para fora causando dano. Só machado, maça e cajado. | **Suporte**, original. Descrição: *A pancada no chão abre 3 rachaduras que correm para fora causando dano. 60% do dano físico delas vira fogo*. Cada uma dá 3,4 vezes o dano da arma, uma vez a cada 0,5 s. Para **espadas**, já que não temos maça nem machado **[TESTE]** |
| 43 | Greater Ancestral Call | Excepcional, Corpo a corpo, Ataque, Golpe direto | O golpe acerta 3 alvos a mais, buscando mais longe. | **Descartada** |
| 44 | Overheat | Excepcional, Corpo a corpo, Ataque | Gasta a Fortificação para deixar queimadura, sangramento e outros efeitos mais fortes. | **Descartada**: dependia da Fortificação (Fortify), que ficou fora |
| 45 | Pyre | Excepcional, Corpo a corpo, Ataque, Fogo, Área, Gatilho | Acertar quem está queimando tem 50% de chance de levantar pilares de chama, que cobrem de cinzas. | **Descartada** |
| 46 | Void Shockwave | Excepcional, Corpo a corpo, Ataque, Área | Onda de choque em que alguns dos atingidos soltam outra onda. Aceita machado também. | **Descartada** |

Da 40 em diante são as **excepcionais**, raras no PoE. A 13 (Empower) também é.

Awakened: Added Fire Damage, Ancestral Call, Brutality, Empower, Fire Penetration, Melee Physical Damage, Melee Splash.

## 2. Dex

Números de nível 1.

| Nº | Suporte | Tags | O que faz | Virou |
|---|---|---|---|---|
| 1 | Added Cold Damage | Gelo | Soma 4 a 6 de dano de gelo ao golpe. | **Passiva**, com **15% do dano** (Carlos). Descrição: *Projéteis ganham 15% do dano como dano de gelo extra*. Vale sobre todo o dano, não só o físico |
| 2 | Advanced Traps | Armadilha | Armadilhas recarregam 50% mais rápido e são jogadas 15% mais rápido. | **Descartada**: armadilhas e minas só num futuro muito distante (Carlos) |
| 3 | Arrow Nova | Arco, Ataque, Projétil | A flecha sobe e, onde cai, solta 4 flechas a mais em círculo, com 30% menos dano. Só arco. | **Suporte**, sem mudar número, para **pistola e rifle** **[TESTE]** (não temos arco). Descrição: *O tiro sobe, cai no alvo e solta os projéteis em círculo. Mais 4 projéteis, com 30% menos dano* |
| 4 | Barrage Support | Arco, Ataque, Projétil | Os projéteis saem em rajada, um atrás do outro, com mais 4 e 50% menos dano. Arco e varinha. | **Suporte**, com **30% menos dano** (buff do Carlos; era 50%), para **pistola e rifle** **[TESTE]**. Descrição: *Os projéteis saem em rajada, um atrás do outro. Mais 4 projéteis, com 30% menos dano. O ataque demora 10% a mais por projétil* |
| 5 | Blind | nenhuma | 10% de chance de cegar: o inimigo cego erra mais. | **Descartada** |
| 6 | Chain | Encadear, Projétil | O projétil pula para mais 2 inimigos, com 30% menos dano. | **Suporte**, sem mudar número. Descrição: *O projétil pula para mais 2 inimigos, com 30% menos dano* |
| 7 | Chance to Poison | Caos | 40% de chance de envenenar e um pouco de dano de caos. | **Passiva**, sem mudar número. Descrição: *Seus golpes têm 40% de chance de envenenar e ganham um pouco de dano de caos*. **[PENDENTE]** quanto de caos fixo. **Falta criar** o veneno no jogo |
| 8 | Cold Penetration | Gelo | O golpe ignora 20% da resistência a gelo. | **Passiva**, com **15%** (nerf do Carlos, igual à de fogo). Descrição: *Seus golpes ignoram 15% da resistência a gelo dos inimigos* |
| 9 | Critical Strike Affliction | Crítico | Sangramento, veneno e queimadura causados por crítico ficam bem mais fortes. | **Descartada** |
| 10 | Cull the Weak | Excepcional | Monstro comum ou mágico que ficar com menos de 30% da Vida morre na hora. | **Descartada** |
| 11 | Culling Strike | nenhuma | Qualquer inimigo que ficar com menos de 10% da Vida morre na hora. | **Passiva**, 10%. Descrição: *Inimigos que ficarem com menos de 10% da Vida após seu golpe morrem na hora*. Vale para chefe. **[TESTE]** No Uber, só na última camada |
| 12 | Enhance | Excepcional | Sobe a qualidade da habilidade ligada. No nível 1 ainda não faz nada. | **Descartada** |
| 13 | Faster Attacks | Ataque | 20% de velocidade de ataque. | **Passiva**, com **25%** (buff do Carlos; era 20%). Descrição: *25% de velocidade de ataque* |
| 14 | Faster Projectiles | Projétil | Projéteis 50% mais rápidos e com 20% de dano. | **Passiva**, sem mudar número. Descrição: *Projéteis voam 50% mais rápido. 20% de dano de projétil* (aumento somado, como no PoE) |
| 15 | Focused Ballista | Projétil, Totem | As balistas só atiram quando você atira, 25% mais rápido. | **Passiva**, sem mudar número. Descrição: *Suas balistas só atiram quando você atira, 25% mais rápido, e aparecem 40% mais depressa* |
| 16 | Fork | Projétil | O projétil se divide em dois no primeiro inimigo, com 10% menos dano. | **Suporte**, sem mudar número. Descrição: *O projétil se divide em dois ao acertar o primeiro inimigo, com 10% menos dano* |
| 17 | Greater Chain | Excepcional, Encadear, Projétil | Versão melhorada. | **Descartada**: sem versões Greater (Carlos) |
| 18 | Greater Fork | Excepcional, Projétil | Versão melhorada. | **Descartada**: sem versões Greater (Carlos) |
| 19 | Greater Multiple Projectiles | Projétil | Mais 4 projéteis, com 35% menos dano. | **Descartada**: fica só a Multiple Projectiles (Carlos) |
| 20 | Greater Volley | Projétil | Versão melhorada. | **Descartada**: sem versões Greater (Carlos) |
| 21 | Hypothermia | Gelo | 20% mais dano em inimigo resfriado, e 20% de chance de congelar quem já está resfriado. | **Passiva**, sem mudar número. Descrição: *20% mais dano em inimigos resfriados. 20% de chance de congelar inimigos resfriados*. **Falta criar** resfriar e congelar |
| 22 | Ice Bite | Gelo | 15% de chance de congelar. Matar congelado pode dar carga de frenesi, e cada carga soma dano de gelo. | **Descartada** |
| 23 | Lethal Dose | Excepcional, Caos | Aplica 3 venenos de uma vez em quem não está envenenado, cada um 40% mais fraco. | **Descartada** |
| 24 | Mana Leech | nenhuma | Rouba 2% do dano como Mana. | **Descartada** |
| 25 | Mark On Hit | Marca, Gatilho | Acertar um raro ou único aplica a sua marca sozinha, 30% mais fraca. | **Descartada**: marcas e maldições fora por enquanto (Carlos) |
| 26 | Mirage Archer | Arco, Ataque, Duração | Ao acertar, aparece por 4 s uma miragem que atira por você, com 40% menos dano e bem mais devagar. Só arco. | **Suporte**, sem mudar número, para **pistola e rifle** **[TESTE]**. Descrição: *Ao acertar, surge por 4 segundos uma miragem que anda com você e usa a mesma habilidade, 60% mais devagar. A habilidade dá 40% menos dano* |
| 27 | Multiple Projectiles | Projétil | Mais 2 projéteis, com 15% menos dano. | **Passiva**, sem mudar número. Descrição: *Mais 2 projéteis, com 15% menos dano de projétil* |
| 28 | Pacifism | Excepcional | Os golpes não matam, e podem fazer o inimigo fugir. | **Descartada** |
| 29 | Pierce | Projétil | O projétil atravessa 2 inimigos. | **Passiva**, sem mudar número. Descrição: *Projéteis atravessam 2 inimigos*. **[TESTE]** Ordem do PoE: atravessa, depois divide (Fork), depois pula (Chain) |
| 30 | Point Blank | Projétil, Ataque | O projétil bate mais forte de perto e mais fraco de longe. | **Descartada** |
| 31 | Returning Projectiles | Projétil | O projétil volta para você e acerta de novo na volta, com 70% menos dano. | **Suporte**, volta com **60% menos dano** (buff do Carlos; era 70%). Descrição: *O projétil volta para você, atravessando todos no caminho. Na volta, dá 60% menos dano* |
| 32 | Slower Projectiles | Projétil | Projéteis 20% mais lentos e com 10% mais dano. | **Passiva**, sem mudar número. Descrição: *Projéteis voam 20% mais devagar e dão 10% mais dano* |
| 33 | Swift Affliction | Duração | 25% mais dano com o tempo, durando 25% menos. | **Futuro** (Carlos): rever quando o dano com o tempo existir. Palpite do Claude era passiva |
| 34 | Vicious Projectiles | Projétil, Ataque, Físico, Caos | 30% mais dano físico de projétil, com 10% menos velocidade de ataque. | **Passiva**, com **25%** (nerf do Carlos; era 30%). Descrição: *Ataques de projétil dão 25% mais dano físico, e o veneno e o sangramento deles são 25% mais fortes. Você ataca 10% mais devagar* |
| 35 | Vile Toxins | nenhuma | Veneno 10% mais forte, e cada veneno no alvo faz o golpe dar 5% mais dano, até 5. | **Futuro** (Carlos): rever quando o veneno existir. Palpite do Claude era passiva |
| 36 | Voidstorm | Excepcional, Ataque, Área, Duração, Arco | Tiros que caem do céu também criam uma tempestade do vazio. | **Descartada** |
| 37 | Volley | Projétil | Mais 2 projéteis saindo lado a lado, com 12% menos dano. | **Descartada**: fica só a Multiple Projectiles (Carlos) |
| 38 | Windburst | Ataque, Projétil, Gatilho, Área, Duração, Arco | Depois de andar 10 metros, o próximo acerto solta uma rajada de vento. | **Suporte**, sem mudar número. Descrição: *A cada 10 metros andados, seu próximo ataque que acertar solta redemoinhos que vagam, atravessam inimigos e explodem* |
| 39 | Withering Touch | Caos, Físico, Ataque, Duração | Ganha 10% do dano físico como caos, e 25% de chance de fazer definhar (o alvo recebe mais dano de caos). | **Futuro** (Carlos): rever quando o veneno e o definhar existirem. Palpite do Claude era passiva |

Awakened: Added Cold Damage, Arrow Nova, Chain, Cold Penetration, Enhance, Fork, Greater Multiple Projectiles, Swift Affliction, Vicious Projectiles.

## 3. Int

Números de nível 1.

| Nº | Suporte | Tags | O que faz | Virou |
|---|---|---|---|---|
| 1 | Added Chaos Damage | Caos | Soma um valor fixo de dano de caos ao golpe. | **Futuro**, junto com a Withering Touch (aceito pelo Carlos) |
| 2 | Added Lightning Damage | Raio | Soma um valor fixo de dano de raio ao golpe, com mínimo bem baixo e máximo alto. | **Passiva**, com **15% do dano** (aceito pelo Carlos). Descrição: *Magias ganham 15% do dano como dano de raio extra* |
| 3 | Arcane Surge | Arcano, Magia, Duração | Depois de gastar um pouco de Mana, por 4 s: 14% mais dano de magia, 20% de velocidade de conjuração e 30% de regeneração de Mana. | **Passiva**, sem mudar número. Descrição: *Ao gastar Mana com magias, ganhe um surto por 4 segundos: 14% mais dano de magia, 20% de velocidade de conjuração e 30% de regeneração de Mana*. Começa a valer quando as habilidades gastarem Mana. **[PENDENTE]** quanta Mana (no PoE, 15 no nível 1) |
| 4 | Archmage | Raio, Arcano, Magia | A magia ganha raio igual a 8% da sua Mana, e custa 5% dela a mais. | **Keystone**, guardada para o futuro (Carlos). Combina com a Bateria Arcana e a Mente Sobre o Corpo |
| 5 | Blasphemy | Maldição, Aura | Ver a decisão ao lado. | **Descartada**: marcas e maldições fora por enquanto (Carlos) |
| 6 | Communion | Excepcional, Magia, Invocação, Físico | Magias ganham dano físico por criatura permanente sua. | **Passiva**. Descrição: *Suas magias ganham dano físico para cada criatura permanente sua*. **[PENDENTE]** quanto por criatura |
| 7 | Concentrated Effect | Área | 25% mais dano em área, com área 30% menor. | **Passiva**, sem mudar número, na **mesma ramificação** da Increased Area of Effect (Carlos). Descrição: *25% mais dano em área. Área 30% menor* |
| 8 | Congregation | Excepcional, Invocação | Você pode ter 30% mais criaturas. | **Descartada** |
| 9 | Controlled Destruction | Magia, Crítico | 25% mais dano, com 80% menos chance de crítico. | **Passiva**, sem mudar número. Descrição: *Magias dão 25% mais dano. 80% menos chance de crítico* |
| 10 | Coursing Current | Excepcional, Gelo, Raio | Resfriar também eletrifica, e eletrificar também resfria. Os dois 20% mais fortes. | **Descartada** |
| 11 | Cursed Ground | Área, Duração, Maldição | Ver a decisão ao lado. | **Descartada**: marcas e maldições fora por enquanto (Carlos) |
| 12 | Efficacy | Duração | 15% mais dano com o tempo e 15% mais duração. | **Futuro** (Carlos): decidir junto com a Swift Affliction, quando o dano com o tempo existir |
| 13 | Eldritch Blasphemy | Excepcional, Maldição, Aura | Ver a decisão ao lado. | **Descartada**: marcas e maldições fora por enquanto (Carlos) |
| 14 | Elemental Focus | nenhuma | 20% mais dano elemental, mas não queima, não congela e não eletrifica. | **Passiva**, sem mudar número. Descrição: *20% mais dano elemental. Seus golpes não queimam, não congelam e não eletrificam*. Sugestão do Claude: média do peito do Titã **[TESTE]** |
| 15 | Elemental Penetration | nenhuma | Ignora 14% da resistência aos três elementos. | **Passiva**, com **10%** (nerf do Carlos; era 14%). Descrição: *Seus golpes ignoram 10% das resistências a fogo, gelo e raio dos inimigos* |
| 16 | Elemental Proliferation | Gelo, Fogo, Raio, Área | 20% de chance de queimar, congelar e eletrificar, e o efeito se espalha para os inimigos perto. | **Futuro** (Carlos): rever quando queimar, congelar e eletrificar existirem. Palpite do Claude era suporte |
| 17 | Energy Leech | nenhuma | Rouba 1,5% do dano como Escudo. 15% mais dano com o Escudo cheio. | **Descartada** |
| 18 | Enlighten | Excepcional | Diminui o custo de Mana da habilidade. No nível 1 ainda não faz nada. | **Descartada** |
| 19 | Faster Casting | Magia | 20% de velocidade de conjuração. | **Passiva**, com **25%** (aceito pelo Carlos, igual à Faster Attacks). Descrição: *25% de velocidade de conjuração* |
| 20 | Feeding Frenzy | Invocação, Duração | As criaturas ficam agressivas, e quando acertam dão um bônus de dano e velocidade a todas. | **Suporte**, sem mudar número. Descrição: *As criaturas caçam inimigos sozinhas. Ao acertar, 25% de chance de todas entrarem em frenesi por 4 segundos, batendo mais forte e mais rápido*. **[PENDENTE]** quanto o frenesi dá |
| 21 | Fresh Meat | Crítico, Invocação | Criatura recém-invocada tem muito mais crítico por uns segundos. | **Futuro** (Carlos): decidir com o kit do invocador. Só serve para criatura temporária |
| 22 | Frigid Bond | Gelo, Vínculo, Duração | O vínculo com um aliado congela quem estiver na linha entre vocês. | **Descartada**: sem vínculos (link) e sem selos (brand) no jogo (Carlos) |
| 23 | Frostmage | Excepcional, Gelo, Arcano, Magia | A magia ganha gelo igual a 22% da sua Mana reservada, e custa mais. | **Descartada** |
| 24 | Greater Kinetic Instability | Excepcional, Crítico, Área, Gatilho, Ataque, Duração | Ver a decisão ao lado. | **Descartada**: sem versões Greater (Carlos) |
| 25 | Greater Spell Cascade | Área, Magia, Excepcional | Ver a decisão ao lado. | **Descartada**: sem versões Greater (Carlos) |
| 26 | Greater Spell Echo | Excepcional, Magia, Área | Ver a decisão ao lado. | **Descartada**: sem versões Greater (Carlos) |
| 27 | Greater Unleash | Excepcional, Magia | Ver a decisão ao lado. | **Descartada**: sem versões Greater (Carlos) |
| 28 | Hex Bloom | Maldição | Ver a decisão ao lado. | **Descartada**: marcas e maldições fora por enquanto (Carlos) |
| 29 | Hexpass | Excepcional, Maldição | Ver a decisão ao lado. | **Descartada**: marcas e maldições fora por enquanto (Carlos) |
| 30 | Hextoad | Excepcional, Área, Duração, Maldição, Magia, Caos | Ver a decisão ao lado. | **Descartada**: marcas e maldições fora por enquanto (Carlos) |
| 31 | Hextouch | Maldição, Gatilho | Ver a decisão ao lado. | **Descartada**: marcas e maldições fora por enquanto (Carlos) |
| 32 | Hiveborn | Excepcional, Invocação, Gelo, Magia, Gatilho | Usar uma oferenda solta uma avalanche. | **Descartada**: sem oferendas no jogo |
| 33 | Impending Doom | Maldição, Magia, Área, Caos, Gatilho | Ver a decisão ao lado. | **Descartada**: marcas e maldições fora por enquanto (Carlos) |
| 34 | Increased Area of Effect | Área | Área 30% maior. | **Passiva**, sem mudar número, na **mesma ramificação** da Concentrated Effect (Carlos). Descrição: *Área 30% maior* |
| 35 | Increased Critical Damage | Crítico | O crítico dá 100% a mais de bônus. | **Passiva**. Uma das duas pontas da **ramificação de crítico** (Carlos). Descrição: *+1 de bônus de crítico* (x2 vira x3) |
| 36 | Increased Critical Strikes | Crítico | 2% de chance base de crítico e 60% de chance de crítico. | **Passiva**. A outra ponta da **ramificação de crítico** (Carlos). Descrição: *100% de chance de crítico* somada, que dobra a base da arma: 2,5% vira 5%. Não é crítico garantido. Sem os 2% na base |
| 37 | Innervate | Raio, Duração | 20% de chance de eletrificar. Matar um eletrificado soma raio aos golpes por 8 s. | **Futuro** (Carlos): rever quando eletrificar existir |
| 38 | Intensify | Área, Magia | Conjurar parado acumula: cada pilha dá 12% mais dano e reduz a área. Andar perde as pilhas. | **Descartada** |
| 39 | Invert the Rules | Excepcional | 35% de chance de a resistência elemental do inimigo contar ao contrário. | **Keystone**, guardada para o futuro (Carlos) |
| 40 | Item Rarity | nenhuma | 40% de raridade nos itens de quem ela mata. | **Descartada**: raridade só nos itens |
| 41 | Kinetic Instability | Área, Gatilho, Ataque, Duração | Matar com varinha deixa uma carga que explode depois. | **Suporte**, sem mudar número, para **ataques com varinha** (Carlos), tipo a Kinetic Blast do PoE. Descrição: *Ao matar com um ataque de varinha, deixa uma bolha de energia que explode quando um inimigo chega perto* |
| 42 | Lightning Penetration | Raio | O golpe ignora 20% da resistência a raio. | **Passiva**, com **15%** (nerf do Carlos, igual às de fogo e gelo). Descrição: *Seus golpes ignoram 15% da resistência a raio dos inimigos* |
| 43 | Living Lightning | Raio, Magia, Invocação, Duração, Gatilho | Acertar com raio invoca um raio vivo que ataca por conta própria. | **Suporte**. Descrição: *Ao acertar com dano de raio, surge um raio vivo que ataca os inimigos com choques em cadeia e some. Inimigos não o atacam*. **[PENDENTE]** dano, duração e máximo na tela |
| 44 | Meat Shield | Invocação | As criaturas ficam perto e protegem você: levam 15% menos dano e dão 20% mais em quem está perto. | **Suporte**, sem mudar número. Descrição: *As criaturas ficam perto de você. Recebem 15% menos dano, dão 20% mais dano em inimigos perto de você e têm 20% de chance de provocar* |
| 45 | Minion Damage | Invocação | Criaturas dão 25% mais dano e têm 25% menos Vida. | **Passiva**, sem mudar número, na **ramificação de criatura** (aceito pelo Carlos). Descrição: *Criaturas dão 25% mais dano e têm 25% menos Vida* |
| 46 | Minion Life | Invocação | Criaturas têm 30% mais Vida. | **Passiva**, sem mudar número, na **ramificação de criatura** (aceito pelo Carlos). Descrição: *Criaturas têm 30% mais Vida* |
| 47 | Minion Speed | Movimento, Invocação | Criaturas andam, atacam e conjuram 25% mais rápido. | **Passiva**, sem mudar número, na **ramificação de criatura** (aceito pelo Carlos). Descrição: *Criaturas andam, atacam e conjuram 25% mais rápido* |
| 48 | Overcharge | Raio | 50% de chance de eletrificar, e o efeito é muito mais forte. 25% menos dano. | **Futuro** (Carlos): rever quando eletrificar existir. Palpite do Claude era suporte |
| 49 | Overloaded Intensity | Excepcional, Magia, Crítico | Perder a Intensidade cheia dá crítico forte por 10 s. | **Descartada**: só funciona com a Intensify, que ficou fora |
| 50 | Power Charge On Critical | Crítico | Crítico tem 35% de chance de dar carga de poder, e cada carga dá 4% mais dano. | **Descartada**: sem cargas no jogo |
| 51 | Predator | Invocação, Magia, Duração | Você escolhe um alvo, e todas as criaturas atacam ele com mais dano. | **Descartada** |
| 52 | Sacred Wisps | Ataque, Gatilho, Duração, Magia | Acertar com varinha invoca fogos-fátuos que usam a mesma habilidade, com 60% menos dano. | **Suporte**, sem mudar número, para **ataques com varinha**. Descrição: *Ao acertar, surgem fogos-fátuos em volta de você. Eles usam a mesma habilidade quando você a usa, com 60% menos dano*. **[PENDENTE]** quantos e por quanto tempo |
| 53 | Sacrifice | Caos, Magia | A magia gasta 20% da Vida atual e ganha caos igual a 35% do que gastou. | **Keystone**, guardada para o futuro (Carlos) |
| 54 | Spell Cascade | Área, Magia | A magia de área cai em mais dois lugares, um de cada lado, com 40% menos dano e área 25% menor. | **Suporte**, sem mudar número. Descrição: *A magia de área também cai na frente e atrás do alvo. 40% menos dano. Área 25% menor* |
| 55 | Spell Echo | Magia | A magia se repete mais uma vez, 40% mais rápido. | **Passiva**, sem mudar número, espelho da Multistrike. Descrição: *Suas magias se repetem mais 1 vez. Você conjura 40% mais rápido*. **Lógica (Carlos):** trava o personagem até a repetição sair |
| 56 | Summon Phantasm | Invocação | Matar tem 50% de chance de invocar um fantasma que atira, até 5. | **Suporte**, sem mudar número. Descrição: *Ao matar, 50% de chance de surgir um fantasma que atira e atravessa inimigos por 15 segundos. Máximo de 5. Contra raros e chefes, 20% de chance ao acertar* |
| 57 | Swiftbrand | Selo | Selos ativam 30% mais rápido e duram bem menos. | **Descartada**: sem vínculos (link) e sem selos (brand) no jogo (Carlos) |
| 58 | Unleash | Magia | Enquanto não conjura, guarda cargas. A próxima magia sai repetida até 3 vezes, com 45% menos dano nas cópias. | **Suporte**, sem mudar número. Descrição: *Enquanto não é usada, a magia guarda um selo a cada 0,9 segundo, até 3. Ao conjurar, ela se repete uma vez por selo, com 45% menos dano nas cópias*. **Diferente do PoE, combina com a Spell Echo** (Carlos): a repetição solta tudo de novo, "tipo 6 de uma vez". O preço: o personagem fica **muito tempo parado**. **[PENDENTE]** com 3 selos seriam 8 magias, com 2 seriam 6 |

Awakened: Added Chaos Damage, Added Lightning Damage, Blasphemy, Controlled Destruction, Elemental Focus, Enlighten, Hextouch, Increased Area of Effect, Lightning Penetration, Minion Damage, Spell Cascade, Spell Echo, Unleash.

## 4. For e Dex

Números de nível 1.

| Nº | Suporte | Tags | O que faz | Virou |
|---|---|---|---|---|
| 1 | Additional Accuracy | Ataque | +74 de precisão nos ataques. | **Descartada**: não existe precisão no jogo |
| 2 | Ballista Totem | Arco, Projétil, Totem | Um totem de balista usa o ataque de arco ou varinha por você, com menos dano e metade da velocidade. Dá para ter mais 2. | **Suporte**, sem mudar número, para **pistola e rifle** **[TESTE]** (não temos arco). Descrição: *Uma balista usa o ataque por você durante 8 segundos, com 36% menos dano e metade da velocidade. Você pode ter mais 2 balistas*. Usa o mesmo totem da Earthbreaker |
| 3 | Bloodsoaked Banner | Excepcional, Físico, Duração | O estandarte aplica sangue corrompido em volta e custa Vida. | **Descartada**. Se um dia tiver estandarte, ele será uma **aura**, com passivas próprias (Carlos) |
| 4 | Close Combat | Corpo a corpo, Ataque, Duração | 25% mais dano em inimigo colado, diminuindo com a distância. Acelera habilidades de avançar por 2 s. Só machado e espada. | **Passiva**, 25%, sem a parte de movimento (Carlos). Para **espada**. Descrição: *Ataques corpo a corpo com espada dão até 25% mais dano quanto mais perto o inimigo estiver* |
| 5 | Expert Retaliation | Revide | Habilidades de revide recarregam 40% mais rápido e ficam disponíveis por mais tempo. | **Descartada** |
| 6 | Greater Multistrike | Excepcional, Ataque, Corpo a corpo | O golpe se repete mais 3 vezes, cada uma mais forte que a anterior. | **Descartada**: sem versões Greater (Carlos) |
| 7 | Impale | Ataque, Físico | 60% de chance de empalar: guarda parte do dano físico do golpe e devolve nos próximos golpes. | **Descartada** da árvore. Guardada: talvez vire um **personagem próprio** (Carlos) |
| 8 | Momentum | Ataque, Duração | Atacar parado acumula até 3 pilhas de 15% de velocidade de ataque. Ao andar, elas viram velocidade de movimento. | **Descartada** |
| 9 | Multistrike | Ataque, Corpo a corpo | O golpe se repete mais 2 vezes em inimigos aleatórios: 35% mais velocidade, 30% menos dano, e as repetições ganham 22% e 44%. | **Passiva** (Carlos, gosta dela), sem mudar número. Descrição: *Seus ataques corpo a corpo se repetem mais 2 vezes em inimigos próximos. Você ataca 35% mais rápido e dá 30% menos dano. As repetições dão 22% e 44% mais dano*. **Lógica (Carlos):** andando só fica mais rápida; parado, repete; os 30% a menos valem em todos os golpes |
| 10 | Rupture | Ataque, Físico, Crítico | Crítico que faz sangrar também rompe: o sangramento dói 20% mais e corre 25% mais rápido. | **Descartada** |
| 11 | Sadism | nenhuma | Efeitos de dano com o tempo correm 60% mais rápido, mas duram 70% menos. | **Descartada** |

Awakened: Multistrike.

## 5. For e Int

Números de nível 1.

| Nº | Suporte | Tags | O que faz | Virou |
|---|---|---|---|---|
| 1 | Annihilation | Excepcional, Área | Quem você mata tem 25% de chance de explodir, com dano igual a 10% da Vida dele, num elemento sorteado. | **Descartada** |
| 2 | Blessed Call | Grito, Duração | O grito de guerra cria chão consagrado. | **Descartada**: depende de grito de guerra |
| 3 | Burning Damage | Fogo | 20% mais dano de queimadura. | **Futuro** (Carlos): rever com os efeitos dos elementos, quando queimar existir |
| 4 | Cast on Melee Kill | Corpo a corpo, Ataque, Magia, Gatilho | Matar com golpe corpo a corpo solta uma magia sozinha. | **Futuro** (Carlos): a família "solta sozinha" volta junta |
| 5 | Cast when Damage Taken | Magia, Gatilho | Depois de receber certo dano, solta uma magia sozinha, com 65% menos dano. | **Futuro** (Carlos): a família "solta sozinha" volta junta |
| 6 | Cold to Fire | Gelo, Fogo | Metade do dano de gelo vira fogo, e ainda ganha 10% do gelo como fogo extra. | **Futuro** (Carlos) |
| 7 | Combustion | Fogo | 25% de chance de queimar, 10% mais dano de fogo, e quem queima perde 10% de resistência a fogo. | **Futuro** (Carlos): rever com os efeitos dos elementos, quando queimar existir |
| 8 | Cruelty | Duração | 15% mais dano no golpe, e o golpe deixa o seu dano com o tempo mais forte por 4 s. | **Futuro** (Carlos): rever quando o dano com o tempo existir |
| 9 | Divine Blessing | Aura, Duração, Bênção | A aura não reserva nada e fica ligada só por um tempo, gastando Mana. | **Descartada**: aura não tem encaixe de suporte (Carlos) |
| 10 | Divine Sentinel | Excepcional, Área, Invocação | As sentinelas invocadas vêm com uma aura sorteada. | **Descartada** |
| 11 | Elemental Army | Invocação | Criaturas têm 19% de resistência elemental, dão 10% mais dano elemental e enfraquecem a resistência de quem acertam. | **Passiva**, sem mudar número, na **ramificação de criatura** (aceito pelo Carlos). Descrição: *Criaturas têm 19% de resistência elemental, dão 10% mais dano elemental e reduzem a resistência elemental de quem acertam*. **[PENDENTE]** quanto reduzem |
| 12 | Elemental Damage with Attacks | Ataque | Ataques dão 20% mais dano elemental. | **Suporte**, sem mudar número (Carlos). Descrição: *Ataques dão 20% mais dano elemental*. É uma exceção à regra de suporte não ser número simples |
| 13 | Excommunicate | Raio, Fogo, Físico, Corpo a corpo, Ataque, Duração | Ataques corpo a corpo ganham 8% do físico como raio e 7% como fogo. | **Descartada** |
| 14 | Exemplar | Crítico, Invocação | Cada crítico seu deixa as criaturas com mais crítico. | **Descartada** |
| 15 | Flamewood | Totem, Magia, Área, Fogo, Projétil, Gatilho | Totem que apanha revida com um raio de fogo. | **Descartada** |
| 16 | Generosity | Aura | A aura fica 20% mais forte nos aliados, mas não vale para você. | **Descartada**: aura não tem encaixe de suporte (Carlos) |
| 17 | Guardian's Blessing | Aura, Bênção, Invocação | A aura não reserva nada enquanto uma criatura sua estiver viva, mas machuca ela e fica 30% mais fraca. | **Descartada**: aura não tem encaixe de suporte (Carlos) |
| 18 | Hallow | Físico, Fogo, Corpo a corpo, Ataque | Golpe corpo a corpo deixa chama sagrada no inimigo por 6 s: o próximo ataque de um aliado nele ganha fogo extra. Não vale para você. | **Descartada** |
| 19 | Ignite Proliferation | Fogo, Área | A queimadura se espalha para os inimigos perto e dá 15% mais dano. | **Futuro** (Carlos): rever com os efeitos dos elementos, quando queimar existir |
| 20 | Immolate | Fogo | Soma dano de fogo contra quem está queimando. | **Futuro** (Carlos): rever com os efeitos dos elementos, quando queimar existir |
| 21 | Infernal Legion | Fogo, Área, Invocação | As criaturas pegam fogo: queimam quem está perto e perdem Vida aos poucos. | **Suporte** (aceito pelo Carlos). Descrição: *As criaturas pegam fogo: causam dano de fogo em volta e perdem Vida aos poucos*. **[PENDENTE]** números |
| 22 | Inspiration | Crítico | A habilidade custa 25% menos Mana. Gastar Mana acumula dano elemental e crítico. | **Suporte**, só a parte do custo (Carlos), sem cargas. Descrição: *A habilidade custa 25% menos Mana*. Começa a valer quando as habilidades gastarem Mana |
| 23 | Multiple Totems | Totem | Você pode ter mais 2 totens, e eles dão 40% menos dano. | **Passiva**, sem mudar número (aceito pelo Carlos). Descrição: *Você pode ter mais 2 totens. Totens dão 40% menos dano*. Vale para os três tipos |
| 24 | Physical to Lightning | Raio, Físico | Metade do dano físico vira raio, e ainda ganha 10% do físico como raio extra. | **Futuro** (Carlos): decidir junto com a Cold to Fire, a família de troca de elemento |
| 25 | Scornful Herald | Excepcional, Crítico, Arauto | O arauto perde o bônus, mas ganha 8% de chance base de crítico. | **Descartada**: arauto é aura, e aura não tem encaixe |
| 26 | Spell Totem | Magia, Totem | Um totem conjura a magia por você, com 55% menos dano e 40% mais devagar. | **Suporte**, sem mudar número (aceito pelo Carlos). Descrição: *Um totem conjura a magia por você durante 8 segundos, com 55% menos dano e 40% mais devagar*. Usa o mesmo totem da Earthbreaker e da Ballista |
| 27 | Spellblade | Magia | Magias ganham 40% do dano da sua arma corpo a corpo de uma mão. | **Keystone**, guardada para o futuro, com **50%** (buff do Carlos; era 40%) |
| 28 | Transfusion | Excepcional, Magia, Invocação | A magia custa Vida, e a Vida gasta dá cargas às criaturas. | **Descartada**: sem cargas no jogo |
| 29 | Vaal Sacrifice | Excepcional, Magia, Vaal | Repete uma magia Vaal gastando toda a Vida e todo o Escudo. | **Descartada**: sem Vaal no jogo (Carlos) |
| 30 | Vaal Temptation | Excepcional, Vaal | Habilidade Vaal cobra Vida no lugar da espera. | **Descartada**: sem Vaal no jogo (Carlos) |

Awakened: Burning Damage, Elemental Damage with Attacks, Generosity.

## 6. Dex e Int

Números de nível 1.

| Nº | Suporte | Tags | O que faz | Virou |
|---|---|---|---|---|
| 1 | Blastchain Mine | Mina | Ver a decisão ao lado. | **Descartada**: armadilhas e minas só num futuro muito distante (Carlos) |
| 2 | Block Chance Reduction | Duração | O inimigo bloqueia 10% menos. | **Descartada** |
| 3 | Bonechill | Gelo | Resfriar fica 25% mais forte, e o resfriado também recebe mais dano de gelo. | **Futuro** (Carlos): rever com os efeitos dos elementos e o dano com o tempo |
| 4 | Cast On Critical Strike | Crítico, Magia, Gatilho | Dar crítico com um ataque solta uma magia sozinha. | **Futuro** (Carlos): a família "solta sozinha" volta junta |
| 5 | Cast on Death | Magia, Gatilho | Ao morrer, solta uma magia sozinha. | **Futuro** (Carlos): a família "solta sozinha" volta junta |
| 6 | Cast on Ward Break | Excepcional, Magia, Gatilho | Quando a proteção Ward quebra, solta uma magia. | **Descartada**: não temos Ward |
| 7 | Cast when Stunned | Magia, Gatilho | Ao ser atordoado, solta uma magia. | **Descartada**: sem atordoamento no jogo |
| 8 | Cast while Channelling | Canalização, Magia, Gatilho | Canalizando, solta outra magia de tempos em tempos. | **Futuro** (Carlos): a família "solta sozinha" volta junta |
| 9 | Chance to Flee | nenhuma | 25% de chance de o inimigo fugir. | **Descartada** |
| 10 | Charged Mines | Crítico, Mina | Ver a decisão ao lado. | **Descartada**: armadilhas e minas só num futuro muito distante (Carlos) |
| 11 | Charged Traps | Crítico, Armadilha | Ver a decisão ao lado. | **Descartada**: armadilhas e minas só num futuro muito distante (Carlos) |
| 12 | Cluster Traps | Armadilha | Ver a decisão ao lado. | **Descartada**: armadilhas e minas só num futuro muito distante (Carlos) |
| 13 | Companionship | Excepcional, Invocação | Com uma criatura só, ela leva 24% menos dano e recebe 15% do seu dano no seu lugar. | **Descartada** |
| 14 | Cooldown Recovery | Excepcional | 30% de velocidade de recarga. | **Descartada** |
| 15 | Deadly Ailments | nenhuma | 30% mais dano de sangramento, veneno e queimadura, com 80% menos dano no golpe. | **Futuro** (Carlos): rever com os efeitos dos elementos e o dano com o tempo |
| 16 | Decay | Caos | O golpe deixa dano de caos por 10 s. | **Futuro** (Carlos): rever com os efeitos dos elementos e o dano com o tempo |
| 17 | Devour | nenhuma | Matar come o corpo e recupera 24 de Vida e 10 de Mana. | **Descartada** |
| 18 | Focused Channelling | Canalização, Magia | Magia canalizada ganha 9% mais dano por segundo, até 60%, e fica mais cara. | **Futuro** (Carlos): rever quando existir habilidade de canalizar |
| 19 | Foulgrasp | Excepcional, Selo, Área, Magia, Raio, Gatilho | Ver a decisão ao lado. | **Descartada**: sem vínculos (link) e sem selos (brand) no jogo (Carlos) |
| 20 | Gluttony | Excepcional, Projétil, Magia, Duração | A cada 10 magias de projétil, por 4 s elas soltam mais 5 projéteis em círculo. | **Suporte**, sem mudar número. Descrição: *A cada 10 magias de projétil, por 4 segundos elas soltam mais 5 projéteis em círculo* |
| 21 | Greater Devour | Excepcional | Ver a decisão ao lado. | **Descartada**: sem versões Greater (Carlos) |
| 22 | High-Impact Mine | Mina, Área, Aura | Ver a decisão ao lado. | **Descartada**: armadilhas e minas só num futuro muito distante (Carlos) |
| 23 | Infused Channelling | Canalização | Canalizando, 20% mais dano e 12% menos dano recebido. | **Futuro** (Carlos): rever quando existir habilidade de canalizar |
| 24 | Invention | Excepcional, Armadilha, Mina | Ver a decisão ao lado. | **Descartada**: armadilhas e minas só num futuro muito distante (Carlos) |
| 25 | Locus Mine | Arco, Ataque, Projétil, Mina | Ver a decisão ao lado. | **Descartada**: armadilhas e minas só num futuro muito distante (Carlos) |
| 26 | Machinations | Excepcional, Físico, Caos | Ganha 6% do dano físico como caos por Keystone que você tem, e a habilidade fica 10% mais cara por Keystone. | **Descartada**: a ideia das Keystones não é acumular, é mudar a gameplay (Carlos) |
| 27 | Manaforged Arrows | Arco, Gatilho | Gastar Mana com outros ataques de arco dispara esta habilidade sozinha, com 40% menos dano. | **Descartada** |
| 28 | Minefield | Mina | Ver a decisão ao lado. | **Descartada**: armadilhas e minas só num futuro muito distante (Carlos) |
| 29 | Multiple Traps | Armadilha | Ver a decisão ao lado. | **Descartada**: armadilhas e minas só num futuro muito distante (Carlos) |
| 30 | Nightblade | Ataque, Crítico | Crítico com faca deixa você esquivo, o que aumenta a chance e o dano de crítico. | **Descartada** |
| 31 | Pinpoint | Projétil, Magia | Mais 3 projéteis de magia. Conjurar parado troca projétil por dano. | **Descartada**: usa a Intensidade, que ficou fora com a Intensify |
| 32 | Prismatic Burst | Magia, Área, Fogo, Gelo, Raio, Prismático, Gatilho | O ataque solta uma explosão de um elemento sorteado. | **Suporte**. Descrição: *Ao acertar com um ataque, solta uma explosão de um elemento sorteado. Mais FOR puxa fogo, mais DES puxa gelo, mais INT puxa raio*. **[PENDENTE]** dano e recarga |
| 33 | Second Wind | nenhuma | A habilidade com recarga ganha mais 1 uso guardado, mas recarrega 24% mais devagar. | **Keystone**, guardada (Carlos) |
| 34 | Swift Assembly | Armadilha, Mina | Ver a decisão ao lado. | **Descartada**: armadilhas e minas só num futuro muito distante (Carlos) |
| 35 | Trap | Armadilha | Ver a decisão ao lado. | **Descartada**: armadilhas e minas só num futuro muito distante (Carlos) |
| 36 | Trap and Mine Damage | Armadilha, Mina | Ver a decisão ao lado. | **Descartada**: armadilhas e minas só num futuro muito distante (Carlos) |
| 37 | Trinity | nenhuma | Alternar fogo, gelo e raio acumula ressonância: até 30% mais dano elemental e penetração. | **Keystone**, guardada (Carlos): para a build que bate com os 3 elementos |
| 38 | Unbound Ailments | nenhuma | Efeitos duram 35% mais, e são mais fortes. | **Futuro** (Carlos): rever com os efeitos dos elementos e o dano com o tempo |
| 39 | Unholy Trinity | Excepcional, Físico, Caos, Raio | Como a Trinity, com raio, físico e caos. | **Descartada** |
| 40 | Void Manipulation | Caos | 20% mais dano de caos, mas não causa dano elemental. | **Passiva**, sem mudar número. Descrição: *20% mais dano de caos. Você não causa dano elemental* |

Awakened: Cast On Critical Strike, Cast While Channelling, Deadly Ailments, Unbound Ailments, Void Manipulation.

## Fora dos seis grupos

- **Eclipse** pede os três atributos.
- Sem atributo nenhum: Constriction, Destitution, Diminishment, Disempower, Encumbrance, Impotence, Lethargy, Mediocrity, Nullification, Penance, Poverty, Taxation.
