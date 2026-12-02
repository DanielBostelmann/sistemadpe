import {
  Briefcase,
  Building2,
  ClipboardList,
  DraftingCompass,
  FileText,
  HardHat,
  Landmark,
  Medal,
  Scale,
  Settings,
  Star,
  Users,
  type LucideIcon,
} from "lucide-react"
import type { Perfil } from "@/lib/dominio/tipos"

/**
 * Informações de apresentação dos 13 perfis (04-matriz-acoes, seção 1.1),
 * usadas no login de demonstração e no guia rápido da Ajuda.
 */
export interface InfoPerfil {
  icone: LucideIcon
  resumo: string
  grupo: "dpe" | "pmro" | "externo"
  /** 2FA obrigatório na produção (RF-004, D33, D42, 08 VAL-10). */
  segundoFatorProducao: boolean
  /** O que o perfil faz, em frases curtas. */
  faz: string[]
  /** Onde clicar: rótulo e rota. */
  ondeClicar: { rotulo: string; href: string; dica: string }[]
}

export const GRUPOS_PERFIL: { id: InfoPerfil["grupo"]; titulo: string; descricao: string }[] = [
  { id: "dpe", titulo: "Equipe da DPE", descricao: "Chefia, técnicos, fiscais, gestão de contratos, apoio e administração" },
  { id: "pmro", titulo: "PMRO fora da DPE", descricao: "Unidades demandantes, CPOF e setores internos" },
  { id: "externo", titulo: "Externos à PMRO", descricao: "Órgãos externos, contratadas e controle" },
]

