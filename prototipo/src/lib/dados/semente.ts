/**
 * Dados FICTÍCIOS do ambiente de demonstração (D31).
 * Nenhum nome, número de processo, valor ou unidade foi copiado da planilha real da DPE.
 * Os números SEI seguem um formato ilustrativo com prefixo 9999, que não existe.
 */
import { FLUXOS } from "./fluxos"
import { HOJE, somarDiasUteis } from "../dominio/regras"
import { DISCIPLINAS } from "../dominio/tipos"
import type {
  Backup,
  CodigoFluxo,
  Comunicacao,
  Contrato,
  Disciplina,
  Documento,
  Estado,
  Evento,
  Fase,
  Licao,
  Medicao,
  NaoConformidade,
  NaturezaPrazo,
  Notificacao,
  Parametro,
  Porte,
  Prioridade,
  Processo,
  RegistroAuditoria,
  SituacaoPrioridade,
  Tarefa,
  TipoDemanda,
  Unidade,
  Usuario,
  Vistoria,
} from "../dominio/tipos"

// ---------------------------------------------------------------- Unidades
export const UNIDADES: Unidade[] = [
  { id: "cg", sigla: "CG", nome: "Comando-Geral", municipio: "Porto Velho", tipo: "comando", comandante: "u-cmt" },
  { id: "chemg", sigla: "CHEMG", nome: "Chefia do Estado-Maior Geral", municipio: "Porto Velho", tipo: "comando", paiId: "cg" },
  { id: "cpof", sigla: "CPOF", nome: "Coordenadoria de Planejamento, Orçamento e Finanças", municipio: "Porto Velho", tipo: "diretoria", paiId: "chemg" },
  { id: "daal", sigla: "DAAL", nome: "Diretoria de Apoio Administrativo e Logístico", municipio: "Porto Velho", tipo: "diretoria", paiId: "chemg" },
  { id: "dpe", sigla: "DPE", nome: "Divisão de Projetos Estruturais", municipio: "Porto Velho", tipo: "secao", paiId: "daal", comandante: "u-che" },
  { id: "dof", sigla: "DOF", nome: "Diretoria de Orçamento e Finanças", municipio: "Porto Velho", tipo: "diretoria", paiId: "chemg" },
  { id: "qcg", sigla: "QCG", nome: "Quartel do Comando-Geral", municipio: "Porto Velho", tipo: "especializada", paiId: "cg" },
  { id: "crp1", sigla: "CRP I", nome: "1º Comando Regional (fictício)", municipio: "Porto Velho", tipo: "comando", paiId: "cg" },
  { id: "crp2", sigla: "CRP II", nome: "2º Comando Regional (fictício)", municipio: "Ji-Paraná", tipo: "comando", paiId: "cg" },
  { id: "crp3", sigla: "CRP III", nome: "3º Comando Regional (fictício)", municipio: "Vilhena", tipo: "comando", paiId: "cg" },
  { id: "b1", sigla: "1º BPM-F", nome: "1º Batalhão Fictício", municipio: "Porto Velho", tipo: "batalhao", paiId: "crp1" },
  { id: "b2", sigla: "2º BPM-F", nome: "2º Batalhão Fictício", municipio: "Ji-Paraná", tipo: "batalhao", paiId: "crp2" },
  { id: "b3", sigla: "3º BPM-F", nome: "3º Batalhão Fictício", municipio: "Vilhena", tipo: "batalhao", paiId: "crp3" },
  { id: "b4", sigla: "4º BPM-F", nome: "4º Batalhão Fictício", municipio: "Cacoal", tipo: "batalhao", paiId: "crp2" },
  { id: "b5", sigla: "5º BPM-F", nome: "5º Batalhão Fictício", municipio: "Ariquemes", tipo: "batalhao", paiId: "crp1" },
  { id: "b6", sigla: "6º BPM-F", nome: "6º Batalhão Fictício", municipio: "Guajará-Mirim", tipo: "batalhao", paiId: "crp1" },
  { id: "c11", sigla: "1ª CIA/2º BPM-F", nome: "1ª Companhia do 2º Batalhão Fictício", municipio: "Ouro Preto do Oeste", tipo: "companhia", paiId: "b2" },
  { id: "c21", sigla: "2ª CIA/4º BPM-F", nome: "2ª Companhia do 4º Batalhão Fictício", municipio: "Pimenta Bueno", tipo: "companhia", paiId: "b4" },
  { id: "c31", sigla: "1ª CIA/3º BPM-F", nome: "1ª Companhia do 3º Batalhão Fictício", municipio: "Colorado do Oeste", tipo: "companhia", paiId: "b3" },
  { id: "bpe", sigla: "BPE-F", nome: "Batalhão de Operações Especiais Fictício", municipio: "Porto Velho", tipo: "especializada", paiId: "cg" },
  { id: "cfap", sigla: "CFAP-F", nome: "Centro de Formação Fictício", municipio: "Porto Velho", tipo: "especializada", paiId: "cg" },
]

// ---------------------------------------------------------------- Usuários
const u = (
  id: string,
  nome: string,
  posto: string,
  perfis: Usuario["perfis"],
  funcao: string,
  unidadeId: string,
  disciplina?: Disciplina,
  externo?: Usuario["externo"],
): Usuario => ({
  id,
  nome,
  posto,
  perfis,
  funcao,
  unidadeId,
  disciplina,
  externo,
  email: `${id}@exemplo.invalid`,
  iniciais: nome
    .split(" ")
    .filter((p) => p.length > 2)
    .slice(0, 2)
    .map((p) => p[0])
    .join(""),
})

export const USUARIOS: Usuario[] = [
  u("u-che", "Helena Teste", "Ten.-Cel.", ["CHE"], "Chefe da Divisão (Eng. Eletricista)", "dpe", "eletrico"),
  u("u-sub", "Ricardo Exemplo", "Maj.", ["SUB"], "Subchefe da Divisão", "dpe"),
  u("u-civ1", "Marina Modelo", "Cap.", ["TEC"], "Engenheira Civil", "dpe", "estrutural"),
  u("u-civ2", "Paulo Amostra", "1º Sgt.", ["TEC", "FIS"], "Engenheiro Civil", "dpe", "estrutural"),
  u("u-civ3", "Joana Simulada", "2º Sgt.", ["TEC"], "Engenheira Civil", "dpe", "hidrossanitario"),
  u("u-civ4", "André Demonstração", "1º Sgt.", ["TEC", "FIS"], "Engenheiro Civil", "dpe", "orcamento"),
  u("u-civ5", "Carla Protótipo", "Cb.", ["TEC"], "Engenheira Civil", "dpe", "drenagem"),
  u("u-arq1", "Beatriz Ficção", "1º Sgt.", ["TEC"], "Arquiteta", "dpe", "arquitetura"),
  u("u-arq2", "Lucas Ensaio", "2º Sgt.", ["TEC"], "Arquiteto", "dpe", "arquitetura"),
  u("u-arq3", "Sofia Rascunho", "Sd.", ["TEC"], "Arquiteta", "dpe", "arquitetura"),
  u("u-ele1", "Thiago Piloto", "2º Sgt.", ["TEC"], "Engenheiro Eletricista", "dpe", "eletrico"),
  u("u-agr1", "Rafael Hipótese", "3º Sgt.", ["TEC"], "Engenheiro Agrônomo", "dpe", "agronomia"),
  u("u-gct1", "Fernanda Cenário", "Cap.", ["GCT"], "Gestora de contratos", "daal"),
  u("u-aux1", "Daniel Roteiro", "Cb.", ["AUX"], "Auxiliar administrativo", "dpe"),
  u("u-aux2", "Patrícia Esboço", "Sd.", ["AUX"], "Auxiliar administrativo", "dpe"),
  u("u-adm", "Igor Configuração", "3º Sgt.", ["ADM"], "Administrador do sistema", "dpe"),
  u("u-dem1", "Mário Unidade", "Cap.", ["DEM"], "Chefe da Seção Administrativa", "b2"),
  u("u-dem2", "Clara Solicitante", "1º Ten.", ["DEM"], "Subcomandante", "b4"),
  u("u-cpo", "Eduardo Planejamento", "Maj.", ["CPO"], "Coordenador do CPOF", "cpof"),
  u("u-cmt", "Comandante Fictício", "Cel.", ["CHE"], "Comandante-Geral (demonstração)", "cg"),
  u("u-spm", "Vera Orçamento", "Cap.", ["SPM"], "Analista da DOF", "dof", undefined, {
    organizacao: "DOF / PMRO",
    patrocinadorId: "u-che",
    validade: "2027-06-30",
  }),
  u("u-oex", "Gustavo Licitação", "Sr.", ["OEX"], "Analista de licitações", "dpe", undefined, {
    organizacao: "Superintendência de Licitações (fictícia)",
    patrocinadorId: "u-sub",
    validade: "2027-03-31",
  }),
  u("u-ctd", "Roberta Construtora", "Sra.", ["CTD"], "Responsável técnica da contratada", "dpe", undefined, {
    organizacao: "Construtora Exemplo Ltda. (fictícia)",
    patrocinadorId: "u-gct1",
    validade: "2027-05-15",
  }),
  u("u-aud", "Otávio Controle", "Sr.", ["AUD"], "Auditor do controle interno", "dpe", undefined, {
    organizacao: "Controladoria (fictícia)",
    patrocinadorId: "u-che",
    validade: "2027-02-28",
  }),
]

