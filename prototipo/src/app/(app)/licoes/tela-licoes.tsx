"use client"

import Link from "next/link"
import { useState, type ReactNode } from "react"
import {
  BookOpenCheck,
  CircleCheck,
  Download,
  EyeOff,
  FileClock,
  Lightbulb,
  PencilLine,
  Search,
  Send,
  Undo2,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BadgeNivelAcesso } from "@/components/dpe/badges"
import { Aviso, CabecalhoPagina, EstadoVazio, NomeUsuario, SemPermissao } from "@/components/dpe/comuns"
import { DialogoMotivo } from "@/components/dpe/dialogo-motivo"
import { Entrada } from "@/components/dpe/movimento"
import { baixarCsv } from "@/components/admin/csv"
import { DialogoConfirmar } from "@/components/admin/dialogo-confirmar"
import { podeVerProcesso } from "@/components/organizacao/acesso"
import { formatarData } from "@/lib/dominio/regras"
import { DISCIPLINAS, PERFIS, TIPOS_DEMANDA, type Licao } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { cn } from "@/lib/utils"
import { FormularioLicao } from "./formulario-licao"

const REGISTRAM = ["CHE", "SUB", "TEC", "FIS", "GCT", "AUX"]
const CURADORES = ["CHE", "SUB"]

const ESTADO_LICAO: Record<Licao["estado"], { rotulo: string; icone: typeof PencilLine; classe: string }> = {
  rascunho: { rotulo: "Rascunho", icone: PencilLine, classe: "bg-prata-100 text-grafite-600 ring-1 ring-prata-300" },
  em_revisao: { rotulo: "Em revisão", icone: FileClock, classe: "bg-ouro-100 text-ouro-700" },
  publicada: { rotulo: "Publicada", icone: CircleCheck, classe: "bg-verde-100 text-verde-700" },
}

function BadgeLicao({ estado }: { estado: Licao["estado"] }) {
  const e = ESTADO_LICAO[estado]
  const Icone = e.icone
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold", e.classe)}>
      <Icone className="size-3.5" aria-hidden /> {e.rotulo}
    </span>
  )
}

function CartaoLicao({ licao, indice, acoes }: { licao: Licao; indice: number; acoes?: ReactNode }) {
  const { processoPorId, usuarioPorId, rotuloProcesso } = useConsultas()
  const processo = processoPorId(licao.processoId)
  return (
    <Entrada indice={indice} className="card-interativo elev-1 flex flex-col rounded-xl bg-white">
      <article aria-labelledby={`licao-${licao.id}`} className="flex flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-1.5 border-b border-prata-100 px-5 pt-4 pb-3">
          <span className="rounded-md bg-marinho-900 px-2 py-0.5 text-xs font-semibold text-white">{TIPOS_DEMANDA[licao.tipo]}</span>
          {licao.disciplina ? (
            <span className="rounded-md bg-celeste-200 px-2 py-0.5 text-xs font-semibold text-marinho-900">
              {DISCIPLINAS[licao.disciplina]}
            </span>
          ) : null}
          {processo ? <BadgeNivelAcesso nivel={processo.nivelAcesso} /> : null}
          {licao.estado !== "publicada" ? <BadgeLicao estado={licao.estado} /> : null}
          <time dateTime={licao.data} className="ml-auto text-xs text-grafite-600">
            {formatarData(licao.data)}
          </time>
        </div>
        <div className="flex flex-1 flex-col gap-3 px-5 py-4">
          <h3 id={`licao-${licao.id}`} className="text-base leading-6 font-semibold text-marinho-900">
            {licao.titulo}
          </h3>
          <p className="text-sm text-grafite-800">
            <span className="font-semibold">Situação: </span>
            {licao.situacao}
          </p>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold tracking-wide text-grafite-600 uppercase">O que aconteceu</dt>
              <dd className="mt-0.5 text-grafite-800">{licao.ocorrido}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wide text-grafite-600 uppercase">Causa</dt>
              <dd className="mt-0.5 text-grafite-800">{licao.causa}</dd>
            </div>
          </dl>
          <div className="flex gap-3 rounded-lg border-l-4 border-verde-700 bg-verde-100 p-3">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-verde-700" aria-hidden />
            <p className="text-sm text-grafite-800">
              <span className="font-semibold text-verde-700">Recomendação: </span>
              {licao.recomendacao}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-prata-100 px-5 py-3">
          <NomeUsuario usuario={usuarioPorId(licao.autorId)} />
          {processo ? (
            <Link href={`/processos/${processo.id}`} className="text-sm font-semibold text-royal-600 underline-offset-4 hover:underline">
              Processo de origem: <span className="font-mono">{rotuloProcesso(processo)}</span>
            </Link>
          ) : null}
        </div>
        {acoes ? <div className="flex flex-wrap items-center gap-2 border-t border-prata-100 bg-prata-100/50 px-5 py-3">{acoes}</div> : null}
      </article>
    </Entrada>
  )
}

