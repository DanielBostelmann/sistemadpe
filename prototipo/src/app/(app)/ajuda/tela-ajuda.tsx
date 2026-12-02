"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  BookA,
  CircleDot,
  Compass,
  FlaskConical,
  Keyboard,
  LifeBuoy,
  LogIn,
  RotateCcw,
  Shuffle,
  WifiOff,
} from "lucide-react"
import { toast } from "sonner"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { BadgeEstado, BadgePrioridade, BadgeRevisaoPrioridade, BadgeSituacaoPrioridade } from "@/components/dpe/badges"
import { Bloco, CabecalhoPagina } from "@/components/dpe/comuns"
import { DialogoConfirmar } from "@/components/admin/dialogo-confirmar"
import { GRUPOS_PERFIL, INFO_PERFIS } from "@/components/admin/perfis-info"
import { podeAcessar } from "@/lib/dominio/navegacao"
import { ESTADOS, PERFIS, PRIORIDADES, type Estado, type Perfil, type Prioridade, type Processo } from "@/lib/dominio/tipos"
import { useArmazem } from "@/lib/estado/armazem"
import { cn } from "@/lib/utils"

const SECOES = [
  { id: "guia", rotulo: "Guia por perfil", icone: Compass },
  { id: "estados", rotulo: "Estados e prioridades", icone: CircleDot },
  { id: "glossario", rotulo: "Glossário", icone: BookA },
  { id: "atalhos", rotulo: "Atalhos", icone: Keyboard },
  { id: "prototipo", rotulo: "Como usar o protótipo", icone: FlaskConical },
]

/** Explicação curta dos 13 estados de D10. */
const EXPLICA_ESTADO: Record<Estado, string> = {
  rascunho: "A solicitação foi começada, mas ainda não foi enviada.",
  enviado: "A unidade enviou; aguarda o início da triagem.",
  devolvido: "A triagem pediu complemento à unidade, com motivo e prazo.",
  em_triagem: "A DPE analisa a solicitação em até 3 níveis (documental, técnico e Chefia).",
  ativo: "Aceito: tem número DPE e está sendo trabalhado.",
  aguardando_interno: "Parado à espera de outra ação da própria DPE, com motivo e prazo.",
  aguardando_demandante: "À espera da unidade demandante, com motivo e prazo. Não conta como inatividade.",
  aguardando_externo: "À espera de órgão ou setor externo, com motivo e prazo. Não conta como inatividade.",
  suspenso: "Pausado por decisão da Chefia, com motivo e data de revisão.",
  sobrestado: "Pausado por depender de outro fato ou processo, com motivo e data de revisão.",
  cancelado: "Encerrado sem conclusão, por decisão da Chefia, com motivo.",
  encerrado: "Concluído, com o checklist de encerramento cumprido.",
  arquivado: "Guardado para consulta; não recebe mais trabalho.",
}

const EXPLICA_PRIORIDADE: Record<Prioridade, string> = {
  critica: "Risco à vida, à segurança ou prazo judicial. Pode ser marcada como provisória e ratificada pelo CPOF em 2 dias úteis (D06).",
  alta: "Impacto relevante no serviço ou prazo externo próximo.",
  media: "Necessidade real sem urgência imediata.",
  baixa: "Melhoria que pode aguardar.",
}

const P = (x: Partial<Processo>) => x as Processo

