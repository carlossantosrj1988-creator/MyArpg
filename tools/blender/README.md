# Oficina de assets 3D para 2D

Esta pasta contém scripts para gerar assets próprios usando Blender em modo headless no GitHub Actions.

## Primeiro protótipo: Ashen Brute

A produção é dividida em etapas para validar o pipeline sem refazer o modelo:

1. **Modelo:** criatura procedural criada do zero.
2. **Rig:** pivôs articulados para pernas, braços, cabeça e corpo.
3. **Direções:** oito orientações reais renderizadas a partir do modelo 3D.
4. **Caminhada:** ciclo corporal com pernas e braços alternados.
5. **Ataque:** preparação, golpe do malho e recuperação.
6. **Integração:** spritesheets PNG ligados ao Phaser.

## Rig e animações atuais

O script `create_ashen_brute_sprites.py` reutiliza o modelo criado por `create_first_monster.py`, monta um rig procedural de articulações rígidas e gera:

- `walk-e.png` até `walk-ne.png`: 8 quadros por direção, loop a 12 FPS.
- `attack-e.png` até `attack-ne.png`: 8 quadros por direção, execução única a 12 FPS.
- `sprite-metadata.json`: direções, dimensões e eventos de animação.

Cada quadro é renderizado pelo Blender com câmera fixa isométrica e fundo transparente. As direções não são espelhadas: o modelo 3D gira para cada orientação antes do render.

O rig inicial usa pivôs rígidos, adequado para validar a arquitetura e a leitura em jogo. Não é ainda um rig de deformação muscular/pele; essa sofisticação pode ser adicionada depois sem mudar o contrato de animação do jogo.

## Executar

No GitHub: Actions → Gerar primeiro monstro 3D → Run workflow. O workflow também roda quando os scripts desta pasta ou seu próprio arquivo mudam.

## Saídas

- `public/assets/monsters/ashen_brute/ashen_brute_idle_preview.png`
- `public/assets/monsters/ashen_brute/walk-<direção>.png`
- `public/assets/monsters/ashen_brute/attack-<direção>.png`
- `public/assets/monsters/ashen_brute/sprite-metadata.json`

## Regras

- Criar modelos próprios por script no Blender.
- Separar movimento visual, IA e colisão física.
- Não mudar hitboxes ao trocar quadros ou poses.
- Não confundir render concluído com validação visual dentro do jogo.
