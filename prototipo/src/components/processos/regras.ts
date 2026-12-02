/**
 * Regras das telas de processos, triagem, solicitações e documentos.
 * Funções puras sobre os tipos do domínio; nenhuma lê o armazém diretamente.
 * Fontes: 04-matriz-acoes (2.3, 2.4, 2.6, 3.1, 3.2, 3.5), 03-fluxos (2.5, 2.6), 08 (V-01 a V-22, VAL-05, VAL-16 a VAL-27), D04, D09, D10, D13, D14, D16 a D19, D26.
 */
import { FASES_COM_SAIDA_CRITICA, FLUXOS, nomeFase } from "@/lib/dados/fluxos"
import { HOJE, descreverPrazo, diasCorridosEntre, formatarData, situacaoInatividade } from "@/lib/dominio/regras"
import {
  ESTADOS,
  ESTADOS_ABERTOS,
  ESTADOS_ESPERA_EXTERNA,
  NATUREZAS_PRAZO,
  PERFIS_EXTERNOS,
  type CodigoFluxo,
  type Documento,
  type Estado,
  type Fase,
  type NaturezaPrazo,
  type NivelAcesso,
  type Parametro,
  type Perfil,
  type Processo,
  type TipoDemanda,
  type Usuario,
} from "@/lib/dominio/tipos"

// ---------------------------------------------------------------- Extensões guardadas no armazém

/** Pendência de devolução para complementação (RF-022): descrição, responsável e prazo. */
export interface Pendencia {
  id: string
  descricao: string
  responsavel: string
  prazo: string
  situacao: "aberta" | "atendida"
}

/**
 * Campos que o protótipo guarda junto do processo e que o tipo base ainda não tem.
 * São propriedades extras, persistidas no mesmo objeto do armazém.
 */
export type ProcessoEstendido = Processo & {
  autorId?: string
  formulario?: Record<string, unknown>
  resultado?: "NAO_ACEITA" | "DESISTENCIA" | "RASCUNHO_DESCARTADO"
  pendencias?: Pendencia[]
  proximaAcao?: string
}

export const estendido = (p: Processo) => p as ProcessoEstendido

/** Autor da solicitação: campo próprio ou o evento mais antigo (abertura). */
export function autorDaSolicitacao(p: Processo): string | undefined {
  return estendido(p).autorId ?? p.eventos[p.eventos.length - 1]?.autorId
}

// ---------------------------------------------------------------- Perfis e vínculos

export const PERFIS_EQUIPE_DPE: Perfil[] = ["CHE", "SUB", "TEC", "FIS", "GCT", "AUX"]

/** Chefia ou Subchefia. No protótipo, a Subchefia é tratada como tendo delegação formal válida (D09). */
export const ehChefia = (perfil: Perfil) => perfil === "CHE" || perfil === "SUB"

export function vinculado(p: Processo, usuarioId: string) {
  return (
    p.responsavelId === usuarioId ||
    p.equipe.some((m) => m.usuarioId === usuarioId) ||
    p.tarefas.some((t) => t.responsavelId === usuarioId)
  )
}

export function tecnicosDpe(usuarios: Usuario[]) {
  return usuarios.filter((u) => u.unidadeId === "dpe" && !u.externo && (u.perfis.includes("TEC") || u.perfis.includes("FIS")))
}

// ---------------------------------------------------------------- Visibilidade (04, 1.4 e 1.5)

/**
 * completa: equipe da DPE · auditor: leitura completa sem ações · demandante: visão reduzida da unidade ·
 * metadados: administrador, sem conteúdo (08 VAL-05) · sem_acesso: 403 · nao_encontrado: 404 para externo (08 VAL-49).
 */
export type Visao = "completa" | "auditor" | "demandante" | "metadados" | "sem_acesso" | "nao_encontrado"

