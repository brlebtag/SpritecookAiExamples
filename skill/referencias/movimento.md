# Movimento e câmera

## Câmera (`T.Camera`) — tela de 128 px, herói de 16 px
`cam.passo(modo, jogador, dt, {pontos, mira, outro})` **depois** de mover o jogador, no mesmo passo.
- `presa`; `suave` (taxa 2,6/s); `folga` (±22 × ±18 px); `salas` (troca em 0,55 s); `frente` (32 px à frente, taxa 3,4); `pontos` (puxa até 60% a partir de 60 px); `mira` (45% do caminho); `dois` (abre o zoom com margem de 104 px).
- Escolha: plataforma pede folga na vertical e olhar à frente na horizontal; masmorra pede salas; tiro pede mira.
- Armadilhas: câmera antes do jogador treme; zoom fracionário em pixel art borra (desenhe num buffer e amplie); limite a câmera ao mapa **depois** do modo.

## Pulo que perdoa (`T.Corpo`) — bloco de 8 px, corpo de 8 × 11, igual ao Celeste
| Valor | Padrão | Efeito |
|---|---|---|
| `pulo`, `gravidade`, `queda` | 105, 900, 160 | força, peso e velocidade máxima |
| `segura` | 0,20 s | segurar mantém a subida: altura variável |
| `cai` | 2 | a queda pesa o dobro |
| `topo` | 40 px/s | perto do alto, meia gravidade se segurar |
| `coiote` | 0,10 s | ainda pula depois de sair da borda |
| `memoria` | 0,10 s | aperto antes de pousar vale |
| `quina`, `degrau` | 4 px | desvia da quina do teto e da borda |
| `parede`, `chute`, `chuteT` | 3 px, 130, 0,16 s | chute na parede |
- `corpo.passo({x, pulo, aperta, agarra}, mundo, dt)`: `pulo` = segurando; `aperta` = só no passo do aperto. **No passo do aperto, `pulo` também precisa ser verdadeiro**, senão o pulo sai mínimo.
- Armadilhas: zere coiote e memória ao pular, ou sai pulo duplo; o piso do corpo não pode nascer dentro de um bloco.
- Confira: solto no 6º passo ainda pula, no 7º não; aperto 6 passos antes de pousar vale.

## Terreno (`T.Mundo`, `T.moveBlocos`)
- Mundo: `blocos {x,y,w,h,vx,vy,tipo}`, `pontes {x,y,w}` (só por cima), `rampas {x,y,w,h,lado}` (1: alta à esquerda). `T.moveBlocos(mundo, corpo, dt)` antes de `corpo.passo`.
- Rampa: cola até 4 px ao descer. Ponte: empurra para cima a 40 px/s quem quase chegou. Bloco que racha: cai em 0,35 s. Deslize na parede: começa em 20 px/s e solta em 1,2 s. Plataforma passa a velocidade ao pulo.
- Bloco que empurra: tenta agachar, depois procura espaço até 3 px, só então mata.

## Fundo em camadas (`T.neblina`, `T.faixaPedacos`, `T.zoomCamada`)
- Deslocamento da camada = `câmera * velocidade`. Bom ponto de partida: 0,03 céu, 0,10 nuvens, 0,13 picos, 0,27 mata, 0,38 morros, 1 jogo.
- Neblina: misture com a cor do **céu na mesma linha da tela**, não com uma cor única. Longe 0,74; perto 0,28.
- Multiplicar (tingir) só escurece: não serve para neblina. Sem fim: repita a faixa ou use pedaços de 64 px.

## Pixel perfeito (`T.escalaInteira`)
- Resolução base fixa, desenhada num buffer, ampliada por número inteiro com filtro vizinho, sobra em barras. 384 × 216 dá 5x em 1080p.
- Nunca: arte em tamanhos de pixel diferentes, giro livre na resolução da tela, escala 1,5x.
- Movimento diagonal que "escadeia": mova os dois eixos juntos e arredonde a posição final, não a velocidade.
