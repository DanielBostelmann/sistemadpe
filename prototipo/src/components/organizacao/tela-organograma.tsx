"use client"

import { ReactFlowProvider } from "@xyflow/react"
import { useCallback, useMemo, useState } from "react"
import { Building2, ChevronsDownUp, ChevronsUpDown, FolderKanban, Layers, ListTree, Network, Search, Users, Workflow } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { CabecalhoPagina, EstadoVazio } from "@/components/dpe/comuns"
import { Entrada, NumeroAnimado } from "@/components/dpe/movimento"
import { useIsMobile } from "@/hooks/use-mobile"
import { useArmazem } from "@/lib/estado/armazem"
import { cn } from "@/lib/utils"
import { podeVerProcesso, veConteudoDeProcesso } from "./acesso"
import { Diagrama } from "./diagrama"
import { ListaArvore } from "./lista-arvore"
import {
  ancestrais,
  construirEquipe,
  construirUnidades,
  contarDescendentes,
  ESTADOS_EM_ANDAMENTO,
  mapaFilhos,
  recolhimentoInicial,
  visiveis,
  type NoOrg,
} from "./modelo"
import { PainelDetalhe } from "./painel-detalhe"

type Modo = "diagrama" | "lista"

function Legenda() {
  const itens = [
    { rotulo: "Nível 1", classe: "bg-marinho-900 border-t-[3px] border-ouro-500" },
    { rotulo: "Nível 2", classe: "bg-marinho-700" },
    { rotulo: "Nível 3 e seguintes", classe: "bg-white border-l-[3px] border-royal-600 ring-1 ring-prata-300" },
  ]
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-grafite-600" aria-label="Legenda dos níveis">
      {itens.map((i) => (
        <li key={i.rotulo} className="inline-flex items-center gap-1.5">
          <span className={cn("inline-block h-3.5 w-6 rounded", i.classe)} aria-hidden />
          {i.rotulo}
        </li>
      ))}
    </ul>
  )
}

