"use client"

import Link from "next/link"
import { useMemo } from "react"
import { AlarmClock, CalendarDays, ChevronRight, CircleCheck, ClipboardCheck, CloudUpload, MapPin, Smartphone, WifiOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { BadgeSincronizacao } from "@/components/dpe/badges"
import { Aviso } from "@/components/dpe/comuns"
import { cn } from "@/lib/utils"
import { HOJE, diasCorridosEntre, formatarData, formatarDataHora } from "@/lib/dominio/regras"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { ehChefia, somarDiasCorridos, type NcCompleta } from "@/components/contratos/modelo"
import { AnuncioCampo, BarraCampo, ContainerCampo, InterruptorConexao } from "./barra-campo"
import { PrepararVistoria } from "./preparar-vistoria"
import { descreverHoras, horasEntre, pacotePronto, parametroNumero, registrosDaVistoria, ultimoEnvio, type VistoriaCampo } from "./modelo-campo"
import { useAgora, useCampo } from "./use-campo"

const SITUACAO = {
  agendada: { texto: "Agendada", classe: "bg-celeste-200 text-marinho-900", icone: CalendarDays },
  preparada: { texto: "Preparada", classe: "bg-verde-100 text-verde-700", icone: Smartphone },
  em_campo: { texto: "Em campo", classe: "bg-ouro-100 text-ouro-700", icone: ClipboardCheck },
  concluida: { texto: "Concluída", classe: "bg-verde-700 text-white", icone: CircleCheck },
} as const

function rotuloDia(data: string) {
  const d = diasCorridosEntre(HOJE, data)
  if (d === 0) return "Hoje"
  if (d === 1) return "Amanhã"
  if (d === -1) return "Ontem"
  return formatarData(data)
}

/** Tela 8 · agenda de vistorias do fiscal, estado de conexão e pendências no aparelho (D20, D34). */
export function AgendaCampo() {
  const { dados, usuario, sessao } = useArmazem()
  const { processoPorId, rotuloProcesso, usuarioPorId } = useConsultas()
  const campo = useCampo()
  const agora = useAgora()
  const chefia = ehChefia(sessao.perfil)
  const ncs = dados.naoConformidades as NcCompleta[]
  const limiteDias = parametroNumero(dados.parametros, "campo.offline", 7)

  const vistorias = useMemo(
    () =>
      (dados.vistorias as VistoriaCampo[])
        .filter((v) => chefia || v.fiscalId === usuario.id)
        .sort((a, b) => {
          const ca = a.situacao === "concluida" ? 1 : 0
          const cb = b.situacao === "concluida" ? 1 : 0
          if (ca !== cb) return ca - cb
          return a.data < b.data ? -1 : 1
        }),
    [dados.vistorias, chefia, usuario.id],
  )
  const minhas = vistorias.filter((v) => v.fiscalId === usuario.id)
  const idsMinhas = minhas.map((v) => v.id)
  const registros = minhas.flatMap((v) => registrosDaVistoria(v, ncs))
  const noAparelho = registros.filter((r) => r.situacao === "no_aparelho" || r.situacao === "enviando")
  const comPendencia = minhas.filter((v) => registrosDaVistoria(v, ncs).some((r) => r.situacao === "no_aparelho"))
  const envios = minhas.map(ultimoEnvio).filter((x): x is string => Boolean(x)).sort()
  const ultimaSinc = envios[envios.length - 1]
  const maisAntigo = comPendencia.map(ultimoEnvio).filter((x): x is string => Boolean(x)).sort()[0]
  const horasPendente = maisAntigo ? horasEntre(maisAntigo, agora) : 0
  const diasSemSinc = ultimaSinc ? horasEntre(ultimaSinc, agora) / 24 : 0
  const limiteAte = ultimaSinc ? somarDiasCorridos(ultimaSinc.slice(0, 10), limiteDias) : undefined
  const bloqueado = minhas.some(pacotePronto) && diasSemSinc > limiteDias

  return (
    <ContainerCampo>
      <BarraCampo
        titulo="Campo"
        subtitulo={`${usuario.posto} ${usuario.nome} · ${vistorias.length} vistoria${vistorias.length === 1 ? "" : "s"}`}
        offline={campo.offline}
      >
        <div className="mt-3">
          <InterruptorConexao offline={campo.offline} onAlternar={(v) => campo.alternarConexao(v, idsMinhas)} />
        </div>
      </BarraCampo>

      <div className="space-y-4 rounded-b-xl bg-white p-4">
        <AnuncioCampo texto={campo.anuncio} />

        <section aria-labelledby="sinc-titulo" className="rounded-xl border border-prata-300 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="sinc-titulo" className="text-sm font-semibold text-grafite-800">
                Registros no aparelho
              </h2>
              <p className="text-3xl leading-10 font-semibold text-marinho-900 tabular">{noAparelho.length}</p>
            </div>
            {noAparelho.length ? <BadgeSincronizacao situacao="no_aparelho" /> : <BadgeSincronizacao situacao="enviado" />}
          </div>
          <dl className="mt-2 space-y-1 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-grafite-600">Última sincronização</dt>
              <dd className="text-grafite-800 tabular">{ultimaSinc ? formatarDataHora(ultimaSinc) : "Nenhuma ainda"}</dd>
            </div>
            {noAparelho.length && maisAntigo ? (
              <div className="flex justify-between gap-2">
                <dt className="text-grafite-600">Sem envio há</dt>
                <dd className={cn("tabular", horasPendente > 24 ? "font-semibold text-ouro-700" : "text-grafite-800")}>{descreverHoras(horasPendente)}</dd>
              </div>
            ) : null}
            {limiteAte ? (
              <div className="flex justify-between gap-2">
                <dt className="text-grafite-600">Limite offline</dt>
                <dd className="text-grafite-800 tabular">
                  {limiteDias} dias (até {formatarData(limiteAte)})
                </dd>
              </div>
            ) : null}
          </dl>
          {campo.envio ? (
            <div className="mt-3 space-y-1">
              <p className="text-sm text-grafite-800 tabular">
                Enviando {Math.min(campo.envio.feitos + 1, campo.envio.total)} de {campo.envio.total}
              </p>
              <Progress
                value={(campo.envio.feitos / campo.envio.total) * 100}
                aria-label="Envio dos registros"
                className="h-3 bg-prata-100 ring-1 ring-prata-300"
              />
            </div>
          ) : null}
          <Button className="mt-3 min-h-11 w-full" disabled={Boolean(campo.envio)} onClick={() => campo.enviarPendentes(idsMinhas)}>
            {campo.offline ? <WifiOff aria-hidden /> : <CloudUpload aria-hidden />} Enviar pendentes
          </Button>
          {campo.offline ? (
            <p className="mt-2 text-xs text-grafite-600">Sem conexão: os registros continuam guardados no aparelho e são enviados sozinhos quando a conexão voltar.</p>
          ) : null}
          {noAparelho.length ? (
            <details className="mt-3 text-sm">
              <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-royal-600">Ver o que está no aparelho</summary>
              <ul className="space-y-2">
                {noAparelho.map((r) => (
                  <li key={r.chave} className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-grafite-800">{r.rotulo}</span>
                    <BadgeSincronizacao situacao={r.situacao} />
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
        </section>

        {bloqueado ? (
          <Aviso tom="erro" titulo={`Limite de ${limiteDias} dias sem sincronizar atingido`}>
            Conecte-se e entre novamente para continuar. Seus registros estão guardados e não serão apagados (D20).
          </Aviso>
        ) : noAparelho.length && horasPendente > 24 ? (
          <Aviso tom="alerta" titulo={`${noAparelho.length} registro${noAparelho.length === 1 ? "" : "s"} sem enviar há mais de 24 h`}>
            Conecte-se para enviar (D20).
            {diasSemSinc >= limiteDias - 1 ? " Amanhã será preciso conectar e entrar de novo para continuar registrando." : ""}
          </Aviso>
        ) : null}

        <section aria-labelledby="agenda-titulo" className="space-y-3">
          <h2 id="agenda-titulo" className="text-lg font-semibold text-marinho-900">
            Agenda de vistorias
          </h2>
          {chefia ? <p className="text-sm text-grafite-600">Chefia e Subchefia veem as vistorias de todos os fiscais, em leitura.</p> : null}
          {vistorias.length === 0 ? (
            <div className="rounded-xl border border-dashed border-prata-300 p-6 text-center">
              <p className="font-semibold text-marinho-900">Nenhuma vistoria agendada para você</p>
              <p className="mt-1 text-sm text-grafite-600">Prepare a vistoria com internet antes de sair. As vistorias agendadas aparecem aqui.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {vistorias.map((v) => {
                const s = SITUACAO[v.situacao]
                const Icone = s.icone
                const pronta = pacotePronto(v)
                const minha = v.fiscalId === usuario.id
                const pend = registrosDaVistoria(v, ncs).filter((r) => r.situacao === "no_aparelho").length
                const atrasada = v.situacao !== "concluida" && v.data < HOJE
                const podeAbrir = !campo.offline || pronta || v.situacao === "concluida"
                const env = ultimoEnvio(v)
                return (
                  <li key={v.id} className={cn("elev-1 rounded-xl border-l-4 bg-white p-4", atrasada ? "border-vermelho-700" : "border-transparent")}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className={cn("text-sm font-semibold tabular", atrasada ? "text-vermelho-700" : "text-royal-600")}>
                        {atrasada ? <AlarmClock className="mr-1 inline size-4" aria-hidden /> : null}
                        {rotuloDia(v.data)}
                        {atrasada ? " · atrasada" : ""}
                      </p>
                      <span className={cn("inline-flex min-h-6 items-center gap-1 rounded-full px-2.5 text-xs font-semibold", s.classe)}>
                        <Icone className="size-3.5" aria-hidden /> {s.texto}
                      </span>
                    </div>
                    <h3 className="mt-1 font-semibold text-marinho-900">{v.titulo}</h3>
                    <p className="text-sm text-grafite-600 tabular">{rotuloProcesso(processoPorId(v.processoId))}</p>
                    <p className="mt-1 flex items-start gap-1.5 text-sm text-grafite-800">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-marinho-700" aria-hidden /> {v.endereco}
                    </p>
                    {!minha ? <p className="mt-1 text-sm text-grafite-600">Fiscal: {usuarioPorId(v.fiscalId)?.nome}</p> : null}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      {v.situacao !== "concluida" ? (
                        pronta ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-verde-100 px-2 py-0.5 font-semibold text-verde-700">
                            <CircleCheck className="size-3.5" aria-hidden /> Pronta para uso offline
                            {env ? ` · até ${formatarData(somarDiasCorridos(env.slice(0, 10), limiteDias))}` : ""}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md bg-prata-100 px-2 py-0.5 font-semibold text-grafite-800 ring-1 ring-grafite-600">
                            <Smartphone className="size-3.5" aria-hidden /> Ainda não baixada
                          </span>
                        )
                      ) : null}
                      {pend ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-prata-100 px-2 py-0.5 font-semibold text-grafite-600">
                          <Smartphone className="size-3.5" aria-hidden /> {pend} no aparelho
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {minha && v.situacao !== "concluida" ? (
                        <PrepararVistoria
                          vistoria={v}
                          offline={campo.offline}
                          rotulo={pronta ? "Atualizar pacote" : "Preparar vistoria"}
                          onPreparada={(nova) =>
                            campo.atualizarVistoria(v.id, (x) => ({
                              ...x,
                              situacao: nova.situacao,
                              pacoteBaixadoEm: nova.pacoteBaixadoEm,
                              ultimoEnvio: nova.ultimoEnvio,
                            }))
                          }
                        />
                      ) : null}
                      {podeAbrir ? (
                        <Button asChild className="min-h-11 flex-1">
                          <Link href={`/campo/${v.id}`}>
                            {v.situacao === "concluida" ? "Ver relatório" : minha ? "Abrir vistoria" : "Ver vistoria"}
                            <span className="sr-only">: {v.titulo}</span>
                            <ChevronRight aria-hidden />
                          </Link>
                        </Button>
                      ) : (
                        <Button className="min-h-11 flex-1" disabled>
                          Abrir vistoria
                        </Button>
                      )}
                    </div>
                    {!podeAbrir ? (
                      <p className="mt-2 text-xs text-grafite-600">Sem conexão: esta vistoria não foi baixada. Prepare a vistoria com internet antes de sair.</p>
                    ) : null}
                    {campo.offline && minha && v.situacao !== "concluida" ? (
                      <p className="mt-2 text-xs text-grafite-600">Preparar exige conexão.</p>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </ContainerCampo>
  )
}
