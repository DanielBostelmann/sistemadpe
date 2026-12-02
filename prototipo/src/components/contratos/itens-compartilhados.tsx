"use client"

import { useMemo, useState } from "react"
import { Archive, FileDown, FolderOpen, Info, MessageSquare, Send, Share2, ShieldAlert } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { BadgeEstado } from "@/components/dpe/badges"
import { Aviso, Bloco, CabecalhoPagina, EstadoVazio, Prazo } from "@/components/dpe/comuns"
import { cn } from "@/lib/utils"
import { HOJE, diasCorridosEntre, formatarData } from "@/lib/dominio/regras"
import { PERFIS, TIPOS_DEMANDA, type Comunicacao, type Processo } from "@/lib/dominio/tipos"
import { novoId, useArmazem, useConsultas } from "@/lib/estado/armazem"
import { LinhaDocumentoExterno } from "./portal-contratada"

type ComunicacaoCompartilhada = Comunicacao & { mensagem?: string }

interface ItemCompartilhado {
  processo: Processo
  comunicacoes: ComunicacaoCompartilhada[]
  motivo: string
}

const AVISO_FIM_ACESSO_DIAS = 30

/**
 * Itens compartilhados com externos SPM, OEX e AUD (D41, D42; 08, 07 VAL-18).
 * Só aparecem processos ligados ao usuário por comunicação explícita (SPM, OEX) ou o
 * conjunto de leitura de processos encerrados (AUD). Sem busca geral.
 */
