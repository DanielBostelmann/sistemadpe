"use client"

import Link from "next/link"
import { useId, useState } from "react"
import {
  CircleCheck,
  CopyCheck,
  ExternalLink,
  FileWarning,
  ListChecks,
  OctagonAlert,
  Plus,
  ScanSearch,
  Send,
  ShieldCheck,
  Trash2,
  Undo2,
  UserCheck,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { BadgeEstado, BadgePrioridade, BadgeSituacaoPrioridade } from "@/components/dpe/badges"
import { Aviso, NomeUsuario, Prazo } from "@/components/dpe/comuns"
import { DialogoMotivo } from "@/components/dpe/dialogo-motivo"
import { Entrada } from "@/components/dpe/movimento"
import { FLUXOS } from "@/lib/dados/fluxos"
import { HOJE, PESO_PORTE, diasCorridosEntre, formatarData, formatarDataHora, somarDiasUteis } from "@/lib/dominio/regras"
import {
  ESTADOS_ABERTOS,
  PORTES,
  PRIORIDADES,
  TIPOS_DEMANDA,
  type CodigoFluxo,
  type Perfil,
  type Porte,
  type Prioridade,
  type Processo,
  type TipoDemanda,
} from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { AcoesDocumento, BotaoAcao, CampoInfo, TextoUrgencia } from "../comuns"
import { autorDaSolicitacao, documentosMinimos, ehChefia, estendido, nomeExibido, proximoNumeroDpe, tecnicosDpe, type Permissao } from "../regras"
import { useOperacoesTriagem } from "./operacoes-triagem"

const ok: Permissao = { visivel: true, pode: true }
const nao = (motivo: string): Permissao => ({ visivel: true, pode: false, motivo })

export function possiveisDuplicidades(p: Processo, todos: Processo[]) {
  return todos.filter(
    (x) =>
      x.id !== p.id &&
      x.unidadeBeneficiadaId === p.unidadeBeneficiadaId &&
      x.tipo === p.tipo &&
      (ESTADOS_ABERTOS.includes(x.estado) || ["enviado", "em_triagem", "devolvido"].includes(x.estado)),
  )
}

export function documentosFaltando(p: Processo, docs: { processoId: string; tipo: string }[]) {
  return documentosMinimos(p.tipo)
    .filter((d) => d.obrigatorio)
    .filter((d) => !docs.some((x) => x.processoId === p.id && x.tipo === d.tipo))
    .map((d) => d.tipo)
}

// ---------------------------------------------------------------- Devolver com lista de pendências (RF-022)

function DialogoDevolver({ processo, permissao }: { processo: Processo; permissao: Permissao }) {
  const ops = useOperacoesTriagem()
  const idBase = useId()
  const [aberto, setAberto] = useState(false)
  const nova = () => ({ descricao: "", responsavel: "Unidade demandante", prazo: somarDiasUteis(HOJE, 10) })
  const [itens, setItens] = useState([nova()])
  const validos = itens.every((i) => i.descricao.trim().length >= 5 && i.prazo >= HOJE && i.responsavel.trim())
  if (!permissao.pode) return <BotaoAcao permissao={permissao} variant="outline" icone={Undo2}>Devolver para complementação</BotaoAcao>
  return (
    <Dialog
      open={aberto}
      onOpenChange={(v) => {
        setAberto(v)
        if (!v) setItens([nova()])
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <Undo2 aria-hidden /> Devolver para complementação
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Devolver para complementação</DialogTitle>
          <DialogDescription>
            Liste cada pendência com responsável e prazo. O demandante vê só este conteúdo. A complementação volta ao nível 1 (08 V-10). Prazo padrão: 10 dias úteis (PZ-01).
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (!validos) return
            ops.devolver(processo, itens.map((i) => ({ ...i, descricao: i.descricao.trim() })))
            setAberto(false)
            setItens([nova()])
          }}
        >
          <ol className="space-y-3">
            {itens.map((it, i) => (
              <li key={i} className="grid gap-2 rounded-lg border border-prata-300 p-3 sm:grid-cols-[1fr_11rem_10rem_auto] sm:items-end">
                <div className="space-y-1">
                  <Label htmlFor={`${idBase}-d${i}`}>Pendência {i + 1} (obrigatório)</Label>
                  <Input
                    id={`${idBase}-d${i}`}
                    value={it.descricao}
                    onChange={(e) => setItens((l) => l.map((x, k) => (k === i ? { ...x, descricao: e.target.value } : x)))}
                    placeholder="Ex.: Enviar fotos do local e croqui da sala"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`${idBase}-r${i}`}>Responsável</Label>
                  <Input
                    id={`${idBase}-r${i}`}
                    value={it.responsavel}
                    onChange={(e) => setItens((l) => l.map((x, k) => (k === i ? { ...x, responsavel: e.target.value } : x)))}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`${idBase}-p${i}`}>Prazo</Label>
                  <Input
                    id={`${idBase}-p${i}`}
                    type="date"
                    min={HOJE}
                    value={it.prazo}
                    onChange={(e) => setItens((l) => l.map((x, k) => (k === i ? { ...x, prazo: e.target.value } : x)))}
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={itens.length === 1}
                  onClick={() => setItens((l) => l.filter((_, k) => k !== i))}
                  aria-label={`Remover pendência ${i + 1}`}
                >
                  <Trash2 aria-hidden />
                </Button>
              </li>
            ))}
          </ol>
          <Button type="button" variant="outline" size="sm" onClick={() => setItens((l) => [...l, nova()])}>
            <Plus aria-hidden /> Adicionar pendência
          </Button>
          <p className="rounded-md bg-prata-100 p-3 text-sm text-grafite-800">
            A solicitação sai da fila e fica &quot;Devolvida para complementação&quot;. A unidade é avisada (aviso obrigatório, 08 V-43).
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!validos}>
              Devolver à unidade
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ---------------------------------------------------------------- Comparação de duplicidade (RF-024), sem fusão

