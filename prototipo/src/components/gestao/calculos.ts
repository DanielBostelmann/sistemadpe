/**
 * Cálculos dos painéis de gestão (D36, D43, M14). Funções puras sobre os dados do armazém:
 * todos os números exibidos nas telas de gestão saem daqui, para que cartões, gráficos,
 * tabelas e listas sempre batam entre si.
 */
import { FASES_COM_SAIDA_CRITICA, FLUXOS, nomeFase } from "@/lib/dados/fluxos"
import {
  HOJE,
  PESO_PORTE,
  compararFila,
  diasCorridosEntre,
  diasUteisEntre,
  paraData,
  quemAprovaMedicao,
  situacaoInatividade,
  LIMITES_INATIVIDADE,
} from "@/lib/dominio/regras"
import {
  ESTADOS_ABERTOS,
  ESTADOS_COM_MOTIVO_E_PRAZO,
  ESTADOS_ESPERA_EXTERNA,
  PRIORIDADES,
  type CodigoFluxo,
  type Disciplina,
  type Estado,
  type NaturezaPrazo,
  type Porte,
  type Prioridade,
  type Processo,
  type Tarefa,
  type TipoDemanda,
  type Usuario,
} from "@/lib/dominio/tipos"
import type { Dados } from "@/lib/estado/armazem"

// ------------------------------------------------------------------ parâmetros (D12)

/** Janela de "a vencer" em dias corridos ([VAL-09], proposta editável). */
export const JANELA_A_VENCER = 15
/** Janela de vencimentos de contratos (indicador 6 de D43), em dias corridos. */
export const JANELA_VENCIMENTOS = 30

export const ORDEM_PRIORIDADES: Prioridade[] = ["critica", "alta", "media", "baixa"]

function numeroDoParametro(dados: Dados, chave: string, padrao: number): number {
  const p = dados.parametros.find((x) => x.chave === chave)
  const n = p ? Number.parseInt(p.valor, 10) : Number.NaN
  return Number.isFinite(n) ? n : padrao
}

/** Pesos de carga por porte vindos do parâmetro "carga.pesos" (D36), com o padrão da regra. */
export function pesosPorte(dados: Dados): Record<Porte, number> {
  const p = dados.parametros.find((x) => x.chave === "carga.pesos")
  const partes = p?.valor.split("/").map((s) => Number.parseInt(s.trim(), 10)) ?? []
  if (partes.length === 3 && partes.every((n) => Number.isFinite(n))) {
    return { pequeno: partes[0], medio: partes[1], grande: partes[2] }
  }
  return { ...PESO_PORTE }
}

/** Limites da revisão periódica de prioridade (D15), em dias corridos. */
export function limitesRevisao(dados: Dados): { critica: number; alta: number } {
  return {
    critica: numeroDoParametro(dados, "prio.revisao.critica", 30),
    alta: numeroDoParametro(dados, "prio.revisao.alta", 60),
  }
}

// ------------------------------------------------------------------ utilidades

export function somarDiasCorridos(iso: string, dias: number): string {
  const d = paraData(iso)
  d.setDate(d.getDate() + dias)
  return d.toISOString().slice(0, 10)
}

export const ehAberto = (p: Processo) => ESTADOS_ABERTOS.includes(p.estado)
export const emEsperaExterna = (p: Processo) => ESTADOS_ESPERA_EXTERNA.includes(p.estado)
export const pausado = (p: Processo) => p.estado === "suspenso" || p.estado === "sobrestado"
export const rotulo = (p?: Processo) => p?.numero ?? p?.protocolo ?? "—"
export const tarefaAberta = (t: Tarefa) => t.situacao !== "concluida"

export type ClassePrazo = "vencido" | "a_vencer" | "futuro"
export function classificarPrazo(data: string, janela = JANELA_A_VENCER, hoje = HOJE): ClassePrazo {
  if (data < hoje) return "vencido"
  if (diasCorridosEntre(hoje, data) <= janela) return "a_vencer"
  return "futuro"
}

export function contarPor<T, K extends string>(itens: T[], chave: (x: T) => K | undefined): Partial<Record<K, number>> {
  const r: Partial<Record<K, number>> = {}
  for (const i of itens) {
    const k = chave(i)
    if (k === undefined) continue
    r[k] = (r[k] ?? 0) + 1
  }
  return r
}

export function media(valores: number[]): number {
  if (!valores.length) return 0
  return valores.reduce((a, b) => a + b, 0) / valores.length
}

export const formatarDecimal = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: 0 })

