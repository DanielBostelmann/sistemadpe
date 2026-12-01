# Fase 0 · Documento 04 · Matriz detalhada de ações por perfil

**Projeto:** sistemadpe, plataforma da Divisão de Projetos Estruturais (DPE) da PMRO
**Atende:** PRD v2.0, seção 4.3 ("a matriz detalhada deve ser homologada antes do desenvolvimento") e item 14 da seção 19.2
**Base:** `docs/prd/ETAPA-2-PRD-completo.md` (seções 4, 5 e 7), `docs/prd/DECISOES-questionario.md` (D01 a D46) e `docs/prd/ETAPA-1-analise-documentacao.md` (seção 4)
**Versão:** 0.1, proposta para homologação pela Chefia da DPE
**Precedência:** as decisões D01 a D46 prevalecem sobre este documento. Em caso de conflito, vale a decisão e este documento deve ser corrigido.

> **Marcações usadas**
>
> - **[Dnn]** regra que vem da decisão Dnn do questionário.
> - **[ORI]** regra que vem do workshop (via ETAPA-1 ou PRD).
> - **[RF-nnn] / [RN-nnn]** requisito ou regra de negócio do PRD v2.0.
> - **[REC]** recomendação técnica deste documento, sem conteúdo institucional.
> - **[VAL-nn]** premissa deste documento que depende da Chefia da DPE. O número remete ao item da seção 6.

---

## 0. Como transformar a matriz em política no servidor

Cada célula das tabelas é uma regra de concessão para o trio (perfil, objeto, ação). Ausência de concessão significa negação. A verificação ocorre no servidor, em cada caso de uso, e nunca somente na interface [PRD 4.1][PRD 12.2A item 3].

**Ordem de avaliação.** Todas as verificações abaixo precisam passar. A primeira que falhar nega a ação e gera evento de auditoria (regra T-06).

1. **Sessão:** conta ativa, dentro da vigência, não bloqueada, com segundo fator quando exigido na produção [D33][D42].
2. **Concessão:** existe célula diferente de "—" para o perfil, o objeto e a ação.
3. **Condição da célula:** V, U, P, D, H, L, A ou R satisfeita (legenda 1.3).
4. **Nível de acesso do objeto:** o usuário está na audiência do nível (1.5) e os dados pessoais são mascarados quando aplicável [D26].
5. **Alçada e segregação:** regras da seção 3 (atos críticos, triagem, prioridade, medição, níveis, ranking, lições).
6. **Estado do registro:** registro aprovado, encerrado, assinado, enviado em pacote ou de processo encerrado aceita somente leitura, nova versão ou adendo [RN-008][D23].
7. **Negações transversais:** regras da seção 4.

**Usuário com mais de um perfil** [RF-003]. As concessões dos perfis se somam. As negações e a segregação de funções são avaliadas pela pessoa, e não pelo perfil. Exemplo: quem atestou uma medição como fiscal não a aprova como gestor, mesmo tendo os dois perfis [D25].

**Automação.** Rotinas agendadas e integrações usam conta técnica sem nenhuma concessão de "aprovar", "devolver" ou "cancelar" [PRD 9.3].

---

## 1. Convenções

### 1.1 Perfis

| Código | Perfil | Grupo | Escopo base | Ativo a partir de [D46] | Segundo fator na produção |
|---|---|---|---|---|---|
| ADM | Administrador do sistema | Interno DPE | Configuração técnica, contas e parâmetros | Entrega 1 | Obrigatório [D33] |
| CHE | Chefe da DPE | Interno DPE | Toda a DPE | Entrega 1 | Obrigatório [D33] |
| SUB | Subchefe da DPE | Interno DPE | Toda a DPE; aprova atos críticos só com delegação [PRD 5.4.4] | Entrega 1 | Obrigatório [D33] |
| TEC | Engenheiro, arquiteto ou projetista | Interno DPE | Processos da DPE; atos técnicos limitados à disciplina e ao vínculo [RN-007] | Entrega 1 | Opcional [D33] |
| FIS | Fiscal de obra | Interno DPE | Obras, vistorias e contratos em que está designado | Entrega 2 | Opcional [D33] |
| GCT | Gestor de contrato | Interno DPE | Contratos em que está designado | Entrega 2 | Opcional [D33] |
| AUX | Auxiliar administrativo | Interno DPE | Triagem nível 1, cadastro, tramitação e documentos | Entrega 1 | Opcional [D33] |
| DEM | Demandante | Unidade da PMRO | Unidade à qual está vinculado [D03] | Entrega 1 | Opcional [D33] |
| CPO | CPOF | Setor interno com papel fixo no fluxo | Processos aguardando homologação ou ratificação de prioridade [D05][D06] | Entrega 1 | Opcional [D42] |
| SPM | Setor interno da PMRO (DOF, DAAL e demais) | Externo à DPE [D41] | Itens compartilhados explicitamente [D42] | Entrega 3 | Opcional [D42] |
| OEX | Órgão externo (SESDEC, DER, SEOSP, PGE, SUPEL e outros) | Externo à DPE [D41] | Itens compartilhados explicitamente [D42] | Entrega 3 | Obrigatório para órgão externo ao Estado [D42]; demais [VAL-10] |
| CTD | Empresa contratada | Externo [D41] | Próprio contrato: contrato mínimo, OS, pendências e NC [D41] | Entrega 3 | Obrigatório [D42] |
| AUD | Auditor ou controle interno | Externo à DPE [D41] | Escopo de auditoria concedido explicitamente | Entrega 3 | [VAL-10] |

**Fiscal de contrato.** Este documento não cria um perfil "fiscal de contrato" separado. O PRD 4.2 reúne "gestor/fiscal de contrato" em uma linha, mas D25 separa quem atesta (fiscal) de quem aprova (gestor). A função de fiscal do contrato decorre da **designação** registrada no contrato mínimo [D24][RF-092], atribuída a usuário com perfil FIS ou TEC. Nas tabelas, a linha FIS com valor V significa "fiscal designado no contrato ou na obra" [VAL-01].

**Quem é "externo".** As regras de D42 (patrocinador, validade, sem busca geral, download restrito) valem para SPM, OEX, CTD e AUD. O DEM é usuário interno da PMRO vinculado à unidade, criado sem convite externo [D03][D32], mas também não tem busca geral fora da própria unidade (regra T-04). O CPO atua desde a Entrega 1 com escopo definido pela função; a partir da Entrega 3, recomenda-se que o acesso do CPOF tenha a Chefia como patrocinadora [VAL-06].

**Vínculos.** Os papéis abaixo dão o valor V nas tabelas. Todo vínculo tem início, fim e autor; vínculo vencido ou revogado não autoriza nada [RF-008][M01 aceite].

| Vínculo | Significado | Origem |
|---|---|---|
| RP | Responsável principal do processo | [D13][RF-021C] |
| TT | Técnico designado da triagem (nível 2), responsável provisório até a aceitação | [D07][D13] |
| RD | Responsável por disciplina ou por tarefa | [RF-028] |
| RV | Revisor ou responsável técnico da disciplina | [D09][RF-038] |
| EQ | Membro designado da equipe do processo | [RF-028] |
| FD | Fiscal designado no contrato ou na obra | [D24][RF-092] |
| GD | Gestor designado no contrato | [D24][RF-092] |
| PT | Patrocinador de um acesso externo | [D42][RF-008A] |
| CP | Item compartilhado explicitamente com um externo | [D42] |
| UV | Unidade à qual o demandante está vinculado | [D03] |

### 1.2 Ações

As 12 ações vêm do PRD 4.3. As siglas são usadas nos cabeçalhos das tabelas.

| Sigla | Ação | O que significa na plataforma |
|---|---|---|
| Vis | visualizar | Ler registro, lista, metadados e pré-visualização de PDF ou imagem dentro do escopo. Inclui pesquisar dentro do escopo. |
| Cri | criar | Criar registro novo, inclusive rascunho. |
| Edi | editar | Alterar registro ainda editável. Nunca altera versão histórica, registro aprovado ou evento de auditoria. |
| Sub | submeter | Enviar para a etapa seguinte: enviar solicitação, concluir tarefa, submeter entrega, atestar e enviar medição, notificar NC, responder comunicação. |
| Apr | aprovar | Decisão de mérito: concluir nível de triagem, aceitar, homologar, ratificar, aprovar entrega ou transição crítica, aprovar medição, verificar e encerrar NC, publicar lição, aprovar parâmetro. |
| Dev | devolver | Retornar ao autor com motivo obrigatório, preservando o que foi enviado. |
| Can | cancelar | Encerrar sem conclusão, com motivo: não aceitar solicitação, cancelar processo, NC, vistoria ou comunicação, revogar acesso ou delegação. |
| Ina | inativar | Exclusão lógica ou inativação com motivo (conta, item de catálogo, modelo, foto, rascunho). Nunca é exclusão física [RN-009][D27]. |
| Exp | exportar | Gerar CSV, XLSX ou PDF de listas, relatórios e painéis [RF-119][RN-020]. |
| Bai | baixar | Baixar arquivo original ou versão [RF-055]. |
| Com | compartilhar | Dar acesso a um item para outra pessoa, setor ou órgão; encaminhar; liberar download restrito [D42]. |
| Adm | administrar | Configurar o módulo: modelos, catálogos, parâmetros, dispositivos, integrações. |

### 1.3 Legenda dos valores das células

| Valor | Significado |
|---|---|
| **S** | Sempre, dentro do escopo base do perfil (1.4). |
| **U** | Somente objetos da unidade à qual o usuário está vinculado. |
| **V** | Somente se vinculado ao processo, contrato ou item (tabela de vínculos). Para externos, somente item compartilhado explicitamente. |
| **P** | Somente registros próprios (autor ou titular). |
| **D** | Somente com delegação formal válida para o ato [RF-008]. |
| **H** | Somente com habilitação específica concedida pela Chefia e registrada (ex.: "auxiliar autorizado" de D09 e D25; "servidor designado" de D32). |
| **L** | Baixar somente item compartilhado; se o documento for restrito, só com liberação do patrocinador [D42]. |
| **A** | Prepara a alteração; ela só vigora após aprovação da Chefia, com motivo e data de vigência [D12]. |
| **R** | Visão reduzida, com os campos definidos na nota da tabela, sem notas internas e com dados pessoais de terceiros mascarados. |
| **—** | Negado. |

Valores ligados por "+" exigem todas as condições (ex.: V+P = vinculado e autor). Números sobrescritos remetem às notas logo abaixo de cada tabela. Nenhum valor dispensa o nível de acesso (1.5), o estado do registro e as regras transversais (seção 4).

### 1.4 Regra de escopo por perfil (ABAC)