export function ItensCompartilhados() {
  const { dados, usuario, sessao } = useArmazem()
  const { usuarioPorId, unidadePorId, rotuloProcesso } = useConsultas()
  const externo = usuario.externo
  const unidade = unidadePorId(usuario.unidadeId)
  const auditor = sessao.perfil === "AUD"

  const itens = useMemo<ItemCompartilhado[]>(() => {
    if (auditor) {
      return dados.processos
        .filter((p) => p.estado === "encerrado")
        .map((p) => ({ processo: p, comunicacoes: [], motivo: "Conjunto de leitura de processos encerrados (auditoria)" }))
    }
    // Setor interno (SPM) recebe pelo nome da própria unidade; órgão externo, só pela organização.
    const nomes = [
      ...(sessao.perfil === "SPM" ? [unidade?.sigla, unidade?.nome] : []),
      externo?.organizacao,
      externo?.organizacao.split(" / ")[0],
    ]
      .filter((s): s is string => Boolean(s))
      .map((s) => s.toLowerCase())
    const minhas = (dados.comunicacoes as ComunicacaoCompartilhada[]).filter(
      (c) => c.remetenteId === usuario.id || nomes.includes(c.destinatario.toLowerCase()),
    )
    const porProcesso = new Map<string, ComunicacaoCompartilhada[]>()
    for (const c of minhas) porProcesso.set(c.processoId, [...(porProcesso.get(c.processoId) ?? []), c])
    return [...porProcesso.entries()]
      .map(([pid, lista]) => {
        const processo = dados.processos.find((p) => p.id === pid)
        return processo ? { processo, comunicacoes: lista, motivo: "Comunicação compartilhada com você" } : null
      })
      .filter((x): x is ItemCompartilhado => x !== null)
  }, [auditor, dados, unidade, externo, usuario.id, sessao.perfil])

  const [selecionadoId, setSelecionadoId] = useState<string>()
  const item = itens.find((i) => i.processo.id === selecionadoId) ?? itens[0]

  if (!externo || !["SPM", "OEX", "AUD"].includes(sessao.perfil)) {
    return <EstadoVazio icone={ShieldAlert} titulo="Conteúdo não encontrado ou sem acesso para o seu perfil" />
  }

  const diasAcesso = diasCorridosEntre(HOJE, externo.validade)
  const patrocinador = usuarioPorId(externo.patrocinadorId)

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        faixa
        titulo="Itens compartilhados"
        descricao={`${externo.organizacao} · ${PERFIS[sessao.perfil]}. Você vê apenas o que a DPE compartilhou explicitamente com você.`}
      />
      <Aviso
        tom={diasAcesso <= AVISO_FIM_ACESSO_DIAS ? "alerta" : "info"}
        icone={Info}
        titulo={`Seu acesso vale até ${formatarData(externo.validade)}`}
      >
        Patrocinador na DPE: {patrocinador ? `${patrocinador.posto} ${patrocinador.nome}` : "—"}. Não há busca geral; visualizações e downloads são
        registrados. Download de documento restrito depende de liberação pelo patrocinador (D42).
      </Aviso>

      {itens.length === 0 ? (
        <EstadoVazio icone={Share2} titulo="Nenhum item compartilhado com você" descricao="Quando a DPE compartilhar um processo ou comunicação, ele aparece aqui." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <section aria-labelledby="lista-compartilhados" className="space-y-3">
            <h2 id="lista-compartilhados" className="text-lg font-semibold text-marinho-900">
              {itens.length} {itens.length === 1 ? "item" : "itens"} compartilhado{itens.length === 1 ? "" : "s"}
            </h2>
            <ul className="space-y-3">
              {itens.map((i) => {
                const ativo = i.processo.id === item?.processo.id
                const pendente = i.comunicacoes.find((c) => c.situacao === "pendente")
                return (
                  <li key={i.processo.id}>
                    <button
                      type="button"
                      aria-pressed={ativo}
                      onClick={() => setSelecionadoId(i.processo.id)}
                      className={cn("card-interativo elev-1 w-full rounded-xl bg-white p-4 text-left ring-2", ativo ? "ring-royal-600" : "ring-transparent")}
                    >
                      <p className="text-sm font-semibold text-royal-600 tabular">{rotuloProcesso(i.processo)}</p>
                      <p className="font-semibold text-marinho-900">{i.processo.titulo}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <BadgeEstado estado={i.processo.estado} compacto />
                        {pendente?.prazo ? <Prazo data={pendente.prazo} /> : null}
                      </div>
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-grafite-600">
                        {auditor ? <Archive className="size-3.5" aria-hidden /> : <MessageSquare className="size-3.5" aria-hidden />}
                        {i.motivo}
                      </p>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
          {item ? <DetalheCompartilhado key={item.processo.id} item={item} somenteLeitura={auditor} /> : null}
        </div>
      )}
    </div>
  )
}

function DetalheCompartilhado({ item, somenteLeitura }: { item: ItemCompartilhado; somenteLeitura: boolean }) {
  const { dados, usuario, atualizar, registrarAuditoria, registrarEvento } = useArmazem()
  const { usuarioPorId, unidadePorId, rotuloProcesso } = useConsultas()
  const [texto, setTexto] = useState("")
  const p = item.processo
  const docs = dados.documentos.filter((d) => d.processoId === p.id)
  const eventos = p.eventos.filter((e) => !e.interno && (e.tipo === "estado" || e.tipo === "comunicacao" || e.tipo === "transicao")).slice(0, 5)
  const organizacao = usuario.externo?.organizacao ?? usuario.funcao

  function manifestar() {
    const alvo = item.comunicacoes.find((c) => c.situacao === "pendente" && c.remetenteId !== usuario.id)
    const nova: ComunicacaoCompartilhada = {
      id: novoId("c"),
      processoId: p.id,
      assunto: `Manifestação: ${item.comunicacoes[0]?.assunto ?? p.titulo}`,
      mensagem: texto.trim(),
      remetenteId: usuario.id,
      destinatario: "DPE",
      situacao: "pendente",
      formal: false,
      data: HOJE,
    }
    atualizar((d) => ({
      ...d,
      comunicacoes: [nova, ...d.comunicacoes.map((c) => (alvo && c.id === alvo.id ? { ...c, situacao: "respondida" as const } : c))],
    }))
    registrarAuditoria("compartilhado.manifestar", rotuloProcesso(p), `Manifestação de ${organizacao}`)
    registrarEvento(p.id, { tipo: "comunicacao", titulo: `Manifestação de ${organizacao}`, detalhe: nova.assunto })
    toast.success("Manifestação enviada à DPE", { description: "Atos formais continuam no SEI (D02)." })
    setTexto("")
  }

  return (
    <div className="space-y-6">
      <Bloco titulo={rotuloProcesso(p)} descricao={p.titulo} icone={FolderOpen}>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-grafite-600">Tipo</dt>
            <dd className="text-grafite-800">{TIPOS_DEMANDA[p.tipo]}</dd>
          </div>
          <div>
            <dt className="text-xs text-grafite-600">Estado</dt>
            <dd>
              <BadgeEstado estado={p.estado} prazo={p.prazoEstado} />
            </dd>
          </div>
          <div>
            <dt className="text-xs text-grafite-600">Unidade beneficiada</dt>
            <dd className="text-grafite-800">{unidadePorId(p.unidadeBeneficiadaId)?.nome}</dd>
          </div>
          <div>
            <dt className="text-xs text-grafite-600">Município</dt>
            <dd className="text-grafite-800">{p.municipio}</dd>
          </div>
          {p.sei ? (
            <div>
              <dt className="text-xs text-grafite-600">Processo SEI</dt>
              <dd className="text-grafite-800 tabular">{p.sei}</dd>
            </div>
          ) : null}
        </dl>
        {eventos.length ? (
          <div className="mt-4 border-t border-prata-100 pt-3">
            <p className="mb-2 text-xs font-semibold tracking-wide text-grafite-600 uppercase">Movimentações compartilhadas</p>
            <ol className="space-y-1.5 text-sm">
              {eventos.map((e) => (
                <li key={e.id}>
                  <time dateTime={e.data} className="mr-2 text-grafite-600 tabular">
                    {formatarData(e.data)}
                  </time>
                  <span className="text-grafite-800">{e.titulo}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
        {somenteLeitura ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-prata-100 pt-3">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                registrarAuditoria("relatorio.exportar", rotuloProcesso(p), `Exportação pela auditoria · emissor ${usuario.nome} · ${HOJE}`)
                toast.success("Resumo exportado (simulado)", { description: "O arquivo identifica emissor e data." })
              }}
            >
              <FileDown aria-hidden /> Exportar resumo (simulado)
            </Button>
            <span className="text-xs text-grafite-600">Acesso de leitura: sem edição, aprovação ou manifestação.</span>
          </div>
        ) : null}
      </Bloco>

      {item.comunicacoes.length ? (
        <Bloco titulo="Comunicações" descricao="Diligências, pedidos e respostas deste item" icone={MessageSquare}>
          <ul className="space-y-3">
            {item.comunicacoes.map((c) => (
              <li key={c.id} className="rounded-lg bg-prata-100 p-3 text-sm">
                <p className="font-semibold text-grafite-800">
                  {c.assunto} {c.formal ? <span className="font-normal text-grafite-600">· comunicação formal</span> : null}
                </p>
                {c.mensagem ? <p className="text-grafite-800">{c.mensagem}</p> : null}
                <p className="text-xs text-grafite-600">
                  {usuarioPorId(c.remetenteId)?.nome} → {c.destinatario} · {formatarData(c.data)} ·{" "}
                  {c.situacao === "pendente" ? "pendente" : c.situacao === "respondida" ? "respondida" : c.situacao === "vencida" ? "vencida" : "concluída"}
                </p>
                {c.prazo && c.situacao === "pendente" ? <Prazo data={c.prazo} className="mt-1" /> : null}
              </li>
            ))}
          </ul>
          {!somenteLeitura ? (
            <form
              className="mt-5 space-y-2 border-t border-prata-100 pt-4"
              onSubmit={(e) => {
                e.preventDefault()
                if (texto.trim().length >= 10) manifestar()
              }}
            >
              <Label htmlFor="manifestacao">Sua manifestação ou resposta</Label>
              <Textarea id="manifestacao" value={texto} onChange={(e) => setTexto(e.target.value)} className="min-h-24" aria-describedby="manifestacao-ajuda" />
              <p id="manifestacao-ajuda" className="text-xs text-grafite-600">
                Mínimo de 10 caracteres. Fica registrada no processo; decisões formais seguem pelo SEI.
              </p>
              <Button type="submit" disabled={texto.trim().length < 10}>
                <Send aria-hidden /> Enviar manifestação
              </Button>
            </form>
          ) : null}
        </Bloco>
      ) : null}

      <Bloco titulo="Documentos do item" descricao="Restritos: sem download até liberação pelo patrocinador (D42)" icone={FileDown}>
        {docs.length === 0 ? (
          <p className="text-sm text-grafite-600">Nenhum documento compartilhado neste item.</p>
        ) : (
          <ul className="divide-y divide-prata-100">
            {docs.map((d) => (
              <LinhaDocumentoExterno key={d.id} documento={d} />
            ))}
          </ul>
        )}
      </Bloco>
    </div>
  )
}
