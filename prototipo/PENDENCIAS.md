# Limitações e ajustes pendentes do protótipo

Levantados durante a construção. Nenhum impede a demonstração. Os itens marcados **[Modelo]** também valem para o modelo de dados da aplicação definitiva.

## Modelo de dados

1. **[Modelo] Campos ainda guardados como extras nos registros.** As telas usam tipos estendidos locais. Devem entrar em `tipos.ts` e no esquema real:
   - `Processo`: `autorId`, `pendencias` (RF-022), `resultado` (não aceita, desistência), `formulario` do rascunho, `proximaAcao`, `prioridadeProposta`;
   - `Fase`: motivo e ciclo de repetição;
   - `Tarefa`: `concluidaEm`;
   - `NaoConformidade`: `notificadaEm`, `ciclos`, `evidencia`, `verificacao`, `vistoriaId`, `itemId` e as situações `cancelada` e `notificada`;
   - `Medicao`: `etapas` (percentual por etapa), `boletim`, `historico`;
   - `Foto`: `imagem`, `derivadaDe`, `anotada`, `localConfirmado`;
   - `Vistoria`: `pacoteBaixadoEm`, `ultimoEnvio`, `medicaoPreliminar`;
   - `Usuario`: situação da conta, situação do 2FA e último acesso;
   - `Licao`: revisor e motivo de devolução;
   - `Notificacao`: situação "arquivada" (RF-122);
   - `Documento`: `validade`.
2. **[Modelo] Compartilhamento explícito com externos (D42).** Hoje é deduzido por comunicações e contratos. Falta um campo como `compartilhadoCom` em processo e documento, com `downloadLiberado`.
3. **[Modelo] Aditivos e garantias com vencimento** não existem no contrato mínimo; o relatório RF-121C aparece vazio, com explicação.

## Parâmetros (D12)

4. Aprovar um parâmetro em `/administracao` **não altera os cálculos**: `regras.ts` usa os valores iniciais fixos (inatividade, feriados). A tela avisa isso. Na aplicação definitiva, as regras leem a tabela de parâmetros com vigência.
5. Faltam na semente os parâmetros de janela "a vencer" (15 dias), vencimentos (30 dias), alerta de vigência do contrato (30 dias), aviso de fim do acesso externo (30 dias) e os limites de imagem, CAD, vídeo e texto de D17.

## Comportamento

6. **Processos criados no navegador** abrem por `/processos/[id]` no `next start`. Num export estático, não abririam.
7. **Preferências de aviso** (avisos opcionais, celular, Telegram) ficam só na tela e se perdem ao navegar.
8. **Ranking** quase sempre mostra 100% no prazo com a semente; muda ao concluir tarefas vencidas.
9. **Medição "em análise"** não é usada na semente; a aprovação só parte de "atestada".
10. **Cancelar e reabrir processo**, filtros salvos e seleção em lote ficaram fora do protótipo.
11. **Mapa** está fora do MVP (05-6); não há mapa no protótipo.
