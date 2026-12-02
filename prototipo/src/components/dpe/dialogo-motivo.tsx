"use client"

import { useState, type ReactNode } from "react"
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
import { Textarea } from "@/components/ui/textarea"
import { HOJE } from "@/lib/dominio/regras"

/**
 * Diálogo de motivo e prazo (07, seção 2.8): obrigatório ao entrar em espera,
 * suspensão ou sobrestamento, ao pular ou repetir etapa e ao reatribuir (D10, RF-032, RF-035).
 * O botão de confirmar só habilita com os campos válidos.
 */
export function DialogoMotivo({
  gatilho,
  titulo,
  descricao,
  exigePrazo,
  rotuloPrazo = "Prazo",
  rotuloConfirmar = "Confirmar",
  efeito,
  onConfirmar,
  extra,
}: {
  gatilho: ReactNode
  titulo: string
  descricao?: string
  exigePrazo?: boolean
  rotuloPrazo?: string
  rotuloConfirmar?: string
  /** Frase que repete o efeito do ato (PRD 11.7). */
  efeito?: string
  onConfirmar: (motivo: string, prazo?: string) => void
  extra?: ReactNode
}) {
  const [aberto, setAberto] = useState(false)
  const [motivo, setMotivo] = useState("")
  const [prazo, setPrazo] = useState("")
  const valido = motivo.trim().length >= 5 && (!exigePrazo || (prazo && prazo >= HOJE))
  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>{gatilho}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
          {descricao ? <DialogDescription>{descricao}</DialogDescription> : null}
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!valido) return
            onConfirmar(motivo.trim(), prazo || undefined)
            setAberto(false)
            setMotivo("")
            setPrazo("")
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="motivo">Motivo (obrigatório)</Label>
            <Textarea
              id="motivo"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Explique o motivo em uma ou duas frases"
              aria-describedby="motivo-ajuda"
              required
            />
            <p id="motivo-ajuda" className="text-xs text-grafite-600">
              Mínimo de 5 caracteres. O motivo fica registrado na linha do tempo e na auditoria.
            </p>
          </div>
          {exigePrazo ? (
            <div className="space-y-1.5">
              <Label htmlFor="prazo">{rotuloPrazo} (obrigatório)</Label>
              <Input id="prazo" type="date" min={HOJE} value={prazo} onChange={(e) => setPrazo(e.target.value)} required />
            </div>
          ) : null}
          {extra}
          {efeito ? <p className="rounded-md bg-prata-100 p-3 text-sm text-grafite-800">{efeito}</p> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!valido}>
              {rotuloConfirmar}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
