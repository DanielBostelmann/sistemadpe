"use client"

import Link from "next/link"
import { useState, useSyncExternalStore, type ReactNode } from "react"
import { ChartNoAxesColumn, Table2, type LucideIcon } from "lucide-react"
import { Bloco } from "@/components/dpe/comuns"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { FLUXOS } from "@/lib/dados/fluxos"
import type { CodigoFluxo, Prioridade, Processo, Usuario } from "@/lib/dominio/tipos"

/**
 * Cores de série sobre fundo claro (07, seção 1.3, regra 4). Usam as variáveis do tema
 * (--chart-1..5 e --muted-foreground), que apontam para os tokens marinho-700, royal-600,
 * verde-700, ouro-700, vermelho-700 e grafite-600.
 */
export const COR = {
  marinho: "var(--chart-1)",
  royal: "var(--chart-2)",
  verde: "var(--chart-3)",
  ouro: "var(--chart-4)",
  vermelho: "var(--chart-5)",
  grafite: "var(--muted-foreground)",
} as const

export const CORES_PRIORIDADE: Record<Prioridade, string> = {
  critica: COR.vermelho,
  alta: COR.ouro,
  media: COR.royal,
  baixa: COR.grafite,
}

const semAssinatura = () => () => {}

/** Saudação pela hora local. No servidor (pré-renderização) usa "Olá" para não depender do relógio. */
export function useSaudacao(): string {
  return useSyncExternalStore(
    semAssinatura,
    () => {
      const h = new Date().getHours()
      return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"
    },
    () => "Olá",
  )
}

export function primeiroNome(u?: Usuario) {
  return u?.nome.split(" ")[0] ?? ""
}

export function nomeCurto(u?: Usuario) {
  if (!u) return "—"
  const [a, b] = u.nome.split(" ")
  return b ? `${a} ${b[0]}.` : a
}

/** Número do processo como link para a página do processo. */
export function LinkProcesso({ processo, className }: { processo?: Processo; className?: string }) {
  if (!processo) return <span className="text-grafite-600">—</span>
  return (
    <Link
      href={`/processos/${processo.id}`}
      className={cn("font-mono text-[0.8rem] font-semibold whitespace-nowrap text-royal-600 underline-offset-4 hover:underline", className)}
    >
      {processo.numero ?? processo.protocolo}
    </Link>
  )
}

/**
 * Bloco de gráfico com alternância para tabela equivalente (07, Tela 3; PRD 11.1E).
 * O gráfico é uma imagem com resumo textual; a tabela traz os mesmos números.
 */
export function PainelGrafico({
  id,
  titulo,
  descricao,
  resumo,
  tabela,
  children,
  acoes,
  indice,
  icone,
  className,
  rodape,
}: {
  id?: string
  titulo: ReactNode
  descricao?: ReactNode
  resumo: string
  tabela: ReactNode
  children: ReactNode
  acoes?: ReactNode
  indice?: number
  icone?: LucideIcon
  className?: string
  rodape?: ReactNode
}) {
  const [verTabela, setVerTabela] = useState(false)
  return (
    <div id={id} className={cn("scroll-mt-24", className)}>
      <Bloco
        className="h-full"
        indice={indice}
        icone={icone}
        titulo={titulo}
        descricao={descricao}
        acoes={
          <>
            {acoes}
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={verTabela}
              onClick={() => setVerTabela((v) => !v)}
            >
              {verTabela ? <ChartNoAxesColumn aria-hidden /> : <Table2 aria-hidden />}
              {verTabela ? "Ver gráfico" : "Ver tabela"}
            </Button>
          </>
        }
      >
        {verTabela ? (
          <div className="max-h-[420px] overflow-auto">{tabela}</div>
        ) : (
          <figure>
            <div role="img" aria-label={resumo}>
              {children}
            </div>
            <figcaption className="mt-2 text-xs text-grafite-600">{resumo}</figcaption>
          </figure>
        )}
        {rodape ? <div className="mt-3">{rodape}</div> : null}
      </Bloco>
    </div>
  )
}