| Perfil | Unidade | Vínculo | Disciplina | Contrato | Nível de acesso sem inclusão nominal (1.5) | Patrocínio [D42] |
|---|---|---|---|---|---|---|
| ADM | Não se aplica | Não se aplica | Não se aplica | Não se aplica | Nenhum conteúdo de processo, documento ou medição [VAL-05] | Não |
| CHE | Toda a DPE | Não exigido | Aprovação de entrega de disciplina só com competência registrada [D09] | Todos | 1 a 5 [VAL-03] | Não |
| SUB | Toda a DPE | Não exigido para ver; atos críticos com delegação | Igual ao CHE | Todos | 1 a 4; nível 5 por inclusão nominal [VAL-03] | Não |
| TEC | DPE | Exigido para editar, submeter e aprovar | Competência registrada (RF-002) para aprovar e revisar | Somente se designado fiscal | 1 sempre [VAL-02]; 2 e 3 com vínculo; 4 e 5 por inclusão nominal | Não |
| FIS | DPE | Exigido (obra, processo ou contrato) | Não se aplica | FD | Igual ao TEC | Não |
| GCT | DPE | Exigido (contrato) | Não se aplica | GD | Igual ao TEC | Não |
| AUX | DPE | Não exigido para triagem nível 1 e cadastro | Não se aplica | Não se aplica | 1 sempre; 2 e 3 com vínculo [VAL-03] | Não |
| DEM | Unidade vinculada [D03] | Solicitações e processos da unidade | Não se aplica | Não se aplica | Visão do demandante nos níveis 1 e 2 dos processos da unidade; 3 a 5 negados [VAL-03] | Não |
| CPO | Não se aplica | Processo na fila de homologação ou ratificação | Não se aplica | Não se aplica | R dos processos na fila [VAL-23] | Chefia, a partir da Entrega 3 [VAL-06] |
| SPM | Setor de lotação | CP | Não se aplica | CP | Somente o compartilhado; restritos sem download (L) | Obrigatório |
| OEX | Órgão | CP | Não se aplica | CP | Somente o compartilhado; restritos sem download (L) | Obrigatório |
| CTD | Empresa | Contrato próprio e itens CP | Não se aplica | Próprio | Somente o compartilhado; restritos sem download (L) | Obrigatório |
| AUD | Não se aplica | Escopo de auditoria CP | Não se aplica | Escopo | Escopo concedido; 4 e 5 só com autorização da Chefia [VAL-03] | Obrigatório [VAL-06] |

Todo externo tem validade máxima de 12 meses ou até o fim do contrato ou vínculo, o que vier primeiro, e é bloqueado após 90 dias sem uso [D42]. Ambos os prazos são editáveis pela governança [D12].

### 1.5 Audiência por nível de acesso [D26]

Os cinco níveis controlam somente a visibilidade na plataforma e não equivalem à classificação da Lei nº 12.527/2011. Documento com classificação formal (reservado, secreto, ultrassecreto) não é armazenado no MVP; a plataforma guarda só a referência [D26][RN-036]. A tabela abaixo é a interpretação proposta de cada nível [VAL-03].

| Nível | Quem vê (além de cumprir a célula da ação) | Externos (SPM, OEX, CTD, AUD) | Padrão |
|---|---|---|---|
| 1 Interno autorizado | Toda a equipe da DPE (CHE, SUB, TEC, FIS, GCT, AUX); DEM em visão do demandante se o processo é da unidade; CPO em visão reduzida se o processo está na fila | Somente item compartilhado | Processo novo [D26] |
| 2 Restrito por unidade | CHE, SUB, equipe da DPE com vínculo ao processo e DEM da unidade demandante ou beneficiada | Somente item compartilhado; download só com liberação (L) | Não há |
| 3 Restrito por processo | CHE, SUB e equipe da DPE com vínculo ativo no processo; DEM não vê | Somente compartilhamento nominal; download só com liberação (L) | Orçamento estimativo e composições antes da fase pública [D26] |
| 4 Restrito à chefia | CHE, SUB e pessoas incluídas nominalmente pela Chefia | Somente com inclusão nominal pela Chefia; download só com liberação (L) | Não há |
| 5 Sigiloso/sensível | CHE e pessoas incluídas nominalmente; cada visualização é auditada [M16 aceite] | Somente com inclusão nominal pela Chefia; download só com liberação (L) | Não há |

- Documento pode ter nível mais restritivo que o processo, nunca menos [D26].
- Quando o nível do processo sobe para 4 ou 5, os vínculos ativos (RP, RD, RV) entram automaticamente na lista nominal, salvo exclusão expressa pela Chefia [REC][VAL-03].
- Lição aprendida herda o nível do processo de origem [D44].
- CPF, telefone, endereço e e-mail pessoal aparecem mascarados para quem não tem permissão de dados pessoais (3.5.2) [D26].

---

## 2. Matrizes por módulo

Cabeçalho comum: **Vis** visualizar, **Cri** criar, **Edi** editar, **Sub** submeter, **Apr** aprovar, **Dev** devolver, **Can** cancelar, **Ina** inativar, **Exp** exportar, **Bai** baixar, **Com** compartilhar, **Adm** administrar.

Quando uma linha reúne perfis ("TEC, FIS, GCT"), a regra vale para cada um deles isoladamente.

### 2.1 M01 · Identidade e administração

#### 2.1.1 Contas, perfis e vínculos [RF-001 a RF-004D, RF-006]

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | S | S¹ | S¹ | — | — | — | — | S² | S | — | — | S³ |
| CHE | S | — | — | — | S⁴ | S⁴ | — | S² | S | — | — | — |
| SUB | S | — | — | — | — | — | — | D² | S | — | — | — |
| AUX | H¹ | H¹ | H¹ | — | — | — | — | — | — | — | — | — |
| TEC, FIS, GCT | P⁵ | — | P⁵ | — | — | — | — | — | — | — | — | — |
| DEM, CPO, SPM, OEX, CTD | P⁵ | — | P⁵ | — | — | — | — | — | — | — | — | — |
| AUD | V⁶ | — | — | — | — | — | — | — | V⁶ | — | — | — |

1. Contas são criadas só pelo administrador ou por servidor designado pela Chefia (H), sem cadastro aberto [D32][RF-004A]. Ninguém atribui perfil a si mesmo. A concessão dos perfis ADM, CHE e SUB depende de aprovação da Chefia [VAL-11].
2. Bloquear, inativar e reativar conta, com motivo. Conta de desligado é inativada e mantém a identificação ligada aos atos [D27].
3. Desbloqueio, troca do aparelho autenticador (somente pelo administrador) [RF-004B]. Parâmetros de login (tentativas, sessão, senha) seguem A [D12][D32].
4. Revisão trimestral das contas ativas, com registro do resultado [D33][RF-004D]; aprovação ou recusa da concessão de perfil crítico [VAL-11].
5. Próprio cadastro: ver dados e perfis, trocar senha, ativar segundo fator opcional. O usuário não altera os próprios perfis, unidade ou vigência.
6. Lista de contas e histórico de concessões no escopo de auditoria, com dados pessoais mascarados [D26].

#### 2.1.2 Delegações e substituições [RF-008]

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | S | — | — | — | — | — | — | — | S | — | — | — |
| CHE | S | S¹ | S² | — | — | — | S³ | — | S | — | — | — |
| SUB | P | —⁴ | — | — | — | — | — | — | — | — | — | — |
| TEC, FIS, GCT, AUX | P | — | — | — | — | — | — | — | — | — | — | — |
| DEM, CPO, SPM, OEX, CTD | — | — | — | — | — | — | — | — | — | — | — | — |
| AUD | V | — | — | — | — | — | — | — | V | — | — | — |

1. O concedente é a Chefia. A delegação registra concedente, delegado, início, fim e escopo (atos de 5.4.4, nível 3 da triagem, aprovação de parâmetros, medição no caso de D25 item 5, revisão de lições) [PRD 4.1][D07][D12][D44].
2. Edição só antes do início da vigência. Depois disso, apenas encerramento antecipado.
3. Revogar ou encerrar antecipadamente. Delegação expirada deixa de autorizar sem ação humana [M01 aceite].
4. Subdelegação negada. Quem pode receber delegação e se há substituição automática do Chefe em afastamento ficam para validação [VAL-12].

#### 2.1.3 Acesso externo e patrocínio [RF-008A a RF-008D][D41][D42] (Entrega 3)

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | S | — | — | — | S¹ | S¹ | S² | S² | S | — | — | S³ |
| CHE | S | S⁴ | P | P⁵ | — | — | S² | S² | S | — | S⁶ | — |
| SUB | S | S⁴ | P | P⁵ | — | — | S² | S² | S | — | S⁶ | — |
| TEC, FIS, GCT | P | V⁴ | P | P⁵ | — | — | P² | — | P | — | P⁶ | — |
| AUX | — | —⁷ | — | — | — | — | — | — | — | — | — | — |
| DEM, CPO | — | — | — | — | — | — | — | — | — | — | — | — |
| SPM, OEX, CTD, AUD | P⁸ | — | — | — | — | — | — | — | — | — | — | — |

1. Validar identidade e vínculo do externo e ativar a conta, ou recusar com motivo [RF-008B]. A conta não ativa antes da aprovação do patrocinador e da validação [M01 aceite]. Quem valida [VAL-08].
2. Revogar ou bloquear a qualquer tempo, com motivo; o patrocinador revoga os acessos que patrocina. Bloqueio automático após 90 dias sem uso, com aviso ao patrocinador [D42][RF-008D].
3. Prazos de validade (12 meses) e de inatividade (90 dias) seguem A [D12][D42].
4. O patrocinador convida e responde pelo acesso [D42]. TEC, FIS e GCT só convidam para processos ou contratos em que têm vínculo; CHE e SUB para qualquer processo ou contrato [VAL-07].
5. Submeter o convite para validação e renovar o acesso antes do vencimento [D42][RF-008C].
6. Definir o escopo compartilhado (processos, contratos, documentos) e liberar download de documento restrito para o externo [D42].
7. Auxiliar não patrocina [VAL-07].
8. O externo vê o próprio convite, escopo e vigência.

Se o patrocinador for inativado, os acessos que ele patrocina precisam de novo patrocinador [VAL-07].

#### 2.1.4 Parâmetros e governança [RF-007][D12]

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | S | A¹ | A¹ | A¹ | — | — | P² | — | S | — | — | A |
| CHE | S | S | S | S | S³ | S | P² | — | S | — | — | — |
| SUB | S | S | S | S | D³ | D | P² | — | S | — | — | — |
| TEC, FIS, GCT, AUX | R⁴ | — | — | — | — | — | — | — | — | — | — | — |
| DEM, CPO, SPM, OEX, CTD | — | — | — | — | — | — | — | — | — | — | — | — |
| AUD | V | — | — | — | — | — | — | — | V | — | — | — |

1. O administrador prepara; a alteração vigora só após aprovação da Chefia, com motivo, data de início e valores anterior e novo [D12].
2. Cancelar proposta própria ainda não aprovada.
3. Aprovar alteração de prazo, limite, peso, alerta, modelo de checklist ou fluxo. Prazos em curso mantêm a regra anterior; processos em andamento ficam na versão inicial, salvo migração aprovada [D12][RN-030]. Se a mesma pessoa pode preparar e aprovar [VAL-13].
4. Consulta dos valores vigentes que afetam o trabalho (prazos, limites de arquivo, pesos).

### 2.2 M02 · Cadastros mestres e estrutura organizacional [RF-009 a RF-015B]

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | S | S | S | — | — | — | — | S¹ | S | — | — | S² |
| CHE | S | S | S | — | S³ | S³ | — | S¹ | S | — | — | — |
| SUB | S | S | S | — | D³ | D³ | — | D¹ | S | — | — | — |
| TEC, FIS | S | — | — | — | — | — | — | — | S | — | — | — |
| GCT | S | V⁴ | V⁴ | — | — | — | — | — | S | — | — | — |
| AUX | S | S⁵ | S⁵ | — | S⁶ | — | — | — | S | — | — | — |
| DEM | U⁷ | — | — | — | — | — | — | — | — | — | — | — |
| CPO | R⁸ | — | — | — | — | — | — | — | — | — | — | — |
| SPM, OEX | V⁸ | — | — | — | — | — | — | — | — | — | — | — |
| CTD | P⁹ | — | — | — | — | — | — | — | — | — | — | — |
| AUD | V | — | — | — | — | — | — | — | V | — | — | — |

