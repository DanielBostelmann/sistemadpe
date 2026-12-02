"use client"

import { useId, useState, type ReactNode } from "react"
import { CircleX, Plus } from "lucide-react"
import { toast } from "sonner"
import { z } from "zod"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { DISCIPLINAS, TIPOS_DEMANDA, type Disciplina, type Licao, type Processo, type TipoDemanda } from "@/lib/dominio/tipos"
import { HOJE } from "@/lib/dominio/regras"
import { novoId, useArmazem, useConsultas } from "@/lib/estado/armazem"
import { cn } from "@/lib/utils"

/** Campos obrigatórios de D44 (RF-134). */
const esquema = z.object({
  titulo: z.string().trim().min(8, "Escreva um título com pelo menos 8 caracteres."),
  situacao: z.string().trim().min(5, "Descreva a situação."),
  ocorrido: z.string().trim().min(10, "Conte o que aconteceu (pelo menos 10 caracteres)."),
  causa: z.string().trim().min(5, "Informe a causa."),
  recomendacao: z.string().trim().min(10, "Escreva a recomendação (pelo menos 10 caracteres)."),
  tipo: z.string().min(1, "Escolha o tipo de demanda."),
  disciplina: z.string().optional(),
  processoId: z.string().min(1, "Escolha o processo de origem."),
})
type Campos = z.infer<typeof esquema>
type Erros = Partial<Record<keyof Campos, string>>

const VAZIO: Campos = { titulo: "", situacao: "", ocorrido: "", causa: "", recomendacao: "", tipo: "", disciplina: "", processoId: "" }

function Erro({ id, texto }: { id: string; texto?: string }) {
  if (!texto) return null
  return (
    <p id={id} className="flex items-center gap-1.5 text-sm font-medium text-vermelho-700">
      <CircleX className="size-4 shrink-0" aria-hidden /> {texto}
    </p>
  )
}

