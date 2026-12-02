"use client"

import Link from "next/link"
import { useId, useState, type ReactNode } from "react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Pie, PieChart, XAxis, YAxis } from "recharts"
import { Clock3, FolderKanban, GitCommitHorizontal, PieChart as IconePizza, TrendingUp, Users, type LucideIcon } from "lucide-react"
import { Bloco, EstadoVazio } from "@/components/dpe/comuns"
import { useSemMovimento } from "@/components/dpe/movimento"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FLUXOS } from "@/lib/dados/fluxos"
import { DISCIPLINAS, PRIORIDADES, type CodigoFluxo, type Processo } from "@/lib/dominio/tipos"
import {
  ORDEM_PRIORIDADES,
  formatarDecimal,
  funilDoFluxo,
  type CargaProfissional,
  type LinhaFasePrioridade,
  type TempoFase,
  type processosPorGrupoEstado,
  type entradasSaidasPorMes,
} from "./calculos"
import { COR, CORES_PRIORIDADE, LegendaInterativa, Medidor, PainelGrafico, SeletorFluxo, nomeCurto, useSeriesOcultas } from "./comum"

const idSvg = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, "")

const CONFIG_PRIORIDADE = Object.fromEntries(
  ORDEM_PRIORIDADES.map((p) => [p, { label: PRIORIDADES[p], color: CORES_PRIORIDADE[p] }]),
) satisfies ChartConfig

// ------------------------------------------------------------------ ativos por fase e prioridade