function ComparacaoDuplicidade({ processo, candidatos }: { processo: Processo; candidatos: Processo[] }) {
  const { unidadePorId } = useConsultas()
  const [alvo, setAlvo] = useState(candidatos[0]?.id)
  const outro = candidatos.find((c) => c.id === alvo) ?? candidatos[0]
  if (!outro) return null
  const coluna = (p: Processo, rotulo: string) => (
    <div className="space-y-2 rounded-lg border border-prata-300 p-3">
      <p className="text-xs font-semibold tracking-wide text-grafite-600 uppercase">{rotulo}</p>
      <p className="font-mono text-sm font-semibold text-marinho-900">{p.numero ?? p.protocolo}</p>
      <p className="text-sm text-grafite-800">{p.titulo}</p>
      <dl className="grid gap-2 text-sm">
        <CampoInfo rotulo="Tipo">{TIPOS_DEMANDA[p.tipo]}</CampoInfo>
        <CampoInfo rotulo="Unidade beneficiada">{unidadePorId(p.unidadeBeneficiadaId)?.sigla}</CampoInfo>
        <CampoInfo rotulo="Abertura">{formatarData(p.abertura)}</CampoInfo>
        <CampoInfo rotulo="Situação">
          <BadgeEstado estado={p.estado} compacto />
        </CampoInfo>
      </dl>
    </div>
  )
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <CopyCheck aria-hidden /> Comparar lado a lado
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Possível duplicidade</DialogTitle>
          <DialogDescription>Compare e registre a análise no checklist. Não existe fusão automática (RF-024, 08 VAL-14).</DialogDescription>
        </DialogHeader>
        {candidatos.length > 1 ? (
          <Select value={outro.id} onValueChange={setAlvo}>
            <SelectTrigger className="w-full" aria-label="Registro para comparar">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {candidatos.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.numero ?? c.protocolo} · {c.titulo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-2">
          {coluna(processo, "Esta solicitação")}
          {coluna(outro, "Registro existente")}
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ---------------------------------------------------------------- Níveis

function Nivel1({ processo, perfil }: { processo: Processo; perfil: Perfil }) {
  const { dados } = useArmazem()
  const ops = useOperacoesTriagem()
  const minimos = documentosMinimos(processo.tipo)
  const anexados = dados.documentos.filter((d) => d.processoId === processo.id)
  const duplicidades = possiveisDuplicidades(processo, dados.processos)
  const [marcados, setMarcados] = useState<Record<string, boolean>>({})
  const itens = [
    { id: "cadastro", texto: "Cadastro completo: título, descrição, justificativa e contato do demandante" },
    {
      id: "documentos",
      texto: `Documentos mínimos do tipo conferidos: ${minimos
        .filter((m) => m.obrigatorio)
        .map((m) => `${m.tipo} (${anexados.some((a) => a.tipo === m.tipo) ? "anexado" : "faltando"})`)
        .join(", ")}`,
    },
    { id: "unidade", texto: "Unidade demandante correta e vinculada ao autor (D03)" },
    { id: "duplicidade", texto: duplicidades.length ? `Possível duplicidade analisada (${duplicidades.length} registro(s) parecido(s))` : "Possível duplicidade analisada (nenhum registro parecido)" },
  ]
  const completo = itens.every((i) => marcados[i.id])
  const perm = perfil === "AUX" ? ok : nao("Ação do auxiliar administrativo no nível 1 (D07)")
  const permEncaminhar = !perm.pode ? perm : completo ? ok : nao("Marque todos os itens do checklist para encaminhar")

  return (
    <section aria-labelledby="titulo-n1" className="space-y-3">
      <h3 id="titulo-n1" className="flex items-center gap-2 font-semibold text-marinho-900">
        <ListChecks className="size-4.5 text-marinho-700" aria-hidden /> Nível 1 · Conferência administrativa
      </h3>
      <fieldset className="space-y-2.5" disabled={!perm.pode}>
        <legend className="sr-only">Checklist de conferência</legend>
        {itens.map((i) => (
          <div key={i.id} className="flex items-start gap-2.5">
            <Checkbox
              id={`n1-${processo.id}-${i.id}`}
              checked={Boolean(marcados[i.id])}
              onCheckedChange={(v) => setMarcados((m) => ({ ...m, [i.id]: v === true }))}
              disabled={!perm.pode}
            />
            <Label htmlFor={`n1-${processo.id}-${i.id}`} className="leading-5 font-normal text-grafite-800">
              {i.texto}
            </Label>
          </div>
        ))}
      </fieldset>
      {duplicidades.length ? (
        <Aviso tom="alerta" titulo="Possível duplicidade" icone={CopyCheck}>
          <p>Mesma unidade beneficiada e mesmo tipo: {duplicidades.map((d) => d.numero ?? d.protocolo).join(", ")}.</p>
          <div className="mt-2">
            <ComparacaoDuplicidade processo={processo} candidatos={duplicidades} />
          </div>
        </Aviso>
      ) : null}
      <div className="flex flex-wrap gap-2 pt-1">
        <BotaoAcao permissao={permEncaminhar} icone={Send} onClick={() => ops.encaminharNivel2(processo)}>
          Encaminhar ao nível 2
        </BotaoAcao>
        <DialogoDevolver processo={processo} permissao={perm} />
      </div>
    </section>
  )
}

function Nivel2({ processo, perfil }: { processo: Processo; perfil: Perfil }) {
  const { dados, usuario } = useArmazem()
  const { usuarioPorId } = useConsultas()
  const ops = useOperacoesTriagem()
  const tecnicos = tecnicosDpe(dados.usuarios).filter((u) => u.perfis.includes("TEC"))
  const [tecnico, setTecnico] = useState(processo.responsavelId ?? tecnicos[0]?.id ?? "")
  const [competente, setCompetente] = useState<"sim" | "nao" | "">("")
  const [tipo, setTipo] = useState<TipoDemanda>(processo.tipo)
  const [fluxo, setFluxo] = useState<CodigoFluxo>(processo.fluxo)
  const [porte, setPorte] = useState<Porte>(processo.porte)
  const [prioridade, setPrioridade] = useState<Prioridade>(processo.urgenciaInformada ?? processo.prioridade)
  const [fundamento, setFundamento] = useState("")
  const tt = usuarioPorId(processo.responsavelId)
  const chefia = ehChefia(perfil)
  const ehTT = perfil === "TEC" && usuario.id === processo.responsavelId
  const faltando = [
    !competente && "competência",
    fundamento.trim().length < 10 && "fundamento da prioridade (mínimo 10 caracteres)",
  ].filter(Boolean) as string[]
  const perm = !processo.responsavelId
    ? nao("Aguardando a Chefia designar o técnico da triagem (08 V-09)")
    : !ehTT
      ? nao(`Ação do técnico designado: ${tt ? `${tt.posto} ${tt.nome}` : "—"} (D07)`)
      : ok
  const permEncaminhar = !perm.pode ? perm : faltando.length ? nao(`Preencha: ${faltando.join(", ")}`) : ok

  return (
    <section aria-labelledby="titulo-n2" className="space-y-4">
      <h3 id="titulo-n2" className="flex items-center gap-2 font-semibold text-marinho-900">
        <ScanSearch className="size-4.5 text-marinho-700" aria-hidden /> Nível 2 · Análise técnica
      </h3>

      <div className="flex flex-wrap items-end gap-3 rounded-lg bg-prata-100 p-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium tracking-wide text-grafite-600 uppercase">Técnico da triagem (responsável provisório, D13)</p>
          <div className="mt-1">{tt ? <NomeUsuario usuario={tt} mostrarFuncao /> : <span className="text-sm text-grafite-600">Aguardando designação pela Chefia</span>}</div>
        </div>
        {chefia ? (
          <div className="flex flex-wrap items-end gap-2">
            <div className="space-y-1">
              <Label htmlFor={`tt-${processo.id}`} className="text-xs">
                {tt ? "Trocar técnico" : "Designar técnico"}
              </Label>
              <Select value={tecnico} onValueChange={setTecnico}>
                <SelectTrigger id={`tt-${processo.id}`} className="w-56 bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tecnicos.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.nome} · {u.funcao}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {tt ? (
              <DialogoMotivo
                gatilho={
                  <Button variant="outline" size="sm" disabled={tecnico === processo.responsavelId}>
                    <UserCheck aria-hidden /> Trocar
                  </Button>
                }
                titulo="Trocar o técnico da triagem"
                descricao="A reatribuição exige justificativa (RF-035)."
                rotuloConfirmar="Trocar técnico"
                onConfirmar={(m) => ops.designarTecnico(processo, tecnico, m)}
              />
            ) : (
              <Button size="sm" onClick={() => ops.designarTecnico(processo, tecnico)} disabled={!tecnico}>
                <UserCheck aria-hidden /> Designar
              </Button>
            )}
          </div>
        ) : null}
      </div>

      <fieldset disabled={!perm.pode} className="space-y-4">
        <legend className="sr-only">Análise técnica</legend>
        <div className="space-y-1.5">
          <p id={`comp-${processo.id}`} className="text-sm font-medium text-grafite-800">
            A demanda é de competência da DPE? (obrigatório)
          </p>
          <RadioGroup
            value={competente}
            onValueChange={(v) => setCompetente(v as "sim" | "nao")}
            aria-labelledby={`comp-${processo.id}`}
            className="flex flex-wrap gap-4"
            disabled={!perm.pode}
          >
            <div className="flex items-center gap-2">
              <RadioGroupItem value="sim" id={`comp-sim-${processo.id}`} />
              <Label htmlFor={`comp-sim-${processo.id}`} className="font-normal">
                Sim
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="nao" id={`comp-nao-${processo.id}`} />
              <Label htmlFor={`comp-nao-${processo.id}`} className="font-normal">
                Não (recomendar não aceitação)
              </Label>
            </div>
          </RadioGroup>
          {competente === "nao" ? <p className="text-xs text-grafite-600">O nível 2 recomenda; quem decide a não aceitação é o nível 3 (04, 3.2).</p> : null}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor={`tipo-${processo.id}`}>Tipo de demanda</Label>
            <Select value={tipo} onValueChange={(v) => setTipo(v as TipoDemanda)} disabled={!perm.pode}>
              <SelectTrigger id={`tipo-${processo.id}`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TIPOS_DEMANDA).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`fluxo-${processo.id}`}>Fluxo</Label>
            <Select value={fluxo} onValueChange={(v) => setFluxo(v as CodigoFluxo)} disabled={!perm.pode}>
              <SelectTrigger id={`fluxo-${processo.id}`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(FLUXOS) as CodigoFluxo[]).map((f) => (
                  <SelectItem key={f} value={f}>
                    {f} · {FLUXOS[f].nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`porte-${processo.id}`}>Porte (peso na carga, D36)</Label>
            <Select value={porte} onValueChange={(v) => setPorte(v as Porte)} disabled={!perm.pode}>
              <SelectTrigger id={`porte-${processo.id}`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(PORTES) as Porte[]).map((p) => (
                  <SelectItem key={p} value={p}>
                    {PORTES[p]} · peso {PESO_PORTE[p]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`prio-${processo.id}`}>Prioridade proposta</Label>
            <Select value={prioridade} onValueChange={(v) => setPrioridade(v as Prioridade)} disabled={!perm.pode}>
              <SelectTrigger id={`prio-${processo.id}`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(PRIORIDADES) as Prioridade[]).map((p) => (
                  <SelectItem key={p} value={p}>
                    {PRIORIDADES[p]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`fund-${processo.id}`}>Fundamento da prioridade proposta (obrigatório)</Label>
          <Textarea
            id={`fund-${processo.id}`}
            value={fundamento}
            onChange={(e) => setFundamento(e.target.value)}
            placeholder="Ex.: risco à segurança do efetivo; prazo orçamentário do convênio"
          />
          <p className="text-xs text-grafite-600">O fundamento é interno e não aparece para o demandante (08 VAL-22).</p>
        </div>
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <BotaoAcao
          permissao={permEncaminhar}
          icone={Send}
          onClick={() =>
            ops.encaminharNivel3(processo, { competente: competente === "sim", tipo, fluxo, porte, prioridade, fundamento: fundamento.trim() })
          }
        >
          Encaminhar à aceitação
        </BotaoAcao>
        <DialogoDevolver processo={processo} permissao={perm} />
      </div>
    </section>
  )
}

function Nivel3({ processo, perfil, aoAceitar }: { processo: Processo; perfil: Perfil; aoAceitar: (numero: string) => void }) {
  const { dados } = useArmazem()
  const { usuarioPorId } = useConsultas()
  const ops = useOperacoesTriagem()
  const tecnicos = tecnicosDpe(dados.usuarios)
  const [rp, setRp] = useState("")
  const [fluxo, setFluxo] = useState<CodigoFluxo>(processo.fluxo)
  const [porte, setPorte] = useState<Porte>(processo.porte)
  const [prioridade, setPrioridade] = useState<Prioridade>(processo.prioridade)
  const [proximaAcao, setProximaAcao] = useState("")
  const [confirmar, setConfirmar] = useState(false)
  const chefia = ehChefia(perfil)
  const tt = usuarioPorId(processo.responsavelId)
  const faltando = [!rp && "responsável principal", proximaAcao.trim().length < 5 && "próxima ação"].filter(Boolean) as string[]
  const perm = chefia ? ok : nao("Aceitação é ato da Chefia ou da Subchefia com delegação (D07)")
  const permAceitar = !perm.pode ? perm : faltando.length ? nao(`Preencha os campos obrigatórios: ${faltando.join(", ")} (CA-T5-04)`) : ok
  const numeroPrevisto = proximoNumeroDpe(dados.processos)
  const provisoria = processo.situacaoPrioridade === "critica_provisoria"

  return (
    <section aria-labelledby="titulo-n3" className="space-y-4">
      <h3 id="titulo-n3" className="flex items-center gap-2 font-semibold text-marinho-900">
        <ShieldCheck className="size-4.5 text-marinho-700" aria-hidden /> Nível 3 · Aceitação
      </h3>
      <fieldset disabled={!perm.pode} className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Dados da aceitação</legend>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor={`rp-${processo.id}`}>Responsável principal (obrigatório)</Label>
          <Select value={rp} onValueChange={setRp} disabled={!perm.pode}>
            <SelectTrigger id={`rp-${processo.id}`} className="w-full" aria-describedby={`rp-ajuda-${processo.id}`}>
              <SelectValue placeholder="Selecione o profissional" />
            </SelectTrigger>
            <SelectContent>
              {tecnicos.map((u) => (
                <SelectItem key={u.id} value={u.id}>
                  {u.posto} {u.nome} · {u.funcao}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p id={`rp-ajuda-${processo.id}`} className="text-xs text-grafite-600">
            {tt ? `Técnico da triagem (provisório): ${tt.posto} ${tt.nome}. ` : ""}Sem responsável principal não há aceitação (D13).
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`f3-${processo.id}`}>Fluxo (obrigatório)</Label>
          <Select value={fluxo} onValueChange={(v) => setFluxo(v as CodigoFluxo)} disabled={!perm.pode}>
            <SelectTrigger id={`f3-${processo.id}`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(FLUXOS) as CodigoFluxo[]).map((f) => (
                <SelectItem key={f} value={f}>
                  {f} · {FLUXOS[f].nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`p3-${processo.id}`}>Porte (obrigatório)</Label>
          <Select value={porte} onValueChange={(v) => setPorte(v as Porte)} disabled={!perm.pode}>
            <SelectTrigger id={`p3-${processo.id}`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(PORTES) as Porte[]).map((p) => (
                <SelectItem key={p} value={p}>
                  {PORTES[p]} · peso {PESO_PORTE[p]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`pr3-${processo.id}`}>Prioridade proposta (obrigatório)</Label>
          <Select value={prioridade} onValueChange={(v) => setPrioridade(v as Prioridade)} disabled={!perm.pode || provisoria}>
            <SelectTrigger id={`pr3-${processo.id}`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(PRIORIDADES) as Prioridade[]).map((p) => (
                <SelectItem key={p} value={p}>
                  {PRIORIDADES[p]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {provisoria ? <p className="text-xs text-grafite-600">Crítica provisória mantida até a ratificação do CPOF (D06).</p> : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`pa-${processo.id}`}>Próxima ação (obrigatório)</Label>
          <Input
            id={`pa-${processo.id}`}
            value={proximaAcao}
            onChange={(e) => setProximaAcao(e.target.value)}
            placeholder="Ex.: Agendar vistoria com a unidade"
          />
        </div>
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <BotaoAcao permissao={permAceitar} icone={CircleCheck} onClick={() => setConfirmar(true)}>
          Aceitar como processo DPE
        </BotaoAcao>
        {chefia ? (
          <DialogoMotivo
            gatilho={
              <Button variant="outline">
                <XCircle aria-hidden /> Não aceitar
              </Button>
            }
            titulo="Não aceitar a solicitação"
            descricao="Indeferimento com motivo (RF-025). O registro fica cancelado com o resultado “não aceita” e mantém só o protocolo (D04)."
            rotuloConfirmar="Registrar não aceitação"
            efeito="Esta decisão encerra a solicitação. Uma nova demanda exige nova solicitação (08 V-17)."
            onConfirmar={(m) => ops.naoAceitar(processo, m)}
          />
        ) : null}
        <DialogoDevolver processo={processo} permissao={perm} />
      </div>

      <Dialog open={confirmar} onOpenChange={setConfirmar}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Aceitar como processo DPE?</DialogTitle>
            <DialogDescription>
              Será gerado o número {numeroPrevisto}, que não pode ser alterado. O fluxo {fluxo} ({FLUXOS[fluxo].nome}) será iniciado com a tarefa inicial para{" "}
              {usuarioPorId(rp)?.nome ?? "o responsável"}.
            </DialogDescription>
          </DialogHeader>
          <p className="rounded-md border-l-4 border-ouro-700 bg-ouro-100 p-3 text-sm font-medium text-grafite-800">
            Esta aceitação gera o número DPE e não pode ser desfeita.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmar(false)}>
              Voltar
            </Button>
            <Button
              onClick={() => {
                const numero = ops.aceitar(processo, { responsavelId: rp, fluxo, porte, prioridade, proximaAcao: proximaAcao.trim() })
                setConfirmar(false)
                aoAceitar(numero)
              }}
            >
              Confirmar aceitação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}

// ---------------------------------------------------------------- Painel

export function PainelSolicitacao({ processo, aoAceitar }: { processo: Processo; aoAceitar: (numero: string) => void }) {
  const { dados, sessao } = useArmazem()
  const { unidadePorId, usuarioPorId } = useConsultas()
  const ops = useOperacoesTriagem()
  const unidade = unidadePorId(processo.unidadeDemandanteId)
  const docs = dados.documentos.filter((d) => d.processoId === processo.id)
  const faltando = documentosFaltando(processo, dados.documentos)
  const historico = processo.eventos.filter((e) => /Triagem nível|Técnico da triagem|Devolvido|Complementação|crítica provisória/i.test(e.titulo)).slice(0, 6)
  const chefia = ehChefia(sessao.perfil)
  const nivel = processo.estado === "enviado" ? 1 : processo.nivelTriagem
  const autor = usuarioPorId(autorDaSolicitacao(processo))
  const ext = estendido(processo)
  const devolvida = processo.estado === "devolvido"
  const vencida = devolvida && processo.prazoEstado && processo.prazoEstado < HOJE

  return (
    <Entrada key={processo.id} className="elev-1 space-y-5 rounded-xl bg-white p-5">
      <header className="space-y-2 border-b border-prata-100 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-mono text-lg font-semibold text-marinho-900">{processo.protocolo}</p>
            <h2 className="text-base font-semibold text-grafite-800">{processo.titulo}</h2>
            <p className="text-sm text-grafite-600">
              {unidade?.sigla} · {processo.municipio} · enviado em {formatarData(processo.abertura)} ({diasCorridosEntre(processo.abertura, HOJE)} dias na fila)
            </p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href={`/processos/${processo.id}`}>
              Abrir página <ExternalLink aria-hidden />
            </Link>
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BadgeEstado estado={processo.estado} nivelTriagem={processo.nivelTriagem} prazo={processo.prazoEstado} />
          {processo.situacaoPrioridade === "critica_provisoria" || (nivel ?? 1) >= 2 ? (
            <>
              <BadgePrioridade prioridade={processo.prioridade} />
              <BadgeSituacaoPrioridade processo={processo} />
            </>
          ) : null}
          <TextoUrgencia urgencia={processo.urgenciaInformada} />
        </div>
      </header>

      <section aria-label="Resumo do pedido" className="space-y-3">
        <p className="text-sm leading-6 whitespace-pre-line text-grafite-800">{processo.descricao}</p>
        <dl className="grid gap-3 sm:grid-cols-3">
          <CampoInfo rotulo="Tipo">{TIPOS_DEMANDA[processo.tipo]}</CampoInfo>
          <CampoInfo rotulo="Fluxo sugerido">
            {processo.fluxo} · {FLUXOS[processo.fluxo].nome}
          </CampoInfo>
          <CampoInfo rotulo="Prazo externo">
            {processo.prazoExterno ? <Prazo data={processo.prazoExterno.data} natureza={processo.prazoExterno.natureza} /> : "Nenhum"}
          </CampoInfo>
          <CampoInfo rotulo="Unidade beneficiada">{unidadePorId(processo.unidadeBeneficiadaId)?.sigla}</CampoInfo>
          <CampoInfo rotulo="Autor">{autor ? `${autor.posto} ${autor.nome}` : "—"}</CampoInfo>
          <CampoInfo rotulo="Documentos">{docs.length ? `${docs.length} anexado(s)` : "Nenhum anexado"}</CampoInfo>
        </dl>
        {faltando.length ? (
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-ouro-700">
            <FileWarning className="size-4" aria-hidden /> Documentos mínimos faltando: {faltando.join(", ")}
          </p>
        ) : null}
        {docs.length ? (
          <ul className="space-y-2">
            {docs.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-prata-300 p-2.5">
                <span className="min-w-0">
                  <span className="block font-mono text-xs break-all text-marinho-900">{nomeExibido(d, processo)}</span>
                  <span className="block text-xs text-grafite-600">
                    {d.tipo} · original: {d.nomeOriginal}
                  </span>
                </span>
                <AcoesDocumento doc={d} processo={processo} />
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {historico.length ? (
        <section aria-label="Histórico dos níveis" className="rounded-lg bg-prata-100 p-3">
          <h3 className="mb-2 text-xs font-semibold tracking-wide text-grafite-600 uppercase">Histórico da triagem</h3>
          <ol className="space-y-1.5 text-sm">
            {historico.map((e) => (
              <li key={e.id} className="flex flex-wrap gap-x-2">
                <CircleCheck className="mt-0.5 size-4 text-verde-700" aria-hidden />
                <span className="font-medium text-grafite-800">{e.titulo}</span>
                <span className="text-grafite-600">
                  {usuarioPorId(e.autorId)?.nome} · {formatarDataHora(e.data)}
                </span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {devolvida ? (
        <section aria-label="Pendências da devolução" className="space-y-3">
          <Aviso tom={vencida ? "erro" : "alerta"} titulo={vencida ? "Prazo de complementação vencido" : "Aguardando a unidade complementar"} icone={Undo2}>
            {ext.pendencias?.length ? (
              <ul className="list-disc pl-4">
                {ext.pendencias.map((p) => (
                  <li key={p.id}>
                    {p.descricao} · {p.responsavel} · até {formatarData(p.prazo)}
                  </li>
                ))}
              </ul>
            ) : (
              <p>{processo.motivoEstado}</p>
            )}
            <p className="mt-1">A complementação volta ao nível 1 para nova conferência (08 V-10).</p>
          </Aviso>
          {chefia && vencida ? (
            <DialogoMotivo
              gatilho={
                <Button variant="outline">
                  <XCircle aria-hidden /> Não aceitar · complementação não apresentada
                </Button>
              }
              titulo="Não aceitar por falta de complementação"
              rotuloConfirmar="Registrar não aceitação"
              onConfirmar={(m) => ops.naoAceitar(processo, m)}
            />
          ) : null}
        </section>
      ) : null}

      {!devolvida && nivel === 1 ? <Nivel1 key={`n1-${processo.id}`} processo={processo} perfil={sessao.perfil} /> : null}
      {!devolvida && nivel === 2 ? <Nivel2 key={`n2-${processo.id}`} processo={processo} perfil={sessao.perfil} /> : null}
      {!devolvida && nivel === 3 ? <Nivel3 key={`n3-${processo.id}`} processo={processo} perfil={sessao.perfil} aoAceitar={aoAceitar} /> : null}

      {chefia && !devolvida && processo.situacaoPrioridade !== "critica_provisoria" ? (
        <div className="border-t border-prata-100 pt-4">
          <DialogoMotivo
            gatilho={
              <Button variant="destructive">
                <OctagonAlert aria-hidden /> Aplicar crítica provisória
              </Button>
            }
            titulo="Aplicar prioridade crítica provisória"
            descricao="Somente em risco imediato (D05). A prioridade fica crítica até a manifestação do CPOF."
            rotuloConfirmar="Aplicar crítica provisória"
            efeito={`O CPOF será avisado e terá 2 dias úteis para ratificar (até ${formatarData(somarDiasUteis(HOJE, 2))}). Sem manifestação, a prioridade continua crítica (D06).`}
            onConfirmar={(m) => ops.criticaProvisoria(processo, m)}
          />
        </div>
      ) : null}
    </Entrada>
  )
}

export function CartaoAceito({ numero, id, aoFechar }: { numero: string; id: string; aoFechar: () => void }) {
  return (
    <Entrada className="faixa-marinho superficie-marinho relative overflow-hidden rounded-xl p-6 text-white">
      <div className="grade-sutil pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative space-y-3" role="status">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-verde-100 px-2.5 py-0.5 text-xs font-semibold text-verde-700">
          <CircleCheck className="size-3.5" aria-hidden /> Aceita como processo DPE
        </span>
        <p className="text-sm text-celeste-200">Número gerado (imutável, D04)</p>
        <p className="font-mono text-3xl font-semibold tracking-tight">{numero}</p>
        <p className="text-sm text-prata-300">A prioridade fica “aguardando homologação” do CPOF. O responsável principal foi avisado.</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Button asChild className="bg-ouro-500 text-marinho-900 hover:bg-ouro-500/90">
            <Link href={`/processos/${id}`}>Abrir processo</Link>
          </Button>
          <Button variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10" onClick={aoFechar}>
            Voltar à fila
          </Button>
        </div>
      </div>
    </Entrada>
  )
}

