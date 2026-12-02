"use client"

import { animate, motion, useReducedMotion, type HTMLMotionProps } from "motion/react"
import { useEffect, useRef, type ReactNode } from "react"
import { useArmazem } from "@/lib/estado/armazem"

/** Respeita a preferência do sistema e a opção do usuário (07, seção 1.6). */
export function useSemMovimento() {
  const sistema = useReducedMotion()
  const { preferencias } = useArmazem()
  return Boolean(sistema) || preferencias.reduzirMovimento
}

const CURVA = [0.2, 0, 0, 1] as const

/** Entrada de blocos: opacidade e deslocamento de 8 px em até 300 ms, escalonada por 40 ms. */
export function Entrada({
  children,
  indice = 0,
  className,
  ...resto
}: { children: ReactNode; indice?: number; className?: string } & Omit<HTMLMotionProps<"div">, "children">) {
  const sem = useSemMovimento()
  if (sem) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: CURVA, delay: Math.min(indice, 5) * 0.04 }}
      {...resto}
    >
      {children}
    </motion.div>
  )
}

/**
 * Contador animado. O valor real fica no DOM desde o início para leitores de tela
 * (07, seção 2.1); a animação é apenas visual (aria-hidden).
 */
export function NumeroAnimado({
  valor,
  formatar = (n) => Math.round(n).toLocaleString("pt-BR"),
  className,
}: {
  valor: number
  formatar?: (n: number) => string
  className?: string
}) {
  const sem = useSemMovimento()
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (sem) {
      el.textContent = formatar(valor)
      return
    }
    const controle = animate(0, valor, {
      duration: 0.3,
      ease: CURVA,
      onUpdate: (v) => {
        el.textContent = formatar(v)
      },
    })
    return () => controle.stop()
  }, [valor, sem, formatar])
  return (
    <span className={className}>
      <span className="sr-only">{formatar(valor)}</span>
      <span ref={ref} aria-hidden className="tabular">
        {formatar(valor)}
      </span>
    </span>
  )
}
