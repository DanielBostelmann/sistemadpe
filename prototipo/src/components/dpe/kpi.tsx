"use client"

import Link from "next/link"
import { Info, Minus, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { NumeroAnimado } from "./movimento"

export interface DefinicaoIndicador {
  definicao: string
  formula: string
  fonte: string
}

/**
 * Card de KPI (07, seção 2.1): título em forma de pergunta, valor, tendência com texto,
 * definição acessível, meta conforme D43, data de atualização e link "Ver lista".
 */
export function CartaoKpi({
  pergunta,
  valor,
  unidade,
  detalhe,
  tendencia,
  definicao,
  hrefLista,
  rotuloLista,
  icone: Icone,
  variante = "padrao",
  atualizadoEm = "01/12 09:40",
  formatar,
  className,
}: {
  pergunta: string
  valor: number
  unidade?: string
  detalhe?: string
  tendencia?: { delta: number; sentido: "melhora" | "piora" | "estavel"; referencia: string }
  definicao: DefinicaoIndicador
  hrefLista?: string
  rotuloLista?: string
  icone?: LucideIcon
  variante?: "padrao" | "destaque" | "compacto"
  atualizadoEm?: string
  formatar?: (n: number) => string
  className?: string
}) {
  const destaque = variante === "destaque"
  const IconeTend = !tendencia ? null : tendencia.delta > 0 ? TrendingUp : tendencia.delta < 0 ? TrendingDown : Minus
  const corTend = !tendencia
    ? ""
    : destaque
      ? tendencia.sentido === "melhora"
        ? "bg-verde-100 text-verde-700"
        : tendencia.sentido === "piora"
          ? "bg-vermelho-100 text-vermelho-700"
          : "bg-prata-100 text-grafite-800"
      : tendencia.sentido === "melhora"
        ? "text-verde-700"
        : tendencia.sentido === "piora"
          ? "text-vermelho-700"
          : "text-grafite-600"
  return (
    <div
      className={cn(
        "card-interativo relative flex flex-col gap-3 rounded-xl p-5",
        destaque ? "vidro text-white" : "elev-1 bg-white",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {Icone ? (
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-lg",
                destaque ? "bg-white/10 text-ouro-500" : "bg-prata-100 text-marinho-700",
              )}
            >
              <Icone className="size-4.5" aria-hidden />
            </span>
          ) : null}
          <h3 className={cn("text-sm leading-5 font-semibold", destaque ? "text-celeste-200" : "text-grafite-800")}>
            {pergunta}
          </h3>
        </div>
        <Popover>
          <PopoverTrigger
            className={cn(
              "grid size-7 shrink-0 place-items-center rounded-md transition-colors",
              destaque ? "text-celeste-200 hover:bg-white/10" : "text-grafite-600 hover:bg-prata-100",
            )}
            aria-label={`Ajuda sobre: ${pergunta}`}
          >
            <Info className="size-4" aria-hidden />
          </PopoverTrigger>
          <PopoverContent className="w-80 text-sm">
            <p className="font-semibold text-grafite-800">Definição</p>
            <p className="mt-1 text-grafite-600">{definicao.definicao}</p>
            <p className="mt-3 font-semibold text-grafite-800">Fórmula</p>
            <p className="mt-1 text-grafite-600">{definicao.formula}</p>
            <p className="mt-3 text-xs text-grafite-600">Fonte: {definicao.fonte}</p>
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-2">
        <p className={cn("text-4xl leading-10 font-semibold tracking-tight", destaque ? "text-white" : "text-marinho-900")}>
          <NumeroAnimado valor={valor} formatar={formatar} />
          {unidade ? <span className={cn("ml-1 text-base font-medium", destaque ? "text-celeste-200" : "text-grafite-600")}>{unidade}</span> : null}
        </p>
        {tendencia && IconeTend ? (
          <span className={cn("inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold", corTend)}>
            <IconeTend className="size-3.5" aria-hidden />
            {tendencia.delta > 0 ? "+" : ""}
            {tendencia.delta} {tendencia.referencia} ({tendencia.sentido === "estavel" ? "estável" : tendencia.sentido})
          </span>
        ) : null}
      </div>

      {variante !== "compacto" && detalhe ? (
        <p className={cn("text-sm", destaque ? "text-prata-300" : "text-grafite-600")}>{detalhe}</p>
      ) : null}

      {variante !== "compacto" ? (
        <div className={cn("mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs", destaque ? "border-white/10 text-prata-300" : "border-prata-100 text-grafite-600")}>
          <span>Meta: em definição (período de medição)</span>
          <span className="flex items-center gap-2">
            <span>Atualizado {atualizadoEm}</span>
            {hrefLista ? (
              <Link
                href={hrefLista}
                className={cn("font-semibold underline-offset-4 hover:underline", destaque ? "text-ouro-500" : "text-royal-600")}
              >
                Ver lista<span className="sr-only"> de {rotuloLista ?? pergunta.toLowerCase()}</span> ›
              </Link>
            ) : null}
          </span>
        </div>
      ) : hrefLista ? (
        <Link href={hrefLista} className="text-xs font-semibold text-royal-600 underline-offset-4 hover:underline">
          Ver lista<span className="sr-only"> de {rotuloLista ?? pergunta.toLowerCase()}</span> ›
        </Link>
      ) : null}
    </div>
  )
}
