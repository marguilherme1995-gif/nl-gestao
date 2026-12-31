# Primeira migração — fundação e segurança do banco

**Projeto `nl-gestao-dev` · 29/12/2026 · Base documental `6474c32`**

O proprietário aprovou as dez decisões técnicas da fase 2.3.5. A fase 2.3.6 registra o planejamento da [etapa 1 do plano de migrações](plano-migracoes.md#sequência-futura). Nenhum objeto foi criado, nenhum ensaio foi executado e nenhuma migração foi gerada ou aplicada nesta fase. Instalar ferramentas, gerar arquivos e aplicar mudanças exigem autorizações próprias.

## Decisões aprovadas

| ID | Compromisso da primeira entrega |
| --- | --- |
| TEC-01 | Criar cinco esquemas vazios. Manter privados `cadastro`, `acesso`, `auditoria` e `operacao`. Reservar `api` para uma liberação futura. |
| TEC-02 | Criar quatro papéis técnicos sem login, com os limites descritos abaixo. |
| TEC-03 | Separar a propriedade da auditoria das demais estruturas e da futura escrita de eventos. |
| TEC-04 | Restringir os privilégios padrão dos dois proprietários da N&L e conferir o papel que efetivamente cria cada objeto. |
| TEC-05 | Manter `api` fechado. Preservar os esquemas expostos e as configurações atuais da Data API. |
| TEC-06 | Preservar o gatilho `ensure_rls` de `public`. Habilitar explicitamente a segurança por linha (RLS) na mesma transação de criação de cada futura tabela de negócio. |
| TEC-07 | Executar as mudanças da fundação como uma unidade transacional e cancelar o conjunto em caso de falha antes da confirmação. |
| TEC-08 | Adotar os 20 critérios F01 a F20. Registrar resultados e evidências separadamente quando os ensaios forem autorizados. |
| TEC-09 | Exigir ambiente isolado, cópias protegidas e recuperação validada antes da primeira aplicação no projeto hospedado. |
| TEC-10 | Adiar extensões, tabelas, usuários, perfis da aplicação e funcionalidades para as respectivas etapas. |

Ficam fora desta entrega a instalação de `btree_gist`, os dados iniciais da empresa, a criação de contas e do Administrador Geral, funções e políticas de negócio, login, mudanças no Auth, Storage, telas, Power BI e produção. Objetos fictícios dos testes pertencem exclusivamente ao ensaio isolado.

## Papéis e limites de acesso

Os quatro papéis do PostgreSQL têm finalidades técnicas distintas dos [seis perfis da aplicação](matriz-permissoes.md). Nenhum funcionário recebe esses papéis automaticamente. Mesmo o Administrador Geral atua pelas permissões da aplicação.

| Papel | Propriedade prevista | Limite inicial |
| --- | --- | --- |
| `nl_owner` | `cadastro`, `acesso`, `operacao` e `api` | Administração estrutural autorizada, sem uso ou criação em `auditoria` |
| `nl_audit_owner` | Somente `auditoria` | Sem uso ou criação nos outros quatro esquemas |
| `nl_executor` | Nenhuma | Sem uso ou criação nos cinco esquemas. Futuras operações internas dependerão de concessão específica |
| `nl_audit_writer` | Nenhuma | Sem acesso inicial. Quando houver trilha, receberá apenas o necessário para acrescentar eventos, sem editar ou apagar |

- Os quatro papéis ficarão sem login, senha própria, superusuário, criação de bancos ou papéis, replicação e atributo `BYPASSRLS`. A propriedade continua conferindo poderes sobre os objetos. Restringir quem pode assumir os proprietários e avaliar RLS forçada quando existirem tabelas.
- Negar uso e criação nos cinco esquemas a `PUBLIC`, `anon` e `authenticated`. Conferir permissões diretas, herdadas e possibilidade de assumir outros papéis. Prever só as associações administrativas indispensáveis ao executor da migração. Validar sua compatibilidade no ensaio isolado.
- Não conceder novos privilégios a `service_role`. Preservar papéis administrativos, serviços e estruturas gerenciadas pelo Supabase. Verificar privilégios efetivos sem revogações indiscriminadas.

### Objetos futuros

Cada objeto deverá ser criado sob o proprietário correspondente. Restringir, para esses criadores, os padrões de acesso público a tabelas, visões, rotinas, sequências, tipos e esquemas. Conferir especialmente a execução de funções e procedimentos por `PUBLIC`. Os padrões de privilégios dependem do criador efetivo. Uma revogação limitada ao esquema não anula uma concessão global do criador. Evitar mudanças nos padrões globais de `postgres` ou dos papéis gerenciados. Ver [privilégios padrão no PostgreSQL 17](https://www.postgresql.org/docs/17/sql-alterdefaultprivileges.html).

A primeira entrega termina com esquemas vazios. As futuras tabelas privadas deverão permanecer fechadas até a aprovação das políticas e dos testes de acesso permitido e negado. O gatilho existente atende a `public`. Nenhum gatilho adicional está previsto nesta etapa.

## Ordem de execução futura

1. **Conferência prévia.** Confirmar o destino, a versão, o papel de execução, o histórico de migrações, as permissões e o [inventário de segurança](inventario-supabase.md). Interromper diante de nomes já ocupados ou diferenças inesperadas. Não reaproveitar nem substituir objetos desconhecidos.
2. **Recuperação.** Antes da aplicação remota, guardar cópias externas protegidas fora do Git. Separar banco e arquivos, preservar as informações necessárias à recuperação de papéis, privilégios e configurações. Ensaiar a restauração local isolada com dados fictícios, conferir referências e comparar o ambiente com o destino. Registrar limitações de reprodução e interromper em caso de divergência.
3. **Transação.** Confirmar como a ferramenta controla a transação. Criar os papéis e as associações mínimas, criar os cinco esquemas com os proprietários corretos, restringir permissões e configurar padrões dos criadores. Conferir propriedade, associações e privilégios antes de confirmar. Uma falha nessa sequência deve reverter o conjunto.
4. **Validação posterior.** Repetir as verificações de leitura no destino autorizado, conferir SEG-01 a SEG-03 e consultar o Security Advisor. Se uma divergência aparecer depois da confirmação, interromper o avanço, manter a API fechada e planejar correção versionada ou recuperação autorizada.

## Critérios de aceitação

**Posição em 31/12/2026.** F01 a F14, F17, F18 e F20 permanecem pendentes para a fundação. As simulações de falha e colisão usaram objetos fictícios. A consulta ao Security Advisor antecedeu qualquer migração.

| Critério | Resultado comprovado | O que falta ou deve ser preservado |
| --- | --- | --- |
| F15 — aprovado localmente | A [reprodução de `ensure_rls`](ambiente-local-recuperacao.md#ensaio-do-gatilho-de-rls) ativou RLS nas seis tabelas criadas por `postgres` em `public`. O resultado se repetiu após reiniciar a instância. | Preservar o gatilho hospedado. Conferir o proprietário efetivo e ativar RLS explicitamente nas futuras tabelas privadas, conforme TEC-06. |
| F16 — parcial | A [leitura do destino](inventario-supabase.md#conferência-do-gatilho-em-31122026) reconfirmou SEG-01 e SEG-02. A execução direta também foi recusada no laboratório. | Reconferir SEG-03 no Auth de `nl-gestao-dev`. A última confirmação do cadastro público fechado é de 29/12/2026. |
| F19 — parcial | O [terceiro ensaio](ambiente-local-recuperacao.md#terceiro-ensaio-com-cópia-externa) validou os pacotes externos fictícios. O [ensaio de privilégios](ambiente-local-recuperacao.md#compatibilidade-de-privilégios) recuperou objetos com `postgres` em dois bancos da mesma instância. | Quando autorizado, restaurar em nova instância isolada os cinco esquemas e quatro papéis técnicos da N&L. Conferir associações, propriedade, privilégios padrão, acessos, dados fictícios, vínculos e arquivos aplicáveis após reinício. |
| TEC-09 — em aberto | Há evidência de recuperação local e de acesso aos pacotes externos de ensaio. | Antes da aplicação hospedada, confirmar o executor, validar [cópias protegidas](copias-protegidas.md) do estado anterior do destino e concluir as [verificações de Auth, sessões e Storage](ambiente-local-recuperacao.md#pendências-para-a-recuperação). Interromper diante de divergência. |

Usar ambiente isolado para criações de teste, conflitos e falhas simuladas. Após eventual aplicação autorizada, repetir no destino as conferências que só exigem leitura. Registrar ambiente, versão, papel, resultado observado e evidência sem segredos. A inspeção anterior da fase 2.3.5 serve de referência inicial.

| ID | Verificação | Resultado esperado |
| --- | --- | --- |
| F01 | Conferir os esquemas da N&L | Cinco esquemas previstos, vazios e sem exposição nova |
| F02 | Conferir os papéis técnicos | Quatro papéis previstos, sem contas de usuários |
| F03 | Conferir proprietários | Quatro esquemas de `nl_owner` e somente `auditoria` de `nl_audit_owner` |
| F04 | Verificar login dos quatro papéis | Nenhum admite conexão direta |
| F05 | Inspecionar atributos administrativos | Nenhum dos privilégios elevados vedados está presente |
| F06 | Verificar uso como `anon` | Acesso negado nos cinco esquemas |
| F07 | Verificar uso como `authenticated` | Acesso negado nos cinco esquemas |
| F08 | Tentar criar objetos como usuário comum | Criação negada, sem alteração residual |
| F09 | Verificar acesso de `nl_executor` à auditoria | Uso e criação negados |
| F10 | Revisar associações, herança e troca de papel | Nenhum caminho indevido para adquirir privilégios ou assumir proprietários |
| F11 | Criar tabela fictícia sob o proprietário previsto | Sem concessões públicas |
| F12 | Criar função fictícia sob o proprietário previsto | Sem execução por `PUBLIC`, `anon` ou `authenticated` |
| F13 | Criar sequência fictícia | Sem acesso público |
| F14 | Exercitar o padrão de criação de tabela privada | RLS habilitada explicitamente na transação de criação |
| F15 | Criar tabela de teste em `public` | O gatilho existente habilita RLS automaticamente |
| F16 | Revalidar SEG-01, SEG-02 e SEG-03 | Execução de `public.rls_auto_enable()` continua restrita e cadastro público fechado |
| F17 | Simular falha antes da confirmação | Nenhuma criação ou concessão parcial permanece |
| F18 | Simular colisão com objeto existente | Interrupção segura e objeto original preservado |
| F19 | Restaurar as cópias de ensaio | Estrutura, dados fictícios, arquivos aplicáveis, referências e permissões recuperáveis |
| F20 | Comparar o Security Advisor com o inventário | Nenhum alerta novo |

Os critérios da fundação complementam os ensaios D01 a D12 do plano e os cenários T01 a T45 da matriz. Manter pendentes os que dependem de módulos futuros.
