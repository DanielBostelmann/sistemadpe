"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import {
  CircleCheck,
  Clock,
  Download,
  FilePlus2,
  Hourglass,
  Inbox,
  Info,
  PencilLine,
  Search,
  Send,
  TriangleAlert,
  Undo2,
  XCircle,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { BadgeEstado, BadgePrioridade, BadgeSituacaoPrioridade } from "@/components/dpe/badges"
import { CabecalhoPagina, EstadoVazio, Prazo } from "@/components/dpe/comuns"
import { DialogoMotivo } from "@/components/dpe/dialogo-motivo"
import { Entrada } from "@/components/dpe/movimento"
import { cn } from "@/lib/utils"
import { nomeFase } from "@/lib/dados/fluxos"
import { HOJE, formatarData } from "@/lib/dominio/regras"
import { ESTADOS, TIPOS_DEMANDA, type Processo } from "@/lib/dominio/tipos"
import { agoraIso, useArmazem } from "@/lib/estado/armazem"
import { TextoUrgencia } from "./comuns"
import { EnvioArquivos } from "./envio-arquivos"
import { autorDaSolicitacao, baixarArquivo, estendido, gerarCsv, situacaoSimples, visaoDoProcesso, type ProcessoEstendido } from "./regras"
import { useAcoesProcesso } from "./use-acoes"