export const USUARIO_PADRAO_POR_PERFIL: Record<string, string> = {
  CHE: "u-che",
  SUB: "u-sub",
  TEC: "u-arq1",
  FIS: "u-civ2",
  GCT: "u-gct1",
  AUX: "u-aux1",
  ADM: "u-adm",
  DEM: "u-dem1",
  CPO: "u-cpo",
  SPM: "u-spm",
  OEX: "u-oex",
  CTD: "u-ctd",
  AUD: "u-aud",
}

// ---------------------------------------------------------------- Processos
interface Spec {
  titulo: string
  tipo: TipoDemanda
  fluxo: CodigoFluxo
  fase: string
  estado: Estado
  prioridade: Prioridade
  sitPrio?: SituacaoPrioridade
  unidade: string
  resp?: string
  porte: Porte
  abertura: string
  ultima: string
  prazoExt?: [string, NaturezaPrazo]
  custo?: number
  motivo?: string
  prazoEstado?: string
  nivelTriagem?: 1 | 2 | 3
  urgencia?: Prioridade
  etiquetas?: string[]
  fonte?: string
}

const SPECS: Spec[] = [
  // F2 — projetos
  { titulo: "Reforma do alojamento e banheiros da sede", tipo: "reforma", fluxo: "F2", fase: "F2.05", estado: "aguardando_demandante", prioridade: "alta", unidade: "b2", resp: "u-arq1", porte: "medio", abertura: "2026-08-11", ultima: "2026-11-24", custo: 486000, motivo: "Falta planta atualizada do imóvel", prazoEstado: "2026-12-09", fonte: "Tesouro estadual" },
  { titulo: "Ampliação do pavimento administrativo", tipo: "ampliacao", fluxo: "F2", fase: "F2.06", estado: "ativo", prioridade: "alta", unidade: "b4", resp: "u-civ1", porte: "grande", abertura: "2026-05-04", ultima: "2026-11-27", custo: 1280000, prazoExt: ["2027-02-15", "contratual"], fonte: "Convênio federal" },
  { titulo: "Construção de muro e guarita perimetral", tipo: "construcao", fluxo: "F2", fase: "F2.08", estado: "ativo", prioridade: "critica", unidade: "b6", resp: "u-civ4", porte: "medio", abertura: "2026-07-20", ultima: "2026-11-30", custo: 398500, prazoExt: ["2026-12-18", "judicial"], etiquetas: ["segurança"] },
  { titulo: "Adequação elétrica e subestação 150 kVA", tipo: "reforma", fluxo: "F2", fase: "F2.06", estado: "ativo", prioridade: "alta", unidade: "b3", resp: "u-ele1", porte: "medio", abertura: "2026-06-02", ultima: "2026-11-12", custo: 212300, etiquetas: ["eficiência energética"] },
  { titulo: "Reforma da cobertura do refeitório", tipo: "manutencao", fluxo: "F2", fase: "F2.03", estado: "ativo", prioridade: "media", unidade: "c11", resp: "u-civ5", porte: "pequeno", abertura: "2026-10-01", ultima: "2026-11-10", custo: 96000 },
  { titulo: "Projeto de quartel para companhia destacada", tipo: "construcao", fluxo: "F2", fase: "F2.04", estado: "sobrestado", prioridade: "media", unidade: "c31", resp: "u-arq2", porte: "grande", abertura: "2026-03-15", ultima: "2026-10-20", custo: 2350000, motivo: "Regularização fundiária do terreno em andamento", prazoEstado: "2027-01-20" },
  { titulo: "Reestruturação do centro de operações", tipo: "reforma", fluxo: "F2", fase: "F2.07", estado: "ativo", prioridade: "alta", unidade: "b5", resp: "u-arq1", porte: "medio", abertura: "2026-04-22", ultima: "2026-11-26", custo: 313000 },
  { titulo: "Cobertura de garagem para viaturas", tipo: "construcao", fluxo: "F2", fase: "F2.09", estado: "ativo", prioridade: "media", unidade: "bpe", resp: "u-civ2", porte: "pequeno", abertura: "2026-06-30", ultima: "2026-11-28", custo: 154000 },
  { titulo: "Prédio da corregedoria (fictício)", tipo: "construcao", fluxo: "F2", fase: "F2.10", estado: "aguardando_externo", prioridade: "alta", unidade: "qcg", resp: "u-arq2", porte: "grande", abertura: "2026-02-18", ultima: "2026-11-05", custo: 3980000, motivo: "Licitação na superintendência de licitações", prazoEstado: "2027-01-31" },
  { titulo: "Sistema de prevenção e combate a incêndio", tipo: "reforma", fluxo: "F2", fase: "F2.06", estado: "ativo", prioridade: "critica", unidade: "cfap", resp: "u-civ3", porte: "medio", abertura: "2026-09-02", ultima: "2026-11-30", custo: 268000, prazoExt: ["2026-12-30", "orgao_externo"], etiquetas: ["PPCI"] },
  { titulo: "Reforma parcial e acessibilidade da recepção", tipo: "reforma", fluxo: "F2", fase: "F2.05", estado: "ativo", prioridade: "baixa", unidade: "b1", resp: "u-arq3", porte: "pequeno", abertura: "2026-09-25", ultima: "2026-11-06", custo: 78000 },
  { titulo: "Drenagem pluvial do pátio de instrução", tipo: "manutencao", fluxo: "F2", fase: "F2.04", estado: "ativo", prioridade: "media", unidade: "cfap", resp: "u-civ5", porte: "medio", abertura: "2026-08-19", ultima: "2026-11-02", custo: 187000 },
  { titulo: "Projeto do canil e área de treinamento", tipo: "construcao", fluxo: "F2", fase: "F2.08", estado: "aguardando_interno", prioridade: "media", unidade: "bpe", resp: "u-civ4", porte: "pequeno", abertura: "2026-05-28", ultima: "2026-11-18", custo: 142000, motivo: "Aguardando definição da fonte de recurso pela DOF", prazoEstado: "2026-12-15" },
  { titulo: "Reforma das instalações hidrossanitárias", tipo: "manutencao", fluxo: "F2", fase: "F2.06", estado: "ativo", prioridade: "media", unidade: "b3", resp: "u-civ3", porte: "pequeno", abertura: "2026-10-14", ultima: "2026-11-25", custo: 64000 },
  { titulo: "Paisagismo e arborização da área frontal", tipo: "projeto", fluxo: "F2", fase: "F2.04", estado: "ativo", prioridade: "baixa", unidade: "qcg", resp: "u-agr1", porte: "pequeno", abertura: "2026-10-28", ultima: "2026-11-21", custo: 38000 },
  { titulo: "Ampliação do alojamento feminino", tipo: "ampliacao", fluxo: "F2", fase: "F2.05", estado: "ativo", prioridade: "alta", unidade: "b5", resp: "u-arq3", porte: "medio", abertura: "2026-07-07", ultima: "2026-11-13", custo: 356000 },
  { titulo: "Plano de manutenção predial do QCG — bloco B", tipo: "manutencao", fluxo: "F2", fase: "F2.03", estado: "suspenso", prioridade: "baixa", unidade: "qcg", resp: "u-civ1", porte: "medio", abertura: "2026-04-03", ultima: "2026-09-30", motivo: "Suspenso por decisão da Chefia até o fim do exercício", prazoEstado: "2027-02-01" },
  // F1 — vistorias e laudos
  { titulo: "Vistoria de fissuras na laje do almoxarifado", tipo: "vistoria", fluxo: "F1", fase: "F1.04", estado: "ativo", prioridade: "critica", unidade: "c21", resp: "u-civ2", porte: "pequeno", abertura: "2026-11-24", ultima: "2026-11-27", etiquetas: ["risco estrutural"] },
  { titulo: "Laudo de adequação de imóvel para locação", tipo: "laudo", fluxo: "F1", fase: "F1.06", estado: "ativo", prioridade: "alta", unidade: "b4", resp: "u-civ1", porte: "pequeno", abertura: "2026-10-30", ultima: "2026-11-26", prazoExt: ["2026-12-12", "autoridade_superior"] },
  { titulo: "Laudo elétrico do pavilhão de aulas", tipo: "laudo", fluxo: "F1", fase: "F1.07", estado: "ativo", prioridade: "media", unidade: "cfap", resp: "u-ele1", porte: "pequeno", abertura: "2026-10-16", ultima: "2026-11-29" },
  { titulo: "Vistoria de infiltração na sala de rádio", tipo: "vistoria", fluxo: "F1", fase: "F1.03", estado: "ativo", prioridade: "media", unidade: "b6", resp: "u-civ5", porte: "pequeno", abertura: "2026-11-18", ultima: "2026-11-19" },
  { titulo: "Avaliação estrutural para módulos fotovoltaicos", tipo: "laudo", fluxo: "F1", fase: "F1.05", estado: "ativo", prioridade: "media", unidade: "b2", resp: "u-civ1", porte: "pequeno", abertura: "2026-09-08", ultima: "2026-11-04", etiquetas: ["eficiência energética"] },
  { titulo: "Vistoria técnica pós-temporal", tipo: "vistoria", fluxo: "F1", fase: "F1.08", estado: "aguardando_demandante", prioridade: "alta", unidade: "c11", resp: "u-civ2", porte: "pequeno", abertura: "2026-10-05", ultima: "2026-11-20", motivo: "Aguardando ciência da unidade sobre o laudo", prazoEstado: "2026-12-04" },
  // F3 — fiscalização
  { titulo: "Fiscalização da reforma da sede administrativa", tipo: "fiscalizacao", fluxo: "F3", fase: "F3.05", estado: "ativo", prioridade: "alta", unidade: "b2", resp: "u-civ2", porte: "grande", abertura: "2026-03-02", ultima: "2026-11-29", custo: 1547000 },
  { titulo: "Fiscalização da construção do centro de treinamento", tipo: "fiscalizacao", fluxo: "F3", fase: "F3.02", estado: "ativo", prioridade: "media", unidade: "b5", resp: "u-civ4", porte: "grande", abertura: "2026-04-14", ultima: "2026-11-25", custo: 2310000 },
  { titulo: "Fiscalização do muro do complexo do QCG", tipo: "fiscalizacao", fluxo: "F3", fase: "F3.04", estado: "ativo", prioridade: "critica", unidade: "qcg", resp: "u-civ2", porte: "medio", abertura: "2026-06-10", ultima: "2026-11-30", custo: 1181000 },
  // F0 — simplificado
  { titulo: "Parecer sobre cessão de uso de terreno", tipo: "regularizacao", fluxo: "F0", fase: "F0.03", estado: "ativo", prioridade: "media", unidade: "b3", resp: "u-civ1", porte: "pequeno", abertura: "2026-10-09", ultima: "2026-11-09" },
  { titulo: "Orçamento estimativo para mobiliário técnico", tipo: "orcamento", fluxo: "F0", fase: "F0.03", estado: "ativo", prioridade: "baixa", unidade: "dof", resp: "u-civ4", porte: "pequeno", abertura: "2026-11-03", ultima: "2026-11-23" },
  // Encerrados (histórico)
  { titulo: "Reforma da calçada do complexo administrativo", tipo: "reforma", fluxo: "F2", fase: "F2.10", estado: "encerrado", prioridade: "media", unidade: "qcg", resp: "u-civ5", porte: "pequeno", abertura: "2026-01-12", ultima: "2026-07-30", custo: 119000 },
  { titulo: "Laudo estrutural da caixa d'água", tipo: "laudo", fluxo: "F1", fase: "F1.08", estado: "encerrado", prioridade: "alta", unidade: "b1", resp: "u-civ1", porte: "pequeno", abertura: "2026-02-03", ultima: "2026-03-20" },
  { titulo: "Projeto de reforma de contêiner para posto avançado", tipo: "reforma", fluxo: "F2", fase: "F2.10", estado: "encerrado", prioridade: "baixa", unidade: "c21", resp: "u-arq2", porte: "pequeno", abertura: "2026-01-20", ultima: "2026-05-11", custo: 58000 },
  { titulo: "Vistoria de imóvel ofertado em doação", tipo: "vistoria", fluxo: "F1", fase: "F1.02", estado: "cancelado", prioridade: "baixa", unidade: "b6", resp: "u-civ5", porte: "pequeno", abertura: "2026-05-02", ultima: "2026-05-20", motivo: "Doação desistida pelo proponente" },
  // Triagem (sem número DPE — D04)
  { titulo: "Infiltração e mofo no alojamento masculino", tipo: "manutencao", fluxo: "F2", fase: "F2.02", estado: "em_triagem", prioridade: "alta", sitPrio: "proposta", unidade: "b4", porte: "pequeno", abertura: "2026-11-25", ultima: "2026-11-28", nivelTriagem: 2, urgencia: "alta" },
  { titulo: "Risco de queda de marquise na entrada principal", tipo: "vistoria", fluxo: "F1", fase: "F1.02", estado: "em_triagem", prioridade: "critica", sitPrio: "critica_provisoria", unidade: "b1", porte: "pequeno", abertura: "2026-11-30", ultima: "2026-11-30", nivelTriagem: 3, urgencia: "critica", etiquetas: ["risco à vida"] },
  { titulo: "Ampliação do estacionamento de viaturas", tipo: "ampliacao", fluxo: "F2", fase: "F2.01", estado: "enviado", prioridade: "media", sitPrio: "proposta", unidade: "b2", porte: "medio", abertura: "2026-11-29", ultima: "2026-11-29", nivelTriagem: 1, urgencia: "media" },
  { titulo: "Laudo para regularização junto ao Corpo de Bombeiros", tipo: "laudo", fluxo: "F1", fase: "F1.02", estado: "em_triagem", prioridade: "alta", sitPrio: "proposta", unidade: "c31", porte: "pequeno", abertura: "2026-11-21", ultima: "2026-11-26", nivelTriagem: 2, urgencia: "alta", prazoExt: ["2027-01-10", "orgao_externo"] },
  { titulo: "Troca do piso da sala de instrução", tipo: "manutencao", fluxo: "F2", fase: "F2.01", estado: "devolvido", prioridade: "baixa", sitPrio: "proposta", unidade: "b2", porte: "pequeno", abertura: "2026-11-14", ultima: "2026-11-20", motivo: "Faltam fotos e croqui da sala", prazoEstado: "2026-12-04", urgencia: "baixa" },
  { titulo: "Climatização do centro de comunicações", tipo: "reforma", fluxo: "F2", fase: "F2.01", estado: "enviado", prioridade: "alta", sitPrio: "proposta", unidade: "bpe", porte: "medio", abertura: "2026-11-30", ultima: "2026-11-30", nivelTriagem: 1, urgencia: "alta" },
]

