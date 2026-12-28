# Plano de migrações da fundação — fase 2.3.1

**Somente planejamento.** Nenhuma migração foi gerada, aplicada ou testada. A aprovação do desenho, a autorização para gerar arquivos e a autorização para aplicá-los são etapas distintas. Não alterar o projeto hospedado nesta fase.

Ler o [modelo](modelagem-banco.md), o [dicionário](dicionario-dados.md) e os [32 cenários de aceitação](matriz-permissoes.md). As etapas abaixo representam dependências lógicas, sem impor um arquivo por etapa.

## Questões a resolver

| Tema | Opção proposta para avaliação | Decisão necessária e efeito |
| --- | --- | --- |
| Fronteira organizacional | Uma empresa inicial, escopo explícito e catálogos técnicos globais | Confirmar se haverá grupo empresarial ou funcionário compartilhado. Afeta unicidade de conta e política por empresa |
| Obras e unidades | Escopos independentes, negar inferências | Definir relação entre obra e unidade financeira e cobertura de substitutos |
| Cargos e perfis | Manter históricos distintos, vedar combinações incompatíveis | Definir cargos simultâneos e perfis acumuláveis, sem flexibilizar o limite do operador |
| Máquinas e vínculos | Impedir apenas duplicidades por par | Definir múltiplos operadores por turno, atuação em mais de uma máquina e lotação simultânea em obras diferentes |
| Lançamento | Regras por obra e tipo, bloqueio se ausente | Escolher modo inicial, calendário, contingências, reenvios, prazo retroativo e política em transições |
| Governança | Revisão independente, MFA obrigatório para o Administrador Geral | Validar suplentes, perda do último fator, MFA dos outros perfis, janelas de sessão e reautenticação |
| Histórico | Versões no negócio e trilha segregada | Validar retenção por classe, acesso à investigação, destino externo, recuperação e responsáveis pelos expurgos |
| Integrações | Exposição mínima em api e relatórios separados | Confirmar quais leituras exigem auditoria obrigatória, regras de exportação e escopo da futura identidade Power BI |

## Sequência futura

| Etapa | Dependências e entrega proposta | Critério para avançar |
| --- | --- | --- |
| 0. Inventário | Após autorização, identificar versão real de PostgreSQL, extensões, esquemas expostos, grants de objetos e criadores, recursos do plano, Auth, backups e restauração. Separar ambientes | Aprovar diagrama, decisões relevantes, inventário e ensaio de recuperação. Não inferir a configuração remota pelo HTTP 200 da fase 2.2 |
| 1. Fronteiras | Preparar esquemas privados, proprietários, executor mínimo, escritor da trilha e privilégios padrão restritos. Manter api fechada | Usuário comum e anônimo não descobrem nem alteram fontes privadas. Conferir privilégios herdados e funções |
| 2. Identidade | Empresa, cargos, funcionários, histórico, contas locais e sessões. Validar FK para PK de auth.users sem modificar objetos gerenciados | Conta sem vínculo confirmado não obtém dados. Testar desligamento, expiração, tentativa de exclusão externa e preservação do ID de autoria |
| 3. Escopo e catálogos | Unidades, obras, máquinas mínimas, escopos, perfis, permissões, perfil_permissao e tipos_evento. Preparar catálogo versionado dos cinco perfis sem atribuir pessoas | Confrontar códigos e limites com a matriz. Um cargo isolado não concede acesso |
| 4. Decisões e evidência | Decisões, eventos, entregas e canal independente de recusas. Preparar gravação e captura de falhas antes de abrir qualquer alteração privilegiada | Simular falha e reversão, duplicidade de entrega, leitura indevida e preservação de negativas |
| 5. Autoridade | Atribuições, exceções e fluxo de provisionamento e sucessão. Vincular a decisão, versão de acesso e evidência em uma transação | Testar inicialização única e conflito de remoções. Nesta etapa não prever identidade real em migração ou carga inicial |
| 6. Operação | Lotações, vínculos e regras de modo com vigências. Validar chaves compostas e regras temporais | Troca de obra, configuração concorrente e limites dos intervalos passam nos testes |
| 7. Exposição mínima | Finalizar políticas RLS, projeções e rotinas revisadas. Liberar cada operação explicitamente com testes de contrato antes de conectar dados privados ao painel | Testar pelas superfícies efetivamente disponíveis, inclusive Data API direta com papel comum. Bloquear rotas sem cobertura equivalente |
| 8. Homologação | Recriar ambiente descartável e repetir atualização sobre cópia sintética da versão anterior. Revisar diferenças, tempos de bloqueio e planos de consulta | Aceite técnico e do proprietário, evidências sem segredos e autorização separada por ambiente |

