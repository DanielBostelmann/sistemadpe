import { Suspense, type ReactNode } from "react"
import { Moldura } from "@/components/shell/moldura"

/**
 * A moldura lê a rota atual (usePathname). Em rotas dinâmicas pré-renderizadas como casca,
 * essa leitura só existe no navegador, por isso fica dentro de um Suspense (Next 16.4, cacheComponents).
 */
export default function LayoutApp({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<CascaCarregando />}>
      <Moldura>{children}</Moldura>
    </Suspense>
  )
}

function CascaCarregando() {
  return (
    <div className="flex min-h-screen bg-prata-100" aria-busy="true" aria-label="Carregando a plataforma">
      <div className="hidden w-64 shrink-0 bg-marinho-900 md:block" />
      <div className="flex-1 p-8">
        <div className="faixa-marinho h-32 rounded-2xl opacity-90 motion-safe:animate-pulse" />
      </div>
    </div>
  )
}
