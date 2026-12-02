"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Files, ListFilter, Lock, PenLine, Search, ShieldAlert, ShieldEllipsis, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { BadgeNivelAcesso } from "@/components/dpe/badges"
import { Aviso, CabecalhoPagina, EstadoVazio } from "@/components/dpe/comuns"
import { Entrada } from "@/components/dpe/movimento"
import { cn } from "@/lib/utils"
import { formatarData } from "@/lib/dominio/regras"
import { NIVEIS_ACESSO, type Documento, type Processo } from "@/lib/dominio/tipos"
import { useArmazem } from "@/lib/estado/armazem"
import { AcoesDocumento, BadgeAssinatura, BadgeSituacaoDocumento, BadgeVerificacao, FiltroFacetado, type OpcaoFiltro } from "./comuns"
import { estendido, formatarTamanho, nomeExibido, podeVerDocumento } from "./regras"

type Chave = "tipo" | "processo" | "situacao" | "verificacao"
const ROTULOS: Record<Chave, string> = { tipo: "Tipo", processo: "Processo", situacao: "Situação", verificacao: "Antivírus" }
const SITUACOES: Record<Documento["situacao"], string> = { vigente: "Vigente", em_analise: "Em análise", substituida: "Substituída", rejeitada: "Rejeitada" }
const VERIFICACOES: Record<Documento["verificacao"], string> = { liberado: "Liberado", em_verificacao: "Em verificação", quarentena: "Em quarentena" }

interface Linha {
  doc: Documento
  processo: Processo
  pode: boolean
}

const POR_PAGINA = 25

