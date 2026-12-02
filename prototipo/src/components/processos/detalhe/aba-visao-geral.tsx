"use client"

import Link from "next/link"
import { CalendarClock, ClipboardList, History, Info, Link2, ListTodo, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BadgeEstado } from "@/components/dpe/badges"
import { Aviso, Bloco, NomeUsuario, Prazo } from "@/components/dpe/comuns"
import { LinhaDoTempo } from "@/components/dpe/linha-do-tempo"
import { FLUXOS, nomeFase } from "@/lib/dados/fluxos"
import { formatarData, formatarMoeda } from "@/lib/dominio/regras"
import { DISCIPLINAS, ESTADOS, NATUREZAS_PRAZO, NIVEIS_ACESSO, PORTES, TIPOS_DEMANDA, type Processo } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { CampoInfo, TextoUrgencia } from "../comuns"
import { estendido, situacaoSimples, visaoDoProcesso, type Visao } from "../regras"

function ProximosPrazos({ processo, visao }: { processo: Processo; visao: Visao }) {
  const itens: { data: string; rotulo: string }[] = []
  if (processo.prazoExterno) itens.push({ data: processo.prazoExterno.data, rotulo: NATUREZAS_PRAZO[processo.prazoExterno.natureza] })
  if (processo.prazoEstado)
    itens.push({
      data: processo.prazoEstado,
      rotulo: processo.estado === "suspenso" || processo.estado === "sobrestado" ? "Revisão da pausa" : processo.estado === "devolvido" ? "Prazo da complementação" : `Fim da espera (${ESTADOS[processo.estado].toLowerCase()})`,
    })
  if (processo.prazoRatificacao && processo.situacaoPrioridade === "critica_provisoria") itens.push({ data: processo.prazoRatificacao, rotulo: "Ratificação da crítica pelo CPOF" })
  if (visao !== "demandante") for (const t of processo.tarefas) if (t.situacao !== "concluida") itens.push({ data: t.prazo, rotulo: `Tarefa: ${t.titulo}` })
  itens.sort((a, b) => (a.data < b.data ? -1 : 1))
  if (!itens.length) return <p className="text-sm text-grafite-600">Nenhum prazo em aberto.</p>
  return (
    <ul className="space-y-2.5">
      {itens.slice(0, 6).map((i) => (
        <li key={`${i.rotulo}-${i.data}`} className="flex flex-col">
          <Prazo data={i.data} />
          <span className="text-xs text-grafite-600">{i.rotulo}</span>
        </li>
      ))}
    </ul>
  )
}

function Pendencias({ processo, visao }: { processo: Processo; visao: Visao }) {
  const { dados } = useArmazem()
  const { usuarioPorId, unidadePorId } = useConsultas()
  const unidade = unidadePorId(processo.unidadeDemandanteId)
  const devolucao = (estendido(processo).pendencias ?? []).filter((p) => p.situacao === "aberta")
  const comunicacoes = dados.comunicacoes.filter(
    (c) =>
      c.processoId === processo.id &&
      (c.situacao === "pendente" || c.situacao === "vencida") &&
      (visao !== "demandante" || c.destinatario === unidade?.nome || c.destinatario === unidade?.sigla),
  )
  const tarefas = visao === "demandante" ? [] : processo.tarefas.filter((t) => t.situacao !== "concluida")
  const total = devolucao.length + comunicacoes.length + tarefas.length
  if (!total) return <p className="text-sm text-grafite-600">Nenhuma pendência aberta.</p>
  return (
    <ul className="space-y-2.5 text-sm">
      {devolucao.map((p) => (
        <li key={p.id}>
          <p className="font-medium text-grafite-800">{p.descricao}</p>
          <p className="text-xs text-grafite-600">
            {p.responsavel} · até {formatarData(p.prazo)}
          </p>
        </li>
      ))}
      {comunicacoes.map((c) => (
        <li key={c.id}>
          <p className="font-medium text-grafite-800">{c.assunto}</p>
          <p className="text-xs text-grafite-600">
            {c.destinatario}
            {c.prazo ? ` · até ${formatarData(c.prazo)}` : ""}
          </p>
        </li>
      ))}
      {tarefas.map((t) => {
        const u = usuarioPorId(t.responsavelId)
        return (
          <li key={t.id}>
            <p className="font-medium text-grafite-800">{t.titulo}</p>
            <p className="text-xs text-grafite-600">
              {u ? `${u.posto} ${u.nome}` : "—"} · até {formatarData(t.prazo)}
            </p>
          </li>
        )
      })}
    </ul>
  )
}

