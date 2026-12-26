# Giro e 3D falso

## Girar um sprite (`T.ampliaRot`, `T.gira`, `T.quadroGiro`, `T.rumo`)
- Giro comum entorta os pixels. **RotSprite**: amplia 8x uma vez (`ampliaRot`), gira e lê de volta. Sem cor nova.
- **16 ângulos prontos** para tiros e muitos objetos: `quadroGiro(graus)`.
- Vire aos poucos (`T.rumo`, taxa 4,36/s) e sempre pelo caminho curto.

## Fatias (`T.pilha`)
- Folha: fatias vistas de cima, chão à esquerda. `T.pilha(folha, n, giro, {achata: .75, passo: 1, contorno})` devolve a imagem com `cx, cy` (o ponto no chão).
- Guarde as imagens de 32 ou 64 ângulos. Ordene os objetos pelo y na tela.
- Vão entre as fatias: passo 1 ou menos. Paredes cheias por dentro. O mesmo achatamento vale para o chão.

## Voxel (`T.facesVoxel`, `T.matriz`, `T.voxels`)
- As mesmas fatias girando nos três eixos, com profundidade e 16 amostras por pixel; a cor é a que mais aparece, então não surge cor nova.
- Peças móveis (hélice) são outra parte, com matriz e deslocamento próprios. Uns 2 a 4 ms por objeto de 70 px: guarde o que não muda.

## Modo 7 (`T.Modo7`)
- Foco 200, altura 24, inclinação 6°. `desenha(o)`, depois `projeta(x, y, z)` para os objetos: dá a posição e a escala.
- Mapa em potência de 2, com versões menores para longe, senão ferve. Névoa esconde o fim. Desenhe de trás para a frente.
- Confira: a 200 px, a escala é 0,993, e o pé cai na linha do chão certa.

## HD-2D (`T.HD2(w, h)`)
- Câmera a 32°, a 15 m, 1 m = 32 px. Cartões virados para a câmera e presos **no pé**. Tamanho fixo na tela, para os pixels baterem.
- `desenha({chao, chaoAgua, mapa: [m, m], cartoes: [{tex, w, h, x, z, cel, sway, vira}], alvo, t})`. Texturas com `Q.tex(canvas)`.
- Sombra e reflexo vêm do mesmo cartão. Alfa testado, não misturado. Foco e brilho por último, e pouco.

## Boneco de recortes (`T.monta`, `T.POSES`, `T.passada`)
- Ossos `[pai, x, y]`, poses só com ângulos em graus. Animações servem para qualquer boneco com os mesmos ossos.
- O pé mais baixo encosta no chão, e o corpo anda o que ele manda (`T.passada`): o pé não escorrega em nenhuma velocidade.
- Desenhe as peças retas, com sobra redonda na junta. Se a passada der número negativo, a pose está errada (o pé plantado indo para a frente).
