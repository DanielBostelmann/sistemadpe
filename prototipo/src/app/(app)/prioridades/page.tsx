import type { Metadata } from "next"
import { Prioridades } from "@/components/gestao/prioridades"

export const metadata: Metadata = { title: "Prioridades" }

export default function Pagina() {
  return <Prioridades />
}
