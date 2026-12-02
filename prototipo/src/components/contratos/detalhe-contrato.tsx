"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useMemo } from "react"
import {
  CalendarClock,
  Camera,
  ClipboardCheck,
  ClipboardPlus,
  FileSignature,
  HardHat,
  MapPin,
  ShieldAlert,
  TriangleAlert,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Aviso, Bloco, CabecalhoPagina, EstadoVazio, NomeUsuario } from "@/components/dpe/comuns"
import { BadgeSincronizacao } from "@/components/dpe/badges"
import { podeAcessar } from "@/lib/dominio/navegacao"
import { formatarData, formatarMoeda } from "@/lib/dominio/regras"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { AbaMedicoes } from "./aba-medicoes"
import { CartaoNc, DialogoNovaNc } from "./painel-nc"
import { BarraFisico, DadosContrato, LinhaPrazos, SeloFase3, SeloVigencia } from "./partes-contrato"
import { SITUACAO_CONTRATO, contratosVisiveis, ehChefia, ncAtiva, ncsDoServidor, ncVencida } from "./modelo"

const SITUACAO_VISTORIA = {
  agendada: "Agendada",
  preparada: "Preparada para uso offline",
  em_campo: "Em campo",
  concluida: "Concluída · relatório gerado",
} as const

