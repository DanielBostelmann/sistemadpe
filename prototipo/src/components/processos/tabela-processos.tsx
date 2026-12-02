"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useMemo, useState } from "react"
import {
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  columnVisibilityFeature,
  functionalUpdate,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnVisibilityState,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table"
import {
  AlarmClock,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  FilePlus2,
  FolderKanban,
  Info,
  LayoutGrid,
  ListFilter,
  RotateCcw,
  Search,
  ShieldQuestion,
  Table2,
  Timer,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { BadgeEstado, BadgeNivelAcesso, BadgePrioridade, BadgeSituacaoPrioridade } from "@/components/dpe/badges"
import { CabecalhoPagina, EstadoVazio, NomeUsuario, Prazo } from "@/components/dpe/comuns"
import { Entrada } from "@/components/dpe/movimento"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import { FLUXOS, nomeFase } from "@/lib/dados/fluxos"
import { podeAcessar } from "@/lib/dominio/navegacao"
import { compararFila, formatarData, situacaoInatividade, type SituacaoInatividade } from "@/lib/dominio/regras"
import { ESTADOS, ORDEM_PRIORIDADE, PRIORIDADES, type Processo } from "@/lib/dominio/tipos"
import { agoraIso, useArmazem } from "@/lib/estado/armazem"
import { FiltroFacetado, type OpcaoFiltro } from "./comuns"
import {
  FILTROS_RAPIDOS,
  ROTULOS_INATIVIDADE,
  baixarArquivo,
  ehFiltroRapido,
  gerarCsv,
  prazoCritico,
  visaoDoProcesso,
  type FiltroRapido,
  type PrazoCritico,
} from "./regras"

interface Linha {
  p: Processo
  unidade: string
  municipio: string
  responsavel: string
  prazo?: PrazoCritico
  inatividade: { situacao: SituacaoInatividade; dias: number }
  oculto: boolean
}

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text, basic: sortFn_basic },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  columnVisibilityFeature,
})
const h = createColumnHelper<typeof features, Linha>()

const ROTULOS_COLUNAS: Record<string, string> = {
  processo: "Processo",
  prioridade: "Prioridade",
  fase: "Fase",
  estado: "Estado",
  prazo: "Prazo crítico",
  responsavel: "Responsável",
  unidade: "Unidade",
  inatividade: "Sem movimentação",
  fluxo: "Fluxo",
  sei: "Número SEI",
  aceitacao: "Aceitação",
}

