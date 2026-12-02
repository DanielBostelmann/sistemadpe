"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { Controller, useForm, useWatch, type FieldPath } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calculator,
  Check,
  CircleCheck,
  CloudOff,
  CopyCheck,
  Expand,
  FileCheck,
  FileText,
  Hammer,
  HardHat,
  KeyRound,
  Lightbulb,
  LoaderCircle,
  LogOut,
  PencilRuler,
  ScanEye,
  Send,
  ShieldAlert,
  Trash2,
  Wrench,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { BadgeEstado } from "@/components/dpe/badges"
import { Aviso, CabecalhoPagina } from "@/components/dpe/comuns"
import { Entrada } from "@/components/dpe/movimento"
import { cn } from "@/lib/utils"
import { HOJE, formatarData } from "@/lib/dominio/regras"
import { NATUREZAS_PRAZO, TIPOS_DEMANDA, type NaturezaPrazo, type Prioridade, type Processo, type TipoDemanda } from "@/lib/dominio/tipos"
import { agoraIso, novoId, useArmazem } from "@/lib/estado/armazem"
import { EsqueletoPagina } from "../comuns"
import { EnvioArquivos } from "../envio-arquivos"
import {
  MARCA_PROTOCOLO_PENDENTE,
  autorDaSolicitacao,
  documentosMinimos,
  estendido,
  fluxoSugerido,
  formatarTamanho,
  proximoProtocolo,
  type ProcessoEstendido,
} from "../regras"
import { useHidratado } from "../use-hidratado"
import { ORIGENS, PASSOS, URGENCIAS, esquemaSolicitacao, valoresIniciais, type ValoresSolicitacao } from "./esquema"

const TIPOS_VISUAIS: Record<TipoDemanda, { icone: LucideIcon; exemplo: string }> = {
  vistoria: { icone: ScanEye, exemplo: "Fissuras, infiltração ou dano após temporal" },
  laudo: { icone: FileText, exemplo: "Laudo de estrutura, elétrica ou de imóvel" },
  reforma: { icone: Hammer, exemplo: "Reforma de alojamento, cozinha ou banheiros" },
  ampliacao: { icone: Expand, exemplo: "Novo pavimento, sala ou alojamento" },
  manutencao: { icone: Wrench, exemplo: "Telhado, pintura, hidráulica ou piso" },
  projeto: { icone: PencilRuler, exemplo: "Projeto arquitetônico ou complementar" },
  fiscalizacao: { icone: HardHat, exemplo: "Acompanhar obra já contratada" },
  construcao: { icone: Building2, exemplo: "Nova sede, guarita ou cobertura" },
  regularizacao: { icone: FileCheck, exemplo: "Regularização de imóvel ou terreno" },
  locacao: { icone: KeyRound, exemplo: "Avaliar imóvel para locação" },
  orcamento: { icone: Calculator, exemplo: "Orçamento estimativo de serviço" },
  prevencao: { icone: ShieldAlert, exemplo: "Prevenção de incêndio e sinistros" },
}

const AJUDA: Record<number, { texto: string; exemplo?: string }> = {
  1: { texto: "O tipo orienta os campos e os documentos pedidos. O fluxo de trabalho é escolhido pela triagem da DPE, não por você (D01, D08)." },
  2: { texto: "Informe a unidade que vai receber o serviço. Se for outra unidade, escolha em “Unidade beneficiada”.", exemplo: "Alojamento do 2º BPM-F, Rua Exemplo, 100." },
  3: {
    texto: "Uma boa descrição diz o que acontece, onde e desde quando. A justificativa explica por que o serviço é necessário.",
    exemplo: "Infiltração no teto do alojamento masculino desde março, com mofo nas paredes e goteiras em dias de chuva.",
  },
  4: { texto: "Você informa a urgência. A prioridade é proposta pela DPE e homologada pelo CPOF (D05)." },
  5: { texto: "Cada arquivo recebe um nome padronizado automaticamente (D16). O nome original continua consultável. O envio direto não bloqueia por nome de arquivo." },
  6: { texto: "Ao enviar, você recebe um protocolo. O número DPE só é gerado se a triagem aceitar a solicitação (D04)." },
}

type Campo = FieldPath<ValoresSolicitacao>

function Erro({ id, mensagem }: { id: string; mensagem?: string }) {
  if (!mensagem) return null
  return (
    <p id={`${id}-erro`} className="text-sm font-medium text-vermelho-700">
      {mensagem}
    </p>
  )
}

function CampoForm({ id, rotulo, obrigatorio = true, erro, ajuda, children }: { id: string; rotulo: string; obrigatorio?: boolean; erro?: string; ajuda?: ReactNode; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {rotulo} <span className="font-normal text-grafite-600">({obrigatorio ? "obrigatório" : "opcional"})</span>
      </Label>
      {children}
      {ajuda ? <p className="text-xs text-grafite-600">{ajuda}</p> : null}
      <Erro id={id} mensagem={erro} />
    </div>
  )
}

function montarDescricao(v: ValoresSolicitacao) {
  const linhas = [v.descricao?.trim() ?? ""]
  const extras = [
    v.justificativa ? `Justificativa: ${v.justificativa.trim()}` : null,
    v.imovel ? `Imóvel ou endereço: ${v.imovel.trim()}` : null,
    v.origem ? `Origem: ${v.origem}` : null,
    v.riscoImediato ? `Risco imediato a pessoas: ${v.riscoImediato === "sim" ? "sim" : "não"}` : null,
    v.problemaObservado ? `Problema observado: ${v.problemaObservado.trim()}` : null,
    v.areaAproximada ? `Área aproximada: ${v.areaAproximada} m²` : null,
    v.imovelProprio ? `Imóvel próprio da PMRO: ${v.imovelProprio === "sim" ? "sim" : v.imovelProprio === "nao" ? "não" : "não sabe"}` : null,
    v.numeroContrato ? `Contrato: ${v.numeroContrato}` : null,
    v.enderecoOfertado ? `Imóvel ofertado: ${v.enderecoOfertado}` : null,
    v.fundamentoPrazo ? `Fundamento do prazo: ${v.fundamentoPrazo}` : null,
  ].filter(Boolean)
  return [linhas[0], extras.length ? `\n${extras.join("\n")}` : ""].join("\n").trim()
}

