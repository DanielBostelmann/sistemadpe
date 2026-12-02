"use client"

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useSemMovimento } from "@/components/dpe/movimento"
import { formatarData, formatarMoeda } from "@/lib/dominio/regras"
import type { Medicao } from "@/lib/dominio/tipos"
import { ROTULO_MEDICAO } from "./modelo"

const config = {
  fisico: { label: "% físico acumulado", color: "var(--color-royal-600)" },
} satisfies ChartConfig

/** Evolução do percentual físico por medição, com tabela equivalente (05, seção 2.3). */
export function GraficoFisico({ medicoes }: { medicoes: Medicao[] }) {
  const sem = useSemMovimento()
  const serie = [...medicoes]
    .sort((a, b) => a.numero - b.numero)
    .map((m) => ({ rotulo: `Nº ${m.numero}`, fisico: m.percentualFisico, medicao: m }))
  if (serie.length === 0) return <p className="text-sm text-grafite-600">Nenhuma medição registrada ainda.</p>
  return (
    <div className="space-y-4">
      <figure aria-labelledby="titulo-grafico-fisico">
        <figcaption id="titulo-grafico-fisico" className="sr-only">
          Evolução do percentual físico acumulado por medição. A tabela a seguir traz os mesmos dados.
        </figcaption>
        <ChartContainer config={config} className="aspect-auto h-60 w-full">
          <LineChart accessibilityLayer data={serie} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="rotulo" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis domain={[0, 100]} tickFormatter={(v: number) => `${v}%`} tickLine={false} axisLine={false} width={44} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Line
              dataKey="fisico"
              type="monotone"
              stroke="var(--color-fisico)"
              strokeWidth={2.5}
              dot={{ r: 4, fill: "var(--color-fisico)" }}
              activeDot={{ r: 6 }}
              isAnimationActive={!sem}
              animationDuration={300}
            />
          </LineChart>
        </ChartContainer>
      </figure>
      <details className="rounded-lg border border-prata-300">
        <summary className="cursor-pointer px-3 py-2 text-sm font-semibold text-royal-600">Ver os dados do gráfico em tabela</summary>
        <div className="overflow-x-auto">
          <Table>
            <TableCaption className="sr-only">Percentual físico por medição</TableCaption>
            <TableHeader>
              <TableRow className="bg-prata-100">
                <TableHead scope="col">Medição</TableHead>
                <TableHead scope="col">Período</TableHead>
                <TableHead scope="col" className="text-right">% físico</TableHead>
                <TableHead scope="col" className="text-right">Valor medido</TableHead>
                <TableHead scope="col">Situação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {serie.map(({ medicao: m }) => (
                <TableRow key={m.id}>
                  <TableHead scope="row" className="font-semibold text-grafite-800">
                    Nº {m.numero}
                  </TableHead>
                  <TableCell className="tabular">
                    {formatarData(m.periodoInicio)} a {formatarData(m.periodoFim)}
                  </TableCell>
                  <TableCell className="text-right tabular">{m.percentualFisico}%</TableCell>
                  <TableCell className="text-right tabular">{formatarMoeda(m.valorMedido)}</TableCell>
                  <TableCell>{ROTULO_MEDICAO[m.situacao]}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </details>
    </div>
  )
}
