"use client"

import { useState } from "react"
import { CircleCheck, ClipboardCheck, KeyRound, Lock, LockOpen, Search, ShieldAlert, ShieldCheck, ShieldMinus, UserCheck, UserX } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Aviso, Bloco, NomeUsuario } from "@/components/dpe/comuns"
import { DialogoMotivo } from "@/components/dpe/dialogo-motivo"
import { formatarDataHora } from "@/lib/dominio/regras"
import { PERFIS, PERFIS_EXTERNOS, type Perfil } from "@/lib/dominio/tipos"
import { useArmazem, useConsultas } from "@/lib/estado/armazem"
import { cn } from "@/lib/utils"
import { DialogoConfirmar } from "./dialogo-confirmar"
import { contaBloqueada, situacao2fa } from "./situacao-contas"

function Badge2fa({ s }: { s: ReturnType<typeof situacao2fa> }) {
  const mapa = {
    configurado: { icone: ShieldCheck, texto: "Configurado", classe: "bg-verde-100 text-verde-700" },
    pendente: { icone: ShieldAlert, texto: "Pendente · obrigatório na produção", classe: "bg-ouro-100 text-ouro-700" },
    opcional: { icone: ShieldMinus, texto: "Opcional · não ativado", classe: "bg-prata-100 text-grafite-600 ring-1 ring-prata-300" },
  }[s]
  const Icone = mapa.icone
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap", mapa.classe)}>
      <Icone className="size-3.5" aria-hidden /> {mapa.texto}
    </span>
  )
}

