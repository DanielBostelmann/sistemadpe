"use client"

import { CircleCheck, CircleDashed, LoaderCircle } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { NomeUsuario, Prazo } from "@/components/dpe/comuns"
import { cn } from "@/lib/utils"
import { formatarData } from "@/lib/dominio/regras"
import { DISCIPLINAS, type Processo, type Tarefa } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { BotaoAcao } from "../comuns"
import { fasesParaExibir, podeConcluirTarefa } from "../regras"
import { SeloRepeticao, visualDaFase } from "./fases-visual"
import { useOperacoes } from "./operacoes"

function SituacaoTarefa({ t }: { t: Tarefa }) {
  const mapa = {
    aberta: { texto: "Aberta", icone: CircleDashed, classe: "text-grafite-600" },
    em_andamento: { texto: "Em andamento", icone: LoaderCircle, classe: "text-royal-600" },
    concluida: { texto: "Concluída", icone: CircleCheck, classe: "text-verde-700" },
  }[t.situacao]
  const Icone = mapa.icone
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-semibold", mapa.classe)}>
      <Icone className="size-3.5" aria-hidden /> {mapa.texto}
    </span>
  )
}

/** Tarefas por fase (RF-027) com conclusão pelo responsável da tarefa (D09). */
export function AbaTarefas({ processo }: { processo: Processo }) {
  const { sessao, usuario } = useArmazem()
  const { usuarioPorId } = useConsultas()
  const ops = useOperacoes(processo)
  const fases = fasesParaExibir(processo)
  const somenteLeitura = sessao.perfil === "AUD"

  return (
    <Accordion type="multiple" defaultValue={[processo.faseAtual]} className="space-y-2">
      {fases.map((f) => {
        const v = visualDaFase(f, processo)
        const Icone = v.icone
        const tarefas = processo.tarefas.filter((t) => t.faseCodigo === f.codigo)
        const abertas = tarefas.filter((t) => t.situacao !== "concluida").length
        return (
          <AccordionItem key={f.codigo} value={f.codigo} className={cn("elev-1 rounded-xl border-0 bg-white px-4", v.atual && "ring-2 ring-royal-600")}>
            <AccordionTrigger className="hover:no-underline">
              <span className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1 text-left">
                <Icone className={cn("size-5 shrink-0", v.classeIcone)} aria-hidden />
                <span className="font-semibold text-marinho-900">
                  {f.codigo} · {f.nome}
                </span>
                <span className="text-sm font-normal text-grafite-600">{v.texto}</span>
                <SeloRepeticao vezes={v.repeticoes} />
                <span className="ml-auto text-xs font-normal text-grafite-600">
                  {tarefas.length ? `${tarefas.length} tarefa${tarefas.length > 1 ? "s" : ""}${abertas ? ` · ${abertas} aberta${abertas > 1 ? "s" : ""}` : ""}` : "Sem tarefas"}
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              {f.inicio ? (
                <p className="mb-3 text-xs text-grafite-600">
                  Início {formatarData(f.inicio)}
                  {f.fim ? ` · fim ${formatarData(f.fim)}` : ""}
                  {f.aprovador ? ` · saída aprovada por ${usuarioPorId(f.aprovador)?.nome ?? "—"}` : ""}
                </p>
              ) : null}
              {tarefas.length ? (
                <ul className="divide-y divide-prata-100">
                  {tarefas.map((t) => {
                    const permissao = podeConcluirTarefa(processo, t.responsavelId, sessao.perfil, usuario)
                    return (
                      <li key={t.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className={cn("text-sm font-medium", t.situacao === "concluida" ? "text-grafite-600 line-through" : "text-grafite-800")}>{t.titulo}</p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <NomeUsuario usuario={usuarioPorId(t.responsavelId)} />
                            {t.disciplina ? <span className="text-xs text-grafite-600">{DISCIPLINAS[t.disciplina]}</span> : null}
                            {t.situacao !== "concluida" ? <Prazo data={t.prazo} className="text-xs" /> : null}
                            <SituacaoTarefa t={t} />
                          </div>
                        </div>
                        {t.situacao !== "concluida" && !somenteLeitura ? (
                          <BotaoAcao permissao={permissao} size="sm" variant="outline" icone={CircleCheck} onClick={() => ops.concluirTarefa(t)}>
                            Concluir tarefa<span className="sr-only"> {t.titulo}</span>
                          </BotaoAcao>
                        ) : null}
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="py-2 text-sm text-grafite-600">
                  {f.situacao === "nao_iniciada" ? "As tarefas são criadas quando a fase começa." : "Nenhuma tarefa registrada nesta fase."}
                </p>
              )}
            </AccordionContent>
          </AccordionItem>
        )
      })}
    </Accordion>
  )
}
