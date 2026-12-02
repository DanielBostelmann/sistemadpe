import type { Metadata } from "next"
import { ItensCompartilhados } from "@/components/contratos/itens-compartilhados"

export const metadata: Metadata = { title: "Itens compartilhados" }

export default function PaginaCompartilhados() {
  return <ItensCompartilhados />
}
