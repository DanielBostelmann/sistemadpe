import type { Metadata } from "next"
import { BibliotecaDocumentos } from "@/components/processos/biblioteca-documentos"

export const metadata: Metadata = { title: "Documentos" }

export default function PaginaDocumentos() {
  return <BibliotecaDocumentos />
}
