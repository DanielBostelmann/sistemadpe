"use client"

import { useCallback } from "react"
import { HOJE } from "@/lib/dominio/regras"
import type { Contrato, Notificacao, Perfil, Usuario } from "@/lib/dominio/tipos"
import { agoraIso, novoId, useArmazem, type Dados } from "@/lib/estado/armazem"
import { ehChefia, empresaDoUsuario, mesmaEmpresa, ncAtiva, type CicloRegistro, type FaseNc, type NcCompleta } from "./modelo"

/** Avisos às pessoas da contratada do contrato (D35: só número e tipo do evento). */
export function avisarContratada(d: Dados, contrato: Contrato | undefined, tipo: string, processoId: string, urgente: boolean): Notificacao[] {
  if (!contrato) return []
  const processo = d.processos.find((p) => p.id === processoId)
  return d.usuarios
    .filter((u) => u.perfis.includes("CTD") && mesmaEmpresa(empresaDoUsuario(u), contrato.empresa))
    .map((u) => ({
      id: novoId("n"),
      usuarioId: u.id,
      data: agoraIso(),
      tipo,
      processoNumero: processo?.numero ?? processo?.protocolo ?? "—",
      processoId,
      urgente,
      lida: false,
      canais: ["painel", "email"] as Notificacao["canais"],
    }))
}

export function avisarUsuario(d: Dados, usuarioId: string | undefined, tipo: string, processoId: string, urgente = false): Notificacao[] {
  if (!usuarioId) return []
  const processo = d.processos.find((p) => p.id === processoId)
  return [
    {
      id: novoId("n"),
      usuarioId,
      data: agoraIso(),
      tipo,
      processoNumero: processo?.numero ?? processo?.protocolo ?? "—",
      processoId,
      urgente,
      lida: false,
      canais: ["painel", "email"],
    },
  ]
}

export interface PermissaoNc {
  pode: boolean
  motivo?: string
}

/** Alçadas de NC (04, M10): fiscal designado verifica e encerra; CHE/SUB cancelam; contratada nunca encerra. */
export function permissoesNc(nc: NcCompleta, fase: FaseNc, contrato: Contrato | undefined, usuario: Usuario, perfil: Perfil) {
  const chefia = ehChefia(perfil)
  const fiscal =
    (perfil === "FIS" || perfil === "TEC") && (contrato ? contrato.fiscalId === usuario.id : nc.abertaPor === usuario.id)
  const atua = fiscal || chefia
  const semAlcada =
    perfil === "GCT"
      ? "O gestor acompanha a NC; quem notifica, verifica e encerra é o fiscal designado (04, M10)."
      : perfil === "CTD"
        ? "A contratada responde e envia evidências; o encerramento é da DPE (D41)."
        : "Somente o fiscal designado no contrato ou a Chefia/Subchefia atua nesta NC (04, M10)."
  const ativa = ncAtiva(nc)
  const r = (cond: boolean, motivoEstado: string): PermissaoNc =>
    !atua ? { pode: false, motivo: semAlcada } : cond ? { pode: true } : { pode: false, motivo: motivoEstado }
  return {
    atua,
    notificar: r(fase === "aberta", "A contratada já foi notificada desta NC."),
    registrarResposta: r(
      fase === "notificada" || fase === "em_correcao" || fase === "reaberta",
      fase === "aberta" ? "Notifique a contratada antes de registrar a resposta." : "Não há correção aguardando resposta.",
    ),
    iniciarVerificacao: r(fase === "respondida", "A verificação começa depois que a contratada responde."),
    encerrar: r(
      fase === "em_verificacao",
      fase === "respondida"
        ? "Inicie a verificação antes de encerrar (RF-081)."
        : "O encerramento exige verificação do fiscal concluída (RF-081).",
    ),
    devolver: r(fase === "em_verificacao", "Só é possível devolver uma resposta em verificação."),
    reabrir: r(fase === "encerrada", "Só uma NC encerrada pode ser reaberta."),
    alterar: r(ativa, "NC encerrada ou cancelada não muda de criticidade ou prazo."),
    cancelar: !chefia
      ? { pode: false, motivo: "Cancelamento autorizado só pela Chefia ou Subchefia (04, M10)." }
      : ativa
        ? { pode: true }
        : { pode: false, motivo: "NC já encerrada ou cancelada." },
  }
}