function Relacoes({ processo }: { processo: Processo }) {
  const { dados, sessao, usuario } = useArmazem()
  const { unidadePorId } = useConsultas()
  const visivel = (p: Processo) => {
    const v = visaoDoProcesso(p, sessao.perfil, usuario)
    return v === "completa" || v === "auditor"
  }
  const relacionados = processo.relacionados
    .map((id) => dados.processos.find((p) => p.id === id))
    .filter((p): p is Processo => Boolean(p))
  const historico = dados.processos
    .filter((p) => p.id !== processo.id && p.numero && p.unidadeDemandanteId === processo.unidadeDemandanteId && !processo.relacionados.includes(p.id))
    .sort((a, b) => (a.abertura < b.abertura ? 1 : -1))
    .slice(0, 5)
  const item = (p: Processo) => (
    <li key={p.id} className="rounded-lg border border-prata-300 p-2.5">
      {visivel(p) ? (
        <Link href={`/processos/${p.id}`} className="font-mono text-xs font-semibold text-royal-600 underline-offset-4 hover:underline">
          {p.numero ?? p.protocolo}
        </Link>
      ) : (
        <span className="font-mono text-xs text-grafite-600">{p.numero ?? p.protocolo} · restrito</span>
      )}
      {visivel(p) ? <p className="line-clamp-2 text-sm text-grafite-800">{p.titulo}</p> : null}
      <div className="mt-1 flex flex-wrap items-center gap-1.5">
        <BadgeEstado estado={p.estado} compacto />
        <span className="text-xs text-grafite-600">{nomeFase(p.faseAtual)}</span>
      </div>
    </li>
  )
  return (
    <div className="space-y-4">
      <div>
        <h3 className="mb-2 text-xs font-semibold tracking-wide text-grafite-600 uppercase">Processos relacionados (RF-023)</h3>
        {relacionados.length ? <ul className="space-y-2">{relacionados.map(item)}</ul> : <p className="text-sm text-grafite-600">Nenhuma relação registrada.</p>}
      </div>
      <div>
        <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-grafite-600 uppercase">
          <History className="size-3.5" aria-hidden /> Histórico da unidade · {unidadePorId(processo.unidadeDemandanteId)?.sigla}
        </h3>
        {historico.length ? <ul className="space-y-2">{historico.map(item)}</ul> : <p className="text-sm text-grafite-600">Sem outras intervenções registradas.</p>}
      </div>
    </div>
  )
}