1. Inativar item com motivo. Item já usado nunca é apagado e processos antigos mantêm o rótulo da época [RF-014][M02 aceite].
2. Catálogos (disciplinas, tipos, subtipos, prioridades, motivos, tipos documentais, porte e pesos) e calendário. Alteração com efeito em prazo ou peso segue A [D12][D36]. O organograma é gerado do cadastro, sem edição paralela [RF-015B].
3. Aprovar alteração do calendário de dias úteis e de catálogo com efeito em prazo [RF-013][D12][VAL-15].
4. Empresas, representantes e responsáveis técnicos dos contratos em que é gestor designado. Representante cadastrado não recebe acesso automaticamente [M02 aceite][VAL-14].
5. Unidades, imóveis e empresas [VAL-14].
6. Decidir possível duplicidade: manter separado ou vincular, sem fusão automática [RF-015][VAL-14].
7. Unidades e imóveis da própria unidade.
8. Somente nome, sigla e município das unidades citadas nos itens a que tem acesso.
9. Dados cadastrais da própria empresa. Pedido de correção por comunicação (M07).

O organograma (Entrega 3) é visível a toda a equipe da DPE. Contatos de pessoas seguem o mascaramento de 3.5.2.

### 2.3 M03 · Solicitações e triagem [RF-016 a RF-025]

Detalhe dos níveis de triagem em 3.2 e da prioridade em 3.3.

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | — | — | — | — | — | — | — | — | — | — | — | A¹ |
| CHE | S | S | S | P | S² | S | S³ | P⁴ | S | S | — | — |
| SUB | S | S | S | P | D² | S | D³ | P⁴ | S | S | — | — |
| TEC | S | S | V⁵ | P | V² | V | — | P⁴ | S | S | — | — |
| FIS, GCT | S | S | P | P | — | — | — | P⁴ | S | S | — | — |
| AUX | S | S | S⁶ | P | S² | S | — | P⁴ | S | S | — | — |
| DEM | U⁷ | U⁸ | U⁹ | U | — | — | P¹⁰ | P⁴ | U | U | — | — |
| CPO | R¹¹ | — | — | — | — | — | — | — | — | — | — | — |
| SPM, OEX, CTD | — | — | — | — | — | — | — | — | — | — | — | — |
| AUD | V | — | — | — | — | — | — | — | V | L | — | — |

1. Formulários por tipo, campos condicionais e documentos mínimos seguem A [D12][RF-019].
2. Concluir o nível de triagem do próprio papel: AUX nível 1; TEC nível 2 quando técnico designado da triagem (TT); CHE nível 3; SUB nível 3 com delegação [D07].
3. Não aceitar ou indeferir a solicitação, com motivo [RF-025]. Ato do nível 3 [VAL-18]. A solicitação não aceita mantém só o protocolo [D04].
4. Inativar rascunho próprio (exclusão lógica). Depois do envio, ninguém inativa a solicitação: ela é devolvida, não aceita ou aceita.
5. Dados técnicos (tipo, subtipo, porte, requisitos) quando TT.
6. Correção de cadastro, unidade e documentos na conferência do nível 1, com antes e depois.
7. Solicitações e processos da unidade vinculada, em visão do demandante, sem notas internas [D03][ORI]. Unidade inteira ou só as próprias [VAL-16].
8. Somente para a unidade vinculada [D03][M03 aceite]. O formulário não tem campo de prioridade nem de responsável [D05][D13].
9. Somente em rascunho ou em "devolvido para complementação" [D10].
10. Desistir da solicitação enviada antes do início da triagem [VAL-17].
11. Número, unidade, objeto, urgência e prazos informados, prioridade proposta e fundamento, dos processos na fila de homologação ou ratificação [D05][VAL-23].

### 2.4 M04 · Processo, fases, tarefas e estados [RF-026 a RF-036]

Atos críticos e alçadas em 3.1.

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | — | — | — | — | — | — | — | — | — | — | — | A¹ |
| CHE | S | S | S | S | S² | S | S² | S³ | S | S | S⁴ | — |
| SUB | S | S | S | S | D² | S | D² | S³ | S | S | S⁴ | — |
| TEC | S | V⁵ | V | V⁶ | V⁷ | V⁷ | — | V³ | S | S | V⁴ | — |
| FIS, GCT | S | V⁵ | V | V⁶ | — | — | — | V³ | S | S | V⁴ | — |
| AUX | S | H⁸ | H⁸ | H⁸ | — | — | — | — | S | S | — | — |
| DEM | R⁹ | — | — | U¹⁰ | — | — | — | — | — | — | — | — |
| CPO | R¹¹ | — | — | — | — | — | — | — | — | — | — | — |
| SPM, OEX | R¹² | — | — | — | — | — | — | — | — | — | — | — |
| CTD | — | — | — | — | — | — | — | — | — | — | — | — |
| AUD | V | — | — | — | — | — | — | — | V | L | — | — |

1. Nova versão de fluxo (F0 a F3) segue A; alterar modelo não modifica processos iniciados [D12][RF-036].
2. Transições críticas da matriz 5.4.4 (viabilidade, aprovação final, envio de pacote, suspender, sobrestar, cancelar, reabrir, recebimento, encerramento, aceite de exceção) [D09]. Ver 3.1.
3. Inativar, com motivo, tarefa criada por engano e ainda não iniciada. Tarefa concluída nunca é inativada.
4. Compartilhar o processo ou item com setor ou órgão exige patrocinador (2.1.3). TEC, FIS e GCT compartilham só itens dos processos em que têm vínculo.
5. RP cria qualquer tarefa do processo; RD cria tarefas da sua disciplina. Tarefa técnica só inicia com responsável [D13][RN-028]. RP reatribui tarefas com justificativa [RF-035].
6. Concluir a própria tarefa [D09]; submeter fase para aprovação; registrar estado de espera com motivo e prazo [D10][VAL-26].
7. Revisor da disciplina aprova ou devolve etapa da sua disciplina [D09]. A aprovação da entrega técnica fica em M05.
8. Transições administrativas simples por auxiliar autorizado: registrar envio, juntar documento, mudar para "aguardando" com motivo e prazo; criar tarefa administrativa [D09][D10].
9. Fase, estado, prazos informados ao demandante e pendências dirigidas à unidade, sem notas internas [ORI].
10. Responder pendência dirigida à unidade (registro em M07).
11. Dados do processo necessários à homologação (nota 11 de 2.3).
12. Fase e estado somente de processo compartilhado com o setor ou órgão.

### 2.5 M05 · Projetos e entregas técnicas [RF-037 a RF-043]

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | — | — | — | — | — | — | — | — | — | — | — | — |
| CHE | S | S | —¹ | — | S² | S² | — | — | S | S | S | — |
| SUB | S | S | —¹ | — | D² | D² | — | — | S | S | S | — |
| TEC | S | V³ | V+P⁴ | V+P⁴ | V⁵ | V⁵ | — | V⁶ | S | S | V | — |
| FIS, GCT | S | — | — | — | — | — | — | — | S | S | — | — |
| AUX | S | — | H⁷ | — | — | — | — | — | S | S | — | — |
| DEM | V⁸ | — | — | — | — | — | — | — | — | V⁸ | — | — |
| CPO | — | — | — | — | — | — | — | — | — | — | — | — |
| SPM, OEX, CTD | V⁹ | — | — | — | — | — | — | — | — | L | — | — |
| AUD | V | — | — | — | — | — | — | — | V | L | — | — |

1. A Chefia edita entrega só se também tiver perfil TEC com vínculo; neste módulo ela atua como aprovadora.
2. Aprovação final de projeto e do pacote técnico [D09]. A aprovação de entrega de disciplina exige competência e vínculo; o perfil CHE sozinho não basta [D09][RN-007].
3. RP cria entregas do processo; RD cria entregas da sua disciplina; qualquer RD do processo registra conflito de compatibilização [RF-041].
4. Autor edita e submete versão ainda não aprovada. Versão aprovada não é sobrescrita [RN-008].
5. Revisor ou responsável técnico da disciplina, com competência registrada e vínculo, aprova ou devolve [D09]. O aprovador não pode ser o autor da versão [RN-016][VAL-30].
6. Dispensar entrega planejada e não iniciada, com motivo [VAL-27].
7. Anexar e conferir ART/RRT/TRT e metadados administrativos [RF-038].
8. Somente entregas que a DPE compartilhar com a unidade [VAL-55].
9. Somente itens compartilhados explicitamente (ex.: projeto enviado à contratada para execução).

### 2.6 M06 · Documentos [RF-044 a RF-055]

Mudança de nível de acesso em 3.5.

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | —¹ | — | — | — | — | — | — | — | — | — | — | S¹ |
| CHE | S | S | S | S | S² | S | — | S³ | S | S | S⁴ | — |
| SUB | S | S | S | S | D² | D | — | S³ | S | S | S⁴ | — |
| TEC | S | V | V+P⁵ | V | V² | V | — | V+P³ | S | S | V⁴ | — |
| FIS, GCT | S | V | V+P⁵ | V | — | — | — | V+P³ | S | S | V⁴ | — |
| AUX | S | S | S⁶ | S | — | — | — | P³ | S | S | — | — |
| DEM | U⁷ | U | P⁵ | U | — | — | — | P³ | — | U | — | — |
| CPO | V | — | — | — | — | — | — | — | — | V | — | — |
| SPM, OEX, CTD | V | V⁸ | P⁵ | V | — | — | — | — | — | L | — | — |
| AUD | V | — | — | — | — | — | — | — | V | L | — | — |

1. O administrador não vê conteúdo de documento [VAL-05]. Administra tipos documentais, classes documentais e limites de arquivo (estes por A [D17][D12]) e trata a quarentena de arquivo malicioso pelos metadados [RF-045][REC].
2. Aprovar documento crítico [RF-049]: revisor da disciplina (TEC com V) ou Chefia, conforme o tipo [VAL-31]. Aprovação rejeitada não torna o arquivo vigente [M06 aceite].
3. Exclusão lógica, com motivo, de documento próprio ainda não aprovado nem usado em decisão; CHE e SUB, de qualquer documento não usado em decisão. Nenhum perfil apaga versão nem bytes [RN-008][RN-009][D27].
4. Compartilhar com externo e liberar download de documento restrito: patrocinador do acesso (P em 2.1.3) ou CHE e SUB [D42].
5. Editar metadados do próprio documento antes da aprovação. Os bytes nunca mudam; correção é nova versão [RF-048].
6. Metadados administrativos, classe documental [D27], marcação de documento assinado com link ou número SEI e registro da conferência no validador do ITI [D18]. Quem anexou também marca "assinado"; qualquer servidor da DPE com acesso registra conferência [D18].
7. Documentos da própria solicitação e os compartilhados com a unidade.
8. Enviar documentos próprios no escopo compartilhado. O envio nunca substitui documento da Administração; reenvio vira nova versão do documento próprio [D41][RF-090C][ORI].

O pacote para juntada manual no SEI [RF-054] é criado por AUX (S) ou RP (V). O envio do pacote técnico é ato crítico (3.1). O pacote enviado fica congelado [RF-085][M11 aceite].

### 2.7 M07 · Comunicação, despachos e pendências [RF-056 a RF-061A]

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | — | — | — | — | — | — | — | — | — | — | — | — |
| CHE, SUB | S | S | P¹ | S | —² | P³ | P⁴ | — | S | S | S⁵ | — |
| TEC, FIS, GCT | S | V | P¹ | V | —² | P³ | P⁴ | — | V | S | V⁵ | — |
| AUX | S | S | P¹ | S | —² | P³ | P⁴ | — | S | S | S⁵ | — |
| DEM | U⁶ | U | P¹ | U | — | — | — | — | — | U | — | — |
| CPO | V | V | P¹ | V | — | P³ | — | — | — | V | — | — |
| SPM | V | V | P¹ | V | — | P³ | — | — | — | L | V⁷ | — |
| OEX | V | V | P¹ | V | — | P³ | — | — | — | L | — | — |
| CTD | V | V | P¹ | V | — | — | — | — | — | L | — | — |
| AUD | V | V⁸ | P¹ | V | — | — | — | — | V | L | — | — |

