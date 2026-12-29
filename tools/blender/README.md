# Oficina de assets 3D para 2D

Esta pasta contém scripts para gerar assets usando Blender em modo headless no GitHub Actions.

## Primeiro protótipo

O workflow "Gerar primeiro monstro 3D" cria o Ashen Brute, um monstro low-poly de fantasia sombria, e renderiza PNGs transparentes.

- Câmera fixa em perspectiva isométrica de três quartos.
- 8 direções.
- Animações iniciais: idle, walk e attack.
- Quadros individuais em 128×160.
- Spritesheets montadas em public/assets/monsters/ashen_brute/sheets/.

## Executar

No GitHub: Actions → Gerar primeiro monstro 3D → Run workflow.

O workflow também roda quando os scripts desta pasta ou seu próprio arquivo são alterados.

## Estado e limitações

Este é um primeiro protótipo procedural para validar a linha de produção. Os modelos são construídos com formas low-poly por script; ainda não são arte final. O primeiro passo não altera a lógica de combate nem substitui o inimigo atual. Depois de avaliar os sprites, será decidido como melhorar o modelo e integrar animação e hit timing ao jogo.
