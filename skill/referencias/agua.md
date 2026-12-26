# Água, lava, neve

Regra de todas: **índice de cor**, nunca mistura transparente. A paleta é curta e fixa.

## Praia (`T.mapaCosta`, `T.tomMar`)
- Mapa de distância até a terra, calculado uma vez (até 32 px), com tremor de 2 px. Faixas em 5, 13 e 26 px; ondas entre 4 e 20.
- Mudou a terra, refaça o mapa. Guarde sem filtro e sem compressão.

## Lago (`T.Lago`)
- `mapa`: 0 terra, 1 água, 2 pedra, 3 vitória-régia. `arvores: [{im, x0, base}]` com a base acima da margem.
- Dez cores. Reflexo a 55% da altura, 1 a 2 px de balanço. O ciclo fecha em 5 s, então serve para folha de animação.
- Dois reflexos no mesmo pixel: fica o mais escuro.

## Lava (`T.assaLava`, `T.corLava`)
- Cada pixel guarda início, linha e tamanho do anel. A cor é `anel[(inicio - passo) mod n]`. Nada se move.
- 14 passos por segundo. Os riscos descem 3 px por passo; a poça abre para os lados.
- O mapa de índice quebra com filtro, compressão ou conversão de cor.

## Líquido (`T.Liquido`)
- Duas molas: inclinação (1,55 Hz) e quique (3,1 Hz), movidas pela **aceleração** da garrafa.
- A superfície é achada por busca, para a contagem de pixels nunca mudar. A máscara é o lado de dentro, 1 px menor.
- Com menos de 0,55 px de desnível, trate como reta, senão fica piscando.

## Rastro e ondas (`T.Rastro`, `T.Ondas`)
- Tela de 1 canal que apaga 3 por passo (a pegada some em 1,4 s). Ande a tela em **pixels inteiros** junto com a câmera.
- Neve: marca acima de 90, funda acima de 166, borda clara embaixo. Água: a parte nova (≥ 64) empurra a onda.
- `T.Ondas` custa por área: limite à região da água.

## Neve e gelo (`T.assaNeve`, `T.assaCapa`, `T.assaGelo`, `T.corGelo`, `T.Flocos`)
- Cada pixel recebe **uma vez** o estágio (1 a 4) em que a neve cai nele. Aumentar o estágio nunca tira neve.
- A neve no sprite assenta no alto de cada superfície. A cena esfria junto (`T.frio`).
- O lago congela da margem para o meio, com beira clara; rachaduras só depois de 80%.
