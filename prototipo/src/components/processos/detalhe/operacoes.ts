"use client"

import { useMemo } from "react"
import { nomeFase } from "@/lib/dados/fluxos"
import { HOJE, formatarData, somarDiasUteis } from "@/lib/dominio/regras"
import { ESTADOS, NIVEIS_ACESSO, PERFIS, type Estado, type NivelAcesso, type Processo, type Tarefa } from "@/lib/dominio/tipos"
import { novoId, useArmazem } from "@/lib/estado/armazem"
import { contarRepeticoes, faseTemSaidaCritica } from "../regras"
import { useAcoesProcesso } from "../use-acoes"

/** Operações da página do processo. Cada uma atualiza, registra evento e auditoria e confirma com toast. */
export function useOperacoes(processo: Processo) {
  const executar = useAcoesProcesso()
  const { usuario, sessao, dados } = useArmazem()
  const autoria = `${usuario.posto} ${usuario.nome} (${PERFIS[sessao.perfil]})`

  return useMemo(() => {
    const nomeUsuario = (id?: string) => {
      const u = dados.usuarios.find((x) => x.id === id)
      return u ? `${u.posto} ${u.nome}` : "não designado"
    }
    const demandantes = dados.usuarios.filter(
      (u) => u.perfis.includes("DEM") && (u.unidadeId === processo.unidadeDemandanteId || u.unidadeId === processo.unidadeBeneficiadaId),
    )

    return {
      concluirTarefa(t: Tarefa) {
        executar({
          processo,
          alterar: (p) => ({ ...p, tarefas: p.tarefas.map((x) => (x.id === t.id ? { ...x, situacao: "concluida" } : x)) }),
          evento: { tipo: "tarefa", titulo: `Tarefa concluída: ${t.titulo}`, detalhe: `Fase ${nomeFase(t.faseCodigo)}` },
          auditoria: { acao: "tarefa.concluir", detalhe: t.titulo },
          sucesso: { titulo: "Tarefa concluída", descricao: t.titulo },
        })
      },

      concluirFase({ comentario, excecao }: { comentario: string; excecao: boolean }) {
        const atual = processo.faseAtual
        const critica = faseTemSaidaCritica(processo)
        const idx = processo.fases.findIndex((f) => f.codigo === atual)
        const proxima = processo.fases.find((f, i) => i > idx && f.situacao === "nao_iniciada")
        const abertas = processo.tarefas.filter((t) => t.faseCodigo === atual && t.situacao !== "concluida").length
        executar({
          processo,
          alterar: (p) => {
            const fases = p.fases.map((f) =>
              f.codigo === atual
                ? { ...f, situacao: "concluida" as const, fim: HOJE, aprovador: critica ? usuario.id : f.aprovador }
                : proxima && f.codigo === proxima.codigo
                  ? { ...f, situacao: "em_andamento" as const, inicio: HOJE, fim: undefined }
                  : f,
            )
            if (!proxima) return { ...p, fases, estado: "encerrado" as Estado, motivoEstado: undefined, prazoEstado: undefined }
            const tarefa: Tarefa = {
              id: novoId(`${p.id}-t`),
              titulo: `Conduzir a fase ${proxima.nome.toLowerCase()}`,
              responsavelId: p.responsavelId ?? usuario.id,
              prazo: somarDiasUteis(HOJE, 10),
              situacao: "aberta",
              faseCodigo: proxima.codigo,
            }
            return { ...p, fases, faseAtual: proxima.codigo, tarefas: [...p.tarefas, tarefa] }
          },
          evento: {
            tipo: "transicao",
            titulo: proxima
              ? `Fase concluída: ${nomeFase(atual)} → ${proxima.nome}`
              : `Processo encerrado: fase ${nomeFase(atual)} concluída`,
            detalhe: [
              critica ? `Aprovação de ${autoria}, competência de Chefia (D09)` : `Registrado por ${autoria}`,
              comentario ? `Comentário: ${comentario}` : null,
              excecao ? `Exceção aceita com ${abertas} tarefa(s) aberta(s) (RN-025)` : null,
            ]
              .filter(Boolean)
              .join(" · "),
            destaque: excecao,
          },
          auditoria: {
            acao: critica ? "processo.transicao_critica" : "processo.transicao",
            detalhe: `${atual} → ${proxima?.codigo ?? "encerrado"}${excecao ? " · com exceção" : ""}${comentario ? ` · ${comentario}` : ""}`,
          },
          notificar:
            processo.responsavelId && processo.responsavelId !== usuario.id
              ? [{ usuarioId: processo.responsavelId, tipo: proxima ? "Fase concluída" : "Processo encerrado" }]
              : undefined,
          sucesso: {
            titulo: proxima ? `Fase concluída: ${nomeFase(atual)}` : "Processo encerrado",
            descricao: proxima ? `Fase atual: ${proxima.nome}` : undefined,
          },
        })
      },

      mudarEstado(novo: Estado, motivo: string, prazo?: string, destinatario?: string) {
        const anterior = processo.estado
        const motivoCompleto = destinatario ? `${motivo} (destinatário: ${destinatario})` : motivo
        executar({
          processo,
          alterar: (p) => ({ ...p, estado: novo, motivoEstado: motivoCompleto, prazoEstado: prazo }),
          evento: {
            tipo: "estado",
            titulo: `Estado alterado: ${ESTADOS[anterior]} → ${ESTADOS[novo]}`,
            detalhe: `Motivo: ${motivoCompleto}${prazo ? ` · ${novo === "suspenso" || novo === "sobrestado" ? "Revisão" : "Prazo"}: ${formatarData(prazo)}` : ""}`,
            destaque: novo === "suspenso" || novo === "sobrestado",
          },
          auditoria: {
            acao: novo === "suspenso" || novo === "sobrestado" ? "processo.transicao_critica" : "processo.estado",
            detalhe: `${ESTADOS[anterior]} → ${ESTADOS[novo]} · ${motivoCompleto}${prazo ? ` · até ${prazo}` : ""}`,
          },
          notificar: [
            ...(novo === "aguardando_demandante" ? demandantes.map((u) => ({ usuarioId: u.id, tipo: "Pendência dirigida à sua unidade" })) : []),
            ...(processo.responsavelId && processo.responsavelId !== usuario.id
              ? [{ usuarioId: processo.responsavelId, tipo: `Estado alterado para ${ESTADOS[novo].toLowerCase()}` }]
              : []),
          ],
          sucesso: { titulo: `Estado alterado para ${ESTADOS[novo].toLowerCase()}`, descricao: prazo ? `Prazo: ${formatarData(prazo)}` : undefined },
        })
      },

      retomar(motivo: string) {
        const anterior = processo.estado
        executar({
          processo,
          alterar: (p) => ({ ...p, estado: "ativo", motivoEstado: undefined, prazoEstado: undefined }),
          evento: { tipo: "estado", titulo: `Estado alterado: ${ESTADOS[anterior]} → Ativo (retomada)`, detalhe: `Motivo: ${motivo}` },
          auditoria: {
            acao: anterior === "suspenso" || anterior === "sobrestado" ? "processo.transicao_critica" : "processo.estado",
            detalhe: `Retomada: ${ESTADOS[anterior]} → Ativo · ${motivo}`,
          },
          sucesso: { titulo: "Processo retomado", descricao: "O estado voltou a Ativo na mesma fase." },
        })
      },

      dispensarFase(codigo: string, motivo: string) {
        const nome = nomeFase(codigo)
        executar({
          processo,
          alterar: (p) => ({ ...p, fases: p.fases.map((f) => (f.codigo === codigo ? { ...f, situacao: "dispensada" as const } : f)) }),
          evento: { tipo: "excecao", titulo: `Etapa dispensada: ${nome}`, detalhe: `Motivo: ${motivo}`, destaque: true },
          auditoria: { acao: "processo.fase_dispensar", detalhe: `${codigo} ${nome} · ${motivo}` },
          sucesso: { titulo: `Fase dispensada: ${nome}` },
        })
      },

      repetirFase(codigo: string, motivo: string) {
        const nome = nomeFase(codigo)
        const vez = contarRepeticoes(processo, nome) + 2
        const atual = processo.faseAtual
        executar({
          processo,
          alterar: (p) => ({
            ...p,
            faseAtual: codigo,
            fases: p.fases.map((f) =>
              f.codigo === codigo
                ? { ...f, situacao: "em_andamento" as const, inicio: HOJE, fim: undefined }
                : f.codigo === atual
                  ? { ...f, situacao: "nao_iniciada" as const, inicio: undefined, fim: undefined }
                  : f,
            ),
            tarefas: [
              ...p.tarefas,
              {
                id: novoId(`${p.id}-t`),
                titulo: `Refazer a fase ${nome.toLowerCase()} (${vez}ª vez)`,
                responsavelId: p.responsavelId ?? usuario.id,
                prazo: somarDiasUteis(HOJE, 10),
                situacao: "aberta",
                faseCodigo: codigo,
              },
            ],
          }),
          evento: { tipo: "excecao", titulo: `Etapa repetida: ${nome} (${vez}ª vez)`, detalhe: `Motivo: ${motivo}`, destaque: true },
          auditoria: { acao: "processo.fase_repetir", detalhe: `${codigo} ${nome} (${vez}ª vez) · ${motivo}` },
          sucesso: { titulo: `Fase reaberta: ${nome}`, descricao: `${vez}ª vez · fases seguintes ficam a revalidar` },
        })
      },

      reatribuir(novoId_: string, motivo: string) {
        const antigo = processo.responsavelId
        executar({
          processo,
          alterar: (p) => ({
            ...p,
            responsavelId: novoId_,
            equipe: [
              { usuarioId: novoId_, papel: "Responsável principal" },
              ...p.equipe
                .filter((m) => m.usuarioId !== novoId_)
                .map((m) => (m.papel === "Responsável principal" ? { ...m, papel: "Responsável principal anterior" } : m)),
            ],
          }),
          evento: {
            tipo: "atribuicao",
            titulo: "Responsável principal reatribuído",
            detalhe: `${nomeUsuario(antigo)} → ${nomeUsuario(novoId_)} · Motivo: ${motivo}`,
          },
          auditoria: { acao: "processo.reatribuir", detalhe: `${antigo ?? "—"} → ${novoId_} · ${motivo}` },
          notificar: [
            { usuarioId: novoId_, tipo: "Nova atribuição: responsável principal", urgente: true },
            ...(antigo ? [{ usuarioId: antigo, tipo: "Responsabilidade transferida" }] : []),
          ],
          sucesso: { titulo: "Responsável reatribuído", descricao: nomeUsuario(novoId_) },
        })
      },

      mudarNivel(nivel: NivelAcesso, motivo: string) {
        const anterior = processo.nivelAcesso
        executar({
          processo,
          alterar: (p) => ({ ...p, nivelAcesso: nivel }),
          evento: {
            tipo: "estado",
            titulo: `Nível de acesso alterado: ${NIVEIS_ACESSO[anterior]} → ${NIVEIS_ACESSO[nivel]}`,
            detalhe: `Motivo: ${motivo}`,
            interno: true,
          },
          auditoria: { acao: "processo.nivel_acesso", detalhe: `${anterior} → ${nivel} · ${motivo}` },
          notificar:
            processo.responsavelId && processo.responsavelId !== usuario.id
              ? [{ usuarioId: processo.responsavelId, tipo: "Nível de acesso alterado" }]
              : undefined,
          sucesso: { titulo: "Nível de acesso alterado", descricao: NIVEIS_ACESSO[nivel] },
        })
      },
    }
  }, [executar, processo, usuario.id, autoria, dados.usuarios])
}