const DISCIPLINAS_POR_FLUXO: Record<CodigoFluxo, Disciplina[]> = {
  F0: ["orcamento"],
  F1: ["estrutural"],
  F2: ["arquitetura", "estrutural", "eletrico", "hidrossanitario", "orcamento"],
  F3: ["estrutural"],
}
const TECNICO_POR_DISCIPLINA: Record<string, string> = {
  arquitetura: "u-arq1",
  estrutural: "u-civ1",
  eletrico: "u-ele1",
  hidrossanitario: "u-civ3",
  orcamento: "u-civ4",
  drenagem: "u-civ5",
  ppci: "u-civ3",
  agronomia: "u-agr1",
}

function hashFicticio(semente: number): string {
  let h = semente * 2654435761
  let s = ""
  for (let i = 0; i < 16; i++) {
    h = (h ^ (h >>> 13)) * 1274126177
    s += ((h >>> 0) % 16).toString(16)
  }
  return s
}

function construirFases(fluxo: CodigoFluxo, atual: string, estado: Estado, abertura: string): Fase[] {
  const fases = FLUXOS[fluxo].fases
  const idx = fases.findIndex((f) => f.codigo === atual)
  const encerrado = estado === "encerrado"
  return fases.map((f, i) => {
    if (i < idx || (encerrado && i === idx)) {
      const inicio = somarDiasUteis(abertura, i * 9)
      return {
        ...f,
        situacao: f.codigo === "F2.07" && fluxo === "F2" && i % 3 === 0 ? "dispensada" : "concluida",
        inicio,
        fim: somarDiasUteis(abertura, i * 9 + 8),
        aprovador: ["F1.07", "F2.04", "F2.10"].includes(f.codigo) ? "u-che" : undefined,
      }
    }
    if (i === idx) return { ...f, situacao: "em_andamento", inicio: somarDiasUteis(abertura, Math.max(0, i * 9)) }
    return { ...f, situacao: "nao_iniciada" }
  }) as Fase[]
}