/** Anexo C do PRD, com alguns termos de domínio usados nas telas. */
const GLOSSARIO: { termo: string; definicao: string; fonte: string }[] = [
  { termo: "Demanda", definicao: "Solicitação ainda sujeita a triagem e aceitação.", fonte: "Anexo C" },
  { termo: "Processo DPE", definicao: "Registro interno estruturado criado depois da aceitação, com número DPE-AAAA-MM-NNNN.", fonte: "Anexo C, D04" },
  { termo: "Processo SEI", definicao: "Processo administrativo oficial referenciado pela plataforma.", fonte: "Anexo C" },
  { termo: "Macrofase", definicao: "Grande etapa do ciclo de vida do processo.", fonte: "Anexo C" },
  { termo: "Estado", definicao: "Condição operacional transversal, como ativo ou suspenso. A fase técnica aparece separada.", fonte: "Anexo C, D10" },
  { termo: "Tarefa", definicao: "Unidade de trabalho atribuível e com prazo.", fonte: "Anexo C" },
  { termo: "Marco", definicao: "Evento relevante sem duração.", fonte: "Anexo C" },
  { termo: "Entrega", definicao: "Produto técnico produzido por uma disciplina.", fonte: "Anexo C" },
  { termo: "Documento lógico", definicao: "Identidade conceitual que reúne as versões de um documento.", fonte: "Anexo C" },
  { termo: "Versão vigente", definicao: "Revisão autorizada para uso atual.", fonte: "Anexo C" },
  { termo: "NC", definicao: "Não conformidade que requer tratamento e verificação.", fonte: "Anexo C" },
  { termo: "Linha de base", definicao: "Versão aprovada do cronograma ou orçamento, usada para comparação.", fonte: "Anexo C" },
  { termo: "Glosa", definicao: "Parcela não reconhecida na medição, conforme a regra aplicável.", fonte: "Anexo C" },
  { termo: "RPO", definicao: "Perda máxima de dados tolerada, medida em tempo (meta: 1 hora).", fonte: "Anexo C, D28" },
  { termo: "RTO", definicao: "Tempo alvo para restaurar o serviço (meta: 8 horas úteis).", fonte: "Anexo C, D28" },
  { termo: "Patrocinador", definicao: "Servidor da DPE que solicita e responde por um acesso externo.", fonte: "D42" },
  { termo: "Crítica provisória", definicao: "Prioridade crítica aplicada pela DPE antes da ratificação do CPOF, em até 2 dias úteis.", fonte: "D06" },
  { termo: "Lição aprendida", definicao: "Registro de situação, causa e recomendação, publicado após revisão da Chefia.", fonte: "D44" },
]

const ATALHOS: { teclas: string[]; acao: string }[] = [
  { teclas: ["Ctrl", "K"], acao: "Abre a busca global (no Mac, ⌘ K). Busca processos por número DPE, SEI, unidade ou palavra e as telas do seu perfil." },
  { teclas: ["Tab"], acao: "Na primeira vez, mostra “Pular para o conteúdo”. Depois, avança entre links, botões e campos." },
  { teclas: ["Shift", "Tab"], acao: "Volta ao item anterior." },
  { teclas: ["Enter"], acao: "Aciona o botão ou link focado; no organograma, abre o detalhe da unidade." },
  { teclas: ["Espaço"], acao: "Marca caixas e chaves; no organograma, expande ou recolhe o nó." },
  { teclas: ["Esc"], acao: "Fecha diálogos, painéis laterais e a busca." },
  { teclas: ["↑", "↓", "→", "←"], acao: "Na lista do organograma: percorrer, expandir e recolher. Home e End vão ao início e ao fim." },
  { teclas: ["Ctrl", "roda do mouse"], acao: "Zoom no diagrama do organograma." },
]

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="inline-flex min-w-7 items-center justify-center rounded-md border border-grafite-600/50 bg-white px-1.5 py-0.5 font-sans text-xs font-semibold text-marinho-900 shadow-[0_1px_0_var(--color-prata-300)]">
      {children}
    </kbd>
  )
}

