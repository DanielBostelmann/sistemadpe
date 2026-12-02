import type { Metadata } from "next"
import { TelaAdministracao } from "@/components/admin/tela-administracao"

export const metadata: Metadata = { title: "Administração" }

export default function PaginaAdministracao() {
  return <TelaAdministracao />
}
