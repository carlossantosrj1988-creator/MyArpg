# 7. História

> **Contém o segredo do jogo.** Nada dentro do jogo pode entregar isso antes do Game Over: nem menu, nem telas, nem nomes, nem textos de item ou de fase.

## O segredo

- **[DECIDIDO]** O personagem é, na verdade, uma **criança que foi dormir e está sonhando**.
- **[DECIDIDO]** O **Game Over** é a criança acordando. É só ali que o jogador descobre.
- **[DECIDIDO]** Nada no jogo entrega. Literalmente nada.
- **[DECIDIDO]** Quem zera a fase 40 sem ter dado Game Over **não descobre** o segredo. É justo. O jogo continua nos outros modos, com outras dificuldades, até o Infinito.

## As cenas do Game Over

- **[DECIDIDO]** (0.85) Primeiro a cena, e só depois o letreiro GAME OVER. Vão existir **várias** cenas; por enquanto só uma.
- **1. O quarto** (do Carlos): de manhã, a criança acorda, senta na cama e se espreguiça. Aí cai o GAME OVER.
- **[TESTE]** O que o Claude pôs no quarto, para quem jogou reconhecer: boneco do Combatente e do Inchado na prateleira, desenhos da fogueira e da luta na parede, espada de pau, pistola d'água, a caixa de brinquedos igual ao baú e a coberta vermelha como a capa.
- Onde está: `src/title/endings.js` (criar a cena e pôr em `ENDINGS`) e `src/title/GameOverScreen.js`. Nenhum texto do jogo antes disso pode dar pista.

## O que ela está sonhando

- **[DECIDIDO]** Os personagens viajam entre planos (ideia dos planeswalkers de Magic). Por isso são vários.
- **[DECIDIDO]** Cada fase é um plano em que ele entrou por acaso e está causando alvoroço.
- **[DECIDIDO]** A história vai dando a entender que ele só faz merda nos planos, como uma criança jogando GTA.
- **[DECIDIDO]** Tom de Rick and Morty e Smiling Friends.
- **[TESTE]** Os monstros moram ali e estão se defendendo. O boss é o guardião do lugar.
- **[TESTE]** Os viajantes se chamam **Errantes** (ver `12-cenarios-e-visual.md`).

## Começa sério e perde o sentido

- **[DECIDIDO]** O jogo pode começar sério, com sinais de que tem algo errado, e vai ficando cômico. A cada fase faz menos sentido, porque tudo se passa na cabeça de uma criança.
- **[DECIDIDO]** A mistura existe desde o começo: personagem medieval com futurista, mago com arma a laser, monstro de área antiga que dropa uma pistola.
- **[TESTE]** No começo ninguém comenta o que é estranho. Mais para a frente, o próprio jogo zoa com isso.

| Fases | Clima **[TESTE]** |
|---|---|
| 1 a 10 | sério, sombrio, "sou o herói" |
| 11 a 20 | tem algo estranho |
| 21 a 30 | cômico, você é o problema |
| 31 a 39 | nada faz sentido |
| 40 | silêncio (não revela o segredo) |

## O jogo continua ARPG

- **[DECIDIDO]** A loucura fica na história e no visual. Build, drop, craft e risco continuam sérios.
- Nenhuma piada pode atrapalhar a luta ou esconder o que um item faz.

## Onde a história aparece

- **[DECIDIDO]** Textos bem curtos, sem cenas. Só para quem quiser ler.
- **[DECIDIDO]** Nos itens (uma descrição que conta um pedaço da história) e nas fases (o contexto do que tem naquela área).
- **[DECIDIDO]** A cada área, os textos ficam mais estranhos.

## Eles sabem que você existe

- **[DECIDIDO]** Nas fases mais difíceis, o povo do lugar já sabe da sua existência e se preparou. Por isso é mais difícil. E mesmo assim não dá para eles, como no episódio do vinho de Rick and Morty.
- **Normal:** a primeira visita. **Difícil:** passou muito tempo lá, e eles se armaram. **Com Pedra [TESTE]:** passou mais tempo ainda.
- É o mesmo mapa e os mesmos monstros: muda o texto e o nível.

## Orvalho, o primeiro lugar aprovado

**[DECIDIDO]** O Carlos aprovou a ideia e gargalhou. Este é o modelo de tom para as outras fases.

| Versão | Texto |
|---|---|
| Normal | "Vila de Orvalho. Povo simples. Produz queijo." |
| Difícil | "Fortaleza de Orvalho. Há 312 anos não produz queijo. Só armas. Eles lembram." |
| Pedra T5 | "Império de Orvalho. As crianças aprendem seu rosto na escola. Tem prova." |
| Pedra T12 | "Orvalho. O queijo foi proibido por lei. Ninguém lembra o motivo. Todos choram." |
| Pedra T20 | "Eles conseguiram. 4.000 anos. A arma perfeita. Ela funciona com queijo." |

**Queijo de Orvalho** (amuleto único): "O último. Ele tava guardando pro casamento da filha."

- **[PENDENTE]** Em qual fase fica Orvalho e o que o amuleto faz.

## Texto do modo O Infinito

**[DECIDIDO]** "Ninguém sabe onde termina. Quem descobriu não voltou pra contar."

## Ideias soltas do Claude, sem resposta

- Mostrar um pedaço diferente do quarto a cada Game Over: um boneco igual ao personagem, um pôster do boss, um robô de brinquedo.
- Continue como "só mais cinco minutinhos". O baú da base como a caixa de brinquedos. Só aparecem depois da revelação.

## Falta decidir

- **[PENDENTE]** O texto ou a tela de quem zera a fase 40, sem entregar o segredo.
- **[PENDENTE]** Se as fases são "contratos", como no Heist do PoE, ou só lugares onde ele caiu.

## Itens fora de contexto

- **[DECIDIDO]** Ideia do Carlos: cada tier de item (níveis 1, 11, 31, 51 e 71) tem pelo menos um item que destoa do mundo: um brinquedo, ou algo real que a criança lembra.
- **[DECIDIDO]** Vale para **todos os tipos de item** (armas, armaduras, anéis, amuletos, cintos, escudos). A tabela abaixo é só o começo; falta fazer o resto.
- O texto do item trata aquilo como normal. Nunca explica, porque nada no jogo revela a história.
- **[TESTE]** Proposta do Claude, a trocar por bases que já existem:

| Nível | Item | Tipo | Texto |
|---:|---|---|---|
| 1 | Graveto (já existe) | Varinha | "Já foi espada, cavalo e foguete. Hoje é varinha." |
| 11 | Panela da Vó | Elmo | "Ainda cheira a feijão." |
| 31 | Pistola de Água | Pistola | "Ninguém sabe o que tem dentro. Água não é." |
| 51 | Controle Remoto (aprovado) | Cetro | "Falta a tampinha da pilha. Funciona mesmo assim." |
| 71 | Cobertor | Peitoral | "Nada passa por ele. Todo mundo sabe disso." |