/** Detalhe do contrato (contrato mínimo D24, prazos 12.2, medições D25, NC e fiscalizações). */
export function DetalheContrato() {
  const { id } = useParams<{ id: string }>()
  const { dados, usuario, sessao } = useArmazem()
  const { usuarioPorId, processoPorId, rotuloProcesso } = useConsultas()
  const visiveis = useMemo(() => contratosVisiveis(dados, usuario, sessao.perfil), [dados, usuario, sessao.perfil])
  const contrato = visiveis.find((c) => c.id === id)

  if (!contrato) {
    return (
      <EstadoVazio
        icone={ShieldAlert}
        titulo="Conteúdo não encontrado ou sem acesso para o seu perfil"
        descricao="Você vê os contratos em que está designado. Volte para a lista de contratos."
        acao={
          <Button asChild variant="outline">
            <Link href="/contratos">Ver meus contratos</Link>
          </Button>
        }
      />
    )
  }

  const processo = processoPorId(contrato.processoId)
  const medicoes = dados.medicoes.filter((m) => m.contratoId === contrato.id)
  const ncs = ncsDoServidor(dados).filter((n) => n.contratoId === contrato.id)
  const ncsAtivas = ncs.filter(ncAtiva)
  const vistorias = dados.vistorias.filter((v) => v.contratoId === contrato.id).sort((a, b) => (a.data < b.data ? 1 : -1))
  const podeAbrirNc =
    ehChefia(sessao.perfil) ||
    ((sessao.perfil === "FIS" || sessao.perfil === "TEC") && contrato.fiscalId === usuario.id) ||
    (sessao.perfil === "GCT" && contrato.gestorId === usuario.id)
  const verCampo = podeAcessar(sessao.perfil, "/campo")
  const semDesignacao = !usuarioPorId(contrato.fiscalId) || !usuarioPorId(contrato.gestorId)

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        faixa
        trilha={[{ rotulo: "Contratos e obras", href: "/contratos" }, { rotulo: contrato.numero }]}
        titulo={
          <span className="flex flex-wrap items-center gap-3">
            {contrato.numero}
            <span className="inline-flex items-center gap-1 rounded-full bg-verde-100 px-2.5 py-0.5 text-xs font-semibold text-verde-700">
              <HardHat className="size-3.5" aria-hidden /> {SITUACAO_CONTRATO[contrato.situacao]}
            </span>
          </span>
        }
        descricao={`${contrato.empresa} · ${contrato.objeto}`}
      >
        <div className="mt-5 grid gap-4 md:grid-cols-4">
          <div className="vidro rounded-xl p-4">
            <p className="text-xs text-celeste-200">Valor do contrato</p>
            <p className="text-xl font-semibold text-white tabular">{formatarMoeda(contrato.valor)}</p>
          </div>
          <div className="vidro rounded-xl p-4">
            <p className="text-xs text-celeste-200">Vigência</p>
            <p className="font-semibold text-white tabular">até {formatarData(contrato.vigenciaFim)}</p>
            <div className="mt-1">
              <SeloVigencia contrato={contrato} />
            </div>
          </div>
          <div className="vidro rounded-xl p-4 md:col-span-2">
            <p className="text-xs text-celeste-200">Percentual físico executado</p>
            <p className="text-xl font-semibold text-white tabular">{contrato.percentualFisico}%</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15" aria-hidden>
              <div className="h-full rounded-full bg-ouro-500" style={{ width: `${contrato.percentualFisico}%` }} />
            </div>
            <p className="mt-1 text-xs text-prata-300">Processo {rotuloProcesso(processo)} · F3 Fiscalização de obra</p>
          </div>
        </div>
      </CabecalhoPagina>

      {semDesignacao ? (
        <Aviso tom="erro" titulo="Contrato sem fiscal ou gestor válido">
          Os atos reservados a esses papéis ficam bloqueados até a designação (aceite de M12).
        </Aviso>
      ) : null}

      <Tabs defaultValue="geral" className="gap-4">
        <TabsList className="h-auto flex-wrap justify-start">
          <TabsTrigger value="geral">Visão geral</TabsTrigger>
          <TabsTrigger value="medicoes">Medições ({medicoes.length})</TabsTrigger>
          <TabsTrigger value="ncs">Não conformidades ({ncsAtivas.length} abertas)</TabsTrigger>
          <TabsTrigger value="fiscalizacoes">Fiscalizações ({vistorias.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="geral" className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="space-y-6">
            <Bloco titulo="Contrato mínimo" descricao="Campos do cadastro mínimo do MVP (D24)" icone={FileSignature}>
              <DadosContrato contrato={contrato} />
              <div className="mt-5">
                <BarraFisico valor={contrato.percentualFisico} />
              </div>
              <div className="mt-5 flex flex-wrap gap-2 border-t border-prata-100 pt-4 text-sm text-grafite-600">
                <span className="mr-1">Fora do MVP:</span>
                <SeloFase3>Saldo e fonte de recurso · Fase 3</SeloFase3>
                <SeloFase3>Aditivos e reajustes · Fase 3</SeloFase3>
                <SeloFase3>Garantias e apólices · Fase 3</SeloFase3>
              </div>
            </Bloco>
            <Bloco titulo="Designações" descricao="Registradas com base no ato formal (RF-092)" icone={Users}>
              <ul className="grid gap-4 sm:grid-cols-2">
                <li className="rounded-lg border border-prata-300 p-3">
                  <p className="mb-2 text-xs font-semibold tracking-wide text-grafite-600 uppercase">Fiscal do contrato</p>
                  <NomeUsuario usuario={usuarioPorId(contrato.fiscalId)} mostrarFuncao />
                  <p className="mt-2 text-xs text-grafite-600">Registra, confere e atesta as medições; verifica e encerra NC.</p>
                </li>
                <li className="rounded-lg border border-prata-300 p-3">
                  <p className="mb-2 text-xs font-semibold tracking-wide text-grafite-600 uppercase">Gestor do contrato</p>
                  <NomeUsuario usuario={usuarioPorId(contrato.gestorId)} mostrarFuncao />
                  <p className="mt-2 text-xs text-grafite-600">Aprova ou devolve medições e registra o pagamento.</p>
                </li>
              </ul>
              {contrato.fiscalId === contrato.gestorId ? (
                <p className="mt-3 rounded-lg bg-ouro-100 px-3 py-2 text-sm text-grafite-800">
                  A mesma pessoa é fiscal e gestor: a aprovação das medições passa à Chefia/Subchefia (D25, item 5).
                </p>
              ) : null}
            </Bloco>
          </div>
          <Bloco titulo="Linha de prazos" descricao="Alertas de vigência, fiscalização, medição e pagamento (D24)" icone={CalendarClock}>
            <LinhaPrazos contrato={contrato} medicoes={medicoes} />
          </Bloco>
        </TabsContent>

        <TabsContent value="medicoes">
          <AbaMedicoes contrato={contrato} />
        </TabsContent>

        <TabsContent value="ncs" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-grafite-600">
              {ncsAtivas.length} aberta(s) · {ncs.filter((n) => ncVencida(n)).length} vencida(s) · {ncs.length} no total.{" "}
              <Link href={`/nao-conformidades?contrato=${contrato.id}`} className="font-semibold text-royal-600 underline-offset-4 hover:underline">
                Abrir na lista de NC
              </Link>
            </p>
            {podeAbrirNc ? (
              <DialogoNovaNc
                contratos={[contrato]}
                contratoFixo={contrato}
                gatilho={
                  <Button>
                    <ClipboardPlus aria-hidden /> Abrir NC
                  </Button>
                }
              />
            ) : null}
          </div>
          {ncs.length === 0 ? (
            <EstadoVazio icone={TriangleAlert} titulo="Nenhuma não conformidade neste contrato" />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {ncs.map((nc) => (
                <CartaoNc key={nc.id} nc={nc} mostrarContrato={false} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="fiscalizacoes" className="space-y-4">
          <p className="text-sm text-grafite-600">
            Fiscalização a cada {contrato.periodicidadeFiscalizacaoDias} dias. Próxima prevista para {formatarData(contrato.proximaFiscalizacao)}.
          </p>
          {vistorias.length === 0 ? (
            <EstadoVazio icone={ClipboardCheck} titulo="Nenhuma fiscalização registrada" />
          ) : (
            <ul className="grid gap-4 lg:grid-cols-2">
              {vistorias.map((v) => {
                const respondidos = v.checklist.filter((i) => i.resposta).length
                const naoConformes = v.checklist.filter((i) => i.resposta === "nao_conforme").length
                const pendentes = v.fotos.filter((f) => f.sincronizacao !== "enviado").length
                return (
                  <li key={v.id} className="elev-1 rounded-xl bg-white p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm text-grafite-600 tabular">{formatarData(v.data)}</p>
                        <h3 className="font-semibold text-marinho-900">{v.titulo}</h3>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-prata-100 px-2.5 py-0.5 text-xs font-semibold text-grafite-800 ring-1 ring-grafite-600">
                        <ClipboardCheck className="size-3.5" aria-hidden /> {SITUACAO_VISTORIA[v.situacao]}
                      </span>
                    </div>
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-grafite-800">
                      <MapPin className="size-4 text-marinho-700" aria-hidden /> {v.endereco}
                    </p>
                    <p className="mt-1 text-sm text-grafite-600">
                      Fiscal: {usuarioPorId(v.fiscalId)?.nome} · checklist {respondidos} de {v.checklist.length} · {naoConformes} não conforme(s)
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-prata-100 pt-3">
                      <span className="inline-flex items-center gap-2 text-sm text-grafite-800">
                        <Camera className="size-4 text-marinho-700" aria-hidden /> {v.fotos.length} foto(s)
                        {v.fotos.length ? <BadgeSincronizacao situacao={pendentes ? "no_aparelho" : "enviado"} /> : null}
                      </span>
                      {verCampo ? (
                        <Link href={`/campo/${v.id}`} className="text-sm font-semibold text-royal-600 underline-offset-4 hover:underline">
                          Abrir no campo<span className="sr-only">: {v.titulo}</span> ›
                        </Link>
                      ) : (
                        <span className="text-xs text-grafite-600">Relatório disponível no processo</span>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
