import type { Parametro } from "@/lib/dominio/tipos"

/** Valor vigente na data: a última vigência aprovada com início até a data (D12). */
export function vigenteEm(p: Parametro, data: string) {
  const ordenadas = [...p.vigencia].sort((a, b) => (a.desde < b.desde ? -1 : 1))
  const atual = [...ordenadas].reverse().find((v) => v.desde <= data) ?? ordenadas[0]
  const agendadas = ordenadas.filter((v) => v.desde > data)
  return { atual, agendadas }
}

export function numeroDoParametro(parametros: Parametro[], chave: string, data: string, padrao: number) {
  const p = parametros.find((x) => x.chave === chave)
  if (!p) return padrao
  const n = Number.parseInt(vigenteEm(p, data).atual?.valor ?? "", 10)
  return Number.isFinite(n) ? n : padrao
}

export function somarMeses(iso: string, meses: number) {
  const d = new Date(`${iso}T12:00:00`)
  d.setMonth(d.getMonth() + meses)
  return d.toISOString().slice(0, 10)
}