1. Editar só antes do envio. Depois, correção por adendo; mensagem concluída não é apagada [M07 aceite].
2. Ciência e resposta não equivalem a aprovação [RN-017]. Despacho formal e ato com tramitação institucional ficam no SEI [D02].
3. O destinatário devolve comunicação recebida, com motivo [RF-058].
4. Cancelar comunicação ou pendência enviada pelo próprio usuário e ainda sem resposta. Ela permanece no histórico.
5. Encaminhar ou redistribuir [RF-058]. Destinatário fora da DPE só recebe se já tiver acesso ao item ou por compartilhamento do patrocinador (2.1.3).
6. Comunicações dirigidas à unidade nos processos da unidade.
7. Redistribuir dentro do próprio setor [RF-058][VAL-54].
8. Registrar apontamento de auditoria [ORI].

Notas internas ficam marcadas como internas e nunca aparecem para DEM nem externos [PRD 4.2]. O relatório de comunicações [RF-061A] é exportado por CHE, SUB e AUX (S), por TEC, FIS e GCT (V) e por AUD (V), sempre só com campos autorizados.

### 2.8 M08 · Checklists e formulários [RF-062 a RF-068]

#### 2.8.1 Modelos

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | S | A | A | A | — | — | P | — | S | — | — | A |
| CHE | S | S | S | S | S¹ | S | P | S² | S | — | — | — |
| SUB | S | S | S | S | D¹ | D | P | D² | S | — | — | — |
| TEC, GCT | S | H³ | H³ | H³ | — | — | P | — | S | — | — | — |
| FIS, AUX | S | — | — | — | — | — | — | — | S | — | — | — |
| DEM, CPO, SPM, OEX, CTD | — | — | — | — | — | — | — | — | — | — | — | — |
| AUD | V | — | — | — | — | — | — | — | V | — | — | — |

1. Publicar versão do modelo [D12][RF-063]. Checklist iniciado conserva a versão usada [M08 aceite].
2. Inativar modelo. Modelo usado nunca é excluído [RF-063].
3. Redator habilitado. O workshop cita edição de modelos por gestor e chefe de setor [ORI]; a habilitação por disciplina é proposta [VAL-34].

#### 2.8.2 Preenchimento

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | — | — | — | — | — | — | — | — | — | — | — | — |
| CHE | S | S | — | — | S¹ | S | — | — | S | S | — | — |
| SUB | S | S | — | — | D¹ | D | — | — | S | S | — | — |
| TEC, FIS, GCT | S | V | V+P² | V+P | — | — | — | — | S | S | — | — |
| AUX | S | H³ | H³ | H³ | — | — | — | — | S | S | — | — |
| DEM, CPO, SPM, OEX | — | — | — | — | — | — | — | — | — | — | — | — |
| CTD | V⁴ | — | — | — | — | — | — | — | — | L | — | — |
| AUD | V | — | — | — | — | — | — | — | V | L | — | — |

1. Aceitar exceção com item bloqueador pendente [D09]. Item bloqueador não conforme impede a transição dependente [M08 aceite].
2. Preenchimento parcial pelo autor; "não se aplica" com justificativa quando configurado. Após a submissão, só adendo.
3. Checklists administrativos (ex.: documentação de licitação ou dispensa) [VAL-35].
4. Checklist de fiscalização compartilhado no contrato [VAL-37].

Item não conforme gera pendência ou NC automaticamente [RN-010]; a NC criada segue 2.10.

### 2.9 M09 · Vistorias, fiscalização e campo [RF-069 a RF-076]

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | — | — | — | — | — | — | — | — | — | — | — | S¹ |
| CHE | S | S | — | — | S² | S² | S | — | S | S | — | S¹ |
| SUB | S | S | — | — | D² | D² | S | — | S | S | — | D¹ |
| TEC, FIS | S | V³ | V+P⁴ | V+P | — | — | V+P⁵ | V+P⁶ | V | V | — | — |
| GCT | S | — | — | — | — | — | — | — | V | V | — | — |
| AUX | S | S⁷ | S⁷ | — | — | — | S⁷ | — | S | — | — | — |
| DEM | R⁸ | — | — | — | — | — | — | — | — | — | — | — |
| CPO, SPM, OEX | — | — | — | — | — | — | — | — | — | — | — | — |
| CTD | V⁹ | — | — | — | — | — | — | — | — | L | — | — |
| AUD | V | — | — | — | — | — | — | — | V | L | — | — |

1. Bloquear aparelho perdido ou roubado; os dados locais ficam ilegíveis [D20][RF-074C]. A Subchefia, com delegação.
2. Aprovação final do laudo do fluxo F1 é ato crítico [D09]. O relatório de fiscalização periódica é submetido pelo fiscal e anexado, sem aprovação [PRD 6.4][VAL-36].
3. Agendar e registrar, online ou offline, registros novos (vistoria, fotos, itens de checklist, NC, observações, medição preliminar) em processo ou obra vinculados [D34][RF-073].
4. Editar registro próprio ainda não submetido, somente online no MVP [D34]. Data e hora da foto e o arquivo original não são editáveis por ninguém [D21][D22]; anotação gera cópia derivada [RN-033].
5. Cancelar vistoria agendada, com motivo.
6. Exclusão lógica de foto sincronizada, com motivo; o original continua preservado para quem tem acesso à auditoria [D22].
7. Agendar e cancelar vistoria como apoio administrativo [VAL-35].
8. Data agendada de vistoria na unidade [VAL-37].
9. Relatório de fiscalização e fotos compartilhados no contrato [VAL-37].

### 2.10 M10 · Não conformidades [RF-077 a RF-083]

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | — | — | — | — | — | — | — | — | — | — | — | — |
| CHE | S | S | S¹ | — | S² | S | S³ | — | S | S | S | — |
| SUB | S | S | S¹ | — | D² | D | D³ | — | S | S | S | — |
| TEC, FIS | S | V | V¹ | V⁴ | V⁵ | V⁵ | — | — | S | S | V⁴ | — |
| GCT | S | V | — | — | — | — | — | — | S | S | — | — |
| AUX | S | — | — | — | — | — | — | — | S | S | — | — |
| DEM, CPO, SPM, OEX | — | — | — | — | — | — | — | — | — | — | — | — |
| CTD | V⁶ | — | — | V⁶ | — | — | — | — | — | L | — | — |
| AUD | V | — | — | — | — | — | — | — | V | L | — | — |

1. Alterar criticidade, responsável ou prazo de correção, com antes, depois e motivo [M10 aceite]. Quem prorroga prazo [VAL-38].
2. Aceitar exceção com NC pendente [D09].
3. Cancelamento autorizado de NC, com motivo [M10 aceite][VAL-38].
4. Notificar a contratada ou o responsável; a NC passa a ser compartilhada com a contratada do contrato [RF-079].
5. O fiscal verifica a correção e encerra, devolve a resposta ou reabre com motivo, preservando os ciclos [RF-081][RF-082].
6. NCs do próprio contrato. A contratada envia plano, resposta e evidência de correção; não encerra NC [D41][RN-011][M10 aceite].

### 2.11 M11 · Licitação [RF-084 a RF-089] (MVP: registro de envio e diligências)

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | — | — | — | — | — | — | — | — | — | — | — | — |
| CHE | S | S | S | S | S¹ | S | — | — | S | S | S | — |
| SUB | S | S | S | S | D¹ | D | — | — | S | S | S | — |
| TEC | S | V² | V² | V² | — | — | — | — | S | S | — | — |
| FIS, GCT | S | — | — | — | — | — | — | — | S | S | — | — |
| AUX | S | S³ | S³ | H³ | — | — | — | — | S | S | — | — |
| DEM, CPO, CTD | — | — | — | — | — | — | — | — | — | — | — | — |
| SPM, OEX | V⁴ | V⁴ | P | V⁴ | — | — | — | — | — | L | — | — |
| AUD | V | — | — | — | — | — | — | — | V | L | — | — |

1. Autorizar o envio do pacote técnico ao SEI ou à licitação e aceitar exceção para documento ausente, vencido ou não aprovado [D09][M11 aceite].
2. Checklist de prontidão e respostas técnicas a diligências [RF-084][RF-087].
3. Registrar envio, modalidade, critério, datas e resultado. O registro do envio só ocorre depois da autorização da Chefia [D09].
4. Setor ou órgão de licitação registra diligência ou pedido de esclarecimento no item compartilhado. A decisão do certame fica fora da plataforma [RF-088].

### 2.12 M12 · Contratos (contrato mínimo) [RF-090A a RF-093][D24]

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | — | — | — | — | — | — | — | — | — | — | — | — |
| CHE | S | S | S¹ | S | S² | S | —³ | — | S | S | S | — |
| SUB | S | S | S¹ | S | D² | D | —³ | — | S | S | S | — |
| TEC | S | — | — | — | — | — | — | — | S | S | — | — |
| FIS | S | V⁴ | — | V⁵ | — | — | — | — | V | V | — | — |
| GCT | S | V⁴ | V¹ | V⁵ | — | — | — | — | V | V | V⁶ | — |
| AUX | S | H⁷ | H¹ | — | — | — | — | — | S | S | — | — |
| DEM, CPO | — | — | — | — | — | — | — | — | — | — | — | — |
| SPM, OEX | V⁸ | — | — | — | — | — | — | — | — | L | — | — |
| CTD | V⁹ | V⁹ | P | V⁹ | — | — | — | — | — | L | — | — |
| AUD | V | — | — | — | — | — | — | — | V | L | — | — |

1. Correção cadastral com motivo e antes e depois. Valor e vigência só mudam após formalização no SEI, com a referência registrada [RF-096][D02]. O fiscal não altera contrato [PRD 4.2][ORI].
2. Aprovar recebimento (termo anexado) e encerramento [D09][PRD 0.2].
3. Rescisão e sanção são atos formais no SEI; a plataforma registra só a referência [D02][VAL-39].
4. Registrar ocorrências; o gestor registra também a OS e o prazo de início [RF-093].
5. Submeter termo de recebimento para aprovação da Chefia.
6. Patrocinar o acesso da contratada ao contrato (2.1.3) [D42].
7. Cadastrar contrato mínimo e registrar a designação de fiscal e gestor com base no ato formal [VAL-39].
8. Contrato compartilhado com o setor ou órgão [VAL-40].
9. Próprio contrato: dados mínimos, OS, pendências e NC. Envia documentos, respostas e solicitações; não aprova, não altera valores e não exclui documentos da Administração [D41][RF-090C].

Contrato sem fiscal ou gestor válido aparece como risco e não permite ato reservado a esse papel [M12 aceite]. Encerrado o contrato, o acesso operacional da contratada é revogado e o acesso de auditoria é preservado [M12 aceite].

### 2.13 M13 · Medições simplificadas [RF-100A, RF-100B][D24][D25]

Segregação detalhada em 3.4.

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | — | — | — | — | — | — | — | — | — | — | — | — |
| CHE | S | — | — | — | S¹ | S¹ | S² | — | S | S | — | — |
| SUB | S | — | — | — | D¹ | D¹ | D² | — | S | S | — | — |
| TEC | S | — | — | — | — | — | — | — | S | S | — | — |
| FIS | V | V³ | V+P³ | V⁴ | — | — | V+P⁵ | — | V | V | — | — |
| GCT | V | — | V⁶ | — | V⁷ | V⁷ | — | — | V | V | — | — |
| AUX | S | — | H⁶ | — | — | — | — | — | S | S | — | — |
| DEM, CPO, OEX | — | — | — | — | — | — | — | — | — | — | — | — |
| SPM | V⁸ | — | — | — | — | — | — | — | — | L | — | — |
| CTD | R⁹ | — | — | — | — | — | — | — | — | — | — | — |
| AUD | V | — | — | — | — | — | — | — | V | L | — | — |