/** Recorte dos dados por filtros de processo; entidades ligadas acompanham o processo. */
export function recortar(dados: Dados, filtro: (p: Processo) => boolean): Dados {
  const processos = dados.processos.filter(filtro)
  const ids = new Set(processos.map((p) => p.id))
  const contratos = dados.contratos.filter((c) => ids.has(c.processoId))
  const idsContrato = new Set(contratos.map((c) => c.id))
  return {
    ...dados,
    processos,
    contratos,
    medicoes: dados.medicoes.filter((m) => idsContrato.has(m.contratoId)),
    naoConformidades: dados.naoConformidades.filter((n) => ids.has(n.processoId)),
    comunicacoes: dados.comunicacoes.filter((c) => ids.has(c.processoId)),
    vistorias: dados.vistorias.filter((v) => ids.has(v.processoId)),
    documentos: dados.documentos.filter((d) => ids.has(d.processoId)),
  }
}

/** Variação do estoque ativo nos últimos N dias: aceitos menos concluídos ou cancelados. */
export function variacaoAtivos(processos: Processo[], dias = 30) {
  const inicio = somarDiasCorridos(HOJE, -dias)
  const entraram = processos.filter((p) => p.aceitacao && p.aceitacao >= inicio).length
  const sairam = processos.filter(
    (p) => ["encerrado", "cancelado", "arquivado"].includes(p.estado) && p.ultimaMovimentacao >= inicio,
  ).length
  return { entraram, sairam, delta: entraram - sairam }
}

// ------------------------------------------------------------------ indicador 1: ativos por fase e prioridade

export interface LinhaFasePrioridade {
  codigo: string
  nome: string
  rotulo: string
  fluxo: CodigoFluxo
  critica: number
  alta: number
  media: number
  baixa: number
  total: number
}

export function ativosPorFase(processos: Processo[]): LinhaFasePrioridade[] {
  const linhas: LinhaFasePrioridade[] = []
  for (const fluxo of Object.keys(FLUXOS) as CodigoFluxo[]) {
    for (const f of FLUXOS[fluxo].fases) {
      const ps = processos.filter((p) => ehAberto(p) && p.faseAtual === f.codigo)
      if (!ps.length) continue
      const c = contarPor(ps, (p) => p.prioridade)
      linhas.push({
        codigo: f.codigo,
        nome: f.nome,
        rotulo: `${f.codigo} ${f.nome.length > 16 ? `${f.nome.slice(0, 15)}…` : f.nome}`,
        fluxo,
        critica: c.critica ?? 0,
        alta: c.alta ?? 0,
        media: c.media ?? 0,
        baixa: c.baixa ?? 0,
        total: ps.length,
      })
    }
  }
  return linhas
}

/** Estoque por fase de um fluxo, incluindo fases vazias (funil). */
export function funilDoFluxo(processos: Processo[], fluxo: CodigoFluxo) {
  return FLUXOS[fluxo].fases.map((f) => {
    const ps = processos.filter((p) => ehAberto(p) && p.faseAtual === f.codigo)
    return { codigo: f.codigo, nome: f.nome, total: ps.length, emEspera: ps.filter(emEsperaExterna).length }
  })
}

// ------------------------------------------------------------------ estados (rosca)

export const GRUPOS_ESTADO: { chave: string; rotulo: string; estados: Estado[]; cor: string }[] = [
  { chave: "triagem", rotulo: "Em triagem", estados: ["rascunho", "enviado", "em_triagem", "devolvido"], cor: "var(--chart-2)" },
  { chave: "ativo", rotulo: "Ativo ou aguardando ação interna", estados: ["ativo", "aguardando_interno"], cor: "var(--chart-3)" },
  { chave: "espera", rotulo: "Em espera externa", estados: ["aguardando_demandante", "aguardando_externo"], cor: "var(--chart-4)" },
  { chave: "pausado", rotulo: "Suspenso ou sobrestado", estados: ["suspenso", "sobrestado"], cor: "var(--muted-foreground)" },
  { chave: "encerrado", rotulo: "Encerrado ou arquivado", estados: ["encerrado", "arquivado"], cor: "var(--chart-1)" },
  { chave: "cancelado", rotulo: "Cancelado", estados: ["cancelado"], cor: "var(--chart-5)" },
]

