"use client"

import { useState } from "react"
import { Lock, ShieldCheck, Upload, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { BadgeNivelAcesso } from "@/components/dpe/badges"
import { EstadoVazio } from "@/components/dpe/comuns"
import { Entrada } from "@/components/dpe/movimento"
import { cn } from "@/lib/utils"
import { HOJE, formatarData } from "@/lib/dominio/regras"
import { NIVEIS_ACESSO, type Documento, type Processo } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { AcoesDocumento, BadgeAssinatura, BadgeSituacaoDocumento, BadgeVerificacao, BotaoAcao } from "../comuns"
import { EnvioArquivos } from "../envio-arquivos"
import { formatarTamanho, nomeExibido, permissoesProcesso, podeVerDocumento, type Visao } from "../regras"
import { useAcoesProcesso } from "../use-acoes"

const RESULTADOS_ITI = [
  "Assinatura válida no validador do ITI",
  "Assinatura inválida ou com certificado revogado",
  "Documento sem assinatura reconhecida pelo validador",
]

function DialogoConferencia({ doc, processo }: { doc: Documento; processo: Processo }) {
  const [aberto, setAberto] = useState(false)
  const [resultado, setResultado] = useState(RESULTADOS_ITI[0])
  const { usuario, atualizar } = useArmazem()
  const executar = useAcoesProcesso()
  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button size="xs" variant="outline">
          <ShieldCheck aria-hidden /> Registrar conferência<span className="sr-only"> de {doc.tipo}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar conferência da assinatura</DialogTitle>
          <DialogDescription>
            Confira o arquivo no validador oficial do ITI e registre o resultado informado. A plataforma não valida nem assina documentos no MVP (D18).
          </DialogDescription>
        </DialogHeader>
        <RadioGroup value={resultado} onValueChange={setResultado} aria-label="Resultado da conferência">
          {RESULTADOS_ITI.map((r, i) => (
            <div key={r} className="flex items-start gap-2">
              <RadioGroupItem value={r} id={`iti-${doc.id}-${i}`} />
              <Label htmlFor={`iti-${doc.id}-${i}`} className="leading-5 font-normal">
                {r}
              </Label>
            </div>
          ))}
        </RadioGroup>
        <DialogFooter>
          <Button variant="outline" onClick={() => setAberto(false)}>
            Cancelar
          </Button>
          <Button
            onClick={() => {
              atualizar((d) => ({
                ...d,
                documentos: d.documentos.map((x) =>
                  x.id === doc.id ? { ...x, assinado: { conferidoPor: usuario.id, conferidoEm: HOJE, resultado } } : x,
                ),
              }))
              executar({
                processo,
                evento: { tipo: "documento", titulo: "Conferência de assinatura registrada", detalhe: `${nomeExibido(doc, processo)} · ${resultado}` },
                auditoria: { acao: "documento.conferir_assinatura", detalhe: `${doc.nomePadrao} · ${resultado}` },
                sucesso: { titulo: "Conferência registrada", descricao: resultado },
              })
              setAberto(false)
            }}
          >
            Registrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Documentos do processo (RF-046, RF-048, RF-051, RF-053A; D16 a D19). */
export function AbaDocumentos({ processo, visao }: { processo: Processo; visao: Visao }) {
  const { dados, sessao, usuario } = useArmazem()
  const { usuarioPorId } = useConsultas()
  const executar = useAcoesProcesso()
  const [enviando, setEnviando] = useState(false)
  const perms = permissoesProcesso(processo, sessao.perfil, usuario)
  const todos = dados.documentos
    .filter((d) => d.processoId === processo.id)
    .sort((a, b) => (a.tipo === b.tipo ? b.versao - a.versao : a.tipo.localeCompare(b.tipo, "pt-BR")))
  const equipe = visao === "completa"
  // Demandante não sabe da existência de documentos restritos; a equipe vê a linha "Restrito: sem acesso" (07, tela 7).
  const linhas = todos.filter((d) => equipe || podeVerDocumento(d, processo, sessao.perfil, usuario))
  const conferir = perms.conferirAssinatura.pode && equipe

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-grafite-600">
          {linhas.length} documento{linhas.length === 1 ? "" : "s"} · versões anteriores ficam preservadas (RN-008). O nome no sistema segue{" "}
          <span className="font-mono text-xs">TIPO_NUMERO_REVNN_AAAA-MM-DD</span> (D16).
        </p>
        {equipe ? (
          <BotaoAcao permissao={perms.documento} icone={enviando ? X : Upload} variant={enviando ? "outline" : "default"} onClick={() => setEnviando((v) => !v)}>
            {enviando ? "Fechar envio" : "Enviar documentos"}
          </BotaoAcao>
        ) : null}
      </div>

      {enviando && perms.documento.pode ? (
        <Entrada className="elev-1 rounded-xl bg-white p-4">
          <h3 className="mb-3 font-semibold text-marinho-900">Enviar documentos</h3>
          <EnvioArquivos
            processoId={processo.id}
            identificador={processo.numero ?? processo.protocolo}
            nivelProcesso={processo.nivelAcesso}
            aoEnviar={(docs) =>
              executar({
                processo,
                evento: {
                  tipo: "documento",
                  titulo: docs.length > 1 ? `${docs.length} documentos enviados` : "Documento enviado",
                  detalhe: docs.map((d) => d.nomePadrao).join(", "),
                },
                auditoria: { acao: "processo.documento", detalhe: `${docs.length} arquivo(s) anexado(s)` },
                sucesso: { titulo: "Documentos anexados ao processo" },
              })
            }
          />
        </Entrada>
      ) : null}

      {linhas.length === 0 ? (
        <EstadoVazio titulo="Nenhum documento" descricao="Os documentos aparecem aqui quando forem enviados ao processo." />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-prata-300 bg-white md:block">
            <table className="w-full text-sm">
              <caption className="sr-only">Documentos do processo {processo.numero ?? processo.protocolo}</caption>
              <thead className="bg-prata-100 text-left text-grafite-800">
                <tr>
                  <th scope="col" className="px-3 py-2.5 font-semibold">Documento</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">Versão</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">Acesso</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">Antivírus</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">Assinatura (D18)</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {linhas.map((d) => {
                  const pode = podeVerDocumento(d, processo, sessao.perfil, usuario)
                  if (!pode)
                    return (
                      <tr key={d.id} className="border-t border-prata-300">
                        <th scope="row" className="px-3 py-3 text-left font-normal" colSpan={6}>
                          <span className="inline-flex items-center gap-1.5 text-grafite-600">
                            <Lock className="size-4" aria-hidden /> Restrito: sem acesso · {d.tipo} · {NIVEIS_ACESSO[d.nivel]}
                          </span>
                        </th>
                      </tr>
                    )
                  const autor = usuarioPorId(d.autorId)
                  return (
                    <tr key={d.id} className={cn("border-t border-prata-300 align-top hover:bg-prata-100/60", d.situacao === "substituida" && "text-grafite-600")}>
                      <th scope="row" className="max-w-md px-3 py-3 text-left font-normal">
                        <p className="font-mono text-xs font-semibold break-all text-marinho-900">{nomeExibido(d, processo)}</p>
                        <p className="text-xs text-grafite-600">Nome original: {d.nomeOriginal}</p>
                        <p className="text-xs text-grafite-600">
                          {d.tipo} · {formatarTamanho(d.tamanhoMb)} · {autor ? `${autor.posto} ${autor.nome}` : "—"} · {formatarData(d.data)}
                        </p>
                      </th>
                      <td className="px-3 py-3">
                        <p className="font-semibold text-grafite-800 tabular">v{d.versao}</p>
                        <BadgeSituacaoDocumento situacao={d.situacao} />
                      </td>
                      <td className="px-3 py-3">{d.nivel > 1 ? <BadgeNivelAcesso nivel={d.nivel} /> : <span className="text-xs text-grafite-600">{NIVEIS_ACESSO[1]}</span>}</td>
                      <td className="px-3 py-3">
                        <BadgeVerificacao verificacao={d.verificacao} />
                      </td>
                      <td className="space-y-1.5 px-3 py-3">
                        <BadgeAssinatura doc={d} />
                        {conferir && d.assinado && !d.assinado.conferidoPor ? <DialogoConferencia doc={d} processo={processo} /> : null}
                      </td>
                      <td className="px-3 py-3">
                        <AcoesDocumento doc={d} processo={processo} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <ul className="space-y-3 md:hidden" aria-label="Documentos do processo">
            {linhas.map((d) => {
              const pode = podeVerDocumento(d, processo, sessao.perfil, usuario)
              return (
                <li key={d.id} className="elev-1 space-y-2 rounded-xl bg-white p-3">
                  {pode ? (
                    <>
                      <p className="font-mono text-xs font-semibold break-all text-marinho-900">{nomeExibido(d, processo)}</p>
                      <p className="text-xs text-grafite-600">
                        Original: {d.nomeOriginal} · v{d.versao} · {formatarTamanho(d.tamanhoMb)}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <BadgeSituacaoDocumento situacao={d.situacao} />
                        <BadgeVerificacao verificacao={d.verificacao} />
                        <BadgeNivelAcesso nivel={d.nivel} />
                      </div>
                      <BadgeAssinatura doc={d} />
                      {conferir && d.assinado && !d.assinado.conferidoPor ? <DialogoConferencia doc={d} processo={processo} /> : null}
                      <AcoesDocumento doc={d} processo={processo} />
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-sm text-grafite-600">
                      <Lock className="size-4" aria-hidden /> Restrito: sem acesso · {d.tipo}
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}
