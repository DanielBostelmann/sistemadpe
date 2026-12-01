# Fase 0 — 01. Inventário da planilha atual

**Fonte:** planilha "Projetos DPE 2026", indicada no item 1.6 do workshop como documento de referência.  
**Data da leitura:** 01/12/2026, a partir do arquivo exportado.  
**Decisão relacionada:** D38 (migração da planilha).

> Este inventário descreve **somente a estrutura** da planilha: abas, seções, colunas, valores de status e problemas de qualidade. Não reproduz nomes, matrículas, números de processo nem valores, para respeitar D31 (nenhum dado real fora da produção) e D26 (dados pessoais). O arquivo original não foi copiado para o repositório.

## 1. Resumo

| Item | Valor |
|---|---:|
| Abas | 11 |
| Linhas de dados (aproximado, todas as abas) | 224 |
| Números SEI distintos em todas as abas | 142 |
| Números SEI presentes em mais de uma aba | 24 |
| Valores diferentes de STATUS na aba principal | 16 |

O total de 142 números SEI distintos inclui processos concluídos. O workshop informa cerca de 145 processos **ativos**. A diferença precisa ser reconciliada com a Chefia: parte dos processos ativos pode não estar na planilha, ou a contagem do workshop pode incluir demandas sem número SEI.

## 2. Abas

| Aba | Linhas de dados | Colunas | Conteúdo | Destino na plataforma |
|---|---:|---|---|---|
| Gestão de Processos - Projetos | ~72 | Seq., Processo, Data, Anotações, Custo estimado, Responsável, Unidade orçamentária, Status | Lista principal, dividida em 8 seções por situação | **Processos** (ativos e encerrados) |
| Manutenção Predial 2026 | ~2 | Mesmas da aba principal | Manutenções do ano | Processos (fluxo F2) |
| Obras no QCG | ~15 | Mesmas da aba principal | Obras do Quartel do Comando-Geral, em 4 seções | Processos; marcar unidade beneficiada QCG |
| Demandas atendidas e Visita Téc | ~21 | Seq., Processo, Data, Descrição, Ações, Observações, Responsável | Demandas atendidas, visitas técnicas solicitadas e demandas diversas | Processos (fluxo F1); "Ações" vira tipo de entrega (relatório, parecer, laudo, visita) |
| Plano Diretor QCG | ~49 | Seq., Data, Tipo, Descrição, Orçamento, Ações | Itens do plano diretor do Comando-Geral | Processos relacionados ao processo do Plano Diretor (RF-023) |
| Eficiência Energética | ~7 | Mesmas da aba principal | Projetos de eficiência energética | Processos; etiqueta "eficiência energética" |
| Prioridades CPOF | ~11 | Seq., Processo, Data, Anotações, m², Custo estimado | Projetos prontos priorizados pelo CPOF | Prioridade homologada pelo CPOF (D05) e área (m²) dos processos |
| Estudo de Solo pendente | ~1–5 | Seq., Processo, Projeto, Localidade, Status | Fila de estudos de solo | Tarefa de levantamento da fase F2.03 (sondagem) |
| Efetivo Técnico DPE | ~13 | Equipe, Função, Atribuição | Equipe da DPE e atribuições | **Usuários e lotações** (cadastro, não migração de processos) |
| Controle de ARTs/RRTs/TRT | ~21 | Seq., Processo SEI, Nº ART, Serviço técnico, Objeto, Técnico responsável, Data de emissão, Observação | ARTs emitidas pelo convênio CREA/PMRO | Documentos do tipo ART ligados aos processos, com responsável técnico |
| Dispensa 08 dias | ~12 | Ordem, Posto/graduação, Matrícula, Nome, Período | Controle de dispensas do efetivo | **Fora do escopo** (gestão de pessoal) — não migrar [VAL] |

## 3. Seções da aba principal

A aba principal usa **seções** (títulos em linha própria) como se fossem estados. Esses títulos carregam informação que precisa ser convertida:

| Seção | Linhas |
|---|---:|
| Projetos concluídos em 2026 - PMRO | 9 |
| Projetos concluídos pela SESDEC/PMRO | 1 |
| Projetos de obras em andamento - PM/RO | 4 |
| Projetos de obras em andamento - SESDEC | 4 |
| Projetos em tramitação na SUPEL | 3 |
| Projetos em fila de demanda para licitação | 6 |
| Projetos em fase de elaboração de projetos ou instrução de processo | 27 |
| Projetos em fila de demanda DPE | 17 |

A aba "Obras no QCG" repete o padrão com: concluídos, em execução, em tramitação na SUPEL e em fila de demanda.

## 4. Valores de STATUS encontrados

| Valor (aba principal) | Ocorrências |
|---|---:|
| Concluído | 10 |
| Em elaboração de projetos | 8 |
| Em tramitação | 6 |
| Em fila de demanda | 6 |
| Aguardando orçamento | 6 |
| Em andamento | 5 |
| Em elaboração de ETP | 3 |
| Em elaboração de projeto PPCIP | 2 |
| Atualização de demanda e projetos | 1 |
| Estudo de solo/Planialtimetria | 1 |
| Aguardando projetos da ata 59 | 1 |
| Terreno em fase de Reg. Fundiária | 1 |
| Em elaboração Laudo | 1 |
| Elaboração de projetos e Reg. Fund. | 1 |
| Elaboração de projetos | 1 |
| Elaboração de orçamento | 1 |

