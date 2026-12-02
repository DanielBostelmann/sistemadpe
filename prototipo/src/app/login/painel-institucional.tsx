import { Building2, ClipboardCheck, Network, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"

/** Marca textual ampliada (07, Tela 2: 30 px). Sem brasão até a autorização da PMRO (PRD 11.1, VAL). */
export function MarcaAmpliada({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-4", className)}>
      <span
        aria-hidden
        className="relative grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-ouro-500 to-ouro-700 text-base font-black tracking-tight text-marinho-900 shadow-[0_10px_30px_-10px_rgba(212,164,33,.8)] ring-1 ring-white/20"
      >
        <span className="absolute inset-[3px] rounded-[0.85rem] ring-1 ring-marinho-900/15" />
        DPE
      </span>
      <span className="leading-tight">
        <span className="block text-[1.875rem] leading-9 font-semibold tracking-tight text-white">DPE · PMRO</span>
        <span className="block text-sm font-medium tracking-[0.14em] text-celeste-200 uppercase">Projetos Estruturais</span>
      </span>
    </div>
  )
}

/** Linhas decorativas finas em marinho-700 (07, Tela 2). */
function LinhasDecorativas() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 800 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <g stroke="var(--color-marinho-700)" strokeWidth="1.25">
        <path d="M-40 720 C 180 640, 320 760, 520 640 S 820 520, 900 560" opacity="0.9" />
        <path d="M-40 770 C 200 690, 340 810, 540 690 S 830 580, 900 610" opacity="0.6" />
        <path d="M-40 820 C 220 740, 360 860, 560 740 S 840 640, 900 660" opacity="0.4" />
      </g>
      <g stroke="var(--color-marinho-700)" strokeWidth="1">
        {/* Organograma estilizado: nós e conectores ortogonais */}
        <rect x="560" y="90" width="120" height="44" rx="10" />
        <path d="M620 134 V 170 H 520 V 200 M620 170 H 720 V 200" />
        <rect x="470" y="200" width="100" height="38" rx="9" />
        <rect x="670" y="200" width="100" height="38" rx="9" />
        <path d="M520 238 V 270 H 470 V 296 M520 270 H 570 V 296" />
        <rect x="440" y="296" width="60" height="30" rx="8" />
        <rect x="540" y="296" width="60" height="30" rx="8" />
      </g>
      <circle cx="620" cy="112" r="3" fill="var(--color-ouro-500)" opacity="0.9" />
    </svg>
  )
}

const DESTAQUES = [
  { icone: ClipboardCheck, texto: "Da solicitação ao recebimento da obra, num só lugar" },
  { icone: Network, texto: "Fila única por prioridade homologada e prazo" },
  { icone: ShieldCheck, texto: "Cada decisão registrada com autor, data e motivo" },
]

/** Painel institucional do login: gradiente marinho-900 → marinho-800, com profundidade. */
export function PainelInstitucional() {
  return (
    <section
      aria-label="Plataforma DPE"
      className="faixa-marinho superficie-marinho relative isolate overflow-hidden text-white lg:sticky lg:top-0 lg:h-dvh lg:self-start"
    >
      <div className="grade-sutil pointer-events-none absolute inset-0 hidden lg:block" aria-hidden />
      <div className="hidden lg:block">
        <LinhasDecorativas />
      </div>
      <div className="pointer-events-none absolute -top-32 -left-24 size-[28rem] rounded-full bg-royal-600/25 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-24 bottom-0 hidden size-96 rounded-full bg-celeste-400/10 blur-3xl lg:block" aria-hidden />

      <div className="relative flex h-full flex-col px-5 py-6 sm:px-8 lg:px-14 lg:py-12">
        <MarcaAmpliada />

        <div className="hidden flex-1 flex-col justify-center lg:flex">
          <p className="text-sm font-semibold tracking-[0.18em] text-ouro-500 uppercase">Polícia Militar do Estado de Rondônia</p>
          <p className="mt-4 max-w-xl text-4xl leading-[1.15] font-semibold tracking-tight text-balance text-white xl:text-[2.75rem]">
            Plataforma de Controle e Acompanhamento de Processos e Projetos de Engenharia
          </p>
          <p className="mt-5 max-w-lg text-lg leading-7 text-celeste-200">
            Engenharia a serviço da segurança pública: cada demanda das unidades acompanhada com transparência, prazo e
            responsabilidade.
          </p>
          <ul className="mt-10 grid max-w-lg gap-3">
            {DESTAQUES.map(({ icone: Icone, texto }) => (
              <li key={texto} className="vidro flex items-center gap-3 rounded-xl px-4 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/10 text-ouro-500">
                  <Icone className="size-4.5" aria-hidden />
                </span>
                <span className="text-sm font-medium text-white">{texto}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-3 text-sm text-celeste-200 lg:hidden">
          Plataforma de Controle e Acompanhamento de Processos e Projetos de Engenharia
        </p>

        <div className="mt-auto hidden items-center gap-2 pt-8 text-xs text-prata-300 lg:flex">
          <Building2 className="size-3.5 text-celeste-200" aria-hidden />
          Divisão de Projetos Estruturais · DAAL · protótipo v0.1
        </div>
      </div>
    </section>
  )
}
