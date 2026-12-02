"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import {
  AlarmClock,
  Bell,
  BellRing,
  CalendarClock,
  CheckCheck,
  CircleCheck,
  ClipboardCheck,
  Copy,
  Eye,
  FileText,
  Hourglass,
  Inbox,
  Link2Off,
  Lock,
  Mail,
  OctagonAlert,
  RefreshCw,
  Send,
  ShieldCheck,
  Smartphone,
  TriangleAlert,
  UserPlus,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Aviso, Bloco, CabecalhoPagina, EstadoVazio } from "@/components/dpe/comuns"
import { Entrada, NumeroAnimado } from "@/components/dpe/movimento"
import { diasCorridosEntre, formatarData } from "@/lib/dominio/regras"
import { PERFIS_EXTERNOS, type Notificacao } from "@/lib/dominio/tipos"
import { useArmazem } from "@/lib/estado/armazem"
import { cn } from "@/lib/utils"
import { ICONES_CANAL, NotaPrivacidade, PreviaEmail, PreviaPush, PreviaTelegram } from "./previa-canais"

// ------------------------------------------------------------------ Categorias

const CATEGORIAS: { id: string; rotulo: string; icone: LucideIcon; teste: (t: string) => boolean }[] = [
  { id: "prioridade", rotulo: "Prioridade", icone: OctagonAlert, teste: (t) => t.includes("prioridade") || t.includes("ratificar") },
  { id: "prazo", rotulo: "Prazo", icone: AlarmClock, teste: (t) => t.includes("prazo") },
  { id: "inatividade", rotulo: "Processo parado", icone: Hourglass, teste: (t) => t.includes("parado") },
  { id: "atribuicao", rotulo: "Atribuição", icone: UserPlus, teste: (t) => t.includes("atribuição") },
  { id: "medicao", rotulo: "Medição", icone: ClipboardCheck, teste: (t) => t.includes("medição") },
  { id: "vistoria", rotulo: "Vistoria", icone: CalendarClock, teste: (t) => t.includes("vistoria") },
  { id: "nc", rotulo: "Não conformidade", icone: TriangleAlert, teste: (t) => t.includes("não conformidade") },
  { id: "solicitacao", rotulo: "Solicitação", icone: FileText, teste: (t) => t.includes("solicitação") },
]
const OUTROS = { id: "outros", rotulo: "Outros", icone: Bell, teste: () => true }

function categoria(n: Notificacao) {
  const t = n.tipo.toLowerCase()
  return CATEGORIAS.find((c) => c.teste(t)) ?? OUTROS
}

function rotuloDia(iso: string, hoje: string) {
  const d = diasCorridosEntre(iso.slice(0, 10), hoje)
  const data = formatarData(iso)
  const semana = new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "long" })
  if (d === 0) return `Hoje · ${data}`
  if (d === 1) return `Ontem · ${data}`
  return `${semana.charAt(0).toUpperCase()}${semana.slice(1)} · ${data}`
}

// ------------------------------------------------------------------ Preferências

const OBRIGATORIOS = [
  { rotulo: "Prioridade crítica ou crítica provisória", canais: "Painel, celular e e-mail" },
  { rotulo: "Prazo vencido", canais: "Painel, celular e e-mail" },
  { rotulo: "Nova atribuição de tarefa ou processo", canais: "Painel, celular e e-mail" },
  { rotulo: "Não conformidade crítica", canais: "Painel, celular e e-mail" },
  { rotulo: "Processo escalonado por inatividade", canais: "Painel e e-mail" },
]

