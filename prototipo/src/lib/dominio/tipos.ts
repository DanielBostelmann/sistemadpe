/**
 * Tipos do domínio usados pelo protótipo.
 * Fontes: PRD v2.0 (5.4.2 a 5.4.5, M01 a M17) e docs/fase-0 (03, 04, 08).
 * Todos os dados do protótipo são fictícios (D31).
 */

// Perfis (04-matriz-acoes, seção 1.1)
export const PERFIS = {
  ADM: "Administrador do sistema",
  CHE: "Chefe da DPE",
  SUB: "Subchefe da DPE",
  TEC: "Engenheiro / Arquiteto",
  FIS: "Fiscal de obra",
  GCT: "Gestor de contrato",
  AUX: "Auxiliar administrativo",
  DEM: "Demandante (unidade)",
  CPO: "CPOF",
  SPM: "Setor interno da PMRO",
  OEX: "Órgão externo",
  CTD: "Empresa contratada",
  AUD: "Auditoria / Controle interno",
} as const
export type Perfil = keyof typeof PERFIS
export const PERFIS_EXTERNOS: Perfil[] = ["SPM", "OEX", "CTD", "AUD"]

// Estados gerais do processo (D10, PRD 5.4.2)
export const ESTADOS = {
  rascunho: "Rascunho",
  enviado: "Enviado para triagem",
  devolvido: "Devolvido para complementação",
  em_triagem: "Em triagem",
  ativo: "Ativo",
  aguardando_interno: "Aguardando ação interna",
  aguardando_demandante: "Aguardando unidade demandante",
  aguardando_externo: "Aguardando órgão ou setor externo",
  suspenso: "Suspenso",
  sobrestado: "Sobrestado",
  cancelado: "Cancelado",
  encerrado: "Encerrado",
  arquivado: "Arquivado",
} as const
export type Estado = keyof typeof ESTADOS
export const ESTADOS_COM_MOTIVO_E_PRAZO: Estado[] = [
  "devolvido",
  "aguardando_interno",
  "aguardando_demandante",
  "aguardando_externo",
  "suspenso",
  "sobrestado",
]
export const ESTADOS_ESPERA_EXTERNA: Estado[] = ["aguardando_demandante", "aguardando_externo"]
export const ESTADOS_ABERTOS: Estado[] = [
  "ativo",
  "aguardando_interno",
  "aguardando_demandante",
  "aguardando_externo",
  "suspenso",
  "sobrestado",
]

// Prioridade (D05, D06)
export const PRIORIDADES = { critica: "Crítica", alta: "Alta", media: "Média", baixa: "Baixa" } as const
export type Prioridade = keyof typeof PRIORIDADES
export const ORDEM_PRIORIDADE: Record<Prioridade, number> = { critica: 0, alta: 1, media: 2, baixa: 3 }

export type SituacaoPrioridade =
  | "homologada"
  | "proposta"
  | "aguardando_homologacao"
  | "critica_provisoria"
export type NaturezaPrazo = "judicial" | "contratual" | "orcamentario" | "autoridade_superior" | "orgao_externo"
export const NATUREZAS_PRAZO: Record<NaturezaPrazo, string> = {
  judicial: "Prazo judicial",
  contratual: "Prazo contratual",
  orcamentario: "Prazo orçamentário",
  autoridade_superior: "Determinação superior",
  orgao_externo: "Prazo de órgão externo",
}

// Fluxos (D08, D01) e porte (D36)
export type CodigoFluxo = "F0" | "F1" | "F2" | "F3"
export type Porte = "pequeno" | "medio" | "grande"
export const PORTES: Record<Porte, string> = {
  pequeno: "Pequeno porte",
  medio: "Médio porte",
  grande: "Grande porte / alta complexidade",
}

