"use client"

import { useId, useState, type ReactNode } from "react"
import {
  Camera,
  Clock,
  Compass,
  ImageDown,
  LocateFixed,
  MapPin,
  MapPinOff,
  PenLine,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { useSemMovimento } from "@/components/dpe/movimento"
import { cn } from "@/lib/utils"
import { formatarDataHora } from "@/lib/dominio/regras"
import { agoraIso, novoId } from "@/lib/estado/armazem"
import {
  anotarSvg,
  cardeal,
  coordenadaBase,
  formatarCoordenada,
  gerarSvgFoto,
  paraDataUrl,
  sha256Hex,
  type FotoCampo,
  type SituacaoSinc,
  type VistoriaCampo,
} from "./modelo-campo"
import { useAgora } from "./use-campo"

type EstadoGps = "ok" | "impreciso" | "indisponivel"

interface Captura {
  svg: string
  hash?: string
  bytes?: number
  capturadaEm: string
  origem: "camera" | "galeria"
  latitude?: number
  longitude?: number
  precisaoM?: number
  azimute?: number
}

const PRECISAO_IMPRECISA = 72

/** 8c e 8d · Captura de foto simulada com metadados, hash SHA-256 e exceção de localização (D21, D22). */
export function CapturaFoto({
  vistoria,
  itemId,
  itemTexto,
  limiteGps,
  situacaoInicial,
  gatilho,
  onSalvar,
}: {
  vistoria: VistoriaCampo
  itemId?: string
  itemTexto?: string
  limiteGps: number
  situacaoInicial: () => SituacaoSinc
  gatilho: ReactNode
  onSalvar: (fotos: FotoCampo[]) => void
}) {
  const id = useId()
  const sem = useSemMovimento()
  const [aberto, setAberto] = useState(false)
  const [gps, setGps] = useState<EstadoGps>("ok")
  const [bussola, setBussola] = useState(true)
  const [legenda, setLegenda] = useState(itemTexto ?? "")
  const [captura, setCaptura] = useState<Captura>()
  const [flash, setFlash] = useState(false)
  const [motivoGps, setMotivoGps] = useState("")
  const [motivoAzimute, setMotivoAzimute] = useState("")
  const [origemLocal, setOrigemLocal] = useState<"vistoria" | "digitado">("vistoria")
  const [enderecoDigitado, setEnderecoDigitado] = useState("")
  const hora = useAgora()

  function reiniciar() {
    setCaptura(undefined)
    setMotivoGps("")
    setMotivoAzimute("")
    setOrigemLocal("vistoria")
    setEnderecoDigitado("")
  }

  async function capturar(origem: "camera" | "galeria") {
    const quando = agoraIso()
    const base = coordenadaBase(vistoria)
    const temGps = origem === "camera" && gps !== "indisponivel"
    const latitude = temGps ? base.lat + (Math.random() - 0.5) * 0.0008 : undefined
    const longitude = temGps ? base.lon + (Math.random() - 0.5) * 0.0008 : undefined
    const precisaoM = temGps ? (gps === "impreciso" ? PRECISAO_IMPRECISA : Math.round(3 + Math.random() * 9)) : undefined
    const azimute = origem === "camera" && bussola ? Math.round(Math.random() * 359) : undefined
    const svg = gerarSvgFoto({
      semente: Math.floor(Math.random() * 1_000_000) + 1,
      legenda: legenda || "Vista geral",
      quando: formatarDataHora(quando),
      coordenada: latitude !== undefined ? formatarCoordenada(latitude, longitude) : undefined,
      azimute,
      galeria: origem === "galeria",
    })
    if (origem === "camera") {
      if (!sem) {
        setFlash(true)
        setTimeout(() => setFlash(false), 100)
      }
      if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(30)
    }
    const nova: Captura = { svg, capturadaEm: quando, origem, latitude, longitude, precisaoM, azimute }
    setCaptura(nova)
    try {
      const { hash, bytes } = await sha256Hex(svg)
      setCaptura((c) => (c && c.svg === svg ? { ...c, hash, bytes } : c))
    } catch {
      setCaptura((c) => (c && c.svg === svg ? { ...c, hash: "indisponivel", bytes: svg.length } : c))
    }
  }

  const galeria = captura?.origem === "galeria"
  const excecaoGps = Boolean(captura) && (galeria || captura?.latitude === undefined || (captura?.precisaoM ?? 0) > limiteGps)
  const excecaoAzimute = Boolean(captura) && !galeria && captura?.azimute === undefined
  const localOk = origemLocal === "vistoria" || enderecoDigitado.trim().length >= 8
  const gpsOk = !excecaoGps || (motivoGps.trim().length >= 5 && localOk)
  const azOk = !excecaoAzimute || motivoAzimute.trim().length >= 5
  const pronto = Boolean(captura?.hash) && gpsOk && azOk

  async function salvar(anotar: boolean) {
    if (!captura?.hash || !pronto) return
    const endereco = origemLocal === "vistoria" ? vistoria.endereco : enderecoDigitado.trim()
    const partes: string[] = []
    if (excecaoGps) {
      const situacao = galeria
        ? "Importada da galeria, sem GPS da captura"
        : captura.latitude === undefined
          ? "GPS indisponível"
          : `GPS ±${captura.precisaoM} m, acima de ${limiteGps} m`
      partes.push(`${situacao}: ${motivoGps.trim()} · local confirmado pelo ${origemLocal === "vistoria" ? "endereço da vistoria" : "endereço informado"} (${endereco})`)
    }
    if (excecaoAzimute) partes.push(`Sem bússola: ${motivoAzimute.trim()}`)
    const original: FotoCampo = {
      id: novoId("f"),
      legenda: legenda.trim() || "Vista geral",
      capturadaEm: captura.capturadaEm,
      latitude: captura.latitude,
      longitude: captura.longitude,
      precisaoM: captura.precisaoM,
      azimute: captura.azimute,
      hash: captura.hash,
      bytes: captura.bytes,
      origem: captura.origem,
      excecao: partes.length ? partes.join(" · ") : undefined,
      motivoGps: excecaoGps ? motivoGps.trim() : undefined,
      motivoAzimute: excecaoAzimute ? motivoAzimute.trim() : galeria ? "Foto importada da galeria" : undefined,
      localConfirmado: excecaoGps ? { origem: origemLocal, endereco } : undefined,
      sincronizacao: situacaoInicial(),
      imagem: paraDataUrl(captura.svg),
      itemId,
    }
    const fotos: FotoCampo[] = [original]
    if (anotar) {
      const svgAnotado = anotarSvg(captura.svg)
      const { hash, bytes } = await sha256Hex(svgAnotado).catch(() => ({ hash: "indisponivel", bytes: svgAnotado.length }))
      fotos.push({
        ...original,
        id: novoId("f"),
        legenda: `${original.legenda} (cópia anotada)`,
        hash,
        bytes,
        imagem: paraDataUrl(svgAnotado),
        derivadaDe: original.id,
        anotada: true,
      })
    }
    onSalvar(fotos)
    setAberto(false)
    reiniciar()
    setLegenda(itemTexto ?? "")
  }

  const chipGps =
    gps === "indisponivel"
      ? { icone: MapPinOff, texto: "Sem GPS", classe: "text-vermelho-100", leitura: "GPS indisponível" }
      : gps === "impreciso"
        ? { icone: MapPinOff, texto: `GPS ±${PRECISAO_IMPRECISA} m · acima de ${limiteGps} m`, classe: "text-ouro-500", leitura: `Precisão do GPS ${PRECISAO_IMPRECISA} metros, acima do limite de ${limiteGps}` }
        : { icone: MapPin, texto: "GPS ±6 m", classe: "text-verde-100", leitura: "Precisão do GPS 6 metros, dentro do limite" }
  const IconeGps = chipGps.icone

  return (
    <Dialog
      open={aberto}
      onOpenChange={(a) => {
        setAberto(a)
        if (!a) reiniciar()
      }}
    >
      <DialogTrigger asChild>{gatilho}</DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="max-h-[96vh] max-w-[calc(100%-1rem)] gap-3 overflow-y-auto p-3 sm:max-w-[440px]"
        aria-describedby={`${id}-desc`}
      >
        <div className="flex items-center justify-between gap-2">
          <Button variant="outline" className="size-11" onClick={() => setAberto(false)} aria-label="Fechar câmera">
            <X className="size-5" aria-hidden />
          </Button>
          <DialogTitle className="text-base text-marinho-900">{captura ? "Conferir foto" : "Capturar foto"}</DialogTitle>
          {!captura ? (
            <Button variant="outline" className="min-h-11" onClick={() => capturar("galeria")}>
              <ImageDown aria-hidden /> Galeria
            </Button>
          ) : (
            <span className="w-11" />
          )}
        </div>
        <DialogDescription id={`${id}-desc`} className="sr-only">
          Câmera simulada. A data e a hora vêm do aparelho e não podem ser editadas. O hash SHA-256 é calculado na captura.
        </DialogDescription>
        {itemTexto ? <p className="text-sm text-grafite-600">Evidência do item: {itemTexto}</p> : null}

        {!captura ? (
          <>
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-marinho-800">
              <div className="absolute inset-x-0 top-0 space-y-1 bg-marinho-900/90 px-3 py-2 text-sm">
                <p className={cn("flex items-center gap-1.5 font-semibold", chipGps.classe)}>
                  <IconeGps className="size-4" aria-hidden /> <span aria-hidden>{chipGps.texto}</span>
                  <span className="sr-only">{chipGps.leitura}</span>
                </p>
                <p className={cn("flex items-center gap-1.5 font-semibold", bussola ? "text-verde-100" : "text-ouro-500")}>
                  <Compass className="size-4" aria-hidden /> {bussola ? "Azimute disponível" : "Sem bússola"}
                </p>
                <p className="flex items-center gap-1.5 text-white">
                  <Clock className="size-4" aria-hidden /> {formatarDataHora(hora)} · do aparelho
                </p>
              </div>
              <div className="absolute inset-0 grid place-items-center pt-16 text-celeste-200" aria-hidden>
                <LocateFixed className="size-10" />
              </div>
              <p className="absolute inset-x-0 bottom-2 text-center text-xs text-prata-300">Visor simulado · sem câmera real</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`${id}-leg`}>Legenda</Label>
              <Input id={`${id}-leg`} className="h-11" value={legenda} onChange={(e) => setLegenda(e.target.value)} placeholder="Ex.: fissura na viga V3" />
            </div>

            <fieldset className="space-y-2 rounded-lg border border-prata-300 p-3">
              <legend className="px-1 text-sm font-semibold text-grafite-800">Simulação do aparelho</legend>
              <div className="flex min-h-11 items-center justify-between gap-2">
                <Label htmlFor={`${id}-gpsoff`} className="font-normal">
                  GPS indisponível
                </Label>
                <Switch id={`${id}-gpsoff`} checked={gps === "indisponivel"} onCheckedChange={(v) => setGps(v ? "indisponivel" : "ok")} />
              </div>
              <div className="flex min-h-11 items-center justify-between gap-2">
                <Label htmlFor={`${id}-gpsimp`} className="font-normal">
                  GPS impreciso (±{PRECISAO_IMPRECISA} m)
                </Label>
                <Switch id={`${id}-gpsimp`} checked={gps === "impreciso"} onCheckedChange={(v) => setGps(v ? "impreciso" : "ok")} />
              </div>
              <div className="flex min-h-11 items-center justify-between gap-2">
                <Label htmlFor={`${id}-bus`} className="font-normal">
                  Sem bússola
                </Label>
                <Switch id={`${id}-bus`} checked={!bussola} onCheckedChange={(v) => setBussola(!v)} />
              </div>
            </fieldset>

            <div className="flex justify-center py-1">
              <button
                type="button"
                onClick={() => capturar("camera")}
                className="grid size-[72px] place-items-center rounded-full bg-white ring-4 ring-royal-600 transition-colors hover:bg-prata-100"
                aria-label="Capturar foto"
              >
                <Camera className="size-7 text-royal-600" aria-hidden />
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="relative overflow-hidden rounded-lg ring-1 ring-prata-300">
              {/* eslint-disable-next-line @next/next/no-img-element -- imagem gerada no aparelho (data URL) */}
              <img src={paraDataUrl(captura.svg)} alt={`Pré-visualização: ${legenda || "vista geral"}`} className="block w-full" />
              {flash ? <div className="absolute inset-0 bg-white" aria-hidden /> : null}
              {galeria ? (
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-marinho-900 px-2 py-1 text-xs font-semibold text-white">
                  <ImageDown className="size-3.5" aria-hidden /> Importada
                </span>
              ) : null}
            </div>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-lg bg-prata-100 p-3 text-sm">
              <div className="col-span-2">
                <dt className="text-xs text-grafite-600">Data e hora (do aparelho, não editável)</dt>
                <dd className="font-semibold text-grafite-800 tabular">{formatarDataHora(captura.capturadaEm)}</dd>
              </div>
              <div>
                <dt className="text-xs text-grafite-600">Coordenada</dt>
                <dd className="text-grafite-800 tabular">{formatarCoordenada(captura.latitude, captura.longitude)}</dd>
              </div>
              <div>
                <dt className="text-xs text-grafite-600">Precisão</dt>
                <dd className={cn("tabular", (captura.precisaoM ?? 0) > limiteGps ? "font-semibold text-ouro-700" : "text-grafite-800")}>
                  {captura.precisaoM !== undefined ? `±${captura.precisaoM} m (limite ${limiteGps} m)` : "Sem GPS"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-grafite-600">Azimute</dt>
                <dd className="text-grafite-800 tabular">{captura.azimute !== undefined ? `${captura.azimute}° (${cardeal(captura.azimute)})` : "Sem bússola"}</dd>
              </div>
              <div>
                <dt className="text-xs text-grafite-600">Origem</dt>
                <dd className="text-grafite-800">{galeria ? "Galeria (importada)" : "Câmera do aplicativo"}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-grafite-600">Hash SHA-256 {captura.bytes ? `(${captura.bytes.toLocaleString("pt-BR")} bytes)` : ""}</dt>
                <dd className="font-mono text-xs break-all text-grafite-800">{captura.hash ?? "Calculando…"}</dd>
              </div>
            </dl>
            {captura.hash ? (
              <p className="flex items-center gap-1.5 text-sm font-semibold text-verde-700">
                <ShieldCheck className="size-4" aria-hidden /> Integridade registrada
              </p>
            ) : null}

            {excecaoGps ? (
              <fieldset className="space-y-3 rounded-lg border-l-4 border-ouro-700 bg-ouro-100 p-3">
                <legend className="sr-only">Exceção de localização</legend>
                <p className="font-semibold text-grafite-800">Confirme o local da foto</p>
                <p className="text-sm text-grafite-800">
                  {galeria
                    ? "A foto veio da galeria e não tem o GPS da captura."
                    : `O GPS está indisponível ou com precisão pior que ${limiteGps} m.`}
                </p>
                <div className="space-y-1.5">
                  <Label htmlFor={`${id}-mgps`}>Motivo (obrigatório)</Label>
                  <Textarea
                    id={`${id}-mgps`}
                    value={motivoGps}
                    onChange={(e) => setMotivoGps(e.target.value)}
                    placeholder={galeria ? "Ex.: foto feita com câmera fotográfica" : "Ex.: sem sinal dentro do prédio"}
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-grafite-800">Local da foto (obrigatório)</p>
                  <RadioGroup value={origemLocal} onValueChange={(v) => setOrigemLocal(v as "vistoria" | "digitado")}>
                    <Label htmlFor={`${id}-lv`} className="flex min-h-11 items-start gap-2 rounded-lg bg-white px-3 py-2 font-normal">
                      <RadioGroupItem id={`${id}-lv`} value="vistoria" className="mt-0.5" />
                      <span>
                        Endereço da vistoria
                        <span className="block text-xs text-grafite-600">{vistoria.endereco}</span>
                      </span>
                    </Label>
                    <Label htmlFor={`${id}-ld`} className="flex min-h-11 items-center gap-2 rounded-lg bg-white px-3 py-2 font-normal">
                      <RadioGroupItem id={`${id}-ld`} value="digitado" />
                      Informar outro endereço
                    </Label>
                  </RadioGroup>
                  {origemLocal === "digitado" ? (
                    <Input
                      aria-label="Endereço do local da foto"
                      className="h-11 bg-white"
                      value={enderecoDigitado}
                      onChange={(e) => setEnderecoDigitado(e.target.value)}
                      placeholder="Rua, número e município"
                    />
                  ) : null}
                  <p className="text-xs text-grafite-600">Marcação no mapa fica para a Fase 2 (D21).</p>
                </div>
                <p className="text-sm text-grafite-800">A foto será marcada como exceção no relatório, com este motivo. A precisão medida fica gravada.</p>
              </fieldset>
            ) : null}
            {excecaoAzimute ? (
              <div className="space-y-1.5 rounded-lg border-l-4 border-ouro-700 bg-ouro-100 p-3">
                <Label htmlFor={`${id}-maz`}>Sem bússola · motivo (obrigatório)</Label>
                <Textarea
                  id={`${id}-maz`}
                  value={motivoAzimute}
                  onChange={(e) => setMotivoAzimute(e.target.value)}
                  placeholder="Ex.: aparelho sem sensor de orientação"
                  className="bg-white"
                />
                <p className="text-xs text-grafite-600">Sem azimute, basta o motivo; a foto é aceita (D21).</p>
              </div>
            ) : null}

            {!pronto && captura.hash ? (
              <p className="text-xs text-grafite-600" aria-live="polite">
                Preencha o motivo{excecaoGps ? " e o local" : ""} para usar a foto.
              </p>
            ) : null}
            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" className="min-h-11" onClick={reiniciar}>
                <RotateCcw aria-hidden /> Refazer
              </Button>
              <Button variant="outline" className="min-h-11" disabled={!pronto} onClick={() => salvar(true)}>
                <PenLine aria-hidden /> Anotar
              </Button>
              <Button className="min-h-11" disabled={!pronto} onClick={() => salvar(false)}>
                Usar foto
              </Button>
            </div>
            <p className="text-xs text-grafite-600">“Anotar” guarda a original intacta e cria uma cópia anotada ligada a ela (D22).</p>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
