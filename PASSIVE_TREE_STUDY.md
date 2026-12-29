# Estudo e validação da árvore passiva — MyArpg

**Estado:** em revisão iterativa  
**Base visual:** `passive-tree-editor.html`  
**Referência externa:** [PoE2 Skill Tree Planner — versão 1.0.1](https://www.poe2.dev/skill-tree) · [site oficial do jogo](https://pathofexile2.com/game/passive-skill-tree)  
**Imagem de referência:** [árvore completa do PoE2](https://note.com/fre_d_/n/ncb7bb6cf8800), incorporada no painel do editor. O planner consultado informa usar a árvore 1.0.1, derivada da exportação oficial da GGG de 23/12/2026.

> Este documento acompanha a tela de teste. A referência do PoE2 orienta composição, densidade, hierarquia visual e leitura das conexões. Não copiar arte, textos, ícones ou conteúdo dos nodos.

## 1. O que estamos buscando

Uma árvore radial ampla, com o núcleo no centro e seis direções iniciais. Os caminhos devem se espalhar pelo espaço de maneira orgânica, com linhas curvas, ramificações, alternativas e reconexões. A árvore precisa parecer uma rede de passivas construída em torno de grupos e rotas, e não seis fileiras isoladas com alguns ramos decorativos.

A tela é um editor 2D independente do jogo. Cada nodo e cada ligação é um elemento vetorial individual, editável e verificável.

## 2. Referência visual: o que observar no PoE2

- Distribuição radial em grande escala, com áreas de maior e menor densidade.
- Grupos de passivas ligados por caminhos legíveis.
- Nodos de tamanhos/hierarquias diferentes, com destaque para nodos maiores.
- Rotas que se dividem e voltam a se encontrar.
- Linhas que chegam ao centro dos nodos e formam uma rede contínua.
- Leitura em diferentes escalas: visão geral e aproximação para inspecionar uma ligação.
- Espaço negativo suficiente para distinguir rotas próximas, sem deixar a árvore excessivamente vazia.

O PoE2 real é muito maior e mais denso. Nesta etapa, a comparação é de linguagem geométrica e conectividade, não de quantidade total de nodos.

## 3. Nosso conceito de conexões aprovado

### Núcleo e seis saídas

1. Cima: INT.
2. Cima-direita: INT + DES.
3. Baixo-direita: DES.
4. Baixo: FOR + DES.
5. Baixo-esquerda: FOR.
6. Cima-esquerda: INT + FOR.

O núcleo reserva espaço para o retrato do personagem.

### Caminho INT

- Nodos 1, 2 e 3 em linha vertical, conectados em sequência.
- O caminho principal continua subindo depois do nodo 3.
- A partir do nodo 3 existe uma ramificação: linha → pequeno → pequeno → médio.
- A ramificação não substitui a continuação do caminho principal.

### Caminho INT + DES e ligações entre caminhos

- Nodos 4, 5 e 6 seguem para nordeste em sequência.
- O nodo 7 é um pequeno intermediário da conexão entre INT 2 e INT+DES 5: INT 2 → nodo 7 → INT+DES 5.
- Uma conexão superior mais longa liga a região acima de INT 3 a um nodo mais alto de INT+DES, passando por dois nodos pequenos intermediários.
- As conexões precisam representar uma sequência real de nodos: linha → nodo → linha → nodo, não apenas linhas que parecem tocar.

### Ramificações e convergências

- Não ramificar nos dois primeiros nodos básicos de cada caminho principal.
- Depois deles, ramificações podem sair de nodos principais ou de nodos intermediários de ligação.
- Rotas diferentes podem convergir para o mesmo nodo médio.
- Podem existir alternativas curtas com nodos pequenos mais fracos e alternativas longas com mais nodos pequenos antes do mesmo nodo médio.
- A geometria pode usar curvas, espirais, zigue-zagues e mudanças de direção.
- Não existe uma quantidade fixa de nodos por direção nem uma fórmula repetitiva para ramificações.

### Hierarquia de tamanho

- Nodo de atributo e passiva pequena têm o mesmo tamanho.
- Nodo médio é um pouco maior.
- Nodos especiais maiores serão definidos posteriormente.

### Limites desta fase

- Não inventar nomes de atributos adicionais, bônus ou efeitos.
- Não definir conteúdo de passivas.
- Não integrar a árvore à interface de combate.
- Prioridade atual: geometria, ligações corretas, legibilidade e comparação visual.

## 4. Auditoria inicial do protótipo 01

A primeira versão é uma boa base visual e de interação: possui tela independente, fundo espacial, seis direções, nodos vetoriais, pan/zoom, arraste, criação de nodos e criação manual de conexões.

Mas ela ainda não corresponde integralmente ao conceito aprovado. Pontos encontrados na estrutura inicial:

1. A geração inicial cria seis nodos de atributo em cada uma das seis direções. Essa quantidade fixa não foi aprovada e restringe a expansão orgânica.
2. Há uma convergência iniciada no segundo nodo do caminho INT e no segundo nodo de INT+FOR. Isso contradiz a regra de não ramificar nos dois primeiros nodos básicos.
3. Algumas rotas alternativas são desenhadas como grupos isolados e precisam ser verificadas quanto à distribuição e leitura em relação aos caminhos principais.
4. A ligação longa entre INT e INT+DES precisa ser reposicionada para respeitar exatamente a origem descrita: região dos três nodos novos acima de INT 3, dois pequenos intermediários e chegada em um nodo de atributo mais alto de INT+DES.
5. A ferramenta permite criar conexões, mas ainda não oferece uma auditoria explícita de componentes desconectados, nodos isolados, duplicidade de arestas, cruzamentos ou conexões que passam visualmente perto de um nodo sem realmente se ligar a ele.
6. O protótipo usa curvas quadráticas genéricas. A curvatura e os pontos de controle precisam ser ajustados por região para evitar cruzamentos e sobreposições.

## 5. Critérios objetivos para considerar correto

### Estrutura do grafo
- Todo nodo visível deve pertencer a uma componente conectada ao núcleo, exceto quando estiver explicitamente em edição.
- Cada ligação deve referenciar dois IDs de nodos existentes.
- Não pode haver aresta duplicada nem auto ligação.
- As rotas principais devem seguir a sequência aprovada.
- A regra de não ramificar nos dois primeiros nodos deve ser respeitada.
- Os dois pequenos intermediários da ligação longa devem estar realmente conectados em série.
- Convergências devem chegar ao mesmo ID de nodo médio, não apenas cruzar visualmente.

### Geometria e leitura
- Linhas devem terminar nos limites dos nodos e não atravessar seus centros como se fossem nodos intermediários.
- Cruzamentos sem conexão precisam ser raros e visualmente distinguíveis de junções.
- Distâncias e curvas devem preservar espaço para os halos dos nodos.
- As seis direções precisam ser reconhecíveis, mas a árvore não deve parecer seis raios rígidos.
- A densidade e a variedade devem se aproximar da linguagem visual da referência do PoE2, dentro da escala menor do nosso protótipo.

### Testes a cada ciclo
1. Abrir a página em tela larga e em viewport mobile.
2. Verificar pan, zoom e arraste sem perder nodos ou conexões.
3. Validar o grafo por IDs e componentes conectados.
4. Conferir visualmente cada rota principal, ramo e reconexão.
5. Comparar com a referência do PoE2.
6. Corrigir apenas o que falhou e repetir.

## 6. Registro de ciclos

### Ciclo 0 — protótipo inicial
- Resultado: base visual aprovada pelo usuário como ponto de partida.
- Estado: ainda não aprovado como geometria final.
- Correções conhecidas: ramificação prematura em INT/INT+FOR, excesso de caminhos principais padronizados, ligação longa fora da origem geométrica pretendida e ausência de auditoria de grafo.

### Ciclo 1 — referência e conceito na tela de teste
- A tela independente passa a conter a imagem de referência, link para o planner oficial e resumo das regras de conexão.
- Estado: documentação incorporada; geometria ainda em correção.



## 7. Ciclo 2 — reconstrução da arquitetura dos caminhos e galhos (29/12/2026)

### Correção estrutural orientada pelo usuário

A primeira distribuição misturava nodos pequenos e médios na própria malha de reconexões. A reconstrução separa duas camadas:

1. **Malha principal de atributos:** os seis caminhos radiais continuam a partir do núcleo e se conectam por uma rota contínua formada por atributos. A conectividade entre setores não depende de uma rede de nodos pequenos.
2. **Galhos secundários:** saem principalmente de atributos. Nodos pequenos formam o percurso; o nodo médio costuma ser o destino terminal do galho, como uma rua sem saída.

### Regras de distribuição incorporadas

- A maioria dos nodos médios termina uma ramificação; não funciona como rotatória.
- Ramificações comuns variam entre dois, três e quatro pequenos antes do médio.
- Algumas rotas alternativas chegam ao mesmo médio com quantidades diferentes de pequenos, criando custos de investimento diferentes.
- Um atributo pode originar dois ou três galhos com destinos médios diferentes.
- Alguns galhos podem originar ramificações secundárias.
- Pontes entre atributos podem passar por pequenos e, excepcionalmente, por um médio no meio do percurso.
- Pontes entre setores são exceções; a malha contínua de atributos é a estrutura que conecta o mapa.
- A distribuição é orgânica: quantidades e formas não são fórmulas obrigatórias.

### Estrutura da versão reconstruída

- 125 nodos e 135 ligações.
- 48 nodos de atributos na malha principal.
- 17 nodos médios; 14 são destinos terminais (82,35%).
- 1 componente conectado no grafo completo.
- 1 componente na sub-rede formada exclusivamente por atributos.
- 11 reconexões/ciclos.
- 0 cruzamentos de ligações sem junção.
- 0 ligações passando perto de nodo sem conexão.
- 0 sobreposições de nodos.
- 0 erros JavaScript nos testes de navegador.

### Testes automatizados

Playwright/Chromium passou em desktop e mobile. Foram verificados: auditoria geométrica e estrutural, pan, zoom, pinça de dois dedos, criação e conexão de nodos, exclusão, reinício e ausência de erros JavaScript.

**Estado:** reconstrução estrutural validada nesta escala de protótipo. Continua sendo uma amostra de densidade moderada, não uma árvore completa com milhares de passivas. A tela permanece independente da interface de combate.