export const TIPOS_DEMANDA = {
  vistoria: "Vistoria técnica",
  laudo: "Laudo técnico",
  reforma: "Reforma",
  ampliacao: "Ampliação",
  manutencao: "Manutenção",
  projeto: "Elaboração de projeto",
  fiscalizacao: "Fiscalização de obra",
  construcao: "Construção",
  regularizacao: "Regularização",
  locacao: "Locação de imóvel",
  orcamento: "Elaboração de orçamento",
  prevencao: "Prevenção e sinistros",
} as const
export type TipoDemanda = keyof typeof TIPOS_DEMANDA

export const DISCIPLINAS = {
  arquitetura: "Arquitetura",
  estrutural: "Estrutural",
  hidrossanitario: "Hidrossanitário",
  eletrico: "Elétrico",
  spda: "SPDA",
  ppci: "Prevenção e combate a incêndio",
  drenagem: "Drenagem",
  orcamento: "Orçamento",
  agronomia: "Agronomia",
} as const
export type Disciplina = keyof typeof DISCIPLINAS

export type NivelAcesso = 1 | 2 | 3 | 4 | 5
export const NIVEIS_ACESSO: Record<NivelAcesso, string> = {
  1: "Interno autorizado",
  2: "Restrito por unidade",
  3: "Restrito por processo",
  4: "Restrito à chefia",
  5: "Sigiloso/sensível",
}

export interface Unidade {
  id: string
  sigla: string
  nome: string
  municipio: string
  tipo: "comando" | "diretoria" | "batalhao" | "companhia" | "especializada" | "secao"
  paiId?: string
  comandante?: string
}

export interface Usuario {
  id: string
  nome: string
  posto: string
  perfis: Perfil[]
  funcao: string
  disciplina?: Disciplina
  unidadeId: string
  email: string
  iniciais: string
  externo?: { organizacao: string; patrocinadorId: string; validade: string }
}

export interface Fase {
  codigo: string // ex.: F2.05
  nome: string
  situacao: "concluida" | "em_andamento" | "nao_iniciada" | "dispensada" | "anterior_plataforma"
  inicio?: string
  fim?: string
  aprovador?: string
}

export interface Tarefa {
  id: string
  titulo: string
  responsavelId: string
  disciplina?: Disciplina
  prazo: string
  situacao: "aberta" | "em_andamento" | "concluida"
  faseCodigo: string
}

export type TipoEvento =
  | "transicao"
  | "estado"
  | "prioridade"
  | "documento"
  | "comunicacao"
  | "campo"
  | "atribuicao"
  | "excecao"
  | "tarefa"
export interface Evento {
  id: string
  data: string // ISO
  tipo: TipoEvento
  titulo: string
  detalhe?: string
  autorId: string
  destaque?: boolean
  interno?: boolean // oculto para demandante e externos
}

export interface Documento {
  id: string
  processoId: string
  tipo: string
  nomePadrao: string
  nomeOriginal: string
  versao: number
  situacao: "vigente" | "em_analise" | "substituida" | "rejeitada"
  verificacao: "liberado" | "em_verificacao" | "quarentena"
  tamanhoMb: number
  autorId: string
  data: string
  nivel: NivelAcesso
  assinado?: { conferidoPor?: string; conferidoEm?: string; resultado?: string }
}

export interface Comunicacao {
  id: string
  processoId: string
  assunto: string
  remetenteId: string
  destinatario: string
  prazo?: string
  situacao: "pendente" | "respondida" | "vencida" | "concluida"
  formal: boolean
  data: string
}

export interface Processo {
  id: string
  numero?: string // DPE-AAAA-MM-NNNN, só após aceitação (D04)
  protocolo: string
  sei?: string
  titulo: string
  descricao: string
  tipo: TipoDemanda
  fluxo: CodigoFluxo
  porte: Porte
  unidadeDemandanteId: string
  unidadeBeneficiadaId: string
  municipio: string
  estado: Estado
  motivoEstado?: string
  prazoEstado?: string
  nivelTriagem?: 1 | 2 | 3
  faseAtual: string
  fases: Fase[]
  prioridade: Prioridade
  situacaoPrioridade: SituacaoPrioridade
  prazoRatificacao?: string
  urgenciaInformada?: Prioridade
  prazoExterno?: { data: string; natureza: NaturezaPrazo }
  responsavelId?: string
  equipe: { usuarioId: string; papel: string; disciplina?: Disciplina }[]
  abertura: string
  aceitacao?: string
  ultimaMovimentacao: string
  custoEstimado?: number
  fonteRecurso?: string
  nivelAcesso: NivelAcesso
  tarefas: Tarefa[]
  eventos: Evento[]
  relacionados: string[]
  contratoId?: string
  etiquetas: string[]
}

