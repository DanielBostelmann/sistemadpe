import type { Metadata } from "next"
import { Suspense } from "react"
import { EsqueletoPagina } from "@/components/processos/comuns"
import { PaginaProcesso } from "@/components/processos/detalhe/pagina-processo"
import { PROCESSOS } from "@/lib/dados/semente"

export const metadata: Metadata = { title: "Acompanhar solicitação" }

/**
 * Acompanhamento pelo demandante: a mesma página do processo, na visão reduzida da unidade
 * (sem notas internas, sem tarefas e sem auditoria). Mesma estratégia de rota dinâmica de /processos/[id].
 */
export function generateStaticParams() {
  return PROCESSOS.map((p) => ({ id: p.id }))
}

export default function AcompanharSolicitacao() {
  return (
    <Suspense fallback={<EsqueletoPagina />}>
      <PaginaProcesso contexto="solicitacoes" />
    </Suspense>
  )
}
