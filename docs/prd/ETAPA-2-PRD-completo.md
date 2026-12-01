# ETAPA 2 — PRD Completo da Plataforma DPE

**Produto:** Plataforma de Controle e Acompanhamento de Processos Administrativos e Projetos de Engenharia  
**Órgão:** Divisão de Projetos Estruturais — Polícia Militar do Estado de Rondônia  
**Versão do PRD:** 2.0 — incorpora as 46 decisões do questionário de lacunas  
**Documento-fonte:** [Workshop de Requisitos — DPE](https://docs.google.com/document/d/18MFNHxs0_bYaFkIYbp2wmw7ziA2iuWAsSF43f3MIzf0/edit?usp=sharing)  
**Registro de decisões:** `DECISOES-questionario.md` (D01 a D46)  
**Data:** 30/11/2026  
**Status:** decisões de produto definidas pelo responsável do projeto; itens **[VAL]** remanescentes dependem de áreas institucionais. Não substitui norma, ato de competência, política de segurança ou tabela de temporalidade.

| Versão | Data | Alteração |
|---|---|---|
| 1.0 | 30/11/2026 | Proposta inicial a partir do workshop |
| 2.0 | 30/11/2026 | Incorporação das decisões D01–D46: escopo do MVP, fluxos, prioridade, triagem, documentos, campo offline, contratos, acesso, hospedagem, tecnologias, design e cronograma |

> **Rastreabilidade**
>
> - **[ORI]** Derivado de necessidade expressa no workshop.
> - **[SUG]** Parâmetro, exemplo ou recomendação registrado no workshop, ainda não homologado como obrigação.
> - **[REC]** Recomendação complementar deste PRD.
> - **[VAL]** Premissa ou regra que precisa de validação institucional antes da implementação.
>
> - **[Dnn]** Decisão do questionário (D01 a D46), tomada pelo responsável do projeto. Substitui a marcação [VAL] ou [SUG] anterior no mesmo ponto.
> - **[DESVIO]** Decisão que contraria requisito original do workshop; o desvio é registrado para ciência da DPE.
>
> Quando um requisito reúne conteúdo original e complemento técnico, ele recebe as marcações correspondentes. Nas tabelas de requisitos, item sem marcação explícita na coluna de origem é **[ORI]**. Toda adição técnica ou regra não expressa na fonte recebe **[REC]**, e todo parâmetro sem decisão institucional recebe **[SUG]** ou **[VAL]**. Os critérios de aceite herdam a origem do requisito que verificam, salvo marcação em contrário.

---

## 0. Precedência e escopo por entrega

### 0.1 Regra de precedência

1. As decisões D01–D46 prevalecem sobre qualquer texto anterior deste PRD que as contrarie.
2. As colunas "Must/Should/Could" das tabelas de requisitos reproduzem a priorização MoSCoW do workshop. **O momento de entrega é definido pela tabela 0.2 e pela seção 15**, que prevalecem.
3. Parâmetros numéricos decididos (prazos, limites, pesos) são **valores iniciais editáveis** pela governança de parâmetros (D12), salvo indicação em contrário.

### 0.2 Escopo por entrega [D46]

| Módulo | Entrega 1 (meses 2–3) | Entrega 2 (meses 4–5) | Entrega 3 (mês 6) | Depois do MVP |
|---|---|---|---|---|
| M01 Identidade | Login, perfis internos, unidades demandantes (D03) e CPOF para homologar prioridade (D05), delegação, governança de parâmetros | Fiscais e gestores de contrato | Setores internos, órgãos externos, contratadas e auditoria com regras de D42; vínculo com Telegram | Ativação do 2FA obrigatório na passagem para produção (D33, D42); login institucional (evolução) |
| M02 Cadastros | Unidades, imóveis, disciplinas, catálogos, calendário | Empresas (necessárias ao contrato mínimo) | Organograma interativo (D45) | — |
| M03 Demandas | Solicitação, protocolo, triagem em 3 níveis, prioridade, número DPE | — | — | — |
| M04 Fluxos | 3 fluxos versionados, tarefas, estados, transições, alertas de inatividade | — | Fluxograma visual do processo (D45) | Fluxos dos demais tipos de demanda (D01) |
| M05 Projetos | Entregas por disciplina, compatibilização, pacote técnico | — | — | — |
| M06 Documentos | Upload, nome automático, versões, PDF/imagem, pacote SEI, registro manual de assinatura | — | — | Validação automática de assinatura (Fase 3); visualizador CAD/BIM (Fase 2/3) |
| M07 Comunicação | Mensagens, despachos, pendências, relatório | — | Manifestação de setores e órgãos externos | — |
| M08 Checklists | — | Modelos versionados, preenchimento, evidências, NC automática | — | — |
| M09 Campo | — | PWA offline (registros novos), fotos com metadados e hash, relatório | — | Edição offline e fila de conflitos (Fase 2) |
| M10 NC | — | Ciclo completo | Resposta da contratada pelo portal | — |
| M11 Licitação | Registro de envio e diligências (via SEI) | — | — | Licitação detalhada e integrações (Fase 3) |
| M12 Contratos | — | Contrato mínimo (D24), alertas do item 12.2 do workshop, registro simples de recebimento (termo anexado e aprovação da Chefia, D09) | Portal da contratada | Aditivos, garantias, controle completo de recebimento provisório/definitivo (Fase 3) |
| M13 Medições | — | Medição simplificada com segregação (D24, D25) | — | Medição por item, saldos, glosas (Fase 3) |
| M14 Painéis | 6 indicadores (D43), carga e ranking (D36); o indicador de vencimentos cobre documentos | Painéis de campo; indicador de vencimentos passa a cobrir contratos | Relatórios por empresa | Garantias no indicador de vencimentos; demais indicadores; construtor de relatórios |
| M15 Notificações | Painel, e-mail, aviso no celular | — | Telegram (D35) | — |
| M16 Auditoria | Trilha completa | — | Lições aprendidas (D44) | — |
| M17 Integrações | Número/link SEI, importação/exportação CSV/XLSX | — | Migração da planilha (D38) | SEI, ERP, licitação, assinatura (Fase 3); transparência (Fase 4) |

Se a Entrega 3 atrasar, ela pode ser concluída depois do início do piloto, sem bloquear o uso pela equipe da DPE [D46].

---

## 1. Visão do produto

A Plataforma DPE será o ambiente central de gestão operacional, técnica e gerencial das demandas de infraestrutura da PMRO. Ela acompanhará a demanda desde a entrada e triagem até os projetos, licitação, contratação, execução, recebimento, arquivo e registro de lições aprendidas.

A plataforma não substituirá o processo administrativo oficial nem deverá duplicar integralmente o SEI. Ela organizará o trabalho especializado da DPE, manterá vínculos com os registros oficiais e oferecerá dados estruturados para prazos, responsabilidades, projetos, fiscalizações, contratos, medições e decisões.

### 1.1 Proposta de valor

- uma fonte operacional única para a DPE;
- fluxo padronizado sem eliminar exceções legítimas;
- clareza sobre responsável, próxima ação, prazo e impedimento;
- histórico completo e auditável;
- menor retrabalho na coleta de informações e na emissão de relatórios;
- melhor distribuição da capacidade técnica;
- visão gerencial de riscos, gargalos, prazos e execução física/financeira;
- operação segura no escritório e em fiscalizações de campo.

### 1.2 Objetivos mensuráveis para 12 meses

[ORI] Os objetivos estratégicos são centralização, rastreabilidade e eficiência de tramitação.

[REC][VAL] Metas de produto propostas para homologação:

| Objetivo | Indicador | Linha de base | Meta proposta |
|---|---|---:|---:|
| Centralizar a operação | Processos ativos registrados na plataforma | A levantar | ≥ 95% após migração |
| Reduzir controle paralelo | Processos ativos mantidos somente em planilhas paralelas | A levantar | ≤ 5% |
| Aumentar rastreabilidade | Transições com autor, data, motivo e evidência | Não disponível | 100% das transições críticas |
| Melhorar prazo | Processos ativos com prazo e responsável válidos | A levantar | ≥ 95% |
| Reduzir inatividade não explicada | Processos sem movimentação acima do limite e sem motivo de espera | A levantar | redução de 30% em 6 meses |
| Qualificar a entrada | Demandas devolvidas por falta de dados essenciais | A levantar | redução de 25% |
| Aumentar previsibilidade | Obras em fiscalização com fiscalização periódica em dia (cronograma físico-financeiro após a Fase 3) | A levantar | ≥ 90% do escopo aplicável |
| Equilibrar equipe | Atribuições sem disciplina, responsável ou prazo | A levantar | < 5% |

Metas definitivas só poderão ser aprovadas após medição da linha de base. [D43] Nos primeiros 3 meses de produção os indicadores apenas medem; ao fim desse período a Chefia aprova as metas com base nos números reais.

### 1.3 Problemas que a plataforma resolve [ORI, itens 1.2 e 1.6 do workshop]

| Problema atual | Como a plataforma resolve |
|---|---|
| Controle em planilha compartilhada, sem padronização de status | Fluxos versionados, estados e fases separados (5.4) e migração da planilha (14) |
| Sem acompanhamento em tempo real | Painéis por perfil, fila ordenada e indicadores (M14) |
| Prioridade pouco visível e subjetiva | Proposta pela DPE, homologada pelo CPOF, com revisão periódica (M03) |
| Sem rastreabilidade das etapas | Linha do tempo, auditoria e transições com motivo (M04, M16) |
| Relatórios manuais | Relatórios e exportações automáticas (M14) |
| Gargalos e responsáveis difíceis de identificar | Alertas de inatividade, painel de carga e responsáveis por disciplina (5.4.5, RF-114) |
| Sem alertas de prazo, documento e processo parado | Notificações em painel, e-mail, celular e Telegram (M15) |
| Tramitação com outros setores e órgãos difícil de acompanhar | Comunicações com prazo e acesso externo controlado (M07, D41) |
| Risco de perda de histórico e versões | Versionamento, exclusão lógica, guarda sem descarte e backup (M06, 10.6) |
| Solicitações chegam incompletas | Formulário guiado por tipo e triagem em três níveis (M03) |
| Conhecimento tácito se perde | Lições aprendidas e histórico da unidade (M16, RF-023) |

## 2. Escopo

### 2.1 Incluído no produto institucional

1. identidade, usuários, perfis, unidades e permissões;
2. catálogo de tipos de demanda, fluxos, fases, status e alçadas;
3. abertura, triagem, priorização e designação;
4. tarefas, prazos, pendências e comunicações;
5. projetos e entregas multidisciplinares;
6. documentos, versões, validade e assinatura;
7. vistorias, fiscalizações, checklists, fotos e operação offline;
8. não conformidades;
9. acompanhamento de licitações;
10. contratos, garantias, alterações, ocorrências e recebimento;
11. cronograma físico-financeiro, medições e referência de pagamentos;
12. indicadores, painéis, relatórios, mapa e exportações;
13. notificações e escalonamentos;
14. auditoria, retenção, segurança, backup e monitoramento;
15. migração da planilha atual;
16. integrações graduais com sistemas institucionais;
17. histórico de unidade/imóvel e lições aprendidas.

### 2.2 Escopo do MVP [D01, D08, D41]

**Fluxos completos no MVP:**

1. vistoria técnica e laudo;
2. projeto de reforma, ampliação ou manutenção (inclui elaboração de projetos);
3. fiscalização de obra.

Os demais tipos de demanda do workshop (construção nova, regularização, locação, prevenção e sinistros, orçamento isolado, apoio à licitação etc.) podem ser cadastrados e triados no MVP, mas seguem um **fluxo simplificado** (triagem → execução → conclusão, com tarefas livres) até receberem fluxo próprio.

**Perfis no MVP:** todos os perfis do workshop, incluindo unidades demandantes, setores internos, órgãos externos, empresas contratadas e auditoria [D41].

### 2.3 Fora do MVP

- substituição do SEI ou de sistema contábil/financeiro [D02];
- aplicativo móvel nativo (o MVP usa aplicativo instalável PWA) [D34];
- autoria, edição ou visualização de DWG, RVT, IFC ou BIM no navegador [D19];
- medição por item da planilha, cálculo de saldos, glosas, retenções, aditivos e cronograma físico-financeiro completo [D24];
- assinatura digital integrada e validação automática de assinatura [D18];
- edição offline de registros existentes e fila de conflitos [D34];
- armazenamento de documentos com classificação formal de sigilo pela Lei nº 12.527/2011 [D26];
- motor de licitação eletrônica;
- folha de pagamento, patrimônio geral ou ERP completo;
- decisão automática de prioridade, aprovação técnica ou aplicação de sanção;
- integrações sem API, autorização e responsável institucional confirmados.

### 2.4 Princípios de produto

1. Configurar o que varia; fixar o que protege integridade e auditoria.
2. Não duplicar informação oficial sem definir sincronização e precedência.
3. Manter decisão humana em prioridade, aprovação, medição, sanção e encerramento.
4. Preservar versões e histórico; correção não significa apagar o passado.
5. Aplicar menor privilégio e segregação de funções.
6. Tornar a próxima ação evidente para o usuário.
7. Medir tempo ativo e espera externa separadamente.
8. Operar offline em campo sem comprometer integridade.
9. Introduzir módulos por fases, com migração e treinamento controlados.

## 3. Stakeholders e governança

| Stakeholder | Responsabilidade no produto |
|---|---|
| Chefia da DPE | Patrocínio, prioridades, regras operacionais, alçadas e aceite funcional |
| Equipe técnica da DPE | Validação dos fluxos, formulários, projetos, campo e relatórios |
| Auxiliares administrativos | Validação da entrada, tramitação, documentos e comunicação |
| CPOF e áreas relacionadas | Critérios de prioridade e pontos de integração/encaminhamento |
| Diretoria de Informática | Revisão de segurança e arquitetura antes da produção; operação e suporte assumidos ou acompanhados [D39]. A hospedagem já está definida [D29] |
| Segurança da Informação | Classificação, controles, incidentes, logs e riscos cibernéticos |
| Encarregado/LGPD e jurídico | Finalidade, base legal, transparência, direitos e contratos com operadores |
| Gestão documental/Comissão de avaliação | Temporalidade, destinação, arquivo e descarte |
| Controle interno/auditoria | Evidências, relatórios e acesso de fiscalização |
| Unidades demandantes | Qualidade da abertura, complementação e acompanhamento |
| Gestores/fiscais de contrato | Regras contratuais, campo, medições e recebimento |
| Empresas contratadas | Uso do portal externo no MVP, Entrega 3 [D41] |
| Desenvolvedor responsável | Desenvolvimento com apoio de IA de programação no repositório `sistemadpe` [D39] |
| Comunicação institucional/setor competente | Autorização do brasão e aprovação do tema visual final [D45] |

[REC] Deve existir um Comitê de Produto com DPE, TI e representantes das áreas de segurança, arquivo e jurídico. Mudanças em fluxos, alçadas ou dados sensíveis devem ser aprovadas por responsável identificado e ter vigência controlada.

**Governança de parâmetros [D12].** Prazos, limites, pesos, alertas, modelos de checklist e fluxos são alterados assim:

1. o administrador do sistema pode preparar a alteração;
2. a Chefia da DPE, ou a Subchefia por delegação, aprova na plataforma, informando o motivo;
3. a alteração recebe data de início de vigência e registro do valor anterior e do novo;
4. prazos e alertas: a nova regra vale para contagens iniciadas depois da vigência; prazos em curso mantêm a regra anterior;
5. checklists e fluxos: processos em andamento permanecem na versão em que começaram, salvo migração aprovada pela Chefia e registrada.

**Desenvolvimento e revisão [D39].** O desenvolvedor responsável conduz a implementação com IA de programação. A Diretoria de Informática revisa segurança e arquitetura antes da produção e assume ou acompanha a operação. A propriedade do código e das contas é da PMRO [D30].

## 4. Perfis, responsabilidades e autorização

### 4.1 Modelo de acesso

[ORI][REC] O acesso combinará:

- **RBAC:** permissões do perfil;
- **ABAC:** unidade, vínculo com processo, disciplina, contrato, nível de acesso, situação do usuário e temporalidade do vínculo;
- **alçada:** capacidade de aprovar determinado ato;
- **delegação:** substituição formal com início, fim, escopo e concedente;
- **segregação:** restrições entre lançar, validar, aprovar e autorizar.

Negação deve prevalecer sobre concessão. Toda verificação de autorização deve ocorrer no servidor, não somente na interface.

### 4.2 Perfis

| Perfil | Visão inicial | Ações principais | Ações vedadas por padrão |
|---|---|---|---|
| Administrador | Saúde, usuários e configurações | Administrar identidade, parâmetros e integrações | Aprovar conteúdo técnico apenas por ser administrador |
| Chefe | Dashboard estratégico | Priorizar, designar, aprovar fases críticas, suspender, encerrar | Alterar log ou versão histórica |
| Subchefe | Dashboard tático | Coordenar e aprovar quando delegado | Exceder delegação |
| Engenheiro/Arquiteto/Projetista | Meu trabalho | Elaborar, revisar e aprovar sua disciplina | Aprovar disciplina sem competência/vínculo |
| Fiscal de obra | Agenda e obras | Vistoriar, registrar evidência, NC e medição | Alterar contrato ou autorizar pagamento |
| Gestor/fiscal de contrato | Contratos designados | Gerir prazo, documento, medição e recebimento | Atuar fora da designação |
| Auxiliar administrativo | Triagem e pendências | Cadastrar, conferir, encaminhar e anexar | Aprovação técnica |
| Demandante | Minhas demandas | Solicitar, complementar, responder e acompanhar | Visualizar notas internas restritas |
| Setor PMRO | Caixa do setor | Diligenciar e manifestar em itens recebidos | Acesso geral à DPE |
| Órgão externo | Compartilhados | Consultar e manifestar no escopo concedido | Pesquisa global |
| Contratada | Contratos próprios | Entregar, responder, solicitar e corrigir | Aprovar medição ou encerrar NC |
| Auditor/controle | Consulta auditável | Consultar, apontar e exportar conforme competência | Editar operação principal |

**Papéis no fluxo decididos:**

- **CPOF** homologa ou altera a prioridade proposta pela DPE e ratifica prioridade crítica provisória [D05, D06].
- **Triagem** em três níveis: auxiliar administrativo (conferência), técnico designado (competência e requisitos) e Chefia/Subchefia (aceitação, delegável) [D07].
- **Medição:** fiscal registra e atesta; gestor do contrato aprova; a mesma pessoa não atesta e aprova a mesma medição [D25].
- **Contratada** vê o contrato mínimo, a OS, pendências e NC; envia documentos, respostas e evidências; não aprova nenhum ato [D41].
- **Externos** não acessam lições aprendidas [D44] nem a busca geral [D42].

**Visão inicial por perfil [ORI, item 8.2 do workshop].** Gestor/Chefia: dashboard com resumo de processos, indicadores e obras. Fiscal: lista de obras e processos sob sua responsabilidade, com pendências, prazos e atividades. Técnicos: "Meu trabalho". Demandante: "Minhas solicitações". Contratada: "Meus contratos".

### 4.3 Matriz mínima de ações

[VAL] A matriz detalhada deve ser homologada antes do desenvolvimento. Cada ação terá as dimensões `visualizar`, `criar`, `editar`, `submeter`, `aprovar`, `devolver`, `cancelar`, `inativar`, `exportar`, `baixar`, `compartilhar` e `administrar`.

### 4.4 Níveis de acesso

[ORI][D26] Níveis de visibilidade na plataforma:

1. interno autorizado;
2. restrito por unidade;
3. restrito por processo;
4. restrito à chefia;
5. sigiloso/sensível.

Regras [D26]:

- os níveis controlam **apenas a visibilidade dentro da plataforma** e não equivalem à classificação de sigilo da Lei nº 12.527/2011 (reservado, secreto, ultrassecreto);
- no MVP, documentos com classificação formal pela Lei nº 12.527/2011 **não são armazenados**; permanecem no SEI ou sistema próprio da PMRO, e a plataforma guarda apenas a referência;
- processo novo começa como "interno autorizado";
- orçamento estimativo e composições de custo anteriores à fase pública da licitação começam como "restrito por processo";
- CPF, telefone, endereço e e-mail pessoal aparecem mascarados para quem não tem permissão de ver dados pessoais;
- Chefia e Subchefia podem aumentar ou reduzir o nível; o responsável técnico pode apenas aumentar; toda mudança exige motivo e gera auditoria;
- documento pode ter nível mais restritivo que o processo;
- lições aprendidas herdam o nível do processo de origem [D44];
- [VAL] nomes e regras dos níveis validados pela segurança institucional da PMRO.

## 5. Arquitetura funcional dos módulos

### M01 — Identidade e administração

**Objetivo:** manter contas individuais, perfis, lotações, vínculos, alçadas e parâmetros.

| ID | Requisito | Origem/prioridade |
|---|---|---|
| RF-001 | Criar, ativar, bloquear, inativar e reativar usuários. | [ORI] MVP |
| RF-002 | Vincular usuário a pessoa, unidade, função, conselho profissional e vigência. | [ORI] MVP |
| RF-003 | Atribuir múltiplos perfis com escopo e validade. | [REC] MVP |
| RF-004 | Segundo fator (aplicativo autenticador). **Nos ambientes gratuitos com dados fictícios (desenvolvimento, homologação e testes de usabilidade), não é exigido de ninguém.** Na produção (que começa com o piloto), é obrigatório para administrador, Chefia, Subchefia, contratadas e órgãos externos ao Estado, e opcional para os demais. Lista editável (D12). | [ORI][D32][D33][D42][DESVIO] Recurso implementado até a Entrega 3; obrigatoriedade ativada na passagem para produção |
| RF-004A | Login por e-mail e senha; contas criadas apenas pelo administrador ou servidor designado pela Chefia, sem cadastro aberto. | [D32] Entrega 1 |
| RF-004B | Bloqueio temporário após 5 tentativas inválidas; sessão encerrada após 30 min sem uso; recuperação por link de uso único ao e-mail cadastrado; troca de aparelho autenticador só pelo administrador. | [ORI][D32] Entrega 1 |
| RF-004C | Senha mínima de 12 caracteres; recusa de senhas presentes em vazamentos públicos conhecidos; e-mail de aviso em login de aparelho ou navegador novo. | [D33] Entrega 1 |
| RF-004D | Revisão trimestral das contas ativas pela Chefia, com registro do resultado. | [D33] Entrega 1 |
| RF-005 | Permitir login institucional da PMRO, Google Workspace institucional ou gov.br quando disponíveis, mantendo contas e permissões. | [ORI][D32] Evolução |
| RF-006 | Registrar concessão, alteração e revogação de acesso. | [ORI] Entrega 1 |
| RF-007 | Administrar catálogos e parâmetros conforme a governança de parâmetros (seção 3, D12), sem editar dados históricos. | [REC][D12] Entrega 1 |
| RF-008 | Controlar delegações temporárias e substituições. | [REC] Entrega 1 |
| RF-008A | Convidar usuário externo por **patrocinador** da DPE identificado, que solicita e responde pelo acesso, com escopo e vigência. | [REC][D41][D42] Entrega 3 |
| RF-008B | Validar identidade e vínculo do externo antes da ativação; exigir 2FA para contratadas e órgãos externos ao Estado na produção (RF-004). | [REC][D42] Entrega 3 |
| RF-008C | Validade máxima de 12 meses ou até o fim do contrato/vínculo, o que vier primeiro; renovação pelo patrocinador; revogação e encerramento a qualquer tempo. | [REC][D42] Entrega 3 |
| RF-008D | Bloquear automaticamente conta externa sem uso por 90 dias; desabilitar download de documento restrito por externo, salvo liberação do patrocinador; registrar visualização e download por externo. Prazos de RF-008C e RF-008D editáveis (D12). | [D42] Entrega 3 |

**Critérios de aceite**

- Conta bloqueada ou fora de vigência não autentica nem mantém sessão ativa.
- Toda alteração de perfil informa concedente, data, escopo, antes/depois e motivo.
- O administrador sem perfil técnico não consegue aprovar entrega técnica.
- No ambiente de produção, administrador, Chefia, Subchefia, contratadas e órgãos externos ao Estado não concluem o login sem o segundo fator; nos demais perfis, o segundo fator é exigido apenas se o usuário o ativou.
- A 6ª tentativa inválida consecutiva bloqueia a conta temporariamente e gera auditoria; 30 min sem uso encerram a sessão e exigem novo login.
- Senha com menos de 12 caracteres ou presente na base de senhas vazadas é recusada com mensagem orientativa.
- Link de recuperação funciona uma única vez e expira; troca do aparelho autenticador só é feita pelo administrador e fica auditada.
- Conta externa sem uso por 90 dias fica bloqueada; o patrocinador é avisado.
- Delegação expirada deixa de produzir autorização automaticamente.
- Convite externo não ativa a conta antes da aprovação do patrocinador e da validação de identidade.
- O externo enxerga somente unidade, processo, contrato e documentos incluídos no escopo do convite.
- Fim da vigência, revogação ou encerramento do vínculo invalida sessões e links ativos; o evento registra autor, data e motivo.

### M02 — Cadastros mestres e estrutura organizacional

**Objetivo:** fornecer dados controlados para unidade, município, imóvel, empresa, disciplina, tipo documental e calendário.

| ID | Requisito | Origem/prioridade |
|---|---|---|
| RF-009 | Cadastrar unidades demandantes/beneficiadas, hierarquia e município. | [ORI] MVP |
| RF-010 | Cadastrar imóveis e sua situação de ocupação/patrimônio. | [ORI] MVP |
| RF-011 | Cadastrar empresas, representantes e responsáveis técnicos. | [ORI] Entrega 2 (exigido pelo contrato mínimo, D24) |
| RF-012 | Manter disciplinas, tipos/subtipos de demanda, prioridades e motivos. | [ORI] MVP |
| RF-013 | Manter calendário de dias úteis, feriados e suspensões. | [REC][VAL] MVP |
| RF-014 | Inativar valores usados sem romper registros históricos. | [REC] MVP |
| RF-015 | Detectar possíveis duplicidades por chaves e similaridade, sem fundir automaticamente. | [REC] MVP |
| RF-015A | Manter porte do processo (pequeno, médio, grande/alta complexidade) com pesos de carga 1, 2 e 3, editáveis (D12). O porte é definido na triagem e pode ser revisado com motivo registrado. | [ORI][D36] Entrega 1 |
| RF-015B | Exibir organograma interativo de unidades, setores e equipe da DPE, com cargos, funções e responsáveis, expansão/recolhimento de níveis e diferenciação visual por nível hierárquico. | [D45] Entrega 3 |

**Aceite**

- Unidade exige nome, sigla/código, tipo, município, situação e vínculo hierárquico válido; ciclos na hierarquia são rejeitados.
- Imóvel exige identificador, município, endereço/localização e situação de ocupação; alteração patrimonial gera histórico.
- Empresa exige CNPJ validado quando brasileira; representante e responsável técnico têm vigência e não recebem acesso automaticamente.
- Disciplina, tipo, subtipo, prioridade e motivo possuem código único, situação e vigência; combinação inválida é rejeitada.
- Item de catálogo já utilizado não pode ser apagado; pode ser inativado com motivo.
- Processo antigo continua exibindo o rótulo vigente à época quando necessário.
- [VAL] Alteração do calendário apresenta os prazos afetados antes da confirmação, recalcula somente regras homologadas e registra valores anteriores e novos.
- Possível duplicidade exibe os candidatos e critérios encontrados; somente usuário autorizado decide manter separado ou vincular, sem fusão automática.
- O organograma é gerado a partir do cadastro de unidades e lotações, sem edição manual paralela; clicar em um nó mostra responsável, contatos autorizados e processos da unidade conforme permissão; o organograma tem alternativa em lista navegável por teclado e leitor de tela.

### M03 — Demandas, processos e triagem

**Objetivo:** registrar a solicitação, qualificá-la e encaminhá-la ao fluxo correto.

| ID | Requisito | Prioridade |
|---|---|---|
| RF-016 | Abrir solicitação por formulário guiado e salvar rascunho; podem abrir a equipe da DPE e usuários autorizados das unidades da PMRO, previamente vinculados à unidade. | Must [D03] |
| RF-016A | Gerar **protocolo temporário** no envio da solicitação; rascunho não recebe número. | [D04] Must |
| RF-017 | Gerar número interno único e imutável `DPE-AAAA-MM-NNNN` **somente após a aceitação na triagem**; solicitação devolvida ou não aceita mantém apenas o protocolo. | Must [D04] |
| RF-018 | Registrar número SEI, origem, unidades, município, endereço/imóvel, objeto, justificativa, tipo, subtipo e prazos externos. | Must |
| RF-019 | Validar campos e documentos por tipo de demanda. | Must |
| RF-020 | Colocar nova demanda em fila de triagem. | Must |
| RF-021 | Triagem em três níveis: (1) auxiliar administrativo confere cadastro, documentos e unidade; (2) técnico designado confirma competência, tipo, porte e requisitos técnicos; (3) Chefia ou Subchefia aceita como processo DPE, com delegação formal possível. | Must [D07] |
| RF-021A | Registrar prioridade: demandante informa urgência e prazos sem definir prioridade; triagem da DPE propõe; CPOF homologa ou altera. | Must [D05] |
| RF-021B | Permitir à Chefia aplicar prioridade **crítica provisória** em risco imediato; CPOF ratifica ou reclassifica em 2 dias úteis; sem manifestação, a prioridade permanece, o alerta continua e não há rebaixamento automático. | Must [D05][D06] |
| RF-021C | Designar responsável principal como condição para aceitar a demanda; o técnico validador da triagem atua como responsável provisório até lá. | Must [D13] |
| RF-021D | Ordenar filas e painéis por: prioridade homologada → prazo externo mais próximo → data de aceitação (mais antigo primeiro); sem prazo externo fica após os com prazo na mesma prioridade. A ordem não impede distribuição diferente pela Chefia. | [D14] Entrega 1 |
| RF-021E | Solicitar revisão de prioridade quando o prazo externo que a fundamentou vencer ou for cumprido, quando processo crítico completar 30 dias e quando processo alto completar 60 dias; DPE propõe manter ou alterar; alteração depende do CPOF; sem rebaixamento automático. Prazos editáveis (D12). | [D15] Entrega 1 |
| RF-022 | Devolver para complementação com lista objetiva de pendências e prazo. | Must |
| RF-023 | Relacionar processos, unidades, imóveis, contratos e intervenções anteriores. | [ORI] MVP |
| RF-024 | Detectar possível processo duplicado antes da conclusão do cadastro. | [REC] MVP |
| RF-025 | Cancelar, indeferir ou arquivar com motivo e alçada. | [ORI] MVP |

**Campos mínimos na abertura**

- título/descrição resumida;
- unidade demandante e beneficiada;
- município/localidade;
- tipo de demanda;
- descrição e justificativa;
- origem;
- urgência informada pelo demandante (a prioridade é proposta pela triagem, D05);
- existência e natureza de prazo imposto;
- data da abertura e autor;
- contato do demandante;
- documentos mínimos conforme formulário.

[D13] O demandante não indica responsável técnico. O responsável principal é designado na aceitação da triagem; responsáveis por disciplina podem ser designados depois, mas cada tarefa técnica só inicia com responsável. Isso resolve o conflito entre as seções 9.2 e 4.2 do workshop.

**Aceite**

- Rascunho não consome protocolo nem número DPE; o envio gera protocolo exibido ao demandante.
- Duas aceitações concorrentes não geram o mesmo número DPE; a sequência só é consumida na aceitação.
- O número interno não pode ser editado depois da geração.
- Demandante só abre solicitação para a unidade à qual está vinculado.
- O nível 3 da triagem não conclui sem responsável principal designado, tipo de fluxo, porte e prioridade proposta.
- Prioridade crítica provisória exibe contagem dos 2 dias úteis; ao vencer sem ratificação, Chefia e CPOF são alertados e a prioridade permanece crítica.
- Cada alteração de prioridade registra autor, anterior, nova, motivo, documento de fundamento e, quando aplicável, a homologação do CPOF.
- A fila exibida segue RF-021D; empates totais são resolvidos pelo número DPE.
- Campos condicionais aparecem conforme o tipo e não bloqueiam demandas às quais não se aplicam.
- A devolução identifica cada pendência, responsável e prazo; o demandante vê apenas conteúdo autorizado.
- A triagem não é concluída sem tipo de fluxo, prioridade proposta, próxima ação e responsável principal; a homologação do CPOF pode ocorrer depois da aceitação, e o processo exibe "prioridade aguardando homologação" até lá.
- Cancelamento preserva documentos, histórico e relacionamento.

### M04 — Fluxos, fases, tarefas, prazos e aprovações

**Objetivo:** controlar trabalho sequencial e paralelo com regras verificáveis.

#### 5.4.1 Modelo de estado

Cada processo terá separadamente:

- **macrofase:** onde está no ciclo de vida;
- **estado:** ativo, aguardando, suspenso, cancelado, encerrado etc.;
- **resultado da fase:** aprovado, reprovado, viável, inviável etc.;
- **atividades/tarefas:** trabalho executável;
- **motivo de espera:** demandante, órgão externo, orçamento, decisão etc.;
- **marcos:** eventos relevantes sem duração.

#### 5.4.2 Estados gerais do processo [D10]

| Estado | Uso | Motivo e prazo obrigatórios |
|---|---|---|
| Rascunho | Solicitação em preenchimento | Não |
| Enviado para triagem | Solicitação enviada com protocolo | Não |
| Devolvido para complementação | Aguardando o demandante corrigir | Sim |
| Em triagem | Em um dos três níveis de triagem | Não |
| Ativo | Processo aceito, com trabalho em andamento | Não |
| Aguardando ação interna | Depende de decisão ou insumo interno da PMRO | Sim |
| Aguardando unidade demandante | Depende do demandante | Sim |
| Aguardando órgão ou setor externo | Depende de terceiro | Sim |
| Suspenso | Interrupção decidida, com retomada prevista | Sim (prazo de revisão) |
| Sobrestado | Interrupção por fato externo (ex.: decisão judicial, orçamento) | Sim (prazo de revisão) |
| Cancelado | Encerrado sem conclusão do objeto | Motivo |
| Encerrado | Objeto concluído | Não |
| Arquivado | Encerrado e destinado ao arquivo | Não |

A fase técnica é exibida separadamente, por exemplo: "Projeto arquitetônico — aguardando unidade demandante".

#### 5.4.3 Fluxos do MVP [D08]

| Fluxo | Fases |
|---|---|
| F1 — Vistoria e laudo | Solicitação → Triagem → Planejamento → Vistoria → Análise → Relatório/Laudo → Aprovação → Entrega |
| F2 — Projeto de reforma, ampliação ou manutenção | Solicitação → Triagem → Levantamentos → Viabilidade/Programa de necessidades → Projeto arquitetônico → Projetos complementares → Compatibilização → Orçamento e documentação técnica → Checklist final → Aprovação |
| F3 — Fiscalização de obra | Preparação → Fiscalização periódica → Registro de execução → Não conformidades → Medições, quando aplicável → Recebimento/Relatório final |
| F0 — Simplificado (demais tipos) | Solicitação → Triagem → Execução (tarefas livres) → Conclusão [D01] |

Fases podem ser dispensadas ou repetidas com justificativa e permissão. Os fluxos são versionados; alterações seguem D12.

#### 5.4.4 Matriz de aprovação por criticidade [D09]

| Ato | Quem executa ou aprova |
|---|---|
| Concluir tarefa | Responsável pela tarefa |
| Aprovar entrega de disciplina | Responsável técnico ou revisor da disciplina, com competência e vínculo |
| Transição administrativa simples (ex.: registrar envio, juntar documento, mudar para "aguardando") | Auxiliar administrativo autorizado |
| Confirmar viabilidade ou inviabilidade | Chefia/Subchefia |
| Aprovação final de projeto ou laudo | Chefia/Subchefia |
| Envio do pacote técnico ao SEI/licitação | Chefia/Subchefia |
| Suspender, sobrestar, cancelar ou reabrir | Chefia/Subchefia |
| Recebimento e encerramento | Chefia/Subchefia |
| Aceitar exceção com pendência não resolvida | Chefia/Subchefia |

Subchefia atua quando houver delegação formal válida.

#### 5.4.5 Alerta de processo parado [D11]

| Prioridade | Alerta ao responsável | Escalonamento à Chefia/Subchefia |
|---|---:|---:|
| Crítica | 2 dias úteis | 3 dias úteis |
| Alta | 5 dias úteis | 7 dias úteis |
| Média | 10 dias úteis | 15 dias úteis |
| Baixa | 15 dias úteis | 20 dias úteis |

- **Conta como movimentação:** conclusão de tarefa, transição, novo documento, despacho, resposta ou registro de campo.
- **Não conta:** visualizar o processo ou editar observações.
- Em "aguardando unidade demandante" ou "aguardando órgão ou setor externo", vale o prazo da espera no lugar do alerta de inatividade.
- Suspenso ou sobrestado não gera alerta de inatividade; gera alerta quando o prazo de revisão vence.
- Valores editáveis (D12).

| ID | Requisito | Prioridade |
|---|---|---|
| RF-026 | Selecionar fluxo versionado conforme o tipo de demanda (F0 a F3). | Must [D01][D08] |
| RF-026A | Aplicar os estados de 5.4.2, exigindo motivo e prazo onde indicado. | Must [D10] |
| RF-026B | Aplicar a matriz de aprovação de 5.4.4. | Must [D09] |
| RF-026C | Gerar alertas de inatividade e escalonamento conforme 5.4.5. | Must [D11] |
| RF-027 | Criar tarefas sequenciais ou paralelas com dependências. | [REC] Must |
| RF-028 | Atribuir responsável principal e responsáveis por papel/disciplina. | Must |
| RF-029 | Calcular prazo em dias corridos ou úteis e registrar sua origem. | Must |
| RF-030 | Exigir pré-condições para transição. | Must |
| RF-031 | Exigir aprovação/alçada nas transições críticas. | Must |
| RF-032 | Pular, repetir, reabrir, suspender ou retomar etapa com motivo. | [ORI] Must |
| RF-033 | Registrar espera interna e externa separadamente. | [REC] MVP |
| RF-034 | Exibir linha do tempo completa do processo. | [ORI] MVP |
| RF-035 | Reatribuir trabalho com justificativa obrigatória e preservar atribuições anteriores. | [ORI] MVP |
| RF-036 | Permitir edição de fluxo somente por nova versão, sem alterar instâncias passadas. | [REC] MVP |

**Transições críticas:** conforme matriz 5.4.4 [D09]. A aprovação de medição segue D25 (seção M13) e a alteração contratual fica para a Fase 3.

**Aceite**

- Estado de espera, suspensão ou sobrestamento não é salvo sem motivo e prazo; o prazo vencido gera alerta.
- Usuário sem a alçada de 5.4.4 não vê a ação de transição crítica habilitada, e a API recusa a tentativa com auditoria.
- Processo de prioridade média sem movimentação por 10 dias úteis alerta o responsável; aos 15 dias úteis escalona à Chefia/Subchefia; visualização ou edição de observação não reinicia a contagem.
- Processo em espera externa não gera alerta de inatividade, mas gera alerta no vencimento do prazo da espera.

- Transição inválida retorna motivo claro e não altera o estado.
- Transição crítica registra aprovador, competência, data, decisão, comentário e documentos.
- Etapa pulada ou repetida exige motivo e fica visível na linha do tempo.
- Atividades paralelas podem avançar de forma independente, mas o marco dependente aguarda todas as condições configuradas.
- Reatribuição exige justificativa antes da confirmação, notifica novo e antigo responsáveis e registra autor, responsável anterior, novo responsável, escopo, data/hora, motivo e aprovador quando exigido.
- Alterar um modelo não modifica processos iniciados, salvo migração explicitamente homologada.

### M05 — Projetos e entregas técnicas

**Objetivo:** coordenar disciplinas e controlar produtos técnicos.

| ID | Requisito |
|---|---|
| RF-037 | Cadastrar programa de necessidades, estudo, anteprojeto, projeto e entrega por disciplina. |
| RF-038 | Associar autor, responsável técnico, revisor, aprovador e ART/RRT/TRT. |
| RF-039 | Controlar percentuais ou marcos de avanço por entrega. |
| RF-040 | Registrar dependências entre arquitetura e projetos complementares. |
| RF-041 | Registrar conflito de compatibilização, responsável e resolução. |
| RF-042 | Consolidar pacote técnico final somente com entregas aprovadas. |
| RF-043 | Permitir revisão decorrente de mudança de escopo e medir retrabalho. |

**Aceite**

- O sistema não marca compatibilização como concluída enquanto houver conflito bloqueador aberto.
- Entrega identifica disciplina, versão vigente, responsável e situação.
- Mudança de escopo registra origem, aprovação e entregas impactadas.
- Pacote final lista exatamente as versões vigentes aprovadas.

### M06 — Gestão documental

**Objetivo:** armazenar ou referenciar documentos com integridade, versão, metadados e acesso controlado.

| ID | Requisito | Prioridade |
|---|---|---|
| RF-044 | Upload individual e em lote com barra de progresso, enviado diretamente do navegador ao armazenamento de arquivos (D29); envio retomável para arquivos acima de 100 MB. | Must [D17][D29] |
| RF-045 | Validar extensão, MIME, assinatura mágica, tamanho e malware. | Must |
| RF-046 | Gerar nome padronizado a partir dos metadados (tipo, número do processo, revisão, data) e preservar o nome original consultável; antes da aceitação, usar o protocolo; após, exibir o número DPE sem alterar o arquivo armazenado nem o histórico; não bloquear por nome. | [ORI][D16] Must |
| RF-046A | Aplicar limites por arquivo e por lote de M06.1, editáveis (D12); ao exceder, informar qual limite foi ultrapassado e não aceitar parte do lote silenciosamente; alertar Chefia e administrador quando o processo passar de 20 GB. | [D17] Must |
| RF-047 | Classificar documento por tipo, processo, fase, disciplina, contrato e nível de acesso. | Must |
| RF-048 | Manter versões imutáveis e destacar a vigente. | Should |
| RF-049 | Submeter documentos críticos a revisão e aprovação. | Should |
| RF-050 | Registrar hash, autor, data, origem e cadeia de versões. | [REC] MVP |
| RF-051 | Pré-visualizar PDF e imagens no navegador; CAD/BIM (DWG, DXF, RVT, IFC etc.) apenas armazenados, versionados e baixados. Comparar versões mostrando metadados lado a lado (autor, data, motivo, tamanho) e, para PDF e imagens, o conteúdo lado a lado. Anexar PDF da prancha junto do CAD é recomendado, não obrigatório. | [ORI][D19] Entrega 1 |
| RF-051A | Avaliar visualizador de IFC/DWG, com análise de licença e custo. | [D19] Fase 2/3 |
| RF-052 | Monitorar validade e renovação. | [ORI] Should |
| RF-053 | Validar assinatura digital automaticamente e assinar documentos na plataforma por serviço homologado. | [ORI][D18] Fase 3 |
| RF-053A | Marcar documento como assinado, informar link/número SEI quando existir e registrar conferência manual no validador oficial do ITI (quem conferiu, quando e resultado informado); sinalizar no checklist final documento crítico sem conferência. | [D18] Entrega 1 |
| RF-054 | Montar pacote de documentos para juntada manual no SEI, sem depender de API. | [REC] MVP |
| RF-055 | Registrar download, exportação, compartilhamento e validação. | [ORI] MVP |

#### M06.1 Limites iniciais de arquivo [D17] (valores sugeridos no workshop, adotados como configuração inicial)

| Classe | Limite por arquivo |
|---|---:|
| Documentos, PDF, planilhas | 50 MB |
| Imagens | 25 MB |
| CAD e georreferenciados | 200 MB |
| BIM e 3D | 500 MB |
| Vídeos e compactados | 1 GB |
| XML, JSON, TXT | 25 MB |
| Lote | até 20 arquivos e 2 GB por operação |
| Processo | sem limite rígido; alerta acima de 20 GB |

Valores confirmados por teste de capacidade antes da produção.

**Regras**

- Assinatura dos documentos permanece no SEI ou na ferramenta atual no MVP; a plataforma não assina [D18].
- Documentos com classificação formal de sigilo não são armazenados [D26].
- Arquivo executável será bloqueado.
- Arquivo identificado como malicioso ficará em quarentena e não será disponibilizado.
- Nova versão não sobrescreve bytes da anterior.
- Restauração cria nova versão referenciando a anterior; não apaga eventos intermediários.
- Links de acesso externo devem ser temporários, revogáveis e limitados ao destinatário quando possível.
- A comparação automática só será prometida para formatos tecnicamente suportados.

**Aceite**

- Arquivo com extensão divergente do MIME é bloqueado e auditado.
- Usuário sem permissão não acessa arquivo por URL direta.
- A versão vigente é única por documento lógico.
- Aprovação rejeitada não torna o arquivo vigente.
- Download em lote respeita classificação e registra quem exportou quais itens.
- Documento vencido aparece no painel e dispara alertas conforme regra.
- Arquivo de 120 MB interrompido no meio do envio continua do ponto em que parou quando a conexão volta.
- Lote com um arquivo acima do limite é recusado por inteiro, com indicação do arquivo e do limite ultrapassado.
- O nome exibido segue o padrão `TIPO_NUMERO_REVNN_AAAA-MM-DD.ext`, e o nome original aparece nos detalhes do documento.
- Checklist final lista documentos críticos marcados como assinados sem conferência registrada.

### M07 — Comunicação, despachos e pendências

| ID | Requisito |
|---|---|
| RF-056 | Criar mensagem, despacho, solicitação ou encaminhamento vinculado. |
| RF-057 | Definir destinatário, prioridade, prazo, ciência e resposta esperada. |
| RF-058 | Aceitar, responder, devolver, redistribuir ou concluir conforme permissão. |
| RF-059 | Abrir pendência estruturada a partir da comunicação. |
| RF-060 | Identificar se a comunicação é operacional ou ato para o processo oficial. |
| RF-061 | Preservar conversas e anexos no histórico. |
| RF-061A | Relatar comunicações pendentes, respondidas, vencidas e concluídas por setor, responsável, prazo e prioridade. |

**Aceite**

- Comunicação com prazo vencido fica visível ao destinatário e ao escalonamento configurado.
- Ciência registra usuário e data/hora, mas não equivale a aprovação.
- Mensagem concluída não pode ser apagada; correção é feita por adendo.
- O relatório de comunicações permite filtrar por situação, destinatário/setor, processo, prioridade e vencimento, abrir o registro de origem e exportar somente campos autorizados.
- Conteúdo restrito não é incluído em notificação externa além do mínimo necessário.

### M08 — Checklists e formulários dinâmicos

| ID | Requisito | Prioridade |
|---|---|---|
| RF-062 | Criar modelos por finalidade, tipo de demanda e vigência. | Should |
| RF-063 | Versionar e publicar modelos; inativar em vez de excluir. | [REC] Should |
| RF-064 | Suportar texto, número, data, seleção, sim/não/não se aplica, assinatura e anexo. | [REC] Should |
| RF-065 | Salvar preenchimento parcial. | [ORI] Should |
| RF-066 | Exigir evidência por item quando configurado. | [ORI] Should |
| RF-067 | Criar pendência/NC para item não conforme. | [ORI] Should |
| RF-068 | Gerar relatório consolidado. | [ORI] Should |

**Aceite**

- Checklist iniciado conserva a versão do modelo utilizada.
- “Não se aplica” exige justificativa quando configurado.
- Item bloqueador não conforme impede a transição dependente.
- Rascunho salvo offline reaparece após reinício controlado do aplicativo.
- Modelo publicado e usado não pode ser apagado.

### M09 — Vistorias, fiscalização e operação de campo

| ID | Requisito | Prioridade |
|---|---|---|
| RF-069 | Agendar vistoria com equipe, local, objetivo e checklist. | Should |
| RF-070 | Registrar início/fim, participantes, condições e observações. | Should |
| RF-071 | Capturar foto/vídeo com data e hora do aparelho (não editáveis), coordenada, precisão e azimute; obter endereço e cidade pela coordenada com internet ou usar o endereço cadastrado da obra offline até sincronizar. | [ORI][D21] Entrega 2 |
| RF-071A | Aceitar foto sem GPS, com precisão pior que 50 m ou sem azimute mediante motivo informado e confirmação manual do local (mapa ou endereço da vistoria); marcar a exceção no relatório. Limite de 50 m editável (D12). | [D21] Entrega 2 |
| RF-072 | Preservar a foto original sem alteração; calcular hash na captura e conferir no servidor; anotações, setas, recortes ou marca d'água geram cópia derivada ligada à original; marcar como "importada" a foto escolhida da galeria. | [REC][D22] Entrega 2 |
| RF-073 | Preparar a vistoria antes de sair (baixar dados do processo, checklist e documentos de consulta) e criar offline **registros novos**: fotos, itens de checklist, NC, observações e medição preliminar. | [ORI][D34] Entrega 2 |
| RF-074 | Enviar registros novos automaticamente ao voltar a conexão, com identificador próprio e sem duplicar em reenvio. | [REC][D23][D34] Entrega 2 |
| RF-074A | Cifrar obrigatoriamente os dados locais; desabilitar o modo offline em dispositivo que não ofereça o controle homologado. | [REC] Entrega 2 |
| RF-074B | Exigir conexão após **7 dias** sem sincronizar (editável, D12): o fiscal continua vendo o que registrou, mas precisa autenticar com conexão para criar registros e enviar pendentes; registros não enviados nunca são apagados automaticamente; documentos de consulta deixam de ficar disponíveis offline. Avisar o fiscal quando houver pendências há mais de 24 h. | [D20] Entrega 2 |
| RF-074C | Bloquear aparelho perdido ou roubado pela Chefia ou administrador, tornando ilegíveis os dados locais; registros não sincronizados se perdem. | [D20] Entrega 2 |
| RF-074D | Permitir edição offline de registro existente: aplicar se o registro não mudou no servidor; se mudou, enviar à fila "conflitos de sincronização" com as duas versões lado a lado para o autor escolher ou combinar; sem resolução em 2 dias úteis, avisar Chefia/Subchefia, que pode decidir. Registros aprovados, encerrados ou assinados não aceitam edição offline. | [D23][D34] Fase 2 |
| RF-075 | Gerar relatório padronizado editável e PDF. | [ORI] Should |
| RF-076 | Registrar medição preliminar em campo. | Could |

**Exceção de localização [D21]**

GPS ou bússola indisponível não causam perda do trabalho. O fiscal informa o motivo e confirma o local manualmente; a precisão fica gravada com a foto e a exceção aparece destacada no relatório, com o motivo.

**Valor probatório [VAL][D22]**

A plataforma garante a integridade técnica (original preservado e hash conferido). O valor jurídico das fotos como prova depende de avaliação do jurídico da PMRO.

**Aceite**

- O usuário identifica claramente se um registro está local, sincronizando, sincronizado ou com conflito.
- Reenvio após falha não duplica foto, vistoria, item ou medição; o mesmo identificador de origem enviado duas vezes resulta em um único registro.
- O original da evidência não é alterado por anotação posterior.
- Dados offline são sempre cifrados com chave protegida pelo mecanismo homologado; se esse requisito não puder ser atendido, o sistema bloqueia a ativação offline no dispositivo.
- No 8º dia sem sincronizar, o aplicativo impede novos registros até nova autenticação com conexão, mantém visíveis os registros do fiscal e não apaga nenhum registro pendente.
- Bloqueio do usuário, logout remoto ou marcação de dispositivo perdido revogam a credencial local na próxima comunicação; nenhum novo acesso offline é permitido depois da revogação.
- Foto com hash divergente no servidor é rejeitada e o fiscal é avisado; foto da galeria aparece com o selo "importada".
- No MVP, não existe edição offline de registro já sincronizado; a opção fica indisponível sem conexão.
- O relatório de fiscalização indica quando a imagem exibida é uma cópia anotada e permite abrir a original.
- Excluir uma foto já sincronizada é exclusão lógica, com motivo obrigatório e registro em auditoria; a original continua preservada para quem tem acesso à auditoria [D22].
- Registro aprovado, encerrado ou assinado só pode ser alterado por nova versão ou adendo, nunca por edição direta, online ou offline [D23].
- Após confirmação íntegra da sincronização, dados locais transitórios são eliminados; cache indispensável segue retenção mínima aprovada.
- Relatório inclui checklist, observações, evidências e metadados; assinaturas somente são incluídas quando o fluxo homologado as exigir.

### M10 — Não conformidades

| ID | Requisito |
|---|---|
| RF-077 | Registrar NC com origem, descrição, criticidade, localização e evidência. |
| RF-078 | Designar responsável e prazo de correção. |
| RF-079 | Notificar contratada/responsável e registrar ciência. |
| RF-080 | Receber plano/resposta e evidência de correção. |
| RF-081 | Exigir verificação do fiscal antes do encerramento. |
| RF-082 | Reabrir NC com motivo e manter ciclos anteriores. |
| RF-083 | Escalonar NC crítica ou vencida. |

**Aceite**

- O autor da resposta não encerra unilateralmente a NC, salvo regra de alçada específica.
- Encerramento exige conclusão da verificação e evidência ou justificativa formal.
- Alterar criticidade registra antes/depois e motivo.
- NC vencida continua aparecendo até regularização, cancelamento autorizado ou nova decisão de prazo.

### M11 — Licitação

| ID | Requisito |
|---|---|
| RF-084 | Aplicar checklist de prontidão para licitação/dispensa. |
| RF-085 | Consolidar pacote técnico com versões vigentes. |
| RF-086 | Registrar envio, modalidade, critério, valor estimado, setor e datas. |
| RF-087 | Controlar diligências, pedidos de esclarecimento e respostas técnicas. |
| RF-088 | Registrar análise técnica de proposta sem substituir decisão do certame. |
| RF-089 | Registrar resultado, vencedor, valor e vínculo com contrato. |
| RF-090 | Importar dados de plataforma externa quando integração for aprovada. |

**Aceite**

- Envio é bloqueado se documento obrigatório estiver ausente, vencido ou não aprovado, salvo exceção autorizada e auditada.
- Resposta a diligência identifica prazo, responsável, versão documental e despacho correspondente.
- Alteração posterior do pacote não modifica silenciosamente o conjunto enviado; gera novo pacote/reenvio.

### M12 — Contratos, garantias e alterações

| ID | Requisito |
|---|---|
| RF-090A | **[D24] Entrega 2 — Contrato mínimo:** número, empresa e CNPJ, objeto, valor, vigência, data da OS, prazo de execução, fiscal e gestor designados, periodicidade de fiscalização e de medição. |
| RF-090B | **[D24] Entrega 2 — Alertas do item 12.2 do workshop:** vigência a vencer, fiscalização agendada ou atrasada, data prevista de medição e de pagamento. |
| RF-090C | **[D41] Entrega 3 — Portal da contratada:** ver contrato mínimo, OS, pendências e NC; enviar documentos, respostas e evidências de correção; sem aprovar, encerrar NC, alterar valores ou excluir documentos da Administração. |
| RF-091 | Cadastrar/importar contrato completo: empresa, objeto, valores, vigência, execução e fonte. (Fase 3; o MVP usa RF-090A.) |
| RF-092 | Registrar fiscal, gestor e vigência da designação. (Entrega 2) |
| RF-093 | Controlar ordem de serviço e prazo de início. (Entrega 2) |
| RF-094 | Monitorar garantias, apólices, certidões e licenças. (Validade de documentos no MVP por RF-052; controle contratual completo na Fase 3.) |
| RF-095 | Registrar aditivo, apostilamento, reajuste e reequilíbrio por ciclo de solicitação, análise, decisão e formalização. |
| RF-096 | Atualizar valor/prazo somente após formalização autorizada. |
| RF-097 | Controlar paralisação, suspensão e retomada. |
| RF-098 | Registrar ocorrências, notificações e referências a processo sancionatório. |
| RF-099 | Controlar recebimentos provisório/definitivo e garantias pós-entrega. |
| RF-100 | Encerrar contrato com checklist e pendências resolvidas ou formalmente ressalvadas. |

**Aceite**

- Contrato sem gestor/fiscal válido aparece como risco e não permite ato reservado a esse papel.
- Instrumento ainda em análise não altera saldo, vigência ou cronograma-base.
- Suspensão congela apenas prazos configurados como suspensíveis e registra base/decisão.
- Recebimento definitivo não ocorre sem recebimento provisório, correções e documentos exigidos, salvo fluxo excepcional aprovado.
- Encerramento preserva acesso de auditoria e revoga acesso operacional da contratada conforme política.

### M13 — Cronograma físico-financeiro, medições e pagamentos

| ID | Requisito | Prioridade |
|---|---|---|
| RF-100A | **Medição simplificada no MVP:** fiscal registra período, percentual físico executado por etapa e situação (em análise, aprovada, devolvida, paga) e anexa boletim e planilha de medição elaborados fora da plataforma. | [D24] Entrega 2 |
| RF-100B | **Segregação:** (1) fiscal registra, confere e atesta; (2) gestor do contrato aprova ou devolve com motivo; (3) situação "paga" registrada pelo gestor ou auxiliar autorizado com a referência do pagamento (SEI/sistema financeiro, ex.: nº da ordem bancária); (4) a mesma pessoa não atesta e aprova a mesma medição; (5) se fiscal e gestor forem a mesma pessoa, a aprovação passa à Chefia/Subchefia. | [D25][VAL] Entrega 2 |
| RF-101 | Cadastrar/importar planilha orçamentária e cronograma-base. | Should — Fase 3 [D24] |
| RF-102 | Versionar linha de base e registrar alteração formal. | [REC] Should |
| RF-103 | Registrar medição por período, item, quantidade e valor. | Could original — Fase 3 [D24] |
| RF-104 | Calcular acumulado, saldo por item, saldo contratual e avanço. | Could — Fase 3 [D24] |
| RF-105 | Comparar planejado e realizado com desvios. | Should — Fase 3 [D24] |
| RF-106 | Aplicar glosa, retenção e ajuste conforme regras homologadas. | [VAL] Fase 3 [D24] |
| RF-107 | Medição por item segue a mesma segregação de RF-100B: fiscal registra e atesta (com glosas/ajustes); gestor aprova ou devolve. | [D25] Fase 3 |
| RF-108 | Bloquear excesso sem instrumento formal vigente. | [ORI] Fase 3 [D24] |
| RF-109 | Vincular nota fiscal, liquidação e pagamento por referência ou integração. | [ORI][VAL] Fase 3 [D24] (no MVP, apenas a referência do pagamento de RF-100B) |
| RF-110 | Gerar boletim e memória de medição. | Could |

[D24] Os requisitos RF-101 a RF-110 entram na **Fase 3**, depois que as regras abaixo forem definidas. [VAL][D25] O fluxo de RF-100B deve ser confirmado com a área de contratos da PMRO antes da implantação.

**Aceite da medição simplificada (MVP)**

- A ação "aprovar" fica indisponível para quem atestou a mesma medição.
- Contrato com fiscal e gestor iguais encaminha a aprovação automaticamente à Chefia/Subchefia.
- A situação "paga" não é salva sem referência do pagamento.
- Devolução exige motivo e preserva os anexos e valores enviados.

**Regras a homologar antes do módulo completo (Fase 3)**

- precisão decimal e arredondamento;
- quantidade contratada e tolerâncias;
- reajuste, reequilíbrio e data-base;
- retenções, tributos, glosa e estorno;
- medição de serviço extraordinário;
- papéis e alçadas;
- precedência do ERP para pagamento;
- tratamento de contrato suspenso ou encerrado.

**Aceite**

- Soma medida por item não excede quantidade vigente, salvo exceção respaldada por instrumento formal.
- Reprovação devolve a medição sem apagar valores enviados.
- Aprovação registra participantes e decisões de cada etapa.
- Dashboard reconcilia valor contratado atualizado, medido, glosado, pago e saldo conforme fórmulas aprovadas.
- Informação de pagamento importada não pode ser editada localmente quando o ERP for a fonte oficial.

### M14 — Relatórios, dashboards e mapa

| ID | Requisito | Prioridade |
|---|---|---|
| RF-111 | Dashboard por perfil com filtros e período. | Should |
| RF-112 | Painel de processos por fase, estado, prioridade e responsável. | Should |
| RF-113 | Painel de prazos, inatividade, pendências e gargalos. | Should |
| RF-114 | Painel de carga por profissional: tarefas abertas por tipo, disciplina e prioridade; prazos vencidos e a vencer; espera externa separada do trabalho interno; carga ponderada pelo porte (RF-015A). Chefia e Subchefia veem toda a equipe; cada profissional vê a própria carga. | [ORI][D36] Entrega 1 |
| RF-114A | **Ranking** opcional, não exibido por padrão, acessível só a Chefia e Subchefia: entregas concluídas ponderadas pelo porte e percentual no prazo, descontando espera externa; comparação apenas dentro da mesma disciplina e no período escolhido; cada consulta registrada em auditoria. | [D36] Entrega 1 |
| RF-114B | Exibir os seis indicadores do primeiro ciclo (M14.1) com gráficos interativos (barras, linhas, áreas, rosca), tooltips, legendas interativas, comparativo entre períodos e drill-down; cada gráfico tem alternativa em tabela. | [D43][D45] Entrega 1 |
| RF-114C | Exibir fluxograma do fluxo do processo com a fase atual, fases concluídas, dispensadas e repetidas. | [D45] Entrega 3 |
| RF-115 | Painel de projetos e entregas por disciplina. | [REC] Fase 2 |
| RF-116 | Painel de contratos, vigências, garantias e riscos. | Should |
| RF-117 | Painel físico-financeiro e de medições. | Entrega 2: situação das medições simplificadas; Fase 3: físico-financeiro completo [D24] |
| RF-118 | Mapa georreferenciado de unidades, obras e vistorias. | Could |
| RF-119 | Relatórios exportáveis respeitando autorização. | [ORI] MVP |
| RF-120 | Agendar relatório e entrega segura. | [ORI] Fase 3 |
| RF-121 | Manter dicionário de indicador, fórmula, fonte, dono e atualização. | [REC] MVP |
| RF-121A | Relatar obras paralisadas, suspensas ou atrasadas, com motivo, início, impacto, providências e responsável. | [ORI] Should |
| RF-121B | Relatar contratos por empresa, incluindo valores, execução, ocorrências, notificações e sanções autorizadas. | [ORI] Should |
| RF-121C | Relatar aditivos, apostilamentos, reajustes e reequilíbrios com valores, prazos, justificativas e situação. | [ORI] Should |
| RF-121D | Permitir ao usuário autorizado configurar relatório personalizado selecionando campos permitidos, filtros, agrupamentos, gráfico/tabela e formato. | [ORI][VAL] Fase 3 |

#### M14.1 Indicadores do primeiro ciclo [D43]

| Indicador | O que mostra |
|---|---|
| Processos ativos por fase e prioridade | Onde o trabalho está concentrado |
| Processos parados além do limite (5.4.5) | Gargalos e esquecimentos |
| Prazos vencidos e a vencer | Risco imediato |
| Carga por profissional (RF-114) | Equilíbrio da equipe |
| Tempo médio por fase, separando espera externa | Onde o processo demora e por quê |
| Contratos, garantias e documentos a vencer | Alertas do item 12.2 do workshop |

Nos primeiros 3 meses de produção, apenas medição, sem meta. Ao fim, a Chefia aprova metas com base nos números reais. Os demais indicadores da tabela abaixo entram depois, conforme o uso.

#### M14.2 Catálogo completo de indicadores

| Indicador | Fórmula resumida | Observação |
|---|---|---|
| Estoque ativo | Processos não encerrados/cancelados na data | Por fase e prioridade |
| Entrada mensal | Processos abertos no período | Separar demanda e processo efetivado |
| Vazão | Processos encerrados no período | Não usar isoladamente como produtividade |
| Lead time | Encerramento − abertura | Mostrar mediana e percentis |
| Tempo ativo | Soma dos períodos em execução interna | Exclui esperas configuradas |
| Tempo em espera externa | Soma dos estados de espera externa | Por órgão/motivo |
| Aging | Data atual − última movimentação válida | Faixas parametrizadas |
| Cumprimento de prazo | Itens concluídos no prazo / concluídos | Por tipo e prioridade |
| Retrabalho | Entregas reabertas/revisadas por correção | Separar mudança de escopo |
| Carga da equipe | Atribuições ponderadas em aberto | Peso precisa ser homologado |
| Execução física | Realizado acumulado / base vigente | Conforme cronograma aprovado |
| Execução financeira | Medido ou pago / contrato atualizado | Exibir ambos separadamente |
| Desvio de prazo | Realizado planejado − realizado efetivo | Por marco/contrato |
| NC vencida | NC aberta além do prazo | Por criticidade e empresa |
| Documentos vencendo | Documentos dentro da janela de alerta | Por responsável |

**Aceite**

- Todo indicador exibe data de atualização, filtros e definição acessível.
- Drill-down apresenta registros que compõem o número.
- Usuários distintos podem obter totais diferentes quando suas permissões diferem, sem inferir dados restritos.
- Exportação usa os mesmos filtros e permissões e recebe identificação do emissor e data.
- Obras paralisadas/suspensas/atrasadas podem ser filtradas por período, unidade, empresa, motivo, fiscal e criticidade; cada linha abre o contrato/obra de origem.
- Relatório por empresa consolida somente contratos autorizados e separa valor contratado, atualizado, medido e pago.
- Relatório de alterações contratuais separa solicitado, em análise, aprovado e formalizado; somente o formalizado compõe a base vigente.
- Construtor de relatório lista apenas campos autorizados; a definição salva registra dono, escopo, filtros e versão, e a execução reaplica autorização atual.
- Tempos de espera não são somados ao tempo ativo.

### M15 — Notificações, alertas e automações

| ID | Requisito |
|---|---|
| RF-122 | Central interna de notificações com lida, ciência e arquivada; recebe todas as notificações. [D35] Entrega 1 |
| RF-123 | E-mail para eventos urgentes e resumo diário dos não urgentes. [D35] Entrega 1 |
| RF-123A | Aviso no celular pelo aplicativo instalável (Web Push, sem custo por mensagem) para eventos urgentes: prioridade crítica, prazo vencido, nova atribuição, NC crítica. No iPhone, exige o app na tela inicial. [D35] Entrega 1 |
| RF-123B | Telegram como canal adicional: vinculação opcional feita pelo próprio usuário dentro da plataforma autenticada; apenas conversa privada, sem grupos; o canal só avisa e abre a plataforma, sem registrar aprovação, ciência ou resposta. [D35][VAL] Entrega 3 |
| RF-123C | Aviso no celular, e-mail e Telegram exibem apenas número do processo e tipo do evento, sem título, valores ou dados pessoais. [D35][D26] |
| RF-124 | Disparar eventos de atribuição, transição, prazo, documento, vistoria, NC, medição, contrato e diligência. |
| RF-125 | Aplicar janelas de antecedência e escalonamento parametrizados. |
| RF-126 | Consolidar alertas repetitivos em resumo quando apropriado. |
| RF-127 | Registrar tentativa, entrega, falha e reprocessamento. |
| RF-128 | Permitir preferências pessoais somente para alertas não obrigatórios. |

**Aceite**

- Evento transacional produz no máximo uma notificação lógica por destinatário e canal, mesmo com reprocessamento.
- Falha de e-mail não desfaz a operação principal e fica disponível para reenvio.
- Notificação não revela título, valor ou documento sensível a destinatário sem acesso atual.
- Alerta obrigatório não pode ser desativado pelo usuário, apenas pela política autorizada.
- Mudança de prazo recalcula alertas futuros e cancela os obsoletos.
- Mensagem de e-mail, aviso no celular ou Telegram contém somente número do processo, tipo do evento e link; o link exige login.
- Usuário sem Telegram vinculado recebe os mesmos alertas pelos outros canais; desvincular o Telegram interrompe os envios na hora.
- Itens não urgentes de um dia chegam em um único e-mail de resumo.

### M16 — Auditoria, histórico e lições aprendidas

| ID | Requisito |
|---|---|
| RF-129 | Registrar eventos de criação, alteração, decisão, acesso sensível, exportação e permissão. |
| RF-130 | Armazenar autor, data/hora, sessão, objeto, ação, antes/depois e motivo aplicável. |
| RF-131 | Proteger logs contra alteração por usuários operacionais e administradores comuns. |
| RF-132 | Exibir histórico simplificado e trilha detalhada conforme perfil. |
| RF-133 | Correlacionar eventos de integração e reprocessamento. |
| RF-134 | Registrar lição com situação, o que aconteceu, causa, recomendação, tipo de demanda, disciplina e processo de origem. No encerramento, o responsável principal é convidado a registrar ou marcar "sem lições a registrar"; qualquer profissional da DPE registra durante o processo. [D44] Entrega 3 |
| RF-134A | Manter a lição em rascunho até revisão e publicação pela Chefia/Subchefia, com revisão delegável a profissional experiente da disciplina. [D44] Entrega 3 |
| RF-135 | Sugerir lições publicadas ao abrir processo do mesmo tipo ou unidade; herdar o nível de acesso do processo de origem; ocultar de usuários externos. [D44][D26] Entrega 3 |

**Aceite**

- Alteração auditável gera evento no mesmo compromisso transacional ou mecanismo confiável equivalente.
- Usuário não altera nem exclui o próprio evento.
- Visualização de documento classificado como sensível é registrada.
- Lição em rascunho não aparece na base publicada; publicação exige curadoria autorizada.
- Pesquisa de lições respeita sigilo dos processos de origem.
- A partir da implantação do módulo de lições (Entrega 3), o encerramento não é concluído sem registro de lição ou marcação "sem lições a registrar". Antes disso, o encerramento não exige esse passo.
- Usuário externo não encontra o módulo de lições nem por URL direta.

### M17 — Integrações e interoperabilidade

| ID | Requisito | Origem/prioridade |
|---|---|---|
| RF-136 | Registrar identificadores externos e links profundos quando permitidos. | [REC] MVP |
| RF-137 | Usar API autenticada, filas/reprocessamento e idempotência. | [REC] Entrega 1 (envio de notificações), Entrega 3 (Telegram), Fase 3 (demais integrações) |
| RF-138 | Manter log técnico, status e mensagem segura de erro. | [ORI][REC] mesmas entregas de RF-137 |
| RF-139 | Permitir importação/exportação CSV/XLSX/JSON com validação. | [ORI] Entrega 1 |
| RF-140 | Definir fonte de verdade, direção e frequência por integração. | [REC][VAL] Antes de cada integração |
| RF-141 | Integrar ao SEI/protocolo quando autorizado. | [ORI][D02] Fase 3 |
| RF-142 | Integrar a licitação, contratos, ERP, NFS-e, assinatura e transparência em fases. | [ORI] Fase 3/4 |

**Fonte oficial [D02].** A plataforma é a fonte oficial da operação técnica (tarefas, fases, responsáveis, checklists, vistorias, fotos, NC, indicadores). O SEI é a fonte oficial dos processos administrativos, despachos formais, documentos assinados e atos com tramitação institucional. A plataforma guarda número SEI, links e cópias controladas. Integração automática com o SEI é evolução, não requisito do MVP.

**Contrato mínimo de integração**

Para cada integração: dono, finalidade, dados, base/autorização, fonte oficial, direção, frequência, autenticação, limites, retentativa, idempotência, conciliação, observabilidade, SLA e resposta a indisponibilidade.

**Aceite**

- Identificador externo informa sistema, tipo, valor, vínculo local e data; link profundo só é exibido a usuário autorizado e usa domínio permitido.
- Reprocessar a mesma mensagem não duplica entidade ou evento.
- Falha parcial não é marcada como sincronização concluída.
- Usuário autorizado consegue ver pendências de integração sem expor segredo técnico.
- Importação rejeita arquivo fora do esquema, produz relatório por linha e não confirma lote parcialmente inválido sem regra explícita; exportação respeita filtros e autorização.
- Antes de ativar uma integração, o contrato aprovado identifica fonte oficial, direção, frequência, autenticação, responsável, SLA e comportamento de falha.
- Integração com SEI/protocolo é homologada com cenário de criação/vínculo, consulta, envio/recebimento permitido, indisponibilidade, duplicidade e conciliação.
- Cada adaptador de licitação, contrato, ERP, NFS-e, assinatura ou transparência possui aceite próprio e não é considerado entregue pela simples existência da infraestrutura genérica.
- Conciliação detecta divergência entre origem e destino e exige tratamento explícito.

## 6. Fluxos operacionais e jornadas

### 6.1 Jornada A — Nova demanda

1. Demandante vinculado à unidade (ou servidor da DPE) inicia formulário e seleciona tipo [D03].
2. Sistema apresenta campos/documentos condicionais; documentos recebem nome automático [D16].
3. Demandante salva rascunho (sem número) ou envia.
4. Sistema gera **protocolo temporário** e coloca a solicitação em "enviado para triagem" [D04, D10].
5. Demandante acompanha a situação autorizada, sem notas internas.

### 6.2 Jornada B — Triagem, prioridade e designação [D05–D07, D13–D15]

1. **Nível 1:** auxiliar administrativo confere cadastro, documentos, unidade e duplicidade. Pode devolver para complementação, com pendências e prazo.
2. **Nível 2:** técnico designado confirma competência, tipo, porte e requisitos técnicos; atua como responsável provisório.
3. Triagem registra a **prioridade proposta** e fundamentos; em risco imediato, a Chefia aplica **crítica provisória**.
4. **Nível 3:** Chefia ou Subchefia designa o responsável principal e aceita a demanda. O sistema gera o **número DPE**, seleciona o fluxo (F0–F3) e cria tarefas iniciais, prazos e notificações.
5. CPOF homologa ou altera a prioridade; a crítica provisória deve ser ratificada em 2 dias úteis, sem rebaixamento automático em caso de silêncio.
6. Processo entra na fila ordenada (RF-021D) e na primeira fase técnica; revisões de prioridade são solicitadas conforme RF-021E.

### 6.3 Jornada C — Projeto multidisciplinar

1. Responsável define programa e entregas necessárias.
2. Arquitetura elabora e submete versão.
3. Revisor devolve ou aprova.
4. Com a arquitetura aprovada, disciplinas complementares trabalham em paralelo.
5. Compatibilização registra conflitos e ciclos de correção.
6. Orçamento e documentos técnicos avançam quando dependências mínimas são atendidas.
7. Checklist final valida pacote.
8. Chefia aprova envio para licitação.

### 6.4 Jornada D — Vistoria offline

1. Fiscal abre a agenda e **prepara a vistoria** com conexão: o celular baixa dados do processo, checklist e documentos de consulta [D34].
2. Em campo, inicia a vistoria e confirma o local.
3. Cria registros novos: checklist, observações, fotos com metadados e hash, NC e medição preliminar [D21, D22].
4. Sem rede, os registros ficam cifrados no aparelho; o app avisa quando há pendências há mais de 24 h e exige conexão após 7 dias [D20].
5. Com rede, os registros são enviados sozinhos, com identificador próprio, sem duplicar [D23].
6. Fiscal revisa e gera o relatório, que mostra as fotos com exceção de localização.
7. Relatório é submetido e anexado ao processo/obra.
8. **Fase 2:** edições offline de registros existentes que colidirem com o servidor vão para a fila de conflitos [D23].

### 6.5 Jornada E — Não conformidade

1. Fiscal cria NC durante checklist ou vistoria.
2. Define criticidade, responsável e prazo.
3. Sistema notifica e registra ciência.
4. Responsável apresenta resposta e evidências.
5. Fiscal verifica em documento ou nova vistoria.
6. Fiscal aceita, devolve ou mantém aberta.
7. Encerramento registra evidência e decisão.
8. Vencimento ou criticidade alta escalona à gestão.

### 6.6 Jornada F — Licitação e contrato

1. Equipe conclui pacote e checklist.
2. Chefia autoriza envio.
3. Sistema registra protocolo/integração e congela o pacote enviado.
4. Diligências retornam com prazo e responsável.
5. Resultado cria vínculo com empresa e contrato.
6. Contrato mínimo recebe gestor, fiscal, vigência, OS e periodicidades de fiscalização e medição [D24].
7. As periodicidades orientam as fiscalizações e medições simplificadas; garantia e cronograma-base entram na Fase 3.

### 6.7 Jornada G — Medição

**MVP [D24, D25]:**

1. Fiscal registra período, percentual físico por etapa e anexa boletim e planilha elaborados fora da plataforma.
2. Fiscal atesta.
3. Gestor do contrato aprova ou devolve com motivo (ou Chefia/Subchefia, se fiscal e gestor forem a mesma pessoa).
4. Gestor ou auxiliar autorizado marca "paga", com a referência do pagamento.

**Fase 3 (medição por item):**

1. Fiscal registra a medição com itens e evidências (a contratada pode enviar a proposta de medição pelo portal).
2. Sistema valida período, quantidade, saldo e documentos.
3. Fiscal confere, registra glosas/ajustes e atesta.
4. Gestor do contrato aprova ou devolve (Chefia/Subchefia se fiscal e gestor forem a mesma pessoa) [D25].
5. Aprovação gera boletim e referência para nota/pagamento.
6. ERP confirma liquidação/pagamento quando integrado.
7. Saldos e painéis são atualizados sem perder a versão submetida.

### 6.8 Jornada H — Encerramento

1. Conclusão da execução inicia recebimento provisório.
2. Pendências são registradas e acompanhadas.
3. Correções são verificadas.
4. Recebimento definitivo exige documentos finais e alçada.
5. Checklist confirma fechamento técnico, contratual e documental.
6. Sistema registra relatório conclusivo e lições aprendidas.
7. Acessos temporários são revogados.
8. Processo é encerrado, preservado e submetido à política de arquivo.

## 7. Regras de negócio consolidadas

| ID | Regra |
|---|---|
| RN-001 | Número DPE é único, sequencial no escopo definido e imutável. |
| RN-002 | Número SEI não substitui o identificador interno e pode ser obrigatório em fase configurada. |
| RN-003 | Cada processo usa uma versão identificável de fluxo. |
| RN-004 | Transição depende de pré-condições, permissão e alçada. |
| RN-005 | Pulo, repetição, suspensão, retomada, cancelamento e reabertura exigem motivo. |
| RN-006 | Prioridade alterada exige fundamento e mantém antes/depois. |
| RN-007 | Responsabilidade técnica é limitada à disciplina, vínculo e competência. |
| RN-008 | Documento histórico e versão usada em decisão não podem ser sobrescritos. |
| RN-009 | Exclusão comum é lógica; descarte definitivo segue temporalidade e autorização. |
| RN-010 | Item não conforme abre pendência ou NC segundo configuração. |
| RN-011 | A contratada não aprova ato da Administração. |
| RN-012 | Acesso externo é explícito, limitado, temporário e revogável. |
| RN-013 | Acesso direto por URL não contorna autorização. |
| RN-014 | Somente alteração contratual formalizada modifica base vigente. |
| RN-015 | Medição não excede quantidade ou saldo vigente sem fundamento formal. |
| RN-016 | Autor da submissão não deve ser o único aprovador quando houver segregação aplicável. |
| RN-017 | Ciência, revisão técnica, aprovação e assinatura são eventos distintos. |
| RN-018 | Espera externa suspende apenas métricas/prazos configurados; não apaga atraso anterior. |
| RN-019 | Dados importados de fonte oficial são somente leitura, salvo processo de correção definido. |
| RN-020 | Relatório e exportação respeitam autorização linha a linha e campo a campo. |
| RN-021 | Registro offline usa identificador único de origem para impedir duplicidade. |
| RN-022 | Foto original é preservada; derivação ou anotação mantém vínculo e hash. |
| RN-023 | Encerramento não elimina pendências; exige resolução ou ressalva formal autorizada. |
| RN-024 | Mudança em catálogo/modelo não altera silenciosamente fatos passados. |
| RN-025 | Toda exceção deve indicar regra excepcionada, autorizador, motivo e validade. |
| RN-026 | Rascunho não tem número; envio gera protocolo; número DPE só na aceitação [D04]. |
| RN-027 | Demandante não define prioridade; DPE propõe e CPOF homologa; crítica provisória pela Chefia, ratificação em 2 dias úteis, sem rebaixamento automático [D05, D06]. |
| RN-028 | Demanda só é aceita com responsável principal designado; tarefa técnica só inicia com responsável [D13]. |
| RN-029 | Revisão de prioridade pendente nunca rebaixa automaticamente [D15]. |
| RN-030 | Parâmetro alterado não afeta prazo em curso nem processo iniciado em versão anterior, salvo migração aprovada [D12]. |
| RN-031 | Estados de espera, suspensão e sobrestamento exigem motivo e prazo [D10]. |
| RN-032 | Registro offline pendente nunca é apagado automaticamente, exceto no bloqueio de aparelho perdido [D20]. |
| RN-033 | Foto original não é alterada; anotação gera cópia derivada; foto da galeria é marcada "importada" [D22]. |
| RN-034 | Registro aprovado, encerrado ou assinado não aceita edição offline [D23]. |
| RN-035 | A mesma pessoa não atesta e aprova a mesma medição [D25]. |
| RN-036 | Documento com classificação formal de sigilo não é armazenado na plataforma no MVP [D26]. |
| RN-037 | Nenhuma eliminação definitiva antes da aprovação da Tabela de Temporalidade [D27]. |
| RN-038 | Nenhum dado real entra em ambiente de plano gratuito [D31]. |
| RN-039 | Acesso externo exige patrocinador, validade máxima de 12 meses e escopo explícito [D42]. |
| RN-040 | Notificações fora da plataforma não contêm título, valores ou dados pessoais [D35]. |
| RN-041 | Ranking de profissionais só é visível à Chefia/Subchefia e compara apenas a mesma disciplina [D36]. |
| RN-042 | Lição aprendida só é publicada após revisão e herda o nível de acesso do processo de origem [D44]. |

## 8. Modelo de dados conceitual

### 8.1 Entidades centrais

| Domínio | Entidades |
|---|---|
| Organização | Pessoa, Usuário, Perfil, Permissão, Unidade, Lotação, Delegação, PatrocínioExterno, ConviteExterno, FatorAutenticação, DispositivoAutorizado |
| Demanda | Solicitação, Protocolo, Processo, TipoDemanda, Porte, Prioridade (proposta, homologada, provisória), RevisãoPrioridade, Classificação, RelacionamentoProcesso |
| Parametrização | Parâmetro, VersãoParâmetro (valor, vigência, aprovador, motivo) |
| Local | Município, Endereço, Imóvel, UnidadeBeneficiada, Coordenada |
| Fluxo | ModeloFluxo, VersãoFluxo, Fase, Transição, InstânciaFase, Tarefa, Dependência, Prazo |
| Projeto | Projeto, Disciplina, Entrega, Compatibilização, Conflito, ResponsabilidadeTécnica |
| Documento | DocumentoLógico, VersãoDocumento, Arquivo, TipoDocumental, Aprovação, Assinatura, Validade |
| Comunicação | Comunicação, Destinatário, Ciência, Resposta, Pendência, Encaminhamento |
| Campo | Vistoria, Participante, ChecklistAplicado, RespostaItem, Evidência (original, derivada, hash, origem câmera/galeria), Localização (precisão, exceção, motivo), PacoteOffline, ConflitoSincronização (Fase 2) |
| Qualidade | NãoConformidade, PlanoCorreção, Verificação, CicloReabertura |
| Licitação | Licitação, PacoteEnvio, Diligência, Proposta, Resultado |
| Contrato | Contrato, Empresa, Designação, OrdemServiço, Garantia, AlteraçãoContratual, Ocorrência |
| Planejamento | PlanilhaOrçamentária, ItemOrçamentário, Cronograma, LinhaBase, Marco |
| Medição | Medição, ItemMedição, Glosa, Retenção, NotaFiscal, ReferênciaPagamento |
| Recebimento | Recebimento, PendênciaRecebimento, GarantiaPósObra |
| Conhecimento | LiçãoAprendida, Tag, AprovaçãoLição |
| Plataforma | Notificação, EntregaNotificação (canal: painel, e-mail, push, Telegram), InscriçãoPush, VínculoTelegram, Preferência, EventoAuditoria, ConsultaRanking, Integração, MensagemIntegração |
| Arquivo e guarda | ClasseDocumental, TermoEliminação, ExecuçãoBackup, TesteRestauração |

### 8.2 Relacionamentos principais

- Unidade possui imóveis e origina/recebe processos.
- Solicitação aceita gera um Processo.
- Processo referencia um tipo e uma versão de fluxo.
- Processo possui várias instâncias de fase, tarefas, responsáveis, documentos e comunicações.
- Processo pode relacionar-se a outros processos com tipo de relação e justificativa.
- Projeto pertence a processo e possui entregas por disciplina.
- Documento lógico possui uma ou mais versões imutáveis e uma versão vigente.
- Licitação referencia um pacote documental congelado e pode resultar em contrato.
- Contrato pertence a processo/obra e possui designações, alterações, cronogramas e medições.
- Vistoria pertence a processo, obra ou contrato e pode gerar NC.
- Medição referencia itens da linha de base vigente e documentos comprobatórios.
- Evento de auditoria referencia ator, ação, objeto e correlação.

### 8.3 Requisitos de dados

1. Chaves internas não devem usar números de exibição como chave técnica.
2. Datas devem ser armazenadas com fuso/instante adequado e exibidas no horário institucional.
3. Valores monetários e quantitativos usam precisão definida por domínio, nunca ponto flutuante binário.
4. Registros relevantes usam versionamento otimista para evitar sobrescrita concorrente.
5. Dados pessoais devem ser classificados e minimizados.
6. Pesquisa textual deve respeitar autorização antes de retornar trechos.
7. Eventos e documentos críticos devem ter hash/integridade verificável.
8. Exclusão lógica deve indicar autor, data e motivo.

## 9. Notificações e automações

### 9.1 Eventos mínimos

- nova solicitação e nova atribuição;
- complementação solicitada/respondida;
- fase, estado, prioridade ou responsável alterados;
- prazo a vencer, vencido ou reprogramado;
- inatividade por limite parametrizado;
- documento pendente, enviado, rejeitado, aprovado ou vencendo;
- vistoria/fiscalização agendada;
- NC aberta, crítica, vencida, respondida ou encerrada;
- medição submetida, devolvida, aprovada ou paga;
- OS emitida e prazo de início;
- contrato, garantia, licença ou certidão vencendo;
- aditivo/diligência aguardando análise;
- checklist com bloqueio;
- processo pronto para licitação, recebimento ou encerramento;
- falha de integração que exige ação.

### 9.2 Escalonamento e canais [D11, D35]

- Inatividade: responsável → Chefia/Subchefia, conforme tabela 5.4.5.
- Prioridade crítica sem ratificação em 2 dias úteis: Chefia e CPOF [D06].
- Conflito de sincronização sem resolução em 2 dias úteis: Chefia/Subchefia [D23, Fase 2].
- Sem envio automático a autoridade externa à DPE, exceto CPOF nos eventos de prioridade.

| Canal | Conteúdo | Eventos |
|---|---|---|
| Painel interno | Completo, conforme permissão | Todos |
| Aviso no celular (Web Push) | Número do processo e tipo do evento | Urgentes |
| E-mail | Número do processo e tipo do evento | Urgentes e resumo diário |
| Telegram (opcional) | Número do processo e tipo do evento | Urgentes |

[VAL] O serviço de envio de e-mail será definido com a Diretoria de Informática. O uso do Telegram depende de aprovação da segurança institucional.

### 9.3 Automação segura

Automações podem criar tarefa, calcular prazo, enviar alerta, gerar minuta ou consolidar relatório. Não podem aprovar tecnicamente, homologar prioridade, aplicar sanção, aceitar medição ou encerrar processo sem ação humana autorizada.

## 10. Requisitos não funcionais

### 10.1 Desempenho

[SUG][VAL] A fonte sugere suportar 30 usuários concorrentes inicialmente e escalar para 150–200. Esses valores devem ser confirmados por teste de carga e projeção de expansão. Como linha de base datada do workshop, a DPE informou cerca de 20 processos novos por mês e 145 processos simultaneamente ativos; o inventário da Fase 0 substituirá essas estimativas para dimensionamento.

[REC][VAL] Metas propostas, medidas no ambiente de produção sob carga acordada:

- p95 ≤ 2 s para leitura de tela comum sem arquivo;
- p95 ≤ 3 s para pesquisa/listagem filtrada;
- p95 ≤ 5 s para dashboard agregado;
- resposta inicial de upload ≤ 2 s, com progresso assíncrono;
- geração de relatório comum ≤ 30 s; relatórios maiores em fila;
- sincronização de item de campo pequeno ≤ 10 s em conexão estável, sem incluir vídeo grande.

### 10.2 Disponibilidade e manutenção

- [SUG][VAL] disponibilidade alvo de 99,5% no horário comercial;
- [SUG][VAL] manutenção preferencial aos fins de semana com 48 horas de aviso;
- [REC][VAL] definir formalmente horário comercial, exclusões, método de medição e canal de comunicação;
- operações críticas devem degradar de forma controlada e não perder submissões confirmadas;
- [D29][D30] a meta de 99,5% será **monitorada pela DPE**; ela só será garantida em contrato se o plano pago escolhido oferecer acordo de disponibilidade. Nos planos gratuitos (desenvolvimento, homologação e testes de usabilidade com dados fictícios), não há meta;
- [REC] a atualização automática de telas usa verificação leve de versão, com intervalo maior quando a aba está ociosa e pausa com a aba oculta, para não consumir limites de execução [D40].

### 10.3 Escalabilidade e capacidade

- armazenamento de objetos separado do banco transacional;
- relatórios pesados e processamento de mídia em tarefas assíncronas;
- paginação e limites em consultas/exportações;
- [D17] limites por arquivo, lote e processo conforme tabela M06.1, confirmados por teste de capacidade antes da produção;
- [D27] guarda sem descarte até a Tabela de Temporalidade: o custo de armazenamento crescente deve entrar na estimativa de 5 anos do plano pago;
- cenários de capacidade devem projetar crescimento a partir da linha de base de 145 ativos e 20 entradas/mês, ajustada pelo inventário;
- quotas e alertas de crescimento por classe de armazenamento.

### 10.4 Segurança

1. TLS atual em trânsito e criptografia em repouso.
2. Segredos em variáveis de ambiente criptografadas da Vercel, separadas por ambiente, com rotação e acesso mínimo; nunca expostos ao navegador.
3. RBAC + ABAC e negação por padrão.
4. Autenticação conforme RF-004 a RF-004D e RF-008B [D32, D33, D42]; login institucional quando disponível.
4A. [DESVIO][D32][D33] O workshop (10.5) exigia 2FA para gestores, fiscais de contrato e projetistas; esses perfis passam a ter 2FA opcional. Compensação: senha de 12 caracteres, bloqueio de senhas vazadas, aviso de login em aparelho novo e revisão trimestral de contas.
5. Sessão com expiração, revogação, proteção CSRF e cookies seguros quando aplicável.
6. Proteções contra OWASP Top 10, rate limiting e validação de entrada.
7. Varredura antimalware e validação real de arquivos.
8. URLs temporárias para conteúdo privado.
9. Logs de segurança e alertas para anomalias.
10. Revisão periódica de acessos e remoção automática por fim de vínculo.
11. Testes SAST, dependências, segredo, DAST e pentest antes da produção, conforme política.
12. Plano de resposta a incidentes, comunicação e preservação de evidência.

### 10.5 Privacidade e LGPD

[D37] Por decisão do responsável do projeto, as definições de conformidade serão tratadas **de forma gradual, após a entrada em produção**. Isso fica registrado como **risco aberto R-LGPD** (seção 18): a obrigação legal existe desde o primeiro dado real armazenado, e os dados ficam em fornecedores estrangeiros (Vercel, Neon). Permanecem no produto, desde o MVP, os controles técnicos decididos: mascaramento de dados pessoais [D26], auditoria de acessos, exclusão lógica, guarda sem descarte [D27] e registro de acessos externos [D42].

Itens a tratar após a entrada em produção, conforme D37. [REC] Recomendação **não adotada pela D37**, mantida apenas para ciência da DPE: tratar uma versão resumida dos três primeiros itens antes do piloto, já que o piloto usa dados reais.

- inventário de dados e operações de tratamento;
- finalidade e base legal por categoria;
- papéis de controlador/operador;
- avisos de privacidade e canais de exercício de direitos;
- política de acesso, compartilhamento e exportação;
- retenção e descarte;
- resposta a incidente de dados pessoais;
- avaliação de impacto quando aplicável;
- cláusulas com fornecedores de nuvem e serviços.

O sistema deve permitir localizar dados por titular autorizado, registrar atendimento, restringir campos e aplicar anonimização/pseudonimização quando compatível com dever de arquivo e auditoria.

### 10.6 Backup e continuidade

[D28] Metas definidas:

| Item | Definição |
|---|---|
| Backup completo | Diário, entre 0h e 2h |
| Perda máxima (RPO) | 1 hora, por registro contínuo do banco |
| Tempo de retorno (RTO) | Até 8 horas úteis para login, consulta de processos, documentos e registro de campo |
| Arquivos e fotos | Versionados; arquivo já enviado não se perde por falha posterior |
| Retenção | 30 diários, 12 mensais, 5 anuais |
| Cópia isolada | Local separado, protegida contra alteração e exclusão inclusive por administradores |
| Criptografia | Todos os backups |
| Teste de restauração | Trimestral, com relatório |

[D29] Implementação na hospedagem escolhida:

- a **restauração pontual do Neon** atende o RPO de 1 hora (histórico de 7 dias no plano Launch, 30 dias no Scale; 6 horas no Free);
- a **retenção 30/12/5 e a cópia isolada não existem prontas**: exigem rotina própria agendada (Vercel Cron) que exporta o banco e copia os arquivos do Vercel Blob para um armazenamento separado, com bloqueio de exclusão;
- [VAL] o armazenamento da cópia isolada e seu custo serão definidos antes da produção.

**Aceite:** relatório trimestral demonstra restauração completa de banco e de uma amostra de arquivos em ambiente separado, dentro de 8 horas úteis, com perda medida inferior a 1 hora.

### 10.6A Retenção e descarte [D27]

- Nenhum processo, documento, foto ou registro de auditoria é eliminado definitivamente até a aprovação da Tabela de Temporalidade pela comissão competente (Lei Estadual nº 4.425/2018).
- Cada documento recebe classe documental desde o upload, para aplicação futura da tabela sem reclassificação manual.
- 10 anos ficam registrados como **prazo mínimo de guarda** (não de descarte) para contratação, fiscalização, medição e diário de obra.
- Descarte autorizado exige aprovação formal, termo de eliminação e registro mínimo (o que foi eliminado, quando, com qual base e por quem).
- A trilha de auditoria segue o prazo do processo a que pertence.
- Contas de usuários desligados são inativadas, mantendo a identificação ligada aos atos praticados.

### 10.6B Hospedagem e ambientes [D29, D30, D31]

| Item | Definição |
|---|---|
| Aplicação | Vercel, funções na região `gru1` (São Paulo) |
| Banco de dados | Neon Postgres, região `aws-sa-east-1` (São Paulo), integração nativa da Vercel |
| Arquivos | Vercel Blob privado, região `gru1`; envio direto do navegador (funções Vercel limitam a requisição a 4,5 MB); arquivos grandes por envio em partes |
| Conta | Equipe Vercel nova e exclusiva da DPE, e-mail institucional, pelo menos dois administradores |
| Ambientes | Projeto separado para desenvolvimento, homologação e produção |
| Planos | **Gratuitos** (Vercel Hobby, Neon Free) somente em desenvolvimento, testes e piloto de usabilidade, **exclusivamente com dados fictícios** |
| Produção | **Migração para planos pagos é condição obrigatória**; forma de contratação definida pela DPE e PMRO |
| Processamento em segundo plano | Antivírus por serviço externo, miniaturas e relatórios pesados fora da requisição do usuário |

Limites dos planos gratuitos que motivam a regra [D30]: Vercel Hobby restrito a uso pessoal e não comercial; Blob com 1 GB de armazenamento total; Neon Free com 1 GB por projeto e histórico de 6 horas; excesso de uso pausa a conta inteira.

[VAL] Jurisdição de fornecedores estrangeiros e forma de contratação por órgão público a validar pela segurança institucional e pela área de contratos.

### 10.7 Observabilidade

- métricas de disponibilidade, latência, erro, filas, upload e sincronização;
- logs estruturados sem segredos e com minimização de dados pessoais;
- correlação entre requisição, trabalho assíncrono e integração;
- alertas com responsável e procedimento;
- painel de saúde e histórico de incidentes;
- auditoria funcional separada de logs técnicos.

### 10.8 Acessibilidade

[ORI] Ajuste de fonte, compatibilidade com recursos visuais e leitura por áudio.

[REC] Adotar WCAG 2.2 nível AA como alvo:

- navegação integral por teclado;
- foco visível e ordem lógica;
- semântica e rótulos para leitores de tela;
- contraste adequado;
- zoom a 200% sem perda funcional;
- legendas/texto alternativo;
- mensagens de erro associadas aos campos;
- não depender somente de cor;
- opção de reduzir movimento.

Leitura por áudio deve priorizar compatibilidade com leitores de tela. Síntese própria só deve ser criada se houver necessidade validada.

### 10.9 Compatibilidade e responsividade

- navegadores institucionais modernos definidos pela TI;
- desktop/notebook para trabalho técnico e administrativo;
- smartphone/tablet para campo;
- PWA instalável como solução de campo no MVP [D34]; no iPhone, avisos exigem o app na tela inicial [D35];
- matriz de dispositivos homologados antes do piloto.

### 10.10 Manutenibilidade

- módulos desacoplados por domínio;
- APIs documentadas e versionadas;
- migrações de dados reversíveis quando tecnicamente possível;
- feature flags para liberação gradual;
- documentação técnica e operacional;
- testes automatizados de regras críticas;
- ambientes separados de desenvolvimento, homologação e produção;
- dados fictícios ou anonimizados fora de produção.

## 11. Diretrizes de design, identidade visual e UX/UI [D45]

> Esta seção reproduz a diretriz definida pelo responsável do projeto (D45) e substitui a versão 1.0, que pedia para evitar sombras e animações.

### 11.0 Objetivo visual

Interface moderna, sofisticada e profissional, com padrão visual de sistemas corporativos de alto nível, transmitindo **autoridade institucional, credibilidade, organização, tecnologia e eficiência administrativa**, em consonância com a identidade da PMRO. A interface **não pode ser genérica, simplória ou ter aparência de template administrativo básico**. Deve ser percebida como plataforma desenvolvida sob medida para a PMRO, combinando tecnologia, sofisticação visual, identidade militar e eficiência operacional.

**Diretriz principal:** explorar recursos modernos de UI/UX, gráficos, organogramas, profundidade, sombras, gradientes, animações e microinterações, com criatividade e ousadia, preservando sobriedade, elegância e identidade institucional. Estética impactante, navegação intuitiva e operação extremamente eficiente.

### 11.1 Paleta institucional

| Cor | Uso |
|---|---|
| Azul-marinho | Cor predominante: estrutura, menu lateral, cabeçalhos; autoridade, segurança, sobriedade |
| Azul-royal e azul-celeste | Destaques, elementos interativos, gráficos, indicadores |
| Verde | Indicadores positivos, execução, aprovações |
| Amarelo-ouro | Realces, alertas importantes, indicadores estratégicos, identificação institucional |
| Branco e prata | Superfícies, cartões, fundos, divisões |
| Preto e grafite | Contraste, profundidade, tipografia, hierarquia |

Equilíbrio cromático, sem excesso de cores simultâneas. A identidade está presente em toda a aplicação sem prejudicar legibilidade. Os valores exatos (hex) são definidos em **tokens do design system**, num único ponto de configuração, documentados em `docs/fase-0/06-design-tokens.md` com o contraste de cada par verificado. [VAL] Uso do brasão oficial depende de autorização do setor competente da PMRO; até lá, usa-se a marca textual "DPE · PMRO".

**Ajustes de cor decorrentes da verificação de contraste (Fase 0):**

| Ajuste | Motivo |
|---|---|
| Bordas de campos e controles usam **grafite-600** (#4A5260); o prata-300 fica só para divisórias decorativas | Prata-300 sobre branco tem contraste 1,62:1, abaixo dos 3:1 exigidos para bordas de controle |
| Texto dourado sobre fundo claro usa **ouro-700** (#8A6508); o ouro-500 (#D4A421) fica para realces sobre azul-marinho ou como fundo com texto escuro | Ouro-500 sobre branco tem 2,30:1 |
| Azul-celeste (#4FA8E0) e ouro-500 só aparecem como cor de série de gráfico sobre fundo azul-marinho | Sobre branco, ficam abaixo de 3:1 |
| Sobre fundo claro, as séries de gráfico usam marinho-700, royal-600, verde-700, ouro-700, vermelho-700 e grafite-600 | Todas acima de 4,5:1 sobre branco |
| Efeito de vidro só sobre o gradiente marinho-900 → marinho-800 | Sobre marinho-700, o ouro-500 cai para 3,9:1 |

### 11.1A Composição visual

- layouts modernos, responsivos e bem estruturados;
- cards com profundidade, sombras suaves, bordas refinadas e níveis de elevação;
- glassmorphism e transparências sutis, quando adequados;
- gradientes elegantes e discretos, dentro da identidade;
- ícones modernos, consistentes e intuitivos (biblioteca única);
- tipografia profissional com hierarquia clara;
- menu lateral sofisticado, cabeçalhos organizados;
- espaçamento, alinhamento e distribuição precisos.

### 11.1B Gráficos e visualização de dados

- barras, linhas, áreas, rosca e pizza, conforme a natureza do dado;
- KPIs com animação de evolução e contadores;
- comparativos entre períodos, metas e percentuais;
- painéis gerenciais estratégicos;
- tooltips, legendas interativas e detalhamento (drill-down);
- barras de progresso, indicadores de desempenho e alertas visuais;
- filtros dinâmicos para explorar os dados.

### 11.1C Organogramas e fluxogramas

- organogramas interativos de unidades, setores, equipes e responsabilidades (RF-015B): hierarquia clara, conexões entre unidades e responsáveis, cargos e funções, expandir/recolher níveis, diferenciação visual por nível;
- fluxogramas e diagramas para processos, etapas, tramitações e fluxos de trabalho (RF-114C).

### 11.1D Animações e microinterações

- transições suaves entre telas e componentes;
- animações de entrada de elementos;
- hover em cards, botões e menus;
- feedback visual imediato às ações;
- indicadores animados de carregamento e processamento;
- contadores dinâmicos e evolução de indicadores;
- transições elegantes em gráficos, tabelas e organogramas.

Os efeitos devem agregar valor sem comprometer velocidade, estabilidade ou usabilidade.

### 11.1E Regras de compatibilização [REC]

Para que a sofisticação visual conviva com acessibilidade (10.8) e desempenho (10.1):

| Tema | Regra |
|---|---|
| Contraste | WCAG 2.2 AA para texto e controles. Amarelo-ouro e azul-celeste não são usados como cor de texto, ícone ou série de gráfico sobre fundo branco; funcionam sobre azul-marinho ou como fundo de destaque com texto escuro. Bordas de controle em grafite-600 (11.1) |
| Status | Cor nunca é o único indicador; sempre acompanha texto ou ícone |
| Animações | Até ~300 ms em interações; desligadas quando o aparelho está em "reduzir movimento" |
| Glassmorphism | Somente em elementos de destaque; nunca atrás de textos longos ou tabelas |
| Modo de campo (PWA) | Versão leve dos efeitos em celulares, para aparelhos simples e sinal fraco |
| Gráficos | Cada gráfico tem alternativa em tabela para leitores de tela |
| Organograma | Alternativa em lista navegável por teclado |
| Desempenho | Efeitos não podem violar as metas de 10.1 |

### 11.1F Critérios de aceite visual

- Revisão de design aprova cada tela-chave (dashboard, fila, página do processo, campo, organograma) quanto a hierarquia, paleta e padrão de componentes antes da entrega.
- Verificação automática de contraste sem falhas AA nas telas-chave.
- Com "reduzir movimento" ativo, nenhuma animação de entrada ou contador é executada.
- O tema visual final é aprovado pelo setor competente da PMRO antes da produção.

### 11.2 Arquitetura de informação

Navegação principal proposta:

1. Início;
2. Meu trabalho;
3. Demandas e processos;
4. Projetos;
5. Obras e contratos;
6. Campo;
7. Documentos;
8. Relatórios;
9. Administração, quando autorizada.

### 11.3 Página do processo

Cabeçalho persistente com número, título, fase, estado, prioridade, prazo crítico, responsável e unidade. Abas:

- visão geral;
- tarefas e fases;
- equipe;
- projetos/entregas;
- documentos;
- comunicações;
- vistorias e NC;
- licitação;
- contrato/medição;
- histórico e auditoria, conforme permissão;
- relações e lições aprendidas.

### 11.4 Dashboard

Cards devem responder perguntas acionáveis, não apenas exibir números. Cada card terá definição, período, tendência e acesso à lista subjacente. Gráficos recomendados:

- funil/estoque por fase;
- aging por faixa;
- prazos em calendário e linha do tempo;
- carga por disciplina e responsável;
- planejado versus realizado;
- mapa com agrupamento;
- NC por criticidade e prazo;
- contratos/garantias a vencer.

### 11.5 Tabelas e filtros

- pesquisa simples e filtros avançados;
- número DPE, SEI, unidade, cidade, CPF/CNPJ autorizado, prioridade, fase, estado, responsável, tempo sem movimentação, tipo, prazo e palavra-chave;
- filtros salvos e compartilhados conforme permissão;
- colunas configuráveis;
- ordenação, paginação e seleção em lote controlada;
- URL reproduzível sem expor dado sensível;
- estado vazio com orientação.

### 11.6 Feedback e mensagens

Mensagens claras de sucesso, erro, alerta e confirmação; salvamento, progresso e sincronização sempre visíveis. Animações e efeitos seguem 11.1D e 11.1E.

### 11.7 Usabilidade para baixa familiaridade digital

- redução da quantidade de cliques para executar tarefas;
- padronização dos componentes em todas as telas;
- formulários objetivos e inteligentes;
- linguagem direta e termos da DPE;
- um objetivo principal por tela;
- ajuda contextual e exemplos;
- preenchimento progressivo;
- salvamento automático de rascunho;
- confirmação antes de ação irreversível;
- mensagens que expliquem como corrigir;
- tour opcional e ambiente de treinamento.

## 12. Sugestão de arquitetura tecnológica

### 12.1 Estilo arquitetural

[REC] Iniciar com **monólito modular**, APIs bem definidas e processamento assíncrono, evitando microserviços prematuros. Separar módulos por domínio permite evolução sem impor alto custo operacional.

Camadas propostas:

1. aplicação web/PWA;
2. API de aplicação;
3. módulos de domínio;
4. persistência transacional;
5. armazenamento de objetos;
6. fila e trabalhadores assíncronos;
7. busca e relatórios;
8. adaptadores de integração;
9. identidade e observabilidade.

### 12.2 Tecnologias definidas [D40, D29]

A combinação é a mesma base já usada pelo desenvolvedor no projeto escala-agenda (Vercel + Neon), o que facilita o reaproveitamento de padrões e torna o código gerado com IA mais consistente. A lição daquele projeto é aplicada aqui: em outubro de 2026, a atualização automática de telas a cada 10 segundos consumiu os limites do plano gratuito e pausou a conta. Por isso, a atualização de telas usa verificação leve de versão (10.2).

| Camada | Tecnologia |
|---|---|
| Aplicação | Next.js (App Router) com TypeScript em modo estrito |
| Banco de dados | Neon Postgres + Drizzle ORM, migrações versionadas no repositório |
| Validação | Zod nos formulários, na API e nos dados recebidos de integrações |
| Interface | Tailwind CSS + shadcn/ui, com tokens de design da seção 11 |
| Gráficos e diagramas | Biblioteca de gráficos compatível com React e acessível; biblioteca de diagramas para organogramas e fluxogramas (escolha na Fase 0) |
| Autenticação | Better Auth: e-mail/senha, bloqueio por tentativas, 2FA (D32, D33, D42) |
| Arquivos | Vercel Blob privado, envio direto do navegador, URLs temporárias |
| Campo offline | PWA com armazenamento local cifrado e fila de envio (D34) |
| Notificações | Web Push; e-mail por serviço a definir (VAL); Telegram com grammY (D35) |
| Tarefas agendadas | Vercel Cron: alertas de prazo, inatividade, resumo diário, rotina de backup (D28) |
| Testes | Vitest (regras de negócio) e Playwright (jornadas) |
| Antivírus | Serviço externo chamado em segundo plano após o upload |

### 12.2A Convenções para desenvolvimento com IA [D39]

O repositório `sistemadpe` deve conter, antes da primeira funcionalidade:

1. **Arquivo de instruções para a IA** (por exemplo, `AGENTS.md` ou `.kiro/steering/`) com: este PRD como referência, regras de negócio RN-001 a RN-042, convenções abaixo e proibições (sem segredos no código, sem dados reais fora de produção, sem desabilitar testes).
2. **Estrutura em camadas, com dependência para dentro:**
   - `app/` — telas, rotas e ações de servidor (sem regra de negócio);
   - `channels/` — adaptadores finos de Telegram, e-mail e push, que chamam os mesmos casos de uso;
   - `application/` — casos de uso (abrir solicitação, aceitar triagem, transitar fase, atestar medição…);
   - `domain/` — regras puras e testáveis (prazos em dias úteis, ordenação da fila, matriz de alçadas, segregação);
   - `infrastructure/` — banco, arquivos, autenticação, envio de mensagens;
   - `jobs/` — tarefas agendadas.
3. **Autorização sempre no servidor**, em cada caso de uso; recusa retorna 403 e gera auditoria.
4. **Exclusão lógica** em todas as entidades de negócio; nenhuma exclusão física fora do fluxo de descarte (D27).
5. **Migrações retrocompatíveis** (expandir antes de remover).
6. **Dados de exemplo apenas fictícios** (D31).
7. **Cada RF implementado** tem ao menos um teste vinculado ao seu ID (17.1).
8. **Pull request por funcionalidade**, com integração contínua executando tipagem, lint e testes; nenhum commit direto na `main`.
9. **Segredos** somente em variáveis de ambiente da Vercel, nunca expostos ao navegador.
10. **Limite de requisições** em rotas públicas, login e webhook do Telegram; webhook valida o segredo e ignora repetições.

[VAL] A Diretoria de Informática revisa segurança e arquitetura antes da produção.

### 12.3 Estrutura lógica dos módulos

```text
Identidade e Acesso
Cadastros Mestres
Demandas e Processos
Workflow e Tarefas
Projetos e Entregas
Documentos
Comunicações
Campo e Checklists
Não Conformidades
Licitação
Contratos
Cronograma e Medições
Relatórios e Indicadores
Notificações
Auditoria e Conhecimento
Integrações
```

Esse diagrama descreve organização funcional, não código implementado.

## 13. Integrações: prioridade e estratégia

| Integração | Fase | Estratégia inicial | Dependência |
|---|---|---|---|
| Autenticação | MVP: e-mail e senha (D32) | Login institucional, Google Workspace institucional ou gov.br depois | Diretório e TI |
| Telegram | Entrega 3 | Bot próprio, apenas notificações em conversa privada (D35) | Aprovação da segurança institucional |
| Web Push | Entrega 1 | Aviso no celular pelo app instalável (D35) | — |
| Pacote manual para SEI | MVP | Gerar índice, arquivos vigentes e metadados para juntada manual | Modelos e limite de tamanho |
| Integração direta SEI/protocolo | Fase 3 | API para vínculo, consulta e operações autorizadas | API, autorização e fonte oficial |
| E-mail | Entrega 1 | Serviço de envio ou servidor da PMRO | [VAL] TI |
| Assinatura/validação | Fase 3 | Serviço homologado | Jurídico/TI |
| PNCP/ComprasNet/BLL | Fase 3 | Importação/API conforme disponibilidade | Credenciais e API |
| Contratos/ERP | Fase 3 | Sincronização de chaves, valores e pagamentos | Fonte de verdade |
| NFS-e | Fase 3 | Consulta/validação | Município/provedor |
| Transparência | Fase 4 | Publicação somente de dados aprovados | Política de transparência |
| Auditoria/controle | Fase 3/4 | Relatórios/API com escopo | Órgão destinatário |

## 14. Migração de dados

### 14.1 Escopo [D38]

- **processos ativos** (linha de base do workshop: ~145): migram com número SEI, data, descrição, custo estimado, responsável, unidade, prioridade, observações e pendências;
- **status antigos** convertidos em fase e estado (5.4.2) por **tabela de correspondência aprovada pela Chefia** (ex.: "em elaboração de ETP" → fase "Orçamento e documentação técnica", estado "Ativo");
- **abas de apoio** (visitas técnicas, ART/RRT/TRT, estudos de solo, prioridades do CPOF) ligadas aos respectivos processos;
- **processos encerrados** migram como histórico somente leitura, alimentando o histórico da unidade e a relação entre processos (item 12.2 do workshop), sem reconstruir fases e tarefas;
- **número DPE dos migrados** gerado pela data original de abertura, em ordem cronológica, antes de a plataforma receber processos novos;
- catálogos, unidades e responsáveis;
- links/documentos existentes quando acessíveis;
- inventário exato das abas e colunas na Fase 0.

**Regras de execução [D38, D31]:**

- testes de migração usam uma cópia com nomes, CPFs e telefones substituídos por dados fictícios;
- a migração real só ocorre no ambiente de produção pago;
- após a aprovação, a planilha passa a ser somente leitura e pode ser consultada por até 30 dias.

### 14.2 Processo

1. inventariar fontes e responsáveis;
2. congelar cópia de referência com hash/data;
3. mapear colunas para o modelo alvo;
4. criar dicionário e regras de transformação;
5. detectar duplicidade e inconsistência;
6. migrar amostra para homologação;
7. reconciliar totais e campos críticos;
8. executar migração final com plano de retorno;
9. obter aceite do dono dos dados;
10. manter relatório de rejeições e correções.

### 14.3 Critérios de aceite da migração

- 100% dos registros de escopo classificados como migrados, rejeitados justificadamente ou pendentes de decisão;
- reconciliação por aba, status, responsável e quantidade;
- amostragem de documentos e vínculos aprovada;
- nenhum registro duplicado fundido automaticamente sem regra/aceite;
- origem, lote e transformação rastreáveis;
- plano de contingência para consulta da fonte anterior.

## 15. Roadmap e priorização

### 15.1 MVP em ~6 meses [D46]

| Etapa | Prazo indicativo | Conteúdo | Ambiente |
|---|---|---|---|
| Fase 0 | Mês 1 | Tabela de correspondência de status, detalhamento dos fluxos F1–F3, inventário da planilha, matriz de ações, protótipo das telas-chave com o tema visual, escolha das bibliotecas de gráficos e diagramas, arquivo de instruções para IA | — |
| Entrega 1 | Meses 2–3 | Login, perfis internos, demandantes e CPOF; cadastros; solicitação, protocolo, triagem, prioridade, número DPE; fluxos, estados, tarefas, alçadas, inatividade; documentos; comunicação; painel, e-mail e push; 6 indicadores, carga e ranking; auditoria | Gratuito, dados fictícios |
| Entrega 2 | Meses 4–5 | PWA de campo offline, vistorias, fotos com metadados e hash, checklists, NC, contrato mínimo, alertas do item 12.2, medição simplificada com segregação | Gratuito, dados fictícios |
| Entrega 3 | Mês 6 | Acessos externos (setores, órgãos, contratadas, auditoria) com D42, Telegram, lições aprendidas, organogramas, fluxogramas, migração da planilha | Gratuito (testes); migração real só na produção |
| Passagem para produção | Ao fim do mês 6 | Contratação dos planos pagos, 2FA obrigatório para perfis críticos (D33), revisão da Diretoria de Informática, teste de capacidade, primeiro teste de restauração, aprovação do tema visual | Pago |
| Piloto | 30 dias | Produção com dados reais, 1 ou 2 unidades demandantes | Pago |
| Expansão | Após o piloto | Todas as unidades, se não houver defeitos graves em aberto | Pago |

- Após cada entrega, 2 a 4 servidores da DPE testam com dados fictícios e apontam correções.
- Prazos são indicativos e revistos ao fim da Fase 0.
- Se a Entrega 3 atrasar, ela pode ser concluída depois do início do piloto, sem bloquear o uso pela equipe da DPE.
- [REC] Com o escopo decidido (D34 e D41), 6 meses é um prazo apertado mesmo com IA de programação; a revisão da Fase 0 deve confirmar ou ajustar.

### 15.2 Depois do MVP

**Fase 2 — Campo avançado:** edição offline e fila de conflitos (D23); avaliação de visualizador IFC/DWG (D19); mapa georreferenciado; demais indicadores; fluxos próprios para outros tipos de demanda (D01).

**Fase 3 — Contratos e integração:** contrato completo, garantias, aditivos, recebimentos; medição por item, saldos, glosas, retenções e cronograma físico-financeiro (D24); licitação detalhada; validação e assinatura digital integradas (D18); geração de documentos; integrações SEI, ERP, licitação e NFS-e; construtor de relatórios e relatórios agendados.

**Fase 4 — Expansão institucional:** transparência controlada; analytics avançado; login institucional; avaliação de app nativo somente se a PWA não atender.

## 16. Estratégia de implantação e adoção

1. Ambiente de homologação com dados fictícios, em plano gratuito [D31].
2. Testes de cada entrega por 2 a 4 servidores da DPE [D46].
3. Piloto de 30 dias em produção paga, com dados reais, com 1 ou 2 unidades demandantes [D46].
4. Treinamento por perfil (chefia, técnicos, administrativo, fiscais, demandantes, externos), com guia rápido de uma página para cada um [D46].
4A. Operação paralela com a planilha limitada a 30 dias após a migração aprovada [D38].
5. Guias rápidos, base de conhecimento e canal de suporte.
6. “Usuários multiplicadores” na DPE.
7. Monitoramento diário no início e reunião semanal do piloto.
8. Correção de bloqueadores antes da expansão.
9. Termo de aceite por etapa.
10. Plano de desativação das planilhas paralelas após reconciliação.

### Critérios de saída do piloto

- nenhum defeito crítico aberto;
- 100% das ações críticas auditadas;
- restauração de backup testada;
- acessibilidade dos fluxos essenciais verificada;
- usuários conseguem concluir jornadas prioritárias com taxa acordada;
- dados migrados reconciliados;
- suporte, operação e resposta a incidentes definidos;
- autorização institucional para dados reais;
- planos pagos e 2FA obrigatório (administrador, Chefia, Subchefia e externos aplicáveis) mantidos ativos durante todo o piloto; ambos são pré-requisitos para iniciá-lo [D31, D33, D42].

**Critério de expansão [D46]:** a expansão para todas as unidades só ocorre depois que o piloto terminar sem defeitos graves em aberto.

## 17. Critérios globais de aceite

### 17.1 Contrato de aceite aplicável a cada RF

Antes de entrar em desenvolvimento, **cada requisito RF-001 a RF-142 e seus sufixos deve possuir ao menos um cenário de aceite identificado pelo mesmo ID**. O cenário deve registrar: precondição, ator/permissão, dados de entrada, ação, resultado observável, persistência, evento de auditoria, comportamento de erro e requisito não funcional aplicável. Requisito marcado **[VAL]** não pode entrar em sprint enquanto seu parâmetro bloqueador não estiver aprovado. Os critérios específicos dos módulos complementam, mas não substituem, esse catálogo individual.

Um RF somente pode ser declarado aceito quando todos os seus cenários passam e há evidência vinculada. Termos condicionais como “quando configurado”, “quando permitido” ou “quando aplicável” exigem que a configuração, permissão ou condição correspondente esteja nomeada no cenário.

### 17.2 Definição global de pronto

Uma funcionalidade somente será considerada concluída quando:

1. atender aos critérios do módulo;
2. aplicar autorização no servidor;
3. gerar auditoria nos eventos definidos;
4. tratar erro, concorrência e reprocessamento;
5. funcionar nos navegadores/dispositivos homologados;
6. atender acessibilidade aplicável;
7. possuir testes das regras críticas;
8. ter documentação de usuário e operação;
9. não expor dado em log, URL ou notificação indevida;
10. ter aceite do dono funcional;
11. ter métricas e alertas operacionais quando aplicável;
12. ter migração/retrocompatibilidade planejada.

## 18. Riscos e respostas

| Risco | Impacto | Resposta |
|---|---|---|
| Escopo amplo demais | Atraso e baixa qualidade | Entrega por fases e gates |
| Fluxos ainda informais | Automação incorreta | Modelagem e homologação antes do código |
| Duplicação do SEI | Retrabalho e divergência | Definir fonte de verdade por dado |
| Integrações indisponíveis | Bloqueio | Adaptadores e operação manual auditável |
| Uploads grandes | Custo e lentidão | Teste, storage de objetos e processamento assíncrono |
| Acesso externo no MVP [D41] | Vazamento | Patrocinador, 2FA para externos ao Estado, escopo explícito, validade de 12 meses, bloqueio após 90 dias, auditoria [D42] |
| Offline com conflito | Dado duplicado/incorreto | Idempotência, versão e revisão |
| Métrica de produtividade simplista | Decisão injusta | Complexidade e espera separadas |
| Temporalidade indefinida | Guarda ou descarte irregular | Comissão e política antes do descarte |
| Dependência de pessoa-chave | Sustentação frágil | Documentação, treinamento e propriedade institucional |
| Dados históricos ruins | Painéis não confiáveis | Saneamento e reconciliação |
| Excesso de alertas | Usuário ignora riscos | Priorização, resumo diário e escalonamento [D35] |
| **R-LGPD** — conformidade tratada após a produção [D37] | Tratamento de dados pessoais sem base legal, aviso e procedimento de incidente documentados; dados em fornecedores estrangeiros | Controles técnicos desde o MVP (D26, D27, D42); tratamento gradual após a produção (D37); recomendação não adotada de antecipar inventário, base legal e aviso, registrada para ciência |
| 2FA opcional para gestores, fiscais e projetistas [D33][DESVIO] | Senha vazada dá acesso a aprovações técnicas e medições | Senha de 12 caracteres, bloqueio de senhas vazadas, aviso de login novo, revisão trimestral; lista de perfis obrigatórios editável |
| Escopo do MVP ampliado (offline e todos os perfis externos) [D34, D41] | Prazo de 6 meses estourado | Entregas 1–3, Entrega 3 pode seguir após o piloto [D46] |
| Planos gratuitos em desenvolvimento [D30, D31] | Pausa da conta por excesso de uso; limite de 1 GB de arquivos | Conta exclusiva da DPE; dados fictícios; atualização de telas leve [D40]; passagem obrigatória para plano pago |
| Contratação de serviço estrangeiro em dólar por órgão público [D29] | Bloqueio da entrada em produção | Definir forma de contratação durante as Entregas 1–3 |
| Backup complementar não pronto no fornecedor [D28, D29] | Não cumprir retenção 30/12/5 e cópia isolada | Rotina própria agendada e teste trimestral |
| Desenvolvimento concentrado em uma pessoa com IA [D39] | Dependência de pessoa-chave; código inconsistente | Convenções 12.2A, testes por RF, revisão da Diretoria de Informática, contas da PMRO |
| Visual sofisticado em celulares simples [D45] | Lentidão em campo | Modo de campo com efeitos leves; metas de 10.1 |
| Telegram sem aprovação institucional [D35] | Canal indisponível | Canal opcional; demais canais cobrem todos os alertas |

## 19. Questões abertas para validação

### 19.1 Questões resolvidas pelo questionário

| Questão da v1.0 | Decisão |
|---|---|
| Fluxos do MVP | D01, D08 |
| Homologação de prioridade e exceções | D05, D06, D14, D15 |
| Matriz de transição e alçadas | D09, D10 |
| Fonte oficial SEI × plataforma | D02 |
| Classificação e acesso | D26, D42 |
| Temporalidade e descarte | D27 (guarda sem descarte até a tabela) |
| Hospedagem e modelo operacional | D29, D30, D31 |
| Identidade e 2FA | D32, D33, D42 |
| Dados reais em homologação | D31 (nenhum) |
| Responsável pelo desenvolvimento | D39 |
| Alçadas de medição (MVP) | D25 |
| Exceções de GPS/azimute | D21 |
| Limites de arquivo | D17 |
| Indicadores e metas | D43 |
| Acesso de empresa e órgão externo | D41, D42 |
| Lições aprendidas | D44 |
| CAD/BIM | D19 |
| Identidade visual | D45 |
| Prazo e piloto | D46 |

### 19.2 Pendências remanescentes [VAL]

**Antes da produção (bloqueiam dados reais):**

1. Forma de contratação dos planos pagos Vercel e Neon por órgão público [D30, D31].
2. Jurisdição de fornecedores estrangeiros, avaliada pela segurança institucional [D29].
3. Serviço de envio de e-mail [D35].
4. Armazenamento e custo da cópia isolada de backup [D28].
5. Confirmação do fluxo de medição com a área de contratos da PMRO [D25].
6. Validação dos níveis de acesso pela segurança institucional [D26].
7. Autorização do brasão e aprovação do tema visual [D45].
8. Aprovação do Telegram pela segurança institucional [D35].
9. Revisão de segurança e arquitetura pela Diretoria de Informática [D39].
10. Não bloqueia (D37): definições de LGPD, tratadas de forma gradual após a entrada em produção; acompanhar como risco R-LGPD.

**Na Fase 0:**

11. Tabela de correspondência dos status da planilha [D38].
12. Inventário exato da planilha e documentos de referência ("coletar com o Assis", item 12.4 do workshop).
13. Modelos oficiais de checklist e documento.
14. Matriz detalhada de ações por perfil (4.3).
15. Procedimento de reabertura após encerramento.

**Antes da Fase 3:**

16. Fórmulas de medição, reajuste, glosa, retenção e saldo [D24].
17. APIs, credenciais e limites das integrações SEI, ERP e licitação.
18. Valor jurídico das fotos como prova [D22].

**Evolução:**

19. Visualizador IFC/DWG: licença e custo [D19].
20. Transparência e conjunto publicável.
21. Necessidade de app nativo.
22. Analytics dedicado.

## 20. Revisão crítica final do PRD

### 20.1 Cobertura verificada

Este PRD contempla visão, objetivos, escopo, problemas, perfis, níveis de acesso, módulos, requisitos funcionais e não funcionais, regras, validações, jornadas, dados, painéis, indicadores, relatórios, notificações, automações, segurança, auditoria, integrações, desempenho, disponibilidade, escalabilidade, critérios de aceite, roadmap, arquitetura, UX, migração, implantação e riscos.

### 20.2 Conflitos resolvidos de forma explícita

- **Responsável na abertura (9.2 × 4.2 do workshop):** designado na aceitação da triagem [D13].
- **Status misturados:** separados em fase, estado (13 estados, D10), resultado, tarefa e motivo de espera.
- **Exclusão de checklist:** substituída por versionamento e inativação quando já utilizado.
- **Offline × app nativo adiado:** PWA offline no MVP, só com registros novos; edição offline na Fase 2 [D34].
- **Vistoria/fiscalização no MVP × offline na Fase 2 (v1.0):** corrigido por D34.
- **Medição "desejável" × alertas indispensáveis do item 12.2:** contrato mínimo e medição simplificada no MVP; cálculo completo na Fase 3 [D24].
- **Integração SEI desejada × não criar "SEI 2":** responsabilidade dividida, pacote manual no MVP, integração como evolução [D02].
- **Número do processo × solicitações devolvidas:** protocolo no envio, número só na aceitação [D04].
- **Prazos exemplificativos:** parâmetros editáveis com vigência [D11, D12].
- **Retenção de 10 anos:** prazo mínimo de guarda, sem descarte até a Tabela de Temporalidade [D27].
- **Pagamento:** referência do pagamento informada; ERP permanece fonte oficial.
- **Design sóbrio (v1.0) × diretriz sofisticada do usuário:** a diretriz D45 prevalece, com regras de compatibilização de acessibilidade e desempenho (11.1E).

### 20.3 Desvios conscientes em relação ao workshop

| Requisito original | Decisão | Compensação |
|---|---|---|
| 10.5 — 2FA obrigatório para gestores, fiscais de contrato e projetistas | Opcional para esses perfis; obrigatório só para administrador, Chefia, Subchefia e externos [D33, D42] | Controles de senha e revisão trimestral |
| 10.4 — conformidade com LGPD | Tratada após a produção [D37] | Controles técnicos desde o MVP; risco R-LGPD registrado |
| 3.5 — portal da contratada (priorizado como "Could") | Antecipado ao MVP [D41] | Regras de D42 |

### 20.4 Revisão de consistência da versão 2.0

Verificações feitas após a incorporação:

1. **Escopo × cronograma:** cada módulo tem entrega definida na tabela 0.2, coerente com a seção 15 [D46].
2. **Perfis externos × segurança:** acesso externo no MVP (Entrega 3) já nasce com patrocinador, validade, 2FA para externos ao Estado e bloqueio por inatividade [D41, D42].
3. **Contratada × contrato mínimo:** o portal da contratada atua apenas sobre os dados de D24, sem depender do módulo completo da Fase 3.
4. **Medição × segregação:** a regra de D25 vale desde a medição simplificada.
5. **Hospedagem × limites de arquivo e backup:** Blob suporta os limites de D17; o backup exige rotina complementar, registrada em 10.6 [D28, D29].
6. **Planos gratuitos × dados reais:** nenhum dado real antes da contratação paga; a migração real ocorre só na produção [D31, D38].
7. **Notificações × sigilo:** canais externos só levam número e tipo do evento [D35, D26].
8. **Ranking × uso justo:** restrito à Chefia, na mesma disciplina, ponderado e auditado [D36].
9. **Design × acessibilidade:** regras 11.1E e critérios 11.1F.

**Pontos de atenção remanescentes:**

- O prazo de 6 meses é apertado para o escopo atual; deve ser revisto ao fim da Fase 0.
- A Entrega 3 concentra acesso externo, Telegram, lições, organogramas e migração; é a primeira candidata a passar para depois do piloto.
- Requisitos RF ainda precisam do catálogo individual de cenários de aceite (17.1) antes de cada sprint.

### 20.5 O que o PRD continua não inventando

- base legal de tratamento de dados;
- classificação oficial de sigilo;
- valor jurídico das evidências;
- fórmulas de medição, reajuste e glosa;
- tabela de temporalidade;
- disponibilidade de API externa;
- forma de contratação por órgão público.

Esses itens permanecem marcados com **[VAL]** (19.2).

### 20.6 Condição para uso

O documento pode orientar o desenvolvimento das Entregas 1 a 3 em ambiente gratuito com dados fictícios. A entrada em produção exige os itens "antes da produção" de 19.2 e os critérios de saída do piloto (seção 16).

---

## Anexo A — Matriz resumida de rastreabilidade

| Necessidade do workshop | Módulos/requisitos do PRD |
|---|---|
| Centralizar processos | M03, M04, RF-016–036 |
| Prioridade e responsáveis | M03/M04, RF-021, RF-028, RN-006 |
| Documentos e versões | M06, RF-044–055 |
| Aprovações e despachos | M04/M07 |
| Projetos multidisciplinares | M05 |
| Alertas | M15 |
| Campo offline e fotos | M09 |
| Checklists | M08 |
| Não conformidades | M10 |
| Licitação | M11 |
| Contratos, aditivos e garantias | M12 |
| Cronograma e medições | M13 |
| Painéis e relatórios | M14 |
| Permissões e sigilo | M01, seção 4 e seção 10 |
| Auditoria e exclusão restrita | M16, RN-008/009 |
| Relação entre processos/unidades | RF-023, modelo de dados |
| Lições aprendidas | RF-134/135 |
| Integrações | M17, seção 13 |
| Migração da planilha | seção 14 |
| Carga de trabalho e lições (item 12.2 do workshop) | RF-114, RF-114A, RF-134 a RF-135 |
| Contrato, fiscalização e pagamento de medição alertados (item 12.2 do workshop) | RF-090A, RF-090B, RF-100A |
| Identidade visual (item 8.5 do workshop) | seção 11 |

## Anexo B — Decisões do questionário por seção

| Decisão | Seções do PRD |
|---|---|
| D01, D08 | 2.2, 5.4.3 |
| D02 | M17, 19.1 |
| D03, D04 | M03 (RF-016, RF-016A, RF-017), 6.1, RN-026 |
| D05, D06, D07 | M03 (RF-021 a RF-021B), 4.2, 6.2, RN-027 |
| D09, D10 | 5.4.2, 5.4.4 |
| D11 | 5.4.5, 9.2 |
| D12 | 3 (governança de parâmetros), RN-030 |
| D13, D14, D15 | M03 (RF-021C a RF-021E), RN-028, RN-029 |
| D16, D17, D18, D19 | M06, M06.1 |
| D20 a D23 | M09, 6.4, RN-032 a RN-034 |
| D24, D25 | M12, M13, 6.7, RN-035 |
| D26 | 4.4, RN-036 |
| D27 | 10.6A, RN-037 |
| D28 | 10.6 |
| D29, D30, D31 | 10.6B, 12.2, RN-038 |
| D32, D33 | M01 (RF-004 a RF-004D), 10.4 |
| D34 | M09, 15 |
| D35 | M15, 9.2, RN-040 |
| D36 | M14 (RF-114, RF-114A), RN-041 |
| D37 | 10.5, 18 |
| D38 | 14 |
| D39 | 3, 12.2A |
| D40 | 12.2 |
| D41, D42 | 2.2, 4.2, M01 (RF-008A a RF-008D), M12 (RF-090C), RN-039 |
| D43 | 1.2, M14.1 |
| D44 | M16, RN-042 |
| D45 | 11 |
| D46 | 0.2, 15, 16 |

## Anexo C — Glossário inicial

- **Demanda:** solicitação ainda sujeita a triagem e aceitação.
- **Processo DPE:** registro interno estruturado criado após aceitação.
- **Processo SEI:** processo administrativo oficial referenciado pela plataforma.
- **Macrofase:** grande etapa do ciclo de vida.
- **Estado:** condição operacional transversal, como ativo ou suspenso.
- **Tarefa:** unidade de trabalho atribuível e com prazo.
- **Marco:** evento relevante sem duração.
- **Entrega:** produto técnico produzido por uma disciplina.
- **Documento lógico:** identidade conceitual que reúne versões de um documento.
- **Versão vigente:** revisão autorizada para uso atual.
- **NC:** não conformidade que requer tratamento e verificação.
- **Linha de base:** versão aprovada do cronograma/orçamento usada para comparação.
- **Glosa:** parcela não reconhecida/aceita na medição, conforme regra aplicável.
- **RPO:** perda máxima de dados tolerada no tempo.
- **RTO:** tempo alvo para restauração do serviço.

---

**Nota de fonte:** o conteúdo do documento original foi resumido e reformulado. Content was rephrased for compliance with licensing restrictions.