export function processosPorGrupoEstado(processos: Processo[]) {
  return GRUPOS_ESTADO.map((g) => ({
    chave: g.chave,
    rotulo: g.rotulo,
    cor: g.cor,
    total: processos.filter((p) => g.estados.includes(p.estado)).length,
    estados: g.estados.map((e) => ({ estado: e, total: processos.filter((p) => p.estado === e).length })),
  }))
}

// ------------------------------------------------------------------ entradas x saídas

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]

export function entradasSaidasPorMes(processos: Processo[], ano = HOJE.slice(0, 4)) {
  const ultimoMes = Number(HOJE.slice(5, 7))
  return MESES.slice(0, ultimoMes).map((m, i) => {
    const chave = `${ano}-${String(i + 1).padStart(2, "0")}`
    return {
      mes: m,
      chave,
      entradas: processos.filter((p) => p.abertura.startsWith(chave)).length,
      aceitas: processos.filter((p) => p.aceitacao?.startsWith(chave)).length,
      saidas: processos.filter(
        (p) => ["encerrado", "cancelado", "arquivado"].includes(p.estado) && p.ultimaMovimentacao.startsWith(chave),
      ).length,
    }
  })
}

// ------------------------------------------------------------------ indicador 2: parados além do limite (D11)

export interface ItemParado {
  processo: Processo
  situacao: "alerta" | "escalonado"
  dias: number
  limiteAlerta: number
  limiteEscalonamento: number
}

export function paradosAlemDoLimite(processos: Processo[]): ItemParado[] {
  const r: ItemParado[] = []
  for (const p of processos) {
    const s = situacaoInatividade(p)
    if (s.situacao === "alerta" || s.situacao === "escalonado") {
      const lim = LIMITES_INATIVIDADE[p.prioridade]
      r.push({ processo: p, situacao: s.situacao, dias: s.dias, limiteAlerta: lim.alerta, limiteEscalonamento: lim.escalonamento })
    }
  }
  return r.sort((a, b) =>
    a.situacao !== b.situacao ? (a.situacao === "escalonado" ? -1 : 1) : compararFila(a.processo, b.processo),
  )
}

/** Envelhecimento (aging) dos processos abertos por faixa de dias úteis sem movimentação. */
export const FAIXAS_AGING = [
  { rotulo: "0 a 5 d.u.", min: 0, max: 5 },
  { rotulo: "6 a 10 d.u.", min: 6, max: 10 },
  { rotulo: "11 a 20 d.u.", min: 11, max: 20 },
  { rotulo: "21 a 40 d.u.", min: 21, max: 40 },
  { rotulo: "Mais de 40 d.u.", min: 41, max: Number.POSITIVE_INFINITY },
]
export function agingPorFaixa(processos: Processo[]) {
  const abertos = processos.filter(ehAberto)
  return FAIXAS_AGING.map((f) => {
    const ps = abertos.filter((p) => {
      const d = diasUteisEntre(p.ultimaMovimentacao, HOJE)
      return d >= f.min && d <= f.max
    })
    return { faixa: f.rotulo, total: ps.length, emEspera: ps.filter((p) => emEsperaExterna(p) || pausado(p)).length }
  })
}

// ------------------------------------------------------------------ indicador 3: prazos vencidos e a vencer

export type TipoPrazo = "externo" | "estado" | "tarefa" | "comunicacao"
export const ROTULOS_TIPO_PRAZO: Record<TipoPrazo, string> = {
  externo: "Prazo externo",
  estado: "Prazo do estado",
  tarefa: "Tarefa",
  comunicacao: "Comunicação",
}

export interface ItemPrazo {
  id: string
  tipo: TipoPrazo
  descricao: string
  data: string
  processo: Processo
  natureza?: NaturezaPrazo
  responsavelId?: string
  classe: ClassePrazo
}

/**
 * Prazos de processos abertos: prazo externo (D14), prazo do estado de espera, suspensão ou
 * sobrestamento (D10), tarefas abertas fora de espera e comunicações pendentes com prazo.
 * Tarefas de processo em espera externa ou pausado não entram: o prazo fica suspenso (D11).
 */
