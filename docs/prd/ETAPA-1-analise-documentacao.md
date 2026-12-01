# ETAPA 1 — Análise da documentação da Plataforma DPE

**Projeto:** Sistema de Gestão de Processos da Divisão de Projetos Estruturais da PMRO  
**Documento-fonte:** [Workshop de Requisitos — DPE, versão 1.0, de 06/05/2026](https://docs.google.com/document/d/18MFNHxs0_bYaFkIYbp2wmw7ziA2iuWAsSF43f3MIzf0/edit?usp=sharing)  
**Natureza da fonte:** rascunho inicial produzido em workshop, sujeito a validação institucional.  
**Data desta análise:** 30/11/2026

> **Legenda de rastreabilidade**
>
> - **[ORIGINAL]** Necessidade, regra ou preferência explicitamente registrada no documento-fonte.
> - **[SUGESTÃO DA FONTE]** Exemplo, recomendação ou parâmetro sugerido no próprio workshop, ainda não confirmado como regra institucional.
> - **[RECOMENDAÇÃO]** Complemento proposto nesta análise.
> - **[VALIDAR]** Decisão que depende de confirmação da DPE ou de área institucional competente.

## 1. Resumo executivo

A DPE precisa substituir controles dispersos, hoje concentrados em planilha compartilhada e documentos externos, por uma plataforma institucional que centralize demandas, processos técnicos, projetos de engenharia e arquitetura, documentos, licitações, contratos, obras, fiscalizações, medições, prazos e comunicações.

O documento descreve uma solução ampla, com alcance superior ao de um simples gerenciador de tarefas. A plataforma proposta combina:

1. gestão de demandas e processos técnicos;
2. motor de fluxo de trabalho com fases paralelas, retornos, dispensas e aprovações;
3. gestão documental técnica, administrativa e contratual;
4. gestão de projetos multidisciplinares;
5. acompanhamento de licitações e contratações;
6. gestão de contratos, obras, fiscalizações, medições e não conformidades;
7. operação móvel e offline em campo;
8. painéis, indicadores, relatórios, alertas e auditoria;
9. acesso controlado para atores internos e externos;
10. integrações futuras com SEI, autenticação institucional, assinatura digital e sistemas administrativos.

A equipe atual informada tem 14 integrantes: 1 chefe, 5 engenheiros civis, 2 engenheiros eletricistas, 3 arquitetos, 1 engenheiro agrônomo e 2 auxiliares administrativos. O volume aproximado é de 20 processos novos por mês e 145 processos simultaneamente ativos. A solução deve iniciar com cerca de 30 usuários concorrentes e comportar expansão para 150 a 200.

Os três resultados esperados para os primeiros 12 meses são uma base única e confiável, rastreabilidade integral da tramitação e maior eficiência na interação da DPE com unidades demandantes, setores da PMRO e órgãos externos.

## 2. Situação atual e problemas identificados

### 2.1 Processo atual

[ORIGINAL] O controle operacional ocorre principalmente em uma planilha compartilhada no Drive, com abas para projetos, demandas atendidas, visitas técnicas, Plano Diretor do Comando-Geral, eficiência energética, prioridades do CPOF, estudos de solo, efetivo e ART/RRT/TRT.

[ORIGINAL] Os dados atuais incluem número SEI, data, descrição, custo estimado, responsável, unidade orçamentária, status, observações, ações pendentes, prioridades, visitas e documentos de responsabilidade técnica.

### 2.2 Problemas que a plataforma deve resolver

- falta de padronização dos fluxos e status;
- baixa visibilidade da situação real dos processos;
- dificuldade para priorizar demandas e balancear a equipe;
- ausência de trilha completa de fases, decisões, responsáveis e documentos;
- dependência de controles manuais;
- dificuldade para acompanhar prazos, processos parados e pendências;
- perda potencial de histórico e versões;
- retrabalho na comunicação com outros setores e órgãos;
- geração manual de relatórios e consolidações gerenciais;
- pouca capacidade de relacionar processos e consultar o histórico de uma unidade ou imóvel.

### 2.3 Limites declarados

[ORIGINAL] A solução não deve se tornar uma “versão SEI 2”. Ela deverá controlar a operação técnica e gerencial da DPE e integrar-se ou referenciar o processo administrativo oficial, sem duplicar indiscriminadamente as funções formais do SEI.

## 3. Mapeamento das funcionalidades existentes

### 3.1 Cadastro, triagem e classificação

- abertura de demanda por usuário interno ou demandante autorizado;
- número interno único no formato sugerido `DPE-AAAA-MM-NNNN`;
- número SEI complementar, quando existente;
- unidade demandante e unidade beneficiada;
- município, endereço e imóvel;
- origem, objeto, justificativa, tipo, subtipo, porte e complexidade;
- prioridade crítica, alta, média ou baixa;
- prazo judicial, contratual, orçamentário ou de autoridade;
- documentos iniciais e situação documental;
- triagem de competência, completude e encaminhamento;
- devolução para complementação;
- designação de responsáveis por função, disciplina ou etapa.

### 3.2 Ciclo de vida

O documento descreve 15 macrofases:

1. abertura;
2. triagem e análise preliminar;
3. verificação documental da edificação ou terreno;
4. levantamentos técnicos iniciais;
5. viabilidade e programa de necessidades;
6. projeto arquitetônico;
7. projetos complementares;
8. compatibilização;
9. orçamento e documentação técnica;
10. checklist técnico final;
11. licitação ou contratação;
12. contratação e ordem de serviço;
13. execução, fiscalização e medições;
14. recebimento;
15. encerramento e arquivo.

[ORIGINAL] O fluxo varia pelo tipo de demanda. Etapas podem ocorrer em paralelo, ser dispensadas, repetidas, suspensas ou retomadas, desde que a justificativa e a autorização sejam registradas.

### 3.3 Gestão de trabalho e responsabilidade

- responsável principal;
- responsáveis por arquitetura, engenharia civil, elétrica e outras disciplinas;
- orçamento, análise documental, checklist, fiscalização e medição;
- gestor e fiscal de contrato;
- prazo por atividade;
- substituição e redistribuição com justificativa;
- notificação de nova atribuição;
- painel de carga de trabalho por profissional.

### 3.4 Projetos e entregas técnicas

- programa de necessidades, estudos, anteprojeto e projeto arquitetônico;
- projetos estrutural, hidrossanitário, elétrico, lógica, SPDA, drenagem, cobertura, climatização, ambiental e outros;
- compatibilização interdisciplinar;
- registro de responsáveis técnicos e ART/RRT/TRT;
- controle de revisão e aprovação por disciplina;
- orçamento, composições, cronograma físico-financeiro, memorial, especificações, ETP, termo de referência, projeto básico e matriz de riscos.

### 3.5 Gestão documental

- classificação por processo, fase, contrato, obra, medição, disciplina e tipo;
- upload individual e em lote;
- formatos administrativos, técnicos, CAD/BIM, imagem, vídeo, geográficos, fiscais e assinados;
- metadados e nomenclatura padronizada;
- versão vigente e histórico de revisões;
- estados de rascunho, análise, aprovação, rejeição, substituição, obsolescência e arquivo;
- aprovação de versões críticas;
- visualização, download, comparação quando tecnicamente viável e restauração autorizada;
- validação de extensão, MIME, tamanho e malware;
- validade e renovação de documentos;
- verificação de assinatura digital;
- controle de acesso, download e auditoria.

### 3.6 Comunicação, despachos e pendências

- mensagens e despachos vinculados ao objeto de negócio;
- encaminhamento entre usuário, setor ou órgão;
- prazo, prioridade, ciência e situação;
- resposta, devolução, redistribuição e conclusão;
- anexos e histórico;
- distinção entre comunicação operacional e ato formal que deve integrar o SEI;
- relatório de comunicações pendentes, respondidas, vencidas e concluídas.

### 3.7 Licitação

- checklist técnico antes do envio;
- vínculo de projeto básico/termo de referência, orçamento, memorial, cronograma, ART/RRT e documentos correlatos;
- encaminhamento ao setor competente;
- diligências, esclarecimentos e ajustes;
- análise técnica de propostas;
- modalidade, critério, valor estimado, datas e situação;
- adjudicação, homologação, vencedor e contrato resultante.

### 3.8 Contratos e execução

- empresa, contrato, vigência, execução, valor, saldo e fonte de recurso;
- designação do gestor e do fiscal;
- ordem de serviço e prazo de início;
- garantias, licenças e certidões;
- aditivos, apostilamentos, reajustes e reequilíbrios;
- paralisação, suspensão e retomada;
- ocorrências, notificações e sanções;
- recebimentos provisório e definitivo;
- encerramento e avaliação da contratada.

### 3.9 Cronograma, medições e pagamentos

- importação ou cadastro do cronograma físico-financeiro;
- vínculo aos itens da planilha orçamentária;
- medição por período e item;
- quantitativos do período e acumulados;
- comparação planejado versus realizado;
- valores previstos, medidos, glosados, pagos e saldos;
- validação e aprovação da medição;
- bloqueio de quantidade ou valor acima do saldo sem alteração contratual formalizada;
- documentos comprobatórios e nota fiscal;
- painéis de evolução física e financeira.

### 3.10 Fiscalização de campo

- agenda de vistoria e fiscalização;
- coleta de data, hora, local, responsáveis e observações;
- registro fotográfico com geolocalização, endereço, cidade, data/hora e azimute;
- checklists e evidências por item;
- medições em campo;
- operação offline e sincronização posterior;
- geração automática de relatório consolidado.

### 3.11 Não conformidades

- identificação, descrição, criticidade, evidência e localização;
- notificação à empresa ou responsável;
- prazo de correção;
- nova vistoria;
- validação da correção;
- encerramento com histórico preservado.

### 3.12 Checklists e formulários

- modelos para recebimento, documentação de licitação/dispensa, fiscalização, medição e encerramento;
- modelos fixos institucionais e modelos configuráveis;
- preenchimento parcial;
- evidência por item;
- item não conforme gera pendência e prazo;
- edição de modelos por gestor e chefe de setor, conforme permissão.

### 3.13 Relatórios, indicadores e painéis

O documento solicita, no mínimo:

- processos por fase e status;
- mapa de obras e serviços;
- contratos a vencer ou vencidos;
- execução físico-financeira;
- medições e pagamentos;
- pendências e alertas;
- obras paralisadas, suspensas ou atrasadas;
- contratos por empresa;
- aditivos, reajustes, apostilamentos e reequilíbrios;
- desempenho e indicadores gerenciais;
- relatórios personalizados, exportáveis e agendáveis.

### 3.14 Administração, segurança e auditoria

- usuários internos e externos com credenciais individuais;
- integração futura com AD/LDAP/SSO;
- autenticação de dois fatores para perfis sensíveis;
- perfis, permissões e restrições por processo, unidade, documento e nível de sigilo;
- acesso temporário e expiração de vínculo externo;
- bloqueio por tentativas, recuperação segura e encerramento por inatividade;
- exclusão lógica, inativação, cancelamento ou substituição;
- log detalhado de criação, edição, aprovação, acesso, download, compartilhamento e alteração de permissão;
- histórico simplificado aos usuários operacionais e trilha completa à chefia, administração e auditoria.

### 3.15 Integrações previstas

- SEI ou protocolo;
- licitação eletrônica, como PNCP, ComprasNet e BLL;
- compras, contratos, orçamento, finanças e contabilidade;
- notas fiscais;
- diretório corporativo e SSO;
- assinatura eletrônica/digital;
- transparência institucional;
- auditoria e prestação de contas;
- importação/exportação em formatos estruturados na ausência de API.

### 3.16 Lições aprendidas e relacionamento de processos

[ORIGINAL] O sistema deve catalogar conhecimento tácito e permitir seu reaproveitamento. Também deve relacionar demandas sucessivas da mesma unidade ou imóvel para que o profissional consulte o histórico completo antes de uma nova intervenção.

## 4. Perfis e níveis de acesso mapeados

| Perfil | Escopo principal | Poderes gerais | Restrições principais |
|---|---|---|---|
| Administrador do sistema | Configuração técnica | Usuários, perfis, parâmetros, modelos e integrações | Não aprova tecnicamente por ser administrador |
| Chefe da DPE | Toda a divisão | Priorizar, designar, aprovar fases críticas, encerrar e consultar painéis | Sujeito à segregação de funções e auditoria |
| Subchefe | Toda a divisão | Operação ampla e aprovação delegada | Aprova apenas com delegação válida |
| Engenheiro | Processos atribuídos/compartilhados | Produzir e aprovar entregas de sua disciplina | Não aprova disciplina fora de sua competência |
| Arquiteto | Processos atribuídos/compartilhados | Programa, estudos e projetos arquitetônicos | Limite da responsabilidade profissional |
| Fiscal de obra | Obras designadas | Fiscalização, fotos, não conformidades e validação de medições | Não altera contrato nem aprova ato alheio à designação |
| Auxiliar administrativo | Escopo autorizado | Cadastro, protocolo, anexos e tramitação | Sem aprovação técnica |
| Gestor/fiscal de contrato | Contratos designados | Acompanhamento e validações conforme portaria | Limite do ato de designação |
| Demandante externo | Próprias solicitações/unidade | Solicitar, complementar, responder e acompanhar | Sem acesso ao fluxo interno ou aprovação técnica |
| Setor interno da PMRO | Processos encaminhados | Manifestar, diligenciar e decidir em sua competência | Sem acesso irrestrito à DPE |
| Órgão externo | Itens formalmente compartilhados | Manifestar e anexar documentos próprios | Acesso explícito, temporário e auditado |
| Contratada | Próprios contratos | Entregas, respostas, medições propostas e correções | Não altera dados ou decisões da Administração |
| Auditor/controle | Escopo de fiscalização | Consulta, apontamentos e relatórios | Em regra, não altera o processo operacional |

## 5. Regras explícitas que devem ser preservadas

1. Não usar conta compartilhada.
2. Registrar autor, data/hora, antes/depois e justificativa das alterações relevantes.
3. Não excluir definitivamente processos ou documentos por ação comum.
4. Exigir justificativa para pular, repetir, suspender ou retomar uma fase.
5. Exigir autorização formal em transições críticas.
6. Restringir acesso pelo menor privilégio e pela necessidade de atuação.
7. Registrar acessos a conteúdo sensível.
8. Manter versões anteriores dos documentos.
9. Não tornar vigente um documento crítico sem o fluxo de aprovação aplicável.
10. Não permitir medição superior ao saldo do contrato ou do item sem alteração formal.
11. Abrir pendência automaticamente quando um item de checklist for não conforme.
12. Preservar o histórico de não conformidades, mesmo após seu encerramento.
13. Notificar atribuições, vencimentos, atrasos, devoluções e pendências.
14. Manter o número interno único e imutável.
15. Vincular acesso de contratada ao contrato e limitar sua validade.
16. Diferenciar comunicação operacional de documento formal do processo administrativo.

## 6. Parâmetros originais e grau de confirmação

| Tema | Valor registrado | Situação |
|---|---:|---|
| Novos processos | ~20/mês | [ORIGINAL] estimativa operacional |
| Processos ativos | ~145 | [ORIGINAL] estimativa operacional |
| Concorrência inicial | 30 usuários | [SUGESTÃO DA FONTE] |
| Expansão | 150–200 usuários | [SUGESTÃO DA FONTE] |
| Disponibilidade | 99,5% em horário comercial | [SUGESTÃO DA FONTE] |
| Manutenção | fins de semana, aviso de 48 h | [SUGESTÃO DA FONTE] |
| Início após OS | 10 dias | [VALIDAR] por contrato e base aplicável |
| Análise inicial de aditivo | 5 dias úteis | [VALIDAR] regra interna |
| Fiscalização | a cada 15 dias | [SUGESTÃO DA FONTE] parametrizável |
| Medição | a cada 30 dias | [SUGESTÃO DA FONTE] conforme contrato |
| Recebimento provisório | 15 dias | [VALIDAR] por regime/contrato |
| Recebimento definitivo | 30 dias | [VALIDAR] por regime/contrato |
| Inatividade | 5, 10 ou 15 dias | [SUGESTÃO DA FONTE] por prioridade |
| Retenção | 10 anos para grupos citados | [SUGESTÃO DA FONTE], depende da temporalidade |
| Upload em lote | 20 arquivos e 2 GB/operação | [SUGESTÃO DA FONTE] |
| Armazenamento/processo | 20 GB mínimo se houver limite | [SUGESTÃO DA FONTE] |
| Prazo de implantação | no mínimo 6 meses | [ORIGINAL] estimativa inicial, não plano validado |

## 7. Lacunas, inconsistências e pontos de esclarecimento

### 7.1 Governança do fluxo

1. **Fase, status e atividade estão misturados.** “Em vistoria”, “viável”, “aguardando manifestação” e “cancelado” têm naturezas distintas. Deve haver taxonomia separando macrofase, atividade, estado operacional, resultado e motivo de espera.
2. **Não há matriz completa de transições.** É preciso definir origem, destino, pré-condições, aprovador, documentos exigidos e possibilidade de retorno para cada fluxo/tipo de demanda.
3. **Responsável obrigatório na abertura conflita com designação após triagem.** Recomenda-se que o responsável técnico seja opcional na abertura e obrigatório antes de iniciar a primeira atividade técnica.
4. **Aprovação crítica não está totalmente definida.** A expressão “autoridade competente” exige matriz de alçadas e regras de delegação/substituição.
5. **Fluxos alternativos não foram modelados.** Locação, laudo, vistoria, manutenção, regularização e apoio técnico não devem percorrer automaticamente as 15 fases.

### 7.2 Priorização

6. **CPOF define prioridade, mas a abertura pode ocorrer antes dessa manifestação.** Deve haver prioridade proposta, prioridade homologada e prioridade temporária de emergência.
7. **Não foi definida fórmula de desempate da fila.** [RECOMENDAÇÃO] combinar criticidade, prazo externo, impacto operacional, antiguidade e prontidão documental, sem substituir a decisão humana.
8. **Não há revisão periódica da prioridade.** É necessário definir quem revisa, quando e como tratar uma prioridade vencida ou sem fundamento atual.

### 7.3 Documentos e registros oficiais

9. **Fonte oficial não definida.** Para cada dado/documento, deve-se decidir se a fonte de verdade é a plataforma, o SEI ou outro sistema.
10. **Nomenclatura rígida pode prejudicar uso.** O sistema deve gerar o nome padronizado pelos metadados, sem transferir a complexidade ao usuário.
11. **Exclusão de modelo de checklist conflita com preservação histórica.** Modelos usados devem ser versionados e inativados, não apagados.
12. **Comparação de DWG/RVT/IFC não tem viabilidade definida.** O critério deve limitar-se aos formatos suportados ou depender de visualizador especializado.
13. **Limites de upload são altos e não foram confrontados com rede, custo e infraestrutura.** É necessário teste de capacidade e política de armazenamento.
14. **Assinatura e validação digital carecem de serviço, escopo e responsabilidade definidos.** A validação técnica não equivale à validade jurídica do ato.

### 7.4 Contratos e medições

15. **Não há regra de cálculo completa.** Precisam ser definidos arredondamento, reajuste, retenção, glosa, impostos, supressão/acréscimo, saldo por item e medição acumulada.
16. **Não há segregação de funções formal.** Quem lança, atesta, aprova e autoriza pagamento deve ser definido por alçada.
17. **Aditivo solicitado, em análise, aprovado e formalizado não estão distinguidos.** Somente o instrumento formalizado deve alterar saldo, prazo ou quantitativo.
18. **Não foi definido o tratamento de medição após encerramento, cancelamento ou paralisação.**
19. **Pagamentos podem pertencer ao ERP.** A plataforma talvez deva apenas sincronizar ou registrar referência, evitando contabilidade paralela.

### 7.5 Operação offline e evidências

20. **Não há política de conflito na sincronização.** Deve-se definir idempotência, detecção de duplicidade, versão do registro e revisão manual de conflitos.
21. **Geolocalização obrigatória pode falhar.** É necessário fluxo excepcional para GPS indisponível, baixa precisão ou ambiente interno, com justificativa.
22. **Azimute depende de sensores e permissões do dispositivo.** Deve haver indicador de precisão e exceção justificada.
23. **Não há política de integridade da foto.** [RECOMENDAÇÃO] preservar original, metadados, hash e cadeia de custódia; qualquer anotação deve gerar derivado.
24. **Dados offline sensíveis exigem proteção local.** Deve-se definir criptografia, expiração, logout remoto e limpeza após sincronização.

### 7.6 Segurança, LGPD e retenção

25. **Não há inventário de dados pessoais nem definição de controlador, operadores e responsáveis.**
26. **Base legal, finalidade, transparência, direitos do titular e resposta a incidentes não foram definidas.**
27. **Classificação “sigiloso/sensível” precisa de política institucional.** A plataforma não deve inventar graus de sigilo.
28. **Prazo de 10 anos não é tabela de temporalidade aprovada.** É necessária validação da comissão e da gestão documental conforme a Lei Estadual nº 4.425/2018 e normas aplicáveis.
29. **Backup diário não define RPO, RTO, retenção, criptografia, teste de restauração e cópia fora do ambiente principal.**
30. **Logs podem conter dados pessoais e conteúdo sensível.** Precisam de retenção e acesso próprios.
31. **2FA aparece como recomendável em uma seção e obrigatório em outra.** O PRD adota a resposta específica do bloco 10 como requisito, sujeito a confirmação institucional.

### 7.7 Perfis externos

32. **Não está decidido quais órgãos usarão acesso direto e quais atuarão somente pelo SEI.**
33. **Não há processo de convite, validação de identidade, renovação e encerramento do acesso externo.**
34. **A contratada pode “substituir” documentos próprios, mas versões anteriores devem permanecer preservadas.**
35. **CPF/CNPJ aparece como filtro essencial, porém a autorização para consulta e exposição desses dados precisa ser definida.**

### 7.8 Indicadores e relatórios

36. **Os indicadores não têm fórmula, fonte, periodicidade, meta ou responsável.**
37. **“Produtividade” pode induzir comparação injusta entre demandas de complexidades diferentes.** Deve ser contextualizada por tipo, porte, disciplina, tempo em espera externa e retrabalho.
38. **Tempo total não separa tempo ativo de espera externa.** Ambos devem ser medidos.
39. **Relatórios personalizados podem expor campos restritos.** A exportação deve respeitar o mesmo controle de acesso da tela.

### 7.9 Implantação

40. **Não há estratégia de migração da planilha.** É necessário mapear, sanear, deduplicar, homologar e reconciliar dados.
41. **Não há definição de ambientes, suporte, monitoramento, responsáveis e acordo de operação.**
42. **Seis meses é incompatível com todo o escopo se interpretado como entrega integral.** O prazo só é plausível para um MVP bem delimitado, seguido de fases.
43. **A lista de documentos de referência está incompleta.** O item 12.4 ainda solicita coleta com “ASSIS”.
44. **Hospedagem não foi escolhida.** Deve considerar segurança pública, acesso remoto, soberania, custos, integração e capacidade da Diretoria de Informática.

## 8. Funcionalidades adicionais recomendadas

| Recomendação | Justificativa | Prioridade proposta |
|---|---|---|
| Catálogo de fluxos por tipo de demanda | Evita submeter todos os casos ao mesmo processo | MVP |
| Matriz de transição e alçadas | Impede avanços indevidos e decisões sem competência | MVP |
| Gestão de tarefas e dependências | Traduz fases em trabalho executável e mensurável | MVP |
| Calendário institucional e cálculo de dias úteis | Torna prazos confiáveis | MVP |
| Fila de triagem e painel “Meu trabalho” | Reduz navegação e facilita operação | MVP |
| Histórico da unidade, imóvel e intervenções | Atende à necessidade de relacionar processos | MVP |
| Migração assistida da planilha | Evita dupla operação indefinida | MVP |
| Identificador, QR code e link direto por processo | Facilita campo e consulta rápida | Fase 2 |
| Matriz RACI por atividade | Clarifica responsável, aprovador, consultado e informado | Fase 2 |
| Gestão de riscos do processo e da obra | Antecipa riscos técnicos, financeiros e de prazo | Fase 2 |
| Agenda integrada de vistorias e marcos | Automatiza planejamento de campo | Fase 2 |
| PWA offline, sem app nativo inicial | Atende campo e respeita o “app nativo adiável” | Fase 2 |
| Avaliação estruturada da contratada | Apoia histórico e futuras decisões dentro da legalidade | Fase 3 |
| Dicionário de indicadores | Evita divergência entre painéis e relatórios | MVP |
| Central de qualidade de dados | Detecta campos incompletos, vínculos quebrados e duplicidade | Fase 2 |
| Pacote de exportação para processo oficial | Facilita juntada no SEI antes de integração direta | MVP/Fase 2 |
| Gestão de consentimento de notificações | Evita excesso de alertas e mantém escalonamento crítico | MVP |
| Busca global com respeito às permissões | Localiza processo, unidade, contrato e documento com segurança | MVP |
| Gestão de incidentes e continuidade | Completa os requisitos de confiabilidade | MVP operacional |
| Ajuda contextual, glossário e treinamento guiado | Atende usuários com diferentes níveis de familiaridade | MVP |

## 9. Recomendações de UX/UI

1. Dashboard por perfil, sem uma tela inicial genérica para todos.
2. Navegação principal por “Meu trabalho”, “Processos”, “Projetos”, “Obras e contratos”, “Campo”, “Documentos”, “Relatórios” e “Administração”.
3. Página do processo com cabeçalho fixo, fase, prioridade, prazo, responsável e abas contextuais.
4. Linha do tempo como visão de histórico, separada do quadro de tarefas.
5. Assistente de abertura em etapas curtas, com salvamento automático e validação progressiva.
6. Status e prioridades sempre acompanhados de texto e ícone, sem depender somente de cor.
7. Tabelas com filtros salvos, colunas configuráveis, ordenação, paginação e exportação autorizada.
8. Ações primárias visíveis e ações críticas protegidas por confirmação, motivo e permissão.
9. Modo de campo com botões grandes, poucos campos por tela, captura rápida e estado de sincronização explícito.
10. Mensagens de erro com orientação de correção e preservação dos dados digitados.
11. Compatibilidade com teclado, leitores de tela, zoom, contraste e redução de movimento.
12. Microinterações sutis limitadas a feedback de salvamento, transição, progresso e alerta.
13. Referência de familiaridade no SEI sem copiar limitações ou reproduzir sua arquitetura.

## 10. Priorização original interpretada

### Must — obrigatório no MVP segundo o workshop

- abertura e cadastro;
- categorização e prioridade;
- controle de fases e status;
- responsáveis e equipes;
- upload e gestão de documentos;
- aprovações e despachos;
- alertas e notificações.

### Should — importante

- versionamento documental;
- fotografia georreferenciada;
- checklists configuráveis;
- relatório automático de fiscalização;
- cronograma físico-financeiro;
- não conformidades;
- dashboard gerencial.

### Could — desejável

- medições parciais;
- geração automática de documentos;
- integração com SEI/protocolo;
- integração com licitação;
- mapa georreferenciado;
- portal de contratadas;
- assinatura digital integrada.

### Won’t for now — adiado

- aplicativo móvel nativo iOS/Android.

> [RECOMENDAÇÃO] A operação offline pode ser entregue por PWA responsiva, sem contrariar o adiamento do aplicativo nativo.

## 11. Decisões necessárias antes do desenvolvimento

### Decisões bloqueadoras do MVP

1. Quais tipos de demanda entram no primeiro fluxo?
2. Qual é a matriz de fase/status/transição de cada tipo?
3. Quem pode abrir, triar, priorizar, designar, aprovar e encerrar?
4. O que permanece como registro oficial no SEI?
5. Quais dados da planilha serão migrados e qual será a data de corte?
6. Quais níveis de acesso serão oficialmente adotados?
7. Qual infraestrutura, domínio, autenticação e equipe operacional serão usados?
8. Qual política de retenção e temporalidade será aplicada?
9. Quais indicadores terão fórmula e meta no primeiro ciclo?
10. Qual estratégia de implantação, treinamento, piloto e suporte será adotada?

### Decisões que podem ser fechadas durante fases posteriores

- APIs e disponibilidade técnica das integrações externas;
- serviço de assinatura/validação digital;
- visualização especializada de CAD/BIM;
- portal completo de contratadas;
- publicação no portal da transparência;
- aplicativo móvel nativo.

## 12. Conclusão da análise

A documentação cobre de forma rica o domínio e identifica corretamente os principais problemas. Ela ainda não constitui especificação implementável sem decisões adicionais porque mistura requisitos confirmados, exemplos, recomendações e respostas em aberto. Os maiores riscos são escopo excessivo, ausência de uma máquina de estados aprovada, indefinição da fonte oficial em relação ao SEI, falta de política de temporalidade e regras incompletas para medição, acesso externo, operação offline e segurança.

O PRD da Etapa 2 resolve essas lacunas por modelagem e critérios verificáveis, sem transformar premissas em regras institucionais. Toda decisão ainda não confirmada é marcada para validação.

## 13. Situação das lacunas após o questionário (30/11/2026)

As 44 lacunas da seção 7 foram tratadas no questionário (decisões D01–D46, em `DECISOES-questionario.md`). **Resolvida** = decisão de produto tomada. **Adiada** = decisão de deixar para fase posterior. **Pendente** = depende de área institucional ou da Fase 0.

| Lacuna | Situação | Decisão |
|---|---|---|
| 1. Fase, status e atividade misturados | Resolvida | D10 |
| 2. Matriz de transições | Resolvida (detalhe dos fluxos na Fase 0) | D08, D09 |
| 3. Responsável na abertura × triagem | Resolvida | D13 |
| 4. Aprovação crítica e alçadas | Resolvida | D09 |
| 5. Fluxos alternativos | Resolvida (3 fluxos + simplificado) | D01, D08 |
| 6. Prioridade antes do CPOF | Resolvida | D05, D06 |
| 7. Desempate da fila | Resolvida | D14 |
| 8. Revisão da prioridade | Resolvida | D15 |
| 9. Fonte oficial SEI × plataforma | Resolvida | D02 |
| 10. Nomenclatura rígida | Resolvida | D16 |
| 11. Exclusão de modelo de checklist | Resolvida | PRD (versionar e inativar), D12 |
| 12. Comparação de CAD/BIM | Resolvida | D19 |
| 13. Limites de upload | Resolvida (teste de capacidade antes da produção) | D17 |
| 14. Assinatura digital | Resolvida (manual no MVP, automática na Fase 3) | D18 |
| 15. Regras de cálculo da medição | Adiada para a Fase 3 | D24 |
| 16. Segregação de funções na medição | Resolvida (confirmar com área de contratos) | D25 |
| 17. Aditivos solicitados × formalizados | Adiada para a Fase 3 | D24 |
| 18. Medição após encerramento/paralisação | Adiada para a Fase 3 | D24 |
| 19. Pagamentos no ERP | Resolvida (referência do pagamento) | D25 |
| 20. Conflito na sincronização | Resolvida (fila de conflitos na Fase 2) | D23, D34 |
| 21. GPS indisponível | Resolvida | D21 |
| 22. Azimute | Resolvida | D21 |
| 23. Integridade da foto | Resolvida (valor jurídico pendente) | D22 |
| 24. Proteção de dados offline | Resolvida | D20 |
| 25. Inventário de dados pessoais | Adiada para após a produção (risco aberto) | D37 |
| 26. Base legal e direitos do titular | Adiada para após a produção (risco aberto) | D37 |
| 27. Classificação de sigilo | Resolvida (validar com segurança institucional) | D26 |
| 28. Temporalidade | Resolvida (guarda sem descarte até a tabela) | D27 |
| 29. Backup, RPO e RTO | Resolvida | D28, D29 |
| 30. Retenção de logs | Parcial: auditoria segue o processo; retenção de logs técnicos pendente | D27 |
| 31. 2FA contraditório | Resolvida, com desvio do requisito 10.5 | D32, D33, D42 |
| 32. Órgãos com acesso direto | Resolvida (todos no MVP) | D41 |
| 33. Convite e encerramento de acesso externo | Resolvida | D42 |
| 34. Substituição de documentos pela contratada | Resolvida (versões preservadas) | D41, RN-008 |
| 35. Consulta por CPF/CNPJ | Resolvida (mascaramento por permissão) | D26 |
| 36. Indicadores sem fórmula e meta | Resolvida (metas após 3 meses) | D43 |
| 37. Produtividade injusta | Resolvida | D36 |
| 38. Tempo ativo × espera externa | Resolvida | D36, D43 |
| 39. Relatórios personalizados e permissões | Resolvida | PRD RF-121D |
| 40. Migração da planilha | Resolvida (inventário na Fase 0) | D38 |
| 41. Ambientes, suporte e operação | Parcial: ambientes e revisão definidos; suporte operacional pendente | D29, D30, D39 |
| 42. Prazo de 6 meses | Resolvida (3 entregas + piloto) | D46 |
| 43. Documentos de referência incompletos | Pendente (Fase 0) | — |
| 44. Hospedagem | Resolvida | D29, D30, D31 |

---

**Nota de fonte:** o conteúdo do documento original foi resumido e reformulado. Content was rephrased for compliance with licensing restrictions.