function VisaoArvore({
  todos,
  modo,
  setModo,
  nomeConjunto,
  rotuloBusca,
}: {
  todos: NoOrg[]
  modo: Modo
  setModo: (m: Modo) => void
  nomeConjunto: { singular: string; plural: string }
  rotuloBusca: string
}) {
  const [recolhidos, setRecolhidos] = useState<Set<string>>(() => recolhimentoInicial(todos))
  const [destacadoId, setDestacado] = useState<string>()
  const [abertoId, setAberto] = useState<string>()
  const [pedidoAjuste, setPedidoAjuste] = useState(0)
  const [pedidoCentro, setPedidoCentro] = useState<{ id: string; n: number }>()
  const [buscaAberta, setBuscaAberta] = useState(false)

  const filhos = useMemo(() => mapaFilhos(todos), [todos])
  const nosVisiveis = useMemo(() => visiveis(todos, recolhidos), [todos, recolhidos])
  const niveis = useMemo(() => Math.max(0, ...todos.map((n) => n.nivel)), [todos])

  const alternar = useCallback((id: string, expandir?: boolean) => {
    setRecolhidos((atual) => {
      const novo = new Set(atual)
      const abrir = expandir ?? novo.has(id)
      if (abrir) novo.delete(id)
      else novo.add(id)
      return novo
    })
  }, [])
  const contagemOcultos = useCallback((id: string) => contarDescendentes(id, filhos), [filhos])
  const temFilhos = useCallback((id: string) => filhos.has(id), [filhos])
  const abrir = useCallback((id: string) => setAberto(id), [])

  const localizar = (id: string) => {
    const caminho = ancestrais(id, todos)
    setRecolhidos((atual) => {
      const novo = new Set(atual)
      for (const a of caminho) novo.delete(a)
      return novo
    })
    setDestacado(id)
    setPedidoCentro((p) => ({ id, n: (p?.n ?? 0) + 1 }))
    setBuscaAberta(false)
  }

  if (!todos.length) {
    return (
      <EstadoVazio
        icone={Building2}
        titulo="Nenhuma unidade cadastrada"
        descricao="O organograma é montado a partir do cadastro de unidades e lotações."
      />
    )
  }

  const noAberto = todos.find((n) => n.id === abertoId)

  return (
    <div className="space-y-3">
      <div className="elev-1 flex flex-wrap items-center gap-2 rounded-xl bg-white p-2.5">
        <ToggleGroup
          type="single"
          variant="outline"
          value={modo}
          onValueChange={(v) => v && setModo(v as Modo)}
          aria-label="Modo de exibição"
        >
          <ToggleGroupItem value="diagrama" aria-label="Diagrama" className="px-3">
            <Workflow aria-hidden /> Diagrama
          </ToggleGroupItem>
          <ToggleGroupItem value="lista" aria-label="Lista" className="px-3">
            <ListTree aria-hidden /> Lista
          </ToggleGroupItem>
        </ToggleGroup>

        <Popover open={buscaAberta} onOpenChange={setBuscaAberta}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="min-w-0 flex-1 justify-start text-grafite-600 sm:max-w-xs" aria-label={rotuloBusca}>
              <Search aria-hidden /> <span className="truncate">{rotuloBusca}…</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[min(22rem,calc(100vw-2rem))] p-0" align="start">
            <Command>
              <CommandInput placeholder="Digite sigla, nome, município ou pessoa…" />
              <CommandList>
                <CommandEmpty>Nada encontrado.</CommandEmpty>
                <CommandGroup heading={nomeConjunto.plural}>
                  {todos.map((n) => (
                    <CommandItem
                      key={n.id}
                      value={`${n.titulo} ${n.subtitulo} ${n.municipio ?? ""} ${n.responsavel?.nome ?? ""}`}
                      onSelect={() => localizar(n.id)}
                    >
                      <span className="font-semibold text-marinho-900">{n.titulo}</span>
                      <span className="truncate text-xs text-grafite-600">{n.subtitulo}</span>
                      <span className="ml-auto shrink-0 text-xs text-grafite-600">Nível {n.nivel}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

        <div className="ml-auto flex flex-wrap gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setRecolhidos(new Set())
              setPedidoAjuste((n) => n + 1)
            }}
          >
            <ChevronsUpDown aria-hidden /> Expandir tudo
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setRecolhidos(new Set(todos.filter((n) => n.nivel >= 2 && filhos.has(n.id)).map((n) => n.id)))
              setPedidoAjuste((n) => n + 1)
            }}
          >
            <ChevronsDownUp aria-hidden /> Recolher tudo
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-sm text-grafite-800" aria-live="polite">
          <strong className="font-semibold">
            {todos.length} {todos.length === 1 ? nomeConjunto.singular : nomeConjunto.plural.toLowerCase()}
          </strong>{" "}
          em {niveis} níveis · {nosVisiveis.length} visíveis
        </p>
        <Legenda />
      </div>

      {modo === "diagrama" ? (
        <Diagrama
          nos={nosVisiveis}
          recolhidos={recolhidos}
          contagemOcultos={contagemOcultos}
          temFilhos={temFilhos}
          destacadoId={destacadoId ?? abertoId}
          pedidoAjuste={pedidoAjuste}
          pedidoCentro={pedidoCentro}
          aoAbrir={abrir}
          aoAlternar={alternar}
          rotulo={`Diagrama: ${todos.length} ${nomeConjunto.plural.toLowerCase()} em ${niveis} níveis. A lista equivalente está no botão Lista.`}
        />
      ) : (
        <ListaArvore
          todos={todos}
          recolhidos={recolhidos}
          aoAlternar={alternar}
          aoAbrir={abrir}
          destacadoId={destacadoId}
          pedidoFoco={pedidoCentro}
          rotulo={`Organograma em lista: ${nomeConjunto.plural.toLowerCase()}`}
        />
      )}

      <p className="px-1 text-xs text-grafite-600">
        {modo === "diagrama"
          ? "Arraste o fundo para mover. Ctrl + roda do mouse ou os botões ajustam o zoom. Tab percorre os nós em ordem hierárquica; Enter abre o detalhe e espaço expande ou recolhe."
          : "A lista mostra as mesmas unidades, níveis e contagens do diagrama."}
      </p>

      <PainelDetalhe no={noAberto} todos={todos} aoFechar={() => setAberto(undefined)} aoAbrir={abrir} />
    </div>
  )
}

