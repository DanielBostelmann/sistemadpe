"use client"

import "@xyflow/react/dist/style.css"
import {
  Background,
  BackgroundVariant,
  Handle,
  MiniMap,
  Panel,
  Position,
  ReactFlow,
  useReactFlow,
  useViewport,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react"
import { memo, useEffect, useMemo, type KeyboardEvent } from "react"
import { FolderKanban, Maximize, MapPin, Minus, Plus, UserRound, ZoomIn, ZoomOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useSemMovimento } from "@/components/dpe/movimento"
import { cn } from "@/lib/utils"
import { calcularLayout, DIMENSOES, type NoOrg } from "./modelo"

export interface DadosNo extends Record<string, unknown> {
  no: NoOrg
  recolhido: boolean
  ocultos: number
  temFilhos: boolean
  destacado: boolean
  aoAbrir: (id: string) => void
  aoAlternar: (id: string) => void
}
type NoFlow = Node<DadosNo, "org">

/** Estilo por nível (07, Tela 9): 1 marinho-900 com borda ouro; 2 marinho-700; 3+ branco com borda royal. */
export function estiloNivel(nivel: number) {
  if (nivel === 1)
    return {
      cartao: "superficie-marinho bg-gradient-to-br from-marinho-900 to-marinho-800 text-white border-t-4 border-ouro-500",
      secundario: "text-celeste-200",
      chip: "bg-white/10 text-white",
      escuro: true,
    }
  if (nivel === 2)
    return {
      cartao: "superficie-marinho bg-marinho-700 text-white",
      secundario: "text-celeste-200",
      chip: "bg-white/12 text-white",
      escuro: true,
    }
  return {
    cartao: "bg-white text-grafite-800 border-l-4 border-royal-600",
    secundario: "text-grafite-600",
    chip: "bg-prata-100 text-grafite-800",
    escuro: false,
  }
}

export const COR_MINIMAPA = (nivel: number) =>
  nivel === 1 ? "#0a1a33" : nivel === 2 ? "#173a6b" : "#1f4fbf"

function NoCartaoBase({ data }: NodeProps<NoFlow>) {
  const { no, recolhido, ocultos, temFilhos, destacado, aoAbrir, aoAlternar } = data
  const est = estiloNivel(no.nivel)
  const dim = DIMENSOES[no.tipo]

  const teclas = (e: KeyboardEvent<HTMLButtonElement>) => {
    // Espaço expande ou recolhe; Enter abre o detalhe (07, Tela 9, acessibilidade).
    if (e.key === " " && temFilhos) {
      e.preventDefault()
      aoAlternar(no.id)
    }
  }

  return (
    <div
      className="relative motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-2 motion-safe:duration-200"
      style={{ width: dim.largura, height: dim.altura }}
    >
      <Handle type="target" position={Position.Top} isConnectable={false} className="pointer-events-none! opacity-0!" />
      <button
        type="button"
        onClick={() => aoAbrir(no.id)}
        onKeyDown={teclas}
        aria-label={`${no.titulo}, ${no.subtitulo}. Nível ${no.nivel}, ${no.rotuloTipo}.${
          no.processosAtivos !== undefined ? ` ${no.processosAtivos} processos em andamento.` : ""
        } Enter abre o detalhe${temFilhos ? "; espaço expande ou recolhe" : ""}.`}
        className={cn(
          "card-interativo elev-1 nodrag nopan flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-xl px-3.5 py-3 text-left",
          est.cartao,
          destacado && "ring-2 ring-royal-600 ring-offset-2 ring-offset-prata-100",
        )}
      >
        <span className="flex items-center gap-1.5 text-[0.68rem] font-semibold tracking-wide uppercase">
          <span className={cn("rounded px-1.5 py-0.5", est.chip)}>Nível {no.nivel}</span>
          <span className={cn("truncate", est.secundario)}>{no.tipo === "pessoa" ? "Pessoa" : no.rotuloTipo}</span>
        </span>

        {no.tipo === "pessoa" && no.usuario ? (
          <span className="mt-2 flex min-w-0 items-center gap-2.5">
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold",
                est.escuro ? "bg-ouro-500 text-marinho-900" : "bg-marinho-700 text-white",
              )}
              aria-hidden
            >
              {no.usuario.iniciais}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm leading-5 font-semibold">{no.titulo}</span>
              <span className={cn("block truncate text-xs", est.secundario)}>{no.subtitulo}</span>
            </span>
          </span>
        ) : (
          <>
            <span className="mt-1.5 truncate text-[0.95rem] leading-5 font-semibold tracking-tight">{no.titulo}</span>
            <span className={cn("line-clamp-1 text-xs", est.secundario)} title={no.subtitulo}>
              {no.subtitulo}
            </span>
          </>
        )}

        <span className={cn("mt-auto flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs", est.secundario)}>
          {no.municipio ? (
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin className="size-3 shrink-0" aria-hidden />
              <span className="truncate">{no.municipio}</span>
            </span>
          ) : null}
          {no.tipo === "setor" ? <span>{no.rotuloTipo}</span> : null}
          {no.etiquetas.slice(0, 2).map((e) => (
            <span key={e} className={cn("rounded px-1.5 py-px font-medium", est.chip)}>
              {e}
            </span>
          ))}
          {no.processosAtivos !== undefined && no.tipo !== "setor" ? (
            <span className="inline-flex items-center gap-1 font-semibold">
              <FolderKanban className="size-3 shrink-0" aria-hidden />
              {no.processosAtivos} {no.processosAtivos === 1 ? "processo" : "processos"}
            </span>
          ) : null}
        </span>
        {no.tipo === "unidade" ? (
          <span className={cn("mt-1 flex min-w-0 items-center gap-1 text-xs", est.escuro ? "text-white" : "text-grafite-800")}>
            <UserRound className="size-3 shrink-0" aria-hidden />
            <span className="truncate">
              {no.responsavel ? `${no.responsavel.posto} ${no.responsavel.nome}` : "Responsável não cadastrado"}
            </span>
          </span>
        ) : null}
      </button>

      {temFilhos ? (
        <button
          type="button"
          onClick={() => aoAlternar(no.id)}
          aria-expanded={!recolhido}
          aria-label={recolhido ? `Expandir ${ocultos} subordinados de ${no.titulo}` : `Recolher subordinados de ${no.titulo}`}
          className="nodrag nopan absolute -bottom-3 left-1/2 z-10 inline-flex h-6 min-w-6 -translate-x-1/2 items-center justify-center gap-0.5 rounded-full border border-grafite-600 bg-white px-1.5 text-[0.7rem] font-semibold text-marinho-900 shadow-[var(--shadow-elev-1)] transition-colors duration-100 hover:bg-prata-100"
        >
          {recolhido ? (
            <>
              <Plus className="size-3" aria-hidden />
              {ocultos}
            </>
          ) : (
            <Minus className="size-3" aria-hidden />
          )}
        </button>
      ) : null}
      <Handle type="source" position={Position.Bottom} isConnectable={false} className="pointer-events-none! opacity-0!" />
    </div>
  )
}

