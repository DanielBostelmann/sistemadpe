"use client"

import { useMemo, useState, type ReactNode } from "react"
import {
  ArrowRightCircle,
  CircleCheck,
  CirclePause,
  CirclePlay,
  CircleSlash,
  Ellipsis,
  FileArchive,
  Hourglass,
  KeyRound,
  OctagonPause,
  Repeat,
  UserCog,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { Aviso } from "@/components/dpe/comuns"
import { DialogoMotivo } from "@/components/dpe/dialogo-motivo"
import { useIsMobile } from "@/hooks/use-mobile"
import { nomeFase } from "@/lib/dados/fluxos"
import { HOJE } from "@/lib/dominio/regras"
import { ESTADOS, NIVEIS_ACESSO, type Estado, type NivelAcesso, type Processo } from "@/lib/dominio/tipos"
import { useArmazem } from "@/lib/estado/armazem"
import { BotaoAcao, BadgeAssinatura } from "../comuns"
import {
  MOTIVO_CHEFIA,
  baixarArquivo,
  faseTemSaidaCritica,
  formatarTamanho,
  niveisPermitidos,
  nomeExibido,
  permissoesProcesso,
  podeConcluirTarefa,
  tecnicosDpe,
  type Permissao,
} from "../regras"
import { useAcoesProcesso } from "../use-acoes"
import { useOperacoes } from "./operacoes"

type Permissoes = ReturnType<typeof permissoesProcesso>

// ---------------------------------------------------------------- Concluir fase (transição, com alçada D09)

export function DialogoConcluirFase({ processo, aberto, onOpenChange }: { processo: Processo; aberto: boolean; onOpenChange: (v: boolean) => void }) {
  const ops = useOperacoes(processo)
  const { sessao } = useArmazem()
  const [comentario, setComentario] = useState("")
  const [excecao, setExcecao] = useState(false)
  const critica = faseTemSaidaCritica(processo)
  const abertas = processo.tarefas.filter((t) => t.faseCodigo === processo.faseAtual && t.situacao !== "concluida")
  const idx = processo.fases.findIndex((f) => f.codigo === processo.faseAtual)
  const proxima = processo.fases.find((f, i) => i > idx && f.situacao === "nao_iniciada")
  const chefia = sessao.perfil === "CHE" || sessao.perfil === "SUB"
  const bloqueadoPorTarefa = abertas.length > 0 && !(chefia && excecao)
  const valido = !bloqueadoPorTarefa && (!critica || comentario.trim().length >= 5)

  return (
    <Dialog
      open={aberto}
      onOpenChange={(v) => {
        onOpenChange(v)
        if (!v) {
          setComentario("")
          setExcecao(false)
        }
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{proxima ? `Concluir a fase ${nomeFase(processo.faseAtual)}` : "Concluir a última fase e encerrar"}</DialogTitle>
          <DialogDescription>
            {proxima
              ? `O processo passa para a fase ${proxima.nome}.`
              : "Esta é a última fase do fluxo. Concluir encerra o processo (ato da Chefia, D09)."}
            {critica ? " Saída crítica: fica registrado o aprovador e a competência." : ""}
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!valido) return
            ops.concluirFase({ comentario: comentario.trim(), excecao: abertas.length > 0 && excecao })
            onOpenChange(false)
            setComentario("")
            setExcecao(false)
          }}
        >
          {abertas.length ? (
            <Aviso tom="alerta" titulo={`Há ${abertas.length} tarefa(s) aberta(s) nesta fase`}>
              <ul className="list-disc pl-4">
                {abertas.map((t) => (
                  <li key={t.id}>{t.titulo}</li>
                ))}
              </ul>
              {chefia ? (
                <div className="mt-2 flex items-start gap-2">
                  <Checkbox id="excecao" checked={excecao} onCheckedChange={(v) => setExcecao(v === true)} />
                  <Label htmlFor="excecao" className="leading-5 font-normal">
                    Aceitar exceção e avançar com as pendências abertas (D09, RN-025)
                  </Label>
                </div>
              ) : (
                <p className="mt-2">Conclua as tarefas antes de avançar (RF-030). Só a Chefia pode aceitar exceção com pendência.</p>
              )}
            </Aviso>
          ) : null}
          <div className="space-y-1.5">
            <Label htmlFor="comentario-fase">Comentário {critica ? "(obrigatório)" : "(opcional)"}</Label>
            <Textarea
              id="comentario-fase"
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder={critica ? "Registre a decisão e o fundamento" : "Observação para a linha do tempo"}
            />
          </div>
          <p className="rounded-md bg-prata-100 p-3 text-sm text-grafite-800">
            {proxima ? `A fase ${nomeFase(processo.faseAtual)} fica concluída hoje e a fase ${proxima.nome} começa com uma tarefa para o responsável principal.` : "O processo fica encerrado e somente leitura."}
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!valido}>
              {proxima ? "Concluir fase" : "Encerrar processo"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ---------------------------------------------------------------- Pacote para juntada manual no SEI (RF-054)

export function DialogoPacoteSei({ processo, gatilho }: { processo: Processo; gatilho: ReactNode }) {
  const [aberto, setAberto] = useState(false)
  const { dados, usuario } = useArmazem()
  const executar = useAcoesProcesso()
  const docs = dados.documentos.filter((d) => d.processoId === processo.id)
  const vigentes = docs.filter((d) => d.situacao === "vigente" && d.verificacao === "liberado")
  const fora = docs.filter((d) => d.situacao === "vigente" && d.verificacao !== "liberado").length + docs.filter((d) => d.situacao === "em_analise").length
  const semConferencia = vigentes.filter((d) => d.assinado && !d.assinado.conferidoPor)
  const total = vigentes.reduce((s, d) => s + d.tamanhoMb, 0)
  const rotulo = processo.numero ?? processo.protocolo

  function baixar() {
    const manifesto = [
      `PACOTE PARA JUNTADA MANUAL NO SEI · ${rotulo}`,
      `Processo SEI: ${processo.sei ?? "não informado"}`,
      `Gerado em ${HOJE} por ${usuario.posto} ${usuario.nome}`,
      "Protótipo com dados fictícios. Os arquivos não existem.",
      "",
      ...vigentes.map((d, i) => `${String(i + 1).padStart(2, "0")}. ${nomeExibido(d, processo)} · v${d.versao} · ${formatarTamanho(d.tamanhoMb)} · original: ${d.nomeOriginal}`),
    ].join("\n")
    baixarArquivo(`PACOTE-SEI_${rotulo}_${HOJE}.txt`, manifesto)
    executar({
      processo,
      evento: { tipo: "documento", titulo: "Pacote para juntada manual no SEI gerado", detalhe: `${vigentes.length} documento(s) vigente(s) · ${formatarTamanho(total)}` },
      auditoria: { acao: "documento.pacote_sei", detalhe: `${vigentes.length} documentos: ${vigentes.map((d) => d.nomePadrao).join(", ")}` },
      sucesso: { titulo: "Pacote gerado", descricao: "Download simulado do pacote e do índice." },
    })
    setAberto(false)
  }

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>{gatilho}</DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Pacote para juntada manual no SEI</DialogTitle>
          <DialogDescription>
            Reúne as versões vigentes e liberadas pelo antivírus. A juntada é feita por você no SEI, sem integração (D02, RF-054).
          </DialogDescription>
        </DialogHeader>
        {vigentes.length ? (
          <ol className="max-h-72 space-y-2 overflow-y-auto">
            {vigentes.map((d) => (
              <li key={d.id} className="rounded-lg border border-prata-300 p-2.5">
                <p className="font-mono text-xs break-all text-marinho-900">{nomeExibido(d, processo)}</p>
                <p className="text-xs text-grafite-600">
                  {d.tipo} · versão {d.versao} · {formatarTamanho(d.tamanhoMb)}
                </p>
                {d.assinado ? (
                  <div className="mt-1">
                    <BadgeAssinatura doc={d} />
                  </div>
                ) : null}
              </li>
            ))}
          </ol>
        ) : (
          <Aviso tom="alerta">Nenhum documento vigente e liberado para montar o pacote.</Aviso>
        )}
        {fora ? <p className="text-sm text-grafite-600">{fora} documento(s) em análise ou em verificação ficaram fora do pacote.</p> : null}
        {semConferencia.length ? (
          <Aviso tom="alerta" titulo="Assinatura sem conferência">
            {semConferencia.length} documento(s) marcado(s) como assinado(s) ainda sem conferência no validador do ITI (D18).
          </Aviso>
        ) : null}
        <DialogFooter>
          <Button variant="outline" onClick={() => setAberto(false)}>
            Cancelar
          </Button>
          <Button onClick={baixar} disabled={!vigentes.length}>
            <FileArchive aria-hidden /> Baixar pacote ({formatarTamanho(total)})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ---------------------------------------------------------------- Próxima ação (botão primário)

export function useProximaAcao(processo: Processo) {
  const { sessao, usuario } = useArmazem()
  return useMemo(() => {
    const perms = permissoesProcesso(processo, sessao.perfil, usuario)
    const minhaTarefa = processo.tarefas.find(
      (t) => t.faseCodigo === processo.faseAtual && t.situacao !== "concluida" && podeConcluirTarefa(processo, t.responsavelId, sessao.perfil, usuario).pode,
    )
    if (minhaTarefa) return { tipo: "tarefa" as const, tarefa: minhaTarefa, perms }
    if (perms.retomar.visivel && perms.retomar.pode) return { tipo: "retomar" as const, perms }
    if (perms.concluirFase.pode) return { tipo: "fase" as const, perms }
    return { tipo: null, perms }
  }, [processo, sessao.perfil, usuario])
}

export function BotaoProximaAcao({
  processo,
  abrirConcluirFase,
  compacto,
  className,
}: {
  processo: Processo
  abrirConcluirFase: () => void
  compacto?: boolean
  className?: string
}) {
  const acao = useProximaAcao(processo)
  const ops = useOperacoes(processo)
  if (acao.tipo === "tarefa") {
    return (
      <Button onClick={() => ops.concluirTarefa(acao.tarefa)} className={className} size={compacto ? "sm" : "default"}>
        <CircleCheck aria-hidden />
        <span className="truncate">Próxima ação: concluir “{acao.tarefa.titulo}”</span>
      </Button>
    )
  }
  if (acao.tipo === "retomar") {
    return (
      <DialogoMotivo
        gatilho={
          <Button className={className} size={compacto ? "sm" : "default"}>
            <CirclePlay aria-hidden /> Próxima ação: retomar o processo
          </Button>
        }
        titulo="Retomar o processo"
        descricao={`O estado sai de "${ESTADOS[processo.estado]}" e volta a "Ativo" na mesma fase.`}
        rotuloConfirmar="Retomar"
        efeito="A retomada fica registrada na linha do tempo e na auditoria (03 V-03, V-04)."
        onConfirmar={(m) => ops.retomar(m)}
      />
    )
  }
  if (acao.tipo === "fase") {
    return (
      <Button onClick={abrirConcluirFase} className={className} size={compacto ? "sm" : "default"}>
        <ArrowRightCircle aria-hidden /> Próxima ação: concluir a fase
      </Button>
    )
  }
  return null
}

// ---------------------------------------------------------------- Mais ações (agrupadas, com alçada visível)

function ItemAcao({ permissao, icone: Icone, titulo, descricao, children }: { permissao: Permissao; icone: LucideIcon; titulo: string; descricao: string; children?: (gatilho: ReactNode) => ReactNode }) {
  if (!permissao.visivel) return null
  const gatilho = (
    <Button variant="outline" className="h-auto w-full justify-start gap-3 px-3 py-2.5 text-left whitespace-normal">
      <Icone className="size-4.5 text-marinho-700" aria-hidden />
      <span className="min-w-0">
        <span className="block font-semibold text-marinho-900">{titulo}</span>
        <span className="block text-xs font-normal text-grafite-600">{descricao}</span>
      </span>
    </Button>
  )
  if (!permissao.pode || !children) {
    return (
      <BotaoAcao permissao={permissao} variant="outline" className="h-auto w-full justify-start px-3 py-2.5 text-left whitespace-normal">
        <span className="min-w-0">
          <span className="block font-semibold text-marinho-900">{titulo}</span>
          <span className="block text-xs font-normal text-grafite-600">{descricao}</span>
        </span>
      </BotaoAcao>
    )
  }
  return <>{children(gatilho)}</>
}

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-semibold tracking-wide text-grafite-600 uppercase">{titulo}</h3>
      <div className="grid gap-2">{children}</div>
    </section>
  )
}

export function PainelAcoes({ processo, abrirConcluirFase }: { processo: Processo; abrirConcluirFase: () => void }) {
  const { sessao, usuario, dados } = useArmazem()
  const unidades = dados.unidades
  const [aberto, setAberto] = useState(false)
  const celular = useIsMobile()
  const ops = useOperacoes(processo)
  const perms: Permissoes = permissoesProcesso(processo, sessao.perfil, usuario)
  const [tipoEspera, setTipoEspera] = useState<Estado>("aguardando_demandante")
  const unidade = unidades.find((u) => u.id === processo.unidadeDemandanteId)
  const [destinatario, setDestinatario] = useState("")
  const futuras = processo.fases.filter((f) => f.situacao === "nao_iniciada")
  const concluidas = processo.fases.filter((f) => f.situacao === "concluida")
  const [faseDispensa, setFaseDispensa] = useState("")
  const [faseRepeticao, setFaseRepeticao] = useState("")
  const candidatos = tecnicosDpe(dados.usuarios).filter((u) => u.id !== processo.responsavelId)
  const [novoResp, setNovoResp] = useState("")
  const niveis = niveisPermitidos(processo.nivelAcesso, sessao.perfil, processo.responsavelId === usuario.id)
  const [novoNivel, setNovoNivel] = useState<string>("")

  const destinatarioPadrao =
    tipoEspera === "aguardando_demandante" ? (unidade?.nome ?? "Unidade demandante") : tipoEspera === "aguardando_externo" ? "Órgão ou setor externo" : "Setor interno da PMRO"
  function pausar(estado: "suspenso" | "sobrestado", gatilho: ReactNode) {
    return (
    <DialogoMotivo
      gatilho={gatilho}
      titulo={estado === "suspenso" ? "Suspender o processo" : "Sobrestar o processo"}
      descricao={
        estado === "suspenso"
          ? "Interrupção decidida pela DPE, com retomada prevista. Ato crítico da Chefia (D09)."
          : "Interrupção por fato externo (decisão judicial, orçamento, regularização). Ato crítico da Chefia (D09)."
      }
      exigePrazo
      rotuloPrazo="Prazo de revisão"
      rotuloConfirmar={estado === "suspenso" ? "Suspender" : "Sobrestar"}
      efeito="Os prazos internos das tarefas ficam congelados e voltam a correr pelo saldo na retomada. Prazos externos continuam correndo (03 V-06)."
      onConfirmar={(m, p) => {
        ops.mudarEstado(estado, m, p)
        setAberto(false)
      }}
    />
    )
  }

  const naoEquipe = !perms.concluirFase.visivel
  if (naoEquipe) return null

  return (
    <Sheet open={aberto} onOpenChange={setAberto}>
      <SheetTrigger asChild>
        <Button variant="outline">
          <Ellipsis aria-hidden /> Mais ações
        </Button>
      </SheetTrigger>
      <SheetContent side={celular ? "bottom" : "right"} className="max-h-[90vh] w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Ações do processo</SheetTitle>
          <SheetDescription>
            Ações sem alçada aparecem bloqueadas com o motivo. Transições críticas: {MOTIVO_CHEFIA.toLowerCase()}.
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-5 px-4 pb-6">
          <Grupo titulo="Fase">
            <ItemAcao
              permissao={perms.concluirFase}
              icone={ArrowRightCircle}
              titulo={faseTemSaidaCritica(processo) ? "Aprovar e concluir a fase (saída crítica)" : "Concluir a fase atual"}
              descricao={`Fase atual: ${nomeFase(processo.faseAtual)}`}
            >
              {(g) => (
                <span
                  className="contents"
                  onClick={() => {
                    setAberto(false)
                    abrirConcluirFase()
                  }}
                >
                  {g}
                </span>
              )}
            </ItemAcao>
            <ItemAcao permissao={perms.dispensarFase} icone={CircleSlash} titulo="Dispensar uma fase prevista" descricao="Com motivo; fica tracejada no fluxograma (03 V-01)">
              {(g) => (
                <DialogoMotivo
                  gatilho={g}
                  titulo="Dispensar fase"
                  descricao="A fase não será executada. A dispensa aparece na linha do tempo e no fluxograma."
                  rotuloConfirmar="Dispensar fase"
                  extra={
                    <div className="space-y-1.5">
                      <Label htmlFor="fase-dispensa">Fase a dispensar (obrigatório)</Label>
                      <Select value={faseDispensa || futuras[0]?.codigo} onValueChange={setFaseDispensa}>
                        <SelectTrigger id="fase-dispensa" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {futuras.map((f) => (
                            <SelectItem key={f.codigo} value={f.codigo}>
                              {f.codigo} · {f.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  }
                  onConfirmar={(m) => {
                    ops.dispensarFase(faseDispensa || futuras[0].codigo, m)
                    setFaseDispensa("")
                  }}
                />
              )}
            </ItemAcao>
            <ItemAcao permissao={perms.repetirFase} icone={Repeat} titulo="Repetir uma fase concluída" descricao="Reabre a fase com motivo; ganha o selo de repetição (03 V-02)">
              {(g) => (
                <DialogoMotivo
                  gatilho={g}
                  titulo="Repetir fase"
                  descricao="A fase escolhida volta a ser a fase atual. As fases seguintes ficam a revalidar."
                  rotuloConfirmar="Repetir fase"
                  extra={
                    <div className="space-y-1.5">
                      <Label htmlFor="fase-repeticao">Fase a repetir (obrigatório)</Label>
                      <Select value={faseRepeticao || concluidas[concluidas.length - 1]?.codigo} onValueChange={setFaseRepeticao}>
                        <SelectTrigger id="fase-repeticao" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {concluidas.map((f) => (
                            <SelectItem key={f.codigo} value={f.codigo}>
                              {f.codigo} · {f.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  }
                  onConfirmar={(m) => {
                    ops.repetirFase(faseRepeticao || concluidas[concluidas.length - 1].codigo, m)
                    setFaseRepeticao("")
                    setAberto(false)
                  }}
                />
              )}
            </ItemAcao>
          </Grupo>

          <Grupo titulo="Estado">
            <ItemAcao permissao={perms.espera} icone={Hourglass} titulo="Registrar espera" descricao="Aguardando unidade, órgão externo ou ação interna, com prazo (D10)">
              {(g) => (
                <DialogoMotivo
                  gatilho={g}
                  titulo="Registrar espera"
                  descricao="Use quando nenhuma tarefa do caminho principal puder avançar (03 V-05). A fase não muda."
                  exigePrazo
                  rotuloPrazo="Prazo da espera"
                  rotuloConfirmar="Registrar espera"
                  extra={
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="tipo-espera">Tipo de espera (obrigatório)</Label>
                        <Select value={tipoEspera} onValueChange={(v) => setTipoEspera(v as Estado)}>
                          <SelectTrigger id="tipo-espera" className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {(["aguardando_demandante", "aguardando_externo", "aguardando_interno"] as Estado[])
                              .filter((e) => e !== processo.estado)
                              .map((e) => (
                                <SelectItem key={e} value={e}>
                                  {ESTADOS[e]}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="destinatario-espera">Destinatário (obrigatório)</Label>
                        <Input
                          id="destinatario-espera"
                          value={destinatario || destinatarioPadrao}
                          onChange={(e) => setDestinatario(e.target.value)}
                        />
                      </div>
                    </div>
                  }
                  efeito="Em espera externa vale o prazo da espera no lugar do alerta de inatividade (D11)."
                  onConfirmar={(m, p) => {
                    ops.mudarEstado(tipoEspera, m, p, (destinatario || destinatarioPadrao).trim() || destinatarioPadrao)
                    setDestinatario("")
                    setAberto(false)
                  }}
                />
              )}
            </ItemAcao>
            <ItemAcao permissao={perms.suspender} icone={CirclePause} titulo="Suspender" descricao="Interrupção decidida, com prazo de revisão">
              {(g) => pausar("suspenso", g)}
            </ItemAcao>
            <ItemAcao permissao={perms.sobrestar} icone={OctagonPause} titulo="Sobrestar" descricao="Interrupção por fato externo, com prazo de revisão">
              {(g) => pausar("sobrestado", g)}
            </ItemAcao>
            <ItemAcao permissao={perms.retomar} icone={CirclePlay} titulo="Retomar" descricao={`Sai de "${ESTADOS[processo.estado]}" e volta a Ativo`}>
              {(g) => (
                <DialogoMotivo
                  gatilho={g}
                  titulo="Retomar o processo"
                  rotuloConfirmar="Retomar"
                  efeito="O processo volta a Ativo na mesma fase."
                  onConfirmar={(m) => {
                    ops.retomar(m)
                    setAberto(false)
                  }}
                />
              )}
            </ItemAcao>
          </Grupo>

          <Grupo titulo="Equipe e acesso">
            <ItemAcao permissao={perms.reatribuir} icone={UserCog} titulo="Reatribuir responsável principal" descricao="Justificativa obrigatória; antigo e novo são avisados (RF-035)">
              {(g) => (
                <DialogoMotivo
                  gatilho={g}
                  titulo="Reatribuir responsável principal"
                  descricao="A atribuição anterior fica preservada no histórico."
                  rotuloConfirmar="Reatribuir"
                  extra={
                    <div className="space-y-1.5">
                      <Label htmlFor="novo-resp">Novo responsável (obrigatório)</Label>
                      <Select value={novoResp || candidatos[0]?.id} onValueChange={setNovoResp}>
                        <SelectTrigger id="novo-resp" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {candidatos.map((u) => (
                            <SelectItem key={u.id} value={u.id}>
                              {u.posto} {u.nome} · {u.funcao}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  }
                  onConfirmar={(m) => {
                    ops.reatribuir(novoResp || candidatos[0].id, m)
                    setNovoResp("")
                  }}
                />
              )}
            </ItemAcao>
            <ItemAcao
              permissao={niveis.length ? perms.nivelAcesso : { visivel: true, pode: false, motivo: perms.nivelAcesso.motivo ?? "Nenhum nível disponível para o seu perfil (D26)" }}
              icone={KeyRound}
              titulo="Alterar nível de acesso"
              descricao={`Atual: ${NIVEIS_ACESSO[processo.nivelAcesso]}. Chefia aumenta ou reduz; responsável só aumenta (D26)`}
            >
              {(g) => (
                <DialogoMotivo
                  gatilho={g}
                  titulo="Alterar nível de acesso"
                  descricao="Os níveis controlam só a visibilidade na plataforma e não equivalem à classificação da LAI (D26)."
                  rotuloConfirmar="Alterar nível"
                  extra={
                    <div className="space-y-1.5">
                      <Label htmlFor="novo-nivel">Novo nível (obrigatório)</Label>
                      <Select value={novoNivel || String(niveis[0])} onValueChange={setNovoNivel}>
                        <SelectTrigger id="novo-nivel" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {niveis.map((n) => (
                            <SelectItem key={n} value={String(n)}>
                              {n} · {NIVEIS_ACESSO[n]} {n > processo.nivelAcesso ? "(aumenta)" : "(reduz)"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  }
                  efeito="Toda mudança gera auditoria e avisa o responsável principal."
                  onConfirmar={(m) => {
                    ops.mudarNivel(Number(novoNivel || niveis[0]) as NivelAcesso, m)
                    setNovoNivel("")
                  }}
                />
              )}
            </ItemAcao>
          </Grupo>

          <Grupo titulo="Documentos">
            <ItemAcao permissao={perms.pacoteSei} icone={FileArchive} titulo="Gerar pacote para o SEI" descricao="Versões vigentes para juntada manual (RF-054)">
              {(g) => <DialogoPacoteSei processo={processo} gatilho={g} />}
            </ItemAcao>
          </Grupo>
        </div>
      </SheetContent>
    </Sheet>
  )
}
