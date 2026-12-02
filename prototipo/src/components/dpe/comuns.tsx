"use client"

import Link from "next/link"
import { AlarmClock, ChevronRight, Clock, EyeOff, Inbox, ShieldX, TriangleAlert, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { descreverPrazo } from "@/lib/dominio/regras"
import { NATUREZAS_PRAZO, type NaturezaPrazo, type Usuario } from "@/lib/dominio/tipos"
import { Entrada } from "./movimento"

/** Cabeçalho de página com trilha, título, descrição e ações. */
export function CabecalhoPagina({
  titulo,
  descricao,
  trilha,
  acoes,
  faixa,
  children,
}: {
  titulo: ReactNode
  descricao?: ReactNode
  trilha?: { rotulo: string; href?: string }[]
  acoes?: ReactNode
  /** Faixa institucional escura com gradiente (07, seção 1.9). */
  faixa?: boolean
  children?: ReactNode
}) {
  return (
    <header
      className={cn(
        "relative",
        faixa && "faixa-marinho superficie-marinho overflow-hidden rounded-2xl px-6 py-7 text-white md:px-8",
      )}
    >
      {faixa ? <div className="grade-sutil pointer-events-none absolute inset-0" aria-hidden /> : null}
      {faixa ? (
        <div
          className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-royal-600/25 blur-3xl"
          aria-hidden
        />
      ) : null}
      <div className="relative">
        {trilha?.length ? (
          <nav aria-label="Trilha de navegação" className="mb-2">
            <ol className={cn("flex flex-wrap items-center gap-1 text-sm", faixa ? "text-prata-300" : "text-grafite-600")}>
              {trilha.map((t, i) => (
                <li key={`${t.rotulo}-${i}`} className="flex items-center gap-1">
                  {t.href ? (
                    <Link href={t.href} className="underline-offset-4 hover:underline">
                      {t.rotulo}
                    </Link>
                  ) : (
                    <span aria-current="page">{t.rotulo}</span>
                  )}
                  {i < trilha.length - 1 ? <ChevronRight className="size-3.5" aria-hidden /> : null}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className={cn("text-2xl leading-8 font-semibold tracking-tight", faixa ? "text-white" : "text-marinho-900")}>
              {titulo}
            </h1>
            {descricao ? (
              <p className={cn("mt-1 max-w-3xl", faixa ? "text-celeste-200" : "text-grafite-600")}>{descricao}</p>
            ) : null}
          </div>
          {acoes ? <div className="flex flex-wrap items-center gap-2">{acoes}</div> : null}
        </div>
        {children}
      </div>
    </header>
  )
}

/** Bloco padrão (card) com título e ações. */
export function Bloco({
  titulo,
  descricao,
  acoes,
  children,
  className,
  indice,
  icone: Icone,
}: {
  titulo?: ReactNode
  descricao?: ReactNode
  acoes?: ReactNode
  children: ReactNode
  className?: string
  indice?: number
  icone?: LucideIcon
}) {
  return (
    <Entrada indice={indice} className={cn("elev-1 rounded-xl bg-white", className)}>
      {titulo ? (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-prata-100 px-5 py-4">
          <div className="flex items-start gap-2.5">
            {Icone ? (
              <span className="mt-0.5 grid size-8 place-items-center rounded-lg bg-prata-100 text-marinho-700">
                <Icone className="size-4" aria-hidden />
              </span>
            ) : null}
            <div>
              <h2 className="text-base leading-6 font-semibold text-marinho-900">{titulo}</h2>
              {descricao ? <p className="text-sm text-grafite-600">{descricao}</p> : null}
            </div>
          </div>
          {acoes ? <div className="flex flex-wrap items-center gap-2">{acoes}</div> : null}
        </div>
      ) : null}
      <div className="p-5">{children}</div>
    </Entrada>
  )
}

/** Prazo com texto relativo e natureza (07, seção 2.8). */
export function Prazo({ data, natureza, className }: { data?: string; natureza?: NaturezaPrazo; className?: string }) {
  const { texto, tom } = descreverPrazo(data)
  const Icone = tom === "vencido" ? AlarmClock : tom === "hoje" ? Clock : null
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-sm tabular",
        tom === "vencido" ? "font-semibold text-vermelho-700" : tom === "hoje" ? "font-semibold text-ouro-700" : "text-grafite-800",
        className,
      )}
    >
      {Icone ? <Icone className="size-3.5" aria-hidden /> : null}
      {texto}
      {natureza ? <span className="font-normal text-grafite-600">· {NATUREZAS_PRAZO[natureza]}</span> : null}
    </span>
  )
}

export function EstadoVazio({
  titulo,
  descricao,
  acao,
  icone: Icone = Inbox,
}: {
  titulo: string
  descricao?: string
  acao?: ReactNode
  icone?: LucideIcon
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-prata-300 bg-white/60 px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-prata-100 text-marinho-700">
        <Icone className="size-6" aria-hidden />
      </span>
      <p className="font-semibold text-marinho-900">{titulo}</p>
      {descricao ? <p className="max-w-md text-sm text-grafite-600">{descricao}</p> : null}
      {acao}
    </div>
  )
}

export function SemPermissao({ motivo }: { motivo?: string }) {
  return (
    <EstadoVazio
      icone={ShieldX}
      titulo="Você não tem permissão para esta tela"
      descricao={
        motivo ??
        "O seu perfil não inclui este módulo (04-matriz-acoes). Troque o perfil de demonstração no topo da tela para ver outra visão."
      }
    />
  )
}

export function Aviso({
  tom = "info",
  titulo,
  children,
  icone,
}: {
  tom?: "info" | "alerta" | "erro" | "sucesso"
  titulo?: string
  children: ReactNode
  icone?: LucideIcon
}) {
  const estilo = {
    info: "border-royal-600 bg-celeste-200/40 text-marinho-900",
    alerta: "border-ouro-700 bg-ouro-100 text-grafite-800",
    erro: "border-vermelho-700 bg-vermelho-100 text-grafite-800",
    sucesso: "border-verde-700 bg-verde-100 text-grafite-800",
  }[tom]
  const Icone = icone ?? TriangleAlert
  return (
    <div role={tom === "erro" ? "alert" : "status"} className={cn("flex gap-3 rounded-lg border-l-4 p-3.5 text-sm", estilo)}>
      <Icone className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>
        {titulo ? <p className="font-semibold">{titulo}</p> : null}
        <div>{children}</div>
      </div>
    </div>
  )
}

export function AvatarUsuario({ usuario, tamanho = "md" }: { usuario?: Usuario; tamanho?: "sm" | "md" }) {
  return (
    <Avatar className={tamanho === "sm" ? "size-7" : "size-9"}>
      <AvatarFallback className="bg-marinho-700 text-xs font-semibold text-white">{usuario?.iniciais ?? "?"}</AvatarFallback>
    </Avatar>
  )
}

export function NomeUsuario({ usuario, mostrarFuncao }: { usuario?: Usuario; mostrarFuncao?: boolean }) {
  if (!usuario) return <span className="text-grafite-600">Não designado</span>
  return (
    <span className="inline-flex items-center gap-2">
      <AvatarUsuario usuario={usuario} tamanho="sm" />
      <span className="leading-tight">
        <span className="block text-sm text-grafite-800">
          {usuario.posto} {usuario.nome}
        </span>
        {mostrarFuncao ? <span className="block text-xs text-grafite-600">{usuario.funcao}</span> : null}
      </span>
    </span>
  )
}

/** Dado pessoal mascarado por perfil (D26). */
export function DadoMascarado({ valor, visivel }: { valor: string; visivel: boolean }) {
  if (visivel) return <span>{valor}</span>
  return (
    <span className="inline-flex items-center gap-1 text-grafite-600">
      <EyeOff className="size-3.5" aria-hidden />
      {valor.replace(/\d(?=(?:\D*\d){2})/g, "•")} · oculto pelo seu perfil
    </span>
  )
}
