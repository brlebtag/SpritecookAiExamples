# Levar para Godot e Unity

A lib foi testada em JavaScript. As equivalências abaixo são o mapa da tradução; **rode a conferência no motor** depois de traduzir.

## Ajustes do projeto
| | Godot 4 | Unity |
|---|---|---|
| Resolução | Stretch Mode `viewport`, Scale Mode `integer`, base fixa | Pixel Perfect Camera na resolução base |
| Filtro | Default Texture Filter `Nearest` | Filter Mode `Point`, Compression `None`, sem mip maps, mesmo Pixels Per Unit |
| Encaixe | Snap 2D Transforms e Vertices to Pixel | Upscale Render Texture ou Pixel Snapping |
| Dado em textura (normal, índice, tabela) | Lossless, HDR 2D desligado, sem `fix_alpha_border` | sRGB desligado |

## Equivalências
| Na lib | Godot 4 | Unity |
|---|---|---|
| passo de 1/60 | `_physics_process` | `FixedUpdate`, com o aperto guardado no `Update` |
| 120 passos (pano) | `Engine.physics_ticks_per_second = 120` ou 2 voltas | `Time.fixedDeltaTime = 1/120` ou 2 voltas |
| `corpo.bate(dx, dy)` | `test_move` | `Rigidbody2D.Cast`, `Physics2D.BoxCast` |
| cola na rampa | `floor_snap_length` | `BoxCast` curto para baixo |
| impulso da plataforma | `PLATFORM_ON_LEAVE_ADD_UPWARD_VELOCITY` | somar à mão |
| `chao(x)` das pernas | `intersect_ray` | `Physics2D.Raycast` |
| trava do golpe | `process_mode = PROCESS_MODE_DISABLED` nos dois | desligar os scripts e `Animator.speed = 0` |
| pintar pixels por conta | `Image` + `ImageTexture.update()` | `Texture2D.SetPixels32` + `Apply()` |
| índice ou UV | `canvas_item`, `texelFetch` | `Load()` no shader |
| descartar pixel | `discard` | `clip()` |
| multiplicar | `render_mode blend_mul` | `Blend DstColor Zero` |
| somar | `BLEND_MODE_ADD`; com cobertura, `blend_premul_alpha` | `Blend SrcAlpha One`; `Blend One OneMinusSrcAlpha` |
| moldura de 9 | `NinePatchRect`, eixos em `Tile` | `Image` tipo `Tiled` com borda |
| dois buffers (rastro) | dois `SubViewport` com `UPDATE_ONCE` | dois `RenderTexture` e `Graphics.Blit` |
| ordem pela base | `y_sort_enabled` | Transparency Sort Axis (0, 1, 0), pivô no pé |
| fundo em camadas | `Parallax2D` | script em `LateUpdate` |
| relevo | `CanvasTexture`, `PointLight2D` com altura | textura secundária `_NormalMap`, URP 2D |
| cartão HD-2D | `Sprite3D` com shader próprio e pivô no pé | quad com recorte de alfa |
| fatias | `draw_set_transform_matrix` + `draw_texture_rect_region` | um `SpriteRenderer` por fatia |

## Armadilhas
- **Eixo y:** a lib tem y para baixo, como o Godot 2D. No Unity, y é para cima: inverta dy, os ângulos e a ordem das linhas da textura.
- **Espaço de cor:** com HDR 2D (Godot) ou Linear (Unity), as misturas ficam diferentes; converta uma vez só ou desligue.
- **Teste sem janela** não desenha: teste as contas como função pura, e a imagem com a janela aberta.
- No Godot, uma ação apertada por script num passo só conta como "acabou de apertar" no passo seguinte.
- No shader `canvas_item` do Godot, `COLOR` já vem com a textura: não multiplique de novo.
- Inteiros: `T.hash` e `T.dado` usam conta de 32 bits com sinal. Em GDScript (64 bits), corte com `& 0xFFFFFFFF`.