export function TelaLicoes() {
  const { dados, sessao, usuario, atualizar, registrarAuditoria, registrarEvento } = useArmazem()
  const { processoPorId, rotuloProcesso, usuarioPorId } = useConsultas()
  const perfil = sessao.perfil
  const [busca, setBusca] = useState("")
  const [tipo, setTipo] = useState("todos")
  const [disciplina, setDisciplina] = useState("todas")

  const curador = CURADORES.includes(perfil)
  const visivel = (l: Licao) => {
    const p = processoPorId(l.processoId)
    return p ? podeVerProcesso(perfil, usuario, p) : false
  }

  const publicadas = dados.licoes
    .filter((l) => l.estado === "publicada" && visivel(l))
    .sort((a, b) => (a.data < b.data ? 1 : -1))
  const emRevisao = dados.licoes.filter(
    (l) => l.estado !== "publicada" && (curador || l.autorId === usuario.id) && (curador || visivel(l)),
  )

  const termo = busca.trim().toLowerCase()
  const filtradas = publicadas.filter((l) => {
    if (tipo !== "todos" && l.tipo !== tipo) return false
    if (disciplina !== "todas" && l.disciplina !== disciplina) return false
    if (!termo) return true
    const p = processoPorId(l.processoId)
    return [l.titulo, l.situacao, l.ocorrido, l.causa, l.recomendacao, rotuloProcesso(p)].some((t) => t.toLowerCase().includes(termo))
  })
  const temFiltro = Boolean(termo) || tipo !== "todos" || disciplina !== "todas"

  if (perfil === "ADM") {
    return (
      <div className="space-y-6">
        <CabecalhoPagina titulo="Lições aprendidas" />
        <SemPermissao motivo="O administrador não acessa o conteúdo das lições aprendidas, porque elas herdam o conteúdo e o nível de acesso dos processos (08 VAL-05; 04, seção 3.7)." />
      </div>
    )
  }

  const processosParaRegistro = dados.processos.filter((p) => p.numero && podeVerProcesso(perfil, usuario, p))
  const podeRegistrar = REGISTRAM.includes(perfil)

  const mudarEstado = (l: Licao, estado: Licao["estado"], acao: string, detalhe: string, tituloEvento: string) => {
    atualizar((d) => ({ ...d, licoes: d.licoes.map((x) => (x.id === l.id ? { ...x, estado } : x)) }))
    registrarAuditoria(acao, rotuloProcesso(processoPorId(l.processoId)), detalhe)
    registrarEvento(l.processoId, { tipo: "tarefa", titulo: tituloEvento, detalhe: l.titulo, interno: true })
  }

  const exportar = () => {
    baixarCsv(
      "licoes-aprendidas.csv",
      ["Título", "Tipo", "Disciplina", "Situação", "O que aconteceu", "Causa", "Recomendação", "Processo de origem", "Autor", "Data"],
      filtradas.map((l) => [
        l.titulo,
        TIPOS_DEMANDA[l.tipo],
        l.disciplina ? DISCIPLINAS[l.disciplina] : "",
        l.situacao,
        l.ocorrido,
        l.causa,
        l.recomendacao,
        rotuloProcesso(processoPorId(l.processoId)),
        usuarioPorId(l.autorId)?.nome ?? "",
        formatarData(l.data),
      ]),
      `${usuario.posto} ${usuario.nome} (${PERFIS[perfil]})`,
    )
    registrarAuditoria("licao.exportar", "Lições aprendidas", `Exportação CSV de ${filtradas.length} lições publicadas`)
    toast.success("Exportação gerada com identificação do emissor")
  }

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        faixa
        trilha={[{ rotulo: "Início", href: "/inicio" }, { rotulo: "Lições aprendidas" }]}
        titulo={
          <span className="inline-flex items-center gap-2.5">
            <Lightbulb className="size-6 text-ouro-500" aria-hidden /> Lições aprendidas
          </span>
        }
        descricao="O que a DPE aprendeu nos processos: situação, causa e recomendação, ligadas ao processo de origem."
        acoes={
          <>
            {curador ? (
              <Button variant="outline" className="border-celeste-400 bg-marinho-700 text-white hover:bg-marinho-800" onClick={exportar}>
                <Download aria-hidden /> Exportar
              </Button>
            ) : null}
            {podeRegistrar ? <FormularioLicao processos={processosParaRegistro} /> : null}
          </>
        }
      />

      <Aviso tom="info" icone={EyeOff} titulo="Quem vê cada lição">
        Cada lição herda o nível de acesso do processo de origem (D26): você só vê as lições de processos que pode
        abrir. Usuários externos não veem nem registram lições (D44). Rascunhos ficam fora da base publicada até a
        revisão da Chefia ou Subchefia.
      </Aviso>

      <Tabs defaultValue="publicadas" className="gap-4">
        <TabsList className="elev-1 h-auto! w-full flex-wrap justify-start gap-1 bg-white p-1 sm:w-fit">
          <TabsTrigger value="publicadas" className="h-9 flex-none px-3 text-grafite-600 data-active:bg-marinho-900 data-active:text-white data-[state=active]:bg-marinho-900 data-[state=active]:text-white">
            <BookOpenCheck aria-hidden /> Publicadas ({publicadas.length})
          </TabsTrigger>
          {emRevisao.length || curador ? (
            <TabsTrigger value="revisao" className="h-9 flex-none px-3 text-grafite-600 data-active:bg-marinho-900 data-active:text-white data-[state=active]:bg-marinho-900 data-[state=active]:text-white">
              <FileClock aria-hidden /> {curador ? "Em revisão e rascunhos" : "Meus rascunhos"} ({emRevisao.length})
            </TabsTrigger>
          ) : null}
        </TabsList>

        <TabsContent value="publicadas" className="space-y-4">
          <div className="elev-1 grid gap-3 rounded-xl bg-white p-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="busca-licoes">Pesquisar</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grafite-600" aria-hidden />
                <Input
                  id="busca-licoes"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Palavra-chave, causa, recomendação ou nº do processo"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="filtro-tipo">Tipo de demanda</Label>
              <Select value={tipo} onValueChange={setTipo}>
                <SelectTrigger id="filtro-tipo" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os tipos</SelectItem>
                  {Object.entries(TIPOS_DEMANDA).map(([k, r]) => (
                    <SelectItem key={k} value={k}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="filtro-disciplina">Disciplina</Label>
              <Select value={disciplina} onValueChange={setDisciplina}>
                <SelectTrigger id="filtro-disciplina" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas as disciplinas</SelectItem>
                  {Object.entries(DISCIPLINAS).map(([k, r]) => (
                    <SelectItem key={k} value={k}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="ghost"
              className="text-royal-600"
              disabled={!temFiltro}
              onClick={() => {
                setBusca("")
                setTipo("todos")
                setDisciplina("todas")
              }}
            >
              <X aria-hidden /> Limpar
            </Button>
          </div>
          <p className="text-sm text-grafite-600" aria-live="polite">
            {filtradas.length} {filtradas.length === 1 ? "lição encontrada" : "lições encontradas"}
          </p>
          {filtradas.length ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {filtradas.map((l, i) => (
                <CartaoLicao key={l.id} licao={l} indice={i} />
              ))}
            </div>
          ) : (
            <EstadoVazio
              icone={Lightbulb}
              titulo={temFiltro ? "Nenhuma lição para estes filtros" : "Nenhuma lição publicada visível para você"}
              descricao={
                temFiltro
                  ? "Tente outra palavra ou limpe os filtros."
                  : "As lições aparecem aqui depois da publicação pela Chefia ou Subchefia."
              }
            />
          )}
        </TabsContent>

        <TabsContent value="revisao" className="space-y-4">
          <p className="text-sm text-grafite-600">
            {curador
              ? "Revise o conteúdo e publique, ou devolva ao autor com motivo. Um profissional experiente da disciplina pode revisar por delegação, mas só Chefia e Subchefia publicam (08 VAL-44)."
              : "Seus rascunhos ficam visíveis só para você, a Chefia, a Subchefia e o revisor designado."}
          </p>
          {emRevisao.length ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {emRevisao.map((l, i) => {
                const autor = l.autorId === usuario.id
                return (
                  <CartaoLicao
                    key={l.id}
                    licao={l}
                    indice={i}
                    acoes={
                      <>
                        {autor && l.estado === "rascunho" ? (
                          <Button
                            size="sm"
                            onClick={() => {
                              mudarEstado(l, "em_revisao", "licao.enviar_revisao", `Lição “${l.titulo}” enviada para revisão`, "Lição aprendida enviada para revisão")
                              toast.success("Lição enviada para revisão")
                            }}
                          >
                            <Send aria-hidden /> Enviar para revisão
                          </Button>
                        ) : null}
                        {curador ? (
                          l.estado === "em_revisao" ? (
                            <>
                              <DialogoConfirmar
                                titulo="Publicar lição"
                                efeito="A lição passa a aparecer na base publicada para a equipe da DPE com acesso ao processo de origem, e é sugerida ao abrir processos do mesmo tipo ou unidade."
                                rotuloConfirmar="Publicar"
                                onConfirmar={() => {
                                  mudarEstado(l, "publicada", "licao.publicar", `Lição “${l.titulo}” revisada e publicada`, "Lição aprendida publicada")
                                  toast.success("Lição publicada")
                                }}
                                gatilho={
                                  <Button size="sm" className="bg-verde-700 hover:bg-verde-700 hover:shadow-[var(--shadow-elev-2)]">
                                    <CircleCheck aria-hidden /> Revisar e publicar
                                  </Button>
                                }
                              />
                              <DialogoMotivo
                                titulo="Devolver ao autor"
                                descricao="O autor recebe o motivo e pode ajustar o rascunho."
                                rotuloConfirmar="Devolver"
                                efeito="A lição volta a rascunho e não aparece na base publicada."
                                onConfirmar={(motivo) => {
                                  mudarEstado(l, "rascunho", "licao.devolver", `Devolvida ao autor: ${motivo}`, "Lição aprendida devolvida ao autor")
                                  toast.success("Lição devolvida ao autor")
                                }}
                                gatilho={
                                  <Button size="sm" variant="outline">
                                    <Undo2 aria-hidden /> Devolver ao autor
                                  </Button>
                                }
                              />
                            </>
                          ) : !autor ? (
                            <p className="text-xs text-grafite-600">Aguardando o autor enviar para revisão; rascunho ainda não pode ser publicado.</p>
                          ) : null
                        ) : l.estado === "em_revisao" ? (
                          <p className="text-xs text-grafite-600">Em revisão pela Chefia ou Subchefia.</p>
                        ) : null}
                      </>
                    }
                  />
                )
              })}
            </div>
          ) : (
            <EstadoVazio icone={FileClock} titulo="Nada em revisão" descricao="Rascunhos e lições enviadas para revisão aparecem aqui." />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
