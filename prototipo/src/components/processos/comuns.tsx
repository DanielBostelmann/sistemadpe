"use client"

import Link from "next/link"
import { useId, useState, type ComponentProps, type ReactNode } from "react"
import {
  Check,
  ChevronDown,
  CircleCheck,
  Download,
  Eye,
  FileClock,
  FileText,
  FileX,
  History,
  ImageIcon,
  Lock,
  PenLine,
  SearchX,
  ShieldAlert,
  ShieldCheck,
  ShieldEllipsis,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import { EstadoVazio } from "@/components/dpe/comuns"
import { cn } from "@/lib/utils"
import { formatarData } from "@/lib/dominio/regras"
import { PRIORIDADES, type Documento, type Prioridade, type Processo } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { ehCadBim, ehPreVisualizavel, extensao, formatarTamanho, nomeExibido, type Permissao } from "./regras"

/** Registro sem acesso: mensagem única, sem confirmar se ele existe (07, seção 3; RN-013). */
export function ConteudoIndisponivel({ voltar = { href: "/inicio", rotulo: "Voltar ao início" } }: { voltar?: { href: string; rotulo: string } }) {
  return (
    <EstadoVazio
      icone={SearchX}
      titulo="Conteúdo não encontrado ou sem acesso para o seu perfil"
      descricao="Confira o endereço ou volte para a sua tela inicial. Se você acredita que deveria ver este conteúdo, procure a Chefia da DPE."
      acao={
        <Button asChild variant="outline">
          <Link href={voltar.href}>{voltar.rotulo}</Link>
        </Button>
      }
    />
  )
}

/**
 * Botão de ação com alçada (07, tela 7): sem alçada, continua focável, usa aria-disabled
 * e mostra o motivo em texto, lido pelo leitor de tela.
 */
export function BotaoAcao({
  permissao,
  children,
  onClick,
  icone: Icone,
  mostrarMotivo = true,
  className,
  ...resto
}: {
  permissao: Permissao
  icone?: LucideIcon
  mostrarMotivo?: boolean
} & ComponentProps<typeof Button>) {
  const id = useId()
  if (!permissao.visivel) return null
  if (permissao.pode) {
    return (
      <Button onClick={onClick} className={className} {...resto}>
        {Icone ? <Icone aria-hidden /> : null}
        {children}
      </Button>
    )
  }
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button
        {...resto}
        className={cn("cursor-not-allowed opacity-60", className)}
        aria-disabled="true"
        aria-describedby={`${id}-motivo`}
        onClick={(e) => e.preventDefault()}
      >
        <Lock aria-hidden />
        {children}
      </Button>
      <span id={`${id}-motivo`} className={cn("max-w-64 text-xs text-grafite-600", !mostrarMotivo && "sr-only")}>
        {permissao.motivo}
      </span>
    </span>
  )
}

/** Urgência do demandante como texto, nunca como badge de prioridade (D05, CA-T5-05). */
export function TextoUrgencia({ urgencia, className }: { urgencia?: Prioridade; className?: string }) {
  if (!urgencia) return null
  const rotulo = urgencia === "critica" ? "muito alta" : PRIORIDADES[urgencia].toLowerCase()
  return (
    <span className={cn("text-sm text-grafite-800", className)}>
      <span className="text-grafite-600">Urgência informada:</span> <span className="font-medium">{rotulo}</span>
    </span>
  )
}

export function CampoInfo({ rotulo, children, className }: { rotulo: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-xs font-medium tracking-wide text-grafite-600 uppercase">{rotulo}</dt>
      <dd className="mt-0.5 text-sm text-grafite-800">{children}</dd>
    </div>
  )
}

// ---------------------------------------------------------------- Filtro facetado (07, seção 2.2)

export interface OpcaoFiltro {
  valor: string
  rotulo: string
  contagem: number
}

