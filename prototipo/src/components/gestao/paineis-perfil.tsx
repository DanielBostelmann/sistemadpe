"use client"

import Link from "next/link"
import { useMemo } from "react"
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarCheck2,
  CalendarClock,
  CircleCheck,
  ClipboardList,
  DatabaseBackup,
  FilePlus2,
  FileSignature,
  Hourglass,
  Inbox,
  KeyRound,
  ListChecks,
  MapPin,
  ScanSearch,
  Settings,
  Share2,
  ShieldCheck,
  ShieldQuestion,
  ShieldX,
  SlidersHorizontal,
  Smartphone,
  TimerReset,
  Undo2,
  UserRoundCheck,
} from "lucide-react"
import { BadgeEstado, BadgePrioridade, BadgeSituacaoPrioridade } from "@/components/dpe/badges"
import { Aviso, Bloco, EstadoVazio, NomeUsuario, Prazo } from "@/components/dpe/comuns"
import { CartaoKpi } from "@/components/dpe/kpi"
import { Entrada, NumeroAnimado } from "@/components/dpe/movimento"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { nomeFase } from "@/lib/dados/fluxos"
import { HOJE, compararFila, diasCorridosEntre, formatarData, formatarDataHora, formatarMoeda, podeAprovarMedicao } from "@/lib/dominio/regras"
import { PERFIS, PRIORIDADES } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import {
  cargaDoUsuario,
  criticasProvisorias,
  diasParaRatificar,
  filaHomologacao,
  revisoesDePrioridade,
  rotulo,
  somarDiasCorridos,
  vencimentosContratuais,
  ROTULOS_VENCIMENTO,
} from "./calculos"
import { FaixaBoasVindas, LinkProcesso, primeiroNome, useSaudacao } from "./comum"

const botaoSobreMarinho =
  "inline-flex h-10 items-center gap-2 rounded-lg bg-ouro-500 px-4 text-sm font-semibold text-marinho-900 shadow-[0_1px_2px_rgba(10,26,51,.18)] transition-colors hover:bg-ouro-100"
const botaoSecundarioMarinho =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-celeste-400 bg-marinho-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-marinho-800"

function CartaoVidro({ titulo, children, acoes }: { titulo: React.ReactNode; children?: React.ReactNode; acoes?: React.ReactNode }) {
  return (
    <Entrada className="vidro max-w-3xl rounded-xl p-5 sm:p-6">
      <h1 className="text-2xl leading-8 font-semibold tracking-tight text-white">{titulo}</h1>
      {children ? <div className="mt-2 text-celeste-200">{children}</div> : null}
      {acoes ? <div className="mt-5 flex flex-wrap gap-3">{acoes}</div> : null}
    </Entrada>
  )
}

// ================================================================== TEC, FIS, GCT, AUX