export const INFO_PERFIS: Record<Perfil, InfoPerfil> = {
  CHE: {
    icone: Star,
    resumo: "Decide atos críticos, distribui o trabalho e acompanha os indicadores.",
    grupo: "dpe",
    segundoFatorProducao: true,
    faz: [
      "Confirma viabilidade, aprova a fase final, suspende, sobresta, cancela e encerra processos (D09).",
      "Distribui e reatribui processos, acompanha a carga da equipe e o ranking quando desejar (D36).",
      "Aprova parâmetros preparados pelo administrador e publica lições aprendidas (D12, D44).",
    ],
    ondeClicar: [
      { rotulo: "Início", href: "/inicio", dica: "Painel com indicadores e alertas da divisão" },
      { rotulo: "Triagem", href: "/triagem", dica: "Solicitações à espera do nível 3" },
      { rotulo: "Equipe e carga", href: "/equipe", dica: "Carga ponderada por porte" },
      { rotulo: "Administração › Parâmetros", href: "/administracao", dica: "Aprovar alterações pendentes" },
    ],
  },
  SUB: {
    icone: Medal,
    resumo: "Apoia a Chefia e pratica atos críticos por delegação.",
    grupo: "dpe",
    segundoFatorProducao: true,
    faz: [
      "Conduz a triagem e acompanha prazos e processos parados.",
      "Pratica atos críticos quando há delegação registrada da Chefia (D07).",
      "Revisa e publica lições aprendidas (D44).",
    ],
    ondeClicar: [
      { rotulo: "Meu trabalho", href: "/meu-trabalho", dica: "Tarefas e pendências" },
      { rotulo: "Prioridades", href: "/prioridades", dica: "Situação das prioridades e ratificações" },
      { rotulo: "Lições aprendidas", href: "/licoes", dica: "Aba Em revisão" },
    ],
  },
  TEC: {
    icone: DraftingCompass,
    resumo: "Engenheiro ou arquiteto: executa tarefas técnicas da sua disciplina.",
    grupo: "dpe",
    segundoFatorProducao: false,
    faz: [
      "Recebe tarefas por disciplina, envia documentos e submete entregas.",
      "Participa da triagem técnica (nível 2) e registra lições aprendidas.",
    ],
    ondeClicar: [
      { rotulo: "Meu trabalho", href: "/meu-trabalho", dica: "Fila pessoal ordenada por prioridade" },
      { rotulo: "Processos", href: "/processos", dica: "Página do processo e linha do tempo" },
      { rotulo: "Documentos", href: "/documentos", dica: "Versões e nomes padronizados" },
    ],
  },
  FIS: {
    icone: HardHat,
    resumo: "Fiscal de obra: vistorias em campo, fotos e atestação de medições.",
    grupo: "dpe",
    segundoFatorProducao: false,
    faz: [
      "Prepara a vistoria com conexão e registra checklist e fotos no campo, mesmo sem sinal.",
      "Abre não conformidades e atesta medições (quem atesta não aprova, D25).",
    ],
    ondeClicar: [
      { rotulo: "Campo", href: "/campo", dica: "Vistorias do dia e pendências de envio" },
      { rotulo: "Não conformidades", href: "/nao-conformidades", dica: "Ciclo de NC" },
      { rotulo: "Contratos e obras", href: "/contratos", dica: "Medições e prazos" },
    ],
  },
  GCT: {
    icone: ClipboardList,
    resumo: "Gestor de contrato: acompanha vigência, medições e pagamentos.",
    grupo: "dpe",
    segundoFatorProducao: false,
    faz: [
      "Aprova a medição atestada pelo fiscal quando é o gestor designado (D25).",
      "Acompanha vigência, prazos de execução e pendências da contratada.",
    ],
    ondeClicar: [
      { rotulo: "Contratos e obras", href: "/contratos", dica: "Medições a aprovar" },
      { rotulo: "Notificações", href: "/notificacoes", dica: "Avisos de medição e prazo" },
    ],
  },
  AUX: {
    icone: FileText,
    resumo: "Auxiliar administrativo: recebe solicitações e faz a triagem documental.",
    grupo: "dpe",
    segundoFatorProducao: false,
    faz: [
      "Confere a solicitação na triagem nível 1 e devolve com motivo quando falta informação.",
      "Mantém cadastros de unidades, imóveis e empresas.",
    ],
    ondeClicar: [
      { rotulo: "Triagem", href: "/triagem", dica: "Solicitações novas" },
      { rotulo: "Nova solicitação", href: "/solicitacoes/nova", dica: "Registrar pedido recebido por outro meio" },
    ],
  },
  ADM: {
    icone: Settings,
    resumo: "Administra contas, acessos, parâmetros e a saúde técnica, sem ver conteúdo de processos.",
    grupo: "dpe",
    segundoFatorProducao: true,
    faz: [
      "Cria, bloqueia e reativa contas; valida e ativa acessos externos (D42, 08 VAL-08).",
      "Prepara alterações de parâmetros, que só vigoram após aprovação da Chefia (D12).",
      "Acompanha auditoria de segurança e backups (D28). Não aprova conteúdo técnico (04 T-03).",
    ],
    ondeClicar: [
      { rotulo: "Administração", href: "/administracao", dica: "Usuários, acessos externos, parâmetros, auditoria e backups" },
    ],
  },
  DEM: {
    icone: Building2,
    resumo: "Unidade demandante: abre e acompanha solicitações da própria unidade.",
    grupo: "pmro",
    segundoFatorProducao: false,
    faz: [
      "Abre solicitações pelo formulário guiado e informa a urgência (a prioridade é definida pela triagem e homologada pelo CPOF).",
      "Complementa solicitações devolvidas e acompanha o andamento da unidade.",
    ],
    ondeClicar: [
      { rotulo: "Nova solicitação", href: "/solicitacoes/nova", dica: "Formulário guiado" },
      { rotulo: "Minhas solicitações", href: "/solicitacoes", dica: "Situação das demandas da unidade" },
    ],
  },
  CPO: {
    icone: Landmark,
    resumo: "CPOF: homologa prioridades e ratifica prioridades críticas provisórias.",
    grupo: "pmro",
    segundoFatorProducao: false,
    faz: [
      "Homologa a prioridade proposta pela triagem (D05).",
      "Ratifica a crítica provisória em até 2 dias úteis (D06).",
    ],
    ondeClicar: [
      { rotulo: "Prioridades", href: "/prioridades", dica: "Homologações e ratificações pendentes" },
      { rotulo: "Organograma", href: "/organograma", dica: "Estrutura das unidades" },
    ],
  },
  SPM: {
    icone: Users,
    resumo: "Setor interno da PMRO: manifesta-se nos itens compartilhados com ele.",
    grupo: "pmro",
    segundoFatorProducao: false,
    faz: ["Vê apenas os processos compartilhados explicitamente e responde às comunicações (D42)."],
    ondeClicar: [{ rotulo: "Itens compartilhados", href: "/compartilhados", dica: "Processos compartilhados com você" }],
  },
  OEX: {
    icone: Briefcase,
    resumo: "Órgão externo: acompanha e responde no escopo compartilhado.",
    grupo: "externo",
    segundoFatorProducao: true,
    faz: [
      "Vê apenas o que foi compartilhado, sem busca geral (D42).",
      "Atos formais continuam no SEI (D02).",
    ],
    ondeClicar: [{ rotulo: "Itens compartilhados", href: "/compartilhados", dica: "Processos compartilhados com você" }],
  },
  CTD: {
    icone: HardHat,
    resumo: "Empresa contratada: vê contrato, OS, pendências e não conformidades.",
    grupo: "externo",
    segundoFatorProducao: true,
    faz: [
      "Envia documentos, respostas e evidências de correção de NC (D24, D41).",
      "Não aprova nada; download de documento restrito depende de liberação do patrocinador (D42).",
    ],
    ondeClicar: [{ rotulo: "Meus contratos", href: "/portal", dica: "Portal da contratada" }],
  },
  AUD: {
    icone: Scale,
    resumo: "Auditoria ou controle: consulta e exporta no escopo concedido.",
    grupo: "externo",
    segundoFatorProducao: true,
    faz: [
      "Consulta processos, contratos e indicadores do escopo concedido, sem editar.",
      "Exporta relatórios com identificação do emissor e da data.",
    ],
    ondeClicar: [
      { rotulo: "Itens compartilhados", href: "/compartilhados", dica: "Escopo de auditoria" },
      { rotulo: "Indicadores e relatórios", href: "/relatorios", dica: "Painéis e exportação" },
    ],
  },
}