function mesesDesde(iso: string) {
  return iso.slice(0, 7)
}

const contadorPorMes: Record<string, number> = {}
function numeroDpe(aceitacao: string): string {
  const mes = mesesDesde(aceitacao)
  contadorPorMes[mes] = (contadorPorMes[mes] ?? 0) + 1
  return `DPE-${mes.replace("-", "-")}-${String(contadorPorMes[mes]).padStart(4, "0")}`
}

function construirProcesso(s: Spec, i: number): Processo {
  const id = `p${String(i + 1).padStart(2, "0")}`
  const aceito = !["enviado", "em_triagem", "devolvido", "rascunho"].includes(s.estado)
  const aceitacao = aceito ? somarDiasUteis(s.abertura, 3) : undefined
  const numero = aceitacao ? numeroDpe(aceitacao) : undefined
  const protocolo = `PROT-${s.abertura.slice(0, 4)}-${String(1200 + i * 7).padStart(6, "0")}`
  const disciplinas = DISCIPLINAS_POR_FLUXO[s.fluxo]
  const equipe: Processo["equipe"] = aceito
    ? [
        { usuarioId: s.resp!, papel: "Responsável principal" },
        ...disciplinas
          .filter((d) => TECNICO_POR_DISCIPLINA[d] !== s.resp)
          .slice(0, s.porte === "grande" ? 4 : s.porte === "medio" ? 2 : 1)
          .map((d) => ({ usuarioId: TECNICO_POR_DISCIPLINA[d], papel: "Responsável por disciplina", disciplina: d })),
      ]
    : []
  const fases = aceito ? construirFases(s.fluxo, s.fase, s.estado, s.abertura) : []
  const tarefas: Tarefa[] = aceito && !["encerrado", "cancelado"].includes(s.estado)
    ? equipe.slice(0, 3).map((m, k) => ({
        id: `${id}-t${k + 1}`,
        titulo:
          k === 0
            ? `Conduzir a fase ${FLUXOS[s.fluxo].fases.find((f) => f.codigo === s.fase)?.nome.toLowerCase()}`
            : `Entregar ${m.disciplina ? `o projeto ${DISCIPLINAS[m.disciplina].toLowerCase()}` : "os insumos"} da fase atual`,
        responsavelId: m.usuarioId,
        disciplina: m.disciplina as Disciplina | undefined,
        prazo: somarDiasUteis(s.ultima, 4 + k * 5 - (i % 4) * 3),
        situacao: k === 2 ? "concluida" : k === 1 ? "em_andamento" : "aberta",
        faseCodigo: s.fase,
      }))
    : []
  const eventos: Evento[] = [
    { id: `${id}-e1`, data: `${s.abertura}T09:12:00`, tipo: "estado", titulo: "Solicitação enviada para triagem", detalhe: `Protocolo ${protocolo}`, autorId: s.unidade === "b4" ? "u-dem2" : "u-dem1" },
  ]
  if (aceito) {
    eventos.push(
      { id: `${id}-e2`, data: `${s.abertura}T15:40:00`, tipo: "transicao", titulo: "Triagem nível 1 concluída", detalhe: "Cadastro, documentos e unidade conferidos", autorId: "u-aux1" },
      { id: `${id}-e3`, data: `${aceitacao}T10:05:00`, tipo: "transicao", titulo: `Demanda aceita · número ${numero} gerado`, detalhe: "Aceitação pela Chefia (triagem nível 3)", autorId: "u-che" },
      { id: `${id}-e4`, data: `${aceitacao}T10:06:00`, tipo: "atribuicao", titulo: "Responsável principal designado", detalhe: USUARIOS.find((x) => x.id === s.resp)?.nome, autorId: "u-che" },
      { id: `${id}-e5`, data: `${somarDiasUteis(s.abertura, 6)}T11:20:00`, tipo: "prioridade", titulo: `Prioridade homologada pelo CPOF: ${s.prioridade}`, detalhe: "Proposta da triagem mantida", autorId: "u-cpo" },
    )
    if (i % 5 === 1) {
      eventos.push({ id: `${id}-e6`, data: `${somarDiasUteis(s.abertura, 20)}T09:00:00`, tipo: "excecao", titulo: "Etapa repetida: Levantamentos (2ª vez)", detalhe: "Motivo: medidas divergentes do imóvel", autorId: s.resp!, destaque: true })
    }
    eventos.push(
      { id: `${id}-e7`, data: `${s.ultima}T10:05:00`, tipo: "documento", titulo: "Documento enviado", detalhe: "Nova versão anexada ao processo", autorId: s.resp! },
    )
    if (s.motivo) {
      eventos.push({ id: `${id}-e8`, data: `${s.ultima}T14:20:00`, tipo: "estado", titulo: `Estado alterado para ${s.estado.replaceAll("_", " ")}`, detalhe: `Motivo: ${s.motivo}${s.prazoEstado ? ` · Prazo: ${s.prazoEstado.split("-").reverse().join("/")}` : ""}`, autorId: s.resp ?? "u-che" })
    }
  } else if (s.estado === "devolvido") {
    eventos.push({ id: `${id}-e2`, data: `${s.ultima}T16:00:00`, tipo: "estado", titulo: "Devolvido para complementação", detalhe: s.motivo, autorId: "u-aux1" })
  } else if (s.nivelTriagem && s.nivelTriagem > 1) {
    eventos.push({ id: `${id}-e2`, data: `${s.ultima}T08:30:00`, tipo: "transicao", titulo: "Triagem nível 1 concluída", autorId: "u-aux1" })
  }
  if (s.sitPrio === "critica_provisoria") {
    eventos.push({ id: `${id}-e9`, data: `${s.ultima}T17:10:00`, tipo: "prioridade", titulo: "Prioridade crítica provisória aplicada pela Chefia", detalhe: "Risco imediato · CPOF deve ratificar em 2 dias úteis", autorId: "u-che", destaque: true })
  }
  return {
    id,
    numero,
    protocolo,
    sei: aceito && i % 4 !== 2 ? `9999.${String(100000 + i * 3571).slice(0, 6)}/${s.abertura.slice(0, 4)}-${String((i * 37) % 100).padStart(2, "0")}` : undefined,
    titulo: s.titulo,
    descricao: `${s.titulo}. Demanda de demonstração com dados fictícios, aberta pela unidade para avaliação da DPE.`,
    tipo: s.tipo,
    fluxo: s.fluxo,
    porte: s.porte,
    unidadeDemandanteId: s.unidade,
    unidadeBeneficiadaId: s.unidade,
    municipio: UNIDADES.find((x) => x.id === s.unidade)?.municipio ?? "Porto Velho",
    estado: s.estado,
    motivoEstado: s.motivo,
    prazoEstado: s.prazoEstado,
    nivelTriagem: s.nivelTriagem,
    faseAtual: s.fase,
    fases,
    prioridade: s.prioridade,
    situacaoPrioridade: s.sitPrio ?? (i % 7 === 3 && aceito ? "aguardando_homologacao" : "homologada"),
    prazoRatificacao: s.sitPrio === "critica_provisoria" ? somarDiasUteis(s.ultima, 2) : undefined,
    urgenciaInformada: s.urgencia ?? s.prioridade,
    prazoExterno: s.prazoExt ? { data: s.prazoExt[0], natureza: s.prazoExt[1] } : undefined,
    responsavelId: s.resp ?? (s.nivelTriagem && s.nivelTriagem >= 2 ? "u-civ1" : undefined),
    equipe,
    abertura: s.abertura,
    aceitacao,
    ultimaMovimentacao: s.ultima,
    custoEstimado: s.custo,
    fonteRecurso: s.fonte ?? (s.custo ? "PMRO" : undefined),
    nivelAcesso: s.fase === "F2.08" ? 3 : 1,
    tarefas,
    eventos: eventos.sort((a, b) => (a.data < b.data ? 1 : -1)),
    relacionados: [],
    etiquetas: s.etiquetas ?? [],
  }
}