export function TelaAjuda() {
  const { sessao, trocarPerfil, restaurar, preferencias, definirPreferencias } = useArmazem()
  const router = useRouter()
  const perfis = Object.keys(PERFIS) as Perfil[]

  const verComo = (p: Perfil, href?: string) => {
    trocarPerfil(p)
    toast.success(`Agora você vê a plataforma como: ${PERFIS[p]}`)
    router.push(href ?? "/inicio")
  }

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        faixa
        trilha={[{ rotulo: "Início", href: "/inicio" }, { rotulo: "Ajuda" }]}
        titulo={
          <span className="inline-flex items-center gap-2.5">
            <LifeBuoy className="size-6 text-ouro-500" aria-hidden /> Ajuda
          </span>
        }
        descricao="Guia rápido de cada perfil, significado dos estados e prioridades, glossário, atalhos e como usar este protótipo."
      >
        <nav aria-label="Seções da ajuda" className="mt-5">
          <ul className="flex flex-wrap gap-2">
            {SECOES.map(({ id, rotulo, icone: Icone }) => (
              <li key={id}>
                <a href={`#${id}`} className="vidro inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-white transition-colors duration-100 hover:bg-white/15">
                  <Icone className="size-4 text-ouro-500" aria-hidden /> {rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </CabecalhoPagina>

      <section id="guia" aria-labelledby="titulo-guia" className="scroll-mt-24 space-y-3">
        <h2 id="titulo-guia" className="text-lg font-semibold text-marinho-900">
          Guia rápido por perfil
        </h2>
        <p className="text-sm text-grafite-600">
          O seu perfil atual é <strong className="text-grafite-800">{PERFIS[sessao.perfil]}</strong> e já vem aberto. Os
          demais mostram o que cada pessoa faz e onde clicar.
        </p>
        {GRUPOS_PERFIL.map((g, gi) => (
          <Bloco key={g.id} titulo={g.titulo} descricao={g.descricao} indice={gi}>
            <Accordion type="multiple" defaultValue={[sessao.perfil]} className="divide-y divide-prata-100">
              {perfis
                .filter((p) => INFO_PERFIS[p].grupo === g.id)
                .map((p) => {
                  const info = INFO_PERFIS[p]
                  const Icone = info.icone
                  const atual = p === sessao.perfil
                  return (
                    <AccordionItem key={p} value={p} className="border-0">
                      <AccordionTrigger className="py-3 hover:no-underline">
                        <span className="flex min-w-0 items-center gap-3 text-left">
                          <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", atual ? "bg-marinho-900 text-ouro-500" : "bg-prata-100 text-marinho-700")}>
                            <Icone className="size-4.5" aria-hidden />
                          </span>
                          <span className="min-w-0">
                            <span className="flex flex-wrap items-center gap-2 font-semibold text-marinho-900">
                              {PERFIS[p]}
                              {atual ? (
                                <span className="rounded bg-ouro-500 px-1.5 py-0.5 text-[0.7rem] font-bold text-marinho-900">seu perfil</span>
                              ) : null}
                            </span>
                            <span className="block text-sm font-normal text-grafite-600">{info.resumo}</span>
                          </span>
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="pb-4 pl-12">
                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <h3 className="mb-1.5 text-xs font-semibold tracking-[0.08em] text-grafite-600 uppercase">O que faz</h3>
                            <ul className="list-disc space-y-1 pl-4 text-sm text-grafite-800">
                              {info.faz.map((f) => (
                                <li key={f}>{f}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h3 className="mb-1.5 text-xs font-semibold tracking-[0.08em] text-grafite-600 uppercase">Onde clicar</h3>
                            <ul className="space-y-1.5">
                              {info.ondeClicar.map((o) => (
                                <li key={o.href + o.rotulo} className="text-sm">
                                  {atual && podeAcessar(sessao.perfil, o.href) ? (
                                    <Link href={o.href} className="inline-flex items-center gap-1 font-semibold text-royal-600 underline-offset-4 hover:underline">
                                      {o.rotulo} <ArrowRight className="size-3.5" aria-hidden />
                                    </Link>
                                  ) : (
                                    <span className="font-semibold text-grafite-800">{o.rotulo}</span>
                                  )}
                                  <span className="text-grafite-600"> · {o.dica}</span>
                                </li>
                              ))}
                            </ul>
                            {!atual ? (
                              <Button size="sm" variant="outline" className="mt-3" onClick={() => verComo(p, info.ondeClicar[0]?.href)}>
                                <Shuffle aria-hidden /> Ver como {PERFIS[p]}
                              </Button>
                            ) : null}
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  )
                })}
            </Accordion>
          </Bloco>
        ))}
      </section>

      <section id="estados" aria-labelledby="titulo-estados" className="scroll-mt-24 grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <h2 id="titulo-estados" className="sr-only">
          Estados e prioridades
        </h2>
        <Bloco titulo="Os 13 estados do processo (D10)" descricao="A fase técnica aparece separada do estado." icone={CircleDot}>
          <ul className="divide-y divide-prata-100">
            {(Object.keys(ESTADOS) as Estado[]).map((e) => (
              <li key={e} className="grid gap-1.5 py-2.5 sm:grid-cols-[16rem_minmax(0,1fr)] sm:items-center">
                <span>
                  <BadgeEstado estado={e} />
                </span>
                <span className="text-sm text-grafite-800">{EXPLICA_ESTADO[e]}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-grafite-600">
            Os três estados de espera têm a mesma cor e se distinguem pelo ícone e pelo texto. Prazo vencido acrescenta
            “prazo vencido” ao badge.
          </p>
        </Bloco>
        <div className="space-y-5">
          <Bloco titulo="Prioridades (D05, D06)" descricao="Definidas pela triagem e homologadas pelo CPOF.">
            <ul className="divide-y divide-prata-100">
              {(Object.keys(PRIORIDADES) as Prioridade[]).map((p) => (
                <li key={p} className="space-y-1 py-2.5">
                  <BadgePrioridade prioridade={p} />
                  <p className="text-sm text-grafite-800">{EXPLICA_PRIORIDADE[p]}</p>
                </li>
              ))}
            </ul>
          </Bloco>
          <Bloco titulo="Situações da prioridade">
            <ul className="space-y-2.5 text-sm text-grafite-800">
              <li className="space-y-1">
                <BadgeSituacaoPrioridade processo={P({ situacaoPrioridade: "proposta" })} />
                <p>Proposta pela triagem, antes da homologação.</p>
              </li>
              <li className="space-y-1">
                <BadgeSituacaoPrioridade processo={P({ situacaoPrioridade: "aguardando_homologacao" })} />
                <p>Processo aceito à espera da homologação do CPOF.</p>
              </li>
              <li className="space-y-1">
                <BadgeSituacaoPrioridade processo={P({ situacaoPrioridade: "critica_provisoria", prazoRatificacao: "2026-12-03" })} />
                <p>Crítica aplicada pela DPE; o CPOF ratifica em 2 dias úteis. Se vencer, continua crítica.</p>
              </li>
              <li className="space-y-1">
                <BadgeRevisaoPrioridade />
                <p>Revisão periódica pedida (D15). Nunca rebaixa sozinha.</p>
              </li>
            </ul>
            <p className="mt-3 text-xs text-grafite-600">
              A unidade demandante informa a urgência; quem define a prioridade é a triagem, com homologação do CPOF.
            </p>
          </Bloco>
        </div>
      </section>

      <section id="glossario" aria-labelledby="titulo-glossario" className="scroll-mt-24">
        <Bloco titulo={<span id="titulo-glossario">Glossário</span>} descricao="Anexo C do PRD e termos usados nas telas." icone={BookA}>
          <dl className="grid gap-x-8 gap-y-3 md:grid-cols-2">
            {GLOSSARIO.map((g) => (
              <div key={g.termo} className="border-l-2 border-royal-600 pl-3">
                <dt className="font-semibold text-marinho-900">{g.termo}</dt>
                <dd className="text-sm text-grafite-800">
                  {g.definicao} <span className="text-xs text-grafite-600">({g.fonte})</span>
                </dd>
              </div>
            ))}
          </dl>
        </Bloco>
      </section>

      <section id="atalhos" aria-labelledby="titulo-atalhos" className="scroll-mt-24">
        <Bloco titulo={<span id="titulo-atalhos">Atalhos de teclado</span>} descricao="Toda a plataforma funciona só com o teclado." icone={Keyboard}>
          <ul className="divide-y divide-prata-100">
            {ATALHOS.map((a) => (
              <li key={a.acao} className="grid gap-1.5 py-2.5 sm:grid-cols-[12rem_minmax(0,1fr)] sm:items-center">
                <span className="flex flex-wrap items-center gap-1">
                  {a.teclas.map((t, i) => (
                    <span key={t} className="inline-flex items-center gap-1">
                      {i > 0 ? <span className="text-xs text-grafite-600">+</span> : null}
                      <Kbd>{t}</Kbd>
                    </span>
                  ))}
                </span>
                <span className="text-sm text-grafite-800">{a.acao}</span>
              </li>
            ))}
          </ul>
        </Bloco>
      </section>

      <section id="prototipo" aria-labelledby="titulo-prototipo" className="scroll-mt-24 space-y-3">
        <h2 id="titulo-prototipo" className="text-lg font-semibold text-marinho-900">
          Como usar este protótipo
        </h2>
        <p className="text-sm text-grafite-600">
          Tudo aqui é fictício e fica só no seu navegador (D31). Nada é enviado pela rede.
        </p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Bloco titulo="Trocar de perfil" icone={Shuffle} indice={0}>
            <p className="mb-3 text-sm text-grafite-800">
              Veja a plataforma como outra pessoa. Também dá para trocar pelo menu do usuário, no topo.
            </p>
            <Label htmlFor="ajuda-perfil" className="mb-1.5 block">
              Perfil
            </Label>
            <Select value={sessao.perfil} onValueChange={(v) => verComo(v as Perfil)}>
              <SelectTrigger id="ajuda-perfil" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {perfis.map((p) => (
                  <SelectItem key={p} value={p}>
                    {PERFIS[p]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Bloco>
          <Bloco titulo="Restaurar os dados" icone={RotateCcw} indice={1}>
            <p className="mb-3 text-sm text-grafite-800">
              Desfaz tudo o que foi feito na demonstração e volta ao perfil da Chefia.
            </p>
            <DialogoConfirmar
              titulo="Restaurar dados de demonstração"
              efeito="Processos, lições, parâmetros, auditoria e preferências voltam ao estado inicial. Esta ação não pode ser desfeita."
              rotuloConfirmar="Restaurar"
              destrutivo
              onConfirmar={() => {
                restaurar()
                toast.success("Dados de demonstração restaurados")
                router.push("/inicio")
              }}
              gatilho={
                <Button variant="outline">
                  <RotateCcw aria-hidden /> Restaurar dados
                </Button>
              }
            />
          </Bloco>
          <Bloco titulo="Simular sem conexão" icone={WifiOff} indice={2}>
            <p className="mb-3 text-sm text-grafite-800">
              Mostra como as telas avisam a falta de internet e bloqueiam o envio. A tela de campo continua registrando no
              aparelho.
            </p>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-prata-100 p-3">
              <Label htmlFor="ajuda-offline" className="font-normal">
                Sem conexão (simulado)
              </Label>
              <Switch id="ajuda-offline" checked={preferencias.offlineSimulado} onCheckedChange={(v) => definirPreferencias({ offlineSimulado: v })} />
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-prata-100 p-3">
              <Label htmlFor="ajuda-movimento" className="font-normal">
                Reduzir movimento
              </Label>
              <Switch id="ajuda-movimento" checked={preferencias.reduzirMovimento} onCheckedChange={(v) => definirPreferencias({ reduzirMovimento: v })} />
            </div>
          </Bloco>
          <Bloco titulo="Tela de login" icone={LogIn} indice={3}>
            <p className="mb-3 text-sm text-grafite-800">
              Veja o login com bloqueio após 5 tentativas, recuperação por link de uso único e a etapa de segundo fator.
            </p>
            <Button asChild variant="outline">
              <Link href="/login">
                <LogIn aria-hidden /> Abrir o login
              </Link>
            </Button>
          </Bloco>
        </div>
      </section>
    </div>
  )
}