export function prazosDosProcessos(dados: Dados): ItemPrazo[] {
  const itens: ItemPrazo[] = []
  for (const p of dados.processos) {
    if (!ehAberto(p)) continue
    if (p.prazoExterno) {
      itens.push({
        id: `${p.id}-ext`,
        tipo: "externo",
        descricao: "Prazo externo do processo",
        data: p.prazoExterno.data,
        natureza: p.prazoExterno.natureza,
        processo: p,
        responsavelId: p.responsavelId,
        classe: classificarPrazo(p.prazoExterno.data),
      })
    }
    if (p.prazoEstado && ESTADOS_COM_MOTIVO_E_PRAZO.includes(p.estado)) {
      itens.push({
        id: `${p.id}-est`,
        tipo: "estado",
        descricao: pausado(p) ? "Revisão da suspensão ou sobrestamento" : "Prazo da espera",
        data: p.prazoEstado,
        processo: p,
        responsavelId: p.responsavelId,
        classe: classificarPrazo(p.prazoEstado),
      })
    }
    if (!emEsperaExterna(p) && !pausado(p)) {
      for (const t of p.tarefas.filter(tarefaAberta)) {
        itens.push({
          id: t.id,
          tipo: "tarefa",
          descricao: t.titulo,
          data: t.prazo,
          processo: p,
          responsavelId: t.responsavelId,
          classe: classificarPrazo(t.prazo),
        })
      }
    }
  }
  for (const c of dados.comunicacoes) {
    if (!c.prazo || !["pendente", "vencida"].includes(c.situacao)) continue
    const p = dados.processos.find((x) => x.id === c.processoId)
    if (!p || !ehAberto(p)) continue
    itens.push({
      id: c.id,
      tipo: "comunicacao",
      descricao: c.assunto,
      data: c.prazo,
      processo: p,
      responsavelId: c.remetenteId,
      classe: classificarPrazo(c.prazo),
    })
  }
  return itens.sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : compararFila(a.processo, b.processo)))
}

export function resumoPrazos(itens: ItemPrazo[]) {
  const vencidos = itens.filter((i) => i.classe === "vencido")
  const aVencer = itens.filter((i) => i.classe === "a_vencer")
  return {
    vencidos,
    aVencer,
    processosVencidos: new Set(vencidos.map((i) => i.processo.id)).size,
    processosAVencer: new Set(aVencer.map((i) => i.processo.id)).size,
  }
}

// ------------------------------------------------------------------ indicador 4: carga por profissional (D36)

export interface TarefaComProcesso {
  tarefa: Tarefa
  processo: Processo
}

export interface CargaProfissional {
  usuario: Usuario
  internas: TarefaComProcesso[]
  espera: TarefaComProcesso[]
  pausadas: TarefaComProcesso[]
  carga: number
  vencidas: number
  aVencer: number
  diasEspera: number
  porPrioridade: Record<Prioridade, number>
  porDisciplina: Partial<Record<Disciplina, number>>
  porTipo: Partial<Record<TipoDemanda, number>>
  porPorte: Record<Porte, number>
}

export function tarefasDoUsuario(dados: Dados, usuarioId: string): TarefaComProcesso[] {
  return dados.processos.flatMap((p) =>
    ["encerrado", "cancelado", "arquivado"].includes(p.estado)
      ? []
      : p.tarefas.filter((t) => t.responsavelId === usuarioId).map((t) => ({ tarefa: t, processo: p })),
  )
}

export function cargaDoUsuario(dados: Dados, usuario: Usuario): CargaProfissional {
  const pesos = pesosPorte(dados)
  const todas = tarefasDoUsuario(dados, usuario.id).filter((x) => tarefaAberta(x.tarefa) && ehAberto(x.processo))
  const internas = todas.filter((x) => !emEsperaExterna(x.processo) && !pausado(x.processo))
  const espera = todas.filter((x) => emEsperaExterna(x.processo))
  const pausadas = todas.filter((x) => pausado(x.processo))
  const processosEmEspera = new Map(espera.map((x) => [x.processo.id, x.processo]))
  const porPrioridade: Record<Prioridade, number> = { critica: 0, alta: 0, media: 0, baixa: 0 }
  const porPorte: Record<Porte, number> = { pequeno: 0, medio: 0, grande: 0 }
  for (const x of internas) {
    porPrioridade[x.processo.prioridade] += 1
    porPorte[x.processo.porte] += 1
  }
  return {
    usuario,
    internas,
    espera,
    pausadas,
    carga: internas.reduce((s, x) => s + pesos[x.processo.porte], 0),
    vencidas: internas.filter((x) => classificarPrazo(x.tarefa.prazo) === "vencido").length,
    aVencer: internas.filter((x) => classificarPrazo(x.tarefa.prazo) === "a_vencer").length,
    diasEspera: [...processosEmEspera.values()].reduce((s, p) => s + diasUteisEntre(p.ultimaMovimentacao, HOJE), 0),
    porPrioridade,
    porDisciplina: contarPor(internas, (x) => x.tarefa.disciplina ?? x.processo.equipe.find((m) => m.usuarioId === usuario.id)?.disciplina ?? usuario.disciplina),
    porTipo: contarPor(internas, (x) => x.processo.tipo),
    porPorte,
  }
}

