"use client"

import { useId, useState } from "react"
import {
  AlarmClock,
  Ban,
  Building,
  CalendarPlus,
  CircleCheck,
  Clock,
  DownloadCloud,
  Eye,
  LockOpen,
  ShieldCheck,
  UserX,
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
import { Textarea } from "@/components/ui/textarea"
import { Aviso, EstadoVazio, NomeUsuario } from "@/components/dpe/comuns"
import { DialogoMotivo } from "@/components/dpe/dialogo-motivo"
import { Entrada } from "@/components/dpe/movimento"
import { diasCorridosEntre, formatarData, formatarDataHora } from "@/lib/dominio/regras"
import { PERFIS, type Usuario } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { cn } from "@/lib/utils"
import { numeroDoParametro, somarMeses } from "./parametros-util"
import { exige2faProducao, situacaoExterno } from "./situacao-contas"

function DialogoRenovar({ u, maximo, onConfirmar }: { u: Usuario; maximo: string; onConfirmar: (data: string, motivo: string) => void }) {
  const ids = useId()
  const [aberto, setAberto] = useState(false)
  const [data, setData] = useState(maximo)
  const [motivo, setMotivo] = useState("")
  const { hoje } = useArmazem()
  const valido = data > hoje && data <= maximo && motivo.trim().length >= 5
  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button size="sm">
          <CalendarPlus aria-hidden /> Renovar
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Renovar acesso de {u.nome}</DialogTitle>
          <DialogDescription>
            Validade máxima de 12 meses ou até o fim do contrato ou vínculo, o que vier primeiro (D42, RF-008C).
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!valido) return
            onConfirmar(data, motivo.trim())
            setAberto(false)
            setMotivo("")
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor={`${ids}-data`}>Nova validade (obrigatório)</Label>
            <Input id={`${ids}-data`} type="date" min={hoje} max={maximo} value={data} onChange={(e) => setData(e.target.value)} />
            <p className="text-xs text-grafite-600">Até {formatarData(maximo)}, pelo limite de 12 meses.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${ids}-motivo`}>Motivo (obrigatório)</Label>
            <Textarea id={`${ids}-motivo`} value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ex.: contrato prorrogado até…" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!valido}>
              Renovar acesso
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function AbaExternos() {
  const { dados, sessao, usuario, hoje, atualizar, registrarAuditoria } = useArmazem()
  const { usuarioPorId } = useConsultas()
  const perfil = sessao.perfil
  const limiteInatividade = numeroDoParametro(dados.parametros, "acesso.inativo", hoje, 90)
  const mesesMaximos = numeroDoParametro(dados.parametros, "acesso.externo", hoje, 12)
  const externos = dados.usuarios.filter((u) => u.externo)

  if (!externos.length) {
    return <EstadoVazio titulo="Nenhum acesso externo" descricao="Convites de patrocinadores aparecem aqui depois da validação." />
  }

  return (
    <div className="space-y-5">
      <Aviso tom="info" icone={ShieldCheck} titulo="Regras do acesso externo (D42)">
        Cada acesso tem um patrocinador na DPE, que responde por ele e o renova. Validade máxima de {mesesMaximos} meses;
        bloqueio automático após {limiteInatividade} dias sem uso, com aviso ao patrocinador. O externo vê só o que foi
        compartilhado, sem busca geral; download de documento restrito fica desabilitado salvo liberação do patrocinador;
        cada visualização e download é registrado.
      </Aviso>

      <ul className="grid gap-4 lg:grid-cols-2">
        {externos.map((u, i) => {
          const ext = u.externo!
          const patrocinador = usuarioPorId(ext.patrocinadorId)
          const s = situacaoExterno(u, dados.auditoria, hoje, limiteInatividade)
          const diasValidade = diasCorridosEntre(hoje, ext.validade)
          const alertaValidade = diasValidade <= 90
          const podeRenovar = perfil === "CHE" || perfil === "SUB" || usuario.id === ext.patrocinadorId
          const maximo = somarMeses(hoje, mesesMaximos)
          const vistos = dados.auditoria.filter((a) => a.usuarioId === u.id).length
          const dias = "diasSemUso" in s ? s.diasSemUso : 0
          return (
            <li key={u.id}>
              <Entrada indice={i} className={cn("elev-1 flex h-full flex-col rounded-xl bg-white", s.tipo !== "ativo" && "ring-1 ring-vermelho-700/40")}>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-prata-100 p-4">
                  <div className="min-w-0">
                    <NomeUsuario usuario={u} mostrarFuncao />
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-grafite-800">
                      <Building className="size-3.5 text-grafite-600" aria-hidden /> {ext.organizacao}
                    </p>
                  </div>
                  <span className="flex flex-col items-end gap-1">
                    <span className="rounded bg-prata-100 px-1.5 py-0.5 text-xs font-semibold text-grafite-800 ring-1 ring-grafite-600">
                      {PERFIS[u.perfis[0]]}
                    </span>
                    {s.tipo === "ativo" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-verde-700">
                        <CircleCheck className="size-3.5" aria-hidden /> Ativo
                      </span>
                    ) : s.tipo === "revogado" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-vermelho-700">
                        <Ban className="size-3.5" aria-hidden /> Revogado
                      </span>
                    ) : s.tipo === "vencido" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-vermelho-700">
                        <AlarmClock className="size-3.5" aria-hidden /> Validade vencida
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-vermelho-700">
                        <UserX className="size-3.5" aria-hidden /> Bloqueado · {limiteInatividade} dias sem uso
                      </span>
                    )}
                  </span>
                </div>

                <dl className="grid gap-3 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold text-grafite-600">Patrocinador na DPE</dt>
                    <dd className="mt-1">
                      <NomeUsuario usuario={patrocinador} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-grafite-600">Validade</dt>
                    <dd className={cn("mt-1 flex items-center gap-1 tabular", alertaValidade ? "font-semibold text-ouro-700" : "text-grafite-800")}>
                      {alertaValidade ? <Clock className="size-3.5" aria-hidden /> : null}
                      {formatarData(ext.validade)} · {diasValidade >= 0 ? `faltam ${diasValidade} dias` : `vencida há ${-diasValidade} dias`}
                    </dd>
                    {alertaValidade && diasValidade >= 0 ? (
                      <dd className="text-xs text-ouro-700">Renovação recomendada antes do vencimento.</dd>
                    ) : null}
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold text-grafite-600">Dias sem uso</dt>
                    <dd className="mt-1 space-y-1">
                      <Progress
                        value={Math.min(100, (dias / limiteInatividade) * 100)}
                        aria-label={`Dias sem uso: ${dias} de ${limiteInatividade}`}
                        className={cn("h-2 bg-prata-100 ring-1 ring-prata-300", dias > limiteInatividade && "[&>[data-slot=progress-indicator]]:bg-vermelho-700")}
                      />
                      <span className="block text-xs text-grafite-600 tabular">
                        {dias} de {limiteInatividade} dias {dias > limiteInatividade ? "· bloqueio automático aplicado, patrocinador avisado" : ""}
                      </span>
                    </dd>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-grafite-600 sm:col-span-2">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="size-3.5" aria-hidden /> 2FA na produção: {exige2faProducao(u) ? "obrigatório" : "opcional"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <DownloadCloud className="size-3.5" aria-hidden /> Download restrito: desabilitado
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="size-3.5" aria-hidden /> {vistos} acessos registrados
                    </span>
                  </div>
                  {s.tipo === "revogado" ? (
                    <p className="text-xs text-vermelho-700 sm:col-span-2">
                      Revogado em {formatarDataHora(s.registro.data)}: {s.registro.detalhe}
                    </p>
                  ) : null}
                </dl>

                <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-prata-100 bg-prata-100/50 p-3">
                  {s.tipo === "ativo" || s.tipo === "vencido" ? (
                    podeRenovar ? (
                      <DialogoRenovar
                        u={u}
                        maximo={maximo}
                        onConfirmar={(data, motivo) => {
                          atualizar((d) => ({
                            ...d,
                            usuarios: d.usuarios.map((x) => (x.id === u.id && x.externo ? { ...x, externo: { ...x.externo, validade: data } } : x)),
                          }))
                          registrarAuditoria("acesso_externo.renovar", u.email, `Validade ${formatarData(ext.validade)} → ${formatarData(data)} · ${motivo}`)
                          toast.success(`Acesso de ${u.nome} renovado até ${formatarData(data)}`)
                        }}
                      />
                    ) : (
                      <span className="text-xs text-grafite-600">Renovar: só o patrocinador ou a Chefia (D42).</span>
                    )
                  ) : null}
                  {s.tipo === "bloqueado_inatividade" || s.tipo === "revogado" ? (
                    <DialogoMotivo
                      titulo={`Reativar acesso de ${u.nome}`}
                      descricao="Confirme com o patrocinador que o acesso continua necessário."
                      rotuloConfirmar="Reativar"
                      onConfirmar={(motivo) => {
                        registrarAuditoria("acesso_externo.reativar", u.email, motivo)
                        toast.success(`Acesso de ${u.nome} reativado`)
                      }}
                      gatilho={
                        <Button size="sm" variant="outline">
                          <LockOpen aria-hidden /> Reativar
                        </Button>
                      }
                    />
                  ) : null}
                  {s.tipo !== "revogado" ? (
                    <DialogoMotivo
                      titulo={`Revogar acesso de ${u.nome}`}
                      descricao="As sessões e links ativos deixam de valer na hora (M01)."
                      rotuloConfirmar="Revogar acesso"
                      efeito="O histórico de acessos é preservado para auditoria."
                      onConfirmar={(motivo) => {
                        registrarAuditoria("acesso_externo.revogar", u.email, motivo)
                        toast.success(`Acesso de ${u.nome} revogado`)
                      }}
                      gatilho={
                        <Button size="sm" variant="outline" className="ml-auto text-vermelho-700">
                          <Ban aria-hidden /> Revogar
                        </Button>
                      }
                    />
                  ) : null}
                </div>
              </Entrada>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