export function PainelTrabalho() {
  const { dados, usuario, sessao } = useArmazem()
  const saudacao = useSaudacao()
  const perfil = sessao.perfil

  const c = useMemo(() => {
    const carga = cargaDoUsuario(dados, usuario)
    const hoje = carga.internas.filter((x) => x.tarefa.prazo === HOJE)
    const proximas = [...carga.internas].sort(
      (a, b) => (a.tarefa.prazo < b.tarefa.prazo ? -1 : a.tarefa.prazo > b.tarefa.prazo ? 1 : compararFila(a.processo, b.processo)),
    )
    return { carga, hoje, proximas }
  }, [dados, usuario])

  const continuar = c.proximas[0]

  return (
    <div className="space-y-6">
      <FaixaBoasVindas>
        <p className="mb-3 text-sm text-prata-300">
          {PERFIS[perfil]} · {usuario.funcao}
        </p>
        <CartaoVidro
          titulo={
            <>
              {saudacao}, {primeiroNome(usuario)}.
            </>
          }
          acoes={
            <>
              <Link href="/meu-trabalho" className={botaoSobreMarinho}>
                <ListChecks className="size-4" aria-hidden /> Abrir Meu trabalho
              </Link>
              {perfil === "FIS" ? (
                <Link href="/campo" className={botaoSecundarioMarinho}>
                  <Smartphone className="size-4" aria-hidden /> Modo de campo
                </Link>
              ) : null}
              {perfil === "GCT" ? (
                <Link href="/contratos" className={botaoSecundarioMarinho}>
                  <FileSignature className="size-4" aria-hidden /> Contratos designados
                </Link>
              ) : null}
              {perfil === "AUX" ? (
                <Link href="/triagem" className={botaoSecundarioMarinho}>
                  <ScanSearch className="size-4" aria-hidden /> Fila de triagem
                </Link>
              ) : null}
            </>
          }
        >
          <p>
            Você tem <strong className="text-white">{c.hoje.length}</strong> {c.hoje.length === 1 ? "tarefa" : "tarefas"} para hoje e{" "}
            <strong className="text-white">{c.carga.vencidas}</strong> {c.carga.vencidas === 1 ? "vencida" : "vencidas"}.
          </p>
          {continuar ? (
            <p className="mt-2 text-sm">
              Próxima tarefa:{" "}
              <Link href={`/processos/${continuar.processo.id}`} className="font-semibold text-ouro-500 underline-offset-4 hover:underline">
                {continuar.tarefa.titulo} · {rotulo(continuar.processo)} ›
              </Link>
            </p>
          ) : null}
        </CartaoVidro>
      </FaixaBoasVindas>

      <div className="flex snap-x gap-4 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
        {[
          { p: "Quantas tarefas estão abertas?", l: "tarefas abertas", v: c.carga.internas.length, ic: ListChecks, f: "Tarefas abertas ou em andamento em processos com trabalho interno." },
          { p: "Quantas venceram?", l: "tarefas vencidas", v: c.carga.vencidas, ic: CalendarClock, f: "Tarefas abertas com prazo anterior a hoje." },
          { p: "Quantas vencem em breve?", l: "tarefas que vencem em breve", v: c.carga.aVencer, ic: TimerReset, f: "Tarefas abertas com prazo nos próximos 15 dias corridos." },
          { p: "Quantas estão em espera externa?", l: "tarefas em espera externa", v: c.carga.espera.length, ic: Hourglass, f: "Tarefas de processos aguardando unidade ou órgão externo; não contam como carga interna (D36)." },
        ].map((k, i) => (
          <Entrada key={k.p} indice={i} className="min-w-[15rem] snap-start sm:min-w-0">
            <CartaoKpi
              variante="compacto"
              className="h-full"
              icone={k.ic}
              pergunta={k.p}
              valor={k.v}
              definicao={{ definicao: k.f, formula: "Contagem das suas tarefas.", fonte: "Tarefas dos processos" }}
              hrefLista="/meu-trabalho"
              rotuloLista={k.l}
            />
          </Entrada>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {perfil === "FIS" ? <BlocoAgendaFiscal /> : null}
          {perfil === "GCT" ? <BlocoMedicoesGestor /> : null}
          {perfil === "AUX" ? <BlocoTriagemAuxiliar /> : null}
          <Bloco
            icone={ClipboardList}
            titulo="Próximas tarefas"
            descricao="Ordenadas pelo prazo e, no mesmo prazo, pela regra da fila (D14)"
            acoes={
              <Link href="/meu-trabalho" className="text-sm font-semibold text-royal-600 underline-offset-4 hover:underline">
                Ver todas ›
              </Link>
            }
          >
            {c.proximas.length ? (
              <ul className="divide-y divide-prata-100">
                {c.proximas.slice(0, 5).map(({ tarefa, processo }) => (
                  <li key={tarefa.id} className="flex flex-col gap-1.5 py-3 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2">
                        <BadgePrioridade prioridade={processo.prioridade} />
                        <span className="font-medium text-grafite-800">{tarefa.titulo}</span>
                      </p>
                      <p className="mt-0.5 text-xs text-grafite-600">
                        <LinkProcesso processo={processo} /> · {processo.titulo} · {nomeFase(processo.faseAtual)}
                      </p>
                    </div>
                    <Prazo data={tarefa.prazo} className="shrink-0 text-xs" />
                  </li>
                ))}
              </ul>
            ) : (
              <EstadoVazio icone={CircleCheck} titulo="Você não tem tarefas abertas" descricao="Novas atribuições aparecem aqui e no sino de notificações." />
            )}
          </Bloco>
        </div>
        <div className="space-y-6">
          <Bloco icone={UserRoundCheck} titulo="Minha carga (D36)" descricao="Só a sua carga; sem comparação com colegas">
            <p className="text-3xl font-semibold text-marinho-900">
              <NumeroAnimado valor={c.carga.carga} /> <span className="text-base font-medium text-grafite-600">pontos</span>
            </p>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
              {(["pequeno", "medio", "grande"] as const).map((p) => (
                <div key={p} className="rounded-lg bg-prata-100 p-2">
                  <dt className="text-xs text-grafite-600">{p === "pequeno" ? "Pequeno" : p === "medio" ? "Médio" : "Grande"}</dt>
                  <dd className="font-semibold text-marinho-900 tabular">{c.carga.porPorte[p]}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-grafite-600">
              Espera externa: {c.carga.espera.length} tarefa(s), {c.carga.diasEspera} d.u. Não conta como trabalho interno.
            </p>
          </Bloco>
          <Bloco icone={Inbox} titulo="Notificações recentes">
            <ListaNotificacoes />
          </Bloco>
        </div>
      </div>
    </div>
  )
}

function ListaNotificacoes() {
  const { dados, usuario } = useArmazem()
  const lista = dados.notificacoes.filter((n) => n.usuarioId === usuario.id).slice(0, 5)
  if (!lista.length) return <p className="text-sm text-grafite-600">Nenhuma notificação recente.</p>
  return (
    <ul className="space-y-2.5">
      {lista.map((n) => (
        <li key={n.id} className="text-sm">
          <p className={cn("text-grafite-800", !n.lida && "font-semibold")}>
            {!n.lida ? <span className="sr-only">Não lida: </span> : null}
            {n.tipo}
          </p>
          <p className="text-xs text-grafite-600">
            <span className="font-mono">{n.processoNumero}</span> · {formatarDataHora(n.data)}
            {n.urgente ? <span className="font-semibold text-vermelho-700"> · urgente</span> : null}
          </p>
        </li>
      ))}
      <li>
        <Link href="/notificacoes" className="text-sm font-semibold text-royal-600 underline-offset-4 hover:underline">
          Central de notificações ›
        </Link>
      </li>
    </ul>
  )
}

export function BlocoAgendaFiscal() {
  const { dados, usuario } = useArmazem()
  const { processoPorId, contratoPorId } = useConsultas()
  const minhas = dados.vistorias
    .filter((v) => v.fiscalId === usuario.id && v.situacao !== "concluida")
    .sort((a, b) => (a.data < b.data ? -1 : 1))
  const hoje = minhas.filter((v) => v.data === HOJE)
  const pendentesSync = dados.vistorias
    .filter((v) => v.fiscalId === usuario.id)
    .flatMap((v) => v.fotos)
    .filter((f) => f.sincronizacao === "no_aparelho").length
  const rotSit = { agendada: "Agendada", preparada: "Preparada para offline", em_campo: "Em campo", concluida: "Concluída" }
  return (
    <Bloco
      icone={CalendarCheck2}
      titulo="Agenda e obras"
      descricao={`${hoje.length} vistoria(s) hoje · ${minhas.length} em aberto`}
      acoes={
        <Link href="/campo" className="text-sm font-semibold text-royal-600 underline-offset-4 hover:underline">
          Abrir campo ›
        </Link>
      }
    >
      {pendentesSync ? (
        <div className="mb-3">
          <Aviso tom="alerta" titulo="Registros de campo no aparelho">
            {pendentesSync} foto(s) ainda não enviada(s). Sincronize assim que tiver conexão.
          </Aviso>
        </div>
      ) : null}
      {minhas.length ? (
        <ul className="space-y-2">
          {minhas.map((v) => {
            const p = processoPorId(v.processoId)
            const ehHoje = v.data === HOJE
            return (
              <li
                key={v.id}
                className={cn(
                  "flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between",
                  ehHoje ? "border-royal-600 bg-celeste-200/30" : "border-prata-300",
                )}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-grafite-800">
                    {ehHoje ? <span className="mr-2 rounded bg-marinho-900 px-1.5 py-0.5 text-[0.7rem] text-white">Hoje</span> : null}
                    {v.titulo}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-grafite-600">
                    <MapPin className="size-3.5" aria-hidden /> {v.endereco}
                  </p>
                  <p className="text-xs text-grafite-600">
                    <LinkProcesso processo={p} />
                    {v.contratoId ? ` · ${contratoPorId(v.contratoId)?.numero}` : ""} · {rotSit[v.situacao]}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <Prazo data={v.data} className="text-xs" />
                  <Button asChild size="sm" variant={ehHoje ? "default" : "outline"}>
                    <Link href="/campo">{v.situacao === "preparada" ? "Abrir no campo" : "Preparar"}</Link>
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <EstadoVazio icone={CircleCheck} titulo="Nenhuma vistoria agendada" />
      )}
    </Bloco>
  )
}

function BlocoMedicoesGestor() {
  const { dados, usuario } = useArmazem()
  const contratos = dados.contratos.filter((c) => c.gestorId === usuario.id)
  const medicoes = dados.medicoes.filter((m) => m.situacao === "atestada" && contratos.some((c) => c.id === m.contratoId))
  const vencimentos = vencimentosContratuais({ ...dados, contratos })
  return (
    <Bloco
      icone={FileSignature}
      titulo="Medições aguardando aprovação"
      descricao={`${medicoes.length} medição(ões) atestada(s) nos ${contratos.length} contrato(s) que você gere`}
      acoes={
        <Link href="/contratos" className="text-sm font-semibold text-royal-600 underline-offset-4 hover:underline">
          Abrir contratos ›
        </Link>
      }
    >
      {medicoes.length ? (
        <ul className="space-y-2">
          {medicoes.map((m) => {
            const c = contratos.find((x) => x.id === m.contratoId)!
            const regra = podeAprovarMedicao(usuario, m, c.fiscalId, c.gestorId)
            return (
              <li key={m.id} className="flex flex-col gap-2 rounded-lg border border-prata-300 p-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-grafite-800">
                    Medição nº {m.numero} · {c.numero}
                  </p>
                  <p className="text-xs text-grafite-600">
                    {formatarData(m.periodoInicio)} a {formatarData(m.periodoFim)} · {m.percentualFisico}% físico · {formatarMoeda(m.valorMedido)}
                  </p>
                  {!regra.pode && regra.motivo ? <p className="mt-1 text-xs text-ouro-700">{regra.motivo}</p> : null}
                </div>
                <Button asChild size="sm">
                  <Link href="/contratos">{regra.pode ? "Analisar e aprovar" : "Ver medição"}</Link>
                </Button>
              </li>
            )
          })}
        </ul>
      ) : (
        <EstadoVazio icone={CircleCheck} titulo="Nenhuma medição aguardando você" />
      )}
      {vencimentos.length ? (
        <div className="mt-4 border-t border-prata-100 pt-3">
          <h3 className="text-sm font-semibold text-grafite-800">Vencimentos dos seus contratos</h3>
          <ul className="mt-2 space-y-1.5">
            {vencimentos.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="text-grafite-800">
                  {ROTULOS_VENCIMENTO[v.categoria]} · <span className="text-grafite-600">{v.contrato}</span>
                </span>
                <Prazo data={v.data} className="text-xs" />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Bloco>
  )
}

function BlocoTriagemAuxiliar() {
  const { dados } = useArmazem()
  const nivel1 = dados.processos.filter((p) => p.estado === "enviado" || (p.estado === "em_triagem" && p.nivelTriagem === 1))
  const devolvidas = dados.processos.filter((p) => p.estado === "devolvido")
  return (
    <Bloco
      icone={ScanSearch}
      titulo="Triagem e pendências"
      descricao={`${nivel1.length} para conferência (nível 1) · ${devolvidas.length} devolvida(s) aguardando a unidade`}
      acoes={
        <Link href="/triagem" className="text-sm font-semibold text-royal-600 underline-offset-4 hover:underline">
          Abrir triagem ›
        </Link>
      }
    >
      <ul className="divide-y divide-prata-100">
        {[...nivel1, ...devolvidas].map((p) => (
          <li key={p.id} className="flex flex-col gap-1 py-2.5 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-grafite-800">{p.titulo}</p>
              <p className="text-xs text-grafite-600">
                <span className="font-mono">{p.protocolo}</span> · {dados.unidades.find((u) => u.id === p.unidadeDemandanteId)?.sigla} · aberta em{" "}
                {formatarData(p.abertura)}
              </p>
            </div>
            <BadgeEstado estado={p.estado} prazo={p.prazoEstado} nivelTriagem={p.nivelTriagem} />
          </li>
        ))}
      </ul>
    </Bloco>
  )
}

// ================================================================== DEM

export function PainelDemandante() {
  const { dados, usuario } = useArmazem()
  const saudacao = useSaudacao()
  const unidade = dados.unidades.find((u) => u.id === usuario.unidadeId)
  const minhas = useMemo(
    () =>
      dados.processos
        .filter((p) => p.unidadeDemandanteId === usuario.unidadeId)
        .sort((a, b) => (a.ultimaMovimentacao < b.ultimaMovimentacao ? 1 : -1)),
    [dados.processos, usuario.unidadeId],
  )
  const devolvidas = minhas.filter((p) => p.estado === "devolvido")
  const contagens = [
    { p: "Quantas estão na triagem?", l: "solicitações na triagem", v: minhas.filter((p) => ["enviado", "em_triagem"].includes(p.estado)).length, ic: ScanSearch },
    { p: "Quantas estão em andamento?", l: "solicitações em andamento", v: minhas.filter((p) => ["ativo", "aguardando_interno", "aguardando_externo", "suspenso", "sobrestado"].includes(p.estado)).length, ic: ClipboardList },
    { p: "Quantas aguardam sua unidade?", l: "solicitações que aguardam sua unidade", v: minhas.filter((p) => p.estado === "aguardando_demandante" || p.estado === "devolvido").length, ic: Building2 },
    { p: "Quantas foram concluídas?", l: "solicitações concluídas", v: minhas.filter((p) => ["encerrado", "arquivado"].includes(p.estado)).length, ic: BadgeCheck },
  ]
  return (
    <div className="space-y-6">
      <FaixaBoasVindas>
        <p className="mb-3 text-sm text-prata-300">
          {unidade?.nome} · {unidade?.municipio}
        </p>
        <CartaoVidro
          titulo={
            <>
              {saudacao}, {usuario.posto} {primeiroNome(usuario)}.
            </>
          }
          acoes={
            <>
              <Link href="/solicitacoes/nova" className={botaoSobreMarinho}>
                <FilePlus2 className="size-4" aria-hidden /> Nova solicitação
              </Link>
              <Link href="/solicitacoes" className={botaoSecundarioMarinho}>
                <Inbox className="size-4" aria-hidden /> Minhas solicitações
              </Link>
            </>
          }
        >
          <p>
            A {unidade?.sigla} tem <strong className="text-white">{minhas.length}</strong> solicitações na DPE.
            {devolvidas.length ? (
              <>
                {" "}
                <strong className="text-ouro-500">{devolvidas.length} precisa(m) de complementação.</strong>
              </>
            ) : null}
          </p>
        </CartaoVidro>
      </FaixaBoasVindas>

      {devolvidas.map((p) => (
        <Entrada key={p.id}>
          <div className="flex flex-col gap-3 rounded-xl border-l-4 border-ouro-700 bg-ouro-100 p-4 elev-1 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3">
              <Undo2 className="mt-0.5 size-5 shrink-0 text-ouro-700" aria-hidden />
              <div>
                <p className="font-semibold text-grafite-800">Devolvida para complementação: {p.titulo}</p>
                <p className="text-sm text-grafite-800">
                  <span className="font-mono">{p.protocolo}</span> · Motivo: {p.motivoEstado ?? "não informado"}
                </p>
                <p className="text-sm">
                  Complementar até <Prazo data={p.prazoEstado} />
                </p>
              </div>
            </div>
            <Button asChild>
              <Link href="/solicitacoes">Complementar agora</Link>
            </Button>
          </div>
        </Entrada>
      ))}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {contagens.map((k, i) => (
          <Entrada key={k.p} indice={i}>
            <CartaoKpi
              variante="compacto"
              className="h-full"
              icone={k.ic}
              pergunta={k.p}
              valor={k.v}
              definicao={{ definicao: "Solicitações abertas pela sua unidade, pelo estado público.", formula: "Contagem por estado.", fonte: "Solicitações da unidade" }}
              hrefLista="/solicitacoes"
              rotuloLista={k.l}
            />
          </Entrada>
        ))}
      </div>

      <Bloco
        icone={Inbox}
        titulo="Solicitações da sua unidade"
        descricao="Mostra a urgência que a unidade informou. A prioridade é definida pela DPE e homologada pelo CPOF (D05)."
        acoes={
          <Link href="/solicitacoes" className="text-sm font-semibold text-royal-600 underline-offset-4 hover:underline">
            Ver todas ›
          </Link>
        }
      >
        {minhas.length ? (
          <ul className="divide-y divide-prata-100">
            {minhas.map((p) => (
              <li key={p.id} className="flex flex-col gap-2 py-3 first:pt-0 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <p className="font-medium text-grafite-800">{p.titulo}</p>
                  <p className="text-xs text-grafite-600">
                    <span className="font-mono">{p.numero ?? p.protocolo}</span>
                    {p.numero ? ` · protocolo ${p.protocolo}` : ""} · aberta em {formatarData(p.abertura)}
                    {p.numero ? ` · fase: ${nomeFase(p.faseAtual)}` : ""}
                  </p>
                  <p className="mt-0.5 text-xs text-grafite-800">
                    Urgência informada: <strong>{p.urgenciaInformada ? PRIORIDADES[p.urgenciaInformada] : "não informada"}</strong>
                    {p.prazoExterno ? <> · prazo informado {formatarData(p.prazoExterno.data)}</> : null}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-start gap-1 md:items-end">
                  <BadgeEstado estado={p.estado} prazo={p.prazoEstado} />
                  <span className="text-xs text-grafite-600">Atualizada em {formatarData(p.ultimaMovimentacao)}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EstadoVazio
            titulo="Sua unidade ainda não tem solicitações"
            descricao="Abra uma solicitação para que a DPE avalie a demanda."
            acao={
              <Button asChild>
                <Link href="/solicitacoes/nova">Nova solicitação</Link>
              </Button>
            }
          />
        )}
      </Bloco>
    </div>
  )
}

// ================================================================== CPO

export function PainelCpof() {
  const { dados, usuario } = useArmazem()
  const saudacao = useSaudacao()
  const fila = filaHomologacao(dados)
  const criticas = criticasProvisorias(dados)
  const revisoes = revisoesDePrioridade(dados)
  return (
    <div className="space-y-6">
      <FaixaBoasVindas>
        <p className="mb-3 text-sm text-prata-300">{dados.unidades.find((u) => u.id === usuario.unidadeId)?.nome}</p>
        <CartaoVidro
          titulo={
            <>
              {saudacao}, {usuario.posto} {primeiroNome(usuario)}.
            </>
          }
          acoes={
            <Link href="/prioridades" className={botaoSobreMarinho}>
              <ShieldCheck className="size-4" aria-hidden /> Abrir fila de prioridades <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        >
          <p>
            <strong className="text-white">{fila.length}</strong> prioridade(s) aguardam homologação e{" "}
            <strong className="text-white">{criticas.length}</strong> crítica(s) provisória(s) aguardam ratificação (prazo de 2 dias úteis, D06).
          </p>
        </CartaoVidro>
      </FaixaBoasVindas>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { p: "Quantas aguardam homologação?", l: "prioridades aguardando homologação", v: fila.length, ic: ShieldQuestion, f: "Processos aceitos com prioridade proposta pela DPE ainda sem homologação do CPOF (D05)." },
          { p: "Quantas críticas provisórias ratificar?", l: "críticas provisórias a ratificar", v: criticas.length, ic: KeyRound, f: "Prioridade crítica aplicada pela Chefia em risco imediato, com 2 dias úteis para o CPOF ratificar (D06)." },
          { p: "Quantas revisões periódicas em curso?", l: "revisões periódicas de prioridade", v: revisoes.length, ic: TimerReset, f: "Crítico há 30+ dias ou alto há 60+ dias (D15). A DPE propõe; alteração volta para homologação." },
        ].map((k, i) => (
          <Entrada key={k.p} indice={i}>
            <CartaoKpi variante="compacto" className="h-full" icone={k.ic} pergunta={k.p} valor={k.v} definicao={{ definicao: k.f, formula: "Contagem de processos.", fonte: "Prioridades (D05, D06, D15)" }} hrefLista="/prioridades" rotuloLista={k.l} />
          </Entrada>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Bloco icone={KeyRound} titulo="Críticas provisórias a ratificar" descricao="Vencido o prazo, continua crítica; não há rebaixamento automático">
          {criticas.length ? (
            <ul className="space-y-2">
              {criticas.map((p) => {
                const d = diasParaRatificar(p) ?? 0
                return (
                  <li key={p.id} className="rounded-lg border border-prata-300 p-3">
                    <p className="flex flex-wrap items-center gap-2">
                      <BadgePrioridade prioridade={p.prioridade} />
                      <BadgeSituacaoPrioridade processo={p} />
                    </p>
                    <p className="mt-1 text-sm font-medium text-grafite-800">{p.titulo}</p>
                    <p className={cn("text-xs", d < 0 ? "font-semibold text-vermelho-700" : "text-grafite-600")}>
                      {rotulo(p)} · {d < 0 ? `ratificação vencida há ${-d} dia(s) útil(eis)` : `${d} dia(s) útil(eis) para ratificar`}
                    </p>
                  </li>
                )
              })}
            </ul>
          ) : (
            <EstadoVazio icone={CircleCheck} titulo="Nenhuma crítica provisória pendente" />
          )}
        </Bloco>
        <Bloco icone={ShieldQuestion} titulo="Aguardando homologação" descricao="Na ordem da fila (D14)">
          {fila.length ? (
            <ul className="divide-y divide-prata-100">
              {fila.slice(0, 6).map((p) => (
                <li key={p.id} className="flex flex-col gap-1 py-2.5 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-grafite-800">{p.titulo}</p>
                    <p className="text-xs text-grafite-600">{rotulo(p)} · {dados.unidades.find((u) => u.id === p.unidadeDemandanteId)?.sigla}</p>
                  </div>
                  <span className="flex shrink-0 gap-1.5">
                    <BadgePrioridade prioridade={p.prioridade} />
                    <BadgeSituacaoPrioridade processo={p} />
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EstadoVazio icone={CircleCheck} titulo="Nada aguardando homologação" />
          )}
        </Bloco>
      </div>
    </div>
  )
}

// ================================================================== ADM

export function PainelAdministrador() {
  const { dados, usuario } = useArmazem()
  const { usuarioPorId } = useConsultas()
  const saudacao = useSaudacao()
  const backups = [...dados.backups].sort((a, b) => (a.data < b.data ? 1 : -1))
  const ultimo = backups[0]
  const limite7 = somarDiasCorridos(HOJE, -7)
  const falhas = backups.filter((b) => b.situacao === "falhou" && b.data.slice(0, 10) >= limite7)
  const teste = backups.find((b) => b.tipo === "teste_restauracao")
  const pendentes = dados.parametros.filter((p) => p.pendente)
  const negados = dados.auditoria.filter((a) => a.resultado === "negado").slice(0, 5)
  const externos = dados.usuarios
    .filter((u) => u.externo)
    .map((u) => ({ u, dias: diasCorridosEntre(HOJE, u.externo!.validade) }))
    .sort((a, b) => a.dias - b.dias)
  const saude = falhas.length ? "alerta" : "ok"
  return (
    <div className="space-y-6">
      <FaixaBoasVindas>
        <CartaoVidro
          titulo={
            <>
              {saudacao}, {primeiroNome(usuario)}.
            </>
          }
          acoes={
            <Link href="/administracao" className={botaoSobreMarinho}>
              <Settings className="size-4" aria-hidden /> Abrir administração
            </Link>
          }
        >
          <p className="flex flex-wrap items-center gap-2">
            {saude === "ok" ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-verde-100 px-2 py-0.5 text-sm font-semibold text-verde-700">
                <CircleCheck className="size-4" aria-hidden /> Sistema saudável
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md bg-ouro-100 px-2 py-0.5 text-sm font-semibold text-ouro-700">
                <DatabaseBackup className="size-4" aria-hidden /> Atenção: {falhas.length} falha(s) de backup em 7 dias
              </span>
            )}
            <span>
              {pendentes.length} parâmetro(s) aguardando aprovação da Chefia · {negados.length} acesso(s) negado(s) recente(s).
            </span>
          </p>
        </CartaoVidro>
      </FaixaBoasVindas>

      <div className="grid gap-6 lg:grid-cols-3">
        <Bloco icone={DatabaseBackup} titulo="Backups (D28)" descricao={ultimo ? `Último: ${formatarDataHora(ultimo.data)}` : "Sem registro"}>
          <ul className="space-y-2">
            {backups.slice(0, 5).map((b) => (
              <li key={b.id} className="flex items-start justify-between gap-2 text-sm">
                <span>
                  <span className="block text-grafite-800">
                    {{ diario: "Diário", mensal: "Mensal", anual: "Anual", teste_restauracao: "Teste de restauração" }[b.tipo]} · {formatarDataHora(b.data)}
                  </span>
                  {b.observacao ? <span className="block text-xs text-grafite-600">{b.observacao}</span> : null}
                </span>
                {b.situacao === "concluido" ? (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-verde-700">
                    <CircleCheck className="size-3.5" aria-hidden /> Concluído
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-vermelho-700">
                    <ShieldX className="size-3.5" aria-hidden /> Falhou
                  </span>
                )}
              </li>
            ))}
          </ul>
          {teste ? <p className="mt-3 text-xs text-grafite-600">Último teste de restauração: {formatarData(teste.data)} · {teste.duracaoMin} min.</p> : null}
        </Bloco>
        <Bloco icone={SlidersHorizontal} titulo="Parâmetros pendentes (D12)" descricao="Preparados, aguardando aprovação da Chefia">
          {pendentes.length ? (
            <ul className="space-y-3">
              {pendentes.map((p) => (
                <li key={p.chave} className="text-sm">
                  <p className="font-medium text-grafite-800">{p.nome}</p>
                  <p className="text-xs text-grafite-600">
                    {p.valor} → <strong>{p.pendente!.valor}</strong> {p.unidade} · vigência prevista {formatarData(p.pendente!.vigenciaPrevista)}
                  </p>
                  <p className="text-xs text-grafite-600">Preparado por {usuarioPorId(p.pendente!.preparadoPor)?.nome}</p>
                </li>
              ))}
            </ul>
          ) : (
            <EstadoVazio icone={CircleCheck} titulo="Nenhum parâmetro pendente" />
          )}
        </Bloco>
        <Bloco icone={ShieldX} titulo="Acessos negados recentes" descricao="Registros da auditoria com resultado negado">
          <ul className="space-y-2.5">
            {negados.map((a) => (
              <li key={a.id} className="text-sm">
                <p className="text-grafite-800">{a.detalhe}</p>
                <p className="text-xs text-grafite-600">
                  {usuarioPorId(a.usuarioId)?.nome} · {a.acao} · {formatarDataHora(a.data)}
                </p>
              </li>
            ))}
          </ul>
        </Bloco>
      </div>
      <Bloco icone={KeyRound} titulo="Acessos externos e validade (D42)" descricao="Ordem: vencimento mais próximo">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {externos.map(({ u, dias }) => (
            <li key={u.id} className="rounded-lg border border-prata-300 p-3 text-sm">
              <p className="font-medium text-grafite-800">{u.nome}</p>
              <p className="text-xs text-grafite-600">{PERFIS[u.perfis[0]]} · {u.externo!.organizacao}</p>
              <p className={cn("mt-1 text-xs", dias <= 90 ? "font-semibold text-ouro-700" : "text-grafite-800")}>
                Válido até {formatarData(u.externo!.validade)} · {dias} dias
              </p>
            </li>
          ))}
        </ul>
      </Bloco>
    </div>
  )
}

// ================================================================== CTD, SPM, OEX, AUD

export function PainelExterno() {
  const { usuario, sessao } = useArmazem()
  const { usuarioPorId } = useConsultas()
  const saudacao = useSaudacao()
  const ext = usuario.externo
  const patrocinador = usuarioPorId(ext?.patrocinadorId)
  const dias = ext ? diasCorridosEntre(HOJE, ext.validade) : undefined
  const destino = sessao.perfil === "CTD" ? { href: "/portal", rotulo: "Abrir meus contratos", icone: Briefcase } : { href: "/compartilhados", rotulo: "Abrir itens compartilhados", icone: Share2 }
  const Icone = destino.icone
  const tom = dias !== undefined && dias <= 60 ? "alerta" : "ok"
  return (
    <div className="space-y-6">
      <FaixaBoasVindas>
        <p className="mb-3 text-sm text-prata-300">Plataforma DPE · Polícia Militar do Estado de Rondônia</p>
        <CartaoVidro
          titulo={
            <>
              {saudacao}, {usuario.posto} {usuario.nome}.
            </>
          }
          acoes={
            <>
              <Link href={destino.href} className={botaoSobreMarinho}>
                <Icone className="size-4" aria-hidden /> {destino.rotulo}
              </Link>
              {sessao.perfil === "AUD" ? (
                <Link href="/relatorios" className={botaoSecundarioMarinho}>
                  Indicadores e relatórios
                </Link>
              ) : null}
            </>
          }
        >
          <p>
            Você acessa como <strong className="text-white">{PERFIS[sessao.perfil]}</strong>
            {ext ? <> pela organização {ext.organizacao}</> : null}.
          </p>
        </CartaoVidro>
      </FaixaBoasVindas>

      <div className="grid gap-6 md:grid-cols-3">
        <Bloco icone={CalendarClock} titulo="Validade do acesso" indice={0}>
          {ext ? (
            <>
              <p className="text-2xl font-semibold text-marinho-900">{formatarData(ext.validade)}</p>
              <p className={cn("mt-1 text-sm", tom === "alerta" ? "font-semibold text-ouro-700" : "text-grafite-600")}>
                {dias !== undefined && dias >= 0 ? `Faltam ${dias} dias.` : "Acesso vencido."} A renovação depende do patrocinador.
              </p>
              <p className="mt-2 text-xs text-grafite-600">Acesso sem uso por 90 dias é bloqueado automaticamente (D42).</p>
            </>
          ) : (
            <p className="text-sm text-grafite-600">Sem validade cadastrada.</p>
          )}
        </Bloco>
        <Bloco icone={UserRoundCheck} titulo="Patrocinador do acesso" indice={1}>
          <NomeUsuario usuario={patrocinador} mostrarFuncao />
          <p className="mt-3 text-sm text-grafite-600">É quem autorizou o seu acesso e responde pelo escopo compartilhado.</p>
        </Bloco>
        <Bloco icone={ShieldCheck} titulo="O que você vê" indice={2}>
          <p className="text-sm text-grafite-800">
            {sessao.perfil === "CTD"
              ? "Somente os contratos da sua empresa: dados mínimos, ordem de serviço, pendências e não conformidades (D41)."
              : sessao.perfil === "AUD"
                ? "Consulta auditável, somente leitura. Cada consulta e exportação fica registrada."
                : "Somente os itens compartilhados com você, no escopo concedido. Sem busca geral (D42)."}
          </p>
        </Bloco>
      </div>
      <Aviso tom="info" titulo="Sigilo e auditoria" icone={ShieldCheck}>
        Seus acessos ficam registrados na trilha de auditoria. Conteúdo fora do escopo compartilhado aparece como “não encontrado”.
      </Aviso>
    </div>
  )
}
