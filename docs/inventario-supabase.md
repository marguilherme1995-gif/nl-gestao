# Supabase de desenvolvimento — inventário e correções

**29/12/2026 · Fases 2.3.2 a 2.3.3-C · Base do repositório `1517d48`**

O inventário reuniu consultas de leitura aos catálogos do PostgreSQL, ao Supabase Auth e ao Security Advisor, capturas do painel e confirmações do proprietário. As duas intervenções manuais do proprietário estão registradas abaixo. A fase 2.3.3-C trata apenas da documentação. Nenhuma migração foi gerada ou aplicada.

## Ambientes e decisões

- **Desenvolvimento.** O proprietário confirmou que `nl-gestao-dev` é o único projeto atual, exclusivo para desenvolvimento e testes com dados fictícios. A configuração local aponta para ele. Manter o plano Free enquanto atender às necessidades dessa etapa.
- **Produção.** O proprietário reservou `nl-gestao-prod` para o sistema oficial com dados reais. Criar somente perto da implantação e com autorização específica. Não há outro projeto previsto agora. A separação física e as configurações de produção ainda precisarão ser verificadas.
- **Acesso.** Preservar contas individuais, entrada por convite administrativo e MFA. O cadastro público foi fechado. A aplicação ainda precisa implementar o fluxo de convites, a exigência do segundo fator, a autorização por operação e a revogação. O painel demonstrativo permanece público e fictício.

## Inventário da fase 2.3.2

| Área | Evidência observada em desenvolvimento |
| --- | --- |
| Ambiente | Ativo e saudável, São Paulo (`sa-east-1`), PostgreSQL 17.12, fuso UTC. Confirmada a chave primária `auth.users.id` |
| Estrutura | Nenhum esquema de negócio da N&L, nenhuma tabela ou visão em `public`, nenhuma migração registrada e nenhuma Edge Function |
| Esquemas observados além dos catálogos do PostgreSQL | `auth`, `extensions`, `graphql`, `graphql_public`, `pgbouncer`, `public`, `realtime`, `storage` e `vault` |
| Extensões instaladas | `plpgsql` 1.0, `pg_stat_statements` 1.11, `uuid-ossp` 1.1, `pgcrypto` 1.3 e `supabase_vault` 0.3.2 |
| Intervalos de vigência | `btree_gist` 1.7 disponível, ainda sem instalação. Avaliar a extensão para aplicar as regras aprovadas na fase 2.3.4 |
| Data API | Esquemas selecionados no painel: `public` e `graphql_public`. Nenhuma tabela disponível, zero de uma função marcada, exposição automática de novas tabelas desligada |
| Consultas | Caminho adicional de busca com `public` e `extensions`, limite de 1.000 linhas por resposta e conexões configuradas automaticamente |
| Storage e Realtime | Nenhum bucket, nenhuma política em `storage` e nenhuma tabela na publicação `supabase_realtime` |
| Permissões | `anon` e `authenticated` tinham uso de `public`, sem criação nesse esquema e sem privilégio de ignorar RLS. Os privilégios padrão de objetos em `public` variavam entre os criadores `postgres` e `supabase_admin` |
| Verificadores | Dois avisos de segurança inicialmente. Sem apontamentos de desempenho ou saúde no inventário |

O painel mostrava a função desmarcada mesmo quando o catálogo do PostgreSQL indicava permissão efetiva de execução. Conferir as duas fontes separadamente. Os avisos por si só não demonstram que uma chamada externa ao gatilho tenha sido possível.

## Correções verificadas

O proprietário executou as alterações no painel do projeto de desenvolvimento. A verificação independente usou apenas leitura.

| ID e fase | Motivo e intervenção em 29/12/2026 | Evidência posterior |
| --- | --- | --- |
| SEG-03 · 2.3.3-A | O cadastro livre contrariava a entrada por convite. O proprietário desligou **Allow new users to sign up** | O Auth passou de `disable_signup=false` para `true`. A confirmação por e-mail permaneceu exigida (`mailer_autoconfirm=false`) |
| SEG-01 · 2.3.3-B | O papel anônimo herdava execução de `public.rls_auto_enable()` | Permissão efetiva de `anon` ausente. Aviso 0028 eliminado |
| SEG-02 · 2.3.3-B | O papel autenticado herdava execução da mesma função | Permissão efetiva de `authenticated` ausente. Aviso 0029 eliminado |

