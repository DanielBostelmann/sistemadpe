"use client"

import { useSearchParams } from "next/navigation"
import { useMemo, useState } from "react"
import { AlarmClock, ClipboardPlus, FilterX, MessageSquareReply, OctagonAlert, TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CabecalhoPagina, EstadoVazio } from "@/components/dpe/comuns"
import { CartaoKpi } from "@/components/dpe/kpi"
import { Entrada } from "@/components/dpe/movimento"
import { useArmazem } from "@/lib/estado/armazem"
import { CartaoNc, DialogoNovaNc } from "./painel-nc"
import {
  CRITICIDADES,
  ORDEM_CRITICIDADE,
  ROTULO_FASE_NC,
  contratosVisiveis,
  ehChefia,
  faseNc,
  ncAtiva,
  ncVencida,
  ncsDoServidor,
  type FaseNc,
} from "./modelo"

const TODAS = "todas"

/** Lista de NC com filtros e o ciclo completo (M10, 03 F3.04). */
export function ListaNcs() {
  const { dados, usuario, sessao } = useArmazem()
  const params = useSearchParams()
  const [criticidade, setCriticidade] = useState(params.get("criticidade") ?? TODAS)
  const [situacao, setSituacao] = useState(params.get("situacao") ?? TODAS)
  const [contrato, setContrato] = useState(params.get("contrato") ?? TODAS)
  const [soVencidas, setSoVencidas] = useState(params.get("vencidas") === "1")

  const todas = useMemo(() => ncsDoServidor(dados), [dados])
  const contratosCriacao = useMemo(() => {
    if (ehChefia(sessao.perfil)) return dados.contratos
    if (sessao.perfil === "FIS" || sessao.perfil === "TEC") return dados.contratos.filter((c) => c.fiscalId === usuario.id)
    if (sessao.perfil === "GCT") return contratosVisiveis(dados, usuario, sessao.perfil)
    return []
  }, [dados, usuario, sessao.perfil])

  const filtradas = useMemo(
    () =>
      todas
        .filter((n) => criticidade === TODAS || n.criticidade === criticidade)
        .filter((n) => situacao === TODAS || faseNc(n, dados) === situacao || (situacao === "ativas" && ncAtiva(n)))
        .filter((n) => contrato === TODAS || n.contratoId === contrato)
        .filter((n) => !soVencidas || ncVencida(n))
        .sort((a, b) => {
          const va = ncVencida(a) ? 0 : 1
          const vb = ncVencida(b) ? 0 : 1
          if (va !== vb) return va - vb
          const aa = ncAtiva(a) ? 0 : 1
          const ab = ncAtiva(b) ? 0 : 1
          if (aa !== ab) return aa - ab
          const c = ORDEM_CRITICIDADE[a.criticidade] - ORDEM_CRITICIDADE[b.criticidade]
          if (c !== 0) return c
          return a.prazo < b.prazo ? -1 : 1
        }),
    [todas, criticidade, situacao, contrato, soVencidas, dados],
  )

  const ativas = todas.filter(ncAtiva)
  const vencidas = todas.filter((n) => ncVencida(n))
  const criticas = ativas.filter((n) => n.criticidade === "critica")
  const aguardandoVerificacao = todas.filter((n) => n.situacao === "respondida" || n.situacao === "em_verificacao")
  const filtrosAtivos = criticidade !== TODAS || situacao !== TODAS || contrato !== TODAS || soVencidas
  const fonte = "Não conformidades sincronizadas no servidor (protótipo, dados fictícios)"

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        titulo="Não conformidades"
        descricao="Ciclo de cada NC: abrir, notificar a contratada, resposta, verificação do fiscal e encerramento. A contratada responde, mas não encerra (D41)."
        trilha={[{ rotulo: "Início", href: "/inicio" }, { rotulo: "Não conformidades" }]}
        acoes={
          contratosCriacao.length ? (
            <DialogoNovaNc
              contratos={contratosCriacao}
              gatilho={
                <Button>
                  <ClipboardPlus aria-hidden /> Abrir NC
                </Button>
              }
            />
          ) : (
            <p className="max-w-xs text-sm text-grafite-600">Abrir NC: só fiscal designado, gestor do contrato ou Chefia.</p>
          )
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CartaoKpi
          variante="compacto"
          pergunta="Quantas NC estão abertas?"
          valor={ativas.length}
          icone={TriangleAlert}
          definicao={{ definicao: "NC não encerradas nem canceladas.", formula: "Contagem de NC ativas", fonte }}
        />
        <CartaoKpi
          variante="compacto"
          pergunta="Quantas venceram sem correção?"
          valor={vencidas.length}
          icone={AlarmClock}
          definicao={{ definicao: "Prazo de correção passou e a contratada ainda não respondeu.", formula: "NC ativas com prazo < hoje e sem resposta", fonte }}
        />
        <CartaoKpi
          variante="compacto"
          pergunta="Quantas críticas estão abertas?"
          valor={criticas.length}
          icone={OctagonAlert}
          definicao={{ definicao: "NC ativas com criticidade crítica, escalonadas ao gestor e à Chefia (RF-083).", formula: "NC ativas com criticidade = crítica", fonte }}
        />
        <CartaoKpi
          variante="compacto"
          pergunta="Quantas aguardam verificação?"
          valor={aguardandoVerificacao.length}
          icone={MessageSquareReply}
          definicao={{ definicao: "Respondidas pela contratada ou em verificação pelo fiscal.", formula: "NC respondidas + em verificação", fonte }}
        />
      </div>

      <section aria-label="Filtros" className="elev-1 rounded-xl bg-white p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,1fr))_auto_auto] lg:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="f-crit">Criticidade</Label>
            <Select value={criticidade} onValueChange={setCriticidade}>
              <SelectTrigger id="f-crit" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODAS}>Todas</SelectItem>
                {Object.entries(CRITICIDADES).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="f-sit">Situação</Label>
            <Select value={situacao} onValueChange={setSituacao}>
              <SelectTrigger id="f-sit" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODAS}>Todas</SelectItem>
                <SelectItem value="ativas">Somente ativas</SelectItem>
                {(Object.keys(ROTULO_FASE_NC) as FaseNc[]).map((k) => (
                  <SelectItem key={k} value={k}>
                    {ROTULO_FASE_NC[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="f-ct">Contrato</Label>
            <Select value={contrato} onValueChange={setContrato}>
              <SelectTrigger id="f-ct" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODAS}>Todos</SelectItem>
                {dados.contratos.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.numero} · {c.empresa}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex h-9 items-center gap-2">
            <Checkbox id="f-venc" checked={soVencidas} onCheckedChange={(v) => setSoVencidas(v === true)} />
            <Label htmlFor="f-venc" className="font-normal">
              Somente vencidas
            </Label>
          </div>
          <Button
            variant="ghost"
            disabled={!filtrosAtivos}
            onClick={() => {
              setCriticidade(TODAS)
              setSituacao(TODAS)
              setContrato(TODAS)
              setSoVencidas(false)
            }}
          >
            <FilterX aria-hidden /> Limpar filtros
          </Button>
        </div>
        <p className="mt-3 text-sm text-grafite-600" aria-live="polite">
          {filtradas.length} {filtradas.length === 1 ? "não conformidade" : "não conformidades"} · ordem: vencidas, ativas,
          criticidade e prazo.
        </p>
      </section>

      {filtradas.length === 0 ? (
        <EstadoVazio
          titulo={filtrosAtivos ? "Nenhuma NC para estes filtros" : "Nenhuma não conformidade registrada"}
          descricao={
            filtrosAtivos
              ? "Limpe os filtros para ver todas as NC."
              : "Quando o fiscal registrar uma NC em campo ou no escritório, ela aparece aqui."
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtradas.map((nc, i) => (
            <Entrada key={nc.id} indice={i}>
              <CartaoNc nc={nc} />
            </Entrada>
          ))}
        </div>
      )}
    </div>
  )
}
