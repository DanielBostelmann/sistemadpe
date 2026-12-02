"use client"

/**
 * Armazém em memória do protótipo. Simula o servidor: os dados são fictícios (D31),
 * ficam no navegador (localStorage) e podem ser restaurados a qualquer momento.
 *
 * Regra para as telas: use `atualizar` para alterar dados e `registrarAuditoria`
 * para cada ato relevante (AGENTS.md, regras 1 e 2). Nada aqui conversa com rede.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import {
  AUDITORIA,
  BACKUPS,
  COMUNICACOES,
  CONTRATOS,
  DOCUMENTOS,
  LICOES,
  MEDICOES,
  NAO_CONFORMIDADES,
  NOTIFICACOES,
  PARAMETROS,
  PROCESSOS,
  UNIDADES,
  USUARIOS,
  USUARIO_PADRAO_POR_PERFIL,
  VISTORIAS,
} from "../dados/semente"
import { HOJE } from "../dominio/regras"
import type {
  Backup,
  Comunicacao,
  Contrato,
  Documento,
  Evento,
  Licao,
  Medicao,
  NaoConformidade,
  Notificacao,
  Parametro,
  Perfil,
  Processo,
  RegistroAuditoria,
  Unidade,
  Usuario,
  Vistoria,
} from "../dominio/tipos"

export interface Dados {
  processos: Processo[]
  documentos: Documento[]
  comunicacoes: Comunicacao[]
  contratos: Contrato[]
  medicoes: Medicao[]
  naoConformidades: NaoConformidade[]
  vistorias: Vistoria[]
  notificacoes: Notificacao[]
  licoes: Licao[]
  parametros: Parametro[]
  auditoria: RegistroAuditoria[]
  backups: Backup[]
  unidades: Unidade[]
  usuarios: Usuario[]
}

export interface Preferencias {
  escalaFonte: 100 | 112.5 | 125
  reduzirMovimento: boolean
  offlineSimulado: boolean
}

interface Sessao {
  perfil: Perfil
  usuarioId: string
  autenticado: boolean
}

interface ContextoArmazem {
  dados: Dados
  sessao: Sessao
  usuario: Usuario
  preferencias: Preferencias
  hoje: string
  atualizar: (fn: (d: Dados) => Dados) => void
  registrarAuditoria: (
    acao: string,
    objeto: string,
    detalhe: string,
    resultado?: "permitido" | "negado",
    usuarioId?: string,
  ) => void
  registrarEvento: (processoId: string, evento: Omit<Evento, "id" | "data" | "autorId"> & { data?: string }) => void
  trocarPerfil: (perfil: Perfil, usuarioId?: string) => void
  entrar: (perfil: Perfil, usuarioId?: string) => void
  /** Verdadeiro depois de ler o armazenamento local. */
  carregado: boolean
  sair: () => void
  definirPreferencias: (p: Partial<Preferencias>) => void
  restaurar: () => void
}

const VERSAO = "dpe-prototipo-v1"

function sementeInicial(): Dados {
  // Cópia profunda para que alterações não modifiquem os módulos de semente.
  return structuredClone({
    processos: PROCESSOS,
    documentos: DOCUMENTOS,
    comunicacoes: COMUNICACOES,
    contratos: CONTRATOS,
    medicoes: MEDICOES,
    naoConformidades: NAO_CONFORMIDADES,
    vistorias: VISTORIAS,
    notificacoes: NOTIFICACOES,
    licoes: LICOES,
    parametros: PARAMETROS,
    auditoria: AUDITORIA,
    backups: BACKUPS,
    unidades: UNIDADES,
    usuarios: USUARIOS,
  })
}

const SESSAO_PADRAO: Sessao = { perfil: "CHE", usuarioId: "u-che", autenticado: true }
const PREF_PADRAO: Preferencias = { escalaFonte: 100, reduzirMovimento: false, offlineSimulado: false }

const Ctx = createContext<ContextoArmazem | null>(null)

let contador = 0
export function novoId(prefixo: string) {
  contador += 1
  return `${prefixo}-${Date.now().toString(36)}-${contador}`
}

export function agoraIso() {
  // Mantém a data de demonstração e usa a hora real.
  const h = new Date()
  return `${HOJE}T${h.toTimeString().slice(0, 8)}`
}

