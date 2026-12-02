"use client"

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react"
import { cn } from "@/lib/utils"

/**
 * Campo de código de 6 dígitos (07, Tela 2): avança o foco a cada dígito,
 * volta com Backspace e aceita colar o código inteiro.
 */
export function CodigoSeisDigitos({
  valor,
  onChange,
  idRotulo,
  idDescricao,
  invalido,
  desabilitado,
}: {
  valor: string
  onChange: (v: string) => void
  idRotulo: string
  idDescricao?: string
  invalido?: boolean
  desabilitado?: boolean
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const digitos = Array.from({ length: 6 }, (_, i) => valor[i] ?? "")

  const focar = (i: number) => refs.current[Math.max(0, Math.min(5, i))]?.focus()

  const definir = (i: number, d: string) => {
    const arr = [...digitos]
    arr[i] = d
    onChange(arr.join("").slice(0, 6))
  }

  const aoColar = (e: ClipboardEvent<HTMLInputElement>) => {
    const texto = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
    if (!texto) return
    e.preventDefault()
    onChange(texto)
    focar(texto.length >= 6 ? 5 : texto.length)
  }

  const aoTeclar = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digitos[i] && i > 0) {
      e.preventDefault()
      definir(i - 1, "")
      focar(i - 1)
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      focar(i - 1)
    } else if (e.key === "ArrowRight") {
      e.preventDefault()
      focar(i + 1)
    }
  }

  return (
    <div role="group" aria-labelledby={idRotulo} aria-describedby={idDescricao} className="flex items-center justify-center gap-1.5 sm:gap-2">
      {digitos.map((d, i) => (
        <span key={i} className="contents">
          {i === 3 ? (
            <span className="px-0.5 text-lg font-semibold text-grafite-600" aria-hidden>
              –
            </span>
          ) : null}
          <input
            ref={(el) => {
              refs.current[i] = el
            }}
            value={d}
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            autoComplete={i === 0 ? "one-time-code" : "off"}
            aria-label={`Dígito ${i + 1} de 6`}
            aria-invalid={invalido || undefined}
            disabled={desabilitado}
            onPaste={aoColar}
            onKeyDown={(e) => aoTeclar(i, e)}
            onChange={(e) => {
              const novo = e.target.value.replace(/\D/g, "").slice(-1)
              definir(i, novo)
              if (novo && i < 5) focar(i + 1)
            }}
            className={cn(
              "h-12 w-9 rounded-lg border bg-white text-center text-xl font-semibold text-marinho-900 tabular transition-colors outline-none sm:h-14 sm:w-11",
              "focus-visible:border-royal-600 focus-visible:ring-3 focus-visible:ring-royal-600/25",
              invalido ? "border-vermelho-700" : "border-grafite-600",
            )}
          />
        </span>
      ))}
    </div>
  )
}
