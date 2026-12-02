# Instruções para agentes de IA — sistemadpe

Este arquivo orienta qualquer IA de programação que trabalhe neste repositório (PRD 12.2A, decisão D39). Leia-o inteiro antes de alterar código.

## 1. O que é o projeto

Plataforma de gestão de demandas, processos e projetos de engenharia da Divisão de Projetos Estruturais (DPE) da Polícia Militar do Estado de Rondônia (PMRO).

## 2. Fontes de verdade, em ordem de precedência

1. `docs/prd/DECISOES-questionario.md` — decisões D01 a D48. Prevalecem sobre qualquer outro texto.
2. `docs/prd/ETAPA-2-PRD-completo.md` — PRD v2.0. A tabela 0.2 e a seção 15 dizem **em que entrega** cada requisito entra.
3. `docs/fase-0/08-resolucao-pendencias.md` — resolução de cada ponto [VAL] dos documentos da Fase 0 (D47). Prevalece sobre a proposta escrita no documento de origem.
4. `docs/fase-0/` — detalhamento da Fase 0:
   - `02-correspondencia-status.md` (migração da planilha);
   - `03-fluxos-detalhados.md` (máquina de estados F0–F3);
   - `04-matriz-acoes.md` (autorização por perfil);
   - `05-bibliotecas.md` (bibliotecas escolhidas);
   - `06-design-tokens.md` e `07-telas-chave.md` (interface).

Se uma tarefa contrariar essas fontes, pare e pergunte. Não resolva conflitos por conta própria. Antes de implementar um item marcado **[VAL]**, consulte sua resolução em `08-resolucao-pendencias.md`: categoria A é regra; P é parâmetro editável com o valor inicial indicado; E é comportamento provisório que deve ser trocável por configuração; M só se aplica à migração real. Item [VAL] que não esteja em 08: implemente como parâmetro editável ou pergunte.

## 3. Stack (D40, D29)

Next.js (App Router) + TypeScript estrito · Neon Postgres + Drizzle ORM · Zod · Tailwind CSS + shadcn/ui · Better Auth · PWA com Serwist e Dexie · Vercel Blob · grammY · web-push · Vitest + Playwright + axe-core · Vercel Cron. Não adicione dependências fora de `docs/fase-0/05-bibliotecas.md` sem registrar novo ADR.

## 4. Arquitetura em camadas (dependência sempre para dentro)

```text
app/             telas, rotas e ações de servidor (sem regra de negócio)
channels/        adaptadores finos: telegram, email, push (chamam casos de uso)
application/     casos de uso (abrir solicitação, aceitar triagem, transitar fase, atestar medição...)
domain/          regras puras e testáveis (dias úteis, fila D14, alçadas D09, segregação D25, estados D10)
infrastructure/  banco (Drizzle), arquivos (Blob), autenticação, envio de mensagens
jobs/            tarefas agendadas (alertas D11, resumo diário D35, backup D28)
```

- `domain/` não importa nada de `app/`, `infrastructure/` ou bibliotecas de framework.
- Canais não contêm regra de negócio; todos chamam os mesmos casos de uso.

## 5. Regras obrigatórias

1. **Autorização no servidor**, em cada caso de uso, seguindo `04-matriz-acoes.md`. Negação prevalece. Recusa retorna 403 e gera evento de auditoria. Exceção: para usuário externo fora do escopo, responda 404, também auditado, para não revelar a existência do registro (08, resolução de 04 VAL-49).
2. **Auditoria** de toda criação, alteração, decisão, acesso a conteúdo sensível, exportação e mudança de permissão (M16), com autor, data/hora, antes/depois e motivo.
3. **Nenhuma exclusão física** de entidade de negócio. Use exclusão lógica com autor, data e motivo. Descarte só pelo fluxo de D27.
4. **Versões imutáveis**: documento, foto original, checklist e fluxo nunca são sobrescritos (RN-008, RN-033, D12).
5. **Parâmetros editáveis** (prazos, limites, pesos) vêm da tabela de parâmetros com vigência (D12). Não fixe números no código.
6. **Dados apenas fictícios** em seeds, testes, exemplos e ambientes gratuitos (D31). Nunca copie dados da planilha real para o repositório.
7. **Segredos** só em variáveis de ambiente da Vercel. Nunca use prefixo `NEXT_PUBLIC_` para segredo. Nunca registre segredo, token ou dado pessoal em log.
8. **Notificações fora da plataforma** (e-mail, push, Telegram) levam só número do processo e tipo do evento (D35).
9. **Arquivos** vão direto do navegador para o Vercel Blob privado; acesso por URL temporária e autorizado (RN-013).
10. **Migrações de banco retrocompatíveis**: expandir antes de remover; nunca editar migração já aplicada.
11. **Valores monetários e quantitativos** em tipo decimal, nunca ponto flutuante.
12. **Atualização automática de telas** por verificação leve de versão, pausada com a aba oculta; proibido consultar dados completos a cada poucos segundos (D40).
13. **Rate limit** em login, rotas públicas e webhook do Telegram; webhook valida o segredo e ignora repetições.
14. **Acessibilidade WCAG 2.2 AA**: tokens de `06-design-tokens.md`, cor nunca como único indicador, `prefers-reduced-motion` respeitado.

## 6. Testes e definição de pronto

- Cada RF implementado tem ao menos um teste com o ID no nome (ex.: `RF-021B ratificação em 2 dias úteis`).
- Regras de `domain/` têm testes unitários (Vitest). Jornadas têm testes Playwright, incluindo verificação axe-core.
- Os casos de teste de autorização de `04-matriz-acoes.md` (seção 5) viram testes automatizados.
- Uma tarefa só está pronta quando tipagem, lint e testes passam e os critérios da PRD 17.2 são atendidos.

## 7. Fluxo de trabalho no Git

- Uma branch e um pull request por funcionalidade; nunca commit direto na `main`.
- Mensagens de commit em português, no formato `tipo: descrição` (`feat`, `fix`, `docs`, `test`, `refactor`, `chore`).
- O PR cita os RF e as decisões atendidos.

## 8. Idioma

Interface, mensagens e documentação em português do Brasil. Nomes de código (variáveis, funções, tabelas) em inglês, com termos de domínio mantidos quando não houver tradução precisa (ex.: `triagem` pode virar `screening`, mas `sei_number` mantém SEI).
