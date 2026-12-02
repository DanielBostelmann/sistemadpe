import type { Perfil } from "./tipos"

/**
 * Itens de navegação por perfil (PRD 11.2 e 4.2; 04-matriz-acoes).
 * O ícone é o nome de um componente do lucide-react, resolvido no menu.
 */
export interface ItemNavegacao {
  href: string
  rotulo: string
  icone: string
  perfis: Perfil[] | "todos"
  grupo: "Trabalho" | "Processos" | "Obras e campo" | "Gestão" | "Organização" | "Externo" | "Sistema"
  descricao: string
}

const INTERNOS_DPE: Perfil[] = ["CHE", "SUB", "TEC", "FIS", "GCT", "AUX", "ADM"]
/** Internos que veem conteúdo de processos; o administrador não vê conteúdo (08, 04 VAL-05). */
const INTERNOS_CONTEUDO: Perfil[] = ["CHE", "SUB", "TEC", "FIS", "GCT", "AUX"]

export const NAVEGACAO: ItemNavegacao[] = [
  { href: "/inicio", rotulo: "Início", icone: "LayoutDashboard", perfis: "todos", grupo: "Trabalho", descricao: "Painel do seu perfil" },
  { href: "/meu-trabalho", rotulo: "Meu trabalho", icone: "ListChecks", perfis: ["CHE", "SUB", "TEC", "FIS", "GCT", "AUX"], grupo: "Trabalho", descricao: "Tarefas, prazos e pendências" },
  { href: "/notificacoes", rotulo: "Notificações", icone: "Bell", perfis: "todos", grupo: "Trabalho", descricao: "Avisos e alertas" },

  { href: "/triagem", rotulo: "Triagem", icone: "ScanSearch", perfis: ["CHE", "SUB", "TEC", "AUX"], grupo: "Processos", descricao: "Solicitações em triagem (3 níveis)" },
  { href: "/processos", rotulo: "Processos", icone: "FolderKanban", perfis: [...INTERNOS_CONTEUDO, "AUD"], grupo: "Processos", descricao: "Todos os processos DPE" },
  { href: "/solicitacoes/nova", rotulo: "Nova solicitação", icone: "FilePlus2", perfis: ["DEM", "AUX", "CHE", "SUB", "TEC"], grupo: "Processos", descricao: "Abrir uma demanda" },
  { href: "/solicitacoes", rotulo: "Minhas solicitações", icone: "Inbox", perfis: ["DEM"], grupo: "Processos", descricao: "Demandas da sua unidade" },
  { href: "/prioridades", rotulo: "Prioridades", icone: "ShieldCheck", perfis: ["CPO", "CHE", "SUB"], grupo: "Processos", descricao: "Homologação e ratificação (CPOF)" },
  { href: "/documentos", rotulo: "Documentos", icone: "Files", perfis: INTERNOS_CONTEUDO, grupo: "Processos", descricao: "Biblioteca de documentos" },

  { href: "/campo", rotulo: "Campo", icone: "Smartphone", perfis: ["FIS", "TEC", "CHE", "SUB"], grupo: "Obras e campo", descricao: "Vistorias e fiscalização" },
  { href: "/contratos", rotulo: "Contratos e obras", icone: "HardHat", perfis: ["CHE", "SUB", "GCT", "FIS", "TEC", "AUX", "AUD"], grupo: "Obras e campo", descricao: "Contratos, medições e prazos" },
  { href: "/nao-conformidades", rotulo: "Não conformidades", icone: "TriangleAlert", perfis: ["CHE", "SUB", "GCT", "FIS", "TEC"], grupo: "Obras e campo", descricao: "Ciclo de NC" },

  { href: "/relatorios", rotulo: "Indicadores e relatórios", icone: "ChartColumnBig", perfis: ["CHE", "SUB", "AUD"], grupo: "Gestão", descricao: "Painéis e relatórios" },
  { href: "/equipe", rotulo: "Equipe e carga", icone: "Users", perfis: ["CHE", "SUB"], grupo: "Gestão", descricao: "Carga de trabalho e ranking" },
  { href: "/licoes", rotulo: "Lições aprendidas", icone: "Lightbulb", perfis: INTERNOS_CONTEUDO, grupo: "Gestão", descricao: "Conhecimento da DPE" },

  { href: "/organograma", rotulo: "Organograma", icone: "Network", perfis: [...INTERNOS_DPE, "CPO", "DEM"], grupo: "Organização", descricao: "Unidades e equipe" },

  { href: "/portal", rotulo: "Meus contratos", icone: "Briefcase", perfis: ["CTD"], grupo: "Externo", descricao: "Portal da contratada" },
  { href: "/compartilhados", rotulo: "Itens compartilhados", icone: "Share2", perfis: ["SPM", "OEX", "AUD"], grupo: "Externo", descricao: "Processos compartilhados com você" },

  { href: "/administracao", rotulo: "Administração", icone: "Settings", perfis: ["ADM", "CHE"], grupo: "Sistema", descricao: "Usuários, parâmetros e auditoria" },
  { href: "/ajuda", rotulo: "Ajuda", icone: "LifeBuoy", perfis: "todos", grupo: "Sistema", descricao: "Guia rápido e glossário" },
]

export function itensDoPerfil(perfil: Perfil) {
  return NAVEGACAO.filter((i) => i.perfis === "todos" || i.perfis.includes(perfil))
}

export function podeAcessar(perfil: Perfil, href: string) {
  // Detalhe do processo: a própria página aplica o escopo (visão reduzida do demandante,
  // "não encontrado" para externo fora do escopo e metadados para o administrador).
  if (/^\/processos\/[^/]+$/.test(href)) return true
  const item = NAVEGACAO.filter((i) => href === i.href || href.startsWith(`${i.href}/`)).sort(
    (a, b) => b.href.length - a.href.length,
  )[0]
  if (!item) return true
  return item.perfis === "todos" || item.perfis.includes(perfil)
}
