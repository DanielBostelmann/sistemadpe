"use client"

import { useState } from "react"
import { AlarmClock, CircleCheck, Hourglass, Landmark, MessageSquarePlus, Reply } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { EstadoVazio, NomeUsuario, Prazo } from "@/components/dpe/comuns"
import { DialogoMotivo } from "@/components/dpe/dialogo-motivo"
import { Entrada } from "@/components/dpe/movimento"
import { cn } from "@/lib/utils"
import { HOJE, formatarData } from "@/lib/dominio/regras"
import type { Comunicacao, Processo } from "@/lib/dominio/tipos"
import { novoId, useArmazem, useConsultas } from "@/lib/estado/armazem"
import { BotaoAcao } from "../comuns"
import { permissoesProcesso, type Visao } from "../regras"
import { useAcoesProcesso } from "../use-acoes"

function situacaoEfetiva(c: Comunicacao): Comunicacao["situacao"] {
  return c.situacao === "pendente" && c.prazo && c.prazo < HOJE ? "vencida" : c.situacao
}

function BadgeComunicacao({ c }: { c: Comunicacao }) {
  const s = situacaoEfetiva(c)
  const mapa = {
    pendente: { texto: "Pendente", icone: Hourglass, classe: "bg-ouro-100 text-ouro-700" },
    vencida: { texto: "Vencida", icone: AlarmClock, classe: "bg-vermelho-100 text-vermelho-700" },
    respondida: { texto: "Respondida", icone: Reply, classe: "bg-celeste-200 text-marinho-900" },
    concluida: { texto: "Concluída", icone: CircleCheck, classe: "bg-verde-100 text-verde-700" },
  }[s]
  const Icone = mapa.icone
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold", mapa.classe)}>
      <Icone className="size-3.5" aria-hidden /> {mapa.texto}
    </span>
  )
}

