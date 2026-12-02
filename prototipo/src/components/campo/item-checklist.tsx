"use client"

import { useId, useState, type ReactNode } from "react"
import { CircleCheck, CircleMinus, CircleX, ClipboardPlus, Lock, MessageSquareText, TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { BadgeSincronizacao } from "@/components/dpe/badges"
import { cn } from "@/lib/utils"
import { HOJE } from "@/lib/dominio/regras"
import type { ItemChecklist, NaoConformidade } from "@/lib/dominio/tipos"
import { CRITICIDADES, somarDiasCorridos, type NcCompleta } from "@/components/contratos/modelo"
import type { ItemCampo } from "./modelo-campo"

const OPCOES: { valor: NonNullable<ItemChecklist["resposta"]>; rotulo: string; icone: typeof CircleCheck; ativo: string }[] = [
  { valor: "conforme", rotulo: "Conforme", icone: CircleCheck, ativo: "border-verde-700 bg-verde-100 text-verde-700" },
  { valor: "nao_conforme", rotulo: "Não conforme", icone: CircleX, ativo: "border-vermelho-700 bg-vermelho-100 text-vermelho-700" },
  { valor: "nao_se_aplica", rotulo: "Não se aplica", icone: CircleMinus, ativo: "border-grafite-600 bg-prata-100 text-grafite-800" },
]

/** Item do checklist em campo (07, 8b; RF-066, RF-067; D34). */
export function ItemChecklistCampo({
  item,
  indice,
  fotosDoItem,
  nc,
  podeRegistrar,
  motivoBloqueio,
  offline,
  botaoFoto,
  onResponder,
  onJustificar,
  onObservar,
  onAbrirNc,
}: {
  item: ItemCampo
  indice: number
  fotosDoItem: number
  nc?: NcCompleta
  podeRegistrar: boolean
  motivoBloqueio?: string
  offline: boolean
  botaoFoto: ReactNode
  onResponder: (r: NonNullable<ItemChecklist["resposta"]>) => void
  onJustificar: (texto: string) => void
  onObservar: (texto: string) => void
  onAbrirNc: (dados: { criticidade: NaoConformidade["criticidade"]; prazo: string; descricao: string }) => void
}) {
  const id = useId()
  const [justificativa, setJustificativa] = useState(item.justificativa ?? "")
  const [observacao, setObservacao] = useState(item.observacao ?? "")
  const [mostrarObs, setMostrarObs] = useState(Boolean(item.observacao))
  const [criticidade, setCriticidade] = useState<NaoConformidade["criticidade"]>("media")
  const [prazo, setPrazo] = useState(somarDiasCorridos(HOJE, 7))
  const [descricaoNc, setDescricaoNc] = useState("")
  const jaEnviado = item.resposta !== undefined && (item.sincronizacao === "enviado" || !item.sincronizacao)
  const bloqueioD34 = offline && jaEnviado
  const editavel = podeRegistrar && !bloqueioD34
  const faltaJustificativa = item.resposta === "nao_se_aplica" && !(item.justificativa ?? "").trim()
  const faltaFoto = item.exigeEvidencia && item.resposta !== "nao_se_aplica" && fotosDoItem < 1

  return (
    <li
      className={cn("elev-1 rounded-xl bg-white p-4", (faltaJustificativa || (item.resposta && faltaFoto)) && "ring-2 ring-ouro-700")}
      aria-labelledby={`${id}-titulo`}
    >
      <div className="flex items-start gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-marinho-700 text-xs font-semibold text-white" aria-hidden>
          {indice + 1}
        </span>
        <div className="min-w-0 flex-1">
          <p id={`${id}-titulo`} className="font-semibold text-grafite-800">
            <span className="sr-only">Item {indice + 1}: </span>
            {item.texto}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {item.resposta ? <BadgeSincronizacao situacao={item.sincronizacao ?? "enviado"} /> : null}
            {item.exigeEvidencia ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold",
                  fotosDoItem >= 1 ? "bg-verde-100 text-verde-700" : "bg-ouro-100 text-ouro-700",
                )}
              >
                {fotosDoItem >= 1 ? <CircleCheck className="size-3.5" aria-hidden /> : <TriangleAlert className="size-3.5" aria-hidden />}
                Foto obrigatória: {Math.min(fotosDoItem, 1)} de 1
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <RadioGroup
        value={item.resposta ?? ""}
        onValueChange={(v) => onResponder(v as NonNullable<ItemChecklist["resposta"]>)}
        disabled={!editavel}
        aria-labelledby={`${id}-titulo`}
        className="mt-3 grid gap-2"
      >
        {OPCOES.map((o) => {
          const Icone = o.icone
          const ativo = item.resposta === o.valor
          return (
            <Label
              key={o.valor}
              htmlFor={`${id}-${o.valor}`}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-base font-normal",
                ativo ? o.ativo : "border-grafite-600 bg-white text-grafite-800",
                !editavel && "cursor-not-allowed opacity-70",
              )}
            >
              <RadioGroupItem id={`${id}-${o.valor}`} value={o.valor} />
              <Icone className="size-5" aria-hidden />
              {o.rotulo}
            </Label>
          )
        })}
      </RadioGroup>

      {bloqueioD34 ? (
        <p className="mt-2 flex items-start gap-2 rounded-lg bg-prata-100 px-3 py-2 text-sm text-grafite-800">
          <Lock className="mt-0.5 size-4 shrink-0 text-grafite-600" aria-hidden />
          Este registro já foi enviado. Editar sem conexão fica para a Fase 2 (D34); conecte-se para alterar.
        </p>
      ) : !podeRegistrar && motivoBloqueio ? (
        <p className="mt-2 text-sm text-grafite-600">{motivoBloqueio}</p>
      ) : null}

      {item.resposta === "nao_se_aplica" ? (
        <div className="mt-3 space-y-1.5">
          <Label htmlFor={`${id}-just`}>Justificativa (obrigatória)</Label>
          <Textarea
            id={`${id}-just`}
            value={justificativa}
            disabled={!editavel}
            onChange={(e) => setJustificativa(e.target.value)}
            onBlur={() => {
              if (justificativa.trim() !== (item.justificativa ?? "")) onJustificar(justificativa.trim())
            }}
            aria-invalid={faltaJustificativa}
            aria-describedby={`${id}-just-ajuda`}
            className="min-h-20 text-base"
          />
          <p id={`${id}-just-ajuda`} className={cn("text-xs", faltaJustificativa ? "font-semibold text-ouro-700" : "text-grafite-600")}>
            {faltaJustificativa ? "Informe por que o item não se aplica a esta vistoria." : "Justificativa salva no aparelho."}
          </p>
        </div>
      ) : null}

      {item.resposta === "nao_conforme" ? (
        nc ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-vermelho-100 px-3 py-2 text-sm text-grafite-800">
            <span className="inline-flex items-center gap-1.5">
              <ClipboardPlus className="size-4 text-vermelho-700" aria-hidden /> NC aberta · {CRITICIDADES[nc.criticidade]} · {nc.titulo}
            </span>
            <BadgeSincronizacao situacao={nc.sincronizacao ?? "enviado"} />
          </div>
        ) : editavel ? (
          <fieldset className="mt-3 space-y-3 rounded-lg border-l-4 border-vermelho-700 bg-vermelho-100/60 p-3">
            <legend className="sr-only">Abrir não conformidade para este item</legend>
            <p className="text-sm font-semibold text-grafite-800">Item não conforme: abrir NC ligada a esta vistoria?</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor={`${id}-crit`}>Criticidade</Label>
                <Select value={criticidade} onValueChange={(v) => setCriticidade(v as NaoConformidade["criticidade"])}>
                  <SelectTrigger id={`${id}-crit`} className="h-11 w-full bg-white">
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
              <div className="space-y-1">
                <Label htmlFor={`${id}-prazo`}>Prazo de correção</Label>
                <Input id={`${id}-prazo`} type="date" min={HOJE} value={prazo} onChange={(e) => setPrazo(e.target.value)} className="h-11 bg-white" />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor={`${id}-dnc`}>O que foi encontrado</Label>
              <Textarea id={`${id}-dnc`} value={descricaoNc} onChange={(e) => setDescricaoNc(e.target.value)} className="min-h-16 bg-white text-base" />
            </div>
            <Button
              className="min-h-11 w-full"
              disabled={descricaoNc.trim().length < 5 || prazo < HOJE}
              onClick={() => onAbrirNc({ criticidade, prazo, descricao: descricaoNc.trim() })}
            >
              <ClipboardPlus aria-hidden /> Abrir NC
            </Button>
            <p className="text-xs text-grafite-600">A evidência é a foto deste item. A notificação à contratada é feita depois, na lista de NC.</p>
          </fieldset>
        ) : null
      ) : null}

      <div className="mt-3 flex flex-wrap gap-2">
        {botaoFoto}
        <Button
          variant="outline"
          className="min-h-11"
          aria-expanded={mostrarObs}
          disabled={!editavel && !item.observacao}
          onClick={() => setMostrarObs((m) => !m)}
        >
          <MessageSquareText aria-hidden /> Observação
        </Button>
      </div>
      {mostrarObs ? (
        <div className="mt-2 space-y-1.5">
          <Label htmlFor={`${id}-obs`}>Observação do item</Label>
          <Textarea
            id={`${id}-obs`}
            value={observacao}
            disabled={!editavel}
            onChange={(e) => setObservacao(e.target.value)}
            onBlur={() => {
              if (observacao.trim() !== (item.observacao ?? "")) onObservar(observacao.trim())
            }}
            className="min-h-16 text-base"
          />
        </div>
      ) : null}
    </li>
  )
}
