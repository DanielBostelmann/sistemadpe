"use client"

import { useMemo, useState } from "react"
import {
  ArrowRightLeft,
  FileText,
  Flag,
  MessageSquare,
  MapPin,
  ListChecks,
  TriangleAlert,
  UserCheck,
  CircleDot,
  type LucideIcon,
} from "lucide-react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { useConsultas } from "@/lib/estado/armazem"
import type { Evento, TipoEvento } from "@/lib/dominio/tipos"

const ICONES: Record<TipoEvento, LucideIcon> = {
  transicao: ArrowRightLeft,
  estado: CircleDot,
  prioridade: Flag,
  documento: FileText,
  comunicacao: MessageSquare,
  campo: MapPin,
  atribuicao: UserCheck,
  excecao: TriangleAlert,
  tarefa: ListChecks,
}

const FILTROS: { valor: string; rotulo: string; tipos: TipoEvento[] }[] = [
  { valor: "tudo", rotulo: "Tudo", tipos: [] },
  { valor: "transicoes", rotulo: "Transições", tipos: ["transicao", "estado", "excecao"] },
  { valor: "documentos", rotulo: "Documentos", tipos: ["documento"] },
  { valor: "comunicacoes", rotulo: "Comunicações", tipos: ["comunicacao"] },
  { valor: "campo", rotulo: "Campo", tipos: ["campo"] },
  { valor: "prioridade", rotulo: "Prioridade", tipos: ["prioridade", "atribuicao"] },
]

/** Linha do tempo do processo (07, seção 2.6; RF-034). */
export function LinhaDoTempo({ eventos, ocultarInternos }: { eventos: Evento[]; ocultarInternos?: boolean }) {
  const { usuarioPorId } = useConsultas()
  const [filtro, setFiltro] = useState("tudo")
  const visiveis = useMemo(() => {
    const tipos = FILTROS.find((f) => f.valor === filtro)?.tipos ?? []
    return eventos
      .filter((e) => !(ocultarInternos && e.interno))
      .filter((e) => tipos.length === 0 || tipos.includes(e.tipo))
  }, [eventos, filtro, ocultarInternos])

  const porDia = useMemo(() => {
    const grupos: Record<string, Evento[]> = {}
    for (const e of visiveis) (grupos[e.data.slice(0, 10)] ??= []).push(e)
    return Object.entries(grupos)
  }, [visiveis])

  return (
    <div className="space-y-4">
      <ToggleGroup
        type="single"
        value={filtro}
        onValueChange={(v) => v && setFiltro(v)}
        aria-label="Filtrar eventos da linha do tempo"
        className="flex flex-wrap justify-start"
        variant="outline"
        size="sm"
      >
        {FILTROS.map((f) => (
          <ToggleGroupItem key={f.valor} value={f.valor}>
            {f.rotulo}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {porDia.length === 0 ? <p className="text-sm text-grafite-600">Nenhum evento para este filtro.</p> : null}
      <div className="space-y-6">
        {porDia.map(([dia, lista]) => (
          <section key={dia} aria-label={`Eventos de ${dia.split("-").reverse().join("/")}`}>
            <h3 className="mb-2 text-xs font-semibold tracking-wide text-grafite-600 uppercase">
              {dia.split("-").reverse().join("/")}
            </h3>
            <ol className="relative space-y-3 border-l-2 border-prata-300 pl-6">
              {lista.map((e) => {
                const Icone = ICONES[e.tipo]
                const autor = usuarioPorId(e.autorId)
                return (
                  <li key={e.id} className="relative">
                    <span
                      className={cn(
                        "absolute top-0.5 -left-[35px] grid size-7 place-items-center rounded-full ring-4 ring-white",
                        e.destaque ? "bg-ouro-100 text-ouro-700" : "bg-celeste-200 text-marinho-900",
                      )}
                      aria-hidden
                    >
                      <Icone className="size-3.5" />
                    </span>
                    <div className={cn("rounded-lg px-3 py-2", e.destaque && "bg-ouro-100/60")}>
                      <p className="text-sm font-semibold text-grafite-800">
                        <time dateTime={e.data} className="mr-2 font-normal text-grafite-600 tabular">
                          {e.data.slice(11, 16)}
                        </time>
                        {e.titulo}
                      </p>
                      <p className="text-sm text-grafite-600">
                        {autor ? `por ${autor.posto} ${autor.nome}` : null}
                        {e.detalhe ? ` · ${e.detalhe}` : null}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  )
}