Outras abas acrescentam: "A iniciar", "Aguardando instrução", "Atendido", "Em andamento" e valores livres na coluna "Ações" do Plano Diretor.

A conversão desses valores está em [`02-correspondencia-status.md`](02-correspondencia-status.md).

## 5. Problemas de qualidade encontrados

> **Decisão D48 (01/12/2026):** os problemas abaixo e os campos faltantes serão corrigidos e preenchidos pela DPE no futuro, antes da migração real. Eles **não bloqueiam** o protótipo nem o desenvolvimento. A lista fica como referência para a conferência da planilha e para o importador.

| # | Problema | Onde | Tratamento proposto na migração |
|---|---|---|---|
| Q1 | Seção usada como status, e status da linha às vezes diverge da seção | Aba principal, Obras no QCG | Status da linha prevalece; seção usada para desempate; divergência vai para revisão |
| Q2 | Dois formatos de cabeçalho na mesma aba, deslocando colunas | Aba principal | Ler cada bloco com o cabeçalho que o antecede |
| Q3 | Coluna "Unidade orçamentária" contém nomes de responsáveis em vários blocos (consequência de Q2) e, no restante, guarda **fonte de recurso** (PM/RO, SESDEC, TJ, emenda parlamentar), não unidade | Aba principal | Mapear para o campo "fonte de recurso"; unidade beneficiada extraída de "Anotações" com revisão manual |
| Q4 | Unidade beneficiada só aparece dentro do texto livre de "Anotações" | Todas as abas de processos | Sugestão automática por busca de siglas (BPM, CIA, QCG, município) e confirmação humana |
| Q5 | "Responsável" com mais de uma pessoa em 18 de 72 linhas, e com nome de unidade em 13 | Aba principal | Primeira pessoa vira responsável principal; demais, responsáveis adicionais; unidades vão para "unidade beneficiada"; tudo revisado |
| Q6 | Responsáveis identificados por posto e nome de guerra, sem matrícula | Todas | Tabela de equivalência nome de guerra → usuário, preenchida pela Chefia |
| Q7 | Custo estimado como texto em 45 de 72 linhas, em formato brasileiro, e "0,00" em uma | Aba principal | Converter "1.234,56" para decimal; zero ou vazio vira "não informado" |
| Q8 | Datas anteriores ao ano do número SEI em alguns registros | Aba principal | Manter a data da planilha como "data de abertura original" e sinalizar para revisão |
| Q9 | No Plano Diretor, a coluna "Data" contém o número SEI e a coluna "Ações" mistura situação e nomes | Plano Diretor QCG | Mapeamento específico por coluna; nomes vão para responsáveis |
| Q10 | 24 números SEI aparecem em mais de uma aba (ex.: aba principal e Obras no QCG, aba principal e Prioridades CPOF) | Várias | Um processo por número SEI; abas adicionais viram etiquetas, prioridade ou relacionamentos; **sem fusão automática** de conteúdos divergentes |
| Q11 | Linhas sem número SEI | Demandas, Plano Diretor | Migrar com número SEI vazio; número DPE gerado normalmente |
| Q12 | Prioridades CPOF sem nível (crítica/alta/média/baixa), apenas ordem na lista | Prioridades CPOF | Ordem vira sequência de prioridade; nível definido pela DPE e homologado pelo CPOF após a migração [VAL] |

## 6. Dados pessoais e compartilhamento da planilha

As abas "Efetivo Técnico DPE" e "Dispensa 08 dias" têm nomes completos ou de guerra, posto, matrícula parcial e períodos de dispensa. A planilha estava acessível pelo link compartilhado no workshop.

**Recomendação [REC]:** restringir o compartilhamento da planilha às pessoas da DPE enquanto a migração não ocorre. Isso não depende da plataforma e reduz exposição de dados pessoais desde já.

## 7. Próximos passos da migração (D38)

1. Chefia aprova a tabela de correspondência de status (02).
2. Chefia preenche a equivalência nome de guerra → usuário (Q6).
3. Gerar cópia com dados fictícios para os testes de migração (D31).
4. Implementar o importador com relatório de rejeições por linha (RF-139).
5. Executar a migração real somente na produção paga e reconciliar contagens por aba e por status.

## 8. Pontos para validação [VAL]

- Reconciliação entre 142 números SEI distintos na planilha e os ~145 processos ativos citados no workshop.
- Exclusão da aba "Dispensa 08 dias" do escopo.
- Se as 49 linhas do Plano Diretor viram processos próprios ou itens de um único processo.
- Se os processos concluídos de anos anteriores a 2026 entram como histórico.
- Nível de prioridade a atribuir aos itens da aba Prioridades CPOF.