/** Tela 6 de 07: formulário guiado de nova solicitação (RF-016, D03, D04, D05, D16, D17). */
export function NovaSolicitacao() {
  const params = useSearchParams()
  const hidratado = useHidratado()
  const { dados, usuario } = useArmazem()
  if (!hidratado) return <EsqueletoPagina />
  const id = params.get("rascunho")
  const rascunho = id
    ? dados.processos.find((p) => p.id === id && p.estado === "rascunho" && autorDaSolicitacao(p) === usuario.id && estendido(p).resultado !== "RASCUNHO_DESCARTADO")
    : undefined
  const outros = dados.processos.filter(
    (p) => p.estado === "rascunho" && autorDaSolicitacao(p) === usuario.id && p.id !== rascunho?.id && estendido(p).resultado !== "RASCUNHO_DESCARTADO",
  )
  return <Formulario key={`${usuario.id}-${rascunho?.id ?? "novo"}`} rascunho={rascunho} outrosRascunhos={outros} />
}

function Formulario({ rascunho, outrosRascunhos }: { rascunho?: Processo; outrosRascunhos: Processo[] }) {
  const router = useRouter()
  const { dados, usuario, sessao, preferencias, atualizar, registrarAuditoria, registrarEvento } = useArmazem()
  const demandante = sessao.perfil === "DEM"
  const salvo = estendido(rascunho ?? ({} as Processo)).formulario as (ValoresSolicitacao & { passo?: number; duplicidadeDescartada?: boolean }) | undefined
  const form = useForm<ValoresSolicitacao>({
    resolver: zodResolver(esquemaSolicitacao),
    defaultValues: salvo ? { ...valoresIniciais(usuario.unidadeId), ...salvo } : valoresIniciais(usuario.unidadeId),
  })
  const { register, control, formState, setValue, getValues, setError, clearErrors } = form
  const v = useWatch({ control: form.control }) as ValoresSolicitacao
  const [passo, setPasso] = useState<number>(salvo?.passo ?? 1)
  const [rascunhoId, setRascunhoId] = useState<string | undefined>(rascunho?.id)
  const idRef = useRef<string | undefined>(rascunho?.id)
  const [estadoSalvar, setEstadoSalvar] = useState<"salvo" | "salvando" | "nunca">(rascunho ? "salvo" : "nunca")
  const [salvoEm, setSalvoEm] = useState<string | null>(rascunho ? rascunho.ultimaMovimentacao.split("-").reverse().join("/") : null)
  const [erros, setErros] = useState<{ campo: string; mensagem: string }[]>([])
  const [confirmar, setConfirmar] = useState(false)
  const [enviado, setEnviado] = useState<{ protocolo: string; id: string } | null>(null)
  const [duplicidadeDescartada, setDuplicidadeDescartada] = useState(Boolean(salvo?.duplicidadeDescartada))
  const [descartar, setDescartar] = useState(false)
  const timer = useRef<number | null>(null)
  const enviadoRef = useRef(false)
  const passoRef = useRef(passo)
  const tituloPasso = useRef<HTMLHeadingElement>(null)
  const resumoErros = useRef<HTMLDivElement>(null)
  const primeiraRenderizacao = useRef(true)
  const offline = preferencias.offlineSimulado

  const unidadesPermitidas = demandante ? dados.unidades.filter((u) => u.id === usuario.unidadeId) : dados.unidades.filter((u) => u.id !== "dpe")

  const salvar = useCallback(
    (valores: ValoresSolicitacao, proximoPasso = passoRef.current, dup = duplicidadeDescartada) => {
      if (enviadoRef.current || offline) return idRef.current
      if (!valores.tipo && !valores.titulo) {
        if (!idRef.current) setEstadoSalvar("nunca")
        return idRef.current
      }
      const novo = !idRef.current
      const id = idRef.current ?? novoId("p")
      idRef.current = id
      setRascunhoId(id)
      const tipo = (valores.tipo ?? "manutencao") as TipoDemanda
      const fluxo = fluxoSugerido(tipo)
      const urgencia = (valores.urgencia ?? "media") as Prioridade
      const unidade = dados.unidades.find((u) => u.id === valores.unidadeBeneficiadaId)
      const parcial: Partial<ProcessoEstendido> = {
        titulo: valores.titulo?.trim() || "Rascunho sem título",
        descricao: montarDescricao(valores),
        tipo,
        fluxo,
        faseAtual: `${fluxo}.01`,
        unidadeDemandanteId: valores.unidadeDemandanteId || usuario.unidadeId,
        unidadeBeneficiadaId: valores.unidadeBeneficiadaId || valores.unidadeDemandanteId || usuario.unidadeId,
        municipio: valores.municipio || unidade?.municipio || "",
        prioridade: urgencia,
        urgenciaInformada: urgencia,
        prazoExterno: valores.temPrazo && valores.naturezaPrazo && valores.dataPrazo ? { data: valores.dataPrazo, natureza: valores.naturezaPrazo as NaturezaPrazo } : undefined,
        ultimaMovimentacao: HOJE,
        formulario: { ...valores, passo: proximoPasso, duplicidadeDescartada: dup },
      }
      atualizar((d) => {
        if (d.processos.some((p) => p.id === id)) {
          return { ...d, processos: d.processos.map((p) => (p.id === id ? ({ ...p, ...parcial } as Processo) : p)) }
        }
        const base: ProcessoEstendido = {
          id,
          protocolo: "",
          titulo: "",
          descricao: "",
          tipo,
          fluxo,
          porte: "pequeno",
          unidadeDemandanteId: usuario.unidadeId,
          unidadeBeneficiadaId: usuario.unidadeId,
          municipio: "",
          estado: "rascunho",
          faseAtual: `${fluxo}.01`,
          fases: [],
          prioridade: urgencia,
          situacaoPrioridade: "proposta",
          equipe: [],
          abertura: HOJE,
          ultimaMovimentacao: HOJE,
          nivelAcesso: 1,
          tarefas: [],
          eventos: [],
          relacionados: [],
          etiquetas: [],
          autorId: usuario.id,
          ...parcial,
        }
        return { ...d, processos: [base, ...d.processos] }
      })
      if (novo) registrarAuditoria("solicitacao.rascunho", "Rascunho", `Rascunho criado (${TIPOS_DEMANDA[tipo]}); sem protocolo nem número (D04)`)
      setEstadoSalvar("salvo")
      setSalvoEm(agoraIso().slice(11, 16))
      return id
    },
    [atualizar, dados.unidades, duplicidadeDescartada, offline, registrarAuditoria, usuario.id, usuario.unidadeId],
  )

  // Salvamento automático 2 s depois da última alteração (07, tela 6; RF-016).
  useEffect(() => {
    const cancelar = form.subscribe({
      formState: { values: true },
      callback: ({ values, name }) => {
        if (!name) return
        clearErrors(name as Campo)
        if (enviadoRef.current) return
        setEstadoSalvar("salvando")
        if (timer.current) window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => salvar(values), 2000)
      },
    })
    return () => {
      cancelar()
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [form, salvar, clearErrors])

  useEffect(() => {
    passoRef.current = passo
    if (primeiraRenderizacao.current) {
      primeiraRenderizacao.current = false
      return
    }
    tituloPasso.current?.focus()
  }, [passo])

  const docsRascunho = dados.documentos.filter((d) => d.processoId === rascunhoId && d.situacao !== "rejeitada")
  const minimos = v.tipo ? documentosMinimos(v.tipo as TipoDemanda) : []
  const duplicidades =
    v.tipo && v.unidadeBeneficiadaId
      ? dados.processos.filter(
          (p) =>
            p.id !== rascunhoId &&
            p.estado !== "rascunho" &&
            p.estado !== "cancelado" &&
            p.estado !== "encerrado" &&
            p.estado !== "arquivado" &&
            p.tipo === v.tipo &&
            p.unidadeBeneficiadaId === v.unidadeBeneficiadaId,
        )
      : []

  function mostrarErros(lista: { campo: string; mensagem: string }[]) {
    const unicos = lista.filter((e, i) => lista.findIndex((x) => x.campo === e.campo) === i)
    for (const e of unicos) setError(e.campo as Campo, { type: "manual", message: e.mensagem })
    setErros(unicos)
    requestAnimationFrame(() => resumoErros.current?.focus())
  }

  function validarPasso(n: number) {
    if (n === 5) {
      const faltando = minimos.filter((m) => m.obrigatorio && !docsRascunho.some((d) => d.tipo === m.tipo))
      if (faltando.length) {
        mostrarErros(faltando.map((m) => ({ campo: `doc-${m.tipo}`, mensagem: `Envie o documento obrigatório “${m.tipo}”` })))
        return false
      }
      return true
    }
    const esquema = PASSOS[n - 1].esquema
    if (!esquema) return true
    const r = esquema.safeParse(getValues())
    if (r.success) return true
    mostrarErros(r.error.issues.map((i) => ({ campo: String(i.path[0]), mensagem: i.message })))
    return false
  }

  function irPara(n: number) {
    setErros([])
    const id = salvar(getValues(), n)
    if (n === 5 && !id) return
    setPasso(n)
  }

  function continuar() {
    if (!validarPasso(passo)) return
    irPara(passo + 1)
  }

  function enviar() {
    const valores = getValues()
    if (timer.current) window.clearTimeout(timer.current)
    const id = salvar(valores, 6)
    if (!id) return
    enviadoRef.current = true
    const protocolo = proximoProtocolo(dados.processos)
    const auxiliares = dados.usuarios.filter((u) => u.perfis.includes("AUX"))
    const unidade = dados.unidades.find((u) => u.id === valores.unidadeDemandanteId)
    atualizar((d) => ({
      ...d,
      processos: d.processos.map((p) =>
        p.id === id ? { ...p, protocolo, estado: "enviado", nivelTriagem: 1, abertura: HOJE, ultimaMovimentacao: HOJE } : p,
      ),
      documentos: d.documentos.map((x) => (x.processoId === id ? { ...x, nomePadrao: x.nomePadrao.replace(MARCA_PROTOCOLO_PENDENTE, protocolo) } : x)),
      notificacoes: [
        ...auxiliares.map((u) => ({
          id: novoId("n"),
          usuarioId: u.id,
          data: agoraIso(),
          tipo: "Nova solicitação para triagem",
          processoNumero: protocolo,
          processoId: id,
          urgente: valores.urgencia === "critica",
          lida: false,
          canais: ["painel"] as ("painel" | "email" | "push" | "telegram")[],
        })),
        ...d.notificacoes,
      ],
    }))
    registrarEvento(id, { tipo: "estado", titulo: "Solicitação enviada para triagem", detalhe: `Protocolo ${protocolo}` })
    registrarAuditoria("solicitacao.enviar", protocolo, `${TIPOS_DEMANDA[valores.tipo as TipoDemanda]} · ${unidade?.sigla ?? ""} · urgência informada ${valores.urgencia}`)
    toast.success("Solicitação enviada", { description: `Protocolo ${protocolo}` })
    setConfirmar(false)
    setEnviado({ protocolo, id })
    window.scrollTo({ top: 0 })
  }

  if (enviado) return <Confirmacao protocolo={enviado.protocolo} id={enviado.id} demandante={demandante} />

  const indicador = offline ? (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ouro-700">
      <CloudOff className="size-4" aria-hidden /> Não salvo: sem conexão
    </span>
  ) : estadoSalvar === "salvando" ? (
    <span className="inline-flex items-center gap-1.5 text-sm text-grafite-600">
      <LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden /> Salvando…
    </span>
  ) : estadoSalvar === "salvo" && salvoEm ? (
    <span className="inline-flex items-center gap-1.5 text-sm text-verde-700">
      <CircleCheck className="size-4" aria-hidden /> Rascunho salvo às {salvoEm}
    </span>
  ) : (
    <span className="text-sm text-grafite-600">O rascunho é salvo automaticamente</span>
  )

  const defPasso = PASSOS[passo - 1]

  return (
    <div className="space-y-5 pb-24 md:pb-0">
      <CabecalhoPagina
        faixa
        titulo="Nova solicitação"
        descricao="Preencha em seis passos. O rascunho fica salvo e você pode continuar depois."
        trilha={[{ rotulo: "Início", href: "/inicio" }, ...(demandante ? [{ rotulo: "Minhas solicitações", href: "/solicitacoes" }] : []), { rotulo: "Nova solicitação" }]}
        acoes={
          <Button
            variant="outline"
            className="border-white/40 bg-transparent text-white hover:bg-white/10"
            onClick={() => {
              salvar(getValues())
              router.push(demandante ? "/solicitacoes" : "/inicio")
            }}
          >
            <LogOut aria-hidden /> Sair e manter rascunho
          </Button>
        }
      />

      {outrosRascunhos.length && !rascunho ? (
        <Aviso tom="info" titulo={`Você tem ${outrosRascunhos.length} rascunho(s) não enviado(s)`}>
          {outrosRascunhos.slice(0, 3).map((r, i) => (
            <span key={r.id}>
              {i ? " · " : ""}
              <Link href={`/solicitacoes/nova?rascunho=${r.id}`} className="font-semibold text-royal-600 underline underline-offset-4">
                Continuar “{r.titulo}”
              </Link>
            </span>
          ))}
        </Aviso>
      ) : null}

      <div className="elev-1 sticky top-16 z-10 space-y-3 rounded-xl bg-white px-4 py-3">
        <ol className="flex items-center gap-1 overflow-x-auto" aria-label="Passos do formulário">
          {PASSOS.map((p) => {
            const feito = p.numero < passo
            const atual = p.numero === passo
            return (
              <li key={p.numero} aria-current={atual ? "step" : undefined} className="flex min-w-0 flex-1 items-center gap-1">
                <button
                  type="button"
                  disabled={!feito}
                  onClick={() => feito && irPara(p.numero)}
                  className={cn("flex min-w-0 items-center gap-2 rounded-md px-1 py-1 text-left", feito && "hover:bg-prata-100")}
                >
                  <span
                    className={cn(
                      "grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold",
                      feito ? "bg-verde-700 text-white" : atual ? "bg-royal-600 text-white ring-4 ring-celeste-200" : "bg-prata-100 text-grafite-600 ring-1 ring-prata-300",
                    )}
                  >
                    {feito ? <Check className="size-4" aria-hidden /> : p.numero}
                  </span>
                  <span className={cn("hidden truncate text-xs lg:inline", atual ? "font-semibold text-marinho-900" : "text-grafite-600")}>
                    {p.titulo}
                    <span className="sr-only">{feito ? " (concluído)" : atual ? " (atual)" : ""}</span>
                  </span>
                </button>
                {p.numero < PASSOS.length ? <span className={cn("h-0.5 min-w-3 flex-1 rounded", feito ? "bg-verde-700" : "bg-prata-300")} aria-hidden /> : null}
              </li>
            )
          })}
        </ol>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-prata-100 pt-2">
          <p className="text-sm font-medium text-grafite-800">
            Passo {passo} de {PASSOS.length}: {defPasso.tituloLongo}
          </p>
          <p aria-live="polite">{indicador}</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <form
          className="elev-1 space-y-5 rounded-xl bg-white p-5 md:p-6"
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            if (passo < 6) continuar()
            else
              form.handleSubmit(
                () => setConfirmar(true),
                (errs) => {
                  const primeiro = PASSOS.findIndex((p) => p.esquema && Object.keys(errs).some((k) => k in (p.esquema as { shape?: object }).shape!))
                  mostrarErros(Object.entries(errs).map(([campo, e]) => ({ campo, mensagem: String(e?.message ?? "Campo inválido") })))
                  if (primeiro >= 0 && primeiro + 1 !== passo) setPasso(primeiro + 1)
                },
              )()
          }}
        >
          <h2 ref={tituloPasso} tabIndex={-1} className="text-xl font-semibold text-marinho-900 outline-none">
            {passo}. {defPasso.tituloLongo}
          </h2>

          {erros.length ? (
            <div ref={resumoErros} tabIndex={-1} role="alert" className="rounded-lg border-l-4 border-vermelho-700 bg-vermelho-100 p-3.5 text-sm text-grafite-800 outline-none">
              <p className="font-semibold">Corrija {erros.length === 1 ? "o item abaixo" : `os ${erros.length} itens abaixo`} para continuar:</p>
              <ul className="mt-1 list-disc pl-5">
                {erros.map((e) => (
                  <li key={e.campo}>
                    <a href={`#${e.campo}`} className="underline underline-offset-4">
                      {e.mensagem}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <Entrada key={passo} className="space-y-5">
            {passo === 1 ? (
              <>
                <fieldset className="space-y-2">
                  <legend className="mb-2 text-sm font-medium text-grafite-800">
                    Tipo de demanda <span className="font-normal text-grafite-600">(obrigatório)</span>
                  </legend>
                  <Controller
                    control={control}
                    name="tipo"
                    render={({ field }) => (
                      <RadioGroup value={field.value ?? ""} onValueChange={field.onChange} className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3" id="tipo" aria-describedby={formState.errors.tipo ? "tipo-erro" : undefined}>
                        {(Object.keys(TIPOS_DEMANDA) as TipoDemanda[]).map((t) => {
                          const Icone = TIPOS_VISUAIS[t].icone
                          const marcado = field.value === t
                          return (
                            <Label
                              key={t}
                              htmlFor={`tipo-${t}`}
                              className={cn(
                                "card-interativo flex cursor-pointer items-start gap-3 rounded-xl border p-3 font-normal",
                                marcado ? "border-royal-600 bg-celeste-200/40 ring-1 ring-royal-600" : "border-prata-300 bg-white",
                              )}
                            >
                              <RadioGroupItem value={t} id={`tipo-${t}`} className="mt-1" />
                              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-prata-100 text-marinho-700">
                                <Icone className="size-4.5" aria-hidden />
                              </span>
                              <span>
                                <span className="block font-semibold text-marinho-900">{TIPOS_DEMANDA[t]}</span>
                                <span className="block text-xs text-grafite-600">{TIPOS_VISUAIS[t].exemplo}</span>
                              </span>
                            </Label>
                          )
                        })}
                      </RadioGroup>
                    )}
                  />
                  <Erro id="tipo" mensagem={formState.errors.tipo?.message} />
                </fieldset>

                {v.tipo === "vistoria" || v.tipo === "laudo" ? (
                  <div className="grid gap-4 rounded-xl bg-prata-100/70 p-4">
                    <div className="space-y-1.5">
                      <p id="riscoImediato" className="text-sm font-medium text-grafite-800">
                        Há risco imediato a pessoas? <span className="font-normal text-grafite-600">(obrigatório)</span>
                      </p>
                      <Controller
                        control={control}
                        name="riscoImediato"
                        render={({ field }) => (
                          <RadioGroup value={field.value ?? ""} onValueChange={field.onChange} aria-labelledby="riscoImediato" className="flex gap-4">
                            {[
                              ["sim", "Sim"],
                              ["nao", "Não"],
                            ].map(([valor, rotulo]) => (
                              <div key={valor} className="flex items-center gap-2">
                                <RadioGroupItem value={valor} id={`risco-${valor}`} />
                                <Label htmlFor={`risco-${valor}`} className="font-normal">
                                  {rotulo}
                                </Label>
                              </div>
                            ))}
                          </RadioGroup>
                        )}
                      />
                      <Erro id="riscoImediato" mensagem={formState.errors.riscoImediato?.message} />
                      {v.riscoImediato === "sim" ? (
                        <p className="text-sm text-grafite-800">Em risco imediato, isole a área e avise o comando. A Chefia da DPE pode aplicar prioridade crítica provisória.</p>
                      ) : null}
                    </div>
                    <CampoForm id="problemaObservado" rotulo="Problema observado" erro={formState.errors.problemaObservado?.message}>
                      <Textarea id="problemaObservado" {...register("problemaObservado")} aria-invalid={Boolean(formState.errors.problemaObservado)} />
                    </CampoForm>
                  </div>
                ) : null}
                {["reforma", "ampliacao", "manutencao", "construcao"].includes(v.tipo ?? "") ? (
                  <div className="grid gap-4 rounded-xl bg-prata-100/70 p-4 sm:grid-cols-2">
                    <CampoForm id="areaAproximada" rotulo="Área aproximada (m²)" obrigatorio={false}>
                      <Input id="areaAproximada" inputMode="decimal" {...register("areaAproximada")} />
                    </CampoForm>
                    <div className="space-y-1.5">
                      <Label htmlFor="imovelProprio">
                        O imóvel é próprio da PMRO? <span className="font-normal text-grafite-600">(opcional)</span>
                      </Label>
                      <Controller
                        control={control}
                        name="imovelProprio"
                        render={({ field }) => (
                          <Select value={field.value ?? ""} onValueChange={field.onChange}>
                            <SelectTrigger id="imovelProprio" className="w-full bg-white">
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="sim">Sim</SelectItem>
                              <SelectItem value="nao">Não (cedido ou locado)</SelectItem>
                              <SelectItem value="nao_sei">Não sei</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                  </div>
                ) : null}
                {v.tipo === "fiscalizacao" ? (
                  <div className="rounded-xl bg-prata-100/70 p-4">
                    <CampoForm id="numeroContrato" rotulo="Número do contrato da obra" erro={formState.errors.numeroContrato?.message} ajuda="Fiscalização com contrato acompanhado pela DPE segue o fluxo F3 (08 V-20).">
                      <Input id="numeroContrato" {...register("numeroContrato")} aria-invalid={Boolean(formState.errors.numeroContrato)} />
                    </CampoForm>
                  </div>
                ) : null}
                {v.tipo === "locacao" ? (
                  <div className="rounded-xl bg-prata-100/70 p-4">
                    <CampoForm id="enderecoOfertado" rotulo="Endereço do imóvel ofertado" erro={formState.errors.enderecoOfertado?.message}>
                      <Input id="enderecoOfertado" {...register("enderecoOfertado")} aria-invalid={Boolean(formState.errors.enderecoOfertado)} />
                    </CampoForm>
                  </div>
                ) : null}
              </>
            ) : null}

            {passo === 2 ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <CampoForm
                    id="unidadeDemandanteId"
                    rotulo="Unidade demandante"
                    erro={formState.errors.unidadeDemandanteId?.message}
                    ajuda={demandante ? "Somente a unidade à qual você está vinculado (D03)." : "Equipe da DPE pode registrar em nome de qualquer unidade."}
                  >
                    <Controller
                      control={control}
                      name="unidadeDemandanteId"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={(x) => {
                            field.onChange(x)
                            if (!getValues("unidadeBeneficiadaId")) setValue("unidadeBeneficiadaId", x)
                          }}
                          disabled={demandante}
                        >
                          <SelectTrigger id="unidadeDemandanteId" className="w-full">
                            <SelectValue placeholder="Selecione a unidade" />
                          </SelectTrigger>
                          <SelectContent>
                            {unidadesPermitidas.map((u) => (
                              <SelectItem key={u.id} value={u.id}>
                                {u.sigla} · {u.nome}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </CampoForm>
                  <CampoForm id="unidadeBeneficiadaId" rotulo="Unidade beneficiada" erro={formState.errors.unidadeBeneficiadaId?.message}>
                    <Controller
                      control={control}
                      name="unidadeBeneficiadaId"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={(x) => {
                            field.onChange(x)
                            const u = dados.unidades.find((y) => y.id === x)
                            if (u) setValue("municipio", u.municipio)
                          }}
                        >
                          <SelectTrigger id="unidadeBeneficiadaId" className="w-full">
                            <SelectValue placeholder="Selecione a unidade" />
                          </SelectTrigger>
                          <SelectContent>
                            {dados.unidades
                              .filter((u) => u.id !== "dpe")
                              .map((u) => (
                                <SelectItem key={u.id} value={u.id}>
                                  {u.sigla} · {u.nome}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </CampoForm>
                  <CampoForm id="municipio" rotulo="Município" erro={formState.errors.municipio?.message} ajuda={v.municipio ? undefined : "Preenchido a partir da unidade beneficiada; você pode ajustar."}>
                    <Input
                      id="municipio"
                      {...register("municipio")}
                      placeholder={dados.unidades.find((u) => u.id === v.unidadeBeneficiadaId)?.municipio}
                      aria-invalid={Boolean(formState.errors.municipio)}
                    />
                  </CampoForm>
                  <CampoForm id="imovel" rotulo="Imóvel ou endereço" erro={formState.errors.imovel?.message}>
                    <Input id="imovel" {...register("imovel")} placeholder="Ex.: Quartel sede · Rua Exemplo, 100" aria-invalid={Boolean(formState.errors.imovel)} />
                  </CampoForm>
                </div>
                {duplicidades.length && !duplicidadeDescartada ? (
                  <Aviso tom="alerta" titulo="Já existe solicitação parecida (RF-024)" icone={CopyCheck}>
                    <ul className="mt-1 space-y-1">
                      {duplicidades.slice(0, 3).map((p) => (
                        <li key={p.id}>
                          <span className="font-mono text-xs font-semibold">{p.numero ?? p.protocolo}</span> · “{p.titulo}”{" "}
                          <Link href={demandante ? `/solicitacoes/${p.id}` : `/processos/${p.id}`} className="font-semibold text-royal-600 underline underline-offset-4" target="_blank">
                            Ver
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={() => {
                        setDuplicidadeDescartada(true)
                        salvar(getValues(), passo, true)
                      }}
                    >
                      Não é a mesma demanda
                    </Button>
                  </Aviso>
                ) : null}
              </>
            ) : null}

            {passo === 3 ? (
              <div className="grid gap-4">
                <CampoForm id="titulo" rotulo="Título ou descrição resumida" erro={formState.errors.titulo?.message} ajuda={`${(v.titulo ?? "").length} de 120 caracteres`}>
                  <Input id="titulo" maxLength={120} {...register("titulo")} aria-invalid={Boolean(formState.errors.titulo)} placeholder="Ex.: Infiltração no alojamento masculino" />
                </CampoForm>
                <CampoForm id="descricao" rotulo="Descrição" erro={formState.errors.descricao?.message} ajuda={`${(v.descricao ?? "").length} de 2.000 caracteres`}>
                  <Textarea id="descricao" rows={5} maxLength={2000} {...register("descricao")} aria-invalid={Boolean(formState.errors.descricao)} />
                </CampoForm>
                <CampoForm id="justificativa" rotulo="Justificativa" erro={formState.errors.justificativa?.message}>
                  <Textarea id="justificativa" rows={3} {...register("justificativa")} aria-invalid={Boolean(formState.errors.justificativa)} />
                </CampoForm>
                <CampoForm id="origem" rotulo="Origem da demanda" erro={formState.errors.origem?.message}>
                  <Controller
                    control={control}
                    name="origem"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id="origem" className="w-full">
                          <SelectValue placeholder="Selecione a origem" />
                        </SelectTrigger>
                        <SelectContent>
                          {ORIGENS.map((o) => (
                            <SelectItem key={o} value={o}>
                              {o}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </CampoForm>
              </div>
            ) : null}

            {passo === 4 ? (
              <>
                <Aviso tom="info" titulo="Urgência não é prioridade">
                  Você informa a urgência. A prioridade é proposta pela DPE e homologada pelo CPOF (D05).
                </Aviso>
                <fieldset className="space-y-2">
                  <legend id="urgencia" className="mb-2 text-sm font-medium text-grafite-800">
                    Urgência informada <span className="font-normal text-grafite-600">(obrigatório)</span>
                  </legend>
                  <Controller
                    control={control}
                    name="urgencia"
                    render={({ field }) => (
                      <RadioGroup value={field.value ?? ""} onValueChange={field.onChange} className="grid gap-2.5 sm:grid-cols-2">
                        {URGENCIAS.map((u) => (
                          <Label
                            key={u.valor}
                            htmlFor={`urg-${u.valor}`}
                            className={cn(
                              "flex cursor-pointer items-start gap-3 rounded-xl border p-3 font-normal",
                              field.value === u.valor ? "border-royal-600 bg-celeste-200/40 ring-1 ring-royal-600" : "border-prata-300",
                            )}
                          >
                            <RadioGroupItem value={u.valor} id={`urg-${u.valor}`} className="mt-1" />
                            <span>
                              <span className="block font-semibold text-marinho-900">{u.rotulo}</span>
                              <span className="block text-xs text-grafite-600">{u.texto}</span>
                            </span>
                          </Label>
                        ))}
                      </RadioGroup>
                    )}
                  />
                  <Erro id="urgencia" mensagem={formState.errors.urgencia?.message} />
                </fieldset>
                <div className="space-y-4 rounded-xl bg-prata-100/70 p-4">
                  <div className="flex items-center gap-3">
                    <Controller
                      control={control}
                      name="temPrazo"
                      render={({ field }) => <Switch id="temPrazo" checked={field.value} onCheckedChange={field.onChange} />}
                    />
                    <Label htmlFor="temPrazo" className="font-normal">
                      Existe prazo imposto (judicial, contratual, orçamentário ou de autoridade superior)?
                    </Label>
                  </div>
                  {v.temPrazo ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <CampoForm id="naturezaPrazo" rotulo="Natureza do prazo" erro={formState.errors.naturezaPrazo?.message}>
                        <Controller
                          control={control}
                          name="naturezaPrazo"
                          render={({ field }) => (
                            <Select value={field.value ?? ""} onValueChange={field.onChange}>
                              <SelectTrigger id="naturezaPrazo" className="w-full bg-white">
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                              <SelectContent>
                                {(Object.keys(NATUREZAS_PRAZO) as NaturezaPrazo[]).map((n) => (
                                  <SelectItem key={n} value={n}>
                                    {NATUREZAS_PRAZO[n]}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        />
                      </CampoForm>
                      <CampoForm id="dataPrazo" rotulo="Data do prazo" erro={formState.errors.dataPrazo?.message} ajuda="Digite no formato dd/mm/aaaa ou use o calendário.">
                        <Input id="dataPrazo" type="date" min={HOJE} className="bg-white" {...register("dataPrazo")} aria-invalid={Boolean(formState.errors.dataPrazo)} />
                      </CampoForm>
                      <div className="sm:col-span-2">
                        <CampoForm id="fundamentoPrazo" rotulo="Documento de fundamento (número SEI ou referência)" obrigatorio={false}>
                          <Input id="fundamentoPrazo" className="bg-white" {...register("fundamentoPrazo")} placeholder="Ex.: Ofício 9999.000000/2026-00" />
                        </CampoForm>
                      </div>
                    </div>
                  ) : null}
                </div>
              </>
            ) : null}

            {passo === 5 ? (
              <div className="space-y-4">
                <p className="text-sm text-grafite-600">
                  Documentos mínimos para “{v.tipo ? TIPOS_DEMANDA[v.tipo as TipoDemanda] : "—"}” (08 V-22). Enquanto for rascunho, o nome mostra “{MARCA_PROTOCOLO_PENDENTE}”.
                </p>
                {minimos.map((m) => {
                  const enviados = docsRascunho.filter((d) => d.tipo === m.tipo)
                  const temErro = erros.some((e) => e.campo === `doc-${m.tipo}`)
                  return (
                    <section key={m.tipo} id={`doc-${m.tipo}`} tabIndex={-1} className={cn("space-y-3 rounded-xl border p-4", temErro ? "border-vermelho-700" : "border-prata-300")}>
                      <h3 className="flex flex-wrap items-center gap-2 font-semibold text-marinho-900">
                        {enviados.length ? <CircleCheck className="size-4.5 text-verde-700" aria-hidden /> : <FileText className="size-4.5 text-grafite-600" aria-hidden />}
                        {m.tipo}
                        <span className={cn("rounded px-1.5 py-0.5 text-xs font-semibold", m.obrigatorio ? "bg-ouro-100 text-ouro-700" : "bg-prata-100 text-grafite-600")}>
                          {m.obrigatorio ? "Obrigatório" : "Opcional"}
                        </span>
                      </h3>
                      {enviados.length ? (
                        <ul className="space-y-2">
                          {enviados.map((d) => (
                            <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-prata-100/70 p-2.5">
                              <span className="min-w-0">
                                <span className="block font-mono text-xs break-all text-marinho-900">Nome no sistema: {d.nomePadrao}</span>
                                <span className="block text-xs text-grafite-600">
                                  Nome original: {d.nomeOriginal} · {formatarTamanho(d.tamanhoMb)} · {d.verificacao === "liberado" ? "liberado" : d.verificacao === "quarentena" ? "em quarentena" : "em verificação"}
                                </span>
                              </span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  atualizar((x) => ({ ...x, documentos: x.documentos.map((y) => (y.id === d.id ? { ...y, situacao: "rejeitada" } : y)) }))
                                  registrarAuditoria("documento.inativar", d.nomePadrao, "Removido do rascunho pelo autor (exclusão lógica)")
                                }}
                              >
                                <Trash2 aria-hidden /> Remover<span className="sr-only"> {d.nomeOriginal}</span>
                              </Button>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {temErro ? <p className="text-sm font-medium text-vermelho-700">Envie este documento obrigatório para continuar.</p> : null}
                      {rascunhoId ? (
                        <EnvioArquivos processoId={rascunhoId} identificador={MARCA_PROTOCOLO_PENDENTE} nivelProcesso={1} tipoFixo={m.tipo} simples />
                      ) : (
                        <p className="text-sm text-grafite-600">Escolha o tipo e o título antes de anexar documentos.</p>
                      )}
                    </section>
                  )
                })}
              </div>
            ) : null}

            {passo === 6 ? (
              <div className="space-y-4">
                {[
                  { n: 1, titulo: "Tipo", linhas: [v.tipo ? TIPOS_DEMANDA[v.tipo as TipoDemanda] : "—", v.riscoImediato ? `Risco imediato: ${v.riscoImediato === "sim" ? "sim" : "não"}` : null, v.numeroContrato ? `Contrato ${v.numeroContrato}` : null] },
                  {
                    n: 2,
                    titulo: "Unidade e local",
                    linhas: [
                      `Demandante: ${dados.unidades.find((u) => u.id === v.unidadeDemandanteId)?.sigla ?? "—"}`,
                      `Beneficiada: ${dados.unidades.find((u) => u.id === v.unidadeBeneficiadaId)?.sigla ?? "—"} · ${v.municipio || "—"}`,
                      v.imovel || null,
                    ],
                  },
                  { n: 3, titulo: "Descrição", linhas: [v.titulo || "—", v.descricao ? `${v.descricao.slice(0, 160)}${v.descricao.length > 160 ? "…" : ""}` : null, v.origem || null] },
                  {
                    n: 4,
                    titulo: "Urgência e prazos",
                    linhas: [
                      `Urgência informada: ${URGENCIAS.find((u) => u.valor === v.urgencia)?.rotulo.toLowerCase() ?? "—"}`,
                      v.temPrazo && v.naturezaPrazo ? `${NATUREZAS_PRAZO[v.naturezaPrazo as NaturezaPrazo]} em ${formatarData(v.dataPrazo)}` : "Sem prazo imposto",
                    ],
                  },
                  { n: 5, titulo: "Documentos", linhas: [docsRascunho.length ? `${docsRascunho.length} arquivo(s): ${docsRascunho.map((d) => d.tipo).join(", ")}` : "Nenhum arquivo"] },
                ].map((s) => (
                  <section key={s.n} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-prata-300 p-4">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-marinho-900">
                        {s.n}. {s.titulo}
                      </h3>
                      {s.linhas.filter(Boolean).map((l) => (
                        <p key={l as string} className="text-sm text-grafite-800">
                          {l}
                        </p>
                      ))}
                    </div>
                    <Button type="button" variant="link" size="sm" onClick={() => irPara(s.n)}>
                      Editar<span className="sr-only"> {s.titulo}</span>
                    </Button>
                  </section>
                ))}
                <div className="grid gap-4 rounded-xl bg-prata-100/70 p-4 sm:grid-cols-2">
                  <CampoForm id="telefone" rotulo="Telefone funcional para contato" erro={formState.errors.telefone?.message}>
                    <Input id="telefone" inputMode="tel" className="bg-white" {...register("telefone")} aria-invalid={Boolean(formState.errors.telefone)} />
                  </CampoForm>
                  <CampoForm id="contato-email" rotulo="E-mail do demandante" obrigatorio={false} ajuda="Vem do seu cadastro.">
                    <Input id="contato-email" value={usuario.email} readOnly className="bg-white" />
                  </CampoForm>
                  <div className="sm:col-span-2">
                    <CampoForm id="observacaoContato" rotulo="Observação para contato" obrigatorio={false}>
                      <Input id="observacaoContato" className="bg-white" {...register("observacaoContato")} placeholder="Ex.: ligar no período da tarde" />
                    </CampoForm>
                  </div>
                </div>
                <p className="rounded-md bg-celeste-200/40 p-3 text-sm text-marinho-900">
                  Ao enviar, você recebe um protocolo. O número DPE só é gerado se a triagem aceitar a solicitação (D04).
                </p>
              </div>
            ) : null}
          </Entrada>

          <div className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-between gap-2 border-t border-prata-300 bg-white px-4 md:static md:h-auto md:border-0 md:border-t md:border-prata-100 md:bg-transparent md:px-0 md:pt-4">
            <Button type="button" variant="outline" onClick={() => irPara(Math.max(1, passo - 1))} disabled={passo === 1}>
              <ArrowLeft aria-hidden /> Voltar
            </Button>
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" className="hidden sm:inline-flex" onClick={() => salvar(getValues())} disabled={offline}>
                Salvar rascunho
              </Button>
              {passo < 6 ? (
                <Button type="submit">
                  Continuar <ArrowRight aria-hidden />
                </Button>
              ) : (
                <Button type="submit" disabled={offline} aria-describedby={offline ? "motivo-offline" : undefined}>
                  <Send aria-hidden /> Enviar solicitação
                </Button>
              )}
            </div>
          </div>
          {offline ? (
            <p id="motivo-offline" className="text-sm text-ouro-700">
              Sem conexão: o envio fica desabilitado até a conexão voltar.
            </p>
          ) : null}
        </form>

        <aside className="space-y-4" aria-label="Ajuda do passo">
          <div className="elev-1 rounded-xl bg-white p-4">
            <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-marinho-900">
              <Lightbulb className="size-4 text-ouro-700" aria-hidden /> Ajuda
            </h2>
            <p className="text-sm text-grafite-800">{AJUDA[passo].texto}</p>
            {AJUDA[passo].exemplo ? (
              <p className="mt-2 rounded-md bg-prata-100 p-2.5 text-sm text-grafite-600">
                <span className="font-semibold text-grafite-800">Exemplo: </span>
                {AJUDA[passo].exemplo}
              </p>
            ) : null}
          </div>
          {rascunhoId ? (
            <div className="rounded-xl border border-dashed border-prata-300 p-4">
              <p className="text-sm text-grafite-600">Rascunho sem protocolo nem número DPE (D04).</p>
              <Button type="button" variant="ghost" size="sm" className="mt-2 text-vermelho-700" onClick={() => setDescartar(true)}>
                <Trash2 aria-hidden /> Descartar rascunho
              </Button>
            </div>
          ) : null}
        </aside>
      </div>

      <Dialog open={confirmar} onOpenChange={setConfirmar}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Enviar a solicitação para a triagem?</DialogTitle>
            <DialogDescription>
              Você recebe um protocolo agora. Depois do envio, só é possível complementar se a DPE devolver a solicitação.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmar(false)}>
              Revisar mais
            </Button>
            <Button onClick={enviar} disabled={offline}>
              <Send aria-hidden /> Enviar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={descartar} onOpenChange={setDescartar}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Descartar o rascunho?</DialogTitle>
            <DialogDescription>O rascunho deixa de aparecer para você. O registro é inativado (exclusão lógica), sem apagar o histórico.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDescartar(false)}>
              Manter rascunho
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                const id = idRef.current
                enviadoRef.current = true
                if (timer.current) window.clearTimeout(timer.current)
                if (id) {
                  atualizar((d) => ({
                    ...d,
                    processos: d.processos.map((p) => (p.id === id ? ({ ...p, resultado: "RASCUNHO_DESCARTADO", motivoEstado: "Rascunho descartado pelo autor" } as ProcessoEstendido) : p)),
                  }))
                  registrarAuditoria("solicitacao.rascunho_descartar", "Rascunho", "Rascunho inativado pelo autor (exclusão lógica)")
                }
                toast.success("Rascunho descartado")
                router.push(demandante ? "/solicitacoes" : "/inicio")
              }}
            >
              Descartar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Confirmacao({ protocolo, id, demandante }: { protocolo: string; id: string; demandante: boolean }) {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Entrada className="elev-2 space-y-5 rounded-2xl bg-white p-6 text-center md:p-8" role="status">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-verde-100 text-verde-700">
          <CircleCheck className="size-7" aria-hidden />
        </span>
        <div>
          <h1 className="text-xl font-semibold text-grafite-800">Solicitação enviada</h1>
          <p className="mt-1 text-sm text-grafite-600">Guarde o protocolo para acompanhar o andamento.</p>
        </div>
        <p className="font-mono text-2xl font-semibold tracking-tight text-marinho-900">{protocolo}</p>
        <div className="flex justify-center">
          <BadgeEstado estado="enviado" />
        </div>
        <ol className="mx-auto max-w-md space-y-2 text-left text-sm text-grafite-800">
          <li className="flex gap-2">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-prata-100 text-xs font-semibold">1</span>O auxiliar administrativo confere o cadastro e os documentos.
          </li>
          <li className="flex gap-2">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-prata-100 text-xs font-semibold">2</span>Um técnico da DPE confirma a competência e propõe a prioridade.
          </li>
          <li className="flex gap-2">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-prata-100 text-xs font-semibold">3</span>A Chefia aceita e o processo recebe o número DPE. Se faltar algo, a solicitação volta para você complementar.
          </li>
        </ol>
        <div className="flex flex-wrap justify-center gap-2">
          {demandante ? (
            <Button asChild>
              <Link href="/solicitacoes">Acompanhar em Minhas solicitações</Link>
            </Button>
          ) : (
            <Button asChild>
              <Link href="/triagem">Ver na fila de triagem</Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href={demandante ? `/solicitacoes/${id}` : `/processos/${id}`}>Ver a solicitação</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/solicitacoes/nova">Abrir outra solicitação</Link>
          </Button>
        </div>
      </Entrada>
    </div>
  )
}
