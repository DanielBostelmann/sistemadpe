"use client"

import { useId, useMemo, useState, type ReactNode } from "react"
import {
  Ban,
  BellRing,
  CircleCheck,
  ClipboardPlus,
  FileImage,
  History,
  MessageSquareReply,
  Paperclip,
  PencilLine,
  RotateCcw,
  ScanSearch,
  Undo2,
} from "lucide-react"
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
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { Aviso, NomeUsuario, Prazo } from "@/components/dpe/comuns"
import { DialogoMotivo } from "@/components/dpe/dialogo-motivo"
import { cn } from "@/lib/utils"
import { HOJE, formatarData, formatarDataHora } from "@/lib/dominio/regras"
import type { Contrato, NaoConformidade } from "@/lib/dominio/tipos"
import { agoraIso, novoId, useArmazem, useConsultas } from "@/lib/estado/armazem"
import { BadgeCriticidade, BadgeEscalonada, BadgeFaseNc, BadgeVencida } from "./badges-contrato"
import { DialogoTexto } from "./dialogo-texto"
import { CRITICIDADES, faseNc, ncVencida, type NcCompleta } from "./modelo"
import { avisarContratada, permissoesNc, useOperacoesNc, type PermissaoNc } from "./operacoes-nc"

const ROTULO_ACAO: Record<string, string> = {
  aberta: "NC registrada",
  notificada: "Contratada notificada",
  respondida: "Resposta registrada",
  em_verificacao: "Verificação iniciada",
  encerrada: "NC encerrada",
  devolvida: "Resposta devolvida para correção",
  reaberta: "NC reaberta",
  cancelada: "NC cancelada",
  alterada: "Criticidade ou prazo alterado",
}

