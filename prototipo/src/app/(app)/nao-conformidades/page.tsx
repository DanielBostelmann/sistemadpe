import type { Metadata } from "next"
import { Suspense } from "react"
import { ListaNcs } from "@/components/contratos/lista-ncs"

export const metadata: Metadata = { title: "Não conformidades" }

export default function PaginaNaoConformidades() {
  return (
    <Suspense fallback={<p className="text-sm text-grafite-600">Carregando não conformidades…</p>}>
      <ListaNcs />
    </Suspense>
  )
}
