"use client"

import {
  AlarmClock,
  Banknote,
  CalendarCheck2,
  CalendarClock,
  CalendarRange,
  ClipboardCheck,
  Flag,
  Hammer,
  Lock,
  Ruler,
  type LucideIcon,
} from "lucide-react"
import type { ReactNode } from "react"
import { Progress } from "@/components/ui/progress"
import { NomeUsuario, Prazo } from "@/components/dpe/comuns"
import { cn } from "@/lib/utils"
import { HOJE, descreverPrazo, formatarData, formatarMoeda } from "@/lib/dominio/regras"
import type { Contrato, Medicao } from "@/lib/dominio/tipos"
import { useConsultas } from "@/lib/estado/armazem"
import { ANTECEDENCIA_ALERTA_VIGENCIA, situacaoVigencia, somarDiasCorridos, terminoPrevisto } from "./modelo"

/** Barra de percentual físico (07, seção 2.5): rótulo visível com nome e valor. */
export function BarraFisico({ valor, rotulo = "Percentual físico executado" }: { valor: number; rotulo?: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-grafite-800">{rotulo}</span>
        <span className="font-semibold text-marinho-900 tabular">{valor.toLocaleString("pt-BR")}%</span>
      </div>
      <Progress
        value={valor}
        aria-label={rotulo}
        aria-valuetext={`${valor}%`}
        className={cn(
          "h-2 bg-prata-100 ring-1 ring-prata-300",
          valor >= 100 ? "[&_[data-slot=progress-indicator]]:bg-verde-700" : "[&_[data-slot=progress-indicator]]:bg-royal-600",
        )}
      />
    </div>
  )
}

/** Alerta de vigência a vencer (D24, item 12.2 do workshop). */
export function SeloVigencia({ contrato }: { contrato: Contrato }) {
  const v = situacaoVigencia(contrato)
  if (v.tom === "normal")
    return <span className="text-xs text-grafite-600 tabular">faltam {v.dias} dias</span>
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold",
        v.tom === "vencida" ? "bg-vermelho-100 text-vermelho-700" : "bg-ouro-100 text-ouro-700",
      )}
    >
      <AlarmClock className="size-3.5" aria-hidden />
      {v.tom === "vencida" ? `Vigência vencida há ${-v.dias} dias` : `Vigência vence em ${v.dias} dias`}
    </span>
  )
}

/** Dados do contrato mínimo (D24), como texto somente leitura (07, tela 10). */
export function DadosContrato({ contrato: c, mostrarDesignacoes = true }: { contrato: Contrato; mostrarDesignacoes?: boolean }) {
  const { usuarioPorId } = useConsultas()
  const campos: [string, ReactNode][] = [
    ["Número", <span key="n" className="tabular">{c.numero}</span>],
    ["Empresa", c.empresa],
    ["CNPJ", <span key="cnpj" className="tabular">{c.cnpj} (fictício)</span>],
    ["Objeto", c.objeto],
    ["Valor", <span key="v" className="tabular">{formatarMoeda(c.valor)}</span>],
    [
      "Vigência",
      <span key="vig" className="flex flex-wrap items-center gap-2 tabular">
        {formatarData(c.vigenciaInicio)} a {formatarData(c.vigenciaFim)} <SeloVigencia contrato={c} />
      </span>,
    ],
    ["Data da OS", <span key="os" className="tabular">{formatarData(c.dataOS)}</span>],
    ["Prazo de execução", <span key="pz" className="tabular">{c.prazoExecucaoDias} dias · término previsto {formatarData(terminoPrevisto(c))}</span>],
    ["Periodicidade de fiscalização", `A cada ${c.periodicidadeFiscalizacaoDias} dias`],
    ["Periodicidade de medição", `A cada ${c.periodicidadeMedicaoDias} dias`],
  ]
  if (mostrarDesignacoes) {
    campos.push(["Fiscal designado", <NomeUsuario key="f" usuario={usuarioPorId(c.fiscalId)} mostrarFuncao />])
    campos.push(["Gestor designado", <NomeUsuario key="g" usuario={usuarioPorId(c.gestorId)} mostrarFuncao />])
  } else {
    campos.push(["Fiscal", usuarioPorId(c.fiscalId)?.nome ?? "—"])
    campos.push(["Gestor", usuarioPorId(c.gestorId)?.nome ?? "—"])
  }
  return (
    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
      {campos.map(([rotulo, valor]) => (
        <div key={rotulo} className={rotulo === "Objeto" ? "sm:col-span-2" : undefined}>
          <dt className="text-xs text-grafite-600">{rotulo}</dt>
          <dd className="text-grafite-800">{valor}</dd>
        </div>
      ))}
    </dl>
  )
}