export function visaoDoProcesso(p: Processo, perfil: Perfil, usuario: Usuario): Visao {
  const descartado = estendido(p).resultado === "RASCUNHO_DESCARTADO"
  if (perfil === "ADM") return "metadados"
  if (perfil === "AUD") return p.nivelAcesso <= 3 && p.estado !== "rascunho" ? "auditor" : "sem_acesso"
  if (PERFIS_EXTERNOS.includes(perfil) || perfil === "CPO") return "nao_encontrado"
  if (descartado) return "sem_acesso"
  if (p.estado === "rascunho") return autorDaSolicitacao(p) === usuario.id ? (perfil === "DEM" ? "demandante" : "completa") : "sem_acesso"
  if (perfil === "DEM") {
    const daUnidade = p.unidadeDemandanteId === usuario.unidadeId || p.unidadeBeneficiadaId === usuario.unidadeId
    if (!daUnidade || p.nivelAcesso >= 3) return "sem_acesso"
    return "demandante"
  }
  if (!PERFIS_EQUIPE_DPE.includes(perfil)) return "sem_acesso"
  const chefia = ehChefia(perfil)
  switch (p.nivelAcesso) {
    case 1:
      return "completa"
    case 2:
    case 3:
      return chefia || vinculado(p, usuario.id) ? "completa" : "sem_acesso"
    case 4:
      return chefia ? "completa" : "sem_acesso"
    case 5:
      return perfil === "CHE" ? "completa" : "sem_acesso"
  }
}

export function podeVerDocumento(doc: Documento, processo: Processo | undefined, perfil: Perfil, usuario: Usuario) {
  if (!processo) return false
  const v = visaoDoProcesso(processo, perfil, usuario)
  if (v === "sem_acesso" || v === "nao_encontrado" || v === "metadados") return false
  if (v === "demandante") return doc.nivel <= 2
  if (v === "auditor") return doc.nivel <= 3
  if (doc.nivel <= 1) return true
  if (ehChefia(perfil)) return doc.nivel <= 4 || perfil === "CHE"
  return doc.nivel <= 3 && vinculado(processo, usuario.id)
}

// ---------------------------------------------------------------- Alçadas (D09, 04 seção 3.1)

export interface Permissao {
  visivel: boolean
  pode: boolean
  motivo?: string
}
const ok: Permissao = { visivel: true, pode: true }
const nao = (motivo: string): Permissao => ({ visivel: true, pode: false, motivo })
const oculto: Permissao = { visivel: false, pode: false }

export const MOTIVO_CHEFIA = "Requer Chefia ou Subchefia (D09)"

export function ehUltimaFase(p: Processo) {
  const fases = FLUXOS[p.fluxo].fases
  return fases[fases.length - 1]?.codigo === p.faseAtual
}

export function faseTemSaidaCritica(p: Processo) {
  return FASES_COM_SAIDA_CRITICA.includes(p.faseAtual) || ehUltimaFase(p)
}

