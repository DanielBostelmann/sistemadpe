"use client"

import { useParams } from "next/navigation"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { ShieldAlert } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Aviso, Bloco } from "@/components/dpe/comuns"
import { LinhaDoTempo } from "@/components/dpe/linha-do-tempo"
import { Entrada } from "@/components/dpe/movimento"
import { nomeFase } from "@/lib/dados/fluxos"
import { formatarData } from "@/lib/dominio/regras"
import { ESTADOS, NIVEIS_ACESSO, type Perfil, type Processo } from "@/lib/dominio/tipos"
import { useArmazem } from "@/lib/estado/armazem"
import { CampoInfo, ConteudoIndisponivel, EsqueletoPagina } from "../comuns"
import { visaoDoProcesso, type Visao } from "../regras"
import { useHidratado } from "../use-hidratado"
import { DialogoConcluirFase } from "./acoes"
import { AbaAuditoria } from "./aba-auditoria"
import { AbaComunicacoes } from "./aba-comunicacoes"
import { AbaDocumentos } from "./aba-documentos"
import { AbaTarefas } from "./aba-tarefas"
import { AbaVisaoGeral } from "./aba-visao-geral"
import { CabecalhoProcesso } from "./cabecalho-processo"
import { FaixaFases } from "./fases-visual"
import { Fluxograma } from "./fluxograma"

interface DefAba {
  id: string
  rotulo: string
  mostrar: (v: Visao, p: Processo, perfil: Perfil) => boolean
}

const ABAS: DefAba[] = [
  { id: "visao-geral", rotulo: "Visão geral", mostrar: (v) => v !== "metadados" },
  { id: "tarefas", rotulo: "Tarefas e fases", mostrar: (v, p) => (v === "completa" || v === "auditor") && Boolean(p.numero) },
  { id: "fluxograma", rotulo: "Fluxograma", mostrar: (v) => v !== "metadados" },
  { id: "documentos", rotulo: "Documentos", mostrar: (v) => v !== "metadados" },
  { id: "comunicacoes", rotulo: "Comunicações", mostrar: (v) => v !== "metadados" },
  { id: "linha-do-tempo", rotulo: "Linha do tempo", mostrar: (v) => v !== "metadados" },
  { id: "auditoria", rotulo: "Auditoria", mostrar: (_v, _p, perfil) => ["CHE", "SUB", "ADM", "AUD"].includes(perfil) },
]

function assinarHash(cb: () => void) {
  window.addEventListener("hashchange", cb)
  return () => window.removeEventListener("hashchange", cb)
}

