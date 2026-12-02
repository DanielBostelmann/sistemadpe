"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import { ChevronLeft, Wifi, WifiOff } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** Contêiner do modo de campo: coluna única de até 480 px, sem vidro, sem gradiente, elevação 0 e 1 (07, tela 8). */
export function ContainerCampo({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[480px] text-base">{children}</div>
}

export function ChipConexao({ offline }: { offline: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex min-h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold",
        offline ? "bg-ouro-500 text-marinho-900" : "bg-verde-100 text-verde-700",
      )}
    >
      {offline ? <WifiOff className="size-3.5" aria-hidden /> : <Wifi className="size-3.5" aria-hidden />}
      {offline ? "Offline" : "Online"}
    </span>
  )
}

/** Barra superior marinho-900 com texto branco e o chip de conexão sempre visível. */
export function BarraCampo({
  titulo,
  subtitulo,
  voltar,
  offline,
  children,
}: {
  titulo: string
  subtitulo?: ReactNode
  voltar?: { href: string; rotulo: string }
  offline: boolean
  children?: ReactNode
}) {
  return (
    <header className="superficie-marinho rounded-t-xl bg-marinho-900 px-3 py-3 text-white">
      <div className="flex items-center gap-2">
        {voltar ? (
          <Link
            href={voltar.href}
            className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-marinho-800"
            aria-label={voltar.rotulo}
          >
            <ChevronLeft className="size-5" aria-hidden />
          </Link>
        ) : null}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg leading-6 font-semibold">{titulo}</h1>
          {subtitulo ? <p className="truncate text-sm text-celeste-200">{subtitulo}</p> : null}
        </div>
        <ChipConexao offline={offline} />
      </div>
      {children}
    </header>
  )
}

/** Interruptor de demonstração para simular a perda de conexão (preferencias.offlineSimulado). */
export function InterruptorConexao({ offline, onAlternar }: { offline: boolean; onAlternar: (semConexao: boolean) => void }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3 rounded-lg bg-marinho-800 px-3 py-2">
      <label htmlFor="simular-offline" className="text-sm text-white">
        Simular sem conexão
        <span className="block text-xs text-celeste-200">Demonstração do uso offline (D34)</span>
      </label>
      <Switch id="simular-offline" checked={offline} onCheckedChange={onAlternar} className="data-checked:bg-ouro-500 data-unchecked:bg-prata-500" />
    </div>
  )
}

/** Região de anúncios de sincronização para leitores de tela (07, tela 8, acessibilidade). */
export function AnuncioCampo({ texto }: { texto: string }) {
  return (
    <p aria-live="polite" role="status" className={cn("text-sm", texto ? "rounded-lg bg-celeste-200/50 px-3 py-2 text-marinho-900" : "sr-only")}>
      {texto}
    </p>
  )
}