export function permissoesProcesso(p: Processo, perfil: Perfil, usuario: Usuario) {
  const nomes = [
    "concluirFase",
    "espera",
    "suspender",
    "sobrestar",
    "retomar",
    "dispensarFase",
    "repetirFase",
    "reatribuir",
    "nivelAcesso",
    "pacoteSei",
    "comunicacao",
    "documento",
    "conferirAssinatura",
  ] as const
  type Nome = (typeof nomes)[number]
  const todas = (v: Permissao) => Object.fromEntries(nomes.map((n) => [n, v])) as Record<Nome, Permissao>

  // Demandante, externos, auditor e administrador não veem ações (08 VAL-11).
  if (!PERFIS_EQUIPE_DPE.includes(perfil)) return todas(oculto)

  const chefia = ehChefia(perfil)
  const rp = p.responsavelId === usuario.id
  const vinc = vinculado(p, usuario.id)
  const aceito = Boolean(p.numero)
  const aberto = ESTADOS_ABERTOS.includes(p.estado)
  const pausado = p.estado === "suspenso" || p.estado === "sobrestado"
  const emEspera = p.estado.startsWith("aguardando_")
  const leitura = !aceito
    ? "Disponível depois da aceitação na triagem (D04)"
    : !aberto
      ? `Processo ${ESTADOS[p.estado].toLowerCase()}: somente leitura`
      : undefined
  if (leitura) {
    const base = todas(nao(leitura))
    return { ...base, retomar: oculto, comunicacao: aceito ? nao(leitura) : oculto, conferirAssinatura: ok }
  }

  const futuras = p.fases.filter((f) => f.situacao === "nao_iniciada")
  const concluidas = p.fases.filter((f) => f.situacao === "concluida")
  const MOTIVO_PAUSA = "Processo suspenso ou sobrestado: só comunicação, documentos e retomada (08 VAL-51)"

  const concluirFase = (() => {
    if (p.estado !== "ativo") return nao(pausado ? MOTIVO_PAUSA : "O processo precisa estar Ativo para concluir a fase")
    if (faseTemSaidaCritica(p) && !chefia) return nao(`${MOTIVO_CHEFIA}: saída crítica da fase`)
    if (!rp && !chefia) return nao("Somente o responsável principal ou a Chefia conclui a fase (D09)")
    return ok
  })()

  const espera = pausado
    ? nao(MOTIVO_PAUSA)
    : chefia || rp || perfil === "AUX"
      ? ok
      : nao("Auxiliar autorizado, responsável principal ou Chefia (03 V-03)")

  const suspender = pausado ? nao(`O processo já está ${ESTADOS[p.estado].toLowerCase()}`) : chefia ? ok : nao(MOTIVO_CHEFIA)

  const retomar = p.estado === "ativo"
    ? oculto
    : pausado
      ? chefia
        ? ok
        : nao(`${MOTIVO_CHEFIA}: retomada de processo pausado (03 V-04)`)
      : emEspera && (chefia || rp || perfil === "AUX")
        ? ok
        : nao("Auxiliar autorizado, responsável principal ou Chefia (03 V-03)")

  const dispensarFase = pausado
    ? nao(MOTIVO_PAUSA)
    : !chefia
      ? nao(`${MOTIVO_CHEFIA} (08 VAL-27)`)
      : futuras.length === 0
        ? nao("Não há fase prevista para dispensar")
        : ok
  const repetirFase = pausado
    ? nao(MOTIVO_PAUSA)
    : !chefia
      ? nao(`${MOTIVO_CHEFIA} (08 VAL-27)`)
      : concluidas.length === 0
        ? nao("Não há fase concluída para repetir")
        : ok

  const reatribuir = chefia ? ok : nao("Ato da Chefia ou Subchefia (RF-035, 08 VAL-27)")
  const nivelAcesso = chefia || rp ? ok : nao("Chefia, Subchefia ou responsável principal (D26)")
  const pacoteSei = chefia || rp || perfil === "AUX" ? ok : nao("Auxiliar, responsável principal ou Chefia (RF-054)")
  const comunicacao = chefia || perfil === "AUX" || vinc ? ok : nao("Requer vínculo com o processo (04, M07)")
  const documento = chefia || perfil === "AUX" || vinc ? ok : nao("Requer vínculo com o processo (04, M06)")

  return {
    concluirFase,
    espera,
    suspender,
    sobrestar: suspender,
    retomar,
    dispensarFase,
    repetirFase,
    reatribuir,
    nivelAcesso,
    pacoteSei,
    comunicacao,
    documento,
    conferirAssinatura: ok,
  }
}

export function podeConcluirTarefa(p: Processo, tarefaResponsavel: string, perfil: Perfil, usuario: Usuario): Permissao {
  if (!PERFIS_EQUIPE_DPE.includes(perfil)) return oculto
  if (!ESTADOS_ABERTOS.includes(p.estado)) return nao("Processo fora de andamento: somente leitura")
  if (p.estado === "suspenso" || p.estado === "sobrestado") return nao("Prazos e tarefas congelados durante a pausa (03 V-06)")
  if (tarefaResponsavel !== usuario.id) return nao("Somente o responsável pela tarefa conclui (D09)")
  return ok
}