function ConteudoProcesso({ processo, visao, contexto }: { processo: Processo; visao: Visao; contexto: "processos" | "solicitacoes" }) {
  const { sessao } = useArmazem()
  const [concluirFaseAberto, setConcluirFaseAberto] = useState(false)
  const hash = useSyncExternalStore(
    assinarHash,
    () => window.location.hash.slice(1),
    () => "",
  )
  const abas = ABAS.filter((a) => a.mostrar(visao, processo, sessao.perfil))
  const atual = abas.some((a) => a.id === hash) ? hash : abas[0].id
  const irPara = (id: string) => {
    window.history.replaceState(window.history.state, "", `#${id}`)
    window.dispatchEvent(new HashChangeEvent("hashchange"))
  }
  const rotuloAtual = abas.find((a) => a.id === atual)?.rotulo

  return (
    <div className="space-y-5 pb-20 md:pb-0">
      <CabecalhoProcesso processo={processo} visao={visao} contexto={contexto} abrirConcluirFase={() => setConcluirFaseAberto(true)} />
      {visao === "metadados" ? (
        <Aviso tom="info" titulo="Visão do administrador: somente metadados" icone={ShieldAlert}>
          O administrador não vê conteúdo de processos, documentos e medições (08 VAL-05). Aqui ficam os metadados técnicos e a trilha de auditoria.
        </Aviso>
      ) : (
        <FaixaFases processo={processo} />
      )}
      {visao === "auditor" ? (
        <Aviso tom="info" titulo="Modo consulta">
          Perfil de auditoria: leitura completa do processo, sem ações (PRD 4.2).
        </Aviso>
      ) : null}

      <Tabs value={atual} onValueChange={irPara} className="gap-4">
        <div className="md:hidden">
          <label htmlFor="aba-celular" className="sr-only">
            Seção do processo
          </label>
          <Select value={atual} onValueChange={irPara}>
            <SelectTrigger id="aba-celular" className="h-10 w-full bg-white">
              <SelectValue>{rotuloAtual}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {abas.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.rotulo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <TabsList variant="line" className="hidden h-auto w-full justify-start overflow-x-auto border-b border-prata-300 md:flex">
          {abas.map((a) => (
            <TabsTrigger key={a.id} value={a.id} className="flex-none px-3 py-2 text-sm data-active:text-marinho-900">
              {a.rotulo}
            </TabsTrigger>
          ))}
        </TabsList>

        {abas.map((a) => (
          <TabsContent key={a.id} value={a.id}>
            {a.id === atual ? (
              <Entrada>
                {a.id === "visao-geral" ? <AbaVisaoGeral processo={processo} visao={visao} irPara={irPara} /> : null}
                {a.id === "tarefas" ? <AbaTarefas processo={processo} /> : null}
                {a.id === "fluxograma" ? (
                  <Bloco titulo="Fluxograma do processo" descricao="Concluídas, atual, repetidas, dispensadas (tracejado) e previstas">
                    <Fluxograma processo={processo} />
                  </Bloco>
                ) : null}
                {a.id === "documentos" ? <AbaDocumentos processo={processo} visao={visao} /> : null}
                {a.id === "comunicacoes" ? <AbaComunicacoes processo={processo} visao={visao} /> : null}
                {a.id === "linha-do-tempo" ? (
                  <Bloco titulo="Linha do tempo" descricao={visao === "demandante" ? "Eventos autorizados para a sua unidade" : "Todos os eventos do processo (RF-034)"}>
                    <LinhaDoTempo eventos={processo.eventos} ocultarInternos={visao === "demandante"} />
                  </Bloco>
                ) : null}
                {a.id === "auditoria" ? (
                  <div className="space-y-4">
                    {visao === "metadados" ? (
                      <Bloco titulo="Metadados técnicos">
                        <dl className="grid gap-4 sm:grid-cols-3">
                          <CampoInfo rotulo="Identificador">{processo.numero ?? processo.protocolo}</CampoInfo>
                          <CampoInfo rotulo="Fase">{nomeFase(processo.faseAtual)}</CampoInfo>
                          <CampoInfo rotulo="Estado">{ESTADOS[processo.estado]}</CampoInfo>
                          <CampoInfo rotulo="Nível de acesso">{NIVEIS_ACESSO[processo.nivelAcesso]}</CampoInfo>
                          <CampoInfo rotulo="Última movimentação">{formatarData(processo.ultimaMovimentacao)}</CampoInfo>
                          <CampoInfo rotulo="Eventos registrados">{processo.eventos.length}</CampoInfo>
                        </dl>
                      </Bloco>
                    ) : null}
                    <AbaAuditoria processo={processo} />
                  </div>
                ) : null}
              </Entrada>
            ) : null}
          </TabsContent>
        ))}
      </Tabs>

      {visao === "completa" && processo.numero ? (
        <DialogoConcluirFase processo={processo} aberto={concluirFaseAberto} onOpenChange={setConcluirFaseAberto} />
      ) : null}
    </div>
  )
}

/**
 * Página do processo (07, tela 7). O id vem de useParams: ids da semente são pré-renderizados
 * por generateStaticParams; ids criados no navegador (solicitações novas) são resolvidos na requisição.
 */
export function PaginaProcesso({ contexto = "processos" }: { contexto?: "processos" | "solicitacoes" }) {
  const { id } = useParams<{ id: string }>()
  const { dados, sessao, usuario, registrarAuditoria } = useArmazem()
  const hidratado = useHidratado()
  const processo = dados.processos.find((p) => p.id === id)
  const visao: Visao = processo ? visaoDoProcesso(processo, sessao.perfil, usuario) : "nao_encontrado"
  const negado = visao === "sem_acesso" || visao === "nao_encontrado"
  const auditado = useRef("")

  useEffect(() => {
    if (!processo && !hidratado) return
    const chave = `${id}:${sessao.usuarioId}:${visao}`
    if (auditado.current === chave) return
    const objeto = processo?.numero ?? processo?.protocolo ?? id
    if (negado) {
      auditado.current = chave
      registrarAuditoria(
        "processo.visualizar",
        objeto,
        visao === "nao_encontrado" ? "Fora do escopo do perfil: resposta 'não encontrado' (404, 08 VAL-49)" : "Sem permissão para o perfil (403)",
        "negado",
      )
    } else if (processo?.nivelAcesso === 5) {
      auditado.current = chave
      registrarAuditoria("processo.visualizar", objeto, "Acesso a processo sigiloso/sensível (nível 5, M16)")
    }
  }, [id, processo, hidratado, negado, visao, sessao.usuarioId, registrarAuditoria])

  if (!processo && !hidratado) return <EsqueletoPagina />
  if (!processo || negado)
    return (
      <ConteudoIndisponivel
        voltar={
          contexto === "solicitacoes"
            ? { href: "/solicitacoes", rotulo: "Voltar às minhas solicitações" }
            : { href: sessao.perfil === "DEM" ? "/solicitacoes" : "/inicio", rotulo: "Voltar ao início" }
        }
      />
    )
  return <ConteudoProcesso processo={processo} visao={visao} contexto={contexto} />
}
