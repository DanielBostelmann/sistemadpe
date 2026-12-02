/**
 * Modelo local de contratos, medições e não conformidades usado pelas telas de
 * contratos, NC, portal da contratada e campo.
 *
 * Os tipos da base (`tipos.ts`) não têm todos os campos do ciclo de NC (03, F3.04)
 * e da medição simplificada (D24, D25). Os campos extras abaixo são opcionais,
 * ficam no próprio registro do armazém e não alteram a base compartilhada.
 */
import { HOJE, diasCorridosEntre, paraData } from "@/lib/dominio/regras"
import type {
  Contrato,
  Foto,
  Medicao,
  NaoConformidade,
  Perfil,
  Usuario,
} from "@/lib/dominio/tipos"
import type { Dados } from "@/lib/estado/armazem"

export type SituacaoSinc = Foto["sincronizacao"]

// ------------------------------------------------------------------ Não conformidades
export interface CicloRegistro {
  data: string
  autorId: string
  acao: string
  detalhe?: string
}

export interface NcCompleta extends NaoConformidade {
  /** Notificação à contratada registrada (RF-079). */
  notificadaEm?: string
  /** Histórico do ciclo, preservado em reaberturas (RF-082). */
  ciclos?: CicloRegistro[]
  /** Cancelamento autorizado (CHE/SUB, M10). A base ainda não tem a situação "cancelada". */
  cancelada?: { motivo: string; por: string; em: string }
  evidencia?: string
  evidenciasResposta?: string[]
  verificacao?: string
  origem?: string
  /** Registro criado em campo (D34). */
  vistoriaId?: string
  itemId?: string
  sincronizacao?: SituacaoSinc
}

export const CRITICIDADES: Record<NaoConformidade["criticidade"], string> = {
  critica: "Crítica",
  alta: "Alta",
  media: "Média",
  baixa: "Baixa",
}
export const ORDEM_CRITICIDADE: Record<NaoConformidade["criticidade"], number> = { critica: 0, alta: 1, media: 2, baixa: 3 }

export type FaseNc =
  | "aberta"
  | "notificada"
  | "em_correcao"
  | "reaberta"
  | "respondida"
  | "em_verificacao"
  | "encerrada"
  | "cancelada"

export const ROTULO_FASE_NC: Record<FaseNc, string> = {
  aberta: "Aberta · notificação pendente",
  notificada: "Notificada · aguardando correção",
  em_correcao: "Em correção · resposta devolvida",
  reaberta: "Reaberta · em correção",
  respondida: "Respondida · aguardando verificação",
  em_verificacao: "Em verificação pelo fiscal",
  encerrada: "Encerrada",
  cancelada: "Cancelada",
}

/** Contratada notificada: registro explícito ou notificação já enviada a usuário CTD sobre o processo. */
export function ncNotificada(nc: NcCompleta, dados: Dados): boolean {
  if (nc.notificadaEm) return true
  if (nc.situacao !== "aberta") return true
  const ctd = new Set(dados.usuarios.filter((u) => u.perfis.includes("CTD")).map((u) => u.id))
  return dados.notificacoes.some(
    (n) =>
      n.processoId === nc.processoId &&
      ctd.has(n.usuarioId) &&
      /n[ãa]o conformidade/i.test(n.tipo) &&
      n.data.slice(0, 10) >= nc.abertaEm,
  )
}

export function faseNc(nc: NcCompleta, dados: Dados): FaseNc {
  if (nc.cancelada) return "cancelada"
  if (nc.situacao === "encerrada") return "encerrada"
  if (nc.situacao === "em_verificacao") return "em_verificacao"
  if (nc.situacao === "respondida") return "respondida"
  if (nc.situacao === "reaberta") return "reaberta"
  if (!ncNotificada(nc, dados)) return "aberta"
  const ultimo = nc.ciclos?.[0]
  return ultimo?.acao === "devolvida" ? "em_correcao" : "notificada"
}

/** NC ainda com a contratada para corrigir (aberta, notificada, em correção ou reaberta). */
export function ncComContratada(f: FaseNc) {
  return f === "notificada" || f === "em_correcao" || f === "reaberta"
}

export function ncAtiva(nc: NcCompleta) {
  return !nc.cancelada && nc.situacao !== "encerrada"
}

/** Vencida: prazo de correção passou e a correção ainda não foi respondida (aceite de M10). */
export function ncVencida(nc: NcCompleta, hoje = HOJE) {
  if (!ncAtiva(nc)) return false
  if (nc.situacao === "respondida" || nc.situacao === "em_verificacao") return false
  return nc.prazo < hoje
}

/** Registros criados em campo só existem para o servidor depois de enviados (D34). */
export function ncNoServidor(nc: NcCompleta) {
  return !nc.sincronizacao || nc.sincronizacao === "enviado"
}

