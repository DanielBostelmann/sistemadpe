"use client"

import { Fragment, useMemo, useState, type ReactNode } from "react"
import { ChevronDown, EyeOff, Hourglass, ListOrdered, ShieldAlert, Trophy, Users } from "lucide-react"
import { BadgePrioridade } from "@/components/dpe/badges"
import { Aviso, AvatarUsuario, Bloco, CabecalhoPagina, EstadoVazio, Prazo, SemPermissao } from "@/components/dpe/comuns"
import { Entrada, NumeroAnimado } from "@/components/dpe/movimento"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { HOJE, formatarData } from "@/lib/dominio/regras"
import { DISCIPLINAS, PORTES, PRIORIDADES, TIPOS_DEMANDA, type Disciplina, type Porte } from "@/lib/dominio/tipos"
import { useArmazem } from "@/lib/estado/armazem"
import {
  JANELA_A_VENCER,
  ORDEM_PRIORIDADES,
  calcularRanking,
  cargaPorProfissional,
  pesosPorte,
  profissionaisTecnicos,
  rotulo,
  somarDiasCorridos,
  type CargaProfissional,
  type LinhaRanking,
} from "./calculos"
import { LinkProcesso, Medidor } from "./comum"

const PERIODOS = [
  { dias: 30, rotulo: "Últimos 30 dias" },
  { dias: 90, rotulo: "Últimos 90 dias" },
  { dias: 180, rotulo: "Últimos 180 dias" },
  { dias: 365, rotulo: "Últimos 12 meses" },
]

