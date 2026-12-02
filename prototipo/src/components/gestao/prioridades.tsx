"use client"

import { useState } from "react"
import {
  AlarmClock,
  CircleCheck,
  Clock,
  History,
  KeyRound,
  Pencil,
  RefreshCw,
  ShieldCheck,
  ShieldQuestion,
  Stamp,
} from "lucide-react"
import { toast } from "sonner"
import { BadgePrioridade, BadgeRevisaoPrioridade, BadgeSituacaoPrioridade } from "@/components/dpe/badges"
import { Aviso, Bloco, CabecalhoPagina, EstadoVazio, Prazo } from "@/components/dpe/comuns"
import { DialogoMotivo } from "@/components/dpe/dialogo-motivo"
import { Entrada, NumeroAnimado } from "@/components/dpe/movimento"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"
import { nomeFase } from "@/lib/dados/fluxos"
import { formatarData, formatarDataHora } from "@/lib/dominio/regras"
import { PRIORIDADES, type Prioridade, type Processo } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import {
  ORDEM_PRIORIDADES,
  criticasProvisorias,
  diasParaRatificar,
  filaHomologacao,
  limitesRevisao,
  prioridadePropostaNoHistorico,
  revisoesDePrioridade,
  rotulo,
} from "./calculos"
import { LinkProcesso } from "./comum"

/** Seleção de nova prioridade dentro do DialogoMotivo (motivo obrigatório). */
function DialogoNovaPrioridade({
  processo,
  titulo,
  descricao,
  rotuloConfirmar,
  excluir,
  efeito,
  gatilho,
  onConfirmar,
}: {
  processo: Processo
  titulo: string
  descricao: string
  rotuloConfirmar: string
  excluir: Prioridade[]
  efeito: (nova: Prioridade) => string
  gatilho: React.ReactNode
  onConfirmar: (nova: Prioridade, motivo: string) => void
}) {
  const opcoes = ORDEM_PRIORIDADES.filter((p) => !excluir.includes(p))
  const [nova, setNova] = useState<Prioridade>(opcoes[0])
  return (
    <DialogoMotivo
      gatilho={gatilho}
      titulo={titulo}
      descricao={descricao}
      rotuloConfirmar={rotuloConfirmar}
      efeito={efeito(nova)}
      onConfirmar={(motivo) => onConfirmar(nova, motivo)}
      extra={
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-grafite-800">Nova prioridade (atual: {PRIORIDADES[processo.prioridade]})</legend>
          <RadioGroup value={nova} onValueChange={(v) => setNova(v as Prioridade)} className="grid grid-cols-2 gap-2">
            {opcoes.map((p) => (
              <Label
                key={p}
                htmlFor={`np-${processo.id}-${p}`}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-grafite-600 p-2.5 has-[[data-state=checked]]:bg-celeste-200/50"
              >
                <RadioGroupItem id={`np-${processo.id}-${p}`} value={p} />
                <BadgePrioridade prioridade={p} />
              </Label>
            ))}
          </RadioGroup>
        </fieldset>
      }
    />
  )
}

