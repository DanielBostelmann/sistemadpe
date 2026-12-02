import type { Metadata } from "next"
import { TelaOrganograma } from "@/components/organizacao/tela-organograma"

export const metadata: Metadata = { title: "Organograma" }

export default function PaginaOrganograma() {
  return <TelaOrganograma />
}
