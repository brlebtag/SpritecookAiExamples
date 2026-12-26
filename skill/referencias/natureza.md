# Seres, plantas e pano

## Objetos que reagem (`T.Reacoes`)
- Quem passa liga a reação pela **velocidade** e pelo lado. Mola amortecida que empurra para o lado de quem passou, desenhada em poucas poses prontas ou deslizando em pixels inteiros, sem girar o sprite. Poucos objetos, cada um do seu jeito.

## Capim (`T.Tufo`, `T.cortaPernas`)
- Um tufo por sprite, ordenado pela base. Mola de 2,6 Hz: inclina até 7 px para o lado de quem passa; amassa em 0,12 s e volta em 0,7 s.
- Dobre por linha inteira (`linhas(h, agora)`), nunca com giro. Corte as pernas até 13 linhas onde há capim na frente.
- Tufo em repouso: desenhe a imagem inteira de uma vez. Linha por linha em 350 tufos custa 10 ms.

## Vento (`T.vento`, `T.brisa`, `T.reparteCopa`, `T.moveMoita`, `T.Inclina`)
- Rajadas que cruzam o mapa, com ar parado entre elas. Tudo balançando sem parar parece defeito.
- `T.reparteCopa(arvore)` separa a copa em moitas; cada uma anda 0 ou 1 px. Pinheiro: dobra por linha, 0 no pé.
- As camadas empilhadas sem vento têm de dar a imagem original, pixel por pixel.

## Pano (`T.Pano`, `T.Capa`, `T.varal`, `T.fita`)
- Verlet a 120 passos/s, 8 a 10 voltas de ajuste. Velocidade = posição − posição anterior: ao teletransportar, mova **as duas**.
- Capa: 8 pontos, 4,2 px entre eles. Correndo, abre uns 53 graus. Ao virar, espelhe os pontos.
- Simule em fração, pinte em pixel inteiro (`T.pintaPol`) e ponha o contorno depois.

## Bando (`T.Bando`, `T.PASSAROS`, `T.PEIXES`)
- Afastar, alinhar, juntar, mais um alvo que balança e paredes. Calcule todas as forças antes de mover.
- Vire o desenho só com folga (velocidade contrária acima de 6 px/s e 12 passos de espera), ou ele treme.
- Acima de uns 200, use `T.Grade` para achar vizinhos.

## Pernas (`T.Aranha`, `T.joelho`)
- O pé fica parado no mundo. Passo quando o alvo fica a mais de 12 px, em 0,19 s, com dois grupos alternados.
- O próximo pé vai **à frente** do alvo. O corpo segue a média do chão. Joelho pela lei dos cossenos, dobra sempre para o mesmo lado.
- `chao(x)` devolve a altura ou `null` num buraco; o pé procura a beira mais próxima.
