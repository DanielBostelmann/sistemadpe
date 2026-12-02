import { z } from "zod"
import { HOJE } from "@/lib/dominio/regras"
import { NATUREZAS_PRAZO, TIPOS_DEMANDA, type NaturezaPrazo, type TipoDemanda } from "@/lib/dominio/tipos"

const tipos = Object.keys(TIPOS_DEMANDA) as [TipoDemanda, ...TipoDemanda[]]
const naturezas = Object.keys(NATUREZAS_PRAZO) as [NaturezaPrazo, ...NaturezaPrazo[]]

export const ORIGENS = [
  "Necessidade identificada pela própria unidade",
  "Determinação do comando",
  "Recomendação de órgão de controle",
  "Decisão judicial ou do Ministério Público",
  "Vistoria ou laudo anterior",
  "Outra origem",
]

/** Urgência informada pelo demandante (08, 07 VAL-21). "Muito alta" equivale a crítica só para ordenar a fila. */
export const URGENCIAS = [
  { valor: "baixa", rotulo: "Baixa", texto: "Pode aguardar o planejamento normal da DPE." },
  { valor: "media", rotulo: "Média", texto: "Precisa ser tratada nos próximos meses." },
  { valor: "alta", rotulo: "Alta", texto: "Afeta o funcionamento da unidade ou tem prazo próximo." },
  { valor: "critica", rotulo: "Muito alta", texto: "Há risco a pessoas ou ao patrimônio. A DPE avalia se cabe prioridade crítica." },
] as const

// Passo 1 · Tipo (com campos condicionais por tipo, PRD M03)
export const passoTipo = z
  .object({
    tipo: z.enum(tipos, { error: "Escolha o tipo de demanda" }),
    riscoImediato: z.enum(["sim", "nao"]).optional(),
    problemaObservado: z.string().optional(),
    areaAproximada: z.string().optional(),
    imovelProprio: z.enum(["sim", "nao", "nao_sei"]).optional(),
    numeroContrato: z.string().optional(),
    enderecoOfertado: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    if ((v.tipo === "vistoria" || v.tipo === "laudo") && !v.riscoImediato) {
      ctx.addIssue({ code: "custom", path: ["riscoImediato"], message: "Informe se há risco imediato a pessoas, pois o tipo é vistoria ou laudo" })
    }
    if ((v.tipo === "vistoria" || v.tipo === "laudo") && (v.problemaObservado ?? "").trim().length < 10) {
      ctx.addIssue({ code: "custom", path: ["problemaObservado"], message: "Descreva o problema observado em pelo menos 10 caracteres" })
    }
    if (v.tipo === "fiscalizacao" && (v.numeroContrato ?? "").trim().length < 3) {
      ctx.addIssue({ code: "custom", path: ["numeroContrato"], message: "Informe o número do contrato da obra a fiscalizar" })
    }
    if (v.tipo === "locacao" && (v.enderecoOfertado ?? "").trim().length < 5) {
      ctx.addIssue({ code: "custom", path: ["enderecoOfertado"], message: "Informe o endereço do imóvel ofertado para locação" })
    }
  })

// Passo 2 · Unidade e local (D03)
export const passoLocal = z.object({
  unidadeDemandanteId: z.string().min(1, "Escolha a unidade demandante"),
  unidadeBeneficiadaId: z.string().min(1, "Escolha a unidade beneficiada"),
  municipio: z.string().trim().min(2, "Informe o município"),
  imovel: z.string().trim().min(5, "Informe o imóvel ou o endereço com pelo menos 5 caracteres"),
})

// Passo 3 · Descrição e justificativa
export const passoDescricao = z.object({
  titulo: z.string().trim().min(8, "Escreva um título com pelo menos 8 caracteres").max(120, "Use no máximo 120 caracteres no título"),
  descricao: z.string().trim().min(30, "Descreva o pedido com pelo menos 30 caracteres").max(2000, "Use no máximo 2.000 caracteres"),
  justificativa: z.string().trim().min(20, "Explique a justificativa com pelo menos 20 caracteres"),
  origem: z.string().min(1, "Escolha a origem da demanda"),
})

// Passo 4 · Urgência e prazos (D05)
export const passoUrgencia = z
  .object({
    urgencia: z.enum(["baixa", "media", "alta", "critica"], { error: "Escolha a urgência" }),
    temPrazo: z.boolean(),
    naturezaPrazo: z.enum(naturezas).optional(),
    dataPrazo: z.string().optional(),
    fundamentoPrazo: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    if (!v.temPrazo) return
    if (!v.naturezaPrazo) ctx.addIssue({ code: "custom", path: ["naturezaPrazo"], message: "Escolha a natureza do prazo, pois você marcou que existe prazo imposto" })
    if (!v.dataPrazo) ctx.addIssue({ code: "custom", path: ["dataPrazo"], message: "Informe a data do prazo, pois você marcou que existe prazo imposto" })
    else if (v.dataPrazo < HOJE) ctx.addIssue({ code: "custom", path: ["dataPrazo"], message: "A data do prazo não pode estar no passado" })
  })

// Passo 6 · Contato
export const passoContato = z.object({
  telefone: z.string().trim().min(8, "Informe um telefone funcional para contato (mínimo 8 dígitos)"),
  observacaoContato: z.string().optional(),
})

export const esquemaSolicitacao = passoTipo.and(passoLocal).and(passoDescricao).and(passoUrgencia).and(passoContato)
export type ValoresSolicitacao = z.input<typeof esquemaSolicitacao>

export const PASSOS = [
  { numero: 1, titulo: "Tipo", tituloLongo: "Tipo de demanda", esquema: passoTipo },
  { numero: 2, titulo: "Unidade e local", tituloLongo: "Unidade e local", esquema: passoLocal },
  { numero: 3, titulo: "Descrição", tituloLongo: "Descrição e justificativa", esquema: passoDescricao },
  { numero: 4, titulo: "Urgência e prazos", tituloLongo: "Urgência e prazos", esquema: passoUrgencia },
  { numero: 5, titulo: "Documentos", tituloLongo: "Documentos", esquema: null },
  { numero: 6, titulo: "Revisão", tituloLongo: "Revisão e envio", esquema: passoContato },
] as const

export function valoresIniciais(unidadeId: string): ValoresSolicitacao {
  return {
    tipo: undefined as unknown as TipoDemanda,
    riscoImediato: undefined,
    problemaObservado: "",
    areaAproximada: "",
    imovelProprio: undefined,
    numeroContrato: "",
    enderecoOfertado: "",
    unidadeDemandanteId: unidadeId,
    unidadeBeneficiadaId: unidadeId,
    municipio: "",
    imovel: "",
    titulo: "",
    descricao: "",
    justificativa: "",
    origem: "",
    urgencia: undefined as unknown as "media",
    temPrazo: false,
    naturezaPrazo: undefined,
    dataPrazo: "",
    fundamentoPrazo: "",
    telefone: "",
    observacaoContato: "",
  }
}
