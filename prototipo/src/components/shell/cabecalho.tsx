"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import {
  Accessibility,
  Bell,
  CircleUserRound,
  FlaskConical,
  LogOut,
  RotateCcw,
  Search,
  Users,
  WifiOff,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { AvatarUsuario } from "@/components/dpe/comuns"
import { cn } from "@/lib/utils"
import { itensDoPerfil, podeAcessar } from "@/lib/dominio/navegacao"
import { formatarDataHora } from "@/lib/dominio/regras"
import { PERFIS, PERFIS_EXTERNOS, type Perfil } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"

function BuscaGlobal() {
  const [aberta, setAberta] = useState(false)
  const router = useRouter()
  const { dados, sessao } = useArmazem()
  const { unidadePorId } = useConsultas()
  const externo = PERFIS_EXTERNOS.includes(sessao.perfil) || sessao.perfil === "DEM"

  useEffect(() => {
    const atalho = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setAberta((a) => !a)
      }
    }
    window.addEventListener("keydown", atalho)
    return () => window.removeEventListener("keydown", atalho)
  }, [])

  // Externos e demandantes não têm busca geral (D42, 04 T-04).
  const processos = externo ? [] : dados.processos
  const telas = itensDoPerfil(sessao.perfil)

  return (
    <>
      <button
        type="button"
        onClick={() => setAberta(true)}
        className="flex h-10 w-full max-w-md items-center gap-2 rounded-lg border border-grafite-600/40 bg-white px-3 text-left text-sm text-grafite-600 transition-colors hover:border-grafite-600"
        aria-label="Abrir busca global"
      >
        <Search className="size-4" aria-hidden />
        <span className="flex-1 truncate">{externo ? "Buscar telas…" : "Buscar nº DPE, SEI, unidade ou palavra-chave…"}</span>
        <kbd className="hidden rounded border border-prata-300 bg-prata-100 px-1.5 text-[0.7rem] font-medium text-grafite-600 sm:inline">
          Ctrl K
        </kbd>
      </button>
      <CommandDialog open={aberta} onOpenChange={setAberta} title="Busca global" description="Busque processos e telas">
        <CommandInput placeholder="Digite o número, título, unidade ou tela…" />
        <CommandList>
          <CommandEmpty>Nenhum resultado. Tente outro termo.</CommandEmpty>
          {processos.length ? (
            <CommandGroup heading="Processos e solicitações">
              {processos.map((p) => (
                <CommandItem
                  key={p.id}
                  value={`${p.numero ?? ""} ${p.protocolo} ${p.sei ?? ""} ${p.titulo} ${unidadePorId(p.unidadeDemandanteId)?.sigla ?? ""} ${p.municipio}`}
                  onSelect={() => {
                    setAberta(false)
                    router.push(`/processos/${p.id}`)
                  }}
                >
                  <span className="font-mono text-xs text-royal-600">{p.numero ?? p.protocolo}</span>
                  <span className="truncate">{p.titulo}</span>
                  <span className="ml-auto text-xs text-grafite-600">{unidadePorId(p.unidadeDemandanteId)?.sigla}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}
          <CommandGroup heading="Telas">
            {telas.map((t) => (
              <CommandItem
                key={t.href}
                value={`${t.rotulo} ${t.descricao}`}
                onSelect={() => {
                  setAberta(false)
                  router.push(t.href)
                }}
              >
                {t.rotulo}
                <span className="ml-auto text-xs text-grafite-600">{t.descricao}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}

function CentralNotificacoes() {
  const { dados, usuario, atualizar, sessao } = useArmazem()
  const base = sessao.perfil === "DEM" ? "/solicitacoes" : "/processos"
  const minhas = useMemo(
    () => dados.notificacoes.filter((n) => n.usuarioId === usuario.id).sort((a, b) => (a.data < b.data ? 1 : -1)),
    [dados.notificacoes, usuario.id],
  )
  const naoLidas = minhas.filter((n) => !n.lida).length
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notificações: ${naoLidas} não lidas`}>
          <Bell className="size-5 text-marinho-900" aria-hidden />
          {naoLidas ? (
            <span className="absolute -top-0.5 -right-0.5 grid min-w-5 place-items-center rounded-full bg-vermelho-700 px-1 text-[0.7rem] font-bold text-white motion-safe:animate-[pulse_1.5s_ease-in-out_1]">
              {naoLidas}
            </span>
          ) : null}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Notificações</SheetTitle>
          <SheetDescription>
            Avisos fora da plataforma mostram só o número do processo e o tipo do evento (D35).
          </SheetDescription>
        </SheetHeader>
        <div className="flex items-center justify-between px-4">
          <span className="text-sm text-grafite-600">{naoLidas} não lidas</span>
          <Button
            variant="ghost"
            size="sm"
            disabled={!naoLidas}
            onClick={() =>
              atualizar((d) => ({
                ...d,
                notificacoes: d.notificacoes.map((n) => (n.usuarioId === usuario.id ? { ...n, lida: true } : n)),
              }))
            }
          >
            Marcar todas como lidas
          </Button>
        </div>
        <ul className="flex-1 space-y-2 overflow-y-auto px-4 pb-4">
          {minhas.length === 0 ? <li className="text-sm text-grafite-600">Nenhuma notificação.</li> : null}
          {minhas.map((n) => (
            <li key={n.id}>
              <Link
                href={n.processoId ? `${base}/${n.processoId}` : "/notificacoes"}
                onClick={() =>
                  atualizar((d) => ({
                    ...d,
                    notificacoes: d.notificacoes.map((x) => (x.id === n.id ? { ...x, lida: true } : x)),
                  }))
                }
                className={cn(
                  "card-interativo block rounded-lg border p-3",
                  n.lida ? "border-prata-300 bg-white" : "border-royal-600/40 bg-celeste-200/30",
                )}
              >
                <span className="flex items-center gap-2 text-xs">
                  {n.urgente ? (
                    <span className="rounded bg-vermelho-700 px-1.5 py-0.5 font-semibold text-white">Urgente</span>
                  ) : null}
                  {!n.lida ? <span className="font-semibold text-royal-600">Não lida</span> : null}
                  <span className="ml-auto text-grafite-600">{formatarDataHora(n.data)}</span>
                </span>
                <span className="mt-1 block text-sm font-semibold text-grafite-800">{n.tipo}</span>
                <span className="block font-mono text-xs text-grafite-600">{n.processoNumero}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="border-t p-4">
          <Button asChild variant="outline" className="w-full">
            <Link href="/notificacoes">Ver central de notificações</Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function MenuPerfil() {
  const { sessao, usuario, dados, trocarPerfil, preferencias, definirPreferencias, restaurar, sair } = useArmazem()
  const router = useRouter()
  const ordemPerfis = Object.keys(PERFIS) as Perfil[]
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-prata-100"
          aria-label="Menu do perfil e troca de perfil de demonstração"
        >
          <AvatarUsuario usuario={usuario} />
          <span className="hidden leading-tight md:block">
            <span className="block text-sm font-semibold text-marinho-900">
              {usuario.posto} {usuario.nome}
            </span>
            <span className="block text-xs text-grafite-600">{PERFIS[sessao.perfil]}</span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center gap-2">
          <FlaskConical className="size-4 text-royal-600" aria-hidden /> Ver como (perfil de demonstração)
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={sessao.perfil}
          onValueChange={(v) => {
            trocarPerfil(v as Perfil)
            toast.success(`Agora você vê a plataforma como: ${PERFIS[v as Perfil]}`)
            router.push("/inicio")
          }}
        >
          {ordemPerfis.map((p) => {
            const exemplo = dados.usuarios.find((x) => x.perfis.includes(p))
            return (
              <DropdownMenuRadioItem key={p} value={p} className="py-1.5">
                <span className="flex w-full items-center justify-between gap-2">
                  <span>{PERFIS[p]}</span>
                  {PERFIS_EXTERNOS.includes(p) ? (
                    <span className="rounded bg-prata-100 px-1.5 text-[0.65rem] font-semibold text-grafite-600">externo</span>
                  ) : null}
                </span>
                <span className="sr-only">{exemplo?.nome}</span>
              </DropdownMenuRadioItem>
            )
          })}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="flex items-center gap-2">
          <Accessibility className="size-4 text-royal-600" aria-hidden /> Acessibilidade
        </DropdownMenuLabel>
        <div className="space-y-3 px-2 py-1.5" onKeyDown={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm">Tamanho do texto</span>
            <div className="flex gap-1" role="group" aria-label="Tamanho do texto">
              {([100, 112.5, 125] as const).map((e) => (
                <Button
                  key={e}
                  size="sm"
                  variant={preferencias.escalaFonte === e ? "default" : "outline"}
                  aria-pressed={preferencias.escalaFonte === e}
                  onClick={() => definirPreferencias({ escalaFonte: e })}
                >
                  {e === 100 ? "A" : e === 112.5 ? "A+" : "A++"}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="reduzir" className="text-sm font-normal">
              Reduzir movimento
            </Label>
            <Switch
              id="reduzir"
              checked={preferencias.reduzirMovimento}
              onCheckedChange={(v) => definirPreferencias({ reduzirMovimento: v })}
            />
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/ajuda">
            <CircleUserRound aria-hidden /> Guia rápido do meu perfil
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            restaurar()
            toast.success("Dados de demonstração restaurados")
            router.push("/inicio")
          }}
        >
          <RotateCcw aria-hidden /> Restaurar dados de demonstração
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            sair()
            router.push("/login")
          }}
        >
          <LogOut aria-hidden /> Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function Cabecalho() {
  const { preferencias, sessao } = useArmazem()
  return (
    <>
      <div className="flex items-center justify-center gap-2 bg-marinho-900 px-4 py-1 text-center text-xs text-celeste-200">
        <FlaskConical className="size-3.5 shrink-0 text-ouro-500" aria-hidden />
        <span className="min-w-0">
          <span className="hidden sm:inline">Protótipo de demonstração · todos os dados são fictícios · </span>
          <span className="sm:hidden">Demonstração · dados fictícios · </span>
          perfil: <strong className="text-white">{PERFIS[sessao.perfil]}</strong>
        </span>
        {preferencias.offlineSimulado ? (
          <span className="ml-2 inline-flex items-center gap-1 rounded bg-ouro-500 px-1.5 font-semibold text-marinho-900">
            <WifiOff className="size-3" aria-hidden /> sem conexão (simulado)
          </span>
        ) : null}
      </div>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-prata-300 bg-white/90 px-4 backdrop-blur supports-[backdrop-filter]:bg-white/80 md:px-6">
        <SidebarTrigger className="text-marinho-900" aria-label="Recolher ou expandir menu" />
        <div className="flex min-w-0 flex-1 items-center">
          <BuscaGlobal />
        </div>
        <div className="flex items-center gap-1.5">
          {podeAcessar(sessao.perfil, "/organograma") ? (
            <Button asChild variant="ghost" size="sm" className="hidden lg:inline-flex">
              <Link href="/organograma">
                <Users aria-hidden /> Equipe
              </Link>
            </Button>
          ) : null}
          <CentralNotificacoes />
          <MenuPerfil />
        </div>
      </header>
    </>
  )
}
