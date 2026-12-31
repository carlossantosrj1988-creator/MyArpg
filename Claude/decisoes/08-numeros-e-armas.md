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

**[TESTE]** Um caminho até 2.000 de Vida: (50 base + 99 de nível + 99 de FOR + 480 de itens) × 2,75. Uma build comum ficaria perto de 700.

## Conta do DPS

**[TESTE]** Lógica do PoE, mostrada ao Carlos:

1. **Dano base:** ataque usa a arma; magia usa a própria habilidade.
2. **+ Flat.**
3. **× Increased:** todos os "+%" somam entre si.
4. **× More:** cada um multiplica separado.
5. **× Crítico:** chance da arma, batendo 150%.

`DPS = golpe × velocidade × acertos no mesmo alvo (overlap)`. Sem teto.

Armas de 1 mão da mesma base têm o mesmo DPS e mudam o jeito (forte e lenta, fraca e rápida). As de 2 mãos têm 1,5x.

## Tipos de arma

**[TESTE]** Lista do Claude, aguardando o ok do Carlos. São 8 tipos × 5 bases.

| Tipo | Mãos | Jeito | Bases, da 1 à 5 |
|---|---:|---|---|
| Espada | 1 | equilíbrio | Espada Enferrujada, Espada de Cavaleiro, Lâmina Serrilhada, Katana Elétrica, Sabre de Plasma |
| Machado | 1 | dano alto, lento | Machado de Lenha, Machado de Guerra, Machado de Bombeiro, Motosserra, Machado de Plasma |
| Maça | 1 | atordoar | Porrete, Maça de Espinhos, Chave Inglesa, Martelo Hidráulico, Martelo Gravitacional |
| Adaga | 1 | crítico | Faca de Cozinha, Punhal, Faca Tática, Bisturi a Laser, Lâmina Fantasma |
| Varinha | 1 | dano de magia | Graveto, Varinha de Osso, Antena, Caneta Laser, Varinha Quântica |
| Pistola | 1 | velocidade | Garrucha, Revólver, Pistola de Pregos, Pistola de Choque, Pistola a Laser |
| Cajado | 2 | magia forte | Cabo de Vassoura, Cajado de Druida, Poste de Luz, Bobina de Tesla, Cajado de Antimatéria |
| Rifle | 2 | alcance e dano | Espingarda, Rifle de Caça, Rifle de Assalto, Canhão Elétrico, Rifle a Laser |

Não usar nome de brinquedo ou de quarto de criança, para não entregar o segredo da história.

## Famílias de armadura

**[TESTE]** FOR (Defesa), DES (Evasão), INT (Escudo), FOR+DES, FOR+INT e DES+INT.

## Nova ordem do plano

**[DECIDIDO]** Itens → defesas no combate → modo Fase junto com a história de cada lugar.
