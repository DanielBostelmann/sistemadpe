"use client"

import { useState, type ReactNode } from "react"
import { CircleCheck, CircleMinus, CircleX, Download, FileCheck2, ImageDown, PenLine, Printer, TriangleAlert, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { formatarData, formatarDataHora } from "@/lib/dominio/regras"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { CRITICIDADES, type NcCompleta } from "@/components/contratos/modelo"
import { cardeal, formatarCoordenada, type VistoriaCampo } from "./modelo-campo"

const RESPOSTA = {
  conforme: { texto: "Conforme", icone: CircleCheck, classe: "text-verde-700" },
  nao_conforme: { texto: "Não conforme", icone: CircleX, classe: "text-vermelho-700" },
  nao_se_aplica: { texto: "Não se aplica", icone: CircleMinus, classe: "text-grafite-600" },
} as const

/** Prévia do relatório de fiscalização (RF-075; F3.02.T08): checklist, fotos com exceções destacadas, NC e medição preliminar. */
export function RelatorioVistoria({
  vistoria: v,
  ncs,
  gatilho,
  concluida,
  onConcluir,
}: {
  vistoria: VistoriaCampo
  ncs: NcCompleta[]
  gatilho: ReactNode
  concluida: boolean
  onConcluir?: () => void
}) {
  const { registrarAuditoria } = useArmazem()
  const { processoPorId, contratoPorId, usuarioPorId, rotuloProcesso } = useConsultas()
  const [aberto, setAberto] = useState(false)
  const [aviso, setAviso] = useState("")
  const processo = processoPorId(v.processoId)
  const contrato = contratoPorId(v.contratoId)
  const fiscal = usuarioPorId(v.fiscalId)
  const fotos = v.fotos.filter((f) => f.sincronizacao !== "recusado")
  const excecoes = fotos.filter((f) => f.excecao)
  const rotulo = rotuloProcesso(processo)

  function simular(acao: "imprimir" | "baixar") {
    registrarAuditoria(acao === "imprimir" ? "relatorio.imprimir" : "relatorio.exportar", rotulo, `Relatório de fiscalização · ${v.titulo}`)
    setAviso(acao === "imprimir" ? "Impressão simulada: o relatório foi enviado para a impressora." : "Download simulado: PDF do relatório gerado com emissor e data.")
  }

  return (
    <Dialog
      open={aberto}
      onOpenChange={(a) => {
        setAberto(a)
        if (!a) setAviso("")
      }}
    >
      <DialogTrigger asChild>{gatilho}</DialogTrigger>
      <DialogContent showCloseButton={false} className="max-h-[96vh] max-w-[calc(100%-1rem)] gap-3 overflow-y-auto p-0 sm:max-w-[640px]">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-prata-300 bg-white px-4 py-2">
          <DialogTitle className="text-base text-marinho-900">Relatório de fiscalização</DialogTitle>
          <Button variant="outline" className="size-11" onClick={() => setAberto(false)} aria-label="Fechar relatório">
            <X className="size-5" aria-hidden />
          </Button>
        </div>
        <DialogDescription className="sr-only">Prévia do relatório com checklist, fotos, exceções e não conformidades.</DialogDescription>
        <article className="space-y-5 px-4 pb-4 text-sm text-grafite-800">
          <header className="space-y-1 rounded-lg bg-prata-100 p-3">
            <p className="text-xs font-semibold tracking-wide text-grafite-600 uppercase">Polícia Militar do Estado de Rondônia · DPE · dados fictícios</p>
            <p className="text-base font-semibold text-marinho-900">{v.titulo}</p>
            <p>
              {rotulo}
              {contrato ? ` · ${contrato.numero} · ${contrato.empresa}` : ""}
            </p>
            <p>
              {v.endereco} · {formatarData(v.data)} · Fiscal: {fiscal ? `${fiscal.posto} ${fiscal.nome}` : "—"}
            </p>
          </header>

          <section>
            <h3 className="mb-2 font-semibold text-marinho-900">Checklist</h3>
            <ol className="divide-y divide-prata-100 rounded-lg border border-prata-300">
              {v.checklist.map((i, k) => {
                const r = i.resposta ? RESPOSTA[i.resposta] : undefined
                const Icone = r?.icone ?? TriangleAlert
                return (
                  <li key={i.id} className="px-3 py-2">
                    <p className="flex items-start justify-between gap-2">
                      <span>
                        {k + 1}. {i.texto}
                      </span>
                      <span className={cn("inline-flex shrink-0 items-center gap-1 font-semibold", r?.classe ?? "text-ouro-700")}>
                        <Icone className="size-4" aria-hidden /> {r?.texto ?? "Sem resposta"}
                      </span>
                    </p>
                    {i.justificativa ? <p className="text-grafite-600">Justificativa: {i.justificativa}</p> : null}
                    {i.observacao ? <p className="text-grafite-600">Observação: {i.observacao}</p> : null}
                  </li>
                )
              })}
            </ol>
          </section>

          {v.observacoes ? (
            <section>
              <h3 className="mb-1 font-semibold text-marinho-900">Observações gerais</h3>
              <p>{v.observacoes}</p>
            </section>
          ) : null}

          <section>
            <h3 className="mb-2 font-semibold text-marinho-900">
              Fotos ({fotos.length}) · {excecoes.length} com exceção
            </h3>
            {fotos.length === 0 ? <p className="text-grafite-600">Nenhuma foto.</p> : null}
            <ul className="grid gap-3 sm:grid-cols-2">
              {fotos.map((f) => (
                <li key={f.id} className={cn("overflow-hidden rounded-lg border", f.excecao ? "border-ouro-700 bg-ouro-100/60" : "border-prata-300")}>
                  {f.imagem ? (
                    // eslint-disable-next-line @next/next/no-img-element -- imagem gerada no aparelho (data URL)
                    <img src={f.imagem} alt={f.legenda} className="block aspect-[4/3] w-full object-cover" />
                  ) : (
                    <div className="grid aspect-[4/3] place-items-center bg-prata-100 text-xs text-grafite-600">Imagem no servidor</div>
                  )}
                  <div className="space-y-1 p-2 text-xs">
                    <p className="font-semibold text-grafite-800">{f.legenda}</p>
                    <p className="flex flex-wrap gap-1">
                      {f.origem === "galeria" ? (
                        <span className="inline-flex items-center gap-1 rounded bg-marinho-900 px-1.5 py-0.5 font-semibold text-white">
                          <ImageDown className="size-3" aria-hidden /> Importada
                        </span>
                      ) : null}
                      {f.anotada ? (
                        <span className="inline-flex items-center gap-1 rounded bg-prata-100 px-1.5 py-0.5 font-semibold text-grafite-800 ring-1 ring-grafite-600">
                          <PenLine className="size-3" aria-hidden /> Cópia anotada · original preservada
                        </span>
                      ) : null}
                    </p>
                    <p className="text-grafite-600 tabular">
                      {formatarDataHora(f.capturadaEm)} · {formatarCoordenada(f.latitude, f.longitude)}
                      {f.precisaoM !== undefined ? ` · ±${f.precisaoM} m` : ""}
                      {f.azimute !== undefined ? ` · ${f.azimute}° ${cardeal(f.azimute)}` : ""}
                    </p>
                    <p className="font-mono break-all text-grafite-600">SHA-256 {f.hash.slice(0, 24)}…</p>
                    {f.excecao ? (
                      <p className="flex items-start gap-1 font-semibold text-ouro-700">
                        <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden /> Exceção: {f.excecao}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="mb-2 font-semibold text-marinho-900">Não conformidades ({ncs.length})</h3>
            {ncs.length === 0 ? (
              <p className="text-grafite-600">Nenhuma NC aberta nesta vistoria.</p>
            ) : (
              <ul className="space-y-1">
                {ncs.map((n) => (
                  <li key={n.id}>
                    <strong>{CRITICIDADES[n.criticidade]}</strong> · {n.titulo} · prazo {formatarData(n.prazo)}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {v.medicaoPreliminar ? (
            <section>
              <h3 className="mb-1 font-semibold text-marinho-900">Medição preliminar (apoio)</h3>
              <p>
                {v.medicaoPreliminar.percentual}% físico estimado · {v.medicaoPreliminar.servicos}
              </p>
              <p className="text-xs text-grafite-600">Não substitui a medição do contrato (F3.05).</p>
            </section>
          ) : null}

          <p aria-live="polite" className={cn("text-sm", aviso ? "rounded-lg bg-verde-100 px-3 py-2 text-verde-700" : "sr-only")}>
            {aviso}
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            <Button variant="outline" className="min-h-11" onClick={() => simular("imprimir")}>
              <Printer aria-hidden /> Imprimir
            </Button>
            <Button variant="outline" className="min-h-11" onClick={() => simular("baixar")}>
              <Download aria-hidden /> Baixar PDF
            </Button>
            {!concluida && onConcluir ? (
              <Button
                className="min-h-11"
                onClick={() => {
                  onConcluir()
                  setAberto(false)
                }}
              >
                <FileCheck2 aria-hidden /> Confirmar conclusão
              </Button>
            ) : concluida ? (
              <span className="inline-flex min-h-11 items-center justify-center gap-1 rounded-lg bg-verde-100 px-3 text-sm font-semibold text-verde-700">
                <CircleCheck className="size-4" aria-hidden /> Vistoria concluída
              </span>
            ) : null}
          </div>
        </article>
      </DialogContent>
    </Dialog>
  )
}
