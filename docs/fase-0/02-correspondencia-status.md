# Fase 0 — 02. Tabela de correspondência de status

**Decisões relacionadas:** D10 (estados), D08 (fluxos), D38 (migração).  
**Situação:** proposta para **aprovação da Chefia da DPE** antes do primeiro teste de migração.

Esta tabela converte cada valor de status e cada seção da planilha atual ([01-inventario-planilha.md](01-inventario-planilha.md)) em **fluxo, fase e estado** da plataforma. Os códigos de fase estão em [03-fluxos-detalhados.md](03-fluxos-detalhados.md) e os estados em PRD 5.4.2.

## 1. Regras gerais

1. **Status da linha prevalece sobre a seção.** A seção só é usada quando o status está vazio ou é genérico ("Em andamento", "Em tramitação"). Divergência entre status e seção vai para a fila de revisão.
2. **Fluxo pelo tipo de objeto.** Projeto de construção, reforma, ampliação ou manutenção vai para F2. Vistoria, laudo, parecer e visita técnica vão para F1. Obra em execução gera um processo F3 relacionado ao F2 de origem [V-31 de 03]. O que não se encaixar vai para F0.
3. **Fases anteriores ficam como "concluídas na migração".** O processo migrado começa na fase indicada; as fases anteriores aparecem na linha do tempo como "concluída antes da plataforma", sem tarefas reconstruídas (D38).
4. **Estados de espera recebem motivo e prazo** (D10). Na migração, o prazo padrão é de **30 dias** a partir da data da migração, para que cada responsável revise o processo no primeiro mês [VAL].
5. **Encerrados entram somente leitura** (D38).
6. **Toda linha convertida guarda o status original** num campo "status na planilha", consultável, para conferência.
7. **Linhas que caem em "revisão"** não entram até a Chefia decidir.

## 2. Valores de STATUS

| Status na planilha | Fluxo | Fase de entrada | Estado | Motivo/observação | Confiança |
|---|---|---|---|---|---|
| Concluído | Conforme objeto | Última fase | Encerrado | Histórico somente leitura | Alta |
| Atendido | F1 ou F0 | Última fase | Encerrado | Histórico somente leitura | Alta |
| A iniciar | F2 | F2.03 Levantamentos | Aguardando ação interna | "Aguardando início" | Média |
| Em fila de demanda (seção "fila de demanda DPE") | F2 | F2.03 Levantamentos | Aguardando ação interna | "Fila de demanda DPE" | Média |
| Em fila de demanda (seção "fila de demanda para licitação") | F2 | F2.10 Aprovação | Aguardando ação interna | "Projeto pronto, aguardando envio para licitação" | Média |
| Estudo de solo/Planialtimetria | F2 | F2.03 Levantamentos | Ativo | Tarefa de sondagem/levantamento planialtimétrico aberta | Alta |
| Terreno em fase de Reg. Fundiária | F2 | F2.03 Levantamentos | Sobrestado | "Regularização fundiária prévia" | Média [VAL] |
| Atualização de demanda e projetos | F2 | F2.04 Viabilidade e programa | Ativo | Registrada como repetição da fase | Média |
| Em elaboração de projetos | F2 | F2.05 Projeto arquitetônico | Ativo | Responsável confirma se já está em F2.06 | Média |
| Elaboração de projetos | F2 | F2.05 Projeto arquitetônico | Ativo | Igual ao anterior | Média |
| Elaboração de projetos e Reg. Fund. | F2 | F2.05 Projeto arquitetônico | Ativo | Tarefa paralela de regularização fundiária | Média |
| Em elaboração de projeto PPCIP | F2 | F2.06 Projetos complementares | Ativo | Disciplina: prevenção e combate a incêndio | Alta |
| Aguardando projetos da ata 59 | F2 | F2.06 Projetos complementares | Aguardando órgão ou setor externo | "Projetos contratados por ata" | Baixa [VAL] |
| Elaboração de orçamento | F2 | F2.08 Orçamento e documentação técnica | Ativo | — | Alta |
| Em elaboração de ETP | F2 | F2.08 Orçamento e documentação técnica | Ativo | Tarefa: ETP | Alta |
| Aguardando orçamento | F2 | F2.08 Orçamento e documentação técnica | **Revisão** | Pode significar orçamento técnico a elaborar (estado Ativo) ou disponibilidade orçamentária (estado Sobrestado) | Baixa [VAL] |
| Aguardando instrução | F2 | F2.08 Orçamento e documentação técnica | Aguardando ação interna | "Instrução do processo" | Baixa [VAL] |
| Em elaboração Laudo | F1 | F1.06 Relatório/Laudo | Ativo | — | Alta |
| Em tramitação (seção SUPEL) | F2 | F2.10 Aprovação | Aguardando órgão ou setor externo | "Licitação na SUPEL" | Alta |
| Em tramitação (seção SESDEC) | F2 | F2.10 Aprovação | Aguardando órgão ou setor externo | "Tramitação na SESDEC" | Média |
| Em tramitação (sem seção específica) | F2 | F2.10 Aprovação | **Revisão** | Órgão de destino não identificado | Baixa |
| Em andamento (seção "obras em andamento") | F3 relacionado ao F2 | F3.02 Fiscalização periódica | Ativo | F2 de origem encerrado com resultado "enviado e contratado" [VAL] | Média |
| Em andamento (Plano Diretor, Eficiência Energética, Demandas diversas) | Conforme objeto | **Revisão** | Ativo | Valor genérico; fase definida pelo responsável | Baixa |
| Vazio | — | **Revisão** | — | — | — |

