import type { Metadata } from "next"
import { TelaLicoes } from "./tela-licoes"

export const metadata: Metadata = { title: "Lições aprendidas" }

export default function PaginaLicoes() {
  return <TelaLicoes />
}