/** Profissionais técnicos internos da DPE (perfis TEC ou FIS). */
export function profissionaisTecnicos(dados: Dados): Usuario[] {
  return dados.usuarios.filter((u) => !u.externo && (u.perfis.includes("TEC") || u.perfis.includes("FIS")))
}

export function cargaPorProfissional(dados: Dados): CargaProfissional[] {
  return profissionaisTecnicos(dados)
    .map((u) => cargaDoUsuario(dados, u))
    .sort((a, b) => b.carga - a.carga || b.internas.length - a.internas.length || a.usuario.nome.localeCompare(b.usuario.nome))
}

// ------------------------------------------------------------------ indicador 5: tempo médio por fase

export interface TempoFase {
  codigo: string
  nome: string
  ativo: number
  espera: number
  medicoes: number
  comEspera: number
}

/**
 * Estimativa a partir das datas de início e fim das fases: fases concluídas contam inteiras
 * como tempo ativo; na fase atual, o tempo desde a última movimentação de um processo em
 * espera externa conta como espera, separado do tempo ativo (nunca somados).
 * Processos suspensos ou sobrestados não entram na fase atual.
 */
export function tempoPorFase(processos: Processo[], fluxo: CodigoFluxo): TempoFase[] {
  return FLUXOS[fluxo].fases.map((f) => {
    const ativos: number[] = []
    const esperas: number[] = []
    for (const p of processos) {
      if (p.fluxo !== fluxo) continue
      const fase = p.fases.find((x) => x.codigo === f.codigo)
      if (!fase?.inicio) continue
      if (fase.situacao === "concluida" && fase.fim) {
        ativos.push(Math.max(0, diasUteisEntre(fase.inicio, fase.fim)))
      } else if (fase.situacao === "em_andamento" && ehAberto(p) && !pausado(p) && fase.inicio <= HOJE) {
        const total = Math.max(0, diasUteisEntre(fase.inicio, HOJE))
        const espera = emEsperaExterna(p) ? Math.min(total, Math.max(0, diasUteisEntre(p.ultimaMovimentacao, HOJE))) : 0
        ativos.push(total - espera)
        if (espera > 0) esperas.push(espera)
      }
    }
    return {
      codigo: f.codigo,
      nome: f.nome,
      ativo: Math.round(media(ativos) * 10) / 10,
      espera: Math.round(media(esperas) * 10) / 10,
      medicoes: ativos.length,
      comEspera: esperas.length,
    }
  })
}

export function tempoMedioGeral(processos: Processo[]) {
  const linhas = (Object.keys(FLUXOS) as CodigoFluxo[]).flatMap((f) => tempoPorFase(processos, f))
  const comMedicao = linhas.filter((l) => l.medicoes > 0)
  const ponderadoAtivo = comMedicao.reduce((s, l) => s + l.ativo * l.medicoes, 0)
  const nAtivo = comMedicao.reduce((s, l) => s + l.medicoes, 0)
  const comEspera = linhas.filter((l) => l.comEspera > 0)
  const ponderadoEspera = comEspera.reduce((s, l) => s + l.espera * l.comEspera, 0)
  const nEspera = comEspera.reduce((s, l) => s + l.comEspera, 0)
  return {
    ativo: nAtivo ? Math.round((ponderadoAtivo / nAtivo) * 10) / 10 : 0,
    espera: nEspera ? Math.round((ponderadoEspera / nEspera) * 10) / 10 : 0,
    processosEmEspera: processos.filter((p) => ehAberto(p) && emEsperaExterna(p)).length,
  }
}

// ------------------------------------------------------------------ indicador 6: contratos, garantias e documentos a vencer

export type CategoriaVencimento = "vigencia" | "medicao" | "fiscalizacao"
export const ROTULOS_VENCIMENTO: Record<CategoriaVencimento, string> = {
  vigencia: "Fim da vigência do contrato",
  medicao: "Próxima medição",
  fiscalizacao: "Próxima fiscalização",
}

export interface ItemVencimento {
  id: string
  categoria: CategoriaVencimento
  contratoId: string
  contrato: string
  processoId: string
  data: string
  classe: ClassePrazo
}

/**
 * Cobertura atual: contratos (vigência, medição e fiscalização periódica). Os documentos e
 * garantias da demonstração não têm data de validade cadastrada.
 */
