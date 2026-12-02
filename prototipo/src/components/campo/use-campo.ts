"use client"

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react"
import { HOJE } from "@/lib/dominio/regras"
import { agoraIso, useArmazem, type Dados } from "@/lib/estado/armazem"
import type { NcCompleta } from "@/components/contratos/modelo"
import { registrosDaVistoria, type RegistroCampo, type SituacaoSinc, type VistoriaCampo } from "./modelo-campo"

/** Relógio do aparelho, atualizado a cada 30 s (data de demonstração + hora real). */
function assinarRelogio(aviso: () => void) {
  const t = setInterval(aviso, 30_000)
  return () => clearInterval(t)
}
export function useAgora() {
  return useSyncExternalStore(
    assinarRelogio,
    () => agoraIso().slice(0, 16),
    () => `${HOJE}T09:00`,
  )
}

type Alvo = Pick<RegistroCampo, "tipo" | "vistoriaId" | "id">

/** Aplica a situação de envio a um registro (função pura sobre os dados). */
export function aplicarSituacao(d: Dados, alvo: Alvo, situacao: SituacaoSinc): Dados {
  if (alvo.tipo === "nc") {
    return {
      ...d,
      naoConformidades: d.naoConformidades.map((n) => (n.id === alvo.id ? ({ ...n, sincronizacao: situacao } as NcCompleta) : n)),
    }
  }
  return {
    ...d,
    vistorias: d.vistorias.map((bruta) => {
      if (bruta.id !== alvo.vistoriaId) return bruta
      const v = bruta as VistoriaCampo
      switch (alvo.tipo) {
        case "foto":
          return { ...v, fotos: v.fotos.map((f) => (f.id === alvo.id ? { ...f, sincronizacao: situacao } : f)) }
        case "item":
          return { ...v, checklist: v.checklist.map((i) => (i.id === alvo.id ? { ...i, sincronizacao: situacao } : i)) }
        case "observacao":
          return { ...v, observacoesSinc: situacao }
        case "medicao":
          return v.medicaoPreliminar ? { ...v, medicaoPreliminar: { ...v.medicaoPreliminar, sincronizacao: situacao } } : v
        default:
          return v
      }
    }),
  }
}

const PASSO_ENVIO_MS = 450

/**
 * Sincronização simulada do modo de campo (D23, D34; RF-074): registros novos têm
 * identificador próprio, vão para "Enviando" e depois "Enviado". Sem conexão, ficam "No aparelho".
 */
