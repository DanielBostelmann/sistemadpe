"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { ArrowLeft, CopyCheck, FilePlus2, FileWarning, Info, Inbox, ScanSearch, ShieldCheck, Undo2, ListChecks } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BadgePrioridade, BadgeSituacaoPrioridade } from "@/components/dpe/badges"
import { CabecalhoPagina, EstadoVazio, NomeUsuario, Prazo } from "@/components/dpe/comuns"
import { Entrada } from "@/components/dpe/movimento"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import { podeAcessar } from "@/lib/dominio/navegacao"
import { HOJE, compararTriagem, diasCorridosEntre, formatarData } from "@/lib/dominio/regras"
import type { Perfil, Processo } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { TextoUrgencia } from "../comuns"
import { estendido } from "../regras"
import { CartaoAceito, PainelSolicitacao, documentosFaltando, possiveisDuplicidades } from "./painel-solicitacao"

type Aba = "n1" | "n2" | "n3" | "devolvidas"

const ABAS: { id: Aba; rotulo: string; curto: string; icone: typeof Inbox; vazio: string }[] = [
  { id: "n1", rotulo: "Nível 1 · Conferência", curto: "Nível 1", icone: ListChecks, vazio: "Nenhuma solicitação aguardando conferência" },
  { id: "n2", rotulo: "Nível 2 · Análise técnica", curto: "Nível 2", icone: ScanSearch, vazio: "Nenhuma solicitação aguardando análise técnica" },
  { id: "n3", rotulo: "Nível 3 · Aceitação", curto: "Nível 3", icone: ShieldCheck, vazio: "Nenhuma solicitação aguardando aceitação" },
  { id: "devolvidas", rotulo: "Devolvidas", curto: "Devolvidas", icone: Undo2, vazio: "Nenhuma solicitação devolvida aguardando a unidade" },
]

function abasDoPerfil(perfil: Perfil): Aba[] {
  if (perfil === "AUX") return ["n1", "devolvidas"]
  if (perfil === "TEC") return ["n2", "devolvidas"]
  return ["n1", "n2", "n3", "devolvidas"]
}
function abaPadrao(perfil: Perfil): Aba {
  return perfil === "AUX" ? "n1" : perfil === "TEC" ? "n2" : "n3"
}

function daAba(p: Processo, aba: Aba) {
  if (estendido(p).resultado === "RASCUNHO_DESCARTADO") return false
  switch (aba) {
    case "n1":
      return p.estado === "enviado" || (p.estado === "em_triagem" && (p.nivelTriagem ?? 1) === 1)
    case "n2":
      return p.estado === "em_triagem" && p.nivelTriagem === 2
    case "n3":
      return p.estado === "em_triagem" && p.nivelTriagem === 3
    case "devolvidas":
      return p.estado === "devolvido"
  }
}

