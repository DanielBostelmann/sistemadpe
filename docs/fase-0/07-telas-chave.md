# Fase 0 · 07 · Telas-chave: especificação de protótipo

| Item | Valor |
|---|---|
| Produto | Plataforma DPE (Divisão de Projetos Estruturais · PMRO) |
| Documento | Wireframe textual das telas-chave, catálogo de componentes e critérios de aceite visual |
| Versão | 0.1 · proposta para a revisão de design prevista em PRD 11.1F |
| Data | 01/12/2026 |
| Fontes | `docs/prd/ETAPA-2-PRD-completo.md` (PRD v2.0) e `docs/prd/DECISOES-questionario.md` (D01–D46) |
| Status | Não aprovado. O tema visual final depende do setor competente da PMRO e o brasão depende de autorização [D45] |

## 0. Como usar este documento

- Este documento orienta a implementação das telas nas Entregas 1 a 3 e serve de roteiro para a revisão de design de 11.1F. Ele não substitui o PRD: em caso de divergência, valem o PRD e as decisões D01–D46.
- Marcações usadas:
  - **[Dnn]** e **[RF-nnn]**: decisão ou requisito do PRD que a tela atende.
  - **[PRD x.y]**: seção do PRD.
  - **[REC]**: proposta de design deste documento. Não é regra institucional e pode ser alterada pela revisão de design.
  - **[VAL]**: ponto que precisa de validação antes da implementação (lista na seção 7).
- Todos os nomes, números de processo, unidades, empresas e valores são **fictícios** [D31].
- Componentes citados pelo nome do **shadcn/ui** (Tailwind CSS) [D40]. Ícones da biblioteca **lucide-react**, padrão do shadcn/ui, como biblioteca única de ícones [PRD 11.1A][REC]. Os nomes de ícones são indicativos e serão confirmados na implementação.
- As telas seguem o mesmo roteiro: objetivo, perfis, entrega, disposição (ASCII), blocos e componentes, dados exibidos, ações, estados, microinterações, acessibilidade e critérios de aceite visual (CA).

---

## 1. Fundamentos visuais

### 1.1 Tokens de cor

Os valores ficam num único ponto de configuração (variáveis CSS do tema) [PRD 11.1].

| Token | Hex | Papel principal | Restrição |
|---|---|---|---|
| `marinho-900` | `#0A1A33` | Menu lateral, faixa de destaque do dashboard, fundo do login, texto de máxima ênfase | — |
| `marinho-800` | `#10284D` | Hover do menu, segunda parada de gradientes escuros | — |
| `marinho-700` | `#173A6B` | Item ativo do menu, níveis do organograma, série principal de gráficos sobre branco | Não usar como fundo de vidro com texto ouro (ver 1.9) |
| `royal-600` | `#1F4FBF` | Botão primário, links, anel de foco sobre superfícies claras, fase atual | Não usar sobre fundos marinho (2,42:1) |
| `royal-500` | `#2F64D8` | Hover do botão primário e dos links | Sobre marinho-900 só como elemento não textual grande (3,26:1) |
| `celeste-400` | `#4FA8E0` | Gráficos e realces sobre fundo marinho, anel de foco no menu | **Nunca como texto sobre branco** (2,62:1); não usar como única marca de dado sobre branco |
| `celeste-200` | `#BFE3F7` | Fundo de badges informativos, seleção de linha, rótulos sobre marinho | — |
| `verde-700` | `#146C43` | Texto e ícone de sucesso, aprovação, execução; fundo do badge "Encerrado" | Não usar sobre marinho (2,69:1) |
| `verde-100` | `#DDF3E7` | Fundo de badges positivos; texto de tendência positiva sobre marinho | — |
| `ouro-500` | `#D4A421` | Realce institucional sobre marinho, indicador do item ativo, fundo do badge "Alta" com texto grafite-800 | **Nunca como texto sobre branco** (2,30:1) |
| `ouro-700` | `#8A6508` | Versão de ouro para texto e ícone sobre branco (alertas, espera) | — |
| `ouro-100` | `#FBF0CF` | Fundo de avisos e badges de espera | — |
| `vermelho-700` | `#B42318` | Erro, prioridade crítica, ação destrutiva | — |
| `vermelho-100` | `#FDE7E5` | Fundo de erro e de badge "Cancelado"; texto de tendência negativa sobre marinho | — |
| `prata-300` | `#C5CCD6` | Divisórias e bordas decorativas | **Não serve como borda de controle** (1,62:1 sobre branco) |
| `prata-100` | `#EEF1F5` | Fundo da área de conteúdo, trilhas de progresso, cabeçalho de tabela | — |
| `branco` | `#FFFFFF` | Cards, cabeçalho, superfícies de formulário | — |
| `grafite-800` | `#262B33` | Texto principal | — |
| `grafite-600` | `#4A5260` | Texto secundário, borda de campos de formulário, contorno de elementos previstos | — |

### 1.2 Pares de contraste verificados

Valores calculados pela fórmula de luminância relativa da WCAG 2.x para esta especificação. Eles não dispensam a verificação automática nas telas implementadas [PRD 11.1F]. Limites: texto normal ≥ 4,5:1; texto grande (≥ 24 px, ou ≥ 18,66 px em negrito) e elementos não textuais ≥ 3:1.

**Aprovados para texto normal**

| Texto ou elemento | Fundo | Razão |
|---|---|---|
| grafite-800 | branco / prata-100 | 14,23 / 12,56 |
| grafite-600 | branco / prata-100 | 7,87 / 6,95 |
| branco | marinho-900 / marinho-800 / marinho-700 | 17,38 / 14,66 / 11,33 |
| branco | royal-600 / royal-500 | 7,17 / 5,34 |
| royal-600 | branco / prata-100 / celeste-200 | 7,17 / 6,33 / 5,31 |
| marinho-900 | celeste-200 / prata-100 | 12,86 / 15,34 |
| celeste-200 | marinho-900 / marinho-800 / marinho-700 | 12,86 / 10,85 / 8,39 |
| prata-300 | marinho-900 / marinho-800 | 10,74 / 9,06 |
| prata-100 | marinho-900 / marinho-800 | 15,34 / 12,94 |
| ouro-500 | marinho-900 / marinho-800 / marinho-700 | 7,56 / 6,37 / 4,93 |
| grafite-800 | ouro-500 | 6,19 |
| marinho-900 | ouro-500 | 7,56 |
| ouro-700 | branco / prata-100 / ouro-100 | 5,32 / 4,70 / 4,68 |
| verde-700 | branco / verde-100 / prata-100 | 6,45 / 5,54 / 5,69 |
| branco | verde-700 | 6,45 |
| vermelho-700 | branco / vermelho-100 / prata-100 | 6,57 / 5,55 / 5,80 |
| branco | vermelho-700 | 6,57 |
| verde-100 / vermelho-100 | marinho-900 / marinho-700 | 14,94 e 14,68 / 9,74 e 9,57 |
| celeste-400 | marinho-900 / marinho-800 | 6,63 / 5,59 |
| marinho-900 / grafite-800 | celeste-400 | 6,63 / 5,43 |
| grafite-600 | celeste-200 / verde-100 / ouro-100 / vermelho-100 | 5,83 / 6,77 / 6,92 / 6,65 |

**Aprovados só para texto grande ou elemento não textual (3:1 a 4,5:1)**

| Elemento | Fundo | Razão |
|---|---|---|
| celeste-400 | marinho-700 | 4,32 |
| royal-500 | marinho-900 | 3,26 |
| ouro-500 | royal-600 | 3,12 |

**Reprovados (não usar)**

| Elemento | Fundo | Razão |
|---|---|---|
| ouro-500 | branco | 2,30 |
| celeste-400 | branco / prata-100 | 2,62 / 2,31 |
| branco | celeste-400 | 2,62 |
| prata-300 (como borda de controle) | branco | 1,62 |
| verde-700 | marinho-900 | 2,69 |
| royal-600 | marinho-900 | 2,42 |
| celeste-400 | royal-600 | 2,73 |

### 1.3 Regras de uso de cor

