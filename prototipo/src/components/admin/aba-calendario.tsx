"use client"

import { CalendarDays, Info } from "lucide-react"
import { ptBR } from "react-day-picker/locale"
import { Calendar } from "@/components/ui/calendar"
import { Aviso, Bloco } from "@/components/dpe/comuns"
import { FERIADOS, formatarData, paraData } from "@/lib/dominio/regras"

/** Nomes fictícios/ilustrativos dos feriados de FERIADOS (regras.ts). */
const NOMES: Record<string, string> = {
  "2026-12-25": "Natal",
  "2027-01-01": "Confraternização Universal",
  "2027-01-04": "Criação do Estado de Rondônia",
}

export function AbaCalendario() {
  const datas = FERIADOS.map((f) => paraData(f))
  const primeiro = datas[0] ?? new Date()
  return (
    <div className="space-y-5">
      <Aviso tom="info" icone={Info} titulo="Somente visualização">
        O calendário de dias úteis é um parâmetro (RF-013). Alterar segue a governança de D12: a Chefia aprova, com
        motivo e data de vigência, depois de ver os prazos afetados. Prazos em curso mantêm a contagem anterior; prazos
        externos nunca são recalculados (08 VAL-15).
      </Aviso>
      <div className="grid gap-5 lg:grid-cols-[auto_minmax(0,1fr)]">
        <Bloco titulo="Dezembro e janeiro" icone={CalendarDays}>
          <Calendar
            locale={ptBR}
            numberOfMonths={2}
            defaultMonth={primeiro}
            modifiers={{ feriado: datas }}
            modifiersClassNames={{ feriado: "[&>button]:bg-ouro-100! [&>button]:font-semibold [&>button]:text-ouro-700! [&>button]:ring-1 [&>button]:ring-ouro-700" }}
            className="rounded-lg bg-white"
          />
          <p className="mt-2 flex items-center gap-2 text-xs text-grafite-600">
            <span className="inline-block size-3.5 rounded bg-ouro-100 ring-1 ring-ouro-700" aria-hidden /> Feriado (não conta como dia útil)
          </p>
        </Bloco>
        <Bloco titulo="Feriados cadastrados" descricao="Fins de semana também não contam como dia útil.">
          <ul className="divide-y divide-prata-100">
            {FERIADOS.map((f) => {
              const d = paraData(f)
              return (
                <li key={f} className="flex items-center gap-3 py-3">
                  <span className="grid w-14 shrink-0 place-items-center rounded-lg bg-marinho-900 py-1.5 text-white">
                    <span className="text-lg leading-6 font-semibold tabular">{String(d.getDate()).padStart(2, "0")}</span>
                    <span className="text-[0.65rem] tracking-wide text-celeste-200 uppercase">
                      {d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}
                    </span>
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-grafite-800">{NOMES[f] ?? "Feriado"}</span>
                    <span className="block text-sm text-grafite-600">
                      {formatarData(f)} · {d.toLocaleDateString("pt-BR", { weekday: "long" })}
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
        </Bloco>
      </div>
    </div>
  )
}
