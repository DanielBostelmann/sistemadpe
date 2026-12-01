# Fase 0 — Descoberta e detalhamento

Produtos previstos para a Fase 0 no PRD (seção 15.1, decisão D46) e situação de cada um.

| Produto previsto no PRD | Documento | Situação |
|---|---|---|
| Inventário da planilha | [01-inventario-planilha.md](01-inventario-planilha.md) | Pronto; 5 pontos [VAL] |
| Tabela de correspondência de status | [02-correspondencia-status.md](02-correspondencia-status.md) | Proposta; **aprovação da Chefia** e 6 pontos [VAL] |
| Detalhamento dos fluxos F0–F3 | [03-fluxos-detalhados.md](03-fluxos-detalhados.md) | Proposta; 47 pontos [VAL] (V-01 a V-47) |
| Matriz de ações por perfil | [04-matriz-acoes.md](04-matriz-acoes.md) | Proposta; 55 pontos [VAL] e 45 casos de teste |
| Escolha das bibliotecas (gráficos, diagramas e complementares) | [05-bibliotecas.md](05-bibliotecas.md) | Proposta (ADR-0001); 5 itens sem escolha |
| Tema visual | [06-design-tokens.md](06-design-tokens.md) | Proposta com contraste verificado |
| Protótipo das telas-chave | [07-telas-chave.md](07-telas-chave.md) | **Especificação textual pronta**; protótipo navegável ainda não construído |
| Arquivo de instruções para IA | [`AGENTS.md`](../../AGENTS.md) e [`.kiro/steering/sistemadpe.md`](../../.kiro/steering/sistemadpe.md) | Pronto |

## Validações necessárias antes de iniciar a Entrega 1

Os documentos acumulam cerca de 140 pontos [VAL]. Nem todos bloqueiam o início. Estes bloqueiam a Entrega 1 (login, triagem, fluxos, documentos e painéis):

| # | Ponto | Onde |
|---|---|---|
| 1 | Aprovar a tabela de correspondência de status e esclarecer "Aguardando orçamento", "ata 59" e "Aguardando instrução" | 02, seção 6 |
| 2 | Quem designa o técnico de triagem e a quem o nível 3 pode ser delegado | 03 V-09; 04 VAL-19, VAL-20 |
| 3 | Ordem da fila **durante** a triagem (D14 usa dados que só existem após a aceitação) | 07 VAL-05 |
| 4 | Quem vê cada nível de acesso e quem vê dados pessoais sem máscara | 04 VAL-03, VAL-04 |
| 5 | Demandante vê toda a unidade ou só o que abriu | 04 VAL-16 |
| 6 | Quem aprova a dispensa de fase e como funciona a reabertura | 03 V-01, V-17; 04 VAL-29 |
| 7 | Revisor diferente do autor e disciplinas com um só profissional | 03 V-08; 04 VAL-30 |
| 8 | Prazo padrão de complementação e o que ocorre no vencimento | 03 V-11 |
| 9 | Contagem em dias úteis ou corridos dos prazos do workshop | 03 V-45 |
| 10 | Fonte tipográfica e aprovação preliminar da paleta | 06; 07 VAL-01 |

Os demais pontos podem ser decididos durante a Entrega 1 ou antes das Entregas 2 e 3, conforme o módulo.

## Dados reais

Nenhum documento desta pasta contém nomes, matrículas, números de processo ou valores reais. A planilha foi lida apenas para extrair a estrutura (D31).