const COLUNAS = h.columns([
  h.accessor((r) => r.p.numero ?? r.p.protocolo, {
    id: "processo",
    header: "Processo",
    sortFn: "alphanumeric",
    enableHiding: false,
    cell: (c) => {
      const r = c.row.original
      return (
        <div className="min-w-56 whitespace-normal">
          <Link
            href={`/processos/${r.p.id}`}
            className="font-mono text-sm font-semibold text-royal-600 underline-offset-4 hover:underline"
          >
            {r.p.numero ?? r.p.protocolo}
          </Link>
          <p className="line-clamp-2 text-sm text-grafite-800">
            {r.oculto ? <span className="text-grafite-600 italic">Conteúdo oculto para o administrador (08 VAL-05)</span> : r.p.titulo}
          </p>
          {r.p.nivelAcesso > 1 ? (
            <span className="mt-1 inline-block">
              <BadgeNivelAcesso nivel={r.p.nivelAcesso} />
            </span>
          ) : null}
        </div>
      )
    },
  }),
  h.accessor((r) => ORDEM_PRIORIDADE[r.p.prioridade], {
    id: "prioridade",
    header: "Prioridade",
    sortFn: "basic",
    cell: (c) => (
      <div className="flex flex-col items-start gap-1">
        <BadgePrioridade prioridade={c.row.original.p.prioridade} />
        <BadgeSituacaoPrioridade processo={c.row.original.p} />
      </div>
    ),
  }),
  h.accessor((r) => r.p.faseAtual, {
    id: "fase",
    header: "Fase",
    sortFn: "alphanumeric",
    cell: (c) => (
      <div className="min-w-36 whitespace-normal">
        <p className="text-sm font-medium text-grafite-800">{nomeFase(c.row.original.p.faseAtual)}</p>
        <p className="text-xs text-grafite-600">{c.row.original.p.faseAtual}</p>
      </div>
    ),
  }),
  h.accessor((r) => ESTADOS[r.p.estado], {
    id: "estado",
    header: "Estado",
    sortFn: "text",
    cell: (c) => <BadgeEstado estado={c.row.original.p.estado} prazo={c.row.original.p.prazoEstado} />,
  }),
  h.accessor((r) => r.prazo?.data ?? "9999-12-31", {
    id: "prazo",
    header: "Prazo crítico",
    sortFn: "alphanumeric",
    cell: (c) => {
      const pz = c.row.original.prazo
      if (!pz) return <span className="text-sm text-grafite-600">Sem prazo</span>
      return (
        <div className="min-w-40 whitespace-normal">
          <Prazo data={pz.data} />
          <p className="line-clamp-1 text-xs text-grafite-600">{pz.rotulo}</p>
        </div>
      )
    },
  }),
  h.accessor((r) => r.responsavel, {
    id: "responsavel",
    header: "Responsável",
    sortFn: "text",
    cell: (c) => <CelulaResponsavel id={c.row.original.p.responsavelId} />,
  }),
  h.accessor((r) => r.unidade, {
    id: "unidade",
    header: "Unidade",
    sortFn: "text",
    cell: (c) => (
      <div>
        <p className="text-sm text-grafite-800">{c.row.original.unidade}</p>
        <p className="text-xs text-grafite-600">{c.row.original.municipio}</p>
      </div>
    ),
  }),
  h.accessor((r) => r.inatividade.dias, {
    id: "inatividade",
    header: "Sem movimentação",
    sortFn: "basic",
    cell: (c) => <CelulaInatividade linha={c.row.original} />,
  }),
  h.accessor((r) => r.p.fluxo, {
    id: "fluxo",
    header: "Fluxo",
    sortFn: "alphanumeric",
    cell: (c) => (
      <span className="text-sm text-grafite-800">
        {c.row.original.p.fluxo} <span className="text-grafite-600">· {FLUXOS[c.row.original.p.fluxo].nome}</span>
      </span>
    ),
  }),
  h.accessor((r) => r.p.sei ?? "", {
    id: "sei",
    header: "Número SEI",
    sortFn: "alphanumeric",
    cell: (c) => <span className="font-mono text-xs text-grafite-800">{c.row.original.p.sei ?? "—"}</span>,
  }),
  h.accessor((r) => r.p.aceitacao ?? "", {
    id: "aceitacao",
    header: "Aceitação",
    sortFn: "alphanumeric",
    cell: (c) => <span className="text-sm text-grafite-800 tabular">{formatarData(c.row.original.p.aceitacao)}</span>,
  }),
])

const VISIBILIDADE_INICIAL: ColumnVisibilityState = { fluxo: false, sei: false, aceitacao: false }

function CelulaResponsavel({ id }: { id?: string }) {
  const { dados } = useArmazem()
  return <NomeUsuario usuario={dados.usuarios.find((u) => u.id === id)} />
}

function CelulaInatividade({ linha }: { linha: Linha }) {
  const { situacao, dias } = linha.inatividade
  const Icone = situacao === "escalonado" ? AlarmClock : situacao === "alerta" ? Timer : null
  return (
    <div className="flex flex-col">
      <span className="text-sm text-grafite-800 tabular">
        {dias} dia{dias === 1 ? "" : "s"} útei{dias === 1 ? "l" : "s"}
      </span>
      <span
        className={cn(
          "inline-flex items-center gap-1 text-xs",
          situacao === "escalonado" ? "font-semibold text-vermelho-700" : situacao === "alerta" ? "font-semibold text-ouro-700" : "text-grafite-600",
        )}
      >
        {Icone ? <Icone className="size-3" aria-hidden /> : null}
        {ROTULOS_INATIVIDADE[situacao]}
      </span>
    </div>
  )
}

// ---------------------------------------------------------------- URL (07, 2.2): filtros e página; texto livre nunca vai para a URL

const CHAVES_FACETAS = ["prioridade", "fase", "estado", "fluxo", "resp", "unidade", "mov"] as const
type ChaveFaceta = (typeof CHAVES_FACETAS)[number]
const ROTULOS_FACETAS: Record<ChaveFaceta, string> = {
  prioridade: "Prioridade",
  fase: "Fase",
  estado: "Estado",
  fluxo: "Fluxo",
  resp: "Responsável",
  unidade: "Unidade",
  mov: "Tempo sem movimentação",
}

