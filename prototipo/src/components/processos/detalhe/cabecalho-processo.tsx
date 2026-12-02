"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"
import { toast } from "sonner"
import { ChevronRight, ExternalLink, Info, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { BadgeEstado, BadgeNivelAcesso, BadgePrioridade, BadgeSituacaoPrioridade } from "@/components/dpe/badges"
import { AvatarUsuario, NomeUsuario, Prazo } from "@/components/dpe/comuns"
import { cn } from "@/lib/utils"
import { FLUXOS, nomeFase } from "@/lib/dados/fluxos"
import { formatarData } from "@/lib/dominio/regras"
import { ESTADOS, NIVEIS_ACESSO, type Processo } from "@/lib/dominio/tipos"
import { podeAcessar } from "@/lib/dominio/navegacao"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { TextoUrgencia } from "../comuns"
import { ehNaoAceita, prazoCritico, type Visao } from "../regras"
import { BotaoProximaAcao, PainelAcoes, useProximaAcao } from "./acoes"

function assinarRolagem(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true })
  return () => window.removeEventListener("scroll", cb)
}
const useCondensado = () =>
  useSyncExternalStore(
    assinarRolagem,
    () => window.scrollY > 120,
    () => false,
  )

/** Prioridade conforme o perfil: demandante vê a urgência informada enquanto não há homologação (D05, 08 VAL-22). */
function Prioridade({ processo, visao }: { processo: Processo; visao: Visao }) {
  const homologadaOuAguardando = processo.numero && (processo.situacaoPrioridade === "homologada" || processo.situacaoPrioridade === "aguardando_homologacao")
  const semProposta = !processo.numero && (processo.estado === "enviado" || processo.estado === "rascunho" || processo.estado === "devolvido" || (processo.nivelTriagem ?? 1) < 2) && processo.situacaoPrioridade !== "critica_provisoria"
  if ((visao === "demandante" && !homologadaOuAguardando) || semProposta) return <TextoUrgencia urgencia={processo.urgenciaInformada} />
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <BadgePrioridade prioridade={processo.prioridade} />
      <BadgeSituacaoPrioridade processo={processo} />
    </span>
  )
}