const OPCIONAIS = [
  { id: "resumo", rotulo: "Resumo diário por e-mail dos avisos não urgentes", detalhe: "Um único e-mail por dia (RF-123)" },
  { id: "tarefa3d", rotulo: "Lembrete de tarefa a vencer em 3 dias", detalhe: "Painel" },
  { id: "documento", rotulo: "Documento novo em processo que acompanho", detalhe: "Painel e resumo diário" },
  { id: "comunicacao", rotulo: "Comunicação respondida", detalhe: "Painel e resumo diário" },
  { id: "vistoria", rotulo: "Vistoria agendada para o dia seguinte", detalhe: "Painel e celular" },
  { id: "licao", rotulo: "Lição publicada na minha disciplina", detalhe: "Painel" },
]

function gerarCodigo() {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  return `DPE-${Array.from({ length: 6 }, () => letras[Math.floor(Math.random() * letras.length)]).join("")}`
}

function Preferencias({ exemplo }: { exemplo?: Notificacao }) {
  const { usuario, sessao, registrarAuditoria } = useArmazem()
  const externo = PERFIS_EXTERNOS.includes(sessao.perfil)
  const [opcionais, setOpcionais] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(OPCIONAIS.map((o) => [o.id, true])),
  )
  const [push, setPush] = useState<"inativo" | "pedindo" | "ativo">("inativo")
  const [telegram, setTelegram] = useState<{ situacao: "desvinculado" | "codigo" | "vinculado"; codigo?: string }>({
    situacao: "desvinculado",
  })

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <Bloco titulo="Quais avisos receber" descricao="Avisos obrigatórios não podem ser desativados (M15)." icone={BellRing} indice={0}>
        <h3 className="mb-2 text-xs font-semibold tracking-[0.08em] text-grafite-600 uppercase">Obrigatórios</h3>
        <ul className="divide-y divide-prata-100">
          {OBRIGATORIOS.map((o) => (
            <li key={o.rotulo} className="flex items-center justify-between gap-3 py-2.5">
              <span className="min-w-0">
                <span className="block text-sm text-grafite-800">{o.rotulo}</span>
                <span className="flex items-center gap-1 text-xs text-grafite-600">
                  <Lock className="size-3" aria-hidden /> Obrigatório · {o.canais}
                </span>
              </span>
              <Switch checked disabled aria-label={`${o.rotulo}: obrigatório, não pode ser desativado`} />
            </li>
          ))}
        </ul>
        <h3 className="mt-5 mb-2 text-xs font-semibold tracking-[0.08em] text-grafite-600 uppercase">Opcionais</h3>
        <ul className="divide-y divide-prata-100">
          {OPCIONAIS.filter((o) => !(externo && o.id === "licao")).map((o) => (
            <li key={o.id} className="flex items-center justify-between gap-3 py-2.5">
              <Label htmlFor={`pref-${o.id}`} className="block min-w-0 font-normal">
                <span className="block text-sm text-grafite-800">{o.rotulo}</span>
                <span className="block text-xs text-grafite-600">{o.detalhe}</span>
              </Label>
              <Switch
                id={`pref-${o.id}`}
                checked={opcionais[o.id]}
                onCheckedChange={(v) => {
                  setOpcionais((x) => ({ ...x, [o.id]: v }))
                  registrarAuditoria("notificacao.preferencia", "Preferências de aviso", `${o.rotulo}: ${v ? "ativado" : "desativado"}`)
                }}
              />
            </li>
          ))}
        </ul>
      </Bloco>

      <div className="space-y-5">
        <Bloco titulo="Aviso no celular" descricao="Pelo aplicativo instalável, sem custo por mensagem, só para urgentes (RF-123A)." icone={Smartphone} indice={1}>
          {push === "ativo" ? (
            <div className="space-y-3">
              <Aviso tom="sucesso" icone={CircleCheck} titulo="Ativado neste aparelho (simulado)">
                Você recebe prioridade crítica, prazo vencido, nova atribuição e NC crítica.
              </Aviso>
              {exemplo ? <PreviaPush n={exemplo} /> : null}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toast.info(exemplo ? `Plataforma DPE · ${exemplo.processoNumero} · ${exemplo.tipo}` : "Aviso de teste")}
                >
                  <BellRing aria-hidden /> Enviar aviso de teste
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setPush("inativo")
                    registrarAuditoria("notificacao.push", "Aviso no celular", "Desativado neste aparelho")
                  }}
                >
                  Desativar neste aparelho
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-grafite-800">
                O navegador pede sua permissão. Você pode desativar depois, aqui ou nas configurações do aparelho.
              </p>
              <Button
                disabled={push === "pedindo"}
                onClick={() => {
                  setPush("pedindo")
                  window.setTimeout(() => {
                    setPush("ativo")
                    registrarAuditoria("notificacao.push", "Aviso no celular", "Ativado neste aparelho (simulado)")
                    toast.success("Aviso no celular ativado (simulação)")
                  }, 700)
                }}
              >
                {push === "pedindo" ? (
                  <>
                    <RefreshCw className="motion-safe:animate-spin" aria-hidden /> Aguardando permissão…
                  </>
                ) : (
                  <>
                    <Smartphone aria-hidden /> Ativar aviso no celular
                  </>
                )}
              </Button>
            </div>
          )}
          <p className="mt-3 rounded-lg bg-prata-100 p-3 text-xs text-grafite-800">
            <strong>iPhone e iPad:</strong> o aviso só funciona com o aplicativo adicionado à Tela de Início (Compartilhar ›
            Adicionar à Tela de Início) e aberto por esse ícone.
          </p>
        </Bloco>

        <Bloco titulo="Telegram" descricao="Canal adicional e opcional, vinculado por você mesmo (RF-123B)." icone={Send} indice={2}>
          {telegram.situacao === "vinculado" ? (
            <div className="space-y-3">
              <Aviso tom="sucesso" icone={CircleCheck} titulo="Telegram vinculado (simulado)">
                Conversa privada com o bot da plataforma. Desvincular interrompe os envios na hora.
              </Aviso>
              {exemplo ? <PreviaTelegram n={exemplo} /> : null}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setTelegram({ situacao: "desvinculado" })
                  registrarAuditoria("notificacao.telegram", "Telegram", "Telegram desvinculado")
                  toast.success("Telegram desvinculado. Nenhum aviso será enviado por ele.")
                }}
              >
                <Link2Off aria-hidden /> Desvincular Telegram
              </Button>
            </div>
          ) : telegram.situacao === "codigo" && telegram.codigo ? (
            <div className="space-y-3">
              <p className="text-sm text-grafite-800">Código de uso único, válido por 10 minutos:</p>
              <div className="flex items-center gap-2">
                <code className="rounded-lg bg-marinho-900 px-4 py-2 font-mono text-lg font-semibold tracking-[0.2em] text-white">
                  {telegram.codigo}
                </code>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Copiar código"
                  onClick={() => {
                    void navigator.clipboard?.writeText(telegram.codigo ?? "")
                    toast.success("Código copiado")
                  }}
                >
                  <Copy aria-hidden />
                </Button>
              </div>
              <ol className="list-decimal space-y-1 pl-5 text-sm text-grafite-800">
                <li>
                  No Telegram, abra uma <strong>conversa privada</strong> com <span className="font-mono">@DpePmroDemoBot</span> (fictício).
                </li>
                <li>
                  Envie <span className="font-mono">/start {telegram.codigo}</span>.
                </li>
                <li>A plataforma confirma a vinculação aqui.</li>
              </ol>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    setTelegram({ situacao: "vinculado" })
                    registrarAuditoria("notificacao.telegram", "Telegram", "Telegram vinculado em conversa privada (simulado)")
                    toast.success("Telegram vinculado (simulação)")
                  }}
                >
                  <CheckCheck aria-hidden /> Simular confirmação do bot
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setTelegram({ situacao: "desvinculado" })}>
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <ul className="space-y-1.5 text-sm text-grafite-800">
                <li className="flex gap-2">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-verde-700" aria-hidden /> Só conversa privada; nada é enviado a grupos.
                </li>
                <li className="flex gap-2">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-verde-700" aria-hidden /> Só avisa e abre a plataforma; não registra aprovação, ciência ou resposta.
                </li>
                <li className="flex gap-2">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-verde-700" aria-hidden /> Leva só o número do processo e o tipo do evento.
                </li>
              </ul>
              <Button
                onClick={() => {
                  setTelegram({ situacao: "codigo", codigo: gerarCodigo() })
                  registrarAuditoria("notificacao.telegram", "Telegram", "Código de vinculação gerado")
                }}
              >
                <Send aria-hidden /> Vincular Telegram
              </Button>
            </div>
          )}
          <p className="mt-3 text-xs text-grafite-600">
            O uso do Telegram depende de aprovação da segurança institucional; na produção fica desligado até lá. Sem
            Telegram, você recebe os mesmos avisos pelos outros canais.
          </p>
        </Bloco>

        <Bloco titulo="E-mail" descricao={`Avisos urgentes na hora e resumo diário dos demais para ${usuario.email}.`} icone={Mail} indice={3}>
          {exemplo ? <PreviaEmail n={exemplo} email={usuario.email} /> : <p className="text-sm text-grafite-600">Sem aviso para exemplificar.</p>}
          <div className="mt-3">
            <NotaPrivacidade />
          </div>
        </Bloco>
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ Tela

