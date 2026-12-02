"use client"

import { CalendarDays, DatabaseBackup, Settings, ShieldCheck, SlidersHorizontal, UserCog, Users } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CabecalhoPagina, SemPermissao } from "@/components/dpe/comuns"
import { useArmazem } from "@/lib/estado/armazem"
import { AbaAuditoria } from "./aba-auditoria"
import { AbaBackups } from "./aba-backups"
import { AbaCalendario } from "./aba-calendario"
import { AbaExternos } from "./aba-externos"
import { AbaParametros } from "./aba-parametros"
import { AbaUsuarios } from "./aba-usuarios"

const ESTILO_ABA =
  "h-9 flex-none px-3 text-grafite-600 data-active:bg-marinho-900 data-active:text-white data-[state=active]:bg-marinho-900 data-[state=active]:text-white"

const ABAS = [
  { id: "usuarios", rotulo: "Usuários e perfis", icone: Users, Conteudo: AbaUsuarios },
  { id: "externos", rotulo: "Acessos externos", icone: UserCog, Conteudo: AbaExternos },
  { id: "parametros", rotulo: "Parâmetros", icone: SlidersHorizontal, Conteudo: AbaParametros },
  { id: "auditoria", rotulo: "Auditoria", icone: ShieldCheck, Conteudo: AbaAuditoria },
  { id: "backups", rotulo: "Backups e continuidade", icone: DatabaseBackup, Conteudo: AbaBackups },
  { id: "calendario", rotulo: "Calendário", icone: CalendarDays, Conteudo: AbaCalendario },
]

export function TelaAdministracao() {
  const { dados, sessao } = useArmazem()
  if (sessao.perfil !== "ADM" && sessao.perfil !== "CHE") return <SemPermissao />
  const pendentes = dados.parametros.filter((p) => p.pendente).length
  return (
    <div className="space-y-6">
      <CabecalhoPagina
        faixa
        trilha={[{ rotulo: "Início", href: "/inicio" }, { rotulo: "Administração" }]}
        titulo={
          <span className="inline-flex items-center gap-2.5">
            <Settings className="size-6 text-ouro-500" aria-hidden /> Administração
          </span>
        }
        descricao={
          sessao.perfil === "ADM"
            ? "Contas, acessos, parâmetros, auditoria e continuidade. O administrador prepara alterações, mas não aprova parâmetros nem conteúdo técnico."
            : "Visão da Chefia: aprove parâmetros, revise contas e acompanhe acessos, auditoria e backups."
        }
      />
      <Tabs defaultValue="usuarios" className="gap-5">
        <TabsList className="elev-1 h-auto! w-full flex-wrap justify-start gap-1 bg-white p-1">
          {ABAS.map(({ id, rotulo, icone: Icone }) => (
            <TabsTrigger key={id} value={id} className={ESTILO_ABA}>
              <Icone aria-hidden /> {rotulo}
              {id === "parametros" && pendentes ? (
                <span className="ml-0.5 rounded-full bg-ouro-500 px-1.5 text-[0.7rem] font-bold text-marinho-900">
                  {pendentes}
                  <span className="sr-only"> pendentes</span>
                </span>
              ) : null}
            </TabsTrigger>
          ))}
        </TabsList>
        {ABAS.map(({ id, Conteudo }) => (
          <TabsContent key={id} value={id}>
            <Conteudo />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
