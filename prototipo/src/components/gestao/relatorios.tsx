"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  AlarmClock,
  Blocks,
  CalendarClock,
  ChartColumnBig,
  Download,
  Eye,
  FileBarChart2,
  FileSpreadsheet,
  HardHat,
  Hourglass,
  Info,
  Lock,
  PauseCircle,
  Play,
  Save,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react"
import { toast } from "sonner"
import { BadgePrioridade } from "@/components/dpe/badges"
import { Aviso, Bloco, CabecalhoPagina, EstadoVazio, Prazo } from "@/components/dpe/comuns"
import { CartaoKpi } from "@/components/dpe/kpi"
import { Entrada } from "@/components/dpe/movimento"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { FLUXOS, nomeFase } from "@/lib/dados/fluxos"
import { HOJE, diasUteisEntre, formatarData, formatarDataHora, formatarMoeda } from "@/lib/dominio/regras"
import { ESTADOS, PERFIS, PORTES, PRIORIDADES, TIPOS_DEMANDA, type CodigoFluxo, type Prioridade, type Processo } from "@/lib/dominio/tipos"
import { agoraIso, useArmazem, type Dados } from "@/lib/estado/armazem"
import {
  FAIXAS_AGING,
  JANELA_A_VENCER,
  JANELA_VENCIMENTOS,
  ROTULOS_TIPO_PRAZO,
  ROTULOS_VENCIMENTO,
  agingPorFaixa,
  ativosPorFase,
  cargaPorProfissional,
  ehAberto,
  entradasSaidasPorMes,
  formatarDecimal,
  paradosAlemDoLimite,
  pausado,
  prazoDecorrido,
  prazosDosProcessos,
  processosPorGrupoEstado,
  resumoPrazos,
  rotulo,
  tempoMedioGeral,
  tempoPorFase,
  vencimentosContratuais,
  type TipoPrazo,
} from "./calculos"
import { COR, LinkProcesso, Medidor, nomeCurto } from "./comum"
import { baixarArquivo, montarCsv, nomeArquivo, type Celula } from "./csv"
import {
  GraficoBarras,
  GraficoCarga,
  GraficoEntradasSaidas,
  GraficoEstados,
  GraficoFasePrioridade,
  GraficoRosca,
  GraficoTempoFase,
  PALETA,
} from "./graficos"

const formatarUmaCasa = (n: number) => formatarDecimal(Math.round(n * 10) / 10)

interface Relatorio {
  titulo: string
  colunas: string[]
  linhas: Celula[][]
  observacao?: string
  filtros?: string
}

/** Exportação com cabeçalho de emissor e data, auditada (RF-119, M16). */
function useExportar() {
  const { usuario, sessao, registrarAuditoria } = useArmazem()
  return (r: Relatorio) => {
    const emitido = agoraIso()
    const csv = montarCsv({
      titulo: r.titulo,
      emissor: `${usuario.posto} ${usuario.nome} · ${PERFIS[sessao.perfil]}`,
      emitidoEm: formatarDataHora(emitido),
      filtros: r.filtros,
      colunas: r.colunas,
      linhas: r.linhas,
    })
    baixarArquivo(nomeArquivo(r.titulo, emitido), csv)
    registrarAuditoria("relatorio.exportar", r.titulo, `CSV · ${r.linhas.length} linha(s) · filtros: ${r.filtros ?? "nenhum"}`)
    toast.success("Arquivo CSV gerado", { description: `${r.titulo} · ${r.linhas.length} linha(s)` })
  }
}

