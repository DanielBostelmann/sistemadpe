import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { ProvedorArmazem } from "@/lib/estado/armazem"
import "./globals.css"

// Inter é baixada no build e servida pela própria aplicação (08, item 05-5).
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" })

export const metadata: Metadata = {
  title: { default: "Plataforma DPE · PMRO (protótipo)", template: "%s · DPE · PMRO" },
  description: "Protótipo clicável da plataforma da Divisão de Projetos Estruturais. Dados fictícios.",
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  themeColor: "#0a1a33",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${inter.variable} h-full`}>
      <body className="min-h-full">
        <a
          href="#conteudo"
          className="sr-only z-50 rounded-md bg-ouro-500 px-3 py-2 font-semibold text-marinho-900 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Pular para o conteúdo
        </a>
        <ProvedorArmazem>
          <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
          <Toaster position="bottom-right" richColors closeButton />
        </ProvedorArmazem>
      </body>
    </html>
  )
}
