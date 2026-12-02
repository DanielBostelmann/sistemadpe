# Fase 0 — 05. Escolha de bibliotecas (ADR-0001)

**Decisões relacionadas:** D40 (tecnologias), D29 (hospedagem), D34 (offline), D35 (notificações), D45 (design).  
**Situação:** proposta. Cada escolha pode ser revista por novo ADR, sem editar este.

A base já está decidida em D40: Next.js (App Router) com TypeScript estrito, Neon + Drizzle, Zod, Tailwind + shadcn/ui, Better Auth, PWA, grammY, Vitest, Playwright e Vercel Cron. Este registro escolhe as bibliotecas complementares que a Fase 0 deixou em aberto.

## 1. Escolhas

| Necessidade | Escolha | Licença | Motivo | Alternativa descartada |
|---|---|---|---|---|
| Gráficos | **Recharts**, pelos componentes de gráfico do shadcn/ui | MIT | Integra com os tokens do tema; o shadcn/ui não encapsula o Recharts, então atualizações seguem o caminho oficial ([shadcn/ui](https://v3.shadcn.com/docs/components/chart)); oferece `accessibilityLayer` para navegação por teclado | ECharts (mais pesado, tema separado) |
| Organograma e fluxograma | **React Flow** (`@xyflow/react`) com layout automático por **dagre** (`@dagrejs/dagre`) | MIT / MIT | Licença MIT mantida pelos autores ([xyflow](https://xyflow.com/open-source)); há exemplo gratuito de expandir/recolher nós ([React Flow](https://reactflow.dev/examples/layout/expand-collapse)); os exemplos "Pro" pagos não serão usados | Mermaid (não interativo), elkjs (licença EPL) |
| Tabelas | **TanStack Table** com componentes shadcn/ui | MIT | Ordenação, filtros, paginação e colunas configuráveis no servidor | AG Grid (licença comercial para recursos avançados) |
| Formulários | **React Hook Form** + resolvedor Zod | MIT | Reaproveita os esquemas Zod do servidor; salvamento de rascunho | — |
| Animações | **Motion** (antigo Framer Motion), com `useReducedMotion` | MIT | Transições e contadores de D45 respeitando "reduzir movimento" | Animações só em CSS (menos controle de sequência) |
| Ícones | **lucide-react** | ISC | Padrão do shadcn/ui; conjunto único e consistente | — |
| Service worker (PWA) | **Serwist** (`@serwist/next`) | MIT | Sucessor do next-pwa para o App Router, com pré-cache e página offline | Service worker escrito à mão (mais código a manter) |
| Armazenamento offline | **Dexie** sobre IndexedDB | Apache-2.0 | Fila local de registros novos e pacote da vistoria (D34) | localStorage (limite de tamanho, sem índices) |
| Criptografia local | **Web Crypto API** (AES-GCM), nativa do navegador | — | Sem dependência externa; ver regra 2.1 | Bibliotecas de criptografia em JavaScript |
| Hash das fotos | **Web Crypto API** (SHA-256) | — | Calculado na captura e conferido no servidor (D22) | — |
| Envio de arquivos | **@vercel/blob**, envio direto do navegador com envio em partes | Apache-2.0 | Evita o limite de 4,5 MB das funções ([Vercel](https://vercel.com/docs/vercel-blob/server-upload)) | Envio pelo servidor |
| Login, 2FA e senhas vazadas | **Better Auth** com plugins `twoFactor`, `haveIBeenPwned` e `admin` | MIT | 2FA por aplicativo autenticador ([Better Auth](https://better-auth.com/docs/plugins/2fa)) e recusa de senhas vazadas ([Better Auth](https://better-auth.com/docs/plugins/have-i-been-pwned)) atendem D32, D33 e D42 | — |
| Aviso no celular | **web-push** (VAPID) | MPL-2.0 | Padrão aberto, sem custo por mensagem (D35) | Serviço pago de push |
| Datas e dias úteis | **date-fns** + tabela própria de feriados (RF-013) | MIT | Cálculo de dias úteis com calendário institucional editável | — |
| Acessibilidade em testes | **@axe-core/playwright** | MPL-2.0 | Verificação automática de contraste e semântica (11.1F) | — |
| Gerenciador de pacotes | **pnpm** [VAL] | MIT | Instalação rápida e lockfile determinístico | npm, Bun |

## 2. Regras de uso

### 2.1 Chave da criptografia offline

- A chave AES-GCM é criada no aparelho como `CryptoKey` **não exportável** e guardada no IndexedDB.
- A chave é **envolvida** por um segredo fornecido pelo servidor no login, válido por 7 dias (D20).
- **Bloqueio do usuário ou logout remoto:** na próxima comunicação, o aplicativo primeiro envia os registros pendentes criados antes da revogação e só depois apaga a chave (08, resolução de 04 VAL-48).
- **Aparelho perdido ou roubado:** o servidor deixa de renovar o segredo e, na próxima comunicação, o aplicativo apaga a chave **sem enviar** os pendentes. Sem a chave, os dados locais ficam ilegíveis e o que não foi sincronizado se perde (D20, RF-074C).
- Limitação registrada: um aparelho que nunca mais se conecta mantém os dados legíveis até o fim da validade de 7 dias, quando o aplicativo exige nova autenticação.

### 2.2 Azimute e localização

- Coordenada e precisão pela Geolocation API; azimute pela DeviceOrientation API.
- No iPhone, o azimute exige permissão explícita do usuário. Sem permissão ou sem sensor, aplica-se a exceção de D21.

### 2.3 Gráficos

- Todo gráfico usa `accessibilityLayer` e tem tabela equivalente (PRD 11.1E).
- Séries em `celeste-400` ou `ouro-500` só sobre fundo marinho ([06-design-tokens.md](06-design-tokens.md)).

### 2.4 Atualização de telas

- Contadores e listas usam verificação leve de versão, com intervalo maior quando a aba está ociosa e pausa quando está oculta (PRD 10.2, D40). Consulta completa a cada poucos segundos é proibida.

## 3. Itens ainda sem escolha [VAL]

| Necessidade | Situação | Critérios |
|---|---|---|
| Serviço de envio de e-mail | Depende da Diretoria de Informática (D35) | Domínio institucional, registros SPF/DKIM, sem dados pessoais no corpo da mensagem |
| Antivírus dos arquivos enviados | Não definido | Não pode compartilhar o arquivo publicamente (excluir serviços como VirusTotal, que tornam arquivos acessíveis a terceiros); processamento em segundo plano; acordo de tratamento de dados |
| Armazenamento da cópia isolada de backup | Não definido (D28) | Local separado da Vercel/Neon, bloqueio de exclusão, criptografia, custo em 5 anos |
| Fonte tipográfica | Inter proposta | Aprovação junto com o tema visual (D45) |
| Mapa (Fase 2) | Não necessário no MVP | Preferir MapLibre GL (licença BSD) com mapas sem custo por acesso |
