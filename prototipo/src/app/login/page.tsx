import type { Metadata } from "next"
import { TelaLogin } from "./tela-login"

export const metadata: Metadata = {
  title: "Entrar",
  description: "Acesso à Plataforma DPE · PMRO (protótipo com dados fictícios).",
}

export default function PaginaLogin() {
  return <TelaLogin />
}
