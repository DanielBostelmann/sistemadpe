"use client"

import { useEffect, useRef, useState } from "react"
import { CircleCheck, CloudDownload, FileText, KeyRound, ListChecks, LoaderCircle, Database, History, ShieldX } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { HOJE, formatarData } from "@/lib/dominio/regras"
import { somarDiasCorridos } from "@/components/contratos/modelo"
import { agoraIso, useArmazem, useConsultas } from "@/lib/estado/armazem"
import { criptografiaDisponivel, parametroNumero, type VistoriaCampo } from "./modelo-campo"

interface Pacote {
  nome: string
  mb: number
  icone: typeof FileText
}

const fmtMb = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: 1 })

/** 8a · Preparar vistoria (com conexão): baixa o pacote para uso offline (RF-073, D20, D34). */
export function PrepararVistoria({
  vistoria,
  offline,
  onPreparada,
  rotulo = "Preparar vistoria",
}: {
  vistoria: VistoriaCampo
  offline: boolean
  onPreparada: (v: VistoriaCampo) => void
  rotulo?: string
}) {
  const { dados, registrarAuditoria, registrarEvento } = useArmazem()
  const { processoPorId, rotuloProcesso } = useConsultas()
  const [aberto, setAberto] = useState(false)
  const [baixado, setBaixado] = useState(0)
  const [fase, setFase] = useState<"inicio" | "baixando" | "pronto">("inicio")
  const [anuncio, setAnuncio] = useState("")
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current)
  }, [])

  const processo = processoPorId(vistoria.processoId)
  const docs = dados.documentos.filter((d) => d.processoId === vistoria.processoId && d.verificacao === "liberado")
  const anteriores = dados.vistorias.filter((v) => v.contratoId && v.contratoId === vistoria.contratoId && v.id !== vistoria.id)
  const pacotes: Pacote[] = [
    { nome: "Dados do processo e do contrato", mb: 0.2, icone: Database },
    { nome: `Checklist de fiscalização (${vistoria.checklist.length} itens)`, mb: 0.1, icone: ListChecks },
    { nome: `Documentos de consulta (${docs.length})`, mb: Math.max(0.5, docs.reduce((s, d) => s + d.tamanhoMb, 0)), icone: FileText },
    ...(anteriores.length ? [{ nome: `Fiscalizações anteriores (${anteriores.length})`, mb: 0.4 + anteriores.length * 0.3, icone: History }] : []),
  ]
  const total = pacotes.reduce((s, p) => s + p.mb, 0)
  const pct = Math.min(100, Math.round((baixado / total) * 100))
  const diasOffline = parametroNumero(dados.parametros, "campo.offline", 7)
  const seguro = criptografiaDisponivel()

  function iniciar() {
    setFase("baixando")
    setBaixado(0)
    let atual = 0
    let ultimoMarco = 0
    const passo = total / 22
    timer.current = setInterval(() => {
      atual = Math.min(total, atual + passo)
      setBaixado(atual)
      const marco = Math.floor(((atual / total) * 100) / 25) * 25
      if (marco > ultimoMarco && marco < 100) {
        ultimoMarco = marco
        setAnuncio(`Baixando pacote: ${marco}%`)
      }
      if (atual >= total) {
        if (timer.current) clearInterval(timer.current)
        setFase("pronto")
        setAnuncio("Pronto para uso offline.")
        const agora = agoraIso()
        onPreparada({
          ...vistoria,
          situacao: vistoria.situacao === "agendada" ? "preparada" : vistoria.situacao,
          pacoteBaixadoEm: agora,
          ultimoEnvio: agora,
        })
        registrarAuditoria("campo.preparar", rotuloProcesso(processo), `Pacote offline de ${fmtMb(total)} MB baixado e cifrado no aparelho`)
        registrarEvento(vistoria.processoId, { tipo: "campo", titulo: "Vistoria preparada para uso offline", detalhe: vistoria.titulo })
      }
    }, 110)
  }

  const limite = somarDiasCorridos(HOJE, diasOffline)

  return (
    <Dialog
      open={aberto}
      onOpenChange={(a) => {
        setAberto(a)
        if (!a && fase !== "baixando") {
          setFase("inicio")
          setBaixado(0)
          setAnuncio("")
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" className="min-h-11 flex-1" disabled={offline}>
          <CloudDownload aria-hidden /> {rotulo}
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="max-h-[92vh] overflow-y-auto sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Preparar vistoria</DialogTitle>
          <DialogDescription>
            {rotuloProcesso(processo)} · {vistoria.titulo} · {vistoria.endereco} · {formatarData(vistoria.data)}
          </DialogDescription>
        </DialogHeader>

        {!seguro ? (
          <p className="flex items-start gap-2 rounded-lg bg-vermelho-100 p-3 text-sm text-grafite-800" role="alert">
            <ShieldX className="mt-0.5 size-4 shrink-0 text-vermelho-700" aria-hidden />
            Este aparelho não permite o modo offline com segurança. Use com conexão (RF-074A).
          </p>
        ) : (
          <>
            <p className="text-sm text-grafite-800">Para usar sem internet, o aparelho baixa:</p>
            <ul className="space-y-2">
              {pacotes.map((p, i) => {
                const antes = pacotes.slice(0, i).reduce((s, x) => s + x.mb, 0)
                const feito = baixado >= antes + p.mb - 0.0001
                const emCurso = fase === "baixando" && baixado > antes && !feito
                const Icone = feito ? CircleCheck : emCurso ? LoaderCircle : p.icone
                return (
                  <li key={p.nome} className="rounded-lg border border-prata-300 px-3 py-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Icone
                        className={cn("size-4 shrink-0", feito ? "text-verde-700" : emCurso ? "text-royal-600 motion-safe:animate-spin" : "text-marinho-700")}
                        aria-hidden
                      />
                      <span className="flex-1 text-grafite-800">{p.nome}</span>
                      <span className="text-grafite-600 tabular">{fmtMb(p.mb)} MB</span>
                      <span className="sr-only">{feito ? "baixado" : emCurso ? "baixando" : "aguardando"}</span>
                    </div>
                    {emCurso ? (
                      <p className="mt-1 text-xs text-grafite-600 tabular">
                        {fmtMb(baixado - antes)} de {fmtMb(p.mb)} MB
                      </p>
                    ) : null}
                  </li>
                )
              })}
            </ul>
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-grafite-800">{fase === "pronto" ? "Concluído" : "Download do pacote"}</span>
                <span className="font-semibold tabular">
                  {fmtMb(baixado)} de {fmtMb(total)} MB · {pct}%
                </span>
              </div>
              <Progress
                value={pct}
                aria-label="Download do pacote offline"
                aria-valuetext={`${pct}%`}
                className={cn("h-3 bg-prata-100 ring-1 ring-prata-300", fase === "pronto" && "[&_[data-slot=progress-indicator]]:bg-verde-700")}
              />
              <p aria-live="polite" className="sr-only">
                {anuncio}
              </p>
            </div>
            {fase === "pronto" ? (
              <p className="flex items-center gap-2 rounded-lg bg-verde-100 px-3 py-2 text-sm font-semibold text-verde-700">
                <CircleCheck className="size-4" aria-hidden /> Pronto para uso offline
              </p>
            ) : null}
            <div className="space-y-2 rounded-lg bg-prata-100 p-3 text-sm text-grafite-800">
              <p>
                <strong>Disponível offline por até {diasOffline} dias</strong> após a última sincronização (até {formatarData(limite)}). Depois disso, é
                preciso conectar e entrar de novo; nada do que você registrou é apagado (D20).
              </p>
              <p className="flex items-start gap-2">
                <KeyRound className="mt-0.5 size-4 shrink-0 text-marinho-700" aria-hidden />
                Os dados ficam no aparelho cifrados com AES-GCM, com chave não exportável protegida pelo seu login (05, seção 2.1).
              </p>
            </div>
          </>
        )}
        <DialogFooter className="gap-2">
          {fase !== "pronto" ? (
            <Button variant="outline" className="min-h-11" disabled={fase === "baixando"} onClick={() => setAberto(false)}>
              Fechar
            </Button>
          ) : null}
          {fase === "pronto" ? (
            <Button className="min-h-11" onClick={() => setAberto(false)}>
              Concluir
            </Button>
          ) : (
            <Button className="min-h-11 w-full sm:w-auto" disabled={!seguro || fase === "baixando" || offline} onClick={iniciar}>
              <CloudDownload aria-hidden /> {fase === "baixando" ? "Baixando…" : "Baixar para uso offline"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
