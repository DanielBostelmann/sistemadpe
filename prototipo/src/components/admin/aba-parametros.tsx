"use client"

import { useId, useState, type ReactNode } from "react"
import { ArrowRight, CalendarClock, CircleCheck, FileClock, History, PencilLine, SlidersHorizontal, Undo2, X } from "lucide-react"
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import { Aviso, Bloco } from "@/components/dpe/comuns"
import { DialogoMotivo } from "@/components/dpe/dialogo-motivo"
import { formatarData, somarDiasUteis } from "@/lib/dominio/regras"
import type { Parametro } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { cn } from "@/lib/utils"
import { DialogoConfirmar } from "./dialogo-confirmar"
import { vigenteEm } from "./parametros-util"

/** Formulário com valor, data de vigência e motivo (D12). Usado para preparar e para aprovar. */
function DialogoAlteracao({
  modo,
  parametro,
  gatilho,
  onConfirmar,
}: {
  modo: "preparar" | "aprovar"
  parametro: Parametro
  gatilho: ReactNode
  onConfirmar: (valor: string, vigencia: string, motivo: string) => void
}) {
  const { hoje } = useArmazem()
  const ids = useId()
  const atual = vigenteEm(parametro, hoje).atual
  const minimo = somarDiasUteis(hoje, 1)
  const [aberto, setAberto] = useState(false)
  const [valor, setValor] = useState(modo === "aprovar" ? (parametro.pendente?.valor ?? "") : "")
  const [vigencia, setVigencia] = useState(modo === "aprovar" ? (parametro.pendente?.vigenciaPrevista ?? minimo) : minimo)
  const [motivo, setMotivo] = useState("")
  const valido = valor.trim().length > 0 && valor.trim() !== atual?.valor && vigencia >= hoje && motivo.trim().length >= 5
  return (
    <Dialog
      open={aberto}
      onOpenChange={(v) => {
        setAberto(v)
        if (v && modo === "aprovar") {
          setValor(parametro.pendente?.valor ?? "")
          setVigencia(parametro.pendente?.vigenciaPrevista ?? minimo)
        }
      }}
    >
      <DialogTrigger asChild>{gatilho}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{modo === "preparar" ? "Preparar alteração" : "Aprovar alteração"}</DialogTitle>
          <DialogDescription>{parametro.nome}</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!valido) return
            onConfirmar(valor.trim(), vigencia, motivo.trim())
            setAberto(false)
            setMotivo("")
            if (modo === "preparar") setValor("")
          }}
        >
          <div className="flex items-center gap-3 rounded-lg bg-prata-100 p-3 text-sm">
            <span>
              <span className="block text-xs text-grafite-600">Valor vigente</span>
              <span className="font-semibold text-grafite-800">
                {atual?.valor} {parametro.unidade}
              </span>
            </span>
            <ArrowRight className="size-4 text-grafite-600" aria-hidden />
            <span>
              <span className="block text-xs text-grafite-600">Novo valor</span>
              <span className="font-semibold text-royal-600">{valor || "—"} {valor ? parametro.unidade : ""}</span>
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`${ids}-valor`}>Novo valor {parametro.unidade ? `(${parametro.unidade})` : ""}</Label>
              <Input id={`${ids}-valor`} value={valor} onChange={(e) => setValor(e.target.value)} readOnly={modo === "aprovar"} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${ids}-vig`}>Início da vigência</Label>
              <Input id={`${ids}-vig`} type="date" min={hoje} value={vigencia} onChange={(e) => setVigencia(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${ids}-motivo`}>Motivo (obrigatório)</Label>
            <Textarea id={`${ids}-motivo`} value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder={modo === "aprovar" ? "Fundamento da aprovação" : "Por que alterar"} />
          </div>
          <p className="rounded-md bg-celeste-200/40 p-3 text-xs text-marinho-900">
            {modo === "preparar"
              ? "A alteração só vigora depois da aprovação da Chefia (D12). Quem prepara não aprova, exceto a própria Chefia (08 VAL-13)."
              : "Contagens iniciadas antes da vigência mantêm a regra anterior; processos em andamento ficam na versão inicial (D12). Valor anterior e novo ficam registrados."}
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!valido}>
              {modo === "preparar" ? "Enviar para aprovação" : "Aprovar alteração"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function Historico({ p }: { p: Parametro }) {
  const { usuarioPorId } = useConsultas()
  const lista = [...p.vigencia].sort((a, b) => (a.desde < b.desde ? 1 : -1))
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="text-royal-600">
          <History aria-hidden /> Histórico ({lista.length})
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <p className="mb-2 text-sm font-semibold text-grafite-800">Vigências de {p.chave}</p>
        <ol className="space-y-2">
          {lista.map((v, i) => (
            <li key={`${v.desde}-${i}`} className="border-l-2 border-royal-600 pl-3 text-xs">
              <p className="font-semibold text-grafite-800">
                {v.valor} {p.unidade} · desde {formatarData(v.desde)}
              </p>
              <p className="text-grafite-600">
                Aprovado por {usuarioPorId(v.aprovadoPor)?.nome ?? v.aprovadoPor} · {v.motivo}
              </p>
            </li>
          ))}
        </ol>
      </PopoverContent>
    </Popover>
  )
}

