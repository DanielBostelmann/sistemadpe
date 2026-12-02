"use client"

import { useId, useMemo, useState } from "react"
import {
  Briefcase,
  CircleCheck,
  Download,
  Eye,
  FileText,
  FileUp,
  Hammer,
  Info,
  Lock,
  MessageSquare,
  MessageSquareReply,
  Paperclip,
  ScanSearch,
  Send,
  ShieldAlert,
  TriangleAlert,
} from "lucide-react"
import { toast } from "sonner"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Aviso, Bloco, CabecalhoPagina, EstadoVazio, Prazo } from "@/components/dpe/comuns"
import { cn } from "@/lib/utils"
import { HOJE, diasCorridosEntre, formatarData } from "@/lib/dominio/regras"
import type { Comunicacao, Contrato, Documento } from "@/lib/dominio/tipos"
import { agoraIso, novoId, useArmazem, useConsultas } from "@/lib/estado/armazem"
import { BadgeCriticidade, BadgeFaseNc, BadgeVencida } from "./badges-contrato"
import { contratosVisiveis, empresaDoUsuario, faseNc, ncComContratada, ncVencida, ncsDoServidor, terminoPrevisto, type NcCompleta } from "./modelo"
import { avisarUsuario } from "./operacoes-nc"
import { DadosContrato, SeloVigencia } from "./partes-contrato"

/** Antecedência do aviso de fim do acesso externo (07, tela 10 [REC]). */
const AVISO_FIM_ACESSO_DIAS = 30

type ComunicacaoPortal = Comunicacao & { mensagem?: string }

