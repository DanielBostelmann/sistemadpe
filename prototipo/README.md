# Protótipo clicável · Plataforma DPE / PMRO

Protótipo navegável da plataforma da Divisão de Projetos Estruturais, construído a partir do PRD v2.0 e dos documentos da Fase 0. **Todos os dados são fictícios** (D31). Não há banco, login real nem envio de mensagens: tudo é simulado no navegador e fica salvo no `localStorage`.

Este app é separado da aplicação definitiva (opção A). As telas e componentes aprovados aqui servem de referência para a implementação real na raiz do repositório.

## Rodar localmente

```bash
cd prototipo
pnpm install
pnpm dev                 # http://localhost:3000
# ou
pnpm build && pnpm start
```

## Publicar na Vercel

1. Importe o repositório `sistemadpe` na Vercel.
2. Em **Root Directory**, informe `prototipo`.
3. Não há variáveis de ambiente.

Como o protótipo só tem dados fictícios, o plano gratuito pode ser usado (D31). Use a equipe Vercel exclusiva da DPE (D30).

## Como demonstrar

- **Entrar:** a tela `/login` tem o seletor "Entrar como" com os 13 perfis. O formulário também aceita um e-mail fictício (ex.: `u-che@exemplo.invalid`) com a senha `demonstracao-dpe`.
- **Trocar de perfil:** menu do usuário, no canto superior direito.
- **Acessibilidade:** no mesmo menu, tamanho do texto (A, A+, A++) e "Reduzir movimento".
- **Restaurar:** "Restaurar dados de demonstração" volta tudo ao estado inicial.
- **Busca global:** `Ctrl K`.
- **Sem conexão:** em `/campo`, o interruptor "Simular sem conexão".

### Roteiro sugerido (cerca de 15 minutos)

| # | Perfil | Onde | O que mostrar |
|---|---|---|---|
| 1 | Demandante | Nova solicitação | Formulário guiado, rascunho automático, protocolo `PROT-AAAA-NNNNNN` (D04) |
| 2 | Auxiliar | Triagem, nível 1 | Conferência de documentos, devolução com pendências |
| 3 | Engenheiro/Arquiteto | Triagem, nível 2 | Competência, fluxo, porte e prioridade proposta |
| 4 | Chefe | Triagem, nível 3 | Responsável obrigatório e aceitação que gera o número DPE (D13) |
| 5 | CPOF | Prioridades | Homologação e ratificação da crítica provisória em 2 dias úteis (D06) |
| 6 | Chefe | Início | Painel com os 6 indicadores (D43), "Requer sua decisão" e gráficos |
| 7 | Chefe | Processo DPE-2026-05-0001 | Fases, fluxograma, documentos, linha do tempo, ações com alçada (D09) |
| 8 | Fiscal (celular) | Campo | Preparar vistoria, checklist, foto com GPS e exceção (D21), sincronização (D34) |
| 9 | Gestor de contrato | Contratos | Medição com segregação: quem atesta não aprova (D25) |
| 10 | Empresa contratada | Meus contratos | Responder NC sem poder aprovar nada (D41) |
| 11 | Chefe | Equipe e carga | Carga ponderada e ranking opcional auditado (D36) |
| 12 | Administrador | Administração | Parâmetros com vigência e aprovação da Chefia (D12), auditoria, backups |

## Telas

| Área | Rotas |
|---|---|
| Acesso | `/login` |
| Trabalho | `/inicio` (painel por perfil), `/meu-trabalho`, `/notificacoes` |
| Processos | `/triagem`, `/processos`, `/processos/[id]`, `/solicitacoes/nova`, `/solicitacoes`, `/solicitacoes/[id]`, `/prioridades`, `/documentos` |
| Obras e campo | `/campo`, `/campo/[id]`, `/contratos`, `/contratos/[id]`, `/nao-conformidades` |
| Gestão | `/relatorios`, `/equipe`, `/licoes` |
| Organização | `/organograma` |
| Externos | `/portal` (contratada), `/compartilhados` (setores, órgãos e auditoria) |
| Sistema | `/administracao`, `/ajuda` |

## O que é simulado

| Item | No protótipo | Na aplicação definitiva |
|---|---|---|
| Autorização | Menu e telas por perfil, no navegador | Sempre no servidor, conforme `docs/fase-0/04-matriz-acoes.md` |
| Dados | Semente fictícia em `localStorage` | Neon Postgres (D29) |
| Arquivos | Envio e antivírus simulados | Vercel Blob privado, antivírus externo (D17, 08 item 05-3) |
| Fotos | Imagem gerada no aparelho; hash SHA-256 real | Câmera do aparelho, hash conferido no servidor (D22) |
| Offline | Interruptor que simula a falta de conexão | PWA com Serwist e Dexie, dados cifrados (D34, ADR-0001) |
| E-mail, aviso no celular, Telegram | Prévias do texto | Envio real (D35) |
| Data de referência | Fixa em 01/12/2026 | Data real |

## Verificação feita

- `tsc --noEmit` e `eslint` sem erros.
- `next build` com todas as rotas.
- Varredura no navegador: 13 perfis, 515 visitas a telas e processos, sem erros de execução.
- Jornadas testadas: login de demonstração; aceitação na triagem com número DPE e auditoria; segregação da medição (fiscal, gestor e Chefia); externo fora do escopo.

## Limitações conhecidas

Detalhadas em [`PENDENCIAS.md`](PENDENCIAS.md).

## Para quem desenvolve

Leia [`CONVENCOES.md`](CONVENCOES.md) antes de alterar telas.