export function FiltroFacetado({
  titulo,
  opcoes,
  selecionados,
  onChange,
}: {
  titulo: string
  opcoes: OpcaoFiltro[]
  selecionados: string[]
  onChange: (valores: string[]) => void
}) {
  const ativos = selecionados.length
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className={cn("border-dashed", ativos && "border-solid border-royal-600 bg-celeste-200/40")}>
          {titulo}
          {ativos ? (
            <span className="rounded bg-royal-600 px-1.5 text-[0.7rem] font-semibold text-white">
              {ativos}
              <span className="sr-only"> selecionado{ativos > 1 ? "s" : ""}</span>
            </span>
          ) : null}
          <ChevronDown aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0" align="start">
        <Command>
          <CommandInput placeholder={`Filtrar ${titulo.toLowerCase()}…`} />
          <CommandList>
            <CommandEmpty>Nenhuma opção.</CommandEmpty>
            <CommandGroup>
              {opcoes.map((o) => {
                const marcado = selecionados.includes(o.valor)
                return (
                  <CommandItem
                    key={o.valor}
                    value={`${o.rotulo} ${o.valor}`}
                    onSelect={() => onChange(marcado ? selecionados.filter((v) => v !== o.valor) : [...selecionados, o.valor])}
                    aria-checked={marcado}
                    role="menuitemcheckbox"
                  >
                    <span
                      className={cn(
                        "grid size-4 shrink-0 place-items-center rounded-sm border border-grafite-600",
                        marcado && "border-royal-600 bg-royal-600 text-white",
                      )}
                      aria-hidden
                    >
                      {marcado ? <Check className="size-3" /> : null}
                    </span>
                    <span className="flex-1 truncate">{o.rotulo}</span>
                    <span className="text-xs text-grafite-600 tabular">{o.contagem}</span>
                  </CommandItem>
                )
              })}
            </CommandGroup>
            {ativos ? (
              <>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem onSelect={() => onChange([])} className="justify-center text-royal-600">
                    Limpar este filtro
                  </CommandItem>
                </CommandGroup>
              </>
            ) : null}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

// ---------------------------------------------------------------- Documentos

export function BadgeVerificacao({ verificacao }: { verificacao: Documento["verificacao"] }) {
  const mapa = {
    liberado: { texto: "Liberado", icone: ShieldCheck, classe: "bg-verde-100 text-verde-700" },
    em_verificacao: { texto: "Em verificação", icone: ShieldEllipsis, classe: "bg-celeste-200 text-marinho-900" },
    quarentena: { texto: "Em quarentena", icone: ShieldAlert, classe: "bg-vermelho-100 text-vermelho-700" },
  }[verificacao]
  const Icone = mapa.icone
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap", mapa.classe)}>
      <Icone className="size-3.5" aria-hidden />
      {mapa.texto}
      <span className="sr-only"> (verificação antivírus)</span>
    </span>
  )
}

export function BadgeSituacaoDocumento({ situacao }: { situacao: Documento["situacao"] }) {
  const mapa = {
    vigente: { texto: "Vigente", icone: CircleCheck, classe: "text-verde-700" },
    em_analise: { texto: "Em análise", icone: FileClock, classe: "text-ouro-700" },
    substituida: { texto: "Substituída", icone: History, classe: "text-grafite-600" },
    rejeitada: { texto: "Rejeitada", icone: FileX, classe: "text-vermelho-700" },
  }[situacao]
  const Icone = mapa.icone
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap", mapa.classe)}>
      <Icone className="size-3.5" aria-hidden />
      {mapa.texto}
    </span>
  )
}

/** Assinatura registrada e conferência no validador do ITI (D18, RF-053A). */
export function BadgeAssinatura({ doc }: { doc: Documento }) {
  const { usuarioPorId } = useConsultas()
  if (!doc.assinado) return <span className="text-xs text-grafite-600">Não assinado</span>
  if (!doc.assinado.conferidoPor)
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-ouro-100 px-2 py-0.5 text-xs font-semibold text-ouro-700">
        <PenLine className="size-3.5" aria-hidden /> Assinado · sem conferência
      </span>
    )
  const quem = usuarioPorId(doc.assinado.conferidoPor)
  return (
    <span className="inline-flex flex-col">
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-verde-700">
        <ShieldCheck className="size-3.5" aria-hidden /> Assinatura conferida
      </span>
      <span className="text-xs text-grafite-600">
        {quem ? `${quem.posto} ${quem.nome}` : "—"} · {formatarData(doc.assinado.conferidoEm)}
      </span>
    </span>
  )
}

