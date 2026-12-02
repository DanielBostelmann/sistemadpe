import dagre from "@dagrejs/dagre"
import { DISCIPLINAS, ESTADOS_ABERTOS, PERFIS, type Disciplina, type Processo, type Unidade, type Usuario } from "@/lib/dominio/tipos"

/** Nó genérico do organograma: unidade, setor (agrupador) ou pessoa. */
export interface NoOrg {
  id: string
  paiId?: string
  nivel: number
  tipo: "unidade" | "setor" | "pessoa"
  titulo: string
  subtitulo: string
  rotuloTipo: string
  municipio?: string
  responsavel?: Usuario
  usuario?: Usuario
  unidade?: Unidade
  /** Contagem de processos em andamento que o perfil pode ver; undefined = não exibir. */
  processosAtivos?: number
  etiquetas: string[]
}

export const ROTULO_TIPO_UNIDADE: Record<Unidade["tipo"], string> = {
  comando: "Comando",
  diretoria: "Diretoria",
  batalhao: "Batalhão",
  companhia: "Companhia",
  especializada: "Unidade especializada",
  secao: "Divisão",
}

export const ESTADOS_EM_ANDAMENTO = [...ESTADOS_ABERTOS, "enviado", "em_triagem", "devolvido"] as Processo["estado"][]

export function processosDaUnidade(unidadeId: string, processos: Processo[]) {
  return processos.filter((p) => p.unidadeDemandanteId === unidadeId || p.unidadeBeneficiadaId === unidadeId)
}

/** Árvore de unidades a partir do cadastro (paiId), sem edição paralela (RF-015B). */
export function construirUnidades(
  unidades: Unidade[],
  usuarios: Usuario[],
  processosVisiveis: Processo[] | null,
): NoOrg[] {
  const porId = new Map(unidades.map((u) => [u.id, u]))
  const nivel = (u: Unidade): number => {
    let n = 1
    let atual = u
    const vistos = new Set<string>()
    while (atual.paiId && porId.has(atual.paiId) && !vistos.has(atual.id)) {
      vistos.add(atual.id)
      atual = porId.get(atual.paiId)!
      n++
    }
    return n
  }
  return ordenarEmProfundidade(
    unidades.map((u) => {
      const responsavel = usuarios.find((x) => x.id === u.comandante)
      return {
        id: u.id,
        paiId: u.paiId && porId.has(u.paiId) ? u.paiId : undefined,
        nivel: nivel(u),
        tipo: "unidade" as const,
        titulo: u.sigla,
        subtitulo: u.nome,
        rotuloTipo: ROTULO_TIPO_UNIDADE[u.tipo],
        municipio: u.municipio,
        responsavel,
        unidade: u,
        processosAtivos: processosVisiveis
          ? processosDaUnidade(u.id, processosVisiveis).filter((p) => ESTADOS_EM_ANDAMENTO.includes(p.estado)).length
          : undefined,
        etiquetas: [],
      }
    }),
  )
}

const ORDEM_DISCIPLINAS = Object.keys(DISCIPLINAS) as Disciplina[]

/** Organograma da equipe da DPE: Chefe → Subchefe → núcleos → pessoas (RF-015B). */
export function construirEquipe(usuarios: Usuario[], processosVisiveis: Processo[] | null): NoOrg[] {
  const daDpe = usuarios.filter((u) => u.unidadeId === "dpe" && !u.externo)
  const che = daDpe.find((u) => u.perfis.includes("CHE"))
  const sub = daDpe.find((u) => u.perfis.includes("SUB"))
  const tecnicos = daDpe.filter((u) => u.perfis.includes("TEC"))
  const auxiliares = daDpe.filter((u) => u.perfis.includes("AUX"))
  const adms = daDpe.filter((u) => u.perfis.includes("ADM"))
  const ativos = (id: string) =>
    processosVisiveis
      ? processosVisiveis.filter(
          (p) => ESTADOS_EM_ANDAMENTO.includes(p.estado) && (p.responsavelId === id || p.equipe.some((m) => m.usuarioId === id)),
        ).length
      : undefined

  const pessoa = (u: Usuario, paiId: string | undefined, nivel: number): NoOrg => ({
    id: `p-${u.id}`,
    paiId,
    nivel,
    tipo: "pessoa",
    titulo: `${u.posto} ${u.nome}`,
    subtitulo: u.funcao,
    rotuloTipo: u.perfis.map((p) => PERFIS[p]).join(" · "),
    usuario: u,
    processosAtivos: ativos(u.id),
    etiquetas: [
      ...(u.disciplina ? [DISCIPLINAS[u.disciplina]] : []),
      ...(u.perfis.includes("FIS") && !u.perfis.includes("CHE") ? ["Fiscal de obra"] : []),
    ],
  })
  const setor = (id: string, titulo: string, subtitulo: string, paiId: string, nivel: number, membros: number): NoOrg => ({
    id,
    paiId,
    nivel,
    tipo: "setor",
    titulo,
    subtitulo,
    rotuloTipo: `${membros} ${membros === 1 ? "integrante" : "integrantes"}`,
    etiquetas: [],
  })

  const nos: NoOrg[] = []
  if (!che) return nos
  nos.push(pessoa(che, undefined, 1))
  const raizSub = sub ? `p-${sub.id}` : `p-${che.id}`
  const nSub = sub ? 2 : 1
  if (sub) nos.push(pessoa(sub, `p-${che.id}`, 2))

  nos.push(setor("s-tecnico", "Núcleo técnico", "Engenharia e arquitetura, por disciplina", raizSub, nSub + 1, tecnicos.length))
  for (const d of ORDEM_DISCIPLINAS) {
    const membros = tecnicos.filter((t) => t.disciplina === d)
    if (!membros.length) continue
    nos.push(setor(`s-${d}`, DISCIPLINAS[d], "Equipe da disciplina", "s-tecnico", nSub + 2, membros.length))
    for (const m of membros) nos.push(pessoa(m, `s-${d}`, nSub + 3))
  }
  if (auxiliares.length) {
    nos.push(setor("s-apoio", "Apoio administrativo", "Protocolo, triagem documental e cadastros", raizSub, nSub + 1, auxiliares.length))
    for (const a of auxiliares) nos.push(pessoa(a, "s-apoio", nSub + 2))
  }
  if (adms.length) {
    nos.push(setor("s-adm", "Administração da plataforma", "Contas, acessos, parâmetros e backups", raizSub, nSub + 1, adms.length))
    for (const a of adms) nos.push(pessoa(a, "s-adm", nSub + 2))
  }
  return nos
}