export function Prioridades() {
  const { dados, sessao, atualizar, registrarEvento, registrarAuditoria } = useArmazem()
  const { unidadePorId, usuarioPorId } = useConsultas()
  const ehCpof = sessao.perfil === "CPO"
  const ehChefia = sessao.perfil === "CHE" || sessao.perfil === "SUB"
  const motivoSemAlcada = "Homologar, alterar e ratificar prioridade são atos do CPOF (D05, D06)."

  const criticas = criticasProvisorias(dados)
  const fila = filaHomologacao(dados)
  const revisoes = revisoesDePrioridade(dados)
  const lim = limitesRevisao(dados)
  const historico = dados.processos
    .flatMap((p) => p.eventos.filter((e) => e.tipo === "prioridade").map((e) => ({ e, p })))
    .sort((a, b) => (a.e.data < b.e.data ? 1 : -1))
    .slice(0, 6)

  function aplicar(
    p: Processo,
    nova: Prioridade,
    acao: string,
    titulo: string,
    detalhe: string,
    situacao: Processo["situacaoPrioridade"] = "homologada",
  ) {
    atualizar((d) => ({
      ...d,
      processos: d.processos.map((x) =>
        x.id === p.id
          ? { ...x, prioridade: nova, situacaoPrioridade: situacao, prazoRatificacao: situacao === "critica_provisoria" ? x.prazoRatificacao : undefined }
          : x,
      ),
    }))
    registrarEvento(p.id, { tipo: "prioridade", titulo, detalhe, destaque: nova !== p.prioridade })
    registrarAuditoria(acao, rotulo(p), `${PRIORIDADES[p.prioridade]} → ${PRIORIDADES[nova]} · ${detalhe}`)
    toast.success(titulo, { description: `${rotulo(p)} · ${p.titulo}` })
  }

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        faixa
        trilha={[{ rotulo: "Início", href: "/inicio" }, { rotulo: "Prioridades" }]}
        titulo="Prioridades · homologação e ratificação"
        descricao="A DPE propõe a prioridade na triagem; o CPOF homologa ou altera. Em risco imediato, a Chefia aplica crítica provisória, que o CPOF ratifica em 2 dias úteis (D05, D06)."
      >
        <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { r: "Críticas provisórias a ratificar", v: criticas.length, ic: KeyRound },
            { r: "Aguardando homologação", v: fila.length, ic: ShieldQuestion },
            { r: "Revisões periódicas (D15)", v: revisoes.length, ic: RefreshCw },
          ].map((k) => (
            <div key={k.r} className="flex items-center gap-3 border-l-2 border-ouro-500 pl-3">
              <k.ic className="size-5 text-ouro-500" aria-hidden />
              <div>
                <dt className="text-xs text-celeste-200">{k.r}</dt>
                <dd className="text-2xl font-semibold text-white">
                  <NumeroAnimado valor={k.v} />
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </CabecalhoPagina>

      {!ehCpof ? (
        <Aviso tom="info" icone={ShieldCheck} titulo="Você acompanha a fila do CPOF">
          {motivoSemAlcada} A Chefia e a Subchefia registram aqui a proposta de manter ou alterar nas revisões periódicas (D15).
        </Aviso>
      ) : null}

      <Bloco
        icone={KeyRound}
        titulo="Críticas provisórias a ratificar"
        descricao="Prazo de 2 dias úteis. Vencido o prazo, a prioridade continua crítica e o alerta segue para Chefia e CPOF (D06)."
      >
        {criticas.length ? (
          <ul className="space-y-3">
            {criticas.map((p, i) => {
              const d = diasParaRatificar(p) ?? 0
              const vencida = d < 0
              const aplicacao = p.eventos.find((e) => e.tipo === "prioridade" && e.titulo.toLowerCase().includes("provisória"))
              return (
                <li key={p.id}>
                  <Entrada indice={i}>
                    <article
                      className={cn("rounded-xl border p-4", vencida ? "border-vermelho-700 bg-vermelho-100/40" : "border-prata-300")}
                      aria-labelledby={`cp-${p.id}`}
                    >
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0">
                          <p className="flex flex-wrap items-center gap-2">
                            <BadgePrioridade prioridade={p.prioridade} />
                            <BadgeSituacaoPrioridade processo={p} />
                            <LinkProcesso processo={p} />
                          </p>
                          <h3 id={`cp-${p.id}`} className="mt-1.5 font-semibold text-grafite-800">{p.titulo}</h3>
                          <p className="text-sm text-grafite-600">
                            {unidadePorId(p.unidadeDemandanteId)?.sigla} · {p.municipio} · {nomeFase(p.faseAtual)}
                          </p>
                          {aplicacao ? (
                            <p className="mt-1 text-sm text-grafite-800">
                              Aplicada por {usuarioPorId(aplicacao.autorId)?.nome} em {formatarDataHora(aplicacao.data)}
                              {aplicacao.detalhe ? ` · ${aplicacao.detalhe}` : ""}
                            </p>
                          ) : null}
                        </div>
                        <div
                          className={cn(
                            "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold",
                            vencida ? "bg-vermelho-700 text-white" : d === 0 ? "bg-ouro-100 text-ouro-700" : "bg-prata-100 text-marinho-900",
                          )}
                        >
                          {vencida ? <AlarmClock className="size-4" aria-hidden /> : <Clock className="size-4" aria-hidden />}
                          <span>
                            {vencida
                              ? `Ratificação vencida há ${-d} dia(s) útil(eis) · continua crítica`
                              : d === 0
                                ? "Vence hoje"
                                : `Faltam ${d} dia(s) útil(eis)`}
                            <span className="block text-xs font-normal">até {formatarData(p.prazoRatificacao)}</span>
                          </span>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-prata-100 pt-3">
                        <Button
                          disabled={!ehCpof}
                          onClick={() => aplicar(p, "critica", "prioridade.ratificar", "Prioridade crítica ratificada pelo CPOF", "Crítica provisória confirmada (D06)")}
                        >
                          <Stamp aria-hidden /> Ratificar crítica
                        </Button>
                        <DialogoNovaPrioridade
                          processo={p}
                          titulo="Reclassificar prioridade"
                          descricao={`${rotulo(p)} · ${p.titulo}`}
                          rotuloConfirmar="Reclassificar"
                          excluir={["critica"]}
                          efeito={(n) => `A prioridade passa de Crítica (provisória) para ${PRIORIDADES[n]}, homologada pelo CPOF. O histórico da crítica provisória é preservado.`}
                          onConfirmar={(n, motivo) =>
                            aplicar(p, n, "prioridade.reclassificar", `Crítica provisória reclassificada pelo CPOF: ${PRIORIDADES[n]}`, `Motivo: ${motivo}`)
                          }
                          gatilho={
                            <Button variant="outline" disabled={!ehCpof}>
                              <Pencil aria-hidden /> Reclassificar
                            </Button>
                          }
                        />
                        {!ehCpof ? <p className="text-xs text-grafite-600">{motivoSemAlcada}</p> : null}
                      </div>
                    </article>
                  </Entrada>
                </li>
              )
            })}
          </ul>
        ) : (
          <EstadoVazio icone={CircleCheck} titulo="Nenhuma crítica provisória pendente" descricao="Quando a Chefia aplicar prioridade crítica provisória, ela aparece aqui com a contagem de 2 dias úteis." />
        )}
      </Bloco>

      <Bloco
        icone={ShieldQuestion}
        titulo="Aguardando homologação"
        descricao="Processos aceitos com prioridade proposta pela DPE, na ordem da fila (D14)"
      >
        {fila.length ? (
          <ul className="divide-y divide-prata-100">
            {fila.map((p) => {
              const proposta = prioridadePropostaNoHistorico(p)
              const alvo = proposta ?? p.prioridade
              return (
                <li key={p.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2">
                      <LinkProcesso processo={p} />
                      <BadgePrioridade prioridade={p.prioridade} />
                      <BadgeSituacaoPrioridade processo={p} />
                    </p>
                    <p className="mt-1 font-medium text-grafite-800">{p.titulo}</p>
                    <p className="text-sm text-grafite-600">
                      {unidadePorId(p.unidadeDemandanteId)?.sigla} · aceito em {formatarData(p.aceitacao)} · urgência informada{" "}
                      {p.urgenciaInformada ? PRIORIDADES[p.urgenciaInformada].toLowerCase() : "—"}
                    </p>
                    <p className="text-sm text-grafite-800">
                      {proposta && proposta !== p.prioridade ? (
                        <>
                          Proposta de revisão da DPE: <strong>{PRIORIDADES[p.prioridade]} → {PRIORIDADES[proposta]}</strong>
                        </>
                      ) : (
                        <>Proposta da triagem: <strong>{PRIORIDADES[p.prioridade]}</strong></>
                      )}
                      {p.prazoExterno ? (
                        <>
                          {" "}· <Prazo data={p.prazoExterno.data} natureza={p.prazoExterno.natureza} className="text-xs" />
                        </>
                      ) : null}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Button
                      disabled={!ehCpof}
                      onClick={() =>
                        aplicar(
                          p,
                          alvo,
                          "prioridade.homologar",
                          `Prioridade homologada pelo CPOF: ${PRIORIDADES[alvo]}`,
                          alvo !== p.prioridade ? "Proposta de revisão da DPE homologada" : "Proposta da DPE mantida",
                        )
                      }
                    >
                      <Stamp aria-hidden /> Homologar {PRIORIDADES[alvo].toLowerCase()}
                    </Button>
                    <DialogoNovaPrioridade
                      processo={p}
                      titulo="Alterar prioridade"
                      descricao={`${rotulo(p)} · ${p.titulo}`}
                      rotuloConfirmar="Alterar e homologar"
                      excluir={[p.prioridade]}
                      efeito={(n) => `A prioridade passa de ${PRIORIDADES[p.prioridade]} para ${PRIORIDADES[n]}, homologada pelo CPOF, e a fila é reordenada (D14).`}
                      onConfirmar={(n, motivo) =>
                        aplicar(p, n, "prioridade.alterar", `Prioridade alterada pelo CPOF: ${PRIORIDADES[p.prioridade]} → ${PRIORIDADES[n]}`, `Motivo: ${motivo}`)
                      }
                      gatilho={
                        <Button variant="outline" disabled={!ehCpof}>
                          <Pencil aria-hidden /> Alterar prioridade
                        </Button>
                      }
                    />
                    {!ehCpof ? <p className="w-full text-xs text-grafite-600 lg:text-right">{motivoSemAlcada}</p> : null}
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <EstadoVazio icone={CircleCheck} titulo="Nada aguardando homologação" />
        )}
      </Bloco>

      <Bloco
        icone={RefreshCw}
        titulo="Revisão solicitada"
        descricao={`Revisão periódica (D15): crítica há ${lim.critica}+ dias ou alta há ${lim.alta}+ dias na mesma prioridade. Nunca rebaixa sozinha.`}
      >
        {revisoes.length ? (
          <ul className="divide-y divide-prata-100">
            {revisoes.map((r) => (
              <li key={r.processo.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2">
                    <LinkProcesso processo={r.processo} />
                    <BadgePrioridade prioridade={r.processo.prioridade} />
                    <BadgeRevisaoPrioridade />
                  </p>
                  <p className="mt-1 font-medium text-grafite-800">{r.processo.titulo}</p>
                  <p className="text-sm text-grafite-600">
                    {PRIORIDADES[r.processo.prioridade]} desde {formatarData(r.desde)} · {r.dias} dias (limite {r.limite}) · {nomeFase(r.processo.faseAtual)}
                  </p>
                </div>
                {ehChefia ? (
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <DialogoMotivo
                      titulo="Manter prioridade"
                      descricao={`${rotulo(r.processo)} · ${r.processo.titulo}`}
                      rotuloConfirmar="Registrar manutenção"
                      efeito={`A prioridade ${PRIORIDADES[r.processo.prioridade]} é mantida e a contagem da revisão periódica recomeça hoje.`}
                      onConfirmar={(motivo) =>
                        aplicar(r.processo, r.processo.prioridade, "prioridade.revisao.manter", "Revisão periódica: prioridade mantida pela DPE", `Motivo: ${motivo}`)
                      }
                      gatilho={
                        <Button variant="outline">
                          <CircleCheck aria-hidden /> Manter
                        </Button>
                      }
                    />
                    <DialogoNovaPrioridade
                      processo={r.processo}
                      titulo="Propor alteração ao CPOF"
                      descricao={`${rotulo(r.processo)} · ${r.processo.titulo}`}
                      rotuloConfirmar="Enviar proposta"
                      excluir={[r.processo.prioridade]}
                      efeito={(n) => `A prioridade continua ${PRIORIDADES[r.processo.prioridade]} até o CPOF homologar a proposta de ${PRIORIDADES[n]} (D05, D15).`}
                      onConfirmar={(n, motivo) =>
                        aplicar(
                          r.processo,
                          r.processo.prioridade,
                          "prioridade.revisao.propor",
                          `Proposta de revisão da prioridade: ${PRIORIDADES[r.processo.prioridade]} → ${PRIORIDADES[n]}`,
                          `Motivo: ${motivo} · aguarda homologação do CPOF`,
                          "aguardando_homologacao",
                        )
                      }
                      gatilho={
                        <Button>
                          <Pencil aria-hidden /> Propor alteração
                        </Button>
                      }
                    />
                  </div>
                ) : (
                  <p className="max-w-xs text-xs text-grafite-600">A DPE registra a proposta de manter ou alterar. Alteração volta para a sua fila de homologação.</p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <EstadoVazio icone={CircleCheck} titulo="Nenhuma revisão periódica pendente" />
        )}
      </Bloco>

      <Bloco icone={History} titulo="Decisões recentes de prioridade" descricao="Últimos registros na linha do tempo dos processos">
        <ol className="space-y-3">
          {historico.map(({ e, p }) => (
            <li key={`${p.id}-${e.id}`} className="flex gap-3">
              <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", e.destaque ? "bg-ouro-700" : "bg-marinho-700")} aria-hidden />
              <div className="min-w-0">
                <p className="text-sm text-grafite-800">{e.titulo}</p>
                <p className="text-xs text-grafite-600">
                  <LinkProcesso processo={p} /> · {usuarioPorId(e.autorId)?.nome} · <time dateTime={e.data}>{formatarDataHora(e.data)}</time>
                  {e.detalhe ? ` · ${e.detalhe}` : ""}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Bloco>
    </div>
  )
}