export interface Contrato {
  id: string
  numero: string
  processoId: string
  empresa: string
  cnpj: string
  objeto: string
  valor: number
  vigenciaInicio: string
  vigenciaFim: string
  dataOS: string
  prazoExecucaoDias: number
  fiscalId: string
  gestorId: string
  periodicidadeFiscalizacaoDias: number
  periodicidadeMedicaoDias: number
  percentualFisico: number
  proximaFiscalizacao: string
  proximaMedicao: string
  situacao: "em_execucao" | "paralisado" | "recebimento" | "encerrado"
}

export interface Medicao {
  id: string
  contratoId: string
  numero: number
  periodoInicio: string
  periodoFim: string
  percentualFisico: number
  valorMedido: number
  situacao: "rascunho" | "atestada" | "em_analise" | "aprovada" | "devolvida" | "paga"
  registradaPor: string
  atestadaPor?: string
  aprovadaPor?: string
  referenciaPagamento?: string
  motivoDevolucao?: string
}

export interface NaoConformidade {
  id: string
  processoId: string
  contratoId?: string
  titulo: string
  descricao: string
  criticidade: "baixa" | "media" | "alta" | "critica"
  situacao: "aberta" | "respondida" | "em_verificacao" | "encerrada" | "reaberta"
  prazo: string
  abertaPor: string
  abertaEm: string
  resposta?: string
}

export interface ItemChecklist {
  id: string
  texto: string
  resposta?: "conforme" | "nao_conforme" | "nao_se_aplica"
  observacao?: string
  exigeEvidencia?: boolean
}

export interface Foto {
  id: string
  legenda: string
  capturadaEm: string
  latitude?: number
  longitude?: number
  precisaoM?: number
  azimute?: number
  hash: string
  origem: "camera" | "galeria"
  excecao?: string
  sincronizacao: "no_aparelho" | "enviando" | "enviado" | "recusado"
}

export interface Vistoria {
  id: string
  processoId: string
  contratoId?: string
  titulo: string
  data: string
  endereco: string
  fiscalId: string
  situacao: "agendada" | "preparada" | "em_campo" | "concluida"
  checklist: ItemChecklist[]
  fotos: Foto[]
  observacoes?: string
}

export interface Notificacao {
  id: string
  usuarioId: string
  data: string
  tipo: string
  processoNumero: string
  processoId?: string
  urgente: boolean
  lida: boolean
  canais: ("painel" | "email" | "push" | "telegram")[]
}

export interface Licao {
  id: string
  titulo: string
  situacao: string
  ocorrido: string
  causa: string
  recomendacao: string
  tipo: TipoDemanda
  disciplina?: Disciplina
  processoId: string
  autorId: string
  estado: "rascunho" | "em_revisao" | "publicada"
  data: string
}

export interface Parametro {
  chave: string
  nome: string
  grupo: string
  valor: string
  unidade?: string
  decisao: string
  vigencia: { valor: string; desde: string; aprovadoPor: string; motivo: string }[]
  pendente?: { valor: string; preparadoPor: string; motivo: string; vigenciaPrevista: string }
}

export interface RegistroAuditoria {
  id: string
  data: string
  usuarioId: string
  acao: string
  objeto: string
  detalhe: string
  resultado: "permitido" | "negado"
}

export interface Backup {
  id: string
  data: string
  tipo: "diario" | "mensal" | "anual" | "teste_restauracao"
  situacao: "concluido" | "falhou"
  duracaoMin: number
  observacao?: string
}
