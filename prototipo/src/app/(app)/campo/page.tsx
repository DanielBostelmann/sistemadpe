import type { Metadata } from "next"
import { AgendaCampo } from "@/components/campo/agenda-campo"

export const metadata: Metadata = { title: "Campo" }

export default function PaginaCampo() {
  return <AgendaCampo />
}
