import type { Metadata } from "next"
import { TelaAjuda } from "./tela-ajuda"

export const metadata: Metadata = { title: "Ajuda" }

export default function PaginaAjuda() {
  return <TelaAjuda />
}