export function AbaParametros() {
  const { dados, sessao, usuario, hoje, atualizar, registrarAuditoria } = useArmazem()
  const { usuarioPorId } = useConsultas()
  const perfil = sessao.perfil
  const podePreparar = perfil === "ADM" || perfil === "CHE"
  const grupos = dados.parametros.reduce<Record<string, Parametro[]>>((acc, p) => {
    ;(acc[p.grupo] ??= []).push(p)
    return acc
  }, {})
  const pendentes = dados.parametros.filter((p) => p.pendente).length

  const alterar = (chave: string, fn: (p: Parametro) => Parametro) =>
    atualizar((d) => ({ ...d, parametros: d.parametros.map((p) => (p.chave === chave ? fn(p) : p)) }))

  return (
    <div className="space-y-5">
      <Aviso tom="info" icone={SlidersHorizontal} titulo="Governança de parâmetros (D12)">
        O administrador prepara; a alteração só vigora depois da aprovação da Chefia, com motivo e data de início. Cada
        vigência guarda o valor anterior e o novo. {pendentes ? `Há ${pendentes} alteração pendente de aprovação.` : "Nenhuma alteração pendente."}{" "}
        No protótipo, os cálculos das telas seguem os valores iniciais; esta aba demonstra o fluxo de aprovação.
      </Aviso>

      {Object.entries(grupos).map(([grupo, lista], gi) => (
        <Bloco key={grupo} titulo={grupo} icone={SlidersHorizontal} indice={gi}>
          <ul className="divide-y divide-prata-100">
            {lista.map((p) => {
              const { atual, agendadas } = vigenteEm(p, hoje)
              const pend = p.pendente
              const preparador = pend ? usuarioPorId(pend.preparadoPor) : undefined
              const propria = pend?.preparadoPor === usuario.id
              const podeAprovar = perfil === "CHE"
              return (
                <li key={p.chave} className="grid gap-3 py-4 first:pt-0 last:pb-0 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto] lg:items-start">
                  <div className="min-w-0">
                    <p className="font-semibold text-grafite-800">{p.nome}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-grafite-600">
                      <code className="font-mono">{p.chave}</code>
                      <span className="rounded bg-prata-100 px-1.5 py-0.5 font-semibold text-grafite-800">{p.decisao}</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-lg leading-6 font-semibold text-marinho-900 tabular">
                      {atual?.valor} <span className="text-sm font-normal text-grafite-600">{p.unidade}</span>
                    </p>
                    <p className="text-xs text-grafite-600">
                      Vigente desde {formatarData(atual?.desde)} · aprovado por {usuarioPorId(atual?.aprovadoPor)?.nome ?? "—"}
                    </p>
                    {agendadas.map((a) => (
                      <p key={a.desde} className="mt-1 inline-flex items-center gap-1 rounded bg-verde-100 px-1.5 py-0.5 text-xs font-semibold text-verde-700">
                        <CalendarClock className="size-3.5" aria-hidden /> {a.valor} a partir de {formatarData(a.desde)} (aprovado)
                      </p>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 lg:justify-end">
                    <Historico p={p} />
                    {podePreparar ? (
                      pend ? (
                        <span className="text-xs text-grafite-600">Já há uma alteração pendente</span>
                      ) : (
                        <DialogoAlteracao
                          modo="preparar"
                          parametro={p}
                          onConfirmar={(valor, vigencia, motivo) => {
                            alterar(p.chave, (x) => ({ ...x, pendente: { valor, preparadoPor: usuario.id, motivo, vigenciaPrevista: vigencia } }))
                            registrarAuditoria("parametro.preparar", p.chave, `${atual?.valor} → ${valor} (vigência prevista ${formatarData(vigencia)}; aguardando aprovação da Chefia) · ${motivo}`)
                            toast.success("Alteração preparada e enviada para aprovação da Chefia")
                          }}
                          gatilho={
                            <Button size="sm" variant="outline">
                              <PencilLine aria-hidden /> Preparar alteração
                            </Button>
                          }
                        />
                      )
                    ) : null}
                  </div>

                  {pend ? (
                    <div className="rounded-lg border border-ouro-700/40 bg-ouro-100 p-3 lg:col-span-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 text-sm text-grafite-800">
                          <p className="flex items-center gap-1.5 font-semibold text-ouro-700">
                            <FileClock className="size-4" aria-hidden /> Alteração pendente de aprovação
                          </p>
                          <p className="mt-1">
                            <span className="tabular">{atual?.valor}</span> <ArrowRight className="inline size-3.5" aria-hidden />{" "}
                            <strong className="tabular">{pend.valor}</strong> {p.unidade} · vigência prevista {formatarData(pend.vigenciaPrevista)}
                          </p>
                          <p className="text-xs text-grafite-600">
                            Preparada por {preparador?.posto} {preparador?.nome} · {pend.motivo}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {podeAprovar ? (
                            <>
                              <DialogoAlteracao
                                modo="aprovar"
                                parametro={p}
                                onConfirmar={(valor, vigencia, motivo) => {
                                  alterar(p.chave, (x) => ({
                                    ...x,
                                    valor: vigencia <= hoje ? valor : x.valor,
                                    vigencia: [...x.vigencia, { valor, desde: vigencia, aprovadoPor: usuario.id, motivo }],
                                    pendente: undefined,
                                  }))
                                  registrarAuditoria(
                                    "parametro.aprovar",
                                    p.chave,
                                    `${atual?.valor} → ${valor} a partir de ${formatarData(vigencia)}${propria ? " (preparada e aprovada pela Chefia, 08 VAL-13)" : ""} · ${motivo}`,
                                  )
                                  toast.success(vigencia <= hoje ? "Alteração aprovada e vigente" : `Alteração aprovada; vigora em ${formatarData(vigencia)}`)
                                }}
                                gatilho={
                                  <Button size="sm" className="bg-verde-700 hover:bg-verde-700 hover:shadow-[var(--shadow-elev-2)]">
                                    <CircleCheck aria-hidden /> Aprovar
                                  </Button>
                                }
                              />
                              <DialogoMotivo
                                titulo="Recusar alteração"
                                descricao={`${p.nome}: ${atual?.valor} → ${pend.valor}`}
                                rotuloConfirmar="Recusar"
                                efeito="O valor vigente continua o mesmo. Quem preparou é avisado com o motivo."
                                onConfirmar={(motivo) => {
                                  alterar(p.chave, (x) => ({ ...x, pendente: undefined }))
                                  registrarAuditoria("parametro.recusar", p.chave, `Proposta ${pend.valor} recusada · ${motivo}`)
                                  toast.success("Alteração recusada")
                                }}
                                gatilho={
                                  <Button size="sm" variant="outline">
                                    <Undo2 aria-hidden /> Recusar
                                  </Button>
                                }
                              />
                            </>
                          ) : (
                            <p className="max-w-64 text-xs text-grafite-800">
                              <strong>Aprovar:</strong> somente a Chefia aprova (D12); o administrador prepara, mas não aprova.
                            </p>
                          )}
                          {propria && perfil !== "CHE" ? (
                            <DialogoConfirmar
                              titulo="Cancelar a sua proposta"
                              efeito="A proposta ainda não aprovada é descartada; o cancelamento fica na auditoria."
                              rotuloConfirmar="Cancelar proposta"
                              onConfirmar={() => {
                                alterar(p.chave, (x) => ({ ...x, pendente: undefined }))
                                registrarAuditoria("parametro.cancelar", p.chave, `Proposta ${pend.valor} cancelada por quem a preparou`)
                                toast.success("Proposta cancelada")
                              }}
                              gatilho={
                                <Button size="sm" variant="ghost">
                                  <X aria-hidden /> Cancelar proposta
                                </Button>
                              }
                            />
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </Bloco>
      ))}
      <p className={cn("text-xs text-grafite-600")}>
        Prazos e alertas: a nova regra vale para contagens iniciadas depois da vigência; prazos em curso mantêm a regra
        anterior (D12).
      </p>
    </div>
  )
}