Ativar RLS ao criar cada tabela privada e manter acesso negado até suas políticas estarem validadas. Não adiar proteção para a etapa de exposição. Não criar endpoints, cadastros operacionais completos, lançamentos financeiros ou integrações analíticas antecipadamente.

## Ensaios obrigatórios propostos

Todos os ensaios são futuros, com dados sintéticos e em ambiente isolado. Para cada execução, registrar versão, papel, ação, escopo, resultado esperado e obtido e referência de evidência sanitizada. Não validar RLS apenas com proprietário ou chave de serviço.

| Caso | Procedimento de teste | Resultado esperado |
| --- | --- | --- |
| D01 | Combinar conta de uma empresa com escopo, decisão, executor ou alvo estruturado de outra | Rejeição por integridade referencial mesmo antes de verificar permissões |
| D02 | Usar intervalos contíguos, depois sobrepostos e vínculo além do fim da lotação | Permitir fronteira compartilhada e bloquear interseção proibida e extrapolação |
| D03 | Duas sessões independentes tentam retirar titulares distintos quando restam dois. Repetir por suspensão de funcionário e por lote | Após a primeira confirmação a outra transação reavalia e recusa a perda do último titular. Um convite não conta |
| D04 | Concorrer na primeira ativação e repetir após encerramento ou restauração | Uma única concessão com trilha, sem reabertura pela ausência de titular |
| D05 | Enviar lançamento simultaneamente à transferência ou troca de modo, depois repetir o envio | Ordem consistente, nenhuma gravação com vínculo inválido e nenhum fato duplicado |
| D06 | Consultar visão, função, exportação e recurso direto como operador, inclusive com token anterior ao bloqueio | Nenhum valor financeiro, nenhum campo de outra máquina e recusa após revogação |
| D07 | Interromper captura local, coletor externo ou Auth entre etapas | Sem mutação sem trilha. Fila retoma cópia externa sem duplicar. Falha externa não restaura acesso revogado |
| D08 | Tentar rever o próprio ato, alterar a trilha como Administrador Geral e consultar dados ao trocar de usuário | Recusar conflito de interesse e adulteração. Não reutilizar conteúdo privado entre sessões |

Registrar também os resultados de T01 a T32 conforme as funcionalidades existirem. Identificar o que depende de módulos futuros como pendente, sem declarar aprovação por ausência da superfície.

## Aplicação, recuperação e evolução

- Versionar mudanças futuras em ordem, com revisão de dependências e de permissões por outra pessoa habilitada. Nunca guardar credenciais, contatos ou usuários reais nos arquivos. Não editar retrospectivamente migrações já aplicadas.
- Antes de executar, comparar estado esperado e observado e interromper em divergência. Definir janela, limites de espera por bloqueio, responsáveis, perda tolerável e tempo de recuperação. Preferir alterações aditivas, validação de dados existentes e remoção posterior somente com autorização.
- Agrupar operações compatíveis em transações. Isolar manutenção de índices que exija execução fora delas. Em falha, interromper a sequência, reverter a transação aberta e manter a API fechada. Para mudança confirmada, preferir correção versionada. Não remover tabelas, desabilitar RLS ou abrir concessões para contornar erro.
- Se restauração for necessária e autorizada, ensaiar em destino separado, reconciliar identidades, revogações, marcador de inicialização, último titular, filas, auditoria externa e descartes obrigatórios antes da reabertura. Validar novamente acessos permitidos e negados.
- Somente após validação do contrato, planejar tipos TypeScript derivados do esquema exposto, sem portar credenciais ou fontes privadas para o navegador. As [orientações de segurança da Data API](https://supabase.com/docs/guides/api/securing-your-api) e as [garantias transacionais do PostgreSQL](https://www.postgresql.org/docs/current/transaction-iso.html) orientam a revisão.