export const PROCESSOS: Processo[] = SPECS.map(construirProcesso)
// Relacionamentos (RF-023): obra fiscalizada ligada ao projeto de origem e histórico da unidade.
PROCESSOS[23].relacionados = ["p01", "p22"]
PROCESSOS[0].relacionados = ["p24", "p22"]
PROCESSOS[25].relacionados = ["p03"]
PROCESSOS[2].relacionados = ["p26"]
PROCESSOS[23].contratoId = "ct1"
PROCESSOS[24].contratoId = "ct2"
PROCESSOS[25].contratoId = "ct3"

// ---------------------------------------------------------------- Documentos
const TIPOS_DOC = [
  ["PROJ-ARQ", "Projeto arquitetônico", "pdf"],
  ["PLAN-ORC", "Planilha orçamentária", "xlsx"],
  ["MEM-DESC", "Memorial descritivo", "pdf"],
  ["REL-FOT", "Relatório fotográfico", "pdf"],
  ["ART", "ART de projeto", "pdf"],
  ["PROJ-EST", "Projeto estrutural", "dwg"],
  ["LAUDO", "Laudo técnico", "pdf"],
] as const

export const DOCUMENTOS: Documento[] = PROCESSOS.filter((p) => p.numero).flatMap((p, i) => {
  const qtd = 1 + (i % 3)
  return Array.from({ length: qtd }, (_, k) => {
    const [sigla, tipo, ext] = TIPOS_DOC[(i + k * 2) % TIPOS_DOC.length]
    const versao = 1 + ((i + k) % 3)
    return {
      id: `d-${p.id}-${k}`,
      processoId: p.id,
      tipo,
      nomePadrao: `${sigla}_${p.numero}_REV${String(versao - 1).padStart(2, "0")}_${p.ultimaMovimentacao}.${ext}`,
      nomeOriginal: `${tipo.toLowerCase().replaceAll(" ", "_")}_final_v${versao}.${ext}`,
      versao,
      situacao: k === 0 && i % 4 === 0 ? "em_analise" : "vigente",
      verificacao: i === 3 && k === 0 ? "em_verificacao" : i === 9 && k === 1 ? "quarentena" : "liberado",
      tamanhoMb: ext === "dwg" ? 38.4 + i : ext === "xlsx" ? 1.2 + k : 6.8 + i * 0.7,
      autorId: p.responsavelId ?? "u-aux1",
      data: p.ultimaMovimentacao,
      nivel: sigla === "PLAN-ORC" ? 3 : 1,
      assinado: sigla === "ART" || sigla === "LAUDO" ? (i % 2 === 0 ? { conferidoPor: "u-aux1", conferidoEm: p.ultimaMovimentacao, resultado: "Assinatura válida no validador do ITI" } : {}) : undefined,
    } satisfies Documento
  })
})

// ---------------------------------------------------------------- Comunicações
export const COMUNICACOES: Comunicacao[] = [
  { id: "c1", processoId: "p01", assunto: "Envio da planta atualizada do alojamento", remetenteId: "u-arq1", destinatario: "2º Batalhão Fictício", prazo: "2026-12-09", situacao: "pendente", formal: false, data: "2026-11-24" },
  { id: "c2", processoId: "p09", assunto: "Diligência da licitação sobre o memorial descritivo", remetenteId: "u-oex", destinatario: "DPE", prazo: "2026-12-03", situacao: "pendente", formal: true, data: "2026-11-27" },
  { id: "c3", processoId: "p13", assunto: "Definição da fonte de recurso do canil", remetenteId: "u-civ4", destinatario: "DOF", prazo: "2026-12-15", situacao: "pendente", formal: false, data: "2026-11-18" },
  { id: "c4", processoId: "p03", assunto: "Ciência do prazo judicial do muro", remetenteId: "u-che", destinatario: "Comando-Geral", situacao: "respondida", formal: true, data: "2026-11-10" },
  { id: "c5", processoId: "p23", assunto: "Ciência do laudo pós-temporal", remetenteId: "u-civ2", destinatario: "1ª Companhia do 2º Batalhão Fictício", prazo: "2026-11-28", situacao: "vencida", formal: false, data: "2026-11-20" },
  { id: "c6", processoId: "p24", assunto: "Resposta da contratada à NC de concretagem", remetenteId: "u-ctd", destinatario: "Fiscalização", situacao: "concluida", formal: false, data: "2026-11-22" },
]