export function AbaVisaoGeral({ processo, visao, irPara }: { processo: Processo; visao: Visao; irPara: (aba: string) => void }) {
  const { usuarioPorId, unidadePorId } = useConsultas()
  const demandante = visao === "demandante"
  const unidadeD = unidadePorId(processo.unidadeDemandanteId)
  const unidadeB = unidadePorId(processo.unidadeBeneficiadaId)
  const situacao = situacaoSimples(processo)
  const temMotivo = Boolean(processo.motivoEstado)
  const eventos = processo.eventos.filter((e) => !(demandante && e.interno)).slice(0, 5)

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        {temMotivo || demandante ? (
          <Aviso tom={situacao.tom === "alerta" ? "alerta" : "info"} titulo={demandante ? situacao.titulo : `${ESTADOS[processo.estado]}: motivo registrado`} icone={Info}>
            {demandante ? situacao.detalhe ?? "Acompanhe abaixo o andamento e os prazos." : processo.motivoEstado}
            {processo.prazoEstado ? ` · ${processo.estado === "suspenso" || processo.estado === "sobrestado" ? "Revisão" : "Prazo"}: ${formatarData(processo.prazoEstado)}` : ""}
          </Aviso>
        ) : null}

        <Bloco titulo="Objeto e dados" icone={ClipboardList} indice={0}>
          <p className="mb-4 text-sm leading-6 whitespace-pre-line text-grafite-800">{processo.descricao}</p>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <CampoInfo rotulo="Tipo de demanda">{TIPOS_DEMANDA[processo.tipo]}</CampoInfo>
            <CampoInfo rotulo="Fluxo">
              {processo.fluxo} · {FLUXOS[processo.fluxo].nome} ({FLUXOS[processo.fluxo].versao})
            </CampoInfo>
            {!demandante ? <CampoInfo rotulo="Porte">{PORTES[processo.porte]}</CampoInfo> : null}
            <CampoInfo rotulo="Unidade demandante">
              {unidadeD?.sigla} · {unidadeD?.nome}
            </CampoInfo>
            <CampoInfo rotulo="Unidade beneficiada">{unidadeB?.sigla}</CampoInfo>
            <CampoInfo rotulo="Município">{processo.municipio}</CampoInfo>
            <CampoInfo rotulo="Protocolo">{processo.protocolo || "Gerado no envio"}</CampoInfo>
            <CampoInfo rotulo="Número SEI">{processo.sei ?? "Não informado"}</CampoInfo>
            <CampoInfo rotulo="Abertura">{formatarData(processo.abertura)}</CampoInfo>
            <CampoInfo rotulo="Aceitação">{processo.aceitacao ? formatarData(processo.aceitacao) : "Ainda não aceita"}</CampoInfo>
            <CampoInfo rotulo="Urgência informada">
              <TextoUrgencia urgencia={processo.urgenciaInformada} className="[&>span:first-child]:sr-only" />
            </CampoInfo>
            <CampoInfo rotulo="Prazo externo">
              {processo.prazoExterno ? <Prazo data={processo.prazoExterno.data} natureza={processo.prazoExterno.natureza} /> : "Nenhum"}
            </CampoInfo>
            {!demandante ? (
              <>
                <CampoInfo rotulo="Custo estimado">{formatarMoeda(processo.custoEstimado)}</CampoInfo>
                <CampoInfo rotulo="Fonte de recurso">{processo.fonteRecurso ?? "Não informada"}</CampoInfo>
                <CampoInfo rotulo="Nível de acesso">{NIVEIS_ACESSO[processo.nivelAcesso]}</CampoInfo>
              </>
            ) : null}
            {processo.etiquetas.length ? (
              <CampoInfo rotulo="Etiquetas">
                <span className="flex flex-wrap gap-1">
                  {processo.etiquetas.map((e) => (
                    <span key={e} className="rounded bg-prata-100 px-1.5 py-0.5 text-xs text-grafite-800">
                      {e}
                    </span>
                  ))}
                </span>
              </CampoInfo>
            ) : null}
          </dl>
        </Bloco>

        {!demandante ? (
          <Bloco titulo="Equipe" icone={Users} indice={1} descricao="Responsável principal e responsáveis por disciplina (RF-028)">
            {processo.equipe.length ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {processo.equipe.map((m) => (
                  <li key={`${m.usuarioId}-${m.papel}`} className="flex items-start justify-between gap-2 rounded-lg border border-prata-300 p-3">
                    <NomeUsuario usuario={usuarioPorId(m.usuarioId)} mostrarFuncao />
                    <span className="text-right text-xs text-grafite-600">
                      {m.papel}
                      {m.disciplina ? <span className="block">{DISCIPLINAS[m.disciplina]}</span> : null}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-grafite-600">
                {processo.responsavelId ? (
                  <>
                    Técnico da triagem (responsável provisório, D13): <NomeUsuario usuario={usuarioPorId(processo.responsavelId)} />
                  </>
                ) : (
                  "A equipe é designada na aceitação da triagem (D13)."
                )}
              </p>
            )}
          </Bloco>
        ) : null}

        <Bloco
          titulo="Últimos eventos"
          icone={CalendarClock}
          indice={2}
          acoes={
            <Button variant="link" size="sm" onClick={() => irPara("linha-do-tempo")}>
              Ver linha do tempo completa
            </Button>
          }
        >
          <LinhaDoTempo eventos={eventos} ocultarInternos={demandante} />
        </Bloco>
      </div>

      <div className="space-y-5">
        <Bloco titulo="Próximos prazos" icone={CalendarClock} indice={1}>
          <ProximosPrazos processo={processo} visao={visao} />
        </Bloco>
        <Bloco titulo={demandante ? "Pendências da sua unidade" : "Pendências abertas"} icone={ListTodo} indice={2}>
          <Pendencias processo={processo} visao={visao} />
        </Bloco>
        {!demandante ? (
          <Bloco titulo="Relações" icone={Link2} indice={3}>
            <Relacoes processo={processo} />
          </Bloco>
        ) : null}
      </div>
    </div>
  )
}