const NoCartao = memo(NoCartaoBase)
const TIPOS_NO = { org: NoCartao }

function BarraZoom() {
  const { zoomIn, zoomOut, fitView } = useReactFlow()
  const { zoom } = useViewport()
  const sem = useSemMovimento()
  const duracao = sem ? 0 : 300
  return (
    <div className="elev-2 flex items-center gap-0.5 rounded-lg border border-prata-300 bg-white p-1" role="group" aria-label="Zoom do diagrama">
      <Button variant="ghost" size="icon-sm" onClick={() => zoomOut({ duration: duracao })} aria-label="Reduzir zoom">
        <ZoomOut aria-hidden />
      </Button>
      <span className="w-12 text-center text-xs font-semibold text-grafite-800 tabular" aria-live="polite">
        {Math.round(zoom * 100)}%
      </span>
      <Button variant="ghost" size="icon-sm" onClick={() => zoomIn({ duration: duracao })} aria-label="Ampliar zoom">
        <ZoomIn aria-hidden />
      </Button>
      <span className="mx-0.5 h-5 w-px bg-prata-300" aria-hidden />
      <Button variant="ghost" size="sm" onClick={() => fitView({ padding: 0.12, duration: duracao })}>
        <Maximize aria-hidden /> Ajustar
      </Button>
    </div>
  )
}

