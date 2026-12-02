import type { Metadata } from "next"
import { Suspense } from "react"
import { EsqueletoPagina } from "@/components/processos/comuns"
import { TabelaProcessos } from "@/components/processos/tabela-processos"

export const metadata: Metadata = { title: "Processos" }

/** Lista de processos (07, seção 2.2). A tela lê `?filtro=` e os filtros da URL com useSearchParams, por isso o Suspense. */
export default function PaginaProcessos() {
  return (
    <Suspense fallback={<EsqueletoPagina />}>
      <TabelaProcessos />
    </Suspense>
  )
}