// ---------------------------------------------------------------- Numeração (D04)

export function proximoNumeroDpe(processos: Processo[], hoje = HOJE) {
  const prefixo = `DPE-${hoje.slice(0, 7)}-`
  const maior = processos.reduce((m, p) => {
    if (!p.numero?.startsWith(prefixo)) return m
    const n = Number(p.numero.slice(prefixo.length))
    return Number.isFinite(n) && n > m ? n : m
  }, 0)
  return `${prefixo}${String(maior + 1).padStart(4, "0")}`
}

export function proximoProtocolo(processos: Processo[], hoje = HOJE) {
  const prefixo = `PROT-${hoje.slice(0, 4)}-`
  const maior = processos.reduce((m, p) => {
    if (!p.protocolo?.startsWith(prefixo)) return m
    const n = Number(p.protocolo.slice(prefixo.length))
    return Number.isFinite(n) && n > m ? n : m
  }, 0)
  return `${prefixo}${String(maior + 1).padStart(6, "0")}`
}

export const rotuloIdentificador = (p: Processo) => p.numero ?? (p.protocolo || "Rascunho sem protocolo")

// ---------------------------------------------------------------- Fluxos e fases

/** Fluxo sugerido pelo tipo; a triagem confirma ou troca (D01, D08). */
export function fluxoSugerido(tipo: TipoDemanda): CodigoFluxo {
  if (tipo === "vistoria" || tipo === "laudo") return "F1"
  if (["reforma", "ampliacao", "manutencao", "projeto", "construcao"].includes(tipo)) return "F2"
  if (tipo === "fiscalizacao") return "F3"
  return "F0"
}

export function codigoFaseTriagem(fluxo: CodigoFluxo) {
  return FLUXOS[fluxo].fases.find((f) => f.nome === "Triagem")?.codigo ?? FLUXOS[fluxo].fases[0].codigo
}

export function codigoFaseAposTriagem(fluxo: CodigoFluxo) {
  const fases = FLUXOS[fluxo].fases
  const i = fases.findIndex((f) => f.nome === "Triagem")
  return i >= 0 ? (fases[i + 1]?.codigo ?? fases[i].codigo) : fases[0].codigo
}

/** Instâncias de fase no momento da aceitação: solicitação e triagem concluídas, a seguinte em andamento. */
export function fasesNaAceitacao(fluxo: CodigoFluxo, abertura: string, hoje = HOJE): Fase[] {
  const proxima = codigoFaseAposTriagem(fluxo)
  const fases = FLUXOS[fluxo].fases
  const idx = fases.findIndex((f) => f.codigo === proxima)
  return fases.map((f, i): Fase => {
    if (i < idx) return { ...f, situacao: "concluida", inicio: abertura, fim: hoje }
    if (i === idx) return { ...f, situacao: "em_andamento", inicio: hoje }
    return { ...f, situacao: "nao_iniciada" }
  })
}

/** Fase exibida como texto, separada do estado (PRD 5.4.2, CA-T7-02). */
export function textoFase(p: Processo) {
  return nomeFase(p.faseAtual)
}

/**
 * Fases para exibição. Solicitações ainda não têm instâncias de fase (D04): a faixa mostra
 * o fluxo sugerido com a solicitação concluída e a triagem em andamento.
 */
export function fasesParaExibir(p: Processo): Fase[] {
  if (p.fases.length) return p.fases
  const fases = FLUXOS[p.fluxo].fases
  const triagem = fases.findIndex((f) => f.nome === "Triagem")
  return fases.map((f, i): Fase => {
    if (p.estado === "rascunho") return { ...f, situacao: i === 0 ? "em_andamento" : "nao_iniciada" }
    if (triagem < 0) return { ...f, situacao: i === 0 ? "em_andamento" : "nao_iniciada" }
    if (i < triagem) return { ...f, situacao: "concluida", inicio: p.abertura, fim: p.abertura }
    if (i === triagem) return { ...f, situacao: "em_andamento", inicio: p.abertura }
    return { ...f, situacao: "nao_iniciada" }
  })
}

