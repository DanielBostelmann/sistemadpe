"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import {
  AlarmClock,
  BellRing,
  CalendarClock,
  ChevronRight,
  CircleCheck,
  Clock3,
  FileSignature,
  FolderKanban,
  Gavel,
  Info,
  OctagonAlert,
  PauseCircle,
  ScanSearch,
  ShieldAlert,
  TriangleAlert,
  Users,
  type LucideIcon,
} from "lucide-react"
import { BadgePrioridade } from "@/components/dpe/badges"
import { Aviso, Bloco, CabecalhoPagina, EstadoVazio, Prazo } from "@/components/dpe/comuns"
import { CartaoKpi } from "@/components/dpe/kpi"
import { Entrada } from "@/components/dpe/movimento"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { FLUXOS, nomeFase } from "@/lib/dados/fluxos"
import { HOJE, formatarData } from "@/lib/dominio/regras"
import { NATUREZAS_PRAZO, PRIORIDADES, type CodigoFluxo } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import {
  JANELA_A_VENCER,
  JANELA_VENCIMENTOS,
  ROTULOS_DECISAO,
  ROTULOS_TIPO_PRAZO,
  alertasDaChefia,
  ativosPorFase,
  cargaPorProfissional,
  decisoesDaChefia,
  ehAberto,
  entradasSaidasPorMes,
  formatarDecimal,
  paradosAlemDoLimite,
  prazosDosProcessos,
  processosPorGrupoEstado,
  recortar,
  resumoPrazos,
  tempoMedioGeral,
  tempoPorFase,
  variacaoAtivos,
  vencimentosContratuais,
  type Alerta,
  type GrupoDecisao,
  type ItemDecisao,
} from "./calculos"
import { LinkProcesso, primeiroNome, useSaudacao } from "./comum"
import { FunilFases, GraficoCarga, GraficoEntradasSaidas, GraficoEstados, GraficoFasePrioridade, GraficoTempoFase } from "./graficos"

const formatarUmaCasa = (n: number) => formatarDecimal(Math.round(n * 10) / 10)

const ICONE_DECISAO: Record<GrupoDecisao, LucideIcon> = {
  triagem: ScanSearch,
  ratificacao: ShieldAlert,
  medicao: FileSignature,
  escalonado: BellRing,
  transicao: Gavel,
}

const ESTILO_ALERTA: Record<Alerta["gravidade"], { icone: LucideIcon; rotulo: string; classe: string }> = {
  critico: { icone: OctagonAlert, rotulo: "Crítico", classe: "bg-vermelho-100 text-vermelho-700" },
  alerta: { icone: TriangleAlert, rotulo: "Atenção", classe: "bg-ouro-100 text-ouro-700" },
  info: { icone: Info, rotulo: "Informativo", classe: "bg-celeste-200/60 text-marinho-900" },
}

