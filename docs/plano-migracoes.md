# Plano de migrações da fundação — fase 2.3.1, revisado em 31/12/2026

**Situação em 31/12/2026.** O proprietário aprovou [MIG-01 a MIG-10](primeira-migracao.md#recomendações-aprovadas-para-a-primeira-migração) para a etapa 1. A primeira migração foi gerada, executada e testada somente em laboratório. O [quarto ensaio](ambiente-local-recuperacao.md#quarto-ensaio-de-restauração) atendeu F19 para a fundação local com ajuste nas permissões durante a recuperação. TEC-09 continua em aberto e a aplicação hospedada permanece bloqueada.

**Situação na fase 2.3.3-C, em 29/12/2026.** O [inventário e as correções SEG-01 a SEG-03](inventario-supabase.md) foram verificados em desenvolvimento. Nenhuma migração foi gerada, aplicada ou testada. A aprovação do desenho, a autorização para gerar arquivos e a autorização para aplicá-los são etapas distintas.

**Fase 2.3.4, 29/12/2026.** As [dez decisões aprovadas](../PROJECT.md#fase-234--decisões-aprovadas-em-29122026) entram gradualmente, conforme as dependências abaixo. A primeira entrega planejada se limita à etapa 1. Nenhuma migração foi gerada, aplicada ou testada nesta revisão.

**Preservação das correções.** As intervenções manuais não serão reproduzidas automaticamente pelo histórico de migrações. Antes de avançar em cada ambiente, confirmar o cadastro público fechado no Auth, a ausência de execução por `PUBLIC`, `anon`, `authenticated` e `service_role` na função `public.rls_auto_enable()` e a integridade do gatilho `ensure_rls`. Investigar divergências antes de modificar objetos. Validar o gatilho com tabela de teste em ambiente isolado autorizado e repetir o Security Advisor após mudanças de privilégios.

Ler o [modelo](modelagem-banco.md), o [dicionário](dicionario-dados.md) e os [45 cenários de aceitação](matriz-permissoes.md). As etapas abaixo representam dependências lógicas, sem impor um arquivo por etapa.

## Requisitos consolidados e decisões restantes

As decisões confirmadas de 29/12/2026 constam em [PROJECT.md](../PROJECT.md), [acesso](arquitetura-acesso.md) e [matriz](matriz-permissoes.md). Não reabrir como pendências a autonomia operacional, vínculo temporário, inexistência de conta de terceiro, coleta mensal/contratual externa, cobrança fixa + excedentes, finanças gerais manuais e vínculos opcionais. Os mecanismos físicos continuam propostas.

| Tema | Decisão confirmada | Pendência / impacto |
| --- | --- | --- |
| Organização | Empresa única, seis perfis incluindo `proprietario`, obras sem unidade permitidas e substituições temporárias auditadas | Validar futuras delegações e verificar se existe código próprio de frota antes de usar a sequência `NL-001` |
| Vínculos | Autorizações simultâneas permitidas, execução exclusiva por operador e máquina, lotação física exclusiva, transferências sem sobreposição no mesmo dia | Escolher o mecanismo de controle de intervalos e testar concorrência |
| Leituras | Interno no fim de serviço, envio no dia; terceiro coleta disponível mensal/final | Fuso de obra, medidor substituído, prazo retroativo fora do dia, precisão da leitura externa e lacunas |
| Correções | Encarregado aprova solicitação do operador, corrige os próprios e preserva o original; ajuste de fechado | Tipos de ajuste e repercussão financeira, estorno financeiro e política de revisão de privilégios (não rotina) |
| Contratos | Mensalidade, franquia, excedentes, reajustes versionados, fechamento direto | Prorrateio, elegibilidade de horas, lacunas, contratos com diferentes máquinas e transições de vigência |
| Combustível/manutenção | Responsabilidade separada; combustível de terceiro não é gasto N&L, documentação de avaria e cobrança | Precedência de regras por máquina/obra/contrato e procedimento de apuração |
| Financeiro | Geral, categorias/subcategorias, centros de custo, obrigações/baixas parciais e anexos, sem integração bancária | Competência, tipos e rateios, limites de pagamento a maior, indicadores, moeda/precisão e política de estorno |
| Autenticação | MFA individual obrigatório, TOTP inicial, sessões simultâneas, revogação e [limites do piloto](arquitetura-acesso.md#piloto-de-sessões) | Validar o comportamento em campo, compatibilidade de passkeys e recuperação da conta geral |
| Infraestrutura e histórico | Separação dev/prod, custo mínimo seguro, [cópias protegidas e metas de recuperação](copias-protegidas.md), Power BI futuro | Hospedagem comercial, plano, retenção por classe, responsáveis operacionais, medição de RPO e RTO, cobertura de logs, projeções e identidade Power BI |

## Quando retomar as pendências

Antes de fixar uma regra no banco, na interface ou em um cálculo, verificar se ela depende de alguma decisão aberta. Se depender, apresentar ao Administrador Geral o caso concreto, as opções e o impacto da escolha. Registrar a decisão nos documentos afetados e rever os cenários de teste correspondentes. Se uma dependência surgir antes da etapa prevista, antecipar apenas aquela decisão.

| Antes de | Retomar com o Administrador Geral |
| --- | --- |
| Definir as primeiras restrições de perfis, escopos e vínculos | Conferir o padrão de identificação usado pela frota e detalhar a representação das substituições. Manter as delegações reservadas bloqueadas. |
| Definir as políticas de autenticação e auditoria | Testar os parâmetros aprovados no celular e computador, medir revogação, validar cobertura de registros, retenção e eventual suporte a passkeys. |
| Validar o registro de serviços e horímetros | Fuso, troca de medidor, envio tardio e tratamento de lacunas em leituras externas. |
| Atribuir custos de combustível e manutenção | Precedência das regras de responsabilidade e apuração de mau uso. |
| Calcular o primeiro fechamento contratual | Mês parcial, reajuste durante a vigência, horas elegíveis, ausência de leitura e ajustes de período fechado. |
| Consolidar o financeiro e disponibilizar indicadores | Competência, moeda, precisão, rateios, pagamentos a maior, estornos e fórmulas. Definir também a visibilidade dos anexos antes de liberar documentos. |
| Conectar o Power BI | Identidade de leitura, campos permitidos e acesso a relatórios e exportações. |
| Aplicar mudanças no banco e preparar a produção | Planejar e ensaiar a recuperação antes da aplicação. Antes da produção, definir o responsável pela recuperação da conta geral, avaliar hospedagem comercial e plano, validar ambientes separados e restauração de banco e arquivos. |

## Sequência futura

O [plano técnico da primeira migração](primeira-migracao.md) detalha a etapa 1 aprovada na fase 2.3.5 e documentada na fase 2.3.6. Os [critérios F01 a F20](primeira-migracao.md#critérios-de-aceitação) cobrem estrutura, permissões, objetos de ensaio, reversão e recuperação. A aprovação dos critérios antecede sua execução. As etapas 2 a 8 permanecem fora da primeira migração.

| Etapa | Dependências e entrega proposta | Critério para avançar |
| --- | --- | --- |
| 0. Inventário | Concluído em desenvolvimento. Revalidar versão, extensões, exposição, privilégios por criador, Auth, Storage e recursos de recuperação no ambiente de destino, sem consultar dados reais ou segredos | Revisar diferenças e impacto. Aprovar geração separadamente. Ensaiar recuperação antes da aplicação autorizada |
| 1. Fronteiras | Preparar os cinco esquemas vazios, os quatro papéis técnicos e os privilégios padrão dos dois proprietários em uma transação. Manter `api` fechado | Validar acesso negado, propriedade, herança e reversão em ambiente isolado. Confirmar a recuperação antes de aplicar e comparar os resultados posteriores com o inventário |
| 2. Identidade | Empresa, cargos, funcionários, histórico, contas locais e sessões. Validar FK para PK de auth.users sem modificar objetos gerenciados | Conta sem vínculo confirmado não obtém dados. Testar desligamento, expiração, tentativa de exclusão externa e preservação do ID de autoria |
| 3. Escopo e catálogos | Unidades, obras, máquinas mínimas, escopos, perfis, permissões, perfil_permissao e tipos_evento. Preparar catálogo versionado dos seis perfis aprovados, sem criar contas reais ou conceder acesso aos papéis reservados | Confrontar códigos e limites com a matriz. Um cargo isolado não concede acesso |
| 4. Decisões e evidência | Decisões, eventos, entregas e canal independente de recusas. Preparar gravação e captura de falhas antes de abrir qualquer alteração privilegiada | Simular falha e reversão, duplicidade de entrega, leitura indevida e preservação de negativas |
| 5. Autoridade | Atribuições, exceções e fluxo de provisionamento e sucessão. Vincular a decisão, versão de acesso e evidência em uma transação | Testar inicialização única e conflito de remoções. Nesta etapa não prever identidade real em migração ou carga inicial |
| 6. Operação | Lotações, vínculos e regras de modo com vigências. Modelar referências para regime interno/terceiro e validar chaves compostas e regras temporais | Troca de obra, configuração concorrente e limites dos intervalos passam nos testes |
| 7. Exposição mínima | Finalizar políticas RLS, projeções e rotinas revisadas. Liberar cada operação explicitamente com testes de contrato antes de conectar dados privados ao painel | Testar pelas superfícies efetivamente disponíveis, inclusive Data API direta com papel comum. Bloquear rotas sem cobertura equivalente |
| 8. Homologação | Recriar ambiente descartável e repetir atualização sobre cópia sintética da versão anterior. Revisar diferenças, tempos de bloqueio e planos de consulta | Aceite técnico e do proprietário, evidências sem segredos e autorização separada por ambiente |

Ativar RLS ao criar cada tabela privada e manter acesso negado até suas políticas estarem validadas. Não adiar proteção para a etapa de exposição. Não criar endpoints, cadastros operacionais completos, contratos/fechamentos reais, lançamentos financeiros, armazenamento offline, integrações bancárias ou analíticas antecipadamente. As extensões conceituais do dicionário são roteiro de módulos posteriores; não ampliar automaticamente a fundação.

## Ensaios obrigatórios propostos

Os casos D01 a D12 serão ensaiados com dados sintéticos em ambiente isolado. Para cada execução, registrar versão, papel, ação, escopo, resultado esperado e obtido e referência de evidência sanitizada. Não validar RLS apenas com proprietário ou chave de serviço.

| Caso | Procedimento de teste | Resultado esperado |
| --- | --- | --- |
| D01 | Combinar conta de uma empresa com escopo, decisão, executor ou alvo estruturado de outra | Rejeição por integridade referencial mesmo antes de verificar permissões |
| D02 | Usar intervalos contíguos, depois sobrepostos e vínculo além do fim da lotação | Permitir fronteira compartilhada e bloquear interseção proibida e extrapolação |
| D03 | Duas sessões independentes tentam retirar titulares distintos quando restam dois. Repetir por suspensão de funcionário e por lote | Após a primeira confirmação a outra transação reavalia e recusa a perda do último titular. Um convite não conta |
| D04 | Concorrer na primeira ativação e repetir após encerramento ou restauração | Uma única concessão com trilha, sem reabertura pela ausência de titular |
| D05 | Enviar lançamento simultaneamente à transferência ou troca de modo, depois repetir o envio | Ordem consistente, nenhuma gravação com vínculo inválido e nenhum fato duplicado |
| D06 | Consultar visão, função, exportação e recurso direto como operador, inclusive com token anterior ao bloqueio | Nenhum valor financeiro, nenhum campo de outra máquina e recusa após revogação |
| D07 | Interromper captura local, coletor externo ou Auth entre etapas | Sem mutação sem trilha. Fila retoma cópia externa sem duplicar. Falha externa não restaura acesso revogado |
| D08 | Tentar autoelevar privilégios, corrigir fato próprio no escopo do encarregado, alterar a trilha como Administrador Geral e trocar de usuário | Negar autoelevação e adulteração; aceitar retificação operacional auditada, sem revisor superior. Não reutilizar conteúdo privado entre sessões |
| D09 | Encarregado fecha operação e lança despesa própria; operador/encarregado tentam consultar fontes comerciais/financeiras, anexos, agregações e API | Fechamento direto, gasto próprio acessível somente no escopo, nenhuma informação geral ou preço comercial em respostas ou arquivos |
| D10 | Em módulos futuros, repetir fechamento, ajuste, despesa e baixa parcial; reajustar contrato e restaurar cópia | Origem única, versões históricas e ajuste rastreável, pendência reconciliada; nenhum fechamento ou título original sobrescrito |
| D11 | Simular ausência de leitura externa, troca de máquina e regime de execução | Não fabricar leitura; vínculo temporal correto e terceiro sem conta; impedir cálculo definitivo incompleto sem regra validada |
| D12 | Testar MFA, passkey incompatível, revogação e projeção do perfil executivo | Sem dispensa de verificação; TOTP alternativo, sessão revogada negada; proprietário consulta sem escrever |

Registrar também os resultados de T01 a T45 conforme as funcionalidades existirem. Identificar o que depende de módulos futuros como pendente, sem declarar aprovação por ausência da superfície.

**Condição anterior à primeira aplicação hospedada (decisão 10 e TEC-09).** Fazer backup externo protegido, fora do Git, com cópias separadas de banco e arquivos. Ensaiar a restauração local em ambiente isolado com dados fictícios. Conferir permissões, integridade e referências entre banco e arquivos. Interromper diante de divergências. Registrar resultados sem segredos e obter autorização de aplicação. Avaliar o plano Pro antes da produção.

**Avanço em 30/12/2026.** Após os dois ensaios com cópias locais, o [terceiro ensaio](ambiente-local-recuperacao.md#terceiro-ensaio-com-cópia-externa) confirmou a recuperação em nova instância isolada usando os pacotes cifrados do Drive e a chave do pendrive. Os dados fictícios, arquivos, papéis e acessos coincidiram com as referências após reiniciar. A restauração de papéis e proprietários exigiu privilégios administrativos locais.

### Resultados e próximos passos em 31/12/2026

O [ensaio de privilégios](ambiente-local-recuperacao.md#compatibilidade-de-privilégios) usou herança temporária sobre donos fictícios. Na recuperação da fundação, `postgres` assumiu os dois proprietários com `SET` temporário, sem herança e sem assumir `supabase_admin`. A conferência anterior à confirmação verificou a retirada dos vínculos temporários.

**Controles aprovados.** O [F15 passou localmente](ambiente-local-recuperacao.md#ensaio-do-gatilho-de-rls) para tabelas criadas por `postgres` em `public`. Manter a ativação explícita de RLS nas tabelas privadas. O [F16 foi aprovado no destino](inventario-supabase.md#revalidação-do-f16) após a confirmação de SEG-01, SEG-02 e SEG-03 em 31/12/2026.

| Etapa | Situação | Resultado ou condição para avançar |
| --- | --- | --- |
| [Geração](primeira-migracao.md#critérios-para-geração) | Concluída com autorização própria | Um arquivo da fundação. A versão executada está identificada pelo SHA-256 nos [critérios de aceitação](primeira-migracao.md#critérios-de-aceitação). |
| [Execução exclusivamente local](primeira-migracao.md#critérios-para-execução-local) | Concluída com ressalva de revisão | F01 a F15, F17 e F18 passaram. O proprietário aprovou os seis blocos após a execução. A revisão prévia por outra pessoa habilitada não foi registrada e permanece pendente. |
| [Quarto ensaio](ambiente-local-recuperacao.md#quarto-ensaio-de-restauração) | F19 atendido para a fundação local com ajuste | Os cinco esquemas vazios e quatro papéis foram recuperados. Permissões e exportação lógica coincidiram com a origem após reiniciar. Repetir a validação com dados e arquivos vinculados quando existirem. |
| Aplicação hospedada | Bloqueada | Concluir a revisão independente e TEC-09, conferir as [pendências de recuperação](ambiente-local-recuperacao.md#pendências-para-a-recuperação) e obter autorização específica. Após eventual aplicação, repetir F16 e comparar o Security Advisor com o inventário para F20. |

**TEC-09.** Revalidar o inventário e os privilégios do executor, preparar e validar cópias externas protegidas do estado anterior de `nl-gestao-dev` e verificar Auth, revogação de sessões e Storage conforme aplicável. Conferir também a recuperação dos vínculos entre o banco e os arquivos. Registrar limitações e interromper diante de divergências.

**Antes de confirmar uma restauração.** Comparar os privilégios efetivos de `public.rls_auto_enable()` com a origem. A recuperação local exigiu retirar concessões diretas de execução aos três papéis de cliente, além de conferir `PUBLIC`. Aplicar o [controle de recuperação](ambiente-local-recuperacao.md#correção-das-permissões-da-função-de-rls) em restaurações equivalentes. A correção não integra a migração nem modificou os pacotes.

## Aplicação, recuperação e evolução

- Versionar mudanças futuras em ordem, com revisão de dependências e de permissões por outra pessoa habilitada. Nunca guardar credenciais, contatos ou usuários reais nos arquivos. Usar recursos gratuitos adequados em desenvolvimento; avaliar plano Supabase e hospedagem comercial compatível antes da produção. Não editar retrospectivamente migrações já aplicadas.
- Antes de executar, comparar estado esperado e observado e interromper em divergência. Definir janela, limites de espera por bloqueio e responsáveis. Verificar se a operação atende às [metas de recuperação do ambiente](copias-protegidas.md#frequência-e-metas). Preferir alterações aditivas, validação de dados existentes e remoção posterior somente com autorização.
- Agrupar operações compatíveis em transações. Isolar manutenção de índices que exija execução fora delas. Em falha, interromper a sequência, reverter a transação aberta e manter a API fechada. Para mudança confirmada, preferir correção versionada. Não remover tabelas, desabilitar RLS ou abrir concessões para contornar erro.
- Planejar cópias separadas do banco e dos objetos de Storage, verificando referências, integridade e permissões. Se restauração for necessária e autorizada, ensaiar ambos em destino separado, reconciliar identidades, revogações, marcador de inicialização, último titular, filas, auditoria externa e descartes obrigatórios antes da reabertura. Validar novamente acessos permitidos e negados.
- Somente após validação do contrato, planejar tipos TypeScript derivados do esquema exposto, sem portar credenciais ou fontes privadas para o navegador. As [orientações de segurança da Data API](https://supabase.com/docs/guides/api/securing-your-api) e as [garantias transacionais do PostgreSQL](https://www.postgresql.org/docs/current/transaction-iso.html) orientam a revisão.