1. Ouro-500 e celeste-400 nunca aparecem como texto sobre branco ou prata. Sobre superfícies claras, o ouro de texto é ouro-700 [D45][PRD 11.1E].
2. Cor nunca é o único indicador de estado, prioridade, tendência ou sincronização. Todo indicador tem texto e ícone [PRD 11.1E].
3. Bordas de campos, caixas de seleção, botões secundários e outros controles usam grafite-600 (7,87:1). Prata-300 fica restrito a divisórias e contornos decorativos de cards [REC][VAL-04]. Para o VAL-04, o documento 06 propõe o token `prata-500` (#7B8494, 3,77:1) como borda leve alternativa.
4. Em gráficos sobre fundo claro, as séries usam marinho-700, royal-600, verde-700, ouro-700, vermelho-700 e grafite-600. Celeste-400 e ouro-500 só entram em gráficos sobre fundo marinho-900 ou marinho-800 [REC].
5. No máximo três famílias de cor em destaque por bloco (por exemplo, marinho, royal e um semântico), para manter o equilíbrio cromático de D45 [REC].

### 1.4 Tipografia [REC]

| Papel | Tamanho / altura de linha | Peso | Uso |
|---|---|---|---|
| Display KPI | 36 / 40 px | 600 | Valor dos cards de KPI |
| Título de página (h1) | 24 / 32 px | 600 | Nome da tela ou número do processo |
| Título de bloco (h2) | 20 / 28 px | 600 | Cabeçalho de card ou seção |
| Subtítulo (h3) | 16 / 24 px | 600 | Grupos dentro de blocos |
| Corpo | 16 / 24 px | 400 | Texto padrão, campos de formulário |
| Corpo compacto | 14 / 20 px | 400 | Tabelas, metadados |
| Legenda | 12 / 16 px | 500 | Rótulos de gráfico, data de atualização (nunca para informação essencial isolada) |

- Família sem serifa com números tabulares para KPIs, prazos e tabelas (`font-variant-numeric: tabular-nums`). A família exata é [VAL-01].
- O tamanho base é 16 px por causa do público com baixa familiaridade digital [PRD 11.7]. O ajuste de fonte do usuário (100%, 112,5% e 125%) escala toda a tipografia por `rem` [PRD 10.8].

### 1.5 Espaçamento, raio e elevação [REC]

- Grade de 4 px (escala do Tailwind). Espaço interno de card: 24 px no desktop e 16 px no celular. Distância entre blocos: 24 px.
- Raio: 12 px em cards e diálogos, 8 px em botões e campos, raio total em badges de estado.
- Elevação com sombra tingida de marinho, nunca preta pura:

| Nível | Uso | Sombra |
|---|---|---|
| 0 | Superfícies planas, tabelas | nenhuma |
| 1 | Card em repouso | `0 1px 2px rgba(10,26,51,.06), 0 1px 3px rgba(10,26,51,.10)` |
| 2 | Card em hover, cabeçalho fixo do processo | `0 4px 8px rgba(10,26,51,.08), 0 2px 4px rgba(10,26,51,.06)` |
| 3 | Popover, menu suspenso, Sheet, diálogo | `0 12px 24px rgba(10,26,51,.14), 0 4px 8px rgba(10,26,51,.08)` |

- No modo de campo (PWA no celular), só os níveis 0 e 1 [PRD 11.1E].

### 1.6 Movimento [D45][PRD 11.1D, 11.1E]

| Token | Duração | Uso |
|---|---|---|
| `motion-instant` | 100 ms | Pressão de botão, troca de cor em hover |
| `motion-fast` | 150 ms | Hover de cards e menus, abertura de tooltip |
| `motion-base` | 200 ms | Abertura de Popover, Sheet, Accordion, expansão de nó do organograma |
| `motion-max` | 300 ms | Entrada de blocos, contadores de KPI, transição de gráficos ao filtrar. **Nenhuma animação passa deste valor** |

- Curva padrão `cubic-bezier(0.2, 0, 0, 1)` (saída suave). Saídas usam 75% da duração de entrada.
- Entrada escalonada: atraso de 40 ms entre itens, no máximo 6 itens escalonados por bloco. Os demais entram juntos [REC].
- Indicadores contínuos de carregamento (brilho do esqueleto, barra indeterminada, ícone giratório) não são interações: usam ciclo lento de cerca de 1,5 s, baixo contraste e param quando a operação termina ou com reduzir movimento [REC].
- Só se animam `opacity` e `transform`. Largura, altura e posição de layout não são animadas, para não prejudicar o desempenho de 10.1 [REC].
- **Reduzir movimento**: vale quando o sistema operacional indica `prefers-reduced-motion: reduce` ou quando o usuário ativa a opção no menu do perfil [PRD 10.8]. Nesse caso, nenhuma animação de entrada, contador, brilho de carregamento ou transição de gráfico é executada. Restam apenas trocas de cor e opacidade de até 100 ms, sem deslocamento [PRD 11.1F].
- Implementação: variantes `motion-safe:` e `motion-reduce:` do Tailwind para CSS. Para animações em JavaScript (contadores, gráficos), consultar a mesma preferência antes de animar.

### 1.7 Foco e alvos de toque

- Anel de foco de 2 px com afastamento de 2 px: royal-600 sobre superfícies claras e ouro-500 sobre marinho. Usa `:focus-visible` e nunca é removido [PRD 10.8].
- O elemento focado nunca fica escondido sob o cabeçalho fixo ou sob a barra inferior. Usar `scroll-padding-top` e `scroll-padding-bottom` com a altura dessas barras (WCAG 2.2, critério 2.4.11).
- Alvos de toque: mínimo de 24 × 24 px em todas as telas (WCAG 2.2, critério 2.5.8). Na tela de campo e no celular, 44 × 44 px [REC].

### 1.8 Pontos de quebra [REC]

| Faixa | Largura | Nome usado neste documento |
|---|---|---|
| Celular | < 768 px (referência 360 × 800 e 390 × 844) | celular |
| Tablet | 768 a 1279 px (referência 820 × 1180 e 1024 × 768) | tablet |
| Desktop | ≥ 1280 px (referência 1366 × 768 e 1920 × 1080) | desktop |

Todas as telas funcionam a partir de 320 px de largura sem rolagem horizontal, exceto tabelas largas, que rolam dentro do próprio contêiner (WCAG 2.2, critério 1.4.10). A matriz de dispositivos homologados ainda será definida [PRD 10.9][VAL-20].

### 1.9 Vidro (glassmorphism) e gradientes

- **Permitido** apenas em elementos de destaque: cards de KPI da faixa escura do dashboard e cartão de boas-vindas do "Meu trabalho".
- Especificação: fundo branco a 8% de opacidade, desfoque de 12 px, borda branca a 12%, sempre sobre gradiente marinho-900 → marinho-800. Sobre essa mistura, branco tem 14,03:1, celeste-200 10,39:1 e ouro-500 6,10:1 (pior caso no marinho-800: 11,62, 8,60 e 5,05).
- **Proibido** sobre marinho-700 com texto ouro-500 (3,90:1), atrás de textos longos, tabelas, formulários, cabeçalho fixo e conteúdo que rola por baixo, e em todo o modo de campo [PRD 11.1E].
- Gradientes: só entre tons vizinhos da mesma família (marinho-900 → marinho-800, royal-600 → royal-500), em ângulo suave. Texto sobre gradiente é verificado contra a parada mais clara.

### 1.10 Mapeamento para o tema do shadcn/ui [REC]

| Variável do tema | Token |
|---|---|
| `--background` | prata-100 (área de conteúdo) |
| `--card`, `--popover` | branco |
| `--foreground`, `--card-foreground` | grafite-800 |
| `--primary` / `--primary-foreground` | royal-600 / branco |
| `--secondary` / `--secondary-foreground` | prata-100 / marinho-900 |
| `--muted` / `--muted-foreground` | prata-100 / grafite-600 |
| `--accent` / `--accent-foreground` | celeste-200 / marinho-900 |
| `--destructive` | vermelho-700 |
| `--border` | prata-300 (somente decorativa) |
| `--input` | grafite-600 |
| `--ring` | royal-600 |
| `--sidebar` / `--sidebar-foreground` | marinho-900 / prata-100 |
| `--sidebar-primary` / `--sidebar-primary-foreground` | ouro-500 / marinho-900 |
| `--sidebar-accent` / `--sidebar-accent-foreground` | marinho-700 / branco |
| `--sidebar-border` / `--sidebar-ring` | marinho-700 / ouro-500 |
| `--chart-1` a `--chart-5` (fundo claro) | marinho-700, royal-600, verde-700, ouro-700, vermelho-700 |

Botões:

| Variante | Fundo | Texto | Borda | Hover |
|---|---|---|---|---|
| Primário | royal-600 | branco | — | royal-500 |
| Secundário | branco | marinho-900 | grafite-600 | prata-100 |
| Fantasma | transparente | royal-600 | — | prata-100 |
| Destrutivo | vermelho-700 | branco | — | vermelho-700 com sombra nível 2 |
| Sobre marinho | marinho-700 | branco | celeste-400 | marinho-800 |

---

## 2. Catálogo de componentes padronizados

Os componentes abaixo são os únicos usados para cada finalidade em todas as telas [PRD 11.7]. Uma tela não cria variação local sem passar pela revisão de design.

### 2.1 Card de KPI

**Base shadcn/ui:** `Card`, `Tooltip`, `Popover` (definição), `Button` (variante link), gráfico de tendência opcional.

```
+--------------------------------------------+
| Quantos processos estão parados?      (i)  |  <- título em forma de pergunta (h3)
|                                            |
| 9                     ^ +2 vs. mês anterior|  <- valor (Display KPI) e tendência
|                         (piora)            |
| 3 já escalonados à Chefia                  |  <- detalhe
| ............ mini gráfico (decorativo) ... |
| Meta: em definição (período de medição)    |  <- regra D43
| Atualizado 01/12 09:40 · Ver lista >       |  <- data e drill-down
+--------------------------------------------+
```

- **Anatomia:** título em forma de pergunta acionável [PRD 11.4]; valor; unidade; tendência com seta, texto e sentido ("melhora" ou "piora"); detalhe; mini gráfico opcional; meta; data de atualização; link "Ver lista" que abre os registros que compõem o número [PRD M14].
- **Definição:** o botão (i) abre `Popover` com definição, fórmula resumida, fonte e filtros aplicados [RF-121][PRD M14].
- **Meta:** nos primeiros 3 meses de produção, o card mostra "Meta: em definição (período de medição)" e não desenha linha de meta [D43].
- **Variantes:**
  - *Padrão:* fundo branco, elevação 1, título grafite-800, valor marinho-900, tendência em verde-700 (melhora), vermelho-700 (piora) ou grafite-600 (estável), sempre com ícone `TrendingUp`, `TrendingDown` ou `Minus` e texto.
  - *Destaque:* vidro sobre a faixa marinho (1.9), título celeste-200, valor branco, realce ouro-500 no ícone do indicador, tendência em verde-100 ou vermelho-100 com ícone e texto.
  - *Compacto:* sem mini gráfico e sem detalhe, para "Meu trabalho" e celular.
- **Estados:** carregando (esqueleto com as mesmas dimensões); sem dados ("Nenhum registro no período"); erro ("Não foi possível calcular. Tentar novamente"); valor parcial por permissão (nota "Considera apenas processos que você pode ver", PRD M14).
- **Movimento:** contador de 0 ao valor em até 300 ms na primeira exibição; hover eleva para nível 2 com deslocamento de 1 px em 150 ms. Com reduzir movimento, o valor aparece pronto.
- **Acessibilidade:** o card inteiro não é um link; o link "Ver lista" tem nome completo ("Ver lista de processos parados além do limite"). O mini gráfico tem `aria-hidden="true"`, e a tendência é lida como texto ("Aumentou 2 em relação ao mês anterior, piora"). O contador atualiza o valor real no DOM desde o início, para leitores de tela não anunciarem números intermediários.
- **CA-C1:** nenhum card sem data de atualização, definição acessível e link de lista; nenhuma tendência só com cor.

### 2.2 Tabela com filtros

**Base shadcn/ui:** padrão `data-table` (`Table` com TanStack Table), `Input` de pesquisa, `Popover` + `Command` para filtros facetados, `Badge` para filtros ativos, `DropdownMenu` para colunas e exportação, `Pagination`, `Checkbox` para seleção em lote, `Skeleton`.

```
+---------------------------------------------------------------------------------+
| [Pesquisar nº DPE, SEI, palavra-chave...]  [Prioridade v] [Fase v] [Estado v]   |
| [Responsável v] [+ Filtros]          [Colunas v] [Salvar filtro] [Exportar v]   |
| Filtros ativos: (Prioridade: Alta x) (Estado: Ativo x)   Limpar tudo            |
| Ordenado por: prioridade > prazo externo > aceitação (i)  [Restaurar ordem]     |
+---+------------------+----------+-----------+---------------+---------+---------+
|[ ]| Processo         | Prior.   | Fase      | Estado        | Prazo   | Resp.   |
+---+------------------+----------+-----------+---------------+---------+---------+
|[ ]| DPE-2026-03-0042 | [Alta]   | Proj. arq.| [Aguard. unid]| 30/04   | M.Teste |
|   | Reforma do aloj. |          |           |               | 18 dias |         |
+---+------------------+----------+-----------+---------------+---------+---------+
| Mostrando 1-25 de 128         [<] 1 2 3 4 5 [>]          Linhas por página [25v]|
+---------------------------------------------------------------------------------+
```

- **Conteúdo e filtros:** pesquisa simples e filtros avançados com os campos de PRD 11.5 (número DPE, SEI, unidade, cidade, CPF/CNPJ autorizado, prioridade, fase, estado, responsável, tempo sem movimentação, tipo, prazo, palavra-chave). Filtros ativos aparecem como chips removíveis.
- **Filtros salvos:** nome, dono e escopo de compartilhamento conforme permissão [PRD 11.5].
- **Colunas configuráveis**, ordenação por coluna, paginação no servidor e seleção em lote só para ações permitidas ao perfil.
- **Ordem padrão:** nas listas de processos, segue RF-021D [D14]. A linha "Ordenado por" explica a regra num `Popover` e informa que a ordem não impede outra distribuição pela Chefia. Se o usuário ordenar por coluna, aparece "Restaurar ordem padrão".
- **URL reproduzível:** filtros e página vão para a URL, mas CPF, nome de pessoa e texto livre nunca vão. Nesses casos a URL guarda o identificador opaco de um filtro salvo [PRD 11.5].
- **Exportação:** usa os mesmos filtros e permissões e identifica emissor e data [PRD M14].
- **Visual:** cabeçalho prata-100 com texto grafite-800 em 14 px semibold; linhas brancas com divisória prata-300; hover de linha prata-100; linha selecionada celeste-200 com marcador lateral royal-600; zebrado desligado. Sem vidro e sem sombra sob a tabela.
- **Celular:** cada linha vira um card empilhado com número, título, badges de prioridade e estado, prazo e responsável. Os filtros abrem num `Sheet` inferior.
- **Estados:** vazio sem filtros (orientação e ação principal, por exemplo "Nenhum processo ainda. Quando a triagem aceitar uma demanda, ela aparece aqui"); vazio com filtros ("Nenhum resultado para estes filtros. Limpar filtros"); carregando (10 linhas de esqueleto); erro (alerta acima da tabela, sem apagar os filtros).
- **Movimento:** linhas novas entram com opacidade em 150 ms; ao trocar de página, só o corpo da tabela troca. Sem animação de reordenação.
- **Acessibilidade:** `<table>` semântica com `<caption>` (pode ser visualmente oculta); `aria-sort` no cabeçalho ordenado; a primeira célula da linha é cabeçalho de linha; o link do processo é o número DPE; checkbox com rótulo "Selecionar DPE-2026-03-0042"; contagem de resultados anunciada em região `aria-live="polite"` após filtrar.
- **CA-C2:** com 200% de zoom em 1280 px, filtros e paginação continuam acessíveis; a URL de uma pesquisa por CPF não contém o CPF.

### 2.3 Badge de estado do processo [D10]

**Base shadcn/ui:** `Badge` com variantes do tema. Formato de pílula (raio total), fundo suave, ícone à esquerda e texto. Estados com motivo e prazo mostram o prazo no próprio badge ou num `Tooltip`.

| Estado [D10] | Fundo | Texto e ícone | Ícone (lucide) | Complemento exibido |
|---|---|---|---|---|
| Rascunho | prata-100, borda prata-300 | grafite-600 | `PencilLine` | — |
| Enviado para triagem | celeste-200 | marinho-900 | `Send` | Protocolo |
| Devolvido para complementação | ouro-100 | ouro-700 | `Undo2` | Prazo da complementação |
| Em triagem | celeste-200 | marinho-900 | `ScanSearch` | Nível 1, 2 ou 3 |
| Ativo | verde-100 | verde-700 | `CirclePlay` | — |
| Aguardando ação interna | ouro-100 | ouro-700 | `Hourglass` | "até dd/mm" |
| Aguardando unidade demandante | ouro-100 | ouro-700 | `Building2` | "até dd/mm" |
| Aguardando órgão ou setor externo | ouro-100 | ouro-700 | `Landmark` | "até dd/mm" |
| Suspenso | prata-100, borda grafite-600 | grafite-800 | `CirclePause` | "revisão em dd/mm" |
| Sobrestado | prata-100, borda grafite-600 | grafite-800 | `OctagonPause` | "revisão em dd/mm" |
| Cancelado | vermelho-100 | vermelho-700 | `CircleX` | — |
| Encerrado | verde-700 | branco | `CircleCheck` | — |
| Arquivado | prata-100, borda prata-300 | grafite-600 | `Archive` | — |

- O mapeamento de cores é proposta [REC][VAL-03]. Os três estados de espera compartilham a cor e se distinguem pelo ícone e pelo texto.
- Prazo vencido num estado de espera acrescenta o sufixo "· prazo vencido" com ícone `AlarmClock` em vermelho-700 [D10][D11].
- A fase técnica nunca vai dentro do badge de estado. Ela aparece ao lado, como texto ("Projeto arquitetônico · Aguardando unidade demandante") [PRD 5.4.2].
- **Acessibilidade:** o ícone é decorativo (`aria-hidden`); o texto do badge é o nome completo do estado. Abreviações só em tabelas, com o nome completo em `title` e no texto acessível.
- **CA-C3:** os 13 estados têm texto e ícone distintos; nenhum badge reprova contraste AA.

### 2.4 Badge de prioridade [D05][D06]

**Base shadcn/ui:** `Badge` em formato retangular (raio 8 px), diferente da pílula de estado, para que prioridade e estado não se confundam [REC].

| Prioridade | Fundo | Texto e ícone | Ícone (lucide) |
|---|---|---|---|
| Crítica | vermelho-700 | branco | `OctagonAlert` |
| Alta | ouro-500 | grafite-800 | `ChevronsUp` |
| Média | celeste-200 | marinho-900 | `ChevronUp` |
| Baixa | prata-100, borda grafite-600 | grafite-600 | `ChevronDown` |

Situações complementares, exibidas como segundo badge contornado (fundo branco, borda grafite-600, texto grafite-600) ao lado do badge principal:

| Situação | Texto | Ícone | Regra |
|---|---|---|---|
| Proposta pela triagem | "Proposta" | `FileQuestion` | Antes da homologação [D05] |
| Aguardando homologação do CPOF | "Aguardando homologação" | `ShieldQuestion` | Processo aceito sem homologação [PRD M03] |
| Crítica provisória | "Provisória · ratificar em N dia(s) útil(eis)" | `Clock` | Contagem de 2 dias úteis [D06] |
| Crítica provisória vencida | "Provisória · prazo de ratificação vencido" | `AlarmClock` em vermelho-700 | Prioridade continua crítica, sem rebaixamento [D06] |
| Revisão solicitada | "Revisão de prioridade pendente" | `RefreshCw` | RF-021E; nunca rebaixa sozinha [D15] |

- Demandante vê a **urgência informada** por ele, com rótulo "Urgência informada", e nunca um badge de prioridade como se tivesse sido definida por ele [D05].
- **CA-C4:** a contagem de ratificação usa dias úteis do calendário (RF-013); ao vencer, o badge principal continua "Crítica".

### 2.5 Barra de progresso

**Base shadcn/ui:** `Progress`.

- **Uso:** envio de arquivos [RF-044], preparação da vistoria (download) [RF-073], avanço de entrega por disciplina [RF-039] e percentual físico de medição [RF-100A].
- **Visual:** trilha prata-100 com contorno prata-300; preenchimento royal-600 (6,33:1 contra a trilha); verde-700 quando chega a 100% e a operação está confirmada; vermelho-700 em falha. Altura de 8 px (12 px no celular).
- **Rótulo obrigatório:** texto visível com nome e valor ("Projeto arquitetônico · 62%", "Enviando planta.pdf · 34 de 50 MB"). Em envio retomável, mostra "Pausado: sem conexão. Continua do ponto em que parou" [D17].
- **Indeterminado:** faixa com movimento lateral lento enquanto processa (indicador contínuo, ver 1.6). Com reduzir movimento, faixa estática com o texto "Processando…".
- **Acessibilidade:** `role="progressbar"` com `aria-valuenow`, `aria-valuemin`, `aria-valuemax` e `aria-valuetext`; anúncio em `aria-live="polite"` a cada 25% e na conclusão, nunca a cada ponto percentual.
- **CA-C5:** nenhuma barra sem rótulo textual; o estado concluído tem ícone `CircleCheck` e texto "Concluído".

### 2.6 Linha do tempo [RF-034]

**Base shadcn/ui:** lista ordenada (`<ol>`) com `Separator`, `Avatar`, `Badge`, `Collapsible` para detalhes e `ToggleGroup` para filtros.

```
 Filtrar: [Tudo] [Transições] [Documentos] [Comunicações] [Campo] [Prioridade]
 Ordem: [Mais recentes primeiro v]

 12/03/2027
 (o)-- 14:20  Estado alterado: Ativo -> Aguardando unidade demandante
  |          por Marina Teste · Motivo: falta de planta do imóvel · Prazo: 26/03
  |
 (o)-- 10:05  Documento enviado: PLANTA_DPE-2026-03-0042_REV01_2027-03-12.pdf
  |          por Paulo Exemplo · Ver documento
  |
 (!)-- 09:00  Etapa repetida: Levantamentos (2ª vez)              [Destaque ouro]
  |          por Marina Teste · Motivo: medidas divergentes
```

- **Eventos:** transição de fase e estado, tarefa concluída, documento, despacho e comunicação, prioridade alterada (anterior, nova, motivo, fundamento, homologação), reatribuição, registro de campo, exceção aprovada.
- **Destaques:** etapa pulada ou repetida e exceção aceita têm marcador `TriangleAlert` em ouro-700 com fundo ouro-100 e texto explícito [PRD M04]. Transição crítica mostra aprovador e competência [PRD M04].
- **Visibilidade:** o demandante e os externos veem apenas eventos autorizados, sem notas internas [PRD M03]. A trilha de auditoria completa é outra aba, conforme perfil [RF-132].
- Agrupamento por dia, carregamento por páginas ("Carregar eventos anteriores"), ordem alternável.
- **Movimento:** novos eventos entram com opacidade em 150 ms. Sem animação de linha "desenhando".
- **Acessibilidade:** cada item é `<li>` com data e hora em `<time datetime>`; o marcador é decorativo; o tipo do evento é texto. Os filtros são botões de alternância com `aria-pressed`.
- **CA-C6:** etapa pulada ou repetida aparece com texto "Etapa pulada" ou "Etapa repetida" e motivo, sem depender da cor.

### 2.7 Toast

**Base shadcn/ui:** `Sonner`.

| Variante | Barra lateral e ícone | Ícone | Duração |
|---|---|---|---|
| Sucesso | verde-700 | `CircleCheck` | 5 s |
| Informação | royal-600 | `Info` | 5 s |
| Alerta | ouro-700 | `TriangleAlert` | 8 s |
| Erro | vermelho-700 | `CircleX` | Permanece até ser fechado |

- Fundo branco, elevação 3, barra lateral de 4 px, título curto em grafite-800 e uma linha opcional em grafite-600.
- **Uso:** confirmação de ação concluída ("Tarefa concluída", "Rascunho salvo"), falha recuperável de rede, aviso não bloqueante. Erro de validação de formulário **não** usa toast: aparece junto ao campo. Decisão crítica nunca é confirmada só por toast; a mudança aparece também na tela e na linha do tempo.
- Toast não tem "Desfazer" para atos auditados [REC].
- **Posição:** canto inferior direito no desktop; no celular, acima da barra inferior, sem cobrir o botão principal.
- **Movimento:** entra deslizando 8 px com opacidade em 200 ms; com reduzir movimento, só opacidade.
- **Acessibilidade:** sucesso e informação em `role="status"`; erro em `role="alert"`; a contagem pausa com foco ou mouse sobre o toast; botão de fechar com rótulo "Fechar aviso"; atalho para focar a região de avisos.
- **CA-C7:** nenhum toast de erro some sozinho; nenhum toast cobre o botão principal da tela de campo.

### 2.8 Componentes de apoio

| Componente | Base shadcn/ui | Regra |
|---|---|---|
| Indicador de sincronização | `Badge` + `Tooltip` | Quatro situações com texto e ícone: "No aparelho" (`Smartphone`, grafite-600), "Enviando" (`RefreshCw`, royal-600), "Enviado" (`CloudCheck`, verde-700), "Recusado" (`CloudAlert`, vermelho-700). "Com conflito" só existe a partir da Fase 2 [D23][D34][PRD M09] |
| Diálogo de motivo e prazo | `Dialog` + `Form` + `Textarea` + seletor de data | Obrigatório ao entrar em espera, suspensão ou sobrestamento, ao pular ou repetir etapa e ao reatribuir [D10][RF-032][RF-035]. O botão de confirmar só habilita com os campos válidos |
| Confirmação de ato irreversível ou crítico | `AlertDialog` | Repete o que vai acontecer em uma frase e o efeito ("Esta aceitação gera o número DPE e não pode ser desfeita") [PRD 11.7] |
| Aviso contextual | `Alert` | Variantes informação, alerta e erro com as cores do toast; usado para limites de offline, prazo vencido e dados mascarados |
| Prazo | texto + ícone | "30/04/2027 · faltam 18 dias" (grafite-800); "vence hoje" (ouro-700, `Clock`); "vencido há 3 dias" (vermelho-700, `AlarmClock`). Sempre informa a natureza do prazo externo quando houver (judicial, contratual, orçamentário, autoridade superior) [D14] |
| Dado mascarado | texto | "CPF ***.***.***-12 · oculto pelo seu perfil" com ícone `EyeOff` [D26] |
| Ajuda contextual | `Tooltip` ou `Popover` | Ícone (i) com nome acessível "Ajuda sobre …"; nunca guarda informação obrigatória para concluir a tarefa [PRD 11.7] |

---

## 3. Padrões transversais de estado

Cada tela da seção 4 detalha apenas o que difere destes padrões.

| Estado | Padrão |
|---|---|
| **Vazio** | Ilustração simples monocromática (marinho-700 e prata-300, decorativa), frase do que está vazio, frase do porquê e ação principal quando houver. Nunca "Nenhum dado" sem orientação [PRD 11.5] |
| **Carregando** | Esqueleto com o mesmo desenho do conteúdo final, para não deslocar o layout. Brilho lento do esqueleto (indicador contínuo, ver 1.6); com reduzir movimento, esqueleto estático. Se passar de 5 s, aparece "Ainda carregando…" com opção de cancelar quando a ação permitir [REC]. Metas de tempo de PRD 10.1; orçamento de desempenho da interface em [VAL-22] |
| **Erro** | `Alert` de erro no bloco afetado (não na tela inteira, quando possível), com o que aconteceu, o que fazer e "Tentar novamente". Mostra um código curto de correlação para o suporte, sem dados sensíveis [PRD 10.7]. Dados já digitados são mantidos |
| **Sem permissão** | Para um registro (processo, documento, contrato): mensagem única "Conteúdo não encontrado ou sem acesso para o seu perfil", sem confirmar se o registro existe [RN-013][PRD M14]. Para um módulo: "Seu perfil não inclui este módulo" e link para a visão inicial. Ações sem alçada seguem a regra da tela 7 |
| **Offline (fora da tela de campo)** | Faixa no topo da área de conteúdo, fundo ouro-100, texto ouro-700, ícone `WifiOff`: "Sem conexão com a internet. Você pode continuar lendo esta tela, mas não pode salvar até a conexão voltar". Botões de envio ficam desabilitados com o motivo em texto. O conteúdo digitado fica só na memória da página e não é gravado no aparelho, porque somente a tela de campo tem armazenamento local cifrado [RF-074A][D34][REC] |
| **Sessão expirando** | Aos 28 minutos sem uso, `AlertDialog` "Sua sessão vai encerrar em 2 minutos por segurança" com "Continuar conectado". Aos 30 minutos, a sessão encerra e o login informa o motivo [RF-004B][REC][VAL-08] |

---

## 4. Telas-chave

### Tela 1 · Layout geral (shell)

**Objetivo.** Dar a todas as telas internas a mesma estrutura de navegação, busca, notificações e identificação do perfil ativo, com identidade institucional visível e sem atrapalhar o conteúdo.

**Perfis.** Todos os perfis internos. Externos (setor PMRO, órgão externo, contratada, auditor) usam a variante reduzida descrita na tela 10.

**Entrega.** Entrega 1 [D46].

**Disposição (desktop, menu expandido)**

```
+----------------------------------------------------------------------------------------+
| HOMOLOGAÇÃO · DADOS FICTÍCIOS                                (faixa de ambiente)       |
+--------------------+-------------------------------------------------------------------+
| DPE · PMRO         | [Buscar processo, SEI, protocolo ou unidade...   Ctrl K]          |
| Divisão de Projetos|                          [Sino 3]  [MT  Marina Teste      v]      |
| Estruturais        |                                     Engenheira · DPE              |
+--------------------+-------------------------------------------------------------------+
|  Início            | Início > Demandas e processos > DPE-2026-03-0042  (trilha)        |
| |Meu trabalho  (5) |                                                                   |
|  Demandas e        |                                                                   |
|  processos         |                                                                   |
|  Projetos          |                    ÁREA DE CONTEÚDO (prata-100)                   |
|  Obras e contratos |                                                                   |
|  Campo             |                                                                   |
|  Documentos        |                                                                   |
|  Relatórios        |                                                                   |
|  ----------------  |                                                                   |
|  Organograma       |                                                                   |
|  Administração     |                                                                   |
|  ----------------  |                                                                   |
|  [<<] Recolher     |                                                                   |
+--------------------+-------------------------------------------------------------------+
 "|" à esquerda de "Meu trabalho" = barra ouro-500 do item ativo
```

**Disposição (tablet e menu recolhido)**

```
+----+---------------------------------------------------------------+
|DPE | [Buscar...  Ctrl K]                    [Sino 3] [MT v]        |
+----+---------------------------------------------------------------+
| [] |                                                               |
||[] |                 ÁREA DE CONTEÚDO                              |
| [] |                                                               |
| [] |   (trilho de 72 px com ícones; nome do item em tooltip)       |
| [] |                                                               |
|[>>]|                                                               |
+----+---------------------------------------------------------------+
```

**Disposição (celular)**

```
+------------------------------------------+
| [=]  DPE · PMRO     [Lupa] [Sino 3] [MT] |
+------------------------------------------+
|                                          |
|            ÁREA DE CONTEÚDO              |
|                                          |
+------------------------------------------+
 [=] abre o menu num Sheet à esquerda
```

**Blocos e componentes**

| Bloco | Componentes | Especificação |
|---|---|---|
| Faixa de ambiente | `div` fixa no topo | Só fora da produção: "HOMOLOGAÇÃO · DADOS FICTÍCIOS" ou "DESENVOLVIMENTO · DADOS FICTÍCIOS", fundo ouro-500, texto marinho-900 (7,56:1), 28 px de altura [D31][REC][VAL-19] |
| Menu lateral | `Sidebar` (`SidebarHeader`, `SidebarContent`, `SidebarGroup`, `SidebarMenu`, `SidebarMenuBadge`, `SidebarFooter`, `SidebarRail`) | 264 px expandido, 72 px recolhido. Fundo em gradiente vertical discreto marinho-900 → marinho-800. Texto prata-100, rótulos de grupo celeste-200 em 12 px maiúsculas. Item ativo: fundo marinho-700, barra de 3 px ouro-500 à esquerda, texto branco, ícone ouro-500 (4,93:1). Hover: fundo marinho-800. Contadores: `SidebarMenuBadge` com fundo ouro-500 e texto marinho-900 |
| Itens de navegação | `SidebarMenuButton` | Ordem de PRD 11.2: Início, Meu trabalho, Demandas e processos, Projetos, Obras e contratos, Campo, Documentos, Relatórios e Administração (quando autorizada). Só aparecem os itens que o perfil pode usar. "Organograma" fica no grupo inferior [REC][VAL-15] |
| Marca | Texto | "DPE" em branco 600, "·" em ouro-500, "PMRO" em celeste-200; subtítulo "Divisão de Projetos Estruturais" em prata-300 de 12 px. Recolhido: apenas "DPE". **Sem imagem e sem espaço reservado para o brasão** até a autorização [D45][PRD 11.1][VAL-17] |
| Cabeçalho | `header` fixo, 64 px | Fundo branco sólido, divisória inferior prata-300, elevação 1 ao rolar. Sem vidro, pois o conteúdo rola por baixo (1.9) |
| Busca global | `Button` que abre `CommandDialog` | Atalho Ctrl+K (Cmd+K no macOS) e "/" quando o foco não está num campo. Pesquisa por número DPE, protocolo, SEI, unidade e palavra-chave. Resultados agrupados (Processos, Solicitações, Documentos, Unidades), cada um com número, título curto, badges de estado e prioridade. Só retorna o que o usuário pode ver, sem trechos de conteúdo restrito [PRD 8.3]. Indisponível para órgão externo e contratada [D42]. Escopo para demandante e setor PMRO em [VAL-18] |
| Central de notificações | `Button` com contador + `Popover` (desktop) ou `Sheet` (celular) + `Tabs` | Abas "Não lidas", "Todas" e "Arquivadas". Item: ícone e tipo do evento, número do processo, título (conteúdo completo só dentro da plataforma e conforme permissão), data relativa, marcador "Urgente" com ícone `Siren` e texto. Ações por item: marcar como lida, **registrar ciência** (separada da leitura, RN-017), arquivar. Rodapé: "Ver todas" (página completa) e "Preferências de aviso" [RF-122][RF-128][D35] |
| Seletor de perfil e unidade | `DropdownMenu` com `Avatar` | Mostra nome, perfil ativo e unidade ou escopo. Quando o usuário tem mais de um perfil, lista "Trocar perfil" com perfil, escopo e validade [RF-003]. Delegação ativa aparece como linha destacada "Atuando por delegação de Chefe Fictício até 15/03/2027" com ícone `UserCheck` [RF-008]. Também reúne: Tamanho do texto (100%, 112,5%, 125%), Reduzir movimento (segue o sistema por padrão), Preferências de aviso, Instalar aplicativo (orienta o iPhone a adicionar à tela inicial, D35), Vincular Telegram (Entrega 3, D35) e Sair |
| Trilha | `Breadcrumb` | Mostra o caminho a partir do item do menu; no celular, só o nível anterior ("< Demandas e processos") |
| Região de avisos | `Sonner` | Ver 2.7 |

**Dados exibidos.** Nome e perfil ativo do usuário; unidade ou escopo; contadores por item de menu (por exemplo, tarefas em "Meu trabalho"); número de notificações não lidas; ambiente.

**Ações.**

- *Primárias:* navegar; buscar; abrir notificações.
- *Secundárias:* recolher e expandir o menu (a preferência fica salva no aparelho, pois não é dado sensível); trocar de perfil (recarrega a visão inicial do novo perfil, PRD 4.2); ajustar texto e movimento; sair.

**Estados.**

- *Carregando:* menu e cabeçalho aparecem de imediato; só o conteúdo usa esqueleto.
- *Sem notificações:* "Você está em dia. Novas notificações aparecem aqui".
- *Offline:* faixa de 3 com o ícone `WifiOff`; a busca mostra "A busca precisa de conexão".
- *Sem permissão:* itens não autorizados não aparecem no menu; acesso por URL direta segue o padrão de 3.
- *Erro na central de notificações:* mensagem no próprio Popover, sem afetar a tela.

**Microinterações e animações.**

- Recolher e expandir o menu: transição de largura substituída por `transform` do conteúdo do menu em 200 ms; o conteúdo principal se reposiciona sem animação [REC].
- Hover em item do menu: troca de fundo em 150 ms; o ícone do item ativo não se move.
- Contador de notificações: ao chegar notificação urgente, o sino faz um único pulso de escala (1 → 1,08 → 1) em 300 ms. Com reduzir movimento, só a troca do número.
- Popover e Sheet: opacidade e deslocamento de 4 px em 200 ms.
- A atualização de contadores usa verificação leve de versão, com intervalo maior quando a aba está ociosa e pausa quando ela está oculta. Nada de consulta a cada poucos segundos [D40][PRD 10.2].

**Acessibilidade.**

- Primeiro elemento focável: "Pular para o conteúdo". Regiões com `nav` ("Navegação principal"), `header`, `main` e `aside` quando houver.
- Item ativo com `aria-current="page"`. No modo recolhido, cada ícone tem nome acessível igual ao rótulo, e o tooltip aparece também com foco de teclado.
- Botão do sino com `aria-label="Notificações, 3 não lidas"`; chegada de notificação urgente anunciada em `aria-live="polite"`, no máximo uma vez a cada 30 s para não sobrecarregar o leitor de tela [REC].
- Sheet do menu no celular: foco vai para o primeiro item, Esc fecha, o foco volta ao botão de origem e o conteúdo atrás fica inerte.
- Busca: o `CommandDialog` anuncia a quantidade de resultados.

**Critérios de aceite visual.**

- **CA-T1-01** Em 1366 × 768, o menu expandido mostra apenas os itens do perfil, com o item ativo marcado por fundo marinho-700, barra ouro-500 e `aria-current`.
- **CA-T1-02** Ao recolher, o menu passa a 72 px, mostra tooltips com o nome dos itens e mantém o estado após recarregar a página.
- **CA-T1-03** Em 1024 × 768 o menu inicia recolhido; em 390 × 844 fica oculto e abre num Sheet; Esc fecha e devolve o foco.
- **CA-T1-04** A marca é apenas textual ("DPE · PMRO"), sem imagem do brasão.
- **CA-T1-05** A faixa de ambiente aparece em desenvolvimento e homologação e não existe em produção.
- **CA-T1-06** A busca global abre com Ctrl+K e pelo botão; não aparece para os perfis órgão externo e contratada.
- **CA-T1-07** Com zoom de 200% em 1280 px, o layout passa ao modo tablet sem perda de função.
- **CA-T1-08** A verificação automática de contraste não encontra falhas AA no menu (expandido e recolhido), no cabeçalho e na central de notificações.

---

### Tela 2 · Login

**Objetivo.** Autenticar com e-mail e senha, aplicar o segundo fator quando exigido e permitir recuperar a senha, com mensagens claras e sem expor se uma conta existe.

**Perfis.** Todos. Não há cadastro aberto: as contas são criadas pelo administrador ou por servidor designado pela Chefia [D32][RF-004A].

**Entrega.** E-mail, senha, bloqueio e recuperação na Entrega 1. Segundo fator implementado até a Entrega 3 e obrigatório só a partir da produção [RF-004][D33][D42].

**Disposição (desktop)**

```
+--------------------------------------------------------------------------+
| HOMOLOGAÇÃO · DADOS FICTÍCIOS                                            |
+--------------------------------------------------------------------------+
|   fundo em gradiente marinho-900 -> marinho-800, com linhas finas        |
|   decorativas em marinho-700                                             |
|                                                                          |
|   DPE · PMRO                      +-------------------------------+      |
|   Plataforma de Controle e        |  Entrar                       |      |
|   Acompanhamento de Processos     |                               |      |
|   e Projetos de Engenharia        |  E-mail                       |      |
|   (branco / celeste-200)          |  [__________________________] |      |
|                                   |  Senha              [Mostrar] |      |
|                                   |  [__________________________] |      |
|                                   |                               |      |
|                                   |  [          Entrar          ] |      |
|                                   |                               |      |
|                                   |  Esqueci minha senha          |      |
|                                   |  ---------------------------  |      |
|                                   |  Não há cadastro aberto. Para |      |
|                                   |  obter acesso, procure o      |      |
|                                   |  administrador da plataforma. |      |
|                                   +-------------------------------+      |
+--------------------------------------------------------------------------+
```

**Disposição (etapa do segundo fator)**

```
+-------------------------------+
|  Verificação em duas etapas   |
|                               |
|  Digite o código de 6 dígitos |
|  do seu aplicativo            |
|  autenticador.                |
|                               |
|  [ ][ ][ ] - [ ][ ][ ]        |
|                               |
|  [         Confirmar        ] |
|                               |
|  Perdeu acesso ao aparelho?   |
|  Procure o administrador.     |
|  Voltar                       |
+-------------------------------+
```

**Blocos e componentes**

| Bloco | Componentes | Especificação |
|---|---|---|
| Fundo | `div` | Gradiente marinho-900 → marinho-800 com linhas decorativas `aria-hidden`. No celular, fundo marinho-900 liso só no topo (marca) e cartão ocupando a largura |
| Marca e nome do produto | Texto | Marca textual como na tela 1, em 30 px; nome do produto em celeste-200 |
| Cartão de login | `Card` (branco sólido, elevação 3, 400 px) | Sem vidro, pois contém formulário (1.9) |
| Formulário | `Form`, `Label`, `Input` (`type="email"`, `autocomplete="username"`), `Input` (`type="password"`, `autocomplete="current-password"`), `Button` "Mostrar/Ocultar senha", `Button` primário | Validação com Zod [D40]; erros abaixo do campo |
| Segundo fator | `InputOTP` (6 posições, `autocomplete="one-time-code"`) | Aparece quando o perfil exige 2FA na produção (administrador, Chefia, Subchefia, contratada, órgão externo ao Estado) ou quando o usuário ativou o recurso [RF-004][D42] |
| Cadastro do segundo fator | `Card` com QR code, chave manual copiável, `InputOTP` de confirmação | Na produção, para perfil obrigatório que ainda não configurou. Não permite pular |
| Recuperação | Telas "Esqueci minha senha", "Link enviado", "Nova senha", "Link inválido ou expirado" | Link de uso único enviado ao e-mail cadastrado [RF-004B] |
| Nova senha | `Input` com lista de requisitos ao vivo | Mínimo de 12 caracteres e recusa de senha presente em vazamentos públicos conhecidos, com mensagem orientativa [RF-004C] |

**Dados exibidos.** Nenhum dado pessoal antes da autenticação. A faixa de ambiente aparece fora da produção.

**Ações.**

- *Primárias:* Entrar; Confirmar código; Enviar link de recuperação; Salvar nova senha.
- *Secundárias:* Mostrar senha; Esqueci minha senha; Voltar ao login.

**Mensagens e estados.**

| Situação | Mensagem proposta [REC][VAL-07] |
|---|---|
| E-mail ou senha errados | "E-mail ou senha incorretos. Confira e tente de novo." (não diz qual dos dois) |
| Bloqueio por tentativas | "Por segurança, o acesso foi bloqueado temporariamente após várias tentativas. Tente mais tarde ou use 'Esqueci minha senha'." A contagem é de 5 tentativas inválidas [D32][RF-004B]; a duração do bloqueio e a forma exata da mensagem dependem de validação |
| Conta bloqueada, inativa ou fora da vigência | Mensagem genérica "Não foi possível entrar. Procure o administrador da plataforma." [PRD M01] |
| Código 2FA incorreto | "Código incorreto ou expirado. Use o código atual do aplicativo." |
| Link de recuperação | Sempre "Se o e-mail estiver cadastrado, enviaremos um link de uso único." |
| Link usado ou expirado | "Este link já foi usado ou expirou. Peça um novo." |
| Senha fraca ou vazada | "Use pelo menos 12 caracteres." / "Esta senha aparece em vazamentos conhecidos. Escolha outra." |
| Sessão encerrada por inatividade | Faixa informativa no cartão: "Sua sessão foi encerrada após 30 minutos sem uso. Entre novamente." [RF-004B] |
| Carregando | Botão em estado de envio ("Entrando…", com indicador giratório) e campos bloqueados contra duplo envio |
| Offline | `Alert` "Sem conexão. Conecte-se para entrar." e botão desabilitado. O fiscal com vistoria preparada abre a tela de campo pelo aplicativo instalado (tela 8) |
| Erro do servidor | "Não foi possível entrar agora. Tente novamente em alguns minutos." com código de correlação |

**Microinterações e animações.** Cartão entra com opacidade e deslocamento de 8 px em 300 ms, sem efeito em reduzir movimento. O campo com erro recebe borda vermelho-700 e ícone; não há animação de "tremor" [REC]. O `InputOTP` avança o foco a cada dígito e aceita colar o código inteiro.

**Acessibilidade.**

- Ordem de foco: e-mail, senha, mostrar senha, Entrar, Esqueci minha senha.
- Erros ligados ao campo por `aria-describedby` e resumo no topo do cartão com `role="alert"` quando houver mais de um.
- O cartão funciona com gerenciadores de senha (atributos `autocomplete` corretos) e não bloqueia colar senha (WCAG 2.2, critério 3.3.8).
- Título da página muda a cada etapa ("Entrar", "Verificação em duas etapas", "Recuperar senha").

**Critérios de aceite visual.**

- **CA-T2-01** Não existe link ou botão de criar conta.
- **CA-T2-02** A mensagem de credencial errada é idêntica para e-mail inexistente e senha errada.
- **CA-T2-03** Na produção, um usuário Chefia não chega ao dashboard sem passar pela etapa de código; em homologação, a etapa não aparece para ninguém, salvo quando o próprio usuário ativou o recurso [RF-004].
- **CA-T2-04** A lista de requisitos de senha mostra texto e ícone por requisito atendido ou não atendido.
- **CA-T2-05** Em 360 × 800, o cartão ocupa a largura útil, sem rolagem horizontal, com botão de 44 px de altura.
- **CA-T2-06** Contraste AA aprovado no cartão e no texto sobre o gradiente.

---

### Tela 3 · Dashboard da Chefia

**Objetivo.** Mostrar onde o trabalho está, o que está parado ou vencendo e o que depende de decisão da Chefia, com os 6 indicadores do primeiro ciclo e acesso à lista que compõe cada número [D43][PRD 11.4].

**Perfis.** Chefe (dashboard estratégico) e Subchefe (dashboard tático) [PRD 4.2]. As diferenças entre os dois ainda não estão definidas; até a validação, o Subchefe vê a mesma tela limitada ao escopo da delegação [REC][VAL-10].

**Entrega.** Entrega 1. Indicador de vencimentos: documentos na Entrega 1, contratos a partir da Entrega 2, garantias depois do MVP [PRD 0.2].

**Disposição (desktop)**

```
+-------------------------------------------------------------------------------------------------+
| Painel da Chefia              Período [Últimos 30 dias v]   Comparar [Período anterior v]       |
| Atualizado às 09:40 [Atualizar]   [Unidade v]  [Tipo de demanda v]  [Disciplina v]              |
+-------------------------------------------------------------------------------------------------+
| FAIXA DE DESTAQUE (gradiente marinho-900 -> marinho-800, cards de vidro)                        |
| +-------------+ +-------------+ +-------------+ +-------------+ +-------------+ +-------------+ |
| |Onde está o  | |O que está   | |O que vence  | |Como está a  | |Onde o       | |O que vence  | |
| |trabalho?    | |parado?      | |ou venceu?   | |carga?       | |processo     | |nos próximos | |
| |128 ativos   | |9 processos  | |6 vencidos   | |86 pontos    | |demora?      | |dias?        | |
| |^ +4 (piora) | |3 escalonados| |11 a vencer  | |9 pessoas    | |Ativo 23 d   | |14 documentos| |
| |Ver lista >  | |Ver lista >  | |Ver lista >  | |Ver carga >  | |Espera 8 d   | |Cobertura:   | |
| |             | |             | |             | |             | |Ver detalhe >| |documentos   | |
| +-------------+ +-------------+ +-------------+ +-------------+ +-------------+ +-------------+ |
| Meta: em definição (período de medição até 28/02/2027)                                          |
+-------------------------------------------------------------------------------------------------+
| ALERTAS QUE PEDEM ATENÇÃO                         | AGUARDANDO SUA DECISÃO                      |
| [!] Crítica provisória sem ratificação do CPOF    | Triagem nível 3 ............... 4  >        |
|     DPE-2026-02-0017 · venceu há 1 dia útil       | Transições críticas ........... 2  >        |
| [!] Escalonado por inatividade (alta, 7 d.u.)     | Revisões de prioridade ........ 1  >        |
|     DPE-2026-01-0008 · resp. Carlos Fictício      | Lições para publicar .......... 0           |
| [i] Revisão de prioridade solicitada (30 dias)    |   (a partir da Entrega 3)                   |
| Ver todos os alertas (12) >                       |                                             |
+---------------------------------------------------+---------------------------------------------+
| Ativos por fase e prioridade      [Ver tabela]    | Tempo médio por fase     [Ver tabela]       |
| barras empilhadas horizontais por fase,           | barras: tempo ativo e espera externa        |
| segmentos por prioridade, legenda clicável        | lado a lado (não somadas)                   |
+---------------------------------------------------+---------------------------------------------+
| Carga por profissional    Disciplina [Todas v]   Exibir [Carga ponderada v]   [Ver ranking]     |
| Profissional   | Carga pond. | Abertas | Vencidas | A vencer | Espera externa | Barra           |
| Marina Teste   | 14 pts      | 9       | 1        | 3        | 6 dias         | ======          |
| Paulo Exemplo  | 11 pts      | 7       | 0        | 2        | 0 dias         | =====           |
+---------------------------------------------------+---------------------------------------------+
| Prazos vencidos e a vencer (lista curta)          | Parados além do limite (lista curta)        |
+-------------------------------------------------------------------------------------------------+
| (Mapa de unidades, obras e vistorias: fora do MVP, sem espaço reservado)                        |
+-------------------------------------------------------------------------------------------------+
```

A última linha do desenho apenas registra a decisão: o mapa (RF-118, Could) não é desenhado nem reservado no MVP. Quando entrar (Fase 2), ocupa a linha abaixo da carga, em largura total [REC].

**Blocos e componentes**

| Bloco | Componentes | Especificação |
|---|---|---|
| Barra de filtros | `Select` (período e comparação), `Popover` + `Command` (unidade, tipo, disciplina), `Button` "Atualizar" | Filtros valem para todos os blocos e vão para a URL [PRD 11.5]. Data e hora de atualização sempre visíveis [PRD M14] |
| Faixa de destaque com 6 KPIs | 6 × Card de KPI variante destaque (2.1) | Ordem e conteúdo na tabela de indicadores abaixo. 6 colunas em ≥ 1440 px, 3 × 2 em desktop menor e tablet, 2 × 3 no celular |
| Alertas | `Card` + lista com `Badge` | Itens priorizados: crítica provisória sem ratificação [D06]; escalonamento por inatividade [D11]; prazo de espera, suspensão ou sobrestamento vencido [D10]; revisão de prioridade solicitada [D15]; processo acima de 20 GB [D17]; revisão trimestral de contas pendente [RF-004D]. Cada item tem ícone, texto do tipo, número do processo e link |
| Aguardando sua decisão | `Card` com lista de contadores | Triagem nível 3 [D07]; transições críticas da matriz de alçadas [D09]; revisões de prioridade; lições para publicar (Entrega 3) [D44] |
| Ativos por fase e prioridade | Gráfico de barras empilhadas horizontais + `Button` "Ver tabela" | Eixo: fases dos fluxos F0–F3; segmentos: crítica (vermelho-700), alta (ouro-700), média (royal-600), baixa (grafite-600); legenda clicável que oculta ou mostra séries; clique no segmento abre a lista filtrada (drill-down) [RF-114B] |
| Tempo médio por fase | Gráfico de barras agrupadas + tabela | Duas barras por fase: tempo ativo (marinho-700) e espera externa (ouro-700, com hachura diagonal). As duas não são somadas [PRD M14] |
| Carga por profissional | Tabela com filtros (2.2) + barra horizontal por linha | Colunas de D36: carga ponderada pelo porte (1, 2, 3), tarefas abertas (com detalhamento por tipo, disciplina e prioridade num `HoverCard`), vencidas, a vencer, espera externa separada [RF-114]. Alternância "Exibir: carga ponderada / tarefas abertas" |
| Ranking | `Button` secundário "Ver ranking" + `Sheet` lateral | Ver detalhamento abaixo [RF-114A] |
| Listas curtas | Tabela compacta (5 linhas) + "Ver todos" | Prazos vencidos e a vencer; parados além do limite com dias úteis sem movimentação e limite aplicável |

**Indicadores da faixa de destaque [D43][PRD M14.1]**

| Card | Pergunta (título) | Valor principal | Detalhe | Drill-down |
|---|---|---|---|---|
| 1 | Onde está o trabalho? | Processos ativos | Tendência vs. período anterior; mini gráfico por fase | Lista de ativos com filtros de fase e prioridade |
| 2 | O que está parado? | Processos parados além do limite de alerta | Quantos já foram escalonados | Lista com dias úteis sem movimentação e limite |
| 3 | O que vence ou venceu? | Prazos vencidos | Prazos a vencer na janela configurada [VAL-09] | Lista de prazos com natureza e responsável |
| 4 | Como está a carga? | Soma da carga ponderada | Quantidade de profissionais com tarefas | Rola até o bloco de carga |
| 5 | Onde o processo demora? | Tempo médio ativo | Tempo médio em espera externa, separado | Rola até o gráfico de tempo por fase |
| 6 | O que vence nos próximos dias? | Itens a vencer | Linha "Cobertura atual: documentos" (Entrega 1) ou "documentos e contratos" (Entrega 2) | Lista por tipo de item |

Abaixo da faixa, uma linha única informa "Meta: em definição (período de medição até dd/mm/aaaa)" durante os 3 primeiros meses de produção [D43]. Em desenvolvimento e homologação, a linha diz "Metas definidas após o período de medição".

**Ranking [D36][RF-114A][RN-041]**

```
+------------------------------------------------+
| Ranking da disciplina                      [X] |
| [!] Esta consulta fica registrada na auditoria.|
| Disciplina* [Arquitetura v]                    |
| Período*    [01/01/2027 a 31/03/2027]          |
| [Consultar]                                    |
|------------------------------------------------|
| Pos | Profissional  | Entregas pond. | No prazo|
|  1  | Paulo Exemplo | 18 pts         | 92%     |
|  2  | Bruno Modelo  | 15 pts         | 88%     |
| Cálculo: entregas concluídas ponderadas pelo   |
| porte; % no prazo desconta espera externa. (i) |
+------------------------------------------------+
```

- O botão "Ver ranking" só existe para Chefia e Subchefia. O ranking nunca aparece na tela por padrão e não fica aberto ao voltar ao dashboard.
- Disciplina e período são obrigatórios; não existe opção "Todas as disciplinas".
- A consulta só roda depois de "Consultar", e cada consulta gera registro de auditoria.
- Visual sóbrio: tabela simples, sem medalhas, cores de pódio ou animação de contagem [REC].

**Dados exibidos (exemplo fictício).** 128 processos ativos; 9 parados (3 escalonados); 6 prazos vencidos e 11 a vencer; carga total de 86 pontos em 9 profissionais; tempo médio ativo de 23 dias e de espera externa de 8 dias; 14 documentos a vencer. Alertas citam DPE-2026-02-0017 (2ª Cia fictícia) e DPE-2026-01-0008 (1º BPM fictício).

**Ações.**

- *Primárias:* abrir a lista de um indicador; abrir um alerta; abrir "Aguardando sua decisão".
- *Secundárias:* mudar período, comparação e filtros; ver tabela de cada gráfico; ver ranking; exportar a lista de um indicador (mesmos filtros e permissões).

**Estados.**

- *Vazio* (início da operação ou filtros sem resultado): KPIs mostram "0" com frase "Nenhum processo ativo para estes filtros"; gráficos mostram o estado vazio padrão.
- *Carregando:* esqueleto dos 6 cards e dos gráficos; meta p95 ≤ 5 s [PRD 10.1].
- *Erro parcial:* cada bloco falha sozinho, com "Tentar novamente".
- *Sem permissão:* perfis sem acesso ao dashboard são levados à própria visão inicial [PRD 4.2].
- *Offline:* padrão de 3; os números continuam visíveis com a data da última atualização e a nota "Sem conexão: dados de 09:40".

**Microinterações e animações.** Cards da faixa entram escalonados (40 ms) com opacidade e 8 px de deslocamento; contadores de até 300 ms; hover eleva o card; gráficos fazem transição de 300 ms ao mudar filtro; `Tooltip` do gráfico aparece em 150 ms com valor, série e percentual; legenda clicável alterna a série com opacidade. Com reduzir movimento, nada disso se move [PRD 11.1F].

**Acessibilidade.**

- Cada gráfico tem botão "Ver tabela" que mostra uma tabela equivalente, com os mesmos números e o mesmo drill-down [PRD 11.1E][RF-114B]. O gráfico tem `role="img"` com resumo textual ("Fase com mais processos ativos: Projeto arquitetônico, 31").
- Legendas interativas são botões com `aria-pressed`.
- Hachura na série de espera externa, além da cor, para distinguir sem depender de cor.
- Ordem de leitura: filtros, KPIs, alertas, decisões, gráficos, carga, listas.

**Critérios de aceite visual.**

- **CA-T3-01** Os 6 cards exibem pergunta, valor, detalhe, data de atualização, definição em Popover e link de lista.
- **CA-T3-02** Nenhum card mostra meta numérica durante o período de medição.
- **CA-T3-03** O card 6 informa a cobertura vigente (documentos; depois documentos e contratos).
- **CA-T3-04** Espera externa e tempo ativo aparecem em barras separadas, nunca somadas.
- **CA-T3-05** "Ver ranking" não aparece para técnico; quando aberto, exige disciplina e período e mostra o aviso de auditoria.
- **CA-T3-06** Cada gráfico tem tabela equivalente acessível por teclado.
- **CA-T3-07** Não existe área de mapa no MVP.
- **CA-T3-08** Texto sobre a faixa de vidro aprova AA (branco, celeste-200 e ouro-500 conforme 1.9).
- **CA-T3-09** Com reduzir movimento emulado, nenhuma animação de entrada, contador ou transição de gráfico é executada.

---

### Tela 4 · "Meu trabalho" do técnico

**Objetivo.** Responder, em uma tela, "o que eu preciso fazer agora?": tarefas, prazos, pendências recebidas e a própria carga [PRD 4.2][PRD 2.4, princípio 6].

**Perfis.** Engenheiro, arquiteto e projetista (visão inicial). Fiscal de obra usa a mesma tela com o bloco "Agenda e obras" no topo [PRD 4.2]. Auxiliar administrativo e Chefia podem abrir "Meu trabalho" pelo menu, mas a visão inicial deles é outra.

**Entrega.** Entrega 1; bloco de agenda do fiscal na Entrega 2.

**Disposição (desktop)**

```
+------------------------------------------------------------------------------------+
| Bom dia, Marina.  Você tem 3 tarefas para hoje e 1 vencida.        (cartão de vidro|
| [Continuar última tarefa: Revisar planta · DPE-2026-03-0042 >]      sobre marinho) |
+------------------------------------------------------------------------------------+
| [Abertas 9] [Vencidas 1] [Vencem em breve 3] [Em espera externa 2]  (KPI compacto) |
+---------------------------------------------------------+--------------------------+
| MINHAS TAREFAS                                          | MINHA CARGA (D36)        |
| [Todas] [Vencidas] [Hoje] [Esta semana] [Bloqueadas]    | 14 pontos ponderados     |
| Ordenado por: prioridade > prazo externo > aceitação (i)| Pequeno 2 x1 | Médio 3 x2|
| +-----------------------------------------------------+ | Grande 2 x3              |
| | [Alta] Revisar planta baixa REV01                   | | Espera externa: 6 dias   |
| | DPE-2026-03-0042 · Reforma do alojamento            | | (não conta como trabalho |
| | 1º BPM fictício · Projeto arquitetônico             | |  interno)                |
| | Prazo 05/03 · vencida há 1 dia      [Iniciar] [...] | +--------------------------+
| +-----------------------------------------------------+ | PEDIDOS PARA MIM         |
| | [Média] Elaborar laudo de fissuras                  | | Triagem nível 2 ..... 2 >|
| | DPE-2026-02-0017 · Prazo 12/03 · faltam 6 dias      | | Entregas p/ revisar . 1 >|
| | [Continuar] [...]                                   | | Comunicações c/ prazo 3 >|
| +-----------------------------------------------------+ +--------------------------+
| | [Baixa] Orçamento estimativo                        | | NOTIFICAÇÕES RECENTES    |
| | [cadeado] Bloqueada por: Projetos complementares    | | ...                      |
| +-----------------------------------------------------+ |                          |
+---------------------------------------------------------+--------------------------+
| PROCESSOS EM QUE SOU RESPONSÁVEL PRINCIPAL (tabela 2.2, 5 linhas + Ver todos)      |
+------------------------------------------------------------------------------------+
```

**Variante do fiscal (bloco no topo, Entrega 2)**

```
+------------------------------------------------------------------------------------+
| AGENDA E OBRAS                                                                     |
| Hoje 09:00  Vistoria · DPE-2026-01-0008 · Obra do quartel fic. [Preparada] [Abrir] |
| Amanhã      Fiscalização periódica · Contrato 900/2026 (fic.) [Preparar vistoria]  |
| [!] 5 registros de campo sem enviar há mais de 24 h  [Ver pendências]              |
+------------------------------------------------------------------------------------+
```

**Blocos e componentes**

| Bloco | Componentes | Especificação |
|---|---|---|
| Boas-vindas | `Card` de vidro sobre faixa marinho (1.9) | Saudação, resumo em uma frase e atalho "Continuar última tarefa". É o único vidro da tela |
| Resumo | 4 × Card de KPI compacto (2.1) | Abertas, vencidas, a vencer na janela configurada [VAL-09], em espera externa. Cada um filtra a lista de tarefas |
| Minhas tarefas | `ToggleGroup` (filtros rápidos), lista de cards de tarefa, `DropdownMenu` (ações secundárias) | Ordem padrão pela regra RF-021D do processo da tarefa e, dentro do mesmo processo, pelo prazo da tarefa [D14][REC]. Card de tarefa: badge de prioridade, nome da tarefa, número DPE e título, unidade, fase, prazo (2.8), botão principal |
| Tarefa bloqueada | Card com ícone `Lock` e texto | "Bloqueada por: <tarefa ou marco>" [RF-027]; botão principal ausente |
| Minha carga | `Card` + barra de progresso segmentada | Carga ponderada pelo porte, contagem por porte e espera externa separada [D36]. O profissional vê só a própria carga; não há comparação com colegas [RN-041] |
| Pedidos para mim | `Card` com lista de contadores | Itens de triagem nível 2 designados [D07]; entregas de disciplina aguardando minha revisão [D09]; comunicações com prazo e resposta esperada [RF-057] |
| Notificações recentes | Lista compacta | As 5 últimas, com link para a central (tela 1) |
| Processos em que sou responsável | Tabela com filtros (2.2), versão compacta | Número, título, fase, estado, prioridade, próximo prazo |

**Dados exibidos (exemplo fictício).** Marina Teste, engenheira civil: 9 tarefas abertas, 1 vencida, 3 a vencer, 2 processos em espera externa; carga de 14 pontos (2 pequenos, 3 médios, 2 grandes).

**Ações.**

- *Primárias:* Iniciar ou Continuar a tarefa (abre a tarefa dentro da página do processo, tela 7); Concluir tarefa (quando a tarefa tem formulário simples, em `Dialog`).
- *Secundárias:* abrir o processo; registrar comunicação; pedir reatribuição (com justificativa, RF-035); filtrar.
- Tarefa técnica sem responsável não aparece aqui, porque só inicia com responsável designado [D13][RN-028].

**Estados.**

- *Vazio:* "Você não tem tarefas abertas. Novas atribuições aparecem aqui e no sino de notificações".
- *Vazio no filtro "Vencidas":* "Nenhuma tarefa vencida" com ícone `CircleCheck` em verde-700.
- *Carregando:* esqueleto de 3 cards de tarefa.
- *Erro:* no bloco afetado.
- *Sem permissão:* não se aplica à própria lista; tarefas de processos cujo acesso foi revogado deixam de aparecer.
- *Offline:* padrão de 3; para o fiscal, o bloco de agenda mostra quais vistorias já estão preparadas e oferece "Abrir no modo de campo" (tela 8).

**Microinterações e animações.** Ao concluir tarefa, o card troca para "Concluída" com ícone verde-700 e sai da lista com opacidade e altura em 200 ms (usar `transform: scaleY` em vez de animar altura); toast de sucesso. Hover em card de tarefa: elevação 2. Contadores do resumo em até 300 ms. Com reduzir movimento, o card some sem transição e o toast aparece normalmente.

**Acessibilidade.**

- Lista de tarefas como `<ul>`; cada card tem título como link ou botão principal único e ações secundárias num menu rotulado ("Mais ações para Revisar planta baixa REV01").
- O estado "vencida" é texto, não só cor.
- Os filtros rápidos atualizam a contagem anunciada em `aria-live`.

**Critérios de aceite visual.**

- **CA-T4-01** A tarefa vencida aparece no topo do filtro "Todas" quando a regra de ordem a coloca ali, e mostra "vencida há N dias" em vermelho-700 com ícone.
- **CA-T4-02** Tarefa bloqueada mostra o motivo e não tem botão de iniciar.
- **CA-T4-03** O bloco de carga não mostra dados de outros profissionais.
- **CA-T4-04** Espera externa aparece separada da carga interna.
- **CA-T4-05** No celular, o resumo vira faixa rolável horizontal de 4 KPIs e os blocos laterais descem para depois da lista.
- **CA-T4-06** O cartão de vidro é o único elemento translúcido da tela.

---

### Tela 5 · Fila de triagem

**Objetivo.** Conduzir cada solicitação pelos três níveis de triagem até a aceitação como processo DPE, devolução ou não aceitação, com a fila na ordem decidida [D07][D14][RF-021].

**Perfis.** Auxiliar administrativo (nível 1), técnico designado (nível 2), Chefia ou Subchefia com delegação (nível 3 e visão de todos os níveis) [D07]. Cada perfil vê por padrão a aba do seu nível.

**Entrega.** Entrega 1.

**Disposição (desktop, divisão lista e painel)**

```
+-----------------------------------------------------------------------------------------+
| Triagem                                                         [Nova solicitação]      |
| [Nível 1 · Conferência (6)] [Nível 2 · Análise técnica (4)] [Nível 3 · Aceitação (4)]   |
| [Devolvidas (3)] [Revisões de prioridade (1)]                                           |
+-----------------------------------------------------------------------------------------+
| Ordenado por: prioridade > prazo externo > data (i)  [Restaurar ordem]  [Filtros v]     |
+------------------------------------------+----------------------------------------------+
| LISTA (tabela 2.2)                       | PAINEL DA SOLICITAÇÃO SELECIONADA            |
| > PROT-000123  [Crítica][Provisória·1du] | PROT-000123 · Infiltração na reserva         |
|   Infiltração na reserva de armamento    | 2ª Cia fictícia · Município Fictício A       |
|   Prazo: 15/03 (autoridade superior)     | [Em triagem · Nível 3]                       |
|   Enviado 01/03 · 3 dias na fila         |----------------------------------------------|
|   PROT-000131  [Alta][Proposta]          | Nível 1 (Rita Modelo, 02/03)   [ok] Concluído|
|   Reforma da cozinha · 1º BPM fictício   | Nível 2 (Marina Teste, 03/03)  [ok] Concluído|
|   Prazo: 30/04 (orçamentário)            |   Tipo: Reforma · Fluxo F2 · Porte: Médio    |
|   PROT-000129  [Média][Proposta]         |   Prioridade proposta: Alta · Fundamento...  |
|   Sem prazo externo                      | Nível 3 · Aceitação                          |
|   [!] Possível duplicidade               |   Responsável principal* [Selecionar v]      |
|                                          |   Fluxo* [F2 v]  Porte* [Médio v]            |
|                                          |   Prioridade proposta* [Alta v]              |
|                                          |   Próxima ação* [_____________________]      |
|                                          |----------------------------------------------|
|                                          | [Aceitar como processo DPE] [Devolver] [...] |
+------------------------------------------+----------------------------------------------+
```

No celular, a lista ocupa a tela e o painel abre em página própria com botão "Voltar à fila".

**Ordem da fila [D14][RF-021D]**

- Em processos aceitos (aba "Revisões de prioridade" e listas de processos), a ordem é exatamente a de D14: prioridade homologada, prazo externo mais próximo (sem prazo fica depois dos que têm prazo, na mesma prioridade) e data de aceitação do mais antigo ao mais recente. Empate total é resolvido pelo número DPE [PRD M03].
- Nas abas de nível 1, 2 e 3, a solicitação ainda não tem prioridade homologada nem data de aceitação. Ordem adotada (VAL-05 resolvido em 08): crítica provisória, quando houver → prioridade proposta, ou a urgência informada pelo demandante enquanto não houver proposta → prazo externo mais próximo → data de envio do protocolo, mais antigo primeiro → empate pelo número do protocolo.
- A linha "Ordenado por" abre um `Popover` com a regra em linguagem simples e a frase "Esta ordem serve para exibição. A Chefia pode distribuir o trabalho de outra forma" [D14].
- A urgência informada pelo demandante aparece como texto ("Urgência informada: alta"), não como badge de prioridade. Ela só ordena a fila enquanto não existe prioridade proposta e nunca é gravada como prioridade [D05].

**Blocos e componentes**

| Bloco | Componentes | Especificação |
|---|---|---|
| Abas por nível | `Tabs` com contador | Nível 1, Nível 2, Nível 3, Devolvidas (aguardando o demandante, com prazo) e Revisões de prioridade [RF-021E] |
| Lista | Tabela com filtros (2.2) em modo lista compacta | Colunas: protocolo; título; unidade e município; tipo; prioridade (proposta, provisória ou nenhuma); prazo externo com natureza; data de envio e dias na fila; responsável provisório (níveis 2 e 3); alertas (possível duplicidade `CopyCheck`, documentos faltando `FileWarning`) |
| Painel da solicitação | `Card` com `ScrollArea`, `Accordion` por seção, `Form` | Cabeçalho com protocolo, título, unidade, badge de estado com nível; resumo do pedido; documentos com pré-visualização de PDF e imagens [RF-051]; histórico dos níveis concluídos (quem, quando, resultado) |
| Nível 1 · Conferência | `Checkbox` com rótulo por item | Cadastro completo, documentos mínimos do tipo, unidade correta, possível duplicidade analisada (abre comparação lado a lado com os candidatos, sem fusão automática) [RF-015][RF-024]. Ação "Encaminhar ao nível 2" exige técnico designado (`Combobox`) |
| Nível 2 · Análise técnica | `Form` com `RadioGroup` e `Select` | Competência da DPE, tipo e subtipo, porte (pequeno, médio, grande ou alta complexidade, com peso exibido) [RF-015A], requisitos técnicos, prioridade proposta com fundamento obrigatório [D05]. O técnico do nível 2 aparece como responsável provisório [D13] |
| Nível 3 · Aceitação | `Form` + `AlertDialog` | Campos obrigatórios: responsável principal, fluxo (F0 a F3), porte, prioridade proposta e próxima ação [PRD M03]. O botão "Aceitar como processo DPE" só habilita com todos preenchidos |
| Crítica provisória | `Button` destrutivo "Aplicar crítica provisória" + `Dialog` de motivo | Só para Chefia, em qualquer nível. Exige motivo e mostra "O CPOF será avisado e terá 2 dias úteis para ratificar" [D05][D06] |
| Devolver para complementação | `Dialog` com lista editável de pendências | Cada pendência tem descrição, responsável e prazo [RF-022]. O demandante vê só o conteúdo autorizado |
| Não aceitar | `Dialog` com motivo | Indeferimento com motivo e alçada [RF-025]; a solicitação mantém só o protocolo [D04] |
| Revisões de prioridade | Tabela | Motivo da revisão (prazo vencido ou cumprido, 30 dias em crítica, 60 dias em alta), prioridade atual, proposta da DPE (manter ou alterar), situação no CPOF. Texto fixo: "Revisão pendente não rebaixa a prioridade" [D15][RN-029] |

**Dados exibidos (exemplo fictício).** PROT-000123, "Infiltração na reserva de armamento", 2ª Cia fictícia, Município Fictício A, enviado em 01/03/2027, prazo externo 15/03/2027 por determinação de autoridade superior, crítica provisória aplicada em 03/03 com ratificação em 1 dia útil. O formato do protocolo é ilustrativo [VAL-06].

**Ações.**

- *Primárias por nível:* nível 1 "Encaminhar ao nível 2"; nível 2 "Encaminhar à aceitação"; nível 3 "Aceitar como processo DPE".
- *Secundárias:* devolver para complementação; não aceitar; aplicar crítica provisória (Chefia); abrir comparação de duplicidade; reatribuir o técnico do nível 2 (com justificativa).
- Na aceitação, o `AlertDialog` informa: "Será gerado o número DPE, que não pode ser alterado. O fluxo F2 será iniciado com as tarefas iniciais." Após confirmar, o painel mostra o número gerado (por exemplo, DPE-2027-03-0051) com botão "Abrir processo" [D04][RF-017].

**Estados.**

- *Vazio por aba:* "Nenhuma solicitação aguardando conferência" e assim por diante.
- *Carregando:* esqueleto da lista e do painel; meta p95 ≤ 3 s para a listagem filtrada [PRD 10.1].
- *Erro ao aceitar por concorrência:* "Esta solicitação acabou de ser aceita por Chefe Fictício. Número DPE-2027-03-0051." O painel recarrega em modo leitura [PRD M03].
- *Sem permissão:* abas de outros níveis não aparecem para auxiliar e técnico; ação de nível 3 não existe para quem não tem a alçada.
- *Offline:* padrão de 3; nenhuma decisão de triagem é feita sem conexão.

**Microinterações e animações.** Ao selecionar item, o painel troca o conteúdo com opacidade em 150 ms. Ao concluir um nível, o item sai da lista com opacidade em 200 ms, o contador da aba atualiza, e um toast informa para onde ele foi ("Encaminhado ao nível 2 · Marina Teste"). A contagem da crítica provisória não é animada.

**Acessibilidade.**

- Lista e painel são regiões nomeadas ("Fila de solicitações" e "Solicitação selecionada"). Ao selecionar, o foco não salta para o painel; um atalho "Ir para o painel" fica disponível.
- Itens do checklist do nível 1 são checkboxes reais com rótulo completo.
- Campos obrigatórios do nível 3 marcados com texto "(obrigatório)", não só asterisco; erro listado no topo do formulário e ligado ao campo.
- A ordem da fila é explicada em texto acessível, não só no ícone (i).

**Critérios de aceite visual.**

- **CA-T5-01** As três abas de nível mostram contador e, para o auxiliar, apenas a aba do nível 1 e a de devolvidas aparecem por padrão.
- **CA-T5-02** A linha "Ordenado por" explica a regra; a lista de processos aceitos respeita a ordem de D14 em um conjunto de teste com empates.
- **CA-T5-03** Item com crítica provisória mostra os dois badges ("Crítica" e "Provisória · ratificar em N dia(s) útil(eis)").
- **CA-T5-04** "Aceitar como processo DPE" fica desabilitado até os 5 campos obrigatórios estarem preenchidos, com o motivo em texto.
- **CA-T5-05** Urgência do demandante nunca aparece como badge de prioridade.
- **CA-T5-06** Possível duplicidade aparece com ícone e texto e abre comparação lado a lado, sem botão de fusão.

---

### Tela 6 · Formulário guiado de nova solicitação

**Objetivo.** Permitir que o demandante ou a equipe da DPE registre uma solicitação completa na primeira tentativa, com campos por tipo, documentos com nome automático e rascunho salvo [D03][D04][D16][RF-016].

**Perfis.** Equipe da DPE e usuários autorizados das unidades da PMRO, vinculados à unidade [D03].

**Entrega.** Entrega 1.

**Disposição (desktop)**

```
+------------------------------------------------------------------------------------+
| Nova solicitação                            Rascunho salvo às 10:42 [ok]  [Sair]   |
| (o)----(o)----( )----( )----( )----( )                                             |
| 1 Tipo  2 Unidade 3 Descrição 4 Urgência 5 Documentos 6 Revisão                    |
|         e local               e prazos                                             |
+--------------------------------------------------------+---------------------------+
| 2 · Unidade e local                                    | AJUDA                     |
|                                                        | Informe a unidade que vai |
| Unidade demandante (obrigatório)                       | receber o serviço. Se for |
| [1º BPM fictício                v]  (só as suas)       | outra unidade, escolha em |
|                                                        | "Unidade beneficiada".    |
| Unidade beneficiada (obrigatório)                      |                           |
| [Mesma da demandante            v]                     | Exemplo: "Alojamento do   |
|                                                        | 1º BPM fictício".         |
| Município (obrigatório)                                |                           |
| [Município Fictício A           v]                     | DUPLICIDADE               |
| Imóvel ou endereço (obrigatório)                       | [!] Já existe solicitação |
| [Quartel sede · Rua Exemplo, 100 v]                    | parecida: DPE-2026-03-0042|
|                                                        | "Reforma do alojamento".  |
|                                                        | [Ver] [Não é a mesma]     |
+--------------------------------------------------------+---------------------------+
| [< Voltar]                                       [Salvar rascunho] [Continuar >]   |
+------------------------------------------------------------------------------------+
```

**Passos e campos [PRD M03, campos mínimos]**

| Passo | Campos | Regras exibidas |
|---|---|---|
| 1 · Tipo | Tipo de demanda (`RadioGroup` em cards com ícone, nome e uma frase de exemplo); subtipo quando houver | Os tipos com fluxo completo (vistoria e laudo; reforma, ampliação ou manutenção; elaboração de projetos; fiscalização) e os demais com fluxo simplificado aparecem juntos. O fluxo é escolhido pela triagem, não pelo demandante [D01][D08] |
| 2 · Unidade e local | Unidade demandante (só as unidades às quais o usuário está vinculado; preenchida automaticamente se houver uma só) [D03]; unidade beneficiada; município; imóvel ou endereço | Verificação de possível duplicidade ao concluir o passo [RF-024] |
| 3 · Descrição | Título ou descrição resumida; descrição; justificativa; origem | Contador de caracteres; exemplo de boa descrição na ajuda |
| 4 · Urgência e prazos | Urgência informada (baixa, média, alta, muito alta, com texto explicativo); existência de prazo imposto (sim ou não); natureza do prazo (judicial, contratual, orçamentário, autoridade superior); data; documento de fundamento | Texto fixo: "Você informa a urgência. A prioridade é proposta pela DPE e homologada pelo CPOF" [D05]. As opções de urgência são [VAL-21] |
| 5 · Documentos | Lista dos documentos mínimos do tipo (obrigatórios e opcionais); área de arrastar e soltar; botão "Escolher arquivos" | Detalhes abaixo [D16][D17] |
| 6 · Revisão e envio | Resumo de todos os passos com "Editar" por seção; contato do demandante | Texto: "Ao enviar, você recebe um protocolo. O número DPE só é gerado se a triagem aceitar a solicitação" [D04] |

**Documentos no passo 5**

```
| Documentos mínimos para "Reforma, ampliação ou manutenção"                       |
| [ok] Ofício de solicitação (obrigatório)                                         |
|      Nome no sistema: OFICIO_PROT-000140_REV00_2027-03-04.pdf                    |
|      Nome original: oficio cozinha final2.pdf                     [Ver] [Remover]|
| [  ] Fotos do local (opcional)                                                   |
|      [====================------]  planta.pdf · 34 de 50 MB · Enviando           |
| [!]  lote recusado: "video_obra.mp4" tem 1,3 GB; o limite para vídeo é 1 GB.     |
|      Nenhum arquivo do lote foi enviado.                                         |
```

- O nome no sistema é gerado pelos metadados (tipo, número, revisão, data) e aparece já no envio, ao lado do nome original, que fica sempre consultável [D16][RF-046]. Enquanto for rascunho, o nome mostra "(protocolo gerado no envio)" no lugar do número. Não existe bloqueio ou erro por nome de arquivo.
- Barra de progresso por arquivo (2.5), com envio direto do navegador ao armazenamento [D29]. Acima de 100 MB, o envio é retomável e a barra informa a pausa [D17].
- Ao exceder um limite, a mensagem diz qual arquivo e qual limite, e o lote inteiro é recusado [RF-046A].
- Pré-visualização de PDF e imagens em `Dialog` [RF-051].

**Blocos e componentes.** Indicador de passos (composto com `Button` e `Separator`, pois o shadcn/ui não tem componente pronto), `Form` com Zod, `RadioGroup`, `Combobox`, `Select`, `Input`, `Textarea`, seletor de data (`Calendar` em `Popover`, com digitação manual permitida), `Switch` para "tem prazo imposto", área de arquivos com `Progress`, `Alert` de duplicidade, `Card` de ajuda lateral, `AlertDialog` de envio.

**Rascunho [RF-016][PRD 11.7].** Salvamento automático no servidor 2 s depois da última alteração e ao trocar de passo; indicador fixo "Rascunho salvo às 10:42" com ícone `CircleCheck`, ou "Salvando…" e "Não salvo: sem conexão" com ícone `CloudOff`. Rascunho não recebe protocolo nem número [D04]. "Minhas solicitações" lista os rascunhos com "Continuar preenchimento".

**Dados exibidos (exemplo fictício).** João Exemplo, vinculado ao 1º BPM fictício, preenchendo "Reforma do refeitório", Município Fictício A, Quartel sede, Rua Exemplo, 100; prazo orçamentário em 30/04/2027; protocolo gerado no envio: PROT-000140 (formato ilustrativo).

**Ações.**

- *Primárias:* Continuar; Enviar solicitação (passo 6).
- *Secundárias:* Voltar; Salvar rascunho (manual, além do automático); Sair (mantém o rascunho); descartar rascunho (com confirmação; exclusão lógica); "Ver" e "Não é a mesma" na duplicidade.

**Estados.**

- *Erro de validação:* ao clicar em Continuar, foco vai para o resumo de erros no topo do passo, com links para cada campo. Cada campo mostra a mensagem que explica como corrigir ("Informe a data do prazo, pois você marcou que existe prazo imposto") [PRD 11.7].
- *Campos condicionais:* aparecem só quando o tipo exige e não bloqueiam tipos aos quais não se aplicam [PRD M03].
- *Sem vínculo com unidade:* a tela não abre o formulário e explica "Seu usuário não está vinculado a uma unidade. Procure o administrador" [D03].
- *Envio concluído:* página de confirmação com o protocolo em destaque (24 px, marinho-900), estado "Enviado para triagem", o que acontece a seguir e "Acompanhar em Minhas solicitações".
- *Offline:* o rascunho para de salvar e o indicador muda para "Não salvo: sem conexão"; o conteúdo fica só na página aberta (3); envio desabilitado.
- *Carregando:* esqueleto do passo.

**Microinterações e animações.** Troca de passo com deslocamento horizontal de 16 px e opacidade em 200 ms; marcador do passo concluído troca para ícone de check; indicador de rascunho faz transição de texto em 150 ms. Com reduzir movimento, as trocas são instantâneas.

**Acessibilidade.**

- O indicador de passos é uma lista ordenada com `aria-current="step"` e o texto "Passo 2 de 6: Unidade e local".
- O título do passo recebe o foco a cada troca.
- Área de arquivos acessível por teclado (botão "Escolher arquivos"); arrastar e soltar é atalho, não o único caminho (WCAG 2.2, critério 2.5.7).
- Seletor de data aceita digitação no formato dd/mm/aaaa.
- O formulário não pede de novo informação já dada em passo anterior (WCAG 2.2, critério 3.3.7).

**Critérios de aceite visual.**

- **CA-T6-01** O usuário vinculado a uma só unidade vê a unidade preenchida e não consegue escolher outra.
- **CA-T6-02** O passo 4 mostra o texto sobre urgência e prioridade e não oferece campo "prioridade".
- **CA-T6-03** Cada documento enviado mostra nome no sistema e nome original.
- **CA-T6-04** Lote com arquivo acima do limite exibe arquivo e limite e não deixa nenhum item como enviado.
- **CA-T6-05** O indicador de rascunho é visível em todos os passos, inclusive no celular (fixo sob o indicador de passos).
- **CA-T6-06** A confirmação mostra o protocolo e não mostra número DPE.
- **CA-T6-07** No celular, os botões Voltar e Continuar ficam numa barra inferior fixa de 64 px, e o foco nunca fica escondido sob ela.

---

### Tela 7 · Página do processo

**Objetivo.** Reunir tudo sobre um processo DPE e deixar evidentes a situação, o responsável, o prazo e a próxima ação, com as ações limitadas à alçada de quem está vendo [PRD 11.3][D09][D10].

**Perfis.** Todos os que têm acesso ao processo. Equipe DPE vê a versão completa; demandante vê a versão autorizada, sem notas internas [PRD M03]; externos veem só o escopo compartilhado [D42]; auditor vê em modo consulta [PRD 4.2].

**Entrega.** Entrega 1 (cabeçalho, abas, linha do tempo, ações). Fluxograma visual na Entrega 3 [RF-114C]; até lá, a aba de fases usa a lista equivalente descrita abaixo.

**Disposição (desktop)**

```
+------------------------------------------------------------------------------------------+
| CABEÇALHO FIXO (branco, elevação 2, filete ouro-500 de 4 px à esquerda)                  |
| DPE-2026-03-0042 · Reforma do alojamento                  SEI 0000.000000/2026-00 [link] |
| 1º BPM fictício · Município Fictício A · Fluxo F2 (versão 1)                             |
| Fase: Projeto arquitetônico   [Aguardando unidade demandante · até 26/03]                |
| [Alta] [Aguardando homologação]   Prazo externo: 30/04/2027 (orçamentário) · 18 dias     |
| Responsável: (MT) Marina Teste                                                           |
|                             [Próxima ação: Registrar resposta da unidade] [Mais ações v]|
+------------------------------------------------------------------------------------------+
| [Visão geral] [Tarefas e fases] [Equipe] [Projetos/entregas] [Documentos] [Comunicações] |
| [Vistorias e NC] [Licitação] [Contrato/medição] [Histórico e auditoria] [Relações/lições]|
+---------------------------------------------------------+--------------------------------+
| VISÃO GERAL                                             | PRÓXIMOS PRAZOS                |
| Objeto, justificativa, tipo, porte, origem              | 26/03 fim da espera (unidade)  |
|                                                         | 30/04 prazo externo            |
| FASES (lista; fluxograma na Entrega 3)                  |--------------------------------|
| [ok] Solicitação  [ok] Triagem  [ok] Levantamentos (2x) | PENDÊNCIAS ABERTAS (2)         |
| [ok] Viabilidade  (>) Projeto arquitetônico             | Planta do imóvel · unidade     |
| ( ) Complementares ( ) Compatibilização ...             | Laudo de solo · DPE            |
|                                                         |--------------------------------|
| LINHA DO TEMPO (2.6, últimos 10 eventos) [Ver tudo]     | RELAÇÕES                       |
|                                                         | DPE-2025-11-0009 (anterior)    |
+---------------------------------------------------------+--------------------------------+
```

**Cabeçalho condensado ao rolar (uma linha)**

```
| DPE-2026-03-0042 · Reforma do alojamento | [Aguardando unidade] [Alta] | 30/04 | MT | [Próxima ação] |
```

**Disposição (celular)**

```
+--------------------------------------+
| < Processos                          |
| DPE-2026-03-0042                     |
| Reforma do alojamento                |
| [Aguardando unidade · até 26/03]     |
| [Alta] [Aguardando homologação]      |
| Projeto arquitetônico                |
| Prazo 30/04 · 18 dias · M. Teste     |
| [Visão geral v]  (abas num Select)   |
+--------------------------------------+
| conteúdo da aba                      |
+--------------------------------------+
| [   Registrar resposta da unidade  ] |  barra inferior fixa
+--------------------------------------+
```

**Cabeçalho fixo [PRD 11.3]**

| Elemento | Conteúdo | Componente |
|---|---|---|
| Identificação | Número DPE (h1), título, número SEI com link quando autorizado [RF-136] | Texto, `Button` link com ícone `ExternalLink` |
| Contexto | Unidade, município, fluxo e versão do fluxo [RN-003] | Texto grafite-600 |
| Fase | Nome da macrofase atual, em texto | Texto 16 px semibold |
| Estado | Badge de estado (2.3) com motivo em `Tooltip` e prazo da espera, suspensão ou sobrestamento [D10] | `Badge` |
| Prioridade | Badge de prioridade e situação complementar (2.4) | `Badge` |
| Prazo crítico | O prazo mais próximo entre prazo externo, prazo da espera e prazo da tarefa crítica, com natureza e contagem (2.8) | Texto e ícone |
| Responsável | Avatar com iniciais, nome; `HoverCard` com disciplina e contato autorizado | `Avatar`, `HoverCard` |
| Ações | Próxima ação (botão primário) e "Mais ações" | `Button`, `DropdownMenu` |

- O cabeçalho é branco sólido, sem vidro, porque o conteúdo rola por baixo [PRD 11.1E]. Ao rolar mais de 120 px, condensa numa linha de 56 px.
- Processo cancelado, encerrado ou arquivado mostra uma faixa abaixo do cabeçalho ("Processo encerrado em 10/12/2027. Somente leitura") e esconde ações de edição.
- Processo migrado da planilha mostra o selo "Migrado" com ícone `History` e, quando somente leitura, a faixa correspondente [D38].

**Abas [PRD 11.3]**

| Aba | Conteúdo principal | Observação |
|---|---|---|
| Visão geral | Objeto, justificativa, tipo, porte, origem; resumo de fases; últimos eventos; prazos; pendências; relações | Aba inicial |
| Tarefas e fases | Tarefas por fase, sequenciais e paralelas, com dependências e responsáveis [RF-027]; lista de fases ou fluxograma [RF-114C] | Ver fluxograma abaixo |
| Equipe | Responsável principal, responsáveis por disciplina, revisores, histórico de reatribuições [RF-028][RF-035] | — |
| Projetos/entregas | Entregas por disciplina com versão vigente, situação e barra de avanço [RF-037][RF-039] | Fluxo F2 |
| Documentos | Tabela com filtros: nome no sistema, nome original, tipo, versão vigente, nível de acesso, assinatura registrada e conferência [RF-046][RF-053A] | Comparação de versões lado a lado [RF-051] |
| Comunicações | Mensagens, despachos e pendências com destinatário, prazo, ciência e resposta [RF-056 a RF-061] | — |
| Vistorias e NC | Vistorias com relatório e NCs com criticidade, prazo e situação | Entrega 2 |
| Licitação | Envio, diligências e resultado [RF-086 a RF-089] | Quando o fluxo chegar a essa etapa |
| Contrato/medição | Contrato mínimo e medições simplificadas [RF-090A][RF-100A] | Entrega 2 |
| Histórico e auditoria | Linha do tempo completa (2.6) e trilha detalhada conforme perfil [RF-132] | — |
| Relações e lições | Processos relacionados [RF-023] e lições sugeridas [RF-135] | Lições na Entrega 3; não aparecem para externos [D44] |

Proposta: mostrar só as abas que se aplicam ao fluxo e à etapa, e mover as excedentes para um menu "Mais" quando não couberem [REC][VAL-12].

**Fluxograma do processo [RF-114C][D45]**

```
 [ok Solicitação]--[ok Triagem]--[ok Levantamentos x2]--[ok Viabilidade]--[>> Projeto arquitetônico]
                                                                                   |
 ( Aprovação )--( Checklist final )--( Orçamento )--( Compatibilização )--( Complementares )
```

| Situação da fase | Visual | Texto obrigatório |
|---|---|---|
| Concluída | Fundo verde-100, borda verde-700, ícone `CircleCheck` | "Concluída em dd/mm" |
| Atual | Fundo branco, borda de 2 px royal-600, sombra nível 2, ícone `CircleDot` | "Fase atual" |
| Repetida | Como concluída ou atual, com selo "2ª vez" e ícone `Repeat` | "Repetida: motivo" |
| Dispensada | Fundo prata-100, borda tracejada grafite-600, ícone `CircleSlash` | "Dispensada: motivo" |
| Prevista | Fundo branco, borda grafite-600, ícone `Circle` | "Prevista" |

- Conectores em grafite-600 (contínuos entre fases realizadas e tracejados até as previstas).
- Clique na fase abre `Popover` com datas, responsável e tarefas da fase.
- Alternativa obrigatória: lista ordenada das fases com a mesma informação, sempre disponível no botão "Ver como lista". Antes da Entrega 3, a lista é a única forma [PRD 11.1E].

**Ações conforme alçada [D09][PRD 5.4.4]**

| Grupo | Exemplos | Quem vê habilitado |
|---|---|---|
| Próxima ação (botão primário) | Concluir tarefa, enviar entrega para revisão, registrar resposta | Responsável pela tarefa |
| Aprovação de disciplina | Aprovar ou devolver entrega | Responsável técnico ou revisor da disciplina |
| Transição administrativa simples | Registrar envio, juntar documento, mudar para aguardando | Auxiliar administrativo autorizado e equipe |
| Transições críticas | Confirmar viabilidade ou inviabilidade, aprovação final, envio do pacote técnico ao SEI ou licitação, suspender, sobrestar, cancelar, reabrir, recebimento, encerramento, aceitar exceção com pendência | Chefia e Subchefia com delegação válida |
| Prioridade | Propor revisão; aplicar crítica provisória | Triagem; Chefia |
| Nível de acesso | Aumentar (responsável técnico); aumentar ou reduzir (Chefia e Subchefia) | Conforme D26 |

- No menu "Mais ações", transições críticas aparecem para a equipe DPE desabilitadas, com cadeado e o texto "Requer Chefia ou Subchefia". Para demandante e externos, não aparecem [REC][VAL-11]. A API recusa a tentativa de qualquer forma [PRD M04].
- Entrar em espera, suspensão ou sobrestamento abre o diálogo de motivo e prazo (2.8) [D10].
- Pular ou repetir etapa e reatribuir exigem motivo antes da confirmação [RF-032][RF-035].
- Transição crítica abre `AlertDialog` com decisão, comentário e documentos, e registra aprovador e competência [PRD M04].
- Transição inválida mostra o motivo em `Alert` ("Não é possível concluir a compatibilização: há 1 conflito bloqueador aberto") e não altera o estado [PRD M04][PRD M05].

**Dados exibidos (exemplo fictício).** DPE-2026-03-0042, "Reforma do alojamento", 1º BPM fictício, SEI 0000.000000/2026-00, fluxo F2 versão 1, fase Projeto arquitetônico, aguardando unidade demandante até 26/03/2027 (motivo: falta de planta do imóvel), prioridade alta aguardando homologação do CPOF, prazo externo orçamentário em 30/04/2027, responsável Marina Teste.

**Estados.**

- *Carregando:* cabeçalho com esqueleto nas mesmas medidas; conteúdo da aba com esqueleto próprio; meta p95 ≤ 2 s [PRD 10.1].
- *Vazio por aba:* por exemplo, "Nenhuma vistoria registrada. As vistorias aparecem aqui quando forem agendadas".
- *Erro:* na aba afetada, sem perder o cabeçalho.
- *Sem permissão:* processo sem acesso segue o padrão de 3; aba sem acesso não aparece; documento restrito aparece como linha com "Restrito: sem acesso" e ícone `Lock`, sem nome do arquivo, somente quando o perfil puder saber que ele existe [REC].
- *Dado mascarado:* contatos e CPF conforme 2.8 [D26].
- *Offline:* padrão de 3; todas as ações ficam desabilitadas com o motivo.
- *Conflito de edição:* ao salvar sobre registro alterado por outra pessoa, `Alert` "Este registro mudou desde que você abriu. Veja as alterações antes de salvar" [PRD 8.3, versionamento otimista].

**Microinterações e animações.** Condensação do cabeçalho com opacidade e `transform` em 200 ms; troca de aba com opacidade em 150 ms (sem deslizar); ao concluir uma ação, o badge de estado troca com opacidade e o novo evento entra no topo da linha do tempo; fluxograma: a fase atual recebe uma única pulsação suave de sombra na primeira exibição (300 ms), e a expansão do Popover leva 200 ms. Com reduzir movimento, sem pulsação e sem transição.

**Acessibilidade.**

- O número DPE é o `h1`; abas com `role="tablist"` e navegação por setas; cada aba tem URL própria.
- O cabeçalho fixo não cobre o elemento focado (1.7).
- Badges com texto completo; o motivo do estado também aparece na visão geral em texto, não só em tooltip.
- Ações desabilitadas usam `aria-disabled="true"` com a explicação lida pelo leitor de tela e continuam focáveis.
- Fluxograma: SVG com `role="img"` e resumo ("Fase atual: Projeto arquitetônico, 5ª de 10. Levantamentos repetida uma vez"); lista equivalente navegável por teclado.

**Critérios de aceite visual.**

- **CA-T7-01** O cabeçalho exibe número, título, fase, estado, prioridade, prazo crítico e responsável em 1366 × 768 sem quebra de linha no modo condensado.
- **CA-T7-02** Fase e estado aparecem separados (texto da fase e badge de estado).
- **CA-T7-03** Estado de espera mostra o prazo; prazo vencido acrescenta "prazo vencido" com ícone.
- **CA-T7-04** Para um técnico, transições críticas aparecem desabilitadas com o texto da alçada; para a Chefia, habilitadas.
- **CA-T7-05** No fluxograma, concluída, atual, repetida, dispensada e prevista se distinguem por texto e ícone, além da cor; o botão "Ver como lista" existe.
- **CA-T7-06** O demandante não vê a aba Histórico e auditoria completa nem notas internas.
- **CA-T7-07** No celular, as abas viram `Select` e a próxima ação fica na barra inferior fixa.
- **CA-T7-08** Nenhum elemento translúcido no cabeçalho ou nas abas.

---

### Tela 8 · Campo no celular (PWA)

**Objetivo.** Permitir que o fiscal prepare a vistoria com conexão e registre em campo, mesmo sem sinal, fotos com metadados, itens de checklist, NC, observações e medição preliminar, sempre sabendo o que está guardado no aparelho e o que já foi enviado [D34][RF-073][RF-074].

**Perfis.** Fiscal de obra e técnicos que fazem vistoria.

**Entrega.** Entrega 2. Edição offline de registros existentes e fila de conflitos só na Fase 2 [D34].

**Modo de campo [PRD 11.1E].** Sem vidro, sem gradientes, sombras só nível 1, sem animações de entrada e sem contadores. Alvos de toque de 44 px, botão de captura de 72 px. Cabeçalho marinho-900 com texto branco; conteúdo branco. Fonte base de 16 px, com rótulos curtos.

**8a · Preparar vistoria (com conexão)**

```
+--------------------------------------+
| [<] Preparar vistoria   [Online]     |  marinho-900
+--------------------------------------+
| DPE-2026-01-0008                     |
| Fiscalização periódica               |
| Obra do quartel fictício             |
| Rua Exemplo, 200 · Mun. Fictício B   |
| Hoje, 09:00                          |
|--------------------------------------|
| Para usar sem internet, baixe:       |
| [ok] Dados do processo        0,2 MB |
| [ok] Checklist F3 v2          0,1 MB |
| [..] Documentos de consulta  18 MB   |
|      [==========------] 11 de 18 MB  |
|--------------------------------------|
| Disponível offline por até 7 dias    |
| após a última sincronização.         |
|                                      |
| [      Baixar para uso offline     ] |
+--------------------------------------+
```

- Mostra tamanho de cada pacote, progresso (2.5) e, ao final, "Pronto para uso offline" com ícone `CircleCheck` em verde-700.
- Se o aparelho não oferece o armazenamento cifrado homologado, a tela mostra "Este aparelho não permite o modo offline com segurança. Use com conexão" e não baixa nada [RF-074A].

**8b · Vistoria em andamento (checklist)**

```
+--------------------------------------+
| Vistoria · DPE-2026-01-0008 [Offline]|
| Sem envio há 26 h · 5 no aparelho    |  linha de sincronização
+--------------------------------------+
| [!] 5 registros sem enviar há mais   |
|     de 24 h. Conecte-se para enviar. |  aviso D20 (ouro-100/ouro-700)
+--------------------------------------+
| Checklist F3 v2        12 de 30 [==-]|
| > Estrutura                          |
|   3.1 Fissuras em vigas              |
|   (o) Conforme ( ) Não conforme      |
|   ( ) Não se aplica                  |
|   [Foto] [Observação]   [No aparelho]|
|   3.2 Armaduras expostas             |
|   ( ) Conforme (o) Não conforme      |
|   -> NC será criada. Criticidade [v] |
|   [Foto obrigatória: 1 de 1 ok]      |
+--------------------------------------+
| [Checklist] [Fotos 8] [NC 1] [Mais]  |  barra inferior
|           (  Câmera  )               |  botão central 72 px
+--------------------------------------+
```

- Cada item responde com `RadioGroup` grande (Conforme, Não conforme, Não se aplica); "Não se aplica" pede justificativa quando o modelo exigir [PRD M08].
- Item não conforme abre a criação de NC no próprio item, com criticidade e evidência [RF-067][RF-077].
- Item que exige evidência mostra a contagem ("Foto obrigatória: 0 de 1") [RF-066].
- Cada registro mostra o indicador de sincronização (2.8).
- Preenchimento parcial fica salvo no aparelho e reaparece após fechar e abrir o aplicativo [PRD M08].

**8c · Captura de foto**

```
+--------------------------------------+
| [X]                       [Galeria]  |
| +----------------------------------+ |
| | GPS ±8 m  [ok]                   | |  chip: verde-100/verde-700
| | Azimute 135° (SE)  [ok]          | |
| | 12/03/2027 09:41 · do aparelho   | |
| |                                  | |
| |          (visor da câmera)       | |
| |                                  | |
| +----------------------------------+ |
|                                      |
|            (  Capturar  )            |  72 px, branco com anel royal-600
+--------------------------------------+
```

| Indicador | Situação | Visual (chip sobre faixa marinho-900 a 90%) |
|---|---|---|
| GPS | Precisão dentro do limite (50 m, editável) | `MapPin` + "GPS ±8 m" em verde-100 |
| GPS | Precisão pior que o limite | `MapPinOff` + "GPS ±72 m · acima de 50 m" em ouro-500 |
| GPS | Sem sinal ou permissão negada | `MapPinOff` + "Sem GPS" em vermelho-100 |
| GPS | Buscando | `LocateFixed` + "Buscando GPS…" em celeste-200 |
| Azimute | Disponível | `Compass` + "Azimute 135° (SE)" em verde-100 |
| Azimute | Indisponível | `Compass` + "Sem bússola" em ouro-500 |
| Data e hora | Sempre do aparelho | `Clock` + "12/03/2027 09:41 · do aparelho" em branco, sem opção de editar [D21] |

- Os chips ficam sobre uma faixa marinho-900 a 90% de opacidade no topo do visor, sem desfoque. No pior caso (imagem branca por trás), o fundo resultante é `#223147`: branco 13,14:1, verde-100 11,29:1, vermelho-100 11,10:1, celeste-200 9,73:1 e ouro-500 5,71:1. Com 80% de opacidade, o ouro-500 cairia para 4,03:1 e reprovaria [REC].
- Depois da captura: pré-visualização com metadados, "Integridade registrada" com ícone `ShieldCheck` (hash calculado na captura) e botões "Usar foto", "Refazer" e "Anotar". Anotar cria cópia derivada ligada à original; a original nunca muda [D22][RF-072].
- Foto escolhida da galeria recebe o selo "Importada" com ícone `ImageDown`, visível na miniatura e no relatório [D22].

**8d · Exceção de localização [D21][RF-071A]**

```
+--------------------------------------+
| Confirme o local da foto             |
| O GPS está indisponível ou com       |
| precisão pior que 50 m.              |
|                                      |
| Motivo (obrigatório)                 |
| [Sem sinal dentro do prédio______]   |
|                                      |
| Local da foto (obrigatório)          |
| (o) Endereço da vistoria:            |
|     Rua Exemplo, 200 · Mun. Fic. B   |
| ( ) Informar outro endereço          |
|                                      |
| A foto será marcada como exceção no  |
| relatório, com este motivo.          |
| [Voltar]            [Confirmar local]|
+--------------------------------------+
```

- Aparece automaticamente quando o GPS está indisponível ou acima do limite. A confirmação do local é feita pelo endereço da vistoria ou por outro endereço digitado; a marcação no mapa fica para a Fase 2, junto com o mapa [D21][05-bibliotecas, seção 3].
- Sem azimute: só o motivo é pedido, e a foto é aceita.
- A precisão medida é gravada com a foto em qualquer caso.
- Com internet, endereço e cidade vêm da coordenada; offline, usa o endereço cadastrado da obra até sincronizar [RF-071].

**8e · Sincronização e pendências [D20][D23][D34]**

```
+--------------------------------------+
| Envio de registros        [Online]   |
| Última sincronização: hoje 11:02     |
| Limite offline: 7 dias (até 19/03)   |
|--------------------------------------|
| Enviando 3 de 5   [=========-----]   |
|--------------------------------------|
| [Enviado]    Foto 3.1-a     11:02    |
| [Enviando]   Foto 3.2-a              |
| [No aparelho] NC 3.2 (crítica)       |
| [Recusado]   Foto 2.4-b              |
|   Integridade não confere no         |
|   servidor. [O que fazer?]           |
+--------------------------------------+
```

| Situação | Mensagem | Regra |
|---|---|---|
| Registros no aparelho | Linha fixa "N no aparelho · sem envio há X h" no topo da vistoria | O usuário sempre sabe o que está local ou enviado [PRD M09] |
| Pendências há mais de 24 h | `Alert` ouro-100/ouro-700: "5 registros sem enviar há mais de 24 h. Conecte-se para enviar" | [D20][RF-074B] |
| Perto do limite de 7 dias | `Alert` a partir do 6º dia: "Amanhã será preciso conectar e entrar de novo para continuar registrando" [REC] | [D20] |
| Limite de 7 dias atingido (8º dia) | `Alert` vermelho-100/vermelho-700: "Conecte-se e entre novamente para continuar. Seus registros estão guardados e não serão apagados." Botões de novo registro desabilitados; documentos de consulta deixam de abrir; registros do fiscal continuam visíveis | [D20][RF-074B][RN-032] |
| Voltou a conexão | Envio automático, sem ação do fiscal, com progresso; reenvio não duplica | [RF-074][RN-021] |
| Foto recusada por integridade | Indicador "Recusado" e explicação; o registro local não é apagado | [PRD M09][VAL-14] |
| Aparelho bloqueado pela Chefia ou administrador | Na próxima comunicação, tela "Este aparelho foi bloqueado. Procure a Chefia ou o administrador" e nenhum acesso offline | [RF-074C] |
| Edição de registro já enviado | Sem conexão, a opção "Editar" não aparece; com conexão, edição online normal. Registro aprovado, encerrado ou assinado só aceita adendo | [D23][D34][RN-034] |

**Dados exibidos (exemplo fictício).** Carlos Fictício, fiscal; DPE-2026-01-0008, fiscalização periódica da obra do quartel fictício, Rua Exemplo, 200, Município Fictício B; contrato 900/2026 (fictício); 8 fotos, 1 NC crítica, checklist 12 de 30.

**Ações.**

- *Primárias:* Baixar para uso offline; responder item; Capturar foto; Confirmar local; Concluir vistoria.
- *Secundárias:* Galeria; Anotar; Observação; criar NC; medição preliminar (em "Mais"); ver pendências; Enviar agora (quando online e há pendências).

**Estados.**

- *Vazio:* "Nenhuma vistoria preparada. Prepare a vistoria com internet antes de sair".
- *Carregando:* esqueleto simples sem brilho (modo de campo).
- *Erro:* falha de envio mantém o registro "No aparelho" e tenta de novo sozinho; mensagem curta "Não foi possível enviar agora. Tentaremos de novo quando a conexão melhorar".
- *Sem permissão de câmera ou localização:* tela explicando como liberar no aparelho; sem localização, a foto segue o fluxo de exceção.
- *Offline:* é o estado normal desta tela; chip "Offline" com `WifiOff` sempre visível no cabeçalho.

**Microinterações e animações.** Retorno tátil (vibração curta, quando o aparelho permitir) e um flash branco de 100 ms na captura; troca de chip de GPS sem animação; check do item sem animação. Nenhuma animação de entrada. Com reduzir movimento, nem o flash é exibido.

**Acessibilidade.**

- Botão de captura com rótulo "Capturar foto"; chips de GPS e azimute lidos como texto ("Precisão do GPS 8 metros, dentro do limite").
- Mudança de situação de envio anunciada em `aria-live="polite"`, agrupada ("3 registros enviados").
- Funciona em orientação retrato e paisagem (WCAG 2.2, critério 1.3.4).
- Uso com uma mão: ações principais na metade inferior da tela.
- Contraste verificado também em ambiente externo: texto sempre ≥ 7:1 nos elementos principais (grafite-800 sobre branco, branco sobre marinho-900) [REC].

**Critérios de aceite visual.**

- **CA-T8-01** Em 360 × 800, nenhum efeito de vidro, gradiente ou sombra acima do nível 1.
- **CA-T8-02** Todo registro mostra uma das situações "No aparelho", "Enviando", "Enviado" ou "Recusado", com texto e ícone. "Com conflito" não aparece no MVP.
- **CA-T8-03** O visor mostra GPS com precisão em metros, azimute e data e hora do aparelho, sem campo editável de data.
- **CA-T8-04** Com precisão de 72 m, o diálogo de exceção abre e não permite confirmar sem motivo e local.
- **CA-T8-05** Foto da galeria mostra o selo "Importada" na miniatura.
- **CA-T8-06** Com pendências de mais de 24 h, o aviso aparece no topo da vistoria; no 8º dia, os botões de novo registro ficam desabilitados e os registros continuam listados.
- **CA-T8-07** O botão de captura tem pelo menos 72 px e todos os outros alvos pelo menos 44 px.
- **CA-T8-08** Nenhum toast cobre o botão de captura.

---

### Tela 9 · Organograma

**Objetivo.** Mostrar a hierarquia de unidades, setores e equipe da DPE, com cargos, funções e responsáveis, e levar de cada unidade aos seus contatos autorizados e processos [RF-015B][D45][PRD 11.1C].

**Perfis.** Perfis internos da PMRO com acesso ao cadastro de unidades. O acesso de externos não está definido [VAL-15].

**Entrega.** Entrega 3 [D46].

**Disposição (desktop, modo diagrama)**

```
+------------------------------------------------------------------------------------------+
| Organograma                [Diagrama | Lista]   [Buscar unidade...]  [Expandir tudo]     |
|                                                  [Recolher tudo] [-] 100% [+] [Ajustar]  |
+------------------------------------------------------------------------------+-----------+
|                         +----------------------------+                       | DETALHE   |
|                         | NÍVEL 1 (marinho-900)      |                       | 1º BPM    |
|                         | Unidade Superior Fictícia  |                       | fictício  |
|                         +-------------+--------------+                       |           |
|                  +--------------------+---------------------+                | Resp.:    |
|         +--------+---------+                     +----------+--------+       | Ten. Cel. |
|         | NÍVEL 2          |                     | NÍVEL 2           |       | Exemplo   |
|         | (marinho-700)    |                     | DPE               |       | Comandante|
|         | Comando Fictício |                     | Divisão de Proj.  |       |           |
|         | Regional [-]     |                     | Estruturais [+]   |       | Contato:  |
|         +--------+---------+                     +-------------------+       | (oculto)  |
|          +-------+--------+                                                  |           |
|   +------+------+  +------+------+                                           | Processos |
|   | NÍVEL 3     |  | NÍVEL 3     |                                           | ativos: 4 |
|   | (branco,    |  | 2ª Cia      |                                           | [Ver >]   |
|   |  borda      |  | fictícia    |                                           |           |
|   |  royal-600) |  | 2 processos |                                           | Histórico |
|   | 1º BPM fic. |  +-------------+                                           | da unidade|
|   | 4 processos |                                                            | [Ver >]   |
|   +-------------+                                                            |           |
+------------------------------------------------------------------------------+-----------+
```

**Disposição (modo lista, padrão no celular)**

```
+--------------------------------------+
| Organograma        [Diagrama|Lista]  |
| [Buscar unidade...]                  |
|--------------------------------------|
| v Unidade Superior Fictícia  Nível 1 |
|   v Comando Fictício Regional  Nív. 2|
|     > 1º BPM fictício · 4 processos  |
|     > 2ª Cia fictícia · 2 processos  |
|   > DPE · Divisão de Projetos        |
|     Estruturais               Nív. 2 |
+--------------------------------------+
```

**Blocos e componentes**

| Bloco | Componentes | Especificação |
|---|---|---|
| Barra de ferramentas | `ToggleGroup` (Diagrama, Lista), `Input` de busca com `Command`, `Button` (expandir, recolher, zoom, ajustar à tela) | A busca destaca o nó encontrado e expande o caminho até ele |
| Diagrama | Biblioteca de diagramas a escolher na Fase 0 [PRD 12.2][VAL-02], renderizada em SVG | Conectores ortogonais em grafite-600 de 1,5 px; arrastar para mover a área; zoom por botões e pela roda do mouse com Ctrl |
| Nó | `Card` compacto | Sigla e nome, cargo ou função do responsável, nome do responsável, contagem de processos ativos quando o perfil puder ver, botão de expandir ou recolher com o número de subordinados ("+3") |
| Níveis | Diferenciação visual | Nível 1: fundo marinho-900, texto branco, borda superior ouro-500. Nível 2: fundo marinho-700, texto branco. Nível 3 e seguintes: fundo branco, borda esquerda de 4 px royal-600, texto grafite-800. Todos têm o texto "Nível N" no nó [REC] |
| Equipe da DPE | Nós de pessoa | Ao expandir a DPE, aparecem os setores ou equipes e as pessoas com cargo e função, com `Avatar` de iniciais (sem foto no MVP) [REC] |
| Detalhe | `Sheet` lateral no desktop; página no celular | Responsável, contatos autorizados (mascarados sem permissão, D26), processos da unidade conforme permissão, link para o histórico da unidade [RF-023][PRD M02] |
| Lista | Árvore (`Collapsible` aninhado com papéis de árvore) | Mesma informação do diagrama, com indentação, nível em texto e contagem de processos |

- O organograma é gerado do cadastro de unidades e lotações, sem edição paralela. A tela não tem botão de editar nós; quem administra o cadastro é levado à tela de cadastro [PRD M02].

**Dados exibidos (exemplo fictício).** Unidade Superior Fictícia (nível 1); Comando Fictício Regional e DPE (nível 2); 1º BPM fictício com 4 processos ativos e 2ª Cia fictícia com 2 (nível 3); responsável do 1º BPM fictício: "Ten. Cel. Exemplo", comandante, contato oculto pelo perfil.

**Ações.**

- *Primárias:* expandir e recolher nós; abrir o detalhe de uma unidade; ver processos da unidade.
- *Secundárias:* buscar; alternar diagrama e lista; zoom; ajustar à tela; ver histórico da unidade.

**Estados.**

- *Vazio:* "Nenhuma unidade cadastrada. O organograma é montado a partir do cadastro de unidades" e, para o administrador, link ao cadastro.
- *Carregando:* esqueleto de 3 níveis com nós cinza.
- *Erro:* `Alert` com "Tentar novamente"; o modo lista continua disponível se os dados chegaram.
- *Sem permissão:* processos e contatos não autorizados não aparecem nem na contagem; quando o perfil não pode ver a contagem, o nó mostra só a estrutura.
- *Offline:* padrão de 3 com a última versão carregada na página.
- *Hierarquia grande:* com mais de 30 nós visíveis, o diagrama inicia recolhido abaixo do nível 2 [REC].

**Microinterações e animações.** Expandir e recolher: filhos entram com opacidade e deslocamento de 8 px em 200 ms, conectores aparecem com opacidade; hover no nó eleva para nível 2 em 150 ms; zoom e ajuste à tela com transição de 300 ms; ao buscar, o nó encontrado recebe anel royal-600 e a área se centraliza nele. Com reduzir movimento, tudo é instantâneo.

**Acessibilidade [PRD 11.1E][PRD M02].**

- A alternativa em lista é obrigatória e acessível pelo botão "Lista" a qualquer momento. A lista usa `role="tree"`, `role="treeitem"`, `aria-expanded`, `aria-level` e `aria-setsize`, com navegação por setas (cima e baixo movem, direita expande, esquerda recolhe), Home e End.
- No modo diagrama, os nós também são focáveis em ordem hierárquica, com Enter para abrir o detalhe e espaço para expandir.
- O nível é informado em texto, não só pela cor.
- O diagrama tem resumo textual ("12 unidades em 3 níveis").

**Critérios de aceite visual.**

- **CA-T9-01** Os três primeiros níveis se distinguem por fundo e pelo texto "Nível N".
- **CA-T9-02** O modo lista mostra exatamente as mesmas unidades, níveis e contagens do diagrama.
- **CA-T9-03** É possível percorrer, expandir e abrir o detalhe de qualquer unidade só com teclado no modo lista.
- **CA-T9-04** Contato sem permissão aparece mascarado com o texto "oculto pelo seu perfil".
- **CA-T9-05** No celular, a tela abre no modo lista.
- **CA-T9-06** Não há controle de edição de nós.

---

### Tela 10 · Portal da contratada

**Objetivo.** Permitir que a empresa contratada acompanhe seus contratos e responda à Administração (documentos, respostas e evidências de correção), sem aprovar, encerrar ou alterar nada [RF-090C][D41][RN-011].

**Perfis.** Usuário de empresa contratada, convidado por patrocinador da DPE [RF-008A][D42]. A mesma estrutura reduzida de shell serve de base para setor PMRO, órgão externo e auditor, cada um com o próprio conteúdo [REC].

**Entrega.** Entrega 3 [PRD 0.2].

**Disposição (desktop)**

```
+------------------------------------------------------------------------------------------+
| HOMOLOGAÇÃO · DADOS FICTÍCIOS                                                            |
+--------------------+---------------------------------------------------------------------+
| DPE · PMRO         | Portal da contratada · Construtora Exemplo Ltda (fictícia)          |
| Portal da          |                                 [Sino 2]  [LE  Lucas Empresa v]     |
| contratada         +---------------------------------------------------------------------+
+--------------------+ [i] Seu acesso vale até 31/12/2027. Visualizações e downloads de    |
|  Meus contratos    |     documentos são registrados.                                     |
|  Pendências   (2)  +---------------------------------------------------------------------+
|  Não conformidades | Contrato 900/2026 (fictício) · Obra do quartel fictício             |
|               (1)  | Vigência: 01/02/2027 a 31/12/2027 · faltam 296 dias                 |
|  Documentos        |---------------------------------------------------------------------|
|  enviados          | DADOS DO CONTRATO (somente leitura)        | O QUE PRECISA DE VOCÊ  |
|  Notificações      | CNPJ 99.999.999/0001-99 (fictício)         | [!] NC 3.2 crítica     |
|                    | Objeto: reforma do quartel fictício        |     Armaduras expostas |
|                    | Valor: R$ 1.000.000,00 (fictício)          |     prazo 20/03 · 6 d  |
|                    | OS: 05/02/2027 · Prazo de execução: 180 d  |     [Responder NC]     |
|                    | Fiscal: Carlos Fictício                    | [ ] Enviar ART de      |
|                    | Gestor: Ana Modelo                         |     execução · 25/03   |
|                    | Fiscalização: quinzenal · Medição: mensal  |     [Enviar documento] |
|                    |-------------------------------------------+-------------------------|
|                    | [Pendências] [Não conformidades] [Documentos] [Ordem de serviço]    |
|                    | tabela 2.2 da aba selecionada                                       |
+--------------------+---------------------------------------------------------------------+
```

**Disposição (responder NC)**

```
+--------------------------------------------------------------+
| Responder NC 3.2 · Armaduras expostas            [Crítica]   |
| Prazo de correção: 20/03/2027 · faltam 6 dias                |
| Descrição da DPE: ...                                        |
| Evidência da fiscalização: [foto 3.2-a] (visualizar)         |
|--------------------------------------------------------------|
| Sua resposta (obrigatório)                                   |
| [_________________________________________________________]  |
| Evidências da correção                                       |
| [Escolher arquivos]  foto_correcao_01.jpg [=====] Enviado    |
|                                                              |
| Depois do envio, o fiscal verifica a correção. Só a DPE      |
| encerra a NC.                                                |
|                                         [Cancelar] [Enviar]  |
+--------------------------------------------------------------+
```

**Blocos e componentes**

| Bloco | Componentes | Especificação |
|---|---|---|
| Shell reduzido | `Sidebar` com 5 itens, cabeçalho sem busca global | Menu: Meus contratos, Pendências, Não conformidades, Documentos enviados, Notificações. Sem busca global [D42]. Marca "DPE · PMRO" com subtítulo "Portal da contratada" |
| Aviso de acesso | `Alert` informativo | Validade do acesso e registro de visualizações e downloads [D42][RF-008C][RF-008D] |
| Meus contratos | Lista de cards quando há mais de um contrato | Número, objeto resumido, vigência com contagem, pendências e NC abertas |
| Dados do contrato | `Card` somente leitura | Campos do contrato mínimo de D24: número, empresa e CNPJ, objeto, valor, vigência, data da OS, prazo de execução, fiscal e gestor, periodicidade de fiscalização e de medição [RF-090A] |
| O que precisa de você | `Card` com lista de ações | Pendências e NC abertas ordenadas por prazo, cada uma com botão de resposta |
| Abas | `Tabs` + tabela com filtros (2.2) | Pendências, Não conformidades (criticidade, prazo, situação, ciclos anteriores), Documentos (enviados pela empresa e compartilhados pela DPE), Ordem de serviço |
| Responder NC ou pendência | `Dialog` (desktop) ou página (celular) com `Form`, `Textarea`, área de arquivos com `Progress` | Envio de resposta e evidências [RF-080]; o texto explica que o encerramento é da DPE [PRD M10] |
| Documento restrito | Linha com ícone `Lock` | "Download não liberado. Solicite ao responsável da DPE" quando o patrocinador não liberou [D42]. A visualização na tela segue a permissão do escopo |

**Dados exibidos (exemplo fictício).** Construtora Exemplo Ltda, CNPJ 99.999.999/0001-99; contrato 900/2026; valor R$ 1.000.000,00; vigência de 01/02/2027 a 31/12/2027; OS em 05/02/2027; prazo de execução de 180 dias; fiscal Carlos Fictício; gestora Ana Modelo; fiscalização quinzenal e medição mensal; NC 3.2 crítica com prazo em 20/03/2027. Todos os dados são fictícios.

**Ações.**

- *Primárias:* Responder NC; Responder pendência; Enviar documento.
- *Secundárias:* ver contrato e OS; registrar ciência de notificação; baixar documento liberado; filtrar.
- **Não existem** na interface: aprovar, atestar, encerrar NC, alterar valores ou prazos, excluir documentos da Administração [RF-090C][RN-011]. A possibilidade de remover um documento próprio enviado por engano ainda é [VAL-16].

**Estados.**

- *Vazio:* "Nenhuma pendência aberta para a sua empresa" com ícone `CircleCheck`.
- *Carregando:* esqueleto do card de contrato e da lista.
- *Erro no envio:* mensagem com o arquivo e o motivo (tamanho, formato); o texto da resposta é mantido.
- *Sem permissão:* contrato fora do escopo segue o padrão de 3, sem confirmar existência; URL de processo interno ou do módulo de lições leva à mesma mensagem [D44].
- *Acesso perto do fim:* a partir de 30 dias antes da validade, o aviso passa a alerta ouro: "Seu acesso termina em 31/12/2027. Fale com o responsável da DPE para renovar" [REC].
- *Acesso vencido, revogado ou bloqueado por 90 dias sem uso:* o login leva à mensagem genérica de conta indisponível (tela 2) [RF-008D].
- *Offline:* padrão de 3.

**Microinterações e animações.** Mesmas do sistema interno, de forma contida: hover em cards, toast de "Resposta enviada", progresso de envio. Sem faixa de destaque com vidro e sem contadores animados, pois o portal não tem indicadores [REC].

**Acessibilidade.**

- Linguagem simples, sem siglas internas sem explicação (por exemplo, "NC (não conformidade)" na primeira ocorrência).
- Os campos somente leitura do contrato são texto, não campos desabilitados, para leitura fluida pelo leitor de tela.
- Formulário de resposta com erros ligados aos campos e resumo no topo.

**Critérios de aceite visual.**

- **CA-T10-01** O cabeçalho não tem busca global.
- **CA-T10-02** Nenhum botão de aprovar, atestar, encerrar ou excluir documento da Administração aparece em nenhum estado.
- **CA-T10-03** O aviso de validade do acesso e de registro de visualizações aparece no topo do portal.
- **CA-T10-04** Documento restrito sem liberação mostra o cadeado e o texto, sem botão de download.
- **CA-T10-05** O diálogo de resposta de NC informa que o encerramento é feito pela DPE.
- **CA-T10-06** Em 390 × 844, "O que precisa de você" aparece antes dos dados do contrato.

---

## 5. Rastreabilidade das telas

| Tela | Requisitos e decisões principais |
|---|---|
| 1 · Shell | PRD 11.1, 11.1A, 11.2, 10.8, 10.9; RF-003, RF-008, RF-122, RF-123A, RF-128; D31, D35, D40, D42, D45 |
| 2 · Login | RF-004, RF-004A, RF-004B, RF-004C; D32, D33, D42 |
| 3 · Dashboard da Chefia | RF-111, RF-113, RF-114, RF-114A, RF-114B, RF-118 (fora do MVP), RF-121; D06, D07, D09, D11, D15, D17, D36, D43; PRD 11.4 |
| 4 · Meu trabalho | PRD 4.2; RF-027, RF-035, RF-057, RF-114; D07, D09, D13, D14, D36 |
| 5 · Fila de triagem | RF-015, RF-015A, RF-017, RF-020 a RF-025; D04 a D07, D13 a D15 |
| 6 · Nova solicitação | RF-016, RF-016A, RF-018, RF-019, RF-024, RF-044, RF-046, RF-046A, RF-051; D03, D04, D05, D16, D17, D29; PRD 11.7 |
| 7 · Página do processo | PRD 11.3, 5.4; RF-023, RF-026 a RF-036, RF-046, RF-051, RF-053A, RF-114C, RF-132, RF-135, RF-136; D09, D10, D26, D38, D44 |
| 8 · Campo (PWA) | RF-066, RF-067, RF-071 a RF-074C, RF-077; D20 a D23, D34; PRD 11.1E (modo de campo) |
| 9 · Organograma | RF-015B, RF-023; D26, D45; PRD 11.1C, 11.1E |
| 10 · Portal da contratada | RF-008A a RF-008D, RF-080, RF-090A, RF-090C; D24, D41, D42, D44; RN-011, RN-012 |

## 6. Roteiro da revisão de design (PRD 11.1F)

**Antes da revisão (verificação automática, em Playwright com axe-core):**

1. Cada tela-chave é aberta em 1366 × 768, 1024 × 768 e 390 × 844, com dados fictícios de exemplo e em todos os estados descritos (vazio, carregando, erro, sem permissão, offline).
2. Verificação de contraste e demais regras WCAG 2.2 AA sem nenhuma falha nas telas-chave [PRD 11.1F].
3. Com `prefers-reduced-motion: reduce` emulado, a página não tem animações em execução (`document.getAnimations()` vazio depois do carregamento) e os KPIs mostram o valor final de imediato [PRD 11.1F].
4. Zoom de 200% e largura de 320 px sem perda de função e sem rolagem horizontal fora de tabelas.
5. Navegação completa por teclado nas jornadas de cada tela, com foco visível e nunca escondido sob barras fixas.
6. Medição de tempo das telas conforme as metas de PRD 10.1, com e sem efeitos, para confirmar que os efeitos não pioram as metas.

**Na revisão (avaliação humana, tela por tela):**

| Critério | Pergunta |
|---|---|
| Hierarquia | O objetivo principal da tela é o primeiro elemento que se percebe? Há uma única ação primária por contexto? |
| Paleta | O azul-marinho predomina na estrutura? Ouro e celeste aparecem só como realce, sem excesso de cores simultâneas? |
| Componentes | Todos os indicadores usam os componentes do catálogo (seção 2), sem variações locais? |
| Status | Todo estado, prioridade e tendência tem texto e ícone? |
| Efeitos | Vidro só nos elementos permitidos (1.9)? Animações curtas e úteis? Modo de campo leve? |
| Linguagem | Mensagens dizem o que aconteceu e como resolver, em termos da DPE? |
| Identidade | A tela parece feita sob medida para a PMRO, sem aparência de template genérico [D45]? |

Resultado: cada tela recebe "aprovada", "aprovada com ajustes" (lista de ajustes) ou "reprovada" (motivos), com data e revisor. O tema visual final ainda depende do setor competente da PMRO antes da produção [PRD 11.1F].

## 7. Pontos para validação [VAL]

| Nº | Ponto | Por que precisa de validação | Quem valida |
|---|---|---|---|
| VAL-01 | Família tipográfica | O PRD pede tipografia profissional, mas não define a fonte; licença e desempenho de carregamento precisam ser avaliados | Revisão de design; setor competente da PMRO |
| VAL-02 | Bibliotecas de gráficos e de diagramas | A escolha está prevista para a Fase 0 [PRD 12.2]; precisa atender acessibilidade, reduzir movimento e desempenho | Desenvolvedor responsável; Diretoria de Informática |
| VAL-03 | Cores dos badges de estado e de prioridade | O mapeamento das seções 2.3 e 2.4 é proposta deste documento | Chefia da DPE; revisão de design |
| VAL-04 | Token intermediário para bordas de controle | Prata-300 não atinge 3:1 sobre branco; grafite-600 atende, mas pode ficar pesado. Um novo token de cinza com ≥ 3:1 sobre branco exige incluir cor fora da paleta informada | Revisão de design |
| VAL-05 | Ordem das abas de triagem antes da aceitação | D14 usa prioridade homologada e data de aceitação, que ainda não existem na triagem; a adaptação da tela 5 é proposta | Chefia da DPE |
| VAL-06 | Formato do protocolo temporário | D04 cria o protocolo, mas não define o formato; "PROT-000123" é só ilustrativo | Chefia da DPE |
| VAL-07 | Mensagens e duração do bloqueio de login | D32 define 5 tentativas, mas não a duração do bloqueio; o aceite do PRD fala da 6ª tentativa. Também é preciso decidir se a mensagem de bloqueio pode revelar que a conta existe | Segurança institucional; Diretoria de Informática |
| VAL-08 | Aviso de sessão expirando | A proposta de avisar aos 28 minutos não muda a regra de 30 minutos, mas precisa de concordância da segurança | Segurança institucional |
| VAL-09 | Janela de "a vencer" | Indicadores e "Meu trabalho" precisam de uma janela de antecedência; o PRD prevê janelas parametrizadas (RF-125) sem valor inicial | Chefia da DPE (governança D12) |
| VAL-10 | Diferença entre dashboard estratégico e tático | PRD 4.2 cita os dois sem detalhar o conteúdo de cada um | Chefia da DPE |
| VAL-11 | Ações críticas sem alçada | O PRD exige que a ação não esteja habilitada; a tela propõe mostrar desabilitada para a equipe e ocultar para externos | Chefia da DPE |
| VAL-12 | Abas da página do processo por fluxo | A proposta oculta abas que não se aplicam ao fluxo e à etapa | Chefia da DPE; equipe técnica |
| VAL-13 | Exceção de localização | Lista de motivos sugeridos (hoje texto livre) e uso de mapa sem conexão | Equipe de fiscalização da DPE |
| VAL-14 | Foto recusada por integridade | O PRD manda recusar e avisar, mas não define o que o fiscal faz em seguida (refazer, justificar, anexar de outra forma) | Chefia da DPE; jurídico da PMRO (valor probatório, D22) |
| VAL-15 | Acesso e posição do organograma | O item não consta da navegação de PRD 11.2; não está definido se externos veem o organograma nem quais contatos aparecem | Chefia da DPE; segurança institucional |
| VAL-16 | Remoção de documento próprio pela contratada | RF-090C proíbe excluir documentos da Administração, mas não trata de documento da própria empresa enviado por engano | Chefia da DPE; área de contratos |
| VAL-17 | Brasão e tema visual | O uso do brasão depende de autorização, e o tema final depende de aprovação antes da produção [D45] | Setor competente da PMRO |
| VAL-18 | Escopo da busca para demandante e setor PMRO | D42 tira a busca de externos; para demandante e setor interno, o escopo da busca não está definido (a proposta é limitar às próprias solicitações e aos itens recebidos) | Chefia da DPE; segurança institucional |
| VAL-19 | Faixa de ambiente | A faixa "dados fictícios" é proposta; confirmar textos e se aparece também no piloto (que já é produção) | Chefia da DPE |
| VAL-20 | Matriz de dispositivos e tamanhos de referência | Os tamanhos de 1.8 são proposta até a matriz de dispositivos homologados [PRD 10.9] | Diretoria de Informática |
| VAL-21 | Opções de urgência informada | O PRD pede a urgência do demandante, mas não define as opções | Chefia da DPE |
| VAL-22 | Orçamento de desempenho da interface | PRD 10.1 define tempos de resposta, mas não limites de tamanho de página ou de JavaScript para o celular de campo | Desenvolvedor responsável; Diretoria de Informática |