export function contarRepeticoes(p: Processo, nome: string) {
  return p.eventos.filter((e) => e.titulo.startsWith(`Etapa repetida: ${nome}`)).length
}

export function motivoDaFase(p: Processo, nome: string, tipo: "dispensada" | "repetida") {
  const prefixo = tipo === "dispensada" ? `Etapa dispensada: ${nome}` : `Etapa repetida: ${nome}`
  return p.eventos.find((e) => e.titulo.startsWith(prefixo))?.detalhe?.replace(/^Motivo:\s*/, "")
}

// ---------------------------------------------------------------- Prazos

export interface PrazoCritico {
  data: string
  rotulo: string
  natureza?: NaturezaPrazo
}

/** O prazo mais próximo entre prazo externo, prazo da espera e prazo de tarefa aberta (07, tela 7). */
export function prazoCritico(p: Processo): PrazoCritico | undefined {
  const candidatos: PrazoCritico[] = []
  if (p.prazoExterno) candidatos.push({ data: p.prazoExterno.data, rotulo: NATUREZAS_PRAZO[p.prazoExterno.natureza], natureza: p.prazoExterno.natureza })
  if (p.prazoEstado && (ESTADOS_ABERTOS.includes(p.estado) || p.estado === "devolvido")) {
    const pausa = p.estado === "suspenso" || p.estado === "sobrestado"
    candidatos.push({ data: p.prazoEstado, rotulo: pausa ? "Revisão da pausa" : p.estado === "devolvido" ? "Prazo da complementação" : "Fim da espera" })
  }
  if (ESTADOS_ABERTOS.includes(p.estado)) {
    for (const t of p.tarefas) if (t.situacao !== "concluida") candidatos.push({ data: t.prazo, rotulo: `Tarefa: ${t.titulo}` })
  }
  return candidatos.sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0))[0]
}

function prazosExternoOuEstado(p: Processo) {
  return [p.prazoExterno?.data, p.prazoEstado].filter((d): d is string => Boolean(d))
}

// ---------------------------------------------------------------- Filtros rápidos usados pelo painel (?filtro=)

export const FILTROS_RAPIDOS = {
  parados: {
    rotulo: "Parados além do limite (D11)",
    teste: (p: Processo) => ["alerta", "escalonado"].includes(situacaoInatividade(p).situacao),
  },
  vencidos: {
    rotulo: "Prazo externo ou da espera vencido",
    teste: (p: Processo) => ESTADOS_ABERTOS.includes(p.estado) && prazosExternoOuEstado(p).some((d) => d < HOJE),
  },
  "a-vencer": {
    rotulo: "Prazo externo ou da espera em até 7 dias",
    teste: (p: Processo) =>
      ESTADOS_ABERTOS.includes(p.estado) &&
      prazosExternoOuEstado(p).some((d) => {
        const n = diasCorridosEntre(HOJE, d)
        return n >= 0 && n <= 7
      }),
  },
  criticos: {
    rotulo: "Prioridade crítica",
    teste: (p: Processo) => ESTADOS_ABERTOS.includes(p.estado) && p.prioridade === "critica",
  },
  "aguardando-homologacao": {
    rotulo: "Prioridade aguardando homologação do CPOF",
    teste: (p: Processo) => p.situacaoPrioridade === "aguardando_homologacao",
  },
  "espera-externa": {
    rotulo: "Em espera externa (unidade ou órgão)",
    teste: (p: Processo) => ESTADOS_ESPERA_EXTERNA.includes(p.estado),
  },
} as const
export type FiltroRapido = keyof typeof FILTROS_RAPIDOS
export const ehFiltroRapido = (v: string | null): v is FiltroRapido => Boolean(v && v in FILTROS_RAPIDOS)

