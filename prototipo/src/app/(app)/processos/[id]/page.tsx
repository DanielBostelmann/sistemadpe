import type { Metadata } from "next"
import { Suspense } from "react"
import { EsqueletoPagina } from "@/components/processos/comuns"
import { PaginaProcesso } from "@/components/processos/detalhe/pagina-processo"
import { PROCESSOS } from "@/lib/dados/semente"

export const metadata: Metadata = { title: "Processo" }

/**
 * Com cacheComponents, `dynamicParams` não está disponível (docs do Next 16.4). Os ids da semente são
 * pré-renderizados aqui; um id criado no navegador (solicitação nova) não está na lista e é resolvido
 * na requisição: o Suspense abaixo vira a casca estática e o componente de cliente lê o id com useParams.
 */
export function generateStaticParams() {
  return PROCESSOS.map((p) => ({ id: p.id }))
}

export default function PaginaDoProcesso() {
  return (
    <Suspense fallback={<EsqueletoPagina />}>
      <PaginaProcesso />
    </Suspense>
  )
}
