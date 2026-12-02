import type { CodigoFluxo } from "../dominio/tipos"

/** Fases dos fluxos versionados (D08; docs/fase-0/03-fluxos-detalhados.md). */
export const FLUXOS: Record<CodigoFluxo, { nome: string; versao: string; fases: { codigo: string; nome: string }[] }> = {
  F0: {
    nome: "Simplificado",
    versao: "v1",
    fases: [
      { codigo: "F0.01", nome: "Solicitação" },
      { codigo: "F0.02", nome: "Triagem" },
      { codigo: "F0.03", nome: "Execução" },
      { codigo: "F0.04", nome: "Conclusão" },
    ],
  },
  F1: {
    nome: "Vistoria e laudo",
    versao: "v1",
    fases: [
      { codigo: "F1.01", nome: "Solicitação" },
      { codigo: "F1.02", nome: "Triagem" },
      { codigo: "F1.03", nome: "Planejamento" },
      { codigo: "F1.04", nome: "Vistoria" },
      { codigo: "F1.05", nome: "Análise" },
      { codigo: "F1.06", nome: "Relatório/Laudo" },
      { codigo: "F1.07", nome: "Aprovação" },
      { codigo: "F1.08", nome: "Entrega" },
    ],
  },
  F2: {
    nome: "Projeto de reforma, ampliação ou manutenção",
    versao: "v1",
    fases: [
      { codigo: "F2.01", nome: "Solicitação" },
      { codigo: "F2.02", nome: "Triagem" },
      { codigo: "F2.03", nome: "Levantamentos" },
      { codigo: "F2.04", nome: "Viabilidade e programa" },
      { codigo: "F2.05", nome: "Projeto arquitetônico" },
      { codigo: "F2.06", nome: "Projetos complementares" },
      { codigo: "F2.07", nome: "Compatibilização" },
      { codigo: "F2.08", nome: "Orçamento e documentação" },
      { codigo: "F2.09", nome: "Checklist final" },
      { codigo: "F2.10", nome: "Aprovação" },
    ],
  },
  F3: {
    nome: "Fiscalização de obra",
    versao: "v1",
    fases: [
      { codigo: "F3.01", nome: "Preparação" },
      { codigo: "F3.02", nome: "Fiscalização periódica" },
      { codigo: "F3.03", nome: "Registro de execução" },
      { codigo: "F3.04", nome: "Não conformidades" },
      { codigo: "F3.05", nome: "Medições" },
      { codigo: "F3.06", nome: "Recebimento/Relatório final" },
    ],
  },
}

export function nomeFase(codigo: string): string {
  const fluxo = codigo.slice(0, 2) as CodigoFluxo
  return FLUXOS[fluxo]?.fases.find((f) => f.codigo === codigo)?.nome ?? codigo
}

/** Atos críticos por fase (D09): saída aprovada pela Chefia/Subchefia. */
export const FASES_COM_SAIDA_CRITICA = ["F1.07", "F2.04", "F2.10", "F3.06"]
