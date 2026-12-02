import type { Perfil, Processo, Usuario } from "@/lib/dominio/tipos"

/**
 * Regras de visibilidade simuladas no navegador (no sistema real, a autorização é do servidor,
 * AGENTS.md regra 1). Baseadas em 04-matriz-acoes 3.5 e 08 VAL-05/VAL-15.
 */
const EQUIPE_DPE_COM_CONTEUDO: Perfil[] = ["CHE", "SUB", "TEC", "FIS", "GCT", "AUX"]

/** Equipe da DPE com acesso a conteúdo de processo. ADM não vê conteúdo (08 VAL-05). */
export function veConteudoDeProcesso(perfil: Perfil) {
  return EQUIPE_DPE_COM_CONTEUDO.includes(perfil)
}

/** Nível de acesso do processo (D26): 1–2 equipe; 3 e 5 nominal; 4 só chefia. */
export function podeVerProcesso(perfil: Perfil, usuario: Usuario, p: Processo) {
  if (!veConteudoDeProcesso(perfil)) return false
  if (perfil === "CHE" || perfil === "SUB") return true
  if (p.nivelAcesso <= 2) return true
  if (p.nivelAcesso === 4) return false
  return p.responsavelId === usuario.id || p.equipe.some((m) => m.usuarioId === usuario.id)
}

/** Contatos funcionais das unidades: equipe da DPE vê; demais perfis veem mascarado (07 CA-T9-04). */
export function veContatos(perfil: Perfil) {
  return [...EQUIPE_DPE_COM_CONTEUDO, "ADM"].includes(perfil)
}
