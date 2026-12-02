import type { Metadata } from "next"
import { Relatorios } from "@/components/gestao/relatorios"

export const metadata: Metadata = { title: "Indicadores e relatórios" }

export default function Pagina() {
  return <Relatorios />
}