/** Operações do ciclo de NC com histórico, evento no processo e auditoria. */
export function useOperacoesNc() {
  const { atualizar, registrarAuditoria, registrarEvento, sessao } = useArmazem()

  const alterarNc = useCallback(
    (
      nc: NcCompleta,
      mudar: (n: NcCompleta) => NcCompleta,
      registro: { acao: string; detalhe?: string; auditoria: string; evento?: string; tipoEvento?: "campo" | "comunicacao" },
      avisos?: (d: Dados, n: NcCompleta) => Notificacao[],
    ) => {
      const ciclo: CicloRegistro = { data: agoraIso(), autorId: sessao.usuarioId, acao: registro.acao, detalhe: registro.detalhe }
      atualizar((d) => {
        let nova: NcCompleta | undefined
        const naoConformidades = d.naoConformidades.map((x) => {
          if (x.id !== nc.id) return x
          const base = mudar(x as NcCompleta)
          nova = { ...base, ciclos: [ciclo, ...(base.ciclos ?? [])] }
          return nova
        })
        const extras = avisos && nova ? avisos(d, nova) : []
        return { ...d, naoConformidades, notificacoes: [...extras, ...d.notificacoes] }
      })
      registrarAuditoria(registro.auditoria, nc.titulo, registro.detalhe ?? registro.acao)
      if (registro.evento)
        registrarEvento(nc.processoId, {
          tipo: registro.tipoEvento ?? "campo",
          titulo: registro.evento,
          detalhe: registro.detalhe ? `${nc.titulo} · ${registro.detalhe}` : nc.titulo,
        })
    },
    [atualizar, registrarAuditoria, registrarEvento, sessao.usuarioId],
  )

  const criarNc = useCallback(
    (nc: NcCompleta, contrato: Contrato | undefined, notificar: boolean) => {
      const ciclo: CicloRegistro = { data: agoraIso(), autorId: sessao.usuarioId, acao: "aberta", detalhe: `Criticidade ${nc.criticidade}` }
      const registro: NcCompleta = {
        ...nc,
        ciclos: notificar
          ? [{ data: agoraIso(), autorId: sessao.usuarioId, acao: "notificada", detalhe: "Contratada notificada pelo portal" }, ciclo]
          : [ciclo],
        notificadaEm: notificar ? agoraIso() : undefined,
      }
      atualizar((d) => ({
        ...d,
        naoConformidades: [registro, ...d.naoConformidades],
        notificacoes: [
          ...(notificar ? avisarContratada(d, contrato, "Nova não conformidade registrada", nc.processoId, nc.criticidade === "critica") : []),
          ...(contrato && contrato.gestorId !== sessao.usuarioId
            ? avisarUsuario(d, contrato.gestorId, "Nova não conformidade no contrato", nc.processoId, nc.criticidade === "critica")
            : []),
          ...d.notificacoes,
        ],
      }))
      registrarAuditoria("nc.abrir", nc.titulo, `Criticidade ${nc.criticidade} · prazo ${nc.prazo}${notificar ? " · contratada notificada" : ""}`)
      registrarEvento(nc.processoId, {
        tipo: "campo",
        titulo: "Não conformidade registrada",
        detalhe: `${nc.titulo} · criticidade ${nc.criticidade}`,
        destaque: nc.criticidade === "critica",
      })
    },
    [atualizar, registrarAuditoria, registrarEvento, sessao.usuarioId],
  )

  return { alterarNc, criarNc }
}

export function prazoMinimoNc() {
  return HOJE
}
