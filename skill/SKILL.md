---
name: tecnicas-pixel-art
description: Técnicas prontas e testadas para jogos 2D e pixel art, com biblioteca em JavaScript puro e notas para levar a Godot e Unity. Use sempre que for criar ou melhorar um jogo 2D - câmera que segue, pulo com tolerância (coyote time), rampas e plataformas, peso do golpe (hit-stop), tempo invencível, morte de inimigo, barra de vida, janela de itens, troca de tela, sombra, luz com parede, dia e noite, mapa de relevo, água, lava, neve, rastro, capim, vento, capa e pano, bando, pernas com IK, mapa procedural, autotile, Wang, colapso de onda, mundo grande sem travar, girar pixel art, sprite stacking, voxel, Modo 7, HD-2D, TV de tubo, cascatas de radiância, trocar cores de animação, consertar arte pronta. Use também quando o jogo "parece sem vida", "o golpe não tem peso", "o pulo é ruim" ou "o pixel está borrado".
---

# Técnicas de pixel art e jogos 2D

São 49 demonstrações e uma biblioteca (`lib/`) sem dependências, com testes que conferem os números. Tudo aqui já rodou. **Adapte, não reinvente**: os valores foram acertados e os erros comuns estão anotados.

## Como usar

1. **Ache a técnica** na tabela abaixo pelo efeito que o jogo precisa.
2. **Leia a seção dela** em `referencias/`: valores, armadilhas e como conferir. Leia só a seção, não o arquivo todo.
3. **Olhe o jogo antes de mexer:** motor, resolução da arte, tamanho do bloco, altura do personagem, passo fixo ou variável, e o que já existe. Mude o sistema que já está lá, em vez de pôr um segundo ao lado.
4. **Leve o código:**
   - jogo em JavaScript: copie de `lib/` o `base.js` e só os módulos usados;
   - Godot, Unity ou outro: leia a função em `lib/` e traduza, com o mapa de `referencias/motores.md`. Traduza junto a conferência.
5. **Veja o uso real** em `demos/` (procure o `id` da tabela). A entrada, o passo e o desenho estão separados.
6. **Confira com números**, não só no olho: `teste/` tem as contas de cada módulo.
7. **Deixe ligável e ajustável:** os valores num objeto só, e um jeito de desligar o efeito. Diga à pessoa que valores usou e onde mudar.

Os valores em px valem para a escala da coluna "escala" da referência. Para outro tamanho, multiplique os px e **mantenha os tempos**.

## Tabela

