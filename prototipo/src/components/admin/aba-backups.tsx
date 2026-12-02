"use client"

import {
  Archive,
  CalendarCheck,
  CircleCheck,
  CircleX,
  Clock,
  DatabaseBackup,
  HardDriveDownload,
  LockKeyhole,
  Play,
  ShieldCheck,
  Timer,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Aviso, Bloco } from "@/components/dpe/comuns"
import { Entrada } from "@/components/dpe/movimento"
import { diasCorridosEntre, formatarData, formatarDataHora } from "@/lib/dominio/regras"
import type { Backup } from "@/lib/dominio/tipos"
import { agoraIso, novoId, useArmazem } from "@/lib/estado/armazem"
import { cn } from "@/lib/utils"
import { somarMeses } from "./parametros-util"

const TIPO_BACKUP: Record<Backup["tipo"], string> = {
  diario: "Diário",
  mensal: "Mensal",
  anual: "Anual",
  teste_restauracao: "Teste de restauração",
}

/** Metas de D28 (PRD 10.6). */
const RPO_MIN = 60
const RTO_MIN = 8 * 60

function duracao(min: number) {
  const h = Math.floor(min / 60)
  const m = min % 60
  return h ? `${h}h${String(m).padStart(2, "0")}` : `${m} min`
}

function Meta({ rotulo, valor, atendida, detalhe, icone: Icone }: { rotulo: string; valor: string; atendida?: boolean; detalhe: string; icone: typeof Clock }) {
  return (
    <div className="rounded-xl border border-white/10 p-4 vidro">
      <p className="flex items-center gap-2 text-sm font-semibold text-celeste-200">
        <Icone className="size-4 text-ouro-500" aria-hidden /> {rotulo}
      </p>
      <p className="mt-2 text-2xl leading-8 font-semibold text-white tabular">{valor}</p>
      <p className="mt-1 text-xs text-prata-300">{detalhe}</p>
      {atendida !== undefined ? (
        <p className={cn("mt-2 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-semibold", atendida ? "bg-verde-100 text-verde-700" : "bg-vermelho-100 text-vermelho-700")}>
          {atendida ? <CircleCheck className="size-3.5" aria-hidden /> : <CircleX className="size-3.5" aria-hidden />}
          {atendida ? "Dentro da meta" : "Fora da meta"}
        </p>
      ) : null}
    </div>
  )
}

