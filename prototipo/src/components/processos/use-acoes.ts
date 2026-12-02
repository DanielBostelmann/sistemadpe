"use client"

import { useCallback } from "react"
import { toast } from "sonner"
import { agoraIso, novoId, useArmazem } from "@/lib/estado/armazem"
import type { Evento, Notificacao, Processo } from "@/lib/dominio/tipos"

export interface AcaoProcesso {
  processo: Processo
  /** Alteração pura do processo. */
  alterar?: (p: Processo) => Processo
  evento?: Omit<Evento, "id" | "data" | "autorId">
  /** Auditoria obrigatória de toda ação relevante (AGENTS.md, regra 2). */
  auditoria: { acao: string; detalhe: string; objeto?: string }
  /** Avisos no painel; fora da plataforma levam só número e tipo do evento (D35). */
  notificar?: { usuarioId: string; tipo: string; urgente?: boolean }[]
  sucesso: { titulo: string; descricao?: string }
}

/**
 * Executa uma ação sobre um processo: atualiza o armazém, registra o evento na linha do tempo,
 * registra a auditoria, gera os avisos e confirma com um toast (07, seção 2.7).
 */
export function useAcoesProcesso() {
  const { atualizar, registrarEvento, registrarAuditoria } = useArmazem()
  return useCallback(
    ({ processo, alterar, evento, auditoria, notificar, sucesso }: AcaoProcesso) => {
      const objeto = auditoria.objeto ?? processo.numero ?? processo.protocolo
      if (alterar) {
        atualizar((d) => ({ ...d, processos: d.processos.map((p) => (p.id === processo.id ? alterar(p) : p)) }))
      }
      if (evento) registrarEvento(processo.id, evento)
      registrarAuditoria(auditoria.acao, objeto, auditoria.detalhe)
      if (notificar?.length) {
        const novas: Notificacao[] = notificar.map((n) => ({
          id: novoId("n"),
          usuarioId: n.usuarioId,
          data: agoraIso(),
          tipo: n.tipo,
          processoNumero: objeto,
          processoId: processo.id,
          urgente: Boolean(n.urgente),
          lida: false,
          canais: n.urgente ? ["painel", "push", "email"] : ["painel", "email"],
        }))
        atualizar((d) => ({ ...d, notificacoes: [...novas, ...d.notificacoes] }))
      }
      toast.success(sucesso.titulo, sucesso.descricao ? { description: sucesso.descricao } : undefined)
    },
    [atualizar, registrarEvento, registrarAuditoria],
  )
}
