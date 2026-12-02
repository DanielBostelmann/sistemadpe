import type { Metadata } from "next"
import { MeuTrabalho } from "@/components/gestao/meu-trabalho"

export const metadata: Metadata = { title: "Meu trabalho" }

export default function Pagina() {
  return <MeuTrabalho />
}
