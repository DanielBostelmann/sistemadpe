/** Exportação CSV no navegador, com identificação do emissor e da data (PRD M14, 04 T-13). */
export function baixarCsv(nomeArquivo: string, cabecalho: string[], linhas: (string | number)[][], emissor: string) {
  const escapar = (v: string | number) => {
    const s = String(v ?? "")
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const conteudo = [
    `# Emitido por: ${emissor}`,
    `# Emitido em: ${new Date().toLocaleString("pt-BR")}`,
    "# Dados fictícios do ambiente de demonstração",
    cabecalho.map(escapar).join(";"),
    ...linhas.map((l) => l.map(escapar).join(";")),
  ].join("\r\n")
  // BOM para o Excel reconhecer UTF-8.
  const blob = new Blob(["\ufeff", conteudo], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = nomeArquivo
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