/** Diagrama do organograma com React Flow e layout automático dagre (ADR-0001, 08 07 VAL-02). */
export function Diagrama({
  nos,
  recolhidos,
  contagemOcultos,
  temFilhos,
  destacadoId,
  pedidoAjuste,
  pedidoCentro,
  aoAbrir,
  aoAlternar,
  rotulo,
}: {
  nos: NoOrg[]
  recolhidos: Set<string>
  contagemOcultos: (id: string) => number
  temFilhos: (id: string) => boolean
  destacadoId?: string
  pedidoAjuste: number
  pedidoCentro?: { id: string; n: number }
  aoAbrir: (id: string) => void
  aoAlternar: (id: string) => void
  rotulo: string
}) {
  const sem = useSemMovimento()
  const { fitView, setCenter, getZoom } = useReactFlow()

  const posicoes = useMemo(() => calcularLayout(nos), [nos])

  const nodes = useMemo<NoFlow[]>(
    () =>
      nos.map((n) => ({
        id: n.id,
        type: "org",
        position: posicoes.get(n.id) ?? { x: 0, y: 0 },
        width: DIMENSOES[n.tipo].largura,
        height: DIMENSOES[n.tipo].altura,
        draggable: false,
        selectable: false,
        data: {
          no: n,
          recolhido: recolhidos.has(n.id),
          ocultos: contagemOcultos(n.id),
          temFilhos: temFilhos(n.id),
          destacado: destacadoId === n.id,
          aoAbrir,
          aoAlternar,
        },
      })),
    [nos, posicoes, recolhidos, contagemOcultos, temFilhos, destacadoId, aoAbrir, aoAlternar],
  )

  const edges = useMemo<Edge[]>(() => {
    const ids = new Set(nos.map((n) => n.id))
    return nos
      .filter((n) => n.paiId && ids.has(n.paiId))
      .map((n) => ({
        id: `${n.paiId}->${n.id}`,
        source: n.paiId!,
        target: n.id,
        type: "smoothstep",
        pathOptions: { borderRadius: 10 },
        style: { stroke: "var(--color-grafite-600)", strokeWidth: 1.5 },
        focusable: false,
        selectable: false,
      }))
  }, [nos])

  useEffect(() => {
    if (!pedidoAjuste) return
    const t = window.setTimeout(() => fitView({ padding: 0.12, duration: sem ? 0 : 300 }), 60)
    return () => window.clearTimeout(t)
  }, [pedidoAjuste, fitView, sem])

  useEffect(() => {
    if (!pedidoCentro) return
    const p = posicoes.get(pedidoCentro.id)
    const n = nos.find((x) => x.id === pedidoCentro.id)
    if (!p || !n) return
    const d = DIMENSOES[n.tipo]
    const t = window.setTimeout(
      () => setCenter(p.x + d.largura / 2, p.y + d.altura / 2, { zoom: Math.max(getZoom(), 0.95), duration: sem ? 0 : 300 }),
      60,
    )
    return () => window.clearTimeout(t)
    // Centraliza só quando há um novo pedido; o layout já está calculado nesse momento.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedidoCentro])

  return (
    <div
      role="region"
      aria-label={rotulo}
      className={cn(
        "relative h-[min(74dvh,760px)] min-h-[480px] overflow-hidden rounded-xl border border-prata-300 bg-prata-100",
        "[&_.react-flow__node]:transition-transform [&_.react-flow__node]:duration-200 [&_.react-flow__node]:ease-[cubic-bezier(0.2,0,0,1)]",
        "[&_.react-flow__edge]:motion-safe:animate-in [&_.react-flow__edge]:motion-safe:fade-in-0 [&_.react-flow__edge]:motion-safe:duration-200",
      )}
    >
      <ReactFlow<NoFlow>
        nodes={nodes}
        edges={edges}
        nodeTypes={TIPOS_NO}
        fitView
        fitViewOptions={{ padding: 0.12 }}
        minZoom={0.2}
        maxZoom={1.75}
        nodesDraggable={false}
        nodesConnectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        elementsSelectable={false}
        zoomOnScroll={false}
        zoomActivationKeyCode="Control"
        preventScrolling={false}
        zoomOnDoubleClick={false}
        attributionPosition="bottom-left"
        ariaLabelConfig={{
          "minimap.ariaLabel": "Minimapa do organograma",
          "controls.ariaLabel": "Controles do diagrama",
          "controls.zoomIn.ariaLabel": "Ampliar zoom",
          "controls.zoomOut.ariaLabel": "Reduzir zoom",
          "controls.fitView.ariaLabel": "Ajustar à tela",
          "node.a11yDescription.default": "Use Enter para abrir o detalhe e espaço para expandir ou recolher.",
        }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1.2} color="var(--color-prata-300)" />
        <Panel position="top-right">
          <BarraZoom />
        </Panel>
        <MiniMap
          pannable
          zoomable
          className="hidden! overflow-hidden rounded-lg border border-prata-300 shadow-[var(--shadow-elev-2)] md:block!"
          nodeColor={(n) => COR_MINIMAPA((n.data as DadosNo).no.nivel)}
          nodeBorderRadius={6}
          maskColor="rgb(238 241 245 / 0.72)"
          bgColor="#ffffff"
        />
      </ReactFlow>
    </div>
  )
}
