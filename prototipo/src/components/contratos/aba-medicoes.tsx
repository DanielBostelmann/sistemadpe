"use client"

import { useId, useMemo, useState, type ReactNode } from "react"
import {
  ArrowRightLeft,
  Banknote,
  BadgeCheck,
  ClipboardPen,
  FileSpreadsheet,
  Paperclip,
  Scale,
  ShieldCheck,
  Stamp,
  Undo2,
  UserRoundCog,
  type LucideIcon,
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Aviso, Bloco, NomeUsuario } from "@/components/dpe/comuns"
import { DialogoMotivo } from "@/components/dpe/dialogo-motivo"
import { cn } from "@/lib/utils"
import { HOJE, formatarData, formatarDataHora, formatarMoeda, podeAprovarMedicao, quemAprovaMedicao } from "@/lib/dominio/regras"
import { PERFIS, type Contrato, type Perfil, type Usuario } from "@/lib/dominio/tipos"
import { agoraIso, novoId, useArmazem, useConsultas, type Dados } from "@/lib/estado/armazem"
import { BadgeMedicao } from "./badges-contrato"
import { DialogoTexto } from "./dialogo-texto"
import { GraficoFisico } from "./grafico-fisico"
import {
  ETAPAS_PADRAO,
  percentualPonderado,
  somarDiasCorridos,
  type CicloRegistro,
  type EtapaMedicao,
  type MedicaoCompleta,
} from "./modelo"
import { avisarUsuario } from "./operacoes-nc"
import { SeloFase3 } from "./partes-contrato"

const ROTULO_HIST: Record<string, string> = {
  registrada: "Medição registrada",
  atestada: "Conferida e atestada pelo fiscal",
  reatestada: "Corrigida e atestada de novo",
  aprovada: "Aprovada",
  devolvida: "Devolvida com motivo",
  paga: "Pagamento registrado",
}

function perfilParaDemonstracao(u: Usuario, preferido: Perfil): Perfil {
  if (u.perfis.includes(preferido)) return preferido
  const ordem: Perfil[] = ["FIS", "GCT", "TEC", "CHE", "SUB"]
  return ordem.find((p) => u.perfis.includes(p)) ?? u.perfis[0]
}