export function AbaBackups() {
  const { dados, hoje, atualizar, registrarAuditoria } = useArmazem()
  const execucoes = [...dados.backups].sort((a, b) => (a.data < b.data ? 1 : -1))
  const rotinas = execucoes.filter((b) => b.tipo !== "teste_restauracao")
  const ultimo = rotinas.find((b) => b.situacao === "concluido")
  const falhas = rotinas.filter((b) => b.situacao === "falhou" && diasCorridosEntre(b.data.slice(0, 10), hoje) <= 30)
  const teste = execucoes.find((b) => b.tipo === "teste_restauracao")
  const perda = teste?.observacao?.match(/perda medida: (\d+) min/)?.[1]
  const perdaMin = perda ? Number(perda) : undefined
  const proximoTeste = teste ? somarMeses(teste.data.slice(0, 10), 3) : undefined
  const contagem = (t: Backup["tipo"]) => dados.backups.filter((b) => b.tipo === t && b.situacao === "concluido").length

  return (
    <div className="space-y-5">
      <section aria-labelledby="titulo-metas" className="faixa-marinho superficie-marinho relative overflow-hidden rounded-2xl p-5 text-white md:p-6">
        <div className="grade-sutil pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative">
          <h2 id="titulo-metas" className="flex items-center gap-2 text-base font-semibold">
            <DatabaseBackup className="size-5 text-ouro-500" aria-hidden /> Continuidade (D28)
          </h2>
          <p className="mt-1 text-sm text-celeste-200">Backup completo diário entre 0h e 2h, criptografado, com cópia isolada e teste trimestral.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Meta
              icone={CalendarCheck}
              rotulo="Último backup concluído"
              valor={ultimo ? formatarDataHora(ultimo.data) : "—"}
              detalhe={ultimo ? `${TIPO_BACKUP[ultimo.tipo]} · ${duracao(ultimo.duracaoMin)}` : "Nenhum backup concluído"}
            />
            <Meta
              icone={Clock}
              rotulo="Perda máxima (RPO)"
              valor={perdaMin !== undefined ? `${perdaMin} min` : "—"}
              detalhe={`Medida no último teste · meta: até ${RPO_MIN} min`}
              atendida={perdaMin !== undefined ? perdaMin <= RPO_MIN : undefined}
            />
            <Meta
              icone={Timer}
              rotulo="Tempo de retorno (RTO)"
              valor={teste ? duracao(teste.duracaoMin) : "—"}
              detalhe="Restauração completa no último teste · meta: até 8 horas úteis"
              atendida={teste ? teste.duracaoMin <= RTO_MIN : undefined}
            />
            <Meta
              icone={ShieldCheck}
              rotulo="Próximo teste de restauração"
              valor={proximoTeste ? formatarData(proximoTeste) : "—"}
              detalhe={teste ? `Último: ${formatarData(teste.data)} · trimestral, com relatório` : "Trimestral, com relatório"}
            />
          </div>
        </div>
      </section>

      {falhas.length ? (
        <Aviso tom="erro" icone={CircleX} titulo={`${falhas.length} ${falhas.length === 1 ? "falha" : "falhas"} nos últimos 30 dias`}>
          {falhas.map((f) => (
            <span key={f.id} className="block">
              {formatarDataHora(f.data)} · {TIPO_BACKUP[f.tipo]}: {f.observacao ?? "sem detalhe"}
            </span>
          ))}
        </Aviso>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Bloco
          titulo="Execuções"
          descricao="Rotina diária agendada (Vercel Cron) e testes de restauração. Dados fictícios."
          icone={HardDriveDownload}
          acoes={
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const b: Backup = { id: novoId("bk"), data: agoraIso(), tipo: "diario", situacao: "concluido", duracaoMin: 9, observacao: "Execução manual (simulada)" }
                atualizar((d) => ({ ...d, backups: [b, ...d.backups] }))
                registrarAuditoria("backup.executar", "Backup", "Execução manual do backup completo (simulada)")
                toast.success("Backup concluído (simulação)")
              }}
            >
              <Play aria-hidden /> Executar agora
            </Button>
          }
        >
          <div className="overflow-x-auto rounded-lg border border-prata-300">
            <Table className="min-w-[620px]">
              <TableCaption className="sr-only">Execuções de backup e testes de restauração</TableCaption>
              <TableHeader className="bg-prata-100">
                <TableRow>
                  <TableHead scope="col">Data e hora</TableHead>
                  <TableHead scope="col">Tipo</TableHead>
                  <TableHead scope="col">Situação</TableHead>
                  <TableHead scope="col">Duração</TableHead>
                  <TableHead scope="col">Observação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {execucoes.map((b) => (
                  <TableRow key={b.id} className={cn(b.situacao === "falhou" && "bg-vermelho-100/60 hover:bg-vermelho-100")}>
                    <TableHead scope="row" className="font-normal whitespace-nowrap tabular">
                      {formatarDataHora(b.data)}
                    </TableHead>
                    <TableCell className="text-sm">{TIPO_BACKUP[b.tipo]}</TableCell>
                    <TableCell>
                      {b.situacao === "concluido" ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-verde-700">
                          <CircleCheck className="size-3.5" aria-hidden /> Concluído
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-vermelho-700 px-1.5 py-0.5 text-xs font-semibold text-white">
                          <CircleX className="size-3.5" aria-hidden /> Falhou
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm tabular">{duracao(b.duracaoMin)}</TableCell>
                    <TableCell className="max-w-72 text-sm whitespace-normal text-grafite-800">{b.observacao ?? "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Bloco>

        <div className="space-y-5">
          <Bloco titulo="Retenção 30 / 12 / 5" descricao="Política de guarda das cópias (D28)." icone={Archive} indice={1}>
            <ul className="grid grid-cols-3 gap-2">
              {[
                { rotulo: "Diários", meta: 30, tipo: "diario" as const },
                { rotulo: "Mensais", meta: 12, tipo: "mensal" as const },
                { rotulo: "Anuais", meta: 5, tipo: "anual" as const },
              ].map((r, i) => (
                <li key={r.rotulo}>
                  <Entrada indice={i} className="rounded-lg bg-prata-100 p-3 text-center">
                    <span className="block text-2xl leading-8 font-semibold text-marinho-900 tabular">{r.meta}</span>
                    <span className="block text-xs font-semibold text-grafite-800">{r.rotulo}</span>
                    <span className="block text-[0.7rem] text-grafite-600">{contagem(r.tipo)} na demonstração</span>
                  </Entrada>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-grafite-600">
              Cópias mais antigas que a política são substituídas automaticamente pela rotina; nada de processo,
              documento ou auditoria é eliminado (D27).
            </p>
          </Bloco>

          <Bloco titulo="Cópia isolada" descricao="Local separado do armazenamento principal." icone={LockKeyhole} indice={2}>
            <ul className="space-y-2 text-sm text-grafite-800">
              <li className="flex gap-2">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-verde-700" aria-hidden /> Protegida contra alteração e exclusão, inclusive por administradores.
              </li>
              <li className="flex gap-2">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-verde-700" aria-hidden /> Backups criptografados; arquivos e fotos versionados.
              </li>
              <li className="flex gap-2">
                <Clock className="mt-0.5 size-4 shrink-0 text-ouro-700" aria-hidden /> Destino e custo a definir com a Diretoria de Informática antes da produção.
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span tabIndex={0} className="rounded-lg">
                    <Button size="sm" variant="outline" disabled aria-describedby="motivo-excluir-copia">
                      <Trash2 aria-hidden /> Excluir cópia
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>Ninguém exclui a cópia isolada</TooltipContent>
              </Tooltip>
              <span id="motivo-excluir-copia" className="text-xs text-grafite-600">
                Indisponível: a cópia isolada não pode ser apagada por nenhum perfil (D28, 04 T-04).
              </span>
            </div>
          </Bloco>
        </div>
      </div>
    </div>
  )
}