export function Equipe() {
  const { dados, sessao } = useArmazem()
  const [disciplina, setDisciplina] = useState<"todas" | Disciplina>("todas")
  const [exibir, setExibir] = useState<"carga" | "abertas">("carga")
  const [expandido, setExpandido] = useState<string | null>(null)
  const podeRanking = sessao.perfil === "CHE" || sessao.perfil === "SUB"

  const todas = useMemo(() => cargaPorProfissional(dados), [dados])
  const pesos = pesosPorte(dados)
  const disciplinas = useMemo(
    () => [...new Set(profissionaisTecnicos(dados).map((u) => u.disciplina).filter(Boolean))] as Disciplina[],
    [dados],
  )
  const lista = todas
    .filter((c) => disciplina === "todas" || c.usuario.disciplina === disciplina)
    .sort((a, b) => (exibir === "carga" ? b.carga - a.carga : b.internas.length - a.internas.length) || a.usuario.nome.localeCompare(b.usuario.nome))
  const maxCarga = Math.max(1, ...lista.map((c) => (exibir === "carga" ? c.carga : c.internas.length)))
  const tot = {
    carga: lista.reduce((s, c) => s + c.carga, 0),
    abertas: lista.reduce((s, c) => s + c.internas.length, 0),
    vencidas: lista.reduce((s, c) => s + c.vencidas, 0),
    espera: lista.reduce((s, c) => s + c.espera.length, 0),
  }

  if (!podeRanking) return <SemPermissao motivo="O painel da equipe é exclusivo da Chefia e da Subchefia. Cada profissional vê a própria carga em “Meu trabalho” (D36)." />

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        faixa
        trilha={[{ rotulo: "Início", href: "/inicio" }, { rotulo: "Equipe e carga" }]}
        titulo="Equipe e carga de trabalho"
        descricao={`Carga ponderada pelo porte (pequeno ${pesos.pequeno}, médio ${pesos.medio}, grande ${pesos.grande}) com espera externa separada do trabalho interno (D36, RF-114).`}
        acoes={
          <PainelRanking
            disciplinas={disciplinas}
            gatilho={
              <Button variant="outline" className="border-celeste-400 bg-marinho-700 text-white hover:bg-marinho-800 hover:text-white">
                <ListOrdered aria-hidden /> Ver ranking
              </Button>
            }
          />
        }
      >
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {[
            { r: "Carga ponderada", v: tot.carga, u: "pontos" },
            { r: "Tarefas internas abertas", v: tot.abertas, u: "tarefas" },
            { r: "Vencidas", v: tot.vencidas, u: "tarefas" },
            { r: "Em espera externa", v: tot.espera, u: "fora da carga" },
          ].map((k) => (
            <div key={k.r} className="border-l-2 border-ouro-500 pl-3">
              <dt className="text-xs text-celeste-200">{k.r}</dt>
              <dd className="text-2xl font-semibold text-white">
                <NumeroAnimado valor={k.v} /> <span className="text-sm font-normal text-prata-300">{k.u}</span>
              </dd>
            </div>
          ))}
        </dl>
      </CabecalhoPagina>

      <Aviso tom="info" icone={EyeOff} titulo="O ranking não aparece por padrão">
        A comparação entre profissionais só é exibida quando a Chefia ou a Subchefia pede, dentro de uma mesma disciplina e período, e cada
        consulta fica registrada na auditoria (D36, RF-114A). Esta tela mostra apenas a carga.
      </Aviso>

      <Bloco
        icone={Users}
        titulo="Carga por profissional"
        descricao={`${lista.length} profissional(is) · a vencer = prazo nos próximos ${JANELA_A_VENCER} dias corridos`}
        acoes={
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
              <Label htmlFor="filtro-disciplina" className="text-xs text-grafite-600">Disciplina</Label>
              <Select value={disciplina} onValueChange={(v) => setDisciplina(v as "todas" | Disciplina)}>
                <SelectTrigger id="filtro-disciplina" className="h-9 w-52 border-grafite-600 bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas as disciplinas</SelectItem>
                  {disciplinas.map((d) => (
                    <SelectItem key={d} value={d}>{DISCIPLINAS[d]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <span id="rotulo-exibir" className="block text-xs text-grafite-600">Exibir</span>
              <ToggleGroup type="single" variant="outline" size="sm" value={exibir} onValueChange={(v) => v && setExibir(v as "carga" | "abertas")} aria-labelledby="rotulo-exibir">
                <ToggleGroupItem value="carga" className="data-[state=on]:bg-marinho-900 data-[state=on]:text-white">Carga ponderada</ToggleGroupItem>
                <ToggleGroupItem value="abertas" className="data-[state=on]:bg-marinho-900 data-[state=on]:text-white">Tarefas abertas</ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>
        }
      >
        {lista.length ? (
          <>
            <div className="hidden md:block">
              <Table>
                <TableCaption className="sr-only">Carga de trabalho por profissional</TableCaption>
                <TableHeader>
                  <TableRow className="bg-prata-100 hover:bg-prata-100">
                    <TableHead scope="col">Profissional</TableHead>
                    <TableHead scope="col" className="w-[26%]" aria-sort="descending">
                      {exibir === "carga" ? "Carga ponderada" : "Tarefas abertas"}
                    </TableHead>
                    <TableHead scope="col">Abertas por prioridade</TableHead>
                    <TableHead scope="col" className="text-right">Vencidas</TableHead>
                    <TableHead scope="col" className="text-right">A vencer</TableHead>
                    <TableHead scope="col">Espera externa</TableHead>
                    <TableHead scope="col"><span className="sr-only">Detalhes</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lista.map((c) => {
                    const aberto = expandido === c.usuario.id
                    const valor = exibir === "carga" ? c.carga : c.internas.length
                    return (
                      <Fragment key={c.usuario.id}>
                        <TableRow className={cn(aberto && "bg-celeste-200/30")}>
                          <TableHead scope="row" className="py-3 font-normal">
                            <span className="flex items-center gap-2.5">
                              <AvatarUsuario usuario={c.usuario} tamanho="sm" />
                              <span className="leading-tight">
                                <span className="block text-sm font-medium text-grafite-800">{c.usuario.posto} {c.usuario.nome}</span>
                                <span className="block text-xs text-grafite-600">{c.usuario.disciplina ? DISCIPLINAS[c.usuario.disciplina] : c.usuario.funcao}</span>
                              </span>
                            </span>
                          </TableHead>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Medidor valor={valor} maximo={maxCarga} rotulo={`${exibir === "carga" ? "Carga ponderada" : "Tarefas abertas"} de ${c.usuario.nome}`} texto={`${valor} ${exibir === "carga" ? "pontos" : "tarefas"}`} tom="marinho" />
                              <span className="w-14 shrink-0 text-right text-sm font-semibold text-marinho-900 tabular">
                                {valor} {exibir === "carga" ? "pts" : ""}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <ChipsPrioridade c={c} />
                          </TableCell>
                          <TableCell className={cn("text-right tabular", c.vencidas && "font-semibold text-vermelho-700")}>{c.vencidas}</TableCell>
                          <TableCell className="text-right tabular">{c.aVencer}</TableCell>
                          <TableCell>
                            <EsperaTexto c={c} />
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              aria-expanded={aberto}
                              aria-controls={`det-${c.usuario.id}`}
                              onClick={() => setExpandido(aberto ? null : c.usuario.id)}
                            >
                              Detalhar<span className="sr-only"> carga de {c.usuario.nome}</span>
                              <ChevronDown className={cn("transition-transform", aberto && "rotate-180")} aria-hidden />
                            </Button>
                          </TableCell>
                        </TableRow>
                        {aberto ? (
                          <TableRow id={`det-${c.usuario.id}`} className="hover:bg-transparent">
                            <TableCell colSpan={7} className="bg-prata-100/50 p-4 whitespace-normal">
                              <Detalhe c={c} />
                            </TableCell>
                          </TableRow>
                        ) : null}
                      </Fragment>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
            <ul className="space-y-3 md:hidden">
              {lista.map((c, i) => {
                const valor = exibir === "carga" ? c.carga : c.internas.length
                return (
                  <li key={c.usuario.id}>
                    <Entrada indice={i}>
                      <Collapsible className="rounded-lg border border-prata-300 p-3">
                        <div className="flex items-center gap-2.5">
                          <AvatarUsuario usuario={c.usuario} tamanho="sm" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-grafite-800">{c.usuario.nome}</p>
                            <p className="text-xs text-grafite-600">{c.usuario.disciplina ? DISCIPLINAS[c.usuario.disciplina] : c.usuario.funcao}</p>
                          </div>
                          <span className="text-lg font-semibold text-marinho-900 tabular">{valor}{exibir === "carga" ? " pts" : ""}</span>
                        </div>
                        <Medidor className="mt-2" valor={valor} maximo={maxCarga} rotulo={`Carga de ${c.usuario.nome}`} texto={`${valor}`} tom="marinho" />
                        <dl className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
                          <div><dt className="text-grafite-600">Abertas</dt><dd className="font-semibold tabular">{c.internas.length}</dd></div>
                          <div><dt className="text-grafite-600">Vencidas</dt><dd className={cn("font-semibold tabular", c.vencidas && "text-vermelho-700")}>{c.vencidas}</dd></div>
                          <div><dt className="text-grafite-600">A vencer</dt><dd className="font-semibold tabular">{c.aVencer}</dd></div>
                        </dl>
                        <div className="mt-2"><EsperaTexto c={c} /></div>
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" size="sm" className="mt-1 w-full">
                            Detalhar carga <ChevronDown aria-hidden />
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="pt-2">
                          <Detalhe c={c} />
                        </CollapsibleContent>
                      </Collapsible>
                    </Entrada>
                  </li>
                )
              })}
            </ul>
          </>
        ) : (
          <EstadoVazio titulo="Nenhum profissional nesta disciplina" />
        )}
      </Bloco>
    </div>
  )
}

function ChipsPrioridade({ c }: { c: CargaProfissional }) {
  const itens = ORDEM_PRIORIDADES.filter((p) => c.porPrioridade[p] > 0)
  if (!itens.length) return <span className="text-sm text-grafite-600">Nenhuma</span>
  return (
    <span className="flex flex-wrap gap-1">
      {itens.map((p) => (
        <span key={p} className="inline-flex items-center gap-1">
          <BadgePrioridade prioridade={p} />
          <span className="text-xs font-semibold tabular">×{c.porPrioridade[p]}</span>
        </span>
      ))}
    </span>
  )
}

function EsperaTexto({ c }: { c: CargaProfissional }) {
  if (!c.espera.length) return <span className="text-sm text-grafite-600">Nenhuma</span>
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-dashed border-ouro-700 bg-ouro-100/60 px-2 py-0.5 text-xs text-grafite-800">
      <Hourglass className="size-3.5 text-ouro-700" aria-hidden />
      {c.espera.length} tarefa(s) · {c.diasEspera} d.u.
    </span>
  )
}

function Detalhe({ c }: { c: CargaProfissional }) {
  const lista = (r: Partial<Record<string, number>>, rot: Record<string, string>) =>
    Object.entries(r).length ? (
      <ul className="space-y-0.5">
        {Object.entries(r).map(([k, v]) => (
          <li key={k} className="flex justify-between gap-3 text-sm">
            <span className="text-grafite-800">{rot[k] ?? k}</span>
            <span className="font-semibold tabular">{v}</span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-sm text-grafite-600">—</p>
    )
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h4 className="mb-1 text-xs font-semibold tracking-wide text-grafite-600 uppercase">Por tipo de demanda</h4>
          {lista(c.porTipo, TIPOS_DEMANDA)}
        </div>
        <div>
          <h4 className="mb-1 text-xs font-semibold tracking-wide text-grafite-600 uppercase">Por disciplina</h4>
          {lista(c.porDisciplina, DISCIPLINAS)}
        </div>
        <div>
          <h4 className="mb-1 text-xs font-semibold tracking-wide text-grafite-600 uppercase">Por prioridade</h4>
          {lista(Object.fromEntries(ORDEM_PRIORIDADES.filter((p) => c.porPrioridade[p]).map((p) => [p, c.porPrioridade[p]])), PRIORIDADES)}
        </div>
        <div>
          <h4 className="mb-1 text-xs font-semibold tracking-wide text-grafite-600 uppercase">Por porte</h4>
          {lista(Object.fromEntries((Object.keys(c.porPorte) as Porte[]).filter((p) => c.porPorte[p]).map((p) => [p, c.porPorte[p]])), PORTES)}
        </div>
      </div>
      {c.internas.length || c.espera.length ? (
        <div>
          <h4 className="mb-1 text-xs font-semibold tracking-wide text-grafite-600 uppercase">Tarefas</h4>
          <ul className="divide-y divide-prata-300/60">
            {[...c.internas, ...c.espera].map(({ tarefa, processo }) => (
              <li key={tarefa.id} className="flex flex-col gap-1 py-1.5 sm:flex-row sm:items-center sm:justify-between">
                <span className="min-w-0 text-sm text-grafite-800">
                  <LinkProcesso processo={processo} /> · {tarefa.titulo}
                </span>
                {c.espera.some((x) => x.tarefa.id === tarefa.id) ? (
                  <span className="text-xs text-ouro-700">Em espera externa · {rotulo(processo)}</span>
                ) : (
                  <Prazo data={tarefa.prazo} className="text-xs" />
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}

function PainelRanking({ gatilho, disciplinas }: { gatilho: ReactNode; disciplinas: Disciplina[] }) {
  const { dados, registrarAuditoria } = useArmazem()
  const padrao = disciplinas.includes("arquitetura") ? "arquitetura" : disciplinas[0]
  const [disciplina, setDisciplina] = useState<Disciplina>(padrao)
  const [periodo, setPeriodo] = useState(90)
  const [aberto, setAberto] = useState(false)
  const [consulta, setConsulta] = useState<{ disciplina: Disciplina; periodo: number } | null>(null)

  function consultar(d: Disciplina, p: number) {
    const rotuloPeriodo = PERIODOS.find((x) => x.dias === p)?.rotulo ?? `${p} dias`
    registrarAuditoria("ranking.consultar", `Ranking · ${DISCIPLINAS[d]} · ${rotuloPeriodo}`, "Consulta ao ranking (D36)")
    setConsulta({ disciplina: d, periodo: p })
  }

  const linhas: LinhaRanking[] = consulta ? calcularRanking(dados, consulta.disciplina, consulta.periodo) : []

  return (
    <Sheet
      open={aberto}
      onOpenChange={(v) => {
        setAberto(v)
        if (v) consultar(disciplina, periodo)
        else setConsulta(null)
      }}
    >
      {/* Abrir o ranking já executa e audita a consulta com a disciplina e o período selecionados. */}
      <SheetTrigger asChild>{gatilho}</SheetTrigger>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 text-marinho-900">
            <Trophy className="size-4 text-marinho-700" aria-hidden /> Ranking da disciplina
          </SheetTitle>
          <SheetDescription>Visão opcional, só para Chefia e Subchefia (D36, RF-114A).</SheetDescription>
        </SheetHeader>
        <div className="space-y-4 px-4 pb-6">
          <Aviso tom="alerta" icone={ShieldAlert} titulo="Esta consulta fica registrada na auditoria">
            Cada consulta grava quem consultou, a disciplina e o período.
          </Aviso>
          <form
            className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
            onSubmit={(e) => {
              e.preventDefault()
              consultar(disciplina, periodo)
            }}
          >
            <div className="space-y-1">
              <Label htmlFor="rk-disciplina">Disciplina (obrigatória)</Label>
              <Select value={disciplina} onValueChange={(v) => setDisciplina(v as Disciplina)} required>
                <SelectTrigger id="rk-disciplina" className="h-9 w-full border-grafite-600 bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {disciplinas.map((d) => (
                    <SelectItem key={d} value={d}>{DISCIPLINAS[d]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="rk-periodo">Período (obrigatório)</Label>
              <Select value={String(periodo)} onValueChange={(v) => setPeriodo(Number(v))} required>
                <SelectTrigger id="rk-periodo" className="h-9 w-full border-grafite-600 bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PERIODOS.map((p) => (
                    <SelectItem key={p.dias} value={String(p.dias)}>{p.rotulo}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit">Consultar</Button>
          </form>
          <p className="text-xs text-grafite-600">Não há opção “todas as disciplinas”: a comparação só vale dentro da mesma disciplina.</p>

          {consulta ? (
            <div>
              <p className="mb-2 text-sm text-grafite-800" aria-live="polite">
                {DISCIPLINAS[consulta.disciplina]} · {formatarData(somarDiasCorridos(HOJE, -consulta.periodo))} a {formatarData(HOJE)} · {linhas.length} profissional(is)
              </p>
              <Table>
                <TableCaption className="sr-only">Ranking de {DISCIPLINAS[consulta.disciplina]}</TableCaption>
                <TableHeader>
                  <TableRow className="bg-prata-100 hover:bg-prata-100">
                    <TableHead scope="col" className="w-12">Pos.</TableHead>
                    <TableHead scope="col">Profissional</TableHead>
                    <TableHead scope="col" className="text-right">Entregas pond.</TableHead>
                    <TableHead scope="col" className="text-right">No prazo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {linhas.map((l, i) => (
                    <TableRow key={l.usuario.id}>
                      <TableCell className="tabular">{i + 1}</TableCell>
                      <TableHead scope="row" className="font-normal text-grafite-800">
                        {l.usuario.nome}
                        <span className="block text-xs text-grafite-600">{l.entregas} entrega(s)</span>
                      </TableHead>
                      <TableCell className="text-right tabular">{l.pontos} pts</TableCell>
                      <TableCell className="text-right tabular">{l.entregas ? `${l.percentualNoPrazo}%` : "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <p className="mt-3 text-xs text-grafite-600">
                Cálculo: entregas concluídas no período (tarefas concluídas e processos encerrados como responsável principal), ponderadas pelo
                porte; “no prazo” compara a conclusão com o prazo da tarefa ou o prazo externo, descontando a espera externa.
              </p>
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}
