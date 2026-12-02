"use client"

import { useEffect, useId, useMemo, useRef, useState, type DragEvent } from "react"
import { toast } from "sonner"
import { CircleCheck, FlaskConical, RefreshCw, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Aviso } from "@/components/dpe/comuns"
import { cn } from "@/lib/utils"
import { HOJE } from "@/lib/dominio/regras"
import { NIVEIS_ACESSO, type Documento, type NivelAcesso } from "@/lib/dominio/tipos"
import { novoId, useArmazem } from "@/lib/estado/armazem"
import {
  TIPOS_DOCUMENTO,
  formatarTamanho,
  limitesArquivo,
  nomePadronizado,
  validarLote,
} from "./regras"

interface ArquivoNaFila {
  id: string
  nome: string
  tamanhoMb: number
  progresso: number
  nomePadrao: string
  versao: number
}

const EXEMPLOS = {
  valido: [
    { nome: "planta baixa revisada final.pdf", tamanhoMb: 12.4 },
    { nome: "fachada principal.jpg", tamanhoMb: 3.2 },
  ],
  excedido: [
    { nome: "memorial descritivo.pdf", tamanhoMb: 4.1 },
    { nome: "modelo federado.ifc", tamanhoMb: 620 },
  ],
  eicar: [{ nome: "eicar_teste_antivirus.pdf", tamanhoMb: 0.1 }],
}

/**
 * Envio simulado de documentos (07, tela 6 passo 5; RF-044, RF-046, RF-046A; D16, D17).
 * O lote é validado inteiro: se um arquivo excede o limite, nenhum é enviado.
 * Depois do envio, o arquivo fica "em verificação" (antivírus) até ser liberado ou ir para a quarentena (08, 05-3).
 */