/** Ordena em profundidade (ordem hierárquica para foco por teclado). */
function ordenarEmProfundidade(nos: NoOrg[]): NoOrg[] {
  const filhos = mapaFilhos(nos)
  const saida: NoOrg[] = []
  const visitar = (n: NoOrg) => {
    saida.push(n)
    for (const f of filhos.get(n.id) ?? []) visitar(f)
  }
  for (const r of nos.filter((n) => !n.paiId)) visitar(r)
  return saida
}

export function mapaFilhos(nos: NoOrg[]) {
  const m = new Map<string, NoOrg[]>()
  for (const n of nos) {
    if (!n.paiId) continue
    const lista = m.get(n.paiId) ?? []
    lista.push(n)
    m.set(n.paiId, lista)
  }
  return m
}

export function contarDescendentes(id: string, filhos: Map<string, NoOrg[]>): number {
  return (filhos.get(id) ?? []).reduce((s, f) => s + 1 + contarDescendentes(f.id, filhos), 0)
}

/** Nós visíveis considerando os recolhidos (um nó some se algum ancestral estiver recolhido). */
export function visiveis(nos: NoOrg[], recolhidos: Set<string>) {
  const porId = new Map(nos.map((n) => [n.id, n]))
  return nos.filter((n) => {
    let pai = n.paiId
    while (pai) {
      if (recolhidos.has(pai)) return false
      pai = porId.get(pai)?.paiId
    }
    return true
  })
}

export function ancestrais(id: string, nos: NoOrg[]) {
  const porId = new Map(nos.map((n) => [n.id, n]))
  const lista: string[] = []
  let pai = porId.get(id)?.paiId
  while (pai) {
    lista.push(pai)
    pai = porId.get(pai)?.paiId
  }
  return lista
}

/**
 * Recolhimento inicial (07, Tela 9): recolhe abaixo do nível 2 para o diagrama abrir legível,
 * mantendo aberto o caminho até a DPE. Com até 12 nós, mostra tudo.
 */
export function recolhimentoInicial(nos: NoOrg[]) {
  if (nos.length <= 12) return new Set<string>()
  const filhos = mapaFilhos(nos)
  const porId = new Map(nos.map((n) => [n.id, n]))
  const caminhoDpe = new Set<string>()
  let atual = porId.get("dpe")
  while (atual?.paiId) {
    caminhoDpe.add(atual.paiId)
    atual = porId.get(atual.paiId)
  }
  return new Set(
    nos.filter((n) => n.nivel >= 2 && filhos.has(n.id) && !caminhoDpe.has(n.id)).map((n) => n.id),
  )
}

export const DIMENSOES: Record<NoOrg["tipo"], { largura: number; altura: number }> = {
  unidade: { largura: 252, altura: 138 },
  setor: { largura: 228, altura: 92 },
  pessoa: { largura: 236, altura: 112 },
}

/** Layout automático em árvore, de cima para baixo (dagre, ADR-0001). */
export function calcularLayout(nos: NoOrg[]) {
  const g = new dagre.graphlib.Graph()
  g.setGraph({ rankdir: "TB", nodesep: 28, ranksep: 64, marginx: 16, marginy: 16 })
  g.setDefaultEdgeLabel(() => ({}))
  const ids = new Set(nos.map((n) => n.id))
  for (const n of nos) {
    const d = DIMENSOES[n.tipo]
    g.setNode(n.id, { width: d.largura, height: d.altura })
  }
  for (const n of nos) if (n.paiId && ids.has(n.paiId)) g.setEdge(n.paiId, n.id)
  dagre.layout(g)
  const pos = new Map<string, { x: number; y: number }>()
  for (const n of nos) {
    const p = g.node(n.id) as { x: number; y: number }
    const d = DIMENSOES[n.tipo]
    pos.set(n.id, { x: p.x - d.largura / 2, y: p.y - d.altura / 2 })
  }
  return pos
}