export function AbaUsuarios() {
  const { dados, sessao, usuario, registrarAuditoria } = useArmazem()
  const { unidadePorId, usuarioPorId } = useConsultas()
  const perfilAtual = sessao.perfil
  const [busca, setBusca] = useState("")
  const [perfil, setPerfil] = useState("todos")

  const termo = busca.trim().toLowerCase()
  const lista = dados.usuarios.filter((u) => {
    if (perfil !== "todos" && !u.perfis.includes(perfil as Perfil)) return false
    if (!termo) return true
    return [u.nome, u.email, u.funcao, unidadePorId(u.unidadeId)?.sigla ?? ""].some((t) => t.toLowerCase().includes(termo))
  })
  const bloqueadas = dados.usuarios.filter((u) => contaBloqueada(u, dados.auditoria)).length
  const pendentes2fa = dados.usuarios.filter((u) => situacao2fa(u, dados.auditoria) === "pendente").length
  const ultimaRevisao = dados.auditoria.find((a) => a.acao === "contas.revisao_trimestral")

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { rotulo: "Contas cadastradas", valor: dados.usuarios.length, icone: UserCheck },
          { rotulo: "Contas bloqueadas", valor: bloqueadas, icone: Lock },
          { rotulo: "2FA pendente (obrigatório na produção)", valor: pendentes2fa, icone: ShieldAlert },
        ].map(({ rotulo, valor, icone: Icone }) => (
          <div key={rotulo} className="elev-1 flex items-center gap-3 rounded-xl bg-white p-4">
            <span className="grid size-10 place-items-center rounded-lg bg-prata-100 text-marinho-700">
              <Icone className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block text-2xl leading-7 font-semibold text-marinho-900 tabular">{valor}</span>
              <span className="block text-xs text-grafite-600">{rotulo}</span>
            </span>
          </div>
        ))}
      </div>

      <Aviso tom="info" icone={KeyRound} titulo="Segundo fator (D33, D42)">
        Neste ambiente de demonstração o 2FA não é exigido. Na produção, é obrigatório para administrador, Chefia,
        Subchefia, contratadas, órgãos externos e auditoria externa, e opcional para os demais. Contas são criadas só
        pelo administrador ou por servidor designado; ninguém atribui perfil a si mesmo (08 VAL-11).
      </Aviso>

      <Bloco
        titulo="Usuários e perfis"
        descricao="Bloquear e reativar exigem motivo e ficam na auditoria."
        icone={UserCheck}
        acoes={
          perfilAtual === "CHE" ? (
            <DialogoConfirmar
              titulo="Registrar revisão trimestral das contas"
              efeito={`Você confirma que revisou as ${dados.usuarios.length} contas cadastradas, seus perfis e vigências (RF-004D). O resultado fica registrado na auditoria.`}
              rotuloConfirmar="Registrar revisão"
              onConfirmar={() => {
                registrarAuditoria("contas.revisao_trimestral", "Contas ativas", `Revisão trimestral concluída: ${dados.usuarios.length} contas, ${bloqueadas} bloqueadas`)
                toast.success("Revisão trimestral registrada")
              }}
              gatilho={
                <Button variant="outline" size="sm">
                  <ClipboardCheck aria-hidden /> Registrar revisão trimestral
                </Button>
              }
            />
          ) : (
            <span className="text-xs text-grafite-600">A revisão trimestral é registrada pela Chefia (RF-004D).</span>
          )
        }
      >
        {ultimaRevisao ? (
          <p className="mb-3 flex items-center gap-1.5 text-xs text-verde-700">
            <CircleCheck className="size-3.5" aria-hidden /> Última revisão trimestral: {formatarDataHora(ultimaRevisao.data)} por{" "}
            {usuarioPorId(ultimaRevisao.usuarioId)?.nome}
          </p>
        ) : null}
        <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="space-y-1.5">
            <Label htmlFor="busca-usuarios">Pesquisar</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grafite-600" aria-hidden />
              <Input id="busca-usuarios" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Nome, e-mail, função ou unidade" className="pl-9" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="filtro-perfil">Perfil</Label>
            <Select value={perfil} onValueChange={setPerfil}>
              <SelectTrigger id="filtro-perfil" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os perfis</SelectItem>
                {(Object.keys(PERFIS) as Perfil[]).map((p) => (
                  <SelectItem key={p} value={p}>
                    {PERFIS[p]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {lista.length} contas exibidas
        </p>
        <div className="overflow-x-auto rounded-lg border border-prata-300">
          <Table className="min-w-[900px]">
            <TableCaption className="sr-only">Contas de usuário, perfis, unidade, situação e segundo fator</TableCaption>
            <TableHeader className="bg-prata-100">
              <TableRow>
                <TableHead scope="col">Usuário</TableHead>
                <TableHead scope="col">Perfis</TableHead>
                <TableHead scope="col">Unidade</TableHead>
                <TableHead scope="col">Situação</TableHead>
                <TableHead scope="col">Segundo fator</TableHead>
                <TableHead scope="col" className="text-right">
                  Ações
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lista.map((u) => {
                const bloqueio = contaBloqueada(u, dados.auditoria)
                const proprio = u.id === usuario.id
                const s2fa = situacao2fa(u, dados.auditoria)
                return (
                  <TableRow key={u.id} className={cn(bloqueio && "bg-vermelho-100/40")}>
                    <TableHead scope="row" className="py-2.5 font-normal">
                      <NomeUsuario usuario={u} mostrarFuncao />
                      <span className="mt-0.5 block pl-9 font-mono text-[0.7rem] text-grafite-600">{u.email}</span>
                    </TableHead>
                    <TableCell>
                      <span className="flex max-w-56 flex-wrap gap-1">
                        {u.perfis.map((p) => (
                          <span
                            key={p}
                            title={PERFIS[p]}
                            className={cn(
                              "rounded px-1.5 py-0.5 text-[0.7rem] font-semibold",
                              PERFIS_EXTERNOS.includes(p) ? "bg-prata-100 text-grafite-800 ring-1 ring-grafite-600" : "bg-marinho-900 text-white",
                            )}
                          >
                            {p}
                            <span className="sr-only"> ({PERFIS[p]})</span>
                          </span>
                        ))}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm">{unidadePorId(u.unidadeId)?.sigla}</TableCell>
                    <TableCell>
                      {bloqueio ? (
                        <span className="inline-flex flex-col">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-vermelho-700">
                            <UserX className="size-3.5" aria-hidden /> Bloqueada
                          </span>
                          <span className="max-w-48 truncate text-[0.7rem] text-grafite-600" title={bloqueio.detalhe}>
                            {bloqueio.detalhe}
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-verde-700">
                          <UserCheck className="size-3.5" aria-hidden /> Ativa
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge2fa s={s2fa} />
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="inline-flex flex-wrap justify-end gap-1.5">
                        {proprio ? (
                          <span className="text-xs text-grafite-600">Sua conta: sem ações sobre si mesmo</span>
                        ) : bloqueio ? (
                          <DialogoMotivo
                            titulo={`Reativar a conta de ${u.nome}`}
                            descricao="A pessoa volta a entrar com os perfis que já tinha."
                            rotuloConfirmar="Reativar"
                            onConfirmar={(motivo) => {
                              registrarAuditoria("usuario.reativar", u.email, motivo)
                              toast.success(`Conta de ${u.nome} reativada`)
                            }}
                            gatilho={
                              <Button size="sm" variant="outline">
                                <LockOpen aria-hidden /> Reativar
                              </Button>
                            }
                          />
                        ) : (
                          <DialogoMotivo
                            titulo={`Bloquear a conta de ${u.nome}`}
                            descricao="A conta deixa de autenticar e as sessões abertas são encerradas. Os atos já praticados continuam ligados a ela (D27)."
                            rotuloConfirmar="Bloquear"
                            efeito="Bloquear não apaga a conta nem o histórico."
                            onConfirmar={(motivo) => {
                              registrarAuditoria("usuario.bloquear", u.email, motivo)
                              toast.success(`Conta de ${u.nome} bloqueada`)
                            }}
                            gatilho={
                              <Button size="sm" variant="outline" className="text-vermelho-700">
                                <Lock aria-hidden /> Bloquear
                              </Button>
                            }
                          />
                        )}
                        {perfilAtual === "ADM" && !proprio && s2fa === "configurado" ? (
                          <DialogoMotivo
                            titulo={`Trocar aparelho autenticador de ${u.nome}`}
                            descricao="O segundo fator atual deixa de valer. A pessoa cadastra o novo aparelho no próximo login. Só o administrador faz esta troca (RF-004B)."
                            rotuloConfirmar="Redefinir segundo fator"
                            onConfirmar={(motivo) => {
                              registrarAuditoria("usuario.2fa_redefinir", u.email, motivo)
                              toast.success("Segundo fator redefinido")
                            }}
                            gatilho={
                              <Button size="sm" variant="ghost" className="text-royal-600">
                                <KeyRound aria-hidden /> Trocar aparelho
                              </Button>
                            }
                          />
                        ) : null}
                      </span>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </Bloco>
    </div>
  )
}
