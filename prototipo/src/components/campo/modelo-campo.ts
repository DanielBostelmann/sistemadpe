/**
 * Modelo local do modo de campo (07, tela 8; D20 a D23, D34).
 * Os campos extras são opcionais e ficam no próprio registro do armazém.
 */
import type { Foto, ItemChecklist, Parametro, Vistoria } from "@/lib/dominio/tipos"
import type { NcCompleta, SituacaoSinc } from "@/components/contratos/modelo"

export type { SituacaoSinc }

export interface FotoCampo extends Foto {
  /** Imagem simulada (SVG gerado no aparelho) em data URL. */
  imagem?: string
  bytes?: number
  itemId?: string
  /** Cópia anotada: aponta para a original, que nunca muda (D22). */
  derivadaDe?: string
  anotada?: boolean
  motivoGps?: string
  motivoAzimute?: string
  localConfirmado?: { origem: "vistoria" | "digitado"; endereco: string }
}

export interface ItemCampo extends ItemChecklist {
  sincronizacao?: SituacaoSinc
  justificativa?: string
  respondidoEm?: string
}

export interface MedicaoPreliminar {
  percentual: number
  servicos: string
  registradaEm: string
  sincronizacao: SituacaoSinc
}

export interface VistoriaCampo extends Vistoria {
  checklist: ItemCampo[]
  fotos: FotoCampo[]
  pacoteBaixadoEm?: string
  ultimoEnvio?: string
  observacoesSinc?: SituacaoSinc
  medicaoPreliminar?: MedicaoPreliminar
  concluidaEm?: string
}

/**
 * Estado do aparelho na semente: as vistorias "preparada" foram baixadas e
 * sincronizadas pela última vez em 29/11, para a demonstração mostrar o aviso de 24 h (D20).
 */
export const ULTIMO_ENVIO_SEMENTE = "2026-11-29T16:20:00"

export function pacotePronto(v: VistoriaCampo) {
  return Boolean(v.pacoteBaixadoEm) || v.situacao === "preparada" || v.situacao === "em_campo"
}

export function ultimoEnvio(v: VistoriaCampo): string | undefined {
  if (v.ultimoEnvio) return v.ultimoEnvio
  if (v.situacao === "preparada" || v.situacao === "em_campo") return ULTIMO_ENVIO_SEMENTE
  if (v.situacao === "concluida") return `${v.data}T18:00:00`
  return undefined
}

export function horasEntre(inicio: string, fim: string) {
  return Math.max(0, (new Date(fim).getTime() - new Date(inicio).getTime()) / 3_600_000)
}

export function descreverHoras(h: number) {
  if (h < 1) return "menos de 1 h"
  if (h < 48) return `${Math.floor(h)} h`
  return `${Math.floor(h / 24)} dias`
}

export type TipoRegistro = "foto" | "item" | "observacao" | "medicao" | "nc"

export interface RegistroCampo {
  chave: string
  tipo: TipoRegistro
  vistoriaId: string
  id: string
  rotulo: string
  situacao: SituacaoSinc
}

/** Todos os registros criados na vistoria, com a situação de envio (07, 8e). */
export function registrosDaVistoria(v: VistoriaCampo, ncs: NcCompleta[]): RegistroCampo[] {
  const lista: RegistroCampo[] = []
  v.checklist.forEach((i, k) => {
    if (i.sincronizacao && (i.resposta || i.observacao))
      lista.push({ chave: `item:${i.id}`, tipo: "item", vistoriaId: v.id, id: i.id, rotulo: `Item ${k + 1} · ${i.texto}`, situacao: i.sincronizacao })
  })
  v.fotos.forEach((f) =>
    lista.push({ chave: `foto:${f.id}`, tipo: "foto", vistoriaId: v.id, id: f.id, rotulo: `Foto · ${f.legenda}`, situacao: f.sincronizacao }),
  )
  ncs
    .filter((n) => n.vistoriaId === v.id && n.sincronizacao)
    .forEach((n) =>
      lista.push({ chave: `nc:${n.id}`, tipo: "nc", vistoriaId: v.id, id: n.id, rotulo: `NC · ${n.titulo}`, situacao: n.sincronizacao! }),
    )
  if (v.observacoesSinc)
    lista.push({ chave: `obs:${v.id}`, tipo: "observacao", vistoriaId: v.id, id: v.id, rotulo: "Observações gerais", situacao: v.observacoesSinc })
  if (v.medicaoPreliminar)
    lista.push({
      chave: `med:${v.id}`,
      tipo: "medicao",
      vistoriaId: v.id,
      id: v.id,
      rotulo: `Medição preliminar · ${v.medicaoPreliminar.percentual}%`,
      situacao: v.medicaoPreliminar.sincronizacao,
    })
  return lista
}

export function parametroNumero(parametros: Parametro[], chave: string, padrao: number) {
  const p = parametros.find((x) => x.chave === chave)
  const n = p ? Number.parseFloat(p.valor.replace(",", ".")) : Number.NaN
  return Number.isFinite(n) ? n : padrao
}