export function EnvioArquivos({
  processoId,
  identificador,
  nivelProcesso,
  tipoFixo,
  aoEnviar,
  className,
  simples,
}: {
  processoId: string
  /** Número DPE, protocolo ou a marca "(protocolo gerado no envio)" (D16). */
  identificador: string
  nivelProcesso: NivelAcesso
  tipoFixo?: string
  aoEnviar?: (docs: Documento[]) => void
  className?: string
  /** Esconde tipo, nível e assinatura (formulário de solicitação). */
  simples?: boolean
}) {
  const { dados, usuario, atualizar, registrarAuditoria } = useArmazem()
  const idBase = useId()
  const entrada = useRef<HTMLInputElement>(null)
  const intervalo = useRef<number | null>(null)
  const [tipo, setTipo] = useState(tipoFixo ?? "Projeto arquitetônico")
  const tipoAtual = tipoFixo ?? tipo
  const nivelSugerido: NivelAcesso = tipoAtual === "Planilha orçamentária" ? (Math.max(3, nivelProcesso) as NivelAcesso) : nivelProcesso
  const [nivelEscolhido, setNivelEscolhido] = useState<NivelAcesso | null>(null)
  const nivel = nivelEscolhido && nivelEscolhido >= nivelProcesso ? nivelEscolhido : nivelSugerido
  const [assinado, setAssinado] = useState(false)
  const [fila, setFila] = useState<ArquivoNaFila[]>([])
  const [erros, setErros] = useState<string[]>([])
  const [arrastando, setArrastando] = useState(false)
  const [anuncio, setAnuncio] = useState("")
  const limites = useMemo(() => limitesArquivo(dados.parametros), [dados.parametros])
  const enviando = fila.some((a) => a.progresso < 100)

  useEffect(() => () => {
    if (intervalo.current) window.clearInterval(intervalo.current)
  }, [])

  function concluir(arquivos: ArquivoNaFila[]) {
    const docs: Documento[] = arquivos.map((a) => {
      return {
        id: novoId("d"),
        processoId,
        tipo: tipoAtual,
        nomePadrao: a.nomePadrao,
        nomeOriginal: a.nome,
        versao: a.versao,
        situacao: "vigente",
        verificacao: "em_verificacao",
        tamanhoMb: a.tamanhoMb,
        autorId: usuario.id,
        data: HOJE,
        nivel,
        assinado: assinado ? {} : undefined,
      }
    })
    // Versões anteriores do mesmo tipo ficam "substituídas"; nada é sobrescrito (RN-008).
    atualizar((d) => ({
      ...d,
      documentos: [
        ...docs,
        ...d.documentos.map((x) =>
          x.processoId === processoId && x.tipo === tipoAtual && x.situacao === "vigente" ? { ...x, situacao: "substituida" as const } : x,
        ),
      ],
    }))
    registrarAuditoria(
      "documento.enviar",
      identificador,
      `${docs.length} arquivo(s) de ${tipoAtual}: ${docs.map((x) => `${x.nomePadrao} (original: ${x.nomeOriginal})`).join("; ")}`,
    )
    aoEnviar?.(docs)
    setAnuncio(`Envio concluído: ${docs.length} arquivo${docs.length > 1 ? "s" : ""}. Verificação antivírus em andamento.`)
    toast.success("Envio concluído", { description: "Os arquivos ficam disponíveis depois da verificação antivírus." })
    window.setTimeout(() => {
      atualizar((d) => ({
        ...d,
        documentos: d.documentos.map((x) =>
          docs.some((n) => n.id === x.id)
            ? { ...x, verificacao: x.nomeOriginal.toLowerCase().includes("eicar") ? ("quarentena" as const) : ("liberado" as const) }
            : x,
        ),
      }))
      if (docs.some((x) => x.nomeOriginal.toLowerCase().includes("eicar"))) {
        registrarAuditoria("documento.quarentena", identificador, "Arquivo de teste EICAR identificado como malicioso", "negado")
        toast.warning("Arquivo em quarentena", { description: "O antivírus marcou o arquivo como malicioso. Ele não fica disponível." })
      }
    }, 1800)
  }

  function iniciar(arquivos: { nome: string; tamanhoMb: number }[]) {
    if (!arquivos.length || enviando) return
    const problemas = validarLote(arquivos, limites)
    if (problemas.length) {
      setErros(problemas)
      setFila([])
      registrarAuditoria("documento.enviar", identificador, `Lote recusado: ${problemas.join(" ")}`, "negado")
      return
    }
    setErros([])
    const revisaoBase = dados.documentos.filter((d) => d.processoId === processoId && d.tipo === tipoAtual).length
    const novos = arquivos.map((a, i) => ({
      id: novoId("arq"),
      nome: a.nome,
      tamanhoMb: a.tamanhoMb,
      progresso: 0,
      nomePadrao: nomePadronizado(tipoAtual, identificador, revisaoBase + i, HOJE, a.nome),
      versao: revisaoBase + i + 1,
    }))
    setFila(novos)
    let estado = novos
    let quartil = 0
    intervalo.current = window.setInterval(() => {
      estado = estado.map((a, i) => ({ ...a, progresso: Math.min(100, a.progresso + 9 + ((i * 7) % 11)) }))
      setFila(estado)
      const media = estado.reduce((s, a) => s + a.progresso, 0) / estado.length
      const q = Math.floor(media / 25)
      if (q > quartil && q < 4) {
        quartil = q
        setAnuncio(`Enviando: ${q * 25}%`)
      }
      if (estado.every((a) => a.progresso >= 100)) {
        if (intervalo.current) window.clearInterval(intervalo.current)
        intervalo.current = null
        concluir(estado)
      }
    }, 160)
  }

  function soltar(e: DragEvent) {
    e.preventDefault()
    setArrastando(false)
    iniciar([...e.dataTransfer.files].map((f) => ({ nome: f.name, tamanhoMb: f.size / 1024 / 1024 })))
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className={cn("grid gap-3 sm:grid-cols-3", simples && "hidden")}>
        {tipoFixo ? null : (
          <div className="space-y-1.5">
            <Label htmlFor={`${idBase}-tipo`}>Tipo de documento</Label>
            <Select value={tipo} onValueChange={setTipo}>
              <SelectTrigger id={`${idBase}-tipo`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(TIPOS_DOCUMENTO).map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor={`${idBase}-nivel`}>Nível de acesso</Label>
          <Select value={String(nivel)} onValueChange={(v) => setNivelEscolhido(Number(v) as NivelAcesso)}>
            <SelectTrigger id={`${idBase}-nivel`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {([1, 2, 3, 4, 5] as NivelAcesso[])
                .filter((n) => n >= nivelProcesso)
                .map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n} · {NIVEIS_ACESSO[n]}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-grafite-600">Igual ou mais restritivo que o processo (08 VAL-32).</p>
        </div>
        <div className="flex items-start gap-2 pt-6">
          <Checkbox id={`${idBase}-assinado`} checked={assinado} onCheckedChange={(v) => setAssinado(v === true)} />
          <Label htmlFor={`${idBase}-assinado`} className="leading-5 font-normal">
            Documento já assinado (no SEI ou em ferramenta própria, D18)
          </Label>
        </div>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setArrastando(true)
        }}
        onDragLeave={() => setArrastando(false)}
        onDrop={soltar}
        className={cn(
          "flex flex-col items-center gap-3 rounded-xl border-2 border-dashed px-4 text-center transition-colors",
          simples ? "py-4" : "py-6",
          arrastando ? "border-royal-600 bg-celeste-200/40" : "border-prata-300 bg-prata-100/60",
        )}
      >
        <span className="grid size-11 place-items-center rounded-full bg-white text-marinho-700 elev-1">
          <Upload className="size-5" aria-hidden />
        </span>
        <p className="text-sm text-grafite-800">
          Arraste os arquivos para cá ou use o botão. <span className="text-grafite-600">O nome no sistema é gerado automaticamente (D16).</span>
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button type="button" onClick={() => entrada.current?.click()} disabled={enviando}>
            <Upload aria-hidden /> Escolher arquivos
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" disabled={enviando}>
                <FlaskConical aria-hidden /> Arquivos de exemplo
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="w-80">
              <DropdownMenuLabel>Simular um envio (dados fictícios)</DropdownMenuLabel>
              <DropdownMenuItem onSelect={() => iniciar(EXEMPLOS.valido)}>Lote válido · PDF de 12,4 MB e foto de 3,2 MB</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => iniciar(EXEMPLOS.excedido)}>Lote com modelo BIM de 620 MB (acima do limite)</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => iniciar(EXEMPLOS.eicar)}>Arquivo de teste do antivírus (EICAR)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <input
          ref={entrada}
          type="file"
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            iniciar([...(e.target.files ?? [])].map((f) => ({ nome: f.name, tamanhoMb: f.size / 1024 / 1024 })))
            e.target.value = ""
          }}
        />
        <p className="text-xs text-grafite-600">
          Limites (D17): documentos {formatarTamanho(limites.porClasse.documento)} · imagens {formatarTamanho(limites.porClasse.imagem)} · CAD{" "}
          {formatarTamanho(limites.porClasse.cad)} · BIM {formatarTamanho(limites.porClasse.bim)} · vídeos {formatarTamanho(limites.porClasse.video)} · lote de até{" "}
          {limites.loteArquivos} arquivos e {formatarTamanho(limites.loteMb)}.
        </p>
      </div>

      {erros.length ? (
        <Aviso tom="erro" titulo="Lote recusado: nenhum arquivo foi enviado">
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            {erros.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </Aviso>
      ) : null}

      {fila.length ? (
        <ul className="space-y-3" aria-label="Arquivos do envio">
          {fila.map((a) => {
            const pronto = a.progresso >= 100
            return (
              <li key={a.id} className="rounded-lg border border-prata-300 bg-white p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="min-w-0">
                    <span className="block font-mono text-xs break-all text-marinho-900">{a.nomePadrao}</span>
                    <span className="block text-xs text-grafite-600">Nome original: {a.nome}</span>
                  </span>
                  <span className={cn("inline-flex items-center gap-1 text-xs font-semibold", pronto ? "text-verde-700" : "text-royal-600")}>
                    {pronto ? <CircleCheck className="size-3.5" aria-hidden /> : <RefreshCw className="size-3.5 motion-safe:animate-spin" aria-hidden />}
                    {pronto ? "Concluído" : "Enviando"}
                  </span>
                </div>
                <Progress
                  value={a.progresso}
                  aria-label={`Envio de ${a.nome}`}
                  getValueLabel={(v, max) => `${Math.round((v / max) * 100)}%`}
                  className={cn("mt-2 h-2 bg-prata-100 ring-1 ring-prata-300", pronto && "[&>[data-slot=progress-indicator]]:bg-verde-700")}
                />
                <p className="mt-1 text-xs text-grafite-600 tabular">
                  {formatarTamanho((a.tamanhoMb * a.progresso) / 100)} de {formatarTamanho(a.tamanhoMb)}
                  {a.tamanhoMb > 100 ? " · envio retomável (acima de 100 MB)" : ""}
                </p>
              </li>
            )
          })}
        </ul>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {anuncio}
      </p>
    </div>
  )
}
