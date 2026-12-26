# Arte e imagem

## TV de tubo (`T.Tubo(w, h, escala)`)
- Entrada na resolução da arte, saída 3x ou mais. `desenha(canvas, {luma, croma, feixeMin, feixeMax, mascara, brilho, curva, reforco})`.
- Conta em luz linear; linhas mais grossas onde é claro. Abaixo de 3x as linhas viram listras: desligue. Deixe opção de desligar.

## Largura sem esticar (`T.costuras`, `T.larguraCostura`)
- `T.costuras(imagem, menorLargura, protege)` uma vez (0,1 s para 280 × 120), depois qualquer largura é imediata, para mais ou para menos.
- Proteja personagem, porta e letra. Serve para fundo, faixa, moldura; não para rosto.

## Trocar a roupa de toda a animação (`T.assaUV`, `T.vesteUV`, `T.notaUV`)
- Cada pixel de cada quadro guarda de que ponto do quadro 0 ele vem. Pinte o quadro 0 e a animação toda acompanha.
- Funciona bem com quadros parecidos: `T.notaUV` acima de 0,93. Giro completo pede refazer por direção.
- Dado exato: sem filtro, sem compressão, sem conversão de cor.

## Partida na foto (`T.escreveFoto`, `T.leFoto`)
- 88 bits em 128 retalhos de 5 × 6 px, ±8 de brilho, com correção e conferência. Aguenta ampliação e JPEG; não aguenta corte sem ajustar `ox, oy, esc`.
- O fundo dos retalhos tem de ser fixo e conhecido. Imagem sem partida devolve `null`: trate. Não guarde nada secreto nem confie no placar.

## Consertar arte pronta
- **Pixels fora da grade** (arte ampliada, gerada, JPEG): `T.achaGrade` acha o passo, `T.paraGrade(im, g, cores)` devolve 1 pixel por bloco. `T.tamanhoPixel` responde quando a ampliação é exata.
- **Contorno comido:** `T.consertaContorno` fecha só buracos pequenos, na cor do próprio contorno. Se a arte não tem contorno, não mexe.
- **Folha com vários objetos:** `T.fatia` devolve caixas em ordem de leitura; `T.recorta` tira cada uma. Quadros de animação precisam da **mesma** caixa e do pé no mesmo lugar.
- **Objeto preso no cenário:** duas imagens alinhadas, com e sem ele, e `T.recortaObjeto(com, sem, caixa)`. Devolve o recorte e a posição.

## Trocar a caixa pelo desenho (demo `troca`)
1. Ache o corpo que colide, a âncora e o desenho. Anote os tamanhos.
2. Mude **só** o desenho. O corpo continua igual (no exemplo, 10 × 26, com quadro de 48 × 40).
3. Prenda pelo ponto entre os pés, medido no quadro, para os dois lados. Centralizar a imagem inteira desloca quando há arma ou capa.
4. Confira uma borda com 1 px de diferença e repita as mesmas teclas antes e depois: as posições têm de ser idênticas. Deixe um jeito de voltar à caixa.