export function PainelChefia() {
  const { dados, usuario, sessao } = useArmazem()
  const { usuarioPorId } = useConsultas()
  const saudacao = useSaudacao()
  const [unidade, setUnidade] = useState("todas")
  const [fluxo, setFluxo] = useState<"todos" | CodigoFluxo>("todos")
  const [todosAlertas, setTodosAlertas] = useState(false)
  const filtrando = unidade !== "todas" || fluxo !== "todos"

  const d = useMemo(
    () =>
      recortar(
        dados,
        (p) => (unidade === "todas" || p.unidadeDemandanteId === unidade) && (fluxo === "todos" || p.fluxo === fluxo),
      ),
    [dados, unidade, fluxo],
  )

  const calc = useMemo(() => {
    const ativos = d.processos.filter(ehAberto)
    const parados = paradosAlemDoLimite(d.processos)
    const prazos = prazosDosProcessos(d)
    const rp = resumoPrazos(prazos)
    const cargas = cargaPorProfissional(d)
    const tempo = tempoMedioGeral(d.processos)
    const venc = vencimentosContratuais(d)
    return {
      ativos,
      parados,
      escalonados: parados.filter((x) => x.situacao === "escalonado").length,
      prazos,
      rp,
      cargas,
      cargaTotal: cargas.reduce((s, c) => s + c.carga, 0),
      comCarga: cargas.filter((c) => c.carga > 0).length,
      tempo,
      venc,
      vencAVencer: venc.filter((v) => v.classe === "a_vencer"),
      vencVencidos: venc.filter((v) => v.classe === "vencido"),
      decisoes: decisoesDaChefia(d),
      alertas: alertasDaChefia(d),
      fases: ativosPorFase(d.processos),
      estados: processosPorGrupoEstado(d.processos),
      meses: entradasSaidasPorMes(d.processos),
      variacao: variacaoAtivos(d.processos),
      criticos: ativos.filter((p) => p.prioridade === "critica").length,
    }
  }, [d])

  const subchefia = sessao.perfil === "SUB"
  const decisoesPorGrupo = (Object.keys(ROTULOS_DECISAO) as GrupoDecisao[]).map((g) => ({
    grupo: g,
    itens: calc.decisoes.filter((x) => x.grupo === g),
  }))
  const alertasVisiveis = todosAlertas ? calc.alertas : calc.alertas.slice(0, 6)

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        faixa
        trilha={[{ rotulo: "Início" }]}
        titulo={
          <>
            {saudacao}, {usuario.posto} {primeiroNome(usuario)}.
          </>
        }
        descricao={
          <>
            {subchefia ? "Painel tático da Subchefia" : "Painel estratégico da Chefia"} · {calc.ativos.length} processos ativos,{" "}
            {calc.decisoes.length} {calc.decisoes.length === 1 ? "item pede" : "itens pedem"} sua decisão. Dados de {formatarData(HOJE)}.
          </>
        }
        acoes={
          <span className="vidro inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-celeste-200">
            <Clock3 className="size-3.5 text-ouro-500" aria-hidden /> Atualizado 01/12 às 09:40
          </span>
        }
      >
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Entrada indice={0}>
            <CartaoKpi
              variante="destaque"
              className="h-full"
              icone={FolderKanban}
              pergunta="Onde está o trabalho?"
              valor={calc.ativos.length}
              unidade="ativos"
              detalhe={`${calc.criticos} crítico(s) · ${calc.fases.length} fases com estoque`}
              tendencia={{
                delta: calc.variacao.delta,
                sentido: calc.variacao.delta > 0 ? "piora" : calc.variacao.delta < 0 ? "melhora" : "estavel",
                referencia: "em 30 dias",
              }}
              definicao={{
                definicao: "Processos com número DPE em estado aberto: ativo, aguardando, suspenso ou sobrestado.",
                formula: "Contagem de processos não encerrados nem cancelados. Tendência: aceitos menos concluídos nos últimos 30 dias.",
                fonte: "Processos (estado D10) · D43 indicador 1",
              }}
              hrefLista="/processos"
              rotuloLista="processos ativos"
            />
          </Entrada>
          <Entrada indice={1}>
            <CartaoKpi
              variante="destaque"
              className="h-full"
              icone={PauseCircle}
              pergunta="O que está parado?"
              valor={calc.parados.length}
              unidade="processos"
              detalhe={`${calc.escalonados} já escalonado(s) à Chefia`}
              definicao={{
                definicao: "Processos sem movimentação válida além do limite de alerta da prioridade (D11). Espera externa, suspensão e sobrestamento não contam.",
                formula: "Dias úteis desde a última movimentação ≥ limite de alerta (crítica 2, alta 5, média 10, baixa 15).",
                fonte: "Processos · parâmetros inat.* · D43 indicador 2",
              }}
              hrefLista="/processos?filtro=parados"
              rotuloLista="processos parados além do limite"
            />
          </Entrada>
          <Entrada indice={2}>
            <CartaoKpi
              variante="destaque"
              className="h-full"
              icone={AlarmClock}
              pergunta="O que vence ou venceu?"
              valor={calc.rp.vencidos.length}
              unidade="vencidos"
              detalhe={`Em ${calc.rp.processosVencidos} processo(s) · ${calc.rp.aVencer.length} a vencer em ${JANELA_A_VENCER} dias`}
              definicao={{
                definicao: "Prazos de processos abertos: prazo externo, prazo do estado, tarefas abertas fora de espera e comunicações pendentes.",
                formula: `Vencido: data anterior a hoje. A vencer: até ${JANELA_A_VENCER} dias corridos (janela VAL-09, editável).`,
                fonte: "Processos, tarefas e comunicações · D43 indicador 3",
              }}
              hrefLista="/processos?filtro=vencidos"
              rotuloLista="processos com prazo vencido"
            />
          </Entrada>
          <Entrada indice={3}>
            <CartaoKpi
              variante="destaque"
              className="h-full"
              icone={Gavel}
              pergunta="O que depende de você?"
              valor={calc.decisoes.length}
              unidade="itens"
              detalhe={`${calc.decisoes.filter((x) => x.grupo === "triagem").length} aceitação(ões) · ${calc.decisoes.filter((x) => x.grupo === "escalonado").length} escalonado(s)`}
              definicao={{
                definicao: "Atos reservados à Chefia/Subchefia: triagem nível 3, medições que caem para a Chefia (D25), escalonamentos e saídas de fase crítica (D09). Crítica provisória aparece para acompanhamento.",
                formula: "Soma dos itens da lista “Requer sua decisão”.",
                fonte: "Triagem, prioridades, medições e processos",
              }}
              hrefLista="#decisoes"
              rotuloLista="itens que requerem sua decisão"
            />
          </Entrada>
        </div>
      </CabecalhoPagina>

      <div className="flex flex-wrap items-end gap-3 rounded-xl bg-white px-4 py-3 elev-1">
        <div className="space-y-1">
          <Label htmlFor="filtro-unidade" className="text-xs text-grafite-600">Unidade demandante</Label>
          <Select value={unidade} onValueChange={setUnidade}>
            <SelectTrigger id="filtro-unidade" className="h-9 w-56 max-w-full border-grafite-600 bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as unidades</SelectItem>
              {dados.unidades
                .filter((u) => dados.processos.some((p) => p.unidadeDemandanteId === u.id))
                .map((u) => (
                  <SelectItem key={u.id} value={u.id}>{u.sigla} · {u.municipio}</SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="filtro-fluxo" className="text-xs text-grafite-600">Fluxo</Label>
          <Select value={fluxo} onValueChange={(v) => setFluxo(v as "todos" | CodigoFluxo)}>
            <SelectTrigger id="filtro-fluxo" className="h-9 w-56 max-w-full border-grafite-600 bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os fluxos</SelectItem>
              {(Object.keys(FLUXOS) as CodigoFluxo[]).map((f) => (
                <SelectItem key={f} value={f}>{f} · {FLUXOS[f].nome}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {filtrando ? (
          <Button variant="ghost" size="sm" className="text-royal-600" onClick={() => { setUnidade("todas"); setFluxo("todos") }}>
            Limpar filtros
          </Button>
        ) : null}
        <p className="ml-auto text-xs text-grafite-600" aria-live="polite">
          {filtrando ? `Filtros aplicados a todos os blocos · ${d.processos.length} registro(s)` : `Sem filtros · ${d.processos.length} registros`}
        </p>
      </div>

      <Aviso tom="info" titulo="Metas em definição (D43)" icone={Info}>
        Nos 3 primeiros meses de produção os indicadores são só de medição, sem meta. Ao fim do período, a Chefia aprova as metas com base
        nos números reais.
      </Aviso>

      <div className="grid gap-6 lg:grid-cols-5">
        <div id="decisoes" className="scroll-mt-24 lg:col-span-2">
          <Bloco
            className="h-full"
            indice={0}
            icone={Gavel}
            titulo="Requer sua decisão"
            descricao={`${calc.decisoes.length} item(ns) aguardando a Chefia/Subchefia`}
          >
            {calc.decisoes.length ? (
              <ul className="space-y-4">
                {decisoesPorGrupo
                  .filter((g) => g.itens.length)
                  .map((g) => (
                    <GrupoDecisaoLista key={g.grupo} grupo={g.grupo} itens={g.itens} />
                  ))}
              </ul>
            ) : (
              <EstadoVazio icone={CircleCheck} titulo="Nada aguardando sua decisão" descricao="Quando houver aceitação, escalonamento ou ato crítico, ele aparece aqui." />
            )}
          </Bloco>
        </div>
        <div className="lg:col-span-3">
          <Bloco
            className="h-full"
            indice={1}
            icone={BellRing}
            titulo="Alertas que pedem atenção"
            descricao="Priorizados por gravidade: ratificação, inatividade, prazos, revisões D15, NC e fiscalização"
          >
            {calc.alertas.length ? (
              <>
                <ul className="divide-y divide-prata-100">
                  {alertasVisiveis.map((a) => {
                    const e = ESTILO_ALERTA[a.gravidade]
                    const Icone = e.icone
                    return (
                      <li key={a.id} className="flex items-start gap-3 py-2.5 first:pt-0">
                        <span className={cn("mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[0.7rem] font-semibold", e.classe)}>
                          <Icone className="size-3.5" aria-hidden /> {e.rotulo}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-grafite-800">{a.tipo}</p>
                          <p className="text-xs text-grafite-600">
                            <span className="font-mono">{a.referencia}</span> · {a.descricao}
                          </p>
                        </div>
                        <Link href={a.href} className="shrink-0 self-center text-sm font-semibold text-royal-600 underline-offset-4 hover:underline">
                          Abrir<span className="sr-only"> alerta {a.tipo} de {a.referencia}</span> ›
                        </Link>
                      </li>
                    )
                  })}
                </ul>
                {calc.alertas.length > 6 ? (
                  <Button variant="ghost" size="sm" className="mt-2 text-royal-600" aria-expanded={todosAlertas} onClick={() => setTodosAlertas((v) => !v)}>
                    {todosAlertas ? "Mostrar menos" : `Ver todos os alertas (${calc.alertas.length})`}
                  </Button>
                ) : null}
              </>
            ) : (
              <EstadoVazio icone={CircleCheck} titulo="Nenhum alerta" descricao="Nenhum processo parado, prazo vencido ou ratificação pendente para estes filtros." />
            )}
          </Bloco>
        </div>
      </div>

      <section aria-labelledby="titulo-d43" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="titulo-d43" className="text-xl leading-7 font-semibold text-marinho-900">Indicadores do primeiro ciclo</h2>
            <p className="text-sm text-grafite-600">Os seis indicadores de D43: os três primeiros estão na faixa acima; abaixo, carga, tempo e vencimentos.</p>
          </div>
          <Link href="/relatorios" className="text-sm font-semibold text-royal-600 underline-offset-4 hover:underline">
            Abrir indicadores e relatórios ›
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Entrada indice={0}>
            <CartaoKpi
              className="h-full"
              icone={Users}
              pergunta="Como está a carga?"
              valor={calc.cargaTotal}
              unidade="pontos"
              detalhe={`${calc.comCarga} profissional(is) com tarefas internas · ${calc.cargas.reduce((s, c) => s + c.espera.length, 0)} tarefa(s) em espera externa, fora da carga`}
              definicao={{
                definicao: "Tarefas abertas de processos em andamento interno, ponderadas pelo porte do processo (D36).",
                formula: "Σ peso do porte (pequeno 1, médio 2, grande 3) por tarefa aberta. Espera externa e pausas ficam separadas.",
                fonte: "Tarefas · parâmetro carga.pesos · D43 indicador 4",
              }}
              hrefLista="#carga"
              rotuloLista="carga por profissional"
            />
          </Entrada>
          <Entrada indice={1}>
            <CartaoKpi
              className="h-full"
              icone={Clock3}
              pergunta="Onde o processo demora?"
              valor={calc.tempo.ativo}
              formatar={formatarUmaCasa}
              unidade="d.u. ativos"
              detalhe={`Espera externa média: ${formatarDecimal(calc.tempo.espera)} d.u., medida à parte (${calc.tempo.processosEmEspera} processo(s) em espera)`}
              definicao={{
                definicao: "Tempo médio por fase em dias úteis, separando execução interna e espera externa (M14).",
                formula: "Média da duração das fases concluídas e da fase atual; espera externa calculada desde a última movimentação.",
                fonte: "Fases dos processos · D43 indicador 5 (estimativa)",
              }}
              hrefLista="#tempo-fase"
              rotuloLista="tempo médio por fase"
            />
          </Entrada>
          <Entrada indice={2}>
            <CartaoKpi
              className="h-full"
              icone={CalendarClock}
              pergunta="O que vence nos próximos dias?"
              valor={calc.vencAVencer.length}
              unidade="itens"
              detalhe={`${calc.vencVencidos.length} já vencido(s) · Cobertura atual: contratos (vigência, medição e fiscalização). Documentos e garantias sem validade cadastrada.`}
              definicao={{
                definicao: "Vencimentos contratuais nos próximos dias: fim de vigência, próxima medição e próxima fiscalização periódica.",
                formula: `Itens com data entre hoje e ${JANELA_VENCIMENTOS} dias corridos.`,
                fonte: "Contratos · D43 indicador 6",
              }}
              hrefLista="/contratos"
              rotuloLista="contratos com vencimentos"
            />
          </Entrada>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <GraficoFasePrioridade linhas={calc.fases} indice={0} />
        <GraficoEstados grupos={calc.estados} indice={1} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <GraficoEntradasSaidas meses={calc.meses} indice={0} />
        <GraficoTempoFase id="tempo-fase" calcular={(f) => tempoPorFase(d.processos, f)} indice={1} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <GraficoCarga id="carga" cargas={calc.cargas} indice={0} />
        <FunilFases processos={d.processos} indice={1} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Bloco
          indice={0}
          icone={AlarmClock}
          titulo="Prazos vencidos e a vencer"
          descricao={`${calc.rp.vencidos.length} vencido(s) · ${calc.rp.aVencer.length} a vencer em ${JANELA_A_VENCER} dias`}
          acoes={
            <span className="flex gap-3 text-sm font-semibold">
              <Link href="/processos?filtro=vencidos" className="text-royal-600 underline-offset-4 hover:underline">Vencidos ›</Link>
              <Link href="/processos?filtro=a-vencer" className="text-royal-600 underline-offset-4 hover:underline">A vencer ›</Link>
            </span>
          }
        >
          {[...calc.rp.vencidos, ...calc.rp.aVencer].length ? (
            <ul className="divide-y divide-prata-100">
              {[...calc.rp.vencidos, ...calc.rp.aVencer].slice(0, 7).map((i) => (
                <li key={i.id} className="flex flex-col gap-1 py-2.5 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm">
                      <LinkProcesso processo={i.processo} />
                      <span className="text-xs text-grafite-600">{ROTULOS_TIPO_PRAZO[i.tipo]}</span>
                    </p>
                    <p className="truncate text-sm text-grafite-800">{i.descricao}</p>
                    <p className="text-xs text-grafite-600">Responsável: {usuarioPorId(i.responsavelId)?.nome ?? "não designado"}</p>
                  </div>
                  <Prazo data={i.data} natureza={i.natureza} className="shrink-0 text-xs sm:text-right" />
                </li>
              ))}
            </ul>
          ) : (
            <EstadoVazio icone={CircleCheck} titulo="Nenhum prazo vencido ou próximo" />
          )}
        </Bloco>
        <Bloco
          indice={1}
          icone={PauseCircle}
          titulo="Parados além do limite"
          descricao="Dias úteis sem movimentação válida e limite aplicável (D11)"
          acoes={
            <Link href="/processos?filtro=parados" className="text-sm font-semibold text-royal-600 underline-offset-4 hover:underline">
              Ver lista<span className="sr-only"> de processos parados</span> ›
            </Link>
          }
        >
          {calc.parados.length ? (
            <ul className="divide-y divide-prata-100">
              {calc.parados.slice(0, 7).map((x) => (
                <li key={x.processo.id} className="flex flex-col gap-1 py-2.5 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2">
                      <LinkProcesso processo={x.processo} />
                      <BadgePrioridade prioridade={x.processo.prioridade} />
                    </p>
                    <p className="truncate text-sm text-grafite-800">{x.processo.titulo}</p>
                    <p className="text-xs text-grafite-600">
                      {nomeFase(x.processo.faseAtual)} · {usuarioPorId(x.processo.responsavelId)?.nome ?? "sem responsável"}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 self-start rounded-md px-2 py-0.5 text-xs font-semibold sm:self-center",
                      x.situacao === "escalonado" ? "bg-vermelho-100 text-vermelho-700" : "bg-ouro-100 text-ouro-700",
                    )}
                  >
                    {x.situacao === "escalonado" ? <OctagonAlert className="size-3.5" aria-hidden /> : <TriangleAlert className="size-3.5" aria-hidden />}
                    {x.dias} d.u. · {x.situacao === "escalonado" ? `escalonado (limite ${x.limiteEscalonamento})` : `alerta (limite ${x.limiteAlerta})`}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EstadoVazio icone={CircleCheck} titulo="Nenhum processo parado além do limite" />
          )}
        </Bloco>
      </div>

      <p className="text-xs text-grafite-600">
        Fontes: processos, tarefas, comunicações e contratos do ambiente de demonstração (dados fictícios, D31). Prioridades:{" "}
        {Object.values(PRIORIDADES).join(", ")}. Naturezas de prazo externo: {Object.values(NATUREZAS_PRAZO).join(", ").toLowerCase()}.
      </p>
    </div>
  )
}

function GrupoDecisaoLista({ grupo, itens }: { grupo: GrupoDecisao; itens: ItemDecisao[] }) {
  const Icone = ICONE_DECISAO[grupo]
  return (
    <li>
      <h3 className="flex items-center justify-between gap-2 text-sm font-semibold text-grafite-800">
        <span className="flex items-center gap-2">
          <Icone className="size-4 text-marinho-700" aria-hidden />
          {ROTULOS_DECISAO[grupo]}
        </span>
        <span className="grid min-w-6 place-items-center rounded-full bg-marinho-900 px-1.5 text-xs text-white tabular">{itens.length}</span>
      </h3>
      <ul className="mt-1.5 space-y-1">
        {itens.slice(0, 3).map((i) => (
          <li key={i.id}>
            <Link
              href={i.href}
              className="group flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-prata-100"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-grafite-800">{i.titulo}</span>
                <span className="block truncate text-xs text-grafite-600">{i.detalhe}</span>
              </span>
              {i.processo && grupo !== "medicao" ? <BadgePrioridade prioridade={i.processo.prioridade} className="hidden sm:inline-flex" /> : null}
              <ChevronRight className="size-4 shrink-0 text-grafite-600" aria-hidden />
            </Link>
          </li>
        ))}
        {itens.length > 3 ? <li className="px-2 text-xs text-grafite-600">e mais {itens.length - 3}</li> : null}
      </ul>
    </li>
  )
}
