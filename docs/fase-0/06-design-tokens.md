# Fase 0 — 06. Tokens de design e contraste

**Decisão relacionada:** D45 (identidade visual e UI/UX), PRD seção 11.  
**Situação:** proposta inicial. Os valores ficam num único arquivo de configuração do tema e podem ser trocados quando o manual da PMRO for fornecido, sem refazer telas (PRD 11.1).

A aplicação dos tokens em componentes e telas está em [07-telas-chave.md](07-telas-chave.md).

## 1. Paleta

| Token | Hex | Papel |
|---|---|---|
| `marinho-900` | `#0A1A33` | Cor predominante: menu lateral, cabeçalho de páginas de destaque, fundo de gráficos escuros |
| `marinho-800` | `#10284D` | Gradiente com o 900, superfícies elevadas sobre fundo escuro |
| `marinho-700` | `#173A6B` | Estados ativos no menu, cabeçalhos de tabela escuros |
| `royal-600` | `#1F4FBF` | Botão primário, links, foco, séries principais de gráfico sobre branco |
| `royal-500` | `#2F64D8` | Hover do primário, séries secundárias |
| `celeste-400` | `#4FA8E0` | Destaques e séries **somente sobre fundo marinho** |
| `celeste-200` | `#BFE3F7` | Fundo de destaque informativo com texto marinho |
| `verde-700` | `#146C43` | Texto e ícone de positivo, aprovado, em execução |
| `verde-100` | `#DDF3E7` | Fundo de badge positivo |
| `ouro-500` | `#D4A421` | Realce institucional e alertas importantes **sobre marinho**, ou como fundo com texto escuro |
| `ouro-700` | `#8A6508` | Versão do ouro para **texto sobre branco** |
| `ouro-100` | `#FBF0CF` | Fundo de alerta com texto grafite |
| `vermelho-700` | `#B42318` | Erro, prazo vencido, crítico |
| `vermelho-100` | `#FDE7E5` | Fundo de badge de erro |
| `prata-500` | `#7B8494` | Borda leve de controle sobre branco (alternativa ao `grafite-600`, que é o padrão em 07) |
| `prata-300` | `#C5CCD6` | Divisórias decorativas apenas |
| `prata-100` | `#EEF1F5` | Fundo de página e de cartões secundários |
| `branco` | `#FFFFFF` | Superfície de cartões e tabelas |
| `grafite-800` | `#262B33` | Texto principal |
| `grafite-600` | `#4A5260` | Texto secundário |

`prata-300` sobre branco tem contraste 1,62:1, abaixo dos 3:1 exigidos para bordas de controle (WCAG 2.2, critério 1.4.11). Por isso as bordas de controle usam `grafite-600` (7,87:1) como padrão, conforme [07-telas-chave.md](07-telas-chave.md). O token `prata-500` (3,77:1) foi acrescentado como opção mais leve e responde ao VAL-04 de 07.

## 2. Contraste verificado (WCAG 2.2)

Limites: **4,5:1** para texto normal; **3:1** para texto grande, ícones e bordas de controles.

| Primeiro plano | Fundo | Razão | Uso permitido |
|---|---|---:|---|
| grafite-800 | branco | 14,23 | Texto |
| grafite-800 | prata-100 | 12,56 | Texto |
| grafite-600 | branco | 7,87 | Texto secundário |
| grafite-600 | prata-100 | 6,95 | Texto secundário |
| branco | marinho-900 | 17,38 | Texto |
| branco | marinho-800 | 14,66 | Texto |
| branco | marinho-700 | 11,33 | Texto |
| prata-300 | marinho-900 | 10,74 | Texto secundário no menu |
| celeste-200 | marinho-800 | 10,85 | Texto |
| ouro-500 | marinho-900 | 7,56 | Texto e ícone |
| celeste-400 | marinho-900 | 6,63 | Texto e série de gráfico |
| celeste-400 | marinho-800 | 5,59 | Texto e série de gráfico |
| grafite-800 | ouro-500 | 6,19 | Texto sobre faixa dourada |
| grafite-800 | ouro-100 | 12,51 | Texto em alerta |
| ouro-700 | branco | 5,32 | Texto dourado sobre branco |
| ouro-700 | ouro-100 | 4,68 | Texto em alerta |
| royal-600 | branco | 7,17 | Texto, link, botão (branco sobre royal: 7,17) |
| royal-600 | prata-100 | 6,33 | Texto |
| royal-500 | branco | 5,34 | Texto |
| verde-700 | branco | 6,45 | Texto |
| verde-700 | verde-100 | 5,54 | Badge |
| vermelho-700 | branco | 6,57 | Texto |
| vermelho-700 | vermelho-100 | 5,55 | Badge |
| prata-500 | branco | 3,77 | Borda de controle (não texto) |
| **ouro-500** | **branco** | **2,30** | **Reprovado: nunca como texto, ícone ou série sobre branco** |
| **celeste-400** | **branco** | **2,62** | **Reprovado: nunca como texto, ícone ou série sobre branco** |
| **prata-300** | **branco** | **1,62** | **Reprovado para bordas de controle** |
| verde-600 `#1B8A55` | branco | 4,36 | Somente texto grande e ícones; preferir verde-700 |

## 3. Demais tokens

| Grupo | Proposta |
|---|---|
| Tipografia | Inter (licença OFL) proposta para o VAL-01 de 07, com algarismos tabulares em tabelas e KPIs; tamanho base 16 px (07, seção 1.4); escala 14, 16, 18, 20, 24, 32 em `rem` [VAL fonte] |
| Raio | 6 px controles, 12 px cartões, 16 px painéis de destaque |
| Elevação | 4 níveis de sombra suave, tingida de marinho com baixa opacidade |
| Espaçamento | escala de 4 px |
| Movimento | 150–300 ms, curva de saída suave; zero com "reduzir movimento" |
| Foco | anel de 2 px `royal-600` com afastamento de 2 px; sobre marinho, anel `ouro-500` |
| Vidro | desfoque de 12 px com fundo branco a 8–12% **somente** sobre gradiente marinho-900 → marinho-800 |

## 4. Cores de status (sempre com texto e ícone)

| Situação | Texto/ícone | Fundo |
|---|---|---|
| Ativo / aprovado | verde-700 | verde-100 |
| Aguardando (interno, demandante, externo) | ouro-700 | ouro-100 |
| Suspenso / sobrestado | grafite-600 | prata-100 |
| Crítico / vencido / erro | vermelho-700 | vermelho-100 |
| Informativo / em triagem | marinho-900 | celeste-200 |
| Encerrado / arquivado | grafite-600 | prata-100 |

## 5. Critério de aceite

O teste automatizado de acessibilidade (axe-core no Playwright, ver [05-bibliotecas.md](05-bibliotecas.md)) roda nas telas-chave e não pode apontar falha de contraste AA.