/** Portal da contratada (07, tela 10; D41, D42). Nunca mostra aprovar, atestar ou encerrar. Não mostra medições (08, 04 VAL-41). */
export function PortalContratada() {
  const { dados, usuario, sessao } = useArmazem()
  const { usuarioPorId, rotuloProcesso, processoPorId } = useConsultas()
  const contratos = useMemo(() => contratosVisiveis(dados, usuario, "CTD"), [dados, usuario])
  const [selecionadoId, setSelecionadoId] = useState<string>()
  const contrato = contratos.find((c) => c.id === selecionadoId) ?? contratos[0]
  const empresa = empresaDoUsuario(usuario)
  const externo = usuario.externo

  if (sessao.perfil !== "CTD" || !externo) {
    return <EstadoVazio icone={ShieldAlert} titulo="Conteúdo não encontrado ou sem acesso para o seu perfil" />
  }

  const idsProc = new Set(contratos.map((c) => c.processoId))
  const ncs = ncsDoServidor(dados)
    .filter((n) => n.contratoId && contratos.some((c) => c.id === n.contratoId))
    .filter((n) => faseNc(n, dados) !== "aberta")
  const paraResponder = ncs.filter((n) => ncComContratada(faseNc(n, dados))).sort((a, b) => (a.prazo < b.prazo ? -1 : 1))
  const comunicacoes = (dados.comunicacoes as ComunicacaoPortal[]).filter(
    (c) =>
      idsProc.has(c.processoId) &&
      (usuarioPorId(c.remetenteId)?.perfis.includes("CTD") || (empresa && c.destinatario.toLowerCase().includes(empresa.toLowerCase()))),
  )
  const pendenciasComunicacao = comunicacoes.filter((c) => c.situacao === "pendente" && empresa && c.destinatario.toLowerCase().includes(empresa.toLowerCase()))
  const diasAcesso = diasCorridosEntre(HOJE, externo.validade)
  const patrocinador = usuarioPorId(externo.patrocinadorId)

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        faixa
        titulo="Portal da contratada"
        descricao={`${externo.organizacao} · acompanhe seus contratos e responda à Administração. Atos formais continuam no SEI.`}
      />

      <Aviso
        tom={diasAcesso <= AVISO_FIM_ACESSO_DIAS ? "alerta" : "info"}
        icone={Info}
        titulo={diasAcesso <= AVISO_FIM_ACESSO_DIAS ? `Seu acesso termina em ${formatarData(externo.validade)}` : `Seu acesso vale até ${formatarData(externo.validade)}`}
      >
        Patrocinador do acesso na DPE: {patrocinador ? `${patrocinador.posto} ${patrocinador.nome} (${patrocinador.funcao})` : "—"}.
        {diasAcesso <= AVISO_FIM_ACESSO_DIAS ? " Fale com o patrocinador para renovar." : ""} Visualizações e downloads de documentos são
        registrados (D42).
      </Aviso>

      {contratos.length === 0 ? (
        <EstadoVazio icone={Briefcase} titulo="Nenhum contrato compartilhado com a sua empresa" descricao="Quando a DPE liberar o acesso a um contrato, ele aparece aqui." />
      ) : (
        <>
          <section aria-labelledby="meus-contratos">
            <h2 id="meus-contratos" className="mb-3 text-lg font-semibold text-marinho-900">
              Meus contratos
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              {contratos.map((c) => {
                const abertas = ncs.filter((n) => n.contratoId === c.id && ncComContratada(faseNc(n, dados))).length
                const ativo = c.id === contrato?.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => setSelecionadoId(c.id)}
                    className={cn(
                      "card-interativo elev-1 rounded-xl bg-white p-4 text-left ring-2",
                      ativo ? "ring-royal-600" : "ring-transparent",
                    )}
                  >
                    <p className="text-sm font-semibold text-royal-600 tabular">{c.numero}</p>
                    <p className="font-semibold text-marinho-900">{c.objeto}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-grafite-600">
                      Vigência até {formatarData(c.vigenciaFim)} <SeloVigencia contrato={c} />
                    </p>
                    <p className={cn("mt-2 inline-flex items-center gap-1 text-sm", abertas ? "font-semibold text-ouro-700" : "text-grafite-600")}>
                      <TriangleAlert className="size-4" aria-hidden /> {abertas} NC (não conformidade) para responder
                    </p>
                  </button>
                )
              })}
            </div>
          </section>

          {contrato ? (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <div className="lg:order-2">
                <Bloco titulo="O que precisa de você" descricao="Pendências e NC ordenadas por prazo" icone={MessageSquareReply}>
                  {paraResponder.length === 0 && pendenciasComunicacao.length === 0 ? (
                    <EstadoVazio icone={CircleCheck} titulo="Nenhuma pendência aberta para a sua empresa" />
                  ) : (
                    <ul className="space-y-3">
                      {paraResponder.map((nc) => (
                        <li key={nc.id} className={cn("rounded-lg border-l-4 bg-prata-100/60 p-3", ncVencida(nc) ? "border-vermelho-700" : "border-ouro-700")}>
                          <div className="flex flex-wrap items-center gap-2">
                            <BadgeCriticidade criticidade={nc.criticidade} />
                            {ncVencida(nc) ? <BadgeVencida texto="Prazo vencido" /> : null}
                          </div>
                          <p className="mt-1 font-semibold text-grafite-800">NC · {nc.titulo}</p>
                          <p className="text-sm">
                            Prazo de correção: <Prazo data={nc.prazo} />
                          </p>
                          <p className="text-xs text-grafite-600">{dados.contratos.find((c) => c.id === nc.contratoId)?.numero}</p>
                          <div className="mt-2">
                            <DialogoResponderNc nc={nc} />
                          </div>
                        </li>
                      ))}
                      {pendenciasComunicacao.map((c) => (
                        <li key={c.id} className="rounded-lg border-l-4 border-royal-600 bg-prata-100/60 p-3">
                          <p className="font-semibold text-grafite-800">{c.assunto}</p>
                          {c.prazo ? <Prazo data={c.prazo} /> : null}
                        </li>
                      ))}
                    </ul>
                  )}
                </Bloco>
              </div>

              <div className="space-y-6 lg:order-1">
                <Bloco titulo={`Contrato ${contrato.numero}`} descricao="Dados do contrato (somente leitura)" icone={Briefcase}>
                  <DadosContrato contrato={contrato} mostrarDesignacoes={false} />
                  <p className="mt-4 text-xs text-grafite-600">
                    Processo {rotuloProcesso(processoPorId(contrato.processoId))}. Alterações de valor ou prazo só ocorrem por instrumento formal no SEI.
                  </p>
                </Bloco>

                <Tabs defaultValue="ncs" className="gap-4">
                  <TabsList className="h-auto flex-wrap justify-start">
                    <TabsTrigger value="ncs">Não conformidades</TabsTrigger>
                    <TabsTrigger value="documentos">Documentos</TabsTrigger>
                    <TabsTrigger value="comunicacao">Comunicação</TabsTrigger>
                    <TabsTrigger value="os">Ordem de serviço</TabsTrigger>
                  </TabsList>
                  <TabsContent value="ncs">
                    <AbaNcsPortal ncs={ncs.filter((n) => n.contratoId === contrato.id)} />
                  </TabsContent>
                  <TabsContent value="documentos">
                    <AbaDocumentosPortal contrato={contrato} />
                  </TabsContent>
                  <TabsContent value="comunicacao">
                    <AbaComunicacaoPortal contrato={contrato} comunicacoes={comunicacoes.filter((c) => c.processoId === contrato.processoId)} />
                  </TabsContent>
                  <TabsContent value="os">
                    <Bloco titulo="Ordem de serviço" icone={Hammer}>
                      <dl className="grid gap-3 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="text-xs text-grafite-600">Data da OS</dt>
                          <dd className="text-grafite-800 tabular">{formatarData(contrato.dataOS)}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-grafite-600">Prazo de execução</dt>
                          <dd className="text-grafite-800 tabular">{contrato.prazoExecucaoDias} dias</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-grafite-600">Término previsto</dt>
                          <dd>
                            <Prazo data={terminoPrevisto(contrato)} />
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-grafite-600">Fiscalização</dt>
                          <dd className="text-grafite-800">A cada {contrato.periodicidadeFiscalizacaoDias} dias</dd>
                        </div>
                      </dl>
                      <p className="mt-4 text-xs text-grafite-600">O documento formal da OS fica no SEI (D02).</p>
                    </Bloco>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}

function AbaNcsPortal({ ncs }: { ncs: NcCompleta[] }) {
  const { dados } = useArmazem()
  if (ncs.length === 0) return <EstadoVazio icone={CircleCheck} titulo="Nenhuma NC (não conformidade) neste contrato" />
  return (
    <ul className="space-y-3">
      {ncs.map((nc) => {
        const fase = faseNc(nc, dados)
        return (
          <li key={nc.id} className="elev-1 rounded-xl bg-white p-4">
            <div className="flex flex-wrap items-center gap-2">
              <BadgeCriticidade criticidade={nc.criticidade} />
              <BadgeFaseNc fase={fase} />
              {ncVencida(nc) ? <BadgeVencida /> : null}
            </div>
            <h3 className="mt-2 font-semibold text-marinho-900">{nc.titulo}</h3>
            <p className="text-sm text-grafite-600">{nc.descricao}</p>
            <p className="mt-1 text-sm">
              Prazo de correção: <Prazo data={nc.prazo} />
            </p>
            {nc.resposta ? (
              <p className="mt-2 rounded-lg bg-prata-100 p-2 text-sm text-grafite-800">
                <strong>Sua resposta:</strong> {nc.resposta}
              </p>
            ) : null}
            {nc.ciclos?.some((c) => c.acao === "devolvida") ? (
              <p className="mt-2 text-sm text-grafite-800">
                <strong>Devolução da fiscalização:</strong> {nc.ciclos.find((c) => c.acao === "devolvida")?.detalhe}
              </p>
            ) : null}
            {ncComContratada(fase) ? (
              <div className="mt-3">
                <DialogoResponderNc nc={nc} />
              </div>
            ) : fase === "respondida" || fase === "em_verificacao" ? (
              <p className="mt-3 text-xs text-grafite-600">O fiscal está verificando a correção. Só a DPE encerra a NC.</p>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}

/** Responder NC (07, tela 10): resposta e evidências. Encerramento é da DPE (D41, CT-AUT-25). */
function DialogoResponderNc({ nc }: { nc: NcCompleta }) {
  const { dados, usuario, atualizar, registrarAuditoria, registrarEvento } = useArmazem()
  const [aberto, setAberto] = useState(false)
  const [resposta, setResposta] = useState("")
  const [arquivos, setArquivos] = useState<{ nome: string; progresso: number }[]>([])
  const id = useId()
  const contrato = dados.contratos.find((c) => c.id === nc.contratoId)
  const enviando = arquivos.some((a) => a.progresso < 100)
  const valido = resposta.trim().length >= 10 && !enviando

  function anexar() {
    const nome = `foto_correcao_${String(arquivos.length + 1).padStart(2, "0")}.jpg`
    setArquivos((l) => [...l, { nome, progresso: 0 }])
    let p = 0
    const t = setInterval(() => {
      p += 25
      setArquivos((l) => l.map((a) => (a.nome === nome ? { ...a, progresso: Math.min(100, p) } : a)))
      if (p >= 100) clearInterval(t)
    }, 250)
  }

  return (
    <Dialog
      open={aberto}
      onOpenChange={(a) => {
        setAberto(a)
        if (!a) {
          setResposta("")
          setArquivos([])
        }
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm">
          <MessageSquareReply aria-hidden /> Responder NC<span className="sr-only">: {nc.titulo}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Responder NC · {nc.titulo}</DialogTitle>
          <DialogDescription>
            Prazo de correção: {formatarData(nc.prazo)}. Envie a resposta e as evidências da correção.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-1 rounded-lg bg-prata-100 p-3 text-sm">
          <p className="flex items-center gap-2">
            <BadgeCriticidade criticidade={nc.criticidade} />
          </p>
          <p className="text-grafite-800">
            <strong>Descrição da DPE:</strong> {nc.descricao}
          </p>
          <p className="text-grafite-600">Evidência da fiscalização: {nc.evidencia ?? "foto no relatório de fiscalização"} (visualização registrada)</p>
        </div>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!valido) return
            const evidencias = arquivos.map((a) => a.nome)
            atualizar((d) => ({
              ...d,
              naoConformidades: d.naoConformidades.map((x) =>
                x.id === nc.id
                  ? ({
                      ...(x as NcCompleta),
                      situacao: "respondida",
                      resposta: resposta.trim(),
                      evidenciasResposta: evidencias,
                      ciclos: [
                        { data: agoraIso(), autorId: usuario.id, acao: "respondida", detalhe: `Resposta pelo portal · ${evidencias.length} evidência(s)` },
                        ...((x as NcCompleta).ciclos ?? []),
                      ],
                    } satisfies NcCompleta)
                  : x,
              ),
              notificacoes: [...avisarUsuario(d, contrato?.fiscalId, "Contratada respondeu à não conformidade", nc.processoId, nc.criticidade === "critica"), ...d.notificacoes],
            }))
            registrarAuditoria("nc.responder", nc.titulo, `Resposta da contratada pelo portal · ${evidencias.length} evidência(s)`)
            registrarEvento(nc.processoId, {
              tipo: "comunicacao",
              titulo: "Contratada respondeu à não conformidade",
              detalhe: `${nc.titulo} · aguardando verificação do fiscal`,
            })
            toast.success("Resposta enviada", { description: "O fiscal vai verificar a correção." })
            setAberto(false)
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-resp`}>Sua resposta e plano de correção (obrigatório)</Label>
            <Textarea id={`${id}-resp`} value={resposta} onChange={(e) => setResposta(e.target.value)} className="min-h-28" aria-describedby={`${id}-ajuda`} />
            <p id={`${id}-ajuda`} className="text-xs text-grafite-600">
              Mínimo de 10 caracteres.
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-grafite-800">Evidências da correção</p>
            <Button type="button" variant="outline" onClick={anexar}>
              <Paperclip aria-hidden /> Escolher arquivo (simulado)
            </Button>
            <ul className="space-y-2" aria-live="polite">
              {arquivos.map((a) => (
                <li key={a.nome} className="space-y-1 text-sm">
                  <span className="flex justify-between">
                    <span className="text-grafite-800">{a.nome}</span>
                    <span className={cn("inline-flex items-center gap-1 font-semibold", a.progresso >= 100 ? "text-verde-700" : "text-royal-600")}>
                      {a.progresso >= 100 ? <CircleCheck className="size-3.5" aria-hidden /> : null}
                      {a.progresso >= 100 ? "Enviado" : `Enviando ${a.progresso}%`}
                    </span>
                  </span>
                  <Progress
                    value={a.progresso}
                    aria-label={`Envio de ${a.nome}`}
                    className={cn("h-2 bg-prata-100", a.progresso >= 100 && "[&_[data-slot=progress-indicator]]:bg-verde-700")}
                  />
                </li>
              ))}
            </ul>
          </div>
          <p className="rounded-md bg-prata-100 p-3 text-sm text-grafite-800">
            Depois do envio, o fiscal verifica a correção. <strong>Só a DPE encerra a NC.</strong>
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!valido}>
              <Send aria-hidden /> Enviar resposta
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const TIPOS_DOC_CONTRATADA = ["ART de execução", "Diário de obra", "Ensaio tecnológico", "Certificado de material", "Documento de segurança do trabalho", "Outro"]

function SeloVerificacao({ verificacao }: { verificacao: Documento["verificacao"] }) {
  const mapa = {
    em_verificacao: { texto: "Em verificação antivírus", icone: ScanSearch, classe: "bg-celeste-200 text-marinho-900" },
    liberado: { texto: "Liberado", icone: CircleCheck, classe: "bg-verde-100 text-verde-700" },
    quarentena: { texto: "Em quarentena", icone: ShieldAlert, classe: "bg-vermelho-100 text-vermelho-700" },
  }[verificacao]
  const Icone = mapa.icone
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold", mapa.classe)}>
      <Icone className="size-3.5" aria-hidden /> {mapa.texto}
    </span>
  )
}

function AbaDocumentosPortal({ contrato }: { contrato: Contrato }) {
  const { dados, usuario, atualizar, registrarAuditoria, registrarEvento } = useArmazem()
  const [aberto, setAberto] = useState(false)
  const [tipo, setTipo] = useState(TIPOS_DOC_CONTRATADA[0])
  const [arquivo, setArquivo] = useState<{ nome: string; tamanhoMb: number }>()
  const id = useId()
  const docs = dados.documentos.filter((d) => d.processoId === contrato.processoId)
  const enviados = docs.filter((d) => d.autorId === usuario.id)
  const daDpe = docs.filter((d) => d.autorId !== usuario.id)
  const processo = dados.processos.find((p) => p.id === contrato.processoId)

  function enviar() {
    if (!arquivo) return
    const docId = novoId("d")
    const sigla = tipo.split(" ")[0].toUpperCase().slice(0, 6)
    const novo: Documento = {
      id: docId,
      processoId: contrato.processoId,
      tipo,
      nomePadrao: `${sigla}_${processo?.numero ?? contrato.numero}_REV00_${HOJE}.pdf`,
      nomeOriginal: arquivo.nome,
      versao: 1,
      situacao: "em_analise",
      verificacao: "em_verificacao",
      tamanhoMb: arquivo.tamanhoMb,
      autorId: usuario.id,
      data: HOJE,
      nivel: 1,
    }
    atualizar((d) => ({ ...d, documentos: [novo, ...d.documentos] }))
    registrarAuditoria("documento.enviar", novo.nomePadrao, `Enviado pela contratada · ${tipo} · em verificação antivírus`)
    registrarEvento(contrato.processoId, { tipo: "documento", titulo: "Documento enviado pela contratada", detalhe: `${tipo} · ${arquivo.nome}` })
    // Simula a verificação antivírus em segundo plano (05, seção 3).
    setTimeout(() => {
      atualizar((d) => ({ ...d, documentos: d.documentos.map((x) => (x.id === docId ? { ...x, verificacao: "liberado" } : x)) }))
    }, 4000)
    toast.success("Documento enviado", { description: "A verificação antivírus roda em segundo plano." })
    setAberto(false)
    setArquivo(undefined)
  }

  return (
    <div className="space-y-6">
      <Bloco
        titulo="Documentos enviados pela empresa"
        icone={FileUp}
        acoes={
          <Dialog open={aberto} onOpenChange={setAberto}>
            <DialogTrigger asChild>
              <Button size="sm">
                <FileUp aria-hidden /> Enviar documento
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Enviar documento</DialogTitle>
                <DialogDescription>Contrato {contrato.numero}. Todo arquivo passa por verificação antivírus antes de ser liberado.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor={`${id}-tipo`}>Tipo de documento</Label>
                  <Select value={tipo} onValueChange={setTipo}>
                    <SelectTrigger id={`${id}-tipo`} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIPOS_DOC_CONTRATADA.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <p className="text-sm font-medium text-grafite-800">Arquivo (obrigatório)</p>
                  {arquivo ? (
                    <p className="flex items-center justify-between gap-2 rounded-lg bg-prata-100 px-3 py-2 text-sm text-grafite-800">
                      <span className="inline-flex items-center gap-1.5">
                        <Paperclip className="size-4" aria-hidden /> {arquivo.nome} · {arquivo.tamanhoMb.toLocaleString("pt-BR")} MB
                      </span>
                      <Button type="button" variant="ghost" size="sm" onClick={() => setArquivo(undefined)}>
                        Trocar
                      </Button>
                    </p>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setArquivo({ nome: `${tipo.toLowerCase().replaceAll(" ", "_")}_empresa.pdf`, tamanhoMb: 2.3 })}
                    >
                      <Paperclip aria-hidden /> Escolher arquivo (simulado)
                    </Button>
                  )}
                  <p className="text-xs text-grafite-600">Limite de 50 MB por documento (D17).</p>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setAberto(false)}>
                  Cancelar
                </Button>
                <Button type="button" disabled={!arquivo} onClick={enviar}>
                  <Send aria-hidden /> Enviar
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      >
        {enviados.length === 0 ? (
          <p className="text-sm text-grafite-600">Nenhum documento enviado pela empresa neste contrato.</p>
        ) : (
          <ul className="divide-y divide-prata-100">
            {enviados.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-grafite-800">{d.tipo}</span>
                  <span className="block truncate text-xs text-grafite-600">
                    {d.nomePadrao} · {formatarData(d.data)}
                  </span>
                </span>
                <SeloVerificacao verificacao={d.verificacao} />
              </li>
            ))}
          </ul>
        )}
      </Bloco>
      <Bloco titulo="Documentos compartilhados pela DPE" descricao="Visualização e download registrados (D42)" icone={FileText}>
        {daDpe.length === 0 ? (
          <p className="text-sm text-grafite-600">Nenhum documento compartilhado.</p>
        ) : (
          <ul className="divide-y divide-prata-100">
            {daDpe.map((d) => (
              <LinhaDocumentoExterno key={d.id} documento={d} />
            ))}
          </ul>
        )}
      </Bloco>
    </div>
  )
}

/** Linha de documento para externos: restrito sem liberação mostra cadeado e não tem download (D42, CA-T10-04). */
export function LinhaDocumentoExterno({ documento: d }: { documento: Documento }) {
  const { registrarAuditoria } = useArmazem()
  const restrito = d.nivel > 1
  const liberado = d.verificacao === "liberado"
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-2.5">
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-grafite-800">
          {restrito ? <Lock className="size-3.5 text-grafite-600" aria-hidden /> : <FileText className="size-3.5 text-marinho-700" aria-hidden />}
          {d.tipo} · versão {d.versao}
        </span>
        <span className="block truncate text-xs text-grafite-600">{d.nomePadrao}</span>
      </span>
      <span className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="ghost"
          disabled={!liberado}
          onClick={() => {
            registrarAuditoria("documento.visualizar", d.nomePadrao, "Visualização por usuário externo")
            toast.info("Visualização registrada", { description: "No protótipo, o documento não é aberto." })
          }}
        >
          <Eye aria-hidden /> Visualizar<span className="sr-only"> {d.tipo}</span>
        </Button>
        {restrito ? (
          <span className="inline-flex items-center gap-1 text-xs text-grafite-600">
            <Lock className="size-3.5" aria-hidden /> Download não liberado · depende de liberação pelo patrocinador
          </span>
        ) : (
          <Button
            size="sm"
            variant="outline"
            disabled={!liberado}
            onClick={() => {
              registrarAuditoria("documento.download", d.nomePadrao, "Download por usuário externo")
              toast.success("Download registrado (simulado)")
            }}
          >
            <Download aria-hidden /> Baixar<span className="sr-only"> {d.tipo}</span>
          </Button>
        )}
        {!liberado ? <SeloVerificacao verificacao={d.verificacao} /> : null}
      </span>
    </li>
  )
}

function AbaComunicacaoPortal({ contrato, comunicacoes }: { contrato: Contrato; comunicacoes: ComunicacaoPortal[] }) {
  const { usuario, atualizar, registrarAuditoria, registrarEvento } = useArmazem()
  const { usuarioPorId } = useConsultas()
  const [assunto, setAssunto] = useState("")
  const [mensagem, setMensagem] = useState("")
  const id = useId()
  const valido = assunto.trim().length >= 5 && mensagem.trim().length >= 10
  return (
    <Bloco titulo="Comunicação com a fiscalização" descricao="Mensagens do contrato. Atos formais continuam no SEI (D02)" icone={MessageSquare}>
      <ul className="mb-5 space-y-3">
        {comunicacoes.length === 0 ? <li className="text-sm text-grafite-600">Nenhuma mensagem ainda.</li> : null}
        {comunicacoes.map((c) => (
          <li key={c.id} className="rounded-lg bg-prata-100 p-3 text-sm">
            <p className="font-semibold text-grafite-800">{c.assunto}</p>
            {c.mensagem ? <p className="text-grafite-800">{c.mensagem}</p> : null}
            <p className="text-xs text-grafite-600">
              {usuarioPorId(c.remetenteId)?.nome} → {c.destinatario} · {formatarData(c.data)} ·{" "}
              {c.situacao === "pendente" ? "aguardando resposta" : c.situacao === "concluida" ? "concluída" : c.situacao}
            </p>
          </li>
        ))}
      </ul>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (!valido) return
          const nova: ComunicacaoPortal = {
            id: novoId("c"),
            processoId: contrato.processoId,
            assunto: assunto.trim(),
            mensagem: mensagem.trim(),
            remetenteId: usuario.id,
            destinatario: "Fiscalização do contrato",
            situacao: "pendente",
            formal: false,
            data: HOJE,
          }
          atualizar((d) => ({ ...d, comunicacoes: [nova, ...d.comunicacoes] }))
          registrarAuditoria("comunicacao.enviar", contrato.numero, `Mensagem da contratada: ${nova.assunto}`)
          registrarEvento(contrato.processoId, { tipo: "comunicacao", titulo: "Mensagem da contratada", detalhe: nova.assunto })
          toast.success("Mensagem enviada à fiscalização")
          setAssunto("")
          setMensagem("")
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-ass`}>Assunto</Label>
          <Input id={`${id}-ass`} value={assunto} onChange={(e) => setAssunto(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-msg`}>Mensagem</Label>
          <Textarea id={`${id}-msg`} value={mensagem} onChange={(e) => setMensagem(e.target.value)} />
        </div>
        <Button type="submit" disabled={!valido}>
          <Send aria-hidden /> Enviar mensagem
        </Button>
      </form>
    </Bloco>
  )
}
