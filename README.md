# Desenho vivo

App web que transforma desenho de criança em personagem vetorial com braços, pernas e cabeça que se mexem, e depois faz dele o protagonista de um minijogo.

## Como funciona

1. **Desenho:** fotografe o papel, escolha uma imagem ou desenhe na própria tela.
2. **Traço:** o app remove a sombra do papel e redesenha em vetor, seguindo o traço original.
3. **Juntas:** as articulações são detectadas automaticamente e podem ser arrastadas.
4. **Mexer:** puxe mãos, pés e cabeça ou escolha parado, acenar, andar, pular e dançar.
5. **Jogar:** corrida em que o personagem pula borrachas e pega gizes.

Tudo é processado no navegador. Nenhum desenho é enviado para servidores.

## Rodar

Não há instalação nem etapa de build. Abra `index.html` no navegador ou sirva a pasta:

```
python3 -m http.server 8000
```

## Usar o personagem em outro jogo

A aba **Mexer** exporta:

- `personagem.png`: folha de sprites com andar, pular, parado e acenar
- `personagem.json`: tamanho dos quadros, colunas, ponto do pé, animações e juntas
- `personagem.svg`: o desenho em vetor

## Arquivos

- `index.html`: telas e estilos
- `engine.js`: foto → camadas vetoriais → esqueleto → deformação
- `app.js`: interface, desenho na tela, jogo e exportação

## Limites conhecidos

- Funciona melhor com o personagem de frente, com braços e pernas afastados do corpo.
- Animais de quatro patas ainda não têm esqueleto próprio.

## Apoie

Se você gosta do projeto: https://buymeacoffee.com/cafecanela
