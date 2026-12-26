# Mapas

## Ilha (`T.Ilha`)
- Altura (5 oitavas) menos a distância da borda, umidade separada, bioma por altura e umidade, rios descendo até o mar, cidades afastadas. A mesma semente dá o mesmo mapa.
- O ruído de um motor não é igual ao do outro: guarde a semente **e** a versão.

## Bordas de terreno (`T.mascaraDupla`, `T.QUADRO_DUPLO`, `T.mascara47`)
- **Grade dupla:** o desenho fica meio bloco fora do mapa e cada bloco olha 4 células. Só 16 blocos (na prática, 5 desenhos). Primeira escolha.
- **47 blocos:** quando a borda precisa seguir a grade do jogo. O canto só conta se os dois lados existem.
- Fora do mapa, repita a célula da borda.

## Chão sem repetição (`T.wang`, `T.folhaWang`)
- A cor é da **borda** entre duas células, sorteada pela posição, então o mundo é infinito e não guarda nada. 16 blocos com duas cores.
- Nada marcante (flor grande) no meio de um bloco: ele vira padrão. Ponha os detalhes por cima, sorteados pela posição.

## Colapso de onda (`T.Onda`)
- `new T.Onda(w, h, modulos, combina, {semente, pode, peso, inicio, forca})`, `resolve()` ou `passo()` para mostrar aos poucos.
- Comece pelo que não pode faltar (`inicio`, `forca`). Se travar, a semente seguinte recomeça: até 50 vezes.
- Até 31 módulos: as opções ficam nos bits de um inteiro de 32. Para mais, use inteiro de 64 ou uma lista.
- Regras demais travam sempre. Teste 200 sementes. Faça em duas rodadas: primeiro o plano grande, depois os detalhes.

## Mundo grande (`T.Pedacos`, `T.visivel`, `T.Grade`, `T.Reuso`, `T.pensa`)
- Meça antes. Ordem do ganho: não desenhar o que está fora da tela; juntar o chão numa imagem por pedaço; pensar menos longe; grade para vizinhos; reuso de tiros.
- Pedaços de 256 px, carregados 1 fora da tela e soltos a 2, criando 1 por passo.
- Quem está longe pensa 1 vez a cada 10 passos, em passos diferentes. Reuso: devolva limpo, e decida o que fazer quando acaba.

- `teste/ruido.cjs` compara o ruído da ilha com o do Godot: `node teste/ruido.cjs <godot.exe>`. Os outros rodam sem nada.