export function ncsDoServidor(dados: Dados): NcCompleta[] {
  return (dados.naoConformidades as NcCompleta[]).filter(ncNoServidor)
}

// ------------------------------------------------------------------ Medições
export interface EtapaMedicao {
  nome: string
  peso: number
  percentual: number
}

export interface MedicaoCompleta extends Medicao {
  etapas?: EtapaMedicao[]
  boletim?: { nome: string; tamanhoMb: number }
  historico?: CicloRegistro[]
  pagaPor?: string
  registradaEm?: string
}

/** Etapas e pesos fictícios do boletim simplificado (D24). Medição por item é Fase 3. */
export const ETAPAS_PADRAO: { nome: string; peso: number }[] = [
  { nome: "Serviços preliminares", peso: 5 },
  { nome: "Fundação e estrutura", peso: 35 },
  { nome: "Alvenaria e cobertura", peso: 25 },
  { nome: "Instalações", peso: 20 },
  { nome: "Acabamentos", peso: 15 },
]

export function percentualPonderado(etapas: EtapaMedicao[]) {
  const pesos = etapas.reduce((s, e) => s + e.peso, 0) || 1
  return Math.round((etapas.reduce((s, e) => s + e.peso * e.percentual, 0) / pesos) * 10) / 10
}

export const ROTULO_MEDICAO: Record<Medicao["situacao"], string> = {
  rascunho: "Em preenchimento",
  atestada: "Em análise · atestada pelo fiscal",
  em_analise: "Em análise",
  aprovada: "Aprovada · aguardando pagamento",
  devolvida: "Devolvida ao fiscal",
  paga: "Paga",
}

export function medicaoAguardandoAprovacao(m: Medicao) {
  return m.situacao === "atestada" || m.situacao === "em_analise"
}

// ------------------------------------------------------------------ Contratos
export function somarDiasCorridos(iso: string, dias: number) {
  const d = paraData(iso)
  d.setDate(d.getDate() + dias)
  return d.toISOString().slice(0, 10)
}

export function terminoPrevisto(c: Contrato) {
  return somarDiasCorridos(c.dataOS, c.prazoExecucaoDias)
}

/**
 * Antecedência do alerta de vigência a vencer (D24, item 12.2 do workshop).
 * Valor inicial do protótipo; no sistema real é parâmetro editável (D12).
 */
export const ANTECEDENCIA_ALERTA_VIGENCIA = 30

export function situacaoVigencia(c: Contrato, hoje = HOJE): { tom: "normal" | "alerta" | "vencida"; dias: number } {
  const dias = diasCorridosEntre(hoje, c.vigenciaFim)
  if (dias < 0) return { tom: "vencida", dias }
  if (dias <= ANTECEDENCIA_ALERTA_VIGENCIA) return { tom: "alerta", dias }
  return { tom: "normal", dias }
}

export const SITUACAO_CONTRATO: Record<Contrato["situacao"], string> = {
  em_execucao: "Em execução",
  paralisado: "Paralisado",
  recebimento: "Em recebimento",
  encerrado: "Encerrado",
}

/** Nome da empresa a partir da organização do usuário externo (remove o marcador "fictícia"). */
export function empresaDoUsuario(u?: Usuario) {
  return u?.externo?.organizacao.replace(/\s*\(fict[íi]cia\)\s*/i, "").trim()
}

export function mesmaEmpresa(a?: string, b?: string) {
  if (!a || !b) return false
  const n = (s: string) => s.replace(/\s*\(fict[íi]cia\)\s*/i, "").trim().toLowerCase()
  return n(a) === n(b)
}

/**
 * Contratos visíveis por perfil (04, M12): CHE, SUB e AUD veem todos; FIS e GCT só os designados;
 * TEC os vinculados; CTD só os da própria empresa (D41).
 */
export function contratosVisiveis(dados: Dados, usuario: Usuario, perfil: Perfil): Contrato[] {
  const todos = dados.contratos
  if (perfil === "CHE" || perfil === "SUB" || perfil === "AUD") return todos
  if (perfil === "GCT") return todos.filter((c) => c.gestorId === usuario.id)
  if (perfil === "FIS") return todos.filter((c) => c.fiscalId === usuario.id)
  if (perfil === "TEC")
    return todos.filter(
      (c) =>
        c.fiscalId === usuario.id ||
        c.gestorId === usuario.id ||
        dados.processos.find((p) => p.id === c.processoId)?.equipe.some((m) => m.usuarioId === usuario.id),
    )
  if (perfil === "CTD") return todos.filter((c) => mesmaEmpresa(c.empresa, empresaDoUsuario(usuario)))
  return []
}

export function ehChefia(perfil: Perfil) {
  return perfil === "CHE" || perfil === "SUB"
}
