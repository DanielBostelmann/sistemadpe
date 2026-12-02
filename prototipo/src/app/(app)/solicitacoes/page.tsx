import type { Metadata } from "next"
import { MinhasSolicitacoes } from "@/components/processos/minhas-solicitacoes"

export const metadata: Metadata = { title: "Minhas solicitações" }

export default function PaginaMinhasSolicitacoes() {
  return <MinhasSolicitacoes />
}