export function Relatorios() {
  const { dados, sessao, registrarAuditoria } = useArmazem()
  const auditor = sessao.perfil === "AUD"
  const [aba, setAba] = useState("visao")
  const auditado = useRef(false)

  useEffect(() => {
    if (!auditor || auditado.current) return
    auditado.current = true
    registrarAuditoria("relatorios.consultar", "Indicadores e relatórios", "Acesso de auditoria (somente leitura)")
  }, [auditor, registrarAuditoria])

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        faixa
        trilha={[{ rotulo: "Início", href: "/inicio" }, { rotulo: "Indicadores e relatórios" }]}
        titulo="Indicadores e relatórios"
        descricao="Os seis indicadores do primeiro ciclo (D43), prazos e inatividade, obras e contratos, relatórios prontos e o construtor de relatório (M14)."
        acoes={
          <span className="vidro inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-celeste-200">
            <CalendarClock className="size-3.5 text-ouro-500" aria-hidden /> Dados de {formatarData(HOJE)} · 09:40
          </span>
        }
      />

      <div className="grid gap-3 md:grid-cols-2">
        <Aviso tom="info" icone={Info} titulo="Metas em definição (D43)">
          Nos 3 primeiros meses de produção, os indicadores são só de medição, sem meta. Ao fim do período, a Chefia aprova as metas com base nos
          números reais.
        </Aviso>
        {auditor ? (
          <Aviso tom="alerta" icone={Eye} titulo="Visão de auditoria: somente leitura">
            Você consulta e exporta conforme a sua competência. Cada consulta e exportação fica registrada na trilha de auditoria.
          </Aviso>
        ) : (
          <Aviso tom="info" icone={ShieldCheck} titulo="Exportações respeitam a autorização">
            Os arquivos usam os mesmos filtros e permissões da tela e trazem emissor e data no cabeçalho (RF-119).
          </Aviso>
        )}
      </div>

      <Tabs value={aba} onValueChange={setAba} className="gap-4">
        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <TabsList className="h-auto w-max bg-white p-1 elev-1">
            {[
              ["visao", "Visão geral", ChartColumnBig],
              ["prazos", "Prazos e inatividade", AlarmClock],
              ["obras", "Obras e contratos", HardHat],
              ["prontos", "Relatórios prontos", FileSpreadsheet],
              ["construtor", "Construtor de relatório", Blocks],
            ].map(([v, r, Icone]) => {
              const I = Icone as typeof ChartColumnBig
              return (
                <TabsTrigger
                  key={v as string}
                  value={v as string}
                  className="h-9 px-3 data-active:bg-marinho-900 data-active:text-white data-active:shadow-none"
                >
                  <I aria-hidden /> {r as string}
                </TabsTrigger>
              )
            })}
          </TabsList>
        </div>
        <TabsContent value="visao">
          <AbaVisaoGeral dados={dados} />
        </TabsContent>
        <TabsContent value="prazos">
          <AbaPrazos dados={dados} />
        </TabsContent>
        <TabsContent value="obras">
          <AbaObras dados={dados} />
        </TabsContent>
        <TabsContent value="prontos">
          <AbaProntos dados={dados} />
        </TabsContent>
        <TabsContent value="construtor">
          <AbaConstrutor dados={dados} somenteLeitura={auditor} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ================================================================== Visão geral

function AbaVisaoGeral({ dados }: { dados: Dados }) {
  const c = useMemo(() => {
    const ativos = dados.processos.filter(ehAberto)
    const parados = paradosAlemDoLimite(dados.processos)
    const rp = resumoPrazos(prazosDosProcessos(dados))
    const cargas = cargaPorProfissional(dados)
    const tempo = tempoMedioGeral(dados.processos)
    const venc = vencimentosContratuais(dados)
    return { ativos, parados, rp, cargas, tempo, venc }
  }, [dados])
  const vencPorCategoria = (Object.keys(ROTULOS_VENCIMENTO) as (keyof typeof ROTULOS_VENCIMENTO)[]).map((k) => ({
    categoria: ROTULOS_VENCIMENTO[k],
    vencidos: c.venc.filter((v) => v.categoria === k && v.classe === "vencido").length,
    aVencer: c.venc.filter((v) => v.categoria === k && v.classe === "a_vencer").length,
  }))
  const kpis = [
    { p: "Onde está o trabalho?", v: c.ativos.length, u: "ativos", d: "Processos abertos por fase e prioridade", href: "/processos" },
    { p: "O que está parado?", v: c.parados.length, u: "processos", d: `${c.parados.filter((x) => x.situacao === "escalonado").length} escalonado(s)`, href: "/processos?filtro=parados" },
    { p: "O que vence ou venceu?", v: c.rp.vencidos.length, u: "vencidos", d: `${c.rp.aVencer.length} a vencer em ${JANELA_A_VENCER} dias`, href: "/processos?filtro=vencidos" },
    { p: "Como está a carga?", v: c.cargas.reduce((s, x) => s + x.carga, 0), u: "pontos", d: `${c.cargas.filter((x) => x.carga > 0).length} profissionais com tarefas`, href: "/equipe" },
    { p: "Onde o processo demora?", v: c.tempo.ativo, u: "d.u. ativos", d: `Espera externa ${formatarDecimal(c.tempo.espera)} d.u., à parte`, href: undefined, f: formatarUmaCasa },
    { p: "O que vence nos próximos dias?", v: c.venc.filter((v) => v.classe === "a_vencer").length, u: "itens", d: "Cobertura: contratos", href: "/contratos" },
  ]
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((k, i) => (
          <Entrada key={k.p} indice={i}>
            <CartaoKpi
              className="h-full"
              pergunta={`${i + 1}. ${k.p}`}
              valor={k.v}
              unidade={k.u}
              detalhe={k.d}
              formatar={k.f}
              definicao={{ definicao: k.d, formula: "Ver dicionário de indicadores abaixo.", fonte: `D43 · indicador ${i + 1}` }}
              hrefLista={k.href}
              rotuloLista={k.p.toLowerCase().replace("?", "")}
            />
          </Entrada>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <GraficoFasePrioridade linhas={ativosPorFase(dados.processos)} indice={0} />
        <GraficoEstados grupos={processosPorGrupoEstado(dados.processos)} indice={1} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <GraficoBarras
          indice={0}
          icone={PauseCircle}
          titulo="O que está parado: envelhecimento"
          descricao="Processos abertos por dias úteis sem movimentação"
          categoria="faixa"
          rotuloCategoria="Faixa"
          dados={agingPorFaixa(dados.processos)}
          series={[
            { chave: "total", rotulo: "Processos", cor: COR.marinho },
            { chave: "emEspera", rotulo: "Dos quais em espera ou pausados", cor: COR.ouro },
          ]}
          resumo={`${c.parados.length} processo(s) além do limite de alerta. Faixas: ${agingPorFaixa(dados.processos).map((a) => `${a.faixa} ${a.total}`).join(", ")}.`}
        />
        <GraficoBarras
          indice={1}
          icone={AlarmClock}
          titulo="O que vence ou venceu: prazos por tipo"
          descricao={`Vencidos e a vencer em ${JANELA_A_VENCER} dias`}
          categoria="tipo"
          rotuloCategoria="Tipo de prazo"
          empilhado
          dados={(Object.keys(ROTULOS_TIPO_PRAZO) as TipoPrazo[]).map((t) => ({
            tipo: ROTULOS_TIPO_PRAZO[t],
            vencidos: c.rp.vencidos.filter((x) => x.tipo === t).length,
            aVencer: c.rp.aVencer.filter((x) => x.tipo === t).length,
          }))}
          series={[
            { chave: "vencidos", rotulo: "Vencidos", cor: COR.vermelho },
            { chave: "aVencer", rotulo: "A vencer", cor: COR.royal },
          ]}
          resumo={`${c.rp.vencidos.length} prazos vencidos em ${c.rp.processosVencidos} processos e ${c.rp.aVencer.length} a vencer.`}
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <GraficoCarga cargas={c.cargas} indice={0} />
        <GraficoTempoFase calcular={(f) => tempoPorFase(dados.processos, f)} indice={1} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <GraficoBarras
          indice={0}
          icone={CalendarClock}
          titulo="Contratos, garantias e documentos a vencer"
          descricao={`Janela de ${JANELA_VENCIMENTOS} dias. Cobertura atual: contratos; documentos e garantias sem validade cadastrada.`}
          categoria="categoria"
          rotuloCategoria="Item"
          horizontal
          empilhado
          dados={vencPorCategoria}
          series={[
            { chave: "vencidos", rotulo: "Vencidos", cor: COR.vermelho },
            { chave: "aVencer", rotulo: "A vencer", cor: COR.royal },
          ]}
          resumo={`${c.venc.filter((v) => v.classe === "a_vencer").length} vencimento(s) contratuais nos próximos ${JANELA_VENCIMENTOS} dias e ${c.venc.filter((v) => v.classe === "vencido").length} já vencido(s).`}
        />
        <GraficoEntradasSaidas meses={entradasSaidasPorMes(dados.processos)} indice={1} />
      </div>
      <DicionarioIndicadores />
    </div>
  )
}

function DicionarioIndicadores() {
  const linhas = [
    ["Processos ativos por fase e prioridade", "Contagem de processos abertos (ativo, aguardando, suspenso, sobrestado) por fase atual e prioridade", "Processos", "Chefia da DPE"],
    ["Parados além do limite", "Dias úteis desde a última movimentação válida ≥ limite de alerta da prioridade (D11)", "Processos, parâmetros inat.*", "Chefia da DPE"],
    ["Prazos vencidos e a vencer", `Prazos externos, do estado, de tarefas e comunicações; a vencer em até ${JANELA_A_VENCER} dias`, "Processos, tarefas, comunicações", "Chefia da DPE"],
    ["Carga por profissional", "Σ peso do porte por tarefa aberta interna; espera externa à parte (D36)", "Tarefas, parâmetro carga.pesos", "Chefia da DPE"],
    ["Tempo médio por fase", "Média da duração das fases em dias úteis; espera externa separada, nunca somada", "Fases dos processos", "Chefia da DPE"],
    ["Contratos, garantias e documentos a vencer", `Vigência, medição e fiscalização em até ${JANELA_VENCIMENTOS} dias`, "Contratos", "Chefia da DPE"],
  ]
  return (
    <Bloco icone={Info} titulo="Dicionário de indicadores (RF-121)" descricao="Definição, fórmula, fonte, dono e atualização">
      <Table>
        <TableCaption className="sr-only">Dicionário dos indicadores do primeiro ciclo</TableCaption>
        <TableHeader>
          <TableRow className="bg-prata-100 hover:bg-prata-100">
            <TableHead scope="col">Indicador</TableHead>
            <TableHead scope="col">Fórmula</TableHead>
            <TableHead scope="col">Fonte</TableHead>
            <TableHead scope="col">Dono</TableHead>
            <TableHead scope="col">Meta</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {linhas.map((l) => (
            <TableRow key={l[0]}>
              <TableHead scope="row" className="font-medium whitespace-normal text-grafite-800">{l[0]}</TableHead>
              <TableCell className="min-w-[16rem] whitespace-normal">{l[1]}</TableCell>
              <TableCell className="whitespace-normal">{l[2]}</TableCell>
              <TableCell>{l[3]}</TableCell>
              <TableCell className="text-grafite-600">Em definição</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Bloco>
  )
}

// ================================================================== Prazos e inatividade

function AbaPrazos({ dados }: { dados: Dados }) {
  const { usuarios } = dados
  const nome = (id?: string) => usuarios.find((u) => u.id === id)?.nome ?? "—"
  const parados = paradosAlemDoLimite(dados.processos)
  const prazos = prazosDosProcessos(dados)
  const [tipo, setTipo] = useState<"todos" | TipoPrazo>("todos")
  const [classe, setClasse] = useState<"vencido" | "a_vencer" | "ambos">("ambos")
  const lista = prazos
    .filter((i) => i.classe !== "futuro")
    .filter((i) => tipo === "todos" || i.tipo === tipo)
    .filter((i) => classe === "ambos" || i.classe === classe)
  const exportar = useExportar()
  const pausados = dados.processos.filter((p) => ehAberto(p) && pausado(p))
  const aging = agingPorFaixa(dados.processos)
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <GraficoBarras
          indice={0}
          icone={Hourglass}
          titulo="Envelhecimento dos processos abertos"
          descricao={`Faixas em dias úteis: ${FAIXAS_AGING.map((f) => f.rotulo).join(" · ")}`}
          categoria="faixa"
          rotuloCategoria="Faixa"
          horizontal
          dados={aging}
          series={[
            { chave: "total", rotulo: "Processos", cor: COR.marinho },
            { chave: "emEspera", rotulo: "Em espera ou pausados", cor: COR.ouro },
          ]}
          resumo={`Faixas: ${aging.map((a) => `${a.faixa}, ${a.total}`).join("; ")}.`}
        />
        <Bloco indice={1} icone={PauseCircle} titulo="Suspensos e sobrestados" descricao="Não geram alerta de inatividade, só de vencimento da revisão (D11)">
          {pausados.length ? (
            <ul className="divide-y divide-prata-100">
              {pausados.map((p) => (
                <li key={p.id} className="py-2.5 first:pt-0">
                  <p className="flex flex-wrap items-center gap-2">
                    <LinkProcesso processo={p} />
                    <span className="text-xs font-semibold text-grafite-800">{ESTADOS[p.estado]}</span>
                  </p>
                  <p className="text-sm text-grafite-800">{p.titulo}</p>
                  <p className="text-xs text-grafite-600">Motivo: {p.motivoEstado ?? "—"}</p>
                  <p className="text-xs">Revisão: <Prazo data={p.prazoEstado} className="text-xs" /></p>
                </li>
              ))}
            </ul>
          ) : (
            <EstadoVazio titulo="Nenhum processo suspenso ou sobrestado" />
          )}
        </Bloco>
      </div>

      <Bloco
        icone={PauseCircle}
        titulo="Parados além do limite (D11)"
        descricao={`${parados.length} processo(s) · limites por prioridade em dias úteis (alerta / escalonamento)`}
        acoes={
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              exportar({
                titulo: "Processos parados além do limite",
                colunas: ["Processo", "Título", "Prioridade", "Fase", "Responsável", "Dias úteis parado", "Limite alerta", "Limite escalonamento", "Situação"],
                linhas: parados.map((x) => [rotulo(x.processo), x.processo.titulo, PRIORIDADES[x.processo.prioridade], nomeFase(x.processo.faseAtual), nome(x.processo.responsavelId), x.dias, x.limiteAlerta, x.limiteEscalonamento, x.situacao === "escalonado" ? "Escalonado" : "Alerta"]),
              })
            }
          >
            <Download aria-hidden /> Exportar CSV
          </Button>
        }
      >
        <Table>
          <TableCaption className="sr-only">Processos parados além do limite de inatividade</TableCaption>
          <TableHeader>
            <TableRow className="bg-prata-100 hover:bg-prata-100">
              <TableHead scope="col">Processo</TableHead>
              <TableHead scope="col">Prioridade</TableHead>
              <TableHead scope="col">Fase</TableHead>
              <TableHead scope="col">Responsável</TableHead>
              <TableHead scope="col" className="text-right">Sem movimentação</TableHead>
              <TableHead scope="col">Situação</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {parados.map((x) => (
              <TableRow key={x.processo.id}>
                <TableHead scope="row" className="max-w-[18rem] font-normal whitespace-normal">
                  <LinkProcesso processo={x.processo} />
                  <span className="block text-sm text-grafite-800">{x.processo.titulo}</span>
                </TableHead>
                <TableCell><BadgePrioridade prioridade={x.processo.prioridade} /></TableCell>
                <TableCell className="whitespace-normal">{nomeFase(x.processo.faseAtual)}</TableCell>
                <TableCell>{nome(x.processo.responsavelId)}</TableCell>
                <TableCell className="text-right tabular">{x.dias} d.u. <span className="text-xs text-grafite-600">(limite {x.limiteAlerta}/{x.limiteEscalonamento})</span></TableCell>
                <TableCell>
                  <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold", x.situacao === "escalonado" ? "bg-vermelho-100 text-vermelho-700" : "bg-ouro-100 text-ouro-700")}>
                    <TriangleAlert className="size-3.5" aria-hidden /> {x.situacao === "escalonado" ? "Escalonado" : "Alerta"}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Bloco>

      <Bloco
        icone={AlarmClock}
        titulo="Prazos vencidos e a vencer"
        descricao={`${lista.length} prazo(s) nesta seleção · a vencer = até ${JANELA_A_VENCER} dias corridos`}
        acoes={
          <div className="flex flex-wrap items-end gap-2">
            <Select value={tipo} onValueChange={(v) => setTipo(v as "todos" | TipoPrazo)}>
              <SelectTrigger aria-label="Tipo de prazo" className="h-8 w-44 border-grafite-600 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os tipos</SelectItem>
                {(Object.keys(ROTULOS_TIPO_PRAZO) as TipoPrazo[]).map((t) => (
                  <SelectItem key={t} value={t}>{ROTULOS_TIPO_PRAZO[t]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ToggleGroup type="single" variant="outline" size="sm" value={classe} onValueChange={(v) => v && setClasse(v as typeof classe)} aria-label="Situação do prazo">
              <ToggleGroupItem value="ambos" className="data-[state=on]:bg-marinho-900 data-[state=on]:text-white">Ambos</ToggleGroupItem>
              <ToggleGroupItem value="vencido" className="data-[state=on]:bg-marinho-900 data-[state=on]:text-white">Vencidos</ToggleGroupItem>
              <ToggleGroupItem value="a_vencer" className="data-[state=on]:bg-marinho-900 data-[state=on]:text-white">A vencer</ToggleGroupItem>
            </ToggleGroup>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                exportar({
                  titulo: "Prazos vencidos e a vencer",
                  filtros: `tipo: ${tipo === "todos" ? "todos" : ROTULOS_TIPO_PRAZO[tipo]} · situação: ${classe}`,
                  colunas: ["Processo", "Tipo de prazo", "Descrição", "Natureza", "Data", "Situação", "Responsável"],
                  linhas: lista.map((i) => [rotulo(i.processo), ROTULOS_TIPO_PRAZO[i.tipo], i.descricao, i.natureza ?? "", formatarData(i.data), i.classe === "vencido" ? "Vencido" : "A vencer", nome(i.responsavelId)]),
                })
              }
            >
              <Download aria-hidden /> Exportar CSV
            </Button>
          </div>
        }
      >
        {lista.length ? (
          <Table>
            <TableCaption className="sr-only">Prazos vencidos e a vencer</TableCaption>
            <TableHeader>
              <TableRow className="bg-prata-100 hover:bg-prata-100">
                <TableHead scope="col">Processo</TableHead>
                <TableHead scope="col">Tipo</TableHead>
                <TableHead scope="col">Descrição</TableHead>
                <TableHead scope="col">Prazo</TableHead>
                <TableHead scope="col">Responsável</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lista.map((i) => (
                <TableRow key={i.id}>
                  <TableHead scope="row" className="font-normal"><LinkProcesso processo={i.processo} /></TableHead>
                  <TableCell>{ROTULOS_TIPO_PRAZO[i.tipo]}</TableCell>
                  <TableCell className="max-w-[20rem] whitespace-normal">{i.descricao}</TableCell>
                  <TableCell><Prazo data={i.data} natureza={i.natureza} className="text-xs" /></TableCell>
                  <TableCell>{nome(i.responsavelId)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <EstadoVazio titulo="Nenhum prazo para estes filtros" />
        )}
      </Bloco>
    </div>
  )
}

// ================================================================== Obras e contratos

const ROTULO_MEDICAO = { rascunho: "Rascunho", atestada: "Atestada", em_analise: "Em análise", aprovada: "Aprovada", devolvida: "Devolvida", paga: "Paga" } as const

function AbaObras({ dados }: { dados: Dados }) {
  const contratos = dados.contratos
  const medPorSituacao = (Object.keys(ROTULO_MEDICAO) as (keyof typeof ROTULO_MEDICAO)[])
    .map((s) => ({ rotulo: ROTULO_MEDICAO[s], valor: dados.medicoes.filter((m) => m.situacao === s).length }))
    .filter((x) => x.valor > 0)
  const ncPorObra = contratos.map((c) => {
    const ncs = dados.naoConformidades.filter((n) => n.contratoId === c.id)
    return {
      obra: c.numero.replace(" (fictício)", ""),
      abertas: ncs.filter((n) => ["aberta", "reaberta"].includes(n.situacao)).length,
      andamento: ncs.filter((n) => ["respondida", "em_verificacao"].includes(n.situacao)).length,
      encerradas: ncs.filter((n) => n.situacao === "encerrada").length,
      c,
      ncs,
    }
  })
  return (
    <div className="space-y-6">
      <Bloco icone={HardHat} titulo="Execução física das obras" descricao="Percentual físico medido comparado ao prazo decorrido desde a ordem de serviço (RF-117)">
        <ul className="grid gap-4 md:grid-cols-3">
          {contratos.map((c, i) => {
            const decorrido = prazoDecorrido(c.dataOS, c.prazoExecucaoDias)
            const atraso = decorrido - c.percentualFisico
            const p = dados.processos.find((x) => x.id === c.processoId)
            return (
              <li key={c.id}>
                <Entrada indice={i} className="card-interativo h-full rounded-xl border border-prata-300 p-4">
                  <p className="text-xs text-grafite-600">{c.numero} · {c.empresa}</p>
                  <p className="mt-1 line-clamp-2 font-semibold text-grafite-800">{c.objeto}</p>
                  <p className="mt-0.5 text-xs"><LinkProcesso processo={p} /></p>
                  <div className="mt-3 space-y-2.5">
                    <div>
                      <p className="mb-1 flex justify-between text-xs"><span className="text-grafite-800">Físico medido</span><span className="font-semibold tabular">{c.percentualFisico}%</span></p>
                      <Medidor valor={c.percentualFisico} maximo={100} rotulo={`Percentual físico de ${c.numero}`} texto={`${c.percentualFisico}%`} tom="verde" />
                    </div>
                    <div>
                      <p className="mb-1 flex justify-between text-xs"><span className="text-grafite-800">Prazo decorrido</span><span className="font-semibold tabular">{decorrido}%</span></p>
                      <Medidor valor={decorrido} maximo={100} rotulo={`Prazo decorrido de ${c.numero}`} texto={`${decorrido}%`} tom="marinho" />
                    </div>
                  </div>
                  <p className={cn("mt-3 inline-flex items-center gap-1 text-xs font-semibold", atraso > 10 ? "text-vermelho-700" : "text-verde-700")}>
                    {atraso > 10 ? <TriangleAlert className="size-3.5" aria-hidden /> : <ShieldCheck className="size-3.5" aria-hidden />}
                    {atraso > 10 ? `Atrasada: ${atraso} p.p. abaixo do prazo` : "Dentro do esperado"}
                  </p>
                  <p className="text-xs text-grafite-600">Vigência até {formatarData(c.vigenciaFim)} · {formatarMoeda(c.valor)}</p>
                </Entrada>
              </li>
            )
          })}
        </ul>
      </Bloco>
      <div className="grid gap-6 lg:grid-cols-2">
        <GraficoRosca
          indice={0}
          icone={FileBarChart2}
          titulo="Medições por situação"
          descricao="Medição simplificada (D24): registro, atesto, aprovação e pagamento"
          rotuloCategoria="Situação"
          dados={medPorSituacao}
          resumo={`${dados.medicoes.length} medições: ${medPorSituacao.map((m) => `${m.rotulo.toLowerCase()} ${m.valor}`).join(", ")}.`}
        />
        <GraficoBarras
          indice={1}
          icone={TriangleAlert}
          titulo="Obras com não conformidade"
          descricao="NC por situação em cada contrato"
          categoria="obra"
          rotuloCategoria="Contrato"
          empilhado
          dados={ncPorObra.map(({ obra, abertas, andamento, encerradas }) => ({ obra, abertas, andamento, encerradas }))}
          series={[
            { chave: "abertas", rotulo: "Abertas", cor: COR.vermelho },
            { chave: "andamento", rotulo: "Respondidas ou em verificação", cor: COR.ouro },
            { chave: "encerradas", rotulo: "Encerradas", cor: COR.verde },
          ]}
          resumo={`${dados.naoConformidades.length} não conformidades em ${ncPorObra.filter((o) => o.ncs.length).length} obra(s); ${ncPorObra.reduce((s, o) => s + o.abertas, 0)} aberta(s).`}
        />
      </div>
      <Bloco icone={TriangleAlert} titulo="Não conformidades por obra" descricao="Criticidade, prazo e situação">
        <Table>
          <TableCaption className="sr-only">Não conformidades por obra</TableCaption>
          <TableHeader>
            <TableRow className="bg-prata-100 hover:bg-prata-100">
              <TableHead scope="col">Não conformidade</TableHead>
              <TableHead scope="col">Contrato</TableHead>
              <TableHead scope="col">Criticidade</TableHead>
              <TableHead scope="col">Situação</TableHead>
              <TableHead scope="col">Prazo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dados.naoConformidades.map((n) => (
              <TableRow key={n.id}>
                <TableHead scope="row" className="max-w-[20rem] font-normal whitespace-normal text-grafite-800">{n.titulo}</TableHead>
                <TableCell>{contratos.find((c) => c.id === n.contratoId)?.numero ?? "—"}</TableCell>
                <TableCell className="capitalize">{n.criticidade === "critica" ? "crítica" : n.criticidade === "media" ? "média" : n.criticidade}</TableCell>
                <TableCell>{n.situacao.replace("_", " ")}</TableCell>
                <TableCell>{n.situacao === "encerrada" ? <span className="text-grafite-600">{formatarData(n.prazo)}</span> : <Prazo data={n.prazo} className="text-xs" />}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Bloco>
    </div>
  )
}

// ================================================================== Relatórios prontos

type IdRelatorio = "rf121a" | "rf121b" | "rf121c" | "comunicacoes" | "parados" | "carga"

const CATALOGO: { id: IdRelatorio; titulo: string; descricao: string; ref: string }[] = [
  { id: "rf121a", titulo: "Obras paralisadas, suspensas ou atrasadas", descricao: "Motivo, início, impacto, providências e responsável", ref: "RF-121A" },
  { id: "rf121b", titulo: "Contratos por empresa", descricao: "Valores, execução, ocorrências, notificações e sanções autorizadas", ref: "RF-121B" },
  { id: "rf121c", titulo: "Aditivos, apostilamentos, reajustes e reequilíbrios", descricao: "Valores, prazos, justificativas e situação", ref: "RF-121C" },
  { id: "comunicacoes", titulo: "Comunicações e prazos de resposta", descricao: "Comunicações formais e informais, prazo e situação", ref: "M06" },
  { id: "parados", titulo: "Processos parados além do limite", descricao: "Dias úteis sem movimentação, limite e responsável", ref: "D11" },
  { id: "carga", titulo: "Carga por profissional", descricao: "Carga ponderada, vencidas, a vencer e espera externa", ref: "D36" },
]

function gerarRelatorio(id: IdRelatorio, dados: Dados): Relatorio {
  const nome = (uid?: string) => dados.usuarios.find((u) => u.id === uid)?.nome ?? "—"
  const proc = (pid: string) => dados.processos.find((p) => p.id === pid)
  const titulo = CATALOGO.find((c) => c.id === id)!.titulo
  if (id === "rf121a") {
    const linhas: Celula[][] = []
    for (const p of dados.processos.filter((x) => ehAberto(x) && pausado(x))) {
      linhas.push([rotulo(p), p.titulo, ESTADOS[p.estado], p.motivoEstado ?? "—", formatarData(p.ultimaMovimentacao), p.custoEstimado ? `Estimado ${formatarMoeda(p.custoEstimado)}` : "—", p.prazoEstado ? `Revisão em ${formatarData(p.prazoEstado)}` : "—", nome(p.responsavelId)])
    }
    for (const c of dados.contratos) {
      const decorrido = prazoDecorrido(c.dataOS, c.prazoExecucaoDias)
      const atraso = decorrido - c.percentualFisico
      if (c.situacao === "paralisado" || atraso > 10) {
        const p = proc(c.processoId)
        linhas.push([rotulo(p), c.objeto, c.situacao === "paralisado" ? "Paralisada" : "Atrasada", c.situacao === "paralisado" ? "Paralisação registrada" : `Físico ${c.percentualFisico}% com ${decorrido}% do prazo`, formatarData(c.dataOS), `${atraso} p.p. de desvio · contrato ${formatarMoeda(c.valor)}`, `Próxima fiscalização ${formatarData(c.proximaFiscalizacao)}`, nome(c.fiscalId)])
      }
    }
    return { titulo, colunas: ["Processo", "Objeto", "Situação", "Motivo", "Início", "Impacto", "Providências", "Responsável"], linhas }
  }
  if (id === "rf121b") {
    const empresas = [...new Set(dados.contratos.map((c) => c.empresa))]
    return {
      titulo,
      colunas: ["Empresa", "CNPJ (fictício)", "Contratos", "Valor contratado", "Medido aprovado ou pago", "Execução física média", "NC abertas", "Comunicações formais", "Sanções"],
      linhas: empresas.map((e) => {
        const cs = dados.contratos.filter((c) => c.empresa === e)
        const ids = new Set(cs.map((c) => c.id))
        const valor = cs.reduce((s, c) => s + c.valor, 0)
        const medido = dados.medicoes.filter((m) => ids.has(m.contratoId) && ["aprovada", "paga"].includes(m.situacao)).reduce((s, m) => s + m.valorMedido, 0)
        const fisico = valor ? cs.reduce((s, c) => s + c.percentualFisico * c.valor, 0) / valor : 0
        const ncs = dados.naoConformidades.filter((n) => n.contratoId && ids.has(n.contratoId) && ["aberta", "reaberta"].includes(n.situacao)).length
        const formais = dados.comunicacoes.filter((m) => m.formal && cs.some((c) => c.processoId === m.processoId)).length
        return [e, cs[0].cnpj, cs.map((c) => c.numero).join(", "), formatarMoeda(valor), formatarMoeda(medido), `${formatarDecimal(Math.round(fisico * 10) / 10)}%`, ncs, formais, "Nenhuma registrada"]
      }),
    }
  }
  if (id === "rf121c") {
    return {
      titulo,
      colunas: ["Contrato", "Tipo", "Número do termo", "Valor", "Prazo", "Justificativa", "Situação"],
      linhas: [],
      observacao: "Nenhum aditivo, apostilamento, reajuste ou reequilíbrio registrado nos contratos de demonstração.",
    }
  }
  if (id === "comunicacoes") {
    return {
      titulo,
      colunas: ["Processo", "Assunto", "Remetente", "Destinatário", "Formal", "Data", "Prazo", "Situação"],
      linhas: [...dados.comunicacoes]
        .sort((a, b) => (a.data < b.data ? 1 : -1))
        .map((c) => [rotulo(proc(c.processoId)), c.assunto, nome(c.remetenteId), c.destinatario, c.formal ? "Sim" : "Não", formatarData(c.data), c.prazo ? formatarData(c.prazo) : "Sem prazo", c.situacao]),
    }
  }
  if (id === "parados") {
    return {
      titulo,
      colunas: ["Processo", "Título", "Prioridade", "Fase", "Responsável", "Dias úteis parado", "Limite", "Situação"],
      linhas: paradosAlemDoLimite(dados.processos).map((x) => [rotulo(x.processo), x.processo.titulo, PRIORIDADES[x.processo.prioridade], nomeFase(x.processo.faseAtual), nome(x.processo.responsavelId), x.dias, `${x.limiteAlerta}/${x.limiteEscalonamento}`, x.situacao === "escalonado" ? "Escalonado" : "Alerta"]),
    }
  }
  return {
    titulo,
    colunas: ["Profissional", "Carga ponderada", "Tarefas internas", "Vencidas", "A vencer", "Tarefas em espera externa", "Dias úteis em espera"],
    linhas: cargaPorProfissional(dados).map((c) => [c.usuario.nome, c.carga, c.internas.length, c.vencidas, c.aVencer, c.espera.length, c.diasEspera]),
  }
}

function TabelaRelatorio({ r }: { r: Relatorio }) {
  return r.linhas.length ? (
    <Table>
      <TableCaption className="sr-only">{r.titulo}</TableCaption>
      <TableHeader>
        <TableRow className="bg-prata-100 hover:bg-prata-100">
          {r.colunas.map((c) => (
            <TableHead key={c} scope="col">{c}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {r.linhas.map((l, i) => (
          <TableRow key={i}>
            {l.map((v, j) =>
              j === 0 ? (
                <TableHead key={j} scope="row" className="font-normal whitespace-normal text-grafite-800">{v}</TableHead>
              ) : (
                <TableCell key={j} className={cn("max-w-[18rem] whitespace-normal", typeof v === "number" && "text-right tabular")}>
                  {typeof v === "number" ? v.toLocaleString("pt-BR") : v}
                </TableCell>
              ),
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ) : (
    <EstadoVazio titulo="Relatório sem linhas" descricao={r.observacao ?? "Nenhum registro atende a este relatório."} />
  )
}

function AbaProntos({ dados }: { dados: Dados }) {
  const { registrarAuditoria } = useArmazem()
  const [ativo, setAtivo] = useState<IdRelatorio | null>(null)
  const exportar = useExportar()
  const r = ativo ? gerarRelatorio(ativo, dados) : null
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Bloco icone={FileSpreadsheet} titulo="Relatórios prontos" descricao="Itens do workshop (RF-121A a C) e de acompanhamento">
        <ul className="space-y-2">
          {CATALOGO.map((c) => (
            <li key={c.id}>
              <div className={cn("rounded-lg border p-3 transition-colors", ativo === c.id ? "border-royal-600 bg-celeste-200/30" : "border-prata-300")}>
                <p className="flex items-center justify-between gap-2">
                  <span className="font-medium text-grafite-800">{c.titulo}</span>
                  <span className="shrink-0 rounded bg-prata-100 px-1.5 font-mono text-[0.7rem] text-grafite-800">{c.ref}</span>
                </p>
                <p className="text-xs text-grafite-600">{c.descricao}</p>
                <Button
                  size="sm"
                  variant={ativo === c.id ? "default" : "outline"}
                  className="mt-2"
                  aria-pressed={ativo === c.id}
                  onClick={() => {
                    setAtivo(c.id)
                    registrarAuditoria("relatorio.gerar", c.titulo, "Prévia gerada na tela")
                  }}
                >
                  <Play aria-hidden /> Gerar<span className="sr-only"> {c.titulo}</span>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </Bloco>
      <div className="xl:col-span-2">
        {r ? (
          <Bloco
            icone={Eye}
            titulo={`Prévia · ${r.titulo}`}
            descricao={`${r.linhas.length} linha(s) · gerado em ${formatarData(HOJE)}`}
            acoes={
              <Button onClick={() => exportar(r)}>
                <Download aria-hidden /> Exportar CSV
              </Button>
            }
          >
            <div aria-live="polite">
              <TabelaRelatorio r={r} />
            </div>
            <p className="mt-3 text-xs text-grafite-600">
              O arquivo traz no cabeçalho o emissor, a data de emissão e os filtros. Agendamento e entrega segura ficam para a Fase 3 (RF-120).
            </p>
          </Bloco>
        ) : (
          <EstadoVazio icone={FileSpreadsheet} titulo="Escolha um relatório" descricao="Use “Gerar” para ver a prévia em tabela e exportar em CSV." />
        )}
      </div>
    </div>
  )
}

// ================================================================== Construtor (RF-121D)

interface Campo {
  chave: string
  rotulo: string
  valor: (p: Processo, d: Dados) => string | number
  agrupavel?: boolean
  restrito?: string
}

const CAMPOS: Campo[] = [
  { chave: "numero", rotulo: "Número", valor: (p) => rotulo(p) },
  { chave: "titulo", rotulo: "Título", valor: (p) => p.titulo },
  { chave: "tipo", rotulo: "Tipo de demanda", valor: (p) => TIPOS_DEMANDA[p.tipo], agrupavel: true },
  { chave: "fluxo", rotulo: "Fluxo", valor: (p) => `${p.fluxo} · ${FLUXOS[p.fluxo].nome}`, agrupavel: true },
  { chave: "fase", rotulo: "Fase atual", valor: (p) => nomeFase(p.faseAtual), agrupavel: true },
  { chave: "estado", rotulo: "Estado", valor: (p) => ESTADOS[p.estado], agrupavel: true },
  { chave: "prioridade", rotulo: "Prioridade", valor: (p) => PRIORIDADES[p.prioridade], agrupavel: true },
  { chave: "unidade", rotulo: "Unidade demandante", valor: (p, d) => d.unidades.find((u) => u.id === p.unidadeDemandanteId)?.sigla ?? "—", agrupavel: true },
  { chave: "municipio", rotulo: "Município", valor: (p) => p.municipio, agrupavel: true },
  { chave: "responsavel", rotulo: "Responsável", valor: (p, d) => nomeCurto(d.usuarios.find((u) => u.id === p.responsavelId)), agrupavel: true },
  { chave: "porte", rotulo: "Porte", valor: (p) => PORTES[p.porte], agrupavel: true },
  { chave: "abertura", rotulo: "Abertura", valor: (p) => formatarData(p.abertura) },
  { chave: "ultima", rotulo: "Última movimentação", valor: (p) => formatarData(p.ultimaMovimentacao) },
  { chave: "parado", rotulo: "Dias úteis sem movimentação", valor: (p) => diasUteisEntre(p.ultimaMovimentacao, HOJE) },
  { chave: "custo", rotulo: "Custo estimado", valor: (p) => (p.custoEstimado ? formatarMoeda(p.custoEstimado) : "Não informado") },
]
const CAMPOS_NAO_PERMITIDOS = ["CPF/CNPJ do interessado (D26)", "Notas internas restritas", "Conteúdo de documentos sigilosos (nível 5)"]

type Escopo = "abertos" | "triagem" | "concluidos" | "todos"
const ESCOPOS: Record<Escopo, string> = { abertos: "Processos abertos", triagem: "Em triagem", concluidos: "Encerrados ou cancelados", todos: "Todos os registros" }

function AbaConstrutor({ dados, somenteLeitura }: { dados: Dados; somenteLeitura: boolean }) {
  const { registrarAuditoria } = useArmazem()
  const exportar = useExportar()
  const [campos, setCampos] = useState<string[]>(["numero", "titulo", "fase", "prioridade", "responsavel"])
  const [escopo, setEscopo] = useState<Escopo>("abertos")
  const [prioridade, setPrioridade] = useState<"todas" | Prioridade>("todas")
  const [fluxo, setFluxo] = useState<"todos" | CodigoFluxo>("todos")
  const [agrupar, setAgrupar] = useState<string>("nenhum")
  const [visual, setVisual] = useState<"tabela" | "barras" | "rosca">("tabela")
  const [modelos, setModelos] = useState<string[]>([])

  const registros = dados.processos
    .filter((p) =>
      escopo === "abertos"
        ? ehAberto(p)
        : escopo === "triagem"
          ? ["enviado", "em_triagem", "devolvido"].includes(p.estado)
          : escopo === "concluidos"
            ? ["encerrado", "cancelado", "arquivado"].includes(p.estado)
            : true,
    )
    .filter((p) => prioridade === "todas" || p.prioridade === prioridade)
    .filter((p) => fluxo === "todos" || p.fluxo === fluxo)

  const camposSel = CAMPOS.filter((c) => campos.includes(c.chave))
  const campoGrupo = CAMPOS.find((c) => c.chave === agrupar)
  const filtrosTexto = `${ESCOPOS[escopo]} · prioridade: ${prioridade === "todas" ? "todas" : PRIORIDADES[prioridade]} · fluxo: ${fluxo}${campoGrupo ? ` · agrupado por ${campoGrupo.rotulo.toLowerCase()}` : ""}`

  const grupos = useMemo(() => {
    if (!campoGrupo) return []
    const m = new Map<string, number>()
    for (const p of registros) {
      const k = String(campoGrupo.valor(p, dados))
      m.set(k, (m.get(k) ?? 0) + 1)
    }
    return [...m.entries()].map(([rotulo, valor]) => ({ rotulo, valor })).sort((a, b) => b.valor - a.valor)
  }, [registros, campoGrupo, dados])

  const relatorio: Relatorio = campoGrupo
    ? { titulo: "Relatório personalizado", filtros: filtrosTexto, colunas: [campoGrupo.rotulo, "Quantidade"], linhas: grupos.map((g) => [g.rotulo, g.valor]) }
    : {
        titulo: "Relatório personalizado",
        filtros: filtrosTexto,
        colunas: camposSel.map((c) => c.rotulo),
        linhas: registros.map((p) => camposSel.map((c) => c.valor(p, dados))),
      }

  const alternarCampo = (k: string, marcado: boolean) => setCampos((cs) => (marcado ? [...cs, k] : cs.filter((x) => x !== k)))

  return (
    <div className="space-y-4">
      <Aviso tom="info" icone={Info} titulo="Pré-visualização de funcionalidade da Fase 3 (RF-121D)">
        Os campos, filtros e formatos permitidos ainda serão validados [VAL]. Nesta demonstração, a prévia é atualizada ao vivo e exporta em CSV.
      </Aviso>
      <div className="grid gap-6 xl:grid-cols-3">
        <Bloco icone={Blocks} titulo="Configuração" descricao="Campos permitidos ao seu perfil">
          <div className="space-y-5">
            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-grafite-800">Campos</legend>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                {CAMPOS.map((c) => (
                  <Label key={c.chave} htmlFor={`campo-${c.chave}`} className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-sm font-normal hover:bg-prata-100">
                    <Checkbox id={`campo-${c.chave}`} checked={campos.includes(c.chave)} onCheckedChange={(v) => alternarCampo(c.chave, v === true)} />
                    {c.rotulo}
                  </Label>
                ))}
                {CAMPOS_NAO_PERMITIDOS.map((c) => (
                  <span key={c} className="flex items-center gap-2 px-1.5 py-1 text-sm text-grafite-600">
                    <Lock className="size-4" aria-hidden /> {c} · não permitido
                  </span>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
              <div className="space-y-1">
                <Label htmlFor="rb-escopo">Registros</Label>
                <Select value={escopo} onValueChange={(v) => setEscopo(v as Escopo)}>
                  <SelectTrigger id="rb-escopo" className="h-9 w-full border-grafite-600 bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(Object.keys(ESCOPOS) as Escopo[]).map((e) => (
                      <SelectItem key={e} value={e}>{ESCOPOS[e]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="rb-prio">Prioridade</Label>
                <Select value={prioridade} onValueChange={(v) => setPrioridade(v as "todas" | Prioridade)}>
                  <SelectTrigger id="rb-prio" className="h-9 w-full border-grafite-600 bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todas">Todas</SelectItem>
                    {(Object.keys(PRIORIDADES) as Prioridade[]).map((p) => (
                      <SelectItem key={p} value={p}>{PRIORIDADES[p]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="rb-fluxo">Fluxo</Label>
                <Select value={fluxo} onValueChange={(v) => setFluxo(v as "todos" | CodigoFluxo)}>
                  <SelectTrigger id="rb-fluxo" className="h-9 w-full border-grafite-600 bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    {(Object.keys(FLUXOS) as CodigoFluxo[]).map((f) => (
                      <SelectItem key={f} value={f}>{f} · {FLUXOS[f].nome}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="rb-agrupar">Agrupar por</Label>
              <Select value={agrupar} onValueChange={setAgrupar}>
                <SelectTrigger id="rb-agrupar" className="h-9 w-full border-grafite-600 bg-white"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="nenhum">Sem agrupamento</SelectItem>
                  {CAMPOS.filter((c) => c.agrupavel).map((c) => (
                    <SelectItem key={c.chave} value={c.chave}>{c.rotulo}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <span id="rb-visual" className="text-sm font-medium text-grafite-800">Exibir como</span>
              <ToggleGroup type="single" variant="outline" size="sm" value={visual} onValueChange={(v) => v && setVisual(v as typeof visual)} aria-labelledby="rb-visual">
                <ToggleGroupItem value="tabela" className="data-[state=on]:bg-marinho-900 data-[state=on]:text-white">Tabela</ToggleGroupItem>
                <ToggleGroupItem value="barras" className="data-[state=on]:bg-marinho-900 data-[state=on]:text-white">Barras</ToggleGroupItem>
                <ToggleGroupItem value="rosca" className="data-[state=on]:bg-marinho-900 data-[state=on]:text-white">Rosca</ToggleGroupItem>
              </ToggleGroup>
              <p className="text-xs text-grafite-600">Formato de arquivo: CSV. PDF e planilha entram com o RF-121D na Fase 3.</p>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-prata-100 pt-4">
              <Button onClick={() => exportar(relatorio)} disabled={!relatorio.colunas.length}>
                <Download aria-hidden /> Exportar CSV
              </Button>
              <Button
                variant="outline"
                disabled={somenteLeitura}
                onClick={() => {
                  const nome = `Modelo ${modelos.length + 1} · ${campoGrupo ? `por ${campoGrupo.rotulo.toLowerCase()}` : `${camposSel.length} campos`}`
                  setModelos((m) => [...m, nome])
                  registrarAuditoria("relatorio.modelo.salvar", nome, filtrosTexto)
                  toast.success("Modelo salvo", { description: nome })
                }}
              >
                <Save aria-hidden /> Salvar modelo
              </Button>
              {somenteLeitura ? <p className="w-full text-xs text-grafite-600">Perfil de auditoria é somente leitura: consulta e exporta, mas não salva modelos.</p> : null}
            </div>
            {modelos.length ? (
              <div>
                <p className="text-sm font-semibold text-grafite-800">Modelos salvos nesta sessão</p>
                <ul className="mt-1 list-inside list-disc text-sm text-grafite-800">
                  {modelos.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </Bloco>

        <div className="space-y-4 xl:col-span-2" aria-live="polite">
          <p className="text-sm text-grafite-800">
            <strong>{registros.length}</strong> registro(s) · {filtrosTexto}
          </p>
          {visual !== "tabela" && !campoGrupo ? (
            <Aviso tom="alerta" titulo="Escolha um agrupamento para ver o gráfico">
              Gráficos mostram a quantidade de registros por grupo. Enquanto isso, a prévia aparece em tabela.
            </Aviso>
          ) : null}
          {visual === "barras" && campoGrupo ? (
            <GraficoBarras
              titulo={`Registros por ${campoGrupo.rotulo.toLowerCase()}`}
              categoria="rotulo"
              rotuloCategoria={campoGrupo.rotulo}
              horizontal
              dados={grupos}
              series={[{ chave: "valor", rotulo: "Registros", cor: PALETA[0] }]}
              resumo={grupos.length ? `Maior grupo: ${grupos[0].rotulo}, ${grupos[0].valor} registro(s), de ${grupos.length} grupo(s).` : "Sem registros."}
            />
          ) : visual === "rosca" && campoGrupo ? (
            <GraficoRosca
              titulo={`Registros por ${campoGrupo.rotulo.toLowerCase()}`}
              rotuloCategoria={campoGrupo.rotulo}
              dados={grupos.slice(0, 6).concat(grupos.length > 6 ? [{ rotulo: "Outros", valor: grupos.slice(6).reduce((s, g) => s + g.valor, 0) }] : [])}
              resumo={grupos.length ? `${grupos.length} grupo(s). Maior: ${grupos[0].rotulo}, ${grupos[0].valor}.` : "Sem registros."}
            />
          ) : (
            <Bloco icone={Eye} titulo="Prévia ao vivo" descricao={campoGrupo ? `Agrupado por ${campoGrupo.rotulo.toLowerCase()}` : `${camposSel.length} campo(s)`}>
              {relatorio.colunas.length ? (
                <div className="max-h-[560px] overflow-auto">
                  <TabelaRelatorio r={relatorio} />
                </div>
              ) : (
                <EstadoVazio titulo="Escolha ao menos um campo" />
              )}
            </Bloco>
          )}
        </div>
      </div>
    </div>
  )
}
