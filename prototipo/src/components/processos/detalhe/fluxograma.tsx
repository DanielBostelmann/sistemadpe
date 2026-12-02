"use client"

import "@xyflow/react/dist/style.css"
import { useId, useMemo, useState } from "react"
import dagre from "@dagrejs/dagre"
import { Background, Controls, Handle, MarkerType, Position, ReactFlow, type Edge, type Node, type NodeProps } from "@xyflow/react"
import { List, Workflow } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import { FLUXOS } from "@/lib/dados/fluxos"
import { formatarData } from "@/lib/dominio/regras"
import type { Fase, Processo } from "@/lib/dominio/tipos"
import { useConsultas } from "@/lib/estado/armazem"
import { fasesParaExibir } from "../regras"
import { SeloRepeticao, visualDaFase } from "./fases-visual"

const LARGURA = 196
const ALTURA = 92

type DadosNo = { fase: Fase; processo: Processo; ordem: number; total: number }
type NoFase = Node<DadosNo, "fase">

function DetalheFase({ fase, processo }: { fase: Fase; processo: Processo }) {
  const { usuarioPorId } = useConsultas()
  const tarefas = processo.tarefas.filter((t) => t.faseCodigo === fase.codigo)
  const aprovador = usuarioPorId(fase.aprovador)
  return (
    <div className="space-y-2 text-sm">
      <p className="font-semibold text-marinho-900">
        {fase.codigo} · {fase.nome}
      </p>
      <p className="text-grafite-600">{visualDaFase(fase, processo).texto}</p>
      <dl className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <dt className="text-grafite-600">Início</dt>
          <dd className="text-grafite-800">{formatarData(fase.inicio)}</dd>
        </div>
        <div>
          <dt className="text-grafite-600">Fim</dt>
          <dd className="text-grafite-800">{formatarData(fase.fim)}</dd>
        </div>
        {aprovador ? (
          <div className="col-span-2">
            <dt className="text-grafite-600">Aprovação da saída</dt>
            <dd className="text-grafite-800">
              {aprovador.posto} {aprovador.nome}
            </dd>
          </div>
        ) : null}
      </dl>
      {tarefas.length ? (
        <ul className="space-y-1 border-t border-prata-100 pt-2 text-xs">
          {tarefas.map((t) => (
            <li key={t.id} className="flex justify-between gap-2">
              <span className="text-grafite-800">{t.titulo}</span>
              <span className="shrink-0 text-grafite-600">{t.situacao === "concluida" ? "Concluída" : "Aberta"}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-grafite-600">Sem tarefas registradas nesta fase.</p>
      )}
    </div>
  )
}

function NoDaFase({ data }: NodeProps<NoFase>) {
  const v = visualDaFase(data.fase, data.processo)
  const Icone = v.icone
  const lados = [Position.Left, Position.Right, Position.Top, Position.Bottom]
  return (
    <>
      {lados.map((p) => (
        <Handle key={`t-${p}`} id={`t-${p}`} type="target" position={p} className="!size-1.5 !border-0 !bg-transparent" isConnectable={false} />
      ))}
      {lados.map((p) => (
        <Handle key={`s-${p}`} id={`s-${p}`} type="source" position={p} className="!size-1.5 !border-0 !bg-transparent" isConnectable={false} />
      ))}
      <Popover>
        <PopoverTrigger
          className={cn(
            "nodrag nopan flex h-[92px] w-[196px] flex-col justify-between rounded-xl border p-2.5 text-left transition-shadow hover:shadow-md",
            v.classeNo,
          )}
          aria-label={`${data.ordem}ª fase: ${data.fase.nome}. ${v.texto}${v.repeticoes ? `. Repetida ${v.repeticoes} vez` : ""}. Abrir detalhes`}
        >
          <span className="flex items-start justify-between gap-1">
            <span className="text-[0.7rem] font-semibold text-grafite-600">{data.fase.codigo}</span>
            <Icone className={cn("size-4", v.classeIcone)} aria-hidden />
          </span>
          <span className={cn("line-clamp-2 text-[0.8rem] leading-4 font-semibold", v.atual ? "text-marinho-900" : "text-grafite-800")}>
            {data.fase.nome}
          </span>
          <span className="flex items-center gap-1 text-[0.68rem] leading-3 text-grafite-600">
            <span className="line-clamp-1">{v.texto}</span>
            <SeloRepeticao vezes={v.repeticoes} />
          </span>
        </PopoverTrigger>
        <PopoverContent className="w-72">
          <DetalheFase fase={data.fase} processo={data.processo} />
        </PopoverContent>
      </Popover>
    </>
  )
}

const tiposNo = { fase: NoDaFase }

/**
 * Layout em serpentina: cada linha é posicionada pelo dagre (rankdir LR) e as linhas
 * ímpares são espelhadas, como no desenho de 07 (tela 7, fluxograma).
 */
function montarGrafo(processo: Processo, porLinha: number): { nodes: NoFase[]; edges: Edge[] } {
  const fases = fasesParaExibir(processo)
  const linhas: Fase[][] = []
  for (let i = 0; i < fases.length; i += porLinha) linhas.push(fases.slice(i, i + porLinha))

  const posicoesX = linhas.map((linha) => {
    const g = new dagre.graphlib.Graph()
    g.setGraph({ rankdir: "LR", nodesep: 24, ranksep: 56, marginx: 0, marginy: 0 })
    g.setDefaultEdgeLabel(() => ({}))
    linha.forEach((f) => g.setNode(f.codigo, { width: LARGURA, height: ALTURA }))
    linha.slice(1).forEach((f, i) => g.setEdge(linha[i].codigo, f.codigo))
    dagre.layout(g)
    return linha.map((f) => (g.node(f.codigo) as { x: number }).x - LARGURA / 2)
  })
  const larguraLinha = Math.max(...posicoesX[0])

  const nodes: NoFase[] = []
  linhas.forEach((linha, l) => {
    const espelhado = l % 2 === 1
    linha.forEach((f, i) => {
      const x = posicoesX[l][i]
      nodes.push({
        id: f.codigo,
        type: "fase",
        position: { x: espelhado ? larguraLinha - x : x, y: l * (ALTURA + 64) },
        data: { fase: f, processo, ordem: l * porLinha + i + 1, total: fases.length },
        draggable: false,
        connectable: false,
      })
    })
  })

  const edges: Edge[] = fases.slice(1).map((f, i) => {
    const origem = fases[i]
    const linhaOrigem = Math.floor(i / porLinha)
    const linhaDestino = Math.floor((i + 1) / porLinha)
    const quebra = linhaOrigem !== linhaDestino
    const espelhada = linhaOrigem % 2 === 1
    const realizada = ["concluida", "anterior_plataforma", "dispensada"].includes(origem.situacao) && f.situacao !== "nao_iniciada"
    return {
      id: `${origem.codigo}-${f.codigo}`,
      source: origem.codigo,
      target: f.codigo,
      sourceHandle: quebra ? `s-${Position.Bottom}` : espelhada ? `s-${Position.Left}` : `s-${Position.Right}`,
      targetHandle: quebra ? `t-${Position.Top}` : espelhada ? `t-${Position.Right}` : `t-${Position.Left}`,
      type: "smoothstep",
      style: { stroke: "var(--color-grafite-600)", strokeWidth: 1.5, strokeDasharray: realizada ? undefined : "6 5" },
      markerEnd: { type: MarkerType.ArrowClosed, color: "#4a5260", width: 16, height: 16 },
      focusable: false,
    }
  })
  return { nodes, edges }
}

export function resumoFluxograma(processo: Processo) {
  const fases = fasesParaExibir(processo)
  const idx = fases.findIndex((f) => f.codigo === processo.faseAtual)
  const atual = fases[idx]
  const repetidas = fases
    .map((f) => ({ f, n: visualDaFase(f, processo).repeticoes }))
    .filter((x) => x.n > 0)
    .map((x) => `${x.f.nome} repetida ${x.n} vez${x.n > 1 ? "es" : ""}`)
  const dispensadas = fases.filter((f) => f.situacao === "dispensada").map((f) => `${f.nome} dispensada`)
  return [
    processo.estado === "encerrado" ? "Processo encerrado, todas as fases concluídas" : `Fase atual: ${atual?.nome ?? "—"}, ${idx + 1}ª de ${fases.length}`,
    ...repetidas,
    ...dispensadas,
  ].join(". ")
}

export function ListaFases({ processo }: { processo: Processo }) {
  const fases = fasesParaExibir(processo)
  return (
    <ol className="space-y-2">
      {fases.map((f, i) => {
        const v = visualDaFase(f, processo)
        const Icone = v.icone
        return (
          <li key={f.codigo} aria-current={v.atual ? "step" : undefined} className={cn("flex items-start gap-3 rounded-lg border p-3", v.classeNo)}>
            <Icone className={cn("mt-0.5 size-5 shrink-0", v.classeIcone)} aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-grafite-800">
                {i + 1}. {f.nome} <span className="font-normal text-grafite-600">({f.codigo})</span>
              </p>
              <p className="flex flex-wrap items-center gap-1.5 text-sm text-grafite-600">
                {v.texto}
                <SeloRepeticao vezes={v.repeticoes} />
              </p>
              {f.inicio ? (
                <p className="text-xs text-grafite-600">
                  Início {formatarData(f.inicio)}
                  {f.fim ? ` · fim ${formatarData(f.fim)}` : ""}
                </p>
              ) : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/** Fluxograma do processo com React Flow e dagre (RF-114C, D45) e alternativa em lista sempre disponível. */
export function Fluxograma({ processo }: { processo: Processo }) {
  const celular = useIsMobile()
  const [modo, setModo] = useState<"diagrama" | "lista" | null>(null)
  const modoAtual = modo ?? (celular ? "lista" : "diagrama")
  const idResumo = useId()
  const total = fasesParaExibir(processo).length
  const porLinha = total > 5 ? Math.ceil(total / 2) : total
  const { nodes, edges } = useMemo(() => montarGrafo(processo, porLinha), [processo, porLinha])
  const resumo = resumoFluxograma(processo)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-grafite-600">
          {FLUXOS[processo.fluxo].nome} · {FLUXOS[processo.fluxo].versao}. Clique numa fase para ver datas e tarefas.
        </p>
        <ToggleGroup
          type="single"
          value={modoAtual}
          onValueChange={(v) => v && setModo(v as "diagrama" | "lista")}
          variant="outline"
          size="sm"
          aria-label="Forma de exibição das fases"
        >
          <ToggleGroupItem value="diagrama">
            <Workflow aria-hidden /> Fluxograma
          </ToggleGroupItem>
          <ToggleGroupItem value="lista">
            <List aria-hidden /> Ver como lista
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      {modoAtual === "diagrama" ? (
        <figure aria-describedby={idResumo} className="m-0">
          <div className="h-[340px] w-full overflow-hidden rounded-xl border border-prata-300 bg-prata-100/50">
            <ReactFlow<NoFase, Edge>
              nodes={nodes}
              edges={edges}
              nodeTypes={tiposNo}
              fitView
              fitViewOptions={{ padding: 0.12 }}
              minZoom={0.35}
              maxZoom={1.5}
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable={false}
              nodesFocusable={false}
              edgesFocusable={false}
              zoomOnScroll={false}
              zoomOnDoubleClick={false}
              preventScrolling={false}
            >
              <Background gap={24} color="#c5ccd6" />
              <Controls showInteractive={false} position="bottom-right" aria-label="Controles de zoom do fluxograma" />
            </ReactFlow>
          </div>
          <figcaption id={idResumo} className="mt-2 text-sm text-grafite-600">
            {resumo}.
          </figcaption>
        </figure>
      ) : (
        <>
          <p className="sr-only">{resumo}.</p>
          <ListaFases processo={processo} />
        </>
      )}
    </div>
  )
}