export function vencimentosContratuais(dados: Dados): ItemVencimento[] {
  const r: ItemVencimento[] = []
  for (const c of dados.contratos) {
    if (c.situacao === "encerrado") continue
    const datas: [CategoriaVencimento, string][] = [
      ["vigencia", c.vigenciaFim],
      ["medicao", c.proximaMedicao],
      ["fiscalizacao", c.proximaFiscalizacao],
    ]
    for (const [categoria, data] of datas) {
      const classe = classificarPrazo(data, JANELA_VENCIMENTOS)
      if (classe === "futuro") continue
      r.push({ id: `${c.id}-${categoria}`, categoria, contratoId: c.id, contrato: c.numero, processoId: c.processoId, data, classe })
    }
  }
  return r.sort((a, b) => (a.data < b.data ? -1 : 1))
}

// ------------------------------------------------------------------ prioridade: revisão D15, homologação, ratificação

export function dataDaPrioridadeAtual(p: Processo): string {
  const ev = p.eventos.filter((e) => e.tipo === "prioridade").sort((a, b) => (a.data < b.data ? 1 : -1))[0]
  return (ev?.data ?? p.aceitacao ?? p.abertura).slice(0, 10)
}

export interface ItemRevisao {
  processo: Processo
  dias: number
  limite: number
  desde: string
}

/** D15: crítico há 30+ dias ou alto há 60+ dias na mesma prioridade (homologada, processo aberto). */
export function revisoesDePrioridade(dados: Dados): ItemRevisao[] {
  const lim = limitesRevisao(dados)
  const r: ItemRevisao[] = []
  for (const p of dados.processos) {
    if (!ehAberto(p) || p.situacaoPrioridade !== "homologada") continue
    if (p.prioridade !== "critica" && p.prioridade !== "alta") continue
    const desde = dataDaPrioridadeAtual(p)
    const dias = diasCorridosEntre(desde, HOJE)
    const limite = p.prioridade === "critica" ? lim.critica : lim.alta
    if (dias >= limite) r.push({ processo: p, dias, limite, desde })
  }
  return r.sort((a, b) => compararFila(a.processo, b.processo))
}

/** Fila do CPOF: aguardando homologação ou proposta de processo já aceito (com número DPE). */
export function filaHomologacao(dados: Dados): Processo[] {
  return dados.processos
    .filter(
      (p) =>
        !["cancelado", "encerrado", "arquivado"].includes(p.estado) &&
        (p.situacaoPrioridade === "aguardando_homologacao" || (p.situacaoPrioridade === "proposta" && Boolean(p.numero))),
    )
    .sort(compararFila)
}

export function criticasProvisorias(dados: Dados): Processo[] {
  return dados.processos
    .filter((p) => p.situacaoPrioridade === "critica_provisoria" && !["cancelado", "encerrado", "arquivado"].includes(p.estado))
    .sort((a, b) => (a.prazoRatificacao ?? "").localeCompare(b.prazoRatificacao ?? ""))
}

/** Dias úteis restantes para ratificar (negativo = vencido há N dias úteis). */
export function diasParaRatificar(p: Processo): number | undefined {
  return p.prazoRatificacao ? diasUteisEntre(HOJE, p.prazoRatificacao) : undefined
}

/** Proposta de revisão registrada pela DPE (lida do último evento de prioridade). */
export function prioridadePropostaNoHistorico(p: Processo): Prioridade | undefined {
  const ev = p.eventos.filter((e) => e.tipo === "prioridade").sort((a, b) => (a.data < b.data ? 1 : -1))[0]
  if (!ev?.titulo.startsWith("Proposta de revisão")) return undefined
  const nome = ev.titulo.split("→").pop()?.trim()
  return (Object.keys(PRIORIDADES) as Prioridade[]).find((k) => PRIORIDADES[k] === nome)
}

// ------------------------------------------------------------------ decisões e alertas da Chefia

export type GrupoDecisao = "triagem" | "ratificacao" | "medicao" | "escalonado" | "transicao"
export const ROTULOS_DECISAO: Record<GrupoDecisao, string> = {
  triagem: "Aceitação na triagem nível 3",
  ratificacao: "Crítica provisória aguardando o CPOF",
  medicao: "Medição atestada para aprovação da Chefia (D25)",
  escalonado: "Escalonado por inatividade (D11)",
  transicao: "Saída de fase crítica para aprovar (D09)",
}