1. Somente quando fiscal e gestor do contrato forem a mesma pessoa [D25 item 5][VAL-42].
2. Cancelar medição já atestada e lançada indevidamente [VAL-42].
3. O fiscal designado registra período, percentual físico por etapa e anexa boletim e planilha feitos fora da plataforma [D24]; edita enquanto não atestou.
4. Atestar e enviar ao gestor [D25 item 1].
5. Cancelar a própria medição antes do atesto.
6. Registrar a situação "paga" com a referência do pagamento: gestor designado ou auxiliar autorizado (H) [D25 item 3].
7. O gestor designado aprova ou devolve com motivo. Negado se ele atestou a mesma medição [D25 itens 2 e 4][RN-035].
8. Setor financeiro, se compartilhado [VAL-40].
9. Situação (em análise, aprovada, devolvida, paga) das medições do próprio contrato [VAL-41]. Proposta de medição pela contratada só na Fase 3 [PRD 6.7].

### 2.14 M14 · Painéis, relatórios e indicadores [RF-111 a RF-121D]

Ranking em 3.6.

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | R¹ | — | — | — | — | — | — | — | R¹ | — | — | A² |
| CHE | S | P³ | P³ | — | S⁴ | — | — | P³ | S | — | P⁵ | — |
| SUB | S | P³ | P³ | — | — | — | — | P³ | S | — | P⁵ | — |
| TEC, FIS, GCT, AUX | S⁶ | P³ | P³ | — | — | — | — | P³ | S⁶ | — | P⁵ | — |
| DEM | U | P³ | P³ | — | — | — | — | P³ | U | — | — | — |
| CPO | V⁷ | — | — | — | — | — | — | — | V⁷ | — | — | — |
| SPM, OEX | V | — | — | — | — | — | — | — | — | — | — | — |
| CTD | V⁸ | — | — | — | — | — | — | — | — | — | — | — |
| AUD | V | — | — | — | — | — | — | — | V | — | — | — |

1. Painel de saúde técnica (disponibilidade, filas, erros), sem indicadores de negócio [VAL-05].
2. Dicionário de indicadores, fórmulas e janelas de alerta seguem A [RF-121][D12].
3. Filtros salvos e visões pessoais.
4. Aprovar metas após os 3 primeiros meses de medição [D43].
5. Compartilhar filtro salvo com colegas internos; o destinatário só vê o que a própria permissão permite [PRD 11.5].
6. Painéis com os dados que o usuário pode ver. Carga de trabalho: somente a própria [D36]. Totais podem diferir entre usuários sem revelar dado restrito [M14 aceite].
7. Painel da fila de homologação e ratificação de prioridade [VAL-23].
8. Visão "Meus contratos" [PRD 4.2].

Carga de toda a equipe: CHE e SUB (S) [D36]. Exportação respeita autorização linha a linha e campo a campo e identifica emissor e data [RN-020][M14 aceite]. Exportação por DEM e externos [VAL-53].

### 2.15 M15 · Notificações [RF-122 a RF-128][D35]

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | R¹ | — | — | — | — | — | — | — | R¹ | — | — | A² |
| CHE | P | — | P³ | — | S² | S² | — | P⁴ | — | — | — | — |
| SUB | P | — | P³ | — | D² | D² | — | P⁴ | — | — | — | — |
| Demais perfis | P | — | P³ | — | — | — | — | P⁴ | — | — | — | — |

1. Registro técnico de tentativa, entrega, falha e reprocessamento, sem conteúdo da notificação [RF-127].
2. Regras de evento, antecedência, escalonamento e alertas obrigatórios seguem A; a Chefia aprova [D12][RF-125].
3. Preferências dos alertas não obrigatórios e vínculo ou desvínculo do próprio Telegram [D35][RF-128]. Alerta obrigatório não pode ser desativado pelo usuário [M15 aceite].
4. Arquivar notificação própria.

Telegram, e-mail e aviso no celular só levam número do processo e tipo do evento; o link exige login e reaplica a autorização [D35][RN-040]. Nenhum canal externo registra aprovação, ciência ou resposta [RF-123B].

### 2.16 M16 · Auditoria e histórico [RF-129 a RF-133]

Lições aprendidas em 3.7.

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | S¹ | — | — | — | — | — | — | — | S¹ | — | — | —² |
| CHE | S | — | — | — | — | — | — | — | S | — | — | — |
| SUB | S³ | — | — | — | — | — | — | — | S³ | — | — | — |
| TEC, FIS, GCT, AUX | R⁴ | — | — | — | — | — | — | — | — | — | — | — |
| DEM | R⁵ | — | — | — | — | — | — | — | — | — | — | — |
| CPO, SPM, OEX, CTD | P⁶ | — | — | — | — | — | — | — | — | — | — | — |
| AUD | V | — | — | — | — | — | — | — | V | — | — | — |

1. Eventos de segurança e permissão completos (login, concessão, revogação, negação). Eventos funcionais sem antes e depois de conteúdo de processos de nível 3 a 5 [VAL-46].
2. Nenhum perfil altera ou exclui evento, inclusive o administrador [RF-131]. A proteção dos registros é configuração de infraestrutura, fora do perfil ADM.
3. Trilha completa [VAL-46].
4. Histórico simplificado dos processos que o usuário pode ver [RF-132].
5. Histórico simplificado das solicitações e processos da unidade.
6. Eventos das próprias ações (o que enviou, quando e para qual item) [VAL-47].

Eventos são gerados pelo sistema. Por isso "criar", "editar" e "inativar" são negados a todos.

### 2.17 M17 · Integrações e migração [RF-136 a RF-142][D38]

| Perfil | Vis | Cri | Edi | Sub | Apr | Dev | Can | Ina | Exp | Bai | Com | Adm |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| ADM | S¹ | S¹ | S¹ | S¹ | — | — | — | S¹ | S | — | — | S² |
| CHE | S | — | — | — | S³ | S³ | — | — | S | — | — | — |
| SUB | S | — | — | — | D³ | D³ | — | — | S | — | — | — |
| TEC, FIS, GCT | V⁴ | V⁴ | V⁴ | — | — | — | — | — | — | — | — | — |
| AUX | S⁴ | S⁴ | S⁴ | — | — | — | — | — | S | — | — | — |
| DEM, CPO, SPM, OEX, CTD | — | — | — | — | — | — | — | — | — | — | — | — |
| AUD | V | — | — | — | — | — | — | — | V | — | — | — |

1. Configurar integração, executar importação CSV, XLSX ou JSON com validação e relatório por linha [RF-139], preparar e executar a migração da planilha [D38]. A migração real só ocorre na produção paga [D31][D38].
2. Status e pendências de integração sem exibir segredo técnico [M17 aceite].
3. Aprovar a ativação de integração com contrato de integração aprovado [RF-140][VAL-27], a tabela de correspondência de status e o aceite da migração [D38].
4. Registrar número SEI, identificadores externos e links no processo [RF-136]. Link profundo só aparece a usuário autorizado [M17 aceite].

---

## 3. Tabelas de atos específicos

### 3.1 Atos críticos [D09][PRD 5.4.4]

| Ato | Quem propõe ou executa | Quem aprova | Delegável | Condição e segregação | Negado a | Fonte |
|---|---|---|---|---|---|---|
| Concluir tarefa | Responsável pela tarefa (V) | Não há aprovação separada | Não | Tarefa técnica só inicia com responsável | Quem não é responsável; ADM | [D09][D13] |
| Aprovar entrega de disciplina | Autor submete (TEC V+P) | RT ou revisor da disciplina, com competência e vínculo | Não | Aprovador diferente do autor | ADM; TEC de outra disciplina; CHE e SUB sem competência registrada | [D09][RN-007][VAL-30] |
| Transição administrativa simples | AUX habilitado (H); RP para estados de espera | Não há aprovação separada | Não | Estado de espera exige motivo e prazo | DEM, externos, ADM | [D09][D10][VAL-26] |
| Confirmar viabilidade ou inviabilidade | RP, com parecer | CHE; SUB com delegação | Sim | Parecer anexado | ADM, TEC, AUX | [D09] |
| Aprovação final de projeto ou laudo | RP submete | CHE; SUB com delegação | Sim | Todas as entregas aprovadas; checklist final concluído | ADM, TEC, AUX | [D09][RF-042] |
| Envio do pacote técnico ao SEI ou licitação | RP ou AUX monta o pacote | CHE; SUB com delegação | Sim | Documentos obrigatórios aprovados e vigentes, salvo exceção; pacote congela após envio | ADM, TEC, AUX | [D09][RF-085] |
| Suspender | RP ou CHE | CHE; SUB com delegação | Sim | Motivo e prazo de revisão | ADM, TEC, AUX | [D09][D10] |
| Sobrestar | RP ou CHE | CHE; SUB com delegação | Sim | Motivo e prazo de revisão | ADM, TEC, AUX | [D09][D10] |
| Retomar processo suspenso ou sobrestado | RP | CHE; SUB com delegação | Sim | Motivo | ADM, TEC, AUX | [VAL-27] |
| Cancelar processo | RP ou CHE | CHE; SUB com delegação | Sim | Motivo; documentos e histórico preservados | ADM, TEC, AUX, DEM | [D09][RF-025] |
| Reabrir processo | RP ou CHE | CHE; SUB com delegação | Sim | Motivo; procedimento a definir | ADM, TEC, AUX | [D09][VAL-29] |
| Dispensar ou repetir fase | RP, com justificativa | CHE; SUB com delegação | Sim | Fica visível na linha do tempo | ADM, AUX | [D08][VAL-27] |
| Reatribuir responsável principal | CHE | CHE; SUB com delegação | Sim | Justificativa; antigo e novo notificados | ADM, TEC | [RF-035][VAL-27] |
| Recebimento | GCT ou FIS submete o termo | CHE; SUB com delegação | Sim | Termo anexado | ADM, TEC, AUX, CTD | [D09][PRD 0.2] |
| Encerramento do processo | RP | CHE; SUB com delegação | Sim | Pendências resolvidas ou ressalvadas; lição ou "sem lições" a partir da Entrega 3 | ADM, TEC, AUX | [D09][RN-023][D44] |
| Aceitar exceção com pendência não resolvida | RP | CHE; SUB com delegação | Sim | Regra excepcionada, motivo e validade | ADM, TEC, AUX | [D09][RN-025] |
| Arquivar processo encerrado | AUX habilitado (H) | Não há aprovação separada | Não | Somente processo encerrado | DEM, externos | [VAL-27] |
| Aprovar medição | Ver 3.4 | Ver 3.4 | Ver 3.4 | Ver 3.4 | Ver 3.4 | [D25] |

Quando o proponente do ato crítico for o próprio Chefe (ex.: Chefe como RP), a aprovação passa à Subchefia com delegação [VAL-28]. A Subchefia nunca aprova ato que ela própria propôs [RN-016][REC].

### 3.2 Triagem em três níveis [D07][D13][RF-021]