| O jogo precisa de… | Função em `lib/` | Demo | Referência |
|---|---|---|---|
| câmera que segue, com folga, por salas, dois jogadores | `camera.js` `T.Camera` | `camera` | movimento |
| pulo que perdoa, chute na parede | `plataforma.js` `T.Corpo`, `T.Mundo` | `pulo` | movimento |
| rampa, ponte, bloco que racha ou empurra, escalar | `plataforma.js` `T.moveBlocos` | `terreno` | movimento |
| fundo em camadas, neblina de distância | `imagem.js` `T.neblina`, `T.faixaPedacos` | `fundo` | movimento |
| pixel sem borrão, escala inteira | `imagem.js` `T.escalaInteira` | `pixel` | movimento |
| golpe com peso | `combate.js` `T.Golpes` | `golpe` | combate |
| tempo invencível visível | `combate.js` `T.Invencivel` | `invencivel` | combate |
| morte de inimigo | `combate.js` `T.morte`, `T.dissolve` | `mortes` | combate |
| barra de vida | `combate.js` `T.Barra` | `barra` | combate |
| janela, moldura, itens por raridade | `interface.js` `T.moldura9`, `T.casa`, `T.itemCaindo` | `tesouro` | combate |
| troca de tela | `interface.js` `T.Troca`, `T.cobre` | `trocas` | combate |
| ver o herói atrás das coisas | `interface.js` `T.coberto`, `T.ficaPixel` | `atraves` | combate |
| mostrar o que se escala, guia, olhar | `interface.js` `T.pegas`, `T.Guia`, `T.Olhar` | `escalar` | combate |
| tocha, visão, neblina de guerra | `iluminacao.js` `T.veDe`, `T.queda` | `visao` | luz |
| relevo sem desenhar mapa de normal | `iluminacao.js` `T.normais`, `T.brilhoNormal` | `normal` | luz |
| dia e noite sem cor estranha | `iluminacao.js` `T.fazTabela`, `T.indices`, `T.coresDaHora` | `horas` | luz |
| sombra do personagem | `iluminacao.js` `T.deitaSombra`, `T.pintaMancha` | `sombras` | luz |
| fogo e magia que brilham | `iluminacao.js` `T.soma` | `aditivo` | luz |
| luz de verdade vinda de qualquer pixel | `gpu.js` `T.Cascatas` | `cascatas` | luz |
| pixel art com luz 3D (normal, altura, fundo) | `luz.js` `T.LuzPixel` | `luz` | luz |
| praia, mar, espuma | `agua.js` `T.mapaCosta`, `T.tomMar` | `praia` | agua |
| lago com reflexo | `agua.js` `T.Lago` | `lago` | agua |
| lava, cachoeira por ciclo de cores | `agua.js` `T.assaLava`, `T.corLava` | `lava` | agua |
| líquido que balança | `agua.js` `T.Liquido` | `pocao` | agua |
| pegadas, trilha na neve, onda ao pisar | `agua.js` `T.Rastro`, `T.Ondas` | `rastro` | agua |
| nevar, congelar | `agua.js` `T.assaNeve`, `T.assaCapa`, `T.assaGelo` | `neve` | agua |
| objetos que reagem a quem passa | `reacoes.js` `T.Reacoes` | `vila` | natureza |
| capim alto | `natureza.js` `T.Tufo`, `T.cortaPernas` | `capim` | natureza |
| vento nas árvores | `natureza.js` `T.vento`, `T.reparteCopa` | `vento` | natureza |
| capa, varal, bandeira | `natureza.js` `T.Capa`, `T.Pano`, `T.varal` | `pano` | natureza |
| pássaros, cardume | `natureza.js` `T.Bando` | `bando` | natureza |
| aranha, robô com pernas | `cena3d.js` `T.Aranha`, `T.joelho` | `pernas` | natureza |
| mapa-múndi de ilha | `ilha.js` `T.Ilha` | `ilha` | mapas |
| borda de terreno (grade dupla, 47 blocos) | `mapas.js` `T.mascaraDupla`, `T.mascara47` | `encaixe` | mapas |
| chão que não se repete | `mapas.js` `T.wang`, `T.folhaWang` | `wang` | mapas |
| vila ou masmorra gerada por regras | `mapas.js` `T.Onda` | `onda` | mapas |
| mundo grande, muitos bichos | `mapas.js` `T.Pedacos`, `T.Grade`, `T.Reuso`, `T.pensa` | `mundo` | mapas |
| girar um sprite | `imagem.js` `T.ampliaRot`, `T.gira`, `T.quadroGiro` | `girar` | giro |
| carro ou casa em fatias | `cena3d.js` `T.pilha` | `pilha` | giro |
| nave que gira nos três eixos | `cena3d.js` `T.facesVoxel`, `T.voxels` | `voxel` | giro |
| pista em perspectiva | `cena3d.js` `T.Modo7` | `modo7` | giro |
| sprites 2D num mundo 3D | `gpu.js` `T.HD2` | `hd2d` | giro |
| boneco de peças articuladas | `cena3d.js` `T.monta`, `T.POSES`, `T.passada` | `boneco` | giro |
| TV de tubo | `gpu.js` `T.Tubo` | `tubo` | imagem |
| mudar largura sem esticar | `imagem.js` `T.costuras` | `costura` | imagem |
| trocar roupa em toda a animação | `imagem.js` `T.assaUV`, `T.vesteUV` | `pele` | imagem |
| partida salva numa foto | `imagem.js` `T.escreveFoto`, `T.leFoto` | `foto` | imagem |
| arte com defeito (contorno, grade, folha, cenário) | `imagem.js` `T.consertaContorno`, `T.achaGrade`, `T.fatia`, `T.recortaObjeto` | `conserto` | imagem |
| trocar a caixa provisória pelo desenho | — | `troca` | imagem |

`referencias/api.md` tem a assinatura de tudo, tirada do código.

## A biblioteca

- Cada arquivo põe funções em `globalThis.Tec` (`T`). No navegador: `<script src="lib/base.js"></script>` e depois os outros. No Node: `require('./lib/base.js')` e depois os outros; o último `require` devolve tudo.
- `base.js` vem sempre primeiro. Dependências além dele: `imagem.js` e `cena3d.js` usam `natureza.js` (`T.pedacos`, `T.contorna`).
- Imagem é `{w, h, d}`, com `d` em RGBA de 8 bits, igual ao `ImageData`. Nada depende da página, menos `luz.js` e `gpu.js` (WebGL2).
- Os nomes são em português. Constantes em maiúsculas (`T.GOLPE`, `T.PLATAFORMA`…) são os valores padrão: copie e mude, não edite o original.

## Regras que valem para tudo

- **Passo fixo de 1/60 s** para a lógica; o desenho só lê. Conte passos, não quadros desenhados. Uma aproximação suave é `1 - exp(-taxa * dt)`, nunca uma fração fixa por quadro.
- **Guarde a tecla apertada** até o próximo passo fixo, senão o aperto se perde.
- **Some em fração, desenhe em inteiro.** Arredonde só na hora de desenhar, e a câmera e os objetos pelo mesmo arredondamento.
- **Um tamanho de pixel na tela.** Arte, luz, sombra, partícula e texto na mesma grade.
- **Transparência parcial suja a pixel art.** Prefira pontilhado (matriz de Bayer), degraus ou troca por índice de cor.
- **Sorteio com semente** pela posição (`T.hash(semente, x, y)`), para o mapa não mudar ao recarregar.
- **O efeito não muda a regra.** Colisão, alcance e tempo do jogo ficam iguais com o efeito ligado ou desligado.
- **Calcule uma vez o que não muda** (distância, neve, relevo, fatias giradas) e guarde.
- **Acessibilidade:** tremor, clarão e pisca precisam poder ser desligados; nada pisca mais de 3 vezes por segundo em área grande.
- **Um efeito por vez.** Ligue, confira e só então ligue o próximo.

## Fazer a arte

Arte parada: skill `weasel`. Animação: monte no Blender e gere a folha 2D. Exemplos no projeto de origem, `C:/Users/brleb/Documents/Projects/GameTests/laboratorio` (`sprites/`, `blender/`), que também tem a galeria completa em `demo.html`.
