"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { itensDoPerfil, type ItemNavegacao } from "@/lib/dominio/navegacao"
import { useArmazem } from "@/lib/estado/armazem"
import { ICONES_NAV } from "./icones"

export function Marca({ compacta }: { compacta?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-ouro-500 to-[#b8860b] text-sm font-black tracking-tight text-marinho-900 shadow-[0_6px_18px_-6px_rgba(212,164,33,.7)]"
        aria-hidden
      >
        DPE
      </span>
      {!compacta ? (
        <span className="leading-tight">
          <span className="block text-sm font-semibold tracking-wide text-white">DPE · PMRO</span>
          <span className="block text-xs text-prata-300">Projetos Estruturais</span>
        </span>
      ) : null}
    </div>
  )
}

export function MenuLateral() {
  const { sessao, dados, usuario } = useArmazem()
  const caminho = usePathname()
  const itens = itensDoPerfil(sessao.perfil)
  const grupos = itens.reduce<Record<string, ItemNavegacao[]>>((acc, i) => {
    ;(acc[i.grupo] ??= []).push(i)
    return acc
  }, {})
  const naoLidas = dados.notificacoes.filter((n) => n.usuarioId === usuario.id && !n.lida).length
  const emTriagem = dados.processos.filter((p) => ["enviado", "em_triagem"].includes(p.estado)).length

  const ativo = (href: string) => {
    const candidatos = itens.filter((i) => caminho === i.href || caminho.startsWith(`${i.href}/`))
    const melhor = candidatos.sort((a, b) => b.href.length - a.href.length)[0]
    return melhor?.href === href
  }

  return (
    <Sidebar collapsible="icon" aria-label="Menu principal">
      <SidebarHeader className="px-3 pt-4 pb-3">
        <Link href="/inicio" className="rounded-lg outline-none group-data-[collapsible=icon]:mx-auto" aria-label="Ir para o início">
          <span className="group-data-[collapsible=icon]:hidden">
            <Marca />
          </span>
          <span className="hidden group-data-[collapsible=icon]:block">
            <Marca compacta />
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="pb-4">
        {Object.entries(grupos).map(([grupo, lista]) => (
          <SidebarGroup key={grupo}>
            <SidebarGroupLabel className="text-[0.7rem] font-semibold tracking-[0.12em] text-prata-300 uppercase">
              {grupo}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {lista.map((item) => {
                  const Icone = ICONES_NAV[item.icone]
                  const marcado = ativo(item.href)
                  const contagem = item.href === "/notificacoes" ? naoLidas : item.href === "/triagem" ? emTriagem : 0
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={marcado}
                        tooltip={item.rotulo}
                        className="relative h-10 text-[0.92rem] text-prata-100 hover:bg-marinho-700 hover:text-white data-[active=true]:bg-marinho-700 data-[active=true]:font-semibold data-[active=true]:text-white"
                      >
                        <Link href={item.href} aria-current={marcado ? "page" : undefined}>
                          {marcado ? (
                            <span className="absolute top-2 bottom-2 left-0 w-1 rounded-r bg-ouro-500" aria-hidden />
                          ) : null}
                          {Icone ? <Icone className={marcado ? "text-ouro-500" : "text-celeste-200"} aria-hidden /> : null}
                          <span>{item.rotulo}</span>
                        </Link>
                      </SidebarMenuButton>
                      {contagem > 0 ? (
                        <SidebarMenuBadge className="bg-ouro-500 font-semibold text-marinho-900">
                          {contagem}
                          <span className="sr-only"> pendentes</span>
                        </SidebarMenuBadge>
                      ) : null}
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="border-t border-marinho-700 p-3 text-xs text-prata-300 group-data-[collapsible=icon]:hidden">
        <p className="font-semibold text-celeste-200">Ambiente de demonstração</p>
        <p>Protótipo com dados fictícios · v0.1</p>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