export interface ItemDecisao {
  id: string
  grupo: GrupoDecisao
  titulo: string
  detalhe: string
  href: string
  processo?: Processo
}

export function decisoesDaChefia(dados: Dados): ItemDecisao[] {
  const r: ItemDecisao[] = []
  for (const p of dados.processos.filter((x) => x.estado === "em_triagem" && x.nivelTriagem === 3).sort(compararFila)) {
    r.push({ id: `tri-${p.id}`, grupo: "triagem", titulo: p.titulo, detalhe: `${p.protocolo} · aceitar, devolver ou não aceitar`, href: "/triagem", processo: p })
  }
  for (const p of criticasProvisorias(dados)) {
    const d = diasParaRatificar(p) ?? 0
    r.push({
      id: `rat-${p.id}`,
      grupo: "ratificacao",
      titulo: p.titulo,
      detalhe: `${rotulo(p)} · ${d < 0 ? `ratificação vencida há ${-d} dia(s) útil(eis)` : `CPOF ratifica em até ${d} dia(s) útil(eis)`}`,
      href: "/prioridades",
      processo: p,
    })
  }
  for (const m of dados.medicoes.filter((x) => x.situacao === "atestada")) {
    const c = dados.contratos.find((x) => x.id === m.contratoId)
    if (!c) continue
    const regra = quemAprovaMedicao(m, c.fiscalId, c.gestorId)
    if (regra.aprovadorPapel !== "chefia") continue
    r.push({
      id: `med-${m.id}`,
      grupo: "medicao",
      titulo: `Medição nº ${m.numero} · ${c.numero}`,
      detalhe: regra.motivo ?? "Aprovação pela Chefia",
      href: "/contratos",
      processo: dados.processos.find((x) => x.id === c.processoId),
    })
  }
  for (const x of paradosAlemDoLimite(dados.processos).filter((i) => i.situacao === "escalonado")) {
    r.push({
      id: `esc-${x.processo.id}`,
      grupo: "escalonado",
      titulo: x.processo.titulo,
      detalhe: `${rotulo(x.processo)} · ${x.dias} d.u. sem movimentação (limite ${x.limiteEscalonamento})`,
      href: `/processos/${x.processo.id}`,
      processo: x.processo,
    })
  }
  for (const p of dados.processos.filter((x) => x.estado === "ativo" && FASES_COM_SAIDA_CRITICA.includes(x.faseAtual)).sort(compararFila)) {
    r.push({
      id: `tra-${p.id}`,
      grupo: "transicao",
      titulo: p.titulo,
      detalhe: `${rotulo(p)} · ${nomeFase(p.faseAtual)}`,
      href: `/processos/${p.id}`,
      processo: p,
    })
  }
  return r
}

export interface Alerta {
  id: string
  gravidade: "critico" | "alerta" | "info"
  tipo: string
  descricao: string
  href: string
  referencia: string
}