/** Pré-visualização simulada de PDF e imagens (D19, RF-051). */
export function PreVisualizacao({
  doc,
  processo,
  aberto,
  onOpenChange,
}: {
  doc?: Documento
  processo?: Processo
  aberto: boolean
  onOpenChange: (v: boolean) => void
}) {
  if (!doc) return null
  const ext = extensao(doc.nomeOriginal || doc.nomePadrao)
  const imagem = ext !== "pdf"
  return (
    <Dialog open={aberto} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="break-all">{nomeExibido(doc, processo)}</DialogTitle>
          <DialogDescription>
            Pré-visualização simulada · {doc.tipo} · versão {doc.versao} · {formatarTamanho(doc.tamanhoMb)}. Nome original: {doc.nomeOriginal}
          </DialogDescription>
        </DialogHeader>
        <div className="grid place-items-center rounded-lg bg-prata-100 p-4 sm:p-6">
          {imagem ? (
            <div
              role="img"
              aria-label={`Imagem simulada do documento ${doc.tipo}`}
              className="grid aspect-video w-full max-w-lg place-items-center rounded-md bg-linear-to-br from-marinho-700 to-royal-600 text-white"
            >
              <ImageIcon className="size-12 opacity-80" aria-hidden />
            </div>
          ) : (
            <div className="elev-2 aspect-[1/1.3] w-full max-w-sm rounded-sm bg-white p-6" aria-label="Página simulada do PDF" role="img">
              <div className="mb-4 flex items-center gap-2 border-b border-prata-300 pb-3">
                <FileText className="size-5 text-marinho-700" aria-hidden />
                <div className="h-2.5 w-32 rounded bg-marinho-700/80" />
              </div>
              <div className="space-y-2">
                {[92, 88, 95, 70, 84, 90, 60, 86, 78, 93, 55].map((w, i) => (
                  <div key={i} className="h-2 rounded bg-prata-300" style={{ width: `${w}%` }} />
                ))}
              </div>
              <div className="mt-6 grid grid-cols-3 gap-2">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-12 rounded bg-prata-100 ring-1 ring-prata-300" />
                ))}
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Ações de leitura do documento: pré-visualizar (só PDF e imagem) e baixar (simulado e auditado). */
export function AcoesDocumento({ doc, processo, podeBaixar = true }: { doc: Documento; processo?: Processo; podeBaixar?: boolean }) {
  const { registrarAuditoria } = useArmazem()
  const [aberto, setAberto] = useState(false)
  const quarentena = doc.verificacao === "quarentena"
  const verificando = doc.verificacao === "em_verificacao"
  const previa = ehPreVisualizavel(doc.nomeOriginal || doc.nomePadrao)
  const cad = ehCadBim(doc.nomeOriginal || doc.nomePadrao)
  const indisponivel = quarentena ? "Arquivo em quarentena: indisponível" : verificando ? "Aguardando verificação antivírus" : undefined
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {previa ? (
        <Button
          variant="outline"
          size="sm"
          disabled={Boolean(indisponivel)}
          onClick={() => {
            setAberto(true)
            registrarAuditoria("documento.visualizar", doc.nomePadrao, `Pré-visualização de ${doc.tipo} v${doc.versao}`)
          }}
        >
          <Eye aria-hidden /> Ver<span className="sr-only"> {doc.tipo}</span>
        </Button>
      ) : null}
      {podeBaixar ? (
        <Button
          variant="outline"
          size="sm"
          disabled={Boolean(indisponivel)}
          onClick={() => {
            registrarAuditoria("documento.download", doc.nomePadrao, `Download de ${doc.tipo} v${doc.versao} (simulado)`)
            toast.success("Download simulado", { description: nomeExibido(doc, processo) })
          }}
        >
          <Download aria-hidden /> Baixar<span className="sr-only"> {doc.tipo}</span>
        </Button>
      ) : null}
      {cad && !indisponivel ? <span className="text-xs text-grafite-600">CAD/BIM: só download (D19)</span> : null}
      {indisponivel ? <span className="text-xs text-grafite-600">{indisponivel}</span> : null}
      <PreVisualizacao doc={doc} processo={processo} aberto={aberto} onOpenChange={setAberto} />
    </div>
  )
}

export function EsqueletoLinhas({ linhas = 8 }: { linhas?: number }) {
  return (
    <div className="space-y-3" aria-hidden>
      {Array.from({ length: linhas }, (_, i) => (
        <Skeleton key={i} className="h-12 w-full rounded-lg bg-white" />
      ))}
    </div>
  )
}

export function EsqueletoPagina() {
  return (
    <div className="space-y-6" role="status" aria-label="Carregando">
      <Skeleton className="h-40 w-full rounded-2xl bg-white" />
      <Skeleton className="h-16 w-full rounded-xl bg-white" />
      <EsqueletoLinhas linhas={6} />
      <span className="sr-only">Carregando…</span>
    </div>
  )
}
