# Testar e publicar

Ferramentas do Claude. O jogo não usa nada daqui.

Numa máquina nova:

```
mkdir -p /tmp/t && cd /tmp/t && npm init -y && npm i playwright phaser@4.3.0
ln -s /tmp/t/node_modules <repo>/tools/testes/node_modules   # está no .gitignore
```

O Chrome esperado é `/usr/bin/google-chrome` (trocar em `abrir.mjs` se for outro). Os prints saem em `/tmp/t` (ou na pasta da variável `SAIDA`).

- `abrir.mjs`: `open({ who: 'errante' | 'piromante', level, phase, seed, w, h })` devolve `{ p, G, errs, shot, end }`. Dentro de `G`, `g` é a partida e `god(vida)` deixa o personagem forte. Um por vez, usa a porta 8124.
- `exemplo-luta-e-arvore.mjs`: luta com a PIRA e abre a árvore.
- `publicar.sh "0.103: o que mudou"`: testes, commit, envio para a `main` e espera o site ficar pronto.