/** Card de NC para listas (NC, contrato). Abre o ciclo completo num painel lateral. */
export function CartaoNc({ nc, mostrarContrato = true }: { nc: NcCompleta; mostrarContrato?: boolean }) {
  const { dados } = useArmazem()
  const { contratoPorId, processoPorId, rotuloProcesso } = useConsultas()
  const fase = faseNc(nc, dados)
  const vencida = ncVencida(nc)
  const contrato = contratoPorId(nc.contratoId)
  const processo = processoPorId(nc.processoId)
  return (
    <article
      className={cn(
        "elev-1 flex flex-col gap-3 rounded-xl border-l-4 bg-white p-4",
        vencida ? "border-vermelho-700" : nc.criticidade === "critica" ? "border-ouro-700" : "border-transparent",
      )}
      aria-label={`Não conformidade: ${nc.titulo}${vencida ? ", vencida" : ""}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <BadgeCriticidade criticidade={nc.criticidade} />
        <BadgeFaseNc fase={fase} />
        {vencida ? <BadgeVencida /> : null}
      </div>
      <div>
        <h3 className="font-semibold text-marinho-900">{nc.titulo}</h3>
        <p className="text-sm text-grafite-600">{nc.descricao}</p>
      </div>
      <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
        {mostrarContrato ? (
          <div>
            <dt className="text-xs text-grafite-600">Contrato</dt>
            <dd className="text-grafite-800">
              {contrato ? `${contrato.numero} · ${contrato.empresa}` : "Sem contrato vinculado"}
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="text-xs text-grafite-600">Processo</dt>
          <dd className="text-grafite-800 tabular">{rotuloProcesso(processo)}</dd>
        </div>
        <div>
          <dt className="text-xs text-grafite-600">Prazo de correção</dt>
          <dd>{ncAtivaVisivel(fase) ? <Prazo data={nc.prazo} /> : <span className="text-sm text-grafite-800">{formatarData(nc.prazo)}</span>}</dd>
        </div>
        <div>
          <dt className="text-xs text-grafite-600">Aberta em</dt>
          <dd className="text-grafite-800 tabular">{formatarData(nc.abertaEm)}</dd>
        </div>
      </dl>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-prata-100 pt-3">
        {vencida || (nc.criticidade === "critica" && ncAtivaVisivel(fase)) ? <BadgeEscalonada /> : <span />}
        <PainelNc
          nc={nc}
          gatilho={
            <Button variant="outline" size="sm">
              <History aria-hidden /> Ver ciclo e ações<span className="sr-only">: {nc.titulo}</span>
            </Button>
          }
        />
      </div>
    </article>
  )
}

function ncAtivaVisivel(fase: string) {
  return fase !== "encerrada" && fase !== "cancelada"
}

function LinhaAcao({ permissao, children, rotulo }: { permissao: PermissaoNc; children: ReactNode; rotulo: string }) {
  return (
    <li className="flex flex-col gap-1">
      {children}
      {!permissao.pode && permissao.motivo ? (
        <p className="text-xs text-grafite-600">
          <span className="sr-only">{rotulo} indisponível: </span>
          {permissao.motivo}
        </p>
      ) : null}
    </li>
  )
}

/** Painel do ciclo da NC (03, F3.04): dados, histórico e ações permitidas ao perfil. */
export function PainelNc({ nc, gatilho }: { nc: NcCompleta; gatilho: ReactNode }) {
  const { dados, usuario, sessao } = useArmazem()
  const { contratoPorId, usuarioPorId } = useConsultas()
  const { alterarNc } = useOperacoesNc()
  const atual = (dados.naoConformidades.find((x) => x.id === nc.id) as NcCompleta | undefined) ?? nc
  const contrato = contratoPorId(atual.contratoId)
  const fase = faseNc(atual, dados)
  const perm = permissoesNc(atual, fase, contrato, usuario, sessao.perfil)
  const vencida = ncVencida(atual)

  return (
    <Sheet>
      <SheetTrigger asChild>{gatilho}</SheetTrigger>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle className="text-marinho-900">{atual.titulo}</SheetTitle>
          <SheetDescription>
            {contrato ? `${contrato.numero} · ${contrato.empresa}` : "Não conformidade sem contrato vinculado"}
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-5 px-4 pb-6">
          <div className="flex flex-wrap gap-2">
            <BadgeCriticidade criticidade={atual.criticidade} />
            <BadgeFaseNc fase={fase} />
            {vencida ? <BadgeVencida /> : null}
          </div>
          {vencida ? (
            <Aviso tom="erro" titulo="Prazo de correção vencido">
              A NC continua visível até a regularização, o cancelamento autorizado ou um novo prazo (M10). O gestor e a
              Chefia foram avisados (RF-083).
            </Aviso>
          ) : null}
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-xs text-grafite-600">Descrição</dt>
              <dd className="text-grafite-800">{atual.descricao}</dd>
            </div>
            <div>
              <dt className="text-xs text-grafite-600">Prazo de correção</dt>
              <dd>
                <Prazo data={atual.prazo} />
              </dd>
            </div>
            <div>
              <dt className="text-xs text-grafite-600">Aberta por</dt>
              <dd>
                <NomeUsuario usuario={usuarioPorId(atual.abertaPor)} />
              </dd>
            </div>
            <div>
              <dt className="text-xs text-grafite-600">Evidência da fiscalização</dt>
              <dd className="flex items-center gap-1.5 text-grafite-800">
                <FileImage className="size-4 text-marinho-700" aria-hidden />
                {atual.evidencia ?? "Foto registrada no relatório de fiscalização"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-grafite-600">Origem</dt>
              <dd className="text-grafite-800">{atual.origem ?? "Fiscalização periódica"}</dd>
            </div>
            {atual.resposta ? (
              <div className="sm:col-span-2">
                <dt className="text-xs text-grafite-600">Resposta da contratada</dt>
                <dd className="rounded-lg bg-prata-100 p-3 text-grafite-800">
                  {atual.resposta}
                  {atual.evidenciasResposta?.length ? (
                    <span className="mt-2 flex flex-wrap gap-2">
                      {atual.evidenciasResposta.map((e) => (
                        <span key={e} className="inline-flex items-center gap-1 rounded bg-white px-2 py-0.5 text-xs ring-1 ring-prata-300">
                          <Paperclip className="size-3" aria-hidden /> {e}
                        </span>
                      ))}
                    </span>
                  ) : null}
                </dd>
              </div>
            ) : null}
            {atual.verificacao ? (
              <div className="sm:col-span-2">
                <dt className="text-xs text-grafite-600">Resultado da verificação</dt>
                <dd className="text-grafite-800">{atual.verificacao}</dd>
              </div>
            ) : null}
            {atual.cancelada ? (
              <div className="sm:col-span-2">
                <dt className="text-xs text-grafite-600">Cancelamento autorizado</dt>
                <dd className="text-grafite-800">
                  {atual.cancelada.motivo} · {usuarioPorId(atual.cancelada.por)?.nome}
                </dd>
              </div>
            ) : null}
          </dl>

          <section aria-labelledby={`acoes-${atual.id}`} className="rounded-xl border border-prata-300 p-4">
            <h3 id={`acoes-${atual.id}`} className="mb-3 font-semibold text-marinho-900">
              Ações do ciclo
            </h3>
            <ul className="space-y-3">
              <LinhaAcao permissao={perm.notificar} rotulo="Notificar contratada">
                <Button
                  variant="outline"
                  className="justify-start"
                  disabled={!perm.notificar.pode}
                  onClick={() =>
                    alterarNc(
                      atual,
                      (n) => ({ ...n, notificadaEm: agoraIso() }),
                      {
                        acao: "notificada",
                        detalhe: "Contratada notificada pelo portal",
                        auditoria: "nc.notificar",
                        evento: "Contratada notificada da não conformidade",
                        tipoEvento: "comunicacao",
                      },
                      (d, n) => avisarContratada(d, contrato, "Nova não conformidade registrada", n.processoId, n.criticidade === "critica"),
                    )
                  }
                >
                  <BellRing aria-hidden /> Notificar contratada
                </Button>
              </LinhaAcao>
              <LinhaAcao permissao={perm.registrarResposta} rotulo="Registrar resposta recebida">
                <DialogoTexto
                  titulo="Registrar resposta recebida por outro meio"
                  descricao="Use quando a contratada responder fora do portal (ofício, e-mail). A resposta enviada pelo portal entra sozinha."
                  rotulo="Resposta e plano de correção"
                  rotuloConfirmar="Registrar resposta"
                  efeito="A NC passa para “Respondida · aguardando verificação”."
                  onConfirmar={(texto) =>
                    alterarNc(atual, (n) => ({ ...n, situacao: "respondida", resposta: texto }), {
                      acao: "respondida",
                      detalhe: "Resposta recebida fora do portal",
                      auditoria: "nc.registrar_resposta",
                      evento: "Resposta da contratada registrada",
                      tipoEvento: "comunicacao",
                    })
                  }
                  gatilho={
                    <Button variant="outline" className="justify-start" disabled={!perm.registrarResposta.pode}>
                      <MessageSquareReply aria-hidden /> Registrar resposta recebida
                    </Button>
                  }
                />
              </LinhaAcao>
              <LinhaAcao permissao={perm.iniciarVerificacao} rotulo="Iniciar verificação">
                <Button
                  variant="outline"
                  className="justify-start"
                  disabled={!perm.iniciarVerificacao.pode}
                  onClick={() =>
                    alterarNc(atual, (n) => ({ ...n, situacao: "em_verificacao" }), {
                      acao: "em_verificacao",
                      detalhe: "Verificação por documento ou nova vistoria",
                      auditoria: "nc.verificar",
                      evento: "Verificação da correção iniciada",
                    })
                  }
                >
                  <ScanSearch aria-hidden /> Iniciar verificação
                </Button>
              </LinhaAcao>
              <LinhaAcao permissao={perm.encerrar} rotulo="Encerrar NC">
                <DialogoTexto
                  titulo="Encerrar não conformidade"
                  descricao="O encerramento exige a verificação do fiscal, com evidência ou justificativa formal (RF-081)."
                  rotulo="Resultado da verificação"
                  ajuda="Descreva o que foi verificado e a evidência (foto, documento, vistoria). Mínimo de 10 caracteres."
                  minimo={10}
                  rotuloConfirmar="Encerrar NC"
                  efeito="A NC fica encerrada. Uma reabertura posterior preserva este ciclo (RF-082)."
                  onConfirmar={(texto) =>
                    alterarNc(
                      atual,
                      (n) => ({ ...n, situacao: "encerrada", verificacao: texto }),
                      { acao: "encerrada", detalhe: texto, auditoria: "nc.encerrar", evento: "Não conformidade encerrada pelo fiscal" },
                      (d, n) => avisarContratada(d, contrato, "Não conformidade encerrada", n.processoId, false),
                    )
                  }
                  gatilho={
                    <Button className="justify-start" disabled={!perm.encerrar.pode}>
                      <CircleCheck aria-hidden /> Encerrar NC
                    </Button>
                  }
                />
              </LinhaAcao>
              <LinhaAcao permissao={perm.devolver} rotulo="Devolver resposta">
                <DialogoMotivo
                  titulo="Devolver a resposta para correção"
                  descricao="A correção não foi aceita. A contratada recebe o motivo e corrige de novo."
                  rotuloConfirmar="Devolver"
                  efeito="A NC volta para “Em correção” e mantém a resposta anterior no histórico."
                  onConfirmar={(motivo) =>
                    alterarNc(
                      atual,
                      (n) => ({ ...n, situacao: "aberta", notificadaEm: n.notificadaEm ?? agoraIso() }),
                      { acao: "devolvida", detalhe: motivo, auditoria: "nc.devolver", evento: "Resposta à NC devolvida para correção" },
                      (d, n) => avisarContratada(d, contrato, "Resposta à não conformidade devolvida", n.processoId, n.criticidade === "critica"),
                    )
                  }
                  gatilho={
                    <Button variant="outline" className="justify-start" disabled={!perm.devolver.pode}>
                      <Undo2 aria-hidden /> Devolver resposta
                    </Button>
                  }
                />
              </LinhaAcao>
              <LinhaAcao permissao={perm.reabrir} rotulo="Reabrir NC">
                <DialogoMotivo
                  titulo="Reabrir não conformidade"
                  descricao="Os ciclos anteriores ficam preservados (RF-082)."
                  rotuloConfirmar="Reabrir"
                  onConfirmar={(motivo) =>
                    alterarNc(
                      atual,
                      (n) => ({ ...n, situacao: "reaberta", verificacao: undefined }),
                      { acao: "reaberta", detalhe: motivo, auditoria: "nc.reabrir", evento: "Não conformidade reaberta" },
                      (d, n) => avisarContratada(d, contrato, "Não conformidade reaberta", n.processoId, n.criticidade === "critica"),
                    )
                  }
                  gatilho={
                    <Button variant="outline" className="justify-start" disabled={!perm.reabrir.pode}>
                      <RotateCcw aria-hidden /> Reabrir com motivo
                    </Button>
                  }
                />
              </LinhaAcao>
              <LinhaAcao permissao={perm.alterar} rotulo="Alterar criticidade ou prazo">
                <DialogoAlterarNc nc={atual} habilitado={perm.alterar.pode} />
              </LinhaAcao>
              <LinhaAcao permissao={perm.cancelar} rotulo="Cancelar NC">
                <DialogoMotivo
                  titulo="Cancelar não conformidade"
                  descricao="Cancelamento autorizado da Chefia ou Subchefia, com motivo (M10)."
                  rotuloConfirmar="Cancelar NC"
                  efeito="A NC deixa de contar como aberta e o cancelamento fica na auditoria."
                  onConfirmar={(motivo) =>
                    alterarNc(
                      atual,
                      (n) => ({ ...n, situacao: "encerrada", cancelada: { motivo, por: usuario.id, em: agoraIso() } }),
                      { acao: "cancelada", detalhe: motivo, auditoria: "nc.cancelar", evento: "Não conformidade cancelada (autorizado)" },
                    )
                  }
                  gatilho={
                    <Button variant="outline" className="justify-start text-vermelho-700" disabled={!perm.cancelar.pode}>
                      <Ban aria-hidden /> Cancelar NC
                    </Button>
                  }
                />
              </LinhaAcao>
            </ul>
          </section>

          <section aria-labelledby={`hist-${atual.id}`}>
            <h3 id={`hist-${atual.id}`} className="mb-2 font-semibold text-marinho-900">
              Histórico do ciclo
            </h3>
            <ol className="relative space-y-3 border-l-2 border-prata-300 pl-5">
              {(atual.ciclos ?? []).map((c, i) => (
                <li key={`${c.data}-${i}`} className="text-sm">
                  <p className="font-semibold text-grafite-800">
                    <time dateTime={c.data} className="mr-2 font-normal text-grafite-600 tabular">
                      {formatarDataHora(c.data)}
                    </time>
                    {ROTULO_ACAO[c.acao] ?? c.acao}
                  </p>
                  <p className="text-grafite-600">
                    por {usuarioPorId(c.autorId)?.nome ?? "—"}
                    {c.detalhe ? ` · ${c.detalhe}` : null}
                  </p>
                </li>
              ))}
              <li className="text-sm">
                <p className="font-semibold text-grafite-800">
                  <time dateTime={atual.abertaEm} className="mr-2 font-normal text-grafite-600 tabular">
                    {formatarData(atual.abertaEm)}
                  </time>
                  {atual.ciclos?.some((c) => c.acao === "aberta") ? "Registro de origem" : "NC registrada"}
                </p>
                <p className="text-grafite-600">por {usuarioPorId(atual.abertaPor)?.nome ?? "—"}</p>
              </li>
            </ol>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function DialogoAlterarNc({ nc, habilitado }: { nc: NcCompleta; habilitado: boolean }) {
  const { alterarNc } = useOperacoesNc()
  const [aberto, setAberto] = useState(false)
  const [criticidade, setCriticidade] = useState<NaoConformidade["criticidade"]>(nc.criticidade)
  const [prazo, setPrazo] = useState(nc.prazo)
  const [motivo, setMotivo] = useState("")
  const id = useId()
  const mudou = criticidade !== nc.criticidade || prazo !== nc.prazo
  const valido = mudou && motivo.trim().length >= 5 && prazo >= HOJE
  return (
    <Dialog
      open={aberto}
      onOpenChange={(a) => {
        setAberto(a)
        if (a) {
          setCriticidade(nc.criticidade)
          setPrazo(nc.prazo)
          setMotivo("")
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" className="justify-start" disabled={!habilitado}>
          <PencilLine aria-hidden /> Alterar criticidade ou prazo
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Alterar criticidade ou prazo</DialogTitle>
          <DialogDescription>A alteração registra o valor anterior, o novo e o motivo (aceite de M10).</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!valido) return
            const partes = [
              criticidade !== nc.criticidade ? `Criticidade: ${CRITICIDADES[nc.criticidade]} → ${CRITICIDADES[criticidade]}` : null,
              prazo !== nc.prazo ? `Prazo: ${formatarData(nc.prazo)} → ${formatarData(prazo)}` : null,
            ].filter(Boolean)
            alterarNc(nc, (n) => ({ ...n, criticidade, prazo }), {
              acao: "alterada",
              detalhe: `${partes.join(" · ")} · Motivo: ${motivo.trim()}`,
              auditoria: "nc.alterar",
              evento: "Não conformidade alterada",
            })
            setAberto(false)
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-crit`}>Criticidade</Label>
              <Select value={criticidade} onValueChange={(v) => setCriticidade(v as NaoConformidade["criticidade"])}>
                <SelectTrigger id={`${id}-crit`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CRITICIDADES).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-prazo`}>Prazo de correção</Label>
              <Input id={`${id}-prazo`} type="date" min={HOJE} value={prazo} onChange={(e) => setPrazo(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-motivo`}>Motivo (obrigatório)</Label>
            <Textarea id={`${id}-motivo`} value={motivo} onChange={(e) => setMotivo(e.target.value)} required />
          </div>
          {!mudou ? <p className="text-xs text-grafite-600">Altere a criticidade ou o prazo para confirmar.</p> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!valido}>
              Salvar alteração
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/** Abrir NC (RF-077, RF-078): origem, descrição, criticidade, prazo e evidência. */
export function DialogoNovaNc({
  contratos,
  contratoFixo,
  gatilho,
}: {
  contratos: Contrato[]
  contratoFixo?: Contrato
  gatilho: ReactNode
}) {
  const { usuario } = useArmazem()
  const { criarNc } = useOperacoesNc()
  const [aberto, setAberto] = useState(false)
  const [contratoId, setContratoId] = useState(contratoFixo?.id ?? "")
  const [titulo, setTitulo] = useState("")
  const [descricao, setDescricao] = useState("")
  const [local, setLocal] = useState("")
  const [criticidade, setCriticidade] = useState<NaoConformidade["criticidade"]>("media")
  const [prazo, setPrazo] = useState("")
  const [evidencia, setEvidencia] = useState<string>()
  const [notificar, setNotificar] = useState(true)
  const id = useId()
  const contrato = contratoFixo ?? contratos.find((c) => c.id === contratoId)
  const valido = Boolean(contrato) && titulo.trim().length >= 5 && descricao.trim().length >= 5 && prazo >= HOJE && Boolean(evidencia)
  const pendentes = useMemo(
    () =>
      [
        !contrato ? "escolha o contrato" : null,
        titulo.trim().length < 5 ? "título" : null,
        descricao.trim().length < 5 ? "descrição" : null,
        !prazo || prazo < HOJE ? "prazo a partir de hoje" : null,
        !evidencia ? "evidência" : null,
      ].filter(Boolean) as string[],
    [contrato, titulo, descricao, prazo, evidencia],
  )

  function limpar() {
    setContratoId(contratoFixo?.id ?? "")
    setTitulo("")
    setDescricao("")
    setLocal("")
    setCriticidade("media")
    setPrazo("")
    setEvidencia(undefined)
    setNotificar(true)
  }

  return (
    <Dialog
      open={aberto}
      onOpenChange={(a) => {
        setAberto(a)
        if (!a) limpar()
      }}
    >
      <DialogTrigger asChild>{gatilho}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Abrir não conformidade</DialogTitle>
          <DialogDescription>Registre origem, descrição, criticidade, prazo de correção e evidência (RF-077, RF-078).</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!valido || !contrato) return
            criarNc(
              {
                id: novoId("nc"),
                processoId: contrato.processoId,
                contratoId: contrato.id,
                titulo: titulo.trim(),
                descricao: `${descricao.trim()}${local.trim() ? ` Local: ${local.trim()}.` : ""}`,
                criticidade,
                situacao: "aberta",
                prazo,
                abertaPor: usuario.id,
                abertaEm: HOJE,
                evidencia,
                origem: "Registro no escritório",
              },
              contrato,
              notificar,
            )
            setAberto(false)
            limpar()
          }}
        >
          {contratoFixo ? (
            <p className="rounded-lg bg-prata-100 px-3 py-2 text-sm text-grafite-800">
              Contrato: <strong>{contratoFixo.numero}</strong> · {contratoFixo.empresa}
            </p>
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-ct`}>Contrato (obrigatório)</Label>
              <Select value={contratoId} onValueChange={setContratoId}>
                <SelectTrigger id={`${id}-ct`} className="w-full">
                  <SelectValue placeholder="Escolha o contrato" />
                </SelectTrigger>
                <SelectContent>
                  {contratos.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.numero} · {c.empresa}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-tit`}>Título (obrigatório)</Label>
            <Input id={`${id}-tit`} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex.: Armaduras expostas no pilar P4" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-desc`}>Descrição (obrigatório)</Label>
            <Textarea id={`${id}-desc`} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-local`}>Localização na obra</Label>
            <Input id={`${id}-local`} value={local} onChange={(e) => setLocal(e.target.value)} placeholder="Ex.: bloco B, 1º pavimento" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-crit`}>Criticidade</Label>
              <Select value={criticidade} onValueChange={(v) => setCriticidade(v as NaoConformidade["criticidade"])}>
                <SelectTrigger id={`${id}-crit`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CRITICIDADES).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-prazo`}>Prazo de correção (obrigatório)</Label>
              <Input id={`${id}-prazo`} type="date" min={HOJE} value={prazo} onChange={(e) => setPrazo(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-grafite-800">Evidência (obrigatória)</p>
            {evidencia ? (
              <p className="flex items-center justify-between gap-2 rounded-lg bg-verde-100 px-3 py-2 text-sm text-verde-700">
                <span className="inline-flex items-center gap-1.5">
                  <CircleCheck className="size-4" aria-hidden /> {evidencia} · anexada
                </span>
                <Button type="button" variant="ghost" size="sm" onClick={() => setEvidencia(undefined)}>
                  Remover
                </Button>
              </p>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => setEvidencia(`evidencia_nc_${HOJE}_${Math.floor(Math.random() * 900 + 100)}.jpg`)}
              >
                <Paperclip aria-hidden /> Anexar foto de evidência (simulado)
              </Button>
            )}
          </div>
          <div className="flex items-start gap-2">
            <Checkbox id={`${id}-not`} checked={notificar} onCheckedChange={(v) => setNotificar(v === true)} />
            <Label htmlFor={`${id}-not`} className="leading-5 font-normal">
              Notificar a contratada agora pelo portal. A NC passa a ser compartilhada com a empresa do contrato (RF-079).
            </Label>
          </div>
          {pendentes.length ? (
            <p className="text-xs text-grafite-600" aria-live="polite">
              Para registrar, falta: {pendentes.join(", ")}.
            </p>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!valido}>
              <ClipboardPlus aria-hidden /> Registrar NC
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

