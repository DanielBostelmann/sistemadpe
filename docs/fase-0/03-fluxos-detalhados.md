# Fase 0 · Documento 03: Fluxos detalhados F0, F1, F2 e F3

**Projeto:** sistemadpe, plataforma da Divisão de Projetos Estruturais (DPE) da PMRO  
**Versão deste documento:** 0.1 (proposta para validação)  
**Data:** 01/12/2026  
**Situação:** rascunho para validação da Chefia da DPE. Depois de validado, cada fluxo descrito aqui vira a versão `v1.0` do fluxo correspondente na plataforma, aprovada conforme a governança de parâmetros [D12].  
**Fontes:**

- PRD v2.0 (`docs/prd/ETAPA-2-PRD-completo.md`), em especial 0, 4, M03, M04 (5.4.1 a 5.4.5), M05, M06, M08, M09, M10, M12, M13, M15, 6, 7 e 9;
- registro de decisões D01 a D46 (`docs/prd/DECISOES-questionario.md`), que prevalecem sobre o PRD e o workshop;
- análise do workshop (`docs/prd/ETAPA-1-analise-documentacao.md`), seção 3.2 (15 macrofases) e seção 6 (parâmetros);
- Workshop de Requisitos da DPE de 06/05/2026, itens 2.1 a 2.5, 4.2 a 4.5, 5.1, 5.7, 6.1 a 6.6 e 7.1 a 7.6, consultados para tipos documentais, atividades paralelas, prazos e checklists. O conteúdo do workshop foi resumido e reformulado.

> **Legenda de rastreabilidade**
>
> - **[Dnn]** regra que vem da decisão Dnn do questionário.
> - **[ORI x.y]** necessidade registrada no workshop, item x.y.
> - **[SUG]** parâmetro sugerido no workshop, ainda não homologado como regra.
> - **[REC]** recomendação técnica deste documento (códigos, nomes, forma de modelar). Não cria regra institucional.
> - **[VAL V-nn]** premissa que adotei para fechar o fluxo e que precisa de validação da Chefia da DPE. O número remete à seção 10.
> - **RF-nnn, RN-nnn** requisito funcional ou regra de negócio do PRD.
>
> "Fase 3 (roadmap)" é a etapa de evolução do produto descrita no PRD 15.2. "F3" é o fluxo de fiscalização de obra. São coisas diferentes.

## Sumário

