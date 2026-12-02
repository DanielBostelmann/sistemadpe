"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useState } from "react"
import { Camera, CircleCheck, ClipboardList, Ellipsis, FileCheck2, Images, Lock, MapPin, Ruler, ShieldAlert, TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { BadgeSincronizacao } from "@/components/dpe/badges"
import { Aviso } from "@/components/dpe/comuns"
import { cn } from "@/lib/utils"
import { podeAcessar } from "@/lib/dominio/navegacao"
import { HOJE, formatarData } from "@/lib/dominio/regras"
import type { Documento, ItemChecklist, NaoConformidade } from "@/lib/dominio/tipos"
import { agoraIso, novoId, useArmazem, useConsultas } from "@/lib/estado/armazem"
import { BadgeCriticidade } from "@/components/contratos/badges-contrato"
import { CRITICIDADES, ehChefia, somarDiasCorridos, type NcCompleta } from "@/components/contratos/modelo"
import { AnuncioCampo, BarraCampo, ContainerCampo, InterruptorConexao } from "./barra-campo"
import { CapturaFoto } from "./captura-foto"
import { GradeFotos } from "./fotos-vistoria"
import { ItemChecklistCampo } from "./item-checklist"
import {
  anotarSvg,
  descreverHoras,
  horasEntre,
  pacotePronto,
  paraDataUrl,
  parametroNumero,
  registrosDaVistoria,
  sha256Hex,
  svgDeDataUrl,
  ultimoEnvio,
  type FotoCampo,
  type ItemCampo,
  type VistoriaCampo,
} from "./modelo-campo"
import { RelatorioVistoria } from "./relatorio-vistoria"
import { useAgora, useCampo } from "./use-campo"

type Aba = "checklist" | "fotos" | "nc" | "mais"

/** /campo/[id] · execução da vistoria no celular (07, telas 8b a 8e). */
export function ExecucaoVistoria() {
  const { id } = useParams<{ id: string }>()
  const { dados, usuario, sessao } = useArmazem()
  const v = dados.vistorias.find((x) => x.id === id) as VistoriaCampo | undefined
  const permitido = v && (ehChefia(sessao.perfil) || v.fiscalId === usuario.id)
  if (!v || !permitido) {
    return (
      <ContainerCampo>
        <div className="rounded-xl bg-white p-6 text-center">
          <ShieldAlert className="mx-auto size-8 text-marinho-700" aria-hidden />
          <p className="mt-2 font-semibold text-marinho-900">Conteúdo não encontrado ou sem acesso para o seu perfil</p>
          <Button asChild variant="outline" className="mt-4 min-h-11">
            <Link href="/campo">Voltar à agenda</Link>
          </Button>
        </div>
      </ContainerCampo>
    )
  }
  return <TelaVistoria key={v.id} vistoria={v} />
}

function TelaVistoria({ vistoria: v }: { vistoria: VistoriaCampo }) {
  const { dados, usuario, sessao, atualizar, registrarAuditoria, registrarEvento } = useArmazem()
  const { processoPorId, contratoPorId, usuarioPorId, rotuloProcesso } = useConsultas()
  const campo = useCampo()
  const agora = useAgora()
  const [aba, setAba] = useState<Aba>("checklist")
  const [observacoes, setObservacoes] = useState(v.observacoes ?? "")
  const [percentual, setPercentual] = useState(String(v.medicaoPreliminar?.percentual ?? ""))
  const [servicos, setServicos] = useState(v.medicaoPreliminar?.servicos ?? "")

  const processo = processoPorId(v.processoId)
  const contrato = contratoPorId(v.contratoId)
  const rotulo = rotuloProcesso(processo)
  const ncs = dados.naoConformidades as NcCompleta[]
  const ncsVistoria = ncs.filter((n) => n.vistoriaId === v.id)
  const registros = registrosDaVistoria(v, ncs)
  const noAparelho = registros.filter((r) => r.situacao === "no_aparelho")
  const env = ultimoEnvio(v)
  const horasSemEnvio = env ? horasEntre(env, agora) : 0
  const limiteDias = parametroNumero(dados.parametros, "campo.offline", 7)
  const limiteGps = parametroNumero(dados.parametros, "campo.gps", 50)
  const bloqueado7 = pacotePronto(v) && horasSemEnvio / 24 > limiteDias
  const concluida = v.situacao === "concluida"
  const fiscalDesignado = v.fiscalId === usuario.id && (sessao.perfil === "FIS" || sessao.perfil === "TEC")
  const podeRegistrar = fiscalDesignado && !concluida && !bloqueado7
  const motivoBloqueio = concluida
    ? "Vistoria concluída: registros aprovados só aceitam adendo (D23)."
    : bloqueado7
      ? `Limite de ${limiteDias} dias sem sincronizar: conecte-se e entre de novo para registrar (D20).`
      : !fiscalDesignado
        ? `Somente o fiscal designado (${usuarioPorId(v.fiscalId)?.nome}) registra nesta vistoria.`
        : undefined
  const semPacoteOffline = campo.offline && !pacotePronto(v) && !concluida

  const respondidos = v.checklist.filter((i) => i.resposta).length
  const fotosPorItem = (itemId: string) => v.fotos.filter((f) => f.itemId === itemId && !f.anotada).length
  const pendenciasConclusao = [
    respondidos < v.checklist.length ? `${v.checklist.length - respondidos} item(ns) do checklist sem resposta` : null,
    v.checklist.some((i) => i.resposta === "nao_se_aplica" && !(i as ItemCampo).justificativa?.trim())
      ? "justificativa de “não se aplica” pendente"
      : null,
    v.checklist.some((i) => i.exigeEvidencia && i.resposta !== "nao_se_aplica" && fotosPorItem(i.id) < 1) ? "foto obrigatória faltando" : null,
    noAparelho.length ? `${noAparelho.length} registro(s) ainda no aparelho: envie antes de gerar o relatório` : null,
    campo.offline ? "sem conexão: gerar o relatório exige conexão para sincronizar" : null,
  ].filter(Boolean) as string[]

  function emCampo(x: VistoriaCampo): VistoriaCampo {
    return x.situacao === "agendada" || x.situacao === "preparada" ? { ...x, situacao: "em_campo" } : x
  }

  function alterarItem(itemId: string, mudar: (i: ItemCampo) => ItemCampo) {
    const sit = campo.situacaoInicial()
    campo.atualizarVistoria(v.id, (x) => ({
      ...emCampo(x),
      checklist: x.checklist.map((i) => (i.id === itemId ? { ...mudar(i), sincronizacao: sit } : i)),
    }))
    campo.confirmarSeOnline([{ tipo: "item", vistoriaId: v.id, id: itemId }])
  }

  function responder(itemId: string, r: NonNullable<ItemChecklist["resposta"]>) {
    alterarItem(itemId, (i) => ({ ...i, resposta: r, respondidoEm: agoraIso(), justificativa: r === "nao_se_aplica" ? i.justificativa : undefined }))
  }

  function salvarFotos(fotos: FotoCampo[]) {
    campo.atualizarVistoria(v.id, (x) => ({ ...emCampo(x), fotos: [...x.fotos, ...fotos] }))
    campo.confirmarSeOnline(fotos.map((f) => ({ tipo: "foto" as const, vistoriaId: v.id, id: f.id })))
    registrarAuditoria(
      "campo.foto",
      rotulo,
      `${fotos.length} foto(s) · hash ${fotos[0].hash.slice(0, 12)}…${fotos[0].excecao ? " · com exceção" : ""}${fotos.some((f) => f.anotada) ? " · cópia anotada" : ""}`,
    )
  }

  async function anotarExistente(f: FotoCampo) {
    const svg = svgDeDataUrl(f.imagem)
    if (!svg) {
      campo.setAnuncio("A imagem original está no servidor. Conecte-se para anotar.")
      return
    }
    const anotado = anotarSvg(svg)
    const { hash, bytes } = await sha256Hex(anotado).catch(() => ({ hash: "indisponivel", bytes: anotado.length }))
    salvarFotos([
      {
        ...f,
        id: novoId("f"),
        legenda: `${f.legenda} (cópia anotada)`,
        hash,
        bytes,
        imagem: paraDataUrl(anotado),
        derivadaDe: f.id,
        anotada: true,
        sincronizacao: campo.situacaoInicial(),
      },
    ])
  }

  function abrirNc(item: ItemCampo, d: { criticidade: NaoConformidade["criticidade"]; prazo: string; descricao: string }) {
    const nc: NcCompleta = {
      id: novoId("nc"),
      processoId: v.processoId,
      contratoId: v.contratoId,
      titulo: `Não conforme: ${item.texto}`,
      descricao: d.descricao,
      criticidade: d.criticidade,
      situacao: "aberta",
      prazo: d.prazo,
      abertaPor: usuario.id,
      abertaEm: HOJE,
      evidencia: "Foto do item no relatório de fiscalização",
      origem: `Fiscalização em campo · ${v.titulo}`,
      vistoriaId: v.id,
      itemId: item.id,
      sincronizacao: campo.situacaoInicial(),
      ciclos: [{ data: agoraIso(), autorId: usuario.id, acao: "aberta", detalhe: `Registrada em campo · criticidade ${CRITICIDADES[d.criticidade]}` }],
    }
    atualizar((x) => ({ ...x, naoConformidades: [nc, ...x.naoConformidades] }))
    campo.confirmarSeOnline([{ tipo: "nc", vistoriaId: v.id, id: nc.id }])
    registrarAuditoria("nc.abrir", rotulo, `${nc.titulo} · ${CRITICIDADES[d.criticidade]} · registrada em campo`)
    registrarEvento(v.processoId, { tipo: "campo", titulo: "Não conformidade registrada em campo", detalhe: nc.titulo, destaque: d.criticidade === "critica" })
  }

  function salvarObservacoes() {
    campo.atualizarVistoria(v.id, (x) => ({ ...emCampo(x), observacoes: observacoes.trim(), observacoesSinc: campo.situacaoInicial() }))
    campo.confirmarSeOnline([{ tipo: "observacao", vistoriaId: v.id, id: v.id }])
    registrarAuditoria("campo.observacao", rotulo, `Observações gerais da vistoria ${v.titulo}`)
  }

  function salvarMedicao() {
    const p = Math.max(0, Math.min(100, Number(percentual.replace(",", "."))))
    campo.atualizarVistoria(v.id, (x) => ({
      ...emCampo(x),
      medicaoPreliminar: { percentual: p, servicos: servicos.trim(), registradaEm: agoraIso(), sincronizacao: campo.situacaoInicial() },
    }))
    campo.confirmarSeOnline([{ tipo: "medicao", vistoriaId: v.id, id: v.id }])
    registrarAuditoria("campo.medicao_preliminar", rotulo, `${p}% físico estimado em campo (apoio, não substitui F3.05)`)
  }

  function concluir() {
    const nomeRel = `REL-FISC_${processo?.numero ?? rotulo}_${HOJE}.pdf`
    const doc: Documento = {
      id: novoId("d"),
      processoId: v.processoId,
      tipo: "Relatório de fiscalização",
      nomePadrao: nomeRel,
      nomeOriginal: nomeRel,
      versao: 1,
      situacao: "vigente",
      verificacao: "liberado",
      tamanhoMb: Math.round((1.2 + v.fotos.length * 0.4) * 10) / 10,
      autorId: usuario.id,
      data: HOJE,
      nivel: 1,
    }
    atualizar((d) => ({
      ...d,
      vistorias: d.vistorias.map((x) => (x.id === v.id ? ({ ...x, situacao: "concluida", concluidaEm: agoraIso() } as VistoriaCampo) : x)),
      documentos: [doc, ...d.documentos],
      contratos: contrato
        ? d.contratos.map((c) => (c.id === contrato.id ? { ...c, proximaFiscalizacao: somarDiasCorridos(HOJE, c.periodicidadeFiscalizacaoDias) } : c))
        : d.contratos,
    }))
    const excecoes = v.fotos.filter((f) => f.excecao).length
    const detalhe = `${respondidos} itens · ${v.fotos.length} foto(s) (${excecoes} com exceção) · ${ncsVistoria.length} NC`
    registrarEvento(v.processoId, { tipo: "campo", titulo: "Fiscalização concluída · relatório gerado", detalhe: `${v.titulo} · ${detalhe}` })
    registrarAuditoria("vistoria.concluir", rotulo, `${v.titulo} · ${detalhe}`)
    campo.setAnuncio("Vistoria concluída. Relatório anexado ao processo.")
  }

  const obsJaEnviada = Boolean(v.observacoes) && (v.observacoesSinc ?? "enviado") === "enviado"
  const medJaEnviada = Boolean(v.medicaoPreliminar) && v.medicaoPreliminar?.sincronizacao === "enviado"
  const editarObs = podeRegistrar && !(campo.offline && obsJaEnviada)
  const editarMed = podeRegistrar && !(campo.offline && medJaEnviada)
  const notaD34 = (
    <p className="flex items-start gap-2 rounded-lg bg-prata-100 px-3 py-2 text-sm text-grafite-800">
      <Lock className="mt-0.5 size-4 shrink-0 text-grafite-600" aria-hidden />
      Já enviado. Editar sem conexão fica para a Fase 2 (D34); conecte-se para alterar.
    </p>
  )

  const abas: { id: Aba; rotulo: string; icone: typeof ClipboardList; contagem?: number }[] = [
    { id: "checklist", rotulo: "Checklist", icone: ClipboardList, contagem: respondidos },
    { id: "fotos", rotulo: "Fotos", icone: Images, contagem: v.fotos.length },
    { id: "nc", rotulo: "NC", icone: TriangleAlert, contagem: ncsVistoria.length },
    { id: "mais", rotulo: "Mais", icone: Ellipsis },
  ]

  return (
    <ContainerCampo>
      <BarraCampo titulo={`Vistoria · ${rotulo}`} subtitulo={v.titulo} voltar={{ href: "/campo", rotulo: "Voltar à agenda de vistorias" }} offline={campo.offline}>
        <div className="mt-3 flex min-h-11 items-center justify-between gap-2 rounded-lg bg-marinho-800 px-3 py-2 text-sm">
          <span className="text-white">
            <strong className="tabular">{noAparelho.length}</strong> no aparelho
            {env ? <span className="text-celeste-200"> · sem envio há {descreverHoras(horasSemEnvio)}</span> : null}
          </span>
          {!campo.offline && noAparelho.length ? (
            <Button size="sm" className="min-h-9 bg-white text-marinho-900 hover:bg-prata-100" disabled={Boolean(campo.envio)} onClick={() => campo.enviarPendentes([v.id])}>
              Enviar agora
            </Button>
          ) : null}
        </div>
        <div className="mt-2">
          <InterruptorConexao offline={campo.offline} onAlternar={(x) => campo.alternarConexao(x, [v.id])} />
        </div>
      </BarraCampo>

      <div className="space-y-4 bg-white p-4 pb-6">
        <AnuncioCampo texto={campo.anuncio} />
        {campo.envio ? (
          <div className="space-y-1">
            <p className="text-sm text-grafite-800 tabular">
              Enviando {Math.min(campo.envio.feitos + 1, campo.envio.total)} de {campo.envio.total}
            </p>
            <Progress value={(campo.envio.feitos / campo.envio.total) * 100} aria-label="Envio dos registros" className="h-3 bg-prata-100 ring-1 ring-prata-300" />
          </div>
        ) : null}

        {bloqueado7 ? (
          <Aviso tom="erro" titulo="Conecte-se e entre novamente para continuar">
            Seus registros estão guardados e não serão apagados. Novos registros ficam desabilitados até a nova autenticação (D20).
          </Aviso>
        ) : noAparelho.length && horasSemEnvio > 24 ? (
          <Aviso tom="alerta" titulo={`${noAparelho.length} registro${noAparelho.length === 1 ? "" : "s"} sem enviar há mais de 24 h`}>
            Conecte-se para enviar (D20).
          </Aviso>
        ) : null}
        {semPacoteOffline ? (
          <Aviso tom="alerta" titulo="Vistoria não baixada para uso offline">
            Sem conexão, só é possível registrar em vistorias preparadas. Volte à agenda e prepare com internet.
          </Aviso>
        ) : null}
        {motivoBloqueio && !bloqueado7 ? (
          <Aviso tom="info" titulo={concluida ? "Vistoria concluída" : "Somente leitura"}>
            {motivoBloqueio}
          </Aviso>
        ) : null}

        <section aria-label="Dados da vistoria" className="rounded-xl border border-prata-300 p-3 text-sm">
          <p className="flex items-start gap-1.5 text-grafite-800">
            <MapPin className="mt-0.5 size-4 shrink-0 text-marinho-700" aria-hidden /> {v.endereco}
          </p>
          <p className="mt-1 text-grafite-600">
            {formatarData(v.data)} · fiscal {usuarioPorId(v.fiscalId)?.nome}
            {contrato ? ` · ${contrato.numero} · ${contrato.empresa}` : ""}
          </p>
        </section>

        {aba === "checklist" ? (
          <section aria-labelledby="titulo-checklist" className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <h2 id="titulo-checklist" className="text-lg font-semibold text-marinho-900">
                  Checklist de fiscalização
                </h2>
                <span className="text-sm font-semibold tabular">
                  {respondidos} de {v.checklist.length}
                </span>
              </div>
              <Progress
                value={(respondidos / Math.max(1, v.checklist.length)) * 100}
                aria-label="Progresso do checklist"
                aria-valuetext={`${respondidos} de ${v.checklist.length} itens`}
                className={cn("h-3 bg-prata-100 ring-1 ring-prata-300", respondidos === v.checklist.length && "[&_[data-slot=progress-indicator]]:bg-verde-700")}
              />
              <p className="text-xs text-grafite-600">O preenchimento parcial fica salvo no aparelho e reaparece ao abrir de novo.</p>
            </div>
            <ol className="space-y-3">
              {(v.checklist as ItemCampo[]).map((item, k) => (
                <ItemChecklistCampo
                  key={item.id}
                  item={item}
                  indice={k}
                  fotosDoItem={fotosPorItem(item.id)}
                  nc={ncsVistoria.find((n) => n.itemId === item.id)}
                  podeRegistrar={podeRegistrar && !semPacoteOffline}
                  motivoBloqueio={motivoBloqueio}
                  offline={campo.offline}
                  onResponder={(r) => responder(item.id, r)}
                  onJustificar={(t) => alterarItem(item.id, (i) => ({ ...i, justificativa: t }))}
                  onObservar={(t) => alterarItem(item.id, (i) => ({ ...i, observacao: t }))}
                  onAbrirNc={(d) => abrirNc(item, d)}
                  botaoFoto={
                    <CapturaFoto
                      vistoria={v}
                      itemId={item.id}
                      itemTexto={item.texto}
                      limiteGps={limiteGps}
                      situacaoInicial={campo.situacaoInicial}
                      onSalvar={salvarFotos}
                      gatilho={
                        <Button variant="outline" className="min-h-11" disabled={!podeRegistrar || semPacoteOffline}>
                          <Camera aria-hidden /> Foto{fotosPorItem(item.id) ? ` (${fotosPorItem(item.id)})` : ""}
                        </Button>
                      }
                    />
                  }
                />
              ))}
            </ol>
          </section>
        ) : null}

        {aba === "fotos" ? (
          <section aria-labelledby="titulo-fotos" className="space-y-3">
            <h2 id="titulo-fotos" className="text-lg font-semibold text-marinho-900">
              Fotos ({v.fotos.length})
            </h2>
            <GradeFotos fotos={v.fotos} podeAnotar={podeRegistrar && !semPacoteOffline} onAnotar={anotarExistente} />
          </section>
        ) : null}

        {aba === "nc" ? (
          <section aria-labelledby="titulo-nc" className="space-y-3">
            <h2 id="titulo-nc" className="text-lg font-semibold text-marinho-900">
              Não conformidades da vistoria ({ncsVistoria.length})
            </h2>
            <p className="text-sm text-grafite-600">Para abrir uma NC, marque o item do checklist como “Não conforme”.</p>
            {ncsVistoria.length === 0 ? (
              <div className="rounded-xl border border-dashed border-prata-300 p-6 text-center text-sm text-grafite-600">Nenhuma NC registrada nesta vistoria.</div>
            ) : (
              <ul className="space-y-3">
                {ncsVistoria.map((n) => (
                  <li key={n.id} className="elev-1 rounded-xl bg-white p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <BadgeCriticidade criticidade={n.criticidade} />
                      <BadgeSincronizacao situacao={n.sincronizacao ?? "enviado"} />
                    </div>
                    <p className="mt-1 font-semibold text-grafite-800">{n.titulo}</p>
                    <p className="text-sm text-grafite-600">{n.descricao}</p>
                    <p className="text-sm text-grafite-800">Prazo de correção: {formatarData(n.prazo)}</p>
                  </li>
                ))}
              </ul>
            )}
            {ncsVistoria.some((n) => (n.sincronizacao ?? "enviado") === "enviado") && podeAcessar(sessao.perfil, "/nao-conformidades") ? (
              <Link href="/nao-conformidades" className="inline-flex min-h-11 items-center text-sm font-semibold text-royal-600 underline-offset-4 hover:underline">
                Notificar a contratada na lista de NC ›
              </Link>
            ) : null}
          </section>
        ) : null}

        {aba === "mais" ? (
          <div className="space-y-5">
            <section aria-labelledby="titulo-obs" className="space-y-2 rounded-xl border border-prata-300 p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 id="titulo-obs" className="font-semibold text-marinho-900">
                  Observações gerais
                </h2>
                {v.observacoes ? <BadgeSincronizacao situacao={v.observacoesSinc ?? "enviado"} /> : null}
              </div>
              <Label htmlFor="obs-gerais" className="sr-only">
                Observações gerais
              </Label>
              <Textarea
                id="obs-gerais"
                value={observacoes}
                disabled={!editarObs}
                onChange={(e) => setObservacoes(e.target.value)}
                className="min-h-24 text-base"
                placeholder="Participantes, condições do tempo, andamento em relação ao cronograma…"
              />
              {podeRegistrar && !editarObs ? notaD34 : null}
              <Button className="min-h-11 w-full" variant="outline" disabled={!editarObs || observacoes.trim() === (v.observacoes ?? "")} onClick={salvarObservacoes}>
                Salvar observações
              </Button>
            </section>

            <section aria-labelledby="titulo-med" className="space-y-2 rounded-xl border border-prata-300 p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 id="titulo-med" className="flex items-center gap-1.5 font-semibold text-marinho-900">
                  <Ruler className="size-4 text-marinho-700" aria-hidden /> Medição preliminar
                </h2>
                {v.medicaoPreliminar ? <BadgeSincronizacao situacao={v.medicaoPreliminar.sincronizacao} /> : null}
              </div>
              <p className="text-xs text-grafite-600">Apoio de campo. Não substitui a medição do contrato (F3.05, RF-076).</p>
              <div className="grid grid-cols-[7rem_1fr] gap-2">
                <div className="space-y-1">
                  <Label htmlFor="med-pct">% físico</Label>
                  <Input id="med-pct" inputMode="decimal" className="h-11 text-base tabular" value={percentual} disabled={!editarMed} onChange={(e) => setPercentual(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="med-serv">Serviços observados</Label>
                  <Input id="med-serv" className="h-11 text-base" value={servicos} disabled={!editarMed} onChange={(e) => setServicos(e.target.value)} />
                </div>
              </div>
              {podeRegistrar && !editarMed ? notaD34 : null}
              <Button
                className="min-h-11 w-full"
                variant="outline"
                disabled={!editarMed || !(Number(percentual.replace(",", ".")) >= 0) || percentual.trim() === "" || servicos.trim().length < 3}
                onClick={salvarMedicao}
              >
                Salvar medição preliminar
              </Button>
            </section>

            <section aria-labelledby="titulo-concluir" className="space-y-3 rounded-xl border border-prata-300 p-4">
              <h2 id="titulo-concluir" className="flex items-center gap-1.5 font-semibold text-marinho-900">
                <FileCheck2 className="size-4 text-marinho-700" aria-hidden /> {concluida ? "Relatório de fiscalização" : "Concluir vistoria"}
              </h2>
              {!concluida && pendenciasConclusao.length ? (
                <ul className="space-y-1 text-sm text-grafite-800" aria-label="O que falta para concluir">
                  {pendenciasConclusao.map((p) => (
                    <li key={p} className="flex items-start gap-1.5">
                      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-ouro-700" aria-hidden /> {p}
                    </li>
                  ))}
                </ul>
              ) : !concluida ? (
                <p className="flex items-center gap-1.5 text-sm font-semibold text-verde-700">
                  <CircleCheck className="size-4" aria-hidden /> Tudo pronto para gerar o relatório.
                </p>
              ) : null}
              {!concluida && noAparelho.length && !campo.offline ? (
                <Button variant="outline" className="min-h-11 w-full" disabled={Boolean(campo.envio)} onClick={() => campo.enviarPendentes([v.id])}>
                  Enviar {noAparelho.length} registro(s) pendente(s)
                </Button>
              ) : null}
              <RelatorioVistoria
                vistoria={v}
                ncs={ncsVistoria}
                concluida={concluida}
                onConcluir={fiscalDesignado && !concluida && pendenciasConclusao.length === 0 ? concluir : undefined}
                gatilho={
                  <Button className="min-h-11 w-full" disabled={!concluida && (!fiscalDesignado || pendenciasConclusao.length > 0)}>
                    <FileCheck2 aria-hidden /> {concluida ? "Ver relatório" : "Concluir e gerar relatório"}
                  </Button>
                }
              />
              {!concluida && !fiscalDesignado ? <p className="text-xs text-grafite-600">Somente o fiscal designado conclui a vistoria.</p> : null}
            </section>
          </div>
        ) : null}
      </div>

      <nav aria-label="Seções da vistoria" className="sticky bottom-0 z-20 rounded-b-xl border-t border-prata-300 bg-white px-2 pt-1 pb-2">
        <div className="grid grid-cols-5 items-end gap-1">
          {abas.slice(0, 2).map((a) => (
            <BotaoAba key={a.id} ativo={aba === a.id} onClick={() => setAba(a.id)} rotulo={a.rotulo} icone={a.icone} contagem={a.contagem} />
          ))}
          <div className="flex justify-center">
            <CapturaFoto
              vistoria={v}
              limiteGps={limiteGps}
              situacaoInicial={campo.situacaoInicial}
              onSalvar={(f) => {
                salvarFotos(f)
                setAba("fotos")
              }}
              gatilho={
                <button
                  type="button"
                  disabled={!podeRegistrar || semPacoteOffline}
                  className="-mt-6 grid size-[72px] place-items-center rounded-full bg-royal-600 text-white ring-4 ring-white disabled:bg-prata-500"
                  aria-label="Abrir câmera para capturar foto"
                >
                  <Camera className="size-7" aria-hidden />
                </button>
              }
            />
          </div>
          {abas.slice(2).map((a) => (
            <BotaoAba key={a.id} ativo={aba === a.id} onClick={() => setAba(a.id)} rotulo={a.rotulo} icone={a.icone} contagem={a.contagem} />
          ))}
        </div>
      </nav>
    </ContainerCampo>
  )
}

function BotaoAba({
  ativo,
  onClick,
  rotulo,
  icone: Icone,
  contagem,
}: {
  ativo: boolean
  onClick: () => void
  rotulo: string
  icone: typeof ClipboardList
  contagem?: number
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={cn(
        "flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-semibold",
        ativo ? "bg-celeste-200 text-marinho-900" : "text-grafite-600 hover:bg-prata-100",
      )}
    >
      <Icone className="size-5" aria-hidden />
      <span>
        {rotulo}
        {contagem !== undefined ? <span className="tabular"> {contagem}</span> : null}
      </span>
    </button>
  )
}