// ---------------------------------------------------------------- Contratos e medições
export const CONTRATOS: Contrato[] = [
  { id: "ct1", numero: "CT-045/2026 (fictício)", processoId: "p24", empresa: "Construtora Exemplo Ltda.", cnpj: "00.000.000/0001-91", objeto: "Reforma e ampliação da sede administrativa do 2º Batalhão Fictício", valor: 1547330.46, vigenciaInicio: "2026-03-20", vigenciaFim: "2026-12-28", dataOS: "2026-04-01", prazoExecucaoDias: 240, fiscalId: "u-civ2", gestorId: "u-gct1", periodicidadeFiscalizacaoDias: 15, periodicidadeMedicaoDias: 30, percentualFisico: 72, proximaFiscalizacao: "2026-12-03", proximaMedicao: "2026-12-05", situacao: "em_execucao" },
  { id: "ct2", numero: "CT-051/2026 (fictício)", processoId: "p25", empresa: "Engenharia Modelo S.A.", cnpj: "00.000.000/0002-72", objeto: "Construção do centro de treinamento do 5º Batalhão Fictício", valor: 2310583.55, vigenciaInicio: "2026-05-02", vigenciaFim: "2027-05-01", dataOS: "2026-05-15", prazoExecucaoDias: 330, fiscalId: "u-civ4", gestorId: "u-civ4", periodicidadeFiscalizacaoDias: 15, periodicidadeMedicaoDias: 30, percentualFisico: 38, proximaFiscalizacao: "2026-11-28", proximaMedicao: "2026-12-14", situacao: "em_execucao" },
  { id: "ct3", numero: "CT-058/2026 (fictício)", processoId: "p26", empresa: "Construtora Exemplo Ltda.", cnpj: "00.000.000/0001-91", objeto: "Muro, gradil e calçada do complexo do QCG", valor: 1181690.67, vigenciaInicio: "2026-07-01", vigenciaFim: "2027-01-15", dataOS: "2026-07-10", prazoExecucaoDias: 180, fiscalId: "u-civ2", gestorId: "u-gct1", periodicidadeFiscalizacaoDias: 15, periodicidadeMedicaoDias: 30, percentualFisico: 54, proximaFiscalizacao: "2026-12-02", proximaMedicao: "2026-12-10", situacao: "em_execucao" },
]

export const MEDICOES: Medicao[] = [
  { id: "m1", contratoId: "ct1", numero: 1, periodoInicio: "2026-04-01", periodoFim: "2026-04-30", percentualFisico: 9, valorMedido: 139250, situacao: "paga", registradaPor: "u-civ2", atestadaPor: "u-civ2", aprovadaPor: "u-gct1", referenciaPagamento: "OB 9999-001 (fictícia)" },
  { id: "m2", contratoId: "ct1", numero: 2, periodoInicio: "2026-05-01", periodoFim: "2026-05-31", percentualFisico: 21, valorMedido: 185680, situacao: "paga", registradaPor: "u-civ2", atestadaPor: "u-civ2", aprovadaPor: "u-gct1", referenciaPagamento: "OB 9999-014 (fictícia)" },
  { id: "m3", contratoId: "ct1", numero: 7, periodoInicio: "2026-10-01", periodoFim: "2026-10-31", percentualFisico: 72, valorMedido: 201150, situacao: "atestada", registradaPor: "u-civ2", atestadaPor: "u-civ2" },
  { id: "m4", contratoId: "ct2", numero: 5, periodoInicio: "2026-10-01", periodoFim: "2026-10-31", percentualFisico: 38, valorMedido: 254160, situacao: "atestada", registradaPor: "u-civ4", atestadaPor: "u-civ4" },
  { id: "m5", contratoId: "ct3", numero: 4, periodoInicio: "2026-10-01", periodoFim: "2026-10-31", percentualFisico: 54, valorMedido: 165430, situacao: "devolvida", registradaPor: "u-civ2", atestadaPor: "u-civ2", motivoDevolucao: "Boletim sem memória de cálculo do gradil" },
  { id: "m6", contratoId: "ct3", numero: 3, periodoInicio: "2026-09-01", periodoFim: "2026-09-30", percentualFisico: 41, valorMedido: 153610, situacao: "aprovada", registradaPor: "u-civ2", atestadaPor: "u-civ2", aprovadaPor: "u-gct1" },
]

export const NAO_CONFORMIDADES: NaoConformidade[] = [
  { id: "nc1", processoId: "p26", contratoId: "ct3", titulo: "Desalinhamento do gradil no trecho norte", descricao: "Montantes fora de prumo em 12 m.", criticidade: "alta", situacao: "aberta", prazo: "2026-12-04", abertaPor: "u-civ2", abertaEm: "2026-11-27" },
  { id: "nc2", processoId: "p24", contratoId: "ct1", titulo: "Cura inadequada da laje do bloco B", descricao: "Ausência de molhagem nos 7 primeiros dias.", criticidade: "critica", situacao: "respondida", prazo: "2026-11-29", abertaPor: "u-civ2", abertaEm: "2026-11-18", resposta: "Contratada apresentou plano de recuperação com ensaio de esclerometria." },
  { id: "nc3", processoId: "p25", contratoId: "ct2", titulo: "Armazenamento de cimento exposto à umidade", descricao: "Sacos sobre o solo, sem estrado.", criticidade: "media", situacao: "encerrada", prazo: "2026-11-10", abertaPor: "u-civ4", abertaEm: "2026-11-03" },
  { id: "nc4", processoId: "p26", contratoId: "ct3", titulo: "Falta de sinalização de segurança na obra", descricao: "Ausência de tapumes e placas no acesso de pedestres.", criticidade: "alta", situacao: "aberta", prazo: "2026-11-28", abertaPor: "u-civ2", abertaEm: "2026-11-21" },
  { id: "nc5", processoId: "p24", contratoId: "ct1", titulo: "Revestimento cerâmico com caimento invertido", descricao: "Banheiros do 1º pavimento.", criticidade: "baixa", situacao: "em_verificacao", prazo: "2026-12-10", abertaPor: "u-civ2", abertaEm: "2026-11-25" },
]

// ---------------------------------------------------------------- Vistorias
const CHECKLIST_FISCALIZACAO = [
  "Equipe e responsável técnico da contratada presentes",
  "Diário de obra atualizado",
  "Serviços executados conforme projeto aprovado",
  "Materiais armazenados adequadamente",
  "Equipamentos de proteção individual em uso",
  "Sinalização e isolamento da obra",
  "Limpeza e organização do canteiro",
  "Andamento compatível com o cronograma",
]

