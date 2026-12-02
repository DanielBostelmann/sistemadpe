import type { Metadata } from "next"
import { Equipe } from "@/components/gestao/equipe"

export const metadata: Metadata = { title: "Equipe e carga" }

export default function Pagina() {
  return <Equipe />
}
