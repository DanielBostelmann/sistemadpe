import {
  AlarmClock,
  Archive,
  Building2,
  ChevronDown,
  ChevronsUp,
  ChevronUp,
  CircleCheck,
  CirclePause,
  CirclePlay,
  CircleX,
  Clock,
  CloudAlert,
  CloudCheck,
  FileQuestion,
  Hourglass,
  Landmark,
  Lock,
  OctagonAlert,
  OctagonPause,
  PencilLine,
  RefreshCw,
  ScanSearch,
  Send,
  ShieldQuestion,
  Smartphone,
  Undo2,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { descreverPrazo, formatarData } from "@/lib/dominio/regras"
import {
  ESTADOS,
  NIVEIS_ACESSO,
  PRIORIDADES,
  type Estado,
  type NivelAcesso,
  type Prioridade,
  type Processo,
} from "@/lib/dominio/tipos"

/** Badge de estado do processo (07, seção 2.3). Sempre texto + ícone. */
const ESTILO_ESTADO: Record<Estado, { classe: string; icone: LucideIcon }> = {
  rascunho: { classe: "bg-prata-100 text-grafite-600 ring-1 ring-prata-300", icone: PencilLine },
  enviado: { classe: "bg-celeste-200 text-marinho-900", icone: Send },
  devolvido: { classe: "bg-ouro-100 text-ouro-700", icone: Undo2 },
  em_triagem: { classe: "bg-celeste-200 text-marinho-900", icone: ScanSearch },
  ativo: { classe: "bg-verde-100 text-verde-700", icone: CirclePlay },
  aguardando_interno: { classe: "bg-ouro-100 text-ouro-700", icone: Hourglass },
  aguardando_demandante: { classe: "bg-ouro-100 text-ouro-700", icone: Building2 },
  aguardando_externo: { classe: "bg-ouro-100 text-ouro-700", icone: Landmark },
  suspenso: { classe: "bg-prata-100 text-grafite-800 ring-1 ring-grafite-600", icone: CirclePause },
  sobrestado: { classe: "bg-prata-100 text-grafite-800 ring-1 ring-grafite-600", icone: OctagonPause },
  cancelado: { classe: "bg-vermelho-100 text-vermelho-700", icone: CircleX },
  encerrado: { classe: "bg-verde-700 text-white", icone: CircleCheck },
  arquivado: { classe: "bg-prata-100 text-grafite-600 ring-1 ring-prata-300", icone: Archive },
}

export function BadgeEstado({
  estado,
  prazo,
  nivelTriagem,
  compacto,
  className,
}: {
  estado: Estado
  prazo?: string
  nivelTriagem?: number
  compacto?: boolean
  className?: string
}) {
  const { classe, icone: Icone } = ESTILO_ESTADO[estado]
  const vencido = prazo ? descreverPrazo(prazo).tom === "vencido" : false
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        classe,
        className,
      )}
    >
      <Icone className="size-3.5 shrink-0" aria-hidden />
      <span>{ESTADOS[estado]}</span>
      {estado === "em_triagem" && nivelTriagem ? <span className="font-normal">· nível {nivelTriagem}</span> : null}
      {!compacto && prazo ? (
        <span className="font-normal">
          · {["suspenso", "sobrestado"].includes(estado) ? "revisão em" : "até"} {formatarData(prazo).slice(0, 5)}
        </span>
      ) : null}
      {vencido ? (
        <span className="inline-flex items-center gap-0.5 font-semibold text-vermelho-700">
          <AlarmClock className="size-3" aria-hidden />
          prazo vencido
        </span>
      ) : null}
    </span>
  )
}

/** Badge de prioridade (07, seção 2.4): retangular, diferente da pílula de estado. */
const ESTILO_PRIORIDADE: Record<Prioridade, { classe: string; icone: LucideIcon }> = {
  critica: { classe: "bg-vermelho-700 text-white", icone: OctagonAlert },
  alta: { classe: "bg-ouro-500 text-grafite-800", icone: ChevronsUp },
  media: { classe: "bg-celeste-200 text-marinho-900", icone: ChevronUp },
  baixa: { classe: "bg-prata-100 text-grafite-600 ring-1 ring-grafite-600", icone: ChevronDown },
}

export function BadgePrioridade({ prioridade, className }: { prioridade: Prioridade; className?: string }) {
  const { classe, icone: Icone } = ESTILO_PRIORIDADE[prioridade]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        classe,
        className,
      )}
    >
      <Icone className="size-3.5" aria-hidden />
      {PRIORIDADES[prioridade]}
    </span>
  )
}

/** Situação complementar da prioridade (D05, D06, D15). */
export function BadgeSituacaoPrioridade({ processo }: { processo: Processo }) {
  const base =
    "inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-xs font-medium text-grafite-600 ring-1 ring-grafite-600 whitespace-nowrap"
  if (processo.situacaoPrioridade === "proposta")
    return (
      <span className={base}>
        <FileQuestion className="size-3.5" aria-hidden /> Proposta
      </span>
    )
  if (processo.situacaoPrioridade === "aguardando_homologacao")
    return (
      <span className={base}>
        <ShieldQuestion className="size-3.5" aria-hidden /> Aguardando homologação
      </span>
    )
  if (processo.situacaoPrioridade === "critica_provisoria") {
    const vencido = processo.prazoRatificacao ? descreverPrazo(processo.prazoRatificacao).tom === "vencido" : false
    return vencido ? (
      <span className={cn(base, "text-vermelho-700 ring-vermelho-700")}>
        <AlarmClock className="size-3.5" aria-hidden /> Provisória · ratificação vencida
      </span>
    ) : (
      <span className={base}>
        <Clock className="size-3.5" aria-hidden /> Provisória · ratificar até {formatarData(processo.prazoRatificacao).slice(0, 5)}
      </span>
    )
  }
  return null
}

export function BadgeRevisaoPrioridade() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-xs font-medium text-grafite-600 ring-1 ring-grafite-600">
      <RefreshCw className="size-3.5" aria-hidden /> Revisão de prioridade pendente
    </span>
  )
}

/** Indicador de sincronização (07, seção 2.8). */
export function BadgeSincronizacao({ situacao }: { situacao: "no_aparelho" | "enviando" | "enviado" | "recusado" }) {
  const mapa = {
    no_aparelho: { texto: "No aparelho", icone: Smartphone, classe: "text-grafite-600 bg-prata-100" },
    enviando: { texto: "Enviando", icone: RefreshCw, classe: "text-royal-600 bg-celeste-200/60" },
    enviado: { texto: "Enviado", icone: CloudCheck, classe: "text-verde-700 bg-verde-100" },
    recusado: { texto: "Recusado", icone: CloudAlert, classe: "text-vermelho-700 bg-vermelho-100" },
  }[situacao]
  const Icone = mapa.icone
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold", mapa.classe)}>
      <Icone className={cn("size-3.5", situacao === "enviando" && "motion-safe:animate-spin")} aria-hidden />
      {mapa.texto}
    </span>
  )
}

export function BadgeNivelAcesso({ nivel }: { nivel: NivelAcesso }) {
  if (nivel === 1) return null
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-prata-100 px-2 py-0.5 text-xs font-medium text-grafite-800 ring-1 ring-grafite-600">
      <Lock className="size-3.5" aria-hidden /> {NIVEIS_ACESSO[nivel]}
    </span>
  )
}