export function FormularioLicao({ processos, gatilho }: { processos: Processo[]; gatilho?: ReactNode }) {
  const { atualizar, usuario, registrarAuditoria, registrarEvento } = useArmazem()
  const { rotuloProcesso } = useConsultas()
  const ids = useId()
  const [aberto, setAberto] = useState(false)
  const [v, setV] = useState<Campos>(VAZIO)
  const [erros, setErros] = useState<Erros>({})

  const campo = (k: keyof Campos) => ({
    id: `${ids}-${k}`,
    value: v[k] ?? "",
    "aria-invalid": erros[k] ? true : undefined,
    "aria-describedby": erros[k] ? `${ids}-${k}-erro` : undefined,
    onChange: (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value })),
  })

  const salvar = (estado: Licao["estado"]) => {
    const r = esquema.safeParse(v)
    if (!r.success) {
      const f = z.flattenError(r.error).fieldErrors
      setErros(Object.fromEntries(Object.entries(f).map(([k, m]) => [k, m?.[0]])) as Erros)
      return
    }
    setErros({})
    const processo = processos.find((p) => p.id === r.data.processoId)
    const licao: Licao = {
      id: novoId("l"),
      titulo: r.data.titulo,
      situacao: r.data.situacao,
      ocorrido: r.data.ocorrido,
      causa: r.data.causa,
      recomendacao: r.data.recomendacao,
      tipo: r.data.tipo as TipoDemanda,
      disciplina: (r.data.disciplina || undefined) as Disciplina | undefined,
      processoId: r.data.processoId,
      autorId: usuario.id,
      estado,
      data: HOJE,
    }
    atualizar((d) => ({ ...d, licoes: [licao, ...d.licoes] }))
    registrarAuditoria(
      estado === "em_revisao" ? "licao.enviar_revisao" : "licao.registrar",
      rotuloProcesso(processo),
      `Lição “${licao.titulo}” ${estado === "em_revisao" ? "enviada para revisão" : "salva como rascunho"}`,
    )
    registrarEvento(licao.processoId, {
      tipo: "tarefa",
      titulo: estado === "em_revisao" ? "Lição aprendida enviada para revisão" : "Lição aprendida registrada (rascunho)",
      detalhe: licao.titulo,
      interno: true,
    })
    toast.success(estado === "em_revisao" ? "Lição enviada para revisão da Chefia" : "Rascunho da lição salvo")
    setV(VAZIO)
    setAberto(false)
  }

  const nErros = Object.values(erros).filter(Boolean).length

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        {gatilho ?? (
          <Button>
            <Plus aria-hidden /> Registrar lição
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Registrar lição aprendida</DialogTitle>
          <DialogDescription>
            A lição fica em rascunho até a revisão e publicação pela Chefia ou Subchefia (D44). Ela herda o nível de
            acesso do processo de origem.
          </DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            salvar("em_revisao")
          }}
        >
          {nErros > 1 ? (
            <p role="alert" className="rounded-md bg-vermelho-100 p-2.5 text-sm font-medium text-vermelho-700">
              Corrija os {nErros} campos indicados.
            </p>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`${ids}-processoId`}>Processo de origem</Label>
              <Select
                value={v.processoId}
                onValueChange={(id) => {
                  const p = processos.find((x) => x.id === id)
                  setV((x) => ({ ...x, processoId: id, tipo: x.tipo || p?.tipo || "" }))
                }}
              >
                <SelectTrigger
                  id={`${ids}-processoId`}
                  className={cn("w-full", erros.processoId && "border-vermelho-700")}
                  aria-invalid={erros.processoId ? true : undefined}
                  aria-describedby={erros.processoId ? `${ids}-processoId-erro` : undefined}
                >
                  <SelectValue placeholder="Escolha um processo que você pode ver" />
                </SelectTrigger>
                <SelectContent>
                  {processos.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      <span className="font-mono text-xs">{rotuloProcesso(p)}</span> · {p.titulo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Erro id={`${ids}-processoId-erro`} texto={erros.processoId} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`${ids}-titulo`}>Título</Label>
              <Input {...campo("titulo")} placeholder="Ex.: Conferir a carga instalada antes do projeto elétrico" />
              <Erro id={`${ids}-titulo-erro`} texto={erros.titulo} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${ids}-tipo`}>Tipo de demanda</Label>
              <Select value={v.tipo} onValueChange={(t) => setV((x) => ({ ...x, tipo: t }))}>
                <SelectTrigger
                  id={`${ids}-tipo`}
                  className={cn("w-full", erros.tipo && "border-vermelho-700")}
                  aria-invalid={erros.tipo ? true : undefined}
                  aria-describedby={erros.tipo ? `${ids}-tipo-erro` : undefined}
                >
                  <SelectValue placeholder="Escolha" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TIPOS_DEMANDA).map(([k, r]) => (
                    <SelectItem key={k} value={k}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Erro id={`${ids}-tipo-erro`} texto={erros.tipo} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${ids}-disciplina`}>Disciplina (opcional)</Label>
              <Select value={v.disciplina || "nenhuma"} onValueChange={(t) => setV((x) => ({ ...x, disciplina: t === "nenhuma" ? "" : t }))}>
                <SelectTrigger id={`${ids}-disciplina`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="nenhuma">Sem disciplina específica</SelectItem>
                  {Object.entries(DISCIPLINAS).map(([k, r]) => (
                    <SelectItem key={k} value={k}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`${ids}-situacao`}>Situação</Label>
              <Input {...campo("situacao")} placeholder="Em que contexto a lição surgiu" />
              <Erro id={`${ids}-situacao-erro`} texto={erros.situacao} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${ids}-ocorrido`}>O que aconteceu</Label>
              <Textarea {...campo("ocorrido")} rows={3} />
              <Erro id={`${ids}-ocorrido-erro`} texto={erros.ocorrido} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${ids}-causa`}>Causa</Label>
              <Textarea {...campo("causa")} rows={3} />
              <Erro id={`${ids}-causa-erro`} texto={erros.causa} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`${ids}-recomendacao`}>Recomendação</Label>
              <Textarea {...campo("recomendacao")} rows={3} placeholder="O que fazer da próxima vez" />
              <Erro id={`${ids}-recomendacao-erro`} texto={erros.recomendacao} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>
              Cancelar
            </Button>
            <Button type="button" variant="outline" onClick={() => salvar("rascunho")}>
              Salvar rascunho
            </Button>
            <Button type="submit">Enviar para revisão</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