interface MarcoPrazo {
  data: string
  rotulo: string
  icone: LucideIcon
  alerta?: string
  passado?: boolean
}

/** Linha de prazos do contrato: OS, vigência, fiscalizações, medições e pagamentos (D24, item 12.2). */
export function LinhaPrazos({ contrato: c, medicoes }: { contrato: Contrato; medicoes: Medicao[] }) {
  const marcos: MarcoPrazo[] = [
    { data: c.vigenciaInicio, rotulo: "Início da vigência", icone: CalendarRange },
    { data: c.dataOS, rotulo: "Ordem de serviço emitida", icone: Hammer },
    {
      data: c.proximaFiscalizacao,
      rotulo: "Próxima fiscalização",
      icone: ClipboardCheck,
      alerta: c.proximaFiscalizacao < HOJE ? "Fiscalização atrasada" : descreverPrazo(c.proximaFiscalizacao).tom === "hoje" ? "Fiscalização hoje" : undefined,
    },
    {
      data: somarDiasCorridos(c.proximaFiscalizacao, c.periodicidadeFiscalizacaoDias),
      rotulo: "Fiscalização seguinte (pela periodicidade)",
      icone: ClipboardCheck,
    },
    { data: c.proximaMedicao, rotulo: "Data prevista da medição", icone: Ruler, alerta: c.proximaMedicao < HOJE ? "Medição atrasada" : undefined },
    { data: somarDiasCorridos(c.proximaMedicao, c.periodicidadeMedicaoDias), rotulo: "Medição seguinte (pela periodicidade)", icone: Ruler },
    { data: terminoPrevisto(c), rotulo: "Término previsto da execução", icone: Flag },
    {
      data: c.vigenciaFim,
      rotulo: "Fim da vigência",
      icone: CalendarCheck2,
      alerta:
        situacaoVigencia(c).tom === "alerta"
          ? `Vigência a vencer (alerta a partir de ${ANTECEDENCIA_ALERTA_VIGENCIA} dias)`
          : situacaoVigencia(c).tom === "vencida"
            ? "Vigência vencida"
            : undefined,
    },
  ]
  const aprovadasSemPagamento = medicoes.filter((m) => m.situacao === "aprovada")
  const ordenados = marcos.map((m) => ({ ...m, passado: m.data < HOJE && !m.alerta })).sort((a, b) => (a.data < b.data ? -1 : 1))
  return (
    <div className="space-y-4">
      {aprovadasSemPagamento.length ? (
        <p className="flex items-start gap-2 rounded-lg bg-ouro-100 px-3 py-2 text-sm text-grafite-800">
          <Banknote className="mt-0.5 size-4 shrink-0 text-ouro-700" aria-hidden />
          <span>
            <strong>Pagamento a registrar:</strong> medição{aprovadasSemPagamento.length > 1 ? "ões" : ""}{" "}
            {aprovadasSemPagamento.map((m) => `nº ${m.numero}`).join(", ")} aprovada{aprovadasSemPagamento.length > 1 ? "s" : ""} sem referência de
            pagamento.
          </span>
        </p>
      ) : null}
      <ol className="relative space-y-3 border-l-2 border-prata-300 pl-6">
        {ordenados.map((m) => {
          const Icone = m.icone
          return (
            <li key={`${m.rotulo}-${m.data}`} className="relative">
              <span
                className={cn(
                  "absolute top-0.5 -left-[35px] grid size-7 place-items-center rounded-full ring-4 ring-white",
                  m.alerta ? "bg-ouro-100 text-ouro-700" : m.passado ? "bg-prata-100 text-grafite-600" : "bg-celeste-200 text-marinho-900",
                )}
                aria-hidden
              >
                <Icone className="size-3.5" />
              </span>
              <div className={cn("flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-lg px-3 py-1.5", m.alerta && "bg-ouro-100/60")}>
                <span className={cn("text-sm font-semibold", m.passado ? "text-grafite-600" : "text-grafite-800")}>{m.rotulo}</span>
                {m.passado ? (
                  <span className="text-sm text-grafite-600 tabular">{formatarData(m.data)} · concluído</span>
                ) : (
                  <Prazo data={m.data} />
                )}
                {m.alerta ? (
                  <span className="flex w-full items-center gap-1 text-xs font-semibold text-ouro-700">
                    <CalendarClock className="size-3.5" aria-hidden /> {m.alerta}
                  </span>
                ) : null}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** Selo para funcionalidades fora do MVP (D24). */
export function SeloFase3({ children }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-prata-100 px-2 py-0.5 text-xs font-semibold text-grafite-800 ring-1 ring-grafite-600">
      <Lock className="size-3.5" aria-hidden /> {children ?? "Disponível na Fase 3"}
    </span>
  )
}
