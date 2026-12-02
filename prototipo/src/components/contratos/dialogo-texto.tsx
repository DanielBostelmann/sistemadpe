"use client"

import { useId, useState, type ReactNode } from "react"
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
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

/**
 * Diálogo com um texto obrigatório e rótulo próprio (resposta, resultado da verificação,
 * manifestação). Para motivo e prazo de estado, use `DialogoMotivo` da base.
 */
export function DialogoTexto({
  gatilho,
  titulo,
  descricao,
  rotulo,
  ajuda,
  minimo = 5,
  rotuloConfirmar = "Confirmar",
  efeito,
  extra,
  podeConfirmar = true,
  onConfirmar,
}: {
  gatilho: ReactNode
  titulo: string
  descricao?: string
  rotulo: string
  ajuda?: string
  minimo?: number
  rotuloConfirmar?: string
  efeito?: string
  extra?: ReactNode
  podeConfirmar?: boolean
  onConfirmar: (texto: string) => void
}) {
  const [aberto, setAberto] = useState(false)
  const [texto, setTexto] = useState("")
  const id = useId()
  const valido = texto.trim().length >= minimo && podeConfirmar
  return (
    <Dialog
      open={aberto}
      onOpenChange={(a) => {
        setAberto(a)
        if (!a) setTexto("")
      }}
    >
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
            onConfirmar(texto.trim())
            setAberto(false)
            setTexto("")
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-texto`}>{rotulo} (obrigatório)</Label>
            <Textarea
              id={`${id}-texto`}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              aria-describedby={`${id}-ajuda`}
              required
              className="min-h-24"
            />
            <p id={`${id}-ajuda`} className="text-xs text-grafite-600">
              {ajuda ?? `Mínimo de ${minimo} caracteres. O texto fica registrado no histórico e na auditoria.`}
            </p>
          </div>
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