export const ROTULOS_INATIVIDADE = {
  em_dia: "Em dia",
  alerta: "Em alerta",
  escalonado: "Escalonado à Chefia",
  nao_se_aplica: "Não se aplica",
} as const

// ---------------------------------------------------------------- Linguagem simples para o demandante (D05, VAL-22)

export function situacaoSimples(p: Processo): { titulo: string; detalhe?: string; tom: "info" | "alerta" | "sucesso" | "neutro" } {
  const ext = estendido(p)
  const prazo = p.prazoEstado ? ` até ${formatarData(p.prazoEstado)}` : ""
  switch (p.estado) {
    case "rascunho":
      return { titulo: "Rascunho, ainda não enviado", detalhe: "Continue o preenchimento e envie para receber o protocolo.", tom: "neutro" }
    case "enviado":
      return { titulo: "Recebida pela DPE", detalhe: "Aguardando a conferência inicial (etapa 1 de 3 da triagem).", tom: "info" }
    case "em_triagem":
      return { titulo: `Em análise pela DPE · etapa ${p.nivelTriagem ?? 1} de 3`, detalhe: "A triagem confere os dados, a competência e decide a aceitação.", tom: "info" }
    case "devolvido":
      return { titulo: `A DPE pediu complementação${prazo}`, detalhe: p.motivoEstado, tom: "alerta" }
    case "ativo":
      return { titulo: `Em execução pela DPE · ${nomeFase(p.faseAtual)}`, tom: "sucesso" }
    case "aguardando_demandante":
      return { titulo: `Aguardando a sua unidade${prazo}`, detalhe: p.motivoEstado, tom: "alerta" }
    case "aguardando_interno":
      return { titulo: `Aguardando providência interna da PMRO${prazo}`, tom: "info" }
    case "aguardando_externo":
      return { titulo: `Aguardando outro órgão ou setor${prazo}`, tom: "info" }
    case "suspenso":
    case "sobrestado":
      return { titulo: `Trabalho pausado pela DPE${p.prazoEstado ? ` · revisão em ${formatarData(p.prazoEstado)}` : ""}`, tom: "neutro" }
    case "cancelado":
      return ext.resultado === "NAO_ACEITA" || p.motivoEstado?.startsWith("Não aceita")
        ? { titulo: "Não aceita pela DPE", detalhe: p.motivoEstado?.replace(/^Não aceita:\s*/, ""), tom: "neutro" }
        : ext.resultado === "DESISTENCIA"
          ? { titulo: "Cancelada por desistência da unidade", detalhe: p.motivoEstado, tom: "neutro" }
          : { titulo: "Cancelada", detalhe: p.motivoEstado, tom: "neutro" }
    case "encerrado":
      return { titulo: "Concluída pela DPE", tom: "sucesso" }
    case "arquivado":
      return { titulo: "Concluída e arquivada", tom: "neutro" }
  }
}

export const ehNaoAceita = (p: Processo) =>
  p.estado === "cancelado" && (estendido(p).resultado === "NAO_ACEITA" || Boolean(p.motivoEstado?.startsWith("Não aceita")))

// ---------------------------------------------------------------- Documentos (D16 a D19)

export const TIPOS_DOCUMENTO: Record<string, string> = {
  "Ofício de solicitação": "OFICIO",
  "Relatório fotográfico": "REL-FOT",
  "Documentos do imóvel": "DOC-IMOVEL",
  "Documento de formalização da demanda (DFD)": "DFD",
  "Projeto arquitetônico": "PROJ-ARQ",
  "Projeto estrutural": "PROJ-EST",
  "Memorial descritivo": "MEM-DESC",
  "Planilha orçamentária": "PLAN-ORC",
  "ART de projeto": "ART",
  "Laudo técnico": "LAUDO",
  "Parecer técnico": "PARECER",
  "Outro documento": "DOC",
}

export const MARCA_PROTOCOLO_PENDENTE = "(protocolo gerado no envio)"

