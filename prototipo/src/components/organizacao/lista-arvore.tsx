"use client"

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react"
import { ChevronRight, FolderKanban, MapPin, UserRound } from "lucide-react"
import { cn } from "@/lib/utils"
import { mapaFilhos, type NoOrg } from "./modelo"

/**
 * Alternativa acessível ao diagrama (07, Tela 9; PRD 11.1E): árvore com role="tree",
 * setas para navegar (direita expande, esquerda recolhe), Home e End, Enter abre o detalhe.
 */
export function ListaArvore({
  todos,
  recolhidos,
  aoAlternar,
  aoAbrir,
  destacadoId,
  pedidoFoco,
  rotulo,
}: {
  todos: NoOrg[]
  recolhidos: Set<string>
  aoAlternar: (id: string, expandir?: boolean) => void
  aoAbrir: (id: string) => void
  destacadoId?: string
  pedidoFoco?: { id: string; n: number }
  rotulo: string
}) {
  const filhos = useMemo(() => mapaFilhos(todos), [todos])
  const raizes = useMemo(() => todos.filter((n) => !n.paiId), [todos])
  const refs = useRef(new Map<string, HTMLLIElement>())
  const [focoEscolhido, setFoco] = useState<string>()

  // Ordem visível, em profundidade, para as setas.
  const ordem = useMemo(() => {
    const saida: string[] = []
    const visitar = (n: NoOrg) => {
      saida.push(n.id)
      if (!recolhidos.has(n.id)) for (const f of filhos.get(n.id) ?? []) visitar(f)
    }
    raizes.forEach(visitar)
    return saida
  }, [raizes, filhos, recolhidos])

  // Se o item focado ficou oculto (ancestral recolhido), o foco volta ao primeiro visível.
  const foco = focoEscolhido && ordem.includes(focoEscolhido) ? focoEscolhido : ordem[0]

  const focar = (id?: string) => {
    if (!id) return
    setFoco(id)
    refs.current.get(id)?.focus()
  }

  useEffect(() => {
    if (!pedidoFoco) return
    const t = window.setTimeout(() => refs.current.get(pedidoFoco.id)?.focus(), 30)
    return () => window.clearTimeout(t)
  }, [pedidoFoco])

  const teclas = (e: KeyboardEvent<HTMLLIElement>, n: NoOrg) => {
    if (e.target !== e.currentTarget) return
    const i = ordem.indexOf(n.id)
    const temFilhos = filhos.has(n.id)
    const aberto = temFilhos && !recolhidos.has(n.id)
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        focar(ordem[i + 1])
        break
      case "ArrowUp":
        e.preventDefault()
        focar(ordem[i - 1])
        break
      case "Home":
        e.preventDefault()
        focar(ordem[0])
        break
      case "End":
        e.preventDefault()
        focar(ordem[ordem.length - 1])
        break
      case "ArrowRight":
        e.preventDefault()
        if (temFilhos && !aberto) aoAlternar(n.id, true)
        else if (aberto) focar(filhos.get(n.id)?.[0]?.id)
        break
      case "ArrowLeft":
        e.preventDefault()
        if (aberto) aoAlternar(n.id, false)
        else if (n.paiId) focar(n.paiId)
        break
      case "Enter":
        e.preventDefault()
        aoAbrir(n.id)
        break
      case " ":
        e.preventDefault()
        if (temFilhos) aoAlternar(n.id)
        break
    }
  }

  const item = (n: NoOrg, posicao: number, total: number) => {
    const lista = filhos.get(n.id) ?? []
    const temFilhos = lista.length > 0
    const aberto = temFilhos && !recolhidos.has(n.id)
    const idRotulo = `arvore-${n.id}`
    return (
      <li
        key={n.id}
        ref={(el) => {
          if (el) refs.current.set(n.id, el)
          else refs.current.delete(n.id)
        }}
        role="treeitem"
        aria-level={n.nivel}
        aria-setsize={total}
        aria-posinset={posicao}
        aria-expanded={temFilhos ? aberto : undefined}
        aria-selected={destacadoId === n.id}
        aria-labelledby={idRotulo}
        tabIndex={foco === n.id ? 0 : -1}
        onFocus={(e) => {
          if (e.target === e.currentTarget) setFoco(n.id)
        }}
        onKeyDown={(e) => teclas(e, n)}
        className="rounded-lg outline-none focus-visible:[&>div]:ring-2 focus-visible:[&>div]:ring-royal-600"
      >
        <div
          className={cn(
            "group flex min-h-11 cursor-pointer items-center gap-2 rounded-lg py-1.5 pr-2 transition-colors duration-100 hover:bg-prata-100",
            destacadoId === n.id && "bg-celeste-200/50",
          )}
          style={{ paddingLeft: `${(n.nivel - 1) * 1.25 + 0.25}rem` }}
          onClick={() => {
            focar(n.id)
            aoAbrir(n.id)
          }}
        >
          <span
            className={cn(
              "grid size-7 shrink-0 place-items-center rounded-md text-grafite-600",
              temFilhos ? "hover:bg-white hover:text-marinho-900" : "opacity-0",
            )}
            onClick={(e) => {
              if (!temFilhos) return
              e.stopPropagation()
              focar(n.id)
              aoAlternar(n.id)
            }}
            aria-hidden
          >
            <ChevronRight className={cn("size-4 transition-transform duration-200", aberto && "rotate-90")} />
          </span>
          <span
            aria-hidden
            className={cn(
              "h-7 w-1 shrink-0 rounded-full",
              n.nivel === 1 ? "bg-marinho-900" : n.nivel === 2 ? "bg-marinho-700" : "bg-royal-600",
            )}
          />
          <span id={idRotulo} className="min-w-0 flex-1">
            <span className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-semibold text-marinho-900">{n.titulo}</span>
              <span className="text-sm text-grafite-800">{n.subtitulo}</span>
            </span>
            <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-grafite-600">
              <span className="font-semibold">Nível {n.nivel}</span>
              <span>{n.rotuloTipo}</span>
              {n.municipio ? (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3" aria-hidden /> {n.municipio}
                </span>
              ) : null}
              {n.responsavel ? (
                <span className="inline-flex items-center gap-1">
                  <UserRound className="size-3" aria-hidden /> {n.responsavel.posto} {n.responsavel.nome}
                </span>
              ) : null}
              {n.processosAtivos !== undefined && n.tipo !== "setor" ? (
                <span className="inline-flex items-center gap-1 font-semibold text-grafite-800">
                  <FolderKanban className="size-3" aria-hidden /> {n.processosAtivos}{" "}
                  {n.processosAtivos === 1 ? "processo" : "processos"}
                </span>
              ) : null}
              {temFilhos ? <span>{lista.length} subordinados diretos</span> : null}
            </span>
          </span>
        </div>
        {aberto ? (
          <ul role="group" className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200">
            {lista.map((f, i) => item(f, i + 1, lista.length))}
          </ul>
        ) : null}
      </li>
    )
  }

  return (
    <div className="rounded-xl border border-prata-300 bg-white p-2 sm:p-3">
      <p className="mb-2 px-1 text-xs text-grafite-600">
        Use as setas para percorrer: <kbd className="font-semibold">→</kbd> expande, <kbd className="font-semibold">←</kbd>{" "}
        recolhe, <kbd className="font-semibold">Enter</kbd> abre o detalhe, <kbd className="font-semibold">Home</kbd> e{" "}
        <kbd className="font-semibold">End</kbd> vão ao início e ao fim.
      </p>
      <ul role="tree" aria-label={rotulo}>
        {raizes.map((r, i) => item(r, i + 1, raizes.length))}
      </ul>
    </div>
  )
}
