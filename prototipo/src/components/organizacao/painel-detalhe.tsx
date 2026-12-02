"use client"

import Link from "next/link"
import { ArrowUpRight, Building2, FolderKanban, History, Mail, MapPin, Network, Phone, UserRound, Users, X } from "lucide-react"
import type { ReactNode } from "react"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { BadgeEstado, BadgePrioridade } from "@/components/dpe/badges"
import { DadoMascarado, NomeUsuario } from "@/components/dpe/comuns"
import { compararFila } from "@/lib/dominio/regras"
import { DISCIPLINAS, PERFIS, type Processo } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { cn } from "@/lib/utils"
import { podeVerProcesso, veConteudoDeProcesso, veContatos } from "./acesso"
import { ESTADOS_EM_ANDAMENTO, mapaFilhos, processosDaUnidade, type NoOrg } from "./modelo"
import { estiloNivel } from "./diagrama"

function Secao({ titulo, icone: Icone, children }: { titulo: string; icone: typeof Users; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-grafite-600 uppercase">
        <Icone className="size-3.5" aria-hidden /> {titulo}
      </h3>
      {children}
    </section>
  )
}

function ListaProcessos({ processos, vazio }: { processos: Processo[]; vazio: string }) {
  const { rotuloProcesso } = useConsultas()
  if (!processos.length) return <p className="text-sm text-grafite-600">{vazio}</p>
  return (
    <ul className="space-y-2">
      {processos.map((p) => (
        <li key={p.id}>
          <Link
            href={`/processos/${p.id}`}
            className="card-interativo block rounded-lg border border-prata-300 bg-white p-3 hover:border-royal-600/50"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-royal-600">{rotuloProcesso(p)}</span>
              <BadgePrioridade prioridade={p.prioridade} />
            </span>
            <span className="mt-1 block text-sm font-semibold text-grafite-800">{p.titulo}</span>
            <span className="mt-1.5 block">
              <BadgeEstado estado={p.estado} prazo={p.prazoEstado} nivelTriagem={p.nivelTriagem} compacto />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function PainelDetalhe({
  no,
  todos,
  aoFechar,
  aoAbrir,
}: {
  no?: NoOrg
  todos: NoOrg[]
  aoFechar: () => void
  aoAbrir: (id: string) => void
}) {
  const { dados, sessao, usuario } = useArmazem()
  const { unidadePorId } = useConsultas()
  const perfil = sessao.perfil
  const filhos = mapaFilhos(todos)
  const pai = no?.paiId ? todos.find((n) => n.id === no.paiId) : undefined
  const subordinados = no ? (filhos.get(no.id) ?? []) : []
  const verProcessos = veConteudoDeProcesso(perfil)
  const visiveis = dados.processos.filter((p) => podeVerProcesso(perfil, usuario, p))
  const est = no ? estiloNivel(no.nivel) : undefined

  let processosAndamento: Processo[] = []
  let processosHistorico: Processo[] = []
  if (no?.tipo === "unidade") {
    const lista = processosDaUnidade(no.id, visiveis)
    processosAndamento = lista.filter((p) => ESTADOS_EM_ANDAMENTO.includes(p.estado)).sort(compararFila)
    processosHistorico = lista.filter((p) => !ESTADOS_EM_ANDAMENTO.includes(p.estado) && p.estado !== "rascunho")
  } else if (no?.tipo === "pessoa" && no.usuario) {
    const id = no.usuario.id
    processosAndamento = visiveis
      .filter((p) => ESTADOS_EM_ANDAMENTO.includes(p.estado) && (p.responsavelId === id || p.equipe.some((m) => m.usuarioId === id)))
      .sort(compararFila)
  }

  const slug = (no?.unidade?.sigla ?? "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "")

  return (
    <Sheet open={Boolean(no)} onOpenChange={(v) => (!v ? aoFechar() : undefined)}>
      <SheetContent showCloseButton={false} className="w-full gap-0 overflow-y-auto p-0 sm:max-w-md">
        {no && est ? (
          <>
            <SheetHeader className={cn("relative overflow-hidden rounded-none p-6", est.escuro ? "faixa-marinho superficie-marinho text-white" : "border-b border-prata-300 bg-white")}>
              {est.escuro ? <div className="grade-sutil pointer-events-none absolute inset-0" aria-hidden /> : null}
              <SheetClose
                className={cn(
                  "absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-lg transition-colors duration-100",
                  est.escuro ? "text-white hover:bg-white/10" : "text-marinho-900 hover:bg-prata-100",
                )}
              >
                <X className="size-4" aria-hidden />
                <span className="sr-only">Fechar detalhe</span>
              </SheetClose>
              <div className="relative pr-8">
                <p className={cn("text-xs font-semibold tracking-wide uppercase", est.escuro ? "text-ouro-500" : "text-royal-600")}>
                  Nível {no.nivel} · {no.tipo === "pessoa" ? "Pessoa" : no.rotuloTipo}
                </p>
                <SheetTitle className={cn("mt-1 text-xl", est.escuro ? "text-white" : "text-marinho-900")}>{no.titulo}</SheetTitle>
                <SheetDescription className={est.escuro ? "text-celeste-200" : "text-grafite-600"}>{no.subtitulo}</SheetDescription>
              </div>
            </SheetHeader>

            <div className="space-y-6 p-6">
              {no.tipo === "unidade" && no.unidade ? (
                <>
                  <Secao titulo="Responsável" icone={UserRound}>
                    {no.responsavel ? (
                      <NomeUsuario usuario={no.responsavel} mostrarFuncao />
                    ) : (
                      <p className="text-sm text-grafite-600">Responsável não cadastrado para esta unidade.</p>
                    )}
                  </Secao>
                  <Secao titulo="Contatos funcionais" icone={Phone}>
                    <dl className="grid gap-1.5 text-sm">
                      <div className="flex items-center gap-2">
                        <dt className="sr-only">E-mail institucional</dt>
                        <Mail className="size-4 shrink-0 text-grafite-600" aria-hidden />
                        <dd>
                          <DadoMascarado valor={`${slug || "unidade"}@exemplo.invalid`} visivel={veContatos(perfil)} />
                        </dd>
                      </div>
                      <div className="flex items-center gap-2">
                        <dt className="sr-only">Telefone institucional</dt>
                        <Phone className="size-4 shrink-0 text-grafite-600" aria-hidden />
                        <dd>
                          <DadoMascarado valor="(69) 3000-0000" visivel={veContatos(perfil)} />
                        </dd>
                      </div>
                      <div className="flex items-center gap-2">
                        <dt className="sr-only">Município</dt>
                        <MapPin className="size-4 shrink-0 text-grafite-600" aria-hidden />
                        <dd>{no.unidade.municipio}</dd>
                      </div>
                    </dl>
                    <p className="text-xs text-grafite-600">Somente contatos funcionais da unidade, sem dado pessoal (08, 07 VAL-15). Fictícios.</p>
                  </Secao>
                </>
              ) : null}

              {no.tipo === "pessoa" && no.usuario ? (
                <Secao titulo="Cargo e função" icone={UserRound}>
                  <NomeUsuario usuario={no.usuario} mostrarFuncao />
                  <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                    <dt className="text-grafite-600">Perfis</dt>
                    <dd>{no.usuario.perfis.map((p) => PERFIS[p]).join(", ")}</dd>
                    {no.usuario.disciplina ? (
                      <>
                        <dt className="text-grafite-600">Disciplina</dt>
                        <dd>{DISCIPLINAS[no.usuario.disciplina]}</dd>
                      </>
                    ) : null}
                    <dt className="text-grafite-600">Lotação</dt>
                    <dd>{unidadePorId(no.usuario.unidadeId)?.sigla}</dd>
                    <dt className="text-grafite-600">E-mail</dt>
                    <dd>
                      <DadoMascarado valor={no.usuario.email} visivel={veContatos(perfil)} />
                    </dd>
                  </dl>
                </Secao>
              ) : null}

              {pai || subordinados.length ? (
                <Secao titulo="Vinculação" icone={Network}>
                  {pai ? (
                    <p className="text-sm">
                      <span className="text-grafite-600">Subordinado a </span>
                      <button type="button" className="font-semibold text-royal-600 underline-offset-4 hover:underline" onClick={() => aoAbrir(pai.id)}>
                        {pai.titulo}
                      </button>
                    </p>
                  ) : null}
                  {subordinados.length ? (
                    <ul className="flex flex-wrap gap-1.5" aria-label="Subordinados diretos">
                      {subordinados.map((s) => (
                        <li key={s.id}>
                          <button
                            type="button"
                            onClick={() => aoAbrir(s.id)}
                            className="rounded-md border border-grafite-600/40 bg-white px-2 py-1 text-xs font-medium text-marinho-900 transition-colors duration-100 hover:border-royal-600 hover:bg-prata-100"
                          >
                            {s.titulo}
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </Secao>
              ) : null}

              {no.tipo !== "setor" ? (
                verProcessos ? (
                  <>
                    <Secao titulo={no.tipo === "pessoa" ? "Processos em que atua" : "Processos em andamento"} icone={FolderKanban}>
                      <ListaProcessos
                        processos={processosAndamento}
                        vazio={no.tipo === "pessoa" ? "Nenhum processo em andamento visível para você." : "Nenhum processo em andamento visível para você nesta unidade."}
                      />
                    </Secao>
                    {no.tipo === "unidade" ? (
                      <Secao titulo="Histórico da unidade" icone={History}>
                        <ListaProcessos processos={processosHistorico} vazio="Sem processos encerrados, cancelados ou arquivados." />
                      </Secao>
                    ) : null}
                    <p className="text-xs text-grafite-600">
                      A lista considera apenas processos que o seu perfil pode ver (nível de acesso, D26).
                    </p>
                  </>
                ) : (
                  <Secao titulo="Processos" icone={FolderKanban}>
                    <p className="text-sm text-grafite-600">
                      {perfil === "ADM"
                        ? "O administrador não vê conteúdo de processos (08 VAL-05)."
                        : "Processos da unidade não são exibidos para o seu perfil."}
                    </p>
                  </Secao>
                )
              ) : null}

              <p className="flex items-start gap-1.5 rounded-lg bg-prata-100 p-3 text-xs text-grafite-600">
                <Building2 className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <span>
                  O organograma é gerado do cadastro de unidades e lotações; não há edição por aqui (RF-015B).
                  {perfil === "ADM" ? " Alterações são feitas no cadastro de unidades." : ""}
                </span>
              </p>
              {no.tipo === "unidade" && verProcessos ? (
                <Link
                  href="/processos"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-royal-600 underline-offset-4 hover:underline"
                >
                  Ver todos os processos <ArrowUpRight className="size-4" aria-hidden />
                </Link>
              ) : null}
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