export function CabecalhoProcesso({
  processo,
  visao,
  contexto,
  abrirConcluirFase,
}: {
  processo: Processo
  visao: Visao
  contexto: "processos" | "solicitacoes"
  abrirConcluirFase: () => void
}) {
  const { usuarioPorId, unidadePorId } = useConsultas()
  const { sessao } = useArmazem()
  const condensado = useCondensado()
  const proxima = useProximaAcao(processo)
  const identificador = processo.numero ?? (processo.protocolo || "Rascunho")
  const unidade = unidadePorId(processo.unidadeDemandanteId)
  const responsavel = usuarioPorId(processo.responsavelId)
  const prazo = prazoCritico(processo)
  const metadados = visao === "metadados"
  const titulo = metadados ? "Conteúdo oculto para o administrador" : processo.titulo
  const encerrado = ["cancelado", "encerrado", "arquivado"].includes(processo.estado)
  const trilha =
    contexto === "solicitacoes"
      ? { href: "/solicitacoes", rotulo: "Minhas solicitações" }
      : processo.numero
        ? { href: "/processos", rotulo: "Processos" }
        : { href: "/triagem", rotulo: "Triagem" }

  const estado = (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={processo.motivoEstado ? 0 : -1} className="rounded-full">
          <BadgeEstado estado={processo.estado} prazo={processo.prazoEstado} nivelTriagem={processo.nivelTriagem} />
        </span>
      </TooltipTrigger>
      {processo.motivoEstado ? <TooltipContent className="max-w-xs">Motivo: {processo.motivoEstado}</TooltipContent> : null}
    </Tooltip>
  )

  return (
    <>
      <header
        className={cn(
          "sticky top-16 z-20 -mx-4 border-l-4 border-ouro-500 bg-white px-4 md:mx-0 md:rounded-xl md:px-6",
          condensado ? "elev-2 py-2" : "elev-2 py-5",
        )}
      >
        {condensado ? (
          <div className="flex min-w-0 items-center gap-3">
            <p className="min-w-0 flex-1 truncate text-sm">
              <span className="font-mono font-semibold text-marinho-900">{identificador}</span>
              <span className="text-grafite-600"> · {titulo}</span>
            </p>
            <span className="hidden items-center gap-2 md:flex">
              <BadgeEstado estado={processo.estado} prazo={processo.prazoEstado} compacto nivelTriagem={processo.nivelTriagem} />
              <Prioridade processo={processo} visao={visao} />
            </span>
            {prazo ? <Prazo data={prazo.data} className="hidden text-xs lg:inline-flex" /> : null}
            {responsavel ? (
              <span className="hidden lg:inline-flex" title={`${responsavel.posto} ${responsavel.nome}`}>
                <AvatarUsuario usuario={responsavel} tamanho="sm" />
                <span className="sr-only">
                  Responsável: {responsavel.posto} {responsavel.nome}
                </span>
              </span>
            ) : null}
            {!encerrado && visao === "completa" && processo.numero ? (
              <BotaoProximaAcao processo={processo} abrirConcluirFase={abrirConcluirFase} compacto className="hidden max-w-72 md:inline-flex" />
            ) : null}
          </div>
        ) : (
          <div className="space-y-3">
            <nav aria-label="Trilha de navegação">
              <ol className="flex flex-wrap items-center gap-1 text-sm text-grafite-600">
                <li className="flex items-center gap-1">
                  <Link href={trilha.href} className="underline-offset-4 hover:underline">
                    {trilha.rotulo}
                  </Link>
                  <ChevronRight className="size-3.5" aria-hidden />
                </li>
                <li aria-current="page">{identificador}</li>
              </ol>
            </nav>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="font-mono text-2xl leading-8 font-semibold tracking-tight text-marinho-900">{identificador}</h1>
                <p className={cn("text-lg leading-6 font-medium", metadados ? "text-grafite-600 italic" : "text-grafite-800")}>{titulo}</p>
                <p className="mt-1 text-sm text-grafite-600">
                  {unidade?.sigla} · {processo.municipio} · Fluxo {processo.fluxo} ({FLUXOS[processo.fluxo].nome}, {FLUXOS[processo.fluxo].versao})
                  {!processo.numero && processo.protocolo ? " · número DPE gerado só na aceitação (D04)" : ""}
                </p>
              </div>
              <div className="flex flex-col items-start gap-1.5 sm:items-end">
                {processo.sei ? (
                  <Button
                    variant="link"
                    size="sm"
                    className="h-auto p-0 font-mono"
                    onClick={() => toast.info("Link do SEI simulado", { description: `Processo ${processo.sei} (número fictício)` })}
                  >
                    SEI {processo.sei} <ExternalLink aria-hidden />
                  </Button>
                ) : (
                  <span className="text-sm text-grafite-600">SEI não informado</span>
                )}
                {processo.nivelAcesso > 1 ? (
                  <BadgeNivelAcesso nivel={processo.nivelAcesso} />
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-grafite-600">
                    <Lock className="size-3.5" aria-hidden /> {NIVEIS_ACESSO[1]}
                  </span>
                )}
              </div>
            </div>

            <div className="grid gap-3 border-t border-prata-100 pt-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="min-w-0">
                <p className="text-xs font-medium tracking-wide text-grafite-600 uppercase">Fase atual</p>
                <p className="text-base font-semibold text-marinho-900">{nomeFase(processo.faseAtual)}</p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  {estado}
                  {ehNaoAceita(processo) ? <span className="text-xs font-semibold text-vermelho-700">Não aceita</span> : null}
                </div>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium tracking-wide text-grafite-600 uppercase">Prioridade</p>
                <div className="mt-1">
                  <Prioridade processo={processo} visao={visao} />
                </div>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium tracking-wide text-grafite-600 uppercase">Prazo crítico</p>
                {prazo && !encerrado ? (
                  <div className="mt-1">
                    <Prazo data={prazo.data} natureza={prazo.natureza} />
                    {!prazo.natureza ? <p className="line-clamp-1 text-xs text-grafite-600">{prazo.rotulo}</p> : null}
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-grafite-600">Sem prazo em aberto</p>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium tracking-wide text-grafite-600 uppercase">
                  {processo.numero ? "Responsável principal" : "Técnico da triagem"}
                </p>
                <div className="mt-1">
                  <NomeUsuario usuario={responsavel} mostrarFuncao />
                </div>
              </div>
            </div>

            {!encerrado && visao === "completa" && processo.numero ? (
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-prata-100 pt-3">
                <BotaoProximaAcao processo={processo} abrirConcluirFase={abrirConcluirFase} className="hidden max-w-full md:inline-flex" />
                <PainelAcoes processo={processo} abrirConcluirFase={abrirConcluirFase} />
              </div>
            ) : null}
            {!processo.numero && ["enviado", "em_triagem"].includes(processo.estado) && podeAcessar(sessao.perfil, "/triagem") ? (
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-prata-100 pt-3">
                <p className="mr-auto text-sm text-grafite-600">As decisões desta solicitação são feitas na fila de triagem, no nível em que ela está.</p>
                <Button asChild>
                  <Link href="/triagem">Abrir na triagem</Link>
                </Button>
              </div>
            ) : null}
          </div>
        )}
      </header>

      {encerrado ? (
        <div role="status" className="flex items-center gap-2 rounded-lg bg-prata-100 px-4 py-2.5 text-sm text-grafite-800 ring-1 ring-prata-300">
          <Info className="size-4 shrink-0" aria-hidden />
          {ESTADOS[processo.estado]} em {formatarData(processo.ultimaMovimentacao)}. Somente leitura.
          {processo.motivoEstado ? ` Motivo: ${processo.motivoEstado}` : ""}
        </div>
      ) : null}

      {!encerrado && visao === "completa" && processo.numero && proxima.tipo ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-prata-300 bg-white p-3 md:hidden">
          <BotaoProximaAcao processo={processo} abrirConcluirFase={abrirConcluirFase} className="w-full" />
        </div>
      ) : null}
    </>
  )
}