export function useCampo() {
  const { dados, atualizar, preferencias, definirPreferencias, registrarAuditoria } = useArmazem()
  const offline = preferencias.offlineSimulado
  const offlineRef = useRef(offline)
  useEffect(() => {
    offlineRef.current = offline
  }, [offline])
  const [anuncio, setAnuncio] = useState("")
  const [envio, setEnvio] = useState<{ total: number; feitos: number } | null>(null)

  const atualizarVistoria = useCallback(
    (id: string, fn: (v: VistoriaCampo) => VistoriaCampo) =>
      atualizar((d) => ({ ...d, vistorias: d.vistorias.map((v) => (v.id === id ? fn(v as VistoriaCampo) : v)) })),
    [atualizar],
  )

  /** Situação inicial de um registro novo: no aparelho (offline) ou enviando (online). */
  const situacaoInicial = useCallback((): SituacaoSinc => (offlineRef.current ? "no_aparelho" : "enviando"), [])

  const marcarEnviado = useCallback(
    (alvos: Alvo[]) => {
      atualizar((d) => {
        let novo = alvos.reduce((acc, a) => aplicarSituacao(acc, a, "enviado"), d)
        const ids = new Set(alvos.map((a) => a.vistoriaId))
        novo = { ...novo, vistorias: novo.vistorias.map((v) => (ids.has(v.id) ? ({ ...v, ultimoEnvio: agoraIso() } as VistoriaCampo) : v)) }
        return novo
      })
    },
    [atualizar],
  )

  /** Com conexão, confirma o envio do registro recém-criado depois de um instante. */
  const confirmarSeOnline = useCallback(
    (alvos: Alvo[]) => {
      if (offlineRef.current) {
        setAnuncio(`${alvos.length === 1 ? "Registro guardado" : `${alvos.length} registros guardados`} no aparelho (sem conexão).`)
        return
      }
      setTimeout(() => {
        if (offlineRef.current) {
          atualizar((d) => alvos.reduce((acc, a) => aplicarSituacao(acc, a, "no_aparelho"), d))
          setAnuncio("A conexão caiu. O registro continua guardado no aparelho.")
          return
        }
        marcarEnviado(alvos)
        setAnuncio(alvos.length === 1 ? "Registro enviado." : `${alvos.length} registros enviados.`)
      }, 700)
    },
    [atualizar, marcarEnviado],
  )

  const enviarPendentes = useCallback(
    (vistoriaIds: string[], opcoes?: { forcarOnline?: boolean }) => {
      const ncs = dados.naoConformidades as NcCompleta[]
      const pendentes = (dados.vistorias as VistoriaCampo[])
        .filter((v) => vistoriaIds.includes(v.id))
        .flatMap((v) => registrosDaVistoria(v, ncs))
        .filter((r) => r.situacao === "no_aparelho")
      if (offlineRef.current && !opcoes?.forcarOnline) {
        setAnuncio(
          pendentes.length
            ? `Sem conexão. ${pendentes.length} ${pendentes.length === 1 ? "registro continua" : "registros continuam"} no aparelho e ${pendentes.length === 1 ? "será enviado" : "serão enviados"} quando a conexão voltar.`
            : "Sem conexão. Não há registros pendentes no aparelho.",
        )
        return
      }
      if (pendentes.length === 0) {
        setAnuncio("Nenhum registro pendente no aparelho.")
        return
      }
      atualizar((d) => pendentes.reduce((acc, r) => aplicarSituacao(acc, r, "enviando"), d))
      setEnvio({ total: pendentes.length, feitos: 0 })
      setAnuncio(`Enviando ${pendentes.length} ${pendentes.length === 1 ? "registro" : "registros"}…`)
      pendentes.forEach((r, i) => {
        setTimeout(() => {
          if (offlineRef.current && !opcoes?.forcarOnline) {
            atualizar((d) => aplicarSituacao(d, r, "no_aparelho"))
            setEnvio(null)
            setAnuncio("A conexão caiu. Os registros que faltavam continuam no aparelho.")
            return
          }
          marcarEnviado([r])
          setEnvio((e) => (e ? { ...e, feitos: e.feitos + 1 } : e))
          if (i === pendentes.length - 1) {
            setAnuncio(`${pendentes.length} ${pendentes.length === 1 ? "registro enviado" : "registros enviados"}. Nada ficou pendente.`)
            registrarAuditoria("campo.sincronizar", vistoriaIds.join(", "), `${pendentes.length} registro(s) enviados sem duplicidade (identificador próprio)`)
            setTimeout(() => setEnvio(null), 600)
          }
        }, (i + 1) * PASSO_ENVIO_MS)
      })
    },
    [dados, atualizar, marcarEnviado, registrarAuditoria],
  )

  /** Interruptor "Simular sem conexão". Ao voltar a conexão, o envio é automático (07, 8e). */
  const alternarConexao = useCallback(
    (semConexao: boolean, vistoriaIds: string[]) => {
      definirPreferencias({ offlineSimulado: semConexao })
      offlineRef.current = semConexao
      if (semConexao) {
        setAnuncio("Sem conexão (simulado). Novos registros ficam guardados no aparelho, criptografados.")
      } else {
        setAnuncio("Conexão de volta. Enviando os registros pendentes automaticamente.")
        enviarPendentes(vistoriaIds, { forcarOnline: true })
      }
    },
    [definirPreferencias, enviarPendentes],
  )

  return { offline, anuncio, setAnuncio, envio, atualizarVistoria, situacaoInicial, confirmarSeOnline, enviarPendentes, alternarConexao }
}