function CartaoFila({ p, selecionado, aoSelecionar, indice, aba }: { p: Processo; selecionado: boolean; aoSelecionar: () => void; indice: number; aba: Aba }) {
  const { dados } = useArmazem()
  const { unidadePorId, usuarioPorId } = useConsultas()
  const unidade = unidadePorId(p.unidadeDemandanteId)
  const dias = diasCorridosEntre(p.abertura, HOJE)
  const duplicidade = possiveisDuplicidades(p, dados.processos).length > 0
  const faltando = documentosFaltando(p, dados.documentos).length > 0
  const mostrarPrioridade = p.situacaoPrioridade === "critica_provisoria" || aba === "n2" || aba === "n3"
  return (
    <li>
      <Entrada indice={indice}>
        <button
          type="button"
          onClick={aoSelecionar}
          aria-current={selecionado ? "true" : undefined}
          className={cn(
            "card-interativo w-full space-y-2 rounded-xl border bg-white p-4 text-left",
            selecionado ? "border-royal-600 bg-celeste-200/30 ring-1 ring-royal-600" : "border-prata-300",
          )}
        >
          <span className="flex flex-wrap items-start justify-between gap-2">
            <span className="font-mono text-sm font-semibold text-royal-600">{p.protocolo}</span>
            {mostrarPrioridade ? (
              <span className="flex flex-wrap gap-1">
                <BadgePrioridade prioridade={p.prioridade} />
                <BadgeSituacaoPrioridade processo={p} />
              </span>
            ) : null}
          </span>
          <span className="block text-sm font-semibold text-grafite-800">{p.titulo}</span>
          <span className="block text-sm text-grafite-600">
            {unidade?.sigla} · {p.municipio}
          </span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <TextoUrgencia urgencia={p.urgenciaInformada} />
            {p.prazoExterno ? <Prazo data={p.prazoExterno.data} natureza={p.prazoExterno.natureza} className="text-xs" /> : <span className="text-xs text-grafite-600">Sem prazo externo</span>}
          </span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-grafite-600">
            <span>
              Enviado {formatarData(p.abertura).slice(0, 5)} · {dias} dia{dias === 1 ? "" : "s"} na fila
            </span>
            {aba === "devolvidas" && p.prazoEstado ? <span>Complementar até {formatarData(p.prazoEstado)}</span> : null}
            {(aba === "n2" || aba === "n3") && p.responsavelId ? (
              <span className="inline-flex items-center gap-1">
                Técnico: <NomeUsuario usuario={usuarioPorId(p.responsavelId)} />
              </span>
            ) : null}
            {aba === "n2" && !p.responsavelId ? <span className="font-semibold text-ouro-700">Aguardando designação do técnico</span> : null}
          </span>
          {duplicidade || faltando ? (
            <span className="flex flex-wrap gap-2 text-xs font-semibold">
              {duplicidade ? (
                <span className="inline-flex items-center gap-1 text-ouro-700">
                  <CopyCheck className="size-3.5" aria-hidden /> Possível duplicidade
                </span>
              ) : null}
              {faltando ? (
                <span className="inline-flex items-center gap-1 text-ouro-700">
                  <FileWarning className="size-3.5" aria-hidden /> Documentos faltando
                </span>
              ) : null}
            </span>
          ) : null}
        </button>
      </Entrada>
    </li>
  )
}