function DialogoComplementar({ processo }: { processo: Processo }) {
  const [aberto, setAberto] = useState(false)
  const [texto, setTexto] = useState("")
  const [anexos, setAnexos] = useState(0)
  const { dados } = useArmazem()
  const executar = useAcoesProcesso()
  const pendencias = estendido(processo).pendencias?.filter((p) => p.situacao === "aberta") ?? []
  const valido = texto.trim().length >= 10
  return (
    <Dialog
      open={aberto}
      onOpenChange={(v) => {
        setAberto(v)
        if (!v) {
          setTexto("")
          setAnexos(0)
        }
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Undo2 aria-hidden /> Complementar<span className="sr-only"> {processo.protocolo}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Complementar a solicitação {processo.protocolo}</DialogTitle>
          <DialogDescription>Responda às pendências e anexe o que foi pedido. A solicitação volta para a conferência da DPE (etapa 1 de 3).</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="rounded-lg border-l-4 border-ouro-700 bg-ouro-100 p-3 text-sm text-grafite-800">
            <p className="font-semibold">O que a DPE pediu</p>
            {pendencias.length ? (
              <ul className="mt-1 list-disc pl-4">
                {pendencias.map((p) => (
                  <li key={p.id}>
                    {p.descricao} · até {formatarData(p.prazo)}
                  </li>
                ))}
              </ul>
            ) : (
              <p>{processo.motivoEstado}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`compl-${processo.id}`}>
              O que você complementou <span className="font-normal text-grafite-600">(obrigatório)</span>
            </Label>
            <Textarea id={`compl-${processo.id}`} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ex.: Enviamos as fotos da sala e o croqui com as medidas." />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-grafite-800">Anexos {anexos ? `(${anexos} enviado${anexos > 1 ? "s" : ""})` : "(opcional)"}</p>
            <EnvioArquivos processoId={processo.id} identificador={processo.protocolo} nivelProcesso={processo.nivelAcesso} aoEnviar={(d) => setAnexos((n) => n + d.length)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setAberto(false)}>
            Cancelar
          </Button>
          <Button
            disabled={!valido}
            onClick={() => {
              const auxiliares = dados.usuarios.filter((u) => u.perfis.includes("AUX"))
              executar({
                processo,
                alterar: (p) => {
                  const ext = p as ProcessoEstendido
                  return {
                    ...ext,
                    estado: "enviado",
                    nivelTriagem: 1,
                    motivoEstado: undefined,
                    prazoEstado: undefined,
                    pendencias: ext.pendencias?.map((x) => ({ ...x, situacao: "atendida" as const })),
                  }
                },
                evento: { tipo: "estado", titulo: "Complementação enviada pela unidade", detalhe: `${texto.trim()}${anexos ? ` · ${anexos} anexo(s)` : ""} · volta ao nível 1 (08 V-10)` },
                auditoria: { acao: "solicitacao.complementar", detalhe: `${texto.trim()} · ${anexos} anexo(s)` },
                notificar: auxiliares.map((u) => ({ usuarioId: u.id, tipo: "Complementação recebida para conferência" })),
                sucesso: { titulo: "Complementação enviada", descricao: "A solicitação voltou para a conferência da DPE." },
              })
              setAberto(false)
            }}
          >
            <Send aria-hidden /> Enviar complementação
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const ICONES_TOM: Record<"info" | "alerta" | "sucesso" | "neutro", { icone: LucideIcon; classe: string }> = {
  info: { icone: Info, classe: "text-royal-600" },
  alerta: { icone: TriangleAlert, classe: "text-ouro-700" },
  sucesso: { icone: CircleCheck, classe: "text-verde-700" },
  neutro: { icone: Clock, classe: "text-grafite-600" },
}

function CartaoSolicitacao({ p, indice }: { p: Processo; indice: number }) {
  const { usuario, dados } = useArmazem()
  const executar = useAcoesProcesso()
  const s = situacaoSimples(p)
  const tom = ICONES_TOM[s.tom]
  const Icone = tom.icone
  const autor = autorDaSolicitacao(p) === usuario.id
  const unidade = dados.unidades.find((u) => u.id === p.unidadeBeneficiadaId)
  const prioridadeVisivel = p.numero && (p.situacaoPrioridade === "homologada" || p.situacaoPrioridade === "aguardando_homologacao")
  return (
    <li>
      <Entrada indice={indice} className={cn("card-interativo elev-1 flex h-full flex-col gap-3 rounded-xl bg-white p-4", s.tom === "alerta" && "ring-1 ring-ouro-700")}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-sm font-semibold text-royal-600">{p.numero ?? (p.protocolo || "Rascunho")}</p>
            <p className="font-semibold text-grafite-800">{p.titulo}</p>
            <p className="text-sm text-grafite-600">
              {TIPOS_DEMANDA[p.tipo]} · {unidade?.sigla}
              {p.numero ? ` · protocolo ${p.protocolo}` : ""}
            </p>
          </div>
          <BadgeEstado estado={p.estado} prazo={p.prazoEstado} nivelTriagem={p.nivelTriagem} />
        </div>
        <div className={cn("flex gap-2 rounded-lg p-3", s.tom === "alerta" ? "bg-ouro-100" : "bg-prata-100/70")}>
          <Icone className={cn("mt-0.5 size-4 shrink-0", tom.classe)} aria-hidden />
          <div className="text-sm">
            <p className="font-semibold text-grafite-800">{s.titulo}</p>
            {s.detalhe ? <p className="text-grafite-800">{s.detalhe}</p> : null}
            {p.estado === "devolvido" && estendido(p).pendencias?.length ? (
              <ul className="mt-1 list-disc pl-4 text-grafite-800">
                {estendido(p).pendencias!.filter((x) => x.situacao === "aberta").map((x) => (
                  <li key={x.id}>
                    {x.descricao} · até {formatarData(x.prazo)}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
          {prioridadeVisivel ? (
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="text-grafite-600">Prioridade:</span>
              <BadgePrioridade prioridade={p.prioridade} />
              <BadgeSituacaoPrioridade processo={p} />
            </span>
          ) : (
            <TextoUrgencia urgencia={p.urgenciaInformada} />
          )}
          {p.numero && p.estado !== "encerrado" ? <span className="text-grafite-600">Fase: {nomeFase(p.faseAtual)}</span> : null}
          {p.prazoEstado && p.estado !== "rascunho" ? <Prazo data={p.prazoEstado} className="text-xs" /> : null}
          {p.protocolo ? <span className="text-xs text-grafite-600">Enviada em {formatarData(p.abertura)}</span> : null}
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-prata-100 pt-3">
          {p.estado === "rascunho" ? (
            <Button asChild>
              <Link href={`/solicitacoes/nova?rascunho=${p.id}`}>
                <PencilLine aria-hidden /> Continuar preenchimento
              </Link>
            </Button>
          ) : (
            <Button asChild variant="outline">
              <Link href={`/solicitacoes/${p.id}`}>
                Acompanhar<span className="sr-only"> {p.numero ?? p.protocolo}</span>
              </Link>
            </Button>
          )}
          {p.estado === "devolvido" && autor ? <DialogoComplementar processo={p} /> : null}
          {p.estado === "devolvido" && !autor ? <span className="text-xs text-grafite-600">Só quem abriu a solicitação pode complementar (08 VAL-16).</span> : null}
          {p.estado === "enviado" && autor ? (
            <DialogoMotivo
              gatilho={
                <Button variant="ghost">
                  <XCircle aria-hidden /> Desistir
                </Button>
              }
              titulo="Desistir da solicitação"
              descricao="Possível antes do início da conferência (08 VAL-17). A solicitação fica cancelada e mantém só o protocolo."
              rotuloConfirmar="Desistir"
              onConfirmar={(m) =>
                executar({
                  processo: p,
                  alterar: (x) => ({ ...(x as ProcessoEstendido), estado: "cancelado", nivelTriagem: undefined, motivoEstado: `Desistência: ${m}`, resultado: "DESISTENCIA" }),
                  evento: { tipo: "estado", titulo: "Desistência da unidade", detalhe: `Motivo: ${m}` },
                  auditoria: { acao: "solicitacao.desistir", detalhe: m },
                  sucesso: { titulo: "Solicitação cancelada por desistência" },
                })
              }
            />
          ) : null}
        </div>
      </Entrada>
    </li>
  )
}

/** "Minhas solicitações" do demandante: solicitações e processos da unidade vinculada (D03, 08 VAL-16), sem notas internas. */
export function MinhasSolicitacoes() {
  const { dados, sessao, usuario, registrarAuditoria } = useArmazem()
  const [busca, setBusca] = useState("")
  const unidade = dados.unidades.find((u) => u.id === usuario.unidadeId)

  const todos = useMemo(
    () =>
      dados.processos
        .filter((p) => estendido(p).resultado !== "RASCUNHO_DESCARTADO")
        .filter((p) => visaoDoProcesso(p, sessao.perfil, usuario) === "demandante")
        .sort((a, b) => (a.ultimaMovimentacao < b.ultimaMovimentacao ? 1 : -1)),
    [dados.processos, sessao.perfil, usuario],
  )
  const termo = busca.trim().toLowerCase()
  const lista = termo ? todos.filter((p) => `${p.numero ?? ""} ${p.protocolo} ${p.titulo}`.toLowerCase().includes(termo)) : todos

  const grupos: { id: string; titulo: string; descricao: string; icone: LucideIcon; itens: Processo[] }[] = [
    {
      id: "acao",
      titulo: "Precisam da sua ação",
      descricao: "Devolvidas para complementação ou aguardando a sua unidade",
      icone: TriangleAlert,
      itens: lista.filter((p) => p.estado === "devolvido" || p.estado === "aguardando_demandante"),
    },
    { id: "rascunhos", titulo: "Rascunhos", descricao: "Ainda não enviados; não têm protocolo", icone: PencilLine, itens: lista.filter((p) => p.estado === "rascunho") },
    {
      id: "andamento",
      titulo: "Em andamento",
      descricao: "Na triagem ou em execução pela DPE",
      icone: Hourglass,
      itens: lista.filter((p) => ["enviado", "em_triagem", "ativo", "aguardando_interno", "aguardando_externo", "suspenso", "sobrestado"].includes(p.estado)),
    },
    { id: "concluidas", titulo: "Concluídas ou encerradas", descricao: "Histórico da unidade", icone: CircleCheck, itens: lista.filter((p) => ["encerrado", "arquivado", "cancelado"].includes(p.estado)) },
  ]

  function exportar() {
    const csv = gerarCsv([
      [`Solicitações e processos da unidade ${unidade?.sigla ?? ""} · protótipo com dados fictícios`],
      ["Emitido por", `${usuario.posto} ${usuario.nome}`],
      ["Emitido em", agoraIso().replace("T", " ")],
      [],
      ["Número", "Protocolo", "Título", "Tipo", "Situação", "Estado", "Fase", "Enviada em"],
      ...todos
        .filter((p) => p.estado !== "rascunho")
        .map((p) => [p.numero ?? "", p.protocolo, p.titulo, TIPOS_DEMANDA[p.tipo], situacaoSimples(p).titulo, ESTADOS[p.estado], p.numero ? nomeFase(p.faseAtual) : "Triagem", formatarData(p.abertura)]),
    ])
    baixarArquivo(`solicitacoes-${unidade?.sigla ?? "unidade"}-${HOJE}.csv`, csv, "text/csv;charset=utf-8")
    registrarAuditoria("solicitacoes.exportar", unidade?.sigla ?? "Unidade", `CSV com ${todos.length} itens, só campos da visão do demandante (08 VAL-53)`)
    toast.success("Lista exportada")
  }

  return (
    <div className="space-y-5">
      <CabecalhoPagina
        faixa
        titulo="Minhas solicitações"
        descricao={`Solicitações e processos da unidade ${unidade?.sigla ?? ""}. Acompanhe a situação e complemente quando a DPE pedir.`}
        trilha={[{ rotulo: "Início", href: "/inicio" }, { rotulo: "Minhas solicitações" }]}
        acoes={
          <Button asChild className="bg-ouro-500 text-marinho-900 hover:bg-ouro-500/90">
            <Link href="/solicitacoes/nova">
              <FilePlus2 aria-hidden /> Nova solicitação
            </Link>
          </Button>
        }
      >
        <div className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {grupos.map((g) => {
            const Icone = g.icone
            return (
              <a key={g.id} href={`#grupo-${g.id}`} className="vidro card-interativo flex items-center gap-3 rounded-xl px-3.5 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/10 text-ouro-500">
                  <Icone className="size-4.5" aria-hidden />
                </span>
                <span>
                  <span className="block text-2xl leading-7 font-semibold text-white tabular">{g.itens.length}</span>
                  <span className="block text-xs text-celeste-200">{g.titulo}</span>
                </span>
              </a>
            )
          })}
        </div>
      </CabecalhoPagina>

      <div className="flex flex-wrap items-center gap-2">
        <InputGroup className="max-w-md flex-1">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Pesquisar protocolo, número ou título" aria-label="Pesquisar solicitações da unidade" />
        </InputGroup>
        <Button variant="outline" onClick={exportar} disabled={!todos.length}>
          <Download aria-hidden /> Exportar CSV
        </Button>
        <p className="ml-auto text-sm text-grafite-600" aria-live="polite">
          {lista.length} item{lista.length === 1 ? "" : "s"}
        </p>
      </div>

      {todos.length === 0 ? (
        <EstadoVazio
          icone={Inbox}
          titulo="Sua unidade ainda não tem solicitações"
          descricao="Abra uma solicitação para pedir vistoria, laudo, reforma ou outro serviço da DPE."
          acao={
            <Button asChild>
              <Link href="/solicitacoes/nova">Nova solicitação</Link>
            </Button>
          }
        />
      ) : (
        grupos
          .filter((g) => g.itens.length)
          .map((g) => (
            <section key={g.id} id={`grupo-${g.id}`} aria-labelledby={`titulo-${g.id}`} className="scroll-mt-20 space-y-3">
              <div>
                <h2 id={`titulo-${g.id}`} className="text-lg font-semibold text-marinho-900">
                  {g.titulo} <span className="text-grafite-600 tabular">({g.itens.length})</span>
                </h2>
                <p className="text-sm text-grafite-600">{g.descricao}</p>
              </div>
              <ul className="grid gap-3 lg:grid-cols-2">
                {g.itens.map((p, i) => (
                  <CartaoSolicitacao key={p.id} p={p} indice={i} />
                ))}
              </ul>
            </section>
          ))
      )}
      {todos.length > 0 && lista.length === 0 ? <EstadoVazio titulo="Nenhum resultado para a pesquisa" descricao="Tente outro termo." /> : null}
    </div>
  )
}
