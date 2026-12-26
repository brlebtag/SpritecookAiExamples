# Luz e sombra

## Tocha e memória (`T.veDe`, `T.acendeParede`, `T.queda`, `T.lembra`)
- Grade fina (8 px por célula) fica melhor que a do mapa (16). Refaça só quando a luz muda de célula.
- Queda em 6 degraus com expoente 0,8. Lembrado: cinza a 30%. Nunca visto: preto.
- Acenda a face da parede só para dentro dela, senão a luz vaza para a sala vizinha.
- Confira: raio 3, 4 e 5 em campo aberto veem 25, 45 e 69 células.

## Relevo pelo contorno (`T.normais`, `T.brilhoNormal`)
- Chanfro 5, topo 12, detalhe 1,5. Luz em 6 degraus, altura 26, raio 70.
- Vermelho cresce para a direita, verde para cima. Se a luz parece vir de baixo, o verde está invertido.
- O mapa é dado, não cor: sem compressão e sem sRGB. Espelhar o sprite pede inverter o vermelho.

## Dia e noite (`T.fazTabela`, `T.indices`, `T.coresDaHora`, `T.pintaIndices`)
- Tabela: uma coluna por cor da arte, uma linha por hora. Linha 0 = a arte. Funciona com até algumas centenas de cores.
- As cores da noite saem em Oklab: menos claro, menos cor, para o azul. Janela que acende é uma exceção na tabela.
- Uma cor usada em dois lugares (janela e areia) acende nos dois: separe as cores na arte ou exclua pela origem.

## Sombra (`T.deitaSombra`, `T.pintaMancha`, `T.inclinaSol`, `T.inclinaLuz`)
- Multiplica o chão por (0,40, 0,44, 0,60). Use o mesmo quadro e o mesmo espelho do sprite.
- Mancha: fica até 30% menor no ar. Ao lado: anda para o lado com a altura, nunca para baixo. Deitada: a linha do pé fica no pé.
- No pulo a sombra fica no chão. Um pixel nunca escurece duas vezes: marque os já feitos.

## Brilho que soma (`T.soma`, `T.somaPixel`)
- Some só o que emite luz. Fumaça, poeira e folha usam mistura normal.
- Cores escuras e saturadas empilhadas dão miolo claro; cores claras viram branco rápido. Em fundo claro some: use `cobre` perto de 0,45.

## Cascatas de radiância (`T.Cascatas(w, h)`)
- `desenha(cena, arte, {sigma, forca, ceu, ver})`: em `cena`, pixel opaco colorido brilha, preto tapa, vazio deixa passar.
- `sigma` 1/32 é névoa grossa (sala pequena); 1/110 alcança a tela toda. Força 2 a 8.
- A quantidade de camadas sai do tamanho da tela (`T.nCascatas`). Uma lâmpada de 1 px some: use 4 px ou mais. Converta para luz linear uma vez só.

## Luz 3D na pixel art (`T.LuzPixel`)
- Cada peça tem cor, normal, altura e fundo. A luz caminha até o pixel e testa a altura no caminho. O jeito mais bonito e o mais trabalhoso: os mapas saem de um render 3D.