| Etapa | Quem executa | O que faz | Devolve ao demandante | Recusa a demanda | Condição para concluir | Fonte |
|---|---|---|---|---|---|---|
| Designar o técnico da triagem | CHE ou SUB | Escolhe o TT conforme tipo e disciplina | Não se aplica | Não | TT com competência no tipo | [VAL-19] |
| Nível 1: conferência | AUX | Confere cadastro, documentos, unidade e duplicidade | Sim, com lista de pendências e prazo | Não | Campos e documentos mínimos do tipo | [D07][RF-022] |
| Nível 2: validação técnica | TEC designado como TT | Confirma competência, tipo, porte e requisitos; registra prioridade proposta; atua como responsável provisório | Sim | Recomenda, não decide | Porte e tipo de fluxo informados | [D07][D13][VAL-19] |
| Nível 3: aceitação | CHE; SUB com delegação; outro servidor com delegação formal | Designa RP, confirma fluxo (F0 a F3), porte e prioridade proposta; gera número DPE | Sim | Sim, com motivo | RP, fluxo, porte, prioridade proposta e próxima ação | [D07][D04][D13][VAL-18][VAL-20] |
| Revisar porte depois da triagem | RP propõe; CHE ou SUB decide | Altera porte com motivo; carga ponderada é recalculada | Não se aplica | Não se aplica | Motivo | [D36][VAL-52] |

- O demandante vê a situação "em triagem" e as pendências dirigidas a ele; não vê pareceres internos [M03 aceite].
- O número DPE só é gerado na aceitação; aceitações concorrentes não repetem número [D04][M03 aceite].
- Segregação proposta: a mesma pessoa pode atuar nos níveis 2 e 3 (ex.: Chefe que também é engenheiro), com registro explícito; o autor de uma solicitação aberta pela equipe da DPE pode fazer o nível 1 [VAL-21].

### 3.3 Prioridade [D05][D06][D14][D15]

| Ato | Quem | Regra | Fonte |
|---|---|---|---|
| Informar urgência e prazos externos | Autor da solicitação (DEM ou equipe da DPE) | Não define prioridade | [D05] |
| Propor prioridade | TT registra no nível 2; CHE ou SUB confirma no nível 3 | Fundamento obrigatório | [D05][RN-006][VAL-19] |
| Homologar ou alterar a prioridade proposta | CPO | Até a homologação, o processo exibe "prioridade aguardando homologação" | [D05][VAL-23] |
| Aplicar prioridade crítica provisória | CHE; SUB com delegação | Somente em risco imediato, com motivo | [D05][VAL-24] |
| Ratificar ou reclassificar a crítica provisória | CPO | Prazo de 2 dias úteis; sem manifestação, a prioridade continua crítica e o alerta segue para Chefia e CPOF | [D06] |
| Rebaixar prioridade automaticamente | Ninguém, inclusive o sistema | Proibido em silêncio do CPOF e em revisão pendente | [D06][D15][RN-029] |
| Solicitar revisão periódica | Sistema | Prazo externo vencido ou cumprido; crítico com 30 dias; alto com 60 dias | [D15] |
| Propor manter ou alterar na revisão | Triagem da DPE: RP, CHE ou SUB | Fundamento obrigatório | [D15][VAL-25] |
| Homologar alteração na revisão | CPO | Sem homologação, vale a prioridade atual | [D15] |
| Alterar prioridade homologada sem o CPOF | Ninguém na DPE, exceto a crítica provisória | Negado e auditado | [D05] |
| Distribuir trabalho fora da ordem da fila | CHE; SUB com delegação | A ordem exibida não muda; a distribuição fica registrada | [D14] |
| Ver prioridade e fundamento | Equipe da DPE (S); CPO (V); DEM vê a prioridade homologada | Fundamento interno não aparece ao DEM | [VAL-22] |
| Alterar prazos de 2, 30 e 60 dias | ADM prepara; CHE aprova | Governança de parâmetros | [D12][D15] |

Toda alteração registra autor, valor anterior, valor novo, motivo, documento de fundamento e, quando houver, a homologação do CPOF [M03 aceite].

### 3.4 Medição com segregação [D24][D25][RN-035]

| Passo | Quem | Condição | Negado a | Fonte |
|---|---|---|---|---|
| Registrar medição | Fiscal designado no contrato (FD) | Designação vigente; contrato com fiscal válido | Qualquer outro, inclusive CHE, GCT e CTD | [D24][D25 item 1] |
| Conferir e atestar | O mesmo fiscal designado | Medição completa com anexos | Qualquer outro | [D25 item 1] |
| Aprovar ou devolver | Gestor designado no contrato (GD) | Não atestou a mesma medição; devolução com motivo, preservando valores e anexos | Atestante, CTD, AUX, TEC | [D25 itens 2 e 4][M13 aceite] |
| Aprovar ou devolver quando fiscal e gestor são a mesma pessoa | CHE; SUB com delegação | Encaminhamento automático; o aprovador não pode ser o atestante | O próprio fiscal-gestor | [D25 item 5][VAL-42] |
| Registrar "paga" | Gestor designado ou AUX habilitado (H) | Referência do pagamento obrigatória (SEI ou sistema financeiro, ex.: número da ordem bancária) | Fiscal atestante, CTD, TEC | [D25 item 3] |
| Cancelar antes do atesto | Fiscal autor | Motivo | Demais | [REC] |
| Cancelar depois do atesto | CHE; SUB com delegação | Motivo | Demais | [VAL-42] |
| Ver medições | FIS e GCT designados (V); CHE, SUB, AUX, TEC (S); AUD (V); CTD em visão reduzida | Conforme 2.13 | DEM, CPO, OEX | [VAL-41] |

- A ação "aprovar" fica indisponível na tela e é recusada na API para quem atestou a mesma medição [M13 aceite].
- A segregação usa a pessoa, não o perfil nem a designação. Se o Chefe for o fiscal designado e também o gestor, aprova a Subchefia com delegação [VAL-42].
- Gestor impedido ou afastado: a aprovação segue para o substituto designado no contrato [VAL-42].
- O item 5 de D25 é proposta e depende de confirmação com a área de contratos da PMRO [D25].

### 3.5 Níveis de acesso [D26]

#### 3.5.1 Quem altera o nível

| Ato | CHE | SUB | RP | RD | AUX | Demais internos | ADM | DEM e externos | Fonte |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|---|
| Aumentar o nível do processo | S | S | V | — | — | — | — | — | [D26] |
| Reduzir o nível do processo | S | S | — | — | — | — | — | — | [D26] |
| Aumentar o nível de documento | S | S | V | V¹ | — | — | — | — | [D26][VAL-32] |
| Reduzir o nível de documento | S | S | — | — | — | — | — | — | [D26] |
| Escolher, no envio, nível mais restritivo que o do processo | S | S | V | V | P² | P² | — | — | [REC][VAL-32] |
| Reduzir o nível do orçamento estimativo após a fase pública | S | S | — | — | — | — | — | — | [D26][VAL-33] |
| Incluir ou excluir pessoa da lista nominal dos níveis 4 e 5 | S | S³ | — | — | — | — | — | — | [VAL-03] |
| Registrar referência de documento com classificação formal (LAI) | S | S | V | V | S | — | — | — | [D26][RN-036] |

1. RD aumenta o nível dos documentos da sua disciplina.
2. Quem anexa pode escolher nível igual ou mais restritivo que o do processo, nunca menos restritivo.
3. Subchefia mantém a lista do nível 4; a do nível 5 só com delegação [VAL-03].

Toda mudança exige motivo, gera auditoria e notifica o RP [D26][REC]. O upload de arquivo marcado com classificação formal pela LAI é bloqueado; só a referência é registrada [D26].

#### 3.5.2 Dados pessoais mascarados

| Quem vê CPF, telefone, endereço e e-mail pessoal sem máscara | Regra | Fonte |
|---|---|---|
| Titular do dado | Sempre os próprios dados | [D26] |
| CHE, SUB | No escopo | [D26][VAL-04] |
| AUX | Na triagem e no cadastro, para contato | [VAL-04] |
| RP | Do demandante do próprio processo | [VAL-04] |
| Demais perfis, incluindo ADM e externos | Mascarado | [D26] |

### 3.6 Ranking e carga de trabalho [D36][RN-041][RF-114][RF-114A]

| Ato | Quem | Regra | Fonte |
|---|---|---|---|
| Ver a própria carga | Cada profissional da DPE | Sempre | [D36] |
| Ver a carga de toda a equipe | CHE, SUB | Sempre | [D36] |
| Ativar a visão de ranking | CHE, SUB | Não exibida por padrão; ativação a cada sessão de consulta | [D36] |
| Consultar o ranking | CHE, SUB | Somente dentro da mesma disciplina e do período escolhido; entregas ponderadas pelo porte e percentual no prazo, descontando espera externa | [D36] |
| Comparar disciplinas diferentes | Ninguém | Recusado e auditado | [D36][RN-041] |
| Registrar cada consulta | Sistema | Evento "consulta ao ranking" com consultante, disciplina, período e data | [D36] |
| Exportar o ranking | Ninguém | Negado por padrão | [VAL-43] |
| Ver a auditoria das consultas ao ranking | AUD (no escopo) e ADM (evento de segurança) | Sem acesso dos consultados | [VAL-43] |
| Ver a própria posição no ranking | Ninguém além de CHE e SUB | Negado a TEC, FIS, GCT, AUX | [D36] |
| Alterar pesos de porte (1, 2, 3) | ADM prepara; CHE aprova | Governança de parâmetros | [D12][D36] |

### 3.7 Lições aprendidas [D44][RN-042][RF-134 a RF-135]

| Ato | Quem | Condição | Fonte |
|---|---|---|---|
| Registrar lição durante o processo | CHE, SUB, TEC, FIS, GCT, AUX com acesso ao processo | Campos obrigatórios de D44 | [D44][VAL-44] |
| Registrar no encerramento ou marcar "sem lições a registrar" | RP | Convite automático; a partir da Entrega 3, necessário para encerrar | [D44][M16 aceite] |
| Editar e submeter rascunho | Autor (P) | Até a submissão | [D44] |
| Ver rascunho | Autor, CHE, SUB e revisor delegado | Rascunho fora da base publicada | [D44][M16 aceite] |
| Revisar e devolver ao autor | CHE, SUB; profissional experiente da disciplina com delegação | Motivo na devolução | [D44] |
| Publicar | CHE, SUB | O revisor delegado recomenda, não publica | [D44][VAL-44] |
| Despublicar (inativar) | CHE, SUB | Motivo; lição preservada | [RN-009] |
| Ver lições publicadas e sugestões ao abrir processo | Equipe da DPE com acesso ao nível do processo de origem | Herda o nível do processo de origem; acompanha mudança de nível | [D44][D26][REC] |
| Exportar lições | CHE, SUB | Com identificação do emissor | [VAL-44] |
| Qualquer ação | DEM, CPO, SPM, OEX, CTD, AUD | Negado, inclusive por URL direta; módulo oculto | [D44][RF-135][VAL-45] |
| Qualquer ação sobre conteúdo | ADM | Negado | [VAL-05] |

---

## 4. Regras transversais