function NovaComunicacao({ processo }: { processo: Processo }) {
  const { dados, usuario, atualizar } = useArmazem()
  const executar = useAcoesProcesso()
  const unidade = dados.unidades.find((u) => u.id === processo.unidadeDemandanteId)
  const destinos = [unidade?.nome ?? "Unidade demandante", "CPOF", "DOF", "DAAL", "Superintendência de licitações (fictícia)", "Contratada"]
  const [aberto, setAberto] = useState(false)
  const [assunto, setAssunto] = useState("")
  const [destino, setDestino] = useState(destinos[0])
  const [prazo, setPrazo] = useState("")
  const [formal, setFormal] = useState(false)
  const [mensagem, setMensagem] = useState("")
  const valido = assunto.trim().length >= 5 && mensagem.trim().length >= 5 && (!prazo || prazo >= HOJE)

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button>
          <MessageSquarePlus aria-hidden /> Nova comunicação
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nova comunicação</DialogTitle>
          <DialogDescription>Mensagem, solicitação ou pendência vinculada ao processo (RF-056, RF-057).</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!valido) return
            const nova: Comunicacao = {
              id: novoId("c"),
              processoId: processo.id,
              assunto: assunto.trim(),
              remetenteId: usuario.id,
              destinatario: destino,
              prazo: prazo || undefined,
              situacao: "pendente",
              formal,
              data: HOJE,
            }
            atualizar((d) => ({ ...d, comunicacoes: [nova, ...d.comunicacoes] }))
            const demandantes =
              destino === unidade?.nome ? dados.usuarios.filter((u) => u.perfis.includes("DEM") && u.unidadeId === processo.unidadeDemandanteId) : []
            executar({
              processo,
              evento: {
                tipo: "comunicacao",
                titulo: `Comunicação enviada: ${nova.assunto}`,
                detalhe: `Para ${destino}${prazo ? ` · prazo ${formatarData(prazo)}` : ""}${formal ? " · ato formal tramita no SEI (D02)" : ""}`,
              },
              auditoria: { acao: "comunicacao.criar", detalhe: `${nova.assunto} → ${destino}` },
              notificar: demandantes.map((u) => ({ usuarioId: u.id, tipo: "Nova comunicação para a sua unidade" })),
              sucesso: { titulo: "Comunicação enviada", descricao: `Para ${destino}` },
            })
            setAberto(false)
            setAssunto("")
            setMensagem("")
            setPrazo("")
            setFormal(false)
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="com-assunto">Assunto (obrigatório)</Label>
            <Input id="com-assunto" value={assunto} onChange={(e) => setAssunto(e.target.value)} required />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="com-destino">Destinatário (obrigatório)</Label>
              <Select value={destino} onValueChange={setDestino}>
                <SelectTrigger id="com-destino" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {destinos.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="com-prazo">Prazo de resposta (opcional)</Label>
              <Input id="com-prazo" type="date" min={HOJE} value={prazo} onChange={(e) => setPrazo(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="com-msg">Mensagem (obrigatório)</Label>
            <Textarea id="com-msg" value={mensagem} onChange={(e) => setMensagem(e.target.value)} required />
          </div>
          <div className="flex items-start gap-2">
            <Switch id="com-formal" checked={formal} onCheckedChange={setFormal} />
            <Label htmlFor="com-formal" className="leading-5 font-normal">
              É ato para o processo oficial. O despacho formal continua no SEI; aqui fica o registro (D02, RF-060).
            </Label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!valido}>
              Enviar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/** Comunicações e pendências (M07). O demandante vê só as dirigidas à unidade e pode responder. */
export function AbaComunicacoes({ processo, visao }: { processo: Processo; visao: Visao }) {
  const { dados, sessao, usuario, atualizar } = useArmazem()
  const { usuarioPorId, unidadePorId } = useConsultas()
  const executar = useAcoesProcesso()
  const unidade = unidadePorId(processo.unidadeDemandanteId)
  const perms = permissoesProcesso(processo, sessao.perfil, usuario)
  const demandante = visao === "demandante"
  const lista = dados.comunicacoes
    .filter((c) => c.processoId === processo.id)
    .filter((c) => !demandante || c.destinatario === unidade?.nome || c.destinatario === unidade?.sigla)
    .sort((a, b) => (a.data < b.data ? 1 : -1))

  const responder = (c: Comunicacao, texto: string, concluir: boolean) => {
    atualizar((d) => ({
      ...d,
      comunicacoes: d.comunicacoes.map((x) => (x.id === c.id ? { ...x, situacao: concluir ? "concluida" : "respondida" } : x)),
    }))
    executar({
      processo,
      evento: { tipo: "comunicacao", titulo: concluir ? `Comunicação concluída: ${c.assunto}` : `Resposta registrada: ${c.assunto}`, detalhe: texto },
      auditoria: { acao: concluir ? "comunicacao.concluir" : "comunicacao.responder", detalhe: `${c.assunto} · ${texto}` },
      notificar: c.remetenteId !== usuario.id ? [{ usuarioId: c.remetenteId, tipo: "Resposta a uma comunicação" }] : undefined,
      sucesso: { titulo: concluir ? "Comunicação concluída" : "Resposta registrada" },
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-grafite-600">
          {demandante
            ? "Comunicações dirigidas à sua unidade. Responda por aqui; atos formais continuam no SEI."
            : "Ciência e resposta não equivalem a aprovação (RN-017). Mensagem concluída não é apagada."}
        </p>
        {!demandante && perms.comunicacao.visivel ? (
          perms.comunicacao.pode ? <NovaComunicacao processo={processo} /> : <BotaoAcao permissao={perms.comunicacao}>Nova comunicação</BotaoAcao>
        ) : null}
      </div>
      {lista.length === 0 ? (
        <EstadoVazio titulo="Nenhuma comunicação" descricao="Mensagens, solicitações e pendências do processo aparecem aqui." />
      ) : (
        <ul className="space-y-3">
          {lista.map((c, i) => {
            const aberta = c.situacao === "pendente" || c.situacao === "vencida"
            const podeResponder = demandante ? aberta : aberta && perms.comunicacao.pode
            return (
              <li key={c.id}>
                <Entrada indice={i} className="elev-1 rounded-xl bg-white p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-marinho-900">{c.assunto}</p>
                      <p className="text-sm text-grafite-600">
                        Para {c.destinatario} · enviada em {formatarData(c.data)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {c.formal ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-prata-100 px-2 py-0.5 text-xs font-medium text-grafite-800 ring-1 ring-grafite-600">
                          <Landmark className="size-3.5" aria-hidden /> Ato formal · SEI
                        </span>
                      ) : null}
                      <BadgeComunicacao c={c} />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-prata-100 pt-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <NomeUsuario usuario={usuarioPorId(c.remetenteId)} />
                      {c.prazo && aberta ? <Prazo data={c.prazo} className="text-xs" /> : null}
                    </div>
                    {podeResponder ? (
                      <div className="flex flex-wrap gap-2">
                        <DialogoMotivo
                          gatilho={
                            <Button size="sm" variant="outline">
                              <Reply aria-hidden /> Responder<span className="sr-only"> {c.assunto}</span>
                            </Button>
                          }
                          titulo="Registrar resposta"
                          descricao={c.assunto}
                          rotuloConfirmar="Enviar resposta"
                          onConfirmar={(t) => responder(c, t, false)}
                        />
                        {!demandante ? (
                          <DialogoMotivo
                            gatilho={
                              <Button size="sm" variant="ghost">
                                <CircleCheck aria-hidden /> Concluir
                              </Button>
                            }
                            titulo="Concluir comunicação"
                            descricao="A comunicação fica concluída e preservada no histórico (RF-061)."
                            rotuloConfirmar="Concluir"
                            onConfirmar={(t) => responder(c, t, true)}
                          />
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </Entrada>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