/** Biblioteca de documentos (M06): filtros por tipo, processo, situação e verificação; nível de acesso respeitado (D26). */
export function BibliotecaDocumentos() {
  const { dados, sessao, usuario } = useArmazem()
  const [busca, setBusca] = useState("")
  const [filtros, setFiltros] = useState<Record<Chave, string[]>>({ tipo: [], processo: [], situacao: [], verificacao: [] })
  const [limite, setLimite] = useState(POR_PAGINA)
  const administrador = sessao.perfil === "ADM"

  const base = useMemo<Linha[]>(() => {
    const porId = new Map(dados.processos.map((p) => [p.id, p]))
    return dados.documentos
      .map((doc) => ({ doc, processo: porId.get(doc.processoId) }))
      .filter((l): l is { doc: Documento; processo: Processo } => Boolean(l.processo))
      .filter((l) => l.processo.estado !== "rascunho" && estendido(l.processo).resultado !== "RASCUNHO_DESCARTADO")
      .map((l) => ({ ...l, pode: !administrador && podeVerDocumento(l.doc, l.processo, sessao.perfil, usuario) }))
      .sort((a, b) => (a.doc.data === b.doc.data ? a.doc.nomePadrao.localeCompare(b.doc.nomePadrao) : a.doc.data < b.doc.data ? 1 : -1))
  }, [dados.documentos, dados.processos, sessao.perfil, usuario, administrador])

  const valor = (c: Chave, l: Linha) => (c === "tipo" ? l.doc.tipo : c === "processo" ? l.processo.id : c === "situacao" ? l.doc.situacao : l.doc.verificacao)
  const termo = busca.trim().toLowerCase()
  const aposBusca = base.filter((l) => {
    if (!termo) return true
    const alvo = `${nomeExibido(l.doc, l.processo)} ${l.pode ? l.doc.nomeOriginal : ""} ${l.processo.numero ?? ""} ${l.processo.protocolo} ${l.doc.tipo}`.toLowerCase()
    return alvo.includes(termo)
  })
  const filtradas = aposBusca.filter((l) => (Object.keys(filtros) as Chave[]).every((c) => !filtros[c].length || filtros[c].includes(valor(c, l))))

  const opcoes = (c: Chave): OpcaoFiltro[] => {
    const mapa = new Map<string, number>()
    for (const l of aposBusca) mapa.set(valor(c, l), (mapa.get(valor(c, l)) ?? 0) + 1)
    return [...mapa.entries()]
      .map(([v, contagem]) => {
        const rotulo =
          c === "processo"
            ? (dados.processos.find((p) => p.id === v)?.numero ?? dados.processos.find((p) => p.id === v)?.protocolo ?? v)
            : c === "situacao"
              ? SITUACOES[v as Documento["situacao"]]
              : c === "verificacao"
                ? VERIFICACOES[v as Documento["verificacao"]]
                : v
        return { valor: v, rotulo, contagem }
      })
      .sort((a, b) => a.rotulo.localeCompare(b.rotulo, "pt-BR"))
  }

  const chips = (Object.keys(filtros) as Chave[]).flatMap((c) => filtros[c].map((v) => ({ c, v, rotulo: `${ROTULOS[c]}: ${opcoes(c).find((o) => o.valor === v)?.rotulo ?? v}` })))
  const resumo = {
    total: base.length,
    verificacao: base.filter((l) => l.doc.verificacao === "em_verificacao").length,
    quarentena: base.filter((l) => l.doc.verificacao === "quarentena").length,
    semConferencia: base.filter((l) => l.doc.assinado && !l.doc.assinado.conferidoPor).length,
  }
  const visiveis = filtradas.slice(0, limite)
  const definir = (c: Chave, v: string[]) => {
    setFiltros((f) => ({ ...f, [c]: v }))
    setLimite(POR_PAGINA)
  }

  return (
    <div className="space-y-5">
      <CabecalhoPagina
        faixa
        titulo="Documentos"
        descricao="Biblioteca dos documentos dos processos. Versões anteriores ficam preservadas; o nome no sistema segue o padrão de D16."
        trilha={[{ rotulo: "Início", href: "/inicio" }, { rotulo: "Documentos" }]}
      >
        <div className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {(
            [
              ["Documentos", resumo.total, Files, () => definir("verificacao", [])],
              ["Em verificação", resumo.verificacao, ShieldEllipsis, () => definir("verificacao", ["em_verificacao"])],
              ["Em quarentena", resumo.quarentena, ShieldAlert, () => definir("verificacao", ["quarentena"])],
              ["Assinados sem conferência", resumo.semConferencia, PenLine, null],
            ] as const
          ).map(([rotulo, n, Icone, acao]) => (
            <button
              key={rotulo}
              type="button"
              onClick={acao ?? undefined}
              disabled={!acao}
              className={cn("vidro flex items-center gap-3 rounded-xl px-3.5 py-3 text-left", acao && "card-interativo")}
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/10 text-ouro-500">
                <Icone className="size-4.5" aria-hidden />
              </span>
              <span>
                <span className="block text-2xl leading-7 font-semibold text-white tabular">{n}</span>
                <span className="block text-xs text-celeste-200">{rotulo}</span>
              </span>
            </button>
          ))}
        </div>
      </CabecalhoPagina>

      {administrador ? (
        <Aviso tom="info" titulo="Visão do administrador: somente metadados">
          O administrador não vê nem baixa o conteúdo dos documentos (08 VAL-05). Ele acompanha tipos, tamanhos e a quarentena pelos metadados.
        </Aviso>
      ) : null}

      <section aria-labelledby="titulo-filtros-docs" className="elev-1 space-y-3 rounded-xl bg-white p-4">
        <h2 id="titulo-filtros-docs" className="sr-only">
          Pesquisa e filtros
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <InputGroup className="max-w-md min-w-60 flex-1">
            <InputGroupAddon>
              <Search aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value)
                setLimite(POR_PAGINA)
              }}
              placeholder="Pesquisar nome, número do processo ou tipo"
              aria-label="Pesquisar documentos"
            />
          </InputGroup>
          {(Object.keys(ROTULOS) as Chave[]).map((c) => (
            <FiltroFacetado key={c} titulo={ROTULOS[c]} opcoes={opcoes(c)} selecionados={filtros[c]} onChange={(v) => definir(c, v)} />
          ))}
          <p className="ml-auto text-sm font-medium text-grafite-800" aria-live="polite" role="status">
            {filtradas.length} documento{filtradas.length === 1 ? "" : "s"}
          </p>
        </div>
        {chips.length ? (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtros ativos">
            <span className="text-sm text-grafite-600">Filtros ativos:</span>
            {chips.map((ch) => (
              <button
                key={`${ch.c}-${ch.v}`}
                type="button"
                onClick={() => definir(ch.c, filtros[ch.c].filter((x) => x !== ch.v))}
                className="inline-flex items-center gap-1 rounded-full bg-celeste-200 px-2.5 py-1 text-xs font-semibold text-marinho-900"
                aria-label={`Remover filtro ${ch.rotulo}`}
              >
                {ch.rotulo} <X className="size-3.5" aria-hidden />
              </button>
            ))}
            <Button variant="link" size="sm" className="h-auto px-1" onClick={() => setFiltros({ tipo: [], processo: [], situacao: [], verificacao: [] })}>
              Limpar tudo
            </Button>
          </div>
        ) : null}
      </section>

      {filtradas.length === 0 ? (
        <EstadoVazio icone={ListFilter} titulo="Nenhum documento para estes filtros" descricao="Remova um filtro ou mude o termo da pesquisa." />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-prata-300 bg-white md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <caption className="sr-only">Biblioteca de documentos. {filtradas.length} resultados.</caption>
                <thead className="bg-prata-100 text-left text-grafite-800">
                  <tr>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Documento</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Processo</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Versão</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Acesso</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Antivírus</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Assinatura</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {visiveis.map(({ doc, processo, pode }) => (
                    <tr key={doc.id} className="border-t border-prata-300 align-top hover:bg-prata-100/60">
                      <th scope="row" className="max-w-sm px-3 py-3 text-left font-normal">
                        {pode || administrador ? (
                          <>
                            <p className="font-mono text-xs font-semibold break-all text-marinho-900">{nomeExibido(doc, processo)}</p>
                            {pode ? <p className="text-xs text-grafite-600">Nome original: {doc.nomeOriginal}</p> : null}
                          </>
                        ) : (
                          <p className="inline-flex items-center gap-1.5 text-grafite-600">
                            <Lock className="size-4" aria-hidden /> Restrito: sem acesso
                          </p>
                        )}
                        <p className="text-xs text-grafite-600">
                          {doc.tipo} · {formatarTamanho(doc.tamanhoMb)} · {formatarData(doc.data)}
                        </p>
                      </th>
                      <td className="px-3 py-3">
                        <Link href={`/processos/${processo.id}#documentos`} className="font-mono text-xs font-semibold text-royal-600 underline-offset-4 hover:underline">
                          {processo.numero ?? processo.protocolo}
                        </Link>
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-semibold tabular">v{doc.versao}</p>
                        <BadgeSituacaoDocumento situacao={doc.situacao} />
                      </td>
                      <td className="px-3 py-3">{doc.nivel > 1 ? <BadgeNivelAcesso nivel={doc.nivel} /> : <span className="text-xs text-grafite-600">{NIVEIS_ACESSO[1]}</span>}</td>
                      <td className="px-3 py-3">
                        <BadgeVerificacao verificacao={doc.verificacao} />
                      </td>
                      <td className="px-3 py-3">{pode ? <BadgeAssinatura doc={doc} /> : <span className="text-xs text-grafite-600">—</span>}</td>
                      <td className="px-3 py-3">{pode ? <AcoesDocumento doc={doc} processo={processo} /> : <span className="text-xs text-grafite-600">Sem ações para o seu perfil</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <ul className="space-y-3 md:hidden" aria-label="Documentos">
            {visiveis.map(({ doc, processo, pode }, i) => (
              <li key={doc.id}>
                <Entrada indice={i} className="elev-1 space-y-2 rounded-xl bg-white p-3">
                  {pode || administrador ? (
                    <p className="font-mono text-xs font-semibold break-all text-marinho-900">{nomeExibido(doc, processo)}</p>
                  ) : (
                    <p className="inline-flex items-center gap-1.5 text-sm text-grafite-600">
                      <Lock className="size-4" aria-hidden /> Restrito: sem acesso
                    </p>
                  )}
                  <p className="text-xs text-grafite-600">
                    {doc.tipo} · v{doc.versao} · {formatarTamanho(doc.tamanhoMb)} ·{" "}
                    <Link href={`/processos/${processo.id}#documentos`} className="font-mono font-semibold text-royal-600">
                      {processo.numero ?? processo.protocolo}
                    </Link>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <BadgeSituacaoDocumento situacao={doc.situacao} />
                    <BadgeVerificacao verificacao={doc.verificacao} />
                    <BadgeNivelAcesso nivel={doc.nivel} />
                  </div>
                  {pode ? <AcoesDocumento doc={doc} processo={processo} /> : null}
                </Entrada>
              </li>
            ))}
          </ul>
          {filtradas.length > limite ? (
            <div className="flex justify-center">
              <Button variant="outline" onClick={() => setLimite((n) => n + POR_PAGINA)}>
                Mostrar mais {Math.min(POR_PAGINA, filtradas.length - limite)} de {filtradas.length - limite} restantes
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}