| ID | Regra | Fonte |
|---|---|---|
| T-01 | **Negação por padrão e negação prevalece.** Sem concessão, a ação é negada. Qualquer negação aplicável (nível de acesso, segregação, vínculo vencido, conta bloqueada, estado do registro, item não compartilhado) vence qualquer concessão de outro perfil do mesmo usuário. | [PRD 4.1][PRD 10.4 item 3] |
| T-02 | **Verificação no servidor.** Cada caso de uso verifica a autorização. A interface só esconde ações. Acesso por URL direta, inclusive a arquivo no armazenamento, não contorna a regra; links de arquivo são temporários [RN-013][M06 aceite]. Recusa retorna 403. | [PRD 12.2A item 3][RN-013] |
| T-03 | **Administrador não aprova conteúdo técnico.** O perfil ADM não tem "aprovar", "devolver" ou "cancelar" em nenhum objeto de processo, entrega, documento, NC, medição ou lição. Não vê conteúdo de processo, não atribui perfil a si mesmo e não altera auditoria. Se a mesma pessoa precisar atuar tecnicamente, recebe outro perfil, e os atos ficam registrados com o perfil usado. | [PRD 4.2][M01 aceite][VAL-05][VAL-11] |
| T-04 | **Ninguém exclui fisicamente.** A API não oferece exclusão física para nenhum perfil, inclusive ADM. "Inativar" é exclusão lógica com autor, data e motivo. Descarte definitivo só pelo fluxo de D27, após a Tabela de Temporalidade, fora do MVP. A cópia isolada de backup fica protegida também contra administradores. | [RN-009][RN-037][D27][D28] |
| T-05 | **Externos sem busca geral.** SPM, OEX, CTD e AUD pesquisam e listam somente itens compartilhados explicitamente. DEM pesquisa somente a própria unidade. Painéis, contadores e sugestões não revelam a existência de itens fora do escopo. Item fora do escopo responde como "não encontrado" [VAL-49]. | [D42][PRD 4.2][M14 aceite] |
| T-06 | **Auditoria das negações.** Toda negação no servidor gera evento com usuário, perfil usado, ação, identificador do objeto, regra que negou, data, hora e sessão, sem conteúdo do objeto. Vale também quando a resposta ao externo é "não encontrado". Negações repetidas de um mesmo usuário geram alerta de segurança [VAL-50]. | [RF-129][RF-130][PRD 5.4 aceite] |
| T-07 | **Download restrito para externos.** Externo baixa só item compartilhado. Documento restrito (níveis 2 a 5 [VAL-09]) não é baixado sem liberação do patrocinador, registrada com motivo e validade. Toda visualização e todo download por externo são registrados. | [D42][RF-008D][VAL-09] |
| T-08 | **Delegação.** Só vale com concedente, delegado, início, fim e escopo. Expirada ou revogada, deixa de autorizar automaticamente. O ato registra "por delegação de". O delegado não aprova o que ele mesmo propôs e não subdelega [VAL-12]. | [RF-008][M01 aceite] |
| T-09 | **Vigência.** Conta bloqueada ou inativa, vínculo vencido, designação de contrato vencida ou acesso externo expirado não autorizam nada, e as sessões e links ativos são invalidados. | [M01 aceite][D42] |
| T-10 | **Segregação por pessoa.** Autor da submissão não é o único aprovador quando houver segregação aplicável (entrega de disciplina, medição, ato crítico proposto pelo próprio Chefe). | [RN-016][RN-035][D25] |
| T-11 | **Registro imutável.** Registro aprovado, encerrado ou assinado, versão usada em decisão e pacote enviado aceitam somente leitura, nova versão ou adendo, online ou offline. Data e hora de foto e original de foto não são editáveis por ninguém. | [RN-008][RN-034][D21][D22][D23] |
| T-12 | **Estado do processo.** Em processo cancelado, encerrado ou arquivado, todos os perfis ficam com visualizar, exportar e baixar no seu escopo; a reabertura é ato crítico (3.1). Em processo suspenso ou sobrestado, só ficam liberados comunicação, documentos de consulta e o ato de retomada [VAL-51]. | [D10][D09] |
| T-13 | **Exportação e notificação não ampliam acesso.** Exportação respeita autorização linha a linha e campo a campo. Notificação externa leva só número do processo e tipo do evento; o link exige login. | [RN-020][RN-040][D35] |
| T-14 | **Automação sem decisão.** Conta técnica de rotinas e integrações não aprova, não homologa, não aceita medição, não aplica sanção e não encerra processo. | [PRD 9.3] |
| T-15 | **Campo offline.** A autorização é verificada na preparação da vistoria e de novo no envio. Bloqueio, logout remoto ou aparelho perdido revogam a credencial local na próxima comunicação. Registros novos criados antes de uma revogação são aceitos e marcados para revisão da Chefia; depois da revogação, nenhum novo acesso offline [VAL-48]. | [D20][RF-074C][M09 aceite] |
| T-16 | **Mascaramento.** CPF, telefone, endereço e e-mail pessoal saem mascarados em tela, exportação, notificação e log para quem não tem permissão (3.5.2). | [D26][PRD 10.7] |

---

## 5. Casos de teste de autorização

Dados fictícios. Processo exemplo `DPE-2026-03-0007`, contrato exemplo `CT-0001/2026`, unidades "Unidade A" e "Unidade B". Em todo caso de negação, o resultado inclui recusa na API (403 ou "não encontrado" para externos), ação indisponível na tela e evento de negação auditado (T-06).

1. **CT-AUT-01.** Dado perfil ADM sem outro perfil, quando tenta aprovar a entrega de arquitetura do processo exemplo, então a API recusa, o botão não aparece e a negação é auditada. [T-03][M01 aceite]
2. **CT-AUT-02.** Dado perfil ADM, quando tenta apagar definitivamente uma versão de documento por qualquer rota da API, então não existe operação de exclusão física e a tentativa é auditada. [T-04]
3. **CT-AUT-03.** Dado perfil ADM, quando tenta editar ou excluir um evento de auditoria, então a ação é recusada e gera novo evento de negação. [RF-131][T-03]
4. **CT-AUT-04.** Dado perfil ADM, quando tenta atribuir a si mesmo o perfil CHE, então a ação é recusada. [VAL-11]
5. **CT-AUT-05.** Dado perfil ADM, quando altera o alerta de inatividade da prioridade crítica de 2 para 3 dias úteis, então a alteração fica "aguardando aprovação" e só vigora depois da aprovação da Chefia, sem afetar contagens em curso. [D12][RN-030]
6. **CT-AUT-06.** Dado perfil SUB sem delegação, quando tenta cancelar o processo exemplo, então a ação é recusada; com delegação vigente para cancelamento, a ação é aceita e registra "por delegação de"; com delegação vencida no dia anterior, a ação é recusada. [PRD 5.4.4][T-08]
7. **CT-AUT-07.** Dado perfil TEC com disciplina elétrica e vínculo de RD no processo exemplo, quando tenta aprovar a entrega do projeto estrutural, então a ação é recusada por falta de competência. [D09][RN-007]
8. **CT-AUT-08.** Dado perfil TEC autor da versão 02 da entrega de arquitetura e também RV da disciplina, quando tenta aprovar a própria versão, então a ação é recusada. [RN-016][VAL-30]
9. **CT-AUT-09.** Dado perfil TEC com vínculo de RP, quando tenta suspender o processo, então a suspensão direta é recusada e a tela oferece apenas "propor suspensão" à Chefia. [D09]
10. **CT-AUT-10.** Dado perfil AUX sem habilitação de transição administrativa, quando tenta mudar o estado para "aguardando unidade demandante", então a ação é recusada; com a habilitação e sem prazo informado, a gravação é recusada por validação. [D09][D10]
11. **CT-AUT-11.** Dado perfil DEM vinculado à Unidade A, quando tenta abrir solicitação para a Unidade B, então a ação é recusada. [D03][M03 aceite]
12. **CT-AUT-12.** Dado perfil DEM vinculado à Unidade A, quando envia a solicitação com um campo "prioridade" incluído na requisição, então o servidor recusa o campo, nenhuma prioridade é gravada e a tentativa é auditada. [D05]
13. **CT-AUT-13.** Dado perfil DEM vinculado à Unidade A, quando abre o processo da sua unidade, então não vê notas internas nem o orçamento estimativo de nível 3, inclusive por URL direta. [PRD 4.2][D26]
14. **CT-AUT-14.** Dado perfil AUX que concluiu o nível 1 da triagem, quando tenta aceitar a solicitação como processo DPE (nível 3), então a ação é recusada. [D07]
15. **CT-AUT-15.** Dado perfil CHE, quando tenta concluir o nível 3 sem responsável principal designado, então a aceitação é bloqueada e nenhum número DPE é consumido. [D13][D04][RN-028]
16. **CT-AUT-16.** Dado perfil CHE, quando aplica prioridade crítica provisória e o CPOF não se manifesta em 2 dias úteis, então a prioridade continua crítica, Chefia e CPOF recebem alerta e nenhum rebaixamento ocorre. [D06][RN-029]
17. **CT-AUT-17.** Dado perfil SUB sem delegação, quando tenta aplicar prioridade crítica provisória, então a ação é recusada. [D05][VAL-24]
18. **CT-AUT-18.** Dado perfil TEC com vínculo de RP, quando tenta homologar a prioridade proposta, então a ação é recusada, pois homologar é ato do CPOF. [D05]
19. **CT-AUT-19.** Dado perfil CPO, quando tenta abrir um processo que não está na fila de homologação ou ratificação, então recebe "não encontrado". [VAL-23][T-05]
20. **CT-AUT-20.** Dado usuário com perfis FIS e GCT, designado fiscal e gestor do contrato exemplo, quando atesta uma medição, então a aprovação é encaminhada à Chefia e o botão "aprovar" não aparece para ele. [D25 item 5]
21. **CT-AUT-21.** Dado perfil GCT designado gestor que atestou a medição no lugar do fiscal ausente, quando tenta aprovar a mesma medição, então a ação é recusada. [D25 item 4][RN-035]
22. **CT-AUT-22.** Dado perfil AUX habilitado, quando registra a situação "paga" sem referência do pagamento, então a gravação é recusada; com o número da ordem bancária, é aceita. [D25 item 3][M13 aceite]
23. **CT-AUT-23.** Dado perfil FIS sem designação no contrato exemplo, quando tenta registrar medição, então a ação é recusada. [D24][D25]
24. **CT-AUT-24.** Dado perfil FIS designado fiscal do contrato exemplo, quando tenta alterar o valor do contrato, então a ação é recusada. [PRD 4.2]
25. **CT-AUT-25.** Dado perfil CTD vinculado ao contrato exemplo, quando tenta encerrar uma NC aberta, então a ação é recusada; ao enviar evidência de correção, o envio é aceito e a NC aguarda verificação do fiscal. [RN-011][M10 aceite]
26. **CT-AUT-26.** Dado perfil CTD vinculado ao contrato exemplo, quando tenta aprovar uma medição ou abrir medição de outro contrato, então as duas ações são recusadas. [RN-011][D41]
27. **CT-AUT-27.** Dado perfil CTD, quando envia arquivo com o mesmo nome de um documento da Administração, então o sistema cria documento ou versão própria da contratada, sem substituir o documento da Administração. [RF-090C][D16]
28. **CT-AUT-28.** Dado perfil OEX com acesso a um único processo, quando pesquisa o número de outro processo existente, então a busca retorna vazia, sem confirmar a existência, e a negação é auditada. [D42][T-05][T-06]
29. **CT-AUT-29.** Dado perfil OEX com documento de nível 1 compartilhado, quando baixa o arquivo, então o download é permitido e registrado; para documento de nível 3 compartilhado sem liberação, a visualização é permitida e o download é recusado; após a liberação do patrocinador, o download é permitido e registrado. [D42][T-07]
30. **CT-AUT-30.** Dado perfil SPM com acesso que completou 12 meses, quando tenta entrar, então o login é recusado e sessões e links ativos já estão invalidados. [D42][RF-008C]
31. **CT-AUT-31.** Dado perfil CTD sem uso por 90 dias, quando tenta entrar, então a conta está bloqueada e o patrocinador foi avisado. [D42][RF-008D]
32. **CT-AUT-32.** Dado perfil TEC com vínculo de RP, quando tenta reduzir o nível do processo de 3 para 1, então a ação é recusada; ao aumentar de 1 para 3 com motivo, a ação é aceita e auditada; sem motivo, é recusada. [D26]
33. **CT-AUT-33.** Dado perfil TEC sem vínculo, quando tenta ver o ranking, então o módulo não aparece e a rota é recusada. [D36][RN-041]
34. **CT-AUT-34.** Dado perfil CHE, quando consulta o ranking da disciplina civil em um trimestre, então a consulta é exibida e registrada; ao pedir comparação entre civil e elétrica, a consulta é recusada. [D36]
35. **CT-AUT-35.** Dado perfil CTD, quando acessa a rota de lições aprendidas por URL direta, então recebe "não encontrado" e a negação é auditada. [D44][RF-135]
36. **CT-AUT-36.** Dado perfil TEC sem inclusão nominal, quando abre processo do mesmo tipo de um processo de origem de nível 4, então a lição desse processo não aparece entre as sugestões. [D44][D26]
37. **CT-AUT-37.** Dado perfil TEC que não é autor nem revisor, quando procura uma lição em rascunho, então ela não aparece. [D44][M16 aceite]
38. **CT-AUT-38.** Dado perfil AUD com escopo de auditoria sobre o contrato exemplo, quando tenta editar uma tarefa, então a ação é recusada; ao exportar o relatório do contrato, a exportação é permitida e identifica emissor e data. [PRD 4.2][M14 aceite]
39. **CT-AUT-39.** Dado usuário com perfis TEC e AUX, sem vínculo com o processo exemplo, quando tenta abrir documento de nível 4 desse processo, então o acesso é recusado, embora o perfil AUX conceda visualização ampla de processos. [T-01]
40. **CT-AUT-40.** Dado perfil TEC sem permissão sobre um documento, quando usa a URL temporária de arquivo copiada de outro usuário, então o acesso é recusado ou o link está expirado. [RN-013][M06 aceite]
41. **CT-AUT-41.** Dado perfil FIS que criou fotos offline e teve a conta bloqueada antes de sincronizar, quando o aparelho volta a ter conexão, então o novo acesso offline é negado e o tratamento das fotos segue a regra T-15. [D20][VAL-48]
42. **CT-AUT-42.** Dado perfil FIS autor de uma foto sincronizada, quando tenta alterar a data e a hora da foto, então a ação é recusada; ao anotar a foto, o sistema cria cópia derivada ligada à original. [D21][D22]
43. **CT-AUT-43.** Dado perfil ADM, quando tenta abrir o conteúdo de um documento de nível 1, então o acesso é recusado. [VAL-05]
44. **CT-AUT-44.** Dado perfil CHE com Telegram vinculado, quando recebe aviso de prazo vencido, então a mensagem tem apenas número do processo, tipo do evento e link que exige login, e o canal não permite aprovar nem dar ciência. [D35][RN-040]
45. **CT-AUT-45.** Dado perfil CHE que é RP do processo exemplo, quando tenta aprovar a viabilidade que ele mesmo propôs, então a ação é encaminhada à Subchefia com delegação. [VAL-28]

