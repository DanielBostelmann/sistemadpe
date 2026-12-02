"use client"

import { useMemo } from "react"
import { FLUXOS } from "@/lib/dados/fluxos"
import { HOJE, formatarData, somarDiasUteis } from "@/lib/dominio/regras"
import { PORTES, PRIORIDADES, TIPOS_DEMANDA, type CodigoFluxo, type Porte, type Prioridade, type Processo, type TipoDemanda } from "@/lib/dominio/tipos"
import { useArmazem } from "@/lib/estado/armazem"
import {
  codigoFaseAposTriagem,
  codigoFaseTriagem,
  fasesNaAceitacao,
  proximoNumeroDpe,
  type Pendencia,
  type ProcessoEstendido,
} from "../regras"
import { useAcoesProcesso } from "../use-acoes"

export interface DadosNivel2 {
  competente: boolean
  tipo: TipoDemanda
  fluxo: CodigoFluxo
  porte: Porte
  prioridade: Prioridade
  fundamento: string
}

export interface DadosAceitacao {
  responsavelId: string
  fluxo: CodigoFluxo
  porte: Porte
  prioridade: Prioridade
  proximaAcao: string
}

/** Atos da triagem em três níveis (D07, 04 seção 3.2, 08 V-09 a V-12). */
export function useOperacoesTriagem() {
  const executar = useAcoesProcesso()
  const { dados, usuario, registrarEvento } = useArmazem()

  return useMemo(() => {
    const nome = (id?: string) => {
      const u = dados.usuarios.find((x) => x.id === id)
      return u ? `${u.posto} ${u.nome}` : "—"
    }
    const chefia = dados.usuarios.filter((u) => u.unidadeId === "dpe" && (u.perfis.includes("CHE") || u.perfis.includes("SUB")))
    const cpof = dados.usuarios.filter((u) => u.perfis.includes("CPO"))
    const demandantes = (p: Processo) =>
      dados.usuarios.filter((u) => u.perfis.includes("DEM") && (u.unidadeId === p.unidadeDemandanteId || u.unidadeId === p.unidadeBeneficiadaId))

    return {
      encaminharNivel2(p: Processo) {
        const tt = p.responsavelId
        executar({
          processo: p,
          alterar: (x) => ({ ...x, estado: "em_triagem", nivelTriagem: 2 }),
          evento: {
            tipo: "transicao",
            titulo: "Triagem nível 1 concluída",
            detalhe: tt ? `Cadastro, documentos e unidade conferidos · reencaminhado a ${nome(tt)}` : "Cadastro, documentos e unidade conferidos · aguardando designação do técnico pela Chefia",
          },
          auditoria: { acao: "triagem.nivel1", detalhe: "Conferência concluída; encaminhada ao nível 2" },
          notificar: tt
            ? [{ usuarioId: tt, tipo: "Solicitação para análise técnica (triagem nível 2)" }]
            : chefia.map((u) => ({ usuarioId: u.id, tipo: "Designar técnico da triagem" })),
          sucesso: { titulo: "Encaminhada ao nível 2", descricao: tt ? nome(tt) : "Aguardando designação do técnico pela Chefia (08 V-09)" },
        })
      },

      designarTecnico(p: Processo, tecnicoId: string, motivo?: string) {
        const anterior = p.responsavelId
        executar({
          processo: p,
          alterar: (x) => ({ ...x, responsavelId: tecnicoId }),
          evento: {
            tipo: "atribuicao",
            titulo: anterior ? "Técnico da triagem substituído" : "Técnico da triagem designado",
            detalhe: `${anterior ? `${nome(anterior)} → ` : ""}${nome(tecnicoId)} · responsável provisório (D13)${motivo ? ` · Motivo: ${motivo}` : ""}`,
          },
          auditoria: { acao: "triagem.designar_tecnico", detalhe: `${anterior ?? "—"} → ${tecnicoId}${motivo ? ` · ${motivo}` : ""}` },
          notificar: [{ usuarioId: tecnicoId, tipo: "Nova atribuição: análise técnica da triagem", urgente: true }],
          sucesso: { titulo: "Técnico da triagem designado", descricao: nome(tecnicoId) },
        })
      },

      encaminharNivel3(p: Processo, d: DadosNivel2) {
        const provisoria = p.situacaoPrioridade === "critica_provisoria"
        executar({
          processo: p,
          alterar: (x) => ({
            ...x,
            nivelTriagem: 3,
            tipo: d.tipo,
            fluxo: d.fluxo,
            porte: d.porte,
            faseAtual: codigoFaseTriagem(d.fluxo),
            prioridade: provisoria ? x.prioridade : d.prioridade,
            situacaoPrioridade: provisoria ? x.situacaoPrioridade : "proposta",
          }),
          evento: {
            tipo: "transicao",
            titulo: "Triagem nível 2 concluída",
            detalhe: `${d.competente ? "Competência da DPE confirmada" : "Técnico recomenda não aceitar (sem competência da DPE)"} · ${TIPOS_DEMANDA[d.tipo]} · ${d.fluxo} ${FLUXOS[d.fluxo].nome} · ${PORTES[d.porte]}`,
          },
          auditoria: {
            acao: "triagem.nivel2",
            detalhe: `Competente: ${d.competente ? "sim" : "não"} · ${d.tipo} · ${d.fluxo} · ${d.porte} · prioridade proposta ${d.prioridade} · fundamento: ${d.fundamento}`,
          },
          notificar: chefia.map((u) => ({ usuarioId: u.id, tipo: "Solicitação aguardando aceitação (nível 3)" })),
          sucesso: { titulo: "Encaminhada à aceitação", descricao: "Nível 3 · Chefia ou Subchefia" },
        })
        registrarEvento(p.id, {
          tipo: "prioridade",
          titulo: `Prioridade proposta pela triagem: ${PRIORIDADES[d.prioridade].toLowerCase()}`,
          detalhe: `Fundamento: ${d.fundamento}`,
          interno: true,
        })
      },

      devolver(p: Processo, pendencias: Omit<Pendencia, "id" | "situacao">[]) {
        const lista: Pendencia[] = pendencias.map((x, i) => ({ ...x, id: `${p.id}-pend-${Date.now().toString(36)}-${i}`, situacao: "aberta" }))
        const prazo = lista.map((x) => x.prazo).sort().at(-1)
        const nivel = p.nivelTriagem ?? 1
        executar({
          processo: p,
          alterar: (x) => ({
            ...(x as ProcessoEstendido),
            estado: "devolvido",
            nivelTriagem: undefined,
            motivoEstado: lista.map((y) => y.descricao).join("; "),
            prazoEstado: prazo,
            pendencias: lista,
          }),
          evento: {
            tipo: "estado",
            titulo: "Devolvido para complementação",
            detalhe: `${lista.map((y) => `${y.descricao} (${y.responsavel}, até ${formatarData(y.prazo)})`).join("; ")}`,
          },
          auditoria: { acao: "solicitacao.devolver", detalhe: `Nível ${nivel} · ${lista.map((y) => y.descricao).join("; ")}` },
          notificar: demandantes(p).map((u) => ({ usuarioId: u.id, tipo: "Solicitação devolvida para complementação" })),
          sucesso: { titulo: "Devolvida para complementação", descricao: prazo ? `Prazo: ${formatarData(prazo)}` : undefined },
        })
      },

      aceitar(p: Processo, d: DadosAceitacao) {
        const numero = proximoNumeroDpe(dados.processos)
        const provisoria = p.situacaoPrioridade === "critica_provisoria"
        const fase = codigoFaseAposTriagem(d.fluxo)
        executar({
          processo: p,
          alterar: (x) => {
            if (x.numero) return x // aceitação concorrente não repete número (M03, aceite)
            return {
              ...(x as ProcessoEstendido),
              numero,
              estado: "ativo",
              aceitacao: HOJE,
              nivelTriagem: undefined,
              fluxo: d.fluxo,
              porte: d.porte,
              prioridade: provisoria ? x.prioridade : d.prioridade,
              situacaoPrioridade: provisoria ? "critica_provisoria" : "aguardando_homologacao",
              responsavelId: d.responsavelId,
              equipe: [{ usuarioId: d.responsavelId, papel: "Responsável principal" }],
              fases: fasesNaAceitacao(d.fluxo, x.abertura),
              faseAtual: fase,
              motivoEstado: undefined,
              prazoEstado: undefined,
              proximaAcao: d.proximaAcao,
              tarefas: [
                {
                  id: `${x.id}-t1`,
                  titulo: d.proximaAcao,
                  responsavelId: d.responsavelId,
                  prazo: somarDiasUteis(HOJE, 5),
                  situacao: "aberta",
                  faseCodigo: fase,
                },
              ],
            }
          },
          evento: {
            tipo: "transicao",
            titulo: `Demanda aceita · número ${numero} gerado`,
            detalhe: `Aceitação pela ${usuario.perfis.includes("SUB") ? "Subchefia (com delegação)" : "Chefia"} (triagem nível 3) · ${d.fluxo} ${FLUXOS[d.fluxo].nome} · ${PORTES[d.porte]}`,
            destaque: true,
          },
          auditoria: {
            acao: "triagem.aceitar",
            objeto: numero,
            detalhe: `${p.protocolo} → ${numero} · RP ${d.responsavelId} · ${d.fluxo} · ${d.porte} · prioridade ${d.prioridade} · próxima ação: ${d.proximaAcao}`,
          },
          notificar: [
            { usuarioId: d.responsavelId, tipo: "Nova atribuição: responsável principal", urgente: true },
            ...(provisoria ? [] : cpof.map((u) => ({ usuarioId: u.id, tipo: "Homologar prioridade proposta" }))),
            ...demandantes(p).map((u) => ({ usuarioId: u.id, tipo: "Solicitação aceita como processo DPE" })),
          ],
          sucesso: { titulo: `Processo ${numero} criado`, descricao: `Fase ${FLUXOS[d.fluxo].fases.find((f) => f.codigo === fase)?.nome}` },
        })
        registrarEvento(p.id, { tipo: "atribuicao", titulo: "Responsável principal designado", detalhe: nome(d.responsavelId) })
        return numero
      },

      naoAceitar(p: Processo, motivo: string) {
        executar({
          processo: p,
          alterar: (x) => ({
            ...(x as ProcessoEstendido),
            estado: "cancelado",
            nivelTriagem: undefined,
            motivoEstado: `Não aceita: ${motivo}`,
            prazoEstado: undefined,
            resultado: "NAO_ACEITA",
          }),
          evento: { tipo: "estado", titulo: "Solicitação não aceita", detalhe: `Motivo: ${motivo} · mantém só o protocolo (D04)` },
          auditoria: { acao: "triagem.nao_aceitar", detalhe: motivo },
          notificar: demandantes(p).map((u) => ({ usuarioId: u.id, tipo: "Solicitação não aceita" })),
          sucesso: { titulo: "Solicitação não aceita", descricao: "O registro mantém só o protocolo." },
        })
      },

      criticaProvisoria(p: Processo, motivo: string) {
        const prazo = somarDiasUteis(HOJE, 2)
        const anterior = p.prioridade
        executar({
          processo: p,
          alterar: (x) => ({ ...x, prioridade: "critica", situacaoPrioridade: "critica_provisoria", prazoRatificacao: prazo }),
          evento: {
            tipo: "prioridade",
            titulo: "Prioridade crítica provisória aplicada pela Chefia",
            detalhe: `Motivo: ${motivo} · CPOF deve ratificar até ${formatarData(prazo)} (2 dias úteis, D06)`,
            destaque: true,
          },
          auditoria: { acao: "prioridade.provisoria", detalhe: `${PRIORIDADES[anterior]} → Crítica (provisória) · ${motivo}` },
          notificar: cpof.map((u) => ({ usuarioId: u.id, tipo: "Ratificar prioridade crítica provisória", urgente: true })),
          sucesso: { titulo: "Crítica provisória aplicada", descricao: `O CPOF tem até ${formatarData(prazo)} para ratificar.` },
        })
      },
    }
  }, [executar, dados.usuarios, dados.processos, usuario.perfis, registrarEvento])
}
