import {
  AlarmClock,
  Ban,
  BadgeCheck,
  Banknote,
  BellRing,
  ChevronDown,
  ChevronsUp,
  ChevronUp,
  CircleCheck,
  CircleDot,
  Hourglass,
  MessageSquareReply,
  OctagonAlert,
  PencilLine,
  RotateCcw,
  ScanSearch,
  ShieldAlert,
  Undo2,
  Wrench,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { Medicao, NaoConformidade } from "@/lib/dominio/tipos"
import { CRITICIDADES, ROTULO_FASE_NC, ROTULO_MEDICAO, type FaseNc } from "./modelo"

const pilula = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap"
const retangulo = "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap"

const FASE_NC: Record<FaseNc, { classe: string; icone: LucideIcon }> = {
  aberta: { classe: "bg-celeste-200 text-marinho-900", icone: CircleDot },
  notificada: { classe: "bg-ouro-100 text-ouro-700", icone: BellRing },
  em_correcao: { classe: "bg-ouro-100 text-ouro-700", icone: Wrench },
  reaberta: { classe: "bg-ouro-100 text-ouro-700", icone: RotateCcw },
  respondida: { classe: "bg-celeste-200 text-marinho-900", icone: MessageSquareReply },
  em_verificacao: { classe: "bg-celeste-200 text-marinho-900", icone: ScanSearch },
  encerrada: { classe: "bg-verde-700 text-white", icone: CircleCheck },
  cancelada: { classe: "bg-prata-100 text-grafite-800 ring-1 ring-grafite-600", icone: Ban },
}

/** Situação da NC no ciclo de F3.04 (03, seção 7.2). Sempre texto + ícone. */
export function BadgeFaseNc({ fase, className }: { fase: FaseNc; className?: string }) {
  const { classe, icone: Icone } = FASE_NC[fase]
  return (
    <span className={cn(pilula, classe, className)}>
      <Icone className="size-3.5 shrink-0" aria-hidden />
      {ROTULO_FASE_NC[fase]}
    </span>
  )
}

const CRIT: Record<NaoConformidade["criticidade"], { classe: string; icone: LucideIcon }> = {
  critica: { classe: "bg-vermelho-700 text-white", icone: OctagonAlert },
  alta: { classe: "bg-ouro-500 text-grafite-800", icone: ChevronsUp },
  media: { classe: "bg-celeste-200 text-marinho-900", icone: ChevronUp },
  baixa: { classe: "bg-prata-100 text-grafite-600 ring-1 ring-grafite-600", icone: ChevronDown },
}

/** Criticidade da NC: retangular, como a prioridade, para não confundir com a situação. */
export function BadgeCriticidade({ criticidade }: { criticidade: NaoConformidade["criticidade"] }) {
  const { classe, icone: Icone } = CRIT[criticidade]
  return (
    <span className={cn(retangulo, classe)}>
      <Icone className="size-3.5" aria-hidden />
      <span>
        <span className="sr-only">Criticidade </span>
        {CRITICIDADES[criticidade]}
      </span>
    </span>
  )
}

export function BadgeVencida({ texto = "Vencida" }: { texto?: string }) {
  return (
    <span className={cn(retangulo, "bg-vermelho-100 text-vermelho-700 ring-1 ring-vermelho-700")}>
      <AlarmClock className="size-3.5" aria-hidden />
      {texto}
    </span>
  )
}

export function BadgeEscalonada() {
  return (
    <span className={cn(retangulo, "bg-white text-grafite-600 ring-1 ring-grafite-600 font-medium")}>
      <ShieldAlert className="size-3.5" aria-hidden />
      Escalonada ao gestor e à Chefia
    </span>
  )
}

const MEDICAO: Record<Medicao["situacao"], { classe: string; icone: LucideIcon }> = {
  rascunho: { classe: "bg-prata-100 text-grafite-600 ring-1 ring-prata-300", icone: PencilLine },
  atestada: { classe: "bg-ouro-100 text-ouro-700", icone: Hourglass },
  em_analise: { classe: "bg-ouro-100 text-ouro-700", icone: Hourglass },
  aprovada: { classe: "bg-verde-100 text-verde-700", icone: BadgeCheck },
  devolvida: { classe: "bg-vermelho-100 text-vermelho-700", icone: Undo2 },
  paga: { classe: "bg-verde-700 text-white", icone: Banknote },
}

/** Situação da medição simplificada (D24): em análise, aprovada, devolvida, paga. */
export function BadgeMedicao({ situacao }: { situacao: Medicao["situacao"] }) {
  const { classe, icone: Icone } = MEDICAO[situacao]
  return (
    <span className={cn(pilula, classe)}>
      <Icone className="size-3.5 shrink-0" aria-hidden />
      {ROTULO_MEDICAO[situacao]}
    </span>
  )
}
