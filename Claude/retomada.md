# Retomada: troca de conversa (02/01/2027, versão 0.103)

O Carlos trocou de conversa aqui, só para gastar menos. Nada mudou no projeto. **Conversa nova: leia este arquivo primeiro**, depois o que o assunto pedir em `Claude/decisoes/`. O fim do `Claude/contexto.md` tem o resumo técnico por versão.

## Onde paramos

Segundo personagem, a **Piromante**. As 3 habilidades funcionam: PIRA, FEIXE SOLAR e MANTO ARDENTE. Regras em `Claude/decisoes/02-personagens-e-suportes.md`.

Últimas versões, todas no ar:

- 0.100: Manto Ardente sem o tipo Magia (Fogo, Área, Anel); tipo Anel; suporte Anel Distante.
- 0.101: PIRA com o tipo Projétil (cada projétil a mais é outra pira em outro inimigo); Combustão no Titã; ramificação Tocha na Força; suporte Queimada, que espalha a ignição; o Javali subiu.
- 0.102: o Coração do Titã virou Equilíbrio; a Elemental Focus foi para a ramificação Lente, à esquerda do Titã.

## Próximo passo

A 0.103 pôs a **Aflições Mortais** (Deadly Ailments), a magnitude de aflição e o tipo Aflição. Falta ele responder: o "20% mais" dela vale só na parte da ignição (os 20%) ou na queimadura inteira da PIRA? Do jeito de agora, a PIRA sai perdendo com ela.

## Esperando o Carlos

- Ascendência da Piromante: o retrato está pronto, e os 4 nodos são ideias do Claude, desligadas. Quem cria é ele.
- Suportes ainda sem decisão: Immolate, Elemental Proliferation, e os de canalizar (Canalização Profunda, Preparação, Guarda).
- Suportes de varinha (Bolha Instável, Fogo-fátuo): caem, mas esperam ser feitos.
- Ignição nos itens e velocidade de aflição, que valeria para ignição, sangramento e veneno. Os dois últimos ainda não existem.
- Andar a 50% durante a canalização vale para todas as canalizadas, ou só para o Feixe Solar?
- O Anel Distante vai sozinho no inimigo mais perto. Ele entendeu e disse "fechou".
- Homenagem da fase 2, e se vencer o chefe da praia libera a fase 2 (`OPEN_AT_START = 1`).
- Limite de vidas extras.

Nomes e números marcados **[TESTE]** são do Claude e esperam a palavra dele.

## Como ele gosta de trabalhar

- Respostas curtas, simples e em português do Brasil, com **uma pergunta por vez**. Agora ele fala por **voz**: a resposta é lida em voz alta, então nada de tabela, e a pergunta vai em palavras claras. A voz pega o som da TV e de outras pessoas: frase sem sentido não é pedido.
- Enquanto ele explica uma ideia, **só anotar**. Mexer no jogo quando ele mandar ("pode aplicar"). Pedido direto depois de um teste, ou número que ele dita, aplica na hora.
- Ele responde só o que quer mudar. O que ele não comenta, está aceito.
- **Só ele aumenta ou diminui número.** O Claude preenche o que falta, marca [TESTE] e avisa.
- Quem cria personagem, habilidade e ascendência é ele. Dúvida de mecânica: PoE 1 (a ignição usa a base do PoE 2; feixe e anel, Torchlight Infinite).
- Sem vibração no controle e sem clarão nem tremor de tela.
- **Segredo da história**: nada no jogo pode entregar antes do Game Over. Ver as decisões de história.

## Para trabalhar

- Testes, Chrome e publicação: `tools/testes/LEIA.md`.
- Antes de editar, `git pull`: o GPT também mexe no repositório. Toda publicação sobe `src/config/version.js`; a próxima é a **0.104**.
- A chave que assina o app Android **não está no repositório nem na conversa nova**. Está com o Carlos, no arquivo `chave-do-app.zip`. Só faz falta se o APK em si mudar. Nunca publicar.
