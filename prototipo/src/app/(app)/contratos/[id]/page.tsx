import type { Metadata } from "next"
import { Suspense } from "react"
import { DetalheContrato } from "@/components/contratos/detalhe-contrato"
import { CONTRATOS } from "@/lib/dados/semente"

export const metadata: Metadata = { title: "Contrato" }

/** Rota estática por contrato da semente; o conteúdo vem do armazém no cliente (CONVENCOES.md). */
export function generateStaticParams() {
  return CONTRATOS.map((c) => ({ id: c.id }))
}

export default function PaginaContrato() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white/60" aria-label="Carregando" />}>
      <DetalheContrato />
    </Suspense>
  )
}