export function extensao(nome: string) {
  const i = nome.lastIndexOf(".")
  return i >= 0 ? nome.slice(i + 1).toLowerCase() : ""
}

/** Nome padronizado `TIPO_NUMERO_REVNN_AAAA-MM-DD.ext` (D16, RF-046). */
export function nomePadronizado(tipo: string, identificador: string, revisao: number, data: string, nomeOriginal: string) {
  const sigla = TIPOS_DOCUMENTO[tipo] ?? "DOC"
  const ext = extensao(nomeOriginal) || "pdf"
  return `${sigla}_${identificador}_REV${String(revisao).padStart(2, "0")}_${data}.${ext}`
}

/** Depois da aceitação, exibe o número DPE no lugar do protocolo sem alterar o arquivo guardado (D16). */
export function nomeExibido(doc: Documento, processo?: Processo) {
  if (processo?.numero && processo.protocolo && doc.nomePadrao.includes(processo.protocolo)) {
    return doc.nomePadrao.replace(processo.protocolo, processo.numero)
  }
  return doc.nomePadrao
}

export type ClasseArquivo = "documento" | "imagem" | "cad" | "bim" | "video" | "texto" | "executavel"

const EXTENSOES: Record<ClasseArquivo, string[]> = {
  documento: ["pdf", "doc", "docx", "xls", "xlsx", "ods", "odt", "csv", "ppt", "pptx"],
  imagem: ["jpg", "jpeg", "png", "webp", "gif", "tif", "tiff", "heic"],
  cad: ["dwg", "dxf", "dgn", "kml", "kmz", "shp", "geojson"],
  bim: ["ifc", "rvt", "rfa", "nwd", "skp", "obj", "fbx"],
  video: ["mp4", "mov", "avi", "mkv", "zip", "rar", "7z"],
  texto: ["xml", "json", "txt"],
  executavel: ["exe", "bat", "cmd", "msi", "sh", "com", "scr", "ps1", "jar", "apk"],
}

export const ROTULOS_CLASSE: Record<ClasseArquivo, string> = {
  documento: "documentos, PDF e planilhas",
  imagem: "imagens",
  cad: "CAD e georreferenciados",
  bim: "BIM e 3D",
  video: "vídeos e compactados",
  texto: "XML, JSON e TXT",
  executavel: "arquivos executáveis",
}

export function classeDoArquivo(nome: string): ClasseArquivo {
  const ext = extensao(nome)
  for (const [classe, lista] of Object.entries(EXTENSOES) as [ClasseArquivo, string[]][]) {
    if (lista.includes(ext)) return classe
  }
  return "documento"
}

export const ehPreVisualizavel = (nome: string) => ["pdf", "jpg", "jpeg", "png", "webp", "gif"].includes(extensao(nome))
export const ehCadBim = (nome: string) => ["cad", "bim"].includes(classeDoArquivo(nome))

export interface LimitesArquivo {
  porClasse: Record<Exclude<ClasseArquivo, "executavel">, number>
  loteArquivos: number
  loteMb: number
}

/** Limites de D17. Valores com parâmetro cadastrado vêm da tabela de parâmetros (D12); os demais, do valor inicial de D17. */
export function limitesArquivo(parametros: Parametro[]): LimitesArquivo {
  const num = (chave: string, padrao: number) => {
    const v = parametros.find((x) => x.chave === chave)?.valor
    const n = v ? Number(v.replace(",", ".").match(/[\d.]+/)?.[0]) : NaN
    return Number.isFinite(n) ? n : padrao
  }
  const lote = parametros.find((x) => x.chave === "arq.lote")?.valor ?? "20 arquivos / 2 GB"
  const loteArquivos = Number(lote.match(/(\d+)\s*arquivos/)?.[1] ?? 20)
  const gb = lote.match(/([\d.,]+)\s*GB/)
  const mb = lote.match(/([\d.,]+)\s*MB/)
  const loteMb = gb ? Number(gb[1].replace(",", ".")) * 1024 : mb ? Number(mb[1].replace(",", ".")) : 2048
  return {
    porClasse: {
      documento: num("arq.documento", 50),
      imagem: num("arq.imagem", 25),
      cad: num("arq.cad", 200),
      bim: num("arq.bim", 500),
      video: num("arq.video", 1024),
      texto: num("arq.texto", 25),
    },
    loteArquivos,
    loteMb,
  }
}