export const VISTORIAS: Vistoria[] = [
  { id: "v1", processoId: "p26", contratoId: "ct3", titulo: "Fiscalização quinzenal · muro do QCG", data: "2026-12-02", endereco: "Av. Exemplo, 1000 · Porto Velho", fiscalId: "u-civ2", situacao: "agendada", checklist: CHECKLIST_FISCALIZACAO.map((t, i) => ({ id: `v1-i${i}`, texto: t, exigeEvidencia: i === 2 || i === 5 })), fotos: [] },
  { id: "v2", processoId: "p18", titulo: "Vistoria de fissuras · almoxarifado", data: "2026-12-01", endereco: "Rua Modelo, 200 · Pimenta Bueno", fiscalId: "u-civ2", situacao: "preparada", checklist: ["Fissuras mapeadas e medidas", "Sinais de recalque", "Infiltração associada", "Risco imediato a pessoas", "Necessidade de interdição"].map((t, i) => ({ id: `v2-i${i}`, texto: t, exigeEvidencia: i < 2 })), fotos: [
    { id: "f1", legenda: "Fissura diagonal na laje, vista geral", capturadaEm: "2026-12-01T08:41:00", latitude: -11.6728, longitude: -61.1931, precisaoM: 6, azimute: 212, hash: hashFicticio(11), origem: "camera", sincronizacao: "no_aparelho" },
  ] },
  { id: "v3", processoId: "p24", contratoId: "ct1", titulo: "Fiscalização quinzenal · sede do 2º Batalhão", data: "2026-11-18", endereco: "Rua Exemplo, 55 · Ji-Paraná", fiscalId: "u-civ2", situacao: "concluida", checklist: CHECKLIST_FISCALIZACAO.map((t, i) => ({ id: `v3-i${i}`, texto: t, resposta: i === 2 ? "nao_conforme" : "conforme" })), fotos: [
    { id: "f2", legenda: "Laje do bloco B sem cura", capturadaEm: "2026-11-18T10:12:00", latitude: -10.8853, longitude: -61.9517, precisaoM: 4, azimute: 95, hash: hashFicticio(22), origem: "camera", sincronizacao: "enviado" },
    { id: "f3", legenda: "Fachada principal", capturadaEm: "2026-11-18T10:30:00", hash: hashFicticio(33), origem: "galeria", excecao: "Foto feita com câmera fotográfica", sincronizacao: "enviado" },
  ] },
  { id: "v4", processoId: "p25", contratoId: "ct2", titulo: "Fiscalização quinzenal · centro de treinamento", data: "2026-11-28", endereco: "Estrada Fictícia, km 4 · Ariquemes", fiscalId: "u-civ4", situacao: "agendada", checklist: CHECKLIST_FISCALIZACAO.map((t, i) => ({ id: `v4-i${i}`, texto: t })), fotos: [] },
]

// ---------------------------------------------------------------- Notificações
export const NOTIFICACOES: Notificacao[] = [
  { id: "n1", usuarioId: "u-che", data: "2026-11-30T17:10:00", tipo: "Prioridade crítica provisória aguardando ratificação", processoNumero: "—", processoId: "p34", urgente: true, lida: false, canais: ["painel", "push", "email"] },
  { id: "n2", usuarioId: "u-che", data: "2026-11-30T08:00:00", tipo: "Processo parado além do limite (escalonado)", processoNumero: "DPE-2026-06-0002", processoId: "p04", urgente: false, lida: false, canais: ["painel", "email"] },
  { id: "n3", usuarioId: "u-che", data: "2026-11-29T09:30:00", tipo: "Medição atestada aguardando aprovação da Chefia", processoNumero: "DPE-2026-04-0002", processoId: "p25", urgente: false, lida: false, canais: ["painel"] },
  { id: "n4", usuarioId: "u-che", data: "2026-11-28T14:00:00", tipo: "Prazo judicial próximo do vencimento", processoNumero: "DPE-2026-07-0002", processoId: "p03", urgente: true, lida: true, canais: ["painel", "push", "email", "telegram"] },
  { id: "n5", usuarioId: "u-arq1", data: "2026-11-30T10:00:00", tipo: "Nova atribuição de tarefa", processoNumero: "DPE-2026-04-0003", processoId: "p07", urgente: true, lida: false, canais: ["painel", "push"] },
  { id: "n6", usuarioId: "u-arq1", data: "2026-11-29T08:00:00", tipo: "Prazo da espera vence em 7 dias", processoNumero: "DPE-2026-08-0001", processoId: "p01", urgente: false, lida: false, canais: ["painel", "email"] },
  { id: "n7", usuarioId: "u-civ2", data: "2026-12-01T07:00:00", tipo: "Vistoria agendada para amanhã", processoNumero: "DPE-2026-06-0003", processoId: "p26", urgente: false, lida: false, canais: ["painel", "push"] },
  { id: "n8", usuarioId: "u-civ2", data: "2026-11-28T18:00:00", tipo: "Não conformidade vencida sem correção", processoNumero: "DPE-2026-06-0003", processoId: "p26", urgente: true, lida: false, canais: ["painel", "push", "telegram"] },
  { id: "n9", usuarioId: "u-gct1", data: "2026-11-30T11:00:00", tipo: "Medição atestada aguardando sua aprovação", processoNumero: "DPE-2026-03-0001", processoId: "p24", urgente: false, lida: false, canais: ["painel", "email"] },
  { id: "n10", usuarioId: "u-cpo", data: "2026-11-30T17:11:00", tipo: "Ratificar prioridade crítica provisória", processoNumero: "—", processoId: "p34", urgente: true, lida: false, canais: ["painel", "email"] },
  { id: "n11", usuarioId: "u-dem1", data: "2026-11-20T16:00:00", tipo: "Solicitação devolvida para complementação", processoNumero: "—", processoId: "p37", urgente: false, lida: false, canais: ["painel", "email"] },
  { id: "n12", usuarioId: "u-ctd", data: "2026-11-27T15:00:00", tipo: "Nova não conformidade registrada", processoNumero: "DPE-2026-06-0003", processoId: "p26", urgente: true, lida: false, canais: ["painel", "email"] },
  { id: "n13", usuarioId: "u-aux1", data: "2026-11-30T09:00:00", tipo: "Nova solicitação para triagem", processoNumero: "—", processoId: "p38", urgente: false, lida: false, canais: ["painel"] },
]

// ---------------------------------------------------------------- Lições aprendidas
export const LICOES: Licao[] = [
  { id: "l1", titulo: "Levantar a situação fundiária antes do programa de necessidades", situacao: "Projeto de quartel em terreno sem documentação", ocorrido: "O projeto avançou até o estudo preliminar e foi sobrestado por pendência fundiária.", causa: "Verificação documental feita só depois dos levantamentos técnicos.", recomendacao: "Exigir certidão de inteiro teor ou termo de cessão na triagem nível 2 para construções novas.", tipo: "construcao", disciplina: "arquitetura", processoId: "p06", autorId: "u-arq2", estado: "publicada", data: "2026-10-21" },
  { id: "l2", titulo: "Ensaio de cura deve constar do checklist de fiscalização de lajes", situacao: "Laje concretada sem cura adequada", ocorrido: "Não conformidade crítica identificada só na fiscalização seguinte.", causa: "Checklist não tinha item específico de cura.", recomendacao: "Incluir item 'cura úmida nos 7 primeiros dias' com evidência fotográfica obrigatória.", tipo: "fiscalizacao", disciplina: "estrutural", processoId: "p24", autorId: "u-civ2", estado: "publicada", data: "2026-11-25" },
  { id: "l3", titulo: "Planta elétrica as built antes de dimensionar subestação", situacao: "Adequação elétrica com carga real divergente", ocorrido: "Dimensionamento refeito após medição em campo.", causa: "Uso de planta antiga sem as ampliações.", recomendacao: "Solicitar levantamento de carga instalada na fase de levantamentos.", tipo: "reforma", disciplina: "eletrico", processoId: "p04", autorId: "u-ele1", estado: "em_revisao", data: "2026-11-28" },
  { id: "l4", titulo: "Fotos de croqui reduzem devoluções na triagem", situacao: "Solicitações devolvidas por falta de informação", ocorrido: "Três devoluções no mês por ausência de fotos do local.", causa: "Formulário não pedia fotos como obrigatórias para manutenção.", recomendacao: "Tornar 3 fotos obrigatórias no formulário de manutenção.", tipo: "manutencao", processoId: "p37", autorId: "u-aux1", estado: "rascunho", data: "2026-11-21" },
]

