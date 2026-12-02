"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import {
  ArrowLeftToLine,
  CalendarClock,
  CircleCheck,
  CircleDashed,
  CirclePlay,
  ClipboardList,
  Columns3,
  Hourglass,
  Inbox,
  List,
  ListChecks,
  MailQuestion,
  MessagesSquare,
  MoreHorizontal,
  RotateCcw,
  ScanSearch,
  Search,
  TimerReset,
  UserRoundCheck,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"
import { BadgeEstado, BadgePrioridade } from "@/components/dpe/badges"
import { Aviso, Bloco, EstadoVazio, Prazo } from "@/components/dpe/comuns"
import { DialogoMotivo } from "@/components/dpe/dialogo-motivo"
import { CartaoKpi } from "@/components/dpe/kpi"
import { Entrada, NumeroAnimado } from "@/components/dpe/movimento"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { nomeFase } from "@/lib/dados/fluxos"
import { HOJE, compararFila, formatarData, paraData } from "@/lib/dominio/regras"
import { DISCIPLINAS, PRIORIDADES, type Prioridade, type Tarefa } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import {
  ORDEM_PRIORIDADES,
  cargaDoUsuario,
  ehAberto,
  emEsperaExterna,
  pausado,
  prazosDosProcessos,
  rotulo,
  somarDiasCorridos,
  tarefasDoUsuario,
  type TarefaComProcesso,
} from "./calculos"
import { FaixaBoasVindas, LinkProcesso, primeiroNome, useSaudacao } from "./comum"
import { BlocoAgendaFiscal } from "./paineis-perfil"

type Situacao = Tarefa["situacao"]
const ROTULO_SITUACAO: Record<Situacao, string> = { aberta: "Aberta", em_andamento: "Em andamento", concluida: "Concluída" }
const ICONE_SITUACAO: Record<Situacao, LucideIcon> = { aberta: CircleDashed, em_andamento: CirclePlay, concluida: CircleCheck }

type Grupo = "vencidas" | "hoje" | "semana" | "depois" | "espera" | "concluidas"
const ROTULO_GRUPO: Record<Grupo, string> = {
  vencidas: "Vencidas",
  hoje: "Vencem hoje",
  semana: "Esta semana",
  depois: "Depois",
  espera: "Em espera externa ou pausadas",
  concluidas: "Concluídas",
}

type FiltroRapido = "todas" | "vencidas" | "hoje" | "semana" | "espera"

/** Último dia (domingo) da semana de HOJE. */
function fimDaSemana(): string {
  const dia = paraData(HOJE).getDay()
  return somarDiasCorridos(HOJE, dia === 0 ? 0 : 7 - dia)
}

function grupoDa(x: TarefaComProcesso, fim: string): Grupo {
  if (x.tarefa.situacao === "concluida") return "concluidas"
  if (emEsperaExterna(x.processo) || pausado(x.processo)) return "espera"
  if (x.tarefa.prazo < HOJE) return "vencidas"
  if (x.tarefa.prazo === HOJE) return "hoje"
  if (x.tarefa.prazo <= fim) return "semana"
  return "depois"
}

function ordenar(a: TarefaComProcesso, b: TarefaComProcesso) {
  if (a.processo.id === b.processo.id) return a.tarefa.prazo.localeCompare(b.tarefa.prazo)
  return compararFila(a.processo, b.processo) || a.tarefa.prazo.localeCompare(b.tarefa.prazo)
}

