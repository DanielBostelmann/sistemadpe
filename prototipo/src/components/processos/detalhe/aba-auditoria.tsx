"use client"

import { CircleCheck, CircleX, EyeOff } from "lucide-react"
import { EstadoVazio } from "@/components/dpe/comuns"
import { formatarDataHora } from "@/lib/dominio/regras"
import { PERFIS, type Processo } from "@/lib/dominio/tipos"
import { useArmazem } from "@/lib/estado/armazem"

/** Trilha de auditoria do processo (RF-132, M16). Visível a CHE, SUB, ADM e AUD (08 VAL-46). */
export function AbaAuditoria({ processo }: { processo: Processo }) {
  const { dados, sessao } = useArmazem()
  const chaves = [processo.numero, processo.protocolo, processo.id].filter((x): x is string => Boolean(x))
  const registros = dados.auditoria
    .filter((a) => chaves.some((k) => a.objeto === k || a.objeto.includes(k) || a.detalhe.includes(k)))
    .sort((a, b) => (a.data < b.data ? 1 : -1))
  // Administrador vê eventos funcionais sem o conteúdo de processos de nível 3 a 5 (08 VAL-46).
  const ocultarConteudo = sessao.perfil === "ADM" && processo.nivelAcesso >= 3

  if (!registros.length)
    return <EstadoVazio titulo="Nenhum registro de auditoria" descricao="Cada criação, alteração, decisão, acesso sensível e exportação deste processo aparece aqui." />

  return (
    <div className="space-y-3">
      <p className="text-sm text-grafite-600">
        {registros.length} registro{registros.length === 1 ? "" : "s"} · autor, data e hora, ação, objeto e resultado. Registros não podem ser editados nem apagados.
      </p>
      <div className="overflow-x-auto rounded-xl border border-prata-300 bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <caption className="sr-only">Trilha de auditoria do processo {processo.numero ?? processo.protocolo}</caption>
          <thead className="bg-prata-100 text-left text-grafite-800">
            <tr>
              <th scope="col" className="px-3 py-2.5 font-semibold">Data e hora</th>
              <th scope="col" className="px-3 py-2.5 font-semibold">Usuário</th>
              <th scope="col" className="px-3 py-2.5 font-semibold">Ação</th>
              <th scope="col" className="px-3 py-2.5 font-semibold">Detalhe</th>
              <th scope="col" className="px-3 py-2.5 font-semibold">Resultado</th>
            </tr>
          </thead>
          <tbody>
            {registros.map((a) => {
              const u = dados.usuarios.find((x) => x.id === a.usuarioId)
              return (
                <tr key={a.id} className="border-t border-prata-300 align-top">
                  <th scope="row" className="px-3 py-2.5 text-left font-normal whitespace-nowrap text-grafite-800 tabular">
                    {formatarDataHora(a.data)}
                  </th>
                  <td className="px-3 py-2.5">
                    <span className="block text-grafite-800">{u ? `${u.posto} ${u.nome}` : a.usuarioId}</span>
                    <span className="block text-xs text-grafite-600">{u ? PERFIS[u.perfis[0]] : ""}</span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs text-marinho-900">{a.acao}</td>
                  <td className="px-3 py-2.5 text-grafite-800">
                    {ocultarConteudo ? (
                      <span className="inline-flex items-center gap-1 text-grafite-600">
                        <EyeOff className="size-3.5" aria-hidden /> Conteúdo oculto (nível {processo.nivelAcesso})
                      </span>
                    ) : (
                      a.detalhe
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    {a.resultado === "permitido" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-verde-700">
                        <CircleCheck className="size-3.5" aria-hidden /> Permitido
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-vermelho-700">
                        <CircleX className="size-3.5" aria-hidden /> Negado
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