/** Fila de triagem em três níveis (07, tela 5; D07, D13, D14; 08 07 VAL-05). */
export function FilaTriagem() {
  const { dados, sessao } = useArmazem()
  const celular = useIsMobile()
  const visiveis = abasDoPerfil(sessao.perfil)
  const [abaEscolhida, setAba] = useState<Aba | null>(null)
  const aba = abaEscolhida && visiveis.includes(abaEscolhida) ? abaEscolhida : abaPadrao(sessao.perfil)
  const [selecionado, setSelecionado] = useState<string | null>(null)
  const [painelCelular, setPainelCelular] = useState(false)
  const [aceito, setAceito] = useState<{ numero: string; id: string } | null>(null)

  const porAba = useMemo(() => {
    const r = {} as Record<Aba, Processo[]>
    for (const a of ABAS) r[a.id] = dados.processos.filter((p) => daAba(p, a.id)).sort(compararTriagem)
    return r
  }, [dados.processos])

  const lista = porAba[aba]
  const atual = lista.find((p) => p.id === selecionado) ?? (celular ? undefined : lista[0])
  const def = ABAS.find((a) => a.id === aba)!
  const mostrarPainel = !celular || painelCelular

  return (
    <div className="space-y-5">
      <CabecalhoPagina
        faixa
        titulo="Triagem"
        descricao="Conferência, análise técnica e aceitação de solicitações. O número DPE só é gerado na aceitação (D04)."
        trilha={[{ rotulo: "Início", href: "/inicio" }, { rotulo: "Triagem" }]}
        acoes={
          podeAcessar(sessao.perfil, "/solicitacoes/nova") ? (
            <Button asChild className="bg-ouro-500 text-marinho-900 hover:bg-ouro-500/90">
              <Link href="/solicitacoes/nova">
                <FilePlus2 aria-hidden /> Nova solicitação
              </Link>
            </Button>
          ) : null
        }
      >
        <div className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {ABAS.filter((a) => visiveis.includes(a.id)).map((a) => {
            const Icone = a.icone
            return (
              <div key={a.id} className="vidro flex items-center gap-3 rounded-xl px-3.5 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/10 text-ouro-500">
                  <Icone className="size-4.5" aria-hidden />
                </span>
                <span>
                  <span className="block text-2xl leading-7 font-semibold text-white tabular">{porAba[a.id].length}</span>
                  <span className="block text-xs text-celeste-200">{a.rotulo}</span>
                </span>
              </div>
            )
          })}
        </div>
      </CabecalhoPagina>

      <Tabs
        value={aba}
        onValueChange={(v) => {
          setAba(v as Aba)
          setSelecionado(null)
          setPainelCelular(false)
          setAceito(null)
        }}
      >
        <TabsList variant="line" className="h-auto w-full justify-start overflow-x-auto border-b border-prata-300">
          {ABAS.filter((a) => visiveis.includes(a.id)).map((a) => (
            <TabsTrigger key={a.id} value={a.id} className="flex-none gap-2 px-3 py-2 data-active:text-marinho-900">
              <span className="sm:hidden">{a.curto}</span>
              <span className="hidden sm:inline">{a.rotulo}</span>
              <span className="rounded-full bg-prata-100 px-1.5 text-xs font-semibold text-grafite-800 tabular" aria-label={`${porAba[a.id].length} itens`}>
                {porAba[a.id].length}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex flex-wrap items-center gap-2 text-sm text-grafite-600">
        <span>
          Ordenado por:{" "}
          <strong className="text-grafite-800">
            crítica provisória › prioridade proposta ou urgência informada › prazo externo › data de envio
          </strong>
        </span>
        <Popover>
          <PopoverTrigger className="grid size-7 place-items-center rounded-md hover:bg-white" aria-label="Ajuda sobre a ordem da fila de triagem">
            <Info className="size-4" aria-hidden />
          </PopoverTrigger>
          <PopoverContent className="w-80 text-sm">
            <p className="font-semibold text-grafite-800">Ordem da triagem (08, 07 VAL-05)</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-grafite-600">
              <li>Crítica provisória aplicada pela Chefia.</li>
              <li>Prioridade proposta pela triagem; sem proposta, a urgência informada pelo demandante.</li>
              <li>Prazo externo mais próximo; sem prazo fica depois.</li>
              <li>Data de envio do protocolo, do mais antigo ao mais recente.</li>
            </ol>
            <p className="mt-2 text-grafite-600">
              A urgência só ordena a exibição e nunca vira prioridade (D05). Esta ordem serve para exibição. A Chefia pode distribuir o trabalho de outra forma.
            </p>
          </PopoverContent>
        </Popover>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {!celular || !painelCelular ? (
          <section aria-label="Fila de solicitações" className="space-y-3">
            <p className="text-sm font-medium text-grafite-800" aria-live="polite">
              {lista.length} solicitaç{lista.length === 1 ? "ão" : "ões"} em {def.rotulo.toLowerCase()}
            </p>
            {lista.length ? (
              <ul className="space-y-3">
                {lista.map((p, i) => (
                  <CartaoFila
                    key={p.id}
                    p={p}
                    aba={aba}
                    indice={i}
                    selecionado={atual?.id === p.id && !aceito}
                    aoSelecionar={() => {
                      setSelecionado(p.id)
                      setAceito(null)
                      setPainelCelular(true)
                    }}
                  />
                ))}
              </ul>
            ) : (
              <EstadoVazio icone={def.icone} titulo={def.vazio} descricao="Quando houver itens, eles aparecem aqui na ordem da fila." />
            )}
            {!celular && atual && !aceito ? (
              <a href="#painel-solicitacao" className="sr-only focus:not-sr-only focus:text-sm focus:text-royal-600 focus:underline">
                Ir para o painel da solicitação
              </a>
            ) : null}
          </section>
        ) : null}

        {mostrarPainel ? (
          <section id="painel-solicitacao" aria-label="Solicitação selecionada" tabIndex={-1} className="space-y-3 outline-none lg:sticky lg:top-20 lg:self-start">
            {celular ? (
              <Button variant="outline" size="sm" onClick={() => setPainelCelular(false)}>
                <ArrowLeft aria-hidden /> Voltar à fila
              </Button>
            ) : null}
            {aceito ? (
              <CartaoAceito numero={aceito.numero} id={aceito.id} aoFechar={() => setAceito(null)} />
            ) : atual ? (
              <PainelSolicitacao key={atual.id} processo={atual} aoAceitar={(numero) => setAceito({ numero, id: atual.id })} />
            ) : (
              <EstadoVazio icone={Inbox} titulo="Selecione uma solicitação" descricao="O painel mostra o pedido, os documentos e as ações do seu nível." />
            )}
          </section>
        ) : null}
      </div>
    </div>
  )
}