/** Aba de medições (D24, D25, 04 seção 3.4) com segregação por pessoa. */
export function AbaMedicoes({ contrato }: { contrato: Contrato }) {
  const { dados, usuario, sessao, atualizar, registrarAuditoria, registrarEvento, trocarPerfil } = useArmazem()
  const { usuarioPorId } = useConsultas()
  const medicoes = useMemo(
    () => (dados.medicoes as MedicaoCompleta[]).filter((m) => m.contratoId === contrato.id).sort((a, b) => b.numero - a.numero),
    [dados.medicoes, contrato.id],
  )
  const fiscal = usuarioPorId(contrato.fiscalId)
  const gestor = usuarioPorId(contrato.gestorId)
  const mesmaPessoa = contrato.fiscalId === contrato.gestorId
  const ehFiscal = usuario.id === contrato.fiscalId && (sessao.perfil === "FIS" || sessao.perfil === "TEC")
  const somenteLeitura = sessao.perfil === "AUD"

  function registrarHistorico(id: string, mudar: (m: MedicaoCompleta) => MedicaoCompleta, ciclo: Omit<CicloRegistro, "data" | "autorId">, extras?: (d: Dados) => Partial<Dados>) {
    const entrada: CicloRegistro = { ...ciclo, data: agoraIso(), autorId: usuario.id }
    atualizar((d) => {
      const medicoesNovas = d.medicoes.map((m) => {
        if (m.id !== id) return m
        const base = mudar(m as MedicaoCompleta)
        return { ...base, historico: [entrada, ...(base.historico ?? [])] }
      })
      return { ...d, medicoes: medicoesNovas, ...(extras ? extras({ ...d, medicoes: medicoesNovas }) : {}) }
    })
  }

  function aprovadoresDe(m: MedicaoCompleta, d: Dados) {
    const regra = quemAprovaMedicao(m, contrato.fiscalId, contrato.gestorId)
    if (regra.aprovadorPapel === "gestor") return [contrato.gestorId]
    return d.usuarios.filter((u) => (u.perfis.includes("CHE") || u.perfis.includes("SUB")) && u.unidadeId === "dpe").map((u) => u.id)
  }

  function atestar(m: MedicaoCompleta, correcao?: string) {
    const novo: MedicaoCompleta = { ...m, situacao: "atestada", atestadaPor: usuario.id, motivoDevolucao: m.motivoDevolucao }
    registrarHistorico(m.id, () => novo, { acao: correcao ? "reatestada" : "atestada", detalhe: correcao }, (d) => ({
      notificacoes: [
        ...aprovadoresDe(novo, d).flatMap((uid) =>
          avisarUsuario(d, uid, mesmaPessoa ? "Medição atestada aguardando aprovação da Chefia" : "Medição atestada aguardando sua aprovação", contrato.processoId),
        ),
        ...d.notificacoes,
      ],
    }))
    registrarAuditoria("medicao.atestar", `${contrato.numero} · medição ${m.numero}`, correcao ? `Correção: ${correcao}` : "Conferida e atestada pelo fiscal")
    registrarEvento(contrato.processoId, {
      tipo: "transicao",
      titulo: `Medição nº ${m.numero} atestada pelo fiscal`,
      detalhe: mesmaPessoa ? "Aprovação encaminhada à Chefia/Subchefia (D25, item 5)" : `Aguardando aprovação do gestor ${gestor?.nome ?? ""}`,
    })
  }

  function aprovar(m: MedicaoCompleta) {
    registrarHistorico(
      m.id,
      (x) => ({ ...x, situacao: "aprovada", aprovadaPor: usuario.id }),
      { acao: "aprovada", detalhe: mesmaPessoa ? "Aprovada pela Chefia/Subchefia (D25, item 5)" : "Aprovada pelo gestor designado" },
      (d) => ({
        contratos: d.contratos.map((c) => (c.id === contrato.id ? { ...c, percentualFisico: Math.max(c.percentualFisico, m.percentualFisico) } : c)),
        notificacoes: [...avisarUsuario(d, contrato.fiscalId, "Medição aprovada", contrato.processoId), ...d.notificacoes],
      }),
    )
    registrarAuditoria("medicao.aprovar", `${contrato.numero} · medição ${m.numero}`, `Aprovada por ${usuario.nome} (${PERFIS[sessao.perfil]})`)
    registrarEvento(contrato.processoId, { tipo: "transicao", titulo: `Medição nº ${m.numero} aprovada`, detalhe: `${m.percentualFisico}% físico acumulado · ${formatarMoeda(m.valorMedido)}` })
  }

  function devolver(m: MedicaoCompleta, motivo: string) {
    registrarHistorico(m.id, (x) => ({ ...x, situacao: "devolvida", motivoDevolucao: motivo }), { acao: "devolvida", detalhe: motivo }, (d) => ({
      notificacoes: [...avisarUsuario(d, contrato.fiscalId, "Medição devolvida para correção", contrato.processoId), ...d.notificacoes],
    }))
    registrarAuditoria("medicao.devolver", `${contrato.numero} · medição ${m.numero}`, `Motivo: ${motivo} · valores e anexos preservados`)
    registrarEvento(contrato.processoId, { tipo: "transicao", titulo: `Medição nº ${m.numero} devolvida ao fiscal`, detalhe: `Motivo: ${motivo}`, destaque: true })
  }

  function pagar(m: MedicaoCompleta, referencia: string) {
    registrarHistorico(m.id, (x) => ({ ...x, situacao: "paga", referenciaPagamento: referencia, pagaPor: usuario.id }), { acao: "paga", detalhe: referencia })
    registrarAuditoria("medicao.pagar", `${contrato.numero} · medição ${m.numero}`, `Referência do pagamento: ${referencia}`)
    registrarEvento(contrato.processoId, { tipo: "transicao", titulo: `Pagamento da medição nº ${m.numero} registrado`, detalhe: `Referência: ${referencia}` })
  }

  const demonstracao: { rotulo: string; usuario?: Usuario; perfil: Perfil }[] = [
    { rotulo: mesmaPessoa ? "Fiscal e gestor" : "Fiscal designado", usuario: fiscal, perfil: fiscal ? perfilParaDemonstracao(fiscal, "FIS") : "FIS" },
    ...(mesmaPessoa ? [] : [{ rotulo: "Gestor designado", usuario: gestor, perfil: gestor ? perfilParaDemonstracao(gestor, "GCT") : ("GCT" as Perfil) }]),
    { rotulo: "Chefia", usuario: usuarioPorId("u-che"), perfil: "CHE" },
  ]

  return (
    <div className="space-y-6">
      <Bloco titulo="Quem faz o quê nesta medição" descricao="Segregação de funções de D25, aplicada à pessoa e não ao perfil" icone={Scale}>
        <ol className="grid gap-3 md:grid-cols-3">
          <PassoSegregacao numero={1} icone={ClipboardPen} titulo="Registra, confere e atesta">
            <NomeUsuario usuario={fiscal} />
            <span className="block text-xs text-grafite-600">Fiscal designado no contrato</span>
          </PassoSegregacao>
          <PassoSegregacao numero={2} icone={BadgeCheck} titulo="Aprova ou devolve com motivo" destaque={mesmaPessoa}>
            {mesmaPessoa ? (
              <>
                <span className="block text-sm font-semibold text-grafite-800">Chefia ou Subchefia da DPE</span>
                <span className="block text-xs text-grafite-800">
                  Fiscal e gestor são a mesma pessoa ({fiscal?.nome}). A aprovação passa à Chefia (D25, item 5; proposta a confirmar com a área de contratos, V-40).
                </span>
              </>
            ) : (
              <>
                <NomeUsuario usuario={gestor} />
                <span className="block text-xs text-grafite-600">Gestor designado · nunca quem atestou</span>
              </>
            )}
          </PassoSegregacao>
          <PassoSegregacao numero={3} icone={Banknote} titulo="Registra “paga”">
            <span className="block text-sm text-grafite-800">Gestor designado ou auxiliar habilitado</span>
            <span className="block text-xs text-grafite-600">Exige a referência do pagamento (SEI ou ordem bancária)</span>
          </PassoSegregacao>
        </ol>
        {!somenteLeitura ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg bg-prata-100 px-3 py-2 text-sm">
            <UserRoundCog className="size-4 text-marinho-700" aria-hidden />
            <span className="text-grafite-800">Demonstração · ver esta tela como:</span>
            {demonstracao.map((d) =>
              d.usuario ? (
                <Button
                  key={d.rotulo}
                  size="sm"
                  variant={usuario.id === d.usuario.id && sessao.perfil === d.perfil ? "default" : "outline"}
                  aria-pressed={usuario.id === d.usuario.id && sessao.perfil === d.perfil}
                  onClick={() => trocarPerfil(d.perfil, d.usuario!.id)}
                >
                  {d.rotulo} · {d.usuario.nome.split(" ")[0]}
                </Button>
              ) : null,
            )}
          </div>
        ) : null}
      </Bloco>

      <Bloco
        titulo="Medições do contrato"
        descricao="Período, percentual físico por etapa e boletim anexado (elaborado fora da plataforma)"
        icone={FileSpreadsheet}
        acoes={
          somenteLeitura ? null : (
            <div className="flex flex-col items-end gap-1">
              <DialogoRegistrarMedicao contrato={contrato} medicoes={medicoes} habilitado={ehFiscal} />
              {!ehFiscal ? (
                <p className="max-w-xs text-right text-xs text-grafite-600">
                  Somente o fiscal designado ({fiscal?.nome}) registra medição. A Chefia e o gestor também não registram (04, seção 3.4).
                </p>
              ) : null}
            </div>
          )
        }
      >
        {somenteLeitura ? (
          <Aviso tom="info" titulo="Acesso de auditoria">
            Leitura completa das medições e do histórico, sem ações.
          </Aviso>
        ) : null}
        {medicoes.length === 0 ? (
          <p className="text-sm text-grafite-600">Nenhuma medição registrada. A primeira medição está prevista para {formatarData(contrato.proximaMedicao)}.</p>
        ) : (
          <ul className="mt-2 space-y-4">
            {medicoes.map((m) => {
              const aprov = podeAprovarMedicao(usuario, m, contrato.fiscalId, contrato.gestorId)
              const regra = quemAprovaMedicao(m, contrato.fiscalId, contrato.gestorId)
              const podeAtestar = ehFiscal && (m.situacao === "rascunho" || m.situacao === "devolvida")
              const podePagar =
                m.situacao === "aprovada" &&
                ((usuario.id === contrato.gestorId && m.atestadaPor !== usuario.id) || sessao.perfil === "AUX")
              const motivoPagar =
                m.situacao !== "aprovada"
                  ? undefined
                  : usuario.id === contrato.gestorId && m.atestadaPor === usuario.id
                    ? "O fiscal que atestou não registra o pagamento; quem registra é o auxiliar habilitado (04, seção 3.4)."
                    : "Somente o gestor designado ou o auxiliar habilitado registra o pagamento (D25, item 3)."
              return (
                <li key={m.id} className="rounded-xl border border-prata-300 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-marinho-900">
                        Medição nº {m.numero} · {formatarData(m.periodoInicio)} a {formatarData(m.periodoFim)}
                      </h3>
                      <p className="text-sm text-grafite-600 tabular">
                        {m.percentualFisico}% físico acumulado · {formatarMoeda(m.valorMedido)} medidos
                      </p>
                    </div>
                    <BadgeMedicao situacao={m.situacao} />
                  </div>

                  {m.situacao === "devolvida" && m.motivoDevolucao ? (
                    <p className="mt-3 flex items-start gap-2 rounded-lg bg-vermelho-100 px-3 py-2 text-sm text-grafite-800">
                      <Undo2 className="mt-0.5 size-4 shrink-0 text-vermelho-700" aria-hidden />
                      <span>
                        <strong>Motivo da devolução:</strong> {m.motivoDevolucao}. Valores e anexos enviados foram preservados.
                      </span>
                    </p>
                  ) : null}

                  <div className="mt-3 grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="mb-1 text-xs font-semibold tracking-wide text-grafite-600 uppercase">Percentual por etapa</p>
                      {m.etapas?.length ? (
                        <ul className="space-y-1 text-sm">
                          {m.etapas.map((e) => (
                            <li key={e.nome} className="flex justify-between gap-2">
                              <span className="text-grafite-800">
                                {e.nome} <span className="text-grafite-600">(peso {e.peso}%)</span>
                              </span>
                              <span className="font-semibold tabular">{e.percentual}%</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-grafite-600">Etapas detalhadas no boletim anexado (registro anterior ao protótipo).</p>
                      )}
                      <p className="mt-2 flex items-center gap-1.5 text-sm text-grafite-800">
                        <Paperclip className="size-4 text-marinho-700" aria-hidden />
                        {m.boletim ? `${m.boletim.nome} · ${m.boletim.tamanhoMb.toLocaleString("pt-BR")} MB` : `boletim_medicao_${m.numero}.pdf`}
                      </p>
                    </div>
                    <dl className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <dt className="text-xs text-grafite-600">Registrada por</dt>
                        <dd>{usuarioPorId(m.registradaPor)?.nome ?? "—"}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-grafite-600">Atestada por</dt>
                        <dd>{usuarioPorId(m.atestadaPor)?.nome ?? "Ainda não atestada"}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-grafite-600">Aprovação cabe a</dt>
                        <dd>{regra.aprovadorPapel === "chefia" ? "Chefia/Subchefia" : (gestor?.nome ?? "Gestor")}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-grafite-600">{m.situacao === "paga" ? "Referência do pagamento" : "Aprovada por"}</dt>
                        <dd>{m.situacao === "paga" ? m.referenciaPagamento : (usuarioPorId(m.aprovadaPor)?.nome ?? "—")}</dd>
                      </div>
                    </dl>
                  </div>

                  {regra.aprovadorPapel === "chefia" && (m.situacao === "atestada" || m.situacao === "em_analise") ? (
                    <p className="mt-3 flex items-start gap-2 rounded-lg bg-ouro-100 px-3 py-2 text-sm text-grafite-800">
                      <ArrowRightLeft className="mt-0.5 size-4 shrink-0 text-ouro-700" aria-hidden />
                      <span>
                        <strong>Aprovação encaminhada à Chefia/Subchefia.</strong> {regra.motivo}.
                      </span>
                    </p>
                  ) : null}

                  {!somenteLeitura ? (
                    <div className="mt-4 space-y-2 border-t border-prata-100 pt-3">
                      <div className="flex flex-wrap gap-2">
                        {m.situacao === "rascunho" ? (
                          <Button size="sm" disabled={!podeAtestar} onClick={() => atestar(m)}>
                            <Stamp aria-hidden /> Conferir e atestar
                          </Button>
                        ) : null}
                        {m.situacao === "devolvida" ? (
                          <DialogoTexto
                            titulo={`Corrigir e atestar a medição nº ${m.numero}`}
                            descricao="Descreva a correção feita no boletim ou na planilha. Os valores e anexos anteriores ficam no histórico."
                            rotulo="O que foi corrigido"
                            rotuloConfirmar="Atestar de novo"
                            efeito="A medição volta para análise do aprovador."
                            onConfirmar={(texto) => atestar(m, texto)}
                            gatilho={
                              <Button size="sm" disabled={!podeAtestar}>
                                <Stamp aria-hidden /> Corrigir e atestar de novo
                              </Button>
                            }
                          />
                        ) : null}
                        {m.situacao === "atestada" || m.situacao === "em_analise" ? (
                          <>
                            <Button size="sm" disabled={!aprov.pode} onClick={() => aprovar(m)}>
                              <BadgeCheck aria-hidden /> Aprovar medição
                            </Button>
                            <DialogoMotivo
                              titulo={`Devolver a medição nº ${m.numero}`}
                              descricao="A devolução exige motivo e preserva os valores e anexos enviados (aceite de M13)."
                              rotuloConfirmar="Devolver ao fiscal"
                              onConfirmar={(motivo) => devolver(m, motivo)}
                              gatilho={
                                <Button size="sm" variant="outline" disabled={!aprov.pode}>
                                  <Undo2 aria-hidden /> Devolver com motivo
                                </Button>
                              }
                            />
                          </>
                        ) : null}
                        {m.situacao === "aprovada" ? <DialogoPagamento numero={m.numero} habilitado={podePagar} onConfirmar={(ref) => pagar(m, ref)} /> : null}
                      </div>
                      {(m.situacao === "rascunho" || m.situacao === "devolvida") && !podeAtestar ? (
                        <p className="text-xs text-grafite-600">Atestar: somente o fiscal designado ({fiscal?.nome}).</p>
                      ) : null}
                      {(m.situacao === "atestada" || m.situacao === "em_analise") && !aprov.pode ? (
                        <p className="text-xs text-grafite-600">
                          <span className="sr-only">Aprovar indisponível: </span>
                          {aprov.motivo}
                        </p>
                      ) : null}
                      {m.situacao === "aprovada" && !podePagar ? <p className="text-xs text-grafite-600">{motivoPagar}</p> : null}
                    </div>
                  ) : null}

                  {m.historico?.length ? (
                    <details className="mt-3 text-sm">
                      <summary className="cursor-pointer font-semibold text-royal-600">Histórico desta medição</summary>
                      <ol className="mt-2 space-y-1.5 border-l-2 border-prata-300 pl-4">
                        {m.historico.map((h, i) => (
                          <li key={`${h.data}-${i}`}>
                            <span className="text-grafite-600 tabular">{formatarDataHora(h.data)}</span> ·{" "}
                            <strong className="text-grafite-800">{ROTULO_HIST[h.acao] ?? h.acao}</strong> por {usuarioPorId(h.autorId)?.nome}
                            {h.detalhe ? ` · ${h.detalhe}` : null}
                          </li>
                        ))}
                      </ol>
                    </details>
                  ) : null}
                </li>
              )
            })}
          </ul>
        )}
      </Bloco>

      <Bloco titulo="Evolução do percentual físico" descricao="Acumulado informado em cada medição" icone={ShieldCheck}>
        <GraficoFisico medicoes={medicoes} />
      </Bloco>

      <Bloco titulo="Medição completa" descricao="Fora do MVP, depois da definição das regras de cálculo (D24)" icone={Scale}>
        <ul className="grid gap-2 sm:grid-cols-2">
          {[
            "Medição por item, com quantidades e valores",
            "Saldo por item e saldo contratual",
            "Bloqueio de excesso sem instrumento formal",
            "Glosas, retenções e ajustes",
            "Boletim e memória de cálculo gerados pela plataforma",
            "Proposta de medição pela contratada",
          ].map((t) => (
            <li key={t} className="flex items-center justify-between gap-2 rounded-lg bg-prata-100 px-3 py-2 text-sm text-grafite-800">
              {t} <SeloFase3 />
            </li>
          ))}
        </ul>
      </Bloco>
    </div>
  )
}

function PassoSegregacao({
  numero,
  icone: Icone,
  titulo,
  destaque,
  children,
}: {
  numero: number
  icone: LucideIcon
  titulo: string
  destaque?: boolean
  children: ReactNode
}) {
  return (
    <li className={cn("rounded-lg border p-3", destaque ? "border-ouro-700 bg-ouro-100/60" : "border-prata-300")}>
      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-marinho-900">
        <span className="grid size-6 place-items-center rounded-full bg-marinho-700 text-xs text-white" aria-hidden>
          {numero}
        </span>
        <Icone className="size-4 text-marinho-700" aria-hidden />
        {titulo}
      </p>
      {children}
    </li>
  )
}

function DialogoPagamento({ numero, habilitado, onConfirmar }: { numero: number; habilitado: boolean; onConfirmar: (referencia: string) => void }) {
  const [aberto, setAberto] = useState(false)
  const [ref, setRef] = useState("")
  const id = useId()
  const valido = ref.trim().length >= 4
  return (
    <Dialog
      open={aberto}
      onOpenChange={(a) => {
        setAberto(a)
        if (!a) setRef("")
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" disabled={!habilitado}>
          <Banknote aria-hidden /> Registrar pagamento
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar pagamento da medição nº {numero}</DialogTitle>
          <DialogDescription>A situação “paga” só é salva com a referência do pagamento (D25, item 3).</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!valido) return
            onConfirmar(ref.trim())
            setAberto(false)
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-ref`}>Referência do pagamento (obrigatório)</Label>
            <Input id={`${id}-ref`} value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Ex.: OB 9999-031 (fictícia) ou nº SEI" />
            <p className="text-xs text-grafite-600">Número da ordem bancária, do documento SEI ou do sistema financeiro.</p>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!valido}>
              Registrar “paga”
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DialogoRegistrarMedicao({ contrato, medicoes, habilitado }: { contrato: Contrato; medicoes: MedicaoCompleta[]; habilitado: boolean }) {
  const { usuario, atualizar, registrarAuditoria, registrarEvento } = useArmazem()
  const ultima = medicoes[0]
  const inicioPadrao = ultima ? somarDiasCorridos(ultima.periodoFim, 1) : contrato.dataOS
  const [aberto, setAberto] = useState(false)
  const [inicio, setInicio] = useState(inicioPadrao)
  const [fim, setFim] = useState(HOJE)
  const [etapas, setEtapas] = useState<EtapaMedicao[]>(ETAPAS_PADRAO.map((e) => ({ ...e, percentual: 0 })))
  const [valor, setValor] = useState("")
  const [boletim, setBoletim] = useState<{ nome: string; tamanhoMb: number }>()
  const id = useId()
  const total = percentualPonderado(etapas)
  const anterior = ultima?.percentualFisico ?? 0
  const valorNum = Number(valor.replace(",", "."))
  const erros = [
    fim < inicio ? "o fim do período não pode ser antes do início" : null,
    total < anterior ? `o acumulado (${total}%) não pode ser menor que o da medição anterior (${anterior}%)` : null,
    !(valorNum > 0) ? "informe o valor medido" : null,
    !boletim ? "anexe o boletim de medição" : null,
  ].filter(Boolean) as string[]
  const numero = (medicoes.reduce((mx, m) => Math.max(mx, m.numero), 0) || 0) + 1

  function reiniciar() {
    setInicio(inicioPadrao)
    setFim(HOJE)
    setEtapas(ETAPAS_PADRAO.map((e) => ({ ...e, percentual: 0 })))
    setValor("")
    setBoletim(undefined)
  }

  return (
    <Dialog
      open={aberto}
      onOpenChange={(a) => {
        setAberto(a)
        if (a) reiniciar()
      }}
    >
      <DialogTrigger asChild>
        <Button disabled={!habilitado}>
          <ClipboardPen aria-hidden /> Registrar medição
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Registrar medição nº {numero}</DialogTitle>
          <DialogDescription>
            Medição simplificada (D24): período, percentual físico acumulado por etapa e boletim elaborado fora da plataforma. Depois de salvar,
            confira e ateste.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (erros.length) return
            const nova: MedicaoCompleta = {
              id: novoId("m"),
              contratoId: contrato.id,
              numero,
              periodoInicio: inicio,
              periodoFim: fim,
              percentualFisico: total,
              valorMedido: Math.round(valorNum * 100) / 100,
              situacao: "rascunho",
              registradaPor: usuario.id,
              registradaEm: agoraIso(),
              etapas,
              boletim,
              historico: [{ data: agoraIso(), autorId: usuario.id, acao: "registrada", detalhe: `${total}% físico acumulado` }],
            }
            atualizar((d) => ({ ...d, medicoes: [nova, ...d.medicoes] }))
            registrarAuditoria("medicao.registrar", `${contrato.numero} · medição ${numero}`, `${total}% físico · ${formatarMoeda(nova.valorMedido)} · ${boletim?.nome}`)
            registrarEvento(contrato.processoId, { tipo: "documento", titulo: `Medição nº ${numero} registrada`, detalhe: `Boletim ${boletim?.nome} anexado` })
            setAberto(false)
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-ini`}>Início do período</Label>
              <Input id={`${id}-ini`} type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-fim`}>Fim do período</Label>
              <Input id={`${id}-fim`} type="date" value={fim} max={HOJE} onChange={(e) => setFim(e.target.value)} />
            </div>
          </div>
          <fieldset className="space-y-2 rounded-lg border border-prata-300 p-3">
            <legend className="px-1 text-sm font-semibold text-grafite-800">Percentual físico acumulado por etapa</legend>
            {etapas.map((et, i) => (
              <div key={et.nome} className="grid grid-cols-[1fr_6rem] items-center gap-3">
                <Label htmlFor={`${id}-et-${i}`} className="font-normal">
                  {et.nome} <span className="text-grafite-600">· peso {et.peso}%</span>
                </Label>
                <div className="relative">
                  <Input
                    id={`${id}-et-${i}`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={100}
                    value={et.percentual}
                    onChange={(e) => {
                      const v = Math.max(0, Math.min(100, Number(e.target.value) || 0))
                      setEtapas((lista) => lista.map((x, k) => (k === i ? { ...x, percentual: v } : x)))
                    }}
                    className="pr-7 text-right tabular"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-sm text-grafite-600" aria-hidden>
                    %
                  </span>
                </div>
              </div>
            ))}
            <p className="flex justify-between border-t border-prata-100 pt-2 text-sm" aria-live="polite">
              <span className="text-grafite-800">Acumulado ponderado</span>
              <strong className="text-marinho-900 tabular">{total.toLocaleString("pt-BR")}%</strong>
            </p>
            <p className="text-xs text-grafite-600">Medição anterior: {anterior}%. Pesos das etapas fictícios, editáveis no sistema real.</p>
          </fieldset>
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-valor`}>Valor medido no período (R$)</Label>
            <Input id={`${id}-valor`} inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="Ex.: 185000,00" className="tabular" />
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-grafite-800">Boletim de medição (obrigatório)</p>
            {boletim ? (
              <p className="flex items-center justify-between gap-2 rounded-lg bg-verde-100 px-3 py-2 text-sm text-verde-700">
                <span className="inline-flex items-center gap-1.5">
                  <Paperclip className="size-4" aria-hidden /> {boletim.nome} · {boletim.tamanhoMb.toLocaleString("pt-BR")} MB
                </span>
                <Button type="button" variant="ghost" size="sm" onClick={() => setBoletim(undefined)}>
                  Remover
                </Button>
              </p>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => setBoletim({ nome: `BOL-MED_${contrato.numero.split(" ")[0].replace("/", "-")}_N${String(numero).padStart(2, "0")}.xlsx`, tamanhoMb: 1.4 })}
              >
                <Paperclip aria-hidden /> Anexar boletim e planilha (simulado)
              </Button>
            )}
          </div>
          {erros.length ? (
            <div role="status" className="rounded-lg bg-prata-100 px-3 py-2 text-xs text-grafite-800">
              Para salvar: {erros.join("; ")}.
            </div>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={erros.length > 0}>
              Salvar medição
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
