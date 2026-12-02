/**
 * Regras puras do domínio, sem dependência de framework (AGENTS.md, seção 4).
 * Valores numéricos vêm de parâmetros editáveis (D12); aqui ficam os padrões iniciais.
 */
import {
  ESTADOS_ABERTOS,
  ESTADOS_ESPERA_EXTERNA,
  ORDEM_PRIORIDADE,
  type Medicao,
  type Perfil,
  type Prioridade,
  type Processo,
  type Usuario,
} from "./tipos"

/** Data de referência fixa do ambiente de demonstração, para dados coerentes. */
export const HOJE = "2026-12-01"

/** Feriados fictícios do calendário institucional (RF-013, editável). */
export const FERIADOS = ["2026-12-25", "2027-01-01", "2027-01-04"]

const DIA = 24 * 60 * 60 * 1000

export function paraData(iso: string): Date {
  return new Date(`${iso.slice(0, 10)}T12:00:00`)
}

export function ehDiaUtil(d: Date, feriados = FERIADOS): boolean {
  const dia = d.getDay()
  const iso = d.toISOString().slice(0, 10)
  return dia !== 0 && dia !== 6 && !feriados.includes(iso)
}

/** Dias úteis entre duas datas (exclui a data inicial, inclui a final). Negativo se fim < início. */
export function diasUteisEntre(inicio: string, fim: string, feriados = FERIADOS): number {
  const a = paraData(inicio)
  const b = paraData(fim)
  const sinal = b >= a ? 1 : -1
  let n = 0
  const cursor = new Date(Math.min(a.getTime(), b.getTime()))
  const limite = new Date(Math.max(a.getTime(), b.getTime()))
  while (cursor < limite) {
    cursor.setTime(cursor.getTime() + DIA)
    if (ehDiaUtil(cursor, feriados)) n++
  }
  return n * sinal
}

export function diasCorridosEntre(inicio: string, fim: string): number {
  return Math.round((paraData(fim).getTime() - paraData(inicio).getTime()) / DIA)
}

export function somarDiasUteis(inicio: string, dias: number, feriados = FERIADOS): string {
  const cursor = paraData(inicio)
  let n = 0
  while (n < dias) {
    cursor.setTime(cursor.getTime() + DIA)
    if (ehDiaUtil(cursor, feriados)) n++
  }
  return cursor.toISOString().slice(0, 10)
}

/** Limites de inatividade por prioridade, em dias úteis (D11, editáveis). */
export const LIMITES_INATIVIDADE: Record<Prioridade, { alerta: number; escalonamento: number }> = {
  critica: { alerta: 2, escalonamento: 3 },
  alta: { alerta: 5, escalonamento: 7 },
  media: { alerta: 10, escalonamento: 15 },
  baixa: { alerta: 15, escalonamento: 20 },
}

export type SituacaoInatividade = "em_dia" | "alerta" | "escalonado" | "nao_se_aplica"

/** D11: espera externa usa o prazo da espera; suspenso/sobrestado não geram alerta de inatividade. */
export function situacaoInatividade(p: Processo, hoje = HOJE): { situacao: SituacaoInatividade; dias: number } {
  const dias = diasUteisEntre(p.ultimaMovimentacao, hoje)
  if (!ESTADOS_ABERTOS.includes(p.estado)) return { situacao: "nao_se_aplica", dias }
  if (ESTADOS_ESPERA_EXTERNA.includes(p.estado) || p.estado === "suspenso" || p.estado === "sobrestado") {
    return { situacao: "nao_se_aplica", dias }
  }
  const lim = LIMITES_INATIVIDADE[p.prioridade]
  if (dias >= lim.escalonamento) return { situacao: "escalonado", dias }
  if (dias >= lim.alerta) return { situacao: "alerta", dias }
  return { situacao: "em_dia", dias }
}

/** D14 (RF-021D): prioridade homologada → prazo externo mais próximo → data de aceitação. */
export function compararFila(a: Processo, b: Processo): number {
  const pa = ORDEM_PRIORIDADE[a.prioridade] - ORDEM_PRIORIDADE[b.prioridade]
  if (pa !== 0) return pa
  const ea = a.prazoExterno?.data
  const eb = b.prazoExterno?.data
  if (ea && !eb) return -1
  if (!ea && eb) return 1
  if (ea && eb && ea !== eb) return ea < eb ? -1 : 1
  const da = a.aceitacao ?? a.abertura
  const db = b.aceitacao ?? b.abertura
  if (da !== db) return da < db ? -1 : 1
  return (a.numero ?? a.protocolo).localeCompare(b.numero ?? b.protocolo)
}

