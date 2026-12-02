import { diasCorridosEntre } from "@/lib/dominio/regras"
import type { RegistroAuditoria, Usuario } from "@/lib/dominio/tipos"
import { INFO_PERFIS } from "./perfis-info"

/**
 * O tipo Usuario da base não tem situação da conta nem dados de 2FA. No protótipo, a situação
 * é derivada da trilha de auditoria (o último ato vale), o que mantém a regra
 * "toda mudança de permissão gera auditoria" e volta ao padrão com "Restaurar dados".
 */
function ultimo(auditoria: RegistroAuditoria[], objeto: string, acoes: string[]) {
  // A auditoria é mantida da mais recente para a mais antiga.
  return auditoria.find((a) => a.objeto === objeto && acoes.includes(a.acao) && a.resultado === "permitido")
}

export function contaBloqueada(u: Usuario, auditoria: RegistroAuditoria[]) {
  const a = ultimo(auditoria, u.email, ["usuario.bloquear", "usuario.reativar"])
  return a?.acao === "usuario.bloquear" ? a : undefined
}

/** Contas com 2FA já configurado na semente fictícia. */
const COM_2FA = new Set(["u-che", "u-sub", "u-adm", "u-ctd", "u-civ1", "u-spm"])

export function exige2faProducao(u: Usuario) {
  return u.perfis.some((p) => INFO_PERFIS[p].segundoFatorProducao)
}

export function situacao2fa(u: Usuario, auditoria: RegistroAuditoria[]): "configurado" | "pendente" | "opcional" {
  const a = ultimo(auditoria, u.email, ["usuario.2fa_redefinir"])
  const configurado = COM_2FA.has(u.id) && !a
  if (configurado) return "configurado"
  return exige2faProducao(u) ? "pendente" : "opcional"
}

/** Último uso fictício das contas externas, para demonstrar o bloqueio após 90 dias (D42). */
export const ULTIMO_USO_EXTERNO: Record<string, string> = {
  "u-spm": "2026-11-30",
  "u-oex": "2026-11-26",
  "u-ctd": "2026-11-30",
  "u-aud": "2026-08-24",
}

export type SituacaoExterno =
  | { tipo: "ativo"; diasSemUso: number }
  | { tipo: "bloqueado_inatividade"; diasSemUso: number }
  | { tipo: "revogado"; registro: RegistroAuditoria }
  | { tipo: "vencido"; diasSemUso: number }

export function situacaoExterno(u: Usuario, auditoria: RegistroAuditoria[], hoje: string, limiteDias: number): SituacaoExterno {
  const ato = ultimo(auditoria, u.email, ["acesso_externo.revogar", "acesso_externo.reativar"])
  if (ato?.acao === "acesso_externo.revogar") return { tipo: "revogado", registro: ato }
  const ultimoUso = ato?.acao === "acesso_externo.reativar" ? ato.data.slice(0, 10) : (ULTIMO_USO_EXTERNO[u.id] ?? hoje)
  const diasSemUso = diasCorridosEntre(ultimoUso, hoje)
  if (u.externo && u.externo.validade < hoje) return { tipo: "vencido", diasSemUso }
  if (diasSemUso > limiteDias) return { tipo: "bloqueado_inatividade", diasSemUso }
  return { tipo: "ativo", diasSemUso }
}
