"use client"

import { useState } from "react"
import { Camera, ImageDown, PenLine, ShieldCheck, TriangleAlert, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { BadgeSincronizacao } from "@/components/dpe/badges"
import { cn } from "@/lib/utils"
import { formatarDataHora } from "@/lib/dominio/regras"
import { cardeal, formatarCoordenada, type FotoCampo } from "./modelo-campo"

function Miniatura({ foto }: { foto: FotoCampo }) {
  return foto.imagem ? (
    // eslint-disable-next-line @next/next/no-img-element -- imagem gerada no aparelho (data URL)
    <img src={foto.imagem} alt="" className="block aspect-[4/3] w-full object-cover" />
  ) : (
    <div className="grid aspect-[4/3] w-full place-items-center bg-prata-100 text-grafite-600">
      <Camera className="size-6" aria-hidden />
      <span className="sr-only">Foto guardada no servidor</span>
    </div>
  )
}

/** Fotos da vistoria com selo de importada, exceção, cópia anotada e situação de envio (07, 8c; D22). */
export function GradeFotos({
  fotos,
  podeAnotar,
  onAnotar,
}: {
  fotos: FotoCampo[]
  podeAnotar: boolean
  onAnotar: (foto: FotoCampo) => void
}) {
  const [abertaId, setAbertaId] = useState<string>()
  const aberta = fotos.find((f) => f.id === abertaId)
  const original = aberta?.derivadaDe ? fotos.find((f) => f.id === aberta.derivadaDe) : undefined
  const copias = aberta ? fotos.filter((f) => f.derivadaDe === aberta.id) : []

  if (fotos.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-prata-300 p-6 text-center text-sm text-grafite-600">
        Nenhuma foto ainda. Use o botão da câmera na barra inferior.
      </div>
    )
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-3">
        {fotos.map((f) => (
          <li key={f.id}>
            <button
              type="button"
              onClick={() => setAbertaId(f.id)}
              className={cn("w-full overflow-hidden rounded-lg border bg-white text-left", f.excecao ? "border-ouro-700" : "border-prata-300")}
            >
              <span className="relative block">
                <Miniatura foto={f} />
                {f.origem === "galeria" ? (
                  <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded bg-marinho-900 px-1.5 py-0.5 text-[0.7rem] font-semibold text-white">
                    <ImageDown className="size-3" aria-hidden /> Importada
                  </span>
                ) : null}
                {f.anotada ? (
                  <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 rounded bg-white px-1.5 py-0.5 text-[0.7rem] font-semibold text-grafite-800 ring-1 ring-grafite-600">
                    <PenLine className="size-3" aria-hidden /> Anotada
                  </span>
                ) : null}
              </span>
              <span className="block space-y-1 p-2">
                <span className="line-clamp-2 block text-sm font-semibold text-grafite-800">{f.legenda}</span>
                {f.excecao ? (
                  <span className="flex items-center gap-1 text-xs font-semibold text-ouro-700">
                    <TriangleAlert className="size-3.5" aria-hidden /> Com exceção
                  </span>
                ) : null}
                <BadgeSincronizacao situacao={f.sincronizacao} />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={Boolean(aberta)} onOpenChange={(a) => !a && setAbertaId(undefined)}>
        <DialogContent showCloseButton={false} className="max-h-[96vh] max-w-[calc(100%-1rem)] gap-3 overflow-y-auto p-3 sm:max-w-[440px]">
          {aberta ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <DialogTitle className="text-base text-marinho-900">{aberta.legenda}</DialogTitle>
                <Button variant="outline" className="size-11 shrink-0" onClick={() => setAbertaId(undefined)} aria-label="Fechar foto">
                  <X className="size-5" aria-hidden />
                </Button>
              </div>
              <DialogDescription className="sr-only">Metadados e integridade da foto</DialogDescription>
              <div className="overflow-hidden rounded-lg ring-1 ring-prata-300">
                <Miniatura foto={aberta} />
              </div>
              <div className="flex flex-wrap gap-2">
                <BadgeSincronizacao situacao={aberta.sincronizacao} />
                {aberta.origem === "galeria" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-marinho-900 px-2 py-0.5 text-xs font-semibold text-white">
                    <ImageDown className="size-3.5" aria-hidden /> Importada da galeria
                  </span>
                ) : null}
              </div>
              <dl className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-lg bg-prata-100 p-3 text-sm">
                <div className="col-span-2">
                  <dt className="text-xs text-grafite-600">Data e hora (do aparelho, não editável)</dt>
                  <dd className="font-semibold tabular">{formatarDataHora(aberta.capturadaEm)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-grafite-600">Coordenada</dt>
                  <dd className="tabular">{formatarCoordenada(aberta.latitude, aberta.longitude)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-grafite-600">Precisão</dt>
                  <dd className="tabular">{aberta.precisaoM !== undefined ? `±${aberta.precisaoM} m` : "Sem GPS"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-grafite-600">Azimute</dt>
                  <dd className="tabular">{aberta.azimute !== undefined ? `${aberta.azimute}° (${cardeal(aberta.azimute)})` : "Sem bússola"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-grafite-600">Origem</dt>
                  <dd>{aberta.origem === "galeria" ? "Galeria" : "Câmera do aplicativo"}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-grafite-600">Hash SHA-256</dt>
                  <dd className="font-mono text-xs break-all">{aberta.hash}</dd>
                </div>
                {aberta.excecao ? (
                  <div className="col-span-2 rounded-md bg-ouro-100 p-2">
                    <dt className="text-xs font-semibold text-ouro-700">Exceção registrada (aparece no relatório)</dt>
                    <dd className="text-grafite-800">{aberta.excecao}</dd>
                  </div>
                ) : null}
              </dl>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-verde-700">
                <ShieldCheck className="size-4" aria-hidden />
                {aberta.anotada ? "Cópia anotada · a original continua preservada" : "Original preservada · integridade registrada na captura"}
              </p>
              {original ? (
                <Button variant="outline" className="min-h-11" onClick={() => setAbertaId(original.id)}>
                  Ver a original
                </Button>
              ) : null}
              {!aberta.anotada ? (
                <>
                  <Button variant="outline" className="min-h-11" disabled={!podeAnotar} onClick={() => onAnotar(aberta)}>
                    <PenLine aria-hidden /> Anotar (cria cópia derivada)
                  </Button>
                  {copias.length ? <p className="text-xs text-grafite-600">{copias.length} cópia(s) anotada(s) ligada(s) a esta foto.</p> : null}
                </>
              ) : null}
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  )
}