export function alertasDaChefia(dados: Dados): Alerta[] {
  const r: Alerta[] = []
  for (const p of criticasProvisorias(dados)) {
    const d = diasParaRatificar(p) ?? 0
    r.push({
      id: `al-rat-${p.id}`,
      gravidade: d < 0 ? "critico" : "alerta",
      tipo: d < 0 ? "Crítica provisória sem ratificação (prazo vencido)" : "Crítica provisória aguardando ratificação do CPOF",
      descricao: d < 0 ? `venceu há ${-d} dia(s) útil(eis); continua crítica (D06)` : `faltam ${d} dia(s) útil(eis)`,
      href: "/prioridades",
      referencia: rotulo(p),
    })
  }
  for (const x of paradosAlemDoLimite(dados.processos)) {
    r.push({
      id: `al-par-${x.processo.id}`,
      gravidade: x.situacao === "escalonado" ? "critico" : "alerta",
      tipo: x.situacao === "escalonado" ? `Escalonado por inatividade (${PRIORIDADES[x.processo.prioridade].toLowerCase()})` : `Parado além do limite de alerta (${PRIORIDADES[x.processo.prioridade].toLowerCase()})`,
      descricao: `${x.dias} d.u. sem movimentação`,
      href: `/processos/${x.processo.id}`,
      referencia: rotulo(x.processo),
    })
  }
  for (const p of dados.processos.filter((x) => ehAberto(x) && x.prazoEstado && x.prazoEstado < HOJE)) {
    r.push({
      id: `al-est-${p.id}`,
      gravidade: "alerta",
      tipo: pausado(p) ? "Revisão de suspensão ou sobrestamento vencida" : "Prazo da espera vencido",
      descricao: `prazo era ${p.prazoEstado?.split("-").reverse().join("/")}`,
      href: `/processos/${p.id}`,
      referencia: rotulo(p),
    })
  }
  for (const x of revisoesDePrioridade(dados)) {
    r.push({
      id: `al-rev-${x.processo.id}`,
      gravidade: "info",
      tipo: `Revisão de prioridade solicitada (${x.limite} dias)`,
      descricao: `${PRIORIDADES[x.processo.prioridade]} há ${x.dias} dias`,
      href: "/prioridades",
      referencia: rotulo(x.processo),
    })
  }
  for (const nc of dados.naoConformidades.filter((n) => ["aberta", "reaberta"].includes(n.situacao) && n.prazo < HOJE)) {
    const p = dados.processos.find((x) => x.id === nc.processoId)
    r.push({
      id: `al-nc-${nc.id}`,
      gravidade: nc.criticidade === "critica" || nc.criticidade === "alta" ? "alerta" : "info",
      tipo: "Não conformidade vencida sem correção",
      descricao: nc.titulo,
      href: "/nao-conformidades",
      referencia: rotulo(p),
    })
  }
  for (const c of dados.contratos.filter((x) => x.situacao === "em_execucao" && x.proximaFiscalizacao < HOJE)) {
    r.push({
      id: `al-fis-${c.id}`,
      gravidade: "alerta",
      tipo: "Fiscalização periódica atrasada",
      descricao: `prevista para ${c.proximaFiscalizacao.split("-").reverse().join("/")}`,
      href: "/contratos",
      referencia: c.numero,
    })
  }
  const peso = { critico: 0, alerta: 1, info: 2 }
  return r.sort((a, b) => peso[a.gravidade] - peso[b.gravidade])
}

// ------------------------------------------------------------------ ranking (D36, RF-114A)

export interface LinhaRanking {
  usuario: Usuario
  entregas: number
  pontos: number
  noPrazo: number
  percentualNoPrazo: number
}

/**
 * Entregas concluídas no período: tarefas concluídas (data de conclusão registrada ou, na falta
 * dela, a última movimentação do processo) e processos encerrados sob responsabilidade principal.
 * Pontos ponderados pelo porte; "no prazo" compara a conclusão com o prazo da tarefa ou com o
 * prazo externo do processo. O prazo das tarefas não corre durante a espera externa (D11).
 */
export function calcularRanking(dados: Dados, disciplina: Disciplina, diasPeriodo: number): LinhaRanking[] {
  const pesos = pesosPorte(dados)
  const inicio = somarDiasCorridos(HOJE, -diasPeriodo)
  const pessoas = profissionaisTecnicos(dados).filter((u) => u.disciplina === disciplina)
  return pessoas
    .map((u) => {
      const entregas: { pontos: number; noPrazo: boolean }[] = []
      for (const p of dados.processos) {
        for (const t of p.tarefas) {
          if (t.responsavelId !== u.id || t.situacao !== "concluida") continue
          const conclusao = (t as Tarefa & { concluidaEm?: string }).concluidaEm ?? p.ultimaMovimentacao
          if (conclusao < inicio || conclusao > HOJE) continue
          entregas.push({ pontos: pesos[p.porte], noPrazo: conclusao <= t.prazo })
        }
        if (p.responsavelId === u.id && p.estado === "encerrado" && p.ultimaMovimentacao >= inicio) {
          entregas.push({ pontos: pesos[p.porte], noPrazo: !p.prazoExterno || p.ultimaMovimentacao <= p.prazoExterno.data })
        }
      }
      const noPrazo = entregas.filter((e) => e.noPrazo).length
      return {
        usuario: u,
        entregas: entregas.length,
        pontos: entregas.reduce((s, e) => s + e.pontos, 0),
        noPrazo,
        percentualNoPrazo: entregas.length ? Math.round((noPrazo / entregas.length) * 100) : 0,
      }
    })
    .sort((a, b) => b.pontos - a.pontos || b.percentualNoPrazo - a.percentualNoPrazo || a.usuario.nome.localeCompare(b.usuario.nome))
}

// ------------------------------------------------------------------ obras e contratos

/** Percentual de prazo decorrido desde a OS, para comparar com o percentual físico. */
export function prazoDecorrido(dataOS: string, prazoDias: number): number {
  const d = diasCorridosEntre(dataOS, HOJE)
  return Math.max(0, Math.min(100, Math.round((d / prazoDias) * 100)))
}
