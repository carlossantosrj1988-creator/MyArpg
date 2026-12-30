# Árvore de passivas — teste (separado do jogo)

Situação em 30/12/2026: primeira imagem (`arvore.png`) enviada ao Carlos, **aguardando aprovação**.
Próximo passo depois de aprovada: página de teste com zoom, arrastar, tocar nos nós ligados, escolher atributo e somar (pontos ilimitados). Integrar ao jogo só após aprovação.

Refazer: `python3 gerar_dados.py` e `python3 render.py` (precisa de `pip install bpy pillow`).

## Regras definidas pelo Carlos (valem sobre textos antigos e sobre o CONTEXT.md)
- Jogo inspirado no PoE1; só a árvore vem do PoE2. Visual futurista/cyberpunk, colorido e animado.
- Centro com o personagem; 6 caminhos (INT, DES+INT, DES, FOR+DES, FOR, FOR+INT), nós 1 a 9.
- Nós 1–6: escolhe +5 FOR, +5 DES, +5 INT ou +2 em todos.
- Nós 7–9 valor fixo: INT +5; DES+INT +2/+2; DES +5; FOR+DES +2/+2; FOR +5; FOR+INT +2/+2.
- Anéis (A–R, A–AD, A–AP) também são nós de atributo. Interno e do meio: escolha.
- Anel externo: metade de cada lado por ponta; o ponto do meio pende para o híbrido.
- Galhos saem dos caminhos (só do nó 3 em diante) e de qualquer letra.
- Formas de galho: reto, divisão em 2 ou mais, reconexão, ligação entre regiões; 1–3 pequenos até um nó maior. Sem corredores só para encher.
- As cores da imagem-base dele eram só guia.
- Blender faz a imagem parada; o movimento e os toques ficam no código.

## A confirmar
- O anel interno foi levado ao nó 3 para ligar aos 6 caminhos.
- Bônus das passivas dos galhos e pontos por nível: ainda não definidos.