// ---------------------------------------------------------------- Parâmetros (D12)
const pv = (valor: string, desde = "2026-12-01", motivo = "Valor inicial definido no PRD") => [
  { valor, desde, aprovadoPor: "u-che", motivo },
]
export const PARAMETROS: Parametro[] = [
  { chave: "inat.critica", nome: "Inatividade · crítica (alerta / escalonamento)", grupo: "Prazos e alertas", valor: "2 / 3", unidade: "dias úteis", decisao: "D11", vigencia: pv("2 / 3") },
  { chave: "inat.alta", nome: "Inatividade · alta (alerta / escalonamento)", grupo: "Prazos e alertas", valor: "5 / 7", unidade: "dias úteis", decisao: "D11", vigencia: pv("5 / 7") },
  { chave: "inat.media", nome: "Inatividade · média (alerta / escalonamento)", grupo: "Prazos e alertas", valor: "10 / 15", unidade: "dias úteis", decisao: "D11", vigencia: pv("10 / 15"), pendente: { valor: "8 / 12", preparadoPor: "u-adm", motivo: "Proposta da Subchefia após 1º mês de uso", vigenciaPrevista: "2027-01-02" } },
  { chave: "inat.baixa", nome: "Inatividade · baixa (alerta / escalonamento)", grupo: "Prazos e alertas", valor: "15 / 20", unidade: "dias úteis", decisao: "D11", vigencia: pv("15 / 20") },
  { chave: "prio.ratificacao", nome: "Prazo para o CPOF ratificar crítica provisória", grupo: "Prioridade", valor: "2", unidade: "dias úteis", decisao: "D06", vigencia: pv("2") },
  { chave: "prio.revisao.critica", nome: "Revisão periódica · crítica", grupo: "Prioridade", valor: "30", unidade: "dias", decisao: "D15", vigencia: pv("30") },
  { chave: "prio.revisao.alta", nome: "Revisão periódica · alta", grupo: "Prioridade", valor: "60", unidade: "dias", decisao: "D15", vigencia: pv("60") },
  { chave: "campo.offline", nome: "Tempo máximo sem sincronizar", grupo: "Campo", valor: "7", unidade: "dias", decisao: "D20", vigencia: pv("7") },
  { chave: "campo.gps", nome: "Precisão mínima do GPS", grupo: "Campo", valor: "50", unidade: "metros", decisao: "D21", vigencia: pv("50") },
  { chave: "arq.documento", nome: "Limite · documentos, PDF e planilhas", grupo: "Arquivos", valor: "50", unidade: "MB", decisao: "D17", vigencia: pv("50") },
  { chave: "arq.bim", nome: "Limite · BIM e 3D", grupo: "Arquivos", valor: "500", unidade: "MB", decisao: "D17", vigencia: pv("500") },
  { chave: "arq.lote", nome: "Limite por lote", grupo: "Arquivos", valor: "20 arquivos / 2 GB", decisao: "D17", vigencia: pv("20 arquivos / 2 GB") },
  { chave: "acesso.externo", nome: "Validade máxima do acesso externo", grupo: "Acesso", valor: "12", unidade: "meses", decisao: "D42", vigencia: pv("12") },
  { chave: "acesso.inativo", nome: "Bloqueio de externo sem uso", grupo: "Acesso", valor: "90", unidade: "dias", decisao: "D42", vigencia: pv("90") },
  { chave: "login.tentativas", nome: "Tentativas de login antes do bloqueio", grupo: "Acesso", valor: "5", decisao: "D32", vigencia: pv("5") },
  { chave: "login.sessao", nome: "Encerrar sessão sem uso", grupo: "Acesso", valor: "30", unidade: "minutos", decisao: "D32", vigencia: pv("30") },
  { chave: "carga.pesos", nome: "Pesos de carga por porte (P / M / G)", grupo: "Carga de trabalho", valor: "1 / 2 / 3", decisao: "D36", vigencia: pv("1 / 2 / 3") },
]

// ---------------------------------------------------------------- Auditoria e backups
export const AUDITORIA: RegistroAuditoria[] = [
  { id: "a1", data: "2026-12-01T08:02:11", usuarioId: "u-che", acao: "login", objeto: "Sessão", detalhe: "Login com segundo fator", resultado: "permitido" },
  { id: "a2", data: "2026-11-30T17:10:02", usuarioId: "u-che", acao: "prioridade.provisoria", objeto: "—", detalhe: "Média → Crítica (provisória) · risco de queda de marquise", resultado: "permitido" },
  { id: "a3", data: "2026-11-30T15:44:51", usuarioId: "u-ctd", acao: "documento.download", objeto: "PLAN-ORC_DPE-2026-07-0002", detalhe: "Download de documento restrito sem liberação", resultado: "negado" },
  { id: "a4", data: "2026-11-30T11:03:27", usuarioId: "u-gct1", acao: "medicao.visualizar", objeto: "CT-045/2026 · medição 7", detalhe: "—", resultado: "permitido" },
  { id: "a5", data: "2026-11-29T16:20:09", usuarioId: "u-che", acao: "ranking.consultar", objeto: "Ranking · Arquitetura · nov/2026", detalhe: "Consulta ao ranking (D36)", resultado: "permitido" },
  { id: "a6", data: "2026-11-29T10:12:44", usuarioId: "u-adm", acao: "parametro.preparar", objeto: "inat.media", detalhe: "10 / 15 → 8 / 12 (aguardando aprovação da Chefia)", resultado: "permitido" },
  { id: "a7", data: "2026-11-28T09:51:30", usuarioId: "u-arq3", acao: "processo.transicao", objeto: "DPE-2026-03-0004", detalhe: "Tentativa de aprovação final sem alçada (D09)", resultado: "negado" },
  { id: "a8", data: "2026-11-28T08:14:02", usuarioId: "u-aux1", acao: "solicitacao.devolver", objeto: "—", detalhe: "Faltam fotos e croqui da sala", resultado: "permitido" },
  { id: "a9", data: "2026-11-27T14:30:00", usuarioId: "u-civ2", acao: "nc.abrir", objeto: "DPE-2026-06-0003", detalhe: "Desalinhamento do gradil no trecho norte", resultado: "permitido" },
  { id: "a10", data: "2026-11-26T19:05:41", usuarioId: "u-oex", acao: "processo.visualizar", objeto: "DPE-2026-08-0001", detalhe: "Processo fora do escopo compartilhado (resposta 404)", resultado: "negado" },
]

export const BACKUPS: Backup[] = [
  { id: "bk1", data: "2026-12-01T00:20:00", tipo: "diario", situacao: "concluido", duracaoMin: 11 },
  { id: "bk2", data: "2026-11-30T00:20:00", tipo: "diario", situacao: "concluido", duracaoMin: 10 },
  { id: "bk3", data: "2026-11-29T00:20:00", tipo: "diario", situacao: "concluido", duracaoMin: 12 },
  { id: "bk4", data: "2026-11-28T00:20:00", tipo: "diario", situacao: "falhou", duracaoMin: 2, observacao: "Destino isolado indisponível; repetido às 01:10 com sucesso" },
  { id: "bk5", data: "2026-11-01T00:40:00", tipo: "mensal", situacao: "concluido", duracaoMin: 18 },
  { id: "bk6", data: "2026-10-15T09:00:00", tipo: "teste_restauracao", situacao: "concluido", duracaoMin: 214, observacao: "Restauração completa em 3h34 · perda medida: 22 min" },
]

// Números exibidos nas notificações e na auditoria vêm do processo de origem.
const rotulo = (id: string) => {
  const p = PROCESSOS.find((x) => x.id === id)
  return p?.numero ?? p?.protocolo ?? id
}
for (const n of NOTIFICACOES) if (n.processoId) n.processoNumero = rotulo(n.processoId)
const AUDITORIA_REF: Record<string, string> = { a2: "p34", a3: "p03", a7: "p11", a8: "p37", a9: "p26", a10: "p01" }
for (const a of AUDITORIA) {
  const ref = AUDITORIA_REF[a.id]
  if (ref) a.objeto = a.id === "a3" ? `PLAN-ORC_${rotulo(ref)}` : rotulo(ref)
}

export { HOJE }
