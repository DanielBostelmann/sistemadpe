import type { Metadata } from "next"
import { Suspense } from "react"
import { ExecucaoVistoria } from "@/components/campo/execucao-vistoria"
import { VISTORIAS } from "@/lib/dados/semente"

export const metadata: Metadata = { title: "Vistoria em campo" }

/** Rota estática por vistoria da semente; o conteúdo vem do armazém no cliente (CONVENCOES.md). */
export function generateStaticParams() {
  return VISTORIAS.map((v) => ({ id: v.id }))
}

export default function PaginaVistoria() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white/60" aria-label="Carregando" />}>
      <ExecucaoVistoria />
    </Suspense>
  )
}
