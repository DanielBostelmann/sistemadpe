import type { Metadata } from "next"
import { FilaTriagem } from "@/components/processos/triagem/fila-triagem"

export const metadata: Metadata = { title: "Triagem" }

export default function PaginaTriagem() {
  return <FilaTriagem />
}
