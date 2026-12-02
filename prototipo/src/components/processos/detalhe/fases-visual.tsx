"use client"

import { Circle, CircleCheck, CircleDot, CircleSlash, History, Repeat, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatarData } from "@/lib/dominio/regras"
import type { Fase, Processo } from "@/lib/dominio/tipos"
import { contarRepeticoes, fasesParaExibir, motivoDaFase } from "../regras"

export interface VisualFase {
  icone: LucideIcon
  texto: string
  classeNo: string
  classeIcone: string
  repeticoes: number
  atual: boolean
}

/** Situação da fase com texto e ícone obrigatórios (07, tela 7, tabela do fluxograma). */
export function visualDaFase(fase: Fase, p: Processo): VisualFase {
  const repeticoes = contarRepeticoes(p, fase.nome)
  const atual = fase.situacao === "em_andamento"
  switch (fase.situacao) {
    case "concluida":
      return {
        icone: CircleCheck,
        texto: fase.fim ? `Concluída em ${formatarData(fase.fim).slice(0, 5)}` : "Concluída",
        classeNo: "border-verde-700 bg-verde-100",
        classeIcone: "text-verde-700",
        repeticoes,
        atual,
      }
    case "em_andamento":
      return {
        icone: CircleDot,
        texto: "Fase atual",
        classeNo: "border-2 border-royal-600 bg-white elev-2",
        classeIcone: "text-royal-600",
        repeticoes,
        atual,
      }
    case "dispensada": {
      const motivo = motivoDaFase(p, fase.nome, "dispensada")
      return {
        icone: CircleSlash,
        texto: motivo ? `Dispensada: ${motivo}` : "Dispensada",
        classeNo: "border-dashed border-grafite-600 bg-prata-100",
        classeIcone: "text-grafite-600",
        repeticoes,
        atual,
      }
    }
    case "anterior_plataforma":
      return {
        icone: History,
        texto: "Concluída antes da plataforma",
        classeNo: "border-verde-700 bg-verde-100",
        classeIcone: "text-verde-700",
        repeticoes,
        atual,
      }
    default:
      return { icone: Circle, texto: "Prevista", classeNo: "border-grafite-600 bg-white", classeIcone: "text-grafite-600", repeticoes, atual }
  }
}

export function SeloRepeticao({ vezes }: { vezes: number }) {
  if (!vezes) return null
  return (
    <span className="inline-flex items-center gap-0.5 rounded bg-ouro-100 px-1.5 py-0.5 text-[0.7rem] font-semibold text-ouro-700">
      <Repeat className="size-3" aria-hidden /> {vezes + 1}ª vez
    </span>
  )
}

/** Faixa horizontal de progresso das fases (stepper), acima das abas. */
export function FaixaFases({ processo }: { processo: Processo }) {
  const fases = fasesParaExibir(processo)
  const idxAtual = fases.findIndex((f) => f.codigo === processo.faseAtual)
  const concluidas = fases.filter((f) => f.situacao === "concluida" || f.situacao === "anterior_plataforma").length
  const consideradas = fases.filter((f) => f.situacao !== "dispensada").length
  return (
    <nav aria-label="Progresso das fases" className="elev-1 rounded-xl bg-white px-4 py-3">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-marinho-900">Fases do fluxo {processo.fluxo}</h2>
        <p className="text-xs text-grafite-600">
          {processo.estado === "encerrado"
            ? "Todas as fases concluídas"
            : `Fase ${idxAtual + 1} de ${fases.length} · ${concluidas} de ${consideradas} concluídas`}
        </p>
      </div>
      <ol className="flex gap-1 overflow-x-auto pb-1">
        {fases.map((f, i) => {
          const v = visualDaFase(f, processo)
          const Icone = v.icone
          const feita = f.situacao === "concluida" || f.situacao === "anterior_plataforma"
          return (
            <li
              key={f.codigo}
              aria-current={v.atual ? "step" : undefined}
              className="flex min-w-[7.5rem] flex-1 flex-col gap-1.5"
            >
              <div className="flex items-center gap-1">
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full border",
                    v.classeNo.replace("elev-2", ""),
                    v.atual && "ring-4 ring-celeste-200",
                  )}
                >
                  <Icone className={cn("size-4", v.classeIcone)} aria-hidden />
                </span>
                {i < fases.length - 1 ? (
                  <span
                    className={cn("h-0.5 flex-1 rounded", feita ? "bg-verde-700" : "border-t-2 border-dashed border-prata-300 bg-transparent")}
                    aria-hidden
                  />
                ) : null}
              </div>
              <span className={cn("text-xs leading-4", v.atual ? "font-semibold text-marinho-900" : "text-grafite-800")}>{f.nome}</span>
              <span className="flex flex-wrap items-center gap-1 text-[0.7rem] leading-4 text-grafite-600">
                <span className={cn(f.situacao === "dispensada" && "line-clamp-2")}>{v.texto}</span>
                <SeloRepeticao vezes={v.repeticoes} />
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