const CARDEAIS = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"]
export function cardeal(graus: number) {
  return CARDEAIS[Math.round(((graus % 360) + 360) % 360 / 45) % 8]
}

export function formatarCoordenada(lat?: number, lon?: number) {
  if (lat === undefined || lon === undefined) return "Sem coordenada"
  return `${lat.toFixed(5)}, ${lon.toFixed(5)}`
}

/** SHA-256 com a Web Crypto API sobre os bytes gerados (05, seção 1; D22). */
export async function sha256Hex(conteudo: string): Promise<{ hash: string; bytes: number }> {
  const dados = new TextEncoder().encode(conteudo)
  const buffer = await crypto.subtle.digest("SHA-256", dados)
  const hash = Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
  return { hash, bytes: dados.byteLength }
}

export function criptografiaDisponivel() {
  return typeof crypto !== "undefined" && typeof crypto.subtle?.digest === "function"
}

function aleatorio(semente: number) {
  let s = semente % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/**
 * Gera a imagem simulada da foto (SVG) sem câmera real. Cada captura tem uma cena
 * diferente (semente) e os metadados gravados no canto, como numa câmera de obra.
 */
export function gerarSvgFoto(opcoes: {
  semente: number
  legenda: string
  quando: string
  coordenada?: string
  azimute?: number
  galeria?: boolean
}) {
  const r = aleatorio(opcoes.semente)
  const ceu = opcoes.galeria ? "#c5ccd6" : "#bfe3f7"
  const blocos = Array.from({ length: 5 }, (_, i) => {
    const x = 20 + i * 76 + r() * 10
    const h = 90 + r() * 120
    return `<rect x="${x.toFixed(0)}" y="${(260 - h).toFixed(0)}" width="${(58 + r() * 12).toFixed(0)}" height="${h.toFixed(0)}" fill="${i % 2 ? "#7b8494" : "#4a5260"}" rx="3"/>`
  }).join("")
  const janelas = Array.from({ length: 14 }, () => {
    const x = 30 + r() * 340
    const y = 90 + r() * 140
    return `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="10" height="14" fill="#eef1f5" opacity="0.8"/>`
  }).join("")
  const fissura = `<path d="M${(120 + r() * 80).toFixed(0)} 120 l${(10 + r() * 20).toFixed(0)} 30 l-${(5 + r() * 10).toFixed(0)} 25 l${(15 + r() * 20).toFixed(0)} 35" stroke="#262b33" stroke-width="2.5" fill="none"/>`
  const texto = (s: string) => s.replace(/[<>&"]/g, "")
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">
<rect width="400" height="300" fill="${ceu}"/>
<circle cx="${(320 + r() * 40).toFixed(0)}" cy="50" r="22" fill="#fbf0cf"/>
<rect y="255" width="400" height="45" fill="#8a6508" opacity="0.55"/>
${blocos}${janelas}${fissura}
<rect y="262" width="400" height="38" fill="#0a1a33" opacity="0.85"/>
<text x="10" y="278" font-family="monospace" font-size="11" fill="#ffffff">${texto(opcoes.quando)} · ${texto(opcoes.coordenada ?? "sem GPS")}${opcoes.azimute !== undefined ? ` · ${opcoes.azimute}°` : ""}</text>
<text x="10" y="293" font-family="monospace" font-size="10" fill="#bfe3f7">${texto(opcoes.legenda).slice(0, 52)} · FOTO SIMULADA${opcoes.galeria ? " · IMPORTADA" : ""}</text>
</svg>`
}

/** Anotação gera cópia derivada: a original continua intacta (D22, RF-072). */
export function anotarSvg(svg: string) {
  const marca = `<g><circle cx="190" cy="165" r="48" fill="none" stroke="#b42318" stroke-width="4"/>
<path d="M300 70 L232 132" stroke="#b42318" stroke-width="4"/><path d="M232 132 l4 -16 l12 10 z" fill="#b42318"/>
<rect x="250" y="46" width="132" height="24" rx="4" fill="#b42318"/><text x="258" y="63" font-family="sans-serif" font-size="13" fill="#ffffff">Anotação do fiscal</text></g>`
  return svg.replace("</svg>", `${marca}</svg>`)
}

export function paraDataUrl(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export function svgDeDataUrl(url?: string) {
  if (!url) return undefined
  const i = url.indexOf(",")
  return i >= 0 ? decodeURIComponent(url.slice(i + 1)) : undefined
}

/** Coordenada base fictícia por vistoria, para a simulação de GPS. */
export function coordenadaBase(v: Vistoria): { lat: number; lon: number } {
  const ref = v.fotos.find((f) => f.latitude !== undefined)
  if (ref?.latitude !== undefined && ref.longitude !== undefined) return { lat: ref.latitude, lon: ref.longitude }
  const n = Number.parseInt(v.id.replace(/\D/g, ""), 10) || 1
  return { lat: -8.76 - n * 0.37, lon: -63.9 + n * 0.41 }
}
