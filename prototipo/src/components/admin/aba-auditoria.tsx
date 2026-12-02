"use client"

import { useState } from "react"
import { Download, LockKeyhole, Search, ShieldCheck, ShieldX, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Aviso, Bloco, EstadoVazio } from "@/components/dpe/comuns"
import { formatarDataHora } from "@/lib/dominio/regras"
import { PERFIS, type RegistroAuditoria } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { cn } from "@/lib/utils"
import { baixarCsv } from "./csv"

const POR_PAGINA = 25

export function BadgeResultado({ r }: { r: RegistroAuditoria["resultado"] }) {
  return r === "permitido" ? (
    <span className="inline-flex items-center gap-1 rounded-md bg-verde-100 px-2 py-0.5 text-xs font-semibold text-verde-700">
      <ShieldCheck className="size-3.5" aria-hidden /> Permitido
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-md bg-vermelho-100 px-2 py-0.5 text-xs font-semibold text-vermelho-700">
      <ShieldX className="size-3.5" aria-hidden /> Negado
    </span>
  )
}

export function AbaAuditoria() {
  const { dados, sessao, usuario, registrarAuditoria } = useArmazem()
  const { usuarioPorId } = useConsultas()
  const [busca, setBusca] = useState("")
  const [quem, setQuem] = useState("todos")
  const [acao, setAcao] = useState("todas")
  const [resultado, setResultado] = useState<"todos" | "permitido" | "negado">("todos")
  const [limite, setLimite] = useState(POR_PAGINA)

  const nome = (id: string) => {
    const u = usuarioPorId(id)
    return u ? `${u.posto} ${u.nome}` : "Não identificado (e-mail sem conta)"
  }
  const acoes = [...new Set(dados.auditoria.map((a) => a.acao))].sort()
  const autores = [...new Set(dados.auditoria.map((a) => a.usuarioId))]
  const termo = busca.trim().toLowerCase()
  const filtrados = dados.auditoria
    .filter((a) => {
      if (quem !== "todos" && a.usuarioId !== quem) return false
      if (acao !== "todas" && a.acao !== acao) return false
      if (resultado !== "todos" && a.resultado !== resultado) return false
      if (!termo) return true
      return [a.objeto, a.detalhe, a.acao, nome(a.usuarioId)].some((t) => t.toLowerCase().includes(termo))
    })
    .sort((a, b) => (a.data < b.data ? 1 : -1))
  const negados = filtrados.filter((a) => a.resultado === "negado").length
  const temFiltro = Boolean(termo) || quem !== "todos" || acao !== "todas" || resultado !== "todos"

  const exportar = () => {
    baixarCsv(
      "auditoria.csv",
      ["Data e hora", "Usuário", "Perfis", "Ação", "Objeto", "Detalhe", "Resultado"],
      filtrados.map((a) => [
        formatarDataHora(a.data),
        nome(a.usuarioId),
        usuarioPorId(a.usuarioId)?.perfis.join(", ") ?? "",
        a.acao,
        a.objeto,
        a.detalhe,
        a.resultado,
      ]),
      `${usuario.posto} ${usuario.nome} (${PERFIS[sessao.perfil]})`,
    )
    registrarAuditoria("auditoria.exportar", "Trilha de auditoria", `Exportação CSV de ${filtrados.length} registros${temFiltro ? " com filtros" : ""}`)
    toast.success("Exportação gerada com identificação do emissor e da data")
  }

  return (
    <div className="space-y-5">
      <Aviso tom="info" icone={LockKeyhole} titulo="Registros protegidos (RF-131)">
        Nenhum perfil altera ou exclui eventos de auditoria, inclusive o administrador. Toda negação também gera registro
        (04 T-06). {sessao.perfil === "ADM" ? "O administrador vê eventos de segurança completos e eventos funcionais sem conteúdo de processos (08 VAL-05)." : ""}
      </Aviso>
      <Bloco
        titulo="Trilha de auditoria"
        descricao={`${filtrados.length} registros · ${negados} negados`}
        icone={ShieldCheck}
        acoes={
          <Button variant="outline" size="sm" onClick={exportar} disabled={!filtrados.length}>
            <Download aria-hidden /> Exportar CSV
          </Button>
        }
      >
        <div className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_auto_auto] xl:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="busca-auditoria">Pesquisar</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grafite-600" aria-hidden />
              <Input id="busca-auditoria" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Objeto, detalhe ou ação" className="pl-9" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="filtro-autor">Usuário</Label>
            <Select value={quem} onValueChange={setQuem}>
              <SelectTrigger id="filtro-autor" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os usuários</SelectItem>
                {autores.map((id) => (
                  <SelectItem key={id} value={id}>
                    {nome(id)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="filtro-acao">Ação</Label>
            <Select value={acao} onValueChange={setAcao}>
              <SelectTrigger id="filtro-acao" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas as ações</SelectItem>
                {acoes.map((a) => (
                  <SelectItem key={a} value={a}>
                    {a}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <span className="block text-sm font-medium" id="rotulo-resultado">
              Resultado
            </span>
            <ToggleGroup
              type="single"
              variant="outline"
              value={resultado}
              onValueChange={(v) => v && setResultado(v as typeof resultado)}
              aria-labelledby="rotulo-resultado"
            >
              <ToggleGroupItem value="todos" className="px-3">
                Todos
              </ToggleGroupItem>
              <ToggleGroupItem value="permitido" className="px-3">
                <ShieldCheck aria-hidden /> Permitido
              </ToggleGroupItem>
              <ToggleGroupItem value="negado" className="px-3">
                <ShieldX aria-hidden /> Negado
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          <Button
            variant="ghost"
            className="text-royal-600"
            disabled={!temFiltro}
            onClick={() => {
              setBusca("")
              setQuem("todos")
              setAcao("todas")
              setResultado("todos")
            }}
          >
            <X aria-hidden /> Limpar
          </Button>
        </div>
        <p className="sr-only" aria-live="polite">
          {filtrados.length} registros encontrados
        </p>
        {filtrados.length ? (
          <>
            <div className="overflow-x-auto rounded-lg border border-prata-300">
              <Table className="min-w-[860px]">
                <TableCaption className="sr-only">Registros de auditoria, do mais recente para o mais antigo</TableCaption>
                <TableHeader className="bg-prata-100">
                  <TableRow>
                    <TableHead scope="col">Data e hora</TableHead>
                    <TableHead scope="col">Usuário</TableHead>
                    <TableHead scope="col">Ação</TableHead>
                    <TableHead scope="col">Objeto</TableHead>
                    <TableHead scope="col">Detalhe</TableHead>
                    <TableHead scope="col">Resultado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtrados.slice(0, limite).map((a) => (
                    <TableRow key={a.id} className={cn(a.resultado === "negado" && "bg-vermelho-100/30")}>
                      <TableHead scope="row" className="font-normal whitespace-nowrap text-grafite-800 tabular">
                        {formatarDataHora(a.data)}
                      </TableHead>
                      <TableCell className="text-sm">
                        <span className="block">{nome(a.usuarioId)}</span>
                        <span className="block text-xs text-grafite-600">{usuarioPorId(a.usuarioId)?.perfis.join(" · ")}</span>
                      </TableCell>
                      <TableCell>
                        <code className="rounded bg-prata-100 px-1.5 py-0.5 font-mono text-xs text-marinho-900">{a.acao}</code>
                      </TableCell>
                      <TableCell className="max-w-48 truncate font-mono text-xs" title={a.objeto}>
                        {a.objeto}
                      </TableCell>
                      <TableCell className="max-w-80 text-sm whitespace-normal text-grafite-800">{a.detalhe}</TableCell>
                      <TableCell>
                        <BadgeResultado r={a.resultado} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {filtrados.length > limite ? (
              <div className="mt-3 flex items-center justify-between gap-2 text-sm text-grafite-600">
                <span>
                  Mostrando {limite} de {filtrados.length}
                </span>
                <Button variant="outline" size="sm" onClick={() => setLimite((l) => l + POR_PAGINA)}>
                  Mostrar mais {Math.min(POR_PAGINA, filtrados.length - limite)}
                </Button>
              </div>
            ) : null}
          </>
        ) : (
          <EstadoVazio icone={Search} titulo="Nenhum registro para estes filtros" descricao="Limpe os filtros para ver toda a trilha." />
        )}
      </Bloco>
    </div>
  )
}
