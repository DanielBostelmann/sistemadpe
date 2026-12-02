import type { Metadata } from "next"
import { Suspense } from "react"
import { EsqueletoPagina } from "@/components/processos/comuns"
import { NovaSolicitacao } from "@/components/processos/solicitacao/formulario-solicitacao"

export const metadata: Metadata = { title: "Nova solicitação" }

/** O formulário lê `?rascunho=` com useSearchParams; por isso o Suspense. */
export default function PaginaNovaSolicitacao() {
  return (
    <Suspense fallback={<EsqueletoPagina />}>
      <NovaSolicitacao />
    </Suspense>
  )
}
