# Referência visual — Árvore de Passivas do Path of Exile 2

> **Uso interno de design:** esta página guarda uma referência visual e estrutural para orientar a criação da nossa árvore. A imagem abaixo permanece hospedada no site que publicou o guia; este arquivo mantém o acesso direto e o crédito da fonte. Não é um asset do jogo nem deve ser incorporada como arte final.

![Árvore completa de passivas do Path of Exile 2, com seis pontos iniciais e Keystones destacados](https://onlyfarms.gg/guides/app/uploads/2026/12/poe2-passive-tree-1-0-map-planner.webp)

**Fonte da imagem:** [Onlyfarms — Path of Exile 2 Passive Tree Guide for 1.0](https://onlyfarms.gg/guides/path-of-exile-2-passive-tree-guide/) (imagem com destaques e anotações do guia; arte da árvore creditada a Grinding Gear Games).

**Planner oficial:** https://pathofexile2.com/game/passive-skill-tree

## O que observar nesta referência

- Composição radial ampla, com o núcleo no centro.
- Seis direções iniciais distribuídas ao redor do núcleo.
- Linhas principais longas e ramificações laterais.
- Grupos de nós pequenos que convergem para nós maiores.
- Caminhos alternativos, bifurcações e reconexões.
- Leitura da árvore em diferentes níveis de zoom.

## Adaptação aprovada para MyArpg

A referência orienta a geometria e a leitura visual, não o conteúdo nem a cópia literal da arte.

- Nosso núcleo terá retrato substituível do personagem e nós da ascendência dentro do círculo.
- Todos os personagens terão as mesmas seis saídas iniciais: cima INT; cima-direita INT+DES; baixo-direita DES; baixo FOR+DES; baixo-esquerda FOR; cima-esquerda INT+FOR.
- Cada direção terá uma saída inicial, mas **não existe quantidade fixa de nós por caminho**. A árvore cresce de forma orgânica conforme as ramificações e reconexões.
- A estrutura inicial será menor que a árvore de PoE2, mas preparada para expansão.
- As ramificações podem ter quantidades diferentes de nós pequenos antes de chegar a um nó médio; não há molde obrigatório de 2, 3 ou 4 nós.
- Rotas alternativas podem convergir para o mesmo nó médio, inclusive com comprimentos diferentes.
- Rotas alternativas para o mesmo nó médio podem trocar custo em pontos por força dos bônus intermediários: caminho curto/fraco ou caminho longo/forte.
- A fronteira entre a região genérica e os bônus fixos por atributo deve ficar visualmente delimitada.
- Os conteúdos dos nós serão nossos; esta imagem serve apenas como referência de organização, escala, densidade, conexões e hierarquia visual.

## Correção de regras — 29/12/2026\n\nEste documento deve ser lido junto de [PASSIVE_TREE_STUDY.md](PASSIVE_TREE_STUDY.md), que registra as regras geométricas detalhadas e a auditoria do protótipo. As regras detalhadas mais recentes do usuário prevalecem sobre qualquer exemplo genérico deste arquivo. Em particular: não ramificar nos dois primeiros nodos básicos de cada caminho; o nodo 7 liga INT 2 a INT+DES 5; e a ligação superior longa deve passar por dois nodos pequenos intermediários.\n\n## Limitação do arquivo

A integração GitHub disponível nesta etapa grava arquivos de texto e não oferece envio direto de bytes binários para anexar a imagem WebP ao repositório. Por isso, esta página incorpora a imagem pela URL original, em vez de criar uma cópia local. Se a URL externa mudar ou sair do ar, o embed poderá deixar de aparecer.


## Atualização estrutural — 29/12/2026

A revisão posterior separou explicitamente a rede principal dos galhos:

- A rede que atravessa a árvore é uma malha contínua de **nodos de atributos conectados entre si**.
- Nodos pequenos e médios não devem substituir essa malha nem formar a rede global.
- Ramificações saem principalmente de atributos; os pequenos são o custo de percurso e o médio costuma ser o destino terminal.
- A maioria dos médios é terminal. Convergências, pontes entre atributos e médios intermediários existem, mas são exceções.
- Galhos podem oferecer rotas alternativas de 2/1, 2/2, 3/2, 3/3 ou 4 pequenos, conforme a distância e a recompensa.
- Uma mesma origem pode gerar 2 ou 3 galhos diferentes; galhos existentes também podem gerar ramificações secundárias.
- Em regiões periféricas podem existir percursos mais longos, inclusive quatro pequenos até um médio.

A distribuição exata não deve seguir uma proporção rígida. A referência deve orientar a leitura e a hierarquia, enquanto a geometria deve manter variedade e conectividade verificável.