export function GraficoFasePrioridade({ linhas, indice }: { linhas: LinhaFasePrioridade[]; indice?: number }) {
  const sem = useSemMovimento()
  const { ocultas, alternar } = useSeriesOcultas()
  const total = linhas.reduce((s, l) => s + l.total, 0)
  const maior = [...linhas].sort((a, b) => b.total - a.total)[0]
  const resumo = maior
    ? `${total} processos ativos em ${linhas.length} fases. Fase com mais processos: ${maior.codigo} ${maior.nome}, ${maior.total}.`
    : "Nenhum processo ativo para estes filtros."
  return (
    <PainelGrafico
      indice={indice}
      icone={FolderKanban}
      titulo="Onde está o trabalho: ativos por fase e prioridade"
      descricao="Estoque atual em cada fase dos fluxos F0–F3"
      resumo={resumo}
      tabela={
        <Table>
          <TableCaption className="sr-only">Processos ativos por fase e prioridade</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Fase</TableHead>
              {ORDEM_PRIORIDADES.map((p) => (
                <TableHead key={p} scope="col" className="text-right">{PRIORIDADES[p]}</TableHead>
              ))}
              <TableHead scope="col" className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {linhas.map((l) => (
              <TableRow key={l.codigo}>
                <TableHead scope="row" className="font-normal text-grafite-800">
                  <span className="font-mono text-xs text-grafite-600">{l.codigo}</span> {l.nome}
                </TableHead>
                {ORDEM_PRIORIDADES.map((p) => (
                  <TableCell key={p} className="text-right tabular">{l[p]}</TableCell>
                ))}
                <TableCell className="text-right font-semibold tabular">{l.total}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      }
    >
      {linhas.length ? (
        <>
          <LegendaInterativa
            series={ORDEM_PRIORIDADES.map((p) => ({ chave: p, rotulo: PRIORIDADES[p], cor: CORES_PRIORIDADE[p] }))}
            ocultas={ocultas}
            alternar={alternar}
          />
          <ChartContainer config={CONFIG_PRIORIDADE} className="aspect-auto w-full" style={{ height: Math.max(180, linhas.length * 30 + 30) }}>
            <BarChart accessibilityLayer data={linhas} layout="vertical" margin={{ left: 0, right: 12, top: 0, bottom: 0 }} barCategoryGap={6}>
              <CartesianGrid horizontal={false} />
              <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="rotulo" width={150} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
              <ChartTooltip
                cursor={{ fill: "var(--muted)" }}
                content={
                  <ChartTooltipContent
                    labelFormatter={(_, p) => {
                      const l = p?.[0]?.payload as LinhaFasePrioridade | undefined
                      return l ? `${l.codigo} · ${l.nome}` : ""
                    }}
                  />
                }
              />
              {ORDEM_PRIORIDADES.filter((p) => !ocultas.has(p)).map((p) => (
                <Bar key={p} dataKey={p} stackId="prioridade" fill={`var(--color-${p})`} isAnimationActive={!sem} animationDuration={300} />
              ))}
            </BarChart>
          </ChartContainer>
        </>
      ) : (
        <EstadoVazio titulo="Nenhum processo ativo" descricao="Nenhum processo ativo para estes filtros." />
      )}
    </PainelGrafico>
  )
}

// ------------------------------------------------------------------ rosca de estados

export function GraficoEstados({ grupos, indice }: { grupos: ReturnType<typeof processosPorGrupoEstado>; indice?: number }) {
  const sem = useSemMovimento()
  const total = grupos.reduce((s, g) => s + g.total, 0)
  const dadosPie = grupos.filter((g) => g.total > 0).map((g) => ({ chave: g.chave, total: g.total, fill: g.cor }))
  const config = Object.fromEntries(grupos.map((g) => [g.chave, { label: g.rotulo, color: g.cor }])) satisfies ChartConfig
  const resumo = `${total} registros: ${grupos.map((g) => `${g.rotulo.toLowerCase()} ${g.total}`).join(", ")}.`
  return (
    <PainelGrafico
      indice={indice}
      icone={IconePizza}
      titulo="Situação geral"
      descricao="Solicitações e processos por estado (D10)"
      resumo={resumo}
      tabela={
        <Table>
          <TableCaption className="sr-only">Processos por estado</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Grupo e estado</TableHead>
              <TableHead scope="col" className="text-right">Quantidade</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {grupos.flatMap((g) => [
              <TableRow key={g.chave} className="bg-prata-100/60">
                <TableHead scope="row" className="text-grafite-800">{g.rotulo}</TableHead>
                <TableCell className="text-right font-semibold tabular">{g.total}</TableCell>
              </TableRow>,
              ...g.estados
                .filter((e) => e.total > 0)
                .map((e) => (
                  <TableRow key={`${g.chave}-${e.estado}`}>
                    <TableHead scope="row" className="pl-6 font-normal text-grafite-600">{e.estado.replaceAll("_", " ")}</TableHead>
                    <TableCell className="text-right tabular">{e.total}</TableCell>
                  </TableRow>
                )),
            ])}
          </TableBody>
        </Table>
      }
    >
      <div className="relative">
        <ChartContainer config={config} className="mx-auto aspect-square max-h-[220px]">
          <PieChart accessibilityLayer>
            <ChartTooltip content={<ChartTooltipContent nameKey="chave" hideLabel />} />
            <Pie
              data={dadosPie}
              dataKey="total"
              nameKey="chave"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={2}
              stroke="#fff"
              strokeWidth={2}
              isAnimationActive={!sem}
              animationDuration={300}
            />
          </PieChart>
        </ChartContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden>
          <div className="text-center">
            <p className="text-3xl font-semibold text-marinho-900 tabular">{total}</p>
            <p className="text-xs text-grafite-600">registros</p>
          </div>
        </div>
      </div>
      <ul className="mt-3 grid gap-1.5 text-sm">
        {grupos.map((g) => (
          <li key={g.chave} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-grafite-800">
              <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: g.cor }} aria-hidden />
              {g.rotulo}
            </span>
            <span className="font-semibold text-marinho-900 tabular">{g.total}</span>
          </li>
        ))}
      </ul>
    </PainelGrafico>
  )
}

// ------------------------------------------------------------------ entradas x saídas

export function GraficoEntradasSaidas({ meses, indice }: { meses: ReturnType<typeof entradasSaidasPorMes>; indice?: number }) {
  const sem = useSemMovimento()
  const uid = idSvg(useId())
  const { ocultas, alternar } = useSeriesOcultas()
  const config = {
    entradas: { label: "Solicitações recebidas", color: COR.royal },
    saidas: { label: "Concluídos ou cancelados", color: COR.verde },
  } satisfies ChartConfig
  const totEnt = meses.reduce((s, m) => s + m.entradas, 0)
  const totSai = meses.reduce((s, m) => s + m.saidas, 0)
  const resumo = `De janeiro a ${meses.at(-1)?.mes ?? "—"}: ${totEnt} solicitações recebidas e ${totSai} processos concluídos ou cancelados.`
  return (
    <PainelGrafico
      indice={indice}
      icone={TrendingUp}
      titulo="Entradas e saídas por mês"
      descricao="Entrada mensal e vazão (M14.2). Vazão não mede produtividade sozinha."
      resumo={resumo}
      tabela={
        <Table>
          <TableCaption className="sr-only">Entradas e saídas por mês</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Mês</TableHead>
              <TableHead scope="col" className="text-right">Recebidas</TableHead>
              <TableHead scope="col" className="text-right">Aceitas</TableHead>
              <TableHead scope="col" className="text-right">Concluídas ou canceladas</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {meses.map((m) => (
              <TableRow key={m.chave}>
                <TableHead scope="row" className="font-normal capitalize text-grafite-800">{m.mes}</TableHead>
                <TableCell className="text-right tabular">{m.entradas}</TableCell>
                <TableCell className="text-right tabular">{m.aceitas}</TableCell>
                <TableCell className="text-right tabular">{m.saidas}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      }
    >
      <LegendaInterativa
        series={[
          { chave: "entradas", rotulo: config.entradas.label, cor: COR.royal },
          { chave: "saidas", rotulo: config.saidas.label, cor: COR.verde },
        ]}
        ocultas={ocultas}
        alternar={alternar}
      />
      <ChartContainer config={config} className="aspect-auto h-[240px] w-full">
        <AreaChart accessibilityLayer data={meses} margin={{ left: -18, right: 8, top: 8, bottom: 0 }}>
          <defs>
            <linearGradient id={`${uid}-ent`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-entradas)" stopOpacity={0.28} />
              <stop offset="95%" stopColor="var(--color-entradas)" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id={`${uid}-sai`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-saidas)" stopOpacity={0.28} />
              <stop offset="95%" stopColor="var(--color-saidas)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="mes" tickLine={false} axisLine={false} tickMargin={6} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
          <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
          {!ocultas.has("entradas") ? (
            <Area dataKey="entradas" type="monotone" stroke="var(--color-entradas)" strokeWidth={2} fill={`url(#${uid}-ent)`} isAnimationActive={!sem} animationDuration={300} />
          ) : null}
          {!ocultas.has("saidas") ? (
            <Area dataKey="saidas" type="monotone" stroke="var(--color-saidas)" strokeWidth={2} strokeDasharray="5 3" fill={`url(#${uid}-sai)`} isAnimationActive={!sem} animationDuration={300} />
          ) : null}
        </AreaChart>
      </ChartContainer>
    </PainelGrafico>
  )
}

// ------------------------------------------------------------------ tempo médio por fase

export function GraficoTempoFase({
  calcular,
  indice,
  id,
}: {
  calcular: (f: CodigoFluxo) => TempoFase[]
  indice?: number
  id?: string
}) {
  const sem = useSemMovimento()
  const uid = idSvg(useId())
  const [fluxo, setFluxo] = useState<CodigoFluxo>("F2")
  const { ocultas, alternar } = useSeriesOcultas()
  const linhas = calcular(fluxo)
  const config = {
    ativo: { label: "Tempo ativo (d.u.)", color: COR.marinho },
    espera: { label: "Espera externa (d.u.)", color: COR.ouro },
  } satisfies ChartConfig
  const comDado = linhas.filter((l) => l.medicoes > 0)
  const maisLonga = [...comDado].sort((a, b) => b.ativo - a.ativo)[0]
  const maiorEspera = [...linhas].sort((a, b) => b.espera - a.espera)[0]
  const resumo = maisLonga
    ? `${fluxo}: fase com maior tempo ativo médio é ${maisLonga.nome}, ${formatarDecimal(maisLonga.ativo)} dias úteis.${maiorEspera && maiorEspera.espera > 0 ? ` Maior espera externa: ${maiorEspera.nome}, ${formatarDecimal(maiorEspera.espera)} dias úteis.` : " Nenhuma espera externa medida."}`
    : `${fluxo}: sem fases medidas para estes filtros.`
  return (
    <PainelGrafico
      id={id}
      indice={indice}
      icone={Clock3}
      titulo="Onde o processo demora: tempo médio por fase"
      descricao="Tempo ativo e espera externa lado a lado, nunca somados (M14)"
      resumo={resumo}
      acoes={<SeletorFluxo valor={fluxo} aoMudar={setFluxo} rotulo="Fluxo do gráfico de tempo" />}
      rodape={
        <p className="text-xs text-grafite-600">
          Estimativa a partir das datas de início e fim das fases. Na fase atual, o tempo desde a última movimentação de
          processo em espera externa conta como espera. Suspensos e sobrestados não entram.
        </p>
      }
      tabela={
        <Table>
          <TableCaption className="sr-only">Tempo médio por fase do fluxo {fluxo}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Fase</TableHead>
              <TableHead scope="col" className="text-right">Tempo ativo médio</TableHead>
              <TableHead scope="col" className="text-right">Espera externa média</TableHead>
              <TableHead scope="col" className="text-right">Medições</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {linhas.map((l) => (
              <TableRow key={l.codigo}>
                <TableHead scope="row" className="font-normal text-grafite-800">
                  <span className="font-mono text-xs text-grafite-600">{l.codigo}</span> {l.nome}
                </TableHead>
                <TableCell className="text-right tabular">{l.medicoes ? `${formatarDecimal(l.ativo)} d.u.` : "—"}</TableCell>
                <TableCell className="text-right tabular">{l.comEspera ? `${formatarDecimal(l.espera)} d.u.` : "—"}</TableCell>
                <TableCell className="text-right tabular">{l.medicoes}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      }
    >
      <LegendaInterativa
        series={[
          { chave: "ativo", rotulo: "Tempo ativo", cor: COR.marinho },
          { chave: "espera", rotulo: "Espera externa (hachurada)", cor: COR.ouro, hachura: true },
        ]}
        ocultas={ocultas}
        alternar={alternar}
      />
      <ChartContainer config={config} className="aspect-auto h-[240px] w-full">
        <BarChart accessibilityLayer data={linhas} margin={{ left: -18, right: 8, top: 8, bottom: 0 }} barGap={2}>
          <defs>
            <pattern id={`${uid}-hachura`} patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
              <rect width="6" height="6" fill="var(--color-espera)" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#fff" strokeWidth="2" strokeOpacity="0.55" />
            </pattern>
          </defs>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="codigo" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} interval={0} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
          <ChartTooltip
            cursor={{ fill: "var(--muted)" }}
            content={
              <ChartTooltipContent
                labelFormatter={(_, p) => {
                  const l = p?.[0]?.payload as TempoFase | undefined
                  return l ? `${l.codigo} · ${l.nome}` : ""
                }}
              />
            }
          />
          {!ocultas.has("ativo") ? (
            <Bar dataKey="ativo" fill="var(--color-ativo)" radius={[4, 4, 0, 0]} isAnimationActive={!sem} animationDuration={300} />
          ) : null}
          {!ocultas.has("espera") ? (
            <Bar dataKey="espera" fill={`url(#${uid}-hachura)`} stroke="var(--color-espera)" radius={[4, 4, 0, 0]} isAnimationActive={!sem} animationDuration={300} />
          ) : null}
        </BarChart>
      </ChartContainer>
    </PainelGrafico>
  )
}

// ------------------------------------------------------------------ carga por profissional

export function GraficoCarga({ cargas, indice, id }: { cargas: CargaProfissional[]; indice?: number; id?: string }) {
  const sem = useSemMovimento()
  const linhas = cargas
    .filter((c) => c.carga > 0 || c.espera.length > 0)
    .map((c) => ({ nome: nomeCurto(c.usuario), carga: c.carga, espera: c.espera.length, c }))
  const config = {
    carga: { label: "Carga ponderada (pontos)", color: COR.marinho },
  } satisfies ChartConfig
  const total = cargas.reduce((s, c) => s + c.carga, 0)
  const maior = linhas[0]
  const resumo = maior
    ? `Carga total de ${total} pontos em ${linhas.filter((l) => l.carga > 0).length} profissionais. Maior carga: ${maior.c.usuario.nome}, ${maior.carga} pontos.`
    : "Nenhuma tarefa aberta para estes filtros."
  return (
    <PainelGrafico
      id={id}
      indice={indice}
      icone={Users}
      titulo="Como está a carga: por profissional"
      descricao="Tarefas abertas ponderadas pelo porte (D36). Espera externa fica fora da carga."
      resumo={resumo}
      acoes={
        <Link href="/equipe" className="text-sm font-semibold text-royal-600 underline-offset-4 hover:underline">
          Ver equipe ›
        </Link>
      }
      tabela={
        <Table>
          <TableCaption className="sr-only">Carga por profissional</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Profissional</TableHead>
              <TableHead scope="col" className="text-right">Carga ponderada</TableHead>
              <TableHead scope="col" className="text-right">Abertas</TableHead>
              <TableHead scope="col" className="text-right">Vencidas</TableHead>
              <TableHead scope="col" className="text-right">A vencer</TableHead>
              <TableHead scope="col" className="text-right">Espera externa</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cargas.map((c) => (
              <TableRow key={c.usuario.id}>
                <TableHead scope="row" className="font-normal text-grafite-800">
                  {c.usuario.nome}
                  {c.usuario.disciplina ? <span className="block text-xs text-grafite-600">{DISCIPLINAS[c.usuario.disciplina]}</span> : null}
                </TableHead>
                <TableCell className="text-right font-semibold tabular">{c.carga} pts</TableCell>
                <TableCell className="text-right tabular">{c.internas.length}</TableCell>
                <TableCell className="text-right tabular">{c.vencidas}</TableCell>
                <TableCell className="text-right tabular">{c.aVencer}</TableCell>
                <TableCell className="text-right tabular">
                  {c.espera.length} tarefa(s) · {c.diasEspera} d.u.
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      }
    >
      {linhas.length ? (
        <ChartContainer config={config} className="aspect-auto w-full" style={{ height: Math.max(160, linhas.length * 30 + 20) }}>
          <BarChart accessibilityLayer data={linhas} layout="vertical" margin={{ left: 0, right: 24, top: 0, bottom: 0 }} barCategoryGap={6}>
            <CartesianGrid horizontal={false} />
            <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
            <YAxis type="category" dataKey="nome" width={104} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
            <ChartTooltip cursor={{ fill: "var(--muted)" }} content={<ChartTooltipContent />} />
            <Bar dataKey="carga" fill="var(--color-carga)" radius={[0, 4, 4, 0]} isAnimationActive={!sem} animationDuration={300} />
          </BarChart>
        </ChartContainer>
      ) : (
        <EstadoVazio titulo="Sem carga aberta" descricao="Nenhuma tarefa aberta para estes filtros." />
      )}
    </PainelGrafico>
  )
}

// ------------------------------------------------------------------ funil / estoque por fase

export function FunilFases({ processos, indice }: { processos: Processo[]; indice?: number }) {
  const [fluxo, setFluxo] = useState<CodigoFluxo>("F2")
  const linhas = funilDoFluxo(processos, fluxo)
  const max = Math.max(1, ...linhas.map((l) => l.total))
  const total = linhas.reduce((s, l) => s + l.total, 0)
  return (
    <Bloco
      indice={indice}
      icone={GitCommitHorizontal}
      titulo="Funil e estoque por fase"
      descricao={`${FLUXOS[fluxo].nome} · ${total} processo(s) aberto(s)`}
      acoes={<SeletorFluxo valor={fluxo} aoMudar={setFluxo} rotulo="Fluxo do funil" />}
    >
      <ol className="space-y-2">
        {linhas.map((l, i) => (
          <li key={l.codigo} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[12rem_minmax(0,1fr)_auto]">
            <span className="min-w-0 truncate text-sm text-grafite-800" title={l.nome}>
              <span className="font-mono text-xs text-grafite-600">{String(i + 1).padStart(2, "0")}</span> {l.nome}
            </span>
            <span className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto">
              <span className="block h-5 rounded-md bg-prata-100">
                <span
                  className="block h-full rounded-md bg-gradient-to-r from-marinho-700 to-royal-600"
                  style={{ width: `${(l.total / max) * 100}%`, minWidth: l.total ? "0.5rem" : 0 }}
                  aria-hidden
                />
              </span>
            </span>
            <span className="text-right text-sm whitespace-nowrap tabular">
              <span className="font-semibold text-marinho-900">{l.total}</span>
              {l.emEspera ? <span className="text-xs text-ouro-700"> · {l.emEspera} em espera</span> : null}
            </span>
          </li>
        ))}
      </ol>
    </Bloco>
  )
}

// ------------------------------------------------------------------ genéricos: barras e rosca com tabela equivalente

export const PALETA = [COR.marinho, COR.royal, COR.verde, COR.ouro, COR.vermelho, COR.grafite]

export interface SerieGrafico {
  chave: string
  rotulo: string
  cor: string
}

export function GraficoBarras({
  titulo,
  descricao,
  icone,
  indice,
  dados,
  categoria,
  rotuloCategoria,
  series,
  empilhado,
  horizontal,
  resumo,
  acoes,
  rodape,
}: {
  titulo: string
  descricao?: string
  icone?: LucideIcon
  indice?: number
  dados: Record<string, string | number>[]
  categoria: string
  rotuloCategoria: string
  series: SerieGrafico[]
  empilhado?: boolean
  horizontal?: boolean
  resumo: string
  acoes?: ReactNode
  rodape?: ReactNode
}) {
  const sem = useSemMovimento()
  const { ocultas, alternar } = useSeriesOcultas()
  const config = Object.fromEntries(series.map((s) => [s.chave, { label: s.rotulo, color: s.cor }])) satisfies ChartConfig
  const altura = horizontal ? Math.max(160, dados.length * 32 + 30) : 240
  return (
    <PainelGrafico
      indice={indice}
      icone={icone}
      titulo={titulo}
      descricao={descricao}
      resumo={resumo}
      acoes={acoes}
      rodape={rodape}
      tabela={
        <Table>
          <TableCaption className="sr-only">{titulo}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">{rotuloCategoria}</TableHead>
              {series.map((s) => (
                <TableHead key={s.chave} scope="col" className="text-right">{s.rotulo}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {dados.map((d, i) => (
              <TableRow key={`${d[categoria]}-${i}`}>
                <TableHead scope="row" className="font-normal text-grafite-800">{d[categoria]}</TableHead>
                {series.map((s) => (
                  <TableCell key={s.chave} className="text-right tabular">{typeof d[s.chave] === "number" ? (d[s.chave] as number).toLocaleString("pt-BR") : d[s.chave]}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      }
    >
      {dados.length ? (
        <>
          {series.length > 1 ? <LegendaInterativa series={series} ocultas={ocultas} alternar={alternar} /> : null}
          <ChartContainer config={config} className="aspect-auto w-full" style={{ height: altura }}>
            <BarChart
              accessibilityLayer
              data={dados}
              layout={horizontal ? "vertical" : "horizontal"}
              margin={horizontal ? { left: 0, right: 16, top: 0, bottom: 0 } : { left: -18, right: 8, top: 8, bottom: 0 }}
              barCategoryGap={horizontal ? 6 : "20%"}
            >
              <CartesianGrid horizontal={!horizontal} vertical={Boolean(horizontal)} />
              {horizontal ? (
                <>
                  <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey={categoria} width={130} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                </>
              ) : (
                <>
                  <XAxis dataKey={categoria} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} interval={0} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
                </>
              )}
              <ChartTooltip cursor={{ fill: "var(--muted)" }} content={<ChartTooltipContent />} />
              {series
                .filter((s) => !ocultas.has(s.chave))
                .map((s, i, arr) => (
                  <Bar
                    key={s.chave}
                    dataKey={s.chave}
                    stackId={empilhado ? "a" : undefined}
                    fill={`var(--color-${s.chave})`}
                    radius={empilhado && i < arr.length - 1 ? 0 : horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]}
                    isAnimationActive={!sem}
                    animationDuration={300}
                  />
                ))}
            </BarChart>
          </ChartContainer>
        </>
      ) : (
        <EstadoVazio titulo="Nenhum registro no período" descricao="Não há dados para estes filtros." />
      )}
    </PainelGrafico>
  )
}

export function GraficoRosca({
  titulo,
  descricao,
  icone,
  indice,
  dados,
  resumo,
  rotuloCategoria,
  rotuloValor = "Quantidade",
  acoes,
}: {
  titulo: string
  descricao?: string
  icone?: LucideIcon
  indice?: number
  dados: { rotulo: string; valor: number }[]
  resumo: string
  rotuloCategoria: string
  rotuloValor?: string
  acoes?: ReactNode
}) {
  const sem = useSemMovimento()
  const itens = dados.map((d, i) => ({ chave: `s${i}`, rotulo: d.rotulo, valor: d.valor, fill: PALETA[i % PALETA.length] }))
  const config = Object.fromEntries(itens.map((d) => [d.chave, { label: d.rotulo, color: d.fill }])) satisfies ChartConfig
  const total = itens.reduce((s, d) => s + d.valor, 0)
  return (
    <PainelGrafico
      indice={indice}
      icone={icone}
      titulo={titulo}
      descricao={descricao}
      resumo={resumo}
      acoes={acoes}
      tabela={
        <Table>
          <TableCaption className="sr-only">{titulo}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">{rotuloCategoria}</TableHead>
              <TableHead scope="col" className="text-right">{rotuloValor}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {itens.map((d) => (
              <TableRow key={d.chave}>
                <TableHead scope="row" className="font-normal text-grafite-800">{d.rotulo}</TableHead>
                <TableCell className="text-right tabular">{d.valor}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      }
    >
      {total ? (
        <div className="grid items-center gap-4 sm:grid-cols-2">
          <div className="relative">
            <ChartContainer config={config} className="mx-auto aspect-square max-h-[200px]">
              <PieChart accessibilityLayer>
                <ChartTooltip content={<ChartTooltipContent nameKey="chave" hideLabel />} />
                <Pie data={itens.filter((d) => d.valor > 0)} dataKey="valor" nameKey="chave" innerRadius="60%" outerRadius="92%" paddingAngle={2} stroke="#fff" strokeWidth={2} isAnimationActive={!sem} animationDuration={300} />
              </PieChart>
            </ChartContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden>
              <p className="text-2xl font-semibold text-marinho-900 tabular">{total}</p>
            </div>
          </div>
          <ul className="grid gap-1.5 text-sm">
            {itens.map((d) => (
              <li key={d.chave} className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2 text-grafite-800">
                  <span className="size-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: d.fill }} aria-hidden />
                  <span className="truncate">{d.rotulo}</span>
                </span>
                <span className="font-semibold text-marinho-900 tabular">{d.valor}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <EstadoVazio titulo="Nenhum registro" />
      )}
    </PainelGrafico>
  )
}

// ------------------------------------------------------------------ medidor reutilizado em listas

export function BarraCarga({ carga, maximo, nome }: { carga: number; maximo: number; nome: string }) {
  return <Medidor valor={carga} maximo={maximo} rotulo={`Carga ponderada de ${nome}`} texto={`${carga} pontos`} tom="marinho" />
}