export function TelaNotificacoes() {
  const { dados, usuario, hoje, atualizar, registrarAuditoria } = useArmazem()
  const [filtro, setFiltro] = useState<"todas" | "nao_lidas" | "urgentes">("todas")
  const [tipo, setTipo] = useState("todos")

  const minhas = useMemo(
    () => dados.notificacoes.filter((n) => n.usuarioId === usuario.id).sort((a, b) => (a.data < b.data ? 1 : -1)),
    [dados.notificacoes, usuario.id],
  )
  const naoLidas = minhas.filter((n) => !n.lida).length
  const urgentes = minhas.filter((n) => n.urgente && !n.lida).length
  const categoriasPresentes = CATEGORIAS.filter((c) => minhas.some((n) => categoria(n).id === c.id))

  const lista = minhas.filter((n) => {
    if (filtro === "nao_lidas" && n.lida) return false
    if (filtro === "urgentes" && !n.urgente) return false
    if (tipo !== "todos" && categoria(n).id !== tipo) return false
    return true
  })
  const porDia = lista.reduce<Record<string, Notificacao[]>>((acc, n) => {
    ;(acc[n.data.slice(0, 10)] ??= []).push(n)
    return acc
  }, {})
  const exemplo = minhas.find((n) => n.urgente) ?? minhas[0]

  const marcar = (n: Notificacao, lida: boolean) => {
    atualizar((d) => ({ ...d, notificacoes: d.notificacoes.map((x) => (x.id === n.id ? { ...x, lida } : x)) }))
  }

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        faixa
        trilha={[{ rotulo: "Início", href: "/inicio" }, { rotulo: "Notificações" }]}
        titulo={
          <span className="inline-flex items-center gap-2.5">
            <Bell className="size-6 text-ouro-500" aria-hidden /> Notificações
          </span>
        }
        descricao="Todos os avisos chegam aqui. Fora da plataforma, e-mail, celular e Telegram levam só o número do processo e o tipo do evento."
      >
        <ul className="mt-6 grid grid-cols-3 gap-3 sm:max-w-xl">
          {[
            { rotulo: "não lidas", valor: naoLidas, icone: Inbox },
            { rotulo: "urgentes não lidas", valor: urgentes, icone: OctagonAlert },
            { rotulo: "no total", valor: minhas.length, icone: Bell },
          ].map(({ rotulo, valor, icone: Icone }, i) => (
            <li key={rotulo}>
              <Entrada indice={i} className="vidro rounded-xl px-3 py-3 sm:px-4">
                <Icone className="mb-1 size-4 text-ouro-500" aria-hidden />
                <NumeroAnimado valor={valor} className="block text-2xl leading-7 font-semibold text-white" />
                <span className="block text-xs text-celeste-200">{rotulo}</span>
              </Entrada>
            </li>
          ))}
        </ul>
      </CabecalhoPagina>

      <Tabs defaultValue="caixa" className="gap-4">
        <TabsList className="elev-1 h-auto! w-full flex-wrap justify-start gap-1 bg-white p-1 sm:w-fit">
          <TabsTrigger value="caixa" className="h-9 flex-none px-3 text-grafite-600 data-active:bg-marinho-900 data-active:text-white data-[state=active]:bg-marinho-900 data-[state=active]:text-white">
            <Inbox aria-hidden /> Caixa de avisos
          </TabsTrigger>
          <TabsTrigger value="preferencias" className="h-9 flex-none px-3 text-grafite-600 data-active:bg-marinho-900 data-active:text-white data-[state=active]:bg-marinho-900 data-[state=active]:text-white">
            <BellRing aria-hidden /> Preferências e canais
          </TabsTrigger>
        </TabsList>

        <TabsContent value="caixa" className="space-y-4">
          <div className="elev-1 flex flex-wrap items-end gap-3 rounded-xl bg-white p-3">
            <ToggleGroup
              type="single"
              variant="outline"
              value={filtro}
              onValueChange={(v) => v && setFiltro(v as typeof filtro)}
              aria-label="Filtrar avisos"
            >
              <ToggleGroupItem value="todas" className="px-3">
                Todas
              </ToggleGroupItem>
              <ToggleGroupItem value="nao_lidas" className="px-3">
                Não lidas ({naoLidas})
              </ToggleGroupItem>
              <ToggleGroupItem value="urgentes" className="px-3">
                <OctagonAlert aria-hidden /> Urgentes
              </ToggleGroupItem>
            </ToggleGroup>
            <div className="min-w-44 space-y-1">
              <Label htmlFor="filtro-tipo-notif" className="text-xs text-grafite-600">
                Tipo
              </Label>
              <Select value={tipo} onValueChange={setTipo}>
                <SelectTrigger id="filtro-tipo-notif" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os tipos</SelectItem>
                  {categoriasPresentes.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.rotulo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="ghost"
              className="ml-auto text-royal-600"
              disabled={!naoLidas}
              onClick={() => {
                atualizar((d) => ({
                  ...d,
                  notificacoes: d.notificacoes.map((n) => (n.usuarioId === usuario.id ? { ...n, lida: true } : n)),
                }))
                registrarAuditoria("notificacao.ler_todas", "Notificações", `${naoLidas} avisos marcados como lidos`)
              }}
            >
              <CheckCheck aria-hidden /> Marcar todas como lidas
            </Button>
          </div>

          <p className="sr-only" aria-live="polite">
            {lista.length} avisos exibidos
          </p>

          {lista.length === 0 ? (
            <EstadoVazio
              icone={Inbox}
              titulo={minhas.length ? "Nenhum aviso para este filtro" : "Você não tem avisos"}
              descricao={minhas.length ? "Troque o filtro para ver os demais avisos." : "Quando algo exigir sua atenção, o aviso aparece aqui."}
            />
          ) : (
            <div className="space-y-6">
              {Object.entries(porDia).map(([dia, itens], gi) => (
                <section key={dia} aria-labelledby={`dia-${dia}`}>
                  <h2 id={`dia-${dia}`} className="mb-2 text-sm font-semibold text-marinho-900">
                    {rotuloDia(dia, hoje)}
                  </h2>
                  <ul className="space-y-2">
                    {itens.map((n, i) => {
                      const cat = categoria(n)
                      const Icone = cat.icone
                      return (
                        <li key={n.id}>
                          <Entrada
                            indice={gi + i}
                            className={cn(
                              "card-interativo relative flex flex-col gap-3 rounded-xl border bg-white p-4 sm:flex-row sm:items-start",
                              n.lida ? "border-prata-300" : "border-royal-600/40 bg-celeste-200/20",
                            )}
                          >
                            {!n.lida ? <span className="absolute top-4 bottom-4 left-0 w-1 rounded-r bg-royal-600" aria-hidden /> : null}
                            <span
                              className={cn(
                                "grid size-10 shrink-0 place-items-center rounded-lg",
                                n.urgente ? "bg-vermelho-100 text-vermelho-700" : "bg-prata-100 text-marinho-700",
                              )}
                            >
                              <Icone className="size-5" aria-hidden />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                {n.urgente ? (
                                  <span className="inline-flex items-center gap-1 rounded bg-vermelho-700 px-1.5 py-0.5 font-semibold text-white">
                                    <OctagonAlert className="size-3" aria-hidden /> Urgente
                                  </span>
                                ) : null}
                                {n.lida ? (
                                  <span className="inline-flex items-center gap-1 text-grafite-600">
                                    <Eye className="size-3" aria-hidden /> Lida
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 font-semibold text-royal-600">
                                    <span className="size-2 rounded-full bg-royal-600" aria-hidden /> Não lida
                                  </span>
                                )}
                                <span className="text-grafite-600">{cat.rotulo}</span>
                                <time dateTime={n.data} className="ml-auto text-grafite-600 tabular">
                                  {n.data.slice(11, 16)}
                                </time>
                              </div>
                              <p className={cn("mt-1 text-sm text-grafite-800", !n.lida && "font-semibold")}>{n.tipo}</p>
                              <p className="font-mono text-xs text-grafite-600">{n.processoNumero}</p>
                              <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Canais deste aviso">
                                {n.canais.map((c) => {
                                  const C = ICONES_CANAL[c]
                                  const IconeCanal = C.icone
                                  return (
                                    <li
                                      key={c}
                                      className="inline-flex items-center gap-1 rounded-md bg-prata-100 px-1.5 py-0.5 text-[0.7rem] font-medium text-grafite-800 ring-1 ring-prata-300"
                                    >
                                      <IconeCanal className="size-3" aria-hidden /> {C.rotulo}
                                    </li>
                                  )
                                })}
                              </ul>
                            </div>
                            <div className="flex flex-wrap gap-1.5 sm:flex-col sm:items-end">
                              {n.processoId ? (
                                <Button asChild size="sm">
                                  <Link href={`/processos/${n.processoId}`} onClick={() => marcar(n, true)}>
                                    Abrir<span className="sr-only"> {n.processoNumero}</span>
                                  </Link>
                                </Button>
                              ) : null}
                              <Button size="sm" variant="outline" onClick={() => marcar(n, !n.lida)}>
                                {n.lida ? "Marcar como não lida" : "Marcar como lida"}
                              </Button>
                              {n.canais.some((c) => c !== "painel") ? (
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button size="sm" variant="ghost" className="text-royal-600">
                                      Ver fora da plataforma
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
                                    <DialogHeader>
                                      <DialogTitle>Como este aviso chega fora da plataforma</DialogTitle>
                                      <DialogDescription>
                                        Só número do processo e tipo do evento; o conteúdo completo exige login (D35).
                                      </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-3">
                                      {n.canais.includes("email") ? <PreviaEmail n={n} email={usuario.email} /> : null}
                                      {n.canais.includes("push") ? <PreviaPush n={n} /> : null}
                                      {n.canais.includes("telegram") ? <PreviaTelegram n={n} /> : null}
                                    </div>
                                  </DialogContent>
                                </Dialog>
                              ) : null}
                            </div>
                          </Entrada>
                        </li>
                      )
                    })}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="preferencias">
          <Preferencias exemplo={exemplo} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