export function MeuTrabalho() {
  const { dados, usuario, sessao, atualizar, registrarEvento, registrarAuditoria } = useArmazem()
  const saudacao = useSaudacao()
  const [modo, setModo] = useState<"lista" | "quadro">("lista")
  const [filtro, setFiltro] = useState<FiltroRapido>("todas")
  const [prioridade, setPrioridade] = useState<"todas" | Prioridade>("todas")
  const [busca, setBusca] = useState("")
  const fim = fimDaSemana()

  const todas = useMemo(() => tarefasDoUsuario(dados, usuario.id).filter((x) => ehAberto(x.processo)), [dados, usuario.id])
  const carga = useMemo(() => cargaDoUsuario(dados, usuario), [dados, usuario])

  const filtradas = todas
    .filter((x) => {
      const g = grupoDa(x, fim)
      if (filtro === "vencidas") return g === "vencidas"
      if (filtro === "hoje") return g === "hoje"
      if (filtro === "semana") return g === "hoje" || g === "semana"
      if (filtro === "espera") return g === "espera"
      return true
    })
    .filter((x) => prioridade === "todas" || x.processo.prioridade === prioridade)
    .filter((x) => {
      const t = busca.trim().toLowerCase()
      if (!t) return true
      return [x.tarefa.titulo, x.processo.titulo, x.processo.numero ?? "", x.processo.protocolo].some((s) => s.toLowerCase().includes(t))
    })
    .sort(ordenar)

  const abertasFiltradas = filtradas.filter((x) => x.tarefa.situacao !== "concluida")
  const hojeQtd = carga.internas.filter((x) => x.tarefa.prazo === HOJE).length
  const continuar = [...carga.internas].sort(ordenar).find((x) => x.tarefa.situacao === "em_andamento") ?? carga.internas[0]

  function mover(x: TarefaComProcesso, nova: Situacao, motivo?: string, observacao?: string) {
    const anterior = x.tarefa.situacao
    const ultimaAnterior = x.processo.ultimaMovimentacao
    atualizar((d) => ({
      ...d,
      processos: d.processos.map((p) =>
        p.id !== x.processo.id
          ? p
          : {
              ...p,
              tarefas: p.tarefas.map((t) =>
                t.id !== x.tarefa.id ? t : { ...t, situacao: nova, ...(nova === "concluida" ? { concluidaEm: HOJE } : {}) },
              ),
            },
      ),
    }))
    const titulo =
      nova === "concluida"
        ? `Tarefa concluída: ${x.tarefa.titulo}`
        : anterior === "concluida"
          ? `Tarefa reaberta: ${x.tarefa.titulo}`
          : nova === "em_andamento"
            ? `Tarefa iniciada: ${x.tarefa.titulo}`
            : `Tarefa devolvida para aberta: ${x.tarefa.titulo}`
    const detalhe = [`${ROTULO_SITUACAO[anterior]} → ${ROTULO_SITUACAO[nova]}`, `fase ${nomeFase(x.tarefa.faseCodigo)}`, motivo ? `Motivo: ${motivo}` : "", observacao ? `Observação: ${observacao}` : ""]
      .filter(Boolean)
      .join(" · ")
    registrarEvento(x.processo.id, { tipo: "tarefa", titulo, detalhe, interno: nova !== "concluida" })
    // D11: só a conclusão de tarefa conta como movimentação; iniciar ou reabrir não reinicia a contagem.
    if (nova !== "concluida") {
      atualizar((d) => ({
        ...d,
        processos: d.processos.map((p) => (p.id === x.processo.id ? { ...p, ultimaMovimentacao: ultimaAnterior } : p)),
      }))
    }
    registrarAuditoria(
      nova === "concluida" ? "tarefa.concluir" : anterior === "concluida" ? "tarefa.reabrir" : "tarefa.mover",
      rotulo(x.processo),
      `${x.tarefa.titulo} · ${detalhe}`,
    )
    if (nova === "concluida") toast.success("Tarefa concluída", { description: `${x.tarefa.titulo} · ${rotulo(x.processo)}` })
    else toast.info(`Tarefa movida para ${ROTULO_SITUACAO[nova].toLowerCase()}`, { description: x.tarefa.titulo })
  }

  const processosResp = dados.processos.filter((p) => p.responsavelId === usuario.id && ehAberto(p)).sort(compararFila)
  const prazos = prazosDosProcessos(dados)
  const comunicacoes = dados.comunicacoes.filter((c) => {
    if (!["pendente", "vencida"].includes(c.situacao)) return false
    const p = dados.processos.find((x) => x.id === c.processoId)
    return p && (p.responsavelId === usuario.id || p.equipe.some((m) => m.usuarioId === usuario.id) || c.remetenteId === usuario.id)
  })
  const paraMim = comunicacoes.filter((c) => c.remetenteId !== usuario.id)
  const deMim = comunicacoes.filter((c) => c.remetenteId === usuario.id)
  const triagemNivel2 = dados.processos.filter((p) => p.estado === "em_triagem" && p.nivelTriagem === 2 && p.responsavelId === usuario.id)

  const totalPortes = carga.porPorte.pequeno + carga.porPorte.medio + carga.porPorte.grande

  return (
    <div className="space-y-6">
      <FaixaBoasVindas>
        <Entrada className="vidro max-w-3xl rounded-xl p-5 sm:p-6">
          <p className="text-sm text-prata-300">Meu trabalho · {usuario.funcao}</p>
          <h1 className="mt-1 text-2xl leading-8 font-semibold tracking-tight text-white">
            {saudacao}, {primeiroNome(usuario)}.
          </h1>
          <p className="mt-2 text-celeste-200">
            Você tem <strong className="text-white">{hojeQtd}</strong> {hojeQtd === 1 ? "tarefa" : "tarefas"} para hoje e{" "}
            <strong className="text-white">{carga.vencidas}</strong> {carga.vencidas === 1 ? "vencida" : "vencidas"}.
          </p>
          {continuar ? (
            <Link
              href={`/processos/${continuar.processo.id}`}
              className="mt-4 inline-flex max-w-full items-center gap-2 rounded-lg bg-ouro-500 px-4 py-2 text-sm font-semibold text-marinho-900 transition-colors hover:bg-ouro-100"
            >
              <CirclePlay className="size-4 shrink-0" aria-hidden />
              <span className="truncate">
                Continuar: {continuar.tarefa.titulo} · {rotulo(continuar.processo)}
              </span>
            </Link>
          ) : null}
        </Entrada>
      </FaixaBoasVindas>

      <div className="flex snap-x gap-4 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
        {[
          { p: "Quantas tarefas estão abertas?", l: "tarefas abertas", v: carga.internas.length, ic: ListChecks, f: "Tarefas abertas ou em andamento em processos com trabalho interno." },
          { p: "Quantas venceram?", l: "tarefas vencidas", v: carga.vencidas, ic: CalendarClock, f: "Tarefas abertas com prazo anterior a hoje, fora de espera externa." },
          { p: "Quantas vencem em breve?", l: "tarefas que vencem em breve", v: carga.aVencer, ic: TimerReset, f: "Tarefas abertas com prazo de hoje até 15 dias corridos." },
          { p: "Quantas estão em espera externa?", l: "tarefas em espera externa", v: carga.espera.length, ic: Hourglass, f: "Tarefas de processos aguardando a unidade ou órgão externo. Não contam como carga interna (D36)." },
        ].map((k, i) => (
          <Entrada key={k.p} indice={i} className="min-w-[15rem] snap-start sm:min-w-0">
            <CartaoKpi
              variante="compacto"
              className="h-full"
              icone={k.ic}
              pergunta={k.p}
              valor={k.v}
              definicao={{ definicao: k.f, formula: "Contagem das suas tarefas.", fonte: "Tarefas dos processos" }}
              hrefLista="#tarefas"
              rotuloLista={k.l}
            />
          </Entrada>
        ))}
      </div>

      {sessao.perfil === "FIS" ? <BlocoAgendaFiscal /> : null}

      <div className="grid gap-6 xl:grid-cols-3">
        <section id="tarefas" aria-labelledby="titulo-tarefas" className="scroll-mt-24 xl:col-span-2">
          <div className="elev-1 rounded-xl bg-white">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-prata-100 px-5 py-4">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 grid size-8 place-items-center rounded-lg bg-prata-100 text-marinho-700">
                  <ClipboardList className="size-4" aria-hidden />
                </span>
                <div>
                  <h2 id="titulo-tarefas" className="text-base leading-6 font-semibold text-marinho-900">Minhas tarefas</h2>
                  <p className="text-sm text-grafite-600">Em todos os processos · ordem: prioridade › prazo externo › aceitação (D14)</p>
                </div>
              </div>
              <ToggleGroup type="single" variant="outline" size="sm" value={modo} onValueChange={(v) => v && setModo(v as "lista" | "quadro")} aria-label="Modo de exibição">
                <ToggleGroupItem value="lista" className="data-[state=on]:bg-marinho-900 data-[state=on]:text-white">
                  <List aria-hidden /> Lista
                </ToggleGroupItem>
                <ToggleGroupItem value="quadro" className="data-[state=on]:bg-marinho-900 data-[state=on]:text-white">
                  <Columns3 aria-hidden /> Quadro
                </ToggleGroupItem>
              </ToggleGroup>
            </div>

            <div className="space-y-3 border-b border-prata-100 px-5 py-3">
              <ToggleGroup
                type="single"
                variant="outline"
                size="sm"
                value={filtro}
                onValueChange={(v) => v && setFiltro(v as FiltroRapido)}
                aria-label="Filtro rápido por prazo"
                className="flex-wrap"
              >
                {(
                  [
                    ["todas", "Todas"],
                    ["vencidas", "Vencidas"],
                    ["hoje", "Hoje"],
                    ["semana", "Esta semana"],
                    ["espera", "Em espera"],
                  ] as const
                ).map(([v, r]) => (
                  <ToggleGroupItem key={v} value={v} className="data-[state=on]:bg-celeste-200 data-[state=on]:text-marinho-900">
                    {r}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <div className="flex flex-wrap items-end gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <Label htmlFor="busca-tarefa" className="text-xs text-grafite-600">Pesquisar</Label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-grafite-600" aria-hidden />
                    <Input
                      id="busca-tarefa"
                      value={busca}
                      onChange={(e) => setBusca(e.target.value)}
                      placeholder="Tarefa, processo ou número"
                      className="border-grafite-600 pl-8"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="filtro-prio" className="text-xs text-grafite-600">Prioridade</Label>
                  <Select value={prioridade} onValueChange={(v) => setPrioridade(v as "todas" | Prioridade)}>
                    <SelectTrigger id="filtro-prio" className="h-9 w-40 border-grafite-600 bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todas">Todas</SelectItem>
                      {ORDEM_PRIORIDADES.map((p) => (
                        <SelectItem key={p} value={p}>{PRIORIDADES[p]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <p className="text-xs text-grafite-600" aria-live="polite">
                {abertasFiltradas.length} tarefa(s) não concluída(s) nesta seleção
                {abertasFiltradas.some((x) => emEsperaExterna(x.processo) || pausado(x.processo))
                  ? ` (${abertasFiltradas.filter((x) => emEsperaExterna(x.processo) || pausado(x.processo)).length} em espera ou pausadas)`
                  : ""}{" "}
                · {filtradas.length - abertasFiltradas.length} concluída(s)
              </p>
            </div>

            <div className="p-5">
              {filtradas.length === 0 ? (
                filtro === "vencidas" ? (
                  <EstadoVazio icone={CircleCheck} titulo="Nenhuma tarefa vencida" descricao="Bom trabalho. As tarefas vencidas aparecem aqui." />
                ) : (
                  <EstadoVazio
                    icone={Inbox}
                    titulo={todas.length ? "Nenhuma tarefa para estes filtros" : "Você não tem tarefas abertas"}
                    descricao={todas.length ? "Limpe os filtros para ver todas." : "Novas atribuições aparecem aqui e no sino de notificações."}
                  />
                )
              ) : modo === "lista" ? (
                <VisaoLista tarefas={filtradas} fim={fim} mover={mover} />
              ) : (
                <VisaoQuadro tarefas={filtradas} mover={mover} />
              )}
            </div>
          </div>
        </section>

        <div className="space-y-6">
          <Bloco icone={UserRoundCheck} titulo="Minha carga (D36)" descricao="Só a sua carga; não há comparação com colegas">
            <p className="text-3xl font-semibold text-marinho-900">
              <NumeroAnimado valor={carga.carga} /> <span className="text-base font-medium text-grafite-600">pontos ponderados</span>
            </p>
            <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-prata-100 ring-1 ring-prata-300" aria-hidden>
              {(["pequeno", "medio", "grande"] as const).map((p, i) =>
                carga.porPorte[p] ? (
                  <span
                    key={p}
                    className={cn("h-full", ["bg-prata-500", "bg-royal-600", "bg-marinho-700"][i], i > 0 && "border-l-2 border-white")}
                    style={{ width: `${(carga.porPorte[p] / Math.max(1, totalPortes)) * 100}%` }}
                  />
                ) : null,
              )}
            </div>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
              {(["pequeno", "medio", "grande"] as const).map((p, i) => (
                <div key={p} className="rounded-lg bg-prata-100 p-2">
                  <dt className="text-xs text-grafite-600">{["Pequeno ×1", "Médio ×2", "Grande ×3"][i]}</dt>
                  <dd className="font-semibold text-marinho-900 tabular">{carga.porPorte[p]} tarefa(s)</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 rounded-lg border border-dashed border-ouro-700 bg-ouro-100/60 p-3 text-sm text-grafite-800">
              <p className="flex items-center gap-1.5 font-semibold">
                <Hourglass className="size-4 text-ouro-700" aria-hidden /> Espera externa: {carga.espera.length} tarefa(s) · {carga.diasEspera} d.u.
              </p>
              <p className="text-xs text-grafite-600">Não conta como trabalho interno. {carga.pausadas.length} tarefa(s) em processos suspensos ou sobrestados.</p>
            </div>
          </Bloco>

          <Bloco icone={MailQuestion} titulo="Pedidos para mim">
            <ul className="space-y-1">
              <ContadorPedido icone={ScanSearch} rotulo="Triagem nível 2 designada" valor={triagemNivel2.length} href="/triagem" />
              <ContadorPedido icone={MessagesSquare} rotulo="Comunicações com resposta esperada" valor={paraMim.length} href="#comunicacoes" />
              <ContadorPedido icone={RotateCcw} rotulo="Comunicações enviadas aguardando retorno" valor={deMim.length} href="#comunicacoes" />
            </ul>
          </Bloco>
        </div>
      </div>

      <div id="comunicacoes" className="scroll-mt-24">
        <Bloco icone={MessagesSquare} titulo="Comunicações pendentes" descricao="Nos processos em que você é responsável ou integra a equipe">
          {comunicacoes.length ? (
            <div className="grid gap-6 md:grid-cols-2">
              <ListaComunicacoes titulo="Dirigidas a você (resposta esperada)" itens={paraMim} />
              <ListaComunicacoes titulo="Enviadas por você (aguardando retorno)" itens={deMim} />
            </div>
          ) : (
            <EstadoVazio icone={CircleCheck} titulo="Nenhuma comunicação pendente" />
          )}
        </Bloco>
      </div>

      <Bloco
        icone={ClipboardList}
        titulo="Processos em que sou responsável principal"
        descricao={`${processosResp.length} processo(s) aberto(s)`}
        acoes={
          <Link href="/processos" className="text-sm font-semibold text-royal-600 underline-offset-4 hover:underline">
            Ver todos os processos ›
          </Link>
        }
      >
        {processosResp.length ? (
          <Table>
            <TableCaption className="sr-only">Processos em que você é responsável principal, na ordem da fila</TableCaption>
            <TableHeader>
              <TableRow className="bg-prata-100 hover:bg-prata-100">
                <TableHead scope="col">Processo</TableHead>
                <TableHead scope="col">Fase</TableHead>
                <TableHead scope="col">Estado</TableHead>
                <TableHead scope="col">Prioridade</TableHead>
                <TableHead scope="col">Próximo prazo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {processosResp.map((p) => {
                const proximo = prazos.find((i) => i.processo.id === p.id)
                return (
                  <TableRow key={p.id}>
                    <TableHead scope="row" className="max-w-[18rem] py-2.5 font-normal whitespace-normal">
                      <LinkProcesso processo={p} />
                      <span className="block text-sm text-grafite-800">{p.titulo}</span>
                    </TableHead>
                    <TableCell className="whitespace-normal text-grafite-800">{nomeFase(p.faseAtual)}</TableCell>
                    <TableCell>
                      <BadgeEstado estado={p.estado} prazo={p.prazoEstado} compacto />
                    </TableCell>
                    <TableCell>
                      <BadgePrioridade prioridade={p.prioridade} />
                    </TableCell>
                    <TableCell>{proximo ? <Prazo data={proximo.data} natureza={proximo.natureza} className="text-xs" /> : <span className="text-grafite-600">Sem prazo</span>}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        ) : (
          <EstadoVazio titulo="Você não é responsável principal de nenhum processo aberto" />
        )}
      </Bloco>
    </div>
  )
}

function ContadorPedido({ icone: Icone, rotulo: r, valor, href }: { icone: LucideIcon; rotulo: string; valor: number; href: string }) {
  return (
    <li>
      <Link href={href} className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-prata-100">
        <span className="flex items-center gap-2 text-grafite-800">
          <Icone className="size-4 text-marinho-700" aria-hidden /> {r}
        </span>
        <span className={cn("grid min-w-6 place-items-center rounded-full px-1.5 text-xs font-semibold tabular", valor ? "bg-marinho-900 text-white" : "bg-prata-100 text-grafite-600")}>
          {valor}
        </span>
      </Link>
    </li>
  )
}

function ListaComunicacoes({ titulo, itens }: { titulo: string; itens: ReturnType<typeof useArmazem>["dados"]["comunicacoes"] }) {
  const { processoPorId, usuarioPorId } = useConsultas()
  return (
    <div>
      <h3 className="text-sm font-semibold text-grafite-800">{titulo}</h3>
      {itens.length ? (
        <ul className="mt-2 divide-y divide-prata-100">
          {itens.map((c) => (
            <li key={c.id} className="py-2.5">
              <p className="text-sm font-medium text-grafite-800">{c.assunto}</p>
              <p className="text-xs text-grafite-600">
                <LinkProcesso processo={processoPorId(c.processoId)} /> · de {usuarioPorId(c.remetenteId)?.nome ?? "—"} para {c.destinatario}
                {c.formal ? " · formal" : ""}
              </p>
              <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
                {c.prazo ? <Prazo data={c.prazo} className="text-xs" /> : <span className="text-grafite-600">Sem prazo</span>}
                {c.situacao === "vencida" ? <span className="font-semibold text-vermelho-700">· situação: vencida</span> : null}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-grafite-600">Nada pendente.</p>
      )}
    </div>
  )
}

type Mover = (x: TarefaComProcesso, nova: Situacao, motivo?: string, observacao?: string) => void

function VisaoLista({ tarefas, fim, mover }: { tarefas: TarefaComProcesso[]; fim: string; mover: Mover }) {
  const grupos = (Object.keys(ROTULO_GRUPO) as Grupo[])
    .map((g) => ({ g, itens: tarefas.filter((x) => grupoDa(x, fim) === g) }))
    .filter((x) => x.itens.length)
  return (
    <div className="space-y-6">
      {grupos.map(({ g, itens }) => (
        <section key={g} aria-labelledby={`grupo-${g}`}>
          <h3 id={`grupo-${g}`} className={cn("mb-2 flex items-center gap-2 text-sm font-semibold", g === "vencidas" ? "text-vermelho-700" : "text-grafite-800")}>
            {ROTULO_GRUPO[g]} <span className="rounded-full bg-prata-100 px-2 text-xs text-grafite-800 tabular">{itens.length}</span>
            {g === "espera" ? <span className="font-normal text-grafite-600">· prazo não corre durante a espera (D11)</span> : null}
          </h3>
          <ul className="space-y-2">
            {itens.map((x, i) => (
              <li key={x.tarefa.id}>
                <Entrada indice={i}>
                  <CartaoTarefa x={x} mover={mover} />
                </Entrada>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function VisaoQuadro({ tarefas, mover }: { tarefas: TarefaComProcesso[]; mover: Mover }) {
  const colunas: Situacao[] = ["aberta", "em_andamento", "concluida"]
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {colunas.map((s) => {
        const itens = tarefas.filter((x) => x.tarefa.situacao === s)
        const Icone = ICONE_SITUACAO[s]
        return (
          <section key={s} aria-labelledby={`coluna-${s}`} className="rounded-xl bg-prata-100 p-3">
            <h3 id={`coluna-${s}`} className="mb-3 flex items-center justify-between text-sm font-semibold text-marinho-900">
              <span className="flex items-center gap-1.5">
                <Icone className={cn("size-4", s === "concluida" ? "text-verde-700" : "text-marinho-700")} aria-hidden /> {ROTULO_SITUACAO[s]}
              </span>
              <span className="rounded-full bg-white px-2 text-xs tabular">{itens.length}</span>
            </h3>
            {itens.length ? (
              <ul className="space-y-2">
                {itens.map((x) => (
                  <li key={x.tarefa.id}>
                    <CartaoTarefa x={x} mover={mover} compacto />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-lg border border-dashed border-prata-300 p-4 text-center text-xs text-grafite-600">Nenhuma tarefa</p>
            )}
          </section>
        )
      })}
    </div>
  )
}

function CartaoTarefa({ x, mover, compacto }: { x: TarefaComProcesso; mover: Mover; compacto?: boolean }) {
  const { unidadePorId } = useConsultas()
  const { tarefa, processo } = x
  const s = tarefa.situacao
  const Icone = ICONE_SITUACAO[s]
  const espera = emEsperaExterna(processo) || pausado(processo)
  return (
    <article
      className={cn(
        "card-interativo rounded-lg border bg-white p-3.5",
        s === "concluida" ? "border-verde-700/40" : "border-prata-300",
      )}
      aria-labelledby={`tarefa-${tarefa.id}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <BadgePrioridade prioridade={processo.prioridade} />
        <span className={cn("inline-flex items-center gap-1 text-xs font-semibold", s === "concluida" ? "text-verde-700" : "text-grafite-600")}>
          <Icone className="size-3.5" aria-hidden /> {ROTULO_SITUACAO[s]}
        </span>
        {tarefa.disciplina ? <span className="text-xs text-grafite-600">· {DISCIPLINAS[tarefa.disciplina]}</span> : null}
      </div>
      <h4 id={`tarefa-${tarefa.id}`} className="mt-1.5 font-semibold text-grafite-800">
        {tarefa.titulo}
      </h4>
      <p className="mt-0.5 text-xs text-grafite-600">
        <LinkProcesso processo={processo} /> · {processo.titulo}
        {!compacto ? <> · {unidadePorId(processo.unidadeDemandanteId)?.sigla} · {nomeFase(tarefa.faseCodigo)}</> : null}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {s === "concluida" ? (
            <span className="text-xs text-grafite-600">Prazo era {formatarData(tarefa.prazo)}</span>
          ) : espera ? (
            <BadgeEstado estado={processo.estado} prazo={processo.prazoEstado} compacto />
          ) : (
            <Prazo data={tarefa.prazo} className="text-xs" />
          )}
        </div>
        <AcoesTarefa x={x} mover={mover} />
      </div>
      {espera && s !== "concluida" ? (
        <p className="mt-2 text-xs text-grafite-600">Prazo original {formatarData(tarefa.prazo)}, pausado enquanto o processo aguarda.</p>
      ) : null}
    </article>
  )
}

function AcoesTarefa({ x, mover }: { x: TarefaComProcesso; mover: Mover }) {
  const s = x.tarefa.situacao
  const nome = x.tarefa.titulo
  if (s === "concluida") {
    return (
      <DialogoMotivo
        titulo="Reabrir tarefa"
        descricao={`${nome} · ${rotulo(x.processo)}`}
        rotuloConfirmar="Reabrir tarefa"
        efeito="A tarefa volta para “Em andamento” e a reabertura fica registrada na linha do tempo e na auditoria."
        onConfirmar={(motivo) => mover(x, "em_andamento", motivo)}
        gatilho={
          <Button size="sm" variant="outline">
            <RotateCcw aria-hidden /> Reabrir<span className="sr-only"> {nome}</span>
          </Button>
        }
      />
    )
  }
  return (
    <div className="flex items-center gap-1.5">
      {s === "aberta" ? (
        <Button size="sm" variant="outline" onClick={() => mover(x, "em_andamento")}>
          <CirclePlay aria-hidden /> Iniciar<span className="sr-only"> {nome}</span>
        </Button>
      ) : null}
      <DialogoConcluir x={x} mover={mover} />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon-sm" variant="ghost" aria-label={`Mais ações para ${nome}`}>
            <MoreHorizontal aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Mover para</DropdownMenuLabel>
          {s !== "aberta" ? (
            <DropdownMenuItem onSelect={() => mover(x, "aberta")}>
              <ArrowLeftToLine aria-hidden /> Aberta
            </DropdownMenuItem>
          ) : null}
          {s !== "em_andamento" ? (
            <DropdownMenuItem onSelect={() => mover(x, "em_andamento")}>
              <CirclePlay aria-hidden /> Em andamento
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href={`/processos/${x.processo.id}`}>Abrir processo</Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

function DialogoConcluir({ x, mover }: { x: TarefaComProcesso; mover: Mover }) {
  const [aberto, setAberto] = useState(false)
  const [obs, setObs] = useState("")
  const espera = emEsperaExterna(x.processo) || pausado(x.processo)
  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button size="sm">
          <CircleCheck aria-hidden /> Concluir<span className="sr-only"> {x.tarefa.titulo}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Concluir tarefa</DialogTitle>
          <DialogDescription>
            {x.tarefa.titulo} · {rotulo(x.processo)}
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            mover(x, "concluida", undefined, obs.trim() || undefined)
            setAberto(false)
            setObs("")
          }}
        >
          {espera ? (
            <Aviso tom="alerta" titulo="Processo em espera ou pausado">
              A conclusão fica registrada, mas o processo continua no estado atual até a próxima transição.
            </Aviso>
          ) : null}
          <div className="space-y-1.5">
            <Label htmlFor={`obs-${x.tarefa.id}`}>Observação (opcional)</Label>
            <Textarea id={`obs-${x.tarefa.id}`} value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Ex.: entregue a revisão 01 da planta" />
          </div>
          <p className="rounded-md bg-prata-100 p-3 text-sm text-grafite-800">
            A conclusão conta como movimentação do processo (D11) e fica registrada na linha do tempo e na auditoria.
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit">Concluir tarefa</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