**Intervenção conjunta em SEG-01 e SEG-02.** No SQL Editor, o proprietário revogou a execução apenas dessa função de `PUBLIC`, `anon` e `authenticated`. A retirada de `PUBLIC` elimina a concessão comum a todos os papéis. O catálogo confirmou a ausência dessa concessão e a manutenção da execução pelo proprietário da função, `postgres`. O Security Advisor concluiu a nova análise com **zero erros, zero avisos e zero sugestões**.

**Gatilho preservado.** A conferência de 29/12/2026 foi estrutural. A função do tipo `event_trigger` manteve `SECURITY DEFINER`. O gatilho `ensure_rls` permaneceu ativo em `ddl_command_end` para `CREATE TABLE`, `CREATE TABLE AS` e `SELECT INTO`. A lógica de ativação de segurança por linha (RLS) abrange `public`. Habilitar RLS explicitamente em cada futura tabela privada.

## Autenticação e sessões

| Controle | Estado observado | Validação restante |
| --- | --- | --- |
| Entrada | E-mail habilitado, login anônimo e vinculação manual desativados | Testar convite autorizado e recusa de cadastro livre em ambiente de testes |
| Segundo fator | Aplicativo autenticador (TOTP) habilitado, máximo de 10 fatores por pessoa. SMS e passkeys desabilitados | Exigir e validar MFA no servidor e no banco. Avaliar passkeys e recuperação do Administrador Geral antes da produção |
| Verificação inicial | Limite de 15 minutos habilitado para sessões AAL1 sujeitas à confirmação de fator | Testar o fluxo antes e depois do segundo fator |
| Sessões | Sessão única desativada. Sem duração máxima ou limite por inatividade configurados no provedor | Testar revogação com token ainda válido e os [limites aprovados para o piloto](arquitetura-acesso.md#piloto-de-sessões) |
| Tokens | Acesso por 3.600 segundos, detecção de reutilização indevida habilitada e intervalo de reutilização de 10 segundos | Testar renovação e isolamento entre contas. A validade do token não limita a duração total da sessão |

## Recuperação e limites

Na data do levantamento, o plano Free indicava 500 MB de banco, 1 GB de arquivos, um dia de logs da API e do banco e 24 horas de auditoria do Auth. Os controles avançados de sessão e os recursos de backup gerenciado e recuperação para um instante específico não estavam disponíveis no plano. Rever [limites do plano](https://supabase.com/pricing) e [sessões](https://supabase.com/docs/guides/auth/sessions) antes da produção.

O [backup do banco](https://supabase.com/docs/guides/platform/backups) inclui metadados do Storage, mas os arquivos precisam de cópia própria. O levantamento inicial não incluiu backup do projeto hospedado. Em 30/12/2026, o proprietário aprovou a adoção gradual das [decisões de cópia e recuperação](copias-protegidas.md). Confirmar os responsáveis operacionais e validar a frequência, a retenção e as metas no destino antes de depender dessa rotina.

## Conferência de leitura da fase 2.3.5

Na base `6474c32`, o ambiente de desenvolvimento estava saudável, com PostgreSQL 17.12, sem migrações registradas, sem tabelas ou visões em `public` e sem alertas do Security Advisor. Os nomes dos [cinco esquemas e quatro papéis planejados](primeira-migracao.md) estavam livres. O papel `postgres` apresentava privilégios para criar esquemas e papéis. A compatibilidade das associações e da execução transacional ainda requer ensaio.

O gatilho `ensure_rls` estava ativo e os papéis `anon` e `authenticated` continuavam sem execução da função associada. A confirmação de SEG-03 vem da fase 2.3.3-A. Revalidar os três controles no destino antes de avançar. A fase 2.3.6 apenas documenta essas evidências.

## Conferência do gatilho em 31/12/2026

O catálogo de `nl-gestao-dev` foi consultado somente em leitura, antes e depois do [ensaio local de F15](ambiente-local-recuperacao.md#ensaio-do-gatilho-de-rls). As duas leituras coincidiram. O projeto continuou sem tabelas ou visões em `public` e o Security Advisor não apontou alertas em nenhuma das consultas.

| Controle | Evidência do destino |
| --- | --- |
| Gatilho | `ensure_rls` ativo para os três comandos registrados em 29/12. `postgres` é proprietário do gatilho e de `public.rls_auto_enable()`. A função usa `SECURITY DEFINER` e caminho de busca `pg_catalog, pg_temp`. |
| SEG-01 e SEG-02 | `PUBLIC` sem concessão de execução. `anon`, `authenticated` e `service_role` sem execução efetiva. `postgres` manteve a execução. |
| SEG-03 | O ensaio de F15 não consultou o Auth. A conferência do cadastro público ocorreu na [revalidação do F16](#revalidação-do-f16). |

**Limite da evidência.** F15 foi aprovado na reprodução local para criações por `postgres`. As seis tabelas de teste foram criadas apenas no laboratório. A imagem local de mesma versão veio sem o gatilho e a função. Em outra instância, comparar os objetos e seus proprietários antes de contar com a ativação automática.

## Revalidação do F16

**Aprovado em 31/12/2026 às 10h34 (UTC−03:00) em `nl-gestao-dev`.** A verificação usou somente leituras do catálogo, das configurações públicas do Auth e do Security Advisor. Nenhuma conta foi criada e nenhuma configuração foi alterada.

| Controle | Evidência da revalidação |
| --- | --- |
| SEG-01 | `anon` continuou sem permissão efetiva de execução de `public.rls_auto_enable()`. |
| SEG-02 | `authenticated` continuou sem permissão efetiva de execução da mesma função. |
| SEG-03 | A consulta a `/auth/v1/settings` retornou HTTP 200 e `disable_signup=true`. O cadastro público permanecia desativado. A confirmação de e-mail continuava exigida (`mailer_autoconfirm=false`) e o login anônimo permanecia desligado (`anonymous_users=false`). |

O catálogo confirmou a execução pelo proprietário `postgres`, sem concessão a `PUBLIC` ou a outros papéis. `service_role` também não tinha execução efetiva. O gatilho `ensure_rls` permanecia ativo para os três comandos e a definição da função coincidia com a referência do F15.

O Security Advisor não apontou alertas. Esse resultado serve de referência anterior à migração. F20 exige uma comparação posterior à aplicação. Repetir a conferência dos controles antes e depois de eventual aplicação hospedada autorizada.

## Antes das primeiras migrações

**Separação de ambientes em 30/12/2026.** Os três ensaios restauraram bancos fictícios em PostgreSQL local, na versão registrada neste inventário. A fonte do [terceiro ensaio](ambiente-local-recuperacao.md#terceiro-ensaio-com-cópia-externa) foi o conjunto de pacotes cifrados do Google Drive. Os anexos eram arquivos locais. Não houve conexão ao projeto hospedado, cópia do banco remoto ou de objetos do Storage, nem validação de Auth ou revogação de sessões.

No segundo ensaio, `postgres` não pôde aplicar todos os atributos globais dos papéis fictícios. A transação foi revertida e o teste foi concluído com apoio de `supabase_admin` local. O terceiro ensaio também usou privilégios administrativos locais. A permissão para criar papéis observada na fase 2.3.5 não comprova que o executor hospedado possa restaurar esses atributos. Conferir os privilégios disponíveis no destino sem presumir acesso administrativo equivalente.

**Evidência local de 31/12/2026.** No [quarto ensaio](ambiente-local-recuperacao.md#correção-das-permissões-da-função-de-rls), a função manteve sua definição, mas os privilégios padrão de `postgres` em `public` deram acesso de execução a `anon`, `authenticated` e `service_role` durante a restauração. A transação foi revertida e o procedimento local corrigido. O ensaio não consultou nem modificou `nl-gestao-dev`. O resultado anterior de F16 permanece a referência hospedada.

1. Comparar o destino com este registro. As correções manuais não constam do histórico de migrações. Conferir o cadastro público no Auth e verificar `ensure_rls`, a definição e o proprietário de `public.rls_auto_enable()`. Verificar as permissões de execução de `PUBLIC`, `anon`, `authenticated` e `service_role`, inclusive após restauração. Investigar qualquer divergência antes de prosseguir.
2. Conferir as associações e os privilégios efetivos do executor no destino. O quarto ensaio usou `SET` temporário sem herança e retirou os vínculos antes da confirmação. Confirmar a compatibilidade no destino e repetir o Security Advisor após alterações autorizadas.
3. Rever as concessões por criador, manter os esquemas de negócio privados e avaliar a futura exposição mínima de `api`. Não ampliar o acesso aos objetos gerenciados pelo Supabase.
4. Seguir o [plano de migrações](plano-migracoes.md) e o [calendário de decisões](plano-migracoes.md#quando-retomar-as-pendências). Ensaiar a recuperação antes de aplicar mudanças. A geração e a aplicação de migrações dependem de autorizações separadas.