/** Legenda clicável: cada série é um botão de alternância com aria-pressed (07, Tela 3). */
export function LegendaInterativa({
  series,
  ocultas,
  alternar,
}: {
  series: { chave: string; rotulo: string; cor: string; hachura?: boolean }[]
  ocultas: Set<string>
  alternar: (chave: string) => void
}) {
  return (
    <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Séries do gráfico">
      {series.map((s) => {
        const visivel = !ocultas.has(s.chave)
        return (
          <button
            key={s.chave}
            type="button"
            aria-pressed={visivel}
            onClick={() => alternar(s.chave)}
            className={cn(
              "inline-flex min-h-7 items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors",
              visivel ? "border-grafite-600 bg-white text-grafite-800" : "border-prata-300 bg-prata-100 text-grafite-600 line-through",
            )}
          >
            <span
              className="size-2.5 rounded-[3px]"
              style={{
                backgroundColor: s.cor,
                backgroundImage: s.hachura
                  ? "repeating-linear-gradient(45deg, rgb(255 255 255 / .55) 0 2px, transparent 2px 4px)"
                  : undefined,
              }}
              aria-hidden
            />
            {s.rotulo}
            <span className="sr-only">{visivel ? "(visível)" : "(oculta)"}</span>
          </button>
        )
      })}
    </div>
  )
}

export function useSeriesOcultas() {
  const [ocultas, setOcultas] = useState<Set<string>>(new Set())
  const alternar = (k: string) =>
    setOcultas((s) => {
      const n = new Set(s)
      if (n.has(k)) n.delete(k)
      else n.add(k)
      return n
    })
  return { ocultas, alternar }
}

/** Medidor horizontal com rótulo textual (07, seção 2.5). Sem animação de largura. */
export function Medidor({
  valor,
  maximo,
  rotulo,
  texto,
  tom = "royal",
  className,
}: {
  valor: number
  maximo: number
  rotulo: string
  texto?: string
  tom?: "royal" | "verde" | "vermelho" | "marinho" | "ouro"
  className?: string
}) {
  const pct = maximo > 0 ? Math.max(0, Math.min(100, (valor / maximo) * 100)) : 0
  const cor = { royal: "bg-royal-600", verde: "bg-verde-700", vermelho: "bg-vermelho-700", marinho: "bg-marinho-700", ouro: "bg-ouro-700" }[tom]
  return (
    <div
      role="meter"
      aria-label={rotulo}
      aria-valuemin={0}
      aria-valuemax={maximo}
      aria-valuenow={valor}
      aria-valuetext={texto ?? `${valor} de ${maximo}`}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-prata-100 ring-1 ring-prata-300", className)}
    >
      <div className={cn("h-full rounded-full", cor)} style={{ width: `${pct}%` }} />
    </div>
  )
}

/** Seletor de fluxo (F0–F3) como grupo de alternância. */
export function SeletorFluxo({
  valor,
  aoMudar,
  rotulo = "Fluxo",
}: {
  valor: CodigoFluxo
  aoMudar: (f: CodigoFluxo) => void
  rotulo?: string
}) {
  return (
    <ToggleGroup
      type="single"
      size="sm"
      variant="outline"
      value={valor}
      onValueChange={(v) => v && aoMudar(v as CodigoFluxo)}
      aria-label={rotulo}
    >
      {(Object.keys(FLUXOS) as CodigoFluxo[]).map((f) => (
        <ToggleGroupItem key={f} value={f} aria-label={`${f} · ${FLUXOS[f].nome}`} title={FLUXOS[f].nome} className="data-[state=on]:bg-marinho-900 data-[state=on]:text-white">
          {f}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

/** Faixa de vidro para cartões de boas-vindas (07, seção 1.9: vidro só sobre a faixa marinho). */
export function FaixaBoasVindas({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("faixa-marinho superficie-marinho relative overflow-hidden rounded-2xl p-4 text-white sm:p-6 md:p-8", className)}>
      <div className="grade-sutil pointer-events-none absolute inset-0" aria-hidden />
      <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-royal-600/25 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-marinho-700/40 blur-3xl" aria-hidden />
      <div className="relative">{children}</div>
    </section>
  )
}
