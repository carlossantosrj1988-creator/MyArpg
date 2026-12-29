# Oficina de assets 3D para 2D

Esta pasta contém scripts para gerar assets próprios usando Blender em modo headless no GitHub Actions.

## Primeiro protótipo: Ashen Brute

A produção foi dividida em etapas para evitar renderizações longas e facilitar a validação:

1. **Modelo parado:** gera uma única imagem PNG transparente para conferir aparência, proporções, materiais e câmera.
2. **Direções:** depois da aprovação do modelo, gera as oito direções.
3. **Caminhada:** animação e quadros de caminhada.
4. **Ataque:** preparação, golpe e recuperação.
5. **Integração:** montagem dos spritesheets e preparação para o Phaser.

A etapa atual executa somente o passo 1. Não gera caminhada, ataque nem spritesheets.

## Executar

No GitHub: Actions → Gerar primeiro monstro 3D → Run workflow.

O workflow também roda quando os scripts desta pasta ou seu próprio arquivo são alterados.

## Saída atual

- `public/assets/monsters/ashen_brute/ashen_brute_idle_preview.png`
- `public/assets/monsters/ashen_brute/sprite-metadata.json`

## Estado e limitações

O modelo é construído proceduralmente com formas low-poly; é um protótipo para validar o pipeline, não arte final. A geração não altera o jogo, não substitui o inimigo atual e não modifica combate, perseguição, colisões ou dano. Cada etapa posterior só será acrescentada depois de verificar a anterior.
