"use client"

import { useEffect, useState } from "react"

/**
 * O armazém lê o localStorage num efeito depois da primeira renderização.
 * Este sinal fica verdadeiro logo depois, para que um registro criado pelo usuário
 * (id fora da semente) não apareça como "não encontrado" antes da hidratação.
 */
export function useHidratado() {
  const [pronto, setPronto] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setPronto(true), 30)
    return () => window.clearTimeout(t)
  }, [])
  return pronto
}