export function formatarTamanho(mb: number) {
  if (mb >= 1024) return `${(mb / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} GB`
  if (mb < 1) return `${Math.max(1, Math.round(mb * 1024)).toLocaleString("pt-BR")} KB`
  return `${mb.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB`
}

/** Valida o lote inteiro: se um arquivo excede, nenhum é aceito (RF-046A). */
export function validarLote(arquivos: { nome: string; tamanhoMb: number }[], limites: LimitesArquivo): string[] {
  const erros: string[] = []
  if (arquivos.length > limites.loteArquivos) {
    erros.push(`O lote tem ${arquivos.length} arquivos; o limite por envio é ${limites.loteArquivos} arquivos.`)
  }
  const total = arquivos.reduce((s, a) => s + a.tamanhoMb, 0)
  if (total > limites.loteMb) {
    erros.push(`O lote soma ${formatarTamanho(total)}; o limite por envio é ${formatarTamanho(limites.loteMb)}.`)
  }
  for (const a of arquivos) {
    const classe = classeDoArquivo(a.nome)
    if (classe === "executavel") {
      erros.push(`"${a.nome}" é um arquivo executável, que não é aceito (M06).`)
      continue
    }
    const limite = limites.porClasse[classe]
    if (a.tamanhoMb > limite) {
      erros.push(`"${a.nome}" tem ${formatarTamanho(a.tamanhoMb)}; o limite para ${ROTULOS_CLASSE[classe]} é ${formatarTamanho(limite)}.`)
    }
  }
  return erros
}

/** Documentos mínimos por tipo (08 V-22, lista inicial editável). */
export function documentosMinimos(tipo: TipoDemanda): { tipo: string; obrigatorio: boolean }[] {
  const fotoObrigatoria = ["vistoria", "reforma", "ampliacao", "manutencao"].includes(tipo)
  return [
    { tipo: "Ofício de solicitação", obrigatorio: true },
    { tipo: "Relatório fotográfico", obrigatorio: fotoObrigatoria },
    { tipo: "Documentos do imóvel", obrigatorio: false },
    { tipo: "Documento de formalização da demanda (DFD)", obrigatorio: false },
  ]
}

// ---------------------------------------------------------------- Níveis de acesso (D26)

export function niveisPermitidos(atual: NivelAcesso, perfil: Perfil, rp: boolean): NivelAcesso[] {
  const todos: NivelAcesso[] = [1, 2, 3, 4, 5]
  if (ehChefia(perfil)) return todos.filter((n) => n !== atual && (perfil === "CHE" || n <= 4 || atual === 5))
  if (rp) return todos.filter((n) => n > atual && n <= 3)
  return []
}

// ---------------------------------------------------------------- Exportação e download simulados

export function baixarArquivo(nome: string, conteudo: string, tipo = "text/plain;charset=utf-8") {
  const blob = new Blob([conteudo], { type: tipo })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = nome
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function gerarCsv(linhas: (string | number | undefined)[][]) {
  const celula = (v: string | number | undefined) => {
    const s = v === undefined ? "" : String(v)
    return /[";\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
  }
  // BOM para o Excel reconhecer UTF-8; separador ponto e vírgula (padrão pt-BR).
  return `\uFEFF${linhas.map((l) => l.map(celula).join(";")).join("\r\n")}`
}

export function textoPrazo(data?: string) {
  return descreverPrazo(data).texto
}

export const ESTADOS_SOLICITACAO: Estado[] = ["rascunho", "enviado", "em_triagem", "devolvido"]
