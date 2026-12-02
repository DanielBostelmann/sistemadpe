import type { Metadata } from "next"
import { TelaNotificacoes } from "./tela-notificacoes"

export const metadata: Metadata = { title: "Notificações" }

export default function PaginaNotificacoes() {
  return <TelaNotificacoes />
}
