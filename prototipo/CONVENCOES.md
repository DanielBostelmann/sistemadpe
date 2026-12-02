# Convenções do protótipo clicável

O protótipo fica em `prototipo/`, separado da aplicação definitiva (opção A). Ele não tem banco, login real nem rede: os dados são **fictícios** (D31) e ficam em memória no navegador, persistidos em `localStorage`.

## Como rodar

```bash
cd prototipo
pnpm install
pnpm dev        # desenvolvimento em http://localhost:3000
pnpm build && pnpm start
```

No topo da tela, o menu do usuário permite **trocar o perfil de demonstração** (13 perfis), ajustar o tamanho do texto, ligar "reduzir movimento" e **restaurar os dados de demonstração**.

## Versão do Next.js

Next.js 16.4 com `cacheComponents`. Leia o guia correspondente em `node_modules/next/dist/docs/` antes de usar APIs de roteamento. Regras práticas:

- telas são componentes de cliente (`"use client"`) que leem o armazém;
- `useSearchParams()` precisa de um `<Suspense>` acima;
- rota dinâmica (`[id]`): `page.tsx` de servidor exporta `generateStaticParams` com os ids da semente e renderiza um componente de cliente que usa `useParams()`.

## Base compartilhada (não altere sem combinar)

| Arquivo | Conteúdo |
|---|---|
| `src/lib/dominio/tipos.ts` | Tipos e rótulos do domínio (perfis, estados D10, prioridades, fluxos, entidades) |
| `src/lib/dominio/regras.ts` | Regras puras: `HOJE`, dias úteis, inatividade D11, fila D14, triagem 07 VAL-05, medição D25, formatação |
| `src/lib/dominio/navegacao.ts` | Menu por perfil e `podeAcessar` |
| `src/lib/dados/fluxos.ts` | Fases F0–F3 |
| `src/lib/dados/semente.ts` | Dados fictícios |
| `src/lib/estado/armazem.tsx` | `useArmazem()` (dados, sessão, usuário, preferências, `atualizar`, `registrarAuditoria`, `registrarEvento`, `trocarPerfil`) e `useConsultas()` |
| `src/components/dpe/badges.tsx` | Badges de estado, prioridade, situação da prioridade, sincronização e nível de acesso |
| `src/components/dpe/kpi.tsx` | `CartaoKpi` (variantes padrão, destaque e compacto) |
| `src/components/dpe/comuns.tsx` | `CabecalhoPagina` (com `faixa`), `Bloco`, `Prazo`, `EstadoVazio`, `SemPermissao`, `Aviso`, `AvatarUsuario`, `NomeUsuario`, `DadoMascarado` |
| `src/components/dpe/linha-do-tempo.tsx` | `LinhaDoTempo` |
| `src/components/dpe/dialogo-motivo.tsx` | `DialogoMotivo` (motivo e prazo obrigatórios) |
| `src/components/dpe/movimento.tsx` | `Entrada`, `NumeroAnimado`, `useSemMovimento` |
| `src/components/ui/*` | shadcn/ui (Radix): accordion, alert, avatar, badge, breadcrumb, button, calendar, card, chart, checkbox, collapsible, command, dialog, dropdown-menu, input, input-group, label, popover, progress, radio-group, scroll-area, select, separator, sheet, sidebar, skeleton, sonner, switch, table, tabs, textarea, toggle, toggle-group, tooltip |

Bibliotecas instaladas: recharts (via `components/ui/chart`), @xyflow/react, @dagrejs/dagre, @tanstack/react-table, react-hook-form, zod, motion, lucide-react, date-fns, sonner.

## Regras de tela

1. Interface em português do Brasil; código em inglês ou português de domínio, como já está na base.
2. Cores **somente pelos tokens** (`marinho-900`, `royal-600`, `ouro-500` etc.). Ouro-500 e celeste-400 nunca como texto, ícone ou série sobre fundo branco. Bordas de controle em `grafite-600`.
3. Status sempre com **texto e ícone**. Gráficos com `accessibilityLayer` e tabela equivalente.
4. Animações só com `Entrada`, `NumeroAnimado` ou classes `card-interativo`; até 300 ms; respeitam "reduzir movimento".
5. Vidro (`vidro`) apenas sobre `faixa-marinho`.
6. Toda ação relevante chama `registrarAuditoria` e, quando ligada a processo, `registrarEvento`.
7. Ações sem alçada aparecem desabilitadas com o motivo em texto (ou ocultas, se o perfil nem deve saber que existem).
8. Externos (SPM, OEX, CTD, AUD) só veem itens compartilhados; demandante só a própria unidade.
9. Dados apenas fictícios. Nunca use nomes, números ou valores da planilha real.
