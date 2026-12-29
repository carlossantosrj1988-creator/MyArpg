# Oficina de assets 3D para 2D

Esta pasta contém scripts para gerar assets próprios usando Blender em modo headless no GitHub Actions.

## Primeiro protótipo: Ashen Brute

A produção é dividida em etapas para evitar renderizações longas e validar cada parte antes de avançar:

1. **Modelo parado:** validar silhueta, proporções, materiais e câmera.
2. **Direções:** produzir as oito orientações.
3. **Caminhada:** criar a animação de deslocamento.
4. **Ataque:** preparação, golpe e recuperação.
5. **Reações:** impacto e morte.
6. **Integração:** montar spritesheets e ligar ao Phaser como inimigo de teste, sem substituir o inimigo atual.

### Etapa atual — refinamento visual estático

O primeiro modelo era apenas uma prova do pipeline, feito com formas simples. A etapa 1B substitui esse conceito por uma criatura mais trabalhada: corpo assimétrico e pesado, placas de armadura, silhueta mais agressiva, chifres, maul, olhos e fissuras incandescentes. A renderização estática passa a 384×512 para permitir avaliar detalhes.

A etapa 1B ainda não cria animações, spritesheets nem altera o jogo. A imagem só será considerada aprovada depois de ser conferida.

## Executar

No GitHub: Actions → Gerar primeiro monstro 3D → Run workflow.

O workflow também roda quando os scripts desta pasta ou seu próprio arquivo são alterados.

## Saída atual

- `public/assets/monsters/ashen_brute/ashen_brute_idle_preview.png`
- `public/assets/monsters/ashen_brute/sprite-metadata.json`

## Regras da oficina

- Criar os modelos do zero por script no Blender; não depender de modelos prontos de biblioteca.
- Não multiplicar animações ou direções antes de validar a aparência.
- Não substituir o inimigo atual durante a produção do asset.
- Manter separadas a validação do render e a validação dentro do jogo.