---

## 6. Pontos para validação da Chefia da DPE

Cada item é uma premissa deste documento. Até a validação, o desenvolvimento usa a proposta descrita. Itens que tocam áreas fora da DPE (segurança institucional, área de contratos) estão indicados.

### 6.1 Perfis e escopo

- **[VAL-01]** "Fiscal de contrato" não é perfil próprio. É designação no contrato mínimo, atribuída a usuário FIS ou TEC. Confirmar se a PMRO usa fiscais técnico e administrativo distintos, o que exigiria duas designações.
- **[VAL-02]** TEC, FIS, GCT e AUX veem todos os processos de nível 1 da DPE, e não só os atribuídos. Editar, submeter e aprovar continuam exigindo vínculo.
- **[VAL-03]** Audiência dos níveis (1.5): nível 2 inclui o demandante da unidade e exclui servidor da DPE sem vínculo; nível 3 exclui o demandante; Subchefia vê o nível 4 e entra no nível 5 só por inclusão nominal; vínculos ativos entram automaticamente na lista nominal quando o nível sobe; AUX vê níveis 2 e 3 só com vínculo; auditor vê níveis 4 e 5 só com autorização da Chefia. Depende também da segurança institucional [D26].
- **[VAL-04]** Veem dados pessoais sem máscara: CHE, SUB, AUX (triagem e cadastro) e RP (do demandante do próprio processo).
- **[VAL-05]** O administrador não vê conteúdo de processos, documentos e medições; vê só metadados técnicos, eventos de segurança e painel de saúde.
- **[VAL-06]** As regras de D42 valem para SPM, OEX, CTD e AUD. O demandante não é "externo". O CPOF atua por função desde a Entrega 1 e, a partir da Entrega 3, tem a Chefia como patrocinadora.
- **[VAL-10]** Segundo fator para órgãos estaduais fora da PMRO (ex.: SESDEC, DER) e para auditoria e controle interno. D42 só cita "órgãos externos ao Estado" e "setores internos".

### 6.2 Contas, delegação, acesso externo e parâmetros

- **[VAL-07]** Podem ser patrocinadores CHE, SUB, TEC, FIS e GCT; AUX não. TEC, FIS e GCT só patrocinam itens com vínculo. Se o patrocinador for inativado, os acessos precisam de novo patrocinador.
- **[VAL-08]** O administrador valida identidade e vínculo do externo antes da ativação.
- **[VAL-09]** "Documento restrito" para D42 = níveis 2 a 5. A liberação de download é por documento, com motivo e validade.
- **[VAL-11]** Ninguém atribui perfil a si mesmo; concessão de ADM, CHE e SUB exige aprovação da Chefia.
- **[VAL-12]** Recebem delegação: Subchefia e, para revisão de lições e nível 3 da triagem, servidor designado. Subdelegação proibida. Definir se há substituição automática do Chefe em afastamento.
- **[VAL-13]** Se a mesma pessoa pode preparar e aprovar alteração de parâmetro (ex.: Chefia que prepara e aprova).

### 6.3 Cadastros, solicitação e triagem

- **[VAL-14]** AUX mantém unidades, imóveis e empresas; GCT mantém empresas dos seus contratos; AUX decide possível duplicidade.
- **[VAL-15]** Alteração do calendário de dias úteis segue a governança de parâmetros (aprovação da Chefia).
- **[VAL-16]** O demandante vê as solicitações de toda a unidade, e não só as que ele abriu.
- **[VAL-17]** O demandante pode desistir da solicitação enviada antes do início da triagem.
- **[VAL-18]** Não aceitar ou indeferir solicitação é ato do nível 3 da triagem.
- **[VAL-19]** CHE ou SUB designa o técnico da triagem; esse técnico registra a prioridade proposta no nível 2, e o nível 3 a confirma.
- **[VAL-20]** O nível 3 pode ser delegado à Subchefia ou a outro servidor com delegação formal.
- **[VAL-21]** A mesma pessoa pode atuar nos níveis 2 e 3; o autor de solicitação aberta pela DPE pode fazer o nível 1.
- **[VAL-52]** A revisão do porte depois da triagem é proposta pelo RP e decidida por CHE ou SUB.

### 6.4 Prioridade

- **[VAL-22]** O demandante vê a prioridade homologada, sem o fundamento interno.
- **[VAL-23]** Qualquer usuário com perfil CPOF homologa e ratifica; definir se o CPOF quer designar pessoas específicas ou delegar internamente. O CPOF vê apenas os dados da fila de homologação e um painel dessa fila.
- **[VAL-24]** A Subchefia só aplica prioridade crítica provisória com delegação, pois D05 cita apenas a Chefia.
- **[VAL-25]** Na revisão periódica, quem propõe manter ou alterar é RP, CHE ou SUB.

### 6.5 Fluxo, projetos, documentos e campo

- **[VAL-26]** O RP também registra estados de espera com motivo e prazo, além do auxiliar autorizado.
- **[VAL-27]** Atos não listados em D09, com alçada proposta: retomar processo suspenso, dispensar ou repetir fase, dispensar entrega, reatribuir responsável principal e aprovar ativação de integração ficam com CHE ou SUB com delegação; arquivar processo encerrado fica com AUX habilitado.
- **[VAL-28]** Quando o proponente do ato crítico for o Chefe, aprova a Subchefia com delegação.
- **[VAL-29]** Procedimento de reabertura de processo encerrado (já pendente no PRD 19.2, item 15).
- **[VAL-30]** O aprovador de entrega de disciplina não pode ser o autor. Definir a regra para disciplinas com um único profissional na equipe (ex.: engenharia agronômica): aprovação pela Chefia como exceção registrada ou autoaprovação com ressalva.
- **[VAL-31]** Lista de documentos críticos sujeitos a aprovação (RF-049) e o aprovador de cada tipo.
- **[VAL-32]** Quem anexa escolhe nível igual ou mais restritivo que o do processo; RD aumenta o nível dos documentos da sua disciplina.
- **[VAL-33]** Momento e responsável pela redução do nível do orçamento estimativo após a fase pública da licitação (proposta: ato manual de CHE ou SUB).
- **[VAL-34]** Redação de modelos de checklist por TEC ou GCT habilitados, com publicação pela Chefia.
- **[VAL-35]** AUX agenda e cancela vistorias e preenche checklists administrativos.
- **[VAL-36]** O relatório de fiscalização periódica não exige aprovação; o laudo do fluxo F1 exige aprovação final da Chefia.
- **[VAL-37]** O demandante vê a data agendada de vistoria na sua unidade; a contratada vê relatório de fiscalização, fotos e checklist compartilhados no contrato.
- **[VAL-55]** Entregas técnicas compartilhadas com a unidade demandante (ex.: programa de necessidades) e se a unidade precisa manifestar concordância.

### 6.6 NC, contratos e medição

- **[VAL-38]** Quem cancela NC e quem prorroga o prazo de correção (proposta: fiscal prorroga com motivo; CHE ou SUB cancela).
- **[VAL-39]** CHE ou AUX habilitado registra a designação de fiscal e gestor com base no ato formal. Rescisão e sanção ficam só como referência ao SEI.
- **[VAL-40]** Acesso do setor financeiro ou de outros setores a contratos e medições, sempre por compartilhamento.
- **[VAL-41]** A contratada vê a situação das medições do próprio contrato no MVP (D41 não cita medição).
- **[VAL-42]** Medição: CHE ou SUB aprova quando fiscal e gestor são a mesma pessoa; SUB aprova quando o Chefe é o fiscal-gestor; o substituto designado aprova quando o gestor está impedido; CHE ou SUB cancela medição já atestada. Depende da área de contratos da PMRO [D25].

### 6.7 Painéis, auditoria, lições e regras transversais

- **[VAL-43]** Ninguém exporta o ranking. Auditoria e administrador (como evento de segurança) veem o registro das consultas ao ranking.
- **[VAL-44]** O auxiliar administrativo conta como "profissional da DPE" para registrar lições. O revisor delegado revisa e recomenda, mas só CHE e SUB publicam. Só CHE e SUB exportam lições.
- **[VAL-45]** Auditoria e controle interno não acessam lições aprendidas, por serem perfil externo pela D41.
- **[VAL-46]** A Subchefia vê a trilha completa de auditoria. O administrador vê eventos funcionais sem o conteúdo de processos de nível 3 a 5.
- **[VAL-47]** Externos veem o histórico das próprias ações.
- **[VAL-48]** Registros novos criados offline antes de uma revogação são aceitos e marcados para revisão da Chefia.
- **[VAL-49]** Externo recebe "não encontrado", e não "acesso negado", para item fora do escopo. Depende também da segurança institucional.
- **[VAL-50]** Limite de negações repetidas que dispara alerta de segurança (proposta inicial: 10 negações em 10 minutos, editável pela governança).
- **[VAL-51]** Em processo suspenso ou sobrestado, só comunicação, documentos de consulta e retomada ficam liberados.
- **[VAL-53]** Se demandante e externos podem exportar os dados que veem (proposta: demandante exporta a lista da própria unidade; externos não exportam).
- **[VAL-54]** Setor interno redistribui comunicação dentro do próprio setor.