## 3. Seções sem status na linha

| Seção | Fluxo | Fase | Estado |
|---|---|---|---|
| Projetos concluídos (qualquer órgão) | Conforme objeto | Última fase | Encerrado |
| Projetos de obras em andamento / em execução | F3 | F3.02 | Ativo |
| Projetos em tramitação na SUPEL | F2 | F2.10 | Aguardando órgão ou setor externo ("SUPEL") |
| Projetos em fila de demanda para licitação | F2 | F2.10 | Aguardando ação interna |
| Projetos em fase de elaboração de projetos ou instrução | F2 | F2.05 | Ativo |
| Projetos em fila de demanda DPE / Fila de demanda | F2 | F2.03 | Aguardando ação interna |
| Demandas atendidas | F1 | F1.08 | Encerrado |
| Solicitação de visita técnica | F1 | F1.03 Planejamento | Ativo |
| Demandas diversas em andamento | F0 | F0.03 Execução | Ativo |

## 4. Outras colunas

| Coluna/aba | Destino |
|---|---|
| "Ações" da aba Demandas (Relatório, Parecer técnico, Laudo técnico, Visita técnica, Encaminhamentos DER) | Tipo da entrega esperada no F1; "Encaminhamentos DER" vira comunicação com órgão externo |
| Aba Prioridades CPOF | Ordem da lista vira sequência sugerida; nível de prioridade definido pela DPE e homologado pelo CPOF depois da migração (D05) [VAL] |
| Aba Estudo de Solo pendente | Tarefa de sondagem aberta na F2.03 do processo correspondente |
| Aba Controle de ARTs | Documento lógico tipo ART no processo do número SEI; sem número SEI, vai para revisão |
| Aba Eficiência Energética | Etiqueta "eficiência energética" no processo |
| Aba Plano Diretor QCG | Processos relacionados ao processo do Plano Diretor (RF-023) [VAL: processo próprio ou item] |

## 5. Critério de aceite da correspondência

- 100% dos valores de status e seções da planilha aparecem em uma linha desta tabela.
- Nenhuma linha migrada fica sem fluxo, fase e estado, exceto as marcadas "Revisão", que aparecem na fila de revisão com o motivo.
- O relatório de teste de migração (com dados fictícios) mostra a contagem por status original e por estado de destino, e as duas contagens fecham.

## 6. Pontos para validação da Chefia [VAL]

1. Significado de "Aguardando orçamento": orçamento técnico a elaborar ou disponibilidade orçamentária?
2. Significado de "Aguardando projetos da ata 59" e "Aguardando instrução".
3. Regularização fundiária deve deixar o processo **sobrestado** ou apenas abrir tarefa paralela?
4. Obras em andamento: confirmar a criação de um processo F3 relacionado e o encerramento do F2 de origem.
5. Prazo padrão de 30 dias para revisar os processos migrados em espera.
6. "Fila de demanda DPE" representa demandas já aceitas pela DPE ou ainda sem triagem?
