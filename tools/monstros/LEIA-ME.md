# Folhas dos monstros

- `modelos.js`: os corpos em 3D, com cada pose. É aqui que se muda o visual.
- `node --experimental-default-type=module tools/monstros/montar.mjs [nome...]`: desenha as folhas em `public/assets/monsters/beach/`.
- `python3 tools/monstros/encolher.py`: guarda as folhas com poucas cores, para pesar menos.

O jogo só carrega as imagens prontas. Nomes, quadros e pés: `src/config/monsterSkins.js`.
