# Fase 0 — Descoberta e detalhamento

Produtos previstos para a Fase 0 no PRD (seção 15.1, decisão D46) e situação de cada um.

| Produto previsto no PRD | Documento | Situação |
|---|---|---|
| Inventário da planilha | [01-inventario-planilha.md](01-inventario-planilha.md) | Pronto; qualidade dos dados fica com a DPE (D48) |
| Tabela de correspondência de status | [02-correspondencia-status.md](02-correspondencia-status.md) | Pronto; interpretação de status ambíguos feita na migração real (08, categoria M) |
| Detalhamento dos fluxos F0–F3 | [03-fluxos-detalhados.md](03-fluxos-detalhados.md) | Pronto |
| Matriz de ações por perfil | [04-matriz-acoes.md](04-matriz-acoes.md) | Pronto, com 45 casos de teste |
| Escolha das bibliotecas | [05-bibliotecas.md](05-bibliotecas.md) | Pronto (ADR-0001) |
| Tema visual | [06-design-tokens.md](06-design-tokens.md) | Pronto; ajustes de cor aplicados também no PRD 11.1 |
| Telas-chave | [07-telas-chave.md](07-telas-chave.md) | Especificação pronta; protótipo clicável é o próximo passo |
| Resolução das pendências | [08-resolucao-pendencias.md](08-resolucao-pendencias.md) | Pronto (D47) |
| Instruções para IA | [`AGENTS.md`](../../AGENTS.md), [`CLAUDE.md`](../../CLAUDE.md) e [`.kiro/steering/sistemadpe.md`](../../.kiro/steering/sistemadpe.md) | Pronto |

## Como ler as marcações [VAL] dos documentos 01 a 07

As marcações [VAL] foram mantidas no texto para rastreabilidade. **A resolução de cada uma está em [08](08-resolucao-pendencias.md)** e prevalece sobre a proposta original:

| Categoria em 08 | Quantidade (itens únicos) | Significado |
|---|---:|---|
| A | 99 | Adotado como regra |
| P | 16 | Adotado como parâmetro editável (D12) |
| M | 7 | Só se aplica à migração real |
| E | 9 | Depende de área externa; comportamento provisório definido |

Nenhum item bloqueia o protótipo nem o desenvolvimento com dados fictícios. Os itens E e as pendências do PRD 19.2 bloqueiam apenas a entrada em produção.

## Dados reais

Nenhum documento desta pasta contém nomes, matrículas, números de processo ou valores reais. A planilha foi lida apenas para extrair a estrutura (D31).