1. [Objetivo e alcance](#1-objetivo-e-alcance)
2. [Convenções](#2-convenções)
3. [Blocos comuns a todos os fluxos](#3-blocos-comuns-a-todos-os-fluxos)
4. [F0 Simplificado](#4-f0-simplificado)
5. [F1 Vistoria e laudo](#5-f1-vistoria-e-laudo)
6. [F2 Projeto de reforma, ampliação ou manutenção](#6-f2-projeto-de-reforma-ampliação-ou-manutenção)
7. [F3 Fiscalização de obra](#7-f3-fiscalização-de-obra)
8. [Eventos que geram notificação, por fase](#8-eventos-que-geram-notificação-por-fase)
9. [Prazos aplicáveis por fase](#9-prazos-aplicáveis-por-fase)
10. [Pontos para validação da Chefia da DPE](#10-pontos-para-validação-da-chefia-da-dpe)
11. [Anexo A. Macrofases do workshop e fases dos fluxos](#11-anexo-a-macrofases-do-workshop-e-fases-dos-fluxos)

---

## 1. Objetivo e alcance

Este documento detalha os quatro fluxos do MVP definidos em D01 e D08 e listados no PRD 5.4.3:

| Fluxo | Uso | Fases |
|---|---|---|
| F0 Simplificado | Tipos de demanda sem fluxo próprio no MVP [D01] | Solicitação, Triagem, Execução (tarefas livres), Conclusão |
| F1 Vistoria e laudo | Vistoria técnica e laudo [D01] | Solicitação, Triagem, Planejamento, Vistoria, Análise, Relatório/Laudo, Aprovação, Entrega |
| F2 Projeto de reforma, ampliação ou manutenção | Reforma, ampliação, manutenção e elaboração de projetos [D01] | Solicitação, Triagem, Levantamentos, Viabilidade/Programa de necessidades, Projeto arquitetônico, Projetos complementares, Compatibilização, Orçamento e documentação técnica, Checklist final, Aprovação |
| F3 Fiscalização de obra | Fiscalização de obra contratada [D01] | Preparação, Fiscalização periódica, Registro de execução, Não conformidades, Medições (quando aplicável), Recebimento/Relatório final |

Para cada fase, o documento define o que a máquina de estados precisa: entrada, tarefas padrão, documentos e checklists, resultados, saída, aprovador, dispensa, repetição, paralelismo e retorno.

**Fora do alcance deste documento:**

- a matriz detalhada de ações por perfil (PRD 4.3), que é outro entregável da Fase 0;
- a tabela de correspondência dos status da planilha [D38];
- o conteúdo dos itens de cada checklist. Aqui os modelos aparecem pelo código (`CK-...`). O conteúdo virá dos modelos oficiais ainda a coletar (PRD 19.2, itens 12 e 13).

---

## 2. Convenções

### 2.1 Códigos [REC]

| Elemento | Formato | Exemplo |
|---|---|---|
| Fluxo | `F0` a `F3` | `F2` |
| Versão do fluxo | `Fx vM.m` | `F2 v1.0` |
| Fase | `Fx.nn`, numeração na ordem do PRD 5.4.3 | `F2.05` Projeto arquitetônico |
| Tarefa padrão | `Fx.nn.Tnn` | `F2.05.T03` |
| Bloco comum | `C.SOL` (solicitação), `C.TRI` (triagem), `C.ENC` (encerramento) | `C.TRI` |
| Resultado de fase | palavra em maiúsculas, sem acento | `VIAVEL`, `INVIAVEL`, `APROVADO` |
| Modelo de checklist | `CK-NOME` | `CK-FISCALIZACAO` |
| Evento de notificação | `EV-nn` | `EV-46` |
| Prazo | `PZ-nn` | `PZ-13` |

Regras:

1. O código de uma fase não muda entre versões do fluxo. Fase nova recebe código novo. Código de fase removida não é reaproveitado.
2. Nas fases F0.01, F1.01 e F2.01, a Solicitação usa a definição comum `C.SOL`. Nas fases F0.02, F1.02 e F2.02, a Triagem usa `C.TRI`. No F3, quando a entrada é uma nova demanda, `C.SOL` e `C.TRI` aparecem na linha do tempo antes de F3.01 (seção 7.1).
3. `C.ENC` não é fase. É a transição final de qualquer fluxo para o estado "Encerrado", com tarefas e aprovação próprias (seção 3.3).

### 2.2 Ficha de definição de fase [REC]

A versão do fluxo guarda, para cada fase, os campos abaixo. Os blocos das seções 4 a 7 seguem esta ordem.

| Campo | Conteúdo | Uso na máquina de estados |
|---|---|---|
| Código e nome | Identificação estável | Chave da fase |
| Objetivo | Para que a fase existe | Texto de ajuda na tela |
| Entrada | Condições verificadas no servidor antes de abrir a fase | Guarda da transição de entrada (RF-030) |
| Tarefas padrão | Tarefas criadas ao abrir a fase, com papel, disciplina e dependências | Geração de tarefas (RF-027, RF-028) |
| Documentos e checklists | Tipos documentais e modelos de checklist esperados; indica os obrigatórios | Pré-condição de saída (RF-030) |
| Resultados | Lista fechada de resultados possíveis | Rótulo da transição de saída |
| Saída | Condições para registrar cada resultado | Guarda da transição de saída |
| Aprovador da saída | Papel que registra ou aprova o resultado, conforme 5.4.4 | Alçada (RF-031) |
| Dispensa | Se a fase pode ser dispensada e por quê | Indicador `dispensavel` |
| Repetição | Se a fase pode ser repetida e por quê | Indicador `repetivel` |
| Paralelismo | Tarefas que correm juntas e tarefas que podem ser antecipadas | Dependências e antecipação |
| Esperas típicas | Motivos de espera mais comuns na fase | Lista sugerida ao registrar espera |
| Retorno | Destino de cada resultado negativo | Transições de retorno |

### 2.3 Instância de fase [REC]

Cada vez que o processo entra em uma fase, a plataforma cria uma **instância de fase**. A instância tem uma das situações abaixo:

| Situação | Significado |
|---|---|
| `nao_iniciada` | Fase prevista no fluxo, ainda não alcançada |
| `em_andamento` | Fase aberta, com tarefas em execução |
| `concluida` | Fase fechada com um resultado registrado |
| `dispensada` | Fase não executada, com motivo e aprovador registrados |
| `substituida` | Fase concluída que foi repetida. A instância antiga fica preservada e a nova recebe o ciclo seguinte (ciclo 2, 3...) |

**Fase atual.** É a instância `em_andamento` de menor código no caminho principal. Tarefas antecipadas (2.7) não mudam a fase atual. No F3, a fase exibida durante a execução segue a regra da seção 7.0.

**Tempo por fase.** Cada instância guarda o tempo passado em cada estado (ativo, cada tipo de espera, suspenso, sobrestado). Isso alimenta o indicador "tempo médio por fase, separando espera externa" [D43] e o painel de carga [D36].

### 2.4 Relação entre fase e estado [D10]

Fase e estado são campos separados (PRD 5.4.1). A tela mostra os dois juntos, por exemplo: "F2.05 Projeto arquitetônico · Aguardando unidade demandante" (PRD 5.4.2).

| Estado [D10] | Em quais fases pode ocorrer | Motivo e prazo obrigatórios [D10] |
|---|---|---|
| Rascunho | `C.SOL` | Não |
| Enviado para triagem | Entre `C.SOL` e `C.TRI` | Não. Tem protocolo temporário [D04] |
| Em triagem | `C.TRI`, com indicação do nível 1, 2 ou 3 [D07] | Não |
| Devolvido para complementação | `C.TRI` | Sim |
| Ativo | Qualquer fase depois da aceitação | Não |
| Aguardando ação interna | Qualquer fase depois da aceitação | Sim |
| Aguardando unidade demandante | Qualquer fase depois da aceitação | Sim |
| Aguardando órgão ou setor externo | Qualquer fase depois da aceitação. Inclui a empresa contratada, que é terceiro (PRD 5.4.2) | Sim |
| Suspenso | Qualquer fase depois da aceitação | Sim, motivo e prazo de revisão |
| Sobrestado | Qualquer fase depois da aceitação | Sim, motivo e prazo de revisão |
| Cancelado | Terminal. A fase em que o processo estava fica congelada | Motivo |
| Encerrado | Depois de `C.ENC` | Não |
| Arquivado | Depois de "Encerrado" | Não |

Antes da aceitação na triagem, o registro é uma solicitação com protocolo, não um processo DPE [D04]. Por isso, os estados de espera, suspensão e sobrestamento só se aplicam depois da aceitação. Antes dela, a solicitação só pode ser devolvida ou não aceita [REC].

### 2.5 Espera, suspensão e sobrestamento em qualquer fase

As regras abaixo valem para todas as fases técnicas de F0 a F3.

1. **Não mudam a fase.** Espera, suspensão e sobrestamento são estados do processo. A instância de fase continua `em_andamento` e as tarefas abertas continuam registradas [D10].
2. **Motivo e prazo obrigatórios.** Espera exige motivo, prazo e destinatário (unidade, setor, órgão ou empresa). Suspensão e sobrestamento exigem motivo e prazo de revisão [D10]. A espera deve ficar ligada, sempre que possível, à comunicação que a originou (M07) [REC].
3. **Alertas.** Em espera, vale o prazo da espera no lugar do alerta de inatividade. Suspenso ou sobrestado não gera alerta de inatividade, apenas alerta quando o prazo de revisão vence [D11].
4. **Quem registra.** Espera: auxiliar administrativo autorizado [D09] e também o responsável principal [VAL V-03]. Suspensão e sobrestamento: Chefia/Subchefia [D09]. Retomada e prorrogação do prazo de revisão: Chefia/Subchefia [VAL V-04].
5. **Espera parcial.** Quando só uma tarefa depende de terceiro (exemplo: sondagem contratada) e as demais podem avançar, a espera é registrada na tarefa e o processo continua "Ativo". O processo só passa a um estado de espera quando nenhuma tarefa do caminho principal pode avançar [VAL V-05].
6. **Prazos durante suspensão e sobrestamento.** Prazos internos de tarefas ficam congelados e voltam a correr pelo saldo na retomada. Prazos externos (legal, judicial, contratual, de órgão externo) nunca são congelados pela plataforma [VAL V-06]. A suspensão contratual da obra é ato formal no SEI; no MVP ela é registrada como ocorrência em F3.03.
7. **Vencimento sem decisão.** O vencimento do prazo de espera ou de revisão gera alerta. A plataforma nunca muda o estado sozinha (PRD 9.3).
8. **Retomada.** O processo volta a "Ativo" na mesma fase. Se o motivo da interrupção mudou o escopo, o responsável principal pode pedir a repetição de uma fase (2.6).

### 2.6 Dispensa, repetição, retorno, reabertura e cancelamento

| Ato | Definição | Quem decide | Efeito na máquina de estados |
|---|---|---|---|
| Ciclo de revisão dentro da fase | Reprovação de uma entrega dentro da própria fase (exemplo: revisor reprova a versão do projeto arquitetônico) | Revisor da disciplina [D09] | Nova versão do documento e novas tarefas de ajuste. Não cria nova instância de fase [REC] |
| Retorno por resultado | Resultado negativo previsto no fluxo que leva a uma fase anterior (exemplo: `NOVA_VISTORIA` em F1.05) | Quem registra o resultado, conforme a ficha da fase | Cria nova instância da fase de destino (ciclo seguinte) |
| Repetição voluntária | Repetir fase já concluída sem resultado negativo (exemplo: nova vistoria, revisão do programa de necessidades) [ORI 2.4] | Responsável principal, com motivo. Se a repetição invalidar aprovação crítica já dada (viabilidade, aprovação final, envio), a Chefia/Subchefia aprova [VAL V-02] | Cria nova instância. A instância anterior fica `substituida` |
| Revalidação após retorno | Quando o processo volta a uma fase anterior, as fases posteriores já concluídas ficam marcadas "a revalidar" | Responsável principal decide, para cada uma, repetir ou confirmar, com motivo [VAL V-02] | Fase confirmada mantém o resultado; fase repetida ganha nova instância |
| Dispensa de fase | A fase não será executada. Só para fases marcadas como dispensáveis | Responsável principal solicita com motivo; Chefia/Subchefia aprova [VAL V-01] | Instância `dispensada`, visível na linha do tempo e no fluxograma (RF-114C) |
| Dispensa de tarefa padrão | Tarefa padrão que não se aplica (exemplo: sondagem em pequena manutenção) [ORI 2.4] | Responsável principal, com motivo [VAL V-01] | Tarefa `dispensada`; não bloqueia a saída |
| Exceção com pendência | Seguir adiante com pendência não resolvida | Chefia/Subchefia [D09] | Registro da regra excepcionada, autorizador, motivo e validade (RN-025) |
| Cancelamento | Encerrar sem concluir o objeto | Chefia/Subchefia [D09] | Estado "Cancelado". Fase congelada. Nada é apagado (RF-025) |
| Reabertura | Voltar a trabalhar em processo encerrado ou cancelado | Chefia/Subchefia [D09] | Estado "Ativo" e nova instância da fase escolhida [VAL V-17] |

Toda dispensa, repetição, retorno, suspensão, retomada, cancelamento e reabertura exige motivo e aparece na linha do tempo [ORI 2.4] (RN-005, RF-032).

### 2.7 Paralelismo e antecipação [ORI 2.4]

1. Dentro de uma fase, tarefas sem dependência entre si correm em paralelo (RF-027).
2. O workshop admite paralelismo quando não há dependência técnica obrigatória e os responsáveis estão definidos [ORI 2.4]. A tarefa técnica só começa com responsável designado [D13].
3. **Antecipação.** A versão do fluxo pode permitir que tarefas específicas da fase seguinte comecem antes do fim da fase atual. Só as tarefas listadas como "antecipáveis" nas fichas podem ser antecipadas. A tarefa antecipada não muda a fase atual [REC].
4. Um marco que depende de várias tarefas paralelas aguarda todas as condições configuradas (aceite de M04).

Exemplos do workshop e onde aparecem neste documento:

| Atividades paralelas [ORI 2.4] | Onde |
|---|---|
| Análise documental do imóvel e planejamento da vistoria técnica | F1.03, F2.03 |
| Solicitação de sondagem e levantamento planialtimétrico | F2.03 |
| Programa de necessidades e coleta de informações junto à unidade demandante | F2.04 |
| Projetos complementares por diferentes profissionais após a aprovação da arquitetura | F2.06 |
| Memorial descritivo e especificações técnicas em paralelo à consolidação dos projetos | Antecipação de F2.08 durante F2.07 |
| Orçamento após avanço suficiente dos projetos técnicos | Antecipação de F2.08 [VAL V-29] |
| Correções em projetos complementares durante a compatibilização | F2.07 |
| Análise de documentos administrativos enquanto a equipe técnica finaliza ajustes | F2.09 |

### 2.8 Aprovação nas fases [D09]

O campo "Aprovador da saída" de cada ficha usa as categorias da matriz 5.4.4:

| Categoria | Ato | Quem |
|---|---|---|
| Conclusão de tarefa | Concluir tarefa e registrar resultado de fase não crítica | Responsável pela tarefa |
| Entrega de disciplina | Aprovar entrega técnica da disciplina | Responsável técnico ou revisor da disciplina, com competência e vínculo |
| Transição administrativa simples | Registrar envio, juntar documento, mudar para "aguardando" | Auxiliar administrativo autorizado |
| Transição crítica | Viabilidade ou inviabilidade; aprovação final de projeto ou laudo; envio do pacote técnico ao SEI/licitação; suspensão, sobrestamento, cancelamento e reabertura; recebimento e encerramento; exceção com pendência | Chefia/Subchefia |

Regras:

1. A Subchefia só aprova com delegação formal válida, com escopo e período [D09]. O nível 3 da triagem também é delegável [D07].
2. A verificação de alçada ocorre no servidor. Usuário sem alçada não vê a ação habilitada, e a API recusa a tentativa com auditoria (aceite de M04).
3. O administrador do sistema não aprova conteúdo técnico por ser administrador (M01).
4. O autor de uma entrega não deve ser o único aprovador dela (RN-016). O revisor da disciplina deve ser outra pessoa com a mesma competência. Quando a DPE tiver um único profissional da disciplina, a aprovação passa à Chefia/Subchefia com registro do motivo [VAL V-08].
5. Na medição, vale a segregação de D25 (seção 7, F3.05).
6. Toda transição crítica registra aprovador, competência, data, decisão, comentário e documentos (aceite de M04).

### 2.9 Versão do fluxo [D12]

1. Cada fluxo tem versões. Uma versão passa por: rascunho, aguardando aprovação, vigente, substituída. O administrador pode preparar a versão; a Chefia da DPE, ou a Subchefia por delegação, aprova na plataforma, com motivo e data de início de vigência. O registro guarda a versão anterior e a nova [D12].
2. O processo fica preso à versão do fluxo vigente no momento da aceitação (nível 3 da triagem) [REC]. A versão do fluxo aponta para as versões dos modelos de checklist e para os valores padrão de prazo usados pelo processo. Processos em andamento permanecem na versão em que começaram [D12].
3. Alterações de prazo e alerta valem para contagens iniciadas depois da vigência. Contagens em curso mantêm a regra anterior. Cada prazo guarda a versão do parâmetro que usou [D12] (RN-030).
4. Migração de processo em andamento para nova versão só ocorre com aprovação da Chefia, registrada. A migração define a correspondência entre os códigos de fase da versão antiga e da nova. As instâncias antigas são preservadas [D12].
5. Troca de fluxo de um processo (exemplo: triagem classificou como F0 e o objeto exige F2) é tratada como migração e aprovada pela Chefia/Subchefia [VAL V-07].
6. Uma versão vigente não é editada. Qualquer mudança gera nova versão (RF-036).
7. Quando um tipo de demanda hoje em F0 ganhar fluxo próprio (Fase 2 do roadmap), os processos F0 em andamento continuam em F0, salvo migração aprovada [D12].

### 2.10 Papéis usados nas fichas

| Papel | Quem é | Fonte |
|---|---|---|
| Demandante | Usuário autorizado, vinculado à unidade demandante | [D03] |
| Auxiliar | Auxiliar administrativo autorizado | [D07] [D09] |
| Técnico de triagem | Técnico designado para o nível 2 da triagem. É o responsável provisório até a aceitação | [D07] [D13] |
| Responsável principal | Profissional designado pela Chefia/Subchefia na aceitação | [D13] |
| Responsável de disciplina | Arquitetura, engenharia civil, engenharia elétrica, agronomia e outras | [ORI 4.2] |
| Revisor da disciplina | Responsável técnico ou revisor com competência e vínculo | [D09] |
| Responsáveis funcionais | Orçamento, análise documental, checklist final, comunicação com a unidade. Se não forem designados, o responsável principal acumula [REC] | [ORI 4.2] |
| Chefia | Chefe da DPE, ou Subchefe com delegação válida | [D09] |
| CPOF | Homologa ou altera a prioridade; ratifica a prioridade crítica provisória | [D05] [D06] |
| Fiscal | Fiscal do contrato ou da obra, designado | [D24] [D25] |
| Gestor | Gestor do contrato, designado | [D24] [D25] |
| Contratada | Empresa contratada. Envia documentos, respostas e evidências; não aprova nada | [D41] (RN-011) |
| Setor ou órgão externo | Setores da PMRO e órgãos externos, no escopo compartilhado | [D41] |
| Patrocinador | Servidor da DPE que solicita e responde por um acesso externo | [D42] |

---

## 3. Blocos comuns a todos os fluxos

### 3.0 Diagrama dos estados gerais

O diagrama mostra os estados de D10 e as transições transversais. Ele vale para qualquer fase.

```mermaid
stateDiagram-v2
    state "Rascunho" as Rascunho
    state "Enviado para triagem" as Enviado
    state "Em triagem (níveis 1, 2 e 3)" as EmTriagem
    state "Devolvido para complementação" as Devolvido
    state "Ativo" as Ativo
    state "Aguardando ação interna" as AgInterna
    state "Aguardando unidade demandante" as AgUnidade
    state "Aguardando órgão ou setor externo" as AgExterno
    state "Suspenso" as Suspenso
    state "Sobrestado" as Sobrestado
    state "Cancelado" as Cancelado
    state "Encerrado" as Encerrado
    state "Arquivado" as Arquivado

    [*] --> Rascunho
    Rascunho --> Enviado: enviar, gera protocolo
    Enviado --> EmTriagem: auxiliar inicia nível 1
    EmTriagem --> Devolvido: devolver com pendências e prazo
    Devolvido --> EmTriagem: complementação enviada
    EmTriagem --> Cancelado: não aceita (Chefia)
    EmTriagem --> Ativo: aceita (Chefia), gera número DPE

    Ativo --> AgInterna: registrar espera
    Ativo --> AgUnidade: registrar espera
    Ativo --> AgExterno: registrar espera
    AgInterna --> Ativo: encerrar espera
    AgUnidade --> Ativo: encerrar espera
    AgExterno --> Ativo: encerrar espera

    Ativo --> Suspenso: suspender (Chefia)
    Ativo --> Sobrestado: sobrestar (Chefia)
    Suspenso --> Ativo: retomar (Chefia)
    Sobrestado --> Ativo: retomar (Chefia)

    Ativo --> Cancelado: cancelar (Chefia)
    Ativo --> Encerrado: C.ENC (Chefia)
    Encerrado --> Arquivado: arquivar
    Encerrado --> Ativo: reabrir (Chefia)
    Cancelado --> Ativo: reabrir (Chefia)
    Arquivado --> [*]

    note right of AgExterno
        Os três estados de espera, Suspenso e Sobrestado
        também podem ir para Cancelado, e as esperas
        podem ir para Suspenso ou Sobrestado (tabela 3.4).
    end note
```

### 3.1 C.SOL Solicitação

Usada como F0.01, F1.01, F2.01 e na entrada do F3 por nova demanda.

**Objetivo.** Registrar o pedido com os dados mínimos e os documentos iniciais.

**Entrada.**

- Usuário autenticado: servidor da DPE ou demandante vinculado à unidade [D03].
- O demandante só abre solicitação para a unidade à qual está vinculado (aceite de M03).

**Tarefas padrão.**

| Código | Tarefa | Papel | Fonte |
|---|---|---|---|
| C.SOL.T01 | Preencher o formulário guiado do tipo de demanda (campos mínimos de M03) | Demandante ou servidor da DPE | RF-016, RF-018 |
| C.SOL.T02 | Informar urgência e prazos externos, com a natureza de cada prazo (legal, contratual, judicial, orçamentário, de autoridade superior, de órgão externo). O demandante não define prioridade | Demandante | [D05] [ORI 2.5] |
| C.SOL.T03 | Anexar os documentos mínimos do tipo de demanda | Demandante | RF-019 |
| C.SOL.T04 | Enviar a solicitação | Demandante | [D04] |

**Documentos e checklists.** Tipos do grupo 1 do workshop: solicitação da unidade demandante, justificativa, levantamento de necessidades, relatório fotográfico, documentos do imóvel quando houver, DFD quando a unidade já o tiver [ORI 5.1]. A lista de documentos obrigatórios por tipo de demanda ainda não existe [VAL V-22]. O nome dos arquivos é gerado com o protocolo [D16].

**Resultados.** `ENVIADO`.

**Saída.**

- Campos obrigatórios do tipo válidos (RF-019).
- O envio gera protocolo temporário e põe a solicitação em "Enviado para triagem" [D04] [D10].
- A plataforma verifica possível duplicidade e mostra os candidatos, sem bloquear o envio (RF-024).

**Aprovador da saída.** Nenhum. O envio é ato do autor.

**Dispensa.** Não. O protocolo e a trilha de auditoria começam aqui.

**Repetição.** Não. A complementação depois de uma devolução edita a mesma solicitação, com histórico.

**Paralelismo.** Não se aplica.

**Retorno.** Não se aplica. O autor pode descartar o rascunho; a exclusão é lógica (RN-009).

### 3.2 C.TRI Triagem

Usada como F0.02, F1.02, F2.02 e na entrada do F3 por nova demanda.

**Objetivo.** Qualificar a solicitação, confirmar a competência da DPE e decidir se ela vira processo DPE.

**Entrada.** Estado "Enviado para triagem", ou complementação enviada depois de devolução.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| C.TRI.T01 | Nível 1: conferir cadastro, unidade, documentos e duplicidade; aplicar `CK-RECEBIMENTO` | Auxiliar | Não se aplica | [D07] [ORI 7.1] |
| C.TRI.T02 | Designar o técnico de triagem | Chefia [VAL V-09] | Não se aplica | [D07] |
| C.TRI.T03 | Nível 2: confirmar competência, tipo e subtipo, fluxo (F0 a F3), porte e requisitos técnicos | Técnico de triagem | Disciplina ligada ao tipo | [D07] [D36] |
| C.TRI.T04 | Propor prioridade, com fundamentos | Técnico de triagem | Não se aplica | [D05] [ORI 2.6] |
| C.TRI.T05 | Aplicar prioridade crítica provisória em risco imediato, em qualquer momento | Chefia | Não se aplica | [D05] [D06] |
| C.TRI.T06 | Nível 3: designar o responsável principal; confirmar fluxo, porte, prioridade proposta e próxima ação; aceitar ou não aceitar | Chefia (delegável formalmente) | Não se aplica | [D07] [D13] |
| C.TRI.T07 | Homologar ou alterar a prioridade. Pode ocorrer depois da aceitação | CPOF | Não se aplica | [D05] |

**Documentos e checklists.**

- `CK-RECEBIMENTO`, o "checklist para recebimento do processo de solicitação de obra" [ORI 7.1]. Para tipos que não são obra, o modelo por tipo ainda precisa ser definido [VAL V-22].
- Registro de devolução com lista de pendências, responsável e prazo (RF-022).
- Documento de fundamento da prioridade (despacho, decisão judicial, ofício) [ORI 2.6].
- Número SEI, quando já existir (RF-018).

**Resultados.**

| Resultado | Significado |
|---|---|
| `ACEITA` | Vira processo DPE |
| `DEVOLVIDA` | Volta ao demandante para complementar. Não é terminal |
| `NAO_ACEITA` | Fora da competência, duplicada ou sem objeto [D04] |

**Saída.**

- `ACEITA`: fluxo, porte, prioridade proposta, próxima ação e responsável principal registrados (aceite de M03). A plataforma gera o número `DPE-AAAA-MM-NNNN` [D04], prende o processo à versão vigente do fluxo (2.9), cria as tarefas da primeira fase técnica e põe o processo em "Ativo". Até a homologação do CPOF, a prioridade aparece como "aguardando homologação" (aceite de M03).
- `NAO_ACEITA`: motivo obrigatório; o demandante é avisado; a solicitação mantém só o protocolo [D04]. O estado final é "Cancelado" com resultado `NAO_ACEITA`, porque D10 não tem estado próprio para isso [VAL V-12]. Se for duplicada, fica vinculada ao processo existente (RF-023, RF-024).
- `DEVOLVIDA`: estado "Devolvido para complementação", com lista de pendências e prazo [D10].

**Aprovador da saída.** `ACEITA` e `NAO_ACEITA`: Chefia/Subchefia [D07] [D09]. `DEVOLVIDA`: auxiliar no nível 1 (PRD 6.2) e técnico de triagem no nível 2 [VAL V-10].

**Dispensa.** Não. Os três níveis são obrigatórios [D07].

**Repetição.** Sim. Cada complementação abre nova rodada, a partir do nível 1 [VAL V-10]. Todas as rodadas ficam no histórico.

**Paralelismo.** C.TRI.T04 corre junto com C.TRI.T03. C.TRI.T05 pode ocorrer a qualquer momento. C.TRI.T07 pode ocorrer depois da aceitação.

**Esperas típicas.** Devolvido para complementação (aguardando o demandante).

**Retorno.** `DEVOLVIDA` leva a "Devolvido para complementação". A complementação enviada volta para o nível 1. Se o prazo de complementação vencer sem resposta, o auxiliar é avisado e a Chefia pode registrar `NAO_ACEITA` [VAL V-11].

**Inatividade antes da aceitação.** D11 define limites por prioridade, mas antes da aceitação só existe prioridade proposta. Proposta: usar a prioridade proposta e, antes dela, os limites da prioridade média [VAL V-13].

**Número SEI.** Proposta: o número SEI passa a ser obrigatório antes de F1.08 (entrega do laudo), antes do envio do pacote em F2.10 e na Preparação do F3 (F3.01) [VAL V-14] (RN-002).

### 3.3 C.ENC Encerramento e arquivamento

Transição final de F0 a F3. Não é fase: aparece na linha do tempo como marco.

**Entrada.** Última fase do fluxo concluída com resultado que permite encerrar (indicado em cada fluxo), ou resultado terminal antecipado (exemplo: `INVIAVEL` em F2.04).

**Tarefas padrão.**

| Código | Tarefa | Papel | Fonte |
|---|---|---|---|
| C.ENC.T01 | Conferir tarefas, pendências, NC e comunicações abertas; concluir ou cancelar cada uma com motivo | Responsável principal | RN-023 |
| C.ENC.T02 | Aplicar `CK-ENCERRAMENTO`. No F3, é o "checklist de encerramento e recebimento final da obra" [ORI 7.1]. Para F0, F1 e F2, o modelo ainda precisa ser definido [VAL V-15] | Responsável principal | [ORI 7.1] |
| C.ENC.T03 | Emitir relatório conclusivo | Responsável principal | [ORI 2.1, macrofase 15] |
| C.ENC.T04 | Registrar lições aprendidas ou marcar "sem lições a registrar". Obrigatório a partir da Entrega 3 | Responsável principal | [D44] |
| C.ENC.T05 | Conferir documentos críticos marcados como assinados sem conferência no validador do ITI | Responsável principal ou auxiliar | [D18] |
| C.ENC.T06 | Aprovar o encerramento | Chefia | [D09] |

**Documentos.** Relatório conclusivo, `CK-ENCERRAMENTO` preenchido, registro de entrega ao demandante, referências SEI.

**Resultados.** `ENCERRADO` ou `ENCERRADO_COM_RESSALVA` (exceção com pendência, aprovada pela Chefia/Subchefia [D09], RN-023, RN-025).

**Saída.** Nenhuma pendência aberta sem ressalva; lição ou marcação registrada a partir da Entrega 3 (aceite de M16).

**Aprovador.** Chefia/Subchefia [D09].

**Efeitos do encerramento.**

- Estado "Encerrado".
- Histórico da unidade e do imóvel atualizado (RF-023) [ORI 2.1, macrofase 15].
- Acessos externos temporários ligados ao processo revogados conforme a política; acesso de auditoria preservado (PRD 6.8, aceite de M12) [D42].
- Demandante avisado (EV-62).

**Arquivamento.** "Encerrado" passa a "Arquivado" por ato do auxiliar autorizado, quando o processo SEI correspondente for arquivado [VAL V-16]. Nada é eliminado [D27].

**Reabertura.** Chefia/Subchefia [D09], com motivo. O processo volta a "Ativo" em uma fase escolhida, que recebe nova instância. O procedimento completo ainda está pendente (PRD 19.2, item 15) [VAL V-17].

### 3.4 Transições transversais

Valem em qualquer fase depois da aceitação.

| Nº | Ato | Estado de origem | Estado de destino | Quem | Exige | Fonte |
|---|---|---|---|---|---|---|
| 1 | Registrar espera | Ativo | Aguardando ação interna, unidade demandante ou órgão/setor externo | Auxiliar autorizado; responsável principal | Motivo, prazo, destinatário | [D09] [D10] [VAL V-03] |
| 2 | Encerrar espera | Qualquer espera | Ativo | Os mesmos do item 1 | Registro da resposta ou motivo | [REC] |
| 3 | Trocar o tipo de espera ou prorrogar o prazo | Qualquer espera | Outra espera ou a mesma | Os mesmos do item 1 | Motivo e novo prazo | [VAL V-03] |
| 4 | Suspender | Ativo ou espera | Suspenso | Chefia | Motivo e prazo de revisão | [D09] [D10] |
| 5 | Sobrestar | Ativo ou espera | Sobrestado | Chefia | Motivo (fato externo) e prazo de revisão | [D09] [D10] |
| 6 | Retomar | Suspenso ou Sobrestado | Ativo | Chefia | Motivo | [VAL V-04] |
| 7 | Prorrogar prazo de revisão | Suspenso ou Sobrestado | O mesmo | Chefia | Motivo e novo prazo | [VAL V-04] |
| 8 | Cancelar | Qualquer estado não terminal depois da aceitação | Cancelado | Chefia | Motivo | [D09] |
| 9 | Reabrir | Encerrado ou Cancelado | Ativo | Chefia | Motivo e fase de retorno | [D09] [VAL V-17] |
| 10 | Arquivar | Encerrado | Arquivado | Auxiliar autorizado | Referência do arquivamento no SEI | [VAL V-16] |
| 11 | Reatribuir o responsável principal | Qualquer | O mesmo | Chefia | Justificativa; aviso ao antigo e ao novo | [ORI 4.2] RF-035 |
| 12 | Designar ou reatribuir responsável de disciplina ou de tarefa | Qualquer | O mesmo | Responsável principal ou Chefia | Justificativa | [ORI 4.2] [VAL V-19] |
| 13 | Propor alteração de prioridade | Qualquer | O mesmo | Técnico de triagem ou responsável principal propõe; CPOF homologa | Fundamento | [D05] [D15] |
| 14 | Aplicar prioridade crítica provisória | Qualquer | O mesmo | Chefia; CPOF ratifica em 2 dias úteis | Fundamento | [D05] [D06] |
| 15 | Revisar o porte | Qualquer | O mesmo | Responsável principal propõe; Chefia aprova | Motivo | [D36] [VAL V-18] |
| 16 | Dispensar fase | Qualquer | O mesmo | Responsável principal solicita; Chefia aprova | Motivo | [VAL V-01] |
| 17 | Repetir fase | Qualquer | O mesmo | Conforme 2.6 | Motivo | [VAL V-02] |
| 18 | Aceitar exceção com pendência | Qualquer | O mesmo | Chefia | Regra excepcionada, motivo, validade | [D09] RN-025 |
| 19 | Trocar o fluxo do processo | Qualquer não terminal | O mesmo | Chefia | Migração conforme D12 | [VAL V-07] |
| 20 | Alterar nível de acesso | Qualquer | O mesmo | Chefia aumenta ou reduz; responsável técnico só aumenta | Motivo | [D26] |

---

## 4. F0 Simplificado

### 4.0 Uso

O F0 atende os tipos de demanda que podem ser cadastrados e triados no MVP, mas ainda não têm fluxo próprio [D01] (PRD 2.2). Exemplos do workshop: construção nova, análise de projeto, regularização e suas subcategorias, locação de imóvel, prevenção e sinistros, estudo de viabilidade isolado, elaboração de orçamento isolada, apoio técnico à licitação e à contratação [ORI 2.7].

As categorias "medição de obra" e "recebimento de obra" do workshop [ORI 2.7] seguem o F3 quando houver contrato acompanhado pela DPE e o F0 nos demais casos [VAL V-20].

### 4.1 Diagrama

```mermaid
stateDiagram-v2
    state "F0.01 Solicitação (C.SOL)" as F0_01
    state "F0.02 Triagem (C.TRI)" as F0_02
    state "F0.03 Execução (tarefas livres)" as F0_03
    state "F0.04 Conclusão" as F0_04
    state "Não aceita (Cancelado)" as NaoAceita
    state "Encerrado (C.ENC)" as Encerrado

    [*] --> F0_01
    F0_01 --> F0_02: ENVIADO, gera protocolo
    F0_02 --> NaoAceita: NAO_ACEITA (Chefia)
    F0_02 --> F0_03: ACEITA (Chefia), gera número DPE
    F0_03 --> F0_04: CONCLUIDA (responsável principal)
    F0_04 --> F0_03: DEVOLVIDA_EXECUCAO (Chefia)
    F0_04 --> Encerrado: ENCERRAR (Chefia)
    NaoAceita --> [*]
    Encerrado --> [*]

    note right of F0_02
        DEVOLVIDA mantém a fase Triagem
        no estado Devolvido para complementação.
    end note
```

### 4.2 Fases

#### F0.01 Solicitação

Usa `C.SOL` (3.1) sem diferenças. O formulário pede os campos do tipo de demanda escolhido.

#### F0.02 Triagem

Usa `C.TRI` (3.2). No nível 2, o técnico de triagem confirma que o tipo não tem fluxo próprio e seleciona F0. Se o objeto exigir F1, F2 ou F3, o técnico seleciona o fluxo correto antes da aceitação.

#### F0.03 Execução (tarefas livres)

**Objetivo.** Executar o trabalho pedido por meio de tarefas definidas pelo responsável principal.

**Entrada.** Triagem `ACEITA`, com responsável principal designado [D13].

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina |
|---|---|---|---|
| F0.03.T01 | Planejar a execução: criar tarefas livres com responsável, disciplina, prazo e dependências | Responsável principal | Conforme o objeto |
| F0.03.T02 | Executar as tarefas livres | Responsáveis designados | Conforme o objeto |
| F0.03.T03 | Anexar o documento de conclusão (relatório, parecer, laudo, orçamento, despacho técnico) | Responsável principal | Conforme o objeto |

**Documentos e checklists.** Livres, classificados pelos tipos documentais do workshop [ORI 5.1] conforme o objeto. Exemplos: laudo técnico e análise de adequação em locação de imóvel; laudo e recomendações em prevenção de sinistros; documentos de regularização; planilha orçamentária em orçamento isolado [ORI 2.4]. Qualquer modelo de checklist publicado pode ser aplicado [REC].

**Resultados.** `CONCLUIDA`.

**Saída.** Todas as tarefas concluídas ou canceladas com motivo; documento de conclusão anexado; entregas técnicas aprovadas pelo revisor da disciplina quando a tarefa for entrega de disciplina [D09].

**Aprovador da saída.** Responsável principal (conclusão de tarefa) [D09].

**Dispensa.** Não. A fase é o próprio trabalho.

**Repetição.** Não como fase. Novos ciclos de trabalho são novas tarefas dentro da mesma fase. Volta a ser aberta quando a Chefia devolve em F0.04.

**Paralelismo.** Tarefas livres correm em paralelo, respeitadas as dependências definidas pelo responsável principal.

**Esperas típicas.** Aguardando unidade demandante; aguardando órgão ou setor externo.

**Retorno.** Não tem resultado negativo próprio.

#### F0.04 Conclusão

**Objetivo.** Conferir o resultado, entregar ao demandante e preparar o encerramento.

**Entrada.** F0.03 `CONCLUIDA`.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina |
|---|---|---|---|
| F0.04.T01 | Entregar o resultado à unidade demandante e registrar a ciência, com número/link SEI quando houver | Auxiliar ou responsável principal | Não se aplica |
| F0.04.T02 | Executar as tarefas de `C.ENC` (3.3) | Responsável principal | Não se aplica |

**Documentos e checklists.** Documento final, registro de entrega, `CK-ENCERRAMENTO` simplificado [VAL V-15].

**Resultados.** `ENCERRAR` (segue para `C.ENC`) ou `DEVOLVIDA_EXECUCAO`.

**Saída.** Entrega registrada e condições de `C.ENC` atendidas.

**Aprovador da saída.** Chefia/Subchefia (encerramento) [D09].

**Dispensa.** Não.

**Repetição.** Sim, depois de devolução para nova execução.

**Paralelismo.** Não se aplica.

**Retorno.** `DEVOLVIDA_EXECUCAO` reabre F0.03 em novo ciclo.

### 4.3 Transições do F0

| Origem | Resultado | Destino | Guarda principal | Aprovador |
|---|---|---|---|---|
| F0.01 | `ENVIADO` | F0.02 | Campos obrigatórios válidos | Autor |
| F0.02 | `ACEITA` | F0.03 | Responsável principal, fluxo, porte, prioridade proposta | Chefia |
| F0.02 | `NAO_ACEITA` | Cancelado | Motivo | Chefia |
| F0.03 | `CONCLUIDA` | F0.04 | Tarefas fechadas; documento de conclusão | Responsável principal |
| F0.04 | `DEVOLVIDA_EXECUCAO` | F0.03 | Motivo | Chefia |
| F0.04 | `ENCERRAR` | Encerrado | Condições de `C.ENC` | Chefia |

---

## 5. F1 Vistoria e laudo

### 5.0 Uso

Vistoria técnica e laudo [D01]. Também serve de base para locação de imóvel e prevenção de sinistros quando esses tipos ganharem fluxo próprio, porque o workshop descreve esses casos com foco em vistoria, laudo e recomendações [ORI 2.4]. No MVP esses tipos ficam no F0 [D01].

### 5.1 Diagrama

```mermaid
stateDiagram-v2
    state "F1.01 Solicitação (C.SOL)" as F1_01
    state "F1.02 Triagem (C.TRI)" as F1_02
    state "F1.03 Planejamento" as F1_03
    state "F1.04 Vistoria" as F1_04
    state "F1.05 Análise" as F1_05
    state "F1.06 Relatório/Laudo" as F1_06
    state "F1.07 Aprovação" as F1_07
    state "F1.08 Entrega" as F1_08
    state "Não aceita (Cancelado)" as NaoAceita
    state "Encerrado (C.ENC)" as Encerrado

    [*] --> F1_01
    F1_01 --> F1_02: ENVIADO, gera protocolo
    F1_02 --> NaoAceita: NAO_ACEITA (Chefia)
    F1_02 --> F1_03: ACEITA (Chefia), gera número DPE
    F1_03 --> F1_04: AGENDADA
    F1_03 --> F1_05: dispensa de F1.03 e F1.04 (Chefia)
    F1_04 --> F1_03: NAO_REALIZADA, reagendar
    F1_04 --> F1_05: REALIZADA
    F1_05 --> F1_03: NOVA_VISTORIA
    F1_05 --> F1_06: CONCLUIDA
    F1_06 --> F1_07: SUBMETIDO
    F1_07 --> F1_06: AJUSTAR
    F1_07 --> F1_05: REANALISAR
    F1_07 --> F1_03: NOVA_VISTORIA
    F1_07 --> F1_08: APROVADO (Chefia)
    F1_08 --> Encerrado: ENTREGUE e encerramento (Chefia)
    NaoAceita --> [*]
    Encerrado --> [*]

    note right of F1_07
        Revisão por disciplina (revisor)
        e aprovação final do laudo (Chefia).
    end note
```

### 5.2 Fases

#### F1.01 Solicitação

Usa `C.SOL` (3.1). O formulário de vistoria e laudo pede, além dos campos mínimos, o motivo da vistoria (exemplo: fissuras, infiltração, risco estrutural, adequação para uso) e as perguntas que o laudo deve responder [REC].

#### F1.02 Triagem

Usa `C.TRI` (3.2). Se a solicitação relatar risco à vida, risco estrutural relevante ou interdição de unidade, a Chefia pode aplicar a prioridade crítica provisória já na triagem [D05] [ORI 2.6].

#### F1.03 Planejamento

**Objetivo.** Preparar a vistoria: objetivo, equipe, data, local, checklist e documentos de consulta.

**Entrada.** Triagem `ACEITA`, com responsável principal designado [D13].

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F1.03.T01 | Definir o objetivo da vistoria e as perguntas do laudo | Responsável principal | Disciplina principal do objeto | RF-069 |
| F1.03.T02 | Analisar documentos do imóvel e o histórico da unidade (processos relacionados, laudos anteriores) | Responsável principal ou responsável pela análise documental | Não se aplica | [ORI 2.1, macrofase 3] RF-023 |
| F1.03.T03 | Definir a equipe e as disciplinas (exemplo: civil para estrutura, elétrica para instalações) | Responsável principal | Conforme o objeto | [ORI 4.2] |
| F1.03.T04 | Agendar a vistoria com a unidade demandante (data, local, contato, acesso) | Responsável principal ou auxiliar | Não se aplica | RF-069 |
| F1.03.T05 | Selecionar o modelo de checklist de vistoria (`CK-VISTORIA`) | Responsável principal | Conforme o objeto | [VAL V-22] |

**Documentos e checklists.** Documentos do imóvel (certidão de inteiro teor, documentos de posse ou cessão, plantas existentes), laudos e relatórios anteriores, agenda da vistoria [ORI 5.1, grupos 1 e 2]. O workshop não lista checklist específico de vistoria técnica [ORI 7.1]; o modelo `CK-VISTORIA` precisa ser definido [VAL V-22].

**Resultados.** `AGENDADA`.

**Saída.** Vistoria agendada com data, equipe com responsáveis designados, checklist selecionado e objetivo registrado.

**Aprovador da saída.** Responsável principal (conclusão de tarefa) [D09].

**Dispensa.** Sim, junto com F1.04, quando o laudo ou parecer for só documental (exemplo: análise de documentos ou projeto existente). Exige motivo e aprovação da Chefia [VAL V-21].

**Repetição.** Sim. Nova vistoria técnica é caso de repetição citado no workshop [ORI 2.4].

**Paralelismo.** F1.03.T02 corre junto com F1.03.T03 e F1.03.T04 (análise documental do imóvel e planejamento da vistoria) [ORI 2.4].

**Esperas típicas.** Aguardando unidade demandante (confirmação de data ou liberação de acesso).

**Retorno.** Não tem resultado negativo. Reagendamento ocorre dentro da fase.

#### F1.04 Vistoria

**Objetivo.** Realizar a vistoria em campo e registrar as evidências.

**Entrada.** F1.03 `AGENDADA`.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F1.04.T01 | Preparar a vistoria antes de sair: baixar dados do processo, checklist e documentos de consulta | Membro da equipe | Não se aplica | [D34] |
| F1.04.T02 | Iniciar a vistoria, confirmar o local, registrar participantes, condições e observações | Equipe de vistoria | Conforme a equipe | RF-070 |
| F1.04.T03 | Preencher `CK-VISTORIA` com evidência por item | Equipe de vistoria | Por disciplina | RF-066 |
| F1.04.T04 | Registrar fotos com data/hora do aparelho, coordenada, precisão, azimute e hash; justificar exceções de GPS ou azimute | Equipe de vistoria | Não se aplica | [D21] [D22] |
| F1.04.T05 | Registrar medições de campo e croquis | Equipe de vistoria | Por disciplina | [ORI 5.1, grupo 6] |
| F1.04.T06 | Comunicar à Chefia, na hora, situação de risco imediato encontrada | Equipe de vistoria | Não se aplica | [D05] [REC] |
| F1.04.T07 | Encerrar a vistoria e sincronizar todos os registros | Membro da equipe | Não se aplica | [D23] [D34] |
| F1.04.T08 | Gerar o relatório de vistoria (checklist, fotos, observações, exceções marcadas) | Responsável principal ou membro da equipe | Não se aplica | RF-075 [ORI 6.5] |

**Documentos e checklists.** Relatório de vistoria, relatório fotográfico, fotos georreferenciadas, `CK-VISTORIA` preenchido, croquis, registros de campo [ORI 5.1, grupos 1 e 6].

**Resultados.** `REALIZADA` ou `NAO_REALIZADA` (acesso negado, condições impeditivas).

**Saída.** Registros sincronizados, sem pendências no aparelho [D20] [D23]; itens obrigatórios do checklist respondidos, com "não se aplica" justificado quando configurado (aceite de M08); relatório de vistoria gerado.

**Aprovador da saída.** Responsável principal (conclusão de tarefa) [D09].

**Dispensa.** Sim, apenas junto com F1.03 [VAL V-21].

**Repetição.** Sim [ORI 2.4].

**Paralelismo.** Membros de disciplinas diferentes registram ao mesmo tempo, em aparelhos diferentes. Registros novos offline não conflitam [D23].

**Esperas típicas.** Raras. Fotos pendentes de sincronização não são estado de espera; o aplicativo avisa quando há pendências há mais de 24 h [D20].

**Retorno.** `NAO_REALIZADA` volta para F1.03 para reagendar.

#### F1.05 Análise

**Objetivo.** Analisar os dados e as evidências e chegar à conclusão técnica.

**Entrada.** F1.04 `REALIZADA`, ou F1.03 e F1.04 dispensadas.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina |
|---|---|---|---|
| F1.05.T01 | Analisar as evidências da disciplina | Responsável de disciplina | Cada disciplina da equipe |
| F1.05.T02 | Solicitar ensaio, sondagem ou informação complementar, quando necessário | Responsável principal | Conforme o objeto |
| F1.05.T03 | Consolidar o diagnóstico, as recomendações e as medidas corretivas, com indicação de urgência | Responsável principal | Disciplina principal |
| F1.05.T04 | Indicar se é preciso nova vistoria | Responsável principal | Não se aplica |

**Documentos e checklists.** Memorial de cálculo, ensaios, laudos de terceiros, sondagem, pareceres por disciplina [ORI 5.1, grupos 2 e 6].

**Resultados.** `CONCLUIDA` ou `NOVA_VISTORIA`.

**Saída.** Diagnóstico de cada disciplina envolvida registrado; ensaios pedidos concluídos ou registrados como limitação do laudo.

**Aprovador da saída.** Responsável principal (conclusão de tarefa) [D09].

**Dispensa.** Não. É o núcleo técnico do laudo.

**Repetição.** Sim, quando a aprovação devolve para reanálise ou chega informação nova.

**Paralelismo.** Análises das disciplinas correm em paralelo.

**Esperas típicas.** Aguardando órgão ou setor externo (ensaio laboratorial, sondagem contratada), como espera parcial na tarefa (2.5).

**Retorno.** `NOVA_VISTORIA` volta para F1.03.

#### F1.06 Relatório/Laudo

**Objetivo.** Redigir o laudo ou relatório técnico.

**Entrada.** F1.05 `CONCLUIDA`.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina |
|---|---|---|---|
| F1.06.T01 | Redigir o laudo: situação, método, constatações, conclusão e recomendações | Responsável principal e responsáveis de disciplina | Cada disciplina |
| F1.06.T02 | Anexar o relatório fotográfico (fotos com exceção de localização aparecem marcadas) | Responsável principal | Não se aplica |
| F1.06.T03 | Registrar ART, RRT ou TRT do laudo, quando exigida pelo conselho profissional | Responsável técnico | Cada disciplina |
| F1.06.T04 | Submeter a versão à revisão | Responsável principal | Não se aplica |

**Documentos e checklists.** Laudo técnico, relatório técnico ou parecer técnico; relatório fotográfico; ART/RRT/TRT [ORI 5.1, grupos 2 e 6].

**Resultados.** `SUBMETIDO`.

**Saída.** Versão do laudo submetida; ART/RRT/TRT registrada quando exigida; fotos com exceção marcadas no documento [D21].

**Aprovador da saída.** Responsável principal (conclusão de tarefa) [D09].

**Dispensa.** Não.

**Repetição.** Sim, depois de `AJUSTAR` em F1.07.

**Paralelismo.** Seções de cada disciplina em paralelo. Registro da ART em paralelo à redação.

**Esperas típicas.** Raras.

**Retorno.** Não tem resultado negativo próprio.

#### F1.07 Aprovação

**Objetivo.** Revisar tecnicamente e aprovar o laudo.

**Entrada.** F1.06 `SUBMETIDO`.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F1.07.T01 | Revisar a parte do laudo da disciplina | Revisor da disciplina | Cada disciplina | [D09] |
| F1.07.T02 | Definir o nível de acesso do laudo | Responsável principal ou Chefia | Não se aplica | [D26] |
| F1.07.T03 | Aprovar o laudo | Chefia | Não se aplica | [D09] |

**Documentos e checklists.** Versão submetida do laudo; registro da revisão de cada disciplina.

**Resultados.** `APROVADO`, `AJUSTAR`, `REANALISAR` ou `NOVA_VISTORIA`.

**Saída.** Revisão aprovada em todas as disciplinas; aprovação final da Chefia registrada com aprovador, competência, data, decisão e comentário (aceite de M04). O laudo aprovado passa a ser a versão vigente (RF-049).

**Aprovador da saída.** Chefia/Subchefia (aprovação final de laudo) [D09].

**Dispensa.** Não. É transição crítica [D09].

**Repetição.** Sim, a cada nova versão submetida.

**Paralelismo.** Revisões das disciplinas em paralelo. A Chefia aprova depois de todas.

**Esperas típicas.** Aguardando ação interna (decisão da Chefia).

**Retorno.** `AJUSTAR` volta para F1.06. `REANALISAR` volta para F1.05. `NOVA_VISTORIA` volta para F1.03. Reprovação pelo revisor dentro da fase é ciclo de revisão (2.6) e também volta para F1.06.

#### F1.08 Entrega

**Objetivo.** Registrar o laudo assinado e entregá-lo à unidade demandante.

**Entrada.** F1.07 `APROVADO`.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F1.08.T01 | Assinar o laudo no SEI e registrar na plataforma: marcar como assinado, informar número/link SEI, registrar conferência no validador do ITI quando feita | Responsável técnico e auxiliar | Não se aplica | [D18] [D02] |
| F1.08.T02 | Encaminhar o laudo à unidade demandante e registrar a ciência | Auxiliar | Não se aplica | [D09] |
| F1.08.T03 | Avaliar se o laudo gera nova demanda (exemplo: projeto de reforma) e relacionar os processos | Responsável principal | Não se aplica | RF-023 [ORI 12.2] |
| F1.08.T04 | Executar as tarefas de `C.ENC` (3.3) | Responsável principal | Não se aplica | [D09] |

**Documentos e checklists.** Laudo assinado (cópia controlada e referência SEI), despacho ou ofício de encaminhamento no SEI, registro de ciência, `CK-ENCERRAMENTO` [VAL V-15].

**Resultados.** `ENTREGUE`.

**Saída.** Laudo assinado registrado com referência SEI; ciência da unidade registrada, ou prazo de ciência vencido com registro do envio [VAL V-23].

**Aprovador da saída.** Auxiliar autorizado para o registro do envio e da ciência (transição administrativa simples) [D09]. O encerramento seguinte é da Chefia/Subchefia [D09].

**Dispensa.** Não.

**Repetição.** Não. Reenvio ocorre dentro da fase.

**Paralelismo.** F1.08.T03 corre junto com F1.08.T02.

**Esperas típicas.** Aguardando unidade demandante (ciência).

**Retorno.** Se a assinatura no SEI exigir mudança de conteúdo, o laudo volta para F1.06, porque versão aprovada não é alterada e nova versão precisa de nova aprovação (RN-008) [REC].

### 5.3 Transições do F1

| Origem | Resultado | Destino | Guarda principal | Aprovador |
|---|---|---|---|---|
| F1.01 | `ENVIADO` | F1.02 | Campos obrigatórios válidos | Autor |
| F1.02 | `ACEITA` | F1.03 | Responsável principal, fluxo, porte, prioridade proposta | Chefia |
| F1.02 | `NAO_ACEITA` | Cancelado | Motivo | Chefia |
| F1.03 | `AGENDADA` | F1.04 | Data, equipe, checklist, objetivo | Responsável principal |
| F1.03 | Dispensa de F1.03 e F1.04 | F1.05 | Motivo; laudo só documental | Chefia [VAL V-21] |
| F1.04 | `REALIZADA` | F1.05 | Registros sincronizados; checklist concluído; relatório de vistoria | Responsável principal |
| F1.04 | `NAO_REALIZADA` | F1.03 | Motivo | Responsável principal |
| F1.05 | `CONCLUIDA` | F1.06 | Diagnóstico por disciplina | Responsável principal |
| F1.05 | `NOVA_VISTORIA` | F1.03 | Motivo | Responsável principal |
| F1.06 | `SUBMETIDO` | F1.07 | Versão submetida; ART quando exigida | Responsável principal |
| F1.07 | `APROVADO` | F1.08 | Revisões aprovadas | Chefia |
| F1.07 | `AJUSTAR`, `REANALISAR`, `NOVA_VISTORIA` | F1.06, F1.05, F1.03 | Motivo | Revisor ou Chefia |
| F1.08 | `ENTREGUE` | Encerrado (`C.ENC`) | Laudo assinado registrado; ciência; condições de `C.ENC` | Auxiliar (registro) e Chefia (encerramento) |

---

## 6. F2 Projeto de reforma, ampliação ou manutenção

### 6.0 Uso

Reforma, ampliação, manutenção e elaboração de projetos [D01]. O F2 reúne as macrofases 3 a 11 do workshop (Anexo A). A verificação documental da edificação ou terreno (macrofase 3) e os levantamentos técnicos iniciais (macrofase 4) ficam juntos em F2.03 Levantamentos, porque o PRD 5.4.3 define uma só fase para eles [REC].

O F2 termina com a aprovação e o envio do pacote técnico ao SEI/licitação (F2.10). A DPE continua no processo durante a licitação, respondendo diligências, até o registro do resultado [VAL V-30]. A execução da obra contratada segue no F3 (seção 7.1).

### 6.1 Diagrama

```mermaid
stateDiagram-v2
    state "F2.01 Solicitação (C.SOL)" as F2_01
    state "F2.02 Triagem (C.TRI)" as F2_02
    state "F2.03 Levantamentos" as F2_03
    state "F2.04 Viabilidade e programa de necessidades" as F2_04
    state "F2.05 Projeto arquitetônico" as F2_05
    state "F2.06 Projetos complementares" as F2_06
    state "F2.07 Compatibilização" as F2_07
    state "F2.08 Orçamento e documentação técnica" as F2_08
    state "F2.09 Checklist final" as F2_09
    state "F2.10 Aprovação" as F2_10
    state "Não aceita (Cancelado)" as NaoAceita
    state "Decisão da Chefia sobre regularização" as DecRegular
    state "Encerrado (C.ENC)" as Encerrado
    state "Abre F3 relacionado" as AbreF3

    [*] --> F2_01
    F2_01 --> F2_02: ENVIADO, gera protocolo
    F2_02 --> NaoAceita: NAO_ACEITA (Chefia)
    F2_02 --> F2_03: ACEITA (Chefia), gera número DPE
    F2_03 --> F2_04: CONCLUIDO
    F2_03 --> DecRegular: REGULARIZACAO_PREVIA
    DecRegular --> F2_04: seguir com ressalva
    F2_04 --> F2_03: COMPLEMENTAR
    F2_04 --> Encerrado: INVIAVEL (Chefia)
    F2_04 --> F2_05: VIAVEL (Chefia)
    F2_05 --> F2_04: MUDANCA_ESCOPO
    F2_05 --> F2_06: APROVADO (revisor de arquitetura)
    F2_06 --> F2_05: REVER_ARQUITETURA
    F2_06 --> F2_07: APROVADO (revisores das disciplinas)
    F2_07 --> F2_05: REVER_ARQUITETURA
    F2_07 --> F2_08: COMPATIBILIZADO
    F2_08 --> F2_05: REVER_PROJETO
    F2_08 --> F2_09: CONCLUIDO
    F2_09 --> F2_08: COM_PENDENCIAS (origem indicada)
    F2_09 --> F2_10: APROVADO ou EXCECAO (Chefia)
    F2_10 --> F2_09: REPROVADO ou DEVOLVIDO_AJUSTES
    F2_10 --> Encerrado: CONTRATADO ou APROVADO_SEM_ENVIO (Chefia)
    Encerrado --> AbreF3: se CONTRATADO
    NaoAceita --> [*]
    Encerrado --> [*]
    AbreF3 --> [*]

    note right of F2_06
        Disciplinas em paralelo após a
        aprovação da arquitetura.
    end note
    note left of DecRegular
        A Chefia também pode sobrestar,
        abrir processo de regularização
        relacionado ou cancelar.
    end note
    note right of F2_10
        Após o envio, a fase fica aberta em
        Aguardando órgão ou setor externo
        até o resultado da licitação.
    end note
```

Os retornos de F2.08, F2.09 e F2.10 podem ir para qualquer fase de F2.05 a F2.09, conforme a origem da pendência. O diagrama mostra o destino mais comum de cada um.

### 6.2 Fases

#### F2.01 Solicitação

Usa `C.SOL` (3.1). O formulário pede, além dos campos mínimos, a descrição da intervenção desejada, a área aproximada, a situação do imóvel (próprio, cedido, alugado, em regularização) [ORI 2.7] e os documentos do imóvel que a unidade tiver.

#### F2.02 Triagem

Usa `C.TRI` (3.2). No nível 2, o técnico de triagem confirma o subtipo (reforma parcial, reforma geral, ampliação, manutenção predial, adequação elétrica etc.) [ORI 2.7] e o porte [D36].

#### F2.03 Levantamentos

**Objetivo.** Reunir os dados do imóvel e do local antes da viabilidade: situação documental (macrofase 3) e levantamentos técnicos (macrofase 4).

**Entrada.** Triagem `ACEITA`, com responsável principal designado [D13].

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F2.03.T01 | Verificar documentos do imóvel: certidão de inteiro teor, situação fundiária, imobiliária ou patrimonial, posse, propriedade ou cessão de uso, restrições legais, ambientais, urbanísticas ou institucionais | Responsável pela análise documental ou responsável principal | Não se aplica | [ORI 2.1, macrofase 3] |
| F2.03.T02 | Planejar e realizar a visita técnica, com o mesmo procedimento de F1.03 e F1.04 (agenda, preparação offline, checklist, fotos) | Responsável de disciplina | Arquitetura e/ou engenharia civil | [ORI 2.1, macrofase 4] [D34] |
| F2.03.T03 | Levantar condições existentes, interferências, riscos, limitações e necessidades específicas da unidade | Responsável de disciplina | Arquitetura e/ou engenharia civil | [ORI 2.1, macrofase 4] |
| F2.03.T04 | Solicitar ou realizar sondagem de solo, quando necessária | Responsável de disciplina | Engenharia civil | [ORI 2.1, macrofase 4] |
| F2.03.T05 | Solicitar ou realizar levantamento planialtimétrico | Responsável de disciplina | Engenharia civil ou arquitetura | [ORI 2.1, macrofase 4] |
| F2.03.T06 | Consolidar o relatório de levantamentos | Responsável principal | Não se aplica | [REC] |

**Documentos e checklists.** Certidão de inteiro teor, documentos de posse ou cessão, levantamento topográfico/planialtimétrico, sondagem, estudos técnicos, relatório fotográfico, relatório de visita técnica [ORI 5.1, grupos 1 e 2]; `CK-VISTORIA` [VAL V-22].

**Resultados.** `CONCLUIDO` ou `REGULARIZACAO_PREVIA` (necessidade de regularização prévia identificada) [ORI 2.1, macrofase 3].

**Saída.** F2.03.T01 concluída; visita técnica concluída com registros sincronizados; sondagem e planialtimétrico concluídos ou dispensados com motivo; relatório de levantamentos anexado.

**Aprovador da saída.** Responsável principal (conclusão de tarefa) [D09]. O resultado `REGULARIZACAO_PREVIA` vai para decisão da Chefia (abaixo).

**Dispensa.** A fase inteira só pode ser dispensada quando os dados já existirem em processo relacionado e estiverem atualizados (exemplo: laudo recente da mesma unidade), com aprovação da Chefia [VAL V-01]. As tarefas F2.03.T04 e F2.03.T05 podem ser dispensadas pelo responsável principal com motivo (exemplo: pequenas manutenções não precisam de sondagem) [ORI 2.4].

**Repetição.** Sim: nova vistoria técnica ou mudança de escopo [ORI 2.4].

**Paralelismo.** F2.03.T01 corre junto com F2.03.T02 (análise documental do imóvel e planejamento da vistoria). F2.03.T04 corre junto com F2.03.T05 (sondagem e planialtimétrico) [ORI 2.4].

**Esperas típicas.** Sondagem contratada ou cartório (aguardando órgão ou setor externo); documentos do imóvel (aguardando unidade demandante). Em geral são esperas parciais na tarefa (2.5).

**Retorno.** `REGULARIZACAO_PREVIA` leva à decisão da Chefia: (a) seguir para F2.04 com ressalva; (b) sobrestar até a regularização; (c) abrir processo de regularização relacionado (F0) e sobrestar este; (d) cancelar [VAL V-24].

#### F2.04 Viabilidade e programa de necessidades

**Objetivo.** Decidir se a demanda é viável e definir o programa de necessidades validado com a unidade.

**Entrada.** F2.03 `CONCLUIDO`, decisão da Chefia de seguir com ressalva, ou F2.03 dispensada.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F2.04.T01 | Elaborar relatório técnico ou estudo de viabilidade técnica, com alternativas quando houver | Responsável principal | Engenharia civil e/ou arquitetura | [ORI 2.1, macrofase 5] |
| F2.04.T02 | Elaborar o programa de necessidades | Responsável de disciplina | Arquitetura | [ORI 2.1, macrofase 5] |
| F2.04.T03 | Coletar informações junto à unidade demandante | Responsável de disciplina ou responsável pela comunicação com a unidade | Arquitetura | [ORI 2.4] |
| F2.04.T04 | Validar o programa de necessidades com a unidade (ciência e concordância) | Demandante | Não se aplica | [ORI 2.1, macrofase 5] |
| F2.04.T05 | Estimar o custo preliminar | Responsável por orçamento | Engenharia civil | [ORI 5.1, grupo 1] |
| F2.04.T06 | Submeter a manifestação de viabilidade ou inviabilidade à Chefia | Responsável principal | Não se aplica | [D09] |

**Documentos e checklists.** Estudo de viabilidade ou relatório técnico, programa de necessidades, estimativa preliminar de custos, matriz de riscos preliminar, parecer técnico inicial, registro da validação pela unidade [ORI 5.1, grupo 1].

**Resultados.** `VIAVEL`, `INVIAVEL` ou `COMPLEMENTAR` (faltam dados de levantamento).

**Saída.** Programa de necessidades validado pela unidade; manifestação de viabilidade fundamentada; decisão da Chefia registrada.

**Aprovador da saída.** Chefia/Subchefia (viabilidade ou inviabilidade) [D09]. `COMPLEMENTAR` é registrado pelo responsável principal.

**Dispensa.** Não, porque a decisão de viabilidade é transição crítica [D09] [REC]. Em manutenção simples, o estudo pode ser curto.

**Repetição.** Sim: revisão do programa de necessidades, complementação do estudo de viabilidade [ORI 2.4], mudança de escopo vinda de F2.05.

**Paralelismo.** F2.04.T02 corre junto com F2.04.T03 (programa de necessidades e coleta de informações) [ORI 2.4]. F2.04.T01 corre junto com F2.04.T02. F2.04.T05 começa com o rascunho do programa.

**Esperas típicas.** Aguardando unidade demandante (validação do programa); aguardando ação interna (decisão superior) [ORI 2.2].

**Retorno.** `COMPLEMENTAR` volta para F2.03. `INVIAVEL` segue para `C.ENC` com resultado `INVIAVEL`, depois da ciência da unidade [VAL V-25].

#### F2.05 Projeto arquitetônico

**Objetivo.** Elaborar e aprovar o projeto arquitetônico.

**Entrada.** F2.04 `VIAVEL`.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F2.05.T01 | Elaborar estudo preliminar ou anteprojeto | Responsável de disciplina | Arquitetura | [ORI 2.1, macrofase 6] |
| F2.05.T02 | Análise interna pela equipe técnica, com consulta às disciplinas complementares | Revisor de arquitetura e responsáveis das disciplinas | Arquitetura e demais | [ORI 2.1, macrofase 6] |
| F2.05.T03 | Apresentar à unidade demandante, ao CPOF e/ou ao comando responsável, quando aplicável | Responsável principal ou arquiteto | Arquitetura | [ORI 2.1, macrofase 6] |
| F2.05.T04 | Registrar a manifestação ou aprovação do CPOF e do comandante da unidade, quando exigida. O ato formal fica no SEI; a plataforma guarda a referência | Auxiliar | Não se aplica | [ORI 2.1, macrofase 6] [D02] [VAL V-26] |
| F2.05.T05 | Elaborar o projeto arquitetônico e os ajustes pedidos | Responsável de disciplina | Arquitetura | [ORI 2.1, macrofase 6] |
| F2.05.T06 | Registrar o RRT | Responsável de disciplina | Arquitetura | [ORI 5.1, grupo 2] |
| F2.05.T07 | Submeter à aprovação da disciplina | Responsável de disciplina | Arquitetura | [D09] |

**Documentos e checklists.** Estudo preliminar, anteprojeto, projeto arquitetônico (PDF; DWG, DXF, RVT ou IFC armazenados e versionados, com PDF da prancha recomendado [D19]), RRT, ata da reunião de apresentação, referência da manifestação da unidade, do CPOF ou do comando [ORI 5.1, grupo 2].

**Resultados.** `APROVADO` ou `MUDANCA_ESCOPO`. Reprovação pelo revisor é ciclo de revisão dentro da fase (2.6).

**Saída.** Versão vigente aprovada pelo revisor de arquitetura [D09]; manifestações exigidas registradas [VAL V-26]; RRT registrado.

**Aprovador da saída.** Revisor da disciplina de arquitetura [D09]. `MUDANCA_ESCOPO` registra origem, aprovação e entregas afetadas (RF-043); como reabre a viabilidade, segue a regra de repetição com aprovação da Chefia (2.6) [VAL V-02].

**Dispensa.** Sim, com aprovação da Chefia: análise de projeto já existente [ORI 2.4] ou manutenção sem intervenção arquitetônica (exemplo: troca de cobertura, adequação elétrica) [VAL V-01].

**Repetição.** Sim: ajuste do projeto arquitetônico [ORI 2.4], retorno de F2.06, F2.07 ou F2.08.

**Paralelismo.** F2.05.T03 e F2.05.T04 começam depois de F2.05.T01. Os projetos complementares só começam depois da aprovação da arquitetura [ORI 2.1, macrofase 7]. A consulta às disciplinas complementares em F2.05.T02 não é início de projeto [REC].

**Esperas típicas.** Aguardando unidade demandante (manifestação sobre o anteprojeto); aguardando órgão ou setor externo (CPOF, comando).

**Retorno.** `MUDANCA_ESCOPO` volta para F2.04.

#### F2.06 Projetos complementares

**Objetivo.** Elaborar e aprovar o projeto de cada disciplina complementar necessária.

**Entrada.** F2.05 `APROVADO`, ou F2.05 dispensada. As disciplinas necessárias são escolhidas pelo responsável principal. A tarefa de cada disciplina só começa com responsável designado [D13].

**Tarefas padrão.** F2.06.T01 é definir as disciplinas necessárias e seus responsáveis (responsável principal). Cada disciplina escolhida gera uma tarefa com quatro passos: elaborar, registrar ART/TRT, submeter e obter aprovação do revisor.

| Código | Disciplina [ORI 2.1, macrofase 7] [ORI 5.1, grupo 2] | Papel indicado no workshop |
|---|---|---|
| F2.06.T02 | Estrutural | Engenheiro civil |
| F2.06.T03 | Hidrossanitário | Engenheiro civil |
| F2.06.T04 | Elétrico | Engenheiro eletricista |
| F2.06.T05 | Lógica, rede e infraestrutura de comunicação, quando aplicável | Não indicado; a definir pelo responsável principal |
| F2.06.T06 | SPDA, quando aplicável | Não indicado; a definir pelo responsável principal |
| F2.06.T07 | Drenagem de águas pluviais | Não indicado; a definir pelo responsável principal |
| F2.06.T08 | Calhas, cobertura e escoamento | Não indicado; a definir pelo responsável principal |
| F2.06.T09 | Dreno de ar-condicionado | Não indicado; a definir pelo responsável principal |
| F2.06.T10 | Climatização, quando necessário | Engenheiro mecânico. A DPE não tem esse profissional [VAL V-27] |
| F2.06.T11 | Ambiental ou sanitário, quando necessário | Não indicado [VAL V-27] |
| F2.06.T12 | Demais projetos exigidos pela obra (prevenção contra incêndio, acessibilidade, pavimentação e outros) | A definir pelo responsável principal |

**Documentos e checklists.** Projeto de cada disciplina (PDF; DWG, DXF, RVT ou IFC armazenados), memorial de cálculo, ART/TRT por disciplina, licenças, autorizações e aprovações em órgãos (exemplo: projeto de prevenção contra incêndio) [ORI 5.1, grupo 2] [ORI 5.7].

**Resultados.** `APROVADO` (todas as disciplinas escolhidas aprovadas) ou `REVER_ARQUITETURA`.

**Saída.** Cada disciplina escolhida com versão vigente aprovada pelo seu revisor [D09] e ART/TRT registrada.

**Aprovador da saída.** Revisor de cada disciplina aprova a entrega [D09]. O responsável principal registra o resultado da fase depois da última aprovação.

**Dispensa.** Sim, com aprovação da Chefia, quando o objeto não exigir nenhum projeto complementar [VAL V-01]. Incluir ou excluir uma disciplina é decisão do responsável principal, com motivo.

**Repetição.** Sim: revisão de projetos complementares [ORI 2.4], retorno de F2.07, F2.08 ou F2.09.

**Paralelismo.** As disciplinas correm em paralelo depois da aprovação da arquitetura [ORI 2.4]. Dependências entre disciplinas (exemplo: drenagem depois de cobertura) são configuradas pelo responsável principal (RF-040).

**Esperas típicas.** Aguardando informações complementares da unidade [ORI 2.2]; aguardando órgão externo (aprovação de projeto, licença).

**Retorno.** `REVER_ARQUITETURA` volta para F2.05 e marca as disciplinas já aprovadas como "a revalidar" (2.6).

#### F2.07 Compatibilização

**Objetivo.** Eliminar interferências entre arquitetura, estrutura e projetos complementares e consolidar a versão final dos projetos.

**Entrada.** F2.06 `APROVADO`.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F2.07.T01 | Analisar interferências e registrar cada conflito com disciplina, responsável e indicação de bloqueador | Responsável principal | Todas | RF-041 [ORI 2.1, macrofase 8] |
| F2.07.T02 | Corrigir os conflitos: nova versão da entrega e nova aprovação do revisor | Responsável de disciplina | Disciplina do conflito | [ORI 2.4] [D09] |
| F2.07.T03 | Validar as soluções entre os responsáveis técnicos | Responsáveis de disciplina | Todas | [ORI 2.1, macrofase 8] |
| F2.07.T04 | Emitir ou organizar as ART e RRT correspondentes | Responsáveis de disciplina e auxiliar | Todas | [ORI 2.1, macrofase 8] |
| F2.07.T05 | Consolidar a versão final dos projetos | Responsável principal | Todas | [ORI 2.1, macrofase 8] |

**Documentos e checklists.** Registro de conflitos e resoluções, projetos revisados, ART e RRT consolidadas, ata da reunião de compatibilização.

**Resultados.** `COMPATIBILIZADO` ou `REVER_ARQUITETURA`.

**Saída.** Nenhum conflito bloqueador aberto (aceite de M05); validação registrada de cada responsável de disciplina; versões consolidadas.

**Aprovador da saída.** Responsável principal, com a validação registrada de cada responsável de disciplina [VAL V-28].

**Dispensa.** Sim, com aprovação da Chefia, quando o projeto tiver uma só disciplina, porque não há interferência a analisar [VAL V-28].

**Repetição.** Sim: nova compatibilização [ORI 2.4].

**Paralelismo.** Correções em projetos complementares durante a compatibilização [ORI 2.4]. Tarefas antecipáveis de F2.08: memorial descritivo e especificações técnicas [ORI 2.4]; orçamento quando houver avanço suficiente dos projetos [VAL V-29].

**Esperas típicas.** Raras; em geral, espera parcial de uma disciplina.

**Retorno.** `REVER_ARQUITETURA` volta para F2.05. Correções das complementares ficam dentro da fase (F2.07.T02).

#### F2.08 Orçamento e documentação técnica

**Objetivo.** Produzir o orçamento e a documentação técnica necessária à contratação.

**Entrada.** F2.07 `COMPATIBILIZADO`, ou F2.07 dispensada. Tarefas antecipadas podem já estar em andamento.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F2.08.T01 | Orçamento estimativo e planilha orçamentária (sintética e analítica) | Responsável por orçamento | Engenharia civil | [ORI 2.1, macrofase 9] [ORI 4.2] |
| F2.08.T02 | Composições de custo unitário, BDI, encargos sociais, cotações, pesquisa de mercado, referências SINAPI/SICRO/ORSE, curva ABC, justificativa de preços | Responsável por orçamento | Engenharia civil | [ORI 5.1, grupo 3] |
| F2.08.T03 | Cronograma físico-financeiro | Responsável por orçamento | Engenharia civil | [ORI 2.1, macrofase 9] |
| F2.08.T04 | Memorial descritivo (antecipável durante F2.07) | Responsáveis de disciplina | Todas | [ORI 2.4] |
| F2.08.T05 | Especificações técnicas (antecipável durante F2.07) | Responsáveis de disciplina | Todas | [ORI 2.4] |
| F2.08.T06 | Matriz de riscos, quando aplicável | Responsável principal | Não se aplica | [ORI 2.1, macrofase 9] |
| F2.08.T07 | Estudo Técnico Preliminar (ETP) | Responsável principal | Não se aplica | [ORI 2.1, macrofase 9] |
| F2.08.T08 | Termo de referência, projeto básico ou documento equivalente | Responsável principal | Não se aplica | [ORI 2.1, macrofase 9] |
| F2.08.T09 | Conferir a conformidade com a Lei nº 14.133/2021 e as normas estaduais aplicáveis | Responsável principal | Não se aplica | [ORI 2.1, macrofase 9] |
| F2.08.T10 | Aprovar a entrega de orçamento | Revisor da disciplina | Engenharia civil | [D09] |

**Documentos e checklists.** Planilha orçamentária, orçamento sintético e analítico, composições de custo unitário, BDI, encargos sociais, memória de cálculo, cronograma físico-financeiro, curva ABC, cotações, mapa comparativo, pesquisa de mercado, justificativa de preços, memorial descritivo, especificações técnicas, matriz de riscos, ETP, termo de referência ou projeto básico, critérios de medição [ORI 5.1, grupos 3 e 4]. Orçamento estimativo e composições começam com nível de acesso "restrito por processo" [D26].

**Resultados.** `CONCLUIDO` ou `REVER_PROJETO` (com indicação da fase de destino: F2.05, F2.06 ou F2.07).

**Saída.** Entregas de orçamento aprovadas pelo revisor [D09]; ETP e termo de referência ou projeto básico concluídos. A consistência entre projetos, orçamento, memorial e cronograma é verificada em F2.09.

**Aprovador da saída.** Revisor da disciplina para o orçamento [D09]; responsável principal para o resultado da fase (conclusão de tarefa).

**Dispensa.** A fase não é dispensável quando o pacote vai para licitação [REC]. Tarefas específicas (exemplo: matriz de riscos, ETP elaborado por outro setor) podem ser dispensadas pelo responsável principal com motivo [VAL V-01].

**Repetição.** Sim: revisão de orçamento [ORI 2.4]; reanálise depois de manifestação do setor de licitações, jurídico, controle interno ou órgão externo [ORI 2.4].

**Paralelismo.** F2.08.T04 e F2.08.T05 podem ser antecipadas durante F2.07 [ORI 2.4]. F2.08.T01 a F2.08.T03 começam depois de avanço suficiente dos projetos [ORI 2.4] [VAL V-29]. F2.08.T07 e F2.08.T08 correm junto com o orçamento.

**Esperas típicas.** Aguardando ação interna (indicação de fonte de recurso, reserva orçamentária) [ORI 5.1, grupo 3]. "Aguardando disponibilidade orçamentária" é caso típico de sobrestamento [ORI 2.2].

**Retorno.** `REVER_PROJETO` volta para a fase indicada.

#### F2.09 Checklist final

**Objetivo.** Conferir o pacote completo antes da aprovação final.

**Entrada.** F2.08 `CONCLUIDO`.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F2.09.T01 | Aplicar `CK-PROJETOS` (checklist técnico final de projetos) | Responsável pelo checklist final | Todas | [ORI 2.1, macrofase 10] |
| F2.09.T02 | Aplicar `CK-LICITACAO` (conferência documental para licitação ou dispensa) | Responsável pelo checklist final ou auxiliar | Não se aplica | [ORI 7.1] RF-084 |
| F2.09.T03 | Conferir assinaturas, responsabilidades técnicas e ART/RRT; tratar documentos críticos marcados como assinados sem conferência no validador do ITI | Responsável pelo checklist final | Todas | [ORI 2.1, macrofase 10] [D18] |
| F2.09.T04 | Validar a consistência entre projetos, orçamento, memorial e cronograma | Responsável pelo checklist final | Todas | [ORI 2.1, macrofase 10] |
| F2.09.T05 | Corrigir as pendências encontradas | Responsável de disciplina da pendência | Conforme a pendência | [ORI 7.4] |
| F2.09.T06 | Analisar documentos administrativos do processo | Auxiliar | Não se aplica | [ORI 2.4] |

**Documentos e checklists.** `CK-PROJETOS` e `CK-LICITACAO` preenchidos, com evidência por item; lista de pendências [ORI 7.1] [ORI 7.3].

**Resultados.** `APROVADO`, `COM_PENDENCIAS` (com indicação da fase de origem, de F2.05 a F2.08) ou `EXCECAO` (seguir com pendência não bloqueadora).

**Saída.** Nenhum item bloqueador não conforme (aceite de M08); documentos obrigatórios presentes, vigentes e aprovados (aceite de M11); pendências não bloqueadoras resolvidas ou aceitas por exceção.

**Aprovador da saída.** Responsável pelo checklist final (conclusão de tarefa) [D09]. `EXCECAO` exige Chefia/Subchefia [D09].

**Regras das pendências.** Item não conforme abre pendência automaticamente, com responsável e prazo [ORI 7.4] (RN-010). A pendência gera tarefa de correção para o responsável da disciplina. Se a correção exigir nova versão de entrega aprovada, o revisor aprova de novo. A fase de origem só ganha nova instância quando o responsável principal entender que a correção muda o escopo daquela fase [REC].

**Dispensa.** Não, porque protege o envio (aceite de M11) [REC].

**Repetição.** Sim: reaplicação de checklist [ORI 2.4]. Cada aplicação fica no histórico.

**Paralelismo.** F2.09.T01 corre junto com F2.09.T02. F2.09.T06 corre junto com os ajustes finais da equipe técnica [ORI 2.4].

**Esperas típicas.** Raras.

**Retorno.** `COM_PENDENCIAS` volta para a fase de origem indicada, quando a correção muda o escopo; nos demais casos, a correção fica dentro de F2.09.

#### F2.10 Aprovação

O nome segue o PRD 5.4.3. A fase também contém o envio do pacote técnico e o acompanhamento da licitação, porque o envio é transição crítica da mesma alçada [D09] e o PRD não prevê fase própria para ele [REC].

**Objetivo.** Aprovar o projeto final, enviar o pacote técnico ao SEI/licitação e acompanhar o processo até o resultado.

**Entrada.** F2.09 `APROVADO` ou `EXCECAO`.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F2.10.T01 | Aprovar o projeto final | Chefia | Não se aplica | [D09] [ORI 2.1, macrofase 10] |
| F2.10.T02 | Montar o pacote técnico com as versões vigentes aprovadas, índice e metadados | Auxiliar ou responsável principal | Não se aplica | RF-042, RF-054 |
| F2.10.T03 | Autorizar o envio do pacote ao SEI/licitação | Chefia | Não se aplica | [D09] |
| F2.10.T04 | Juntar no SEI e registrar o envio (número SEI, data, setor, modalidade quando conhecida). O pacote enviado fica congelado | Auxiliar | Não se aplica | RF-086, PRD 6.6 |
| F2.10.T05 | Responder diligências, impugnações e pedidos de esclarecimento, com prazo, versão documental e despacho correspondente | Responsável principal e responsáveis de disciplina | Conforme a pergunta | [ORI 2.1, macrofase 11] RF-087 |
| F2.10.T06 | Fazer análise técnica de propostas, quando solicitada | Responsável de disciplina | Conforme o objeto | RF-088 [ORI 4.4] |
| F2.10.T07 | Registrar o resultado: empresa vencedora, valor, número do contrato, datas de homologação e assinatura | Auxiliar | Não se aplica | RF-089 [ORI 4.4] |

**Documentos e checklists.** Pacote técnico (lista de versões enviadas), despacho de encaminhamento no SEI, respostas a diligências, parecer técnico sobre propostas, referências a edital, ata, homologação e contrato [ORI 5.1, grupo 4]. Esses atos formais ficam no SEI ou nas plataformas de licitação; a plataforma guarda referência ou cópia controlada [D02].

**Resultados.**

| Resultado | Efeito | Fonte |
|---|---|---|
| `APROVADO_ENVIADO` | Intermediário. A fase continua aberta, com o processo em "Aguardando órgão ou setor externo", motivo "licitação em andamento" e prazo de revisão | [VAL V-30] |
| `REPROVADO` | A Chefia não aprova. Volta para a fase indicada (F2.05 a F2.09) | [D09] |
| `DEVOLVIDO_AJUSTES` | Licitação, jurídico ou controle interno devolve à DPE. Volta para a fase indicada; o reenvio exige novo pacote e nova autorização (aceite de M11) | [ORI 2.4] |
| `CONTRATADO` | Resultado registrado com contrato assinado. Segue para `C.ENC` e para a abertura do F3 relacionado | [VAL V-30] [VAL V-31] |
| `FRACASSADA_DESERTA` | A Chefia decide: reenviar, revisar (volta para F2.08 ou fase anterior) ou cancelar | [VAL V-30] |
| `APROVADO_SEM_ENVIO` | Projeto aprovado para planejamento futuro, sem envio imediato. Segue para `C.ENC` | [ORI 2.6] [VAL V-30] |

**Saída.** Aprovação final registrada; envio autorizado e registrado com o pacote congelado; resultado da licitação registrado.

**Aprovador da saída.** Chefia/Subchefia para aprovação final, autorização de envio e encerramento [D09]. Auxiliar autorizado para os registros de envio e de resultado (transição administrativa simples) [D09].

**Dispensa.** Não. Contém três transições críticas [D09].

**Repetição.** Sim: reenvio depois de devolução para ajustes [ORI 2.4].

**Paralelismo.** Várias diligências podem correr ao mesmo tempo. F2.10.T06 corre quando solicitada.

**Esperas típicas.** Aguardando órgão ou setor externo (setor de licitações, jurídico, controle interno).

**Retorno.** Conforme a tabela de resultados.

### 6.3 Transições do F2

| Origem | Resultado | Destino | Guarda principal | Aprovador |
|---|---|---|---|---|
| F2.01 | `ENVIADO` | F2.02 | Campos obrigatórios válidos | Autor |
| F2.02 | `ACEITA` | F2.03 | Responsável principal, fluxo, porte, prioridade proposta | Chefia |
| F2.02 | `NAO_ACEITA` | Cancelado | Motivo | Chefia |
| F2.03 | `CONCLUIDO` | F2.04 | Documentos do imóvel verificados; levantamentos concluídos ou dispensados | Responsável principal |
| F2.03 | `REGULARIZACAO_PREVIA` | Decisão da Chefia | Motivo e documentos | Chefia [VAL V-24] |
| F2.04 | `VIAVEL` | F2.05 | Programa validado pela unidade; manifestação fundamentada | Chefia |
| F2.04 | `INVIAVEL` | Encerrado (`C.ENC`) | Manifestação fundamentada; ciência da unidade | Chefia [VAL V-25] |
| F2.04 | `COMPLEMENTAR` | F2.03 | Motivo | Responsável principal |
| F2.05 | `APROVADO` | F2.06 | Versão vigente aprovada; manifestações exigidas; RRT | Revisor de arquitetura |
| F2.05 | `MUDANCA_ESCOPO` | F2.04 | Origem e impacto registrados | Chefia [VAL V-02] |
| F2.06 | `APROVADO` | F2.07 | Todas as disciplinas aprovadas; ART/TRT | Revisores das disciplinas |
| F2.06 | `REVER_ARQUITETURA` | F2.05 | Motivo | Responsável principal |
| F2.07 | `COMPATIBILIZADO` | F2.08 | Nenhum conflito bloqueador aberto | Responsável principal [VAL V-28] |
| F2.07 | `REVER_ARQUITETURA` | F2.05 | Motivo | Responsável principal |
| F2.08 | `CONCLUIDO` | F2.09 | Orçamento aprovado; ETP e TR/projeto básico concluídos | Revisor e responsável principal |
| F2.08 | `REVER_PROJETO` | F2.05, F2.06 ou F2.07 | Motivo e fase indicada | Responsável principal |
| F2.09 | `APROVADO` | F2.10 | Nenhum bloqueador; documentos obrigatórios válidos | Responsável pelo checklist final |
| F2.09 | `EXCECAO` | F2.10 | Regra excepcionada, motivo, validade | Chefia |
| F2.09 | `COM_PENDENCIAS` | Fase de origem | Pendência que muda o escopo da fase | Responsável pelo checklist final |
| F2.10 | `APROVADO_ENVIADO` | F2.10 (espera externa) | Aprovação final, autorização de envio, pacote congelado, número SEI | Chefia (aprovação e envio); auxiliar (registro) |
| F2.10 | `REPROVADO`, `DEVOLVIDO_AJUSTES` | F2.05 a F2.09 | Motivo e fase indicada | Chefia ou auxiliar (registro da devolução) |
| F2.10 | `FRACASSADA_DESERTA` | Decisão da Chefia | Registro do resultado | Chefia [VAL V-30] |
| F2.10 | `CONTRATADO` | Encerrado (`C.ENC`) e abertura do F3 | Vencedor, valor e contrato registrados | Chefia [VAL V-30] [VAL V-31] |
| F2.10 | `APROVADO_SEM_ENVIO` | Encerrado (`C.ENC`) | Motivo | Chefia [VAL V-30] |

---

## 7. F3 Fiscalização de obra

### 7.0 Uso e particularidades

O F3 acompanha a execução de obra ou serviço de engenharia contratado [D01]. Ele cobre as macrofases 12 a 14 do workshop (Anexo A).

**Fases concorrentes.** Depois da Preparação, as fases F3.02 a F3.05 correm ao mesmo tempo durante a execução. F3.02 Fiscalização periódica e F3.05 Medições se repetem em ciclos, conforme as periodicidades do contrato [D24]. F3.04 Não conformidades tem um ciclo por NC. F3.03 Registro de execução é contínua. Por isso, a máquina de estados trata F3.02 a F3.05 como uma região paralela chamada "Execução" [REC].

**Fase exibida.** Enquanto a execução estiver em andamento, a fase exibida e contada no indicador "processos ativos por fase" é "F3.02 a F3.05 Execução". Os painéis mostram separadamente: próxima fiscalização, NC abertas e situação da última medição [VAL V-33].

**Escopo do MVP e da Fase 3 (roadmap) [D24] [D25].**

| Tema | MVP (Entrega 2, portal na Entrega 3) | Fase 3 (roadmap) |
|---|---|---|
| Contrato | Contrato mínimo: número, empresa e CNPJ, objeto, valor, vigência, data da OS, prazo de execução, fiscal e gestor, periodicidades de fiscalização e de medição [D24] | Contrato completo, saldo, fonte de recurso (RF-091) |
| Alertas | Vigência a vencer, fiscalização agendada e atrasada, data prevista de medição e de pagamento [D24] | Garantias, apólices e demais prazos contratuais (RF-094) |
| Medição | Período, percentual físico por etapa, situação (em análise, aprovada, devolvida, paga), boletim e planilha anexados, segregação de D25 | Medição por item, quantidades, saldo, bloqueio de excesso, glosas, retenções, boletim gerado, nota fiscal (RF-101 a RF-110) |
| Aditivos | Pedido registrado como comunicação com prazo, sem alterar o contrato [VAL V-37] | Ciclo de solicitação, análise, decisão e formalização (RF-095, RF-096) |
| Paralisação | Registrada como ocorrência; suspensão do processo pela Chefia [VAL V-36] | Controle de paralisação, suspensão e retomada com prazos suspensíveis (RF-097) |
| Recebimento | Registro simples: tipo, data, termo anexado e aprovação da Chefia [D09] (PRD 0.2, M12) | Controle completo de recebimento provisório e definitivo, garantias pós-obra (RF-099) |
| Encerramento contratual | `C.ENC` com `CK-ENCERRAMENTO` | Encerramento contratual com checklist, baixa de garantia e avaliação da contratada (RF-100) |
| Contratada | Portal na Entrega 3: vê contrato mínimo, OS, pendências e NC; envia documentos, respostas e evidências; não aprova nada [D41] | Envia proposta de medição pelo portal (PRD 6.7) |
| Campo offline | Registros novos offline [D34] | Edição offline e fila de conflitos [D23] |

### 7.1 Entrada no F3

| Caminho | Como começa | Fonte |
|---|---|---|
| (a) Continuação de um F2 | O F2 chega a `CONTRATADO` (F2.10). A Chefia abre um processo F3 relacionado ao F2 de origem (RF-023). O F3 herda unidade, imóvel e documentos de referência por vínculo, sem cópia. A aceitação usa só o nível 3 da triagem (Chefia designa o responsável principal), porque os níveis 1 e 2 já foram feitos no F2 | [VAL V-31] |
| (b) Nova demanda | A unidade ou a DPE abre solicitação do tipo "fiscalização de obra" (exemplo: obra contratada por outro caminho). Passa por `C.SOL` e `C.TRI` completos | [D01] [D07] |

O responsável principal do F3 é, por padrão, o fiscal do contrato [VAL V-32].

### 7.2 Diagrama

```mermaid
stateDiagram-v2
    state "Entrada (C.SOL e C.TRI, ou derivado do F2)" as Entrada
    state "F3.01 Preparação" as F3_01
    state "F3.02 a F3.05 Execução" as EXEC
    state "F3.06 Recebimento/Relatório final" as F3_06
    state "Encerrado (C.ENC)" as Encerrado

    [*] --> Entrada
    Entrada --> F3_01: ACEITA (Chefia)
    F3_01 --> EXEC: PRONTO, início da execução registrado

    state EXEC {
        state "F3.02 Fiscalização periódica (ciclos)" as F3_02
        [*] --> F3_02
        F3_02 --> F3_02: nova fiscalização na periodicidade
        --
        state "F3.03 Registro de execução (contínuo)" as F3_03
        [*] --> F3_03
        --
        state "F3.04 Não conformidades (ciclo por NC)" as F3_04
        [*] --> F3_04
        --
        state "F3.05 Medições (ciclos, quando aplicável)" as F3_05
        [*] --> F3_05
        F3_05 --> F3_05: nova medição na periodicidade
    }

    EXEC --> F3_06: EXECUCAO_CONCLUIDA (comunicação de conclusão)
    F3_06 --> EXEC: RECUSADO, correções
    F3_06 --> F3_06: RECEBIDO_PROVISORIO (Chefia), aguarda pendências
    F3_06 --> Encerrado: RECEBIDO_DEFINITIVO (Chefia) e encerramento
    Encerrado --> [*]

    note right of F3_06
        Encerrar exige NC encerradas e medições
        em situação final, ou exceção da Chefia.
    end note
```

**Ciclo de cada não conformidade (F3.04) [ORI 6.3] (M10).**

```mermaid
stateDiagram-v2
    state "Aberta" as Aberta
    state "Notificada (ciência registrada)" as Notificada
    state "Em correção" as EmCorrecao
    state "Respondida" as Respondida
    state "Em verificação" as EmVerificacao
    state "Encerrada" as Encerrada
    state "Cancelada (autorizada)" as Cancelada

    [*] --> Aberta: fiscal registra
    Aberta --> Notificada: notificar contratada
    Notificada --> EmCorrecao: ciência
    EmCorrecao --> Respondida: resposta e evidência
    Respondida --> EmVerificacao: fiscal verifica
    EmVerificacao --> Encerrada: correção aceita (fiscal)
    EmVerificacao --> EmCorrecao: devolvida com motivo
    Encerrada --> EmCorrecao: reaberta com motivo
    Aberta --> Cancelada: cancelamento autorizado
    EmCorrecao --> Cancelada: cancelamento autorizado
    Encerrada --> [*]
    Cancelada --> [*]

    note right of EmCorrecao
        Prazo vencido marca a NC como vencida,
        sem mudar o estado, até regularização.
    end note
```

**Ciclo de cada medição simplificada (F3.05) [D24] [D25].**

```mermaid
stateDiagram-v2
    state "Em preenchimento" as Preenchimento
    state "Em análise (atestada pelo fiscal)" as EmAnalise
    state "Devolvida" as Devolvida
    state "Aprovada" as Aprovada
    state "Paga" as Paga

    [*] --> Preenchimento: fiscal registra período e percentual por etapa
    Preenchimento --> EmAnalise: fiscal confere e atesta
    EmAnalise --> Aprovada: gestor aprova (Chefia se fiscal = gestor)
    EmAnalise --> Devolvida: gestor devolve com motivo
    Devolvida --> EmAnalise: fiscal corrige e atesta de novo
    Aprovada --> Paga: gestor ou auxiliar registra referência do pagamento
    Paga --> [*]
```

### 7.3 Fases

#### F3.01 Preparação

**Objetivo.** Cadastrar o contrato mínimo, as designações, a OS e as periodicidades, e preparar a primeira fiscalização.

**Entrada.** Processo F3 aceito pelo caminho (a) ou (b) de 7.1. Contrato assinado, com referência SEI.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F3.01.T01 | Cadastrar a empresa (CNPJ, representantes, responsável técnico), se ainda não existir | Auxiliar | Não se aplica | RF-011 |
| F3.01.T02 | Cadastrar o contrato mínimo | Auxiliar ou gestor | Não se aplica | [D24] RF-090A |
| F3.01.T03 | Registrar a designação do fiscal e do gestor (portaria e vigência) | Auxiliar | Não se aplica | RF-092 |
| F3.01.T04 | Registrar a OS e a data prevista de início; acompanhar o prazo de início | Gestor ou fiscal | Não se aplica | RF-093 [ORI 2.5] |
| F3.01.T05 | Receber e conferir documentos da contratada (ART/RRT/TRT de execução, garantia, cronograma aprovado, plano de trabalho) e cadastrar as validades | Fiscal | Conforme o objeto | [ORI 5.1, grupo 5] RF-052 |
| F3.01.T06 | Convidar a contratada para o portal, como patrocinador do acesso (Entrega 3) | Gestor ou fiscal [VAL V-34] | Não se aplica | [D41] [D42] |
| F3.01.T07 | Selecionar `CK-FISCALIZACAO` e agendar a primeira fiscalização | Fiscal | Conforme o objeto | [ORI 7.1] RF-069 |
| F3.01.T08 | Registrar a reunião inicial (ata) | Fiscal | Não se aplica | [ORI 5.1, grupo 5] |
| F3.01.T09 | Registrar a data de início efetivo da execução | Fiscal | Não se aplica | [ORI 4.5] |

**Documentos e checklists.** Contrato assinado, extrato e publicação, portaria de fiscal e gestor, termo de ciência, OS ou ordem de início, nota de empenho, garantia contratual (referência; controle completo na Fase 3 do roadmap), ART/RRT/TRT de execução, plano de trabalho, cronograma aprovado, proposta final, planilha contratada, ata de reunião inicial [ORI 5.1, grupo 5].

**Resultados.** `PRONTO`.

**Saída.** Contrato mínimo completo; fiscal e gestor com designação válida; OS registrada; início efetivo da execução registrado; periodicidades definidas; primeira fiscalização agendada. Contrato sem fiscal ou gestor válido aparece como risco e não permite atos reservados a esses papéis (aceite de M12).

**Aprovador da saída.** Gestor do contrato [VAL V-34].

**Dispensa.** Não.

**Repetição.** Não. Troca de fiscal ou gestor é reatribuição com justificativa (3.4). Alteração contratual é Fase 3 do roadmap.

**Paralelismo.** F3.01.T01 a F3.01.T03 correm junto com F3.01.T05. F3.01.T06 começa depois de F3.01.T02.

**Esperas típicas.** Aguardando órgão ou setor externo (documentos da contratada, publicação do extrato).

**Retorno.** Não tem resultado negativo. Se o início não ocorrer no prazo depois da OS (PZ-13), a plataforma alerta (EV-43) e o fiscal registra ocorrência; a Chefia pode suspender o processo [D09].

#### F3.02 Fiscalização periódica

**Objetivo.** Realizar as fiscalizações na periodicidade do contrato e gerar o relatório de cada uma.

**Entrada.** F3.01 `PRONTO`. A fase trabalha em ciclos, um por fiscalização.

**Ciclo de cada fiscalização.** Agendada, preparada (pacote offline baixado), em campo, registros sincronizados, relatório gerado, concluída. Fica "atrasada" quando a data prevista passa sem início [D24].

**Tarefas padrão (por ciclo).**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F3.02.T01 | Agendar a próxima fiscalização. A plataforma propõe a data pela periodicidade | Fiscal | Não se aplica | [D24] |
| F3.02.T02 | Preparar a vistoria antes de sair (baixar o pacote offline) | Fiscal | Não se aplica | [D34] |
| F3.02.T03 | Registrar data, local, horário e participantes; verificar modo construtivo, qualidade dos materiais, execução dos serviços e andamento em relação ao cronograma | Fiscal | Conforme o objeto | [ORI 6.1] |
| F3.02.T04 | Preencher `CK-FISCALIZACAO` com evidência por item | Fiscal | Conforme o objeto | [ORI 7.1] [ORI 7.3] |
| F3.02.T05 | Registrar fotos com metadados e hash; justificar exceções de GPS ou azimute | Fiscal | Não se aplica | [ORI 6.2] [D21] [D22] |
| F3.02.T06 | Registrar NC encontradas (abre ciclo em F3.04) | Fiscal | Conforme o objeto | [ORI 6.3] |
| F3.02.T07 | Registrar medição preliminar em campo, como apoio. Não substitui a medição de F3.05 | Fiscal | Conforme o objeto | RF-073, RF-076 [ORI 6.6] |
| F3.02.T08 | Sincronizar e gerar o relatório de fiscalização (fotos, checklist, observações, exceções marcadas) | Fiscal | Não se aplica | [ORI 6.5] RF-075 |

**Documentos e checklists.** Relatório de fiscalização, relatório fotográfico, fotos georreferenciadas, `CK-FISCALIZACAO`, croquis, registros de campo; diário de obra da contratada como consulta [ORI 5.1, grupo 6].

**Resultados.** Por ciclo: `REALIZADA` ou `NAO_REALIZADA` (com motivo, gera reagendamento). Da fase: `EXECUCAO_CONCLUIDA`.

**Saída.** Do ciclo: registros sincronizados, checklist concluído e relatório anexado. Da fase: comunicação de conclusão da obra registrada, seja por solicitação de recebimento da contratada, seja por constatação do fiscal [ORI 2.5].

**Aprovador da saída.** O fiscal conclui cada ciclo (conclusão de tarefa) [D09]. O gestor registra ciência do relatório [VAL V-35]. O fiscal registra `EXECUCAO_CONCLUIDA`; a transição crítica é o recebimento em F3.06.

**Dispensa.** Não. É o núcleo do fluxo.

**Repetição.** Sim, por natureza: um ciclo por período [ORI 2.5]. Fiscalizações extras podem ser agendadas a qualquer momento.

**Paralelismo.** Corre junto com F3.03, F3.04 e F3.05.

**Esperas típicas.** Não costuma colocar o processo em espera. Fiscalização impedida gera `NAO_REALIZADA`.

**Retorno.** `NAO_REALIZADA` gera novo ciclo agendado.

#### F3.03 Registro de execução

**Objetivo.** Manter o andamento da execução atualizado entre as visitas: percentual físico, serviços executados, ocorrências, documentos e eventos contratuais simples.

**Entrada.** F3.01 `PRONTO`. A fase é contínua.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F3.03.T01 | Registrar o percentual físico executado e os serviços realizados | Fiscal | Conforme o objeto | [ORI 4.5] |
| F3.03.T02 | Registrar ocorrências e notificações à contratada, com referência SEI quando forem atos formais | Fiscal | Não se aplica | [ORI 4.5] RF-098 |
| F3.03.T03 | Receber documentos da contratada (diário de obra, ensaios, certificados de materiais, documentos de segurança do trabalho e ambientais) e acompanhar as validades | Fiscal | Conforme o objeto | [ORI 5.1, grupo 6] [ORI 5.7] RF-052 |
| F3.03.T04 | Registrar paralisação ou retomada da execução como ocorrência, com o termo anexado. Se a paralisação interromper o trabalho da DPE, a Chefia suspende ou sobrestá o processo | Fiscal; Chefia | Não se aplica | [D09] [VAL V-36] |
| F3.03.T05 | Registrar pedido de aditivo como comunicação com prazo de análise técnica preliminar, sem alterar dados do contrato | Gestor ou responsável principal | Conforme o objeto | [ORI 2.5] [VAL V-37] |
| F3.03.T06 | Acompanhar a vigência do contrato | Gestor | Não se aplica | [D24] |

**Documentos e checklists.** Diário de obra, registros de ocorrência, notificações, respostas da contratada, ordens de paralisação e reinício, termos de paralisação e retomada, atas de reunião, ensaios, certificados de materiais, documentos de segurança do trabalho e ambientais [ORI 5.1, grupo 6]; pedido e justificativa de aditivo como referência [ORI 5.1, grupo 8].

**Resultados.** Não tem resultado próprio. A fase termina junto com F3.02, quando a execução é concluída [REC].

**Saída.** Percentual físico final registrado quando F3.02 chega a `EXECUCAO_CONCLUIDA`.

**Aprovador da saída.** Fiscal (registros). Suspensão e sobrestamento: Chefia [D09].

**Dispensa.** Não.

**Repetição.** Não se aplica. É contínua.

**Paralelismo.** Corre junto com F3.02, F3.04 e F3.05.

**Esperas típicas.** Aguardando órgão ou setor externo (licenças, documentos da contratada), em geral como espera parcial.

**Retorno.** Não se aplica.

#### F3.04 Não conformidades

**Objetivo.** Tratar cada não conformidade do registro ao encerramento [ORI 6.3] (M10).

**Entrada.** NC registrada em F3.02 ou F3.03. Item não conforme de checklist abre pendência ou NC automaticamente, conforme a configuração do modelo (RN-010) [ORI 7.4].

**Tarefas padrão (por NC).**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F3.04.T01 | Registrar a NC: origem, descrição, criticidade, localização e evidência | Fiscal | Conforme o objeto | RF-077 |
| F3.04.T02 | Definir o responsável e o prazo de correção conforme a gravidade | Fiscal | Não se aplica | RF-078 [ORI 2.5] |
| F3.04.T03 | Notificar a contratada e registrar a ciência. A partir da Entrega 3, pelo portal; antes disso, o fiscal registra a notificação enviada por outro meio, com referência | Fiscal | Não se aplica | RF-079 [D41] [REC] |
| F3.04.T04 | Enviar resposta, plano de correção e evidência | Contratada (portal) ou fiscal (registro da resposta recebida) | Conforme o objeto | RF-080 [D41] |
| F3.04.T05 | Verificar a correção, por documento ou nova vistoria | Fiscal | Conforme o objeto | RF-081 [ORI 6.3] |
| F3.04.T06 | Encerrar, devolver ou manter aberta | Fiscal | Não se aplica | PRD 6.5 |
| F3.04.T07 | Escalonar NC crítica ou vencida ao gestor e à Chefia | Plataforma | Não se aplica | RF-083 |

**Documentos e checklists.** Relatório de não conformidade, evidências fotográficas, notificação, resposta da contratada, plano de correção, registro da verificação [ORI 5.1, grupo 9].

**Resultados (por NC).** `ENCERRADA`, `DEVOLVIDA` (volta para correção), `REABERTA` ou `CANCELADA` (cancelamento autorizado) [VAL V-38].

**Saída (por NC).** Verificação concluída com evidência ou justificativa formal (aceite de M10). A contratada não encerra NC (RN-011).

**Aprovador da saída.** Fiscal encerra a NC (RF-081). Mudança de criticidade registra antes, depois e motivo (aceite de M10).

**Dispensa.** Não se aplica. A fase só tem conteúdo quando há NC.

**Repetição.** Reabertura com motivo, preservando os ciclos anteriores (RF-082).

**Paralelismo.** Várias NC ao mesmo tempo. Corre junto com F3.02, F3.03 e F3.05.

**Esperas típicas.** A NC aguarda a contratada, mas isso não põe o processo em espera, porque a fiscalização continua (2.5).

**Retorno.** `DEVOLVIDA` e `REABERTA` voltam para "Em correção". NC vencida continua visível até regularização, cancelamento autorizado ou novo prazo (aceite de M10).

#### F3.05 Medições (quando aplicável)

**Objetivo.** Registrar e aprovar as medições simplificadas, com segregação de funções [D24] [D25].

**Entrada.** F3.01 `PRONTO`, com periodicidade de medição definida no contrato mínimo. A fase trabalha em ciclos, um por medição.

**Tarefas padrão (por medição).**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F3.05.T01 | Registrar período e percentual físico por etapa; anexar boletim e planilha de medição feitos fora da plataforma | Fiscal | Conforme o objeto | [D24] RF-100A |
| F3.05.T02 | Conferir e atestar | Fiscal | Conforme o objeto | [D25] |
| F3.05.T03 | Aprovar ou devolver com motivo | Gestor; Chefia/Subchefia se fiscal e gestor forem a mesma pessoa | Não se aplica | [D25] |
| F3.05.T04 | Registrar a situação "paga" com a referência do pagamento (SEI ou sistema financeiro, exemplo: número da ordem bancária) | Gestor ou auxiliar autorizado | Não se aplica | [D25] |

**Documentos e checklists.** Boletim de medição, planilha de medição, memória de cálculo, relatório fotográfico, parecer do fiscal, referência da ordem bancária ou comprovante de pagamento [ORI 5.1, grupo 7]. `CK-MEDICAO` ("checklist de medição de serviços executados") [ORI 7.1] pode ser aplicado na conferência [REC].

**Resultados (por medição).** Situações de D24: em análise, aprovada, devolvida, paga. O ciclo termina em "paga".

**Saída (por medição).** Situação "paga" com referência do pagamento [D25]. Devolução exige motivo e preserva anexos e valores enviados (aceite de M13).

**Regras de segregação [D25].**

1. Quem atestou não aprova a mesma medição. A ação "aprovar" fica indisponível para essa pessoa.
2. Contrato com fiscal e gestor iguais encaminha a aprovação automaticamente à Chefia/Subchefia.
3. "Paga" não é salva sem referência do pagamento.
4. O fluxo de D25 ainda precisa ser confirmado com a área de contratos da PMRO [VAL V-40].

**Aprovador da saída.** Gestor do contrato, ou Chefia/Subchefia no caso da regra 2 [D25].

**Dispensa.** Sim, quando o contrato não tiver medição acompanhada pela DPE (exemplo: a DPE só fiscaliza tecnicamente). A dispensa é decidida na Preparação, com motivo e aprovação da Chefia [VAL V-39].

**Repetição.** Sim, por natureza: uma medição por período [ORI 2.5].

**Paralelismo.** Corre junto com F3.02, F3.03 e F3.04. Uma medição pode avançar com NC aberta; o efeito da NC sobre o valor medido (glosa) é regra da Fase 3 do roadmap [D24] [REC].

**Esperas típicas.** Medição aprovada aguardando pagamento não põe o processo em espera, porque a execução continua.

**Retorno.** "Devolvida" volta para o fiscal corrigir e atestar de novo.

**Fase 3 (roadmap).** Medição por item, quantidades, saldo por item e contratual, bloqueio de excesso, glosas, retenções, boletim gerado pela plataforma, nota fiscal e proposta de medição pela contratada (RF-101 a RF-110) [D24].

#### F3.06 Recebimento/Relatório final

**Objetivo.** Registrar o recebimento da obra e o relatório final, com aprovação da Chefia. No MVP, é um registro simples com termo anexado [D24] [D09] (PRD 0.2, M12).

**Entrada.** F3.02 `EXECUCAO_CONCLUIDA`.

**Tarefas padrão.**

| Código | Tarefa | Papel | Disciplina | Fonte |
|---|---|---|---|---|
| F3.06.T01 | Fazer a vistoria de recebimento, com o procedimento de F3.02 e o `CK-RECEBIMENTO-OBRA` ("checklist de encerramento e recebimento final da obra") | Fiscal | Conforme o objeto | [ORI 2.1, macrofase 14] [ORI 7.1] |
| F3.06.T02 | Elaborar o relatório de pendências, quando houver | Fiscal | Conforme o objeto | [ORI 2.1, macrofase 14] |
| F3.06.T03 | Registrar o recebimento: tipo (provisório ou definitivo), data, termo anexado e pendências | Fiscal ou gestor | Não se aplica | [D24] [VAL V-41] |
| F3.06.T04 | Aprovar o recebimento | Chefia | Não se aplica | [D09] |
| F3.06.T05 | Acompanhar a correção das pendências (NC e pendências do termo) | Fiscal | Conforme o objeto | [ORI 2.1, macrofase 14] |
| F3.06.T06 | Elaborar o relatório final de execução | Fiscal | Conforme o objeto | [ORI 5.1, grupo 10] |
| F3.06.T07 | Organizar a documentação final (as built, manual de operação e manutenção, garantias, laudos finais, habite-se, AVCB, quando houver) | Fiscal ou auxiliar | Conforme o objeto | [ORI 5.1, grupo 10] |
| F3.06.T08 | Conferir a situação final das medições | Gestor | Não se aplica | [VAL V-42] |

**Documentos e checklists.** Solicitação de recebimento, termo de recebimento provisório e/ou definitivo (assinado no SEI, registrado como assinado com referência [D18]), relatório de pendências, relatório final de execução, `CK-RECEBIMENTO-OBRA`, as built, manual de operação e manutenção, garantias, laudos finais, habite-se, AVCB [ORI 5.1, grupo 10].

**Resultados.** `RECEBIDO_PROVISORIO` (intermediário; a fase continua até as pendências serem tratadas), `RECEBIDO_DEFINITIVO` (segue para `C.ENC`) ou `RECUSADO` (as pendências impedem o recebimento; volta para a execução).

**Saída.** Termo anexado e marcado como assinado, com referência SEI [D18]; aprovação da Chefia registrada [D09]. Para seguir a `C.ENC`: recebimento definitivo aprovado, NC encerradas e medições em situação final, ou exceção com pendência aprovada pela Chefia [D09] [VAL V-42].

**Aprovador da saída.** Chefia/Subchefia (recebimento) [D09].

**Dispensa.** Não.

**Repetição.** Sim. Provisório e definitivo são dois registros, cada um com aprovação. Uma recusa gera novo ciclo depois das correções [VAL V-41].

**Paralelismo.** F3.06.T05 corre junto com F3.06.T06 e F3.06.T07. Medições finais e registro de pagamento podem correr em paralelo [REC].

**Esperas típicas.** Aguardando órgão ou setor externo (correções da contratada, habite-se, AVCB).

**Retorno.** `RECUSADO` volta para a região "Execução" (F3.02 a F3.05) para as correções.

**Fase 3 (roadmap).** Controle completo do recebimento provisório e definitivo com prazos controlados, garantias pós-obra, encerramento contratual com checklist, baixa de garantia e avaliação da contratada (RF-099, RF-100).

**Encerramento do F3.** Além de `C.ENC` (3.3), o encerramento revoga o acesso operacional da contratada e mantém o acesso de auditoria (aceite de M12) [D42].

### 7.4 Transições do F3

| Origem | Resultado ou evento | Destino | Guarda principal | Aprovador |
|---|---|---|---|---|
| Entrada (a) | F2 `CONTRATADO` | F3.01 | Processo relacionado; responsável principal designado | Chefia [VAL V-31] |
| Entrada (b) | `C.TRI` `ACEITA` | F3.01 | Condições de `C.TRI` | Chefia |
| F3.01 | `PRONTO` | Execução (F3.02 a F3.05) | Contrato mínimo, designações, OS, início, periodicidades, primeira fiscalização | Gestor [VAL V-34] |
| F3.02 (ciclo) | `REALIZADA` | Próximo ciclo agendado | Registros sincronizados; checklist; relatório | Fiscal |
| F3.02 (ciclo) | `NAO_REALIZADA` | Ciclo reagendado | Motivo | Fiscal |
| F3.04 (NC) | `ENCERRADA` | Fim do ciclo da NC | Verificação com evidência | Fiscal |
| F3.05 (medição) | Atestada, aprovada, devolvida, paga | Conforme o ciclo de 7.2 | Segregação de D25 | Fiscal, gestor ou Chefia; gestor ou auxiliar para "paga" |
| Execução | `EXECUCAO_CONCLUIDA` | F3.06 | Comunicação de conclusão registrada | Fiscal |
| F3.06 | `RECEBIDO_PROVISORIO` | F3.06 (pendências) | Termo anexado | Chefia |
| F3.06 | `RECUSADO` | Execução | Motivo e pendências | Chefia |
| F3.06 | `RECEBIDO_DEFINITIVO` | Encerrado (`C.ENC`) | Termo anexado; NC e medições finais ou exceção | Chefia |

---

## 8. Eventos que geram notificação, por fase

### 8.1 Classes e canais [D35]

| Classe | Quando | Canais |
|---|---|---|
| U (urgente) | Eventos que D35 define como urgentes: prioridade crítica, prazo vencido, nova atribuição, NC crítica | Painel interno, aviso no celular (Web Push), e-mail imediato e Telegram, se o usuário o vinculou (Entrega 3) |
| N (não urgente) | Demais eventos | Painel interno e resumo diário por e-mail |

Regras aplicáveis a todos os eventos:

1. Aviso no celular, e-mail e Telegram mostram só o número do processo (ou o protocolo, antes da aceitação) e o tipo do evento, com link que exige login. Não mostram título, valores ou dados pessoais [D35] [D26] (RN-040).
2. Só recebe notificação quem está envolvido no processo e tem acesso atual ao conteúdo [ORI 4.3] (aceite de M15). Usuário externo só recebe eventos do escopo compartilhado com ele [D41] [D42].
3. O mesmo evento gera no máximo uma notificação lógica por destinatário e canal, mesmo com reprocessamento (aceite de M15).
4. A única autoridade externa à DPE avisada automaticamente é o CPOF, nos eventos de prioridade (PRD 9.2).
5. O usuário só pode desativar avisos não obrigatórios (RF-128). Proposta de avisos obrigatórios: todos os da classe U, os escalonamentos (EV-20) e a devolução ao demandante (EV-02) [VAL V-43].
6. Mudança de prazo recalcula os alertas futuros e cancela os obsoletos (aceite de M15).
7. Telegram só a partir da Entrega 3 e dependente de aprovação da segurança institucional [D35].

### 8.2 Tabela de eventos

| Código | Evento | Fase | Destinatários | Classe | Base |
|---|---|---|---|---|---|
| EV-01 | Solicitação enviada (protocolo gerado) | `C.SOL` | Auxiliares da triagem; confirmação ao demandante | N | PRD 9.1 [ORI 4.3] |
| EV-02 | Solicitação devolvida para complementação | `C.TRI` | Demandante | N | PRD 9.1 |
| EV-03 | Complementação enviada | `C.TRI` | Auxiliar que devolveu | N | PRD 9.1 |
| EV-04 | Prazo de complementação vencido | `C.TRI` | Auxiliar; demandante | U | [D35] (prazo vencido) |
| EV-05 | Designação como técnico de triagem e responsável provisório | `C.TRI` | Técnico designado | U | [D35] (nova atribuição) [D13] |
| EV-06 | Solicitação pronta para aceitação (nível 3) | `C.TRI` | Chefia | N | [D07] |
| EV-07 | Solicitação aceita, número DPE gerado | `C.TRI` | Demandante; responsável principal | N | [D04] |
| EV-08 | Solicitação não aceita | `C.TRI` | Demandante | N | [D04] |
| EV-09 | Prioridade crítica provisória aplicada | Qualquer | CPOF; responsável principal; Chefia | U | [D05] [D35] |
| EV-10 | Prioridade crítica sem ratificação em 2 dias úteis | Qualquer | Chefia; CPOF | U | [D06] [D35] |
| EV-11 | Prioridade proposta aguardando homologação | Depois da aceitação | CPOF | N | [D05] |
| EV-12 | Prioridade homologada ou alterada | Qualquer | Responsável principal; demandante (visão autorizada) | N | PRD 9.1 [ORI 4.3] |
| EV-13 | Revisão de prioridade solicitada | Qualquer | Técnico de triagem ou responsável principal | N | [D15] |
| EV-14 | Nova atribuição (responsável principal, disciplina, tarefa, revisão) | Qualquer | Designado | U | [D35] [ORI 4.2] |
| EV-15 | Reatribuição de responsável | Qualquer | Novo responsável (U); responsável anterior (N) | U/N | RF-035 [ORI 4.3] |
| EV-16 | Mudança de fase ou de estado | Qualquer | Responsável principal; responsáveis com tarefa aberta; demandante (visão autorizada) | N | PRD 9.1 [ORI 4.3] |
| EV-17 | Prazo de tarefa, fase, espera ou comunicação a vencer | Qualquer | Responsável | N | PRD 9.1 |
| EV-18 | Prazo vencido (tarefa, fase, espera, comunicação) | Qualquer | Responsável; escalonamento conforme a regra do prazo | U | [D35] |
| EV-19 | Inatividade: alerta ao responsável | Fases técnicas | Responsável principal | N | [D11] |
| EV-20 | Inatividade: escalonamento | Fases técnicas | Chefia/Subchefia | N | [D11] [VAL V-43] |
| EV-21 | Prazo de revisão de suspensão ou sobrestamento vencido | Qualquer | Chefia; responsável principal | U | [D11] [D35] (prazo vencido) |
| EV-22 | Documento enviado para análise | Qualquer | Revisor | N | PRD 9.1 |
| EV-23 | Documento aprovado, reprovado ou devolvido | Qualquer | Autor | N | PRD 9.1 |
| EV-24 | Documento com validade a vencer; documento vencido | F2.06, F2.08, F3.01, F3.03 | Responsável pelo acompanhamento | N (a vencer); U (vencido) | [ORI 5.7] RF-052 |
| EV-25 | Manifestação, despacho ou encaminhamento incluído | Qualquer | Destinatários da comunicação | N | [ORI 4.3] M07 |
| EV-26 | Comunicação com resposta vencida | Qualquer | Destinatário; escalonamento configurado | U | [D35] (prazo vencido) M07 |
| EV-27 | Vistoria agendada | F1.03, F2.03 | Equipe da vistoria; unidade demandante | N | PRD 9.1 [VAL V-44] |
| EV-28 | Registros offline pendentes há mais de 24 h | F1.04, F2.03, F3.02 | Autor dos registros (aviso no aplicativo) | N | [D20] |
| EV-29 | Entrega submetida para revisão | F1.06, F2.05 a F2.08 | Revisor da disciplina | N | [D09] |
| EV-30 | Laudo ou projeto pronto para aprovação final | F1.07, F2.10 | Chefia | N | [D09] |
| EV-31 | Laudo entregue | F1.08 | Demandante | N | [REC] |
| EV-32 | Viabilidade pronta para decisão | F2.04 | Chefia | N | [D09] |
| EV-33 | Viabilidade ou inviabilidade decidida | F2.04 | Responsável principal; demandante | N | [REC] |
| EV-34 | Programa de necessidades aguardando validação | F2.04 | Demandante | N | [ORI 2.1, macrofase 5] |
| EV-35 | Arquitetura aprovada; disciplinas complementares liberadas | F2.05 | Responsáveis das disciplinas complementares | N | [ORI 2.4] |
| EV-36 | Conflito bloqueador de compatibilização aberto | F2.07 | Responsável da disciplina | N | RF-041 |
| EV-37 | Checklist com item bloqueador ou com pendências | F2.09, F3.02, F3.06 | Responsável principal; responsável da pendência | N | PRD 9.1 [ORI 7.4] |
| EV-38 | Processo apto para licitação | F2.09 para F2.10 | Chefia | N | PRD 9.1 |
| EV-39 | Pacote técnico enviado ao SEI/licitação | F2.10 | Responsável principal; responsáveis de disciplina | N | [REC] |
| EV-40 | Diligência recebida ou pendente de resposta | F2.10 | Responsável principal; responsável de disciplina | N (vencida: EV-18) | PRD 9.1 [ORI 4.3] |
| EV-41 | Processo devolvido à DPE para ajustes | F2.10 | Responsável principal; Chefia | N | [ORI 4.3] |
| EV-42 | OS emitida e prazo de início | F3.01 | Fiscal; gestor; contratada | N | PRD 9.1 [ORI 4.3] |
| EV-43 | Início da execução não registrado no prazo depois da OS | F3.01 | Fiscal; gestor | U | [D35] (prazo vencido) [ORI 2.5] |
| EV-44 | Vigência do contrato a vencer | F3 | Gestor; fiscal; Chefia | N | [D24] |
| EV-45 | Fiscalização agendada (lembrete) | F3.02 | Fiscal | N | [D24] |
| EV-46 | Fiscalização atrasada | F3.02 | Fiscal; gestor | U | [D24] [D35] (prazo vencido) |
| EV-47 | Data prevista de medição | F3.05 | Fiscal | N | [D24] |
| EV-48 | Medição atestada aguardando aprovação | F3.05 | Gestor, ou Chefia se fiscal e gestor forem a mesma pessoa | N | [D25] |
| EV-49 | Medição devolvida | F3.05 | Fiscal | N | [D25] |
| EV-50 | Medição aprovada | F3.05 | Fiscal; auxiliar autorizado | N | [D25] |
| EV-51 | Data prevista de pagamento | F3.05 | Gestor | N | [D24] |
| EV-52 | Medição paga | F3.05 | Fiscal | N | [D25] |
| EV-53 | NC registrada e notificada | F3.04 | Contratada (a partir da Entrega 3); gestor | N | [ORI 6.3] RF-079 |
| EV-54 | NC crítica | F3.04 | Gestor; Chefia; responsável principal | U | [D35] RF-083 |
| EV-55 | Prazo de correção de NC a vencer | F3.04 | Contratada; fiscal | N | [ORI 4.3] |
| EV-56 | NC vencida sem correção | F3.04 | Fiscal; gestor; Chefia | U | [D35] (prazo vencido) [ORI 7.4] |
| EV-57 | NC respondida, aguardando verificação | F3.04 | Fiscal | N | RF-080 |
| EV-58 | NC encerrada, devolvida ou reaberta | F3.04 | Contratada; gestor | N | RF-081, RF-082 |
| EV-59 | Pedido de aditivo recebido | F3.03 | Gestor; responsável principal | N | PRD 9.1 [ORI 4.3] |
| EV-60 | Recebimento registrado, aguardando aprovação | F3.06 | Chefia | N | [D09] |
| EV-61 | Processo apto para encerramento | Última fase de cada fluxo | Chefia | N | PRD 9.1 |
| EV-62 | Processo encerrado | `C.ENC` | Demandante; responsáveis | N | [REC] |
| EV-63 | Convite para registrar lições aprendidas | `C.ENC` | Responsável principal | N | [D44] |
| EV-64 | Falha de integração ou de envio que exige ação | Qualquer | Administrador | N | PRD 9.1 |
| EV-65 | Acesso externo a vencer ou bloqueado por inatividade | Qualquer fase com externo | Patrocinador | N | [D42] |

---

## 9. Prazos aplicáveis por fase

### 9.1 Regras gerais

1. Todo prazo registra a natureza: legal, contratual, administrativo interno, de autoridade superior, judicial, de órgão externo ou de resposta da contratada [ORI 2.5].
2. Todo prazo registra se é contado em dias úteis ou corridos e qual regra o originou (RF-029). Dias úteis usam o calendário institucional (RF-013).
3. Os valores abaixo são parâmetros editáveis com vigência, conforme D12. Valor registrado no contrato prevalece sobre o valor padrão [REC].
4. A plataforma alerta antes e depois do vencimento [ORI 2.5]. Prazo vencido gera EV-18 ou o evento específico indicado.

### 9.2 Tabela de prazos

| Código | Prazo | Fase | Valor inicial | Contagem e início | Marcação |
|---|---|---|---|---|---|
| PZ-01 | Complementação pelo demandante | `C.TRI` | Informado em cada devolução; valor padrão a definir | A partir da devolução | [D10] [VAL V-11] |
| PZ-02 | Ratificação da prioridade crítica provisória pelo CPOF | Qualquer | 2 dias úteis | A partir da aplicação. Sem manifestação, a prioridade continua crítica | [D06] |
| PZ-03 | Revisão da prioridade crítica | Qualquer | 30 dias na prioridade | A partir da homologação ou da aplicação; também quando o prazo externo que a fundamentou vencer ou for cumprido | [D15] [VAL V-45] |
| PZ-04 | Revisão da prioridade alta | Qualquer | 60 dias na prioridade | Idem | [D15] [VAL V-45] |
| PZ-05 | Inatividade: alerta e escalonamento | Fases técnicas | Crítica 2/3; alta 5/7; média 10/15; baixa 15/20 dias úteis | Desde a última movimentação válida | [D11] |
| PZ-06 | Inatividade antes da aceitação | `C.TRI` | Limites da prioridade proposta; antes dela, os da média | Desde a última movimentação válida | [VAL V-13] |
| PZ-07 | Espera (unidade, órgão ou setor externo, ação interna) | Qualquer | Informado no registro da espera | A partir do registro. Substitui o alerta de inatividade | [D10] [D11] |
| PZ-08 | Revisão da suspensão ou do sobrestamento | Qualquer | Informado no registro | A partir do registro | [D10] [D11] |
| PZ-09 | Prazo de tarefa | Qualquer | Definido por quem cria a tarefa | Dias úteis ou corridos, com origem | RF-029 |
| PZ-10 | Validade de documentos (ART/RRT/TRT, alvarás, licenças, AVCB, certidões, garantias e outros) | F2.06, F2.08, F3.01, F3.03 | Alertas com 90, 60, 30, 15 e 7 dias de antecedência, no vencimento e depois dele até a regularização | A partir da data de vencimento cadastrada | [SUG] [ORI 5.7] |
| PZ-11 | Resposta a diligências de licitação ou jurídico | F2.10 | A definir internamente | A partir do recebimento da diligência | [ORI 2.5] [VAL V-46] |
| PZ-12 | Revisão da espera durante a licitação | F2.10 | A definir | A partir do envio | [VAL V-30] |
| PZ-13 | Início da obra depois da OS | F3.01 | 10 dias | A partir da expedição da OS | [SUG] [ORI 2.5] [VAL V-45] |
| PZ-14 | Periodicidade da fiscalização | F3.02 | A cada 15 dias (mínimo sugerido), ou o valor do contrato | A partir da fiscalização anterior; a primeira, a partir do início da execução | [SUG] [ORI 2.5] [D24] |
| PZ-15 | Periodicidade da medição | F3.05 | A cada 30 dias, conforme cronograma, contrato ou boletim | Conforme o contrato | [SUG] [ORI 2.5] [D24] |
| PZ-16 | Data prevista de pagamento | F3.05 | Conforme o contrato | Alerta com antecedência a definir | [D24] [VAL V-47] |
| PZ-17 | Vigência do contrato | F3 | Conforme o contrato | Alerta com antecedência a definir; proposta: 90, 60 e 30 dias, como em PZ-10 | [D24] [SUG] [VAL V-47] |
| PZ-18 | Análise técnica preliminar de pedido de aditivo | F3.03 | 5 dias úteis | A partir do recebimento do pedido | [SUG] [ORI 2.5] [VAL V-37] |
| PZ-19 | Correção de não conformidade | F3.04 | Definido pelo fiscal conforme a gravidade; valor padrão por criticidade a definir | A partir da notificação | [ORI 2.5] [VAL V-38] |
| PZ-20 | Recebimento provisório | F3.06 | 15 dias | A partir da comunicação de conclusão ou da solicitação da contratada. No MVP, prazo informativo | [SUG] [ORI 2.5] [VAL V-45] |
| PZ-21 | Recebimento definitivo | F3.06 | 30 dias | A partir do recebimento provisório e do saneamento das pendências. No MVP, prazo informativo | [SUG] [ORI 2.5] [VAL V-45] |
| PZ-22 | Licenças e autorizações de obra | F2.06, F3.01, F3.03 | Conforme o órgão (município, órgão ambiental, Corpo de Bombeiros) | Conforme o órgão | [ORI 2.5] |
| PZ-23 | Tempo máximo sem sincronizar; aviso de pendências | F1.04, F2.03, F3.02 | 7 dias; aviso após 24 h | Desde a última sincronização | [D20] |
| PZ-24 | Resolução de conflito de sincronização | F1.04, F2.03, F3.02 | 2 dias úteis (Fase 2 do roadmap) | Desde a entrada na fila de conflitos | [D23] |
| PZ-25 | Ciência do laudo pela unidade | F1.08 | A definir | A partir do encaminhamento | [VAL V-23] |
| PZ-26 | Validação do programa de necessidades pela unidade | F2.04 | Prazo da espera (PZ-07) | A partir do envio à unidade | [D10] |

---

## 10. Pontos para validação da Chefia da DPE

Cada ponto abaixo é uma premissa que adotei para fechar os fluxos. Nada aqui foi decidido pelo questionário. A coluna "Proposta" mostra o que o documento usa até a Chefia decidir.

### 10.1 Regras gerais do fluxo

| Código | Ponto a validar | Proposta adotada | Onde |
|---|---|---|---|
| V-01 | Quem aprova a dispensa de fase e de tarefa padrão | Fase: responsável principal solicita e Chefia/Subchefia aprova. Tarefa padrão: responsável principal, com motivo | 2.6, 3.4 |
| V-02 | Repetição voluntária de fase e revalidação das fases posteriores depois de um retorno | Responsável principal decide; Chefia/Subchefia aprova quando a repetição invalida aprovação crítica já dada. Fases posteriores ficam "a revalidar" | 2.6, F2.05 |
| V-03 | Quem registra, encerra e prorroga estados de espera | Auxiliar autorizado (D09) e também o responsável principal | 2.5, 3.4 |
| V-04 | Quem retoma processo suspenso ou sobrestado e prorroga o prazo de revisão | Chefia/Subchefia, como na suspensão | 2.5, 3.4 |
| V-05 | Quando o processo entra em estado de espera | Só quando nenhuma tarefa do caminho principal pode avançar; esperas parciais ficam na tarefa | 2.5 |
| V-06 | Prazos durante suspensão e sobrestamento | Prazos internos congelam e voltam pelo saldo; prazos externos não congelam | 2.5 |
| V-07 | Troca do fluxo de um processo em andamento | Chefia/Subchefia aprova, como migração de D12 | 2.9, 3.4 |
| V-08 | Revisor distinto do autor e caso de profissional único da disciplina | Revisor deve ser outra pessoa com a mesma competência; com profissional único, a aprovação passa à Chefia/Subchefia com motivo | 2.8 |

### 10.2 Solicitação, triagem e encerramento

| Código | Ponto a validar | Proposta adotada | Onde |
|---|---|---|---|
| V-09 | Quem designa o técnico de triagem (nível 2) | Chefia/Subchefia | 3.2 |
| V-10 | Devolução pelo nível 2 e retorno da complementação | O nível 2 também pode devolver; a complementação sempre volta ao nível 1 | 3.2 |
| V-11 | Prazo padrão de complementação e efeito do vencimento | Prazo informado em cada devolução, com valor padrão a definir; no vencimento, alerta e possibilidade de a Chefia não aceitar | 3.2, PZ-01 |
| V-12 | Estado final da solicitação não aceita | "Cancelado" com resultado `NAO_ACEITA`, mantendo só o protocolo | 3.2 |
| V-13 | Alerta de inatividade antes da aceitação | Usar a prioridade proposta e, antes dela, os limites da prioridade média | 3.2, PZ-06 |
| V-14 | Quando o número SEI passa a ser obrigatório | Antes de F1.08, antes do envio em F2.10 e em F3.01 | 3.2 |
| V-15 | Checklist de encerramento para F0, F1 e F2 | Criar `CK-ENCERRAMENTO` simplificado, porque o workshop só cita o de obra | 3.3, F0.04, F1.08 |
| V-16 | Quem arquiva e quando | Auxiliar autorizado, quando o processo SEI for arquivado | 3.3, 3.4 |
| V-17 | Procedimento de reabertura (fase de retorno, processos arquivados) | Chefia escolhe a fase de retorno, que ganha nova instância; arquivados seguem a mesma regra | 2.6, 3.3 |
| V-18 | Quem revisa o porte depois da triagem | Responsável principal propõe e Chefia/Subchefia aprova | 3.4 |
| V-19 | Quem designa e reatribui responsáveis de disciplina e de tarefa | Responsável principal ou Chefia/Subchefia, com justificativa | 3.4 |
| V-20 | Fluxo das categorias "medição de obra" e "recebimento de obra" quando pedidas isoladamente | F3 quando houver contrato acompanhado pela DPE; F0 nos demais casos | 4.0 |

### 10.3 F1 Vistoria e laudo

| Código | Ponto a validar | Proposta adotada | Onde |
|---|---|---|---|
| V-21 | Laudo ou parecer só documental, sem vistoria | Permitir a dispensa conjunta de F1.03 e F1.04, com motivo e aprovação da Chefia | F1.03, F1.04 |
| V-22 | Modelos de checklist que o workshop não lista e documentos mínimos por tipo | Criar `CK-VISTORIA` (F1, F2.03) e versões de `CK-RECEBIMENTO` por tipo de demanda; definir documentos mínimos por tipo na Fase 0 | 3.1, 3.2, F1.03, F2.03 |
| V-23 | Ciência da unidade para concluir a entrega do laudo | Exigir a ciência ou o vencimento de um prazo de ciência com registro do envio; prazo a definir | F1.08, PZ-25 |

### 10.4 F2 Projeto

| Código | Ponto a validar | Proposta adotada | Onde |
|---|---|---|---|
| V-24 | Tratamento da necessidade de regularização prévia identificada em F2.03 | Chefia decide entre seguir com ressalva, sobrestar, abrir processo de regularização relacionado ou cancelar | F2.03 |
| V-25 | Resultado inviável | Encerrar com resultado `INVIAVEL` depois da ciência da unidade, e não cancelar | F2.04 |
| V-26 | Quando a aprovação do projeto arquitetônico pelo CPOF e pelo comandante da unidade é exigida | Critério a definir (exemplo: por porte, por tipo ou sempre); a plataforma registra a referência do ato no SEI | F2.05 |
| V-27 | Disciplinas sem profissional na DPE (climatização por engenheiro mecânico, ambiental, outras) | Definir se são elaboradas por terceiros, como o responsável é registrado e quem revisa | F2.06 |
| V-28 | Aprovação da saída da compatibilização e sua dispensa | Responsável principal, com validação registrada de cada responsável de disciplina; dispensa com aprovação da Chefia quando houver uma só disciplina | F2.07 |
| V-29 | Critério de "avanço suficiente" para antecipar o orçamento | Durante F2.07, o orçamento de uma disciplina pode começar quando ela não tiver conflito bloqueador aberto, ou com autorização do responsável principal | 2.7, F2.07, F2.08 |
| V-30 | F2 aberto durante a licitação e resultados finais | F2.10 fica aberta em espera externa até o resultado; resultados `CONTRATADO`, `FRACASSADA_DESERTA` e `APROVADO_SEM_ENVIO`; prazo de revisão da espera a definir | 6.0, F2.10, PZ-12 |

### 10.5 F3 Fiscalização de obra

| Código | Ponto a validar | Proposta adotada | Onde |
|---|---|---|---|
| V-31 | Execução da obra como processo F3 próprio ou continuação do F2 | Processo F3 próprio, relacionado ao F2 de origem, aceito só no nível 3 da triagem | 7.1, F2.10 |
| V-32 | Responsável principal do F3 | O fiscal do contrato, por padrão | 7.1 |
| V-33 | Fase exibida durante a execução | "F3.02 a F3.05 Execução", com painéis separados de fiscalização, NC e medição | 7.0 |
| V-34 | Quem conclui a Preparação e quem patrocina o acesso da contratada | Gestor do contrato conclui; gestor ou fiscal patrocina o acesso | F3.01 |
| V-35 | Ciência do gestor no relatório de fiscalização | O gestor registra ciência; o relatório não precisa de aprovação | F3.02 |
| V-36 | Paralisação da obra no MVP | Ocorrência com termo anexado; a Chefia suspende ou sobrestá o processo quando a paralisação interrompe o trabalho da DPE | 7.0, F3.03 |
| V-37 | Pedido de aditivo no MVP | Comunicação com prazo de análise preliminar de 5 dias úteis, sem alterar dados do contrato | 7.0, F3.03, PZ-18 |
| V-38 | Prazo padrão de correção de NC por criticidade e quem autoriza cancelar NC | Valores a definir; cancelamento autorizado pelo gestor ou pela Chefia | F3.04, PZ-19 |
| V-39 | Dispensa da fase de medições | Permitida quando o contrato não tiver medição acompanhada pela DPE, decidida na Preparação com aprovação da Chefia | F3.05 |
| V-40 | Fluxo de medição de D25 | Já marcado para validação em D25: confirmar com a área de contratos da PMRO | F3.05 |
| V-41 | Recebimento no MVP | Dois registros (provisório e definitivo), cada um aprovado pela Chefia, registrados pelo fiscal ou gestor; recusa volta para a execução. Quem assina cada termo segue o contrato e a norma aplicável; a plataforma só registra | F3.06 |
| V-42 | Condições para encerrar o F3 | NC encerradas e medições em situação final, ou exceção com pendência aprovada pela Chefia | F3.06 |

### 10.6 Notificações e prazos

| Código | Ponto a validar | Proposta adotada | Onde |
|---|---|---|---|
| V-43 | Avisos obrigatórios (que o usuário não pode desativar) e classe do escalonamento de inatividade | Obrigatórios: todos os urgentes, os escalonamentos e a devolução ao demandante. Escalonamento de inatividade fica não urgente, porque D35 não o lista | 8.1, EV-20 |
| V-44 | Aviso à unidade demandante sobre vistoria agendada | Avisar a unidade, porque ela costuma liberar o acesso ao local | EV-27 |
| V-45 | Contagem dos prazos do workshop e de D15 | Workshop: 10 dias (início após OS), 15 e 30 dias (recebimento) sem indicação de úteis ou corridos; 5 dias úteis (aditivo). D15: 30 e 60 dias. Proposta: dias corridos onde não há indicação, até a Chefia decidir; valores do contrato prevalecem | PZ-03, PZ-04, PZ-13, PZ-20, PZ-21 |
| V-46 | Prazo padrão de resposta a diligências | Valor a definir internamente, como pede o workshop | PZ-11 |
| V-47 | Antecedência dos alertas de vigência do contrato e de pagamento | Proposta: 90, 60 e 30 dias para vigência; antecedência de pagamento a definir | PZ-16, PZ-17 |

---

## 11. Anexo A. Macrofases do workshop e fases dos fluxos

| Macrofase [ORI 2.1] | Onde fica |
|---|---|
| 1. Abertura | `C.SOL` (F0.01, F1.01, F2.01) |
| 2. Triagem e análise preliminar | `C.TRI` (F0.02, F1.02, F2.02) |
| 3. Verificação documental da edificação ou terreno | F2.03 (F2.03.T01); F1.03 (F1.03.T02) |
| 4. Levantamentos técnicos iniciais | F2.03 |
| 5. Viabilidade e programa de necessidades | F2.04 |
| 6. Projeto arquitetônico | F2.05 |
| 7. Projetos complementares | F2.06 |
| 8. Compatibilização | F2.07 |
| 9. Orçamento e documentação técnica | F2.08 |
| 10. Checklist técnico final | F2.09; a aprovação técnica final pela Chefia fica em F2.10 |
| 11. Licitação ou contratação | F2.10 (envio, diligências e resultado). Licitação detalhada na Fase 3 do roadmap (M11) |
| 12. Contratação e ordem de serviço | F3.01 |
| 13. Execução, fiscalização e medições | F3.02 a F3.05 |
| 14. Recebimento | F3.06 |
| 15. Encerramento e arquivo | `C.ENC` em todos os fluxos |

---

**Nota de fonte:** o conteúdo do Workshop de Requisitos da DPE foi resumido e reformulado para este documento. Content was rephrased for compliance with licensing restrictions.