/**
 * Ordem durante a triagem (07 VAL-05, resolvido em 08): crítica provisória → prioridade proposta
 * ou urgência informada → prazo externo → data do protocolo → número do protocolo.
 */
export function compararTriagem(a: Processo, b: Processo): number {
  const ca = a.situacaoPrioridade === "critica_provisoria" ? 0 : 1
  const cb = b.situacaoPrioridade === "critica_provisoria" ? 0 : 1
  if (ca !== cb) return ca - cb
  const prioA = a.situacaoPrioridade === "proposta" ? a.prioridade : (a.urgenciaInformada ?? a.prioridade)
  const prioB = b.situacaoPrioridade === "proposta" ? b.prioridade : (b.urgenciaInformada ?? b.prioridade)
  const p = ORDEM_PRIORIDADE[prioA] - ORDEM_PRIORIDADE[prioB]
  if (p !== 0) return p
  const ea = a.prazoExterno?.data
  const eb = b.prazoExterno?.data
  if (ea && !eb) return -1
  if (!ea && eb) return 1
  if (ea && eb && ea !== eb) return ea < eb ? -1 : 1
  if (a.abertura !== b.abertura) return a.abertura < b.abertura ? -1 : 1
  return a.protocolo.localeCompare(b.protocolo)
}

/** Pesos de carga por porte (D36, editáveis). */
export const PESO_PORTE = { pequeno: 1, medio: 2, grande: 3 } as const

/** D25: a mesma pessoa não atesta e aprova; se fiscal = gestor, aprova a Chefia/Subchefia. */
export function quemAprovaMedicao(
  medicao: Medicao,
  fiscalId: string,
  gestorId: string,
): { aprovadorPapel: "gestor" | "chefia"; motivo?: string } {
  if (fiscalId === gestorId || medicao.atestadaPor === gestorId) {
    return { aprovadorPapel: "chefia", motivo: "Fiscal e gestor são a mesma pessoa (D25, item 5)" }
  }
  return { aprovadorPapel: "gestor" }
}

export function podeAprovarMedicao(usuario: Usuario, medicao: Medicao, fiscalId: string, gestorId: string) {
  if (medicao.situacao !== "atestada") return { pode: false, motivo: "A medição precisa estar atestada pelo fiscal." }
  if (medicao.atestadaPor === usuario.id) {
    return { pode: false, motivo: "Quem atestou não pode aprovar a mesma medição (D25)." }
  }
  const regra = quemAprovaMedicao(medicao, fiscalId, gestorId)
  if (regra.aprovadorPapel === "chefia") {
    const ok = usuario.perfis.includes("CHE") || usuario.perfis.includes("SUB")
    return { pode: ok, motivo: ok ? undefined : regra.motivo }
  }
  const ok = usuario.id === gestorId
  return { pode: ok, motivo: ok ? undefined : "Somente o gestor designado aprova (D25)." }
}

/** Atos críticos reservados à Chefia/Subchefia (D09, PRD 5.4.4). */
export const ATOS_CRITICOS = [
  "confirmar_viabilidade",
  "aprovacao_final",
  "envio_sei",
  "suspender",
  "sobrestar",
  "cancelar",
  "reabrir",
  "recebimento",
  "encerrar",
  "aceitar_excecao",
] as const
export type AtoCritico = (typeof ATOS_CRITICOS)[number]

export function podeAtoCritico(perfil: Perfil): boolean {
  return perfil === "CHE" || perfil === "SUB"
}

export function formatarData(iso?: string): string {
  if (!iso) return "—"
  const d = paraData(iso)
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })
}

export function formatarDataHora(iso: string): string {
  const d = new Date(iso)
  return `${d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })} ${d
    .toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`
}

export function formatarMoeda(v?: number): string {
  if (v === undefined) return "Não informado"
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

/** Texto de prazo relativo (07, seção 2.8). */
export function descreverPrazo(iso?: string, hoje = HOJE): { texto: string; tom: "normal" | "hoje" | "vencido" } {
  if (!iso) return { texto: "Sem prazo", tom: "normal" }
  const d = diasCorridosEntre(hoje, iso)
  if (d < 0) return { texto: `${formatarData(iso)} · vencido há ${-d} dia${d === -1 ? "" : "s"}`, tom: "vencido" }
  if (d === 0) return { texto: `${formatarData(iso)} · vence hoje`, tom: "hoje" }
  return { texto: `${formatarData(iso)} · faltam ${d} dia${d === 1 ? "" : "s"}`, tom: "normal" }
}
