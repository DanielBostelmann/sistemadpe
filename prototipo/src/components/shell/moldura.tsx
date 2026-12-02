"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect, type ReactNode } from "react"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { SemPermissao } from "@/components/dpe/comuns"
import { podeAcessar } from "@/lib/dominio/navegacao"
import { useArmazem } from "@/lib/estado/armazem"
import { Cabecalho } from "./cabecalho"
import { MenuLateral } from "./menu-lateral"

/** Layout geral (tela 1 de 07): menu lateral, cabeçalho fixo e área de conteúdo. */
export function Moldura({ children }: { children: ReactNode }) {
  const { sessao } = useArmazem()
  const caminho = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (!sessao.autenticado) router.replace("/login")
  }, [sessao.autenticado, router])

  // Autorização simulada: no sistema real, a verificação acontece no servidor (AGENTS.md, regra 1).
  const permitido = podeAcessar(sessao.perfil, caminho)

  return (
    <SidebarProvider>
      <MenuLateral />
      <SidebarInset className="min-w-0 overflow-x-clip bg-prata-100">
        <Cabecalho />
        <main id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-[1440px] min-w-0 flex-1 px-4 py-6 outline-none md:px-6 lg:px-8">
          {permitido ? children : <SemPermissao />}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
