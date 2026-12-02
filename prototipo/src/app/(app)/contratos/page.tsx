import type { Metadata } from "next"
import { ListaContratos } from "@/components/contratos/lista-contratos"

export const metadata: Metadata = { title: "Contratos e obras" }

export default function PaginaContratos() {
  return <ListaContratos />
}