function valorFaceta(chave: ChaveFaceta, l: Linha): string {
  switch (chave) {
    case "prioridade":
      return l.p.prioridade
    case "fase":
      return l.p.faseAtual
    case "estado":
      return l.p.estado
    case "fluxo":
      return l.p.fluxo
    case "resp":
      return l.p.responsavelId ?? "nenhum"
    case "unidade":
      return l.p.unidadeDemandanteId
    case "mov":
      return l.inatividade.situacao
  }
}

export function TabelaProcessos() {
  const { dados, sessao, usuario, registrarAuditoria } = useArmazem()
  const params = useSearchParams()
  const router = useRouter()
  const caminho = usePathname()
  const celular = useIsMobile()
  const [busca, setBusca] = useState("")
  const [ordenacao, setOrdenacao] = useState<SortingState>([])
  const [visibilidade, setVisibilidade] = useState<ColumnVisibilityState>(VISIBILIDADE_INICIAL)
  const [modo, setModo] = useState<"tabela" | "cartoes" | null>(null)
  const modoAtual = modo ?? (celular ? "cartoes" : "tabela")

  const filtro: FiltroRapido | null = ehFiltroRapido(params.get("filtro")) ? (params.get("filtro") as FiltroRapido) : null
  const selecionados = useMemo(() => {
    const r = {} as Record<ChaveFaceta, string[]>
    for (const c of CHAVES_FACETAS) r[c] = params.get(c)?.split(",").filter(Boolean) ?? []
    return r
  }, [params])
  const tamanhoPagina = [10, 25, 50].includes(Number(params.get("itens"))) ? Number(params.get("itens")) : 25
  const paginaUrl = Math.max(0, Number(params.get("pagina") ?? 1) - 1 || 0)

  function navegar(mudar: (q: URLSearchParams) => void) {
    const q = new URLSearchParams(params.toString())
    mudar(q)
    const s = q.toString()
    router.replace(s ? `${caminho}?${s}` : caminho, { scroll: false })
  }
  const definirFaceta = (chave: ChaveFaceta, valores: string[]) =>
    navegar((q) => {
      if (valores.length) q.set(chave, valores.join(","))
      else q.delete(chave)
      q.delete("pagina")
    })
  const limparTudo = () =>
    navegar((q) => {
      for (const c of CHAVES_FACETAS) q.delete(c)
      q.delete("filtro")
      q.delete("pagina")
    })

  const administrador = sessao.perfil === "ADM"

  // Somente processos aceitos (com número DPE, D04) que o perfil pode ver (04, 1.5).
  const base = useMemo<Linha[]>(() => {
    const porUnidade = new Map(dados.unidades.map((u) => [u.id, u]))
    const porUsuario = new Map(dados.usuarios.map((u) => [u.id, u]))
    return dados.processos
      .filter((p) => p.numero)
      .filter((p) => {
        const v = visaoDoProcesso(p, sessao.perfil, usuario)
        return v === "completa" || v === "auditor" || v === "metadados"
      })
      .sort(compararFila)
      .map((p) => {
        const u = porUnidade.get(p.unidadeDemandanteId)
        const r = porUsuario.get(p.responsavelId ?? "")
        return {
          p,
          unidade: u?.sigla ?? "—",
          municipio: p.municipio,
          responsavel: r ? r.nome : "Não designado",
          prazo: prazoCritico(p),
          inatividade: situacaoInatividade(p),
          oculto: administrador,
        }
      })
  }, [dados.processos, dados.unidades, dados.usuarios, sessao.perfil, usuario, administrador])

  const aposRapidoEBusca = useMemo(() => {
    const termo = busca
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
    return base.filter((l) => {
      if (filtro && !FILTROS_RAPIDOS[filtro].teste(l.p)) return false
      if (!termo) return true
      const alvo = `${l.p.numero} ${l.p.protocolo} ${l.p.sei ?? ""} ${administrador ? "" : l.p.titulo} ${l.unidade} ${l.municipio}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
      return alvo.includes(termo)
    })
  }, [base, filtro, busca, administrador])

  const filtradas = useMemo(
    () =>
      aposRapidoEBusca.filter((l) =>
        CHAVES_FACETAS.every((c) => selecionados[c].length === 0 || selecionados[c].includes(valorFaceta(c, l))),
      ),
    [aposRapidoEBusca, selecionados],
  )

  const opcoes = useMemo(() => {
    const contar = (chave: ChaveFaceta, rotulo: (v: string) => string, ordem?: (a: string, b: string) => number) => {
      const mapa = new Map<string, number>()
      for (const l of aposRapidoEBusca) mapa.set(valorFaceta(chave, l), (mapa.get(valorFaceta(chave, l)) ?? 0) + 1)
      for (const v of selecionados[chave]) if (!mapa.has(v)) mapa.set(v, 0)
      return [...mapa.entries()]
        .map(([valor, contagem]): OpcaoFiltro => ({ valor, rotulo: rotulo(valor), contagem }))
        .sort((a, b) => (ordem ? ordem(a.valor, b.valor) : a.rotulo.localeCompare(b.rotulo, "pt-BR")))
    }
    return {
      prioridade: contar("prioridade", (v) => PRIORIDADES[v as keyof typeof PRIORIDADES] ?? v, (a, b) => ORDEM_PRIORIDADE[a as keyof typeof ORDEM_PRIORIDADE] - ORDEM_PRIORIDADE[b as keyof typeof ORDEM_PRIORIDADE]),
      fase: contar("fase", (v) => `${v} · ${nomeFase(v)}`, (a, b) => a.localeCompare(b)),
      estado: contar("estado", (v) => ESTADOS[v as keyof typeof ESTADOS] ?? v),
      fluxo: contar("fluxo", (v) => `${v} · ${FLUXOS[v as keyof typeof FLUXOS]?.nome ?? v}`, (a, b) => a.localeCompare(b)),
      resp: contar("resp", (v) => {
        const u = dados.usuarios.find((x) => x.id === v)
        return u ? `${u.posto} ${u.nome}` : "Não designado"
      }),
      unidade: contar("unidade", (v) => dados.unidades.find((x) => x.id === v)?.sigla ?? v),
      mov: contar("mov", (v) => ROTULOS_INATIVIDADE[v as SituacaoInatividade] ?? v, (a, b) =>
        ["escalonado", "alerta", "em_dia", "nao_se_aplica"].indexOf(a) - ["escalonado", "alerta", "em_dia", "nao_se_aplica"].indexOf(b),
      ),
    } satisfies Record<ChaveFaceta, OpcaoFiltro[]>
  }, [aposRapidoEBusca, selecionados, dados.usuarios, dados.unidades])

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / tamanhoPagina))
  const paginacao: PaginationState = { pageIndex: Math.min(paginaUrl, totalPaginas - 1), pageSize: tamanhoPagina }

  const tabela = useTable({
    features,
    columns: COLUNAS,
    data: filtradas,
    getRowId: (l) => l.p.id,
    autoResetPageIndex: false,
    state: { sorting: ordenacao, pagination: paginacao, columnVisibility: visibilidade },
    onSortingChange: setOrdenacao,
    onColumnVisibilityChange: setVisibilidade,
    onPaginationChange: (u) => {
      const novo = functionalUpdate(u, paginacao)
      navegar((q) => {
        if (novo.pageIndex > 0) q.set("pagina", String(novo.pageIndex + 1))
        else q.delete("pagina")
        if (novo.pageSize !== 25) q.set("itens", String(novo.pageSize))
        else q.delete("itens")
      })
    },
  })

  const linhasPagina = tabela.getRowModel().rows
  const inicio = filtradas.length ? paginacao.pageIndex * paginacao.pageSize + 1 : 0
  const fim = Math.min(filtradas.length, (paginacao.pageIndex + 1) * paginacao.pageSize)

  const chipsAtivos = CHAVES_FACETAS.flatMap((c) =>
    selecionados[c].map((v) => ({
      chave: c,
      valor: v,
      rotulo: `${ROTULOS_FACETAS[c]}: ${opcoes[c].find((o) => o.valor === v)?.rotulo ?? v}`,
    })),
  )
  const temFiltros = chipsAtivos.length > 0 || Boolean(filtro) || Boolean(busca.trim())

  const contadores = useMemo(
    () => ({
      parados: base.filter((l) => FILTROS_RAPIDOS.parados.teste(l.p)).length,
      vencidos: base.filter((l) => FILTROS_RAPIDOS.vencidos.teste(l.p)).length,
      "a-vencer": base.filter((l) => FILTROS_RAPIDOS["a-vencer"].teste(l.p)).length,
      "aguardando-homologacao": base.filter((l) => FILTROS_RAPIDOS["aguardando-homologacao"].teste(l.p)).length,
    }),
    [base],
  )

  function exportarCsv() {
    const colunas = tabela.getAllLeafColumns().filter((c) => c.getIsVisible())
    const valor = (id: string, l: Linha): string => {
      switch (id) {
        case "processo":
          return `${l.p.numero} · ${administrador ? "(conteúdo oculto)" : l.p.titulo}`
        case "prioridade":
          return `${PRIORIDADES[l.p.prioridade]}${l.p.situacaoPrioridade !== "homologada" ? ` (${l.p.situacaoPrioridade.replaceAll("_", " ")})` : ""}`
        case "fase":
          return `${l.p.faseAtual} ${nomeFase(l.p.faseAtual)}`
        case "estado":
          return `${ESTADOS[l.p.estado]}${l.p.prazoEstado ? ` até ${formatarData(l.p.prazoEstado)}` : ""}`
        case "prazo":
          return l.prazo ? `${formatarData(l.prazo.data)} · ${l.prazo.rotulo}` : "Sem prazo"
        case "responsavel":
          return l.responsavel
        case "unidade":
          return `${l.unidade} · ${l.municipio}`
        case "inatividade":
          return `${l.inatividade.dias} dias úteis · ${ROTULOS_INATIVIDADE[l.inatividade.situacao]}`
        case "fluxo":
          return `${l.p.fluxo} ${FLUXOS[l.p.fluxo].nome}`
        case "sei":
          return l.p.sei ?? ""
        case "aceitacao":
          return formatarData(l.p.aceitacao)
        default:
          return ""
      }
    }
    const descricaoFiltros = [filtro ? FILTROS_RAPIDOS[filtro].rotulo : null, ...chipsAtivos.map((c) => c.rotulo), busca.trim() ? "pesquisa por texto" : null]
      .filter(Boolean)
      .join(" | ")
    const csv = gerarCsv([
      ["Plataforma DPE · PMRO · protótipo com dados fictícios"],
      ["Emitido por", `${usuario.posto} ${usuario.nome} (${sessao.perfil})`],
      ["Emitido em", agoraIso().replace("T", " ")],
      ["Filtros", descricaoFiltros || "Nenhum"],
      [],
      colunas.map((c) => ROTULOS_COLUNAS[c.id] ?? c.id),
      ...filtradas.map((l) => colunas.map((c) => valor(c.id, l))),
    ])
    baixarArquivo(`processos-dpe-${agoraIso().slice(0, 10)}.csv`, csv, "text/csv;charset=utf-8")
    registrarAuditoria("processos.exportar", "Lista de processos", `CSV com ${filtradas.length} processos · filtros: ${descricaoFiltros || "nenhum"}`)
  }

  const ordenadoPor = ordenacao[0]
  const podeNova = podeAcessar(sessao.perfil, "/solicitacoes/nova")

  const facetas = (
    <>
      {CHAVES_FACETAS.map((c) => (
        <FiltroFacetado
          key={c}
          titulo={ROTULOS_FACETAS[c]}
          opcoes={opcoes[c]}
          selecionados={selecionados[c]}
          onChange={(v) => definirFaceta(c, v)}
        />
      ))}
    </>
  )

  return (
    <div className="space-y-5">
      <CabecalhoPagina
        faixa
        titulo="Processos"
        descricao={
          sessao.perfil === "AUD"
            ? "Consulta em modo leitura dos processos DPE no escopo da auditoria."
            : "Todos os processos aceitos pela triagem, na ordem da fila definida pela DPE (D14)."
        }
        trilha={[{ rotulo: "Início", href: "/inicio" }, { rotulo: "Processos" }]}
        acoes={
          podeNova ? (
            <Button asChild className="bg-ouro-500 text-marinho-900 hover:bg-ouro-500/90">
              <Link href="/solicitacoes/nova">
                <FilePlus2 aria-hidden /> Nova solicitação
              </Link>
            </Button>
          ) : null
        }
      >
        <div className="mt-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {(
            [
              ["parados", "Parados além do limite", Timer],
              ["vencidos", "Prazos vencidos", AlarmClock],
              ["a-vencer", "Prazos em até 7 dias", Info],
              ["aguardando-homologacao", "Aguardando homologação", ShieldQuestion],
            ] as const
          ).map(([chave, rotulo, Icone]) => (
            <Link
              key={chave}
              href={`/processos?filtro=${chave}`}
              scroll={false}
              aria-current={filtro === chave ? "true" : undefined}
              className={cn(
                "vidro card-interativo flex items-center gap-3 rounded-xl px-3.5 py-3 text-left",
                filtro === chave && "ring-2 ring-ouro-500",
              )}
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/10 text-ouro-500">
                <Icone className="size-4.5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-2xl leading-7 font-semibold text-white tabular">{contadores[chave]}</span>
                <span className="block truncate text-xs text-celeste-200">{rotulo}</span>
              </span>
            </Link>
          ))}
        </div>
      </CabecalhoPagina>

      <section aria-labelledby="titulo-filtros" className="elev-1 space-y-3 rounded-xl bg-white p-4">
        <h2 id="titulo-filtros" className="sr-only">
          Pesquisa e filtros
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <InputGroup className="max-w-md min-w-60 flex-1">
            <InputGroupAddon>
              <Search aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value)
                if (paginaUrl) navegar((q) => q.delete("pagina"))
              }}
              placeholder="Pesquisar nº DPE, SEI, título ou unidade"
              aria-label="Pesquisar processos por número DPE, número SEI, título ou unidade"
            />
          </InputGroup>
          <div className="hidden flex-wrap items-center gap-2 md:flex">{facetas}</div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="md:hidden">
                <ListFilter aria-hidden /> Filtros
                {chipsAtivos.length ? <span className="rounded bg-royal-600 px-1.5 text-[0.7rem] text-white">{chipsAtivos.length}</span> : null}
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="max-h-[80vh] overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Filtros</SheetTitle>
                <SheetDescription>Combine os filtros. O resultado atualiza na hora.</SheetDescription>
              </SheetHeader>
              <div className="flex flex-wrap gap-2 px-4 pb-6">{facetas}</div>
            </SheetContent>
          </Sheet>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Columns3 aria-hidden /> Colunas
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Colunas visíveis</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {tabela
                  .getAllLeafColumns()
                  .filter((c) => c.getCanHide())
                  .map((c) => (
                    <DropdownMenuCheckboxItem
                      key={c.id}
                      checked={c.getIsVisible()}
                      onCheckedChange={(v) => c.toggleVisibility(Boolean(v))}
                      onSelect={(e) => e.preventDefault()}
                    >
                      {ROTULOS_COLUNAS[c.id]}
                    </DropdownMenuCheckboxItem>
                  ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setVisibilidade(VISIBILIDADE_INICIAL)}>Restaurar colunas padrão</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Download aria-hidden /> Exportar
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72">
                <DropdownMenuLabel>Exportar a lista filtrada</DropdownMenuLabel>
                <DropdownMenuItem onSelect={exportarCsv} disabled={!filtradas.length}>
                  CSV · {filtradas.length} processo{filtradas.length === 1 ? "" : "s"} · colunas visíveis
                </DropdownMenuItem>
                <p className="px-2 pb-2 text-xs text-grafite-600">Usa os mesmos filtros e permissões e identifica emissor e data (M14).</p>
              </DropdownMenuContent>
            </DropdownMenu>
            <ToggleGroup
              type="single"
              value={modoAtual}
              onValueChange={(v) => v && setModo(v as "tabela" | "cartoes")}
              variant="outline"
              size="sm"
              aria-label="Forma de exibição"
              className="md:hidden"
            >
              <ToggleGroupItem value="tabela" aria-label="Exibir como tabela">
                <Table2 aria-hidden />
              </ToggleGroupItem>
              <ToggleGroupItem value="cartoes" aria-label="Exibir como cartões">
                <LayoutGrid aria-hidden />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>

        {filtro || chipsAtivos.length ? (
          <div className="flex flex-wrap items-center gap-2" aria-label="Filtros ativos" role="group">
            <span className="text-sm text-grafite-600">Filtros ativos:</span>
            {filtro ? (
              <button
                type="button"
                onClick={() => navegar((q) => (q.delete("filtro"), q.delete("pagina")))}
                className="inline-flex items-center gap-1 rounded-full bg-marinho-800 px-2.5 py-1 text-xs font-semibold text-white hover:bg-marinho-700"
                aria-label={`Remover filtro do painel: ${FILTROS_RAPIDOS[filtro].rotulo}`}
              >
                Painel: {FILTROS_RAPIDOS[filtro].rotulo} <X className="size-3.5" aria-hidden />
              </button>
            ) : null}
            {chipsAtivos.map((c) => (
              <button
                key={`${c.chave}-${c.valor}`}
                type="button"
                onClick={() => definirFaceta(c.chave, selecionados[c.chave].filter((v) => v !== c.valor))}
                className="inline-flex items-center gap-1 rounded-full bg-celeste-200 px-2.5 py-1 text-xs font-semibold text-marinho-900 hover:bg-celeste-200/70"
                aria-label={`Remover filtro ${c.rotulo}`}
              >
                {c.rotulo} <X className="size-3.5" aria-hidden />
              </button>
            ))}
            <Button variant="link" size="sm" onClick={limparTudo} className="h-auto px-1">
              Limpar tudo
            </Button>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2 border-t border-prata-100 pt-3 text-sm text-grafite-600">
          {ordenadoPor ? (
            <>
              <span>
                Ordenado por: <strong className="text-grafite-800">{ROTULOS_COLUNAS[ordenadoPor.id]}</strong> ({ordenadoPor.desc ? "decrescente" : "crescente"})
              </span>
              <Button variant="outline" size="xs" onClick={() => setOrdenacao([])}>
                <RotateCcw aria-hidden /> Restaurar ordem padrão
              </Button>
            </>
          ) : (
            <span>
              Ordenado por: <strong className="text-grafite-800">prioridade homologada › prazo externo mais próximo › data de aceitação</strong>
            </span>
          )}
          <Popover>
            <PopoverTrigger className="grid size-7 place-items-center rounded-md text-grafite-600 hover:bg-prata-100" aria-label="Ajuda sobre a ordem da fila">
              <Info className="size-4" aria-hidden />
            </PopoverTrigger>
            <PopoverContent className="w-80 text-sm">
              <p className="font-semibold text-grafite-800">Ordem padrão da fila (D14, RF-021D)</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-grafite-600">
                <li>Prioridade homologada (crítica, alta, média, baixa).</li>
                <li>Prazo externo mais próximo; sem prazo externo fica depois, na mesma prioridade.</li>
                <li>Data de aceitação, do mais antigo ao mais recente. Empate pelo número DPE.</li>
              </ol>
              <p className="mt-2 text-grafite-600">Esta ordem serve para exibição. A Chefia pode distribuir o trabalho de outra forma.</p>
            </PopoverContent>
          </Popover>
          <p className="ml-auto font-medium text-grafite-800" aria-live="polite" role="status">
            {filtradas.length} processo{filtradas.length === 1 ? "" : "s"} encontrado{filtradas.length === 1 ? "" : "s"}
          </p>
        </div>
      </section>

      {filtradas.length === 0 ? (
        temFiltros ? (
          <EstadoVazio
            icone={ListFilter}
            titulo="Nenhum resultado para estes filtros"
            descricao="Remova um filtro ou mude o termo da pesquisa."
            acao={
              <Button
                variant="outline"
                onClick={() => {
                  setBusca("")
                  limparTudo()
                }}
              >
                Limpar filtros
              </Button>
            }
          />
        ) : (
          <EstadoVazio
            icone={FolderKanban}
            titulo="Nenhum processo ainda"
            descricao="Quando a triagem aceitar uma demanda, ela aparece aqui com o número DPE."
          />
        )
      ) : modoAtual === "cartoes" ? (
        <ul className="grid gap-3 sm:grid-cols-2" aria-label="Processos">
          {linhasPagina.map((row, i) => {
            const l = row.original
            return (
              <li key={row.id}>
                <Entrada indice={i} className="card-interativo elev-1 flex h-full flex-col gap-2 rounded-xl bg-white p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/processos/${l.p.id}`} className="font-mono text-sm font-semibold text-royal-600 underline-offset-4 hover:underline">
                      {l.p.numero}
                    </Link>
                    <BadgePrioridade prioridade={l.p.prioridade} />
                  </div>
                  <p className="text-sm font-medium text-grafite-800">{l.oculto ? "Conteúdo oculto (08 VAL-05)" : l.p.titulo}</p>
                  <p className="text-sm text-grafite-600">
                    {nomeFase(l.p.faseAtual)} · {l.unidade}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <BadgeEstado estado={l.p.estado} prazo={l.p.prazoEstado} />
                    <BadgeSituacaoPrioridade processo={l.p} />
                  </div>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-prata-100 pt-2">
                    {l.prazo ? <Prazo data={l.prazo.data} className="text-xs" /> : <span className="text-xs text-grafite-600">Sem prazo</span>}
                    <CelulaResponsavel id={l.p.responsavelId} />
                  </div>
                </Entrada>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="overflow-hidden rounded-xl border border-prata-300 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">
                Lista de processos DPE. {filtradas.length} resultados, página {paginacao.pageIndex + 1} de {totalPaginas}.{" "}
                {ordenadoPor ? `Ordenada por ${ROTULOS_COLUNAS[ordenadoPor.id]}.` : "Ordem padrão da fila (D14)."}
              </caption>
              <thead className="bg-prata-100">
                {tabela.getHeaderGroups().map((g) => (
                  <tr key={g.id}>
                    {g.headers.map((hd) => {
                      const ordem = hd.column.getIsSorted()
                      const Icone = ordem === "asc" ? ArrowUp : ordem === "desc" ? ArrowDown : ArrowUpDown
                      return (
                        <th
                          key={hd.id}
                          scope="col"
                          aria-sort={ordem === "asc" ? "ascending" : ordem === "desc" ? "descending" : undefined}
                          className="h-11 px-3 text-left align-middle text-sm font-semibold whitespace-nowrap text-grafite-800"
                        >
                          {hd.column.getCanSort() ? (
                            <button
                              type="button"
                              onClick={hd.column.getToggleSortingHandler()}
                              className="inline-flex items-center gap-1 rounded px-1 py-0.5 hover:bg-white"
                            >
                              <tabela.FlexRender header={hd} />
                              <Icone className={cn("size-3.5", ordem ? "text-royal-600" : "text-grafite-600")} aria-hidden />
                              <span className="sr-only">
                                {ordem ? `, ordenado ${ordem === "asc" ? "crescente" : "decrescente"}` : ", clique para ordenar"}
                              </span>
                            </button>
                          ) : (
                            <tabela.FlexRender header={hd} />
                          )}
                        </th>
                      )
                    })}
                  </tr>
                ))}
              </thead>
              <tbody>
                {linhasPagina.map((row) => (
                  <tr key={row.id} className="border-t border-prata-300 align-top transition-colors hover:bg-prata-100/70">
                    {row.getVisibleCells().map((cell) =>
                      cell.column.id === "processo" ? (
                        <th key={cell.id} scope="row" className="px-3 py-3 text-left font-normal">
                          <tabela.FlexRender cell={cell} />
                        </th>
                      ) : (
                        <td key={cell.id} className="px-3 py-3">
                          <tabela.FlexRender cell={cell} />
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {filtradas.length ? (
        <nav aria-label="Paginação" className="flex flex-wrap items-center justify-between gap-3 text-sm text-grafite-600">
          <p className="tabular">
            Mostrando {inicio}–{fim} de {filtradas.length}
          </p>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon-sm" onClick={() => tabela.previousPage()} disabled={paginacao.pageIndex === 0} aria-label="Página anterior">
              <ChevronLeft aria-hidden />
            </Button>
            {Array.from({ length: totalPaginas }, (_, i) => (
              <Button
                key={i}
                variant={i === paginacao.pageIndex ? "default" : "ghost"}
                size="icon-sm"
                onClick={() => tabela.setPageIndex(i)}
                aria-label={`Página ${i + 1}`}
                aria-current={i === paginacao.pageIndex ? "page" : undefined}
              >
                {i + 1}
              </Button>
            ))}
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => tabela.nextPage()}
              disabled={paginacao.pageIndex >= totalPaginas - 1}
              aria-label="Próxima página"
            >
              <ChevronRight aria-hidden />
            </Button>
          </div>
          <label className="flex items-center gap-2">
            Linhas por página
            <Select value={String(tamanhoPagina)} onValueChange={(v) => tabela.setPageSize(Number(v))}>
              <SelectTrigger size="sm" className="w-20" aria-label="Linhas por página">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[10, 25, 50].map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
        </nav>
      ) : null}
    </div>
  )
}