export function ProvedorArmazem({ children }: { children: ReactNode }) {
  const [dados, setDados] = useState<Dados>(sementeInicial)
  const [sessao, setSessao] = useState<Sessao>(SESSAO_PADRAO)
  const [preferencias, setPreferencias] = useState<Preferencias>(PREF_PADRAO)
  const [carregado, setCarregado] = useState(false)

  useEffect(() => {
    try {
      const bruto = localStorage.getItem(VERSAO)
      if (bruto) {
        const salvo = JSON.parse(bruto) as Partial<{ dados: Dados; sessao: Sessao; preferencias: Preferencias }>
        /* eslint-disable react-hooks/set-state-in-effect -- hidratação única do armazenamento local */
        if (salvo.dados?.processos) setDados(salvo.dados)
        if (salvo.sessao) setSessao(salvo.sessao)
        if (salvo.preferencias) setPreferencias({ ...PREF_PADRAO, ...salvo.preferencias })
        /* eslint-enable react-hooks/set-state-in-effect */
      }
    } catch {
      // Dados locais corrompidos: segue com a semente.
    }
    setCarregado(true)
  }, [])

  useEffect(() => {
    if (!carregado) return
    localStorage.setItem(VERSAO, JSON.stringify({ dados, sessao, preferencias }))
  }, [dados, sessao, preferencias, carregado])

  useEffect(() => {
    const html = document.documentElement
    html.style.setProperty("--escala-fonte", `${preferencias.escalaFonte}%`)
    html.dataset.reduzirMovimento = String(preferencias.reduzirMovimento)
  }, [preferencias])

  const usuario = useMemo(
    () => dados.usuarios.find((x) => x.id === sessao.usuarioId) ?? dados.usuarios[0],
    [dados.usuarios, sessao.usuarioId],
  )

  const atualizar = useCallback((fn: (d: Dados) => Dados) => setDados((d) => fn(d)), [])

  const registrarAuditoria = useCallback<ContextoArmazem["registrarAuditoria"]>(
    (acao, objeto, detalhe, resultado = "permitido", usuarioId) => {
      setDados((d) => ({
        ...d,
        auditoria: [
          { id: novoId("a"), data: agoraIso(), usuarioId: usuarioId ?? sessao.usuarioId, acao, objeto, detalhe, resultado },
          ...d.auditoria,
        ],
      }))
    },
    [sessao.usuarioId],
  )

  const registrarEvento = useCallback<ContextoArmazem["registrarEvento"]>(
    (processoId, evento) => {
      setDados((d) => ({
        ...d,
        processos: d.processos.map((p) =>
          p.id === processoId
            ? {
                ...p,
                ultimaMovimentacao: HOJE,
                eventos: [
                  { ...evento, id: novoId("e"), data: evento.data ?? agoraIso(), autorId: sessao.usuarioId },
                  ...p.eventos,
                ],
              }
            : p,
        ),
      }))
    },
    [sessao.usuarioId],
  )

  const trocarPerfil = useCallback((perfil: Perfil, usuarioId?: string) => {
    setSessao({ perfil, usuarioId: usuarioId ?? USUARIO_PADRAO_POR_PERFIL[perfil], autenticado: true })
  }, [])

  const entrar = useCallback((perfil: Perfil, usuarioId?: string) => {
    setSessao({ perfil, usuarioId: usuarioId ?? USUARIO_PADRAO_POR_PERFIL[perfil], autenticado: true })
  }, [])

  const sair = useCallback(() => setSessao((s) => ({ ...s, autenticado: false })), [])

  const definirPreferencias = useCallback(
    (p: Partial<Preferencias>) => setPreferencias((atual) => ({ ...atual, ...p })),
    [],
  )

  const restaurar = useCallback(() => {
    setDados(sementeInicial())
    setSessao(SESSAO_PADRAO)
    setPreferencias(PREF_PADRAO)
  }, [])

  const valor = useMemo<ContextoArmazem>(
    () => ({
      dados,
      sessao,
      usuario,
      preferencias,
      hoje: HOJE,
      atualizar,
      registrarAuditoria,
      registrarEvento,
      trocarPerfil,
      entrar,
      sair,
      definirPreferencias,
      restaurar,
      carregado,
    }),
    [carregado, dados, sessao, usuario, preferencias, atualizar, registrarAuditoria, registrarEvento, trocarPerfil, entrar, sair, definirPreferencias, restaurar],
  )

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export function useArmazem() {
  const c = useContext(Ctx)
  if (!c) throw new Error("useArmazem precisa estar dentro de ProvedorArmazem")
  return c
}

/** Atalhos de leitura usados por várias telas. */
export function useConsultas() {
  const { dados } = useArmazem()
  return useMemo(() => {
    const usuarioPorId = (id?: string) => dados.usuarios.find((x) => x.id === id)
    const unidadePorId = (id?: string) => dados.unidades.find((x) => x.id === id)
    const processoPorId = (id?: string) => dados.processos.find((x) => x.id === id)
    const contratoPorId = (id?: string) => dados.contratos.find((x) => x.id === id)
    const rotuloProcesso = (p?: Processo) => p?.numero ?? p?.protocolo ?? "—"
    return { usuarioPorId, unidadePorId, processoPorId, contratoPorId, rotuloProcesso }
  }, [dados])
}
