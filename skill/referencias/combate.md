# Combate e interface

## Peso do golpe (`T.Golpes`) — personagem de 32 px
- Trava 5 passos (9 no golpe final), clarão branco 2, empurrão 12 px em 8 passos, tremor de 3 px que some em 10, 10 pedaços (28 no final), câmera a 0,3 de velocidade por 12 passos no final.
- Uso: `golpes.passo(solta)` **antes** dos lutadores; `golpes.acerta(autor, alvo, {x, y, dir, dano, mata, livre})`; pule o passo de quem tem `presoPor`; ande `golpes.tempo` passos; some `golpes.dx, dy` à câmera.
- A trava prende só os dois; faísca e tremor seguem. O empurrão começa **depois** da trava e para na parede (`livre`).
- Armadilhas: congelar o jogo todo; tremor em fração de pixel; dois golpes juntos soltando a trava cedo (por isso é contador).

## Tempo invencível (`T.Invencivel`)
- 90 passos (1,5 s). `acerta()` devolve se o golpe valeu; `visual(n)` devolve o que desenhar, entre 13 avisos (pisca, cores, contorno, bolha, eco…).
- O pisca começa **visível**, e a animação de dor aparece primeiro. Mude só o desenho: a caixa de colisão continua a mesma.

## Morte (`T.morte(tipo, t)`)
- Seis: animação, clarão e fumaça, tombar, dissolver, cair do chão, fantasma. Todas em menos de 1,2 s.
- Desligue a colisão no primeiro instante. A queda cortada precisa de recorte na linha do chão.
- Dissolver: `T.mapaDissolve(w, h, x, y, T.dado(1))` põe o começo onde o golpe acertou.

## Barra (`T.Barra`)
- Dano: o cheio cai na hora, o rastro claro espera e escoa. Cura: o branco chega primeiro e o cheio alcança. Cor por faixa, pulso abaixo de 25%.
- Nunca mostre 0 com vida sobrando: pelo menos 1 px. Vida e barra são coisas separadas; a regra usa o número.

## Janela de itens (`T.moldura9`, `T.casa`, `T.LOOT`)
- Moldura de 96 × 96 com bordas de 16 px que **repetem**, não esticam. Casas de 34 × 34, vão de 3, ícone de 32.
- A casa começa cinza e ganha a cor da raridade no quadro em que o item pousa, um a cada 0,15 s. Brilhos por raridade: 0, 4, 6, 8, 14.
- Abra com transparência e 6 px de deslize; crescer a janela faz a moldura parecer borracha.

## Troca de tela (`T.Troca`, `T.cobre`)
- 33 passos para cobrir, 9 de preto (a sala carrega no 34), 33 para abrir; o jogador anda de novo no 85. Mude a sala **só** no preto. O progresso anda em passos fixos mesmo com o jogo pausado.

## Ver através (`T.coberto`, `T.ficaPixel`)
- Ligue quando 3 de 12 pontos do corpo estiverem sob pixels **opacos** do objeto e os pés estiverem atrás da base. Caixa contra caixa abre 10 px cedo demais. Transição de 0,2 s.
- Janela pontilhada: some até 18 px, inteiro além de 34. O objeto precisa ser um sprite próprio, não uma camada de mapa inteira.

## Mostrar o que se escala (`T.pegas`, `T.Guia`, `T.Olhar`)
- Junte uma pista de "olhe aqui" (luz, bicho, cabeça que vira) com uma de "isto se escala" (cipó, tinta, buraco gasto). A segunda é regra: em toda parede que se escala e em nenhuma outra.
- Contraste de 3 para 1 ou mais (`T.contraste`). Amarelo funciona na pedra azul e some no arenito.