export function TelaOrganograma() {
  const { dados, sessao, usuario } = useArmazem()
  const perfil = sessao.perfil
  const mobile = useIsMobile()
  const [modoEscolhido, setModo] = useState<Modo | null>(null)
  const modo: Modo = modoEscolhido ?? (mobile ? "lista" : "diagrama")
  const [aba, setAba] = useState("unidades")

  const processosVisiveis = useMemo(
    () => (veConteudoDeProcesso(perfil) ? dados.processos.filter((p) => podeVerProcesso(perfil, usuario, p)) : null),
    [dados.processos, perfil, usuario],
  )
  const unidades = useMemo(
    () => construirUnidades(dados.unidades, dados.usuarios, processosVisiveis),
    [dados.unidades, dados.usuarios, processosVisiveis],
  )
  const equipe = useMemo(() => construirEquipe(dados.usuarios, processosVisiveis), [dados.usuarios, processosVisiveis])
  const pessoas = equipe.filter((n) => n.tipo === "pessoa").length
  const emAndamento = processosVisiveis?.filter((p) => ESTADOS_EM_ANDAMENTO.includes(p.estado)).length
  const niveis = Math.max(0, ...unidades.map((n) => n.nivel))

  const resumo = [
    { icone: Building2, rotulo: "unidades cadastradas", valor: unidades.length },
    { icone: Layers, rotulo: "níveis hierárquicos", valor: niveis },
    { icone: Users, rotulo: "pessoas na equipe da DPE", valor: pessoas },
    ...(emAndamento !== undefined ? [{ icone: FolderKanban, rotulo: "processos em andamento visíveis", valor: emAndamento }] : []),
  ]

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        faixa
        trilha={[{ rotulo: "Início", href: "/inicio" }, { rotulo: "Organograma" }]}
        titulo={
          <span className="inline-flex items-center gap-2.5">
            <Network className="size-6 text-ouro-500" aria-hidden /> Organograma
          </span>
        }
        descricao="Unidades da PMRO e equipe da DPE, geradas do cadastro de unidades e lotações. Clique num nó para ver responsável, contatos funcionais e processos."
      >
        <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {resumo.map(({ icone: Icone, rotulo, valor }, i) => (
            <li key={rotulo}>
              <Entrada indice={i} className="vidro flex items-center gap-3 rounded-xl px-4 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/10 text-ouro-500">
                  <Icone className="size-4.5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <NumeroAnimado valor={valor} className="block text-2xl leading-7 font-semibold text-white" />
                  <span className="block text-xs text-celeste-200">{rotulo}</span>
                </span>
              </Entrada>
            </li>
          ))}
        </ul>
      </CabecalhoPagina>

      <Tabs value={aba} onValueChange={setAba} className="gap-4">
        <TabsList className="elev-1 h-auto! w-full flex-wrap justify-start gap-1 bg-white p-1 sm:w-fit">
          <TabsTrigger value="unidades" className="h-9 flex-none px-3 text-grafite-600 data-active:bg-marinho-900 data-active:text-white data-[state=active]:bg-marinho-900 data-[state=active]:text-white">
            <Building2 aria-hidden /> Unidades da PMRO
          </TabsTrigger>
          <TabsTrigger value="equipe" className="h-9 flex-none px-3 text-grafite-600 data-active:bg-marinho-900 data-active:text-white data-[state=active]:bg-marinho-900 data-[state=active]:text-white">
            <Users aria-hidden /> Equipe da DPE
          </TabsTrigger>
        </TabsList>
        <TabsContent value="unidades">
          <ReactFlowProvider>
            <VisaoArvore
              todos={unidades}
              modo={modo}
              setModo={setModo}
              nomeConjunto={{ singular: "unidade", plural: "Unidades" }}
              rotuloBusca="Buscar unidade"
            />
          </ReactFlowProvider>
        </TabsContent>
        <TabsContent value="equipe">
          <ReactFlowProvider>
            <VisaoArvore
              todos={equipe}
              modo={modo}
              setModo={setModo}
              nomeConjunto={{ singular: "integrante ou setor", plural: "Integrantes e setores" }}
              rotuloBusca="Buscar pessoa ou setor"
            />
          </ReactFlowProvider>
        </TabsContent>
      </Tabs>
    </div>
  )
}
