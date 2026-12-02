/**
 * Exportação CSV gerada no navegador (RF-119): mesmo recorte da prévia, com cabeçalho que
 * identifica emissor, data e filtros (PRD M14). Separador ";" e BOM para abrir no Excel em pt-BR.
 */
export type Celula = string | number | undefined | null

function escapar(v: Celula): string {
  if (v === undefined || v === null) return ""
  const s = typeof v === "number" ? v.toLocaleString("pt-BR") : v
  return /[";\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
}

export function montarCsv({
  titulo,
  emissor,
  emitidoEm,
  filtros,
  colunas,
  linhas,
}: {
  titulo: string
  emissor: string
  emitidoEm: string
  filtros?: string
  colunas: string[]
  linhas: Celula[][]
}): string {
  const cabecalho = [
    [`Relatório: ${titulo}`],
    [`Emitido por: ${emissor}`],
    [`Data de emissão: ${emitidoEm}`],
    [`Filtros: ${filtros ?? "nenhum"}`],
    ["Plataforma DPE · PMRO · protótipo com dados fictícios (D31)"],
    [],
  ]
  return [...cabecalho, colunas, ...linhas].map((l) => l.map(escapar).join(";")).join("\r\n")
}

export function baixarArquivo(nome: string, conteudo: string, tipo = "text/csv;charset=utf-8") {
  const blob = new Blob(["\uFEFF", conteudo], { type: tipo })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = nome
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function nomeArquivo(base: string, data: string) {
  const limpo = base
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
  return `${limpo}_${data.slice(0, 10)}.csv`
}
