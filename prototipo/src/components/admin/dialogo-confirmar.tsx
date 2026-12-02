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

/** Confirmação de ato relevante: repete o efeito em uma frase antes de confirmar (07, seção 2.8; PRD 11.7). */
export function DialogoConfirmar({
  gatilho,
  titulo,
  efeito,
  rotuloConfirmar = "Confirmar",
  destrutivo,
  onConfirmar,
  children,
}: {
  gatilho: ReactNode
  titulo: string
  efeito: string
  rotuloConfirmar?: string
  destrutivo?: boolean
  onConfirmar: () => void
  children?: ReactNode
}) {
  const [aberto, setAberto] = useState(false)
  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>{gatilho}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
          <DialogDescription>{efeito}</DialogDescription>
        </DialogHeader>
        {children}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setAberto(false)}>
            Cancelar
          </Button>
          <Button
            type="button"
            className={destrutivo ? "bg-vermelho-700 text-white hover:bg-vermelho-700 hover:shadow-[var(--shadow-elev-2)]" : undefined}
            onClick={() => {
              onConfirmar()
              setAberto(false)
            }}
          >
            {rotuloConfirmar}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
